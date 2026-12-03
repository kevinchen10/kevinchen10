# QuantL front page contract

QuantL is the owner's math website. Today it is a daily math game (six rounds a day, numbered
"No. 42" etc.). It is becoming a site that teaches math topics, with two key parts:
**Play** (the daily math game) and **Learn** (the animated lessons, starting with the Geometry course).
The playground (`playground.html`) previews candidate front pages. Each front is one file,
`fronts/<key>.js`; the Learn section inside it is one of four interchangeable themes
(`themes/*.js`, see `THEME_CONTRACT.md`), chosen separately in the playground.

## The existing QuantL look (match it; it is the brand)

Screenshots of the live game's start screen:
`/tmp/claude-0/-home-user-kevinchen10/42703705-225b-5bd9-8796-dada6a0c3ad8/scratchpad/pg/quantl-laptop.png` and `quantl-phone.png`.
- Ground `#0e0e0e`, text `#fff`, muted `#b9b9b9`, grey `#888`, hairlines `#8888884d`.
- Typeface: KaTeX Main (`font-family: KaTeX_Main, Georgia, serif`; regular, italic, bold are loaded by the playground). Brand text "QuantL" at 24 px top left in the header; a 64 px header with a hairline under it.
- The wordmark: "QuantL" huge, drawn as a hollow outline in blue `#58C4DD` (double-line outline), with faint grey construction circles behind it. Reproduce it with inline SVG text in KaTeX_Main: e.g. two strokes via two `<text>` copies (blue stroke ~5 px under a `#0e0e0e` stroke ~2.5 px, fill none) or `paint-order`; faint `#8888884d` circles behind it. Draw it on (stroke-dasharray) once on mount.
- "The Daily Math Game" in white, "No. 42 · Thursday, December 3" in grey, six round rings numbered 1-6, a white-outlined rectangular "Start" button, two smaller ghost buttons "Monthly Teasers" and "More".
- Round colors by score (0-100): >= 95 blue `#58C4DD` "Bullseye", >= 85 green `#83C167` "A hair off", >= 70 yellow `#FFFF00` "Close", >= 26 teal `#5CD0B3` "In the area", else grey `#888` "Way off"; an unplayed round is a grey ring.
- Motion: eased (`cubic-bezier(.65,0,.35,1)` site-wide, quintic `cubic-bezier(.83,0,.17,1)` for draw-ons), strokes drawing on, staggered reveals; complete at rest; off under `prefers-reduced-motion`.

## A front file

```js
(() => {
  const CSS = `/* every selector starts with .fr-<key> */`;
  window.FRONTS = window.FRONTS || {};
  window.FRONTS['<key>'] = {
    name: 'Short name', blurb: 'One sentence: the idea.',
    mount(root, api) { /* build into root; call api.mountLearn(el) exactly once */ },
    unmount() { /* stop timers, observers, window/document listeners */ },
  };
})();
```

- `root` is an empty `<div class="fr-root fr-<key>">`. Inject CSS once (`<style data-front="<key>">` in `document.head`); every selector prefixed `.fr-<key>`; never style `body`, `html`, bare elements or `.th-*`.
- **Container queries, not media queries**: the parent has `container-type: inline-size; container-name: home` (laptop ~1240 px, phone 390 px, smart board 1600 px). `prefers-reduced-motion` is the one allowed media query.
- No horizontal page scroll at any width >= 360 px. No external requests. Plain JS, inline SVG. Values from `api` are text: use `textContent`.
- The header: "QuantL" brand at the left (links to the top), and two section links **Play** and **Learn** (Learn scrolls to the Learn section in the nearest scrollable ancestor: the playground's phone and board frames scroll inside the device element). Sticky inside the device is fine.
- `api.mountLearn(el)`: give it an empty element; the chosen Learn theme renders inside (it brings its own "Geometry" course heading, mode switch Learn/Teach, Continue link, and every lesson by chapter). Put a section heading "Learn" (or equivalent) above it in your own style. Do not restyle its contents.
- `api.game`: `{ no, dateLabel, rounds: [ {score, color, word} | null ] x6, status: 'new'|'partial'|'done', url, teasersUrl, moreUrl }`. `api.playGame()` opens today's game; `api.playGame('teasers')`, `api.playGame('more')`. Give buttons/links real `href`s (`api.game.url` etc.) and call these from click handlers with `preventDefault()`. The play button label follows status: new "Play today's game", partial "Continue · 4 of 6 played", done "See today's results".
- The learn API is also on `api` (`api.course`, `api.thumbs`, `api.progress(dir)`, `api.mode()`, `api.setMode(m)`, `api.open(dir)`, `api.guide(dir)`), same as `THEME_CONTRACT.md`, if your front shows a Learn summary above the full section.
- Never mention a textbook, its author or page numbers. Courses other than Geometry do not exist yet: do not invent any.
- Smart board: readable from the back of a classroom, targets >= 56 px. Phone: the first screen shows both Play and Learn (at least their entry points).

## Checking

Open `playground.html?front=<key>&theme=<theme>&frame=laptop|phone|board` with Playwright (`import { chromium } from '../../shared/test/helpers.mjs'` in a script under `lessons/home/tools/`); viewport 1280x800 for laptop and board, 390x844 for phone; wait ~7 s for animations. Try it with at least the `contents` and `constructions` Learn themes. One browser at a time (other agents share this 4-CPU machine); close it when done. No page errors; no horizontal page scroll; look at the screenshots and fix anything clipped, overlapping, unreadable or ugly.
