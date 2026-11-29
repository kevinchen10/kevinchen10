"""A small graded test: 6 students, 1 page, one case for each review reason."""
from dataclasses import dataclass

from scan_world import World, build_world

from gradeapp.db.conn import admin_tx, teacher_tx
from gradeapp.devtools import synth
from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer
from gradeapp.printing.layout import safe_area
from gradeapp.rules.repo import create_rule

RULES = {
    "mc_marks": {"multiple_filled": "teacher", "ambiguous": "teacher"},
    "no_work": {"full_points": True, "points_if_not_full": 0},
    "follow_through": {"enabled": False},
}
STEPS = ["a", "b"]


def _layout(w=612, h=792):
    x0, y0, _, _ = safe_area(w, h)

    def box(kind, dy, width=150, height=30):
        return {"page": 1, "kind": kind, "rect": [x0, y0 + dy, x0 + width, y0 + dy + height], "choices": 4}

    return {"questions": [
        {"label": "1", "type": "mc", "points": 1, "boxes": [box("mc", 0)]},
        {"label": "2", "type": "computational", "points": 2,
         "boxes": [box("final", 100, 200, 60), box("work", 200, 250, 130)]},
    ]}


# (q1 answer, q2 final, q2 work steps, flaky)
STUDENTS = [
    (McAnswer("A"), "77", ["a", "b"], False),            # 0: the two readers will differ
    (McAnswer("A", "double", "B"), "7", ["a", "b"], False),  # 1: double bubble, correct final
    (McAnswer("A"), "5", ["a", "c"], True),              # 2: wrong, the grader runs differ
    (McAnswer("B"), "9", ["a", "c"], False),             # 3: wrong, same as 4
    (McAnswer("A"), "9", ["a", "c"], False),             # 4: wrong, same as 3
    (McAnswer(None, "blank"), "7", ["a", "b"], False),   # 5: blank choice, correct final
]


@dataclass
class GW:
    w: World
    batch_id: str
    teacher_id: object
    qid: dict
    parts: dict  # question label -> part ids


def build(db) -> GW:
    w = build_world(db, students=6, layout=_layout())
    scans = []
    for i, (mc, final, steps, flaky) in enumerate(STUDENTS):
        ans = {("1", "mc"): mc, ("2", "final"): FinalAnswer(final), ("2", "work"): WorkAnswer(steps, flaky)}
        scans.append(synth.scanify(w.fill(w.copy_codes[w.students[i]], ans), 10 + i))
    pdf = synth.make_batch(scans, 3, shuffle=True)
    r = w.client.post(f"/api/tests/{w.test_id}/batches", files={"file": ("s.pdf", pdf, "application/pdf")})
    assert r.status_code == 200, r.text
    bid = r.json()["id"]
    assert w.client.get(f"/api/batches/{bid}").json()["status"] == "ready"
    with admin_tx() as c:
        tid = c.execute("select teacher_id from tests where id = %s", (w.test_id,)).fetchone()["teacher_id"]
        qs = {r["label"]: r["id"] for r in c.execute("select id, label from questions where test_id = %s", (w.test_id,))}
        c.execute("update questions set correct_answer = 'A' where id = %s", (qs["1"],))
        c.execute("update questions set correct_answer = '7', expected_steps = %s::jsonb where id = %s",
                  ('["a","b"]', qs["2"]))
        c.execute("delete from rubric_parts where question_id = %s", (qs["2"],))
        for pos, name in enumerate(["Setup", "Answer"]):
            c.execute("insert into rubric_parts (teacher_id, question_id, name, points, position) values (%s, %s, %s, 1, %s)",
                      (tid, qs["2"], name, pos))
        # The two readers agree everywhere, except for student 0 (a reader error).
        c.execute("update readings m set result = k.result from readings k "
                  "where m.crop_id = k.crop_id and m.reader = 'fake_mathpix' and k.reader = 'fake_claude'")
        c.execute("update readings set result = '78' where reader = 'fake_mathpix' and crop_id = ("
                  "select c.id from crops c join pages p on p.id = c.page_id join copies cp on cp.id = p.copy_id "
                  "join template_boxes tb on tb.id = c.template_box_id where cp.copy_code = %s and tb.box_type = 'final')",
                  (w.copy_codes[w.students[0]],))
        parts = {}
        for label, qid in qs.items():
            parts[label] = [r["id"] for r in c.execute(
                "select id from rubric_parts where question_id = %s order by position", (qid,))]
    with teacher_tx(tid) as c:
        for kind, fields in RULES.items():
            create_rule(c, "teacher", None, kind, fields)
    return GW(w, bid, tid, qs, parts)


def reset(gw: GW) -> None:
    """Back to the state before grading."""
    tid = gw.teacher_id
    with admin_tx() as c:
        for table in ("scores", "decisions", "review_items", "audit_log", "gate_state", "error_labels"):
            c.execute(f"delete from {table} where teacher_id = %s", (tid,))
        c.execute("delete from grading_runs where teacher_id = %s", (tid,))
        c.execute("update answers set group_id = null where teacher_id = %s", (tid,))
        c.execute("delete from answer_groups where teacher_id = %s", (tid,))
        c.execute("delete from readings where reader = 'teacher' and teacher_id = %s", (tid,))
        c.execute("update answers set status = 'read', final_latex = null where status in ('reading_check', 'checked') "
                  "and teacher_id = %s", (tid,))
        c.execute("update answers a set bubble_letter = r.result from readings r "
                  "join crops c on c.id = r.crop_id join pages p on p.id = c.page_id "
                  "join template_boxes tb on tb.id = c.template_box_id "
                  "where r.reader = 'cv_bubbles' and p.copy_id = a.copy_id and tb.question_id = a.question_id "
                  "and a.teacher_id = %s", (tid,))
        c.execute("update batches set status = 'ready' where id = %s", (gw.batch_id,))
        c.execute("update tests set status = 'ready' where id = %s", (gw.w.test_id,))


def grade(gw: GW):
    r = gw.w.client.post(f"/api/batches/{gw.batch_id}/grade")
    assert r.status_code == 200, r.text
    return r.json()
