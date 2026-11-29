"""Scan retention. Delete old scan pages and uploads. Keep crops and scores."""
from __future__ import annotations

import logging
import re

from .db.conn import admin_tx
from .storage import FileStore

log = logging.getLogger(__name__)

# A batch is busy if a run may be using its files: an active status and a recent heartbeat.
# A failed or stuck batch is not busy. Its scans go after the teacher's time like any other.
ACTIVE = ("uploaded", "processing", "grading")
BUSY_SQL = (
    "(b.status = any(%s) and coalesce(b.claimed_at, b.created_at) > now() - interval '24 hours')"
)
ORPHAN_MIN_AGE = 24 * 3600  # seconds. A file this new may belong to a run in progress.
_BATCH_KEY = re.compile(r"^tests/([^/]+)/batches/([^/]+)/")


def _delete_old(store: FileStore) -> tuple[int, int]:
    """Delete page images and uploads past each teacher's limit. Return (pages, uploads)."""
    with admin_tx() as c:
        teachers = c.execute("select id, scan_retention_days from teachers").fetchall()
    pages = uploads = 0
    for t in teachers:
        with admin_tx() as c:
            old = f"b.created_at < now() - make_interval(days => %s) and not {BUSY_SQL}"
            args = (t["scan_retention_days"], list(ACTIVE))
            for r in c.execute(
                f"select p.id, p.scan_image_file from pages p join batches b on b.id = p.batch_id "
                f"where p.teacher_id = %s and p.scan_image_file is not null and {old}",
                (t["id"], *args),
            ).fetchall():
                store.delete(r["scan_image_file"])
                c.execute("update pages set scan_image_file = null where id = %s", (r["id"],))
                pages += 1
            for r in c.execute(
                f"select b.id, b.upload_file from batches b where b.teacher_id = %s "
                f"and b.upload_file is not null and {old}",
                (t["id"], *args),
            ).fetchall():
                store.delete(r["upload_file"])
                c.execute("update batches set upload_file = null where id = %s", (r["id"],))
                uploads += 1
    return pages, uploads


def _sweep_orphans(store: FileStore) -> int:
    """Delete files under tests/*/batches/* that no row refers to. Never a crop file in use."""
    with admin_tx() as c:
        used = {r["f"] for r in c.execute(
            "select scan_image_file as f from pages where scan_image_file is not null "
            "union select upload_file from batches where upload_file is not null "
            "union select image_file from crops where image_file is not null")}
        active = {str(r["id"]) for r in c.execute(f"select b.id from batches b where {BUSY_SQL}", (list(ACTIVE),))}
    removed = 0
    for key in store.list("tests"):
        m = _BATCH_KEY.match(key)
        if m is None or key in used or m.group(2) in active:
            continue
        if store.age_seconds(key) < ORPHAN_MIN_AGE:
            continue
        store.delete(key)
        removed += 1
    return removed


def delete_old_scans(store: FileStore) -> dict[str, int]:
    pages, uploads = _delete_old(store)
    orphans = _sweep_orphans(store)
    log.info("Scan retention: %d page images, %d uploads, %d orphan files deleted", pages, uploads, orphans)
    return {"pages": pages, "uploads": uploads, "orphans": orphans}
