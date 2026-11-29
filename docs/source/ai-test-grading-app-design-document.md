# AI test grading app: design document

Nov 28, 2026 · @Kevin Michael

## Purpose

The app grades printed math and STEM tests from scans. The teacher grades one answer key. The AI asks about each grading rule that the key does not make clear. Then the app grades a large batch of student tests with those rules.

Each graded answer gives two outputs from one record:

- **Points** for the gradebook.
- **Diagnostic data** (skill, error type, omission) for the teacher dashboard.

The app learns the teacher's grading preferences as saved rules. On each new test, it asks fewer questions. It does not become less accurate, because a measured gate controls each step toward automatic grading.

**Scope of version 1:** multiple-choice questions and computational open-ended questions, in math and other STEM subjects. The app prints the tests, so each page has a known layout.

## Goals, non-goals, and anti-goals

| Type | Item |
| --- | --- |
| Goal | Grade multiple-choice and computational answers from scans. Agreement with the teacher must be equal to a second human grader. |
| Goal | Ask the teacher fewer questions on each new test, as the teacher's rules increase. |
| Goal | Give the dashboard data for each rubric part: skill, points, error label, and omission. |
| Non-goal (v1) | Essays, proofs, student-drawn graphs and diagrams. |
| Non-goal (v1) | Tests that the app did not print. |
| Non-goal (v1) | A custom-trained AI model. |
| Non-goal (v1) | Direct LMS integration. Version 1 exports the gradebook as CSV. |
| Anti-goal | A grade goes to a student before the teacher approves it. |
| Anti-goal | Automatic grading moves away from the teacher's standard, and nobody sees it. |
| Anti-goal | A student name goes to an AI vendor. |
| Anti-goal | The dashboard shows a confidence or mastery number that the data cannot support. |

## Main flow

&#91;embedded content: main flow · key stage, batch stage, two outputs\]

The teacher's decisions during review become new rules. So each new batch, and each new test, asks fewer questions.

## Printed test format

The app prints every test. A known layout makes page splitting and answer cropping nearly exact. This removes one large source of reading errors.

**How the teacher makes a test:**

1. The teacher uploads the question document as a PDF.
2. In the template editor, the teacher draws answer boxes on each page. Each box has a type: multiple choice (bubbles A–E) or computational (a work area plus a final-answer box).
3. The app adds a frame to each page. Then it makes one PDF for each student on the roster.
4. The teacher prints the class set.

**What the app adds to each page:**

| Part | Purpose |
| --- | --- |
| 4 corner marks (ArUco markers) | OpenCV aligns the scanned page to the template, also when the scan is rotated or skewed. |
| QR code | Holds the test ID, test version, page number, and a student code. The student code is not the student name. |
| Bubble rows | One row of bubbles A–E for each multiple-choice question. |
| Final-answer box | One small box for each computational answer. The math check reads only this box. |
| Work area | Space for steps. The AI uses it only for partial credit. |
| Instruction line | "Write in dark pen. Write your final answer in the box." |

**Scan rules:** 300 DPI, grayscale, one PDF for each batch. Gradescope reports that [pen marks are easier to parse than pencil marks](https://guides.gradescope.com/hc/en-us/articles/22238602932621). The app tells the teacher this when the test prints.

## Answer-key stage and rule system

The answer key is the first scan. No student test goes into grading until the teacher approves the key and its rules.

**Steps:**

1. The teacher fills one printed copy as the key. The key has the final answers, a worked solution, the points for each question, and optional partial-credit notes in the margin.
2. The teacher scans and uploads the key.
3. The AI reads each question: type, correct answer (as LaTeX), expected steps, points, and the teacher's notes.
4. The app shows the reading next to the scan. The teacher corrects errors.
5. The AI makes clarification questions. It asks only about cases that the key and the saved rules do not answer.
6. The app saves each answer as a rule.
7. The teacher confirms the rubric parts and a skill tag for each part. The test then becomes "ready to grade".

**Clarification topics for math and STEM:**

| Topic | Example question to the teacher | Usual scope |
| --- | --- | --- |
| Equivalent forms | Accept `0.333` for `1/3`? Accept an unsimplified fraction? | Teacher default |
| Rounding | How many decimal places or significant figures? | Teacher default |
| Units | Units missing or wrong: how many points to subtract? | Teacher default |
| Follow-through credit | Error in step 1, then correct method: give credit for the later steps? | Teacher default |
| Answer with no work | Correct final answer, no work shown: full points? | Teacher default |
| Points split | Q7: how many points for setup, method, and arithmetic? | One question |
| Multiple-choice marks | Two bubbles filled, or one erased: how to grade? | Teacher default |
| Skill tag | Q7 setup part: which skill does it test? | One question |

**Rule scopes and precedence:** question → test → subject → teacher default. The narrowest rule wins. When a question rule overrides a teacher default, the app shows this to the teacher.

**Two kinds of rules:**

- **Structured rules** have fields: tolerance, decimal places, units penalty, follow-through on or off. Code applies them. The result is the same every time.
- **Text rules** are for cases that code cannot check, for example "a correct setup with a wrong sign earns 1 of 2 points". Claude gets the rule text and the teacher's saved example in its instructions.

The app prefers structured rules. If the AI can change a teacher answer into fields, it does, and the teacher confirms the fields.

## Student test processing

Reading the handwriting is the largest risk, so this stage reads each answer two times. In a May 2026 study of AI grading of handwritten math, [87% of errors in the best model came from transcription failures](https://arxiv.org/abs/2605.19043), not from rubric errors.

**For each page:**

1. Read the QR code. Put the page with its student and its page number.
2. Flag missing pages, duplicate pages, and pages with no readable QR code.
3. Align the page to the template with the corner marks.
4. Cut out each answer box at its template position.
5. Find blank boxes. A blank box is an omission, not a wrong answer.

**Multiple-choice answers:**

1. OpenCV measures how much of each bubble is filled.
2. Claude reads the same box as a second check.
3. If the two results agree, code compares the letter with the key. No AI decides the grade.
4. If the results disagree, or two bubbles are filled, the box goes to the teacher.

**Computational answers:**

1. Mathpix and Claude each change the final-answer box into LaTeX.
2. SymPy parses both readings. If they are not mathematically equal, the box goes to the teacher as a "reading check". The teacher sees the crop and both readings.
3. SymPy changes the final answer into one standard form. Pint checks the units.
4. The app applies the structured rules: tolerance, rounding, and units.
5. Answers with the same standard form go into one answer group. The groups are exact. No AI makes them.
6. A correct group gets full points.
7. For each wrong group, Claude reads the work area and applies the rubric parts and text rules. It does this 3 times, each run separate. It returns points for each rubric part, a suggested error label, and the step that shows the error.
8. If the 3 runs agree, the result is a proposal. If they disagree, the group goes to the teacher.

**Teacher review screen:** wrong groups show largest first. The teacher names an error one time, for example "sign distribution". All answers in that group get the label. The dashboard uses these labels.

**Large batches:** the app sends the AI requests through the Claude Batch API. Batch requests [get a 50% discount and can take up to 24 hours](https://platform.claude.com/en/docs/build-with-claude/batch-processing). Small batches use the standard API, so the teacher gets results on the same day.

## Confidence and the auto-grade gate

The app never uses the AI's own confidence statement as a gate. It uses four signals that it can measure:

1. **Reader agreement:** the two readers give the same answer.
2. **Run agreement:** the 3 grading runs give the same points.
3. **Rule coverage:** a saved rule covers the case.
4. **Measured teacher agreement:** how often this teacher accepted the AI's proposal for this kind of grading decision.

The gate has three states for each teacher and each kind of decision, for example "units penalty" or "follow-through credit". The drawing below shows how a kind of decision moves between the states.

&#91;embedded content: auto-grade gate · 3 states, 1 demotion path\]

**Starting thresholds.** These numbers are placeholders. Set them with the data from build phases 2 and 3.

| Setting | Starting value |
| --- | --- |
| Confirmations needed before "Auto" | 50 |
| Agreement needed before "Auto" | 95% |
| Spot-check rate in "Auto" | 1 in 10 |
| Demotion trigger | 2 disagreements in the last 20 spot checks |

The teacher approves each test before the grades export. A [March 2026 study of human-in-the-loop grading](https://arxiv.org/abs/2603.13083) used multi-pass AI scoring with human review. It reported agreement equal to, or closer than, fully manual grading.

## Data model

The central record is one score for one student on one rubric part. The gradebook adds these scores. The dashboard groups them by skill, error, and question.

| Table | Key fields | Used for |
| --- | --- | --- |
| `roster` | student code, name, class | The only table with names. Only the teacher can read it. |
| `tests` | test ID, version, date, class | Assessment history |
| `template_boxes` | page, box type, position | Cropping |
| `questions` | type, points, comparable-question link | Question analysis, progress over time |
| `rubric_parts` | question, points, skill tag | Skill scores |
| `rules` | teacher, scope, kind, fields or text, source example | Grading and learning |
| `pages` | scan file, QR data, alignment quality | Page checks |
| `readings` | answer box, reader (Mathpix or Claude), LaTeX | Reader agreement |
| `answers` | student code, question, standard form, group, status (blank, read, checked) | Answer groups, omissions |
| `scores` | answer, rubric part, points, source (auto, confirmed, teacher) | Gradebook and dashboard |
| `error_labels` | group, label, named by teacher | Common errors |
| `decisions` | AI proposal, teacher final value, decision kind | Measured teacher agreement |
| `gate_state` | teacher, decision kind, state, counts | The auto-grade gate |
| `audit_log` | who, what, old value, new value, time | Every grade change |

## Dashboard MVP

The dashboard answers two questions. Class view: "What should I teach next, and to whom?" Student view: "What does this student understand, and are they improving?" The overall grade is visible, but it is not the center of the screen.

| Panel | Data source | Version |
| --- | --- | --- |
| Class skill overview | `scores` grouped by `rubric_parts.skill tag` | 1 |
| Student × skill matrix | `scores` by student code and skill | 1 |
| Common error patterns | `error_labels` with example answer crops | 1 |
| Question analysis | `scores`, bubble choices, rubric deductions, and omissions for each question | 1 |
| Individual skill profile | `scores` for one student, latest and earlier | 1 |
| Skill history on comparable questions | `questions.comparable-question link` | After repeated tests |
| Delayed retention | Comparable questions with a time gap | Later |

**Metric rules:**

- Observed skill score = points earned on the rubric parts with that skill tag, divided by the possible points on those parts. A lost point counts only against the skill of its own rubric part.
- The teacher sets the target for "meets target". The app does not use a fixed 80% cutoff.
- Each percentage shows its counts, for example "16 of 26 students with sufficient evidence meet the target; 2 have limited evidence; 2 were not assessed".
- "Growth" shows only for comparable questions. Other results show as "assessment history".
- Gray means "no evidence" or "limited evidence". Each color also has a text label.

**Do not build:** circular gauges, radar charts, leaderboards, or one composite "student health score".

**The main interaction:** a click on a skill shows which students need review, which questions support that, their real answers, and if the evidence is sufficient for a group.

## Tech stack and approaches

**Picked approach:** two readers, a code math check, and AI only for partial credit. The owner approved this approach and the printed-test format.

| Approach | Trade-off | Decision |
| --- | --- | --- |
| One vision AI reads and grades each answer | Simplest. No cross-check on reading, which causes most errors. | Not picked |
| Two readers + SymPy math check + AI for partial credit | More parts. Reading errors become visible, and correct answers are graded by code. | **Picked** |
| Custom-trained model | Needs thousands of labeled answers that do not exist yet. | Later, if needed |
| Accept any test layout | Teachers keep their tests. AI must find the answer areas, which adds errors. | Not picked |
| App prints the tests | Teachers must print from the app. Cropping becomes nearly exact. | **Picked** |

**Stack:**

| Layer | Pick | Reason |
| --- | --- | --- |
| Grading worker | Python | SymPy, Pint, PyMuPDF, and OpenCV are Python tools. |
| Web app | Next.js + TypeScript | Fast review screens and the dashboard. |
| Charts | Recharts + an HTML grid for the student × skill matrix | Bars and small line charts, as the dashboard notes ask. |
| Database, file storage, sign-in | Supabase (Postgres) | Row-level security limits each teacher to their own data. |
| PDF work | PyMuPDF | Split, render pages at 300 DPI, make printable PDFs. |
| Page alignment and bubbles | OpenCV (ArUco markers) | Aligns pages and measures bubble fill. |
| QR codes | `segno` to make, `pyzbar` to read | Page identity. |
| Reader 1 | [Mathpix OCR API](https://docs.mathpix.com/) | Reads printed and handwritten STEM content to LaTeX. |
| Reader 2 and partial-credit grader | Claude API | Second reading and rubric grading. |
| Math check | SymPy + Pint | Equality, standard form, and units. |
| Job queue | Celery + Redis | Runs the steps for a large batch. |
| Large AI batches | Claude Message Batches API | 50% lower cost for requests that can wait. |
| Hosting | Vercel (web), Render or Fly.io (worker), Supabase (data) | Few servers to manage. |

## Student privacy and security

No student name leaves the app. AI vendors get only cropped answer boxes, with no QR code and no name area. A [March 2026 grading study](https://arxiv.org/abs/2603.13083) used the same method: student codes inside, only cropped answer boxes to the AI.

- Graded tests are student education records. In the US, FERPA applies. Also check the student privacy laws of your state. This is not legal advice.
- Get a written data agreement from each vendor: Supabase, Mathpix, Anthropic, and the hosting company.
- Check each vendor's data retention rules. Mathpix has a [data retention page](https://mathpix.com/docs/convert/changelog).
- Row-level security in Postgres: a teacher can read only their own classes.
- The `roster` table is the only place with names. The dashboard shows names only to the signed-in teacher.
- The app deletes scans after a time that the teacher sets. Scores and crops stay for the dashboard.
- The `audit_log` records every grade change: who, when, old value, new value.

## Build phases

&#91;embedded content: build roadmap · 5 phases, 5 gates\]

Phase 1 comes first because reading is the largest risk. If the readers fail on real scans, the later phases do not work. Phase 4 needs the agreement data from phase 3 to set the real gate thresholds.

## Decisions and open items

**Decided by the owner:** the answer key comes first; the AI asks, then grades a large batch; multiple-choice and computational STEM questions only; the app prints the tests; the dashboard follows the owner's dashboard notes.

**Calls made by Claude (change them if they are wrong):**

| Call | Reason |
| --- | --- |
| The teacher uploads their own question PDF and draws answer boxes | Teachers keep their questions. The layout stays known. |
| One printed copy for each roster student | The QR code identifies the student. No name reading is needed. |
| Extra blank copies with unassigned codes | For absent students and lost copies. The teacher assigns them at upload. |
| A question with parts (a, b, c) has one box for each part | Each part is a separate rubric part with its own skill tag. |
| Roster import from CSV | Simplest start. Other sources later. |
| Gradebook export as CSV | Works with most gradebooks. |
| All gate thresholds | Placeholders until phase 2 and 3 data. |
| Celery + Redis for the queue | Well known for long batch jobs. |

**Open items for the owner:**

- [ ] Who is the first pilot teacher, and what grade level? Students under 13 can add privacy rules.
- [ ] What cost for each student test is acceptable? Two readers and 3 grading runs cost more than one pass.
- [ ] Which gradebook must the CSV export match?

## Sources

- [Automated Grading of Handwritten Mathematics Using Vision-Capable LLMs (arXiv, May 2026)](https://arxiv.org/abs/2605.19043)
- [Human-in-the-Loop LLM Grading for Handwritten Mathematics Assessments (arXiv, March 2026)](https://arxiv.org/abs/2603.13083)
- [Mathpix OCR API documentation](https://docs.mathpix.com/)
- [Mathpix changelog and data retention notice](https://mathpix.com/docs/convert/changelog)
- [Claude batch processing documentation](https://platform.claude.com/en/docs/build-with-claude/batch-processing)
- [Gradescope: AI-assisted grading and answer groups](https://guides.gradescope.com/hc/en-us/articles/24838908062093)
- [Gradescope: formatting recommendations for answer groups](https://guides.gradescope.com/hc/en-us/articles/22238602932621)
