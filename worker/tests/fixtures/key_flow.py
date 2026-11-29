"""Key stage helpers: scan the key, answer the clarifications."""
from scan_world import build_world, key_scan_pdf

TEACHER_FIELDS = {
    "equivalent_forms": {"accept_decimal_for_fraction": True, "decimal_tolerance": 0.01, "accept_unsimplified": False},
    "rounding": {"mode": "decimal_places", "digits": 2, "penalty_points": 1},
    "units": {"required": True, "missing_penalty": 1, "wrong_penalty": 1},
    "follow_through": {"enabled": True},
    "no_work": {"full_points": True, "points_if_not_full": 0},
    "mc_marks": {"multiple_filled": "zero", "ambiguous": "use_darkest"},
}


def scanned_world(db, client=None):
    w = build_world(db, students=1, status="printed", client=client)
    r = w.client.post(f"/api/tests/{w.test_id}/key-scan", files={"file": ("k.pdf", key_scan_pdf(w), "application/pdf")})
    assert r.status_code == 200, r.text
    return w


def key_of(w):
    r = w.client.get(f"/api/tests/{w.test_id}/key")
    assert r.status_code == 200, r.text
    return {q["label"]: q for q in r.json()}


def generate(w):
    r = w.client.post(f"/api/tests/{w.test_id}/clarifications/generate")
    assert r.status_code == 200, r.text
    return r.json()


def answer_all(w, skill="Algebra"):
    """Generate and answer clarifications until none are open."""
    for _ in range(5):
        items = [c for c in generate(w) if c["status"] == "open"]
        if not items:
            return
        for c in items:
            if c["topic"] == "skill_tag":
                body = {"skill_name": skill}
            elif c["topic"] == "points_split":
                pts = key_of(w)[c["label"]]["points"]
                body = {"parts": [{"name": "Setup", "points": 1}, {"name": "Rest", "points": pts - 1}]}
            else:
                body = {"scope": "teacher", "fields": TEACHER_FIELDS[c["topic"]]}
            r = w.client.post(f"/api/clarifications/{c['id']}/answer", json=body)
            if r.status_code == 404 and c["topic"] == "skill_tag":
                continue  # a split removed this part
            assert r.status_code == 200, r.text
    raise AssertionError("clarifications never settled")
