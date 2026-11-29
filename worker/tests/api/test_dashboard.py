"""Dashboard API on a small hand-built class. Class, roster and skills go through the API.
Tests, answers and scores are inserted with SQL, because grading is not what is under test."""
import uuid
from datetime import datetime, timezone

import pytest

from gradeapp.db.conn import admin_tx

T1_DATE, T2_DATE, T3_DATE = (datetime(2026, m, d, 12, tzinfo=timezone.utc) for m, d in ((9, 1), (10, 1), (10, 15)))


class World:
    pass


def build(client):
    w = World()
    w.client = client
    w.cid = client.post("/api/classes", json={"name": "P1", "subject": "Math"}).json()["id"]
    assert client.patch(f"/api/classes/{w.cid}", json={"meets_target_pct": 80}).status_code == 200
    csv = "name\n" + "\n".join(f"S{i}" for i in range(1, 6)) + "\n"
    client.post(f"/api/classes/{w.cid}/roster", files={"file": ("r.csv", csv.encode())})
    w.code = {r["name"]: r["student_code"] for r in client.get(f"/api/classes/{w.cid}/roster").json()}
    w.skill = {n: client.post("/api/skills", json={"name": n}).json()["id"] for n in ("Alg", "Geo")}
    with admin_tx() as c:
        w.tid = c.execute("select teacher_id from classes where id = %s", (w.cid,)).fetchone()["teacher_id"]
        t = w.tid

        def ins(sql, *args):
            return c.execute(sql + " returning id", args).fetchone()["id"]

        def test(title, status, when):
            tid = ins("insert into tests (teacher_id, class_id, title, status, created_at) values (%s,%s,%s,%s,%s)",
                      t, w.cid, title, status, when)
            batch = ins("insert into batches (teacher_id, test_id, status, created_at) values (%s,%s,'graded',%s)",
                        t, tid, when)
            return tid, batch

        def question(tid, label, pos, parts, typ="computational", link=None):
            qid = ins("insert into questions (teacher_id, test_id, label, position, type, points, comparable_question_id) "
                      "values (%s,%s,%s,%s,%s,%s,%s)", t, tid, label, pos, typ, sum(p[2] for p in parts), link)
            ids = [ins("insert into rubric_parts (teacher_id, question_id, name, points, skill_id, kind, position) "
                       "values (%s,%s,%s,%s,%s,%s,%s)", t, qid, n, pts, w.skill.get(sk), kind, i)
                   for i, (n, sk, pts, kind) in enumerate([(p[0], p[1], p[2], p[3]) for p in parts])]
            return qid, ids

        w.test1, b1 = test("T1", "approved", T1_DATE)
        w.test2, b2 = test("T2", "approved", T2_DATE)
        w.test3, b3 = test("T3", "grading", T3_DATE)
        w.q = {}
        w.q["1"], p1 = question(w.test1, "1", 0, [("Answer", "Alg", 1, None)])
        w.q["2"], p2 = question(w.test1, "2", 1, [("Answer", "Alg", 1, None)])
        w.q["3"], p3 = question(w.test1, "3", 2, [("Answer", "Alg", 1, None)])
        w.q["4"], p4 = question(w.test1, "4", 3, [("Reason", "Geo", 1, "reasoning"), ("Calc", "Geo", 1, "execution")])
        w.q["6"], p6 = question(w.test1, "6", 4, [("Answer", None, 1, None)], typ="mc")
        c.execute("insert into template_boxes (teacher_id, test_id, page, box_type, x0, y0, x1, y1, question_id, choice_count) "
                  "values (%s,%s,1,'mc',0,0,1,1,%s,4)", (t, w.test1, w.q["6"]))
        w.q["5"], p5 = question(w.test2, "5", 0, [("Answer", "Alg", 1, None)], link=w.q["1"])
        w.q["7"], p7 = question(w.test3, "7", 0, [("Answer", "Alg", 1, None)])
        w.parts = {"1": p1, "2": p2, "3": p3, "4": p4, "6": p6, "5": p5, "7": p7}

        # copies: s4 is absent, s5 has no copy at all
        w.copy = {}
        for name in ("S1", "S2", "S3", "S4"):
            for tid, b in ((w.test1, b1), (w.test2, b2), (w.test3, b3)):
                cp = ins("insert into copies (teacher_id, test_id, student_code, copy_code, absent) values (%s,%s,%s,%s,%s)",
                         t, tid, w.code[name], uuid.uuid4().hex[:12], name == "S4")
                w.copy[(name, tid)] = cp
                if name != "S4":
                    ins("insert into pages (teacher_id, batch_id, page_index, copy_id, page_number, flag) "
                        "values (%s,%s,%s,%s,1,'ok')", t, b, int(name[1:]), cp)

        def answer(name, tid, q, scores, status="read", letter=None):
            a = ins("insert into answers (teacher_id, copy_id, question_id, status, bubble_letter) values (%s,%s,%s,%s,%s)",
                    t, w.copy[(name, tid)], w.q[q], status, letter)
            for pid, pts in zip(w.parts[q], scores):
                c.execute("insert into scores (teacher_id, answer_id, rubric_part_id, points, source, state) "
                          "values (%s,%s,%s,%s,'auto','final')", (t, a, pid, pts))
            return a

        w.ans = {}
        for name, q1, q2, q3 in (("S1", 1, 1, 1), ("S2", 0, 1, 1), ("S3", 0, 0, 1)):
            w.ans[(name, "1")] = answer(name, w.test1, "1", [q1])
            answer(name, w.test1, "2", [q2])
            answer(name, w.test1, "3", [q3])
            answer(name, w.test2, "5", [1])
            answer(name, w.test3, "7", [0])          # not approved: must not count
        answer("S1", w.test1, "4", [1, 1])
        answer("S2", w.test1, "4", [0, 0], status="blank")            # omitted: 0 points
        a = ins("insert into answers (teacher_id, copy_id, question_id, status) values (%s,%s,%s,'read')",
                t, w.copy[("S3", w.test1)], w.q["4"])                  # missing: no score
        answer("S1", w.test1, "6", [1], letter="A")
        answer("S2", w.test1, "6", [0], letter="B")
        answer("S3", w.test1, "6", [0], status="blank")

        # error label "sign error" on the answers of S2 and S3 to question 1, with a crop each
        g = ins("insert into answer_groups (teacher_id, question_id, standard_form_key, is_correct, size) values (%s,%s,'k',false,2)",
                t, w.q["1"])
        c.execute("insert into error_labels (teacher_id, group_id, label) values (%s,%s,'sign error')", (t, g))
        box = ins("insert into template_boxes (teacher_id, test_id, page, box_type, x0, y0, x1, y1, question_id) "
                  "values (%s,%s,1,'work',0,0,1,1,%s)", t, w.test1, w.q["1"])
        w.crop = {}
        for name in ("S2", "S3"):
            c.execute("update answers set group_id = %s where id = %s", (g, w.ans[(name, "1")]))
            page = c.execute("select id from pages where copy_id = %s", (w.copy[(name, w.test1)],)).fetchone()["id"]
            w.crop[name] = str(ins("insert into crops (teacher_id, page_id, template_box_id) values (%s,%s,%s)", t, page, box))
    return w


@pytest.fixture
def w(client_a):
    return build(client_a)


def url(w, tail):
    return f"/api/classes/{w.cid}/dashboard/{tail}"


def skills_by_name(r):
    return {s["name"]: s for s in r.json()["skills"]}


def test_overview_counts_and_sentence(w):
    r = w.client.get(url(w, "skills"))
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["target_set"] is True and body["roster"] == 5
    alg, geo = skills_by_name(r)["Alg"], skills_by_name(r)["Geo"]
    # S1 4 of 4 (met), S2 3 of 4 = 75% (developing), S3 2 of 4 = 50% (review); T3 is not approved.
    assert (alg["met"], alg["developing"], alg["review"], alg["limited"], alg["none"], alg["absent"]) == (1, 1, 1, 0, 0, 2)
    assert alg["sufficient"] == 3 and alg["pct_meeting"] == 33.3
    assert alg["sentence"] == "1 of 3 with sufficient evidence meet the target; 2 were absent."
    # Geo: S1 and S2 have one question (limited; S2 omitted it, which is 0 points), S3 is missing it: no evidence.
    assert (geo["met"], geo["limited"], geo["none"], geo["absent"], geo["sufficient"]) == (0, 2, 1, 2, 0)
    for s in (alg, geo):
        assert s["met"] + s["developing"] + s["review"] + s["unrated"] + s["limited"] + s["none"] + s["absent"] == 5
    assert "S1" not in r.text


def test_unapproved_test_scores_do_not_count(w):
    with admin_tx() as c:
        c.execute("update tests set status = 'approved' where id = %s", (w.test3,))
    alg = skills_by_name(w.client.get(url(w, "skills")))["Alg"]
    assert (alg["met"], alg["developing"], alg["review"]) == (1, 0, 2)   # T3 adds a zero each: 4/5, 3/5, 2/5
    with admin_tx() as c:
        c.execute("update tests set status = 'grading' where id = %s", (w.test3,))


def test_discarded_batch_and_ignored_page_are_excluded(w):
    with admin_tx() as c:
        c.execute("update batches set status = 'discarded' where test_id = %s", (w.test2,))
        c.execute("update pages set flag = 'ignored' where copy_id = %s", (w.copy[("S1", w.test1)],))
    alg = skills_by_name(w.client.get(url(w, "skills")))["Alg"]
    # S1 has no used page on T1 and none on T2 either: no evidence, and absent from both tests.
    # S2 and S3 keep T1 only: 3 items.
    assert alg["sufficient"] == 2 and alg["absent"] == 3 and alg["met"] == 0
    assert alg["developing"] + alg["review"] == 2


def test_filters_by_test_and_date(w):
    r = w.client.get(url(w, "skills"), params={"test_ids": str(w.test2)})
    alg = skills_by_name(r)["Alg"]
    assert alg["limited"] == 3 and alg["sufficient"] == 0       # one question each
    r = w.client.get(url(w, "skills"), params={"date_from": "2026-10-01"})
    assert skills_by_name(r)["Alg"]["limited"] == 3
    r = w.client.get(url(w, "skills"), params={"date_to": "2026-09-30"})
    assert skills_by_name(r)["Alg"]["sufficient"] == 3
    r = w.client.get(url(w, "skills"), params={"skill_id": w.skill["Geo"]})
    assert [s["name"] for s in r.json()["skills"]] == ["Geo"]
    assert w.client.get(url(w, "skills"), params={"test_ids": "nope"}).status_code == 422


def test_target_not_set_shows_scores_but_no_status(w):
    assert w.client.patch(f"/api/classes/{w.cid}", json={"meets_target_pct": None}).status_code == 200
    body = w.client.get(url(w, "skills")).json()
    assert body["target_set"] is False
    alg = {s["name"]: s for s in body["skills"]}["Alg"]
    assert alg["met"] == alg["developing"] == alg["review"] == 0 and alg["unrated"] == 3 and alg["pct_meeting"] is None
    m = w.client.get(url(w, "matrix")).json()
    cell = m["cells"][w.code["S2"]][w.skill["Alg"]]
    assert m["target_set"] is False and cell["status"] is None and cell["meets"] is None and cell["score_pct"] == 75.0
    assert w.client.get(url(w, f"skills/{w.skill['Alg']}")).json()["needs_review"] == []


def test_band_edge_through_the_api(w):
    # S2 is at 75%. target 80 and band 5 -> 75 is exactly target - band: developing. Band 4: review.
    assert w.client.patch(f"/api/classes/{w.cid}", json={"developing_band_pct": 5}).json()["developing_band_pct"] in (5, "5")
    m = w.client.get(url(w, "matrix")).json()
    assert m["cells"][w.code["S2"]][w.skill["Alg"]]["status"] == "developing"
    w.client.patch(f"/api/classes/{w.cid}", json={"developing_band_pct": 4})
    m = w.client.get(url(w, "matrix")).json()
    assert m["cells"][w.code["S2"]][w.skill["Alg"]]["status"] == "review"
    assert w.client.patch(f"/api/classes/{w.cid}", json={"developing_band_pct": 51}).status_code == 422
    assert w.client.get(f"/api/classes/{w.cid}").json()["meets_target_pct"] in (80, "80")   # patch of one field keeps the other


def test_matrix(w):
    m = w.client.get(url(w, "matrix")).json()
    assert [s["name"] for s in m["students"]] == ["S1", "S2", "S3", "S4", "S5"]
    assert {s["name"] for s in m["skills"]} == {"Alg", "Geo"}
    alg = w.skill["Alg"]
    c1, c2, c3 = (m["cells"][w.code[n]][alg] for n in ("S1", "S2", "S3"))
    assert (c1["status"], c1["score_pct"], c1["items"], c1["assessments"], c1["latest_date"]) == ("met", 100.0, 4, 2, "2026-10-01")
    assert (c2["status"], c2["earned"], c2["possible"]) == ("developing", 3, 4)
    assert c3["status"] == "review" and c3["score_pct"] == 50.0
    assert m["cells"][w.code["S4"]][alg]["absent"] is True and m["cells"][w.code["S5"]][alg]["evidence"] == "none"
    geo = w.skill["Geo"]
    assert m["cells"][w.code["S3"]][geo]["evidence"] == "none" and m["cells"][w.code["S3"]][geo]["absent"] is False
    assert m["cells"][w.code["S2"]][geo]["evidence"] == "limited" and m["cells"][w.code["S2"]][geo]["possible"] == 2


def test_errors(w):
    r = w.client.get(url(w, "errors"))
    assert r.status_code == 200, r.text
    [e] = r.json()
    assert (e["label"], e["question_label"], e["count"]) == ("sign error", "1", 2)
    assert sorted(e["example_crop_ids"]) == sorted(w.crop.values())


def test_progress_one_series_per_comparable_group(w):
    series = {s["name"]: s["series"] for s in w.client.get(url(w, "progress")).json()["skills"]}
    [g] = series["Alg"]
    assert g["group_label"] == "1 \u2192 5"
    assert [(p["mean_pct"], p["n"], p["date"], p["date_source"], p["version"]) for p in g["points"]] == [
        (33.3, 3, "2026-09-01", "first_scan", 1), (100.0, 3, "2026-10-01", "first_scan", 1)]
    assert series["Geo"] == []
    # one test only: no series
    only = w.client.get(url(w, "progress"), params={"test_ids": str(w.test1)}).json()["skills"]
    assert all(s["series"] == [] for s in only)


def test_two_disjoint_link_pairs_make_two_series(w):
    with admin_tx() as c:
        q8 = c.execute("insert into questions (teacher_id, test_id, label, position, type, points) "
                       "values (%s,%s,'8',9,'computational',1) returning id", (w.tid, w.test1)).fetchone()["id"]
        q9 = c.execute("insert into questions (teacher_id, test_id, label, position, type, points, comparable_question_id) "
                       "values (%s,%s,'9',9,'computational',1,%s) returning id", (w.tid, w.test2, q8)).fetchone()["id"]
        for q, tid, pts in ((q8, w.test1, 1), (q9, w.test2, 0)):
            part = c.execute("insert into rubric_parts (teacher_id, question_id, name, points, skill_id) "
                             "values (%s,%s,'Answer',1,%s) returning id", (w.tid, q, w.skill["Alg"])).fetchone()["id"]
            a = c.execute("insert into answers (teacher_id, copy_id, question_id) values (%s,%s,%s) returning id",
                          (w.tid, w.copy[("S1", tid)], q)).fetchone()["id"]
            c.execute("insert into scores (teacher_id, answer_id, rubric_part_id, points, source, state) "
                      "values (%s,%s,%s,%s,'auto','final')", (w.tid, a, part, pts))
    series = {s["name"]: s["series"] for s in w.client.get(url(w, "progress")).json()["skills"]}["Alg"]
    assert sorted(g["group_label"] for g in series) == ["1 \u2192 5", "8 \u2192 9"]
    other = next(g for g in series if g["group_label"] == "8 \u2192 9")
    assert [p["mean_pct"] for p in other["points"]] == [100.0, 0.0]      # never one mixed line


def test_given_on_sets_the_order_of_same_day_tests(w):
    # Both tests are made and scanned on the same day. The teacher says T2 was given first.
    same = datetime(2026, 9, 1, 12, tzinfo=timezone.utc)
    with admin_tx() as c:
        c.execute("update tests set created_at = %s where id in (%s, %s)", (same, w.test1, w.test2))
        c.execute("update batches set created_at = %s where test_id in (%s, %s)", (same, w.test1, w.test2))
    assert w.client.patch(f"/api/tests/{w.test2}", json={"given_on": "2026-09-05"}).json()["given_on"] == "2026-09-05"
    assert w.client.patch(f"/api/tests/{w.test1}", json={"given_on": "2026-10-05"}).status_code == 200
    assert w.client.get(f"/api/tests/{w.test1}").json()["given_on"] == "2026-10-05"
    p = w.client.get(url(w, f"students/{w.code['S2']}")).json()
    alg = next(s for s in p["skills"] if s["name"] == "Alg")
    assert [(h["test_id"], h["date"], h["date_source"]) for h in alg["history"]] == [
        (str(w.test2), "2026-09-05", "given"), (str(w.test1), "2026-10-05", "given")]
    [g] = p["earlier_vs_latest"]
    assert g["earlier"]["test_id"] == str(w.test2) and g["latest"]["test_id"] == str(w.test1)
    assert g["earlier"]["score_pct"] == 100 and g["latest"]["score_pct"] == 0
    assert g["growth"] is None and g["limited"] is True        # one linked item: not precise
    series = {s["name"]: s["series"] for s in w.client.get(url(w, "progress")).json()["skills"]}["Alg"]
    assert [p["test_id"] for p in series[0]["points"]] == [str(w.test2), str(w.test1)]
    # the date filter uses the given date
    r = w.client.get(url(w, "skills"), params={"date_from": "2026-10-01"})        # T1 only: 3 questions
    assert skills_by_name(r)["Alg"]["sufficient"] == 3
    r = w.client.get(url(w, "skills"), params={"date_to": "2026-09-30"})          # T2 only: 1 question
    assert skills_by_name(r)["Alg"]["limited"] == 3
    with admin_tx() as c:
        rows = c.execute("select old_value, new_value from audit_log where what = %s", (f"test:{w.test2}.given_on",)).fetchall()
    assert [(r["old_value"], r["new_value"]) for r in rows] == [(None, "2026-09-05")]
    assert w.client.patch(f"/api/tests/{w.test2}", json={"given_on": "2026-09-05"}).status_code == 200  # no change: no row
    assert w.client.patch(f"/api/tests/{w.test2}", json={"given_on": "not a date"}).status_code == 422


def test_date_comes_from_first_scan_then_created(w):
    with admin_tx() as c:
        c.execute("update batches set kind = 'key' where test_id = %s", (w.test2,))   # no student batch: created_at is used
    p = w.client.get(url(w, f"students/{w.code['S2']}")).json()
    alg = next(s for s in p["skills"] if s["name"] == "Alg")
    assert [(h["date"], h["date_source"]) for h in alg["history"]] == [("2026-09-01", "first_scan"), ("2026-10-01", "created")]


def test_given_on_other_teacher_404(w, client_b):
    assert client_b.patch(f"/api/tests/{w.test1}", json={"given_on": "2026-09-05"}).status_code == 404


def test_skill_filter_drops_untagged_rows_everywhere(w):
    p = w.client.get(url(w, f"students/{w.code['S2']}"), params={"skill_id": w.skill["Alg"]}).json()
    assert p["evidence"]["items"] == 4 and p["overall"] == {"earned": 3, "possible": 4}
    assert p["reasoning_vs_execution"] is None and [s["name"] for s in p["skills"]] == ["Alg"]


def test_skill_drilldown(w):
    r = w.client.get(url(w, f"skills/{w.skill['Alg']}"))
    assert r.status_code == 200, r.text
    d = r.json()
    [n] = d["needs_review"]
    assert n["name"] == "S3" and n["cell"]["status"] == "review"
    q1 = next(a for a in n["answers"] if a["question_label"] == "1")
    assert q1["crop_ids"] == [w.crop["S3"]] and (q1["points"], q1["possible"]) == (0, 1)
    assert d["evidence_counts"] == {"sufficient": 3, "limited": 0, "none": 0, "absent": 2}
    assert sorted(q["label"] for q in d["questions"]) == ["1", "2", "3", "5"]
    assert w.client.get(url(w, f"skills/{uuid.uuid4()}")).status_code == 404


def test_student_profile(w):
    p = w.client.get(url(w, f"students/{w.code['S2']}")).json()
    assert p["name"] == "S2"
    alg = next(s for s in p["skills"] if s["name"] == "Alg")
    assert alg["latest"]["status"] == "developing" and [h["cell"]["items"] for h in alg["history"]] == [3, 1]
    assert [(h["date_source"], h["version"]) for h in alg["history"]] == [("first_scan", 1)] * 2
    assert p["growth_available"] is True
    [g] = p["earlier_vs_latest"]
    assert g["label"] == "growth" and g["growth"] is None and g["limited"] is True
    assert g["earlier"]["score_pct"] == 0 and g["latest"]["score_pct"] == 100
    assert p["strengths"] == [] and p["next_target"]["name"] == "Alg"
    assert sorted(q["question_label"] for q in p["next_target"]["questions"]) == ["1", "2", "3", "5"]
    assert p["reasoning_vs_execution"] == {"reasoning": {"earned": 0, "possible": 1}, "execution": {"earned": 0, "possible": 1}}
    assert p["recurring_errors"] == [{"label": "sign error", "observations": 1, "assessments": 1, "recurring": False,
                                      "crop_ids": [w.crop["S2"]]}]
    assert p["evidence"]["items"] == 6 and p["evidence"]["assessments"] == 2
    assert p["overall"] == {"earned": 3, "possible": 7}
    s1 = w.client.get(url(w, f"students/{w.code['S1']}")).json()
    assert [s["name"] for s in s1["strengths"]] == ["Alg"] and s1["next_target"] is None
    assert w.client.get(url(w, "students/nobody")).status_code == 404


def test_question_analysis(w):
    r = w.client.get(f"/api/tests/{w.test1}/dashboard/questions")
    assert r.status_code == 200, r.text
    qs = {q["label"]: q for q in r.json()}
    q1 = qs["1"]
    assert (q1["responses"], q1["omissions"], q1["missing"], q1["possible"]) == (3, 0, 0, 1)
    assert q1["mean_points"] == pytest.approx(1 / 3) and q1["deductions_by_part"][0]["points_lost"] == 2
    q4 = qs["4"]
    assert (q4["responses"], q4["omissions"], q4["missing"], q4["mean_points"]) == (1, 1, 1, 1)
    assert [d["points_lost"] for d in q4["deductions_by_part"]] == [1, 1]
    assert qs["6"]["choice_counts"] == {"A": 1, "B": 1, "C": 0, "D": 0, "blank": 1}
    assert qs["1"]["choice_counts"] is None and qs["1"]["flagged"] is False
    assert w.client.get(f"/api/tests/{w.test3}/dashboard/questions").status_code == 409


def test_distribution(w):
    d = w.client.get(f"/api/tests/{w.test1}/dashboard/distribution").json()
    # S1 6 of 6, S2 2 of 6, S3 1 of 4 (its missing answer is left out); S4 was absent.
    assert d["n"] == 3 and [b["count"] for b in d["bins"]] == [0, 0, 1, 1, 0, 0, 0, 0, 0, 1]
    assert (d["q1"], d["median"], d["q3"]) == (25.0, 33.3, 100.0)
    assert d["bins"][0] == {"from": 0, "to": 10, "count": 0}
    assert d["students_with_missing"] == 1        # S3 has no score on question 4


def test_flag_question_audited_and_changes_no_grade(w):
    before = w.client.get(url(w, "matrix")).json()
    r = w.client.post(f"/api/questions/{w.q['1']}/flag", json={"flagged": True})
    assert r.status_code == 200 and r.json()["flagged"] is True
    qs = {q["label"]: q for q in w.client.get(f"/api/tests/{w.test1}/dashboard/questions").json()}
    assert qs["1"]["flagged"] is True
    w.client.post(f"/api/questions/{w.q['1']}/flag", json={"flagged": True})   # no change: no second audit row
    with admin_tx() as c:
        rows = c.execute("select old_value, new_value from audit_log where what like %s",
                         (f"question:{w.q['1']}.flagged",)).fetchall()
    assert [(r["old_value"], r["new_value"]) for r in rows] == [(False, True)]
    assert w.client.get(url(w, "matrix")).json() == before


def test_other_teacher_cannot_read_or_flag(w, client_b):
    for tail in ("skills", "matrix", "errors", "progress", f"skills/{w.skill['Alg']}", f"students/{w.code['S1']}"):
        assert client_b.get(url(w, tail)).status_code == 404, tail
    for tail in ("questions", "distribution"):
        assert client_b.get(f"/api/tests/{w.test1}/dashboard/{tail}").status_code == 404
    assert client_b.post(f"/api/questions/{w.q['1']}/flag", json={"flagged": True}).status_code == 404


def test_sign_in_needed(w, client):
    assert client.get(url(w, "skills")).status_code == 401


def test_effective_date_is_the_utc_date(w):
    late = datetime.fromisoformat("2026-09-01T23:30:00-05:00")        # 2026-09-02 04:30 UTC
    with admin_tx() as c:
        c.execute("update batches set created_at = %s where test_id = %s", (late, w.test1))
    p = w.client.get(url(w, f"students/{w.code['S2']}")).json()
    alg = next(s for s in p["skills"] if s["name"] == "Alg")
    assert alg["history"][0]["date"] == "2026-09-02"
