"""Student profile and error patterns. Pure.

No text here describes a student's motivation, ability, disability or learning style.
Only scores, counts and labels teachers set.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from decimal import Decimal
from typing import Iterable

from .metrics import Cell, ScoreRow, dec, pct, skill_cell, test_order


@dataclass(frozen=True)
class ErrorObs:
    """One answer of one student that has an error label."""
    student_code: str
    question_id: str
    question_label: str
    test_id: str
    label: str
    crop_ids: list[str] = field(default_factory=list)   # marked work, best first


def class_error_patterns(obs: Iterable[ErrorObs], max_crops: int = 3) -> list[dict]:
    """Per (label, question): the number of students with it, and up to 3 example crops
    from different students."""
    by: dict[tuple[str, str], list[ErrorObs]] = {}
    for o in obs:
        by.setdefault((o.label, o.question_id), []).append(o)
    out = []
    for (label, qid), items in by.items():
        students = sorted({o.student_code for o in items})
        crops: list[str] = []
        for s in students:
            first = next((o.crop_ids[0] for o in items if o.student_code == s and o.crop_ids), None)
            if first and len(crops) < max_crops:
                crops.append(first)
        out.append({"label": label, "question_id": qid, "question_label": items[0].question_label,
                    "test_id": items[0].test_id, "count": len(students), "example_crop_ids": crops})
    out.sort(key=lambda d: (-d["count"], d["label"], d["question_label"]))
    return out


def student_errors(obs: Iterable[ErrorObs], max_crops: int = 3) -> list[dict]:
    """One student's labels: observations (answers), assessments (tests), up to 3 crops."""
    by: dict[str, list[ErrorObs]] = {}
    for o in obs:
        by.setdefault(o.label, []).append(o)
    out = []
    for label, items in by.items():
        crops = [c for o in items for c in o.crop_ids[:1]][:max_crops]
        out.append({"label": label, "observations": len(items),
                    "assessments": len({o.test_id for o in items}),
                    "recurring": len(items) >= 2, "crop_ids": crops})
    out.sort(key=lambda d: (-d["observations"], d["label"]))
    return out


def _side(rows: list[ScoreRow]) -> dict:
    e = sum((dec(r.earned) for r in rows), Decimal(0))
    p = sum((dec(r.possible) for r in rows), Decimal(0))
    return {"test_id": rows[0].test_id, "date": rows[0].test_date, "date_source": rows[0].date_source,
            "version": rows[0].test_version, "earned": e, "possible": p,
            "score_pct": pct(e, p), "items": len({r.question_id for r in rows})}


def earlier_vs_latest(skill_rows: list[ScoreRow], evidence_min: int) -> dict | None:
    """Growth, only on questions linked as comparable. Use the earliest and the latest test
    that share a linked question, and only those questions. None if there is no such pair.
    `growth` is None when either side has fewer items than the evidence minimum."""
    linked = [r for r in skill_rows if r.comparable_key is not None]
    tests = [r.test_id for r in test_order(linked)]
    keys = {t: {r.comparable_key for r in linked if r.test_id == t} for t in tests}
    for i, early in enumerate(tests):
        for late in reversed(tests[i + 1:]):
            common = keys[early] & keys[late]
            if not common:
                continue
            a = _side([r for r in linked if r.test_id == early and r.comparable_key in common])
            b = _side([r for r in linked if r.test_id == late and r.comparable_key in common])
            limited = min(a["items"], b["items"]) < evidence_min
            growth = None
            if not limited and a["score_pct"] is not None and b["score_pct"] is not None:
                growth = b["score_pct"] - a["score_pct"]
            return {"earlier": a, "latest": b, "growth": growth, "limited": limited}
    return None


@dataclass(frozen=True)
class HistoryEntry:
    test_id: str
    date: date
    date_source: str
    version: int
    cell: Cell


@dataclass(frozen=True)
class SkillView:
    skill_id: str
    latest: Cell                       # all selected tests together
    history: list[HistoryEntry]        # one cell per test, oldest first


@dataclass(frozen=True)
class Profile:
    skills: list[SkillView]
    strengths: list[str]
    next_target: dict | None
    earlier_vs_latest: list[dict]
    assessment_history: list[str]
    reasoning_vs_execution: dict | None
    evidence: dict
    overall: dict

    @property
    def growth_available(self) -> bool:
        return bool(self.earlier_vs_latest)


def student_profile(rows: Iterable[ScoreRow], skills: list[str], target_pct, evidence_min: int,
                    band_pct=None) -> Profile:
    """`rows`: all final scores of one student. `skills`: the class skills, in display order."""
    rows = list(rows)
    views, growth, history_only = [], [], []
    for sk in skills:
        srows = [r for r in rows if r.skill_id == sk]
        tests = test_order(srows)
        history = [HistoryEntry(f.test_id, f.test_date, f.date_source, f.test_version,
                                skill_cell([r for r in srows if r.test_id == f.test_id], target_pct, evidence_min, band_pct))
                   for f in tests]
        views.append(SkillView(sk, skill_cell(srows, target_pct, evidence_min, band_pct), history))
        ev = earlier_vs_latest(srows, evidence_min)
        if ev:
            growth.append({"skill_id": sk, **ev})
        elif len(tests) >= 2:
            history_only.append(sk)

    rated = [v for v in views if v.latest.status is not None]
    strong = sorted((v for v in rated if v.latest.status == "met"),
                    key=lambda v: (-(v.latest.score_pct or 0), v.skill_id))[:2]
    nxt = None
    sufficient = [v for v in views if v.latest.evidence == "sufficient" and v.latest.score_pct is not None]
    if sufficient:
        low = min(sufficient, key=lambda v: (v.latest.score_pct, v.latest.earned, v.skill_id))
        # Only a skill below the target, and never a listed strength.
        if low.latest.status in ("developing", "review") and low.skill_id not in {v.skill_id for v in strong}:
            qs: dict[str, dict] = {}
            order = {f.test_id: i for i, f in enumerate(test_order(rows))}
            for r in rows:
                if r.skill_id == low.skill_id:
                    q = qs.setdefault(r.question_id, {"question_id": r.question_id, "test_id": r.test_id,
                                                      "question_label": r.question_label,
                                                      "earned": Decimal(0), "possible": Decimal(0)})
                    q["earned"] += dec(r.earned)
                    q["possible"] += dec(r.possible)
            nxt = {"skill_id": low.skill_id, "score_pct": low.latest.score_pct,
                   "questions": sorted(qs.values(), key=lambda d: (order[d["test_id"]], d["question_label"]))}

    # Only when the rubric has both kinds with points in them. One kind alone says nothing.
    rve = {}
    for kind in ("reasoning", "execution"):
        kr = [r for r in rows if r.part_kind == kind]
        rve[kind] = {"earned": sum((dec(r.earned) for r in kr), Decimal(0)),
                     "possible": sum((dec(r.possible) for r in kr), Decimal(0))}
    if not all(v["possible"] > 0 for v in rve.values()):
        rve = None
    return Profile(
        skills=views, strengths=[v.skill_id for v in strong], next_target=nxt, earlier_vs_latest=growth,
        assessment_history=history_only, reasoning_vs_execution=rve,
        evidence={"items": len({r.question_id for r in rows}), "assessments": len({r.test_id for r in rows}),
                  "latest_date": max((r.test_date for r in rows), default=None)},
        overall={"earned": sum((dec(r.earned) for r in rows), Decimal(0)),
                 "possible": sum((dec(r.possible) for r in rows), Decimal(0))},
    )
