"""Scan ingest: a scan PDF becomes pages, flags, crops, readings and answers."""
from __future__ import annotations

from dataclasses import dataclass
from uuid import UUID, uuid4

import psycopg
import pymupdf
from psycopg.types.json import Jsonb

from .ingest_answers import ReadContext, decode_png, finish_key, read_page_boxes
from .printing.render import parse_qr_payload
from .readers.base import ReaderSet
from .scanning.align import align_page
from .scanning.checks import PageInfo, page_flags
from .scanning.crop import to_png
from .scanning.pages import iter_scan_pages
from .scanning.qr import read_qr
from .storage import FileStore

__all__ = ["ingest_batch", "use_page", "build_context"]


@dataclass
class _Scanned:
    id: UUID
    index: int
    image_key: str
    qr_text: str | None
    info: PageInfo
    error_px: float | None
    markers: int


def build_context(
    conn: psycopg.Connection, batch: dict, readers: ReaderSet, store: FileStore
) -> ReadContext:
    boxes = conn.execute(
        "select b.*, q.type as question_type from template_boxes b join questions q on q.id = b.question_id "
        "where b.test_id = %s order by b.page, b.y0, b.x0",
        (batch["test_id"],),
    ).fetchall()
    return ReadContext(conn, batch["test_id"], batch["id"], batch["kind"], readers, store, boxes)


def _scan_pages(pdf: bytes, sizes: list[tuple[float, float]], store: FileStore, prefix: str) -> list[_Scanned]:
    """Pass 1: align each page, read its QR, save the page image."""
    out: list[_Scanned] = []
    for index, raw in enumerate(iter_scan_pages(pdf)):
        w, h = sizes[0]
        al = align_page(raw, w, h)
        text = read_qr(al.image if al.image is not None else raw)
        qr = parse_qr_payload(text) if text else None
        if qr is not None and 1 <= qr.page <= len(sizes) and sizes[qr.page - 1] != (w, h):
            al = align_page(raw, *sizes[qr.page - 1])  # this page has its own size
        image = al.image if al.ok and al.image is not None else raw
        key = f"{prefix}/pages/{index}.png"
        store.put(key, to_png(image))
        error = al.error_px if al.error_px != float("inf") else None
        out.append(_Scanned(uuid4(), index, key, text, PageInfo(index, qr, al.ok), error, al.markers_found))
    return out


def ingest_batch(conn: psycopg.Connection, batch_id: UUID, readers: ReaderSet, store: FileStore) -> None:
    """Process one uploaded batch inside the caller's transaction. Sets status `ready`."""
    batch = conn.execute("select * from batches where id = %s", (batch_id,)).fetchone()
    if batch is None:
        raise LookupError("Batch not found")
    test = conn.execute("select * from tests where id = %s for update", (batch["test_id"],)).fetchone()
    is_key = batch["kind"] == "key"
    sizes = _master_sizes(store.get(test["master_pdf_file"]))
    copies = {
        r["copy_code"]: r
        for r in conn.execute("select * from copies where test_id = %s", (test["id"],)).fetchall()
    }
    by_id = {c["id"]: c["copy_code"] for c in copies.values()}
    prefix = f"tests/{test['id']}/batches/{batch_id}"
    scanned = _scan_pages(store.get(batch["upload_file"]), sizes, store, prefix)

    infos = [s.info for s in scanned]
    valid = {c: r["student_code"] for c, r in copies.items() if r["is_key"] == is_key}
    flags = page_flags(infos, str(test["id"]), test["version"], len(sizes), valid)
    # Pages of an earlier batch of this kind that are in use.
    used = {
        (by_id[r["copy_id"]], r["page_number"])
        for r in conn.execute(
            "select p.copy_id, p.page_number from pages p join batches b on b.id = p.batch_id "
            "where b.test_id = %s and b.kind = %s and b.id <> %s and p.flag = 'ok' and p.copy_id is not null",
            (test["id"], batch["kind"], batch_id),
        )
        if r["copy_id"] in by_id
    }
    for s in scanned:
        q = s.info.qr
        if q is None or flags[s.index] not in ("ok", "duplicate", "duplicate_student"):
            continue
        if q.test_id == str(test["id"]) and q.copy_code not in valid:
            flags[s.index] = "wrong_test"  # a copy of another kind, or not of this test
        elif flags[s.index] == "ok" and (q.copy_code, q.page) in used:
            flags[s.index] = "duplicate"

    ctx = build_context(conn, batch, readers, store)
    for s in scanned:
        q = s.info.qr
        copy = copies.get(q.copy_code) if q is not None else None
        flag = flags[s.index]
        conn.execute(
            "insert into pages (id, batch_id, page_index, scan_image_file, qr_data, copy_id, page_number, "
            "alignment_error_px, markers_found, flag) values (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s)",
            (s.id, batch_id, s.index, s.image_key, s.qr_text, copy["id"] if copy else None,
             q.page if q else None, s.error_px, s.markers, flag),
        )
        if flag == "ok" and copy is not None:
            read_page_boxes(ctx, s.id, copy["id"], q.page, decode_png(store.get(s.image_key)))
    if is_key:
        finish_key(ctx)
        conn.execute("update tests set status = 'key_review' where id = %s and status = 'printed'", (test["id"],))
    ok = [s for s in scanned if flags[s.index] == "ok"]
    counts = {
        "pages": len(scanned),
        "ok": len(ok),
        "flagged": len(scanned) - len(ok),
        "copies": len({s.info.qr.copy_code for s in ok if s.info.qr}),
    }
    conn.execute("update batches set status = 'ready', counts = %s where id = %s", (Jsonb(counts), batch_id))


def _master_sizes(master: bytes) -> list[tuple[float, float]]:
    with pymupdf.open(stream=master, filetype="pdf") as doc:
        return [(p.rect.width, p.rect.height) for p in doc]


def use_page(conn: psycopg.Connection, page_id: UUID, readers: ReaderSet, store: FileStore) -> None:
    """The teacher picks this duplicate page. The page used before is set aside."""
    page = conn.execute("select * from pages where id = %s for update", (page_id,)).fetchone()
    batch = conn.execute("select * from batches where id = %s", (page["batch_id"],)).fetchone()
    conn.execute("select 1 from tests where id = %s for update", (batch["test_id"],))
    page = conn.execute("select * from pages where id = %s", (page_id,)).fetchone()
    if page["flag"] != "duplicate" or page["copy_id"] is None:
        raise ValueError("Page is not a duplicate")
    old = conn.execute(
        "select p.id from pages p join batches b on b.id = p.batch_id "
        "where b.test_id = %s and b.kind = %s and p.copy_id = %s and p.page_number = %s and p.flag = 'ok'",
        (batch["test_id"], batch["kind"], page["copy_id"], page["page_number"]),
    ).fetchall()
    for r in old:
        conn.execute("delete from crops where page_id = %s", (r["id"],))
        conn.execute("update pages set flag = 'duplicate' where id = %s", (r["id"],))
    conn.execute("update pages set flag = 'ok' where id = %s", (page_id,))
    ctx = build_context(conn, batch, readers, store)
    read_page_boxes(ctx, page_id, page["copy_id"], page["page_number"], decode_png(store.get(page["scan_image_file"])))
    if batch["kind"] == "key":
        finish_key(ctx)
