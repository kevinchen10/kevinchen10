import inspect

from gradeapp.readers import base, fake

BANNED = ("student", "copy", "name", "code")


def _methods(cls):
    for n, f in inspect.getmembers(cls, inspect.isfunction):
        if not n.startswith("__"):
            yield f"{cls.__name__}.{n}", f


def test_no_identity_in_reader_signatures():
    classes = [
        fake.FakeMathReader, fake.FakeChoiceReader, fake.FakeKeyReader, fake.FakePartialGrader,
        base.MathReader, base.ChoiceReader, base.KeyReader, base.PartialGrader,
    ]
    seen = 0
    for cls in classes:
        for label, f in _methods(cls):
            seen += 1
            for p in inspect.signature(f).parameters:
                assert not any(b in p.lower() for b in BANNED), (label, p)
    assert seen >= 5


def test_grader_takes_only_expected_fields():
    params = list(inspect.signature(fake.FakePartialGrader.grade).parameters)
    assert params == ["self", "work_png", "final_latex", "question", "parts", "text_rules", "follow_through", "run"]
