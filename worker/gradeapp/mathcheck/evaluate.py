"""Apply the structured rules to a student answer and a key answer."""
from __future__ import annotations

import math
from dataclasses import dataclass, field
from decimal import ROUND_HALF_UP, Decimal
from typing import Literal

from gradeapp.mathcheck.compare import StandardForm
from gradeapp.rules.models import EquivalentForms, Rounding, Units


@dataclass(frozen=True)
class Penalty:
    kind: Literal["units", "rounding"]
    points: float


@dataclass(frozen=True)
class Evaluation:
    correct: bool
    penalties: list[Penalty] = field(default_factory=list)


_WRONG = Evaluation(False, [])


def _is_fraction(sf: StandardForm) -> bool:
    """The key is a plain exact fraction (a rational that is not a whole number)."""
    return (
        not sf.is_decimal
        and sf.key.startswith("Rational(")
        and sf.value is not None
        and math.isfinite(sf.value)
        and sf.value != int(sf.value)
    )


def _round_to(x: float, rounding: Rounding) -> Decimal | None:
    if not math.isfinite(x) or abs(x) > 1e15:
        return None
    try:
        return _round_checked(x, rounding)
    except (ArithmeticError, ValueError):
        return None


def _round_checked(x: float, rounding: Rounding) -> Decimal | None:
    d = Decimal(repr(x))
    if rounding.mode == "decimal_places":
        places = rounding.digits
    elif rounding.mode == "sig_figs":
        if x == 0:
            return Decimal(0)
        places = rounding.digits - 1 - math.floor(math.log10(abs(x)))
    else:
        return None
    return d.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)


def _numbers_match(
    student: StandardForm,
    key: StandardForm,
    s_key: str,
    k_key: str,
    s_val: float | None,
    k_val: float | None,
    eq: EquivalentForms,
    rounding: Rounding | None,
) -> bool:
    """Compare two numbers."""
    if _is_fraction(key) and student.is_decimal:
        if not eq.accept_decimal_for_fraction or s_val is None or k_val is None:
            return False
        return abs(s_val - k_val) <= eq.decimal_tolerance
    if s_key == k_key:
        return True
    if rounding is not None and rounding.mode != "none" and s_val is not None and k_val is not None:
        a, b = _round_to(s_val, rounding), _round_to(k_val, rounding)
        return a is not None and a == b
    return False


def evaluate(
    student: StandardForm,
    key: StandardForm,
    eq: EquivalentForms | None,
    rounding: Rounding | None,
    units: Units | None,
) -> Evaluation:
    """Decide if the student answer is correct and which penalties apply.

    With no rules, use strict defaults: exact symbolic equality in simplest form, no decimal for a fraction, units needed when the
    key has a unit, and no penalties.
    """
    if eq is None:  # strict: no decimal for a fraction, simplest form only
        eq = EquivalentForms(accept_decimal_for_fraction=False, decimal_tolerance=0, accept_unsimplified=False)
    penalties: list[Penalty] = []

    # Simplest form.
    if not eq.accept_unsimplified and not student.is_simplified:
        return _WRONG

    # Units: pick which numbers to compare.
    s_key, k_key, s_val, k_val = student.key, key.key, student.value, key.value
    if key.unit is None:
        if student.unit is not None and units is None:
            return _WRONG  # strict: a unit that the key does not have
        s_key, s_val = student.raw_key or student.key, student.raw_value
    elif student.unit == key.unit:
        pass  # same dimension; both numbers are already in base units
    else:
        required = units is None or units.required
        s_key, s_val = student.raw_key or student.key, student.raw_value
        k_key, k_val = key.raw_key or key.key, key.raw_value
        if required:
            if units is None:
                return _WRONG
            points = units.missing_penalty if student.unit is None else units.wrong_penalty
            if points > 0:
                penalties.append(Penalty("units", points))

    match = _numbers_match(student, key, s_key, k_key, s_val, k_val, eq, rounding)
    if not match:
        return _WRONG

    if rounding is not None and rounding.mode != "none" and not _is_fraction(key):
        written = student.decimals if rounding.mode == "decimal_places" else student.sig_figs
        if written is not None and written != rounding.digits and rounding.penalty_points > 0:
            penalties.append(Penalty("rounding", rounding.penalty_points))
    return Evaluation(True, penalties)
