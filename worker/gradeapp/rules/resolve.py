"""Rule precedence: question, then test, then subject, then teacher default."""
from __future__ import annotations

from dataclasses import dataclass, field

from pydantic import BaseModel

from .models import RULE_KINDS, RuleRecord

_RANK = {"question": 0, "test": 1, "subject": 2, "teacher": 3}


def _applies(r: RuleRecord, question_id: str, test_id: str, subject: str) -> bool:
    if r.scope == "teacher":
        return True
    ref = {"question": question_id, "test": test_id, "subject": subject}[r.scope]
    return r.scope_ref == ref


def _is_structured(r: RuleRecord) -> bool:
    return r.fields is not None and r.kind in RULE_KINDS


@dataclass(frozen=True)
class Resolved:
    rule: RuleRecord | None
    overrides_default: bool


def resolve(
    rules: list[RuleRecord], kind: str, question_id: str, test_id: str, subject: str
) -> Resolved:
    """Pick the narrowest active structured rule of this kind.

    Two rules at the same scope: the one later in the list wins
    (the store lists rules oldest first).
    """
    found = [
        r
        for r in rules
        if r.active and r.kind == kind and _is_structured(r)
        and _applies(r, question_id, test_id, subject)
    ]
    if not found:
        return Resolved(None, False)
    best = min(_RANK[r.scope] for r in found)
    winner = [r for r in found if _RANK[r.scope] == best][-1]
    has_default = any(r.scope == "teacher" for r in found)
    return Resolved(winner, winner.scope != "teacher" and has_default)


@dataclass(frozen=True)
class ResolvedRules:
    equivalent_forms: BaseModel | None = None
    rounding: BaseModel | None = None
    units: BaseModel | None = None
    follow_through: BaseModel | None = None
    no_work: BaseModel | None = None
    mc_marks: BaseModel | None = None
    text_rules: list[str] = field(default_factory=list)


def resolve_all(
    rules: list[RuleRecord], question_id: str, test_id: str, subject: str
) -> ResolvedRules:
    parsed = {}
    for kind, model in RULE_KINDS.items():
        res = resolve(rules, kind, question_id, test_id, subject)
        parsed[kind] = model.model_validate(res.rule.fields) if res.rule else None
    texts = [
        r.text
        for r in rules
        if r.active and r.text and not _is_structured(r)
        and _applies(r, question_id, test_id, subject)
    ]
    return ResolvedRules(**parsed, text_rules=texts)
