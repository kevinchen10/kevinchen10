# Version 1: Make the Target and round cards that wait for Start, Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** In version 1 of the daily game, replace Quick Math with version 2's puzzle ("Make the Target"), and make every round's opening card wait for Start.

**Architecture:** Version 1 is a single prebuilt, minified page (`lessons/home/play/v1/index.html`, a Vite bundle with its own scene engine, round registry and `?debug` hook `window.__quantl.app`). Both changes are edits to that file, kept as small and readable as the bundle allows (new code may be added as a readable block). A new browser check drives the page from `lessons/home/play/v1/` directly, so it runs without a site build; the existing site checks run after a build.

**Tech Stack:** the bundle's own JS; Playwright (`chromium` from `lessons/shared/test/helpers.mjs`); node tools in `lessons/home/tools/`.

**Spec:** `docs/superpowers/specs/2026-12-19-v1-make-the-target-design.md`

## Global Constraints

- Version 2 (`lessons/home/play/index.html`, `lessons/home/daily/`), the rankings server and the home page are not changed.
- Version 1 makes no network request (its CSP has no connect-src). Everything is inline.
- Make the Target: round 3 of 6 every day; 90 seconds; solved at ≤ 30.0 s → 100; from 30 s to 90 s the score falls linearly to 40 (`round(100 − 60·(t−30)/60)`); not solved → 0.
- The puzzle for a day is version 2's schedule entry for that date (`lessons/home/daily/src/schedule.json`: `days[i] = [a,b,c,d,target,S]` for `launch + i` days). A date before launch or past the end uses `days[index mod days.length]` with the index counted from launch (negative indexes wrap). Version 1's day is the day it plays (`?play=`, `?day=`, else the player's local date), as today.
- Card UI follows version 2: four cards, pick a card, an operation (+ − × ÷), then another card, which merge into the result; undo and reset; keyboard 1–4 to pick, + - * / for operations, Backspace undo, Escape reset; exact fractions; solved when one card equals the target. Look and type are version 1's (#0e0e0e, KaTeX_Main, version 1's colors and sounds).
- The round card (all six rounds, practice mode too): name, "Round n of 6 · N seconds", the round's one-line instruction, and the round's how-to line (today shown at the bottom only after the card fades). The primary button reads "Start" (not "Skip"). The clock shows the full time and does not run while the card is up. Start, Enter or Space fades the card as today (0.6 s) and the round and clock begin.
- "Quick Math practice" (More) becomes "Make the Target practice": random puzzles that version 2's solver says have a solution, no clock, a "New puzzle" after each solve.
- No visible "Quick Math" anywhere. The end screen and saved runs name the round "Make the Target".
- US spelling. Never name any textbook.

## Review Focus

1. A round whose card is up for a long time (player away for minutes): clock must still be full, and no timeout ends the round.
2. Pressing Start twice quickly, or Enter while the card is fading: the round starts once, no double clock.
3. Phone portrait (390×844) and phone landscape (844×390): card text and the four cards fit with no sideways scroll; cards are big enough to tap.
4. A division that makes a fraction, and a division by zero: fractions show as a/b, division by zero is refused with a message, nothing breaks.
5. A saved day from before this change (the old day state with a Quick Math score in round 3) loads without errors; the end screen and history still show.

---

### Task 1: The browser check

**Files:**
- Create: `lessons/home/tools/check-v1-target.mjs`

**Interfaces:**
- Produces: `node lessons/home/tools/check-v1-target.mjs [shotdir]`, exit 1 on any failure; serves `lessons/home/play/` on a local port and opens `play/v1/?debug&day=2026-12-19` (and the other queries below). It reads round state from `window.__quantl.app` (`phase`, and new debug fields the bundle exposes: `app.card` = `{name, lines: string[]}` while a card is up, else null; `app.target` = `{numbers:[4], target, seconds, score}` during round 3).

- [ ] **Step 1: Write the checks** (each an `ok(cond, msg)` line):
  - card waits: after the home's Start, round 1's card is up; `#primary` reads `Start`; after 6 s the phase has not left the card and `#timer` still shows the round's full seconds; after clicking Start, within 2 s the phase is play and within 3 s the timer has dropped by at least 1.
  - the card's text: `app.card.lines` includes the round's instruction and its how-to line (the same text that appears in `#hint` during play).
  - Enter starts a round from the card; a double click on Start starts it once (the timer drops by about 1 per second, not 2).
  - round 3 on 2026-12-19: `app.card.name === 'Make the Target'`, its line says `Round 3 of 6 · 90 seconds`; `app.target.numbers`/`target` equal schedule day index 4 (`launch 2026-12-15`).
  - solving round 3 by keyboard with a solution from `lessons/home/daily/src/solver.js` (loaded in node with a small `new Function` wrapper) within 10 s gives a round score of 100; a second context solving after waiting gets the linear score (±1) for its time; a third that lets 90 s run out (use the game's `?limit=` if it shortens rounds, and accept that) gets 0.
  - division by zero is refused with a message in `#hint`; a fraction card shows `a/b`.
  - More lists "Make the Target practice" and no "Quick Math"; practice shows a puzzle with no running timer, and after a solve offers "New puzzle".
  - the page source has no "Quick Math"; no request leaves the page during a full run (page `request` events other than the page itself and `data:`).
  - 390×844 and 844×390: no horizontal scroll on the card and during round 3; each number card is at least 44 px on its short side.
  - an old saved day (a `quantl:day:<date>` value captured from the current bundle before the change, with Quick Math in round 3, fixture written in the check) loads to the end screen with no page errors and names round 3 "Make the Target".
- [ ] **Step 2: Run it against the unchanged page.** Run: `node lessons/home/tools/check-v1-target.mjs`. Expected: FAIL on the card-waits and round 3 checks.

### Task 2: Round cards wait for Start

**Files:** Modify `lessons/home/play/v1/index.html` (the round card, today `cD(...)`: `await e.wait(1.6)` before the fade; the Skip button; the how-to hint shown at round start).

- [ ] Step 1: The card adds the how-to line under the instruction, the button reads Start, and the card waits for Start/Enter/Space (once) instead of 1.6 s; the clock is held at full until then. Expose `app.card`.
- [ ] Step 2: Run the check. Expected: the card checks pass; round 3 checks still fail.
- [ ] Step 3: Commit: `Version 1: each round's card waits for Start`.

### Task 3: Make the Target replaces Quick Math

**Files:** Modify `lessons/home/play/v1/index.html` (round registry, the day's lineup, round 3, scoring, end-screen names); the schedule goes in inline (minified JSON, as version 2's build does).

- [ ] Step 1: Add the round with the rules and scoring in Global Constraints; it takes round 3's place in every day's lineup; its card has the name "Make the Target", instruction "Combine all four numbers with + − × ÷ to make the target.", how-to "Tap a card, an operation, then another card. Undo steps back." Expose `app.target`.
- [ ] Step 2: Replace Quick Math practice with Make the Target practice. Remove Quick Math's code and its opener cutscene where nothing else uses them.
- [ ] Step 3: Old saved days: a stored round-3 entry from Quick Math loads and is shown under the new name.
- [ ] Step 4: Run the check. Expected: all pass.
- [ ] Step 5: Commit: `Version 1: Make the Target replaces Quick Math`.

### Task 4: The site

**Files:** `lessons/home/site/v1-rank.js`, `lessons/home/tools/check-v1-rank.mjs`, `lessons/home/tools/check-site.mjs`, `lessons/home/tools/build-site.mjs` (only where a shape check or a round name needs it), `lessons/home/play/privacy.html` only if it names Quick Math.

- [ ] Step 1: `check-v1-rank.mjs`'s `playToEnd` presses Start on each card (it already clicks `#primary`; confirm it still reaches the end).
- [ ] Step 2: From `lessons/home`: `node tools/build-site.mjs`, then `node tools/check-site.mjs`, `node tools/check-v1-rank.mjs`, `node tools/check-ads.mjs`. Expected: all pass. (Do not run check-security; the controller runs it alone.)
- [ ] Step 3: Commit: `Site: version 1's checks press Start on each round card`.
