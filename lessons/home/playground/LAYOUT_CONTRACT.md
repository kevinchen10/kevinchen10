# QuantL layout contract (playground v3)

QuantL is the owner's math website. It is **an educational site first**. **Learn** (animated
lessons, organised by course) is the main thing and gets most of the screen. The **daily math
game** and the **Monthly Teasers** are secondary activities with small, clear entry points.
The owner's complaints about the previous candidates, all of which this round must fix:
1. too much scrolling;
2. Learn was too small next to the game;
3. Learn looked like it was only Geometry;
4. the logo wasn't the game's real Fourier-series wordmark;
5. clicks had no animation.

`playground.html` previews the candidate layouts. Each layout is one file, `layouts/<key>.js`,
built on the shared core `core/quantl.js` (read it in full before starting; do not edit it.
If it has a bug, describe it in your final report.)

## What the core gives you (`window.QuantL`)

- **`ctx.wordmark(canvas, { start: 0.9, pad, circles, place })`:** the real wordmark.
  - "QuantL" is drawn by 600 rotating vectors, with grey epicycle circles, white vectors and a blue pen. It is the game's own code, and it is the logo.
  - By default it fits and centres the word in the canvas. Give the canvas a CSS size whose aspect ratio is about `QuantL.wordAspect()` (≈ 3.7), with room for the circles.
  - It stops automatically on view change.
- **Motion vocabulary**, as markup in your views. `QuantL.enter` runs it when a view appears; see the comment block "entry" in the core:
  - `data-in="fade|write|create|rule"`
  - `data-at`
  - `data-lag` / `data-run` on a parent, for a LaggedStart
  - `data-dur`

  Use it the way the game's title does: the rule Creates (0.8 s) while headings FadeIn shifted up, then lists or rings LaggedStart (lagRatio .15, 1.2 s). Mark top-level blocks, not every span.
- **`[data-rule]`:** each clickable element that navigates should contain a hairline element marked `data-rule`, such as the rule under a course name or the leader line of a lesson row. Each view should have one main rule under its header, marked `data-rule="main"` (otherwise the first `[data-rule]` in the markup is used).
  - `ctx.go(route, el)` (moving inside the site): the clicked rule travels to the next view's main rule. The old view fades up and out, and the new one enters.
  - `ctx.lesson(dir, el)` and `ctx.play(which, el)` (leaving the site, for a lesson or the game): the clicked rule splits into a small zero matrix, which grows to cover the screen. This is the game's Start transition.
  - The core does all of this. Your job is to put the rules where the eye already is.
- **Data:**
  - `ctx.courses` is the course sequence, in order: Algebra 1, Geometry, Algebra 2, Precalculus, Calculus, Statistics. Each course is `{id, name, status:'ready'|'soon', covers}`. Geometry also has `chapters` (n 0..3, each with `title` and `lessons`) and `lessons`. Each lesson is `{dir, n, title, beats, status:'ready'|'coming', quote:{text, who}}`.
  - `ctx.progress(course)` returns `{done, started, total, next, nextProgress}`.
  - `ctx.lessonNo(course, lesson)` returns "Introduction" or "2.4".
  - `ctx.api.progress(dir)` returns `{i, beats}` or null.
  - `ctx.api.thumbs[dir]` is a JPEG data URI of the lesson's opening scene (white line art on black), for ready lessons.
  - `ctx.api.mode()` / `ctx.api.setMode('learn'|'teach')`.
  - `ctx.api.guide(dir)` (teacher's guide).
  - `ctx.api.toast(msg)`.
- **Game:**
  - `ctx.game` is `{no, dateLabel, rounds:[{score,color,word}|null]×6, status, url, teasersUrl, moreUrl}`.
  - `QuantL.rings(game, {size, gap, numbers})` returns the six round rings as an SVG string. Each ring is grey when unplayed and shows a coloured arc for a score, as on the game's home.
  - `QuantL.playLabel(game)` gives the button text.
  - `ctx.play()`, `ctx.play('teasers')`, `ctx.play('more')`.
- **`QuantL.glyph(courseId, {ready, size})`:** a small line drawing for each course: axes and a line, a triangle in a circle, a parabola, a unit circle and sine, a curve and tangent, a bell curve. White ink with one blue stroke; grey when the course is coming soon. Mark its wrapper `data-in="create"` so it draws on.
- **`QuantL.swap(region, render)`:** an in-place change, such as switching the chapter shown. The old items fade out, you render, and the new items enter.

## A layout file

```js
(() => {
  const CSS = `/* every selector starts with .ly-<key> */`;
  window.LAYOUTS = window.LAYOUTS || {};
  window.LAYOUTS['<key>'] = {
    name: 'Short name', blurb: 'One sentence: the idea.',
    views: {
      home(el, ctx) { /* inject CSS once (<style data-ly="<key>">), render into el; may return a cleanup fn, or { cleanup, move(route) } to handle the next route in place (return a promise) or decline it (return false) */ },
      course(el, ctx, route) { /* route.course === 'geometry'; route.chapter may be set */ },
    },
  };
})();
```

The stage (`#device`, which gets the class `ly-<key>`) is a fixed-size box: the browser viewport.

- **Container queries, not media queries:** the stage has `container-type: inline-size; container-name: home`. The one allowed media query is `prefers-reduced-motion`.
- **Sizes:**

  | Screen | Size |
  |---|---|
  | Laptop | 1280×640 |
  | Windows laptop at 125% | 1093×530 |
  | Phone | 390×760 |
  | Smart board | 1600×900 |

  Your views fill it, with `height:100%` and a flex or grid inside.
- **No scrolling** on the laptop, Windows laptop or board screens, in either view. The course view must fit Chapter 1, which has 9 lessons. Fit it with columns or a compact list, not by shrinking text below 15 px.
- **Phone:** the home's first screen shows the wordmark, all six courses (as entry points) and the game entry. Some vertical scroll is allowed on the phone, but keep it short. The course view shows one chapter at a time.
- **Smart board:** readable from the back of a classroom, with targets of 56 px or more.
- **No horizontal scroll** at any size. No external requests. Plain JS. Inline SVG is fine. Data is text: use `textContent`, or escape it.
- **Style:**
  - Ground `#0e0e0e`, text `#fff`, muted `#b9b9b9`, grey `#888`, hairlines `#8888884d`, blue `#58C4DD` (the primary accent: progress, current lesson, links).
  - Yellow `#FFFF00` only for "you are here", if at all. Green and red never.
  - Type: `font-family: KaTeX_Main, Georgia, serif` (the playground loads regular, italic and bold). Nothing else.
  - No rounded "card UI" defaults, no drop shadows, no gradients. This is a chalk-and-blackboard maths look: hairlines, rules, brackets, tick marks.
- **Copy:**
  - Plain and specific. Course names, "covers" lines, chapter and lesson titles come from the data.
  - Coming-soon courses say "Coming soon" and stay visible (dimmed, using the grey glyph). Clicking one should do something small and honest, such as a toast like "Algebra 1 is coming soon" or a gentle shake. It must not wipe.
  - Never mention a textbook, an author or page numbers. Don't invent courses, lesson counts or features. No slogans or taglines: if you feel the need for one, leave it out and say so in your report.
- **Course view (Geometry):**
  - a header with the course name and its main `data-rule`;
  - a Learn/Teach mode switch, visible before opening a lesson (Teach = a teacher on a smart board; then show a "Guide" link per lesson calling `ctx.api.guide(dir)`);
  - Continue (the next lesson, with its progress);
  - the chapters;
  - each lesson with number, title and progress (done ✓ / a thin blue progress bar / not started), opening through `ctx.lesson(dir, el)`;
  - lessons with `status: 'coming'` dimmed and marked "Coming soon";
  - a way back home through `ctx.go({view:'home'}, el)`.
- **Home view:**
  - The wordmark is prominent.
  - Learn has the six courses, with Geometry's progress and a direct Continue into its next lesson.
  - The game entry: rings, No. and date, the play button, and links to Monthly Teasers and More.

## Checking

Use a script under `lessons/home/tools/`, such as `check-core.mjs`; copy and adapt it. Import `chromium` from `../../shared/test/helpers.mjs`. The page is
`playground.html?layout=<key>&frame=laptop|winlaptop|phone|board`. Screenshot `#device`.

1. Check every screen, in both views. Click Geometry, then a lesson, then back.
2. Wait about 4 s for the entry animations.
3. Look at your screenshots and fix anything that is:
   - clipped or overflowing (check that `#device` `scrollHeight` is no more than `clientHeight` on laptop, winlaptop and board);
   - overlapping, unreadable, cramped or ugly.
4. There must be no page errors. The two ERR_FILE_NOT_FOUND lines for the other layouts' files are expected while they are being written.

Run one browser at a time, because other agents share this 4-CPU machine, and close it when you are done. Do not commit. Do not touch other layouts' files, `core/`, or `playground.html`.
