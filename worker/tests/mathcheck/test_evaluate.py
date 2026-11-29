from gradeapp.mathcheck.compare import standard_form as sf
from gradeapp.mathcheck.evaluate import Penalty, evaluate
from gradeapp.rules import models as m


def EquivalentForms(decimal_ok, tol, unsimplified_ok):  # noqa: N802
    return m.EquivalentForms(
        accept_decimal_for_fraction=decimal_ok, decimal_tolerance=tol, accept_unsimplified=unsimplified_ok
    )


def Rounding(mode, digits, penalty):  # noqa: N802
    return m.Rounding(mode=mode, digits=digits, penalty_points=penalty)


def Units(required, missing, wrong):  # noqa: N802
    return m.Units(required=required, missing_penalty=missing, wrong_penalty=wrong)


LOOSE = EquivalentForms(True, 0.001, True)


def test_decimal_accepted_for_fraction_within_tolerance():
    ev = evaluate(sf("0.333"), sf(r"\frac{1}{3}"), EquivalentForms(True, 0.001, True), None, None)
    assert ev.correct and ev.penalties == []


def test_decimal_rejected_outside_tolerance():
    assert not evaluate(sf("0.33"), sf(r"\frac{1}{3}"), EquivalentForms(True, 0.001, True), None, None).correct


def test_decimal_rejected_when_rule_off():
    assert not evaluate(sf("0.333"), sf(r"\frac{1}{3}"), EquivalentForms(False, 0.001, True), None, None).correct
    # even an exact decimal is not allowed when the rule is off
    assert not evaluate(sf("0.5"), sf(r"\frac{1}{2}"), EquivalentForms(False, 0.001, True), None, None).correct


def test_unsimplified_fraction_rejected_when_rule_off():
    ev = evaluate(sf(r"\frac{2}{6}"), sf(r"\frac{1}{3}"), EquivalentForms(False, 0, False), None, None)
    assert ev.correct is False


def test_unsimplified_fraction_accepted_when_rule_on():
    assert evaluate(sf(r"\frac{2}{6}"), sf(r"\frac{1}{3}"), EquivalentForms(False, 0, True), None, None).correct


def test_simplified_fraction_correct_when_unsimplified_off():
    assert evaluate(sf(r"\frac{1}{3}"), sf(r"\frac{2}{6}"), EquivalentForms(False, 0, False), None, None).correct


def test_wrong_value():
    assert not evaluate(sf("5"), sf("6"), LOOSE, None, None).correct


def test_rules_none_is_strict():
    assert evaluate(sf(r"\frac{1}{3}"), sf(r"\frac{1}{3}"), None, None, None).correct
    assert not evaluate(sf(r"\frac{2}{6}"), sf(r"\frac{1}{3}"), None, None, None).correct
    assert not evaluate(sf("0.5"), sf(r"\frac{1}{2}"), None, None, None).correct
    assert not evaluate(sf("0.333"), sf(r"\frac{1}{3}"), None, None, None).correct
    assert evaluate(sf("0.5"), sf("0.5"), None, None, None).correct
    assert evaluate(sf("x^2+2x+1"), sf("(x+1)^2"), None, None, None).correct
    assert not evaluate(sf("12"), sf("12 m"), None, None, None).correct  # unit needed
    assert not evaluate(sf("12 kg"), sf("12 m"), None, None, None).correct
    assert not evaluate(sf("12 m"), sf("12"), None, None, None).correct
    ev = evaluate(sf("12 m"), sf("12 m"), None, None, None)
    assert ev.correct and ev.penalties == []


def test_rounding_penalty_wrong_decimal_places():
    ev = evaluate(sf("3.1416"), sf("3.14"), None, Rounding("decimal_places", 2, 0.5), None)
    assert ev.correct is True and ev.penalties == [Penalty("rounding", 0.5)]


def test_rounding_no_penalty_when_right():
    ev = evaluate(sf("3.14"), sf("3.14"), None, Rounding("decimal_places", 2, 0.5), None)
    assert ev.correct and ev.penalties == []


def test_rounding_wrong_value_still_wrong():
    assert not evaluate(sf("3.2"), sf("3.14"), None, Rounding("decimal_places", 2, 0.5), None).correct
    assert not evaluate(sf("3.1"), sf("3.14"), None, Rounding("decimal_places", 2, 0.5), None).correct


def test_rounding_sig_figs():
    r = Rounding("sig_figs", 3, 1.0)
    ev = evaluate(sf("3.14159"), sf("3.14"), None, r, None)
    assert ev.correct and ev.penalties == [Penalty("rounding", 1.0)]
    assert evaluate(sf("3.14"), sf("3.14"), None, r, None).penalties == []
    assert not evaluate(sf("3.15"), sf("3.14"), None, r, None).correct


def test_rounding_none_mode_no_penalty_but_exact_only():
    r = Rounding("none", 0, 0.5)
    assert not evaluate(sf("3.1416"), sf("3.14"), None, r, None).correct
    assert evaluate(sf("3.140"), sf("3.14"), None, r, None).penalties == []


def test_units_missing_penalty():
    ev = evaluate(sf("12"), sf(r"12\,\text{m/s}"), None, None, Units(True, 1, 1))
    assert ev.correct is True and ev.penalties == [Penalty("units", 1)]


def test_units_missing_uses_written_scale():
    ev = evaluate(sf("1200"), sf("1200 cm"), None, None, Units(True, 1, 1))
    assert ev.correct and ev.penalties == [Penalty("units", 1)]


def test_units_converted_equal():
    ev = evaluate(sf("1200 cm"), sf("12 m"), None, None, Units(True, 1, 1))
    assert ev.correct is True and ev.penalties == []


def test_wrong_unit_dimension_penalty():
    ev = evaluate(sf("12 kg"), sf("12 m"), None, None, Units(True, 1, 2))
    assert ev.correct is True and ev.penalties == [Penalty("units", 2)]


def test_wrong_number_with_unit_is_wrong():
    assert not evaluate(sf("13 kg"), sf("12 m"), None, None, Units(True, 1, 1)).correct
    assert not evaluate(sf("11 m"), sf("12 m"), None, None, Units(True, 1, 1)).correct


def test_units_not_required_no_penalty():
    u = Units(False, 1, 1)
    assert evaluate(sf("12"), sf("12 m"), None, None, u).penalties == []
    assert evaluate(sf("12 kg"), sf("12 m"), None, None, u) == evaluate(sf("12"), sf("12 m"), None, None, u)
    assert evaluate(sf("1200 cm"), sf("12 m"), None, None, u).correct


def test_unknown_unit_equals_itself_only():
    u = Units(True, 1, 1)
    assert evaluate(sf(r"3\,\text{apples}"), sf(r"3\,\text{apples}"), None, None, u).penalties == []
    ev = evaluate(sf(r"3\,\text{pears}"), sf(r"3\,\text{apples}"), None, None, u)
    assert ev.penalties == [Penalty("units", 1)]


def test_units_and_rounding_together():
    ev = evaluate(sf("3.1416"), sf("3.14 m"), None, Rounding("decimal_places", 2, 0.5), Units(True, 1, 1))
    assert ev.correct and ev.penalties == [Penalty("units", 1), Penalty("rounding", 0.5)]


def test_temperature_offset_unit_not_converted():
    ev = evaluate(sf(r"25^\circ C"), sf(r"25^\circ C"), None, None, Units(True, 1, 1))
    assert ev.correct and ev.penalties == []
    assert not evaluate(sf(r"25^\circ C"), sf(r"25^\circ F"), None, None, None).correct


def test_units_wrong_dimension_brief_case():
    ev = evaluate(sf("12 kg"), sf("12 m"), None, None, Units(True, 1, 1))
    assert ev.correct is True and ev.penalties == [Penalty("units", 1)]


def test_slash_fraction_simplified_accepted():
    strict = EquivalentForms(False, 0, False)
    assert evaluate(sf("1/2"), sf(r"\frac{1}{2}"), strict, None, None).correct
    assert not evaluate(sf("2/4"), sf(r"\frac{1}{2}"), strict, None, None).correct


def test_mixed_number_equals_improper():
    assert evaluate(sf(r"2\frac{1}{2}"), sf(r"\frac{5}{2}"), None, None, None).correct


def test_huge_values_do_not_raise():
    r = Rounding("decimal_places", 2, 0.5)
    for a in ["10^{30}", "99^{99}", "12345678901234"]:
        ev = evaluate(sf(a), sf("3.14"), None, r, None)
        assert ev.correct is False
        evaluate(sf(a), sf(a), None, r, None)
        evaluate(sf(a), sf("3.14"), None, Rounding("sig_figs", 3, 1), None)
    from gradeapp.mathcheck.evaluate import _round_to
    assert _round_to(float("inf"), r) is None and _round_to(float("nan"), r) is None
    assert _round_to(1e30, r) is None
