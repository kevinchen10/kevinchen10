"""Run SymPy work in a helper process with a hard time limit.

Some inputs make SymPy run for a very long time. A thread cannot be stopped, so the work
runs in a separate process that we kill when it is too slow. We use `subprocess` and not
`multiprocessing`: Celery workers are daemonic and cannot start multiprocessing children.
"""
from __future__ import annotations

import atexit
import collections
import json
import os
import select
import subprocess
import sys
import threading
import time

from gradeapp.mathcheck.parse import MathParseError

TOO_COMPLEX = "Answer is too complex to check automatically"
_WORKER_CMD = [sys.executable, "-m", "gradeapp.mathcheck._worker"]

_lock = threading.Lock()
_proc: subprocess.Popen | None = None
_buf = b""
_stderr: collections.deque[str] = collections.deque(maxlen=20)  # last helper stderr lines


def _startup_timeout_s() -> float:
    try:
        return float(os.environ.get("MATH_STARTUP_TIMEOUT_S", "30"))
    except ValueError:
        return 30.0


def _drain_stderr(stream) -> None:
    """Keep the last stderr lines of the helper; reading never blocks the caller."""
    try:
        for raw in stream:
            _stderr.append(raw.decode(errors="replace").rstrip())
    except Exception:
        pass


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
        for f in (proc.stdin, proc.stdout, proc.stderr):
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
    """Start the helper and wait for its ready line (own, longer timeout than a call)."""
    global _proc, _buf
    _kill()
    _stderr.clear()
    proc = subprocess.Popen(
        _WORKER_CMD,
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        bufsize=0,
    )
    _proc = proc
    reader = threading.Thread(target=_drain_stderr, args=(proc.stderr,), daemon=True)
    reader.start()
    line = _read_line(proc, _startup_timeout_s())
    problem = None
    if line is None:
        problem = f"did not become ready within {_startup_timeout_s():g} s"
    elif not line:
        problem = "exited before it was ready"
    else:
        try:
            if json.loads(line) != {"ready": True}:
                problem = f"sent {line[:100]!r} instead of the ready message"
        except ValueError:
            problem = f"sent {line[:100]!r} instead of the ready message"
    if problem:
        code = proc.poll()
        if code is None and line is not None:
            try:
                code = proc.wait(timeout=1)
            except Exception:
                pass
        _kill()
        reader.join(timeout=1)
        tail = "\n".join(_stderr) or "(no stderr)"
        raise RuntimeError(f"Math helper {problem} (exit code {code}). Last stderr:\n{tail}")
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
    try:
        resp = json.loads(line)
        resp["ok"]
    except (ValueError, KeyError, TypeError):  # garbage: treat the helper as dead
        _kill()
        return None
    return resp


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
