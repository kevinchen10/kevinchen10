"""Skill metrics. Pure: dataclasses in, dataclasses out, no database.

Numbers are exact (Decimal). Round only at the API edge.
Only final scores of approved tests come in. The caller filters.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from typing import Iterable, Literal

Status = Literal["met", "developing", "review"]
Evidence = Literal["sufficient", "limited", "none"]

DEFAULT_BAND = Decimal(15)  # points below the target that still count as "developing"


def dec(x: Decimal | float | int | str) -> Decimal:
    return x if isinstance(x, Decimal) else Decimal(str(x))


@dataclass(frozen=True)
class ScoreRow:
    """One final score of one rubric part of one student."""
    student_code: str
    skill_id: str | None
    rubric_part_id: str
    question_id: str
    test_id: str
    earned: Decimal
    possible: Decimal
    test_date: date
    part_kind: str | None = None        # 'reasoning' | 'execution' | None
    question_label: str = ""
    comparable_key: str | None = None   # same key = questions linked as comparable
    test_rank: int = 0                  # order of the class tests in time (set by the query; never from ids)
    date_source: str = "created"        # 'given' | 'first_scan' | 'created'
    test_version: int = 1


@dataclass(frozen=True)
class Cell:
    earned: Decimal
    possible: Decimal
    score_pct: Decimal | None   # None when possible == 0
    items: int                  # distinct questions with a final score on this skill
    assessments: int            # distinct tests
    latest_date: date | None
    evidence: Evidence
    status: Status | None       # None: not enough evidence, no target, or nothing possible

    @property
    def meets(self) -> bool | None:
        return None if self.status is None else self.status == "met"


def test_order(rows: Iterable[ScoreRow]) -> list[ScoreRow]:
    """One row for each test, oldest first. Order: date, then rank. The test id only breaks a tie
    when no rank was given (pure tests)."""
    first: dict[str, ScoreRow] = {}
    for r in rows:
        first.setdefault(r.test_id, r)
    return sorted(first.values(), key=lambda r: (r.test_date, r.test_rank, r.test_id))


def pct(earned: Decimal, possible: Decimal) -> Decimal | None:
    return None if possible == 0 else dec(earned) * 100 / dec(possible)


def evidence_level(items: int, evidence_min: int) -> Evidence:
    if items <= 0:
        return "none"
    return "sufficient" if items >= evidence_min else "limited"


def classify(earned: Decimal, possible: Decimal, target_pct, band_pct) -> Status | None:
    """met: pct >= target. developing: target - band <= pct < target. review: below that.
    Compared without division, so the edges are exact."""
    if target_pct is None or possible == 0:
        return None
    target = dec(target_pct)
    band = DEFAULT_BAND if band_pct is None else dec(band_pct)
    e = dec(earned) * 100
    if e >= target * possible:
        return "met"
    if e >= (target - band) * possible:
        return "developing"
    return "review"


def skill_cell(rows: Iterable[ScoreRow], target_pct, evidence_min: int, band_pct=None) -> Cell:
    """The cell of one student on one skill. `rows` are that student's rows on that skill."""
    rows = list(rows)
    earned = sum((dec(r.earned) for r in rows), Decimal(0))
    possible = sum((dec(r.possible) for r in rows), Decimal(0))
    items = len({r.question_id for r in rows})
    evidence = evidence_level(items, evidence_min)
    status = classify(earned, possible, target_pct, band_pct) if evidence == "sufficient" else None
    return Cell(
        earned=earned, possible=possible, score_pct=pct(earned, possible), items=items,
        assessments=len({r.test_id for r in rows}),
        latest_date=max((r.test_date for r in rows), default=None),
        evidence=evidence, status=status,
    )


def group_rows(rows: Iterable[ScoreRow]) -> dict[tuple[str, str], list[ScoreRow]]:
    """Rows by (student, skill). Rows with no skill are left out."""
    out: dict[tuple[str, str], list[ScoreRow]] = {}
    for r in rows:
        if r.skill_id is not None:
            out.setdefault((r.student_code, r.skill_id), []).append(r)
    return out


def absent_students(skill_id: str, students: Iterable[str], present: set[tuple[str, str]] | None,
                    skill_tests: dict[str, set[str]] | None) -> set[str]:
    """Students with no scanned copy on every approved test that assessed the skill.
    `present` holds (student, test) pairs with a used copy. With no such test, nobody is absent."""
    tests = (skill_tests or {}).get(skill_id) or set()
    if not tests or present is None:
        return set()
    return {s for s in students if not any((s, t) in present for t in tests)}


@dataclass(frozen=True)
class SkillSummary:
    skill_id: str
    roster: int
    met: int
    developing: int
    review: int
    limited: int
    none: int       # no evidence, and not absent on every test of the skill
    absent: int
    unrated: int    # sufficient evidence but no status (no target set)
    sufficient: int
    target_set: bool
    pct_meeting: Decimal | None   # met / sufficient * 100; None without target or evidence
    sentence: str


def _count(n: int, one: str, many: str) -> str:
    return f"{n} {one if n == 1 else many}"


def summary_sentence(met: int, sufficient: int, limited: int, none: int, absent: int, target_set: bool) -> str:
    """A plain sentence built from the counts. The denominator is always shown."""
    if not target_set:
        head = (f"No target is set. {_count(sufficient, 'student has', 'students have')} sufficient evidence"
                if sufficient else "No target is set. No student has sufficient evidence yet")
    elif sufficient:
        head = f"{met} of {sufficient} with sufficient evidence meet the target"
    else:
        head = "No student has sufficient evidence yet"
    parts = [head]
    if limited:
        parts.append(f"{limited} {'has' if limited == 1 else 'have'} limited evidence")
    if none:
        parts.append(f"{none} {'has' if none == 1 else 'have'} no evidence")
    if absent:
        parts.append(f"{absent} {'was' if absent == 1 else 'were'} absent")
    return "; ".join(parts) + "."


def skill_overview(rows: Iterable[ScoreRow], students: list[str], skills: list[str], target_pct,
                   evidence_min: int, band_pct=None, present: set[tuple[str, str]] | None = None,
                   skill_tests: dict[str, set[str]] | None = None) -> list[SkillSummary]:
    """Counts per skill. met + developing + review + unrated + limited + none + absent == len(students)."""
    grouped = group_rows(rows)
    out = []
    for sk in skills:
        counts = {"met": 0, "developing": 0, "review": 0, "limited": 0, "none": 0, "absent": 0, "unrated": 0}
        sufficient = 0
        no_evidence = []
        for s in students:
            cell = skill_cell(grouped.get((s, sk), []), target_pct, evidence_min, band_pct)
            if cell.evidence == "sufficient":
                sufficient += 1
                counts[cell.status or "unrated"] += 1
            elif cell.evidence == "limited":
                counts["limited"] += 1
            else:
                no_evidence.append(s)
        gone = absent_students(sk, no_evidence, present, skill_tests)
        counts["absent"] = len(gone)
        counts["none"] = len(no_evidence) - len(gone)
        target_set = target_pct is not None
        out.append(SkillSummary(
            skill_id=sk, roster=len(students), sufficient=sufficient, target_set=target_set,
            pct_meeting=(Decimal(counts["met"]) * 100 / sufficient) if target_set and sufficient else None,
            sentence=summary_sentence(counts["met"], sufficient, counts["limited"], counts["none"],
                                      counts["absent"], target_set),
            **counts,
        ))
    return out
