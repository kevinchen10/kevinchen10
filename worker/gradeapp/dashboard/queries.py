"""SQL for the dashboard. Reads only. Every query runs inside the teacher's RLS transaction.

Data rules:
- final scores of approved tests only;
- a copy counts when it is not the key, not absent and has a used page (flag ok, batch not discarded);
- a student with two copies of one test uses the copy with the most used pages (as the CSV export does).
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from uuid import UUID

import psycopg

from .metrics import ScoreRow
from .metrics_assessment import AnswerInfo, PartInfo, QuestionInfo
from .metrics_student import ErrorObs


@dataclass(frozen=True)
class Filters:
    test_ids: list[UUID] | None = None
    skill_id: UUID | None = None
    date_from: date | None = None
    date_to: date | None = None


# Effective date of each approved test of the class, in UTC (never the session time zone).
# given_on, else the first non-discarded student batch, else created_at. `src_ts` is the full
# timestamp of the source used. `rank` orders the tests in time; it never uses ids.
_TDATE = """
tdate as (
  select x.id, x.eff, x.src,
         row_number() over (order by x.eff, x.src_ts, x.created_at, x.version, x.id) as rank, x.version
  from (
    select t.id, t.created_at, t.version,
      coalesce(t.given_on, (fb.first_ts at time zone 'UTC')::date, (t.created_at at time zone 'UTC')::date) as eff,
      case when t.given_on is not null then 'given' when fb.first_ts is not null then 'first_scan' else 'created' end as src,
      coalesce((t.given_on::timestamp at time zone 'UTC'), fb.first_ts, t.created_at) as src_ts
    from tests t
    left join lateral (select min(b.created_at) as first_ts from batches b
                       where b.test_id = t.id and b.kind = 'students' and b.status <> 'discarded') fb on true
    where t.class_id = %(class_id)s and t.status = 'approved'
  ) x
)
"""

# Copies that count. Parameter: %(class_id)s. Test filters are applied on tests t.
_USED = """
used as (
  select * from (
    select distinct on (c.test_id, c.student_code) c.id, c.test_id, c.student_code, c.absent,
      (select count(*) from pages p join batches b on b.id = p.batch_id
        where p.copy_id = c.id and p.flag = 'ok' and b.status <> 'discarded') as ok_pages
    from copies c join tests t on t.id = c.test_id
    where t.class_id = %(class_id)s and t.status = 'approved' and not c.is_key and c.student_code is not null
    order by c.test_id, c.student_code, ok_pages desc, c.id
  ) best where not absent and ok_pages > 0
)
"""


def _where(f: Filters, params: dict) -> str:
    """Extra conditions on tests t, joined to tdate td (approved, in this class)."""
    sql = ""
    if f.test_ids is not None:
        sql += " and t.id = any(%(test_ids)s)"
        params["test_ids"] = list(f.test_ids)
    if f.date_from is not None:
        sql += " and td.eff >= %(date_from)s"
        params["date_from"] = f.date_from
    if f.date_to is not None:
        sql += " and td.eff <= %(date_to)s"
        params["date_to"] = f.date_to
    return sql


def roster(conn: psycopg.Connection, class_id: UUID) -> list[dict]:
    return conn.execute(
        "select student_code, name from roster where class_id = %s order by name, student_code", (class_id,)
    ).fetchall()


def skill_names(conn: psycopg.Connection) -> dict[str, str]:
    return {str(r["id"]): r["name"] for r in conn.execute("select id, name from skills")}


def comparable_keys(conn: psycopg.Connection, class_id: UUID) -> dict[str, str]:
    """question id -> key. Questions linked by comparable_question_id (in a chain) share a key."""
    parent: dict[str, str] = {}

    def find(x: str) -> str:
        parent.setdefault(x, x)
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    for r in conn.execute(
        "select q.id, q.comparable_question_id from questions q join tests t on t.id = q.test_id "
        "where t.class_id = %s and q.comparable_question_id is not null", (class_id,)
    ):
        parent[find(str(r["id"]))] = find(str(r["comparable_question_id"]))
    return {q: find(q) for q in list(parent)}


def score_rows(conn: psycopg.Connection, class_id: UUID, f: Filters) -> list[ScoreRow]:
    """All final scores that count, for every part (also parts with no skill)."""
    params: dict = {"class_id": class_id}
    where = _where(f, params)
    sql = f"""
    with {_TDATE}, {_USED}
    select u.student_code, rp.skill_id, rp.id as part_id, q.id as question_id, q.test_id, s.points as earned,
           rp.points as possible, td.eff as test_date, td.rank, td.src, t.version, rp.kind, q.label
    from scores s
    join answers a on a.id = s.answer_id
    join used u on u.id = a.copy_id
    join questions q on q.id = a.question_id
    join rubric_parts rp on rp.id = s.rubric_part_id
    join tests t on t.id = q.test_id
    join tdate td on td.id = t.id
    where s.state = 'final' {where}
    order by td.rank, q.position, q.label, rp.position, u.student_code
    """
    keys = comparable_keys(conn, class_id)
    return [
        ScoreRow(r["student_code"], str(r["skill_id"]) if r["skill_id"] else None, str(r["part_id"]),
                 str(r["question_id"]), str(r["test_id"]), r["earned"], r["possible"], r["test_date"],
                 r["kind"], r["label"], keys.get(str(r["question_id"])), r["rank"], r["src"], r["version"])
        for r in conn.execute(sql, params)
    ]


def class_skills(conn: psycopg.Connection, class_id: UUID, f: Filters) -> list[dict]:
    """Skills with a rubric part in an approved test of the class, by name."""
    params: dict = {"class_id": class_id}
    where = _where(f, params)
    if f.skill_id is not None:
        where += " and rp.skill_id = %(skill_id)s"
        params["skill_id"] = f.skill_id
    return conn.execute(
        f"with {_TDATE} select distinct sk.id, sk.name from rubric_parts rp join questions q on q.id = rp.question_id "
        f"join tests t on t.id = q.test_id join tdate td on td.id = t.id join skills sk on sk.id = rp.skill_id "
        f"where t.class_id = %(class_id)s and t.status = 'approved' {where} order by sk.name, sk.id", params
    ).fetchall()


def presence(conn: psycopg.Connection, class_id: UUID, f: Filters) -> tuple[set[tuple[str, str]], dict[str, set[str]]]:
    """(student, test) pairs with a used copy, and the tests that assessed each skill."""
    params: dict = {"class_id": class_id}
    where = _where(f, params)
    present = {(r["student_code"], str(r["test_id"])) for r in conn.execute(
        f"with {_TDATE}, {_USED} select u.student_code, u.test_id from used u join tests t on t.id = u.test_id "
        f"join tdate td on td.id = t.id "
        f"where true {where}", params)}
    skill_tests: dict[str, set[str]] = {}
    for r in conn.execute(
        f"with {_TDATE} select distinct rp.skill_id, q.test_id from rubric_parts rp join questions q on q.id = rp.question_id "
        f"join tests t on t.id = q.test_id join tdate td on td.id = t.id where t.class_id = %(class_id)s and t.status = 'approved' "
        f"and rp.skill_id is not null {where}", params):
        skill_tests.setdefault(str(r["skill_id"]), set()).add(str(r["test_id"]))
    return present, skill_tests


def crops_by_answer(conn: psycopg.Connection, class_id: UUID, pairs: set[tuple[str, str]]) -> dict[tuple[str, str], list[str]]:
    """(student_code, question_id) -> crop ids, marked work first. Only used pages."""
    if not pairs:
        return {}
    params = {"class_id": class_id, "students": sorted({s for s, _ in pairs}), "questions": sorted({q for _, q in pairs})}
    rows = conn.execute(
        f"with {_USED} select u.student_code, tb.question_id, c.id as crop_id, tb.box_type "
        f"from crops c join pages p on p.id = c.page_id and p.flag = 'ok' "
        f"join batches b on b.id = p.batch_id and b.status <> 'discarded' "
        f"join template_boxes tb on tb.id = c.template_box_id join used u on u.id = p.copy_id "
        f"where u.student_code = any(%(students)s) and tb.question_id = any(%(questions)s::uuid[]) "
        f"order by (tb.box_type = 'work') desc, (tb.box_type = 'final') desc, c.id", params).fetchall()
    out: dict[tuple[str, str], list[str]] = {}
    for r in rows:
        key = (r["student_code"], str(r["question_id"]))
        if key in pairs:
            out.setdefault(key, []).append(str(r["crop_id"]))
    return out


def error_obs(conn: psycopg.Connection, class_id: UUID, f: Filters, student_code: str | None = None) -> list[ErrorObs]:
    """Answers with a reviewed error label. Label sits on the answer group."""
    params: dict = {"class_id": class_id}
    where = _where(f, params)
    if f.skill_id is not None:
        where += (" and exists (select 1 from rubric_parts rp where rp.question_id = q.id "
                  "and rp.skill_id = %(skill_id)s)")
        params["skill_id"] = f.skill_id
    if student_code is not None:
        where += " and u.student_code = %(student)s"
        params["student"] = student_code
    rows = conn.execute(
        f"with {_TDATE}, {_USED} select u.student_code, q.id as question_id, q.label as question_label, q.test_id, "
        f"el.label from error_labels el join answers a on a.group_id = el.group_id "
        f"join used u on u.id = a.copy_id join questions q on q.id = a.question_id join tests t on t.id = q.test_id "
        f"join tdate td on td.id = t.id "
        f"where exists (select 1 from scores s where s.answer_id = a.id and s.state = 'final') {where} "
        f"order by q.test_id, q.label, u.student_code", params).fetchall()
    crops = crops_by_answer(conn, class_id, {(r["student_code"], str(r["question_id"])) for r in rows})
    return [ErrorObs(r["student_code"], str(r["question_id"]), r["question_label"], str(r["test_id"]), r["label"],
                     crops.get((r["student_code"], str(r["question_id"])), []))
            for r in rows]


def assessment_data(conn: psycopg.Connection, test_id: UUID) -> tuple[list[QuestionInfo], dict[str, list[AnswerInfo]], list[tuple]]:
    """Questions of one approved test, their answers (used copies), and per-student totals."""
    test = conn.execute("select class_id from tests where id = %s", (test_id,)).fetchone()
    params = {"class_id": test["class_id"], "test_id": test_id}
    parts: dict[str, list[PartInfo]] = {}
    for r in conn.execute("select rp.id, rp.question_id, rp.name, rp.points from rubric_parts rp "
                          "join questions q on q.id = rp.question_id where q.test_id = %s "
                          "order by rp.position, rp.id", (test_id,)):
        parts.setdefault(str(r["question_id"]), []).append(PartInfo(str(r["id"]), r["name"], r["points"]))
    questions = [
        QuestionInfo(str(r["id"]), r["label"], r["type"], parts.get(str(r["id"]), []), r["flagged"],
                     r["choices"])
        for r in conn.execute(
            "select q.id, q.label, q.type, q.flagged, "
            "(select max(tb.choice_count) from template_boxes tb where tb.question_id = q.id and tb.box_type = 'mc') as choices "
            "from questions q where q.test_id = %s order by q.position, q.label", (test_id,))]
    scores: dict[str, dict[str, dict]] = {}
    for r in conn.execute("select s.answer_id, s.rubric_part_id, s.points from scores s "
                          "join answers a on a.id = s.answer_id join questions q on q.id = a.question_id "
                          "where q.test_id = %s and s.state = 'final'", (test_id,)):
        scores.setdefault(str(r["answer_id"]), {})[str(r["rubric_part_id"])] = r["points"]
    answers: dict[str, list[AnswerInfo]] = {}
    for r in conn.execute(
        f"with {_USED} select a.id, a.question_id, a.status, a.bubble_letter, u.student_code "
        f"from answers a join used u on u.id = a.copy_id where u.test_id = %(test_id)s "
        f"order by u.student_code", params):
        answers.setdefault(str(r["question_id"]), []).append(
            AnswerInfo(r["student_code"], r["status"], r["bubble_letter"], scores.get(str(r["id"]), {})))
    totals = [(r["earned"], r["possible"]) for r in conn.execute(
        f"with {_USED} select u.student_code, sum(s.points) as earned, sum(rp.points) as possible "
        f"from scores s join answers a on a.id = s.answer_id join used u on u.id = a.copy_id "
        f"join rubric_parts rp on rp.id = s.rubric_part_id "
        f"where s.state = 'final' and u.test_id = %(test_id)s group by u.student_code", params)]
    return questions, answers, totals
