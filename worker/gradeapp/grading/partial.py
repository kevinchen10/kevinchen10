"""Partial credit: run the grader several times and require equal results."""

from dataclasses import dataclass
from typing import Any

from gradeapp.readers.base import PartialGrader, RunResult


@dataclass
class PartialOutcome:
    agreed: bool
    points_by_part: dict[str, float] | None
    error_label: str | None
    error_step: int | None
    runs: list[RunResult]


def run_partial(grader: PartialGrader, runs: int = 3, **grade_kwargs: Any) -> PartialOutcome:
    results = [grader.grade(run=i + 1, **grade_kwargs) for i in range(runs)]
    first = results[0]
    same = all(r.points_by_part == first.points_by_part for r in results)
    if not same or any(not r.points_by_part for r in results):
        return PartialOutcome(False, None, None, None, results)
    return PartialOutcome(True, first.points_by_part, first.error_label, first.error_step, results)
