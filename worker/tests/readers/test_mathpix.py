import base64
import json

import httpx

from gradeapp.readers.mathpix import MathpixReader

PNG = b"\x89PNG-fake-bytes"


def reader(handler):
    return MathpixReader("id1", "key1", httpx.Client(transport=httpx.MockTransport(handler)), sleep=lambda s: None)


def test_request_has_image_and_no_identity():
    seen = []

    def handler(req):
        seen.append(req)
        return httpx.Response(200, json={"latex_styled": r"\frac{1}{2}"})

    res = reader(handler).read_math(PNG)
    assert res.value == r"\frac{1}{2}"
    req = seen[0]
    assert str(req.url) == "https://api.mathpix.com/v3/text"
    assert req.headers["app_id"] == "id1" and req.headers["app_key"] == "key1"
    body = json.loads(req.content)
    assert body == {"src": "data:image/png;base64," + base64.b64encode(PNG).decode(), "formats": ["latex_styled"]}


def test_error_response_is_no_result():
    r = reader(lambda req: httpx.Response(200, json={"error": "image_not_found"}))
    assert r.read_math(PNG).value is None


def test_not_json_is_no_result():
    assert reader(lambda req: httpx.Response(200, text="oops")).read_math(PNG).value is None


def test_retries_twice_then_no_result():
    calls = []

    def handler(req):
        calls.append(1)
        raise httpx.ConnectError("down")

    res = reader(handler).read_math(PNG)
    assert res.value is None and len(calls) == 3


def test_retry_then_success():
    codes = iter([503, 200])

    def handler(req):
        c = next(codes)
        return httpx.Response(c, json={"latex_styled": "x"} if c == 200 else {})

    assert reader(handler).read_math(PNG).value == "x"
