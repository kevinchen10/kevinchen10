"""Message Batches for partial-credit grading. Half price, results come later."""

from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Any

from gradeapp.readers.base import PartSpec, RunResult
from gradeapp.readers.claude import no_result, parse_json_message, run_result_from

log = logging.getLogger(__name__)


@dataclass
class BatchRequest:
    custom_id: str
    params: dict[str, Any]  # from claude.grade_params
    parts: list[PartSpec]


def submit_partial_batch(client: Any, requests: list[BatchRequest]) -> str:
    batch = client.messages.batches.create(
        requests=[{"custom_id": r.custom_id, "params": r.params} for r in requests]
    )
    return batch.id


def is_done(client: Any, batch_id: str) -> bool:
    return client.messages.batches.retrieve(batch_id).processing_status == "ended"


def collect(client: Any, batch_id: str, requests: list[BatchRequest]) -> dict[str, RunResult]:
    """Read the results of an ended batch. Key by custom_id. Bad or missing results give "no result"."""
    parts = {r.custom_id: r.parts for r in requests}
    out: dict[str, RunResult] = {cid: no_result() for cid in parts}
    for item in client.messages.batches.results(batch_id):
        cid = item.custom_id
        if cid not in parts or item.result.type != "succeeded":
            continue
        data, _raw = parse_json_message(item.result.message)
        out[cid] = run_result_from(data, parts[cid])
    return out
