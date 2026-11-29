"""Sign-up, sign-in, account settings."""
from __future__ import annotations

from uuid import UUID

import psycopg
from fastapi import APIRouter, Depends, HTTPException, Response

from ..auth import COOKIE_NAME, SESSION_SECONDS, hash_password, make_token, verify_password
from ..config import get_settings
from ..db.conn import admin_tx
from .deps import current_teacher, tx
from .schemas import LoginIn, MeOut, SettingsIn, SignupIn, SystemOut

router = APIRouter()


def _set_cookie(response: Response, teacher_id: UUID) -> None:
    response.set_cookie(
        COOKIE_NAME, make_token(teacher_id), max_age=SESSION_SECONDS,
        httponly=True, samesite="lax", path="/",
    )


@router.post("/api/auth/signup", response_model=MeOut)
def signup(body: SignupIn, response: Response):
    email = body.email.strip().lower()
    try:
        with admin_tx() as c:
            row = c.execute(
                "insert into teachers (email, password_hash, display_name) values (%s, %s, %s) "
                "returning id, email, display_name, scan_retention_days",
                (email, hash_password(body.password), body.display_name.strip()),
            ).fetchone()
    except psycopg.errors.UniqueViolation:
        raise HTTPException(status_code=409, detail="That email is already in use")
    _set_cookie(response, row["id"])
    return row


@router.post("/api/auth/login", response_model=MeOut)
def login(body: LoginIn, response: Response):
    with admin_tx() as c:
        row = c.execute(
            "select id, email, display_name, scan_retention_days, password_hash "
            "from teachers where email = %s",
            (body.email.strip().lower(),),
        ).fetchone()
    if row is None or not verify_password(row["password_hash"], body.password):
        raise HTTPException(status_code=401, detail="Email or password is wrong")
    _set_cookie(response, row["id"])
    return row


@router.post("/api/auth/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE_NAME, path="/")
    return {"ok": True}


@router.get("/api/auth/me", response_model=MeOut)
def me(teacher: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    row = conn.execute(
        "select id, email, display_name, scan_retention_days from teachers where id = %s", (teacher,)
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=401, detail="Sign in first")
    return row


@router.patch("/api/settings", response_model=MeOut)
def patch_settings(body: SettingsIn, teacher: UUID = Depends(current_teacher), conn=Depends(tx, scope="function")):
    row = conn.execute(
        "update teachers set scan_retention_days = %s where id = %s "
        "returning id, email, display_name, scan_retention_days",
        (body.scan_retention_days, teacher),
    ).fetchone()
    if row is None:
        raise HTTPException(status_code=401, detail="Sign in first")
    return row


@router.get("/api/system", response_model=SystemOut)
def system():
    """Open to all: the banner shows on the sign-in page too."""
    return {"reader_mode": get_settings().reader_mode}
