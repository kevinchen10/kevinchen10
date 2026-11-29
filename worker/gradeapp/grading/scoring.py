"""Grade one answer: scores, answer group, runs and review item.

The caller owns the transaction. Readers and the grader get only the crop PNG,
the final LaTeX and the question data. No code or name goes into a call.
"""
from __future__ import annotations

from dataclasses import dataclass

import psycopg
from psycopg.types.json import Jsonb

from .. import audit
from ..gate.machine import GateConfig, Signals, can_auto, is_spot_check
from ..gate.repo import lock_state
from ..mathcheck.compare import standard_form
from ..mathcheck.evaluate import evaluate
from ..mathcheck.parse import MathParseError
from ..readers.base import PartSpec, QuestionSpec, ReaderSet
from ..rules.clarify import QuestionCtx, applicable_kinds
from ..rules.repo import list_rules
from ..rules.resolve import ResolvedRules, resolve_all
from ..scanning.marks import BubbleResult
from ..storage import get_store
from .computational import group_key, read_final, score_correct
from .mc import grade_mc
from .partial import PartialOutcome, run_partial

RUNS = 3  # TODO(batch-api): above settings.batch_api_min_requests, send the runs through the Message Batches API.


class GradingError(Exception):
    """Data that the teacher must fix, for example a key answer that does not parse."""


def key_text(q: dict) -> str:
    """The key answer with its unit, as the checker reads it."""
    answer = q["correct_answer"] or ""
    return f"{answer} {q['correct_unit']}" if q["correct_unit"] else answer


def key_parses(q: dict) -> bool:
    """True if the checker can read the key answer of a computational question."""
    try:
        standard_form(key_text(q))
    except MathParseError:
        return False
    return True


def check_keys(conn: psycopg.Connection, test_id) -> None:
    """Before a run grades anything: stop on a key that grading cannot use.

    Raise GradingError with the question label. So a bad key never leaves half a run.
    """
    for q in conn.execute(
        "select q.id, q.label, q.type, q.correct_answer, q.correct_unit, "
        "exists (select 1 from rubric_parts rp where rp.question_id = q.id) as has_parts "
        "from questions q where q.test_id = %s order by q.position, q.label",
        (test_id,),
    ):
        if not q["has_parts"]:
            raise GradingError(f"Q{q['label']} has no rubric part.")
        if q["type"] == "computational" and not key_parses(q):
            raise GradingError(f"Q{q['label']}: the key answer cannot be checked.")


@dataclass
class Result:
    state: str | None  # score state, or None when no score was written
    reason: str | None  # review reason, if an item was made


@dataclass
class Loaded:
    answer: dict
    q: dict
    parts: list[PartSpec]
    skills: dict[str, str | None]
    resolved: ResolvedRules
    covered: bool
    crops: dict[str, dict]  # box type -> crop row
    readings: dict[str, dict[str, dict]]  # box type -> reader -> reading row


def _untouched(conn: psycopg.Connection, answer_id) -> bool:
    row = conn.execute(
        "select exists (select 1 from scores where answer_id = %(a)s) "
        "or exists (select 1 from review_items where answer_id = %(a)s and status = 'open') as busy",
        {"a": answer_id},
    ).fetchone()
    return not row["busy"]


def load(conn: psycopg.Connection, a: dict) -> Loaded:
    q = conn.execute("select * from questions where id = %s", (a["question_id"],)).fetchone()
    rows = conn.execute(
        "select id, name, points, skill_id from rubric_parts where question_id = %s order by position, id",
        (q["id"],),
    ).fetchall()
    if not rows:
        raise GradingError(f"Q{q['label']} has no rubric part.")
    parts = [PartSpec(str(r["id"]), r["name"], float(r["points"])) for r in rows]
    skills = {str(r["id"]): (str(r["skill_id"]) if r["skill_id"] else None) for r in rows}
    subject = conn.execute(
        "select c.subject from tests t join classes c on c.id = t.class_id where t.id = %s", (q["test_id"],)
    ).fetchone()["subject"]
    resolved = resolve_all(list_rules(conn), str(q["id"]), str(q["test_id"]), subject)
    ctx = QuestionCtx(
        str(q["id"]), q["label"], q["type"], float(q["points"]), q["correct_answer"], q["correct_unit"],
        [(p.id, p.name, skills[p.id]) for p in parts],
    )
    covered = all(getattr(resolved, k) is not None for k in applicable_kinds(ctx))
    crops: dict[str, dict] = {}
    readings: dict[str, dict[str, dict]] = {}
    for c in conn.execute(
        "select c.id, c.image_file, tb.box_type from crops c "
        "join pages p on p.id = c.page_id and p.flag = 'ok' "
        "join template_boxes tb on tb.id = c.template_box_id "
        "where p.copy_id = %s and tb.question_id = %s",
        (a["copy_id"], q["id"]),
    ):
        crops[c["box_type"]] = c
        readings[c["box_type"]] = {
            r["reader"]: r
            for r in conn.execute("select reader, result, raw_response from readings where crop_id = %s", (c["id"],))
        }
    return Loaded(a, q, parts, skills, resolved, covered, crops, readings)


def write_scores(
    conn: psycopg.Connection, answer_id, points: dict[str, float], source: str, kind: str, state: str
) -> None:
    for part_id, pts in points.items():
        conn.execute(
            "insert into scores (answer_id, rubric_part_id, points, source, decision_kind, state) "
            "values (%s, %s, %s, %s, %s, %s) on conflict (answer_id, rubric_part_id) do update set "
            "points = excluded.points, source = excluded.source, decision_kind = excluded.decision_kind, "
            "state = excluded.state",
            (answer_id, part_id, pts, source, kind, state),
        )


def _item(conn: psycopg.Connection, ld: Loaded, reason: str) -> None:
    conn.execute(
        "insert into review_items (test_id, answer_id, reason) values (%s, %s, %s) "
        "on conflict (answer_id, reason) where status = 'open' do nothing",
        (ld.q["test_id"], ld.answer["id"], reason),
    )


def _to_review(conn: psycopg.Connection, ld: Loaded, reason: str) -> Result:
    """No score yet: the teacher must decide first."""
    if reason == "reading_check":
        conn.execute("update answers set status = 'reading_check' where id = %s", (ld.answer["id"],))
    _item(conn, ld, reason)
    return Result(None, reason)


def _blank(conn: psycopg.Connection, ld: Loaded, actor: str) -> Result:
    kind = "mc_letter" if ld.q["type"] == "mc" else "computational_correct"
    zero = {p.id: 0.0 for p in ld.parts}
    write_scores(conn, ld.answer["id"], zero, "auto", kind, "final")
    audit.log(conn, actor, "answer", ld.answer["id"], "score", None, {"points": zero, "state": "final", "source": "auto"})
    return Result("final", None)


def _same_as_confirmed(conn: psycopg.Connection, answer_id, kind: str, points: dict[str, float]) -> bool:
    row = conn.execute(
        "select agreed, final_value from decisions where answer_id = %s and kind = %s "
        "order by created_at desc, id limit 1", (answer_id, kind),
    ).fetchone()
    if row is None or row["agreed"] is not True:
        return False
    old = row["final_value"]["points_by_part"]
    return set(old) == set(points) and all(abs(old[k] - points[k]) < 1e-9 for k in points)


def _finish(
    conn: psycopg.Connection, ld: Loaded, cfg: GateConfig, actor: str,
    kind: str, points: dict[str, float], signals: Signals, hard: str | None,
) -> Result:
    """Choose the score state and the review reason, then write them."""
    aid = ld.answer["id"]
    if hard == "run_disagreement":  # no proposal exists: the teacher sets the points
        _item(conn, ld, hard)
        return Result(None, hard)
    if _same_as_confirmed(conn, aid, kind, points):  # a regrade keeps what the teacher confirmed
        write_scores(conn, aid, points, "confirmed", kind, "final")
        audit.log(conn, actor, "answer", aid, "score", None, {"points": points, "state": "final", "source": "confirmed"})
        return Result("final", None)
    reason: str | None = hard
    if reason is None and not signals.rule_covered:
        reason = "no_rule"
    if reason is not None:
        state = "needs_teacher"
    else:
        st = lock_state(conn, kind)  # once for each kind in this transaction
        if can_auto(st, signals):
            spot = is_spot_check(str(aid), cfg)
            state, reason = ("proposed", "spot_check") if spot else ("final", None)
        else:
            state, reason = "proposed", "review_state"
    write_scores(conn, aid, points, "auto", kind, state)
    audit.log(conn, actor, "answer", aid, "score", None, {"points": points, "state": state, "source": "auto"})
    if reason is not None:
        _item(conn, ld, reason)
    return Result(state, reason)


def _grade_mc(conn, ld: Loaded, readers: ReaderSet, cfg: GateConfig, actor: str) -> Result | None:
    rows = ld.readings.get("mc", {})
    cv = rows.get("cv_bubbles")
    if cv is None:
        return None  # R21: nothing was read
    raw = cv["raw_response"] or {}
    bubbles = BubbleResult(cv["result"], raw.get("filled", []), raw.get("ambiguous", []))
    choice = rows.get(readers.choice.name)
    out = grade_mc(
        bubbles, choice["result"] if choice else None, ld.q["correct_answer"] or "",
        float(ld.q["points"]), ld.resolved.mc_marks, raw.get("fills"),
    )
    if out.blank:
        return _blank(conn, ld, actor)
    if out.review_reason:
        return _to_review(conn, ld, out.review_reason)
    full = out.points is not None and out.points > 0
    points = {p.id: (p.points if full else 0.0) for p in ld.parts}
    return _finish(conn, ld, cfg, actor, "mc_letter", points, Signals(out.readers_agree, True, ld.covered), None)


def _group(conn: psycopg.Connection, ld: Loaded, key: str, correct: bool, sf_key: str, latex: str) -> None:
    gid = conn.execute(
        "insert into answer_groups (question_id, standard_form_key, is_correct) values (%s, %s, %s) "
        "on conflict (question_id, standard_form_key) do update set is_correct = excluded.is_correct returning id",
        (ld.q["id"], key, correct),
    ).fetchone()["id"]
    conn.execute(
        "update answers set group_id = %s, standard_form = %s, final_latex = %s where id = %s",
        (gid, sf_key, latex, ld.answer["id"]),
    )
    conn.execute(
        "update answer_groups set size = (select count(*) from answers where group_id = %s) where id = %s", (gid, gid)
    )


def _store_runs(conn: psycopg.Connection, answer_id, out: PartialOutcome) -> None:
    for i, r in enumerate(out.runs, start=1):
        conn.execute(
            "insert into grading_runs (answer_id, run_number, points_by_part, error_label_suggestion, error_step) "
            "values (%s, %s, %s, %s, %s) on conflict (answer_id, run_number) do nothing",
            (answer_id, i, Jsonb(r.points_by_part), r.error_label, None if r.error_step is None else str(r.error_step)),
        )


def _clamped(parts: list[PartSpec], given: dict[str, float]) -> dict[str, float]:
    return {p.id: min(max(float(given.get(p.id, 0.0)), 0.0), p.points) for p in parts}


def _grade_computational(conn, ld: Loaded, readers: ReaderSet, cfg: GateConfig, actor: str) -> Result | None:
    a, q, res = ld.answer, ld.q, ld.resolved
    final = ld.readings.get("final", {})
    if a["status"] == "checked" and a["final_latex"]:
        latex = a["final_latex"]  # the teacher set it
    else:
        if not final:
            return None  # R21: no final-box readings, so the answer is missing
        ra, rb = final.get(readers.math_a.name), final.get(readers.math_b.name)
        out = read_final(ra["result"] if ra else None, rb["result"] if rb else None)
        if not out.agreed or out.latex is None:
            return _to_review(conn, ld, "reading_check")
        latex = out.latex
    try:
        sf = standard_form(latex)
    except MathParseError:
        return _to_review(conn, ld, "reading_check")
    try:
        key_sf = standard_form(key_text(q))
    except MathParseError as e:
        raise GradingError(f"Q{q['label']}: the key answer cannot be checked.") from e
    ev = evaluate(sf, key_sf, res.equivalent_forms, res.rounding, res.units)
    _group(conn, ld, group_key(sf), ev.correct, sf.key, latex)
    if ev.correct:
        points = score_correct(ld.parts, ev.penalties, a["work_blank"], res.no_work)
        return _finish(conn, ld, cfg, actor, "computational_correct", points, Signals(True, True, ld.covered), None)
    work = ld.crops.get("work")
    spec = QuestionSpec(q["label"], q["correct_answer"] or "", q["correct_unit"], list(q["expected_steps"]))
    partial = run_partial(
        readers.grader, runs=RUNS,
        work_png=get_store().get(work["image_file"]) if work and work["image_file"] else None,
        final_latex=latex, question=spec, parts=ld.parts, text_rules=res.text_rules,
        follow_through=bool(res.follow_through and res.follow_through.enabled),
    )
    _store_runs(conn, a["id"], partial)
    hard = None if partial.agreed else "run_disagreement"
    return _finish(
        conn, ld, cfg, actor, "partial_credit", _clamped(ld.parts, partial.points_by_part or {}),
        Signals(True, partial.agreed, ld.covered), hard,
    )


def grade_answer(
    conn: psycopg.Connection, answer_id, readers: ReaderSet, cfg: GateConfig, actor: str = "system"
) -> Result | None:
    """Grade one answer. None means nothing was done: missing, or already scored."""
    a = conn.execute("select * from answers where id = %s for update", (answer_id,)).fetchone()
    if a is None:
        raise LookupError("Answer not found")
    if not _untouched(conn, answer_id):
        return None
    if a["status"] == "reading_check":  # a regrade starts from the readings again
        conn.execute("update answers set status = 'read' where id = %s", (answer_id,))
        a = {**a, "status": "read"}
    ld = load(conn, a)
    if a["status"] == "blank":
        return _blank(conn, ld, actor)
    if ld.q["type"] == "mc":
        return _grade_mc(conn, ld, readers, cfg, actor)
    return _grade_computational(conn, ld, readers, cfg, actor)
