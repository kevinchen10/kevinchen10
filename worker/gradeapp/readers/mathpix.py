"""Mathpix reader: image bytes in, LaTeX out. Nothing else is sent."""

from __future__ import annotations

import base64
import time
from typing import Callable

import httpx

from gradeapp.readers.base import ReaderResult

URL = "https://api.mathpix.com/v3/text"
RETRIES = 2


class MathpixReader:
    name = "mathpix"

    def __init__(
        self,
        app_id: str,
        app_key: str,
        client: httpx.Client | None = None,
        sleep: Callable[[float], None] = time.sleep,
    ):
        self.app_id = app_id
        self.app_key = app_key
        self.client = client or httpx.Client(timeout=30.0)
        self.sleep = sleep

    def _post(self, body: dict) -> httpx.Response | None:
        headers = {"app_id": self.app_id, "app_key": self.app_key}
        for attempt in range(RETRIES + 1):
            if attempt:
                self.sleep(2 ** (attempt - 1))
            try:
                resp = self.client.post(URL, json=body, headers=headers)
            except httpx.TransportError:
                continue
            if resp.status_code == 429 or resp.status_code >= 500:
                continue
            return resp
        return None

    def read_math(self, crop_png: bytes) -> ReaderResult:
        src = "data:image/png;base64," + base64.standard_b64encode(crop_png).decode("ascii")
        resp = self._post({"src": src, "formats": ["latex_styled"]})
        if resp is None:
            return ReaderResult(None, {"engine": self.name, "error": "no response"})
        try:
            data = resp.json()
        except ValueError:
            return ReaderResult(None, {"engine": self.name, "status": resp.status_code, "text": resp.text[:500]})
        if not isinstance(data, dict):
            return ReaderResult(None, {"engine": self.name, "raw": data})
        latex = data.get("latex_styled")
        ok = resp.status_code == 200 and not data.get("error") and isinstance(latex, str) and latex.strip()
        return ReaderResult(latex.strip() if ok else None, {"engine": self.name, **data})
