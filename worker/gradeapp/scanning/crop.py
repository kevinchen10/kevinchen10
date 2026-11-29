"""Cut a box out of an aligned page."""

import cv2
import numpy as np

from gradeapp.printing.layout import MM, Rect


def crop_box(aligned: np.ndarray, rect: Rect, dpi: int = 300, pad_mm: float = 2.0) -> np.ndarray:
    s = dpi / 72
    pad = pad_mm * MM
    h, w = aligned.shape[:2]
    x0 = max(0, round((rect[0] - pad) * s))
    y0 = max(0, round((rect[1] - pad) * s))
    x1 = min(w, round((rect[2] + pad) * s))
    y1 = min(h, round((rect[3] + pad) * s))
    return aligned[y0:y1, x0:x1].copy()


def to_png(img: np.ndarray) -> bytes:
    ok, buf = cv2.imencode(".png", img)
    if not ok:
        raise ValueError("Could not encode image")
    return buf.tobytes()
