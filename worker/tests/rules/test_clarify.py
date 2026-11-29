from gradeapp.rules.clarify import (
    QuestionCtx, applicable_kinds, generate_clarifications, has_unit,
    is_decimal_key, is_exact_form_key,
)
from gradeapp.rules.models import RuleRecord


def q(id="q1", label="Q1", type="computational", points=1.0, ans="12", unit=None,
      parts=(("u-ans", "Answer", "sk"),)):
    return QuestionCtx(id, label, type, points, ans, unit, list(parts))


def topics(drafts):
    return [(d.topic, d.question_id) for d in drafts]


def run(questions, rules=()):
    return generate_clarifications("t1", "Algebra", questions, list(rules))


def test_detectors():
    assert is_decimal_key("3.14") and is_decimal_key("-0.5") and is_decimal_key(".5")
    assert not is_decimal_key("12") and not is_decimal_key("\\frac{1}{2}")
    assert not is_decimal_key(None)
    for k in ["\\frac{1}{2}", "\\sqrt{2}", "2\\pi", "x^2+1", "1/3"]:
        assert is_exact_form_key(k), k
    for k in ["12", "-3", "0.25", "", None]:
        assert not is_exact_form_key(k), k
    assert has_unit("m/s") and not has_unit("") and not has_unit(" ") and not has_unit(None)


def test_applicable_kinds():
    assert applicable_kinds(q(type="mc", ans="B")) == {"mc_marks"}
    assert applicable_kinds(q()) == {"no_work"}
    assert applicable_kinds(q(ans="0.5", unit="m")) == {"no_work", "rounding", "units"}
    assert applicable_kinds(q(ans="\\frac{1}{2}", parts=[("u-a", "a", "s"), ("u-b", "b", "s")])) == {
        "no_work", "equivalent_forms", "follow_through"}


def test_units_only_when_key_has_unit():
    assert "units" not in [t for t, _ in topics(run([q()]))]
    assert "units" in [t for t, _ in topics(run([q(unit="m")]))]


def test_rounding_only_for_decimal():
    assert "rounding" not in [t for t, _ in topics(run([q(ans="7")]))]
    assert "rounding" in [t for t, _ in topics(run([q(ans="7.5")]))]


def test_teacher_topics_once_per_test():
    out = run([q("a", "Q1", ans="1.5"), q("b", "Q2", ans="2.5")])
    assert [d.topic for d in out].count("rounding") == 1
    assert [d.topic for d in out].count("no_work") == 1
    d = next(d for d in out if d.topic == "rounding")
    assert d.scope == "teacher" and d.question_id is None


def test_covered_topic_not_asked():
    rules = [RuleRecord(id="r", scope="teacher", kind="no_work",
                        fields={"full_points": True, "points_if_not_full": 0})]
    assert "no_work" not in [d.topic for d in run([q()], rules)]
    # A rule at another test does not cover it.
    other = [RuleRecord(id="r", scope="test", scope_ref="t9", kind="no_work",
                        fields={"full_points": True, "points_if_not_full": 0})]
    assert "no_work" in [d.topic for d in run([q()], other)]


def test_points_split_and_prompt():
    out = run([q("q7", "Q7", points=4, parts=[("u-ans", "Answer", "sk")])])
    d = next(d for d in out if d.topic == "points_split")
    assert d.prompt == "Q7: how many points for setup, method, and arithmetic?"
    assert d.question_id == "q7" and d.scope == "question"
    assert "points_split" not in [t for t, _ in topics(run([q(points=1)]))]
    two = run([q(points=4, parts=[("u-a", "a", "s"), ("u-b", "b", "s")])])
    assert "points_split" not in [t for t, _ in topics(two)]


def test_skill_tag_per_part_without_skill():
    out = run([q(parts=[("u-1", "setup", None), ("u-2", "calc", "s"), ("u-3", "final", None)])])
    tags = [d for d in out if d.topic == "skill_tag"]
    assert len(tags) == 2
    assert tags[0].prompt == "Q1 setup part: which skill does it test?"
    assert [t.part_id for t in tags] == ["u-1", "u-3"]


def test_second_test_with_defaults_asks_only_per_question():
    defaults = [
        RuleRecord(id=k, scope="teacher", kind=k, fields=f)
        for k, f in {
            "equivalent_forms": {"accept_decimal_for_fraction": True,
                                 "decimal_tolerance": 0.01, "accept_unsimplified": False},
            "rounding": {"mode": "none", "digits": 0, "penalty_points": 0},
            "units": {"required": True, "missing_penalty": 1, "wrong_penalty": 1},
            "follow_through": {"enabled": True},
            "no_work": {"full_points": True, "points_if_not_full": 0},
            "mc_marks": {"multiple_filled": "zero", "ambiguous": "use_darkest"},
        }.items()
    ]
    qs = [q("a", "Q1", ans="0.5", unit="m", points=3, parts=[("u-p1", "p1", None), ("u-p2", "p2", None)]),
          q("b", "Q2", type="mc", ans="C", parts=[("u-m", "Answer", None)]),
          q("c", "Q3", ans="\\frac{1}{2}", points=4, parts=[("u-c", "Answer", "s")])]
    first = run(qs)
    assert {d.scope for d in first} == {"teacher", "question"}
    second = run(qs, defaults)
    assert {d.scope for d in second} == {"question"}
    assert [d.topic for d in second] == ["skill_tag", "skill_tag", "skill_tag", "points_split"]
