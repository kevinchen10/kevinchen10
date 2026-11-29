import pytest
from key_flow import TEACHER_FIELDS, answer_all, generate, key_of, scanned_world
from scan_world import build_world

from gradeapp.db.conn import admin_tx


@pytest.fixture(scope="module")
def world(db):
    return scanned_world(db)


def test_key_scan_fills_key_and_crops(world):
    w = world
    k = key_of(w)
    assert [k[x]["correct_answer"] for x in "1234"] == ["A", r"\frac{1}{2}", "B", "x=5"]
    assert all(not q["teacher_edited"] for q in k.values())
    assert k["2"]["final_crop_id"] and k["2"]["work_crop_id"]
    assert k["1"]["final_crop_id"] is None  # a multiple-choice question has no final box
    assert k["1"]["mc_crop_id"] and k["2"]["mc_crop_id"] is None
    assert w.client.get(f"/api/crops/{k['1']['mc_crop_id']}.png").status_code == 200
    r = w.client.get(f"/api/crops/{k['2']['final_crop_id']}.png")
    assert r.status_code == 200 and r.content[:4] == b"\x89PNG"


def test_edit_sets_teacher_edited_and_audits(db):
    w = scanned_world(db)
    qid = key_of(w)["2"]["question_id"]
    r = w.client.patch(f"/api/questions/{qid}", json={"correct_answer": "0.5", "teacher_notes": "ok"})
    assert r.status_code == 200, r.text
    q = key_of(w)["2"]
    assert q["correct_answer"] == "0.5" and q["teacher_edited"] and q["notes"] == "ok"
    with admin_tx() as c:
        rows = c.execute("select old_value, new_value from audit_log where what = %s order by created_at",
                         (f"question:{qid}.correct_answer",)).fetchall()
    # First the key scan wrote the answer (B-I2), then the teacher changed it.
    assert [(r["old_value"], r["new_value"]) for r in rows] == [(None, r"\frac{1}{2}"), (r"\frac{1}{2}", "0.5")]
    assert w.client.patch(f"/api/questions/{qid}", json={"points": -1}).status_code == 422


def test_first_test_asks_teacher_topics_second_does_not(db):
    w = scanned_world(db)
    first = generate(w)
    topics = {c["topic"] for c in first if c["scope"] == "teacher"}
    assert {"equivalent_forms", "no_work", "mc_marks"} <= topics
    assert {c["topic"] for c in first} >= {"skill_tag", "points_split"}
    assert len(generate(w)) == len(first)  # a second call adds nothing
    answer_all(w)
    w2 = scanned_world(db, client=w.client)
    second = generate(w2)
    assert not [c for c in second if c["scope"] == "teacher"]
    assert {c["topic"] for c in second} == {"skill_tag", "points_split"}


def test_answer_makes_a_rule_and_rules_list_overrides_default(db):
    w = scanned_world(db)
    items = {c["topic"]: c for c in generate(w) if c["scope"] == "teacher"}
    r = w.client.post(f"/api/clarifications/{items['no_work']['id']}/answer",
                      json={"scope": "teacher", "fields": TEACHER_FIELDS["no_work"]})
    assert r.status_code == 200
    assert w.client.post(f"/api/clarifications/{items['no_work']['id']}/answer",
                         json={"scope": "teacher", "fields": TEACHER_FIELDS["no_work"]}).status_code == 409
    qid = key_of(w)["2"]["question_id"]
    r = w.client.post("/api/rules", json={"scope": "question", "scope_ref": qid, "kind": "no_work",
                                          "fields": {"full_points": False, "points_if_not_full": 1}})
    assert r.status_code == 200, r.text
    rules = w.client.get("/api/rules").json()
    by_scope = {x["scope"]: x for x in rules if x["kind"] == "no_work"}
    assert by_scope["teacher"]["overrides_default"] is False
    assert by_scope["question"]["overrides_default"] is True
    assert "2" in by_scope["question"]["scope_label"] and by_scope["teacher"]["scope_label"]
    r = w.client.patch(f"/api/rules/{by_scope['question']['id']}", json={"active": False})
    assert r.status_code == 200 and r.json()["active"] is False
    again = {x["scope"]: x for x in w.client.get("/api/rules").json() if x["kind"] == "no_work"}
    assert again["question"]["overrides_default"] is False
    with admin_tx() as c:
        n = c.execute("select count(*) n from audit_log where what like 'rule:%%'").fetchone()["n"]
    assert n >= 3
    # A bad shape is 422, a rule for a question that is not yours is 404.
    assert w.client.post("/api/rules", json={"scope": "teacher", "kind": "no_work", "fields": {"x": 1}}).status_code == 422
    assert w.client.post("/api/rules", json={"scope": "question", "scope_ref": "00000000-0000-0000-0000-000000000000",
                                             "kind": "no_work", "fields": TEACHER_FIELDS["no_work"]}).status_code == 404
    t = w.client.post("/api/rules", json={"scope": "teacher", "kind": "text", "text": "Be kind."})
    assert t.status_code == 200 and t.json()["text"] == "Be kind."


def test_default_scope_ref_and_free_text_answer(db):
    w = scanned_world(db)
    c = next(c for c in generate(w) if c["topic"] == "no_work")
    r = w.client.post(f"/api/clarifications/{c['id']}/answer", json={"scope": "test", "fields": TEACHER_FIELDS["no_work"]})
    assert r.status_code == 200, r.text
    rules = [x for x in w.client.get("/api/rules").json() if x["scope"] == "test"]
    assert rules[-1]["scope_ref"] == w.test_id
    c = next(c for c in generate(w) if c["topic"] == "mc_marks")
    r = w.client.post(f"/api/clarifications/{c['id']}/answer", json={"scope": "teacher", "text": "Ask me."})
    assert r.status_code == 200
    assert any(x["kind"] == "text" and x["text"] == "Ask me." for x in w.client.get("/api/rules").json())


def test_skill_tag_and_points_split_answers(db):
    w = scanned_world(db)
    k = key_of(w)
    q2 = k["2"]["question_id"]
    items = generate(w)
    tag = next(c for c in items if c["topic"] == "skill_tag" and c["question_id"] == q2)
    split = next(c for c in items if c["topic"] == "points_split" and c["question_id"] == q2)
    r = w.client.post(f"/api/clarifications/{split['id']}/answer", json={"parts": [{"name": "A", "points": 1}]})
    assert r.status_code == 422  # 1 is not 3
    r = w.client.post(f"/api/clarifications/{split['id']}/answer",
                      json={"parts": [{"name": "Setup", "points": 1, "kind": "reasoning"}, {"name": "Method", "points": 1},
                                      {"name": "Arithmetic", "points": 1, "kind": "execution"}]})
    assert r.status_code == 200, r.text
    parts = w.client.get(f"/api/questions/{q2}/rubric-parts").json()
    assert [(p["name"], p["points"], p["kind"]) for p in parts] == [
        ("Setup", 1, "reasoning"), ("Method", 1, None), ("Arithmetic", 1, "execution")]
    with admin_tx() as c:  # the old part is gone, so its skill question is gone too
        gone = c.execute("select count(*) n from clarifications where id = %s", (tag["id"],)).fetchone()["n"]
        rules = c.execute("select count(*) n from rules where teacher_id = (select teacher_id from tests where id = %s)", (w.test_id,)).fetchone()["n"]
    assert gone == 0 and rules == 0  # a split makes no rule
    new_tags = [c for c in generate(w) if c["topic"] == "skill_tag" and c["question_id"] == q2 and c["status"] == "open"]
    assert len(new_tags) == 3
    r = w.client.post(f"/api/clarifications/{new_tags[0]['id']}/answer", json={"skill_name": "Setup skills"})
    assert r.status_code == 200
    skills = {s["name"]: s["id"] for s in w.client.get("/api/skills").json()}
    r = w.client.post(f"/api/clarifications/{new_tags[1]['id']}/answer", json={"skill_id": skills["Setup skills"]})
    assert r.status_code == 200
    parts = w.client.get(f"/api/questions/{q2}/rubric-parts").json()
    assert sum(1 for p in parts if p["skill_id"] == skills["Setup skills"]) == 2
    bad = w.client.post(f"/api/clarifications/{new_tags[2]['id']}/answer", json={"skill_id": "00000000-0000-0000-0000-000000000000"})
    assert bad.status_code == 404


def test_rubric_parts_put(db):
    w = scanned_world(db)
    q4 = key_of(w)["4"]["question_id"]
    sk = w.client.post("/api/skills", json={"name": "S"}).json()["id"]
    r = w.client.put(f"/api/questions/{q4}/rubric-parts", json=[{"name": "A", "points": 1, "skill_id": sk}])
    assert r.status_code == 422 and "2" in r.json()["detail"]
    assert w.client.put(f"/api/questions/{q4}/rubric-parts", json=[]).status_code == 422
    r = w.client.put(f"/api/questions/{q4}/rubric-parts",
                     json=[{"name": "A", "points": 1, "skill_id": sk}, {"name": "B", "points": 1, "skill_id": sk}])
    assert r.status_code == 200, r.text
    assert [p["name"] for p in w.client.get(f"/api/questions/{q4}/rubric-parts").json()] == ["A", "B"]
    with admin_tx() as c:
        n = c.execute("select count(*) n from audit_log where what = %s", (f"question:{q4}.rubric_parts",)).fetchone()["n"]
    assert n == 1


def test_ready_refuses_then_accepts(db):
    w = scanned_world(db)
    generate(w)
    r = w.client.post(f"/api/tests/{w.test_id}/ready")
    assert r.status_code == 409
    body = r.json()
    assert body["detail"] == "Test is not ready"
    assert any("no skill" in x for x in body["reasons"])
    assert any(x.startswith("Answer this question") for x in body["reasons"])
    answer_all(w)
    r = w.client.post(f"/api/tests/{w.test_id}/ready")
    assert r.status_code == 200, r.text
    assert w.client.get(f"/api/tests/{w.test_id}").json()["status"] == "ready"
    assert w.client.post(f"/api/tests/{w.test_id}/ready").status_code == 200  # repeat is fine


def test_ready_reasons_missing_answer_and_bad_sum(db):
    w = build_world(db, students=1, status="key_review")  # no key scan
    r = w.client.post(f"/api/tests/{w.test_id}/ready")
    assert r.status_code == 409
    assert "Q1 has no correct answer." in r.json()["reasons"]
    qid = w.client.get(f"/api/tests/{w.test_id}/key").json()[1]["question_id"]
    assert w.client.patch(f"/api/questions/{qid}", json={"points": 4}).status_code == 200
    reasons = w.client.post(f"/api/tests/{w.test_id}/ready").json()["reasons"]
    assert any("add up to 3" in x and "worth 4" in x for x in reasons)


UNCHECKABLE = "the key answer cannot be checked. Change it or make the question multiple choice."


def test_ready_refuses_a_key_answer_that_cannot_be_checked(db):
    """B-C1: a key the checker cannot parse is caught here, not when grading starts."""
    w = scanned_world(db)
    answer_all(w)
    k = key_of(w)
    assert w.client.patch(f"/api/questions/{k['2']['question_id']}", json={"correct_answer": r"x \leq 4"}).status_code == 200
    # The unit is checked with the answer: "12 dollars" does not parse.
    assert w.client.patch(f"/api/questions/{k['4']['question_id']}",
                          json={"correct_answer": "12", "correct_unit": "dollars"}).status_code == 200
    answer_all(w)
    r = w.client.post(f"/api/tests/{w.test_id}/ready")
    assert r.status_code == 409, r.text
    reasons = r.json()["reasons"]
    assert f"Q2: {UNCHECKABLE}" in reasons and f"Q4: {UNCHECKABLE}" in reasons
    assert not any(x.startswith("Q1:") or x.startswith("Q3:") for x in reasons)  # a letter key is not parsed
    assert w.client.patch(f"/api/questions/{k['2']['question_id']}", json={"correct_answer": "7"}).status_code == 200
    assert w.client.patch(f"/api/questions/{k['4']['question_id']}", json={"correct_unit": None}).status_code == 200
    answer_all(w)
    assert w.client.post(f"/api/tests/{w.test_id}/ready").status_code == 200


def test_other_teacher_gets_404(world, make_client):
    w = world
    s = make_client("x")
    k = key_of(w)
    qid = k["2"]["question_id"]
    assert s.get(f"/api/tests/{w.test_id}/key").status_code == 404
    assert s.patch(f"/api/questions/{qid}", json={"correct_answer": "1"}).status_code == 404
    assert s.get(f"/api/questions/{qid}/rubric-parts").status_code == 404
    assert s.put(f"/api/questions/{qid}/rubric-parts", json=[{"name": "A", "points": 3}]).status_code == 404
    assert s.post(f"/api/tests/{w.test_id}/clarifications/generate").status_code == 404
    assert s.get(f"/api/tests/{w.test_id}/clarifications").status_code == 404
    assert s.post(f"/api/tests/{w.test_id}/ready").status_code == 404
    assert s.post("/api/rules", json={"scope": "question", "scope_ref": qid, "kind": "no_work",
                                      "fields": TEACHER_FIELDS["no_work"]}).status_code == 404
    assert s.get("/api/rules").json() == []


def test_ready_asks_questions_nobody_generated(db):
    w = scanned_world(db)  # generate is never called
    r = w.client.post(f"/api/tests/{w.test_id}/ready")
    assert r.status_code == 409
    assert any(x.startswith("Answer this question") for x in r.json()["reasons"])
    assert [c for c in w.client.get(f"/api/tests/{w.test_id}/clarifications").json() if c["status"] == "open"]


def test_key_change_after_answers_is_caught_by_ready(db):
    w = scanned_world(db)
    answer_all(w)
    assert w.client.post(f"/api/tests/{w.test_id}/ready").status_code == 200
    q4 = key_of(w)["4"]["question_id"]
    assert w.client.patch(f"/api/questions/{q4}", json={"correct_unit": "m"}).status_code == 200
    assert w.client.get(f"/api/tests/{w.test_id}").json()["status"] == "key_review"
    r = w.client.post(f"/api/tests/{w.test_id}/ready")
    assert r.status_code == 409
    assert any("Units" in x for x in r.json()["reasons"])


def test_narrow_or_off_rule_is_asked_again(db):
    w = scanned_world(db)
    q1 = key_of(w)["1"]["question_id"]
    q3 = key_of(w)["3"]["question_id"]
    mc = next(c for c in generate(w) if c["topic"] == "mc_marks")
    r = w.client.post(f"/api/clarifications/{mc['id']}/answer",
                      json={"scope": "question", "scope_ref": q1, "fields": TEACHER_FIELDS["mc_marks"]})
    assert r.status_code == 200, r.text
    open_mc = [c for c in generate(w) if c["topic"] == "mc_marks" and c["status"] == "open"]
    assert len(open_mc) == 1  # Q3 still has no rule
    # Prove the new row is for Q3: a rule for Q3 alone closes it.
    r = w.client.post(f"/api/clarifications/{open_mc[0]['id']}/answer",
                      json={"scope": "question", "scope_ref": q3, "fields": TEACHER_FIELDS["mc_marks"]})
    assert r.status_code == 200
    assert not [c for c in generate(w) if c["topic"] == "mc_marks" and c["status"] == "open"]
    r = w.client.post("/api/rules", json={"scope": "teacher", "kind": "mc_marks", "fields": TEACHER_FIELDS["mc_marks"]})
    rule_id = r.json()["id"]
    assert w.client.patch(f"/api/rules/{rule_id}", json={"active": False}).status_code == 200
    assert not [c for c in generate(w) if c["topic"] == "mc_marks" and c["status"] == "open"]  # Q1 and Q3 have own rules


def test_direct_changes_close_open_questions(db):
    w = scanned_world(db)
    items = generate(w)
    q4 = key_of(w)["4"]["question_id"]
    part = w.client.get(f"/api/questions/{q4}/rubric-parts").json()[0]
    sk = w.client.post("/api/skills", json={"name": "Direct"}).json()["id"]
    assert w.client.put(f"/api/questions/{q4}/rubric-parts",
                        json=[{"id": part["id"], "name": "Answer", "points": 2, "skill_id": sk}]).status_code == 200
    r = w.client.post("/api/rules", json={"scope": "teacher", "kind": "no_work", "fields": TEACHER_FIELDS["no_work"]})
    assert r.status_code == 200
    now = {(c["topic"], c["part_id"]): c["status"] for c in generate(w) if c["id"] in {i["id"] for i in items}}
    assert now[("skill_tag", part["id"])] == "resolved"
    assert now[("no_work", None)] == "resolved"
    with admin_tx() as c:
        rows = c.execute("select new_value from audit_log where what like 'clarification:%%.status' "
                         "and new_value->>'status' = 'resolved'").fetchall()
    assert rows and all(r["new_value"]["reason"] == "Resolved by a direct change" for r in rows)
    ids = {i["id"] for i in items if i["status"] == "open"}
    with admin_tx() as c:
        n = c.execute("select count(*) n from audit_log where what = any(%s)",
                      ([f"clarification:{i}.status" for i in ids],)).fetchone()["n"]
    assert n >= 2
    assert not [x for x in w.client.get(f"/api/tests/{w.test_id}/clarifications").json()
                if x["status"] == "open" and x["topic"] in ("no_work",)]


def test_generate_guards_status_and_reopens(db):
    w = scanned_world(db)
    answer_all(w)
    assert w.client.post(f"/api/tests/{w.test_id}/ready").status_code == 200
    assert w.client.post(f"/api/tests/{w.test_id}/clarifications/generate").status_code == 200  # nothing new
    assert w.client.get(f"/api/tests/{w.test_id}").json()["status"] == "ready"  # no change, no reopen
    rule = next(x for x in w.client.get("/api/rules").json() if x["kind"] == "no_work")
    w.client.patch(f"/api/rules/{rule['id']}", json={"active": False})
    generate(w)
    assert w.client.get(f"/api/tests/{w.test_id}").json()["status"] == "key_review"
    with admin_tx() as c:
        c.execute("update tests set status = 'grading' where id = %s", (w.test_id,))
    r = w.client.post(f"/api/tests/{w.test_id}/clarifications/generate")
    assert r.status_code == 409


def _open(w):
    return [x for x in w.client.get(f"/api/tests/{w.test_id}/clarifications").json() if x["status"] == "open"]


def test_key_scan_makes_the_cards_without_a_generate_call(db):
    """M-b: a background key scan leaves the test in key_review with its cards already listed."""
    w = scanned_world(db)
    assert w.client.get(f"/api/tests/{w.test_id}").json()["status"] == "key_review"
    topics = {c["topic"] for c in _open(w)}  # GET only: no POST generate
    assert {"skill_tag", "points_split", "no_work", "equivalent_forms", "mc_marks"} <= topics


def test_rule_changes_update_the_cards_of_a_test_in_key_review(db):
    w = scanned_world(db)
    assert any(c["topic"] == "no_work" for c in _open(w))
    r = w.client.post("/api/rules", json={"scope": "teacher", "kind": "no_work", "fields": TEACHER_FIELDS["no_work"]})
    assert r.status_code == 200, r.text
    assert not any(c["topic"] == "no_work" for c in _open(w))  # create closes the card
    r = w.client.patch(f"/api/rules/{r.json()['id']}", json={"active": False})
    assert r.status_code == 200, r.text
    assert any(c["topic"] == "no_work" for c in _open(w))  # deactivate asks again
    assert w.client.get(f"/api/tests/{w.test_id}").json()["status"] == "key_review"


def test_rule_change_leaves_a_ready_key_alone(db):
    w = scanned_world(db)
    answer_all(w)
    assert w.client.post(f"/api/tests/{w.test_id}/ready").status_code == 200
    rule = next(x for x in w.client.get("/api/rules").json() if x["kind"] == "no_work")
    w.client.patch(f"/api/rules/{rule['id']}", json={"active": False})
    assert w.client.get(f"/api/tests/{w.test_id}").json()["status"] == "ready"
    assert not _open(w)


def test_a_teacher_scope_answer_settles_the_same_card_on_another_test_in_key_review(db):
    a = scanned_world(db)
    b = scanned_world(db, client=a.client)  # same teacher, second test in key review
    assert any(c["topic"] == "no_work" for c in _open(b))
    card = next(c for c in _open(a) if c["topic"] == "no_work")
    r = a.client.post(f"/api/clarifications/{card['id']}/answer",
                      json={"scope": "teacher", "fields": TEACHER_FIELDS["no_work"]})
    assert r.status_code == 200, r.text
    assert not any(c["topic"] == "no_work" for c in _open(b))  # B's matching card closed, no generate call
    assert any(c["topic"] == "mc_marks" for c in _open(b))     # other cards stay
    # A question-scoped answer does not touch the other test.
    card_a = next(c for c in _open(a) if c["topic"] == "mc_marks")
    r = a.client.post(f"/api/clarifications/{card_a['id']}/answer", json={"scope": "test", "fields": TEACHER_FIELDS["mc_marks"]})
    assert r.status_code == 200, r.text
    assert any(c["topic"] == "mc_marks" for c in _open(b))
