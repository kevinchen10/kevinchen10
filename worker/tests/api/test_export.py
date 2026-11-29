import csv
import io
from decimal import Decimal

import pytest
from grade_world import GW, build, grade, reset

from gradeapp.config import get_settings
from gradeapp.db.conn import admin_tx
from gradeapp.export.csv_export import _num, safe_cell, safe_filename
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


def _scanned_student(c, gw):
    """A student with a used page and a copy that is not absent. Earlier tests change other students."""
    return c.execute(
        "select r.student_code from roster r join copies cp on cp.student_code = r.student_code and cp.test_id = %s "
        "where not cp.absent and exists (select 1 from pages p where p.copy_id = cp.id and p.flag = 'ok') "
        "order by r.student_code limit 1", (gw.w.test_id,)).fetchone()["student_code"]


def _approve(gw):
    return gw.w.client.post(f"/api/tests/{gw.w.test_id}/approve")


def test_approval_info_is_a_read(gw):
    url = f"/api/tests/{gw.w.test_id}/approval"
    before = gw.w.client.get(url).json()
    assert before["missing_answers"] is None and before["status"] != "approved"
    _resolve_all(gw)
    assert _approve(gw).status_code == 200
    after = gw.w.client.get(url).json()
    assert after["status"] == "approved" and isinstance(after["missing_answers"], int)
    with admin_tx() as c:
        n = c.execute("select count(*) n from audit_log where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"]
    assert gw.w.client.get(url).json() == after
    with admin_tx() as c:
        assert c.execute("select count(*) n from audit_log where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"] == n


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
        # Absent or never scanned: nothing was possible to earn on this test, so possible is empty too.
        assert (by[code]["1"], by[code]["2"], by[code]["total"], by[code]["possible"]) == ("", "", "", "")


def test_other_teacher_cannot_approve_or_export(gw, client_b):
    assert client_b.post(f"/api/tests/{gw.w.test_id}/approve").status_code == 404
    assert client_b.get(f"/api/tests/{gw.w.test_id}/export.csv").status_code == 404
    assert gw.w.client.post("/api/tests/00000000-0000-0000-0000-000000000000/approve").status_code == 404


def test_cell_safety_and_filename():
    assert [safe_cell(x) for x in ("=1+1", "+a", "-b", "@c", "\tx", "\rx", "Ann", "O'Neil")] == [
        "'=1+1", "'+a", "'-b", "'@c", "'\tx", "'\rx", "Ann", "O'Neil"]
    assert safe_filename('Test "1"/..\\x\r\n', 2) == "Test _1_.._x_ v2.csv"
    assert safe_filename("../a/b", 1) == "_a_b v1.csv"
    assert safe_filename('a"b', 1) == "a_b v1.csv"
    assert safe_filename("???", 3) == "_ v3.csv"
    assert safe_filename("", 3) == "test v3.csv"
    # Numbers are never prefixed, even zero or a negative total.
    assert [_num(Decimal(x)) for x in ("0", "-1", "2.50", "3")] == ["0", "-1", "2.5", "3"]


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


def test_approve_refused_right_after_regrade_prepare(gw):
    _resolve_all(gw)
    from gradeapp.db.conn import teacher_tx
    from gradeapp.grading.regrade import prepare_regrade
    with teacher_tx(gw.teacher_id) as conn:
        assert prepare_regrade(conn, gw.w.test_id, gw.teacher_id)  # committed, job not run yet
    r = _approve(gw)
    assert r.status_code == 409 and r.json()["detail"] == "A batch is not graded yet"


def test_grade_job_after_approval_does_nothing(gw):
    from gradeapp.tasks import jobs
    _resolve_all(gw)
    assert _approve(gw).status_code == 200
    with admin_tx() as c:
        before = c.execute("select count(*) n from scores where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"]
        c.execute("update batches set status = 'ready' where id = %s", (gw.batch_id,))
    assert jobs.grade_batch_job(gw.batch_id, str(gw.teacher_id)) == "ready"
    with admin_tx() as c:
        n = c.execute("select count(*) n from scores where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"]
        t = c.execute("select status from tests where id = %s", (gw.w.test_id,)).fetchone()["status"]
        items = c.execute("select count(*) n from review_items where status = 'open' and teacher_id = %s",
                          (gw.teacher_id,)).fetchone()["n"]
    assert (n, t, items) == (before, "approved", 0)


def test_approve_refused_with_non_final_score(gw):
    _resolve_all(gw)
    with admin_tx() as c:
        sid = c.execute("select id from scores where teacher_id = %s limit 1", (gw.teacher_id,)).fetchone()["id"]
        c.execute("update scores set state = 'proposed' where id = %s", (sid,))
    r = _approve(gw)
    assert r.status_code == 409 and r.json()["detail"] == "Some answers have no final grade: 1"


def test_missing_answer_is_empty_not_zero(gw):
    _resolve_all(gw)
    with admin_tx() as c:
        code = _scanned_student(c, gw)
        copy = c.execute("select id from copies where student_code = %s and test_id = %s", (code, gw.w.test_id)).fetchone()["id"]
        ans = c.execute("select id from answers where copy_id = %s and question_id = %s", (copy, gw.qid["2"])).fetchone()["id"]
        c.execute("delete from readings where crop_id in (select c.id from crops c join template_boxes tb "
                  "on tb.id = c.template_box_id join pages p on p.id = c.page_id "
                  "where p.copy_id = %s and tb.question_id = %s and tb.box_type = 'final')", (copy, gw.qid["2"]))
        c.execute("delete from scores where answer_id = %s", (ans,))
        c.execute("update scores set points = 1 where answer_id in (select id from answers where copy_id = %s and question_id = %s)",
                  (copy, gw.qid["1"]))
    r = _approve(gw)
    assert r.status_code == 200 and r.json() == {"id": gw.w.test_id, "status": "approved", "missing_answers": 1, "missing_pages": 0}
    rows = {x["student_code"]: x for x in csv.DictReader(io.StringIO(
        gw.w.client.get(f"/api/tests/{gw.w.test_id}/export.csv").text))}
    # Q2 is missing, so its 2 points are not in possible either (missing is not wrong).
    assert (rows[code]["1"], rows[code]["2"], rows[code]["total"], rows[code]["possible"]) == ("1", "", "1", "1")


def test_second_copy_without_used_pages_does_not_win(gw):
    _resolve_all(gw)
    with admin_tx() as c:
        code = _scanned_student(c, gw)
        tid = c.execute("select teacher_id from tests where id = %s", (gw.w.test_id,)).fetchone()["teacher_id"]
        # A second copy of the same student: its only page is a rejected duplicate_student page.
        extra = c.execute("insert into copies (teacher_id, test_id, student_code, copy_code) values (%s, %s, %s, 'ZZ-extra') returning id",
                          (tid, gw.w.test_id, code)).fetchone()["id"]
        c.execute("insert into pages (teacher_id, batch_id, page_index, copy_id, page_number, flag) values (%s, %s, 999, %s, 1, 'duplicate_student')",
                  (tid, gw.batch_id, extra))
        used = c.execute("select id from copies where student_code = %s and test_id = %s and id <> %s",
                         (code, gw.w.test_id, extra)).fetchone()["id"]
        sc = c.execute("select coalesce(sum(s.points), 0) t from scores s join answers a on a.id = s.answer_id where a.copy_id = %s",
                       (used,)).fetchone()["t"]
    assert _approve(gw).status_code == 200
    rows = {x["student_code"]: x for x in csv.DictReader(io.StringIO(
        gw.w.client.get(f"/api/tests/{gw.w.test_id}/export.csv").text))}
    assert Decimal(rows[code]["total"]) == sc and rows[code]["total"] != ""


def _extra_batch(gw, status, hours_old=0):
    with admin_tx() as c:
        tid = c.execute("select teacher_id from tests where id = %s", (gw.w.test_id,)).fetchone()["teacher_id"]
        return str(c.execute(
            "insert into batches (teacher_id, test_id, kind, status, created_at, claimed_at) "
            "values (%s, %s, 'students', %s, now() - make_interval(hours => %s), now() - make_interval(hours => %s)) returning id",
            (tid, gw.w.test_id, status, hours_old, hours_old)).fetchone()["id"])


def test_discard_failed_batch_unblocks_approve(gw):
    _resolve_all(gw)
    bad = _extra_batch(gw, "failed")
    r = _approve(gw)
    assert r.status_code == 409 and r.json()["detail"] == "A batch is not graded yet"
    r = gw.w.client.post(f"/api/batches/{bad}/discard")
    assert r.status_code == 200 and r.json() == {"id": bad, "status": "discarded"}
    with admin_tx() as c:
        aud = c.execute("select new_value from audit_log where what = %s", (f"batch:{bad}.status",)).fetchall()
    assert [a["new_value"] for a in aud] == ["discarded"]
    assert _approve(gw).status_code == 200
    assert gw.w.client.get(f"/api/tests/{gw.w.test_id}/export.csv").status_code == 200


def test_discard_stuck_batch_and_refusals(gw):
    c = gw.w.client
    assert c.post(f"/api/batches/{gw.batch_id}/discard").status_code == 409  # graded
    fresh = _extra_batch(gw, "processing", 1)
    assert c.post(f"/api/batches/{fresh}/discard").status_code == 409  # still running
    stuck = _extra_batch(gw, "processing", 25)
    assert c.post(f"/api/batches/{stuck}/discard").status_code == 200
    assert c.post(f"/api/batches/{stuck}/discard").status_code == 409  # already discarded
    assert c.post("/api/batches/00000000-0000-0000-0000-000000000000/discard").status_code == 404


def test_discard_keeps_work_that_a_live_batch_feeds(gw):
    bad = _extra_batch(gw, "failed")
    with admin_tx() as c:
        row = c.execute(
            "select a.id as answer_id, a.copy_id, tb.id as box, tb.page, p.teacher_id from answers a "
            "join template_boxes tb on tb.question_id = a.question_id "
            "join pages p on p.copy_id = a.copy_id and p.batch_id = %s and p.flag = 'ok' "
            "where a.question_id = %s and tb.box_type = 'final' "
            # The test needs an answer that has a score. Some students have none (a reader
            # disagreement). Without a filter and an order, `limit 1` picks any row.
            "and exists (select 1 from scores s where s.answer_id = a.id) "
            "order by a.id limit 1", (gw.batch_id, gw.qid["2"])).fetchone()
        pid = c.execute(
            "insert into pages (teacher_id, batch_id, page_index, copy_id, page_number, flag) "
            "values (%s, %s, 998, %s, %s, 'ok') returning id", (row["teacher_id"], bad, row["copy_id"], row["page"])
        ).fetchone()["id"]
        c.execute("insert into crops (teacher_id, page_id, template_box_id) values (%s, %s, %s)",
                  (row["teacher_id"], pid, row["box"]))
        before = c.execute("select count(*) n from scores where answer_id = %s", (row["answer_id"],)).fetchone()["n"]
        c.execute("insert into review_items (teacher_id, test_id, answer_id, reason) values (%s, %s, %s, 'spot_check') "
                  "on conflict do nothing", (row["teacher_id"], gw.w.test_id, row["answer_id"]))
    assert before > 0
    assert gw.w.client.post(f"/api/batches/{bad}/discard").status_code == 200
    with admin_tx() as c:
        n = c.execute("select count(*) n from scores where answer_id = %s", (row["answer_id"],)).fetchone()["n"]
        items = c.execute("select count(*) n from review_items where answer_id = %s and reason = 'spot_check' and status = 'open'",
                          (row["answer_id"],)).fetchone()["n"]
    assert (n, items) == (before, 1)


def test_discard_refuses_key_batch(gw):
    with admin_tx() as c:
        tid = c.execute("select teacher_id from tests where id = %s", (gw.w.test_id,)).fetchone()["teacher_id"]
        kid = str(c.execute("insert into batches (teacher_id, test_id, kind, status) values (%s, %s, 'key', 'failed') returning id",
                            (tid, gw.w.test_id)).fetchone()["id"])
    assert gw.w.client.post(f"/api/batches/{kid}/discard").status_code == 409


def test_never_scanned_page_exports_empty_and_is_counted(db):
    """B-I3: questions on a page that was never scanned are empty in the CSV, not 0 (R21)."""
    from scan_world import build_world, scan_pdf
    w = build_world(db, students=2)
    r = w.client.post(f"/api/tests/{w.test_id}/batches",
                      files={"file": ("s.pdf", scan_pdf(w, [0, 1], drop={(1, 2)}), "application/pdf")})
    assert r.status_code == 200, r.text
    bid = r.json()["id"]
    with admin_tx() as c:  # every scanned answer gets 1 final point per part
        c.execute("insert into scores (teacher_id, answer_id, rubric_part_id, points, source, decision_kind, state) "
                  "select a.teacher_id, a.id, rp.id, 1, 'teacher', 'computational_correct', 'final' "
                  "from answers a join copies cp on cp.id = a.copy_id join rubric_parts rp on rp.question_id = a.question_id "
                  "where cp.test_id = %s", (w.test_id,))
        c.execute("update batches set status = 'graded' where id = %s", (bid,))
        c.execute("update tests set status = 'grading' where id = %s", (w.test_id,))
    r = w.client.post(f"/api/tests/{w.test_id}/approve")
    assert r.status_code == 200, r.text
    assert r.json()["missing_pages"] == 1
    assert w.client.get(f"/api/tests/{w.test_id}/approval").json()["missing_pages"] == 1
    rows = {x["student_code"]: x for x in csv.DictReader(io.StringIO(
        w.client.get(f"/api/tests/{w.test_id}/export.csv").text))}
    lost = rows[w.students[1]]
    # Page 2 was never scanned: possible counts only the page-1 questions (Q1 = 1 point, Q2 = 3), so
    # total / possible is fair. The full paper has all four questions: 1 + 3 + 1 + 2 = 7.
    assert (lost["1"], lost["2"], lost["3"], lost["4"], lost["total"], lost["possible"]) == ("1", "1", "", "", "2", "4")
    full = rows[w.students[0]]
    assert (full["3"], full["4"], full["total"], full["possible"]) == ("1", "1", "4", "7")


def test_discard_audits_each_score_it_removes(gw):
    """B-I6: discard deletes the scores that only this batch fed, with one audit row for each answer."""
    bad = _extra_batch(gw, "failed")
    with admin_tx() as c:
        row = c.execute(
            "select a.id as answer_id, a.copy_id, tb.id as box, tb.page, p.teacher_id from answers a "
            "join template_boxes tb on tb.question_id = a.question_id "
            "join pages p on p.copy_id = a.copy_id and p.batch_id = %s and p.flag = 'ok' "
            "where a.question_id = %s and tb.box_type = 'final' "
            "and exists (select 1 from scores s where s.answer_id = a.id and s.source <> 'teacher') "
            "order by a.id limit 1", (gw.batch_id, gw.qid["2"])).fetchone()
        old = {str(r["rubric_part_id"]): float(r["points"]) for r in c.execute(
            "select rubric_part_id, points from scores where answer_id = %s", (row["answer_id"],))}
        pid = c.execute(
            "insert into pages (teacher_id, batch_id, page_index, copy_id, page_number, flag) "
            "values (%s, %s, 997, %s, %s, 'ok') returning id", (row["teacher_id"], bad, row["copy_id"], row["page"])
        ).fetchone()["id"]
        c.execute("insert into crops (teacher_id, page_id, template_box_id) values (%s, %s, %s)",
                  (row["teacher_id"], pid, row["box"]))
        # Only the bad batch feeds this answer now.
        main = [r["id"] for r in c.execute("update pages set flag = 'duplicate' where batch_id = %s and copy_id = %s "
                                           "and flag = 'ok' returning id", (gw.batch_id, row["copy_id"]))]
    try:
        r = gw.w.client.post(f"/api/batches/{bad}/discard")
        assert r.status_code == 200, r.text
        with admin_tx() as c:
            n = c.execute("select count(*) n from scores where answer_id = %s", (row["answer_id"],)).fetchone()["n"]
            aud = c.execute("select actor, old_value, new_value from audit_log where answer_id = %s and what = 'answer.score' "
                            "and new_value = 'null'::jsonb", (row["answer_id"],)).fetchall()
        assert n == 0
        assert [(a["old_value"], a["new_value"]) for a in aud] == [({"points": old}, None)]
    finally:
        with admin_tx() as c:
            c.execute("update pages set flag = 'ok' where id = any(%s)", (main,))
