"""Settings read from environment variables."""
from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from typing import Literal, Mapping


class ConfigError(Exception):
    """The settings are not valid."""


DEV_JWT_SECRET = "dev-secret-change-me"


@dataclass(frozen=True)
class Settings:
    admin_database_url: str
    app_database_url: str
    redis_url: str
    data_dir: Path
    jwt_secret: str
    reader_mode: Literal["fake", "real"]
    mathpix_app_id: str | None
    mathpix_app_key: str | None
    anthropic_api_key: str | None
    claude_model: str
    batch_api_min_requests: int
    tasks_eager: bool
    fake_error_rate: float
    gate_min_decisions: int = 50
    gate_min_agreement: float = 0.95
    gate_spot_rate: int = 10
    gate_demote_window: int = 20
    gate_demote_disagreements: int = 2
    evidence_min_items: int = 3


def _flag(value: str) -> bool:
    return value.strip().lower() in ("1", "true", "yes", "on")


def load_settings(env: Mapping[str, str]) -> Settings:
    mode = env.get("READER_MODE", "fake")
    if mode not in ("fake", "real"):
        raise ConfigError(f"READER_MODE must be 'fake' or 'real', not '{mode}'.")
    s = Settings(
        admin_database_url=env.get(
            "ADMIN_DATABASE_URL", "postgresql://gradeapp:gradeapp@localhost:5432/gradeapp"
        ),
        app_database_url=env.get(
            "APP_DATABASE_URL", "postgresql://gradeapp_app:gradeapp_app@localhost:5432/gradeapp"
        ),
        redis_url=env.get("REDIS_URL", "redis://localhost:6379/0"),
        data_dir=Path(env.get("DATA_DIR", "./data")),
        jwt_secret=env.get("JWT_SECRET", DEV_JWT_SECRET),
        reader_mode=mode,  # type: ignore[arg-type]
        mathpix_app_id=env.get("MATHPIX_APP_ID") or None,
        mathpix_app_key=env.get("MATHPIX_APP_KEY") or None,
        anthropic_api_key=env.get("ANTHROPIC_API_KEY") or None,
        claude_model=env.get("CLAUDE_MODEL", "claude-sonnet-5-5"),
        batch_api_min_requests=int(env.get("BATCH_API_MIN_REQUESTS", "200")),
        tasks_eager=_flag(env.get("TASKS_EAGER", "false")),
        fake_error_rate=float(env.get("FAKE_ERROR_RATE", "0.08")),
        evidence_min_items=int(env.get("EVIDENCE_MIN_ITEMS", "3")),
    )
    if s.evidence_min_items < 1:
        raise ConfigError("EVIDENCE_MIN_ITEMS must be 1 or more.")
    if mode == "real":
        missing = [
            name
            for name, value in (
                ("MATHPIX_APP_ID", s.mathpix_app_id),
                ("MATHPIX_APP_KEY", s.mathpix_app_key),
                ("ANTHROPIC_API_KEY", s.anthropic_api_key),
            )
            if not value
        ]
        if missing:
            raise ConfigError(f"READER_MODE=real needs {', '.join(missing)}. Set them and start again.")
        if s.jwt_secret == DEV_JWT_SECRET:
            raise ConfigError("READER_MODE=real needs your own JWT_SECRET. Set a long random value and start again.")
    return s


@lru_cache
def get_settings() -> Settings:
    return load_settings(os.environ)
