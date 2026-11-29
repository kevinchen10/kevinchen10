"""Approve a test and export the gradebook. No grade leaves the app before approval."""
from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response

from .. import audit
from ..export.final_check import answer_check
from ..export.csv_export import gradebook_csv, missing_pages, safe_filename
from .deps import Conn, current_teacher
from .routes_tests import _load_test

router = APIRouter()


def _approved(conn, test_id: UUID) -> dict:
    """Empty cells in the export: answers with no reading (R21) and pages never scanned."""
    return {"id": test_id, "status": "approved", "missing_answers": len(answer_check(conn, test_id)[1]),
            "missing_pages": missing_pages(conn, test_id)}


@router.post("/api/tests/{test_id}/approve")
def approve(conn: Conn, test_id: UUID, teacher_id: UUID = Depends(current_teacher)):
    test = _load_test(conn, test_id, for_update=True)  # lock order: the test row first
    if test["status"] == "approved":
        return _approved(conn, test_id)
    if test["status"] != "grading":
        raise HTTPException(status_code=409, detail="Grade the test first")
    statuses = {r["status"] for r in conn.execute(
        "select status from batches where test_id = %s and kind = 'students' and status <> 'discarded'", (test_id,))}
    if statuses & {"uploaded", "processing", "grading"}:
        raise HTTPException(status_code=409, detail="A batch is still being processed")
    if statuses - {"graded"}:
        raise HTTPException(status_code=409, detail="A batch is not graded yet")
    n = conn.execute(
        "select count(*) as n from review_items where test_id = %s and status = 'open'", (test_id,)
    ).fetchone()["n"]
    if n:
        raise HTTPException(status_code=409, detail=f"Open review items: {n}")
    unfinished, _missing = answer_check(conn, test_id)
    if unfinished:
        raise HTTPException(status_code=409, detail=f"Some answers have no final grade: {unfinished}")
    conn.execute("update tests set status = 'approved' where id = %s", (test_id,))
    audit.log(conn, teacher_id, "test", test_id, "status", test["status"], "approved")
    return _approved(conn, test_id)


@router.get("/api/tests/{test_id}/approval")
def approval_info(conn: Conn, test_id: UUID):
    """Read only: the status. After approval, how many answers (R21) and pages export empty."""
    test = _load_test(conn, test_id)
    if test["status"] == "approved":
        return _approved(conn, test_id)
    return {"id": test_id, "status": test["status"], "missing_answers": None, "missing_pages": None}


@router.get("/api/tests/{test_id}/export.csv")
def export_csv(conn: Conn, test_id: UUID, actor: UUID = Depends(current_teacher)):
    test = _load_test(conn, test_id)
    if test["status"] != "approved":
        raise HTTPException(status_code=409, detail="Approve the test first")
    name = safe_filename(test["title"], test["version"])
    # The first download is recorded once. A later download changes nothing.
    first = conn.execute(
        "update tests set exported_at = now() where id = %s and exported_at is null returning id", (test_id,)
    ).fetchone()
    if first is not None:
        audit.log(conn, actor, "test", test_id, "exported", None, "csv")
    return Response(
        content=gradebook_csv(conn, test_id).encode("utf-8"),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{name}"', "Cache-Control": "private, no-store"},
    )
