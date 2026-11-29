"""Structured rule fields (spec 11.2) and the rule record."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict

Scope = Literal["question", "test", "subject", "teacher"]


class _Frozen(BaseModel):
    model_config = ConfigDict(frozen=True, extra="forbid")


class EquivalentForms(_Frozen):
    accept_decimal_for_fraction: bool
    decimal_tolerance: float
    accept_unsimplified: bool


class Rounding(_Frozen):
    mode: Literal["decimal_places", "sig_figs", "none"]
    digits: int
    penalty_points: float


class Units(_Frozen):
    required: bool
    missing_penalty: float
    wrong_penalty: float


class FollowThrough(_Frozen):
    enabled: bool


class NoWork(_Frozen):
    full_points: bool
    points_if_not_full: float


class McMarks(_Frozen):
    multiple_filled: Literal["zero", "teacher"]
    ambiguous: Literal["use_darkest", "teacher"]


RULE_KINDS: dict[str, type[BaseModel]] = {
    "equivalent_forms": EquivalentForms,
    "rounding": Rounding,
    "units": Units,
    "follow_through": FollowThrough,
    "no_work": NoWork,
    "mc_marks": McMarks,
}


class RuleRecord(_Frozen):
    """One row of the rules table. A text rule has `text` and no `fields`."""

    id: str
    scope: Scope
    scope_ref: str | None = None
    kind: str
    fields: dict | None = None
    text: str | None = None
    active: bool = True
