"""A write is committed before the response goes out, so a client that reads right after sees it."""
from fastapi.testclient import TestClient

from gradeapp.api.app import create_app
from gradeapp.db.conn import admin_tx


def test_post_is_committed_before_the_response_starts(make_client):
    seen: list[bool] = []
    signed_in = make_client("order")
    app = create_app()

    async def watching(scope, receive, send):
        async def send_hook(message):
            if message["type"] == "http.response.start" and scope["path"] == "/api/classes" and scope["method"] == "POST":
                with admin_tx() as c:  # a separate connection: it sees only committed rows
                    seen.append(c.execute("select 1 from classes where name = 'Commit order'").fetchone() is not None)
            await send(message)

        await app(scope, receive, send_hook)

    client = TestClient(watching)
    client.cookies.update(signed_in.cookies)
    r = client.post("/api/classes", json={"name": "Commit order", "subject": "Math"})
    assert r.status_code == 200, r.text
    assert seen == [True]
