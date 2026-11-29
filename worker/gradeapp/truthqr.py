"""Truth QR. Fake readers and the synthetic scan maker use it.

A truth QR holds the text a handwriting reader should return.
Payload: GT1|<json>.
"""

import json

import cv2
import numpy as np
import segno

PREFIX = "GT1|"


def encode(data: dict) -> segno.QRCode:
    text = PREFIX + json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    return segno.make(text, error="l", micro=False)


def decode(png: bytes) -> dict | None:
    """Find the QR whose text starts with GT1| and return its data."""
    img = cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_GRAYSCALE)
    if img is None:
        return None
    detector = cv2.QRCodeDetector()
    texts: list[str] = []
    for scale in (1.0, 2.0, 0.5):
        view = img if scale == 1.0 else cv2.resize(img, None, fx=scale, fy=scale, interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_CUBIC)
        # A white border helps when the QR touches the crop edge.
        view = cv2.copyMakeBorder(view, 20, 20, 20, 20, cv2.BORDER_CONSTANT, value=255)
        try:
            ok, found, _, _ = detector.detectAndDecodeMulti(view)
        except cv2.error:
            ok, found = False, ()
        if ok:
            texts.extend(t for t in found if t)
        if not any(t.startswith(PREFIX) for t in texts):
            text, _, _ = detector.detectAndDecode(view)
            if text:
                texts.append(text)
        for t in texts:
            if t.startswith(PREFIX):
                try:
                    value = json.loads(t[len(PREFIX):])
                except ValueError:
                    continue
                return value if isinstance(value, dict) else None
    return None
