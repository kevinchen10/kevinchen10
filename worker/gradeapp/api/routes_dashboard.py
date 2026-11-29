"""Dashboard: summary, then evidence, then action. Reads approved, final data only.

Rounding happens here, at the edge: percentages to 1 decimal. Names appear only in the student
list, the matrix, the student profile and the skill drill-down, for the owning teacher (RLS).
"""
from __future__ import annotations

from datetime import date
from decimal import ROUND_HALF_UP, Decimal
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel

from .. import audit
from ..config import get_settings
from ..dashboard import queries
from ..dashboard.metrics import Cell, group_rows, skill_cell, skill_overview, absent_students
from ..dashboard.metrics_assessment import distribution, progress, question_stats, skill_questions, students_with_missing
from ..dashboard.metrics_student import class_error_patterns, student_errors, student_profile
from ..dashboard.queries import Filters
from .deps import current_teacher, tx
from .routes_classes import _load_class
from .routes_tests import _load_test

router = APIRouter()

CROPS = 3


# ---- output helpers (the only place that rounds) ------------------------------------------

def p1(x: Decimal | None) -> float | None:
    return None if x is None else float(x.quantize(Decimal("0.1"), rounding=ROUND_HALF_UP))


def num(x: Decimal | None) -> float | int | None:
    if x is None:
        return None
    return int(x) if x == x.to_integral_value() else float(x)


def cell_out(c: Cell) -> dict:
    return {"earned": num(c.earned), "possible": num(c.possible), "score_pct": p1(c.score_pct), "items": c.items,
            "assessments": c.assessments, "latest_date": c.latest_date, "evidence": c.evidence,
            "status": c.status, "meets": c.meets}


def _filters(test_ids: str | None, skill_id: UUID | None, date_from: date | None, date_to: date | None) -> Filters:
    ids = None
    if test_ids is not None:
        try:
            ids = [UUID(t.strip()) for t in test_ids.split(",") if t.strip()]
        except ValueError:
            raise HTTPException(status_code=422, detail="test_ids must be a comma list of ids")
    return Filters(ids, skill_id, date_from, date_to)


def class_filters(test_ids: str | None = Query(None), skill_id: UUID | None = Query(None),
                  date_from: date | None = Query(None), date_to: date | None = Query(None)) -> Filters:
    return _filters(test_ids, skill_id, date_from, date_to)


def path_filters(test_ids: str | None = Query(None), date_from: date | None = Query(None),
                 date_to: date | None = Query(None)) -> Filters:
    """Filters for a route that has the skill in its path."""
    return _filters(test_ids, None, date_from, date_to)


def _settings(cls: dict) -> tuple[Decimal | None, Decimal | None, int]:
    return cls["meets_target_pct"], cls["developing_band_pct"], get_settings().evidence_min_items


def _class(conn, class_id: UUID) -> dict:
    return _load_class(conn, class_id)  # 404 if it is not this teacher's (R10)


class _Ctx:
    """What most class endpoints need, loaded once."""

    def __init__(self, conn, class_id: UUID, f: Filters):
        cls = _class(conn, class_id)
        self.target, self.band, self.evidence_min = _settings(cls)
        self.students = queries.roster(conn, class_id)
        self.codes = [s["student_code"] for s in self.students]
        names = queries.skill_names(conn)
        self.skills = [{"skill_id": str(s["id"]), "name": s["name"]} for s in queries.class_skills(conn, class_id, f)]
        self.skill_ids = [s["skill_id"] for s in self.skills]
        # With a skill filter, rows of other skills and untagged rows are dropped everywhere.
        self.rows = [r for r in queries.score_rows(conn, class_id, f) if f.skill_id is None or r.skill_id == str(f.skill_id)]
        self.names = names
        self.present, self.skill_tests = queries.presence(conn, class_id, f)
        self.by = group_rows(self.rows)
        self.conn, self.class_id, self.f = conn, class_id, f

    def cell(self, code: str, skill_id: str) -> Cell:
        return skill_cell(self.by.get((code, skill_id), []), self.target, self.evidence_min, self.band)


# ---- class endpoints ------------------------------------------------------------------------

@router.get("/api/classes/{class_id}/dashboard/skills")
def skills_overview(class_id: UUID, f: Filters = Depends(class_filters), conn=Depends(tx, scope="function")):
    x = _Ctx(conn, class_id, f)
    summaries = skill_overview(x.rows, x.codes, x.skill_ids, x.target, x.evidence_min, x.band, x.present, x.skill_tests)
    names = {s["skill_id"]: s["name"] for s in x.skills}
    return {
        "target_set": x.target is not None,
        "meets_target_pct": num(x.target), "developing_band_pct": num(x.band),
        "evidence_min_items": x.evidence_min, "roster": len(x.codes),
        "skills": [{"skill_id": s.skill_id, "name": names[s.skill_id], "roster": s.roster, "met": s.met,
                    "developing": s.developing, "review": s.review, "limited": s.limited, "none": s.none,
                    "absent": s.absent, "unrated": s.unrated, "sufficient": s.sufficient,
                    "pct_meeting": p1(s.pct_meeting), "sentence": s.sentence} for s in summaries],
    }


@router.get("/api/classes/{class_id}/dashboard/matrix")
def matrix(class_id: UUID, f: Filters = Depends(class_filters), conn=Depends(tx, scope="function")):
    x = _Ctx(conn, class_id, f)
    cells: dict[str, dict] = {}
    for code in x.codes:
        row = {}
        for sk in x.skill_ids:
            c = cell_out(x.cell(code, sk))
            c["absent"] = c["evidence"] == "none" and bool(
                absent_students(sk, [code], x.present, x.skill_tests))
            row[sk] = c
        cells[code] = row
    return {"target_set": x.target is not None, "students": x.students, "skills": x.skills, "cells": cells}


@router.get("/api/classes/{class_id}/dashboard/errors")
def errors(class_id: UUID, f: Filters = Depends(class_filters), conn=Depends(tx, scope="function")):
    _class(conn, class_id)
    return [{"label": e["label"], "question_label": e["question_label"], "test_id": e["test_id"],
             "question_id": e["question_id"], "count": e["count"], "example_crop_ids": e["example_crop_ids"]}
            for e in class_error_patterns(queries.error_obs(conn, class_id, f), CROPS)]


@router.get("/api/classes/{class_id}/dashboard/progress")
def comparable_progress(class_id: UUID, f: Filters = Depends(class_filters), conn=Depends(tx, scope="function")):
    x = _Ctx(conn, class_id, f)
    series = progress(x.rows, x.skill_ids)
    return {"skills": [{"skill_id": s["skill_id"], "name": s["name"],
                        "series": [{"group_key": g.group_key, "group_label": g.group_label,
                                    "points": [{"test_id": p.test_id, "date": p.test_date, "date_source": p.date_source,
                                                "version": p.version, "mean_pct": p1(p.mean_pct), "n": p.n,
                                                "items": p.items} for p in g.points]}
                                   for g in series[s["skill_id"]]]}
                       for s in x.skills]}


@router.get("/api/classes/{class_id}/dashboard/skills/{skill_id}")
def skill_drilldown(class_id: UUID, skill_id: UUID, f: Filters = Depends(path_filters), conn=Depends(tx, scope="function")):
    x = _Ctx(conn, class_id, f)
    sk = str(skill_id)
    if sk not in x.skill_ids:
        if conn.execute("select 1 from skills where id = %s", (skill_id,)).fetchone() is None:
            raise HTTPException(status_code=404, detail="Skill not found")
    cells = {s["student_code"]: x.cell(s["student_code"], sk) for s in x.students}
    counts = {"sufficient": 0, "limited": 0, "none": 0, "absent": 0}
    gone = absent_students(sk, [c for c, v in cells.items() if v.evidence == "none"], x.present, x.skill_tests)
    for code, c in cells.items():
        counts["absent" if code in gone else c.evidence] += 1
    review = [s for s in x.students if cells[s["student_code"]].status == "review"]
    srows = [r for r in x.rows if r.skill_id == sk]
    crops = queries.crops_by_answer(conn, class_id, {(r.student_code, r.question_id) for r in srows
                                                      if cells[r.student_code].status == "review"})
    needs = []
    for s in review:
        code = s["student_code"]
        per_q: dict[str, dict] = {}
        for r in srows:
            if r.student_code == code:
                q = per_q.setdefault(r.question_id, {"question_id": r.question_id, "test_id": r.test_id,
                                                      "question_label": r.question_label,
                                                      "crop_ids": crops.get((code, r.question_id), []),
                                                      "points": Decimal(0), "possible": Decimal(0)})
                q["points"] += r.earned
                q["possible"] += r.possible
        answers = [{**q, "points": num(q["points"]), "possible": num(q["possible"])} for q in per_q.values()]
        needs.append({"student_code": code, "name": s["name"], "cell": cell_out(cells[code]), "answers": answers})
    needs.sort(key=lambda n: (n["cell"]["score_pct"] if n["cell"]["score_pct"] is not None else 101, n["name"]))
    return {
        "skill_id": sk, "name": x.names.get(sk), "target_set": x.target is not None, "needs_review": needs,
        "questions": [{**q, "earned": num(q["earned"]), "possible": num(q["possible"]), "mean_pct": p1(q["mean_pct"])}
                      for q in skill_questions(x.rows, sk)],
        "evidence_counts": counts,
    }


@router.get("/api/classes/{class_id}/dashboard/students/{student_code}")
def student_dashboard(class_id: UUID, student_code: str, f: Filters = Depends(class_filters), conn=Depends(tx, scope="function")):
    x = _Ctx(conn, class_id, f)
    me = next((s for s in x.students if s["student_code"] == student_code), None)
    if me is None:
        raise HTTPException(status_code=404, detail="Student not found")
    rows = [r for r in x.rows if r.student_code == student_code]
    p = student_profile(rows, x.skill_ids, x.target, x.evidence_min, x.band)
    name = {s["skill_id"]: s["name"] for s in x.skills}

    def side(d):
        return {**d, "earned": num(d["earned"]), "possible": num(d["possible"]), "score_pct": p1(d["score_pct"])}

    nt = p.next_target
    rve = p.reasoning_vs_execution
    return {
        "student_code": student_code, "name": me["name"], "target_set": x.target is not None,
        "skills": [{"skill_id": v.skill_id, "name": name[v.skill_id], "latest": cell_out(v.latest),
                    "history": [{"test_id": h.test_id, "date": h.date, "date_source": h.date_source,
                                 "version": h.version, "cell": cell_out(h.cell)} for h in v.history]}
                   for v in p.skills],
        "growth_available": p.growth_available,
        "strengths": [{"skill_id": s, "name": name[s]} for s in p.strengths],
        "next_target": None if nt is None else {
            "skill_id": nt["skill_id"], "name": name[nt["skill_id"]], "score_pct": p1(nt["score_pct"]),
            "questions": [{**q, "earned": num(q["earned"]), "possible": num(q["possible"])} for q in nt["questions"]]},
        "recurring_errors": student_errors(queries.error_obs(conn, class_id, f, student_code), CROPS),
        "earlier_vs_latest": [{"skill_id": e["skill_id"], "name": name[e["skill_id"]], "label": "growth",
                               "earlier": side(e["earlier"]), "latest": side(e["latest"]),
                               "growth": p1(e["growth"]), "limited": e["limited"]} for e in p.earlier_vs_latest],
        "assessment_history": [{"skill_id": s, "name": name[s]} for s in p.assessment_history],
        "reasoning_vs_execution": None if rve is None else {
            k: {"earned": num(v["earned"]), "possible": num(v["possible"])} for k, v in rve.items()},
        "evidence": p.evidence,
        "overall": {"earned": num(p.overall["earned"]), "possible": num(p.overall["possible"])},
    }


# ---- test endpoints -------------------------------------------------------------------------

def _approved_test(conn, test_id: UUID) -> dict:
    test = _load_test(conn, test_id)
    if test["status"] != "approved":
        raise HTTPException(status_code=409, detail="Approve the test first")
    return test


@router.get("/api/tests/{test_id}/dashboard/questions")
def question_analysis(test_id: UUID, conn=Depends(tx, scope="function")):
    _approved_test(conn, test_id)
    questions, answers, _ = queries.assessment_data(conn, test_id)
    out = []
    for q in questions:
        st = question_stats(q, answers.get(q.id, []))
        out.append({
            "question_id": q.id, "label": q.label, "type": q.type, "mean_points": num(st.mean_points),
            "possible": num(st.possible), "mean_pct": p1(st.mean_pct), "responses": st.responses,
            "scored": st.scored, "omissions": st.omissions, "missing": st.missing,
            "choice_counts": st.choice_counts,
            "deductions_by_part": [{"part_id": d["part_id"], "name": d["name"], "points_lost": num(d["points_lost"])}
                                   for d in st.deductions_by_part],
            "flagged": st.flagged})
    return out


@router.get("/api/tests/{test_id}/dashboard/distribution")
def score_distribution(test_id: UUID, conn=Depends(tx, scope="function")):
    _approved_test(conn, test_id)
    questions, answers, totals = queries.assessment_data(conn, test_id)
    d = distribution(totals)
    return {"n": d.n, "students_with_missing": students_with_missing(questions, answers), "bins": [{"from": b.start, "to": b.end, "count": b.count} for b in d.bins],
            "median": p1(d.median), "q1": p1(d.q1), "q3": p1(d.q3)}


class FlagIn(BaseModel):
    flagged: bool


@router.post("/api/questions/{question_id}/flag")
def flag_question(question_id: UUID, body: FlagIn, teacher_id: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    """Mark a question for review. It changes no grade."""
    q = conn.execute("select id, flagged from questions where id = %s for update", (question_id,)).fetchone()
    if q is None:
        raise HTTPException(status_code=404, detail="Question not found")
    if q["flagged"] != body.flagged:
        conn.execute("update questions set flagged = %s where id = %s", (body.flagged, question_id))
        audit.log(conn, teacher_id, "question", question_id, "flagged", q["flagged"], body.flagged)
    return {"id": question_id, "flagged": body.flagged}
