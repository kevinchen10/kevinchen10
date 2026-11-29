"""Compare readings and build the standard form of an answer."""
from __future__ import annotations

from dataclasses import dataclass
from functools import lru_cache

import pint
import sympy

from gradeapp.mathcheck import sandbox
from gradeapp.mathcheck.parse import (
    MathParseError,
    has_decimal,
    is_simplified_form,
    parse_math,
    split_unit,
    written_digits,
)

_ureg: pint.UnitRegistry | None = None


def get_ureg() -> pint.UnitRegistry:
    """One registry per process, built on first use. Pint registries are costly to build."""
    global _ureg
    if _ureg is None:
        _ureg = pint.UnitRegistry()
    return _ureg


@dataclass(frozen=True)
class UnitInfo:
    base: str  # canonical unit text; equal text means same dimension and same scale
    factor: sympy.Rational  # multiply a number in the written unit to get the base unit
    known: bool


@lru_cache(maxsize=512)
def unit_info(text: str) -> UnitInfo:
    """Pint base-unit info for a unit text. Unknown text only equals itself."""
    plain = text.replace("^", "**")
    ureg = get_ureg()
    try:
        unit = ureg.parse_units(plain)
        one = ureg.Quantity(1, unit).to_base_units()
        two = ureg.Quantity(2, unit).to_base_units()
        if abs(two.magnitude - 2 * one.magnitude) > 1e-9 * abs(one.magnitude):
            # Offset unit such as degC: keep it as it is, no conversion.
            return UnitInfo(str(unit), sympy.Integer(1), True)
        factor = sympy.Rational(f"{one.magnitude:.12g}")
        return UnitInfo(str(one.units), factor, True)
    except Exception:  # unknown unit, bad syntax: only equals itself
        return UnitInfo("?" + text, sympy.Integer(1), False)


def unit_is_known(text: str) -> bool:
    return unit_info(text).known


@dataclass(frozen=True)
class StandardForm:
    key: str  # canonical text of the number, in base units
    value: float | None  # numeric value in base units, if there is one
    unit: str | None  # Pint base-unit text
    decimals: int | None
    sig_figs: int | None
    is_simplified: bool
    is_decimal: bool
    # The number as written, before unit conversion. Used when a unit is missing or wrong.
    raw_key: str = ""
    raw_value: float | None = None


def _canon(expr: sympy.Expr) -> sympy.Expr:
    return sympy.nsimplify(sympy.expand(sympy.simplify(expr)), rational=True)


def _float(expr: sympy.Expr) -> float | None:
    if expr.free_symbols:
        return None
    try:
        return float(expr)
    except (TypeError, ValueError, OverflowError):
        return None


def _parse_with_unit(latex: str) -> tuple[sympy.Expr, sympy.Expr, str | None, str]:
    """Return (written number, number in base units, base unit, number text)."""
    num, unit = split_unit(latex)
    raw = _canon(parse_math(num))
    if unit is None:
        return raw, raw, None, num
    info = unit_info(unit)
    return raw, _canon(raw * info.factor), info.base, num


def standard_form(latex: str) -> StandardForm:
    """Standard form of an answer. Raises MathParseError (only that) when it cannot be built.

    The SymPy work runs in a helper process with a time limit.
    """
    return StandardForm(**sandbox.call("standard_form", latex=latex))


def standard_form_local(latex: str) -> StandardForm:
    """Same as `standard_form`, in this process. Used by the helper process."""
    try:
        return _standard_form(latex)
    except MathParseError:
        raise
    except Exception as exc:
        raise MathParseError(f"cannot evaluate {latex!r}: {type(exc).__name__}") from exc


def _standard_form(latex: str) -> StandardForm:
    raw, based, unit, num = _parse_with_unit(latex)
    decimals, sig_figs = written_digits(num)
    return StandardForm(
        key=sympy.srepr(based),
        value=_float(based),
        unit=unit,
        decimals=decimals,
        sig_figs=sig_figs,
        is_simplified=is_simplified_form(num),
        is_decimal=has_decimal(num),
        raw_key=sympy.srepr(raw),
        raw_value=_float(raw),
    )


def readings_agree(a: str | None, b: str | None) -> bool:
    """Do two readings mean the same math and the same unit? False on any parse error."""
    if a is None or b is None:
        return False
    try:
        return bool(sandbox.call("agree", a=a, b=b)["agree"])
    except MathParseError:
        return False


def readings_agree_local(a: str, b: str) -> bool:
    """Same as `readings_agree`, in this process. Used by the helper process."""
    try:
        _, ea, ua, _ = _parse_with_unit(a)
        _, eb, ub, _ = _parse_with_unit(b)
        return ua == ub and sympy.simplify(ea - eb) == 0
    except Exception:  # any parse or SymPy failure means the readings do not agree
        return False
