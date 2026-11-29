import csv
import io

import pytest
from grade_world import GW, build, grade, reset

from gradeapp.config import get_settings
from gradeapp.db.conn import admin_tx
from gradeapp.export.csv_export import safe_cell, safe_filename
from gradeapp.gate import repo
from gradeapp.gate.machine import GateState


@pytest.fixture(scope="module")
def _gw(db):
    return build(db)


@pytest.fixture
def gw(_gw) -> GW:
    reset(_gw)
    grade(_gw)
    return _gw


def _open_items(gw):
    r = gw.w.client.get(f"/api/tests/{gw.w.test_id}/review")
    assert r.status_code == 200, r.text
    return [i for g in r.json()["groups"] for i in g["items"]]


def _resolve_all(gw):
    """Resolve every open item until none are left. Points are 0 for each part."""
    for _ in range(5):
        items = _open_items(gw)
        if not items:
            return
        for item in items:
            body = {"action": "set", "points_by_part": {p["id"]: 0 for p in item["parts"]}}
            if item["reason"] == "reading_check":
                body = {"action": "set", "latex": "7"}
            elif item["reason"] == "mc_conflict":
                body = {"action": "set", "letter": "B"}
            r = gw.w.client.post(f"/api/review-items/{item['review_item_id']}/resolve", json=body)
            assert r.status_code in (200, 409), r.text
    assert _open_items(gw) == []


def _approve(gw):
    return gw.w.client.post(f"/api/tests/{gw.w.test_id}/approve")


def test_export_before_approve_is_refused(gw):
    r = gw.w.client.get(f"/api/tests/{gw.w.test_id}/export.csv")
    assert r.status_code == 409 and r.json()["detail"] == "Approve the test first"


def test_approve_refused_with_open_items(gw):
    n = len(_open_items(gw))
    assert n > 0
    r = _approve(gw)
    assert r.status_code == 409 and r.json()["detail"] == f"Open review items: {n}"
    with admin_tx() as c:
        assert c.execute("select status from tests where id = %s", (gw.w.test_id,)).fetchone()["status"] == "grading"


def test_approve_refused_while_batch_is_busy(gw):
    _resolve_all(gw)
    with admin_tx() as c:
        c.execute("update batches set status = 'processing' where id = %s", (gw.batch_id,))
    try:
        r = _approve(gw)
        assert r.status_code == 409 and r.json()["detail"] == "A batch is still being processed"
    finally:
        with admin_tx() as c:
            c.execute("update batches set status = 'ready' where id = %s", (gw.batch_id,))


def test_approve_then_export(gw):
    _resolve_all(gw)
    r = _approve(gw)
    assert r.status_code == 200 and r.json()["status"] == "approved"
    assert _approve(gw).status_code == 200  # a repeat does nothing
    with admin_tx() as c:
        aud = c.execute("select old_value, new_value from audit_log where what = %s",
                        (f"test:{gw.w.test_id}.status",)).fetchall()
    assert len(aud) == 1 and aud[0]["new_value"] == "approved"

    r = gw.w.client.get(f"/api/tests/{gw.w.test_id}/export.csv")
    assert r.status_code == 200
    assert r.headers["content-type"] == "text/csv; charset=utf-8"
    assert r.headers["cache-control"] == "private, no-store"
    assert r.headers["content-disposition"].startswith('attachment; filename="') and ".csv" in r.headers["content-disposition"]
    rows = list(csv.reader(io.StringIO(r.text)))
    assert rows[0] == ["student_name", "student_code", "1", "2", "total", "possible"]
    assert len(rows) == 7
    assert all(row[-1] == "3" for row in rows[1:])
    # Every item was set to 0, so scores are the confirmed ones only. Totals equal the sum of the cells.
    for row in rows[1:]:
        assert float(row[4]) == float(row[2]) + float(row[3])
    # No unresolved score leaks: a final score is the only source.
    with admin_tx() as c:
        n = c.execute("select count(*) n from scores where state <> 'final' and teacher_id = %s", (gw.teacher_id,)).fetchone()["n"]
    assert n == 0


def test_totals_exact_with_absent_and_unscanned(gw):
    _resolve_all(gw)
    with admin_tx() as c:
        codes = [r["student_code"] for r in c.execute(
            "select student_code from roster where class_id = (select class_id from tests where id = %s) order by name, student_code",
            (gw.w.test_id,))]
        # Set known final scores: student 0 gets 1 + 2, student 1 gets 0 + 1.
        for code, (a, parts2) in ((codes[0], (1, [1, 1])), (codes[1], (0, [0, 1]))):
            cid = c.execute("select id from copies where student_code = %s and test_id = %s", (code, gw.w.test_id)).fetchone()["id"]
            a1 = c.execute("select id from answers where copy_id = %s and question_id = %s", (cid, gw.qid["1"])).fetchone()
            a2 = c.execute("select id from answers where copy_id = %s and question_id = %s", (cid, gw.qid["2"])).fetchone()
            p1 = gw.parts["1"][0]
            c.execute("update scores set points = %s where answer_id = %s and rubric_part_id = %s", (a, a1["id"], p1))
            for part, pts in zip(gw.parts["2"], parts2):
                c.execute("update scores set points = %s where answer_id = %s and rubric_part_id = %s", (pts, a2["id"], part))
        # Student 2 is absent. Student 3 has no scanned copy at all.
        c.execute("update copies set absent = true where student_code = %s and test_id = %s", (codes[2], gw.w.test_id))
        c.execute("delete from pages where copy_id = (select id from copies where student_code = %s and test_id = %s)",
                  (codes[3], gw.w.test_id))
    assert _approve(gw).status_code == 200
    rows = list(csv.DictReader(io.StringIO(gw.w.client.get(f"/api/tests/{gw.w.test_id}/export.csv").text)))
    by = {r["student_code"]: r for r in rows}
    assert (by[codes[0]]["1"], by[codes[0]]["2"], by[codes[0]]["total"], by[codes[0]]["possible"]) == ("1", "2", "3", "3")
    assert (by[codes[1]]["1"], by[codes[1]]["2"], by[codes[1]]["total"]) == ("0", "1", "1")
    for code in (codes[2], codes[3]):
        assert (by[code]["1"], by[code]["2"], by[code]["total"], by[code]["possible"]) == ("", "", "", "3")


def test_other_teacher_cannot_approve_or_export(gw, client_b):
    assert client_b.post(f"/api/tests/{gw.w.test_id}/approve").status_code == 404
    assert client_b.get(f"/api/tests/{gw.w.test_id}/export.csv").status_code == 404
    assert gw.w.client.post("/api/tests/00000000-0000-0000-0000-000000000000/approve").status_code == 404


def test_cell_safety_and_filename():
    assert [safe_cell(x) for x in ("=1+1", "+a", "-b", "@c", "\tx", "\rx", "Ann", "O'Neil")] == [
        "'=1+1", "'+a", "'-b", "'@c", "'\tx", "'\rx", "Ann", "O'Neil"]
    assert safe_filename('Test "1"/..\\x\r\n', 2) == "Test _1_ _x_ v2.csv" or safe_filename('Test "1"/..\\x\r\n', 2).endswith(" v2.csv")
    assert "/" not in safe_filename("../a/b", 1) and "\"" not in safe_filename('a"b', 1)
    assert safe_filename("???", 3) == "_ v3.csv" or safe_filename("???", 3).endswith("v3.csv")


def test_csv_escapes_names(gw):
    _resolve_all(gw)
    with admin_tx() as c:
        c.execute("update roster set name = %s where class_id = (select class_id from tests where id = %s) "
                  "and student_code = (select min(student_code) from roster where class_id = (select class_id from tests where id = %s))",
                  ('=HYPERLINK("x"), Lee', gw.w.test_id, gw.w.test_id))
    assert _approve(gw).status_code == 200
    text = gw.w.client.get(f"/api/tests/{gw.w.test_id}/export.csv").text
    names = [r["student_name"] for r in csv.DictReader(io.StringIO(text))]
    assert '\'=HYPERLINK("x"), Lee' in names


def test_gate_lists_three_kinds(client_a, db):
    r = client_a.get("/api/gate")
    assert r.status_code == 200
    g = r.json()
    assert [x["decision_kind"] for x in g] == ["mc_letter", "computational_correct", "partial_credit"]
    s = get_settings()
    assert all(x["state"] == "review" and x["agreement_rate"] is None and x["spot_checks"] == 0 for x in g)
    assert g[0]["thresholds"] == {"min_decisions": s.gate_min_decisions, "min_agreement": s.gate_min_agreement,
                                  "spot_rate": s.gate_spot_rate, "demote_window": s.gate_demote_window,
                                  "demote_disagreements": s.gate_demote_disagreements}


def test_gate_counts(gw):
    with admin_tx() as c:
        c.execute("delete from gate_state where teacher_id = %s", (gw.teacher_id,))
    from gradeapp.db.conn import teacher_tx
    with teacher_tx(gw.teacher_id) as conn:
        repo.save_state(conn, "mc_letter", GateState("auto", 20, 19, (True, False, True, False, False), None))
    g = {x["decision_kind"]: x for x in gw.w.client.get("/api/gate").json()}
    mc = g["mc_letter"]
    assert (mc["state"], mc["decisions"], mc["agreements"], mc["agreement_rate"]) == ("auto", 20, 19, 0.95)
    assert (mc["spot_checks"], mc["spot_disagreements"]) == (5, 3)
    assert g["partial_credit"]["agreement_rate"] is None


def test_gate_needs_sign_in(client):
    assert client.get("/api/gate").status_code == 401
