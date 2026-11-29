import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "fixtures"))

from make_fixtures import make_question_pdf  # noqa: E402


@pytest.fixture
def question_pdf() -> bytes:
    return make_question_pdf()
