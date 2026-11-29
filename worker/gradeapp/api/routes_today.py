"""The class home ("Today"): what needs the teacher now, and a note for each skill. Read only."""
from __future__ import annotations

from typing import Literal
from uuid import UUID

from fastapi import APIRouter
from pydantic import BaseModel

from ..dashboard.metrics_assessment import progress
from ..dashboard.queries import Filters
from .deps import Conn
from .routes_batches import _actions
from .routes_dashboard import _Ctx, p1

router = APIRouter()

NO_FILTER = Filters(None, None, None, None)


class NeedOut(BaseModel):
    kind: Literal["review", "batch", "key", "export"]
    test_id: UUID
    test_title: str
    count: int | None = None      # review: open items
    batch_id: UUID | None = None  # batch: the one that needs the teacher


class GrowthOut(BaseModel):
    """Only for a skill with questions linked as the same check in 2 or more tests."""
    from_pct: float
    to_pct: float
    since_test_id: UUID
    since_title: str


class SkillNote(BaseModel):
    skill_id: UUID
    tests: int                    # approved tests that assessed the skill
    growth: GrowthOut | None = None


class TodayOut(BaseModel):
    class_name: str
    target_set: bool
    meets_target_pct: float | None
    needs: list[NeedOut]
    skills: list[SkillNote]


def _needs(conn, class_id: UUID) -> list[NeedOut]:
    tests = conn.execute(
        "select id, title, status, exported_at from tests where class_id = %s and status <> 'draft' order by created_at, id",
        (class_id,),
    ).fetchall()
    open_items = {r["test_id"]: r["n"] for r in conn.execute(
        "select test_id, count(*) as n from review_items where status = 'open' "
        "and test_id = any(%s) group by test_id", ([t["id"] for t in tests],)).fetchall()}
    review = [NeedOut(kind="review", test_id=t["id"], test_title=t["title"], count=open_items[t["id"]])
              for t in tests if open_items.get(t["id"])]
    batch: list[NeedOut] = []
    for t in tests:
        for b in conn.execute(
            "select id from batches where test_id = %s and status in ('failed', 'uploaded', 'processing', 'grading') "
            "order by created_at, id", (t["id"],),
        ).fetchall():
            a = _actions(conn, b["id"], t["status"])
            if a["can_retry"] or a["can_discard"]:
                batch.append(NeedOut(kind="batch", test_id=t["id"], test_title=t["title"], batch_id=b["id"]))
                break  # one row for each test
    key = [NeedOut(kind="key", test_id=t["id"], test_title=t["title"]) for t in tests if t["status"] in ("printed", "key_review")]
    export = [NeedOut(kind="export", test_id=t["id"], test_title=t["title"]) for t in tests if t["status"] == "approved" and t["exported_at"] is None]
    return review + batch + key + export


@router.get("/api/classes/{class_id}/today", response_model=TodayOut)
def today(conn: Conn, class_id: UUID):
    x = _Ctx(conn, class_id, NO_FILTER)  # loads the class through RLS: 404 if it is not this teacher's
    cls = conn.execute("select name from classes where id = %s", (class_id,)).fetchone()
    titles = {r["id"]: r["title"] for r in conn.execute("select id, title from tests where class_id = %s", (class_id,))}
    series = progress(x.rows, x.skill_ids)
    notes = []
    for sk in x.skill_ids:
        # A skill can have several comparable groups. Show the one that spans the most tests.
        best = max(series[sk], key=lambda g: len(g.points), default=None)
        growth = None
        if best is not None:
            first, last = best.points[0], best.points[-1]
            growth = GrowthOut(from_pct=p1(first.mean_pct), to_pct=p1(last.mean_pct),
                               since_test_id=UUID(first.test_id), since_title=titles.get(UUID(first.test_id), ""))
        notes.append(SkillNote(skill_id=UUID(sk), tests=len(x.skill_tests.get(sk, ())), growth=growth))
    return TodayOut(class_name=cls["name"], target_set=x.target is not None,
                    meets_target_pct=None if x.target is None else float(x.target),
                    needs=_needs(conn, class_id), skills=notes)
