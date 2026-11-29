"""Page-level checks on a batch of scanned pages."""

from dataclasses import dataclass

from gradeapp.printing.render import QrData


@dataclass(frozen=True)
class PageInfo:
    index: int
    qr: QrData | None
    align_ok: bool


def page_flags(
    pages: list[PageInfo],
    test_id: str,
    version: int,
    page_count: int,
    copy_students: dict[str, str | None],
) -> dict[int, str]:
    """Flag per page index: ok, missing_qr, bad_alignment, wrong_test, wrong_version,
    duplicate, duplicate_student."""
    flags: dict[int, str] = {}
    seen: set[tuple[str, int]] = set()
    for p in pages:
        q = p.qr
        if q is None:
            flags[p.index] = "missing_qr"
        elif not p.align_ok:
            flags[p.index] = "bad_alignment"
        elif q.test_id != test_id or not 1 <= q.page <= page_count:
            flags[p.index] = "wrong_test"
        elif q.version != version:
            flags[p.index] = "wrong_version"
        elif (q.copy_code, q.page) in seen:
            flags[p.index] = "duplicate"
        else:
            seen.add((q.copy_code, q.page))
            flags[p.index] = "ok"
    # Two copies that belong to one student.
    by_student: dict[str, set[str]] = {}
    for p in pages:
        if flags[p.index] == "ok" and p.qr is not None:
            student = copy_students.get(p.qr.copy_code)
            if student is not None:
                by_student.setdefault(student, set()).add(p.qr.copy_code)
    shared = {c for codes in by_student.values() if len(codes) > 1 for c in codes}
    for p in pages:
        if flags[p.index] == "ok" and p.qr is not None and p.qr.copy_code in shared:
            flags[p.index] = "duplicate_student"
    return flags


_PRESENT = {"ok", "duplicate", "duplicate_student", "bad_alignment"}


def missing_pages(
    pages: list[PageInfo], flags: dict[int, str], page_count: int
) -> list[tuple[str, int]]:
    """(copy code, page) pairs that are absent for copies that have at least one page."""
    have: dict[str, set[int]] = {}
    for p in pages:
        if p.qr is not None and flags.get(p.index) in _PRESENT:
            have.setdefault(p.qr.copy_code, set()).add(p.qr.page)
    return [(code, n) for code in sorted(have) for n in range(1, page_count + 1) if n not in have[code]]
