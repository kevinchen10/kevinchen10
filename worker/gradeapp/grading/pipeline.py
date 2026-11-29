"""Grade a batch. Each answer is its own transaction, so a retry never repeats a score.

The run token is the batch `claimed_at`. Every answer commit moves it forward (a heartbeat).
A run whose token no longer matches was replaced by a newer run and must stop.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from uuid import UUID

import psycopg
from psycopg.types.json import Jsonb

from ..gate.machine import GateConfig
from ..ingest import RunToken
from ..readers.base import ReaderSet
from .scoring import check_keys, grade_answer

# TODO(batch-api): when a batch has batch_api_min_requests or more partial-credit runs,
# send them through readers.batch (Message Batches API) and collect later. Not built yet.


@dataclass
class GradeSummary:
    answers: int = 0
    auto_final: int = 0
    proposed: int = 0
    review_items: int = 0


_PENDING = """
select a.id from answers a
join copies cp on cp.id = a.copy_id
join questions q on q.id = a.question_id
where not cp.is_key
  and exists (select 1 from crops c
              join pages p on p.id = c.page_id and p.flag = 'ok'
              join template_boxes tb on tb.id = c.template_box_id
              where p.batch_id = %s and p.copy_id = a.copy_id and tb.question_id = a.question_id)
  and not exists (select 1 from scores s where s.answer_id = a.id)
  and not exists (select 1 from review_items r where r.answer_id = a.id and r.status = 'open')
order by a.copy_id, q.position, a.id
"""


def _commit(conn: psycopg.Connection, teacher_id: UUID) -> None:
    """End the transaction. The teacher setting is local to it, so set it again."""
    conn.commit()
    conn.execute("select set_config('app.teacher_id', %s, true)", (str(teacher_id),))


def _beat(conn: psycopg.Connection, batch_id: UUID, token: RunToken) -> bool:
    """In the caller's transaction. False if another run has taken the batch."""
    row = conn.execute(
        "update batches set claimed_at = clock_timestamp() "
        "where id = %s and status = 'grading' and claimed_at = %s returning claimed_at",
        (batch_id, token.value),
    ).fetchone()
    if row is None:
        return False
    token.next = row["claimed_at"]
    return True


def claim(conn: psycopg.Connection, batch_id: UUID) -> RunToken | None:
    """Take a `ready` or `graded` students batch for grading. None if it cannot be taken now."""
    row = conn.execute(
        "select b.status, b.kind, t.status as test_status, coalesce((b.counts->>'grading_queued')::boolean, false) as queued "
        "from batches b join tests t on t.id = b.test_id where b.id = %s for update of b",
        (batch_id,),
    ).fetchone()
    if row is None:
        raise LookupError("Batch not found")
    # The grade endpoint sets `grading` and `grading_queued` before it starts the job. The job takes that batch once.
    free = row["status"] in ("ready", "graded") or (row["status"] == "grading" and row["queued"])
    if row["kind"] != "students" or not free or row["test_status"] == "approved":
        return None
    got = conn.execute(
        "update batches set status = 'grading', claimed_at = clock_timestamp(), counts = counts - 'grading_queued' "
        "where id = %s returning claimed_at",
        (batch_id,),
    ).fetchone()
    return RunToken(got["claimed_at"])


def grade_batch(
    conn: psycopg.Connection,
    batch_id: UUID,
    readers: ReaderSet,
    cfg: GateConfig,
    run_token: RunToken | datetime | None = None,
) -> GradeSummary:
    """Grade every answer of a claimed (`grading`) batch that has no score and no open item.

    Does nothing unless the batch is `grading`. Returns what this run did.
    """
    out = GradeSummary()
    batch = conn.execute("select * from batches where id = %s", (batch_id,)).fetchone()
    if batch is None:
        raise LookupError("Batch not found")
    if batch["status"] != "grading":
        return out
    token = run_token if isinstance(run_token, RunToken) else RunToken(run_token or batch["claimed_at"])
    if token.value is None:
        return out
    teacher_id = batch["teacher_id"]
    check_keys(conn, batch["test_id"])  # before the first score, so a bad key leaves nothing half done
    ids = [r["id"] for r in conn.execute(_PENDING, (batch_id,)).fetchall()]
    _commit(conn, teacher_id)
    for answer_id in ids:
        if not _beat(conn, batch_id, token):
            conn.rollback()
            return out
        res = grade_answer(conn, answer_id, readers, cfg)
        _commit(conn, teacher_id)
        token.accept()
        if res is None:
            continue
        out.answers += 1
        out.auto_final += res.state == "final"
        out.proposed += res.state in ("proposed", "needs_teacher")
        out.review_items += res.reason is not None
    if not _beat(conn, batch_id, token):
        conn.rollback()
        return out
    done = conn.execute(
        "update batches set status = 'graded', counts = (counts - 'grading_error' - 'grading_error_type') || %s "
        "where id = %s and status = 'grading' and claimed_at = %s returning id",
        (Jsonb({"graded": out.__dict__}), batch_id, token.next),
    ).fetchone()
    if done is None:
        conn.rollback()
    return out
