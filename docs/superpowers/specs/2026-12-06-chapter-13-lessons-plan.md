# Chapter 13 lessons: plan (the concurrence theorems)

Date: 2026-12-06. Status: plan for the build lane. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner except the items listed under "NOT IN THE BOOK (needs the owner's OK)" at the end, none of which is planned into a lesson.

## 1. Scope

One lesson per lesson of the source's Chapter 13, in its order. The chapter is about sets of three lines in a triangle that always pass through one point: the perpendicular bisectors of the sides (they meet at the center of the circle through the corners), the angle bisectors (the center of the circle inside), any three cevians whose ratios multiply to 1 (Ceva's Theorem), the medians (the balance point) and the altitudes. Between them, the test for four points on one circle (cyclic quadrilaterals), and to close, how to plan a construction of your own. The chapter's summary and review is skipped.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `13-1-concyclic-points` | Concyclic Points | 1 + 33 |
| `13-2-cyclic-quadrilaterals` | Cyclic Quadrilaterals | 1 + 33 |
| `13-3-incircles` | Incircles | 1 + 33 |
| `13-4-cevas-theorem` | Ceva's Theorem | 1 + 29 |
| `13-5-the-centroid-of-a-triangle` | The Centroid of a Triangle | 1 + 31 |
| `13-6-constructions` | Constructions | 1 + 30 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Figures the text copy lost are rebuilt only from what the text says about them (the Stonehenge plan, the atom pattern, the cevian figures, the step figures of the constructions); coordinates, and the lengths where the source gives letters only, are ours and are listed under each lesson's *World* and in the Decisions. Artwork and photographs (Leonardo da Vinci's drawing in 13.2, the 1979 photograph of gold atoms in 13.3, the snowflake photographs teased at the end of 13.6) are never redrawn: each gets a plain stand-in of our own, and the caption names the original. No lesson needs a generic placeholder.

Out of scope: code; commits other than this plan; the quotes (`lessons/shared/quotes.json` already holds all six folder keys); the chapter review.

## 2. Rules every Chapter 13 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only where the lesson takes back something it showed, said or skipped (13.1 and 13.2 only, D27); exactly one **YOUR TURN**, built from one of the source's problems for that section, whose tempting wrong answer gets its own explanation beat; **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last) that states on screen what to keep; the **TEASER** (13.6's points to the next chapter). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat; the builder writes *Ask*/*Answer* from them, as Chapters 4–12 do (Ask = the beat's question, or for narration the question its caption answers; Answer = what the beat shows, with its reason; for guesses, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs, the right one first, then *Teach after*.
- **Held guesses** (answered early, revealed later; the Chapter 3 pattern: the pick lives in `ctx.store`, `ctx.ask` returns it on a rebuild, the reveal beat rebuilds the widget, calls `setDraft(saved)`, `lock()`, then `reveal()`): 13.1 `how-many` (revealed in `three-stones`), 13.2 `hook-q` (in `pose-resolved`), 13.3 `hook-q` (in `rhombus`), 13.4 `hook-q` (in `hook-resolved`), 13.5 `board-guess` (in `board-resolved`). At the held beat the yellow pick stays in its box and nothing is revealed; its after-caption says the guess is saved. 13.6 has none (D28).
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray counter ("spots: 1 of 2"), and on a rebuild restore the explored state from `ctx.store` (`setDraft(saved)`, then `lock()`).
- Files per lesson, as in Chapters 5–12: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. Each `lesson.config.json` lists `"../shared/src/ch6.js", "../shared/src/ch13.js"` as the first two entries of both `scripts` and `guide.scripts` (D4); `build.mjs` is not touched. Lesson tests keep the `shared` link next to their temp folder, as `shared/test/ch6.test.mjs` does.

### 2.2 Notation and names

- Points are capital letters, always white, in captions too. Segment $\overline{AB}$, its length AB; angle ∠ABC, its measure ∡ABC; triangle △ABC; ⊥, ∥, ≅, ∼ (letters in matching order), as in Chapters 2–12. A circle is named by its center ("circle O"). An arc is `\overgroup{DCB}` and its measure `m\overgroup{DCB}`, as Chapter 12 writes them; captions say "arc DCB" in words where the symbol isn't needed.
- Ceva ratios are always written going around the triangle in one direction, with the pieces in order: $\frac{AX}{XB}\cdot\frac{BY}{YC}\cdot\frac{CZ}{ZA}$. The source's proof switches to BX and AZ; we keep XB and ZA everywhere (D16). Products of lengths use a raised dot; a number times a length has a raised dot too when the length is two letters (`2 \cdot PE`).
- Earlier results keep the names their lessons gave them and are recalled by their idea, never by a lesson number: S.A.S. (Chapter 4), the AAS and HL Congruence Theorems (Chapter 6), S.S.S., the Equidistant Points Theorem, the Supplement Theorem, the Exterior Angle Theorem, the Same-Side Interior Angles Property, the Perpendicular to Parallels Property, the Parallelogram Sides Property, the Isosceles Trapezoid Angles Theorem, the Rectangle Diagonals Theorem, the Parallelogram Diagonals Property, the Pythagorean Theorem, the A.A. Similarity Theorem, the Means-Extremes Property, the Ruler Postulate, an indirect proof, the distributive property. From Chapter 12 (with the wording of its plan): the Chord Bisector Theorem, the Chord Midpoint Theorem, the converse of the Tangent Radius Theorem, the Inscribed Angle Theorem, the Semicircle Corollary, the Tangent Segments Theorem; "tangent", "chord", "inscribed angle", "intercepted arc", "a circle measures 360°".
- **New names.** The source numbers its theorems; numbers never appear. One name per statement, given where it first appears (the name in the caption, the statement on a `CH8.card`), and used unchanged afterward. Card texts are our wording:

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| concyclic (definition, in a caption) | Points are concyclic when they all lie on one circle. | 13.1 |
| cyclic (definition, in a caption) | A polygon is cyclic when some circle passes through all of its vertices. | 13.1 |
| Circumcircle Theorem | Every triangle is cyclic: it has a circumcircle. | 13.1 |
| concurrent (definition, in a caption) | Lines are concurrent when they all pass through one point. | 13.1 |
| Perpendicular Bisectors Corollary | The perpendicular bisectors of a triangle's three sides are concurrent, at its circumcenter. | 13.1 |
| Cyclic Quadrilateral Theorem | A quadrilateral is cyclic if and only if a pair of its opposite angles are supplementary. | 13.2 |
| inscribed circle, incircle, incenter (definitions, in captions) | A circle is inscribed in a polygon when each side of the polygon is tangent to it. | 13.3 |
| Incenter Theorem | The three angle bisectors of a triangle are concurrent. | 13.3 |
| Incircle Corollary | Every triangle has an incircle, centered where its angle bisectors meet. | 13.3 |
| cevian (definition, in a caption) | A cevian joins a corner of a triangle to a point on the opposite side. | 13.4 |
| Ceva's Theorem (the source's own name) | Cevians AY, BZ and CX of △ABC are concurrent if and only if $\frac{AX}{XB}\cdot\frac{BY}{YC}\cdot\frac{CZ}{ZA} = 1$. | 13.4 |
| median, centroid (definitions, in captions) | A median joins a corner to the midpoint of the opposite side. | 13.5 |
| Medians Theorem | The three medians of a triangle are concurrent, at its centroid. | 13.5 |
| Altitudes Theorem | The lines containing a triangle's three altitudes are concurrent, at its orthocenter. | 13.5 |

The two bisector theorems are deliberately not called "Angle Bisector Theorem": that name already belongs to the lesson on betweenness of rays and to the ratio theorem of the similarity chapter (D12).

### 2.3 Colors

Fixed roles: background `#000000`; text, triangles, circles, points and their names, equal-length ticks, equal-angle arcs and right-angle squares `#FFFFFF`; muted `#888888` (construction arcs, tracings, ghost lines, the stand-in drawings' secondary lines, "?" marks, counters); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗.

Chapter roles (one color per quantity; each lesson's table lists its quantities, and a color is reused for another quantity only in a scene where its first quantity is absent):

| Color | Role in the chapter |
| --- | --- |
| lavender `#C08CE8` | **perpendicular bisectors** of the sides (ℓ₁, ℓ₂, ℓ₃) and the circumcenter's dot |
| gold `#F0AC5F` | **angle bisectors** and the incenter's dot; in 13.2 the first angle of the opposite pair in focus; in 13.6 the given length a |
| pink `#EE8FC6` | **medians** and the centroid's dot; in 13.2 the opposite angle; in 13.6 the given length c |
| periwinkle `#8C93F5` (captions say "violet") | **altitudes** and the orthocenter's dot |
| teal `#5CD0B3` | **equal distances from a center**: the radii PA = PB = PC (13.1), PD = PE = PF (13.3), live length readouts |

Dots of centers are colored, their names stay white. Each lesson declares `root.LESSON.tint` and calls `ctx.tint` where a scene needs local entries (at most 3 tinted symbols in any caption; point names never tinted).

### 2.4 The four habits (how this chapter applies them)

- **(a) Need → idea → do.** Every construction or proof trick gets a *need* beat (what we want and why the obvious move falls short) and an *idea* beat (a real question: a guess or a pause) before its steps; at most 3 added beats per trick, at most 45 beats per lesson. The tricks: 13.1 finding the center from stones, the S.A.S. proof, the third bisector, the circumscribing construction; 13.2 the inscribed-angle proof, the indirect proof with E; 13.3 the equal-distance spot, the bisector proof, the inscribing construction; 13.4 the parallels through B and C, the extra cevian AY′; 13.5 using Ceva for medians, the big triangle for altitudes; 13.6 the rough sketch (twice), the centers of Napoleon's triangles.
- **(b) Color-linked captions.** Listed per lesson; counted in the drafts below.
- **(c) Moving equations.** Each rewriting step is its own beat: `CH8.eqs(...).morph(id, tex, { extra, key })` runs `TransformMatchingTex` in place for about 1.2 s; at most about 3 symbols change per step; symbols that come from another line fly from it (`extra`). Each lesson lists its steps and where the symbols fly from. 13.6 rewrites no equation (D26).
- **(d) Live figures.** Every "for every triangle" (or quadrilateral) claim gets one live figure before the fixed cases are listed: the dragged corner or point is a white handle, every line, circle, center and readout updates each frame, and the explore unlocks after a small counted task. Drags are limited so the figure and its centers stay on screen at every size (`CH13.tri` rules, §4).

### 2.5 Judging (as the pilot and Chapters 1–12)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Point guesses (`CH8.pointGuess`, 13.5) are judged by distance to the true point (tolerance per beat); the truth draws blue, a dashed gray segment joins pick and truth when they differ.
- Readouts (`CH7.readout`) show in both modes; they are measurements, never verdicts (no green, no red).

### 2.6 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; card names at most 48 characters, card texts at most 160; takeaway items at most 3 lines at 360 px.
- Directions name the object and the action and describe a control by its look ("Drag the white dot P", "Tap 2, 3, 4 or Every stone below").
- Captions are written here in Unicode for reading; the builder writes formulas in KaTeX (`$\measuredangle A$`, `$m\overgroup{DCB}$`, `$\tfrac{1}{2}$`, `$\frac{AX}{XB}$`).

### 2.7 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `CH8.card`, `CH8.eqs`, `CH8.list`, `CH7.readout`) give insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`).
- `CH8.eqs` and `CH8.card` sit beside the figure on a wide stage (`place: 'right'`) and below it on a narrow one; when both are on stage the card goes `top`. On a phone `CH8.eqs` keeps at most 4 lines; older lines fade.
- Circle figures are framed about as tall as wide, so a circle looks round on every stage.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.

### 2.8 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing; regions fill after their outline is drawn. Construction arcs are gray 1.5 px and drawn by the moving compass glyph of `CH6.compass` (through `CH13.construct`).
- **Stand-ins, never copies.** 13.2: our own stick figure with arms raised and feet apart, in a gray square and a gray circle; the caption names Leonardo da Vinci's famous drawing. 13.3: our own field of soft white dots in a slanted grid; the caption names the 1979 photograph of a gold film made at Osaka University. 13.6's teaser: a plain regular hexagon outline; the caption mentions snowflakes. Nothing is traced.
- Figures the text describes are rebuilt from the text alone: the plan of Stonehenge's standing stones (13.1), the atom diagram of circles in rhombuses (13.3), the two cevian triangles (13.4), the stick on its support and the triangular board (13.5), the step-by-step constructions and the two-shape example (13.6).
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- **No proofs beyond the source lesson's own.** 13.1 proves the Circumcircle Theorem (S.A.S.) and its corollary (Chord Midpoint Theorem), and gives the right-triangle position by the source's own guided rectangle argument in one beat; 13.2 proves both directions (inscribed angles; the indirect proof, with the inside case "the same way" in the confession) and the isosceles-trapezoid fact by the source's own guided proof; 13.3 proves the Incenter Theorem (AAS, HL) and its corollary, and the rhombus fact in one S.S.S. step; 13.4 proves both directions of Ceva's Theorem as the source does; 13.5 proves the Medians Theorem by Ceva and the Altitudes Theorem by the source's own guided big-triangle proof; 13.6 proves nothing new and says plainly that Napoleon's discovery is not proved here.
- US spelling everywhere a person reads (center, color, gray, meter, labeled).

### 2.9 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, each item with the brief line(s) it comes from (`L12` = line 12 of the lesson's brief file in `tools/briefs/`), and what it leaves out.
- **Arc**: hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors and tint**, **World** (coordinates the builder cannot derive; world units, y up; angles in degrees counterclockwise from +x).
- **Habits**: (a) need → idea → do beats per trick; (b) the tint list; (c) every equation rewrite shown with `TransformMatchingTex` (TMT), what moves and where symbols fly from; (d) every live figure, what the learner moves and which measures update.
- **Beats**: number, id, kind (scene, reveal, card, guess, explore) and marker. *Screen*, *Learn*, *Teach*; guess beats add *Do* (widget and ids), *Check* (right and wrong walkthrough actions for `check.config.mjs`) and *After*; explore beats add *Do* and *Done*.
- **Interactions** (the `check.config.mjs` `act` table), then the **Teacher's guide** (big idea and time, concepts and how covered, examples, where students go wrong, background for the teacher).
- Checker selectors: `W.options` `[data-opt="<id>"]`; handles `[data-handle="<id>"]` or `h.drag(from, to)` in world coordinates from the handle's position; `CH4.pick` parts `[data-part="<id>"]`; `CH8.pointGuess` `h.tapWorld([x, y])`.

---

## 3. The lessons

### 3.1 `13-1-concyclic-points`: Concyclic Points

**From the source.**
- Hook: Stonehenge, a ring of great stones on the Salisbury Plain in England, thought to have been built between 2000 and 1500 B.C.; the stones' positions seem to have marked the start of the seasons and eclipses of the sun and moon (L5–9). The source shows a plan of the stones still standing in the main ring (L10–11); we rebuild that plan from the text as our own top view.
- The definition of concyclic points (L13–14); the center of the ring can be found from any three stones (L16–17).
- The method: join three stones into a triangle, treat its sides as chords, and use the fact that the perpendicular bisectors of chords pass through the center (L21–25). Call the bisectors of AB and BC ℓ₁ and ℓ₂, meeting at P; then △PAM ≅ △PBM and △PBN ≅ △PCN by S.A.S., so PA = PB = PC (L26–31). The proof works for every triangle (L34–35).
- Definitions: cyclic polygon (L37–38); inscribed, circumscribed, circumcircle, circumcenter (L44–47). The theorem that every triangle is cyclic (L41–42).
- The third bisector passes through the same point, by the theorem on a line through the center and a chord's midpoint (L48–51, L60–71); the definition of concurrent (L52–55); the corollary that the perpendicular bisectors are concurrent (L57–58).
- The construction of a circumscribed circle in three steps (L72–79).
- Where the circumcenter sits: inside an acute triangle, at the midpoint of a right triangle's hypotenuse, outside an obtuse one (L101–116). The guided proof that the hypotenuse's midpoint is the circumcenter (L134–159: double the median to D, ABCD is a parallelogram, then a rectangle, its diagonals are equal).
- Your turn: problems 26–27 (L163–173): O is the circumcenter of △PKR, OE bisects KR, KR = 8, OE = 3; find OK.
- Left out: the problems on the equilateral construction, the 30°-60° and isosceles right triangles, the trigonometry problems, the proofs of problems 32–35 and the ladder story of the last set (guide only, D9).

**Arc.**
- Hook: Stonehenge's plan (beats 2–4), and a held guess: how many stones are needed to find the center (`how-many`, 4). Resolved in `three-stones` (9, the guess is judged: three) and fully in `stonehenge-back` (29, the center is found on the plan).
- Confession (`confess`, 23): the proof's figure had P inside the triangle, as if that mattered; for an obtuse triangle P sits outside, and every step still holds, because no step used where P was.
- Your turn (`your-turn`, 30): OK in △PKR (5). Tempting wrong answer: √73 ≈ 8.5, from using all of KR = 8 as a leg instead of its half. Explained in `your-turn-why` (31).
- Takeaway (33); teaser (34): three points always share a circle; four points sometimes do.

**Colors.**

| Quantity | Color |
| --- | --- |
| perpendicular bisectors ℓ₁, ℓ₂, ℓ₃ (OE in the your turn) and the circumcenter's dot P (O in the your turn) | lavender |
| the equal distances PA, PB, PC (radii of the circumcircle; OK in the your turn) and the live length readouts | teal |
| triangles, circles, points, names, ticks, right-angle squares; KE = 4, OE = 3 labels | white |
| the stones, the ring of slots, compass arcs, trial circles, ghost lines | gray |

**World.**
- Stonehenge (`stonehenge`…`how-many`, `stonehenge-back`): ring center (0, 0), radius 3.6 (never marked before `stonehenge-back`). 30 slots at headings 90° + 12°·k, k = 0…29; gray stones (0.7 × 0.32, long side along the ring) stand at k = 0–10, 12, 15, 21, 22, 27, 29 (17 stones). Box (−5.2, −4.6)–(5.2, 4.6). In `stonehenge-back` the stones at k = 2, 12, 22 are named A, B, C: (−1.464, 3.289), (−2.116, −2.912), (3.580, −0.376).
- One stone (`one-stone`): A (−2.4, −1.0); four gray trial circles through A with centers (−0.5, 0.7), (1.2, −2.2), (−3.6, 1.4), (0.4, 1.8).
- Proof triangle (`two-stones`…`concurrent`): A (−2.4, −1.0), B (2.0, 0.2), C (0.6, 3.0); P (−0.5, 0.7), PA = PB = PC = √6.5 ≈ 2.55; midpoints M (−0.2, −0.4) of AB, N (1.3, 1.6) of BC, L (−0.9, 1.0) of CA. Angles A 37.9°, B 78.7°, C 63.4° (acute). AB = 4.56, BC = 3.13, CA = 5.00. Lines ℓ clipped to the box. Box (−4.4, −2.6)–(3.4, 4.0). In `two-stones`, P is a free `CH13.handle` starting at (1.6, −2.0), bounds = the box, magnet 0.15 onto ℓ₁.
- Drag figure (`right-guess`, `drag-shape`): A (−2.5, −1.5), B (2.5, −1.5) fixed; C is the handle, starting at (0.8, 2.0) (angles A 69.2°, B 46.7°, C 64.1°; circumcenter (0, −0.551)). `CH13.tri` with `handles: ['C']`, `minAngle: 20`, `valid`: the whole circumcircle stays inside the box; `snap`: within 2° of a right angle at any corner, C lands exactly on the right-angle place (on the circle with diameter AB for ∠C; on x = ±2.5 for ∠A or ∠B). Test positions: C (1.2, 0.69) gives ∠C ≈ 90° with circumcenter (0, −1.5), the midpoint of AB; C (−3.4, 1.2) gives ∠A = 108.4° with circumcenter (0, 0.833), outside. Box (−4.8, −4.8)–(4.8, 4.6).
- `right-why`: right △ABC with B (−2, −1.6), C (2.4, −1.6), A (−2, 1.8) (∠B = 90°); M (0.2, 0.1), the midpoint of AC; D (2.4, 1.8). Box (−3.6, −2.6)–(4.0, 2.8).
- Construction (`build-need`…`build-3`): the proof triangle, with no lines; compass radius 3.0 for the arcs on AB and 2.4 on BC.
- Your turn (`your-turn`, `your-turn-why`, `your-turn-done`), 1 unit = 1 of the problem's units: K (−4, 0), R (4, 0), E (0, 0), O (0, 3), P (−1.4, 7.8); circle O radius 5. Labels: "8" under KR, "3" beside OE. One tick on KE and one on ER; no right-angle mark until `your-turn-why`. Box (−5.8, −2.6)–(5.8, 8.6).

**Habits.**
- (a) Need → idea → do.
  - Finding the center: `one-stone` (5, need: one stone fits any center) → `two-stones` (6, idea: explore where the centers through two stones lie) → `two-line`, `third-stone` (7–8, do: two lines, one crossing).
  - The proof: `prove-need` (10, need: show the crossing is equally far from all three) → `prove-idea` (11, idea guess: which reason gives PA = PB) → `sas-ab`, `sas-bc`, `chain` (12–14, do).
  - The third bisector: `third-guess` (17, need and guess) → `third-why` (18, idea and do: P is a center and CA a chord).
  - Construction: `build-need` (24) → `build-idea` (25, guess) → `build-1`…`build-3` (26–28).
- (b) Tint list (lesson-wide from `two-stones`): `['PA', teal, 'tex']`, `['PB', teal, 'tex']`, `['PC', teal, 'tex']`, `['perpendicular bisector', lavender, 'text']`, `['perpendicular bisectors', lavender, 'text']`, `['circumcenter', lavender, 'text']`. Your turn (`ctx.tint`): `['OK', teal, 'tex']`, `['OE', lavender, 'tex']`. P and O as point names stay white. No caption names more than 3 tinted items.
- (c) TMT steps (`CH8.eqs`, place right):
  - `sas-ab`: line 1 writes `PA = PB` (Write; its symbols come from the teal segments, which pulse first).
  - `sas-bc`: line 2 writes `PB = PC` (Write).
  - `chain`: lines 1 and 2 → one line `PA = PB = PC`; `extra` = line 2, the two copies of PB merge (`key [['PB','PB']]`), the second `=` slides into place, line 2's box fades. 1.2 s.
  - `your-turn-why`: `OK^2 = KE^2 + OE^2` (Write) → `OK^2 = 4^2 + 3^2`; 4 flies from the white label "KE = 4" (which first writes under KE when the caption says "half of 8"), 3 flies from the "3" label (`extra`), KE and OE fade. 1.2 s.
  - `your-turn-done`: `OK^2 = 4^2 + 3^2` → `OK^2 = 25` (the two squares fold into 25, 1.0 s), then a new line `OK = 5` writes.
- (d) Live and morphing figures:
  - `two-stones` (live): the learner drags P; a gray circle centered at P through A follows; readouts PA, PB (2 decimals) update; ℓ₁ is hidden until `two-line`.
  - `drag-shape` (live): the learner drags C; all three lavender bisectors, the dot P, the white circumcircle and the readout row "kind: acute / right / obtuse" plus ∡A, ∡B, ∡C (whole degrees) update each frame.
  - `confess` (morph, 2 s): on the proof triangle, C slides from (0.6, 3.0) to (−4.0, 1.2) (∡A becomes 110.8°); ℓ₁, ℓ₂, M, N, P and the teal PA, PB, PC follow every frame; P ends at (−0.810, 1.838), outside the triangle, beyond side BC. The shaded triangles PAM, PBM, PBN, PCN (white fill at 12%) stay attached and stay congruent pair by pair. The circumcircle is hidden in this beat.
  - `stonehenge-back` (morph): the proof figure's A, B, C slide onto the three named stones; the bisectors redraw on them.

**Beats.**

**2 · `stonehenge`** · scene · HOOK
- Screen: the gray stones of our top-view plan rise one by one around an empty ring (`LaggedStart`, 0.08 s apart); a gray note: "our plan of the stones still standing".
- Learn: "Stonehenge is a ring of huge stones on the Salisbury Plain in England, built between 2000 and 1500 B.C. Here's a plan of the stones still standing."
- Teach: "Watch the stones appear."

**3 · `concyclic`** · reveal
- Screen: a gray dot marks the middle of each stone; a white dashed circle draws on through all 17 dots; the word "concyclic" writes beside it.
- Learn: "The stones seem to have marked the start of the seasons and eclipses. Their middles all lie on one circle: points on one circle are called *concyclic*."
- Teach: "Watch the circle pass through the stones."

**4 · `how-many`** · guess (held) · HOOK
- Screen: the dashed circle fades; the stones stay; a gray "?" where the center would be, then it fades too.
- Learn: "Suppose only the stones were left and you wanted the ring's center. How many stones would you need to measure from? Guess now; we'll check later."
- Teach: "Tap 2, 3, 4 or Every stone below."
- Do: `W.options` `two` "2", `three` "3", `four` "4", `all` "Every stone". Held.
- Check: right `three`; wrong `two`.
- After (any): "Saved. Your guess waits in its box. Let's start with the simplest case: just one stone."

**5 · `one-stone`** · scene
- Screen: the plan fades to one white point A; four gray trial circles through A draw on one after another, each with its gray center dot.
- Learn: "With one stone, the center could be almost anywhere: each of these circles passes through A, and each has its own center. One stone is not enough."
- Teach: "Watch the circles through A."

**6 · `two-stones`** · explore (live)
- Screen: a second point B appears; the white handle P; a gray circle centered at P through A; `CH7.readout` rows PA, PB.
- Learn: "Now two stones, A and B. Drag P until its circle through A also passes through B, that is, until PA = PB. Then find a second spot that works."
- Teach: "Drag the white dot P to two spots where PA = PB."
- Do: `CH13.handle` id `P`; magnet 0.15 onto ℓ₁ (hidden); each release with |PA − PB| < 0.03 drops a small lavender dot.
- Done: two such releases at least 1.5 apart. Counter "spots: n of 2". After: "Both spots work, and so do many more. The center of a circle through A and B is not fixed yet, but it can't be just anywhere."

**7 · `two-line`** · reveal
- Screen: the lavender line ℓ₁ draws on through both dots: the perpendicular bisector of AB, with its tick marks and right-angle square at M.
- Learn: "Every spot equally far from A and B lies on one line, the perpendicular bisector of AB (Equidistant Points Theorem). The center must be on it."
- Teach: "Watch the line pass through your spots."

**8 · `third-stone`** · scene
- Screen: C appears; segment BC and its lavender perpendicular bisector ℓ₂ draw on, with ticks and the right-angle square at N; the two lines cross and the lavender dot P lands there.
- Learn: "A third stone C gives a second chord, BC, and a second line that must hold the center. Two lines cross at only one point, P."
- Teach: "Watch the second line cross the first."

**9 · `three-stones`** · reveal · HOOK RESOLVED (first part)
- Screen: the held options rebuild and are judged: the blue frame lands on "3", the yellow pick stays. The white circle centered at P draws on through A, B and C.
- Learn: "Three stones are enough: each pair gives one line holding the center, and two lines pin it down. The circle around P passes through all three."
- Teach: "Compare your guess with the answer."
- After (right `three`): "Right. Three stones give two chords, two lines, and one crossing: the center."
- After (`two`): "Two stones leave a whole line of possible centers. A third stone gives a second line, and the lines cross at the center."
- After (`four`, `all`): "More stones would agree, but three already pin down the center: two lines, one crossing."

**10 · `prove-need`** · scene
- Screen: the circle fades. Teal segments PA, PB, PC draw on; M and N are marked with their ticks and right-angle squares.
- Learn: "But why must the circle hit all three? P lies on both lines. We need to show that P is equally far from A, B and C: PA = PB = PC."
- Teach: "Look at the three teal segments."

**11 · `prove-idea`** · guess
- Screen: △PAM and △PBM shade (white 12%).
- Learn: "Look at the two shaded triangles beside ℓ₁. Which reason shows that PA = PB?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `sas` "△PAM ≅ △PBM by S.A.S.", `sss` "△PAM ≅ △PBM by S.S.S.", `radii` "PA and PB are radii of the circle".
- Check: right `sas`; wrong `radii`.
- After (right `sas`): "Right. AM = MB, the right angles at M are equal, and PM is shared. So the triangles are congruent, and PA = PB."
- After (`sss`): "S.S.S. needs PA = PB already, and that is what we want to show. Use AM = MB, the right angles and the shared side PM: S.A.S."
- After (`radii`): "That assumes the circle we are trying to prove exists. Use AM = MB, the right angles and the shared PM: S.A.S."
- Teach after: "Read the reason under the figure."

**12 · `sas-ab`** · reveal
- Screen: ticks on AM and MB flash, then the right-angle square, then PM; the line `PA = PB` writes in `CH8.eqs`.
- Learn: "Two sides and the angle between them match, so △PAM ≅ △PBM by S.A.S. Corresponding sides PA and PB are equal."
- Teach: "Watch the matching parts flash."

**13 · `sas-bc`** · reveal
- Screen: the first shading fades; △PBN and △PCN shade; their parts flash; the line `PB = PC` writes.
- Learn: "The same reason works on the other line: BN = NC, right angles at N, shared side PN. So △PBN ≅ △PCN, and PB = PC."
- Teach: "Watch the second pair of triangles."

**14 · `chain`** · reveal (TMT)
- Screen: the two lines merge into `PA = PB = PC` (*Habits (c)*); the white circle redraws through A, B and C with radius PA.
- Learn: "Put them together: PA = PB = PC. So the circle with center P and radius PA passes through all three points."
- Teach: "Watch the two lines join into one."

**15 · `cyclic`** · card
- Screen: the triangle stays inside its circle; `CH8.card` "Circumcircle Theorem" with its card text.
- Learn: "The proof works for any triangle, so every triangle has such a circle. A polygon is *cyclic* when some circle passes through all its corners."
- Teach: "Read the card."

**16 · `words`** · reveal
- Screen: labels write in turn beside the figure: "inscribed" by the triangle, "circumscribed" and "circumcircle" by the circle, "circumcenter" by the lavender dot P.
- Learn: "The triangle is *inscribed* in the circle; the circle is *circumscribed* about it. That circle is the *circumcircle*, and its center P is the *circumcenter*."
- Teach: "Read the new labels."

**17 · `third-guess`** · guess
- Screen: the third side's midpoint L is marked with ticks on CL and LA; a gray "?" by CA.
- Learn: "We used the perpendicular bisectors of only two sides. Where does the perpendicular bisector of the third side, CA, go?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `through` "Through P too", `near` "Close to P, but missing it", `depends` "It depends on the triangle".
- Check: right `through`; wrong `near`.
- After (right `through`): "Right. It passes through P for every triangle. Next: why."
- After (`near`, `depends`): "It always passes through P exactly, in every triangle. Next: why."
- Teach after: "Read why on the next step."

**18 · `third-why`** · reveal
- Screen: the white circle returns; segment PL draws in lavender; the right-angle square at L appears after the caption's "so".
- Learn: "CA is a chord and P the center. A line through the center and a chord's midpoint is perpendicular to it (Chord Midpoint Theorem), so PL bisects CA."
- Teach: "Watch segment PL draw from the center."

**19 · `concurrent`** · card
- Screen: all three lavender lines pulse together through P; `CH8.card` "Perpendicular Bisectors Corollary".
- Learn: "Lines that all pass through one point are *concurrent*. So the three perpendicular bisectors of any triangle are concurrent, at its circumcenter."
- Teach: "Read the card."

**20 · `right-guess`** · guess
- Screen: the drag figure appears with a right angle at C hidden (C at (0.8, 2.0)), circumcenter showing inside; then a gray right-triangle sketch beside it with its corners marked and no center.
- Learn: "In this triangle the circumcenter sits inside. Where do you think it sits when the triangle has a right angle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `inside` "Inside the triangle", `mid` "On the longest side, at its midpoint", `outside` "Outside the triangle".
- Check: right `mid`; wrong `inside`.
- After (any): "Saved. Now test it: drag the triangle into every shape." (The verdict is given in `drag-shape`'s after-caption, with the pick framed.)

**21 · `drag-shape`** · explore (live)
- Screen: the handle C; the three lavender bisectors, the dot P and the circumcircle follow; `CH7.readout` rows: kind (acute / right / obtuse) and ∡A, ∡B, ∡C.
- Learn: "Drag C to make the triangle acute, then right, then obtuse, and watch where the circumcenter goes each time."
- Teach: "Drag the white dot C into all three shapes."
- Do: `CH13.tri` with the World rules; a right angle snaps exactly.
- Done: all three kinds visited (right counts after a snap). Counter "shapes: n of 3". Then the `right-guess` options are judged (blue frame on `mid`).
- After (right `mid`): "Right. Acute: P is inside. Right: P is the midpoint of the longest side. Obtuse: P is outside, beyond the longest side."
- After (`inside`, `outside`): "For a right triangle P lands exactly on the midpoint of the longest side. Acute puts it inside; obtuse, outside."

**22 · `right-why`** · reveal
- Screen: the `right-why` triangle; the median BM extends to D with MD = BM; DA and DC draw on; the rectangle ABCD shades; its diagonals pulse equal.
- Learn: "Why the midpoint? Double BM to D. ABCD's diagonals bisect each other and ∠B is right, so it is a rectangle, with equal diagonals: MA = MB = MC."
- Teach: "Watch the triangle become a rectangle."

**23 · `confess`** · reveal (morph) · CONFESSION
- Screen: back to the proof triangle with P, PA, PB, PC and the shaded triangles; the morph in *Habits (d)* moves C until P is outside.
- Learn: "I have to confess: I drew P inside the triangle. For an obtuse triangle it lands outside, yet every step still holds. No step used where P was."
- Teach: "Watch P move outside the triangle."

**24 · `build-need`** · scene
- Screen: the bare proof triangle; a gray compass and straightedge appear beside it; a dotted gray "?" circle tries to fit by eye and misses B.
- Learn: "Now draw the circumcircle with only straightedge and compass. Guessing the center by eye won't do: the circle must hit every corner exactly."
- Teach: "Watch the eyeballed circle miss."

**25 · `build-idea`** · guess
- Learn: "What do we need to construct first, to find the center exactly?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `pb` "Perpendicular bisectors of two sides", `ab` "Bisectors of two angles", `perp` "A perpendicular from each corner".
- Check: right `pb`; wrong `ab`.
- After (right `pb`): "Right. Two perpendicular bisectors cross at the circumcenter; the third would pass through it anyway."
- After (`ab`, `perp`): "Those lines don't keep equal distances from the corners. The center lies on the perpendicular bisectors of the sides, and two of them are enough."
- Teach after: "Read the plan in the caption."

**26 · `build-1`** · scene
- Screen: `CH13.construct.perpBisector(A, B, { r: 3.0 })`: the compass draws an arc from A and one from B; the straightedge joins their crossings: ℓ₁.
- Learn: "Step 1: with the same opening, swing arcs from A and from B. The line through their two crossings is the perpendicular bisector of AB."
- Teach: "Watch the compass and the straightedge."

**27 · `build-2`** · scene
- Screen: `perpBisector(B, C, { r: 2.4 })`; ℓ₂ draws; the lavender dot P lands at the crossing.
- Learn: "Step 2: do the same for BC. The two lines cross at the circumcenter P, equally far from all three corners."
- Teach: "Watch the second line cross the first."

**28 · `build-3`** · scene
- Screen: `CH13.construct.circle(P, A)`: the compass sets its point at P, opens to A and sweeps the circle through A, B, C.
- Learn: "Step 3: put the compass point on P, open it to A, and draw. The circle passes through B and C too, because PA = PB = PC."
- Teach: "Watch the compass draw the circumcircle."

**29 · `stonehenge-back`** · reveal (morph) · HOOK RESOLVED
- Screen: the plan returns; the three named stones light up white; ℓ₁ and ℓ₂ draw for AB and BC; they cross at the ring's center; the white circle draws through all 17 stones.
- Learn: "Back to Stonehenge: take any three stones and draw two perpendicular bisectors. They cross at the ring's center; the circle meets every stone."
- Teach: "Watch the two lines find the center."

**30 · `your-turn`** · guess · YOUR TURN
- Screen: circle O with △PKR inscribed; the lavender OE from O to KR's midpoint E; labels "8" under KR and "3" beside OE; ticks on KE and ER.
- Learn: "Your turn. O is the circumcenter of △PKR, and OE bisects KR. KR = 8 and OE = 3. How long is OK?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `three` "3", `four` "4", `five` "5", `rt73` "√73 ≈ 8.5"; `markWrong: true`.
- Check: right `five`; wrong `rt73`.
- After (right `five`): "Right: OK = 5. See why on the next step."
- After (`rt73`): "That used all of KR = 8 as a leg. The right triangle with OK as its hypotenuse has KE as a leg, which is only half of KR."
- After (`three`, `four`): "OK is the hypotenuse of a right triangle with legs 3 and 4, so it must be longer than both. See the next step."
- Teach after: "Compare your pick with the blue answer."

**31 · `your-turn-why`** · reveal (TMT) · tempting answer explained
- Screen: the right-angle square appears at E; the label "KE = 4" writes under KE; △OKE shades; the TMT `OK^2 = KE^2 + OE^2` → `OK^2 = 4^2 + 3^2`.
- Learn: "OE is the line through the center and the midpoint of chord KR, so OE ⊥ KR. The right triangle is OKE, with legs KE = 4 (half of 8) and OE = 3."
- Teach: "Watch 4 and 3 fly into the equation."

**32 · `your-turn-done`** · reveal (TMT)
- Screen: `OK^2 = 25`, then `OK = 5`; the teal radii OK, OR and OP draw on, each labeled 5.
- Learn: "So OK² = 16 + 9 = 25 and OK = 5. OK is a radius of the circumcircle, so OR and OP are 5 as well."
- Teach: "Watch the three radii appear."

**33 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: (1) "Every triangle is cyclic: one circle passes through its three corners." (2) "Its center, the circumcenter, is where the perpendicular bisectors of the sides meet." (3) "Acute: inside. Right: midpoint of the longest side. Obtuse: outside." (4) "To draw the circle: bisect two sides, then open the compass to a corner."
- Learn: "Keep these four. Any three points not on one line share exactly one circle, and its center is where the perpendicular bisectors cross."
- Teach: "Read the four points."

**34 · `teaser`** · scene · TEASER
- Screen: three white points with their circle; a fourth point slides on: it sits on the circle, then slides off it.
- Learn: "Three points always share a circle. What about four? Some sets of four corners lie on one circle and some don't. Next: how to tell which."
- Teach: "Watch the fourth point slide off the circle."

**Interactions.**

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `how-many` | `W.options` (held) | `[data-opt="three"]` | `[data-opt="two"]` |
| `two-stones` | explore | drag P to (−0.5, 0.7), then to (−0.92, 2.24); both lie on ℓ₁, 1.6 apart | — |
| `prove-idea` | `W.options` | `sas` | `radii` |
| `third-guess` | `W.options` | `through` | `near` |
| `right-guess` | `W.options` (judged in `drag-shape`) | `mid` | `inside` |
| `drag-shape` | explore | drag C to (0.8, 2.0) [acute], (1.2, 0.69) [right, snaps], (−3.4, 1.2) [obtuse] | — |
| `build-idea` | `W.options` | `pb` | `ab` |
| `your-turn` | `W.options`, `markWrong` | `five` | `rt73` |

(ℓ₁ runs through M (−0.2, −0.4) in direction (−0.263, 0.965); the checker's spots are on it.)

**Teacher's guide.**
- Big idea and time (about 14 minutes): three points not on a line always share one circle; its center is where the perpendicular bisectors of the triangle's sides meet.
- Concepts and how they are covered:
  - Concyclic points; cyclic polygon; inscribed and circumscribed; circumcircle and circumcenter: shown on the stones and the triangle before each word (beats 3, 15, 16).
  - Circumcircle Theorem: found by exploring (6–9), proved by S.A.S. twice (10–14).
  - Concurrent; Perpendicular Bisectors Corollary: guessed, then proved with the Chord Midpoint Theorem (17–19).
  - Where the circumcenter lies by the kind of triangle: guessed, explored live, and the right-triangle case proved with the rectangle (20–22); the confession shows the proof doesn't depend on P being inside (23).
  - Construction of the circumcircle: need, idea, three steps (24–28).
- Examples: Stonehenge's stones; the proof triangle; the right triangle doubled into a rectangle; the your turn (△PKR).
- Where students go wrong:
  - Thinking two points fix a circle. Beat 6 shows a whole line of centers.
  - Using PA = PB as a reason in the proof (circular). The `sss` and `radii` options name this.
  - Believing the circumcenter is always inside. The drag and the confession fix it.
  - In figures like the your turn's, using the whole chord instead of half of it as a leg.
  - Constructing all three bisectors and getting a small triangle from drawing errors: two are enough; the third is a check.
- Background for the teacher:
  - Three collinear points share no circle: their perpendicular bisectors are parallel. The lesson's triangles never have this case; if a student asks, the bisectors never meet.
  - Good follow-ups for class: an equilateral triangle's three bisectors; the 30°-60° and isosceles right triangles inscribed in a circle (the hypotenuse is a diameter); the trigonometry of the your-turn figure (∡KOE ≈ 53°, ∡KOR ≈ 106°); a ladder slipping down a wall, whose midpoint traces a quarter circle because the midpoint of the hypotenuse is always the circumcenter of the right triangle formed with the corner.
  - Stonehenge: the ring of sarsen stones is about 30 m across; its use for marking seasons and eclipses is a widely held idea, and astronomers still debate the details.

### 3.2 `13-2-cyclic-quadrilaterals`: Cyclic Quadrilaterals

**From the source.**
- Hook: Leonardo da Vinci studied the human figure with geometry; the source's illustration is based on a famous notebook drawing of a man in two positions, one matching a square and one a circle; would your own hands and feet touch a circle if you stood in the second position? (L19–23). The answer depends on whether the quadrilateral of hands and feet is cyclic; unlike triangles, not every quadrilateral is (L24–28). The drawing is never redrawn: our own stick figure stands in, and the caption names the original (D6).
- The theorem: a quadrilateral is cyclic if and only if a pair of opposite angles are supplementary (L30–32).
- Forward proof with circle O: ∡A = ½ m arc DCB and ∡C = ½ m arc BAD (inscribed angles), so ∡A + ∡C = ½(m arc DCB + m arc BAD) = ½(360°) = 180° (L34–58).
- Converse, indirectly: draw the circle through A, B, C; suppose D is outside; AD meets the circle again at E; draw EC; ∠B and ∠AEC are supplementary, and so are ∠B and ∠D, so ∡AEC = ∡D; but ∠AEC is an exterior angle of △ECD, so it is larger than ∠D; the inside case goes the same way (L60–88).
- Worked example ZEUS on a circle with m arc EU = 60° and m arc US = 130°; find ∡Z and ∡U (L94–99).
- Problem 20: the guided proof that every isosceles trapezoid MARS (bases MA and SR) is cyclic (L125–159).
- Your turn: problems 10–12 (L121–133): ECHO is a rhombus with ∡E = 112°; is it cyclic?
- Left out: the tangent quadrilateral JOVE (problems 5–9), the VLCN figure (13–19), the tracing problems and algebra of Set II, Brahmagupta's theorem of Set III (guide only, D9).

**Arc.**
- Hook: our stick figure in the two positions (beats 2–3) and a held guess: would your hands and feet touch one circle (`hook-q`, 4). Resolved in `pose-resolved` (30): a symmetric stance makes an isosceles trapezoid, and every isosceles trapezoid is cyclic.
- Confession (`confess`, 26): the indirect proof ruled out only "D outside"; it skipped "D inside". The same argument with the inequality the other way closes it.
- Your turn (`your-turn`, 31): is rhombus ECHO with ∡E = 112° cyclic? No: its opposite angles ∠E and ∠H add to 224°. Tempting wrong answer: "Yes, ∡E + ∡C = 180°", which pairs two angles that share a side. Explained in `your-turn-why` (32).
- Takeaway (33); teaser (34): circles drawn inside a shape, touching every side, instead of around it.

**Colors.**

| Quantity | Color |
| --- | --- |
| the first angle of the opposite pair in focus: ∠A (forward), ∠B (converse), ∠Z (ZEUS), ∠M (MARS), ∠E (your turn) | gold |
| the opposite angle: ∠C, ∠D, ∠U, ∠R, ∠H | pink |
| the arc intercepted by the gold angle: arc DCB; arc EUS in ZEUS | teal |
| the arc intercepted by the pink angle: arc BAD | lavender |
| ∠AEC in the indirect proof | periwinkle (captions say "violet") |
| circles, quadrilaterals, points, names, equal-angle arcs (∠S in MARS, ∠C and ∠O in ECHO); the 60° and 130° labels | white |
| the stick figure, the square, dashed and ghost lines | gray |

Gold and pink are reused for ∠B and ∠D only in the converse scenes, where ∠A and ∠C carry no marks.

**World.**
- Stick figure (`vitruvian`, `pose`, `hook-q`, `pose-resolved`): head circle center (0, 2.6) r 0.45; neck (0, 2.15) to hip (0, −0.6); shoulders at (0, 1.6). First position: hands (±3.0, 1.6), feet (±0.3, −3.6), inside a gray square (−3.3, −3.6)–(3.3, 3.0). Second position: hands (±3.2, 3.0), feet (±1.6, −3.6). Circle through the four ends: center (0, 0.282), r 4.199. Box (−5.5, −5.0)–(5.5, 5.0).
- Main circle (`four-guess`…`whole`, `free-d`…`confess`): circle O, center (0, 0), r 3. A at 200° (−2.819, −1.026), B at 290° (1.026, −2.819), C at 10° (2.954, 0.521), D at 120° (−1.5, 2.598). ∡A = ∡B = 95°, ∡C = ∡D = 85°. Box (−4.4, −4.0)–(4.4, 4.4).
- `drag-d` and `free-d`: D is a free `CH13.handle` starting at (−2.2, 3.4), bounds the box, `project` keeping ABCD convex with every angle at least 20°; within 0.08 of the circle it snaps onto it. Region readout: inside (|OD| < 2.92), on, outside (|OD| > 3.08).
- `slide-d`: D rides `CH13.onCircle([0,0], 3, { from: 25, to: 185, snapDeg: 5 })`, starting at 120°.
- Indirect proof (`indirect-need`, `indirect-e`, `contradiction`): D outside at (−2.2, 3.4), |OD| = 4.05; E (−2.429, 1.760) where AD meets the circle again; EC drawn. `confess`: D slides to (−1.0, 1.2) inside; E becomes (0.444, 2.967), beyond D. No angle readouts in these beats (D7).
- ZEUS (`zeus`, `zeus-u`): same circle; Z at 200° (−2.819, −1.026), E at 280° (0.521, −2.954), U at 340° (2.819, −1.026), S at 110° (−1.026, 2.819). Labels "60°" on arc EU and "130°" on arc US.
- MARS (`mars`, `mars-swap`): M (−3, −1.4), A (3, −1.4), R (1.8, 1.6), S (−1.8, 1.6); circle center (0, −0.86), r 3.048. ∡M = ∡A = 68.2°, ∡R = ∡S = 111.8°. Box (−4.4, −4.2)–(4.4, 2.6).
- Your turn (`your-turn`, `your-turn-why`): E (−2.2, −1.2), C (0.8, −1.2), H (−0.324, 1.582), O (−3.324, 1.582); all sides 3; ∡E = ∡H = 112°, ∡C = ∡O = 68°. The circle through E, C and H (center (−0.7, −0.188), r 1.809) misses O, which lies outside it. Label "112°" at E. Box (−4.4, −2.2)–(2.0, 2.6).

**Habits.**
- (a) Need → idea → do.
  - Forward proof: `proof-need` (12, need: tie ∠A and ∠C to something fixed) → `proof-idea` (13, guess: the Inscribed Angle Theorem) → `arc-a`…`whole` (14–18).
  - Converse: `indirect-need` (23, need: an indirect proof, suppose D is off the circle) → `indirect-e` (24, idea: the second crossing E gives a cyclic ABCE to compare with) → `contradiction` (25, do).
- (b) Tint list: forward scenes `['\\angle A', gold, 'tex']`, `['\\angle C', pink, 'tex']`, `['DCB', teal, 'tex']`, `['BAD', lavender, 'tex']`; converse scenes (`ctx.tint`) `['\\angle B', gold]`, `['\\angle D', pink]`, `['\\angle AEC', periwinkle]`; ZEUS `['\\angle Z', gold]`, `['\\angle U', pink]`, `['EUS', teal]`; MARS `['\\angle M', gold]`, `['\\angle R', pink]`; your turn `['\\angle E', gold]`, `['\\angle H', pink]`. The words "opposite angles" stay white. At most 3 tinted items per caption.
- (c) TMT steps (`CH8.eqs`):
  - `arc-a`: writes `∡A = ½ m arc DCB` (Write; m arc DCB flies from the teal arc's label).
  - `arc-c`: writes `∡C = ½ m arc BAD` (Write, from the lavender arc).
  - `add`: lines 1 and 2 → `∡A + ∡C = ½ m DCB + ½ m BAD`; `extra` = line 2; ∡C and ½ m BAD fly up from line 2, a plus sign writes in each side.
  - `factor`: → `∡A + ∡C = ½(m DCB + m BAD)`; the two ½ merge into one (`key [['½','½']]`), parentheses write.
  - `whole`: → `∡A + ∡C = ½(360°)`; the two arc symbols and the plus fold into 360°, which flies from a white "360°" label on the full circle; then `= 180°` writes.
  - `zeus-u`: `∡Z + ∡U = 180°` (Write) → `∡U = 180° − 95° = 85°`; ∡Z moves across and becomes 95° (95° flies from the blue answer label at Z).
  - `indirect-e`: lines `∡B + ∡AEC = 180°` and `∡B + ∡D = 180°` → `∡AEC = ∡D`; `extra` = line 2; the two ∡B and the two 180° fade; ∡D flies up from line 2. 1.4 s.
  - `mars-swap`: `∡M + ∡S = 180°` → `∡M + ∡R = 180°`; ∡R flies from the line `∡S = ∡R` (`extra`), ∡S fades.
- (d) Live and morphing figures:
  - `drag-d` and `free-d` (live): the learner drags D anywhere; quadrilateral ABCD and its angle marks follow; the readout shows where D is (inside, on, outside) and, in `free-d`, ∡B, ∡D and ∡B + ∡D.
  - `slide-d` (live): D slides on the circle; the gold and pink angle marks and the teal and lavender arcs follow; the readout shows ∡A, ∡C and ∡A + ∡C (always 180°).
  - `confess` (morph, 2 s): D slides from outside to inside; E slides along the circle to beyond D; the periwinkle and pink angle marks follow.
  - `pose-resolved` (morph): the stick figure's hands and feet slide in pairs to a different symmetric stance (hands (±2.6, 3.4), feet (±1.2, −3.6)); the circle through them follows every frame.

**Beats.**

**2 · `vitruvian`** · scene · HOOK
- Screen: a gray square draws on, then our gray stick figure in the first position (arms level, feet together) inside it; a gray note: "our stick figure, not the original drawing".
- Learn: "Leonardo da Vinci studied the human body with geometry. A famous notebook drawing shows a man in two positions: one fits a square, one a circle."
- Teach: "Watch the first position appear."

**3 · `pose`** · scene
- Screen: the figure's arms swing up and its feet slide apart into the second position; white dots mark both hands and both feet; a gray quadrilateral joins the four dots.
- Learn: "In the second position, his hands and feet touch a circle. Their four positions are the corners of a quadrilateral."
- Teach: "Watch the arms and legs move."

**4 · `hook-q`** · guess (held) · HOOK
- Learn: "If you stood the same way, with your own arms and legs, would your hands and feet touch one circle too? Guess now; we'll come back to it."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yes` "Yes, for anyone", `some` "Only for some people", `no` "No". Held.
- Check: right `yes`; wrong `some`.
- After (any): "Saved. Your guess waits in its box. The answer depends on whether that quadrilateral is cyclic."

**5 · `four-guess`** · guess
- Screen: the figure fades; three white points with their circle (the Circumcircle Theorem); a fourth white point D waits off to the side.
- Learn: "Any three points not on a line share a circle. Do any four points, at the corners of a quadrilateral, always lie on one circle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `always` "Always", `some` "Sometimes", `never` "Never".
- Check: right `some`; wrong `always`.
- After (right `some`): "Right: sometimes. The circle is fixed by three corners, and the fourth may or may not land on it. Try it."
- After (`always`, `never`): "Sometimes. The circle is fixed by three of the corners, and the fourth may or may not land on it. Try it."
- Teach after: "Drag D on the next step."

**6 · `drag-d`** · explore (live)
- Screen: the white circle through A, B, C; the handle D; quadrilateral ABCD; readout "D is: outside".
- Learn: "The circle through A, B and C is fixed. Drag D outside it, onto it and inside it, and watch the quadrilateral."
- Teach: "Drag the white dot D to all three places."
- Do: `CH13.handle` id `D` with the World rules.
- Done: outside, on and inside each visited. Counter "places: n of 3". After: "Only when D sits exactly on the circle do all four corners share one."

**7 · `cyclic-quad`** · reveal
- Screen: D snaps to 120° on the circle; ABCD draws white and bold; the label "cyclic quadrilateral" writes.
- Learn: "A quadrilateral whose four corners lie on one circle is a *cyclic quadrilateral*. Unlike triangles, quadrilaterals aren't all cyclic."
- Teach: "Read the new label."

**8 · `opposite`** · scene
- Screen: the gold arc mark at ∠A and the pink arc mark at ∠C draw on; then a faint gray mark at ∠B and ∠D.
- Learn: "Angles at corners that don't share a side are *opposite angles*: ∠A and ∠C are one pair, ∠B and ∠D the other."
- Teach: "Look at the gold and pink angle marks."

**9 · `sum-guess`** · guess
- Learn: "If D slides along the circle, ∠A and ∠C both change. What happens to their sum, ∡A + ∡C?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `grows` "It grows as D moves up", `wobbles` "It changes, up and down", `same` "It stays the same".
- Check: right `same`; wrong `wobbles`.
- After (any): "Saved. Now slide D and watch the sum." (Judged in `slide-d`.)

**10 · `slide-d`** · explore (live)
- Screen: D on the circle with its handle; `CH7.readout` rows ∡A, ∡C, ∡A + ∡C.
- Learn: "Slide D along the circle. ∡A and ∡C change, but watch the bottom row of the readout."
- Teach: "Drag the white dot D to three spots."
- Do: `CH13.handle` id `D` with the World projection.
- Done: three releases at least 20° apart. Counter "spots: n of 3". Then `sum-guess` is judged (blue frame on `same`).
- After (right `same`): "Right. The sum stays at 180°: in a cyclic quadrilateral, opposite angles are supplementary."
- After (`grows`, `wobbles`): "Each angle changes, but one grows exactly as the other shrinks. The sum stays at 180°: the angles are supplementary."

**11 · `both-pairs`** · reveal
- Screen: the readout swaps to ∡B, ∡D, ∡B + ∡D (180°); gold and pink move to ∠B and ∠D for one second, then back.
- Learn: "The other pair does the same: ∡B + ∡D = 180°. Since the four angles add to 360°, one pair at 180° makes the other 180° too."
- Teach: "Watch the readout for the other pair."

**12 · `proof-need`** · scene
- Screen: the readout fades; the center O is marked; D rests at 120°.
- Learn: "Why always 180°? We need to tie ∠A and ∠C to something that can't change as D moves, and the circle itself is the obvious candidate."
- Teach: "Look at the circle and its center O."

**13 · `proof-idea`** · guess
- Learn: "Which fact about circles tells us the size of an angle like ∠A, whose corner sits on the circle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `insc` "An inscribed angle is half its arc", `radii` "All radii are equal", `tan` "A tangent is ⊥ to the radius".
- Check: right `insc`; wrong `radii`.
- After (right `insc`): "Right: the Inscribed Angle Theorem. ∠A and ∠C are inscribed angles, so each is half the arc it intercepts."
- After (`radii`, `tan`): "Those don't measure an angle at the circle. ∠A is an inscribed angle, so it is half its arc (Inscribed Angle Theorem)."
- Teach after: "Read the fact in the caption."

**14 · `arc-a`** · reveal
- Screen: the teal arc DCB draws on (the arc ∠A opens onto); `∡A = ½ m arc DCB` writes.
- Learn: "∠A intercepts arc DCB, the teal arc across from it. So ∡A is half of arc DCB."
- Teach: "Follow ∠A's sides to the teal arc."

**15 · `arc-c`** · reveal
- Screen: the lavender arc BAD draws on; `∡C = ½ m arc BAD` writes.
- Learn: "∠C intercepts the other arc, BAD, shown in lavender. So ∡C is half of arc BAD."
- Teach: "Follow ∠C's sides to the lavender arc."

**16 · `add`** · reveal (TMT)
- Learn: "Add the two lines. The left side becomes ∡A + ∡C, and the right side the sum of the two halves."
- Teach: "Watch the second line join the first."

**17 · `factor`** · reveal (TMT)
- Learn: "Both halves have a ½, so take it out once: the sum is half of the two arcs together."
- Teach: "Watch the two halves merge."

**18 · `whole`** · reveal (TMT)
- Screen: the teal and lavender arcs pulse; together they make the whole circle, labeled 360°.
- Learn: "The two arcs together make the whole circle, which measures 360°. Half of 360° is 180°, whatever D does."
- Teach: "Watch 360° fly into the equation."

**19 · `zeus`** · guess
- Screen: ZEUS on the circle; labels "60°" on arc EU and "130°" on arc US; a gold "?" at ∠Z.
- Learn: "ZEUS is a cyclic quadrilateral. Arc EU measures 60° and arc US 130°. What is ∡Z?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `n95` "95°", `n190` "190°", `n65` "65°", `n85` "85°".
- Check: right `n95`; wrong `n190`.
- After (right `n95`): "Right. ∠Z intercepts arc EUS, which is 60° + 130° = 190°, and an inscribed angle is half its arc: 95°."
- After (`n190`): "190° is the whole arc EUS. ∠Z is an inscribed angle, so it is half of that: 95°."
- After (`n65`): "∠Z intercepts all of arc EUS, 60° + 130° = 190°, not just arc US. Half of 190° is 95°."
- After (`n85`): "That's the angle across from Z. ∠Z intercepts arc EUS = 190°, so it measures 95°."
- Teach after: "Compare your pick with the blue answer."

**20 · `zeus-u`** · reveal (TMT)
- Screen: the pink mark at ∠U; the TMT in *Habits (c)*.
- Learn: "Now ∠U comes free: ZEUS is cyclic, so ∠Z and ∠U are supplementary. ∡U = 180° − 95° = 85°."
- Teach: "Watch 95° move into the equation."

**21 · `converse-q`** · scene
- Screen: back to circle O with A, B, C; the marks move to ∠B (gold) and ∠D (pink); D lifts off the circle to (−2.2, 3.4).
- Learn: "Now turn it around. If ∡B + ∡D = 180° in some quadrilateral, must its corners lie on one circle? First, watch what the sum does."
- Teach: "Watch D lift off the circle."

**22 · `free-d`** · explore (live)
- Screen: the handle D; readout rows: place (outside / on / inside), ∡B, ∡D, ∡B + ∡D.
- Learn: "Drag D outside the circle, onto it and inside it. Watch ∡B + ∡D each time."
- Teach: "Drag the white dot D to all three places."
- Do: `CH13.handle` id `D` (same rules as `drag-d`).
- Done: all three places visited. Counter "places: n of 3". After: "Outside, the sum is under 180°; inside, over 180°. Only on the circle is it exactly 180°."

**23 · `indirect-need`** · scene
- Screen: D outside at (−2.2, 3.4); readouts fade; a gray "suppose" tag by D.
- Learn: "To prove it, use an indirect proof. Suppose ∡B + ∡D = 180° but D is outside the circle, and look for a contradiction."
- Teach: "Look at D outside the circle."

**24 · `indirect-e`** · reveal (TMT)
- Screen: AD draws; E marks where it crosses the circle; EC draws; the periwinkle mark at ∠AEC; the two lines and the TMT in *Habits (c)*.
- Learn: "AD crosses the circle at E. ABCE is cyclic, so ∠B and ∠AEC are supplementary. ∠B and ∠D are too, so ∡AEC = ∡D (Supplement Theorem)."
- Teach: "Watch the two equations collapse to one."

**25 · `contradiction`** · reveal
- Screen: △ECD shades; ∠AEC flashes as an exterior angle of it, and ∠D as a remote interior angle; a gray "≠".
- Learn: "But ∠AEC is an exterior angle of △ECD, so it's larger than ∠D (Exterior Angle Theorem). It can't also equal ∠D. So D isn't outside."
- Teach: "Find the exterior angle at E."

**26 · `confess`** · reveal (morph) · CONFESSION
- Screen: the morph in *Habits (d)*: D slides inside; E slides past it; now ∠D is the exterior angle of △ECD.
- Learn: "I have to confess: I skipped a case. D could be inside. Then ∠D is the exterior angle, larger than ∠AEC: a contradiction again. So D is on the circle."
- Teach: "Watch D move inside the circle."

**27 · `card`** · card
- Screen: D returns to 120°; `CH8.card` "Cyclic Quadrilateral Theorem".
- Learn: "Both directions together: a quadrilateral is cyclic if and only if a pair of opposite angles are supplementary. The Cyclic Quadrilateral Theorem."
- Teach: "Read the card."

**28 · `mars`** · scene
- Screen: isosceles trapezoid MARS with ticks on MS and AR; the arrows on MA and SR; the gold mark at ∠M and a white mark at ∠S; `∡M + ∡S = 180°` writes, and below it `∡S = ∡R`.
- Learn: "MARS is an isosceles trapezoid with bases MA and SR. ∠M and ∠S are same-side interior angles, so they add to 180°; base angles ∠S and ∠R are equal."
- Teach: "Look at the marks at M, S and R."

**29 · `mars-swap`** · reveal (TMT)
- Screen: the TMT in *Habits (c)*; the pink mark at ∠R; the circle draws on through M, A, R and S.
- Learn: "Swap ∠S for its equal ∠R: ∡M + ∡R = 180°. Opposite angles are supplementary, so MARS is cyclic. Every isosceles trapezoid is."
- Teach: "Watch ∠R replace ∠S."

**30 · `pose-resolved`** · reveal (morph) · HOOK RESOLVED
- Screen: the stick figure returns in the second position; its hands and feet form an isosceles trapezoid (hands level, feet level, both centered); the circle draws through them; then the morph in *Habits (d)* changes the stance and the circle follows. The held options are rebuilt and judged: blue frame on `yes`.
- Learn: "Standing evenly, your hands are level and so are your feet: an isosceles trapezoid. Every isosceles trapezoid is cyclic, so yes, they touch a circle."
- Teach: "Compare your guess with the answer."
- After (right `yes`): "Right. Any even stance gives an isosceles trapezoid, and every isosceles trapezoid is cyclic."
- After (`some`, `no`): "Yes, for anyone standing evenly: the hands and feet make an isosceles trapezoid, and every isosceles trapezoid is cyclic."

**31 · `your-turn`** · guess · YOUR TURN
- Screen: rhombus ECHO with all four sides ticked; the gold mark and "112°" at ∠E.
- Learn: "Your turn. ECHO is a rhombus, and ∡E = 112°. Is ECHO cyclic?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `no` "No: ∡E + ∡H = 224°", `yesc` "Yes: ∡E + ∡C = 180°", `yess` "Yes: all four sides are equal"; `markWrong: true`.
- Check: right `no`; wrong `yesc`.
- After (right `no`): "Right. A rhombus's opposite angles are equal, so ∡H = 112° too, and 112° + 112° = 224°, not 180°."
- After (`yesc`): "∠E and ∠C share the side EC; they aren't opposite. The opposite angles are ∠E and ∠H, and they add to 224°."
- After (`yess`): "Equal sides aren't the test. The opposite angles ∠E and ∠H are both 112°, adding to 224°, so ECHO is not cyclic."
- Teach after: "Compare your pick with the blue answer."

**32 · `your-turn-why`** · reveal · tempting answer explained
- Screen: ∠E and ∠C flash with their shared side EC; then ∠E (gold) and ∠H (pink) with "112°" each; the circle through E, C and H draws and misses O, which sits outside it.
- Learn: "∠E and ∠C add to 180° in every parallelogram, because they share a side. The test needs opposite angles, ∠E and ∠H, and they make 224°."
- Teach: "Watch the circle miss O."

**33 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: (1) "Unlike triangles, not every quadrilateral is cyclic." (2) "Cyclic exactly when a pair of opposite angles add to 180°." (3) "Why: each opposite angle is half its arc, and the two arcs make 360°." (4) "Every isosceles trapezoid is cyclic; a rhombus that isn't a square is not."
- Learn: "Keep these four. To test four points, look at opposite angles, not neighbors."
- Teach: "Read the four points."

**34 · `teaser`** · scene · TEASER
- Screen: everything fades; a circle draws inside a triangle, touching all three sides.
- Learn: "So far every circle went around a shape, through its corners. Next: circles drawn inside a shape, touching every side."
- Teach: "Watch the circle fit inside."

**Interactions.**

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-q` | `W.options` (held) | `yes` | `some` |
| `four-guess` | `W.options` | `some` | `always` |
| `drag-d` | explore | drag D to (−2.2, 3.4) [outside], (−1.5, 2.598) [on, snaps], (−1.0, 1.2) [inside] | — |
| `sum-guess` | `W.options` (judged in `slide-d`) | `same` | `wobbles` |
| `slide-d` | explore | drag D to 60° (1.5, 2.598), 100° (−0.521, 2.954), 160° (−2.819, 1.026) | — |
| `proof-idea` | `W.options` | `insc` | `radii` |
| `zeus` | `W.options` | `n95` | `n190` |
| `free-d` | explore | as `drag-d` | — |
| `your-turn` | `W.options`, `markWrong` | `no` | `yesc` |

**Teacher's guide.**
- Big idea and time (about 14 minutes): four points share a circle exactly when a pair of opposite angles of their quadrilateral add to 180°.
- Concepts and how they are covered:
  - Cyclic quadrilateral; opposite angles: by dragging the fourth corner on and off the circle (5–8).
  - Forward direction: guessed and seen live (9–11), proved with inscribed angles and the 360° circle (12–18), used on ZEUS (19–20).
  - Converse: seen live (21–22), proved indirectly (23–26), including the case the first pass skipped.
  - Cyclic Quadrilateral Theorem (27); isosceles trapezoids are cyclic (28–30).
- Examples: our stand-in for Leonardo da Vinci's figure; quadrilateral ABCD; ZEUS; MARS; the your turn (rhombus ECHO).
- Where students go wrong:
  - Pairing consecutive angles instead of opposite ones (the your turn's tempting answer; in a parallelogram consecutive angles always add to 180°).
  - Forgetting to halve the arc (`zeus` option 190°).
  - Taking "a pair" as "both pairs": one pair supplementary is enough, since the four angles add to 360°.
  - In the indirect proof, missing why ∠AEC is exterior to △ECD: A, E, D are on one line with E between A and D.
- Background for the teacher:
  - Squares, rectangles and isosceles trapezoids are cyclic; a parallelogram is cyclic only if it is a rectangle; a rhombus only if it is a square; a kite only if two of its angles are right.
  - A quadrilateral made of two tangent segments from one point and the two radii to their points of tangency is cyclic, because the two angles at the points of tangency are right.
  - Brahmagupta, an Indian mathematician of the 600s, found an area formula for cyclic quadrilaterals extending Heron's Theorem, and showed that in a cyclic quadrilateral with perpendicular diagonals, the line from their crossing through the midpoint of a side is perpendicular to the opposite side.
  - Leonardo da Vinci's drawing (around 1490) illustrates proportions described by the Roman architect Vitruvius; its circle is centered at the navel and its square at the groin, which is why the man moves.

### 3.3 `13-3-incircles`: Incircles

**From the source.**
- Hook: atoms are tiny (a gold atom's radius is about one hundred-millionth of a centimeter); in 1979 Hatsujiro Hashimoto and his team at Osaka University in Japan photographed a gold film through an electron microscope, the atoms showing as white dots (L5–14). A diagram of the pattern draws each atom as a circle inscribed in a rhombus, its incircle (L15–18). The photograph is never redrawn: our own field of soft dots stands in, and the caption names it (D6).
- Definitions: a circle inscribed in a polygon (each side tangent to it), incircle, incenter (L20–25). Every triangle is cyclic; now every triangle also has an incircle (L26–33).
- The theorem that the angle bisectors of a triangle are concurrent: bisectors of ∠A and ∠B meet at P; perpendiculars PD ⊥ AC, PE ⊥ AB, PF ⊥ BC; △PAD ≅ △PAE and △PBE ≅ △PBF (AAS), so PD = PE = PF; then △PCD ≅ △PCF (HL), so CP bisects ∠C (L36–51).
- The corollary that every triangle has an incircle, by the converse of the Tangent Radius Theorem (L53–61).
- The construction of an inscribed circle: bisect two angles, drop a perpendicular from their meeting point to a side (L62–70).
- Problems: tangent segments from each corner are equal (problem 7, L97–103); can the incenter be outside, or on a side (problems 13–14, L82–86)? Which quadrilaterals have incircles; must their angle bisectors meet; do all parallelograms have incircles (problems 15–20, L88–127)?
- Your turn: problems 21–22 (L131–139): the sides of △AIO are tangent to a circle; AR = 3, IZ = 2, NO = 5; find the perimeter.
- Left out: the area problem 23, the squares problems 24–25, the proof problems, the right-triangle formula from a Hebrew geometry book in Set III, the cartoon (guide only, D9).

**Arc.**
- Hook: the gold-atom stand-in and the diagram of circles in rhombuses (beats 2–4), and a held guess: can every four-sided shape hold a circle touching all four sides (`hook-q`, 5)? Resolved in `rhombus` (31) and `rhombus-why` (32): among parallelograms, only rhombuses do; a quadrilateral needs its four angle bisectors to meet at one point.
- Confession: none (D27).
- Your turn (`your-turn`, 29): the perimeter of △AIO (20). Tempting wrong answer: 10, adding the three given lengths once each, though each corner has two equal tangent segments. Explained in `your-turn-why` (30).
- Takeaway (33); teaser (34): one test that decides, for any three lines from the corners, whether they meet.

**Colors.**

| Quantity | Color |
| --- | --- |
| angle bisectors and the incenter's dot P | gold |
| the equal distances PD, PE, PF (QD, QE, QF in the explore; radii of the incircle) and their readouts | teal |
| triangles, circles, points, names, tick marks on equal tangent segments, right-angle squares; the 3, 2, 5 labels | white |
| the atom stand-in, compass arcs, ghost lines, the small rectangle where a parallelogram's bisectors fail to meet | gray |

**World.**
- Atoms (`atoms`, `tiny`, `atom-diagram`): our stand-in is a slanted grid of soft white dots (radius 0.22, blurred edge), rows 1.04 apart, each row shifted 0.6, spacing 1.2 along a row; box (−5, −3)–(5, 3). In `atom-diagram` each dot grows into a white circle of radius 0.52 inside a gray rhombus of side 1.2 with angles 60° and 120° (the rhombuses tile the box).
- Main triangle (`triangle-first`…`corollary-card`, `build-need`…`tangent-segs`): A (−3, −1.6), B (3.2, −1.6), C (0.4, 2.8); angles 52.3°, 57.5°, 70.2°. Incenter P (0.273, 0.007), inradius 1.607; feet D (−0.999, 0.990) on CA, E (0.273, −1.6) on AB, F (1.628, 0.870) on BC. Tangent lengths AD = AE = 3.273, BE = BF = 2.927, CD = CF = 2.288. Box (−4.0, −2.4)–(4.2, 3.4).
- `equal-explore`: Q is a `CH13.handle` starting at (1.6, −0.9), `project: CH13.inTriangle(A, B, C, { margin: 0.15 })`, magnet 0.12 onto P.
- `drag-inc`: A, B fixed; C the handle from (0.4, 2.8); `CH13.tri` with `minAngle: 18`, C kept in (−4.0, 0.3)–(4.2, 3.2). Test positions: C (0.1, 1.5) right at C (snaps), incenter (0.100, −0.316); C (0.4, 0.4) obtuse (∡C = 114.0°), incenter (0.352, −0.687); C (−4.0, 1.0) obtuse at A (111.0°), incenter (−2.335, −0.631).
- Construction: compass arcs of radius 1.0 at A and 0.9 at B for the bisectors; the perpendicular from P to AB uses arcs of radius 2.2 from P.
- Your turn (`your-turn`, `your-turn-why`): A (−4, −2), I (−1.5, 2.33), O (4, −2); points of tangency R (−2.5, 0.598) on AI, Z (0.071, 1.093) on IO, N (−1, −2) on AO; circle center (−1, −0.268), r 1.732. AI = 5, IO = 7, OA = 8. Labels "3" by AR, "2" by IZ, "5" by NO. Box (−5.0, −2.8)–(5.0, 3.0).
- Rhombus (`rhombus`, `rhombus-why`): A (−3, −1.5), B (1, −1.5) fixed; D is a `CH13.handle` from (−2, 1.5) with `project: CH13.inBox([-3.6, 0.8, 0.8, 2.4])` and `magnet: [{ onto: (p) => the nearest point of the circle of radius 4 about A, within: 0.12 }]` (a rhombus); C = B + D − A. The outline is a `CH7.poly` with function points; the four gold angle bisectors are `CH6.line`s whose ends follow `CH13.bisectorDir`, each clipped to the parallelogram. Rhombus test position D (−0.6, 1.7): C (3.4, 1.7), the diagonals meet at (0.2, 0.1), incircle radius 1.6. Box (−4.2, −2.4)–(4.6, 2.8).

**Habits.**
- (a) Need → idea → do.
  - The equal-distance point: `triangle-first` (7, need: a point equally far from all three sides) → `equal-explore`, `two-sides-guess` (8–9, idea: explore, then guess where points equally far from two sides lie) → `bis-b`…`chain` (11–14, do).
  - The third bisector: `third-guess` (15) → `hl` (16).
  - The construction: `build-need` (22, need: P alone isn't the circle; we need its radius too) → `build-idea` (23, guess: the perpendicular from P) → `build-1`…`build-4` (24–27).
- (b) Tint list (lesson-wide from `equal-explore`): `['PD', teal, 'tex']`, `['PE', teal, 'tex']`, `['PF', teal, 'tex']`, `['angle bisector', gold, 'text']`, `['angle bisectors', gold, 'text']`, `['incenter', gold, 'text']`; `ctx.tint` in `equal-explore`: `['QD', teal]`, `['QE', teal]`, `['QF', teal]`. At most 3 tinted items per caption.
- (c) TMT steps:
  - `aas-a`: writes `PD = PE` (Write).
  - `aas-b`: writes `PE = PF` (Write).
  - `chain`: the two lines → `PD = PE = PF`; `extra` = line 2; the two PE merge. 1.2 s.
  - `your-turn-why`: `p = AI + IO + OA` → `p = (3 + 2) + (2 + 5) + (5 + 3)`; each pair flies from the white labels on the two tangent segments of that side; then `= 20` writes.
- (d) Live and morphing figures:
  - `equal-explore` (live): the learner drags Q; the teal perpendiculars QD, QE, QF with their right-angle squares follow; the readout shows the three lengths.
  - `bis-a` (morph, 2 s): a white point slides along the gold bisector of ∠A from near A to P's side; its two teal distances to AB and AC stay equal; the readout shows both.
  - `drag-inc` (live): the learner drags C; the three gold bisectors, P, the incircle and its teal radii follow; the readout shows the kind and the three angles.
  - `rhombus` (live): the learner drags D; the four gold angle bisectors follow; the readout shows "bisectors meet at: 4 points" or "1 point"; at 1 point the incircle draws.

**Beats.**

**2 · `atoms`** · scene · HOOK
- Screen: our field of soft white dots fades in row by row; a gray note: "our stand-in, not the photograph".
- Learn: "In 1979, Hatsujiro Hashimoto's team at Osaka University photographed a gold film through an electron microscope. Each white dot was a single atom."
- Teach: "Watch the dots appear."

**3 · `tiny`** · scene
- Screen: the view zooms into one dot; a gray scale bar reads "about one hundred-millionth of a centimeter" beside its radius.
- Learn: "That is astonishing, because a gold atom's radius is only about one hundred-millionth of a centimeter."
- Teach: "Watch the zoom into one atom."

**4 · `atom-diagram`** · scene
- Screen: zoom back out; each dot grows into a white circle and a gray rhombus draws around it, so the rhombuses tile the picture; the four touching points of one circle are marked.
- Learn: "A diagram of the pattern draws each atom as a circle inside a rhombus. Each circle touches all four sides of its rhombus."
- Teach: "Look at the four touching points."

**5 · `hook-q`** · guess (held) · HOOK
- Learn: "Could any four-sided shape hold a circle that touches all four of its sides? Guess now; we'll come back to it."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `any` "Yes, any of them", `some` "Only some of them", `none` "Only rhombuses can". Held.
- Check: right `some`; wrong `any`.
- After (any): "Saved. Your guess waits in its box. First, the words for this, then the simplest shape: a triangle."

**6 · `inscribed-word`** · reveal
- Screen: one rhombus and its circle stay; the other rhombuses fade; at each touching point a short white tangent mark flashes; labels "incircle" and "incenter" write.
- Learn: "A circle is *inscribed* in a polygon when every side is tangent to it. It's the polygon's *incircle*, and its center is the *incenter*."
- Teach: "Read the two new labels."

**7 · `triangle-first`** · scene
- Screen: the rhombus fades; △ABC draws on; a gray "?" inside it.
- Learn: "Every triangle has a circle through its corners. Does each also have one touching all three sides? Its center would be equally far from each side."
- Teach: "Look at the empty triangle."

**8 · `equal-explore`** · explore (live)
- Screen: the white handle Q inside the triangle; the teal perpendiculars QD, QE, QF with right-angle squares; `CH7.readout` rows QD, QE, QF.
- Learn: "The distance from a point to a side is measured along the perpendicular. Drag Q until all three teal distances are equal."
- Teach: "Drag the white dot Q until the three match."
- Do: `CH13.handle` id `Q`, with the World projection and magnet.
- Done: |QD − QE| and |QE − QF| both under 0.05 (the magnet lands Q on P). Counter "equal: n of 3" (how many of the three agree within 0.05). After: "Found it: one spot where all three are equal. But why does such a spot always exist? Take two sides first."

**9 · `two-sides-guess`** · guess
- Screen: Q's three distances fade; sides AB and AC glow.
- Learn: "Ignore BC for now. Where are all the points that are equally far from side AB and side AC?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `bis` "On the ray that bisects ∠A", `pbis` "On the perpendicular bisector of BC", `mid` "On the line from A to BC's midpoint".
- Check: right `bis`; wrong `pbis`.
- After (right `bis`): "Right. A point on the bisector of ∠A is equally far from both sides of the angle. Watch."
- After (`pbis`): "That line keeps equal distances from B and C, the corners, not from the sides. For two sides, use the ray that bisects ∠A."
- After (`mid`): "That line splits BC, not the angle. Points equally far from AB and AC lie on the ray that bisects ∠A."
- Teach after: "Watch the point slide on the next step."

**10 · `bis-a`** · reveal (morph)
- Screen: the gold angle bisector of ∠A draws on; a white point slides along it (*Habits (d)*) with its two teal distances; readout rows for the two distances, always equal.
- Learn: "As the point slides along the angle bisector of ∠A, its distances to AB and AC stay equal."
- Teach: "Watch the two teal distances stay equal."

**11 · `bis-b`** · scene
- Screen: the gold angle bisector of ∠B draws on; the two gold rays cross; the gold dot P lands there; PD, PE and PF draw in teal with right-angle squares.
- Learn: "Bisect ∠B too. The two angle bisectors cross at a point P. From P, draw the perpendiculars to the three sides, meeting them at D, E and F."
- Teach: "Watch the second bisector cross the first."

**12 · `aas-a`** · reveal
- Screen: △PAD and △PAE shade; the right angles at D and E flash, then the equal halves of ∠A, then the shared PA; `PD = PE` writes.
- Learn: "△PAD and △PAE have equal right angles, equal angles at A, and the shared side PA. So they are congruent by AAS, and PD = PE."
- Teach: "Watch the matching parts flash."

**13 · `aas-b`** · reveal
- Screen: the shading moves to △PBE and △PBF; parts flash; `PE = PF` writes.
- Learn: "The same reason works at B: △PBE ≅ △PBF by AAS, so PE = PF."
- Teach: "Watch the second pair of triangles."

**14 · `chain`** · reveal (TMT)
- Learn: "Put them together: PD = PE = PF. P is equally far from all three sides, which is what we wanted."
- Teach: "Watch the two lines join into one."

**15 · `third-guess`** · guess
- Screen: a gray segment CP draws on; the two parts of ∠C get gray "?" marks.
- Learn: "We used only two angle bisectors. Now draw CP. Does it bisect ∠C?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yes` "Yes, in every triangle", `this` "Only in this triangle", `no` "No, it misses slightly".
- Check: right `yes`; wrong `this`.
- After (right `yes`): "Right, in every triangle. See why next."
- After (`this`, `no`): "It bisects ∠C in every triangle. See why next."
- Teach after: "Read why on the next step."

**16 · `hl`** · reveal
- Screen: △PCD and △PCF shade; the shared hypotenuse PC and the equal legs PD = PF flash; CP turns gold.
- Learn: "△PCD and △PCF are right triangles with the same hypotenuse PC and equal legs PD and PF. So they're congruent by HL, and CP bisects ∠C."
- Teach: "Watch the right triangles flash."

**17 · `incenter-card`** · card
- Screen: all three gold bisectors pulse through P; `CH8.card` "Incenter Theorem".
- Learn: "So all three angle bisectors pass through P: they are concurrent. That's the Incenter Theorem, and it holds for every triangle."
- Teach: "Read the card."

**18 · `incircle`** · reveal
- Screen: the white circle with center P and radius PD draws on through D, E and F; the right-angle squares at D, E, F flash.
- Learn: "PD = PE = PF, so a circle centered at P passes through D, E and F. Each side is perpendicular to a radius at its end, so each side is tangent."
- Teach: "Watch the circle touch each side."

**19 · `corollary-card`** · card
- Screen: labels "incircle" and "incenter"; `CH8.card` "Incircle Corollary".
- Learn: "That's why every triangle has an incircle: its incenter is where the angle bisectors meet, and its radius is the distance to any side."
- Teach: "Read the card."

**20 · `outside-guess`** · guess
- Learn: "The circumcenter of an obtuse triangle sits outside it. Can the incenter ever be outside the triangle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `obtuse` "Yes, when the triangle is obtuse", `right` "Only on a right triangle's side", `never` "No, never".
- Check: right `never`; wrong `obtuse`.
- After (any): "Saved. Drag the triangle and see." (Judged in `drag-inc`.)

**21 · `drag-inc`** · explore (live)
- Screen: the handle C; the gold bisectors, P, the incircle and its teal radii follow; readout rows: kind and ∡A, ∡B, ∡C.
- Learn: "Drag C to make the triangle acute, right and obtuse. Watch where the incenter goes each time."
- Teach: "Drag the white dot C into all three shapes."
- Do: `CH13.tri` with the World rules.
- Done: all three kinds visited. Counter "shapes: n of 3". Then `outside-guess` is judged (blue frame on `never`).
- After (right `never`): "Right. The incenter is always inside: each angle bisector runs into the triangle, so they meet inside it."
- After (`obtuse`, `right`): "The incenter stays inside every time: each angle bisector runs into the triangle, so they meet inside it."

**22 · `build-need`** · scene
- Screen: back to the main triangle, bare; the gray compass and straightedge beside it.
- Learn: "Now construct the incircle with straightedge and compass. Finding P isn't the whole job: we also need the exact radius to open the compass to."
- Teach: "Look at the tools beside the triangle."

**23 · `build-idea`** · guess
- Learn: "Once P is found, how do we get the radius of the incircle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `perp` "Drop a perpendicular from P to a side", `corner` "Open from P to a corner", `mid` "Open from P to a side's midpoint".
- Check: right `perp`; wrong `corner`.
- After (right `perp`): "Right. The radius is the distance from P to a side, and that is measured along the perpendicular."
- After (`corner`): "A corner is farther away than the sides, so that circle would cross them. The radius is the perpendicular distance to a side."
- After (`mid`): "The midpoint is usually not where the circle touches. The radius is the perpendicular distance from P to a side."
- Teach after: "Read the plan in the caption."

**24 · `build-1`** · scene
- Screen: `CH13.construct.angleBisector(A, B, C)` (vertex A): an arc from A crosses both sides; arcs from those two crossings meet; the straightedge draws the gold ray.
- Learn: "Step 1: bisect ∠A. Swing an arc from A across both sides, then equal arcs from the two crossings. The ray through their meeting point bisects ∠A."
- Teach: "Watch the compass bisect ∠A."

**25 · `build-2`** · scene
- Screen: the same at B; the gold dot P lands where the rays cross.
- Learn: "Step 2: bisect ∠B the same way. The two angle bisectors cross at the incenter P."
- Teach: "Watch the second bisector find P."

**26 · `build-3`** · scene
- Screen: `perpFrom(P, A, B)`: an arc from P cuts AB twice; arcs from those points meet below AB; the straightedge draws the perpendicular; E is marked with a right-angle square.
- Learn: "Step 3: construct the perpendicular from P to side AB. Where it meets AB, at E, is where the circle will touch."
- Teach: "Watch the perpendicular drop from P."

**27 · `build-4`** · scene
- Screen: `CH13.construct.circle(P, E)`: the compass sets on P, opens to E and sweeps the incircle.
- Learn: "Step 4: put the compass point on P, open it to E and draw. The circle touches all three sides, because PD = PE = PF."
- Teach: "Watch the compass draw the incircle."

**28 · `tangent-segs`** · reveal
- Screen: from each corner its two tangent segments flash in turn with matching ticks (one tick at A, two at B, three at C).
- Learn: "From each corner, the two tangent segments to the incircle are equal: AD = AE, BE = BF, CF = CD (Tangent Segments Theorem)."
- Teach: "Look at the matching tick marks."

**29 · `your-turn`** · guess · YOUR TURN
- Screen: △AIO with its incircle; points R, Z, N; labels "3" by AR, "2" by IZ, "5" by NO.
- Learn: "Your turn. The sides of △AIO are tangent to the circle, with AR = 3, IZ = 2 and NO = 5. What is the perimeter of △AIO?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `n10` "10", `n15` "15", `n20` "20", `n30` "30"; `markWrong: true`.
- Check: right `n20`; wrong `n10`.
- After (right `n20`): "Right: 20. Each length appears twice. See the next step."
- After (`n10`): "10 counts each length once. But each corner has two equal tangent segments, so each length is on the triangle twice."
- After (`n15`, `n30`): "Each of the three lengths appears exactly twice, once on each side from its corner: 2 × (3 + 2 + 5) = 20."
- Teach after: "Compare your pick with the blue answer."

**30 · `your-turn-why`** · reveal (TMT) · tempting answer explained
- Screen: the partner segments flash: AN = 3, IR = 2, OZ = 5 write on; the TMT in *Habits (c)*.
- Learn: "From A, AR = AN = 3; from I, IZ = IR = 2; from O, NO = OZ = 5. Every side is two of these, so the perimeter is 5 + 7 + 8 = 20."
- Teach: "Watch each pair fly into the sum."

**31 · `rhombus`** · explore (live) · HOOK RESOLVED
- Screen: parallelogram ABCD with handle D; the four gold angle bisectors; a small gray rectangle where they cross; readout "bisectors meet at: 4 points".
- Learn: "Back to four-sided shapes. Drag D and watch the four angle bisectors. When do they all meet at one point?"
- Teach: "Drag the white dot D until all four meet."
- Do: `CH13.handle` id `D` with the World magnet.
- Done: one rhombus snap (readout "1 point"; the incircle draws) and one release far from it. Counter "shapes: n of 2". Then the held `hook-q` is rebuilt and judged (blue frame on `some`).
- After (right `some`): "Right. Among these parallelograms, only a rhombus has its four bisectors meet, so only it can hold a circle touching all four sides."
- After (`any`): "Most of these parallelograms have no incircle: their four bisectors don't meet. Only some shapes, like a rhombus, have one."
- After (`none`): "Rhombuses work, as in the atoms, but they aren't the only ones: a kite has an incircle too. The test: do the four angle bisectors meet?"

**32 · `rhombus-why`** · reveal
- Screen: D at the rhombus position; diagonal AC splits it into △ABC and △ADC (shaded), with all sides ticked; then diagonal BD the same way; the incircle centered where they cross.
- Learn: "Why a rhombus? Its diagonal AC makes △ABC ≅ △ADC by S.S.S., so AC bisects ∠A and ∠C; BD likewise. All four bisectors meet where the diagonals cross."
- Teach: "Watch each diagonal split the angles."

**33 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: (1) "Every triangle has an incircle, touching each side." (2) "Its center, the incenter, is where the angle bisectors meet; it's always inside." (3) "The radius is the perpendicular distance from the incenter to any side." (4) "A quadrilateral has an incircle only if its four angle bisectors meet at one point."
- Learn: "Keep these four. Circumcircle: perpendicular bisectors of the sides. Incircle: bisectors of the angles."
- Teach: "Read the four points."

**34 · `teaser`** · scene · TEASER
- Screen: a triangle; three gray lines run from its corners to the opposite sides; one line slides along its side, and the three lines meet, then miss.
- Learn: "Perpendicular bisectors meet, and so do angle bisectors. Is there one test for any three lines from the corners? An Italian engineer found it."
- Teach: "Watch the three lines meet and miss."

**Interactions.**

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-q` | `W.options` (held) | `some` | `any` |
| `equal-explore` | explore | drag Q to (0.30, 0.02) (the magnet lands it on P) | — |
| `two-sides-guess` | `W.options` | `bis` | `pbis` |
| `third-guess` | `W.options` | `yes` | `this` |
| `outside-guess` | `W.options` (judged in `drag-inc`) | `never` | `obtuse` |
| `drag-inc` | explore | drag C to (0.4, 2.8) [acute], (0.1, 1.5) [right, snaps], (0.4, 0.4) [obtuse] | — |
| `build-idea` | `W.options` | `perp` | `corner` |
| `your-turn` | `W.options`, `markWrong` | `n20` | `n10` |
| `rhombus` | explore | drag D to (−0.6, 1.7) [rhombus, snaps], then to (−2.4, 1.2) | — |

**Teacher's guide.**
- Big idea and time (about 14 minutes): the three angle bisectors of any triangle meet at one point, equally far from the three sides; that point is the center of the circle that touches all three sides.
- Concepts and how they are covered:
  - Inscribed circle, incircle, incenter: shown on the atom diagram before the words (4, 6).
  - The distance from a point to a line, along the perpendicular: used in the explore (8).
  - Incenter Theorem: explored (8), the idea guessed (9–10), proved by AAS twice and HL (11–16), named (17).
  - Incircle Corollary: by the converse of the Tangent Radius Theorem (18–19).
  - The incenter is always inside: guessed and dragged (20–21).
  - Construction of the incircle: need, idea, four steps (22–27).
  - Equal tangent segments from each corner (28) and the your turn (29–30).
  - Which quadrilaterals have incircles: the rhombus drag and its S.S.S. reason (31–32).
- Examples: the gold-atom stand-in and its diagram of circles in rhombuses; △ABC; the your turn (△AIO); the parallelogram turning into a rhombus.
- Where students go wrong:
  - Mixing up the two centers: the circumcenter uses perpendicular bisectors of sides (equal distances to corners); the incenter uses angle bisectors (equal distances to sides).
  - Measuring a distance to a side along a slanted segment instead of the perpendicular.
  - Opening the compass to a corner or a midpoint when drawing the incircle.
  - Counting each tangent length once when finding a perimeter (the your turn's tempting answer).
  - Thinking every parallelogram, or every quadrilateral, has an incircle.
- Background for the teacher:
  - A triangle's area equals its inradius times half its perimeter, so the incircle of △AIO has r = area ÷ 10 (Heron's Theorem gives its area as 10√3, so r = √3).
  - A quadrilateral has an incircle exactly when its two pairs of opposite sides have equal sums (Pitot's theorem); kites and rhombuses qualify.
  - For a right triangle with legs a, b and hypotenuse c, the incircle's diameter is a + b − c, a relation that appears in an old Hebrew geometry text.
  - Hashimoto's group at Osaka University was among the first to image single atoms of heavy metals with a high-resolution electron microscope; gold's atomic radius is about 0.144 nanometers, roughly 1.4 hundred-millionths of a centimeter.

### 3.4 `13-4-cevas-theorem`: Ceva's Theorem

**From the source.**
- Hook: most theorems so far were known to Euclid, who put them in his Elements; after Greek geometry grew between 600 and 200 B.C., very few major additions came until the 1600s; one new theorem then was found by Giovanni Ceva, an Italian mathematician and engineer (L5–11). These sentences are told over three figures from earlier in the chapter, all theorems Euclid knew; no timeline is drawn (D17).
- The definition of a cevian (L12–17). In the source's two figures, cevians AY, BZ and CX cut the sides into six pieces AX, XB, BY, YC, CZ, ZA; in the second figure they are concurrent at P (L19–24).
- Ceva's Theorem: the cevians are concurrent if and only if (AX/XB)(BY/YC)(CZ/ZA) = 1 (L26–41).
- Forward proof: lines through B and C parallel to AY meet CX at D and BZ at E; △AXP ∼ △BXD and △CZE ∼ △AZP (vertical and alternate interior angles); △BYP ∼ △BCE and △BCD ∼ △YCP (common angle, corresponding angles); multiply the four proportions and cancel (L43–100).
- Converse: CX and BZ meet at P; AP meets BC at Y′; the first part and the hypothesis give BY′/Y′C = BY/YC; add 1; BC/Y′C = BC/YC; YC = Y′C; by the Ruler Postulate Y′ = Y (L104–167).
- Problems 1–5 (L173–190): in △NWR, which of NY, OE, KW is an altitude, part of an angle bisector, a perpendicular bisector; which are cevians.
- Your turn: problem 33 (L212–215): PR, OA and IE are concurrent in △POI, EO = 2PE and RI = 3OR; IA is how many times AP?
- Left out: problems 6–31 and the other proofs; Gergonne's theorem in Set III; the cartoon (guide only, D9).

**Arc.**
- Hook: the history over earlier figures (beats 2–3), then, once cevians are defined and seen to meet or miss, a held guess on one triangle with six given lengths: do its cevians meet (`hook-q`, 8)? Resolved in `hook-resolved` (26) by Ceva's Theorem: the product is 1, so they meet.
- Confession: none (D27).
- Your turn (`your-turn`, 27): IA = 6 · AP. Tempting wrong answer: 5, from adding 2 and 3 where Ceva's Theorem multiplies ratios. Explained in `your-turn-why` (28).
- Takeaway (29); teaser (30): a stick balances at its midpoint; where does a triangle balance?

**Colors.**

| Quantity | Color |
| --- | --- |
| the pieces of side AB and their ratio AX/XB (PE/EO in the your turn) | gold |
| the pieces of side BC and BY/YC (OR/RI) | pink |
| the pieces of side CA and CZ/ZA (IA/AP) | lavender |
| cevians, triangles, points, names, P; the length labels | white |
| the gap triangle when the cevians miss, the parallels through B and C (dashed), the faded earlier figures | gray |
| live readouts | teal |

Gold, pink and lavender here mean the three sides' ratios; no angle bisector, median or perpendicular bisector is colored in this lesson (in `which-cevian` all three segments are white).

**World.**
- Earlier figures (`euclid-known`): three 3 × 3 panels at x = −4, 0, 4 (box (−6, −2)–(6, 2)): the 13.1 triangle and circumcircle, the 13.2 quadrilateral ABCD on its circle, the 13.3 triangle and incircle, each scaled by 0.4. `ceva-new`: the main triangle below with the concurrent cevians (no names yet).
- `which-cevian`: △NWR with N (−0.5, 3), W (−3.5, −2), R (3.5, −2); NY with Y (−0.5, −2) (right-angle square at Y); WK with K (1.318, 0.728) on NR (equal-angle arcs at W); OE with E (1.5, 0.5), the midpoint of NR, and O (−1.625, −2) on WR (ticks on NE and ER, right-angle square at E). Box (−4.4, −2.8)–(4.4, 3.6).
- Main triangle (`cevian-word`…`cancel-right`, `converse-need`…`hook-resolved`): B (−2.5, −2), C (2.5, −2), A (−1.3, 3.879); AB = 6, BC = 5, CA = 7. Concurrent set: X (−2.1, −0.040) (AX = 4, XB = 2), Y (−0.5, −2) (BY = 2, YC = 3), Z (0.871, 0.520) (CZ = 3, ZA = 4); P (−0.685, −0.643). Missing set: Y at (0, −2) with the same X and Z; product 1.5; gap triangle (−0.355, −0.397), (−0.685, −0.643), (−0.260, −0.824). Meeting set of `meet-or-miss`: Y (0, −2), Z (1.233, −0.040) (CZ = 7/3), meeting at (−0.260, −0.824). Parallels: D (−2.808, 0.261) on line CX, E (2.038, 1.392) on line BZ. Box (−3.8, −2.8)–(3.6, 4.4).
- `ratio-explore`: X, Y, Z are `CH13.handle`s with `project: CH13.onSegment(A, B, { t0: 0.12, t1: 0.88 })` and the like on BC and CA; start: the missing set. On release, if |product − 1| < 0.03, the released handle slides to the exact spot that makes the product 1.
- Converse (`converse-idea`…`same-point`): the concurrent set, but Y is hidden until `same-point`; Y′ is where AP meets BC, the same spot (−0.5, −2); in `converse-idea` a gray ghost Y sits at (0.3, −2) to stand for "some point we don't yet know is Y′" and slides onto Y′ in `same-point`.
- `hook-q`: the main triangle with X, Y, Z marked and labels 4, 2, 2, 3, 3, 4 on the six pieces; no cevians until `hook-resolved`.
- Your turn (`your-turn`, `your-turn-why`): P (−3, −2), O (3, −2), I (0.5, 3); E (−1, −2) on PO (PE = 2, EO = 4), R (2.375, −0.75) on OI (OR : RI = 1 : 3), A (−2.5, −1.286) on IP (IA = 6 · AP); cevians PR, OA, IE meet at (−0.85, −1.5). Labels "PE", "2·PE" on the two pieces of PO and "OR", "3·OR" on OI; "?" on IA. Box (−4.0, −2.8)–(4.0, 3.6).

**Habits.**
- (a) Need → idea → do.
  - Forward proof: `proof-need` (11, need: the three ratios sit on three different sides and share no lengths) → `proof-idea` (12, guess: similar triangles) and `parallels` (13, the parallels that create them) → `sim-1`…`cancel-right` (14–20).
  - Converse: `converse-need` (21, need: we only know two cevians meet) → `converse-idea` (22, idea: the third cevian through P, AY′) → `add-one`…`same-point` (23–25).
- (b) Tint list: the tinted quantity is the whole ratio, written as a KaTeX fraction: `['\\frac{AX}{XB}', gold, 'tex']`, `['\\frac{BY}{YC}', pink, 'tex']`, `['\\frac{CZ}{ZA}', lavender, 'tex']`; your turn (`ctx.tint`): `['\\frac{PE}{EO}', gold]`, `['\\frac{OR}{RI}', pink]`, `['\\frac{IA}{AP}', lavender]`. Single pieces (AX, XB, …) and other ratios (BY′/Y′C, AP/BD, …) stay white in captions. No caption names more than 3 tinted ratios; in `CH8.eqs` and on the card each ratio carries its side's color, and on the figure each side's two pieces do.
- (c) TMT steps (`CH8.eqs`):
  - `sim-1`…`sim-4`: each writes one proportion (Write), in the order `AX/XB = AP/BD`, `CZ/ZA = CE/AP`, `BY/BC = YP/CE`, `BC/YC = BD/YP`.
  - `multiply`: the four lines gather into one: `AX/XB · BY/BC · BC/YC · CZ/ZA = AP/BD · YP/CE · BD/YP · CE/AP`; `extra` = lines 2–4; each fraction flies from its line; dots write between them. 1.5 s. This one step moves more than 3 symbols; it is the chapter's one allowed exception (D18).
  - `cancel-left`: → `AX/XB · BY/YC · CZ/ZA = …`; the two BC strike through in gray and fade; BY slides over to sit above YC.
  - `cancel-right`: the right side's four pairs (AP, BD, YP, CE) strike through pair by pair (0.3 s apart) and fold into `1`.
  - `converse-idea`: lines `AX/XB · BY'/Y'C · CZ/ZA = 1` and `AX/XB · BY/YC · CZ/ZA = 1` (Write both) → `BY'/Y'C = BY/YC`; `extra` = line 2; the matching AX/XB and CZ/ZA fade from both lines; 1 and 1 fade.
  - `add-one`: → `(BY' + Y'C)/Y'C = (BY + YC)/YC`; each Y′C and YC is copied up into its numerator, `+` writes.
  - `bc`: → `BC/Y'C = BC/YC`; each numerator folds into BC, which flies from the white label "BC" under the side.
  - `same-point`: → `Y'C = YC`; the two BC fade (Means-Extremes Property, then divide by BC).
  - `hook-resolved`: the product with letters → `4/2 · 2/3 · 3/4`; each number flies from its label on the figure; then `= 1` writes.
  - `your-turn-why`: `PE/EO · OR/RI · IA/AP = 1` (Write) → `1/2 · 1/3 · IA/AP = 1`; then a second line `IA/AP = 6` writes.
- (d) Live and morphing figures:
  - `meet-or-miss` (morph, 2 s): Z slides along CA from CZ = 3 to CZ = 7/3; the gap triangle shrinks to a point.
  - `ratio-explore` (live): the learner drags X, Y and Z along their sides; the cevians, the gray gap triangle and the readout rows AX/XB, BY/YC, CZ/ZA and their product (2 decimals) update each frame.
  - `same-point` (morph): the gray ghost Y slides along BC onto Y′.

**Beats.**

**2 · `euclid-known`** · scene · HOOK
- Screen: three small figures from earlier in the chapter draw on side by side: a triangle with its circumcircle, a cyclic quadrilateral, a triangle with its incircle.
- Learn: "Nearly every theorem so far, these included, was known to Euclid, who gathered them in his Elements. Greek geometry grew from 600 to 200 B.C."
- Teach: "Look at the three earlier figures."

**3 · `ceva-new`** · scene · HOOK
- Screen: the three figures fade to gray and slide aside; one white triangle draws in the middle, and three white segments run from its corners to the opposite sides and meet at one point.
- Learn: "Then few new theorems came for 2,000 years. In the 1600s Giovanni Ceva, an Italian mathematician and engineer, found one about lines like these."
- Teach: "Watch the three lines from the corners."

**4 · `cevian-word`** · reveal
- Screen: the faded figures clear; △ABC draws on; a white segment draws from A to a point Y on BC; then from B to Z on CA, and from C to X on AB.
- Learn: "His theorem is about segments like these. A *cevian* joins a corner of a triangle to a point on the opposite side: here AY, BZ and CX."
- Teach: "Watch the three cevians draw."

**5 · `which-cevian`** · guess
- Screen: △NWR with segments NY, WK and OE, each with its marks (right angle at Y; equal angles at W; ticks and right angle at E).
- Learn: "In △NWR, NY looks like an altitude, WK bisects ∠W, and OE is the perpendicular bisector of NR. Which of them are cevians?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `nywk` "NY and WK", `all` "All three", `oe` "Only OE".
- Check: right `nywk`; wrong `all`.
- After (right `nywk`): "Right. NY and WK each run from a corner to the opposite side. OE starts at O, which is not a corner."
- After (`all`, `oe`): "A cevian must start at a corner. NY and WK do; OE starts at O on side WR, so it isn't one."
- Teach after: "Compare your pick with the blue answer."

**6 · `six-pieces`** · scene
- Screen: back to △ABC with AY, BZ, CX; the six pieces light up going around: AX, XB (gold), BY, YC (pink), CZ, ZA (lavender).
- Learn: "The three cevians cut the sides into six pieces. Going around from A: AX and XB on side AB, then BY and YC, then CZ and ZA."
- Teach: "Follow the colors around the triangle."

**7 · `meet-or-miss`** · scene (morph)
- Screen: the missing set: the cevians leave a small gray gap triangle; then Z slides along CA (*Habits (d)*) and the gap closes to one point.
- Learn: "Sometimes the three cevians miss each other, leaving a small triangle between them. Slide one end, and at one spot all three meet."
- Teach: "Watch the gray triangle shrink to a point."

**8 · `hook-q`** · guess (held) · HOOK
- Screen: the cevians fade; only X, Y, Z remain with the labels AX = 4, XB = 2, BY = 2, YC = 3, CZ = 3, ZA = 4.
- Learn: "Here are just the six lengths: 4, 2, 2, 3, 3, 4 going around. Without drawing them, do you think the three cevians meet at one point?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yes` "Yes, they meet", `no` "No, they miss", `cant` "Can't tell without drawing". Held.
- Check: right `yes`; wrong `cant`.
- After (any): "Saved. Your guess waits in its box. By the end you'll be able to tell from the numbers alone."

**9 · `ratio-explore`** · explore (live)
- Screen: the handles X, Y, Z; the three cevians and the gray gap; `CH7.readout` rows AX/XB, BY/YC, CZ/ZA and "product".
- Learn: "Each side is cut in some ratio. Drag X, Y and Z until the three cevians meet. Do it twice, in two different ways, and watch the product."
- Teach: "Drag the white dots X, Y, Z until all three meet."
- Do: three `CH13.handle`s, with the World snap.
- Done: two different meetings (some handle moved at least 0.8 between them). Counter "meetings: n of 2". After: "Each time they met, the product of the three ratios was exactly 1. When they missed, it wasn't."

**10 · `ceva-card`** · card
- Screen: `CH8.card` "Ceva's Theorem"; the product appears in `CH8.eqs` with each ratio in its side's color.
- Learn: "That's Ceva's Theorem: three cevians meet at one point exactly when the product of the three ratios, read going around, equals 1."
- Teach: "Read the card."

**11 · `proof-need`** · scene
- Screen: the concurrent set; the three side ratios pulse on their three sides.
- Learn: "Why should the product be 1? The three ratios lie on three different sides, and they share no lengths at all. We need to tie them together."
- Teach: "Look at the three colored sides."

**12 · `proof-idea`** · guess
- Learn: "Which tool turns lengths on different lines into equal ratios?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `sim` "Similar triangles", `cong` "Congruent triangles", `pyth` "The Pythagorean Theorem".
- Check: right `sim`; wrong `cong`.
- After (right `sim`): "Right. Similar triangles have proportional sides, so they turn one ratio into another."
- After (`cong`, `pyth`): "Those give equal lengths or squares, not ratios. Similar triangles have proportional sides, which is what we need."
- Teach after: "Read the idea in the caption."

**13 · `parallels`** · scene
- Screen: gray dashed lines through B and C draw on, parallel to AY; line CX extends to meet the first at D, line BZ extends to meet the second at E.
- Learn: "To make similar triangles, draw lines through B and C parallel to AY. Extend CX to meet the first at D, and BZ to meet the second at E."
- Teach: "Watch the two parallel lines draw."

**14 · `sim-1`** · reveal
- Screen: △AXP and △BXD shade; the vertical angles at X and the alternate interior angles at A and B flash; `AX/XB = AP/BD` writes.
- Learn: "△AXP ∼ △BXD: vertical angles at X, and alternate interior angles at A and B. So AX/XB = AP/BD."
- Teach: "Watch the matching angles flash."

**15 · `sim-2`** · reveal
- Screen: △CZE and △AZP shade; vertical angles at Z and alternate interior angles flash; `CZ/ZA = CE/AP` writes.
- Learn: "Likewise △CZE ∼ △AZP, with vertical angles at Z. So CZ/ZA = CE/AP."
- Teach: "Watch the second pair flash."

**16 · `sim-3`** · reveal
- Screen: △BYP and △BCE shade; the shared angle at B and the corresponding angles at Y and C flash; `BY/BC = YP/CE` writes.
- Learn: "△BYP ∼ △BCE: they share ∠B, and YP ∥ CE gives equal corresponding angles. So BY/BC = YP/CE."
- Teach: "Watch the shared angle at B."

**17 · `sim-4`** · reveal
- Screen: △BCD and △YCP shade; the shared angle at C and the corresponding angles flash; `BC/YC = BD/YP` writes.
- Learn: "And △BCD ∼ △YCP: they share ∠C, and BD ∥ YP. So BC/YC = BD/YP. Four proportions in all."
- Teach: "Watch the shared angle at C."

**18 · `multiply`** · reveal (TMT)
- Learn: "Multiply all four left sides together, and all four right sides together. The two products must be equal."
- Teach: "Watch the four lines gather into one."

**19 · `cancel-left`** · reveal (TMT)
- Learn: "On the left, BC is on top once and on the bottom once, so it cancels. What's left is exactly the product in Ceva's Theorem."
- Teach: "Watch the two BC cancel."

**20 · `cancel-right`** · reveal (TMT)
- Learn: "On the right, every length appears once on top and once on the bottom: AP, BD, YP, CE. They all cancel, leaving 1."
- Teach: "Watch each pair cancel."

**21 · `converse-need`** · scene
- Screen: the triangle with X, Y, Z marked, no cevians; CX and BZ draw on and cross at P; AY stays undrawn.
- Learn: "Now the other way: if the product is 1, must the cevians meet? Two of them, CX and BZ, cross at some point P. We need AY to pass through P too."
- Teach: "Watch two cevians cross at P."

**22 · `converse-idea`** · reveal (TMT)
- Screen: the white segment from A through P draws on and meets BC at Y′; the ghost Y; the TMT in *Habits (c)*.
- Learn: "Draw AP to Y′. These three cevians do meet, so their product is 1 by the first part. Ours is 1 too, so BY′/Y′C = BY/YC."
- Teach: "Watch the matching ratios cancel."

**23 · `add-one`** · reveal (TMT)
- Learn: "Add 1 to each side, writing 1 as Y′C/Y′C on the left and YC/YC on the right."
- Teach: "Watch each 1 join its fraction."

**24 · `bc`** · reveal (TMT)
- Learn: "BY′ + Y′C and BY + YC are both the whole side BC. So BC/Y′C = BC/YC."
- Teach: "Watch BC fly in from the side."

**25 · `same-point`** · reveal (TMT, morph)
- Screen: the TMT; then the ghost Y slides onto Y′.
- Learn: "So Y′C = YC. Both points sit on BC at the same distance from C, and by the Ruler Postulate that's one point: Y′ is Y, and AY passes through P."
- Teach: "Watch Y slide onto Y′."

**26 · `hook-resolved`** · reveal (TMT) · HOOK RESOLVED
- Screen: the `hook-q` triangle with its six labels; the TMT in *Habits (c)*; then the cevians draw on and meet at P. The held options are rebuilt and judged (blue frame on `yes`).
- Learn: "Back to 4, 2, 2, 3, 3, 4. The product is 4/2 · 2/3 · 3/4 = 1, so by Ceva's Theorem the cevians meet. No drawing needed."
- Teach: "Compare your guess with the answer."
- After (right `yes`): "Right. The product is 1, so the cevians meet, and the drawing confirms it."
- After (`no`, `cant`): "The numbers decide it: 4/2 · 2/3 · 3/4 = 1, so by Ceva's Theorem the cevians meet."

**27 · `your-turn`** · guess · YOUR TURN
- Screen: △POI with cevians PR, OA, IE meeting at one point; labels "PE" and "2·PE" on PO, "OR" and "3·OR" on OI, "?" on IA.
- Learn: "Your turn. Cevians PR, OA and IE of △POI meet at one point. EO = 2 · PE and RI = 3 · OR. IA is how many times AP?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `n5` "5", `n6` "6", `n16` "1/6", `n15` "1.5"; `markWrong: true`.
- Check: right `n6`; wrong `n5`.
- After (right `n6`): "Right: IA = 6 · AP. See the next step."
- After (`n5`): "5 comes from adding 2 and 3. Ceva's Theorem multiplies the ratios, so the 2 and the 3 multiply."
- After (`n16`): "That's AP/IA. Read each ratio going around in the same direction, and IA/AP comes out 6."
- After (`n15`): "That divides 3 by 2. Ceva's Theorem multiplies: (1/2)(1/3)(IA/AP) = 1, so IA/AP = 6."
- Teach after: "Compare your pick with the blue answer."

**28 · `your-turn-why`** · reveal (TMT) · tempting answer explained
- Screen: the sides light in order going around: P to E to O, O to R to I, I to A to P; the TMT in *Habits (c)*.
- Learn: "Going around: PE/EO = 1/2 and OR/RI = 1/3. Their product times IA/AP must be 1, so IA/AP = 2 × 3 = 6. Ratios multiply; they don't add."
- Teach: "Watch 1/2 and 1/3 fly into the product."

**29 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: (1) "A cevian joins a corner to a point on the opposite side." (2) "Three cevians meet exactly when the three side ratios, read going around, multiply to 1." (3) "The proof: parallels make similar triangles, and the lengths cancel." (4) "So you can test for concurrency from lengths alone."
- Learn: "Keep these four. Ceva's Theorem turns a question about lines meeting into a little arithmetic."
- Teach: "Read the four points."

**30 · `teaser`** · scene · TEASER
- Screen: a gray stick rests on a small support at its midpoint, level; then a gray triangle appears above a small support, with a gray "?" between them.
- Learn: "A stick balances at its midpoint. Where would a triangle cut from a board balance? The answer is a point where three special cevians meet."
- Teach: "Watch the stick balance."

**Interactions.**

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `which-cevian` | `W.options` | `nywk` | `all` |
| `hook-q` | `W.options` (held) | `yes` | `cant` |
| `ratio-explore` | explore | drag Y (0, −2) → (−0.5, −2) [meets at P]; drag Z (0.871, 0.520) → (1.233, −0.040) [misses]; drag Y (−0.5, −2) → (0, −2) [meets] | — |
| `proof-idea` | `W.options` | `sim` | `cong` |
| `your-turn` | `W.options`, `markWrong` | `n6` | `n5` |

**Teacher's guide.**
- Big idea and time (about 15 minutes): three cevians of a triangle meet at one point exactly when the three ratios in which they cut the sides, read going around, multiply to 1.
- Concepts and how they are covered:
  - The history: Greek geometry, then the long pause until the 1600s (2–3), told over figures from earlier lessons.
  - Cevian: defined on a picture, then sorted in △NWR (4–5).
  - The six pieces and the going-around order (6); meeting and missing (7).
  - Ceva's Theorem: explored with live ratios (9), named (10), proved forward with parallels and four pairs of similar triangles (11–20), and backward with the extra cevian AY′ (21–25).
  - Using it: the hook's six lengths (26), the your turn (27–28).
- Examples: the earlier figures Euclid knew; △NWR; △ABC in its missing and meeting positions; the your turn (△POI).
- Where students go wrong:
  - Calling any segment inside a triangle a cevian; it must start at a corner and end on the opposite side.
  - Reading the ratios in a jumbled order (AX/XB but YB/CY): always go around the triangle one way, each piece over the next.
  - Adding ratios instead of multiplying (the your turn's tempting answer).
  - Inverting the last ratio (the 1/6 option).
  - Thinking the proof's parallels are part of the theorem; they are a tool for the proof only.
- Background for the teacher:
  - Ceva published the theorem in 1678; the medieval Arab mathematician Yusuf al-Mu'taman ibn Hud had proved it in the 1000s.
  - A quick check that the theorem is believable: medians give 1 · 1 · 1 = 1; angle bisectors give (b/a)(c/b)(a/c) = 1 by the ratio theorem of the similarity chapter.
  - Gergonne, a French mathematician of the 1800s, showed that the cevians to the incircle's points of tangency always meet: by equal tangent segments, each ratio's top matches another's bottom, so the product is 1.
  - Some books write the ratios with the pieces reversed (BX, AZ); the lesson always writes XB and ZA, so the order around the triangle never changes.

### 3.5 `13-5-the-centroid-of-a-triangle`: The Centroid of a Triangle

**From the source.**
- Hook: where should a wooden stick of even thickness be supported to balance? At its midpoint, its center of gravity; so we say a segment's center of gravity is its midpoint, though a segment has no mass (L5–11). Where is the center of gravity of a triangular board of even thickness? Trial and error with a large scalene board shows it is neither the circumcenter nor the incenter; it is fixed by the medians (L12–20).
- The definition of a median, a cevian to the midpoint of the opposite side (L22–24). The medians are concurrent, by Ceva's Theorem with 1 · 1 · 1 = 1 (L26–53).
- Archimedes showed that the point where the medians meet is the board's center of gravity; it is called the centroid (L55–61).
- The lines containing the altitudes are concurrent too; their meeting point is the orthocenter, named O in the source's figure (L63–76). Its proof is problem 24 (L139–195): through each corner draw a line parallel to the opposite side, making △GHI; GBCA and BHCA are parallelograms, so GB = AC = BH; BE ⊥ GH; so the altitudes are the perpendicular bisectors of △GHI's sides.
- Problems: four families of concurrent lines and their points matched to their names (problems 1–11, L85–105); where is the orthocenter of a right triangle, of an obtuse triangle, and where is the centroid (problems 16–18, L119–126); in an equilateral triangle a median is also a perpendicular bisector, an altitude and an angle bisector, so the four centers coincide (problems 19–23, L136–157).
- Your turn: problem 16 (L119–120): where is the orthocenter of a right triangle?
- Left out: the tracing problems 12–15; the midpoints proof of problems 25–34 (the 2 : 1 split of the medians); the balancing point of a quadrilateral in Set III; the Escher drawing (guide only, D9 and D10).

**Arc.**
- Hook: the balanced stick and the triangular board (beats 2–4), and a held tap: where would the board balance (`board-guess`, 5)? Resolved in `board-resolved` (13): at the centroid, where the medians meet.
- Confession: none (D27).
- Your turn (`your-turn`, 25): the orthocenter of right △PQR is at the right-angle corner Q. Tempting wrong answer: the midpoint of the hypotenuse, which is the circumcenter, not the orthocenter. Explained in `your-turn-why` (26).
- Takeaway (31); teaser (32): drawing with only straightedge and compass, and how to plan a construction of your own.

**Colors.**

| Quantity | Color |
| --- | --- |
| medians and the centroid's dot | pink |
| altitudes (their lines dashed beyond the segments) and the orthocenter's dot O | periwinkle (captions say "violet") |
| the circumcenter's dot (and its perpendicular bisectors in `not-these` and `four-centers`) | lavender |
| the incenter's dot (and its angle bisectors in `not-these` and `four-centers`) | gold |
| triangles, the big △GHI, points, names, ticks, right-angle squares; the stick's midpoint M | white |
| the stick, the board's fill, the supports, ghost lines | gray |
| live readouts | teal |

**World.**
- Stick (`stick`, `segment-cg`): a gray bar from (−4, 0) to (4, 0), 0.24 thick, on a small gray wedge at M (0, 0) whose tip touches the bar's underside. Box (−5, −2)–(5, 2).
- Board (`board`…`centroid-word`, `board-resolved`, `alt-recall`…`alt-card`): A (−4, −2), B (3, −2), C (2, 2.4); angles 36.3°, 77.2°, 66.6° (scalene, acute). Midpoints X (−0.5, −2) of AB, Y (2.5, 0.2) of BC, Z (−1, 0.2) of CA. Centroid (0.333, −0.533); circumcenter (−0.5, −0.482); incenter (0.964, −0.375). Altitude feet D (2.656, −0.487) on BC, E (0.552, 1.338) on CA, F (2, −2) on AB; orthocenter O (2, −0.636). Box (−5, −2.8)–(4, 3.4).
- `board-guess`: `CH8.pointGuess`, tolerance 0.4 around the centroid; the tap must be inside the board.
- Drag figures (`drag-centroid`, `drag-ortho`): A, B fixed, C the handle from (2, 2.4); `CH13.tri` with `minAngle: 18` and, in `drag-ortho`, `valid`: the orthocenter stays inside the box; a right angle snaps exactly. Test positions: C (3, 1.5) is right at B (centroid (0.667, −0.833); orthocenter B); C (3.8, 1.6) is obtuse at B (102.5°; centroid (0.933, −0.8); orthocenter (3.8, −3.733), outside). Box (−5, −4.6)–(5, 4.0).
- Big triangle (`big-triangle`…`alt-card`): G (−3, −6.4), H (9, 2.4), I (−5, 2.4); the lines through A ∥ BC, through B ∥ CA, through C ∥ AB. Box (−6, −7.2)–(10, 3.2) (the camera pulls back from the board's box).
- Your turn (`your-turn`, `your-turn-why`): right △PQR with P (−3, 2.4), Q (−3, −2), R (3.4, −2); right-angle square at Q; the midpoint of PR is (0.2, 0.2). Box (−4.4, −2.8)–(4.4, 3.2).
- `equilateral`: A, B fixed; C the handle from (2, 2.4); the four centers shown; within 0.15 of (−0.5, 4.062) C snaps there, and all four centers land on (−0.5, 0.021). Box (−5, −2.8)–(4, 4.6).
- `four-centers`: four small copies of the board in a 2 × 2 grid (one column on a phone), each with one family of lines and its point.

**Habits.**
- (a) Need → idea → do.
  - The medians: `three-medians` (8, need: do they meet?) → `concurrent-guess` (9) → `ceva-idea` (10, idea and do: each ratio is 1).
  - The altitudes: `alt-need` (17, need: no handy ratios) → `alt-idea` (18, guess: turn them into perpendicular bisectors) → `big-triangle`…`all-three` (19–22, do).
- (b) Tint list (lesson-wide): `['median', pink, 'text']`, `['medians', pink, 'text']`, `['centroid', pink, 'text']`, `['altitude', periwinkle, 'text']`, `['altitudes', periwinkle, 'text']`, `['orthocenter', periwinkle, 'text']`; in `not-these` and `four-centers` (`ctx.tint`): `['circumcenter', lavender]`, `['incenter', gold]`. At most 3 tinted items per caption.
- (c) TMT steps:
  - `ceva-idea`: `AX/XB · BY/YC · CZ/ZA` (Write, each ratio white) → `1 · 1 · 1`; each fraction folds into 1 as its two ticked pieces pulse; then `= 1` writes. 1.2 s.
  - `parallelograms`: lines `GB = AC` and `BH = AC` (Write) → `GB = BH`; `extra` = line 2; the two AC fade, BH flies up.
- (d) Live and morphing figures:
  - `drag-centroid` (live): the learner drags C; the pink medians, the midpoint ticks and the centroid follow; the readout shows the kind and the three angles.
  - `drag-ortho` (live): the learner drags C; the periwinkle altitudes, their dashed extensions, the side extensions where a foot falls outside a side, and O follow; the readout shows the kind and the three angles.
  - `equilateral` (live): the learner drags C toward the top; the four centers, each with its own color, slide together and merge.
  - `board-resolved`: no physics; a gray support draws in under the centroid and the board is shown resting on it, level (D19).

**Beats.**

**2 · `stick`** · scene · HOOK
- Screen: the gray stick draws on, then the small wedge under its middle; the stick rests on it, level; M marks the middle.
- Learn: "Where should you hold up a wooden stick so it balances? If it's equally thick all along, the answer is clear: at its midpoint."
- Teach: "Look at where the stick rests."

**3 · `segment-cg`** · scene
- Screen: the stick thins into a white segment; M stays; a label "center of gravity" writes by M.
- Learn: "That balance point is the stick's *center of gravity*. So we say a segment's center of gravity is its midpoint, even though a segment weighs nothing."
- Teach: "Read the label at M."

**4 · `board`** · scene
- Screen: the segment fades; the gray triangular board fills in with its white outline A, B, C.
- Learn: "Now cut a board of even thickness into a triangle with three unequal sides. Where would it balance on a single point?"
- Teach: "Look at the triangular board."

**5 · `board-guess`** · guess (held, point) · HOOK
- Learn: "Tap the spot where you think the board would balance. We'll find the true spot later in the lesson."
- Teach: "Tap one spot on the gray board."
- Do: `CH8.pointGuess` (yellow marker); held.
- Check: right tap (0.333, −0.533); wrong tap (−0.5, −0.482).
- After (any): "Saved. Your yellow dot stays on the board. Let's test the centers we already know."

**6 · `not-these`** · reveal
- Screen: the lavender perpendicular bisectors draw faintly and the lavender dot lands at the circumcenter, with the gray words "not here"; then the gold angle bisectors and the gold incenter dot, also "not here"; the lines fade, the dots stay small.
- Learn: "Tried with a real board, it balances at neither the circumcenter nor the incenter; the circumcenter can even lie outside a board."
- Teach: "Look at the two centers that fail."

**7 · `median-word`** · reveal
- Screen: the dots fade; Y marks the midpoint of BC with ticks on BY and YC; the pink segment AY draws from A to Y.
- Learn: "A *median* of a triangle is a cevian that joins a corner to the midpoint of the opposite side. Here AY is the median from A."
- Teach: "Watch the median from A draw."

**8 · `three-medians`** · scene
- Screen: Z and X mark the midpoints of CA and AB with their ticks; the pink medians BZ and CX draw.
- Learn: "Every triangle has three medians, one from each corner: AY, BZ and CX. Do they always meet at one point?"
- Teach: "Watch the other two medians draw."

**9 · `concurrent-guess`** · guess
- Learn: "In this triangle the medians seem to meet. Do the three medians of every triangle meet at one point?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `always` "Yes, always", `some` "Only in some triangles", `never` "Never exactly".
- Check: right `always`; wrong `some`.
- After (right `always`): "Right, always. And the proof takes one line, using the product test for three cevians."
- After (`some`, `never`): "They always meet, in every triangle. The proof takes one line, using the product test for three cevians."
- Teach after: "Watch the proof on the next step."

**10 · `ceva-idea`** · reveal (TMT)
- Screen: the six pieces pulse in pairs with their ticks; the TMT in *Habits (c)*.
- Learn: "X, Y and Z are midpoints, so each ratio is 1: AX = XB, BY = YC, CZ = ZA. The product is 1 · 1 · 1 = 1, so by Ceva's Theorem the medians meet."
- Teach: "Watch each ratio become 1."

**11 · `medians-card`** · card
- Screen: the pink dot lands where the medians meet; `CH8.card` "Medians Theorem".
- Learn: "That's the Medians Theorem: the three medians of any triangle are concurrent."
- Teach: "Read the card."

**12 · `centroid-word`** · reveal
- Screen: the label "centroid" writes by the pink dot.
- Learn: "The point where the medians meet is the *centroid*. Archimedes, the ancient Greek scientist, showed it is the center of gravity of a triangular board."
- Teach: "Read the label by the pink dot."

**13 · `board-resolved`** · reveal · HOOK RESOLVED
- Screen: the board fills back in; the medians stay on it; a gray support draws under the centroid and the board rests on it, level (no motion). The held tap is rebuilt (yellow), the truth draws blue at the centroid; a dashed gray segment joins them if they differ.
- Learn: "So the board balances at its centroid, where the three medians meet. Not the circumcenter, not the incenter: the medians decide it."
- Teach: "Compare your yellow dot with the blue one."
- After (right, within 0.4): "Right on it. The board balances at the centroid."
- After (wrong): "The balance point is the blue dot, where the three medians meet: the centroid."

**14 · `drag-centroid`** · explore (live)
- Screen: the handle C; medians, ticks and the centroid follow; readout rows: kind and ∡A, ∡B, ∡C.
- Learn: "Drag C to make the triangle acute, right and obtuse. Watch where the centroid goes."
- Teach: "Drag the white dot C into all three shapes."
- Do: `CH13.tri` with the World rules.
- Done: all three kinds visited. Counter "shapes: n of 3". After: "The centroid stays inside every time: each median runs from a corner into the triangle, so where they meet is inside."

**15 · `alt-recall`** · scene
- Screen: back to the board's triangle (no fill); the periwinkle altitude from A draws to D on BC with its right-angle square; then from B to E and from C to F.
- Learn: "Recall an *altitude*: the segment from a corner perpendicular to the line of the opposite side. Every triangle has three."
- Teach: "Watch the three altitudes draw."

**16 · `alt-guess`** · guess
- Learn: "The altitudes here seem to meet. Do the lines containing the three altitudes of every triangle meet at one point?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `always` "Yes, always", `acute` "Only when the triangle is acute", `never` "No".
- Check: right `always`; wrong `acute`.
- After (right `always`): "Right. The lines always meet, though sometimes you must extend them past the triangle. Next: why."
- After (`acute`, `never`): "The lines always meet. In some triangles you must extend them past the sides to see it. Next: why."
- Teach after: "Read why over the next steps."

**17 · `alt-need`** · scene
- Screen: the feet D, E, F pulse; gray "?" marks on the six pieces of the sides.
- Learn: "Ceva's Theorem would need the ratios of the pieces, and the feet of the altitudes land at awkward spots. We need a different way in."
- Teach: "Look at where the feet land."

**18 · `alt-idea`** · guess
- Learn: "Each altitude is perpendicular to a side. Which lines that we know always meet are also perpendicular to sides?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `pb` "Perpendicular bisectors of sides", `ab` "Angle bisectors", `md` "Medians".
- Check: right `pb`; wrong `md`.
- After (right `pb`): "Right. The plan: build a bigger triangle whose sides' perpendicular bisectors are exactly our altitudes."
- After (`ab`, `md`): "Those aren't perpendicular to the sides. Perpendicular bisectors are; the plan is a bigger triangle whose bisectors are our altitudes."
- Teach after: "Watch the bigger triangle on the next step."

**19 · `big-triangle`** · scene
- Screen: the camera pulls back; through A a white line parallel to BC draws, through B one parallel to CA, through C one parallel to AB; they meet at G, H, I; △GHI outlines.
- Learn: "Through each corner, draw a line parallel to the opposite side. The three lines make a bigger triangle, GHI, around ABC."
- Teach: "Watch the three parallel lines draw."

**20 · `parallelograms`** · reveal (TMT)
- Screen: GBCA shades, then BHCA; the pairs of parallel sides flash; the TMT in *Habits (c)*; ticks land on GB and BH.
- Learn: "GBCA and BHCA are parallelograms, so GB = AC and BH = AC (Parallelogram Sides Property). So GB = BH: B is the midpoint of GH."
- Teach: "Watch the two equal sides become one."

**21 · `perp`** · reveal
- Screen: the altitude BE extends as a periwinkle line through B; its right-angle square at E copies to B on GH.
- Learn: "BE ⊥ AC, and GH ∥ AC, so BE ⊥ GH too (Perpendicular to Parallels Property). So the line BE is the perpendicular bisector of GH."
- Teach: "Watch the right angle copy to GH."

**22 · `all-three`** · reveal
- Screen: the same flashes for CF on HI and AD on GI; the three periwinkle lines meet at O.
- Learn: "Likewise CF and AD are the perpendicular bisectors of HI and GI. A triangle's perpendicular bisectors meet (Perpendicular Bisectors Corollary)."
- Teach: "Watch the three lines meet at one point."

**23 · `alt-card`** · card
- Screen: the camera returns to the board's box; `CH8.card` "Altitudes Theorem".
- Learn: "That's the Altitudes Theorem: the lines containing a triangle's three altitudes are concurrent, in every triangle."
- Teach: "Read the card."

**24 · `orthocenter`** · reveal
- Screen: the periwinkle dot at O; the label "orthocenter".
- Learn: "Their meeting point is the triangle's *orthocenter*. Here it's named O. Four families of lines, four centers, each always shared by its three lines."
- Teach: "Read the label at O."

**25 · `your-turn`** · guess · YOUR TURN
- Screen: right △PQR with its right-angle square at Q.
- Learn: "Your turn. △PQR has a right angle at Q. Where is its orthocenter?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `q` "At Q, the right-angle corner", `mid` "At the midpoint of PR", `inside` "Inside, near the middle", `out` "Outside the triangle"; `markWrong: true`.
- Check: right `q`; wrong `mid`.
- After (right `q`): "Right: at Q. See why on the next step."
- After (`mid`): "That's the circumcenter: for a right triangle, the midpoint of the longest side. The orthocenter is a different point."
- After (`inside`, `out`): "Look at the two legs, PQ and RQ. Each is perpendicular to the other, so each is an altitude. See the next step."
- Teach after: "Compare your pick with the blue answer."

**26 · `your-turn-why`** · reveal · tempting answer explained
- Screen: PQ glows periwinkle (the altitude from P to line QR), then RQ (the altitude from R to line PQ); both pass through Q; the third altitude from Q to PR draws; the periwinkle dot lands at Q. Then a lavender dot at the midpoint of PR, labeled "circumcenter".
- Learn: "Each leg is perpendicular to the other, so each leg is an altitude, and both pass through Q. The midpoint of PR is the circumcenter instead."
- Teach: "Watch the two legs act as altitudes."

**27 · `drag-ortho`** · explore (live)
- Screen: the board's triangle with the handle C; the periwinkle altitudes with dashed extensions; O; readout rows: kind and ∡A, ∡B, ∡C.
- Learn: "Now drag C into all three shapes and watch the orthocenter: acute, right, then obtuse."
- Teach: "Drag the white dot C into all three shapes."
- Do: `CH13.tri` with the World rules.
- Done: all three kinds visited. Counter "shapes: n of 3". After: "Acute: O is inside. Right: O is at the right-angle corner. Obtuse: O is outside, and you must extend the altitudes to find it."

**28 · `equilateral`** · explore (live)
- Screen: the handle C; all four centers shown, each a small dot in its color (lavender, gold, pink, periwinkle); readout row "sides: AB, BC, CA".
- Learn: "Watch all four centers at once. Drag C until the triangle is equilateral, with all three sides equal."
- Teach: "Drag the white dot C to the top."
- Do: `CH13.tri` with the World snap.
- Done: the equilateral snap. After: "The four centers slide together and become a single point."

**29 · `equilateral-why`** · reveal
- Screen: D marks the midpoint of AB; CD draws; its four roles flash in turn: ticks (median), the right-angle square (perpendicular bisector and altitude), equal angle arcs at C (angle bisector).
- Learn: "C and D are each equally far from A and B, so CD is AB's perpendicular bisector, so it's also an altitude; and △ACD ≅ △BCD (S.S.S.), so it bisects ∠C."
- Teach: "Watch CD play all four roles."

**30 · `four-centers`** · reveal
- Screen: the 2 × 2 grid; each copy draws its family and its point: perpendicular bisectors → circumcenter, "equally far from the corners"; angle bisectors → incenter, "equally far from the sides"; medians → centroid, "the balance point"; altitudes → orthocenter.
- Learn: "Four families of lines, four centers: one equally far from the corners, one from the sides, one the balance point, one where the altitudes meet."
- Teach: "Read the four small triangles."

**31 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: (1) "A median joins a corner to the midpoint of the opposite side." (2) "The medians always meet, at the centroid: the balance point, always inside." (3) "The lines of the altitudes always meet, at the orthocenter; it can be outside, or at a corner." (4) "In an equilateral triangle all four centers are one point."
- Learn: "Keep these four. Each center answers its own question; only in an equilateral triangle do they all agree."
- Teach: "Read the four points."

**32 · `teaser`** · scene · TEASER
- Screen: a gray compass and straightedge; the equilateral triangle's construction from the first chapter replays faintly.
- Learn: "We've drawn many of these with only a straightedge and compass. Next: how to plan a construction of your own, step by step."
- Teach: "Watch the compass and straightedge."

**Interactions.**

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `board-guess` | `CH8.pointGuess` (held, judged in `board-resolved`) | `h.tapWorld([0.333, -0.533])` | `h.tapWorld([-0.5, -0.482])` |
| `concurrent-guess` | `W.options` | `always` | `some` |
| `drag-centroid` | explore | drag C to (2, 2.4) [acute], (3, 1.5) [right, snaps], (3.8, 1.6) [obtuse] | — |
| `alt-guess` | `W.options` | `always` | `acute` |
| `alt-idea` | `W.options` | `pb` | `md` |
| `your-turn` | `W.options`, `markWrong` | `q` | `mid` |
| `drag-ortho` | explore | as `drag-centroid` | — |
| `equilateral` | explore | drag C to (−0.45, 4.0) (snaps to (−0.5, 4.062)) | — |

**Teacher's guide.**
- Big idea and time (about 15 minutes): the medians of every triangle meet at its balance point, the centroid; the lines of its altitudes meet too, at the orthocenter.
- Concepts and how they are covered:
  - Center of gravity of a stick, then of a board (2–6), with the trial-and-error result that it is neither the circumcenter nor the incenter.
  - Median; the Medians Theorem by Ceva's Theorem (7–11); centroid and Archimedes (12–13); always inside (14).
  - Altitudes; the Altitudes Theorem by the big-triangle proof (15–23); orthocenter (24).
  - The orthocenter's position: the your turn (right triangle) and the drag (25–27).
  - The equilateral triangle, where all four centers coincide (28–29); the four centers side by side (30).
- Examples: the stick; the triangular board; the big triangle GHI; the your turn (right △PQR); the equilateral triangle.
- Where students go wrong:
  - Confusing a median with an altitude or an angle bisector; a median ends at a midpoint.
  - Thinking altitudes always lie inside the triangle; for an obtuse triangle two of them fall outside and the lines must be extended.
  - Mixing up the right triangle's circumcenter (the hypotenuse's midpoint) with its orthocenter (the right-angle corner): the your turn's tempting answer.
  - Believing any "center" balances the board.
- Background for the teacher:
  - The centroid cuts each median in the ratio 2 : 1 from the corner (proof idea: the midpoints of the corner halves of two medians and the midpoints of two sides form a parallelogram, whose diagonals bisect each other).
  - The circumcenter, centroid and orthocenter of any triangle lie on one line, the Euler line, with the centroid a third of the way from the circumcenter to the orthocenter; in the board's triangle: (−0.5, −0.482), (0.333, −0.533), (2, −0.636).
  - Archimedes (about 287–212 B.C.) found centers of gravity of many shapes in On the Equilibrium of Planes.
  - The balance point of a quadrilateral board, found only in the last century, comes from trisecting its sides; the four lines through neighboring trisection points form a parallelogram whose center is the balance point.

### 3.6 `13-6-constructions`: Constructions

**From the source.**
- Hook: the very first problem Euclid presents in the Elements is how to construct an equilateral triangle with straightedge and compass; ever since, mathematicians have asked exactly what drawings these two tools alone can make; such problems are puzzles, and fun (L4–11).
- The worked example: a right triangle with hypotenuse c and leg a. First a rough sketch of the finished figure (L12–19); then the plan: draw a line ℓ, mark C on it, construct the perpendicular at C, mark B at distance a, swing an arc of radius c from B to meet ℓ at A, draw BA (L22–29).
- The advice: before each construction, sketch the completed figure and plan from the relations among its parts (L46–51).
- Problem 7 (L67–84): the same right triangle another way, in five steps: draw BA = c, bisect it, draw the circle on BA as diameter, swing an arc of radius a from B to C, draw BC and CA; why is ∠C right?
- The second example (L111–135): a triangle with sides x and y and the altitude z to the third side; at the end there is a choice, giving two shapes (steps 5a and 5b).
- Set III (L160–171): Napoleon, French general and emperor and an amateur mathematician, may have been first to notice: on each side of a scalene triangle build an equilateral triangle facing outward, find their centers, and join them; what do you notice?
- Your turn: problem 7c (L72–75): when BC and CA are drawn, how do we know ∠C is a right angle?
- Left out: the other construction problems 1–6 and 8–24 (they are practice the lesson does not set; guide only, D9).

**Arc.**
- Hook: Euclid's first construction replayed, and the question it raised: what can straightedge and compass alone draw, and how do you plan a drawing of your own (beats 2–3)? Resolved in `hook-resolved` (29): with a sketch and a plan made of known moves, the two tools draw every figure in this lesson, even Napoleon's.
- Confession: none (D27).
- Your turn (`your-turn`, 20): why ∠C is right in the second method. Right: it is inscribed in a semicircle. Tempting wrong answer: "we drew a perpendicular at C", which belongs to the first method; this method never draws one. Explained in `your-turn-why` (21).
- Takeaway (30); teaser (31): snowflakes, figures with six equal sides and six equal angles, and the next chapter's regular polygons.

**Colors.**

| Quantity | Color |
| --- | --- |
| the given leg a (example 1, your turn); the given side x (example 2) | gold |
| the given hypotenuse c (example 1, your turn); the given side y (example 2) | pink |
| the given altitude z (example 2) | periwinkle (captions say "violet") |
| Napoleon's triangle (joining the three centers) and its side readouts | teal |
| the centers of Napoleon's equilateral triangles, and the medians that find them | pink (example 1's c is absent from those scenes) |
| triangles, lines, circles, points, names, right-angle squares | white |
| compass arcs, the rough sketch, the mirror copy A′, ghost lines | gray |

**World.**
- Euclid (`euclid`, `two-tools`, `hook-resolved`): A (−1.5, 0), B (1.5, 0); circles of radius 3 about A and B; C (0, 2.598). Box (−5, −3.6)–(5, 3.6).
- Example 1 (`task`…`check`): the given segments a (3 units, gold) from (0.5, 2.0) to (3.5, 2.0) and c (5 units, pink) from (−1.5, 1.3) to (3.5, 1.3), each labeled. ℓ: y = −2.5. C (−2, −2.5). Perpendicular at C: arcs of radius 1.2 from C cut ℓ at (−3.2, −2.5) and (−0.8, −2.5); arcs of radius 2 from those meet at (−2, −0.9). B (−2, 0.5). The arc of radius 5 about B meets ℓ at A (2, −2.5) and A′ (−6, −2.5). AC = 4. The rough sketch (`sketch`): a gray, slightly wobbly copy of the finished triangle drawn at 0.4 scale at (−6.6, 0.2)–(−4.6, 1.6). Box (−7, −3.4)–(4, 2.4).
- Example 2 (`two-task`…`two-shapes`): given segments x = 3 (gold), y = 3.6 (pink), z = 2.4 (periwinkle) along the top. ℓ: y = −2; foot F (0, −2); apex V (0, 0.4). Arcs of radius 3 about V meet ℓ at (±1.8, −2); arcs of radius 3.6 at (±2.683, −2). Shape 5a: V, (−1.8, −2), (2.683, −2) (acute; F between). Shape 5b: V, (1.8, −2), (2.683, −2) (obtuse at (1.8, −2)). The other two choices are their mirror images. Box (−4.2, −3.0)–(4.2, 2.8).
- Your turn (`another-way`…`your-turn-why`): B (−2.5, −1), A (2.5, −1) (BA = c = 5); M (0, −1); the circle about M of radius 2.5; the arc of radius 3 (a) about B meets it at C (−0.7, 1.4); BC = 3, CA = 4. Box (−4.0, −3.8)–(4.0, 2.2).
- Napoleon (`napoleon`…`napoleon-drag`): A (−2.4, −1.4), B (2.6, −1.4), C (0.4, 2.0). Outward equilateral apexes: on AB (0.1, −5.73), on BC (4.444, 2.205), on CA (−3.944, 2.725). Centers (0.1, −2.843), (2.481, 0.935), (−1.981, 1.108); Napoleon's triangle has all sides 4.466. In `napoleon-drag`, C is the handle (`CH13.tri`, `minAngle: 20`, `valid`: all three apexes inside the box). Test positions: C (−0.8, 2.2) gives sides 4.608; C (1.4, 0.6) gives 3.731; C (−1.6, 1.0) gives 4.008. Box (−5.2, −6.4)–(5.6, 3.8).

**Habits.**
- (a) Need → idea → do.
  - Example 1: `start-need` (6, need: the given segments don't say where anything goes) → `sketch` (7, idea: a rough sketch of the finished figure) → `step-1`…`step-4` (8–12), with the guess `where-a` (11) before the last step.
  - Example 2: `two-task` (14, need) → `two-sketch` (15, idea) → `two-steps` (16, do), then `count-guess` (17).
  - Napoleon's centers: `center-need` (24, need: find each equilateral triangle's center) → `center-idea` (25, guess: in an equilateral triangle every center is the same point) → `center-do` (26, do: two medians each).
- (b) Tint list: example 1 and your turn `['a', gold, 'tex']`, `['c', pink, 'tex']`; example 2 (`ctx.tint`) `['x', gold]`, `['y', pink]`, `['z', periwinkle]`; Napoleon (`ctx.tint`) `["Napoleon's triangle", teal, 'text']`. Point names stay white; the tex patterns match only the lone letters a, c, x, y, z. At most 3 tinted items per caption.
- (c) TMT steps: none. This lesson rewrites no equation; its "moving" steps are the constructions themselves (D26).
- (d) Live and morphing figures:
  - Every construction step draws with the moving compass glyph and straightedge of `CH13.construct` (each arc swept, not faded in).
  - `step-4` (morph): the gray mirror copy A′ and triangle A′BC flip onto ABC across the perpendicular, showing they match.
  - `two-shapes` (morph): the two mirror-image choices flip onto 5a and 5b.
  - `napoleon-drag` (live): the learner drags C; the three equilateral triangles, their pink centers and Napoleon's teal triangle follow; the readout shows its three sides.

**Beats.**

**2 · `euclid`** · scene · HOOK
- Screen: segment AB; the compass sweeps the circle about A through B, then the circle about B through A; C marks a crossing; the straightedge draws CA and CB.
- Learn: "Euclid's very first problem in the Elements: build an equilateral triangle using only a straightedge and a compass. You've seen this one before."
- Teach: "Watch the two circles find C."

**3 · `two-tools`** · scene · HOOK
- Screen: the figure dims; the gray compass and straightedge stand beside it.
- Learn: "Ever since, people have asked exactly what these two tools alone can draw. Each construction is a puzzle. How do you solve one you've never seen?"
- Teach: "Look at the two tools."

**4 · `moves`** · reveal
- Screen: a row of five small white icons draws in one by one, each a tiny replay: copy a segment; draw a circle; perpendicular bisector of a segment; bisect an angle; perpendicular through a point.
- Learn: "Every construction is built from a handful of moves you already know. Here are five of them."
- Teach: "Watch the five moves replay."

**5 · `task`** · scene
- Screen: the icons shrink to a strip at the top edge; the given segments a (gold) and c (pink) draw on with their labels.
- Learn: "Here's a puzzle: given these two lengths, construct a right triangle whose hypotenuse is c and one of whose legs is a."
- Teach: "Look at the two given lengths."

**6 · `start-need`** · scene
- Screen: a gray "?" blinks in the empty space below the segments.
- Learn: "The two segments don't tell us where anything goes: which part to draw first, or where the right angle sits. We need a plan before we touch the tools."
- Teach: "Look at the empty space."

**7 · `sketch`** · scene
- Screen: the rough sketch draws on, wobbly and gray, at the left: a right triangle with the square at C, BC labeled a, BA labeled c, and its base along a line ℓ.
- Learn: "Idea: first make a rough sketch of the finished figure. The right angle is at C, leg a runs up from C, and hypotenuse c joins B to A on the base."
- Teach: "Look at the rough sketch."

**8 · `step-1`** · scene
- Screen: the straightedge draws line ℓ; C is marked on it.
- Learn: "Step 1: draw a line ℓ for the base and mark a point C on it, for the corner with the right angle."
- Teach: "Watch the straightedge draw ℓ."

**9 · `step-2`** · scene
- Screen: `CH13.construct.perpAt(C, ℓ)`: arcs from C cut ℓ twice; arcs from those points meet above; the straightedge draws the perpendicular through C; a right-angle square appears at C.
- Learn: "Step 2: construct the line through C perpendicular to ℓ. Leg a must lie along it, because the right angle is at C."
- Teach: "Watch the perpendicular rise from C."

**10 · `step-3`** · scene
- Screen: the compass opens to the gold segment a, moves to C and marks B on the perpendicular; BC turns gold.
- Learn: "Step 3: open the compass to length a, set its point on C and mark B on the perpendicular. Now leg BC is exactly a."
- Teach: "Watch the compass copy a."

**11 · `where-a`** · guess
- Screen: a gray "?" on ℓ.
- Learn: "The last corner, A, must lie on ℓ. How do we find exactly where?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `fromb` "On ℓ, at distance c from B", `fromc` "On ℓ, at distance c from C", `perp` "On the perpendicular, c above C".
- Check: right `fromb`; wrong `fromc`.
- After (right `fromb`): "Right. The hypotenuse runs from B to A, so A is on ℓ at distance c from B."
- After (`fromc`): "CA is the other leg, not the hypotenuse. The hypotenuse c joins B to A, so measure c from B."
- After (`perp`): "A is on the base line ℓ, not on the perpendicular. The hypotenuse c joins B to A, so swing c from B to ℓ."
- Teach after: "Compare your pick with the blue answer."

**12 · `step-4`** · scene (morph)
- Screen: the compass opens to c, sets on B and sweeps an arc that crosses ℓ at A and at A′; BA draws pink; A′ and its triangle stay gray, then flip across the perpendicular onto ABC.
- Learn: "Step 4: with B as center and radius c, swing an arc to ℓ. It crosses at A, and draw BA. The second crossing A′ gives a mirror copy, the same triangle."
- Teach: "Watch the arc of radius c cross ℓ."

**13 · `check`** · reveal
- Screen: `CH7.readout` rows ∡C, BC, BA (90°, 3.00, 5.00).
- Learn: "Check it: ∠C is right, BC = a and BA = c. Sketch, then plan, then build from known moves: that's the method."
- Teach: "Read the three measurements."

**14 · `two-task`** · scene
- Screen: everything clears; three new given segments: x (gold), y (pink), z (violet).
- Learn: "A second puzzle: build a triangle with two sides x and y, where z is the altitude to its third side. Again the pieces don't say where to start."
- Teach: "Look at the three given lengths."

**15 · `two-sketch`** · scene
- Screen: a gray rough sketch: a triangle with apex V, the third side on a line ℓ, the altitude z from V down to ℓ, x and y as the other sides.
- Learn: "Sketch it first. The altitude z drops from the top corner V straight down to the third side's line, and x and y run from V down to that line."
- Teach: "Look at the rough sketch."

**16 · `two-steps`** · scene
- Screen: line ℓ; F marked; the perpendicular at F; the compass copies z up from F to V; then arcs of radius x and radius y about V each cross ℓ twice.
- Learn: "Draw ℓ and mark F. Construct the perpendicular at F and copy z up it to V. Then swing arcs of radius x and of radius y from V to ℓ."
- Teach: "Watch the arcs of x and y cross ℓ."

**17 · `count-guess`** · guess
- Screen: four crossing points on ℓ, two gold (x) and two pink (y).
- Learn: "Pick one gold crossing and one pink crossing to finish the triangle. How many differently shaped triangles can you make?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `one` "1", `two` "2", `four` "4".
- Check: right `two`; wrong `four`.
- After (right `two`): "Right: two shapes. Four choices, but they come in mirror-image pairs."
- After (`four`): "There are four choices, but they come in mirror pairs, and mirror images are the same shape. That leaves two."
- After (`one`): "There's a real choice: the two crossings can be on opposite sides of F or on the same side. That gives two shapes."
- Teach after: "Watch the two shapes on the next step."

**18 · `two-shapes`** · reveal (morph)
- Screen: triangle 5a draws (crossings on opposite sides of F: acute); then 5b (both on one side: obtuse); the two mirror choices draw gray and flip onto them.
- Learn: "Crossings on opposite sides of F give one triangle; on the same side, an obtuse one. Both have sides x and y and altitude z: two answers."
- Teach: "Compare the two triangles."

**19 · `another-way`** · scene
- Screen: back to a and c; the steps play in turn: the straightedge draws BA = c; `perpBisector(B, A)` finds M; the compass sweeps the circle about M through A and B; an arc of radius a about B marks C on the circle; BC and CA draw. Each step's number flashes in gray in a corner.
- Learn: "There's often more than one way. The same right triangle again: BA first, then its midpoint M, the circle on BA, and C at distance a from B."
- Teach: "Watch the second method's five steps."

**20 · `your-turn`** · guess · YOUR TURN
- Screen: the finished figure; a gray "?" in ∠C.
- Learn: "Your turn. When BC and CA are drawn, how do we know that ∠C is a right angle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `semi` "It's inscribed in a semicircle", `perp` "We drew a perpendicular at C", `iso` "△BMC is isosceles"; `markWrong: true`.
- Check: right `semi`; wrong `perp`.
- After (right `semi`): "Right. See why on the next step."
- After (`perp`): "That was the first method. This one never drew a perpendicular. The right angle comes from the circle."
- After (`iso`): "△BMC is isosceles (MB = MC), but that alone doesn't make ∠C right. The reason is the semicircle."
- Teach after: "Compare your pick with the blue answer."

**21 · `your-turn-why`** · reveal · tempting answer explained
- Screen: BA flashes as a diameter; the half circle containing C glows; the right-angle square appears at C.
- Learn: "BA passes through the center M, so it's a diameter, and ∠BCA is inscribed in a semicircle: a right angle (Semicircle Corollary). No perpendicular."
- Teach: "Watch the semicircle make the right angle."

**22 · `napoleon`** · scene
- Screen: everything clears; a scalene △ABC draws on.
- Learn: "Napoleon, the French general and emperor, loved geometry and may have been first to find this. Start with any triangle whose sides are all different."
- Teach: "Look at the new triangle."

**23 · `napoleon-build`** · scene
- Screen: `CH13.construct.equilateral` on each side in turn, facing outward: two arcs from the side's ends cross outside, and the two new sides draw.
- Learn: "On each side, construct an equilateral triangle facing outward, the way Euclid did: two arcs with the side as radius."
- Teach: "Watch the three equilateral triangles."

**24 · `center-need`** · scene
- Screen: a gray "?" inside each equilateral triangle.
- Learn: "Next, find the center of each equilateral triangle. But a triangle has four kinds of center. Which one do we need here?"
- Teach: "Look at the three new triangles."

**25 · `center-idea`** · guess
- Learn: "Which center of an equilateral triangle should we construct?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `any` "Any: they're all the same point", `cen` "Only the centroid", `circ` "Only the circumcenter".
- Check: right `any`; wrong `cen`.
- After (right `any`): "Right. In an equilateral triangle all four centers are one point, so the simplest lines will do: two medians."
- After (`cen`, `circ`): "In an equilateral triangle all four centers are the same point. So any family works; two medians are simplest."
- Teach after: "Watch the medians on the next step."

**26 · `center-do`** · scene
- Screen: in each equilateral triangle, `perpBisector` marks the midpoints of two sides and two pink medians draw; a pink dot marks each center.
- Learn: "In each equilateral triangle, find two midpoints and draw two medians. They cross at its center."
- Teach: "Watch the three centers appear."

**27 · `notice-guess`** · guess
- Screen: a dashed gray triangle joins the three pink centers.
- Learn: "Join the three centers. What do you notice about this new triangle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `equi` "It's equilateral", `right` "It has a right angle", `sim` "It's similar to △ABC".
- Check: right `equi`; wrong `sim`.
- After (any): "Saved. Now drag the original triangle and watch." (Judged in `napoleon-drag`.)

**28 · `napoleon-drag`** · explore (live)
- Screen: the joining triangle turns teal; the handle C; readout rows: its three sides.
- Learn: "Drag C to change the first triangle. Watch the three sides of the teal triangle, Napoleon's triangle."
- Teach: "Drag the white dot C to three spots."
- Do: `CH13.tri` with the World rules.
- Done: three releases at least 1.0 apart. Counter "spots: n of 3". Then `notice-guess` is judged (blue frame on `equi`).
- After (right `equi`): "Right. Napoleon's triangle is always equilateral. Dragging isn't proving, and we won't prove it here, but it's true for every triangle."
- After (`right`, `sim`): "Its three sides always match: it's equilateral, for every triangle. Dragging isn't proving, and the proof is beyond us here."

**29 · `hook-resolved`** · reveal · HOOK RESOLVED
- Screen: Euclid's figure returns in the middle; small copies of this lesson's figures arrange around it: the right triangle, the two shapes, the semicircle method, Napoleon's triangle.
- Learn: "So what can two simple tools draw? A lot: all of these began as a rough sketch and a plan made of moves we already knew."
- Teach: "Look at the figures around Euclid's."

**30 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`: (1) "Sketch the finished figure first." (2) "Look for relations among its parts: right angles, equal sides, a diameter." (3) "Plan the steps from moves you already know." (4) "Watch for choices: some puzzles have two answers."
- Learn: "Keep these four. They turn a construction from a guess into a plan."
- Teach: "Read the four points."

**31 · `teaser`** · scene · TEASER
- Screen: a plain white regular hexagon outline draws on, side by side; a gray note: "snowflakes grow in this shape".
- Learn: "Snowflakes grow with six equal sides and six equal angles. Next chapter: polygons like that, called regular polygons, and the circles around them."
- Teach: "Watch the six equal sides draw."

**Interactions.**

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `where-a` | `W.options` | `fromb` | `fromc` |
| `count-guess` | `W.options` | `two` | `four` |
| `your-turn` | `W.options`, `markWrong` | `semi` | `perp` |
| `center-idea` | `W.options` | `any` | `cen` |
| `notice-guess` | `W.options` (judged in `napoleon-drag`) | `equi` | `sim` |
| `napoleon-drag` | explore | drag C to (−0.8, 2.2), (1.4, 0.6), (−1.6, 1.0) | — |

**Teacher's guide.**
- Big idea and time (about 13 minutes): an original construction is planned, not guessed: sketch the finished figure, find relations among its parts, and build it from known moves.
- Concepts and how they are covered:
  - The question behind constructions, from Euclid's first problem (2–3); the known moves (4).
  - The planning method on the right triangle (5–13): need, sketch, four steps, a check.
  - Constructions with two answers: two sides and an altitude (14–18).
  - More than one method: the semicircle method and why its angle is right (19–21).
  - Napoleon's discovery, built, explored, and honestly left unproved (22–28).
- Examples: Euclid's equilateral triangle; the right triangle from a and c, two ways; the triangle from x, y and z; Napoleon's triangle.
- Where students go wrong:
  - Starting to draw without a sketch, then running out of room or putting the right angle in the wrong place.
  - Measuring the hypotenuse from the wrong corner (the `where-a` trap).
  - Expecting exactly one answer; some data fit two different triangles, and some fit none.
  - Thinking a construction needs a perpendicular to get a right angle; a semicircle gives one for free (the your turn).
  - Treating a drag as a proof.
- Background for the teacher:
  - If a ≥ c the arc in step 4 never reaches ℓ: no right triangle has a leg as long as its hypotenuse.
  - With straightedge and compass alone, some famous tasks are impossible: trisecting every angle, doubling a cube, and squaring a circle (proved in the 1800s).
  - Napoleon's theorem holds for every triangle; the inward equilateral triangles give a second equilateral triangle too, and the difference of the two areas equals the original triangle's area. Whether Napoleon found it himself is doubtful.
  - More constructions for class practice: squares, rectangles, rhombuses from their diagonals, triangles from a median or altitudes, a trapezoid from its four sides.

---

## 4. Shared widgets needed

Five widgets and a set of pure helpers that two or more Chapter 13 lessons use and that no shared file has. One engineer builds them as ONE file, `lessons/shared/src/ch13.js`, exposing `window.CH13`.

### 4.1 File, loading and contract

- File `lessons/shared/src/ch13.js`, an IIFE like `ch6.js`: it sets `root.CH13`; the pure helpers (4.2) are defined first and, under Node, exported with `module.exports = CH13` before any browser code runs.
- Loading: every Chapter 13 lesson lists `"../shared/src/ch6.js", "../shared/src/ch13.js"` as the first two entries of both `scripts` and `guide.scripts` in its `lesson.config.json`. `build.mjs` is not changed. The file may use `G`, `E`, `W`, `AN`, `CH5`, `CH6`, `CH7`, `CH8` (all loaded before it) and nothing from Chapters 9–12.
- Conventions (as `CH6`): world units, y up; headings in degrees counterclockwise from +x; sizes in CSS px × `scene.uiScale`. Wherever a point is taken it may be `[x, y]` or a function returning one, followed live through mob updaters. Colors: `CH13.COLORS = CH6.COLORS` (`LAVENDER #c08ce8`, `GOLD #f0ac5f`, `PINK #ee8fc6`, `PERIWINKLE #8c93f5`, `TEAL #5cd0b3`, `WHITE`, `MUTED #888888`, `GUESS`, `TRUTH`). Green and red are never used by CH13.
- Every figure object has `mobs`, `show(opts) → Anim`, `hide() → Anim`, `region(pad = 0.5) → [x0, y0, x1, y1]`, `destroy()`. Every explore widget follows the `W.base()` contract: `draft`, `setDraft(v)`, `on(fn)`, `onChange`, `lock()`, `destroy()`, `mobs`.
- Instant mode: when `scene.instant` is set, every Anim returned by CH13 ends in its final state at once, and `finish()` on any CH13 Anim lands its final state (a rebuild that jumps to a later beat shows the finished figure).

### 4.2 Pure helpers (Node and browser)

All take points `[x, y]` and return new arrays (never the inputs).

| Helper | Returns |
| --- | --- |
| `CH13.circumcenter(A, B, C)` | `[x, y]`, or `null` when the three points are collinear (twice the area below 1e-9) |
| `CH13.circumradius(A, B, C)` | number or `null` |
| `CH13.circleThrough(A, B, C)` | `{ c, r }` or `null` |
| `CH13.incenter(A, B, C)` | `[x, y]` (side-length weighted average of the corners) |
| `CH13.inradius(A, B, C)` | area ÷ half the perimeter |
| `CH13.centroid(A, B, C)` | the average of the corners |
| `CH13.orthocenter(A, B, C)` | `A + B + C − 2 · circumcenter`, or `null` when collinear |
| `CH13.foot(P, A, B)` | the foot of the perpendicular from P to line AB (not clamped) |
| `CH13.footT(P, A, B)` | its parameter t along A→B (0 at A, 1 at B), to tell when a foot falls outside the side |
| `CH13.bisectorDir(V, A, B)` | unit vector along the bisector of ∠AVB |
| `CH13.bisectFoot(V, A, B)` | where that bisector meets segment AB |
| `CH13.cevianFeet(A, B, C, P)` | `{ X, Y, Z }`: lines CP, AP, BP meet AB at X, BC at Y, CA at Z (`null` entries when parallel) |
| `CH13.ceva(A, B, C, X, Y, Z)` | `{ r1: AX/XB, r2: BY/YC, r3: CZ/ZA, product }` |
| `CH13.gap(l1, l2, l3)` | each line `[p, q]`; the three pairwise crossings `[P12, P23, P31]`, or `null` if two are parallel |
| `CH13.spread(l1, l2, l3)` | the longest side of that gap triangle (0 when concurrent; `Infinity` if two are parallel) |
| `CH13.kind(A, B, C, tol = 0.5)` | `'acute'`, `'right'` (largest angle within `tol` degrees of 90) or `'obtuse'` |
| `CH13.equilateralApex(p, q, side = 1)` | the third corner of the equilateral triangle on pq, left of p→q when `side` is 1, right when −1 |
| `CH13.onCircle(c, r, { from, to, snapDeg })` | a projection `f(p) → [x, y]` onto the arc from heading `from` to `to` (counterclockwise; whole circle if omitted), rounding the heading to `snapDeg`; `f.deg(p)` gives that heading |
| `CH13.onSegment(a, b, { t0 = 0, t1 = 1, snapT })` | a projection onto the part of segment ab with t in [t0, t1]; `f.t(p)` gives t |
| `CH13.inTriangle(A, B, C, { margin = 0 })` | a projection onto the triangle shrunk inward by `margin` (a point already inside stays) |
| `CH13.inBox([x0, y0, x1, y1])` | a projection that clamps to the box |

Test values (Node, `lessons/shared/test/ch13.test.mjs`, to 3 decimals):
- `circumcenter([-2.4,-1],[2,0.2],[0.6,3])` = `[-0.5, 0.7]`; `circumradius` = √6.5 ≈ 2.550; collinear `[0,0],[1,1],[2,2]` → `null`.
- `incenter([-3,-1.6],[3.2,-1.6],[0.4,2.8])` ≈ `[0.273, 0.007]`; `inradius` ≈ 1.607; `foot([0.273,0.007],[0.4,2.8],[-3,-1.6])` ≈ `[-0.999, 0.990]`.
- For `[-4,-2],[3,-2],[2,2.4]`: `centroid` ≈ `[0.333, -0.533]`, `orthocenter` ≈ `[2, -0.636]`, `circumcenter` ≈ `[-0.5, -0.482]`, `incenter` ≈ `[0.964, -0.375]`, `kind` = `'acute'`; with C = `[3.8,1.6]`, `kind` = `'obtuse'` and `orthocenter` ≈ `[3.8, -3.733]`; with C = `[3,1.5]`, `kind` = `'right'`.
- `ceva` for A `[-1.3,3.879]`, B `[-2.5,-2]`, C `[2.5,-2]`, X `[-2.1,-0.04]`, Y `[-0.5,-2]`, Z `[0.871,0.52]`: r1 ≈ 2, r2 ≈ 0.667, r3 ≈ 0.75, product ≈ 1.000; `cevianFeet` with P `[-0.685,-0.643]` gives those X, Y, Z (to 0.01). With Y `[0,-2]`: product ≈ 1.5 and `spread` of lines AY, BZ, CX ≈ 0.462.
- `equilateralApex([-2.4,-1.4],[2.6,-1.4],-1)` ≈ `[0.1, -5.730]`.
- `onCircle([0,0],3,{from:25,to:185,snapDeg:5})([1,1.8])` ≈ `[1.5, 2.598]` (heading 60.9° rounds to 60°); a point at heading 300° projects to the nearer end, 25° (≈ `[2.719, 1.268]`).
- `onSegment([0,0],[4,0],{t0:0.12,t1:0.88})([5,1])` = `[3.52, 0]`.

### 4.3 `CH13.handle(scene, p0, opts)`: a white drag handle with projection, magnets and releases

- Options: `id` (required; the DOM gets `data-handle="<id>"`), `project` (function `p → [x, y]`; default `CH13.inBox(bounds)`), `bounds` (box; default the scene's world box), `magnet` (array of `{ onto: [x, y] | (p) → [x, y], within }`: on release, and while dragging within `within` units, the point lands on the nearest magnet target), `label` (KaTeX name drawn beside the dot, white), `labelDir` (heading in degrees, default 45), `aria` (spoken name, default "Drag point <id>"), `onMove(p)`, `onRelease(p)`.
- Look and input: exactly `W.dragPoint`'s (white 8 px dot, 14 px ring on focus, 26 px hit area); pointer drags go through `project` then `magnet`; arrow keys move 0.1 units (Shift 0.5), then project, then count as a release. `role="slider"`, `aria-valuetext` "x, y" to 0.1.
- Returns an explore widget: `draft` (the point), `p()` (a live function point for other mobs), `pt()` (a copy), `set(p)` (moves without events), `setDraft(p)` (moves and fires `on` with `restored: true`), `on(fn)` (fires `{ p, released }` on every move and on each release), `releases()` (count), `lock()` (drawn muted, no input, `aria-disabled`), `unlock()`, `show()`, `hide()`, `region(pad)`, `mobs`, `destroy()`.

### 4.4 `CH13.tri(scene, pts, opts)`: a triangle that keeps its shape legal while a corner is dragged

- `pts`: `{ A: [x, y], B: [x, y], C: [x, y] }`; the key order names the corners.
- Options: `handles` (corner ids that drag; default all three; `[]` for a fixed figure that can still `morphTo`), `bounds` (box every handle stays in), `minAngle` (15), `maxAngle` (165), `minSide` (0.8), `valid(map) → boolean` (an extra rule, e.g. "the circumcircle stays inside the box"), `snap` (`{ right: degrees, equilateral: units }`, both off by default), `names` (true: white names outside each corner), `poly` (options passed to `CH7.poly`: color, width, fill).
- Moves: a drag to a place that breaks a rule goes as far along the drag as allowed (bisection between the last good place and the target, as `CH7.shape` does). Snaps act on release: `right` — when an angle is within that many degrees of 90°, the dragged corner moves to the exact place (for the corner's own angle, onto the circle on the opposite side as diameter; for another corner's angle, onto the line through that corner perpendicular to the side between them); `equilateral` — within that distance of the apex of the equilateral triangle on the other two corners (same side), the corner lands on it.
- Returns: `poly` (a `CH7.poly` with function points), `p(id)` (live function point), `pt(id)`, `pts()` (map of copies), `angles()` (`{ A, B, C }` degrees), `kind(tol)`, `kinds()` (the set of kinds seen at releases, after snapping), `releases()`, `moved()` (how many corners moved), `on(fn)` (fires `{ id, pts, released }`), `draft` (the map), `setDraft(map)`, `lock()`, `show({ lag })` (outline draws on, then names, then handles), `hide()`, `morphTo(map, { runTime = 2 })` → Anim (every live dependent follows each frame), `region(pad)`, `mobs`, `destroy()`. Handles are `CH13.handle`s with ids equal to the corner ids.

### 4.5 `CH13.circle(scene, opts)`: a live circle

- Options, one of: `{ c, r }` (center point and radius number or function), `through: [A, B, C]` (the circumcircle, live), `inscribed: [A, B, C]` (the incircle, live). Also `color` (white), `width` (2), `dash`, `z` (4), `startDeg` (where the draw-on begins, 90), `fill` (none).
- When the center can't be found (collinear points), the circle fades to opacity 0 and returns when it can.
- Returns: `show({ runTime = 1 })` (draw-on from `startDeg`, counterclockwise), `hide()`, `flash()`, `set({ c, r })`, `center()`, `radius()`, `region(pad)`, `mobs`, `destroy()`.

### 4.6 `CH13.family(scene, tri, kind, opts)`: three special lines of a triangle, their marks and their meeting point

- `tri`: a `CH13.tri` or a map `{ A, B, C }` of points (functions followed live). `kind`: `'perpBisector'`, `'angleBisector'`, `'median'`, `'altitude'` or `'cevian'`.
- The three members are keyed by corner: the member "A" is the perpendicular bisector of the side opposite A (BC), the bisector of ∠A, the median from A, the altitude from A, or the cevian from A.
- Options: `color` (by kind: lavender, gold, pink, periwinkle; white for cevians), `width` (2), `box` (clip box for lines), `reach` (`'line'` for perpendicular bisectors by default, clipped to `box`; `'segment'` from the midpoint to the meeting point; for angle bisectors `'segment'` to the opposite side by default or `'ray'` to the box), `feet` (cevians only, required: `{ A: point on BC, B: point on CA, C: point on AB }`, usually `CH13.handle` function points), `marks` (true: ticks on the halves for medians and perpendicular bisectors, right-angle squares for perpendicular bisectors and altitudes, equal-angle arcs for angle bisectors; all white), `extend` (altitudes only, default `'auto'`: a dashed extension of the altitude toward the meeting point and a dashed extension of the opposite side when the foot falls outside it), `meet` (`{ name, color, r: 6, tol: 0.02 }`: a dot at the meeting point, shown only while `spread()` is below `tol`), `gap` (cevians: a gray filled triangle between the three lines while they miss).
- Returns: `line(id)` (a `CH6.line`-like object: `show`, `hide`, `ends()`, `recolor(c)`), `foot(id)`, `mid(id)` (perpendicular bisectors and medians), `meet()` (crossing of members A and B, or `null`), `spread()`, `show({ ids = ['A', 'B', 'C'], lag = 0.4, marks = true })` → Anim, `hide(ids)` → Anim, `showMeet()`, `hideMeet()`, `flash(ids)`, `recolor(c)`, `region(pad)`, `mobs`, `destroy()`.

### 4.7 `CH13.construct(scene, opts)`: straightedge-and-compass recipes on `CH6.compass`

- Options: `color` (white, for lines and points made), `arcColor` (muted, 1.5 px), `z` (6). Each recipe returns `{ anim, ... }`; its Anim moves the `CH6.compass` glyph and straightedge as `CH6.compass` does (arc 0.6 s, straightedge 0.5 s, each compass move 0.3 s, quintic) and draws every arc as a gray stroke that stays until `clear()`.

| Recipe | What it draws | Returns |
| --- | --- | --- |
| `perpBisector(a, b, { r, box, color })` | equal arcs (radius `r`, default 0.7·ab) from a and from b, crossing on both sides; the line through the crossings | `{ anim, line, mid, cross: [p, q] }` |
| `angleBisector(v, a, b, { r1, r2, reach: 'side' \| 'ray', color })` | an arc about v crossing va and vb; equal arcs (radius `r2`) from those two points; the ray from v through their crossing, to side ab or to the box | `{ anim, ray, point }` |
| `perpFrom(p, a, b, { r, color })` | an arc about p cutting line ab twice; equal arcs from those points crossing beyond ab; the line from p through the crossing | `{ anim, line, foot }` |
| `perpAt(p, a, b, { r1, r2, len, color })` | arcs about p cutting line ab on both sides; equal arcs from those points; the perpendicular through p | `{ anim, line }` |
| `copy(seg, from, onto, { name, color })` | the compass measures `seg` (`[p, q]`, or a length), moves to `from` and marks where that radius meets `onto` (`{ line: [p, q] }`, `{ ray: [p, q] }` or `{ circle: [c, r] }`) | `{ anim, points }` (ordered along the line, or counterclockwise) |
| `circle(center, through, { color })` | the compass on `center`, opened to `through`, sweeps a full circle | `{ anim, mob }` |
| `equilateral(a, b, { side = 1, color })` | arcs of radius ab about a and b crossing on the given side; the two new sides | `{ anim, apex, lines }` |
| `line(p, q, { box, color })` | the straightedge alone | `{ anim, line }` |
| `mark(p, name)` | a white dot and its name | Anim |
| `clear({ all = false })` | fades every arc (and with `all`, every line and point) this constructor made | Anim |

Also `mobs` and `region(pad)`. Lines returned are `CH6.line` objects, so lessons can recolor them (a constructed bisector turns gold, a perpendicular bisector lavender).

### 4.8 Events and instant replay

- `on` listeners fire synchronously after each state change, then the widget calls `onChange` so the player can unlock Continue when a lesson's `done` rule holds.
- `setDraft(saved)` restores state without animation and fires one `on` call with `restored: true`, so readouts and counters refresh; `lock()` after it shows the explored state frozen. Saved drafts are plain JSON: a handle saves `[x, y]`; a `CH13.tri` saves `{ A, B, C, kinds: [...] }`, and its `setDraft` restores the kinds seen.
- Live dependents (circles, families, readouts fed by function points) update in mob updaters during drags and morphs; under `scene.instant` they are placed once, in their final positions.
- `destroy()` removes a widget's mobs and its updaters.

### 4.9 Who uses what

| Widget | 13.1 | 13.2 | 13.3 | 13.4 | 13.5 | 13.6 |
| --- | --- | --- | --- | --- | --- | --- |
| pure helpers | yes | yes | yes | yes | yes | yes |
| `CH13.handle` | `two-stones` | `drag-d`, `slide-d`, `free-d` | `equal-explore`, `rhombus` | `ratio-explore` | (inside `tri`) | (inside `tri`) |
| `CH13.tri` | `drag-shape`, `confess` | — | `drag-inc` | — | `drag-centroid`, `drag-ortho`, `equilateral` | `napoleon-drag` |
| `CH13.circle` | `two-stones`, `chain`, `drag-shape`, `stonehenge-back` | every circle, including the live one through the stick figure's hands and feet | `incircle`, `drag-inc`, `rhombus` | — | — | — (its circles come from `construct`) |
| `CH13.family` | ℓ₁, ℓ₂, ℓ₃ | — | angle bisectors | cevians with `gap` | medians, altitudes, `not-these`, `four-centers` | `center-do` (medians) |
| `CH13.construct` | `build-1`…`build-3` | — | `build-1`…`build-4` | — | — | every construction |

Reused as they are, not rebuilt: `CH7.readout` (all readouts), `CH7.poly`, `CH8.card`, `CH8.eqs` (every TMT step), `CH8.list` (takeaways), `CH8.pointGuess` (13.5's held tap), `CH6.compass` (inside `construct`), `CH6.line`, `CH6.ticks`, `CH6.triangle`, `AN.arc` (angle marks), `W.options`.

---

## 5. Decisions

Every open question, decided with the most faithful default.

- **D1 · Scope.** One lesson per source lesson, in its order; the chapter summary and review are skipped, as in Chapters 4–12.
- **D2 · Size.** 13.1: 1 + 33 beats; 13.2: 1 + 33; 13.3: 1 + 33; 13.4: 1 + 29; 13.5: 1 + 31; 13.6: 1 + 30. Each has at most 3 added beats per trick and stays under 45.
- **D3 · Colors.** The chapter roles in 2.3: lavender perpendicular bisectors, gold angle bisectors, pink medians, periwinkle altitudes, teal equal distances and readouts. Captions call periwinkle "violet" (it reads as violet beside lavender). A color takes a second meaning only in a scene where its first is absent (13.2's angle pairs, 13.4's side ratios, 13.6's given lengths); each lesson's table says so.
- **D4 · Loading.** `ch6.js` then `ch13.js` first in `scripts` and `guide.scripts`; `build.mjs` unchanged; no lesson or CH13 code depends on the Chapter 9–12 shared files, which are not in this checkout.
- **D5 · Names.** The names in 2.2, with our own card wording; the source's theorem numbers never appear. "Ceva's Theorem" keeps its standard name. "Concyclic", "cyclic", "concurrent", "incircle", "cevian", "median", "centroid", "orthocenter" are defined in captions where first shown, not on cards.
- **D6 · Stand-ins.** Leonardo da Vinci's drawing (13.2), the 1979 Osaka University photograph of gold atoms (13.3) and the snowflake photographs of the next chapter (13.6's teaser) are never redrawn: plain stand-ins of our own, each with a gray "our stand-in" note, and the caption names the original. The source's Escher print and its magazine cartoon are not described in the text, so nothing is drawn for them.
- **D7 · Indirect proofs show no measurements.** In 13.2's "suppose D is outside" figures, no angle readout appears: the supposed figure cannot exist, and real measurements would contradict the supposition on screen.
- **D8 · Coordinates.** All coordinates and the lengths the source leaves as letters (13.6's a = 3, c = 5; x = 3, y = 3.6, z = 2.4; 13.4's 4, 2, 2, 3, 3, 4) are ours; the source's own numbers are kept wherever it gives them (Stonehenge's dates, ZEUS's 60° and 130°, ECHO's 112°, △PKR's 8 and 3, △AIO's 3, 2, 5, △POI's 2 and 3).
- **D9 · Problems not used.** Problems not chosen as examples or the your turn go to the teacher's guide only (13.1's 30°-60° and isosceles right triangles, trigonometry and ladder story; 13.2's tangent quadrilateral, VLCN and Brahmagupta; 13.3's areas, squares and the right-triangle formula from a Hebrew geometry book; 13.4's numeric problems, proofs and Gergonne; 13.5's tracings, midpoint proof and quadrilateral balance point; 13.6's 22 other constructions). The lessons set no practice besides the one your turn.
- **D10 · The 2 : 1 split of the medians** (the source's problems 25–34 in 13.5) is guide background only; the lesson's takeaway does not mention it.
- **D11 · Stonehenge's plan** is rebuilt from the text as our own top view: 17 stones on 30 evenly spaced slots. Its exact stones are ours; the caption calls it "a plan of the stones still standing", as the source's figure is.
- **D12 · No "Angle Bisector Theorem".** That name already belongs to two earlier results; 13.3's results are the Incenter Theorem and the Incircle Corollary.
- **D13 · Bisector proofs use AAS and HL**, spelled as the congruence chapter spells them, and S.A.S. and S.S.S. as earlier chapters do.
- **D14 · The right-triangle circumcenter** (13.1) is proved in one beat by the source's own guided rectangle argument; the acute and obtuse positions are shown by dragging, as the source shows them by drawing.
- **D15 · The confession in 13.1** takes back an impression the lesson's own figure gave (P drawn inside); the morph keeps every proof step attached while P moves out.
- **D16 · Ratio order.** Ceva ratios always go around the triangle one way with pieces in order, AX/XB, BY/YC, CZ/ZA, including inside the proof, where the source writes BX and AZ.
- **D17 · No timeline in 13.4.** The source's hook is history in prose. The lesson tells it over three figures from earlier in the chapter (all theorems in Euclid's Elements) rather than drawing a timeline, which the source doesn't have (listed in section 6).
- **D18 · One gathering TMT.** 13.4's `multiply` step moves four fractions from four lines at once (1.5 s). It is the only rewrite in the chapter that moves more than 3 symbols, because the source's proof multiplies four proportions in one step; splitting it would invent intermediate lines.
- **D19 · No balance physics.** 13.5 shows the stick and the board resting level on a support; nothing tips, slides or wobbles. Why the centroid balances is the source's appeal to Archimedes, stated in words.
- **D20 · The board's trial result** ("not the circumcenter, not the incenter") is stated as the source states it; the reason given for the circumcenter is that it can even lie outside a board.
- **D21 · Held guesses** (judged later): 13.1 `how-many`, 13.2 `hook-q`, 13.3 `hook-q`, 13.4 `hook-q`, 13.5 `board-guess`. Guesses answered by a following explore (13.1 `right-guess`, 13.2 `sum-guess`, 13.3 `outside-guess`, 13.6 `notice-guess`) are judged when the explore's task is done.
- **D22 · 13.2's hook answer** is "Yes, for anyone": the question assumes the drawing's even stance (hands level, feet level, centered), which always gives an isosceles trapezoid.
- **D23 · 13.3's hook answer** is "Only some of them". The rhombus is the source's case; the one-line mention of a kite in a wrong-answer caption is a plain counterexample, not a new example.
- **D24 · 13.5's your turn comes before the orthocenter drag,** so dragging can't give away where a right triangle's orthocenter is; the drag then confirms it and adds the obtuse case.
- **D25 · Napoleon's discovery is not proved.** The lesson builds and drags it and says so plainly; the source itself only asks what you notice.
- **D26 · 13.6 has no TMT step.** It rewrites no equation; its step-by-step motion is the constructions, drawn by the moving compass.
- **D27 · Confessions only where something is taken back:** 13.1 (P drawn inside) and 13.2 (the skipped inside case). 13.3–13.6 take nothing back and have none.
- **D28 · 13.6 has no held guess.** Its hook is a question the whole lesson answers; `hook-resolved` answers it in words over the lesson's figures.
- **D29 · Credits named in captions:** Hatsujiro Hashimoto's team at Osaka University (the photograph), Leonardo da Vinci, Archimedes, Giovanni Ceva, Napoleon and Euclid, as the source names them. No other people are named on screen.
- **D30 · Collinear points** (no circle through three points on a line) stay in the guide; every lesson figure avoids them, and `CH13.circle` simply hides when it happens mid-drag.
- **D31 · The four-centers summary** in 13.5 is a reveal, not the source's matching exercise, so each lesson keeps exactly one your turn.
- **D32 · The five-moves strip** in 13.6 recalls constructions from earlier lessons by idea; it adds no new move.
- **D33 · 13.4's converse** shows a gray ghost for Y away from Y′ until the proof shows they are one point, because the true figure would show them already together and hide what is being proved.
- **D34 · Times.** About 14, 14, 14, 15, 15 and 13 minutes; the guide states each.

---

## 6. NOT IN THE BOOK (needs the owner's OK)

Teaching devices the source does not have. None is planned into a lesson; each would be added only with the owner's OK.

1. **A timeline for 13.4's history** (Greek geometry 600–200 B.C., the long gap, Ceva in the 1600s) drawn on a number line. The lesson tells the same dates in captions instead (D17).
2. **Archimedes' strip argument for the centroid** (13.5): slice the board into thin strips parallel to a side; each balances at its midpoint, and all those midpoints lie on one median.
3. **A tipping-board animation** (13.5): the board tilting when supported anywhere but the centroid.
4. **A lever or mass-point picture of Ceva's Theorem** (13.4): weights at the corners balancing along each side.
5. **A failing-construction slider** (13.6): shrink c below a and watch the arc of step 4 miss the line, showing why no such right triangle exists.
6. **A proof of Napoleon's theorem** (13.6), for example by rotations about the three centers.
7. **A live Euler line** (13.5): the line through the circumcenter, centroid and orthocenter, with the centroid one third of the way along.
8. **A quadrilateral incircle test by side sums** (13.3, Pitot's theorem): opposite sides adding to equal totals, shown with live readouts.
