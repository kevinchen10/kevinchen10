"""PATCH /api/questions/{id}: the comparable-question link."""
import pytest
from scan_world import _layout, build_world

from gradeapp.db.conn import admin_tx
from make_fixtures import make_question_pdf


def _questions(client, test_id):
    r = client.get(f"/api/tests/{test_id}/layout")
    assert r.status_code == 200, r.text
    with admin_tx() as c:
        rows = c.execute("select id, label from questions where test_id = %s", (test_id,)).fetchall()
    return {r["label"]: str(r["id"]) for r in rows}


@pytest.fixture
def two(db):
    """Two tests in one class (q1 and q3 are mc, q2 and q4 are computational), and a test in another class."""
    w = build_world(db, students=1, status="printed")
    cid = w.client.get("/api/classes").json()[0]["id"]
    t2 = w.client.post(f"/api/classes/{cid}/tests", data={"title": "Second"},
                       files={"file": ("q.pdf", make_question_pdf(), "application/pdf")}).json()["id"]
    assert w.client.put(f"/api/tests/{t2}/layout", json=_layout()).status_code == 200
    other = build_world(db, students=1, status="printed", client=w.client)
    return w, _questions(w.client, w.test_id), _questions(w.client, t2), _questions(w.client, other.test_id)


def patch(w, qid, target):
    return w.client.patch(f"/api/questions/{qid}", json={"comparable_question_id": target})


def audit_rows(qid):
    with admin_tx() as c:
        return c.execute("select old_value, new_value from audit_log where what = %s",
                         (f"question:{qid}.comparable_question_id",)).fetchall()


def test_set_and_clear_with_audit(two):
    w, a, b, _ = two
    r = patch(w, b["2"], a["2"])
    assert r.status_code == 200, r.text
    assert r.json()["comparable_question_id"] == a["2"]
    again = patch(w, b["2"], a["2"])  # no change: no new audit row
    assert again.status_code == 200
    assert [(x["old_value"], x["new_value"]) for x in audit_rows(b["2"])] == [(None, a["2"])]
    cleared = patch(w, b["2"], None)
    assert cleared.status_code == 200 and cleared.json()["comparable_question_id"] is None
    assert [(x["old_value"], x["new_value"]) for x in audit_rows(b["2"])] == [(None, a["2"]), (a["2"], None)]


def test_layout_shows_the_link(two):
    w, a, b, _ = two
    with admin_tx() as c:
        t2 = c.execute("select test_id from questions where id = %s", (b["2"],)).fetchone()["test_id"]
    assert patch(w, b["2"], a["2"]).status_code == 200
    got = {q["id"]: q["comparable_question_id"] for q in w.client.get(f"/api/tests/{t2}/layout").json()["questions"]}
    assert got[b["2"]] == a["2"] and got[b["1"]] is None


def test_link_works_after_the_test_is_approved(two):
    w, a, b, _ = two
    with admin_tx() as c:
        c.execute("update tests set status = 'approved' where class_id = (select class_id from tests where id = %s)",
                  (w.test_id,))
    assert patch(w, b["2"], a["2"]).status_code == 200


@pytest.mark.parametrize("case", ["self", "same_test", "other_class", "other_type"])
def test_bad_links_are_422(two, case):
    w, a, b, other = two
    qid, target = {
        "self": (b["2"], b["2"]),
        "same_test": (b["2"], b["4"]),
        "other_class": (b["2"], other["2"]),
        "other_type": (b["2"], a["1"]),
    }[case]
    r = patch(w, qid, target)
    assert r.status_code == 422, r.text
    assert audit_rows(qid) == []


def test_other_teachers_question_is_404(two, make_client, db):
    w, a, b, _ = two
    stranger = make_client("x")
    theirs = build_world(db, students=1, status="printed", client=stranger)
    mine = _questions(stranger, theirs.test_id)
    # the stranger cannot change my question, and I cannot link to theirs
    assert stranger.patch(f"/api/questions/{b['2']}", json={"comparable_question_id": mine["2"]}).status_code == 404
    assert patch(w, b["2"], mine["2"]).status_code == 404
    assert patch(w, b["2"], "00000000-0000-0000-0000-000000000000").status_code == 404
    assert audit_rows(b["2"]) == []
