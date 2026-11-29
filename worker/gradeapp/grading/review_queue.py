"""The review queue of a test: open items, grouped, largest group first."""
from __future__ import annotations

from collections import defaultdict

import psycopg


def _display_form(key: str | None) -> str | None:
    """The group key is `form|unit|flags`. Show the form and the unit."""
    if key is None:
        return None
    form, unit, _ = key.rsplit("|", 2)
    return f"{form} {unit}".strip()


def _by_answer(rows: list[dict], key: str) -> dict:
    out: dict = defaultdict(list)
    for r in rows:
        out[r[key]].append(r)
    return out


def review_queue(conn: psycopg.Connection, test_id, reason: str | None = None) -> dict:
    items = conn.execute(
        "select r.id as review_item_id, r.answer_id, r.reason, q.id as question_id, q.label, q.position, "
        "a.group_id, a.final_latex, g.standard_form_key, g.is_correct, e.label as error_label "
        "from review_items r join answers a on a.id = r.answer_id join questions q on q.id = a.question_id "
        "left join answer_groups g on g.id = a.group_id left join error_labels e on e.group_id = g.id "
        "where r.test_id = %s and r.status = 'open' and (%s::text is null or r.reason = %s) "
        "order by q.position, r.id",
        (test_id, reason, reason),
    ).fetchall()
    answer_ids = [i["answer_id"] for i in items]
    question_ids = list({i["question_id"] for i in items})
    crops = _by_answer(conn.execute(
        "select a.id as answer_id, c.id as crop_id, tb.box_type from answers a "
        "join pages p on p.copy_id = a.copy_id and p.flag = 'ok' join crops c on c.page_id = p.id "
        "join template_boxes tb on tb.id = c.template_box_id and tb.question_id = a.question_id "
        "where a.id = any(%s) order by tb.box_type", (answer_ids,)).fetchall(), "answer_id")
    readings = _by_answer(conn.execute(
        "select a.id as answer_id, rd.reader, rd.result, tb.box_type from answers a "
        "join pages p on p.copy_id = a.copy_id and p.flag = 'ok' join crops c on c.page_id = p.id "
        "join template_boxes tb on tb.id = c.template_box_id and tb.question_id = a.question_id "
        "join readings rd on rd.crop_id = c.id where a.id = any(%s) order by rd.reader",
        (answer_ids,)).fetchall(), "answer_id")
    scores = _by_answer(conn.execute(
        "select answer_id, rubric_part_id, points from scores where answer_id = any(%s)", (answer_ids,)
    ).fetchall(), "answer_id")
    runs = _by_answer(conn.execute(
        "select answer_id, run_number, points_by_part from grading_runs where answer_id = any(%s) "
        "order by run_number", (answer_ids,)).fetchall(), "answer_id")
    parts = _by_answer(conn.execute(
        "select question_id, id, name, points from rubric_parts where question_id = any(%s) order by position, id",
        (question_ids,)).fetchall(), "question_id")

    groups: dict = {}
    for it in items:
        gkey = it["group_id"] or it["answer_id"]  # an answer with no group is its own group
        g = groups.setdefault(gkey, {
            "group_id": it["group_id"], "question_label": it["label"], "standard_form": _display_form(it["standard_form_key"]),
            "is_correct": it["is_correct"], "error_label": it["error_label"], "items": [], "_pos": it["position"],
        })
        g["items"].append({
            "review_item_id": it["review_item_id"], "answer_id": it["answer_id"], "reason": it["reason"],
            "latex": it["final_latex"], "error_label": it["error_label"],
            "crop_ids": [c["crop_id"] for c in crops[it["answer_id"]]],
            "crops": [{"id": c["crop_id"], "box": c["box_type"]} for c in crops[it["answer_id"]]],
            "readings": [{"box": r["box_type"], "reader": r["reader"], "result": r["result"]} for r in readings[it["answer_id"]]],
            "proposal": {str(s["rubric_part_id"]): float(s["points"]) for s in scores[it["answer_id"]]},
            "runs": [{"run": r["run_number"], "points_by_part": r["points_by_part"]} for r in runs[it["answer_id"]]]
            if it["reason"] == "run_disagreement" else [],
            "parts": [{"id": p["id"], "name": p["name"], "points": float(p["points"])} for p in parts[it["question_id"]]],
        })
    out = []
    for g in groups.values():
        g["size"] = len(g["items"])
        out.append(g)
    out.sort(key=lambda g: (-g["size"], g["is_correct"] is not False, g.pop("_pos"), g["question_label"]))
    return {"groups": out}
