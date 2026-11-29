"""Every route must take the request transaction through the `Conn` alias (function scope)."""
from fastapi.routing import APIRoute

from gradeapp.api.app import create_app
from gradeapp.api.deps import tx


def _walk(dependant):
    for sub in dependant.dependencies:
        yield sub
        yield from _walk(sub)


def _api_routes(routes):
    for route in routes:
        if isinstance(route, APIRoute):
            yield route
        elif hasattr(route, "original_router"):  # an included router (newer FastAPI)
            yield from _api_routes(route.original_router.routes)
        elif hasattr(route, "routes"):
            yield from _api_routes(route.routes)


def test_every_tx_dependency_is_function_scoped():
    seen = 0
    bad = []
    for route in _api_routes(create_app().routes):
        for dep in _walk(route.dependant):
            if dep.call is tx:
                seen += 1
                if dep.scope != "function":
                    bad.append(f"{sorted(route.methods)} {route.path}")
    assert seen > 50, "no route uses tx: the check found nothing"
    assert bad == [], f"use the Conn type, not Depends(tx): {bad}"
