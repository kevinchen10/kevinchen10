"""Scan ingest: a scan PDF becomes pages, flags, crops, readings and answers."""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime
from uuid import UUID, uuid4

import psycopg
import pymupdf
from psycopg.types.json import Jsonb

from . import audit
from .ingest_answers import ReadContext, decode_png, finish_key, read_page_boxes
from .printing.render import parse_qr_payload
from .readers.base import ReaderSet
from .rules.sync import sync_clarifications
from .scanning.align import align_page
from .scanning.checks import PageInfo, page_flags
from .scanning.crop import to_png
from .scanning.pages import iter_scan_pages
from .scanning.qr import read_qr
from .storage import FileStore

__all__ = ["KEY_OPEN", "RunToken", "ingest_batch", "use_page", "build_context", "recompute_counts"]

KEY_OPEN = ("printed", "key_review")  # test statuses in which a key scan may set the key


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


def _commit(conn: psycopg.Connection, teacher_id: UUID) -> None:
    """End the page transaction. The teacher setting is local to a transaction, so set it again."""
    conn.commit()
    conn.execute("select set_config('app.teacher_id', %s, true)", (str(teacher_id),))


class RunToken:
    """The claim time of a run. It moves forward on every page commit (a heartbeat).
    A run whose token no longer matches the batch row was replaced by a retry and must stop."""

    def __init__(self, value: datetime):
        self.value = value  # the value in the database after the last commit
        self.next = value  # the value written in the open transaction

    def accept(self) -> None:
        """Call after the commit that wrote `next`."""
        self.value = self.next


def _beat(conn: psycopg.Connection, batch_id: UUID, token: RunToken) -> bool:
    """In the caller's transaction. False if another run has taken the batch."""
    row = conn.execute(
        "update batches set claimed_at = clock_timestamp() "
        "where id = %s and status = 'processing' and claimed_at = %s returning claimed_at",
        (batch_id, token.value),
    ).fetchone()
    if row is None:
        return False
    token.next = row["claimed_at"]
    return True


def recompute_counts(conn: psycopg.Connection, batch_id: UUID) -> dict:
    row = conn.execute(
        "select count(*) as pages, count(*) filter (where flag = 'ok') as ok, "
        "count(*) filter (where flag not in ('ok', 'ignored')) as flagged, "
        "count(distinct copy_id) filter (where flag = 'ok') as copies from pages where batch_id = %s",
        (batch_id,),
    ).fetchone()
    counts = dict(row)
    # Merge: keep keys this function does not compute (grading_queued, grading_error). A finished read clears the ingest error.
    conn.execute("update batches set counts = (coalesce(counts, '{}'::jsonb) - 'error' - 'error_type') || %s where id = %s", (Jsonb(counts), batch_id))
    return counts


def ingest_batch(
    conn: psycopg.Connection,
    batch_id: UUID,
    readers: ReaderSet,
    store: FileStore,
    run_token: RunToken | datetime | None = None,
) -> bool:
    """Process a claimed batch. Each page is committed on its own, so a repeat run
    continues after the last finished page. Does nothing unless the batch is `processing`.

    The token is the batch's `claimed_at` at claim time (read here if not given).
    Every page commit moves it forward. If it no longer matches, a retry has taken
    the batch: this run rolls back its page and stops. Returns True if the batch is now ready.
    """
    batch = conn.execute("select * from batches where id = %s", (batch_id,)).fetchone()
    if batch is None:
        raise LookupError("Batch not found")
    if batch["status"] != "processing":
        return False
    token = run_token if isinstance(run_token, RunToken) else RunToken(run_token or batch["claimed_at"])
    if token.value is None:
        return False  # nobody claimed it
    teacher_id = batch["teacher_id"]
    test = conn.execute("select * from tests where id = %s", (batch["test_id"],)).fetchone()
    is_key = batch["kind"] == "key"
    if is_key:  # a key batch makes no paid calls before the end, so start clean
        if not _beat(conn, batch_id, token):
            conn.rollback()
            return False
        conn.execute("delete from pages where batch_id = %s", (batch_id,))
        _commit(conn, teacher_id)
        token.accept()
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
            "where b.test_id = %s and b.kind = %s and b.id <> %s and b.status <> 'discarded' and p.flag = 'ok' and p.copy_id is not null",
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
    done = {r["page_index"] for r in conn.execute("select page_index from pages where batch_id = %s", (batch_id,))}
    _commit(conn, teacher_id)  # end the read transaction before the long part

    ctx = build_context(conn, batch, readers, store)
    for s in scanned:
        if s.index in done:
            continue  # finished by an earlier run
        if not _beat(conn, batch_id, token):
            conn.rollback()
            return False
        q = s.info.qr
        copy = copies.get(q.copy_code) if q is not None else None
        flag = flags[s.index]
        conn.execute(
            "insert into pages (id, batch_id, page_index, scan_image_file, qr_data, copy_id, page_number, "
            "alignment_error_px, markers_found, flag) values (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s) "
            "on conflict (batch_id, page_index) do nothing",
            (s.id, batch_id, s.index, s.image_key, s.qr_text, copy["id"] if copy else None,
             q.page if q else None, s.error_px, s.markers, flag),
        )
        if flag == "ok" and copy is not None:
            read_page_boxes(ctx, s.id, copy["id"], q.page, decode_png(store.get(s.image_key)))
        _commit(conn, teacher_id)
        token.accept()
    if not _beat(conn, batch_id, token):
        conn.rollback()
        return False
    if is_key:
        status = conn.execute("select status from tests where id = %s for update", (test["id"],)).fetchone()["status"]
        if status in KEY_OPEN:  # a key marked ready (or later) is not changed by a late scan
            finish_key(ctx)
        conn.execute("update tests set status = 'key_review' where id = %s and status = 'printed'", (test["id"],))
        if status in KEY_OPEN:  # the key page lists the cards at once (M-b)
            sync_clarifications(conn, test, "system")
    recompute_counts(conn, batch_id)
    done_row = conn.execute(
        "update batches set status = 'ready' where id = %s and status = 'processing' and claimed_at = %s returning id",
        (batch_id, token.next),
    ).fetchone()
    if done_row is None:
        conn.rollback()
        return False
    return True


def _master_sizes(master: bytes) -> list[tuple[float, float]]:
    with pymupdf.open(stream=master, filetype="pdf") as doc:
        return [(p.rect.width, p.rect.height) for p in doc]


def use_page(
    conn: psycopg.Connection, page_id: UUID, readers: ReaderSet, store: FileStore, actor: UUID | str
) -> None:
    """The teacher picks this duplicate page. The page used before is set aside."""
    page = conn.execute("select * from pages where id = %s for update", (page_id,)).fetchone()
    batch = conn.execute("select * from batches where id = %s", (page["batch_id"],)).fetchone()
    conn.execute("select 1 from tests where id = %s for update", (batch["test_id"],))
    page = conn.execute("select * from pages where id = %s", (page_id,)).fetchone()
    if page["flag"] != "duplicate" or page["copy_id"] is None:
        raise ValueError("Page is not a duplicate")
    old = conn.execute(
        "select p.id, p.batch_id from pages p join batches b on b.id = p.batch_id "
        "where b.test_id = %s and b.kind = %s and b.status <> 'discarded' and p.copy_id = %s and p.page_number = %s and p.flag = 'ok'",
        (batch["test_id"], batch["kind"], page["copy_id"], page["page_number"]),
    ).fetchall()
    touched = {batch["id"]}
    for r in old:
        touched.add(r["batch_id"])
        conn.execute("delete from crops where page_id = %s", (r["id"],))
        conn.execute("update pages set flag = 'duplicate' where id = %s", (r["id"],))
        audit.log(conn, actor, "page", r["id"], "flag", "ok", "duplicate")
    conn.execute("update pages set flag = 'ok' where id = %s", (page_id,))
    audit.log(conn, actor, "page", page_id, "flag", "duplicate", "ok")
    ctx = build_context(conn, batch, readers, store)
    read_page_boxes(ctx, page_id, page["copy_id"], page["page_number"], decode_png(store.get(page["scan_image_file"])))
    if batch["kind"] == "key":
        finish_key(ctx, actor=actor)
        test = conn.execute("select id, class_id, status from tests where id = %s", (batch["test_id"],)).fetchone()
        if test["status"] == "key_review":
            sync_clarifications(conn, test, actor)
    for b in touched:
        recompute_counts(conn, b)
