import cv2
import numpy as np
import pymupdf
import pytest

from gradeapp.devtools import synth
from gradeapp.devtools.synth import McAnswer
from gradeapp.printing.layout import BoxSpec, marker_rects
from gradeapp.printing.render import parse_qr_payload, render_copy
from gradeapp.scanning.align import align_page
from gradeapp.scanning.pages import render_scan_pages
from gradeapp.scanning.qr import read_qr

BOXES = [BoxSpec("q1", 1, "mc", (100, 200, 300, 230))]


@pytest.fixture
def copy(question_pdf):
    return render_copy(question_pdf, BOXES, "t1", 1, "ABCD2345")


def _size(pdf):
    with pymupdf.open(stream=pdf, filetype="pdf") as d:
        return d[0].rect.width, d[0].rect.height


def test_render_scan_pages_gray_300dpi(copy):
    scan = synth.scanify(copy, seed=1)
    pages = render_scan_pages(scan)
    w, h = _size(copy)
    assert pages[0].dtype == np.uint8 and pages[0].ndim == 2
    assert abs(pages[0].shape[1] - w * 300 / 72) <= 1


def test_render_scan_pages_rejects_non_pdf():
    from gradeapp.printing.master import PdfError

    with pytest.raises(PdfError, match="File is not a readable PDF"):
        render_scan_pages(b"not a pdf")


def test_align_synthetic_page_error_small(copy):
    img = render_scan_pages(synth.scanify(copy, seed=2, max_rotate_deg=2.0))[0]
    r = align_page(img, *_size(copy))
    assert r.ok and r.markers_found == 4 and r.error_px <= 4.0
    assert r.image.shape == (round(_size(copy)[1] * 300 / 72), round(_size(copy)[0] * 300 / 72))


def test_align_page_rotated_180(copy):
    img = render_scan_pages(synth.scanify(copy, seed=3, rotate_180_pages={1}))[0]
    r = align_page(img, *_size(copy))
    assert r.ok
    assert parse_qr_payload(read_qr(r.image)).copy_code == "ABCD2345"


def test_align_fails_with_two_markers(copy):
    img = render_scan_pages(synth.scanify(copy, seed=4))[0]
    w, h = _size(copy)
    for i in (0, 2):
        x0, y0, x1, y1 = (round(v * 300 / 72) for v in marker_rects(w, h)[i])
        img[y0 - 30 : y1 + 30, x0 - 30 : x1 + 30] = 255
    r = align_page(img, w, h)
    assert not r.ok and r.markers_found == 2 and r.image is None


def test_align_with_three_markers_uses_affine(copy):
    img = render_scan_pages(synth.scanify(copy, seed=5))[0]
    w, h = _size(copy)
    x0, y0, x1, y1 = (round(v * 300 / 72) for v in marker_rects(w, h)[1])
    img[y0 - 30 : y1 + 30, x0 - 30 : x1 + 30] = 255
    r = align_page(img, w, h)
    assert r.ok and r.markers_found == 3


def test_qr_read_after_alignment(copy):
    img = render_scan_pages(synth.scanify(copy, seed=6))[0]
    r = align_page(img, *_size(copy))
    qr = parse_qr_payload(read_qr(r.image))
    assert (qr.test_id, qr.version, qr.page, qr.copy_code) == ("t1", 1, 1, "ABCD2345")


def test_qr_none_on_blank_page():
    assert read_qr(np.full((3000, 2400), 255, np.uint8)) is None


# The first two ids and codes were read as "no QR" by the plain OpenCV detector, on a noisy
# scan with the page aligned. (The third one failed only with more boxes on the page.) About 1 page in 150 was lost this way, so ingest tests failed
# at random when a world got such an id. The ArUco-based detector reads them.
HARD_PAYLOADS = [
    ("3970f002-3007-49e6-a5bb-7f6fb75f7e4e", "Q6BJ627D"),
    ("733e95d4-48da-4fc0-85ca-1587a3632a49", "GHCV399G"),
    ("6c3296e0-3f97-455b-931f-c69212fed6c7", "U5DGEK7Z"),
]


@pytest.mark.parametrize("test_id,code", HARD_PAYLOADS)
def test_qr_read_for_ids_the_plain_detector_misses(question_pdf, test_id, code):
    copy = render_copy(question_pdf, BOXES, test_id, 1, code)
    img = render_scan_pages(synth.scanify(copy, seed=1))[0]
    r = align_page(img, *_size(copy))
    assert r.ok
    qr = parse_qr_payload(read_qr(r.image))
    assert (qr.test_id, qr.page, qr.copy_code) == (test_id, 1, code)
