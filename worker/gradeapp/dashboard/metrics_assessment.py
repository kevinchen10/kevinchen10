"""Test-level metrics: score distribution, question analysis, progress, skill questions. Pure."""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date
from decimal import Decimal
from typing import Iterable

from .metrics import ScoreRow, dec, pct

# ---- score distribution ------------------------------------------------------------------


@dataclass(frozen=True)
class Bin:
    start: int
    end: int
    count: int


@dataclass(frozen=True)
class Distribution:
    n: int
    bins: list[Bin]
    median: Decimal | None
    q1: Decimal | None
    q3: Decimal | None


def median(xs: list[Decimal]) -> Decimal | None:
    s = sorted(xs)
    n = len(s)
    if n == 0:
        return None
    return s[n // 2] if n % 2 else (s[n // 2 - 1] + s[n // 2]) / 2


def quartiles(xs: list[Decimal]) -> tuple[Decimal | None, Decimal | None, Decimal | None]:
    """(q1, median, q3). The median splits the data. For odd n the median is left out of both halves.
    With one value, all three are that value."""
    s = sorted(xs)
    n = len(s)
    if n == 0:
        return None, None, None
    if n == 1:
        return s[0], s[0], s[0]
    return median(s[: n // 2]), median(s), median(s[(n + 1) // 2:])


def distribution(totals: Iterable[tuple[Decimal, Decimal]]) -> Distribution:
    """`totals`: (earned, possible) per student with a graded, non-absent copy.
    Ten bins of 10 points: [0,10) ... [90,100]. 100 is in the last bin."""
    pcts = [p for e, pos in totals if (p := pct(dec(e), dec(pos))) is not None]
    counts = [0] * 10
    for p in pcts:
        counts[min(int(p // 10), 9)] += 1
    q1, med, q3 = quartiles(pcts)
    return Distribution(len(pcts), [Bin(i * 10, i * 10 + 10, c) for i, c in enumerate(counts)], med, q1, q3)


# ---- question analysis -------------------------------------------------------------------


@dataclass(frozen=True)
class PartInfo:
    id: str
    name: str
    points: Decimal


@dataclass(frozen=True)
class QuestionInfo:
    id: str
    label: str
    type: str                       # 'mc' | 'computational'
    parts: list[PartInfo]
    flagged: bool = False
    choices: int | None = None      # number of bubbles for mc


@dataclass(frozen=True)
class AnswerInfo:
    student_code: str
    status: str                     # answers.status; 'blank' = omitted
    letter: str | None
    scores: dict[str, Decimal] = field(default_factory=dict)  # final score by part id


@dataclass(frozen=True)
class QuestionStats:
    question_id: str
    scored: int
    mean_points: Decimal | None
    possible: Decimal
    mean_pct: Decimal | None
    responses: int      # scored, not blank
    omissions: int      # scored, blank (0 points)
    missing: int        # no final score (R21): not counted as 0
    choice_counts: dict[str, int] | None
    deductions_by_part: list[dict]
    flagged: bool


def question_stats(q: QuestionInfo, answers: Iterable[AnswerInfo]) -> QuestionStats:
    answers = list(answers)
    part_ids = [p.id for p in q.parts]
    possible = sum((p.points for p in q.parts), Decimal(0))
    scored = [a for a in answers if part_ids and all(pid in a.scores for pid in part_ids)]
    omissions = sum(1 for a in scored if a.status == "blank")
    total = sum((sum((a.scores[pid] for pid in part_ids), Decimal(0)) for a in scored), Decimal(0))
    mean = total / len(scored) if scored else None
    choice_counts = None
    if q.type == "mc":
        choice_counts = {chr(65 + i): 0 for i in range(q.choices or 0)}
        choice_counts["blank"] = omissions
        for a in scored:
            if a.status == "blank":
                continue
            key = a.letter if a.letter else "other"
            choice_counts[key] = choice_counts.get(key, 0) + 1
        if not choice_counts.get("other"):
            choice_counts.pop("other", None)
    return QuestionStats(
        question_id=q.id, scored=len(scored), mean_points=mean, possible=possible,
        mean_pct=pct(mean, possible) if mean is not None else None,
        responses=len(scored) - omissions, omissions=omissions, missing=len(answers) - len(scored),
        choice_counts=choice_counts,
        deductions_by_part=[
            {"part_id": p.id, "name": p.name,
             "points_lost": sum((p.points - a.scores[p.id] for a in scored), Decimal(0))}
            for p in q.parts],
        flagged=q.flagged,
    )


# ---- progress on comparable checks -------------------------------------------------------


@dataclass(frozen=True)
class ProgressPoint:
    test_id: str
    test_date: date
    mean_pct: Decimal
    n: int          # students
    items: int      # comparable questions


def progress(rows: Iterable[ScoreRow], skills: list[str]) -> dict[str, list[ProgressPoint]]:
    """Per skill, one point per test, using only questions that have a comparable link.
    mean_pct = all points earned / all points possible on those questions. Empty list when none."""
    by: dict[tuple[str, str], list[ScoreRow]] = {}
    for r in rows:
        if r.skill_id is not None and r.comparable_key is not None:
            by.setdefault((r.skill_id, r.test_id), []).append(r)
    out: dict[str, list[ProgressPoint]] = {sk: [] for sk in skills}
    for (sk, test_id), rs in by.items():
        if sk not in out:
            continue
        p = pct(sum((dec(r.earned) for r in rs), Decimal(0)), sum((dec(r.possible) for r in rs), Decimal(0)))
        if p is not None:
            out[sk].append(ProgressPoint(test_id, rs[0].test_date, p, len({r.student_code for r in rs}),
                                         len({r.question_id for r in rs})))
    for pts in out.values():
        pts.sort(key=lambda x: (x.test_date, x.test_id))
    return out


# ---- questions that support a skill ------------------------------------------------------


def skill_questions(rows: Iterable[ScoreRow], skill_id: str) -> list[dict]:
    """For each question with parts on the skill: points on those parts, over all students."""
    by: dict[str, list[ScoreRow]] = {}
    for r in rows:
        if r.skill_id == skill_id:
            by.setdefault(r.question_id, []).append(r)
    out = []
    for qid, rs in by.items():
        e = sum((dec(r.earned) for r in rs), Decimal(0))
        p = sum((dec(r.possible) for r in rs), Decimal(0))
        out.append({"question_id": qid, "test_id": rs[0].test_id, "label": rs[0].question_label,
                    "earned": e, "possible": p, "mean_pct": pct(e, p),
                    "students": len({r.student_code for r in rs})})
    out.sort(key=lambda d: (d["test_id"], d["label"]))
    return out
