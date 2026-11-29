"""File storage. Keys are relative paths. Local disk for now."""
from __future__ import annotations

import time
from pathlib import Path, PurePosixPath
from typing import Protocol

from .config import get_settings


class FileStore(Protocol):
    def put(self, key: str, data: bytes) -> str: ...
    def get(self, key: str) -> bytes: ...
    def delete(self, key: str) -> None: ...
    def exists(self, key: str) -> bool: ...
    def list(self, prefix: str) -> list[str]: ...
    def age_seconds(self, key: str) -> float: ...


class LocalFileStore:
    def __init__(self, root: Path):
        self.root = Path(root).resolve()

    def _path(self, key: str) -> Path:
        p = PurePosixPath(key)
        if not key or p.is_absolute() or ".." in p.parts or "\\" in key:
            raise ValueError(f"Bad file key: {key!r}")
        path = (self.root / key).resolve()
        if not path.is_relative_to(self.root) or path == self.root:
            raise ValueError(f"Bad file key: {key!r}")
        return path

    def put(self, key: str, data: bytes) -> str:
        path = self._path(key)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return key

    def get(self, key: str) -> bytes:
        return self._path(key).read_bytes()

    def delete(self, key: str) -> None:
        self._path(key).unlink(missing_ok=True)

    def exists(self, key: str) -> bool:
        return self._path(key).is_file()

    def list(self, prefix: str) -> list[str]:
        """All keys under the folder `prefix`, sorted. A missing folder gives an empty list."""
        base = self._path(prefix.rstrip("/"))
        if not base.is_dir():
            return []
        return sorted(p.relative_to(self.root).as_posix() for p in base.rglob("*") if p.is_file())

    def age_seconds(self, key: str) -> float:
        """Seconds since the file was last changed."""
        return max(0.0, time.time() - self._path(key).stat().st_mtime)


def get_store() -> FileStore:
    return LocalFileStore(get_settings().data_dir / "files")
