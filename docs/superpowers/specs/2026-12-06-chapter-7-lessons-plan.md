# Chapter 7 lessons: plan (quadrilaterals)

Date: 2026-12-06. Status: plan for the build lanes. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner.

## 1. Scope

One lesson per lesson of the source's Chapter 7, in its order. The chapter names the four-sided figures, proves that their angles add up to 360°, finds what every parallelogram has, finds what makes a quadrilateral a parallelogram, adds what rectangles, rhombuses, squares and isosceles trapezoids have on top, and ends with the Midsegment Theorem. The chapter's summary and review is skipped.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `07-1-quadrilaterals` | Quadrilaterals | 1 + 37 |
| `07-2-parallelograms` | Parallelograms | 1 + 34 |
| `07-3-quadrilaterals-that-are-parallelograms` | Quadrilaterals That Are Parallelograms | 1 + 31 |
| `07-4-rectangles-rhombuses-and-squares` | Rectangles, Rhombuses, and Squares | 1 + 31 |
| `07-5-trapezoids` | Trapezoids | 1 + 29 |
| `07-6-the-midsegment-theorem` | The Midsegment Theorem | 1 + 32 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Numbers we chose (coordinates, the shapes of figures whose drawings are lost) are listed with each lesson's *World* and in the Decisions.

**One gap in the source copy.** The text copy has lost the opening of the trapezoid lesson: its opening scene and the paragraph that defines *bases*, *legs* and *isosceles trapezoid* (only the two theorems and the problems survive). 7.5 therefore opens with the lesson's own closing puzzle (a trapezoid made of three triangles, to be cut into four identical pieces), and the three definitions are rebuilt from what the theorems' proofs and the problems state ("the bases" are the parallel sides; "the legs of an isosceles trapezoid are equal"). No generic placeholder is used anywhere (Decision D11).

Out of scope: code, commits other than this plan, the quotes (already in `lessons/shared/quotes.json` under the six folder names), the chapter review.

## 2. Rules every Chapter 7 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own everyday **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only where the lesson takes back something it said, drew or skipped (7.1 and 7.2 only; see D7); one **YOUR TURN** whose tempting wrong answer gets its own explanation beat (`your-turn-why`); **HOOK RESOLVED**; a **TAKEAWAY** beat (always second to last) that states on screen what to keep; the **TEASER** (7.6's points to Chapter 8). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat. The builder writes *Ask*/*Answer* from them, as Chapters 4 and 6 do: Ask = the beat's question (for narration, the question its caption answers); Answer = what the beat shows, with its reason (for guess beats, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs (the right one first). A teach line after a reveal is given as *Teach after*.
- **Held guesses** (answered early, judged in the lesson's resolve beat, the Chapter 3 pattern): 7.4 `hook-sort`, 7.5 `hook-guess`, 7.6 `hook-guess`. The pick lives in `S`/`ctx.store`; `ctx.ask` returns it on a rebuild; the resolve beat rebuilds the widget, calls `setDraft(saved)`, `lock()`, then `reveal()`.
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a readout counter, and on a rebuild restore the explored state from `ctx.store` and lock the widget.
- Files per lesson, as in Chapter 5: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. `lesson.config.json` does not list `ch7.js`: `build.mjs` loads it for every lesson and guide (section 4).

### 2.2 Notation and names

- An angle is ∠A (one letter when one angle of the figure sits at A) or ∠CAB; its measure is ∡A, as in Chapters 3–6. A segment drawn as a thing is $\overline{AB}$; AB alone is its length. Parallel ∥, perpendicular ⊥, triangle △ABC, congruent ≅. Captions use Unicode (∠, ∡, ∥, ⊥, △, ≅, ▱); on-screen formulas use KaTeX (`\angle`, `\measuredangle`, `\parallel`, `\perp`, `\triangle`, `\cong`, `\text{▱}`).
- A quadrilateral is named by its vertices in order around it (as in the lesson on polygons). "▱ABCD" (parallelogram ABCD) is introduced in 7.2 and used from then on; 7.1 writes "parallelogram ABCD" in words.
- Marks: matching open arrowheads (`CH7.par`) for parallel sides, matching ticks (`CH5.ticks`) for equal lengths, matching arcs for equal angles (one, two arcs), a small white square for a right angle. Arrowheads appear on sides only once they are known (or given) to be parallel.
- **Names.** The source numbers its theorems; numbers never appear. Each statement below gets one name, given where it first appears (name in the caption, the full statement on screen in a `CH7.card`), and used unchanged afterward.

| Name (on screen and in captions) | Statement | Lesson |
| --- | --- | --- |
| Quadrilateral Angle Sum Theorem | The sum of the measures of the angles of a quadrilateral is 360°. | 7.1 |
| Rectangle Corollary | Each angle of a rectangle is a right angle. | 7.1 |
| Parallelogram Sides Property | The opposite sides of a parallelogram are equal. | 7.2 |
| Parallelogram Angles Property | The opposite angles of a parallelogram are equal, and its consecutive angles are supplementary. | 7.2 |
| Parallelogram Diagonals Property | The diagonals of a parallelogram bisect each other. | 7.2 |
| Opposite Sides Test | A quadrilateral is a parallelogram if both pairs of opposite sides are equal. | 7.3 |
| Parallel-and-Equal Test | A quadrilateral is a parallelogram if two opposite sides are both parallel and equal. | 7.3 |
| Opposite Angles Test | A quadrilateral is a parallelogram if both pairs of opposite angles are equal. | 7.3 |
| Diagonals Test | A quadrilateral is a parallelogram if its diagonals bisect each other. | 7.3 |
| Rectangle Theorem | All rectangles are parallelograms. | 7.4 |
| Rectangle Diagonals Theorem | The diagonals of a rectangle are equal. | 7.4 |
| Rhombus Theorem | All rhombuses are parallelograms. | 7.4 |
| Rhombus Diagonals Theorem | The diagonals of a rhombus are perpendicular. | 7.4 |
| Isosceles Trapezoid Angles Theorem | The base angles of an isosceles trapezoid are equal. | 7.5 |
| Isosceles Trapezoid Diagonals Theorem | The diagonals of an isosceles trapezoid are equal. | 7.5 |
| The Midsegment Theorem | A midsegment of a triangle is parallel to the third side and half as long. | 7.6 (the source's own name) |

"Property" = what a parallelogram has; "Test" = what proves a quadrilateral is one (the same split Chapter 6 makes between its Properties and Tests).

- Earlier results keep the names the earlier chapters give them, and are recalled by their idea, never by a lesson number: the Ruler Postulate, the Midpoint Theorem (each half is half the whole), the Betweenness of Rays Theorem, the Supplement Theorem (supplements of equal angles are equal), the Vertical Angle Theorem; from Chapter 4 the **S.A.S. Postulate**, the **A.S.A. Postulate**, the **S.S.S. Congruence Theorem** ("S.A.S.", "A.S.A.", "S.S.S." in captions), "Corresponding parts of congruent triangles are equal", the Isosceles Triangle Theorem, the Equidistant Points Theorem; from Chapter 6 the Alternate Interior Angles Property and Test, the Corresponding Angles Property, the Same-Side Interior Angles Property and Test, the Parallel Postulate and the Triangle Angle Sum Theorem (D4).

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF`; muted `#888888` (idle arcs, "?" marks, extension lines, construction, the portrait's gray squares are their own neutral grays); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗.

Chapter convention for quadrilateral ABCD (A bottom left, then counterclockwise), used whenever a lesson has the quantity:

| Color | Main role in every lesson | Mark |
| --- | --- | --- |
| gold `#F0AC5F` | the first pair of opposite sides, AB and DC (a trapezoid's bases) | 1 arrowhead / 1 tick |
| pink `#EE8FC6` | the second pair, AD and BC (a trapezoid's legs) | 2 arrowheads / 2 ticks |
| teal `#5CD0B3` | the first pair of equal angles (∠A and ∠C in a parallelogram; ∠A and ∠B, the base angles at AB, in an isosceles trapezoid); first pair of equal alternate angles in a proof | 1 arc |
| lavender `#C08CE8` | the second pair of equal angles (∠B and ∠D; ∠D and ∠C at DC) | 2 arcs |
| periwinkle `#8C93F5` (captions say "violet") | diagonal AC and its halves | 1 tick on its halves |

The other diagonal, BD, and its halves are white with 2 ticks. Each lesson's table below says what else holds which color. A quantity keeps its color for the whole lesson; a color may carry another quantity only in a scene where its main role is absent (the 05-1 rule), and the tables list every such case.

### 2.4 Judging (as the pilot and Chapters 1–6)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Sorters (`W.sorter`) report "n of N match" and color nothing red.
- Readouts (`CH7.readout`) show in both modes; they are measurements, never verdicts (no green, no red).

### 2.5 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered). All drafts below were counted. The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; sorter cards at most 70, tags at most 22; `CH7.card` statements at most 120.
- Directions name the object and the action and describe a control by its look ("Tap one of the four white sides of ABCD", "Drag the white dots at B and D", "Tap a name in the boxes below"); a direction that commits a guess ends with "then the › arrow" where the caption has room.

### 2.6 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `W.sorter`, `W.proof`, `CH7.readout`, `CH7.card`) return insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`), as 03-4 does.
- Two figures side by side (the two pane outlines, the two floor plans, the octopus cards) stack top-to-bottom on a stage narrower than 700 px. The five special quadrilaterals sit in one row when wide and in rows of 3 and 2 when narrow.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Proof steps are shown one per beat on the figure. The only proof table is 7.1 `proof` (`W.proof`, 6 rows): beside the figure when wide; on a narrow stage the figure fades and the table takes the stage, as 03-4 `supp-proof`.
- Takeaway lists are measured with `W.measure` and stacked, as 03-4 `takeaway`.

### 2.7 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing. The painting, the octopus experiment, the photographs of the room, the block portrait, the puzzle and the mirror diagram are redrawn from what the text says, never traced. The only filled art is the block portrait in 7.4 (neutral gray squares of our own design) and the black strip behind the open pane in 7.1.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments. The source's named characters (students named after kinds of angle, a student having a nightmare) are not used; their problems, where used, are asked plainly or by "a friend".
- No proofs beyond what the source lesson does (D14).
- US spelling everywhere a person reads (color, gray, center, labeled).

### 2.8 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, and what it leaves out.
- **Arc**: hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors** and **World** (coordinates the builder cannot derive; world units, y up).
- **Beats**: number, id, kind (scene, reveal, guess, explore) and marker (HOOK, CONFESSION, YOUR TURN, HOOK RESOLVED, TAKEAWAY, TEASER, HELD GUESS). *Screen*, *Learn*, *Teach*; guess beats add *Do* (widget, ids, what the learner taps or drags), *Judge*, *Check* (right and wrong walkthrough actions) and *After*; explore beats add *Do* and *Done*.
- **Interactions** table for `check.config.mjs`, then the **Teacher's guide** (big idea and time, concepts and how covered, examples, where students go wrong, background for the teacher).
- Checker selectors: `W.options` `[data-opt="<id>"]`; `CH7.pick` `[data-pick="<id>"]`; sorter `[data-card="<id>"]` → `[data-bin="<id>"]` with `h.dragSel`; family regions `[data-region-anchor="<id>"]`; explores `h.drag(from, to)` in world coordinates from a handle's start position.

---

## 3. The lessons

### 3.1 `07-1-quadrilaterals` — "Quadrilaterals"

**From the source (our words).**
- Opening scene: a painting by René Magritte of a partly open window. Through the glass we seem to see a cloudy sky, but the pane swung open on the right shows only darkness behind the window; the sky may be a picture on the glass or a reflection, yet the top of the open pane seems to rule out both, so the painting shows an unreal window in an unreal world. The frames of the panes are models of quadrilaterals.
- A quadrilateral is a polygon with four sides. In ABCD: vertices A, B, C, D; sides AB, BC, CD, DA; angles ∠A, ∠B, ∠C, ∠D. Sides that meet are *consecutive*; sides that don't are *opposite*; the same words apply to vertices and angles (∠A and ∠D consecutive; A and C opposite vertices).
- Five special names: parallelogram (both pairs of opposite sides parallel), rhombus (all sides equal: equilateral), rectangle (all angles equal: equiangular), square (both), trapezoid (exactly one pair of parallel sides).
- Quadrilaterals may be convex or concave; every specially named one is convex, so quadrilaterals are taken to be convex unless said otherwise.
- Theorem: the angles of a quadrilateral add up to 360°, proved by drawing diagonal AC (two triangles of 180°; addition; the Betweenness of Rays Theorem; substitution). Corollary: each angle of a rectangle is a right angle (four equal angles sharing 360°).
- Problems used: identifying a figure from its marks (one figure, rebuilt from the problem's own description: arrowheads on one pair, ticks on the other); quadrilateral BOLT with four equal angles (what kind is it, what are its angles).
- Not used: the marked figures whose drawings are lost, the find-the-angle figures (only fragments such as 102° survive), the drawing-and-comparing table (it previews the next lessons; in the guide), LOCK, BAND and the proofs (guide follow-ups), the grid-diagonal puzzle (guide).

**Arc.** Hook: the window; the two pane outlines are set aside to be named (`two-outlines`) and named at the end (`pane-guess`, `resolve`: the closed pane is a rectangle, the open one is painted as a trapezoid). Confession (`confess`): the proof's claim that a diagonal cuts the quadrilateral into two triangles fails for a dented one; this is where concave and convex come in and why quadrilaterals are convex from then on. Your turn: BOLT has four equal angles; tempting wrong answer "square" (`your-turn-why`: equal angles say nothing about the sides). Takeaway: the words, the five names, 360°, the Rectangle Corollary, the convex convention. Teaser: the octopus and its three shapes.

**Colors.**

| Color | Quantity in 7.1 |
| --- | --- |
| gold | the first parallel pair (bottom and top of the parallelogram and of each trapezoid; the open pane's upright edges in `pane-guess`); in the angle-sum scenes, ∠A and the triangle ABC tint (D24) |
| pink | the second parallel pair (the parallelogram's slanted sides); equal legs (2 ticks) of the marked trapezoid; in the angle-sum scenes, ∠B and the triangle ACD tint |
| teal | equal sides of the rhombus and square (1 tick each); in the angle-sum scenes, ∠C |
| lavender | equal angles of the rectangle, square and BOLT (1 arc each); in the angle-sum scenes, ∠D |
| violet `#8C93F5` | diagonal AC |

White: every outline, consecutive/opposite highlights (a side brightens to 3.5 px while the others dim to gray), right-angle squares, the triangle in `triangle-sum` (its three arcs gold, pink, teal), ∠1–∠4 labels.

**Line art (figures.js).** The window (outer frame, a center bar, two pane frames, the open pane as painted, a black strip, cloud outlines of 4–6 arcs each), the five special quadrilaterals, three mark samples, the triangle, the dented quadrilateral.

**World.**
- Window `[-7, -5, 7, 5]`: outer frame (−5.4, −4.2)–(5.4, 4.2); left pane frame (−5, −3.8)–(−0.2, 3.8); right pane closed (0.2, −3.8)–(5, 3.8). Open pane as painted (hinged at its right edge, its free edge swung toward us): (2.2, −4.3), (5, −3.8), (5, 3.8), (2.2, 4.3) — upright edges parallel, top and bottom sloping toward each other at the hinge. Black strip: (0.2, −3.8)–(2.2, 3.8). Clouds on the left pane centered at (−3.6, 2.0), (−1.6, −0.8), (−3.2, −2.6); one on the open pane at (3.6, 1.4), squeezed with the pane.
- Two outlines: the closed pane moved to (−5.8, −3.8)–(−1.0, 3.8); the open outline moved right by 0.6. Narrow: stacked, closed above.
- ABCD `[-5, -3.6, 5, 3.6]`: A (−3.6, −2.2), B (3.4, −2.6), C (2.2, 2.6), D (−1.8, 1.8) (counterclockwise, convex). Angles 69.0°, 73.7°, 91.7°, 125.5° (readout 69°, 74°, 92°, 125° by largest remainder, D20). With diagonal AC: ∡1 = ∡BAC = 42.9°, ∡2 = ∡CAD = 26.2°, ∡3 = ∡ACB = 63.4°, ∡4 = ∡ACD = 28.3°.
- Mark samples `[-6, -1.6, 6, 1.6]`: two parallel segments at x −5…−3 (y ±0.8) with one arrowhead each; two segments at x −1…1 with one tick each; a right-angle corner at (3, −1) with legs to (5.2, −1) and (3, 1.2).
- Special quadrilaterals, relative to their cell centers (wide: centers x = −10, −5, 0, 5, 10, y = 0, box `[-12.5, -1.8, 12.5, 1.8]`; narrow: x = −5, 0, 5 at y = 2.2 and x = −2.5, 2.5 at y = −2.2, box `[-7.5, -3.6, 7.5, 3.6]`), in order of appearance: parallelogram (−1.7, −1), (0.9, −1), (1.7, 1), (−0.9, 1); trapezoid (−1.7, −1), (1.7, −1), (0.9, 1), (−0.7, 1); rhombus (−1.73, 0), (0, −1), (1.73, 0), (0, 1); rectangle (−1.6, −0.95), (1.6, −0.95), (1.6, 0.95), (−1.6, 0.95); square (−1, −1), (1, −1), (1, 1), (−1, 1).
- Marked trapezoid (`name-it`), center of stage: (−2.6, −1.4), (2.6, −1.4), (1.4, 1.4), (−1.4, 1.4).
- Triangle `[-3.4, -2.2, 3.4, 2.8]`: (−2.8, −1.6), (2.8, −1.6), (0.6, 2.2).
- Dented ABCD `[-4.5, -3.2, 4.5, 3.6]`: A (−3.5, −2.5), B (0, −0.6) (the dent), C (3.5, −2.5), D (0, 3); diagonal AC runs along y = −2.5, outside the figure.
- Rectangle `[-3.8, -2.6, 3.8, 2.6]`: (−3, −1.8), (3, −1.8), (3, 1.8), (−3, 1.8).
- BOLT `[-4.6, -2.2, 6.2, 2.2]`: B (−3.6, −1.2), O (3.6, −1.2), L (3.6, 1.2), T (−3.6, 1.2).

**Beats.**

**2. `window`** · scene · HOOK
- Screen: the outer frame and the center bar draw on, then the two pane frames (LaggedStart); gray cloud outlines write on across both panes; then the right pane swings partly open (1.6 s): its free edge slides right to x = 2.2 and grows taller, top and bottom tilting, and the strip it uncovers fills black, with no clouds in it.
- Learn: "René Magritte painted this window. Through the glass we seem to see a cloudy sky, but the pane swung open shows only darkness behind it."
- Teach: "A window painted by René Magritte."

**3. `unreal`** · reveal
- Screen: the clouds on the left pane pulse once; the black strip pulses; a gray "?" writes in the strip.
- Learn: "So is the sky a picture on the glass, or a reflection? The painting won't let us decide: it shows a window from an unreal world."
- Teach: "Sky on the glass, darkness behind."

**4. `frames`** · reveal
- Screen: clouds and the strip dim to 20%; the two pane frames stay white; each frame's four sides flash in turn (ShowPassingFlash), the closed pane first.
- Learn: "Now look only at the frames of the two panes. Each frame is made of four straight sides, joined end to end."
- Teach: "Each pane's frame: four straight sides."

**5. `two-outlines`** · reveal
- Screen: the two pane outlines lift out of the window and slide apart (closed at left, open at right; stacked when narrow); the window fades.
- Learn: "The closed pane and the open one were painted with different outlines. By the end of this lesson, each will have an exact name."
- Teach: "Two outlines we will name by the end."

**6. `quadrilateral`** · reveal
- Screen: the outlines fade; four white dots appear one at a time; sides join them in order (Create, staggered), closing the loop.
- Learn: "As in the lesson on polygons, a polygon with four sides is a *quadrilateral*: "quadri-" means four, and "lateral" means sides."
- Teach: "A quadrilateral: a polygon with four sides."

**7. `abcd`** · reveal
- Screen: names A, B, C, D write on beside the dots (counterclockwise from the bottom left); a small white dot travels A → B → C → D → A along the sides.
- Learn: "Name it by its vertices in order around it: quadrilateral ABCD. Its four *vertices*, its corner points, are A, B, C and D."
- Teach: "Quadrilateral ABCD: vertices A, B, C, D."

**8. `sides-angles`** · reveal
- Screen: each side brightens to 3.5 px in turn while its name (AB, BC, CD, DA) writes beside it, then the side names fade; four gray arcs grow at the corners with labels ∠A … ∠D.
- Learn: "Its four sides are AB, BC, CD and DA. At each vertex two sides meet and make an angle, so it has four angles: ∠A, ∠B, ∠C and ∠D."
- Teach: "Four sides and four angles."

**9. `consecutive`** · reveal
- Screen: AB and BC brighten, the other two sides dim to gray; vertex B pulses.
- Learn: "Sides AB and BC share the vertex B. Two sides that meet like this are called *consecutive*: they come one right after the other."
- Teach: "Consecutive sides meet at a vertex."

**10. `opposite`** · reveal
- Screen: AB and DC brighten, BC and DA dim; a gray dashed double arrow spans the gap between AB and DC.
- Learn: "Sides AB and DC never touch: they sit across the figure from each other. Two sides that don't meet are called *opposite*."
- Teach: "Opposite sides don't meet."

**11. `opp-side`** · guess
- Screen: all four sides white again; BC flashes once.
- Learn: "Which side of ABCD is opposite side BC? Tap one of the four white sides of the quadrilateral, then the › arrow."
- Teach: "Tap the side opposite BC."
- Do: `CH7.pick` on `poly.items({ sides: ['AB', 'BC', 'CD', 'DA'] })`, need 1. Judge: right `DA`.
- Check: right `clickSel('[data-pick="DA"]')`; wrong `clickSel('[data-pick="AB"]')`.
- After: a blue copy draws over DA; ✓ beside a right pick.
  - right: "Yes: DA. It never touches BC. The other two sides each share a vertex with BC, so they are consecutive to it."
  - AB: "AB meets BC at B, so the two are consecutive. The side that never touches BC is DA, across the figure."
  - CD: "CD meets BC at C, so the two are consecutive. The side that never touches BC is DA, across the figure."
  - BC: "That's BC itself. The side across from it, the one it never touches, is DA."
  - Teach after: "DA is opposite BC."

**12. `same-words`** · reveal
- Screen: white rings on A and B, then on A and C; then arcs ∠A and ∠B brighten together, then ∠A and ∠C.
- Learn: "The same words name vertices and angles. A and B, at the ends of one side, are consecutive; A and C, across the figure, are opposite."
- Teach: "The same words for vertices and angles."

**13. `opp-angle`** · guess
- Screen: the arc at B flashes; the four gray arcs become tappable.
- Learn: "Which angle of ABCD is opposite ∠B? Tap one of the four gray angle marks at the corners, then the › arrow."
- Teach: "Tap the angle opposite ∠B."
- Do: `CH7.pick` on `poly.items({ angles: ['A', 'B', 'C', 'D'] })`, need 1. Judge: right `D`.
- Check: right `clickSel('[data-pick="D"]')`; wrong `clickSel('[data-pick="C"]')`.
- After: the arc at D turns blue; ✓ beside a right pick.
  - right: "Yes: ∠D, across the figure. ∠A and ∠C each sit at the other end of a side from ∠B, so they are consecutive to it."
  - C: "∠C sits at the other end of side BC from ∠B, so it is consecutive. Across the figure from ∠B is ∠D."
  - A: "∠A sits at the other end of side AB from ∠B, so it is consecutive. Across the figure from ∠B is ∠D."
  - B: "That's ∠B itself. The angle across the figure from it is ∠D."
  - Teach after: "∠D is opposite ∠B."

**14. `marks`** · reveal
- Screen: ABCD fades; the three mark samples write on left to right.
- Learn: "Three marks we'll use, as before: matching arrowheads mean parallel, matching ticks mean equal lengths, a small square means a right angle."
- Teach: "Arrowheads: parallel. Ticks: equal. Square: 90°."

**15. `parallelogram`** · reveal
- Screen: the samples fade; the parallelogram draws in its cell; gold single arrowheads on its bottom and top, then pink double arrowheads on its slanted sides; its name writes under it.
- Learn: "Some quadrilaterals get special names. Both pairs of opposite sides parallel: a *parallelogram*, a figure made of parallel lines."
- Teach: "Parallelogram: both pairs of opposite sides ∥."

**16. `trapezoid`** · reveal
- Screen: the trapezoid draws in the next cell, gold arrowheads on its bottom and top only; its slanted sides extend as gray dashed lines that meet above it; name under it.
- Learn: "Exactly one pair of opposite sides parallel: a *trapezoid*. "Exactly" rules out the parallelogram, which has two parallel pairs."
- Teach: "Trapezoid: exactly one pair ∥."

**17. `rhombus`** · reveal
- Screen: the rhombus draws in the next cell; four teal ticks appear one side at a time; name under it.
- Learn: "All four sides equal: a *rhombus*. We also call it *equilateral*, "equal-sided," the same word we use for triangles."
- Teach: "Rhombus: all four sides equal."

**18. `rectangle`** · reveal
- Screen: the rectangle draws in the next cell; a lavender arc grows at each corner (no right-angle squares); name under it.
- Learn: "All four angles equal, shown by matching arcs: a *rectangle*. We also call it *equiangular*, "equal-angled.""
- Teach: "Rectangle: all four angles equal."

**19. `square`** · reveal
- Screen: the square draws in the last cell with teal ticks on its sides and lavender arcs at its corners; name under it.
- Learn: "All sides equal and all angles equal, both at once: a *square*. Each name says exactly what a shape must have, nothing more."
- Teach: "Square: equilateral and equiangular."

**20. `name-it`** · guess
- Screen: the five shapes shrink into a strip along the top, names in gray under them; the marked trapezoid draws in the middle: gold arrowheads on its bottom and top, pink double ticks on its slanted sides. Option boxes.
- Learn: "This one has arrowheads on one pair of sides and ticks on the other pair. Which name fits it? Tap a name in the boxes below."
- Teach: "Tap Parallelogram, Trapezoid or Rhombus below."
- Do: `W.options` ids `para` ("Parallelogram"), `trap` ("Trapezoid"), `rhom` ("Rhombus"). Judge: right `trap`.
- Check: right `clickSel('[data-opt="trap"]')`; wrong `clickSel('[data-opt="para"]')`.
- After: blue frame on Trapezoid; the slanted sides extend as gray dashed lines until they meet above the figure.
  - right: "Yes. Only the top and bottom are marked parallel. The ticks say the other two sides are equal, not parallel: they lean together."
  - para: "The ticks say the slanted sides are equal, not parallel. Extend them and they meet. Only one pair is parallel: a trapezoid."
  - rhom: "A rhombus needs all four sides equal; here only the two slanted sides are marked equal. One parallel pair: a trapezoid."
  - Teach after: "Ticks mean equal, not parallel."

**21. `triangle-sum`** · reveal
- Screen: the strip and the figure fade; the triangle draws on with three arcs (gold, pink, teal); copies of the three angles slide to one point on a gray line and fill a straight angle.
- Learn: "Now the angles. Recall the Triangle Angle Sum Theorem: in every triangle, the three angles add up to 180°, a straight angle."
- Teach: "A triangle's angles add up to 180°."

**22. `sum-guess`** · guess
- Screen: the triangle fades; ABCD draws on with gray arcs at its corners and a gray "?" in the middle. Option boxes.
- Learn: "What do the four angles of a quadrilateral add up to? Tap 180°, 270°, 360° or It depends on the shape in the boxes below."
- Teach: "Tap 180°, 270°, 360° or It depends below."
- Do: `W.options` ids `d180`, `d270`, `d360`, `dep` ("It depends on the shape"). Judge: right `d360`.
- Check: right `clickSel('[data-opt="d360"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After: the arcs take their colors (∠A gold, ∠B pink, ∠C teal, ∠D lavender); `CH7.readout` writes ∡A = 69°, ∡B = 74°, ∡C = 92°, ∡D = 125° and the sum 360°; blue frame on 360°.
  - right: "Yes, 360°. Here the four angles measure about 69°, 74°, 92° and 125°, and together they make 360°."
  - d180: "180° is a triangle's total. A quadrilateral has a fourth corner: here its four angles add up to 360°."
  - d270: "Add up the four readings: they make 360°, not 270°. Next, see whether other shapes do the same."
  - dep: "A fair guess: each angle does change with the shape. The total may not. Here it's 360°; next, reshape it and watch."
  - Teach after: "Here the angles add up to 360°."

**23. `sum-explore`** · explore
- Screen: options go; white handles appear at A, B, C and D; arcs and readout follow live; the readout's last row counts "corners moved: 0 of 2".
- Learn: "Drag the white dots at the corners to reshape ABCD. Each angle changes, but keep an eye on the total in the readout."
- Teach: "Drag the white corner dots."
- Do: `CH7.shape` mode `free`, handles A, B, C, D, bounds `[-4.8, -3.4, 4.8, 3.4]`, minSide 1.2, minAngle 20 (convex kept); `CH7.readout` rows ∡A, ∡B, ∡C, ∡D (whole degrees, their colors) and a sum row. Done: `moved() >= 2`.
- After (done): "Every shape you made gave 360°. Next: why it has to be 360°, for every quadrilateral." Teach after: "Always 360°."

**24. `diagonal`** · reveal
- Screen: handles and readout fade; ABCD slides back to its start shape (`shape.reset()`); diagonal AC draws on in violet.
- Learn: "Why always 360°? Draw *diagonal* AC, the segment joining the opposite vertices A and C. It cuts ABCD into two triangles."
- Teach: "Diagonal AC: two triangles."

**25. `two-triangles`** · reveal
- Screen: △ABC tints gold (0.15), △ACD tints pink; the arc at A splits into ∠1 (in △ABC) and ∠2 (in △ACD), the arc at C into ∠3 and ∠4; labels 1–4 write; "∡1 + ∡B + ∡3 = 180°" writes in gold and "∡2 + ∡D + ∡4 = 180°" in pink.
- Learn: "Each triangle's angles add up to 180°: ∡1 + ∡B + ∡3 = 180° and ∡2 + ∡D + ∡4 = 180°. Together, the six angles make 360°."
- Teach: "Two triangles: 180° + 180° = 360°."

**26. `pieces`** · reveal
- Screen: ∠1 and ∠2 flash together and merge into one arc at A; ∠3 and ∠4 merge at C; the two equations collapse into "∡A + ∡B + ∡C + ∡D = 360°".
- Learn: "And the six angles fill exactly the four corners: ∡1 + ∡2 = ∡A and ∡3 + ∡4 = ∡C, by the Betweenness of Rays Theorem."
- Teach: "∡1 + ∡2 = ∡A, ∡3 + ∡4 = ∡C."

**27. `proof`** · reveal
- Screen: `W.proof` writes six rows (wide: beside the figure; narrow: the figure fades): 1 "ABCD is a quadrilateral." / Given. 2 "Draw $\overline{AC}$." / Two points determine a line. 3 "∡1 + ∡B + ∡3 = 180°, ∡2 + ∡D + ∡4 = 180°" / Triangle Angle Sum Theorem. 4 "∡1 + ∡B + ∡3 + ∡2 + ∡D + ∡4 = 360°" / Addition property. 5 "∡1 + ∡2 = ∡A, ∡3 + ∡4 = ∡C" / Betweenness of Rays Theorem. 6 "∡A + ∡B + ∡C + ∡D = 360°" / Substitution. Then a `CH7.card` with the theorem.
- Learn: "Written step by step, each with its reason, that's a proof. It's the *Quadrilateral Angle Sum Theorem*: a quadrilateral's angles add up to 360°."
- Teach: "Quadrilateral Angle Sum Theorem: 360°."

**28. `confess`** · reveal · CONFESSION
- Screen: table, card and figure fade; the dented ABCD draws on; diagonal AC draws violet and dashed, running below B, outside the figure; a gray bracket marks the stretch outside.
- Learn: "I have to confess: "a diagonal cuts it into two triangles" isn't always true. In this dented ABCD, diagonal AC runs outside the figure."
- Teach: "Here diagonal AC runs outside."

**29. `convex`** · reveal
- Screen: the dented ABCD shrinks to the left and the earlier ABCD appears at the right; on each, the sides extend into long gray dashed lines (the test from the lesson on polygons); on the dented one two lines cut through the figure and flash.
- Learn: "As with polygons, a quadrilateral with a dent is *concave*; one with no dent is *convex*. The dented one fails the side-line test."
- Teach: "Concave (dented) or convex."

**30. `assume-convex`** · reveal
- Screen: the dashed lines fade; the five special shapes return in a row under the convex ABCD, each framed in white; the dented one dims to gray; both diagonals of the convex ABCD draw inside it.
- Learn: "Every quadrilateral with a special name is convex, and in a convex one both diagonals run inside. So from now on, quadrilaterals are convex."
- Teach: "From now on: convex, unless we say so."

**31. `rect-guess`** · guess
- Screen: everything fades; the rectangle draws with four lavender arcs; a `CH7.card` "Quadrilateral Angle Sum Theorem" stays small at the top. Option boxes.
- Learn: "A rectangle's four angles are all equal. Using the angle sum, 360°, how big is each one? Tap a size in the boxes below."
- Teach: "Tap 45°, 90°, 120° or It depends below."
- Do: `W.options` ids `d45`, `d90`, `d120`, `dep` ("It depends on the rectangle"). Judge: right `d90`.
- Check: right `clickSel('[data-opt="d90"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After: "360° ÷ 4 = 90°" writes; the four arcs turn into white right-angle squares; blue frame on 90°.
  - right: "Yes. Four equal angles share 360°, so each is 360° ÷ 4 = 90°: a right angle."
  - dep: "Rectangles come long or short, but their four angles are equal and add up to 360°. So each is 360° ÷ 4 = 90°, in every rectangle."
  - d45: "Four angles of 45° make only 180°. The four equal angles share 360°, so each is 360° ÷ 4 = 90°."
  - d120: "Four angles of 120° make 480°, too much. The four equal angles share 360°, so each is 360° ÷ 4 = 90°."
  - Teach after: "Each angle: 360° ÷ 4 = 90°."

**32. `corollary`** · reveal
- Screen: a `CH7.card` "Rectangle Corollary: Each angle of a rectangle is a right angle." writes under the rectangle.
- Learn: "A result that follows quickly from a theorem is a *corollary*. The Rectangle Corollary: each angle of a rectangle is a right angle."
- Teach: "Rectangle Corollary: four right angles."

**33. `your-turn`** · guess · YOUR TURN
- Screen: the rectangle fades; BOLT draws on, long and thin, with four lavender arcs; "∡B = ∡O = ∡L = ∡T" writes above. Option boxes.
- Learn: "Your turn. In quadrilateral BOLT, all four angles are equal. Which name must BOLT have? Tap a name in the boxes below."
- Teach: "Tap Rectangle, Square or Rhombus below."
- Do: `W.options` ids `rect`, `square`, `rhom`, `markWrong: true`. Judge: right `rect`.
- Check: right `clickSel('[data-opt="rect"]')`; wrong `clickSel('[data-opt="square"]')`.
- After: blue frame on Rectangle; the arcs turn into right-angle squares.
  - right: "Yes: equal angles make BOLT a rectangle, by definition. And by the Rectangle Corollary, each of its angles is 90°."
  - square: "Tempting, but no. A square also needs four equal sides, and nothing tells us BOLT's sides are equal. Next: why that matters."
  - rhom: "A rhombus is about sides: all four equal. What we know about BOLT is about angles: all four equal. That makes it a rectangle."
  - Teach after: "BOLT is a rectangle: four 90° angles."

**34. `your-turn-why`** · reveal
- Screen: O and L slide right to x = 5.2 (BOLT stretches), then left to x = −1.2 (BOLT becomes a square, 2.4 by 2.4, teal ticks flashing on), then back to x = 3.6; the right-angle squares never change.
- Learn: "Equal angles say nothing about the sides. BOLT can stretch long and thin, keeping four right angles. A square is one special rectangle."
- Teach: "Equal angles don't make equal sides."

**35. `pane-guess`** · guess
- Screen: BOLT fades; the two pane outlines return as in `two-outlines`; the open pane's outline glows. Option boxes.
- Learn: "Back to the window. In the painting, which name fits the outline of the open pane? Tap a name in the boxes below."
- Teach: "Tap Parallelogram, Rectangle or Trapezoid below."
- Do: `W.options` ids `para`, `rect`, `trap`. Judge: right `trap`.
- Check: right `clickSel('[data-opt="trap"]')`; wrong `clickSel('[data-opt="rect"]')`.
- After: gold arrowheads on the open outline's upright edges; its top and bottom extend as gray dashed lines that meet far to the right; blue frame on Trapezoid.
  - right: "Yes. Its left and right edges stand upright, so they're parallel, but its top and bottom slope together. One pair: a trapezoid."
  - rect: "The real pane is a rectangle, but swung open it's painted slanting: only its left and right edges stay parallel. That's a trapezoid."
  - para: "Its top and bottom edges slope toward each other: extend them and they meet. Only one pair is parallel, so it's a trapezoid."
  - Teach after: "The open pane: a trapezoid."

**36. `resolve`** · scene · HOOK RESOLVED
- Screen: four white right-angle squares appear on the closed pane's outline; the window reassembles around both outlines; the clouds and the black strip return.
- Learn: "The closed pane is a rectangle, with four right angles. The open one is the same rectangle, painted as a trapezoid because it has swung on its hinges."
- Teach: "A rectangle, and the same one turned."

**37. `takeaway`** · reveal · TAKEAWAY
- Screen: the window fades; a numbered list writes on: 1 "A quadrilateral has four sides; consecutive sides meet, opposite sides don't." 2 "Parallelogram: both pairs of opposite sides parallel. Trapezoid: exactly one pair." 3 "Rhombus: all sides equal. Rectangle: all angles equal. Square: both." 4 "The angles of a quadrilateral add up to 360°." 5 "So each angle of a rectangle is 90°." 6 "Quadrilaterals are convex unless we say otherwise."
- Learn: "What to keep: the words for the parts, the five special names and what each demands, and the 360° total with its rectangle corollary."
- Teach: "What to keep from this lesson."

**38. `teaser`** · TEASER
- Screen: an octopus outline draws on; three small gray shapes (a lying parallelogram, the same one standing, an arrow-shaped hexagon) drift in front of it.
- Learn: "Next: an octopus is shown three shapes. Two of them look alike to it and one looks different. Which one, and why is that a surprise?"
- Teach: "Next: Parallelograms."

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `opp-side` | `clickSel('[data-pick="DA"]')` | `clickSel('[data-pick="AB"]')` |
| `opp-angle` | `clickSel('[data-pick="D"]')` | `clickSel('[data-pick="C"]')` |
| `name-it` | `clickSel('[data-opt="trap"]')` | `clickSel('[data-opt="para"]')` |
| `sum-guess` | `clickSel('[data-opt="d360"]')` | `clickSel('[data-opt="dep"]')` |
| `sum-explore` | `h.drag([-3.6, -2.2], [-4.2, -1.0])`, then `h.drag([2.2, 2.6], [3.0, 3.0])`; assert the readout's sum reads 360° | (falls back to right) |
| `rect-guess` | `clickSel('[data-opt="d90"]')` | `clickSel('[data-opt="dep"]')` |
| `your-turn` | `clickSel('[data-opt="rect"]')` | `clickSel('[data-opt="square"]')` |
| `pane-guess` | `clickSel('[data-opt="trap"]')` | `clickSel('[data-opt="rect"]')` |

**Teacher's guide.**
- Big idea: a quadrilateral's special names each demand exactly one thing (parallel pairs, equal sides, equal angles), and whatever its shape, a quadrilateral's four angles add up to 360°, because a diagonal splits it into two triangles. Time: about 16 minutes in teaching mode.
- Concepts and how covered: *quadrilateral, its vertices, sides, angles, and naming in order* (`quadrilateral`, `abcd`, `sides-angles`); *consecutive and opposite* (`consecutive`, `opposite`, `opp-side`, `same-words`, `opp-angle`); *the five special names* (`marks` to `square`, `name-it`); *the angle sum* (`triangle-sum`, `sum-guess`, `sum-explore`, `diagonal`, `two-triangles`, `pieces`, `proof`); *convex and concave, and the convention* (`confess`, `convex`, `assume-convex`); *the Rectangle Corollary* (`rect-guess`, `corollary`, `your-turn`, `your-turn-why`); *reading a figure by its parallel sides* (`pane-guess`, `resolve`).
- Examples: the window and its two panes; ABCD (69°, 74°, 92°, 125°); the five special quadrilaterals; the trapezoid marked with arrowheads and ticks; the dented ABCD; the rectangle; BOLT.
- Where students go wrong: calling two sides that share a vertex "opposite"; naming a quadrilateral out of order (ABDC is a different loop); reading ticks as "parallel"; letting "trapezoid" include parallelograms (here it means exactly one pair); thinking the angle sum depends on the shape, or giving 180° by analogy with triangles; drawing the outside diagonal of a concave quadrilateral; thinking equal angles make a square, or that a square is not a rectangle; treating right angles as part of the definition of a rectangle (here they are a corollary).
- Background for the teacher: the painting is René Magritte's partly open window with sky on the glass and darkness behind (usually identified as *The Telescope*, 1963, in a Houston collection); the drawing here is new line art, and the open pane is drawn hinged at its outer edge and swung toward us, which is why its outline comes out as a trapezoid with upright parallel sides. Some books define a trapezoid as having *at least* one pair of parallel sides, which makes every parallelogram a trapezoid; this course keeps "exactly one", so the families stay apart (see the fifth lesson's family diagram). The angle sum is also 360° for a concave quadrilateral (use the diagonal that runs inside); in general an n-sided polygon splits into n − 2 triangles (the lesson on polygons), so its angles add up to (n − 2) · 180°. Follow-ups from the source's problems: quadrilateral LOCK whose diagonal LC makes two triangles with all six angles equal (both triangles are equiangular, hence equilateral, hence congruent, so LOCK is a rhombus); quadrilateral BAND with AN ⊥ ND and BD ⊥ ND (AN ∥ BD, so BAND is a trapezoid, and ∠A and ∠B are same-side interior angles, hence supplementary); concave NAIL with NA = AI and NL = LI (draw diagonal AL: S.S.S. gives ∡N = ∡I); drawing a square, a rectangle, a parallelogram and a trapezoid with both diagonals and listing which have equal, perpendicular or bisecting diagonals (a preview of the next three lessons); the grid puzzle: a diagonal of an m by n grid of unit squares crosses m + n − (their greatest common divisor) squares.

---

### 3.2 `07-2-parallelograms` — "Parallelograms"

**From the source (our words).**
- Opening scene: experiments show an octopus can tell some shapes apart but not others. Of three shapes, two look alike to an octopus and one looks different. Counting sides, you'd pick C; but A and C look alike to the octopus and B looks different, because of the way its eyes work. That is a surprise, since A and B are the most alike: both are parallelograms, while C is a concave hexagon. Parallelograms share more than parallel opposite sides; this lesson proves the rest, writing ▱ for "parallelogram".
- Theorems: opposite sides equal (diagonal DB; alternate interior angles; A.S.A.); opposite angles equal and consecutive angles supplementary (same-side interior angles; supplements of the same angle); the diagonals bisect each other (alternate interior angles, DC = AB, A.S.A.).
- Problems used: ▱SLED with SL = 2(x + 5), ED = 3(10 − x) (x = 4, SL = ED = 18); ▱STAG with diagonals SA and GT meeting at E, GE = x + 20, SA = 2(6 − x), ET = 2 − x (x = −9; GE = 11, GT = 22, SA = 30, SE = 15); ▱CART with ∡C = 3x°, ∡A = (x + 40)° (x = 35; ∡C = 105°, ∡A = 75°, ∡R = 105°, ∡T = 75°).
- Not used: the side LE of SLED (its expression is garbled in the copy); the congruence-of-parallelograms questions (guide); the proofs (guide); the animal tiling challenge (guide).

**Arc.** Hook: the octopus's odd one out (`octo-guess`, revealed at once), then the surprise that A and B are geometrically alike (`surprise`); resolved in `resolve`, where A and B show every property proved and C none. Confession (`confess`): dragging only checked the shapes we made, so it suggested the Parallelogram Sides Property without proving it. Your turn: ▱CART; tempting wrong answer x = 20 (setting consecutive angles equal; `your-turn-why`). Takeaway: the five properties. Teaser: the room where one person looks tiny and then huge.

**Colors.**

| Color | Quantity in 7.2 |
| --- | --- |
| gold | AB and DC (1 arrowhead, 1 tick); SL and ED in SLED |
| pink | AD and BC (2 arrowheads, 2 ticks) |
| teal | ∡1 = ∡2 (proofs); ∡A = ∡C in the angle beats; ∡C = ∡R in CART |
| lavender | ∡3 = ∡4 (sides proof), ∡5 = ∡6 (diagonals proof); ∡B = ∡D; ∡A = ∡T in CART |
| violet | diagonal AC and its halves AE, EC (1 tick); SA and its halves in STAG |

White: DB and its halves DE, EB (2 ticks); GT and its halves in STAG; the octopus and the three shapes (cards gray).

**World.**
- Octopus `[-7.5, -3.4, 7.5, 4.6]`: octopus at (0, 2.6) (head 1.6 wide, 1.2 tall, two eyes, eight curling arms down to y ≈ 1.1); three gray 3.6 × 2.8 cards centered at (−4.4, −1.4), (0, −1.4), (4.4, −1.4), letters A, B, C under them at y = −3.1. Shapes relative to their card centers: A (−1.4, −0.45), (0.7, −0.45), (1.4, 0.45), (−0.7, 0.45) (a parallelogram lying down); B = A turned a quarter turn counterclockwise: (0.45, −1.4), (0.45, 0.7), (−0.45, 1.4), (−0.45, −0.7); C a concave hexagon of A's width and height: (−1.4, −0.45), (0.9, −0.45), (1.4, 0), (0.9, 0.45), (−1.4, 0.45), (−0.9, 0). The cards stay in one row on phones (they fit at about 25 px per unit).
- ▱ABCD `[-4.6, -2.6, 4.6, 2.8]`: A (−3, −1.6), B (2, −1.6), C (3.4, 1.8), D (−1.6, 1.8); angles 67.6° and 112.4°; AB = DC = 5.0, AD = BC = 3.7; E = (0.2, 0.1); AC = 7.2, DB = 5.0. Explores: `CH7.shape` mode `parallelogram`, handles B and D, bounds `[-4.4, -2.6, 4.4, 2.8]`, minSide 1.5, minAngle 25.
- Angle numbers. Sides proof (diagonal DB): ∠1 = ∠CDB, ∠2 = ∠ABD, ∠3 = ∠ADB, ∠4 = ∠CBD. Diagonals proof: ∠1, ∠2 as before; ∠5 = ∠DCA, ∠6 = ∠BAC.
- ▱SLED `[-4, -2.4, 4, 2.4]`: S (−2.8, −1.3), L (2.2, −1.3), E (3.2, 1.3), D (−1.8, 1.3); labels 2(x + 5) under SL, 3(10 − x) over ED.
- ▱STAG `[-4, -2.4, 4.2, 2.4]`: S (−2.6, −1.2), T (2.4, −1.2), A (3.2, 1.2), G (−1.8, 1.2); E = (0.3, 0); labels x + 20 on GE, 2 − x on ET, 2(6 − x) beside SA.
- ▱CART `[-4, -2.4, 3.8, 2.4]`: C (−2, −1.3), A (2.6, −1.3), R (1.9, 1.31), T (−2.7, 1.31); ∡C = 105°, ∡A = 75°.

**Beats.**

**2. `octopus`** · scene · HOOK
- Screen: the octopus draws on (head, eyes, then the arms, LaggedStart); the three cards appear and their shapes draw on, letters A, B, C under them.
- Learn: "Scientists tested which shapes an octopus can tell apart. Some shapes it learns to treat alike, others as different. Here are three shapes."
- Teach: "An octopus and three shapes, A, B and C."

**3. `octo-guess`** · guess
- Learn: "To the octopus, two of these look alike and one looks different. Which one looks different to it? Tap A, B or C below."
- Teach: "Tap A, B or C below."
- Do: `W.options` ids `a`, `b`, `c` ("A", "B", "C"). Judge: right `b` (what the experiments found).
- Check: right `clickSel('[data-opt="b"]')`; wrong `clickSel('[data-opt="c"]')`.
- After: card B framed blue; cards A and C slide together under a gray bracket labeled "alike to the octopus".
  - right: "Yes, B. In the experiments the octopus treated A and C alike and B as the odd one out. Most people pick C."
  - c: "Most people pick C: it's the only one with six sides and a dent. But in the experiments the octopus treated A and C alike, B as different."
  - a: "In the experiments the octopus treated A and C alike, and B as the odd one out. Its eyes sort shapes differently from ours."
  - Teach after: "To the octopus, B is the odd one."

**4. `surprise`** · reveal
- Screen: cards go back; B turns a quarter turn clockwise and slides onto A, fitting exactly, then returns; C dims to gray.
- Learn: "That surprises a geometer: A and B are the most alike. Turn B a quarter turn and it fits on A. Both are parallelograms; C is a dented hexagon."
- Teach: "A and B: the same parallelogram, turned."

**5. `what-share`** · reveal
- Screen: A grows to the center; B and C and the octopus fade.
- Learn: "Every parallelogram has its opposite sides parallel: that's the definition. What else must every parallelogram have? Let's find out."
- Teach: "What else must every parallelogram have?"

**6. `abcd`** · reveal
- Screen: the shape morphs into ▱ABCD; names write; gold arrowheads on AB and DC, then pink double arrowheads on AD and BC.
- Learn: "Here is parallelogram ABCD. By definition, AB ∥ DC and AD ∥ BC, shown by the matching arrowheads. "∥" means "is parallel to.""
- Teach: "Parallelogram ABCD: AB ∥ DC, AD ∥ BC."

**7. `symbol`** · reveal
- Screen: "▱ABCD" writes above the figure; the small ▱ flashes.
- Learn: "To save writing, ▱ABCD means "parallelogram ABCD." The little symbol is itself a parallelogram."
- Teach: "▱ABCD means parallelogram ABCD."

**8. `sides-guess`** · guess
- Screen: AB and DC glow gold. Option boxes.
- Learn: "Opposite sides AB and DC are parallel. Are they also equal in length? Tap Always, Sometimes or Never in the boxes below."
- Teach: "Tap Always, Sometimes or Never below."
- Do: `W.options` ids `always`, `some`, `never`. Judge: right `always`.
- Check: right `clickSel('[data-opt="always"]')`; wrong `clickSel('[data-opt="some"]')`.
- After: blue frame on Always; gold single ticks on AB and DC, pink double ticks on AD and BC.
  - right: "Yes, always: AB = DC, and AD = BC too. Reshape the parallelogram next and watch the lengths."
  - some: "Always, in every parallelogram: AB = DC, and AD = BC too. Reshape it next and watch the lengths stay matched."
  - never: "They are equal, in every parallelogram: AB = DC, and AD = BC too. Reshape it next and watch the lengths stay matched."
  - Teach after: "Opposite sides: equal."

**9. `sides-drag`** · explore
- Screen: options go; white handles at B and D; `CH7.readout` rows AB, DC (gold), AD, BC (pink), one decimal, and "dots moved: 0 of 2".
- Learn: "Drag the white dots at B and D to reshape ▱ABCD; C follows so both pairs stay parallel. Watch the four lengths in the readout."
- Teach: "Drag the white dots at B and D."
- Do: `CH7.shape` mode `parallelogram`. Done: `moved() >= 2`.
- After (done): "However you shape it, AB = DC and AD = BC." Teach after: "Opposite sides stay equal."

**10. `confess`** · reveal · CONFESSION
- Screen: handles lock; faint gray copies of four shapes the learner passed through (sampled during the drag; four fixed shapes on a rebuild) stack behind the figure; a gray "?" beside them.
- Learn: "I have to confess: dragging only checks the shapes we happen to make, and the readings are rounded. It suggests the rule; it doesn't prove it."
- Teach: "Measuring is not proving."

**11. `diagonal-db`** · reveal
- Screen: copies fade; the shape slides back to its start; diagonal DB draws on.
- Learn: "A proof covers every parallelogram at once. Start with diagonal DB: it cuts ▱ABCD into two triangles, △DCB and △BAD."
- Teach: "Diagonal DB: triangles DCB and BAD."

**12. `alt-1`** · reveal
- Screen: DC and AB extend as gray dashed lines; DB brightens as the line crossing them; teal arcs ∠1 at D and ∠2 at B; the Z-shaped path DC → DB → BA flashes.
- Learn: "DB crosses the parallel sides DC and AB, so ∠1 and ∠2 are alternate interior angles: ∡1 = ∡2, by the Alternate Interior Angles Property."
- Teach: "∡1 = ∡2: alternate interior angles."

**13. `alt-2`** · reveal
- Screen: the dashed lines move to AD and BC; lavender double arcs ∠3 at D and ∠4 at B; the Z-shaped path flashes.
- Learn: "DB also crosses the parallel sides AD and BC, making another pair of alternate interior angles: ∡3 = ∡4."
- Teach: "∡3 = ∡4: alternate interior angles."

**14. `asa`** · reveal
- Screen: △BAD lifts off, turns half a turn about the midpoint of DB and lands exactly on △DCB, then returns; "∡1 = ∡2, DB = DB, ∡4 = ∡3" writes, DB glowing as shared.
- Learn: "In △DCB and △BAD two angles match, and so does the side DB between them, shared by both. By A.S.A., the two triangles are congruent."
- Teach: "△DCB ≅ △BAD by A.S.A."

**15. `sides-thm`** · reveal
- Screen: arcs fade; DC and AB flash gold with ticks, AD and BC pink; `CH7.card` "Parallelogram Sides Property: The opposite sides of a parallelogram are equal."
- Learn: "Corresponding parts of congruent triangles are equal, so DC = AB and AD = BC. This is the *Parallelogram Sides Property*."
- Teach: "Parallelogram Sides Property."

**16. `consec-guess`** · guess
- Screen: the card shrinks to the top; DB fades; side AD glows; gray arcs with "?" at A and D. Option boxes.
- Learn: "Now the angles. ∠A and ∠D sit at the two ends of side AD. What must ∡A + ∡D be? Tap 90°, 180° or 360° below."
- Teach: "Tap 90°, 180° or 360° below."
- Do: `W.options` ids `d90`, `d180`, `d360`. Judge: right `d180`.
- Check: right `clickSel('[data-opt="d180"]')`; wrong `clickSel('[data-opt="d360"]')`.
- After: AD extends as a gray dashed line crossing the extended lines AB and DC; "∡A + ∡D = 180°" writes; blue frame on 180°.
  - right: "Yes, 180°. AB and DC are parallel, and AD crosses them: ∠A and ∠D are interior angles on the same side of AD."
  - d360: "360° is the total of all four angles. ∠A and ∠D are just two of them: interior angles on the same side of AD, adding up to 180°."
  - d90: "That would need a rectangle. ∠A and ∠D are interior angles on the same side of AD, between parallel lines: they make 180°."
  - Teach after: "∡A + ∡D = 180°."

**17. `consec-why`** · reveal
- Screen: the two arcs at A and D flash; the dashed lines stay.
- Learn: "The Same-Side Interior Angles Property: between parallel lines, interior angles on the same side of a crossing line are supplementary."
- Teach: "Same-side interior angles: supplementary."

**18. `consec-all`** · reveal
- Screen: in turn AB, BC and CD become the crossing line (gray dashed); each pair of arcs at its ends flashes and "= 180°" writes beside the pair.
- Learn: "Every side works the same way, since each crosses a pair of parallel sides. So every two consecutive angles of a parallelogram are supplementary."
- Teach: "Consecutive angles: supplementary."

**19. `opp-guess`** · guess
- Screen: dashed lines fade; "∡A + ∡D = 180°" and "∡C + ∡D = 180°" stay; gray arcs at A and C. Option boxes.
- Learn: "So ∠A and ∠C are both supplements of ∠D. What does that tell us about ∠A and ∠C? Tap a statement in the boxes below."
- Teach: "Tap one of the three statements below."
- Do: `W.options` ids `eq` ("∡A = ∡C", tex), `sum` ("∡A + ∡C = 180°", tex), `none` ("Nothing"). Judge: right `eq`.
- Check: right `clickSel('[data-opt="eq"]')`; wrong `clickSel('[data-opt="sum"]')`.
- After: the arcs at A and C turn teal; blue frame on ∡A = ∡C.
  - right: "Yes. Each makes 180° with ∠D, so they're the same size: ∡A = ∡C. That's the Supplement Theorem."
  - sum: "That's true of consecutive angles. ∠A and ∠C each add with ∠D to 180°, so each is 180° − ∡D: they're equal."
  - none: "Each adds with ∠D to make 180°, so each is 180° − ∡D. They're equal: the Supplement Theorem."
  - Teach after: "∡A = ∡C."

**20. `angles-thm`** · reveal
- Screen: lavender double arcs at B and D; `CH7.card` "Parallelogram Angles Property: The opposite angles of a parallelogram are equal, and its consecutive angles are supplementary."
- Learn: "In the same way ∡B = ∡D. The *Parallelogram Angles Property*: opposite angles are equal, and consecutive angles are supplementary."
- Teach: "Parallelogram Angles Property."

**21. `diagonals`** · reveal
- Screen: arcs and card fade; diagonals AC (violet) and DB (white) draw on; their crossing point gets a dot, E.
- Learn: "Now draw both diagonals, AC and DB. They cross inside the parallelogram at a point we'll call E."
- Teach: "Diagonals AC and DB cross at E."

**22. `diag-guess`** · guess
- Screen: AE and EC brighten. Option boxes.
- Learn: "E splits diagonal AC into two pieces, AE and EC. How do they compare? Tap a choice in the boxes below."
- Teach: "Tap AE = EC, AE > EC or It depends below."
- Do: `W.options` ids `eq` ("AE = EC"), `gt` ("AE > EC"), `dep` ("It depends on the shape"). Judge: right `eq`.
- Check: right `clickSel('[data-opt="eq"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After: violet single ticks on AE and EC, white double ticks on DE and EB; blue frame on AE = EC.
  - right: "Yes, AE = EC: E is the midpoint of AC. It's the midpoint of DB too. Reshape it next and see."
  - dep: "It holds in every parallelogram: AE = EC, and DE = EB too. Reshape it next and watch."
  - gt: "They're equal, and they stay equal however the parallelogram is shaped: AE = EC, and DE = EB too."
  - Teach after: "AE = EC and DE = EB."

**23. `diag-drag`** · explore
- Screen: handles at B and D; readout rows AE, EC (violet), DE, EB (white), one decimal, and "dots moved: 0 of 2".
- Learn: "Drag the white dots at B and D again. Watch the four pieces of the diagonals in the readout."
- Teach: "Drag the white dots at B and D."
- Do: `CH7.shape` mode `parallelogram`; E is `poly.meet()`. Done: `moved() >= 2`.
- After (done): "Each diagonal is always cut into two equal pieces." Teach after: "Equal halves, every time."

**24. `bisect`** · reveal
- Screen: handles lock; the four pieces flash in their pairs.
- Learn: "Each diagonal cuts the other into two equal halves. We say the diagonals *bisect* each other: "bi-" means two, "sect" means cut."
- Teach: "The diagonals bisect each other."

**25. `diag-proof`** · reveal
- Screen: the shape slides back to its start; △DEC and △BEA tint; teal arcs ∠1 at D and ∠2 at B, lavender ∠5 at C and ∠6 at A; DC and AB glow gold.
- Learn: "Why? In △DEC and △BEA, ∡1 = ∡2 and ∡5 = ∡6 (alternate interior angles), and DC = AB lies between them. A.S.A. again: congruent."
- Teach: "△DEC ≅ △BEA by A.S.A."

**26. `diag-thm`** · reveal
- Screen: DE and BE flash, then EC and EA; `CH7.card` "Parallelogram Diagonals Property: The diagonals of a parallelogram bisect each other."
- Learn: "So DE = BE and EC = EA, as corresponding parts. The *Parallelogram Diagonals Property*: the diagonals of a parallelogram bisect each other."
- Teach: "Parallelogram Diagonals Property."

**27. `sled`** · reveal
- Screen: everything fades; ▱SLED draws on; SL and ED gold, labeled 2(x + 5) and 3(10 − x).
- Learn: "Putting the properties to work: in ▱SLED, side SL is 2(x + 5) long and side ED is 3(10 − x). They're opposite sides, so they're equal."
- Teach: "SL and ED are opposite: equal."

**28. `sled-solve`** · reveal
- Screen: lines write one at a time beside the figure: 2(x + 5) = 3(10 − x); 2x + 10 = 30 − 3x; 5x = 20; x = 4; the labels become 18 and 18.
- Learn: "Set them equal: 2(x + 5) = 3(10 − x), so 2x + 10 = 30 − 3x, 5x = 20 and x = 4. Then SL = 18 and ED = 18."
- Teach: "x = 4, so SL = ED = 18."

**29. `stag-guess`** · guess
- Screen: ▱STAG draws with diagonals SA (violet) and GT (white) crossing at E; labels x + 20 on GE, 2 − x on ET, 2(6 − x) beside SA. Option boxes.
- Learn: "In ▱STAG, diagonals SA and GT cross at E. GE = x + 20, ET = 2 − x and SA = 2(6 − x). Which equation finds x? Tap one below."
- Teach: "Tap one of the two equations below."
- Do: `W.options` ids `ge-et` ("x + 20 = 2 − x", tex), `ge-sa` ("x + 20 = 2(6 − x)", tex). Judge: right `ge-et`.
- Check: right `clickSel('[data-opt="ge-et"]')`; wrong `clickSel('[data-opt="ge-sa"]')`.
- After: white double ticks on GE and ET; blue frame on the right equation.
  - right: "Yes. The diagonals bisect each other, so E is the midpoint of GT: GE = ET."
  - ge-sa: "SA is the other diagonal, the whole of it; nothing makes it equal to GE. E is the midpoint of GT, so GE = ET."
  - Teach after: "GE = ET."

**30. `stag-solve`** · reveal
- Screen: lines write: x + 20 = 2 − x; 2x = −18; x = −9; then the labels become GE = 11, ET = 11, SA = 30, and SE = 15, EA = 15 appear.
- Learn: "x + 20 = 2 − x gives 2x = −18, so x = −9. A negative x is fine: GE = ET = 11, so GT = 22; SA = 30, cut by E into 15 and 15."
- Teach: "x = −9: GT = 22, SA = 30."

**31. `your-turn`** · guess · YOUR TURN
- Screen: ▱CART draws on; the arc at C (teal) labeled 3x°, the arc at A (lavender) labeled (x + 40)°. Option boxes.
- Learn: "Your turn. In ▱CART, ∡C = 3x° and ∡A = (x + 40)°. Find x: tap 20, 35 or 40 in the boxes below."
- Teach: "Tap 20, 35 or 40 below."
- Do: `W.options` ids `x20`, `x35`, `x40`, `markWrong: true`. Judge: right `x35`.
- Check: right `clickSel('[data-opt="x35"]')`; wrong `clickSel('[data-opt="x20"]')`.
- After: blue frame on 35; "3x + (x + 40) = 180" writes.
  - right: "Yes. C and A are consecutive, so 3x + (x + 40) = 180: 4x = 140 and x = 35. So ∡C = 105° and ∡A = 75°."
  - x20: "x = 20 comes from 3x = x + 40, treating the two angles as equal. Next: why ∠C and ∠A aren't equal here."
  - x40: "With x = 40, ∡C = 120° and ∡A = 80°, which add up to 200°. ∠C and ∠A are consecutive: they must add up to 180°."
  - Teach after: "x = 35: ∡C = 105°, ∡A = 75°."

**32. `your-turn-why`** · reveal
- Screen: a dot traces C → A → R → T; side CA flashes; the arcs at R (teal) and T (lavender) appear: 105°, 75°, 105°, 75° written at C, A, R, T.
- Learn: "In the name CART, C and A come one after the other: consecutive angles, adding to 180°. The equal pairs are the opposite ones, C and R, A and T."
- Teach: "Consecutive angles add to 180°."

**33. `resolve`** · scene · HOOK RESOLVED
- Screen: the three cards return; on A and B, ticks on the opposite sides, arcs on the opposite angles, and both diagonals crossing at their midpoints, all drawn together; C stays gray with none.
- Learn: "Back to the octopus. To a geometer, A and B share all we proved: equal opposite sides and angles, and diagonals that bisect each other. C has none."
- Teach: "A and B share every property; C, none."

**34. `takeaway`** · reveal · TAKEAWAY
- Screen: the cards fade; a list writes on under "In every parallelogram:": 1 "Opposite sides are parallel (the definition)." 2 "Opposite sides are equal." 3 "Opposite angles are equal." 4 "Consecutive angles are supplementary." 5 "The diagonals bisect each other."
- Learn: "What to keep: in every parallelogram, opposite sides and angles are equal, consecutive angles add to 180°, and the diagonals bisect each other."
- Teach: "What to keep from this lesson."

**35. `teaser`** · TEASER
- Screen: a room in simple perspective draws on (back wall, floor, ceiling); a small person outline stands in the left corner, a huge one in the right.
- Learn: "Next: the same person, in the same room, looks tiny in one photo and huge in another. The trick hides in shapes we take for parallelograms."
- Teach: "Next: Quadrilaterals That Are Parallelograms."

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `octo-guess` | `clickSel('[data-opt="b"]')` | `clickSel('[data-opt="c"]')` |
| `sides-guess` | `clickSel('[data-opt="always"]')` | `clickSel('[data-opt="some"]')` |
| `sides-drag` | `h.drag([2, -1.6], [2.6, -2.2])`, then `h.drag([-1.6, 1.8], [-2.4, 1.4])`; assert AB and DC read the same | (falls back) |
| `consec-guess` | `clickSel('[data-opt="d180"]')` | `clickSel('[data-opt="d360"]')` |
| `opp-guess` | `clickSel('[data-opt="eq"]')` | `clickSel('[data-opt="sum"]')` |
| `diag-guess` | `clickSel('[data-opt="eq"]')` | `clickSel('[data-opt="dep"]')` |
| `diag-drag` | the same two drags; assert AE and EC read the same | (falls back) |
| `stag-guess` | `clickSel('[data-opt="ge-et"]')` | `clickSel('[data-opt="ge-sa"]')` |
| `your-turn` | `clickSel('[data-opt="x35"]')` | `clickSel('[data-opt="x20"]')` |

**Teacher's guide.**
- Big idea: however slanted, every parallelogram has equal opposite sides, equal opposite angles, supplementary consecutive angles and diagonals that bisect each other; each fact follows from the parallel sides by way of angle facts and congruent triangles. Time: about 17 minutes.
- Concepts and how covered: *definition and the symbol ▱* (`abcd`, `symbol`); *opposite sides equal* (`sides-guess`, `sides-drag`, `confess`, `diagonal-db` to `sides-thm`); *consecutive angles supplementary* (`consec-guess`, `consec-why`, `consec-all`); *opposite angles equal* (`opp-guess`, `angles-thm`); *diagonals bisect each other* (`diagonals` to `diag-thm`); *using the properties in algebra* (`sled` to `your-turn-why`).
- Examples: the octopus's three shapes; ▱ABCD; ▱SLED (x = 4, SL = ED = 18); ▱STAG (x = −9; GE = ET = 11, GT = 22, SA = 30, SE = EA = 15); ▱CART (x = 35; 105°, 75°, 105°, 75°).
- Where students go wrong: setting consecutive angles equal (CART gives x = 20); thinking the diagonals of every parallelogram are equal (only rectangles, two lessons on) or that a diagonal bisects the corner angles (only rhombuses; a friend's false proof of this is a follow-up in the next lesson); equating a half diagonal with a whole one (GE = SA); taking a few drawings or measurements as proof; reading "CART" with C and R as neighbors; distrusting a negative value of x when the lengths come out positive.
- Background for the teacher: the octopus experiments were reported in a popular 1960s book on animal behavior by the ethologist Niko Tinbergen; the experimenter N. S. Sutherland found around 1957–1960 that octopuses easily tell a horizontal rectangle from a vertical one but confuse two oblique ones that are mirror images, and proposed that the octopus compares a shape's horizontal and vertical extents. The source's figures are lost; our A (lying), B (A stood on end) and C (a dented hexagon as wide and low as A) are drawn to fit that account and the source's facts, and the lesson claims only what the source states. Congruence of parallelograms (from the source's problems): two sides and the included angle fix a parallelogram; two angles and the included side do not (the other side's length is free); three sides do not either (they are only two lengths, and the angle is free). Further problems: in parallelograms TRKA and ROIK, TA = RK = OI; the source also invites tracing a parallelogram grid and filling it with two interlocking animal shapes, as M. C. Escher did in several mosaics. The opening quote's parallelogram of forces is a direct use of the Parallelogram Sides Property.

---

### 3.3 `07-3-quadrilaterals-that-are-parallelograms` — "Quadrilaterals That Are Parallelograms"

**From the source (our words).**
- Opening scene: two photographs show the same person in the same room, tiny in one and huge in the other. The room is built to fool us: its walls and windows look rectangular but are not. The back wall's left and right edges are parallel, but its edges along the floor and ceiling slope toward each other at the right, and its right edge is much closer to the camera than its left. Two floor plans compare the room as we think we see it with the room as it is. Assuming the room is normal, we read the person at the right as larger rather than closer. Part of the illusion is that we presume every quadrilateral in the room is a parallelogram. What must we know about a quadrilateral to be sure it is one?
- Five conditions, any one enough: both pairs of opposite sides parallel (the definition); both pairs of opposite sides equal; two opposite sides both parallel and equal; both pairs of opposite angles equal; diagonals that bisect each other. Proofs: diagonal DB and S.S.S., then equal alternate interior angles; diagonal DB, alternate interior angles and S.A.S., then the first test; the angle sum, then supplementary same-side interior angles; vertical angles and S.A.S., then the parallel-and-equal test.
- Problems used: quadrilateral BUIC with BC ∥ UI: what else would make it a parallelogram (BC = UI, or BU ∥ CI)? Four of the true-or-false statements: "a quadrilateral is a parallelogram if its diagonals bisect each other" (true), "… if at least two opposite sides are parallel" (false), "… if it is equilateral" (true), "if a quadrilateral is a parallelogram, then it is equilateral" (false).
- Not used: the twelve marked figures (drawings lost); PONT, NTIA and ONAC (figure lost); the other true-or-false statements, the longer proof problems and the false theorem that a diagonal of a parallelogram bisects two of its angles (guide follow-ups).

**Arc.** Hook: the two photographs (`room`); the plans explain the trick (`plan`, `closer`, `back-wall`) and raise the lesson's question (`question`); resolved in `resolve-guess` and `resolve`: from the camera, the back wall's upright edges look parallel and equal, which is exactly the Parallel-and-Equal Test; measured, they are parallel but not equal, so the wall is a trapezoid. No confession: nothing is taken back. Your turn: BUIC with BC ∥ UI; tempting wrong answer CI = BU (`your-turn-why`: an isosceles trapezoid has it). Takeaway: the five ways. Teaser: a portrait made of gray squares.

**Colors.**

| Color | Quantity in 7.3 |
| --- | --- |
| gold | AB and DC; the back wall's left and right edges; BC and UI in BUIC |
| pink | AD and BC; the back wall's floor and ceiling edges; BU and CI in BUIC |
| teal | ∡1 = ∡2 in each proof; ∡A = ∡C in the angles beats |
| lavender | ∡3 = ∡4 in each proof; ∡B = ∡D in the angles beats |
| violet | diagonal AC and its halves AE, EC |

White: DB and its halves; the room line art; the people are gray outlines; sight lines from the camera are gray dashed.

**Line art (figures.js).** The room as photographed (back wall, floor and ceiling corner lines, two windows), a person outline (head circle, rounded body, legs), the two floor plans with a camera mark, the back wall face-on.

**World.**
- Photos `[-13, -3.8, 13, 3.8]` (wide; narrow: stacked at y = ±4, `[-6.2, -7.8, 6.2, 7.8]`): two frames 12 × 7.2 centered at (−6.6, 0) and (6.6, 0). In each, relative to its center: back wall (−3.5, −2)–(3.5, 2); corner lines from (±3.5, ±2) to (±6, ±3.6); windows (−2.6, 0)–(−1.3, 1.3) and (1.3, 0)–(2.6, 1.3) on the back wall. Photo 1: the person stands in the left corner, feet at (−2.6, −2), height 1.6. Photo 2: in the right corner, feet at (2.4, −2), height 3.6 (the head nearly touches the ceiling).
- Floor plans `[-6.6, -2.4, 6.6, 2.4]` (narrow: stacked at y = ±2.4, `[-3.4, -4.8, 3.4, 4.8]`), relative to centers (−3.3, 0) and (3.3, 0). As seen: left wall (−1.5, −0.8)–(−1.5, 1.0), back wall (−1.5, 1.0)–(1.5, 1.0), right wall (1.5, 1.0)–(1.5, −0.8); camera mark at (0, −1.6). As built: left wall (−1.5, −0.8)–(−1.95, 1.75), back wall (−1.95, 1.75)–(1.05, 0.25), right wall (1.05, 0.25)–(1.5, −0.8). The built back corners lie on the camera's sight lines through the seen corners (at 1.3 and 0.7 times the seen distance), so from the camera both plans look the same.
- Back wall face-on `[-4.6, -3.2, 4.6, 3.2]`: (−3.5, −2.6), (3.5, −1.4), (3.5, 1.4), (−3.5, 2.6). Left edge 5.2 tall, right edge 2.8 (the ratio 0.7 : 1.3 of the plan's distances).
- ABCD `[-4.6, -2.6, 4.6, 2.8]` (7.2's parallelogram): A (−3, −1.6), B (2, −1.6), C (3.4, 1.8), D (−1.6, 1.8); AB = DC = 5.0, AD = BC = 3.68; E = (0.2, 0.1).
  - `sides-flex`: `CH7.shape` mode `hinge`, handle D on the circle about A of radius |AD| = 3.677, C = B + D − A; ∡A kept between 35° and 145°.
  - Angle numbers per proof. `sss`, `pe-sas`: ∠1 = ∠CDB, ∠2 = ∠ABD, ∠3 = ∠ADB, ∠4 = ∠CBD. `diag-proof`: ∠1 = ∠DEC, ∠2 = ∠BEA (vertical), ∠3 = ∠DCA, ∠4 = ∠BAC.
- Diagonals explore: `CH7.cross` at E (0.2, 0.1), lock `bisect`; diagonal a (to A and C) at 208°, half-length 3.62; diagonal b (to B and D) at 316.6°, half-length 2.48; handles A and B (C and D follow, mirrored through E); half-lengths 1.2–4.2 and 1.0–3.2; the angle between the diagonals stays 25°–155°.
- BUIC `[-3.6, -2.6, 3.8, 3]`: B (−2.4, −1.8), U (2.4, −1.2), I (2.4, 2.4), C (−2.4, 1.8) (BC and UI upright, each 3.6 long). Counterexample (`your-turn-why`): B and C stay; U (2.4, −1.0), I (2.4, 1.0); then BU = CI = 4.87, BC = 3.6, UI = 2.0.

**Beats.**

**2. `room`** · scene · HOOK
- Screen: the two photo frames draw on, each room drawn line by line (back wall, corner lines, windows); then the person outlines draw in, small at the left in the first, huge at the right in the second.
- Learn: "These two photos show the same person in the same room. In one they look tiny; in the other, huge. How can that be?"
- Teach: "The same person, the same room."

**3. `plan`** · reveal
- Screen: the photos shrink to the top; the "as seen" floor plan draws on below: three walls of a rectangular room and the camera mark; gray dashed sight lines from the camera to the two back corners.
- Learn: "From the camera, the room looks like an ordinary box: a rectangular floor, with the back wall straight across, square to the side walls."
- Teach: "The room as we think we see it."

**4. `closer`** · reveal
- Screen: the "as built" plan draws beside it: the back wall slants, its left corner pushed far back along its sight line, its right corner pulled near; a person dot slides into each back corner of both plans.
- Learn: "But the room is built differently: the back wall slants. Its right corner is much closer to the camera, so a person standing there looks bigger."
- Teach: "The right corner is closer to the camera."

**5. `back-wall`** · reveal
- Screen: the plans fade; the back wall face-on draws: gold arrowheads on its upright left and right edges; its floor and ceiling edges, pink, extend as gray dashed lines that meet far to the right.
- Learn: "Seen face-on, the back wall isn't a rectangle. Its left and right edges are parallel, but its floor and ceiling edges slope together at the right."
- Teach: "The back wall: not a rectangle."

**6. `question`** · reveal
- Screen: the face-on wall shrinks into the corner; the second photo returns, every window and the back wall outlined in white, one after another.
- Learn: "We're fooled because we assume every four-sided shape in the room is a parallelogram. What would we need to know to be sure that one is?"
- Teach: "When is a quadrilateral a parallelogram?"

**7. `definition`** · reveal
- Screen: the photo fades; ABCD draws on; gold arrowheads on AB and DC, pink double arrowheads on AD and BC.
- Learn: "The definition is one way: both pairs of opposite sides parallel. But parallel is hard to check by eye, as the room shows. Are there other ways?"
- Teach: "Way 1: the definition."

**8. `sides-guess`** · guess
- Screen: the arrowheads fade; gold ticks on AB and DC, pink double ticks on AD and BC. Option boxes.
- Learn: "Say all we know is that both pairs of opposite sides are equal. Must ABCD be a parallelogram? Tap an answer in the boxes below."
- Teach: "Tap Yes, No or Can't tell below."
- Do: `W.options` ids `yes`, `no`, `cant` ("Can't tell without the angles"). Judge: right `yes`.
- Check: right `clickSel('[data-opt="yes"]')`; wrong `clickSel('[data-opt="cant"]')`.
- After: blue frame on Yes.
  - right: "Yes. Equal opposite sides are enough. Next: build a frame from four sticks like these and try to bend it out of shape."
  - cant: "The angles turn out not to matter. Next: build a frame from four sticks like these and see what the angles can do."
  - no: "It must be one. Next: build a frame from four sticks like these and try to bend it into something else."
  - Teach after: "Next: try to bend the frame."

**9. `sides-flex`** · explore
- Screen: options go; a white handle at D; gray dashed extensions of all four sides; `CH7.readout` rows AB, DC (gold), AD, BC (pink) and "∡A turned: 0° of 20°".
- Learn: "The four sides are sticks joined at the corners. Drag the white dot at D to bend the frame, and watch the dashed lines beyond its sides."
- Teach: "Drag the white dot at D."
- Do: `CH7.shape` mode `hinge`. Done: `turned() >= 20` (degrees through which ∡A has moved, in total).
- After (done): "The angles change, but the dashed lines stay parallel in pairs. Next: why they have to." Teach after: "Still parallel, however bent."

**10. `sss`** · reveal
- Screen: the frame slides back to its start; diagonal DB draws on; △DCB and △BAD tint gold and pink; DC and AB flash, then CB and AD, then DB.
- Learn: "Draw diagonal DB. In △DCB and △BAD, DC = AB and CB = AD, and DB is shared. By S.S.S., the two triangles are congruent."
- Teach: "△DCB ≅ △BAD by S.S.S."

**11. `sss-parallel`** · reveal
- Screen: teal arcs ∠1 at D and ∠2 at B, lavender ∠3 at D and ∠4 at B; the Z-shaped paths flash; then arrowheads appear on all four sides.
- Learn: "So ∡1 = ∡2 and ∡3 = ∡4, corresponding parts. These are alternate interior angles, so DC ∥ AB and AD ∥ BC, by the Alternate Interior Angles Test."
- Teach: "∡1 = ∡2, ∡3 = ∡4: both pairs ∥."

**12. `sides-test`** · reveal
- Screen: `CH7.card` "Opposite Sides Test: A quadrilateral is a parallelogram if both pairs of opposite sides are equal."
- Learn: "Both pairs of opposite sides are parallel, so ABCD is a parallelogram. That's the *Opposite Sides Test*."
- Teach: "Opposite Sides Test."

**13. `converse`** · reveal
- Screen: a second card, "Parallelogram Sides Property", slides in under the first; the "if" part and the "then" part of each glow, the matching parts in the same tint.
- Learn: "Compare it with the Parallelogram Sides Property: the same two parts, swapped. The test is that property's converse, and here both are true."
- Teach: "The test is the property's converse."

**14. `pe-guess`** · guess
- Screen: cards fade; ABCD again; gold arrowheads and gold ticks on DC and AB only; AD and BC plain. Option boxes.
- Learn: "Now say one pair of opposite sides, DC and AB, is both parallel and equal. Nothing is known about the others. Must ABCD be a parallelogram?"
- Teach: "Tap Yes or No below."
- Do: `W.options` ids `yes`, `no`. Judge: right `yes`.
- Check: right `clickSel('[data-opt="yes"]')`; wrong `clickSel('[data-opt="no"]')`.
- After: blue frame on Yes.
  - right: "Yes. One pair that is both parallel and equal forces the other pair into place. Next: why."
  - no: "It must be one: one pair that is both parallel and equal forces the other pair into place. Next: why."
  - Teach after: "One pair parallel and equal is enough."

**15. `pe-sas`** · reveal
- Screen: DB draws; teal arcs ∠1 at D and ∠2 at B; △DCB and △BAD tint; then CB and AD flash pink and get double ticks.
- Learn: "Draw DB. DC ∥ AB gives ∡1 = ∡2, alternate interior angles. With DC = AB and DB shared, S.A.S. makes △DCB ≅ △BAD, so CB = AD."
- Teach: "△DCB ≅ △BAD by S.A.S."

**16. `pe-test`** · reveal
- Screen: the Opposite Sides Test card flashes at the top; then `CH7.card` "Parallel-and-Equal Test: A quadrilateral is a parallelogram if two opposite sides are both parallel and equal."
- Learn: "Now both pairs of opposite sides are equal, so the Opposite Sides Test makes it a parallelogram. The *Parallel-and-Equal Test*."
- Teach: "Parallel-and-Equal Test."

**17. `angles-guess`** · guess
- Screen: cards fade; ABCD with teal arcs at A and C, lavender double arcs at B and D; no side marks. Option boxes.
- Learn: "Now say ∡A = ∡C and ∡B = ∡D: both pairs of opposite angles are equal. Must ABCD be a parallelogram? Tap an answer below."
- Teach: "Tap Yes, No or Can't tell below."
- Do: `W.options` ids `yes`, `no`, `cant` ("Can't tell without the sides"). Judge: right `yes`.
- Check: right `clickSel('[data-opt="yes"]')`; wrong `clickSel('[data-opt="cant"]')`.
- After: blue frame on Yes.
  - right: "Yes. Equal opposite angles are enough, with nothing known about the sides. Next: why, using the 360° total."
  - cant: "The sides turn out not to matter: equal opposite angles are enough. Next: why, using the 360° total."
  - no: "It must be one: equal opposite angles are enough. Next: why, using the 360° total."
  - Teach after: "Equal opposite angles are enough."

**18. `angles-sum`** · reveal
- Screen: lines write beside the figure: ∡A + ∡B + ∡C + ∡D = 360°; ∡A + ∡B + ∡A + ∡B = 360° (∡C and ∡D replaced, the arcs flashing); 2∡A + 2∡B = 360°; ∡A + ∡B = 180°.
- Learn: "The angles add up to 360°. Put ∡A in place of ∡C and ∡B in place of ∡D: 2∡A + 2∡B = 360°, so ∡A + ∡B = 180°."
- Teach: "So ∡A + ∡B = 180°."

**19. `angles-parallel`** · reveal
- Screen: AB extends as a gray dashed line; the arcs at A and B flash; pink arrowheads appear on AD and BC; then AD extends, the arcs at A and D flash, gold arrowheads appear on AB and DC.
- Learn: "∠A and ∠B are same-side interior angles along AB, adding to 180°, so AD ∥ BC. In the same way ∡A + ∡D = 180°, so AB ∥ DC."
- Teach: "Same-side interior angles: both pairs ∥."

**20. `angles-test`** · reveal
- Screen: `CH7.card` "Opposite Angles Test: A quadrilateral is a parallelogram if both pairs of opposite angles are equal."
- Learn: "By the Same-Side Interior Angles Test, both pairs of sides are parallel: a parallelogram. That's the *Opposite Angles Test*."
- Teach: "Opposite Angles Test."

**21. `diag-guess`** · guess
- Screen: the card fades; the figure clears to points A, B, C, D, E and the two diagonals, AC violet and DB white, with single ticks on AE and EC and double ticks on DE and EB; the sides draw as plain white. Option boxes.
- Learn: "Last, say the diagonals AC and DB bisect each other at E. Must ABCD be a parallelogram? Tap an answer in the boxes below."
- Teach: "Tap one of the three answers below."
- Do: `W.options` ids `yes`, `eq` ("Only if the diagonals are equal"), `no`. Judge: right `yes`.
- Check: right `clickSel('[data-opt="yes"]')`; wrong `clickSel('[data-opt="eq"]')`.
- After: blue frame on Yes.
  - right: "Yes. Diagonals that bisect each other always make a parallelogram, equal or not. Next: try to break that."
  - eq: "Equal diagonals aren't needed: these two are unequal. Bisecting is enough for a parallelogram. Next: try to break that."
  - no: "It must be one: diagonals that bisect each other always make a parallelogram. Next: try to break that."
  - Teach after: "Bisecting diagonals: a parallelogram."

**22. `diag-explore`** · explore
- Screen: options go; white handles at A and B; C and D follow so that E stays the midpoint of both diagonals; gray dashed extensions of the four sides; readout rows AE, EC (violet), DE, EB (white) and "dots moved: 0 of 2".
- Learn: "Drag the white dots at A and B. C and D move so that the diagonals still bisect each other. Watch the dashed lines beyond the sides."
- Teach: "Drag the white dots at A and B."
- Do: `CH7.cross` lock `bisect`, handles A and B, with its sides drawn. Done: `moved() >= 2`.
- After (done): "The opposite sides stayed parallel every time. Next: why." Teach after: "Opposite sides stay parallel."

**23. `diag-proof`** · reveal
- Screen: the cross slides back to its start; △DEC and △BEA tint; teal arcs ∠1 and ∠2 at E; then lavender ∠3 at C and ∠4 at A; DC and AB flash gold with arrowheads and ticks.
- Learn: "∡1 = ∡2, vertical angles; with DE = EB and CE = EA, S.A.S. makes △DEC ≅ △BEA. So DC = AB, and ∡3 = ∡4 makes DC ∥ AB."
- Teach: "△DEC ≅ △BEA: DC ∥ AB and DC = AB."

**24. `diag-test`** · reveal
- Screen: the Parallel-and-Equal Test card flashes; then `CH7.card` "Diagonals Test: A quadrilateral is a parallelogram if its diagonals bisect each other."
- Learn: "One pair of sides is parallel and equal, so by the Parallel-and-Equal Test, ABCD is a parallelogram. That's the *Diagonals Test*."
- Teach: "Diagonals Test."

**25. `five`** · reveal
- Screen: the figure fades; five small ABCDs in a row (rows of 3 and 2 when narrow), each with its own marks: arrowheads on both pairs; ticks on both pairs; arrowheads and ticks on one pair; arcs on both pairs of angles; diagonals with ticks. A short label under each.
- Learn: "Five ways to be sure, then: opposite sides parallel, or equal; one pair both parallel and equal; opposite angles equal; or diagonals that bisect."
- Teach: "Five ways to prove a parallelogram."

**26. `tf-sort`** · guess
- Screen: the five shrink to a strip at the top; `W.sorter` with four cards and two bins, "True" and "False".
- Learn: "Drag each statement card into the True box or the False box below. Watch out for which part comes first, "if" or "then"."
- Teach: "Drag each card to True or False."
- Do: `W.sorter` cards `c1` "A quadrilateral is a parallelogram if its diagonals bisect each other.", `c2` "A quadrilateral is a parallelogram if one pair of sides is parallel.", `c3` "A quadrilateral is a parallelogram if it is equilateral.", `c4` "If a quadrilateral is a parallelogram, then it is equilateral."; bins `true`, `false`; counter on. Judge: c1 true, c2 false, c3 true, c4 false; the counter reads "n of 4 match".
- Check: right `dragSel('[data-card="c1"]', '[data-bin="true"]')`, c2 → false, c3 → true, c4 → false; wrong: all four → `[data-bin="true"]`.
- After: the true answers are outlined blue; under each card a one-line reason fades in: c1 "the Diagonals Test"; c2 "a trapezoid has one pair"; c3 "equal sides pass the Opposite Sides Test"; c4 "most parallelograms have two side lengths".
  - all match: "All four match. Equal sides make a parallelogram, but a parallelogram needn't have equal sides: the "if" and "then" matter."
  - some don't: "The blue outlines show the answers. Equilateral makes a parallelogram, but not the reverse; and one parallel pair could be a trapezoid."
  - Teach after: "The blue outlines show the answers."

**27. `your-turn`** · guess · YOUR TURN
- Screen: the sorter goes; BUIC draws on with gold arrowheads on BC and UI and "$\overline{BC} \parallel \overline{UI}$" above. Option boxes.
- Learn: "Your turn. In BUIC, BC ∥ UI. What else would you need to know to be sure BUIC is a parallelogram? Tap one fact in the boxes below."
- Teach: "Tap one of the three facts below."
- Do: `W.options` ids `eq` ("BC = UI"), `other` ("CI = BU"), `bu-ui` ("BU = UI"), `markWrong: true`. Judge: right `eq`.
- Check: right `clickSel('[data-opt="eq"]')`; wrong `clickSel('[data-opt="other"]')`.
- After: gold ticks join the arrowheads on BC and UI; blue frame on BC = UI.
  - right: "Yes. With BC = UI, one pair of opposite sides is both parallel and equal: the Parallel-and-Equal Test makes BUIC a parallelogram."
  - other: "Tempting: then it has one pair parallel and the other pair equal. But that isn't enough. Next: a shape with both that is not a parallelogram."
  - bu-ui: "BU and UI meet at U: they are consecutive sides, and their being equal tells us little. We need BC = UI: one pair parallel and equal."
  - Teach after: "BC = UI: the Parallel-and-Equal Test."

**28. `your-turn-why`** · reveal
- Screen: U slides up to (2.4, −1.0) and I down to (2.4, 1.0); pink ticks appear on BU and CI as their lengths match; BC and UI stay parallel; the extensions of BU and CI (gray dashed) meet far to the right.
- Learn: "Here BC ∥ UI and CI = BU, but BU and CI slope together, so BUIC is a trapezoid. The equal pair must be the parallel pair."
- Teach: "Parallel one way, equal the other: not enough."

**29. `resolve-guess`** · guess
- Screen: BUIC fades; the second photo returns, its back wall outlined; the wall's left and right edges glow gold. Option boxes.
- Learn: "Back to the room. From the camera, the back wall's left and right edges look parallel and just as tall. Which test is our eye using?"
- Teach: "Tap one of the four tests below."
- Do: `W.options` ids `sides` ("Opposite Sides Test"), `pe` ("Parallel-and-Equal Test"), `angles` ("Opposite Angles Test"), `diag` ("Diagonals Test"). Judge: right `pe`.
- Check: right `clickSel('[data-opt="pe"]')`; wrong `clickSel('[data-opt="sides"]')`.
- After: blue frame on Parallel-and-Equal Test.
  - right: "Yes: one pair of opposite sides that look both parallel and equal. If that were true, the wall would be a parallelogram."
  - sides: "That test needs both pairs equal. What we notice is one pair, the upright edges, looking parallel and equal: the Parallel-and-Equal Test."
  - angles: "We aren't comparing angles here. One pair, the upright edges, looks parallel and equal: the Parallel-and-Equal Test."
  - diag: "We can't see the wall's diagonals. One pair, the upright edges, looks parallel and equal: the Parallel-and-Equal Test."
  - Teach after: "It looks like the Parallel-and-Equal Test."

**30. `resolve`** · scene · HOOK RESOLVED
- Screen: the face-on back wall draws beside the photo (narrow: replaces it); its left edge 5.2 tall and right edge 2.8 tall flash; the arrowheads stay, but no ticks; the person in the right corner shrinks to match the left one.
- Learn: "The edges are parallel, but the right one is far shorter; it looks as tall only because it's closer. The wall is a trapezoid; the person isn't huge."
- Teach: "Parallel, not equal: a trapezoid."

**31. `takeaway`** · reveal · TAKEAWAY
- Screen: a list writes on under "A quadrilateral is a parallelogram if:": 1 "both pairs of opposite sides are parallel (the definition)," 2 "both pairs of opposite sides are equal," 3 "one pair of opposite sides is both parallel and equal," 4 "both pairs of opposite angles are equal, or" 5 "its diagonals bisect each other." The five small figures sit beside the items.
- Learn: "What to keep: five ways to prove a quadrilateral is a parallelogram. One pair parallel is never enough; parallel and equal, together, is."
- Teach: "What to keep from this lesson."

**32. `teaser`** · TEASER
- Screen: a coarse grid of gray squares fades in, line by line; it is a face, though hard to see up close.
- Learn: "Next: a picture made only of gray squares. Up close it's a blur; from across the room it's a face. And a square is many shapes at once."
- Teach: "Next: Rectangles, Rhombuses, and Squares."

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `sides-guess` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="cant"]')` |
| `sides-flex` | `h.drag([-1.6, 1.8], [-3.0, 2.4])`; assert the turned counter reads at least 20° | (falls back) |
| `pe-guess` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `angles-guess` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="cant"]')` |
| `diag-guess` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="eq"]')` |
| `diag-explore` | `h.drag([-3, -1.6], [-3.6, -0.6])`, then `h.drag([2, -1.6], [2.8, -1.0])` | (falls back) |
| `tf-sort` | `dragSel` c1 → true, c2 → false, c3 → true, c4 → false | all four → true |
| `your-turn` | `clickSel('[data-opt="eq"]')` | `clickSel('[data-opt="other"]')` |
| `resolve-guess` | `clickSel('[data-opt="pe"]')` | `clickSel('[data-opt="sides"]')` |

**Teacher's guide.**
- Big idea: there are five ways to prove a quadrilateral is a parallelogram (the definition and four tests), and each test is proved from congruent triangles or the angle sum. One parallel pair alone, or one pair parallel and the other equal, is not enough. Time: about 16 minutes.
- Concepts and how covered: *the question and the definition* (`question`, `definition`); *Opposite Sides Test* (`sides-guess` to `sides-test`), *its relation to the property* (`converse`); *Parallel-and-Equal Test* (`pe-guess` to `pe-test`); *Opposite Angles Test* (`angles-guess` to `angles-test`); *Diagonals Test* (`diag-guess` to `diag-test`); *choosing a test, and the direction of "if"* (`five`, `tf-sort`, `your-turn`, `your-turn-why`, `resolve-guess`).
- Examples: the two photographs and the room's floor plans; ABCD as a frame of four sticks; the back wall (parallel upright edges 5.2 and 2.8 tall); BUIC and its trapezoid counterexample; four true-or-false statements.
- Where students go wrong: confusing a property ("if parallelogram, then …") with a test ("… if …"); accepting one pair parallel and the other pair equal (an isosceles trapezoid has both); thinking the diagonals must be equal; reading "at least two opposite sides parallel" as enough; using a test whose proof leans on the property it is meant to establish (each proof here uses only earlier results, in this order: sides, parallel-and-equal, angles, diagonals); trusting what a drawing looks like.
- Background for the teacher: the room is a version of the distorted room devised by the ophthalmologist Adelbert Ames Jr. in the 1940s; seen through a peephole with one eye, its slanted back wall and trapezoidal windows produce exactly the same image as a rectangular room, so people standing in the two back corners seem to change size. The plans here are schematic, with the far corner at 1.3 times and the near corner at 0.7 times the apparent distance. Follow-ups from the source's problems: in BUIC with diagonals meeting at K, what would complete each of ∡CBU = ∡CIU, BC ∥ UI and BK = KI into a proof that BUIC is a parallelogram (for example ∡BCI = ∡BUI; BC = UI or BU ∥ CI; CK = KU); the remaining true-or-false statements (a trapezoid has exactly two opposite sides parallel; a quadrilateral that is not a parallelogram has diagonals that do not bisect each other, which is true, being the contrapositive of the Diagonals Test); and a friend's "theorem" that a diagonal of a parallelogram bisects two of its angles, with a proof that wrongly pairs the sides in its S.S.S. step. The claim is false for any parallelogram that is not a rhombus: a good discussion of why a proof must match corresponding parts.

---

### 3.4 `07-4-rectangles-rhombuses-and-squares` — "Rectangles, Rhombuses, and Squares"

**From the source (our words).**
- Opening scene: a pattern of dark and light squares is a portrait of a famous man; seen from several feet away it looks quite different. It was made at Bell Laboratories in an experiment on how much detail a picture needs to be recognizable. Its basic shape is the square, and the picture itself is a rectangle, the most used of all quadrilateral shapes.
- Theorems: all rectangles are parallelograms (opposite angles equal); the diagonals of a rectangle are equal (S.A.S. on △DAB and △CBA); all rhombuses are parallelograms (opposite sides equal); the diagonals of a rhombus are perpendicular (B and D are each equidistant from A and C). A square is equilateral and equiangular, so it is a rhombus, a rectangle and a parallelogram, and has every property proved for them; no theorems about squares are needed.
- Problems used: rectangle JAME with diagonals JM and AE meeting at S, JA = 10, JS = 13, JE = 24 (perimeters: JAME 68, △JSE 50); drawing a quadrilateral with perpendicular diagonals that is not a rhombus.
- Not used: TWAI, BYRO, KEAT, HUGO (figures lost; guide), the other JAME perimeters (guide), the longer proof problems (guide), the four right triangles of the nightmare puzzle (guide).

**Arc.** Hook: the portrait of gray squares (`portrait`, `step-back`, `tile`), with a held sort (`hook-sort`): which names fit one of its little squares? Resolved in `resolve` (the held sort is judged: a square is a quadrilateral, a parallelogram, a rhombus and a rectangle, not a trapezoid) and `resolve-picture` (the square cell and the rectangular frame, with their diagonals). No confession. Your turn: rectangle JAME, the perimeter of △JSE; tempting wrong answer "Can't tell", since SE isn't given (`your-turn-why`). Takeaway: the four theorems and the family of names. Teaser: the trapezoid puzzle.

**Colors.**

| Color | Quantity in 7.4 |
| --- | --- |
| gold | AB and DC of the rectangle; JE and AM in JAME |
| pink | AD and BC of the rectangle; JA and ME in JAME |
| teal | ∡A = ∡C in `rect-para`; in the rhombus and square scenes (no angle arcs on stage), the four equal sides, 1 tick each |
| lavender | ∡B = ∡D in `rect-para` |
| violet | diagonal AC (JM in JAME) and its halves |

White: diagonal BD (AE in JAME) and its halves; right-angle squares; the family diagram's outlines. The portrait's squares use six neutral grays (`#2A2A2A` to `#D8D8D8`), never a palette color.

**World.**
- Portrait `[-4.2, -4.4, 4.2, 4.4]`: a grid of 12 columns × 16 rows of cells 0.5 wide (6 × 8), centered at the origin; each cell one of six grays, from a 12 × 16 table in figures.js (our own design: an oval face of light cells, darker cells for the hair, eyes, nose shadow and mouth, a dark background). `step-back` shrinks it to scale 0.3 around (0, 0.4).
- Rectangle `[-3.8, -2.6, 4.6, 3.0]`: A (−3, −1.8), B (3, −1.8), C (3, 1.8), D (−3, 1.8); AC = DB = 7.0. Explore: `CH7.shape` mode `rectangle`, handles B (along AB's line, x 0–4.2) and D (straight up from A, y −0.4 to 2.6).
- Slanted parallelogram (`rect-diag-thm`): 7.2's ▱ABCD, A (−3, −1.6), B (2, −1.6), C (3.4, 1.8), D (−1.6, 1.8); AC = 7.2, DB = 5.0.
- Rhombus `[-3.4, -2.4, 3.8, 2.4]`: A (−2.6, −1.4), B (0.9, −1.4), C (2.908, 1.467), D (−0.592, 1.467); all sides 3.5, ∡A = 55°; E = (0.154, 0.034). Explore: `CH7.shape` mode `hinge` (|AD| = |AB|), ∡A 30°–150°.
- Square `[-2.6, -2.6, 2.6, 2.6]`: (−1.8, −1.8), (1.8, −1.8), (1.8, 1.8), (−1.8, 1.8).
- Family: `CH7.family` layouts as in section 4 (the trapezoid circles hidden in this lesson).
- Perpendicular cross (`kite-explore`) `[-4.4, -3, 4.4, 3]`: `CH7.cross` at E (0, 0), lock `perp`; diagonal a at 180° (A to the left, C to the right), half-lengths 3.0 and 3.0; diagonal b at 270° (B below, D above), 1.8 and 1.8 (a rhombus to start); handles A, B, C, D, each sliding along its own ray, 0.8–4.0 (a) and 0.8–2.6 (b).
- JAME `[-4.6, -2.4, 4.6, 2.4]`: J (−3.6, 1.5), A (−3.6, −1.5), M (3.6, −1.5), E (3.6, 1.5); S (0, 0). Labels: 10 beside JA, 24 above JE, 13 along JS.

**Beats.**

**2. `portrait`** · scene · HOOK
- Screen: the gray squares fade in row by row from the top (LaggedStart, 2 s); seen this close, the pattern is just blocks.
- Learn: "This picture is made of nothing but gray squares, each one a single shade. Up close, it's hard to tell what it shows."
- Teach: "A picture made of gray squares."

**3. `step-back`** · reveal
- Screen: the picture shrinks to a third of its size and the thin gaps between cells close, as if seen from across a room; a face reads clearly.
- Learn: "From far away, it's a face. Pictures like this were made at Bell Laboratories, to test how little detail a picture needs to be recognized."
- Teach: "From far away: a face."

**4. `tile`** · reveal
- Screen: the picture grows back; one cell near the cheek lifts out, enlarges and gets a white outline; then the whole picture's outer edge is outlined in white.
- Learn: "Its basic shape is the square, and the whole picture is a rectangle, the most common four-sided shape of all."
- Teach: "Squares inside a rectangle."

**5. `hook-sort`** · guess · HELD GUESS
- Screen: the enlarged square stays at the top (narrow: smaller); `W.sorter` with five name cards and two bins.
- Learn: "Which names fit this little square? Drag each name card into the box "Fits a square" or "Doesn't fit". We'll check at the end."
- Teach: "Drag each name to Fits or Doesn't fit."
- Do: `W.sorter` cards `quad` "Quadrilateral", `para` "Parallelogram", `rhom` "Rhombus", `rect` "Rectangle", `trap` "Trapezoid"; bins `fits` ("Fits a square"), `not` ("Doesn't fit"); counter off. Judged later, in `resolve`: quad, para, rhom, rect → fits; trap → not.
- Check: right `dragSel` quad, para, rhom, rect → `[data-bin="fits"]`, trap → `[data-bin="not"]`; wrong: para and rect → `[data-bin="not"]`, the rest as right.
- After (no reveal): "Held until the end. Now: what do rectangles and rhombuses have that other parallelograms don't?" Teach after: "Your sort is held until the end."

**6. `rect-recall`** · reveal
- Screen: the sorter and the square go; the rectangle ABCD draws on; four white right-angle squares appear in turn.
- Learn: "Recall: a rectangle has all four angles equal, and by the Rectangle Corollary each is a right angle. Is every rectangle a parallelogram?"
- Teach: "A rectangle: four equal angles."

**7. `rect-para-guess`** · guess
- Screen: a gray "?" by the rectangle. Option boxes.
- Learn: "Is every rectangle a parallelogram? Tap Yes, No or Only some in the boxes below."
- Teach: "Tap Yes, No or Only some below."
- Do: `W.options` ids `yes`, `no`, `some` ("Only some rectangles"). Judge: right `yes`.
- Check: right `clickSel('[data-opt="yes"]')`; wrong `clickSel('[data-opt="some"]')`.
- After: blue frame on Yes.
  - right: "Yes, every one. Its equal angles already pass one of the tests. Next: which test."
  - some: "Every rectangle, long or square, is one: its equal angles already pass one of the tests. Next: which test."
  - no: "Every rectangle is one: its equal angles already pass one of the tests. Next: which test."
  - Teach after: "Every rectangle is a parallelogram."

**8. `rect-para`** · reveal
- Screen: teal arcs at A and C, lavender double arcs at B and D replace the right-angle squares; `CH7.card` "Opposite Angles Test" flashes; then arrowheads on both pairs of sides; then `CH7.card` "Rectangle Theorem: All rectangles are parallelograms."
- Learn: "All four angles are equal, so ∡A = ∡C and ∡B = ∡D. The Opposite Angles Test makes it a parallelogram: the *Rectangle Theorem*."
- Teach: "Rectangle Theorem."

**9. `rect-inherits`** · reveal
- Screen: the arcs fade; gold ticks on AB and DC, pink on AD and BC; then both diagonals draw on, crossing at the center with their halves ticked.
- Learn: "So a rectangle has everything a parallelogram has: equal opposite sides, and diagonals that bisect each other."
- Teach: "It has every parallelogram property."

**10. `rect-diag-guess`** · guess
- Screen: the halves' ticks fade; diagonal AC violet, DB white. Option boxes.
- Learn: "Compare the two diagonals of the rectangle, AC and DB. How do their lengths compare? Tap a choice in the boxes below."
- Teach: "Tap one of the four choices below."
- Do: `W.options` ids `ac` ("AC is longer"), `eq` ("AC = DB"), `db` ("DB is longer"), `dep` ("It depends on the rectangle"). Judge: right `eq`.
- Check: right `clickSel('[data-opt="eq"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After: blue frame on AC = DB.
  - right: "Yes, AC = DB. Reshape the rectangle next and watch them stay equal."
  - dep: "They're equal in every rectangle, long or short. Reshape it next and watch."
  - ac: "They're equal. The figure is symmetric: flip it left to right and AC lands on DB. Reshape it next and watch."
  - db: "They're equal. The figure is symmetric: flip it left to right and DB lands on AC. Reshape it next and watch."
  - Teach after: "AC = DB."

**11. `rect-diag-drag`** · explore
- Screen: options go; white handles at B and D; readout rows AC (violet), DB (white) and "dots moved: 0 of 2".
- Learn: "Drag the white dot at B along the bottom, or the one at D up and down. The figure stays a rectangle. Watch the two diagonals."
- Teach: "Drag the white dots at B and D."
- Do: `CH7.shape` mode `rectangle`. Done: `moved() >= 2`.
- After (done): "The diagonals always matched. Next: why." Teach after: "Always equal."

**12. `rect-diag-proof`** · reveal
- Screen: the rectangle slides back to its start; △DAB tints white and △CBA tints violet (0.15), overlapping on AB; the right-angle squares at A and B flash; DA and CB flash pink; AB flashes.
- Learn: "Compare △DAB and △CBA. DA = CB (opposite sides of a parallelogram), ∠DAB and ∠CBA are right angles, and AB is shared. By S.A.S. they're congruent."
- Teach: "△DAB ≅ △CBA by S.A.S."

**13. `rect-diag-thm`** · reveal
- Screen: DB and CA flash; `CH7.card` "Rectangle Diagonals Theorem: The diagonals of a rectangle are equal."; then the slanted ▱ABCD appears beside it with its diagonals and a readout AC = 7.2, DB = 5.0.
- Learn: "So DB = CA: the *Rectangle Diagonals Theorem*. A slanted parallelogram has no right angles to use, and its diagonals differ."
- Teach: "Rectangle Diagonals Theorem."

**14. `rhombus`** · reveal
- Screen: everything fades; the rhombus ABCD draws on; four teal ticks appear one side at a time.
- Learn: "Now the rhombus: all four sides equal. Like the rectangle, it gets its own tests and theorems."
- Teach: "A rhombus: four equal sides."

**15. `rhom-para-guess`** · guess
- Screen: small cards of the three tests appear as option boxes.
- Learn: "Every rhombus is a parallelogram too. Which test proves it most directly? Tap a test in the boxes below."
- Teach: "Tap one of the three tests below."
- Do: `W.options` ids `sides` ("Opposite Sides Test"), `angles` ("Opposite Angles Test"), `diag` ("Diagonals Test"). Judge: right `sides`.
- Check: right `clickSel('[data-opt="sides"]')`; wrong `clickSel('[data-opt="angles"]')`.
- After: blue frame on Opposite Sides Test.
  - right: "Yes. We know its sides: all four equal, so both pairs of opposite sides are equal."
  - angles: "That worked for the rectangle, whose angles we knew. For a rhombus we know the sides: opposite sides equal, the Opposite Sides Test."
  - diag: "We know nothing yet about its diagonals. We know its sides: opposite sides equal, the Opposite Sides Test."
  - Teach after: "The Opposite Sides Test."

**16. `rhom-para`** · reveal
- Screen: AB and DC flash together, then AD and BC; arrowheads appear on both pairs; `CH7.card` "Rhombus Theorem: All rhombuses are parallelograms."
- Learn: "AB = DC and AD = BC, so the Opposite Sides Test makes it a parallelogram: the *Rhombus Theorem*. Its diagonals bisect each other."
- Teach: "Rhombus Theorem."

**17. `rhom-diag-guess`** · guess
- Screen: diagonals AC (violet) and DB (white) draw, crossing at E; a gray arc with "?" at E. Option boxes.
- Learn: "The rhombus's diagonals cross at E. What angle do they make there? Tap an angle in the boxes below."
- Teach: "Tap 45°, 60°, 90° or It depends below."
- Do: `W.options` ids `d45`, `d60`, `d90`, `dep` ("It depends on the rhombus"). Judge: right `d90`.
- Check: right `clickSel('[data-opt="d90"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After: the arc at E becomes a white right-angle square; blue frame on 90°.
  - right: "Yes, 90°. Squash the rhombus next and watch the crossing stay square."
  - dep: "It's 90° in every rhombus, fat or thin. Squash it next and watch the crossing stay square."
  - d45: "It's 90°, in every rhombus. Squash it next and watch the crossing stay square."
  - d60: "It's 90°, in every rhombus. Squash it next and watch the crossing stay square."
  - Teach after: "The diagonals cross at 90°."

**18. `rhom-diag-drag`** · explore
- Screen: options go; a white handle at D; readout rows ∡A and "∡ at E" (the angle between the diagonals), whole degrees, and "∡A turned: 0° of 20°".
- Learn: "Drag the white dot at D to squash or stretch the rhombus; its sides keep their length. Watch the angle where the diagonals cross."
- Teach: "Drag the white dot at D."
- Do: `CH7.shape` mode `hinge`. Done: `turned() >= 20`.
- After (done): "∡A changed; the crossing stayed at 90°. Next: why." Teach after: "Always 90°."

**19. `rhom-diag-proof`** · reveal
- Screen: the rhombus slides back; BA and BC flash (the ticks), then DA and DC; gray dashed circles about B and about D each pass through both A and C.
- Learn: "BA = BC and DA = DC, so B and D are each the same distance from A and C. By the Equidistant Points Theorem, BD is the perpendicular bisector of AC."
- Teach: "B and D are equidistant from A and C."

**20. `rhom-diag-thm`** · reveal
- Screen: the circles fade; the right-angle square at E flashes; `CH7.card` "Rhombus Diagonals Theorem: The diagonals of a rhombus are perpendicular."
- Learn: "Perpendicular means meeting at right angles. The *Rhombus Diagonals Theorem*: a rhombus's diagonals are perpendicular, BD ⊥ AC."
- Teach: "Rhombus Diagonals Theorem."

**21. `square`** · reveal
- Screen: the square draws on with teal ticks on its sides and white right-angle squares at its corners; the cards "Rectangle Theorem" and "Rhombus Theorem" slide in beside it.
- Learn: "A square has all sides equal and all angles equal. So it's a rhombus and a rectangle, and so a parallelogram. It needs no theorems of its own."
- Teach: "A square: a rhombus and a rectangle."

**22. `family`** · reveal
- Screen: `CH7.family` draws: the quadrilateral box, then the parallelogram circle inside it, then the rectangle and rhombus circles inside that, overlapping; labels write; the overlap stays empty for now.
- Learn: "Here are the families as regions. Every rectangle and every rhombus lies inside the parallelograms, and they're all quadrilaterals."
- Teach: "The families as regions."

**23. `square-guess`** · guess
- Screen: the square shrinks into the corner with a gray "?"; the family's regions become tappable.
- Learn: "Where in the diagram do the squares belong? Tap that spot in the diagram, then the › arrow."
- Teach: "Tap where the squares belong."
- Do: `family.choice({ ids: ['quad', 'para', 'rect', 'rhom', 'square'] })` (a yellow dot marks the tap; the region under it is the draft). Judge: right `square` (the overlap of rectangle and rhombus).
- Check: right `clickSel('[data-region-anchor="square"]')`; wrong `clickSel('[data-region-anchor="rect"]')`.
- After: the overlap shades blue and gets the label "Square"; the small square flies into it.
  - right: "Yes: in the overlap. A square is inside the rectangles and inside the rhombuses at once, so it has every property of both."
  - rect: "Squares are rectangles, but they're also rhombuses: all four sides are equal. They belong where the two circles overlap."
  - rhom: "Squares are rhombuses, but they're also rectangles: all four angles are equal. They belong where the two circles overlap."
  - para: "Squares are parallelograms, but more: they're rectangles and rhombuses both. They belong where those two circles overlap."
  - quad: "Squares are quadrilaterals, but far more: rectangles and rhombuses both. They belong where those two circles overlap."
  - Teach after: "Squares: rectangle and rhombus at once."

**24. `square-diag`** · reveal
- Screen: the family shrinks to the top; the square returns with both diagonals: ticks show the four equal halves, a right-angle square at the center.
- Learn: "So a square's diagonals are equal, like a rectangle's, perpendicular, like a rhombus's, and bisect each other, like any parallelogram's."
- Teach: "A square's diagonals: all three at once."

**25. `kite-guess`** · guess
- Screen: the square fades; the cross of two perpendicular diagonals appears, a right-angle square at E; the sides draw around it (a rhombus for now). Option boxes.
- Learn: "Turn it around: if a quadrilateral's diagonals are perpendicular, must it be a rhombus? Tap Yes or No below."
- Teach: "Tap Yes or No below."
- Do: `W.options` ids `yes`, `no`. Judge: right `no`.
- Check: right `clickSel('[data-opt="no"]')`; wrong `clickSel('[data-opt="yes"]')`.
- After: blue frame on No.
  - right: "Right: it needn't be. Perpendicular diagonals that don't bisect each other give other shapes. Next: make one."
  - yes: "Tempting, but no. A rhombus's diagonals are perpendicular, but the converse fails. Next: make a shape that shows why."
  - Teach after: "Perpendicular diagonals aren't enough."

**26. `kite-explore`** · explore
- Screen: options go; white handles at A, B, C and D, each sliding along its own half-diagonal; the diagonals stay perpendicular; readout rows EA, EC (violet), EB, ED (white) and "∡ at E: 90°".
- Learn: "Drag any white dot along its diagonal. The diagonals stay perpendicular. Make EA and EC clearly different, and look at the shape."
- Teach: "Drag a white dot along its diagonal."
- Do: `CH7.cross` lock `perp`, handles A, B, C, D, with its sides drawn. Done: `Math.abs(EA − EC) >= 0.5`.
- After (done): "Perpendicular diagonals, but its sides aren't all equal: not a rhombus." Teach after: "Not a rhombus."

**27. `your-turn`** · guess · YOUR TURN
- Screen: the cross fades; rectangle JAME draws with diagonals JM (violet) and AE (white) meeting at S; labels JA = 10, JE = 24, JS = 13; △JSE tints white (0.15). Option boxes.
- Learn: "Your turn. JAME is a rectangle; its diagonals meet at S. JA = 10, JE = 24, JS = 13. Find the perimeter of △JSE. Tap a choice below."
- Teach: "Tap 37, 50, 68 or Can't tell below."
- Do: `W.options` ids `p37`, `p50`, `p68`, `cant` ("Can't tell"), `markWrong: true`. Judge: right `p50`.
- Check: right `clickSel('[data-opt="p50"]')`; wrong `clickSel('[data-opt="cant"]')`.
- After: blue frame on 50; "13" writes on SE; "13 + 13 + 24 = 50".
  - right: "Yes. SE is half of AE, which equals JM, so SE = JS = 13. The perimeter is 13 + 13 + 24 = 50."
  - cant: "Tempting: SE isn't given. But the rectangle's diagonals settle it. Next: how."
  - p37: "37 = 13 + 24 adds only two sides. △JSE has a third side, SE, and it is 13 too: 13 + 13 + 24 = 50."
  - p68: "68 is the perimeter of the whole rectangle, 2 · (10 + 24). △JSE's sides are JS, SE and JE: 13 + 13 + 24 = 50."
  - Teach after: "13 + 13 + 24 = 50."

**28. `your-turn-why`** · reveal
- Screen: AE and JM flash together (equal, Rectangle Diagonals Theorem); then S's four halves get matching ticks (bisect, a parallelogram property); SE = 13 writes.
- Learn: "The diagonals are equal, and they bisect each other. So all four halves match: SE = JS = 13. Nothing more is needed."
- Teach: "Equal diagonals that bisect: SE = 13."

**29. `resolve`** · scene · HOOK RESOLVED
- Screen: JAME fades; the portrait returns with its enlarged square; the held sorter is rebuilt (counter on) and revealed: the answers outlined blue, the learner's placements kept; the counter shows "n of 5 match".
- Learn: "Back to the little square. It's a quadrilateral, a parallelogram, a rhombus and a rectangle, all at once. Only "trapezoid" doesn't fit."
- Teach: "Every name fits but trapezoid."

**30. `resolve-picture`** · reveal
- Screen: the sorter goes; the square's diagonals draw on (equal, perpendicular, ticked halves); then the picture's frame gets its diagonals: equal, bisecting, not perpendicular.
- Learn: "So each little square has all four theorems: equal, perpendicular diagonals that bisect each other. The rectangular frame has equal ones."
- Teach: "Each square has every property."

**31. `takeaway`** · reveal · TAKEAWAY
- Screen: the portrait fades; a list writes on: 1 "Every rectangle and every rhombus is a parallelogram." 2 "A rectangle's diagonals are equal." 3 "A rhombus's diagonals are perpendicular." 4 "A square is both, so it has every one of these properties." 5 "Perpendicular diagonals alone don't make a rhombus." The family diagram sits beside the list (below it when narrow).
- Learn: "What to keep: rectangles and rhombuses are parallelograms; a rectangle's diagonals are equal, a rhombus's perpendicular; a square has it all."
- Teach: "What to keep from this lesson."

**32. `teaser`** · TEASER
- Screen: an equilateral triangle draws; lines join the midpoints of its sides, making four small triangles; the top one lifts away, leaving a trapezoid.
- Learn: "Next: what's left is a trapezoid made of three triangles. Can it be cut into four pieces exactly alike? A puzzle with a neat answer."
- Teach: "Next: Trapezoids."

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `hook-sort` | `dragSel` quad, para, rhom, rect → fits; trap → not | para, rect → not; the rest as right |
| `rect-para-guess` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="some"]')` |
| `rect-diag-guess` | `clickSel('[data-opt="eq"]')` | `clickSel('[data-opt="dep"]')` |
| `rect-diag-drag` | `h.drag([3, -1.8], [1.6, -1.8])`, then `h.drag([-3, 1.8], [-3, 2.6])` | (falls back) |
| `rhom-para-guess` | `clickSel('[data-opt="sides"]')` | `clickSel('[data-opt="angles"]')` |
| `rhom-diag-guess` | `clickSel('[data-opt="d90"]')` | `clickSel('[data-opt="dep"]')` |
| `rhom-diag-drag` | `h.drag([-0.592, 1.467], [-2.0, 2.2])` | (falls back) |
| `square-guess` | `clickSel('[data-region-anchor="square"]')` | `clickSel('[data-region-anchor="rect"]')` |
| `kite-guess` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `kite-explore` | `h.drag([-3, 0], [-1.6, 0])` (EA 1.6, EC 3.0) | (falls back) |
| `your-turn` | `clickSel('[data-opt="p50"]')` | `clickSel('[data-opt="cant"]')` |

**Teacher's guide.**
- Big idea: rectangles and rhombuses are parallelograms, so they inherit all of a parallelogram's properties; each adds one of its own (equal diagonals; perpendicular diagonals), and a square, being both, has everything. Time: about 15 minutes.
- Concepts and how covered: *Rectangle Theorem* (`rect-recall` to `rect-inherits`); *Rectangle Diagonals Theorem* (`rect-diag-guess` to `rect-diag-thm`); *Rhombus Theorem* (`rhombus` to `rhom-para`); *Rhombus Diagonals Theorem and "perpendicular"* (`rhom-diag-guess` to `rhom-diag-thm`); *the square and the family of names* (`square`, `family`, `square-guess`, `square-diag`, `hook-sort`, `resolve`); *the converse fails* (`kite-guess`, `kite-explore`); *using the theorems with numbers* (`your-turn`, `your-turn-why`).
- Examples: the portrait of gray squares; rectangle ABCD and a slanted parallelogram for contrast (diagonals 7.2 and 5.0); rhombus ABCD; the square; two perpendicular diagonals that make a non-rhombus; rectangle JAME (JA = 10, JE = 24, JS = 13; △JSE has perimeter 50, JAME 68).
- Where students go wrong: thinking a square is not a rectangle or not a rhombus; giving every parallelogram equal or perpendicular diagonals; taking perpendicular (or equal) diagonals as enough for a rhombus (or a rectangle); in JAME, stopping at "SE isn't given", or adding the rectangle's sides instead of the triangle's; proving the rhombus is a parallelogram with the angle test, whose conditions aren't known.
- Background for the teacher: the original block portrait is of Abraham Lincoln, made by Leon Harmon at Bell Laboratories in 1973 (about 14 × 18 blocks) in work on how few details make a face recognizable; the portrait in the lesson is a generic face of our own, so no person is named on screen. Squinting, or blurring the picture, removes the sharp block edges that hide the face. Follow-ups from the source's problems: in rhombus BYRO with diagonals meeting at N, △BYR is isosceles and △BYN is a right triangle; in rectangle KEAT, △TEA is a right triangle and △TSA (S the meeting point of the diagonals) is isosceles; if the diagonals of TWAI bisect each other it is a parallelogram, but it need not have perpendicular or equal diagonals; a square HUGO is a rhombus, a parallelogram and a rectangle, each for a reason; the other JAME perimeters (JAME 68, △JME 60, △MSE 36); drawing quadrilaterals whose diagonals bisect each other, are perpendicular without bisecting, are equal without making a rectangle, or are perpendicular, equal and bisecting (a square); the puzzle of four congruent right triangles placed around a square, whose inner quadrilateral is also a square (it has equal sides, so it is a rhombus, and a right angle, so it is a square).

---

### 3.5 `07-5-trapezoids` — "Trapezoids"

**From the source (our words).** The copy has lost the lesson's opening (section 1, D11). What survives:
- Theorems: the base angles of an isosceles trapezoid are equal (through C draw CE ∥ DA; AECD is a parallelogram, so DA = CE; DA = CB, the legs; so CE = CB and ∠CEB = ∠B; ∠CEB = ∠A, corresponding angles; then ∠D and ∠C as supplements of equal angles); the diagonals of an isosceles trapezoid are equal (S.A.S. on △DAB and △CBA). The proofs fix the words: the bases are the parallel sides, and the legs of an isosceles trapezoid are equal.
- Problems used: trapezoid OKAY with OK ∥ YA (its bases, its legs, does it look isosceles?); NICE with ∡N = 93°, ∡I = 84°, ∡C = 96° (find ∡E, which sides are parallel and why, what kind it is); BEST with bases TS and BE, ∡B = 5(x − 4)°, ∡E = 4(x + 13)°, ∡S = 7(x − 10)° (x = 18; ∡B = 70°, ∡E = 124°, ∡S = 56°, ∡T = 110°); the true-or-false statement "if the diagonals of a quadrilateral bisect each other, it is not a trapezoid"; the closing puzzle from a popular Russian puzzle book: an equilateral triangle cut into four congruent triangles by joining the midpoints of its sides; without the top triangle, the other three make a trapezoid; cut it into four congruent pieces.
- Not used: FINE and PRIZ (figures lost; guide), the other true-or-false statements and the longer proof problems (guide).

**Arc.** Hook: the puzzle (`puzzle`, `remove-top`), with a held guess (`hook-guess`): what shape could the four pieces be? Resolved in `resolve` (four half-size trapezoids, each a copy of the whole) and `resolve-why` (why the copies fit: 60° and 120° base angles, isosceles). No confession. Your turn: BEST; tempting wrong answer x = 25 (setting the opposite angles ∠B and ∠S equal, as in a parallelogram; `your-turn-why`). Takeaway: bases, legs, the two isosceles theorems, where trapezoids sit in the family. Teaser: the mirror.

**Colors.**

| Color | Quantity in 7.5 |
| --- | --- |
| gold | the bases (AB and DC; the puzzle trapezoid's; OK and YA; NI and CE; BE and TS) |
| pink | the legs (AD and BC; the puzzle trapezoid's; KA and YO); CE in the proof, equal to the legs |
| teal | the base angles at the lower base, ∡A = ∡B (and ∠CEB in the proof) |
| lavender | the base angles at the upper base, ∡D = ∡C |
| violet | diagonal AC |

White: diagonal DB; NICE's and BEST's angle arcs (labeled with their numbers). In `resolve` and `resolve-why` (no bases, legs or angle pairs on stage) the four puzzle pieces are tinted gold, pink, teal and lavender (0.25), one color each.

**World.**
- Puzzle `[-5, -2.6, 5, 6]`: equilateral triangle (−4, −1.732), (4, −1.732), (0, 5.196) (side 8); the midpoints (−2, 1.732), (2, 1.732), (0, −1.732) cut it into four triangles of side 4. Without the top triangle: the trapezoid (−4, −1.732), (4, −1.732), (2, 1.732), (−2, 1.732), box `[-5, -2.6, 5, 2.6]` (bases 8 and 4, legs 4, base angles 60° and 120°).
- The four pieces (`resolve`), each with long base 4, short base 2 and legs 2, base angles 60° and 120°: L (−4, −1.732), (−2, −1.732), (−1, 0), (−2, 1.732); R (4, −1.732), (2, −1.732), (1, 0), (2, 1.732); M (−2, −1.732), (2, −1.732), (1, 0), (−1, 0); T (−1, 0), (1, 0), (2, 1.732), (−2, 1.732). Their union is the trapezoid, with no overlaps (each has area 3√3).
- Isosceles trapezoid ABCD `[-4.2, -2.6, 4.2, 2.6]`: A (−3.2, −1.6), B (3.2, −1.6), C (1.8, 1.6), D (−1.8, 1.6); legs 3.49; ∡A = ∡B = 66.4°, ∡D = ∡C = 113.6°; E (0.4, −1.6) on AB with CE ∥ DA; AC = DB = 5.94. Explore: `CH7.shape` mode `isoTrapezoid`, handle D (C its mirror image in x = 0), D's x from −2.9 to −0.4 and y from 0.6 to 2.6.
- OKAY `[-4, -3, 4, 2.8]`: O (−3, −1.2), K (2.8, −2.2), A (1.39, 1.35), Y (−1.8, 1.9); OK ∥ YA (both slope −0.172); legs KA 3.82 and YO 3.32.
- NICE `[-4.2, -2.4, 4, 2.4]`: N (−3, −1.6), I (3, −1.6), C (2.664, 1.6), E (−3.168, 1.6); angles 93°, 84°, 96°, 87°.
- BEST `[-4.2, -2.2, 5.4, 2.2]`: B (−3.2, −1.4), E (2.6, −1.4), S (4.489, 1.4), T (−2.181, 1.4); at x = 18, ∡B = 70°, ∡E = 124°, ∡S = 56°, ∡T = 110°.

**Beats.**

**2. `puzzle`** · scene · HOOK
- Screen: an equilateral triangle draws on; three segments join the midpoints of its sides (LaggedStart), cutting it into four small triangles; each small triangle flashes in turn.
- Learn: "Here's a puzzle from a popular Russian puzzle book. Join the midpoints of an equilateral triangle's sides: it falls into four identical triangles."
- Teach: "Four identical triangles."

**3. `remove-top`** · reveal
- Screen: the top triangle lifts off and fades; the three left behind outline a four-sided shape; its outline brightens.
- Learn: "Take away the top triangle. The other three make a trapezoid. The puzzle: cut this trapezoid into four pieces, all exactly alike."
- Teach: "Cut it into four identical pieces."

**4. `hook-guess`** · guess · HELD GUESS
- Screen: three small sample shapes in option boxes: a triangle, a small trapezoid, a rhombus.
- Learn: "What shape could the four identical pieces be? Tap a shape in the boxes below. We'll see the answer at the end of the lesson."
- Teach: "Tap a shape below."
- Do: `W.options` ids `a` ("A triangle"), `b` ("A smaller trapezoid"), `c` ("A rhombus"), each with its sketch. Judged later, in `resolve`: right `b`.
- Check: right `clickSel('[data-opt="b"]')`; wrong `clickSel('[data-opt="a"]')`.
- After (no reveal): "Held until the end. First, the words for a trapezoid's parts." Teach after: "Your pick is held until the end."

**5. `bases`** · reveal
- Screen: options go; the trapezoid's bottom and top sides glow gold and get gold arrowheads.
- Learn: "Recall: a trapezoid has exactly one pair of parallel sides. Those two parallel sides are called its *bases*."
- Teach: "The parallel sides: the bases."

**6. `legs`** · reveal
- Screen: the two slanted sides glow pink.
- Learn: "The other two sides, which aren't parallel, are its *legs*. Here they slope toward each other."
- Teach: "The other two sides: the legs."

**7. `okay-guess`** · guess
- Screen: the puzzle trapezoid shrinks to the corner; OKAY draws on, tilted, with gold arrowheads on OK and YA; "$\overline{OK} \parallel \overline{YA}$" writes above.
- Learn: "OKAY is a trapezoid with OK ∥ YA. Which two sides are its legs? Tap two of its white sides, then the › arrow."
- Teach: "Tap the two legs of OKAY."
- Do: `CH7.pick` on `poly.items({ sides: ['OK', 'KA', 'AY', 'YO'] })`, need 2. Judge: right `['KA', 'YO']` (any order).
- Check: right `clickSel('[data-pick="KA"]')`, `clickSel('[data-pick="YO"]')`; wrong `clickSel('[data-pick="OK"]')`, `clickSel('[data-pick="AY"]')`.
- After: KA and YO turn pink (blue copies first); ✓ beside a right pair.
  - right: "Yes: KA and YO. OK and YA are parallel, so they are the bases; the other two sides are the legs."
  - bases picked: "OK and YA are the parallel pair, so they're the bases, even tilted. The legs are the other two sides: KA and YO."
  - one right: "One of those is a leg. The legs are both sides that aren't marked parallel: KA and YO."
  - Teach after: "KA and YO are the legs."

**8. `isosceles`** · reveal
- Screen: OKAY's legs get a readout (3.8 and 3.3) and fade; the puzzle trapezoid returns, its legs flash pink with matching double ticks (each is half a side of the big triangle); then it morphs into ABCD.
- Learn: "OKAY's legs differ. The puzzle's legs are equal, each half a side of the triangle. A trapezoid with equal legs is *isosceles*, like the triangle."
- Teach: "Equal legs: an isosceles trapezoid."

**9. `base-angles`** · reveal
- Screen: ABCD labeled; gray arcs at A and B under the gold base AB, then gray arcs at D and C under the base DC.
- Learn: "The two angles at the ends of a base are called *base angles*. ∠A and ∠B are the base angles at AB; ∠D and ∠C are the ones at DC."
- Teach: "Base angles: at the ends of a base."

**10. `base-guess`** · guess
- Screen: the arcs at A and B brighten with "?" marks. Option boxes.
- Learn: "In an isosceles trapezoid, how do the base angles ∠A and ∠B compare? Tap a choice in the boxes below."
- Teach: "Tap one of the three choices below."
- Do: `W.options` ids `eq` ("∡A = ∡B", tex), `gt` ("∡A > ∡B", tex), `dep` ("It depends on the trapezoid"). Judge: right `eq`.
- Check: right `clickSel('[data-opt="eq"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After: the arcs at A and B turn teal; blue frame on ∡A = ∡B.
  - right: "Yes, ∡A = ∡B. Reshape the trapezoid next, and watch all four angles."
  - dep: "In every isosceles trapezoid, ∡A = ∡B. Reshape it next and watch them stay equal."
  - gt: "They're equal: the figure is symmetric, so flipping it left to right swaps ∠A and ∠B. Reshape it next and watch."
  - Teach after: "∡A = ∡B."

**11. `base-drag`** · explore
- Screen: options go; a white handle at D; C moves as D's mirror image; readout rows ∡A, ∡B (teal), ∡D, ∡C (lavender), whole degrees, and "D moved: 0 of 1".
- Learn: "Drag the white dot at D; C moves to match, so the legs stay equal. Watch the angles at each base in the readout."
- Teach: "Drag the white dot at D."
- Do: `CH7.shape` mode `isoTrapezoid`. Done: `travel() >= 1` (world units).
- After (done): "Each pair of base angles stayed equal. Next: why." Teach after: "Base angles stay equal."

**12. `proof-ce`** · reveal
- Screen: the trapezoid slides back to its start; a white line through C parallel to DA draws down to the base, meeting AB at E.
- Learn: "Why? Through C draw a line parallel to the leg DA, meeting AB at E. By the Parallel Postulate, there is exactly one such line."
- Teach: "Through C, draw CE ∥ DA."

**13. `proof-pgram`** · reveal
- Screen: AECD tints white (0.15); arrowheads: gold on AE and DC, pink on DA and CE; then CE gets pink double ticks matching DA.
- Learn: "AECD has both pairs of opposite sides parallel: it's a parallelogram. So CE = DA, by the Parallelogram Sides Property."
- Teach: "AECD is a parallelogram: CE = DA."

**14. `proof-iso`** · reveal
- Screen: the tint moves to △CEB; CB's double ticks flash with CE's; teal arcs at E (∠CEB) and B.
- Learn: "DA = CB, since the legs are equal, so CE = CB. △CEB is isosceles, and by the Isosceles Triangle Theorem, ∡CEB = ∡B."
- Teach: "CE = CB, so ∡CEB = ∡B."

**15. `proof-corr`** · reveal
- Screen: DA and CE extend as gray dashed lines, AB as the line crossing them; the arcs at E and A flash together (the F-shape); ∡A = ∡B writes.
- Learn: "CE ∥ DA, so ∠CEB and ∠A are corresponding angles: ∡CEB = ∡A, by the Corresponding Angles Property. So ∡A = ∡B."
- Teach: "∡CEB = ∡A, so ∡A = ∡B."

**16. `proof-top`** · reveal
- Screen: CE and the tint fade; arc pairs A–D and B–C flash, "= 180°" beside each; then lavender arcs at D and C.
- Learn: "Up top: ∠D and ∠A are same-side interior angles, so they're supplementary, and so are ∠C and ∠B. Supplements of equal angles are equal: ∡D = ∡C."
- Teach: "∡D = ∡C: supplements of equal angles."

**17. `angles-thm`** · reveal
- Screen: `CH7.card` "Isosceles Trapezoid Angles Theorem: The base angles of an isosceles trapezoid are equal."
- Learn: "Both pairs of base angles are equal. That's the *Isosceles Trapezoid Angles Theorem*."
- Teach: "Isosceles Trapezoid Angles Theorem."

**18. `diag-guess`** · guess
- Screen: the card shrinks to the top; diagonals AC (violet) and DB (white) draw on. Option boxes.
- Learn: "Now the diagonals of the isosceles trapezoid, AC and DB. How do their lengths compare? Tap a choice in the boxes below."
- Teach: "Tap one of the three choices below."
- Do: `W.options` ids `eq` ("AC = DB"), `gt` ("AC > DB"), `dep` ("It depends on the trapezoid"). Judge: right `eq`.
- Check: right `clickSel('[data-opt="eq"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After: blue frame on AC = DB.
  - right: "Yes, AC = DB, just like a rectangle's diagonals. Next: why, with the same triangles."
  - dep: "In every isosceles trapezoid, AC = DB, as in a rectangle. Next: why, with the same triangles."
  - gt: "They're equal: flip the figure left to right and AC lands on DB. Next: why, with the same triangles."
  - Teach after: "AC = DB."

**19. `diag-proof`** · reveal
- Screen: △DAB tints white and △CBA tints violet (0.15), overlapping on AB; DA and CB flash pink; the teal arcs at A and B flash; AB flashes.
- Learn: "Compare △DAB and △CBA. DA = CB (the legs), ∡DAB = ∡CBA (the base angles), and AB is shared. By S.A.S. they're congruent."
- Teach: "△DAB ≅ △CBA by S.A.S."

**20. `diag-thm`** · reveal
- Screen: DB and CA flash; `CH7.card` "Isosceles Trapezoid Diagonals Theorem: The diagonals of an isosceles trapezoid are equal."
- Learn: "So DB = CA, as corresponding parts. That's the *Isosceles Trapezoid Diagonals Theorem*."
- Teach: "Isosceles Trapezoid Diagonals Theorem."

**21. `bisect-guess`** · guess
- Screen: the diagonals' crossing point gets a dot; its four pieces glow. Option boxes.
- Learn: "The diagonals are equal. Do they also bisect each other, as a rectangle's do? Tap an answer in the boxes below."
- Teach: "Tap Yes, No or Only in some below."
- Do: `W.options` ids `yes`, `no`, `some` ("Only in some trapezoids"). Judge: right `no`.
- Check: right `clickSel('[data-opt="no"]')`; wrong `clickSel('[data-opt="some"]')`.
- After: the Diagonals Test card flashes beside the figure; blue frame on No.
  - right: "Right. If they did, the Diagonals Test would make it a parallelogram, with two parallel pairs. A trapezoid has exactly one."
  - some: "Never, in any trapezoid: bisecting diagonals would make it a parallelogram, by the Diagonals Test, and a trapezoid has one parallel pair."
  - yes: "They can't: by the Diagonals Test, bisecting diagonals would make it a parallelogram, and a trapezoid has exactly one parallel pair."
  - Teach after: "They never bisect each other."

**22. `family-guess`** · guess
- Screen: the trapezoid shrinks into the corner with a "?"; `CH7.family` draws as in the last lesson: the quadrilateral box with the parallelogram circle and the rectangle and rhombus circles inside it; its regions become tappable.
- Learn: "Where do trapezoids belong in this diagram of the families? Tap that spot in the diagram, then the › arrow."
- Teach: "Tap where trapezoids belong."
- Do: `family.choice({ ids: ['quad', 'para', 'rect', 'rhom', 'square'] })` with the trapezoid circles hidden. Judge: right `quad` (inside the box, outside the parallelograms).
- Check: right `clickSel('[data-region-anchor="quad"]')`; wrong `clickSel('[data-region-anchor="para"]')`.
- After: the trapezoid circle draws in the empty part of the box, the isosceles trapezoid circle inside it; the small trapezoid flies in.
  - right: "Yes: inside the box, outside the parallelograms. A trapezoid has exactly one parallel pair, so it is never a parallelogram."
  - para: "A parallelogram needs two parallel pairs; a trapezoid has exactly one. So trapezoids sit outside the parallelogram circle."
  - rect, rhom, square: "Those are all parallelograms, with two parallel pairs. A trapezoid has exactly one, so it sits outside the parallelogram circle."
  - Teach after: "Trapezoids: outside the parallelograms."

**23. `nice`** · reveal
- Screen: the family fades; NICE draws on, its angles labeled ∡N = 93°, ∡I = 84°, ∡C = 96° and a "?" at E; then "93 + 84 + 96 = 273" and "∡E = 360° − 273° = 87°" write.
- Learn: "In quadrilateral NICE, ∡N = 93°, ∡I = 84° and ∡C = 96°. The four angles add up to 360°, so ∡E = 360° − 273° = 87°."
- Teach: "∡E = 87°."

**24. `nice-guess`** · guess
- Screen: option boxes.
- Learn: "Which sides of NICE are parallel? Look for consecutive angles that add up to 180°. Tap a choice in the boxes below."
- Teach: "Tap one of the four choices below."
- Do: `W.options` ids `ni-ce` ("NI ∥ CE", tex), `ic-en` ("IC ∥ EN", tex), `both` ("Both pairs"), `neither` ("Neither pair"). Judge: right `ni-ce`.
- Check: right `clickSel('[data-opt="ni-ce"]')`; wrong `clickSel('[data-opt="both"]')`.
- After: "84° + 96° = 180°" writes by side IC and "96° + 87° = 183°" by side CE; gold arrowheads on NI and CE; blue frame on NI ∥ CE.
  - right: "Yes. ∡I + ∡C = 180°: same-side interior angles along IC, so NI ∥ CE. But ∡C + ∡E = 183°, so IC isn't parallel to EN."
  - both: "Only one pair. ∡I + ∡C = 180°, so NI ∥ CE; but ∡C + ∡E = 183°, so IC and EN aren't parallel. NICE is a trapezoid."
  - ic-en: "Along CE, ∡C + ∡E = 183°, not 180°, so IC and EN aren't parallel. Along IC, ∡I + ∡C = 180°, so NI ∥ CE."
  - neither: "Along IC, ∡I + ∡C = 84° + 96° = 180°, so NI ∥ CE, by the Same-Side Interior Angles Test. NICE is a trapezoid."
  - Teach after: "NI ∥ CE: NICE is a trapezoid."

**25. `your-turn`** · guess · YOUR TURN
- Screen: NICE fades; BEST draws with gold arrowheads on BE and TS; arcs labeled 5(x − 4)° at B, 4(x + 13)° at E, 7(x − 10)° at S. Option boxes.
- Learn: "Your turn. BEST is a trapezoid with bases TS and BE. ∡B = 5(x − 4)°, ∡E = 4(x + 13)°, ∡S = 7(x − 10)°. Find x: tap a value below."
- Teach: "Tap 18, 25 or 72 below."
- Do: `W.options` ids `x18`, `x25`, `x72`, `markWrong: true`. Judge: right `x18`.
- Check: right `clickSel('[data-opt="x18"]')`; wrong `clickSel('[data-opt="x25"]')`.
- After: blue frame on 18; "4(x + 13) + 7(x − 10) = 180" writes; the arcs relabel 70°, 124°, 56°, 110°.
  - right: "Yes. ∠E and ∠S are same-side interior angles along the leg ES: 4(x + 13) + 7(x − 10) = 180, so 11x = 198 and x = 18."
  - x25: "x = 25 makes ∡B = ∡S, as if opposite angles were equal. That holds in a parallelogram, not a trapezoid. Next: why."
  - x72: "x = 72 sets ∡B = ∡E, as if BEST were isosceles, and makes each 340°. ∠E and ∠S along the leg ES add to 180°: x = 18."
  - Teach after: "x = 18: 70°, 124°, 56°, 110°."

**26. `your-turn-why`** · reveal
- Screen: the legs ES and TB extend as gray dashed lines that meet above; the arcs at B and S flash: 70° and 56°, unequal; then ∠E and ∠S flash together, "124° + 56° = 180°".
- Learn: "Opposite angles are equal only in a parallelogram. A trapezoid's legs aren't parallel, so use what its bases give: angles along a leg add up to 180°."
- Teach: "Along a leg, angles add to 180°."

**27. `resolve`** · scene · HOOK RESOLVED
- Screen: BEST fades; the puzzle trapezoid returns; the held guess is revealed (the learner's yellow choice, the blue frame on "A smaller trapezoid"); then the four pieces slide in from the edges one at a time and fit together, tinted gold, pink, teal and lavender.
- Learn: "The answer: four small trapezoids, each a half-size copy of the whole. One stands upright, one sits upside down, and two lie along the legs."
- Teach: "Four half-size copies of the trapezoid."

**28. `resolve-why`** · reveal
- Screen: one piece lifts out and grows to the size of the whole, landing exactly on it, then shrinks back; teal arcs (60°) at the long-base ends of both, lavender (120°) at the short-base ends.
- Learn: "Why do they fit? The big trapezoid is isosceles, with base angles 60° and 120°. Each piece has the same angles and half the sides: a smaller copy."
- Teach: "Same angles, half the size."

**29. `takeaway`** · reveal · TAKEAWAY
- Screen: the puzzle fades; a list writes on: 1 "A trapezoid's parallel sides are its bases; the other two are its legs." 2 "An isosceles trapezoid has equal legs." 3 "Its base angles are equal." 4 "Its diagonals are equal." 5 "A trapezoid's diagonals never bisect each other: it is never a parallelogram."
- Learn: "What to keep: bases and legs; an isosceles trapezoid has equal base angles and equal diagonals; and a trapezoid is never a parallelogram."
- Teach: "What to keep from this lesson."

**30. `teaser`** · TEASER
- Screen: a wall with a mirror and a person facing it draw on; a dashed reflection appears behind the wall.
- Learn: "Next: you want to see all of yourself in a wall mirror, head to feet. How tall must the mirror be? Does it matter how far back you stand?"
- Teach: "Next: The Midsegment Theorem."

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `hook-guess` | `clickSel('[data-opt="b"]')` | `clickSel('[data-opt="a"]')` |
| `okay-guess` | `clickSel('[data-pick="KA"]')`, `clickSel('[data-pick="YO"]')` | `clickSel('[data-pick="OK"]')`, `clickSel('[data-pick="AY"]')` |
| `base-guess` | `clickSel('[data-opt="eq"]')` | `clickSel('[data-opt="dep"]')` |
| `base-drag` | `h.drag([-1.8, 1.6], [-0.8, 2.2])` | (falls back) |
| `diag-guess` | `clickSel('[data-opt="eq"]')` | `clickSel('[data-opt="dep"]')` |
| `bisect-guess` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="some"]')` |
| `family-guess` | `clickSel('[data-region-anchor="quad"]')` | `clickSel('[data-region-anchor="para"]')` |
| `nice-guess` | `clickSel('[data-opt="ni-ce"]')` | `clickSel('[data-opt="both"]')` |
| `your-turn` | `clickSel('[data-opt="x18"]')` | `clickSel('[data-opt="x25"]')` |

**Teacher's guide.**
- Big idea: a trapezoid has exactly one pair of parallel sides, its bases; when its legs are equal, it is isosceles, and then, like a rectangle, its base angles are equal and its diagonals are equal. Its diagonals never bisect each other, so a trapezoid is never a parallelogram. Time: about 15 minutes.
- Concepts and how covered: *bases and legs* (`bases`, `legs`, `okay-guess`); *isosceles trapezoid and base angles* (`isosceles`, `base-angles`); *Isosceles Trapezoid Angles Theorem* (`base-guess` to `angles-thm`); *Isosceles Trapezoid Diagonals Theorem* (`diag-guess` to `diag-thm`); *trapezoids are not parallelograms* (`bisect-guess`, `family-guess`); *finding parallel sides and angles with numbers* (`nice`, `nice-guess`, `your-turn`, `your-turn-why`); *similar copies* (`resolve`, `resolve-why`, informally).
- Examples: the triangle-and-trapezoid puzzle; OKAY (not isosceles); isosceles trapezoid ABCD (66.4° and 113.6°); NICE (∡E = 87°; NI ∥ CE; a trapezoid, not isosceles); BEST (x = 18; 70°, 124°, 56°, 110°).
- Where students go wrong: calling the slanted sides "bases" because the parallel ones are tilted; treating every trapezoid as isosceles (x = 72 in BEST); setting opposite angles of a trapezoid equal (x = 25); pairing the wrong angles as supplementary (the pairs along a leg add to 180°, the pairs along a base do not); concluding "both pairs parallel" from one 180° sum; thinking equal diagonals mean a rectangle.
- Background for the teacher: the opening of this lesson is missing from our source copy, so the definitions of bases, legs and isosceles trapezoid are rebuilt from how the theorems and problems use them, and the lesson opens with its own closing puzzle. That puzzle appears in Boris Kordemsky's well-known collection of Russian puzzles (an English edition was edited by Martin Gardner); a shape that can be cut into smaller copies of itself is called a rep-tile. The lesson does not prove that a triangle or rhombus dissection is impossible, and nothing on screen claims it. Follow-ups from the source's problems: in isosceles trapezoid FINE with bases FI and EN, why FI ∥ EN, why FE = IN, why ∡F = ∡I and why ∠I and ∠N are supplementary; in isosceles trapezoid PRIZ with diagonals PI and ZR, which statements must be true (PI = ZR; two pairs of congruent triangles), may be true (perpendicular diagonals) or appear false (diagonals that bisect each other); true or false: a trapezoid can have three equal sides (true: half a regular hexagon), four equal angles (false), three right angles (false); "if a quadrilateral is a trapezoid, its base angles are equal" (false); "if the diagonals of a quadrilateral bisect each other, it is not a trapezoid" (true, as in `bisect-guess`).

---

### 3.6 `07-6-the-midsegment-theorem` — "The Midsegment Theorem"

**From the source (our words).**
- Opening scene: you look at yourself in a large wall mirror. How tall must the mirror be for you to see all of yourself, head to feet? Your reflection seems to stand as far behind the mirror as you stand in front of it. In a diagram, line w is the wall and line ℓ the floor; your eyes are at E, your reflection is CD, and the mirror is AB, with A and B on the sides of △ECD. It can be shown from how mirrors reflect that A is the midpoint of EC and B the midpoint of ED, so AB is called a midsegment of △ECD.
- Definition: a midsegment of a triangle is a segment joining the midpoints of two of its sides. The Midsegment Theorem: a midsegment is parallel to the third side and half as long. Proof: extend the midsegment to F with EF = DE (the Ruler Postulate); S.A.S. with vertical angles; then the other half of the side equals and is parallel to CF; a parallelogram by the parallel-and-equal test; its opposite sides are parallel and equal; the midsegment is half of one of them. Back to the mirror: AB = ½CD, and CD is as tall as you, so a mirror half your height is enough.
- Problems used: how many midsegments a triangle can have; △TUA with midsegments RN and NM, ∡T = 40°, ∡U = 70°, TR = 25, RN = 17 (RUMN is a parallelogram; ∡RNM = 70°; ∡A = 70°; △TUA isosceles; UM = 17; TU = 50); △TYE with midsegment RL, TY = x + 40, LR = 3x + 35 (x = −6; TY = 34, LR = 17); joining the midpoints of the sides of any quadrilateral in order (the guided steps: each side of the new figure is parallel to a diagonal and half as long, so it is a parallelogram).
- Not used: △TYO (figure lost), △GRN with midsegment TA (guide), YL = x² − 15 (guide), the longer proof problems (guide), the claim that the segments joining midpoints of opposite sides bisect each other (guide).
- Letters: the mirror keeps the source's E, C, D, A, B. The theorem's triangle is renamed △PQR with midsegment MN and extension point F, and the quadrilateral is WXYZ with midpoints G, H, J, K, so that no letter means two things on one stage (D12).

**Arc.** Hook: the mirror (`mirror`), with a held guess (`hook-guess`): as tall as you, half your height, or it depends on your distance? Resolved in `resolve` (AB is a midsegment of △ECD, so the mirror is half your height) and `resolve-drag` (walk back: A and B don't move, so distance doesn't matter). No confession. Your turn: △TYE; tempting wrong answer x = 45 (the halving done backward; `your-turn-why`). Takeaway: the definition, the theorem, the hidden parallelogram in every quadrilateral, the mirror's answer. Teaser: Chapter 8's woodcut of two mirror-image landscapes.

**Colors.**

| Color | Quantity in 7.6 |
| --- | --- |
| gold | the midsegment (AB, the mirror; MN, and NF equal to it in the proof; RN in △TUA; LR in △TYE); the sides GK and HJ in WXYZ |
| pink | the third side, twice the midsegment (CD, your height and your reflection's; QR, and MF in the proof; UA; TY); the sides GH and KJ in WXYZ |
| teal | ∠1 = ∠2, the vertical angles at N |
| lavender | ∠3 = ∠4, ∠MPN = ∠FRN |
| violet | diagonal WY of WXYZ |

White: the person, the wall, the floor; PM = MQ = RF (1 tick), PN = NR (2 ticks); diagonal XZ; NM and TU in △TUA (2 arrowheads). Sight lines are gray dashed; the reflection is a gray dashed outline.

**World.**
- Mirror `[-7.4, -0.8, 7.4, 6.4]` (the same box on a narrow stage, scaled to its width): floor y = 0, wall x = 0. The person at x = −4, 5.4 tall, eyes E (−4, 5.0). The reflection at x = 4: C (4, 5.4) (top of the head), D (4, 0) (the feet). Sight lines E–C and E–D cross the wall at A (0, 5.2) and B (0, 2.5): A is the midpoint of EC and B of ED; AB = 2.7 = ½ · 5.4. `resolve-drag`: a feet handle at (−4, 0) moves the person along the floor, x from −6.4 to −1.5; the reflection follows at the mirrored x; A and B stay put.
- △PQR `[-4.6, -2.6, 5.8, 3.8]`: P (−1.2, 3.2), Q (−3.6, −1.8), R (3.6, −1.8); M (−2.4, 0.7) the midpoint of PQ, N (1.2, 0.7) the midpoint of PR; MN = 3.6, QR = 7.2; F (4.8, 0.7). Angle numbers: ∠1 = ∠PNM, ∠2 = ∠RNF (vertical at N), ∠3 = ∠MPN, ∠4 = ∠FRN. Explore: `CH7.shape` mode `free` with three vertices, handles P, Q, R, bounds `[-4.6, -2.6, 4.6, 3.8]`, minSide 1.5, minAngle 20; M, N follow.
- △TUA `[-3.2, -2.4, 3.2, 3.8]`: T (0, 3.2), U (−1.710, −1.498), A (1.710, −1.498); R (−0.855, 0.851) the midpoint of TU, N (0.855, 0.851) of TA, M (0, −1.498) of UA.
- △TYE `[-4.4, -2.4, 4.4, 3.6]`: T (−3.4, −1.6), Y (3.4, −1.6), E (0.6, 3.0); R (−1.4, 0.7) the midpoint of TE, L (2.0, 0.7) of YE.
- WXYZ `[-4.6, -3, 4.4, 3.2]`: W (−3.4, −1.8), X (3.2, −2.4), Y (2.4, 2.2), Z (−1.6, 2.6); midpoints G of WX, H of XY, J of YZ, K of ZW. Explore: `CH7.shape` mode `free`, handles W, X, Y, Z, bounds `[-4.4, -2.8, 4.2, 3.0]`, minSide 1.5, minAngle 20; G, H, J, K follow.

**Beats.**

**2. `mirror`** · scene · HOOK
- Screen: the floor and the wall draw on; a person outline stands facing the wall at the left; a gold segment on the wall marks a mirror; the reflection (gray dashed outline) appears behind the wall, as far back as the person stands in front.
- Learn: "You stand facing a mirror on a wall. How tall must the mirror be for you to see all of yourself, from the top of your head to your feet?"
- Teach: "How tall must the mirror be?"

**3. `hook-guess`** · guess · HELD GUESS
- Screen: option boxes.
- Learn: "Make a guess: tap one of the three answers in the boxes below. We'll find out at the end of the lesson."
- Teach: "Tap one of the three answers below."
- Do: `W.options` ids `tall` ("As tall as you are"), `half` ("Half your height"), `dep` ("It depends on how far away you stand"). Judged later, in `resolve`: right `half`.
- Check: right `clickSel('[data-opt="half"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After (no reveal): "Held until the end. First, where the mirror has to be." Teach after: "Your pick is held until the end."

**4. `sight`** · reveal
- Screen: options go; the person's distance to the wall and the reflection's distance behind it get matching gray dimension lines; the reflection is labeled CD (C at the top of its head, D at its feet), the person's eyes E.
- Learn: "Your reflection seems to stand as far behind the mirror as you stand in front of it, and it's exactly as tall as you are."
- Teach: "Your reflection: as far back, as tall."

**5. `need-ab`** · reveal
- Screen: gray dashed sight lines run from E to C and from E to D; where they cross the wall, points A and B appear; the gold mirror shrinks to exactly AB.
- Learn: "To see the top of your head, you look along E to C; to see your feet, along E to D. They cross the wall at A and B: the mirror only needs AB."
- Teach: "The mirror only needs to span AB."

**6. `midpoints`** · reveal
- Screen: the tick marks EA = AC (one tick) and EB = BD (two ticks) appear on the sight lines.
- Learn: "It can be shown, from how mirrors reflect light, that A is the midpoint of EC and B is the midpoint of ED. Take that as given."
- Teach: "A and B are midpoints."

**7. `triangle-ecd`** · reveal
- Screen: △ECD tints white (0.12); its sides EC and ED brighten; AB glows gold inside it.
- Learn: "So the mirror AB joins the midpoints of two sides of △ECD. How long is a segment like that, compared with the third side, CD?"
- Teach: "AB joins midpoints of two sides."

**8. `define`** · reveal
- Screen: the mirror scene shrinks to the corner; △PQR draws on; M and N appear at the midpoints of PQ and PR with white ticks; MN draws gold.
- Learn: "A segment joining the midpoints of two sides of a triangle is a *midsegment*. In △PQR, M and N are midpoints, so MN is a midsegment."
- Teach: "A midsegment joins two midpoints."

**9. `how-many`** · guess
- Screen: option boxes.
- Learn: "How many midsegments can one triangle have? Tap a number in the boxes below."
- Teach: "Tap 1, 2, 3 or 6 below."
- Do: `W.options` ids `n1`, `n2`, `n3`, `n6`. Judge: right `n3`.
- Check: right `clickSel('[data-opt="n3"]')`; wrong `clickSel('[data-opt="n1"]')`.
- After: the midpoint of QR appears; the other two midsegments draw gray beside MN; blue frame on 3.
  - right: "Yes, 3. A triangle has three sides, and so three midpoints. Each pair of midpoints gives one midsegment."
  - n1: "There's one for each pair of sides. Three sides give three midpoints, and three pairs of them: 3 midsegments."
  - n2: "Three sides give three midpoints. Join them in pairs and you get three segments, not two."
  - n6: "Each midsegment joins two of the three midpoints, and MN is the same as NM. That makes 3, not 6."
  - Teach after: "Three midsegments."

**10. `mid-guess`** · guess
- Screen: the extra midsegments fade; MN gold and QR pink. Option boxes.
- Learn: "How does the midsegment MN compare with the third side, QR? Tap a choice in the boxes below."
- Teach: "Tap one of the three choices below."
- Do: `W.options` ids `eq` ("MN = QR"), `half` ("MN = ½ QR", tex), `none` ("No fixed relation"). Judge: right `half`.
- Check: right `clickSel('[data-opt="half"]')`; wrong `clickSel('[data-opt="none"]')`.
- After: a copy of MN slides down onto QR twice, end to end, filling it; blue frame on MN = ½ QR.
  - right: "Yes: two copies of MN fill QR exactly. And they look parallel. Reshape the triangle next and see."
  - none: "There is one: two copies of MN fill QR, and they look parallel. Reshape the triangle next and watch."
  - eq: "Two copies of MN fill QR, so MN is half as long. Reshape the triangle next and watch."
  - Teach after: "MN = ½ QR, it seems."

**11. `mid-drag`** · explore
- Screen: options go; white handles at P, Q and R; M and N follow; gray dashed extensions of MN and QR; readout rows MN (gold), QR (pink) and QR ÷ MN, and "corners moved: 0 of 2".
- Learn: "Drag the white dots at the corners of △PQR. M and N stay midpoints. Watch the lengths, and the dashed lines beyond MN and QR."
- Teach: "Drag the white dots at the corners."
- Do: `CH7.shape` mode `free` (three vertices), `CH7.readout`. Done: `moved() >= 2`.
- After (done): "QR ÷ MN stayed 2, and the lines stayed parallel. Next: a proof." Teach after: "Always half, always parallel."

**12. `plan`** · reveal
- Screen: the triangle slides back to its start; the Parallel-and-Equal Test card flashes at the top.
- Learn: "To prove it, we'll build a parallelogram with QR as one side and MN inside its opposite side. Then its properties will do the work."
- Teach: "Plan: build a parallelogram."

**13. `extend`** · reveal
- Screen: MN extends past N to F with NF = MN (NF gold, matching); then RF draws white.
- Learn: "Extend MN past N to a point F with NF = MN, by the Ruler Postulate. Then draw segment RF."
- Teach: "Extend MN to F with NF = MN; draw RF."

**14. `cong`** · reveal
- Screen: △PMN and △RFN tint; teal arcs ∠1 and ∠2 at N; PN and NR flash with their double ticks; MN and NF flash.
- Learn: "In △PMN and △RFN, MN = NF, ∡1 = ∡2 (vertical angles), and PN = NR, since N is a midpoint. By S.A.S. they're congruent."
- Teach: "△PMN ≅ △RFN by S.A.S."

**15. `equal-cf`** · reveal
- Screen: PM and RF flash together (single ticks), then PM and MQ; RF and MQ end with matching single ticks.
- Learn: "So RF = PM, corresponding parts. And PM = MQ, since M is a midpoint. So RF = MQ."
- Teach: "RF = PM = MQ."

**16. `parallel-cf`** · reveal
- Screen: lavender arcs ∠3 at P and ∠4 at R; PR brightens as the crossing line; PQ and RF extend as gray dashed lines; arrowheads appear on MQ and RF.
- Learn: "Also ∡3 = ∡4, corresponding parts. They're alternate interior angles, so PQ ∥ RF, by the Alternate Interior Angles Test. So MQ ∥ RF."
- Teach: "∡3 = ∡4, so MQ ∥ RF."

**17. `pgram`** · reveal
- Screen: QRFM tints white (0.15); MQ and RF flash (parallel and equal); then MF and QR flash pink with arrowheads.
- Learn: "MQ and RF are parallel and equal, so QRFM is a parallelogram, by the Parallel-and-Equal Test. So MF ∥ QR and MF = QR."
- Teach: "QRFM is a parallelogram: MF ∥ QR, MF = QR."

**18. `half`** · reveal
- Screen: MN and NF flash as the two halves of MF; "MN = ½ MF = ½ QR" writes.
- Learn: "MN lies along MF, so MN ∥ QR. And N is the midpoint of MF, so MN = ½ MF = ½ QR."
- Teach: "MN ∥ QR and MN = ½ QR."

**19. `theorem`** · reveal
- Screen: the construction fades; `CH7.card` "The Midsegment Theorem: A midsegment of a triangle is parallel to the third side and half as long."
- Learn: "That's *the Midsegment Theorem*: a midsegment of a triangle is parallel to the third side and half as long."
- Teach: "The Midsegment Theorem."

**20. `tua-guess`** · guess
- Screen: △TUA draws on with midsegments RN and NM; R, N, M dotted with ticks at each midpoint. Option boxes.
- Learn: "In △TUA, RN and NM are midsegments. What kind of quadrilateral is RUMN? Tap a name in the boxes below."
- Teach: "Tap Parallelogram, Trapezoid or Rhombus below."
- Do: `W.options` ids `para`, `trap`, `rhom`. Judge: right `para`.
- Check: right `clickSel('[data-opt="para"]')`; wrong `clickSel('[data-opt="trap"]')`.
- After: gold arrowheads on RN and UM, white double arrowheads on NM and RU; blue frame on Parallelogram.
  - right: "Yes. RN ∥ UA and NM ∥ TU, by the Midsegment Theorem, so both pairs of RUMN's opposite sides are parallel."
  - trap: "Both midsegments give a parallel pair: RN ∥ UM and NM ∥ RU. Two parallel pairs make RUMN a parallelogram."
  - rhom: "A rhombus needs four equal sides; nothing says RN equals NM. Both pairs of sides are parallel: a parallelogram."
  - Teach after: "RUMN is a parallelogram."

**21. `tua-numbers`** · reveal
- Screen: labels write: ∡T = 40°, ∡U = 70°, TR = 25, RN = 17; then, one at a time: UM = 17 (gold flash), UA = 34, TU = 50, ∡RNM = 70°.
- Learn: "Given TR = 25 and RN = 17: TU = 2 · 25 = 50, UA = 2 · 17 = 34, and UM = RN = 17. RUMN's opposite angles match too: ∡RNM = ∡U = 70°."
- Teach: "TU = 50, UA = 34, ∡RNM = 70°."

**22. `callback`** · reveal
- Screen: △TUA fades; the equilateral triangle from the trapezoid puzzle returns with its three cuts; each cut flashes gold beside the side it is parallel to.
- Learn: "Remember the trapezoid puzzle? Its three cuts were midsegments: each is half a side and parallel to it, so the four small triangles match."
- Teach: "The puzzle's cuts were midsegments."

**23. `your-turn`** · guess · YOUR TURN
- Screen: △TYE draws with midsegment RL (gold) and TY (pink); labels TY = x + 40, LR = 3x + 35. Option boxes.
- Learn: "Your turn. In △TYE, RL is a midsegment. TY = x + 40 and LR = 3x + 35. Find x: tap a value in the boxes below."
- Teach: "Tap −6, 2.5 or 45 below."
- Do: `W.options` ids `m6` ("−6"), `p25` ("2.5"), `p45` ("45"), `markWrong: true`. Judge: right `m6`.
- Check: right `clickSel('[data-opt="m6"]')`; wrong `clickSel('[data-opt="p45"]')`.
- After: blue frame on −6; "2(3x + 35) = x + 40" writes; labels become TY = 34, LR = 17.
  - right: "Yes. LR is half of TY: 2(3x + 35) = x + 40, so 6x + 70 = x + 40 and x = −6. Then TY = 34 and LR = 17."
  - p45: "x = 45 comes from 3x + 35 = 2(x + 40): that doubles TY, making the midsegment twice the side. Next: which is half of which."
  - p25: "x = 2.5 makes LR = TY. But a midsegment is half the third side: 2(3x + 35) = x + 40, so x = −6."
  - Teach after: "x = −6: TY = 34, LR = 17."

**24. `your-turn-why`** · reveal
- Screen: two copies of LR slide down onto TY end to end and fill it; "LR = ½ TY" and "TY = 2 · LR" write.
- Learn: "The midsegment is the short one: two copies of LR fill TY. Double the midsegment, never the side. A negative x is fine: the lengths are 34 and 17."
- Teach: "Double the midsegment, not the side."

**25. `any-quad`** · reveal
- Screen: △TYE fades; quadrilateral WXYZ draws on; the midpoints G, H, J, K of its sides appear in turn with ticks; then GHJK draws.
- Learn: "Now draw any quadrilateral, WXYZ. Mark the midpoints of its four sides, G, H, J and K, and join them in order."
- Teach: "Join the midpoints of WXYZ in order."

**26. `varignon-guess`** · guess
- Screen: GHJK glows with a "?". Option boxes.
- Learn: "What kind of quadrilateral is GHJK? Tap a choice in the boxes below."
- Teach: "Tap one of the three choices below."
- Do: `W.options` ids `para` ("Always a parallelogram"), `rect` ("Always a rectangle"), `dep` ("It depends on WXYZ"). Judge: right `para`.
- Check: right `clickSel('[data-opt="para"]')`; wrong `clickSel('[data-opt="dep"]')`.
- After: blue frame on Always a parallelogram.
  - right: "Yes, always a parallelogram, however lopsided WXYZ is. Reshape it next and see."
  - dep: "Surprisingly, it doesn't depend: for every WXYZ, GHJK is a parallelogram. Reshape it next and see."
  - rect: "Its angles change with WXYZ, so it's not always a rectangle. But it's always a parallelogram. Reshape it next and see."
  - Teach after: "Always a parallelogram."

**27. `varignon-drag`** · explore
- Screen: options go; white handles at W, X, Y and Z; GHJK follows; gray dashed extensions of its four sides; "corners moved: 0 of 2".
- Learn: "Drag the white dots at the corners of WXYZ. Watch the dashed lines beyond the sides of GHJK."
- Teach: "Drag the white corner dots."
- Do: `CH7.shape` mode `free`. Done: `moved() >= 2`.
- After (done): "Opposite sides of GHJK stayed parallel every time. Next: why." Teach after: "Still a parallelogram."

**28. `varignon-why`** · reveal
- Screen: the shape slides back; diagonal XZ draws white; △WXZ tints, GK flashes gold beside XZ; then △YXZ tints, HJ flashes gold beside XZ.
- Learn: "Draw diagonal XZ. GK is a midsegment of △WXZ and HJ one of △YXZ. Each is parallel to XZ and half as long."
- Teach: "GK and HJ: each ∥ XZ and half of it."

**29. `varignon-end`** · reveal
- Screen: GK and HJ get gold arrowheads and ticks; the Parallel-and-Equal Test card flashes; GHJK tints.
- Learn: "So GK ∥ HJ and GK = HJ. By the Parallel-and-Equal Test, GHJK is a parallelogram. Every quadrilateral hides one."
- Teach: "Every quadrilateral hides a parallelogram."

**30. `resolve`** · scene · HOOK RESOLVED
- Screen: WXYZ fades; the mirror scene returns full size; the held guess is revealed (the learner's yellow choice, the blue frame on "Half your height"); AB flashes gold beside CD, then two copies of AB fill CD.
- Learn: "Back to the mirror. AB is a midsegment of △ECD, so AB = ½ CD. Your reflection is as tall as you, so the mirror need only be half your height."
- Teach: "Half your height."

**31. `resolve-drag`** · explore
- Screen: a white handle at the person's feet; dragging it walks the person along the floor, the reflection walking to match behind the wall; the sight lines follow; A and B do not move; readout rows "distance to wall" and AB, and "walked: 0 of 1.5".
- Learn: "Does it depend on how far away you stand? Drag the white dot at the feet to walk toward or away from the mirror, and watch A and B."
- Teach: "Drag the white dot at the feet."
- Do: a `W.dragPoint` on the floor line (x from −6.4 to −1.5) driving the scene. Done: total travel ≥ 1.5.
- After (done): "A and B never moved: AB is always half your height, near or far." Teach after: "Distance doesn't matter."

**32. `takeaway`** · reveal · TAKEAWAY
- Screen: the scene fades; a list writes on: 1 "A midsegment joins the midpoints of two sides of a triangle; a triangle has three." 2 "The Midsegment Theorem: it is parallel to the third side and half as long." 3 "Join the midpoints of any quadrilateral's sides in order: you get a parallelogram." 4 "To see all of yourself, a mirror half your height is enough, at any distance."
- Learn: "What to keep: a midsegment is parallel to the third side and half as long. It hides a parallelogram in every quadrilateral, and sizes your mirror."
- Teach: "What to keep from this lesson."

**33. `teaser`** · TEASER
- Screen: a river, a few houses and a church steeple draw on at the left; a mirror line appears down the middle; the same scene draws again at the right, flipped, and a few interlocking bird shapes fly above.
- Learn: "Next chapter: a famous woodcut shows one landscape twice, by day and by night, each the mirror image of the other. Mirrors as moves of the plane."
- Teach: "Next chapter: Transformations."

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `hook-guess` | `clickSel('[data-opt="half"]')` | `clickSel('[data-opt="dep"]')` |
| `how-many` | `clickSel('[data-opt="n3"]')` | `clickSel('[data-opt="n1"]')` |
| `mid-guess` | `clickSel('[data-opt="half"]')` | `clickSel('[data-opt="none"]')` |
| `mid-drag` | `h.drag([-1.2, 3.2], [1.0, 3.0])`, then `h.drag([3.6, -1.8], [2.8, -2.4])`; assert QR ÷ MN reads 2.00 | (falls back) |
| `tua-guess` | `clickSel('[data-opt="para"]')` | `clickSel('[data-opt="trap"]')` |
| `your-turn` | `clickSel('[data-opt="m6"]')` | `clickSel('[data-opt="p45"]')` |
| `varignon-guess` | `clickSel('[data-opt="para"]')` | `clickSel('[data-opt="dep"]')` |
| `varignon-drag` | `h.drag([-3.4, -1.8], [-4.0, 0.4])`, then `h.drag([2.4, 2.2], [3.4, 1.0])` | (falls back) |
| `resolve-drag` | `h.drag([-4, 0], [-6, 0])`; assert AB still reads 2.7 | (falls back) |

**Teacher's guide.**
- Big idea: a segment joining the midpoints of two sides of a triangle is parallel to the third side and half as long; the proof builds a parallelogram, and the theorem in turn finds a parallelogram inside every quadrilateral and tells you how tall a mirror must be. Time: about 16 minutes.
- Concepts and how covered: *the mirror set-up* (`mirror`, `sight`, `need-ab`, `midpoints`, `triangle-ecd`); *midsegment* (`define`, `how-many`); *the Midsegment Theorem, seen* (`mid-guess`, `mid-drag`) *and proved* (`plan` to `theorem`); *using it* (`tua-guess`, `tua-numbers`, `callback`, `your-turn`, `your-turn-why`); *the midpoint parallelogram* (`any-quad` to `varignon-end`); *the answer* (`resolve`, `resolve-drag`).
- Examples: the wall mirror (a person 5.4 tall needs a mirror 2.7 tall); △PQR; △TUA (TU = 50, UA = 34, UM = 17, ∡RNM = 70°; △TUA is isosceles, since ∡A = 70°); the equilateral triangle from the trapezoid puzzle; △TYE (x = −6; TY = 34, LR = 17); WXYZ and its midpoint parallelogram GHJK.
- Where students go wrong: doubling the side instead of the midsegment (x = 45 in △TYE); taking "midsegment" to mean any segment across a triangle, or a segment from a vertex to a midpoint (that is a median); expecting the mirror to depend on distance; thinking the midpoint quadrilateral is a rectangle or a copy of the original; forgetting that both conclusions (parallel, half) need the extension to F; thinking the mirror must start at floor level (its bottom edge B is at half your eye height).
- Background for the teacher: the fact that A and B are midpoints comes from the law of reflection (the angle of incidence equals the angle of reflection), which places your reflection as far behind the mirror as you stand in front; the lesson takes it as given, as the source does. The mirror's top must be halfway between your eyes and the top of your head, and its bottom halfway between your eyes and the floor. The midpoint parallelogram is often called the Varignon parallelogram, after Pierre Varignon (1654–1722); its perimeter equals the sum of the original's diagonals, and its area is half the original's. Follow-ups from the source's problems: in △GRN with ∡G = ∡R = 60° and GR = 16, the midsegment TA is 8, △GRN and △TAN are equilateral, GRAT is an isosceles trapezoid, and the perimeters are 48, 24 and 40; in △TYE, YL = x² − 15 gives YL = 21 and YE = 42 when x = −6; the claim that the two segments joining the midpoints of opposite sides of any quadrilateral bisect each other is true, because they are the diagonals of the midpoint parallelogram; in an isosceles trapezoid, a midsegment of the triangle cut off by one diagonal is half the other diagonal (the diagonals are equal); perimeters in △TUA (RUMN 84, △TUA 134).

---

## 4. Shared widgets needed

One new file, `lessons/shared/src/ch7.js`, exposing one global, `window.CH7`. It holds only what at least two Chapter 7 lessons use and the shared code does not already have. Everything else is reused as it is: `W.options`, `W.sorter`, `W.proof`, `W.dragPoint`, `W.mark`, `W.measure`, `W.chevron`, `W.base`, `W.draggable`, `AN.arc` (with `right: 'auto'` for right-angle squares), `CH5.seg`, `CH5.ticks`, `CH5.len`, `KEY`, `G`.

**Shape of the file.** An IIFE like `angles.js` and `ch5.js`; the pure helpers also load in Node through `module.exports`. It reads `E`, `W`, `AN`, `CH5` and `G` at call time.

**Loading.** `build.mjs` loads `src/ch7.js` after `ch5.js` for every lesson and guide (it is in `SHARED_SCRIPTS` and `GUIDE_SCRIPTS`, as `ch4.js`/`ch5.js` are), so it comes before the lesson's `figures.js` and a Chapter 7 `lesson.config.json` does not list it. When merging with the Chapter 4 branch, keep both `'src/ch4.js'` and `'src/ch7.js'` in `SHARED_SCRIPTS`, `GUIDE_SCRIPTS` and the expected order in `build.test.mjs`.

**Contract (as CH5's).**
- World units, y up. Headings in degrees counterclockwise from +x. Sizes in px are CSS px × `scene.uiScale`.
- A point argument is `[x, y]` or a function returning `[x, y]`; mobs built from function points re-read them every frame, so marks, labels, ticks and arrowheads follow morphs and drags.
- Every method that animates returns an engine Anim whose `finish()` sets the final state exactly (instant replay and rebuilds). A `hide()` made before its mobs are on stage still removes them when it runs.
- Lines default to white `#FFFFFF`, construction to gray `#888888`. The lesson passes quantity colors. Nothing here uses yellow, blue, green or red on its own, except that `CH7.pick` and `family.choice` use the guess yellow `#FFFF00` for the learner's pick and the truth blue `#58C4DD` in `reveal()`, and draw ✓/✗ with `W.mark`.
- Names are upright KaTeX capitals, 19 px by default.
- Interactive objects (`CH7.pick`, `CH7.shape`, `CH7.cross`, `family.choice`) follow the `W.base` contract: `draft` (undefined until the learner acts), `setDraft(v)`, `on(fn)`, `onChange` (owned by the player), `lock()`, `destroy()`, `mobs`.
- Every object has `mobs` (an array) and `region(pad)` → `[x0, y0, x1, y1]`. HUD objects also have `inset()` → `{ top }` or `{ bottom }` in px, for `ctx.frame(region, { insets })`.

**Pure helpers (Node and browser).**
- `CH7.meet(p, q, r, s)` → the point where line pq meets line rs, or `null` when they are parallel (|cross product| < 1e-9).
- `CH7.parallel(p, q, r, s, tol = 0.5)` → `true` when the directions of pq and rs differ by at most `tol` degrees (either orientation).
- `CH7.angles(pts)` → the interior angle at each vertex, in degrees, in vertex order; a reflex angle (> 180) at a dent. Works for any simple polygon, either orientation.
- `CH7.convex(pts)` → `true` when every turn has the same sign and no three consecutive points are collinear.
- `CH7.classify(pts, { tol = 0.5, ltol = 0.02 })` (four points) → `{ convex, parallelPairs, equalOpposite, equalAll, anglesEqual, names, best }`.
  - `parallelPairs`: 0, 1 or 2 pairs of opposite sides parallel within `tol` degrees.
  - `equalOpposite`: number of opposite-side pairs equal within `ltol` (relative).
  - `equalAll`: all four sides equal.
  - `anglesEqual`: all four angles within `tol`.
  - `names`: the subset of `'parallelogram'`, `'rhombus'`, `'rectangle'`, `'square'`, `'trapezoid'`, `'isoTrapezoid'` that holds.
  - `best`: the most specific name: `'square'` over `'rhombus'` and `'rectangle'` over `'parallelogram'`; `'isoTrapezoid'` over `'trapezoid'`; else `'quadrilateral'`, or `'concave'` when not convex.
- `CH7.round(values, total)` → whole numbers, one per value, that add up to `total` exactly (largest remainder; ties go to the earlier index). Example: the angles 69.0…, 73.7…, 91.7…, 125.5… with total 360 give 69, 74, 92, 125.
- `CH7.FAMILY` → the two family-diagram layouts, `{ wide, tall }`, each `{ box, circles, anchors, labels }`. Circles are `[cx, cy, r]` in world units.
  - Wide: box `[-6.4, -3.6, 6.4, 3.6]`; para (−2.4, 0) r 3.2; rect (−3.45, −0.3) r 1.85; rhom (−1.35, −0.3) r 1.85 (side by side, centers 2.1 apart: a rect-only or rhom-only crescent is as wide as that distance); trap (3.6, 0) r 2.2; iso (3.9, −0.5) r 1.2. Anchors: quad (5.4, 3.0), para (−2.4, 1.85), rect (−4.17, −0.85), rhom (−0.63, −0.85), square (−2.4, −0.85), trap (2.6, 1.0), iso (3.9, −0.5).
  - Tall: box `[-3.6, -8.05, 3.6, 5.0]`; para (0, 0.55) r 3.4; rect (0, 0.85) r 1.7 stacked over rhom (0, −0.85) r 1.7, so "Parallelograms" (above the rect circle), "Rectangles", "Squares" and "Rhombuses" each get a row; trap (0, −5.45) r 2.2 below the parallelogram circle, iso (0, −6.2) r 1.2 inside its bottom. Anchors: quad (−3.0, −3.1), para (−2.4, 0.55), rect (0, 2.1), rhom (0, −2.1), square (0, −0.6), trap (−1.5, −5.15), iso (0, −6.85).
  - Labels (KaTeX text, 15 px; 13 px on the tall layout): "Quadrilaterals" at the box's top-left corner; "Parallelograms", "Rectangles", "Rhombuses", "Squares", "Trapezoids", "Isosceles" placed inside their regions by `labels`. Every label fits its own region at full size on a 360 px phone; where a stage is smaller a label shrinks to fit, never below 12 px.
- `CH7.familyRegion(layout, p, shown = all)` → the innermost shown region containing p: `'square'` (inside both rect and rhom), `'rect'`, `'rhom'`, `'para'`, `'iso'`, `'trap'`, `'quad'` (inside the box, outside every shown circle), or `null` outside the box. A hidden circle counts as part of the region around it.

**`CH7.poly(scene, verts, opts)`**: a polygon with named vertices.
- `verts`: `[{ id, p, name = id, nameDeg }]`, n ≥ 3, in order around the figure.
- `opts`: `{ color '#FFFFFF', width 2, size 19, nameGap 16, sides: { AB: segOpts }, z 10, dots false }`. Sides are built with `CH5.seg`; a side's id is its two vertex ids in order (`'AB'`, and `'DA'` for the closing side).
- Returns:
  - Lookups: `ids`, `p(id)` (a function point), `pt(id)` → `[x, y]`, `pts()`, `angle(v)` (the interior angle in degrees), `length(a, b)`, `centroid()`, `kind()` → `CH7.classify(pts()).best`, `meet(a, b, c, d)` → the point of lines ab and cd (live).
  - Segments: `side(id)` → that side's `CH5.seg`, either orientation (`'BA'` finds `'AB'`); `seg(a, b, opts)` → a `CH5.seg` between any two vertices or points, made once and cached by its id (diagonals, extensions); `point(id, p, { name, nameDeg, dot true, color })` → `{ id, mobs, p(), show() Anim, hide() Anim }`, for extra points such as E or F, usable as ids afterward.
  - Marks: `ticks(id, n, opts)` → `CH5.ticks` on a side or segment; `par(id, n, opts)` → `CH7.par` on it; `mark(v, opts)` → `AN.arc` of the interior angle at v; `markAt(v, a, b, opts)` → `AN.arc` of ∠avb; `right(v, opts)` → `AN.arc` with `right: 'auto'`; `shade(ids, { color, opacity 0.15 })` → a filled polygon behind the outline through the listed vertices or points, `{ mob, show() Anim, hide() Anim, set({ color, opacity }) }`.
  - Pick items: `items({ sides, angles, points })` → items for `CH7.pick`. A side's hit is a transparent stroke 30 px wide along it. An angle's hit is the wedge at its vertex, cut off at 45% of the shorter adjacent side. A point's hit is a 24 px circle.
  - Display and motion: `show({ lag 0.25, runTime 0.8 })` Anim (the sides draw on, then the names); `hide()` Anim; `morph(newPts, { runTime 1 })` Anim (every vertex moves at once, along straight lines, with quintic easing); `region(pad = 0.6)`.

**`CH7.par(scene, p, q, n = 1, opts)`**: parallel marks.
- Draws n open arrowheads pointing from p toward q, centered at `at` along pq.
- `opts`: `{ at 0.5, len 10, spacing 8, color '#FFFFFF', width 2, z 14 }` (px).
- Returns `{ mobs, show() Anim, hide() Anim, set({ n, color }), region(pad = 0.2) }`.

**`CH7.card(scene, { name, text, place 'top', width, size })`**: a HUD card for a theorem's name and statement.
- Gray `#888888` 1.5 px frame, 10 px radius. The name is bold, the text plain (KaTeX allowed), wrapped to `width` (default: the stage width minus 64 px, at most 760 px).
- `place`: `'top'` or `'bottom'`. `size`: 17 px (14 px on a stage narrower than 700 px).
- Returns `{ mobs, show() Anim (the frame draws on, then the text writes), hide() Anim, flash() Anim, dock() Anim (shrinks to 0.7 scale against the top edge, keeping its text), inset(), rect() → [x, y, w, h] px }`.

**`CH7.readout(scene, rows, opts)`**: a live HUD table of measurements.
- Row kinds:
  - Number rows `{ id, label (KaTeX), value: () => number, unit '' | '°', dp 1, color }`. Rows with unit `'°'` default to `dp: 0`.
  - Text rows `{ id, text: () => string }`, used for counters such as "corners moved: 1 of 2".
  - Sum rows `{ id, label, sum: [ids], unit, total }`. When `total` is given, the summed rows are shown rounded with `CH7.round(values, total)`, so the numbers shown add up to the sum shown.
- `opts`: `{ place 'top-right' ('top' on a narrow stage), size 17 (14 narrow) }`.
- Updates itself every frame. Values only: it never colors a row green or red and never judges.
- Returns `{ mobs, show() Anim, hide() Anim, flash(id) Anim, set(id, fields), values() → { id: the number shown }, inset(), rect() }`.

**`CH7.pick(scene, items, { need 1, markWrong false, pickWidth 3.5 })`**: pick sides, angles or points of a figure. This is needed because `W.choice` picks one item only and has no reveal.
- `items`: `[{ id, mob, hit, label, kind: 'side' | 'angle' | 'point' }]`, usually from `poly.items(...)`.
- A tap toggles an item; picked items turn yellow at `pickWidth`. Once `need` items are picked, a new pick drops the oldest.
- `draft`: undefined until `need` items are picked; then the id (need 1) or the array of ids in item order (need > 1). `setDraft(id | ids)` sets it (rebuilds).
- `reveal(right)` Anim: blue copies are drawn over the right items, and the learner's picks stay yellow. A ✓ goes beside the pick when it is right. A ✗ appears only with `markWrong`.
- `judge(right)` → boolean; arrays are compared without regard to order. `lock()`.
- DOM: each hit element has `data-pick="<id>"`, `role="button"`, `aria-pressed`, `aria-label` (`label`, e.g. "side DA"); Enter or Space picks.

**`CH7.shape(scene, init, opts)`**: the explore widget that reshapes a figure under a rule.
- `init`: `{ A: [x, y], B: …, … }` in vertex order (3 or 4 vertices).
- `opts`: `{ mode, handles, bounds, minSide 0.8, minAngle 15, range, snap 0.1, poly: polyOpts }`.
- Modes:
  - `'free'` (3 or 4 vertices): each handle moves its own vertex. A move that would make the figure concave, make a side shorter than `minSide`, make an angle smaller than `minAngle` or leave `bounds` is refused; the vertex stays at its last valid place.
  - `'parallelogram'`: handles B and D; A fixed; C = B + D − A.
  - `'rectangle'`: B slides along line AB (`range.B`: x interval), D along the perpendicular to AB at A (`range.D`: y interval); C = B + D − A.
  - `'hinge'`: D moves on the circle about A of radius |AD|, with ∡A kept within `range.angle` `[min, max]`; C = B + D − A. With |AD| = |AB| the figure is a rhombus.
  - `'isoTrapezoid'`: handle D within the box `range.x`, `range.y`; C is D mirrored in the perpendicular bisector of AB; a move is refused when |DC| < `minSide` or ||AB| − |DC|| < 0.3.
- Handles: white 8 px dots with a 26 px hit and a focus ring, as `W.dragPoint`; DOM `data-handle="<id>"`, `role="slider"`, `aria-label` "Drag corner D". Arrow keys move a focused handle by `snap` (Shift: 5 ×); in hinge mode one press turns 1°.
- Returns the base widget plus:
  - Figure: `poly` (the `CH7.poly` it drives, built from function points), `p(id)`, `pt(id)`, `pts()`, `kind()` (`CH7.classify(pts()).best`; `'triangle'` for three vertices).
  - State: `draft` → `{ id: [x, y] }` for every vertex (undefined until the first move); `setDraft(map)` (rebuilds; no constraint check).
  - Progress: `moved()` → the number of distinct handles moved at least 0.3 world units from their start; `turned()` → the largest |∡A − ∡A at the start| reached so far, in degrees (hinge mode, for any mode with an A); `travel()` → the total distance the handles have moved, in world units.
  - Display: `reset({ runTime 0.8 })` Anim (slides every vertex back to `init`), `show()` Anim (the figure, then the handles), `hide()` Anim, `lock()` (hides the handles).
  - Events: `on(fn)` calls `fn({ pts, id, kind })` after every accepted move.

**`CH7.cross(scene, opts)`**: two diagonals crossing at E, for exploring what diagonals decide.
- `opts`: `{ at E, a: { deg, ea, ec }, b: { deg, eb, ed }, locks: { bisect false, perp false, equal false }, handles, range: { a: [min, max], b: [min, max], between: [min, max] }, names, sides false | polyOpts, colors: { a '#8C93F5', b '#FFFFFF' } }`.
- Points: A = E + ea · u(a.deg), C = E − ec · u(a.deg), B = E + eb · u(b.deg), D = E − ed · u(b.deg), where u is the unit vector at that heading. `names` relabels them (default A, B, C, D, E).
- Locks:
  - `bisect`: ea = ec and eb = ed. Handles are A and B only; dragging A sets a.deg and ea, and C mirrors through E.
  - `perp`: b.deg = a.deg + 90. Every handle slides along its own ray, changing only its half-length.
  - `equal`: ea + ec = eb + ed.
  - Half-lengths stay within `range.a` and `range.b`, and the angle between the diagonals within `range.between`.
- Returns the base widget plus:
  - State: `state()` → `{ E, deg: { a, b }, ea, ec, eb, ed }`; `halves()` → `{ EA, EC, EB, ED }`; `angle()` → ∡AEB in degrees.
  - Figure: `quad()` → `[A, B, C, D]`; `kind()` → `CH7.classify(quad()).best`; `diagonals` → `{ a, b }` (`CH5.seg`); `poly` (when `sides` is set).
  - Progress: `moved()` → the number of distinct handles moved at least 0.3.
  - Rebuilds: `draft` (the state; undefined until the first move) and `setDraft(state)`.
  - Display: `reset()` Anim, `show()` Anim, `showSides()` Anim, `hide()` Anim, `lock()`.
  - Events: `on(fn)` with the state.
- DOM: handles carry `data-handle="cross-A"` (and so on), with the same look and keys as `CH7.shape`.

**`CH7.family(scene, { layout 'auto', show, labels true })`**: the diagram of quadrilateral families.
- `layout`: `'wide'`, `'tall'`, or `'auto'` (`'tall'` on a stage narrower than 700 px). The geometry is `CH7.FAMILY`. White 2 px outlines; labels in white.
- `show`: the regions drawn at first, from `'quad'`, `'para'`, `'rect'`, `'rhom'`, `'trap'`, `'iso'`. The square region is the overlap of rect and rhom and has a label, not an outline.
- Returns:
  - `{ mobs, layout, show(ids) Anim (draws the listed regions on, in order), add(id) Anim, hide() Anim, label(id, text) Anim, shade(id, { color, opacity 0.2 }) Anim, unshade(id) Anim, anchor(id) → [x, y], region(pad = 0.4) }`.
  - `choice({ ids, markWrong false })` → an interactive base widget:
    - A transparent hit rectangle over the box carries `data-family`. A tap or click puts a yellow 8 px dot at the tap point and sets `draft` to `CH7.familyRegion(layout, p, shown)`. A tap whose region is not in `ids` moves the dot but leaves `draft` unchanged.
    - Each region in `ids` also has a focusable 24 px transparent circle at its anchor, `data-region-anchor="<id>"`, `role="button"`, `aria-label` (e.g. "Rectangles"); Enter, Space or a click on it picks that region, with the dot at the anchor.
    - `setDraft(id)` puts the dot at `anchor(id)` (for rebuilds). `reveal(right)` Anim: shades the right region blue (`#58C4DD`, 0.25), keeps the dot yellow, and adds ✓ by the dot when right (✗ only with `markWrong`). `judge(right)` → boolean. `lock()`.

**Instant mode and rebuilds.** Each beat that uses these objects builds them in `run`. On a rebuild (`ctx.rebuilding`) it calls `finish()` on every Anim. For an interactive object it restores the learner's answer from `ctx.ask`/`ctx.store` with `setDraft`, calls `lock()`, and calls `reveal()` where the beat reveals. For explores it restores the explored state from `ctx.store` with `setDraft` and locks it. Nothing in `ch7.js` keeps state between beats.

**Tests.** `lessons/shared/test/ch7.test.mjs` with a fixture `lessons/shared/test/fixture-ch7`, in the pattern of `ch5.test.mjs`. It covers:
- The pure helpers in Node: `meet` (including parallel lines); `parallel`; `angles` (including the dart's reflex angle); `convex`; `classify` for each of the five special shapes, an isosceles trapezoid, a plain quadrilateral and the dart; `round`, including the 7.1 angles; `familyRegion` for every anchor in both layouts, with and without the trapezoid circles shown.
- The figures and widgets in a browser at 1093 × 530 (mouse) and 360 × 740 (touch):
  - `finish()` leaves the same mob state as playing to the end.
  - Every `CH7.shape` mode keeps its rule over 200 random drags: C = B + D − A; right angles; |AD| fixed; equal legs; convex with `minSide` and `minAngle`.
  - Every `CH7.cross` lock holds.
  - `CH7.pick` with `need: 2` drops the oldest pick.
  - `family.choice` maps each anchor click to its region.
  - `CH7.readout` sum rows add up exactly.
  - Keyboard picks and moves work.

## 5. Decisions

- **D1 Scope.** Six lessons, one per source lesson, in the source's order; the chapter review is skipped. Beat counts as in section 1 (quote + 29 to 37 designed beats).
- **D2 Notation.** ∠ for an angle, ∡ for its measure, AB for a length and $\overline{AB}$ for the segment, as in Chapters 3–6. "▱ABCD" from 7.2 on (introduced in `symbol`); 7.1 writes "parallelogram" in words.
- **D3 Theorem names.** The sixteen names in section 2.2, each given where it is proved and used unchanged afterward; theorem numbers never appear. "Property" names what a parallelogram has, "Test" what proves a quadrilateral is one, matching Chapter 6's split. The Midsegment Theorem keeps the source's own name.
- **D4 Earlier names.** Earlier results are cited by the names their chapters give them (section 2.2), with periods in S.A.S., A.S.A. and S.S.S. If a built Chapter 4 or 6 lesson spells one differently, the builder uses the built spelling in these captions; that is a rename, not a change of content.
- **D5 Rectangle definition.** A rectangle is defined as equiangular (all angles equal), as the source does. Right angles come from the Rectangle Corollary, so 7.1 draws rectangles with matching arcs until `rect-guess`, and right-angle squares only after it.
- **D6 The window (7.1).** New line art from the text's description: sky outlines on the glass, a black strip behind the open pane. The open pane is drawn hinged at its outer edge and swung toward the viewer, so its outline is a trapezoid with upright parallel edges (the lesson's final answer). René Magritte is named on screen, because the source names him; the painting's title appears only in the guide, hedged.
- **D7 Confessions.** Only two lessons take something back. 7.1 `confess`: a diagonal of a dented quadrilateral can run outside it, which leads to the convex convention. 7.2 `confess`: dragging suggested the Sides Property without proving it. 7.3–7.6 take nothing back and have no confession.
- **D8 Octopus shapes (7.2).** The source's figures are lost. A is a parallelogram lying down, B is A turned a quarter turn, and C is a dented hexagon as wide and low as A; this fits the experimenters' account (an octopus compares horizontal and vertical extent). Captions state only the source's facts: in the experiments, A and C looked alike and B different. The explanation and the researchers' names are in the guide.
- **D9 The room (7.3).** Two line-art "photos" and two floor plans. The built back corners sit at 1.3 and 0.7 times the apparent distance, and the face-on back wall has upright edges 5.2 and 2.8 tall in the same ratio. The resolve is the lesson's own idea: the wall passes the Parallel-and-Equal Test only to the eye. Ames is named only in the guide.
- **D10 The portrait (7.4).** A generic face of our own design, 12 × 16 gray squares. The screen says pictures like this were made at Bell Laboratories, as the source states. The original's subject and maker are in the guide only, so no real person's likeness is imitated.
- **D11 The lost opening (7.5).** The copy lacks 7.5's opening scene and its definitions. The hook is the lesson's own closing puzzle, held until `resolve`. Bases, legs and isosceles trapezoid are defined as the surviving proofs and problems use them. No generic placeholder is used.
- **D12 Letters.** The source's letters are kept for every example (SLED, STAG, CART, BUIC, JAME, OKAY, NICE, BEST, TUA, TYE, the mirror's E, C, D, A, B). 7.2 and 7.3 share one ▱ABCD. In 7.6 the theorem's triangle is △PQR, with M, N and F, and the midpoint quadrilateral is WXYZ, with G, H, J and K. This way no letter means two things in the same lesson, and the mirror keeps its letters for the resolve.
- **D13 Characters.** The source's named students are not used. Their claims and problems appear plainly, or as "a friend's" claim, in the guides.
- **D14 Proof scope.** Each lesson proves only what its source lesson proves. 7.1: the angle sum (the one table) and the Rectangle Corollary. 7.2: the three Properties. 7.3: the four Tests. 7.4: the four theorems, plus the square as both. 7.5: the two isosceles-trapezoid theorems. 7.6: the Midsegment Theorem, plus the midpoint parallelogram by the steps the source's own guided problems give. Everything else (SLED, STAG, CART, NICE, BEST, TUA, TYE, JAME) is a computation, not a proof.
- **D15 One proof table.** Only 7.1 `proof` uses `W.proof` (6 rows). Every other proof is shown one step per beat on the figure, with its reason in the caption.
- **D16 Numbers.** The source's numbers are used as given: SLED (x = 4, 18), STAG (x = −9; 11, 22, 30, 15), CART (x = 35; 105°, 75°), JAME (10, 13, 24; perimeters 68 and 50), NICE (93°, 84°, 96°, 87°), BEST (x = 18; 70°, 124°, 56°, 110°), TUA (40°, 70°, 25, 17; 50, 34), TYE (x = −6; 34, 17), and the mirror (half your height). Coordinates and the shapes of figures with lost drawings are ours, listed in each World. Drawings are to scale within 1% (TUA's 34 : 50 is drawn as 2 sin 20° ≈ 0.684).
- **D17 Lost figures not rebuilt.** Problems whose figures are lost, and whose text alone does not fix the figure, are left out of the lessons or kept only as guide follow-ups. 7.1: the marked-figure set, the find-the-angle figures, the grid-diagonal puzzle. 7.2: the congruence-of-parallelograms figures and the tiling challenge. 7.3: the twelve marked figures and PONT/NTIA/ONAC. 7.4: TWAI, BYRO, KEAT, HUGO and the four-triangle puzzle. 7.5: FINE and PRIZ. 7.6: △TYO. 7.6 also drops △GRN in favor of the callback to the 7.5 puzzle. The one exception, 7.1 `name-it`, is drawn from its problem's own description.
- **D18 Held guesses.** The guess is held until the resolve wherever the hook's answer needs the whole lesson: 7.4 `hook-sort`, 7.5 `hook-guess`, 7.6 `hook-guess`. In 7.1 and 7.3, a fresh guess near the end (`pane-guess`, `resolve-guess`) asks the hook's question once the tools exist. In 7.2, `octo-guess` is revealed at once, because the surprise raises the lesson's question; `resolve` answers it with the properties.
- **D19 Loading.** `ch7.js` is loaded by each lesson's config, not added to `SHARED_SCRIPTS`, so `build.mjs` is untouched and other chapters' lanes cannot conflict with it.
- **D20 Readout rounding.** Angles show whole degrees and lengths one decimal. A sum row rounds with `CH7.round`, so the numbers shown add up to exactly 360° (or 180°). Every equality the lesson relies on is exact by construction, so rounding never hides or invents a match.
- **D21 Real names.** On screen: René Magritte (7.1) and Bell Laboratories (7.4), because the source's text names both. Guide only: the painting's title, Lincoln and Harmon, Ames, Sutherland and Tinbergen, Kordemsky and Gardner, Varignon, and Escher. The 7.6 teaser describes the woodcut without naming the artist, following the Chapter 3 and 4 precedent.
- **D22 Teasers.** Each teaser previews the next lesson's opening scene without answering it, and its teach line names the next lesson. 7.6's points to Chapter 8's opening woodcut: "Next chapter: Transformations."
- **D23 Quotes.** Beat 1 of every lesson is the shared quote, already in `quotes.json` under the six folder names; it is not designed here.
- **D24 Color reuse.** A color carries a second quantity only in a scene where its main role is absent, and each Colors table lists every case. 7.1's angle-sum scenes give ∠A–∠D the four pair colors. 7.4's rhombus and square sides are teal. 7.5's four puzzle pieces take one color each.
- **D25 Kites.** The source never names them, so neither does the screen. 7.4 `kite-explore` builds one only to show that perpendicular diagonals don't make a rhombus.
- **D26 The bisect question (7.5).** `bisect-guess` answers with the Diagonals Test plus "exactly one pair": a two-line argument that is the source's own true-or-false item, not a new proof.
- **D27 Family diagram.** Circles in a box, with the geometry in section 4. Squares are the overlap of the rectangle and rhombus circles. Trapezoids are disjoint from parallelograms because "trapezoid" means exactly one pair. The trapezoid circles are hidden in 7.4 and before the reveal of 7.5 `family-guess`, whose right answer is therefore the box region outside the parallelograms (`'quad'`).
- **D28 Follow-ups.** The source problems that are not used, and the friend's claims, are listed in each guide's background as follow-ups, with answers.
- **D29 Explores.** Every explore's Done rule counts something real (handles moved, degrees turned, distance traveled) and shows a counter. Explores never judge. Their After captions say what stayed the same and point to the proof that follows.
- **D30 Your-turn traps.** 7.1 Square, 7.2 x = 20, 7.3 CI = BU, 7.4 Can't tell, 7.5 x = 25, 7.6 x = 45. Each has its own explanation beat (`your-turn-why`); a ✗ appears only on these.
- **D31 Sorters.** `W.sorter` is used in 7.3 `tf-sort` (counter on, judged at once) and 7.4 `hook-sort` (counter off, judged in `resolve`). Neither colors a card red.
- **D32 Triangles in `CH7.shape`.** Mode `free` accepts three vertices, so 7.6 `mid-drag` uses the same widget as the quadrilateral explores.
- **D33 Text budgets.** Learn drafts are at most ~150 characters, teach at most 55, options at most 40, card statements at most 120, all counted. The builder runs the caption-fit tests and splits a beat rather than cut a reason.
