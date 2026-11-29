import sys
import time

import pytest

from gradeapp.mathcheck import sandbox
from gradeapp.mathcheck.compare import readings_agree, standard_form
from gradeapp.mathcheck.parse import MathParseError

SLOW = ["9^{99}^{99}", "9^{9}^{9}^{9}", "(((9^{100})^{100})^{100})^{100}", r"2^{100\cdot100\cdot100\cdot100}"]


@pytest.mark.parametrize("bad", SLOW)
def test_slow_input_stops_and_helper_restarts(bad, monkeypatch):
    # Two calls time out, and the helper restarts between them. With a 1 s limit this takes 2 to
    # 4 s. With a 2 s limit it took 4 to 6 s, too near the old 5 s bound when the machine was busy.
    # Without the limit the work would not end for hours.
    monkeypatch.setenv("MATH_TIMEOUT_S", "1")
    t0 = time.monotonic()
    with pytest.raises(MathParseError):
        standard_form(bad)
    assert readings_agree(bad, bad) is False
    elapsed = time.monotonic() - t0
    assert elapsed < 10, elapsed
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


def _stub(monkeypatch, code):
    sandbox._kill()
    monkeypatch.setattr(sandbox, "_WORKER_CMD", [sys.executable, "-c", code])


def test_cold_start_not_counted_in_call_timeout(monkeypatch):
    # Slow start (2 s before ready) with a 0.5 s per-call limit: the first call still works.
    sandbox._kill()
    monkeypatch.setenv("MATH_TIMEOUT_S", "0.5")
    monkeypatch.setenv("MATH_TEST_START_DELAY_S", "2")
    try:
        assert standard_form(r"\frac{1}{2}\,\text{m}").value == 0.5
        assert standard_form("12 cm").unit == "meter"
    finally:
        sandbox._kill()


def test_real_cold_start_with_short_timeout(monkeypatch):
    sandbox._kill()
    monkeypatch.setenv("MATH_TIMEOUT_S", "0.5")
    try:
        assert standard_form("3 m/s").value == 3
        assert readings_agree(r"\frac{1}{3}", r"\frac{2}{6}") is True
    finally:
        sandbox._kill()


GARBAGE = (
    "import sys\n"
    "print('{\"ready\": true}', flush=True)\n"
    "for line in sys.stdin:\n"
    "    print('not json at all', flush=True)\n"
)


def test_garbage_response_is_dead_helper_then_parse_error(monkeypatch):
    _stub(monkeypatch, GARBAGE)
    try:
        with pytest.raises(MathParseError):
            sandbox.call("standard_form", latex="1")
    finally:
        sandbox._kill()


def test_missing_ok_field_is_garbage(monkeypatch):
    _stub(monkeypatch, GARBAGE.replace("not json at all", '{"x": 1}'))
    try:
        with pytest.raises(MathParseError):
            sandbox.call("standard_form", latex="1")
    finally:
        sandbox._kill()


def test_failed_start_names_exit_code_and_stderr(monkeypatch):
    sandbox._kill()
    monkeypatch.setattr(sandbox, "_WORKER_CMD", [sys.executable, "-m", "gradeapp.no_such_module"])
    with pytest.raises(RuntimeError, match=r"(?s)exit code 1.*No module named"):
        sandbox.call("standard_form", latex="1")


def test_start_with_wrong_first_line_is_runtime_error(monkeypatch):
    _stub(monkeypatch, "print('hello', flush=True)\nimport time; time.sleep(5)\n")
    with pytest.raises(RuntimeError, match="instead of the ready message"):
        sandbox.call("standard_form", latex="1")
