from gradeapp.grading.computational import ReadOutcome, group_key, read_final, score_correct
from gradeapp.mathcheck.compare import standard_form
from gradeapp.mathcheck.evaluate import Penalty
from gradeapp.readers.base import PartSpec
from gradeapp.rules.models import NoWork

PARTS = [PartSpec("p1", "a", 2), PartSpec("p2", "b", 1), PartSpec("p3", "c", 1)]


def test_read_final_agree():
    assert read_final("\\frac{1}{2}", "0.5") == ReadOutcome(True, "\\frac{1}{2}")


def test_read_final_blank_and_one_sided():
    assert read_final(None, None) == ReadOutcome(True, None)
    assert read_final("3", None).agreed is False
    assert read_final(None, "3").agreed is False


def test_unparseable_both_readings():
    assert read_final("\\frac{1}{", "\\frac{1}{") == ReadOutcome(False, None)


def test_group_key():
    k = lambda s: group_key(standard_form(s))  # noqa: E731
    assert k("\\frac{2}{4}") == k("\\frac{3}{6}")
    assert k("\\frac{2}{4}") != k("\\frac{1}{2}")
    assert k("0.5") != k("\\frac{1}{2}")


def test_full_points():
    assert score_correct(PARTS, [], False, None) == {"p1": 2.0, "p2": 1.0, "p3": 1.0}


def test_units_penalty_hits_last_part():
    r = score_correct(PARTS, [Penalty("units", 1)], False, None)
    assert r == {"p1": 2.0, "p2": 1.0, "p3": 0.0}


def test_penalty_spreads_and_floors():
    r = score_correct(PARTS, [Penalty("units", 1.5)], False, None)
    assert r == {"p1": 2.0, "p2": 0.5, "p3": 0.0}
    r = score_correct(PARTS, [Penalty("units", 10)], False, None)
    assert r == {"p1": 0.0, "p2": 0.0, "p3": 0.0}


def test_half_point_penalties_are_exact():
    parts = [PartSpec("a", "a", 1.1)]
    assert score_correct(parts, [Penalty("rounding", 0.5), Penalty("units", 0.1)], False, None) == {"a": 0.5}


def test_no_work_rule():
    nw = NoWork(full_points=False, points_if_not_full=2.5)
    assert score_correct(PARTS, [], True, nw) == {"p1": 2.0, "p2": 0.5, "p3": 0.0}
    assert score_correct(PARTS, [], False, nw) == {"p1": 2.0, "p2": 1.0, "p3": 1.0}
    full = NoWork(full_points=True, points_if_not_full=0)
    assert score_correct(PARTS, [], True, full) == {"p1": 2.0, "p2": 1.0, "p3": 1.0}
    assert score_correct(PARTS, [], True, None) == {"p1": 2.0, "p2": 1.0, "p3": 1.0}


def test_negative_values_are_zero():
    assert score_correct(PARTS, [Penalty("units", -2)], False, None) == {"p1": 2.0, "p2": 1.0, "p3": 1.0}
    nw = NoWork(full_points=False, points_if_not_full=-1)
    assert score_correct(PARTS, [], True, nw) == {"p1": 0.0, "p2": 0.0, "p3": 0.0}
