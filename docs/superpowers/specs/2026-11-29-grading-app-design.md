# AI test grading app: build design (version 1, "full app, thin")

Date: 2026-11-29. Source: `docs/source/ai-test-grading-app-design-document.md` (the owner's design document). This document does not repeat the source. It adds the decisions that are necessary to build the app. If this document and the source disagree, this document wins for the build. Each decision is marked **owner** (the owner decided it) or **call** (Claude decided it; the owner can change it).

## 1. Intent

The app grades printed math and STEM tests from scans. The teacher grades one answer key. The app asks about unclear grading rules. Then it grades a batch of student tests. Each graded answer gives points (gradebook) and diagnostic data (dashboard). The app learns the teacher's rules, so it asks fewer questions on each new test. A measured gate controls automatic grading.

This build makes the full app from start to end, with all stages. It is "thin": each stage works, but with the minimum features. **(owner: option B)**

## 2. Goals, non-goals, anti-goals

The goals, non-goals, and anti-goals of the source document apply without change. Additional items for this build:

| Type | Item |
| --- | --- |
| Goal | All stages work from start to end on this machine: make test → print → key → rules → batch → review → gate → approve → CSV → dashboard. |
| Goal | The app runs with **fake readers** when there are no API keys. The real Mathpix and Claude readers connect with environment settings only. No code change. **(owner)** |
| Goal | A script makes a full demo: one teacher, one class, one test, a filled key, a graded batch. |
| Non-goal | Hosting on Vercel, Render, Fly.io, or Supabase in this build. The code must be easy to move there later. |
| Non-goal | Proof of reading accuracy on real scans. That needs keys and real scans. |
| Anti-goal | A fake reader runs in production by mistake. The app shows a clear banner on each screen when the readers are fake. |

## 3. Constraints

- No API keys for Mathpix, Anthropic, or Supabase on this machine. **(found)**
- Python 3.13, Node 22, Postgres 16, and Redis are on this machine. Docker is on this machine, but the build does not need it.
- `libzbar` (for `pyzbar`) is not installed.
- The owner's privacy anti-goal: no student name goes to an AI vendor.

## 4. Approaches

| Approach | Trade-off | Decision |
| --- | --- | --- |
| 1. Python (FastAPI) owns all data and logic. Next.js shows screens only and calls the API. | One place for grading rules and access rules. The OpenAPI contract lets screen work and logic work run at the same time. | **Picked (owner)** |
| 2. Next.js does simple data; Python does scans and grading. | Fewer API calls. Access rules in two languages. A privacy error is more likely. | Not picked |
| 3. Local Supabase in Docker. | Closest to final hosting. Large images; the network can block them; a failed setup stops all work. | Not picked |

## 5. System parts

```
web/      Next.js (App Router) + TypeScript + Tailwind. Screens only.
          Calls the API through a Next.js rewrite: /api/* -> FastAPI. Same origin, so the sign-in cookie works.
worker/   Python package "gradeapp".
  gradeapp/api/        FastAPI app. All endpoints. OpenAPI schema is the contract.
  gradeapp/db/         SQL migrations runner, connection pool, row-level security session setup.
  gradeapp/storage/    FileStore interface. Version 1: local folder (DATA_DIR).
  gradeapp/printing/   Framed master pages, per-student PDFs, class-set PDF.
  gradeapp/scanning/   Split, QR read, align, crop, blank check, bubble fill.
  gradeapp/readers/    Reader interfaces; Mathpix, Claude, and fake readers.
  gradeapp/mathcheck/  LaTeX -> SymPy, equality, standard form, Pint units, rounding.
  gradeapp/rules/      Rule store, precedence, clarification question generator.
  gradeapp/grading/    Multiple-choice grading, computational pipeline, answer groups, partial credit.
  gradeapp/gate/       Gate state machine, decisions, spot checks.
  gradeapp/dashboard/  Metric queries.
  gradeapp/export/     Gradebook CSV.
  gradeapp/tasks/      Celery tasks (Redis broker).
  gradeapp/devtools/   Synthetic scan maker, demo seed.
  migrations/          Plain SQL files, applied in order.
  tests/
Makefile  setup, db, migrate, test, dev, demo.
```

Tool picks from the source stack apply: Python, Next.js + TypeScript, Recharts + HTML grid, Postgres, PyMuPDF, OpenCV ArUco, `segno`, SymPy + Pint, Celery + Redis, Mathpix API, Claude API, Claude Message Batches API.

**Calls:**

- Database access: `psycopg` 3 with plain SQL in small repository modules. No ORM. Reason: the row-level security rules stay visible in SQL and can move to Supabase.
- QR reading: try `pyzbar` first; if `libzbar` is not present, use OpenCV `QRCodeDetector`. Both are in one function.
- File storage: a `FileStore` interface with a local-folder version. A Supabase Storage version can come later.
- TypeScript types: generated from the FastAPI OpenAPI schema with `openapi-typescript`.
- In tests, Celery runs tasks in the same process (`task_always_eager`).

## 6. Sign-in and access

- Email and password. One teacher for each account. Passwords hashed with argon2. **(call, told to owner)**
- FastAPI sets a signed session token (JWT) in an `httpOnly` cookie.
- The API connects to Postgres as role `gradeapp_app`. This role is not the table owner and has no `BYPASSRLS`.
- Each API request runs in one transaction. The first statement is `SET LOCAL app.teacher_id = '<uuid>'`.
- Each teacher-owned table has row-level security. The policies use the SQL function `app.current_teacher_id()`, which reads `current_setting('app.teacher_id', true)::uuid`. To move to Supabase, change this one function to return `auth.uid()`.
- Celery workers also set `app.teacher_id` for the teacher who owns the job.
- Tests must show: teacher A cannot read or change any row of teacher B, through the API and through SQL as `gradeapp_app`.

## 7. Data model

The tables of the source document apply. The build adds these tables and fields. All IDs are UUIDs. All teacher-owned tables have `teacher_id`.

| Table | Fields added for the build |
| --- | --- |
| `teachers` | email, password hash, display name, scan retention days (default 90). |
| `classes` | teacher, name, subject (for rule scope "subject"), meets-target percent (null until the teacher sets it). |
| `roster` | class, student code (8 characters, Crockford base32, unique), name, external ID (optional). The only table with names. |
| `tests` | class, title, version, status (`draft`, `printed`, `key_review`, `ready`, `grading`, `approved`), source PDF file, master PDF file, page count, extra copies count. |
| `template_boxes` | test, page, box type (`mc`, `final`, `work`), rectangle in PDF points (top-left origin, on the master page), question link, choice count (mc only, default 5). |
| `questions` | test, label (for example "7" or "7a"), type (`mc` or `computational`), points, correct answer (letter or LaTeX), correct unit, expected steps (list of text), teacher notes, comparable-question link. |
| `copies` | test, student code (null for an unassigned extra copy), copy code (in the QR), is key. One row for each printed copy. |
| `rubric_parts` | question, name, points, skill tag, order. |
| `skills` | teacher, name. Skill tags come from this list, so the dashboard groups correctly. |
| `rules` | teacher, scope (`question`, `test`, `subject`, `teacher`), scope reference, kind, structured fields (JSON) or text, source example (JSON), active. |
| `clarifications` | test, question (optional), topic, prompt text, status (`open`, `answered`), rule created. |
| `batches` | test, upload file, status, counts, uses Batch API (yes/no). |
| `pages` | batch, page index in the upload, scan image file, QR data, copy, page number, alignment error (pixels), markers found, flag (`ok`, `missing_qr`, `duplicate`, `bad_alignment`). |
| `crops` | page, template box, image file. Crops have no QR code and no name area. |
| `readings` | crop, reader (`mathpix`, `claude`, `cv_bubbles`, `fake_*`), result (LaTeX or letter), raw response. |
| `answers` | copy, question, status (`blank`, `read`, `reading_check`, `checked`), final LaTeX, standard form, group, bubble letter. |
| `answer_groups` | question, standard form key, is correct, size. |
| `grading_runs` | answer, run number (1–3), points for each rubric part, error label suggestion, error step. |
| `scores` | answer, rubric part, points, source (`auto`, `confirmed`, `teacher`), decision kind, state (`proposed`, `needs_teacher`, `final`). |
| `error_labels`, `decisions`, `gate_state`, `audit_log` | As in the source document. |
| `review_items` | test, answer, reason (`reading_check`, `mc_conflict`, `run_disagreement`, `no_rule`, `review_state`, `spot_check`), status (`open`, `done`). This table drives the review queue. |

## 8. Printed test format

- The teacher uploads a question PDF. The app makes a **master PDF**: each source page is scaled into a safe area. The frame (markers, QR area, instruction line) is outside the safe area. **(call)**
- The template editor shows the master pages. The teacher draws boxes in master-page coordinates. The editor does not accept a box that touches the frame zones.
- Corner markers: ArUco `DICT_4X4_50`, IDs 0–3 (top-left, top-right, bottom-right, bottom-left), 12 mm, 6 mm from the page edges.
- QR code (`segno`): payload `GA1|<test id>|<version>|<page>|<copy code>`. The copy code is not the student name and is not the student code. The `copies` table maps it to a student. **(call: a separate copy code lets extra copies be assigned later without a reprint.)**
- Multiple-choice box: the app draws bubbles A–E (or the choice count) evenly in the box, with the letter in each bubble.
- Final-answer box: a thin printed border. Work area: a light printed label "Work".
- Instruction line on each page: "Write in dark pen. Write your final answer in the box."
- Output: one PDF for each roster student, extra blank copies (default 3), one key copy. Also one combined class-set PDF for printing.
- At print time, the screen tells the teacher: 300 DPI, grayscale, one PDF for each batch, pen is better than pencil.
- No student name prints on the page. **(call)** A teacher who wants names can write them by hand; the app never reads the name.

## 9. Scan processing

For each page of an uploaded scan PDF:

1. Render at 300 DPI grayscale with PyMuPDF.
2. Find the ArUco markers. With 4 markers, compute a homography to the master page at 300 DPI. With 3 markers, use an affine transform. With fewer than 3, flag `bad_alignment`.
3. Read the QR code in the aligned image. If it fails, try on the full raw image. If it still fails, flag `missing_qr`.
4. Flag pages: `duplicate` (same copy and page number two times), and missing pages (a copy with some pages, but not all).
5. Crop each template box with 2 mm padding. Save each crop.
6. Blank check: ink ratio inside the box after the printed border is removed. Below the threshold means blank. A blank answer is an omission.
7. Multiple-choice bubbles: fill ratio inside the inner disk of each bubble. Thresholds (calls, to be set with real data): filled ≥ 0.45; ambiguous 0.15–0.45 (an erased mark or a light mark); empty < 0.15.

The teacher sees the page checks before grading. The teacher can assign an extra copy to a roster student, or mark a missing page as absent.

## 10. Readers

```
class AnswerReader:      read_math(crop_png: bytes) -> ReaderResult(latex, raw)
class ChoiceReader:      read_choice(crop_png: bytes, choices: int) -> ReaderResult(letter|None, raw)
class KeyReader:         read_key_question(final_png, work_png) -> KeyReading(answer_latex, unit, steps, points, notes)
class PartialGrader:     grade(work_png, final_latex, question, rubric_parts, text_rules) -> RunResult(points_by_part, error_label, error_step)
```

- Readers get **image bytes only**. No student code, no copy code, no name. A test checks this for each reader. **(owner anti-goal)**
- Real readers: `MathpixReader` (Mathpix `v3/text`), `ClaudeReader`, `ClaudeKeyReader`, `ClaudePartialGrader` (Anthropic SDK). The model name is a setting. Unit tests use mocked HTTP. They are not proven on live APIs in this build.
- `READER_MODE=fake|real`. Default `fake`. With `real`, a missing key stops the worker at start with a clear error.
- Large batches in real mode use the Claude Message Batches API when a batch has more than `BATCH_API_MIN_REQUESTS` requests (default 200). Small batches use the standard API. **(call: the threshold)**

**Fake readers (call, told to owner):** the synthetic scan maker writes the answer by hand-style text **and** a small QR code inside the answer box. The QR code holds the true content (JSON). Fake readers decode that QR code from the crop pixels. So the fake readers read real pixels after real alignment and cropping. Each fake reader has a seeded error rate. `fake_mathpix` sometimes changes one character; `fake_claude` does not, so a part of the answers goes to the "reading check" queue. The fake partial grader uses the step list in the work-area QR code and compares it with the key's expected steps. It can be set to disagree between runs, to test the disagreement path. The fake choice reader uses a second, different bubble method (mean darkness for each bubble column).

## 11. Answer-key stage and rules

1. The key copy is printed with the other copies (`copies.is_key = true`).
2. The teacher scans and uploads the key. The app runs scanning and `KeyReader` on each question.
3. The key review screen shows each crop next to the reading. The teacher corrects: answer, unit, points, steps, notes.
4. The clarification generator makes questions (section 11.1).
5. The teacher answers. Each answer becomes a rule.
6. The teacher confirms rubric parts and a skill tag for each part. Default: one rubric part "Answer" with all the points, if the teacher does not split.
7. The test becomes `ready`. Student batches can be uploaded only after this.

### 11.1 Clarification generator

Code makes the questions, not an AI. **(call)** For each topic of the source table, the generator resolves the rule with precedence question → test → subject → teacher default. It asks only when no rule resolves **and** the topic applies:

| Topic | Applies when | Scope it asks for |
| --- | --- | --- |
| Equivalent forms | The key answer is a fraction, a radical, or a symbolic expression. | Teacher default |
| Rounding | The key answer is a decimal. | Teacher default |
| Units | The key answer has a unit. | Teacher default |
| Follow-through | A question has 2 or more rubric parts. | Teacher default |
| No work | Any computational question. | Teacher default |
| Multiple-choice marks | Any multiple-choice question. | Teacher default |
| Points split | A computational question with more than 1 point and no split yet. | One question |
| Skill tag | A rubric part with no skill tag. | One question |

The teacher can answer a question at a narrower scope than the scope it asks for (for example, "only for this question"). When a question rule overrides a teacher default, the screen shows this.

An optional hook lets an AI add extra questions from the teacher's margin notes. In fake mode it adds none.

### 11.2 Structured rule fields

| Kind | Fields |
| --- | --- |
| `equivalent_forms` | `accept_decimal_for_fraction` (bool), `decimal_tolerance` (number), `accept_unsimplified` (bool) |
| `rounding` | `mode` (`decimal_places`, `sig_figs`, `none`), `digits`, `penalty_points` |
| `units` | `required` (bool), `missing_penalty`, `wrong_penalty` |
| `follow_through` | `enabled` (bool) |
| `no_work` | `full_points` (bool), `points_if_not_full` |
| `mc_marks` | `multiple_filled` (`zero`, `teacher`), `ambiguous` (`use_darkest`, `teacher`) |

The teacher can also type a text rule. Text rules go to the partial grader with the teacher's saved example.

## 12. Grading

### 12.1 Multiple choice

1. `cv_bubbles` and the choice reader each give a letter (or none).
2. Same letter: code compares it with the key. Decision kind `mc_letter`.
3. Different letters, two filled, or ambiguous: apply the `mc_marks` rule. If the rule says `teacher`, or there is no rule, make a review item `mc_conflict`.

### 12.2 Computational

1. Both readers read the final-answer box.
2. Split the unit from the number with a unit pattern list. Parse the LaTeX with SymPy (`parse_latex`, `lark` backend).
3. If the two readings are not mathematically equal (or one does not parse): review item `reading_check`. The teacher sees the crop and both readings, and picks one or types the correct one.
4. Standard form: SymPy simplified expression as a canonical string, plus a numeric value when there is one. Pint converts the unit to base units.
5. Apply structured rules: equivalent forms, rounding, units.
6. Answer group key = standard form + canonical unit + rule flags. Groups are exact.
7. Correct group: full points for all rubric parts, minus rule penalties (units, rounding, no work). Decision kind `computational_correct`.
8. Wrong group: for **each answer** in the group, the partial grader runs 3 times, each run separate. **(call: work areas differ between students in one group, so grading is per answer; the group is for review and error labels.)** Decision kind `partial_credit`.
9. 3 runs give the same points for each rubric part: the result is a proposal. Otherwise: review item `run_disagreement`.
10. Blank final-answer box: 0 points, status `blank`, counted as an omission.

### 12.3 Review screen

- Queues by reason. Wrong groups show largest first.
- The teacher names an error label one time for a group. All answers in the group get the label.
- For each item: accept the proposal, or change the points for each rubric part.
- Each teacher action writes a `decisions` row and an `audit_log` row.

## 13. Auto-grade gate

The four signals of the source document apply. **The gate diagram did not come through, so the states are a call:**

| State | Behavior |
| --- | --- |
| `review` (start) | Every proposal of this kind waits for the teacher. Each confirm or change is counted. |
| `auto` | Proposals are final with no teacher action, but 1 in 10 (seeded random) becomes a `spot_check` review item. |
| `demoted` | Same behavior as `review`. The screen shows why (the spot checks that disagreed). Counts start again from zero. |

- `review` or `demoted` → `auto`: at least 50 decisions **and** agreement ≥ 95% in those decisions.
- `auto` → `demoted`: 2 disagreements in the last 20 spot checks. This is the one demotion path.
- Gate state is for each teacher and each decision kind (`mc_letter`, `computational_correct`, `partial_credit`). Thresholds are settings.
- An item can be auto-final only if its kind is `auto` **and** the readers agree **and** (for partial credit) the 3 runs agree **and** a saved rule covers the case. Otherwise it goes to the teacher.
- A gate screen shows each kind, its state, its counts, and the thresholds.

## 14. Approve and export

- The teacher approves the test when no review items are open. Status becomes `approved`.
- CSV export is possible only for an approved test. Columns: student name, student code, each question label (points), total, possible. **(call: a general CSV, because the target gradebook is an open item.)**
- No grade leaves the app before approval. **(owner anti-goal)**

## 15. Dashboard

Panels and metric rules of the source document apply (version 1 panels only). Calls:

- **Evidence:** for one student and one skill: "sufficient" = 3 or more distinct questions with final scores; "limited" = 1–2; "none" = 0. The threshold is a setting. (Changed on 2026-11-29 after the owner's dashboard notes: skills built on 1–2 items are not precise.)
- **Status:** met = at or above the target; developing = up to the band below the target (default 15 points, the teacher sets it); review = below that. Only cells with sufficient evidence get a status. (Call: the owner did not choose the band.)
- **Assessment date:** `tests.given_on`, set by the teacher; until it is set, the date of the first student scan. Never the creation date.
- **Meets target:** the teacher sets the percent for each class. Until the teacher sets it, the dashboard shows the scores, but no "meets target" counts, and asks the teacher to set it.
- **Colors:** each cell has a text label. Gray = no evidence or limited evidence.
- "Growth" shows only with comparable-question links. Otherwise "assessment history".
- The skill drill-down: click a skill → students who need review, the questions that support this, their answer crops, and the evidence level.
- Not built: gauges, radar charts, leaderboards, a composite score.

## 16. Privacy and retention

- Readers get crops only. Crops never include the QR code (enforced by the frame zones).
- Names only in `roster`. API responses with names go only to the signed-in teacher who owns the class.
- A daily Celery beat task deletes scan images older than the teacher's retention days. Crops and scores stay.
- `audit_log` for every score change.

## 17. Build order (call: the owner's roadmap did not come through)

1. Base: repository, database, migrations, row-level security, sign-in, file storage, API skeleton, web skeleton.
2. Reading: master PDF, printing, synthetic scan maker, scanning, readers, math check.
3. Key and rules: key stage, clarification generator, rules, rubric parts, skill tags.
4. Batch grading and review: multiple choice, computational, groups, partial credit, review queues.
5. Gate, approval, CSV export, audit.
6. Dashboard.
7. Demo seed and an end-to-end browser test.

Each step ends with passing tests and a review.

## 18. Decisions from the builder check (all calls)

1. **Fake reader content.** The synthetic maker puts a truth QR code only in non-blank final-answer boxes and non-blank work areas. A blank box has no QR code and no ink, so the blank check is correct. Multiple-choice boxes never get a QR code; the fake choice reader uses the second bubble method. Final-box QR: `{"latex": "...", "unit": "..."}`. Work-area QR: `{"steps": ["...", ...], "flaky": false}`. The fake partial grader gives a rubric part its points when the student step at the same position matches the key step (after whitespace and case are normalized), with follow-through when the rule is on. `"flaky": true` makes the 3 runs disagree. These tests prove the pipeline, not reading quality on real handwriting.
2. **Question parts.** Each part (7a, 7b) is its own `questions` row, with its own boxes, points, answer, rules, and CSV column. `questions.group_label` ("7") is for display only. Rubric parts split the points inside one question row.
3. **Key points and notes.** The teacher sets the points for each question in the template editor. The key reader reads only the answer, the unit, and the steps (the real Claude reader can also return margin notes from the work area). The teacher types or corrects points and notes in the key review screen. There is no "points" box type.
4. **Gate counts.** One decision = one answer that the teacher saw with a proposal and confirmed or changed. A group accept of N answers writes N decisions. In `review` state, `mc_letter` and `computational_correct` results are also proposals, so the teacher confirms them (in bulk, by group). The demo seed grades 3 tests, so one decision kind reaches `auto`.
5. **Groups and correctness.** Group key = standard form + canonical unit. Rule penalties (units, rounding, no work) are facts on each answer, not part of the group key. A group is correct when its standard form equals the key's standard form under the structured rules (tolerance, equivalent forms).
6. **Rule changes.** New and changed rules apply to future grading. Before approval, the teacher can press "Regrade with current rules". This regrades scores that are not `teacher` source. An approved test never changes. Gate counts do not change on a regrade.
7. **Roster.** CSV columns: `name` (required), `external_id` (optional). Each roster row gets one student code, once, and it stays the same for all tests of the class. A student who joins after printing gets an extra copy at upload. One student can have more than one copy (a reprint). If two copies of one student are scanned, the page check flags `duplicate_student` and the teacher picks one.
8. **Versions.** Printing locks the test (boxes, questions, points). To change a printed test, the teacher makes a copy of it with version + 1. Scans of a different version are flagged `wrong_version`.
9. **Cost.** No cost cap in version 1. The batch screen shows the number of AI requests before grading starts. The review queue fills as results come in, so the teacher can start review before all results are back.

## 19. Left to the builder

- Screen layouts inside the plain, neutral look.
- Names of modules and functions inside the parts above.
- Exact image thresholds, if the synthetic tests show the values above do not work.
- Test fixtures and test names.
