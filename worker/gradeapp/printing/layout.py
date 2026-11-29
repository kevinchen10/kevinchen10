"""Page frame geometry. One source of truth for printing and scanning.

All values are PDF points, top-left origin.
"""

from dataclasses import dataclass
from typing import Literal

MM = 72 / 25.4

Rect = tuple[float, float, float, float]  # x0, y0, x1, y1

MARKER_SIZE = 12 * MM
MARKER_INSET = 6 * MM
QR_SIZE = 22 * MM
GAP = 4 * MM
MAX_BUBBLE_R = 9.0


class BoxError(ValueError):
    pass


@dataclass(frozen=True)
class BoxSpec:
    id: str
    page: int
    kind: Literal["mc", "final", "work"]
    rect: Rect
    choices: int = 5
    question_label: str = ""


def marker_rects(page_w: float, page_h: float) -> list[Rect]:
    """Marker squares. Index = ArUco ID: 0 TL, 1 TR, 2 BR, 3 BL."""
    a, s = MARKER_INSET, MARKER_SIZE
    return [
        (a, a, a + s, a + s),
        (page_w - a - s, a, page_w - a, a + s),
        (page_w - a - s, page_h - a - s, page_w - a, page_h - a),
        (a, page_h - a - s, a + s, page_h - a),
    ]


def qr_rect(page_w: float, page_h: float) -> Rect:
    """QR square, bottom center. Its 22 mm include the white quiet zone."""
    x0 = (page_w - QR_SIZE) / 2
    y1 = page_h - MARKER_INSET
    return (x0, y1 - QR_SIZE, x0 + QR_SIZE, y1)


def instruction_rect(page_w: float, page_h: float) -> Rect:
    """Top band between the top markers."""
    left = MARKER_INSET + MARKER_SIZE + GAP
    return (left, MARKER_INSET, page_w - left, MARKER_INSET + MARKER_SIZE)


def frame_zones(page_w: float, page_h: float) -> list[Rect]:
    return [*marker_rects(page_w, page_h), qr_rect(page_w, page_h), instruction_rect(page_w, page_h)]


def safe_area(page_w: float, page_h: float) -> Rect:
    """Free area: inside every frame zone, with a 4 mm gap."""
    side = MARKER_INSET + MARKER_SIZE + GAP
    top = MARKER_INSET + MARKER_SIZE + GAP
    bottom = qr_rect(page_w, page_h)[1] - GAP
    return (side, top, page_w - side, bottom)


def validate_box(rect: Rect, page_w: float, page_h: float) -> None:
    sx0, sy0, sx1, sy1 = safe_area(page_w, page_h)
    x0, y0, x1, y1 = rect
    if x0 < sx0 or y0 < sy0 or x1 > sx1 or y1 > sy1 or x1 <= x0 or y1 <= y0:
        raise BoxError("Box touches the page frame")


def bubble_centers(rect: Rect, choices: int) -> list[tuple[float, float, float]]:
    """(cx, cy, r) per choice, evenly spaced along the longer side."""
    x0, y0, x1, y1 = rect
    w, h = x1 - x0, y1 - y0
    horizontal = w >= h
    long_side, short_side = (w, h) if horizontal else (h, w)
    slot = long_side / choices
    r = min(0.4 * slot, 0.4 * short_side, MAX_BUBBLE_R)
    out = []
    for i in range(choices):
        along = (i + 0.5) * slot
        if horizontal:
            out.append((x0 + along, y0 + h / 2, r))
        else:
            out.append((x0 + w / 2, y0 + along, r))
    return out
