"""Turn a scan PDF into grayscale page images."""

import numpy as np
import pymupdf

from gradeapp.printing.master import PdfError


def render_scan_pages(pdf: bytes, dpi: int = 300) -> list[np.ndarray]:
    """One uint8 grayscale array per page."""
    try:
        doc = pymupdf.open(stream=pdf, filetype="pdf")
    except Exception as e:
        raise PdfError("File is not a readable PDF") from e
    try:
        if doc.page_count == 0:
            raise PdfError("File is not a readable PDF")
        out = []
        for page in doc:
            try:
                pix = page.get_pixmap(dpi=dpi, colorspace=pymupdf.csGRAY)
            except Exception as e:
                raise PdfError("File is not a readable PDF") from e
            out.append(np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width).copy())
        return out
    finally:
        doc.close()
