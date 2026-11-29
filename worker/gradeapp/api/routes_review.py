"""Grading and review: start grading, the review queue, teacher decisions, labels, regrade."""
from __future__ import annotations

from contextlib import contextmanager
from typing import Literal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from ..config import get_settings
from ..db.conn import teacher_tx
from ..gate.machine import GateConfig
from ..grading import review
from ..grading.regrade import RegradeRefused, prepare_regrade
from ..grading.review_queue import review_queue
from ..readers.factory import get_readers
from ..tasks import jobs
from .deps import current_teacher, tx
from .routes_batches import _load_batch
from .routes_tests import _load_test

router = APIRouter()

REASONS = ("reading_check", "mc_conflict", "run_disagreement", "no_rule", "review_state", "spot_check")


class ResolveIn(BaseModel):
    action: Literal["accept", "set"]
    points_by_part: dict[UUID, float] | None = None
    latex: str | None = None
    letter: str | None = None


class LabelIn(BaseModel):
    label: str


@contextmanager
def _errors():
    try:
        yield
    except review.ReviewError as e:
        raise HTTPException(status_code=e.status, detail=e.message)


def _cfg() -> GateConfig:
    return GateConfig.from_settings(get_settings())


@router.post("/api/batches/{batch_id}/grade")
def grade(batch_id: UUID, teacher_id: UUID = Depends(current_teacher)):
    """Start grading a ready batch as a job. A repeated call does nothing."""
    with teacher_tx(teacher_id) as conn:
        batch = _load_batch(conn, batch_id)
        test = _load_test(conn, batch["test_id"], for_update=True)
        if batch["kind"] != "students":
            raise HTTPException(status_code=409, detail="Only a student batch is graded")
        if test["status"] == "approved":
            raise HTTPException(status_code=409, detail="The test is approved. It cannot be graded again.")
        if test["status"] not in ("ready", "grading"):
            raise HTTPException(status_code=409, detail="Approve the key first")
        row = conn.execute(
            "select status, claimed_at < now() - interval '30 minutes' as stale from batches where id = %s for update",
            (batch_id,),
        ).fetchone()
        if not (row["status"] in ("ready", "graded") or (row["status"] == "grading" and row["stale"])):
            raise HTTPException(status_code=409, detail="This batch cannot be graded now")
        # Show `grading` at once. The job may wait in the queue. R20: this commits before the job starts.
        conn.execute(
            "update batches set status = 'grading', claimed_at = clock_timestamp(), "
            "counts = counts || '{\"grading_queued\": true}'::jsonb where id = %s",
            (batch_id,),
        )
    jobs.run(jobs.grade_batch_job, str(batch_id), str(teacher_id))  # R20: after the commit
    with teacher_tx(teacher_id) as conn:
        return conn.execute("select id, kind, status, counts from batches where id = %s", (batch_id,)).fetchone()


@router.get("/api/tests/{test_id}/review")
def get_review(test_id: UUID, reason: str | None = None, conn=Depends(tx, scope="function")):
    _load_test(conn, test_id)
    if reason is not None and reason not in REASONS:
        raise HTTPException(status_code=400, detail="Unknown reason")
    return review_queue(conn, test_id, reason)


@router.post("/api/review-items/{item_id}/resolve")
def resolve(item_id: UUID, body: ResolveIn, actor: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    res = review.Resolution(
        body.action, {str(k): v for k, v in body.points_by_part.items()} if body.points_by_part else None,
        body.latex, body.letter,
    )
    with _errors():
        return review.resolve_item(conn, item_id, res, actor, get_readers(get_settings()), _cfg())


@router.post("/api/answer-groups/{group_id}/accept")
def accept_group(group_id: UUID, actor: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    with _errors():
        return review.accept_group(conn, group_id, actor, _cfg())


@router.post("/api/answer-groups/{group_id}/label")
def label_group(group_id: UUID, body: LabelIn, actor: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    with _errors():
        return review.label_group(conn, group_id, body.label, actor)


@router.post("/api/tests/{test_id}/regrade")
def regrade(test_id: UUID, teacher_id: UUID = Depends(current_teacher)):
    """Grade again with the current rules. Teacher scores stay. Refused once approved."""
    with teacher_tx(teacher_id) as conn:
        _load_test(conn, test_id)
        try:
            batch_ids = prepare_regrade(conn, test_id, teacher_id)
        except RegradeRefused as e:
            raise HTTPException(status_code=409, detail=str(e))
    for bid in batch_ids:  # R20: after the commit
        jobs.run(jobs.grade_batch_job, str(bid), str(teacher_id))
    return {"batches": len(batch_ids)}
