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
  `tint(list)` colors symbols in captions like the figure (section 14); `TransformMatchingTex` moves the symbols of an equation (section 14).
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

## 11b. Widget APIs added for Chapter 4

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
## 12. Widget APIs added for Chapter 5

### CH5 (src/ch5.js, loaded after AN)

Named triangles with live sides and labels, equal-length ticks, a compass swing that copies a length, and the three-sides construction.
World units, y up; headings are degrees counterclockwise from +x; sizes in px are CSS px × `scene.uiScale`. A point argument is `[x, y]` or a
function returning one; mobs built from function points re-read them every frame, so a figure follows a `W.dragPoint` or `fan.drag` live
(call `ctx.poke()` from the driving widget's `on`). Every method that animates returns an engine Anim whose `finish()` sets the final state
exactly, even on an Anim that was never played (CH5 Anims carry their scene), so instant replay rebuilds the played picture; a `hide()` made
before its mobs are on stage still removes them when it runs. Lines default to
white `#FFFFFF`, construction to grey `#888888`; CH5 never picks yellow, blue, green or red itself. Names are upright KaTeX capitals (`\mathrm`).
Nothing CH5 draws takes pointer events: guesses use `W.options`, `W.sorter` or `W.choice` (pass `seg.line` or a `tri.mark` as an item's `mob`
and your own wide transparent hit mob, e.g. a 30 px `hit: 'stroke'` path over `seg.ends()`); explores use `W.dragPoint` or `fan.drag`.
Every object has `mobs` (for `scene.remove` and `FadeOut`) and `region(pad)` → `[x0, y0, x1, y1]`.

Pure helpers (also `require('./ch5.js')` in Node):
- `CH5.kind(a, b, c, eps = 1e-9)` → `'triangle' | 'flat' | 'none'` (largest L, sum of the other two S: S − L > eps, |S − L| ≤ eps, else none).
- `CH5.apex(P, Q, rP, rQ, side = 1)` → `{ kind, p }`: the point rP from P and rQ from Q, left of P→Q for side 1, right for −1; the single
  point on line PQ for `'flat'`; `null` for `'none'`.
- `CH5.gap(P, Q, rP, rQ)` → |PQ| − rP − rQ when they fall short, |rP − rQ| − |PQ| when one circle is inside the other, else 0.
- `CH5.opposite(names, x)` → `('RUM', 'M')` → `'RU'`; `('ALE', 'EA')` → `'L'`; throws on a letter or pair not in the name.
- `CH5.len(v, { dp = 1, unit = '' })` → `'9.4\\text{ ft}'`, `'8'` (a trailing `.0` dropped).

`CH5.ticks(scene, p, q, n = 1, { at 0.5, len 12, gap 5, color, width 2, z 14 })` → n strokes across pq at fraction `at`:
`{ mob, mobs, show() (Create 0.4 s), hide(), set({ n, color }) (instant), region(pad = 0.2) }`.

`CH5.seg(scene, p, q, opts)` → a segment with an optional label.
- opts `{ id, color, width 2, dash ('6 5'), z 10, ticks 0, label ('' | KaTeX | 'length' | (len) => KaTeX), labelColor, dp 1, unit, side (1 left of
  p→q | −1 | 'auto' away from `away`), away (point or function), labelGap 12, labelAt 0.5 (where the label sits, as a fraction along p→q),
  size 17, clear (() => [world polylines]) with slideTo (a fraction): the label slides from labelAt toward slideTo, 0.02 at a time, until its box
  clears those lines }`. `'length'` and function labels are live.
- `{ id, line, label, ticks, mobs, len(), mid(), ends() → [p, q] now, show({ runTime 0.8 }) (line, then label), hide(), flash() (a passing flash
  in its color, the label pulses), set({ color, width, dash, label, labelColor, dp, unit, side, away, labelGap, labelAt, size }) (instant; the
  label follows), region(pad = 0.3) }`.

`CH5.tri(scene, [{ id, p, name = id, dot = false } × 3], { color, width 2, size 19, nameGap 16, sides: { AB: segOpts }, z 10 })`:
- Names sit `nameGap` px from their point, heading away from the centroid; side labels default to `side: 'auto'` away from the centroid.
- `p(id)` (now), `pt(id)` (as given), `seg(a, b)` (a side, or any named pair: made on first use), `seg(a, b, opts)` (create, or restyle an
  existing one through its `set()`; a key `set()` does not take, such as `ticks`, `z` or `id`, throws),
  `length(a, b)`, `angle(v)` (interior, degrees), `angleAt(v, a, b)`, `opposite(x)`, `centroid()`.
- `point(id, p, { name = id, nameDeg, dot = true, color })` → `{ id, mobs, p(), show() (dot, then name), hide() }`.
- `extend(at, from, len, { id, name, dash '6 5', color, nameDeg })` → the CH5.seg from `at` onward along ray from→at for `len`; with a name it
  adds the end point (`seg.point`, shown by `seg.show()`) and `seg(at, name)` returns it. 05-2 `extend('B', 'A', 4, { name: 'D' })` → (5.5, 0).
- `mark(v, opts)` → `AN.arc` for the interior angle at v (dir 'short'); `markAt(v, a, b, opts)` → `AN.arc` for ∠avb. Both live; opts pass through.
- `show({ lag 0.25, runTime 0.8 })` (sides draw on staggered, then names and side labels), `hide()` (everything the triangle made), `region(pad = 0.6)`.

`CH5.compass(scene, center, r, { from, to, dir 'short', trail true, arm true, armColor, armWidth 2, keepArm true, mark true, z 9 })`:
`from` / `to` are headings or points. `swing({ runTime 1.4 })` draws the arm from the center toward `from`, turns it to `to` while a grey dashed
(1.5 px, '6 5') trail grows behind the tip, then a short grey cross-tick marks the end (`keepArm: false` fades the arm). `tip()`, `at(t)`,
`trailArc({ sweep 30 })` → a static grey arc ±sweep° around the end tip (a mob with `show()` / `hide()`), `hide()`, `armMob`, `trailMob`,
`markMob`, `mobs`, `region(pad = 0.4)`. 05-3: compass at C, r = CA, from A, to B → D (1.233, 1.568).

`CH5.build(scene, P, Q, rP, rQ, { names { P, Q, X }, side 1, unit 'cm', labels true, sweep (30 triangle, 60 otherwise), color, arcColor '#888888',
colors [base, rP side, rQ side], size 19, z 10, baseAt, xDeg })`: base PQ, an arc of radius rP about P, an arc of radius rQ about Q, then the result.
`{ kind, apex, gap, base(), arcs(), show(), finish(), tri (a CH5.tri for a triangle, else null), bars (flat), brace and gapLabel (none), hide(), mobs, region(pad = 0.6) }`.
`finish()`: triangle → the apex dot and name, then PX and QX with their lengths; flat → the meeting point flashes, then two 4 px-thick bars of
lengths rP and rQ lie end to end 4 px above the base, exactly covering it; none → a grey brace over the stretch between the arcs, labeled with the gap.
Arcs aim at the apex, at the meeting point, or at the ends of the gap. For flat and none the base label sits in the middle of the longest
stretch of base no arc crosses (05-4 ROY and KEN: x = 1.5; `baseAt` overrides, as a fraction along P→Q; a triangle keeps 0.5); the flat
meeting point's name sits below the base, 45° toward the longer bar (`xDeg` overrides the heading), and it and the gap label move out until
they clear the arcs; each bar's label slides toward the bar's outer end until it clears them.

## 12b. Widget APIs added for Chapter 6 (src/ch6.js, `window.CH6`)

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

## 12c. Widget APIs added for Chapter 7

### CH7 (src/ch7.js, loaded after CH5)

`build.mjs` loads `src/ch7.js` for every lesson and guide (after `ch5.js`), so a lesson's `lesson.config.json` does not list it
(listing it as well is harmless: the second copy replaces `window.CH7` with an identical object).
Same contract as CH5: world units, y up; headings in degrees counterclockwise from +x; sizes in px are CSS px × `scene.uiScale`. A point
argument is `[x, y]` or a function returning one, re-read every frame. Every method that animates returns an engine Anim that carries its
scene, so `finish()` sets the final state exactly even on an Anim that was never played; a `hide()` made before its mobs are on stage still
removes them. Lines default to white `#FFFFFF`, construction to gray `#888888`. Only `CH7.pick` and `family.choice` use the guess yellow
`#FFFF00` (the learner's pick) and the truth blue `#58C4DD` (`reveal()`), with ✓/✗ from `W.mark` (✗ only with `markWrong`). Names are upright
KaTeX capitals, 19 px. Interactive objects (`pick`, `shape`, `cross`, `family.choice`) follow the `W.base` contract (`draft`, `setDraft(v)`,
`on(fn)`, `onChange`, `lock()`, `destroy()`, `mobs`). Every object has `mobs`; figures have `region(pad)` → `[x0, y0, x1, y1]`; HUD objects
have `inset()` (px beyond the scene's own insets, for `ctx.frame(region, { insets })`) and `rect()` → `[x, y, w, h]` px.

**Rebuilds.** Build the objects in `run`. On `ctx.rebuilding`: an asked widget gets its answer back through `ctx.ask` (which calls
`setDraft` and `lock`), then the beat calls `reveal()` as it does live; an explore restores its state with `S.setDraft(ctx.store.state)` and
calls `S.lock()` (keep `ctx.store.state = S.draft` up to date from `S.on`). Nothing in ch7.js keeps state between beats.
`test/fixture-ch7/lesson.js` has a working beat for every object.

Pure helpers (also `require('./ch7.js')` in Node):
- `CH7.meet(p, q, r, s)` → where line pq meets line rs, or `null` when parallel (|cross| < 1e-9).
- `CH7.parallel(p, q, r, s, tol = 0.5)` → directions of pq and rs within `tol` degrees, either orientation.
- `CH7.angles(pts)` → interior angles in vertex order (a reflex angle at a dent); any simple polygon, either orientation.
- `CH7.convex(pts)` → every turn the same sign, no three consecutive points in a line, total turn 360° (a star is not convex).
- `CH7.classify(pts, { tol = 0.5, ltol = 0.02 })` (four points) → `{ convex, parallelPairs, equalOpposite, equalAll, anglesEqual, names, best }`.
  `names` ⊆ parallelogram, rhombus (convex, four sides within `ltol`), rectangle (convex, angles within `tol` of each other), square,
  trapezoid (exactly one pair parallel), isoTrapezoid (a trapezoid with equal legs). A rhombus or rectangle is always listed as a
  parallelogram. `best`: square > rhombus > rectangle > parallelogram > isoTrapezoid > trapezoid > `'quadrilateral'`; `'concave'` when not convex.
- `CH7.round(values, total)` → whole numbers adding up to `total` (largest remainder, ties to the earlier index). 7.1: 69, 74, 92, 125.
- `CH7.FAMILY` → `{ wide, tall }`, each `{ box, circles: { para, rect, rhom, trap, iso } ([cx, cy, r]), anchors: { quad, para, rect, rhom,
  square, trap, iso }, labels: { id: { text, at, maxW, align, valign, dx, dy } }, size (15 wide, 13 tall) }`, geometry as in the Chapter 7 plan.
- `CH7.familyRegion(layout, p, shown = all)` → `'square' | 'rect' | 'rhom' | 'para' | 'iso' | 'trap' | 'quad'` (innermost shown region),
  `null` outside the box. A hidden circle counts as part of the region around it; `'square'` needs both the rect and rhom circles shown.

`CH7.poly(scene, [{ id, p, name = id, nameDeg }], { color, width 2, size 19, nameGap 16, sides: { AB: segOpts }, z 10, dots false })`:
- Names sit outside the figure on the outer bisector of each corner. Sides are `CH5.seg`s ('AB', …, closing 'DA'), side labels `'auto'`.
- `ids`, `p(id)` → a **function** point (live), `pt(id)` → `[x, y]` now, `pts()`, `angle(v)`, `length(a, b)`, `centroid()`, `kind()`
  (`classify().best`; `'triangle'` for three), `meet(a, b, c, d)` → a function point on lines ab and cd (keeps its last value while parallel).
- `side(id)` (either orientation; throws if not a side), `seg(a, b, opts)` (cached; opts on an existing one go to its `set()`),
  `point(id, p, { name, nameDeg, dot true, color })` → `{ id, mobs, p(), show(), hide() }` (its id then works everywhere).
- `ticks(id, n, opts)` → `CH5.ticks`, `par(id, n, opts)` → `CH7.par` (pointing from the first letter to the second), `mark(v, opts)` →
  `AN.arc` of the interior angle (reflex at a dent; `right: false` by default), `markAt(v, a, b, opts)` → `AN.arc` of ∠avb (`right: false`),
  `right(v, opts)` → `mark` with `right: 'auto'`, `shade(['A', 'B', 'E'] | 'ABE', { color, opacity 0.15 })` → `{ mob, show(), hide(), set() }`.
- `items({ sides: [...] | true, angles: [...] | true, points: [...] })` → items for `CH7.pick`: a side's hit is a 30 px transparent band, an
  angle's the wedge to 45% of the shorter side (its `mob` is the vertex's interior mark, made if needed and drawn only while picked), a
  point's a 24 px-radius circle. Each item also has `copy(color)` and `markAt()` for the reveal.
- `show({ lag 0.25, runTime 0.8 })`, `hide()`, `morph(newPts | { id: p }, { runTime 1 })` (straight lines, quintic easing), `region(pad = 0.6)`.

`CH7.par(scene, p, q, n = 1, { at 0.5, len 10, spacing 8, color, width 2, z 14 })` → n open arrowheads from p toward q, centered at `at`:
`{ mob, mobs, show(), hide(), set({ n, color }), region(pad = 0.2) }`.

`CH7.card(scene, { name, text, place 'top' | 'bottom', width, size })` → a HUD card: gray 1.5 px frame, 10 px radius, black inside; the name
bold on its own line, then the text (`$…$` is KaTeX), wrapped to `width` (default stage width − 64, at most 760); 17 px (14 under 700 px).
It sits 8 px inside the scene's insets. `{ frame, text, mobs, show() (frame draws, then the text writes), hide(), flash(), dock() (0.7 scale,
pinned 4 px under the top inset, text kept), inset() → { top } ({ bottom } for an undocked bottom card), rect() }`.

`CH7.readout(scene, rows, { place 'top-right' ('top' under 700 px) | 'top', size 17 (14), offset 0 })` → a live HUD table:
- Number rows `{ id, label (KaTeX), value: () => number, unit '' | '°' | 'cm', dp (1; 0 for '°'), color }` show "label = value".
  Text rows `{ id, text: () => string, color }`. Sum rows `{ id, label, sum: [ids], unit, total }` under a gray rule: with `total` (and a
  true sum within 0.5 of it) the summed rows show `CH7.round(values, total)` and the sum shows `total`, so the shown numbers add up exactly.
- Values only: it never colors or judges. `offset` (px) moves it down, e.g. under a card: `{ offset: card.inset().top }`.
- `{ mob, mobs, show(), hide(), flash(id), set(id, fields), values() → { id: number shown }, rowRect(id) (px, for a frame), inset()
  → { right } for 'top-right' or { top } for 'top', rect() }`. Merge insets: `{ insets: Object.assign({}, card.inset(), readout.inset()) }`.

`CH7.pick(scene, items, { need 1, markWrong false, pickWidth 3.5 })` → a guess widget (W.choice picks one and has no reveal):
- A tap toggles an item (yellow at `pickWidth`); with `need` picked, a new pick drops the oldest. `draft`: undefined until `need` are
  picked, then the id (need 1) or the ids in item order. `setDraft(id | ids)`, `picked()` (in pick order), `judge(right)` (any order).
- `reveal(right)` → blue copies beside the right items (sides 7 px outside, a wider arc, a ring), picks stay yellow; a ✓ by each pick when
  the answer is right, a ✗ by each wrong pick with `markWrong`. `hide()` fades the reveal and the yellow, and locks. `lock()`.
- DOM: `[data-pick="<id>"]`, `role="button"`, `aria-pressed`, `aria-label` ("side DA", "angle D", "point E"); Enter or Space picks.

`CH7.shape(scene, { A: [x, y], … } (3 or 4, in order), { mode, handles, bounds, minSide 0.8, minAngle 15, range, snap 0.1, poly })`:
- `'free'`: every vertex has a handle; a move that would make it concave, flip it, shorten a side below `minSide`, shrink an angle below
  `minAngle` or leave `bounds` is refused (the vertex goes as far along the drag as the rules allow).
- `'parallelogram'`: handles B, D; A fixed; C = B + D − A. `'rectangle'`: B along line AB (`range.B`: x interval), D along the
  perpendicular at A (`range.D`: y interval); C = B + D − A. `'hinge'`: D on the circle about A of radius |AD|, ∡A in `range.angle`
  (default [15, 165]); C = B + D − A. `'isoTrapezoid'`: D in `range.x` × `range.y`; C is D mirrored in AB's perpendicular bisector;
  refused when ||AB| − |DC|| < 0.3. The general rules (convex, minSide, minAngle, bounds) hold in every mode.
- Handles as `W.dragPoint` (8 px dot, 26 px hit, focus ring): `[data-handle="<id>"]`, `role="slider"`, "Drag corner D". Arrow keys move by
  `snap` (Shift ×5); hinge: 1° per press.
- `poly` (the CH7.poly it drives), `p(id)` (function), `pt(id)`, `pts()`, `kind()`, `handles`, `draft` (`{ id: [x, y] }`, undefined until
  the first move), `setDraft(map)` (no checks), `moved()` (distinct handles ever 0.3 from their start), `turned()` (largest |∡A − ∡A₀| so
  far), `travel()` (total handle distance), `on(fn)` → `fn({ pts, id, kind })` after every accepted move, `show()` (figure, then handles),
  `reset({ runTime 0.8 })`, `hide()`, `lock()` (removes the handles), `region()`.

`CH7.cross(scene, { at, a: { deg, ea, ec }, b: { deg, eb, ed }, locks: { bisect, perp, equal }, handles, range: { a, b, between }, names,
sides false | true | polyOpts, colors: { a '#8C93F5', b '#FFFFFF' }, snap 0.1 })`:
- A = E + ea·u(a.deg), C = E − ec·u(a.deg), B = E + eb·u(b.deg), D = E − ed·u(b.deg). `bisect`: ea = ec, eb = ed, handles A and B (dragging
  turns the diagonal and sets its half). `perp`: b.deg = a.deg + 90 and every handle slides along its own ray. `equal`: ea + ec = eb + ed (the
  other diagonal scales). Halves stay in `range.a` / `range.b`, ∡AEB in `range.between`.
- `state()`, `halves()` → `{ EA, EC, EB, ED }`, `angle()` (∡AEB), `quad()`, `kind()`, `diagonals { a, b }`, `poly` (with `sides`), `p(k)`,
  `moved()`, `draft` / `setDraft(state)`, `on(fn)` (state), `show()`, `showSides()`, `reset()`, `hide()`, `lock()`, `region()`.
  Handles: `[data-handle="cross-A"]` …, same look and keys as `CH7.shape`.

`CH7.family(scene, { layout 'auto' ('tall' under 700 px) | 'wide' | 'tall', show (default all), labels true })`:
- White 2 px outlines; labels white KaTeX text in their regions, shrunk to fit their region (never below 12 px) on small stages; at
  360 × 740 every label keeps its full 13 px. "Quadrilaterals" sits in the box's top-left corner. Wide: the rect and rhom circles side
  by side; tall: the rect circle stacked over the rhom circle, the trapezoid circles below the parallelogram circle.
- `{ layout, mobs, shown(), show(ids) (draws regions in order: outline, then label), add(id), hide(), label(id, text) (plain words, or
  KaTeX when it has a backslash), shade(id, { color, opacity 0.2 }) (the exact region, through a mask), unshade(id), anchor(id), region(pad = 0.4) }`.
- `choice({ ids (default: the regions shown), markWrong false })` → a guess widget: a tap anywhere in the box puts a yellow 8 px dot there
  and sets `draft` to the region under it (a region not in `ids` moves the dot only); each region in `ids` also has a focusable 12 px-radius
  anchor `[data-region-anchor="<id>"]` (Enter, Space or a tap picks it, the dot at the anchor). `setDraft(id)`, `dot()`, `judge(right)`,
  `reveal(right)` (the right region shaded blue at 0.25, the dot stays yellow, ✓ by it when right, ✗ only with `markWrong`), `hide()`, `lock()`.

## 13. Agent tools (verify, lint, taught)

```
node lessons/shared/verify.mjs lessons/<nn-name> [--brief <book-section.txt>] [--vp=laptop125,phone360] [--skip=check,tests,lint] [--slow]
node lessons/shared/lint.mjs lessons/<nn-name> [--brief <book-section.txt>]
node lessons/shared/taught.mjs lessons/<nn-name> [--roots <other-checkout>/lessons,...]
```
- `verify` runs build, lint, tests and check (both modes; screenshots as usual) and prints one line per stage, then every failure
  (failing tests with their first assertion message; check problems, one line per message with its beats), then every lint and layout
  warning. Passes are not listed. Full output: `<lessonDir>/shots/verify/<stage>.log`. Exit code 1 on any failure. Use it instead of the three commands.
  It runs check with `--fast` (animations 5 times faster, waits shortened; every beat still settles, so the screenshots are the same,
  about 4 times quicker); `--slow` runs check at normal speed. `check.mjs --fast` does the same on its own.
- `lint` (static, no browser) quotes the beat and text of: banned text (the author, exercise or page numbers; an error), UK spellings,
  teach lines whose tap/drag/choose direction does not name the object, 7+ words shared with the brief (`--brief`), and a guess
  whose right option text is already in the learn caption of one of the 2 beats before. Warnings need judgment, not a forced rewrite.
- check's `layout warning:` lines (learning mode, not failures): a figure label partly off screen, two labels overlapping by more than 20%,
  or a label under the subtitle, the direction line or the controls. Look at that beat's screenshot and fix the real ones.
- `taught` lists, for every earlier lesson in course order, the terms it defined, the named results, the math symbols it first used and its
  takeaway, then this chapter's other lessons: what a caption may use without explaining again.

## 14. Color-linked captions and moving equations

Two 3Blue1Brown habits: a symbol in a sentence has the color of the thing it names on screen, and algebra is shown by moving
the symbols, not only by saying what changed.

### Color-linked captions (src/player.js)
```
root.LESSON = { title, beats, tint: [[pattern, color(, scope)], ...] }
ctx.tint(list)          add or replace entries from this beat on; [pattern, null] removes one; a single [pattern, color] works too
```
- Every caption and direction the player shows is tinted: learning-mode subtitles, teaching-mode directions, and every
  `ctx.say` / `ctx.caption` (feedback included). The printable teacher's guide is never tinted.
- A pattern is matched as a whole token, case-sensitive, in the caption's source text. Inside `$...$` it wraps the matching
  TeX in `\textcolor{color}{...}`: `'\\angle C'` colors `\angle C` but not `\angle CB` or `\angle CBD`; `'AB'` colors
  `\overline{AB}`'s AB but not `\overline{ABC}`; a letter inside a command name, an environment name or a
  `\textcolor{..}{..}` the caption already has (the author's own color wins) is never touched; whitespace in a pattern
  matches any whitespace. Outside TeX it wraps the matching words in `<span class="tint">`: `'AB'` colors "AB," but not
  "ABC". Longest patterns win where matches overlap. `*italic*` and `**bold**` keep working around a tinted word.
- `scope` `'tex'` or `'text'` limits an entry to formulas or to plain words. A single capital also matches the word "A"
  and the pronoun "I", so tint a point named A with `['A', color, 'tex']` and write it as `$A$` in captions.
- Tints follow the beats: going to beat k replays beats 0..k-1, so the tints are always those of beats 0..k
  (Back, a resize and a mode switch included). Call `ctx.tint` before the `ctx.say` it should color.
- Colors are `#rgb`, `#rrggbb` or a CSS color name. The right and wrong colors `#83C167` and `#FC6255` are refused with a
  console error (green and red mean only right and wrong), as is anything that is not a color; the entry is ignored.
- Once a lesson has a tint, caption text is HTML-escaped (it always shows as text). A lesson without `tint` renders its
  captions byte for byte as before.

```js
const K = { teal: '#5cd0b3', gold: '#f0ac5f', pink: '#ee8fc6' };
// ... beats ...
beat('copy', guide, async (ctx) => {
  ctx.tint([['\\measuredangle CBP', K.teal]]);   // the copy of angle C is teal from here on, like its arc
  ctx.say();
});
root.LESSON = { title: 'The Exterior Angle Theorem', beats,
  tint: [['\\angle C', K.teal], ['\\measuredangle C', K.teal], ['\\angle CBD', K.pink], ['\\measuredangle CBD', K.pink]] };
```

### Moving equations: TransformMatchingTex (src/engine.js)
```
E.TransformMatchingTex(from, to, { runTime | run_time (1.2), rateFunc (smooth), extra: [label, ...], key: [[fromFrag, toFrag], ...] }) -> Anim
```
- `from` and `to` are two KaTeX `Label`s (or two `Text`s), in world or HUD space. Glyphs are matched by their text, one per
  character of KaTeX output (one per word of a `Text`), in order: a longest common subsequence, ties broken by the shortest
  trip, then once more among what is left, so a term that changes sides moves across (it hops over the glyphs it crosses).
- Matched glyphs move from their place in `from` to their place in `to` (quintic easing; a glyph that changes size or
  font, an exponent coming down, lands exactly as `to` draws it). Glyphs only in `from` fade out and shrink a little in
  place; glyphs only in `to` fade in. Bars and lines (an `\overline`, a fraction bar) cross-fade with their labels.
- `extra`: labels that can donate glyphs. A glyph of `to` with no partner in `from` that matches a glyph of an extra label
  flies in from there (a copy; the extra label stays as it is). This is how "∠C comes from the line above" is shown.
- `key`: pairings by hand, applied first. `[fromFrag, toFrag]` pairs the two fragments glyph by glyph (B can turn into D);
  `[fromFrag, null]` makes a fragment of `from` fade out; `[null, toFrag]` leaves a fragment of `to` unpaired so it fades
  in or comes from an `extra`. Fragments are TeX (KaTeX text for `Text` labels); the first free whole-token occurrence is
  used (in `∡CBD > ∡C`, `'\\measuredangle C'` is the second one).
- At the end `from` is off the stage (its opacity restored, like FadeOut) and `to` is on it at its own opacity. The glyphs
  are read from the labels every frame, so a camera move during the morph is followed. When the scene is instant (replay,
  Back, Next pressed mid-animation) it jumps to the end state and leaves nothing behind. Don't change either label's
  content while it runs.
- `Transform(fromLabel, toLabel, opts)` with two labels is the same as `TransformMatchingTex`. (`Transform(mob, { props })`
  still tweens properties; before, two labels gave nothing useful.)

```js
// substitution: m∠CBD > m∠CBP and m∠CBP = m∠C give m∠CBD > m∠C
const sub = new Label(`${mA('CBP')} = ${tl(mA('C'))}`, { space: 'hud', at: [cx, y0], size });
const ineq = new Label(`${mA('CBD')} > ${mA('CBP')}`, { space: 'hud', at: [cx, y1], size });
const done = new Label(`${mA('CBD')} > ${tl(mA('C'))}`, { space: 'hud', at: [cx, y1], size });
await ctx.play(TransformMatchingTex(ineq, done, { extra: [sub], key: [['\\measuredangle CBP', null]], run_time: 1.4 }));
// ∡CBD > stays put, ∡CBP fades out where it was, and the teal ∡C flies down from the line above into its slot
```

### Usage rules
- Every symbol or name in a caption that is drawn on screen in a color gets that same color through `tint`: one color per
  quantity for the whole lesson, the same color in the figure, the proof table and the words, never green or red.
- Use `TransformMatchingTex` whenever a step rewrites an equation or inequality (substitution, adding to both sides,
  combining terms) instead of only stating the change in words: show the old line, morph it into the new one, and let the
  caption say why the step is allowed.
- Tint only the quantities the beat's figure is about, at most 3 tinted symbols in any one caption. White points and
  labels stay white in the words too. Never tint every letter: a rainbow caption is a defect.
- One `TransformMatchingTex` per beat, and only when at most about 3 symbols change while the rest of the line stays still;
  give it about 1 to 1.5 s (`run_time: 1.2` is the default). Never morph a whole line into an unrelated one: use a plain
  FadeOut / FadeIn there.

## 15. Widget APIs added for Chapter 8

### CH8 (src/ch8.js, loaded after CH5)

Reflections, slides and turns: pure helpers and motions, line-art figures whose images follow them live, mirror lines, a
tap-a-spot guess, and three HUD parts (a definition or theorem card, an equation stack that morphs in place, the takeaway list).
World units, y up. A point is `[x, y]` or a function returning one; a line is `[p, q]` (two distinct points, either may be a
function) or a function returning such a pair; live points and lines are re-read every frame, so call `ctx.poke()` from the
driving `W.dragPoint` / `fan.drag`. Every method that animates returns an Anim that carries its scene, so `finish()` (instant
replay, Back, resize) lands exactly where playing does. Sizes in px are CSS px × `scene.uiScale`. Colors default to white
`#FFFFFF` or grey `#888888`; only `pointGuess` uses yellow (the guess) and truth blue (its answer). Point names are always white.
World parts have `region(pad)` → `[x0, y0, x1, y1]`; HUD parts have `inset()` → `{ right }`, `{ left }`, `{ top }` or `{ bottom }`
in px for `ctx.frame(region, { insets })`.

Pure helpers and motions (also `require('./ch8.js')` in Node):
- `CH8.reflect(x, line)`, `CH8.turn(x, c, deg)` (counterclockwise), `CH8.slide(x, v)`: `x` a point or an array of points.
- `CH8.foot(p, line)`, `CH8.perpBisector(p, q)` → `[m, m + rot90(q − p)]` (throws when p = q), `CH8.meet(l1, l2)` → point or
  `null` for parallels, `CH8.lineAngle(l1, l2)` → [0, 90], `CH8.dist(p, line)` ≥ 0, `CH8.side(p, line)` → 1 left of p0→p1, −1 right, 0 on it.
- Motions are functions `T(x)` (a point or an array) with `T.kind`, `T.path(p, t)` (t in [0, 1]; `path(p, 0)` = p, `path(p, 1)` = T(p)),
  `T.inverse()` and `T.lines` (the mirror lines used): `CH8.reflector(line)` ('reflect': `F + (p − F)·cos(πt)`, the fold seen
  edge-on, F the foot), `CH8.slider(v)` ('slide'), `CH8.turner(c, deg)` ('turn'), `CH8.then(T1, T2, …)` ('composite': T1 first,
  each part in an equal slice of t). Lines, centers and vectors may be live.
- 08-3: `CH8.then(CH8.reflector([[0, 0], [0, 1]]), CH8.reflector([[6, 0], [6, 1]]))([-4.5, 1.6])` → `[7.5, 1.6]`.

`CH8.figure(scene, spec, opts)`:
- `spec`: `{ id, paths: [{ pts: [ref, …], closed, dash, width }], points: { A: { p, name = id, nameDeg, dot = true } } }`. A ref is a
  point id or a literal `[x, y]` (plain line art, moved with the figure). `name: ''` draws no name. Without `nameDeg` a name sits away
  from the figure's center; a given `nameDeg` turns, slides and flips with the figure.
- `opts`: `{ color '#FFFFFF', dotColor (color), width 2, z 0, names true, size 19, nameGap 16, look 'line' | 'tracing' (grey strokes,
  0.08 white fill on closed paths), prime '', rename ({ A: 'D', … }) }`.
- `p(id)`, `pts()`, `pos(ref)`, `name(id)`, `paths`, `dots`, `names`, `mobs`;
  `show({ lag 0.08, runTime 1.2 })` (paths draw on staggered, dots fade in, names write; `runTime: 0` puts it all on stage at once),
  `hide({ runTime 0.5 })`.
- `image(T, { color, dotColor, prime '′', rename, look, names, id })` → a new figure, built hidden, whose every point is T(source point),
  live: it follows drags of the source and of the lines in T. `arrive({ how 'move' | 'fade', runTime 1.4 })` (on an image): with
  'move' it starts on top of its source and travels along `T.path` (a reflector folds through the mirror, a composite runs its parts
  in turn), then its names write; 'fade' fades it in where it ends.
- `moveBy(T, { runTime 1.2 })` moves the figure itself along `T.path` and leaves it at T (images of it follow). `copy(opts)` → a static,
  hidden figure where this one is now (a tracing copy is grey unless given a color).
- `pickable({ pad 0.25 })` → `{ mob, hit }` for `W.choice` items: `mob` recolors every path, `hit` is the padded hull, `data-fig="<id>"`.
- `set({ color, width, dash, opacity })`, `flash()` (Indicate on every path), `nameDir(id)`, `region(pad = 0.5)`.

`CH8.mirror(scene, line, { name 'ℓ', color '#C08CE8', nameColor (color), clip (the free stage, 6 px in), width 2.5, dash, arrows true,
nameAt 0.92, nameSide 1 (left of p→q) | −1, size 19, z 1 })`: the line clipped to the frame (re-clipped every frame), arrowheads
at both ends, the name at `nameAt` along the clipped segment. Names such as `'ℓ₁'` or `"A′"` become KaTeX (`CH8.nameTex`).
`line()` (current), `ends()` (clipped), `show({ runTime 0.9 })` (draws from the middle outward, then arrows and name), `hide()`,
`flash()`, `set({ color, width, dash, opacity })`, `lineMob`, `heads`, `nameMob`, `mobs`, `region(pad = 0.5)` (around the line's two points).

`CH8.pointGuess(scene, { id 'pg', bounds [x0, y0, x1, y1], start null, snap 0, r 8, label 'Tap to place your guess', z 40 })`:
- A tap (or drag) anywhere in `bounds` (`data-track="<id>"`) places the yellow dot with its thin yellow crosshair; the dot
  (`data-marker="<id>"`) drags, keeping the grab offset. Keyboard: Tab focuses the track, arrows move 0.1 (Shift 0.5, at least `snap`),
  Enter or Space commits. Clamped to bounds, snapped to a `snap` grid.
- **`draft` is a property** (as every W widget): `undefined` until the first placement, then `[x, y]`, which is what `ctx.ask` reads
  and returns. `pos()` → the dot now or `null` (a keyboard draft exists before it is committed); `committed()`; `setDraft(p)`
  (places and commits; `null` clears); `onDraft(fn)` (every move), `onCommit(fn)` (first placement), `on(fn)`; `lock()`; `value()`
  (= draft); `judge(truth, tol = 0.6)` → 'right' | 'wrong' (pure; 'wrong' with no draft); `judged()` after a reveal.
- `reveal(truth, { tol 0.6, markWrong false, name, nameDeg 45, size 19, runTime 1 })`: the answer draws as a truth-blue dot (on top of
  the guess, smaller) with its white name; within `tol` a green check beside the pick, else a dashed grey line from the pick to the
  answer and, only with `markWrong`, a red cross. The name and the mark move away from a close pick. `revealMobs`.
- `await ctx.ask(g, { default: [x, y] })`; on a rebuild the player calls `setDraft(saved)` and `lock()`, and the beat plays
  `g.reveal(...)` as usual (instantly).

`CH8.card(scene, { title, text, place, width, size, titleColor '#888888', frame true })`: an HTML card in the label layer.
`text` and `title` take `$…$` KaTeX, `*italic*`, `**bold**`, and go through the lesson's tint list. `place` 'right' | 'left' | 'top' |
'bottom' (default right on a stage ≥ 700 px wide, bottom on a narrow one); width 360 px (narrow: stage width − 32); size 17 (narrow 15).
`{ el, mob, place, show({ runTime 0.6 }) (fades in rising 8 px), hide(), flash(), highlight(phrase, color) (colors that phrase, as a
tint would, and pulses it; green and red are refused), inset(), box() → DOMRect }`.

`CH8.eqs(scene, { place (as card), width 340 (narrow: stage width − 32), size 19 (narrow 16), numbered false })`: KaTeX lines, left-aligned,
stacked; a line too wide for the box is set smaller. `add(id, tex, { num: '(1)', color })` (hidden; numbers grey in a left column),
`show(ids = all, { lag 0.3 })` (Write, staggered), `hide(ids)`, `morph(id, tex, { extra: [ids], key, runTime 1.2 })` →
`TransformMatchingTex` from the line's current tex to `tex` in place (matching glyphs glide, glyphs of `extra` lines fly in as copies;
`finish()` leaves the new tex), `tex(id)`, `line(id)` (the Label), `label(id)` (the number Label), `rowBox(id)` → DOMRect, `inset()`, `mobs`.
Lines go through the tint list too (a pattern must be a whole token: tint `A` reaches `A G` but not `AG`).
card and eqs both default to right (wide) or bottom (narrow) and do not avoid each other: when both are on stage, give one of them
another place (for example eqs `place: ctx.narrow ? 'top' : 'left'`) and pass both insets to `ctx.frame`.

`CH8.list(scene, items, { size 17 (narrow 15), width 520 (narrow: stage width − 32), top 0.12 (of the stage height), numbered false })`:
the takeaway list, white bullets (or 1., 2., …), each item HTML with `$…$` and tints; the font shrinks 0.5 px at a time until the
list fits above the caption band. Keep each item within 3 lines at 360 px (a console warning says when one is longer).
`{ els, mobs, size, lines() (lines per item), show({ lag 0.35 }), hide(), inset(), box() }`.

## 16. Widget APIs added for Chapter 9

### CH9 (src/ch9.js, loaded after CH5)
Shared figures for the area chapter. The pure helpers also load in Node (`require('../src/ch9.js')`). The contract is
CH5's: world units with y up; a point is `[x, y]` or a function returning one (re-read every frame); every animating
method returns an Anim whose `finish()` sets the exact end state (instant replay, Back, resize); a `hide()` made before its
mobs are on stage still removes them. Defaults are white `#FFFFFF` and gray `#888888`; pass every quantity color. The one
color CH9 picks is the truth blue frame of `readout.mark`. Every object has `mobs` and `region(pad)`; the HUD objects
(`readout`, `eqs`, `card`) also have `inset()` (`{ right }`, `{ top }` or `{ bottom }` px) for `ctx.frame(region, { insets })`,
and an `offset` option (px) so two of them can stack on one edge. Only `CH9.handle` takes input.

```
CH9.area(pts) -> shoelace area >= 0          CH9.foot(p, a, b) -> { p, t, inside, d }
CH9.heron(a, b, c) -> { s, f: [s, s-a, s-b, s-c], area2, area (NaN below -1e-9), kind: CH5.kind }
CH9.num(v, { dp = 1, tex = false }) -> '1,296' | '56.25' | '−1' | '3{,}780' (tex)
CH9.onLine(a, b, { t0 = 0, t1 = 1 }) -> project      CH9.onCircle(c, r, { from, to }) -> project (headings in degrees)

CH9.region(scene, pts, { color, fill = color, fillOpacity 0.25, width 2, dash, z 5, label '' | KaTeX | 'area' | (area) => KaTeX,
                         labelColor, labelAt, size 18, dp 1 })
  -> pts() area() centroid() show({ runTime }) hide() fill(color, { opacity, runTime }) flash() set({...}) moveTo(pts2)
     isometry({ shift, turn, about = centroid, flip: [p, q] }, { runTime }) copy(opts) region(pad) mobs line fillMob label
CH9.grid(scene, origin, u, v, nu, nv, { color, width 1, fill, fillOpacity 0.3, z 3, order 'row' | 'cell',
                                        counter: { at, size 20, color, place 'hud' | 'world', tex: (n) => KaTeX } })
  -> cells() showLines() fill({ only, upTo, by, lag 0.08, runTime }) unfill() count() set({ nu, nv, upTo: n | 'all' })
     morph({ u, v, origin }, { runTime 1.5 }) at(s, t) highlight(i, j, { color }) hide() region(pad) mobs lines counter
CH9.altitude(scene, from, a, b, { color, width 2.5, ext true, extColor, extDash '6 5', right true, markColor,
                                  foot: { name, dot, nameDeg }, label '' | KaTeX | 'length', labelColor, dp 1, unit '', size 17 })
  -> foot() len() inside() seg ext (null while the foot is on segment ab) mark show() hide() set({ color, label }) region() mobs
CH9.handle(scene, p0, { id, label, project, bounds, snap 0 | n | fn, snapOrigin, keyStep 0.25, onRelease, valueText })
  -> draft value p() setDraft(q) on(fn) onChange lock() destroy() releases lastRelease() hide() region() mobs
CH9.readout(scene, [{ id, tex, value: () => n, color, dp 1, unit '', text true, bar false | { max }, stack: rowId, max, name }],
            { place 'right' | 'top' | 'bottom', size 17, title '', width, offset 0 })
  -> show() hide() flash(id) mark(id) unmark(id) value(id) rect(id) inset() box() region() mobs
CH9.eqs(scene, { place 'right' | 'top', width, size 20 | 17, gap 10, align 'left' | 'center', maxNarrow 4, reserve, offset 0 })
  -> add(tex, { id, color }) -> { label, anim }  line(id)  replace(id, tex, { extra, key, runTime 1.2, color })
     remove(id) clear() rows() inset() box() region() mobs
CH9.card(scene, { name (<= 48), text (<= 240, $...$ KaTeX) }, { place 'top' | 'bottom' | 'right', width, size 17, frame, offset 0 })
  -> show() hide() flash() highlight(phrase, color) inset() box() region() mobs
```
- `region.isometry`: flip, then turn about `about`, then shift. A turn and a shift keep every side and the area at every
  frame. A flip folds the figure over line pq (each point moves straight across the line to its mirror image), so its
  area passes through 0 halfway, as a fold must; the end is the exact mirror image. `moveTo` and `isometry` replace a
  function `pts` with their end vertices.
- `grid`: a fractional count (7.5) makes the last column or row half cells and the corner a quarter cell. `fill` goes in row
  order from the origin's row; `by: 'row'` fills a whole row at once, so the counter shows 8, 16, 24, ... `upTo` counts
  cells in that order. `only: (cell) => boolean` keeps the cells (`{ i, j, frac }`) it accepts before `upTo` counts, so the
  whole squares can fill first: `fill({ only: (c) => c.frac === 1 })` (49 on the 7.5 grid), then `c.frac === 0.5` (56),
  then `fill()` (56.25). `set` is instant and is meant to run every frame (a rectangle the learner drags). Things drawn
  through `grid.at(s, t)` with function points follow `morph`.
- `altitude`: the dashed gray extension runs from the base end nearer the foot to the foot, and appears and vanishes as a
  live foot crosses an end. The right-angle mark sits between the altitude and the base ray toward the farther end; its
  side is min(11.2 px x uiScale, 0.45 x the altitude), so it never reaches past the top of a short altitude.
- `handle`: `setDraft(q)` applies bounds, `project`, `snap`, bounds again. A numeric `snap` rounds x and y separately to
  `snapOrigin + k * snap`; `snapOrigin` defaults to the low corner of `bounds` (else `[0, 0]`), so drag-rect's bounds
  `[-5, -2.5, 6, 3.5]` with snap 1 give whole b and h from the corner (−6, −3.5). A snap along a slanted line (x + y = 2) or
  by angle (1°) must be a function, since rounding x and y separately leaves the line. A drag release, a tap and every
  arrow key press push onto `releases`; an arrow moves by `keyStep` (Shift x4) and, when the snap would round that straight
  back, doubles the step (up to 64 x) until the point moves. In a rebuild, restore with `setDraft(saved)` then `lock()`; `releases` is
  not restored, so Done rules read `ctx.store`. The checker finds it as `[data-handle="<id>"]`.
- `readout`: a `stack` row has no line of its own; its bar continues the host's bar (scaled by the host's `bar.max`), its name
  joins the host's with " + " (rows with an empty `tex` are left out), and the line's number is the line's total. A host's
  `name` (KaTeX) is the line's own name, in white when rows stack: `{ id: 'abc', tex: '\\alpha\\triangle ABC', name:
  '\\alpha ABCD', bar: { max } }` with `{ id: 'adc', stack: 'abc' }` reads αABCD over two bars end to end. `text: false` shows no number.
- `eqs`: on a narrow stage the lines past `maxNarrow` fade out from the top and the rest move up. `replace` is one
  `TransformMatchingTex`; `extra` labels (figure labels, other lines) donate glyphs.
- `card`: longer names or texts throw. `highlight("congruent", color)` matches whole words, ignoring punctuation glued on.

## 17. Widget APIs added for Chapter 10

### CH10 (src/ch10.js, loaded after CH5)

Similar figures: a named polygon that moves as a similarity, a drag handle that rides on a segment, ray or circle, live ratios on the HUD,
a HUD column of equation lines rewritten with `TransformMatchingTex`, and a statement card. The contract is CH5's: world units, y up; a point
argument is `[x, y]` or a function returning one (re-read every frame); every Anim's `finish()` lands on the exact final state, even on an Anim
that was never played; `hide()`, `eqs.remove()` and `eqs.clear()` look at what is on stage when they begin. Defaults are white `#FFFFFF` and gray
`#888888`; CH10 never picks yellow, blue, green or red, except the truth-blue frame of `readout.mark(id)`. Every object has `mobs` and
`region(pad)` (world units); the HUD objects (`readout`, `eqs`, `card`) also have `inset()` → `{ right }`, `{ top }` or `{ bottom }` px, for
`ctx.frame(region, { insets: obj.inset() })`. Only `CH10.handle` takes pointer events and emits events. Reused, not rebuilt: sides are `CH5.seg`
(ticks `CH5.ticks`), corner marks `AN.arc`, guesses `W.options` / `W.choice`.

Pure helpers (also `require('./ch10.js')` in Node):
- `CH10.frac(n, d)` → `{ n, d, tex }`: lowest terms, sign on n; `frac(36, 48).tex` = `'\\tfrac{3}{4}'`, `frac(-4, 6).tex` = `'−\\tfrac{2}{3}'`
  (true minus), `frac(560, 28).tex` = `'20'`. Throws on d = 0 or a non-integer.
- `CH10.ratioTex(v, { maxDen = 12, dp = 2 })` → the fraction with the smallest d ≤ maxDen within 1e-6 of v (`'\\tfrac{7}{8}'`), else `num(v, { dp, tex: true })`.
- `CH10.num(v, { dp = 2, tex = false })` → `'2,486'`, `'3.1416'` (dp 4), `'8{,}100'` (tex), `'−1'`, `'28'`.
- `CH10.split(A, B, C, t)` → `{ D, E }` with D = A + t(B − A), E = A + t(C − A) (DE ∥ BC).
- `CH10.foot(p, a, b)` → `{ p, t, inside, d }`: foot of the perpendicular from p to line ab, its fraction along a→b, 0 ≤ t ≤ 1, the distance.
- `CH10.sim(p1, p2, q1, q2, { flip = false })` → `{ k, deg, flip, map(p), inv(p) }`: sends p1→q1, p2→q2 (scale k, turn deg in (−180, 180]);
  `flip` first reflects across line p1p2. Throws when p1 = p2 or q1 = q2.
- `CH10.motion(from, to)` → `f(t)`: `to` a sim: scale k^t, turn t·deg, centroid on a straight line, so every frame is similar to `from`; with
  flip the figure folds flat through a line at t = ½ and comes out turned over. `to` a points array: straight lines. `f(0)`, `f(1)` exact.
- Projections for `CH10.handle` (`a`, `b`, `o`, `dir`, `c`, `r` may be functions, re-read each call, so a handle can ride on a moving side):
  `CH10.onSegment(a, b, { t0 = 0, t1 = 1, snapT })` (`.t(p)`), `CH10.onRay(o, dir, { min = 0, max = Infinity, snap })` (`.s(p)`),
  `CH10.onCircle(c, r, { from = −180, to = 180, snapDeg })` (`.deg(p)`; outside the range it takes the nearer end). Each also has
  `param(p)`, `at(param)`, `tangent(p)`, `away(p)` and `snapWorld()`.

`CH10.poly(scene, [{ id, p, name = id, dot = false }], { color, width 2, fill null, fillOpacity 0.2, names true, nameSize 20, sides: { AB: { color,
label, ticks, dash } }, z 5 })`: any number of corners (two make one segment); names sit outside, along each corner's outer bisector.
- `pts()`, `pt(id)` (function point), `centroid()`, `side('AB' | 'BA')` → `CH5.seg`.
- `show({ runTime 1, lag 0.15 })` (sides draw on staggered, then names and side labels, then the fill), `hide()`, `flash()` (fill doubles, outline brightens),
  `fill(color | null, { opacity, runTime 0.6 })`, `setSide(id, { color, label, ticks, dash })` (instant).
- `mark(vid, { color, label, right 'auto', radius 34 })` → the `AN.arc` at that corner (made once; later calls restyle it).
- `moveTo(CH10.sim(...) | points, { runTime 1.2 })`: runs `CH10.motion`; afterwards the vertices stay at the target until `follow()`.
- `copy({ color, fill, names false })` → a new poly at the current points; `region(pad = 0.6)`; `destroy()`.

`CH10.handle(scene, p0, { id, label '' (KaTeX, drawn beside it), labelDir 'auto' | deg, project, bounds [x0, y0, x1, y1], snap, keyStep, value (p) => p,
valueText, onChange, onRelease, z 20 })`: the white drag dot (dark ring, 8 px, 22 px hit area) pressed and released in the key style
(`KEY.down` / `KEY.up`, 80 ms spring). It is on stage when made; `show()` pops it in. `bounds` apply before `project`; `snap` rounds an
unprojected point. DOM: `[data-handle="<id>"]`, role slider, `aria-label` "Drag <label>", `aria-valuetext` from `valueText(p)` (default the
coordinates). Arrow keys step `keyStep` (default the projection's snap, else 0.1; Shift ×5) along the track; letting go of a key is a release.
- `p()` (also a function point), `value()`, `draft()` → `{ p, value }`, `setDraft(p)` (instant; one `'change'`, never `'release'`).
- `on('change', fn)` every move while dragging, `on('release', fn)` once per release, both with `{ p, value }`; `releases` → `[{ p, value, moved }]`
  (a tap that leaves it in place is a release with `moved: false`).
- `lock()`, `unlock()`, `locked`, `show()`, `hide()`, `flash()`, `region(pad = 0.4)`, `destroy()`, `mobs`.
- Explore pattern: `done: () => h.releases.length >= 1`; after `explore` save `ctx.store.saved = h.p()`; on a rebuild call `h.setDraft(ctx.store.saved)` then `h.lock()`.

`CH10.readout(scene, [{ id, tex, value, color, dp 2, frac false, unit '', hidden false }], { place 'auto' | 'right' | 'top' | 'bottom', size 20,
title '', offset })`: each row shows `tex = value`; `value` is a number or KaTeX string, or a function re-read every frame (numbers through `num`,
or `ratioTex` with `frac`). `unit: '°'` draws a degree sign with no space (`value(id)` = `'67.9^{\\circ}'`); any other unit follows a space
(`'6.8\\text{ cm}'`). `'auto'` is right on stages ≥ 700 px, top otherwise. Slot widths only grow, so a changing value never shakes its neighbors.
`show({ runTime 0.6 })` (every row not hidden), `hide()`, `flash(id)`, `mark(id)` (truth-blue frame), `strike(id)` → Anim (a gray line drawn on
across the row), `unmark(id)` (takes the frame and the strike away), `set(id, { tex, color, value, dp, frac, unit })`, `value(id)` (the value
text shown, KaTeX), `rect(id)` (stage px), `rows()`, `inset()`, `region()`, `destroy()`.
- A row that appears later: `add(row, { after, runTime 0.6 })` → Anim (the new row goes at the end or right after row `after`, the others make
  room and it fades in), or make it with `hidden: true` and open it with `showRow(id)`. `hideRow(id)` fades a row out and closes the gap.
  A hidden row takes no room. All three run at once when the readout is not on stage yet (the next `show()` brings the open rows).

`CH10.eqs(scene, { place 'auto' | 'right' | 'top' | 'bottom', size 26, gap 10, maxNarrow 4, align 'left', width 300, offset })`: `'auto'` is a column
beside the figure (right, `width` px) on stages ≥ 700 px and a stack above it otherwise, where only the last `maxNarrow` lines stay (older ones
fade and their rows collapse; `rows()` still lists them). A line wider than the column shrinks to fit.
- `add(tex, { id, color, runTime 0.8 })` → `{ label, anim }`; `note(tex, { id, near })` → `{ label, anim }` (gray, size × 0.7, its own row under `near`).
- `line(id)` → the current `E.Label`; `replace(id, tex, { extra: [labels | ids], key, runTime 1.2 })` → a TMT Anim (line(id) is the new label once it begins);
  `merge(ids, tex, { id = ids[0], runTime 1.2 })` → TMT from the first line, the others fly in and their rows collapse; `remove(id)`, `clear()`.
- `rows()`, `inset()` (wide: `{ right }`; narrow: `{ top }` reserving maxNarrow rows), `region()`, `mobs`.
- `rect(id)` → `{ x, y, w, h }`, the line as drawn now, in stage px (the space of `readout.rect`).
- `glyph(id, frag, { nth = 0 })` → a function returning the stage-px rect of the nth occurrence of `frag` in line `id` (its glyphs as KaTeX draws
  them, as a TMT `key` matches them; occurrences count left to right, then top to bottom). It is read again on every call, so a HUD mob's
  updater can hang off it: it follows the line through Write, `replace`, a `merge` into it and the narrow stage's collapse, and keeps its last
  rect once the line is gone. Use it for anything anchored to a symbol: gray labels under the terms of a proportion, a bracket under the means,
  arrows pairing the letters of a similarity. Example: `const a = Q.glyph('p', 'a');` then a gray `E.Text('1st', { space: 'hud', at: () =>
  { const r = a(); return [r.x + r.w / 2, r.y + r.h + 4]; }, valign: 'top', size: 13, color: '#888888' })`.
- `strike(id, { runTime 0.6 })` → Anim: a gray line drawn on across the line (lower left to upper right, so it never hides in a fraction bar);
  `remove`, `clear`, `replace` and `merge` take it away.

`CH10.card(scene, { name, text }, { place 'auto' | 'bottom' | 'top', width 520, offset })`: a gray frame with the name (15 px) and the statement
(18 px, `$KaTeX$` between dollar signs); bottom of the stage above the caption on wide stages, top on narrow ones. `show({ runTime 0.8 })`
(frame draws on, then name, then text), `hide()`, `flash()`, `shrink({ to: 'corner' })` (half size, gray, top-left), `rect()`, `inset()`, `region()`.

`offset: { top, bottom, x }` (card, readout, eqs): stage px (already scaled, like `inset()`), each a number or a function re-read every frame.
`top` moves an object placed at the top (or the right column) down, `bottom` moves one placed at the bottom up, `x` moves it sideways (+ is
right); `inset()` includes the offset.

When a beat uses two HUD objects on the same side (an `eqs` column and a `readout`, both right on a laptop), give one of them another
`place` (e.g. the readout `'top'`), or stack one under the other with `offset: { top: () => other.inset().top }`, and merge their insets for
`ctx.frame` (when one is stacked under the other, use the lower one's inset alone for that side: it already covers both).
- On phones a card and an eqs column both default to `'top'` and would overlap: give the card `place: 'bottom'` (above the caption), or
  stack them with an offset.
- Two cards at once (a new statement beside an earlier one): on a laptop give both a `width` under half the stage (e.g. 400) and
  `offset: { x: -210 }` / `{ x: 210 }`; on a phone (too narrow for two) put one `'top'` and one `'bottom'`, or stack the second under the first
  with `place: 'top', offset: { top: () => first.inset().top }`.

## 18. Widget APIs added for Chapter 11 (src/ch11.js, `window.CH11`)

**Loading.** `ch11.js` is not one of the shared scripts every lesson gets: a Chapter 11 lesson lists `"../shared/src/ch6.js", "../shared/src/ch11.js"`
as the first two entries of both `scripts` and `guide.scripts` in its `lesson.config.json` (CH11 reuses `CH6.foot`; statement cards and
takeaways stay `CH6.card` and `CH6.keep`). It runs after the shared engine and uses `E`, `W`, `AN`, `CH5`, `G` and `KEY`. A test that builds in a
temp folder keeps the `../shared` path working with a link named `shared` beside the fixture, as `shared/test/ch11.test.mjs` does. The pure helpers
load in Node: `require('../../shared/src/ch11.js')` (it requires `ch6.js` itself).

World units, y up; angles in degrees counterclockwise from +x; sizes in CSS px × `scene.uiScale`. A point argument is `[x, y]` or a function returning
one; mobs built from function points re-read them every frame. Every Anim's `finish()` lands on the exact final state, even on an Anim never
played, so instant replay and rebuilds give the played picture; a `hide()` made before its mobs are on stage still removes them. Colors default to
white `#FFFFFF` and gray `#888888`; the lesson passes every quantity color. CH11 never picks yellow, blue, green or red, except the truth-blue
`#58C4DD` frames of `readout.mark(id)` and `table.highlight(deg)`. Every object has `mobs` and `region(pad)`; the HUD objects (`readout`, `eqs`,
`table`) also have `inset()` → `{ right }`, `{ top }` or `{ bottom }` px for `ctx.frame(region, { insets })` (merge several with `E.mergeInsets`).
Two HUD widgets on one stage: give one of them `place: 'bottom'` (e.g. `eqs`) and frame with `E.mergeInsets(a.inset(), b.inset())`.
Only `CH11.handle` takes pointer events and emits events.

**Pure helpers (Node and browser)**
- `CH11.num(v, { dp = 2, fixed = false, tex = false, approx = false })` → `'0.268'`, `'0.700'` (fixed), `'52'` (dp 0), `'8{,}100'` (tex), `'−1.5'`,
  `'≈ 287'` (approx; `'\\approx 287'` with tex). Always a leading zero; trailing zeros dropped unless `fixed`.
- `CH11.surd(coef, radicand, { den = 1 })` → KaTeX in simplest radical form: `surd(1, 48)` → `'4\\sqrt{3}'`, `surd(2, 4)` → `'4'`,
  `surd(1, 3, { den: 2 })` → `'\\tfrac{\\sqrt{3}}{2}'`, `surd(3, 1, { den: 6 })` → `'\\tfrac{1}{2}'`. Throws on a negative radicand, a non-integer, or den 0.
- `CH11.trig(kind, deg)` (`'sin' | 'cos' | 'tan'`, 0 < deg < 90, else throws), `CH11.ratio(kind, deg, dp = 3)` → the table's rounded value
  (`ratio('tan', 35)` → 0.7), `CH11.angleFor(kind, value)` → the whole degree 1..89 with the nearest `ratio` (ties: the smaller), e.g. `angleFor('sin', 0.755)` → 49.
- `CH11.cut(A, B, C)` (right angle at C) → `{ D, x, y, h, a, b, c }`: D the foot from C on AB, x = BD, y = DA, h = CD, a = BC, b = AC, c = AB.
- `CH11.onSegment(a, b, { t0 = 0, t1 = 1, snapT })` → `proj(p)`, `proj.t(p)`; `CH11.onCircle(c, r, { from = -180, to = 180, snapDeg })` → `proj(p)`,
  `proj.deg(p)` (outside the arc: the nearer end). Both also have `param(p)`, `at(param)`, `tangent(p)`, `away(p)` and `snapWorld()`.

**Figures**
- `CH11.handle(scene, p0, { id, label, labelDir ('auto' | deg | fn), project, bounds [x0, y0, x1, y1], snap, keyStep, value (p) => p, valueText,
  onChange, onRelease, z (20) })`: a white dot with a dark ring, a 22 px hit area (`[data-handle="<id>"]`, role slider, aria-label "Drag <label>",
  aria-valuetext); grab and release spring like a key (80 ms). On stage as soon as it is made (`show()` draws it in). Arrow keys step `keyStep`
  along the projection (Shift ×5); letting go of a key is a release. → `p()` (also a function point), `value()`, `draft()` → `{ p, value }`,
  `setDraft(p)` (instant; one 'change', never 'release'), `on('change' | 'release', fn)` (fn gets `{ p, value }`), `releases` (`[{ p, value, moved }]`;
  a tap is a release with `moved: false`), `lock()`, `unlock()`, `locked`, `show()`, `hide()`, `flash()`, `region(pad)`, `destroy()`, `mobs`.
- `CH11.right(scene, { A, B, C }, { names ({ A, B, C } | false), sides ({ BC | CA | AB: { color, label, labelSide (1 | -1), ticks, dash } }), color,
  width (2), size (20, the names; side labels 0.85 ×), square (true), z (5) })`: a right triangle with its right angle at C (a square mark, `AN.arc`
  `right: 'auto'`), names outside, side labels outside beside the midpoints. → `pts()`, `pt(id)` (function point), `angle(id)`, `side(id)` → `CH5.seg`
  (either letter order), `setSide(id, { color, label, ticks, dash })` (instant), `show({ runTime 1, lag 0.15 })`, `hide()`, `flash()`,
  `fill(color | null, { opacity 0.2, runTime 0.6 })`, `morphTo({ A, B, C }, { runTime 1.2 })` (vertices fixed there afterwards),
  `region(pad = 0.6, { insets, labels = true })`: the corners plus pad and the box of every label the figure shows or will show (names, side
  labels, and the labels and role words, in both layouts, of each `altitude` and `roles` made and not hidden since), sized for the scale
  `ctx.frame(region, { insets })` gives. Make the altitude and role words first, then frame with `T.region(pad, { insets })` (the same insets
  as the frame), so no word ends up in the player's side zones; `labels: false` gives the corners only.
  - `mark('A' | 'B', { color, arcs (1 | 2), label, radius (30) })` → `{ arcs, show(), hide(), flash(), deg(), mobs }` (made once; later calls restyle it).
  - `altitude({ name 'D', h {}, x {}, y {}, mark true, markTo 'A' | 'B' })` → `{ D, info(), show({ runTime 0.8 }), hide(), h, x, y, mark, name, mobs }`:
    `h`, `x`, `y` are the `CH5.seg`s CD, BD, DA (`{ color, label, labelSide }`); `show` drops CD from C, then colors BD and DA over AB.
    CD's label sits on the side of the longer piece; the labels of BD and DA slide toward B and A until they clear D's name; while the
    altitude is on stage AB's label (side c) drops to a second row under them, and `hide()` brings it back.
  - `roles('A' | 'B', { size 16 })` → `{ show(), hide(), set(other) Anim, id(), words, mobs }`: white "opposite", "adjacent", "hypotenuse" outside the
    sides, beyond their labels; `set` slides the two leg words to their new sides ("hypotenuse" stays).
- `CH11.readout(scene, [{ id, tex, value, color, dp (2), fixed, unit ('°' | ' ft' | '') }], { place ('auto' | 'right' | 'top' | 'bottom'), size (20), title })`:
  rows `tex = value` on the HUD, value re-read every frame (numbers through `CH11.num`, strings as KaTeX); 'auto' is right on stages ≥ 700 px, top
  otherwise. → `show()`, `hide()`, `flash(id)`, `mark(id)` / `unmark(id)` (truth-blue frame, instant), `set(id, { tex, color, value, dp, fixed, unit })`,
  `value(id)` (the KaTeX shown), `rect(id)`, `rows()`, `inset()`, `region(pad)`, `destroy()`, `mobs`.
- `CH11.eqs(scene, { place ('auto'), size (26), gap (10), maxNarrow (4), align ('left'), width (300) })`: a HUD column of equation lines beside the
  figure (above it on a phone, where only the last `maxNarrow` stay). → `add(tex, { id, color, runTime })` → `{ label, anim }`,
  `note(tex, { id, near })` → `{ label, anim }` (gray, 0.7 × size, under line `near`: a reason or a source), `line(id)`,
  `replace(id, tex, { extra [labels | ids], key, runTime 1.2 })` (a TransformMatchingTex; the pieces of `extra` fly in, the extras stay),
  `merge(ids, tex, { id, runTime })`, `remove(id)`, `clear()`, `rows()`, `rect(id)`, `inset()`, `region(pad)`, `mobs`.
- `CH11.table(scene, { kinds (['tan']), from (1), to (89), dp (3), place ('auto'), size (18), rowsShown (9; 5 at the top or bottom) })`: a gray-framed
  table of ratios with a header ("angle", sin, cos, tan) over a window of rows, a display only. → `show()`, `hide()`, `scrollTo(deg, { runTime 0.8 })`
  (deg's row to the middle), `highlight(deg, { kind })` Anim (truth-blue frame around the row or one cell), `unhighlight()`, `value(kind, deg)`,
  `cell(kind, deg)` → `E.Label` (an `extra` for `eqs.replace`), `rowRect(deg)`, `top()`, `inset()`, `region(pad)`, `destroy()`, `mobs`.

**Rebuilds.** Keep what an explore needs in `ctx.store` (for example `h.on('release', (e) => { ctx.store.saved = e.p; })`); on a rebuild call
`h.setDraft(ctx.store.saved)` and then `h.lock()`. The triangle, its altitude, the role words and the readout follow through function points
(`CH11.right(scene, { A, B, C: () => h.p() })`), so the replayed picture and numbers are the explored ones. `releases` is not restored.

```js
const track = CH11.onCircle([0, -1.5], 4, { from: 30, to: 150, snapDeg: 2 });
let C = () => track.at(70);
const T = CH11.right(ctx.scene, { A: [-4, -1.5], B: [4, -1.5], C: () => C() }, { sides: { BC: { color: K.gold, label: 'a' }, CA: { color: K.pink, label: 'b' } } });
const alt = T.altitude({ h: { color: K.teal, label: 'h' }, x: { color: K.violet, label: 'x' }, y: { color: K.lav, label: 'y' } });
const rd = CH11.readout(ctx.scene, [{ id: 'h2', tex: 'h^2', value: () => alt.info().h ** 2, color: K.teal },
  { id: 'xy', tex: 'x \\cdot y', value: () => alt.info().x * alt.info().y, color: K.violet }]);
ctx.frameNow([-4.8, -2.6, 4.8, 2.9], { insets: rd.inset() });
await ctx.play(T.show(), rd.show());
await ctx.play(alt.show());
const h = CH11.handle(ctx.scene, C(), { id: 'C', project: track, value: (p) => track.deg(p), valueText: (p) => `${CH11.num(track.deg(p))} degrees` });
C = () => h.p();
h.on('release', (e) => { ctx.store.saved = e.p; ctx.poke(); });
if (ctx.store.saved) h.setDraft(ctx.store.saved);
if (ctx.rebuilding) h.lock(); else await ctx.explore({ done: () => h.releases.length >= 1 });
```

## 19. Widget APIs added for Chapter 12 (src/ch12.js, `window.CH12`)

**Loading.** `ch12.js` is one of the shared scripts (after `ch7.js` in `build.mjs`), so every page has `CH12`. A Chapter 12 lesson
still lists `"../shared/src/ch6.js"` first in both `scripts` and `guide.scripts` (it reuses `CH6.card`, `CH6.keep`, `CH6.compass`,
`CH6.foot`); it does not list `ch12.js` again. The pure helpers load in Node: `require('../../shared/src/ch12.js')`.

**Reuse, don't rebuild.** Statement cards `CH6.card`, takeaways `CH6.keep`, constructions `CH6.compass`, live numbers `CH7.readout`,
segments and ticks `CH5.seg` / `CH5.ticks`, angle marks `AN.arc`, guesses `W.options`, rewrites through `CH12.eqs` (which wraps
`E.TransformMatchingTex`).

```
  World units, y up; angles in degrees, counterclockwise from +x. A point argument is [x, y] or a function returning one; mobs
  built from function points re-read them every frame. Every method that animates returns an engine Anim whose finish() sets the
  exact final state, even on an Anim that was never played (instant replay, rebuilds, Back). A hide() made before its mobs are
  on stage still removes them when it runs (it looks at the stage when it begins).
  Default colors are white #FFFFFF and gray #888888; the lesson passes every quantity color. CH12 never picks yellow #FFFF00,
  blue #58C4DD, green #83C167 or red #FC6255 itself. Sizes in px are CSS px x scene.uiScale. Every object has mobs (an array),
  region(pad = 0.5) -> [x0, y0, x1, y1] in world units, and destroy(). Only CH12.handle takes pointer events and emits events.

  Pure helpers (Node and browser)
  CH12.norm(deg) -> the same direction in [0, 360)
  CH12.arcDeg(c, p, q) -> degrees swept counterclockwise about c from the direction of p to that of q, in [0, 360); equal -> 0
  CH12.minorArc(c, p, q) -> min(arcDeg(c, p, q), arcDeg(c, q, p)), in [0, 180]
  CH12.hits(c, r, P, heading, { eps = 1e-9 }) -> [{ p: [x, y], t }] sorted by t (signed distance from P along the heading):
    [] when the line misses, one entry when it touches (discriminant <= eps r^2), else two. P on the circle gives t = 0 exactly.
  Projections for CH12.handle: each returns proj(p) -> point; c, a, b (and r) may be function points, re-read on every call.
    Each also has param(p), at(param), tangent(p), away(p) (a heading for a label) and snapWorld() (its step in world units).
  CH12.onCircle(c, r, { from = 0, to = 360 (up to from + 360), snapDeg }) -> proj; proj.deg(p) -> the angle, in [from, to]
    (outside the range: the nearer end, measured around the circle; snapped to a multiple of snapDeg inside the range)
  CH12.onSegment(a, b, { t0 = 0, t1 = 1, snapT }) -> proj; proj.t(p) -> t (clamped, then snapped to a multiple of snapT)
  CH12.inDisk(c, r, { margin = 0, snap }) -> proj: p itself within r - margin of c, else the point at that distance toward p
  CH12.outDisk(c, r, { margin = 0, box, snap }) -> proj: p clamped to box, pushed out to r + margin along its direction from c
    (p at c goes straight down), clamped to box again. `snap` (world units) rounds x and y first, in both disk projections.

  CH12.handle(scene, p0, { id = 'h', label = '' (KaTeX), labelDir = 'auto' | heading | () => heading, project = null,
              bounds = null [x0, y0, x1, y1] (applied before project), snap = null (world units, with no projection),
              keyStep = null (in the projection's own units: degrees along a circle, t along a segment, else world units;
              default the projection's snap, snapDeg or snapT, else 1 degree or 0.1 units),
              value = (p) => p, valueText = null (default: "x.xx, y.yy"), onChange, onRelease, z = 20 })
    A white dot with a dark ring, a 22 px hit area; grab and release in the shared key style (KEY.down / KEY.up, 80 ms spring).
    It is on stage as soon as it is made (like W.dragPoint); show() pops it in. 'auto' puts the label away from the figure's
    center (outward on a circle or disk, the upward normal of a segment). DOM: the hit circle has data-handle="<id>",
    role="slider", tabindex 0, aria-label (the label as plain text, or the id) and aria-valuetext (valueText(p)).
    Arrow keys move it keyStep (Shift x5) along the projection (left/down back, right/up forward), else in x and y; letting go
    of the key is a release. With onCircle / onSegment the handle keeps its angle or t, so it rides a circle that moves.
    Its label counts as a point name: arc labels and a circle's center name keep off it, so the handle can carry a name.
    -> { p() (also a function point), value() -> opts.value(p()), draft() -> { p, value }, setDraft(p) (instant, bounded,
         projected and snapped; one 'change', never 'release'), on('change' | 'release', fn) (fn({ p, value })),
         on(fn) = on('change', fn), releases [{ p, value }], lock(), unlock(), locked, show() Anim, hide() Anim, flash() Anim,
         moveTo(p, { runTime = 0.8, dir = 'short' | 'ccw' | 'cw' }) Anim (scripted and projected: along the circle or segment;
         on a full circle the short way round unless dir says; 'change' each frame, never 'release'), region(pad = 0.5),
         destroy(), mobs }

  CH12.circle(scene, { c = [0, 0], r = 3 (number or function), color = '#FFFFFF', width = 2, center = 'O' (KaTeX name; false
              hides the center dot and name), centerDir = 'auto' | heading, points = {}, nameSize = 18, z = 5 })
    points: { id: deg | function point | { deg | at, name = id (KaTeX, or false), nameDir = 'out' | heading, dot = true } }.
    A degree puts the point on the circle; a function point is used as given (not pushed onto the circle). Names sit outside,
    0.35 units beyond the point, away from the center ('out'); the center's name sits in the widest gap between its points
    and the lines that pass near it (or at centerDir). A secant crossing's name turns off its own line (up to 60 degrees).
    -> { c(), r(), pt(id) -> function point (the center's name, and 'O' unless center is false, give the center; with
         center: false, 'O' gives the center until a point takes that id; it looks the id up on every call, so it follows a
         rename), deg(id) -> direction from the center now, in [0, 360), has(id), visible(id),
         add(id, degOrFn, { name, nameDir, dot }) (instant: shown at the next show(), or at once when the circle is shown),
         remove(id), setDeg(id, deg) (instant), moveTo(id, deg, { runTime = 1, dir = 'short' | 'ccw' | 'cw' }) Anim (the point
         travels along the circle), follow(id, fn) (follow a function point, e.g. a handle's p; null freezes it where it is),
         to({ c, r }, { runTime = 1.2 }) Anim (center slides and radius changes together; degree points keep their degrees),
         show({ runTime = 1, lag = 0.1 }) Anim (the circle draws on from its rightmost point counterclockwise, then the center
         and the points stagger in), hide() Anim, flash() Anim,
         seg(a, b, opts) -> a live CH5.seg from pt(a) to pt(b) (opts: color, width, label, labelSide (CH5's side; default 'auto',
         away from the center), ticks, dash, ...); hidden with the circle,
         arc(a, b, { dir = 'ccw' | 'cw', via = null (a point id: the arc through it), color = '#FFFFFF', width = 5,
             label = '' | 'measure' | KaTeX | (m) => KaTeX, labelColor = color, labelGap = 0.45, size = 18, z = 6 })
           -> { measure() (degrees now, unrounded), mid() (world point at the middle of the arc), show({ runTime = 0.8 }) Anim
                (draws on from a to b, then the label), hide() Anim, recolor(color) Anim, flash() Anim,
                set({ color, label, width, labelColor }) (instant), mobs }
           'measure' is the degrees rounded to a whole number with a degree sign. The stroke lies over the circle and follows both
           ends every frame. Its label sits labelGap units outside the circle at the arc's middle and slides along the circle
           off any point name (a handle's label too) and off the labels of arcs made before it.
         region(pad = 0.5) (circle, names and arc labels), destroy(), mobs }
    A point a CH12.secants line no longer meets is hidden, and so are the segs and arcs that use it.

  CH12.secants(scene, circle, { P (point or function point), pName = 'P' (KaTeX or false), lines = [], box = null,
               colors = {}, width = 2, z = 7 })
    lines: [{ h (heading, or a function returning one), names: [ahead, other], color = '#FFFFFF', dash = null }]. Each line runs
    through P; `ahead` names its crossing with the larger t (farther along the heading), `other` the remaining one. Both are
    added to the circle (circle.arc / circle.seg use them live). A line that misses hides both; one that touches shows only
    `ahead`. box clips each full line; without it a line runs 1 unit past P and past its farther crossing at both ends.
    -> { pt(name) (pName or a crossing), len(name) (P to that crossing now; NaN when hidden), count(i) (0, 1 or 2), inside(),
         angle() (at P, between the rays to line 0's and line 1's ahead points, in [0, 180]; NaN when one is hidden),
         piece(name) -> a live CH5.seg from P to that crossing in colors[name], over the white line (made on first call),
         setP(p) (instant; a function point is followed), moveTo(p, { runTime = 1.2 }) Anim (straight), setHeading(i, h),
         turnTo(i, h, { runTime = 1 }) Anim, rename(i, [ahead, other]) (instant: line i's crossings take the names; a name
         another of these lines holds moves over, and that crossing takes the name line i gives up, so inside [A, D] and
         [B, C] become [A, C] and [B, D] with rename(0, ['A', 'C']); every name is checked before anything changes),
         show({ lag = 0.2 }) Anim (lines draw on from P outward, then P, then the crossings, then any pieces), hide() Anim,
         region(pad = 0.5), destroy(), mobs }

  CH12.eqs(scene, { place = 'auto' | 'right' | 'top', size = 26, gap = 10, maxNarrow = 4, align = 'left', width = 300 })
    A HUD column: beside the figure (right) on stages >= 700 px wide, above it (top) otherwise; on 'top' only the last maxNarrow
    lines stay (older ones fade and collapse; rows() still lists them). A line wider than the column shrinks. The lesson's tint
    (ctx.tint) colors every line and note when it is made, so a colored symbol keeps its color as it flies.
    -> { add(tex, { id, color = '#FFFFFF', runTime = 0.8 }) -> { label, anim } (Write at the bottom),
         note(tex, { id, near }) -> { label, anim } (gray, size x 0.7, on its own row under line `near`),
         line(id) -> the current E.Label of a line or note,
         replace(id, tex, { extra = [labels | ids], key = [], runTime = 1.2 }) -> TransformMatchingTex Anim (extras untouched),
         append(id, tex, { runTime = 0.8 }) -> Anim (Write of tex at the end of the line; then line(id) is the whole line),
         merge(ids, tex, { id = ids[0], runTime = 1.2 }) -> Anim (TMT from the first line, the others fly in; they are removed),
         remove(id) Anim, clear() Anim, rows() -> ids, inset() -> { right } | { top } px, region() -> null (it lives on the
         HUD), destroy(), mobs }
```

**Explores and rebuilds.** Only `CH12.handle` emits events. Save what the explore needs on release (`h.on('release', (ev) => {
ctx.store.p = ev.p; ctx.poke(); })`) and finish with `ctx.explore({ done: () => !!ctx.store.p })`. On a rebuild (resize, Back) the
beat runs again instantly: restore with `if (ctx.store.p) h.setDraft(ctx.store.p)` (then `h.lock()` once the explore is over).
Circles, arcs, segs, secants and `CH7.readout` rows read the handle through function points (`circ.add('A', h.p)`,
`CH12.secants(scene, circ, { P: h.p, ... })`), so the same picture and numbers come back. `releases` is not restored.

```js
const circ = CH12.circle(ctx.scene, { r: 3, points: { B: 200 } });
const h = CH12.handle(ctx.scene, [3, 0], { id: 'A', label: 'A', project: CH12.onCircle(circ.c, circ.r, { snapDeg: 5 }) });
circ.add('A', h.p, { name: false });               // the handle carries the name
const arc = circ.arc('A', 'B', { color: GOLD, label: 'measure' });
await ctx.play(circ.show()); await ctx.play(arc.show());
```

**A point named O.** With `center: false` the id `'O'` is free: `circ.add('O', [-4.219, 0])` names an outside point O, and
`circ.pt('O')` and `circ.seg('O', 'A')` use it (add it before you ask for `circ.pt('O')`). While the center is marked, `'O'` stays
the center's: give such a point another id and a display name, `circ.add('Q', [-4.219, 0], { name: 'O' })`, or make it the
secants' P (`pName: 'O'`, with `sec.piece(name)` for the segments from it).

**Narrow stages.** `CH12.eqs` sits above the figure on stages under 700 px: frame with `ctx.frame(circ.region(), { insets: Q.inset() })`
and keep `maxNarrow` (4) lines in mind; older lines fade off the top. Arc labels slide along the circle off point names; on a
small circle give the arc a smaller `size` or `labelGap` rather than moving the names.

## 20. Widget APIs added for Chapter 13

### CH13 (src/ch13.js, `window.CH13`)

**Loading.** `build.mjs` loads `src/ch13.js` for every lesson and guide (after `ch8.js`). It reads `G`, `E`, `W` and `CH7` when a method is
called, and `CH6` only inside `CH13.construct`; `ch6.js` is not a shared script, so a Chapter 13 lesson lists `"../shared/src/ch6.js"`
(and, as the chapter plan says, `"../shared/src/ch13.js"` after it: harmless, the second copy replaces `window.CH13` with an identical
object) first in both `scripts` and `guide.scripts`. A lesson test that builds in a temp folder needs the `shared` link beside it (as
`shared/test/ch13.test.mjs` does). The pure helpers load in Node: `require('../../shared/src/ch13.js')`.

World units, y up; headings in degrees counterclockwise from +x; sizes in CSS px × `scene.uiScale`. Wherever a point is taken it may be
`[x, y]` or a function returning one, followed live through mob updaters. Every Anim carries its scene, so `finish()` lands the final state
even on an Anim that was never played (a rebuild that jumps to a later beat shows the finished figure), and under `scene.instant` it ends at
once. `CH13.COLORS` has the values of `CH6.COLORS` (`WHITE`, `MUTED #888888`, `GUESS`, `TRUTH`, `LAVENDER #c08ce8`, `GOLD #f0ac5f`,
`PINK #ee8fc6`, `PERIWINKLE #8c93f5`, `TEAL #5cd0b3`); CH13 never draws green or red. Figures are built hidden and have `mobs`,
`show(opts)` → Anim, `hide()` → Anim, `region(pad = 0.5)`, `destroy()`. Explore widgets follow `W.base` (`draft`, `setDraft(v)`, `on(fn)`,
`onChange`, `lock()`, `destroy()`, `mobs`): `on` listeners fire synchronously after each change, then `onChange(draft)`.
`setDraft(saved)` restores without animation and fires one `on` call with `restored: true` (register `on` first); drafts are plain JSON.

Pure helpers (Node and browser; points in, new arrays out):
`circumcenter(A, B, C)` (`null` when collinear: twice the area below 1e-9), `circumradius`, `circleThrough` → `{ c, r }`, `incenter`,
`inradius` (area ÷ half the perimeter), `centroid`, `orthocenter` (`A + B + C − 2·circumcenter`, `null` when collinear), `foot(P, A, B)`
(not clamped), `footT(P, A, B)` (0 at A, 1 at B), `bisectorDir(V, A, B)` (unit), `bisectFoot(V, A, B)` (on segment AB),
`cevianFeet(A, B, C, P)` → `{ X on AB (line CP), Y on BC (line AP), Z on CA (line BP) }` (`null` entries when parallel),
`ceva(A, B, C, X, Y, Z)` → `{ r1: AX/XB, r2: BY/YC, r3: CZ/ZA, product }`, `gap(l1, l2, l3)` (lines `[p, q]`) → `[P12, P23, P31]` or `null`,
`spread(l1, l2, l3)` (longest side of that gap; 0 when concurrent, `Infinity` with two parallels), `angles(A, B, C)` → `[A, B, C]` degrees,
`kind(A, B, C, tol = 0.5)` → `'acute' | 'right' | 'obtuse'`, `equilateralApex(p, q, side = 1)` (left of p→q; −1 right), `meet(p, q, r, s)`.
Projections `f(p) → [x, y]`: `onCircle(c, r, { from, to, snapDeg })` (counterclockwise arc from heading `from` to `to`, whole circle if
omitted; a point off the arc goes to the nearer end; `f.deg(p)`), `onSegment(a, b, { t0 = 0, t1 = 1, snapT })` (`f.t(p)`),
`inTriangle(A, B, C, { margin = 0 })` (a point inside stays; else the nearest point of the triangle shrunk by `margin`), `inBox([x0, y0, x1, y1])`.
Browser only: `CH13.stageBox(scene, inPx = 0)` → the free stage (inside the chrome's insets) as a world box.

- `CH13.handle(scene, p0, { id (required), project (default inBox(bounds)), bounds (default the free stage, 14 px in), magnet: [{ onto:
  [x, y] | (p) => [x, y], within }], label (KaTeX, white; plain names become upright), labelDir (45), labelSize (19), aria ("Drag point <id>"),
  onMove(p), onRelease(p, { key, from }) })` → explore widget. `W.dragPoint`'s look (white 8 px dot, 14 px focus ring, 26 px hit, all
  × uiScale); DOM `[data-handle="<id>"]`, role slider, `aria-valuetext` "x, y" to 0.1. A drag keeps its grab offset and goes through
  `project`, then the nearest magnet within reach (while dragging and on release). A press that travels under 3 px is a tap, not a release.
  Arrow keys move 0.1 (Shift 0.5), project, and count as a release; on a key step a magnet acts only when the step moved toward it, so arrows
  can always leave it. `draft` (the point), `p()` (live point), `pt()`, `set(p)` (no events), `setDraft(p)` (`restored: true`), `on(fn)` →
  `{ id, p, released, restored }`, `releases()`, `lock()` (muted dot, no input, `aria-disabled`, out of the tab order; it stays locked when hidden and shown again), `unlock()`, `show()` (hit at once, dot fades
  in, name writes), `hide()`, `region(pad)`, `label`, `el`, `mobs`, `destroy()`.
- `CH13.tri(scene, { A, B, C }, { handles (all; [] = fixed), bounds, minAngle (15), maxAngle (165), minSide (0.8), valid(map), snap: { right:
  degrees, equilateral: units }, names (true), poly (CH7.poly options) })` → explore widget. `bounds` `[x0, y0, x1, y1]` is the box the
  dragged corner stays in (default: the free stage 14 px in, read on every move, so it follows a resize); only the corner being moved is
  held to it, so fixed corners may lie outside it. The triangle never flips its orientation; a drag to a place that breaks a rule goes as far
  along the move as allowed (bisection). Snaps on release: `equilateral` (within that distance of
  the apex on the other two corners, same side) first, then `right` (an angle within that many degrees of 90: the dragged corner moves onto
  the circle on the opposite side as diameter for its own angle, or onto the perpendicular to the side at another corner). `poly`
  (CH7.poly with live points), `handles` (`CH13.handle`s, ids = corner ids), `ids`, `p(id)`, `pt(id)`, `pts()`, `angles()` → `{ A, B, C }`,
  `kind(tol)`, `kinds()` (kinds seen at releases, in order), `releases()`, `moved()` (corners moved ≥ 0.3), `on(fn)` → `{ id, pts, released,
  restored }`, `draft` = `{ A, B, C, kinds }` (plain JSON; `setDraft` restores the kinds too, not the counters), `lock()`, `unlock()`, `show({ lag })`
  (outline, names, handles), `hide()`, `morphTo(map, { runTime = 2 })` (quintic; dependents follow every frame), `region(pad)`, `mobs`, `destroy()`.
- **Counters restart on a rebuild.** `handle.releases()`, `tri.releases()` and `tri.moved()` count from the last rebuild: `setDraft`
  restores the points and the kinds, not the counters, so a `done` rule built on them locks Continue again after a resize partway through
  an explore. Keep explore progress (spots, places, snaps, "released once") in `ctx.store` and restore it before `explore()`, or use
  `kinds()`, which the draft carries.
- `CH13.circle(scene, { c, r } | { through: [A, B, C] } | { inscribed: [A, B, C] }, { color (white), width (2), dash (px array), z (4),
  startDeg (90), fill (none), fillOpacity (0.15) })` → live circle; it fades out while there is no circle (collinear points) and back when
  there is. `show({ runTime = 1 })` (draws on counterclockwise from `startDeg`), `hide()`, `flash()`, `set({ c, r })`, `center()`, `radius()`, `mob`.
- `CH13.family(scene, tri | { A, B, C }, kind, opts)` with kind `'perpBisector' | 'angleBisector' | 'median' | 'altitude' | 'cevian'`: three
  members keyed by corner (member A: the perpendicular bisector of BC, the bisector of ∠A, the median, altitude or cevian from A). Options:
  `color` (lavender, gold, pink, periwinkle; white cevians), `width` (2), `z` (5), `box` (clip box; default the free stage), `reach`
  (perpendicular bisectors `'line'` (default) or `'segment'` midpoint → meeting point; angle bisectors `'segment'` to the opposite side
  (default) or `'ray'` to the box), `feet` (cevians, required: `{ A: on BC, B: on CA, C: on AB }`, e.g. handle `p` functions), `marks`
  (default true; white: 1, 2, 3 ticks on the halves for members A, B, C of medians and perpendicular bisectors, right-angle squares for
  perpendicular bisectors and altitudes, 1, 2, 3 nested equal-angle arcs for bisectors), `extend` (altitudes, 'auto': the altitude dashed on
  to the meeting point and the side dashed out to a foot beyond it, only when needed; `false` for none), `meet` (`{ name, color: white, r: 6,
  tol: 0.02, nameDir: 45, z }`: a dot shown only while `spread() < tol`; it and its name sit at `z`, default the larger of the family's
  z + 3 and 12, above the triangle's sides (z 10), since a right triangle's circumcenter or orthocenter lies on a side or a corner), `gap` (cevians: a gray filled triangle while they miss).
  `line(id)` → `{ path, mobs, ends(), show({ runTime }), hide(), recolor(c) }` (perpendicular bisector lines draw out from the midpoint),
  `foot(id)`, `mid(id)` (perpendicular bisectors and medians; else `null`), `meet()` (members A and B cross, or `null`), `spread()`,
  `show({ ids, lag = 0.4, marks = true, runTime })`, `hide(ids)`, `showMeet()`, `hideMeet()`, `flash(ids)`, `recolor(c)`, `region(pad)`, `mobs`.
  On a phone, four families' marks at once crowd a small triangle: pass `marks: false` to the ones not being taught.
- `CH13.construct(scene, { color (white), arcColor (muted), z (6) })` on `CH6.compass` (needs ch6.js): every recipe computes its points
  when called and returns `{ anim, ... }`; the anim opens the compass (0.3 s), draws each arc (0.6 s, a 1.5 px gray stroke that stays until
  `clear()`) and runs the straightedge (0.5 s). `perpBisector(a, b, { r = 0.7·ab, box, color })` → `{ anim, line, mid, cross: [left of
  a→b, right] }`; `angleBisector(v, a, b, { r1, r2, reach: 'side' | 'ray', color })` → `{ anim, ray, point }`; `perpFrom(p, a, b, { r, r2,
  color })` → `{ anim, line, foot }` (the line runs from p through the arcs' crossing beyond ab); `perpAt(p, a, b, { r1, r2, len, color })`
  → `{ anim, line }` (len each way from p); `copy([p, q] | length, from, { line: [p, q] } | { ray: [p, q] } | { circle: [c, r] }, { pick, name
  (string or array), color, colors })` → `{ anim, points }` (in order along the line or counterclockwise from `from`; `pick` (an index,
  negative from the end, `'first'`, `'last'` or an array of them) keeps only those crossings for the arcs, dots and `points`; `name` and
  `colors` (per point, else `color`) go to the kept points in order); `circle(center, through,
  { color })` → `{ anim, mob }` (a white figure, not a gray arc); `equilateral(a, b, { side = 1, color })` → `{ anim, apex, lines }`;
  `line(p, q, { box, segment, color, arrows })` → `{ anim, line }`; `mark(p, name, { dir = 90, color })` → Anim; `clear({ all = false })` → Anim
  (fades the arcs; with `all` every line, circle and point too). `compass`, `mobs`, `region(pad)`. Lines are `CH6.line`s (`recolor`, `ends`).

## 21. Widget APIs added for Chapter 14

### CH14 (src/ch14.js, loaded after CH8 by the shared build)

Regular polygons that morph to another number of sides, a HUD slider over listed values, a HUD table that fills row by row, and
the line-art robot turtle. It uses G, E, W, AN and CH5 only. World units, y up; angles in degrees, counterclockwise from +x; a point
is `[x, y]`. Sizes in px are CSS px × `scene.uiScale`. Every method that animates returns an Anim that carries its scene, so `finish()`
(instant replay, Back, resize) lands exactly where playing does, and every animated method has an instant twin (`setN` / `toN`,
`setR` / `toR`, `setRows` / `addRow`, `place` / `run`). Colors default to white `#FFFFFF`, gray `#888888` or the chapter roles in
`CH14.COLORS`: `GOLD #F0AC5F` radius, `TEAL #5CD0B3` apothem, `LAVENDER #C08CE8` central angle, `PINK #EE8FC6` length around,
`PERIWINKLE #8C93F5` area. Nothing defaults to yellow, green or red; truth blue only in `table.highlight`. Point names are white.
World parts have `region(pad)`; HUD parts have `inset()` for `ctx.frame(region, { insets })`. Widgets are rebuilt by each beat's
`run`: what an explore must keep goes in `ctx.store` and comes back with `slider.setDraft`, `ngon.setN` and `table.setRows`.

Pure helpers (also `require('./ch14.js')` in Node): `sinDeg(d)`, `cosDeg(d)` (exact at multiples of 90°), `N(n)` = n sin(180°/n),
`M(n)` = n sin(180°/n) cos(180°/n), `side(n, r)` = 2r sin(180°/n), `apothem(n, r)` = r cos(180°/n), `perimeter(n, r)` = 2N(n)r,
`area(n, r)` = M(n)r², `verts(c, r, n, rot = 90)` (vertex 0 at heading `rot`, then counterclockwise), `resample(pts, k)` (k points
evenly by length along the closed polyline, `pts[0]` first), `name(n)` ("equilateral triangle", "square", "regular pentagon" …
"regular decagon" for 3…10, else `null`), `fmt(x, dp, { cut = false })` (dp places, Unicode minus, never "−0"; `cut` rounds to 10
places, truncates to dp and adds "…" when nonzero digits were dropped: `fmt(N(3), 5, { cut: true })` → "2.59807…").

`CH14.ngon(scene, { c [0, 0], r 3.5, n 5, rot 90, color '#FFFFFF', width 2, fill null, fillOpacity 0.25, circle false | true |
{ color '#888888', dash }, center false, radii false | 'all' | [i…], radiusColor GOLD, apothem false | side index, apothemColor TEAL,
central false | 'all' | [i…], centralColor LAVENDER, centralLabel (n) => tex, slices false | 'all' | [i…], names null | [name per
vertex], nameGap 16, size 19, maxDraw 200, z 0 })`, built hidden:
- Side i joins vertex i to vertex i + 1. The apothem goes to the middle of side `apothem` with a white right-angle mark (`AN.arc`);
  central angles are `AN.arc` marks at the center (never drawn as right-angle squares); a slice is the triangle from the center to
  its side, filled with `fill` (periwinkle when none); with slices the outline itself is not filled.
- Above `maxDraw` sides the shape is drawn as a `maxDraw`-gon; every getter uses the true n.
- Getters (live, usable as `CH7.readout` values): `n()`, `r()`, `c()`, `verts()` (true n), `s()`, `h()`, `rho()`, `alpha()`, `N()`,
  `M()`, `central()` (360/n). `mobs`, `region(pad = 0.5)` (circle box; names add 0.6).
- `show({ lag 0.06, runTime 1.2 })` (outline draws on, then circle, center, radii, apothem, central marks, slices and names staggered),
  `hide({ runTime 0.5 })`.
- `setN(n)`; `toN(n, { runTime 0.6 })`: the outline morphs point by point (both shapes resampled to 720 points from vertex 0); the
  parts fade out over the first 30 %, are rebuilt for the new n at the middle (the getters switch there) and fade back over the last
  30 %. Only the kinds of parts that were on stage come back. A `toN`/`toR` started while another runs sends that one to its end
  first, so explores can call `scene.play(ng.toN(v))` on every slider stop without waiting. Whether a `toN` has anything to do is
  decided when it starts, so `Succession([ng.toN(8), ng.toN(5)])` built ahead from n = 5 ends at 5, played or finished.
- `setR(r)`; `toR(r, { runTime 0.8 })` (scales about c). `pull(d, { runTime 1 })`: every slice moves out by d along its bisector and back.
- `part(key)` for `'outline'`, `'circle'`, `'center'`, `'radius:i'`, `'apothem'`, `'apothem:mark'`, `'central:i'`, `'slice:i'`,
  `'name:i'`; `parts(prefix)` (e.g. `parts('radius')`, `parts('apothem')`). `set({ color, fill, fillOpacity, width, opacity })`,
  `flash(key = 'outline')`.

`CH14.slider(scene, { id, values (increasing), start values[0], name 'n' (KaTeX), fmt (v) => String(v), log false, arrows false,
width (px, default min(560, free width − 16)), place 'bottom' | 'top', color '#FFFFFF', label 'Slide to choose n', insets })`: built
hidden; `show({ runTime 0.5 })` puts it on stage and wires the input.
- It stays inside the free stage between the edge zones (the zones are Back and Continue). `insets` keeps more of the stage free
  (as `W.options`), so it can sit above a `CH8.eqs` at the bottom: `insets: eqs.inset()`; `inset()` then includes that band.
- DOM: the track group `data-slider="<id>"` (role slider, `aria-valuenow`, `aria-valuetext`, Tab-focusable; ←/→/↑/↓, Home, End step
  it); inside it one hit area per stop `data-stop="<value>"` (role button, `aria-label` "n = 5") reaching halfway to its neighbors; the
  handle dot `data-handle="<id>"`; arrows (with `arrows: true`) are key buttons `data-step="-1"` / `data-step="1"` in the shared key look
  (the face drops on press and springs back in 80 ms; Enter or Space presses them).
- A tap on a stop moves the handle there; a drag carries the handle along the track and snaps to the nearest stop on release.
  `on(fn)` fires `fn({ value, index })` each time the stop under the handle changes (tap, drag, key, arrow), so a drag from 8 to 20
  passes 9, 10, 12, 16 on its way; `onRelease(fn)` fires on release (taps, keys and arrows release at once).
- Stop labels: all, or on a stage under 700 px with more than 12 stops every other one, or sparser until no two touch; the first
  and the last are always printed; the label under the handle is white, the rest gray. Every stop stays tappable.
- `value()`, `index()`, `draft()` (the stop under the handle while dragging), `setDraft(v)` (instant, no `on`), `visited()` → Set
  (the start and every stop reached), `lock()` (input ignored, handle gray), `locked()`, `x(v)` (a stop's px x), `hide()`,
  `inset()` → `{ bottom }` or `{ top }`, `rect()` → `[x, y, w, h]` px, `mobs`.

`CH14.table(scene, { cols: [{ id, head (KaTeX or $…$ text), fmt (v) => string, color '#FFFFFF', align 'right' }], title (gray KaTeX
line), place 'right' (stage ≥ 700 px) | 'top' (narrower) | 'left' | 'bottom', width, size 17 (narrow 14), maxRows 8, reserve
(maxRows; the rows the inset makes room for), narrowCols (ids kept under 700 px), insets })`: an HTML table in the label layer.
Values print through `fmt`; a value made of digits, signs, ".", ",", "…" and "°" is set in KaTeX, anything else as HUD text. Heads,
the title, notes and the limit label go through the lesson's tint list.
- `show({ runTime 0.5 })`; `addRow(values, { runTime 0.4 })` (the row fades and slides in; the table comes on stage if it is not;
  past `maxRows` the oldest row goes); `setRows(rows)` (instant, for a rebuild; puts the table on stage); `rows()` (copies).
- `highlight(i, { color '#58C4DD' })` frames row i (only where a beat reveals a truth); `note(i, tex, { color })` writes a small note
  between rows i and i + 1 at the right edge (`data-note`); `limitLine(colId, tex)` a white dashed rule under that column with its
  label below, right-aligned across the columns before it.
- `hide()`, `inset()` → `{ right }`, `{ left }`, `{ top }` or `{ bottom }` (including `insets`), `rect()`, `el`, `mobs`.
- On a wide stage with a table the equations go `left`; on a narrow one the table goes `top` (below a card with `insets: card.inset()`).

`CH14.turtle(scene, { at [0, 0], heading 0, size 1 (the shell is 1.2 by 0.9 world units), color '#FFFFFF', gray false (gray, no pen),
pen PINK, penWidth 3, unit 0.45 (world units per cm of forward), turnArcs true, z 10 })`: our own line-art robot turtle (shell with
plates, head with antennae, four wheels, the pen at the shell's center), built hidden.
- `show({ runTime 1 })` (draws on; turn marks a `place()` made while off the stage are built here and fade in), `hide()` (turtle,
  trail and turn marks).
- `forward(cm, { speed 6 })` (world units per second; extends the pink trail), `right(deg, { runTime 0.4 })`, `left(deg, …)`; each
  turn leaves a small lavender mark at the corner from straight ahead to the new heading (it keeps its own angle afterwards).
- `run(program, { repeat 1, speed, turn: { runTime } })` → Succession, program `[['fd', 10], ['rt', 72]]` (also `'lt'`, `'bk'`).
- `place(at, heading, trailPts = [])` (instant: the turtle, its trail and a turn mark at every corner of the trail and at its end).
  Either order rebuilds the same picture: `tu.place(at, h, pts); await ctx.play(tu.show());` or show first, then place.
- `pos()`, `heading()` (not reduced mod 360), `trail()` (mob), `trailPts()`, `spin({ runTime 0.8 })` (one full turn in place),
  `region(pad = 0.6)`, `body`, `mobs`.
- 14-2: `tu.run([['fd', 10], ['rt', 72]], { repeat: 5 })` walks a regular pentagon of side 4.5 and comes home facing the same way.

## 22. Widget APIs added for Chapter 15

### CH15 (src/ch15.js, `window.CH15`, loaded per lesson)

Not in the shared build: a Chapter 15 lesson lists `"../shared/src/ch15.js"` first in `scripts` and in `guide.scripts`.

Solids drawn in a parallel (orthographic) view. A 3D point is `[x, y, z]`, z up; at yaw 0, x points right and y away from the viewer.
Angles are degrees. A 3D point argument may be an array or a function returning one (re-read every frame). Every method that animates
returns an engine Anim whose `finish()` sets the exact final state, even when never played, so instant mode and rebuilds land on the same
picture. Every object has `mobs`, `show({ runTime 1, lag 0.08 })` (outlines drawn on, staggered; fills fade in after them), `place()`,
`hide({ runTime 0.5 })`, `set(style)`, `flash()`, `region(pad)` → `[x0, y0, x1, y1]` (world, as projected now) and `destroy()`.

Colors: lines and points white; planes, hidden edges (width 1.5, dash `6 5`) and construction gray `#888888`; slicer sections teal `#5CD0B3`;
cubes, stack and carve fills pink `#EE8FC6`. CH15 never picks yellow, blue, green or red itself: pass them for guess, truth, right and wrong.
Labels accept KaTeX and go through the lesson's tint list. Drawing order: plane patches, back fills, hidden edges, front fills, sections, front
edges, added segments, points, labels; separate solids of one space are re-sorted by the depth of their centroids every frame.

**Pure helpers (Node and browser).** `CH15.v3.{add, sub, scale, dot, cross, len, norm, lerp, mid, dist}`;
`CH15.view({ yaw -30, pitch 20, scale 1, at [0, 0] })` → `{ project(p3), depth(p3), toViewer(), unproject(xy, origin3, u3, v3) }`
(unproject throws when the plane is seen edge-on); `faceNormal(pts3)`, `facing(view, pts3)`, `hiddenEdges(V, F, view)`, `edgesOf(F)`;
`ngon(n, r, rot = 90, c)`, `polyArea(pts3)`, `ngonArea(n, r)`, `cutZ(V, edges, z)` (the section polygon, counterclockwise from above; `[]` when
the plane misses), `cutArea(V, edges, z)`; `diag(l, w, h)`; `vol.{box, prism, pyramid, cylinder, cone, sphere}`;
`area.{box, cylinderLateral, cylinderTotal, sphere}`.

**The space.** `const sp = CH15.space(scene, { yaw, pitch, scale, at })`. `sp.view()`, `sp.setView(v)` (instant), `sp.turnTo(v, { runTime 1.2 })`
→ Anim, `sp.at(p3)` → a function point for engine mobs, `sp.depth(p3)`, `sp.region(pad 0.5, { anyView })`, `sp.destroy()`. A beat whose view
turns (orbit, `turnTo`, a net's `unfold`) frames once with `ctx.frameNow(sp.region(pad, { anyView: true }))`: that box holds every drawn
point at every yaw and pitch, so the camera never has to move.

- Primitives: `point(p3, { name, color, dir, size 5 })`, `seg(a3, b3, { color, width 2, dash, behind, label, labelSide })` (`behind: true` draws
  it dashed in its own color, for a segment on a back face or a line below a plane; pass `color: '#888888'` for a gray one),
  `line(a3, b3, { from, to })`, `plane({ origin, u, v, a, b }, { name })` (+ `setPatch`, `toPatch`), `poly(pts3, opts)`, `right(vertex3, dir1, dir2)`, `arc(vertex3, dir1, dir2, { r, label })`, `label(p3, tex)`,
  `dim(a3, b3, tex, { side })`, `circle3(c3, normal3, r, { back 'dash' | 'hide', sphere })`.
- Solids: `polyhedron({ V, F, names, faceNames, fill, faceFill, hidden 'dash' | 'hide' | 'show', nameDir })` → `ph` with `vertex(i | name)`
  (function point), `vertex3`, `dot`, `edge(i, j)` or `edge('AB')`, `face(k | name)`, `setV`, `moveBy(v3)` / `placeBy(v3)`,
  `fillFace(k, color | null, { opacity })`, `flashFace`, `flashEdge`, `countEdges()` / `uncount()`, `items({ vertices, edges })` (for
  `CH7.pick`), `cut(z)`, `V3()`, `F`, `edges`. `box(corner3, [l, w, h], { names: true })` (vertices A..H, faces bottom, top, front, back, left,
  right; + `setDims` / `toDims`). `prism(base3, vec3)` (+ `setVec`, `sweep()`). `pyramid(base3, apex3)` (+ `setApex`, `sweep()`).
  `cylinder({ c, r, h, top, sides, baseFill, lateralFill })` (+ `setSides(n)` → Anim / `placeSides(n)`, `set({ r, h, top, c })`, `sweep()`,
  `bases()`, `lateral()`, `axis()`, `inner()`, the inscribed prism when `sides` > 0). `cone({ c, r, apex, sides, baseFill })` (+ `setApex`,
  `set`, `setSides` / `placeSides`, `sweep`, `axis`, `altitude`, `base`, `lateral`, `inner`). `sphere({ c, r, fill, equator })`.
- Machines: `slicer({ solids, z, patch: { x, y } })` → `setZ`, `toZ(z)`, `z()`, `areas()` (true areas, in solids order), `section(i)`,
  `slabs(n)` / `unslab()`. `cubes({ origin, cell, n, partial })` → `fill({ by 'layer' | 'row' | 'cell' })`, `count()`, `total()`,
  `setFilled(k)`, `setN` / `toN`, `box()` (`'cell'` refuses more than 30 cubes). `stack({ base, h, count, shear })` (base: 3D points or
  `{ circle: r, c }`) → `setShear` / `toShear`, `slab(i)`, `outline(bool)`. `carve({ c, r, h, coneFill })` → `cylinder()`, `cones()`.
  `net(ph, { root, faces, hinges, view })` → `setT(t)`, `t()`, `unfold({ turnView true })`, `fold()`, `face(k)`, `outline(k)`,
  `rule(k, nu, nv)`, `pts3s(name)`; the net takes ph's mobs off the stage and draws its own faces, and an open net is paper (both sides drawn).

**Controls.** Projections for `CH10.handle(scene, p, { project })`: `sp.track.segment(a3, b3, { snaps })`, `sp.track.arc(c3, u3, v3, r,
{ from, to, snaps })`, `sp.track.circle(c3, u3, v3, r, { snaps })` (with `param`, `at`, `point3`, `turned()`), `sp.onPlane(origin3, u3, v3,
{ disk, rect, snaps })` (with `ab(xy)`, `point3(xy)`). A handle keeps its 3D point when the view turns. `sp.spot(id, p3)` marks a 3D point
for tests (`data-spot`). `sp.orbit({ id, yaw: [min, max], pitch: [min, max], degPerUnit 15 })` → `draft()`, `setDraft({ yaw, pitch })`,
`turned()`, `on('change' | 'release', fn)`, `lock()`, `unlock()`: a drag across the picture turns it, arrows 5° (Shift 15°); DOM
`data-orbit`, role slider. Store `ob.draft()` in `ctx.store` and restore it with `setDraft` + `lock()` on a rebuild, like a handle.

`CH15.stepper(scene, { id, values, start, label 'n', fmt, place 'bottom' | 'top' })` → `value()`, `index()`, `on(fn)` (`{ value, index }`, once
per step), `visited()` (a Set), `setDraft(v)` (silent), `lock()`, `unlock()`, `show()`, `place()`, `hide()`, `inset()`, `rect()`, `destroy()`.
Two key-style buttons (`data-step="-1"` / `"1"`, Fewer / More) around `n = value`; the end buttons dim. Typical use: `S.on((e) =>
{ cyl.placeSides(e.value); ctx.poke(); })` and `ctx.explore({ done: () => S.visited().size >= 3 })`.

## 23. Widget APIs added for Chapter 16

### CH16 (src/ch16.js, `window.CH16`, loaded per lesson)

The build does not load it: each Chapter 16 lesson lists `"../shared/src/ch16.js"` first in `scripts` (and in `guide.scripts` when it has a
guide) in its lesson.config.json, as with ch6.js. It uses E, W and KEY and reads AN, CH5 and CH10 only when a figure is made. The pure helpers
also load in Node (`require('../shared/src/ch16.js')`) for unit tests. Tests: test/ch16.test.mjs on test/fixture-ch16.

```
  A 3D point is [x, y, z] on or about the unit sphere: z up; at yaw 0, x to the right and y away from the viewer. A world point
  is [x, y], y up. Angles are degrees. A point argument may be an array or a function returning one; mobs built from function
  points re-read them every frame. Every method that animates returns an engine Anim whose finish() sets the exact final
  state, even on an Anim that was never played (instant replay, rebuilds); a hide() looks at the stage when it begins.
  Colors: strokes and points default to white #FFFFFF; planes, axes and far runs to gray #888888. The lesson passes every
  quantity color. Nothing here picks yellow, blue, green or red, except table.mark (the truth-blue #58C4DD frame).
  Point names are white (gray on the far half). Labels and HUD text take $KaTeX$ and go through the lesson's tint list.
  Drawing order (z): planes 1; far runs 2; the sphere's outline 3; fills 4; near runs and flat strokes 6 (quad and midfig
  sides 5); angle marks 7; points 8; names and labels 9. Sizes in px are CSS px x scene.uiScale.
  Every object has mobs, show({ runTime 1, lag 0.08 }) -> Anim (strokes drawn on, fills faded in after them, then dots and
  words, staggered), hide({ runTime 0.5 }) -> Anim, set(style) (instant), flash() -> Anim, region(pad) -> [x0, y0, x1, y1]
  (world units) and destroy(). The table, a HUD object, has inset() -> { top | bottom } px instead of a region.

  Pure helpers (plain arrays in and out; results on the sphere are unit length)
  CH16.v3.{add, sub, scale, dot, cross, len, norm}
  CH16.ll(lat, lon) = [cos lat sin lon, −cos lat cos lon, sin lat]   CH16.toLL(p) -> [lat, lon] (lon 0 at the poles)
  CH16.arc(a, b) -> radians between a and b      CH16.slerp(a, b, t) (throws for polar points)
  CH16.mid(a, b) = norm(a + b) (throws for polar points)      CH16.pole(a, b) = norm(a × b) (throws when equal or polar)
  CH16.meet(n1, n2) -> [p, −p], where the great circles with poles n1, n2 cross (throws for one circle)
  CH16.turn(p, axis, deg) (right-hand rule)       CH16.circleBasis(n) -> { u, w }, u = norm(n × z) (or x when n ∥ z), w = n × u
  CH16.greatPt(n, deg, zero) = cos deg · zero + sin deg · (n × zero); zero defaults to [0, −1, 0] projected into the circle
  CH16.smallPt(c, rad, deg, zero) -> the point rad degrees from c in direction deg (0 toward zero, default the top [0, 0, 1];
                                   90 to its right as seen from outside)
  CH16.angle(v, a, b) -> degrees between the arcs v->a and v->b    CH16.sum(pts), CH16.excess(pts) = sum − 180(n − 2)
  CH16.view({ yaw 0, pitch 20, R 3, at [0, 0] }) -> { project(p3) -> [x, y], depth(p3), front(p3), unproject([x, y]) -> p3 | null }
                                   yaw is the longitude facing the viewer; a positive pitch looks from above
  CH16.bowPts(p, q, b, n = 48), bowAt(p, q, b, t), bowTangent(p, q, b, 'p' | 'q') (unit, into the arc), bowTurn(b) = 2 atan(2b)
                                   in degrees, bowLen(p, q, b): the circular arc from p to q whose middle sits b·|pq| left of p->q

  CH16.sphere(scene, { at [0, 0], R 3, yaw 0, pitch 20, outline true, color '#FFFFFF' }) -> sp
    sp.view(), sp.at(p3) -> function point (world), sp.front(p3), sp.setView({ yaw, pitch }) (instant),
    sp.turnTo({ yaw, pitch }, { runTime 1.2 }) -> Anim, sp.region(pad = 0.4) (the same in every view), sp.outline, sp.get(id)
    Curves are sampled every 2° (16 samples at least); near runs in their color, far runs gray, 1.5 wide, dashed '6 5'.
    sp.point(id, p3, { name, color, labelDir 'auto' | deg, dot true }) -> + p3(), set(p3 | style), moveTo(p3, { runTime 1 }) -> Anim
      (along the great-circle arc). On the far half the point is a gray ring and its name is gray.
    sp.great(id, n | [a, b], { color, width 2, zero, from −180, to 180 }) -> + pole(), setPole(n), setRange(from, to), p3(deg),
      sweep({ runTime 1, from }) -> Anim (drawn on in the order of its parameter, outward from `from`)
    sp.small(id, c, rad, { color, width 2 }) -> + set(c, rad), to(rad, { runTime 1 }) -> Anim
    sp.arc(id, a, b, { color, width 2, long false }) -> + set(a, b), len() (world units: R · arc)
    sp.poly(id, pts, { color, fill null, fillOpacity 0.15, names null }) -> + set(pts), angle(i), sum(),
      mark(i, { color, label, right 'auto', radius 0.35 }) -> sp.angle mark at vertex i (made once; later calls restyle it)
    sp.angle(id, v, a, b, { color, label ('' | KaTeX | 'measure' | (deg) => KaTeX), right 'auto', radius 0.35 (world units) })
      -> + value(), set(v, a, b) | set(style): drawn in the tangent plane at v; a square when |value − 90| < 0.5; label on the
      bisector; hidden while v is on the far half
    sp.cap(id, n, { color '#888888', opacity 0.15 }) -> + pole(), set(n | style): a fill (no stroke) of the visible part of the
      hemisphere p·n >= 0: the near run of the great circle with pole n, closed by the rim arc on n's side (the whole disk when
      n points straight at the viewer, nothing when straight away); flash() raises its opacity there and back
    sp.plane(id, n, d, { color '#888888', opacity 0.1, size 4.2, cut true, cutColor }) -> + d(), set(d), to(d, { runTime 1 }),
      cutRadius() (R·√(1 − d²), 0 when |d| ≥ 1): the plane ⊥ n at d·n, a square of half-size `size`, with its cut circle
    sp.axis(id, n, { color '#888888', dash true, extend 1.15 }): the diameter through ±n (the inside half behind O dashed)
    sp.seg3(id, a, b, { color, dash }): a straight 3D segment      sp.label(id, p3, tex, { dir 'auto' | deg, size 20, color })
    sp.onGreat(n, { zero, from −180, to 180, snapDeg }), sp.onSmall(c, rad, { zero, from −180, to 180, snapDeg }) -> proj
      for CH10.handle (the CH10 projection contract): proj(p) -> the nearest point of the track on screen (near half first);
      param(p) (degrees, as greatPt / smallPt), at(param), tangent(p), away(p), snapWorld(), p3(param). A handle keeps its
      param through turnTo.
    sp.spot(id, p3): an invisible 8 px marker, data-spot="<id>", aria-hidden, kept at the projected point (for h.dragSel).
    sp.show(), sp.hide(), sp.destroy() act on everything the sphere made.

  CH16.bow(scene, p, q, { bow 0, color, width 2, dash, label '', ticks 0, z 6, side 'auto' (away from the bulge) | 1 | −1,
             size 17 }) -> { line, label, mobs, pts(), len(), at(t) -> fn point, mid() -> fn point, tangent(end), tip(end,
             d = 0.4) -> fn point d world units along the arc from that end, turn(), setBow(b), toBow(b, { runTime 1.2 }) -> Anim,
             show, hide, flash, set({ color, width, dash, label, ticks, size }), region(pad = 0.3), destroy }

  CH16.quad(scene, { A, B, hA 3, hB 3, bow 0, names { A, B, C, D }, colors { base, summit, legA, legB, angleD, angleC },
             rights true, legTicks 'auto' | n | 0, measures null | 'measure' | 'kind', z 5 })
    The base runs from role A to role B; the legs AD and BC rise on its left; the summit DC is a CH16.bow, a positive bow bending
    toward the base. A, B may be points or functions; hA, hB, bow numbers or functions. Names take KaTeX ('' hides one).
    -> { mobs, p(id) -> fn point ('A' … 'D'), angle(id) (interior, degrees; 90 at A and B), baseLen(), legLen(id), summitLen(),
         set({ hA, hB, bow }) (instant), to({ hA, hB, bow }, { runTime 1.2 }) -> Anim, mid() -> { M, N } (fn points),
         midline({ color, rights true }) -> { seg (CH5.seg), line, marks, mobs, show, hide, flash, set, len, region },
         mark(id, { color, label, right 'auto', radius 34 (px) }) -> AN.arc (made once; later calls restyle it; with rights on,
           'A' and 'B' return the built-in right-angle marks, restyled), legTicks -> { mob, mobs, show, flash } (the leg ticks),
         point(id, p, { name, labelDir 'auto' | deg, color }) -> { p(), mobs, show, hide, flash },
         seg(id, p, q, { color, dash, ticks, label }) -> CH5.seg (p, q: points, functions, roles or point ids),
         ticks(sideId, n) ('AB', 'BC', 'CD', 'DA', either order; instant, with show() -> Anim), shade(color | null,
         { opacity 0.15, half null | 'left' (the A side of MN) | 'right' }) -> Anim (nothing changes until it plays: then any
           earlier shade goes and this one fades in; shade(null) clears at once),
         side(id) -> mob, show({ runTime 1, lag 0.15 }), hide, flash, region(pad = 0.6), destroy }

  CH16.midfig(scene, { A, B, C, bow 0, names true, colors { de, bc, fh, ag, legs }, ticks { AD 1, AE 2, DF 3, EH 4 }, z 5 })
    D, E the midpoints of AB, AC; G the foot of the perpendicular from A to line DE; F = 2D − G; H = 2E − G. BC is a CH16.bow
    bent toward A by `bow`. Stages: 'tri', 'mid', 'foot', 'ends', 'legs', 'quad'.
    -> { mobs, p(id) -> fn point, stage(name, { runTime 0.8 }) -> Anim, setStage(name) (instant: every stage up to it),
         stages() -> names on stage, angle(n, { color, label (n), right 'auto', radius 34 }) -> AN.arc (1 ∠FBD, 2 ∠ABC, 3 ∠ACB,
         4 ∠ECH, 5 ∠GAD, 6 ∠GAE), summitAngle('B' | 'C', o) -> AN.arc (∠FBC, ∠HCB), tri(ids, { fill, opacity 0.15 }) -> { mobs,
         show, hide, flash, destroy }, seg(id) -> mob ('FH' a VGroup), ticks(id, n) (instant, with show()), flash(ids) -> Anim
         (ids: points 'A' … 'H' and pairs of them; a drawn segment flashes in its stroke, 'FH' as its parts DF, DE, EH in
         colors.fh, any other pair as a straight flash in the stroke of the drawn segment it lies on, e.g. DE for DG, AB for
         AD; an unknown letter throws),
         show({ upTo 'tri' }) -> Anim (the stages not yet on stage, through upTo), hide, region(pad = 0.6), destroy }

  CH16.table(scene, { cols [2 or 3 strings], rows [{ id, label, cells: [tex | null] }], place 'auto' | 'bottom' | 'top' | 'full',
             size 18, width null (px), offset { top, bottom, x } (stage px, numbers or functions) })
    'auto': under the figure (bottom, above the caption) on stages >= 700 px wide, 'full' (centered in the free area, in place of
    the figure) on narrower ones; under 500 px each row's label sits on its own line above its cells
    (cells padded 4 px a side, not 10; 4 px clear of the free area's sides, not 8). A null cell is a gray "?".
    Cells <= 24 characters, row labels <= 44 (as shown). Gray frame and column rules, white headers and cells, gray row labels.
    -> { show({ runTime 0.8, lag 0.1 }) -> Anim, hide(), addRow(row, { after, runTime 0.6 }) -> Anim, fill(rowId, col, tex,
         { color, runTime 0.6 }) -> Anim, setCell(rowId, col, tex, { color }) (instant), cell(rowId, col) -> { tex, color, x, y,
         w, h }, mark(rowId, col) / unmark(rowId, col) (truth-blue frame, instant; kept through hide() and back with show()),
         strike(rowId, col, { runTime 0.6 }) -> Anim,
         flash(rowId) -> Anim, shrink() / grow() -> Anim (small and gray in the top-left corner, and back), rows(), inset(),
         rect(), region(pad), mobs, destroy() }      col is a column index (0-based) or a column's header text.
```

Usage notes
- Sphere handles: `const tr = sp.onGreat(n, { from, to }); CH10.handle(scene, sp.at(p3)(), { project: tr, value: (p) => tr.param(p) })`;
  store `h.p()` in `ctx.store` and restore with `h.setDraft(saved)` (a screen point of the view the beat starts in). `sp.spot(id, p3)` gives
  a test a target for `h.dragSel`.
- The two halves of the sphere either side of a great circle with pole n: `sp.cap('up', n)` and `sp.cap('down', CH16.v3.scale(n, -1))`;
  each fills its visible part in every view (a `sp.poly` fill pushes far points out to the rim, so it cannot draw both).
- Frame a sphere with `ctx.frameNow(sp.region(0.5), { insets })`: the region is the same in every view, so `turnTo` never reframes.
- Quad and midfig angles are AN.arcs measured with the bowed summit's tangent; `measures: 'measure'` labels them in whole degrees,
  `'kind'` with acute / right / obtuse.
- A table with a readout and W.options on the same stage: `offset: { top: () => rd.inset().top || 0, bottom: () => opts.inset().bottom || 0 }`.

## 24. Widget APIs added for Chapter 17

### CH17 (src/ch17.js, loaded after CH10)

World units are plane units, y up: the plane's point (x, y) is the world point [x, y], so `CH10.handle`, `CH8.pointGuess` and the checker's
`h.tapWorld` work in coordinates directly. A point argument is `[x, y]` or a function returning one; mobs built from function points re-read
them every frame. Every Anim's `finish()` lands on the final state, even unplayed (instant replay, rebuilds); a `hide()` made before its
mobs are on stage still removes them when it runs. Defaults are white `#FFFFFF` and gray `#888888`: the lesson passes every quantity color
(CH17 never picks yellow, blue, green or red). Every object has `mobs` and `region(pad)`. Sizes are CSS px × `scene.uiScale`. CH17 takes no
input and emits no events: input comes from `CH10.handle`, `CH8.pointGuess`, `NL.line(...).marker` and `W.options`.

Pure helpers (Node and browser):
- `CH17.pairTex(p, { dp 2 })` → `'(3,\\ 4)'`, `'(−5,\\ 2)'`, `'(27,\\ 22.5)'`; numbers through `CH10.num` (true minus, no trailing zeros), strings
  (KaTeX) as given: `pairTex(['x_1', 'y_1'])` → `'(x_1,\\ y_1)'`.
- `CH17.dist2(p, q)` (exact for integers: `dist2([0, 7], [15, 10])` = 234), `CH17.dist(p, q)` (its square root).
- `CH17.slope(p, q, { ltr false })` → `{ rise, run, m, tex, raw }`: `rise = q1 − p1`, `run = q0 − p0` (with `ltr` the points are put left to right
  first); `m` is `null` when `run` is 0; `tex` is the reduced fraction (`'\\tfrac{3}{4}'`, `'−\\tfrac{2}{5}'`, `'−2'`) for integers, else two
  decimals (`'0.9'`), or `'\\text{undefined}'`; `raw` is unreduced (`'\\tfrac{−4}{2}'`, `'\\tfrac{12}{15}'`). Throws when p and q coincide.
- `CH17.mid(p, q)` → the midpoint; `CH17.quadrant(p)` → `1 | 2 | 3 | 4 | 'x-axis' | 'y-axis' | 'origin'` (within 1e-9 of 0 counts as 0).

`CH17.plane(scene, { x: [x0, x1], y: [y0, y1], ticks { every 1, label 1 }, numbers true, numColor gray, size 15 (13 under 700 px),
grid false | true | { every, color, opacity 0.25, width 1 }, axisNames true, origin 'O' | false, quadrants false, color white, width 2,
arrows true, z 2 })`: two numbered axes crossing at O with arrowheads at both ends, ticks every `every`, numbers at every `label` step (or
the values of an array; 0 for none) below the x-axis and left of the y-axis; 0 is never written. Ticks and step numbers stop short of an
end with an arrowhead; an end at O (a first-quadrant plane such as `x: [0, 16], y: [0, 11]`) has no half-axis and no arrow. `x` is written
above the right end, `y` beside the top end, O below-left of the crossing; `quadrants: true` writes gray I–IV in the four regions. Numbers
that would touch each other or the O are thinned for that frame (every k-th step number, the smallest k that fits; with a list of values,
each one that touches one nearer O), so a small plane on a phone thins its numbers instead of crowding them; pass `ticks: { label: 2 }`
(or an array) for a sparser set on purpose.
- `show({ parts, runTime 1.2, lag 0.15 })`: parts default to `['grid', 'x', 'y', 'ticks', 'numbers', 'names', 'origin']` (+ `'quadrants'`);
  the grid fades in, the x-axis draws from O outward both ways, then the y-axis, then ticks and numbers stagger, then the names. Given
  `parts`, only those draw; `'ticks'` and `'numbers'` draw for the axes in `parts` or already on stage. `hide({ parts })` (default all).
- `swingY({ runTime 1.4 })` (17.1): the y-axis, with its arrows, ticks and numbers, appears on the x-axis and turns 90° counterclockwise about
  O; the numbers stay upright and swing round from below the axis to its left. It ends exactly on what `show({ parts: ['y', 'ticks',
  'numbers'] })` draws. Typical: `show({ parts: ['x', 'ticks', 'numbers'] })`, then `swingY()`, then `show({ parts: ['names', 'origin'] })`.
- `part(name)` → the mobs of one part: `'grid'`, `'x'`, `'y'` (each half-axis with its arrowheads), `'ticks'`, `'numbers'`, `'names'`,
  `'origin'`, `'quadrants'`, or `'arrows'` (the four arrowheads alone, e.g. to flash them; `'arrows'` is not a `show`/`hide` part). Use it
  instead of picking mobs out of `plane.mobs`.
- `box(pad = 0)` → the axes' span; `region(pad = 0.6)` → the span plus every number and name: frame with `ctx.frame(plane.region())`.
- `point(id, c, { name = id, nameDeg 'auto', dot true, r 5, color white, coords false, xColor, yColor, dp 2, size 19, z 10 })` → `pt`. The
  name is KaTeX (letters upright, `'P₁'` → `\\mathrm{P}_{1}`, anything with `\\`, `_` or `^` passes through; `''` for none); `'auto'` puts the
  label on the diagonal of the point's quadrant, away from O. `coords: true` writes `A(3,\\ 4)` live (the numbers in `xColor` / `yColor`
  when given); a KaTeX string replaces the pair (`coords: '(x_1,\\ y_1)'` → `P₁(x₁, y₁)`); a function `(p) => KaTeX` is called every frame.
  `pt`: `c()`, `show({ runTime 0.5 })` (the dot pops, then the label writes), `hide()`, `moveTo(c, { runTime 1 })` (a function target is
  followed afterwards), `set(c)` (instant), `setLabel(tex | true | false)` (instant: the `coords` option), `label` (the `E.Label`, or `null`
  with no text), `region(pad = 0.3)` (the dot and its label, measured before `show()` too, so you can frame first), `mobs`. Build it on a handle (`plane.point('P', h.p, { coords: true })`) for a live readout.
- `drops(pt | c, { to 'both' | 'x' | 'y', colorX gray, colorY gray, dash [6, 5], width 1.5, feet true, footNames { x, y }, mark true,
  values false })`: dashed perpendiculars from the point to the axes, with a dot (r 3.5) at each foot and right-angle marks, in each drop's
  color. `values: true` writes the foot's coordinate in that color on a black chip right over the gray axis number; `footNames` are written
  on the side of the axis away from the point (beyond the chip, or beyond the gray number when there is no chip). `show({ runTime 0.8,
  lag 0.2 })` grows each line from the point to its axis, then the feet, marks and words; `hide()`, `feet()` → `{ x: [px, 0], y: [0, py] }`,
  `values` → `{ x, y }` (the value-chip labels, or `null`) and `names` → `{ x, y }` (the foot-name labels, or `null`), e.g. as `extra`
  sources for `CH10.eqs`; `region()`, `mobs`.
  Live; a drop of length 0 hides its line, foot dot and mark.
- `line(p, q, { color white, width 2, dash, name '', nameColor, arrows true, z 4 })` → the `CH8.mirror` object for the line through p and q
  (function points allowed), clipped to `box(0.3)`. While p and q coincide (two handles dragged together) it keeps the last line.

`CH17.legs(scene, p, q, { corner 'h' | 'v', colorRun white, colorRise white, width 3, labels { run, rise }, labelColor, size 18, arrows false,
mark true, z 6 })`: the run and the rise from p to q. `'h'` goes across first (corner `[q0, p1]`), `'v'` up first (corner `[p0, q1]`). Each
label is `false`, `'value'` (the signed difference: `−2`), `'abs'`, a KaTeX string, or `(values) => KaTeX`; it takes its leg's color
unless `labelColor` is given, and sits outside the right triangle p, corner, q. `arrows: true` puts an arrowhead at the end of each leg in
its direction of travel (a negative rise points down). → `{ run, rise` (the `CH5.seg` objects), `corner()`, `values()` → `{ run, rise }`,
`show({ runTime 0.9, lag 0.3 })` (the leg leaving p draws, then the other, then the corner mark and the labels), `hide()`,
`set({ colorRun, colorRise, labels })` (instant), `flash('both' | 'run' | 'rise')`, `region(pad = 0.5)`, `mobs }`. Live: a leg of length 0
hides with its label and arrow, and the corner mark hides with it; a leg that starts at length 0 gets its label once a drag makes it nonzero. A slope readout: `CH10.readout(scene, [{ id: 'm', tex: 'm', value: () =>
CH17.slope(h1.p(), h2.p()).tex }])` (catch the throw when the two handles can meet).

Rebuilds: restore an explored state with `handle.setDraft(saved)` and then `lock()`; plane points, drops and legs built on `handle.p`
follow, and readout rows recompute, so an instant rebuild draws the same picture with the same labels and numbers.

## 25. Kit for AP Microeconomics (src/micro.js, `window.MICRO`, loaded per lesson)

Not one of the shared scripts every lesson gets: a Microeconomics lesson lists `"../shared/src/micro.js"` first in both `scripts` and
`guide.scripts` of its `lesson.config.json` (before its own figures), as Chapter 6 does for `ch6.js`; its Node tests `require` it from the
lesson's `test/` folder as `require('../../shared/src/micro.js')`. (The kit's own fixture, `test/fixture-micro`, is built in a temporary folder
beside a copy of the kit, so it lists `../../src/micro.js`; a real lesson never does.) The block below is the header comment of
`src/micro.js`, which is the final API.

```
AP Microeconomics kit: window.MICRO. Loaded per lesson (after the shared scripts, before the lesson's own figures). The pure
helpers (COLORS, fmt, fmtCol, fmtTex, smooth, production, costs, line, meet, lowerEnvelope, industrySupply) also load in Node
(module.exports); the drawing parts need the browser and CH10 (handle, readout) and W (mark, chevron, measure).

FINAL API
  Data units: q on the quantity axis, c (dollars) on the cost axis. World units, y up. A data point is [q, c] or a function
  returning it (a point with no number, such as the optimum above the curve, is hidden). Every Anim's finish() sets the exact final
  state even if it was never played (instant replay, rebuilds); a hide() made before its mobs are on stage still works. Every drawing
  object has mobs (an array) and show/hide/destroy (hide() takes everything the object owns); world objects have
  region(pad) -> [x0, y0, x1, y1] (world), HUD objects (table, cursor) have inset() -> { right } | { top } in px, for
  ctx.frame(region, { insets }). Only handles and the table's pager keys take pointer events. Colors follow the course: MC and MP
  gold, TC and ATC teal, VC and AVC lavender, FC and AFC periwinkle, P, MR, D, TR pink, axes gray, a guess yellow, the truth blue;
  green and red are used only for the right/wrong mark that reveal() draws on a right guess. Money: US dollars, true minus sign.

  Pure helpers
  MICRO.COLORS                       { axis, guess, truth, mc, mp, tc, atc, vc, avc, fc, afc, p, mr, d, tr, rect, tp } (frozen)
  MICRO.fmt(v, { kind 'money', sign false }) -> '$1,308' | '$81.60' | '−$14' | '+$36'; kinds: money (cents only when needed),
       cents (always two), int, num (plain number); halves round up in decimal. MICRO.fmtCol(values, kind) -> same-width strings.
  MICRO.fmtTex(v, o)                 fmt for KaTeX: '\$1{,}308'
  MICRO.smooth(points, { slopes, quiet }) -> f(x)  monotone cubic through the points (no overshoot), with .from .to .knots .slopes
       .deriv; slopes forces the slope at chosen knots (clamped to the monotone bound, with a console warning unless quiet).
       Throws on a repeated x.
  MICRO.production({ L, Q }) -> { L, Q, rows, steps [{ from, to, at, dL, dQ, mp }], at('tp' | 'mp', l), curve(kind) }
       TP passes through every row with the slope MP has there (MP continued along its end slopes), so the drawn TP's slope tracks the
       drawn MP; the chord of TP over one unit step is that step's MP exactly. MP is defined from the first to the last midpoint.
  MICRO.costs(spec) -> S  spec: { q: [..], tc: [..] } | { q, fc, vc: [..] | (q) => number, mc?: (q) => number } |
       costs.fromProduction(P, { fc, wage }). S: { kind, fc, q, rows [{ q, fc, vc, tc, afc, avc, atc }], steps [{ from, to, at, dQ,
       dTC, mc }], row(q), at(key, q) (fc vc tc afc avc atc mc; NaN where a curve is not defined: averages at 0 and below, MC outside
       [first midpoint, last row] for a table), curve(key) -> { fn, from, to } (what is drawn: the averages from the first row above 0,
       MC to the last row), min('atc' | 'avc' | 'mc') -> { q, value }, interiorMin(key) (null when the lowest point is an end),
       qRising(p) (the q on MC's rising branch, from its lowest point to the last row, where MC = p; NaN below that point or above the
       curve's top or for NaN), qAtPrice(p) (profit-maximizing q: 0 below the lowest AVC, else qRising(p); NaN for NaN), breakEven()
       (= min atc), shutDown() (= min avc), tr(p, q), profit(p, q) (profit(p, 0) = −FC) }.
       A table's curves are smoothed so ATC = AVC + FC/q everywhere, MC crosses ATC and AVC at their lowest points, VC and TC pass
       through every row, and the slope of the drawn TC equals the drawn MC at every row (between rows it follows MC closely, about
       6% of MC's top at worst; the two rows beside ATC's lowest row may be bent a little so that ATC does not wiggle). MC is
       continued past its last midpoint along its end slope to the last row. Between 0 and the first row the averages are continued
       along their tangent (S.at is defined there; the curves are drawn from the first row).
  MICRO.line([[q0, p0], [q1, p1]]) -> { at(q), q(p), slope };  MICRO.meet(f, g, [a, b]) -> q where f = g (throws without a crossing)
  MICRO.lowerEnvelope(fns, [q0, q1]) -> f(q) with f.which(q);  MICRO.industrySupply(S, n) -> { q(p), param(p) = [q(p), p], pFrom,
       pTo, t: [pFrom, pTo] } (a { param, t } curve source from the shut-down price up)

  MICRO.axes(scene, { id 'ax', box [0, 0, 10, 6], q: [q0, q1], c: [c0, c1], qTicks { every, label 1 } | [values] (an empty array draws
       no ticks and no numbers), cTicks (same), money true, qTitle, cTitle (<= 32 chars, $KaTeX$ allowed), cBreak false (a zigzag at
       the foot of the cost axis, for a window that starts above $0), grid false, size 15 (13 under 700 px), color gray, z 2 }) -> ax
    The corner "0" is drawn when both windows start at 0 and the quantity axis has numbers (qTicks: [] drops it).
    w(pt) / d(pt) (data <-> world; a function point stays a function), box(), window() -> { q, c }, region(pad 0.6), show({ runTime 1,
    parts }), hide() (everything the axes own: curves, dots and guides too), setWindow({ q, c, qTicks, cTicks }, { runTime 1.2 })
    (everything drawn from data follows), moveTo(box, { runTime }), qLabels(on) / qLabelsOn(), ticks() -> [{ axis, v, text, shown }],
    numSize(), mobs, children, destroy(),
    curve(src, { schedule | production, color, width 3, from, to, label, labelAt, labelDir, dash, opacity, samples 160, z 5, live }) -> C
       src: a key ('mc' | 'tp' | 'mp'...), a function (q) => c (give from/to), [[q, c]..] (smoothed), or { param: (t) => [q, c], t: [t0, t1] };
       live: true (a function source) re-samples every frame (120 samples) and may read lesson state; from / to may be functions; the
       curve notices a change within a frame and stops sampling when hidden.
       C: show({ runTime 1.2 }), hide(), set({ color, opacity, width, dash }), flash(), at(q), point(q) (world function point),
       morphTo(src, { runTime 1.2, label }) (each sample tweens; afterwards the curve is the new source; with label the old label
       cross-fades to the new one), mob, label, fn, mobs.
       Curves are clipped to the plot area and include the table rows, step midpoints and minima as exact sample points.
    dots(points, { color, r 5, names, nameDir }) -> { show({ lag }), hide(), dot(i), dots, names, point(i), mobs };
    point(id, pt, { name, color white, r, nameDir }); legs(p, q, { run: { color, label }, rise: { color, label } }) (a label may be
       (values) => KaTeX); vline(q, { color gray, dash, label, to }), hline(c, { to }) (q / c may be functions, re-read every frame; a
       label may be a function (value) => KaTeX, re-written when it changes); brace(q, cLow, cHigh, { color, label, side }) (q, cLow,
       cHigh may be functions; label may be (q, cLow, cHigh) => KaTeX); marker(q, c, 'up' | 'down', { color, length });
       spot(id, pt) (an invisible 2 px target data-spot="<id>" kept at the data point). [data-axis-break="<id>"] is the zigzag.
  MICRO.panels(scene, { totals (an axes to adopt or axes opts), units (axes opts, box always (0,0)-(10,6)), layout 'auto' | 'side' |
       'stack', insets }) -> { totals, units, layout, show({ runTime }), hide(), setQ([q0, q1], o), slot(name), region(pad), mobs }.
       'auto' is side when the free stage is at least as wide as tall (totals at (−12.4,0)-(−2.4,6)), else stack (totals at
       (0,7.6)-(10,13.6), its quantity numbers and title hidden).
  MICRO.table(scene, { id 'tbl', cols: [{ id, head, color, fmt, values }], rows: [{ id, cells }], marginal: [{ id, of, head, color gold,
       values 'auto' | [..], fmt, sign, perUnit true }], window 4 (3 under 700 px), start, narrowCols, place 'auto' | 'right' | 'top' |
       'center', pager false, size, offset }) -> T  The first column is the quantity column. A marginal column is the change of its
       `of` column between rows divided by the change of the quantity column (per unit, as S.steps), so uneven steps (wheat bushels 0,
       19, 36) read $200 / 19 = $10.53; perUnit: false gives the raw difference (and a marginal of the quantity column itself is
       always raw). At most 5 columns show on a laptop and 3 under 700 px, every drawn column counted, marginal ones too (narrowCols
       names the ones to try first); 3 rows, no cell off stage. null cells show a gray "?" until filled (from `values` or the value passed).
       show({ runTime, lag }), hide(), scrollTo(rowId), window(), page(dir), highlight(rowId | null), highlighted(), fill(rowId, colId,
       value?), fillCol(colId, { lag }), addCol(col), hideCol(colId), value(rowId, colId), text(rowId, colId), cols() (data columns
       showing), shown() (every drawn column, marginal ones included), rows(),
       arrows(marginalId) -> { show({ lag }), hide(), set(i, tex), flash(i), value(i), text(i) } (i = step index: the gap between
       rows i and i + 1), drop(rowId, ax, { q, c, name, color }), dropAll(ax, { q, c, names, lag, color }), dropArrow(marginalId, i, ax)
       (the marginal value at the step's midpoint; a production table's first column is the workers), dropped(colId) -> { dots, names,
       dot(i), mobs }, cell(rowId, colId) -> { x, y, w, h } (stage px), mark(rowId, colId) (blue frame), strike(rowId, colId) -> Anim,
       rect(), region(pad), inset(), destroy(), mobs (marks and strikes included). DOM hooks: the frame has data-table="<id>", each
       row an invisible 2 px target data-row="<rowId>" (data-table too); pager keys are [data-page="-1"] and [data-page="1"] (44 px).
  MICRO.cursor(target (ax | panels), { id 'q', q, range, snap 0 | number | 'table', schedule (an S or a production P), guess false,
       color, marks [key | { fn, color }], readout [{ id, tex, value: key | (q) => number, color, fmt }] (default fmt 'cents' for mc avc
       atc afc, 'num' for tp mp, else 'money'), readoutPlace, compare [A, B] (each a schedule key or { tex, fn: (q) => number, color }),
       chip (q) => text (a gray-framed text chip, at most 32 characters, through the lesson's tint list; not with compare), gap [keyHigh,
       keyLow, { color, label }], chord { key, run }, trend key, keyStep (data units) })
    With a production schedule the keys 'tp' (totals panel) and 'mp' (per-unit panel) work in marks, readouts and chord; the handle's
    aria-valuetext reads "L = 4.5, MPL 11" and the chord's rise is output units ("+11").
    -> cur: q(), setQ(q) (instant, silent), toQ(q, { runTime }) (a sweep, no events), handle (CH10.handle on the per-unit panel's
    quantity axis), readout (CH10.readout or null), compareText(), chipText(), chordRise(), on('change' | 'release', ({ q })),
    releases [{ q, moved }], lock(), unlock(), locked, show(), hide(), region(pad), inset(), destroy(), mobs. The cursor is on stage as
    soon as it is made, like CH10.handle; show() fades in the readout and anything hidden. [data-compare] / [data-chip] is the chip.
    Guess mode (the W widget contract, so ctx.ask(cur) works): draft (undefined until the first release), setDraft(q), onChange,
    judge(truth, tol) -> 'right' | 'wrong', reveal(truth, { tol, label, markWrong false, runTime 1 }) -> Anim (a blue line at the
    truth, a green check beside the handle within tol, no cross unless markWrong; the yellow line stays), judged(), truthMobs.
  MICRO.priceLine(target (ax | panels | firmMarket), { id 'p', p, color pink, label 'P = MR = D', drag false, snap 0.5, range, guess,
       schedule, hidden false, keyStep }) -> pl: p(), setP(p), toP(p, { runTime }), handle (null when static), on('change' | 'release',
    ({ p })), releases, lock(), unlock(), optimum() (a data-point function (S.qAtPrice(p), p) for ax.dots / ax.point / ax.spot; above
    the curve it has no Q and the dot hides), optimumQ(), mark('breakEven' | 'shutDown', { label, runTime }) -> Anim, markValue(kind),
    guess mode as the cursor (dollars; the guessed line and its label are yellow, the truth blue; on a firmMarket both panels carry
    the line, the handle sits on the firm panel's dollar axis), show(), hide(), region(pad), destroy(), mobs. The handle sits on the
    dollar axis of the per-unit / firm panel; its aria-valuetext reads "P = $18, Q = 5" ("Q = n/a" above the curve).
  MICRO.profitRect(ax, { p: () => number, q: () => number, atc: (q) => number, label true, value true }) -> { show(), hide(), value()
       (signed (p − atc(q))·q), kind() -> 'profit' | 'loss' | 'break-even' | null (q = 0), mobs }  white only; live every frame.
  MICRO.band(ax, { q: () => number, low: (q) => number, high: (q) => number, color periwinkle, opacity 0.15, outline 1.5, label null,
       value null }) -> { show({ runTime 0.8 }), hide(), area() (= (high − low)·q), mobs, destroy() }  a rectangle from 0 to q between
       low(q) and high(q), redrawn every frame; label (KaTeX) centered, value (a function, or true for area()) under it, by MICRO.fmt.
  MICRO.firmMarket(scene, { market: axes opts, firm: axes opts (box (0,0)-(10,6)), layout 'auto', insets }) -> { market, firm, layout,
       show(), hide(), region(pad), slot(name), priceLine(opts), mobs, destroy() }  side: market at (−12.4,0)-(−2.4,6); stack: at
       (0,7.6)-(10,13.6), where the firm's dollar title is dropped (it would sit under the market's quantity title). Both share the
       dollar window.
```

Notes for lesson builders:

- The pure helpers (`costs`, `production`, `smooth`, `fmt` and the rest) also load in Node: `const MICRO = require('../src/micro.js')`, so a lesson's
  numbers can be checked in a plain `node --test`.
- Build a figure on a scene, frame it with `ctx.frame(region, { insets })` where `insets` is `table.inset()` or `cursor.inset()` (the HUD objects),
  then play the objects' `show()` Anims in order. Everything a `show()` returns can be `finish()`ed without playing, so an instant replay draws
  the same picture (dots dropped from a table, filled cells, the scrolled window, the highlighted row, curves, marks).
- Explore pattern: `await ctx.explore({ done: () => cur.releases.length >= 2 })`, store `cur.q()`; on a rebuild `cur.setQ(saved); cur.lock()`.
  Guess pattern: `const g = await ctx.ask(cur); await ctx.play(cur.reveal(truth, { tol: 0.5, label: ... }))`.
- Readout rows default to dollars and cents for MC, AVC, ATC and AFC (`$27.00`) and whole dollars where possible for the totals; pass `fmt` to change.
- A schedule's curves are smooth, but only the table rows and step midpoints are the course numbers; `S.at('mc', 3)` equals the marginal value
  exactly at a lowest point, between rows it is the smooth curve. Use `S.rows`, `S.steps` and `table.arrows(id).set(i, tex)` for the numbers in words.
- `firmMarket` in the stacked layout puts the market's quantity numbers and title just above the firm panel, so the firm's dollar title is
  dropped automatically in that layout (the market's stays). `panels` stacked hides the totals panel's quantity numbers because the two share one axis.
- Marginal columns are per unit: `table`'s `marginal` divides the change of its `of` column by the change of the first (quantity) column, so
  the wheat farm's uneven bushels (0, 19, 36 ...) read $200 / 19 = $10.53 and `dropArrow` plots that at the step's midpoint. Pass `perUnit: false`
  for the raw difference. Every drawn column counts toward the limit (5 on a laptop, 3 under 700 px), marginal ones too: with columns Q, TC, ATC and a
  marginal MC of TC, a phone shows Q, TC and MC; name the ones you want first with `narrowCols`. `T.shown()` lists what is drawn.
- Totals and marginals agree on screen: the drawn TC's slope equals the drawn MC at every table row and follows it closely between rows (the
  loosest is the step where MC falls to its lowest point, within about 6% of MC's top), and the drawn TP's slope tracks MP the same way; the chord over
  one step is exactly the step's MC or MP. MC is drawn to the last row (continued along its end slope past the last midpoint), so a cursor range up to the
  last row reads a number; `S.qAtPrice(p)` is NaN above that curve's top, and above it `pl.optimum()` has no Q and its dot hides.
- `S.qRising(p)` is `qAtPrice` without the shut-down clamp (the q on MC's rising branch; NaN below its lowest point), for a price below the lowest AVC.
- `S.at('avc' | 'atc', q)` is defined between 0 and the first table row (continued along the tangent) although the curve is drawn from the first row.
- `ax.hide()` hides everything the axes own, curves and marks included (like the other kits' `hide()`); hide the curves alone with `curve.hide()`.
- A window that starts above $0 should say so: `cBreak: true` draws the zigzag at the foot of the cost axis; `cTicks: []` / `qTicks: []` draw no numbers
  (and `qTicks: []` drops the corner 0). `ax.curve(fn, { live: true })` follows lesson state every frame; `curve.morphTo(src, { label })` renames as it morphs;
  `vline` / `hline` / `brace` take functions for their positions and labels; `MICRO.band` is a live area between two curves; the cursor's `compare` takes
  `{ tex, fn, color }` and `chip: (q) => text` makes a framed text chip; with a production schedule the cursor's marks, readouts and chord take `'tp'` and `'mp'`
  (output units, not dollars; the handle reads "L = 4.5, MPL 11"). A guessed price line (`priceLine({ guess: true })`) is yellow, and on a `firmMarket` spans both panels.
- Curve end labels (ATC and AVC near each other on a narrow screen) can touch; give one `labelAt` or `labelDir`.
- Tests: `lessons/shared/test/micro.test.mjs` (Node) and `lessons/shared/test/micro-ui.test.mjs` (Chromium, drives `test/fixture-micro`).
