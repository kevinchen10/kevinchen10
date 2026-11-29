import dataclasses

import pytest

from gradeapp.readers.factory import get_readers
from gradeapp.readers.fake import FakeMathReader


def test_fake_mode(settings):
    rs = get_readers(settings)
    assert isinstance(rs.math_a, FakeMathReader) and rs.math_a.name == "fake_mathpix"
    assert rs.math_a.error_rate == settings.fake_error_rate
    assert rs.math_b.name == "fake_claude" and rs.math_b.error_rate == 0


def test_real_mode_builds_real_readers(settings):
    from gradeapp.readers.claude import ClaudeMathReader
    from gradeapp.readers.mathpix import MathpixReader

    real = dataclasses.replace(
        settings, reader_mode="real", mathpix_app_id="i", mathpix_app_key="k", anthropic_api_key="a"
    )
    rs = get_readers(real)
    assert isinstance(rs.math_a, MathpixReader)
    assert isinstance(rs.math_b, ClaudeMathReader)
    assert rs.math_b.model == real.claude_model
