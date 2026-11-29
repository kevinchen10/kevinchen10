"""Request and response models."""
from __future__ import annotations

from datetime import datetime
from decimal import Decimal
from uuid import UUID

from pydantic import BaseModel, Field


class SignupIn(BaseModel):
    email: str = Field(min_length=3, max_length=254, pattern=r"^[^@\s]+@[^@\s]+$")
    password: str = Field(min_length=8, max_length=200)
    display_name: str = Field(default="", max_length=200)


class LoginIn(BaseModel):
    email: str
    password: str


class MeOut(BaseModel):
    id: UUID
    email: str
    display_name: str
    scan_retention_days: int


class SettingsIn(BaseModel):
    scan_retention_days: int = Field(ge=0, le=3650)


class SystemOut(BaseModel):
    reader_mode: str


class ClassIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    subject: str = Field(min_length=1, max_length=200)


class ClassPatch(BaseModel):
    meets_target_pct: Decimal | None = Field(default=None, ge=0, le=100)
    developing_band_pct: Decimal | None = Field(default=None, ge=0, le=50)


class ClassOut(BaseModel):
    id: UUID
    name: str
    subject: str
    meets_target_pct: Decimal | None
    developing_band_pct: Decimal | None
    created_at: datetime


class RosterOut(BaseModel):
    student_code: str
    name: str
    external_id: str | None


class RosterImportOut(BaseModel):
    added: int


class SkillIn(BaseModel):
    name: str = Field(min_length=1, max_length=200)


class SkillOut(BaseModel):
    id: UUID
    name: str
