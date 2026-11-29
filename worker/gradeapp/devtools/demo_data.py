"""What the demo class contains: names, tests, and what each student writes.

No database and no API here. `demo.py` uses this data. Dev use only.
Every random choice comes from one seeded generator, so each run gives the same class.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from datetime import date

from gradeapp.devtools.synth import Answer, FinalAnswer, McAnswer, WorkAnswer

CLASS_NAME = "Algebra 1 — Period 3"
SUBJECT = "math"
TARGET_PCT = 75
BAND_PCT = 15
SEED = 18

LE, FR, UR, DN = "Linear equations", "Fractions", "Units and rates", "Distributing a negative"
SKILLS = (LE, FR, UR, DN)
SIGN_LABEL = "Sign error when distributing a negative"

# Invented names. They are not real people.
NAMES = [
    "Aveline Marsh", "Bram Holloway", "Calla Brightwater", "Dorian Pell", "Elowen Rask", "Fenn Tolliver",
    "Greta Voss", "Hale Winterbourne", "Isolde Crane", "Jarek Lindqvist", "Kestrel Dunmore", "Linnea Ashby",
    "Marlon Quill", "Nerys Falk", "Orsolo Bennett", "Perrin Okafor-Reed", "Quillon Sparrow", "Rhea Castellane",
    "Soren Valdis", "Tamsin Hartley", "Ulrich Penhallow", "Vesper Nakamura-Cole", "Wren Aldous", "Yara Fennimore",
]


@dataclass(frozen=True)
class Part:
    name: str
    points: float
    skill: str
    kind: str | None = None  # "reasoning" or "execution"


@dataclass(frozen=True)
class Wrong:
    latex: str
    steps: list[str]
    label: str | None = None  # error label for the group of this answer


@dataclass(frozen=True)
class Q:
    label: str
    text: str
    type: str  # "mc" or "computational"
    points: float
    parts: list[Part]
    key: str                      # letter, or LaTeX of the answer
    unit: str | None = None       # the unit of a computational key
    steps: list[str] = field(default_factory=list)  # the key work, one step for each part
    sign_letter: str | None = None  # the letter a student picks after a sign error (mc)
    sign: Wrong | None = None       # the sign error (computational)
    wrongs: list[Wrong] = field(default_factory=list)


@dataclass(frozen=True)
class T:
    title: str
    given_on: date
    questions: list[Q]
    sign_students: int      # how many of the sign-error group still make the error
    absent: tuple[int, ...] = ()  # no scan: 0 is the late joiner (tests 1 and 2), 1 is absent on test 2 only


def _mc(label, text, points, skill, key, sign_letter=None):
    return Q(label, text, "mc", points, [Part("Answer", points, skill)], key, sign_letter=sign_letter)


TESTS = [
    T("Unit 3 Quiz: Equations and Rates", date(2026, 9, 18), [
        _mc("1", "Solve 2x + 3 = 11.   A) x=3   B) x=4   C) x=7   D) x=8", 1, LE, "B"),
        _mc("2", "Which fraction equals 6/8?   A) 2/3   B) 4/5   C) 3/4   D) 8/6", 1, FR, "C"),
        Q("3", "Solve 5 - (x - 3) = 2.", "computational", 3,
          [Part("Distribute the negative", 1, DN, "reasoning"), Part("Solve for x", 2, LE, "execution")],
          "x=6", steps=["5-x+3=2", "-x=-6"],
          sign=Wrong("x=0", ["5-x-3=2", "~-x=0"], SIGN_LABEL),
          wrongs=[Wrong("x=-6", ["5-x+3=2", "-x=6"]), Wrong("x=4", ["5-x+3=2", "x=4"]), Wrong("x=2", ["5-x+3=2", "-x=-2"])]),
        Q("4", "Each serving uses 3/4 cup of flour. How much flour for 6 servings?", "computational", 2,
          [Part("Set up the rate", 1, UR, "reasoning"), Part("Multiply the fractions", 1, FR, "execution")],
          r"\frac{9}{2}", "cups", [r"6\cdot\frac{3}{4}", r"\frac{18}{4}=\frac{9}{2}"],
          wrongs=[Wrong("8 cups", [r"6\div\frac{3}{4}", "8"], "Divided instead of multiplying"),
                  Wrong(r"\frac{9}{4} cups", [r"6\cdot\frac{3}{4}", r"\frac{9}{4}"])]),
        _mc("5", "Simplify -(2x - 5).   A) -2x + 5   B) -2x - 5   C) 2x - 5   D) 2x + 5", 1, DN, "A", sign_letter="B"),
        _mc("6", "Simplify 4 - (x + 3).   A) 1 - x   B) 7 - x   C) 1 + x   D) x + 7", 1, DN, "A", sign_letter="B"),
    ], sign_students=6, absent=(0,)),
    T("Unit 4 Quiz: Rates and Negatives", date(2026, 10, 16), [
        _mc("1", "A runner covers 12 km in 2 hours. What is the unit rate?   A) 2 km/h   B) 4 km/h   C) 14 km/h   D) 6 km/h",
            1, UR, "D"),
        _mc("2", "Simplify -(x - 4).   A) -x + 4   B) -x - 4   C) x - 4   D) x + 4", 1, DN, "A", sign_letter="B"),
        Q("3", "Solve 7 - (x - 2) = 3.", "computational", 3,
          [Part("Distribute the negative", 1, DN, "reasoning"), Part("Solve for x", 2, LE, "execution")],
          "x=6", steps=["7-x+2=3", "-x=-6"],
          sign=Wrong("x=2", ["7-x-2=3", "~-x=-2"], SIGN_LABEL),
          wrongs=[Wrong("x=-6", ["7-x+2=3", "-x=6"]), Wrong("x=4", ["7-x+2=3", "x=4"]), Wrong("x=10", ["7-x+2=3", "-x=-10"])]),
        Q("4", "A hiker walks 2/3 mile in 1/4 hour. What is the speed in miles per hour?", "computational", 2,
          [Part("Set up the rate", 1, UR, "reasoning"), Part("Divide the fractions", 1, FR, "execution")],
          r"\frac{8}{3}", "mph", [r"\frac{2}{3}\div\frac{1}{4}", r"\frac{2}{3}\cdot 4=\frac{8}{3}"],
          wrongs=[Wrong(r"\frac{1}{6} mph", [r"\frac{2}{3}\cdot\frac{1}{4}", r"\frac{1}{6}"], "Multiplied instead of dividing"),
                  Wrong(r"\frac{3}{8} mph", [r"\frac{1}{4}\div\frac{2}{3}", r"\frac{3}{8}"])]),
        _mc("5", "Simplify -(3x + 2).   A) -3x - 2   B) -3x + 2   C) 3x - 2   D) 3x + 2", 1, DN, "A", sign_letter="B"),
        _mc("6", "Simplify 9 - (x - 4).   A) 5 - x   B) 5 + x   C) 13 - x   D) x + 13", 1, DN, "C", sign_letter="A"),
    ], sign_students=2, absent=(0, 1)),
    T("Unit 5 Quiz: Review", date(2026, 11, 20), [
        _mc("1", "Solve 3x - 4 = 11.   A) x=3   B) x=4   C) x=5   D) x=15", 1, LE, "C"),
        _mc("2", "A tap fills 12 litres in 3 minutes. What is the rate?   A) 3 L/min   B) 4 L/min   C) 9 L/min   D) 36 L/min",
            1, UR, "B"),
        Q("3", "Solve 4 - (x - 5) = 1.", "computational", 3,
          [Part("Distribute the negative", 1, DN, "reasoning"), Part("Solve for x", 2, LE, "execution")],
          "x=8", steps=["4-x+5=1", "-x=-8"],
          sign=Wrong("x=-2", ["4-x-5=1", "~-x=2"], SIGN_LABEL),
          wrongs=[Wrong("x=-8", ["4-x+5=1", "-x=8"]), Wrong("x=6", ["4-x+5=1", "x=6"])]),
        Q("4", "A cyclist rides 5/6 mile in 1/3 hour. What is the speed in miles per hour?", "computational", 2,
          [Part("Set up the rate", 1, UR, "reasoning"), Part("Divide the fractions", 1, FR, "execution")],
          r"\frac{5}{2}", "mph", [r"\frac{5}{6}\div\frac{1}{3}", r"\frac{5}{6}\cdot 3=\frac{5}{2}"],
          wrongs=[Wrong(r"\frac{5}{18} mph", [r"\frac{5}{6}\cdot\frac{1}{3}", r"\frac{5}{18}"], "Multiplied instead of dividing")]),
    ], sign_students=3),
]

# Links from a question to the same task one test earlier: (test, label) -> (earlier test, label).
# Question 4 is never linked: it is a different task each time (multiply, then divide, then a new rate),
# so Fractions and Units and rates have assessment history only, not growth.
LINKS = {(1, "3"): (0, "3"), (2, "3"): (1, "3"),
         (2, "1"): (0, "1"), (2, "2"): (1, "1"),
         (1, "5"): (0, "5"), (1, "6"): (0, "6")}  # the mc links join questions of the same skill

LETTERS = "ABCD"


def labels_of(test: T) -> dict[tuple[str, str], str]:
    """(question label, final LaTeX) -> error label, for the answers the teacher labels in review."""
    out = {}
    for q in test.questions:
        for w in ([q.sign] if q.sign else []) + q.wrongs:
            if w.label:
                out[(q.label, w.latex)] = w.label
    return out


def _answers(q: Q, kind: str, rng: random.Random, p: float) -> dict[tuple[str, str], Answer]:
    """One student's boxes for one question. kind is "sign" (the sign error) or "roll" (right or wrong by chance)."""
    if q.type == "mc":
        if kind == "sign" and q.sign_letter:
            return {(q.label, "mc"): McAnswer(q.sign_letter)}
        roll = rng.random()
        if roll < 0.03:
            return {(q.label, "mc"): McAnswer(None, "blank")}
        if roll < p:
            return {(q.label, "mc"): McAnswer(q.key)}
        return {(q.label, "mc"): McAnswer(rng.choice([c for c in LETTERS if c != q.key]))}
    roll = rng.random()
    if kind == "sign" and q.sign:
        wrong = q.sign
    elif roll < p:
        work_blank = rng.random() < 0.06
        final = q.key if q.unit is None else f"{q.key} {q.unit}"
        if q.unit and rng.random() < 0.08:
            final = q.key  # forgot the unit: the answer is right, one point less
        return {(q.label, "final"): FinalAnswer(final),
                (q.label, "work"): WorkAnswer(None if work_blank else list(q.steps))}
    else:
        wrong = q.wrongs[0] if rng.random() < 0.6 else rng.choice(q.wrongs)
    return {(q.label, "final"): FinalAnswer(wrong.latex), (q.label, "work"): WorkAnswer(list(wrong.steps))}


def plan_class(rng: random.Random) -> tuple[list[float], list[int], list[int]]:
    """Chance of a right answer for each student, the sign-error group, and the absent students."""
    order = list(range(len(NAMES)))
    rng.shuffle(order)
    chance = [0.0] * len(NAMES)
    for rank, i in enumerate(order):
        chance[i] = 0.93 if rank < 8 else 0.8 if rank < 18 else 0.55
    sign_group = order[:6]
    absent = [i for i in order[6:] if chance[i] > 0.7][:2]  # the late joiner, then the student absent on test 2
    return chance, sign_group, absent


def student_answers(test: T, student: int, chance: list[float], sign_group: list[int],
                    rng: random.Random) -> dict[tuple[str, str], Answer]:
    """All boxes of one student on one test. The first `test.sign_students` of the group still err."""
    err = student in sign_group[: test.sign_students]
    out: dict[tuple[str, str], Answer] = {}
    for q in test.questions:
        kind = "sign" if err and (q.sign or q.sign_letter) else "roll"
        out.update(_answers(q, kind, rng, chance[student]))
    return out
