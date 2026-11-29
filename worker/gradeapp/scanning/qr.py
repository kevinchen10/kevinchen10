"""Read the page QR."""

import cv2
import numpy as np

from gradeapp.printing.layout import MM, qr_rect

try:  # optional: needs the libzbar system library
    from pyzbar import pyzbar
except Exception:  # pragma: no cover - depends on the machine
    pyzbar = None


def _detectors() -> list:
    """The plain OpenCV detector first, then the ArUco-based one. Each reads codes the other misses."""
    found = [cv2.QRCodeDetector()]
    if hasattr(cv2, "QRCodeDetectorAruco"):
        found.append(cv2.QRCodeDetectorAruco())
    return found


def _decode(img: np.ndarray) -> str | None:
    if pyzbar is not None:
        for r in pyzbar.decode(img, symbols=[pyzbar.ZBarSymbol.QRCODE]):
            return r.data.decode("utf-8", "replace")
    for detector in _detectors():
        for scale in (1.0, 0.5, 1.5):
            view = img
            if scale != 1.0:
                view = cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
            view = cv2.copyMakeBorder(view, 20, 20, 20, 20, cv2.BORDER_CONSTANT, value=255)
            try:
                text, _, _ = detector.detectAndDecode(view)
            except cv2.error:
                text = ""
            if text:
                return text
    return None


def read_qr(img: np.ndarray, dpi: int = 300) -> str | None:
    """Try the QR area of an aligned page first, then the whole image."""
    h, w = img.shape[:2]
    s = dpi / 72
    x0, y0, x1, y1 = qr_rect(w / s, h / s)
    pad = 3 * MM * s
    region = img[max(0, int(y0 * s - pad)) : int(y1 * s + pad), max(0, int(x0 * s - pad)) : int(x1 * s + pad)]
    text = _decode(region) if region.size else None
    return text or _decode(img)
