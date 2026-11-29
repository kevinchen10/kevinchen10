import time

import cv2
import numpy as np
import pymupdf as fitz
import pytest

from gradeapp import truthqr
from gradeapp.devtools import synth
from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer
from gradeapp.printing.layout import BoxSpec, bubble_centers
from gradeapp.printing.render import render_copy
from make_fixtures import make_question_pdf

BOXES = [
    BoxSpec("q1", 1, "mc", (100, 200, 300, 230)),
    BoxSpec("q2", 1, "final", (100, 300, 400, 360), question_label="2"),
    BoxSpec("q3", 2, "work", (100, 200, 450, 400), question_label="3"),
]
ANSWERS = {
    "q1": McAnswer("B"),
    "q2": FinalAnswer(r"\frac{1}{2}", "m"),
    "q3": WorkAnswer(["x=2", "~y=5"], flaky=True),
}


def _copy(question_pdf, code="ABCD2345"):
    return render_copy(question_pdf, BOXES, "t1", 1, code)


def _gray(pdf, page=0, dpi=300):
    with fitz.open(stream=pdf, filetype="pdf") as d:
        pix = d[page].get_pixmap(dpi=dpi, colorspace=fitz.csGRAY)
        return np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width).copy()


def _png(arr):
    return cv2.imencode(".png", arr)[1].tobytes()


def _pages(pdf):
    with fitz.open(stream=pdf, filetype="pdf") as d:
        return d.page_count


def test_truthqr_round_trip():
    data = {"latex": r"\frac{1}{2}", "unit": None}
    out = truthqr.encode(data)
    import io

    buf = io.BytesIO()
    out.save(buf, kind="png", scale=6, border=4)
    assert truthqr.decode(buf.getvalue()) == data


def test_truthqr_decode_none_without_qr():
    assert truthqr.decode(_png(np.full((200, 200), 255, np.uint8))) is None


def test_fill_copy_keeps_pages_and_draws_text(question_pdf):
    blank = _copy(question_pdf)
    filled = synth.fill_copy(blank, BOXES, ANSWERS)
    assert _pages(filled) == 2
    assert (_gray(filled) < 128).sum() > (_gray(blank) < 128).sum()


def test_mc_modes_fill_ratio(question_pdf):
    boxes = [BoxSpec(f"m{i}", 1, "mc", (100, 200 + 40 * i, 300, 230 + 40 * i)) for i in range(4)]
    answers = {
        "m0": McAnswer("A"),
        "m1": McAnswer("A", "double", second="C"),
        "m2": McAnswer("A", "erased"),
        "m3": McAnswer(None, "blank"),
    }
    img = _gray(synth.fill_copy(_copy(question_pdf), boxes, answers))
    k = 300 / 72

    def dark(i, c):
        cx, cy, r = bubble_centers(boxes[i].rect, 5)[c]
        r *= 0.5
        patch = img[int((cy - r) * k) : int((cy + r) * k), int((cx - r) * k) : int((cx + r) * k)]
        return 1 - patch.mean() / 255

    assert dark(0, 0) > 0.9 and dark(0, 1) < 0.25
    assert dark(1, 0) > 0.9 and dark(1, 2) > 0.9 and dark(1, 1) < 0.25
    assert 0.25 < dark(2, 0) < 0.5
    assert all(dark(3, c) < 0.25 for c in range(5))


def test_truth_qr_decodes_from_filled_scan(question_pdf):
    filled = synth.fill_copy(_copy(question_pdf), BOXES, ANSWERS)
    scan = synth.scanify(filled, seed=3)
    # decode from the (rotated) scan, search the whole page region of each box
    k = 300 / 72
    img = _gray(scan, 0)
    x0, y0, x1, y1 = BOXES[1].rect
    pad = 20
    crop = img[int((y0 - pad) * k) : int((y1 + pad) * k), int((x0 - pad) * k) : int((x1 + pad) * k)]
    assert truthqr.decode(_png(crop)) == {"latex": r"\frac{1}{2}", "unit": "m"}
    img2 = _gray(scan, 1)
    x0, y0, x1, y1 = BOXES[2].rect
    crop = img2[int((y0 - pad) * k) : int((y1 + pad) * k), int((x0 - pad) * k) : int((x1 + pad) * k)]
    assert truthqr.decode(_png(crop)) == {"steps": ["x=2", "~y=5"], "flaky": True}


def test_blank_final_and_work_draw_nothing(question_pdf):
    blank = _copy(question_pdf)
    filled = synth.fill_copy(blank, BOXES, {"q2": FinalAnswer(None), "q3": WorkAnswer(None)})
    assert _pages(filled) == 2
    k = 300 / 72
    for box in BOXES[1:]:
        x0, y0, x1, y1 = (int(v * k) for v in box.rect)
        before = _gray(blank, box.page - 1)[y0:y1, x0:x1]
        after = _gray(filled, box.page - 1)[y0:y1, x0:x1]
        assert (before == after).all()
        assert truthqr.decode(_png(after)) is None


def test_box_too_small_raises(question_pdf):
    small = [BoxSpec("s", 1, "final", (100, 300, 400, 312))]
    with pytest.raises(ValueError, match="too small"):
        synth.fill_copy(_copy(question_pdf), small, {"s": FinalAnswer("x")})


def test_unknown_box_and_wrong_type(question_pdf):
    with pytest.raises(ValueError):
        synth.fill_copy(_copy(question_pdf), BOXES, {"nope": McAnswer("A")})
    with pytest.raises(ValueError):
        synth.fill_copy(_copy(question_pdf), BOXES, {"q1": FinalAnswer("x")})


@pytest.mark.real_pdf_deflate
def test_scanify_page_count_and_markers(question_pdf):
    filled = synth.fill_copy(_copy(question_pdf), BOXES, ANSWERS)
    scan = synth.scanify(filled, seed=1)
    assert _pages(scan) == 2
    with fitz.open(stream=scan, filetype="pdf") as d:
        assert d[0].get_text().strip() == ""  # image only
    img = _gray(scan, 0)
    det = cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50))
    _, ids, _ = det.detectMarkers(img)
    assert sorted(ids.flatten().tolist()) == [0, 1, 2, 3]


def test_scanify_rotate_180(question_pdf):
    scan = synth.scanify(_copy(question_pdf), seed=1, rotate_180_pages={2})
    det = cv2.aruco.ArucoDetector(cv2.aruco.getPredefinedDictionary(cv2.aruco.DICT_4X4_50))
    img = _gray(scan, 0)
    _, ids, _ = det.detectMarkers(img)
    assert sorted(ids.flatten().tolist()) == [0, 1, 2, 3]
    corners, ids, _ = det.detectMarkers(_gray(scan, 1))
    # marker 0 should now sit at the bottom right
    c = corners[list(ids.flatten()).index(0)][0].mean(axis=0)
    assert c[0] > img.shape[1] / 2 and c[1] > img.shape[0] / 2


@pytest.mark.real_pdf_deflate
def test_scanify_deterministic():
    one_page = make_question_pdf(pages=1)  # half the scan work; the bytes rule is the same
    filled = synth.fill_copy(render_copy(one_page, BOXES[:2], "t1", 1, "ABCD2345"), BOXES[:2], {k: ANSWERS[k] for k in ("q1", "q2")})
    first = synth.scanify(filled, seed=5)
    time.sleep(1.1)  # PDF metadata dates must not leak a second boundary into the bytes
    assert synth.scanify(filled, seed=5) == first
    assert first != synth.scanify(filled, seed=6)


@pytest.mark.real_pdf_deflate
def test_make_batch_drop_and_shuffle(question_pdf):
    copies = [_copy(question_pdf, "AAAA2222"), _copy(question_pdf, "BBBB3333")]
    assert _pages(synth.make_batch(copies, seed=1)) == 4
    assert _pages(synth.make_batch(copies, seed=1, drop={(0, 2)})) == 3
    a = synth.make_batch(copies, seed=1)
    time.sleep(1.1)
    assert a == synth.make_batch(copies, seed=1)
    ordered = synth.make_batch(copies, seed=1, shuffle=False)
    assert _pages(ordered) == 4


def test_stable_replaces_literal_string_id():
    hexid = b"%x\ntrailer\n<</Size 9/ID[<AB><CD>]>>\nstartxref\n5\n%%EOF\n"
    lit = b'%x\ntrailer\n<</Size 9/ID[(V\\302g]x)<59081E>]>>\nstartxref\n5\n%%EOF\n'
    assert synth._stable(hexid) == synth._stable(lit)
