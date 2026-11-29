import uuid

import psycopg
import pytest

from gradeapp.config import get_settings

ADMIN_URL = "postgresql://gradeapp:gradeapp@localhost:5432/gradeapp_test"
APP_URL = "postgresql://gradeapp_app:gradeapp_app@localhost:5432/gradeapp_test"


@pytest.fixture(scope="session")
def settings(tmp_path_factory):
    mp = pytest.MonkeyPatch()
    mp.setenv("ADMIN_DATABASE_URL", ADMIN_URL)
    mp.setenv("APP_DATABASE_URL", APP_URL)
    mp.setenv("DATA_DIR", str(tmp_path_factory.mktemp("data")))
    mp.setenv("READER_MODE", "fake")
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
