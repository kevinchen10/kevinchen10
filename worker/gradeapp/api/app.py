"""FastAPI app. Run: uvicorn gradeapp.api.app:create_app --factory"""
from __future__ import annotations

from fastapi import FastAPI

from ..config import get_settings
from . import routes_auth, routes_batches, routes_classes, routes_dashboard, routes_export, routes_gate, routes_key, routes_review, routes_rules, routes_today, routes_tests

ROUTERS = [routes_auth.router, routes_classes.router, routes_tests.router, routes_batches.router, routes_key.router, routes_rules.router, routes_review.router, routes_export.router, routes_gate.router, routes_dashboard.router, routes_today.router]  # add new routers here


def create_app() -> FastAPI:
    get_settings()  # stop at start if the settings are not valid
    app = FastAPI(title="Grade app")
    for router in ROUTERS:
        app.include_router(router)
    return app
