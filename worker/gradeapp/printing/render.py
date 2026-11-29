import io
from dataclasses import dataclass

import cv2
import pymupdf as fitz
import segno

from gradeapp.printing.layout import (
    BoxSpec,
    bubble_centers,
    instruction_rect,
    marker_rects,
    qr_rect,
)

INSTRUCTION = "Write in dark pen. Write your final answer in the box."
_MARKER_PX = 240  # 6 cells x 40 px (4x4 bits plus one border cell each side)
_LETTERS = "ABCDEFGHIJ"


@dataclass(frozen=True)
class QrData:
    test_id: str
    version: int
    page: int
    copy_code: str


def qr_payload(test_id: str, version: int, page: int, copy_code: str) -> str:
    return f"GA1|{test_id}|{version}|{page}|{copy_code}"


def parse_qr_payload(s: str) -> QrData | None:
    parts = s.split("|")
    if len(parts) != 5 or parts[0] != "GA1":
        return None
    try:
        version, page = int(parts[2]), int(parts[3])
    except ValueError:
        return None
    if not parts[1] or not parts[4]:
        return None
    return QrData(parts[1], version, page, parts[4])


def _marker_png(marker_id: int) -> bytes:
    dictionary = cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50)
    img = cv2.aruco.generateImageMarker(dictionary, marker_id, _MARKER_PX, borderBits=1)
    ok, buf = cv2.imencode(".png", img)
    if not ok:
        raise RuntimeError("Could not encode marker image")
    return buf.tobytes()


def _qr_png(payload: str) -> bytes:
    out = io.BytesIO()
    segno.make(payload, error="m").save(out, kind="png", scale=8, border=4)
    return out.getvalue()


def render_copy(
    master_pdf: bytes,
    boxes: list[BoxSpec],
    test_id: str,
    version: int,
    copy_code: str,
) -> bytes:
    doc = fitz.open(stream=master_pdf, filetype="pdf")
    try:
        markers = [_marker_png(i) for i in range(4)]
        for index in range(doc.page_count):
            page = doc[index]
            w, h = page.rect.width, page.rect.height
            for png, r in zip(markers, marker_rects(w, h)):
                page.insert_image(fitz.Rect(*r), stream=png)
            qr = fitz.Rect(*qr_rect(w, h))
            page.draw_rect(qr, color=None, fill=(1, 1, 1))
            page.insert_image(qr, stream=_qr_png(qr_payload(test_id, version, index + 1, copy_code)))
            page.insert_textbox(
                fitz.Rect(*instruction_rect(w, h)),
                INSTRUCTION,
                fontsize=9,
                fontname="helv",
                align=fitz.TEXT_ALIGN_CENTER,
            )
            for box in (b for b in boxes if b.page == index + 1):
                _draw_box(page, box)
        return doc.tobytes()
    finally:
        doc.close()


def _draw_box(page: fitz.Page, box: BoxSpec) -> None:
    rect = fitz.Rect(*box.rect)
    if box.kind == "mc":
        for i, (cx, cy, r) in enumerate(bubble_centers(box.rect, box.choices)):
            page.draw_circle(fitz.Point(cx, cy), r, color=(0, 0, 0), width=0.8)
            letter = _LETTERS[i]
            size = r * 1.2
            width = fitz.get_text_length(letter, fontname="helv", fontsize=size)
            page.insert_text(
                fitz.Point(cx - width / 2, cy + size * 0.35),
                letter,
                fontsize=size,
                fontname="helv",
                color=(0.4, 0.4, 0.4),
            )
    elif box.kind == "final":
        page.draw_rect(rect, color=(0, 0, 0), width=0.5)
    else:
        page.insert_text(
            fitz.Point(rect.x0 + 2, rect.y0 + 8), "Work", fontsize=7, fontname="helv", color=(0.5, 0.5, 0.5)
        )


def class_set(copies: list[bytes]) -> bytes:
    out = fitz.open()
    try:
        for c in copies:
            with fitz.open(stream=c, filetype="pdf") as d:
                out.insert_pdf(d)
        return out.tobytes()
    finally:
        out.close()
