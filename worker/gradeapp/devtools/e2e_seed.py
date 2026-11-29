"""Seed one teacher for the browser tests: python -m gradeapp.devtools.e2e_seed EMAIL OUT_DIR

With a third argument "graded" it also uploads the key, answers the rule questions, scans three
students (two with the same wrong answer, two with the same answer that does not parse) and grades.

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


RULES = {
    "equivalent_forms": {"accept_decimal_for_fraction": True, "decimal_tolerance": 0.01, "accept_unsimplified": False},
    "rounding": {"mode": "decimal_places", "digits": 2, "penalty_points": 1},
    "units": {"required": True, "missing_penalty": 1, "wrong_penalty": 1},
    "follow_through": {"enabled": True},
    "no_work": {"full_points": True, "points_if_not_full": 0},
    "mc_marks": {"multiple_filled": "zero", "ambiguous": "use_darkest"},
}
PARTS = {
    "1": [{"name": "Answer", "points": 1, "kind": "execution"}],
    "2": [{"name": "Distribute the negative", "points": 1, "kind": "reasoning"},
          {"name": "Solve for x", "points": 2, "kind": "execution"}],
    "3": [{"name": "Set up the rate", "points": 1, "kind": "reasoning"},
          {"name": "Multiply the fractions", "points": 1, "kind": "execution"}],
}


def _grade_world(c: TestClient, tid: str, skill_id: str, scans: list[bytes]) -> None:
    """Key ready, rule questions answered, one batch scanned and graded."""
    qids = {r["label"]: r["question_id"] for r in _ok(c.get(f"/api/tests/{tid}/key"), "key")}
    for label, parts in PARTS.items():
        _ok(c.put(f"/api/questions/{qids[label]}/rubric-parts", json=[{**p, "skill_id": skill_id} for p in parts]), "parts")
    for _ in range(5):
        open_ = [x for x in _ok(c.post(f"/api/tests/{tid}/clarifications/generate"), "clarifications") if x["status"] == "open"]
        if not open_:
            break
        for x in open_:
            _ok(c.post(f"/api/clarifications/{x['id']}/answer", json={"scope": "teacher", "fields": RULES[x["topic"]]}), "rule")
    _ok(c.post(f"/api/tests/{tid}/ready"), "ready")
    pdf = synth.make_batch(scans, 5, shuffle=False, deflate=False)
    batch = _ok(c.post(f"/api/tests/{tid}/batches", files={"file": ("s.pdf", pdf, "application/pdf")}), "batch")
    if batch["status"] != "ready":
        raise RuntimeError(f"The batch is '{batch['status']}', not ready")
    graded = _ok(c.post(f"/api/batches/{batch['id']}/grade"), "grade")
    if graded["status"] != "graded":
        raise RuntimeError(f"The batch is '{graded['status']}', not graded")


def _group_reading_checks(test_id: str) -> None:
    """Put the open reading checks of question 3 into one answer group.

    The app gives a reading check no group, so each would be its own card. A browser test needs two
    reading checks in one group (it checks what carries over from one item to the next), and the
    teacher flow cannot make that. Fixture only, written with the owner connection.
    """
    from gradeapp.db.conn import admin_tx

    with admin_tx() as c:
        q = c.execute("select id, teacher_id from questions where test_id = %s and label = '3'", (test_id,)).fetchone()
        gid = c.execute(
            "insert into answer_groups (teacher_id, question_id, standard_form_key, is_correct) "
            "values (%s, %s, 'not-readable||', false) returning id",
            (q["teacher_id"], q["id"]),
        ).fetchone()["id"]
        c.execute("update answers set group_id = %s where question_id = %s and status = 'reading_check'", (gid, q["id"]))
        c.execute("update answer_groups set size = (select count(*) from answers where group_id = %s) where id = %s", (gid, gid))


def main(email: str, out: Path, graded: bool = False) -> dict:
    os.environ.setdefault("READER_MODE", "fake")
    os.environ["TASKS_EAGER"] = "1"
    if graded:  # no random reader errors: the review queue is the same every run
        os.environ["FAKE_ERROR_RATE"] = "0"
    from gradeapp.config import get_settings
    get_settings.cache_clear()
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
    skill = _ok(c.post("/api/skills", json={"name": "Linear equations"}), "skill")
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

    if graded:
        def mine(name: str, letter: str, x: str, q3: str = r"\frac{9}{2}") -> bytes:
            ans = student(letter, x)
            ans[("3", "final")] = FinalAnswer(q3, "cups")
            return synth.scanify(fill(by_student[roster[name]], ans), 20 + NAMES.index(name), deflate=False)

        key_scan = (out / "key.pdf").read_bytes()
        _ok(c.post(f"/api/tests/{tid}/key-scan", files={"file": ("key.pdf", key_scan, "application/pdf")}), "key scan")
        _grade_world(c, tid, skill["id"], [mine(NAMES[0], "B", "x=6"), mine(NAMES[1], "A", "x=0", r"\frac{1}{"),
                                           mine(NAMES[2], "B", "x=0", r"\frac{1}{")])
        _group_reading_checks(tid)
        return {"test_id": tid, "class_id": cls["id"], "email": email, "password": PASSWORD}
    scans = [synth.scanify(fill(by_student[roster[NAMES[0]]], student("B", "x=6")), 11, deflate=False),
             synth.scanify(fill(by_student[roster[NAMES[1]]], student("A", "x=0")), 12, deflate=False),
             synth.scanify(fill(spare, student("B", "x=6")), 13, deflate=False),
             _blank_scan()]  # a page with no QR: it gets a flag
    (out / "students.pdf").write_bytes(synth.make_batch(scans, 5, shuffle=False, deflate=False))
    return {"test_id": tid, "class_id": cls["id"], "email": email, "password": PASSWORD,
            "key_pdf": str(out / "key.pdf"), "students_pdf": str(out / "students.pdf"),
            "unscanned": NAMES[2], "extra_student": NAMES[0]}


if __name__ == "__main__":
    if len(sys.argv) not in (3, 4):
        sys.exit("Usage: python -m gradeapp.devtools.e2e_seed EMAIL OUT_DIR [graded]")
    print(json.dumps(main(sys.argv[1], Path(sys.argv[2]), len(sys.argv) == 4 and sys.argv[3] == "graded")))
