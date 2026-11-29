import pytest
from psycopg.errors import InsufficientPrivilege

from gradeapp.db.conn import teacher_tx
from gradeapp.rules import repo
from gradeapp.rules.resolve import resolve_all

FT = {"enabled": True}


def test_create_list_update(teacher_a):
    with teacher_tx(teacher_a) as c:
        r = repo.create_rule(c, "teacher", None, "follow_through", fields=FT,
                             source_example={"q": "Q1"})
        t = repo.create_rule(c, "test", "t1", "text", text="Sign slip: 1 of 2.")
        assert r.fields == FT and r.scope_ref is None and r.active
        assert [x.id for x in repo.list_rules(c)] == [r.id, t.id]
        u = repo.update_rule(c, r.id, fields={"enabled": False}, active=False)
        assert u.fields == FT | {"enabled": False} and not u.active
        assert repo.update_rule(c, t.id, text="New").text == "New"
        rules = repo.list_rules(c)
    assert resolve_all(rules, "q", "t1", "S").text_rules == ["New"]


def test_bad_fields_raise_value_error(teacher_a):
    with teacher_tx(teacher_a) as c:
        with pytest.raises(ValueError):
            repo.create_rule(c, "teacher", None, "rounding", fields={"mode": "bad"})
        with pytest.raises(ValueError):
            repo.create_rule(c, "teacher", None, "nope", fields={})
        with pytest.raises(ValueError):
            repo.create_rule(c, "teacher", None, "units")
        with pytest.raises(ValueError):  # structured kind with text only
            repo.create_rule(c, "teacher", None, "units", text="no")
        ok = repo.create_rule(c, "teacher", None, "follow_through", fields=FT)
        with pytest.raises(ValueError):
            repo.update_rule(c, ok.id, fields={"enabled": "maybe"})
        with pytest.raises(ValueError):
            repo.update_rule(c, ok.id, kind="units")


def test_rules_are_private_to_teacher(teacher_a, teacher_b):
    with teacher_tx(teacher_a) as c:
        repo.create_rule(c, "teacher", None, "follow_through", fields=FT)
    with teacher_tx(teacher_b) as c:
        assert repo.list_rules(c) == []


def test_shape_checks_on_create(teacher_a):
    bad = [
        ("planet", "x", "follow_through", FT, None),
        ("teacher", "t1", "follow_through", FT, None),
        ("test", None, "follow_through", FT, None),
        ("question", "", "follow_through", FT, None),
        ("teacher", None, "text", None, "   "),
        ("teacher", None, "text", None, None),
        ("teacher", None, "text", FT, "x"),
        ("teacher", None, "other", None, "x"),
    ]
    with teacher_tx(teacher_a) as c:
        for scope, ref, kind, fields, text in bad:
            with pytest.raises(ValueError):
                repo.create_rule(c, scope, ref, kind, fields=fields, text=text)
        assert repo.list_rules(c) == []


def test_shape_checks_on_update(teacher_a):
    with teacher_tx(teacher_a) as c:
        r = repo.create_rule(c, "teacher", None, "follow_through", fields=FT)
        t = repo.create_rule(c, "teacher", None, "text", text="x")
        with pytest.raises(ValueError):
            repo.update_rule(c, r.id, scope="test")  # needs scope_ref
        with pytest.raises(ValueError):
            repo.update_rule(c, r.id, scope="planet", scope_ref="x")
        with pytest.raises(ValueError):
            repo.update_rule(c, r.id, scope_ref="t1")  # teacher has none
        with pytest.raises(ValueError):
            repo.update_rule(c, r.id, fields=None)
        with pytest.raises(ValueError):
            repo.update_rule(c, t.id, text="")
        moved = repo.update_rule(c, r.id, scope="test", scope_ref="t1")
        assert moved.scope == "test" and moved.scope_ref == "t1"
        back = repo.update_rule(c, r.id, scope="teacher", scope_ref=None)
        assert back.scope_ref is None
