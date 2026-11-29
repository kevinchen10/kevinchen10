"""Partial credit: run the grader several times and require equal results."""

from dataclasses import dataclass
from typing import Any

from gradeapp.readers.base import PartialGrader, PartSpec, RunResult


@dataclass
class PartialOutcome:
    agreed: bool
    points_by_part: dict[str, float] | None
    error_label: str | None
    error_step: int | None
    runs: list[RunResult]


def run_partial(grader: PartialGrader, runs: int = 3, **grade_kwargs: Any) -> PartialOutcome:
    if runs < 1:
        raise ValueError("runs must be at least 1")
    results = [grader.grade(run=i + 1, **grade_kwargs) for i in range(runs)]
    first = results[0]
    same = all(r.points_by_part == first.points_by_part for r in results)
    parts: list[PartSpec] = grade_kwargs.get("parts", [])
    if not same or any(not _usable(r, parts) for r in results):
        return PartialOutcome(False, None, None, None, results)
    return PartialOutcome(True, first.points_by_part, first.error_label, first.error_step, results)


def _usable(r: RunResult, parts: list[PartSpec]) -> bool:
    """A result needs points, only for known parts, each within 0..part max."""
    if not r.points_by_part:
        return False
    top = {p.id: p.points for p in parts}
    return all(k in top and 0 <= v <= top[k] for k, v in r.points_by_part.items())
