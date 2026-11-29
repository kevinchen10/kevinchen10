"""Keep the clarification rows of a test in step with what the generator asks now."""
from __future__ import annotations

from uuid import UUID

import psycopg

from .. import audit
from . import repo
from .clarify import QuestionCtx, generate_clarifications


def _num(x) -> float:
    return float(x)


def subject_of(conn: psycopg.Connection, test: dict) -> str:
    return conn.execute("select subject from classes where id = %s", (test["class_id"],)).fetchone()["subject"]


def sync_clarifications(conn: psycopg.Connection, test: dict, actor: UUID) -> int:
    """Make the clarification rows match what the generator asks now. Returns the number added.

    A new row is added unless the same one is already open. An open row that the
    generator no longer asks (the rule or skill now exists) is closed.
    """
    test_id = test["id"]
    qrows = conn.execute(
        "select id, label, type, points, correct_answer, correct_unit from questions "
        "where test_id = %s order by position, label",
        (test_id,),
    ).fetchall()
    parts: dict[UUID, list] = {}
    for p in conn.execute(
        "select rp.id, rp.question_id, rp.name, rp.skill_id from rubric_parts rp "
        "join questions q on q.id = rp.question_id where q.test_id = %s order by rp.position, rp.id",
        (test_id,),
    ).fetchall():
        parts.setdefault(p["question_id"], []).append((str(p["id"]), p["name"], str(p["skill_id"]) if p["skill_id"] else None))
    ctxs = [
        QuestionCtx(str(q["id"]), q["label"], q["type"], _num(q["points"]), q["correct_answer"], q["correct_unit"],
                    parts.get(q["id"], []))
        for q in qrows
    ]
    drafts = generate_clarifications(str(test_id), subject_of(conn, test), ctxs, repo.list_rules(conn))
    wanted = {(d.topic, UUID(d.question_id) if d.question_id else None, UUID(d.part_id) if d.part_id else None): d
              for d in drafts}
    existing = conn.execute(
        "select id, topic, question_id, part_id, status from clarifications where test_id = %s", (test_id,)
    ).fetchall()
    open_keys = set()
    for r in existing:
        key = (r["topic"], r["question_id"], r["part_id"])
        if r["status"] != "open":
            continue
        if key in wanted:
            open_keys.add(key)
        else:  # the generator would not ask it now
            conn.execute("update clarifications set status = 'resolved' where id = %s", (r["id"],))
            audit.log(conn, actor, "clarification", r["id"], "status", "open",
                      {"status": "resolved", "reason": "Resolved by a direct change"})
    # A split the teacher already answered is not asked again.
    split_done = {r["question_id"] for r in existing if r["topic"] == "points_split" and r["status"] == "answered"}
    added = 0
    for key, d in wanted.items():
        if key in open_keys or (d.topic == "points_split" and key[1] in split_done):
            continue
        conn.execute(
            "insert into clarifications (test_id, question_id, topic, prompt_text, scope, part_id, created_at) "
            "values (%s, %s, %s, %s, %s, %s, clock_timestamp())",
            (test_id, key[1], d.topic, d.prompt, d.scope, key[2]),
        )
        added += 1
    return added


def lock_tests(conn: psycopg.Connection, test_id: UUID, broad: bool = False) -> None:
    """Lock a test, and with `broad` every test of this teacher in key review, in id order.
    Everything that locks several tests uses this order, so two requests cannot wait on each other."""
    conn.execute(
        "select id from tests where id = %s or (%s and status = 'key_review') order by id for update",
        (test_id, broad),
    ).fetchall()


def sync_key_review_tests(conn: psycopg.Connection, actor: UUID | str, exclude: UUID | None = None) -> int:
    """After a rule change: sync every test of this teacher that is in key review. Returns the number added."""
    tests = conn.execute(
        "select id, class_id from tests where status = 'key_review' and id is distinct from %s order by id for update",
        (exclude,),
    ).fetchall()
    return sum(sync_clarifications(conn, t, actor) for t in tests)
