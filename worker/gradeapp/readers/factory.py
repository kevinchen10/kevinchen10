from gradeapp.config import Settings
from gradeapp.readers.base import ReaderSet
from gradeapp.readers.claude import (
    ClaudeChoiceReader,
    ClaudeKeyReader,
    ClaudeMathReader,
    ClaudePartialGrader,
)
from gradeapp.readers.fake import FakeChoiceReader, FakeKeyReader, FakeMathReader, FakePartialGrader
from gradeapp.readers.mathpix import MathpixReader


def _real_readers(settings: Settings) -> ReaderSet:
    key, model = settings.anthropic_api_key, settings.claude_model
    assert key and settings.mathpix_app_id and settings.mathpix_app_key  # checked in get_settings
    return ReaderSet(
        math_a=MathpixReader(settings.mathpix_app_id, settings.mathpix_app_key),
        math_b=ClaudeMathReader(key, model),
        choice=ClaudeChoiceReader(key, model),
        key=ClaudeKeyReader(key, model),
        grader=ClaudePartialGrader(key, model),
    )


def get_readers(settings: Settings) -> ReaderSet:
    if settings.reader_mode == "real":
        return _real_readers(settings)
    return ReaderSet(
        math_a=FakeMathReader("fake_mathpix", settings.fake_error_rate, 0),
        math_b=FakeMathReader("fake_claude", 0.0, 0),
        choice=FakeChoiceReader(),
        key=FakeKeyReader(),
        grader=FakePartialGrader(),
    )
