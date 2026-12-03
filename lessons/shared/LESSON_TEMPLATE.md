# Making a new lesson

Copy the shape of `lessons/00-intro` (the pilot). Read its `src/lesson.js` once for the style; everything below is the checklist.
Never name the source book, its author, or its page or exercise numbers anywhere a person can see (text, guide, folder or file names, titles).

## 1. Folder

```
lessons/<nn-name>/            folder name = key in shared/quotes.json
  lesson.config.json
  src/lesson.js               the beats (+ src/figures.js, src/<topic>.js for drawings and maths)
  src/guide.js                the teacher's guide summary
  check.config.mjs            what a learner taps and drags (for shared/check.mjs)
  test/lesson.test.mjs  test/guide.test.mjs  [test/<topic>.test.mjs]
  .gitignore                  index.html, guide.html, shots/   (copy from 00-intro)
```

`lesson.config.json`:
```json
{ "title": "The Lesson's Name", "scripts": ["src/figures.js", "src/lesson.js"],
  "guide": { "scripts": ["src/lesson.js", "src/guide.js"] } }
```
The title is the lesson's name only (no "Lesson 3:", no chapter). Scripts load after the shared engine, in order;
the guide's list needs every script the beats need to load (figures, geometry), then `src/guide.js` last.
`index.html` and `guide.html` are built, not written by hand.

## 2. Quote (required, the build fails without it)

Add `"<folder name>": { "text", "who", "source", "attributed" [, "ask", "answer"] }` to `shared/quotes.json`
(`who` has life years, `source` is work and year, `attributed: true` when the wording is traditional).
The first beat of every lesson is `root.Q.beat()`: `beats.push(root.Q.beat())` before your first `beat(...)`.
It writes the quote on, shows "— who" (or "— attributed to who"), and carries its own guide row. The quote is gone from the stage
once the lesson moves on, so your first real beat starts on a black stage and should reset your state (`S`).
`ask`/`answer` tie the quote to the lesson for the teacher's guide; default ask is "What do you think the quote means?".

## 3. Beats (src/lesson.js)

```js
(function (root) {
  const { Line, Poly, Arc, Dot, Label, Text, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, Indicate } = E;
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat());
  beat('hook', { learn: '...', teach: '...', ask: '...', answer: '...' }, async (ctx) => { ... });
  root.LESSON = { title: 'The Lesson’s Name', beats };
})(window);
```
- `guide` = `{ learn, teach, ask, answer }` on every beat. `learn` is the narration (subtitle, learning mode), `teach` is the one-line direction (teaching mode).
  `*word*` in text is italic, `$tex$` is KaTeX. Calling `ctx.say()` with no arguments shows the beat's own guide text.
- Beats replay: going to beat k clears the stage and re-runs beats 0..k-1 instantly (`ctx.rebuilding`), then beat k with animation.
  So every beat must rebuild the same picture whatever the path: keep shared state in one object `S`, reset it in your first beat, store a learner's guess in `ctx.store`.
- ctx: `say`, `play(anim)`, `wait(s)`, `frame(region, opts)` / `frameNow(region)` (camera, world units, y up), `size`, `narrow` (< 700 px wide), `uiScale` (1.25 in teaching mode), `insets`, `rebuilding`, `store`,
  `ask(widget, { default })` (waits for a guess; Continue is locked until one exists), `explore({ done, ... })` (Continue locked until `done()`).
- Widgets in `W` (shared/src/widgets.js): `choice`, `dragPoint`, `pathMarker`, `angleMarker`, `mark(at, ok)`; the intro's `figures.js` shows `tapPoint` and a draggable `housePoint`.
- Animate with `Create`/`Write`/`FadeIn`/`LaggedStart` (quintic easing, draw-on strokes, staggered reveals). HUD text (`space: 'hud'`) ignores the camera: place it from `ctx.insets` and `ctx.size`.
- Colors: background `#000`, text `#fff`, muted `#888`, guess `#ffff00`, truth `#58C4DD`, right `#83C167`, wrong `#FC6255`.
  Green and red ONLY mean right and wrong. One color per quantity for the whole lesson.

## 4. Shape of the lesson

Quote beat, then: the everyday hook; a guess before every reveal (the learner's yellow guess stays on screen next to the blue truth);
intuition before the formal word (the name appears after the picture); one "I have to confess" beat (measuring is not proving, or the limit of what was shown);
a "your turn" problem whose tempting wrong answer gets its own explanation; the hook resolved at the end; a one-line teaser for the next lesson.
No chapter cards, no section titles inside the lesson. Use the book-derived scene and numbers you were given; if a lesson would need a generic placeholder, say so in your report.

## 5. Limits

- Subtitle: at most 2 lines at 1093 px wide, at most 3 at 360 px. Teach direction: 1 line at 1093 px (2 at phones).
- The text box stays inside the screen and off the figure. Camera insets already keep the drawing clear of the zones and text.
- Windows laptops 1093x530 and 1280x630; phones 390x844 and 360x740. No horizontal scroll.

## 6. Teacher's guide (src/guide.js)

Same file layout as `00-intro/src/guide.js`: `overview {bigIdea, time}` (the quote and its source are added automatically), `concepts [{name, beats:[ids], how}]`,
`examples [{name, beats, onScreen, predict, reveal}]`, `mistakes [{wrong, say}]`, `screens {beatId: 'what is on screen'}` (one entry for every beat except `quote`),
`background [paragraphs]`. Step numbers are made from beat ids, so an unknown id throws. The script table is read from the beats, so it cannot drift.

## 7. check.config.mjs

```js
export default {
  figure: [[x0, y0], [x1, y1]],            // world box the captions must not cover; null, or (beatId, index) => box | null
  act: {                                    // one entry for every beat that locks Continue (guess and explore beats)
    'my-guess':   { right: (h) => h.tapWorld([2, 3]), wrong: (h) => h.tapWorld([9, 1]) },
    'my-explore': { right: async (h) => { await h.drag([8.8, 2.2], [3, 2]); } },   // explore beats: wrong falls back to right; every guess beat must have its own wrong
  },
};
```
`h` = `{ page, touch, tapWorld([x,y]), drag([x,y],[x,y]), clickSel(selector), tapText(text), problem(msg), check(label), shot(suffix), locked(), screenText() }`.
Put lesson-specific assertions (counters, locks after each action) inside `right` with `h.problem(...)`.
The runner fails when a locking beat has no `act` entry.

## 8. Tests

Copy `00-intro/test/lesson.test.mjs` and `guide.test.mjs` and adapt: the temp build folder must be named exactly like the lesson folder (the quote is looked up by it),
every beat has a full guide (the quote beat has no `learn`), teach mode shows no subtitle, captions fit at 1093 and 360 px, explore beats unlock after the action.
Add a `test/<topic>.test.mjs` for any pure maths in `src/<topic>.js`. Quote and chrome behaviour is already covered in `shared/test/`.

## 9. Commands (from /home/user/kevinchen10)

```
node lessons/shared/build.mjs lessons/<nn-name>                          # writes index.html and guide.html
node lessons/shared/check.mjs lessons/<nn-name> [--vp=phone360] [--mode=learn] [--no-shots] [--no-keys]
node --test --test-timeout=300000 'lessons/<nn-name>/test/*.test.mjs'
node --test --test-timeout=300000 'lessons/shared/test/*.test.mjs'       # when you touch shared code
```
Viewport names: `laptop125` (1093x530), `laptop150` (1280x630), `phone` (390x844), `phone360` (360x740).
Screenshots land in `<lessonDir>/shots/<mode>/<vp>/<nn>-<beatId>.png` (nn = step number in the guide); look at them. Run one browser job at a time.
