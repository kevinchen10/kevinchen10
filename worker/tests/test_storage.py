import pytest

from gradeapp.storage import LocalFileStore


def test_round_trip(tmp_path):
    s = LocalFileStore(tmp_path)
    assert not s.exists("a/b.bin")
    assert s.put("a/b.bin", b"hello") == "a/b.bin"
    assert s.exists("a/b.bin")
    assert s.get("a/b.bin") == b"hello"
    s.delete("a/b.bin")
    assert not s.exists("a/b.bin")
    s.delete("a/b.bin")  # deleting a missing key is not an error


@pytest.mark.parametrize("key", ["../x", "a/../../x", "/etc/passwd", ""])
def test_bad_keys_raise(tmp_path, key):
    s = LocalFileStore(tmp_path)
    with pytest.raises(ValueError):
        s.put(key, b"x")
    with pytest.raises(ValueError):
        s.get(key)


def test_get_store_uses_data_dir(settings):
    from gradeapp.storage import get_store

    store = get_store()
    store.put("t.txt", b"1")
    assert (settings.data_dir / "files" / "t.txt").read_bytes() == b"1"


def test_list_and_age(tmp_path):
    s = LocalFileStore(tmp_path)
    s.put("t/1/a.bin", b"1")
    s.put("t/1/sub/b.bin", b"2")
    s.put("t/2/c.bin", b"3")
    assert s.list("t/1") == ["t/1/a.bin", "t/1/sub/b.bin"]
    assert s.list("t/1/") == ["t/1/a.bin", "t/1/sub/b.bin"]
    assert s.list("nothing") == []
    assert 0 <= s.age_seconds("t/2/c.bin") < 60
    with pytest.raises(ValueError):
        s.list("../x")
