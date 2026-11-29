"""Rules: list, create, change."""
from __future__ import annotations

from contextlib import contextmanager
from typing import Iterator, Literal
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from .. import audit
from ..rules import repo
from ..rules.models import RuleRecord
from ..rules.resolve import resolve
from ..rules.sync import sync_key_review_tests
from .deps import Conn, current_teacher

router = APIRouter()


class RuleIn(BaseModel):
    scope: Literal["question", "test", "subject", "teacher"]
    scope_ref: str | None = None
    kind: str
    fields: dict | None = None
    text: str | None = None
    source_example: dict | None = None


class RulePatch(BaseModel):
    scope: Literal["question", "test", "subject", "teacher"] | None = None
    scope_ref: str | None = None
    fields: dict | None = None
    text: str | None = None
    active: bool | None = None


@contextmanager
def rule_error() -> Iterator[None]:
    """A rule that is not well formed is a 422."""
    try:
        yield
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e)) from None


def check_scope_ref(conn: psycopg.Connection, scope: str, ref: str | None) -> None:
    """R10: a question or test the rule points to must be this teacher's. 404 if not."""
    table = {"question": "questions", "test": "tests"}.get(scope)
    if table is None or not ref:
        return  # the store reports a missing ref
    try:
        found = conn.execute(f"select 1 from {table} where id = %s", (UUID(ref),)).fetchone()
    except ValueError:
        raise HTTPException(status_code=422, detail=f"A {scope} rule needs an id as scope_ref") from None
    if found is None:
        raise HTTPException(status_code=404, detail=f"{scope.capitalize()} not found")


def _contexts(conn: psycopg.Connection) -> tuple[dict, dict]:
    """(question id -> (label, test id, subject, test title), test id -> (subject, title))."""
    rows = conn.execute(
        "select q.id as qid, q.label, t.id as tid, t.title, c.subject from questions q "
        "join tests t on t.id = q.test_id join classes c on c.id = t.class_id"
    ).fetchall()
    tests = {str(r["tid"]): (r["subject"], r["title"]) for r in rows}
    for r in conn.execute("select t.id, t.title, c.subject from tests t join classes c on c.id = t.class_id").fetchall():
        tests[str(r["id"])] = (r["subject"], r["title"])
    return {str(r["qid"]): (r["label"], str(r["tid"]), r["subject"], r["title"]) for r in rows}, tests


def _label(rule: RuleRecord, qs: dict, tests: dict) -> str:
    if rule.scope == "teacher":
        return "All my tests"
    if rule.scope == "subject":
        return f"Subject: {rule.scope_ref}"
    if rule.scope == "test":
        return f"Test: {tests[rule.scope_ref][1]}" if rule.scope_ref in tests else "A test that is gone"
    q = qs.get(rule.scope_ref)
    return f"Question {q[0]} in {q[3]}" if q else "A question that is gone"


def _overrides_default(rules: list[RuleRecord], rule: RuleRecord, qs: dict, tests: dict) -> bool:
    """True if this rule is used instead of an active teacher default of the same kind."""
    if rule.scope == "teacher" or not rule.active or rule.fields is None:
        return False
    if rule.scope == "question":
        q = qs.get(rule.scope_ref)
        if q is None:
            return False
        ctx = (rule.scope_ref, q[1], q[2])
    elif rule.scope == "test":
        t = tests.get(rule.scope_ref)
        ctx = ("", rule.scope_ref, t[0] if t else "")
    else:
        ctx = ("", "", rule.scope_ref or "")
    res = resolve(rules, rule.kind, *ctx)
    return res.rule is not None and res.rule.id == rule.id and res.overrides_default


def _out(rule: RuleRecord, rules: list[RuleRecord], qs: dict, tests: dict) -> dict:
    return {
        **rule.model_dump(),
        "scope_label": _label(rule, qs, tests),
        "overrides_default": _overrides_default(rules, rule, qs, tests),
    }


@router.get("/api/rules")
def list_rules(conn: Conn):
    rules = repo.list_rules(conn)
    qs, tests = _contexts(conn)
    return [_out(r, rules, qs, tests) for r in rules]


def _snapshot(r: RuleRecord) -> dict:
    return {"scope": r.scope, "scope_ref": r.scope_ref, "kind": r.kind, "fields": r.fields, "text": r.text, "active": r.active}


@router.post("/api/rules")
def create_rule(conn: Conn, body: RuleIn, actor: UUID = Depends(current_teacher)):
    check_scope_ref(conn, body.scope, body.scope_ref)
    with rule_error():
        rule = repo.create_rule(conn, body.scope, body.scope_ref, body.kind, body.fields, body.text, body.source_example)
    audit.log(conn, actor, "rule", UUID(rule.id), "created", None, _snapshot(rule))
    sync_key_review_tests(conn, actor)  # cards of a test in key review follow the rule (M-b)
    rules = repo.list_rules(conn)
    qs, tests = _contexts(conn)
    return _out(rule, rules, qs, tests)


@router.patch("/api/rules/{rule_id}")
def patch_rule(conn: Conn, rule_id: UUID, body: RulePatch, actor: UUID = Depends(current_teacher)):
    old = next((r for r in repo.list_rules(conn) if r.id == str(rule_id)), None)
    if old is None:
        raise HTTPException(status_code=404, detail="Rule not found")
    changes = body.model_dump(exclude_unset=True)
    if "scope" in changes or "scope_ref" in changes:
        check_scope_ref(conn, changes.get("scope", old.scope), changes.get("scope_ref", old.scope_ref))
    with rule_error():
        new = repo.update_rule(conn, rule_id, **changes)
    for field, before in _snapshot(old).items():
        after = _snapshot(new)[field]
        if before != after:
            audit.log(conn, actor, "rule", rule_id, field, before, after)
    sync_key_review_tests(conn, actor)
    rules = repo.list_rules(conn)
    qs, tests = _contexts(conn)
    return _out(new, rules, qs, tests)
