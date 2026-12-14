# Lesson summaries: design

## Intent

Every lesson ends with a summary screen. It shows what the student learned, the key formulas color-coded the way the
lesson colors them, and a way back into any part of the lesson. The user approved the look and behavior in
`lessons/home/playground/summaries-final.html` (the slope lesson): a "Lesson summary" button, an animated intro into
the summary, lots of animation and visuals, color-coded formulas, buttons that never overlap, and no replayed intro
when coming back from a part. This rollout takes that playground into the real player for all 108 lessons, using 4
lanes.

## Goals

- One shared component (`lessons/shared/src/summary.js`, styles in `lessons/shared/src/style.css`). Each lesson
  supplies only data and its own hero figure.
- **The summary opens:**
  - by itself when the last step ends, with the intro;
  - from the "Lesson summary" button at any time, also with the intro (except right after a zoom, below);
  - with no intro when returning from a part the student zoomed into from the summary: it comes back where it was
    left. The next open after a zoom is quiet too, whether by itself or from the button; after that, the intro is
    back.
- Learn mode shows the guesses ledger and the right/wrong chips on the part cards. Teach mode shows neither.
- Each lesson's intro is that lesson's own figure being drawn, not a generic animation. Its words fly into the
  colored formula.
- Phones and Windows laptops, at all the player's sizes. No overlapping buttons. With reduced motion, the summary
  appears without movement.

## Non-goals

- No change to beats, narration, guides or the home.
- No summary in the guide.
- No ads in lessons.

## Constraints

- **Lessons' CSP:**
  - Style elements go by hash, so all summary CSS lives in `style.css` (inlined by the build). The component injects
    no `<style>`; style attributes are fine.
  - `img-src` is `data:` only, so part thumbnails are data: JPEGs in a generated per-lesson file.
- **Colors:**
  - Yellow `#FFFF00` is only for guesses (a chip lands yellow).
  - Blue `#58C4DD` is truth/selection.
  - Green `#83C167` and red `#FC6255` are only for right and wrong.
  - Formula terms use the lesson's own role colors: gold `#F0AC5F`, pink `#EE8FC6`, teal `#5CD0B3`, lavender
    `#C08CE8`, periwinkle `#8C93F5`, white, gray `#888888`.
- **Words:**
  - Never mention the source book, its author or title, or page/exercise numbers.
  - Examples come from the lesson itself.
  - US spelling.
  - "I have to confess" stays where the lesson takes something back, never in a summary.

## Approaches considered

1. **Keep the playground's iframe wrapper per lesson.** It duplicates 30 KB of code 108 times and fights the lesson's
   CSP. Rejected.
2. **A shared component in the player, plus per-lesson data (chosen).** One place to fix bugs. Lanes write only
   content and a figure.
3. **Fully generated summaries from the beats.** These would be generic, with no lesson-specific figure or keep
   points, which the user rejected ("not enough animation or visuals"; never generic). Rejected.

## The per-lesson contract

`lessons/<dir>/src/summary.js` (listed in `lesson.config.json` "scripts" after `src/lesson.js`; not in the guide's
scripts) sets:

```js
window.LESSON_SUMMARY = {
  key: '<i>m</i> = <span class="s-fly" data-fly="rise"><span class="c-pink">rise</span></span> …',
  keep: ['…', '…', '…'],
  hero: {
    viewBox: '0 0 470 300',
    svg: '<path data-a="run" …/>…',
    steps: [['run', 'draw', 420, 520], ['runL', 'fade', 820, 300]],
    end: 2400,
  },
  strip: [{ svg: '<path d="…"/>', value: 'positive', label: 'uphill', beat: 'sign' }],
  parts: [{ title: 'Rise over run', beat: 'run-rise' }],
  guesses: [{ beat: 'ab-guess', q: 'Slope of AB', opts: { s34: '¾', s43: '…' }, right: 's34', see: 'ab-guess' }],
};
```

- **`key`** is the one formula or statement the lesson is about, as HTML. It uses classes `c-gold c-pink c-teal
  c-lav c-peri c-gray`, and `.s-frac` with two spans for a fraction.
  - Words that fly from the hero carry `data-fly="<name>"`, matching a hero element `data-fly-src="<name>"`.
- **`keep`** holds 2 to 4 short takeaways, using the same color classes.
- **`hero.svg`** is a figure from this lesson, in the lesson's colors. Each element in the intro has `data-a`.
  - `steps` are `[name, 'draw' | 'fade' | 'pop' | 'move', startMs, durationMs]`.
  - `draw` needs `pathLength="1"`.
  - `move` carries an element (like slope's plane) from `data-from="x y"` to `data-to="x y"`, turned by
    `data-rot` degrees; with `data-leave` it fades out at the end.
  - A word the formula names with `data-fly="w"` flies in from the figure's `data-fly-src="w"`.
  - Names may repeat.
  - The intro finishes its own figure by `end` (at most 3000 ms). The shared sequence (title, formula, keep points,
    strip, track, cards, chips, ledger, next) runs after it.
- **`strip`** is optional: 2 to 5 small cases that sort the topic into kinds (like slope's four kinds of lines), each
  linking to a beat.
- **`parts`** has 4 to 8 cards in lesson order. Each `beat` is a beat id. The first card's beat is the first beat after
  the quote.
  - `still` (optional) is the beat whose screenshot is the card's thumbnail, when the part's first beat looks bare.
- **`guesses`** has one entry for every beat that asks a choice (its `ask()` answers with an option key; a slider,
  a drag or a typed answer has no entry).
  - `opts` maps each option key the lesson code uses to its label.
  - `right` is the correct key.
  - `see` is the beat that shows why (defaults to `beat`).

`lessons/<dir>/src/summary-thumbs.js` is generated, not hand-written, by `node lessons/shared/summary-thumbs.mjs
<dir>`. It sets `window.LESSON_SUMMARY_THUMBS = { '<beat id>': 'data:image/jpeg;base64,…' }`.
- Each thumbnail is a 480×198 crop of the stage, without its caption band.
- The crops come from the lesson's laptop shots (`shots/learn/laptop125/NN-<beat>.png`), or, if they are missing,
  from a fresh capture of the built lesson.

## The shared component

- **Mounting:**
  - `Player.start` calls `QSummary.mount(player)` when `window.LESSON_SUMMARY` exists.
  - It adds the button inside `#app`. The button is full-label, then icon-only, then moved below `#mode-label` when
    it would touch it (the playground's `fit()`).
  - It adds the overlay `#summary` over the stage-wrap, with a header strip holding the title and "Back to the lesson".
- **Opening at the end:** the summary opens when `player.mode === 'done'` on the last beat, once per arrival.
- **The site build** (`build-site.mjs`) adds `data-next-href` and `data-next-title` to `#app` from `course.js`. The
  summary shows "Next lesson" only when those are present.
- **Guesses** come from `player.guesses()`. A chip or ledger row appears only for a guess actually committed.
- **Zooming into a part:**
  - The card's thumbnail grows to the stage, then `player.goTo(index of beat)`.
  - `fromZoom` and the kept scroll make the next open quiet.
  - Coming back to the end (or pressing the button) opens it quietly, once.
- **Lesson end:** the teaser beat stays, and the summary opens after it.

## Tests

- **Shared unit tests** (`lessons/shared/test/summary.test.mjs`):
  - the data validator;
  - open at the end;
  - the quiet return;
  - Teach mode with no ledger;
  - no overlaps across 7 viewports (the playground's overlap check);
  - reduced motion.
- **Per-lesson checks** (`node lessons/shared/summary-check.mjs <dir>`):
  - the data validates against the lesson's beats (ids exist, every choice question found by replaying the lesson
    has a guesses entry, option keys appear in the lesson source);
  - thumbnails exist for every part;
  - no banned words;
  - US spelling;
  - the lesson builds;
  - no overlap at the summary in Learn and Teach on phone and laptop;
  - no console errors.

## Left to the builder

Exact timings and the card and track layout follow the playground. Per-lesson wording and figures are the lanes'.
