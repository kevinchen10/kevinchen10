import hashlib
import os
import sys
import uuid
from collections import OrderedDict
from pathlib import Path

import psycopg
import pymupdf
import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent / "fixtures"))

from make_fixtures import make_question_pdf  # noqa: E402

from gradeapp.config import get_settings  # noqa: E402

# Each test process owns one database. `make test` starts several processes (see scripts/test.sh)
# and gives each its own name in GRADEAPP_TEST_DB, so they cannot drop each other's tables.
DEFAULT_DB = "gradeapp_test"
DB_NAME = os.environ.get("GRADEAPP_TEST_DB", DEFAULT_DB)
ADMIN_URL = f"postgresql://gradeapp:gradeapp@localhost:5432/{DB_NAME}"
APP_URL = f"postgresql://gradeapp_app:gradeapp_app@localhost:5432/{DB_NAME}"


def _ensure_database() -> None:
    """Create the shard database when it is missing. The owner role has CREATEDB."""
    if DB_NAME == DEFAULT_DB:
        return
    base = f"postgresql://gradeapp:gradeapp@localhost:5432/{DEFAULT_DB}"
    with psycopg.connect(base, autocommit=True) as c:
        if not c.execute("select 1 from pg_database where datname = %s", (DB_NAME,)).fetchone():
            c.execute(f'create database "{DB_NAME}" owner gradeapp')


@pytest.fixture(scope="session", autouse=True)
def _fast_pdf_save():
    """Save PDFs without the zlib pass. It costs about 1.5 s for each 300 DPI scan page.

    The scan pixels are the same and so is every check on them. Only the file is bigger.
    Tests that look at the real save path use the `real_pdf_deflate` marker.
    """
    orig = pymupdf.Document.tobytes

    def tobytes(self, *args, **kw):
        if kw.get("deflate"):
            kw["deflate"] = False
        return orig(self, *args, **kw)

    pymupdf.Document.tobytes = tobytes
    yield orig
    pymupdf.Document.tobytes = orig


@pytest.fixture(scope="session", autouse=True)
def _cheap_password_hash():
    """Each test teacher signs up with a password. The default argon2 cost is about 70 ms each.
    A hash made with low cost is checked the same way, so the tests still cover hash and verify."""
    from argon2 import PasswordHasher

    from gradeapp import auth

    real = auth._hasher
    auth._hasher = PasswordHasher(time_cost=1, memory_cost=1024, parallelism=1)
    yield
    auth._hasher = real


@pytest.fixture(scope="session", autouse=True)
def _scan_cache():
    """Many tests scan the same copy with the same seed. Keep the last results, keyed by the inputs.

    The output depends only on its inputs, so a hit is the same bytes as a new run.
    The cache is small because each scan is several MB. Tests with the `real_pdf_deflate`
    marker skip it and call the real function.
    """
    from gradeapp.devtools import synth

    real = synth.scanify
    cache: OrderedDict = OrderedDict()
    state = {"on": True}

    def scanify(pdf, seed, *args, **kw):
        if not state["on"]:
            return real(pdf, seed, *args, **kw)
        opts = tuple(sorted((k, repr(sorted(v)) if isinstance(v, (set, frozenset)) else repr(v)) for k, v in kw.items()))
        key = (hashlib.sha256(pdf).digest(), seed, args, opts)
        if key in cache:
            cache.move_to_end(key)
            return cache[key]
        out = cache[key] = real(pdf, seed, *args, **kw)
        if len(cache) > 24:
            cache.popitem(last=False)
        return out

    synth.scanify = scanify
    yield state
    synth.scanify = real


@pytest.fixture(autouse=True)
def _pdf_deflate(_scan_cache, request, _fast_pdf_save):
    if request.node.get_closest_marker("real_pdf_deflate"):
        _scan_cache["on"] = False
        saved = pymupdf.Document.tobytes
        pymupdf.Document.tobytes = _fast_pdf_save
        yield
        pymupdf.Document.tobytes = saved
        _scan_cache["on"] = True
    else:
        yield


@pytest.fixture(scope="session")
def settings(tmp_path_factory):
    mp = pytest.MonkeyPatch()
    mp.setenv("ADMIN_DATABASE_URL", ADMIN_URL)
    mp.setenv("APP_DATABASE_URL", APP_URL)
    mp.setenv("DATA_DIR", str(tmp_path_factory.mktemp("data")))
    mp.setenv("READER_MODE", "fake")
    mp.setenv("TASKS_EAGER", "1")
    mp.setenv("JWT_SECRET", "test-secret-test-secret-test-secret-0123456789")
    # The math helper process has a time limit (3 s by default). Under load from several test
    # processes a normal call can pass it. Only the test environment gets the longer limit;
    # tests that check the limit set their own value.
    mp.setenv("MATH_TIMEOUT_S", "10")
    get_settings.cache_clear()
    yield get_settings()
    get_settings.cache_clear()
    mp.undo()


@pytest.fixture(scope="session")
def db(settings):
    """A fresh, migrated test database. Built once for the session."""
    from gradeapp.db.migrate import apply_migrations

    # Two pytest runs on one database would drop each other's tables. This lock makes the
    # second run wait until the first one ends. The lock goes when this connection closes.
    _ensure_database()
    guard = psycopg.connect(settings.admin_database_url, autocommit=True)
    guard.execute("select pg_advisory_lock(727002)")
    with psycopg.connect(settings.admin_database_url, autocommit=True) as c:
        c.execute("drop schema if exists app cascade")
        c.execute("drop schema if exists public cascade")
        c.execute("create schema public")
    apply_migrations(settings.admin_database_url)
    yield settings.admin_database_url
    guard.close()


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
