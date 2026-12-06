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
intuition before the formal word (the name appears after the picture); one "I have to confess" beat only where the lesson takes back something it drew, said or skipped earlier (a drawing that cheated, a case left out, measuring is not proving); a point that is only new or surprising is stated plainly, and never invent a personal admission ("it fooled me at first");
a "your turn" problem whose tempting wrong answer gets its own explanation; the hook resolved at the end; a one-line teaser for the next lesson.
No chapter cards, no section titles inside the lesson. Use the book-derived scene and numbers you were given; if a lesson would need a generic placeholder, say so in your report.

### Written for someone who has never seen the topic (the first-timer rules)

The reader is a student meeting the topic for the first time, with no teacher beside them. 3Blue1Brown is the model:
names come after the thing is on screen and understood, every step says why, and questions arrive only once the pieces are clear.
1. **Show before you name or ask.** Every object (a post, a ray, a protractor, a marker) is on screen, and explained in everyday words if it is not common, *before* any caption names it or asks about it. A question never mentions something the learner has not yet seen.
2. **One idea per beat, and use as many beats as the ideas need.** A beat's caption carries one idea. If explaining needs more words than the caption limit, split it into more beats (show / name / state the rule / ask); never squeeze two ideas into one caption. Narration-only beats are fine and expected.
3. **Say why.** After a rule or a reveal, the caption (or the next beat) gives the reason in plain words, not only the fact.
4. **Simpler case first.** Before the general question, show the simplest case (one post before two, three points before five).
5. **Connect to what the learner knows.** Tie a new idea to an everyday thing or to an earlier lesson in a sentence.
6. **Directions name the object and the action.** “Tap 1, 2 or 3 posts below”, “Drag the yellow marker on the number line”, “Drag each card onto true or false”. Never “tap your answer” or “drag the marker” alone.
7. **Define every new word where it first appears**, in the same caption or the one before (a *postulate* is a rule we agree to start from; “co-” means together).
8. **End with the takeaway.** Before the teaser, one beat states on screen what to keep from the lesson (the rules or the key idea), not only the hook's resolution.
9. **US spelling** in everything a person reads (color, gray, center, kilometer, around, labeled).

Review every lesson with the first-timer check: read only the learning-mode captions in order, as a student who has never seen geometry, and flag every word, symbol or step that has not been shown or explained by then.

## 5. Limits

- Subtitle: at most 2 lines at 1093 px wide, at most 3 at 360 px. Teach direction: 1 line at 1093 px (2 at phones).
  This limit is per beat, not per idea: when an explanation needs more room, add beats (see the first-timer rules), don't cut the explanation.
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

## 10. Widget APIs added for Chapters 1 and 2

All scripts are built into every lesson in this order: widgets, options, connect, proof, logic, numberline, quote, player. Beats must start with `ctx.scene.clear()` when they reuse a widget.
Every widget below follows the base contract (`draft`, `setDraft`, `on(fn)`, `onChange` owned by the player, `lock()`, `destroy()`, `mobs`), so `ctx.ask(widget, { default })` works.
Explore widgets (`NL.line().ruler`, `W.connect` with no right answer) call `ctx.poke()` from `w.on(...)`. Frames are square, 1.5 px grey (pick yellow 2.5 px, truth blue); green and red appear only for right and wrong.
Each API below is the header comment of its source file; the source is authoritative.

### W.options and W.sorter (src/options.js)
```
FINAL API
  W.options(scene, items, opts)
    items  [{ id, text, tex? }]   text <= 70 characters (plain, or KaTeX when tex is true)
    opts   { layout: 'auto'|'row'|'column' (auto: row when every box fits on one line and the stage is >= 700 px wide),
             place: 'bottom'|'top' (bottom = just above the subtitle band), size (font px, 17; 15 narrow),
             maxBox (px, 300), markWrong (false) }
    returns the W.choice widget plus
      show() Anim | reveal(rightId) Anim | hide() Anim | judge() 'right'|'wrong'|undefined (after reveal)
      rect(id) -> { x, y, w, h } hud px | inset() -> { bottom } or { top } (px band, for ctx.frame insets)
    on(fn) fires with the picked id. Hit element of each box: data-opt="<id>".
    Look: key buttons (src/keys.js): a black face in a square 1.5 px grey frame on a base 5 px deep; a press drops the face
    and label onto the base and they spring back in 80 ms; the pick is yellow 2.5 px, base too; reveal draws a blue 2.5 px
    frame just outside the right key, base included;
    check mark beside a right pick, cross beside a wrong pick only when markWrong.

  W.sorter(scene, cards, bins, opts)
    cards  [{ id, text, tag?, tex? }]  text <= 130 characters; tag <= 22 characters (the label left in the bin;
           defaults to text when text is short enough, otherwise a tag is required and the call throws)
    bins   [{ id, text }] (2 or 3 labeled boxes in a row above the subtitle band) or euler.regions() from LG.euler
           ([{ id, hit, anchor }]: the diagram's regions are the bins; tags sit at the anchor and stack downward)
    opts   { size (16; 14 narrow), markWrong (false), counter (true: reveal writes "n of N match") }
    The next card is dealt face up above the bins; tap a bin (or drag the card onto it) to place it.
    Tap a placed tag to take that card back (it is dealt again next). draft is undefined until every card is placed,
    then { [cardId]: binId }.  on(fn) fires on every placement or take-back with the partial map.
    returns the widget plus show() | reveal(key) | score(key) -> { right, total, wrong } | placed() | inset() -> { bottom }
    The dealt card always uses a band at the bottom of the stage; Euler bins add nothing more (they live in the figure).
    DOM: dealt card data-card="<id>"; box bins data-bin="<id>"; placed tags data-tag="<cardId>"; Euler bins are the
    diagram's own data-region paths (their data-region-anchor points mark where tags go).
```

### W.connect (src/connect.js)
```
FINAL API
  W.connect(scene, pts, opts)
    pts   [{ id, p: [x, y] world, label (KaTeX), side?: 'above'|'below'|'left'|'right' (default 'above') }]
    opts  { draw: 'segment' (default) | 'line' (the whole line through the pair, clipped to `clip`, with arrowheads),
            clip: [x0, y0, x1, y1] world box (required for 'line'),
            allow(a, b) -> true, or a reason of at most 30 characters ("That's a side.")  (a, b are point ids, in `pts` order),
            color ('#ffffff'), width (px, 2), need (joins needed before draft is defined; default: number of allowed pairs),
            drawDots (default true; false when the lesson drew the dots and labels) }
    Tap a point: it gets a yellow ring. Tap another: the pair joins (draws on in 0.5 s) and the selection clears.
    Tap the selected point again: unselect. A pair already joined flashes and does not count again. A pair `allow`
    refuses flashes grey and dashed for 0.6 s with its reason, and is not joined.
    returns the widget plus joins() -> [[a, b], ...] (in the order drawn) | count() | allPairs() | undo() | clear() Anim
    draft is undefined until count() >= need, then joins().  setDraft(pairs) draws exactly those joins at once.
    on(fn) receives { kind: 'select'|'unselect'|'join'|'repeat'|'refused', a, b, reason, count }.
    DOM: each point's hit circle (r 22 px x uiScale) has data-pt="<id>", role button, aria-label "point <label>", aria-pressed.
```

### W.proof (src/proof.js)
```
FINAL API
  W.proof(scene, rows, opts)
    rows  [{ id, s, r }]: s a statement (KaTeX; \textcolor allowed), r its reason (plain text, <= 60 characters); at most 7 rows
    opts  { place: 'left'|'right'|'top' (default 'left' on a stage >= 700 px wide, 'top' when narrow),
            width (px; default 46% of the stage beside a figure, the full width between the side zones on top),
            size (17; 14 narrow; x uiScale), numbered (true), header (true; never when narrow) }
    Wide layout: statements white, reasons grey in a second column. Narrow layout: one column, each reason under its
    statement in grey italic at 0.85 x size.
    returns
      show({ from, upTo }) Anim: rows write on one at a time (ids; default first and last)
      blank(id, part) (instant): cell 's' or 'r' becomes a dashed 1.5 px grey box the size of its text
      fill(id, part, text, { color }) Anim (default color truth blue) | set(id, part, text, { color }) the same at once
      flash(id) Anim | mark(id, ok) -> a W.mark glyph beside the row (not yet in the scene) | hide() Anim
      rowBox(id) -> { x, y, w, h } hud px | inset() -> { left } or { right } beside a figure, { top } on top | mobs
    DOM: every label of a row carries data-row="<id>" (and data-cell="n|s|r").
```

### NL (src/numberline.js)
```
FINAL API
  Numbering: coordinate c sits at world point [at + dir * unit * c, y].  NL.map({ at, unit, dir }) -> { x(c), c(wx) }.
  NL.snap(v, step, [lo, hi]) nearest multiple of step, clamped.  NL.fmt(c) integers plain, up to 3 decimals without
  trailing zeros, true minus "−", thousands comma (1,164).

  NL.line(scene, opts)
    opts  { y (0), at (0), unit (1), dir (1 numbers grow right, -1 left), span: [c0, c1] (required),
            look: 'line' (default) | 'ruler', arrows (true; 'line' only), band (world units, 0.9 * unit; 'ruler'),
            ticks: { every = 1, label = 1 (step | array of coordinates | 0), minor = 0 },
            color, numColor ('#888888'), size (16; 13 narrow; x uiScale), z (10), id ('nl') }
    'line': white 2 px line over the span plus 0.6 unit at each end, arrowheads, 8 px ticks, numbers under the ticks.
    'ruler': the white line stays fixed; a hollow grey band hangs under it (y down to y - band) carrying ticks (whole
            units 40% of the band, minor 25%) and numbers. slide, flip, extend and ruler() move the band, never the line.
    returns line:
      mobs | x(c) -> world point | c(p) -> coordinate of the foot of p | state() -> { at, unit, dir } | set({ at, dir }) instant
      show({ runTime }) Anim | hide() Anim | slide(dAt, opts) Anim | flip(pivotC, opts) Anim | extend(span, opts) Anim
      point(id, where, opts) -> pt   where: { c } (rides the numbering) or { x } (fixed in the world)
           opts { name (KaTeX, default id, '' none), nameSide ('above'|'below'), color ('#fff'), r (5), coord (false),
                  coordColor ('#5CD0B3') }   pt: c(), x(), moveTo(c, opts) Anim, show(), hide() Anims, mobs
      bar(a, b, opts) -> mob   a, b coordinates or pts (followed live); opts { color (required), width (6), lift (0),
           label (KaTeX | (ca, cb) => KaTeX), labelColor }  bar.grow(opts) Anim, bar.set({ a, b, lift }), bar.moveTo({ a, b, lift }, opts) Anim
      brace(a, b, opts) -> mob  opts { side ('above'|'below'), color ('#F0AC5F'), label (KaTeX | fn of the two coordinates) }
           brace.show() Anim, brace.set({ a, b })
      ruler(opts) -> explore widget ('ruler' look): drag the band sideways. opts { snap (unit), bounds: [atMin, atMax], onRelease(state) }
           on(fn) fires with state() on every move; lock(); arrow keys move by snap (Shift: 5 x). DOM: band hit path data-ruler="<id>".
      marker(opts) -> guess widget: opts { id ('m'), range (span), snap (1), start (middle of range; grey until the learner acts),
           readout (true), fmt (NL.fmt), label (aria-label) }. A tap on the line inside range puts the marker there, dragging moves it,
           arrows step by snap (Shift 5 x), Home/End jump. draft = the snapped coordinate.
           reveal(truth, { tol = 0, markWrong = false, label }) Anim: a blue dot at truth with its value in blue; a check mark beside
           the yellow marker when |draft - truth| <= tol; a cross only with markWrong.  judge() -> 'right'|'wrong'|undefined.
           DOM: hit band data-track="<id>", handle data-marker="<id>" (role slider, aria-valuenow).
      region(pad = 0.5) -> world box [x0, y0, x1, y1] | on(fn) fires with state() whenever the numbering moves
```

### LG (src/logic.js)
```
FINAL API
  Pure: LG.layout(name, ids?) -> { [id]: { c: [x, y], r } } in units of R   (names below; ids are the circle ids, outermost first)
        LG.anchors(name, ids?) -> { [regionId]: [x, y], out: [x, y] }       (where tags and tokens sit)
        LG.regionAt(geom, p)  -> id of the smallest circle containing p (ties: the earlier one), 'out' inside the
                                 diagram's box (|x| <= 1.45, |y| <= 1.2), else null   (p in units of R from the center)
        LG.score(draft, key)  -> { right, total, wrong: [ids] }
  LG.euler(scene, { circles: [{ id, label, color, angle? }], layout | geom, center = [0, 0], R = 4, labelSize = 16 })
    layout 'nested' (ids outer, inner), 'nested3' (c, b, a), 'side' (outer, inner1, inner2), 'same' (first, second), or an explicit
    geom { [id]: { c, r } } in units of R. Geometry (units of R):
      nested  outer (0,0) r1; inner (-0.28,-0.18) r0.48; anchors inner (-0.28,-0.18), ring (0.55,0.35), out (1.15,-0.85)
      nested3 c (0,0) r1; b (-0.2,-0.14) r0.7; a (-0.36,-0.26) r0.36; anchors a (-0.36,-0.26), b (0.2,0.25), c (0.62,0.55), out (1.15,-0.85)
      side    outer (0,0) r1; inner1 (-0.42,-0.12) r0.36; inner2 (0.42,-0.12) r0.36; anchors inner centers, outer (0,0.62), out
      same    both (0,0) r1; anchors first (0,0), out
    returns { show(), morph(layoutOrGeom), moveTo(center), add(circle), remove(id), shade(regionId, color), unshade(regionId),
              token(id, regionId, { label }), moveToken(id, regionId), ghost(id, regionIds, { label }), regionChoice({ markWrong }),
              regions(), circle(id), label(id), anchor(regionId), region(), mobs }
    All but token (returns the Dot mob, already placed), regions, circle, label, anchor, region and regionChoice return Anims.
    regionChoice: tap the diagram; draft = region id (a yellow dot marks the tap); reveal(rightIds) shades the right regions blue
    (check mark if the pick is right, cross only with markWrong); judge().
    DOM: one hit path per region data-region="<id>"; an invisible 2 px data-region-anchor="<id>" point at each anchor.
  LG.ifThen(scene, { a, b, notA, notB, colors: { a, b }, form, text }, { at, space, width, size = 20, align })
    phrases may carry *negating words* (drawn white). form: 'if-then' | 'b-if-a' | 'only-if' | 'iff' | 'plain' (text with {a} {b}).
    returns { show(), converse(), inverse(), contrapositive(), toForm(form), toSymbols(), toWords(), phrase(part), bounds(), askPart({ markWrong }), mobs, state }
    converse / inverse / contrapositive toggle (swap the halves / negate both / both). state = { form, swapped, negated, symbols }.
    `at` is the top-center of the sentence (top-left with align 'left'); space 'hud' (default, px) or 'world'.
    askPart: widget; draft 'a' | 'b'; reveal(rightPart) underlines the right phrase in blue; judge(); DOM data-part="a|b".
  LG.chain(scene, nodes, opts), LG.truth(scene, at, value, opts), LG.highlight(label, phrase, opts): see their headers below.
```

### LG.chain, LG.truth, LG.highlight (src/logic.js)
```
---------------------------------------------------------------- LG.chain
  LG.chain(scene, nodes, opts)
    nodes [{ id, text, color?, tex? }]  text <= 80 chars; text may carry [#hex|colored words] and *white words*
    opts  { layout: 'auto'|'row'|'snake'|'column' (auto: row if it fits, snake at >= 700 px, column when narrow; a row whose boxes
            would be under 110 px wide becomes a column),
            place: 'top'|'bottom'|'center' (top), size (17; 14 narrow), boxed (true), arrows (true) }
    returns { show({ upTo }), link(), flash(id), relabel({ [id]: { text, tex } }), flip(id, text), strike(id),
              contradiction(afterId, text), append(node), collapse(firstId, lastId, text), box(id), order(opts), inset(), mobs }
    All but box, order, inset and mobs return Anims. collapse text may use [1|words] and [2|words] for the first and last node's colors.
    order({ scramble }) -> widget: nodes start scrambled in a pool; tap a pool node to append it, tap a placed node to return it
    and every node after it. draft = array of ids once all are placed. reveal(rightOrder) writes the right order in blue if different.
    A node's text wraps inside its frame. DOM: each node frame data-link="<id>".
---------------------------------------------------------------- LG.truth
A statement's truth lamp: true = white filled disc "true"; false = grey hollow ring "false"; null = dashed ring "?". Never green or red.
  LG.truth(scene, at, value, { space: 'world'|'hud' (world), size (14), label (true) }) -> Dot mob with set(value) -> Anim (cross-fade)
---------------------------------------------------------------- LG.highlight
  LG.highlight(label, phrase, { color ('#ffffff'), underline (true; else recolors the words), runTime (0.6) }) -> Anim
  phrase: a substring of the label's words, or [i, j] indices of its words (inclusive). LG.highlight.clear(label) removes it.
  Highlights are re-applied when the label is rebuilt (resize, mode switch).
```

### Geometry helpers (src/geom.js, G.*)
- `G.collinear(p, q, r, eps = 1e-9)` true when the three points lie on one line.
- `G.segmentsCross(p1, p2, q1, q2)` true when the closed segments share a point other than a shared endpoint (a T-touch counts).
- `G.clipLine(p, q, box)` the infinite line through p and q clipped to `[x0, y0, x1, y1]`; `[a, b]` ordered from the p side, or null when it misses the box.

### Checker helper (check.mjs)
`h.dragSel(fromSel, toSel)` presses at the center of the first element matching `fromSel`, moves in 8 steps to the center of the first match of `toSel`, releases; throws `no element <sel>`.
Hit elements carry `data-opt`, `data-card`, `data-bin`, `data-tag`, `data-pt`, `data-row`, `data-region`, `data-part`, `data-link`, `data-ruler`, `data-track`, `data-marker`; use them with `h.clickSel` and `h.dragSel`.

## 11. Widget APIs added for Chapter 3

### AN (src/angles.js, loaded after NL)

Angles are degrees; a heading is counterclockwise from +x in world units (y up). A numbering is `{ base, dir }`: coordinate c lies at heading
`base + dir * c`. Sizes are CSS px × `scene.uiScale`. Colors: idle `#888888`, the learner's guess `#FFFF00`, revealed truth `#58C4DD`, the check mark via
`W.mark`, a cross only with `markWrong`; every other color is the lesson's. Every method that returns an Anim ends in its final state at once when
`scene.instant` is true. Every tappable or draggable element has role `button` or `slider`, `tabindex`, an `aria-label`, and loses them on `lock()`.

Pure helpers (also `require('./angles.js')` in Node): `AN.polar(at, r, deg)`, `AN.norm(deg)` ([0, 360)), `AN.gap(h1, h2)` ([0, 180]),
`AN.coord({ base, dir }, heading)` ([0, 360)), `AN.heading({ base, dir }, c)` (`base + dir * c`, not wrapped), `AN.between(a, b, c)` (strictly, either way round),
`AN.halfRotation(headings)` (`{ base, coords }` or `null` when the widest gap is under 180), `AN.dms(deg, { seconds })` (`"9°30′"`, `"0°6′0″"`).

`AN.arc(scene, v, p, q, opts)` returns a mob (it owns its label and wedge): an angle mark at `v` from the direction of `p` to the direction of `q`
(points or functions, followed live).
- opts: `dir` ('short' | 'ccw' | 'cw'; a straight angle needs ccw or cw), `rpx` (34; 46, 58 for nested marks), `color`, `width` (2.5), `fill` (0..1), `z` (12),
  `right` ('auto': within 0.25° of 90 the arc becomes a square drawn along the two sides; true; false),
  `label` (KaTeX | `'measure'` | `(m) => KaTeX` | `''`), `labelColor`, `labelGap` (14), `size` (18).
- `deg()`, `show()`, `hide()`, `flash()` (Anims), `set(opts)` (options, or any mob style such as `{ stroke }`, so `W.choice` can color it), `mid(t = 1)` (world point on the bisector), `region(pad)`.

`AN.fan(scene, { at, name, nameDeg, len, numbering, rays: [{ id, deg | coord, len, name, at, dot, color, width, arrow, dash, opposite }] })`:
- `ray(id)` → `{ id, deg(), coord(), tip(), point(t), mobs }`; `show({ ids, lag })`, `hide()`, `add(ray)`, `remove(id)` (Anims);
  `turn(id, deg, { by, runTime })` (the shortest way, or `by` degrees), `turnTo(id, { coord })` (Anims); `set(id, deg)` (instant);
  `angle(a, b)`, `coordOf(id)`, `arc(a, b, opts)` (an `AN.arc` that follows the rays), `region(pad)`, `numbering`, `at`, `mobs`.
- `sector(a, b, { r, dir })` → an invisible wedge, `hit: 'all'`, `data-sector="a-b"`: pass it to `W.choice` as an item's `hit` (the item's `mob` is the arc).
  `sectorPoint(a, b, t = 0.5)` → the world point to tap in a walkthrough.
- `drag(id, { range | coords, snap, onRelease, label })` → explore widget. Press on the ray (30 px band) or on its 26 px tip handle (`data-ray="<id>"`, role slider,
  `aria-valuenow` = the coordinate). The ray points at the pointer's heading; `range` clamps to the angularly nearer end and never wraps; values below 0 are allowed.
  `on(fn)` fires `{ id, deg, coord }` on every move; `onRelease` once per release and per key press. Arrow keys step by `snap` (Shift: 5 ×). A ray with `opposite` takes its partner along.

`AN.protractor(scene, { at | fan, r, kind, base, dir, ticks, spokes, color, numColor, size, id, z })`: a numbered half or full rotation. With `fan`, the protractor
shares the fan's `numbering`, so turning it changes the fan's coordinates, never its rays. `state()`, `set()`, `coord(heading)`, `heading(c)`, `point(c, t)`,
`show()`, `hide()`, `turn(dDeg)`, `flip()` (c becomes 180 − c), `moveTo({ at, base, dir })` (Anims), `readout(fan, ids, { color })` (a group of live teal
coordinates, hidden while a ray lies outside a half protractor; `values()`, `show()`, `hide()`), `rotate({ snap, bounds, onRelease })` (explore widget, drag the band,
`data-prot="<id>"`), `marker(opts)` (an `AN.rayGuess` bound to it), `region(pad)`, `on(fn)`. 1° ticks are drawn only while 1° spans 4 px on screen.

`AN.rayGuess(scene, { at, base, dir, range, snap, start, r, hit, readout, fmt, arc, id, label })`: a guess widget (`draft` is the snapped value; `ctx.ask(w, { default })`).
A tap or drag in the sector (`data-track="<id>"`) sets the ray; the tip handle is `data-marker="<id>"`. `reveal(truth | [lo, hi], { tol, markWrong, open, label })` (Anim),
`judge()`, `region(pad)`. Walkthroughs tap `AN.polar(at, 0.8 * r, heading)`.

### Shared-code behavior added with Chapter 3

- `LG.chain(scene, nodes, { insets })` and `W.options(scene, items, { insets })`: `insets: { top, bottom, left, right }` keeps extra px free on top of the scene's own
  (they read the free area when they are built, so say it here instead of changing `scene.baseInsets`).
- `ctx.frame()` / `scene.frame()` also expose `anim.target` (the camera values it will end at), and move the camera at once while the scene replays instantly.
- `chain.collapse()` removes every arrow that touched the collapsed nodes; `chain.order()` survives taps during a slide, and its loose statements always fit
  where the chain fits (they start under the nodes already placed when there is no room below the chain).
- `LG.ifThen` keeps dropped words in place while they fade out, and leaves the case of symbols alone (`a → b`, `not b`).
- `LG.euler(...).mobs` holds no null entries. `NL.line` arrowheads point outward when `dir: -1`; `line.ruler()` redraws while it is dragged.

### Key buttons (src/keys.js)
Every button a learner presses is a key: the mode choices, Resume / Start over, and the W.options answer boxes. The look is
"always a key" (face and base always drawn, pure black face) with an 80 ms spring back (`--key-up` in style.css).
`KEY.html(label, cls)` gives the markup, `KEY.wire(root)` sizes them, and `KEY.down(els, d)` / `KEY.up(els)` press any
elements with the CSS `translate` property (SVG transforms untouched). The Back / Continue edge zones are not keys.

## 12. Widget APIs added for Chapter 4

### CH4 (src/ch4.js, loaded after AN)

One global, `window.CH4`. Sizes are CSS px × `scene.uiScale`; world units, y up. Colors: line art `#FFFFFF`, muted `#888888` (tracings,
construction arcs, pins, rust), the learner's guess `#FFFF00`, revealed truth `#58C4DD`, the check mark via `W.mark`, a cross only with `markWrong`;
every other color is the lesson's. Every method that returns an Anim ends in a state that depends only on the widget's stored state, so the
player's instant replay (`scene.instant`) lands every figure, mark and tool where the live run left it. Tappable and draggable elements have a
role, `tabindex="0"`, an `aria-label`, and a data attribute for `check.config.mjs` (`data-part`, `data-pin`); they lose the tab stop on `lock()`.
Regions are `[x0, y0, x1, y1]` arrays that also carry `.x0 .y0 .x1 .y1`, so `ctx.frame(fig.region())` works.

Pure helpers (also `require('./ch4.js')` in Node):
- `CH4.circleX(c1, r1, c2, r2)` → `[]` | `[p]` | `[p, q]`; with two points the first lies to the left of the direction c1 → c2; tangency within 1e-9 gives one point.
- `CH4.rayX(p, deg1, q, deg2)` → `[x, y]` | `null` (parallel, or the crossing is behind either start). Headings in degrees counterclockwise from +x.
- `CH4.reflect(pts, a, b)` → new points reflected across line ab.
- `CH4.corr('ABC', 'FED')` → `{ A: 'F', B: 'E', C: 'D' }` (throws on different lengths or a repeated letter); `CH4.match('ABC', 'FED', 'CAB')` → `'DFE'`.
- `CH4.isometry(from, to)` → `{ mirror, angle, shift, map(p) }`; `map(p) = R(angle)·M·p + shift` with M the flip y → −y when `mirror`. Throws when not congruent (1e-6 of the size).
- `CH4.fourBar(p1, p2, l2, l3, l4, theta, prev)` → `{ p3, p4 }` | `null`. The frame p1-p2-p3-p4 runs counterclockwise (p3 is turned clockwise from p2→p1 by
  the interior angle `theta`); of the two closings it returns `circleX(p1, l4, p3, l3)[prev.branch]` when `prev.branch` is 0 or 1, else the one
  nearer `prev.p4` (without `prev`, the convex one).

`CH4.poly(scene, verts, opts)` → fig. `verts` `{ A: [x, y], ... }` in drawing order, or an array (names `'0'`, `'1'`, ...); 3 to 50 vertices.
- opts `{ color '#ffffff', width 2, fill null, fillOpacity 0.12, dash null | [a, b] px, labels true | false | { A: "A'" }, labelGap 16, labelSize 20, labelColor, dots false, omit [], z 10 }`.
  `omit: ['AB']`: those sides never go on stage (`show()` skips them, they are not in `mobs`), but their geometry stays for labels, regions and keys.
  Two figures that share a side (△ABC and △ABD on AB, a reflexive side): draw a shared side in one figure only, and pick, mark or color it through
  the figure that draws it (`CH4.pick` throws on an omitted side). Otherwise both copies sit at the same z and the later one hides the other's color.
  A label sits outside the figure on its vertex's bisector (outside a reflex corner too) and follows the figure.
- Keys: a side is two names in either order (`'AB'`, `'BA'`, also the closing side `'CA'`/`'AC'`); an angle is one vertex (`'B'`, between its neighbors)
  or three names with the vertex in the middle (`'CAB'`). `'B'`, `'ABC'` and `'CBA'` are one angle. Arrays of names work too.
- `p(name)`, `verts()`, `names()` (instant); `side(key)` → its Line mob; `label(name)` → its Label; `angle(key, o)` → an `AN.arc` made on first use and cached
  (o goes to `AN.arc`; default color the figure's; `dir` 'short').
- `show({ runTime 1.2, labels true })`: sides draw on, staggered, then labels write. `hide()`.
- `mark(key, { n 1, color '#fff', kind 'tick' | 'arc' | 'right', recolor true })`: n ticks across a side (`CH4.ticks`) or n arcs / a square at an angle (`CH4.arcs`);
  with `recolor` the side, or the cached angle arc, turns `color` too. A second mark on the same part replaces the first. `unmark(key)`.
- `color(key, color)` (side or angle arc), `glow(key)` (Indicate) Anims.
- `measure(key, { digits 1, unit '' (sides) | '°' (angles), color, size 18, gap })` → a live Label, not yet in the scene: `ctx.play(Write(label))`.
  A side's reading sits outside the side; an angle's sits inside the angle, 48 px out on its bisector.
- `copy(opts)` → a new fig on the same vertices; default tracing look (dash [6, 4], gray stroke and fill, fill opacity 0.12, no labels).
- `setVerts(verts)` (instant, all or some vertices), `moveTo(verts, { runTime 1 })` Anim; sides, labels, marks, arcs and measures follow.
- `moveOnto(target, order, { runTime 1.6 })`: vertex `order[i]` goes onto the target's i-th vertex (`'CED'` or `['C', 'E', 'D']`). Keeping orientation: slides and turns.
  Reversing it: slides and turns (55%) to the mirror image of the target across an axis through the target's center along its longest side, flips across that axis
  (a squash through zero width, 35%), then settles. Ends exactly on the target. Throws at the call when the figures are not congruent.
- `region(pad 0.6)` (vertices, labels, shown measures), `mobs`. `part(key)` is the geometry `CH4.pick` reads.

`CH4.ticks(scene, p, q, n, { color, len 10, gap 4, width 2 })` and `CH4.arcs(scene, v, p, q, n, { color, rpx 26, step 5, width 2, right false })` (points or functions
returning points) → `{ show(), hide() Anims, setEnds(...) (instant), color(c) (instant), mobs }`. Arcs go the short way round; `right: true` draws one square.

`CH4.pick(scene, items, { need 1, max need, markWrong false })` → guess widget for `ctx.ask(w, { default })`.
- items `[{ id, fig, part, label? }]` (a side or angle key of a `CH4.poly`) or `[{ id, mob, hit?, label? }]` (any mob, optional hit mob).
- Hit areas (transparent, on top): a side is a 28 px band trimmed 18 px at each end; an angle a wedge between its sides, 44 px or less than half the
  shorter adjacent side (0.48 of it), so neighboring wedges never overlap on a small figure (side bands sit above wedges).
  DOM: role button, `aria-label` ("side B C", "angle B"), `aria-pressed`, `data-part="<id>"`; Enter or Space toggles; a dashed ring shows keyboard
  focus only (`:focus-visible`), not after a mouse or touch tap.
- A tap toggles a part between its own color and yellow (3.5 px). An angle arc that was not on stage appears while picked. need 1: a new tap moves the pick,
  a second tap on the pick takes it back. need > 1: a tap beyond `max` drops the oldest. `draft` is the id (need 1) or the sorted ids once exactly `need` are picked.
- `picked()` (pick order), `setDraft(v)`, `lock()`, `destroy()`, `pointOf(id)` (a side's middle; a point inside an angle's wedge, on its bisector, clear of every
  side band: tap it in walkthroughs).
- `reveal(right)` Anim (`right` an id or ids): truth-blue overlays (4 px on a side, 3 px arc on an angle); on a picked part the overlay sits just outside the yellow
  pick (7 px out from a side, 8 px out from the arc) so both show; a ✓ beside each picked right part; a ✗ beside each picked wrong part only with `markWrong`.
  `judge()` → 'right' when the picked set equals the right set, else 'wrong' (undefined before `reveal`).

`CH4.compass(scene, { at, r 2, heading 60, leg 4, rust false, color, z 25 })` → tool. Two legs of length `leg` hinged at a knob (the hinge on the left of
point → pencil), metal point at `at`, pencil at `at + r·(cos, sin)(heading)`; `rust` adds fixed gray speckles.
- `show()`, `hide()`, `moveTo(p, { runTime 0.8 })` (lifted and carried), `open(r, { runTime 0.6 })` (with `rust` and a new r: a shudder, the opening stays),
  `setTo(p, q, { runTime 0.9 })` (point on p, pencil on q; with `rust` the opening stays and it shudders) Anims.
- `arc(fromDeg, toDeg, { color '#888888', width 1.5, dash, runTime 1 })` → `{ mob, anim }`: the pencil turns to `fromDeg` (0.35 s, nothing drawn), then sweeps to
  `toDeg` (sign of to − from = direction) while the arc draws on in step; the arc is centered where the point is when the sweep begins and stays in the scene.
  `circle(opts)` → `{ mob, anim }`, a full turn from the current heading.
- `glow(color)` Anim: a 3 px line from point to pencil in `color` ("the compass holds AB"); it follows the tool; `glow(null)` fades it.
- `state()` → `{ at, r, heading }`, `setState(s)` (instant), `region(pad)`, `mobs` (the arcs it drew are not among them).

`CH4.straightedge(scene, { color, z 24, at [0, 0], len 8, deg 0 })` → tool; `at`/`len`/`deg` are where `show()` lays it (a 0.4-unit-thick bar).
- `draw(p, q, { extend 0, ray false, color '#fff', width 2, dash, side 1, runTime 1 })` → `{ mob, anim }`: the bar slides in along pq (on the left of p → q; `side: -1`
  the right), the line draws on just beside its edge, the bar fades out. `extend` is world units past each end (with `ray`, past q only). `show()`, `hide()`, `mobs`.

`CH4.frame(scene, { pts, pins, drag, colors, joint 'dot', width 3, range, label })` → explore widget (jointed straws; `draft` stays undefined).
- 3 points, 2 pins: rigid; the handle follows the pointer at most 0.15 units, then springs back (0.3 s, three shakes). The driving angle cannot change.
- 3 points, 1 pin: the triangle turns about the pin after the pointer; the driving angle is the heading pin → handle.
- 4 points, 2 adjacent pins: a four-bar linkage (`CH4.fourBar`); the driving angle is the interior angle at the handle's pinned neighbor. The closing (which side
  of the line from the far pin to the handle the free corner lies on) is locked when the frame is made, so the frame never crosses, even when it is driven past
  the angle where it stops and back; where it can't close it stops at the nearest angle that does. Drags clamp to `range` (default [15, 165]); `setAngle`/`bendTo` don't.
- Only the invisible hit dot is on stage when the frame is made; `show()` draws the sides, pins, joints and handle.
- Pins are gray dots on small gray stands; the handle is a white dot (26 px hit, role slider, `aria-valuenow` = driving angle, `data-pin="<i>"`); ← → change the
  driving angle by 2° (on a rigid frame a key nudges it and it springs back).
- `on(fn)` (`{ pts, angles }` on every move), `onRelease(fn)` (`{ moved }`: world distance from the handle's spot at the press to where the pointer let go, before any
  spring-back; key presses report `{ moved, key: true }`, a rigid frame's key push counts as 0.5), `lock()`, `pts()`, `angles()` (interior, degrees), `angle()` (driving),
  `setAngle(deg)` (instant; call it after `await ctx.explore(...)` with the saved value so both runs end alike), `bendTo(deg, { runTime 1 })`, `show()`, `hide()`,
  `destroy()`, `region(pad)`, `mobs`.

`CH4.proof(scene, rows, { ...W.proof opts, start 1 })` → the `W.proof` widget with each statement prefixed `\textcolor{#888888}{n.}\;` counted from `start`
(no number column), so the pages of a long proof keep their numbers. `fill`/`set` on a statement keep its number; `number(id)` → its row number.
