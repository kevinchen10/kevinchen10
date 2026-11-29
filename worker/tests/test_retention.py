import os

import pytest
from grade_world import GW
from scan_world import build_world, scan_pdf

from gradeapp.db.conn import admin_tx
from gradeapp.retention import delete_old_scans
from gradeapp.storage import LocalFileStore, get_store
from gradeapp.tasks import jobs
from gradeapp.tasks.app import celery


@pytest.fixture
def gw(db) -> GW:
    """One student, one scanned batch. These tests only need pages, crops and answers.
    A new world for each test, because the tests delete files."""
    w = build_world(db, students=1)
    r = w.client.post(f"/api/tests/{w.test_id}/batches", files={"file": ("s.pdf", scan_pdf(w, [0]), "application/pdf")})
    assert r.status_code == 200, r.text
    bid = r.json()["id"]
    assert w.client.get(f"/api/batches/{bid}").json()["status"] == "ready"
    with admin_tx() as c:
        tid = c.execute("select teacher_id from tests where id = %s", (w.test_id,)).fetchone()["teacher_id"]
    return GW(w, bid, tid, {}, {})


def _age(gw: GW, days: int, status: str = "ready", claimed: bool = False):
    with admin_tx() as c:
        c.execute("update batches set created_at = now() - make_interval(days => %s), status = %s where id = %s",
                  (days, status, gw.batch_id))
        if claimed:
            c.execute("update batches set claimed_at = now() - make_interval(days => %s) where id = %s",
                      (days, gw.batch_id))


def _state(gw: GW):
    store = get_store()
    with admin_tx() as c:
        pages = c.execute("select scan_image_file f from pages where batch_id = %s", (gw.batch_id,)).fetchall()
        up = c.execute("select upload_file f from batches where id = %s", (gw.batch_id,)).fetchone()["f"]
        crops = c.execute("select image_file f from crops c join pages p on p.id = c.page_id where p.batch_id = %s",
                          (gw.batch_id,)).fetchall()
    return pages, up, crops, store


def test_old_pages_deleted_and_crops_kept(gw):
    pages, up, crops, store = _state(gw)
    assert pages and up and crops and all(store.exists(p["f"]) for p in pages)
    _age(gw, 91)
    res = delete_old_scans(store)
    assert res["pages"] == len(pages) and res["uploads"] == 1
    pages2, up2, crops2, _ = _state(gw)
    assert all(p["f"] is None for p in pages2) and up2 is None
    assert not any(store.exists(p["f"]) for p in pages) and not store.exists(up)
    assert [c["f"] for c in crops2] == [c["f"] for c in crops] and all(store.exists(c["f"]) for c in crops2)
    with admin_tx() as c:
        assert c.execute("select count(*) n from answers where teacher_id = %s", (gw.teacher_id,)).fetchone()["n"] > 0
    again = delete_old_scans(store)  # nothing left to do
    assert again["pages"] == 0 and again["uploads"] == 0 and again["orphans"] == 0


def test_young_batch_and_busy_batch_are_kept(gw):
    fresh = gw
    pages, up, crops, store = _state(fresh)
    _age(fresh, 89)
    assert delete_old_scans(store)["pages"] == 0
    _age(fresh, 200, status="processing")
    assert delete_old_scans(store)["pages"] == 0
    assert all(store.exists(p["f"]) for p in pages) and store.exists(up)
    # A teacher with a short limit.
    _age(fresh, 5)
    with admin_tx() as c:
        c.execute("update teachers set scan_retention_days = 3 where id = %s", (fresh.teacher_id,))
    assert delete_old_scans(store)["pages"] == len(pages)


def test_orphans_swept_but_not_used_files(gw):
    fresh = gw
    pages, up, crops, store = _state(fresh)
    with admin_tx() as c:
        tid = c.execute("select test_id from batches where id = %s", (fresh.batch_id,)).fetchone()["test_id"]
    base = f"tests/{tid}/batches/{fresh.batch_id}"
    old_orphan = store.put(f"{base}/pages/99.png", b"x")
    new_orphan = store.put(f"{base}/pages/98.png", b"x")
    stale_batch = store.put(f"tests/{tid}/batches/00000000-0000-0000-0000-000000000001/upload.pdf", b"x")
    other = store.put(f"tests/{tid}/print/class-set.pdf", b"x")
    root = store.root
    for k in (old_orphan, stale_batch):
        os.utime(root / k, (1, 1))
    res = delete_old_scans(store)
    assert res["orphans"] == 2
    assert not store.exists(old_orphan) and not store.exists(stale_batch)
    assert store.exists(new_orphan) and store.exists(other)  # too new / not a batch file
    assert all(store.exists(c["f"]) for c in crops)  # crops are in use
    assert all(store.exists(p["f"]) for p in pages) and store.exists(up)
    # An active batch is never swept.
    os.utime(root / new_orphan, (1, 1))
    with admin_tx() as c:
        c.execute("update batches set status = 'grading' where id = %s", (fresh.batch_id,))
    assert delete_old_scans(store)["orphans"] == 0
    with admin_tx() as c:
        c.execute("update batches set status = 'ready' where id = %s", (fresh.batch_id,))
    assert delete_old_scans(store)["orphans"] == 1


def test_job_and_beat_schedule(db):
    entry = celery.conf.beat_schedule["delete-old-scans"]
    assert entry["task"] == "gradeapp.delete_old_scans"
    s = entry["schedule"]
    assert s.hour == {3} and s.minute == {17}
    assert set(jobs.delete_old_scans()) == {"pages", "uploads", "orphans"}


@pytest.mark.parametrize("status", ["failed", "processing", "grading", "uploaded"])
def test_failed_and_stuck_batches_are_deleted_after_the_time(gw, status):
    pages, up, crops, store = _state(gw)
    _age(gw, 91, status=status, claimed=True)
    res = delete_old_scans(store)
    assert res["pages"] == len(pages) and res["uploads"] == 1
    assert not store.exists(up) and not any(store.exists(p["f"]) for p in pages)
    assert all(store.exists(c["f"]) for c in crops)


def test_dev_worker_runs_the_daily_schedule():
    """B-I5: `make dev` starts Celery beat, so delete_old_scans runs every day."""
    from pathlib import Path

    from gradeapp.tasks.app import celery

    makefile = (Path(__file__).resolve().parents[2] / "Makefile").read_text()
    worker = next(line for line in makefile.splitlines() if "celery -A gradeapp.tasks.app.celery worker" in line)
    assert " -B " in worker or worker.rstrip(" &\\").endswith(" -B")
    assert celery.conf.beat_schedule["delete-old-scans"]["task"] == "gradeapp.delete_old_scans"
