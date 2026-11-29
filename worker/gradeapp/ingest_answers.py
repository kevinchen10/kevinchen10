"""Read the boxes of one scan page: crops, bubble checks, reader calls, answers.

Readers get crop PNG bytes only. No code or name goes into a reader call.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any
from uuid import UUID, uuid4

import cv2
import numpy as np
import psycopg
from psycopg.types.json import Jsonb

from .readers.base import ReaderSet
from .scanning.crop import crop_box, to_png
from .scanning.marks import bubble_fills, classify_bubbles, is_blank, printed_baseline
from .scanning.pages import render_scan_pages
from .storage import FileStore


@dataclass
class KeyPieces:
    """What a key scan gave for one question."""
    mc_letter: str | None = None
    final_png: bytes | None = None
    work_png: bytes | None = None


@dataclass
class ReadContext:
    conn: psycopg.Connection
    test_id: UUID
    batch_id: UUID
    kind: str  # "key" or "students"
    readers: ReaderSet
    store: FileStore
    boxes: list[dict]  # template boxes joined with their question
    _baselines: dict[int, np.ndarray] | None = None
    key_pieces: dict[UUID, KeyPieces] = field(default_factory=dict)

    def baseline(self, box: dict, page_number: int) -> list[float] | None:
        """R14: fill of the printed, unfilled bubbles, from the stored key copy PDF."""
        if self._baselines is None:
            key = f"tests/{self.test_id}/print/key.pdf"
            pages = render_scan_pages(self.store.get(key)) if self.store.exists(key) else []
            self._baselines = dict(enumerate(pages, start=1))
        image = self._baselines.get(page_number)
        if image is None:
            return None
        rect = (box["x0"], box["y0"], box["x1"], box["y1"])
        return printed_baseline(image, rect, box["choice_count"])


def _upsert_answer(conn: psycopg.Connection, copy_id: UUID, question_id: UUID, **fields: Any) -> None:
    cols = ", ".join(fields)
    marks = ", ".join(["%s"] * len(fields))
    sets = ", ".join(f"{c} = excluded.{c}" for c in fields)
    conn.execute(
        f"insert into answers (copy_id, question_id, {cols}) values (%s, %s, {marks}) "
        f"on conflict (copy_id, question_id) do update set {sets}",
        (copy_id, question_id, *fields.values()),
    )


def _add_reading(conn: psycopg.Connection, crop_id: UUID, reader: str, result: str | None, raw: dict) -> None:
    conn.execute(
        "insert into readings (crop_id, reader, result, raw_response) values (%s, %s, %s, %s) "
        "on conflict (crop_id, reader) do nothing",
        (crop_id, reader, result, Jsonb(raw)),
    )


def _read_choice_box(ctx: ReadContext, crop_id: UUID, png: bytes, aligned: np.ndarray, box: dict, page_number: int):
    rect = (box["x0"], box["y0"], box["x1"], box["y1"])
    n = box["choice_count"]
    fills = bubble_fills(aligned, rect, n, baseline=ctx.baseline(box, page_number))
    res = classify_bubbles(fills)
    _add_reading(
        ctx.conn, crop_id, "cv_bubbles", res.letter,
        {"fills": fills, "filled": res.filled, "ambiguous": res.ambiguous},
    )
    blank = not res.filled and not res.ambiguous
    if not blank:
        r = ctx.readers.choice.read_choice(png, n)
        _add_reading(ctx.conn, crop_id, ctx.readers.choice.name, r.value, r.raw)
    return res.letter, blank


def read_page_boxes(
    ctx: ReadContext, page_id: UUID, copy_id: UUID, page_number: int, aligned: np.ndarray
) -> None:
    """Make crops for every box on this page and read them."""
    conn = ctx.conn
    for box in (b for b in ctx.boxes if b["page"] == page_number):
        rect = (box["x0"], box["y0"], box["x1"], box["y1"])
        crop = crop_box(aligned, rect)
        png = to_png(crop)
        crop_id = uuid4()
        key = f"tests/{ctx.test_id}/batches/{ctx.batch_id}/crops/{crop_id}.png"
        ctx.store.put(key, png)
        # The page is one transaction, so a clash is not expected. Keep the existing crop if it happens.
        crop_id = conn.execute(
            "insert into crops (id, page_id, template_box_id, image_file) values (%s, %s, %s, %s) "
            "on conflict (page_id, template_box_id) do update set image_file = crops.image_file returning id",
            (crop_id, page_id, box["id"], key),
        ).fetchone()["id"]
        qid, kind = box["question_id"], box["box_type"]
        pieces = ctx.key_pieces.setdefault(qid, KeyPieces()) if ctx.kind == "key" else None
        if kind == "mc":
            letter, blank = _read_choice_box(ctx, crop_id, png, aligned, box, page_number)
            if pieces is not None:
                pieces.mc_letter = letter
            else:
                _upsert_answer(conn, copy_id, qid, status="blank" if blank else "read", bubble_letter=letter)
        elif kind == "final":
            blank = is_blank(crop)
            if pieces is not None:
                pieces.final_png = None if blank else png
            elif blank:
                _upsert_answer(conn, copy_id, qid, status="blank")
            else:
                for reader in (ctx.readers.math_a, ctx.readers.math_b):
                    r = reader.read_math(png)
                    _add_reading(conn, crop_id, reader.name, r.value, r.raw)
                _upsert_answer(conn, copy_id, qid, status="read")
        else:  # work
            blank = is_blank(crop)
            if pieces is not None:
                pieces.work_png = None if blank else png
            else:
                _upsert_answer(conn, copy_id, qid, work_blank=blank)


def finish_key(ctx: ReadContext, only: set[UUID] | None = None) -> None:
    """Write key readings into questions. Questions the teacher edited are not changed."""
    for qid, p in ctx.key_pieces.items():
        if only is not None and qid not in only:
            continue
        q = ctx.conn.execute("select type, teacher_edited from questions where id = %s", (qid,)).fetchone()
        if q is None or q["teacher_edited"]:
            continue
        if q["type"] == "mc":
            if p.mc_letter:
                ctx.conn.execute("update questions set correct_answer = %s where id = %s", (p.mc_letter, qid))
        elif p.final_png is not None:
            k = ctx.readers.key.read_key_question(p.final_png, p.work_png)
            if k.answer_latex is not None:
                ctx.conn.execute(
                    "update questions set correct_answer = %s, correct_unit = %s, expected_steps = %s where id = %s",
                    (k.answer_latex, k.unit, Jsonb(k.steps), qid),
                )


def decode_png(data: bytes) -> np.ndarray:
    img = cv2.imdecode(np.frombuffer(data, np.uint8), cv2.IMREAD_GRAYSCALE)
    if img is None:
        raise ValueError("Stored page image is not readable")
    return img
