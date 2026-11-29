"""Fake readers. They read the truth QR in the crop, so no API keys are needed."""

import hashlib
import random
import re

import cv2
import numpy as np

from gradeapp import truthqr
from gradeapp.readers.base import KeyReading, PartSpec, QuestionSpec, ReaderResult, RunResult
from gradeapp.scanning.marks import column_darkness_choice

_EXPONENT = re.compile(r"\^\{[^{}]*\}|\^.")


def _rng(crop_png: bytes, name: str, seed: int) -> random.Random:
    digest = hashlib.sha256(crop_png + name.encode() + str(seed).encode()).digest()
    return random.Random(int.from_bytes(digest, "big"))


def mutate_latex(latex: str, rng: random.Random) -> str:
    """Change the value but keep the LaTeX valid.

    Change one digit to another digit. With no digit, drop one exponent.
    With neither, add 1.
    """
    digits = [i for i, c in enumerate(latex) if c.isdigit()]
    if digits:
        i = rng.choice(digits)
        new = rng.choice([d for d in "0123456789" if d != latex[i]])
        return latex[:i] + new + latex[i + 1 :]
    exps = list(_EXPONENT.finditer(latex))
    if exps:
        m = rng.choice(exps)
        return latex[: m.start()] + latex[m.end() :]
    return latex + "+1"


class FakeMathReader:
    def __init__(self, name: str, error_rate: float, seed: int = 0):
        self.name = name
        self.error_rate = error_rate
        self.seed = seed

    def read_math(self, crop_png: bytes) -> ReaderResult:
        truth = truthqr.decode(crop_png)
        if truth is None or not isinstance(truth.get("latex"), str):
            return ReaderResult(None, {"engine": self.name, "found_truth": False})
        latex = truth["latex"]
        rng = _rng(crop_png, self.name, self.seed)
        injected = rng.random() < self.error_rate
        value = mutate_latex(latex, rng) if injected else latex
        return ReaderResult(value, {"engine": self.name, "found_truth": True, "error_injected": injected, "unit": truth.get("unit")})


class FakeChoiceReader:
    name = "fake_columns"

    def read_choice(self, crop_png: bytes, choices: int) -> ReaderResult:
        img = cv2.imdecode(np.frombuffer(crop_png, np.uint8), cv2.IMREAD_GRAYSCALE)
        if img is None:
            return ReaderResult(None, {"engine": self.name, "decoded": False})
        letter = column_darkness_choice(img, choices)
        return ReaderResult(letter, {"engine": self.name, "decoded": True, "method": "column_darkness"})


class FakeKeyReader:
    def read_key_question(self, final_png: bytes, work_png: bytes | None) -> KeyReading:
        final = truthqr.decode(final_png) or {}
        work = (truthqr.decode(work_png) if work_png else None) or {}
        steps = work.get("steps")
        return KeyReading(
            answer_latex=final.get("latex"),
            unit=final.get("unit"),
            steps=[str(s) for s in steps] if isinstance(steps, list) else [],
            points=None,
            notes=None,
        )


def _norm(step: str) -> str:
    return " ".join(step.strip().lower().split())


class FakePartialGrader:
    def grade(
        self,
        work_png: bytes | None,
        final_latex: str | None,
        question: QuestionSpec,
        parts: list[PartSpec],
        text_rules: list[str],
        follow_through: bool,
        run: int,
    ) -> RunResult:
        truth = truthqr.decode(work_png) if work_png else None
        steps = truth.get("steps") if truth else None
        steps = [str(s) for s in steps] if isinstance(steps, list) else []
        flaky = bool(truth and truth.get("flaky"))
        points: dict[str, float] = {}
        for i, part in enumerate(parts):
            got = 0.0
            if i < len(steps):
                step = steps[i]
                if step.startswith("~"):
                    got = part.points if follow_through else 0.0
                elif i < len(question.expected_steps) and _norm(step) == _norm(question.expected_steps[i]):
                    got = part.points
            points[part.id] = got
        if flaky and run == 2:
            for part in parts:
                if points[part.id] > 0:
                    points[part.id] = 0.0
                    break
        error_step = next((i + 1 for i, p in enumerate(parts) if points[p.id] < p.points), None)
        label = None if error_step is None else f"Step {error_step} differs from the key"
        return RunResult(points, label, error_step)
