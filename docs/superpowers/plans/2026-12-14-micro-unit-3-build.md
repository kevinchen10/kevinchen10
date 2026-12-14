# AP Microeconomics Unit 3: build plan

> **For agentic workers:** this plan is executed lane by lane (subagent-driven). Each lane gets a written brief built
> from the task below; steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** the nine Unit 3 lessons (`micro-03-1` … `micro-03-9`) and the economics graph kit they share, each through the
owner's full process (tests first, full check, review, fix), merged on one branch and pushed.

**Architecture:** one per-lesson kit file, `lessons/shared/src/micro.js` (`window.MICRO`), loaded by each lesson's
`lesson.config.json`; nine lesson folders built on it; two agent tools (`taught.mjs`, `lint.mjs`) taught the `micro-`
folders. No other shared file changes.

**Tech stack:** the existing QuantL lesson engine (plain JS, KaTeX, `node --test`, Playwright checks).

**Spec:** `docs/superpowers/specs/2026-12-14-ap-microeconomics-course-design.md`. **Lesson plans:**
`docs/superpowers/specs/2026-12-14-micro-unit-3-lessons-plan-part-1.md` (shared rules §2, pilot lesson 4 §3, kit §4,
quotes §5, rulings §8), `…-part-2.md` (lessons 1–3), `…-part-3.md` (lessons 5–6), `…-part-4.md` (lessons 7–9). Each part
ends with the orchestrator's rulings, which override the text above them.

## Global constraints

- The book, its authors and its publisher are never named in the repository; no module, page, table, figure or exercise
  numbers anywhere a person reads (`lint.mjs` enforces this for `micro-` folders).
- US spelling. Yellow `#FFFF00` guess, blue `#58C4DD` truth, green `#83c167` / red `#fc6255` only for right and wrong;
  the course colors in part 1 §2.3.
- No typed answers: pick, sort, drag.
- Opus at high effort plans; Opus at medium effort reviews; Sonnet writes code and fixes.
- Up to 5 lanes, one browser job per lane at a time (4 CPUs).
- Commits stage only the lane's own files; every message ends with the session's two attribution lines; no model
  names in commits.
- Before any commit: restore `lessons/home/playground/course.js` and `thumbs.js` if a build rewrote them.

## Review focus

- **Replay at any beat:** jumping straight to beat k (Contents, Page Down, reload) must draw the same picture as
  playing to it; the kit's `finish()` contract and each lesson's state reset carry this. Pinned by the kit's instant-
  replay browser test and each lesson's full check.
- **Phones:** every drag works and stays on screen at 360 × 740 and sideways at 844 × 390. Pinned by the full check on
  phone360 and the sideways check.
- **The graph never lies:** MC through the lowest points of ATC and AVC, ATC − AVC = AFC, profit rectangle height
  P − ATC. Pinned by the kit's pure tests, and each lesson's `numbers.test.mjs` pins its own numbers.
- **Right answers judged right:** every drag tolerance and pick in `check.config.mjs` has a right and a wrong action
  that the check plays.
- **No book names or numbering leaks:** `lint.mjs` with `--brief` on every lesson; each lesson's test that no visible
  text names the book.

---

### Task 1: Agent tools learn `micro-` folders — done (e936ce3)

### Task 2: The `MICRO` kit, steps 1–3 (part 1 §4)

**Files:** `lessons/shared/src/micro.js`, `lessons/shared/test/micro.test.mjs`, `lessons/shared/test/micro-ui.test.mjs`,
`lessons/shared/test/fixture-micro/`, `lessons/shared/LESSON_TEMPLATE.md` (new §25).

- [ ] Build test-first in lane `micro-kit` (Sonnet).
- [ ] Review: a fresh Opus (medium) reviewer reads the kit, part 1 §4 and the tests; findings graded critical, major
  or minor.
- [ ] Fix pass (Sonnet): critical and major findings test-first, plus the kit additions the later plan parts accepted:
  part 2 K1–K2, part 3 K1–K4 (K4 = `cBreak` axis-break mark), part 4 K1–K6 (K3 = `MICRO.band`).
- [ ] Verify: `node --test lessons/shared/test/micro.test.mjs lessons/shared/test/micro-ui.test.mjs` passes; a sample
  Geometry lesson builds byte-identical to before.
- [ ] Merge into `apmicro-main`.

### Task 3: Pilot lesson 4 (`micro-03-4-firm-costs`)

- [ ] Build (Sonnet) through the process doc's checklist steps 3–12, from part 1 §3.
- [ ] Review (Opus medium): book faithfulness, the first-time reader pass, the 3Blue1Brown shape, it works (checks and
  contact sheets), the guide, the four habits.
- [ ] Fix pass (Sonnet), test-first, for critical and major findings; minor ones listed for the owner.
- [ ] Merge into `apmicro-main`. Its handoff note goes to every later builder.

### Tasks 4–11: Lessons 1, 2, 3, 5, 6, 7, 8, 9

Same three steps as Task 3, in lanes of up to 4 at a time, each lane building one lesson in its own worktree from
`apmicro-main` with the kit and the pilot merged.

### Task 12: Merge, check, push

- [ ] All lesson branches merged into `apmicro-main`.
- [ ] Every lesson's tests pass on the merged branch; `taught.mjs` runs for each.
- [ ] Geometry unchanged: build every Geometry lesson before and after, and compare `index.html` and `guide.html` byte for
  byte.
- [ ] `node lessons/home/tools/build-site.mjs` passes (micro lessons are built but not copied, by design).
- [ ] `node --test lessons/shared/test/*.test.mjs` passes.
- [ ] Push `apmicro-main` to `claude/determined-curie-5zqgvn`.

## Lesson lane brief (used for Tasks 3–11)

Each lane receives: its worktree and branch; what to read (process doc §3–§6 and §10; the course design; part 1 §2,
§4 as built (LESSON_TEMPLATE §25), §8; its own lesson's section and that part's rulings; LESSON_TEMPLATE §1–9, 13, 14;
the pilot's handoff note once it exists; `lessons/17-3-slope` as the file-layout model); the brief path for `lint
--brief`; the hard rules above; "done" = every check in process doc §6 passes on the final code, plus each page and
guide loaded once with no page error, console error or request to another site; and a report of commits, check results,
rulings and a handoff note.
