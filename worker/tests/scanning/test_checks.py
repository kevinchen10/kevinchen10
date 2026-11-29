from gradeapp.printing.render import QrData
from gradeapp.scanning.checks import PageInfo, missing_pages, page_flags


def pg(i, code="AAAA2222", page=1, test="t1", version=1, ok=True, qr=True):
    return PageInfo(i, QrData(test, version, page, code) if qr else None, ok)


def test_flags_duplicate_wrong_test_wrong_version_missing():
    pages = [
        pg(0),
        pg(1, page=2),
        pg(2),  # same copy and page as 0
        pg(3, test="other"),
        pg(4, version=2),
        pg(5, qr=False),
        pg(6, code="BBBB3333", ok=False),
        pg(7, page=9),  # no such page
    ]
    flags = page_flags(pages, "t1", 1, 2, {})
    assert flags == {
        0: "ok",
        1: "ok",
        2: "duplicate",
        3: "wrong_test",
        4: "wrong_version",
        5: "missing_qr",
        6: "bad_alignment",
        7: "wrong_test",
    }


def test_missing_pages():
    pages = [pg(0, page=1), pg(1, code="BBBB3333", page=1), pg(2, code="BBBB3333", page=2), pg(3, test="x")]
    flags = page_flags(pages, "t1", 1, 2, {})
    assert missing_pages(pages, flags, 2) == [("AAAA2222", 2)]


def test_duplicate_student_when_two_copies_of_one_student():
    pages = [pg(0, code="AAAA2222"), pg(1, code="BBBB3333"), pg(2, code="CCCC4444")]
    students = {"AAAA2222": "s1", "BBBB3333": "s1", "CCCC4444": "s2"}
    flags = page_flags(pages, "t1", 1, 1, students)
    assert flags == {0: "duplicate_student", 1: "duplicate_student", 2: "ok"}
