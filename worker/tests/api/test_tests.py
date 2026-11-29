
import pymupdf as fitz

from gradeapp.db.conn import admin_tx
from gradeapp.printing.layout import safe_area


def _class(client, students=0):
    cid = client.post("/api/classes", json={"name": "P1", "subject": "Maths"}).json()["id"]
    if students:
        csv = "name\n" + "\n".join(f"Student {i}" for i in range(students)) + "\n"
        r = client.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", csv.encode(), "text/csv")})
        assert r.status_code == 200, r.text
    return cid


def _upload(client, cid, pdf, title="Quiz"):
    return client.post(
        f"/api/classes/{cid}/tests", data={"title": title}, files={"file": ("q.pdf", pdf, "application/pdf")}
    )


def _good_layout(w=612, h=792):
    x0, y0, x1, y1 = safe_area(w, h)
    return {
        "questions": [
            {"label": "1", "group_label": None, "type": "mc", "points": 1,
             "boxes": [{"page": 1, "kind": "mc", "rect": [x0, y0, x0 + 150, y0 + 30], "choices": 4}]},
            {"label": "2", "group_label": "Part A", "type": "computational", "points": 3,
             "boxes": [
                 {"page": 1, "kind": "final", "rect": [x0, y0 + 100, x0 + 100, y0 + 140]},
                 {"page": 2, "kind": "work", "rect": [x0, y0, x0 + 200, y0 + 100]},
             ]},
        ]
    }


def _test(client, question_pdf, students=0):
    cid = _class(client, students)
    r = _upload(client, cid, question_pdf)
    assert r.status_code == 200, r.text
    return cid, r.json()


def test_upload_not_pdf(client_a):
    cid = _class(client_a)
    r = _upload(client_a, cid, b"hello")
    assert r.status_code == 400
    assert r.json()["detail"] == "File is not a readable PDF"


def test_upload_too_large(client_a, monkeypatch):
    from gradeapp.api import routes_tests

    monkeypatch.setattr(routes_tests, "MAX_UPLOAD", 100)
    cid = _class(client_a)
    r = _upload(client_a, cid, b"x" * 200)
    assert r.status_code == 413
    assert r.json()["detail"] == "File is larger than 25 MB"


def test_upload_and_pages(client_a, question_pdf):
    cid, t = _test(client_a, question_pdf)
    assert t["page_count"] == 2 and t["status"] == "draft" and t["version"] == 1
    assert client_a.get(f"/api/tests/{t['id']}").json()["title"] == "Quiz"
    assert [x["id"] for x in client_a.get(f"/api/classes/{cid}/tests").json()] == [t["id"]]
    png = client_a.get(f"/api/tests/{t['id']}/pages/1.png")
    assert png.status_code == 200 and png.content[:4] == b"\x89PNG"
    pix = fitz.Pixmap(png.content)
    assert (pix.width, pix.height) == (850, 1100)  # 612x792 pt at 100 DPI
    assert client_a.get(f"/api/tests/{t['id']}/pages/3.png").status_code == 404
    assert client_a.get(f"/api/tests/{t['id']}/pages/0.png").status_code == 404


def test_layout_roundtrip(client_a, question_pdf):
    _, t = _test(client_a, question_pdf)
    r = client_a.put(f"/api/tests/{t['id']}/layout", json=_good_layout())
    assert r.status_code == 200, r.text
    got = client_a.get(f"/api/tests/{t['id']}/layout").json()
    assert [q["label"] for q in got["questions"]] == ["1", "2"]
    assert got["questions"][1]["group_label"] == "Part A"
    assert len(got["questions"][1]["boxes"]) == 2
    assert len(got["pages"]) == 2 and got["pages"][0]["width"] == 612
    with admin_tx() as c:
        parts = c.execute(
            "select p.name, p.points, p.skill_id from rubric_parts p join questions q on q.id = p.question_id "
            "where q.test_id = %s order by q.position",
            (t["id"],),
        ).fetchall()
    assert [(p["name"], float(p["points"]), p["skill_id"]) for p in parts] == [("Answer", 1.0, None), ("Answer", 3.0, None)]
    # A second save replaces everything.
    one = {"questions": [_good_layout()["questions"][0]]}
    assert client_a.put(f"/api/tests/{t['id']}/layout", json=one).status_code == 200
    assert len(client_a.get(f"/api/tests/{t['id']}/layout").json()["questions"]) == 1


def _put_with(client, t, mutate):
    lay = _good_layout()
    mutate(lay)
    return client.put(f"/api/tests/{t['id']}/layout", json=lay)


def test_layout_validation(client_a, question_pdf):
    _, t = _test(client_a, question_pdf)

    def in_qr_zone(lay):  # bottom centre of page 1 is the QR code
        lay["questions"][0]["boxes"][0]["rect"] = [280, 740, 330, 760]

    r = _put_with(client_a, t, in_qr_zone)
    assert r.status_code == 422 and "frame" in r.json()["detail"]

    def two_mc(lay):
        lay["questions"][0]["boxes"].append({"page": 1, "kind": "mc", "rect": [200, 200, 300, 230]})

    assert _put_with(client_a, t, two_mc).status_code == 422

    def no_final(lay):
        lay["questions"][1]["boxes"] = [lay["questions"][1]["boxes"][1]]

    assert _put_with(client_a, t, no_final).status_code == 422

    def zero_points(lay):
        lay["questions"][0]["points"] = 0

    assert _put_with(client_a, t, zero_points).status_code == 422

    def bad_page(lay):
        lay["questions"][0]["boxes"][0]["page"] = 3

    assert _put_with(client_a, t, bad_page).status_code == 422

    def overlap(lay):
        r0 = lay["questions"][0]["boxes"][0]["rect"]
        lay["questions"][1]["boxes"][0]["rect"] = [r0[0] + 10, r0[1] + 5, r0[0] + 90, r0[1] + 25]

    r = _put_with(client_a, t, overlap)
    assert r.status_code == 422 and "overlaps" in r.json()["detail"]

    def touching(lay):  # shares an edge only: allowed
        r0 = lay["questions"][0]["boxes"][0]["rect"]
        lay["questions"][1]["boxes"][0]["rect"] = [r0[0], r0[3], r0[0] + 100, r0[3] + 40]

    assert _put_with(client_a, t, touching).status_code == 200
    # Failed saves changed nothing.
    assert len(client_a.get(f"/api/tests/{t['id']}/layout").json()["questions"]) == 2


def test_print_and_lock(client_a, question_pdf):
    _, t = _test(client_a, question_pdf, students=3)
    tid = t["id"]
    client_a.put(f"/api/tests/{tid}/layout", json=_good_layout())
    assert client_a.get(f"/api/tests/{tid}/print/class-set.pdf").status_code == 404
    r = client_a.post(f"/api/tests/{tid}/print", json={"extra_copies": 2})
    assert r.status_code == 200, r.text
    assert client_a.get(f"/api/tests/{tid}").json()["status"] == "printed"
    with admin_tx() as c:
        copies = c.execute("select * from copies where test_id = %s", (tid,)).fetchall()
    assert len(copies) == 6
    assert sum(1 for x in copies if x["is_key"]) == 1
    assert sum(1 for x in copies if x["student_code"] and not x["is_key"]) == 3
    assert sum(1 for x in copies if x["student_code"] is None and not x["is_key"]) == 2
    assert len({x["copy_code"] for x in copies}) == 6 and all(len(x["copy_code"]) == 8 for x in copies)
    cs = client_a.get(f"/api/tests/{tid}/print/class-set.pdf")
    assert cs.status_code == 200
    with fitz.open(stream=cs.content, filetype="pdf") as d:
        assert d.page_count == 6 * 2
    key = client_a.get(f"/api/tests/{tid}/print/key.pdf")
    with fitz.open(stream=key.content, filetype="pdf") as d:
        assert d.page_count == 2
    # Locked after print.
    r = client_a.put(f"/api/tests/{tid}/layout", json=_good_layout())
    assert r.status_code == 409 and r.json()["detail"] == "Test is printed. Make a new version to change it."
    assert client_a.post(f"/api/tests/{tid}/print", json={}).status_code == 409


def test_print_default_extra_copies(client_a, question_pdf):
    _, t = _test(client_a, question_pdf, students=1)
    assert client_a.post(f"/api/tests/{t['id']}/print").status_code == 200
    with admin_tx() as c:
        n = c.execute("select count(*) n from copies where test_id = %s", (t["id"],)).fetchone()["n"]
    assert n == 1 + 3 + 1


def test_new_version(client_a, question_pdf):
    cid, t = _test(client_a, question_pdf)
    client_a.put(f"/api/tests/{t['id']}/layout", json=_good_layout())
    client_a.post(f"/api/tests/{t['id']}/print", json={"extra_copies": 0})
    r = client_a.post(f"/api/tests/{t['id']}/new-version")
    assert r.status_code == 200, r.text
    v2 = r.json()
    assert v2["version"] == 2 and v2["status"] == "draft" and v2["id"] != t["id"]
    assert v2["page_count"] == 2
    lay = client_a.get(f"/api/tests/{v2['id']}/layout").json()
    assert [q["label"] for q in lay["questions"]] == ["1", "2"]
    assert [len(q["boxes"]) for q in lay["questions"]] == [1, 2]
    assert client_a.get(f"/api/tests/{v2['id']}/pages/2.png").status_code == 200
    # The new version can be edited.
    assert client_a.put(f"/api/tests/{v2['id']}/layout", json=_good_layout()).status_code == 200


def test_other_teacher_gets_404(client_a, client_b, question_pdf):
    cid, t = _test(client_a, question_pdf)
    tid = t["id"]
    assert client_b.get(f"/api/tests/{tid}").status_code == 404
    assert client_b.get(f"/api/tests/{tid}/pages/1.png").status_code == 404
    assert client_b.get(f"/api/tests/{tid}/layout").status_code == 404
    assert client_b.put(f"/api/tests/{tid}/layout", json=_good_layout()).status_code == 404
    assert client_b.post(f"/api/tests/{tid}/print", json={}).status_code == 404
    assert client_b.get(f"/api/tests/{tid}/print/key.pdf").status_code == 404
    assert client_b.post(f"/api/tests/{tid}/new-version").status_code == 404
    assert client_b.get(f"/api/classes/{cid}/tests").status_code == 404
    assert _upload(client_b, cid, question_pdf).status_code == 404
    assert client_a.get(f"/api/tests/{tid}").status_code == 200


def test_put_layout_reads_status_under_lock(client_a, question_pdf, monkeypatch):
    """The status check must happen on a locked row, so a print job cannot slip in."""
    from gradeapp.api import routes_tests

    _, t = _test(client_a, question_pdf)
    seen = []
    real = routes_tests._load_test

    def spy(conn, test_id, for_update=False):
        seen.append(for_update)
        return real(conn, test_id, for_update)

    monkeypatch.setattr(routes_tests, "_load_test", spy)
    assert client_a.put(f"/api/tests/{t['id']}/layout", json=_good_layout()).status_code == 200
    assert seen == [True]
    with admin_tx() as c:
        c.execute("update tests set status = 'printed' where id = %s", (t["id"],))
    seen.clear()
    r = client_a.put(f"/api/tests/{t['id']}/layout", json=_good_layout())
    assert r.status_code == 409 and seen == [True]
