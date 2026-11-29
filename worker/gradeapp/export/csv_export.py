"""Gradebook CSV. Only final scores count. The caller checks that the test is approved."""
from __future__ import annotations

import csv
import io
import re
from decimal import Decimal
from uuid import UUID

import psycopg

_DANGEROUS = ("=", "+", "-", "@", "\t", "\r")


def safe_cell(value: str) -> str:
    """Stop spreadsheet programs from running a cell as a formula."""
    return "'" + value if value.startswith(_DANGEROUS) else value


def _num(d: Decimal) -> str:
    return "0" if d == 0 else format(d.normalize(), "f")


def safe_filename(title: str, version: int) -> str:
    base = re.sub(r"[^A-Za-z0-9 ._-]+", "_", title).strip(" .") or "test"
    return f"{base} v{version}.csv"


def best_copies(conn: psycopg.Connection, test_id: UUID) -> dict[str, dict]:
    """For each student, the copy the gradebook uses.

    With two copies (a resolved duplicate), the one with the most used pages wins.
    `ok_pages` counts used pages. A copy with none was not scanned.
    """
    copies: dict[str, list[dict]] = {}
    for c in conn.execute(
        "select c.id, c.student_code, c.absent, "
        "  (select count(distinct p.page_number) from pages p join batches b on b.id = p.batch_id "
        "   where p.copy_id = c.id and p.flag = 'ok' and b.test_id = c.test_id and b.status <> 'discarded') as ok_pages "
        "from copies c where c.test_id = %s and not c.is_key and c.student_code is not null",
        (test_id,),
    ):
        copies.setdefault(c["student_code"], []).append(c)
    return {code: max(mine, key=lambda c: (c["ok_pages"], str(c["id"]))) for code, mine in copies.items()}


def _scanned(copy: dict | None) -> bool:
    return copy is not None and not copy["absent"] and copy["ok_pages"] > 0


def missing_pages(conn: psycopg.Connection, test_id: UUID) -> int:
    """Pages never scanned for students who have a scanned copy. Their questions export empty."""
    test = conn.execute("select page_count from tests where id = %s", (test_id,)).fetchone()
    pages = test["page_count"] or 0
    return sum(pages - c["ok_pages"] for c in best_copies(conn, test_id).values() if _scanned(c))


def gradebook_csv(conn: psycopg.Connection, test_id: UUID) -> str:
    questions = conn.execute(
        "select id, label, points from questions where test_id = %s order by position, label", (test_id,)
    ).fetchall()
    test = conn.execute("select class_id from tests where id = %s", (test_id,)).fetchone()
    roster = conn.execute(
        "select student_code, name from roster where class_id = %s order by name, student_code",
        (test["class_id"],),
    ).fetchall()
    best_of = best_copies(conn, test_id)
    points: dict[tuple[UUID, UUID], Decimal] = {
        (r["copy_id"], r["question_id"]): r["total"]
        for r in conn.execute(
            "select a.copy_id, a.question_id, sum(s.points) as total from scores s "
            "join answers a on a.id = s.answer_id join copies c on c.id = a.copy_id "
            "where c.test_id = %s and s.state = 'final' group by 1, 2",
            (test_id,),
        )
    }

    out = io.StringIO()
    w = csv.writer(out, lineterminator="\r\n")
    w.writerow(["student_name", "student_code"] + [safe_cell(q["label"]) for q in questions] + ["total", "possible"])
    for st in roster:
        best = best_of.get(st["student_code"])
        row = [safe_cell(st["name"]), safe_cell(st["student_code"])]
        if not _scanned(best):
            # Absent or never scanned: no cells, no total and nothing possible.
            row += [""] * (len(questions) + 2)
        else:
            # No final score: the answer is missing (R21) or its page was never scanned. Missing is
            # not wrong, so the cell is empty and both total and possible leave it out, which keeps
            # total / possible fair. A blank answer has a 0 score, so it still counts as possible.
            per_q = [points.get((best["id"], q["id"])) for q in questions]
            row += [("" if p is None else _num(p)) for p in per_q]
            row.append(_num(sum((p for p in per_q if p is not None), Decimal(0))))
            row.append(_num(sum((q["points"] for q, p in zip(questions, per_q) if p is not None), Decimal(0))))
        w.writerow(row)
    return out.getvalue()
