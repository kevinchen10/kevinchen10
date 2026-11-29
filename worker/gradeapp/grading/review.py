"""Teacher actions on review items: accept, set points, fix a reading, label a group."""
from __future__ import annotations

from dataclasses import dataclass
from uuid import UUID

import psycopg
from psycopg.types.json import Jsonb

from .. import audit
from ..gate.machine import GateConfig, record
from ..gate.repo import lock_state, save_state
from ..mathcheck.compare import standard_form
from ..mathcheck.parse import MathParseError
from ..readers.base import ReaderSet
from .scoring import grade_answer, write_scores


class ReviewError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status, self.message = status, message


@dataclass
class Resolution:
    action: str  # "accept" or "set"
    points_by_part: dict[str, float] | None = None
    latex: str | None = None
    letter: str | None = None


def _open_test(conn: psycopg.Connection, test_id) -> None:
    row = conn.execute("select status from tests where id = %s for update", (test_id,)).fetchone()
    if row is None:
        raise ReviewError(404, "Test not found")
    if row["status"] == "approved":
        raise ReviewError(409, "The test is approved. It cannot change.")


def _parts(conn: psycopg.Connection, question_id) -> list[dict]:
    return conn.execute(
        "select id, name, points from rubric_parts where question_id = %s order by position, id", (question_id,)
    ).fetchall()


def _proposal(conn: psycopg.Connection, answer_id) -> tuple[dict[str, float] | None, str | None]:
    rows = conn.execute(
        "select rubric_part_id, points, decision_kind from scores where answer_id = %s", (answer_id,)
    ).fetchall()
    if not rows:
        return None, None
    return {str(r["rubric_part_id"]): float(r["points"]) for r in rows}, rows[0]["decision_kind"]


def _chosen_points(parts: list[dict], given: dict[str, float], base: dict[str, float] | None) -> dict[str, float]:
    known = {str(p["id"]): float(p["points"]) for p in parts}
    for pid, pts in given.items():
        if pid not in known:
            raise ReviewError(400, "Unknown rubric part")
        if not 0 <= pts <= known[pid]:
            raise ReviewError(400, f"Points must be between 0 and {known[pid]:g}")
    out = {pid: (base or {}).get(pid, 0.0) for pid in known}
    out.update({k: float(v) for k, v in given.items()})
    return out


def _resolve_reading(conn, item, a, res: Resolution, actor, readers: ReaderSet | None, cfg: GateConfig) -> dict:
    latex = (res.latex or "").strip()
    if res.action != "set" or not latex:
        raise ReviewError(400, "Pick a reading or type the answer in LaTeX")
    try:
        standard_form(latex)
    except MathParseError:
        raise ReviewError(400, "That LaTeX does not parse. Check it.")
    crop = conn.execute(
        "select c.id from crops c join pages p on p.id = c.page_id and p.flag = 'ok' "
        "join template_boxes tb on tb.id = c.template_box_id "
        "where p.copy_id = %s and tb.question_id = %s and tb.box_type = 'final'",
        (a["copy_id"], a["question_id"]),
    ).fetchone()
    if crop is None:
        raise ReviewError(409, "The final answer box was not found")
    if readers is None:
        raise ReviewError(500, "No readers given")
    conn.execute(
        "insert into readings (crop_id, reader, result, raw_response) values (%s, 'teacher', %s, %s) "
        "on conflict (crop_id, reader) do update set result = excluded.result, raw_response = excluded.raw_response",
        (crop["id"], latex, Jsonb({"by": "teacher"})),
    )
    conn.execute("update answers set status = 'checked', final_latex = %s where id = %s", (latex, a["id"]))
    audit.log(conn, actor, "answer", a["id"], "final_latex", a["final_latex"], latex)
    conn.execute("update review_items set status = 'done' where id = %s", (item["id"],))
    out = grade_answer(conn, a["id"], readers, cfg, str(actor))
    return {"answer_id": a["id"], "regraded": out is not None, "state": out.state if out else None,
            "reason": out.reason if out else None}


def resolve_item(
    conn: psycopg.Connection, item_id, res: Resolution, actor: UUID | str,
    readers: ReaderSet | None, cfg: GateConfig,
) -> dict:
    # Lock order everywhere: test, review item, answer, gate row.
    item = conn.execute("select test_id from review_items where id = %s", (item_id,)).fetchone()
    if item is None:
        raise ReviewError(404, "Review item not found")
    _open_test(conn, item["test_id"])
    item = conn.execute("select * from review_items where id = %s for update", (item_id,)).fetchone()
    if item is None:
        raise ReviewError(404, "Review item not found")
    if item["status"] != "open":
        raise ReviewError(409, "This item is already resolved")
    a = conn.execute("select * from answers where id = %s for update", (item["answer_id"],)).fetchone()
    if item["reason"] == "reading_check":
        return _resolve_reading(conn, item, a, res, actor, readers, cfg)
    q = conn.execute("select type, correct_answer from questions where id = %s", (a["question_id"],)).fetchone()
    parts = _parts(conn, a["question_id"])
    proposal, kind = _proposal(conn, a["id"])
    kind = kind or ("mc_letter" if q["type"] == "mc" else "partial_credit")  # no score yet: mc conflict or run disagreement
    if res.letter is not None:
        if q["type"] != "mc" or res.action != "set":
            raise ReviewError(400, "A letter is only for a multiple-choice answer")
        letter = res.letter.strip().upper()
        if len(letter) != 1 or not letter.isalpha():
            raise ReviewError(400, "Give one letter")
        right = letter == (q["correct_answer"] or "").strip().upper()
        final = {str(p["id"]): (float(p["points"]) if right else 0.0) for p in parts}
        conn.execute("update answers set bubble_letter = %s where id = %s", (letter, a["id"]))
        audit.log(conn, actor, "answer", a["id"], "bubble_letter", a["bubble_letter"], letter)
    elif res.action == "accept":
        if item["reason"] == "run_disagreement":
            raise ReviewError(400, "Choose the points. The three grading runs did not agree.")
        if proposal is None:
            raise ReviewError(400, "There is no proposal. Choose a letter or set the points.")
        final = proposal
    elif res.points_by_part:
        final = _chosen_points(parts, res.points_by_part, proposal)
    else:
        raise ReviewError(400, "Give points_by_part or a letter")
    changed = proposal is None or any(abs(final[k] - proposal.get(k, -1.0)) > 1e-9 for k in final)
    source = "teacher" if changed else "confirmed"
    write_scores(conn, a["id"], final, source, kind, "final")
    # The gate counts an answer once for each kind, and only if there was a proposal.
    counted = proposal is not None and conn.execute(
        "select 1 from decisions where answer_id = %s and kind = %s and agreed is not null limit 1", (a["id"], kind)
    ).fetchone() is None
    conn.execute(
        "insert into decisions (answer_id, kind, proposal, final_value, agreed) values (%s, %s, %s, %s, %s)",
        (a["id"], kind, Jsonb({"points_by_part": proposal}) if proposal else None,
         Jsonb({"points_by_part": final}), None if proposal is None else not changed),
    )
    if counted:
        save_state(conn, kind, record(lock_state(conn, kind), not changed, item["reason"] == "spot_check", cfg))
    audit.log(conn, actor, "answer", a["id"], "score", {"points": proposal} if proposal else None,
              {"points": final, "source": source})
    conn.execute("update review_items set status = 'done' where id = %s", (item_id,))
    return {"answer_id": a["id"], "source": source, "points_by_part": final}


def accept_group(conn: psycopg.Connection, group_id, actor: UUID | str, cfg: GateConfig) -> dict:
    """Accept the proposal of every open item in the group. One decision for each answer."""
    g = conn.execute(
        "select g.id, q.test_id from answer_groups g join questions q on q.id = g.question_id where g.id = %s",
        (group_id,),
    ).fetchone()
    if g is None:
        raise ReviewError(404, "Group not found")
    _open_test(conn, g["test_id"])
    rows = conn.execute(
        "select r.id, exists (select 1 from scores s where s.answer_id = a.id) as has_proposal "
        "from review_items r join answers a on a.id = r.answer_id "
        "where a.group_id = %s and r.status = 'open' and r.reason <> 'reading_check' order by r.id", (group_id,)
    ).fetchall()
    ids = [r["id"] for r in rows if r["has_proposal"]]
    for item_id in ids:
        resolve_item(conn, item_id, Resolution("accept"), actor, None, cfg)
    return {"group_id": group_id, "accepted": len(ids), "skipped": len(rows) - len(ids)}


def label_group(conn: psycopg.Connection, group_id, label: str, actor: UUID | str) -> dict:
    """One error label for the group. Every answer in the group has it."""
    label = label.strip()
    if not label:
        raise ReviewError(400, "The label is empty")
    g = conn.execute(
        "select g.id, q.test_id from answer_groups g join questions q on q.id = g.question_id where g.id = %s",
        (group_id,),
    ).fetchone()
    if g is None:
        raise ReviewError(404, "Group not found")
    _open_test(conn, g["test_id"])
    old = conn.execute("select label from error_labels where group_id = %s", (group_id,)).fetchone()
    conn.execute(
        "insert into error_labels (group_id, label) values (%s, %s) "
        "on conflict (group_id) do update set label = excluded.label", (group_id, label),
    )
    audit.log(conn, actor, "answer_group", group_id, "error_label", old["label"] if old else None, label)
    n = conn.execute("select count(*) as n from answers where group_id = %s", (group_id,)).fetchone()["n"]
    return {"group_id": group_id, "label": label, "answers": n}
