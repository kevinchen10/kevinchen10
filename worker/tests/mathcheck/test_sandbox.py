import time

import pytest

from gradeapp.mathcheck import sandbox
from gradeapp.mathcheck.compare import readings_agree, standard_form
from gradeapp.mathcheck.parse import MathParseError

SLOW = ["9^{99}^{99}", "9^{9}^{9}^{9}", "(((9^{100})^{100})^{100})^{100}", r"2^{100\cdot100\cdot100\cdot100}"]


@pytest.mark.parametrize("bad", SLOW)
def test_slow_input_stops_and_helper_restarts(bad, monkeypatch):
    monkeypatch.setenv("MATH_TIMEOUT_S", "2")
    t0 = time.monotonic()
    with pytest.raises(MathParseError):
        standard_form(bad)
    assert readings_agree(bad, bad) is False
    assert time.monotonic() - t0 < 5
    assert standard_form(r"\frac{2}{4}").value == 0.5  # helper works again


def test_timeout_message_and_restart(monkeypatch):
    monkeypatch.setenv("MATH_TIMEOUT_S", "0.001")
    with pytest.raises(MathParseError, match="too complex"):
        sandbox.call("standard_form", latex="(x+1)^8")  # cannot finish in 1 ms
    monkeypatch.setenv("MATH_TIMEOUT_S", "3")
    assert standard_form("12").value == 12


def test_helper_death_restarts_once():
    standard_form("1")
    sandbox._proc.kill()
    sandbox._proc.wait()
    assert standard_form("2").value == 2


def test_parse_error_passes_through():
    with pytest.raises(MathParseError):
        standard_form(r"\frac{1}{")
