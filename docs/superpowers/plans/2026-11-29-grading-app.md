# AI Test Grading App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the full "thin" grading app: make test → print → key → rules → batch → review → gate → approve → CSV → dashboard, with fake readers by default and real Mathpix/Claude readers behind settings.

**Architecture:** A Python package `gradeapp` (in `worker/`) owns all data and logic: FastAPI for the API, Celery + Redis for long jobs, Postgres with row-level security through psycopg 3 and plain SQL. A Next.js + TypeScript app (in `web/`) shows screens only and calls `/api/*`, which Next.js rewrites to FastAPI. Pure logic (printing, scanning, math check, rules, gate, metrics) lives in modules with no database access, so it is tested without Postgres.

**Tech Stack:** Python 3.13, FastAPI, psycopg 3, Celery 5 + Redis, PyMuPDF, OpenCV (`opencv-python-headless`, ArUco), `segno`, `pyzbar` (optional) + OpenCV QR, SymPy (`parse_latex`, `lark` backend), Pint, `anthropic`, `httpx`, `argon2-cffi`, `pyjwt`; Next.js 16 (App Router), TypeScript, Tailwind, Recharts, `openapi-typescript`, Playwright.

**Spec:** `docs/superpowers/specs/2026-11-29-grading-app-design.md` (builds on `docs/source/ai-test-grading-app-design-document.md`). Read both before any task.

## Global Constraints

- Readers get image bytes only. No student code, copy code, or name goes into any reader call or AI prompt.
- `roster` is the only table with student names.
- No grade leaves the app (CSV) before the test status is `approved`.
- Every score change writes one `audit_log` row (who, what, old value, new value, time).
- `READER_MODE` default `fake`. With `real`, a missing `MATHPIX_APP_ID`, `MATHPIX_APP_KEY`, or `ANTHROPIC_API_KEY` stops the worker and API at start with a clear error.
- When `READER_MODE=fake`, every web screen shows the banner text: "Fake readers are active. Grades are not from real handwriting reading."
- API role `gradeapp_app`: not table owner, no `BYPASSRLS`. Every request transaction starts with `SET LOCAL app.teacher_id`.
- All teacher-owned tables: column `teacher_id uuid not null default app.current_teacher_id()` and one policy `teacher_id = app.current_teacher_id()` (USING and WITH CHECK).
- Coordinates: PDF points, top-left origin, on the master page. Pages are 1-based. Scan rendering is 300 DPI grayscale.
- QR payload: `GA1|<test_id>|<version>|<page>|<copy_code>`.
- Markers: ArUco `DICT_4X4_50`, IDs 0 (top-left), 1 (top-right), 2 (bottom-right), 3 (bottom-left), 12 mm, 6 mm from page edges.
- Bubble thresholds: filled ≥ 0.45, ambiguous 0.15–0.45, empty < 0.15.
- Gate defaults: 50 decisions, 95% agreement, spot check 1 in 10, demotion at 2 disagreements in the last 20 spot checks.
- Evidence: sufficient ≥ 2 scored rubric parts, limited = 1, not assessed = 0.
- Do not build: circular gauges, radar charts, leaderboards, a composite student score.
- No model identifiers in commit messages. Commit message trailer: `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>` and `Claude-Session: https://claude.ai/code/session_01QVyFGzSS9oarpJihmyousm`.

## Review Focus

1. A scan page from a different test (QR test ID does not match) → page flag `wrong_test`, no crash. Test in Task 12.
2. A scan page rotated 180° → markers by ID fix the orientation; the page aligns `ok`. Test in Task 6.
3. Both readers return LaTeX that does not parse (for example `\frac{1}{`) → review item `reading_check`, no crash. Test in Task 14.
4. Roster CSV with a UTF-8 BOM, spaces around values, blank lines, two students with the same name → import succeeds, two different codes; a CSV with no `name` column → HTTP 400 with "CSV needs a 'name' column". Test in Task 3.
5. An upload that is not a PDF, or a PDF with 0 pages → HTTP 400 with "File is not a readable PDF". Test in Task 11 (question PDF) and Task 12 (scan PDF).

---

## File structure

```
Makefile                          setup, db, migrate, test, dev, demo, e2e
scripts/dev_db.sh                 create roles + databases on local Postgres
worker/pyproject.toml
worker/gradeapp/config.py         Settings
worker/gradeapp/storage.py        FileStore, LocalFileStore
worker/gradeapp/db/migrate.py     apply_migrations
worker/gradeapp/db/conn.py        pools, teacher_tx, admin_tx
worker/migrations/001_schema.sql  all tables, RLS
worker/gradeapp/auth.py           hashing, JWT
worker/gradeapp/api/app.py        create_app
worker/gradeapp/api/deps.py       current_teacher, tx dependency
worker/gradeapp/api/routes_*.py   one file per area
worker/gradeapp/api/schemas.py    pydantic request/response models
worker/gradeapp/printing/layout.py   frame geometry, bubble_centers, validate_box
worker/gradeapp/printing/master.py   make_master
worker/gradeapp/printing/render.py   render_copy, class set, qr payload
worker/gradeapp/truthqr.py        truth QR encode/decode (fake readers + synth)
worker/gradeapp/devtools/synth.py synthetic filled copies and scans
worker/gradeapp/devtools/demo.py  demo seed
worker/gradeapp/scanning/{pages,align,qr,crop,marks,checks}.py
worker/gradeapp/readers/{base,fake,mathpix,claude,batch,factory}.py
worker/gradeapp/mathcheck/{parse,compare,evaluate}.py
worker/gradeapp/rules/{models,resolve,clarify,repo}.py
worker/gradeapp/grading/{mc,computational,partial,pipeline,regrade}.py
worker/gradeapp/gate/{machine,repo}.py
worker/gradeapp/dashboard/{metrics,queries}.py
worker/gradeapp/export/csv_export.py
worker/gradeapp/audit.py
worker/gradeapp/tasks/{app,jobs}.py
worker/tests/...
web/                              Next.js app
web/e2e/demo.spec.ts
```

## Shared interfaces (all tasks)

```python
# gradeapp/config.py
@dataclass(frozen=True)
class Settings:
    admin_database_url: str      # env ADMIN_DATABASE_URL, owner role "gradeapp"
    app_database_url: str        # env APP_DATABASE_URL, role "gradeapp_app"
    redis_url: str               # REDIS_URL, default redis://localhost:6379/0
    data_dir: Path               # DATA_DIR, default ./data
    jwt_secret: str              # JWT_SECRET
    reader_mode: Literal["fake", "real"]   # READER_MODE, default "fake"
    mathpix_app_id: str | None; mathpix_app_key: str | None; anthropic_api_key: str | None
    claude_model: str            # CLAUDE_MODEL, default "claude-sonnet-5-5"
    batch_api_min_requests: int  # default 200
    tasks_eager: bool            # TASKS_EAGER, default False
    fake_error_rate: float       # FAKE_ERROR_RATE, default 0.08
    gate_min_decisions: int = 50; gate_min_agreement: float = 0.95
    gate_spot_rate: int = 10; gate_demote_window: int = 20; gate_demote_disagreements: int = 2
    evidence_min_parts: int = 2
def get_settings() -> Settings   # cached; validates real-mode keys (raises ConfigError)

# gradeapp/printing/layout.py
Rect = tuple[float, float, float, float]   # x0, y0, x1, y1 in points, top-left origin
@dataclass(frozen=True)
class BoxSpec:
    id: str; page: int; kind: Literal["mc", "final", "work"]; rect: Rect
    choices: int = 5; question_label: str = ""
```

---

### Task 1: Repository base, settings, storage, database migrations, row-level security

**Files:**
- Create: `Makefile`, `scripts/dev_db.sh`, `.gitignore`, `worker/pyproject.toml`, `worker/gradeapp/__init__.py`, `worker/gradeapp/config.py`, `worker/gradeapp/storage.py`, `worker/gradeapp/db/{__init__,migrate,conn}.py`, `worker/migrations/001_schema.sql`
- Test: `worker/tests/conftest.py`, `worker/tests/test_rls.py`, `worker/tests/test_storage.py`

**Interfaces:**
- Produces:
  - `Settings`, `get_settings()` (above).
  - `apply_migrations(admin_url: str) -> list[str]` — applies `worker/migrations/*.sql` in name order, records them in `app.schema_migrations`, returns names applied.
  - `teacher_tx(teacher_id: UUID) -> ContextManager[psycopg.Connection]` — app-role connection, one transaction, `SET LOCAL app.teacher_id`; rows as dicts.
  - `admin_tx() -> ContextManager[psycopg.Connection]` — owner role; only for auth lookup, migrations, retention, tests.
  - `FileStore` protocol: `put(key: str, data: bytes) -> str`, `get(key: str) -> bytes`, `delete(key: str) -> None`, `exists(key: str) -> bool`; `LocalFileStore(root: Path)`; `get_store() -> FileStore`.
  - Test fixtures in `conftest.py`: `settings`, `db` (fresh database `gradeapp_test` per session, migrated), `make_teacher(email) -> UUID`, `teacher_a`, `teacher_b`.
  - Schema `001_schema.sql`: schema `app`, function `app.current_teacher_id()`, and **every table of spec section 7** with the fields there and in spec section 18. Enum-like columns are `text` with `CHECK` constraints listing the values from the spec. `roster.student_code` unique per class; `copies.copy_code` unique. Grants to `gradeapp_app`.

- [ ] **Step 1:** Write `scripts/dev_db.sh`: start the local Postgres 16 cluster if down (`pg_ctlcluster 16 main start`), create roles `gradeapp` (owner, password `gradeapp`) and `gradeapp_app` (login, password `gradeapp_app`, `NOBYPASSRLS`), create databases `gradeapp` and `gradeapp_test` owned by `gradeapp`. Idempotent. Makefile targets: `setup` (venv in `worker/.venv`, `pip install -e worker[dev]`), `db` (runs the script), `migrate`, `test` (`cd worker && .venv/bin/pytest -q`). `.gitignore`: `.venv`, `node_modules`, `.next`, `data/`, `__pycache__`.
- [ ] **Step 2: Write failing tests** in `test_rls.py`:

```python
def test_teacher_cannot_read_other_teachers_class(db, teacher_a, teacher_b):
    with teacher_tx(teacher_a) as c:
        c.execute("insert into classes (name, subject) values ('Algebra 1','math')")
    with teacher_tx(teacher_b) as c:
        assert c.execute("select count(*) as n from classes").fetchone()["n"] == 0

def test_teacher_cannot_insert_row_for_other_teacher(db, teacher_a, teacher_b):
    with pytest.raises(psycopg.errors.InsurmountableError | psycopg.Error):
        with teacher_tx(teacher_b) as c:
            c.execute("insert into classes (teacher_id, name, subject) values (%s,'X','math')", (teacher_a,))

def test_every_teacher_table_has_rls(db):
    # all tables in public except teachers and schema_migrations have relrowsecurity = true
    ...

def test_app_role_has_no_bypassrls(db): ...
def test_no_teacher_id_set_sees_nothing(db, teacher_a): ...  # app-role connection without SET LOCAL returns 0 rows
```
`test_storage.py`: put/get/exists/delete round trip; `put` with key containing `..` raises `ValueError`.
- [ ] **Step 3:** Run `make db setup test` → tests fail (no schema).
- [ ] **Step 4:** Implement config, storage, migrate, conn, `001_schema.sql`.
- [ ] **Step 5:** Run `make test` → all pass. Run `make migrate` twice → second run applies nothing.
- [ ] **Step 6: Commit** `feat: base repository, schema, row-level security`.

### Task 2: Sign-in, API skeleton, classes, roster import, skills

**Files:**
- Create: `worker/gradeapp/auth.py`, `worker/gradeapp/audit.py`, `worker/gradeapp/api/{__init__,app,deps,schemas}.py`, `worker/gradeapp/api/routes_auth.py`, `worker/gradeapp/api/routes_classes.py`
- Test: `worker/tests/api/test_auth.py`, `worker/tests/api/test_classes.py`

**Interfaces:**
- Consumes: Task 1 `teacher_tx`, `admin_tx`, `get_settings`.
- Produces:
  - `create_app() -> FastAPI`; `uvicorn gradeapp.api.app:create_app --factory`.
  - `deps.current_teacher(request) -> UUID` (cookie `ga_session`, HS256 JWT, 7-day expiry); `deps.tx` dependency yielding `teacher_tx(current_teacher)`.
  - `audit.log(conn, actor: UUID, entity: str, entity_id: UUID, field: str, old: Any, new: Any) -> None`.
  - `new_student_code() -> str` (8 chars, Crockford base32 alphabet `0123456789ABCDEFGHJKMNPQRSTVWXYZ`).
  - Fixture `client_a`, `client_b`: `TestClient` signed in as two teachers (add to `conftest.py`).
  - Endpoints: `POST /api/auth/signup {email,password,display_name}`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `PATCH /api/settings {scan_retention_days}`, `GET /api/system → {reader_mode}`, `GET|POST /api/classes {name,subject}`, `GET|PATCH /api/classes/{id} {meets_target_pct}`, `POST /api/classes/{id}/roster` (multipart `file`), `GET /api/classes/{id}/roster → [{student_code,name,external_id}]`, `GET|POST /api/skills {name}`.

- [ ] **Step 1: Write failing tests:**

```python
def test_signup_login_me(client): ...  # signup → 200, cookie set; me returns email
def test_wrong_password_401(client): ...
def test_password_stored_as_argon2(db): ...  # teachers.password_hash startswith "$argon2"
def test_roster_import_handles_bom_spaces_blank_lines_and_duplicate_names(client_a):
    csv = "﻿name,external_id\n  Ana Diaz , 17\n\nAna Diaz,18\n"
    r = client_a.post(f"/api/classes/{cid}/roster", files={"file": ("r.csv", csv.encode())})
    assert r.json()["added"] == 2
    codes = [s["student_code"] for s in client_a.get(f"/api/classes/{cid}/roster").json()]
    assert len(set(codes)) == 2 and all(len(c) == 8 for c in codes)
def test_roster_without_name_column_400(client_a):
    assert r.status_code == 400 and r.json()["detail"] == "CSV needs a 'name' column"
def test_reimport_keeps_existing_codes(client_a): ...  # same name+external_id → not added again
def test_class_of_other_teacher_404(client_a, client_b): ...
def test_meets_target_null_until_set(client_a): ...
def test_system_reports_fake_mode(client_a): assert ...json() == {"reader_mode": "fake"}
```
- [ ] **Step 2:** Run `make test` → new tests fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run `make test` → pass.
- [ ] **Step 5: Commit** `feat: sign-in, classes, roster import`.

### Task 3: Printing — frame geometry, master PDF, student copies, QR payload

**Files:**
- Create: `worker/gradeapp/printing/{__init__,layout,master,render}.py`
- Test: `worker/tests/printing/test_layout.py`, `worker/tests/printing/test_render.py`, `worker/tests/fixtures/make_fixtures.py` (makes a 2-page Letter question PDF with PyMuPDF)

**Interfaces:**
- Produces:
  - `layout.MM = 72 / 25.4`; `layout.marker_rects(page_w, page_h) -> list[Rect]` (IDs 0–3 order); `layout.qr_rect(page_w, page_h) -> Rect` (bottom-center, 22 mm square, above the bottom markers' row is not required — it must not overlap them); `layout.instruction_rect(page_w, page_h) -> Rect` (top band between top markers); `layout.safe_area(page_w, page_h) -> Rect` (inside all frame zones with 4 mm gap); `layout.frame_zones(page_w, page_h) -> list[Rect]`.
  - `layout.validate_box(rect: Rect, page_w: float, page_h: float) -> None` raises `BoxError("Box touches the page frame")` if the box is not fully inside `safe_area`.
  - `layout.bubble_centers(rect: Rect, choices: int) -> list[tuple[float, float, float]]` — (cx, cy, r) in points, evenly spaced along the longer side, r = min(0.4 × slot width, 0.4 × box height, 9 pt).
  - `master.make_master(source_pdf: bytes) -> bytes` — same page size; each source page scaled (aspect kept) into `safe_area` and centered; raises `PdfError("File is not a readable PDF")` for non-PDF or 0 pages.
  - `render.qr_payload(test_id: str, version: int, page: int, copy_code: str) -> str`; `render.parse_qr_payload(s: str) -> QrData | None` (`QrData(test_id, version, page, copy_code)`).
  - `render.render_copy(master_pdf: bytes, boxes: list[BoxSpec], test_id: str, version: int, copy_code: str) -> bytes` — draws markers (images from `cv2.aruco.generateImageMarker`), QR (`segno`), instruction line "Write in dark pen. Write your final answer in the box.", bubbles with letters for `mc`, thin border for `final`, small label "Work" for `work`.
  - `render.class_set(copies: list[bytes]) -> bytes` — concatenation.

- [ ] **Step 1: Write failing tests:**

```python
def test_frame_zones_do_not_overlap_safe_area(): ...  # Letter 612x792 and A4 595x842
def test_validate_box_rejects_box_in_qr_zone(): ...
def test_bubble_centers_five_even(): c = bubble_centers((100,100,300,130),5); assert len(c)==5 and all spacing equal ±0.01
def test_make_master_rejects_non_pdf(): with pytest.raises(PdfError, match="File is not a readable PDF"): make_master(b"hello")
def test_make_master_keeps_page_count_and_size(question_pdf): ...
def test_qr_payload_round_trip(): assert parse_qr_payload(qr_payload("t1",2,3,"ABCD2345")) == QrData("t1",2,3,"ABCD2345")
def test_parse_qr_payload_rejects_other_format(): assert parse_qr_payload("hello") is None
def test_render_copy_has_four_markers_and_qr(question_pdf):
    # render page 1 at 300 DPI; cv2.aruco detects ids {0,1,2,3}; cv2.QRCodeDetector decodes the payload
def test_render_copy_contains_no_student_name(): ...  # page text has no roster name (render_copy takes no name parameter)
```
- [ ] **Step 2:** Run `pytest tests/printing -q` → fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: printed test format`.

### Task 4: Truth QR and synthetic scan maker

**Files:**
- Create: `worker/gradeapp/truthqr.py`, `worker/gradeapp/devtools/{__init__,synth}.py`
- Test: `worker/tests/devtools/test_synth.py`

**Interfaces:**
- Consumes: Task 3 `render_copy`, `bubble_centers`, `BoxSpec`.
- Produces:
  - `truthqr.encode(data: dict) -> segno.QRCode`; `truthqr.decode(png: bytes) -> dict | None` (finds one QR in the image whose text starts with `GT1|`, payload `GT1|<json>`).
  - Answer specs: `McAnswer(letter: str | None, mode: Literal["clean","double","erased","blank"] = "clean", second: str | None = None)`; `FinalAnswer(latex: str | None, unit: str | None = None)` (`latex=None` = blank); `WorkAnswer(steps: list[str] | None, flaky: bool = False)` (`None` = blank). Step strings starting with `~` mean "wrong value, consistent method".
  - `synth.fill_copy(copy_pdf: bytes, boxes: list[BoxSpec], answers: dict[str, McAnswer | FinalAnswer | WorkAnswer]) -> bytes` — mc: filled disk (90% of r) for `clean`; two disks for `double`; a 30%-gray disk for `erased`; nothing for `blank`. final/work: readable text (Helvetica-Oblique) plus a truth QR (`{"latex","unit"}` or `{"steps","flaky"}`) at the right side of the box, max 60% of box height.
  - `synth.scanify(pdf: bytes, seed: int, max_rotate_deg: float = 2.0, noise: float = 0.03, rotate_180_pages: set[int] = frozenset()) -> bytes` — render 300 DPI grayscale, rotate, add noise, small scale change (±1.5%), write back as image-only PDF.
  - `synth.make_batch(copies: list[bytes], seed: int, shuffle: bool = True, drop: set[tuple[int,int]] = frozenset()) -> bytes` — `drop` holds (copy index, page) pairs to leave out.

- [ ] **Step 1: Write failing tests:** truth QR round trip on a rendered PNG; `fill_copy` + `scanify` output has the same page count; a page rendered from `scanify` output still shows 4 ArUco markers; `make_batch(drop={(0,2)})` has one page fewer; `scanify` with the same seed gives the same bytes.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: synthetic scan maker`.

### Task 5: Scanning — pages, alignment, QR, crops, blank check, bubbles, page checks

**Files:**
- Create: `worker/gradeapp/scanning/{__init__,pages,align,qr,crop,marks,checks}.py`
- Test: `worker/tests/scanning/test_align.py`, `test_marks.py`, `test_checks.py`

**Interfaces:**
- Consumes: Task 3 layout; Task 4 synth (tests only).
- Produces:
  - `pages.render_scan_pages(pdf: bytes, dpi: int = 300) -> list[np.ndarray]` (uint8 grayscale); raises `PdfError("File is not a readable PDF")`.
  - `align.align_page(img: np.ndarray, page_w: float, page_h: float, dpi: int = 300) -> AlignResult(image: np.ndarray | None, markers_found: int, error_px: float, ok: bool)` — 4 markers: homography; 3: affine; <3: `ok=False`. `ok` also needs `error_px ≤ 4.0`. Uses marker IDs, so 180° rotation aligns.
  - `qr.read_qr(img: np.ndarray) -> str | None` — `pyzbar` if importable, else OpenCV `QRCodeDetector`; on the aligned image's `qr_rect` region first, then the full image.
  - `crop.crop_box(aligned: np.ndarray, rect: Rect, dpi: int = 300, pad_mm: float = 2.0) -> np.ndarray`; `crop.to_png(img) -> bytes`.
  - `marks.ink_ratio(crop: np.ndarray, border_px: int) -> float`; `marks.is_blank(crop: np.ndarray, dpi: int = 300) -> bool` (threshold 0.004 after a 3 mm inner margin is removed; tune with synthetic tests).
  - `marks.bubble_fills(aligned: np.ndarray, rect: Rect, choices: int, dpi: int = 300) -> list[float]` (inner disk 70% of r).
  - `marks.classify_bubbles(fills: list[float]) -> BubbleResult(letter: str | None, filled: list[str], ambiguous: list[str])` — `letter` set only if exactly one filled and none ambiguous.
  - `marks.column_darkness_choice(crop: np.ndarray, choices: int) -> str | None` — the second, different bubble method (darkest column, needs ≥ 1.6× the median column).
  - `checks.PageInfo(index: int, qr: QrData | None, align_ok: bool)`; `checks.page_flags(pages: list[PageInfo], test_id: str, version: int, page_count: int, copy_students: dict[str, str | None]) -> dict[int, str]` — values `ok`, `missing_qr`, `bad_alignment`, `wrong_test`, `wrong_version`, `duplicate`, `duplicate_student`; plus `checks.missing_pages(...) -> list[tuple[str, int]]` (copy code, page).

- [ ] **Step 1: Write failing tests:**

```python
def test_align_synthetic_page_error_small(scanned_page): r = align_page(...); assert r.ok and r.error_px <= 4.0
def test_align_page_rotated_180(scanned_rotated): assert align_page(...).ok  # Review Focus 2
def test_align_fails_with_two_markers(): ...  # cover two corners → ok False, markers_found == 2
def test_qr_read_after_alignment(): ...
def test_blank_final_box_is_blank_and_written_box_is_not(): ...
def test_bubbles_clean_double_erased_blank():
    # clean B → letter "B"; double A,C → letter None, filled ["A","C"]; erased D → ambiguous ["D"]; blank → letter None, filled []
def test_column_darkness_agrees_on_clean(): ...
def test_flags_duplicate_wrong_test_wrong_version_missing(): ...
def test_duplicate_student_when_two_copies_of_one_student(): ...
```
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: scan alignment, crops, bubbles`.

### Task 6: Math check — LaTeX parse, reader agreement, standard form, units, rule evaluation

**Files:**
- Create: `worker/gradeapp/mathcheck/{__init__,parse,compare,evaluate}.py`
- Test: `worker/tests/mathcheck/test_parse.py`, `test_compare.py`, `test_evaluate.py`

**Interfaces:**
- Consumes: Task 8 rule field models (only the dataclasses `EquivalentForms`, `Rounding`, `Units`; if Task 8 is not merged yet, define them in `gradeapp/rules/models.py` exactly as Task 8 lists them).
- Produces:
  - `parse.split_unit(latex: str) -> tuple[str, str | None]` — handles `\text{m/s}`, `\mathrm{kg}`, `\,\text{cm}^2`, trailing plain units (`12 m`).
  - `parse.parse_math(latex: str) -> sympy.Expr` — raises `MathParseError`. Normalize `\dfrac`→`\frac`, `\cdot`, `\times`, `{,}` decimal comma.
  - `compare.readings_agree(a: str | None, b: str | None) -> bool` — both parse and `simplify(ea - eb) == 0` and units are equal by Pint; False on any parse error.
  - `compare.standard_form(latex: str) -> StandardForm(key: str, value: float | None, unit: str | None, decimals: int | None, sig_figs: int | None, is_simplified: bool, is_decimal: bool)` — `key` = `sympy.srepr(nsimplify(simplify(e), rational=True))` for exact forms; unit = Pint base-unit string.
  - `evaluate.evaluate(student: StandardForm, key: StandardForm, eq: EquivalentForms | None, rounding: Rounding | None, units: Units | None) -> Evaluation(correct: bool, penalties: list[Penalty])`, `Penalty(kind: Literal["units","rounding"], points: float)`. Unit conversion: `12 cm` equals `0.12 m`.

- [ ] **Step 1: Write failing tests** (exact values):

```python
@pytest.mark.parametrize("a,b,agree", [
  (r"\frac{1}{3}", r"\frac{2}{6}", True), (r"x^2+2x+1", r"(x+1)^2", True),
  (r"\frac{1}{3}", r"0.333", False), (r"12\,\text{m/s}", r"12 \mathrm{m}/\mathrm{s}", True),
  (r"\frac{1}{", r"\frac{1}{", False)])   # last row: Review Focus 3
def test_readings_agree(a, b, agree): ...
def test_decimal_accepted_for_fraction_within_tolerance():
    ev = evaluate(sf("0.333"), sf(r"\frac{1}{3}"), EquivalentForms(True, 0.001, True), None, None); assert ev.correct
def test_decimal_rejected_when_rule_off(): ...
def test_unsimplified_fraction_rejected_when_rule_off(): evaluate(sf(r"\frac{2}{6}"), sf(r"\frac{1}{3}"), EquivalentForms(False,0,False),...).correct is False
def test_rounding_penalty_wrong_decimal_places(): key 3.14, student 3.1416, Rounding("decimal_places",2,0.5) → correct True, penalties [Penalty("rounding",0.5)]
def test_units_missing_penalty(): key "12 m/s", student "12", Units(True,1,1) → correct True, penalties [Penalty("units",1)]
def test_units_converted_equal(): "1200 cm" vs "12 m" → correct True, no penalties
def test_wrong_unit_dimension_penalty(): "12 kg" vs "12 m" → penalties [Penalty("units",1)]
```
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: math check`.

### Task 7: Readers — interfaces, fake readers, factory

**Files:**
- Create: `worker/gradeapp/readers/{__init__,base,fake,factory}.py`
- Test: `worker/tests/readers/test_fake.py`, `test_factory.py`, `test_privacy.py`

**Interfaces:**
- Consumes: Task 4 `truthqr.decode`; Task 5 `marks.column_darkness_choice`.
- Produces (`base.py`):

```python
@dataclass
class ReaderResult: value: str | None; raw: dict
@dataclass
class KeyReading: answer_latex: str | None; unit: str | None; steps: list[str]; points: float | None; notes: str | None
@dataclass
class PartSpec: id: str; name: str; points: float
@dataclass
class QuestionSpec: label: str; correct_answer: str; correct_unit: str | None; expected_steps: list[str]
@dataclass
class RunResult: points_by_part: dict[str, float]; error_label: str | None; error_step: int | None
class MathReader(Protocol):    name: str; def read_math(self, crop_png: bytes) -> ReaderResult
class ChoiceReader(Protocol):  name: str; def read_choice(self, crop_png: bytes, choices: int) -> ReaderResult
class KeyReader(Protocol):     def read_key_question(self, final_png: bytes, work_png: bytes | None) -> KeyReading
class PartialGrader(Protocol): def grade(self, work_png: bytes | None, final_latex: str | None, question: QuestionSpec,
                                       parts: list[PartSpec], text_rules: list[str], follow_through: bool, run: int) -> RunResult
@dataclass
class ReaderSet: math_a: MathReader; math_b: MathReader; choice: ChoiceReader; key: KeyReader; grader: PartialGrader
```
  - `fake.FakeMathReader(name: str, error_rate: float, seed: int)` — decodes truth QR; with probability `error_rate` (seeded by `sha256(crop_png) + name + seed`) changes one digit or drops one exponent. `factory` makes `fake_mathpix` with `fake_error_rate` and `fake_claude` with 0.
  - `fake.FakeChoiceReader` (uses `column_darkness_choice`), `fake.FakeKeyReader`, `fake.FakePartialGrader` — part i (order) gets full points if student step i equals key step i (strip, lowercase, collapse spaces); a `~` step gets the points only when `follow_through=True`; `flaky=True` → run 2 gives 0 to the first part with points.
  - `factory.get_readers(settings: Settings) -> ReaderSet` — `fake` → fakes; `real` → Task 9 classes.
- Privacy test: every method signature has no parameter whose name contains `student`, `copy`, `name`, or `code` (inspect); and `FakePartialGrader.grade` gets only the fields above.

- [ ] **Step 1: Write failing tests:** fake math reader returns the truth latex at error rate 0; with error rate 1.0 the result differs from truth; same input gives the same result twice; fake choice reader returns "B" for a clean B crop; fake partial grader with steps equal → full points, with `~` step → 0 without follow-through and full with it, flaky → runs 1 and 2 differ; privacy signature test.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: reader interfaces and fake readers`.

### Task 8: Rules — field models, precedence, clarification generator, rule store

**Files:**
- Create: `worker/gradeapp/rules/{__init__,models,resolve,clarify,repo}.py`
- Test: `worker/tests/rules/test_resolve.py`, `test_clarify.py`, `test_repo.py`

**Interfaces:**
- Produces:
  - `models.py` (pydantic v2, frozen): `EquivalentForms(accept_decimal_for_fraction: bool, decimal_tolerance: float, accept_unsimplified: bool)`, `Rounding(mode: Literal["decimal_places","sig_figs","none"], digits: int, penalty_points: float)`, `Units(required: bool, missing_penalty: float, wrong_penalty: float)`, `FollowThrough(enabled: bool)`, `NoWork(full_points: bool, points_if_not_full: float)`, `McMarks(multiple_filled: Literal["zero","teacher"], ambiguous: Literal["use_darkest","teacher"])`. `RULE_KINDS: dict[str, type[BaseModel]]` keyed `equivalent_forms, rounding, units, follow_through, no_work, mc_marks`. `Scope = Literal["question","test","subject","teacher"]`. `RuleRecord(id, scope, scope_ref: str | None, kind: str, fields: dict | None, text: str | None, active: bool)`.
  - `resolve.resolve(rules: list[RuleRecord], kind: str, question_id: str, test_id: str, subject: str) -> Resolved(rule: RuleRecord | None, overrides_default: bool)` — narrowest active structured rule wins; `overrides_default` True when the winner is narrower than an existing teacher-default rule of the same kind.
  - `resolve.resolve_all(rules, question_id, test_id, subject) -> ResolvedRules` with attributes `equivalent_forms, rounding, units, follow_through, no_work, mc_marks` (parsed models or None) and `text_rules: list[str]` (active text rules of all scopes that apply).
  - `clarify.QuestionCtx(id, label, type: Literal["mc","computational"], points: float, correct_answer: str | None, correct_unit: str | None, rubric_parts: list[tuple[str, str | None]])` (part id, skill id); `clarify.ClarificationDraft(topic, question_id: str | None, scope: Scope, prompt: str)`.
  - `clarify.generate_clarifications(test_id: str, subject: str, questions: list[QuestionCtx], rules: list[RuleRecord]) -> list[ClarificationDraft]` — exactly the "applies when" table in spec §11.1; teacher-default topics appear at most once per test; prompts are the source document's example questions with the question label filled in (for example "Q7: how many points for setup, method, and arithmetic?").
  - `repo.list_rules(conn) -> list[RuleRecord]`, `repo.create_rule(conn, scope, scope_ref, kind, fields=None, text=None, source_example=None) -> RuleRecord` (validates `fields` with `RULE_KINDS[kind]`), `repo.update_rule(conn, rule_id, **changes)`.

- [ ] **Step 1: Write failing tests:** precedence question > test > subject > teacher; inactive rule ignored; `overrides_default` true for question rule over teacher default; generator asks "units" only when the key has a unit; asks rounding only for decimal key; asks no teacher-default topic that a rule already covers; asks "points split" for a 4-point computational question with one rubric part; asks "skill tag" for each part without a skill; a second test of the same teacher with all defaults saved asks only per-question topics (this is the "fewer questions" goal); `create_rule` with bad fields raises `ValueError`.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: rules and clarification generator`.

### Task 9: Real readers — Mathpix, Claude, Message Batches

**Files:**
- Create: `worker/gradeapp/readers/{mathpix,claude,batch}.py`; Modify: `worker/gradeapp/readers/factory.py`
- Test: `worker/tests/readers/test_mathpix.py`, `test_claude.py`

**Interfaces:**
- Consumes: Task 7 `base.py`.
- Produces: `MathpixReader(app_id, app_key, client: httpx.Client | None = None)` (POST `https://api.mathpix.com/v3/text`, `src` = data URI, `formats=["latex_styled"]`); `ClaudeMathReader`, `ClaudeChoiceReader`, `ClaudeKeyReader`, `ClaudePartialGrader(api_key, model, client=None)` using `anthropic.Anthropic` messages with an image block and a strict JSON output (use tool-forced output or JSON schema output); `batch.submit_partial_batch(client, requests: list[BatchRequest]) -> str` and `batch.collect(client, batch_id) -> dict[str, RunResult]`.
- Before writing Claude code, invoke the `claude-api` skill and follow it for the current SDK calls.
- Prompts contain only: the crop image, question label, key answer, expected steps, rubric parts, text rules, follow-through flag. Never a student identifier.

- [ ] **Step 1: Write failing tests** with mocked HTTP (`httpx.MockTransport` for Mathpix; a fake `anthropic` client object): request body has the image and no student code; JSON parsing of a good response; malformed response → `ReaderResult(None, raw)` (not an exception); `get_settings()` with `READER_MODE=real` and no keys raises `ConfigError` naming the missing variables.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: Mathpix and Claude readers`.

### Task 10: Tests API — upload, master pages, layout editor data, print, new version

**Files:**
- Create: `worker/gradeapp/api/routes_tests.py`, `worker/gradeapp/tasks/{__init__,app,jobs}.py`
- Test: `worker/tests/api/test_tests.py`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces:
  - Celery app `gradeapp.tasks.app.celery`; `jobs.run(task, *args)` — calls inline when `settings.tasks_eager`, else `.delay`. Tests set `TASKS_EAGER=1`.
  - Endpoints: `POST /api/classes/{id}/tests` (multipart `title`, `file`), `GET /api/classes/{id}/tests`, `GET /api/tests/{id}`, `GET /api/tests/{id}/pages/{n}.png` (master page at 100 DPI), `GET|PUT /api/tests/{id}/layout`, `POST /api/tests/{id}/print {extra_copies: int = 3}`, `GET /api/tests/{id}/print/class-set.pdf`, `GET /api/tests/{id}/print/key.pdf`, `POST /api/tests/{id}/new-version`.
  - Layout body: `{"questions": [{"label","group_label","type","points","boxes":[{"page","kind","rect":[x0,y0,x1,y1],"choices"}]}]}`. Validation (HTTP 422 with a message): mc question = exactly 1 `mc` box; computational = exactly 1 `final` box and 0–1 `work` box; `validate_box` for every box; boxes on one page must not overlap; points > 0. PUT replaces all questions and boxes; refused with 409 "Test is printed. Make a new version to change it." after print.
  - `jobs.make_print_pdfs(test_id, teacher_id)` — creates `copies` rows (one per roster student, `extra_copies` unassigned, one key), renders each, stores class set and key PDFs, status `printed`.
  - `new-version` copies the test, questions, boxes (version + 1, status `draft`).

- [ ] **Step 1: Write failing tests:** upload non-PDF → 400 "File is not a readable PDF" (Review Focus 5); upload good PDF → page_count 2; layout with a box in the QR zone → 422; mc question with 2 mc boxes → 422; print with 3 roster students and `extra_copies=2` → 6 copies (3 + 2 + 1 key), class-set PDF page count = 6 × page_count; PUT layout after print → 409; new-version → version 2, same questions; teacher B gets 404 for teacher A's test.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: test creation, layout, printing API`.

### Task 11: Scan ingest — batches, page checks, crops, readings, copy assignment

**Files:**
- Create: `worker/gradeapp/api/routes_batches.py`, `worker/gradeapp/ingest.py`; Modify: `worker/gradeapp/tasks/jobs.py`
- Test: `worker/tests/api/test_batches.py`, `worker/tests/test_ingest.py`

**Interfaces:**
- Consumes: Tasks 4, 5, 7, 10.
- Produces:
  - `ingest.ingest_batch(conn, batch_id: UUID, readers: ReaderSet, store: FileStore) -> None` — for each scan page: render, align, read QR, flag; save page image and crops; insert `pages`, `crops`; for each question of each copy: blank check, bubble fills, reader calls (`math_a`, `math_b` on `final` crops; `choice` on `mc` crops), insert `readings` and `answers` (`status` `blank` or `read`; `bubble_letter`; `work_blank` boolean column). Key batches (copy `is_key`) call `readers.key.read_key_question` and write the key fields into `questions` (only where the teacher has not edited them).
  - `batches.kind` column `key | students` (add in migration `002_batch_kind.sql` if not in 001).
  - Endpoints: `POST /api/tests/{id}/key-scan` (multipart), `POST /api/tests/{id}/batches` (multipart; refused 409 "Approve the key first" unless test status `ready` or `grading`), `GET /api/tests/{id}/batches`, `GET /api/batches/{id}` → `{status, counts, est_ai_requests, flags: [{page_id, page_index, flag, copy_code, page}] , missing: [{copy_code, page}]}`, `POST /api/batches/{id}/assign {copy_code, student_code}`, `POST /api/batches/{id}/resolve-page {page_id, action: "ignore"|"use"}`, `GET /api/crops/{id}.png`.
  - `est_ai_requests` = 2 × computational answers (readers) + 1 × mc answers + 3 × estimated wrong answers (use 30% of computational answers before grading).

- [ ] **Step 1: Write failing tests** (synthetic batch of 3 students, 2 pages, 1 mc + 1 computational question per page): all pages `ok`; a dropped page appears in `missing`; a page from another test → flag `wrong_test` (Review Focus 1); scan upload of non-PDF → 400 (Review Focus 5); blank final box → answer `blank`; readings exist for both math readers; no reader receives bytes that contain the QR (decode each crop PNG with `read_qr` → result never starts with `GA1|`); assign extra copy to a student → copy row updated, audit row written.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: scan ingest`.

### Task 12: Key stage API — key review, clarifications, rules, rubric parts, ready

**Files:**
- Create: `worker/gradeapp/api/routes_key.py`, `worker/gradeapp/api/routes_rules.py`
- Test: `worker/tests/api/test_key.py`

**Interfaces:**
- Consumes: Tasks 8, 11.
- Produces endpoints: `GET /api/tests/{id}/key` → `[{question_id, label, type, points, correct_answer, correct_unit, expected_steps, notes, final_crop_id, work_crop_id, teacher_edited}]`; `PATCH /api/questions/{id}` (writes audit; sets `teacher_edited`); `POST /api/tests/{id}/clarifications/generate` (runs `generate_clarifications`, inserts new `open` rows, skips topics already open); `GET /api/tests/{id}/clarifications`; `POST /api/clarifications/{id}/answer {scope, scope_ref?, fields?, text?, source_example?}` → creates rule, marks clarification `answered`; `GET|PUT /api/questions/{id}/rubric-parts [{name, points, skill_id}]`; `GET /api/rules` → each rule with `overrides_default`; `POST /api/rules`; `PATCH /api/rules/{id}`; `POST /api/tests/{id}/ready`.
- `ready` refuses (409 with a list of reasons) if: any open clarification; any question with no correct answer; any rubric part with no skill; parts do not sum to question points. A question with no rubric parts gets one part "Answer" with all points at `ready` time only if it has a skill from a "skill tag" answer — otherwise refuse.

- [ ] **Step 1: Write failing tests:** key scan of a filled key → key fields filled from truth QR; teacher edit → `teacher_edited` true and audit row; first test asks teacher-default topics; after answering, a second test (same teacher) generates no teacher-default topics; `ready` with an open clarification → 409 listing it; `ready` after all answered → status `ready`.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: answer-key stage`.

### Task 13: Gate state machine

**Files:**
- Create: `worker/gradeapp/gate/{__init__,machine,repo}.py`
- Test: `worker/tests/gate/test_machine.py`

**Interfaces:**
- Produces:
  - `machine.GateConfig(min_decisions=50, min_agreement=0.95, spot_rate=10, demote_window=20, demote_disagreements=2)`, `GateConfig.from_settings(s)`.
  - `machine.GateState(state: Literal["review","auto","demoted"], decisions: int, agreements: int, spot_history: tuple[bool, ...], demoted_reason: str | None)`; `GateState.initial()`.
  - `machine.record(st: GateState, agreed: bool, spot_check: bool, cfg: GateConfig) -> GateState` — in `review`/`demoted`, count; promote when `decisions >= min_decisions and agreements/decisions >= min_agreement`. In `auto`, only spot checks count: append to `spot_history` (keep last `demote_window`); demote when disagreements in history ≥ `demote_disagreements`; on demotion reset counts and history, set `demoted_reason` = "2 of the last 20 spot checks disagreed".
  - `machine.is_spot_check(answer_id: str, cfg) -> bool` — `int(sha256(answer_id).hexdigest(), 16) % spot_rate == 0`.
  - `machine.Signals(readers_agree: bool, runs_agree: bool, rule_covered: bool)`; `machine.can_auto(st: GateState, sig: Signals) -> bool`.
  - `repo.get_state(conn, kind) -> GateState`, `repo.save_state(conn, kind, st)`, `repo.list_states(conn) -> list[tuple[str, GateState]]`.
  - Decision kinds: `mc_letter`, `computational_correct`, `partial_credit`.

- [ ] **Step 1: Write failing tests:** 49 agreed → still `review`; 50 agreed → `auto`; 50 with 3 disagreements (94%) → `review`; in `auto` 1 disagreement in 20 spot checks → `auto`, 2 → `demoted` with counts 0; `demoted` → `auto` again after 50 new agreed; non-spot decisions in `auto` do not change counts; `can_auto` false when any signal false; spot check rate over 10 000 UUIDs within 9–11%.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: auto-grade gate`.

### Task 14: Grading logic — multiple choice, computational, groups, partial credit (pure)

**Files:**
- Create: `worker/gradeapp/grading/{__init__,mc,computational,partial}.py`
- Test: `worker/tests/grading/test_mc.py`, `test_computational.py`, `test_partial.py`

**Interfaces:**
- Consumes: Tasks 5 (`BubbleResult`), 6, 7, 8.
- Produces:
  - `mc.grade_mc(cv: BubbleResult, reader_letter: str | None, key_letter: str, points: float, rule: McMarks | None) -> McOutcome(letter: str | None, points: float | None, review_reason: str | None, blank: bool, readers_agree: bool)` — blank when no filled and no ambiguous and reader none; agreement → points; double with rule `zero` → 0 points, no review; ambiguous with `use_darkest` → darkest letter; otherwise `review_reason="mc_conflict"`.
  - `computational.read_final(a: str | None, b: str | None) -> ReadOutcome(agreed: bool, latex: str | None)` — uses `readings_agree`.
  - `computational.group_key(sf: StandardForm) -> str` = `sf.key + "|" + (sf.unit or "")`.
  - `computational.score_correct(parts: list[PartSpec], penalties: list[Penalty], work_blank: bool, no_work: NoWork | None) -> dict[str, float]` — full points per part; penalties taken from the last parts first, never below 0; no-work rule: if `work_blank` and rule `full_points=False`, total = `points_if_not_full` (spread from the first part).
  - `partial.run_partial(grader: PartialGrader, runs: int = 3, **grade_kwargs) -> PartialOutcome(agreed: bool, points_by_part: dict[str, float] | None, error_label: str | None, error_step: int | None, runs: list[RunResult])` — `agreed` when all runs give equal `points_by_part`.

- [ ] **Step 1: Write failing tests:** mc agreement correct/incorrect; reader disagreement → `mc_conflict`; double + `zero` → 0; unparseable both readings → `ReadOutcome(False, None)` (Review Focus 3); `group_key` equal for `\frac{2}{4}` and `\frac{1}{2}` when standard form equal; units penalty 1 on a 3-part 4-point question → last part loses 1; penalty larger than part points spreads to earlier parts; flaky grader → `agreed=False`.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: grading logic`.

### Task 15: Grading pipeline, review queue, decisions, error labels, regrade

**Files:**
- Create: `worker/gradeapp/grading/{pipeline,regrade}.py`, `worker/gradeapp/api/routes_review.py`; Modify: `worker/gradeapp/tasks/jobs.py`
- Test: `worker/tests/grading/test_pipeline.py`, `worker/tests/api/test_review.py`

**Interfaces:**
- Consumes: Tasks 11–14.
- Produces:
  - `pipeline.grade_batch(conn, batch_id: UUID, readers: ReaderSet, cfg: GateConfig) -> GradeSummary(answers: int, auto_final: int, proposed: int, review_items: int)` — for each `read`/`blank` answer: apply Task 14 logic with `resolve_all` rules; build `answer_groups`; insert `grading_runs`, `scores` (`source='auto'`, `state` `final` if `can_auto` and not a spot check, else `proposed`; `needs_teacher` when a review reason exists), `review_items` (reason `reading_check`, `mc_conflict`, `run_disagreement`, `no_rule`, `review_state`, `spot_check`). Blank answers: 0 points, `final`, no review. Test status → `grading`.
  - `POST /api/batches/{id}/grade`; `GET /api/tests/{id}/review?reason=` → `{groups: [{group_id, question_label, standard_form, is_correct, size, error_label, items: [{review_item_id, answer_id, reason, crop_ids, readings, proposal: {part_id: points}, parts: [...]}]}]}` sorted by size, largest first; `POST /api/review-items/{id}/resolve {action: "accept"|"set", points_by_part?, latex?, letter?}`; `POST /api/answer-groups/{id}/accept`; `POST /api/answer-groups/{id}/label {label}`; `POST /api/tests/{id}/regrade`.
  - Resolve writes: `scores` (`confirmed` when accepted, `teacher` when changed; `state='final'`), one `decisions` row per answer (`ai_proposal`, `final_value`, `decision_kind`, `agreed`), gate `record`, `audit_log`. A `reading_check` resolve sets the reading, then grades that answer again.
  - `regrade.regrade_test(conn, test_id, readers, cfg)` — refuses when `approved`; deletes non-`teacher` scores and open review items; runs `grade_batch` per batch; does not touch gate counts.

- [ ] **Step 1: Write failing tests** (synthetic batch, 6 students, with 1 reader error, 1 double bubble, 1 flaky work area, 2 students with the same wrong answer): review contains exactly 1 `reading_check`, 1 `mc_conflict`, 1 `run_disagreement`; wrong group of size 2 listed before size-1 groups; group label applies to both answers; accepting a group writes 2 decisions; changing points writes `source='teacher'` and audit old/new; regrade keeps `teacher` scores; regrade after approve → 409; in `review` gate state nothing is `final` except blanks.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: grading pipeline and review`.

### Task 16: Approve, CSV export, gate API, scan retention

**Files:**
- Create: `worker/gradeapp/export/csv_export.py`, `worker/gradeapp/api/routes_export.py`, `worker/gradeapp/api/routes_gate.py`; Modify: `worker/gradeapp/tasks/jobs.py` (beat schedule)
- Test: `worker/tests/api/test_export.py`, `worker/tests/test_retention.py`

**Interfaces:**
- Produces: `POST /api/tests/{id}/approve` (409 "Open review items: N" when any open); `GET /api/tests/{id}/export.csv` (409 "Approve the test first" unless `approved`); `csv_export.gradebook_csv(conn, test_id) -> str` — header `student_name,student_code,<question labels in order>,total,possible`, one row per roster student with a graded copy, absent students' question cells empty; `GET /api/gate` → `[{decision_kind, state, decisions, agreements, agreement_rate, spot_checks, spot_disagreements, demoted_reason, thresholds}]` (all 3 kinds, initial state when no row); `jobs.delete_old_scans()` — admin connection; deletes stored page images and `pages.scan_file` for pages older than each teacher's `scan_retention_days`; keeps crops and scores; Celery beat daily 03:17.

- [ ] **Step 1: Write failing tests:** export before approve → 409; approve with open items → 409; after resolving all → approve → CSV header and totals exact for the fixture; gate endpoint lists 3 kinds; retention deletes a 91-day-old page image and keeps its crops.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: approval, export, gate API, retention`.

### Task 17: Dashboard metrics and API

**Files:**
- Create: `worker/gradeapp/dashboard/{__init__,metrics,queries}.py`, `worker/gradeapp/api/routes_dashboard.py`
- Test: `worker/tests/dashboard/test_metrics.py`, `worker/tests/api/test_dashboard.py`

**Interfaces:**
- Produces:
  - `metrics.ScoreRow(student_code, skill_id, rubric_part_id, test_id, earned: float, possible: float, test_date)`.
  - `metrics.skill_cell(rows: list[ScoreRow], target_pct: float | None, evidence_min: int) -> Cell(earned, possible, score_pct: float | None, parts: int, evidence: Literal["sufficient","limited","none"], meets: bool | None)` — `meets` is None when `target_pct` is None or evidence is not sufficient; `score_pct` None when `possible == 0`.
  - `metrics.skill_overview(rows, students: list[str], skills: list[str], target_pct, evidence_min) -> list[SkillSummary(skill_id, meets, below, limited, not_assessed, sufficient)]`.
  - Data: only `final` scores of `approved` tests (call: unapproved scores can still change).
  - Endpoints: `GET /api/classes/{id}/dashboard/skills` → `{target_set: bool, skills: [...]}`; `.../matrix` → `{students: [{student_code, name}], skills: [...], cells: {code: {skill_id: Cell}}}`; `.../errors` → `[{label, question_label, count, example_crop_ids (max 3)}]`; `GET /api/tests/{id}/dashboard/questions` → `[{label, type, mean_pct, choice_counts?, deductions_by_part, omissions}]`; `.../students/{code}` → `{skills: [{skill_id, latest: Cell, history: [{test_id, date, cell}]}], growth_available: bool}`; `.../skills/{skill_id}` → `{needs_review: [{student_code, name, cell, answers: [{question_label, crop_ids, points, possible}]}], questions: [...], evidence_counts}`.
  - `growth_available` true only when the student has scores on questions linked by `comparable_question_id`.

- [ ] **Step 1: Write failing tests:** a lost point counts only against its own part's skill; 1 part → `limited`, `meets` None; 0 possible → `score_pct` None, `none` (no division by zero); `target_pct` None → all `meets` None; overview counts (e.g. 26 students: 16 meet, 6 below, 2 limited, 2 not assessed) sum to 26; unapproved test scores are excluded; teacher B cannot read teacher A's dashboard.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat: dashboard metrics`.

### Task 18: Demo seed

**Files:**
- Create: `worker/gradeapp/devtools/demo.py`; Modify: `Makefile` (`demo` target)
- Test: `worker/tests/devtools/test_demo.py`

**Interfaces:**
- Produces: `demo.seed(reset: bool = True) -> DemoInfo(teacher_email="demo@example.com", password="demo-password", class_id, test_ids)`; `python -m gradeapp.devtools.demo`. Seeds: 1 teacher, class "Algebra 1 — Period 3" (subject `math`), 24 students with invented names, 3 tests (4 questions each: 2 mc, 2 computational with units/fractions; skills "Linear equations", "Fractions", "Units and rates", "Distributing a negative"), key filled and rules answered, synthetic batches with realistic mistakes (sign distribution errors in one group), test 1 and 2 reviewed (accept all proposals) and approved, test 3 left in review with open items. Uses the API through `TestClient` or the same service functions, never raw inserts that skip audit.

- [ ] **Step 1: Write failing test:** after `seed()`, the demo teacher can sign in; `GET /api/gate` shows at least one kind in `auto`; dashboard skills have `target_set` true (demo sets 75%); test 3 has open review items.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass; `make demo` prints the sign-in details.
- [ ] **Step 5: Commit** `feat: demo seed`.

### Task 19: Web base — scaffold, API types, sign-in, classes, roster, banner, settings

**Files:**
- Create: `web/` (Next.js App Router, TypeScript, Tailwind), `web/next.config.ts` (rewrite `/api/:path*` → `http://localhost:8000/api/:path*`), `web/lib/api.ts` (typed fetch on generated types), `web/lib/api-types.ts` (generated by `npm run gen:api` from `http://localhost:8000/openapi.json`, committed), `web/components/FakeBanner.tsx`, `web/app/{login,signup}/page.tsx`, `web/app/page.tsx` (classes), `web/app/classes/[id]/page.tsx` (roster import, tests list, meets-target setting), `web/app/settings/page.tsx`; Modify: `Makefile` (`dev`: Redis, uvicorn on 8000, Celery worker, `next dev` on 3000)
- Test: `web/e2e/base.spec.ts` (Playwright), `npm run typecheck`, `npm run lint`

**Interfaces:**
- Consumes: Task 2 endpoints.
- Produces: `api.get<T>(path)`, `api.post<T>(path, body)`, `api.upload<T>(path, form)`; layout with header (class list, Gate, Rules, Settings, sign out) and `FakeBanner` (shown when `/api/system` says `fake`, exact text from Global Constraints). Plain neutral look: system font stack, gray/white, one accent for buttons. Each status color also has a text label.

- [ ] **Step 1: Write failing Playwright test:** sign up → see empty class list and the fake banner text; create class; upload roster CSV of 3 names → 3 rows with 8-character codes.
- [ ] **Step 2:** Run `cd web && npx playwright test e2e/base.spec.ts --trace off` (with API running) → fail.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → pass; `npm run typecheck` and `npm run lint` clean.
- [ ] **Step 5: Commit** `feat(web): base, sign-in, classes`.

### Task 20: Web — test upload, template editor, print

**Files:**
- Create: `web/app/tests/[id]/page.tsx` (status steps), `web/app/tests/[id]/template/page.tsx`, `web/components/TemplateEditor.tsx`, `web/app/tests/[id]/print/page.tsx`
- Test: `web/e2e/template.spec.ts`

**Interfaces:**
- Consumes: Task 10 endpoints.
- Produces: editor shows master page PNG; frame zones shaded gray and not drawable; drag to draw a box; side panel per question: label, group label, type, points, choice count; computational questions need a final box and may have a work box; save calls `PUT /layout` and shows 422 messages; print page: extra-copies input (default 3), print button, download links, and the scan tips text: "Scan at 300 DPI, grayscale, one PDF for each batch. Pen marks read better than pencil marks."

- [ ] **Step 1:** Write failing Playwright test: upload fixture PDF → draw one mc box and one final box → save → print → class-set link downloads a PDF.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass; typecheck clean.
- [ ] **Step 5: Commit** `feat(web): template editor and print`.

### Task 21: Web — key review, clarifications, rubric parts, batch upload and page checks

**Files:**
- Create: `web/app/tests/[id]/key/page.tsx`, `web/components/ClarificationCard.tsx`, `web/components/RubricEditor.tsx`, `web/app/tests/[id]/batches/page.tsx`
- Test: `web/e2e/key.spec.ts`

**Interfaces:**
- Consumes: Tasks 11, 12 endpoints.
- Produces: key page: upload key scan; each question shows final/work crops next to editable reading; clarification cards with structured fields per kind (from spec §11.2) plus "type a rule instead" text box and scope picker (default = asked scope); override notice "This question rule overrides your default"; rubric editor (parts, points, skill picker with "add skill"); "Ready to grade" button shows the 409 reasons. Batches page: upload, AI request estimate, page check table with flags and actions (assign extra copy to a roster student, ignore page), "Grade" button.

- [ ] **Step 1:** Write failing Playwright test using a demo-like fixture (seed via API): upload key scan → answer clarifications → set skills → Ready → upload student batch → see page checks → Grade.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat(web): key stage and batches`.

### Task 22: Web — review, approve and export, gate, rules

**Files:**
- Create: `web/app/tests/[id]/review/page.tsx`, `web/components/ReviewGroup.tsx`, `web/components/ReadingCheck.tsx`, `web/app/tests/[id]/approve/page.tsx`, `web/app/gate/page.tsx`, `web/app/rules/page.tsx`
- Test: `web/e2e/review.spec.ts`

**Interfaces:**
- Consumes: Tasks 12, 15, 16 endpoints.
- Produces: review page with reason filter tabs and counts; groups largest first; group "Accept all" and "Name this error" (one input, applies to group); item editor with points per rubric part; reading check shows crop, both readings (rendered with KaTeX), pick or type; approve page shows open count and Approve; export link only after approval; gate page table (kind, state with text label, counts, agreement %, thresholds, demotion reason); rules page lists rules by scope with active toggle.

- [ ] **Step 1:** Write failing Playwright test: on a graded fixture, resolve a reading check, label a group, accept all, approve, download CSV with the expected header.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat(web): review, approve, gate, rules`.

### Task 23: Web — dashboard

**Files:**
- Create: `web/app/classes/[id]/dashboard/page.tsx`, `web/app/classes/[id]/dashboard/skills/[skillId]/page.tsx`, `web/app/classes/[id]/students/[code]/page.tsx`, `web/app/tests/[id]/analysis/page.tsx`, `web/components/{SkillOverview,SkillMatrix,ErrorPatterns,QuestionAnalysis,SkillProfile}.tsx`
- Test: `web/e2e/dashboard.spec.ts`

**Interfaces:**
- Consumes: Task 17 endpoints.
- Before writing chart code, invoke the `dataviz` skill and follow it.
- Produces: class skill overview (horizontal stacked bars: meets / below / limited / not assessed, each with count text such as "16 of 26 students with sufficient evidence meet the target; 2 have limited evidence; 2 were not assessed"); student × skill matrix as an HTML grid (cell shows percent and a text label; gray for limited/none); error patterns with up to 3 crops; question analysis; student profile ("assessment history" unless `growth_available`); skill drill-down (the main interaction). When `target_set` is false, show "Set a target for this class to see who meets it" with a link to the class page. The overall grade is visible on the student profile but is not the main element.

- [ ] **Step 1:** Write failing Playwright test on the demo: open dashboard → click "Distributing a negative" → see students who need review with answer crops.
- [ ] **Step 2:** Run → fail. **Step 3:** Implement. **Step 4:** Run → pass.
- [ ] **Step 5: Commit** `feat(web): dashboard`.

### Task 24: End-to-end check and run guide

**Files:**
- Create: `web/e2e/demo.spec.ts`, `README.md`; Modify: `Makefile` (`e2e` target)
- Test: `make test`, `cd web && npm run typecheck && npm run lint`, `make e2e`

- [ ] **Step 1:** Write `demo.spec.ts`: `make demo` data → sign in as demo teacher → class page → test 3 review → resolve all → approve → export CSV → dashboard drill-down.
- [ ] **Step 2:** Run the full suite; fix only defects in scope.
- [ ] **Step 3:** `README.md` (plain English): what the app does, how to run (`make db setup migrate demo dev`), how to switch to real readers (env names), privacy notes, what is fake.
- [ ] **Step 4: Commit** `test: end-to-end demo flow; docs: run guide`.
