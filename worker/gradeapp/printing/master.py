import pymupdf as fitz

from gradeapp.printing.layout import safe_area


class PdfError(ValueError):
    pass


def make_master(source_pdf: bytes) -> bytes:
    """Scale each source page into the safe area, centered. Page size is kept."""
    try:
        src = fitz.open(stream=source_pdf, filetype="pdf")
    except Exception as e:
        raise PdfError("File is not a readable PDF") from e
    if src.page_count == 0 or not src.is_pdf:
        raise PdfError("File is not a readable PDF")
    out = fitz.open()
    try:
        for i in range(src.page_count):
            sp = src[i]
            w, h = sp.rect.width, sp.rect.height
            x0, y0, x1, y1 = safe_area(w, h)
            scale = min((x1 - x0) / w, (y1 - y0) / h)
            nw, nh = w * scale, h * scale
            cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
            target = fitz.Rect(cx - nw / 2, cy - nh / 2, cx + nw / 2, cy + nh / 2)
            page = out.new_page(width=w, height=h)
            page.show_pdf_page(target, src, i)
        return out.tobytes()
    finally:
        out.close()
        src.close()
