"""B-C1: a grading run that fails on the key leaves a way out through the API."""
import pytest
from grade_world import GW, build, grade, reset
from key_flow import TEACHER_FIELDS

from gradeapp.db.conn import admin_tx


@pytest.fixture(scope="module")
def gw(db) -> GW:
    return build(db)


def _answer_open(gw):
    """Answer the open key questions the way a teacher does on the key page."""
    c = gw.w.client
    for _ in range(5):
        items = [x for x in c.post(f"/api/tests/{gw.w.test_id}/clarifications/generate").json() if x["status"] == "open"]
        if not items:
            return
        for x in items:
            body = {"skill_name": "Algebra"} if x["topic"] == "skill_tag" else {"scope": "teacher", "fields": TEACHER_FIELDS[x["topic"]]}
            r = c.post(f"/api/clarifications/{x['id']}/answer", json=body)
            assert r.status_code == 200, r.text
    raise AssertionError("clarifications never settled")


def test_key_that_cannot_be_checked_fails_the_run_and_the_teacher_can_recover(gw):
    c = gw.w.client
    # The key got in before the ready check existed (old data).
    with admin_tx() as a:
        a.execute("update questions set correct_answer = %s where id = %s", (r"x \leq 4", gw.qid["2"]))

    out = grade(gw)
    assert out["status"] == "ready"
    batch = c.get(f"/api/batches/{gw.batch_id}").json()
    assert batch["status"] == "ready"
    assert batch["counts"]["grading_error"] == (
        "Grading failed. Q2: the key answer cannot be checked. Change the key, then grade again."
    )
    assert batch["counts"]["grading_error_type"] == "GradingError"
    # Nothing was scored, so the test is back before grading and the key can change.
    assert c.get(f"/api/tests/{gw.w.test_id}").json()["status"] == "ready"
    with admin_tx() as a:
        assert a.execute("select count(*) n from scores where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"] == 0
        audit = a.execute("select old_value, new_value from audit_log where what = %s",
                          (f"test:{gw.w.test_id}.status",)).fetchall()
    assert [(r["old_value"], r["new_value"]) for r in audit][-1] == ("grading", "ready")

    r = c.patch(f"/api/questions/{gw.qid['2']}", json={"correct_answer": "7"})
    assert r.status_code == 200, r.text
    _answer_open(gw)
    r = c.post(f"/api/tests/{gw.w.test_id}/ready")
    assert r.status_code == 200, r.text

    out = grade(gw)
    assert out["status"] == "graded"
    batch = c.get(f"/api/batches/{gw.batch_id}").json()
    assert "grading_error" not in batch["counts"]
    assert c.get(f"/api/tests/{gw.w.test_id}").json()["status"] == "grading"


def test_failure_after_scores_exist_keeps_the_test_grading(gw, monkeypatch):
    """Scores from an earlier run stay. The key stays locked; the teacher presses Grade again."""
    from gradeapp.grading import pipeline

    c = gw.w.client
    if c.get(f"/api/tests/{gw.w.test_id}").json()["status"] != "grading":
        pytest.skip("needs the graded state of the test above")
    with admin_tx() as a:
        a.execute("delete from review_items where answer_id in (select id from answers where question_id = %s)", (gw.qid["2"],))
        a.execute("delete from scores where answer_id in (select id from answers where question_id = %s)", (gw.qid["2"],))

    def boom(*args, **kw):
        raise RuntimeError("reader down")

    monkeypatch.setattr(pipeline, "grade_answer", boom)
    assert grade(gw)["status"] == "ready"
    batch = c.get(f"/api/batches/{gw.batch_id}").json()
    assert batch["counts"]["grading_error"] == "Grading failed. Try again."
    assert c.get(f"/api/tests/{gw.w.test_id}").json()["status"] == "grading"
    assert c.patch(f"/api/questions/{gw.qid['2']}", json={"correct_answer": "8"}).status_code == 409


def test_failure_after_only_review_items_exist_keeps_the_test_grading(gw, monkeypatch):
    """M-a: an open review item without a score is still work the failed run left. The key stays locked."""
    from gradeapp.grading import pipeline

    c = gw.w.client
    reset(gw)
    calls = []

    def one_item_then_fail(conn, answer_id, *args, **kw):
        calls.append(answer_id)
        if len(calls) > 1:
            raise RuntimeError("reader down")
        test_id = conn.execute("select test_id from copies c join answers a on a.copy_id = c.id where a.id = %s",
                               (answer_id,)).fetchone()["test_id"]
        conn.execute("insert into review_items (test_id, answer_id, reason) values (%s, %s, 'reading_check')",
                     (test_id, answer_id))
        return None  # an item and no score

    monkeypatch.setattr(pipeline, "grade_answer", one_item_then_fail)
    assert grade(gw)["status"] == "ready"
    with admin_tx() as a:
        assert a.execute("select count(*) n from review_items where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"] == 1
        assert a.execute("select count(*) n from scores where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"] == 0
    assert c.get(f"/api/tests/{gw.w.test_id}").json()["status"] == "grading"
