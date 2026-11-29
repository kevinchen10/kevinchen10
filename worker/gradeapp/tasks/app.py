"""Celery app. Jobs live in gradeapp.tasks.jobs."""
from __future__ import annotations

from celery import Celery

from ..config import get_settings

celery = Celery(
    "gradeapp",
    broker=get_settings().redis_url,
    include=["gradeapp.tasks.jobs"],
)
celery.conf.task_serializer = "json"
celery.conf.accept_content = ["json"]
