from collections import Counter

import pytest
from psycopg.types.json import Jsonb
from grade_world import GW, build, grade, reset

from gradeapp.config import get_settings
from gradeapp.db.conn import admin_tx, teacher_tx
from gradeapp.gate.machine import GateConfig, is_spot_check
from gradeapp.gate.repo import KINDS
from gradeapp.grading.pipeline import claim, grade_batch
from gradeapp.ingest import RunToken
from gradeapp.readers.factory import get_readers


@pytest.fixture(scope="module")
def _gw(db):
    return build(db)


@pytest.fixture
def gw(_gw) -> GW:
    reset(_gw)
    return _gw


def _scores(gw):
    with admin_tx() as c:
        return c.execute(
            "select cp.student_code, q.label, s.points, s.source, s.state, s.decision_kind, rp.name "
            "from scores s join answers a on a.id = s.answer_id join copies cp on cp.id = a.copy_id "
            "join questions q on q.id = a.question_id join rubric_parts rp on rp.id = s.rubric_part_id "
            "where a.teacher_id = %s order by 1, 2, rp.position", (gw.teacher_id,)).fetchall()


def _items(gw):
    with admin_tx() as c:
        return c.execute(
            "select cp.student_code, q.label, r.reason, r.status from review_items r "
            "join answers a on a.id = r.answer_id join copies cp on cp.id = a.copy_id "
            "join questions q on q.id = a.question_id where r.teacher_id = %s", (gw.teacher_id,)).fetchall()


def test_review_reasons_in_review_state(gw):
    b = grade(gw)
    assert b["status"] == "graded" and b["counts"]["graded"]["review_items"] == 11
    reasons = Counter(i["reason"] for i in _items(gw))
    assert reasons == {"reading_check": 1, "mc_conflict": 1, "run_disagreement": 1, "review_state": 8}
    final = [s for s in _scores(gw) if s["state"] == "final"]
    # Only the blank choice (student 5, question 1) is final.
    assert [(s["student_code"], s["label"], float(s["points"])) for s in final] == [(gw.w.students[5], "1", 0.0)]
    assert all(s["source"] == "auto" for s in _scores(gw))
    assert gw.w.client.get(f"/api/tests/{gw.w.test_id}").json()["status"] == "grading"


def test_scores_values_and_states(gw):
    grade(gw)
    by = {(s["student_code"], s["label"], s["name"]): s for s in _scores(gw)}
    st = gw.w.students
    assert float(by[(st[1], "2", "Setup")]["points"]) == 1 and by[(st[1], "2", "Answer")]["decision_kind"] == "computational_correct"
    assert by[(st[3], "2", "Setup")]["decision_kind"] == "partial_credit"
    assert [float(by[(st[3], "2", n)]["points"]) for n in ("Setup", "Answer")] == [1, 0]
    assert by[(st[2], "2", "Setup")]["state"] == "needs_teacher"  # the runs disagree
    assert (st[0], "2", "Setup") not in by and (st[1], "1", "Answer") not in by  # no score yet
    assert float(by[(st[0], "1", "Answer")]["points"]) == 1 and by[(st[3], "1", "Answer")]["points"] == 0


def test_groups_and_runs(gw):
    grade(gw)
    with admin_tx() as c:
        groups = c.execute("select g.size, g.is_correct, q.label from answer_groups g join questions q on q.id = g.question_id "
                           "where g.teacher_id = %s order by g.size desc, g.is_correct", (gw.teacher_id,)).fetchall()
        runs = c.execute("select count(*) n from grading_runs where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"]
    assert [(g["size"], g["is_correct"]) for g in groups] == [(2, False), (2, True), (1, False)]
    assert runs == 9  # three wrong answers, three runs each


def test_second_run_does_not_repeat_anything(gw):
    grade(gw)
    before = (len(_scores(gw)), len(_items(gw)))
    grade(gw)
    assert (len(_scores(gw)), len(_items(gw))) == before
    with admin_tx() as c:
        assert c.execute("select count(*) n from grading_runs where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"] == 9


def test_stale_token_stops_the_run(gw):
    settings = get_settings()
    with teacher_tx(gw.teacher_id) as c:
        token = claim(c, gw.batch_id)
        assert token is not None and claim(c, gw.batch_id) is None  # already claimed
        stale = RunToken(token.value.replace(year=2000))  # another run took the batch
        out = grade_batch(c, gw.batch_id, get_readers(settings), GateConfig.from_settings(settings), stale)
    assert out.answers == 0 and _scores(gw) == []


def test_auto_state_gives_final_and_spot_checks(gw):
    cfg = GateConfig.from_settings(get_settings())
    with admin_tx() as c:
        for kind in KINDS:
            c.execute("insert into gate_state (teacher_id, kind, state) values (%s, %s, 'auto')", (gw.teacher_id, kind))
    grade(gw)
    with admin_tx() as c:
        rows = c.execute("select s.answer_id, s.state, s.points, a.status from scores s join answers a on a.id = s.answer_id "
                         "join questions q on q.id = a.question_id where s.teacher_id = %s", (gw.teacher_id,)).fetchall()
        items = {(r["answer_id"], r["reason"]) for r in c.execute("select answer_id, reason from review_items where teacher_id = %s", (gw.teacher_id,))}
    seen = set()
    for r in rows:
        aid = r["answer_id"]
        if r["status"] == "blank":
            assert r["state"] == "final"  # a blank never waits and is never a spot check
        elif (aid, "run_disagreement") in items:
            assert r["state"] == "needs_teacher"
        elif is_spot_check(str(aid), cfg):
            assert r["state"] == "proposed" and (aid, "spot_check") in items
        else:
            assert r["state"] == "final" and (aid, "review_state") not in items
        seen.add(aid)
    assert len(seen) == 10  # 12 answers, but the reading_check and the mc_conflict have no score
    assert not any(i[1] == "review_state" for i in items)


def test_computational_answer_without_final_readings_is_missing(gw):
    where = ("crop_id in (select c.id from crops c join pages p on p.id = c.page_id "
             "join copies cp on cp.id = p.copy_id join template_boxes tb on tb.id = c.template_box_id "
             "where cp.copy_code = %s and tb.box_type = 'final')")
    code = gw.w.copy_codes[gw.w.students[5]]
    with admin_tx() as c:
        saved = c.execute(f"select crop_id, reader, result, raw_response, teacher_id from readings where {where}", (code,)).fetchall()
        c.execute(f"delete from readings where {where}", (code,))
    try:
        grade(gw)
        assert not [s for s in _scores(gw) if s["student_code"] == gw.w.students[5] and s["label"] == "2"]
        assert not [i for i in _items(gw) if i["student_code"] == gw.w.students[5] and i["label"] == "2"]
    finally:  # put the readings back for the next tests
        with admin_tx() as c:
            for r in saved:
                c.execute("insert into readings (crop_id, reader, result, raw_response, teacher_id) "
                          "values (%(crop_id)s, %(reader)s, %(result)s, %(raw)s, %(teacher_id)s)",
                          {**r, "raw": Jsonb(r["raw_response"])})


def test_rule_gap_gives_no_rule(gw):
    with admin_tx() as c:
        c.execute("update rules set active = false where kind = 'follow_through' and teacher_id = %s", (gw.teacher_id,))
    try:
        grade(gw)
        reasons = Counter(i["reason"] for i in _items(gw))
        assert dict(reasons) == {"reading_check": 1, "mc_conflict": 1, "run_disagreement": 1, "no_rule": 4, "review_state": 4}
    finally:
        with admin_tx() as c:
            c.execute("update rules set active = true where kind = 'follow_through' and teacher_id = %s", (gw.teacher_id,))


class _Spy:
    def __init__(self, inner):
        self.inner, self.calls = inner, []

    def grade(self, **kw):
        self.calls.append(kw)
        return self.inner.grade(**kw)


def test_grader_gets_only_crop_latex_and_question(gw):
    settings = get_settings()
    readers = get_readers(settings)
    readers.grader = spy = _Spy(readers.grader)
    with teacher_tx(gw.teacher_id) as c:
        token = claim(c, gw.batch_id)
        grade_batch(c, gw.batch_id, readers, GateConfig.from_settings(settings), token)
    assert len(spy.calls) == 9
    for kw in spy.calls:
        assert set(kw) == {"work_png", "final_latex", "question", "parts", "text_rules", "follow_through", "run"}
        assert kw["work_png"][:4] == b"\x89PNG"
        text = repr((kw["final_latex"], kw["question"], kw["parts"], kw["text_rules"]))
        assert not any(code in text for code in gw.w.students + list(gw.w.copy_codes.values()))
