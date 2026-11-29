"""Apply plain-SQL migrations in name order."""
from __future__ import annotations

import sys
from pathlib import Path

import psycopg

MIGRATIONS_DIR = Path(__file__).resolve().parents[2] / "migrations"


def apply_migrations(admin_url: str) -> list[str]:
    """Apply new migrations. Return the names applied this time."""
    applied: list[str] = []
    with psycopg.connect(admin_url, autocommit=True) as conn:
        conn.execute("create schema if not exists app")
        conn.execute(
            "create table if not exists app.schema_migrations ("
            "name text primary key, applied_at timestamptz not null default now())"
        )
        # One migration run at a time.
        conn.execute("select pg_advisory_lock(727001)")
        try:
            done = {r[0] for r in conn.execute("select name from app.schema_migrations")}
            for path in sorted(MIGRATIONS_DIR.glob("*.sql")):
                if path.name in done:
                    continue
                with conn.transaction():
                    conn.execute(path.read_text())
                    conn.execute("insert into app.schema_migrations (name) values (%s)", (path.name,))
                applied.append(path.name)
        finally:
            conn.execute("select pg_advisory_unlock(727001)")
    return applied


if __name__ == "__main__":
    from ..config import get_settings

    names = apply_migrations(get_settings().admin_database_url)
    print("applied:", ", ".join(names) if names else "nothing")
    sys.exit(0)
