"""Gate state storage. Rows are filtered by row-level security."""
from __future__ import annotations

import json

import psycopg

from .machine import GateState

KINDS = ("mc_letter", "computational_correct", "partial_credit")

_COLS = "state, decisions_count, agreed_count, spot_history, demoted_reason"


def _check(kind: str) -> None:
    if kind not in KINDS:
        raise ValueError(f"Unknown decision kind: {kind}")


def _to_state(row) -> GateState:
    return GateState(
        row["state"],
        row["decisions_count"],
        row["agreed_count"],
        tuple(bool(x) for x in row["spot_history"]),
        row["demoted_reason"],
    )


def get_state(conn: psycopg.Connection, kind: str) -> GateState:
    _check(kind)
    row = conn.execute(f"select {_COLS} from gate_state where kind = %s", (kind,)).fetchone()
    return _to_state(row) if row else GateState.initial()


def lock_state(conn: psycopg.Connection, kind: str) -> GateState:
    """Read the row and lock it until the transaction ends. Use before save_state."""
    _check(kind)
    row = conn.execute(
        f"select {_COLS} from gate_state where kind = %s for update", (kind,)
    ).fetchone()
    if row is None:
        # Make the row so that a second caller waits on it.
        conn.execute(
            "insert into gate_state (kind) values (%s) on conflict (teacher_id, kind) do nothing",
            (kind,),
        )
        row = conn.execute(
            f"select {_COLS} from gate_state where kind = %s for update", (kind,)
        ).fetchone()
    return _to_state(row)


def save_state(conn: psycopg.Connection, kind: str, st: GateState) -> None:
    _check(kind)
    conn.execute(
        """insert into gate_state
             (kind, state, decisions_count, agreed_count, spot_history, demoted_reason)
           values (%s, %s, %s, %s, %s::jsonb, %s)
           on conflict (teacher_id, kind) do update set
             state = excluded.state,
             decisions_count = excluded.decisions_count,
             agreed_count = excluded.agreed_count,
             spot_history = excluded.spot_history,
             demoted_reason = excluded.demoted_reason""",
        (kind, st.state, st.decisions, st.agreements, json.dumps(list(st.spot_history)),
         st.demoted_reason),
    )


def list_states(conn: psycopg.Connection) -> list[tuple[str, GateState]]:
    """All three kinds, in a fixed order. A kind with no row is the initial state."""
    rows = {r["kind"]: r for r in conn.execute(f"select kind, {_COLS} from gate_state")}
    return [(k, _to_state(rows[k]) if k in rows else GateState.initial()) for k in KINDS]
