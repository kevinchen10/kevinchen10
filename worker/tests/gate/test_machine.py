import uuid
from dataclasses import replace

import pytest

from gradeapp.config import get_settings
from gradeapp.db.conn import teacher_tx
from gradeapp.gate import repo
from gradeapp.gate.machine import (
    GateConfig, GateState, Signals, can_auto, is_spot_check, record,
)

CFG = GateConfig()


def feed(st, flags, spot=False, cfg=CFG):
    for f in flags:
        st = record(st, f, spot, cfg)
    return st


def auto_state(history=()):
    return GateState("auto", 50, 50, tuple(history), None)


def test_49_agreed_still_review():
    st = feed(GateState.initial(), [True] * 49)
    assert (st.state, st.decisions, st.agreements) == ("review", 49, 49)


def test_50_agreed_goes_auto():
    assert feed(GateState.initial(), [True] * 50).state == "auto"


def test_low_agreement_stays_review():
    st = feed(GateState.initial(), [True] * 47 + [False] * 3)
    assert st.state == "review" and st.decisions == 50


def test_auto_one_disagreement_stays_auto():
    st = feed(auto_state(), [True] * 10 + [False] + [True] * 9, spot=True)
    assert st.state == "auto" and len(st.spot_history) == 20


def test_auto_two_disagreements_demotes():
    st = feed(auto_state(), [True] * 5 + [False, False], spot=True)
    assert st == GateState("demoted", 0, 0, (), "2 of the last 20 spot checks disagreed")


def test_demote_reason_follows_config():
    cfg = GateConfig(demote_window=5, demote_disagreements=3)
    st = feed(auto_state(), [False] * 3, spot=True, cfg=cfg)
    assert st.demoted_reason == "3 of the last 5 spot checks disagreed"


def test_old_disagreement_leaves_window():
    st = feed(auto_state(), [False] + [True] * 20 + [False], spot=True)
    assert st.state == "auto" and st.spot_history.count(False) == 1


def test_demoted_promotes_again_and_clears_reason():
    st = feed(auto_state(), [False, False], spot=True)
    assert st.state == "demoted"
    st = feed(st, [True] * 49)
    assert st.state == "demoted"
    st = record(st, True, False, CFG)
    assert st.state == "auto" and st.demoted_reason is None and st.spot_history == ()


def test_non_spot_in_auto_changes_nothing():
    st = auto_state((True, False))
    assert record(st, False, False, CFG) == st


def test_spot_flag_ignored_in_review_and_demoted():
    st = record(GateState.initial(), True, True, CFG)
    assert (st.decisions, st.agreements) == (1, 1)
    d = GateState("demoted", 0, 0, (), "x")
    assert record(d, True, True, CFG).decisions == 1


def test_can_auto():
    ok = Signals(True, True, True)
    assert can_auto(auto_state(), ok)
    assert not can_auto(GateState.initial(), ok)
    for i in range(3):
        flags = [True] * 3
        flags[i] = False
        assert not can_auto(auto_state(), Signals(*flags))


def test_spot_rate():
    # Fixed ids, so the count is the same on every run. (It is 1037 for this range.)
    n = sum(is_spot_check(str(uuid.UUID(int=i)), CFG) for i in range(10_000))
    assert 900 <= n <= 1100
    a = str(uuid.UUID(int=7))
    assert is_spot_check(a, CFG) == is_spot_check(a, CFG)


def test_spot_check_fixed_vector():
    # sha256 of the id text, as a number, modulo the spot rate. Ids 0 to 5 give 6, 2, 2, 2, 8, 0.
    got = [is_spot_check(str(uuid.UUID(int=i)), CFG) for i in range(6)]
    assert got == [False, False, False, False, False, True]


def test_from_settings(settings):
    assert GateConfig.from_settings(settings) == GateConfig()


# repo tests

def test_unknown_kind(teacher_a):
    with teacher_tx(teacher_a) as c:
        for fn in (repo.get_state, repo.lock_state):
            with pytest.raises(ValueError):
                fn(c, "nope")
        with pytest.raises(ValueError):
            repo.save_state(c, "nope", GateState.initial())


def test_roundtrip(teacher_a):
    st = GateState("auto", 52, 51, (True, False, True), None)
    with teacher_tx(teacher_a) as c:
        assert repo.get_state(c, "mc_letter") == GateState.initial()
        repo.save_state(c, "mc_letter", st)
    with teacher_tx(teacher_a) as c:
        assert repo.get_state(c, "mc_letter") == st
        d = GateState("demoted", 0, 0, (), "2 of the last 20 spot checks disagreed")
        repo.save_state(c, "mc_letter", d)
    with teacher_tx(teacher_a) as c:
        assert repo.get_state(c, "mc_letter") == d
        states = dict(repo.list_states(c))
    assert states["mc_letter"] == d
    assert states["partial_credit"] == GateState.initial()
    assert list(states) == list(repo.KINDS)


def test_rls_isolation(teacher_a, teacher_b):
    st = GateState("auto", 60, 60, (), None)
    with teacher_tx(teacher_a) as c:
        repo.save_state(c, "partial_credit", st)
    with teacher_tx(teacher_b) as c:
        assert repo.get_state(c, "partial_credit") == GateState.initial()
        assert c.execute("select count(*) n from gate_state").fetchone()["n"] == 0


def test_lock_state_twice_consistent(teacher_a):
    with teacher_tx(teacher_a) as c:
        s1 = repo.lock_state(c, "computational_correct")
        assert s1 == GateState.initial()
        repo.save_state(c, "computational_correct", record(s1, True, False, CFG))
        s2 = repo.lock_state(c, "computational_correct")
        assert (s2.decisions, s2.agreements) == (1, 1)
        repo.save_state(c, "computational_correct", record(s2, False, False, CFG))
    with teacher_tx(teacher_a) as c:
        s3 = repo.get_state(c, "computational_correct")
    assert (s3.decisions, s3.agreements) == (2, 1)
