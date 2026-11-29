"""Ingest: pages, crops, readings, answers, and the privacy rule for crops."""
import pytest
from scan_world import build_world, scan_pdf

from gradeapp.db.conn import admin_tx, teacher_tx
from gradeapp.ingest import ingest_batch
from gradeapp.readers.factory import get_readers
from gradeapp.scanning.qr import read_qr
from gradeapp.storage import get_store
from gradeapp.config import get_settings
import cv2
import numpy as np


class Recorder:
    """Wrap a reader and keep every byte string it receives."""

    def __init__(self, inner):
        self.inner, self.name, self.seen = inner, inner.name, []

    def read_math(self, png):
        self.seen.append(png)
        return self.inner.read_math(png)

    def read_choice(self, png, choices):
        self.seen.append(png)
        return self.inner.read_choice(png, choices)


@pytest.fixture(scope="module")
def ingested(db):
    w = build_world(db)
    store = get_store()
    key = f"tests/{w.test_id}/batches/b/upload.pdf"
    store.put(key, scan_pdf(w, [0, 1, 2]))
    readers = get_readers(get_settings())
    readers.math_a, readers.math_b, readers.choice = Recorder(readers.math_a), Recorder(readers.math_b), Recorder(readers.choice)
    with admin_tx() as c:
        teacher = c.execute("select teacher_id from tests where id = %s", (w.test_id,)).fetchone()["teacher_id"]
    with teacher_tx(teacher) as c:
        bid = c.execute("insert into batches (test_id, kind, upload_file, status, claimed_at) values (%s, 'students', %s, 'processing', now()) returning id",
                        (w.test_id, key)).fetchone()["id"]
        ingest_batch(c, bid, readers, store)
    return w, bid, readers


def test_pages_ok_and_batch_ready(ingested):
    _, bid, _ = ingested
    with admin_tx() as c:
        flags = [r["flag"] for r in c.execute("select flag from pages where batch_id = %s", (bid,))]
        b = c.execute("select status, counts from batches where id = %s", (bid,)).fetchone()
    assert flags == ["ok"] * 6
    assert b["status"] == "ready" and b["counts"]["ok"] == 6 and b["counts"]["copies"] == 3


def test_answers_blank_and_read(ingested):
    w, bid, _ = ingested
    with admin_tx() as c:
        rows = c.execute(
            "select cp.student_code, q.label, a.status, a.bubble_letter, a.work_blank from answers a "
            "join copies cp on cp.id = a.copy_id join questions q on q.id = a.question_id "
            "where cp.test_id = %s", (w.test_id,)).fetchall()
    got = {(r["student_code"], r["label"]): r for r in rows}
    assert len(rows) == 12  # one answers row for each copy and question
    s = w.students
    assert got[(s[0], "1")]["bubble_letter"] == "A" and got[(s[0], "1")]["status"] == "read"
    assert got[(s[1], "3")]["status"] == "blank"
    assert got[(s[2], "2")]["status"] == "blank"  # blank final box
    assert got[(s[0], "2")]["status"] == "read" and got[(s[0], "2")]["work_blank"] is False
    assert got[(s[1], "2")]["work_blank"] is True and got[(s[1], "4")]["work_blank"] is False


def test_readings_for_both_math_readers_and_bubbles(ingested):
    w, _, _ = ingested
    with admin_tx() as c:
        rows = c.execute(
            "select r.reader, r.result from readings r join crops c on c.id = r.crop_id "
            "join pages p on p.id = c.page_id join copies cp on cp.id = p.copy_id "
            "join template_boxes tb on tb.id = c.template_box_id join questions q on q.id = tb.question_id "
            "where cp.student_code = %s and q.label = '2'", (w.students[0],)).fetchall()
        mc = c.execute(
            "select r.reader, r.result from readings r join crops c on c.id = r.crop_id "
            "join pages p on p.id = c.page_id join copies cp on cp.id = p.copy_id "
            "join template_boxes tb on tb.id = c.template_box_id join questions q on q.id = tb.question_id "
            "where cp.student_code = %s and q.label = '1'", (w.students[0],)).fetchall()
    assert {r["reader"] for r in rows} == {"fake_mathpix", "fake_claude"}
    assert {r["result"] for r in rows if r["reader"] == "fake_claude"} == {r"\frac{1}{2}"}
    assert {(r["reader"], r["result"]) for r in mc} == {("cv_bubbles", "A"), ("fake_columns", "A")}


def test_readers_never_get_the_page_qr(ingested):
    _, _, readers = ingested
    seen = readers.math_a.seen + readers.math_b.seen + readers.choice.seen
    assert len(seen) >= 8
    for png in seen:
        text = read_qr(cv2.imdecode(np.frombuffer(png, np.uint8), cv2.IMREAD_GRAYSCALE))
        assert text is None or not text.startswith("GA1|")


def test_every_stored_crop_has_no_page_qr(ingested):
    w, bid, _ = ingested
    store = get_store()
    with admin_tx() as c:
        files = [r["image_file"] for r in c.execute(
            "select image_file from crops c join pages p on p.id = c.page_id where p.batch_id = %s", (bid,))]
    assert len(files) == 18  # 3 copies x (2 mc + 2 final + 2 work)
    for f in files:
        img = cv2.imdecode(np.frombuffer(store.get(f), np.uint8), cv2.IMREAD_GRAYSCALE)
        text = read_qr(img)
        assert text is None or not text.startswith("GA1|")
