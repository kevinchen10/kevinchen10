"""Find the four corner markers and warp a scan onto the master page."""

from dataclasses import dataclass

import cv2
import numpy as np

from gradeapp.printing.layout import marker_rects

MAX_ERROR_PX = 4.0


@dataclass(frozen=True)
class AlignResult:
    image: np.ndarray | None
    markers_found: int
    error_px: float
    ok: bool


def _detect(img: np.ndarray) -> dict[int, np.ndarray]:
    dictionary = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)
    params = cv2.aruco.DetectorParameters()
    params.cornerRefinementMethod = cv2.aruco.CORNER_REFINE_SUBPIX
    detector = cv2.aruco.ArucoDetector(dictionary, params)
    corners, ids, _ = detector.detectMarkers(img)
    found: dict[int, np.ndarray] = {}
    if ids is None:
        return found
    for c, i in zip(corners, ids.flatten()):
        if 0 <= int(i) <= 3 and int(i) not in found:
            found[int(i)] = c.reshape(4, 2)
    return found


def align_page(img: np.ndarray, page_w: float, page_h: float, dpi: int = 300) -> AlignResult:
    """Warp the scan to master pixels. Markers are found by ID, so 180 degrees is fine."""
    found = _detect(img)
    n = len(found)
    if n < 3:
        return AlignResult(None, n, float("inf"), False)
    scale = dpi / 72
    rects = marker_rects(page_w, page_h)
    src, dst = [], []
    for i, c in found.items():
        x0, y0, x1, y1 = (v * scale for v in rects[i])
        src.extend(c.tolist())
        dst.extend([[x0, y0], [x1, y0], [x1, y1], [x0, y1]])
    src_a = np.array(src, np.float64)
    dst_a = np.array(dst, np.float64)
    if n == 4:
        h, _ = cv2.findHomography(src_a, dst_a, 0)
        if h is None:
            return AlignResult(None, n, float("inf"), False)
        proj = cv2.perspectiveTransform(src_a.reshape(-1, 1, 2), h).reshape(-1, 2)
    else:
        # Least squares over all 12 corners.
        design = np.hstack([src_a, np.ones((len(src_a), 1))])
        sol, *_ = np.linalg.lstsq(design, dst_a, rcond=None)
        h = np.vstack([sol.T, [0, 0, 1]])
        proj = design @ sol
    error = float(np.sqrt(np.mean(np.sum((proj - dst_a) ** 2, axis=1))))
    size = (round(page_w * scale), round(page_h * scale))
    aligned = cv2.warpPerspective(img, h, size, flags=cv2.INTER_LINEAR, borderValue=255)
    return AlignResult(aligned, n, error, error <= MAX_ERROR_PX)
