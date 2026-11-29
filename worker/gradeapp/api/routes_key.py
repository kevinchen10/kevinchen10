"""Key stage: key review, question edits, rubric parts, clarifications, ready."""
from __future__ import annotations

from decimal import Decimal
from typing import Literal
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from psycopg.types.json import Jsonb
from pydantic import BaseModel, Field

from .. import audit
from ..grading.scoring import key_parses
from ..rules import repo
from ..rules.clarify import QuestionCtx, generate_clarifications
from .deps import Conn, current_teacher
from .routes_rules import check_scope_ref, rule_error
from .routes_tests import _load_test

router = APIRouter()

KEY_STATUSES = ("printed", "key_review", "ready")
LOCKED_MSG = "Grading has started. The key cannot change."
UNCHECKABLE_MSG = "the key answer cannot be checked. Change it or make the question multiple choice."


class QuestionPatch(BaseModel):
    correct_answer: str | None = None
    correct_unit: str | None = None
    expected_steps: list[str] | None = None
    teacher_notes: str | None = None
    points: float | None = Field(default=None, gt=0)
    comparable_question_id: UUID | None = None


class PartIn(BaseModel):
    id: UUID | None = None
    name: str = Field(min_length=1)
    points: float = Field(ge=0)
    skill_id: UUID | None = None
    kind: Literal["reasoning", "execution"] | None = None


class AnswerIn(BaseModel):
    scope: Literal["question", "test", "subject", "teacher"] | None = None
    scope_ref: str | None = None
    fields: dict | None = None
    text: str | None = None
    source_example: dict | None = None
    skill_id: UUID | None = None
    skill_name: str | None = None
    parts: list[PartIn] | None = None


def _load_question(conn: psycopg.Connection, question_id: UUID) -> dict:
    row = conn.execute(
        "select id, test_id, label, type, points, correct_answer, correct_unit, expected_steps, teacher_notes, "
        "comparable_question_id from questions where id = %s for update",
        (question_id,),
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Question not found")
    return row


def _editable_test(conn: psycopg.Connection, test_id: UUID) -> dict:
    test = _load_test(conn, test_id, for_update=True)
    if test["status"] in ("grading", "approved"):
        raise HTTPException(status_code=409, detail=LOCKED_MSG)
    return test


def _reopen(conn: psycopg.Connection, test: dict, actor: UUID) -> None:
    """A change after "ready" makes the teacher check the key again."""
    if test["status"] == "ready":
        conn.execute("update tests set status = 'key_review' where id = %s", (test["id"],))
        audit.log(conn, actor, "test", test["id"], "status", "ready", "key_review")


def _num(x) -> float:
    return float(x)


# ---- key review -------------------------------------------------------------


@router.get("/api/tests/{test_id}/key")
def get_key(conn: Conn, test_id: UUID):
    _load_test(conn, test_id)
    crops = conn.execute(
        "select distinct on (tb.question_id, tb.box_type) tb.question_id, tb.box_type, c.id as crop_id "
        "from crops c join pages p on p.id = c.page_id and p.flag = 'ok' "
        "join batches b on b.id = p.batch_id and b.kind = 'key' "
        "join template_boxes tb on tb.id = c.template_box_id "
        "where b.test_id = %s and tb.box_type in ('final', 'work', 'mc') "
        "order by tb.question_id, tb.box_type, b.created_at desc, p.page_index desc",
        (test_id,),
    ).fetchall()
    by = {(r["question_id"], r["box_type"]): r["crop_id"] for r in crops}
    rows = conn.execute(
        "select id, label, type, points, correct_answer, correct_unit, expected_steps, teacher_notes, teacher_edited "
        "from questions where test_id = %s order by position, label",
        (test_id,),
    ).fetchall()
    return [
        {
            "question_id": q["id"],
            "label": q["label"],
            "type": q["type"],
            "points": _num(q["points"]),
            "correct_answer": q["correct_answer"],
            "correct_unit": q["correct_unit"],
            "expected_steps": q["expected_steps"],
            "notes": q["teacher_notes"],
            "final_crop_id": by.get((q["id"], "final")),
            "work_crop_id": by.get((q["id"], "work")),
            "mc_crop_id": by.get((q["id"], "mc")),
            "teacher_edited": q["teacher_edited"],
        }
        for q in rows
    ]


def _set_comparable(conn: psycopg.Connection, actor: UUID, q: dict, target_id: UUID | None) -> None:
    """Link the question to the same task in an earlier or later test of the class."""
    if target_id is not None:
        if target_id == q["id"]:
            raise HTTPException(status_code=422, detail="A question cannot link to itself")
        target = conn.execute(
            "select q.test_id, q.type, t.class_id from questions q join tests t on t.id = q.test_id where q.id = %s",
            (target_id,),
        ).fetchone()
        if target is None:
            raise HTTPException(status_code=404, detail="Question not found")
        mine = conn.execute("select class_id from tests where id = %s", (q["test_id"],)).fetchone()
        if target["test_id"] == q["test_id"]:
            raise HTTPException(status_code=422, detail="Link a question from another test")
        if target["class_id"] != mine["class_id"]:
            raise HTTPException(status_code=422, detail="Link a question from the same class")
        if target["type"] != q["type"]:
            raise HTTPException(status_code=422, detail="Link a question of the same type")
    if q["comparable_question_id"] == target_id:
        return
    conn.execute("update questions set comparable_question_id = %s where id = %s", (target_id, q["id"]))
    audit.log(conn, actor, "question", q["id"], "comparable_question_id",
              str(q["comparable_question_id"]) if q["comparable_question_id"] else None,
              str(target_id) if target_id else None)


@router.patch("/api/questions/{question_id}")
def patch_question(conn: Conn, question_id: UUID, body: QuestionPatch, actor: UUID = Depends(current_teacher)):
    q = _load_question(conn, question_id)
    changes = body.model_dump(exclude_unset=True)
    link = "comparable_question_id" in changes
    target_id = changes.pop("comparable_question_id", None)
    # The link changes no grade, so it is allowed at any test status. Key edits are not.
    test = _editable_test(conn, q["test_id"]) if changes else None
    sets, vals = [], []
    for field, new in changes.items():
        old = q[field]
        if field == "points":
            old = _num(old)
        if old == new:
            continue
        sets.append(f"{field} = %s")
        vals.append(Jsonb(new) if field == "expected_steps" else new)
        audit.log(conn, actor, "question", question_id, field, old, new)
    if sets:
        conn.execute(f"update questions set {', '.join(sets)}, teacher_edited = true where id = %s", (*vals, question_id))
        _reopen(conn, test, actor)
    changed = [s.split(" = ")[0] for s in sets]
    if link:
        _set_comparable(conn, actor, q, target_id)
        if q["comparable_question_id"] != target_id:
            changed.append("comparable_question_id")
    now = target_id if link else q["comparable_question_id"]
    return {"question_id": question_id, "changed": changed, "comparable_question_id": now}


# ---- rubric parts -----------------------------------------------------------


def _parts_out(conn: psycopg.Connection, question_id: UUID) -> list[dict]:
    rows = conn.execute(
        "select id, name, points, skill_id, kind from rubric_parts where question_id = %s order by position, id",
        (question_id,),
    ).fetchall()
    return [{**r, "points": _num(r["points"])} for r in rows]


@router.get("/api/questions/{question_id}/rubric-parts")
def get_rubric_parts(conn: Conn, question_id: UUID):
    _load_question(conn, question_id)
    return _parts_out(conn, question_id)


def replace_parts(conn: psycopg.Connection, actor: UUID, q: dict, parts: list[PartIn]) -> list[dict]:
    """Make the question's parts equal to `parts`. A part with a known id is updated in place."""
    if not parts:
        raise HTTPException(status_code=422, detail="A question needs at least one part")
    total = sum(Decimal(str(p.points)) for p in parts)
    if total != Decimal(str(q["points"])):
        raise HTTPException(
            status_code=422,
            detail=f"The parts add up to {total:g}, but the question is worth {Decimal(str(q['points'])):g}",
        )
    for sid in {p.skill_id for p in parts if p.skill_id}:
        if conn.execute("select 1 from skills where id = %s", (sid,)).fetchone() is None:
            raise HTTPException(status_code=404, detail="Skill not found")
    old = _parts_out(conn, q["id"])
    known = {o["id"] for o in old}
    keep = {p.id for p in parts if p.id}
    if not keep <= known:
        raise HTTPException(status_code=404, detail="Part not found")
    drop = known - keep
    if drop and conn.execute(
        "select 1 from scores where rubric_part_id = any(%s) limit 1", (list(drop),)
    ).fetchone():
        raise HTTPException(status_code=409, detail=LOCKED_MSG)
    if drop:
        conn.execute("delete from rubric_parts where id = any(%s)", (list(drop),))
    for pos, p in enumerate(parts):
        if p.id:
            conn.execute(
                "update rubric_parts set name = %s, points = %s, skill_id = %s, kind = %s, position = %s where id = %s",
                (p.name.strip(), p.points, p.skill_id, p.kind, pos, p.id),
            )
        else:
            conn.execute(
                "insert into rubric_parts (question_id, name, points, skill_id, kind, position) "
                "values (%s, %s, %s, %s, %s, %s)",
                (q["id"], p.name.strip(), p.points, p.skill_id, p.kind, pos),
            )
    new = _parts_out(conn, q["id"])
    audit.log(conn, actor, "question", q["id"], "rubric_parts", _jsonable(old), _jsonable(new))
    return new


def _jsonable(parts: list[dict]) -> list[dict]:
    return [{k: (str(v) if isinstance(v, UUID) else v) for k, v in p.items()} for p in parts]


@router.put("/api/questions/{question_id}/rubric-parts")
def put_rubric_parts(
    conn: Conn,
    question_id: UUID, body: list[PartIn], actor: UUID = Depends(current_teacher)
):
    q = _load_question(conn, question_id)
    test = _editable_test(conn, q["test_id"])
    before = _parts_out(conn, question_id)
    out = replace_parts(conn, actor, q, body)
    if out != before:
        _reopen(conn, test, actor)
    return out


# ---- clarifications ---------------------------------------------------------

_CLAR_SELECT = (
    "select c.id, c.topic, c.question_id, q.label, c.scope, c.prompt_text as prompt, c.part_id, "
    "rp.name as part_name, c.status, c.rule_id from clarifications c "
    "left join questions q on q.id = c.question_id left join rubric_parts rp on rp.id = c.part_id "
)


def _clarifications_out(conn: psycopg.Connection, test_id: UUID) -> list[dict]:
    return conn.execute(
        _CLAR_SELECT + "where c.test_id = %s order by c.created_at, c.id", (test_id,)
    ).fetchall()


def _subject(conn: psycopg.Connection, test: dict) -> str:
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
    drafts = generate_clarifications(str(test_id), _subject(conn, test), ctxs, repo.list_rules(conn))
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


@router.post("/api/tests/{test_id}/clarifications/generate")
def generate(conn: Conn, test_id: UUID, actor: UUID = Depends(current_teacher)):
    test = _editable_test(conn, test_id)
    if sync_clarifications(conn, test, actor):
        _reopen(conn, test, actor)
    return _clarifications_out(conn, test_id)


@router.get("/api/tests/{test_id}/clarifications")
def list_clarifications(conn: Conn, test_id: UUID):
    _load_test(conn, test_id)
    return _clarifications_out(conn, test_id)


def _answer_skill_tag(conn, actor: UUID, clar: dict, body: AnswerIn) -> None:
    if clar["part_id"] is None:
        raise HTTPException(status_code=409, detail="This question has no part to tag")
    if body.skill_id is None and not (body.skill_name and body.skill_name.strip()):
        raise HTTPException(status_code=422, detail="Give a skill_id or a skill_name")
    if body.skill_id is not None:
        skill_id = body.skill_id
        if conn.execute("select 1 from skills where id = %s", (skill_id,)).fetchone() is None:
            raise HTTPException(status_code=404, detail="Skill not found")
    else:
        name = body.skill_name.strip()
        row = conn.execute("select id from skills where name = %s", (name,)).fetchone()
        if row is None:
            row = conn.execute("insert into skills (name) values (%s) returning id", (name,)).fetchone()
            audit.log(conn, actor, "skill", row["id"], "created", None, name)
        skill_id = row["id"]
    old = conn.execute("select skill_id from rubric_parts where id = %s for update", (clar["part_id"],)).fetchone()
    conn.execute("update rubric_parts set skill_id = %s where id = %s", (skill_id, clar["part_id"]))
    audit.log(conn, actor, "rubric_part", clar["part_id"], "skill_id",
              str(old["skill_id"]) if old["skill_id"] else None, str(skill_id))


def _answer_points_split(conn, actor: UUID, clar: dict, body: AnswerIn) -> None:
    if not body.parts:
        raise HTTPException(status_code=422, detail="Give the parts")
    q = _load_question(conn, clar["question_id"])
    replace_parts(conn, actor, q, [PartIn(name=p.name, points=p.points, kind=p.kind) for p in body.parts])


def _answer_rule(conn, actor: UUID, clar: dict, test: dict, body: AnswerIn) -> UUID:
    if body.scope is None:
        raise HTTPException(status_code=422, detail="Choose a scope")
    ref = body.scope_ref
    if ref is None:
        ref = {
            "question": str(clar["question_id"]) if clar["question_id"] else None,
            "test": str(test["id"]),
            "subject": _subject(conn, test),
            "teacher": None,
        }[body.scope]
    check_scope_ref(conn, body.scope, ref)
    kind = "text" if body.fields is None and body.text else clar["topic"]
    with rule_error():
        rule = repo.create_rule(conn, body.scope, ref, kind, body.fields, body.text, body.source_example)
    audit.log(conn, actor, "rule", UUID(rule.id), "created", None,
              {"scope": rule.scope, "scope_ref": rule.scope_ref, "kind": rule.kind, "fields": rule.fields, "text": rule.text})
    return UUID(rule.id)


@router.post("/api/clarifications/{clar_id}/answer")
def answer_clarification(conn: Conn, clar_id: UUID, body: AnswerIn, actor: UUID = Depends(current_teacher)):
    clar = conn.execute(
        "select id, test_id, question_id, topic, part_id, status from clarifications where id = %s for update",
        (clar_id,),
    ).fetchone()
    if clar is None:
        raise HTTPException(status_code=404, detail="Question not found")
    if clar["status"] != "open":
        raise HTTPException(status_code=409, detail="This question is already answered")
    test = _editable_test(conn, clar["test_id"])
    rule_id = None
    if clar["topic"] == "skill_tag":
        _answer_skill_tag(conn, actor, clar, body)
    elif clar["topic"] == "points_split":
        _answer_points_split(conn, actor, clar, body)
    else:
        rule_id = _answer_rule(conn, actor, clar, test, body)
    conn.execute("update clarifications set status = 'answered', rule_id = %s where id = %s", (rule_id, clar_id))
    audit.log(conn, actor, "clarification", clar_id, "status", "open", "answered")
    if rule_id is None:  # parts changed
        _reopen(conn, test, actor)
    return conn.execute(_CLAR_SELECT + "where c.id = %s", (clar_id,)).fetchone()


# ---- ready ------------------------------------------------------------------


def _not_ready_reasons(conn: psycopg.Connection, test_id: UUID) -> list[str]:
    reasons: list[str] = []
    for c in conn.execute(
        "select c.prompt_text from clarifications c where c.test_id = %s and c.status = 'open' order by c.created_at, c.id",
        (test_id,),
    ).fetchall():
        reasons.append(f"Answer this question first: {c['prompt_text']}")
    questions = conn.execute(
        "select id, label, type, points, correct_answer, correct_unit from questions where test_id = %s "
        "order by position, label",
        (test_id,),
    ).fetchall()
    if not questions:
        reasons.append("The test has no questions.")
    for q in questions:
        if not (q["correct_answer"] and q["correct_answer"].strip()):
            reasons.append(f"Q{q['label']} has no correct answer.")
        elif q["type"] == "computational" and not key_parses(q):
            reasons.append(f"Q{q['label']}: {UNCHECKABLE_MSG}")
        parts = conn.execute(
            "select name, points, skill_id from rubric_parts where question_id = %s", (q["id"],)
        ).fetchall()
        if not parts:
            reasons.append(f"Q{q['label']} has no part with a skill.")
        for p in parts:
            if p["skill_id"] is None:
                reasons.append(f"Q{q['label']}: part \"{p['name']}\" has no skill.")
        total = sum((p["points"] for p in parts), Decimal(0))
        if parts and total != q["points"]:
            reasons.append(
                f"Q{q['label']}: the parts add up to {total:g}, but the question is worth {q['points']:g}."
            )
    return reasons


@router.post("/api/tests/{test_id}/ready")
def mark_ready(conn: Conn, test_id: UUID, actor: UUID = Depends(current_teacher)):
    test = _load_test(conn, test_id, for_update=True)
    if test["status"] not in KEY_STATUSES:
        raise HTTPException(status_code=409, detail="Print the test first" if test["status"] == "draft" else LOCKED_MSG)
    if sync_clarifications(conn, test, actor):  # ask what is still missing before we check
        _reopen(conn, test, actor)
    reasons = _not_ready_reasons(conn, test_id)
    if reasons:
        return JSONResponse(status_code=409, content={"detail": "Test is not ready", "reasons": reasons})
    if test["status"] != "ready":
        conn.execute("update tests set status = 'ready' where id = %s", (test_id,))
        audit.log(conn, actor, "test", test_id, "status", test["status"], "ready")
    return {"id": test_id, "status": "ready"}
