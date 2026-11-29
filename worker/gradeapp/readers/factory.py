from gradeapp.config import Settings
from gradeapp.readers.base import ReaderSet
from gradeapp.readers.fake import FakeChoiceReader, FakeKeyReader, FakeMathReader, FakePartialGrader


def get_readers(settings: Settings) -> ReaderSet:
    if settings.reader_mode == "real":
        raise NotImplementedError("Real readers are added in Task 9")
    return ReaderSet(
        math_a=FakeMathReader("fake_mathpix", settings.fake_error_rate, 0),
        math_b=FakeMathReader("fake_claude", 0.0, 0),
        choice=FakeChoiceReader(),
        key=FakeKeyReader(),
        grader=FakePartialGrader(),
    )
