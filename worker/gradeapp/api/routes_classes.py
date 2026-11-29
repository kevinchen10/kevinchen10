"""Classes, roster import and skills."""
from __future__ import annotations

import csv
import io
from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, File, HTTPException, UploadFile

from ..auth import new_student_code
from .deps import tx
from .schemas import (ClassIn, ClassOut, ClassPatch, RosterImportOut, RosterOut, SkillIn, SkillOut)

router = APIRouter()

CLASS_COLS = "id, name, subject, meets_target_pct, developing_band_pct, created_at"


def _load_class(conn: psycopg.Connection, class_id: UUID) -> dict:
    """Load a class through row-level security. 404 if it is not this teacher's."""
    row = conn.execute(f"select {CLASS_COLS} from classes where id = %s", (class_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail="Class not found")
    return row


@router.get("/api/classes", response_model=list[ClassOut])
def list_classes(conn=Depends(tx, scope="function")):
    return conn.execute(f"select {CLASS_COLS} from classes order by created_at, name").fetchall()


@router.post("/api/classes", response_model=ClassOut)
def create_class(body: ClassIn, conn=Depends(tx, scope="function")):
    return conn.execute(
        f"insert into classes (name, subject) values (%s, %s) returning {CLASS_COLS}",
        (body.name.strip(), body.subject.strip()),
    ).fetchone()


@router.get("/api/classes/{class_id}", response_model=ClassOut)
def get_class(class_id: UUID, conn=Depends(tx, scope="function")):
    return _load_class(conn, class_id)


@router.patch("/api/classes/{class_id}", response_model=ClassOut)
def patch_class(class_id: UUID, body: ClassPatch, conn=Depends(tx, scope="function")):
    _load_class(conn, class_id)
    # Change only the fields in the request. An explicit null clears the field.
    sent = [f for f in ("meets_target_pct", "developing_band_pct") if f in body.model_fields_set]
    if not sent:
        return _load_class(conn, class_id)
    sets = ", ".join(f"{f} = %s" for f in sent)
    return conn.execute(
        f"update classes set {sets} where id = %s returning {CLASS_COLS}",
        (*[getattr(body, f) for f in sent], class_id),
    ).fetchone()


def _parse_roster(raw: bytes) -> list[tuple[str, str | None]]:
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        raise HTTPException(status_code=400, detail="CSV must be UTF-8 text")
    reader = csv.reader(io.StringIO(text))
    header = None
    rows: list[tuple[str, str | None]] = []
    for cells in reader:
        cells = [c.strip() for c in cells]
        if not any(cells):
            continue  # blank line
        if header is None:
            header = [c.lower() for c in cells]
            if "name" not in header:
                raise HTTPException(status_code=400, detail="CSV needs a 'name' column")
            name_i = header.index("name")
            ext_i = header.index("external_id") if "external_id" in header else None
            continue
        name = cells[name_i] if name_i < len(cells) else ""
        if not name:
            continue
        ext = cells[ext_i] if ext_i is not None and ext_i < len(cells) else ""
        rows.append((name, ext or None))
    if header is None:
        raise HTTPException(status_code=400, detail="CSV needs a 'name' column")
    return rows


@router.post("/api/classes/{class_id}/roster", response_model=RosterImportOut)
def import_roster(class_id: UUID, file: UploadFile = File(...), conn=Depends(tx, scope="function")):
    _load_class(conn, class_id)
    rows = _parse_roster(file.file.read())
    # Students already in the class, counted by (name, external_id).
    # A repeated pair in one file is a new student, unless the class already has enough of them.
    existing: dict[tuple[str, str | None], int] = {}
    for r in conn.execute("select name, external_id from roster where class_id = %s", (class_id,)):
        key = (r["name"], r["external_id"])
        existing[key] = existing.get(key, 0) + 1
    added = 0
    for name, ext in rows:
        key = (name, ext)
        if existing.get(key, 0) > 0:
            existing[key] -= 1
            continue
        for _ in range(10):  # a code clash is very rare; retry with a new code
            try:
                with conn.transaction():
                    conn.execute(
                        "insert into roster (class_id, student_code, name, external_id) "
                        "values (%s, %s, %s, %s)",
                        (class_id, new_student_code(), name, ext),
                    )
                break
            except psycopg.errors.UniqueViolation:
                continue
        else:
            raise HTTPException(status_code=500, detail="Could not make a student code")
        added += 1
    return {"added": added}


@router.get("/api/classes/{class_id}/roster", response_model=list[RosterOut])
def get_roster(class_id: UUID, conn=Depends(tx, scope="function")):
    _load_class(conn, class_id)
    return conn.execute(
        "select student_code, name, external_id from roster where class_id = %s order by name, external_id",
        (class_id,),
    ).fetchall()


@router.get("/api/skills", response_model=list[SkillOut])
def list_skills(conn=Depends(tx, scope="function")):
    return conn.execute("select id, name from skills order by name").fetchall()


@router.post("/api/skills", response_model=SkillOut)
def create_skill(body: SkillIn, conn=Depends(tx, scope="function")):
    try:
        with conn.transaction():
            return conn.execute(
                "insert into skills (name) values (%s) returning id, name", (body.name.strip(),)
            ).fetchone()
    except psycopg.errors.UniqueViolation:
        raise HTTPException(status_code=409, detail="That skill already exists")
