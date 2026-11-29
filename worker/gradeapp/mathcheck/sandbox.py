"""Run SymPy work in a helper process with a hard time limit.

Some inputs make SymPy run for a very long time. A thread cannot be stopped, so the work
runs in a separate process that we kill when it is too slow. We use `subprocess` and not
`multiprocessing`: Celery workers are daemonic and cannot start multiprocessing children.
"""
from __future__ import annotations

import atexit
import json
import os
import select
import subprocess
import sys
import threading
import time

from gradeapp.mathcheck.parse import MathParseError

TOO_COMPLEX = "Answer is too complex to check automatically"
_START_TIMEOUT_S = 60.0

_lock = threading.Lock()
_proc: subprocess.Popen | None = None
_buf = b""


def _timeout_s() -> float:
    try:
        return float(os.environ.get("MATH_TIMEOUT_S", "3.0"))
    except ValueError:
        return 3.0


def _kill() -> None:
    global _proc, _buf
    proc, _proc, _buf = _proc, None, b""
    if proc is not None:
        try:
            proc.kill()
        except OSError:
            pass
        try:
            proc.wait(timeout=5)
        except Exception:
            pass
        for f in (proc.stdin, proc.stdout):
            try:
                f.close()
            except Exception:
                pass


atexit.register(_kill)


def _read_line(proc: subprocess.Popen, timeout: float) -> bytes | None:
    """Read one line from the helper. Return None on timeout, b"" if it closed."""
    global _buf
    deadline = time.monotonic() + timeout
    fd = proc.stdout.fileno()
    while b"\n" not in _buf:
        left = deadline - time.monotonic()
        if left <= 0:
            return None
        ready, _, _ = select.select([fd], [], [], left)
        if not ready:
            return None
        chunk = os.read(fd, 65536)
        if not chunk:
            return b""
        _buf += chunk
    line, _, _buf = _buf.partition(b"\n")
    return line


def _start() -> subprocess.Popen:
    global _proc, _buf
    _kill()
    proc = subprocess.Popen(
        [sys.executable, "-m", "gradeapp.mathcheck._worker"],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        bufsize=0,
    )
    _proc = proc
    line = _read_line(proc, _START_TIMEOUT_S)
    if not line:
        _kill()
        raise MathParseError(TOO_COMPLEX)
    return proc


def _ask(req: dict) -> dict | None:
    """Send one request. Return the response, or None when the helper died."""
    proc = _proc if _proc is not None and _proc.poll() is None else _start()
    try:
        proc.stdin.write((json.dumps(req) + "\n").encode())
    except OSError:
        _kill()
        return None
    line = _read_line(proc, _timeout_s())
    if line is None:  # too slow
        _kill()
        raise MathParseError(TOO_COMPLEX)
    if not line:  # helper died
        _kill()
        return None
    return json.loads(line)


def call(op: str, **kwargs) -> dict:
    """Run one op in the helper. Raise MathParseError on a parse error or a timeout."""
    req = {"op": op, **kwargs}
    with _lock:
        resp = _ask(req)
        if resp is None:  # restart once
            resp = _ask(req)
        if resp is None:
            raise MathParseError(TOO_COMPLEX)
    if not resp["ok"]:
        raise MathParseError(resp["error"])
    return resp["result"]
