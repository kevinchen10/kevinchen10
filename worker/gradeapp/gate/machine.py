"""Gate state machine. Pure code: no database, no settings import."""
from __future__ import annotations

import hashlib
from dataclasses import dataclass, replace
from typing import TYPE_CHECKING, Literal

if TYPE_CHECKING:
    from ..config import Settings


@dataclass(frozen=True)
class GateConfig:
    min_decisions: int = 50
    min_agreement: float = 0.95
    spot_rate: int = 10
    demote_window: int = 20
    demote_disagreements: int = 2

    @classmethod
    def from_settings(cls, s: "Settings") -> "GateConfig":
        return cls(
            min_decisions=s.gate_min_decisions,
            min_agreement=s.gate_min_agreement,
            spot_rate=s.gate_spot_rate,
            demote_window=s.gate_demote_window,
            demote_disagreements=s.gate_demote_disagreements,
        )


@dataclass(frozen=True)
class GateState:
    state: Literal["review", "auto", "demoted"]
    decisions: int
    agreements: int
    spot_history: tuple[bool, ...]
    demoted_reason: str | None

    @classmethod
    def initial(cls) -> "GateState":
        return cls("review", 0, 0, (), None)


@dataclass(frozen=True)
class Signals:
    readers_agree: bool
    runs_agree: bool
    rule_covered: bool


def is_spot_check(answer_id: str, cfg: GateConfig) -> bool:
    """Seeded choice: the same answer id always gives the same result."""
    digest = hashlib.sha256(answer_id.encode()).hexdigest()
    return int(digest, 16) % cfg.spot_rate == 0


def can_auto(st: GateState, sig: Signals) -> bool:
    return st.state == "auto" and sig.readers_agree and sig.runs_agree and sig.rule_covered


def record(st: GateState, agreed: bool, spot_check: bool, cfg: GateConfig) -> GateState:
    """Return the new state after one teacher decision."""
    if st.state == "auto":
        if not spot_check:
            return st
        history = (*st.spot_history, agreed)[-cfg.demote_window :]
        misses = history.count(False)
        if misses >= cfg.demote_disagreements:
            return GateState(
                "demoted",
                0,
                0,
                (),
                f"{cfg.demote_disagreements} of the last {cfg.demote_window} "
                "spot checks disagreed",
            )
        return replace(st, spot_history=history)

    decisions = st.decisions + 1
    agreements = st.agreements + (1 if agreed else 0)
    if decisions >= cfg.min_decisions and agreements / decisions >= cfg.min_agreement:
        return GateState("auto", decisions, agreements, (), None)
    return replace(st, decisions=decisions, agreements=agreements)
