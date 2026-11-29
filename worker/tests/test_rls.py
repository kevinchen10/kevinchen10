import psycopg
import pytest

from gradeapp.db.conn import admin_tx, teacher_tx


def test_teacher_cannot_read_other_teachers_class(db, teacher_a, teacher_b):
    with teacher_tx(teacher_a) as c:
        c.execute("insert into classes (name, subject) values ('Algebra 1','math')")
    with teacher_tx(teacher_b) as c:
        assert c.execute("select count(*) as n from classes").fetchone()["n"] == 0
    with teacher_tx(teacher_a) as c:
        assert c.execute("select count(*) as n from classes").fetchone()["n"] == 1


def test_teacher_cannot_insert_row_for_other_teacher(db, teacher_a, teacher_b):
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        with teacher_tx(teacher_b) as c:
            c.execute(
                "insert into classes (teacher_id, name, subject) values (%s,'X','math')",
                (teacher_a,),
            )


def test_teacher_cannot_change_or_delete_other_teachers_rows(db, teacher_a, teacher_b):
    with teacher_tx(teacher_a) as c:
        c.execute("insert into classes (name, subject) values ('Keep','math')")
    with teacher_tx(teacher_b) as c:
        assert c.execute("update classes set name = 'Hacked'").rowcount == 0
        assert c.execute("delete from classes").rowcount == 0
    with teacher_tx(teacher_a) as c:
        assert c.execute("select name from classes").fetchone()["name"] == "Keep"


def test_teacher_cannot_move_row_to_other_teacher(db, teacher_a, teacher_b):
    with teacher_tx(teacher_a) as c:
        c.execute("insert into classes (name, subject) values ('Mine','math')")
    with pytest.raises(psycopg.errors.InsufficientPrivilege):
        with teacher_tx(teacher_a) as c:
            c.execute("update classes set teacher_id = %s", (teacher_b,))


def test_every_teacher_table_has_rls(db):
    with admin_tx() as c:
        rows = c.execute(
            """select c.relname, c.relrowsecurity,
                      exists (select 1 from pg_policy p where p.polrelid = c.oid) as has_policy
               from pg_class c join pg_namespace n on n.oid = c.relnamespace
               where n.nspname = 'public' and c.relkind = 'r'"""
        ).fetchall()
    names = {r["relname"] for r in rows}
    assert {"teachers", "classes", "roster", "tests", "audit_log", "review_items"} <= names
    for r in rows:
        assert r["relrowsecurity"], f"{r['relname']} has no row-level security"
        assert r["has_policy"], f"{r['relname']} has no policy"


def test_teacher_tables_have_teacher_id_column(db):
    with admin_tx() as c:
        rows = c.execute(
            """select t.table_name, exists (
                   select 1 from information_schema.columns k
                   where k.table_schema='public' and k.table_name=t.table_name
                     and k.column_name='teacher_id' and k.is_nullable='NO'
                     and k.column_default like '%%current_teacher_id%%') as ok
               from information_schema.tables t
               where t.table_schema='public' and t.table_type='BASE TABLE'
                 and t.table_name <> 'teachers'"""
        ).fetchall()
    assert rows
    assert [r["table_name"] for r in rows if not r["ok"]] == []


def test_teacher_cannot_see_other_accounts(db, teacher_a, teacher_b):
    with teacher_tx(teacher_a) as c:
        ids = [r["id"] for r in c.execute("select id from teachers").fetchall()]
    assert ids == [teacher_a]


def test_app_role_has_no_bypassrls(db):
    with admin_tx() as c:
        r = c.execute(
            "select rolbypassrls, rolsuper from pg_roles where rolname = 'gradeapp_app'"
        ).fetchone()
        owner = c.execute(
            "select count(*) as n from pg_tables where schemaname='public' and tableowner='gradeapp_app'"
        ).fetchone()
    assert r["rolbypassrls"] is False
    assert r["rolsuper"] is False
    assert owner["n"] == 0


def test_no_teacher_id_set_sees_nothing(db, teacher_a, settings):
    with teacher_tx(teacher_a) as c:
        c.execute("insert into classes (name, subject) values ('Hidden','math')")
    with psycopg.connect(settings.app_database_url) as c:
        assert c.execute("select count(*) from classes").fetchone()[0] == 0
        assert c.execute("select count(*) from teachers").fetchone()[0] == 0


def test_roster_code_unique_per_class(db, teacher_a):
    with teacher_tx(teacher_a) as c:
        cid = c.execute(
            "insert into classes (name, subject) values ('C','math') returning id"
        ).fetchone()["id"]
        c.execute("insert into roster (class_id, student_code, name) values (%s,'ABCD2345','A')", (cid,))
    with pytest.raises(psycopg.errors.UniqueViolation):
        with teacher_tx(teacher_a) as c:
            c.execute("insert into roster (class_id, student_code, name) values (%s,'ABCD2345','B')", (cid,))
