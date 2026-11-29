"""Computational answers: reading agreement, answer groups, full points."""

from dataclasses import dataclass
from decimal import ROUND_HALF_UP, Decimal

from gradeapp.mathcheck.compare import StandardForm, readings_agree
from gradeapp.mathcheck.evaluate import Penalty
from gradeapp.readers.base import PartSpec
from gradeapp.rules.models import NoWork

CENT = Decimal("0.01")


@dataclass(frozen=True)
class ReadOutcome:
    agreed: bool
    latex: str | None


def read_final(a: str | None, b: str | None) -> ReadOutcome:
    """Two readings of the final box. Both empty means they agree on blank."""
    if a is None and b is None:
        return ReadOutcome(True, None)
    if a is None or b is None:
        return ReadOutcome(False, None)
    if readings_agree(a, b):
        return ReadOutcome(True, a)
    return ReadOutcome(False, None)


def group_key(sf: StandardForm) -> str:
    """Answers with the same key get the same grade, so a group is never half right."""
    simple = "s" if sf.is_simplified else "u"
    form = "d" if sf.is_decimal else "e"
    return f"{sf.key}|{sf.unit or ''}|{simple}{form}"


def _dec(x: float) -> Decimal:
    return max(Decimal(str(x)), Decimal(0))


def score_correct(
    parts: list[PartSpec],
    penalties: list[Penalty],
    work_blank: bool,
    no_work: NoWork | None,
) -> dict[str, float]:
    """Points per part for a correct final answer, after penalties."""
    got = [_dec(p.points) for p in parts]  # part points are never negative
    if work_blank and no_work is not None and not no_work.full_points:
        left = _dec(no_work.points_if_not_full)
        for i, full in enumerate(got):
            got[i] = min(full, left)
            left -= got[i]
    cut = sum((_dec(p.points) for p in penalties), Decimal(0))
    for i in range(len(got) - 1, -1, -1):
        take = min(got[i], cut)
        got[i] -= take
        cut -= take
    return {p.id: float(g.quantize(CENT, ROUND_HALF_UP)) for p, g in zip(parts, got)}
