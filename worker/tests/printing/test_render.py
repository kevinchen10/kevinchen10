import cv2
import pymupdf as fitz
import numpy as np
import pytest

from gradeapp.printing.layout import BoxSpec, marker_rects, safe_area
from gradeapp.printing.master import PdfError, make_master
from gradeapp.printing.render import (
    INSTRUCTION,
    QrData,
    class_set,
    parse_qr_payload,
    qr_payload,
    render_copy,
)

PAYLOAD = qr_payload("t1", 2, 1, "ABCD2345")


def _gray(pdf: bytes, page: int = 0, dpi: int = 300) -> np.ndarray:
    with fitz.open(stream=pdf, filetype="pdf") as d:
        pix = d[page].get_pixmap(dpi=dpi, colorspace=fitz.csGRAY)
        return np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width).copy()


def test_make_master_rejects_non_pdf():
    with pytest.raises(PdfError, match="File is not a readable PDF"):
        make_master(b"hello")


def test_make_master_rejects_zero_pages():
    zero_pages = (
        b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
        b"2 0 obj<</Type/Pages/Kids[]/Count 0>>endobj\n"
        b"trailer<</Root 1 0 R/Size 3>>\n%%EOF\n"
    )
    with pytest.raises(PdfError, match="File is not a readable PDF"):
        make_master(zero_pages)


def test_make_master_keeps_page_count_and_size(question_pdf):
    master = make_master(question_pdf)
    with fitz.open(stream=master, filetype="pdf") as d:
        assert d.page_count == 2
        assert (d[0].rect.width, d[0].rect.height) == (612, 792)
        safe = safe_area(612, 792)
        # All content stays inside the safe area.
        for block in d[0].get_text("blocks"):
            assert block[0] >= safe[0] - 0.5 and block[2] <= safe[2] + 0.5
            assert block[1] >= safe[1] - 0.5 and block[3] <= safe[3] + 0.5


def test_qr_payload_round_trip():
    assert parse_qr_payload(qr_payload("t1", 2, 3, "ABCD2345")) == QrData("t1", 2, 3, "ABCD2345")


@pytest.mark.parametrize("s", ["hello", "GT1|a|1|2|c", "GA1|t|x|2|c", "GA1|t|1|2", "GA1||1|2|c"])
def test_parse_qr_payload_rejects_other_format(s):
    assert parse_qr_payload(s) is None


def test_render_copy_has_four_markers_and_qr(question_pdf):
    boxes = [BoxSpec("q1", 1, "mc", (100, 150, 300, 180), 5, "1")]
    copy = render_copy(make_master(question_pdf), boxes, "t1", 2, "ABCD2345")
    img = _gray(copy, 0)
    d = cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50))
    corners, ids, _ = d.detectMarkers(img)
    assert sorted(ids.flatten().tolist()) == [0, 1, 2, 3]
    scale = 300 / 72
    for c, i in zip(corners, ids.flatten()):
        x0, y0, x1, y1 = marker_rects(612, 792)[i]
        center = c[0].mean(axis=0)
        assert center[0] == pytest.approx((x0 + x1) / 2 * scale, abs=3)
        assert center[1] == pytest.approx((y0 + y1) / 2 * scale, abs=3)
    text, _, _ = cv2.QRCodeDetector().detectAndDecode(img)
    assert text == qr_payload("t1", 2, 1, "ABCD2345")
    # Page 2 carries page number 2.
    text2, _, _ = cv2.QRCodeDetector().detectAndDecode(_gray(copy, 1))
    assert parse_qr_payload(text2).page == 2


def test_render_copy_draws_boxes_and_instruction(question_pdf):
    boxes = [
        BoxSpec("q1", 1, "mc", (100, 150, 300, 180), 4),
        BoxSpec("q2", 1, "final", (100, 250, 300, 300), question_label="2"),
        BoxSpec("q3", 1, "work", (100, 350, 300, 450)),
    ]
    copy = render_copy(make_master(question_pdf), boxes, "t1", 1, "ZZZZ2345")
    with fitz.open(stream=copy, filetype="pdf") as d:
        text = d[0].get_text()
    assert INSTRUCTION in text.replace("\n", " ")
    assert "Work" in text and "D" in text


def test_render_copy_contains_no_student_name(question_pdf):
    copy = render_copy(make_master(question_pdf), [], "t1", 1, "ABCD2345")
    with fitz.open(stream=copy, filetype="pdf") as d:
        text = "".join(p.get_text() for p in d)
    assert "Ada Lovelace" not in text


def test_class_set_concatenates(question_pdf):
    m = make_master(question_pdf)
    a = render_copy(m, [], "t1", 1, "AAAA2345")
    b = render_copy(m, [], "t1", 1, "BBBB2345")
    with fitz.open(stream=class_set([a, b]), filetype="pdf") as d:
        assert d.page_count == 4
