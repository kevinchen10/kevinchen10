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
    assert w.client.get(f"/api/batches/{second['id']}").json()["flags"] == []


def test_assign_extra_copy(main):
    w, b = main
    with admin_tx() as c:
        extra = c.execute("select copy_code from copies where test_id = %s and student_code is null and not is_key", (w.test_id,)).fetchone()["copy_code"]
    student = w.students[2]
    r = w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": extra, "student_code": student})
    assert r.status_code == 409  # that student already has a printed copy
    r = w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": extra, "student_code": "NOPE"})
    assert r.status_code == 404
    # Free the student, then assign.
    with admin_tx() as c:
        c.execute("update copies set student_code = null where copy_code = %s", (w.copy_codes[student],))
    r = w.client.post(f"/api/batches/{b['id']}/assign", json={"copy_code": extra, "student_code": student})
    assert r.status_code == 200, r.text
    with admin_tx() as c:
        assert c.execute("select student_code from copies where copy_code = %s", (extra,)).fetchone()["student_code"] == student
        audit = c.execute("select what, old_value, new_value from audit_log where what like 'copy:%%'").fetchall()
    assert any(a["new_value"] == student and a["old_value"] is None for a in audit)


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


def test_failed_job_marks_batch_failed_and_repeat_is_noop(db, monkeypatch):
    from gradeapp.tasks import jobs

    w = build_world(db, students=1)

    def boom(*a, **k):
        raise RuntimeError("reader down")

    monkeypatch.setattr(jobs, "ingest_batch", boom)
    r = _upload(w, scan_pdf(w, [0]))
    assert r.status_code == 200 and r.json()["status"] == "failed"
    b = w.client.get(f"/api/batches/{r.json()['id']}").json()
    assert b["counts"] == {"error": "reader down"}
    teacher = None
    with admin_tx() as c:
        teacher = c.execute("select teacher_id from tests where id = %s", (w.test_id,)).fetchone()["teacher_id"]
    assert jobs.ingest_batch_job(r.json()["id"], str(teacher)) == "failed"  # not started twice
