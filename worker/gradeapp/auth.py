"""Password hashing, session tokens and student codes."""
from __future__ import annotations

import secrets
import time
from uuid import UUID

import jwt
from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError

from .config import get_settings

SESSION_DAYS = 7
SESSION_SECONDS = SESSION_DAYS * 24 * 3600
COOKIE_NAME = "ga_session"
CODE_ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ"  # Crockford base32

_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerificationError, InvalidHashError):
        return False


def make_token(teacher_id: UUID) -> str:
    now = int(time.time())
    payload = {"sub": str(teacher_id), "iat": now, "exp": now + SESSION_SECONDS}
    return jwt.encode(payload, get_settings().jwt_secret, algorithm="HS256")


def read_token(token: str) -> UUID | None:
    """Return the teacher id, or None if the token is bad or has expired."""
    try:
        payload = jwt.decode(
            token, get_settings().jwt_secret, algorithms=["HS256"], options={"require": ["exp", "sub"]}
        )
        return UUID(payload["sub"])
    except (jwt.PyJWTError, ValueError):
        return None


def new_student_code() -> str:
    """A random 8-character code. It carries no student data."""
    return "".join(secrets.choice(CODE_ALPHABET) for _ in range(8))
