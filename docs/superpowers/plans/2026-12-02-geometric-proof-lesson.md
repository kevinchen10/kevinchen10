# Geometric Proof Lesson Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** One self-contained HTML lesson, "Geometric Proof and Axiomatic Reasoning", built as 20 steps (split into beats) of Manim-style animation, guesses and reveals.

**Architecture:** The source lives in small files under `lessons/geometric-proof/src/`. A dependency-free Node script (`build.mjs`) inlines them, together with vendored KaTeX and base64 fonts, into `lessons/geometric-proof/index.html`. The delivered page needs no build and makes no network requests. At run time, one SVG stage has a `world` layer (meters, y up, drawn through a camera) and a `hud` layer (pixels). An HTML layer holds the KaTeX labels. A player runs beats as async functions. Back, resume and resize rebuild any beat by replaying the earlier beats in instant mode.

**Tech Stack:** Plain ES2020 JavaScript and SVG, KaTeX 0.16.22 (vendored), Node 22 (`node:test` for unit tests), and the preinstalled Playwright for the walkthrough.

**Spec:** `docs/superpowers/specs/2026-12-02-geometric-proof-lesson-design.md`

## Global Constraints

- Background `#000`. Colors: text `#FFFFFF`; scaffold `#888888` for lines and `#333333` for grass and grid; guess `#FFFF00`; truth `#58C4DD`; right `#83C167`; wrong `#FC6255`; a `#5CD0B3`; b `#F0AC5F`; c `#EE8FC6`; x `#8C93F5`; y `#C08CE8`.
- Easing: `smooth(t) = 10t³ − 15t⁴ + 6t⁵` by default. LaggedStart lag ratio 0.1. Write lag `min(4/(n+1), 0.2)`.
- `<title>Geometric Proof and Axiomatic Reasoning</title>`. No headings, cards or chapter markers inside the lesson.
- No network requests from `index.html` (no `http` URLs in `src=`/`href=`/`url(` outside data URIs).
- Viewports: 1093×530 and 1280×630 CSS px (Windows laptops at 125% and 150% scaling), and 390×844 (phone). No horizontal scroll. No `100vw`.
- Captions are at most about 35 words per beat. They never advance on a timer.
- World: A=(0,0), C=(40,0), B=(40,30), D=(70,0). Heron: bank y=0, house (120,20), barn (210,40), best point (150,0).

## Review Focus

1. Resizing the window or rotating a phone mid-guess: the stage refits, and the guess in progress survives (pinned in Task 4: `resize keeps guess`).
2. Pressing Continue rapidly or double-clicking during an animation: never skips a guess beat (Task 4: `fast clicks stop at guess`).
3. Back across a guess beat and then forward again: the old guess is cleared and Continue is locked again (Task 4: `back clears guess`).
4. Dragging off the stage edge or releasing the pointer outside the window: the drag ends cleanly and the value is clamped (Task 5: `drag clamps`).
5. localStorage throws (private mode): the lesson starts at beat 1 with no error (Task 4: `storage blocked`).

---

### Task 1: Scaffold, KaTeX vendoring, build script, page shell

**Files:**
- Create: `lessons/geometric-proof/build.mjs`, `lessons/geometric-proof/src/page.html`, `src/style.css`, `lessons/geometric-proof/vendor/katex/` (katex.min.js, katex.min.css, fonts: Main-Regular, Main-Italic, Main-Bold, Math-Italic, AMS-Regular, Size1-Regular, Size2-Regular as woff2), `lessons/geometric-proof/README.md`
- Test: `lessons/geometric-proof/test/build.test.mjs`

**Interfaces:**
- Produces: `node lessons/geometric-proof/build.mjs` writes `index.html`. The page has `#stage` (`svg` with `g#world`, `g#hud`), `#labels` (div over the svg), `#caption` (`aria-live="polite"`), `#back`, `#next` buttons, and a top bar with the title. Script order inside the page: katex, geom.js, engine.js, player.js, lesson.js.

- [ ] Write `build.test.mjs`: runs the build. Asserts `index.html` exists, contains the `<title>` above, contains `@font-face` rules only with `data:font/woff2;base64`, and contains no `https?://` inside `src=`, `href=` or `url(`.
- [ ] Run it: FAIL (no build script).
- [ ] Download `katex@0.16.22` with `npm pack` into the scratchpad and copy the files above into `vendor/katex/`. `build.mjs` rewrites the KaTeX CSS `@font-face` rules: the kept fonts become woff2 data URIs, and the rules for fonts not kept are dropped. It inlines the CSS and JS by markers in `page.html` (`<!--CSS-->`, `<!--JS:name-->`).
- [ ] Layout in `style.css`: a grid of top bar, stage and bottom bar. Phone (width < 700 px): the caption is full width above the buttons. Otherwise the caption is on the left with Back and Continue on the right. Body font: KaTeX_Main.
- [ ] Run the test: PASS. Open the page in Playwright at all three viewports: no horizontal scroll, and `katex.renderToString('a')` works.
- [ ] Commit.

### Task 2: Geometry module

**Files:** Create `src/geom.js` (a UMD-style IIFE: `module.exports` in Node, `window.G` in the browser). Test: `test/geom.test.mjs`.

**Interfaces — Produces (`G.*`):** `dist(p,q)`, `taxi(p,q)`, `angleAt(v,p,q)` (degrees, 0 to 180), `pathLength(pts)`, `alongPath(pts,s)` (returns a point), `projectToPath(pts,p)` (returns `{s, point}`), `rotate(p,center,deg)` (counterclockwise is positive), `reflectAcrossY(p,y0)`, `heronPoint(house,barn,bankY)` (returns a point), `lerp`, `lerpPt`. Constants: `LAWN = {A,C,B,D}`, `HERON = {bankY:0, house:[120,20], barn:[210,40]}`, `mulberry32(seed)`.

- [ ] Tests with the spec's values: `alongPath([A,C,B],50)` → [40,10]; `rotate(B,C,-90)` → [70,0]; `angleAt(B,C,D)` = 45 and `angleAt(D,C,B)` = 45; in triangle ABD, the angle at B is 98.13 and at A is 36.87 (±0.01); `taxi(A,B)/10` = 7, `taxi(A,D)/10` = 7, `taxi(B,D)/10` = 6; `heronPoint([120,20],[210,40],0)` → [150,0]; the block length of AB rotated about A by θ from 36.87° to 0 falls steadily from 7 to 5; `projectToPath` clamps to the ends.
- [ ] Run: FAIL. Implement. Run: PASS. Commit.

### Task 3: Animation engine

**Files:** Create `src/engine.js` (`window.E`). Test: `test/engine.test.mjs`, covering only the timing math, which runs in Node with no DOM.

**Interfaces — Produces:**
- `E.rate.{smooth, linear, doubleSmooth, thereAndBack, rushFrom}`.
- `new E.Anim({runTime=1, rateFunc=smooth, lagRatio=0}, {begin(), update(alpha), finish()})`. `E.Group(anims, {lagRatio})`, `E.LaggedStart(anims,{lagRatio=0.1})`, `E.Succession(anims)`, `E.Wait(s)`. Groups lay out child start and end times as in Manim (`start_i = i * lagRatio * childRunTime`).
- Scene: `scene.play(...anims)` returns a promise. `scene.instant` (boolean) makes plays finish at once. `scene.fastForward()` finishes every running animation at once. `scene.add(mob)`, `scene.remove(mob)`, `scene.clear()`, `scene.render()`.
- Camera: `scene.cam = {cx, cy, w}`. `cam.toScreen([x,y])` gives `[px,py]`, and `cam.toWorld([px,py])` the reverse. `scene.frame(region:[x0,y0,x1,y1], {insets:{top,bottom,left,right}, pad})` returns an Anim that moves the camera to fit the region. `scene.frameNow(...)` does the same at once.
- Mobjects (`space: 'world'|'hud'`, a style of `{stroke, width, fill, fillOpacity, opacity, dash}`): `Line(p,q)`, `Poly(pts,{closed})`, `Arc(center,r,deg0,deg1)` (sampled), `Dot(p,{r})`, `Path(d)` (for glyphs, in hud or world units through a transform), `Group(mobs)`, `Label(tex,{at, space, dx, dy, color, size, align})` (KaTeX in `#labels`), `Text(str,{...})` (plain text label in the same layer). Every mobject has `.set(props)`, `.addUpdater(fn)`, `.partial = [t0,t1]` (geometric draw-on) and `.opacity`.
- Animations: `Create(mob)`, `Uncreate(mob)`, `Write(label)` (per-glyph stagger), `FadeIn(mob,{shift})`, `FadeOut(mob,{shift})`, `Transform(mob, targetProps)` (interpolates points and numbers), `Rotate(mob, deg, about)`, `MoveAlong(mob, pts)`, `ShowPassingFlash(pathMob)`, `Indicate(mob)`, `Track(fn)` (calls `fn(alpha)` each frame), `ValueTracker`.
- [ ] Tests: `smooth(0)=0`, `smooth(0.5)=0.5`, `smooth(1)=1`, `smooth'(0)=0`; for a LaggedStart of 3 one-second children with lag 0.1, the child start times are [0, 0.1, 0.2] and the total is 1.2; Succession is a chain (total 3); the Write lag for n=30 is min(4/31, 0.2) ≈ 0.129.
- [ ] Run: FAIL. Implement. Run: PASS. Commit.

### Task 4: Player (beats, navigation, guesses, storage, resize)

**Files:** Create `src/player.js` (`window.P`). Test fixture: `test/fixture-lesson.js` (3 beats, one of them a guess). Test: `test/player.spec.mjs` (Playwright, using the fixture through `build.mjs --fixture`).

**Interfaces — Produces:**
- `P.start(beats, scene)`, where a beat is `{id, run: async (ctx) => void}`.
- `ctx`: `play(...anims)`, `wait(s)`, `caption(text)` (text with `$tex$` inline, and words fading in with a stagger), `ask(spec)` (returns a promise of the guess value; locks Continue until `spec.ready()`, labels it "Check", and resolves on press; in instant mode it returns the stored guess or `spec.default`), `explore(spec)` (locks until `spec.done()`; the label stays "Continue"), `store` (that beat's saved state), `frame(region, opts)`, and `scene`.
- `goTo(i, {animate})`: clears the scene, runs beats 0 to i−1 in instant mode, then runs beat i. Continue during a running beat calls `scene.fastForward()` and sets instant mode until the next `ask`/`explore`. Back calls `goTo(i-1)` and deletes the stored guess of that beat. Resize (debounced 150 ms) re-runs `goTo(i, {animate:false})` and keeps the guess in progress (`ask` specs expose `draft`). Keys: Space, Enter and → continue; ← goes back. Saves `{i}` under the key `gp-lesson-v1`, with every access in try/catch. With reduced motion, run times are multiplied by 0.3.
- [ ] Playwright tests on the fixture: `continue advances`; `guess locks` (Continue is disabled until a draft exists, then reads "Check"); `fast clicks stop at guess` (5 rapid clicks from beat 0 end on the guess beat with Continue disabled); `back clears guess`; `resize keeps guess` (set a draft, resize from 1280×630 to 390×844, the draft is still there); `storage blocked` (stub `localStorage` to throw, the page loads at beat 1, with no page errors); `resume` (reload after reaching beat 2, then accept the offer, which lands on beat 2).
- [ ] Run: FAIL. Implement. Run: PASS. Commit.

### Task 5: Interactive widgets

**Files:** Create `src/widgets.js` (`window.W`). Test: add to `test/player.spec.mjs` using fixture beats.

**Interfaces — Produces:** each returns `{group, value, draft, destroy(), onChange}`, is focusable (`tabindex=0`, `role=slider` or `button`), and takes arrow keys.
- `W.pathMarker(scene, pts, {color:'#FFFF00', step:1, bigStep:5, start})`: drag along a polyline; the value is an arc length in meters.
- `W.angleMarker(scene, center, baseDeg, {min:0, max:150, start})`: the value is in degrees.
- `W.choice(scene, items:[{id, mob|rect}], {})`: the value is an id; the pick is outlined yellow.
- `W.dragPoint(scene, p, {bounds})`: the value is a point (used for the corner in step 4, with a white handle).
- `W.reveal(guessMob, truthMob, {verdict: 'right'|'wrong'|null})`: blue truth beside the yellow guess, plus a ✓/✗ glyph.
- [ ] Tests: `drag clamps` (a pointer drag past the end of the path gives the path length, and a release outside the window ends the drag); `arrow keys` (focus plus ArrowRight ×3 adds 3 to the value).
- [ ] Run: FAIL. Implement. Run: PASS. Commit.

### Task 6: Steps 1–5 (lawn, rope guess, donkey, three ways, promise)

**Files:** Create `src/lesson.js` (`window.LESSON = [...]`) and `src/glyphs.js` (line-art paths: donkey, food pile, tape measure, chain, check, cross).

- [ ] Write the beats exactly as spec §7, steps 1–5, using the captions there, split into beats of at most 35 words. Step 2: `W.pathMarker` on [A,C,B], truth 50; a green ✓ if within 10% (|s−50| ≤ 5), no red. Step 4: `W.dragPoint` for C inside the lawn; `explore` finishes after 4 corners that are at least 5 m apart; the bars update live. Grass: 160 ticks from `mulberry32(7)`.
- [ ] Build, then capture screenshots at the end of each beat at all three viewports (`check.mjs --until=5`). Inspect them: nothing overlaps, every caption fits in 3 lines, and colors are in their roles.
- [ ] Commit.

### Task 7: Steps 6–11 (swing, triangle, angle and side, two gold sides, flip, finish)

- [ ] Beats per spec §7, steps 6–11. Step 6: `W.pathMarker` on [[40,0],[100,0]], truth 30 m past C, a ✓ if within 3 m. Step 8: hinge (a `W.angleMarker`, explore only), then `W.choice` on three sides of a fixed scalene triangle with angles 32°, 58° and 90° shown and sides dashed, so the truth is the side opposite 90°. Step 9: `W.angleMarker` at D, truth 45, ✓ if within 3°, ✗ otherwise. Step 10: the flip is a `Track` that reflects CBD across its axis (the bisector from C) with factor s from 1 to −1, plus Indicate. Step 11: Write `a + b > c` in the quantity colors.
- [ ] Screenshots and inspection, as in Task 6. Commit.

### Task 8: Steps 12–14 (four supports, keep asking why, tree of whys)

- [ ] Before building the tree, check the remaining edges (I.18, I.16, I.5, I.3, I.15) by web search and record the sources in a comment in `lesson.js`. Fix the edges if they differ from the spec.
- [ ] Beats per spec §7, steps 12–14. Chips are hud objects laid out as a 2×2 grid when the stage is narrower than 700 px, otherwise in one row. When chips are on screen, `frame` insets keep the world clear of them. The tree uses short node codes (①–④, I.18, I.16, I.15, P1–P5, SAS, CN5). Tapping a node shows its full statement in the caption and sends a `ShowPassingFlash` along each path from it to the axioms. P5 is dim, with no edges.
- [ ] Screenshots and inspection. Commit.

### Task 9: Steps 15–17 (street grid, confess, SAS stretches)

- [ ] Beats per spec §7, steps 15–17. Step 15: the same `W.pathMarker` as step 2, truth 70 m (= B). Step 16: `W.choice` over the four chips, truth ④; each chip is checked in turn (with the diamond swing for ①). The caption includes the "② passed because our triangle sits square to the streets" line. Step 17: `Rotate` of AB about A from 36.87° to 0°, with a live block-length readout to 2 decimals; Write the refined rule.
- [ ] Screenshots and inspection. Commit.

### Task 10: Steps 18–20 (resolve, Heron, teaser), walkthrough, publish

**Files:** Create `lessons/geometric-proof/check.mjs`.

- [ ] Beats per spec §7, steps 18–20. Heron: `W.pathMarker` along the bank from x=110 to x=230, truth x=150, ✓ if within 4 m. The tempting-answer explanation is always shown, and addressed to the learner when they picked within 4 m of x=165.
- [ ] `check.mjs`: for each viewport, walk every beat. Make each guess (a fixed draft value), assert Continue is disabled before the guess, collect page errors, assert no horizontal scroll and that every caption is under 4 lines, and save `shots/<vp>/<nn>-<id>.png` (gitignored).
- [ ] Run `node lessons/geometric-proof/check.mjs`: all viewports pass with 0 errors. Inspect every screenshot.
- [ ] Commit, push, and publish `index.html` as a private Artifact.
