import uuid

from gradeapp.db.conn import admin_tx

PW = "correct horse battery"


def _email():
    return f"{uuid.uuid4().hex[:8]}@example.com"


def test_signup_login_me(client):
    email = _email()
    r = client.post("/api/auth/signup", json={"email": email, "password": PW, "display_name": "Ms K"})
    assert r.status_code == 200
    assert "ga_session" in r.cookies
    me = client.get("/api/auth/me").json()
    assert me["email"] == email and me["display_name"] == "Ms K"
    client.post("/api/auth/logout")
    assert client.get("/api/auth/me").status_code == 401
    r = client.post("/api/auth/login", json={"email": email, "password": PW})
    assert r.status_code == 200
    assert client.get("/api/auth/me").json()["email"] == email


def test_wrong_password_401(client):
    email = _email()
    client.post("/api/auth/signup", json={"email": email, "password": PW, "display_name": ""})
    client.post("/api/auth/logout")
    r = client.post("/api/auth/login", json={"email": email, "password": "nope-nope-nope"})
    assert r.status_code == 401
    assert client.post("/api/auth/login", json={"email": _email(), "password": PW}).status_code == 401


def test_duplicate_email_409(client):
    email = _email()
    body = {"email": email, "password": PW, "display_name": ""}
    assert client.post("/api/auth/signup", json=body).status_code == 200
    assert client.post("/api/auth/signup", json=body).status_code == 409


def test_password_stored_as_argon2(client, db):
    email = _email()
    client.post("/api/auth/signup", json={"email": email, "password": PW, "display_name": ""})
    with admin_tx() as c:
        row = c.execute("select password_hash from teachers where email=%s", (email,)).fetchone()
    assert row["password_hash"].startswith("$argon2")


def test_me_without_cookie_401(client):
    assert client.get("/api/auth/me").status_code == 401


def test_bad_token_401(client):
    client.cookies.set("ga_session", "not-a-token")
    assert client.get("/api/auth/me").status_code == 401


def test_expired_token_401(client, settings):
    import time

    import jwt

    token = jwt.encode(
        {"sub": str(uuid.uuid4()), "exp": int(time.time()) - 10}, settings.jwt_secret, algorithm="HS256"
    )
    client.cookies.set("ga_session", token)
    assert client.get("/api/auth/me").status_code == 401


def test_patch_settings_retention(client_a):
    r = client_a.patch("/api/settings", json={"scan_retention_days": 30})
    assert r.status_code == 200
    assert client_a.get("/api/auth/me").json()["scan_retention_days"] == 30
    assert client_a.patch("/api/settings", json={"scan_retention_days": -1}).status_code == 422


def test_system_reports_fake_mode(client_a):
    assert client_a.get("/api/system").json() == {"reader_mode": "fake"}


def test_system_needs_no_sign_in(client):
    r = client.get("/api/system")
    assert r.status_code == 200
    assert r.json() == {"reader_mode": "fake"}


def test_new_student_code_alphabet():
    from gradeapp.auth import new_student_code

    alphabet = set("0123456789ABCDEFGHJKMNPQRSTVWXYZ")
    codes = {new_student_code() for _ in range(200)}
    assert len(codes) == 200
    assert all(len(c) == 8 and set(c) <= alphabet for c in codes)


def test_audit_log_writes_row(teacher_a, db):
    from gradeapp import audit
    from gradeapp.db.conn import teacher_tx

    ent = uuid.uuid4()
    with teacher_tx(teacher_a) as c:
        audit.log(c, teacher_a, "answer", ent, "score", 1, 2)
    with teacher_tx(teacher_a) as c:
        row = c.execute("select * from audit_log").fetchone()
    assert row["actor"] == str(teacher_a)
    assert row["answer_id"] == ent
    assert row["old_value"] == 1 and row["new_value"] == 2
    assert "score" in row["what"]
