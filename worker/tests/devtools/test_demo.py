"""The demo seed makes a class that shows real content on every dashboard screen."""
import random

import pytest
from fastapi.testclient import TestClient

from gradeapp.api.app import create_app
from gradeapp.db.conn import admin_tx
from gradeapp.devtools import demo, demo_data


def _counts(info):
    with admin_tx() as c:
        tid = c.execute("select teacher_id from classes where id = %s", (info.class_id,)).fetchone()["teacher_id"]
        return {t: c.execute(f"select count(*) as n from {t} where teacher_id = %s", (tid,)).fetchone()["n"]
                for t in ("roster", "tests", "questions", "rubric_parts", "copies", "answers", "scores",
                          "error_labels")}


@pytest.fixture(scope="module")
def seeded(db):
    info = demo.seed()
    client = TestClient(create_app())
    r = client.post("/api/auth/login", json={"email": info.teacher_email, "password": info.password})
    assert r.status_code == 200, r.text
    return info, client


def dash(seeded, tail):
    info, client = seeded
    r = client.get(f"/api/classes/{info.class_id}/dashboard/{tail}")
    assert r.status_code == 200, r.text
    return r.json()


def test_sign_in_and_class_shape(seeded):
    info, client = seeded
    assert (info.teacher_email, info.password) == ("demo@example.com", "demo-password") and len(info.test_ids) == 3
    cls = client.get(f"/api/classes/{info.class_id}").json()
    assert cls["name"] == "Algebra 1 — Period 3" and cls["subject"] == "math"
    assert float(cls["meets_target_pct"]) == 75 and float(cls["developing_band_pct"]) == 15
    assert len(client.get(f"/api/classes/{info.class_id}/roster").json()) == 24
    tests = {t["title"]: t for t in client.get(f"/api/classes/{info.class_id}/tests").json()}
    assert sorted(t["given_on"] for t in tests.values()) == ["2026-09-18", "2026-10-16", "2026-11-20"]
    assert [client.get(f"/api/tests/{t}").json()["status"] for t in info.test_ids] == ["approved", "approved", "grading"]
    with admin_tx() as c:
        n = c.execute("select count(*) as n from questions where test_id = any(%s)", (info.test_ids,)).fetchone()["n"]
        types = c.execute("select type, count(*) as n from questions where test_id = any(%s) group by 1 order by 1",
                          (info.test_ids,)).fetchall()
    assert n == 16 and [(t["type"], t["n"]) for t in types] == [("computational", 6), ("mc", 10)]


def test_gate_has_a_kind_in_auto(seeded):
    _, client = seeded
    gate = client.get("/api/gate").json()
    assert any(g["state"] == "auto" for g in gate)


def test_test_3_has_open_review_items(seeded):
    info, client = seeded
    groups = client.get(f"/api/tests/{info.test_ids[2]}/review").json()["groups"]
    assert sum(len(g["items"]) for g in groups) > 0
    for done in info.test_ids[:2]:
        assert client.get(f"/api/tests/{done}/review").json()["groups"] == []


def test_skill_overview_has_targets_and_content(seeded):
    body = dash(seeded, "skills")
    assert body["target_set"] is True and body["roster"] == 24
    assert {s["name"] for s in body["skills"]} == set(demo_data.SKILLS)
    assert sum(s["met"] for s in body["skills"]) > 0
    assert sum(s["developing"] + s["review"] for s in body["skills"]) > 0
    assert all(s["sufficient"] > 0 for s in body["skills"])
    assert any(s["limited"] > 0 for s in body["skills"])      # the student absent on test 2
    assert all(s["absent"] >= 1 for s in body["skills"])      # the late joiner has no copy on tests 1 and 2


def test_comparable_progress_has_a_series_of_two_points(seeded):
    series = [g for s in dash(seeded, "progress")["skills"] for g in s["series"]]
    assert any(len(g["points"]) >= 2 for g in series)
    dn = next(s for s in dash(seeded, "progress")["skills"] if s["name"] == "Distributing a negative")
    assert dn["series"] and len(dn["series"][0]["points"]) == 2


def test_only_the_linked_skills_have_a_comparable_series(seeded):
    """Question 4 is not linked (different task each time), so Fractions and Units and rates have history only."""
    with_series = {s["name"] for s in dash(seeded, "progress")["skills"] if s["series"]}
    assert with_series == {"Distributing a negative", "Linear equations"}


def test_error_patterns_include_the_sign_error(seeded):
    found = [e for e in dash(seeded, "errors") if e["label"] == demo_data.SIGN_LABEL]
    counts = sorted(e["count"] for e in found)
    assert counts[-1] >= 3 and len(counts) >= 2 and counts[0] < counts[-1]  # fewer students err on test 2


def _plan():
    return demo_data.plan_class(random.Random(demo_data.SEED))  # the first use of the generator in the demo


def test_student_profile_shows_growth_for_distributing_a_negative(seeded):
    info, client = seeded
    roster = {r["name"]: r["student_code"] for r in client.get(f"/api/classes/{info.class_id}/roster").json()}
    _, sign_group, _ = _plan()
    grew = []
    for i in sign_group:
        p = dash(seeded, f"students/{roster[demo_data.NAMES[i]]}")
        assert "reasoning_vs_execution" in p
        for e in p["earlier_vs_latest"]:
            if e["name"] == "Distributing a negative" and e["growth"] is not None and e["growth"] > 0:
                assert e["limited"] is False and e["latest"]["score_pct"] > e["earlier"]["score_pct"]
                grew.append(i)
    assert grew  # some students of the sign-error group improved


def test_absent_students_follow_the_scan_rule(seeded):
    info, client = seeded
    roster = {r["name"]: r["student_code"] for r in client.get(f"/api/classes/{info.class_id}/roster").json()}
    _, _, (late, gone) = _plan()
    with admin_tx() as c:
        def unscanned(test_id):
            return {r["student_code"] for r in c.execute(
                "select cp.student_code from copies cp where cp.test_id = %s and cp.student_code is not null "
                "and not exists (select 1 from pages p where p.copy_id = cp.id)", (test_id,))}
        t1, t2, t3 = (unscanned(t) for t in info.test_ids)
        flagged = c.execute("select count(*) as n from copies where absent and test_id = any(%s)", (info.test_ids,)).fetchone()["n"]
    late_code, gone_code = roster[demo_data.NAMES[late]], roster[demo_data.NAMES[gone]]
    assert (t1, t2, t3) == ({late_code}, {late_code, gone_code}, set())
    assert flagged == 0  # copies.absent stays unset (R19): absent means no scanned copy
    matrix = dash(seeded, "matrix")
    assert all(cell["absent"] for cell in matrix["cells"][late_code].values())
    assert not any(cell["absent"] for cell in matrix["cells"][gone_code].values())  # has test 1 evidence


def test_audit_rows_exist_for_scores_and_links(seeded):
    info, _ = seeded
    with admin_tx() as c:
        kinds = {r["what"] for r in c.execute("select what from audit_log")}
    assert any(w.endswith(".comparable_question_id") for w in kinds) and "answer.score" in kinds


def test_seed_twice_gives_the_same_counts(seeded, monkeypatch):
    # A smaller class keeps this test short. It runs last: the reset removes the class of the other tests.
    monkeypatch.setattr(demo_data, "NAMES", demo_data.NAMES[:9])
    first = demo.seed(reset=True)
    counts = _counts(first)
    again = demo.seed(reset=True)
    assert again.class_id != first.class_id and _counts(again) == counts
    assert counts["roster"] == 9 and counts["tests"] == 3
    with admin_tx() as c:
        assert c.execute("select count(*) as n from teachers where email = 'demo@example.com'").fetchone()["n"] == 1
