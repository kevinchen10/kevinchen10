# Grade app

A grading helper for a teacher. You print a test, scan the students' paper copies, and the app reads the answers and proposes scores. You look at what it is not sure about, approve, and export a CSV. A dashboard then shows, by skill, who has met your target and who needs help.

## What the app does

1. **Class and roster.** Make a class and import a CSV with a `name` column. Each student gets a code. Names stay in the roster only.
2. **Test.** Upload the question PDF. Mark the answer boxes on each page. The app prints one copy for each student, each with a QR code and corner markers.
3. **Answer key.** Scan one filled copy as the key. The app reads it. You check it, name the skills for each question, and answer a few questions about your rules (rounding, units, equivalent forms, and so on). Then the test is ready.
4. **Student scans.** Upload scanned copies in any order. The app lines up each page, finds the copy by its QR code, and cuts out the answer boxes.
5. **Grading.** Two readers read each handwritten answer. If they agree, the app can propose a score. If they do not agree, or a rule does not cover the answer, the item goes to your review queue. Answers that are the same are grouped, so you decide once for the group.
6. **Review and approve.** Resolve every open item. Then approve the test. Every score change is written to an audit log.
7. **Export.** The CSV is available only after approval.
8. **Dashboard.** For each class: skills against your target, a student-by-skill grid, error patterns with pictures of the answers, growth over comparable questions, question analysis and score distribution. There is no composite score and no ranking.

A trust gate controls how much is automatic. A kind of decision stays in review until the app has made at least 50 decisions that agree with yours 95% of the time. After that, 1 in 10 is still checked by you. Two disagreements in the last 20 checks send it back to review.

## Run it

You need Python 3, Node.js, PostgreSQL 16 and Redis on your machine.

```
cd web && npm install && cd ..     # the first time only, before make dev
make db setup migrate demo dev
```

- `make db` creates the Postgres roles and databases (`gradeapp` and `gradeapp_test`). It is safe to run again.
- `make setup` makes `worker/.venv` and installs the Python packages.
- `make migrate` applies the database migrations.
- `make demo` builds a demo class with three tests (about 4 minutes) and prints the sign-in details. The default is `demo@example.com` with the password `demo-password`. Tests 1 and 2 are approved. Test 3 is left in review with open items. Running it again removes the old demo first.
- `make dev` starts Redis if needed, the API on <http://localhost:8000>, the Celery worker with Celery beat, and the web app on <http://localhost:3000>. Press Ctrl+C to stop all of them. Beat (`-B`) runs the daily job that deletes old scans (see Privacy). If you run the worker another way, also run beat, or old scans are never deleted.

Open <http://localhost:3000> and sign in. Run `npm install` in `web/` before the first `make dev`.

Settings are environment variables. The defaults work on one machine: `ADMIN_DATABASE_URL`, `APP_DATABASE_URL`, `REDIS_URL`, `DATA_DIR` (files, default `./data`) and `JWT_SECRET`. Change `JWT_SECRET` before anyone else can reach the app. With `READER_MODE=real` the API and the worker do not start while `JWT_SECRET` has its default value.

## Real readers

By default `READER_MODE=fake`. To read real handwriting, start the API and the worker with:

```
READER_MODE=real
MATHPIX_APP_ID=...
MATHPIX_APP_KEY=...
ANTHROPIC_API_KEY=...
```

Optional: `CLAUDE_MODEL` (the Claude model to use). If a key is missing, the API and the worker stop at start with a message that names it. In real mode `make demo` does not run: the demo needs fake readers.

Large real batches: the Claude Message Batches path is not built yet. The app makes direct calls only. A big batch of partial-credit grading costs about twice what it would with Message Batches, until that path is added.

## Privacy

- The readers get image bytes only. No student name, student code or copy code goes into any reader call or AI prompt.
- The `roster` table is the only place with student names. Other tables use the student code.
- Each teacher sees only their own rows. The database enforces this with row-level security. The API runs as a database role that does not own the tables and cannot skip the policies.
- No grade leaves the app as a CSV before the test is approved.
- Old scan pages and uploads are deleted after a retention time (set per teacher). Answer crops and scores are kept.

## What is fake

- With `READER_MODE=fake`, the two readers do not read handwriting. They read a hidden code that the test scans carry. About 8% of the fake readings are wrong on purpose, so the review queue has something to do (`FAKE_ERROR_RATE` changes this). Every screen then shows: "Fake readers are active. Grades are not from real handwriting reading."
- The scans in the demo are made by the program (`worker/gradeapp/devtools`). They are not photographs of paper.
- The theme in `web/app/theme.css` is a temporary placeholder. All colors, fonts and sizes are in that one file, as values only; the list of required token names is at its top. To restyle, replace that file. `web/app/theme-map.css` maps the tokens into Tailwind and does not change. `npm run lint:theme` fails if a required token is missing. The owner will choose the real theme.

## Tests

```
make test                                   # Python tests (4 processes, about 5 minutes)
cd web && npm run typecheck && npm run lint
make e2e                                    # browser tests at 1280x800 and 390x844
```

`npm run lint` runs ESLint, `lint:theme` (no theme values outside `app/theme.css`, and every token the map uses is set there) and `lint:api` (regenerates `lib/api-types.ts` from the API and fails if it changed: commit the new file).

`make e2e` starts the API and the web app if they are not already running. The demo flow makes its own demo teacher with a fresh email for each viewport (about 4 minutes each), so it does not use or change the demo from `make demo`. The full run takes about 10 minutes. Each run leaves a few extra teachers in the development database.
