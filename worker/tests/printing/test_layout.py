import pytest

from gradeapp.printing.layout import (
    MM,
    BoxError,
    bubble_centers,
    frame_zones,
    marker_rects,
    qr_rect,
    safe_area,
    validate_box,
)

SIZES = [(612, 792), (595, 842)]


def _overlap(a, b):
    return a[0] < b[2] and b[0] < a[2] and a[1] < b[3] and b[1] < a[3]


@pytest.mark.parametrize("w,h", SIZES)
def test_frame_zones_do_not_overlap_safe_area(w, h):
    safe = safe_area(w, h)
    assert safe[0] < safe[2] and safe[1] < safe[3]
    for z in frame_zones(w, h):
        assert not _overlap(z, safe)


@pytest.mark.parametrize("w,h", SIZES)
def test_markers_and_qr_do_not_overlap(w, h):
    zones = frame_zones(w, h)
    for i, a in enumerate(zones):
        for b in zones[i + 1 :]:
            assert not _overlap(a, b)


def test_marker_geometry():
    r = marker_rects(612, 792)
    assert r[0][:2] == pytest.approx((6 * MM, 6 * MM))
    assert r[0][2] - r[0][0] == pytest.approx(12 * MM)
    assert r[2][2] == pytest.approx(612 - 6 * MM)


def test_validate_box_rejects_box_in_qr_zone():
    x0, y0, x1, y1 = qr_rect(612, 792)
    with pytest.raises(BoxError, match="Box touches the page frame"):
        validate_box((x0, y0, x1, y1), 612, 792)


def test_validate_box_accepts_inside_and_rejects_outside():
    validate_box((100, 100, 300, 130), 612, 792)
    with pytest.raises(BoxError):
        validate_box((0, 100, 300, 130), 612, 792)


def test_bubble_centers_five_even():
    c = bubble_centers((100, 100, 300, 130), 5)
    assert len(c) == 5
    gaps = [c[i + 1][0] - c[i][0] for i in range(4)]
    assert all(abs(g - gaps[0]) < 0.01 for g in gaps)
    assert all(abs(p[1] - 115) < 0.01 for p in c)
    assert c[0][2] == pytest.approx(min(0.4 * 40, 0.4 * 30, 9))


def test_bubble_centers_vertical_box():
    c = bubble_centers((100, 100, 130, 300), 4)
    assert [round(p[0]) for p in c] == [115] * 4
    assert c[1][1] - c[0][1] == pytest.approx(50)
