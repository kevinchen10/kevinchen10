"""Rule store. Uses a teacher_tx connection, so row-level security applies."""
from __future__ import annotations

from pydantic import ValidationError
from psycopg.types.json import Jsonb

from .models import RULE_KINDS, RuleRecord

_COLS = "id, scope, scope_ref, kind, fields, rule_text, active"


def _record(row: dict) -> RuleRecord:
    return RuleRecord(
        id=str(row["id"]),
        scope=row["scope"],
        scope_ref=row["scope_ref"],
        kind=row["kind"],
        fields=row["fields"],
        text=row["rule_text"],
        active=row["active"],
    )


def _validate_fields(kind: str, fields: dict | None) -> dict | None:
    if fields is None:
        return None
    model = RULE_KINDS.get(kind)
    if model is None:
        raise ValueError(f"Unknown rule kind: {kind}")
    try:
        return model.model_validate(fields).model_dump()
    except ValidationError as e:
        raise ValueError(f"Bad fields for rule kind {kind}: {e}") from e


_SCOPES = ("question", "test", "subject", "teacher")


def _check_shape(scope, scope_ref, kind, fields, text) -> None:
    """Check that a rule is well formed. Raise ValueError if not."""
    if scope not in _SCOPES:
        raise ValueError(f"Unknown scope: {scope}")
    if scope == "teacher" and scope_ref is not None:
        raise ValueError("A teacher rule has no scope_ref")
    if scope != "teacher" and not scope_ref:
        raise ValueError(f"A {scope} rule needs a scope_ref")
    if kind in RULE_KINDS:
        if fields is None:
            raise ValueError(f"Rule kind {kind} needs fields")
    elif kind == "text":
        if fields is not None:
            raise ValueError("A text rule has no fields")
        if not (text and text.strip()):
            raise ValueError("A text rule needs text")
    else:
        raise ValueError(f"Unknown rule kind: {kind}")


def list_rules(conn) -> list[RuleRecord]:
    rows = conn.execute(f"select {_COLS} from rules order by created_at, id").fetchall()
    return [_record(r) for r in rows]


def create_rule(
    conn, scope, scope_ref, kind, fields=None, text=None, source_example=None
) -> RuleRecord:
    _check_shape(scope, scope_ref, kind, fields, text)
    clean = _validate_fields(kind, fields)
    row = conn.execute(
        f"""insert into rules (scope, scope_ref, kind, fields, rule_text, source_example, created_at)
            values (%s, %s, %s, %s, %s, %s, clock_timestamp()) returning {_COLS}""",
        (
            scope,
            scope_ref,
            kind,
            Jsonb(clean) if clean is not None else None,
            text,
            Jsonb(source_example) if source_example is not None else None,
        ),
    ).fetchone()
    return _record(row)


_UPDATABLE = {"fields", "text", "active", "scope", "scope_ref"}


def update_rule(conn, rule_id, **changes) -> RuleRecord:
    bad = set(changes) - _UPDATABLE
    if bad:
        raise ValueError(f"Cannot change: {', '.join(sorted(bad))}")
    row = conn.execute(f"select {_COLS} from rules where id = %s", (rule_id,)).fetchone()
    if row is None:
        raise LookupError("Rule not found")
    _check_shape(
        changes.get("scope", row["scope"]),
        changes.get("scope_ref", row["scope_ref"]),
        row["kind"],
        changes.get("fields", row["fields"]),
        changes.get("text", row["rule_text"]),
    )
    sets, vals = [], []
    for key, val in changes.items():
        if key == "fields":
            val = _validate_fields(row["kind"], val)
            val = Jsonb(val) if val is not None else None
        sets.append(f"{'rule_text' if key == 'text' else key} = %s")
        vals.append(val)
    if not sets:
        return _record(row)
    new = conn.execute(
        f"update rules set {', '.join(sets)} where id = %s returning {_COLS}",
        (*vals, rule_id),
    ).fetchone()
    return _record(new)
