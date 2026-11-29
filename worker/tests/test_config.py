import pytest

from gradeapp.config import ConfigError, load_settings


def test_defaults_are_fake_mode():
    s = load_settings({})
    assert s.reader_mode == "fake"
    assert s.claude_model == "claude-sonnet-5-5"
    assert s.gate_min_decisions == 50


def test_real_mode_needs_keys():
    with pytest.raises(ConfigError, match="MATHPIX_APP_ID"):
        load_settings({"READER_MODE": "real", "ANTHROPIC_API_KEY": "k", "MATHPIX_APP_KEY": "k"})
    s = load_settings(
        {"READER_MODE": "real", "ANTHROPIC_API_KEY": "k", "MATHPIX_APP_KEY": "k", "MATHPIX_APP_ID": "i",
         "JWT_SECRET": "s"}
    )
    assert s.reader_mode == "real"


def test_bad_reader_mode():
    with pytest.raises(ConfigError):
        load_settings({"READER_MODE": "maybe"})


def test_real_mode_names_every_missing_variable():
    with pytest.raises(ConfigError) as e:
        load_settings({"READER_MODE": "real"})
    for name in ("MATHPIX_APP_ID", "MATHPIX_APP_KEY", "ANTHROPIC_API_KEY"):
        assert name in str(e.value)


def test_evidence_min_items_default_and_bound():
    assert load_settings({}).evidence_min_items == 3
    assert load_settings({"EVIDENCE_MIN_ITEMS": "1"}).evidence_min_items == 1
    with pytest.raises(ConfigError, match="EVIDENCE_MIN_ITEMS"):
        load_settings({"EVIDENCE_MIN_ITEMS": "0"})


def test_real_mode_refuses_the_default_jwt_secret():
    keys = {"READER_MODE": "real", "ANTHROPIC_API_KEY": "k", "MATHPIX_APP_KEY": "k", "MATHPIX_APP_ID": "i"}
    with pytest.raises(ConfigError, match="JWT_SECRET"):
        load_settings(keys)
    with pytest.raises(ConfigError, match="JWT_SECRET"):
        load_settings({**keys, "JWT_SECRET": "dev-secret-change-me"})
    assert load_settings({**keys, "JWT_SECRET": "a-long-random-value"}).jwt_secret == "a-long-random-value"
    assert load_settings({}).jwt_secret == "dev-secret-change-me"  # fake mode keeps the dev default
