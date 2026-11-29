"""Clarification generator (spec 11.1). Code makes the questions, not an AI."""
from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Literal

from .models import RuleRecord, Scope
from .resolve import resolve


@dataclass(frozen=True)
class QuestionCtx:
    id: str
    label: str
    type: Literal["mc", "computational"]
    points: float
    correct_answer: str | None
    correct_unit: str | None
    # (part id, part name, skill id or None)
    rubric_parts: list[tuple[str, str, str | None]]


@dataclass(frozen=True)
class ClarificationDraft:
    topic: str
    question_id: str | None
    scope: Scope
    prompt: str
    part_id: str | None = None  # set for skill_tag


_DECIMAL = re.compile(r"[-+]?(\d+\.\d+|\.\d+)")
_INTEGER = re.compile(r"[-+]?\d+")


def _clean(key: str) -> str:
    # Drop spaces and LaTeX thin spaces / thousands marks.
    return re.sub(r"(\\[,;! ]|\s)", "", key)


def is_decimal_key(key: str | None) -> bool:
    """True if the whole key is a plain decimal number, for example 3.14 or -0.5."""
    return bool(key) and bool(_DECIMAL.fullmatch(_clean(key)))


def is_exact_form_key(key: str | None) -> bool:
    """True if the key is a fraction, a radical or a symbolic expression.

    Rule: it is not empty, not a plain decimal, and not a plain integer.
    So \\frac{1}{2}, \\sqrt{2}, 2\\pi, x^2 and 1/3 count. 12 and 0.5 do not.
    """
    if not key or not _clean(key):
        return False
    c = _clean(key)
    return not _DECIMAL.fullmatch(c) and not _INTEGER.fullmatch(c)


def has_unit(unit: str | None) -> bool:
    """True if the key has a non-blank unit."""
    return bool(unit and unit.strip())


def applicable_kinds(q: QuestionCtx) -> set[str]:
    """Structured rule kinds that apply to this question ("applies when" in spec 11.1).

    The grading pipeline reuses this to check rule coverage.
    """
    if q.type == "mc":
        return {"mc_marks"}
    kinds = {"no_work"}
    if is_exact_form_key(q.correct_answer):
        kinds.add("equivalent_forms")
    if is_decimal_key(q.correct_answer):
        kinds.add("rounding")
    if has_unit(q.correct_unit):
        kinds.add("units")
    if len(q.rubric_parts) >= 2:
        kinds.add("follow_through")
    return kinds


# Topic order follows the source table.
_TEACHER_TOPICS: list[tuple[str, str]] = [
    ("equivalent_forms", "Accept 0.333 for 1/3? Accept an unsimplified fraction?"),
    ("rounding", "How many decimal places or significant figures?"),
    ("units", "Units missing or wrong: how many points to subtract?"),
    (
        "follow_through",
        "Error in step 1, then correct method: give credit for the later steps?",
    ),
    ("no_work", "Correct final answer, no work shown: full points?"),
    ("mc_marks", "Two bubbles filled, or one erased: how to grade?"),
]


def generate_clarifications(
    test_id: str, subject: str, questions: list[QuestionCtx], rules: list[RuleRecord]
) -> list[ClarificationDraft]:
    drafts: list[ClarificationDraft] = []

    # Teacher-default topics: once per test, only if some question that
    # the topic applies to has no rule that resolves.
    for kind, prompt in _TEACHER_TOPICS:
        for q in questions:
            if kind in applicable_kinds(q) and resolve(
                rules, kind, q.id, test_id, subject
            ).rule is None:
                drafts.append(ClarificationDraft(kind, None, "teacher", prompt))
                break

    # Per-question topics.
    for q in questions:
        if q.type == "computational" and q.points > 1 and len(q.rubric_parts) == 1:
            drafts.append(
                ClarificationDraft(
                    "points_split",
                    q.id,
                    "question",
                    f"{q.label}: how many points for setup, method, and arithmetic?",
                )
            )
        for part_id, part_name, skill in q.rubric_parts:
            if not skill:
                drafts.append(
                    ClarificationDraft(
                        "skill_tag",
                        q.id,
                        "question",
                        f"{q.label} {part_name} part: which skill does it test?",
                        part_id,
                    )
                )
    return drafts
