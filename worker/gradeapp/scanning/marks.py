"""Ink and bubble measures on aligned crops."""

from dataclasses import dataclass

import numpy as np

from gradeapp.printing.layout import MM, Rect, bubble_centers

DARK = 128  # pixel value below this counts as ink
BLANK_RATIO = 0.004
INNER_MARGIN_MM = 3.0
# The printed "Work" label sits in the top-left corner of a work area.
LABEL_MASK_MM = (12.0, 7.0)  # width, height from the crop corner
FILLED_MIN = 0.45
AMBIGUOUS_MIN = 0.15
INNER_DISK = 0.7
COLUMN_RATIO = 1.6


def ink_ratio(crop: np.ndarray, border_px: int) -> float:
    """Share of dark pixels, after cutting border_px from every side."""
    b = max(0, border_px)
    inner = crop[b : crop.shape[0] - b, b : crop.shape[1] - b]
    if inner.size == 0:
        return 0.0
    return float(np.count_nonzero(inner < DARK)) / inner.size


def is_blank(crop: np.ndarray, dpi: int = 300) -> bool:
    """True when the box has no handwriting. Printed border and label do not count."""
    px_per_mm = dpi / 25.4
    b = round(INNER_MARGIN_MM * px_per_mm)
    inner = crop[b : crop.shape[0] - b, b : crop.shape[1] - b].copy()
    if inner.size == 0:
        return True
    lw, lh = (round(v * px_per_mm) for v in LABEL_MASK_MM)
    # The mask starts at the crop corner, so it is offset by the margin here.
    inner[: max(0, lh - b), : max(0, lw - b)] = 255
    return float(np.count_nonzero(inner < DARK)) / inner.size < BLANK_RATIO


def _paper_scale(img: np.ndarray) -> tuple[float, float]:
    """Paper white and ink black levels of a page, from robust percentiles."""
    view = img[::4, ::4]
    white = float(np.percentile(view, 95))
    black = float(np.percentile(view, 0.2))
    if white - black < 80:  # not enough contrast to trust the estimate
        black = max(0.0, white - 200.0)
    return white, black


def _raw_fills(img: np.ndarray, rect: Rect, choices: int, dpi: int) -> list[float]:
    white, black = _paper_scale(img)
    span = max(white - black, 1.0)
    s = dpi / 72
    h, w = img.shape[:2]
    out = []
    for cx, cy, r in bubble_centers(rect, choices):
        px, py, pr = cx * s, cy * s, r * s * INNER_DISK
        x0, x1 = max(0, int(px - pr) - 1), min(w, int(px + pr) + 2)
        y0, y1 = max(0, int(py - pr) - 1), min(h, int(py + pr) + 2)
        patch = img[y0:y1, x0:x1].astype(np.float64)
        yy, xx = np.mgrid[y0:y1, x0:x1]
        mask = (xx + 0.5 - px) ** 2 + (yy + 0.5 - py) ** 2 <= pr**2
        dark = np.clip((white - patch[mask]) / span, 0.0, 1.0) if mask.any() else np.zeros(1)
        out.append(float(dark.mean()))
    return out


def printed_baseline(page_image: np.ndarray, rect: Rect, choices: int, dpi: int = 300) -> list[float]:
    """Fill of the printed, unfilled bubbles. Use a page rendered from the copy PDF."""
    return _raw_fills(page_image, rect, choices, dpi)


def bubble_fills(
    aligned: np.ndarray, rect: Rect, choices: int, dpi: int = 300, baseline: list[float] | None = None
) -> list[float]:
    """Mean darkness of the inner 70% disk of each bubble.

    0 is paper white and 1 is ink black. With a baseline, the printed letter and
    outline are taken out.
    """
    fills = _raw_fills(aligned, rect, choices, dpi)
    if baseline is None:
        return fills
    return [max(0.0, (f - b) / (1.0 - b)) for f, b in zip(fills, baseline)]


@dataclass(frozen=True)
class BubbleResult:
    letter: str | None
    filled: list[str]
    ambiguous: list[str]


def classify_bubbles(fills: list[float]) -> BubbleResult:
    letters = "ABCDEFGHIJ"
    filled = [letters[i] for i, f in enumerate(fills) if f >= FILLED_MIN]
    ambiguous = [letters[i] for i, f in enumerate(fills) if AMBIGUOUS_MIN <= f < FILLED_MIN]
    letter = filled[0] if len(filled) == 1 and not ambiguous else None
    return BubbleResult(letter, filled, ambiguous)


def column_darkness_choice(crop: np.ndarray, choices: int, pad_px: int = round(2 * MM * 300 / 72)) -> str | None:
    """Second method: the darkest column, if clearly darker than the median column.

    pad_px is the pad that crop_box added around the box.
    """
    inner = crop[pad_px : crop.shape[0] - pad_px, pad_px : crop.shape[1] - pad_px]
    if inner.size == 0:
        return None
    white = max(float(np.percentile(crop[::2, ::2], 95)), 1.0)  # paper level
    dark = np.clip((white - inner.astype(np.float64)) / white, 0.0, 1.0)
    h, w = dark.shape
    if w >= h:
        cols = [dark[:, int(i * w / choices) : int((i + 1) * w / choices)].mean() for i in range(choices)]
    else:
        cols = [dark[int(i * h / choices) : int((i + 1) * h / choices), :].mean() for i in range(choices)]
    best = int(np.argmax(cols))
    base = max(float(np.median(cols)), 0.005)
    if cols[best] >= COLUMN_RATIO * base:
        return "ABCDEFGHIJ"[best]
    return None
