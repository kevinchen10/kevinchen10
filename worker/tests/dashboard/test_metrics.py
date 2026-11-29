from datetime import date
from decimal import Decimal as D

import pytest

from gradeapp.dashboard.metrics import ScoreRow, classify, skill_cell, skill_overview, summary_sentence

D1, D2 = date(2026, 9, 1), date(2026, 10, 1)


def row(student="s1", skill="k1", part="p1", q="q1", test="t1", e=1, p=1, d=D1, **kw):
    return ScoreRow(student, skill, part, q, test, D(str(e)), D(str(p)), d, **kw)


def items(n, e=1, p=1, student="s1", skill="k1"):
    return [row(student, skill, f"p{i}", f"q{i}", e=e, p=p) for i in range(n)]


# ---- status bands, exact edges -----------------------------------------------------------

def test_equal_to_target_is_met():
    c = skill_cell(items(3, e=4, p=5), 80, 3)  # 12 / 15 = 80%
    assert c.score_pct == D(80) and c.status == "met" and c.meets is True


def test_exactly_target_minus_band_is_developing():
    # target 80, band 15: 65% is developing. 13 of 20 over 4 items.
    rows = [row(q=f"q{i}", part=f"p{i}", e=e, p=5) for i, e in enumerate([4, 3, 3, 3])]
    c = skill_cell(rows, 80, 3, band_pct=15)
    assert c.score_pct == D(65) and c.status == "developing" and c.meets is False


def test_one_point_below_the_band_is_review():
    rows = [row(q=f"q{i}", part=f"p{i}", e=e, p=5) for i, e in enumerate([4, 3, 3, 2])]  # 12/20 = 60%
    c = skill_cell(rows, 80, 3, band_pct=15)
    assert c.status == "review"
    # 64 of 100 is the first value below 65
    assert classify(D(64), D(100), 80, 15) == "review"
    assert classify(D(65), D(100), 80, 15) == "developing"
    assert classify(D(80), D(100), 80, 15) == "met"
    assert classify(D("79.99"), D(100), 80, 15) == "developing"


def test_band_defaults_to_15_when_null():
    assert classify(D(65), D(100), 80, None) == "developing"
    assert classify(D(64), D(100), 80, None) == "review"


def test_custom_band():
    assert classify(D(70), D(100), 80, 10) == "developing"
    assert classify(D(69), D(100), 80, 10) == "review"
    assert classify(D(79), D(100), 80, 0) == "review"


def test_exact_arithmetic_has_no_float_drift():
    # 0.1 + 0.2 style sums must not push 3/10 under 30%
    rows = [row(q=f"q{i}", part=f"p{i}", e="0.1", p="0.1" if i else "0.4") for i in range(3)]
    c = skill_cell(rows, 40, 3)  # 0.3 / 0.6 = 50%
    assert c.score_pct == D(50) and c.status == "met"


# ---- evidence ----------------------------------------------------------------------------

def test_two_items_limited_three_sufficient():
    a = skill_cell(items(2), 80, 3)
    assert a.evidence == "limited" and a.status is None and a.meets is None and a.items == 2
    b = skill_cell(items(3), 80, 3)
    assert b.evidence == "sufficient" and b.status == "met"


def test_items_are_distinct_questions_not_parts():
    # Three parts of one question are one item.
    rows = [row(part=f"p{i}", q="q1") for i in range(3)]
    c = skill_cell(rows, 80, 3)
    assert c.items == 1 and c.evidence == "limited"


def test_no_rows_is_none_with_no_division_by_zero():
    c = skill_cell([], 80, 3)
    assert c.evidence == "none" and c.score_pct is None and c.status is None and c.meets is None
    assert c.items == 0 and c.assessments == 0 and c.latest_date is None


def test_possible_zero_gives_no_pct_and_no_status():
    c = skill_cell(items(3, e=0, p=0), 80, 3)
    assert c.score_pct is None and c.status is None and c.evidence == "sufficient"


def test_target_null_gives_no_status_but_keeps_score():
    c = skill_cell(items(3, e=1, p=2), None, 3)
    assert c.status is None and c.meets is None and c.score_pct == D(50)


def test_assessments_and_latest_date():
    rows = [row(q="q1", test="t1", d=D1), row(q="q2", test="t2", d=D2), row(q="q3", test="t2", d=D2)]
    c = skill_cell(rows, 80, 3)
    assert c.assessments == 2 and c.latest_date == D2


def test_lost_point_counts_only_against_its_own_skill():
    # One question, two parts, two skills. The student loses the point on the part of skill k2.
    rows = [row(skill="k1", part="pa", q="q1", e=1, p=1), row(skill="k2", part="pb", q="q1", e=0, p=1)]
    over = skill_overview(rows, ["s1"], ["k1", "k2"], 50, 1)
    by = {s.skill_id: s for s in over}
    assert by["k1"].met == 1 and by["k2"].met == 0 and by["k2"].review == 1


# ---- overview ----------------------------------------------------------------------------

def _class_rows():
    """26 students: 16 meet, 6 below (3 developing, 3 review), 2 limited, 2 no evidence."""
    rows = []
    for i in range(26):
        s = f"s{i:02d}"
        if i < 16:
            rows += items(3, 1, 1, s)
        elif i < 19:
            rows += items(3, 7, 10, s)   # 70%: developing
        elif i < 22:
            rows += items(3, 5, 10, s)   # 50%: review
        elif i < 24:
            rows += items(2, 1, 1, s)    # limited
    return rows


def test_overview_counts_sum_to_roster():
    students = [f"s{i:02d}" for i in range(26)]
    [o] = skill_overview(_class_rows(), students, ["k1"], 80, 3)
    assert (o.met, o.developing, o.review, o.limited, o.none, o.absent) == (16, 3, 3, 2, 2, 0)
    assert o.met + o.developing + o.review + o.unrated + o.limited + o.none + o.absent == o.roster == 26
    assert o.sufficient == 22
    assert o.pct_meeting == D(16) * 100 / 22


def test_overview_absent_vs_none():
    students = ["a", "b", "c", "d"]
    rows = items(3, student="a")
    present = {("a", "t1"), ("b", "t1"), ("c", "t2")}          # d was on neither test
    tests = {"k1": {"t1", "t2"}}
    [o] = skill_overview(rows, students, ["k1"], 80, 3, present=present, skill_tests=tests)
    assert (o.met, o.none, o.absent) == (1, 2, 1)             # b, c present but no evidence; d absent
    assert o.met + o.none + o.absent == 4
    assert o.sentence == "1 of 1 with sufficient evidence meet the target; 2 have no evidence; 1 was absent."


def test_absent_only_when_absent_on_every_test_of_the_skill():
    present = {("b", "t2")}
    [o] = skill_overview([], ["b"], ["k1"], 80, 3, present=present, skill_tests={"k1": {"t1", "t2"}})
    assert o.absent == 0 and o.none == 1


def test_overview_without_target_counts_still_sum():
    students = [f"s{i:02d}" for i in range(26)]
    [o] = skill_overview(_class_rows(), students, ["k1"], None, 3)
    assert o.target_set is False and o.met == o.developing == o.review == 0
    assert o.unrated == 22 and o.pct_meeting is None
    assert o.met + o.developing + o.review + o.unrated + o.limited + o.none + o.absent == 26
    assert o.sentence.startswith("No target is set. 22 students have sufficient evidence")


def test_sentence_matches_the_owner_example():
    s = summary_sentence(16, 24, 2, 0, 2, True)
    assert s == "16 of 24 with sufficient evidence meet the target; 2 have limited evidence; 2 were absent."


def test_sentence_without_sufficient_evidence():
    assert summary_sentence(0, 0, 1, 0, 0, True) == "No student has sufficient evidence yet; 1 has limited evidence."


def test_empty_roster_has_no_division():
    [o] = skill_overview([], [], ["k1"], 80, 3)
    assert o.roster == 0 and o.pct_meeting is None


def test_rows_without_skill_are_ignored_by_skills():
    rows = [row(skill=None) for _ in range(5)]
    [o] = skill_overview(rows, ["s1"], ["k1"], 80, 3)
    assert o.none == 1
