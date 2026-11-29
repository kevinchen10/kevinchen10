"""Scan batches: upload, status, page flags, copy assignment, crops."""
from __future__ import annotations

from typing import Literal
from uuid import UUID, uuid4

import psycopg
import pymupdf
from fastapi import APIRouter, Depends, File, HTTPException, Response, UploadFile
from pydantic import BaseModel

from .. import audit
from ..config import get_settings
from ..db.conn import teacher_tx
from ..ingest import KEY_OPEN, recompute_counts, use_page
from ..printing.render import parse_qr_payload
from ..readers.factory import get_readers
from ..scanning.checks import PageInfo, missing_pages
from ..storage import get_store
from ..tasks import jobs
from .deps import Conn, current_teacher
from .routes_tests import _load_test

router = APIRouter()

MAX_SCAN = 200 * 1024 * 1024
AI_PER_COMPUTATIONAL = 2  # two readers
AI_PER_MC = 1
AI_PER_WRONG = 3  # three partial-credit runs
WRONG_SHARE = 0.3  # before grading, guess that 30% of computational answers are wrong
APPROVED_MSG = "The test is approved"


class AssignIn(BaseModel):
    copy_code: str
    student_code: str


class ResolveIn(BaseModel):
    page_id: UUID
    action: Literal["ignore", "use"]


def _load_batch(conn: psycopg.Connection, batch_id: UUID) -> dict:
    row = conn.execute("select * from batches where id = %s", (batch_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Batch not found")
    return row


def _read_pdf(file: UploadFile) -> bytes:
    data = file.file.read(MAX_SCAN + 1)
    if len(data) > MAX_SCAN:
        raise HTTPException(status_code=413, detail="File is larger than 200 MB")
    try:
        with pymupdf.open(stream=data, filetype="pdf") as doc:
            if doc.page_count == 0:
                raise ValueError("no pages")
    except Exception:
        raise HTTPException(status_code=400, detail="File is not a readable PDF")
    return data


def _start_batch(test_id: UUID, teacher_id: UUID, file: UploadFile, kind: str) -> dict:
    data = _read_pdf(file)
    batch_id = uuid4()
    with teacher_tx(teacher_id) as conn:
        test = _load_test(conn, test_id, for_update=True)
        if kind == "key" and test["status"] not in ("printed", "key_review"):
            raise HTTPException(status_code=409, detail="Print the test first")
        if kind == "students" and test["status"] not in ("ready", "grading"):
            raise HTTPException(status_code=409, detail="Approve the key first")
        key = f"tests/{test_id}/batches/{batch_id}/upload.pdf"
        get_store().put(key, data)
        conn.execute(
            "insert into batches (id, test_id, kind, upload_file) values (%s, %s, %s, %s)",
            (batch_id, test_id, kind, key),
        )
    # R20: the rows are committed above. Now start the job.
    jobs.run(jobs.ingest_batch_job, str(batch_id), str(teacher_id))
    with teacher_tx(teacher_id) as conn:
        row = conn.execute("select id, kind, status from batches where id = %s", (batch_id,)).fetchone()
    return row


@router.post("/api/tests/{test_id}/key-scan")
def key_scan(test_id: UUID, file: UploadFile = File(...), teacher_id: UUID = Depends(current_teacher)):
    return _start_batch(test_id, teacher_id, file, "key")


@router.post("/api/tests/{test_id}/batches")
def upload_batch(test_id: UUID, file: UploadFile = File(...), teacher_id: UUID = Depends(current_teacher)):
    return _start_batch(test_id, teacher_id, file, "students")


@router.get("/api/tests/{test_id}/batches")
def list_batches(conn: Conn, test_id: UUID):
    _load_test(conn, test_id)
    return conn.execute(
        "select id, kind, status, counts, created_at from batches where test_id = %s order by created_at desc",
        (test_id,),
    ).fetchall()


def _estimate_ai_requests(conn: psycopg.Connection, batch_id: UUID) -> int:
    rows = conn.execute(
        "select q.type, count(distinct a.id) as n from crops c "
        "join pages p on p.id = c.page_id and p.flag = 'ok' "
        "join template_boxes tb on tb.id = c.template_box_id and tb.box_type in ('mc', 'final') "
        "join questions q on q.id = tb.question_id "
        "join answers a on a.copy_id = p.copy_id and a.question_id = q.id and a.status <> 'blank' "
        "where p.batch_id = %s group by q.type",
        (batch_id,),
    ).fetchall()
    n = {r["type"]: r["n"] for r in rows}
    comp, mc = n.get("computational", 0), n.get("mc", 0)
    return AI_PER_COMPUTATIONAL * comp + AI_PER_MC * mc + round(AI_PER_WRONG * WRONG_SHARE * comp)


def _missing(conn: psycopg.Connection, batch: dict, page_count: int) -> list[dict]:
    """Pages missing for copies seen in this batch, looking at every batch of this kind."""
    rows = conn.execute(
        "select p.id, p.batch_id, p.qr_data, p.flag from pages p join batches b on b.id = p.batch_id "
        "where b.test_id = %s and b.kind = %s order by b.created_at, p.page_index",
        (batch["test_id"], batch["kind"]),
    ).fetchall()
    infos, flags = [], {}
    for i, r in enumerate(rows):
        infos.append(PageInfo(i, parse_qr_payload(r["qr_data"]) if r["qr_data"] else None, r["flag"] != "bad_alignment"))
        flags[i] = r["flag"]
    here = {
        infos[i].qr.copy_code for i, r in enumerate(rows) if r["batch_id"] == batch["id"] and infos[i].qr is not None
    }
    return [
        {"copy_code": c, "page": n}
        for c, n in missing_pages(infos, flags, page_count)
        if c in here
    ]


# What the teacher can do with a batch now. The retry, discard and grade endpoints check the same rules.
_ACTIONS = (
    "select upload_file is not null and (status = 'failed' "
    "  or (status = 'processing' and claimed_at < now() - interval '30 minutes') "
    "  or (status = 'uploaded' and created_at < now() - interval '10 minutes')) as can_retry, "
    "kind = 'students' and (status = 'failed' or (status in ('uploaded', 'processing', 'grading') "
    "  and coalesce(claimed_at, created_at) <= now() - interval '24 hours')) as can_discard, "
    "kind = 'students' and (status in ('ready', 'graded') "
    "  or (status = 'grading' and claimed_at < now() - interval '30 minutes')) as can_grade "
    "from batches where id = %s"
)


def _actions(conn: psycopg.Connection, batch_id: UUID, test_status: str) -> dict:
    row = conn.execute(_ACTIONS, (batch_id,)).fetchone()
    return {
        "can_retry": bool(row["can_retry"]),
        "can_discard": bool(row["can_discard"]) and test_status != "approved",
        "can_grade": bool(row["can_grade"]) and test_status in ("ready", "grading"),
    }


@router.get("/api/batches/{batch_id}")
def get_batch(conn: Conn, batch_id: UUID):
    batch = _load_batch(conn, batch_id)
    test = _load_test(conn, batch["test_id"])
    flags = conn.execute(
        "select p.id as page_id, p.page_index, p.flag, c.copy_code, p.page_number as page "
        "from pages p left join copies c on c.id = p.copy_id "
        "where p.batch_id = %s and p.flag not in ('ok', 'ignored') order by p.page_index",
        (batch_id,),
    ).fetchall()
    unscanned = []
    if batch["kind"] == "students":
        unscanned = conn.execute(
            "select c.copy_code, c.student_code from copies c "
            "where c.test_id = %s and not c.is_key and c.student_code is not null "
            "and not exists (select 1 from pages p join batches b on b.id = p.batch_id "
            "where p.copy_id = c.id and p.flag <> 'ignored' and b.test_id = c.test_id and b.kind = 'students' and b.status <> 'discarded') "
            "order by c.student_code",
            (batch["test_id"],),
        ).fetchall()
    unassigned = []
    if batch["kind"] == "students":  # scanned copies that belong to no student yet (spare copies)
        unassigned = conn.execute(
            "select distinct c.copy_code from pages p join copies c on c.id = p.copy_id "
            "where p.batch_id = %s and p.flag <> 'ignored' and c.student_code is null and not c.is_key "
            "order by c.copy_code",
            (batch_id,),
        ).fetchall()
    return {
        "id": batch["id"],
        "kind": batch["kind"],
        "status": batch["status"],
        "counts": batch["counts"],
        "est_ai_requests": _estimate_ai_requests(conn, batch_id),
        "flags": flags,
        "missing": _missing(conn, batch, test["page_count"] or 0),
        "unscanned": unscanned,
        "unassigned": unassigned,
        **_actions(conn, batch_id, test["status"]),
    }


@router.post("/api/batches/{batch_id}/assign")
def assign_copy(conn: Conn, batch_id: UUID, body: AssignIn, teacher_id: UUID = Depends(current_teacher)):
    batch = _load_batch(conn, batch_id)
    test = _load_test(conn, batch["test_id"], for_update=True)
    if test["status"] == "approved":
        raise HTTPException(status_code=409, detail=APPROVED_MSG)
    copy = conn.execute(
        "select id, student_code, is_key from copies where test_id = %s and copy_code = %s for update",
        (test["id"], body.copy_code),
    ).fetchone()
    if copy is None:
        raise HTTPException(status_code=404, detail="Copy not found")
    if copy["is_key"]:
        raise HTTPException(status_code=409, detail="The key copy cannot be given to a student")
    student = conn.execute(
        "select student_code from roster where class_id = %s and student_code = %s",
        (test["class_id"], body.student_code),
    ).fetchone()
    if student is None:
        raise HTTPException(status_code=404, detail="Student not found")
    if copy["student_code"] is not None and copy["student_code"] != body.student_code:
        raise HTTPException(status_code=409, detail="This copy already belongs to another student")
    if copy["student_code"] is None:  # a student may have more than one copy
        conn.execute("update copies set student_code = %s where id = %s", (body.student_code, copy["id"]))
        audit.log(conn, teacher_id, "copy", copy["id"], "student_code", None, body.student_code)
    return {"copy_code": body.copy_code, "student_code": body.student_code}


@router.post("/api/batches/{batch_id}/resolve-page")
def resolve_page(conn: Conn, batch_id: UUID, body: ResolveIn, teacher_id: UUID = Depends(current_teacher)):
    batch = _load_batch(conn, batch_id)
    test = _load_test(conn, batch["test_id"], for_update=True)
    if test["status"] == "approved":
        raise HTTPException(status_code=409, detail=APPROVED_MSG)
    if batch["kind"] == "key" and test["status"] not in KEY_OPEN:
        raise HTTPException(status_code=409, detail="The key is marked ready. Change it on the key page.")
    page = conn.execute(
        "select id, flag, page_number from pages where id = %s and batch_id = %s for update", (body.page_id, batch_id)
    ).fetchone()
    if page is None:
        raise HTTPException(status_code=404, detail="Page not found")
    if batch["status"] in ("uploaded", "processing"):
        raise HTTPException(status_code=409, detail="Wait until processing finishes")
    if batch["status"] == "grading":
        raise HTTPException(status_code=409, detail="Wait until grading ends before you change pages.")
    if page["flag"] in ("ok", "ignored"):
        raise HTTPException(status_code=409, detail="Page is already resolved")
    if body.action == "ignore":
        conn.execute("update pages set flag = 'ignored' where id = %s", (page["id"],))
        audit.log(conn, teacher_id, "page", page["id"], "flag", page["flag"], "ignored")
        recompute_counts(conn, batch_id)
    else:
        if page["flag"] != "duplicate":
            raise HTTPException(status_code=409, detail="Only a duplicate page can be used")
        scored = conn.execute(
            "select 1 from scores s join answers a on a.id = s.answer_id "
            "join template_boxes tb on tb.question_id = a.question_id and tb.page = %s "
            "where a.copy_id = (select copy_id from pages where id = %s) limit 1",
            (page["page_number"], page["id"]),
        ).fetchone()
        if scored:  # R21: grading used the old page
            raise HTTPException(status_code=409, detail="Grading has started for this page")
        if conn.execute("select scan_image_file from pages where id = %s", (page["id"],)).fetchone()["scan_image_file"] is None:
            # Retention deleted the page image. The number is the teacher's retention setting.
            n = conn.execute("select scan_retention_days from teachers where id = %s", (teacher_id,)).fetchone()
            raise HTTPException(status_code=409, detail=f"This scan was deleted after {n['scan_retention_days']} days")
        use_page(conn, page["id"], get_readers(get_settings()), get_store(), teacher_id)
    return {"page_id": body.page_id, "action": body.action}


@router.post("/api/batches/{batch_id}/retry")
def retry_batch(batch_id: UUID, teacher_id: UUID = Depends(current_teacher)):
    """Start a failed batch again, one stuck in processing for 30 minutes, or an upload
    that no job took within 10 minutes (the queue lost it)."""
    with teacher_tx(teacher_id) as conn:
        _load_batch(conn, batch_id)
        row = conn.execute(
            "select status, upload_file, claimed_at < now() - interval '30 minutes' as stale, "
            "created_at < now() - interval '10 minutes' as lost "
            "from batches where id = %s for update",
            (batch_id,),
        ).fetchone()
        if row["upload_file"] is None:  # retention deleted it
            raise HTTPException(status_code=409, detail="The scan was deleted. Upload it again.")
        if row["status"] == "uploaded" and row["lost"]:
            pass  # still `uploaded`: the job below claims it
        elif row["status"] == "failed" or (row["status"] == "processing" and row["stale"]):
            conn.execute("update batches set status = 'uploaded' where id = %s", (batch_id,))
        else:
            raise HTTPException(status_code=409, detail="This batch cannot be tried again now")
    jobs.run(jobs.ingest_batch_job, str(batch_id), str(teacher_id))  # R20: after the commit
    with teacher_tx(teacher_id) as conn:
        return conn.execute("select id, kind, status from batches where id = %s", (batch_id,)).fetchone()


@router.post("/api/batches/{batch_id}/discard")
def discard_batch(conn: Conn, batch_id: UUID, teacher_id: UUID = Depends(current_teacher)):
    """Drop a failed or stuck batch, so that the test can be approved. Upload the scans again as a new batch."""
    batch = _load_batch(conn, batch_id)
    test = _load_test(conn, batch["test_id"], for_update=True)  # lock order: test, then batch
    if test["status"] == "approved":
        raise HTTPException(status_code=409, detail=APPROVED_MSG)
    row = conn.execute(
        "select status, kind, status = 'failed' or (status in ('uploaded', 'processing', 'grading') "
        "and coalesce(claimed_at, created_at) <= now() - interval '24 hours') as ok "
        "from batches where id = %s for update",
        (batch_id,),
    ).fetchone()
    if row["kind"] != "students":
        raise HTTPException(status_code=409, detail="Only a student batch can be discarded")
    if not row["ok"]:
        raise HTTPException(status_code=409, detail="Only a failed or stuck batch can be discarded")
    # Only answers that no other live batch feeds. A copy can have pages in two batches.
    answers = (
        "select a.id from answers a where exists (select 1 from crops c join pages p on p.id = c.page_id "
        "join template_boxes tb on tb.id = c.template_box_id where p.batch_id = %(b)s "
        "and p.copy_id = a.copy_id and tb.question_id = a.question_id) "
        "and not exists (select 1 from crops c join pages p on p.id = c.page_id and p.flag = 'ok' "
        "join batches ob on ob.id = p.batch_id and ob.status <> 'discarded' "
        "join template_boxes tb on tb.id = c.template_box_id where p.batch_id <> %(b)s "
        "and p.copy_id = a.copy_id and tb.question_id = a.question_id)"
    )
    conn.execute(f"delete from review_items where status = 'open' and answer_id in ({answers})", {"b": batch_id})
    old: dict = {}
    for r in conn.execute(
        f"delete from scores where source <> 'teacher' and answer_id in ({answers}) "
        "returning answer_id, rubric_part_id, points",
        {"b": batch_id},
    ):
        old.setdefault(r["answer_id"], {})[str(r["rubric_part_id"])] = float(r["points"])
    for answer_id, points in old.items():  # one audit row for each answer that loses its score
        audit.log(conn, teacher_id, "answer", answer_id, "score", {"points": points}, None)
    conn.execute("update batches set status = 'discarded' where id = %s", (batch_id,))
    audit.log(conn, teacher_id, "batch", batch_id, "status", row["status"], "discarded")
    return {"id": batch_id, "status": "discarded"}


@router.get("/api/crops/{crop_id}.png")
def get_crop(conn: Conn, crop_id: UUID):
    row = conn.execute("select image_file from crops where id = %s", (crop_id,)).fetchone()
    if row is None or not row["image_file"]:
        raise HTTPException(status_code=404, detail="Crop not found")
    return Response(content=get_store().get(row["image_file"]), media_type="image/png")
