from datetime import date
from decimal import Decimal as D

from gradeapp.dashboard.metrics import ScoreRow
from gradeapp.dashboard.metrics_student import (ErrorObs, class_error_patterns, earlier_vs_latest, student_errors,
                                                student_profile)

D1, D2, D3 = date(2026, 9, 1), date(2026, 10, 1), date(2026, 11, 1)


def r(skill, q, test, d, e, p=1, key=None, kind=None, label=None, rank=0):
    return ScoreRow("s", skill, f"part-{q}-{skill}", q, test, D(e), D(p), d, part_kind=kind,
                    question_label=label or q, comparable_key=key, test_rank=rank)


def rows_for(skill, n, e, p=1, test="t1", d=D1):
    return [r(skill, f"{skill}{test}{i}", test, d, e, p) for i in range(n)]


def test_strengths_are_met_skills_highest_first_max_two():
    rows = rows_for("a", 3, 85, 100) + rows_for("b", 3, 9, 10) + rows_for("c", 3, 1) + rows_for("d", 3, 1, 4)
    p = student_profile(rows, ["a", "b", "c", "d"], 80, 3)
    assert p.strengths == ["c", "b"]       # 100%, then 90%; a (85%) is cut at two; d is review


def test_no_strengths_without_target():
    p = student_profile(rows_for("a", 3, 1), ["a"], None, 3)
    assert p.strengths == [] and p.skills[0].latest.status is None and p.skills[0].latest.score_pct == 100


def test_next_target_is_lowest_sufficient_skill_ties_fewer_points_earned():
    rows = rows_for("a", 3, 1, 2) + rows_for("b", 6, 1, 2) + rows_for("c", 2, 0, 1)
    # a: 3/6 = 50%. b: 6/12 = 50%. c has 2 items: not sufficient, never a target.
    p = student_profile(rows, ["a", "b", "c"], 80, 3)
    assert p.next_target["skill_id"] == "a"                      # tie on pct: fewer points earned
    assert {q["question_label"] for q in p.next_target["questions"]} == {"at10", "at11", "at12"}


def test_next_target_none_when_nothing_was_lost_or_no_sufficient_skill():
    assert student_profile(rows_for("a", 3, 1), ["a"], 80, 3).next_target is None
    assert student_profile(rows_for("a", 2, 0), ["a"], 80, 3).next_target is None


def test_history_has_one_cell_per_test_oldest_first():
    rows = rows_for("a", 3, 1, test="t2", d=D2) + rows_for("a", 3, 0, test="t1", d=D1)
    [v] = student_profile(rows, ["a"], 80, 3).skills
    assert [(h.test_id, h.cell.status) for h in v.history] == [("t1", "review"), ("t2", "met")]
    assert v.latest.items == 6 and v.latest.assessments == 2


def test_growth_only_on_comparable_questions():
    rows = [r("a", f"q{i}", "t1", D1, 0, key=f"K{i}") for i in range(3)] + [r("a", "x", "t1", D1, 1)] + \
           [r("a", f"n{i}", "t2", D2, 1, key=f"K{i}") for i in range(3)] + [r("a", "y", "t2", D2, 0)]
    ev = earlier_vs_latest(rows, 3)
    assert ev["earlier"]["score_pct"] == 0 and ev["latest"]["score_pct"] == 100 and ev["growth"] == 100
    assert ev["limited"] is False and ev["earlier"]["items"] == 3
    p = student_profile(rows, ["a"], 80, 3)
    assert p.growth_available and p.assessment_history == []


def test_growth_is_null_when_evidence_is_limited_but_flag_stays():
    rows = [r("a", "q1", "t1", D1, 0, key="K"), r("a", "q3", "t2", D2, 1, key="K")]
    ev = earlier_vs_latest(rows, 3)
    assert ev["growth"] is None and ev["limited"] is True and ev["latest"]["score_pct"] == 100


def test_same_day_tests_follow_rank_not_id():
    # 'tz' was given first (rank 1) although its id sorts last. Growth must be positive.
    rows = [r("a", "q1", "tz", D1, 0, key="K", rank=1), r("a", "q2", "ta", D1, 1, key="K", rank=2)]
    ev = earlier_vs_latest(rows, 1)
    assert ev["earlier"]["test_id"] == "tz" and ev["latest"]["test_id"] == "ta" and ev["growth"] == 100
    rows = [r("a", "q1", "tz", D1, 0, rank=2), r("a", "q2", "ta", D1, 1, rank=1)]
    [v] = student_profile(rows, ["a"], 80, 1).skills
    assert [h.test_id for h in v.history] == ["ta", "tz"]


def test_next_target_only_below_target_and_not_without_target():
    low = rows_for("a", 3, 1, 2)
    assert student_profile(low, ["a"], 80, 3).next_target["skill_id"] == "a"
    assert student_profile(low, ["a"], None, 3).next_target is None           # no target: no status
    met = rows_for("a", 3, 9, 10)                                              # 90%, lost points but met
    assert student_profile(met, ["a"], 80, 3).next_target is None
    both = rows_for("a", 3, 9, 10) + rows_for("b", 3, 7, 10)                   # b is developing
    assert student_profile(both, ["a", "b"], 80, 3).next_target["skill_id"] == "b"


def test_no_link_means_assessment_history_not_growth():
    rows = rows_for("a", 3, 0, test="t1", d=D1) + rows_for("a", 3, 1, test="t2", d=D2)
    p = student_profile(rows, ["a"], 80, 3)
    assert not p.growth_available and p.earlier_vs_latest == [] and p.assessment_history == ["a"]


def test_growth_uses_earliest_and_latest_test_sharing_a_link():
    rows = [r("a", "q1", "t1", D1, 0, key="K"), r("a", "q2", "t2", D2, 1, key="K"), r("a", "q3", "t3", D3, 1, key="K")]
    ev = earlier_vs_latest(rows, 3)
    assert ev["earlier"]["test_id"] == "t1" and ev["latest"]["test_id"] == "t3"


def test_reasoning_vs_execution_only_when_tagged():
    rows = [r("a", "q1", "t1", D1, 1, 2, kind="reasoning"), r("a", "q2", "t1", D1, 3, 4, kind="execution"),
            r("a", "q3", "t1", D1, 5, 5)]
    p = student_profile(rows, ["a"], 80, 3)
    assert p.reasoning_vs_execution == {"reasoning": {"earned": 1, "possible": 2},
                                        "execution": {"earned": 3, "possible": 4}}
    assert student_profile(rows_for("a", 3, 1), ["a"], 80, 3).reasoning_vs_execution is None


def test_reasoning_vs_execution_needs_both_kinds():
    only_reasoning = [r("a", "q1", "t1", D1, 1, 2, kind="reasoning"), r("a", "q3", "t1", D1, 5, 5)]
    assert student_profile(only_reasoning, ["a"], 80, 3).reasoning_vs_execution is None
    only_execution = [r("a", "q2", "t1", D1, 3, 4, kind="execution")]
    assert student_profile(only_execution, ["a"], 80, 3).reasoning_vs_execution is None
    zero_possible = [r("a", "q1", "t1", D1, 0, 0, kind="reasoning"), r("a", "q2", "t1", D1, 3, 4, kind="execution")]
    assert student_profile(zero_possible, ["a"], 80, 3).reasoning_vs_execution is None


def test_evidence_and_overall_count_all_rows_including_skill_less():
    rows = rows_for("a", 3, 1) + [r(None, "x", "t2", D2, 2, 3)]
    p = student_profile(rows, ["a"], 80, 3)
    assert p.evidence == {"items": 4, "assessments": 2, "latest_date": D2}
    assert p.overall == {"earned": 5, "possible": 6}


def test_error_patterns_count_students_and_cap_crops_at_three():
    obs = [ErrorObs(f"s{i}", "q1", "3", "t1", "sign error", [f"c{i}"]) for i in range(5)]
    obs.append(ErrorObs("s0", "q1", "3", "t1", "sign error", ["dup"]))          # same student twice: one student
    obs.append(ErrorObs("s1", "q2", "4", "t1", "units", []))
    out = class_error_patterns(obs)
    assert out[0]["label"] == "sign error" and out[0]["count"] == 5 and len(out[0]["example_crop_ids"]) == 3
    assert out[1] == {"label": "units", "question_id": "q2", "question_label": "4", "test_id": "t1",
                      "count": 1, "example_crop_ids": []}


def test_student_errors_observations_assessments_crops():
    obs = [ErrorObs("s", "q1", "1", "t1", "sign error", ["c1"]), ErrorObs("s", "q2", "2", "t2", "sign error", ["c2"]),
           ErrorObs("s", "q3", "3", "t2", "sign error", ["c3"]), ErrorObs("s", "q4", "4", "t2", "sign error", ["c4"]),
           ErrorObs("s", "q5", "5", "t2", "units", ["c5"])]
    out = student_errors(obs)
    assert out[0] == {"label": "sign error", "observations": 4, "assessments": 2, "recurring": True,
                      "crop_ids": ["c1", "c2", "c3"]}
    assert out[1]["observations"] == 1 and out[1]["recurring"] is False
