"""Database connections. One transaction per call."""
from __future__ import annotations

from contextlib import contextmanager
from typing import Iterator
from uuid import UUID

import psycopg
from psycopg.rows import dict_row

from ..config import get_settings


@contextmanager
def teacher_tx(teacher_id: UUID) -> Iterator[psycopg.Connection]:
    """App-role transaction. Row-level security shows only this teacher's rows."""
    with psycopg.connect(get_settings().app_database_url, row_factory=dict_row) as conn:
        # set_config(..., true) is the same as SET LOCAL, but takes a bound value.
        conn.execute("select set_config('app.teacher_id', %s, true)", (str(teacher_id),))
        yield conn


@contextmanager
def admin_tx() -> Iterator[psycopg.Connection]:
    """Owner-role transaction. Skips row-level security. Use only for sign-in lookup,
    migrations, retention jobs and tests."""
    with psycopg.connect(get_settings().admin_database_url, row_factory=dict_row) as conn:
        yield conn
