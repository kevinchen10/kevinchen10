"""Reader interfaces. Readers get image bytes only.

No student code, copy code, or name goes into any reader call.
"""

from dataclasses import dataclass
from typing import Protocol


@dataclass
class ReaderResult:
    value: str | None
    raw: dict


@dataclass
class KeyReading:
    answer_latex: str | None
    unit: str | None
    steps: list[str]
    points: float | None
    notes: str | None


@dataclass
class PartSpec:
    id: str
    name: str
    points: float


@dataclass
class QuestionSpec:
    label: str
    correct_answer: str
    correct_unit: str | None
    expected_steps: list[str]


@dataclass
class RunResult:
    points_by_part: dict[str, float]
    error_label: str | None
    error_step: int | None


class MathReader(Protocol):
    name: str

    def read_math(self, crop_png: bytes) -> ReaderResult: ...


class ChoiceReader(Protocol):
    name: str

    def read_choice(self, crop_png: bytes, choices: int) -> ReaderResult: ...


class KeyReader(Protocol):
    def read_key_question(self, final_png: bytes, work_png: bytes | None) -> KeyReading: ...


class PartialGrader(Protocol):
    def grade(
        self,
        work_png: bytes | None,
        final_latex: str | None,
        question: QuestionSpec,
        parts: list[PartSpec],
        text_rules: list[str],
        follow_through: bool,
        run: int,
    ) -> RunResult: ...


@dataclass
class ReaderSet:
    math_a: MathReader
    math_b: MathReader
    choice: ChoiceReader
    key: KeyReader
    grader: PartialGrader
