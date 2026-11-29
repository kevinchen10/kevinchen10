"""Request dependencies."""
from __future__ import annotations

from typing import Annotated, Iterator
from uuid import UUID

import psycopg
from fastapi import Depends, HTTPException, Request

from ..auth import COOKIE_NAME, read_token
from ..db.conn import teacher_tx


def current_teacher(request: Request) -> UUID:
    token = request.cookies.get(COOKIE_NAME)
    teacher_id = read_token(token) if token else None
    if teacher_id is None:
        raise HTTPException(status_code=401, detail="Sign in first")
    return teacher_id


def tx(request: Request) -> Iterator[psycopg.Connection]:
    """One row-level-security transaction for the request."""
    with teacher_tx(current_teacher(request)) as conn:
        yield conn


# Use this type in every route. The commit must happen before the response is sent
# (scope="function"). A plain Depends(tx) would commit after it.
Conn = Annotated[psycopg.Connection, Depends(tx, scope="function")]
