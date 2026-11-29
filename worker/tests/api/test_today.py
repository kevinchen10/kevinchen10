"""GET /api/classes/{id}/today: what needs the teacher, and a note for each skill. Read only."""
import pytest
from test_dashboard import build

from gradeapp.db.conn import admin_tx


@pytest.fixture
def w(client_a):
    return build(client_a)


def today(w):
    r = w.client.get(f"/api/classes/{w.cid}/today")
    assert r.status_code == 200, r.text
    return r.json()


def kinds(d):
    return [(n["kind"], n["test_title"]) for n in d["needs"]]


def test_a_class_with_only_approved_tests_offers_the_exports_and_the_skill_notes(w):
    d = today(w)
    assert d["class_name"] == "P1"
    assert d["target_set"] is True and d["meets_target_pct"] == 80
    assert kinds(d) == [("export", "T1"), ("export", "T2")]
    notes = {n["skill_id"]: n for n in d["skills"]}
    alg, geo = notes[w.skill["Alg"]], notes[w.skill["Geo"]]
    # Question 1 and 5 are linked as the same check: growth. Geo has no link: none.
    assert alg["growth"]["from_pct"] == 33.3 and alg["growth"]["to_pct"] == 100.0
    assert alg["growth"]["since_title"] == "T1" and alg["growth"]["since_test_id"] == str(w.test1)
    assert alg["tests"] == 2
    assert geo["growth"] is None and geo["tests"] == 1


def test_needs_come_in_priority_order_and_only_when_true(w):
    with admin_tx() as c:
        t = w.tid
        ans = c.execute("select a.id from answers a join copies cp on cp.id = a.copy_id where cp.test_id = %s limit 2",
                        (w.test3,)).fetchall()
        for a in ans:
            c.execute("insert into review_items (teacher_id, test_id, answer_id, reason) values (%s,%s,%s,'reading_check')",
                      (t, w.test3, a["id"]))
        c.execute("update batches set status = 'failed', upload_file = 'x' where test_id = %s", (w.test3,))
        k = c.execute("insert into tests (teacher_id, class_id, title, status) values (%s,%s,'T4','printed') returning id",
                      (t, w.cid)).fetchone()["id"]
        c.execute("insert into tests (teacher_id, class_id, title, status) values (%s,%s,'T5','draft')", (t, w.cid))
    d = today(w)
    assert kinds(d) == [("review", "T3"), ("batch", "T3"), ("key", "T4"), ("export", "T1"), ("export", "T2")]
    review = d["needs"][0]
    assert review["count"] == 2 and review["test_id"] == str(w.test3)
    assert d["needs"][1]["batch_id"] is not None
    assert d["needs"][2]["test_id"] == str(k)
    # A done review item is not counted.
    with admin_tx() as c:
        c.execute("update review_items set status = 'done' where test_id = %s", (w.test3,))
    assert [n for n in today(w)["needs"] if n["kind"] == "review"] == []


def test_a_batch_that_is_fine_is_not_a_need(w):
    with admin_tx() as c:
        c.execute("update batches set status = 'processing', claimed_at = now() where test_id = %s", (w.test3,))
    assert not [n for n in today(w)["needs"] if n["kind"] == "batch"]


def test_an_empty_class_needs_nothing(client_a):
    cid = client_a.post("/api/classes", json={"name": "Empty", "subject": "Math"}).json()["id"]
    d = client_a.get(f"/api/classes/{cid}/today").json()
    assert d["needs"] == [] and d["skills"] == [] and d["target_set"] is False


def test_today_writes_nothing(w):
    def snapshot():
        with admin_tx() as c:
            return [c.execute(f"select count(*) n from {t} where teacher_id = %s", (w.tid,)).fetchone()["n"]
                    for t in ("tests", "batches", "review_items", "clarifications", "audit_log", "scores")]
    before = snapshot()
    today(w)
    assert snapshot() == before


def test_another_teacher_sees_nothing(w, client_b):
    assert client_b.get(f"/api/classes/{w.cid}/today").status_code == 404
    other = client_b.post("/api/classes", json={"name": "Mine", "subject": "Math"}).json()["id"]
    assert client_b.get(f"/api/classes/{other}/today").json()["needs"] == []


def test_sign_in_needed(w, client):
    assert client.get(f"/api/classes/{w.cid}/today").status_code == 401


def test_exporting_a_test_takes_it_off_the_list_once_and_audits_once(w):
    assert kinds(today(w)) == [("export", "T1"), ("export", "T2")]
    url = f"/api/tests/{w.test1}/export.csv"
    assert w.client.get(url).status_code == 200
    assert kinds(today(w)) == [("export", "T2")]
    with admin_tx() as c:
        first = c.execute("select exported_at from tests where id = %s", (w.test1,)).fetchone()["exported_at"]
        n = c.execute("select count(*) n from audit_log where what = %s", (f"test:{w.test1}.exported",)).fetchone()["n"]
    assert first is not None and n == 1
    assert w.client.get(url).status_code == 200  # a second download changes nothing
    with admin_tx() as c:
        again = c.execute("select exported_at from tests where id = %s", (w.test1,)).fetchone()["exported_at"]
        n2 = c.execute("select count(*) n from audit_log where what = %s", (f"test:{w.test1}.exported",)).fetchone()["n"]
    assert again == first and n2 == 1


def test_a_refused_export_records_nothing(w):
    with admin_tx() as c:
        c.execute("update tests set status = 'grading' where id = %s", (w.test2,))
    assert w.client.get(f"/api/tests/{w.test2}/export.csv").status_code == 409
    with admin_tx() as c:
        assert c.execute("select exported_at from tests where id = %s", (w.test2,)).fetchone()["exported_at"] is None
