"""Turn a scan PDF into grayscale page images."""

from collections.abc import Iterator

import numpy as np
import pymupdf

from gradeapp.printing.master import PdfError


def render_scan_pages(pdf: bytes, dpi: int = 300) -> list[np.ndarray]:
    """One uint8 grayscale array per page."""
    return list(iter_scan_pages(pdf, dpi))


def iter_scan_pages(pdf: bytes, dpi: int = 300) -> Iterator[np.ndarray]:
    """Like render_scan_pages, but one page at a time, to save memory."""
    try:
        doc = pymupdf.open(stream=pdf, filetype="pdf")
    except Exception as e:
        raise PdfError("File is not a readable PDF") from e
    try:
        if doc.page_count == 0:
            raise PdfError("File is not a readable PDF")
        for page in doc:
            try:
                pix = page.get_pixmap(dpi=dpi, colorspace=pymupdf.csGRAY)
            except Exception as e:
                raise PdfError("File is not a readable PDF") from e
            yield np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width).copy()
    finally:
        doc.close()
