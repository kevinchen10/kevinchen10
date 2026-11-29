import pytest

from gradeapp.mathcheck.compare import readings_agree, standard_form, unit_info


@pytest.mark.parametrize("a,b,agree", [
    (r"\frac{1}{3}", r"\frac{2}{6}", True),
    (r"x^2+2x+1", r"(x+1)^2", True),
    (r"\frac{1}{3}", r"0.333", False),
    (r"12\,\text{m/s}", r"12 \mathrm{m}/\mathrm{s}", True),
    (r"\frac{1}{", r"\frac{1}{", False),  # Review Focus 3
    (r"1200\,\text{cm}", r"12\,\text{m}", True),
    (r"12\,\text{m}", r"12\,\text{kg}", False),
    (r"12", r"12\,\text{m}", False),
    (r"0.1+0.2", r"0.3", True),
    (r"\frac{1}{2}", r"0.5", True),
    (r"x+1", r"x+2", False),
    (None, r"12", False),
    (r"12", None, False),
    (None, None, False),
    (r"\frac{1}{", r"\frac{1}{3}", False),
    (r"2\pi", r"\pi\cdot 2", True),
])
def test_readings_agree(a, b, agree):
    assert readings_agree(a, b) is agree


def test_unit_info_scale_and_unknown():
    assert unit_info("cm").factor * 100 == 1
    assert unit_info("cm").base == unit_info("m").base
    assert unit_info("m/s").base == "meter / second"
    odd = unit_info("flurbs")
    assert not odd.known and odd.base == "?flurbs"
