"""Helper process: runs the SymPy work. One JSON request per line in, one JSON line out.

Started by `gradeapp.mathcheck.sandbox`. The parent kills it when a call takes too long.
"""
from __future__ import annotations

import dataclasses
import json
import sys


def _handle(req: dict) -> dict:
    from gradeapp.mathcheck import compare

    if req["op"] == "standard_form":
        return dataclasses.asdict(compare.standard_form_local(req["latex"]))
    if req["op"] == "agree":
        return {"agree": compare.readings_agree_local(req["a"], req["b"])}
    raise ValueError(f"unknown op {req['op']!r}")


def main() -> None:
    import os
    import time

    from gradeapp.mathcheck import compare
    from gradeapp.mathcheck.parse import MathParseError

    # Warm up before "ready" so the first real request does not pay for imports, the
    # grammar and the Pint registry. The parent waits for this with its own timeout.
    compare.standard_form_local("1 m")
    compare.readings_agree_local("1", "1")
    delay = os.environ.get("MATH_TEST_START_DELAY_S")  # test hook: simulate a slow start
    if delay:
        time.sleep(float(delay))
    out = sys.stdout
    out.write(json.dumps({"ready": True}) + "\n")
    out.flush()
    for line in sys.stdin:
        try:
            resp = {"ok": True, "result": _handle(json.loads(line))}
        except MathParseError as exc:
            resp = {"ok": False, "error": str(exc)}
        except Exception as exc:  # any SymPy failure is "cannot check"
            resp = {"ok": False, "error": f"cannot evaluate: {type(exc).__name__}"}
        out.write(json.dumps(resp) + "\n")
        out.flush()


if __name__ == "__main__":
    main()
