"""Which answers are done? Used before approval and in the export."""
from __future__ import annotations

from uuid import UUID

import psycopg

_ANSWERS = """
select a.copy_id, a.question_id, q.type,
  (select count(*) from rubric_parts rp where rp.question_id = a.question_id) as parts,
  (select count(*) from scores s where s.answer_id = a.id and s.state = 'final') as finals,
  exists (select 1 from crops c join template_boxes tb on tb.id = c.template_box_id
          join readings r on r.crop_id = c.id
          join pages p on p.id = c.page_id and p.flag = 'ok'
          join batches b on b.id = p.batch_id and b.status <> 'discarded'
          where p.copy_id = a.copy_id and tb.question_id = a.question_id and tb.box_type = 'final') as has_final_reading
from answers a
join copies cp on cp.id = a.copy_id
join questions q on q.id = a.question_id
where cp.test_id = %s and not cp.is_key
  and exists (select 1 from crops c join pages p on p.id = c.page_id and p.flag = 'ok'
              join batches b on b.id = p.batch_id and b.status <> 'discarded'
              join template_boxes tb on tb.id = c.template_box_id
              where p.copy_id = a.copy_id and tb.question_id = a.question_id)
"""


def answer_check(conn: psycopg.Connection, test_id: UUID) -> tuple[int, set[tuple[UUID, UUID]]]:
    """Look at each answer on a used page. Return (not final, missing).

    An answer is final when every rubric part has a final score. A computational answer with no
    reading of its final box is missing (R21). It has no score and is not counted as 0.
    """
    unfinished = 0
    missing: set[tuple[UUID, UUID]] = set()
    for r in conn.execute(_ANSWERS, (test_id,)):
        if r["finals"] >= r["parts"] and r["finals"] > 0:
            continue
        if r["type"] == "computational" and not r["has_final_reading"] and r["finals"] == 0:
            missing.add((r["copy_id"], r["question_id"]))
        else:
            unfinished += 1
    return unfinished, missing
