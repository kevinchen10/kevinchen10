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
