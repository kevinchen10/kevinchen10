"""Seed an imaginary AP Statistics class and record what the real pipeline made of it.

    python -m gradeapp.devtools.ap_stats_demo [email] [--out path.json]

Everything goes through the public API with a TestClient (printed test, synthetic scans, fake readers,
key review, grading, review, approval, CSV export). The only direct database access is read-only
(box and copy lookup, counts) and the clean-up of an earlier run. Fake readers only. Dev use only.
The JSON holds the snapshots that a page about the demo needs, with the answer crops as base64 PNG.
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import random
from datetime import date
from typing import Callable
from uuid import UUID

import pymupdf
from fastapi.testclient import TestClient

from gradeapp.api.app import create_app
from gradeapp.config import get_settings
from gradeapp.db.conn import teacher_tx
from gradeapp.devtools import ap_stats_demo_data as data
from gradeapp.devtools import synth
from gradeapp.devtools.demo import PASSWORD, _ok, _reset
from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer
from gradeapp.printing.layout import BoxSpec, safe_area
from gradeapp.storage import get_store

EMAIL = "apstats-demo@example.com"
PAGE = (612, 792)
BATCH_SIZE = 9  # students in one scan upload

# What the teacher answers when the app asks about rules.
RULES = {
    "equivalent_forms": {"accept_decimal_for_fraction": True, "decimal_tolerance": 0.01, "accept_unsimplified": False},
    "rounding": {"mode": "decimal_places", "digits": 2, "penalty_points": 0},  # 1.5 and 1.50 are the same
    "units": {"required": True, "missing_penalty": 1, "wrong_penalty": 1},     # cm is required, "in" is wrong
    "follow_through": {"enabled": True},
    "no_work": {"full_points": True, "points_if_not_full": 0},
    "mc_marks": {"multiple_filled": "zero", "ambiguous": "use_darkest"},
}

# ---- the question paper and its layout: questions 1-4 on page 1, questions 5-8 on page 2 -------------

_MC_STRIDE, _COMP_STRIDE = 150, 158


def _boxes_of(pos: int, q: data.Q) -> list[tuple[int, str, float, float, float, float]]:
    """(page, kind, dy, dx_width, height) of the boxes of one question, dy from the top of the safe area."""
    if q.type == "mc":
        return [(1, "mc", _MC_STRIDE * pos + 56, 0, 250, 34)]
    dy = _COMP_STRIDE * (pos - 4)
    return [(2, "final", dy + 26, 0, 240, 54), (2, "work", dy + 82, 0, 330, 72)]


def _layout() -> dict:
    x0, y0, _, _ = safe_area(*PAGE)
    out = []
    for pos, q in enumerate(data.QUESTIONS):
        boxes = [{"page": pg, "kind": kind, "rect": [x0, y0 + dy, x0 + w, y0 + dy + h], "choices": 5}
                 for pg, kind, dy, _, w, h in _boxes_of(pos, q)]
        out.append({"label": q.label, "type": q.type, "points": q.points, "boxes": boxes})
    return {"questions": out}


def _question_pdf() -> bytes:
    x0, y0, x1, _ = safe_area(*PAGE)
    doc = pymupdf.open()
    for _ in range(2):
        doc.new_page(width=PAGE[0], height=PAGE[1])
        doc[-1].insert_text((x0, y0 - 6), f"{data.CLASS_NAME}   {data.TEST_TITLE}", fontsize=9)
    for pos, q in enumerate(data.QUESTIONS):
        pg, _, dy, _, _, _ = _boxes_of(pos, q)[0]
        top = y0 + dy - (54 if q.type == "mc" else 26)
        rect = pymupdf.Rect(x0, top, x1, top + (50 if q.type == "mc" else 24))
        doc[pg - 1].insert_textbox(rect, f"{q.label}. {q.text}", fontsize=10)
        if q.type == "computational":
            _, _, wdy, _, _, _ = _boxes_of(pos, q)[1]
            doc[pg - 1].insert_text((x0 + 340, y0 + wdy + 12), "Show your work.", fontsize=8)
    out = doc.tobytes()
    doc.close()
    return out


def _all_ids(obj, keys=("crop_ids", "example_crop_ids", "crop_id", "final_crop_id", "work_crop_id", "mc_crop_id")) -> set[str]:
    """Every crop id that a snapshot mentions."""
    found: set[str] = set()
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in keys:
                found.update(str(x) for x in (v if isinstance(v, list) else [v]) if x)
            elif k == "crops" and isinstance(v, list):
                found.update(str(c["id"]) for c in v if isinstance(c, dict) and c.get("id"))
            else:
                found |= _all_ids(v, keys)
    elif isinstance(obj, list):
        for v in obj:
            found |= _all_ids(v, keys)
    return found


class _Run:
    def __init__(self, say: Callable[[str], None], email: str):
        self.say, self.email = say, email
        self.client = TestClient(create_app())
        self.plan = data.plan_class()
        self.teacher_id: UUID
        self.class_id: str
        self.test_id: str
        self.roster: list[str] = []
        self.skills: dict[str, str] = {}
        self.qids: dict[str, str] = {}
        self.names_of: dict[str, str] = {}

    def get(self, url: str, what: str | None = None):
        return _ok(self.client.get(url), what or url)

    # -- class, test, key
    def make_class(self) -> None:
        c = self.client
        me = _ok(c.post("/api/auth/signup", json={"email": self.email, "password": PASSWORD,
                                                  "display_name": "AP Statistics Demo Teacher"}), "sign up")
        self.teacher_id = UUID(me["id"])
        cls = _ok(c.post("/api/classes", json={"name": data.CLASS_NAME, "subject": data.SUBJECT}), "class")
        self.class_id = cls["id"]
        _ok(c.patch(f"/api/classes/{self.class_id}",
                    json={"meets_target_pct": data.TARGET_PCT, "developing_band_pct": data.BAND_PCT}), "class target")
        csv = "name\n" + "\n".join(data.NAMES) + "\n"
        _ok(c.post(f"/api/classes/{self.class_id}/roster", files={"file": ("roster.csv", csv.encode(), "text/csv")}), "roster")
        by_name = {r["name"]: r["student_code"] for r in self.get(f"/api/classes/{self.class_id}/roster")}
        self.roster = [by_name[n] for n in data.NAMES]
        self.names_of = {by_name[n]: n for n in data.NAMES}
        for name in data.SKILLS:
            self.skills[name] = _ok(c.post("/api/skills", json={"name": name}), "skill")["id"]

    def _copies_and_boxes(self):
        with teacher_tx(self.teacher_id) as c:  # row-level security applies
            rows = c.execute(
                "select b.id, b.page, b.box_type, b.x0, b.y0, b.x1, b.y1, b.choice_count, q.label "
                "from template_boxes b join questions q on q.id = b.question_id where b.test_id = %s", (self.test_id,)).fetchall()
            copies = c.execute("select copy_code, student_code, is_key from copies where test_id = %s", (self.test_id,)).fetchall()
        boxes = {(r["label"], r["box_type"]): BoxSpec(str(r["id"]), r["page"], r["box_type"],
                                                     (r["x0"], r["y0"], r["x1"], r["y1"]), r["choice_count"], r["label"])
                 for r in rows}
        by_student = {c["student_code"]: c["copy_code"] for c in copies if c["student_code"]}
        key = next(c["copy_code"] for c in copies if c["is_key"])
        return boxes, by_student, key

    def _fill(self, code: str, boxes: dict, answers: dict) -> bytes:
        pdf = get_store().get(f"tests/{self.test_id}/copies/{code}.pdf")
        return synth.fill_copy(pdf, list(boxes.values()), {boxes[k].id: v for k, v in answers.items()})

    def make_test(self) -> None:
        c = self.client
        t = _ok(c.post(f"/api/classes/{self.class_id}/tests", data={"title": data.TEST_TITLE},
                       files={"file": ("questions.pdf", _question_pdf(), "application/pdf")}), "test")
        self.test_id = t["id"]
        _ok(c.patch(f"/api/tests/{self.test_id}", json={"given_on": data.GIVEN_ON.isoformat()}), "given_on")
        _ok(c.put(f"/api/tests/{self.test_id}/layout", json=_layout()), "layout")
        _ok(c.post(f"/api/tests/{self.test_id}/print", json={"extra_copies": 1}), "print")
        boxes, _, key_code = self._copies_and_boxes()
        key_answers: dict = {}
        for q in data.QUESTIONS:
            if q.type == "mc":
                key_answers[(q.label, "mc")] = McAnswer(q.key)
            else:
                key_answers[(q.label, "final")] = FinalAnswer(q.key, q.unit)
                key_answers[(q.label, "work")] = WorkAnswer(list(q.steps))
        scan = synth.scanify(self._fill(key_code, boxes, key_answers), 9100, deflate=False)
        _ok(c.post(f"/api/tests/{self.test_id}/key-scan", files={"file": ("key.pdf", scan, "application/pdf")}), "key scan")
        self.qids = {r["label"]: r["question_id"] for r in self.get(f"/api/tests/{self.test_id}/key")}
        for q in data.QUESTIONS:
            parts = [{"name": p.name, "points": p.points, "skill_id": self.skills[p.skill], "kind": p.kind} for p in q.parts]
            _ok(c.put(f"/api/questions/{self.qids[q.label]}/rubric-parts", json=parts), "rubric parts")
        self.clarifications = self._answer_rules()
        _ok(c.post(f"/api/tests/{self.test_id}/ready"), "ready")
        self.say("  key ready")

    def _answer_rules(self) -> list[dict]:
        c = self.client
        for _ in range(5):
            listed = _ok(c.post(f"/api/tests/{self.test_id}/clarifications/generate"), "clarifications")
            open_ = [x for x in listed if x["status"] == "open"]
            if not open_:
                return self.get(f"/api/tests/{self.test_id}/clarifications")
            for x in open_:
                if x["topic"] not in RULES:
                    raise RuntimeError(f"The demo has no answer for the question '{x['topic']}'")
                _ok(c.post(f"/api/clarifications/{x['id']}/answer", json={"scope": "teacher", "fields": RULES[x["topic"]]}), "rule")
        raise RuntimeError("The rule questions did not settle")

    # -- students
    def upload_students(self) -> list[str]:
        c, p = self.client, self.plan
        boxes, copies, _ = self._copies_and_boxes()
        here = [s for s in range(len(data.NAMES)) if s != p.absent]
        batch_ids = []
        for n in range(0, len(here), BATCH_SIZE):
            scans, drop = [], set()
            for i, s in enumerate(here[n : n + BATCH_SIZE]):
                scans.append(synth.scanify(self._fill(copies[self.roster[s]], boxes, p.answers[s]), 2000 + s, deflate=False))
                if s == p.no_page2:
                    drop.add((i, 2))
            pdf = synth.make_batch(scans, 100 + n, shuffle=True, drop=drop, deflate=False)
            batch = _ok(c.post(f"/api/tests/{self.test_id}/batches", files={"file": ("scans.pdf", pdf, "application/pdf")}), "batch")
            if batch["status"] != "ready":
                raise RuntimeError(f"A scan batch is '{batch['status']}', not ready: {batch}")
            batch_ids.append(batch["id"])
            self.say(f"  scanned {min(n + BATCH_SIZE, len(here))} of {len(here)} copies")
        return batch_ids

    def grade(self, batch_ids: list[str]) -> None:
        for bid in batch_ids:
            b = _ok(self.client.post(f"/api/batches/{bid}/grade"), "grade")
            if b["status"] != "graded":
                raise RuntimeError(f"A batch is '{b['status']}', not graded")

    # -- review
    def review_all(self) -> dict:
        """Accept every proposal, fix readings with the true value, name the known mistakes. Returns the labels set."""
        c = self.client
        truth = {(q.label, w.latex) for q in data.QUESTIONS for w in q.wrongs}
        truth |= {(q.label, q.key if q.unit is None else f"{q.key} {q.unit}") for q in data.QUESTIONS}
        truth |= {("7", "1.5")}
        labelled: dict[str, str] = {}
        for _ in range(8):
            groups = self.get(f"/api/tests/{self.test_id}/review")["groups"]
            if not groups:
                return labelled
            for g in groups:
                for it in g["items"]:
                    self._fix_item(it, g, truth)
                label = next((data.ERROR_LABELS[(g["question_label"], it["latex"])] for it in g["items"]
                              if (g["question_label"], it["latex"]) in data.ERROR_LABELS), None)
                if g["group_id"] and label:
                    _ok(c.post(f"/api/answer-groups/{g['group_id']}/label", json={"label": label}), "label")
                    labelled[g["group_id"]] = label
                if g["group_id"]:
                    _ok(c.post(f"/api/answer-groups/{g['group_id']}/accept"), "accept group")
        raise RuntimeError("Review items kept coming back")

    def _fix_item(self, it: dict, g: dict, truth: set) -> None:
        c, q = self.client, data.BY_LABEL[g["question_label"]]
        if it["reason"] == "reading_check":
            seen = [r["result"] for r in it["readings"] if r["box"] == "final" and r["result"] is not None]
            pick = next((s for s in seen if (q.label, s) in truth), None)
            if pick is None:
                raise RuntimeError(f"A reading check has no reading with the true value: {seen}")
            _ok(c.post(f"/api/review-items/{it['review_item_id']}/resolve", json={"action": "set", "latex": pick}), "reading")
        elif it["proposal"] and not g["group_id"]:
            _ok(c.post(f"/api/review-items/{it['review_item_id']}/resolve", json={"action": "accept"}), "accept")
        elif not it["proposal"]:
            if q.type == "mc":
                seen = next((r["result"] for r in it["readings"] if r["reader"] == "fake_columns"), None)
                body = {"action": "set", "letter": seen or q.key}
            else:
                body = {"action": "set", "points_by_part": {it["parts"][0]["id"]: it["parts"][0]["points"]}}
            _ok(c.post(f"/api/review-items/{it['review_item_id']}/resolve", json=body), "resolve")

    # -- what we record
    def review_examples(self, queue: dict) -> list[dict]:
        """Three items: a reading check, a readers-disagree or partial one, and one more. Each with its crops."""
        items = [(g, it) for g in queue["groups"] for it in g["items"]]

        def first(pred, used):
            return next(((g, it) for g, it in items if pred(g, it) and it["review_item_id"] not in used), None)

        picked, used = [], set()
        partial = lambda g, it: it["proposal"] and 0 < sum(it["proposal"].values()) < sum(p["points"] for p in it["parts"])
        for pred in (lambda g, it: it["reason"] == "reading_check",
                     lambda g, it: it["reason"] == "run_disagreement" or (it["reason"] != "reading_check" and partial(g, it)),
                     lambda g, it: it["reason"] not in ("reading_check",) and not partial(g, it)):
            hit = first(pred, used) or first(lambda g, it: True, used)
            if hit:
                used.add(hit[1]["review_item_id"])
                picked.append({"question_label": hit[0]["question_label"], "group_size": hit[0]["size"],
                               "standard_form": hit[0]["standard_form"], "item": hit[1]})
        return picked

    def counts(self) -> dict:
        with teacher_tx(self.teacher_id) as c:
            one = lambda sql, *a: c.execute(sql, a).fetchone()["n"]
            by = lambda sql, *a: {r["k"]: r["n"] for r in c.execute(sql, a).fetchall()}
            return {
                "students_on_roster": one("select count(*) as n from roster"),
                "copies_scanned": one("select count(distinct p.copy_id) as n from pages p join batches b on b.id = p.batch_id "
                                      "where b.test_id = %s and b.kind = 'students' and p.copy_id is not null", self.test_id),
                "pages_scanned": one("select count(*) as n from pages p join batches b on b.id = p.batch_id "
                                     "where b.test_id = %s and b.kind = 'students'", self.test_id),
                "pages_by_flag": by("select p.flag as k, count(*) as n from pages p join batches b on b.id = p.batch_id "
                                    "where b.test_id = %s and b.kind = 'students' group by p.flag", self.test_id),
                "crops_read": one("select count(*) as n from crops c join pages p on p.id = c.page_id join batches b on b.id = p.batch_id "
                                  "where b.test_id = %s and b.kind = 'students'", self.test_id),
                "readings": one("select count(*) as n from readings r join crops c on c.id = r.crop_id join pages p on p.id = c.page_id "
                                "join batches b on b.id = p.batch_id where b.test_id = %s and b.kind = 'students'", self.test_id),
                "readings_by_reader": by("select r.reader as k, count(*) as n from readings r join crops c on c.id = r.crop_id "
                                         "join pages p on p.id = c.page_id join batches b on b.id = p.batch_id "
                                         "where b.test_id = %s and b.kind = 'students' group by r.reader", self.test_id),
                "answers": one("select count(*) as n from answers a join questions q on q.id = a.question_id where q.test_id = %s", self.test_id),
                "review_items_by_reason": by("select reason as k, count(*) as n from review_items where test_id = %s group by reason", self.test_id),
                "review_items_by_status": by("select status as k, count(*) as n from review_items where test_id = %s group by status", self.test_id),
                "audit_rows": one("select count(*) as n from audit_log"),
            }

    def student_pick(self, matrix: dict) -> str | None:
        """A middle student (by the share of points) who has a recurring error."""
        pcts = {}
        for code, row in matrix["cells"].items():
            vals = [c["score_pct"] for c in row.values() if c.get("score_pct") is not None]
            if vals:
                pcts[code] = sum(vals) / len(vals)
        if not pcts:
            return None
        mid = sorted(pcts.values())[len(pcts) // 2]
        for code in sorted(pcts, key=lambda k: abs(pcts[k] - mid)):
            prof = self.get(f"/api/classes/{self.class_id}/dashboard/students/{code}")
            if prof["recurring_errors"]:
                return code
        return None


def run(say: Callable[[str], None] = lambda _m: None, email: str = EMAIL) -> dict:
    if get_settings().reader_mode != "fake":
        raise RuntimeError("The demo needs READER_MODE=fake.")
    _reset(email)
    r = _Run(say, email)
    c, cid = r.client, None
    say("Class and key")
    r.make_class()
    cid = r.class_id
    r.make_test()
    tid = r.test_id
    say("Students")
    batches = r.upload_students()
    r.grade(batches)
    out: dict = {"made_on": date.today().isoformat(), "teacher_email": email, "class_id": cid, "test_id": tid,
                 "command": "python -m gradeapp.devtools.ap_stats_demo", "roster": r.names_of,
                 "plan": {"absent": data.NAMES[r.plan.absent], "no_page2": data.NAMES[r.plan.no_page2]}}
    out["key_page"] = {
        "test": r.get(f"/api/tests/{tid}"),
        "questions": r.get(f"/api/tests/{tid}/key"),
        "rubric_parts": {lab: r.get(f"/api/questions/{qid}/rubric-parts") for lab, qid in r.qids.items()},
        "clarifications": r.clarifications,
        "rules": r.get("/api/rules"),
        "skills": r.skills,
    }
    say("Review snapshot")
    queue = r.get(f"/api/tests/{tid}/review")
    by_reason: dict[str, int] = {}
    for g in queue["groups"]:
        for it in g["items"]:
            by_reason[it["reason"]] = by_reason.get(it["reason"], 0) + 1
    out["review_before"] = {"open_items": sum(by_reason.values()), "by_reason": by_reason, "groups": len(queue["groups"]),
                            "examples": r.review_examples(queue),
                            "test_status": r.get(f"/api/tests/{tid}")["status"]}
    out["today_before_review"] = r.get(f"/api/classes/{cid}/today")
    say("Resolving review")
    labelled = r.review_all()
    _ok(c.post(f"/api/tests/{tid}/approve"), "approve")
    out["today_after_approval"] = r.get(f"/api/classes/{cid}/today")
    csv_resp = c.get(f"/api/tests/{tid}/export.csv")
    if csv_resp.status_code != 200:
        raise RuntimeError(f"Export failed: HTTP {csv_resp.status_code} {csv_resp.text[:200]}")
    out["csv"] = {"text": csv_resp.content.decode("utf-8"), "filename": csv_resp.headers.get("content-disposition", "")}
    out["labels_set"] = list(labelled.values())
    say("Dashboards")
    out["today"] = r.get(f"/api/classes/{cid}/today")
    out["skills_overview"] = r.get(f"/api/classes/{cid}/dashboard/skills")
    out["skill_details"] = {s["skill_id"]: r.get(f"/api/classes/{cid}/dashboard/skills/{s['skill_id']}")
                            for s in out["skills_overview"]["skills"]}
    out["matrix"] = r.get(f"/api/classes/{cid}/dashboard/matrix")
    out["errors"] = r.get(f"/api/classes/{cid}/dashboard/errors")
    out["progress"] = r.get(f"/api/classes/{cid}/dashboard/progress")
    out["questions"] = r.get(f"/api/tests/{tid}/dashboard/questions")
    out["distribution"] = r.get(f"/api/tests/{tid}/dashboard/distribution")
    pick = r.student_pick(out["matrix"])
    out["student"] = r.get(f"/api/classes/{cid}/dashboard/students/{pick}") if pick else None
    out["final_status"] = r.get(f"/api/tests/{tid}")["status"]
    out["approval"] = r.get(f"/api/tests/{tid}/approval")
    out["counts"] = r.counts()
    out["counts"]["review_items_open_before_approval"] = out["review_before"]["by_reason"]
    say("Crops")
    crops = {}
    for cid_ in sorted(_all_ids(out)):
        resp = c.get(f"/api/crops/{cid_}.png")
        if resp.status_code == 200:
            crops[cid_] = base64.b64encode(resp.content).decode()
    out["crops"] = crops
    return out


def main() -> None:
    os.environ.setdefault("READER_MODE", "fake")
    os.environ.setdefault("TASKS_EAGER", "1")
    os.environ.setdefault("JWT_SECRET", "demo-secret-demo-secret-demo-secret-0123")
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("email", nargs="?", default=EMAIL)
    ap.add_argument("--out", default="ap-stats-demo.json")
    args = ap.parse_args()
    from gradeapp.db.migrate import apply_migrations

    apply_migrations(get_settings().admin_database_url)
    result = run(print, args.email)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(result, f, ensure_ascii=False, default=str)
    print(f"\nWrote {args.out}")
    print(f"  Sign in with: {args.email} / {PASSWORD}")
    print(f"  Counts: {json.dumps(result['counts'])}")


if __name__ == "__main__":
    main()
