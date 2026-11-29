"""Audit log. One row for each change to a score or similar value."""
from __future__ import annotations

from typing import Any
from uuid import UUID

import psycopg
from psycopg.types.json import Jsonb


def log(conn: psycopg.Connection, actor: UUID | str, entity: str, entity_id: UUID,
        field: str, old: Any, new: Any) -> None:
    """Write one audit_log row in the caller's transaction.

    For an answer, answer_id holds the id. For other entities the id is in `what`.
    """
    is_answer = entity == "answer"
    what = f"{entity}.{field}" if is_answer else f"{entity}:{entity_id}.{field}"
    conn.execute(
        "insert into audit_log (actor, what, answer_id, old_value, new_value) "
        "values (%s, %s, %s, %s, %s)",
        (str(actor), what, entity_id if is_answer else None, Jsonb(old), Jsonb(new)),
    )
