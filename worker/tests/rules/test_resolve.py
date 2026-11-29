from gradeapp.rules.models import RuleRecord
from gradeapp.rules.resolve import resolve, resolve_all

ROUND = {"mode": "decimal_places", "digits": 2, "penalty_points": 1.0}


def rule(id, scope, ref, kind="rounding", fields=ROUND, text=None, active=True):
    return RuleRecord(id=id, scope=scope, scope_ref=ref, kind=kind, fields=fields,
                      text=text, active=active)


def pick(rules):
    return resolve(rules, "rounding", "q1", "t1", "Algebra")


def test_precedence_order():
    rules = [rule("T", "teacher", None), rule("S", "subject", "Algebra"),
             rule("E", "test", "t1"), rule("Q", "question", "q1")]
    assert pick(rules).rule.id == "Q"
    assert pick(rules[:3]).rule.id == "E"
    assert pick(rules[:2]).rule.id == "S"
    assert pick(rules[:1]).rule.id == "T"


def test_other_scope_refs_do_not_apply():
    rules = [rule("Q", "question", "q2"), rule("E", "test", "t9"),
             rule("S", "subject", "Biology")]
    assert pick(rules).rule is None


def test_inactive_ignored():
    rules = [rule("T", "teacher", None), rule("Q", "question", "q1", active=False)]
    assert pick(rules).rule.id == "T"


def test_overrides_default():
    r = pick([rule("T", "teacher", None), rule("Q", "question", "q1")])
    assert r.rule.id == "Q" and r.overrides_default
    assert not pick([rule("Q", "question", "q1")]).overrides_default
    assert not pick([rule("T", "teacher", None)]).overrides_default
    # An inactive default does not count.
    assert not pick([rule("T", "teacher", None, active=False),
                     rule("Q", "question", "q1")]).overrides_default


def test_resolve_all_parses_and_collects_text():
    rules = [
        rule("T", "teacher", None),
        rule("F", "teacher", None, kind="follow_through", fields={"enabled": True}),
        rule("X1", "test", "t1", kind="text", fields=None, text="Sign slip: 1 of 2."),
        rule("X2", "test", "t2", kind="text", fields=None, text="other test"),
        rule("X3", "question", "q1", kind="text", fields=None, text="off", active=False),
    ]
    out = resolve_all(rules, "q1", "t1", "Algebra")
    assert out.rounding.digits == 2
    assert out.follow_through.enabled is True
    assert out.units is None and out.mc_marks is None
    assert out.text_rules == ["Sign slip: 1 of 2."]
