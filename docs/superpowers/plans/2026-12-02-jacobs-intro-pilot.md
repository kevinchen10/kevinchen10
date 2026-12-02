# Jacobs Introduction Pilot Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The lesson "Euclid, the Surfer, and the Spotter" (Jacobs, Introduction) in the video-player look, with teaching and learning modes and a printable teacher's guide, built on a shared library that later Jacobs lessons reuse.

**Architecture:** `lessons/shared/` holds the engine, player, widgets and build script copied from `lessons/geometric-proof/src/`, with the player reworked into the video-player chrome and two modes. Each lesson is a folder with its own beats; `node lessons/shared/build.mjs <lessonDir>` writes the lesson's self-contained `index.html` and `guide.html`. The first lesson (`lessons/geometric-proof/`) is not touched.

**Tech Stack:** Plain JavaScript and SVG, KaTeX 0.16.22 (vendored), Newsreader woff2 from `@fontsource/newsreader` (vendored), Node 22 `node:test`, the preinstalled Playwright.

**Spec:** `docs/superpowers/specs/2026-12-02-jacobs-intro-pilot-design.md`

## Global Constraints

- Background `#000`. Guess `#FFFF00`, truth `#58C4DD`, right `#83C167`, wrong `#FC6255`; spotter total teal `#5CD0B3`; surfer total gold `#F0AC5F`; island outline white; sea contours grey.
- Quintic smooth easing, draw-on strokes, staggered reveals; KaTeX for math.
- One self-contained `index.html` and one `guide.html`, no network requests (fonts and KaTeX inlined as data URIs).
- No top bar, no bottom button bar. Next zone on the right edge (64 px wide, 48 px below 700 px), back zone on the left edge, 3 px progress line at the bottom, subtitles over the stage bottom (learn), direction line top-left (teach).
- Keys: → / Space / Enter / Page Down continue; ← / Page Up back; `T` toggles mode; focused sliders keep arrow keys.
- Teaching mode shows directions only; readouts (lengths, totals, you/truth) still show. Labels and dots ×1.25 in teaching mode.
- Page title: "Euclid, the Surfer, and the Spotter".
- Island: A=(0,0), B=(12,0), C=(6, 6√3). Every number in spec §7 must come out of `geom.js` within 0.05 km of Jacobs' values.
- Viewports for checks: 1093×530, 1280×630, 390×844, 360×740.
- Never copy Jacobs' text or figures; all sentences and drawings are new.

## Review Focus

1. A query-less Artifact link: the Teach/Learn screen must show; no mode silently assumed (Task 1 test `chooser shows without ?mode`).
2. A presentation clicker (Page Down/Up only) driving a whole lesson in teaching mode (Task 4 walkthrough `teach mode by Page Down`).
3. A smart-board touch on the next zone while a guess is locked: nothing happens, and the direction says what to do (Task 1 test `locked zone ignores taps`).
4. Switching mode mid-lesson with `T`: the current beat re-renders with the other mode's words, guesses kept (Task 1 test `T switches mode in place`).
5. Printing the guide: nothing clipped, no dark background (Task 3 test `guide prints on light paper`).

---

### Task 1: Shared library, video-player chrome, two modes

**Files:**
- Create: `lessons/shared/{build.mjs,src/geom.js,src/engine.js,src/widgets.js,src/glyphs.js,src/player.js,src/main.js,src/page.html,src/style.css,vendor/katex/*,vendor/fonts/newsreader-*.woff2}`
- Create: `lessons/shared/test/{helpers.mjs,fixture/lesson.config.json,fixture/lesson.js,player.test.mjs,engine.test.mjs,geom.test.mjs,build.test.mjs}`

**Interfaces — Produces:**
- `node lessons/shared/build.mjs <lessonDir>` reads `<lessonDir>/lesson.config.json` = `{ "title": string, "scripts": [paths relative to lessonDir], "guide": { "scripts": [...] } | null }` and writes `<lessonDir>/index.html` (and `<lessonDir>/guide.html` when `guide` is set). Shared scripts load first in this order: katex, geom, engine, glyphs, widgets, player; then the lesson's scripts; then `main.js`.
- Beat shape: `{ id, guide: { learn, teach, ask?, answer? }, run: async (ctx) => void, testDraft? }`. `window.LESSON = { title, beats: [...] }`.
- `ctx` (everything the first lesson's ctx had) plus: `ctx.say(learn, teach)` (learn text to `#caption` subtitle in learning mode; teach text to `#direction` in teaching mode; either may contain `$tex$`), `ctx.mode` (`'learn'|'teach'`), `ctx.uiScale` (1 or 1.25). `ctx.caption(t)` stays as `ctx.say(t, undefined)`.
- `scene.baseInsets = {top,right,bottom,left}` is added to every camera fit; the player sets it from the chrome (zones, subtitle band in learn, direction line in teach). `scene.uiScale` multiplies Label `size` and Dot `r` at draw time.
- DOM ids: `#stage`, `#labels`, `#caption` (subtitle, `aria-live=polite`), `#direction`, `#next` and `#back` (the edge zones, `<button>`s), `#progress`, `#mode-label` (button), `#chooser` (first screen, with buttons `[data-mode=teach]`, `[data-mode=learn]`, link `#guide-link` to `guide.html`).
- `document.body.dataset.lessonMode` = `'learn'|'teach'`; `document.body.dataset.mode` keeps the player state (`running|asking|exploring|done|rebuild`).
- URL `?mode=teach|learn` skips the chooser; the chosen mode is stored in `localStorage['jacobs-mode']` (try/catch) but never skips the chooser on its own.

- [ ] Copy the first lesson's tests into `lessons/shared/test/`, point them at the fixture, and add failing tests: `chooser shows without ?mode`; `?mode=teach skips the chooser and shows the direction line, not subtitles`; `Page Down continues and Page Up goes back`; `locked zone ignores taps` (tap #next on a guess beat with no draft: beat and mode unchanged); `T switches mode in place` (draft kept, caption ↔ direction swapped); `progress line grows with the beat`; `teach mode scales labels by 1.25`; `next zone reads check when a draft exists`.
- [ ] Run `node --test --test-timeout=60000 'lessons/shared/test/*.test.mjs'`: new tests FAIL.
- [ ] Implement. Newsreader: `npm pack @fontsource/newsreader` in the scratchpad, take the latin 400 and 500 normal woff2 files.
- [ ] Run the same command: all PASS. `node lessons/geometric-proof/check.mjs --no-shots` still ok (first lesson untouched).
- [ ] Commit.

### Task 2: The lesson's beats

**Files:**
- Create: `lessons/jacobs-00-intro/lesson.config.json`, `src/island.js` (geometry for this lesson), `src/figures.js` (spotter and surfer line-art, sea contours), `src/lesson.js` (14 beats per spec §7), `test/island.test.mjs`, `test/lesson.test.mjs`

**Interfaces — Consumes:** Task 1. **Produces:** `window.ISLAND` with `A,B,C,center,D,E`, `spotterTotal(p)`, `surferTotal(p)`, `perpFoot(p, side)`, `heat(fn, n)` (≈2,000 sample points inside the triangle → `[{p, v}]`), `lowest(samples)`; `window.LESSON` with 14+ beats, each with a full `guide` (learn, teach, ask, answer).

- [ ] Failing tests in `island.test.mjs`: D=(3.356,2.845) gives DA 4.4, DB 9.1, DC 8.0, total 21.5 (±0.05); E=(9.552,4.360) gives 10.5, 5.0, 7.0, 22.5; surfer distances at (3.349,2.8) are 1.5, 2.8, 6.1, total 10.4; spotterTotal(center)=20.78; spotterTotal(corner)=24; spotterTotal(midpoint of AB)=22.39; surferTotal of 50 random inside points all 10.392 ±1e-9; lowest(heat(spotterTotal)) within 0.4 km of center.
- [ ] Failing tests in `lesson.test.mjs` (Playwright on the built page): every beat has guide.learn and guide.teach; in teach mode no subtitle text is ever shown; the spotter and surfer explores unlock after 3 dragged pins, with "pins n of 3" visible; beat 13's explanation addresses the learner when they tap within 1 km of a side midpoint.
- [ ] Implement beats per spec §7 with the spec's captions, tolerances and colors; captions ≤ 2 lines at 1093 px and ≤ 3 at 360 px. Teach directions ≤ 1 line at 1093 px.
- [ ] Tests PASS; commit.

### Task 3: Teacher's guide

**Files:** Create `lessons/jacobs-00-intro/src/guide.js` (static summary content + generator that reads `window.LESSON`), `lessons/shared/src/guide.css`, `lessons/shared/src/guide-page.html`, test `lessons/jacobs-00-intro/test/guide.test.mjs`.

**Interfaces — Consumes:** beat `guide` fields (Task 2; the generator must also work on the Task 1 fixture). **Produces:** `guide.html` with sections in spec §6b order: Overview, Concepts covered, Examples covered, Where students go wrong, Step-by-step script (table: step, on screen, direction, say, ask, answer), Background for the teacher (marked "beyond the lesson").

- [ ] Failing tests: the six section headings appear in order; every beat id appears once in the script table; the summary names "Elements I.1", "Exercises 2–4", "Exercises 5–7", "Exercise 4"; `guide prints on light paper` (Playwright `page.pdf()` succeeds, computed print background is white, no element wider than the page).
- [ ] Implement; PASS; commit.

### Task 4: Walkthrough checks, screenshots, publish

**Files:** Create `lessons/jacobs-00-intro/check.mjs`.

- [ ] `check.mjs` walks every beat in both modes at the four viewports: guesses by real taps/drags (not `setDraft`), explores by real drags (3 pins); asserts no page errors, no horizontal scroll, subtitle ≤ 2 lines (laptops) / ≤ 3 (phones), direction ≤ 1 line (laptops), next zone locked on guess/explore beats until acted on; one extra pass `teach mode by Page Down` drives the whole lesson with Page Down only (plus the taps the guesses need). Saves `shots/<mode>/<vp>/<nn>-<id>.png`.
- [ ] Run; all ok; inspect screenshots; fix; commit; publish `index.html` and `guide.html` as private Artifacts.
