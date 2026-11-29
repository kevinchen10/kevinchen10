"""Gradebook CSV. Only final scores count. The caller checks that the test is approved."""
from __future__ import annotations

import csv
import io
import re
from decimal import Decimal
from uuid import UUID

import psycopg

from .final_check import answer_check

_DANGEROUS = ("=", "+", "-", "@", "\t", "\r")


def safe_cell(value: str) -> str:
    """Stop spreadsheet programs from running a cell as a formula."""
    return "'" + value if value.startswith(_DANGEROUS) else value


def _num(d: Decimal) -> str:
    return "0" if d == 0 else format(d.normalize(), "f")


def safe_filename(title: str, version: int) -> str:
    base = re.sub(r"[^A-Za-z0-9 ._-]+", "_", title).strip(" .") or "test"
    return f"{base} v{version}.csv"


def gradebook_csv(conn: psycopg.Connection, test_id: UUID) -> str:
    questions = conn.execute(
        "select id, label, points from questions where test_id = %s order by position, label", (test_id,)
    ).fetchall()
    possible = sum((q["points"] for q in questions), Decimal(0))
    test = conn.execute("select class_id from tests where id = %s", (test_id,)).fetchone()
    roster = conn.execute(
        "select student_code, name from roster where class_id = %s order by name, student_code",
        (test["class_id"],),
    ).fetchall()
    # Pages that grading used. A copy with no such page was not scanned.
    copies: dict[str, list[dict]] = {}
    for c in conn.execute(
        "select c.id, c.student_code, c.absent, "
        "  (select count(*) from pages p join batches b on b.id = p.batch_id "
        "   where p.copy_id = c.id and p.flag = 'ok' and b.test_id = c.test_id and b.status <> 'discarded') as ok_pages "
        "from copies c where c.test_id = %s and not c.is_key and c.student_code is not null",
        (test_id,),
    ):
        copies.setdefault(c["student_code"], []).append(c)
    points: dict[tuple[UUID, UUID], Decimal] = {
        (r["copy_id"], r["question_id"]): r["total"]
        for r in conn.execute(
            "select a.copy_id, a.question_id, sum(s.points) as total from scores s "
            "join answers a on a.id = s.answer_id join copies c on c.id = a.copy_id "
            "where c.test_id = %s and s.state = 'final' group by 1, 2",
            (test_id,),
        )
    }

    missing = answer_check(conn, test_id)[1]  # no final-box reading: an empty cell, not 0
    out = io.StringIO()
    w = csv.writer(out, lineterminator="\r\n")
    w.writerow(["student_name", "student_code"] + [safe_cell(q["label"]) for q in questions] + ["total", "possible"])
    for st in roster:
        mine = copies.get(st["student_code"], [])
        # With two copies (a resolved duplicate), use the one with the most used pages.
        best = max(mine, key=lambda c: (c["ok_pages"], str(c["id"])), default=None)
        row = [safe_cell(st["name"]), safe_cell(st["student_code"])]
        if best is None or best["absent"] or best["ok_pages"] == 0:
            row += [""] * (len(questions) + 1)
        else:
            per_q = [None if (best["id"], q["id"]) in missing else points.get((best["id"], q["id"]), Decimal(0))
                     for q in questions]  # a blank answer is 0
            row += [("" if p is None else _num(p)) for p in per_q]
            row.append(_num(sum((p for p in per_q if p is not None), Decimal(0))))
        row.append(_num(possible))
        w.writerow(row)
    return out.getvalue()
