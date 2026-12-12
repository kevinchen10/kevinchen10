# Phones Sideways Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On phones, Learn, the timeline and every lesson are used sideways. An upright phone gets a turn card with the Swing + protractor scene, and the Learn tap on home plays that scene as the way in.

**Architecture:** One plain-script module, `turn.js`, with its stylesheet `turn.css`, holds the card, the scene, the sensor and the keep-upright choice.
- The home app calls it from `site.js` (route changes) and `zoom.js` (the Learn tap).
- The site build loads it into every lesson page through a script tag.
- Lesson sources and the lesson player are untouched, except for one safe-area rule in the shared stylesheet.

**Tech Stack:** Plain browser JavaScript (no bundler), CSS, Node 22 test scripts with Playwright Chromium (`lessons/shared/test/helpers.mjs` exports `chromium`).

**Spec:** `docs/superpowers/specs/2026-12-12-phone-landscape-design.md`

## Global Constraints

- `$S` means the session scratchpad, `/tmp/claude-0/-home-user-kevinchen10/42703705-225b-5bd9-8796-dada6a0c3ad8/scratchpad`. Nothing from it is committed.

- "Phone" = `matchMedia('(pointer: coarse)').matches` and `Math.min(screen.width, screen.height) <= 520` and `Math.max(screen.width, screen.height) >= 700`. Tablets, laptops and phones narrower than 700 px when sideways behave exactly as today.
- Upright = `matchMedia('(orientation: portrait)').matches`.
- Covered: the home app's `learn`, `course` and `chapter` views and every `learn/<id>/index.html`. Never covered: home, `play/` (the game and the legal pages), and every `guide.html`.
- Colors: black background. Blue `#58C4DD` is for the true reading (wedge, readout). No yellow, green or red in the card. US spelling.
- Card text, exactly:
  - With the sensor: "Turn your phone sideways: the protractor measures it."
  - Without the sensor: "Turn your phone sideways."
  - Rotation-lock hint: "Rotation lock on? Switch it off, or keep it upright."
  - Link: "Can't turn? Keep it upright".
  - Home link: "‹ QuantL home".
- Nothing visible names the source textbook, its author, or page or exercise numbers.
- `localStorage` key `quantl-keep-upright` (value `'1'`). Every read and write is in try/catch. When storage fails, the choice lasts for the page.
- The landing protractor plays only on arrival at the `learn` view. It fades out 2.4 s after it starts.
- Commits end with the two trailer lines from the session's attribution rule. No model names in commits. Push only to `claude/exciting-allen-kx2wa4`.
- Reference for the scene's motion, sizes and timings: the `swingp` scene in the playground (`$S/turnpg/index.html`, lines 164–440; published as artifact 7s9MSjqKLtfEvJLDV5NSYi version 3). Port it; never commit the playground file.

## Review Focus

1. **A sensor event with null `beta`/`gamma`** (desktop Chrome fires one) means no sensor: swing loop, never "NaN°". Test in Task 4.
2. **Back from a covered Learn view to home** while upright removes the card. Test in Task 5.
3. **Storage that throws** (private mode): keep-upright still hides the card on that page. Test in Task 4.
4. **Learn tapped twice fast** plays one scene and navigates once. Test in Task 5.
5. **Turning back upright during the landing protractor** removes the protractor and shows the card, with nothing left on screen. Test in Task 5.

---

### Task 1: Let the site's own pages read the motion sensor

**Files:**
- Modify: `lessons/home/tools/build-site.mjs` (the `Permissions-Policy` list near line 290)
- Modify: `lessons/home/tools/check-security.mjs` (near line 104)

**Interfaces:**
- Produces: built headers contain `accelerometer=(self)` and `gyroscope=(self)`. `magnetometer=()` is unchanged.

- [ ] **Step 1:** Add a rule to `check-security.mjs`: every file's `Permissions-Policy` includes `accelerometer=(self)` and `gyroscope=(self)`, and never `accelerometer=*` or `gyroscope=*`. Label it `motion sensors: own pages only`.
- [ ] **Step 2:** Run `node lessons/home/tools/build-site.mjs --no-lessons && node lessons/home/tools/check-security.mjs --quick`. Expected: FAIL on `motion sensors: own pages only`.
- [ ] **Step 3:** In `build-site.mjs`, write `accelerometer` and `gyroscope` as `(self)` (all three outputs: `_headers`, `vercel.json`, `SECURITY-HEADERS.md`), and update the comment.
- [ ] **Step 4:** Re-run both commands. Expected: `all security checks passed`.
- [ ] **Step 5:** Commit: `fix: the site's own pages may read the phone's tilt`.

### Task 2: Sideways phone sizes in the checks, and safe areas in lessons

**Files:**
- Modify: `lessons/shared/test/helpers.mjs` (`VIEWPORTS`)
- Modify: `lessons/shared/check.mjs` (line 32 default list)
- Modify: `lessons/shared/src/style.css`
- Modify: `lessons/home/playground/playground.html` (`FRAMES`, frame buttons)
- Modify: `lessons/home/tools/check-zoom.mjs` (line 6 default frames, the vertical-scroll rule)
- Test: `lessons/shared/test/chrome.test.mjs`

**Interfaces:**
- Produces: the sizes below are used by Task 3 (`--vp=phoneSide,phoneSideMini`) and Task 6:
  - `VIEWPORTS.phoneSide = { width: 844, height: 390, deviceScaleFactor: 1, isMobile: true, hasTouch: true }`
  - `VIEWPORTS.phoneSideMini = { width: 812, height: 375, … same }`
  - playground frames `phoneside` (844×390) and `phonesidemini` (812×375)
- Produces: CSS custom properties `--sal`/`--sar` on `:root` in lessons (default `env(safe-area-inset-left/right, 0px)`).

- [ ] **Step 1: Failing test** in `chrome.test.mjs`: `test('sideways phone: controls and caption clear a 47px notch')`.
  - Open `FIX` at `VIEWPORTS.phoneSide`.
  - Set `document.documentElement.style.setProperty('--sal','47px')` and `--sar` the same, then wait for the resize rebuild (300 ms).
  - Assert that every visible element in the controls, the caption and `#quantl-home`-style top-right labels (selectors as the existing chrome tests use) has `left >= 47` and `right <= 844 - 47`.
  - Assert no horizontal scroll (`noHScroll`).
- [ ] **Step 2:** Run `node --test lessons/shared/test/chrome.test.mjs`. Expected: FAIL (`left` < 47).
- [ ] **Step 3:** In `style.css`:
  - define `:root{--sal:env(safe-area-inset-left,0px);--sar:env(safe-area-inset-right,0px)}`;
  - inset the page's root container (`#app`) by `--sal`/`--sar`, so the stage the player measures is the area inside the notch.
  - Upright and laptop layouts are unchanged because the insets are 0 there.
- [ ] **Step 4:** Add `phoneSide` and `phoneSideMini` to `VIEWPORTS`. In `check.mjs`, make the default `--vp` list the four existing names written out (`laptop125,laptop150,phone,phone360`), so lesson checks don't double in length.
- [ ] **Step 5:** Run `node --test lessons/shared/test/chrome.test.mjs`. Expected: PASS, including the old tests.
- [ ] **Step 6:** Add frames `phoneside` and `phonesidemini` to `playground.html` and to `check-zoom.mjs`'s defaults. They count as wide frames (no vertical scroll allowed on home and Learn), but course and chapter may scroll vertically, as on the phone frame. Run `node lessons/home/tools/check-zoom.mjs $S/zs phoneside phonesidemini`, read the screenshots, and fix `zoom.js` until it prints no errors.
  - Expected sticking points at 375–390 px tall: the crumbs header, the timeline's scrollbar, and the lesson labels' height.
- [ ] **Step 7:** Run `node lessons/home/tools/check-zoom.mjs $S/zall`. Expected: no errors at all six frames.
- [ ] **Step 8:** Commit: `feat: lessons and the timeline fit sideways phones`.

### Task 3: Every lesson at the sideways sizes

**Files:**
- Modify: whichever lesson or shared widget files the sweep shows need it.
- Create (scratch, not committed): `$S/side-sweep.mjs`

- [ ] **Step 1:** Write `$S/side-sweep.mjs`. For every lesson directory listed in `lessons/home/playground/course.js` as ready, it runs `node lessons/shared/check.mjs <dir> --vp=phoneSide,phoneSideMini --mode=learn --no-keys --fast`, four at a time. For each lesson it saves the exit code, every `problem` line and every `layout warning` line to `$S/side-sweep.json`.
- [ ] **Step 2:** Run it in the background and wait for it to finish.
- [ ] **Step 3:** List the lessons with problems or new layout warnings, meaning warnings not also reported at `laptop125`, by comparing with a `--vp=laptop125` run of the same lessons.
  - **If more than 10 lessons need changes: stop and report the list to the user before fixing.**
- [ ] **Step 4:** Fix each listed lesson. Prefer a fix in the shared widget when the same failure repeats across lessons. Re-run `check.mjs` for each fixed lesson at all six viewports. Expected: exit 0, and no new warnings.
- [ ] **Step 5:** Commit: `fix: lessons that broke at sideways phone sizes`. List the lessons in the body.

### Task 4: The turn module and the lesson card

**Files:**
- Create: `lessons/home/site/turn.js`, `lessons/home/site/turn.css`
- Modify: `lessons/home/tools/build-site.mjs` (copy both files to the publish root; add to every `learn/<id>/index.html`, not `guide.html`: `<link rel="stylesheet" href="../../turn.css">` before `</head>` and `<script src="../../turn.js" data-turn="lesson" defer></script>` before `</body>`; check the CSP page types allow `'self'` for both)
- Create: `lessons/home/tools/check-turn.mjs` (serves `dist/quantl` the way `check-site.mjs` does, and prints `ok`/`FAIL` lines, exit 1 on any FAIL)

**Interfaces:**
- Produces `window.QuantLTurn`:
  - `isPhone(): boolean`: the Global Constraints test.
  - `upright(): boolean`
  - `applies(): boolean`: `isPhone() && !keptUpright`
  - `setActive(on: boolean): void`. While on and `applies() && upright()`, the card covers the page. It appears and disappears with the orientation media query's `change` event. Off removes the card.
  - `enter(): Promise<'turned' | 'upright' | 'home'>`. Task 5 uses this for the Learn tap. It shows the card over the current page, and must be called synchronously inside a click handler, because it calls `DeviceOrientationEvent.requestPermission()` first where that exists. It resolves `'turned'` when the orientation becomes landscape, `'upright'` on the keep-upright link, and `'home'` on the home link; in each case the card is removed.
  - `land(anchor: Element): void`. Task 5 uses this to draw the landing quarter-protractor at the anchor's center, from the angle at the turn (`70` when there was no sensor) to 90.
  - Auto-init: a script tag with `data-turn="lesson"` calls `setActive(true)` on load. `data-turn="site"` does nothing.
- Card DOM:
  - Container: `<div id="qt-card" role="dialog" aria-modal="true" aria-labelledby="qt-cap" data-state="follow|swing|hint|still" data-dir="ccw|cw" data-angle="<integer>">`.
  - Inside it: `svg#qt-scene`, `p#qt-cap`, `button#qt-upright` and `a#qt-home`. The home link's href is `../../` on a lesson and `./` on the site.
- States:
  - `follow`: sensor readings are arriving.
  - `swing`: no sensor; the line swings on a timed loop.
  - `hint`: |angle| ≥ 80 for 1.5 s while still upright; shows the hint caption.
  - `still`: `prefers-reduced-motion: reduce`; the protractor sits at 90° with the right-angle mark.
- Tilt from `deviceorientation`: `angle = atan2(-cos β · sin γ, sin β)` in degrees, from the playground.
  - A positive angle is a counter-clockwise turn (`ccw`); a negative angle mirrors the whole scene left to right (`cw`).
  - An event with `beta` or `gamma` null is ignored.
- A tap anywhere on the card outside its links calls `DeviceOrientationEvent.requestPermission()` where it exists and hasn't been answered, so a lesson opened directly can still follow the tilt.
- `#qt-upright` and `#qt-home` never fade. The caption fades only as the playground does (6°–22°) and returns in `hint`.

- [ ] **Step 1: Failing checks in `check-turn.mjs`, lesson part.** Use lesson `03-2-the-protractor-postulate` on these contexts: phone (390×844, isMobile, hasTouch), `phoneSide`, a laptop (1280×640), and a small phone (375×667, isMobile, hasTouch). Each check below is one `ok()` line:
  - `lesson upright phone: card shows`: `#qt-card` visible, `data-state` is `swing` (no sensor in headless).
  - `lesson sideways phone: no card`
  - `lesson laptop: no card`
  - `small phone: no card`
  - `guide upright phone: no card`: `learn/03-2-…/guide.html` has no `#qt-card` and doesn't load `turn.js`.
  - `game and legal pages: no card`: `play/index.html` and `play/privacy.html` upright on a phone.
  - `keep upright hides and remembers`: click `#qt-upright`, then the card is gone; reload, still gone; `localStorage['quantl-keep-upright'] === '1'`.
  - `sideways clears keep-upright`: next, `setViewportSize(844×390)`, then back to 390×844, and the card shows again.
  - `storage that throws`: use an init script that makes `localStorage.setItem` and `getItem` throw; click `#qt-upright`, and the card is gone, with no page errors.
  - `guesses survive the card`: at `phoneSide`, make the lesson's first guess (use the lesson's `check.config.mjs` `act` for its first guess beat), then go to 390×844 and back. The same beat is showing, and the guess is still drawn (compare `window.__player.state` if exposed, else a screenshot of the figure).
  - `sensor follows`: dispatch `new DeviceOrientationEvent('deviceorientation',{beta:60,gamma:0,alpha:0})` and similar. `data-state` is `follow`, `data-angle` is about 30 (±2), and `data-dir="ccw"`. A reading in the other direction gives `cw`.
  - `null sensor ignored`: dispatch `{beta:null,gamma:null}`. The state stays `swing`, and the text has no `NaN`.
  - `rotation-lock hint`: dispatch readings of about 88° for 1.6 s. `data-state` is `hint`, and the caption is the hint text.
  - `reduced motion still`: with `reducedMotion: 'reduce'`, `data-state` is `still`.
  - `home link`: `#qt-home` href resolves to the site root.
  - `no page errors` anywhere.
- [ ] **Step 2:** Run `node lessons/home/tools/build-site.mjs --no-lessons && node lessons/home/tools/check-turn.mjs`. Expected: FAIL on every check above (no module yet).
- [ ] **Step 3:** Write `turn.css`: the card, scene, caption and links, all positioned inside the safe-area insets.
- [ ] **Step 4:** Write `turn.js`: the interface above, porting the `swingp` scene and the landing protractor from the playground. Build the DOM with `createElement` (no `innerHTML` of anything not fixed), and set styles only through `element.style` or classes.
- [ ] **Step 5:** Add the copy and injection to `build-site.mjs`, with a shape check like the existing ones: throw if `</head>` or `</body>` is missing.
- [ ] **Step 6:** Re-run Step 2's command. Expected: every check `ok`.
- [ ] **Step 7:** Run `node lessons/home/tools/check-security.mjs --quick`. Expected: passes.
- [ ] **Step 8:** Commit: `feat: a turn-sideways card on lessons on upright phones`.

### Task 5: The home app: guarded views, and the Learn tap scene

**Files:**
- Modify: `lessons/home/site/index.html` (load `turn.css` and `turn.js` with `data-turn="site"`, before `site.js`)
- Modify: `lessons/home/site/site.js` (in `onRoute` and at start: `QuantLTurn?.setActive(route.view !== 'home')`)
- Modify: `lessons/home/playground/core/quantl.js` (`go()`: a new `opts.transition === 'cut'` that drops the old view and makes the new one with no animation)
- Modify: `lessons/home/playground/layouts/zoom.js` (the Learn tap, line 510)
- Modify: `lessons/home/tools/check-turn.mjs` (site part)

**Interfaces:**
- Consumes: `QuantLTurn.setActive`, `enter`, `land`, `applies`, `upright` from Task 4.
- The Learn tap, as plain logic: if `window.QuantLTurn` exists, and `applies()` and `upright()`, then call `enter()` synchronously in the handler.
  - On `'turned'`: `ctx.go({view:'learn'}, el, {transition:'cut'})`, then `QuantLTurn.land(<the learn view's [data-zoom-key="geometry"] .zm-tg>)`.
  - On `'upright'`: the usual `'through'` transition.
  - On `'home'`: nothing.
  - Otherwise: the usual `'through'` transition, unchanged.
  - The playground (no `QuantLTurn`) is unchanged.
- `land()` stops and removes itself when the orientation turns back upright.

- [ ] **Step 1: Failing checks in `check-turn.mjs`, site part.**
  - `site home upright: no card`
  - `site #/learn/geometry upright: card shows`; `sideways: no card`
  - `back to home removes card`: open `#/learn` upright (card shown), then `page.goBack()` to home or click the card's home link. There is no `#qt-card`.
  - `Learn tap upright plays the scene`: on home, upright, click `.zm-learn`. `#qt-card` is visible over home, and the route is still home. Then `setViewportSize(844×390)`: within 1 s the route is `#/learn`, `#qt-card` is gone, and `#qt-land` is visible. 3 s later, `#qt-land` is gone.
  - `double tap plays one scene`: click `.zm-learn` twice within 100 ms. There is one `#qt-card`, and after turning there is one history entry for `#/learn`.
  - `keep upright from the scene`: click `.zm-learn`, then `#qt-upright`. The route becomes `#/learn` through the usual transition, and there is no card.
  - `turning back during landing`: right after the turn, go back to 390×844 within 0.5 s. `#qt-land` is gone and `#qt-card` shows.
  - `Learn tap sideways`: at `phoneSide`, click `.zm-learn`. There is no `#qt-card`, and the route is `#/learn` (the usual transition).
  - `laptop unchanged`: at 1280×640, the Learn tap shows no card.
  - `no page errors`
- [ ] **Step 2:** Run `node lessons/home/tools/build-site.mjs --no-lessons && node lessons/home/tools/check-turn.mjs`. Expected: the site checks FAIL and the lesson checks pass.
- [ ] **Step 3:** Implement the `'cut'` transition in `quantl.js`, the guard calls in `site.js`, the script tags in `index.html`, and the Learn tap in `zoom.js`.
- [ ] **Step 4:** Re-run. Expected: all `ok`.
- [ ] **Step 5:** Run `node lessons/home/tools/check-zoom.mjs $S/z5` and `node lessons/home/tools/check-site.mjs $S/s5`. Expected: no errors (the playground and desktop are unchanged).
- [ ] **Step 6:** Commit: `feat: Learn on a phone turns sideways with the protractor`.

### Task 6: Full checks, publish, push

- [ ] **Step 1:** Run the full build: `node lessons/home/tools/build-site.mjs`. Expected: 0 errors.
- [ ] **Step 2:** Run in the background: `node lessons/home/tools/check-security.mjs`. Expected: `all security checks passed`.
- [ ] **Step 3:** Run `node lessons/home/tools/check-turn.mjs`, `node lessons/home/tools/check-site.mjs $S/s6`, `node lessons/home/tools/check-zoom.mjs $S/z6` and `node --test lessons/shared/test/chrome.test.mjs`. Expected: all pass.
- [ ] **Step 4:** Take screenshots at a 390×844 phone, deviceScaleFactor 2, with sensor readings dispatched: the Learn tap at 0°, 45° (both directions) and the hint, then the turn to 844×390 and the landing at 0.3 s and 1.5 s. Look at each one.
- [ ] **Step 5:** Run `bash $S/mkpub.sh`, diff `$S/sitepub` against `$S/sitepub26`, and publish the changed files to artifact VwoP482f6xY17zRApH95Kh as version 29. Then copy `$S/sitepub` over `$S/sitepub26`.
- [ ] **Step 6:** Run `git push -u origin claude/exciting-allen-kx2wa4`.
