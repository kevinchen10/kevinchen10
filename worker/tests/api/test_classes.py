import uuid


def _class(client, name="Period 1", subject="Math"):
    r = client.post("/api/classes", json={"name": name, "subject": subject})
    assert r.status_code == 200, r.text
    return r.json()["id"]


def test_roster_import_handles_bom_spaces_blank_lines_and_duplicate_names(client_a):
    cid = _class(client_a)
    csv = "﻿name,external_id\n  Ana Diaz , 17\n\nAna Diaz,18\n"
    r = client_a.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", csv.encode("utf-8"))})
    assert r.status_code == 200, r.text
    assert r.json()["added"] == 2
    roster = client_a.get(f"/api/classes/{cid}/roster").json()
    codes = [s["student_code"] for s in roster]
    assert len(set(codes)) == 2 and all(len(c) == 8 for c in codes)
    assert {s["name"] for s in roster} == {"Ana Diaz"}
    assert {s["external_id"] for s in roster} == {"17", "18"}


def test_roster_without_name_column_400(client_a):
    cid = _class(client_a)
    r = client_a.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", b"id,x\n1,2\n")})
    assert r.status_code == 400 and r.json()["detail"] == "CSV needs a 'name' column"


def test_roster_not_utf8_400(client_a):
    cid = _class(client_a)
    r = client_a.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", b"name\n\xff\xfe\xfa\n")})
    assert r.status_code == 400


def test_reimport_keeps_existing_codes(client_a):
    cid = _class(client_a)
    csv = b"name,external_id\nBo Lee,5\nCy Fox,6\n"
    client_a.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", csv)})
    before = {(s["name"], s["external_id"]): s["student_code"] for s in client_a.get(f"/api/classes/{cid}/roster").json()}
    csv2 = b"name,external_id\nBo Lee,5\nDi Wu,7\n"
    r = client_a.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", csv2)})
    assert r.json()["added"] == 1
    after = {(s["name"], s["external_id"]): s["student_code"] for s in client_a.get(f"/api/classes/{cid}/roster").json()}
    assert len(after) == 3
    for k, v in before.items():
        assert after[k] == v


def test_reimport_same_file_adds_nothing_even_for_blank_external_id(client_a):
    cid = _class(client_a)
    csv = b"name\nEd Ng\nEd Ng\n"
    assert client_a.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", csv)}).json()["added"] == 2
    assert client_a.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", csv)}).json()["added"] == 0


def test_class_of_other_teacher_404(client_a, client_b):
    cid = _class(client_a)
    assert client_b.get(f"/api/classes/{cid}").status_code == 404
    assert client_b.patch(f"/api/classes/{cid}", json={"meets_target_pct": 80}).status_code == 404
    r = client_b.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", b"name\nX\n")})
    assert r.status_code == 404
    assert client_b.get(f"/api/classes/{cid}/roster").status_code == 404
    assert client_a.get(f"/api/classes/{cid}/roster").json() == []
    assert client_b.get("/api/classes").json() == []
    assert client_b.get(f"/api/classes/{uuid.uuid4()}").status_code == 404


def test_meets_target_null_until_set(client_a):
    cid = _class(client_a)
    assert client_a.get(f"/api/classes/{cid}").json()["meets_target_pct"] is None
    r = client_a.patch(f"/api/classes/{cid}", json={"meets_target_pct": 75})
    assert r.status_code == 200 and float(r.json()["meets_target_pct"]) == 75
    assert float(client_a.get(f"/api/classes/{cid}").json()["meets_target_pct"]) == 75
    assert client_a.patch(f"/api/classes/{cid}", json={"meets_target_pct": 101}).status_code == 422


def test_classes_need_sign_in(client):
    assert client.get("/api/classes").status_code == 401


def test_skills_create_list_and_duplicate(client_a, client_b):
    assert client_a.post("/api/skills", json={"name": "Fractions"}).status_code == 200
    assert client_a.post("/api/skills", json={"name": "Fractions"}).status_code == 409
    assert [s["name"] for s in client_a.get("/api/skills").json()] == ["Fractions"]
    assert client_b.get("/api/skills").json() == []
    assert client_b.post("/api/skills", json={"name": "Fractions"}).status_code == 200
