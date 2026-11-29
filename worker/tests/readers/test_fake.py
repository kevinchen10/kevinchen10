import pytest

from gradeapp.devtools import synth
from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer
from gradeapp.mathcheck.compare import readings_agree
from gradeapp.printing.layout import BoxSpec
from gradeapp.printing.render import render_copy
from gradeapp.readers.base import PartSpec, QuestionSpec
from gradeapp.readers.fake import (
    FakeChoiceReader,
    FakeKeyReader,
    FakeMathReader,
    FakePartialGrader,
)
from gradeapp.scanning import crop as cropmod
from gradeapp.scanning.align import align_page
from gradeapp.scanning.pages import render_scan_pages

MC = BoxSpec("mc", 1, "mc", (100, 200, 300, 230))
FINAL = BoxSpec("fin", 1, "final", (100, 300, 400, 360))
WORK = BoxSpec("work", 2, "work", (100, 200, 450, 400))
BOXES = [MC, FINAL, WORK]


_CROPS: dict = {}


def crops(question_pdf, answers, seed=5):
    """The crop PNGs are plain bytes, and the inputs are fixed, so equal answers share one scan."""
    key = (repr(answers), seed)
    if key not in _CROPS:
        _CROPS[key] = _crops(question_pdf, answers, seed)
    return _CROPS[key]


def _crops(question_pdf, answers, seed):
    copy = render_copy(question_pdf, BOXES, "t1", 1, "ABCD2345")
    scan = synth.scanify(synth.fill_copy(copy, BOXES, answers), seed)
    pages = []
    for p in render_scan_pages(scan):
        r = align_page(p, 612.0, 792.0)
        assert r.ok
        pages.append(r.image)
    return {b.id: cropmod.to_png(cropmod.crop_box(pages[b.page - 1], b.rect)) for b in BOXES}


@pytest.fixture
def full(question_pdf):
    return crops(
        question_pdf,
        {
            "mc": McAnswer("B"),
            "fin": FinalAnswer(r"\frac{12}{5}", "m"),
            "work": WorkAnswer(["x = 2", "~y=5", "z=9"]),
        },
    )


@pytest.fixture
def blank(question_pdf):
    return crops(question_pdf, {"mc": McAnswer(None, "blank"), "fin": FinalAnswer(None), "work": WorkAnswer(None)})


def test_math_reader_exact_at_rate_zero(full):
    res = FakeMathReader("fake_claude", 0.0, 1).read_math(full["fin"])
    assert res.value == r"\frac{12}{5}"
    assert res.raw["unit"] == "m"


def test_math_reader_differs_at_rate_one_and_still_parses(full):
    res = FakeMathReader("fake_mathpix", 1.0, 1).read_math(full["fin"])
    assert res.value != r"\frac{12}{5}"
    assert readings_agree(r"\frac{12}{5}", res.value) is False


@pytest.mark.parametrize("latex", ["x^{2}+3", "x^2", "10", "x"])
def test_mutation_changes_value(question_pdf, latex):
    c = crops(question_pdf, {"fin": FinalAnswer(latex)})
    res = FakeMathReader("fake_mathpix", 1.0, 3).read_math(c["fin"])
    assert res.value != latex
    assert readings_agree(latex, res.value) is False


def test_math_reader_is_deterministic_and_seeded(full):
    r = FakeMathReader("fake_mathpix", 0.5, 7)
    assert r.read_math(full["fin"]) == r.read_math(full["fin"])
    values = {FakeMathReader("fake_mathpix", 1.0, s).read_math(full["fin"]).value for s in range(12)}
    assert len(values) > 1


def test_math_reader_blank_crop(blank):
    res = FakeMathReader("fake_mathpix", 1.0, 1).read_math(blank["fin"])
    assert res.value is None


def test_choice_reader(question_pdf):
    c = crops(question_pdf, {"mc": McAnswer("B")})
    assert FakeChoiceReader().read_choice(c["mc"], 5).value == "B"
    c = crops(question_pdf, {"mc": McAnswer(None, "blank")})
    assert FakeChoiceReader().read_choice(c["mc"], 5).value is None
    assert FakeChoiceReader().read_choice(b"not a png", 5).value is None


def test_key_reader(full, blank):
    k = FakeKeyReader().read_key_question(full["fin"], full["work"])
    assert (k.answer_latex, k.unit, k.steps, k.points, k.notes) == (r"\frac{12}{5}", "m", ["x = 2", "~y=5", "z=9"], None, None)
    k = FakeKeyReader().read_key_question(full["fin"], None)
    assert k.steps == [] and k.answer_latex == r"\frac{12}{5}"
    k = FakeKeyReader().read_key_question(blank["fin"], blank["work"])
    assert k.answer_latex is None and k.steps == []


Q = QuestionSpec("1", "2", None, ["x = 2", "y = 5", "z = 9"])
PARTS = [PartSpec("p1", "A", 1.0), PartSpec("p2", "B", 2.0), PartSpec("p3", "C", 1.0)]


def grade(work, follow=False, run=1):
    return FakePartialGrader().grade(work, "2", Q, PARTS, [], follow, run)


def test_grader_equal_steps_full_points(question_pdf):
    c = crops(question_pdf, {"work": WorkAnswer(["X  =  2", "y = 5", " Z=9".replace("Z=9", "z = 9")])})
    r = grade(c["work"])
    assert r.points_by_part == {"p1": 1.0, "p2": 2.0, "p3": 1.0}
    assert (r.error_label, r.error_step) == (None, None)


def test_grader_follow_through(question_pdf):
    c = crops(question_pdf, {"work": WorkAnswer(["x = 2", "~y=6", "z = 9"])})
    off = grade(c["work"], follow=False)
    assert off.points_by_part["p2"] == 0.0
    assert (off.error_label, off.error_step) == ("Step 2 differs from the key", 2)
    on = grade(c["work"], follow=True)
    assert on.points_by_part["p2"] == 2.0 and on.error_step is None


def test_grader_flaky_differs_between_runs(question_pdf):
    c = crops(question_pdf, {"work": WorkAnswer(["x = 2", "y = 5", "z = 9"], flaky=True)})
    r1, r2 = grade(c["work"], run=1), grade(c["work"], run=2)
    assert r1.points_by_part["p1"] == 1.0 and r2.points_by_part["p1"] == 0.0
    assert r2.points_by_part["p2"] == 2.0
    assert r2.error_step == 1


def test_grader_short_work_and_no_work(question_pdf, blank):
    c = crops(question_pdf, {"work": WorkAnswer(["x = 2"])})
    r = grade(c["work"])
    assert r.points_by_part == {"p1": 1.0, "p2": 0.0, "p3": 0.0} and r.error_step == 2
    for w in (None, blank["work"]):
        r = grade(w)
        assert r.points_by_part == {"p1": 0.0, "p2": 0.0, "p3": 0.0}
