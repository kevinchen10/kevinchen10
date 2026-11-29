import pytest
from scan_world import build_world, key_scan_pdf, scan_pdf

from gradeapp.db.conn import admin_tx


def _upload(w, pdf, name="scan.pdf", path="batches"):
    return w.client.post(f"/api/tests/{w.test_id}/{path}", files={"file": (name, pdf, "application/pdf")})


def _batch(w, pdf):
    r = _upload(w, pdf)
    assert r.status_code == 200, r.text
    b = w.client.get(f"/api/batches/{r.json()['id']}").json()
    assert b["status"] == "ready", b
    return b


@pytest.fixture(scope="module")
def main(db):
    """Student 1 lost page 2. Student 2 was not scanned at all."""
    w = build_world(db)
    first = _batch(w, scan_pdf(w, [0, 1], drop={(1, 2)}))
    return w, first


@pytest.fixture(scope="module")
def other(db):
    """A second test: its scan pages are from a different test."""
    return build_world(db)


def test_status_counts_missing_and_unscanned(main):
    w, b = main
    assert b["counts"] == {"pages": 3, "ok": 3, "flagged": 0, "copies": 2}
    assert b["flags"] == []
    assert b["missing"] == [{"copy_code": w.copy_codes[w.students[1]], "page": 2}]
    assert b["unscanned"] == [{"copy_code": w.copy_codes[w.students[2]], "student_code": w.students[2]}]
    assert "name" not in str(b)  # codes only
    assert b["est_ai_requests"] > 0
    listed = w.client.get(f"/api/tests/{w.test_id}/batches").json()
    assert [x["id"] for x in listed] == [b["id"]]


def test_est_ai_requests_formula(main):
    w, b = main
    # Student 0: q2 and q4 read (2 comp). Student 1 page 1: q2 read (1 comp). Mc: s0 q1,q3, s1 q1.
    assert b["est_ai_requests"] == 2 * 3 + 3 + round(3 * 0.3 * 3)


def test_wrong_test_pages_are_flagged(main, other):
    w, _ = main
    pdf = scan_pdf(other, [0])  # pages of the other test
    b = _batch(w, pdf)
    assert [f["flag"] for f in b["flags"]] == ["wrong_test", "wrong_test"]
    assert b["counts"]["ok"] == 0


def test_not_a_pdf_is_400(main):
    w, _ = main
    for pdf in (b"hello", b""):
        r = _upload(w, pdf)
        assert r.status_code == 400 and r.json()["detail"] == "File is not a readable PDF"
        r = _upload(w, pdf, path="key-scan")
        assert r.status_code == 400


def test_students_batch_needs_approved_key(db):
    w = build_world(db, students=1, status="printed")
    r = _upload(w, scan_pdf(w, [0]))
    assert r.status_code == 409 and r.json()["detail"] == "Approve the key first"


def test_other_teacher_cannot_see_batch(main, make_client):
    w, b = main
    stranger = make_client("x")
    assert stranger.get(f"/api/batches/{b['id']}").status_code == 404
    assert stranger.get(f"/api/tests/{w.test_id}/batches").status_code == 404
    assert stranger.post(f"/api/batches/{b['id']}/assign", json={"copy_code": "x", "student_code": "y"}).status_code == 404


def test_crop_image_served(main):
    w, b = main
    with admin_tx() as c:
        cid = c.execute("select c.id from crops c join pages p on p.id = c.page_id where p.batch_id = %s limit 1", (b["id"],)).fetchone()["id"]
    r = w.client.get(f"/api/crops/{cid}.png")
    assert r.status_code == 200 and r.content[:4] == b"\x89PNG"


def test_duplicate_page_and_resolve(db):
    w = build_world(db, students=2)
    first = _batch(w, scan_pdf(w, [0, 1]))
    second = _batch(w, scan_pdf(w, [0], seed=5))
    assert [f["flag"] for f in second["flags"]] == ["duplicate", "duplicate"]
    page = second["flags"][0]
    code = w.copy_codes[w.students[0]]
    with admin_tx() as c:
        old = c.execute("select count(*) n from crops c join pages p on p.id = c.page_id where p.batch_id = %s", (first["id"],)).fetchone()["n"]
    assert old == 12
    r = w.client.post(f"/api/batches/{second['id']}/resolve-page", json={"page_id": page["page_id"], "action": "use"})
    assert r.status_code == 200, r.text
    with admin_tx() as c:
        flags = c.execute("select b.id bid, p.flag from pages p join batches b on b.id = p.batch_id join copies cp on cp.id = p.copy_id "
                          "where cp.copy_code = %s and p.page_number = %s", (code, page["page"])).fetchall()
        n_answers = c.execute("select count(*) n from answers a join copies cp on cp.id = a.copy_id where cp.copy_code = %s", (code,)).fetchone()["n"]
    assert sorted((str(r["bid"]) == first["id"], r["flag"]) for r in flags) == [(False, "ok"), (True, "duplicate")]
    assert n_answers == 4  # still one row for each question
    # Ignore the other duplicate page: the flag list gets shorter.
    left = w.client.get(f"/api/batches/{second['id']}").json()["flags"]
    assert len(left) == 1
    r = w.client.post(f"/api/batches/{second['id']}/resolve-page", json={"page_id": left[0]["page_id"], "action": "ignore"})
    assert r.status_code == 200
    after = w.client.get(f"/api/batches/{second['id']}").json()
    assert after["flags"] == [] and after["counts"] == {"pages": 2, "ok": 1, "flagged": 0, "copies": 1}
    with admin_tx() as c:  # the row and the image stay, and the change is in the audit log
        row = c.execute("select flag, scan_image_file from pages where id = %s", (left[0]["page_id"],)).fetchone()
        audits = c.execute("select old_value, new_value from audit_log where what = %s",
                           (f"page:{left[0]['page_id']}.flag",)).fetchall()
        used_audit = c.execute("select count(*) n from audit_log where what like 'page:%%.flag'").fetchone()["n"]
    from gradeapp.storage import get_store
    assert row["flag"] == "ignored" and get_store().exists(row["scan_image_file"])
    assert [(a["old_value"], a["new_value"]) for a in audits] == [("duplicate", "ignored")]
    assert used_audit == 3  # use: 2 rows (new page in, old page out). ignore: 1 row.
    assert w.client.post(f"/api/batches/{second['id']}/resolve-page",
                         json={"page_id": left[0]["page_id"], "action": "use"}).status_code == 409


def test_assign_extra_copy(main):
    w, b = main
    with admin_tx() as c:
        extra = c.execute("select copy_code from copies where test_id = %s and student_code is null and not is_key", (w.test_id,)).fetchone()["copy_code"]
    student = w.students[2]  # already has a printed copy: a second copy is allowed
    assert w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": extra, "student_code": "NOPE"}).status_code == 404
    r = w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": extra, "student_code": student})
    assert r.status_code == 200, r.text
    with admin_tx() as c:
        assert c.execute("select student_code from copies where copy_code = %s", (extra,)).fetchone()["student_code"] == student
        audit = c.execute("select old_value, new_value from audit_log where what like 'copy:%%'").fetchall()
    assert any(a["new_value"] == student and a["old_value"] is None for a in audit)
    # Same student again is fine. Another student: refused.
    assert w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": extra, "student_code": student}).status_code == 200
    r = w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": extra, "student_code": w.students[0]})
    assert r.status_code == 409 and r.json()["detail"] == "This copy already belongs to another student"
    r = w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": w.key_code, "student_code": student})
    assert r.status_code == 409


def test_key_scan_fills_questions(db):
    w = build_world(db, students=1, status="printed")
    r = _upload(w, key_scan_pdf(w), path="key-scan")
    assert r.status_code == 200 and r.json()["status"] == "ready" and r.json()["kind"] == "key"
    with admin_tx() as c:
        qs = {q["label"]: q for q in c.execute("select * from questions where test_id = %s", (w.test_id,))}
        status = c.execute("select status from tests where id = %s", (w.test_id,)).fetchone()["status"]
        answers = c.execute("select count(*) n from answers a join copies cp on cp.id = a.copy_id where cp.test_id = %s", (w.test_id,)).fetchone()["n"]
    assert qs["1"]["correct_answer"] == "A" and qs["3"]["correct_answer"] == "B"
    assert qs["2"]["correct_answer"] == r"\frac{1}{2}" and qs["2"]["expected_steps"] == ["x=2"]
    assert qs["4"]["correct_answer"] == "x=5"
    assert status == "key_review" and answers == 0


def test_key_scan_keeps_teacher_edits(db):
    w = build_world(db, students=1, status="printed")
    with admin_tx() as c:
        c.execute("update questions set correct_answer = 'Z', teacher_edited = true where test_id = %s and label = '1'", (w.test_id,))
    assert _upload(w, key_scan_pdf(w), path="key-scan").status_code == 200
    with admin_tx() as c:
        assert c.execute("select correct_answer from questions where test_id = %s and label = '1'", (w.test_id,)).fetchone()["correct_answer"] == "Z"


def _count(sql, *args):
    with admin_tx() as c:
        return c.execute(sql, args).fetchone()["n"]


def test_failure_on_page_2_keeps_page_1_and_retry_finishes(db, monkeypatch):
    from gradeapp import ingest

    w = build_world(db, students=1)
    real = ingest.read_page_boxes
    calls = []

    def flaky(ctx, *a, **k):
        calls.append(1)
        if len(calls) == 2:
            raise RuntimeError("secret detail from a reader")
        return real(ctx, *a, **k)

    monkeypatch.setattr(ingest, "read_page_boxes", flaky)
    r = _upload(w, scan_pdf(w, [0]))
    assert r.status_code == 200 and r.json()["status"] == "failed"
    bid = r.json()["id"]
    b = w.client.get(f"/api/batches/{bid}").json()
    assert b["counts"]["error"] == "Processing failed. Try again." and b["counts"]["error_type"] == "RuntimeError"
    assert "secret" not in str(b)
    assert _count("select count(*) n from pages where batch_id = %s", bid) == 1  # page 1 is kept
    assert _count("select count(*) n from answers a join copies c on c.id = a.copy_id where c.test_id = %s", w.test_id) == 2

    monkeypatch.setattr(ingest, "read_page_boxes", real)
    r = w.client.post(f"/api/batches/{bid}/retry")
    assert r.status_code == 200 and r.json()["status"] == "ready"
    b = w.client.get(f"/api/batches/{bid}").json()
    assert b["counts"] == {"pages": 2, "ok": 2, "flagged": 0, "copies": 1}
    assert _count("select count(*) n from pages where batch_id = %s", bid) == 2
    assert _count("select count(*) n from answers a join copies c on c.id = a.copy_id where c.test_id = %s", w.test_id) == 4
    assert _count("select count(*) n from crops c join pages p on p.id = c.page_id where p.batch_id = %s", bid) == 6
    assert _count("select count(*) n from (select crop_id, reader from readings group by 1, 2 having count(*) > 1) d") == 0
    # A finished batch cannot be retried.
    assert w.client.post(f"/api/batches/{bid}/retry").status_code == 409


def test_retry_stuck_processing_only_after_30_minutes(db):
    w = build_world(db, students=1)
    bid = _upload(w, scan_pdf(w, [0])).json()["id"]
    with admin_tx() as c:
        c.execute("update batches set status = 'processing', claimed_at = now() where id = %s", (bid,))
    assert w.client.post(f"/api/batches/{bid}/retry").status_code == 409
    with admin_tx() as c:
        c.execute("update batches set claimed_at = now() - interval '31 minutes' where id = %s", (bid,))
    r = w.client.post(f"/api/batches/{bid}/retry")
    assert r.status_code == 200 and r.json()["status"] == "ready"


def test_ingest_does_nothing_unless_processing(db):
    from gradeapp.db.conn import teacher_tx
    from gradeapp.ingest import ingest_batch
    from gradeapp.readers.factory import get_readers
    from gradeapp.config import get_settings
    from gradeapp.storage import get_store

    w = build_world(db, students=1)
    bid = _upload(w, scan_pdf(w, [0])).json()["id"]
    with admin_tx() as c:
        teacher = c.execute("select teacher_id from tests where id = %s", (w.test_id,)).fetchone()["teacher_id"]
        c.execute("delete from pages where batch_id = %s", (bid,))
        c.execute("update batches set status = 'uploaded' where id = %s", (bid,))
    with teacher_tx(teacher) as c:
        ingest_batch(c, bid, get_readers(get_settings()), get_store())
    assert _count("select count(*) n from pages where batch_id = %s", bid) == 0


def test_stale_run_stops_after_retry_claims_and_heartbeat_moves(db, monkeypatch):
    from gradeapp import ingest
    from gradeapp.config import get_settings
    from gradeapp.db.conn import teacher_tx
    from gradeapp.readers.factory import get_readers
    from gradeapp.storage import get_store
    from gradeapp.tasks import jobs

    w = build_world(db, students=1)
    monkeypatch.setattr(jobs, "run", lambda *a: None)  # upload only, no job
    bid = _upload(w, scan_pdf(w, [0])).json()["id"]
    with admin_tx() as c:
        teacher = c.execute("select teacher_id from tests where id = %s", (w.test_id,)).fetchone()["teacher_id"]
        token_a = c.execute("update batches set status = 'processing', claimed_at = clock_timestamp() "
                            "where id = %s returning claimed_at", (bid,)).fetchone()["claimed_at"]
    seen = {}
    real_commit = ingest._commit
    calls = []

    def commit_then_retry(conn, tid):
        real_commit(conn, tid)
        calls.append(1)
        if len(calls) == 2:  # page 1 is committed: now a retry takes the batch (token B)
            with admin_tx() as c:
                seen["after_page1"] = c.execute("select claimed_at from batches where id = %s", (bid,)).fetchone()["claimed_at"]
                seen["b"] = c.execute("update batches set claimed_at = clock_timestamp() where id = %s returning claimed_at",
                                      (bid,)).fetchone()["claimed_at"]

    monkeypatch.setattr(ingest, "_commit", commit_then_retry)
    token = ingest.RunToken(token_a)
    with teacher_tx(teacher) as c:
        done = ingest.ingest_batch(c, bid, get_readers(get_settings()), get_store(), token)
    assert done is False
    assert seen["after_page1"] > token_a  # the heartbeat moved claimed_at forward
    row = _row(bid)
    assert row["status"] == "processing" and row["claimed_at"] == seen["b"]  # run A changed nothing more
    assert _count("select count(*) n from pages where batch_id = %s", bid) == 1
    # Run A's failure handler must not fail run B's batch.
    assert jobs._mark_failed(teacher, __import__("uuid").UUID(bid), token, "RuntimeError") is False
    assert _row(bid)["status"] == "processing"
    assert jobs._mark_failed(teacher, __import__("uuid").UUID(bid), ingest.RunToken(seen["b"]), "RuntimeError") is True
    assert _row(bid)["status"] == "failed"


def _row(bid):
    with admin_tx() as c:
        return c.execute("select status, claimed_at from batches where id = %s", (bid,)).fetchone()


def test_resolve_page_waits_while_processing(main):
    w, b = main
    with admin_tx() as c:
        c.execute("update batches set status = 'processing' where id = %s", (b["id"],))
    try:
        r = w.client.post(f"/api/batches/{b['id']}/resolve-page",
                          json={"page_id": "00000000-0000-0000-0000-000000000000", "action": "ignore"})
        assert r.status_code == 404 or r.status_code == 409
        with admin_tx() as c:
            pid = c.execute("select id from pages where batch_id = %s limit 1", (b["id"],)).fetchone()["id"]
        r = w.client.post(f"/api/batches/{b['id']}/resolve-page", json={"page_id": str(pid), "action": "ignore"})
        assert r.status_code == 409 and r.json()["detail"] == "Wait until processing finishes"
    finally:
        with admin_tx() as c:
            c.execute("update batches set status = 'ready' where id = %s", (b["id"],))


def test_retry_after_the_scan_was_deleted(db):
    w = build_world(db, students=1)
    bid = _upload(w, scan_pdf(w, [0])).json()["id"]
    with admin_tx() as c:
        c.execute("update batches set status = 'failed', upload_file = null where id = %s", (bid,))
    r = w.client.post(f"/api/batches/{bid}/retry")
    assert r.status_code == 409 and r.json()["detail"] == "The scan was deleted. Upload it again."


def test_unassigned_lists_scanned_spare_copies(db):
    w = build_world(db, students=1)
    spare = next(c for c, p in w.pdfs.items() if c != w.key_code and c not in w.copy_codes.values())
    from gradeapp.devtools import synth
    scans = [synth.scanify(w.fill(w.copy_codes[w.students[0]], {}), 1), synth.scanify(w.fill(spare, {}), 2)]
    b = _batch(w, synth.make_batch(scans, 3))
    assert b["unassigned"] == [{"copy_code": spare}]
    r = w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": spare, "student_code": w.students[0]})
    assert r.status_code == 200
    assert w.client.get(f"/api/batches/{b['id']}").json()["unassigned"] == []


def test_resolve_page_refused_while_grading_and_counts_merge(main, other):
    from psycopg.types.json import Jsonb

    from gradeapp.ingest import recompute_counts

    w, _ = main
    b = _batch(w, scan_pdf(other, [0]))
    page = b["flags"][0]["page_id"]
    with admin_tx() as c:
        c.execute("update batches set status = 'grading', counts = counts || %s where id = %s",
                  (Jsonb({"grading_queued": True}), b["id"]))
        before = c.execute("select counts from batches where id = %s", (b["id"],)).fetchone()["counts"]
    r = w.client.post(f"/api/batches/{b['id']}/resolve-page", json={"page_id": page, "action": "ignore"})
    assert r.status_code == 409 and r.json()["detail"] == "Wait until grading ends before you change pages."
    with admin_tx() as c:
        assert c.execute("select counts from batches where id = %s", (b["id"],)).fetchone()["counts"] == before
        counts = recompute_counts(c, b["id"])
        after = c.execute("select counts from batches where id = %s", (b["id"],)).fetchone()["counts"]
    assert after["grading_queued"] is True and after["pages"] == counts["pages"]
