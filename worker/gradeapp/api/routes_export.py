"""Approve a test and export the gradebook. No grade leaves the app before approval."""
from __future__ import annotations

from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Response

from .. import audit
from ..export.final_check import answer_check
from ..export.csv_export import gradebook_csv, safe_filename
from .deps import current_teacher, tx
from .routes_tests import _load_test

router = APIRouter()


@router.post("/api/tests/{test_id}/approve")
def approve(test_id: UUID, teacher_id: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    test = _load_test(conn, test_id, for_update=True)  # lock order: the test row first
    if test["status"] == "approved":
        return {"id": test_id, "status": "approved", "missing_answers": len(answer_check(conn, test_id)[1])}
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
    unfinished, missing = answer_check(conn, test_id)
    if unfinished:
        raise HTTPException(status_code=409, detail=f"Some answers have no final grade: {unfinished}")
    conn.execute("update tests set status = 'approved' where id = %s", (test_id,))
    audit.log(conn, teacher_id, "test", test_id, "status", test["status"], "approved")
    return {"id": test_id, "status": "approved", "missing_answers": len(missing)}


@router.get("/api/tests/{test_id}/approval")
def approval_info(test_id: UUID, conn=Depends(tx, scope="function")):
    """Read only: the status and how many answers export empty (R21)."""
    test = _load_test(conn, test_id)
    missing = len(answer_check(conn, test_id)[1]) if test["status"] == "approved" else None
    return {"id": test_id, "status": test["status"], "missing_answers": missing}


@router.get("/api/tests/{test_id}/export.csv")
def export_csv(test_id: UUID, conn=Depends(tx, scope="function")):
    test = _load_test(conn, test_id)
    if test["status"] != "approved":
        raise HTTPException(status_code=409, detail="Approve the test first")
    name = safe_filename(test["title"], test["version"])
    return Response(
        content=gradebook_csv(conn, test_id).encode("utf-8"),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": f'attachment; filename="{name}"', "Cache-Control": "private, no-store"},
    )
