"""Tests: upload, master pages, layout, printing, new version."""
from __future__ import annotations

from datetime import date, datetime
from typing import Literal
from uuid import UUID, uuid4

import psycopg
import pymupdf as fitz
from fastapi import APIRouter, Body, Depends, File, Form, HTTPException, Response, UploadFile
from pydantic import BaseModel, Field

from .. import audit
from ..db.conn import teacher_tx
from ..printing.layout import BoxError, safe_area, validate_box
from ..printing.master import PdfError, make_master
from ..storage import get_store
from ..tasks import jobs
from .deps import current_teacher, tx
from .routes_classes import _load_class

router = APIRouter()

MAX_UPLOAD = 25 * 1024 * 1024
TEST_COLS = "id, class_id, title, version, status, page_count, extra_copies_count, given_on, created_at"
PRINTED_MSG = "Test is printed. Make a new version to change it."


class TestOut(BaseModel):
    id: UUID
    class_id: UUID
    title: str
    version: int
    status: str
    page_count: int | None
    extra_copies_count: int
    given_on: date | None
    created_at: datetime


class BoxIn(BaseModel):
    page: int
    kind: Literal["mc", "final", "work"]
    rect: list[float] = Field(min_length=4, max_length=4)
    choices: int = 5


class QuestionIn(BaseModel):
    id: UUID | None = None  # an existing question of this test keeps its id (links and rules stay)
    label: str
    group_label: str | None = None
    type: Literal["mc", "computational"]
    points: float
    boxes: list[BoxIn]


class LayoutIn(BaseModel):
    questions: list[QuestionIn]


class PrintIn(BaseModel):
    extra_copies: int = Field(default=3, ge=0, le=50)


def _load_test(conn: psycopg.Connection, test_id: UUID, for_update: bool = False) -> dict:
    """Load a test through row-level security. 404 if it is not this teacher's.
    With for_update the row is locked, so the status cannot change before we finish."""
    lock = " for update" if for_update else ""
    row = conn.execute(
        f"select {TEST_COLS}, master_pdf_file, source_pdf_file from tests where id = %s{lock}", (test_id,)
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Test not found")
    return row


def _public(row: dict) -> dict:
    return {k: v for k, v in row.items() if k not in ("master_pdf_file", "source_pdf_file")}


def _page_sizes(master: bytes) -> list[tuple[float, float]]:
    with fitz.open(stream=master, filetype="pdf") as doc:
        return [(p.rect.width, p.rect.height) for p in doc]


@router.post("/api/classes/{class_id}/tests", response_model=TestOut)
def create_test(class_id: UUID, title: str = Form(...), file: UploadFile = File(...), conn=Depends(tx, scope="function")):
    _load_class(conn, class_id)
    if not title.strip():
        raise HTTPException(status_code=422, detail="Title is required")
    data = file.file.read(MAX_UPLOAD + 1)
    if len(data) > MAX_UPLOAD:
        raise HTTPException(status_code=413, detail="File is larger than 25 MB")
    try:
        master = make_master(data)
    except PdfError as e:
        raise HTTPException(status_code=400, detail=str(e))
    page_count = len(_page_sizes(master))
    test_id = uuid4()
    store = get_store()
    src_key, master_key = f"tests/{test_id}/source.pdf", f"tests/{test_id}/master.pdf"
    store.put(src_key, data)
    store.put(master_key, master)
    row = conn.execute(
        "insert into tests (id, class_id, title, source_pdf_file, master_pdf_file, page_count) "
        f"values (%s, %s, %s, %s, %s, %s) returning {TEST_COLS}",
        (test_id, class_id, title.strip(), src_key, master_key, page_count),
    ).fetchone()
    return row


@router.get("/api/classes/{class_id}/tests", response_model=list[TestOut])
def list_tests(class_id: UUID, conn=Depends(tx, scope="function")):
    _load_class(conn, class_id)
    return conn.execute(
        f"select {TEST_COLS} from tests where class_id = %s order by created_at desc", (class_id,)
    ).fetchall()


class TestPatch(BaseModel):
    given_on: date | None = None


@router.patch("/api/tests/{test_id}", response_model=TestOut)
def patch_test(test_id: UUID, body: TestPatch, teacher_id: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    """Set the date the test was given. Allowed at any status: it changes no grade."""
    test = _load_test(conn, test_id, for_update=True)
    if "given_on" in body.model_fields_set and body.given_on != test["given_on"]:
        conn.execute("update tests set given_on = %s where id = %s", (body.given_on, test_id))
        old = test["given_on"].isoformat() if test["given_on"] else None
        audit.log(conn, teacher_id, "test", test_id, "given_on", old, body.given_on.isoformat() if body.given_on else None)
    return _public(_load_test(conn, test_id))


@router.get("/api/tests/{test_id}", response_model=TestOut)
def get_test(test_id: UUID, conn=Depends(tx, scope="function")):
    return _public(_load_test(conn, test_id))


@router.get("/api/tests/{test_id}/pages/{n}.png")
def get_page_image(test_id: UUID, n: int, conn=Depends(tx, scope="function")):
    test = _load_test(conn, test_id)
    if n < 1 or n > (test["page_count"] or 0):
        raise HTTPException(status_code=404, detail="Page not found")
    with fitz.open(stream=get_store().get(test["master_pdf_file"]), filetype="pdf") as doc:
        png = doc[n - 1].get_pixmap(dpi=100).tobytes("png")
    return Response(content=png, media_type="image/png")


def _layout_out(conn: psycopg.Connection, test: dict) -> dict:
    sizes = _page_sizes(get_store().get(test["master_pdf_file"]))
    boxes: dict[UUID, list[dict]] = {}
    for b in conn.execute("select * from template_boxes where test_id = %s order by page, y0, x0", (test["id"],)):
        boxes.setdefault(b["question_id"], []).append(
            {"page": b["page"], "kind": b["box_type"], "rect": [b["x0"], b["y0"], b["x1"], b["y1"]],
             "choices": b["choice_count"]}
        )
    questions = [
        {"id": q["id"], "label": q["label"], "group_label": q["group_label"], "type": q["type"],
         "points": float(q["points"]), "boxes": boxes.get(q["id"], []),
         "comparable_question_id": q["comparable_question_id"]}
        for q in conn.execute("select * from questions where test_id = %s order by position", (test["id"],))
    ]
    pages = [
        {"page": i + 1, "width": w, "height": h, "safe_area": list(safe_area(w, h))}
        for i, (w, h) in enumerate(sizes)
    ]
    return {"status": test["status"], "pages": pages, "questions": questions}


@router.get("/api/tests/{test_id}/layout")
def get_layout(test_id: UUID, conn=Depends(tx, scope="function")):
    return _layout_out(conn, _load_test(conn, test_id))


def _intersects(a: list[float], b: list[float]) -> bool:
    """True if the areas overlap. Touching edges do not count."""
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]


def _check_layout(body: LayoutIn, sizes: list[tuple[float, float]]) -> None:
    def bad(msg: str):
        raise HTTPException(status_code=422, detail=msg)

    placed: dict[int, list[tuple[str, list[float]]]] = {}
    for q in body.questions:
        if not q.label.strip():
            bad("Each question needs a label")
        if not q.points > 0:
            bad(f"Question {q.label}: points must be more than 0")
        kinds = [b.kind for b in q.boxes]
        if q.type == "mc":
            if kinds != ["mc"]:
                bad(f"Question {q.label}: a multiple-choice question needs exactly 1 choice box")
        else:
            if kinds.count("final") != 1 or kinds.count("work") > 1 or kinds.count("mc") > 0:
                bad(f"Question {q.label}: needs exactly 1 final-answer box and at most 1 work box")
        for b in q.boxes:
            if b.page < 1 or b.page > len(sizes):
                bad(f"Question {q.label}: page {b.page} does not exist")
            if b.kind == "mc" and not 2 <= b.choices <= 10:
                bad(f"Question {q.label}: choices must be from 2 to 10")
            w, h = sizes[b.page - 1]
            try:
                validate_box(tuple(b.rect), w, h)  # type: ignore[arg-type]
            except BoxError as e:
                bad(f"Question {q.label}: {e}")
            for other_label, other in placed.get(b.page, []):
                if _intersects(b.rect, other):
                    bad(f"Question {q.label}: a box overlaps a box of question {other_label}")
            placed.setdefault(b.page, []).append((q.label, b.rect))


@router.put("/api/tests/{test_id}/layout")
def put_layout(test_id: UUID, body: LayoutIn, actor: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    # Lock first. A print job that already holds the lock commits "printed" before we read it.
    test = _load_test(conn, test_id, for_update=True)
    if test["status"] != "draft":
        raise HTTPException(status_code=409, detail=PRINTED_MSG)
    _check_layout(body, _page_sizes(get_store().get(test["master_pdf_file"])))
    have = {r["id"]: r for r in conn.execute(
        "select id, type, points, comparable_question_id from questions where test_id = %s", (test_id,))}
    ids = [q.id for q in body.questions if q.id is not None]
    if any(i not in have for i in ids):
        raise HTTPException(status_code=422, detail="A question id does not belong to this test")
    if len(set(ids)) != len(ids):
        raise HTTPException(status_code=422, detail="A question id is used twice")
    # Check everything before the first write.
    for q in body.questions:
        old = have.get(q.id) if q.id else None
        if old is None or float(old["points"]) == q.points:
            continue
        parts = conn.execute("select name from rubric_parts where question_id = %s", (q.id,)).fetchall()
        if not (len(parts) == 1 and parts[0]["name"] == "Answer"):
            raise HTTPException(
                status_code=422,
                detail="This question has rubric parts. Change their points on the key page first.",
            )
    # Questions that are not in the body are removed. Boxes and parts cascade.
    conn.execute("delete from questions where test_id = %s and not (id = any(%s))", (test_id, ids))
    for pos, q in enumerate(body.questions):
        if q.id is None:
            qid = conn.execute(
                "insert into questions (test_id, label, group_label, position, type, points) "
                "values (%s, %s, %s, %s, %s, %s) returning id",
                (test_id, q.label.strip(), q.group_label, pos, q.type, q.points),
            ).fetchone()["id"]
            # R4: one default rubric part with all the points and no skill.
            conn.execute(
                "insert into rubric_parts (question_id, name, points, position) values (%s, 'Answer', %s, 0)",
                (qid, q.points),
            )
        else:
            qid = q.id
            old = have[qid]
            if old["type"] != q.type:
                # A link must join questions of one type. Clear this question's link and all links to it.
                inbound = conn.execute(
                    "select id from questions where comparable_question_id = %s", (qid,)).fetchall()
                for r in inbound:
                    conn.execute("update questions set comparable_question_id = null where id = %s", (r["id"],))
                    audit.log(conn, actor, "question", r["id"], "comparable_question_id", str(qid), None)
                if old["comparable_question_id"] is not None:
                    conn.execute("update questions set comparable_question_id = null where id = %s", (qid,))
                    audit.log(conn, actor, "question", qid, "comparable_question_id",
                              str(old["comparable_question_id"]), None)
            conn.execute(
                "update questions set label = %s, group_label = %s, position = %s, type = %s, points = %s "
                "where id = %s",
                (q.label.strip(), q.group_label, pos, q.type, q.points, qid),
            )
            # Keep the parts. Only the default single part follows the points.
            parts = conn.execute("select id, name from rubric_parts where question_id = %s", (qid,)).fetchall()
            if len(parts) == 1 and parts[0]["name"] == "Answer":
                conn.execute("update rubric_parts set points = %s where id = %s", (q.points, parts[0]["id"]))
            conn.execute("delete from template_boxes where question_id = %s", (qid,))
        for b in q.boxes:
            conn.execute(
                "insert into template_boxes (test_id, page, box_type, x0, y0, x1, y1, question_id, choice_count) "
                "values (%s, %s, %s, %s, %s, %s, %s, %s, %s)",
                (test_id, b.page, b.kind, *b.rect, qid, b.choices),
            )
    return _layout_out(conn, test)


@router.post("/api/tests/{test_id}/print")
def print_test(
    test_id: UUID,
    body: PrintIn = Body(default_factory=PrintIn),
    teacher_id: UUID = Depends(current_teacher),
    conn=Depends(tx, scope="function"),
):
    test = _load_test(conn, test_id)
    if test["status"] != "draft":
        raise HTTPException(status_code=409, detail=PRINTED_MSG)
    # No database writes may come before jobs.run in this request: the job starts before this request commits.
    jobs.run(jobs.make_print_pdfs, str(test_id), str(teacher_id), body.extra_copies)
    return {"status": "printed" if jobs_done(test_id, teacher_id) else "printing"}


def jobs_done(test_id: UUID, teacher_id: UUID) -> bool:
    with teacher_tx(teacher_id) as c:
        row = c.execute("select status from tests where id = %s", (test_id,)).fetchone()
    return bool(row and row["status"] == "printed")


def _print_file(conn: psycopg.Connection, test_id: UUID, name: str) -> Response:
    test = _load_test(conn, test_id)
    key = f"tests/{test_id}/print/{name}.pdf"
    store = get_store()
    if test["status"] == "draft" or not store.exists(key):
        raise HTTPException(status_code=404, detail="Print file is not ready")
    return Response(content=store.get(key), media_type="application/pdf")


@router.get("/api/tests/{test_id}/print/class-set.pdf")
def get_class_set(test_id: UUID, conn=Depends(tx, scope="function")):
    return _print_file(conn, test_id, "class-set")


@router.get("/api/tests/{test_id}/print/key.pdf")
def get_key_pdf(test_id: UUID, conn=Depends(tx, scope="function")):
    return _print_file(conn, test_id, "key")


@router.post("/api/tests/{test_id}/new-version", response_model=TestOut)
def new_version(test_id: UUID, conn=Depends(tx, scope="function")):
    old = _load_test(conn, test_id)
    store = get_store()
    new_id = uuid4()
    src_key, master_key = f"tests/{new_id}/source.pdf", f"tests/{new_id}/master.pdf"
    store.put(src_key, store.get(old["source_pdf_file"]))
    store.put(master_key, store.get(old["master_pdf_file"]))
    row = conn.execute(
        "insert into tests (id, class_id, title, version, source_pdf_file, master_pdf_file, page_count) "
        f"values (%s, %s, %s, %s, %s, %s, %s) returning {TEST_COLS}",
        (new_id, old["class_id"], old["title"], old["version"] + 1, src_key, master_key, old["page_count"]),
    ).fetchone()
    for q in conn.execute("select * from questions where test_id = %s order by position", (test_id,)).fetchall():
        new_q = conn.execute(
            "insert into questions (test_id, label, group_label, position, type, points) "
            "values (%s, %s, %s, %s, %s, %s) returning id",
            (new_id, q["label"], q["group_label"], q["position"], q["type"], q["points"]),
        ).fetchone()["id"]
        conn.execute(
            "insert into rubric_parts (question_id, name, points, skill_id, position, kind) "
            "select %s, name, points, skill_id, position, kind from rubric_parts where question_id = %s",
            (new_q, q["id"]),
        )
        conn.execute(
            "insert into template_boxes (test_id, page, box_type, x0, y0, x1, y1, question_id, choice_count) "
            "select %s, page, box_type, x0, y0, x1, y1, %s, choice_count from template_boxes where question_id = %s",
            (new_id, new_q, q["id"]),
        )
    return row
