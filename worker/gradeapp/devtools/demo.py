"""Seed a demo class: python -m gradeapp.devtools.demo  (or `make demo`).

Everything goes through the public API with a TestClient, so audit rows, gate counts and row-level
security are the same as in real use. The only direct database access is read-only (box and copy
lookup) and the clean-up of an earlier demo. Fake readers only. Dev use only.
"""
from __future__ import annotations

import os
import random
import sys
from dataclasses import dataclass
from typing import Callable
from uuid import UUID

import pymupdf
from fastapi.testclient import TestClient

from gradeapp.api.app import create_app
from gradeapp.config import get_settings
from gradeapp.db.conn import admin_tx, teacher_tx
from gradeapp.devtools import demo_data as data
from gradeapp.devtools import synth
from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer
from gradeapp.printing.layout import BoxSpec, safe_area
from gradeapp.storage import get_store

EMAIL = "demo@example.com"
PASSWORD = "demo-password"
BATCH_SIZE = 8  # students in one scan upload
PAGE = (612, 792)

# What the teacher answers when the app asks about rules. They hold for every test of the teacher.
RULES = {
    "equivalent_forms": {"accept_decimal_for_fraction": True, "decimal_tolerance": 0.01, "accept_unsimplified": False},
    "rounding": {"mode": "decimal_places", "digits": 2, "penalty_points": 1},
    "units": {"required": True, "missing_penalty": 1, "wrong_penalty": 1},
    "follow_through": {"enabled": True},
    "no_work": {"full_points": True, "points_if_not_full": 0},
    "mc_marks": {"multiple_filled": "zero", "ambiguous": "use_darkest"},
}


@dataclass(frozen=True)
class DemoInfo:
    teacher_email: str
    password: str
    class_id: UUID
    test_ids: list[UUID]


def _ok(r, what: str):
    if r.status_code != 200:
        raise RuntimeError(f"Demo step failed ({what}): HTTP {r.status_code} {r.text[:300]}")
    return r.json()


def _reset(email: str) -> None:
    """Remove an earlier demo teacher, with all rows (cascade) and stored files."""
    store = get_store()
    with admin_tx() as c:
        row = c.execute("select id from teachers where email = %s", (email,)).fetchone()
        if row is None:
            return
        for t in c.execute("select id from tests where teacher_id = %s", (row["id"],)).fetchall():
            for key in store.list(f"tests/{t['id']}"):
                store.delete(key)
        c.execute("delete from teachers where id = %s", (row["id"],))


# ---- the question paper and its layout ----------------------------------------------------------

_MC_DY = {0: 36, 1: 96, 4: 520, 5: 580}   # question position -> offset of a multiple-choice box
_COMP_DY = {2: 158, 3: 336}                 # question position -> offset of the final box


def _boxes_of(position: int, q: data.Q) -> list[tuple[int, str, float, float, float]]:
    """(page, kind, dy, width, height) of the boxes of one question. All questions fit on one page."""
    if q.type == "mc":
        return [(1, "mc", _MC_DY[position], 150, 30)]
    dy = _COMP_DY[position]
    return [(1, "final", dy, 200, 60), (1, "work", dy + 68, 250, 80)]


def _layout(test: data.T) -> dict:
    x0, y0, _, _ = safe_area(*PAGE)
    out = []
    for pos, q in enumerate(test.questions):
        boxes = [{"page": pg, "kind": kind, "rect": [x0, y0 + dy, x0 + w, y0 + dy + h], "choices": 4}
                 for pg, kind, dy, w, h in _boxes_of(pos, q)]
        out.append({"label": q.label, "type": q.type, "points": q.points, "boxes": boxes})
    return {"questions": out}


def _question_pdf(test: data.T) -> bytes:
    x0, y0, x1, _ = safe_area(*PAGE)
    doc = pymupdf.open()
    doc.new_page(width=PAGE[0], height=PAGE[1])
    page = doc[0]
    page.insert_text((x0, y0 - 6), f"{data.CLASS_NAME}   {test.title}", fontsize=9)
    for pos, q in enumerate(test.questions):
        dy = _boxes_of(pos, q)[0][2]
        rect = pymupdf.Rect(x0, y0 + dy - 28, x1, y0 + dy - 4)
        page.insert_textbox(rect, f"{q.label}. {q.text}", fontsize=11)
        if q.type == "computational":
            work = _boxes_of(pos, q)[1]
            page.insert_text((x0 + 260, y0 + work[2] + 12), "Show your work.", fontsize=8)
    out = doc.tobytes()
    doc.close()
    return out


# ---- one test, from upload to ready -------------------------------------------------------------

class _Demo:
    def __init__(self, say: Callable[[str], None], email: str = EMAIL):
        self.say = say
        self.email = email
        self.client = TestClient(create_app())
        self.class_id: UUID
        self.teacher_id: UUID
        self.roster: list[str] = []          # student codes, in the order of data.NAMES
        self.skills: dict[str, str] = {}
        self.test_ids: list[str] = []
        self.qids: list[dict[str, str]] = []  # per test: question label -> id
        self.rng = random.Random(data.SEED)
        self.chance, self.sign_group, self.absent = data.plan_class(self.rng)

    # -- class
    def make_class(self) -> None:
        c = self.client
        me = _ok(c.post("/api/auth/signup", json={"email": self.email, "password": PASSWORD, "display_name": "Demo Teacher"}), "sign up")
        self.teacher_id = UUID(me["id"])
        cls = _ok(c.post("/api/classes", json={"name": data.CLASS_NAME, "subject": data.SUBJECT}), "class")
        self.class_id = UUID(cls["id"])
        _ok(c.patch(f"/api/classes/{self.class_id}",
                    json={"meets_target_pct": data.TARGET_PCT, "developing_band_pct": data.BAND_PCT}), "class target")
        csv = "name\n" + "\n".join(data.NAMES) + "\n"
        _ok(c.post(f"/api/classes/{self.class_id}/roster", files={"file": ("roster.csv", csv.encode(), "text/csv")}), "roster")
        by_name = {r["name"]: r["student_code"] for r in _ok(c.get(f"/api/classes/{self.class_id}/roster"), "roster list")}
        self.roster = [by_name[n] for n in data.NAMES]
        for name in data.SKILLS:
            self.skills[name] = _ok(c.post("/api/skills", json={"name": name}), "skill")["id"]

    # -- lookups (read only)
    def _copies_and_boxes(self, test_id: str):
        with teacher_tx(self.teacher_id) as c:  # row-level security applies
            rows = c.execute(
                "select b.id, b.page, b.box_type, b.x0, b.y0, b.x1, b.y1, b.choice_count, q.label "
                "from template_boxes b join questions q on q.id = b.question_id where b.test_id = %s", (test_id,)).fetchall()
            copies = c.execute("select copy_code, student_code, is_key from copies where test_id = %s", (test_id,)).fetchall()
        boxes = {(r["label"], r["box_type"]): BoxSpec(str(r["id"]), r["page"], r["box_type"],
                                                     (r["x0"], r["y0"], r["x1"], r["y1"]), r["choice_count"], r["label"])
                 for r in rows}
        by_student = {c["student_code"]: c["copy_code"] for c in copies if c["student_code"]}
        key = next(c["copy_code"] for c in copies if c["is_key"])
        return boxes, by_student, key

    @staticmethod
    def _fill(test_id: str, code: str, boxes: dict, answers: dict) -> bytes:
        pdf = get_store().get(f"tests/{test_id}/copies/{code}.pdf")
        return synth.fill_copy(pdf, list(boxes.values()), {boxes[k].id: v for k, v in answers.items()})

    # -- the key stage
    def make_test(self, ti: int) -> str:
        c, test = self.client, data.TESTS[ti]
        t = _ok(c.post(f"/api/classes/{self.class_id}/tests", data={"title": test.title},
                       files={"file": ("questions.pdf", _question_pdf(test), "application/pdf")}), "test")
        tid = t["id"]
        _ok(c.patch(f"/api/tests/{tid}", json={"given_on": test.given_on.isoformat()}), "given_on")
        _ok(c.put(f"/api/tests/{tid}/layout", json=_layout(test)), "layout")
        _ok(c.post(f"/api/tests/{tid}/print", json={"extra_copies": 1}), "print")
        boxes, _, key_code = self._copies_and_boxes(tid)
        key_answers: dict = {}
        for q in test.questions:
            if q.type == "mc":
                key_answers[(q.label, "mc")] = McAnswer(q.key)
            else:
                key_answers[(q.label, "final")] = FinalAnswer(q.key, q.unit)
                key_answers[(q.label, "work")] = WorkAnswer(list(q.steps))
        scan = synth.scanify(self._fill(tid, key_code, boxes, key_answers), 9000 + ti, deflate=False)
        _ok(c.post(f"/api/tests/{tid}/key-scan", files={"file": ("key.pdf", scan, "application/pdf")}), "key scan")
        qids = {r["label"]: r["question_id"] for r in _ok(c.get(f"/api/tests/{tid}/key"), "key")}
        self.test_ids.append(tid)
        self.qids.append(qids)
        for q in test.questions:  # skills and parts
            parts = [{"name": p.name, "points": p.points, "skill_id": self.skills[p.skill], "kind": p.kind} for p in q.parts]
            _ok(c.put(f"/api/questions/{qids[q.label]}/rubric-parts", json=parts), "rubric parts")
        self._answer_rules(tid)
        _ok(c.post(f"/api/tests/{tid}/ready"), "ready")
        for (lt, label), (et, elabel) in data.LINKS.items():
            if lt == ti:
                _ok(c.patch(f"/api/questions/{qids[label]}", json={"comparable_question_id": self.qids[et][elabel]}), "link")
        self.say(f"  key ready: {test.title}")
        return tid

    def _answer_rules(self, tid: str) -> None:
        c = self.client
        for _ in range(5):
            open_ = [x for x in _ok(c.post(f"/api/tests/{tid}/clarifications/generate"), "clarifications") if x["status"] == "open"]
            if not open_:
                return
            for x in open_:
                if x["topic"] not in RULES:
                    raise RuntimeError(f"The demo has no answer for the question '{x['topic']}'")
                _ok(c.post(f"/api/clarifications/{x['id']}/answer", json={"scope": "teacher", "fields": RULES[x["topic"]]}), "rule")
        raise RuntimeError("The rule questions did not settle")

    # -- the students
    def upload_students(self, ti: int) -> list[str]:
        c, test, tid = self.client, data.TESTS[ti], self.test_ids[ti]
        boxes, copies, _ = self._copies_and_boxes(tid)
        rng = random.Random(data.SEED * 100 + ti)
        away = {self.absent[i] for i in test.absent}
        here = [s for s in range(len(data.NAMES)) if s not in away]
        batch_ids = []
        for n in range(0, len(here), BATCH_SIZE):
            scans = []
            for s in here[n : n + BATCH_SIZE]:
                answers = data.student_answers(test, s, self.chance, self.sign_group, rng)
                scans.append(synth.scanify(self._fill(tid, copies[self.roster[s]], boxes, answers), 1000 * (ti + 1) + s, deflate=False))
            pdf = synth.make_batch(scans, 100 * ti + n, shuffle=True, deflate=False)
            batch = _ok(c.post(f"/api/tests/{tid}/batches", files={"file": ("scans.pdf", pdf, "application/pdf")}), "batch")
            if batch["status"] != "ready":
                raise RuntimeError(f"A demo scan batch is '{batch['status']}', not ready")
            batch_ids.append(batch["id"])
            self.say(f"  scanned {min(n + BATCH_SIZE, len(here))} of {len(here)} copies")
        return batch_ids

    def grade(self, batch_ids: list[str]) -> None:
        for bid in batch_ids:
            b = _ok(self.client.post(f"/api/batches/{bid}/grade"), "grade")
            if b["status"] != "graded":
                raise RuntimeError(f"A demo batch is '{b['status']}', not graded")

    # -- review
    def review_all(self, ti: int) -> None:
        """Accept every proposal, fix readings, label the known mistakes. Then no item is open."""
        c, tid = self.client, self.test_ids[ti]
        labels = data.labels_of(data.TESTS[ti])
        keys = {q.label: q for q in data.TESTS[ti].questions}
        for _ in range(8):
            groups = _ok(c.get(f"/api/tests/{tid}/review"), "review")["groups"]
            if not groups:
                return
            for g in groups:
                for it in g["items"]:
                    self._fix_item(it, g, keys)
                label = next((labels[(g["question_label"], it["latex"])] for it in g["items"]
                              if (g["question_label"], it["latex"]) in labels), None)
                if g["group_id"] and label:
                    _ok(c.post(f"/api/answer-groups/{g['group_id']}/label", json={"label": label}), "label")
                if g["group_id"]:
                    _ok(c.post(f"/api/answer-groups/{g['group_id']}/accept"), "accept group")
        raise RuntimeError("Review items kept coming back")

    def _fix_item(self, it: dict, g: dict, keys: dict) -> None:
        c = self.client
        if it["reason"] == "reading_check":  # the two readers differ: take the one that has the right text
            pick = next((r["result"] for r in it["readings"] if r["box"] == "final" and r["reader"] == "fake_claude"), None)
            if pick is None:
                raise RuntimeError("A reading check has no second reading")
            _ok(c.post(f"/api/review-items/{it['review_item_id']}/resolve", json={"action": "set", "latex": pick}), "reading")
        elif it["proposal"] and not g["group_id"]:  # a multiple-choice answer has no group: accept it by itself
            _ok(c.post(f"/api/review-items/{it['review_item_id']}/resolve", json={"action": "accept"}), "accept")
        elif not it["proposal"]:  # no proposal to accept: the teacher sets the answer
            q = keys[g["question_label"]]
            if q.type == "mc":
                seen = next((r["result"] for r in it["readings"] if r["reader"] == "cv_bubbles"), None)
                body = {"action": "set", "letter": seen or q.key}
            else:
                first = it["parts"][0]["id"]
                body = {"action": "set", "points_by_part": {first: it["parts"][0]["points"]}}
            _ok(c.post(f"/api/review-items/{it['review_item_id']}/resolve", json=body), "resolve")

    def approve(self, ti: int) -> None:
        _ok(self.client.post(f"/api/tests/{self.test_ids[ti]}/approve"), "approve")


def seed(reset: bool = True, say: Callable[[str], None] = lambda _msg: None, email: str = EMAIL) -> DemoInfo:
    """Make the demo class for one teacher email. With reset, an earlier teacher with that email is removed first."""
    if get_settings().reader_mode != "fake":
        raise RuntimeError("The demo needs READER_MODE=fake.")
    if reset:
        _reset(email)
    d = _Demo(say, email)
    d.make_class()
    for ti in range(len(data.TESTS)):
        say(f"Test {ti + 1}: {data.TESTS[ti].title}")
        d.make_test(ti)
        batches = d.upload_students(ti)
        d.grade(batches)
        if ti < 2:  # tests 1 and 2 are reviewed and approved; test 3 stays in review
            d.review_all(ti)
            d.approve(ti)
    return DemoInfo(email, PASSWORD, d.class_id, [UUID(t) for t in d.test_ids])


def main() -> None:
    os.environ.setdefault("READER_MODE", "fake")
    os.environ.setdefault("TASKS_EAGER", "1")  # run jobs in this process: no queue is needed
    os.environ.setdefault("JWT_SECRET", "demo-secret-demo-secret-demo-secret-0123")
    from gradeapp.db.migrate import apply_migrations

    apply_migrations(get_settings().admin_database_url)
    # An optional email lets a test make its own teacher: python -m gradeapp.devtools.demo EMAIL
    info = seed(reset=True, say=print, email=sys.argv[1] if len(sys.argv) > 1 else EMAIL)
    print("\nDemo class ready.")
    print(f"  Sign in with: {info.teacher_email}")
    print(f"  Password:     {info.password}")


if __name__ == "__main__":
    main()
