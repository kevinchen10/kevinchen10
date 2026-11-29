"""Background jobs. Each job opens its own row-level-security transaction."""
from __future__ import annotations

import logging
from typing import Any
from uuid import UUID

import psycopg
from celery.schedules import crontab
from psycopg.types.json import Jsonb

from .. import audit, retention
from ..auth import new_student_code
from ..config import get_settings
from ..db.conn import teacher_tx
from ..gate.machine import GateConfig
from ..grading.pipeline import claim, grade_batch
from ..grading.scoring import GradingError
from ..ingest import RunToken, ingest_batch
from ..printing.layout import BoxSpec
from ..printing.render import class_set, render_copy
from ..readers.factory import get_readers
from ..storage import get_store
from .app import celery

log = logging.getLogger(__name__)


def run(task: Any, *args: Any) -> Any:
    """Run a job now (tests) or send it to the queue."""
    if get_settings().tasks_eager:
        return task(*args)
    return task.delay(*args)


def _new_copy(conn: psycopg.Connection, test_id: UUID, student_code: str | None, is_key: bool) -> str:
    """Insert one copy with a globally unique code. Retry on a clash."""
    for _ in range(20):
        code = new_student_code()
        try:
            with conn.transaction():
                conn.execute(
                    "insert into copies (test_id, student_code, copy_code, is_key) values (%s, %s, %s, %s)",
                    (test_id, student_code, code, is_key),
                )
            return code
        except psycopg.errors.UniqueViolation:
            continue
    raise RuntimeError("Could not make a copy code")


@celery.task(name="gradeapp.make_print_pdfs")
def make_print_pdfs(test_id: str, teacher_id: str, extra_copies: int = 3) -> str:
    """Make the copies rows and the print PDFs. Return the new test status."""
    tid = UUID(test_id)
    store = get_store()
    with teacher_tx(UUID(teacher_id)) as conn:
        test = conn.execute("select * from tests where id = %s for update", (tid,)).fetchone()
        if test is None:
            raise LookupError("Test not found")
        if test["status"] != "draft":
            return test["status"]  # already printed
        boxes = [
            BoxSpec(
                id=str(r["id"]),
                page=r["page"],
                kind=r["box_type"],
                rect=(r["x0"], r["y0"], r["x1"], r["y1"]),
                choices=r["choice_count"],
                question_label=r["label"],
            )
            for r in conn.execute(
                "select b.*, q.label from template_boxes b join questions q on q.id = b.question_id "
                "where b.test_id = %s order by q.position, b.page, b.y0",
                (tid,),
            )
        ]
        students = [
            r["student_code"]
            for r in conn.execute(
                "select student_code from roster where class_id = %s order by name, external_id",
                (test["class_id"],),
            )
        ]
        master = store.get(test["master_pdf_file"])
        version = test["version"]
        rendered: list[bytes] = []
        key_pdf = b""
        plan = [(s, False) for s in students] + [(None, False)] * extra_copies + [(None, True)]
        for student_code, is_key in plan:
            code = _new_copy(conn, tid, student_code, is_key)
            pdf = render_copy(master, boxes, test_id, version, code)
            store.put(f"tests/{test_id}/copies/{code}.pdf", pdf)
            rendered.append(pdf)
            if is_key:
                key_pdf = pdf
        store.put(f"tests/{test_id}/print/class-set.pdf", class_set(rendered))
        store.put(f"tests/{test_id}/print/key.pdf", key_pdf)
        conn.execute(
            "update tests set status = 'printed', extra_copies_count = %s where id = %s",
            (extra_copies, tid),
        )
    return "printed"


FAILED_MSG = "Processing failed. Try again."


def _mark_failed(tid: UUID, bid: UUID, token: RunToken, error_type: str) -> bool:
    """Set `failed` only if this run still owns the batch."""
    with teacher_tx(tid) as conn:
        row = conn.execute(
            "update batches set status = 'failed', counts = counts || %s "
            "where id = %s and status = 'processing' and claimed_at = %s returning id",
            (Jsonb({"error": FAILED_MSG, "error_type": error_type}), bid, token.value),
        ).fetchone()
    return row is not None


GRADING_FAILED_MSG = "Grading failed. Try again."


def grading_error_text(e: Exception) -> str:
    """What the teacher sees. A GradingError names the question to fix."""
    if isinstance(e, GradingError):
        return f"Grading failed. {e} Change the key, then grade again."
    return GRADING_FAILED_MSG


def _mark_grading_failed(tid: UUID, bid: UUID, token: RunToken, e: Exception) -> bool:
    """Back to `ready` (the teacher can press Grade again), with an error note.

    If no answer of the test has a score and no other run is grading, the test also goes
    back to `ready`. Then the key can change again (B-C1): the failed run left nothing behind.
    """
    note = {"grading_error": grading_error_text(e), "grading_error_type": e.__class__.__name__}
    with teacher_tx(tid) as conn:
        b = conn.execute("select test_id from batches where id = %s", (bid,)).fetchone()
        if b is None:
            return False
        # Lock order: test, then batch.
        test = conn.execute("select status from tests where id = %s for update", (b["test_id"],)).fetchone()
        row = conn.execute(
            "update batches set status = 'ready', counts = counts || %s "
            "where id = %s and status = 'grading' and claimed_at = %s returning id",
            (Jsonb(note), bid, token.value),
        ).fetchone()
        if row is None:
            return False
        busy = conn.execute(
            "select exists (select 1 from scores s join answers a on a.id = s.answer_id "
            "  join copies c on c.id = a.copy_id where c.test_id = %(t)s) "
            "or exists (select 1 from batches where test_id = %(t)s and kind = 'students' and status = 'grading') as busy",
            {"t": b["test_id"]},
        ).fetchone()["busy"]
        if test["status"] == "grading" and not busy:
            conn.execute("update tests set status = 'ready' where id = %s", (b["test_id"],))
            audit.log(conn, "system", "test", b["test_id"], "status", "grading", "ready")
    return True


@celery.task(name="gradeapp.ingest_batch")
def ingest_batch_job(batch_id: str, teacher_id: str) -> str:
    """Read an uploaded scan batch. Return the batch status.

    The batch row is locked only to claim it. Pages are committed one by one,
    so a retry continues where the last run stopped. `claimed_at` is the run token.
    """
    bid, tid = UUID(batch_id), UUID(teacher_id)
    with teacher_tx(tid) as conn:
        row = conn.execute("select status from batches where id = %s for update", (bid,)).fetchone()
        if row is None:
            raise LookupError("Batch not found")
        if row["status"] != "uploaded":
            return row["status"]  # already claimed or done
        token = RunToken(conn.execute(
            "update batches set status = 'processing', claimed_at = clock_timestamp() where id = %s "
            "returning claimed_at", (bid,)).fetchone()["claimed_at"])
    try:
        with teacher_tx(tid) as conn:
            done = ingest_batch(conn, bid, get_readers(get_settings()), get_store(), token)
        return "ready" if done else "stopped"  # stopped: a retry has taken over
    except Exception as e:  # the full detail goes to the log, not to the teacher
        log.exception("Batch %s failed", bid)
        _mark_failed(tid, bid, token, e.__class__.__name__)
        return "failed"


@celery.task(name="gradeapp.grade_batch")
def grade_batch_job(batch_id: str, teacher_id: str) -> str:
    """Grade a ready batch. Return the batch status.

    Same pattern as ingest: claim with a run token, then commit for each answer.
    A repeated call finds the batch already claimed and does nothing.
    """
    bid, tid = UUID(batch_id), UUID(teacher_id)
    with teacher_tx(tid) as conn:
        # Lock order everywhere: test, batch, review items, answers, gate rows.
        row = conn.execute("select test_id from batches where id = %s", (bid,)).fetchone()
        if row is None:
            raise LookupError("Batch not found")
        conn.execute("select 1 from tests where id = %s for update", (row["test_id"],))
        token = claim(conn, bid)
        if token is None:
            return conn.execute("select status from batches where id = %s", (bid,)).fetchone()["status"]
        conn.execute("update tests set status = 'grading' where id = %s and status = 'ready'", (row["test_id"],))
    try:
        settings = get_settings()
        with teacher_tx(tid) as conn:
            grade_batch(conn, bid, get_readers(settings), GateConfig.from_settings(settings), token)
            return conn.execute("select status from batches where id = %s", (bid,)).fetchone()["status"]
    except Exception as e:  # the full detail goes to the log, not to the teacher
        log.exception("Grading of batch %s failed", bid)
        _mark_grading_failed(tid, bid, token, e)
        return "ready"


@celery.task(name="gradeapp.delete_old_scans")
def delete_old_scans() -> dict:
    """Daily job. Delete old scan images and uploads, and files that no row refers to."""
    return retention.delete_old_scans(get_store())


celery.conf.beat_schedule = {
    "delete-old-scans": {"task": "gradeapp.delete_old_scans", "schedule": crontab(hour=3, minute=17)},
}
