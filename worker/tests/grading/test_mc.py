from gradeapp.grading.mc import grade_mc
from gradeapp.rules.models import McMarks
from gradeapp.scanning.marks import BubbleResult

ZERO = McMarks(multiple_filled="zero", ambiguous="use_darkest")
TEACHER = McMarks(multiple_filled="teacher", ambiguous="teacher")


def clean(letter):
    return BubbleResult(letter, [letter], [])


def test_correct_and_incorrect():
    assert grade_mc(clean("B"), "B", "B", 2, None).points == 2
    o = grade_mc(clean("C"), "C", "B", 2, None)
    assert o.points == 0 and o.review_reason is None and o.letter == "C"


def test_blank():
    o = grade_mc(BubbleResult(None, [], []), None, "B", 2, None)
    assert (o.letter, o.points, o.review_reason, o.blank, o.readers_agree) == (None, 0, None, True, True)


def test_reader_disagreement_is_conflict():
    o = grade_mc(clean("B"), "C", "B", 2, ZERO)
    assert o.review_reason == "mc_conflict" and o.points is None and not o.readers_agree


def test_cv_blank_reader_letter_is_conflict():
    o = grade_mc(BubbleResult(None, [], []), "A", "B", 2, None)
    assert o.review_reason == "mc_conflict" and not o.blank


def test_double_fill_zero_rule():
    o = grade_mc(BubbleResult(None, ["A", "B"], []), None, "B", 2, ZERO)
    assert o.points == 0 and o.review_reason is None and not o.blank


def test_double_fill_teacher_or_no_rule():
    cv = BubbleResult(None, ["A", "B"], [])
    assert grade_mc(cv, None, "B", 2, TEACHER).review_reason == "mc_conflict"
    assert grade_mc(cv, None, "B", 2, None).review_reason == "mc_conflict"


def test_ambiguous_use_darkest():
    cv = BubbleResult(None, [], ["B", "C"])
    o = grade_mc(cv, None, "C", 2, ZERO, fills=[0.0, 0.2, 0.3, 0.0, 0.0])
    assert o.letter == "C" and o.points == 2 and o.review_reason is None


def test_ambiguous_without_fills_or_rule_is_conflict():
    cv = BubbleResult(None, [], ["B"])
    assert grade_mc(cv, None, "B", 2, ZERO).review_reason == "mc_conflict"
    assert grade_mc(cv, None, "B", 2, TEACHER, fills=[0, 0.3]).review_reason == "mc_conflict"
    assert grade_mc(cv, None, "B", 2, None, fills=[0, 0.3]).review_reason == "mc_conflict"


def test_blank_cv_reader_letter_with_use_darkest_is_conflict():
    o = grade_mc(BubbleResult(None, [], []), "A", "A", 2, ZERO, fills=[0.0] * 5)
    assert o.review_reason == "mc_conflict" and o.points is None


def test_one_filled_one_ambiguous_uses_darkest():
    cv = BubbleResult(None, ["B"], ["C"])
    o = grade_mc(cv, None, "B", 2, ZERO, fills=[0, 0.6, 0.3, 0, 0])
    assert o.letter == "B" and o.points == 2


def test_use_darkest_reader_disagrees():
    cv = BubbleResult(None, [], ["B", "C"])
    f = [0, 0.2, 0.3, 0, 0]
    assert grade_mc(cv, "B", "C", 2, ZERO, fills=f).review_reason == "mc_conflict"
    assert grade_mc(cv, "C", "C", 2, ZERO, fills=f).points == 2


def test_letters_normalised():
    assert grade_mc(clean("B"), " b", "b ", 2, None).points == 2


def test_short_fills_is_conflict():
    cv = BubbleResult(None, [], ["D"])
    assert grade_mc(cv, None, "D", 2, ZERO, fills=[0.1, 0.2]).review_reason == "mc_conflict"
