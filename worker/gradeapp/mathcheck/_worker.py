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
    from gradeapp.mathcheck.parse import MathParseError, parse_math

    try:  # warm up: the first parse builds the grammar
        parse_math("1+1")
    except MathParseError:
        pass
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
