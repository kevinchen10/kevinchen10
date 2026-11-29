from gradeapp.grading.partial import run_partial
from gradeapp.readers.base import PartSpec, QuestionSpec, RunResult

Q = QuestionSpec("1", "3", None, [])
PARTS = [PartSpec("p1", "a", 1), PartSpec("p2", "b", 1)]


class Fixed:
    def __init__(self, results):
        self.results = results
        self.seen = []

    def grade(self, work_png, final_latex, question, parts, text_rules, follow_through, run):
        self.seen.append(run)
        return self.results[min(run - 1, len(self.results) - 1)]


def kwargs():
    return dict(work_png=None, final_latex="3", question=Q, parts=PARTS, text_rules=[], follow_through=False)


def test_agreement():
    g = Fixed([RunResult({"p1": 1, "p2": 0}, "Step 2 wrong", 2)])
    o = run_partial(g, **kwargs())
    assert o.agreed and o.points_by_part == {"p1": 1, "p2": 0}
    assert (o.error_label, o.error_step) == ("Step 2 wrong", 2)
    assert g.seen == [1, 2, 3] and len(o.runs) == 3


def test_flaky_disagrees():
    g = Fixed([RunResult({"p1": 1, "p2": 1}, None, None), RunResult({"p1": 1, "p2": 0}, "x", 2)])
    o = run_partial(g, **kwargs())
    assert not o.agreed and o.points_by_part is None and o.error_label is None


def test_empty_result_disagrees():
    g = Fixed([RunResult({}, None, None)])
    assert not run_partial(g, **kwargs()).agreed


import pytest  # noqa: E402


def test_runs_below_one():
    with pytest.raises(ValueError, match="runs must be at least 1"):
        run_partial(Fixed([RunResult({"p1": 1}, None, None)]), runs=0, **kwargs())


@pytest.mark.parametrize("pts", [{"zz": 1}, {"p1": 2}, {"p1": -1}])
def test_unusable_points(pts):
    o = run_partial(Fixed([RunResult(pts, None, None)]), **kwargs())
    assert not o.agreed and o.points_by_part is None
