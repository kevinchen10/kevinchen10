"""Celery app. Jobs live in gradeapp.tasks.jobs."""
from __future__ import annotations

from celery import Celery
from celery.schedules import crontab

from ..config import get_settings

celery = Celery(
    "gradeapp",
    broker=get_settings().redis_url,
    include=["gradeapp.tasks.jobs"],
)
celery.conf.task_serializer = "json"
celery.conf.accept_content = ["json"]
# Beat runs this (make dev starts the worker with -B). Old scans are deleted once a day.
celery.conf.beat_schedule = {
    "delete-old-scans": {"task": "gradeapp.delete_old_scans", "schedule": crontab(hour=3, minute=17)},
}
