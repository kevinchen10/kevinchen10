from datetime import date
from decimal import Decimal as D

from gradeapp.dashboard.metrics import ScoreRow
from gradeapp.dashboard.metrics_assessment import (AnswerInfo, PartInfo, QuestionInfo, distribution, median,
                                                   progress, question_stats, quartiles, skill_questions)


def pcts(*ps):
    return [(D(p), D(100)) for p in ps]


def test_median_and_quartiles_odd_n():
    xs = [D(x) for x in (1, 2, 3, 4, 5)]
    assert median(xs) == 3
    assert quartiles(xs) == (D("1.5"), D(3), D("4.5"))   # halves [1,2] and [4,5]; the median is left out


def test_median_and_quartiles_even_n():
    xs = [D(x) for x in (1, 2, 3, 4)]
    assert quartiles(xs) == (D("1.5"), D("2.5"), D("3.5"))


def test_quartiles_small_n():
    assert quartiles([]) == (None, None, None)
    assert quartiles([D(7)]) == (D(7), D(7), D(7))
    assert quartiles([D(2), D(4)]) == (D(2), D(3), D(4))


def test_histogram_edges():
    d = distribution(pcts(0, 9.9, 10, 99, 100))
    counts = [b.count for b in d.bins]
    assert counts == [2, 1, 0, 0, 0, 0, 0, 0, 0, 2]
    assert d.bins[0].start == 0 and d.bins[0].end == 10 and d.bins[9].end == 100 and sum(counts) == d.n == 5
    assert d.median == D(10)


def test_distribution_empty_and_zero_possible():
    d = distribution([(D(0), D(0))])
    assert d.n == 0 and d.median is None and sum(b.count for b in d.bins) == 0


def test_distribution_even():
    d = distribution(pcts(50, 60, 70, 80))
    assert (d.q1, d.median, d.q3) == (D(55), D(65), D(75))


PA, PB = PartInfo("pa", "Setup", D(1)), PartInfo("pb", "Answer", D(2))


def test_question_stats_separates_omitted_missing_and_zero():
    q = QuestionInfo("q", "2", "computational", [PA, PB])
    answers = [
        AnswerInfo("s1", "read", None, {"pa": D(1), "pb": D(2)}),   # full
        AnswerInfo("s2", "read", None, {"pa": D(0), "pb": D(0)}),   # wrong: 0
        AnswerInfo("s3", "blank", None, {"pa": D(0), "pb": D(0)}),  # omitted: 0
        AnswerInfo("s4", "read", None, {}),                         # missing: excluded
    ]
    st = question_stats(q, answers)
    assert (st.scored, st.responses, st.omissions, st.missing) == (3, 2, 1, 1)
    assert st.mean_points == D(1) and st.possible == D(3) and st.mean_pct == D(100) / 3
    assert [(d["part_id"], d["points_lost"]) for d in st.deductions_by_part] == [("pa", D(2)), ("pb", D(4))]
    assert st.choice_counts is None and st.flagged is False


def test_question_stats_mc_choice_counts():
    q = QuestionInfo("q", "1", "mc", [PartInfo("pm", "Answer", D(1))], flagged=True, choices=4)
    one, zero = {"pm": D(1)}, {"pm": D(0)}
    answers = [AnswerInfo("a", "read", "A", one), AnswerInfo("b", "read", "B", zero),
               AnswerInfo("c", "read", "B", zero), AnswerInfo("d", "blank", None, zero),
               AnswerInfo("e", "read", None, zero)]
    st = question_stats(q, answers)
    assert st.choice_counts == {"A": 1, "B": 2, "C": 0, "D": 0, "blank": 1, "other": 1}
    assert st.flagged is True and st.mean_points == D("0.2")


def test_question_stats_no_answers():
    st = question_stats(QuestionInfo("q", "1", "mc", [PA], choices=2), [])
    assert st.mean_points is None and st.mean_pct is None and st.scored == 0


def _r(student, test, d, q, key, e=1, p=1, skill="k", rank=0, label=None):
    return ScoreRow(student, skill, f"p{q}", q, test, D(e), D(p), d, question_label=label or q,
                    comparable_key=key, test_rank=rank)


def test_progress_one_series_per_comparable_group_never_mixed():
    d1, d2 = date(2026, 9, 1), date(2026, 10, 1)
    rows = [_r("a", "t1", d1, "q1", "K1", 0, 1, rank=1), _r("b", "t1", d1, "q1", "K1", 1, 1, rank=1),
            _r("a", "t2", d2, "q3", "K1", 1, 1, rank=2), _r("b", "t2", d2, "q3", "K1", 1, 1, rank=2),
            _r("a", "t1", d1, "q2", "K2", 1, 1, rank=1), _r("a", "t2", d2, "q4", "K2", 0, 1, rank=2),
            _r("a", "t1", d1, "q9", None, 1, 1, rank=1)]       # no link: in no series
    out = progress(rows, ["k", "other"])
    assert len(out["k"]) == 2
    k1 = next(g for g in out["k"] if g.group_key == "K1")
    assert [(p.test_id, p.mean_pct, p.n) for p in k1.points] == [("t1", D(50), 2), ("t2", D(100), 2)]
    assert k1.group_label == "q1 \u2192 q3"
    k2 = next(g for g in out["k"] if g.group_key == "K2")
    assert [p.mean_pct for p in k2.points] == [D(100), D(0)]
    assert out["other"] == []


def test_progress_needs_a_group_in_two_tests():
    d1 = date(2026, 9, 1)
    rows = [_r("a", "t1", d1, "q1", "K", rank=1), _r("a", "t1", d1, "q2", "K2", rank=1)]
    assert progress(rows, ["k"]) == {"k": []}
    assert progress([], ["k"]) == {"k": []}


def test_progress_same_day_follows_rank_not_id():
    d = date(2026, 9, 1)
    rows = [_r("a", "tz", d, "q1", "K", 0, 1, rank=1), _r("a", "ta", d, "q2", "K", 1, 1, rank=2)]
    [g] = progress(rows, ["k"])["k"]
    assert [p.test_id for p in g.points] == ["tz", "ta"]       # 'tz' is first by rank, last by id


def test_students_with_missing():
    from gradeapp.dashboard.metrics_assessment import students_with_missing
    q = QuestionInfo("q", "1", "computational", [PA])
    ans = {"q": [AnswerInfo("s1", "read", None, {"pa": D(1)}), AnswerInfo("s2", "read", None, {}),
                 AnswerInfo("s2", "read", None, {})]}
    assert students_with_missing([q], ans) == 1


def test_skill_questions_aggregate():
    d = date(2026, 9, 1)
    rows = [_r("a", "t1", d, "q1", None, 1, 2), _r("b", "t1", d, "q1", None, 2, 2), _r("a", "t1", d, "q9", None, 0, 1, skill="x")]
    [q] = skill_questions(rows, "k")
    assert q["earned"] == 3 and q["possible"] == 4 and q["mean_pct"] == D(75) and q["students"] == 2
