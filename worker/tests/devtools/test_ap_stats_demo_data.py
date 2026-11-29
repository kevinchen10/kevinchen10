from gradeapp.devtools import ap_stats_demo_data as data


def test_plan_is_deterministic_and_meets_the_brief():
    a, b = data.plan_class(), data.plan_class()
    assert a.expected_pct == b.expected_pct and a.absent == b.absent
    assert len(a.answers) == len(data.NAMES) == 25
    assert a.absent != a.no_page2
    assert 68 <= a.expected_pct <= 72
    assert sum(1 for s, x in enumerate(a.answers) if s != a.absent and x[("3", "mc")].letter == "A") == data.Q3_MISCONCEPTION
