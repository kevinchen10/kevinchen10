"""Multiple choice grading. Pure function, no database."""

from dataclasses import dataclass

from gradeapp.rules.models import McMarks
from gradeapp.scanning.marks import BubbleResult

LETTERS = "ABCDEFGHIJ"


@dataclass(frozen=True)
class McOutcome:
    letter: str | None
    points: float | None
    review_reason: str | None
    blank: bool
    readers_agree: bool


def _norm(letter: str | None) -> str | None:
    return letter.strip().upper() or None if letter is not None else None


def _score(letter: str, key_letter: str, points: float, agree: bool) -> McOutcome:
    return McOutcome(letter, points if letter == key_letter else 0.0, None, False, agree)


def grade_mc(
    cv: BubbleResult,
    reader_letter: str | None,
    key_letter: str,
    points: float,
    rule: McMarks | None,
    fills: list[float] | None = None,
) -> McOutcome:
    """Grade one choice answer from the bubble result and the reader letter."""
    key_letter = key_letter.strip().upper()
    reader_letter = _norm(reader_letter)
    cv = BubbleResult(
        _norm(cv.letter),
        [c.strip().upper() for c in cv.filled],
        [c.strip().upper() for c in cv.ambiguous],
    )
    if not cv.filled and not cv.ambiguous and reader_letter is None:
        return McOutcome(None, 0.0, None, True, True)
    agree = cv.letter == reader_letter
    if cv.letter is not None:
        if agree:
            return _score(cv.letter, key_letter, points, True)
        return McOutcome(None, None, "mc_conflict", False, False)
    if len(cv.filled) > 1:
        if rule is not None and rule.multiple_filled == "zero":
            return McOutcome(None, 0.0, None, False, agree)
    elif rule is not None and rule.ambiguous == "use_darkest" and fills:
        idx = [LETTERS.index(c) for c in cv.filled + cv.ambiguous if c in LETTERS]
        if idx and max(idx) < len(fills):
            darkest = LETTERS[max(idx, key=lambda i: fills[i])]
            if reader_letter is None or reader_letter == darkest:
                return _score(darkest, key_letter, points, True)
            return McOutcome(None, None, "mc_conflict", False, False)
    return McOutcome(None, None, "mc_conflict", False, agree)
