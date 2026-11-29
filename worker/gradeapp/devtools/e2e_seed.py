"""Seed one teacher for the browser tests: python -m gradeapp.devtools.e2e_seed EMAIL OUT_DIR

Everything goes through the public API with a TestClient. It signs up, makes a class with a
roster, uploads a question PDF, saves the layout and prints. Then it writes two scan PDFs to
OUT_DIR (the key scan and one student batch) and prints one JSON line. The browser test
does the rest. Fake readers only. Dev use only.
"""
from __future__ import annotations

import json
import os
import sys
from pathlib import Path

import pymupdf
from fastapi.testclient import TestClient

from gradeapp.devtools import synth
from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer
from gradeapp.printing.layout import BoxSpec, safe_area

PASSWORD = "a-long-password"
PAGE = (612, 792)
NAMES = ["Ada Sample", "Ben Sample", "Cy Sample"]


def _ok(r, what: str):
    if r.status_code != 200:
        raise RuntimeError(f"Seed step failed ({what}): HTTP {r.status_code} {r.text[:300]}")
    return r.json()


def _question_pdf() -> bytes:
    doc = pymupdf.open()
    page = doc.new_page(width=PAGE[0], height=PAGE[1])
    x0, y0, _, _ = safe_area(*PAGE)
    page.insert_text((x0, y0 - 6), "Quiz one", fontsize=9)
    out = doc.tobytes()
    doc.close()
    return out


def _layout() -> dict:
    x0, y0, _, _ = safe_area(*PAGE)

    def box(kind, dy, w, h):
        return {"page": 1, "kind": kind, "rect": [x0, y0 + dy, x0 + w, y0 + dy + h], "choices": 4}

    return {"questions": [
        {"label": "1", "type": "mc", "points": 1, "boxes": [box("mc", 36, 150, 30)]},
        {"label": "2", "type": "computational", "points": 3,
         "boxes": [box("final", 158, 200, 60), box("work", 226, 250, 80)]},
        {"label": "3", "type": "computational", "points": 2,
         "boxes": [box("final", 336, 200, 60), box("work", 404, 250, 80)]},
    ]}


def _blank_scan() -> bytes:
    doc = pymupdf.open()
    doc.new_page(width=PAGE[0], height=PAGE[1])
    pdf = doc.tobytes()
    doc.close()
    return synth.scanify(pdf, 77, deflate=False)


def main(email: str, out: Path) -> dict:
    os.environ.setdefault("READER_MODE", "fake")
    os.environ["TASKS_EAGER"] = "1"
    from gradeapp.api.app import create_app
    from gradeapp.db.conn import teacher_tx
    from gradeapp.storage import get_store

    out.mkdir(parents=True, exist_ok=True)
    c = TestClient(create_app())
    me = _ok(c.post("/api/auth/signup", json={"email": email, "password": PASSWORD, "display_name": "Seed"}), "sign up")
    cls = _ok(c.post("/api/classes", json={"name": "Algebra 1", "subject": "math"}), "class")
    csv = "name\n" + "\n".join(NAMES) + "\n"
    _ok(c.post(f"/api/classes/{cls['id']}/roster", files={"file": ("r.csv", csv.encode(), "text/csv")}), "roster")
    roster = {r["name"]: r["student_code"] for r in _ok(c.get(f"/api/classes/{cls['id']}/roster"), "roster list")}
    _ok(c.post("/api/skills", json={"name": "Linear equations"}), "skill")
    t = _ok(c.post(f"/api/classes/{cls['id']}/tests", data={"title": "Quiz one"},
                   files={"file": ("q.pdf", _question_pdf(), "application/pdf")}), "test")
    tid = t["id"]
    _ok(c.put(f"/api/tests/{tid}/layout", json=_layout()), "layout")
    _ok(c.post(f"/api/tests/{tid}/print", json={"extra_copies": 1}), "print")

    with teacher_tx(me["id"]) as conn:  # read only; row-level security applies
        rows = conn.execute(
            "select b.id, b.page, b.box_type, b.x0, b.y0, b.x1, b.y1, b.choice_count, q.label "
            "from template_boxes b join questions q on q.id = b.question_id where b.test_id = %s", (tid,)).fetchall()
        copies = conn.execute("select copy_code, student_code, is_key from copies where test_id = %s", (tid,)).fetchall()
    boxes = {(r["label"], r["box_type"]): BoxSpec(str(r["id"]), r["page"], r["box_type"],
                                                 (r["x0"], r["y0"], r["x1"], r["y1"]), r["choice_count"], r["label"])
             for r in rows}
    by_student = {x["student_code"]: x["copy_code"] for x in copies if x["student_code"]}
    key_code = next(x["copy_code"] for x in copies if x["is_key"])
    spare = next(x["copy_code"] for x in copies if not x["is_key"] and not x["student_code"])
    store = get_store()

    def fill(code: str, answers: dict) -> bytes:
        pdf = store.get(f"tests/{tid}/copies/{code}.pdf")
        return synth.fill_copy(pdf, list(boxes.values()), {boxes[k].id: v for k, v in answers.items()})

    key = {("1", "mc"): McAnswer("B"),
           ("2", "final"): FinalAnswer("x=6"), ("2", "work"): WorkAnswer(["5-x+3=2", "-x=-6"]),
           ("3", "final"): FinalAnswer(r"\frac{9}{2}", "cups"), ("3", "work"): WorkAnswer([r"6\cdot\frac{3}{4}"])}
    (out / "key.pdf").write_bytes(synth.scanify(fill(key_code, key), 9, deflate=False))

    def student(letter: str, x: str) -> dict:
        return {("1", "mc"): McAnswer(letter), ("2", "final"): FinalAnswer(x), ("2", "work"): WorkAnswer(["5-x+3=2"]),
                ("3", "final"): FinalAnswer(r"\frac{9}{2}", "cups"), ("3", "work"): WorkAnswer([r"6\cdot\frac{3}{4}"])}

    scans = [synth.scanify(fill(by_student[roster[NAMES[0]]], student("B", "x=6")), 11, deflate=False),
             synth.scanify(fill(by_student[roster[NAMES[1]]], student("A", "x=0")), 12, deflate=False),
             synth.scanify(fill(spare, student("B", "x=6")), 13, deflate=False),
             _blank_scan()]  # a page with no QR: it gets a flag
    (out / "students.pdf").write_bytes(synth.make_batch(scans, 5, shuffle=False, deflate=False))
    return {"test_id": tid, "class_id": cls["id"], "email": email, "password": PASSWORD,
            "key_pdf": str(out / "key.pdf"), "students_pdf": str(out / "students.pdf"),
            "unscanned": NAMES[2], "extra_student": NAMES[0]}


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit("Usage: python -m gradeapp.devtools.e2e_seed EMAIL OUT_DIR")
    print(json.dumps(main(sys.argv[1], Path(sys.argv[2]))))
