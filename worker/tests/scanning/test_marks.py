import cv2
import numpy as np
import pytest

from gradeapp import truthqr
from gradeapp.devtools import synth
from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer
from gradeapp.printing.layout import BoxSpec
from gradeapp.printing.render import render_copy
from gradeapp.scanning import crop as cropmod
from gradeapp.scanning.align import align_page
from gradeapp.scanning.marks import (
    bubble_fills,
    classify_bubbles,
    column_darkness_choice,
    ink_ratio,
    is_blank,
)
from gradeapp.scanning.pages import render_scan_pages

MC = BoxSpec("mc", 1, "mc", (100, 200, 300, 230))
FINAL = BoxSpec("fin", 1, "final", (100, 300, 400, 360))
WORK = BoxSpec("work", 2, "work", (100, 200, 450, 400))
BOXES = [MC, FINAL, WORK]
W, H = 612.0, 792.0


_CACHE: dict = {}


def aligned_pages(question_pdf, answers, seed=11, rotate=frozenset()):
    key = (repr(answers), seed, tuple(rotate))
    if key not in _CACHE:
        _CACHE[key] = _aligned_pages(question_pdf, answers, seed, rotate)
    return _CACHE[key]


def _aligned_pages(question_pdf, answers, seed, rotate):
    copy = render_copy(question_pdf, BOXES, "t1", 1, "ABCD2345")
    filled = synth.fill_copy(copy, BOXES, answers)
    pages = render_scan_pages(synth.scanify(filled, seed, rotate_180_pages=rotate))
    out = []
    for p in pages:
        r = align_page(p, W, H)
        assert r.ok
        out.append(r.image)
    return out


def mc_fills(question_pdf, ans, **kw):
    img = aligned_pages(question_pdf, {"mc": ans}, **kw)[0]
    return bubble_fills(img, MC.rect, 5)


def test_bubbles_clean_double_erased_blank(question_pdf):
    clean = classify_bubbles(mc_fills(question_pdf, McAnswer("B")))
    assert (clean.letter, clean.filled, clean.ambiguous) == ("B", ["B"], [])
    double = classify_bubbles(mc_fills(question_pdf, McAnswer("A", "double", "C")))
    assert double.letter is None and double.filled == ["A", "C"]
    erased = classify_bubbles(mc_fills(question_pdf, McAnswer("D", "erased")))
    assert erased.letter is None and erased.ambiguous == ["D"] and erased.filled == []
    blank = classify_bubbles(mc_fills(question_pdf, McAnswer(None, "blank")))
    assert blank.letter is None and blank.filled == [] and blank.ambiguous == []


@pytest.mark.parametrize("rotate", [frozenset(), frozenset({1})])
def test_fill_levels_on_synthetic_scans(question_pdf, rotate):
    fills = mc_fills(question_pdf, McAnswer("B"), rotate=rotate)
    assert fills[1] >= 0.45
    assert all(f < 0.15 for i, f in enumerate(fills) if i != 1), fills  # printed, unfilled
    erased = mc_fills(question_pdf, McAnswer("D", "erased"))
    assert 0.15 <= erased[3] < 0.45
    assert all(f < 0.15 for i, f in enumerate(erased) if i != 3), erased


def test_classify_edges():
    assert classify_bubbles([0.0, 0.45, 0.149, 0.15]).filled == ["B"]
    assert classify_bubbles([0.0, 0.45, 0.149, 0.15]).ambiguous == ["D"]
    assert classify_bubbles([0.0, 0.45, 0.0, 0.0]).letter == "B"
    assert classify_bubbles([0.0, 0.45, 0.3, 0.0]).letter is None


def test_column_darkness_agrees_on_clean(question_pdf):
    for letter in "ABCDE":
        img = aligned_pages(question_pdf, {"mc": McAnswer(letter)})[0]
        crop = cropmod.crop_box(img, MC.rect)
        assert column_darkness_choice(crop, 5) == letter


def test_column_darkness_none_on_blank(question_pdf):
    img = aligned_pages(question_pdf, {"mc": McAnswer(None, "blank")})[0]
    assert column_darkness_choice(cropmod.crop_box(img, MC.rect), 5) is None


def test_blank_final_box_is_blank_and_written_box_is_not(question_pdf):
    pages = aligned_pages(
        question_pdf,
        {"fin": FinalAnswer(None), "work": WorkAnswer(None)},
    )
    assert is_blank(cropmod.crop_box(pages[0], FINAL.rect))  # printed border only
    assert is_blank(cropmod.crop_box(pages[1], WORK.rect))  # printed "Work" label only
    assert ink_ratio(cropmod.crop_box(pages[0], FINAL.rect), 0) > 0  # the border is ink
    pages = aligned_pages(
        question_pdf,
        {"fin": FinalAnswer("2"), "work": WorkAnswer(["x=2"])},
    )
    assert not is_blank(cropmod.crop_box(pages[0], FINAL.rect))
    assert not is_blank(cropmod.crop_box(pages[1], WORK.rect))


def test_truth_qr_in_filled_final_box_decodes_after_scan(question_pdf):
    pages = aligned_pages(question_pdf, {"fin": FinalAnswer(r"\frac{1}{2}", "m")})
    png = cropmod.to_png(cropmod.crop_box(pages[0], FINAL.rect))
    assert truthqr.decode(png) == {"latex": r"\frac{1}{2}", "unit": "m"}


def test_truth_qr_in_work_box_decodes_after_scan(question_pdf):
    pages = aligned_pages(question_pdf, {"work": WorkAnswer(["x=2", "~y=5"], flaky=True)})
    png = cropmod.to_png(cropmod.crop_box(pages[1], WORK.rect))
    assert truthqr.decode(png) == {"steps": ["x=2", "~y=5"], "flaky": True}


def test_ink_ratio_border_cut():
    a = np.full((100, 100), 255, np.uint8)
    a[:5, :] = 0
    assert ink_ratio(a, 0) > 0.04
    assert ink_ratio(a, 5) == 0.0


def _degrade(img):
    """Gray paper, weaker ink, blur, JPEG, and a small shift."""
    out = 30 + img.astype(np.float64) * (235 - 30) / 255
    out = cv2.GaussianBlur(out, (0, 0), 1.0)
    out = np.clip(out, 0, 255).astype(np.uint8)
    out = cv2.imdecode(cv2.imencode(".jpg", out, [cv2.IMWRITE_JPEG_QUALITY, 70])[1], cv2.IMREAD_GRAYSCALE)
    return np.roll(out, (4, -4), axis=(0, 1))


def test_bubbles_survive_gain_blur_jpeg_shift_with_and_without_baseline(question_pdf):
    import pymupdf

    from gradeapp.scanning.marks import printed_baseline

    copy = render_copy(question_pdf, BOXES, "t1", 1, "ABCD2345")
    with pymupdf.open(stream=copy, filetype="pdf") as d:
        pix = d[0].get_pixmap(dpi=300, colorspace=pymupdf.csGRAY)
        printed = np.frombuffer(pix.samples, np.uint8).reshape(pix.height, pix.width)
    base = printed_baseline(printed, MC.rect, 5)
    assert all(0.05 < b < 0.2 for b in base)
    for base_arg in (None, base):
        clean = _degrade(aligned_pages(question_pdf, {"mc": McAnswer("B")})[0])
        f = bubble_fills(clean, MC.rect, 5, baseline=base_arg)
        assert f[1] >= 0.45 and all(x < 0.15 for i, x in enumerate(f) if i != 1), f
        if base_arg:
            assert all(x < 0.05 for i, x in enumerate(f) if i != 1), f
        er = _degrade(aligned_pages(question_pdf, {"mc": McAnswer("D", "erased")})[0])
        f = bubble_fills(er, MC.rect, 5, baseline=base_arg)
        r = classify_bubbles(f)
        assert r.ambiguous == ["D"] and r.letter is None, f
        crop = cropmod.crop_box(_degrade(aligned_pages(question_pdf, {"mc": McAnswer("C")})[0]), MC.rect)
        assert column_darkness_choice(crop, 5) == "C"
