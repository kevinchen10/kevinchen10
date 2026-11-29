"""Build a printed test with filled, scanned copies. Shared by the ingest tests."""
import uuid
from dataclasses import dataclass, field

from fastapi.testclient import TestClient

from gradeapp.api.app import create_app
from gradeapp.db.conn import admin_tx
from gradeapp.devtools import synth
from gradeapp.devtools.synth import FinalAnswer, McAnswer, WorkAnswer
from gradeapp.printing.layout import BoxSpec, safe_area
from gradeapp.storage import get_store
from make_fixtures import make_question_pdf


@dataclass
class World:
    client: TestClient
    test_id: str
    labels: list[str]
    students: list[str]  # student codes, one per roster row
    copy_codes: dict[str, str]  # student code -> copy code
    key_code: str
    boxes: dict[tuple[str, str], BoxSpec]  # (question label, kind) -> box
    pdfs: dict[str, bytes] = field(default_factory=dict)  # copy code -> blank copy PDF

    def fill(self, code: str, answers: dict[tuple[str, str], object]) -> bytes:
        ans = {self.boxes[k].id: v for k, v in answers.items()}
        return synth.fill_copy(self.pdfs[code], list(self.boxes.values()), ans)


def _layout(w=612, h=792):
    x0, y0, _, _ = safe_area(w, h)

    def box(page, kind, dy, width=150, height=30, choices=4):
        return {"page": page, "kind": kind, "rect": [x0, y0 + dy, x0 + width, y0 + dy + height], "choices": choices}

    return {
        "questions": [
            {"label": "1", "type": "mc", "points": 1, "boxes": [box(1, "mc", 0)]},
            {"label": "2", "type": "computational", "points": 3,
             "boxes": [box(1, "final", 100, 200, 60), box(1, "work", 200, 250, 130)]},
            {"label": "3", "type": "mc", "points": 1, "boxes": [box(2, "mc", 0)]},
            {"label": "4", "type": "computational", "points": 2,
             "boxes": [box(2, "final", 100, 200, 60), box(2, "work", 200, 250, 130)]},
        ]
    }


def build_world(db, students: int = 3, status: str = "ready", client: TestClient | None = None,
                layout: dict | None = None) -> World:
    """Pass `client` to build a second test for a teacher who is already signed in.
    Pass `layout` to use other questions than the default four."""
    layout = layout or _layout()
    if client is None:
        client = TestClient(create_app())
        r = client.post("/api/auth/signup", json={
            "email": f"w-{uuid.uuid4().hex[:8]}@example.com", "password": "correct horse battery", "display_name": "w"})
        assert r.status_code == 200, r.text
    cid = client.post("/api/classes", json={"name": "P1", "subject": "Maths"}).json()["id"]
    csv = "name\n" + "\n".join(f"Student {i}" for i in range(students)) + "\n"
    assert client.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", csv.encode(), "text/csv")}).status_code == 200
    t = client.post(f"/api/classes/{cid}/tests", data={"title": "Quiz"},
                    files={"file": ("q.pdf", make_question_pdf(), "application/pdf")}).json()
    assert client.put(f"/api/tests/{t['id']}/layout", json=layout).status_code == 200
    assert client.post(f"/api/tests/{t['id']}/print", json={"extra_copies": 1}).status_code == 200
    store = get_store()
    with admin_tx() as c:
        rows = c.execute(
            "select b.id, b.page, b.box_type, b.x0, b.y0, b.x1, b.y1, b.choice_count, q.label "
            "from template_boxes b join questions q on q.id = b.question_id where b.test_id = %s", (t["id"],)).fetchall()
        copies = c.execute("select copy_code, student_code, is_key from copies where test_id = %s", (t["id"],)).fetchall()
        roster = c.execute("select student_code from roster where class_id = %s order by name", (cid,)).fetchall()
        if status != "printed":
            c.execute("update tests set status = %s where id = %s", (status, t["id"]))
    boxes = {
        (r["label"], r["box_type"]): BoxSpec(str(r["id"]), r["page"], r["box_type"], (r["x0"], r["y0"], r["x1"], r["y1"]),
                                              r["choice_count"], r["label"])
        for r in rows
    }
    by_student = {c["student_code"]: c["copy_code"] for c in copies if c["student_code"]}
    key = next(c["copy_code"] for c in copies if c["is_key"])
    w = World(client, t["id"], [q["label"] for q in layout["questions"]], [r["student_code"] for r in roster], by_student, key, boxes)
    for c in copies:
        w.pdfs[c["copy_code"]] = store.get(f"tests/{t['id']}/copies/{c['copy_code']}.pdf")
    return w


def student_answers(i: int) -> dict:
    """Three kinds of student: full answers, some blank, a blank final box."""
    if i == 0:
        return {("1", "mc"): McAnswer("A"), ("2", "final"): FinalAnswer(r"\frac{1}{2}"),
                ("2", "work"): WorkAnswer(["x=2", "y=5"]), ("3", "mc"): McAnswer("B"),
                ("4", "final"): FinalAnswer("x=5")}
    if i == 1:
        return {("1", "mc"): McAnswer("C"), ("2", "final"): FinalAnswer("7"), ("3", "mc"): McAnswer(None, "blank"),
                ("4", "final"): FinalAnswer("12"), ("4", "work"): WorkAnswer(["a+b"])}
    return {("1", "mc"): McAnswer("D"), ("2", "final"): FinalAnswer(None), ("3", "mc"): McAnswer("A"),
            ("4", "final"): FinalAnswer("3")}


def scan_pdf(w: World, indexes: list[int], seed: int = 1, drop: set[tuple[int, int]] = frozenset()) -> bytes:
    scans = [synth.scanify(w.fill(w.copy_codes[w.students[i]], student_answers(i)), seed + i) for i in indexes]
    return synth.make_batch(scans, seed, shuffle=True, drop=drop)


def key_scan_pdf(w: World, seed: int = 9) -> bytes:
    answers = {("1", "mc"): McAnswer("A"), ("2", "final"): FinalAnswer(r"\frac{1}{2}"),
               ("2", "work"): WorkAnswer(["x=2"]), ("3", "mc"): McAnswer("B"), ("4", "final"): FinalAnswer("x=5")}
    return synth.scanify(w.fill(w.key_code, answers), seed)
