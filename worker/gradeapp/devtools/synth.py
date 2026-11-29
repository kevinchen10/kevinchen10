"""Make filled-in, scanned test copies without a printer or scanner.

Dev and test use only. Pages are 1-based.
"""

import io
import re
from dataclasses import dataclass
from typing import Literal

import cv2
import numpy as np
import pymupdf

from gradeapp import truthqr
from gradeapp.printing.layout import BoxSpec, bubble_centers

DPI = 300
FILL_RATIO = 0.9  # filled disk radius, share of the bubble radius
ERASED_GRAY = 0.7  # 30% dark: lands in the ambiguous band
INK = (0.05, 0.05, 0.25)
QR_MAX_SHARE = 0.6  # QR height, share of box height
QR_MIN_MODULE_PX = 3  # smallest module size at 300 DPI
QR_BORDER = 2  # quiet zone, in modules
_PT_PER_PX = 72 / DPI


@dataclass(frozen=True)
class McAnswer:
    letter: str | None
    mode: Literal["clean", "double", "erased", "blank"] = "clean"
    second: str | None = None


@dataclass(frozen=True)
class FinalAnswer:
    latex: str | None
    unit: str | None = None


@dataclass(frozen=True)
class WorkAnswer:
    steps: list[str] | None
    flaky: bool = False


Answer = McAnswer | FinalAnswer | WorkAnswer

# The trailer /ID is two random strings, written as hex or (when the bytes allow it) as
# literal strings. It is the last thing before startxref, so a different length is harmless.
_ID_RE = re.compile(rb"/ID\[.*?\]>>\s*startxref", re.DOTALL)
_FIXED_ID = b"/ID[<" + b"0" * 32 + b"><" + b"0" * 32 + b">]>>\nstartxref"


def _stable(pdf: bytes) -> bytes:
    """Replace the random file ID so equal input gives equal bytes."""
    return _ID_RE.sub(lambda m: _FIXED_ID, pdf)


def _letter_index(letter: str | None, choices: int) -> int | None:
    if letter is None:
        return None
    i = "ABCDEFGHIJ".index(letter.upper())
    if i >= choices:
        raise ValueError(f"Choice {letter} is not in this box")
    return i


def _fill_mc(page: pymupdf.Page, box: BoxSpec, ans: McAnswer) -> None:
    if ans.mode == "blank" or ans.letter is None:
        return
    centers = bubble_centers(box.rect, box.choices)
    picks = [_letter_index(ans.letter, box.choices)]
    if ans.mode == "double":
        if ans.second is None:
            raise ValueError("Mode 'double' needs a second letter")
        picks.append(_letter_index(ans.second, box.choices))
    for i in picks:
        cx, cy, r = centers[i]
        if ans.mode == "erased":
            g = ERASED_GRAY
            page.draw_circle(pymupdf.Point(cx, cy), r * FILL_RATIO, color=None, fill=(g, g, g))
        else:
            page.draw_circle(pymupdf.Point(cx, cy), r * FILL_RATIO, color=None, fill=(0, 0, 0))


def _qr_layout(data: dict, box_h: float) -> tuple[bytes, float]:
    """PNG and side length in points. Raises ValueError when the box is too small."""
    qr = truthqr.encode(data)
    modules = qr.symbol_size(border=QR_BORDER)[0]
    max_pt = QR_MAX_SHARE * box_h
    px = int(max_pt / _PT_PER_PX // modules)
    if px < QR_MIN_MODULE_PX:
        raise ValueError("Box is too small to hold a readable truth QR")
    px = min(px, 5)
    out = io.BytesIO()
    qr.save(out, kind="png", scale=px, border=QR_BORDER)
    return out.getvalue(), modules * px * _PT_PER_PX


def _fill_text_box(page: pymupdf.Page, box: BoxSpec, lines: list[str] | None, data: dict) -> None:
    x0, y0, x1, y1 = box.rect
    png, side = _qr_layout(data, y1 - y0)
    if side > (x1 - x0) / 2:
        raise ValueError("Box is too small to hold a readable truth QR")
    qr_rect = pymupdf.Rect(x1 - side - 2, y0 + ((y1 - y0) - side) / 2, x1 - 2, y0 + ((y1 - y0) + side) / 2)
    page.insert_image(qr_rect, stream=png)
    if lines:
        text = "\n".join(lines)
        area = pymupdf.Rect(x0 + 4, y0 + 2, qr_rect.x0 - 4, y1 - 2)
        size = 14.0
        while size > 5:
            left = page.insert_textbox(area, text, fontsize=size, fontname="heit", color=INK)
            if left >= 0:
                return
            size -= 1
        raise ValueError("Box is too small for the answer text")


def fill_copy(copy_pdf: bytes, boxes: list[BoxSpec], answers: dict[str, Answer]) -> bytes:
    by_id = {b.id: b for b in boxes}
    for key in answers:
        if key not in by_id:
            raise ValueError(f"Unknown box id: {key}")
    doc = pymupdf.open(stream=copy_pdf, filetype="pdf")
    try:
        for key, ans in answers.items():
            box = by_id[key]
            page = doc[box.page - 1]
            if box.kind == "mc" and isinstance(ans, McAnswer):
                _fill_mc(page, box, ans)
            elif box.kind == "final" and isinstance(ans, FinalAnswer):
                if ans.latex is None:
                    continue  # blank box: no ink, no QR
                lines = [ans.latex + (f" {ans.unit}" if ans.unit else "")]
                _fill_text_box(page, box, lines, {"latex": ans.latex, "unit": ans.unit})
            elif box.kind == "work" and isinstance(ans, WorkAnswer):
                if ans.steps is None:
                    continue  # blank box: no ink, no QR
                lines = [s.removeprefix("~") for s in ans.steps]
                _fill_text_box(page, box, lines, {"steps": ans.steps, "flaky": ans.flaky})
            else:
                raise ValueError(f"Answer type does not fit box {key} of kind {box.kind}")
        doc.set_metadata({})
        return doc.tobytes(deflate=True)
    finally:
        doc.close()


def _scan_page(
    page: pymupdf.Page, rng: np.random.Generator, max_rotate_deg: float, noise: float, flip: bool
) -> np.ndarray:
    pix = page.get_pixmap(dpi=DPI, colorspace=pymupdf.csGRAY)
    img = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width)
    angle = float(rng.uniform(-max_rotate_deg, max_rotate_deg))
    scale = float(rng.uniform(0.985, 1.015))
    sigma = noise * 255
    grain = rng.normal(0.0, sigma, img.shape)
    h, w = img.shape
    m = cv2.getRotationMatrix2D((w / 2, h / 2), angle, scale)
    out = cv2.warpAffine(img, m, (w, h), flags=cv2.INTER_LINEAR, borderValue=255)
    out = np.clip(out.astype(np.float64) + grain, 0, 255).astype(np.uint8)
    if flip:
        out = out[::-1, ::-1]
    return np.ascontiguousarray(out)


def scanify(
    pdf: bytes,
    seed: int,
    max_rotate_deg: float = 2.0,
    noise: float = 0.03,
    rotate_180_pages: set[int] = frozenset(),
    deflate: bool = True,
) -> bytes:
    """Image-only PDF at 300 DPI grayscale. Same seed gives the same bytes.

    rotate_180_pages holds 1-based page numbers. The page images are PNG already, so
    deflate=False saves about 1 s for each page and gives the same pixels (a bigger file).
    """
    rng = np.random.default_rng(seed)
    src = pymupdf.open(stream=pdf, filetype="pdf")
    out = pymupdf.open()
    try:
        for i in range(src.page_count):
            page = src[i]
            img = _scan_page(page, rng, max_rotate_deg, noise, (i + 1) in rotate_180_pages)
            ok, png = cv2.imencode(".png", img)
            if not ok:
                raise RuntimeError("Could not encode scan image")
            new = out.new_page(width=page.rect.width, height=page.rect.height)
            new.insert_image(new.rect, stream=png.tobytes())
        out.set_metadata({})
        return _stable(out.tobytes(deflate=deflate))
    finally:
        src.close()
        out.close()


def make_batch(
    copies: list[bytes],
    seed: int,
    shuffle: bool = True,
    drop: set[tuple[int, int]] = frozenset(),
    deflate: bool = True,
) -> bytes:
    """One PDF from many copies. drop holds (copy index, 1-based page) pairs."""
    pages: list[tuple[int, int]] = []
    docs = [pymupdf.open(stream=c, filetype="pdf") for c in copies]
    try:
        for ci, d in enumerate(docs):
            pages.extend((ci, p) for p in range(1, d.page_count + 1) if (ci, p) not in drop)
        if shuffle:
            order = np.random.default_rng(seed).permutation(len(pages))
            pages = [pages[i] for i in order]
        out = pymupdf.open()
        try:
            for ci, p in pages:
                out.insert_pdf(docs[ci], from_page=p - 1, to_page=p - 1)
            out.set_metadata({})
            return _stable(out.tobytes(deflate=deflate))
        finally:
            out.close()
    finally:
        for d in docs:
            d.close()
