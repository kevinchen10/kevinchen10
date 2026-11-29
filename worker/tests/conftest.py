import sys
import uuid
from pathlib import Path

import psycopg
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent / "fixtures"))

from make_fixtures import make_question_pdf  # noqa: E402

from gradeapp.config import get_settings  # noqa: E402

ADMIN_URL = "postgresql://gradeapp:gradeapp@localhost:5432/gradeapp_test"
APP_URL = "postgresql://gradeapp_app:gradeapp_app@localhost:5432/gradeapp_test"


@pytest.fixture(scope="session")
def settings(tmp_path_factory):
    mp = pytest.MonkeyPatch()
    mp.setenv("ADMIN_DATABASE_URL", ADMIN_URL)
    mp.setenv("APP_DATABASE_URL", APP_URL)
    mp.setenv("DATA_DIR", str(tmp_path_factory.mktemp("data")))
    mp.setenv("READER_MODE", "fake")
    mp.setenv("TASKS_EAGER", "1")
    mp.setenv("JWT_SECRET", "test-secret-test-secret-test-secret-0123456789")
    get_settings.cache_clear()
    yield get_settings()
    get_settings.cache_clear()
    mp.undo()


@pytest.fixture(scope="session")
def db(settings):
    """A fresh, migrated test database. Built once for the session."""
    from gradeapp.db.migrate import apply_migrations

    with psycopg.connect(settings.admin_database_url, autocommit=True) as c:
        c.execute("drop schema if exists app cascade")
        c.execute("drop schema if exists public cascade")
        c.execute("create schema public")
    apply_migrations(settings.admin_database_url)
    return settings.admin_database_url


@pytest.fixture
def make_teacher(db):
    from gradeapp.db.conn import admin_tx

    def _make(email: str) -> uuid.UUID:
        with admin_tx() as c:
            row = c.execute(
                "insert into teachers (email, password_hash) values (%s, 'x') returning id",
                (f"{uuid.uuid4().hex[:8]}-{email}",),
            ).fetchone()
        return row["id"]

    return _make


@pytest.fixture
def teacher_a(make_teacher):
    return make_teacher("a@example.com")


@pytest.fixture
def teacher_b(make_teacher):
    return make_teacher("b@example.com")


@pytest.fixture
def make_client(db):
    """Build a TestClient signed in as a new teacher."""
    from fastapi.testclient import TestClient

    from gradeapp.api.app import create_app

    def _make(label: str = "t") -> TestClient:
        client = TestClient(create_app())
        r = client.post(
            "/api/auth/signup",
            json={
                "email": f"{label}-{uuid.uuid4().hex[:8]}@example.com",
                "password": "correct horse battery",
                "display_name": label,
            },
        )
        assert r.status_code == 200, r.text
        return client

    return _make


@pytest.fixture
def client(db):
    """A TestClient with no sign-in."""
    from fastapi.testclient import TestClient

    from gradeapp.api.app import create_app

    return TestClient(create_app())


@pytest.fixture
def client_a(make_client):
    return make_client("a")


@pytest.fixture
def client_b(make_client):
    return make_client("b")


@pytest.fixture
def question_pdf() -> bytes:
    return make_question_pdf()
