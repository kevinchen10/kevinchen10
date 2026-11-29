"""The trust gate: one entry for each kind of decision."""
from __future__ import annotations

from dataclasses import asdict

from fastapi import APIRouter, Depends

from ..config import get_settings
from ..gate import repo
from ..gate.machine import GateConfig
from .deps import current_teacher, tx

router = APIRouter()


@router.get("/api/gate", dependencies=[Depends(current_teacher)])
def get_gate(conn=Depends(tx, scope="function")):
    thresholds = asdict(GateConfig.from_settings(get_settings()))
    return [
        {
            "decision_kind": kind,
            "state": st.state,
            "decisions": st.decisions,
            "agreements": st.agreements,
            "agreement_rate": st.agreements / st.decisions if st.decisions else None,
            "spot_checks": len(st.spot_history),
            "spot_disagreements": sum(1 for x in st.spot_history if x is False),
            "demoted_reason": st.demoted_reason,
            "thresholds": thresholds,
        }
        for kind, st in repo.list_states(conn)
    ]
