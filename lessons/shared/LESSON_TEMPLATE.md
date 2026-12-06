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

## 12. Widget APIs added for Chapter 6 (src/ch6.js, `window.CH6`)

**Loading.** `ch6.js` is not one of the shared scripts every lesson gets: a Chapter 6 lesson lists `"../shared/src/ch6.js"` first in both
`scripts` and `guide.scripts` of its `lesson.config.json`. It runs after the shared engine and uses `E`, `W`, `AN` and `G`.
A lesson test that builds in a temp folder must keep that path working: make the temp folder's parent hold a link named `shared`
to `lessons/shared` (`symlinkSync(sharedDir, join(dirname(tmp), 'shared'))`), as `shared/test/ch6.test.mjs` does for its fixture.
The pure helpers load in Node: `require('../../shared/src/ch6.js')`.

World units, y up; headings in degrees counterclockwise from +x; sizes in CSS px × `scene.uiScale`. Points may be `[x, y]` or functions
returning one (followed live). Every Anim ends in its final state at once when `scene.instant` is set. Figure objects have `mobs`,
`show(opts)`, `hide()` (Anims) and `region(pad = 0.5)` (a world box for `ctx.frame`). Colors default to white; idle marks muted `#888888`;
`CH6.COLORS` = `{ WHITE, MUTED, GUESS, TRUTH, LAVENDER, GOLD, PINK, PERIWINKLE, TEAL }` (the chapter's color roles).

Pure helpers: `CH6.meet(p, q, r, s)` (where line pq meets line rs, `null` when parallel), `CH6.foot(p, a, b)`, `CH6.dist(p, a, b)`,
`CH6.circleLine(c, r, p, q)` (0, 1 or 2 points, ordered along p→q), `CH6.circles(c1, r1, c2, r2)` (the point left of c1→c2 first),
`CH6.angles3(A, B, C)` (`{ A, B, C }` in degrees), `CH6.crossAngles(t, h1, h2)` (`{ 1..8 }`), `CH6.fmt(x)` (as `NL.fmt`: `114,591.6`).

- `CH6.line(scene, p, q, { box | span: [s0, s1], color, width (2), dash (px array), arrows (true), name, nameAt ('end' | 'start' | 0..1),
  nameSide (1 = left of p→q, −1), nameSize (18), z (5) })`: a line with an arrowhead at each end, clipped to `box` (or drawn from p + s0·u
  to p + s1·u). `show({ runTime })`, `hide()`, `set(p, q)`, `ends()`, `heading()`, `recolor(c)` Anim, `dash(pxArray | null)` (dashed or solid
  again, any time); `path`, `heads`, `label`. The arrowheads follow `path`'s stroke and width, so `W.choice` on `line.path` colors the whole line.
- `CH6.parallelMarks(scene, p, q, n, { color, at (0.5), dash })`: n chevrons pointing p→q, 7 px apart; `dash: true` = claimed, not yet checked.
  `show()` (fade in), `hide()`, `set({ dash, color })`.
- `CH6.ticks(scene, p, q, n, { color, at, len (10), gap (5) })`: equal-length marks across a segment. `show()`, `hide()`, `color(c)` Anim.
- `CH6.cross(scene, { A, B, t, h1, h2, box, names, labels, colors, rpx (30; 26 narrow), size (16; 14 narrow), spans, nameAt, nameSide, dash, nameSectors })`:
  two lines cut by a transversal. At A (on ℓ₁): ∠1 top left, ∠2 top right, ∠3 bottom left, ∠4 bottom right; ∠5–∠8 the same at B.
  `show({ ids: ['l1', 'l2', 't', 'names'], lag })`, `hide()`, `lines` ({ l1, l2, t }), `deg(n)`, `state()`, `meet()` (null when |h1 − h2| < 0.05°).
  - `angle(n)` → the `AN.arc` of ∠n (made on first use, not yet shown; it stops a few degrees short of the lines, except a right angle, drawn as a square;
    its `deg()` is the angle itself, the same as `X.deg(n)`);
    `angles({ ids, color, label: 'number' | 'measure' | 'both' | '', lag })` Anim shows or recolors several; `color(n, c)` Anim.
  - `pick({ ids, markWrong })` → guess widget: tap a wedge (`[data-angle="n"]`, role button, aria-label "angle n"); the pick turns yellow; draft = n.
    `reveal(right)`: the right arc turns blue (a right pick keeps a yellow arc just outside it), ✓ by a right pick, ✗ by a wrong pick only with markWrong. `judge()`.
  - `turn('l1' | 'l2', { range [-30, 30], snap 1, handleAt 5, onRelease, label })` → explore widget: a white handle (`[data-turn="l2"]`, role slider,
    aria-valuenow = heading) handleAt units out along the line's right half; the line turns about its crossing; draft = heading;
    `on(fn)` gets `{ h, deg, meet }`; onRelease once per release and per arrow key.
  - `setHeading(line, h)` (instant), `turnTo(line, h, { runTime })` Anim; turning `'t'` turns it about the middle of AB while A and B slide along their lines.
  - `meetMark({ name: 'C', from: 'B', color, text })` → live mark: a dot and name where the lines meet inside `box`; otherwise an arrow at the box edge and
    "C: 18 units from B"; the gray words "never meet" when parallel. `show()`, `hide()`, `state()` → `{ kind: 'dot' | 'edge' | 'never', units, ... }`.
    `text: (units) => KaTeX | [row, row, ...]` writes your own words (units unrounded), e.g. 6.3's
    `` (u) => ['\\text{meets }\\ell', `\\text{${CH6.fmt(Math.round(u * 10) / 10)} units}`, '\\text{from }D'] ``. The rows sit on one line when there is
    room before the crossing; otherwise they stack under (or over) the arrow, aligned to its tip, clear of the crossing, the lines and the names (the arrow
    moves to the line's other side only if that is the one place they fit). On a phone keep each row to about 80 px (12 characters), or the words shrink.
  - `dash: { l1, l2, t }` (px arrays) start a line dashed; `X.lines.l2.dash([6, 4])` / `.dash(null)` switch it later (6.1's `must-meet` and `contradiction`).
- `CH6.compass(scene, { color (muted), z (6) })`: `arc(center, r, from, to, { dir: 'ccw' | 'cw', runTime: 1 })` (a compass glyph opens and traces
  the arc, then fades; the 1.5 px gray arc stays), `measure(p, q, { runTime })`, `straightedge(p, q, { box | span, color, arrows })` → `{ anim, line }`,
  `dot(p, name, { color, dir })` Anim, `clear()` (fades the arcs), `marks`, `mobs`, `region(pad)`. Standing tools that stay until hidden:
  `glyph(at, r, heading)` (the compass: needle at `at`, pencil `r` units away toward `heading`) and `ruler(p, q)` (a plain ruler with no marks along pq),
  each → `{ mobs, show(), hide() }` (6.2's compass and straightedge beside a fresh line).
- `CH6.slider(scene, a, b, { snap (0.1), start, id, name, nameSide, label, onRelease })` → explore widget on segment ab: white handle
  `[data-slider="<id>"]` (role slider, aria-valuenow = x to 0.1); draft = the point (the start point at first); `on(fn)` gets `{ t, p }`;
  `point()`, `set(p)` (projects onto ab), `lock()`, `show()`, `hide()`. The lesson draws the line itself.
- `CH6.triangle(scene, { pts: { O: [..], A: [..], R: [..] }, labels, color, width (2), size (18), z (6) })`: `show({ lag })`, `hide()` (with its arcs and ticks),
  `pts()`, `set({ id: p })`, `morphTo({ id: p }, { runTime })` Anim, `measures()`, `side('OA')` (either order), `angle(id, { color, label: 'measure' | KaTeX | '',
  digits (0), rpx, fill, right })` → `AN.arc` that follows the corner, `ticks('OA', n, opts)` → `CH6.ticks` that follows the side, `region(pad)`.
- `CH6.card(ctx, { name, text }, { place: 'top' | 'bottom', insets, z })`: a theorem or definition card on the HUD; plain text with inline `$KaTeX$`;
  name 21 px (18 narrow), text 17 px (15 narrow), width min(stage − 32 px, 640 px × uiScale), thin gray frame. `show()`, `hide()`, `flash()`,
  `inset()` (→ `{ top }` or `{ bottom }` for `ctx.frame` insets and for `CH6.keep`), `box()` → `[x, y, w, h]`.
- `CH6.keep(ctx, items, { insets, size })`: the takeaway list, 1 to 5 numbered rows centered in the free area (width ≤ 780 px × uiScale; the text shrinks
  if it would not fit). A row is a string (inline `$KaTeX$`), colored parts `[[text, color], ...]`, or `{ row, icon: (box) => mobs }`
  (box = `[x, y, 40, 28]` px × uiScale, hud mobs). `show({ lag: 0.7 })`, `hide()`, `inset()`, `rows`, `box()`.
- `CH6.measureRich(text | parts, { size, width })` → `{ w, h }` px, for laying out the same rich text elsewhere.

**Narrow stages (< 700 px).** Build every Chapter 6 figure for the phone as well as the laptop (`scene.size.w < 700`):
- **Box.** A 13-unit cross box such as [−6.5, −3.4, 6.5, 3.4] gives about 16 px per unit at 360×740 and A–B only 57 px apart: the arcs of the two
  crossings touch, their numbers interleave, "t" sits on "A", a wrong pick's ✗ lands beside the other crossing's number, and the tap wedges are 27×25 px.
  On a narrow stage give `CH6.cross` a box about 7.2 units wide, e.g. [−3.6, −3.4, 3.6, 3.4] for 6.1 and 6.4 (about 28 px per unit, A–B 100 px,
  48 px wedges, no number overlaps).
- **Names.** Add `nameSide: { t: -1 }` to move "t" off "A". In teaching mode also move ℓ₁'s name (`nameAt` or `nameSide`), which meets ∡2's number.
- **Turn handle.** In that box the handle stops about 3.5 units out, not at `handleAt`. Walkthrough drags start from the handle's live position
  (`h.center('[data-turn="l2"]')`), never from the plan's (5.163, −0.558).
- **Meeting point.** In that box C stays outside for |h₂| ≤ 30°, so only the edge arrow and "never meet" appear, never the dot.
- **Triangles.** Pass a smaller `rpx` or `labelGap` to `tri.angle`: with the defaults at 360 px the 6.6 confession triangle's measures overlap (61° over 78.8°).
