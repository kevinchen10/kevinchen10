import pytest
from grade_world import GW, build, grade, reset

from gradeapp.db.conn import admin_tx


@pytest.fixture(scope="module")
def _gw(db):
    return build(db)


@pytest.fixture
def gw(_gw) -> GW:
    reset(_gw)
    grade(_gw)
    return _gw


def _review(gw, reason=None):
    r = gw.w.client.get(f"/api/tests/{gw.w.test_id}/review", params={"reason": reason} if reason else {})
    assert r.status_code == 200, r.text
    return r.json()["groups"]


def _items(gw, reason):
    return [i for g in _review(gw, reason) for i in g["items"]]


def _q(c, sql, *args):
    return c.execute(sql, args).fetchall()


def test_queue_reasons_and_group_order(gw):
    groups = _review(gw)
    assert sorted(len(g["items"]) for g in groups)[-2:] == [2, 2]
    first = groups[0]
    assert first["size"] == 2 and first["is_correct"] is False and first["question_label"] == "2"
    assert all(g["size"] == 1 for g in groups[2:]) and groups[1]["is_correct"] is True
    assert {len(_items(gw, r)) for r in ("reading_check", "mc_conflict", "run_disagreement")} == {1}
    item = _items(gw, "run_disagreement")[0]
    assert len(item["parts"]) == 2 and item["proposal"] == {}
    assert [r["run"] for r in item["runs"]] == [1, 2, 3]
    assert len(item["crop_ids"]) == 2 and item["readings"]
    assert [c["id"] for c in item["crops"]] == item["crop_ids"] and {c["box"] for c in item["crops"]} == {"final", "work"}
    assert "Student" not in str(groups)
    assert gw.w.client.get(f"/api/tests/{gw.w.test_id}/review", params={"reason": "x"}).status_code == 400


def test_label_applies_to_group(gw):
    g = _review(gw)[0]
    r = gw.w.client.post(f"/api/answer-groups/{g['group_id']}/label", json={"label": "Added instead of multiplied"})
    assert r.status_code == 200 and r.json()["answers"] == 2
    with admin_tx() as c:
        rows = _q(c, "select e.label from error_labels e join answers a on a.group_id = e.group_id where e.group_id = %s", g["group_id"])
        audit = _q(c, "select new_value from audit_log where what = %s", f"answer_group:{g['group_id']}.error_label")
    assert [r["label"] for r in rows] == ["Added instead of multiplied"] * 2 and len(audit) == 1
    again = _review(gw)[0]
    assert [i["error_label"] for i in again["items"]] == ["Added instead of multiplied"] * 2
    assert gw.w.client.post(f"/api/answer-groups/{g['group_id']}/label", json={"label": " "}).status_code == 400


def test_group_accept_writes_one_decision_each(gw):
    g = _review(gw)[0]
    r = gw.w.client.post(f"/api/answer-groups/{g['group_id']}/accept")
    assert r.status_code == 200 and (r.json()["accepted"], r.json()["skipped"]) == (2, 0)
    with admin_tx() as c:
        dec = _q(c, "select kind, agreed from decisions where teacher_id = %s", gw.teacher_id)
        sc = _q(c, "select s.source, s.state from scores s join answers a on a.id = s.answer_id where a.group_id = %s", g["group_id"])
        gate = _q(c, "select decisions_count, agreed_count from gate_state where kind = 'partial_credit' and teacher_id = %s", gw.teacher_id)
        done = _q(c, "select 1 from review_items where status = 'done' and teacher_id = %s", gw.teacher_id)
    assert [(d["kind"], d["agreed"]) for d in dec] == [("partial_credit", True)] * 2
    assert {(s["source"], s["state"]) for s in sc} == {("confirmed", "final")} and len(sc) == 4
    assert [(x["decisions_count"], x["agreed_count"]) for x in gate] == [(2, 2)]
    assert len(done) == 2
    assert gw.w.client.post(f"/api/answer-groups/{g['group_id']}/accept").json()["accepted"] == 0  # nothing left


def test_changed_points_are_teacher_scores_with_audit(gw):
    item = next(i for i in _items(gw, "review_state") if i["parts"][0]["name"] == "Setup" and len(i["parts"]) == 2
                and sum(i["proposal"].values()) == 2)
    p1, p2 = (p["id"] for p in item["parts"])
    r = gw.w.client.post(f"/api/review-items/{item['review_item_id']}/resolve",
                         json={"action": "set", "points_by_part": {p2: 0.5}})
    assert r.status_code == 200, r.text
    with admin_tx() as c:
        sc = _q(c, "select s.points, s.source, s.state from scores s where s.answer_id = %s order by s.rubric_part_id = %s",
                item["answer_id"], p1)
        dec = _q(c, "select agreed, proposal, final_value from decisions where answer_id = %s", item["answer_id"])
        aud = _q(c, "select old_value, new_value, actor from audit_log where answer_id = %s and what = 'answer.score' "
                    "order by created_at desc limit 1", item["answer_id"])
        gate = _q(c, "select decisions_count, agreed_count from gate_state where kind = 'computational_correct' and teacher_id = %s",
                  gw.teacher_id)
    assert {(s["source"], s["state"]) for s in sc} == {("teacher", "final")}
    assert sorted(float(s["points"]) for s in sc) == [0.5, 1.0]
    assert dec[0]["agreed"] is False and dec[0]["proposal"]["points_by_part"][p2] == 1.0
    assert aud[0]["old_value"]["points"][p2] == 1.0 and aud[0]["new_value"]["points"][p2] == 0.5 and aud[0]["new_value"]["source"] == "teacher"
    assert [(x["decisions_count"], x["agreed_count"]) for x in gate] == [(1, 0)]
    # Bad input
    other = _items(gw, "review_state")[0]
    for body in ({"action": "set", "points_by_part": {p1: 5}}, {"action": "set", "points_by_part": {"00000000-0000-0000-0000-000000000000": 1}},
                 {"action": "set"}):
        assert gw.w.client.post(f"/api/review-items/{other['review_item_id']}/resolve", json=body).status_code == 400
    assert gw.w.client.post(f"/api/review-items/{item['review_item_id']}/resolve", json={"action": "accept"}).status_code == 409


def test_regrade_keeps_teacher_scores_and_gate_counts(gw):
    g = _review(gw)[0]
    gw.w.client.post(f"/api/answer-groups/{g['group_id']}/accept")  # two confirmed
    item = _items(gw, "review_state")[0]
    part = item["parts"][0]["id"]
    assert gw.w.client.post(f"/api/review-items/{item['review_item_id']}/resolve",
                            json={"action": "set", "points_by_part": {part: 0}}).status_code == 200  # a teacher score
    with admin_tx() as c:
        gate_before = _q(c, "select kind, decisions_count, agreed_count from gate_state where teacher_id = %s order by kind", gw.teacher_id)
        dec_before = _q(c, "select count(*) n from decisions where teacher_id = %s", gw.teacher_id)[0]["n"]
    r = gw.w.client.post(f"/api/tests/{gw.w.test_id}/regrade")
    assert r.status_code == 200, r.text
    with admin_tx() as c:
        src = _q(c, "select s.source, count(*) n from scores s where s.teacher_id = %s group by 1 order by 1", gw.teacher_id)
        gate_after = _q(c, "select kind, decisions_count, agreed_count from gate_state where teacher_id = %s order by kind", gw.teacher_id)
        dec_after = _q(c, "select count(*) n from decisions where teacher_id = %s", gw.teacher_id)[0]["n"]
        kept = _q(c, "select points from scores where answer_id = %s and source = 'teacher'", item["answer_id"])
    sources = {s["source"]: s["n"] for s in src}
    assert sources["teacher"] == len(item["parts"]) == len(kept)  # the teacher score stays
    assert sources["auto"] > 0 and sources["confirmed"] == 4  # same proposal again: the confirmed score stays
    assert gate_before == gate_after and dec_before == dec_after
    open_items = [i for g in _review(gw) for i in g["items"]]
    assert item["review_item_id"] not in {i["review_item_id"] for i in open_items}  # that answer is not queued again
    assert len(open_items) == 11 - 2 - 1  # not the confirmed answers, not the teacher one


def test_approved_test_refuses_everything(gw):
    item = _items(gw, "review_state")[0]
    g = _review(gw)[0]
    with admin_tx() as c:
        c.execute("update tests set status = 'approved' where id = %s", (gw.w.test_id,))
    try:
        cl = gw.w.client
        assert cl.post(f"/api/tests/{gw.w.test_id}/regrade").status_code == 409
        assert cl.post(f"/api/batches/{gw.batch_id}/grade").status_code == 409
        assert cl.post(f"/api/review-items/{item['review_item_id']}/resolve", json={"action": "accept"}).status_code == 409
        assert cl.post(f"/api/answer-groups/{g['group_id']}/accept").status_code == 409
        assert cl.post(f"/api/answer-groups/{g['group_id']}/label", json={"label": "x"}).status_code == 409
        with admin_tx() as c:
            assert not _q(c, "select 1 from scores where source <> 'auto' and teacher_id = %s", gw.teacher_id)
    finally:
        with admin_tx() as c:
            c.execute("update tests set status = 'ready' where id = %s", (gw.w.test_id,))


def test_reading_check_sets_reading_and_grades_again(gw):
    item = _items(gw, "reading_check")[0]
    assert sorted(r["result"] for r in item["readings"] if r["box"] == "final") == ["77", "78"]
    url = f"/api/review-items/{item['review_item_id']}/resolve"
    assert gw.w.client.post(url, json={"action": "accept"}).status_code == 400
    assert gw.w.client.post(url, json={"action": "set", "latex": "\\frac{1}{"}).status_code == 400
    r = gw.w.client.post(url, json={"action": "set", "latex": "77"})
    assert r.status_code == 200, r.text
    assert r.json()["regraded"] is True and r.json()["reason"] == "review_state"
    with admin_tx() as c:
        rd = _q(c, "select result from readings where reader = 'teacher' and teacher_id = %s", gw.teacher_id)
        sc = _q(c, "select state, source, decision_kind from scores where answer_id = %s", item["answer_id"])
        st = _q(c, "select status, final_latex from answers where id = %s", item["answer_id"])[0]
        dec = _q(c, "select 1 from decisions where answer_id = %s", item["answer_id"])
    assert [x["result"] for x in rd] == ["77"] and st == {"status": "checked", "final_latex": "77"}
    assert {(s["state"], s["source"], s["decision_kind"]) for s in sc} == {("proposed", "auto", "partial_credit")}
    assert dec == []  # fixing a reading is not a gate decision
    assert _items(gw, "reading_check") == []


def test_mc_conflict_needs_a_letter_or_points(gw):
    item = _items(gw, "mc_conflict")[0]
    url = f"/api/review-items/{item['review_item_id']}/resolve"
    assert item["proposal"] == {}
    assert gw.w.client.post(url, json={"action": "accept"}).status_code == 400
    assert gw.w.client.post(url, json={"action": "set", "letter": "12"}).status_code == 400
    assert gw.w.client.post(url, json={"action": "set", "letter": "A"}).status_code == 200
    with admin_tx() as c:
        sc = _q(c, "select points, source, state, decision_kind from scores where answer_id = %s", item["answer_id"])
        gate = _q(c, "select 1 from gate_state where teacher_id = %s and decisions_count > 0", gw.teacher_id)
        dec = _q(c, "select agreed from decisions where answer_id = %s", item["answer_id"])
    assert [(float(s["points"]), s["source"], s["state"], s["decision_kind"]) for s in sc] == [(1.0, "teacher", "final", "mc_letter")]
    assert gate == [] and [d["agreed"] for d in dec] == [None]  # no proposal, so the gate does not count it


def test_other_teacher_cannot_reach_review(gw, make_client):
    stranger = make_client("x")
    item = _items(gw, "review_state")[0]
    g = _review(gw)[0]
    assert stranger.get(f"/api/tests/{gw.w.test_id}/review").status_code == 404
    assert stranger.post(f"/api/review-items/{item['review_item_id']}/resolve", json={"action": "accept"}).status_code == 404
    assert stranger.post(f"/api/answer-groups/{g['group_id']}/accept").status_code == 404
    assert stranger.post(f"/api/answer-groups/{g['group_id']}/label", json={"label": "x"}).status_code == 404
    assert stranger.post(f"/api/batches/{gw.batch_id}/grade").status_code == 404
    assert stranger.post(f"/api/tests/{gw.w.test_id}/regrade").status_code == 404


def test_resolve_page_use_refused_once_graded(gw):
    from gradeapp.devtools import synth
    from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer

    w = gw.w
    ans = {("1", "mc"): McAnswer("A"), ("2", "final"): FinalAnswer("7"), ("2", "work"): WorkAnswer(["a", "b"])}
    pdf = synth.make_batch([synth.scanify(w.fill(w.copy_codes[w.students[3]], ans), 77)], 1, shuffle=False)
    r = w.client.post(f"/api/tests/{w.test_id}/batches", files={"file": ("d.pdf", pdf, "application/pdf")})
    assert r.status_code == 200, r.text
    second = w.client.get(f"/api/batches/{r.json()['id']}").json()
    assert {f["flag"] for f in second["flags"]} == {"duplicate"}
    r = w.client.post(f"/api/batches/{second['id']}/resolve-page", json={"page_id": next(f["page_id"] for f in second["flags"] if f["page"] == 1), "action": "use"})
    assert r.status_code == 409 and r.json()["detail"] == "Grading has started for this page"


def test_run_disagreement_has_no_proposal_and_no_gate_count(gw):
    item = _items(gw, "run_disagreement")[0]
    url = f"/api/review-items/{item['review_item_id']}/resolve"
    r = gw.w.client.post(url, json={"action": "accept"})
    assert r.status_code == 400 and r.json()["detail"] == "Choose the points. The three grading runs did not agree."
    p1 = item["parts"][0]["id"]
    assert gw.w.client.post(url, json={"action": "set", "points_by_part": {p1: 1}}).status_code == 200
    with admin_tx() as c:
        dec = _q(c, "select agreed, proposal from decisions where answer_id = %s", item["answer_id"])
        gate = _q(c, "select 1 from gate_state where teacher_id = %s and decisions_count > 0", gw.teacher_id)
        sc = _q(c, "select source from scores where answer_id = %s", item["answer_id"])
    assert dec == [{"agreed": None, "proposal": None}] and gate == []
    assert {s["source"] for s in sc} == {"teacher"}


def test_regrade_does_not_count_gate_decisions_twice(gw):
    def accept():
        for g in _review(gw):
            if g["group_id"] and g["is_correct"] is False:
                assert gw.w.client.post(f"/api/answer-groups/{g['group_id']}/accept").status_code == 200

    def counts():
        with admin_tx() as c:
            return _q(c, "select kind, decisions_count, agreed_count, spot_history from gate_state "
                         "where teacher_id = %s order by kind", gw.teacher_id)

    accept()
    first = counts()
    assert gw.w.client.post(f"/api/tests/{gw.w.test_id}/regrade").status_code == 200
    accept()  # nothing is queued again
    assert counts() == first
    with admin_tx() as c:  # even if an item comes back, the gate does not count the answer again
        c.execute("update review_items set status = 'open' where teacher_id = %s and status = 'done'", (gw.teacher_id,))
        c.execute("update scores set source = 'auto', state = 'proposed' where teacher_id = %s and source = 'confirmed'",
                  (gw.teacher_id,))
    accept()
    assert counts() == first


def test_group_accept_reports_skipped_items_without_proposal(gw):
    g = next(g for g in _review(gw) if g["items"][0]["reason"] == "run_disagreement")
    r = gw.w.client.post(f"/api/answer-groups/{g['group_id']}/accept")
    assert r.status_code == 200 and (r.json()["accepted"], r.json()["skipped"]) == (0, 1)
    assert g["size"] == 1  # the queue size and the response agree


def test_grade_shows_grading_before_the_job_runs(gw, monkeypatch):
    from gradeapp.tasks import jobs

    assert gw.w.client.get(f"/api/batches/{gw.batch_id}").json()["status"] == "graded"
    monkeypatch.setattr(jobs, "run", lambda *a: None)  # the job waits in the queue
    r = gw.w.client.post(f"/api/batches/{gw.batch_id}/grade")
    assert r.status_code == 200 and r.json()["status"] == "grading"
    assert gw.w.client.get(f"/api/batches/{gw.batch_id}").json()["status"] == "grading"
    assert gw.w.client.post(f"/api/batches/{gw.batch_id}/grade").status_code == 409  # not started twice
    with admin_tx() as c:
        tid = c.execute("select teacher_id from tests where id = %s", (gw.w.test_id,)).fetchone()["teacher_id"]
    assert jobs.grade_batch_job(str(gw.batch_id), str(tid)) == "graded"  # the queued job takes the batch once
    assert gw.w.client.get(f"/api/batches/{gw.batch_id}").json()["status"] == "graded"
