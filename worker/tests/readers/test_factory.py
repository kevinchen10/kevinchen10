import dataclasses

import pytest

from gradeapp.readers.factory import get_readers
from gradeapp.readers.fake import FakeMathReader


def test_fake_mode(settings):
    rs = get_readers(settings)
    assert isinstance(rs.math_a, FakeMathReader) and rs.math_a.name == "fake_mathpix"
    assert rs.math_a.error_rate == settings.fake_error_rate
    assert rs.math_b.name == "fake_claude" and rs.math_b.error_rate == 0


def test_real_mode_not_yet_available(settings):
    real = dataclasses.replace(settings, reader_mode="real")
    with pytest.raises(NotImplementedError, match="Task 9"):
        get_readers(real)
