# Home screen theme contract

The playground (`playground.html`) shows several candidate home screens for the course and lets
the owner pick one. Each candidate is one file, `themes/<key>.js`, loaded by the playground.

## What a theme file does

```js
(() => {
  const CSS = `/* every selector starts with .th-<key> */`;
  window.THEMES = window.THEMES || {};
  window.THEMES['<key>'] = {
    name: 'Short name',                 // 1-3 words, shown in the picker
    blurb: 'One sentence: the idea.',   // shown under the picker
    mount(root, api) { /* build into root; return nothing */ },
    unmount() { /* stop timers, observers, listeners on window/document */ },
  };
})();
```

- `root` is an empty `<div class="th-root th-<key>">`. Inject your CSS once (a `<style data-theme="<key>">` in `document.head`). **Every selector is prefixed `.th-<key>`**; never style `body`, `html` or bare elements.
- **Responsive with container queries, not media queries.** The playground previews each theme at laptop width, phone width (390 px) and smart-board size inside the same window, so `root`'s parent has `container-type: inline-size; container-name: home`. Use `@container home (max-width: 600px) { ... }` etc. `@media (prefers-reduced-motion: reduce)` is the one media query allowed.
- No horizontal scrolling of the page at any width >= 360 px. Vertical scrolling is fine.
- No external requests. Fonts are already loaded by the playground: "Newsreader" (400, 400 italic, 500) for text; KaTeX is not loaded. Use `font-family: Newsreader, Georgia, serif`.
- Plain JS (no libraries), inline SVG for drawings. Values from `api.course` are text: use `textContent` or escape before putting them in HTML.

## `api`

- `api.course` = `window.COURSE` = `{ chapters: [{ n, title, lessons: [{ dir, n, title, beats, status, hook, quote: { text, who } | null }] }] }`.
  - Chapter `n` 0 is the Introduction (one lesson). Chapters 1-3 follow. `status` is `'ready'` or `'coming'` (Chapter 3 is still being made: show it, clearly not openable yet). `beats` = number of steps (null when coming). `hook` = a word naming the lesson's opening scene.
- `api.thumbs[dir]` = a small JPEG data URI of the lesson's opening scene (white line art on black, 360 px wide), for ready lessons only.
- `api.progress(dir)` -> `{ i, beats }` (i = steps done, 0..beats) or `null` (never opened). The playground returns sample progress.
- `api.mode()` -> `'learn' | 'teach'`; `api.setMode(m)`. Learning mode = a student alone; teaching mode = a teacher clicking through on a smart board (directions only). The home screen must let the user pick the mode before opening a lesson, visibly and simply.
- `api.open(dir)` opens a lesson (in the playground it shows a toast). Also give each lesson link a real `href = dir + '/index.html'` and call `api.open(dir)` from its click handler with `preventDefault()`.
- `api.guide(dir)` opens the printable teacher's guide (`dir + '/guide.html'`). Teaching mode should make the guide easy to reach.

## Look (fixed by the owner; same as the lessons)

- Background `#000`, text `#fff`, muted `#888`, faint `#333`.
- Lesson color roles: yellow `#FFFF00` = a guess, blue `#58C4DD` = truth, green `#83C167` / red `#FC6255` only for right/wrong. On the home screen: blue is the primary color (links, progress, the current lesson); yellow may mark "you are here"; never use green/red for anything but right/wrong. Secondary colors available: teal `#5CD0B3`, gold `#F0AC5F`, pink `#EE8FC6`, periwinkle `#8C93F5`, violet `#C08CE8`.
- Manim feel: quintic ease-in-out (`cubic-bezier(.83,0,.17,1)` is close), strokes that draw on (`stroke-dasharray` / `stroke-dashoffset`), staggered reveals. Motion plays once on mount, is complete at rest, and is off under `prefers-reduced-motion`.
- Smart board: at the smart-board preview (container about 1600 px wide) everything must be readable from the back of a classroom and tap targets >= 56 px.
- Never mention a textbook, its author or page numbers. The page title of the real home screen will be the course name only.

## Checking your theme

Open `playground.html?theme=<key>&frame=laptop|phone|board` with Playwright (`import { chromium } from '../../shared/test/helpers.mjs'` from a script in `lessons/home/tools/`); screenshot at viewport 1280x800 for laptop and board, 390x844 for phone. Another agent may be running browser checks on this machine: one browser at a time, close it when done. No page errors. Look at your screenshots and fix anything clipped, overlapping, unreadable or ugly.
