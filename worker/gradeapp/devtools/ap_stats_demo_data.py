"""What the AP Statistics demo class contains: names, the test, and what each student writes.

No database and no API here. `ap_stats_demo.py` uses this data. Dev use only.
Every random choice comes from one seeded generator, so each run gives the same class.
"""
from __future__ import annotations

import random
from dataclasses import dataclass, field
from datetime import date

from gradeapp.devtools.synth import Answer, FinalAnswer, McAnswer, WorkAnswer

CLASS_NAME = "AP Statistics — Period 2"
SUBJECT = "math"
TARGET_PCT = 75
BAND_PCT = 15
TEST_TITLE = "Unit 1 Test — Exploring One-Variable Data"
GIVEN_ON = date(2026, 11, 20)

# The app counts evidence as sufficient from 3 questions, so there are three skills.
CS, PO, TR = "Center and spread", "Position and outliers", "Transformations"
DD, PZ, OL = CS, PO, PO
SKILLS = (CS, PO, TR)

# Invented names. They are not real people.
NAMES = [
    "Amara Okonkwo", "Beckett Lindgren", "Camila Restrepo", "Dmitri Volkov", "Eilidh MacRae", "Farid Haddad",
    "Gianna Rossetti", "Hiroshi Tanabe", "Imani Whitfield", "Jonas Albrecht", "Kalani Akana", "Leila Rahimi",
    "Mateo Fuentes", "Nadia Petrova", "Oscar Lindqvist", "Priya Raghavan", "Quentin Abara", "Rosalind Cheung",
    "Santiago Ibarra", "Thandiwe Mokoena", "Ulises Barros", "Valentina Greco", "Wesley Tran", "Ximena Duarte",
    "Zachary Pemberton",
]
LETTERS = "ABCDE"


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
    points: float            # what the key says this answer earns (only used to tune the class mean)
    label: str | None = None  # error label for the group of this answer
    weight: float = 1.0


@dataclass(frozen=True)
class Q:
    label: str
    text: str
    type: str                     # "mc" or "computational"
    points: float
    parts: list[Part]
    key: str                      # letter, or the answer
    unit: str | None = None
    steps: list[str] = field(default_factory=list)  # the key work, one step for each part
    offset: float = 0.0           # how much easier (+) or harder (-) than the student's own level
    wrong_letters: str = ""       # mc: letters a wrong student prefers, most common first
    wrongs: list[Wrong] = field(default_factory=list)
    pref: str | None = None       # computational: written form of a right answer is varied (see _answers)


def _mc(label, text, skill, key, offset, wrong_letters):
    return Q(label, text, "mc", 1, [Part("Answer", 1, skill)], key, offset=offset, wrong_letters=wrong_letters)


QUESTIONS = [
    _mc("1", "Which measure of center or spread is resistant to outliers?   A) the mean   B) the standard deviation   "
             "C) the median   D) the range   E) the variance", CS, "C", 0.10, "ADEB"),
    _mc("2", "Household incomes in a town are strongly right-skewed. Which is most likely true?   A) mean < median   "
             "B) mean > median   C) mean = median   D) the IQR is larger than the range   E) the SD is 0",
        DD, "B", 0.0, "ACDE"),
    _mc("3", "5 points are added to every score on a test. Which change?   A) every statistic changes   "
             "B) only the mean and median change   C) only the SD and IQR change   D) nothing changes   "
             "E) only the range changes", TR, "B", 0.0, "ACDE"),
    _mc("4", "A z-score of −1.5 means the value is …   A) 1.5 below the mean   B) 1.5% below the mean   "
             "C) 1.5 SD below the mean   D) in the 15th percentile   E) an outlier", PZ, "C", 0.05, "ABDE"),
    Q("5", "Quiz scores: 62, 71, 74, 78, 80, 83, 85, 88, 91, 97.  Find the mean.", "computational", 2,
      [Part("Adds all ten values", 1, CS, "execution"), Part("Divides by n = 10", 1, CS, "reasoning")],
      "80.9", steps=["62+71+74+78+80+83+85+88+91+97=809", "809/10=80.9"], offset=0.12,
      wrongs=[Wrong("89.9", ["62+71+74+78+80+83+85+88+91+97=809", "809/9=89.9"], 1, "Divided by n − 1 (or 9)", 1.5),
              Wrong("81.5", ["sort the data", "(80+83)/2=81.5"], 0, None, 0.6)]),
    Q("6", "Same data. Q1 = 74 and Q3 = 88. Find the upper fence for outliers: Q3 + 1.5 · IQR.", "computational", 3,
      [Part("Uses IQR = Q3 − Q1, not the range", 1, OL, "reasoning"), Part("Multiplies by 1.5", 1, OL, "execution"),
       Part("Adds to Q3", 1, OL, "execution")],
      "109", steps=["IQR=88-74=14", "1.5*14=21", "88+21=109"], offset=-0.15,
      wrongs=[Wrong("140.5", ["range=97-62=35", "~1.5*35=52.5", "~88+52.5=140.5"], 2, "Used the range instead of the IQR", 1.3),
              Wrong("102", ["IQR=88-74=14", "1.5*14=21", "81+21=102"], 2, None, 1.0)]),
    Q("7", "SAT Math scores have mean 520 and SD 115. A student scored 693. Find z (2 decimals).", "computational", 2,
      [Part("Subtracts the mean", 1, TR, "execution"), Part("Divides by the SD, not the variance", 1, PZ, "reasoning")],
      "1.50", steps=["693-520=173", "173/115=1.50"], offset=-0.05,
      wrongs=[Wrong("0.01", ["693-520=173", "173/13225=0.01"], 1, "Divided by the variance", 1.0),
              Wrong("-1.50", ["520-693=-173", "~-173/115=-1.50"], 1, None, 1.0)]),
    Q("8", "Heights have mean 64 in and SD 2.5 in. Convert the SD to cm (1 in = 2.54 cm).", "computational", 2,
      [Part("Multiplies the SD by 2.54", 1, TR, "reasoning"), Part("Correct unit", 1, TR, "execution")],
      "6.35", "cm", steps=["2.5*2.54=6.35", "answer in cm"], offset=-0.02,
      wrongs=[Wrong("5.04 cm", ["2.5+2.54=5.04", "answer in cm"], 1, "Added the conversion instead of multiplying", 1.3),
              Wrong("6.35 in", ["2.5*2.54=6.35", "answer in inches"], 1, None, 1.0),
              Wrong("15.875 cm", ["6.25*2.54=15.875", "answer in cm"], 1, None, 0.6)]),
]
BY_LABEL = {q.label: q for q in QUESTIONS}

# The planted misconception: on question 3 about this many students pick A ("every statistic changes").
Q3_MISCONCEPTION = 8
# Question 3's group label would go on a multiple-choice answer group; those have no group in this app.
ERROR_LABELS = {(q.label, w.latex): w.label for q in QUESTIONS for w in q.wrongs if w.label}


@dataclass
class ClassPlan:
    ability: list[float]
    absent: int            # no scan
    no_page2: int          # page 2 never scanned
    answers: list[dict[tuple[str, str], Answer]]  # all students, including the two above
    expected_pct: float    # a plain estimate, only for choosing the seed


def _mc_pick(q: Q, p: float, rng: random.Random) -> str:
    if rng.random() < p:
        return q.key
    wrong = [c for c in q.wrong_letters]
    return rng.choices(wrong, weights=[0.5, 0.25, 0.15, 0.10], k=len(wrong))[0] if len(wrong) == 4 else rng.choice(wrong)


def _build(seed: int) -> ClassPlan:
    rng = random.Random(seed)
    n = len(NAMES)
    ability = [min(0.97, max(0.35, rng.gauss(0.60, 0.16))) for _ in range(n)]
    order = sorted(range(n), key=lambda i: ability[i])
    absent = order[8]                       # a middle-low student
    no_page2 = order[n - 9]                 # a middle-high student
    # Question 3: the misconception goes to the weakest students that were scanned.
    noisy = sorted((i for i in range(n) if i != absent), key=lambda i: ability[i] + rng.gauss(0, 0.08))
    a3 = set(noisy[:Q3_MISCONCEPTION])
    answers: list[dict[tuple[str, str], Answer]] = []
    pts = 0.0
    total = 0.0
    for s in range(n):
        out: dict[tuple[str, str], Answer] = {}
        for q in QUESTIONS:
            p = min(0.97, max(0.05, ability[s] + q.offset))
            if q.type == "mc":
                if q.label == "3":
                    letter = "A" if s in a3 else (q.key if rng.random() < min(0.97, p + 0.1) else rng.choice("CDE"))
                else:
                    letter = _mc_pick(q, p, rng)
                out[(q.label, "mc")] = McAnswer(letter)
                got = float(letter == q.key)
            else:
                if rng.random() < p:
                    wrong = None
                else:
                    wrong = rng.choices(q.wrongs, weights=[w.weight for w in q.wrongs], k=1)[0]
                if wrong is None:
                    final = q.key if q.unit is None else f"{q.key} {q.unit}"
                    if q.label == "7" and rng.random() < 0.3:
                        final = "1.5"      # the same value, written with fewer decimals
                    steps, got = list(q.steps), q.points
                else:
                    final, steps, got = wrong.latex, list(wrong.steps), wrong.points
                out[(q.label, "final")] = FinalAnswer(final)
                out[(q.label, "work")] = WorkAnswer(steps)
            if s not in (absent,) and not (s == no_page2 and q.label in "5678"):
                pts += got
                total += q.points
        answers.append(out)
    return ClassPlan(ability, absent, no_page2, answers, 100 * pts / total)


def _ok(plan: ClassPlan) -> bool:
    seen = {}
    for s, ans in enumerate(plan.answers):
        if s == plan.absent:
            continue
        for q in QUESTIONS:
            if q.type == "computational" and not (s == plan.no_page2 and q.label in "5678"):
                f = ans[(q.label, "final")].latex
                seen[(q.label, f)] = seen.get((q.label, f), 0) + 1
    every_wrong_twice = all(seen.get((q.label, w.latex), 0) >= 2 for q in QUESTIONS for w in q.wrongs)
    a3 = sum(1 for s, a in enumerate(plan.answers) if s != plan.absent and a[("3", "mc")].letter == "A")
    return every_wrong_twice and a3 == Q3_MISCONCEPTION and 68.0 <= plan.expected_pct <= 72.0


def plan_class(seed: int = 2026) -> ClassPlan:
    """The first seed from `seed` on that gives every error at least twice and a class mean near 70%."""
    for s in range(seed, seed + 5000):
        plan = _build(s)
        if _ok(plan):
            return plan
    raise RuntimeError("No seed gave a good demo class")
