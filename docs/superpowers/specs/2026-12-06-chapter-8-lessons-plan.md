# Chapter 8 lessons: plan (transformations)

Date: 2026-12-06. Status: plan for the build lanes. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner.

## 1. Scope

One lesson per lesson of the source's Chapter 8, in its order. The chapter moves figures instead of measuring them: a reflection through a line; what every distance-keeping move (an isometry) keeps; two reflections through parallel mirrors make a slide (translation); two through crossing mirrors make a turn (rotation); congruence redefined as "some isometry carries one figure onto the other"; figures that land on themselves (symmetry). The chapter's summary and review is skipped.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `08-1-reflections` | Reflections | 1 + 31 |
| `08-2-properties-of-isometries` | Properties of Isometries | 1 + 36 |
| `08-3-translations` | Translations | 1 + 28 |
| `08-4-rotations` | Rotations | 1 + 28 |
| `08-5-congruence-and-isometries` | Congruence and Isometries | 1 + 27 |
| `08-6-symmetry` | Symmetry | 1 + 27 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Pictures the text copy lost are rebuilt only from what the text says about them; where the text does not say enough (the second half of the lettering design in 08-2, the horse-and-rider puzzle drawings in 08-5) we draw only what it does say and leave the rest out (Decisions D9, D10). Numbers we chose or computed (all coordinates, the mirror angle of 60° in 08-4, the gap 6 in 08-3, the compass opening in 08-1) are listed with each lesson's *World* and in the Decisions. No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (`lessons/shared/quotes.json` already holds all six folder keys), the chapter review.

## 2. Rules every Chapter 8 lesson shares

### 2.1 Structure

- **Beat 1 is `Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints.
- Each lesson: the source's scene (**HOOK**); a guess before every reveal, the learner's yellow pick staying beside the blue truth; a name only after the thing is on screen and understood; one idea per caption; a reason after every rule; a **CONFESSION** only where the lesson takes back something it said, drew or skipped (08-1, 08-2, 08-5; none in 08-3, 08-4, 08-6); a **YOUR TURN** with a tempting wrong answer that gets its own caption; the hook resolved (**HOOK RESOLVED**); a **TAKEAWAY** beat stating on screen what to keep; a **TEASER**.
- Continuous flow: no title cards or section headings. A teaser previews the next lesson's scene; only its teach line names the next lesson. The last teaser (08-6) previews the first lesson of the next chapter (the plan to redraw the country as thirty-eight states; how big is each one?).
- Every beat carries `guide {learn, teach, ask, answer}` and a `screens` line for the guide. Ask/answer are drafted by the builder from the *Learn* line and the beat's point (as the Chapter 4 plan did); guess beats' answer is the right choice and its reason.
- Guess beats set after-reveal captions with `ctx.say(learn, teach)`; they are listed under *After*, one per choice where the reason differs.
- No held guesses in this chapter: every guess is revealed in its own beat.
- Files per lesson, as in Chapter 5: `lesson.config.json` (title = the lesson's name only), `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/`. Shared parts come from `lessons/shared/src/ch8.js` (§4).
- Notation (as Chapters 6 and 7): mirrors ℓ, ℓ₁, ℓ₂, ℓ₃ (Unicode subscripts in text, `\ell_1` in KaTeX); an image point is the letter with a prime, read "A prime" (as in the lesson on correspondence); A″ "A double prime"; ∠ABC the angle, ∡ABC its measure; segment $\overline{AB}$, a length AB; △ triangle; ≅ congruent; ⊥ perpendicular; ∥ parallel.

### 2.2 Colors

Fixed roles: background `#000000`; text, original figures, point names, equal-length ticks and right-angle squares `#FFFFFF`; muted `#888888` (construction arcs, tracings, dashed "?" outlines, idle lines); guess `#FFFF00`; truth `#58C4DD`; right `#83C167` / wrong `#FC6255` only on ✓ and ✗.

Chapter roles (one color per quantity; a role keeps its color across the six lessons):

| Color | Role | 08-1 | 08-2 | 08-3 | 08-4 | 08-5 | 08-6 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| lavender `#C08CE8` | the (first) mirror | ℓ | ℓ; ℓ₁ in *your turn* | ℓ₁ | ℓ₁ | ℓ₁ | every line of symmetry |
| periwinkle `#8C93F5` (captions say "violet") | the second mirror | ∡1 = ∡2 (no second mirror) | ℓ₂ in *your turn* | ℓ₂ | ℓ₂ | ℓ₂ | the kaleidoscope's second mirror |
| gold `#F0AC5F` | the first image | every image (P′, A′, the night view) | every image | the first image △DEF, odd barber images | △DEF, the first tortoise image | △DB′C′ | the mirrored half of a composite face; reflected copies |
| pink `#EE8FC6` | the second image and what a composite does | compass opening r | figure C in *your turn* | △GHI, the tracks, magnitude 2d, even barber images | △GHI, the turn arcs ∡APG = 2x | △DEC″ | the turned copy, turn arcs |
| teal `#5CD0B3` | measured equal quantities | distance to the mirror; AB = A′B′; AR = AM | length readouts | the gap d between the mirrors | the angle x between the mirrors | ℓ₃ (no teal distances in this lesson) | CA = CB |

Image dots are gold (or pink), but their names stay white (A′ is white in captions too). White double arcs mark ∡3 = ∡4 in 08-1. Tracing paper is a grey outline with a 0.08 white fill.

### 2.3 Names (one wording each, used everywhere)

New in this chapter (named when they first appear; the card wording is fixed):
- **Reflection Distance Theorem**: "Reflecting two points through a line keeps the distance between them." (08-1)
- **Isometry Betweenness Theorem**: "An isometry keeps collinear points collinear, and the point between stays between." (08-2)
- **Isometry Triangle Theorem**: "A triangle and its image under an isometry are congruent." (08-2)
- **Isometry Angle Theorem**: "An isometry keeps every angle's measure." (08-2)
- The construction is unnamed: "constructing the reflection of a point through a line" (08-1).
- Defined words: image, mirror (of the reflection), reflection of a point through a line, preserve ("keep"), transformation, one-to-one correspondence, isometry ("iso" equal, "metry" measure), composite, translation, magnitude (of a translation, of a rotation), rotation, center (of a rotation, of a symmetry), congruent figures, reflection symmetry, line of symmetry, bilateral symmetry, rotation symmetry.

Earlier names, reused with the same wording as their lessons: S.A.S. (S.A.S. Postulate), S.S.S. (S.S.S. Congruence Theorem), Equidistant Points Theorem (two points each as far from both ends of a segment determine its perpendicular bisector), Isosceles Triangle Theorem, Triangle Inequality Theorem, Betweenness of Points Theorem, Complement Theorem, Parallelogram Diagonals Property, perpendicular bisector, collinear, contradiction, correspondence. Captions connect to them by idea ("the lesson on equidistant points"), never by number.

Real names (the woodcut's artist, the lettering's designer, the mystery novel and its author, the puzzle's source, the photographs of a face) appear only in the teacher's guide background. On screen: "a famous woodcut", "a designer's lettering", "an old mystery novel", "an old puzzle", "a face".

### 2.4 The four habits (how this chapter applies them)

- **(a) Need → idea → do.** Every construction or proof trick is preceded by a *need* beat (what we want and why the obvious move fails) and an *idea* beat (often a guess) before the steps. At most 3 added beats per trick, at most 45 beats per lesson. The tricks: 08-1 the construction and the extra point D in the distance proof; 08-2 the contradiction proof, the angle proof's triangle, the straightedge-only construction; 08-3 splitting the slide into pieces; 08-4 splitting ∡APG at the mirrors; 08-5 the first mirror as a perpendicular bisector; 08-6 none.
- **(b) Color-linked words.** Each lesson declares `root.LESSON.tint` (listed per lesson) and calls `ctx.tint` where a beat needs a local rule. At most 3 tinted symbols per caption (counted in the drafts below). Never green or red. Point names stay white even when their dots are colored.
- **(c) Equations morph.** Each rewriting step is its own beat: `CH8.eqs(...).morph(id, tex, { extra, key })` runs `TransformMatchingTex` in place for about 1.2 s; at most about 3 symbols change per step; symbols that arrive from another line fly from it (`extra`). Each lesson lists its steps with where the symbols fly from.
- **(d) Live figures.** Every figure that the lesson claims works "for any position" gets a live drag: the dragged handle is a white dot, the image and readouts update every frame, and the explore unlocks after a small, counted task (two drags at most). Each lesson lists what is dragged and what updates.

### 2.5 Judging (as Chapters 1–5)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal: the right answer is framed or drawn blue, the pick stays yellow, a green ✓ marks a right pick. A red ✗ only on each **your turn** (`markWrong: true`).
- Point guesses (`CH8.pointGuess`) are judged by distance to the true point (tolerance per beat); the true point draws blue, a dashed grey segment joins pick and truth when they differ.
- Taps on figures (`W.choice`) are judged by the item tapped; hit regions never overlap.

### 2.6 Text budgets

- Learn captions (after-reveal captions included): at most 2 lines at 1093 px and 3 at 360 px, so **at most ~145 characters** (KaTeX counted as rendered). All drafts below were counted.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or names only. Readouts (lengths, measures, counters) show in both modes.
- Option texts at most 40 characters, sorter cards at most 70, sorter tags at most 22, card texts at most 120.
- Directions name the object and the action and describe a control by its look ("the white dot on the mirror", "the boxes below").

### 2.7 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (options, sorter, cards, equation stacks, lists) give insets; each beat frames its world figure with them (`ctx.frame(region, { insets })`).
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Cards and equation stacks sit beside the figure on a wide stage (`place: 'right'`) and below it on a narrow one (`place: 'bottom'`); the figure reframes with the inset.
- Wide scenes (the woodcut, the barber shop) are framed to the stage width on phones; their figures keep 2 px strokes.

### 2.8 Drawings and words

- All line art is new, stroke-only, white 2 px, drawn on with `Create`, staggered with `LaggedStart`. The woodcut, the lettering, the barber shop, the tortoises, the horses and riders and the face are redrawn from what the text says, never traced.
- A reflection is animated as a fold: each point travels toward the mirror and out the other side (`CH8.figure` image with `CH8.reflector`, `arrive({ how: 'move' })`), so the learner sees the figure flip over.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- No proofs beyond the source lesson's own: 08-1 proves the Reflection Distance Theorem by the congruent-triangle steps its own guided problems give (for one placement of the points, the others said to go the same way); 08-2 proves the Isometry Betweenness Theorem as its text does (one case, the other "the same way" in the confession) and the angle and triangle theorems by its own guided problems; 08-3 gives a two-line reason for "twice the gap" where the source asks the learner to measure and guess it (Decision D14); 08-4 proves "twice the mirror angle" by its own guided problems; 08-5 and 08-6 prove nothing.

## 3. The lessons

Beat format: **number. `id`** · kind · marker. *Screen*: what is on stage and how it animates. *Learn*: the subtitle (learning mode). *Teach*: the direction (teaching mode). Guess beats add *Interaction* (widget, ids, the right and the wrong walkthrough action for `check.config` `act`) and *After* (captions once the answer shows, one per choice). Explore beats add *Do* (what is dragged, what updates) and *Done* (the unlock rule). Widget names refer to §4 (`CH8.*`) and to the shared widgets (`W.options`, `W.sorter`, `W.choice`, `W.dragPoint`, `W.chevron`, `AN.arc`, `AN.fan`, `CH5.seg`, `CH5.compass`, `CH5.ticks`).

Kinds: scene, reveal, guess, explore, card, pause. Markers: HOOK, CONFESSION, YOUR TURN, HOOK RESOLVED, TAKEAWAY, TEASER.

---
### 3.1 `08-1-reflections` — "Reflections"

**From the source (our words).**
- Opening scene: a famous woodcut in which interlocking birds fly over two views of one countryside, a river and a village with a church steeple and a windmill; the two views are mirror images, with day and night swapped. Each point of the left view has an image point in the right view: steeple C and C′, windmill W and W′.
- A mirror standing on the middle line ℓ, facing left, would show C and W where C′ and W′ are; C′ and W′ are the images of C and W reflected through ℓ, and ℓ is the mirror of the reflection. ℓ is the perpendicular bisector of each segment CC′, WW′. As a point moves toward the line, so does its image; on the line they merge.
- Definition: the reflection of P through ℓ is P itself if P is on ℓ, otherwise the point P′ for which ℓ is the perpendicular bisector of PP′. Find it with a mirror, by folding, or by construction.
- Construction: an arc about P cuts ℓ at A and B; arcs of the same radius about A and B meet at C, the reflection of P. Why: PA = PB = AC = BC, so A and B are each equidistant from P and C, and two such points determine the perpendicular bisector of PC.
- The theorem that reflecting a pair of points through a line keeps their distance (AB = A′B′), proved by the lesson's own guided problems: draw AA′, BB′ (C, D where they cross ℓ), AD and A′D; △ACD ≅ △A′CD, so AD = A′D and ∡1 = ∡2; ∡3 and ∡4 are their complements, so ∡3 = ∡4; △ABD ≅ △A′B′D, so AB = A′B′. A footnote says the figure shows only one placement of the points.
- Problems used: M is the reflection of R through ℓ and A is on ℓ: prove △RAM isosceles. The mystery-novel clock seen in a mirror reading 12:20.
- Not used: the figures for "which point is the reflection of H, E, R" and the tracing problems (figures lost); the parallel-mirror and three-line constructions (they preview later lessons; in the guide); the parallelogram proof COLT (guide follow-up).

**Arc.** Hook: the woodcut's windmill and its twin (resolved in `resolve`: the mirror bisects every segment CC′, WW′ at right angles, and the distance CW equals C′W′). Confession: `confess` (dragging tried many placements, not every one; the proof follows). Your turn: `clock` (tempting 12:40). Takeaway: `takeaway`. Teaser: a word in block letters and its mirror image.

**Colors and tint.** ℓ lavender; the night view, every image dot and the folded copy gold (names white); distances from a point to ℓ teal; AB and A′B′ teal once shown equal, AR = AM teal; compass opening r pink; ∡1 = ∡2 periwinkle arcs; ∡3 = ∡4 white double arcs; construction arcs grey.
`tint: [['ℓ', LAV, 'text'], ['\\ell', LAV, 'tex'], ['r', PINK], ['∡1', PERI, 'text'], ['∡2', PERI, 'text'], ['\\measuredangle 1', PERI, 'tex'], ['\\measuredangle 2', PERI, 'tex']]`. Lengths AB, A′B′, AR, AM are tinted teal locally with `ctx.tint` only in `two-points`…`theorem` and `ram`…`ram-slide`.

**World.**
- Woodcut `[-11, -1, 11, 8]`: ℓ is x = 0 (lavender, drawn from y = −0.6 to 7.6). Left (day) view: horizon y = 2.6; a river (two curves) from (−10.4, −0.6) winding to (−0.4, 2.6); fields (four quadrilaterals); the village around (−3.4, 2.6) with the church steeple tip C (−3.4, 4.2); the windmill W (hub at (−7.2, 3.4), four sails 0.9 long); a band of 6 bird outlines across y 5.6…7.4. Right (night) view: a dark panel (fill `#14161C`) over x 0…11 with only its horizon line; after the reveal, the folded copy of the left view (gold). C′ (3.4, 4.2), W′ (7.2, 3.4). The slid copy (wrong) would put the windmill at (3.8, 3.4).
- Mirror plane `[-7, -3.6, 7, 3.6]`: ℓ x = 0; P starts at (−4, 0.6).
- Construction `[-6.5, -3.4, 6.5, 4.6]`: P (−3, 0.6); r = 3.6 (pink); A (0, 2.59), B (0, −1.39); C (3, 0.6).
- Two points `[-7, -3.6, 7, 3.6]`: A (−4, 2.2), B (−1.6, −1.2), A′ (4, 2.2), B′ (1.6, −1.2); C (0, 2.2) where AA′ crosses ℓ; D (0, −1.2) where BB′ crosses ℓ. ∡1 = ∡ADC, ∡2 = ∡A′DC, ∡3 = ∡ADB, ∡4 = ∡A′DB′.
- Isosceles `[-6, -3, 6, 5]`: R (−3, 1), M (3, 1), A (0, 3.5) on ℓ; A slides on ℓ for y in [−2.5, 4].
- Clock `[-6.5, -3.4, 6.5, 3.4]`: mirror clock centered (−3, 0), radius 2.6 (hour hand just right of 12 at 10°, minute hand at 4); vertical mirror x = 0; real clock centered (3, 0).

**Beats.**

**2. `woodcut`** · scene · HOOK
- Screen: the birds draw on across the top (`LaggedStart`), the day view draws on at the left (river, fields, village, windmill), the night panel fades in at the right with only its horizon; ℓ draws from the middle outward.
- Learn: "A famous woodcut: birds fly over two views of one countryside. Day on the left, night on the right, and each view is the other's mirror image."
- Teach: "A woodcut: two views of one countryside."

**3. `windmill`** · guess
- Screen: the day windmill W pulses; the night panel stays dark; a yellow crosshair cursor appears over it.
- Learn: "The windmill stands in the day view. Its twin is hidden in the dark. Tap where you think the windmill stands in the night view."
- Teach: "Tap where the windmill's twin stands."
- Interaction: `CH8.pointGuess` id `windmill`, bounds `[0.3, 0, 10.8, 7.5]`, truth (7.2, 3.4), tol 0.9. Right `tapWorld([7.2, 3.4])`. Wrong `tapWorld([3.8, 3.4])` (the slid spot).
- After: a gold copy of the day view folds over ℓ into the night panel (1.4 s); W′ draws blue; ✓ beside a right pick; a dashed grey segment from a wrong pick to W′.
  - right: "Yes. The twin stands as far behind the middle line as the windmill stands in front of it, at the same height."
  - pick within 1.5 of (3.8, 3.4): "That is where it lands if you slide the view across. But the view is flipped: what is far from the middle line stays far from it."
  - pick more than 1 above or below y = 3.4: "Close in direction, but a mirror keeps heights: the twin is level with the windmill, as far from the middle line on the other side."
  - other: "The view flips over the middle line: the twin is level with the windmill and just as far from the line, on the other side."
  - Teach after: "The night view is the day view, flipped."

**4. `pairs`** · reveal
- Screen: C and W get white names; C′ and W′ write beside the gold dots; the four dots pulse in pairs.
- Learn: "Every point of the day view has a partner in the night view: the steeple C goes with C′, read “C prime,” and the windmill W with W′."
- Teach: "C goes with C′, W with W′."

**5. `image`** · reveal
- Screen: a small mirror (a grey rectangle seen edge-on) stands on ℓ facing left; dashed sight lines from C and W bounce to C′ and W′; the mirror fades and ℓ flashes.
- Learn: "Stand a mirror on line ℓ facing left, and you see C and W where C′ and W′ are. C′ is the image of C, and ℓ is the mirror of the reflection."
- Teach: "C′ is the image of C; ℓ is the mirror."

**6. `segments`** · guess
- Screen: grey dashed segments CC′ and WW′ draw on across ℓ.
- Learn: "Draw a segment from each point to its image. How does the mirror ℓ meet these segments? Pick one below."
- Teach: "Pick how ℓ meets CC′ and WW′."
- Interaction: `W.options` ids `half` "It cuts each one in half", `square` "It crosses each at a right angle", `both` "Both: in half, at a right angle". Right `clickSel('[data-opt="both"]')`. Wrong `clickSel('[data-opt="half"]')`.
- After: each half of CC′ and WW′ gets matching white ticks, right-angle squares draw where they cross ℓ; `both` framed blue.
  - right: "Both. Each segment is cut into equal halves, and it meets ℓ square. The mirror does the same to every point and its image."
  - half: "It does cut each in half, as the ticks show. It also meets each segment square: look at the right-angle marks."
  - square: "Square, yes, and also through the middle: the two halves of each segment carry matching ticks."
  - Teach after: "ℓ halves CC′ and WW′ at right angles."

**7. `perp-bisector`** · reveal
- Screen: the ticks and squares pulse; the words "perpendicular bisector" write beside ℓ.
- Learn: "A line that cuts a segment in half at a right angle is its perpendicular bisector, as in the lesson on equidistant points. So ℓ is one for both."
- Teach: "ℓ is the perpendicular bisector of each."

**8. `toward`** · explore
- Screen: the woodcut fades; the mirror plane: ℓ, the white dot P, its gold image P′, teal distance bars from P and P′ to ℓ with live lengths.
- Learn: "Drag the white dot P toward the mirror ℓ. Watch its image P′ and the two distances to the mirror."
- Teach: "Drag P onto the mirror ℓ."
- Do: `W.dragPoint` P, bounds `[-6, -3, 0, 3]`; P′ = `CH8.reflect(P, ℓ)` live; both teal readouts equal; P snaps onto ℓ within 0.2.
- Done: P touches ℓ (x ≥ −0.2).

**9. `merge`** · reveal
- Screen: P and P′ sit on one spot on ℓ; the two dots pulse as one; the distance readouts read 0.
- Learn: "As P moves toward the mirror, so does P′, always just as far. On the mirror they merge: a point on ℓ is its own image."
- Teach: "A point on ℓ is its own image."

**10. `definition`** · card
- Screen: `CH8.card` title "Reflection of a point P through a line ℓ", text "On ℓ, P is its own image. Off ℓ, its image is the point P′ that makes ℓ the perpendicular bisector of PP′." The figure beside it shows both cases.
- Learn: "So the reflection of P through ℓ is P itself when P is on ℓ, and otherwise the point P′ that makes ℓ the perpendicular bisector of PP′."
- Teach: "The reflection of a point through a line."

**11. `fold`** · reveal
- Screen: the plane's left half folds over ℓ (`arrive({ how: 'move' })` with a reflector), P lands on P′, then unfolds.
- Learn: "By hand, stand a small mirror on ℓ, or fold the paper along ℓ: P lands right on its image, P′."
- Teach: "Find P′ with a mirror or a fold."

**12. `need`** · pause
- Screen: construction world: ℓ and P only; a grey compass and straightedge icon appear and P′'s spot shows a grey "?".
- Learn: "Can we find P′ with only a compass and a straightedge? We need a point C that makes ℓ the perpendicular bisector of PC."
- Teach: "Goal: find P′ with compass and straightedge."

**13. `idea`** · guess
- Screen: as before.
- Learn: "Which of these would make ℓ the perpendicular bisector of PC? Pick one below."
- Teach: "Pick what forces ℓ to bisect PC at right angles."
- Interaction: `W.options` ids `two` "Two points of ℓ each as far from C as P", `one` "One point of ℓ as far from C as from P", `same` "C as far from ℓ as P is". Right `clickSel('[data-opt="two"]')`. Wrong `clickSel('[data-opt="one"]')`.
- After: `two` framed blue.
  - right: "Yes. By the Equidistant Points Theorem, two points each as far from P as from C fix the perpendicular bisector of PC."
  - one: "One point is not enough: many lines pass through one point. The Equidistant Points Theorem needs two such points."
  - same: "Every point of a whole line parallel to ℓ is that far from ℓ. We need two points of ℓ as far from C as from P."
  - Teach after: "Two points of ℓ, each as far from C as P."

**14. `arc-1`** · reveal
- Screen: `CH5.compass` at P opens to r (pink) and sweeps a grey arc that cuts ℓ at A and B; A and B write.
- Learn: "Open the compass to a radius r, put its point on P, and draw an arc that cuts ℓ twice, at A and B. So PA = r and PB = r."
- Teach: "Arc about P cuts ℓ at A and B."

**15. `arcs-2`** · reveal
- Screen: the compass, still at r, moves to A and sweeps an arc on the far side; then to B; the arcs meet at C (white dot, gold ring).
- Learn: "Keep the same radius r. Draw an arc about A and an arc about B on the other side of ℓ. They cross at a point C."
- Teach: "Arcs of radius r about A and B meet at C."

**16. `why-c`** · reveal
- Screen: `CH8.eqs` beside the figure: "PA = r", "AC = r" (each flashes its segment pink), then the morph to "PA = AC" (see habit c); then "PB = BC" writes; ℓ flashes and C becomes P′.
- Learn: "PA and AC are both r, so PA = AC; likewise PB = BC. By the Equidistant Points Theorem, ℓ bisects PC at right angles: C is P′."
- Teach: "PA = AC and PB = BC, so C is P′."

**17. `steps`** · card
- Screen: `CH8.card` title "Constructing the reflection of a point through a line", text "1. Arc about P meets ℓ at A and B. 2. Same radius: arcs about A and B. 3. They meet at P′." The construction replays in fast forward.
- Learn: "Three arcs of one radius: one about P, then one about each point where it cut ℓ. Where the last two cross is P′."
- Teach: "The construction, step by step."

**18. `two-points`** · guess
- Screen: two-point world: ℓ, A and B white, their gold images A′ and B′ fold in; segments AB and A′B′ draw.
- Learn: "Now reflect two points, A and B. How does the distance A′B′ between the images compare with AB? Pick one below."
- Teach: "Pick: A′B′ compared with AB."
- Interaction: `W.options` ids `longer` "A′B′ is longer", `equal` "They are equal", `shorter` "A′B′ is shorter", `depends` "It depends where A and B are". Right `clickSel('[data-opt="equal"]')`. Wrong `clickSel('[data-opt="depends"]')`.
- After: teal length labels on AB and A′B′ (`CH5.seg` 'length'), both 4.18; `equal` framed blue.
  - right: "Equal, here at least. The mirror flips the pair over, and flipping does not stretch anything. Try other places next."
  - depends: "Reasonable to wonder. Here they come out equal. Next you can drag A and B anywhere and see whether that ever changes."
  - longer / shorter: "Look at the readouts: the same length. A flip moves the pair without stretching it."
  - Teach after: "Here AB = A′B′."

**19. `drag-two`** · explore
- Screen: A and B become white drag dots; A′, B′ follow live; the two teal length labels update every frame.
- Learn: "Drag A and B anywhere, even across the mirror. Do the two teal lengths ever differ?"
- Teach: "Drag A and B; compare the teal lengths."
- Do: `W.dragPoint` A and B, bounds `[-6, -3, 6, 3.4]`; images by `CH8.reflect`; `CH5.seg` 'length' labels on AB and A′B′ (teal).
- Done: both dots dragged (counter "dragged 0/2").

**20. `theorem`** · card
- Screen: `CH8.card` title "Reflection Distance Theorem", text "Reflecting two points through a line keeps the distance between them: AB = A′B′."
- Learn: "Reflecting two points through a line keeps the distance between them. To preserve something is to keep it: reflection preserves distance."
- Teach: "Reflection Distance Theorem."

**21. `confess`** · pause · CONFESSION
- Screen: the card dims; the figure snaps back to the default two points; a grey "every case?" writes beside the drag dots.
- Learn: "I have to confess: dragging tried many places for A and B, not every one. To be sure for all of them, we need a proof."
- Teach: "Dragging is not a proof; prove it."

**22. `trick-idea`** · reveal
- Screen: grey segments AA′ and BB′ draw; C and D write where they cross ℓ; AD and A′D draw white.
- Learn: "Idea: mark C and D where AA′ and BB′ cross ℓ. D is on the mirror, so it is its own image. Draw AD and A′D to make triangles."
- Teach: "Mark C and D; draw AD and A′D."

**23. `sas-1`** · reveal
- Screen: △ACD and △A′CD fill faintly in turn; AC and A′C get single ticks, the right angles at C get squares, CD flashes as shared; AD and A′D get double ticks; ∡1 and ∡2 draw periwinkle.
- Learn: "ℓ halves AA′ at right angles, and CD is shared, so △ACD ≅ △A′CD by S.A.S. So AD = A′D and ∡1 = ∡2."
- Teach: "△ACD ≅ △A′CD by S.A.S."

**24. `complements`** · reveal
- Screen: ∡3 and ∡4 draw as white double arcs; the right angle at D (between ℓ and BD, and between ℓ and B′D) shows its square; `CH8.eqs` "∡4 = 90° − ∡2" morphs to "∡4 = 90° − ∡1" (habit c), then "∡3 = 90° − ∡1" writes.
- Learn: "∡3 and ∡1 fill a right angle, and so do ∡4 and ∡2. Equal angles have equal complements, the Complement Theorem: ∡3 = ∡4."
- Teach: "∡3 = ∡4 by the Complement Theorem."

**25. `sas-2`** · reveal
- Screen: △ABD and △A′B′D fill faintly; AD = A′D (double ticks), ∡3 = ∡4, BD = B′D (ℓ halves BB′) flash in turn; AB and A′B′ turn teal.
- Learn: "Now △ABD ≅ △A′B′D by S.A.S.: AD = A′D, ∡3 = ∡4, BD = B′D. So AB = A′B′. Other placements of A and B go the same way."
- Teach: "△ABD ≅ △A′B′D, so AB = A′B′."

**26. `ram`** · guess
- Screen: isosceles world: ℓ, R, its image M (gold dot), and A on ℓ; △RAM draws.
- Learn: "M is the reflection of R through ℓ, and A is any point on ℓ. Must triangle RAM be isosceles? Pick one below."
- Teach: "Pick: must △RAM be isosceles?"
- Interaction: `W.options` ids `always` "Yes, always", `level` "Only if A is level with R", `depends` "It depends where A is on ℓ". Right `clickSel('[data-opt="always"]')`. Wrong `clickSel('[data-opt="depends"]')`.
- After: AR and AM turn teal with equal length labels; `always` framed blue.
  - right: "Yes. A is on the mirror, so it is its own image. Reflecting A and R gives A and M, and the theorem says AR = AM."
  - depends: "Wherever A sits on ℓ, it is its own image, and R's image is M. By the Reflection Distance Theorem, AR = AM every time."
  - level: "Level or not, A is its own image and M is R's, so the Reflection Distance Theorem gives AR = AM."
  - Teach after: "AR = AM by the Reflection Distance Theorem."

**27. `ram-slide`** · explore
- Screen: A becomes a white drag dot on ℓ; AR and AM show live teal lengths.
- Learn: "Slide A up and down the mirror. The triangle changes shape, but AR and AM stay equal."
- Teach: "Slide A along ℓ; watch AR and AM."
- Do: `W.dragPoint` A, bounds `[0, -2.5, 0, 4]` (on ℓ); `CH5.seg` 'length' on AR and AM.
- Done: A moved at least 2 units in total.

**28. `clock`** · guess · YOUR TURN
- Screen: clock world: a clock face (12 ticks, no numerals but 12, 3, 6, 9) at the left, seen in a mirror; it reads 12:20 (hour hand just past 12, minute hand at 4). The real clock at the right is a grey outline with "?".
- Learn: "In an old mystery novel, someone glimpses a clock in a mirror without knowing it. It seems to read 12:20. What time is it really?"
- Teach: "Your turn: pick the real time."
- Interaction: `W.options` ids `t1240` "12:40", `t1140` "11:40", `t1120` "11:20", `markWrong: true`. Right `clickSel('[data-opt="t1140"]')`. Wrong `clickSel('[data-opt="t1240"]')`.
- After: the mirror clock folds over the vertical mirror into the real clock (gold hands land at 8 and just before 12); `t1140` framed blue; ✓ or ✗.
  - right: "Yes, 11:40. The mirror swaps left and right: the minute hand at 4 is really at 8, and the hour hand is just before 12."
  - t1240: "Tempting: 20 minutes past looks like 40 minutes to. But the hour hand flips too: it sits just before 12, so it is 11:40."
  - t1120: "The hour is right, but the minute hand flips too: 4 on the mirror is 8 on the clock, which means 40 minutes."
  - Teach after: "The real time is 11:40."

**29. `clock-why`** · reveal
- Screen: gold dashed segments join each hand tip to its image across the mirror; the 4 and 8 ticks, and the 1 and 11 ticks, pulse in pairs.
- Learn: "Each hand tip and its image sit level and equally far from the mirror. So 4 swaps with 8, and a little past 12 swaps with a little before it."
- Teach: "Left and right swap: 4 ↔ 8."

**30. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the woodcut with both views (night view gold); CC′ and WW′ draw with ticks and right-angle squares at ℓ; segments CW and C′W′ draw teal with equal lengths.
- Learn: "The woodcut's two views: ℓ is the perpendicular bisector of CC′ and of WW′, and the steeple-to-windmill distance is the same in both views."
- Teach: "ℓ bisects CC′ and WW′; CW = C′W′."

**31. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list` with three items, staggered: "The image P′ of P through ℓ: ℓ is the perpendicular bisector of PP′. A point on ℓ is its own image." / "Construct P′ with three arcs of one radius." / "Reflection Distance Theorem: AB = A′B′."
- Learn: "Keep these: what an image is, how to construct one, and the Reflection Distance Theorem: a reflection keeps every distance."
- Teach: "Takeaway: image, construction, distance kept."

**32. `teaser`** · scene · TEASER
- Screen: the list fades; the word PROBLEM in block letters writes at the lower right, a slanted line draws, and a gold mirror copy starts to fold over it, then pauses half-way.
- Learn: "Next: a word in block letters and its mirror image. Some things about the word change in the mirror. Which ones does it keep?"
- Teach: "Next: Properties of Isometries."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `windmill` | guess | `CH8.pointGuess` | `tapWorld([7.2, 3.4])` | `tapWorld([3.8, 3.4])` |
| `segments` | guess | `W.options` | `clickSel('[data-opt="both"]')` | `clickSel('[data-opt="half"]')` |
| `toward` | explore | `W.dragPoint` | `drag` P from (−4, 0.6) to (0, 0.6) | — |
| `idea` | guess | `W.options` | `clickSel('[data-opt="two"]')` | `clickSel('[data-opt="one"]')` |
| `two-points` | guess | `W.options` | `clickSel('[data-opt="equal"]')` | `clickSel('[data-opt="depends"]')` |
| `drag-two` | explore | `W.dragPoint` ×2 | `drag` A to (−2, 3), B to (3, −2) | — |
| `ram` | guess | `W.options` | `clickSel('[data-opt="always"]')` | `clickSel('[data-opt="depends"]')` |
| `ram-slide` | explore | `W.dragPoint` | `drag` A from (0, 3.5) to (0, −1) | — |
| `clock` | guess (your turn) | `W.options` | `clickSel('[data-opt="t1140"]')` | `clickSel('[data-opt="t1240"]')` |

**Habits.**
- (a) Construction: `need` (12), `idea` (13, guess), then do `arc-1`, `arcs-2`, `why-c`. Distance proof: `confess` (21) is the need, `trick-idea` (22) the idea, then do `sas-1`, `complements`, `sas-2`. Two added beats each.
- (b) Tint list above; drafted captions use at most 3 tinted symbols (`sas-1` has none tinted; `complements` tints ∡1, ∡2 only where written).
- (c) Steps: `why-c`: "PA = r" and "AC = r" → "PA = AC" (r leaves, AC flies in from the line "AC = r", `extra: ['ac']`). `complements`: "∡4 = 90° − ∡2" → "∡4 = 90° − ∡1" (∡1 flies from the line "∡1 = ∡2", `extra: ['eq12']`). One step per beat, 1.2 s each.
- (d) Live: `toward` (P dragged; P′ and both distances update), `drag-two` (A, B dragged; A′, B′ and both lengths update), `ram-slide` (A dragged along ℓ; AR and AM update).

**Teacher's guide.**
- Concepts and how they are covered: image and mirror (woodcut, `pairs`, `image`); the mirror is the perpendicular bisector of each point-to-image segment (`segments` guess, `perp-bisector`); points on the mirror are their own images (`toward`, `merge`); the definition with its two cases (`definition`); finding images by mirror, fold and construction (`fold`, `need`…`steps`); the Reflection Distance Theorem by guess, drag and proof (`two-points`…`sas-2`); using it (`ram`, `ram-slide`); mirror reasoning in everyday life (`clock`).
- Examples: the woodcut's steeple and windmill; P and its image; the three-arc construction with r = 3.6; the two-point proof figure; triangle RAM; the mirrored clock reading 12:20.
- Where students go wrong: placing an image by sliding instead of flipping (the windmill guess catches this); thinking the mirror only halves the segment, forgetting the right angle; thinking one equidistant point fixes the mirror; reading a mirrored clock by flipping only the minutes (12:40) or only the hours (11:20); believing a few drags prove the theorem.
- Background: the woodcut is "Day and Night" (1938) by M. C. Escher. The mystery is A. E. W. Mason's "The House of the Arrow" (1924). A plastic tinted mirror sold for classrooms lets students see and trace an image at once. The proof shown covers one placement of A and B (both on one side, neither on ℓ); the others (one point on ℓ, points on opposite sides, AB perpendicular to ℓ) go by similar triangle arguments. Follow-ups: construct the line through which A reflects onto B (the perpendicular bisector of AB); prove that reflecting through a line maps a segment's midpoint to the image segment's midpoint.

---
### 3.2 `08-2-properties-of-isometries` — "Properties of Isometries"

**From the source (our words).**
- Opening scene: a designer's lettering in which the words PROBLEM and SOLUTION, at the lower right, are reflected through a slanted line ℓ to the upper left. The reflection of PROBLEM is ordinary mirror writing; the letters of SOLUTION are designed so that their reflection is remarkable.
- Definitions: a transformation is a one-to-one correspondence between two sets of points (for a reflection, fold along ℓ and partners touch); an isometry is a transformation that preserves distance. Reflections are isometries (previous lesson).
- Theorem: an isometry preserves collinearity and betweenness. Proof by contradiction: if A′, B′, C′ were not collinear, the Triangle Inequality Theorem gives A′B′ + B′C′ > A′C′ (1); the Betweenness of Points Theorem gives AB + BC = AC (2); the isometry gives AB = A′B′, BC = B′C′, AC = A′C′ (3); substituting, A′B′ + B′C′ = A′C′ (4), contradicting (1). If B′-A′-C′, then A′B′ + A′C′ = B′C′ (5); substituting (4) gives A′B′ + (A′B′ + B′C′) = B′C′, so 2A′B′ = 0 and A′B′ = 0, a contradiction; the case B′-C′-A′ "the same way".
- Theorems: an isometry preserves angle measure; a triangle and its image under an isometry are congruent. Guided proofs: for the angle, choose B and C on the sides of ∠A with AB = AC, take their images on the sides of ∠A′, draw BC and B′C′, three pairs of equal sides, congruent triangles, equal angles; for the triangle, three pairs of equal sides and S.S.S.
- Problems used: square CHUM and its image, trapezoid C′H′U′M′ (a transformation that is no isometry); △PAL and its image; figure A reflected through ℓ₁ to figure B, then B through ℓ₂ to figure C (is C a reflection image of A? an image under some isometry?); the straightedge-only construction of A′ when B and B′ are given (hint: reflections preserve collinearity).
- Not used: the SOLUTION half of the lettering (its design is not described in the text; Decision D9); the figures RMDA/COEA (lost); the sketching problems; the vertical-angle and M-O-G proofs (guide follow-ups).

**Arc.** Hook: what the mirror keeps and what it changes in the lettering (resolved in `resolve`: lengths, straightness and angles are kept by every isometry; only the facing flips). Confession: `confess` (the proof skipped the case with C′ in the middle). Your turn: `your-turn` (tempting "No: C is not a reflection of A"). Takeaway: `takeaway`. Teaser: the barber shop's facing mirrors.

**Colors and tint.** ℓ lavender; images gold; teal length readouts in `line-drag`; in *your turn* ℓ₁ lavender, ℓ₂ violet, figure B gold, figure C pink; proof lines white (no tint: the symbols are all lengths of one kind). Corresponding corner marks white.
`tint: [['ℓ', LAV, 'text'], ['\\ell', LAV, 'tex'], ['ℓ₁', LAV, 'text'], ['ℓ₂', PERI, 'text']]`.

**World.**
- Lettering `[-5, -4.2, 7.5, 7]`: ℓ through (0, 0) at 20° (from (−4.6, −1.67) to (7.2, 2.62)). PROBLEM in block letters (each letter a closed stroke outline 0.8 wide, 1.2 tall, 0.3 apart), lower-left corner (−1.5, −3.4), so the word spans x −1.5…5.9, y −3.4…−2.2. Its image (gold) spans about x −3.3…3.1, y 0.7…6.4. The letter P's corners get small white dots for `pairs`.
- Square `[-6, -2.6, 6.5, 2.6]`: C (−4.5, 1.5), H (−1.5, 1.5), U (−1.5, −1.5), M (−4.5, −1.5); trapezoid C′ (2.5, 1.5), H′ (4.5, 1.5), U′ (5.5, −1.5), M′ (1.5, −1.5). CH = 3, C′H′ = 2; ∡C′ ≈ 108.4°.
- Line `[-6, -5, 7, 5]`: A (−4, −2), C (0, −2), B starts (−2.6, −2) and slides for x in [−3.6, −0.4]; mirror through handles H1 (2.5, −4) (bounds `[-1, -4.5, 4, -3]`) and H2 (0.5, 3.2) (bounds `[-1, 2.5, 4, 4]`).
- Proof stack: `CH8.eqs` beside a small figure of A′, B′, C′ (not on a line, then on one).
- Triangle `[-6, -2.4, 6, 4]`: ℓ x = 0; P (−4, 1.6), A (−1.4, 2.6), L (−2.4, −0.8); images (4, 1.6), (1.4, 2.6), (2.4, −0.8).
- Angle `[-6, -3, 6, 3]`: ℓ x = 0; vertex A (−4.6, 0), sides through (−0.6, 1.6) and (−0.8, −1.4); B and C on the sides at distance 2.8 from A.
- Straightedge `[-6, -3, 6, 3]`: ℓ x = 0; A (−4, 1.4), B (−1.6, −0.6), B′ (1.6, −0.6); line AB meets ℓ at X (0, −1.93); line AB′ meets ℓ at Y (0, −0.03); A′ (4, 1.4).
- Your turn `[-6, -4, 6, 4]`: ℓ₁ x = 0, ℓ₂ y = 0; figure A a block letter P with stem (−3.5, 0.8)–(−3.5, 3.2) and bowl to (−2.3, 2.7); B = its reflection through ℓ₁ (top right); C = B's reflection through ℓ₂ (bottom right).

**Beats.**

**2. `lettering`** · scene · HOOK
- Screen: ℓ draws on; PROBLEM writes letter by letter at the lower right; a gold copy folds over ℓ into mirror writing at the upper left.
- Learn: "A designer's lettering: the word PROBLEM, and its reflection through a slanted line ℓ. The mirror writing looks strange, yet much stays the same."
- Teach: "A word and its reflection through ℓ."

**3. `kept-changed`** · guess
- Screen: the word and its image stay; a sorter with two boxes, "Kept" and "Changed", and five cards below.
- Learn: "Compare the word with its image. Sort the cards: what did the reflection keep, and what did it change?"
- Teach: "Sort each card into Kept or Changed."
- Interaction: `W.sorter` bins `kept` "Kept", `changed` "Changed"; cards `len` "The length of each stroke", `straight` "Each stroke stays straight", `angle` "The angle at each corner", `reads` "Which way the word reads", `place` "Where the word sits". Right: `len`, `straight`, `angle` → `kept`; `reads`, `place` → `changed` (`dragSel('[data-card="len"]', '[data-bin="kept"]')` and so on). Wrong: `len` → `changed`, the rest right.
- After: cards in the right box framed blue; a stroke of P and its image get matching teal length labels; a corner of P and its image get matching arcs.
  - right: "Right. Every stroke keeps its length and stays straight, and every corner keeps its angle. Only the place and the facing change."
  - any kept card in Changed: "Look again: each stroke and its image carry the same length, and each corner the same angle. Those were kept."
  - `reads` or `place` in Kept: "The image reads backward and sits somewhere else: the reflection changed those."
  - Teach after: "Lengths, straightness, angles kept."

**4. `pairs`** · reveal
- Screen: the corners of the first P get white dots; dashed grey segments join each to its partner in the image, one after another.
- Learn: "Each point of the word has exactly one partner in the image, and each point of the image has exactly one partner in the word."
- Teach: "Each point has exactly one partner."

**5. `transformation`** · card
- Screen: `CH8.card` title "Transformation", text "A pairing of two sets of points in which every point of each set has exactly one partner: a one-to-one correspondence."
- Learn: "Pairing points like this is a transformation: a one-to-one correspondence between two sets of points. One-to-one means exactly one partner each."
- Teach: "Transformation: a one-to-one correspondence."

**6. `square`** · reveal
- Screen: square world: square CHUM draws; then it morphs (1.5 s) into the trapezoid C′H′U′M′ (gold), each corner leaving a dashed grey trail to its partner.
- Learn: "Here is another way to pair points: the square CHUM is pulled into the trapezoid C′H′U′M′, and each corner goes to its partner."
- Teach: "Square CHUM becomes trapezoid C′H′U′M′."

**7. `stretch`** · guess
- Screen: as before, the two shapes side by side.
- Learn: "Is pulling the square into the trapezoid a transformation? Pick one below."
- Teach: "Pick: is this a transformation?"
- Interaction: `W.options` ids `yes` "Yes: each point has one partner", `no` "No: the shape changed". Right `clickSel('[data-opt="yes"]')`. Wrong `clickSel('[data-opt="no"]')`.
- After: a few edge points of the square and their partners flash in pairs; `yes` framed blue.
  - right: "Yes. Every point of the square has exactly one partner in the trapezoid and back. A transformation may change the shape."
  - no: "The shape did change, but that is allowed. All a transformation needs is exactly one partner for every point, both ways."
  - Teach after: "Yes: it is a transformation."

**8. `isometry`** · card
- Screen: CH and C′H′ get teal and pink length labels (3 and 2); `CH8.card` title "Isometry", text "A transformation that keeps every distance: any two points are exactly as far apart as their images."
- Learn: "A transformation that keeps every distance is an isometry: “iso” means equal, “metry” measure. This one is not one: CH is 3, C′H′ is 2."
- Teach: "Isometry: a transformation that keeps distance."

**9. `reflection-iso`** · reveal
- Screen: back to the lettering; one stroke and its image get equal teal labels; the theorem name from the last lesson writes small under ℓ.
- Learn: "A reflection keeps every distance, by the Reflection Distance Theorem. So every reflection is an isometry."
- Teach: "Every reflection is an isometry."

**10. `line-guess`** · guess
- Screen: line world: A, B, C white on a line, B between; a mirror; the images are hidden behind grey "?" dots.
- Learn: "A, B and C lie on a line, with B between A and C. Reflect all three. Where will their images A′, B′ and C′ be? Pick one below."
- Teach: "Pick where A′, B′ and C′ land."
- Interaction: `W.options` ids `between` "On a line, B′ between A′ and C′", `any` "On a line, in any order", `not` "Not always on a line". Right `clickSel('[data-opt="between"]')`. Wrong `clickSel('[data-opt="not"]')`.
- After: the three images fold over (gold); a gold line through them draws; `between` framed blue.
  - right: "Yes, here: on a line, with B′ between. Next, drag things around to test other places."
  - not: "Here they land on a line. Drag the points and the mirror next and see whether they ever leave it."
  - any: "They land on a line, and B′ is still in the middle. Drag next to see if the order ever changes."
  - Teach after: "A′, B′, C′ on a line, B′ between."

**11. `line-drag`** · explore
- Screen: B and the two mirror handles become white drag dots; teal readouts "AB + BC = AC" and "A′B′ + B′C′ = A′C′" with live numbers.
- Learn: "Slide B along its line and turn the mirror by its white dots. The images stay on a line with B′ between, and the sums stay equal."
- Teach: "Drag B and the mirror's white dots."
- Do: `W.dragPoint` B (horizontal, x in [−3.6, −0.4]); `W.dragPoint` H1, H2 (bounds above); images by `CH8.reflect`; readouts teal.
- Done: B dragged and one mirror dot dragged (counter 0/2).

**12. `goal`** · pause
- Screen: the mirror fades; only A′, B′, C′ and the readouts stay; a grey caption box "any isometry?".
- Learn: "For a mirror we can see it. For any isometry, the only fact we have is equal distances. Can distances alone force points onto a line?"
- Teach: "Goal: prove it for every isometry."

**13. `idea`** · guess
- Screen: A′, B′, C′ pulled off the line into a thin triangle (grey dashed sides).
- Learn: "Suppose A′, B′ and C′ were not on a line. Which theorem tells us something about A′B′ + B′C′ then? Pick one below."
- Teach: "Pick the theorem about the off-line case."
- Interaction: `W.options` ids `tri` "Triangle Inequality Theorem", `betw` "Betweenness of Points Theorem", `refl` "Reflection Distance Theorem". Right `clickSel('[data-opt="tri"]')`. Wrong `clickSel('[data-opt="betw"]')`.
- After: `tri` framed blue.
  - right: "Yes. If they are not on a line they make a triangle, and two sides of a triangle add up to more than the third."
  - betw: "That one needs the points on a line with one between, which is what we cannot assume yet. Off the line, they form a triangle."
  - refl: "That works for reflections only. Our isometry might be any distance-keeping move. Off the line, the points form a triangle."
  - Teach after: "Use the Triangle Inequality Theorem."

**14. `suppose`** · reveal
- Screen: `CH8.eqs` numbered: "(1) A′B′ + B′C′ > A′C′" writes beside the thin triangle.
- Learn: "So suppose they are not on a line, as in an indirect proof. They make a triangle, and the Triangle Inequality Theorem gives line (1)."
- Teach: "Suppose not: (1) A′B′ + B′C′ > A′C′."

**15. `facts`** · reveal
- Screen: the original A, B, C on their line; "(2) AB + BC = AC" writes; then "(3) AB = A′B′, BC = B′C′, AC = A′C′".
- Learn: "B is between A and C, so AB + BC = AC, the Betweenness of Points Theorem. And an isometry keeps each distance: line (3)."
- Teach: "(2) AB + BC = AC; (3) equal distances."

**16. `substitute`** · reveal
- Screen: line (2) morphs into "(4) A′B′ + B′C′ = A′C′", each primed length flying from line (3) (habit c).
- Learn: "Swap in the equal distances from line (3), and line (2) becomes line (4): A′B′ + B′C′ = A′C′."
- Teach: "Substitute: (4) A′B′ + B′C′ = A′C′."

**17. `contradiction`** · reveal
- Screen: the "=" of (4) and the ">" of (1) flash in turn; the thin triangle collapses onto a line.
- Learn: "Line (4) says the sum equals A′C′; line (1) says it is more. Both cannot hold, so A′, B′ and C′ are on a line after all."
- Teach: "Contradiction: they are on a line."

**18. `middle-q`** · reveal
- Screen: A′, B′, C′ on a line, but in the order B′, A′, C′; "(5) A′B′ + A′C′ = B′C′" writes.
- Learn: "Is B′ in the middle? Suppose not. Then A′ or C′ is. Try A′ in the middle: the Betweenness of Points Theorem gives line (5)."
- Teach: "Suppose A′ is between: (5)."

**19. `sub-2`** · reveal
- Screen: in (5), A′C′ is replaced by "(A′B′ + B′C′)" flying from line (4) (habit c).
- Learn: "Line (4) says A′C′ is A′B′ + B′C′. Put that into line (5)."
- Teach: "Substitute (4) into (5)."

**20. `cancel-2`** · reveal
- Screen: the line morphs to "2A′B′ = 0": B′C′ leaves both sides, the two A′B′ merge (habit c).
- Learn: "Take B′C′ from both sides. Two copies of A′B′ are left, and they add up to zero."
- Teach: "So 2A′B′ = 0."

**21. `zero`** · reveal
- Screen: the line morphs to "A′B′ = 0"; A′ and B′ pulse, clearly apart.
- Learn: "So A′B′ = 0. But A′ and B′ are different points, and the distance between different points is never zero. Another contradiction."
- Teach: "A′B′ = 0: impossible."

**22. `confess`** · pause · CONFESSION
- Screen: the order C′ in the middle flashes as a grey sketch beside the stack.
- Learn: "I have to confess: we skipped the case with C′ in the middle. It fails the same way, with A′ and C′ trading roles. So B′ is between."
- Teach: "The C′ case goes the same way."

**23. `theorem2`** · card
- Screen: `CH8.card` title "Isometry Betweenness Theorem", text "An isometry keeps collinear points collinear, and the point between stays between."
- Learn: "Collinear means on one line. An isometry keeps collinear points collinear, and the point between stays between."
- Teach: "Isometry Betweenness Theorem."

**24. `triangle`** · guess
- Screen: triangle world: △PAL and its gold image folding over ℓ.
- Learn: "△PAL is reflected through ℓ. Is the image triangle congruent to △PAL? Pick one below."
- Teach: "Pick: is the image congruent?"
- Interaction: `W.options` ids `sss` "Yes, by S.S.S.", `refl` "Only because it is a reflection", `no` "No: it is turned over". Right `clickSel('[data-opt="sss"]')`. Wrong `clickSel('[data-opt="no"]')`.
- After: the three side pairs get matching ticks (one, two, three); `sss` framed blue.
  - right: "Yes. The isometry keeps all three sides, so the triangles match side for side: S.S.S. makes them congruent."
  - no: "Turned over, yes, but mirror images are congruent, as the lesson on correspondence noted. All three sides match: S.S.S."
  - refl: "Any isometry would do: all we used is that the three sides keep their lengths, and S.S.S. does the rest."
  - Teach after: "Congruent by S.S.S."

**25. `theorem4`** · card
- Screen: `CH8.card` title "Isometry Triangle Theorem", text "A triangle and its image under an isometry are congruent."
- Learn: "Any isometry keeps a triangle's three sides, so by S.S.S. a triangle and its image are always congruent."
- Teach: "Isometry Triangle Theorem."

**26. `angle-idea`** · reveal
- Screen: angle world: ∠A and its image ∠A′; then B and C appear on the sides of ∠A, equally far from A, and BC draws.
- Learn: "Does an isometry keep angles too? An angle alone has no third side. Idea: pick B and C on its sides and draw BC to make a triangle."
- Teach: "Make a triangle: B and C on the sides."

**27. `angle-do`** · reveal
- Screen: B′ and C′ land on the sides of ∠A′ (the sides are lines, kept as lines); B′C′ draws; the triangles flash; `CH8.card` "Isometry Angle Theorem", "An isometry keeps every angle's measure."
- Learn: "B′ and C′ land on the sides of ∠A′, since lines stay lines. △ABC ≅ △A′B′C′, so ∡A = ∡A′: the Isometry Angle Theorem."
- Teach: "Isometry Angle Theorem: angles are kept."

**28. `keeps`** · reveal
- Screen: the lettering returns; the sorter's three Kept cards line up beside it, each now carrying its theorem name.
- Learn: "So every isometry keeps distance, keeps lines straight with the middle point in the middle, keeps angles, and makes congruent triangles."
- Teach: "What every isometry keeps."

**29. `ruler-need`** · pause
- Screen: straightedge world: ℓ, B and its image B′ (gold), and A; a grey straightedge icon; A′'s spot unknown.
- Learn: "A puzzle: B′ is the image of B through ℓ. Find A's image A′ with a straightedge only, no compass and no fold."
- Teach: "Goal: find A′ with a straightedge only."

**30. `ruler-idea`** · guess
- Screen: line AB draws white and meets ℓ at X.
- Learn: "Line AB meets ℓ at X. The image of a line is a line. Which two points must the image of line AB pass through? Pick one below."
- Teach: "Pick two points on the image of line AB."
- Interaction: `W.options` ids `xb2` "X and B′", `ab2` "A and B′", `xb` "X and B". Right `clickSel('[data-opt="xb2"]')`. Wrong `clickSel('[data-opt="ab2"]')`.
- After: `xb2` framed blue.
  - right: "Yes. X is on the mirror, so it is its own image, and B goes to B′. The image line runs through X and B′."
  - ab2: "A is not on the mirror, so it is not its own image: the image line passes through A′, which we are looking for."
  - xb: "B goes to B′, not to itself. X stays put, being on the mirror, so the image line runs through X and B′."
  - Teach after: "The image line passes X and B′."

**31. `ruler-1`** · reveal
- Screen: line XB′ draws gold and runs on past B′; a grey label "A′ is somewhere here".
- Learn: "A is on line AB, so A′ is on its image, line XB′. One more line will pin it down."
- Teach: "A′ is on line XB′."

**32. `ruler-2`** · reveal
- Screen: line AB′ draws white and meets ℓ at Y; line YB draws gold; it crosses XB′ at A′ (gold dot, white name); a quick fold checks it.
- Learn: "Likewise line AB′ meets ℓ at Y, and its image runs through Y and B. A′ is where the two gold lines cross. A fold confirms it."
- Teach: "A′ is where XB′ meets YB."

**33. `your-turn`** · guess · YOUR TURN
- Screen: your-turn world: a block letter P (figure A, white), its reflection through ℓ₁ (figure B, gold), and B's reflection through ℓ₂ (figure C, pink).
- Learn: "Figure A is reflected through ℓ₁ to B, then B through ℓ₂ to C. Could C be the image of A under some isometry? Pick one below."
- Teach: "Your turn: is C an isometry image of A?"
- Interaction: `W.options` ids `yes` "Yes", `no` "No: C is not a reflection of A", `par` "Only if ℓ₁ and ℓ₂ are parallel", `markWrong: true`. Right `clickSel('[data-opt="yes"]')`. Wrong `clickSel('[data-opt="no"]')`.
- After: one stroke of A, B and C gets the same teal length three times; `yes` framed blue; ✓ or ✗.
  - right: "Yes. Each reflection keeps every distance, so doing one and then the other keeps them too. That pairing is an isometry."
  - no: "True, no single mirror turns A into C. But an isometry need not be one reflection: two in a row also keep every distance."
  - par: "Crossing or parallel, each reflection keeps distances, so the two in a row do too. C is an isometry image of A."
  - Teach after: "Yes: two reflections make an isometry."

**34. `your-turn-why`** · reveal
- Screen: A's stroke and C's stroke flash with equal teal lengths; the pairing from A straight to C shows as dashed grey segments.
- Learn: "Pair each point of A with its partner in C. Every distance in A equals the one in B, which equals the one in C, so the pairing is an isometry."
- Teach: "A to C keeps every distance."

**35. `resolve`** · reveal · HOOK RESOLVED
- Screen: the lettering returns; the kept strokes and corners flash in pairs; the facing arrow under each word points opposite ways.
- Learn: "The mirror writing keeps every length, straight stroke and angle, as every isometry must. Only its place and its facing changed."
- Teach: "Kept: lengths, lines, angles. Flipped: facing."

**36. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: "Transformation: a one-to-one correspondence of points." / "Isometry: a transformation that keeps distance. Reflections are isometries." / "An isometry keeps collinearity, betweenness and angle measure, and gives congruent triangles."
- Learn: "Keep these: what a transformation and an isometry are, and the four things every isometry keeps."
- Teach: "Takeaway: transformation, isometry, what it keeps."

**37. `teaser`** · scene · TEASER
- Screen: the list fades; a barber chair between two facing mirrors draws in side view; copies of the customer begin to repeat into the mirrors, fading.
- Learn: "Next: a barber shop with mirrors on facing walls. The customer appears again and again. Do all the copies face the same way?"
- Teach: "Next: Translations."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `kept-changed` | guess | `W.sorter` | `len`, `straight`, `angle` → `kept`; `reads`, `place` → `changed` | `len` → `changed` |
| `stretch` | guess | `W.options` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `line-guess` | guess | `W.options` | `clickSel('[data-opt="between"]')` | `clickSel('[data-opt="not"]')` |
| `line-drag` | explore | `W.dragPoint` ×3 | `drag` B to (−1, −2), H2 to (2, 3.5) | — |
| `idea` | guess | `W.options` | `clickSel('[data-opt="tri"]')` | `clickSel('[data-opt="betw"]')` |
| `triangle` | guess | `W.options` | `clickSel('[data-opt="sss"]')` | `clickSel('[data-opt="no"]')` |
| `ruler-idea` | guess | `W.options` | `clickSel('[data-opt="xb2"]')` | `clickSel('[data-opt="ab2"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |

**Habits.**
- (a) Betweenness proof: `goal` (12, need), `idea` (13, guess), then do `suppose`…`zero`. Angle theorem: `angle-idea` (26, need and idea in one), then do `angle-do`. Straightedge construction: `ruler-need` (29), `ruler-idea` (30, guess), then do `ruler-1`, `ruler-2`.
- (b) Tint list above; mirror names only; drafted captions tint at most 2 symbols.
- (c) Steps, one per beat: `substitute` (2) AB + BC = AC → (4) A′B′ + B′C′ = A′C′ (three primed lengths fly from line (3), `extra: ['eq3']`, `key: [['AB','A′B′'],['BC','B′C′'],['AC','A′C′']]`); `sub-2` (5) A′B′ + A′C′ = B′C′ → A′B′ + (A′B′ + B′C′) = B′C′ (the bracket flies from line (4), `extra: ['eq4']`); `cancel-2` → 2A′B′ = 0 (B′C′ fades from both sides, the two A′B′ merge); `zero` → A′B′ = 0 (the 2 fades).
- (d) Live: `line-drag` (B slides; the mirror turns by two handles; A′, B′, C′ and both sums update).

**Teacher's guide.**
- Concepts and how they are covered: transformation as a one-to-one correspondence (`pairs`, `transformation`, `square`, `stretch`); isometry (`isometry`, `reflection-iso`); collinearity and betweenness kept, by drag then indirect proof (`line-guess`…`theorem2`); triangles and angles kept (`triangle`…`angle-do`); using collinearity to construct (`ruler-need`…`ruler-2`); two reflections in a row are an isometry (`your-turn`).
- Examples: the lettering PROBLEM; square CHUM pulled into trapezoid C′H′U′M′; △PAL; ∠A with B, C on its sides; the straightedge construction; the letter P reflected twice.
- Where students go wrong: thinking a transformation must keep shape (the square-to-trapezoid example says no); assuming what is to be proved in the betweenness proof (the `idea` guess steers away from the Betweenness of Points Theorem); thinking a mirror image cannot be congruent because it is "turned over"; thinking C is no isometry image of A because no single mirror does it.
- Background: the lettering is an ambigram-style design by Scott Kim; in the full design SOLUTION's reflection reads as itself. The angle proof works for angles that are not straight; a straight angle's sides are one line, kept by collinearity. Follow-ups: prove that a reflection keeps a pair of vertical angles equal; show that if M and G are the images of A and I through a line containing A-O-I's middle point O, then M-O-G.

---
### 3.3 `08-3-translations` — "Translations"

**From the source (our words).**
- Opening scene: a cartoon of a barber shop whose side walls carry facing mirrors, so the customer in the chair appears again and again. The images are not all alike: some face the same way as the man, some the opposite way. The second image faces the same way and is an example of a translation: sliding a figure, without turning it, from one place to another.
- A translation is the result of two successive reflections in parallel mirrors; a transformation that results from two or more successive ones is their composite. Definition: a translation is the composite of two successive reflections through parallel lines.
- Example: △ABC reflected through ℓ₁ gives △DEF; △DEF through ℓ₂ gives △GHI; ℓ₁ ∥ ℓ₂, so △GHI is a translation image of △ABC. A tracing slides onto it without turning; every point moves the same distance (A to G, for example), the magnitude of the translation. Translations are isometries, so they keep distance, collinearity, betweenness and angle measure.
- Problems used: the tracks AF, BG, CH of a slid tracing (their relations to each other and to the mirrors); measure the gap between the mirrors and the magnitude, then guess the magnitude when the gap is d; translate through ℓ₁ then ℓ₂, and through ℓ₂ then ℓ₁; the composite of three, and of four, reflections through parallel lines (using the cartoon as a clue); a mosaic of dogs related by a less obvious translation: find the two mirrors.
- Not used: the figures for "which triangle is the image of △ABC through …" (lost); the segment problem AB, CD, EF (folded into `order`).

**Arc.** Hook: which barber-shop images face the same way as the man (resolved in `resolve`: the even images are translation images, slid twice the mirror gap per pair; the odd ones are reflection images). No confession: nothing is taken back. Your turn: `order` (tempting "On △GHI again"). Takeaway: `takeaway`. Teaser: two tortoises.

**Colors and tint.** ℓ₁ lavender, ℓ₂ violet; first image (△DEF, odd barber images) gold; second image (△GHI, even barber images), the tracks and the magnitude AG = 2d pink; the gap d between the mirrors teal; s (A's distance to ℓ₁) white; parallel chevrons white.
`tint: [['ℓ₁', LAV, 'text'], ['\\ell_1', LAV, 'tex'], ['ℓ₂', PERI, 'text'], ['\\ell_2', PERI, 'tex'], ['d', TEAL], ['2d', PINK], ['AG', PINK]]`.

**World.**
- Barber shop `[-10.5, -3, 14.5, 4]` (resolve widens to `[-18, -3, 14.5, 4]`): floor y = −2.4; left mirror ℓ₂ x = −2, right mirror ℓ₁ x = 2 (so the gap is 4); the man in the chair: a closed outline 2.2 wide centered x = 0, facing right (nose, knee and shoe point right), with a barber's cape. We follow the chain of images that starts in the right mirror: image 1 center x = 4 (faces left), image 2 x = −8 (faces right), image 3 x = 12 (faces left), image 4 x = −16 (faces right). Images draw white first; after `flips` odd ones turn gold and even ones pink.
- Triangles `[-9, -3, 16, 3.5]`: ℓ₁ x = 0, ℓ₂ x = 6 (d = 6); A (−4.5, 1.6), B (−2.2, 0.4), C (−3.8, −1.4); D (4.5, 1.6), E (2.2, 0.4), F (3.8, −1.4); G (7.5, 1.6), H (9.8, 0.4), I (8.2, −1.4); AG = 12. s = 4.5. `order` lands A at (−16.5, 1.6) and reframes to `[-19, -3, 9, 3.5]`.
- Drag handles: a white dot at A moves △ABC rigidly (x in [−7, −2.6], y in [−0.5, 2]); a white dot at the top of ℓ₂ moves it sideways (x in [2.5, 8]).
- Dogs `[-6, -3.5, 6, 3.5]`: a simple dog outline of our own (head, ear, body, four legs, tail; 2.4 wide) anchored at (−3, 1.2); its image anchored at (2.2, −1.2), so the slide is v = (5.2, −2.4), length 5.73. Mirrors perpendicular to v through (−1.7, 0.6) and (0.9, −0.6), 2.86 apart.

**Beats.**

**2. `barber`** · scene · HOOK
- Screen: the floor, the two side mirrors (lavender right, violet left) and the man in the chair draw on; images appear one by one, farther and farther away, each a little fainter.
- Learn: "A barber shop with mirrors on facing walls. The customer in the chair shows up again and again, deeper and deeper into the mirrors."
- Teach: "Facing mirrors in a barber shop."

**3. `images`** · reveal
- Screen: labels 1, 2, 3 write over the images; dashed grey arrows show each one's source: man → 1 across the right mirror, 1 → 2 across the left, 2 → 3 across the right.
- Learn: "Image 1 is the man in the right mirror. Image 2 is image 1 seen in the left mirror. Image 3 is image 2 in the right mirror again."
- Teach: "Images 1, 2 and 3, each from the one before."

**4. `same-way`** · guess
- Screen: the three images pulse in turn.
- Learn: "The man faces right. Tap an image that faces the same way he does."
- Teach: "Tap an image facing the same way as the man."
- Interaction: `W.choice` items `im1`, `im2`, `im3` (each image's outline, hit box its 2.6 × 5 rectangle). Right `im2` `tapWorld([-8, 0])`. Wrong `im1` `tapWorld([4, 0])`.
- After: a small white arrow under each figure shows its facing; `im2` framed blue; ✓ on a right pick.
  - right: "Yes, image 2 faces right, like the man. Image 1 and image 3 face left."
  - im1: "Image 1 faces him, looking left. One reflection reverses the facing. Image 2, reflected twice, faces right again."
  - im3: "Image 3 has been reflected three times, so it faces left. Image 2, reflected twice, faces right like the man."
  - Teach after: "Image 2 faces the same way."

**5. `flips`** · reveal
- Screen: the odd images turn gold, the even ones pink; "1 flip", "2 flips", "3 flips" write under them.
- Learn: "Each reflection reverses the facing. One flip faces left, a second flip faces right again, a third faces left."
- Teach: "Each reflection reverses the facing."

**6. `slide-2`** · explore
- Screen: a grey tracing of the man appears over him with a white dot at its center; image 2 pulses.
- Learn: "Drag the tracing of the man left onto image 2. Does it fit without turning the paper over?"
- Teach: "Drag the tracing onto image 2."
- Do: `W.dragPoint` on the tracing's dot, horizontal only (x in [−9, 1], y fixed at 0); the tracing follows; it snaps when within 0.3 of x = −8.
- Done: the tracing sits on image 2.

**7. `slide-1`** · reveal
- Screen: the tracing slides back and over to image 1; nose and knee point the wrong way and flash grey; the tracing flips over (fold) and only then fits.
- Learn: "It fits exactly. Image 1 is different: a slide leaves the tracing facing right. It fits only after you turn the paper over."
- Teach: "Image 1 needs a flip; image 2 only a slide."

**8. `translation`** · reveal
- Screen: the tracing slides from the man to image 2 again, leaving a pink arrow.
- Learn: "Sliding a figure from one place to another without turning it is a translation. Image 2 is a translation image of the man."
- Teach: "A slide without turning: a translation."

**9. `two-mirrors`** · reveal
- Screen: the two reflections man → 1 → 2 replay as folds; the mirrors get white parallel chevrons.
- Learn: "And image 2 came from two reflections in a row, one in each mirror. The two mirrors are parallel."
- Teach: "Two reflections in parallel mirrors."

**10. `composite`** · reveal
- Screen: "reflect in ℓ₁, then in ℓ₂" writes as two arrows joining into one longer arrow.
- Learn: "Doing one transformation and then another gives a new transformation, their composite."
- Teach: "Composite: one transformation after another."

**11. `definition`** · card
- Screen: `CH8.card` title "Translation", text "Two reflections in a row, through parallel lines."
- Learn: "So here is the definition: a translation is two reflections in a row, through parallel lines. A slide, in other words."
- Teach: "Definition of a translation."

**12. `triangles`** · reveal
- Screen: triangle world: ℓ₁ and ℓ₂ draw with chevrons; △ABC draws; it folds through ℓ₁ into △DEF (gold), which folds through ℓ₂ into △GHI (pink).
- Learn: "△ABC reflected through ℓ₁ gives △DEF. △DEF reflected through ℓ₂ gives △GHI. The mirrors are parallel, so △GHI is a translation image."
- Teach: "△ABC → △DEF → △GHI."

**13. `tracks`** · guess
- Screen: a grey tracing of △ABC slides onto △GHI leaving pink dashed tracks AG, BH, CI.
- Learn: "A tracing of △ABC slides onto △GHI along the pink tracks AG, BH and CI. How are the tracks related? Pick one below."
- Teach: "Pick how the three tracks are related."
- Interaction: `W.options` ids `par-eq` "Parallel and equally long", `meet` "They meet at one point", `par-diff` "Parallel, of different lengths". Right `clickSel('[data-opt="par-eq"]')`. Wrong `clickSel('[data-opt="par-diff"]')`.
- After: each track gets the same pink length label 12; right-angle squares where the tracks cross ℓ₁ and ℓ₂; `par-eq` framed blue.
  - right: "Yes: parallel and equally long, and each one crosses both mirrors at right angles."
  - par-diff: "Parallel, yes, but the labels match: every point slides the same distance, since the tracing is not stretched."
  - meet: "They never meet: they are parallel, equally long, and square to both mirrors."
  - Teach after: "Tracks: parallel, equal, ⊥ to the mirrors."

**14. `magnitude`** · reveal
- Screen: AG flashes pink; its label "12" moves beside it as "AG".
- Learn: "Every point moves the same distance, such as AG. That distance is the magnitude of the translation."
- Teach: "AG is the magnitude of the translation."

**15. `guess-2d`** · guess
- Screen: a teal bracket d between ℓ₁ and ℓ₂.
- Learn: "The mirrors are d apart. How long is the slide AG, compared with d? Pick one below."
- Teach: "Pick: how long is AG, given the gap d?"
- Interaction: `W.options` ids `d` "AG = d", `2d` "AG = 2d", `dep` "It depends where △ABC is". Right `clickSel('[data-opt="2d"]')`. Wrong `clickSel('[data-opt="dep"]')`.
- After: the teal bracket copies itself twice along AG and fills it exactly; `2d` framed blue.
  - right: "Yes: the slide is twice the gap. Here d is 6 and AG is 12. Drag next to check that it holds wherever things are."
  - dep: "A fair worry. Here d = 6 and AG = 12, twice the gap. Drag the triangle and the mirror next to test other places."
  - d: "Look at the brackets: two copies of the gap fill AG. Here d is 6 and AG is 12."
  - Teach after: "Here AG = 12 = 2d."

**16. `drag`** · explore
- Screen: white dots at A and at the top of ℓ₂; teal readout "d = 6.0", pink readout "AG = 12.0"; △DEF and △GHI follow live.
- Learn: "Drag the triangle by its white dot, and the violet mirror by its white dot. AG stays exactly twice d."
- Teach: "Drag the triangle and the violet mirror."
- Do: `W.dragPoint` A (rigid triangle, bounds above); `W.dragPoint` on ℓ₂ (horizontal, x in [2.5, 8]); images by `CH8.reflect`; readouts update every frame.
- Done: both dots dragged (counter 0/2).

**17. `why-need`** · pause
- Screen: the figure resets; track AG stays, the rest dims; the crossings with ℓ₁ and ℓ₂ get white ticks.
- Learn: "Why exactly twice, wherever the triangle is? Idea: cut the track AG where it crosses the two mirrors, and measure each piece."
- Teach: "Cut AG at the two mirrors."

**18. `pieces`** · reveal
- Screen: the four pieces of AG flash in turn with labels s, s, d − s, d − s; `CH8.eqs` writes "AG = 2s + 2(d − s)".
- Learn: "A is s from ℓ₁, and so is its image D on the other side. D is d − s from ℓ₂, and so is G beyond it. So AG = 2s + 2(d − s)."
- Teach: "AG = 2s + 2(d − s)."

**19. `cancel`** · reveal
- Screen: the line morphs to "AG = 2s + 2d − 2s" (habit c).
- Learn: "Multiply out the bracket: two times d − s is 2d − 2s."
- Teach: "AG = 2s + 2d − 2s."

**20. `two-d`** · reveal
- Screen: the line morphs to "AG = 2d": the 2s and −2s cancel and fade (habit c).
- Learn: "The 2s and the −2s cancel, so AG = 2d. The slide is twice the gap between the mirrors, wherever the triangle starts."
- Teach: "AG = 2d."

**21. `isometry`** · reveal
- Screen: △ABC and △GHI side lengths flash in matching pairs; a small list "distance, collinearity, betweenness, angles" ticks off.
- Learn: "A translation is two reflections, and each keeps distance, so a translation is an isometry. It keeps lines, betweenness and angles too."
- Teach: "Every translation is an isometry."

**22. `bulldogs`** · guess
- Screen: dog world: a dog drawn at the upper left and its slid copy at the lower right, a pink arrow between them.
- Learn: "A mosaic of dogs: this dog slides to the lower right. To make that slide with two parallel mirrors, how should they sit? Pick one below."
- Teach: "Pick where the two mirrors go."
- Interaction: `W.options` ids `half` "Across the slide, half its length apart", `along` "Along the slide, half its length apart", `full` "Across the slide, its full length apart". Right `clickSel('[data-opt="half"]')`. Wrong `clickSel('[data-opt="full"]')`.
- After: the two mirrors draw (lavender, violet) square to the arrow, 2.86 apart; the dog folds through each in turn and lands on its copy; `half` framed blue.
  - right: "Yes. The slide is twice the gap, so the gap is half the slide, and the mirrors cross the slide at right angles."
  - full: "That gap would slide the dog twice too far: the slide is twice the gap, so the gap must be half the slide."
  - along: "Mirrors along the slide would flip the dog sideways. The tracks cross both mirrors at right angles, so the mirrors are square to the slide."
  - Teach after: "Mirrors ⊥ to the slide, half its length apart."

**23. `order`** · guess · YOUR TURN
- Screen: triangle world again with △ABC only; the words "ℓ₂ first, then ℓ₁" write above the mirrors.
- Learn: "Now reflect △ABC through ℓ₂ first, then through ℓ₁. Where does it land? Pick one below."
- Teach: "Your turn: ℓ₂ first, then ℓ₁. Pick."
- Interaction: `W.options` ids `same` "On △GHI again", `left` "2d to the left", `back` "Back where it started", `markWrong: true`. Right `clickSel('[data-opt="left"]')`. Wrong `clickSel('[data-opt="same"]')`.
- After: the world reframes to the left; △ABC folds through ℓ₂ (gold, far right) and then through ℓ₁ (pink) to land with A at (−16.5, 1.6); a pink arrow of length 12 points left; `left` framed blue; ✓ or ✗.
  - right: "Yes. Same mirrors, same gap, so the same distance, 2d, but now the slide points left."
  - same: "Tempting: the same two mirrors. But the order matters: through ℓ₂ first, the triangle ends 2d to the left, not on △GHI."
  - back: "It would come back only if both reflections used the same mirror. With two parallel mirrors, it slides 2d to the left."
  - Teach after: "It slides 2d to the left."

**24. `order-why`** · reveal
- Screen: both results shown, △GHI pink at the right and the new image at the left; arrows from ℓ₁ toward ℓ₂ and from ℓ₂ toward ℓ₁.
- Learn: "The slide always points from the first mirror toward the second. Swap the order, and the same slide runs the other way."
- Teach: "The slide runs from the first mirror to the second."

**25. `three`** · guess
- Screen: back to the barber shop; image 3 pulses.
- Learn: "Back in the barber shop: image 3 is the man reflected three times. What kind of image of the man is it? Pick one below."
- Teach: "Pick: what is image 3?"
- Interaction: `W.options` ids `refl` "A reflection image of the man", `trans` "A translation image of the man", `neither` "Neither one". Right `clickSel('[data-opt="refl"]')`. Wrong `clickSel('[data-opt="trans"]')`.
- After: a lavender dashed line at x = 6 draws, halfway between the man and image 3; the man folds over it straight onto image 3; `refl` framed blue.
  - right: "Yes. It faces left, so it was flipped an odd number of times. One mirror, halfway between, turns the man into image 3."
  - trans: "A slide would keep him facing right, but image 3 faces left. One mirror, halfway between them, gives image 3."
  - neither: "Image 3 is a plain reflection image: one mirror, halfway between the man and image 3, carries him onto it."
  - Teach after: "Image 3: a reflection image."

**26. `four`** · reveal
- Screen: the view widens to show image 4 (pink) at x = −16; the tracing slides from the man to image 2 and on to image 4.
- Learn: "Image 4 is four reflections: two slides of 2d in a row. It is a translation image again, twice as far as image 2."
- Teach: "Image 4: a translation image."

**27. `resolve`** · reveal · HOOK RESOLVED
- Screen: the barber shop with all four images; pink arrows of length 8 from the man to image 2 and from image 2 to image 4; gold labels "reflection" under 1 and 3.
- Learn: "The mirrors are 4 apart, so each even image is slid 8 farther: translation images. The odd images face him: reflection images."
- Teach: "Even images slid; odd images flipped."

**28. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: "Composite: one transformation after another." / "Translation: the composite of two reflections through parallel lines; a slide without turning." / "Magnitude: twice the gap, AG = 2d. Every translation is an isometry."
- Learn: "Keep these: a translation is two reflections in parallel mirrors, its slide is twice their gap, and it keeps every distance."
- Teach: "Takeaway: translation, magnitude 2d."

**29. `teaser`** · scene · TEASER
- Screen: the list fades; a tortoise draws on, and below it the same tortoise upside down.
- Learn: "Next: two tortoises, one upside down. No slide carries one onto the other. What kind of move does?"
- Teach: "Next: Rotations."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `same-way` | guess | `W.choice` | `tapWorld([-8, 0])` | `tapWorld([4, 0])` |
| `slide-2` | explore | `W.dragPoint` | `drag` the tracing dot from (0, 0) to (−8, 0) | — |
| `tracks` | guess | `W.options` | `clickSel('[data-opt="par-eq"]')` | `clickSel('[data-opt="par-diff"]')` |
| `guess-2d` | guess | `W.options` | `clickSel('[data-opt="2d"]')` | `clickSel('[data-opt="dep"]')` |
| `drag` | explore | `W.dragPoint` ×2 | `drag` A to (−6, 1), the ℓ₂ dot to (4, 3) | — |
| `bulldogs` | guess | `W.options` | `clickSel('[data-opt="half"]')` | `clickSel('[data-opt="full"]')` |
| `order` | guess (your turn) | `W.options` | `clickSel('[data-opt="left"]')` | `clickSel('[data-opt="same"]')` |
| `three` | guess | `W.options` | `clickSel('[data-opt="refl"]')` | `clickSel('[data-opt="trans"]')` |

**Habits.**
- (a) Why the slide is 2d: `why-need` (17, need and idea), then do `pieces`, `cancel`, `two-d`. One added beat.
- (b) Tint list above; `pieces` tints d (twice) and AG: 3 symbols.
- (c) Steps: `cancel` AG = 2s + 2(d − s) → AG = 2s + 2d − 2s (the bracket opens; `key: [['2(d − s)','2d − 2s']]`); `two-d` → AG = 2d (2s and −2s fade). No symbols fly from another line.
- (d) Live: `slide-2` (the tracing slides; it snaps onto image 2); `drag` (the triangle and ℓ₂ move; △DEF, △GHI, d and AG update).

**Teacher's guide.**
- Concepts and how they are covered: facing reversed by each reflection (`same-way`, `flips`); a slide without turning (`slide-2`, `slide-1`, `translation`); composite (`composite`); the definition (`two-mirrors`, `definition`); tracks and magnitude (`tracks`, `magnitude`); magnitude twice the gap, by guess, drag and a short reason (`guess-2d`…`two-d`); translations are isometries (`isometry`); finding the mirrors of a given slide (`bulldogs`); order matters (`order`); three and four reflections (`three`, `four`).
- Examples: the barber shop; △ABC, △DEF, △GHI with gap 6; the dog mosaic; the reversed order.
- Where students go wrong: thinking every mirror image is a translation image; thinking the magnitude equals the gap (half the right value) or depends on where the figure is; thinking the order of the mirrors does not matter; placing the mirrors a full slide apart.
- Background: the cartoon is from a newspaper comic strip; the dogs are from M. C. Escher's bulldog mosaic. The "twice the gap" count shown is for a point outside the mirrors' strip with its first image inside; other placements give the same result with signed distances. Three reflections through parallel lines make a single reflection; four make a translation. Follow-ups: translate a segment AB through ℓ₁ then ℓ₂ and explain why AB = EF and AB ∥ EF; does a translation have any point that stays put?

---
### 3.4 `08-4-rotations` — "Rotations"

**From the source (our words).**
- Opening scene: two tortoises, one right side up and one upside down. Their points correspond one to one, yet the move is neither a reflection nor a translation. A tracing of the top tortoise, pinned at a point P and turned about the pin, eventually lands on the bottom tortoise: the bottom one is a rotation image of the top one.
- The same move is also two reflections, through lines that cross. Definition: a rotation is the composite of two successive reflections through intersecting lines.
- Example: △ABC reflected through ℓ₁ gives △DEF; △DEF through ℓ₂ gives △GHI; ℓ₁ and ℓ₂ meet at P, so △GHI is a rotation image of △ABC. A tracing turned about P lands on △GHI; every point turns through the same angle (∡APG, for example). P is the center of the rotation, the angle's measure its magnitude. Rotations, as composites of reflections, are isometries.
- Problems used: circles about the center through A, B, C pass through their images; the guided reason why the magnitude is twice the angle between the mirrors (why ∡1 = ∡2 and ∡3 = ∡4, and how ∡APC relates to the angle between ℓ₁ and ℓ₂); A-B-C rotated stays collinear; with ℓ₁ ⊥ ℓ₂, segment NO reflected through both, and the magnitude of that rotation; reversing the order of the mirrors.
- Not used: the figure-matching problems (figures lost); the children's swing (its turning angle is not stated); the three-mirror triangle grid (lost).

**Arc.** Hook: what move carries one tortoise onto the other (resolved in `resolve`: a half-turn about P, the composite of reflections through two perpendicular lines through P, 2 × 90° = 180°). No confession: nothing is taken back. Your turn: `your-turn` (tempting 90°). Takeaway: `takeaway`. Teaser: the horse-and-rider puzzle.

**Colors and tint.** ℓ₁ lavender, ℓ₂ violet; first image (gold tortoise, △DEF) gold; second image (pink tortoise, △GHI) and the turn arcs ∡APG, ∡BPH, ∡CPI pink; the angle x between the mirrors teal; ∡1 = ∡2 white single arcs, ∡3 = ∡4 white double arcs; turn circles grey.
`tint: [['ℓ₁', LAV, 'text'], ['\\ell_1', LAV, 'tex'], ['ℓ₂', PERI, 'text'], ['\\ell_2', PERI, 'tex'], ['x', TEAL], ['2x', PINK], ['∡APG', PINK, 'text'], ['\\measuredangle APG', PINK, 'tex']]`.

**World.**
- Tortoises `[-5, -5, 5, 5]`: P (0, 0). The top tortoise (white line art: oval shell 3.2 × 1.8 with a hexagon pattern, head, four legs, tail) centered (0, 2.4), facing right, its head tip at about (1.9, 2.35), heading 51° from P. The bottom tortoise is its half-turn about P: centered (0, −2.4), upside down, facing left. In `two-folds`, ℓ₁ is the horizontal line through P and ℓ₂ the vertical one.
- Triangles `[-5, -3.5, 6.5, 6.2]`: P (0, 0); ℓ₁ through P at heading 0°, ℓ₂ through P at heading 60° (x = 60°). A (4.5, −1.0), B (2.4, −2.4), C (4.8, −2.8) (headings −12.5°, −45°, −30.3°); D (4.5, 1.0), E (2.4, 2.4), F (4.8, 2.8) between the mirrors; G (−1.384, 4.397), H (0.878, 3.278), I (0.025, 5.557) beyond ℓ₂. Turn 120°. ∡1 = ∡2 = 12.5°, ∡3 = ∡4 = 47.5° (never shown as numbers).
- Drag: ℓ₂ turns about P by a white dot at its end (`AN.fan.drag`, heading in [25°, 80°]); △ABC moves rigidly by a white dot at A (bounds `[2.5, -2.5, 5, -0.3]`).
- Your turn `[-5, -4, 5, 4]`: ℓ₁ horizontal, ℓ₂ vertical through P (0, 0); N (1.5, 2.8), O (3.5, 1.2); first image (1.5, −2.8), (3.5, −1.2); N′ (−1.5, −2.8), O′ (−3.5, −1.2).

**Beats.**

**2. `tortoises`** · scene · HOOK
- Screen: the top tortoise draws on (shell, then head and legs, `LaggedStart`), then the upside-down one below it.
- Learn: "Two tortoises, one right side up and one upside down. Each point of one has a partner in the other. What move carries one onto the other?"
- Teach: "Two tortoises, one upside down."

**3. `which-move`** · guess
- Screen: as before; a grey tracing of the top tortoise lies over it.
- Learn: "Which move could carry the top tortoise onto the bottom one? Pick one below."
- Teach: "Pick the move: fold, slide or turn."
- Interaction: `W.options` ids `fold` "A fold over a line", `slide` "A slide", `turn` "A turn". Right `clickSel('[data-opt="turn"]')`. Wrong `clickSel('[data-opt="fold"]')`.
- After: the tracing tries each in turn: folded over a horizontal line it lands upside down but facing right (a mismatch flashes); slid down it stays right side up (mismatch); turned half-way round it fits; `turn` framed blue.
  - right: "Yes. A fold leaves the tortoise facing right, and a slide keeps it right side up. Only a turn makes it fit."
  - fold: "A fold turns it upside down, but it still faces right, and the bottom one faces left. A turn makes it fit."
  - slide: "A slide keeps it right side up. Only a turn makes it fit, upside down and facing left."
  - Teach after: "It takes a turn."

**4. `pin-guess`** · guess
- Screen: the tracing back on the top tortoise; a yellow pin cursor.
- Learn: "Pin the tracing to the paper at one point, then turn it about the pin. Tap where the pin should go so the tracing lands on the bottom tortoise."
- Teach: "Tap where to pin the tracing."
- Interaction: `CH8.pointGuess` id `pin`, bounds `[-4.5, -4.5, 4.5, 4.5]`, truth (0, 0), tol 0.6. Right `tapWorld([0, 0])`. Wrong `tapWorld([0, 2.4])` (the top tortoise's own middle).
- After: a blue pin at P; the tracing turns about the learner's pin first (yellow, 1 s, it misses unless right), then about P (it lands); ✓ beside a right pick.
  - right: "Yes, halfway between them. Turned about that pin, the tracing lands right on the bottom tortoise."
  - pick within 1.2 of (0, 2.4): "Turned about its own middle, the tortoise spins in place up top. The pin must be halfway between the two tortoises."
  - other: "The pin is the one point that stays put, halfway between each point of one tortoise and its partner in the other."
  - Teach after: "The pin goes at P, halfway between."

**5. `pin`** · reveal
- Screen: P writes beside the pin; dashed grey segments join three tortoise points (head, tail, a foot) to their partners, all through P, each halved by P.
- Learn: "Call the pin P. Each point and its partner sit on opposite sides of P, just as far from it."
- Teach: "The pin P: the point that stays put."

**6. `turn-tracing`** · explore
- Screen: the tracing with a white dot on its head and a thin ray from P to it; the turn so far shows as a pink arc with its measure.
- Learn: "Drag the white dot on the tracing's head to turn the tracing about P, until it lands on the bottom tortoise."
- Teach: "Turn the tracing onto the bottom tortoise."
- Do: `AN.fan.drag` about P, ray to the head, heading in [51°, 300°]; the tracing turns with it; the pink arc reads the turn so far; it snaps within 4° of 231° (a turn of 180°).
- Done: the tracing lands (turn 180° ± 4°).

**7. `rotation-image`** · reveal
- Screen: the tracing settles on the bottom tortoise and turns pink; "180°" stays on the arc.
- Learn: "Turning a figure about a point like this is a rotation. The bottom tortoise is a rotation image of the top one."
- Teach: "The bottom tortoise: a rotation image."

**8. `crossing`** · guess
- Screen: the grey tracing gone; two lines through P draw grey: one horizontal, one vertical.
- Learn: "Two reflections through parallel mirrors make a slide. What do two reflections through mirrors that cross make? Pick one below."
- Teach: "Pick: two crossing mirrors give …"
- Interaction: `W.options` ids `slide` "A slide", `turn` "A turn about the crossing", `one` "A single reflection". Right `clickSel('[data-opt="turn"]')`. Wrong `clickSel('[data-opt="slide"]')`.
- After: the horizontal line turns lavender (ℓ₁), the vertical violet (ℓ₂); the top tortoise folds through ℓ₁ (gold copy, upside down, facing right), then through ℓ₂ (pink copy) and lands on the bottom tortoise; `turn` framed blue.
  - right: "Yes. Folded through ℓ₁, then through ℓ₂, the tortoise lands exactly where the turn about P put it."
  - slide: "Parallel mirrors slide; crossing ones do not. Watch: through ℓ₁ and then ℓ₂, the tortoise turns about P."
  - one: "Two flips undo each other's facing, so no single reflection does it. The result is a turn about P."
  - Teach after: "Two crossing mirrors make a turn."

**9. `two-folds`** · reveal
- Screen: the two folds replay slowly; P pulses: it is on both mirrors, so it never moves.
- Learn: "P lies on both mirrors, so neither reflection moves it: P is the point that stays put, the pin of the turn."
- Teach: "P is on both mirrors, so it stays put."

**10. `definition`** · card
- Screen: `CH8.card` title "Rotation", text "Two reflections in a row, through lines that cross."
- Learn: "A rotation, then, is two reflections in a row through lines that cross: just like a translation, except that the mirrors meet."
- Teach: "Definition of a rotation."

**11. `triangles`** · reveal
- Screen: triangle world: ℓ₁ and ℓ₂ draw from P; △ABC draws; it folds through ℓ₁ into △DEF (gold), which folds through ℓ₂ into △GHI (pink).
- Learn: "△ABC reflected through ℓ₁ gives △DEF, and △DEF through ℓ₂ gives △GHI. The mirrors meet at P, so △GHI is a rotation image."
- Teach: "△ABC → △DEF → △GHI."

**12. `same-angle`** · reveal
- Screen: a grey tracing of △ABC turns about P onto △GHI; pink arcs ∡APG, ∡BPH, ∡CPI draw, and copies of them stack to show they match.
- Learn: "A tracing of △ABC turned about P lands on △GHI. Every point turns through the same angle: ∡APG, ∡BPH and ∡CPI are equal."
- Teach: "Every point turns through the same angle."

**13. `center-magnitude`** · reveal
- Screen: P and ∡APG flash; the words "center" and "magnitude" write beside them.
- Learn: "P is the center of the rotation, and the angle every point turns through, such as ∡APG, is its magnitude."
- Teach: "Center P; magnitude ∡APG."

**14. `circles`** · reveal
- Screen: grey circles about P through A, B and C draw on; G, H and I pulse as each circle reaches them.
- Learn: "Each point travels along a circle about P: the circle through A passes through G, through B passes H, through C passes I."
- Teach: "Each point moves on a circle about P."

**15. `guess-angle`** · guess
- Screen: the teal arc x between ℓ₁ and ℓ₂ draws with "60°".
- Learn: "The mirrors meet at 60°. Through what angle does the rotation turn each point? What is ∡APG? Pick one below."
- Teach: "Pick the magnitude ∡APG."
- Interaction: `W.options` ids `a60` "60°", `a120` "120°", `dep` "It depends where △ABC is". Right `clickSel('[data-opt="a120"]')`. Wrong `clickSel('[data-opt="a60"]')`.
- After: the pink arc ∡APG gets "120°"; two copies of the teal arc fit into it exactly; `a120` framed blue.
  - right: "Yes, 120°: twice the angle between the mirrors. Drag next to see that it holds wherever things are."
  - a60: "Tempting, but look: two copies of the 60° arc fill ∡APG. The turn is 120°, twice the angle between the mirrors."
  - dep: "A fair worry. Here it is 120°, twice 60°. Drag the triangle and the violet mirror next to test other places."
  - Teach after: "Here ∡APG = 120° = 2x."

**16. `turn-mirror`** · explore
- Screen: white dots at the end of ℓ₂ and at A; teal readout "x = 60°", pink readout "∡APG = 120°"; △DEF and △GHI follow live.
- Learn: "Turn the violet mirror by its white dot, and move the triangle by its white dot. ∡APG stays twice the angle x between the mirrors."
- Teach: "Drag the violet mirror and the triangle."
- Do: `AN.fan.drag` for ℓ₂ (heading in [25°, 80°]); `W.dragPoint` A (rigid triangle, bounds above); images by `CH8.reflect`; readouts every frame.
- Done: both dots dragged (counter 0/2).

**17. `need`** · pause
- Screen: the figure resets; rays PA, PD, PG and the two mirrors divide ∡APG into four white arcs labeled ∡1, ∡2, ∡3, ∡4.
- Learn: "Why exactly twice? Idea: the mirrors cut ∡APG into four angles, ∡1 to ∡4. Compare them in pairs."
- Teach: "Cut ∡APG at the mirrors: ∡1 to ∡4."

**18. `halves`** · reveal
- Screen: ∡1 folds over ℓ₁ onto ∡2 (single arcs), ∡4 folds over ℓ₂ onto ∡3 (double arcs); `CH8.eqs` writes "∡1 = ∡2" and "∡3 = ∡4".
- Learn: "Reflecting through ℓ₁ moves A to D but keeps P and ℓ₁ in place, and keeps angles. So ∡1 = ∡2. Likewise ∡3 = ∡4."
- Teach: "∡1 = ∡2 and ∡3 = ∡4."

**19. `sum`** · reveal
- Screen: "∡APG = ∡1 + ∡2 + ∡3 + ∡4" writes under the two lines; the four arcs flash in order.
- Learn: "The four angles fill ∡APG, so ∡APG is their sum."
- Teach: "∡APG = ∡1 + ∡2 + ∡3 + ∡4."

**20. `swap`** · reveal
- Screen: the line morphs to "∡APG = ∡2 + ∡2 + ∡3 + ∡3": ∡1 is replaced by ∡2 flying from "∡1 = ∡2", ∡4 by ∡3 flying from "∡3 = ∡4" (habit c).
- Learn: "Swap in the equal angles: ∡1 becomes ∡2, and ∡4 becomes ∡3."
- Teach: "Substitute ∡1 = ∡2 and ∡4 = ∡3."

**21. `double`** · reveal
- Screen: the line morphs to "∡APG = 2(∡2 + ∡3)" (habit c).
- Learn: "That is two copies of ∡2 + ∡3."
- Teach: "∡APG = 2(∡2 + ∡3)."

**22. `two-x`** · reveal
- Screen: ∡2 and ∡3 flash together: they fill the teal angle x between the mirrors; "∡2 + ∡3 = x" writes, then the line morphs to "∡APG = 2x", x flying from it (habit c).
- Learn: "∡2 and ∡3 together fill the angle between the mirrors, x. So ∡APG = 2x: the turn is twice the angle between the mirrors."
- Teach: "∡APG = 2x."

**23. `isometry`** · reveal
- Screen: three collinear points on a segment through A rotate with the triangle and stay collinear; side pairs flash.
- Learn: "A rotation is two reflections, so it is an isometry: it keeps distances and angles, and points on a line stay on a line."
- Teach: "Every rotation is an isometry."

**24. `order`** · reveal
- Screen: the triangle folds through ℓ₂ first, then ℓ₁; its image lands 120° the other way round P, with a pink arc the other way.
- Learn: "Swap the order of the mirrors and the turn reverses: 120° the other way round. The turn goes from the first mirror toward the second."
- Teach: "Swapping the mirrors reverses the turn."

**25. `your-turn`** · guess · YOUR TURN
- Screen: your-turn world: ℓ₁ horizontal and ℓ₂ vertical, meeting at P with a right-angle square; segment NO draws; it folds through ℓ₁ (gold) and then ℓ₂ (pink) to N′O′.
- Learn: "Here the mirrors are perpendicular. NO is reflected through ℓ₁, then ℓ₂, to N′O′. What is the magnitude of this rotation? Pick one below."
- Teach: "Your turn: pick the magnitude."
- Interaction: `W.options` ids `a90` "90°", `a180` "180°", `a45` "45°", `markWrong: true`. Right `clickSel('[data-opt="a180"]')`. Wrong `clickSel('[data-opt="a90"]')`.
- After: a pink arc ∡NPN′ draws, a straight angle, "180°"; `a180` framed blue; ✓ or ✗.
  - right: "Yes, 180°. The mirrors meet at 90°, and the turn is twice that: a half-turn. N′ is straight across P from N."
  - a90: "90° is the angle between the mirrors. The turn is twice that, 180°: N′ is straight across P from N."
  - a45: "The turn is never less than the angle between the mirrors: it is twice it, so 2 × 90° = 180°."
  - Teach after: "Magnitude 180°: a half-turn."

**26. `your-turn-why`** · reveal
- Screen: N, P, N′ and O, P, O′ light up as two straight lines through P.
- Learn: "A 180° rotation is a half-turn: each point lands straight across the center from where it started, just as far away."
- Teach: "Half-turn: each point straight across P."

**27. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the tortoises; ℓ₁ and ℓ₂ cross at P at right angles; the top tortoise folds twice and lands on the bottom one; "2 × 90° = 180°" writes.
- Learn: "The tortoises: two mirrors at right angles through P give a turn of 2 × 90° = 180°. The bottom tortoise is a half-turn image."
- Teach: "Tortoises: a half-turn about P."

**28. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: "Rotation: the composite of two reflections through intersecting lines; a turn about their crossing point, the center." / "Magnitude: twice the angle between the mirrors, ∡APG = 2x." / "Every rotation is an isometry."
- Learn: "Keep these: a rotation is two reflections through crossing mirrors, its turn is twice their angle, and it keeps every distance."
- Teach: "Takeaway: rotation, center, magnitude 2x."

**29. `teaser`** · scene · TEASER
- Screen: the list fades; two horses draw on, one upside down, and a card with two riders slides in beside them.
- Learn: "Next: an old puzzle with two horses and two riders. One horse looks like a turned copy of the other. Are the two horses congruent?"
- Teach: "Next: Congruence and Isometries."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `which-move` | guess | `W.options` | `clickSel('[data-opt="turn"]')` | `clickSel('[data-opt="fold"]')` |
| `pin-guess` | guess | `CH8.pointGuess` | `tapWorld([0, 0])` | `tapWorld([0, 2.4])` |
| `turn-tracing` | explore | `AN.fan.drag` | `drag` the head dot from heading 51° to 231° (via 140°) | — |
| `crossing` | guess | `W.options` | `clickSel('[data-opt="turn"]')` | `clickSel('[data-opt="slide"]')` |
| `guess-angle` | guess | `W.options` | `clickSel('[data-opt="a120"]')` | `clickSel('[data-opt="a60"]')` |
| `turn-mirror` | explore | `AN.fan.drag`, `W.dragPoint` | `drag` the ℓ₂ dot to heading 40°, A to (3.5, −1.5) | — |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="a180"]')` | `clickSel('[data-opt="a90"]')` |

**Habits.**
- (a) Why the turn is 2x: `need` (17, need and idea), then do `halves`, `sum`, `swap`, `double`, `two-x`. One added beat.
- (b) Tint list above; drafted captions tint at most 3 symbols (`two-x` tints x twice and ∡APG once).
- (c) Steps, one per beat: `swap` ∡1 + ∡2 + ∡3 + ∡4 → ∡2 + ∡2 + ∡3 + ∡3 (∡2 flies from "∡1 = ∡2", ∡3 from "∡3 = ∡4", `extra: ['eq12', 'eq34']`); `double` → 2(∡2 + ∡3) (the repeated terms merge); `two-x` → 2x (x flies from "∡2 + ∡3 = x", `extra: ['eqx']`).
- (d) Live: `turn-tracing` (the tracing turns; the pink arc reads the turn); `turn-mirror` (ℓ₂ turns, the triangle moves; △DEF, △GHI, x and ∡APG update).

**Teacher's guide.**
- Concepts and how they are covered: a turn about a fixed point (`which-move`…`rotation-image`); a rotation as two reflections through crossing lines (`crossing`, `two-folds`, `definition`); center and magnitude (`same-angle`, `center-magnitude`, `circles`); magnitude twice the mirror angle, by guess, drag and the guided reason (`guess-angle`…`two-x`); rotations are isometries (`isometry`); order reverses the turn (`order`); perpendicular mirrors give a half-turn (`your-turn`, `resolve`).
- Examples: the tortoises; △ABC with mirrors at 60°; segment NO with perpendicular mirrors.
- Where students go wrong: taking the magnitude to be the mirror angle itself (60° instead of 120°; 90° instead of 180°); pinning the tracing at the figure's own middle; thinking a fold over a horizontal line can stand in for a half-turn (it leaves the facing unchanged); forgetting that the order of the mirrors sets the direction of the turn.
- Background: a pinned tracing is the classic hands-on way to see a rotation, and students can do it with real tracing paper. The halving argument shown assumes A lies within the angle x just outside ℓ₁, so that the four angles sit side by side; other placements give the same turn, measured with directions. Follow-ups: rotate A-B-C through two crossing mirrors and say what is kept; find the mirrors for a given 90° rotation (two lines through the center, 45° apart); a child on a swing turns about the top bar: trace the seat at two moments and find two mirrors that carry one onto the other.

---
### 3.5 `08-5-congruence-and-isometries` — "Congruence and Isometries"

**From the source (our words).**
- Opening scene: an old puzzle of two drawings: drawing A shows two horses, drawing B two riders; place B on A so that each rider sits astride a horse. From the spacing it looks impossible, yet it can be done.
- The two horses look as if one were a rotation image of the other, which would make them congruent; but congruence has been defined only for polygons, and horses are not polygons. Definition: two figures are congruent if there is an isometry such that one is the image of the other.
- For △ABC and △DEF: reflections, and so translations and rotations, are isometries, and any composite of reflections is an isometry. A recipe: ℓ₁ is the perpendicular bisector of AD; reflect △ABC to △DB′C′. ℓ₂ is the perpendicular bisector of EB′; reflect to △DEC″. ℓ₃ is the perpendicular bisector of FC″; reflect to △DEF. The composite through ℓ₁, ℓ₂, ℓ₃ carries △ABC onto △DEF.
- Problems used: congruent polygons A, B, C, D related by a reflection, a translation and a rotation; is there an isometry carrying A onto D? ∠B the reflection of ∠A through ℓ₁, ∠C of ∠B through ℓ₂: is ∠A ≅ ∠C, and what about their measures? True or false by the new definition: any two points, any two segments, any two lines are congruent. Two traced figures where two mirrors suffice (the composite is a rotation, with a center).
- Not used: the puzzle's actual drawings and its solution (not described in the text; Decision D10); the correspondence problems for ABCDE (figures lost).

**Arc.** Hook: are the two horses congruent, though they are not polygons (resolved in `resolve`: a half-turn about O, an isometry, carries one horse onto the other, so they are congruent by the new definition; the riders' trick depends on how the original horses are drawn, so it is set aside and said so). Confession: `confess` (the lesson called the horses congruent before its definition allowed it). Your turn: `your-turn` (tempting "any two segments: true"). Takeaway: `takeaway`. Teaser: a face and its mirror halves.

**Colors and tint.** ℓ₁ lavender, ℓ₂ violet, ℓ₃ teal (no teal distances in this lesson); first image △DB′C′ gold; second image △DEC″ pink; △ABC and the target △DEF white, with matching white ticks; the half-turn arc in the hook pink; drawing cards grey frames.
`tint: [['ℓ₁', LAV, 'text'], ['\\ell_1', LAV, 'tex'], ['ℓ₂', PERI, 'text'], ['\\ell_2', PERI, 'tex'], ['ℓ₃', TEAL, 'text'], ['\\ell_3', TEAL, 'tex']]`.

**World.**
- Drawings `[-5, -4.4, 10.8, 4.4]`: card A (grey frame `[-4.5, -4.2, 4.5, 4.2]`): a horse (our own line art: head, mane, body, four legs, tail; 3.6 long) centered (0, 1.9) facing right, and its half-turn about O (0, 0) centered (0, −1.9), upside down, facing left. Card B (grey frame `[5.5, -4.2, 10.5, 4.2]`): a rider (seated figure, legs apart as if astride) centered (8, 2) and its half-turn about (8, 0). On a narrow stage card B sits below card A (`[-5, -13, 5, 4.4]`).
- Pentagons `[-11, -2, 7, 5]` (chosen by us): pentagon A with vertices (−10.4, −1), (−8.8, −1), (−8.4, 0.2), (−9.6, 1), (−10.8, 0.2); B its reflection through the vertical line x = −6.2; C = B slid right by 4.6; D = C turned 90° clockwise about (4.6, 0.2).
- Triangles `[-7, -5, 6.5, 3]`: A (−5.6, 1.8), B (−1.6, 0.6), C (−4.8, −1.0); D (1.885, −3.598), E (5.003, −0.82), F (1.427, −0.722) (AB = DE = 4.18, BC = EF = 3.58, AC = DF = 2.91; △DEF is turned over relative to △ABC). ℓ₁ = perpendicular bisector of AD (through (−1.857, −0.899)); B′ (−0.516, −0.181), C′ (−1.024, −3.723). ℓ₂ = perpendicular bisector of B′E (through (2.243, −0.501) and D); C″ (4.689, −4.384). ℓ₃ = perpendicular bisector of C″F (through D and E).
- Drag: a white dot at D slides △DEF (bounds `[0.5, -4.2, 3.5, -2]`); a white dot at F turns △DEF about D (heading range ±40° from its start).
- Angles `[-6, -3.5, 6, 3.5]`: ∠A at (−4.5, −1) opening 50°; ℓ₁ and ℓ₂ two crossing lines; ∠B its reflection through ℓ₁, ∠C ∠B's reflection through ℓ₂ (chosen by us).
- Your turn: points, segments of lengths 2 and 3.4, lines (a crossing pair and a parallel pair), small figures beside the sorter.

**Beats.**

**2. `horses`** · scene · HOOK
- Screen: card A frames in; the top horse draws on, then the upside-down horse; card B frames in with its two riders.
- Learn: "An old puzzle. Drawing A has two horses, one upside down. Drawing B has two riders. The task: put each rider on a horse."
- Teach: "An old puzzle: two horses, two riders."

**3. `riders`** · reveal
- Screen: card B slides over card A as is; the riders hang in the air between the horses; it slides back.
- Learn: "Lay drawing B on drawing A so each rider sits astride a horse. From the spacing it looks impossible. First, a simpler question."
- Teach: "Lay B on A: each rider on a horse."

**4. `which-move`** · guess
- Screen: card B fades; a grey tracing of the top horse.
- Learn: "First, the horses. One looks like a moved copy of the other. Which move carries the top horse onto the bottom one? Pick one below."
- Teach: "Pick the move from horse to horse."
- Interaction: `W.options` ids `slide` "A slide", `turn` "A half-turn", `fold` "A fold over a line". Right `clickSel('[data-opt="turn"]')`. Wrong `clickSel('[data-opt="slide"]')`.
- After: the tracing turns 180° about O (pink arc) and lands; `turn` framed blue.
  - right: "Yes: turned half-way round about the middle point O, the tracing lands exactly on the bottom horse."
  - slide: "A slide keeps the horse right side up, but the bottom one is upside down. A half-turn about O carries it there."
  - fold: "A fold over a horizontal line turns it upside down but keeps it facing right. A half-turn makes it face left as well."
  - Teach after: "A half-turn about O."

**5. `half-turn`** · reveal
- Screen: the pink arc stays; O writes.
- Learn: "So the bottom horse is a rotation image of the top one. A rotation keeps every distance, so the two horses must be congruent."
- Teach: "So the horses are congruent?"

**6. `confess`** · pause · CONFESSION
- Screen: a small polygon with ticked sides and arced angles appears beside the horses; the horse outlines flash grey.
- Learn: "I have to confess: I called the horses congruent too soon. Our definition covers only polygons, matched side for side and angle for angle."
- Teach: "Our definition only covers polygons."

**7. `definition`** · card
- Screen: `CH8.card` title "Congruent figures", text "Two figures are congruent if some isometry carries one of them exactly onto the other."
- Learn: "So here is a meaning that works for any figure: two figures are congruent if some isometry makes one the image of the other."
- Teach: "New definition of congruent figures."

**8. `why-definition`** · reveal
- Screen: the half-turn replays; a few matching pairs of distances on the two horses flash with equal labels.
- Learn: "It fits the everyday idea: an isometry keeps every distance and angle, so it carries a figure onto an exact copy, curved or not."
- Teach: "An isometry makes an exact copy."

**9. `agrees`** · reveal
- Screen: a triangle and its reflection with matching ticks; the old name "S.S.S." and the theorem name "Isometry Triangle Theorem" write beside them.
- Learn: "For triangles, nothing changes: by the Isometry Triangle Theorem, a triangle and its isometry image are congruent in the old sense too."
- Teach: "For triangles, the meanings agree."

**10. `kinds`** · reveal
- Screen: three small icons: a fold, a slide, a turn; then a chain of folds.
- Learn: "The isometries we know: reflections, translations and rotations, and any composite of reflections, since each reflection keeps distance."
- Teach: "Reflections, translations, rotations, composites."

**11. `name-moves`** · guess
- Screen: pentagon world: four congruent pentagons A, B, C, D in a row; a sorter with three boxes.
- Learn: "Each pentagon is an image of the one before it. Sort the moves: which one is a reflection, which a translation, which a rotation?"
- Teach: "Sort each move into its kind."
- Interaction: `W.sorter` bins `refl` "Reflection", `trans` "Translation", `rot` "Rotation"; cards `ab` "A to B", `bc` "B to C", `cd` "C to D". Right: `ab` → `refl`, `bc` → `trans`, `cd` → `rot`. Wrong: `ab` → `trans`, `bc` → `refl`, `cd` → `rot`.
- After: each move replays over its pair (fold, slide, turn); cards in the right box framed blue.
  - right: "Right. A flips over a line onto B, B slides onto C, and C turns about a point onto D."
  - `ab` not in Reflection: "B faces the other way from A, so A was flipped: A to B is a reflection."
  - `bc` not in Translation: "B and C face the same way and only their place differs: B to C is a slide, a translation."
  - `cd` not in Rotation: "D is C turned a quarter way round a point: C to D is a rotation."
  - Teach after: "Reflection, translation, rotation."

**12. `a-to-d`** · guess
- Screen: pentagons A and D pulse.
- Learn: "Is there an isometry through which D is the image of A? Pick one below."
- Teach: "Pick: is D an isometry image of A?"
- Interaction: `W.options` ids `yes` "Yes: do the three moves in a row", `no` "No: no single move does it". Right `clickSel('[data-opt="yes"]')`. Wrong `clickSel('[data-opt="no"]')`.
- After: A goes through the three moves in turn and lands on D; `yes` framed blue.
  - right: "Yes. Each move keeps distance, so the three in a row do too: their composite is an isometry, and A ≅ D."
  - no: "No single fold, slide or turn may do it, but the composite of all three does, and it keeps every distance. So A ≅ D."
  - Teach after: "Yes: the composite, so A ≅ D."

**13. `triangles`** · reveal
- Screen: triangle world: △ABC and △DEF draw with matching white ticks (one, two, three).
- Learn: "Two triangles with matching sides. By the new meaning they are congruent if some isometry carries △ABC onto △DEF. Let's find one."
- Teach: "Find an isometry from △ABC to △DEF."

**14. `need`** · pause
- Screen: A and D pulse; a grey dashed segment AD draws; a grey "?" mirror.
- Learn: "We will use only reflections, one at a time. First, A has to land on D. Which mirror sends A to D?"
- Teach: "Goal: a mirror that sends A to D."

**15. `idea`** · guess
- Screen: as before.
- Learn: "Pick the mirror that reflects A onto D."
- Teach: "Pick the mirror for A → D."
- Interaction: `W.options` ids `pb` "The perpendicular bisector of AD", `ad` "The line AD itself", `any` "Any line between A and D". Right `clickSel('[data-opt="pb"]')`. Wrong `clickSel('[data-opt="ad"]')`.
- After: `pb` framed blue; ℓ₁ draws lavender through the midpoint of AD at right angles.
  - right: "Yes. By the definition of a reflection, D is A's image exactly when the mirror is the perpendicular bisector of AD."
  - ad: "A point on the mirror is its own image, so A would stay put. The mirror must be the perpendicular bisector of AD."
  - any: "Most lines between them send A somewhere else. Only the perpendicular bisector of AD sends A exactly to D."
  - Teach after: "ℓ₁: the perpendicular bisector of AD."

**16. `first`** · reveal
- Screen: △ABC folds through ℓ₁ into △DB′C′ (gold); A lands on D.
- Learn: "Reflect △ABC through ℓ₁. A lands on D, and B and C land at B′ and C′."
- Teach: "Reflect through ℓ₁: △DB′C′."

**17. `second`** · reveal
- Screen: B′ and E pulse; ℓ₂ (violet) draws as the perpendicular bisector of B′E and passes through D; △DB′C′ folds through ℓ₂ into △DEC″ (pink); D does not move.
- Learn: "Next, B′ must reach E. Use ℓ₂, the perpendicular bisector of B′E. D is as far from B′ as from E, so ℓ₂ passes D and D stays."
- Teach: "ℓ₂ bisects B′E: △DEC″."

**18. `third`** · reveal
- Screen: C″ and F pulse; ℓ₃ (teal) draws as the perpendicular bisector of C″F, through D and E; △DEC″ folds through ℓ₃ onto △DEF exactly.
- Learn: "Last, C″ must reach F. ℓ₃, the perpendicular bisector of C″F, passes through D and E, so they stay, and the triangle lands on △DEF."
- Teach: "ℓ₃ bisects C″F: △DEF."

**19. `composite`** · reveal
- Screen: the three folds replay in one run; the three mirrors stay.
- Learn: "So the composite of reflections through ℓ₁, ℓ₂ and ℓ₃ is an isometry carrying △ABC onto △DEF: they are congruent in the new sense too."
- Teach: "Three reflections: △ABC ≅ △DEF."

**20. `fewer`** · reveal
- Screen: a second pair of triangles (△DEF turned 70° about a point instead): after two folds C″ already sits on F, so ℓ₃ is not needed; the two mirrors meet at a point, which pulses as the center.
- Learn: "Sometimes C″ lands on F already, and two mirrors do. Their composite is a rotation if they cross, a translation if they are parallel."
- Teach: "Two mirrors: a rotation or a translation."

**21. `move-def`** · explore
- Screen: back to △ABC and △DEF; white dots at D and F; the three mirrors and the images follow live; readout "mirrors used: 3".
- Learn: "Move △DEF: drag its white dot at D to slide it, and its white dot at F to turn it. The recipe finds new mirrors every time."
- Teach: "Drag △DEF by its two white dots."
- Do: `W.dragPoint` D (slides △DEF rigidly, bounds above); `AN.fan.drag` about D through F (turns △DEF; range ±40°); ℓ₁, ℓ₂, ℓ₃ recomputed every frame by `CH8.perpBisector`; a mirror is skipped (and the readout drops) when the point already sits on its target within 0.05.
- Done: both dots dragged (counter 0/2).

**22. `angles`** · guess
- Screen: angle world: ∠A; it folds through ℓ₁ to ∠B (gold), and ∠B through ℓ₂ to ∠C (pink).
- Learn: "∠B is the reflection of ∠A through ℓ₁, and ∠C the reflection of ∠B through ℓ₂. Must ∠A ≅ ∠C? Pick one below."
- Teach: "Pick: must ∠A ≅ ∠C?"
- Interaction: `W.options` ids `yes` "Yes, and their measures are equal", `par` "Only if ℓ₁ and ℓ₂ are parallel", `no` "No: ∠C is not a reflection of ∠A". Right `clickSel('[data-opt="yes"]')`. Wrong `clickSel('[data-opt="no"]')`.
- After: ∠A, ∠B and ∠C get matching arcs with equal measures; `yes` framed blue.
  - right: "Yes. The two reflections make one isometry carrying ∠A onto ∠C, so ∠A ≅ ∠C, and an isometry keeps angle measure."
  - no: "True, no single mirror does it. But the composite of the two reflections is an isometry, so ∠A ≅ ∠C."
  - par: "Crossing or parallel, two reflections make an isometry. So ∠A ≅ ∠C, and they have equal measures."
  - Teach after: "∠A ≅ ∠C, equal measures."

**23. `your-turn`** · guess · YOUR TURN
- Screen: small figures: two points; two segments of different lengths; two lines.
- Learn: "Use the new meaning of congruent. Sort each statement: true or false?"
- Teach: "Your turn: sort true or false."
- Interaction: `W.sorter` bins `t` "True", `f` "False", `markWrong: true`; cards `pts` "Any two points are congruent.", `segs` "Any two segments are congruent.", `lines` "Any two lines are congruent.". Right: `pts` → `t`, `segs` → `f`, `lines` → `t`. Wrong: `segs` → `t`, the others right.
- After: cards in the right box framed blue; ✓ or ✗ on each card.
  - right: "Right. Points and lines can always be moved onto each other. Segments only when they are equally long."
  - `segs` in True: "Tempting, but an isometry keeps distance: a segment 2 long can never land on one 3.4 long."
  - `pts` in False: "Slide one point onto the other: a translation, an isometry. Any two points are congruent."
  - `lines` in False: "Any line can be reflected onto any other one. So any two lines are congruent."
  - Teach after: "Points: true. Segments: false. Lines: true."

**24. `your-turn-why`** · reveal
- Screen: the two segments: one slides toward the other and overhangs it; their lengths flash.
- Learn: "Segments: every isometry keeps length, so a short segment never lands on a longer one. Two segments are congruent only if equally long."
- Teach: "Segments need equal lengths."

**25. `your-turn-why-2`** · reveal
- Screen: a point slides onto another; a line reflects onto a crossing line through the bisector of their angle, and onto a parallel line through the line midway between.
- Learn: "Any point slides onto any other. A line reflects onto any crossing line through their angle's bisector, or onto a parallel through the midline."
- Teach: "Points slide; lines reflect onto lines."

**26. `resolve`** · reveal · HOOK RESOLVED
- Screen: card A returns; the half-turn about O replays and both horses flash with matching distance labels; card B fades.
- Learn: "The horses: a half-turn about O, an isometry, carries one onto the other, so they are congruent. The riders' trick needs special drawings."
- Teach: "The horses are congruent: a half-turn."

**27. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: "Two figures are congruent if some isometry makes one the image of the other." / "Reflections, translations, rotations and their composites are isometries." / "To match two congruent triangles, reflect one vertex at a time through perpendicular bisectors."
- Learn: "Keep these: the new meaning of congruent, the isometries we know, and the three-mirror recipe for matching congruent triangles."
- Teach: "Takeaway: congruence by isometry."

**28. `teaser`** · scene · TEASER
- Screen: the list fades; a line-art face draws on, and a vertical dashed line down its middle.
- Learn: "Next: a face, and a line down its middle. Is the left half the mirror image of the right half?"
- Teach: "Next: Symmetry."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `which-move` | guess | `W.options` | `clickSel('[data-opt="turn"]')` | `clickSel('[data-opt="slide"]')` |
| `name-moves` | guess | `W.sorter` | `ab` → `refl`, `bc` → `trans`, `cd` → `rot` | `ab` → `trans`, `bc` → `refl`, `cd` → `rot` |
| `a-to-d` | guess | `W.options` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `idea` | guess | `W.options` | `clickSel('[data-opt="pb"]')` | `clickSel('[data-opt="ad"]')` |
| `move-def` | explore | `W.dragPoint`, `AN.fan.drag` | `drag` D to (2.6, −3.2), the F dot by +25° | — |
| `angles` | guess | `W.options` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `your-turn` | guess (your turn) | `W.sorter` | `pts` → `t`, `segs` → `f`, `lines` → `t` | `segs` → `t` |

**Habits.**
- (a) The recipe: `need` (14), `idea` (15, guess), then do `first`, `second`, `third`. Two added beats.
- (b) Tint list above; drafted captions tint at most 2 symbols.
- (c) No equations are rewritten in this lesson.
- (d) Live: `move-def` (△DEF slides and turns; the three mirrors, the images and the mirror count update).

**Teacher's guide.**
- Concepts and how they are covered: the need for a wider meaning of congruent (`half-turn`, `confess`); the definition (`definition`, `why-definition`, `agrees`); the isometries known so far and composites (`kinds`, `name-moves`, `a-to-d`); matching two congruent triangles with at most three reflections (`triangles`…`move-def`); congruent angles have equal measures (`angles`); points, segments and lines (`your-turn`).
- Examples: the horses; four pentagons; △ABC and △DEF with three mirrors; ∠A, ∠B, ∠C.
- Where students go wrong: thinking two figures are congruent only if a single fold, slide or turn relates them; choosing the line AD as the first mirror; thinking a triangle that is turned over cannot be matched by moves (the recipe matches it with three reflections); calling any two segments congruent.
- Background: the puzzle is from Martin Scheerer's article "Problem-Solving" in Scientific American (April 1963); in its classic form the riders' card is laid across the horses turned a quarter of the way round, so that each horse's front joins the other's back. Our drawings are not built for that trick, so the lesson sets it aside and says so; a class can look up the classic drawings and try them. Every isometry of the plane is a composite of at most three reflections; two suffice when the two figures face the same way. Follow-ups: trace two congruent quadrilaterals and find the mirrors; find the center of a rotation relating two figures (where the two mirrors cross).

---
### 3.6 `08-6-symmetry` — "Symmetry"

**From the source (our words).**
- Opening scene: photographs of a face. The left side of a face is close to the mirror image of the right side, but not exactly: two composite pictures, each made by joining one side of the face with its own reflection, look like two different people.
- A vertical line down the middle of each composite gives every point on one side an image point on the other. Definition: a figure has reflection symmetry with respect to a line if it coincides with its reflection image through the line (biologists say bilateral symmetry). Test: fold along the line and see whether the halves coincide.
- An isosceles triangle ABC with AC = BC is symmetric about the line through C and the midpoint M of AB. A parallelogram has no reflection symmetry but has rotation symmetry: it coincides with its rotation image about a point (the center of the symmetry); turned 180° about O, each vertex falls on the opposite one (D on B). A regular pentagon coincides with its image turned 72° or 144° either way about its center.
- Problems used: which of three lines through the midpoint of AB are lines of symmetry, and how many a segment has; the equilateral triangle's three lines; letters of the alphabet (A a vertical line, B a horizontal line, Z rotation symmetry; which others); a kaleidoscope with mirrors at 60° showing a toy monkey's face and five images (how many lines of symmetry; rotation symmetry?); can a triangle have rotation symmetry?
- Not used: the photographs (a line-art face of our own stands in; no real person is shown); the snowflake, galaxy and cartoon photographs (guide); the figures to complete (lost); the quadrilateral "possible or not" problems other than the triangle (guide follow-ups).

**Arc.** Hook: is a face its own mirror image (resolved in `resolve`: a real face nearly, not exactly, has reflection symmetry; each composite has it exactly). No confession: nothing is taken back. Your turn: `your-turn` (tempting "any isosceles one"). Takeaway: `takeaway`. Teaser: the next chapter's first scene, a plan to redraw the country as thirty-eight states.

**Colors and tint.** Lines of symmetry lavender (the kaleidoscope's second mirror violet); reflected copies and mirrored halves gold; turned copies and turn arcs pink; CA = CB teal; the face, the figures and the letters white; candidate lines grey until judged.
`tint: [['CA', TEAL], ['CB', TEAL]]`.

**World.**
- Faces `[-10, -4, 10, 4]` (narrow stage: stacked, `[-4, -13, 4, 4]`): the face (our line art, 4.4 wide, 6 tall) centered (0, 0): hair parted left of center, the left eyebrow 0.25 higher, the nose tip 0.15 right of center, the right mouth corner 0.2 higher, the left ear a little larger. The middle line x = 0 (lavender dashed). Composite L (left half + its mirror image, gold) centered (−6.2, 0); composite R (right half + its mirror image, gold) centered (6.2, 0).
- Isosceles `[-4, -2.5, 4, 4]`: A (−2.5, −1.5), B (2.5, −1.5), C (0, 2.8), M (0, −1.5); N (−1.25, 0.65) the midpoint of AC. Candidate lines (grey, extended past the triangle): `cm` the line CM, `bn` the line BN, `top` the horizontal line through C. Drag: C moves on x = 0 (y in [0.5, 3.6]); B moves on the base line (x in [1, 3.8]) with A = (−B.x, −1.5).
- Segment `[-4, -3, 4, 3]`: A (−2.5, 0), B (2.5, 0); lines through the midpoint: along AB, perpendicular to it, and one at 50°.
- Equilateral `[-4, -3, 4, 3.5]`: side 4.4, centered at (0, 0), one side horizontal.
- Parallelogram `[-4, -2.6, 4, 2.6]`: A (−3, −1.5), B (1.5, −1.5), C (3, 1.5), D (−1.5, 1.5); O (0, 0). Drag: B moves (bounds `[0, -2.2, 3, -0.8]`), D = the point opposite B through O; A and C stay.
- Pentagon `[-3.5, -3.2, 3.5, 3.4]`: regular, center O (0, 0), radius 2.6, one vertex at the top.
- Letters `[-6, -2, 6, 2]`: block letters A, B, Z (1.6 wide, 2.4 tall) centered at x = −4, 0, 4.
- Kaleidoscope `[-4, -4, 4, 4]`: mirrors from O at headings 0° (lavender) and 60° (violet); a small toy-monkey face of our own (round face, ears, eyes, smile; one ear tuft so its mirror image differs) centered at radius 2.4, heading 30°; its five images at headings 90°, 150°, 210°, 270°, 330° (alternately reflected and turned copies).

**Beats.**

**2. `face`** · scene · HOOK
- Screen: the face draws on stroke by stroke; a lavender dashed line draws down its middle.
- Learn: "A face, with a line down its middle. The left half looks a lot like the mirror image of the right half. But is it exactly?"
- Teach: "A face and a line down its middle."

**3. `halves`** · guess
- Screen: the left half and the right half each flash in turn.
- Learn: "Make one face from the left half and its mirror image, and another from the right half and its mirror image. Will they match? Pick one below."
- Teach: "Pick: same face or two different faces?"
- Interaction: `W.options` ids `same` "The same face", `diff` "Two different faces". Right `clickSel('[data-opt="diff"]')`. Wrong `clickSel('[data-opt="same"]')`.
- After: the composites build (see `composites`); `diff` framed blue.
  - right: "Yes, two different faces. A real face is only close to its own mirror image, so each half tells a different story."
  - same: "Look: the eyebrows, the part in the hair and the mouth differ. A real face is only close to its mirror image, not exactly."
  - Teach after: "Two different faces."

**4. `composites`** · reveal
- Screen: the left half slides to (−6.2, 0) and its gold mirror copy folds out beside it; the same with the right half at (6.2, 0); the differing features pulse in pairs.
- Learn: "Left half plus its mirror image, and right half plus its mirror image: two faces that look like different people."
- Teach: "Two composites from one face."

**5. `why-differ`** · reveal
- Screen: on the real face, the two eyebrows and the two mouth corners get short white level lines showing the difference in height.
- Learn: "The small differences between the two sides of the real face get doubled in each composite, one way or the other."
- Teach: "Small differences, doubled."

**6. `coincide`** · reveal
- Screen: composite L folds over its own middle line; every stroke lands on a stroke (a quick pulse); dashed grey segments join a few points to their images.
- Learn: "Each composite, though, lands exactly on its own reflection through its middle line: every point has its image on the other side."
- Teach: "A composite coincides with its reflection."

**7. `definition`** · card
- Screen: `CH8.card` title "Reflection symmetry", text "A figure has reflection symmetry about a line if reflecting it through that line lands it exactly on itself."
- Learn: "That is reflection symmetry, and the line is a line of symmetry. Biologists call it bilateral symmetry: two matching sides."
- Teach: "Reflection symmetry; line of symmetry."

**8. `fold-test`** · reveal
- Screen: the real face folds along its middle line: the eyebrows and mouth corners miss (grey flashes); composite R folds: everything lands.
- Learn: "A quick test: fold along the line and see whether the halves coincide. The real face fails, just barely. The composites pass."
- Teach: "Fold test: do the halves coincide?"

**9. `isosceles`** · guess
- Screen: isosceles world: △ABC with AC and BC ticked equal; three grey candidate lines.
- Learn: "Triangle ABC has AC = BC. Tap the line that is a line of symmetry for the triangle."
- Teach: "Tap the triangle's line of symmetry."
- Interaction: `W.choice` items `cm`, `bn`, `top` (the lines; hit strips 0.5 wide that do not overlap inside the frame). Right `cm` `tapWorld([0, 0.6])`. Wrong `bn` `tapWorld([1.375, -0.855])`.
- After: a gold copy of the triangle folds over the tapped line first (yellow line), then over CM (lavender); over CM it coincides; `cm` drawn lavender, framed blue; ✓ on a right pick.
  - right: "Yes: the line through C and the midpoint M of AB. Folded over it, the triangle lands on itself."
  - bn: "It runs from a corner to the middle of the opposite side, but folded over it, A misses C. Only CM works here."
  - top: "Folded over that line, the triangle lands upside down above itself. The line through C and M is the one."
  - Teach after: "CM is the line of symmetry."

**10. `isosceles-why`** · reveal
- Screen: CA and CB turn teal; MA and MB get ticks; CM gets a right-angle square at M.
- Learn: "C is as far from A as from B, and so is M. By the Equidistant Points Theorem, CM is the perpendicular bisector of AB: A and B swap."
- Teach: "CM bisects AB at right angles."

**11. `isosceles-drag`** · explore
- Screen: white dots at C and B; the gold reflected copy over CM follows live; teal readouts CA and CB.
- Learn: "Drag C up and down, and B along the base. The triangle stays isosceles, and its reflection over CM still lands on it."
- Teach: "Drag C and B; watch the reflected copy."
- Do: `W.dragPoint` C (vertical, y in [0.5, 3.6]); `W.dragPoint` B (horizontal, x in [1, 3.8]), A mirrored; the gold copy by `CH8.reflect` through CM; teal readouts.
- Done: both dots dragged (counter 0/2).

**12. `segment`** · guess
- Screen: segment world: AB and three lines through its midpoint.
- Learn: "How many lines of symmetry does segment AB have, among lines in its plane? Pick one below."
- Teach: "Pick: how many lines of symmetry for AB?"
- Interaction: `W.options` ids `one` "1", `two` "2", `inf` "Infinitely many". Right `clickSel('[data-opt="two"]')`. Wrong `clickSel('[data-opt="one"]')`.
- After: AB folds over its perpendicular bisector (coincides), over the line containing it (every point is its own image: coincides), over the slanted line (misses); `two` framed blue.
  - right: "Yes, two: its perpendicular bisector, and the line AB itself, where every point is its own image."
  - one: "The perpendicular bisector, yes. But also the line through A and B: on the mirror, every point is its own image."
  - inf: "Only two lines work. A slanted line through the midpoint swings the segment off itself."
  - Teach after: "Two: the bisector and line AB."

**13. `equilateral`** · reveal
- Screen: equilateral world: the triangle folds over each of three lines in turn, each from a corner to the middle of the opposite side.
- Learn: "An equilateral triangle has three lines of symmetry: each one runs from a corner to the midpoint of the opposite side."
- Teach: "Equilateral triangle: three lines."

**14. `parallelogram`** · guess
- Screen: parallelogram world: ABCD.
- Learn: "Which line is a line of symmetry for parallelogram ABCD? Pick one below."
- Teach: "Pick the parallelogram's line of symmetry."
- Interaction: `W.options` ids `diag` "A diagonal, such as AC", `mid` "Line through the midpoints of AB and CD", `none` "No line at all". Right `clickSel('[data-opt="none"]')`. Wrong `clickSel('[data-opt="diag"]')`.
- After: gold copies fold over AC and over the midline; both miss (grey flashes); `none` framed blue.
  - right: "Right: no fold lands this parallelogram on itself. A rectangle or a rhombus would have lines; this one has none."
  - diag: "Folded over AC, B lands far from D: the sides next to A are not equal. No line works for this parallelogram."
  - mid: "Folded over that line, the slanted sides lean the wrong way. No line works for this parallelogram."
  - Teach after: "No line of symmetry."

**15. `center-guess`** · guess
- Screen: as before; a yellow crosshair.
- Learn: "Still, the parallelogram does land on itself another way: by a turn about one point. Tap where you think that point is."
- Teach: "Tap the point to turn it about."
- Interaction: `CH8.pointGuess` id `center`, bounds `[-3.5, -2, 3.5, 2]`, truth (0, 0), tol 0.4. Right `tapWorld([0, 0])`. Wrong `tapWorld([1.2, 0])`.
- After: diagonals AC and BD draw grey and cross at O (blue dot); ✓ beside a right pick.
  - right: "Yes, O, where the diagonals cross. Each diagonal is cut in half there."
  - other: "The point is where the diagonals cross: each diagonal has its midpoint there, O."
  - Teach after: "O, where the diagonals cross."

**16. `half-turn`** · reveal
- Screen: a pink copy turns 180° about O (pink arc); D falls on B, A on C; it coincides.
- Learn: "Turn the parallelogram 180° about O. Each corner falls on the opposite corner, D on B and A on C, and the figure coincides with itself."
- Teach: "A half-turn about O: it coincides."

**17. `rotation-symmetry`** · card
- Screen: `CH8.card` title "Rotation symmetry", text "A figure has rotation symmetry about a point if some turn about that point, short of a full turn, lands it exactly on itself."
- Learn: "That is rotation symmetry. The point, the center of the turn, is called the center of the symmetry."
- Teach: "Rotation symmetry; center of symmetry."

**18. `parallelogram-drag`** · explore
- Screen: a white dot at B; D follows (opposite through O); the pink half-turn copy follows live.
- Learn: "Drag B to reshape the parallelogram. Its half-turn copy about O keeps landing on it, because the diagonals always cut each other in half."
- Teach: "Drag B; watch the half-turn copy."
- Do: `W.dragPoint` B (bounds above); D = 2O − B; the pink copy = `CH8.turn(…, O, 180)`.
- Done: B moved at least 1 unit.

**19. `pentagon`** · reveal
- Screen: pentagon world: the regular pentagon; a pink copy turns 72° (arc) and coincides; then 144°; then 72° the other way.
- Learn: "A regular pentagon coincides with itself after a turn of 72° about its center, or 144°, either way. Five equal turns make 360°."
- Teach: "Pentagon: turns of 72° and 144°."

**20. `letters`** · reveal
- Screen: letters world: A folds over a vertical line, B over a horizontal line (both coincide, lines lavender); Z turns 180° about its middle (pink arc) and coincides.
- Learn: "Letters too: A has a vertical line of symmetry, B a horizontal one, and Z has rotation symmetry, a half-turn about its middle."
- Teach: "A: vertical line. B: horizontal. Z: half-turn."

**21. `letters-sort`** · guess
- Screen: a sorter with three boxes and six block-letter cards.
- Learn: "Sort these letters by their symmetry, as drawn in block capitals."
- Teach: "Sort each letter into its kind of symmetry."
- Interaction: `W.sorter` bins `vert` "Vertical line", `horiz` "Horizontal line", `turn` "Half-turn"; cards `M`, `U`, `E`, `D`, `N`, `S`. Right: `M`, `U` → `vert`; `E`, `D` → `horiz`; `N`, `S` → `turn`. Wrong: `N` → `vert`, the rest right.
- After: each letter does its move beside the sorter; cards in the right box framed blue.
  - right: "Right. M and U fold left to right, E and D fold top to bottom, and N and S coincide after a half-turn."
  - `N` in Vertical line: "Fold N left to right and its slant goes the wrong way. Turn it upside down, though, and it is N again."
  - `S` in a line box: "S fails both folds, but turned upside down it is still S: a half-turn."
  - other misplaced: "Try the fold or the half-turn on that letter: only one of the three makes it land on itself."
  - Teach after: "M U: vertical. E D: horizontal. N S: half-turn."

**22. `kaleidoscope`** · guess
- Screen: kaleidoscope world: two mirrors from O at 60°; a toy-monkey face between them; its five images appear in turn around O.
- Learn: "A kaleidoscope's two mirrors meet at 60°, and one monkey face shows up six times. How many lines of symmetry does the pattern have?"
- Teach: "Pick: how many lines of symmetry?"
- Interaction: `W.options` ids `two` "2", `three` "3", `six` "6". Right `clickSel('[data-opt="three"]')`. Wrong `clickSel('[data-opt="six"]')`.
- After: three lavender lines through O draw (headings 0°, 60°, 120°), each running right across the pattern; folds over each coincide; `three` framed blue.
  - right: "Yes, three. Each runs all the way through the center: the two mirrors and one more between the faces."
  - six: "You see six half-lines from the center, but each line runs right through it, so they pair up into three lines."
  - two: "The two mirrors, yes, and one more: the line at 120°, between two faces, works too. Three in all."
  - Teach after: "Three lines of symmetry."

**23. `kaleidoscope-why`** · reveal
- Screen: a pink copy of the pattern turns 120° about O and coincides; "2 × 60° = 120°" writes.
- Learn: "It has rotation symmetry too: a turn of 120° about the center. Two reflections in mirrors at 60° make a turn of twice that."
- Teach: "Also a 120° turn: twice 60°."

**24. `your-turn`** · guess · YOUR TURN
- Screen: three grey triangles: scalene, isosceles, equilateral.
- Learn: "Can a triangle have rotation symmetry? Pick one below."
- Teach: "Your turn: can a triangle have rotation symmetry?"
- Interaction: `W.options` ids `never` "No, never", `equi` "Yes, an equilateral one", `iso` "Yes, any isosceles one", `markWrong: true`. Right `clickSel('[data-opt="equi"]')`. Wrong `clickSel('[data-opt="iso"]')`.
- After: the equilateral triangle turns 120° about its center (pink) and coincides; the isosceles one turned 120° misses; `equi` framed blue; ✓ or ✗.
  - right: "Yes: an equilateral triangle coincides with itself after a turn of 120° about its center."
  - iso: "An isosceles triangle has a line of symmetry, but no turn short of a full circle lands it on itself, unless it is equilateral."
  - never: "Turn an equilateral triangle 120° about its center: each corner lands on the next one, and it coincides."
  - Teach after: "Yes: equilateral, a 120° turn."

**25. `your-turn-why`** · reveal
- Screen: the equilateral triangle's three corners get dots; a pink 120° arc moves each to the next; 360 ÷ 3 = 120 writes.
- Learn: "Its three corners are equally spaced around the center, a third of a full turn apart: 360° ÷ 3 = 120°."
- Teach: "Three equal turns of 120°."

**26. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the face and its two composites; the real face's fold test misses slightly; the composites' fold tests land.
- Learn: "The face nearly, but not exactly, has reflection symmetry. Each composite has it exactly, which is why they look a bit unreal."
- Teach: "Face: nearly symmetric. Composites: exactly."

**27. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: "Reflection symmetry: the figure coincides with its reflection through a line, a line of symmetry." / "Rotation symmetry: the figure coincides with its rotation image about a point, the center." / "Test with a fold or a turned tracing."
- Learn: "Keep these: a figure is symmetric when some reflection or rotation lands it exactly on itself. Fold it or turn it to test."
- Teach: "Takeaway: reflection and rotation symmetry."

**28. `teaser`** · scene · TEASER
- Screen: the list fades; a rough outline of a country draws on and splits into many regions.
- Learn: "Next: a plan to redraw the United States as thirty-eight states of more even size. How do you measure how big each state is?"
- Teach: "Next: Polygonal Regions and Area."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `halves` | guess | `W.options` | `clickSel('[data-opt="diff"]')` | `clickSel('[data-opt="same"]')` |
| `isosceles` | guess | `W.choice` | `tapWorld([0, 0.6])` | `tapWorld([1.375, -0.855])` |
| `isosceles-drag` | explore | `W.dragPoint` ×2 | `drag` C to (0, 1.4), B to (3.4, −1.5) | — |
| `segment` | guess | `W.options` | `clickSel('[data-opt="two"]')` | `clickSel('[data-opt="one"]')` |
| `parallelogram` | guess | `W.options` | `clickSel('[data-opt="none"]')` | `clickSel('[data-opt="diag"]')` |
| `center-guess` | guess | `CH8.pointGuess` | `tapWorld([0, 0])` | `tapWorld([1.2, 0])` |
| `parallelogram-drag` | explore | `W.dragPoint` | `drag` B from (1.5, −1.5) to (2.6, −1.2) | — |
| `letters-sort` | guess | `W.sorter` | `M`, `U` → `vert`; `E`, `D` → `horiz`; `N`, `S` → `turn` | `N` → `vert` |
| `kaleidoscope` | guess | `W.options` | `clickSel('[data-opt="three"]')` | `clickSel('[data-opt="six"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="equi"]')` | `clickSel('[data-opt="iso"]')` |

**Habits.**
- (a) None: this lesson has no construction or proof trick.
- (b) Tint list above (CA, CB teal in `isosceles-why` and `isosceles-drag` only).
- (c) No equations are rewritten in this lesson.
- (d) Live: `isosceles-drag` (C and B dragged; the reflected copy, CA and CB update); `parallelogram-drag` (B dragged; D and the half-turn copy update).

**Teacher's guide.**
- Concepts and how they are covered: reflection symmetry and the fold test (`face`…`fold-test`); the isosceles triangle's line (`isosceles`…`isosceles-drag`); counting lines (`segment`, `equilateral`, `parallelogram`); rotation symmetry and its center (`center-guess`…`parallelogram-drag`, `pentagon`); letters (`letters`, `letters-sort`); a kaleidoscope pattern (`kaleidoscope`, `kaleidoscope-why`); a triangle with rotation symmetry (`your-turn`).
- Examples: the face and its composites; △ABC with AC = BC; segment AB; the equilateral triangle; parallelogram ABCD; the regular pentagon; block letters; the kaleidoscope monkey.
- Where students go wrong: expecting a real face to be exactly symmetric; taking any line from a corner as a line of symmetry; forgetting that a segment's own line is a line of symmetry; thinking a parallelogram's diagonal is a line of symmetry; counting half-lines instead of lines; thinking every isosceles triangle has rotation symmetry.
- Background: the best-known composite photographs of this kind are of Edgar Allan Poe, from "Symmetry" by I. Bernal, W. C. Hamilton and J. S. Ricci (1972). Block letters vary with the typeface: in some fonts C, D, E, K have horizontal symmetry and H, I, O, X have both lines and a half-turn. Snowflakes have six lines and turns of 60°. Follow-ups: draw a quadrilateral with exactly one line of symmetry; one with rotation symmetry but no reflection symmetry; a rhombus with four lines of symmetry (only a square works).

---
## 4. Shared widgets needed

These parts are used by two or more Chapter 8 lessons and do not exist in shared code yet. They live in one new file, `lessons/shared/src/ch8.js`, exposing one global, `window.CH8`.

| Part | Used by |
| --- | --- |
| Pure helpers and motions (`reflect`, `turn`, `slide`, `perpBisector`, `meet`, `lineAngle`, `dist`, `side`, `foot`, `reflector`, `slider`, `turner`, `then`) | all six |
| `CH8.figure` (line-art figures with live images and fold, slide and turn arrivals) | all six |
| `CH8.mirror` (a named, clipped, possibly live mirror line) | all six |
| `CH8.pointGuess` (tap a spot on the figure as a guess) | 08-1 `windmill`, 08-4 `pin-guess`, 08-6 `center-guess` |
| `CH8.card` (definition or theorem card) | all six |
| `CH8.eqs` (equation stack with in-place `TransformMatchingTex` morphs) | 08-1, 08-2, 08-3, 08-4 |
| `CH8.list` (takeaway list) | all six |

### 4.1 File, global and loading

- `lessons/shared/src/ch8.js`: one IIFE, like `angles.js` and `ch5.js`. In the browser it sets `window.CH8`; in Node (`typeof module !== 'undefined'`) it exports only the pure part (helpers and motions) for unit tests.
- It depends on `G`, `E`, `W`, `AN` and `CH5` only (all loaded before it), never on any other chapter's files.
- `lessons/shared/build.mjs`: add `'src/ch8.js'` to `SHARED_SCRIPTS` and to `GUIDE_SCRIPTS`, right after `'src/ch5.js'`.

### 4.2 Contract (every part)

- World coordinates, y up. A point is `[x, y]` or a function returning one (re-evaluated every frame, as in `CH5`). A line is `[p, q]` (two distinct points) or a function returning such a pair; a live line re-evaluates every frame.
- Every method that animates returns an `E.Anim` (or `E.AnimGroup`) whose `finish()` sets the exact final state, so instant replay (`scene.instant`) and rebuild land in the same place as playing.
- World widgets return `region(pad)` → `[x0, y0, x1, y1]` for `ctx.frame`; HUD widgets (`card`, `eqs`, `list`) return `inset()` → `{ top, right, bottom, left }` in px, as `W.options` does.
- Colors are hex strings. Defaults are white (`#FFFFFF`) or grey (`#888888`); nothing defaults to guess yellow, truth blue, right green or wrong red. Point names are always white.
- Text in cards, stacks and lists accepts `$…$` KaTeX and goes through the lesson's tint list (`ctx.tint`).
- Widgets are rebuilt fresh by each beat's `run`; anything a guess must keep across rebuilds goes through `ctx.ask` (§4.4, `pointGuess`).

### 4.3 Pure helpers and motions (Node and browser; unit-tested)

| Function | Returns |
| --- | --- |
| `CH8.reflect(x, line)` | the reflection of point `x` through `line`; if `x` is an array of points, an array |
| `CH8.turn(x, c, deg)` | `x` turned `deg` degrees counterclockwise about `c` (point or array) |
| `CH8.slide(x, v)` | `x + v` (point or array) |
| `CH8.foot(p, line)` | the foot of the perpendicular from `p` to `line` |
| `CH8.perpBisector(p, q)` | the line `[m, m + rot90(q − p)]`, m the midpoint; throws if `p` and `q` coincide (within 1e-9) |
| `CH8.meet(l1, l2)` | the crossing point, or `null` if parallel (|cross| < 1e-9) |
| `CH8.lineAngle(l1, l2)` | the angle between the lines in degrees, in [0, 90] |
| `CH8.dist(p, line)` | the distance from `p` to `line`, ≥ 0 |
| `CH8.side(p, line)` | `1` if `p` is left of the directed line `[p0, p1]`, `-1` if right, `0` on it (within 1e-9) |

Motions are functions `p → point` with extra fields:

| Motion | `.kind` | `.path(p, t)` for t in [0, 1] |
| --- | --- | --- |
| `CH8.reflector(line)` | `'reflect'` | `F + (p − F)·cos(πt)`, F = `foot(p, line)`: the fold seen edge-on (the point slides to the mirror and out the other side) |
| `CH8.slider(v)` | `'slide'` | `p + t·v` |
| `CH8.turner(c, deg)` | `'turn'` | `turn(p, c, t·deg)` |
| `CH8.then(T1, T2, …)` | `'composite'` | the parts in turn, each in an equal slice of t |

Each motion also has `.inverse()` (a motion undoing it), and `.lines` (the mirror lines it uses: one for a reflector, the parts' lines for a composite, `[]` otherwise). Lines inside motions may be live; the motion reads them when called.

Test values (from the lessons):
- `reflect([-3, 0.6], [[0, 0], [0, 1]])` → `[3, 0.6]`; `reflector([[0, 0], [0, 1]]).path([-3, 0.6], 0.5)` → `[0, 0.6]` (08-1).
- `then(reflector([[0, 0], [0, 1]]), reflector([[6, 0], [6, 1]]))([-4.5, 1.6])` → `[7.5, 1.6]`; `dist([-4.5, 1.6], [[0, 0], [0, 1]])` → `4.5`; `side([-4.5, 1.6], [[0, 0], [0, 1]])` → `1` (08-3).
- `reflect([4.5, -1], [[0, 0], [1, 0]])` → `[4.5, 1]`; `reflect([4.5, 1], [[0, 0], [0.5, 0.866025]])` → `[-1.384, 4.397]`; `turn([4.5, -1], [0, 0], 120)` → `[-1.384, 4.397]`; `lineAngle([[0, 0], [1, 0]], [[0, 0], [0.5, 0.866025]])` → `60`; `meet` of the same two lines → `[0, 0]`; `meet([[0, 0], [0, 1]], [[6, 0], [6, 1]])` → `null` (08-4, 08-3).
- `perpBisector([-5.6, 1.8], [1.885, -3.598])` passes through `[-1.857, -0.899]`; reflecting `[-1.6, 0.6]` and `[-4.8, -1]` through it gives `[-0.516, -0.181]` and `[-1.024, -3.723]` (08-5).
- For each motion kind: `path(p, 0)` = `p`, `path(p, 1)` = `T(p)`, `T.inverse()(T(p))` = `p` (all within 1e-9).

### 4.4 Widgets (browser)

**`CH8.figure(scene, spec, opts)`** — a line-art figure whose points can be live, with images that follow it.
- `spec`: `{ id, paths: [{ pts: [ref, …], closed: false, dash: null, width: null }], points: { A: { p, name: 'A', nameDeg: 45, dot: true } } }`. A `ref` in `pts` is a point id from `points` or a literal `[x, y]` (plain line art). `p` is a point or a function.
- `opts`: `{ color: '#FFFFFF', dotColor: color, width: 2, z: 0, names: true, size: 19, nameGap: 16 (px), look: 'line' | 'tracing', prime: '', rename: null }`. `look: 'tracing'` draws grey (`#888888`) strokes with a 0.08 white fill on closed paths. `prime` is appended to every name (`'′'`, `'″'`); `rename` maps names (`{ A: 'D', B: 'E', C: 'F' }`).
- Returns `fig` with:
  - `mobs`; `p(id)` → the current point; `pts()` → `{ id: point }`.
  - `show({ lag = 0.08, runTime = 1.2 })` → Anim: paths `Create` staggered, dots `FadeIn`, names `Write`. `hide({ runTime = 0.5 })` → Anim.
  - `image(T, { color, dotColor, prime = '′', rename, look, names })` → a new figure whose every point is `T(source point)`, evaluated live, so it follows drags of the source and of the lines inside `T`. Built hidden.
  - `arrive({ how = 'move' | 'fade', runTime = 1.4 })` → Anim, called on a figure made by `image`: with `'move'` the image appears on top of its source figure and travels along `T.path` to `T(source)` (a reflector folds, a slider slides, a turner turns, a composite runs its parts one after another); with `'fade'` it simply fades in at `T(source)`. Its names write at the end.
  - `moveBy(T, { runTime = 1.2 })` → Anim: moves this figure itself along `T.path` and leaves its points at `T(p)` (tracings: slid, turned, folded).
  - `copy(opts)` → a static figure at the current position.
  - `pickable({ pad = 0.25 })` → `{ mob, hit }` for `W.choice`: `mob` recolors every path through `style`/`set`; `hit` is the padded hull polygon, with `data-fig="<id>"`.
  - `set({ color, width, dash, opacity })`; `flash()` → Anim (`Indicate` on every path); `region(pad = 0.5)`.

**`CH8.mirror(scene, line, opts)`** — a mirror line drawn across the frame.
- `opts`: `{ name: 'ℓ', color: '#C08CE8', clip: the scene's world box, width: 2.5, dash: null, arrows: true, nameAt: 0.92, z: 1 }`. `nameAt` is the fraction along the clipped segment where the name sits. A live `line` re-clips every frame (`G.clipLine`).
- Returns `{ mobs, show({ runTime = 0.9 }) → Anim (draws from the middle outward), hide() → Anim, flash() → Anim, set({ color, width, dash, opacity }), ends() → [p, q] (clipped), line() → [p, q] (current), region(pad) }`.

**`CH8.pointGuess(scene, opts)`** — a guess made by tapping a spot.
- `opts`: `{ id: 'pg', bounds: [x0, y0, x1, y1], start: null, snap: 0, r: 8 (px), label: 'Tap to place your guess' }`. `start: null` means no draft until the first tap; `snap` is a grid step (0 = none).
- Look: a yellow (`#FFFF00`) dot with a thin yellow crosshair; it can be dragged after placing.
- DOM: a transparent overlay over `bounds` with `data-track="<id>"`; the dot carries `data-marker="<id>"`. Keyboard: Tab focuses the overlay, arrow keys move the draft 0.1 (Shift: 0.5), Enter commits.
- API: `draft` (a property, as on every W widget: undefined until the first placement, then `[x, y]`; this is what `ctx.ask` reads); `pos()` → the dot now or `null`; `setDraft(p)` places and commits; `committed()` → `true` after the first placement; `onDraft(fn)` (every move), `onCommit(fn)` (first placement); `lock()` (no more moves); `value()` → the draft (for `ctx.ask`); `judge(truth, tol = 0.6)` → `'right'` or `'wrong'` (pure).
- `reveal(truth, { tol = 0.6, markWrong = false, name = null, nameDeg = 45, runTime = 1 })` → Anim: the true point draws in truth blue (`#58C4DD`) with its white name; within `tol`, a green ✓ appears beside the pick; otherwise a dashed grey segment joins pick and truth, and only with `markWrong` a red ✗ marks the pick.
- `ctx.ask(widget, { default })`: Continue unlocks on commit; `ask` returns the draft; on rebuild the beat calls `setDraft(saved)`, `lock()`, then `reveal` (as `W.options`). Instant replay places the saved draft and the finished reveal with no animation.

**`CH8.card(scene, opts)`** — a definition or theorem card (HUD).
- `opts`: `{ title, text, place: 'right' | 'bottom' | 'top' | 'left' (default 'right' on a wide stage, 'bottom' on a narrow one), width: 360 (px; narrow: stage width − 32), size: 17 (narrow 15), titleColor: '#888888', frame: true }`. `text` may hold `$…$`; it goes through the tint list.
- Returns `{ el, show({ runTime = 0.6 }) → Anim (fade in, rising 8 px), hide() → Anim, flash() → Anim, highlight(phrase, color) → Anim (colors that phrase and pulses it), inset(), box() → DOMRect }`.

**`CH8.eqs(scene, opts)`** — a stack of KaTeX lines that morph in place (habit c).
- `opts`: `{ place: as card, width: 340, size: 19 (narrow 16), numbered: false }`.
- `add(id, tex, { num: null | '(1)', color: '#FFFFFF' })` → registers a line (hidden). `show(ids, { lag = 0.3 })` → Anim (`Write`, staggered). `hide(ids)` → Anim.
- `morph(id, tex, { extra = [], key = [], runTime = 1.2 })` → Anim: `E.TransformMatchingTex` from the line's current tex to `tex`, in place; matching symbols glide, new ones fade in, and symbols found in the lines named in `extra` fly from there (copies; those lines stay). `key` pairs fragments that should be treated as the same (`[['AB', 'A′B′']]`). `finish()` leaves the new tex; instant replay writes it directly.
- `label(id)` → the number mob; `rowBox(id)` → DOMRect; `inset()`; `mobs`.

**`CH8.list(scene, items, opts)`** — the takeaway list (HUD).
- `items`: strings (may hold `$…$`). `opts`: `{ size: 17 (narrow 15), width: 520 (narrow: stage width − 32), top: 0.12 (fraction of stage height), numbered: false }`. Items are measured with `W.measure` and stacked; each fits in at most 3 lines at 360 px.
- Returns `{ els, show({ lag = 0.35 }) → Anim (each item fades in with a white bullet), hide() → Anim, inset() }`.

### 4.5 Reused as they are (no new code)

`W.dragPoint` (every drag handle; horizontal or vertical only by bounds of zero height or width), `AN.fan.drag` (turning about a fixed point: the tortoise tracing, ℓ₂, △DEF about D), `AN.arc` (angle arcs, right-angle squares, angle readouts), `CH5.seg` with `'length'` labels (live lengths), `CH5.ticks`, `CH5.compass` (08-1), `W.options`, `W.sorter`, `W.choice`, `W.chevron` (parallel marks), `W.measure`.

Kept lesson-local (one lesson each): all scene line art (woodcut, lettering, barber shop, tortoise, horses and riders, dog, face, monkey, block letters, clock) in each lesson's `src/figures.js`; the three-mirror recipe of 08-5 (`src/recipe.js`, built on `CH8.perpBisector` and `CH8.reflect`).

### 4.6 Tests

- `lessons/shared/test/ch8.test.mjs` (Node): every test value in §4.3; the order of `then`; `path(p, 0)`, `path(p, 1)` and `inverse()` for each kind; `perpBisector` throws on equal points; `meet` returns `null` for parallels.
- Browser tests (as the Chapter 5 UI tests; built into `ch8.test.mjs` itself rather than a separate `ch8-ui.test.mjs`): a figure's `arrive` with a reflector, finished, sits exactly on the reflection; a live image follows a dragged source point and a dragged mirror; `pointGuess.judge` inside and outside `tol`, and rebuild with `setDraft` + `lock`; `card`, `eqs` and `list` fit at 360×740 and 1093×530 without overflow; `eqs.morph(...).finish()` leaves the target tex.

## 5. Decisions

Each open question, decided with the most faithful default.

- **D1 Theorem names.** The source numbers its four transformation theorems; we name them by what they say: Reflection Distance Theorem, Isometry Betweenness Theorem, Isometry Triangle Theorem, Isometry Angle Theorem, with the card wordings of §2.3. The construction stays unnamed ("constructing the reflection of a point through a line").
- **D2 Notation.** As Chapters 6 and 7: ℓ, ℓ₁, ℓ₂, ℓ₃ (Unicode in text, `\ell_1` in KaTeX); primes read "A prime", "A double prime"; ∡ for measures.
- **D3 Colors.** The chapter roles of §2.2: lavender the (first) mirror, periwinkle the second (captions say "violet"), gold the first image, pink the second image and what a composite does (tracks, turn arcs, magnitudes), teal measured equal quantities. 08-1 has no second mirror, so periwinkle marks ∡1 = ∡2 there; 08-5 has a third mirror, so ℓ₃ is teal (the lesson shows no teal distances). Point names stay white even on colored dots.
- **D4 Reflections animate as folds.** The engine has no reflection animation; `CH8` adds one (each point travels to the mirror and out the other side, the fold seen edge-on), so every reflection in the chapter looks the same.
- **D5 Real names.** Artists, designers, authors and the puzzle's source appear only in the teacher's guide background; on screen: "a famous woodcut", "a designer's lettering", "an old mystery novel", "an old puzzle", "a mosaic of dogs", "a face".
- **D6 08-1 proves the Reflection Distance Theorem.** The source states it and leaves the proof to its own guided problems (draw AA′, BB′, AD, A′D; two pairs of congruent triangles). We follow those steps for the placement drawn; the caption says other placements go the same way, as the source's footnote does. The confession (dragging is not a proof) comes before the proof, because the lesson first lets the learner believe it from the drag.
- **D7 08-1 windmill numbers.** The day view spans x −11…0, the night view 0…11; the slid (wrong) spot is the windmill moved by the panel width, (3.8, 3.4); tolerance 0.9.
- **D8 08-1 construction numbers.** P (−3, 0.6), r = 3.6, so A (0, 2.59), B (0, −1.39), C (3, 0.6).
- **D9 08-2 lettering.** Only PROBLEM and its reflection are drawn: the text describes SOLUTION's reflection only as "remarkable", so we do not invent its design. Letter sizes and the 20° mirror are ours.
- **D10 08-5 puzzle.** The drawings and the solution are not described in the text, so we draw our own horses and riders and only use what the text says (one horse looks like a rotation image of the other; the riders must sit astride). Our drawings cannot carry the classic trick, so the lesson does not invite the learner to solve it; it says the trick needs special drawings, and the guide tells where the classic version comes from.
- **D11 08-2 order.** The source states the angle theorem before the triangle theorem; we show the triangle theorem first because the angle's guided proof uses triangle congruence. Both use S.S.S.
- **D12 08-2 confession.** The source eliminates the case with C′ in the middle "the same way"; we say so in a confession beat, since the lesson skipped it.
- **D13 08-2 straightedge construction.** Included (three beats): it is the source lesson's own challenge and the clearest use of "collinearity is kept". Coordinates ours.
- **D14 08-3 "twice the gap".** The source asks the learner to measure and then guess the magnitude for a gap d. We keep the guess and the drag, then add a two-line distance count (AG = 2s + 2(d − s) = 2d) as the reason, because every rule gets a why; it covers the drawn placement only, and the guide says so.
- **D15 08-3 barber shop.** One chain of images is followed (the one that starts in the right mirror); mirrors 4 apart; images at x = 4, −8, 12, −16. The source's cartoon labels a "first reflection" and "second reflection"; our numbers are ours.
- **D16 08-3 triangle numbers.** ℓ₁ x = 0, ℓ₂ x = 6 (d = 6); A (−4.5, 1.6), B (−2.2, 0.4), C (−3.8, −1.4); AG = 12.
- **D17 08-3 dogs.** The mosaic is not shown; a simple dog outline of our own stands in, with a diagonal slide v = (5.2, −2.4), so the question (find two mirrors) is the source's.
- **D18 08-4 mirror angle.** The source's figure gives no angle; we use x = 60°, so the turn is 120°, with △ABC just below ℓ₁ so that the four pieces of ∡APG sit side by side.
- **D19 08-4 tortoises.** Our own line art; the pin P halfway between them; the move is a half-turn, and in the resolve two perpendicular mirrors through P produce it.
- **D20 08-4 swing.** The swing problem is left to the guide as a follow-up: its turning angle is not given.
- **D21 Confessions.** Only 08-1 (dragging is not a proof), 08-2 (the C′ case skipped) and 08-5 (horses called congruent before the definition allowed it). 08-3, 08-4 and 08-6 take nothing back, so they have none.
- **D22 Held guesses.** None in this chapter.
- **D23 08-5 pentagons.** The source's figure of four congruent polygons is lost; our pentagons are related by a reflection, a translation and a quarter turn (coordinates in *World*).
- **D24 08-5 triangles.** △DEF is a turned-over copy of △ABC (computed), so all three mirrors are needed; `fewer` uses a turned (not turned-over) copy to show two mirrors sufficing.
- **D25 08-5 true/false.** The source's three statements (points, segments, lines) become the your-turn sorter; "any two segments" is the tempting wrong card.
- **D26 08-6 face.** No real person is shown: an asymmetric line-art face of our own, and its two composites.
- **D27 08-6 letters.** Block capitals: A, B, Z demonstrated; M, U (vertical), E, D (horizontal), N, S (half-turn) sorted. Letters whose symmetry depends on the typeface are left out.
- **D28 08-6 kaleidoscope.** Six faces with mirrors at 60°: answer 3 lines of symmetry and a 120° turn; the tempting wrong answer checked is 6. The monkey is our own drawing.
- **D29 Teasers.** Each teaser previews the next lesson's scene; 08-6's previews the next chapter's first lesson (the thirty-eight-state plan and area). Only the teach line names the next lesson.
- **D30 Your-turn answers.** 08-1 clock: the mirror shows 12:20, the real time is 11:40 (we work it out on screen; the source asks). 08-2: yes. 08-3: 2d to the left. 08-4: 180°. 08-5: true, false, true. 08-6: an equilateral triangle.
- **D31 Ask and answer.** Each beat's guide `ask`/`answer` is drafted by the builder from its *Learn* line and point (as the Chapter 4 plan did).
- **D32 Shared code.** `CH8` stands alone (G, E, W, AN, CH5 only), loads after `ch5.js`, and does not use any other chapter's shared file. `pointGuess` is new because no shared two-dimensional point guess exists (the intro lesson's tap-point is lesson-local).
- **D33 Quotes and review.** `quotes.json` already has all six folders; the chapter review is out of scope.
- **D34 Beat counts.** 31, 36, 28, 28, 27 and 27 designed beats; each habit (a) trick adds at most 2 beats; no lesson exceeds 45.
- **D35 Not rebuilt.** Lost figures whose content the text does not give (the "which point is the reflection of …" diagrams, the figure-matching grids, the sketching and tracing figures) are not rebuilt; where we needed a figure the text describes only in words, we drew our own from those words.
