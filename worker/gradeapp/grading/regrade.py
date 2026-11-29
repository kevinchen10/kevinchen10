"""Regrade a test with the current rules (spec 18.6). Teacher scores and gate counts stay."""
from __future__ import annotations

from uuid import UUID

import psycopg

from .. import audit
from ..gate.machine import GateConfig
from ..readers.base import ReaderSet
from .pipeline import GradeSummary, claim, grade_batch


class RegradeRefused(Exception):
    """The test is approved, or a grading run is still working."""


def prepare_regrade(conn: psycopg.Connection, test_id: UUID, actor: UUID | str) -> list[UUID]:
    """Delete what a new run replaces. Return the student batches to grade again.

    Kept: scores with source `teacher`, decisions, gate state and error labels.
    """
    test = conn.execute("select status from tests where id = %s for update", (test_id,)).fetchone()
    if test is None:
        raise LookupError("Test not found")
    if test["status"] == "approved":
        raise RegradeRefused("The test is approved. It cannot be graded again.")
    batches = conn.execute(
        "select id, status, claimed_at < now() - interval '30 minutes' as stale from batches "
        "where test_id = %s and kind = 'students' order by created_at, id for update",
        (test_id,),
    ).fetchall()
    if any(b["status"] == "grading" and not b["stale"] for b in batches):
        raise RegradeRefused("Grading is running. Try again when it is done.")
    old: dict = {}
    for r in conn.execute(
        "select s.answer_id, s.rubric_part_id, s.points from scores s join answers a on a.id = s.answer_id "
        "join questions q on q.id = a.question_id where q.test_id = %s and s.source <> 'teacher'", (test_id,)
    ):
        old.setdefault(r["answer_id"], {})[str(r["rubric_part_id"])] = float(r["points"])
    for answer_id, points in old.items():
        audit.log(conn, actor, "answer", answer_id, "score", {"points": points}, None)
    conn.execute(
        "delete from scores s using answers a, questions q where a.id = s.answer_id and q.id = a.question_id "
        "and q.test_id = %s and s.source <> 'teacher'", (test_id,))
    conn.execute("delete from review_items where test_id = %s and status = 'open'", (test_id,))
    conn.execute(
        "delete from grading_runs g using answers a, questions q where a.id = g.answer_id and q.id = a.question_id "
        "and q.test_id = %s and not exists (select 1 from scores s where s.answer_id = a.id)", (test_id,))
    conn.execute(
        "update answers a set group_id = null from questions q where q.id = a.question_id and q.test_id = %s "
        "and not exists (select 1 from scores s where s.answer_id = a.id)", (test_id,))
    conn.execute(
        "update answer_groups g set size = (select count(*) from answers where group_id = g.id) "
        "from questions q where q.id = g.question_id and q.test_id = %s", (test_id,))
    conn.execute(
        "delete from answer_groups g using questions q where q.id = g.question_id and q.test_id = %s "
        "and g.size = 0 and not exists (select 1 from error_labels e where e.group_id = g.id)", (test_id,))
    ids = []
    for b in batches:
        if b["status"] == "grading":  # stale: the old run is gone
            conn.execute("update batches set status = 'ready' where id = %s", (b["id"],))
            ids.append(b["id"])
        elif b["status"] in ("ready", "graded"):
            # Back to ready now, so that the test cannot be approved before the job runs.
            conn.execute("update batches set status = 'ready' where id = %s", (b["id"],))
            ids.append(b["id"])
    return ids


def regrade_test(
    conn: psycopg.Connection, test_id: UUID, readers: ReaderSet, cfg: GateConfig, actor: UUID | str = "system"
) -> GradeSummary:
    """Prepare, then grade each batch here (no job). Gate counts do not change."""
    total = GradeSummary()
    for batch_id in prepare_regrade(conn, test_id, actor):
        token = claim(conn, batch_id)
        if token is None:
            continue
        s = grade_batch(conn, batch_id, readers, cfg, token)
        total.answers += s.answers
        total.auto_final += s.auto_final
        total.proposed += s.proposed
        total.review_items += s.review_items
    return total
