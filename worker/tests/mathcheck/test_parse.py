import time

import pytest
import sympy

from gradeapp.mathcheck.compare import standard_form
from gradeapp.mathcheck.parse import (
    MathParseError,
    has_decimal,
    is_simplified_form,
    parse_math,
    split_unit,
    written_digits,
)

x = sympy.Symbol("x")


@pytest.mark.parametrize("src,expected", [
    (r"12\,\text{m/s}", ("12", "m/s")),
    (r"12 \mathrm{m}/\mathrm{s}", ("12", "m/s")),
    (r"5\mathrm{kg}", ("5", "kg")),
    (r"3\,\text{cm}^2", ("3", "cm^2")),
    (r"3\,\text{cm}^{2}", ("3", "cm^2")),
    (r"25^\circ C", ("25", "degC")),
    (r"25^{\circ}\text{F}", ("25", "degF")),
    (r"12 m", ("12", "m")),
    (r"12\,m/s", ("12", "m/s")),
    (r"\frac{1}{2}\,\text{kg}", (r"\frac{1}{2}", "kg")),
    (r"12", ("12", None)),
    (r"2x", ("2x", None)),
    (r"3 x", ("3 x", None)),
    (r"x^2+2x+1", ("x^2+2x+1", None)),
])
def test_split_unit(src, expected):
    assert split_unit(src) == expected


def test_parse_basic():
    assert parse_math(r"\frac{1}{3}") == sympy.Rational(1, 3)
    assert parse_math(r"\dfrac{1}{3}") == sympy.Rational(1, 3)
    assert parse_math(r"3\cdot 4") == 12
    assert parse_math(r"3\times 4") == 12
    assert parse_math(r"3{,}5") == sympy.Float("3.5")
    assert parse_math("x^2+2x+1") == x**2 + 2 * x + 1
    assert parse_math("x = 5") == 5
    assert parse_math(r"2\pi") == 2 * sympy.pi


@pytest.mark.parametrize("bad", [r"\frac{1}{", "", "   ", r"\unknown{", "x ="])
def test_parse_errors(bad):
    with pytest.raises(MathParseError):
        parse_math(bad)


@pytest.mark.parametrize("src,simple", [
    (r"\frac{1}{2}", True), (r"\frac{2}{4}", False), (r"\frac{3}{6}", False),
    (r"\frac{4}{2}", False), (r"x^2+2x+1", True), ((r"(x+1)^2"), True),
    ("2+3", False), (r"3\cdot 4", False), ("0.5", True), ("12", True),
    (r"\sqrt{8}", False), (r"\sqrt{2}", True), (r"\sqrt{4}", False),
    (r"\frac{1}{2}+\frac{1}{3}", False), (r"3\times 10^{5}", True),
    (r"\frac{\sqrt{2}}{2}", True), (r"\frac{x}{2}", True), ("2x+3", True),
    (r"\frac{1}{3}\,\text{m}", True),
    ("1/2", True), ("2/4", False), ("4/2", False), ("0.5/2", False), (r"2\frac{1}{2}", True),
])
def test_is_simplified(src, simple):
    assert is_simplified_form(split_unit(src)[0]) is simple


@pytest.mark.parametrize("src,dec", [
    ("3.14", True), ("3{,}14", True), (r"\frac{1}{3}", False), ("12", False), (".5", True),
])
def test_has_decimal(src, dec):
    assert has_decimal(src) is dec


@pytest.mark.parametrize("src,decimals,sig", [
    ("3.10", 2, 3), ("3.1416", 4, 5), ("0.0025", 4, 2), ("12", 0, 2), ("1200", 0, 2),
    ("100.", 0, 3), ("-2.50", 2, 3), (r"3.2\times 10^{5}", 0, 2), ("0", 0, 1),
    (r"\frac{1}{3}", None, None), ("x+1", None, None),
])
def test_written_digits(src, decimals, sig):
    assert written_digits(src) == (decimals, sig)


def test_standard_form_fields():
    sf = standard_form(r"\frac{2}{4}")
    assert (sf.is_simplified, sf.is_decimal, sf.value) == (False, False, 0.5)
    assert sf.key == standard_form(r"\frac{1}{2}").key
    sf = standard_form("3.10")
    assert (sf.decimals, sf.sig_figs, sf.is_decimal, sf.is_simplified) == (2, 3, True, True)
    assert standard_form("0.5").key == standard_form(r"\frac{1}{2}").key
    assert standard_form(r"x^2+2x+1").key == standard_form(r"(x+1)^2").key
    assert standard_form("x+1").value is None


def test_standard_form_units():
    a, b = standard_form("1200 \\text{ cm}"), standard_form("12\\,\\text{m}")
    assert a.key == b.key and a.unit == b.unit == "meter"
    assert a.raw_key != b.raw_key
    assert standard_form(r"12\,\text{m/s}").unit == "meter / second"
    assert standard_form("12").unit is None
    weird = standard_form(r"3\,\text{apples}")
    assert weird.unit == "?apples"
    assert standard_form(r"3\,\text{apples}").unit == weird.unit != standard_form(r"3\,\text{pears}").unit
    assert standard_form(r"25^\circ C").unit is not None
    assert standard_form(r"25^\circ C").key == standard_form("25").key


def test_standard_form_parse_error():
    with pytest.raises(MathParseError):
        standard_form(r"\frac{1}{")


@pytest.mark.parametrize("bad", [
    "10^{10^{10}}", "9^{99}^{99}", "9^{9}^{9}^{9}", "x^2^2", r"(((9^{100})^{100})^{100})^{100}", r"2^{100\cdot100\cdot100\cdot100}", r"(9^{100})^{100}", r"{9^{100}}^{100}", "20!", r"\binom{5}{2}", r"2^{\frac{1}{1000}}", r"2^{100+100}", "2^{1000000}", "2^{101}", "123456789012345678", "2^{-101}",
    r"\frac{1}{0}", r"\infty", r"\sqrt{-1}", r"\frac{1}{0}+x",
])
def test_dangerous_or_non_finite_input_rejected_fast(bad, monkeypatch):
    from gradeapp.mathcheck.compare import readings_agree

    monkeypatch.setenv("MATH_TIMEOUT_S", "1")
    t0 = time.monotonic()
    with pytest.raises(MathParseError):
        standard_form(bad)
    assert time.monotonic() - t0 < 5
    assert readings_agree(bad, bad) is False


def test_reasonable_powers_still_parse():
    assert parse_math("2^{90}") == 2**90
    assert parse_math("10^{-3}") == sympy.Rational(1, 1000)
    assert standard_form("999999999999999").value == 999999999999999


def test_mixed_number():
    assert parse_math(r"2\frac{1}{2}") == sympy.Rational(5, 2)
    assert parse_math(r"-2\frac{1}{2}") == sympy.Rational(-5, 2)
    assert standard_form(r"2\frac{1}{2}").key == standard_form(r"\frac{5}{2}").key


@pytest.mark.parametrize("ok", ["x^{2}", "2^{-3}", r"x^{\frac{1}{2}}", "e^{2x}", "(x+1)^2", "x^{n+1}", "x^2+y^2+z^2"])
def test_ordinary_powers_parse(ok):
    parse_math(ok)


def test_mixed_number_with_variable():
    assert parse_math(r"2\frac{1}{2}x") == 5 * x / 2


def test_big_result_rejected():
    with pytest.raises(MathParseError):
        parse_math("9^{20}\\cdot 9^{20}")


def test_shape_rules_allow_ordinary_answers():
    n = sympy.Symbol("n")
    assert parse_math("(x^2)^3") == x**6
    assert parse_math("(2x^2)^3") == 8 * x**6
    assert parse_math("(x^2+1)^2") == (x**2 + 1) ** 2
    assert parse_math("{2^3}^2") == 64
    assert parse_math("2^{2n+1}") == 2 ** (2 * n + 1)
    assert parse_math("x^2+x^3+x^4+x^5") == x**2 + x**3 + x**4 + x**5


def test_chained_power_without_braces_rejected():
    for bad in ["x^{2}^{2}", "2^3^2"]:
        with pytest.raises(MathParseError):
            parse_math(bad)


def test_standard_form_answers_in_helper():
    assert standard_form("(x^2)^3").key == standard_form("x^6").key
    assert standard_form("2^{2n+1}").value is None
