# Chapter 4 lessons: plan (congruent triangles)

Date: 2026-12-06. Status: plan for the builders. Every open question is decided here (section 5, "Decisions"); the owner can change any of them.

## 1. Scope

One lesson per lesson of the source's Chapter 4, in its order. The chapter names the parts of a triangle, defines congruent polygons, takes S.A.S. and A.S.A. as postulates, uses them in proofs, reads equal parts off congruent triangles, proves the Isosceles Triangle Theorem and the S.S.S. Congruence Theorem, and ends with straightedge-and-compass constructions. The chapter's summary and review are skipped.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `04-1-triangles` | Triangles | 1 + 39 |
| `04-2-congruent-polygons` | Congruent Polygons | 1 + 34 |
| `04-3-proving-triangles-congruent` | Proving Triangles Congruent | 1 + 31 |
| `04-4-proving-corresponding-parts-equal` | Proving Corresponding Parts Equal | 1 + 33 |
| `04-5-the-isosceles-triangle-theorem` | The Isosceles Triangle Theorem | 1 + 33 |
| `04-6-the-sss-congruence-theorem` | The S.S.S. Congruence Theorem | 1 + 33 |
| `04-7-constructions` | Constructions | 1 + 32 |
| `04-8-more-constructions` | More Constructions | 1 + 33 |

Every scene, example and number comes from the source lesson's opening scene, its text or its exercises, described here in our own words; every drawing and sentence is new. Where the text copy lost a figure, the figure is rebuilt only from what the text states, and the choice is listed in section 5.

Out of scope: code, commits, the eight `quotes.json` entries (the quote beat is shared and not designed here).

## 2. Rules every Chapter 4 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`.** Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S`.
- Each lesson opens with the source's own hook (**HOOK**), asks before it tells (the learner's yellow guess stays on screen beside the blue truth), names a thing only after it is on screen, says why after every rule or reveal, has one **YOUR TURN** whose tempting wrong answer gets its own caption, returns to the hook (**HOOK RESOLVED**), states what to keep (**TAKEAWAY**, always the second-to-last beat) and ends on a **TEASER** whose teach line names the next lesson.
- **CONFESSION** ("I have to confess") appears only where the lesson takes back something it drew, said or skipped: 4.1 (isosceles means *at least* two equal sides), 4.2 (a tracing may have to be turned over), 4.5 (the second triangle behind the mirror was never needed), 4.6 (one straw triangle is not a reason), 4.8 (C and D can be on the same side). 4.3, 4.4 and 4.7 have none.
- Continuous flow: no title cards or section headings inside a lesson.
- Every beat carries `guide {learn, teach, ask, answer}` and a `screens` line for the guide. This plan gives *Learn* and *Teach* for every beat; the builder writes *Ask* (the beat's question to a class) and *Answer* (what the beat shows, with its reason; for guess beats, the right answer and why, as given under *Feedback*). A beat with a second caption marks it *Learn (then)*; the guide prints the first.
- **Held guesses** (answered early, judged in the lesson's resolve beat, as in Chapter 3): 4.2 `odd-one`, 4.7 `hook-q`, 4.8 `hook-q`. The lesson keeps the guess in `S` (`ctx.ask` returns the saved value on rebuild) and the resolve beat rebuilds the widget with `setDraft(saved)`, `lock()`, then reveals.
- Guess beats show feedback after the reveal with `ctx.say(learn, teach)`; the caption depends on the pick and always gives the reason. Where a pick's explanation needs more room than one caption, the next beat (`…-why`) carries it, and its caption also depends on the pick.
- Files per lesson, as in Chapter 3: `lesson.config.json` (title = the lesson's name only), `src/figures.js` (line art and world constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/`, plus `src/<topic>.js` for pure maths where noted (unit-tested).

### 2.2 Notation and names (used the same way in all eight lessons)

- Triangle △ABC; vertices A, B, C; segment $\overline{AB}$, its length AB (no bar); angle ∠A (one letter when only one angle of the figure sits at A, else ∠CAB); its measure ∡A, as in Chapters 2–3. Equal angles are written ∡A = ∡D. Congruent ≅; correspondence ↔ ("ABC ↔ FED"); perpendicular ⊥; betweenness A-B-C.
- Postulates and theorems keep one wording and one name everywhere (statement on screen, name in captions and reasons):
  - **S.A.S. Postulate** (S.A.S. Congruence Postulate): If two sides and the included angle of one triangle are equal to two sides and the included angle of another triangle, the triangles are congruent.
  - **A.S.A. Postulate** (A.S.A. Congruence Postulate): If two angles and the included side of one triangle are equal to two angles and the included side of another triangle, the triangles are congruent.
  - **Third Triangle Theorem**: Two triangles congruent to a third triangle are congruent to each other.
  - **Isosceles Triangle Theorem**: If two sides of a triangle are equal, the angles opposite them are equal.
  - **Isosceles Triangle Converse**: If two angles of a triangle are equal, the sides opposite them are equal.
  - Corollaries: "If a triangle is equilateral, it is also equiangular." "If a triangle is equiangular, it is also equilateral." (no extra names)
  - **S.S.S. Congruence Theorem** ("S.S.S." in reasons): If the three sides of one triangle are equal to the three sides of another triangle, the triangles are congruent.
  - **Equidistant Points Theorem**: In a plane, two points each equidistant from the endpoints of a segment determine the perpendicular bisector of the segment.
- Proof reasons (≤ 60 characters, as `W.proof` requires) reuse the names the earlier lessons gave: Given; Reflexive property; Symmetric property; Transitive property; Substitution; Addition property; Definition of midpoint; Definition of angle bisector; Definition of perpendicular; Definition of bisect; Definition of equilateral; Definition of equiangular; Vertical Angle Theorem; Four Right Angles Theorem; Equal Right Angles Theorem; Equal Pair Theorem; Betweenness of Rays Theorem; Protractor Postulate; Ruler Postulate; Two points determine exactly one line; S.A.S. Postulate; A.S.A. Postulate; S.S.S. Theorem; Third Triangle Theorem; Isosceles Triangle Theorem; and, for reading parts off congruent triangles, **Corresponding parts of congruent triangles are equal** (52 characters; never abbreviated on screen).

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF`; muted `#888888` (construction arcs, tracings, idle marks, "?"); the learner's guess `#FFFF00`; truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗.

Chapter convention for equal parts (every lesson from 4.2 on; 4.1 has its own table): a pair (or set) of equal parts is one quantity, so it gets one color and its matching marks.

| Pair | Color | Mark |
| --- | --- | --- |
| 1st pair of equal sides | gold `#F0AC5F` | 1 tick |
| 2nd pair of equal sides | pink `#EE8FC6` | 2 ticks |
| 3rd pair of equal sides (a shared side, when it is the third pair) | violet `#8C93F5` (captions say "violet") | 3 ticks |
| 1st pair of equal angles | teal `#5CD0B3` | 1 arc |
| 2nd pair of equal angles | lavender `#C08CE8` | 2 arcs |
| 3rd pair of equal angles | white | 3 arcs |
| right angles | white square | — |

Marks are drawn in the pair's color; the side or arc itself turns that color too. Each lesson's table below says which quantity holds which color in that lesson.

### 2.4 Judging

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on the "your turn" beat** (`markWrong: true`).
- Estimates (4.7 `seg-guess`) are judged with a tolerance and never marked wrong.

### 2.5 Text budgets

- Learn captions (after-reveal captions included): at most 2 lines at 1093 px and 3 at 360 px; drafted here at **≤ 140 characters** (KaTeX counted as rendered). Builders run the caption-fit tests and split a beat rather than cut an explanation.
- Teach directions: one line at 1093 px, **≤ 55 characters**, directions or a neutral label only.
- `W.options` texts ≤ 70 characters (short ones preferred); sorter cards ≤ 70.
- Directions name the object and the action and describe the control by its look ("Tap one of the three white sides of the triangle", "Drag the white dot at C"), and every direction that commits a guess ends with ", then the › arrow" where it fits.

### 2.6 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (options, sorter, proof table) return insets; each beat frames its world figure with them (`ctx.frame(region, { insets })`).
- Figures are world figures; labels, ticks, arcs and hit areas are sized in px × `uiScale`, so they stay legible when the camera zooms out. Coordinates below are world units, y up.
- `check.config.mjs` `figure` is the beat's world region while a world figure is on stage, else `null`.

### 2.7 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing. No copy of the source's photographs, cartoons, prints or figures: the star solid, the tiling, the canyon, the mirror, the kite, the tools are redrawn from what the text says.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments. The source's named characters (a student named after an obtuse angle, one after an acute angle) are never used: their questions are asked by "a friend" or asked plainly. Real people from the hooks may be named (Louis Poinsot, Lewis Carroll, Alexander Graham Bell, Euclid); the artist of the lizard print is described, not named, on screen (as Chapter 3 did with its print), and named only in the guide's background.
- No proofs beyond what the source lesson itself does. 4.3 gives the two example proofs; 4.4 the canyon proof, and the outline of the Third Triangle Theorem from the lesson's own exercise; 4.5 the Isosceles Triangle Theorem and its corollary, and a one-beat sketch of the converse from the lesson's own exercise; 4.6 the S.S.S. proof; 4.7 the "why" of the angle and triangle copies; 4.8 the Equidistant Points Theorem (both cases) and the "why" of the two bisections. Anything further goes in the guide's background.
- US spelling everywhere a person reads.

### 2.8 How each lesson below is written

- **From the source**: what the lesson borrows, in our words.
- **Arc**: hook and where it is resolved; confession (or "none"); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors** and **World coordinates** (only what the builder cannot derive).
- **Beats**: id, tag (HOOK, CONFESSION, YOUR TURN, HOOK RESOLVED, TAKEAWAY, TEASER, GUESS, EXPLORE, HELD GUESS), *Screen* (what is on stage and how it animates), *Learn*, *Teach*. Guess and explore beats add *Do* (what the learner taps, drags or chooses), *Judge*, *Check* (a right and a wrong action for `check.config.mjs`) and *Feedback* (one caption per choice, each giving the reason).
- **Interactions** table, then **Teacher's guide** (concepts and how they are covered, examples, where students go wrong, background).
- Checker selectors: `W.options` choices are `[data-opt="<id>"]`; `CH4.pick` parts are `[data-part="<id>"]` (sides by two letters in the figure's own order, e.g. `BC`; angles by vertex letter, e.g. `B`, or by three letters where one letter is ambiguous, e.g. `CAB`); sorter cards and bins `[data-card="<id>"]`, `[data-bin="<id>"]`; drags in world coordinates with `h.drag(from, to)`.

## 3. The lessons

### 3.1 Triangles (`04-1-triangles`)

**From the source.** A star-shaped solid, the great icosahedron, found in 1809 by Louis Poinsot (Euclid never saw it); its edges outline many triangles, most scalene, some isosceles, some equilateral. The definitions: triangle, the △ symbol, vertices, sides, angles, included and opposite parts; scalene, isosceles (at least two equal sides), equilateral; acute, right, obtuse, equiangular; legs of an isosceles triangle with exactly two equal sides; legs and hypotenuse of a right triangle. Exercise scenes: △FEB with no equal sides (sides that include ∠F, angle opposite $\overline{EF}$); △JAN with JA = JN (its legs); △MAY with a right angle at Y (its hypotenuse); "is every equilateral triangle isosceles, every isosceles triangle equilateral?"; the three drawing recipes △OCT (∡O = 60°, OT = 3 cm, ∡T = 95°), △NOV (NV = 3 cm, ∡V = 60°, VO = 3 cm), △DEC (∡D = 95°, DC = 3 cm, ∡C = 60°), with the questions how many parts each needed and which two triangles match.

**Arc.**
- Hook (2–3): the star solid and three of its triangle shapes; how would you say how they differ? Resolved at 38: the new words name them.
- Confession (20): "isosceles" was first said as "two equal sides"; the definition says *at least* two.
- Your turn (35): which two recipes give the same triangle; tempting wrong answer △OCT and △NOV (they share a 60° angle and a 3 cm side), explained at 36.
- Takeaway (39) on screen; teaser (40) points to the lizard print of the next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| the angle(s) in focus | teal `#5CD0B3` |
| the side(s) in focus | violet `#8C93F5` |
| the part related to them (the included or the opposite part) | pink `#EE8FC6` |
| equal sides (and their ticks) | gold `#F0AC5F` |
| recipes (34–37): the 3 cm length | gold; the 60° angle teal; the 95° angle lavender `#C08CE8` |
| right-angle squares | white |

**World coordinates.**
- Star solid: the 12 points (0, ±1, ±φ), (±1, ±φ, 0), (±φ, 0, ±1) with φ = (1+√5)/2; the 30 edges join points at distance 2φ. Projected orthographically, scaled so its radius is 2.6, turning 8°/s about a tilted axis, centered (−4, 0) on wide screens and (0, 2.2) on narrow ones. The three pieces sit at its right (wide) or below it (narrow), each about 2.4 tall.
- △ABC: A (−3, −1.5), B (3.5, −1.5), C (0.8, 2.6) (angles about 47°, 57°, 76°; sides AB 6.5, BC 4.9, CA 5.6).
- △DEF: D (−2, −1.5), E (0, 2.5), F (2, −1.5) (DE = EF ≈ 4.47, DF = 4).
- △GHI: equilateral, side 4, base on y = −1.5, centered on x = 0.
- △FEB: F (−3.5, −1), E (3.5, −1), B (−1.5, 0.9) (∡F ≈ 43.5°, ∡E ≈ 20.8°, ∡B ≈ 115.7°).
- △JAN: J (0, 3), A (−2.2, −1.5), N (2.2, −1.5).
- △MAY: Y (−2, −1.5), M (−2, 2.5), A (3, −1.5).
- Recipes at 1 cm = 0.6 world units, bases on y = −2: △OCT with O (−7.2, −2), T (−5.4, −2), C (−5.08, 1.67) (OC ≈ 4.24, i.e. 7.07 cm); △NOV equilateral with side 1.8, N at (−0.9, −2), V at (0.9, −2); △DEC drawn as its recipe reads, D (3.6, −2), C (5.4, −2), E the crossing of the 95° ray from D and the 60° ray from C (a mirror image of △OCT). Wide only; on narrow screens the three stack vertically 4 units apart.

**Beats.**

**2 `solid`** · HOOK
- Screen: the star solid draws on edge by edge (`LaggedStart`, 30 edges, 2 s) and keeps turning slowly; "1809" fades in beside it.
- Learn: "In 1809 Louis Poinsot found this star-shaped solid; Euclid never saw it. Its edges outline many triangles, but not all alike."
- Teach: "Watch the star-shaped solid turn"

**3 `pieces`**
- Screen: three triangle shapes lift out beside the solid (copies, not placed on it), unlabeled: a scalene one, one with two equal sides, one with three.
- Learn: "Here are three of its triangle shapes. How would you tell a friend how they differ, without showing a picture?"
- Teach: "Compare the three triangles beside the solid"

**4 `polygon`**
- Screen: solid and two pieces fade; the scalene piece grows into △ABC (unlabeled), its three segments re-drawing end to end until the figure closes.
- Learn: "A polygon is a closed figure made of segments joined end to end. A triangle is a polygon with exactly three sides."
- Teach: "Watch the three segments close up"

**5 `name`**
- Screen: dots and labels A, B, C pop at the corners (stagger); "△ABC" writes above.
- Learn: "Its corners are its vertices. We name it by them: △ABC, read 'triangle ABC'. The letters can come in any order."
- Teach: "Read the name △ABC"

**6 `sides`**
- Screen: $\overline{AB}$, $\overline{BC}$, $\overline{CA}$ flash white-bright in turn, each with its name.
- Learn: "Its sides are the three segments $\overline{AB}$, $\overline{BC}$ and $\overline{CA}$."
- Teach: "Watch each side light up"

**7 `angles`**
- Screen: an arc draws at each vertex in turn, with ∠A, ∠B, ∠C.
- Learn: "Its angles are ∠A, ∠B and ∠C. One letter is enough here, because only one angle of the figure sits at each vertex."
- Teach: "Watch an arc draw at each vertex"

**8 `six`**
- Screen: a tally "3 sides + 3 angles = 6 parts" builds as the sides and arcs pulse.
- Learn: "Three sides and three angles: every triangle has six parts. Later we'll compare triangles part by part."
- Teach: "Count the six parts"

**9 `included-side`**
- Screen: ∠A and ∠B teal; $\overline{AB}$ turns pink, a bracket under it.
- Learn: "$\overline{AB}$ runs from ∠A to ∠B. We say it is included between ∠A and ∠B: it lies between them."
- Teach: "Watch side AB join angles A and B"

**10 `included-angle`**
- Screen: $\overline{AB}$ and $\overline{AC}$ violet; ∠A turns pink.
- Learn: "Likewise ∠A is included between $\overline{AB}$ and $\overline{AC}$: those two sides form it."
- Teach: "Watch sides AB and AC form angle A"

**11 `opposite`**
- Screen: ∠C teal; a dashed arrow crosses the triangle from C to $\overline{AB}$, which turns pink.
- Learn: "$\overline{AB}$ doesn't touch ∠C at all; it lies across the triangle. We say $\overline{AB}$ is opposite ∠C, and ∠C is opposite $\overline{AB}$."
- Teach: "Watch the arrow cross from C to AB"

**12 `opp-guess`** · GUESS
- Screen: marks cleared; ∠A teal; the three sides become tappable.
- Learn: "Which side is opposite ∠A? Tap it."
- Teach: "Tap one side of the triangle, then the › arrow"
- Do: tap one of the three sides (`CH4.pick`, need 1). Judge: right `BC`. After the reveal $\overline{BC}$ is drawn blue, the pick stays yellow.
- Check: right `h.clickSel('[data-part="BC"]')`; wrong `h.clickSel('[data-part="AB"]')`.
- Feedback — BC: "Yes: $\overline{BC}$ is the one side that doesn't touch A. It lies across the triangle from ∠A." · AB: "$\overline{AB}$ starts at A, so it helps form ∠A. The opposite side is the one that misses A: $\overline{BC}$." · CA: "$\overline{CA}$ ends at A, so it helps form ∠A. The opposite side is the one that misses A: $\overline{BC}$."

**13 `pairs`**
- Screen: three opposite pairs flash in turn, each in teal and pink: ∠A with $\overline{BC}$, ∠B with $\overline{CA}$, ∠C with $\overline{AB}$.
- Learn: "Each angle has exactly one opposite side, the one that misses its vertex. So a triangle's six parts form three opposite pairs."
- Teach: "Watch the three opposite pairs flash"

**14 `feb`** · GUESS
- Screen: △ABC slides off; △FEB draws on with labels; ∠F teal.
- Learn: "A new triangle, △FEB. Which two sides include ∠F? Tap both."
- Teach: "Tap two sides of the triangle, then the › arrow"
- Do: tap two sides (`CH4.pick`, need 2). Judge: right {FE, FB}.
- Check: right `h.clickSel('[data-part="FE"]'); h.clickSel('[data-part="FB"]')`; wrong `h.clickSel('[data-part="FE"]'); h.clickSel('[data-part="EB"]')`.
- Feedback — FE + FB: "Right: $\overline{FE}$ and $\overline{FB}$ both start at F and form ∠F, so they include it." · any pick with EB: "$\overline{EB}$ doesn't reach F, so it can't form ∠F; it is opposite ∠F. The two sides that meet at F are $\overline{FE}$ and $\overline{FB}$."

**15 `feb-opp`** · GUESS
- Screen: $\overline{EF}$ violet; the three angles become tappable.
- Learn: "Now the other way round: which angle is opposite $\overline{EF}$? Tap it."
- Teach: "Tap one angle of the triangle, then the › arrow"
- Do: tap one angle (`CH4.pick`, need 1). Judge: right `B`.
- Check: right `h.clickSel('[data-part="B"]')`; wrong `h.clickSel('[data-part="E"]')`.
- Feedback — B: "Yes: B is the only vertex not on $\overline{EF}$, so ∠B faces it across the triangle." · E: "∠E sits at an end of $\overline{EF}$, so $\overline{EF}$ helps form it. The opposite angle is at the vertex off that side: ∠B." · F: "∠F sits at an end of $\overline{EF}$, so $\overline{EF}$ helps form it. The opposite angle is at the vertex off that side: ∠B."

**16 `scalene`**
- Screen: △ABC returns; each side gets its length (6.5, 4.9, 5.6) in white.
- Learn: "Triangles also get names from their sides. No two sides of △ABC are equal, and a triangle like that is called scalene."
- Teach: "Compare the three side lengths"

**17 `isosceles`**
- Screen: △DEF draws beside it; $\overline{DE}$ and $\overline{EF}$ turn gold with one tick each.
- Learn: "△DEF has two equal sides; matching ticks mark equal lengths, as before. A triangle with two equal sides is called isosceles."
- Teach: "Look at the matching ticks on △DEF"

**18 `equilateral`**
- Screen: △GHI draws; all three sides gold with one tick each.
- Learn: "In △GHI all three sides are equal. A triangle with all three sides equal is called equilateral."
- Teach: "Look at the ticks on all three sides"

**19 `iso-guess`** · GUESS
- Screen: △GHI centered; Yes / No below.
- Learn: "Is △GHI isosceles, too?"
- Teach: "Choose Yes or No, then the › arrow"
- Do: `W.options` (yes, no). Judge: right `yes`.
- Check: right `h.clickSel('[data-opt="yes"]')`; wrong `h.clickSel('[data-opt="no"]')`.
- Feedback — yes: "Yes. Pick any two of its sides: they're equal. So it has two equal sides, which is what isosceles asks for." · no: "Tempting, since it has three, not two. But any two of its sides are equal, and two equal sides is what isosceles asks for."

**20 `confess`** · CONFESSION
- Screen: the sentence "A triangle with two equal sides is called isosceles." returns; a caret inserts "at least" before "two", in blue.
- Learn: "I have to confess: I was loose. The definition says at least two equal sides, so every equilateral triangle is isosceles, too."
- Teach: "Watch 'at least' join the definition"

**21 `side-defs`**
- Screen: three definitions stack beside small copies of △ABC, △DEF, △GHI: "scalene iff no two sides are equal", "isosceles iff at least two sides are equal", "equilateral iff all three sides are equal".
- Learn: "The three names by sides. 'Iff' works both ways, as before: a triangle with no equal sides is scalene, and a scalene one has none."
- Teach: "Read the three definitions"

**22 `rev-guess`** · GUESS
- Screen: definitions shrink to the top; the three small triangles stay.
- Learn: "Turn it around: must an isosceles triangle be equilateral?"
- Teach: "Choose Yes or No, then the › arrow"
- Do: `W.options` (yes, no). Judge: right `no`.
- Check: right `h.clickSel('[data-opt="no"]')`; wrong `h.clickSel('[data-opt="yes"]')`.
- Feedback — no: "Right: △DEF is isosceles, but its third side is shorter, so it isn't equilateral." · yes: "△DEF is isosceles with just two equal sides; its third side differs. So isosceles doesn't force equilateral."

**23 `angle-kinds`**
- Screen: three single angles side by side: 40° (arc), 90° (square), 130° (arc), each with its name.
- Learn: "Triangles also get names from their angles. Recall: an acute angle is less than 90°, a right angle is 90°, and an obtuse one is more."
- Teach: "Recall the three kinds of angle"

**24 `explore-angles`** · EXPLORE
- Screen: △ABC with live measures at all three vertices (white); the largest angle's arc is teal; a white handle at C; a counter "Found: 0 of 2" with the two targets "an obtuse angle", "a right angle".
- Learn: "Drag C around. Can you give the triangle an obtuse angle? A right angle? Watch all three measures as you go."
- Learn (then): "Found both. Moving one vertex changes all three angles, so the angles decide which kind of triangle it is."
- Teach: "Drag the white dot at C to make each kind"
- Do: `W.dragPoint` at C, bounds x ∈ [−6, 6], y ∈ [0.3, 4]. While dragging, an angle within 2.5° of 90° snaps to exactly 90° and shows a white square. A target counts when a release leaves an obtuse angle, or a right angle. Judge: done when both targets are found.
- Check: right `h.drag([0.8, 2.6], [-3.5, 1.2]); h.drag([-3.5, 1.2], [-3, 2.5])`; wrong `h.drag([0.8, 2.6], [0.5, 3.5])` (still acute; stays locked).

**25 `angle-defs`**
- Screen: three small triangles: the original △ABC, a right one (C at (−3, 2.5)), an obtuse one (C at (−3.5, 1.2)); definitions under each.
- Learn: "A triangle is acute iff all its angles are acute, right iff it has a right angle, obtuse iff it has an obtuse angle."
- Teach: "Read the three names by angles"

**26 `acute-all`**
- Screen: "all three" under acute and "one" under right and obtuse flash; the obtuse triangle's two acute angles glow.
- Learn: "Acute needs all three angles acute; right or obtuse needs just one such angle. So this obtuse triangle still has two acute angles."
- Teach: "Compare 'all three' with 'one'"

**27 `equiangular`**
- Screen: △GHI with three matching teal arcs and "60°" at each.
- Learn: "One more name: a triangle is equiangular iff all three of its angles are equal, like △GHI here."
- Teach: "Look at the three matching arcs"

**28 `kind-guess`** · GUESS
- Screen: △FEB returns with its three measures (43.5°, 20.8°, 115.7°, rounded to whole degrees).
- Learn: "Which name does △FEB get from its angles?"
- Teach: "Choose a name, then the › arrow"
- Do: `W.options` (acute, right, obtuse). Judge: right `obtuse`.
- Check: right `h.clickSel('[data-opt="obtuse"]')`; wrong `h.clickSel('[data-opt="acute"]')`.
- Feedback — obtuse: "Yes: ∠B measures about 116°, more than 90°. One obtuse angle makes the triangle obtuse." · acute: "∠F and ∠E are acute, but acute needs all three. ∠B is about 116°, so △FEB is obtuse." · right: "No angle is exactly 90°, and ∠B is about 116°. One obtuse angle makes △FEB obtuse."

**29 `two-words`**
- Screen: "scalene" and "obtuse" write under △FEB.
- Learn: "Every triangle gets two names, one from its sides and one from its angles. △FEB is a scalene obtuse triangle."
- Teach: "Read both names of △FEB"

**30 `legs`**
- Screen: △DEF; "leg" labels on $\overline{DE}$ and $\overline{EF}$ (gold).
- Learn: "When an isosceles triangle has exactly two equal sides, those two sides are called its legs."
- Teach: "Look at the two legs of △DEF"

**31 `jan`** · GUESS
- Screen: △JAN draws, JA and JN with gold ticks.
- Learn: "In △JAN, JA = JN. Tap its legs."
- Teach: "Tap two sides of the triangle, then the › arrow"
- Do: `CH4.pick`, need 2 sides. Judge: right {JA, JN}.
- Check: right `h.clickSel('[data-part="JA"]'); h.clickSel('[data-part="JN"]')`; wrong `h.clickSel('[data-part="JA"]'); h.clickSel('[data-part="AN"]')`.
- Feedback — JA + JN: "Yes: $\overline{JA}$ and $\overline{JN}$ are the equal sides, marked by the ticks, so they're the legs." · any pick with AN: "$\overline{AN}$ has no tick; it isn't equal to the others. The legs are the two equal sides, $\overline{JA}$ and $\overline{JN}$."

**32 `right-parts`**
- Screen: the right triangle from 25 returns, right angle at A (square); its two legs violet with "leg", the third side pink with "hypotenuse".
- Learn: "A right triangle's parts have names too: the two sides that include the right angle are its legs; the side opposite it is the hypotenuse."
- Teach: "Find the legs and the hypotenuse"

**33 `may`** · GUESS
- Screen: △MAY draws, a white square at Y.
- Learn: "In △MAY, ∠Y is a right angle. Tap the hypotenuse."
- Teach: "Tap one side of the triangle, then the › arrow"
- Do: `CH4.pick`, need 1 side. Judge: right `MA`.
- Check: right `h.clickSel('[data-part="MA"]')`; wrong `h.clickSel('[data-part="MY"]')`.
- Feedback — MA: "Yes: $\overline{MA}$ is the side opposite the right angle at Y, so it's the hypotenuse." · MY: "$\overline{MY}$ starts at Y, so it helps form the right angle: it's a leg. The hypotenuse is opposite Y: $\overline{MA}$." · YA: "$\overline{YA}$ starts at Y, so it helps form the right angle: it's a leg. The hypotenuse is opposite Y: $\overline{MA}$."

**34 `recipes`**
- Screen: three cards write in: "△OCT: ∡O = 60°, OT = 3 cm, ∡T = 95°", "△NOV: NV = 3 cm, ∡V = 60°, VO = 3 cm", "△DEC: ∡D = 95°, DC = 3 cm, ∡C = 60°", each length gold, 60° teal, 95° lavender. No triangles yet.
- Learn: "Three recipes. Each gives just three parts of a triangle, enough to draw it with a ruler and a protractor."
- Teach: "Read the three recipes"

**35 `your-turn`** · YOUR TURN
- Screen: the cards stay; four choices below.
- Learn: "Your turn. Two of these recipes make the same triangle, same size and same shape. Which two?"
- Teach: "Choose a pair, then the › arrow"
- Do: `W.options` (oct-nov "△OCT and △NOV", oct-dec "△OCT and △DEC", nov-dec "△NOV and △DEC", none "No two match"), `markWrong: true`. Judge: right `oct-dec`. After the reveal each recipe draws itself (side first, then the two angle rays, which meet), and a copy of △DEC slides, turns over and lands exactly on △OCT (`moveOnto`, order `CED`).
- Check: right `h.clickSel('[data-opt="oct-dec"]')`; wrong `h.clickSel('[data-opt="oct-nov"]')`.
- Feedback — oct-dec: "Yes. Each has a 3 cm side with a 60° angle at one end and a 95° angle at the other. Different letters, same triangle." · oct-nov: "Close: they share a 60° angle and a 3 cm side. But watch the third part; the next step lays one on the other." · nov-dec: "△NOV's 60° angle sits between two 3 cm sides, and it has no 95° angle; △DEC does. They can't match." · none: "The letters and the order differ, but △DEC's 3 cm side lies between 60° and 95°, just like △OCT's. Those two match."

**36 `your-turn-why`**
- Screen: a copy of △NOV moves onto △OCT with V on O and N on T: the 60° corner and the 3 cm side coincide, but its third vertex stops well short of C on $\overline{OC}$ (1.8 of 4.24 units). Then △DEC's copy settles on △OCT again.
- Learn (picked oct-nov): "They share a 60° angle and a 3 cm side, but △OCT's third part is a 95° angle while △NOV's is another 3 cm side. Different triangles."
- Learn (any other pick): "In △OCT and △DEC, the 3 cm side lies between the 60° and the 95° angles. Same parts in the same places: same triangle."
- Teach: "Watch △NOV laid on △OCT"

**37 `three-parts`**
- Screen: the three cards; "3 of 6 parts" counts up beside each.
- Learn: "Each recipe named only three of the six parts, yet it fixed a whole triangle. Which three are enough is a question for the next lessons."
- Teach: "Count the parts in each recipe"

**38 `resolve`** · HOOK RESOLVED
- Screen: the star solid returns turning, with the three pieces; names write under them: "scalene, acute", "isosceles, acute", "equilateral, equiangular".
- Learn: "Back to the star. Now we can say how its triangles differ: one is scalene, one isosceles, one equilateral, each named by its sides."
- Teach: "Read the names under the three triangles"

**39 `takeaway`** · TAKEAWAY
- Screen: on screen: "Six parts: three sides, three angles. By sides: scalene, isosceles, equilateral. By angles: acute, right, obtuse."
- Learn: "A triangle has six parts. Its sides make it scalene, isosceles or equilateral; its angles make it acute, right or obtuse."
- Teach: "Read the takeaway"

**40 `teaser`** · TEASER
- Screen: a strip of identical line-art lizards (our own simple outline) slides in, filling the width.
- Learn: "Next: a famous print in which identical lizards cover a whole plane. What does it take for two shapes to be exact copies?"
- Teach: "Next: Congruent Polygons"

**Interactions.**

| Beat | Widget | Right | Wrong |
| --- | --- | --- | --- |
| 12 opp-guess | `CH4.pick` (sides, need 1) | BC | AB |
| 14 feb | `CH4.pick` (sides, need 2) | FE + FB | FE + EB |
| 15 feb-opp | `CH4.pick` (angles, need 1) | B | E |
| 19 iso-guess | `W.options` | yes | no |
| 22 rev-guess | `W.options` | no | yes |
| 24 explore-angles | `W.dragPoint` (explore, 2 targets) | drag C to (−3.5, 1.2), then to (−3, 2.5) | drag C to (0.5, 3.5) |
| 28 kind-guess | `W.options` | obtuse | acute |
| 31 jan | `CH4.pick` (sides, need 2) | JA + JN | JA + AN |
| 33 may | `CH4.pick` (sides, need 1) | MA | MY |
| 35 your-turn | `W.options`, markWrong | oct-dec | oct-nov |

**Teacher's guide.**
- Concepts and coverage: triangle and its six parts (4–8); included and opposite parts (9–15); names by sides (16–22), with the "at least two" point made through a guess and a confession (19–20); names by angles (23–28), with an explore that makes each kind; two names per triangle (29); legs of an isosceles triangle and of a right triangle, hypotenuse (30–33); three parts can fix a triangle (34–37).
- Examples: the star solid; △ABC, △DEF, △GHI; △FEB; △JAN; △MAY; the recipes for △OCT, △NOV, △DEC.
- Where students go wrong: calling a side that touches an angle "opposite"; reading "isosceles" as "exactly two"; thinking an obtuse triangle can't have acute angles; calling the hypotenuse a leg; matching recipes by their letters or the order of the parts instead of by where each part sits; thinking two shared parts mean a match.
- Background: the great icosahedron is one of the four regular star polyhedra; Poinsot described it in 1809. Its 20 faces are large equilateral triangles that pass through one another, so the triangles seen on its surface are pieces of those faces, which is why many different shapes appear. △DEC is a mirror image of △OCT; the next lesson shows why a turned-over copy still counts. The recipes for △OCT and △DEC are angle-side-angle and △NOV's is side-angle-side, which the next lesson takes as postulates.

### 3.2 Congruent Polygons (`04-2-congruent-polygons`)

**From the source.** A famous print in which identical reptiles fit together to cover the plane; each reptile can be treated as a polygon with 50 vertices; a tracing of one fits exactly on any other, pairing each vertex A with a vertex A′. The definition of congruent polygons; a tracing of △ABC that must be turned over to fit △DEF, pairing A with F, B with E, C with D, written ABC ↔ FED and △ABC ≅ △FED, with its six equations; matching tick marks and arcs; the S.A.S. and A.S.A. postulates. Exercise scenes: △CAS and △HEW with ∡S = ∡W, ∡A = ∡E, AS = EW; "six pairs or three?"; PI = PE with $\overline{PN}$ bisecting ∠IPE (S.A.S. through the shared side PN); seven congruent reptiles of which one is a mirror image.

**Arc.**
- Hook (2–3): a tiling of identical tiles; a held guess: which of seven tiles is not like the others? Resolved at 32–33: the odd one is a mirror image, and it is still congruent.
- Confession (13): the lesson said a tracing slides and turns; it may also have to be turned over.
- Your turn (30): is △PIN ≅ △PEN, and why; tempting wrong answer "Can't tell: only two pairs are marked", explained at 31 (the shared side).
- Takeaway (34) on screen; teaser (35) shows S.A.S. in other languages.

**Colors.**

| Quantity | Color |
| --- | --- |
| tracings | dashed `#888888`, fill `#888888` at 0.12 |
| 1st / 2nd / 3rd pair of equal sides | gold / pink / violet (1 / 2 / 3 ticks) |
| 1st / 2nd / 3rd pair of equal angles | teal / lavender / white (1 / 2 / 3 arcs) |
| hinge explore (21–23): the 3-unit side, the 4-unit side, the angle between, the third side | gold, pink, teal, dashed white |
| A.S.A. explore (25–26): the side, ∠A, ∠B | gold, teal, lavender |

**World coordinates.**
- Tile (in `src/tile.js`, unit-tested): start from a regular hexagon of circumradius 1.8 centered at the origin, vertices at 0°, 60°, …, 300°. Replace edges 1, 2, 3 (counterclockwise from the vertex at 0°) by polylines with 7, 7 and 8 interior points, each offset at right angles to its edge by a fixed irregular list of amounts within ±0.3; replace edges 4, 5, 6 by the same polylines moved across the hexagon (edge 1 moved by −(2.7, 1.559), and so on) and run backward. That gives 6 + 2·22 = 50 vertices. Tests: the outline is simple, has 50 vertices, tiles by the translations (2.7, 1.559) and (0, 3.118), and is not congruent to its mirror image by any turn (so the odd tile is truly odd).
- Tiling (2): the lattice above, filling the frame, drawn from the center outward.
- Seven tiles (3, 32–33): centers (0, 0), (0, 4.6), (3.98, 2.3), (3.98, −2.3), (0, −4.6), (−3.98, −2.3), (−3.98, 2.3), turned by 0°, 60°, 200°, 25°, 140°, 300°, 95°; the tile at (3.98, −2.3) is the mirror image. Region x ∈ [−6.4, 6.4], y ∈ [−7, 7] on every screen.
- △ABC: A (−6, −1.5), B (−1.8, −1.5), C (−5.2, 2.2) (∡A ≈ 78°, ∡B ≈ 47°, ∡C ≈ 55°). △FED: reflect △ABC in the y-axis (A → F, B → E, C → D), then turn it 15° counterclockwise about (4, 0).
- Hinge (21–23): vertex A (−2, −1.5); gold side 3 at heading 0°; pink side 4, heading 15°–150°, starting at 50°.
- A.S.A. explore (25–26): A (−2.5, −1.5), B (2.5, −1.5); teal ray from A at 40°; lavender ray from B, heading 95°–175°, starting at 120° (∡B = 180° − heading); C is where the rays cross (`CH4.rayX`).
- △CAS: S (−6.5, −1.5), A (−2.5, −1.5), C (−5, 1.8). △HEW: its half-turn about (0, 0.2): W (6.5, 1.9), E (2.5, 1.9), H (5, −1.4).
- Your turn: P (0, 2.5), I (−2.5, 0), E (2.5, 0), N (0, −2).

**Beats.**

**2 `tiling`** · HOOK
- Screen: the tiling draws outward from the center, tile by tile (`LaggedStart`, quintic), white outlines.
- Learn: "A famous print shows lizards fitting together to cover a whole plane, every lizard the same. Here is a tiling made the same way."
- Teach: "Watch the tiles fill the plane"

**3 `odd-one`** · HELD GUESS
- Screen: seven tiles lift out of the tiling into a flower, each turned differently; the rest fades.
- Learn: "Seven tiles lifted out. One of them is not like the other six. Which one? Tap it; we'll test your pick at the end."
- Teach: "Tap one of the seven tiles, then the › arrow"
- Do: `W.choice` over the seven tiles (hit = the filled outline). Judge: held; stored in `S.oddPick`, judged at 32 (right: the tile at (3.98, −2.3)). No reveal now; after commit the caption says "Saved. We'll come back to it."
- Check: right `h.tapWorld([3.98, -2.3])`; wrong `h.tapWorld([0, 0])`.

**4 `polygon-50`**
- Screen: one tile alone, large; its 50 vertices dot in around the outline with a counter running to 50.
- Learn: "Each tile is a polygon. Count its corners: 50. Checking that two such tiles match corner by corner sounds like hard work."
- Teach: "Watch the 50 vertices appear"

**5 `trace`**
- Screen: a second tile appears, turned; a dashed tracing peels off the first, slides and turns, and settles exactly on the second.
- Learn: "Here's an easier way. Trace one tile on thin paper. Slide and turn the tracing, and it fits the other exactly."
- Teach: "Watch the tracing land on the second tile"

**6 `correspond`**
- Screen: vertex A on the first tile and the vertex it landed on, A′, flash with a dashed link; two more pairs follow.
- Learn: "Each vertex lands on a vertex: A lands on A′. Pairing vertices this way is a correspondence, written A ↔ A′."
- Teach: "Watch A pair with A′"

**7 `parts-equal`**
- Screen: one side of each tile turns gold with a tick; one angle of each turns teal with an arc.
- Learn: "Because the tracing fits, each side equals the side it lands on, and each angle the angle. Matched parts are called corresponding."
- Teach: "Watch a side and an angle match"

**8 `congruent-def`**
- Screen: the definition writes on: "Two polygons are congruent iff there is a correspondence between their vertices that makes all corresponding sides and angles equal."
- Learn: "Two polygons are congruent iff some correspondence of their vertices makes every pair of corresponding sides and angles equal."
- Teach: "Read the definition of congruent"

**9 `two-tri`**
- Screen: tiles fade; △ABC (left) and △FED (right, labels D, E, F) draw on.
- Learn: "Now two triangles. Is △DEF an exact copy of △ABC? Trace △ABC and try to make the tracing fit."
- Teach: "Compare the two triangles"

**10 `slide-fails`**
- Screen: a tracing of △ABC slides to △DEF and turns back and forth through three tries; each time one vertex lands well off (a gray "×" at the miss, not a red one).
- Learn: "Slide it, turn it: it never fits. However it turns, one vertex lands off its target."
- Teach: "Watch the tracing miss"

**11 `fit-guess`** · GUESS
- Screen: the tracing rests beside △DEF; three choices.
- Learn: "What could make the tracing fit?"
- Teach: "Choose an option, then the › arrow"
- Do: `W.options` (stretch "Stretch the tracing a little", flip "Turn the tracing over", none "Nothing: they aren't copies"). Judge: right `flip`.
- Check: right `h.clickSel('[data-opt="flip"]')`; wrong `h.clickSel('[data-opt="stretch"]')`.
- Feedback — flip: "Yes: turn the tracing face down and it fits exactly. Nothing was stretched, so it's still an exact copy." · stretch: "Stretching changes lengths, so it wouldn't be an exact copy any more. Turning the paper over keeps every length and angle." · none: "Not so: turned face down, the tracing fits exactly. A mirror-image copy keeps every length and angle."

**12 `flip`**
- Screen: the tracing flips (horizontal squash through zero width, then out mirrored) and settles exactly on △DEF.
- Learn: "Turned over, the tracing fits: every side and every angle of △ABC lands on an equal one of △DEF."
- Teach: "Watch the tracing flip and fit"

**13 `confess`** · CONFESSION
- Screen: the earlier caption "Slide and turn the tracing" returns as text; "…and, if needed, turn it over" writes on after it in blue.
- Learn: "I have to confess: I said slide and turn. Sometimes the tracing must also be turned over. It still counts: no length or angle changes."
- Teach: "Note: a tracing may be turned over"

**14 `arrows`**
- Screen: curved arrows show where each vertex landed: A → F, B → E, C → D; "ABC ↔ FED" writes underneath, letters stacked in pairs.
- Learn: "Where did each vertex land? A on F, B on E, C on D. We write ABC ↔ FED: the order of the letters shows the pairs."
- Teach: "Watch each vertex land: A on F"

**15 `congruent-sym`**
- Screen: "△ABC ≅ △FED" writes; the ≅ pulses.
- Learn: "So △ABC ≅ △FED, read 'is congruent to'. The order matters: matching letters sit in matching places."
- Teach: "Read △ABC ≅ △FED"

**16 `read-eq`** · GUESS
- Screen: $\overline{AB}$ gold; the sides of △FED become tappable.
- Learn: "Use the letters alone: AB matches which side of △FED? Tap it."
- Teach: "Tap a side of △FED, then the › arrow"
- Do: `CH4.pick` on △FED's sides, need 1. Judge: right `FE`.
- Check: right `h.clickSel('[data-part="FE"]')`; wrong `h.clickSel('[data-part="ED"]')`.
- Feedback — FE: "Yes: A and B are 1st and 2nd in ABC; F and E are 1st and 2nd in FED. So AB = FE." · ED: "AB uses the 1st and 2nd letters of ABC. The 1st and 2nd of FED are F and E, so AB = FE, not ED." · DF: "AB uses the 1st and 2nd letters of ABC. The 1st and 2nd of FED are F and E, so AB = FE, not DF."

**17 `six-eq`**
- Screen: six equations write in (stagger), each colored like its pair, as its parts flash on both triangles: AB = FE (gold), BC = ED (pink), CA = DF (violet), ∡A = ∡F (teal), ∡B = ∡E (lavender), ∡C = ∡D (white).
- Learn: "△ABC ≅ △FED packs six equations, three for sides and three for angles, each read from matching places."
- Teach: "Watch the six equations appear"

**18 `marks`**
- Screen: ticks (1, 2, 3) and arcs (1, 2, 3) draw on both triangles in the pair colors.
- Learn: "In drawings, equal parts get matching marks: the same number of ticks on equal sides, the same number of arcs on equal angles."
- Teach: "Match the marks on the two triangles"

**19 `order-guess`** · GUESS
- Screen: equations shrink; two choices.
- Learn: "Same two triangles. Is it also correct to write △ABC ≅ △DEF?"
- Teach: "Choose Yes or No, then the › arrow"
- Do: `W.options` (yes, no). Judge: right `no`. After the reveal the arcs at A and D pulse: one arc against three.
- Check: right `h.clickSel('[data-opt="no"]')`; wrong `h.clickSel('[data-opt="yes"]')`.
- Feedback — no: "Right: that would pair A with D and claim ∡A = ∡D. But A landed on F, and ∡A ≠ ∡D here." · yes: "That would pair A with D and claim ∡A = ∡D. A landed on F, not D, and ∡A ≠ ∡D. The letter order must match."

**20 `six-is-many`**
- Screen: the six equations, each with a small checkbox ticking itself.
- Learn: "To show congruence from the definition, you'd check all six pairs. Do we really need all six?"
- Teach: "Count the six pairs"

**21 `sas-hinge`** · EXPLORE
- Screen: two sides hinged at A: gold (3) along the ground, pink (4) at 50°, teal arc with the live angle; a dashed white third side joins their ends and shows its live length; a white dot at the pink side's end; counter "Tries: 0 of 3".
- Learn: "Two sides, 3 and 4 long, hinged at A. Drag the end of the pink side: watch the third side change as the angle opens."
- Learn (then): "Same two sides, yet different triangles: the angle between them decides the third side."
- Teach: "Drag the dot at the pink side's end"
- Do: `AN.fan` with the pink ray draggable (range 15°–150°, snap 1°). A try counts on a release at least 10° from every earlier release. Judge: done at 3 tries.
- Check: right `h.drag([0.571, 1.564], [-2.695, 2.439]); h.drag([-2.695, 2.439], [1.464, 0.5]); h.drag([1.464, 0.5], [-0.632, 2.259])`; wrong `h.drag([0.571, 1.564], [-2.695, 2.439])` (one try; stays locked).

**22 `sas-guess`** · GUESS
- Screen: the pink side swings to 60° and the teal arc locks with "60°"; three choices.
- Learn: "Now lock the angle too, at 60°. Two sides and the angle between them: how many different triangles fit?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (one "Exactly one size and shape", two "Two different ones", many "Many different ones"). Judge: right `one`.
- Check: right `h.clickSel('[data-opt="one"]')`; wrong `h.clickSel('[data-opt="many"]')`.
- Feedback — one: "Yes: with the angle locked, the pink side's end has only one place to be, so the third side has one length." · two: "The angle fixes the pink side's direction, so its end can't jump to a second spot. One triangle." · many: "Many came from moving the angle. Once it's locked, the pink end has exactly one place, so one triangle."

**23 `sas-lock`**
- Screen: the locked hinge is rebuilt in three other places and turns (one turned over); a tracing of the first fits each.
- Learn: "Build it anywhere, turn it any way: two sides with that included angle give the same triangle every time."
- Teach: "Watch every copy match"

**24 `sas-post`**
- Screen: the postulate writes: "S.A.S. Postulate: If two sides and the included angle of one triangle are equal to two sides and the included angle of another triangle, the triangles are congruent." Under it, two triangles with gold, pink and teal marks.
- Learn: "We accept this without proof, as a postulate: the S.A.S. Postulate, for side-angle-side. It saves checking all six pairs."
- Teach: "Read the S.A.S. Postulate"

**25 `asa-explore`** · EXPLORE
- Screen: $\overline{AB}$ gold; a teal ray from A at 40°; a lavender ray from B with a white dot on it; where they cross, C and the triangle fill in live; counter "Tries: 0 of 3".
- Learn: "Now a side and the angles at both its ends. Drag the ray from B: the third vertex sits where the two rays cross."
- Learn (then): "Change ∠B and C moves: the angles at the ends of the side decide where the rays meet."
- Teach: "Drag the dot on the ray from B"
- Do: `AN.fan` at B, ray draggable over headings 95°–175°, snap 1°. A try counts on a release at least 10° from every earlier one. Judge: done at 3 tries.
- Check: right `h.drag([0.5, 1.964], [-0.964, 0.5]); h.drag([-0.964, 0.5], [1.805, 2.439]); h.drag([1.805, 2.439], [-0.328, 1.328])`; wrong `h.drag([0.5, 1.964], [-0.964, 0.5])`.

**26 `asa-guess`** · GUESS
- Screen: ∠B locks at 60° with its lavender arc; three choices.
- Learn: "Lock ∠B too. A side and the angles at both its ends: how many different triangles fit?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (one, two, many, texts as in 22). Judge: right `one`.
- Check: right `h.clickSel('[data-opt="one"]')`; wrong `h.clickSel('[data-opt="two"]')`.
- Feedback — one: "Yes: each angle fixes a ray's direction, and two rays from A and B cross at only one point. So C has one place." · two / many: "Each locked angle fixes a ray, and the rays from A and B cross at just one point. So the triangle has one size and shape."

**27 `asa-post`**
- Screen: "A.S.A. Postulate: If two angles and the included side of one triangle are equal to two angles and the included side of another triangle, the triangles are congruent." with marked triangles.
- Learn: "We accept this one too: the A.S.A. Postulate, for angle-side-angle. Two angles and the included side fix the triangle."
- Teach: "Read the A.S.A. Postulate"

**28 `three-pairs`**
- Screen: the six checkboxes from 20; three of them light up for S.A.S., then three for A.S.A.
- Learn: "Either way, three pairs of parts in the right places do the work of all six. That's what makes the postulates useful."
- Teach: "Compare three pairs with six"

**29 `name-guess`** · GUESS
- Screen: △CAS and △HEW draw; marks: ∠S and ∠W teal, ∠A and ∠E lavender, $\overline{AS}$ and $\overline{EW}$ gold.
- Learn: "In △CAS and △HEW, ∡S = ∡W, ∡A = ∡E and AS = EW, as marked. Which postulate makes the triangles congruent?"
- Teach: "Choose a postulate, then the › arrow"
- Do: `W.options` (sas "S.A.S.", asa "A.S.A."). Judge: right `asa`.
- Check: right `h.clickSel('[data-opt="asa"]')`; wrong `h.clickSel('[data-opt="sas"]')`.
- Feedback — asa: "Yes: the equal sides AS and EW lie between the equal angles. Angle, side, angle: A.S.A." · sas: "S.A.S. needs two pairs of sides. Only one pair is marked, and it lies between two pairs of equal angles: A.S.A."

**30 `your-turn`** · YOUR TURN
- Screen: △PIN and △PEN (the kite P, I, N, E); PI and PE gold with one tick; the two halves of ∠IPE teal with one arc; three choices.
- Learn: "Your turn. PI = PE, and $\overline{PN}$ bisects ∠IPE. Are △PIN and △PEN congruent? Pick the best answer."
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (sas "Yes, by S.A.S.", asa "Yes, by A.S.A.", cant "Can't tell: only two pairs are marked"), `markWrong: true`. Judge: right `sas`.
- Check: right `h.clickSel('[data-opt="sas"]')`; wrong `h.clickSel('[data-opt="cant"]')`.
- Feedback — sas: "Yes. PI = PE, ∡IPN = ∡EPN, and side PN belongs to both triangles. Two sides and the included angle: S.A.S." · asa: "Only one pair of angles is known equal. With two pairs of sides around it, the reason is S.A.S." · cant: "Only two pairs are marked, but a third is hiding. The next step shows where."

**31 `your-turn-why`**
- Screen: $\overline{PN}$ flashes in both triangles, turns pink and gets two ticks; "PN = PN" writes beside it.
- Learn (picked cant): "The third pair hides in plain sight: $\overline{PN}$ is a side of both triangles, and PN = PN. With it, S.A.S. applies."
- Learn (any other pick): "Note the shared side: PN = PN by the reflexive property. With PI = PE and the equal angles between, that's S.A.S."
- Teach: "Watch side PN get marked in both triangles"

**32 `resolve`** · HOOK RESOLVED
- Screen: the seven tiles return with the learner's pick in yellow. A tracing of the center tile visits each tile in turn; it fits six by sliding and turning; at (3.98, −2.3) it misses until it turns over, then fits. That tile is framed blue; ✓ on the pick if right.
- Learn (right): "You found it: that tile is a mirror image. Sliding and turning never fit it; the tracing had to be turned over."
- Learn (wrong): "The odd one is the mirror image at the lower right. Your pick fits by sliding and turning; this one needs the tracing turned over."
- Teach: "Watch the tracing test each tile"

**33 `resolve-cong`**
- Screen: the turned-over tracing rests on the odd tile; "≅" appears between it and the center tile.
- Learn: "So is the odd tile congruent to the others? Yes: a turned-over tracing fits it, so all its parts match. Mirror images are congruent."
- Teach: "Note: mirror images are congruent"

**34 `takeaway`** · TAKEAWAY
- Screen: on screen: "Congruent: some pairing of vertices makes all corresponding parts equal. For triangles, S.A.S. or A.S.A. needs only three pairs."
- Learn: "Congruent polygons match part for part under some pairing of vertices. For triangles, S.A.S. or A.S.A. needs only three pairs."
- Teach: "Read the takeaway"

**35 `teaser`** · TEASER
- Screen: "S.W.S.", "L.A.L.", "K.A.K.", "Π.Γ.Π." write in, one by one.
- Learn: "Next: students around the world learn S.A.S. under other letters. Can you work out what these mean?"
- Teach: "Next: Proving Triangles Congruent"

**Interactions.**

| Beat | Widget | Right | Wrong |
| --- | --- | --- | --- |
| 3 odd-one (held, judged at 32) | `W.choice` (7 tiles) | tap (3.98, −2.3) | tap (0, 0) |
| 11 fit-guess | `W.options` | flip | stretch |
| 16 read-eq | `CH4.pick` (sides of △FED, need 1) | FE | ED |
| 19 order-guess | `W.options` | no | yes |
| 21 sas-hinge | `AN.fan` drag (explore, 3 tries) | three drags (see beat) | one drag |
| 22 sas-guess | `W.options` | one | many |
| 25 asa-explore | `AN.fan` drag (explore, 3 tries) | three drags (see beat) | one drag |
| 26 asa-guess | `W.options` | one | two |
| 29 name-guess | `W.options` | asa | sas |
| 30 your-turn | `W.options`, markWrong | sas | cant |

**Teacher's guide.**
- Concepts and coverage: the tracing idea of an exact copy (4–7); correspondence and corresponding parts (6–7); the definition of congruent polygons (8); mirror images and turning a tracing over (9–13, 32–33); the ≅ sign and reading equal parts from the order of letters (14–19); why three pairs can be enough, by experiment (20–23, 25–26); the S.A.S. and A.S.A. postulates (24, 27); using them, including a shared side (29–31).
- Examples: the 50-vertex tile and its tiling; △ABC and △FED; the hinge with sides 3 and 4; △CAS and △HEW; △PIN and △PEN.
- Where students go wrong: writing the letters of a congruence in any order; thinking a mirror image is not congruent; thinking S.A.S. works with any angle (it must be the included one); overlooking a shared side as a pair of equal parts; thinking three pairs need to be measured when one is shared.
- Background: the lizard tilings are by the Dutch artist M. C. Escher, who built many such tilings from polygons by moving opposite edges in matching ways, as our tile does. S.A.S. and A.S.A. could be proved from more basic axioms about moving figures, but school geometry takes them as postulates. Euclid proved S.A.S. by laying one triangle on the other, which is the tracing idea of this lesson.

### 3.3 Proving Triangles Congruent (`04-3-proving-triangles-congruent`)

**From the source.** S.A.S. as students elsewhere write it: S.W.S. (German, Seite and Winkel), L.A.L. (Italian, lato and angolo), K.A.K. (Turkish, kenar and açı), Π.Γ.Π. (Greek, πλευρά and γωνία); the French letters (C.A.C. and A.C.A., from côté) from the exercises. Example 1: given AC = AD and $\overline{AB}$ bisects ∠CAD, prove △ABC ≅ △ABD (the shared side by the reflexive property; S.A.S.; five rows). Example 2: given ∠1 and ∠2 are vertical angles, G is the midpoint of $\overline{HF}$, ∡H = ∡F, prove △GHI ≅ △GFE (A.S.A.; six rows). Exercise scenes: $\overline{HN}$ ⊥ $\overline{ON}$, $\overline{ON}$ ⊥ $\overline{OR}$, HN = OR, so △HON ≅ △RNO; △CHI ≅ △MES with CI = 2x + 3 and MS = 30 − x (x = 9, both 21) and ∡H = (36 − 5y)°, ∡E = (3y + 148)° (y = −14, both 106°).

**Arc.**
- Hook (2–5): four strange abbreviations, one of them guessed from a clue. Resolved at 29–30: the learner writes the French one, and all six say the same thing.
- Confession: none (nothing is taken back).
- Your turn (26): how long is $\overline{CI}$; tempting wrong answer 9 (that is x), explained at 27.
- Takeaway (31) on screen; teaser (32) is the cowboys at the canyon.

**Colors.**

| Quantity | Color |
| --- | --- |
| letters and words meaning "side" / "angle" (2–5, 29–30) | gold / teal |
| Example 1: AC = AD; ∡CAB = ∡DAB; AB = AB | gold (1 tick); teal (1 arc); pink (2 ticks) |
| Example 2: GH = GF; ∡H = ∡F; ∡1 = ∡2 | gold; teal; lavender (2 arcs) |
| HON: HN = OR; the right angles; ON = NO | gold; white squares; pink (2 ticks) |
| your turn: CI and MS; ∡H and ∡E | gold; teal |

**World coordinates.**
- Example 1: A (0, 3), B (0, −2.5), C (−3, −0.5), D (3, −0.5).
- Example 2: G (0, 0), H (−4, 1.5), F (4, −1.5), I (−1.5, −3), E (1.5, 3); ∠1 = ∠HGI, ∠2 = ∠FGE (labels "1", "2" in the angles).
- HON: N (−2, −1.5), O (2, −1.5), H (−2, 2), R (2, −5).
- Your turn: △CHI with C (−7, −1.5), I (−0.7, −1.5), H (−4.61, 0.78) (CI : CH : HI = 21 : 11 : 15.1; ∡H = 106°); △MES its copy turned 180° and set at the right, M ↔ C, E ↔ H, S ↔ I.

**Beats.**

**2 `names`** · HOOK
- Screen: "S.W.S.", "L.A.L.", "K.A.K.", "Π.Γ.Π." write in across the screen with a stagger, white.
- Learn: "Students in other countries learn our postulates under other letters: S.W.S., L.A.L., K.A.K., Π.Γ.Π. What could they mean?"
- Teach: "Look at the four abbreviations"

**3 `name-guess`** · GUESS
- Screen: "S.W.S." grows; under it "Winkel = angle"; two choices.
- Learn: "A clue: in German, Winkel means angle. Is S.W.S. their S.A.S. Postulate or their A.S.A. Postulate?"
- Teach: "Choose a postulate, then the › arrow"
- Do: `W.options` (sas "S.A.S.", asa "A.S.A."). Judge: right `sas`.
- Check: right `h.clickSel('[data-opt="sas"]')`; wrong `h.clickSel('[data-opt="asa"]')`.
- Feedback — sas: "Yes: Seite, Winkel, Seite means side, angle, side. The angle sits in the middle, between two sides." · asa: "W, the angle, sits in the middle of S.W.S., between two S's. So it's side-angle-side: S.A.S."

**4 `meanings`**
- Screen: under each abbreviation its words write in, side words gold and angle words teal: Seite/Winkel/Seite, lato/angolo/lato, kenar/açı/kenar, πλευρά/γωνία/πλευρά; "S.A.S." appears under all four.
- Learn: "All four say side-angle-side: in German, Italian, Turkish and Greek. Different letters, one idea."
- Teach: "Read the words under the letters"

**5 `full`**
- Screen: the S.A.S. Postulate and the A.S.A. Postulate statements write in full.
- Learn: "Each abbreviation stands for a full sentence. In a proof we write just the letters, but they mean all of this."
- Teach: "Read both postulates in full"

**6 `ex1-fig`**
- Screen: the figure draws: $\overline{AB}$ down the middle, then C and D with their sides; labels pop.
- Learn: "Here's a figure: two triangles, △ABC and △ABD, sharing the side $\overline{AB}$."
- Teach: "Look at the two triangles sharing AB"

**7 `given-prove`**
- Screen: a card writes at the side: "Given: AC = AD; $\overline{AB}$ bisects ∠CAD. Prove: △ABC ≅ △ABD."
- Learn: "As in earlier proofs, the given is what we're told and the prove is what we must show, using only reasons we already have."
- Teach: "Read the given and the prove"

**8 `mark-sides`** · GUESS
- Screen: the sides become tappable.
- Learn: "Mark the first given fact. Tap the two sides it says are equal."
- Teach: "Tap two sides, then the › arrow"
- Do: `CH4.pick`, need 2 sides. Judge: right {AC, AD}. After the reveal they turn gold with one tick each.
- Check: right `h.clickSel('[data-part="AC"]'); h.clickSel('[data-part="AD"]')`; wrong `h.clickSel('[data-part="AC"]'); h.clickSel('[data-part="BC"]')`.
- Feedback — AC + AD: "Yes: AC = AD, so $\overline{AC}$ and $\overline{AD}$ get matching ticks." · other: "The fact says AC = AD: the side from A to C and the side from A to D. Those two get the ticks."

**9 `mark-angles`** · GUESS
- Screen: angle wedges become tappable: ∠CAB, ∠DAB (the two halves at A), ∠C, ∠D, ∠ABC, ∠ABD.
- Learn: "Now the second fact: $\overline{AB}$ bisects ∠CAD. Tap the two angles it makes equal."
- Teach: "Tap two angles, then the › arrow"
- Do: `CH4.pick`, need 2 angles. Judge: right {CAB, DAB}. After the reveal they turn teal with one arc each.
- Check: right `h.clickSel('[data-part="CAB"]'); h.clickSel('[data-part="DAB"]')`; wrong `h.clickSel('[data-part="C"]'); h.clickSel('[data-part="D"]')`.
- Feedback — CAB + DAB: "Yes: a bisector cuts the angle it bisects, ∠CAD, into two equal halves, ∠CAB and ∠DAB." · other: "A bisector cuts the angle it bisects, ∠CAD at A, into two equal halves. Those halves, ∠CAB and ∠DAB, are the equal ones."

**10 `two-not-enough`**
- Screen: a tally "2 pairs" beside the figure; the two postulates' "3 pairs" fade in under it.
- Learn: "Two pairs are marked. Both postulates need three, so we need one more pair."
- Teach: "Count the marked pairs"

**11 `third-guess`** · GUESS
- Screen: the unmarked parts of △ABC become tappable: $\overline{AB}$, $\overline{BC}$, ∠C, ∠ABC.
- Learn: "Which other part of △ABC must equal a part of △ABD, without measuring anything? Tap it."
- Teach: "Tap one part of △ABC, then the › arrow"
- Do: `CH4.pick` (need 1) over AB, BC, C, ABC. Judge: right `AB`.
- Check: right `h.clickSel('[data-part="AB"]')`; wrong `h.clickSel('[data-part="BC"]')`.
- Feedback — AB: "Yes: $\overline{AB}$ is a side of both triangles, and AB = AB. A shared side always gives a free pair." · BC: "BC and BD look equal, but nothing given says so. $\overline{AB}$ is safe: it's in both triangles, and AB = AB." · C or ABC: "Those angles look equal, but nothing given says so. $\overline{AB}$ is safe: it's in both triangles, and AB = AB."

**12 `reflexive`**
- Screen: $\overline{AB}$ turns pink with two ticks; "AB = AB" writes beside it.
- Learn: "AB = AB by the reflexive property: anything equals itself. It seems too obvious to say, but a proof must say it."
- Teach: "Watch AB get its marks"

**13 `post-guess`** · GUESS
- Screen: the marked figure; three choices.
- Learn: "Two pairs of sides and a pair of angles. Which postulate fits?"
- Teach: "Choose a postulate, then the › arrow"
- Do: `W.options` (sas "S.A.S.", asa "A.S.A.", neither "Neither"). Judge: right `sas`.
- Check: right `h.clickSel('[data-opt="sas"]')`; wrong `h.clickSel('[data-opt="asa"]')`.
- Feedback — sas: "Yes: ∠CAB lies between AC and AB, and ∠DAB between AD and AB. Two sides and the included angle." · asa: "A.S.A. needs two pairs of angles. We have one pair, between two pairs of sides: that's S.A.S." · neither: "Check where the angle sits: ∠CAB is between AC and AB, ∠DAB between AD and AB. Included, so S.A.S."

**14 `proof1`**
- Screen: `W.proof` (place right on wide, top on narrow), five rows write in one by one, each row's parts flashing on the figure: 1 AC = AD · Given; 2 $\overline{AB}$ bisects ∠CAD · Given; 3 ∡CAB = ∡DAB · Definition of angle bisector; 4 AB = AB · Reflexive property; 5 △ABC ≅ △ABD · S.A.S. Postulate.
- Learn: "Written as a proof: statements on the left, a reason for each on the right, and the last statement is what we had to prove."
- Teach: "Read the proof row by row"

**15 `proof1-order`**
- Screen: arrows run from rows 1, 3 and 4 into row 5; row 2 points into row 3.
- Learn: "Each row uses only the given or earlier rows. Row 5 needs rows 1, 3 and 4, and row 3 comes from row 2."
- Teach: "Watch rows 1, 3 and 4 point to row 5"

**16 `ex2-fig`**
- Screen: proof clears; two segments draw, crossing at G; the triangles shade in turn.
- Learn: "A second figure: $\overline{HF}$ and $\overline{IE}$ cross at G, making △GHI and △GFE."
- Teach: "Look at the two triangles meeting at G"

**17 `given2`**
- Screen: card: "Given: ∠1 and ∠2 are vertical angles; G is the midpoint of $\overline{HF}$; ∡H = ∡F. Prove: △GHI ≅ △GFE." Labels 1 and 2 appear.
- Learn: "Given: ∠1 and ∠2 are vertical angles, G is the midpoint of $\overline{HF}$, and ∡H = ∡F. Prove: △GHI ≅ △GFE."
- Teach: "Read the given and the prove"

**18 `marks2`**
- Screen: marks draw one by one: GH and GF gold ticks, then ∠H and ∠F teal arcs, then ∠1 and ∠2 lavender double arcs.
- Learn: "Mark them. A midpoint makes GH = GF. ∡H = ∡F is given. And vertical angles are equal, so ∡1 = ∡2."
- Teach: "Watch the three pairs get marked"

**19 `post-guess2`** · GUESS
- Screen: two choices.
- Learn: "Two pairs of angles and a pair of sides. Which postulate fits now?"
- Teach: "Choose a postulate, then the › arrow"
- Do: `W.options` (sas, asa). Judge: right `asa`.
- Check: right `h.clickSel('[data-opt="asa"]')`; wrong `h.clickSel('[data-opt="sas"]')`.
- Feedback — asa: "Yes: GH lies between ∠H and ∠1, and GF between ∠F and ∠2. Two angles and the included side." · sas: "Only one pair of sides is marked, GH = GF, and it lies between two pairs of equal angles: A.S.A."

**20 `proof2`**
- Screen: six rows write in: 1 ∠1 and ∠2 are vertical angles · Given; 2 ∡1 = ∡2 · Vertical Angle Theorem; 3 G is the midpoint of $\overline{HF}$ · Given; 4 GH = GF · Definition of midpoint; 5 ∡H = ∡F · Given; 6 △GHI ≅ △GFE · A.S.A. Postulate.
- Learn: "The proof: each given fact becomes an equation, then A.S.A. finishes it in row 6."
- Teach: "Read the proof row by row"

**21 `name-order`**
- Screen: in row 6 the letter pairs G–G, H–F, I–E light up in turn, with curved links on the figure.
- Learn: "In row 6 the letters match up: G with G, H with F, I with E. The order says which parts correspond."
- Teach: "Match the letters in row 6"

**22 `hon-fig`**
- Screen: proof clears; △HON and △RNO draw, sharing $\overline{ON}$; white squares at N and O.
- Learn: "Another figure: $\overline{HN}$ ⊥ $\overline{ON}$, $\overline{ON}$ ⊥ $\overline{OR}$, and HN = OR. Are △HON and △RNO congruent?"
- Teach: "Look at the two triangles sharing ON"

**23 `hon-guess`** · GUESS
- Screen: three choices.
- Learn: "Which postulate proves △HON ≅ △RNO?"
- Teach: "Choose a postulate, then the › arrow"
- Do: `W.options` (sas, asa, neither "Neither"). Judge: right `sas`.
- Check: right `h.clickSel('[data-opt="sas"]')`; wrong `h.clickSel('[data-opt="asa"]')`.
- Feedback — sas: "Yes: HN = OR, the right angles at N and O are equal, and ON is shared. The angles lie between those sides." · asa: "Only one pair of angles is known equal, the right angles. The sides around them, HN = OR and NO = ON, make it S.A.S." · neither: "Look for a shared side: NO = ON. With HN = OR and the right angles between them, S.A.S. works."

**24 `hon-why`**
- Screen: HN and OR gold; the squares; $\overline{ON}$ pink with two ticks.
- Learn: "Perpendicular lines meet at right angles, and all right angles are equal. With the shared side ON, that's S.A.S."
- Teach: "Watch the marks on both triangles"

**25 `yt-fig`**
- Screen: △CHI and △MES draw; "△CHI ≅ △MES" above; CI labeled "2x + 3" and MS labeled "30 − x", both gold.
- Learn: "△CHI ≅ △MES. Side $\overline{CI}$ is 2x + 3 long, and side $\overline{MS}$ is 30 − x long."
- Teach: "Read the two side lengths"

**26 `your-turn`** · YOUR TURN
- Screen: three choices.
- Learn: "Your turn: how long is $\overline{CI}$?"
- Teach: "Choose a length, then the › arrow"
- Do: `W.options` (n9 "9", n21 "21", n30 "30"), `markWrong: true`. Judge: right `n21`. After the reveal: "2x + 3 = 30 − x" writes, then "x = 9", then "CI = 21".
- Check: right `h.clickSel('[data-opt="n21"]')`; wrong `h.clickSel('[data-opt="n9"]')`.
- Feedback — n21: "Yes: C ↔ M and I ↔ S, so CI = MS. Then 2x + 3 = 30 − x gives x = 9, and CI = 2·9 + 3 = 21." · n9: "Close: you solved for x. But x isn't the length; the next step puts it back." · n30: "30 appears in 30 − x, but x isn't 0. CI = MS gives 2x + 3 = 30 − x, so x = 9 and CI = 21."

**27 `your-turn-why`**
- Screen: "x = 9" slides into both labels: 2·9 + 3 = 21 and 30 − 9 = 21; both sides glow blue.
- Learn (picked n9): "9 is x, not the side. Put it back: CI = 2·9 + 3 = 21, and MS = 30 − 9 = 21. They agree, as they must."
- Learn (any other pick): "Check it: CI = 2·9 + 3 = 21 and MS = 30 − 9 = 21. Corresponding sides agree, as they must."
- Teach: "Substitute x = 9 into both lengths"

**28 `angles-too`**
- Screen: ∠H labeled "(36 − 5y)°" and ∠E "(3y + 148)°", teal; the solution writes in steps: 36 − 5y = 3y + 148, y = −14, both 106°.
- Learn: "Angles work the same way. H ↔ E, so 36 − 5y = 3y + 148, giving y = −14. y is negative, but both angles are 106°."
- Teach: "Solve for y, then check both angles"

**29 `french`** · GUESS
- Screen: the four abbreviations return; "côté = side" writes under an empty slot.
- Learn: "Back to the languages. In French, côté means side, and angle is angle. How would the French write S.A.S.?"
- Teach: "Choose the letters, then the › arrow"
- Do: `W.options` (cac "C.A.C.", aca "A.C.A."). Judge: right `cac`.
- Check: right `h.clickSel('[data-opt="cac"]')`; wrong `h.clickSel('[data-opt="aca"]')`.
- Feedback — cac: "Yes: côté, angle, côté. C.A.C. is side-angle-side, and A.C.A. is their A.S.A." · aca: "A.C.A. puts the side, côté, in the middle: angle-side-angle, their A.S.A. Side-angle-side is C.A.C."

**30 `resolve`** · HOOK RESOLVED
- Screen: all six line up: S.A.S. = S.W.S. = L.A.L. = K.A.K. = Π.Γ.Π. = C.A.C., the side letters gold and the angle letters teal.
- Learn: "Every language spells it differently, yet every proof uses the same idea: two sides and the angle between them."
- Teach: "Read the row of names"

**31 `takeaway`** · TAKEAWAY
- Screen: on screen: "To prove triangles congruent: mark the given, look for shared sides and vertical angles, find three pairs, name the postulate."
- Learn: "Mark what's given, look for free pairs like shared sides and vertical angles, then name the postulate that the three pairs fit."
- Teach: "Read the takeaway"

**32 `teaser`** · TEASER
- Screen: a canyon's two jagged rims draw; two small riders on this side; a drive-in screen on the far side.
- Learn: "Next: two cowboys want to know how far it is across a canyon to a drive-in, with no way to cross. Congruent triangles can tell them."
- Teach: "Next: Proving Corresponding Parts Equal"

**Interactions.**

| Beat | Widget | Right | Wrong |
| --- | --- | --- | --- |
| 3 name-guess | `W.options` | sas | asa |
| 8 mark-sides | `CH4.pick` (sides, need 2) | AC + AD | AC + BC |
| 9 mark-angles | `CH4.pick` (angles, need 2) | CAB + DAB | C + D |
| 11 third-guess | `CH4.pick` (need 1) | AB | BC |
| 13 post-guess | `W.options` | sas | asa |
| 19 post-guess2 | `W.options` | asa | sas |
| 23 hon-guess | `W.options` | sas | asa |
| 26 your-turn | `W.options`, markWrong | n21 | n9 |
| 29 french | `W.options` | cac | aca |

**Teacher's guide.**
- Concepts and coverage: what the abbreviations stand for (2–5, 29–30); reading a given and marking a figure (7–9, 17–18); a shared side as a free pair by the reflexive property (11–12, 24); vertical angles as a free pair (18); choosing S.A.S. or A.S.A. by where the angle or side sits (13, 19, 23); writing the proof in statements and reasons, each row using earlier rows (14–15, 20); reading correspondences from the order of letters (21); using a congruence to solve for unknowns (25–28).
- Examples: △ABC and △ABD with a bisector; △GHI and △GFE crossing at a midpoint; △HON and △RNO; △CHI ≅ △MES with algebra.
- Where students go wrong: forgetting the reflexive step for a shared side; marking the wrong angles for a bisector; choosing A.S.A. when the side is not between the angles; writing the congruence with letters out of order; stopping at x = 9 instead of finding the length; being put off by a negative y.
- Background: in Chinese textbooks the postulate is usually written in characters for side, angle, side, and restated about the figure rather than abbreviated; we leave it out on screen. The French C.A.C. comes from côté-angle-côté. A congruence statement in a proof should always list vertices in corresponding order, so that equal parts can be read from it in the next lesson.

### 3.4 Proving Corresponding Parts Equal (`04-4-proving-corresponding-parts-equal`)

**From the source.** Two cowboys at the edge of a canyon want the distance to a drive-in straight across. A is where they stand, D the drive-in, ℓ the cliff edge, $\overline{AD}$ ⊥ ℓ. They ride along the edge to B counting strides; one stays at B, the other rides the same number of strides on to C, then turns straight away from the cliff and rides until B lines up between him and D, stopping at E; CE = AD. The eight-row A.S.A. proof; the definition of congruence used backward (congruent triangles have equal corresponding parts). Two triangles congruent to a third are congruent to each other (proved from the lesson's exercise by the transitive property and S.A.S.). Exercise scenes: definition versus its converse; △KOA ≅ △AEK; CH = CD with $\overline{CA}$ bisecting ∠HCD and ∠1, ∠2 a linear pair, so $\overline{CA}$ ⊥ $\overline{HD}$; the length of a lake found by walking from its ends to a meeting point P.

**Arc.**
- Hook (2–6): how far is the drive-in across the canyon? The riders' plan is shown and the learner picks which distance should equal it. Resolved at 32: CE, counted in strides, is the distance across, and now we know why.
- Confession: none.
- Your turn (29): what should two friends do next to measure a lake; tempting wrong answer "add the two walks", explained at 30.
- Takeaway (33) on screen; teaser (34) is Alice and the looking glass.

**Colors.**

| Quantity | Color |
| --- | --- |
| CB = BA (counted strides) | gold (1 tick); stride marks small white dashes |
| the right angles at A and C | white squares |
| ∡ABD = ∡CBE (vertical) | teal |
| AD and CE (the distance across and its copy) | pink (2 ticks once proved) |
| Third Triangle: AB, GH, DE / AC, GI, DF / ∠A, ∠G, ∠D | gold / pink / teal |
| kite: CH = CD; halves of ∠HCD; CA = CA; ∠1, ∠2 | gold; teal; pink; lavender |
| lake: PL = PL′; PK = PK′; angles at P; LK and L′K′ | gold; pink; teal; violet |

**World coordinates.**
- Canyon map: ℓ is y = 0 (near rim, drawn jagged within ±0.15); the far rim near y = 3.8; A (0, 0), D (0, 4.5), B (−3, 0), C (−6, 0), E (−6, −4.5) (E, B, D are collinear). Region x ∈ [−8, 2.5], y ∈ [−5.5, 5.5]. Stride dashes every 0.5 along ℓ, no numbers.
- △KOA and △AEK: K (−2, 0), A (2, 0), O (−1, 2.5), E (1, −2.5).
- Third Triangle (19–22): △GHI in the middle, G (−1.5, −1), H (1.5, −1), I (−0.5, 1.5); △ABC a copy turned 30° at the left; △DEF a turned-over copy at the right.
- Kite: C (0, 3), H (−2.5, −1), D (2.5, −1), A (0, −1); ∠1 = ∠CAH, ∠2 = ∠CAD.
- Lake: L (−3, 1), K (3, 1), P (0, −2), L′ (3, −5), K′ (−3, −5); the lake an irregular closed curve around $\overline{LK}$, spanning y ∈ [0.2, 2.8].

**Beats.**

**2 `canyon`** · HOOK
- Screen: the canyon draws (two jagged rims, a few strata lines), a drive-in screen at D on the far side, two small riders at A.
- Learn: "Two cowboys stand at a canyon's edge. Straight across sits a drive-in theater. How far away is it, with no way to cross?"
- Teach: "Look at the cowboys and the drive-in"

**3 `ride1`**
- Screen: both riders move from A along ℓ to B, stride dashes ticking behind them; ℓ, A, B, D labels pop; a faint dashed $\overline{AD}$ with a white square at A.
- Learn: "They ride along the edge, counting strides, to a point B. One cowboy stays at B."
- Teach: "Watch the ride from A to B"

**4 `ride2`**
- Screen: one rider continues from B to C, the same number of dashes; gold ticks on $\overline{CB}$ and $\overline{BA}$.
- Learn: "The other rides on the same number of strides, to C. So CB = BA."
- Teach: "Watch the second rider reach C"

**5 `ride3`**
- Screen: the rider turns 90° away from the canyon (white square at C) and rides; a dashed sight line from him through B swings toward D and locks when it passes through D; he stops: E.
- Learn: "Then he turns straight away from the cliff and rides until B lines up exactly between him and the drive-in. There he stops: E."
- Teach: "Watch the rider stop at E"

**6 `which-dist`** · GUESS
- Screen: the segments $\overline{CE}$, $\overline{BE}$ and $\overline{CB}$ on the near side become tappable.
- Learn: "They can measure on their own side. Which distance should equal AD, the distance across? Tap it."
- Teach: "Tap one segment on this side, then the › arrow"
- Do: `CH4.pick` (need 1) over CE, BE, CB. Judge: right `CE`.
- Check: right `h.clickSel('[data-part="CE"]')`; wrong `h.clickSel('[data-part="BE"]')`.
- Feedback — CE: "That's the cowboys' idea: CE should equal AD. The rest of the lesson shows why it must." · BE: "BE runs along the slanted sight line. AD runs straight out from the edge, and so does CE: that's its match." · CB: "CB is a ride along the edge; it equals BA. AD runs straight out from the edge, and so does CE."

**7 `two-tri`**
- Screen: △ABD (far side) and △CBE (near side) shade in turn.
- Learn: "Here's why. The rides made two triangles: △ABD reaching across the canyon, and △CBE on this side."
- Teach: "Look at the two triangles"

**8 `marks`**
- Screen: white squares at A and C; gold ticks on $\overline{CB}$, $\overline{BA}$.
- Learn: "What we know: both turns were straight out from the edge, so the angles at A and C are right angles. And CB = BA, by counted strides."
- Teach: "Watch the right angles and strides get marked"

**9 `vertical`**
- Screen: the sight line through B pulses; teal arcs at ∠ABD and ∠CBE.
- Learn: "The sight line and the edge cross at B, so ∠ABD and ∠CBE are vertical angles, and vertical angles are equal."
- Teach: "Watch the angles at B get marked"

**10 `post-guess`** · GUESS
- Screen: two choices.
- Learn: "Which postulate makes △ABD ≅ △CBE?"
- Teach: "Choose a postulate, then the › arrow"
- Do: `W.options` (sas, asa). Judge: right `asa`.
- Check: right `h.clickSel('[data-opt="asa"]')`; wrong `h.clickSel('[data-opt="sas"]')`.
- Feedback — asa: "Yes: the right angles and the vertical angles are two pairs of angles, with BA and BC between them." · sas: "Only one pair of sides is known, BA = BC. It lies between two pairs of equal angles, so it's A.S.A."

**11 `cpct`**
- Screen: "△ABD ≅ △CBE" writes; $\overline{AD}$ and $\overline{CE}$ turn pink; the letters A, D and C, E light up in the statement.
- Learn: "So △ABD ≅ △CBE. But they want a distance, not a congruence. Notice that AD and CE are corresponding sides."
- Teach: "Find AD and CE in the congruence"

**12 `def-back`**
- Screen: the definition of congruent from the last lesson returns; an arrow runs from "congruent" back to "corresponding parts equal"; "Corresponding parts of congruent triangles are equal." writes beneath; two pink ticks land on AD and CE.
- Learn: "Recall: congruent means some pairing makes all corresponding parts equal. So in congruent triangles, matching parts are equal: CE = AD."
- Teach: "Read the definition backward"

**13 `def-both`**
- Screen: two arrows between "equal parts" and "congruent", one each way, with the postulates on one and "corresponding parts" on the other.
- Learn: "A definition works both ways. Equal parts can prove triangles congruent; congruent triangles give equal parts. Proofs use both."
- Teach: "Compare the two directions"

**14 `koa-guess`** · GUESS
- Screen: the map shrinks away; △KOA and △AEK draw, sharing $\overline{KA}$; "△KOA ≅ △AEK" above; $\overline{OA}$ violet.
- Learn: "Try reading parts off a congruence. △KOA ≅ △AEK. Which side equals OA? Tap it."
- Teach: "Tap a side of △AEK, then the › arrow"
- Do: `CH4.pick` (need 1) over △AEK's sides AE, EK, KA. Judge: right `EK`.
- Check: right `h.clickSel('[data-part="EK"]')`; wrong `h.clickSel('[data-part="KA"]')`.
- Feedback — EK: "Yes: O and A are 2nd and 3rd in KOA; E and K are 2nd and 3rd in AEK. So OA = EK." · KA: "KA is in both triangles, but it isn't OA's match. The 2nd and 3rd letters of AEK are E and K: OA = EK." · AE: "AE uses the 1st and 2nd letters of AEK. OA uses the 2nd and 3rd of KOA, so its match is EK."

**15 `proof-p1`**
- Screen: the map returns at the left; card "Given: AD ⊥ ℓ, CE ⊥ ℓ, CB = BA, D-B-E. Prove: AD = CE."; `CH4.proof` page 1 (rows 1–4): 1 AD ⊥ ℓ and CE ⊥ ℓ · Given; 2 ∠DAB and ∠ECB are right angles · Four Right Angles Theorem; 3 ∡DAB = ∡ECB · Equal Right Angles Theorem; 4 CB = BA · Given.
- Learn: "Now the proof. Page one turns the riding into facts: the straight turns give equal right angles, and the strides give CB = BA."
- Teach: "Read rows 1 to 4"

**16 `proof-p2`**
- Screen: page 2 (start 5): 5 D-B-E · Given; 6 ∡ABD = ∡CBE · Vertical Angle Theorem; 7 △ABD ≅ △CBE · A.S.A. Postulate; 8 AD = CE · (reason blank, a gray box).
- Learn: "Page two: the sight line gives equal vertical angles, and A.S.A. makes the triangles congruent. Row 8 is what they wanted."
- Teach: "Read rows 5 to 8"

**17 `step8-guess`** · GUESS
- Screen: the blank reason of row 8 pulses; three choices.
- Learn: "Which reason belongs in row 8?"
- Teach: "Choose a reason, then the › arrow"
- Do: `W.options` (cpct "Corresponding parts of congruent triangles are equal", asa "A.S.A. Postulate", given "Given"). Judge: right `cpct`; the reason writes into row 8.
- Check: right `h.clickSel('[data-opt="cpct"]')`; wrong `h.clickSel('[data-opt="asa"]')`.
- Feedback — cpct: "Yes: row 7 made the triangles congruent, and AD and CE are corresponding sides, so they're equal." · asa: "A.S.A. proves triangles congruent, which row 7 already did. Row 8 reads equal parts off those congruent triangles." · given: "Nobody gave us AD = CE; it's what the cowboys wanted to know. It follows from row 7."

**18 `pattern`**
- Screen: three steps write in a column: "1. Find triangles that contain the parts. 2. Prove the triangles congruent. 3. Corresponding parts are equal."
- Learn: "That's the pattern: to prove two parts equal, find triangles that hold them, prove those triangles congruent, then read off the parts."
- Teach: "Read the three steps"

**19 `third-setup`**
- Screen: proof and map clear; △GHI in the middle, △ABC and △DEF on either side; "△ABC ≅ △GHI" and "△DEF ≅ △GHI" write above.
- Learn: "Suppose △ABC ≅ △GHI and △DEF ≅ △GHI: two triangles each congruent to a third. Must △ABC and △DEF be congruent?"
- Teach: "Look at the three triangles"

**20 `third-guess`** · GUESS
- Screen: three choices.
- Learn: "Are △ABC and △DEF congruent?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (yes "Yes, always", no "No", cant "Can't tell"). Judge: right `yes`. After the reveal a tracing of △GHI visits △ABC, then △DEF (turning over), fitting both.
- Check: right `h.clickSel('[data-opt="yes"]')`; wrong `h.clickSel('[data-opt="cant"]')`.
- Feedback — yes: "Yes. A tracing that fits △GHI fits both of the others, so they fit each other. Next, the reasons." · no / cant: "A tracing of △GHI fits △ABC and also △DEF, so those two match each other. Next, the reasons."

**21 `third-why`**
- Screen: AB, GH, DE flash gold; "AB = GH, DE = GH ⇒ AB = DE"; then AC = DF (pink) and ∡A = ∡D (teal) the same way; "S.A.S." stamps.
- Learn: "AB = GH and DE = GH, so AB = DE by the transitive property. The same gives AC = DF and ∡A = ∡D, and S.A.S. finishes it."
- Teach: "Watch the matching parts chain together"

**22 `third-name`**
- Screen: "Third Triangle Theorem: Two triangles congruent to a third triangle are congruent to each other." writes in.
- Learn: "This is the Third Triangle Theorem: two triangles congruent to a third triangle are congruent to each other. We'll need it later."
- Teach: "Read the Third Triangle Theorem"

**23 `kite-fig`**
- Screen: △HCD draws with $\overline{CA}$ from C down to $\overline{HD}$; labels 1 and 2 in the angles at A; card "Given: CH = CD; $\overline{CA}$ bisects ∠HCD; ∠1 and ∠2 are a linear pair."
- Learn: "A new figure: CH = CD, $\overline{CA}$ bisects ∠HCD, and ∠1 and ∠2, the angles at A, form a linear pair."
- Teach: "Look at the triangle split by CA"

**24 `kite-goal`**
- Screen: "Prove: $\overline{CA}$ ⊥ $\overline{HD}$" adds to the card; a faint "90°?" at A.
- Learn: "We must prove $\overline{CA}$ ⊥ $\overline{HD}$. Perpendicular means a right angle, so the question is: where could a right angle come from?"
- Teach: "Read what we must prove"

**25 `kite-cong`**
- Screen: CH and CD gold; the halves at C teal; $\overline{CA}$ pink with two ticks; "△HCA ≅ △DCA (S.A.S.)" writes.
- Learn: "First the triangles: CH = CD, the halves of ∠HCD are equal, and CA is shared. S.A.S. gives △HCA ≅ △DCA."
- Teach: "Watch the three pairs get marked"

**26 `kite-angles`** · GUESS
- Screen: ∠1 and ∠2 lavender outlines; three choices.
- Learn: "So what can we say about ∠1 and ∠2?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (eq "∡1 = ∡2", ninety "∡1 + ∡2 = 90°", nothing "Nothing yet"). Judge: right `eq`.
- Check: right `h.clickSel('[data-opt="eq"]')`; wrong `h.clickSel('[data-opt="ninety"]')`.
- Feedback — eq: "Yes: ∠1 and ∠2 are corresponding angles of the congruent triangles, so they're equal." · ninety: "They form a linear pair, so they add to 180°, not 90°. And as corresponding angles, they're equal." · nothing: "The triangles are already congruent, and ∠1 and ∠2 correspond. So ∡1 = ∡2 now."

**27 `kite-right`**
- Screen: ∠1 and ∠2 fill lavender, then each becomes a white square; "$\overline{CA}$ ⊥ $\overline{HD}$" writes.
- Learn: "Equal angles that form a linear pair are right angles, by the Equal Pair Theorem. So $\overline{CA}$ ⊥ $\overline{HD}$."
- Teach: "Watch the right-angle squares appear"

**28 `lake-fig`**
- Screen: the lake draws; L and K at its ends; two walkers go from L and from K across land to meet at P (dashed paths).
- Learn: "Your turn. Two friends want the length of a lake, from L to K. They walk from L and from K and meet at P."
- Teach: "Look at the lake and the walks to P"

**29 `your-turn`** · YOUR TURN
- Screen: three choices.
- Learn: "What should they do next to learn LK, without crossing the water?"
- Teach: "Choose a plan, then the › arrow"
- Do: `W.options` (copy "Each walks on past P as far again; measure between them", add "Add the two walks: LK = LP + PK", angle "Measure the angle at P"), `markWrong: true`. Judge: right `copy`. After the reveal the walkers continue through P to L′ and K′, and $\overline{L′K′}$ draws violet.
- Check: right `h.clickSel('[data-opt="copy"]')`; wrong `h.clickSel('[data-opt="add"]')`.
- Feedback — copy: "Yes: walking on as far again copies the triangle on dry land. Its far side, L′K′, has the same length as LK." · add: "Tempting, but that measures their walk, not the lake. The next step compares them." · angle: "An angle alone doesn't give a length. Copy the triangle past P and measure the copy's side instead."

**30 `your-turn-why`**
- Screen: LP + PK straightens into one segment (8.5) beside LK (6).
- Learn (picked add): "LP + PK is the bent walk through P, about 8.5 here, while LK is 6. A bent path is longer than the straight one."
- Learn (any other pick): "Adding the walks fails: LP + PK, about 8.5 here, is the bent path through P. The lake itself, LK, is 6."
- Teach: "Compare the walk with the lake's length"

**31 `lake-proof`**
- Screen: PL = PL′ gold, PK = PK′ pink, the vertical angles at P teal; "△PLK ≅ △PL′K′ (S.A.S.)" then "L′K′ = LK" write.
- Learn: "Why the copy works: PL′ = PL, PK′ = PK, and the angles at P are vertical. S.A.S. gives congruent triangles, so L′K′ = LK."
- Teach: "Watch the triangles match at P"

**32 `resolve`** · HOOK RESOLVED
- Screen: the canyon map returns; the rider counts strides from C to E, dashes ticking; $\overline{CE}$ and $\overline{AD}$ pink with two ticks; "AD = CE".
- Learn: "Back at the canyon: the rider counts strides from C to E. That's how far the drive-in is, because CE and AD are corresponding sides."
- Teach: "Watch the strides counted along CE"

**33 `takeaway`** · TAKEAWAY
- Screen: on screen: "To prove two parts equal: put them in two triangles, prove the triangles congruent, then corresponding parts are equal."
- Learn: "To prove two parts equal, put them in two triangles, prove those congruent, then use: corresponding parts of congruent triangles are equal."
- Teach: "Read the takeaway"

**34 `teaser`** · TEASER
- Screen: a tall mirror frame draws; a small triangle appears in front of it and its reflection behind.
- Learn: "Next: Alice steps through a looking glass, where everything is reversed. Which triangles look the same in a mirror, and why?"
- Teach: "Next: The Isosceles Triangle Theorem"

**Interactions.**

| Beat | Widget | Right | Wrong |
| --- | --- | --- | --- |
| 6 which-dist | `CH4.pick` (segments, need 1) | CE | BE |
| 10 post-guess | `W.options` | asa | sas |
| 14 koa-guess | `CH4.pick` (sides of △AEK, need 1) | EK | KA |
| 17 step8-guess | `W.options` | cpct | asa |
| 20 third-guess | `W.options` | yes | cant |
| 26 kite-angles | `W.options` | eq | ninety |
| 29 your-turn | `W.options`, markWrong | copy | add |

**Teacher's guide.**
- Concepts and coverage: using congruent triangles to prove parts equal (2–13, 32); the definition of congruence read in both directions (12–13); reading equal parts from a congruence statement (14); a full proof ending with corresponding parts (15–17); the general pattern (18); the Third Triangle Theorem (19–22); chaining two steps, congruence then corresponding angles, to get perpendicular lines (23–27); an indirect measurement by copying a triangle (28–31).
- Examples: the canyon; △KOA ≅ △AEK; three congruent triangles; the kite-shaped split triangle; the lake.
- Where students go wrong: citing a congruence postulate to conclude equal parts; citing "corresponding parts" before the triangles are shown congruent; reading corresponding parts from positions on the page instead of from the letter order; adding the walks in the lake problem; thinking ∠1 + ∠2 = 90° instead of 180° for a linear pair.
- Background: methods like the canyon one were used by surveyors and soldiers to measure distances across rivers; the riders' version keeps every measurement on one side. The usual shorthand for the reason in row 8 is "CPCTC", which this course does not use on screen; reasons are written in full. The Third Triangle Theorem is the triangle version of the transitive property; it is used again in the proof of S.S.S.

### 3.5 The Isosceles Triangle Theorem (`04-5-the-isosceles-triangle-theorem`)

**From the source.** Alice, in Lewis Carroll's story, goes through a looking glass into a reversed world. A scalene triangle's mirror image looks different from it; an isosceles triangle's looks the same, with its letters reversed: DEF becomes FED. The proof of the theorem (if two sides of a triangle are equal, the angles opposite them are equal) by comparing △DEF with △FED: given, reflexive ∠E, symmetric, S.A.S., corresponding parts (five rows). "Corollary" defined; equilateral implies equiangular (five rows with the transitive property). The converse and its corollary, proved in the exercises. Exercise scenes: △PEA with PE = EA and a claim that ∠1 = ∠2, wrong as stated and fixed by adding ∡PER = ∡AER; △LAH with ∡A = ∡H, so LH = LA; equilateral △PLM with L-U-M, statements that must or only may be true.

**Arc.**
- Hook (2–6): the looking glass; does an isosceles triangle look different in a mirror? Resolved at 32: it looks the same because the angles opposite its equal sides are equal.
- Confession (14): the lesson drew a second triangle behind the glass; there was only ever one, read backward.
- Your turn (29): a friend's claim that ∡1 = ∡2 by the theorem; tempting wrong answer "Yes", explained at 30, fixed at 31.
- Takeaway (33) on screen; teaser (34) is Bell's triangle kites.

**Colors.**

| Quantity | Color |
| --- | --- |
| the equal sides (DE = FE; GH, HI, GI; PE = EA) | gold (1 tick) |
| the angles opposite them (∠D, ∠F; the angles of △GHI) | teal (1 arc) |
| ∠E matched with itself | lavender (2 arcs) |
| mirror line; the mirror image | white dashed; dashed `#888888` with 0.12 fill |
| △LAH: ∡A = ∡H | teal (the sides found equal turn gold) |
| △PEA: ∠1; ∠2; the added ∡PER = ∡AER; ER = ER | teal; lavender; pink (2 arcs); violet (3 ticks) |

**World coordinates.**
- Mirror: the line x = 0 with a frame.
- Scalene (3): A (−6, −1.5), B (−2.5, −1.5), C (−5.4, 1.6) and its reflection in x = 0.
- Isosceles at the glass (4–6): D (−5, −1.5), E (−3, 2.5), F (−1, −1.5) and its reflection; the image's labels read F, E, D from left to right.
- Proof figure (9–15): △DEF with D (−2, −1.5), E (0, 2.5), F (2, −1.5); the image △FED drawn at the right, x + 6, until the confession.
- △GHI: equilateral, side 4, as in the first lesson.
- △LAH: L (0, 2.5), A (−2, −1.5), H (2, −1.5).
- △PLM: P (0, 2.6), L (−1.5, 0), M (1.5, 0), U (0, 0); in 27 U slides between (−1.2, 0) and (1.2, 0).
- △PEA: P (−3, −1.5), E (0, 2), A (3, −1.5), R (−0.4, −1.5) (∡1 = ∡PRE ≈ 96.5°, ∡2 = ∡ARE ≈ 83.5°); in 31 R moves to (0, −1.5).

**Beats.**

**2 `glass`** · HOOK
- Screen: a tall mirror frame draws at x = 0; a soft shimmer passes across it.
- Learn: "In a story by Lewis Carroll, Alice climbs through a mirror into a world where everything is reversed."
- Teach: "Look at the mirror"

**3 `scalene-mirror`**
- Screen: scalene △ABC draws at the left; its reflection draws on at the right, mirrored (labels reversed).
- Learn: "Hold a scalene triangle up to the glass. Its image is the same size and shape, but it points the other way."
- Teach: "Compare the triangle with its image"

**4 `iso-mirror`** · GUESS
- Screen: △ABC and its image fade; an isosceles triangle draws at the left (no image yet); two choices.
- Learn: "Now an isosceles triangle. Will its mirror image look different, like the last one's, or just the same?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (same "It looks just the same", other "It points the other way"). Judge: right `same`. After the reveal the image draws, and a copy of the original slides across onto it and fits.
- Check: right `h.clickSel('[data-opt="same"]')`; wrong `h.clickSel('[data-opt="other"]')`.
- Feedback — same: "Yes: the image has exactly the same outline. Its two equal sides just trade places." · other: "Its two equal sides trade places in the mirror, so the outline comes out unchanged. Only the labels are reversed."

**5 `fed`**
- Screen: labels D, E, F pop on the original; on the image the reflected labels read F, E, D from left to right, then "FED" writes under it.
- Learn: "The image looks just like △DEF, but reading from left to right its letters run F, E, D. The same triangle, read backward."
- Teach: "Read the image's letters"

**6 `ask-angles`** · GUESS
- Screen: three choices.
- Learn: "If △DEF matches its own reversed image, what must be true about its angles?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (df "∡D = ∡F", de "∡D = ∡E", nothing "Nothing in particular"). Judge: right `df`. After the reveal ∠D and ∠F turn teal and the image's ∠F slides onto the original ∠D.
- Check: right `h.clickSel('[data-opt="df"]')`; wrong `h.clickSel('[data-opt="de"]')`.
- Feedback — df: "Yes: in the image, ∠F sits where ∠D was. If the outline matches, those two angles are equal." · de: "∠E stays at the top in the mirror. It's ∠D and ∠F that trade places, so those two are equal." · nothing: "The image fits the original, with ∠F where ∠D was. Corners that land on each other are equal: ∡D = ∡F."

**7 `opposite-recall`**
- Screen: $\overline{DE}$ and $\overline{FE}$ gold with ticks; dashed arrows from ∠F across to $\overline{DE}$ and from ∠D across to $\overline{FE}$.
- Learn: "∠F is opposite $\overline{DE}$ and ∠D is opposite $\overline{FE}$, the two equal sides. So equal sides seem to face equal angles."
- Teach: "Find the angles opposite the equal sides"

**8 `claim`**
- Screen: "If two sides of a triangle are equal, the angles opposite them are equal." writes in white.
- Learn: "The claim: if two sides of a triangle are equal, the angles opposite them are equal. A mirror isn't a proof, so let's prove it."
- Teach: "Read the claim"

**9 `given-prove`**
- Screen: △DEF centered (proof figure); card "Given: DE = FE. Prove: ∡D = ∡F."
- Learn: "Given: in △DEF, DE = FE. Prove: ∡D = ∡F."
- Teach: "Read the given and the prove"

**10 `two-names`**
- Screen: the mirror image reappears at the right as a dashed copy labeled F, E, D; "△DEF" and "△FED" write under the two.
- Learn: "Here's the trick from the mirror. Keep the image and call it △FED. Let's compare △DEF with △FED, part by part."
- Teach: "Compare △DEF with △FED"

**11 `pairs-guess`** · GUESS
- Screen: the pairs light up in turn: DE with FE (gold), ∠E with ∠E (lavender), EF with ED (gold too); two choices.
- Learn: "Matched in order, DE goes with FE, ∠E with ∠E, and EF with ED. Which postulate fits?"
- Teach: "Choose a postulate, then the › arrow"
- Do: `W.options` (sas, asa). Judge: right `sas`.
- Check: right `h.clickSel('[data-opt="sas"]')`; wrong `h.clickSel('[data-opt="asa"]')`.
- Feedback — sas: "Yes: DE = FE, ∡E = ∡E, and EF = ED. Two sides and the included angle ∠E." · asa: "We know two pairs of sides, with ∠E between them. That's S.A.S.; A.S.A. would need two pairs of angles."

**12 `proof`**
- Screen: `W.proof` (right on wide, top on narrow), five rows: 1 DE = FE · Given; 2 ∡E = ∡E · Reflexive property; 3 EF = ED · Symmetric property; 4 △DEF ≅ △FED · S.A.S. Postulate; 5 ∡D = ∡F · Corresponding parts of congruent triangles are equal.
- Learn: "The proof in five rows. Row 3 just reads row 1 backward, so that the sides line up in the order S.A.S. needs."
- Teach: "Read the proof row by row"

**13 `proof-end`**
- Screen: in row 4 the D of DEF and the F of FED light up together; ∠D and ∠F flash teal.
- Learn: "In △DEF ≅ △FED, D sits where F sits. So ∠D and ∠F are corresponding angles, and they're equal."
- Teach: "Match D with F in row 4"

**14 `confess`** · CONFESSION
- Screen: the dashed image slides left and lands exactly on △DEF; the two names stack on the one triangle.
- Learn: "I have to confess: I drew a second triangle, but there's only one. △FED is △DEF itself, read backward. The mirror was never needed."
- Teach: "Watch the image land on △DEF"

**15 `name`**
- Screen: "Isosceles Triangle Theorem: If two sides of a triangle are equal, the angles opposite them are equal." writes over the claim.
- Learn: "Proved: the Isosceles Triangle Theorem. If two sides of a triangle are equal, the angles opposite them are equal."
- Teach: "Read the Isosceles Triangle Theorem"

**16 `corollary-word`**
- Screen: "corollary" writes with a small arrow from the theorem.
- Learn: "A theorem that follows easily from another one is called a corollary. Here's one."
- Teach: "Read what a corollary is"

**17 `equi-guess`** · GUESS
- Screen: △GHI draws, all sides gold with ticks; three choices.
- Learn: "△GHI is equilateral. Must it be equiangular too?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (yes "Yes, always", no "No", sometimes "Only sometimes"). Judge: right `yes`.
- Check: right `h.clickSel('[data-opt="yes"]')`; wrong `h.clickSel('[data-opt="sometimes"]')`.
- Feedback — yes: "Yes: any two of its sides are equal, so the angles opposite them are equal. Do that twice and all three match." · no / sometimes: "Each pair of its sides is equal, so by the theorem each pair of opposite angles is equal. All three angles match, always."

**18 `equi-why`**
- Screen: `W.proof` five rows: 1 △GHI is equilateral · Given; 2 GH = HI and HI = GI · Definition of equilateral; 3 ∡I = ∡G and ∡G = ∡H · Isosceles Triangle Theorem; 4 ∡I = ∡H · Transitive property; 5 △GHI is equiangular · Definition of equiangular. Each row flashes its parts.
- Learn: "The proof: two uses of the Isosceles Triangle Theorem give two pairs of equal angles, and the transitive property joins them."
- Teach: "Read the proof row by row"

**19 `corollary1`**
- Screen: "Corollary: If a triangle is equilateral, it is also equiangular." writes.
- Learn: "So, as a corollary: if a triangle is equilateral, it is also equiangular."
- Teach: "Read the corollary"

**20 `converse`**
- Screen: the theorem's two halves swap places with a flip animation; "If two angles of a triangle are equal, the sides opposite them are equal." writes.
- Learn: "Swap the two parts of the theorem and you get its converse: if two angles of a triangle are equal, the sides opposite them are equal."
- Teach: "Read the converse"

**21 `converse-why`**
- Screen: △DEF with ∠D and ∠F teal; the pairs light: ∡D with ∡F, DF with FD, ∡F with ∡D; "A.S.A." stamps; DE and FE turn gold.
- Learn: "Converses aren't always true, but this one is, by the same trick: ∡D = ∡F and DF = FD give △DEF ≅ △FED by A.S.A., so DE = FE."
- Teach: "Watch A.S.A. match DEF with FED"

**22 `lah-guess`** · GUESS
- Screen: △LAH draws with ∠A and ∠H teal; "Isosceles Triangle Converse" names itself under the statement; the sides become tappable.
- Learn: "We call it the Isosceles Triangle Converse. In △LAH, ∡A = ∡H. Tap the two sides that must be equal."
- Teach: "Tap two sides, then the › arrow"
- Do: `CH4.pick`, need 2 sides. Judge: right {LH, LA}.
- Check: right `h.clickSel('[data-part="LH"]'); h.clickSel('[data-part="LA"]')`; wrong `h.clickSel('[data-part="AH"]'); h.clickSel('[data-part="LA"]')`.
- Feedback — LH + LA: "Yes: $\overline{LH}$ is opposite ∠A and $\overline{LA}$ is opposite ∠H. Equal angles, so equal opposite sides." · any pick with AH: "$\overline{AH}$ joins the two equal angles, so it's opposite neither. Opposite ∠A is $\overline{LH}$; opposite ∠H is $\overline{LA}$."

**23 `corollary2`**
- Screen: "Corollary: If a triangle is equiangular, it is also equilateral." writes beside the first corollary.
- Learn: "And its corollary: if a triangle is equiangular, it is also equilateral. Each pair of equal angles makes a pair of equal sides."
- Teach: "Read the second corollary"

**24 `scalene-guess`** · GUESS
- Screen: a scalene triangle; two choices.
- Learn: "Can a scalene triangle have two equal angles?"
- Teach: "Choose Yes or No, then the › arrow"
- Do: `W.options` (yes, no). Judge: right `no`.
- Check: right `h.clickSel('[data-opt="no"]')`; wrong `h.clickSel('[data-opt="yes"]')`.
- Feedback — no: "Right: two equal angles would make the sides opposite them equal, by the converse. A scalene triangle has no equal sides." · yes: "If two angles were equal, the converse would make two sides equal, and then the triangle wouldn't be scalene."

**25 `plm-fig`**
- Screen: △PLM draws with gold ticks on all three sides; U on $\overline{LM}$; $\overline{PU}$ dashed white.
- Learn: "△PLM is equilateral, and U is a point between L and M, placed by eye. $\overline{PU}$ is drawn in."
- Teach: "Look at △PLM and point U"

**26 `plm-sort`** · GUESS
- Screen: `W.sorter` with two bins, "Must be true" and "Only may be true", and six cards.
- Learn: "Sort each statement: must it be true, or may it only happen to be true for this drawing?"
- Teach: "Drag each card into a bin, then the › arrow"
- Do: `W.sorter` cards iso "△PLM is isosceles", lmpm "LM = PM", ang "∡LPM = ∡M", lu "LU = UM", pu "∡PUL = ∡PUM", cong "△PUL ≅ △PUM"; bins must, may. Judge: right iso, lmpm, ang → must; lu, pu, cong → may.
- Check: right `h.dragSel('[data-card="iso"]', '[data-bin="must"]'); h.dragSel('[data-card="lmpm"]', '[data-bin="must"]'); h.dragSel('[data-card="ang"]', '[data-bin="must"]'); h.dragSel('[data-card="lu"]', '[data-bin="may"]'); h.dragSel('[data-card="pu"]', '[data-bin="may"]'); h.dragSel('[data-card="cong"]', '[data-bin="may"]')`; wrong: the same with `lu` dragged to `must`.
- Feedback — all right: "All six right. Facts about △PLM itself must hold; the three about U depend on where U happens to sit." · a U card in "must": "LU = UM and the others about U look true, but nothing says U is the midpoint. U could sit anywhere between L and M." · a △PLM card in "may": "△PLM is equilateral, so it's isosceles, its sides are equal, and by the corollary its angles are too. Those can't fail."

**27 `plm-why`**
- Screen: U slides toward M and back toward L; live readouts of LU, UM, ∡PUL, ∡PUM go unequal; the three "must" cards stay lit.
- Learn: "Slide U and watch: LU = UM and the other U facts break, while the facts about △PLM itself stay true."
- Teach: "Watch U slide along LM"

**28 `pea-fig`**
- Screen: △PEA draws; PE and EA gold with ticks; R on $\overline{PA}$; $\overline{ER}$; labels 1 and 2 in the angles at R.
- Learn: "Your turn. In △PEA, PE = EA, and R is a point on $\overline{PA}$. ∠1 and ∠2 are the angles at R."
- Teach: "Look at ∠1 and ∠2 at R"

**29 `your-turn`** · YOUR TURN
- Screen: a speech card "∡1 = ∡2, by the Isosceles Triangle Theorem." attributed to "a friend"; three choices.
- Learn: "A friend says ∡1 = ∡2 by the Isosceles Triangle Theorem. Is the friend right?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (yes "Yes", notopp "No: ∠1 and ∠2 aren't opposite the equal sides", noteq "No: PE and EA aren't equal"), `markWrong: true`. Judge: right `notopp`.
- Check: right `h.clickSel('[data-opt="notopp"]')`; wrong `h.clickSel('[data-opt="yes"]')`.
- Feedback — notopp: "Right: the theorem gives ∡P = ∡A, the angles opposite EA and PE. ∠1 and ∠2 sit at R, opposite neither." · yes: "Tempting, since PE = EA. But check which angles the theorem talks about; the next step shows it." · noteq: "PE = EA is given. The trouble is which angles: the theorem speaks of ∠P and ∠A, not angles at R."

**30 `your-turn-why`**
- Screen: arcs at P and A turn teal (∡P = ∡A); then R slides along $\overline{PA}$ and live measures of ∠1 and ∠2 change, unequal except at one spot.
- Learn (picked yes): "The theorem gives only ∡P = ∡A, the angles opposite the equal sides. ∠1 and ∠2 are at R, and as R slides they change."
- Learn (any other pick): "The theorem gives ∡P = ∡A. ∠1 and ∠2 depend on where R sits, and they're equal only at one spot."
- Teach: "Watch ∠1 and ∠2 as R slides"

**31 `fix`**
- Screen: "∡PER = ∡AER" adds to the given; those angles turn pink with two arcs, $\overline{ER}$ violet with three ticks; R settles at (0, −1.5); "△PER ≅ △AER (S.A.S.)" and "∡1 = ∡2" write.
- Learn: "Add one fact and the friend is right: if ∡PER = ∡AER, then S.A.S. gives △PER ≅ △AER, and ∡1 = ∡2 as corresponding angles."
- Teach: "Watch one more fact fix the claim"

**32 `resolve`** · HOOK RESOLVED
- Screen: the mirror returns with the isosceles triangle and its image; the teal arcs at its two lower corners swap through the glass and match.
- Learn: "Back at the glass: an isosceles triangle looks the same in a mirror because the angles opposite its equal sides are equal."
- Teach: "Watch the triangle and its image match"

**33 `takeaway`** · TAKEAWAY
- Screen: on screen: "Equal sides ⇔ equal opposite angles. Equilateral ⇔ equiangular."
- Learn: "In a triangle, equal sides face equal angles, and equal angles face equal sides. So equilateral and equiangular go together."
- Teach: "Read the takeaway"

**34 `teaser`** · TEASER
- Screen: a large kite made of many tetrahedral cells draws in line art.
- Learn: "Next: an inventor built kites that could lift a person, out of hundreds of small triangles. Why triangles?"
- Teach: "Next: The S.S.S. Congruence Theorem"

**Interactions.**

| Beat | Widget | Right | Wrong |
| --- | --- | --- | --- |
| 4 iso-mirror | `W.options` | same | other |
| 6 ask-angles | `W.options` | df | de |
| 11 pairs-guess | `W.options` | sas | asa |
| 17 equi-guess | `W.options` | yes | sometimes |
| 22 lah-guess | `CH4.pick` (sides, need 2) | LH + LA | AH + LA |
| 24 scalene-guess | `W.options` | no | yes |
| 26 plm-sort | `W.sorter` (2 bins, 6 cards) | iso, lmpm, ang → must; lu, pu, cong → may | lu → must |
| 29 your-turn | `W.options`, markWrong | notopp | yes |

**Teacher's guide.**
- Concepts and coverage: the mirror intuition (2–7); the Isosceles Triangle Theorem and its proof by matching a triangle with itself (8–15); what a corollary is (16); equilateral implies equiangular (17–19); the converse and its corollary (20–23); using both to reason about a figure, including what a drawing does and does not show (24–27); applying the theorem to the right angles (28–31).
- Examples: the looking glass; △DEF and △FED; △GHI; △LAH; △PLM with U; △PEA with R.
- Where students go wrong: applying the theorem to angles that are not opposite the equal sides (the friend's claim); trusting what a drawing seems to show (U as a midpoint); thinking the proof needs two triangles; assuming every converse is true.
- Background: Euclid's own proof of this theorem used extra lines and a pair of overlapping triangles, and it became known as the "bridge of asses", the point where weaker students were said to get stuck. The proof by matching a triangle with itself read backward is credited to Pappus of Alexandria. In the looking-glass story, Alice's reversed world is a mirror image; a figure that matches its own mirror image is said to have mirror symmetry, and every isosceles triangle does.

### 3.6 The S.S.S. Congruence Theorem (`04-6-the-sss-congruence-theorem`)

**From the source.** Alexander Graham Bell's giant kites, able to lift a person, built as networks of triangle cells in three dimensions; a triangle is rigid. Straws threaded on string: a triangle holds its shape, a four-sided frame collapses. The S.S.S. Congruence Theorem and its sixteen-row proof: build P on the far side of $\overline{AC}$ with ∡CAP = ∡D (Protractor Postulate) and AP = DE (Ruler Postulate); △APC ≅ △DEF by S.A.S.; draw $\overline{BP}$; AB = AP gives ∡1 = ∡2; PC = EF and BC = EF give BC = PC and ∡3 = ∡4; add; Betweenness of Rays; ∡ABC = ∡APC; △ABC ≅ △APC by S.A.S.; the Third Triangle Theorem. Exercise scenes: three equal angles (△LEG and △ION) do not make triangles congruent; △PAK and △CKA with AP = KC and PK = CA (S.S.S. through the shared side); HO = HD, OR = DR, O-E-D, so E is the midpoint of $\overline{OD}$; rigid and flexible frameworks.

**Arc.**
- Hook (2–5): why would Bell build kites from triangles? Straws show a triangle holds while a square folds. Resolved at 32: three sides fix a triangle, by S.S.S., so a frame of triangles can't fold.
- Confession (8): one pushed straw triangle was offered as if it showed every triangle is rigid; that needs a proof.
- Your turn (30): must E be the midpoint of $\overline{OD}$; tempting wrong answer "Can't tell without measuring", explained at 31.
- Takeaway (33) on screen; teaser (34) is the straightedge and compass.

**Colors.**

| Quantity | Color |
| --- | --- |
| AB = DE (and AP) | gold (1 tick) |
| BC = EF (and PC) | pink (2 ticks) |
| AC = DF | violet (3 ticks) |
| ∡CAP = ∡D | teal (1 arc) |
| ∡1 = ∡2 | lavender (2 arcs) |
| ∡3 = ∡4 | white (3 arcs) |
| the whole angles ∠ABC and ∠APC | white glow outline |
| straws and kite | white line art; joints white dots; pins gray |
| your turn: HO = HD; OR = DR; HR shared; the halves at H | gold; pink; violet; teal |

**World coordinates.**
- Straws (3–5): triangle T1 (−6.5, −1.5), T2 (−3.5, −1.5), T3 (−5, 1.098) (side 3); square Q1 (1, −1.5), Q2 (4.5, −1.5), Q3 (4.5, 2), Q4 (1, 2) (side 3.5). Bottom corners pinned (gray pins); white handles at T3 and Q4.
- Proof figure: A (−3, 0), C (2, 0), B (−1.2, 3), P (−1.2, −3) (P is B reflected in $\overline{AC}$, so $\overline{BP}$ crosses $\overline{AC}$ between A and C at (−1.2, 0)); ∠1 = ∠ABP, ∠2 = ∠APB, ∠3 = ∠CBP, ∠4 = ∠CPB. △DEF: △ABC turned 20° and moved 8 to the right (wide) or 6.5 down (narrow), D ↔ A, E ↔ B, F ↔ C.
- △LEG: angles 40°, 60°, 80°, longest side 3; △ION: the same angles, 1.6 times as large.
- △PAK and △CKA: A (−2, −1.5), K (2, 1.5), P (−3.5, 1.2), C (3.5, −1.2).
- Your turn: H (0, 3), O (−2.5, 0.5), D (2.5, 0.5), R (0, −2.5), E (0, 0.5).

**Beats.**

**2 `kite`** · HOOK
- Screen: a large kite built of many tetrahedral cells draws in line art, cell by cell (`LaggedStart`), and drifts upward slightly.
- Learn: "Alexander Graham Bell, inventor of the telephone, built kites big enough to lift a person, out of hundreds of small triangles."
- Teach: "Look at the kite's triangle cells"

**3 `straws`**
- Screen: the kite shrinks to a corner; a straw triangle and a straw square draw, joints as dots, bottoms pinned.
- Learn: "Why triangles? Thread straws on a string with joints free to turn: three make a triangle, four make a square."
- Teach: "Look at the straw triangle and square"

**4 `hold-guess`** · GUESS
- Screen: four choices.
- Learn: "Push sideways on the top of each frame. Which one keeps its shape?"
- Teach: "Choose a frame, then the › arrow"
- Do: `W.options` (tri "The triangle", sq "The square", both "Both", neither "Neither"). Judge: right `tri`. No animation on reveal; the next beat lets the learner push.
- Check: right `h.clickSel('[data-opt="tri"]')`; wrong `h.clickSel('[data-opt="sq"]')`.
- Feedback — tri: "That's the bet. Try it on the next screen: push both frames and watch." · sq: "The square's corners can turn freely, so it can fold over. Push both on the next screen and see." · both: "The square's corners turn freely, so it can fold over; only the triangle holds. Push both on the next screen." · neither: "The triangle can't change shape unless a straw stretches, so it holds. Push both on the next screen."

**5 `push`** · EXPLORE
- Screen: the two frames with white handles; counter "Pushed: 0 of 2".
- Learn: "Push each one: drag the white dot at the top of the triangle, then the white dot at the top left of the square."
- Learn (then): "The square leans over into a new shape. The triangle won't budge: its handle springs back."
- Teach: "Drag the white dots on both frames"
- Do: `CH4.frame` for each. The triangle, with two pins, resists: its handle follows the pointer at most 0.15 units, then springs back on release with a small shake. The square solves as a four-bar linkage (Q1, Q2 pinned) and stays where released. A frame counts as pushed on a release at least 0.5 units from its start. Judge: done when both are pushed. On rebuild the square is set to its final lean with `setAngle`.
- Check: right `h.drag([-5, 1.098], [-5.979, 1.454]); h.drag([1, 2], [-0.75, 1.531])`; wrong `h.drag([-5, 1.098], [-5.979, 1.454])` (the square not pushed; stays locked).

**6 `why-rigid`**
- Screen: three loose straws of the triangle's lengths fly apart and come back together, twice, landing on the same shape (once turned over).
- Learn: "Three straws of given lengths seem to fit together only one way. Once the sides are set, the angles have nowhere to go."
- Teach: "Watch the three straws reassemble"

**7 `claim`**
- Screen: "If the three sides of one triangle are equal to the three sides of another triangle, the triangles are congruent." writes.
- Learn: "The claim: if the three sides of one triangle are equal to the three sides of another, the triangles are congruent."
- Teach: "Read the claim"

**8 `confess`** · CONFESSION
- Screen: the straw triangle with a small "1" beside it; then a crowd of different triangles fades in around it, each with a "?".
- Learn: "I have to confess: I said three straws fit only one way, but I showed you one triangle, not every triangle. That needs a proof."
- Teach: "Note: one example is not a proof"

**9 `not-post`**
- Screen: "S.A.S. Postulate", "A.S.A. Postulate" in a row; "S.S.S." beside them with an arrow from the two; "S.S.S. Congruence Theorem" names the claim.
- Learn: "We could just assume it, as we did S.A.S. and A.S.A. But it can be proved from those, so it's a theorem: the S.S.S. Congruence Theorem."
- Teach: "Read the S.S.S. Congruence Theorem"

**10 `setup`**
- Screen: △ABC and △DEF draw with their side marks (gold, pink, violet ticks); card "Given: AB = DE, BC = EF, AC = DF. Prove: △ABC ≅ △DEF."
- Learn: "Given: △ABC and △DEF with AB = DE, BC = EF and AC = DF. Prove: △ABC ≅ △DEF. No angles are known equal."
- Teach: "Read the given and the prove"

**11 `plan`**
- Screen: a ghost of △DEF slides toward △ABC and settles faintly below $\overline{AC}$, sharing it; then fades.
- Learn: "The plan: build a copy of △DEF right under △ABC, sharing side $\overline{AC}$, then show that the copy matches △ABC."
- Teach: "Watch the plan sketch itself"

**12 `build-ray`**
- Screen: a ray draws from A below $\overline{AC}$; a teal arc at A matches the teal arc at D.
- Learn: "Below $\overline{AC}$, draw a ray from A so that ∡CAP = ∡D. The Protractor Postulate says we can."
- Teach: "Watch the ray from A appear"

**13 `build-p`**
- Screen: P is marked on the ray with $\overline{AP}$ gold, one tick; then $\overline{CP}$ draws.
- Learn: "On that ray, mark P so that AP = DE; the Ruler Postulate says we can. Then draw $\overline{CP}$."
- Teach: "Watch P get marked"

**14 `apc-guess`** · GUESS
- Screen: △APC shades; three choices.
- Learn: "Is △APC ≅ △DEF? Which reason?"
- Teach: "Choose a reason, then the › arrow"
- Do: `W.options` (sas, asa, sss "S.S.S."). Judge: right `sas`.
- Check: right `h.clickSel('[data-opt="sas"]')`; wrong `h.clickSel('[data-opt="sss"]')`.
- Feedback — sas: "Yes: AP = DE, ∡CAP = ∡D, and AC = DF. Two sides and the included angle." · asa: "Only one pair of angles was made equal, ∡CAP = ∡D, between two pairs of sides. That's S.A.S." · sss: "S.S.S. is what we're trying to prove, so we can't use it yet. AP = DE, ∡CAP = ∡D and AC = DF give S.A.S."

**15 `proof-p1`**
- Screen: `CH4.proof` page 1 (rows 1–5): 1 AB = DE, BC = EF, AC = DF · Given; 2 Draw $\overrightarrow{AP}$ so that ∡CAP = ∡D · Protractor Postulate; 3 Choose P on it so that AP = DE · Ruler Postulate; 4 Draw $\overline{CP}$ · Two points determine exactly one line; 5 △APC ≅ △DEF · S.A.S. Postulate.
- Learn: "Page one of the proof: the given, the three building steps, and the copy, △APC ≅ △DEF."
- Teach: "Read rows 1 to 5"

**16 `draw-bp`**
- Screen: $\overline{BP}$ draws; $\overline{AB}$ and $\overline{AP}$ both gold with one tick; △ABP shades.
- Learn: "Now join B to P. AB = DE and AP = DE, so AB = AP: △ABP is isosceles."
- Teach: "Watch BP join B to P"

**17 `angles-12`** · GUESS
- Screen: labels 1 and 2 appear in the angles at B and P inside △ABP; three choices.
- Learn: "What does that tell us about ∠1 and ∠2?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (eq12 "∡1 = ∡2", eq13 "∡1 = ∡3", nothing "Nothing yet"). Judge: right `eq12`; ∠1 and ∠2 turn lavender.
- Check: right `h.clickSel('[data-opt="eq12"]')`; wrong `h.clickSel('[data-opt="eq13"]')`.
- Feedback — eq12: "Yes: in △ABP, AB = AP, and ∠1 and ∠2 are opposite them. The Isosceles Triangle Theorem." · eq13: "∠3 isn't in △ABP yet. In △ABP, the equal sides AB and AP face ∠2 and ∠1, so ∡1 = ∡2." · nothing: "△ABP is isosceles, so the Isosceles Triangle Theorem applies: ∡1 = ∡2."

**18 `angles-34`**
- Screen: $\overline{PC}$ and $\overline{BC}$ turn pink with two ticks; △CBP shades; labels 3 and 4; white triple arcs.
- Learn: "The same on the right: PC = EF from the copy, and BC = EF, so BC = PC. △CBP is isosceles too, and ∡3 = ∡4."
- Teach: "Watch ∠3 and ∠4 get marked"

**19 `proof-p2`**
- Screen: page 2 (start 6): 6 Draw $\overline{BP}$ · Two points determine exactly one line; 7 AB = AP · Transitive property; 8 ∡1 = ∡2 · Isosceles Triangle Theorem; 9 PC = EF · Corresponding parts of congruent triangles are equal; 10 BC = PC · Transitive property; 11 ∡3 = ∡4 · Isosceles Triangle Theorem.
- Learn: "Page two: two isosceles triangles, and two pairs of equal angles."
- Teach: "Read rows 6 to 11"

**20 `add`**
- Screen: ∠1 and ∠3 slide together into ∠ABC; ∠2 and ∠4 into ∠APC; both whole angles glow.
- Learn: "Add the pairs: ∡1 + ∡3 = ∡2 + ∡4. By the Betweenness of Rays Theorem, the left side is all of ∠ABC and the right side all of ∠APC."
- Teach: "Watch the angle pairs combine"

**21 `sas-again`**
- Screen: "∡ABC = ∡APC" writes; AB, AP gold and BC, PC pink pulse around the glowing angles.
- Learn: "So ∡ABC = ∡APC, with AB = AP and BC = PC around those angles. S.A.S. again: △ABC ≅ △APC."
- Teach: "Watch △ABC and △APC match"

**22 `final-guess`** · GUESS
- Screen: "△ABC ≅ △APC" and "△APC ≅ △DEF" stacked; three choices.
- Learn: "△ABC ≅ △APC, and △APC ≅ △DEF. Which reason gives △ABC ≅ △DEF?"
- Teach: "Choose a reason, then the › arrow"
- Do: `W.options` (third "Third Triangle Theorem", sas "S.A.S. Postulate", refl "Reflexive property"). Judge: right `third`.
- Check: right `h.clickSel('[data-opt="third"]')`; wrong `h.clickSel('[data-opt="sas"]')`.
- Feedback — third: "Yes: △ABC and △DEF are each congruent to a third triangle, △APC, so they're congruent to each other." · sas: "S.A.S. would compare △ABC and △DEF directly. We have two congruences with △APC; the Third Triangle Theorem joins them." · refl: "The reflexive property says a thing equals itself. Here two triangles are each congruent to △APC: the Third Triangle Theorem."

**23 `proof-p3`**
- Screen: page 3 (start 12): 12 ∡1 + ∡3 = ∡2 + ∡4 · Addition property; 13 ∡ABC = ∡1 + ∡3 and ∡APC = ∡2 + ∡4 · Betweenness of Rays Theorem; 14 ∡ABC = ∡APC · Substitution; 15 △ABC ≅ △APC · S.A.S. Postulate; 16 △ABC ≅ △DEF · Third Triangle Theorem.
- Learn: "Page three: the angles add up, S.A.S. matches △ABC with △APC, and the Third Triangle Theorem finishes the job."
- Teach: "Read rows 12 to 16"

**24 `theorem`**
- Screen: the full statement under its name, with two triangles marked only by ticks.
- Learn: "Proved: the S.S.S. Congruence Theorem. Three pairs of equal sides are enough, with no angles needed."
- Teach: "Read the S.S.S. Congruence Theorem"

**25 `aaa-guess`** · GUESS
- Screen: △LEG and the larger △ION draw, each angle pair matched in teal, lavender, white; two choices.
- Learn: "What about three angles? △LEG and △ION have all three pairs of angles equal. Must they be congruent?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (yes "Yes", notnec "Not necessarily"). Judge: right `notnec`. After the reveal a tracing of △LEG lands on △ION and is clearly too small.
- Check: right `h.clickSel('[data-opt="notnec"]')`; wrong `h.clickSel('[data-opt="yes"]')`.
- Feedback — notnec: "Right: △ION is an enlarged △LEG. Same angles, but longer sides, so they aren't congruent." · yes: "Look at their sizes: △ION is an enlarged △LEG. Same angles, longer sides: not congruent."

**26 `three-ways`**
- Screen: three marked pairs of triangles: S.A.S., A.S.A., S.S.S.; a fourth with three arcs only, crossed out in gray.
- Learn: "So there are three ways to prove triangles congruent: S.A.S., A.S.A. and S.S.S. Three pairs of equal angles is not one of them."
- Teach: "Compare the three ways"

**27 `pak-fig`**
- Screen: △PAK and △CKA draw sharing $\overline{AK}$; AP and KC gold with one tick; PK and CA pink with two.
- Learn: "In this figure, AP = KC and PK = CA. △PAK and △CKA share the side $\overline{AK}$."
- Teach: "Look at the two triangles sharing AK"

**28 `pak-guess`** · GUESS
- Screen: three choices.
- Learn: "Which reason proves △PAK ≅ △CKA?"
- Teach: "Choose a reason, then the › arrow"
- Do: `W.options` (sas, asa, sss). Judge: right `sss`; $\overline{AK}$ turns violet with three ticks.
- Check: right `h.clickSel('[data-opt="sss"]')`; wrong `h.clickSel('[data-opt="sas"]')`.
- Feedback — sss: "Yes: AP = KC and PK = CA are given, and AK = KA is shared. Three pairs of sides." · sas: "No angle is known equal here. With the shared side AK = KA, all three pairs of sides match: S.S.S." · asa: "No angles are known equal. Two given pairs of sides and the shared AK make it S.S.S."

**29 `hodr-fig`**
- Screen: the kite-shaped figure HODR draws with $\overline{HR}$ and $\overline{OD}$; HO and HD gold, OR and DR pink; E where they cross.
- Learn: "Your turn. In this figure, HO = HD and OR = DR, and E is the point where $\overline{HR}$ crosses $\overline{OD}$."
- Teach: "Look at the four-sided figure HODR"

**30 `your-turn`** · YOUR TURN
- Screen: three choices.
- Learn: "Must E be the midpoint of $\overline{OD}$?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (yes "Yes, it must be", no "No", cant "Can't tell without measuring"), `markWrong: true`. Judge: right `yes`.
- Check: right `h.clickSel('[data-opt="yes"]')`; wrong `h.clickSel('[data-opt="cant"]')`.
- Feedback — yes: "Yes: S.S.S. gives △HOR ≅ △HDR, so ∡OHE = ∡DHE. Then S.A.S. gives △HOE ≅ △HDE, so OE = DE." · no: "It must be: two congruences in a row force OE = DE. The next step shows them." · cant: "Measuring would only show this drawing. The given facts already decide it; the next step shows how."

**31 `your-turn-why`**
- Screen: △HOR and △HDR shade with "S.S.S." (HR violet with three ticks); the halves of ∠OHD turn teal; then △HOE and △HDE shade with "S.A.S."; OE and DE turn blue with matching ticks.
- Learn (picked cant): "No measuring needed: S.S.S. makes △HOR ≅ △HDR, so ∡OHE = ∡DHE. Then S.A.S. makes △HOE ≅ △HDE, so OE = DE."
- Learn (any other pick): "Two steps: S.S.S. gives the equal angles at H, then S.A.S. on the smaller triangles gives OE = DE."
- Teach: "Watch the two congruences in turn"

**32 `resolve`** · HOOK RESOLVED
- Screen: the kite returns; one cell lights; its three edges get tick marks; the kite tilts in a gust and every cell keeps its shape.
- Learn: "Back to the kite: each triangle's three sides fix its shape, by S.S.S. So a frame of triangles can't fold, even in a strong wind."
- Teach: "Watch the kite hold its shape"

**33 `takeaway`** · TAKEAWAY
- Screen: on screen: "S.S.S.: three pairs of equal sides make two triangles congruent. That's why triangles are rigid."
- Learn: "S.S.S.: if three pairs of sides are equal, the triangles are congruent. That's why a triangle can't change shape."
- Teach: "Read the takeaway"

**34 `teaser`** · TEASER
- Screen: a straightedge and a compass draw; the compass swings an arc.
- Learn: "Next: two simple tools, a straightedge and a compass, used since Euclid's time. How much can you draw with only those?"
- Teach: "Next: Constructions"

**Interactions.**

| Beat | Widget | Right | Wrong |
| --- | --- | --- | --- |
| 4 hold-guess | `W.options` | tri | sq |
| 5 push | `CH4.frame` ×2 (explore, 2 pushes) | drag T3, then Q4 (see beat) | drag T3 only |
| 14 apc-guess | `W.options` | sas | sss |
| 17 angles-12 | `W.options` | eq12 | eq13 |
| 22 final-guess | `W.options` | third | sas |
| 25 aaa-guess | `W.options` | notnec | yes |
| 28 pak-guess | `W.options` | sss | sas |
| 30 your-turn | `W.options`, markWrong | yes | cant |

**Teacher's guide.**
- Concepts and coverage: rigidity of triangles by experiment (2–6); why an experiment is not a proof (8); the S.S.S. Congruence Theorem and why it is a theorem (7, 9, 24); its proof by building a copy and using two isosceles triangles (10–23); three equal angles are not enough (25–26); using S.S.S. with a shared side (27–28); chaining S.S.S. and S.A.S. (29–31).
- Examples: Bell's kite; the straws; △ABC, △DEF and the built point P; △LEG and △ION; △PAK and △CKA; the figure HODR.
- Where students go wrong: using S.S.S. to prove △APC ≅ △DEF inside its own proof; mixing up which angles are opposite the equal sides in △ABP; treating three equal angles as a congruence test; thinking a drawing must be measured to decide whether E is a midpoint.
- Background: Bell built his tetrahedral kites in Nova Scotia in the early 1900s; in 1907 one of them carried a man into the air. The proof given here assumes $\overline{BP}$ crosses $\overline{AC}$ between A and C; if it passes through A or C, or outside, the steps change slightly (one isosceles triangle, or subtraction instead of addition), which the lesson does not show. Engineers call a framework rigid when it can't change shape without a member changing length; triangulating a frame is how bridges, cranes and roof trusses are made rigid.

### 3.7 Constructions (`04-7-constructions`)

**From the source.** Since Euclid, geometric drawings have been made with two tools, the straightedge and the compass. The compass draws circles and arcs; a circle is the set of all points in a plane at a given distance (radius) from a given point (center); arcs locate points and the straightedge joins them; drawings made with only these tools are constructions. How to copy a segment, an angle (why: S.S.S. gives △BFG ≅ △AED) and a triangle (why: S.S.S.). Exercise scenes: constructing AR − CO by copying back from Y (XZ = XY − YZ); a quadrilateral PUMA built from four segments, and whether everyone's PUMA is congruent (no).

**Arc.**
- Hook (2–8): Euclid's two tools; held guess: with only these, could you copy △ABC exactly? Resolved at 31: yes, by copying a side and swinging two arcs, with S.S.S.
- Confession: none.
- Your turn (29): will your PUMA be congruent to everyone else's; tempting wrong answer "Yes, always", explained at 30 with a flexing frame.
- Takeaway (32) on screen; teaser (33) is the rusted compass.

**Colors.**

| Quantity | Color |
| --- | --- |
| construction arcs and circles | `#888888`, 1.5 px |
| the compass and straightedge | white line art; the compass's opening glows in the color of the length it holds |
| segment copy: AB and CD | gold |
| angle copy: the radius (AD, AE, BF, BG); the chord (DE, FG); ∠A and ∠B | gold; pink; teal |
| triangle copy: AB/DE; AC/DF; BC/EF | gold; pink; violet |
| AR; CO; the result XZ | gold; pink; truth blue |
| PUMA: PU; UM; MA; AP | gold; pink; violet; lavender |

**World coordinates.**
- Tools (2–7): straightedge a long thin rectangle at y = 2.5; compass two legs of length 4 hinged at the top, standing at (3, −1.5).
- Segment: A (−6, 2), B (−2, 3) (AB ≈ 4.123); ℓ is y = −2 from x = −7 to 7; C (−4, −2); D (0.123, −2).
- Angle: A (−6, −1) with sides at headings 0° and 50°, length 4; ray from B (1, −1) at heading 0°, length 5, through C (6, −1); arc radius 2.5: E (−3.5, −1), D (−4.393, 0.915), F (3.5, −1), G (2.607, 0.915); DE = FG ≈ 2.113.
- Triangle: A (−7, 0.5), B (−3, 0.5), C (−5.5, 3.3); ℓ is y = −1.5; D (0.5, −1.5), E (4.5, −1.5), F (2, 1.3).
- Difference: AR = 5 and CO = 2 drawn as free segments at the top; line from X (−5, −2): Y (0, −2), Z (−2, −2).
- PUMA: PU 4, UM 3, MA 3.5, AP 2.5 (our choice of lengths); P (−2, −1.5), U (2, −1.5) pinned; interior angle at U starts at 100°; M and A solved with `CH4.circleX`.

**Beats.**

**2 `tools`** · HOOK
- Screen: a straightedge and a compass draw on in line art, side by side.
- Learn: "Since Euclid's time, geometers have drawn with just two tools: a straightedge for lines, and a compass for circles."
- Teach: "Look at the straightedge and compass"

**3 `straightedge`**
- Screen: the straightedge lays down along two dots and a line draws through them; no marks on its edge.
- Learn: "A straightedge is a ruler with no marks. It draws a line through two points, but it can't measure."
- Teach: "Watch the straightedge draw a line"

**4 `compass`**
- Screen: the compass sets its point, swings, and a full gray circle draws.
- Learn: "A compass has a metal point and a pencil. Fix the point, swing the pencil around it, and it draws a circle."
- Teach: "Watch the compass draw a circle"

**5 `circle-def`**
- Screen: the center dot, a radius segment sweeping round, "center" and "radius" labels.
- Learn: "A circle is the set of all points in a plane at a given distance from a given point. The distance is its radius; the point, its center."
- Teach: "Read the definition of a circle"

**6 `arc`**
- Screen: the compass swings only a short way; a gray arc draws; "arc" label.
- Learn: "Part of a circle is called an arc. Arcs drawn with the compass locate points, and the straightedge then joins them."
- Teach: "Watch an arc draw"

**7 `construction-def`**
- Screen: a ruler and a protractor appear in gray and slide away; the two tools stay.
- Learn: "Drawings made with only a straightedge and a compass are called constructions, unlike drawings made with a ruler and a protractor."
- Teach: "Read what a construction is"

**8 `hook-q`** · HELD GUESS
- Screen: △ABC draws at the left (triangle figure); two choices.
- Learn: "Here's △ABC. With only a straightedge and a compass, no ruler marks and no protractor, could you draw an exact copy of it?"
- Teach: "Choose Yes or No, then the › arrow"
- Do: `W.options` (yes, no). Judge: held; stored in `S.hookPick`, judged at 31 (right `yes`). After commit: "Saved. We'll find out."
- Check: right `h.clickSel('[data-opt="yes"]')`; wrong `h.clickSel('[data-opt="no"]')`.

**9 `seg-given`**
- Screen: △ABC fades; $\overline{AB}$ (gold) draws; line ℓ and point C on it.
- Learn: "Start with something smaller: copying a segment. Here's $\overline{AB}$, and a line ℓ with a point C on it."
- Teach: "Look at segment AB and line ℓ"

**10 `seg-guess`** · GUESS
- Screen: a yellow marker sits at C on ℓ.
- Learn: "By eye, where on ℓ should D go so that CD = AB? Drag the yellow marker along ℓ."
- Teach: "Drag the yellow marker along ℓ, then the › arrow"
- Do: `W.pathMarker` along ℓ from C to (7, −2). Judge: an estimate; true value s = 4.123; within 0.5 counts as close. Never marked wrong.
- Check: right `h.tapWorld([0.12, -2])`; wrong `h.tapWorld([4.5, -2])`.
- Feedback — close: "Close: your mark is within half a unit. The compass will put D exactly." · not close: "Your mark is {gap} units off; eyes are rough. The compass will put D exactly." ({gap} to one decimal.)

**11 `seg-set`**
- Screen: the compass moves to $\overline{AB}$: point on A, pencil on B; its opening glows gold.
- Learn: "Instead, set the compass: metal point on A, pencil on B. Now its opening equals AB."
- Teach: "Watch the compass open from A to B"

**12 `seg-copy`**
- Screen: the compass, opening kept, moves to C and swings a gray arc across ℓ; D appears where it crosses; $\overline{CD}$ turns gold. The learner's yellow mark stays beside the blue D.
- Learn: "Keep that opening, put the point on C, and swing an arc across ℓ. It crosses ℓ at D, and CD = AB."
- Teach: "Watch the arc cross ℓ at D"

**13 `seg-why`**
- Screen: a radius sweeps along the arc from C, staying gold.
- Learn: "Why does it work? Every point on that arc is at distance AB from C, because that's what a circle is."
- Teach: "Watch the radius sweep the arc"

**14 `ang-given`**
- Screen: ∠A (teal arc) draws at the left; the ray $\overrightarrow{BC}$ at the right.
- Learn: "Next, copy an angle. Here's ∠A, and a ray $\overrightarrow{BC}$ that will be one side of the copy."
- Teach: "Look at ∠A and the ray from B"

**15 `ang-arc1`**
- Screen: the compass, point on A, swings an arc across both sides; D and E appear; $\overline{AD}$, $\overline{AE}$ glow gold briefly.
- Learn: "With A as center, draw an arc crossing both sides of ∠A, at D and E."
- Teach: "Watch the arc cross both sides"

**16 `ang-arc2`**
- Screen: the compass, same opening, moves to B and swings a long arc that crosses $\overrightarrow{BC}$ at F.
- Learn: "Keep the same opening. With B as center, draw a long arc crossing $\overrightarrow{BC}$ at F."
- Teach: "Watch the arc from B cross at F"

**17 `ang-step3`** · GUESS
- Screen: the compass waits, closed; three choices.
- Learn: "The arc from B is like the one from A. Now the compass needs a new opening, to copy how wide ∠A is. Which one?"
- Teach: "Choose an opening, then the › arrow"
- Do: `W.options` (de "DE, between the two crossings", ad "AD, the first arc's radius", none "No new opening needed"). Judge: right `de`; $\overline{DE}$ draws pink.
- Check: right `h.clickSel('[data-opt="de"]')`; wrong `h.clickSel('[data-opt="ad"]')`.
- Feedback — de: "Yes: DE shows how far apart the sides are at that radius. Copying it fixes how wide the new angle opens." · ad: "AD is the radius we already copied to B. How far the sides spread is DE, between the crossings, so copy that." · none: "With only the arc, the new side could point anywhere along it. Copying DE pins down where it crosses."

**18 `ang-g`**
- Screen: the compass opens to DE (pink), moves to F, swings an arc crossing the long arc at G; the straightedge draws $\overrightarrow{BG}$; a teal arc appears at B.
- Learn: "Point on F, opening DE: the arc crosses the long arc at G. Draw $\overrightarrow{BG}$. The new ∠B should match ∠A."
- Teach: "Watch the arcs meet at G"

**19 `ang-why-guess`** · GUESS
- Screen: △AED and △BFG shade (dashed $\overline{DE}$, $\overline{FG}$); three choices.
- Learn: "Why is ∡B = ∡A? Which reason makes △BFG ≅ △AED?"
- Teach: "Choose a reason, then the › arrow"
- Do: `W.options` (sas, asa, sss). Judge: right `sss`.
- Check: right `h.clickSel('[data-opt="sss"]')`; wrong `h.clickSel('[data-opt="sas"]')`.
- Feedback — sss: "Yes: BF = AE and BG = AD, from the same opening, and FG = DE. Three pairs of sides." · sas: "S.A.S. needs ∡B = ∡A already, and that's what we want. All we copied were lengths: S.S.S." · asa: "We copied no angles, only lengths with the compass. Three pairs of sides give S.S.S."

**20 `ang-cpct`**
- Screen: ∠B and ∠A flash teal together; "∡B = ∡A".
- Learn: "So △BFG ≅ △AED, and ∠B and ∠A are corresponding angles, so they're equal. The copy is exact."
- Teach: "Match ∠B with ∠A"

**21 `tri-given`**
- Screen: △ABC returns; line ℓ; the compass copies $\overline{AB}$ onto ℓ as $\overline{DE}$ (gold), quickly, as in 11–12.
- Learn: "Now a whole triangle. First copy $\overline{AB}$ onto a line ℓ, as $\overline{DE}$, the way we copied a segment."
- Teach: "Watch AB copied to DE"

**22 `tri-arc1`**
- Screen: the compass opens to AC (pink) and swings an arc centered at D.
- Learn: "Set the compass to AC and draw an arc centered at D. The third vertex lies somewhere on it."
- Teach: "Watch the arc from D"

**23 `tri-guess`** · GUESS
- Screen: three choices.
- Learn: "One more arc, centered at E, will pin down the third vertex. Which length should the compass take?"
- Teach: "Choose a length, then the › arrow"
- Do: `W.options` (bc "BC", ac "AC", ab "AB"). Judge: right `bc`.
- Check: right `h.clickSel('[data-opt="bc"]')`; wrong `h.clickSel('[data-opt="ac"]')`.
- Feedback — bc: "Yes: E copies B, so the side from E must match the side from B to C." · ac: "AC belongs at D, which copies A. E copies B, so its arc needs BC." · ab: "AB is already copied as DE. The side from E must match the one from B: BC."

**24 `tri-f`**
- Screen: the compass opens to BC (violet), swings from E; the arcs cross at F; the straightedge draws $\overline{DF}$ and $\overline{EF}$; matching ticks appear on both triangles.
- Learn: "The arcs cross at F. Draw $\overline{DF}$ and $\overline{EF}$. Now DE = AB, DF = AC and EF = BC, so S.S.S. gives △DEF ≅ △ABC."
- Teach: "Watch the copy close up"

**25 `diff-q`**
- Screen: triangles clear; $\overline{AR}$ (gold) and $\overline{CO}$ (pink) at the top.
- Learn: "Constructions can do arithmetic, too. Here are $\overline{AR}$ and $\overline{CO}$. How could you build a segment of length AR − CO?"
- Teach: "Look at segments AR and CO"

**26 `diff-guess`** · GUESS
- Screen: a line with X; the compass copies AR as $\overline{XY}$ (gold); two choices.
- Learn: "On a line, AR is copied as $\overline{XY}$. Now copy CO with the compass point on Y. Which way gives AR − CO?"
- Teach: "Choose a direction, then the › arrow"
- Do: `W.options` (back "Back toward X", on "On past Y"). Judge: right `back`.
- Check: right `h.clickSel('[data-opt="back"]')`; wrong `h.clickSel('[data-opt="on"]')`.
- Feedback — back: "Yes: going back from Y by CO leaves XZ = XY − YZ = AR − CO." · on: "Going on past Y adds: that gives AR + CO. To subtract, copy CO back toward X."

**27 `diff-show`**
- Screen: the arc from Y back toward X marks Z; $\overline{XZ}$ glows blue; "XZ = XY − YZ = AR − CO".
- Learn: "XZ = XY − YZ = AR − CO. Copying a length onward adds it; copying it back subtracts it."
- Teach: "Watch XZ light up"

**28 `puma-fig`**
- Screen: four segments PU, UM, MA, AP at the top in their colors; then the compass and straightedge build PUMA from them (U-side first, then arcs locate M and A).
- Learn: "Your turn. Four segments, PU, UM, MA and AP, are used to construct a four-sided figure, PUMA."
- Teach: "Watch PUMA built from four segments"

**29 `your-turn`** · YOUR TURN
- Screen: two choices.
- Learn: "If someone else builds PUMA from the same four segments, must theirs be congruent to this one?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (yes "Yes, always", no "No, not necessarily"), `markWrong: true`. Judge: right `no`.
- Check: right `h.clickSel('[data-opt="no"]')`; wrong `h.clickSel('[data-opt="yes"]')`.
- Feedback — no: "Right: four sides don't fix a four-sided figure. Like the straw square, it can lean and still keep the same four lengths." · yes: "Tempting, since three sides fix a triangle. The next step shows what four sides allow."

**30 `your-turn-why`**
- Screen: `CH4.frame` bends PUMA (`bendTo`, angle at U 100° → 70° → 125°); the four side colors stay, the shape changes; two of the shapes are left side by side.
- Learn (picked yes): "Three sides fix a triangle, but a four-sided frame can flex: the same four sides, different shapes. S.S.S. is for triangles only."
- Learn (picked no): "Watch it flex: the same four sides, different shapes. S.S.S. fixes triangles, not four-sided figures."
- Teach: "Watch PUMA flex with the same sides"

**31 `resolve`** · HOOK RESOLVED
- Screen: △ABC and its constructed copy △DEF side by side; the learner's held answer card appears in yellow beside "Yes" in blue (✓ if right).
- Learn (picked yes): "You said yes, and it's true: copy one side, swing two arcs, and S.S.S. guarantees the copy is exact."
- Learn (picked no): "It can be done: copy one side, swing two arcs, and S.S.S. guarantees the copy is exact."
- Teach: "Compare your guess with the copy"

**32 `takeaway`** · TAKEAWAY
- Screen: on screen: "A compass copies lengths exactly. Copied lengths fix triangles (S.S.S.), so angles and triangles can be copied too."
- Learn: "A compass copies lengths exactly. Copied lengths fix triangles by S.S.S., so angles and whole triangles can be copied too."
- Teach: "Read the takeaway"

**33 `teaser`** · TEASER
- Screen: a compass with gray rust speckles; it tries to open wider and doesn't move.
- Learn: "Next: a friend's compass has rusted stuck at one opening. Can it still find the exact middle of a segment?"
- Teach: "Next: More Constructions"

**Interactions.**

| Beat | Widget | Right | Wrong |
| --- | --- | --- | --- |
| 8 hook-q (held, judged at 31) | `W.options` | yes | no |
| 10 seg-guess | `W.pathMarker` (estimate, tolerance 0.5) | tap (0.12, −2) | tap (4.5, −2) |
| 17 ang-step3 | `W.options` | de | ad |
| 19 ang-why-guess | `W.options` | sss | sas |
| 23 tri-guess | `W.options` | bc | ac |
| 26 diff-guess | `W.options` | back | on |
| 29 your-turn | `W.options`, markWrong | no | yes |

The rust in 33 (and in the next lesson) is drawn as gray speckles (`#888888`) on the compass, not as a new color.

**Teacher's guide.**
- Concepts and coverage: the two tools and what each can do (2–7); circle, radius, center, arc (5–6); construction as a word (7); copying a segment (9–13); copying an angle and why it works by S.S.S. (14–20); copying a triangle by S.S.S. (21–24); adding and subtracting lengths (25–27); four sides do not fix a quadrilateral (28–30).
- Examples: $\overline{AB}$ onto ℓ; ∠A onto $\overrightarrow{BC}$; △ABC onto ℓ; AR − CO; PUMA.
- Where students go wrong: changing the compass opening between the two arcs of the angle copy; using AD instead of DE for the third arc; using AC at E in the triangle copy; copying CO onward when subtracting; expecting S.S.S. to work for quadrilaterals.
- Background: Euclid's Elements builds geometry from constructions with these two tools; his compass is often called "collapsing" because it was imagined to close when lifted, yet he showed it can still copy a length, so nothing is lost by allowing a compass that holds its opening. Construction problems such as trisecting any angle with these tools alone were proved impossible in the 1800s.

### 3.8 More Constructions (`04-8-more-constructions`)

**From the source.** (The lesson's opening scene was lost from the text copy; see section 5.) The Equidistant Points Theorem (in a plane, two points each equidistant from the endpoints of a segment determine its perpendicular bisector) and its eleven-row proof, for points on opposite sides of the segment and on the same side: S.S.S. △ACD ≅ △BCD, so ∡1 = ∡2; CE = CE; S.A.S. △ACE ≅ △BCE, so ∡3 = ∡4; equal angles in a linear pair are right angles; CD ⊥ AB; AE = BE; CD bisects AB. The glossary's perpendicular bisector: the line perpendicular to a segment that divides it into two equal parts. How to bisect a segment and why it works; how to bisect an angle and why: S.S.S. Exercise scenes: the points equidistant from two points appear to lie on a line; does the bisector of ∠G in △TUG bisect $\overline{TU}$ (not in general); a compass rusted at one opening whose arcs from A and B don't meet, and how to bisect $\overline{AB}$ with it anyway.

**Arc.**
- Hook (2–4): the rusted compass; held guess: can it still find the exact middle of $\overline{AB}$? Resolved at 30–32: step in from both ends by the stuck opening, then bisect the shorter segment, which has the same middle.
- Confession (18): the proof's figure put C and D on opposite sides of $\overline{AB}$; they can be on the same side, and the same steps still work.
- Your turn (28): does the bisector of ∠G also bisect $\overline{TU}$; tempting wrong answer "Yes, always", explained at 29.
- Takeaway (33) on screen; teaser (34) points to the next chapter, Inequalities.

**Colors.**

| Quantity | Color |
| --- | --- |
| construction arcs; the rusted compass | `#888888`; white line art with gray speckles |
| CA = CB | gold (1 tick) |
| DA = DB | pink (2 ticks) |
| CD (and CE) shared | violet (3 ticks) |
| ∡1 = ∡2 | teal (1 arc) |
| ∠3, ∠4 | white squares once shown right |
| the perpendicular bisector; AE = BE once proved | truth blue |
| angle bisection: AB = AC; BD = CD; AD; the two halves | gold; pink; violet; teal |
| △TUG: the bisector of ∠G and its foot; the midpoint of TU | teal; white |
| equidistant explore: readouts PA, PB; dropped marks | white; blue |

**World coordinates.**
- Hook and resolve: A (−4, 0), B (4, 0); stuck opening r = 3; arcs from A and B leave a gap of 2 at the middle; A′ (−1, 0), B′ (1, 0); arcs from A′ and B′ cross at (0, ±2.828); midpoint M (0, 0).
- Explore and proof: A (−3, 0), B (3, 0); explore handle P starts at (2.5, 2.5); proof C (0, 3.5), D (0, −2.5), E (0, 0); ∠1 = ∠ACE, ∠2 = ∠BCE, ∠3 = ∠AEC, ∠4 = ∠BEC. Same-side case: D (0, 1.5).
- Segment bisection: A (−3, 0), B (3, 0), opening 4: C (0, 2.646), D (0, −2.646).
- Angle bisection: A (−3, −1.5), sides at headings 0° and 70°, length 5; arc radius 3: B (0, −1.5), C (−1.974, 1.319); arcs from B and C with opening 2.5 meet at D ≈ (0.50, 0.95).
- △TUG: G (−3, 2.5), T (−4, −1.5), U (4, −1.5); the bisector of ∠G meets $\overline{TU}$ at (−1.29, −1.5); the midpoint is (0, −1.5).

**Beats.**

**2 `rusty`** · HOOK
- Screen: a compass with gray rust speckles draws; $\overline{AB}$ below it; the compass tries to open wider, shudders, stays put.
- Learn: "A friend left a compass out in the rain. It rusted stuck at one opening, and now the friend needs the exact middle of $\overline{AB}$."
- Teach: "Look at the rusted compass and AB"

**3 `fail`**
- Screen: the compass swings an arc from A and an arc from B; the arcs stop short of each other, a visible gap between them.
- Learn: "The friend's idea: swing an arc from A and one from B, and use where they cross. But the stuck opening is too small: the arcs never meet."
- Teach: "Watch the two arcs miss"

**4 `hook-q`** · HELD GUESS
- Screen: two choices.
- Learn: "Can the friend still find the exact middle of $\overline{AB}$ with this stuck compass and a straightedge? Choose; we'll see."
- Teach: "Choose Yes or No, then the › arrow"
- Do: `W.options` (yes, no). Judge: held; stored in `S.hookPick`, judged at 32 (right `yes`). After commit: "Saved. We'll come back to it."
- Check: right `h.clickSel('[data-opt="yes"]')`; wrong `h.clickSel('[data-opt="no"]')`.

**5 `equidistant`**
- Screen: the hook clears; A (−3, 0) and B (3, 0); a point C above with $\overline{CA}$ and $\overline{CB}$ gold, one tick each.
- Learn: "A new word: a point is equidistant from A and B if it's the same distance from both. Here CA = CB, so C is equidistant from A and B."
- Teach: "Compare CA and CB"

**6 `equi-guess`** · GUESS
- Screen: C fades; three choices.
- Learn: "Where are all the points that are equidistant from A and B?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (mid "Only at the middle of AB", line "Along a line through the middle, perpendicular to AB", scatter "Scattered, with no pattern"). Judge: right `line`. The reveal is the next beat's explore; after commit the caption says "Let's test it."
- Check: right `h.clickSel('[data-opt="line"]')`; wrong `h.clickSel('[data-opt="mid"]')`.
- Feedback (shown at the end of 7, by pick) — line: "Your marks agree: they line up on a line through the middle of AB, perpendicular to it." · mid: "The middle is one such point, but your marks above and below it are others. They line up through the middle, perpendicular to AB." · scatter: "Your marks aren't scattered: they line up on one line through the middle of AB, perpendicular to it."

**7 `equi-explore`** · EXPLORE
- Screen: a white handle P with live readouts "PA = …" and "PB = …"; counter "Marks: 0 of 3"; the learner's choice from 6 stays in yellow at the corner.
- Learn: "Test it: drag the white dot P. Whenever you let go with PA = PB, it leaves a blue mark. Leave three marks."
- Learn (then): the feedback for the pick in 6.
- Teach: "Drag the white dot P until PA = PB"
- Do: `W.dragPoint` P, bounds x, y ∈ [−5, 5]. On release, if |PA − PB| < 0.08, P snaps onto x = 0 and drops a blue mark; marks must be at least 0.6 apart. Judge: done at 3 marks; then a faint blue line draws through them.
- Check: right `h.drag([2.5, 2.5], [0.02, 2]); h.drag([0, 2], [0.03, -1.5]); h.drag([0, -1.5], [-0.02, 3.6])`; wrong `h.drag([2.5, 2.5], [1.5, 1])` (no mark; stays locked).

**8 `perp-bis`**
- Screen: the blue line draws full length with a white square where it meets $\overline{AB}$, and matching ticks on the two halves of $\overline{AB}$.
- Learn: "That line has a name: the perpendicular bisector of $\overline{AB}$. It's perpendicular to AB and divides it into two equal parts."
- Teach: "Read 'perpendicular bisector'"

**9 `theorem`**
- Screen: "Equidistant Points Theorem: In a plane, two points each equidistant from the endpoints of a segment determine the perpendicular bisector of the segment." writes in.
- Learn: "Two points are enough to fix a line, and that's the theorem: two points each equidistant from A and B determine its perpendicular bisector."
- Teach: "Read the Equidistant Points Theorem"

**10 `given`**
- Screen: the proof figure: C above, D below; CA, CB gold; DA, DB pink; card "Given: CA = CB and DA = DB. Prove: line CD is the perpendicular bisector of $\overline{AB}$."
- Learn: "Given: CA = CB and DA = DB. Prove: line CD is the perpendicular bisector of $\overline{AB}$."
- Teach: "Read the given and the prove"

**11 `cd-guess`** · GUESS
- Screen: $\overline{CD}$ draws; △ACD and △BCD shade; three choices.
- Learn: "Draw $\overline{CD}$. Which reason gives △ACD ≅ △BCD?"
- Teach: "Choose a reason, then the › arrow"
- Do: `W.options` (sas, asa, sss). Judge: right `sss`; $\overline{CD}$ turns violet with three ticks.
- Check: right `h.clickSel('[data-opt="sss"]')`; wrong `h.clickSel('[data-opt="sas"]')`.
- Feedback — sss: "Yes: CA = CB, DA = DB, and CD is shared. Three pairs of sides." · sas: "No angle is known equal yet. The two given pairs of sides and the shared CD make S.S.S." · asa: "No angles are known equal yet. CA = CB, DA = DB and CD = CD: S.S.S."

**12 `angles-12`**
- Screen: labels 1 and 2 at C; teal arcs.
- Learn: "So ∠1 and ∠2, the angles at C, are equal: they're corresponding parts of the congruent triangles."
- Teach: "Watch ∠1 and ∠2 get marked"

**13 `sas-ce`**
- Screen: E appears where $\overline{CD}$ crosses $\overline{AB}$; △ACE and △BCE shade; CE violet.
- Learn: "Now the smaller triangles △ACE and △BCE: CA = CB, ∡1 = ∡2, and CE is shared. S.A.S. makes them congruent."
- Teach: "Watch the smaller triangles match"

**14 `right-guess`** · GUESS
- Screen: labels 3 and 4 at E, outlined; three choices.
- Learn: "So ∡3 = ∡4. They also form a linear pair. What kind of angles are they?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (right "Right angles", acute "Acute angles", cant "Can't tell"). Judge: right `right`; white squares appear at E.
- Check: right `h.clickSel('[data-opt="right"]')`; wrong `h.clickSel('[data-opt="cant"]')`.
- Feedback — right: "Yes: equal angles in a linear pair are right angles, by the Equal Pair Theorem. So CD ⊥ AB." · acute: "A linear pair adds to 180°, and these two are equal, so each is 90°: right angles." · cant: "A linear pair adds to 180°; equal halves make 90° each. The Equal Pair Theorem says so."

**15 `bisects`**
- Screen: $\overline{AE}$ and $\overline{BE}$ turn blue with matching ticks; the line through C and D turns blue.
- Learn: "And AE = BE, as corresponding sides, so E is the midpoint. Line CD is perpendicular to AB and bisects it."
- Teach: "Watch AE and BE get marked"

**16 `proof-p1`**
- Screen: `CH4.proof` page 1 (rows 1–6): 1 CA = CB and DA = DB · Given; 2 CD = CD · Reflexive property; 3 △ACD ≅ △BCD · S.S.S. Theorem; 4 ∡1 = ∡2 · Corresponding parts of congruent triangles are equal; 5 CE = CE · Reflexive property; 6 △ACE ≅ △BCE · S.A.S. Postulate.
- Learn: "The proof, page one: two congruences, first by S.S.S., then by S.A.S."
- Teach: "Read rows 1 to 6"

**17 `proof-p2`**
- Screen: page 2 (start 7): 7 ∡3 = ∡4 · Corresponding parts of congruent triangles are equal; 8 ∠3 and ∠4 are right angles · Equal Pair Theorem; 9 CD ⊥ AB · Definition of perpendicular; 10 AE = BE · Corresponding parts of congruent triangles are equal; 11 CD bisects $\overline{AB}$ · Definition of bisect.
- Learn: "Page two: equal angles in a linear pair are right, so CD ⊥ AB; equal halves mean CD bisects AB."
- Teach: "Read rows 7 to 11"

**18 `confess`** · CONFESSION
- Screen: D slides up through $\overline{AB}$ to (0, 1.5), on C's side; the arcs and ticks follow.
- Learn: "I have to confess: I only drew C and D on opposite sides of $\overline{AB}$. They can be on the same side too, so let's check that case."
- Teach: "Watch D move to C's side"

**19 `same-side`**
- Screen: the eleven rows replay quickly on the new figure: △ACD and △BCD overlap (S.S.S.), ∡1 = ∡2, △ACE and △BCE (S.A.S.), right angles at E, AE = BE.
- Learn: "Now △ACD and △BCD overlap, but every step still holds: S.S.S., then S.A.S., then the right angles and equal halves."
- Teach: "Watch the steps replay on the new figure"

**20 `bisect-seg`**
- Screen: proof clears; $\overline{AB}$; the compass, opening 4, swings arcs from A and from B; they cross at C and D.
- Learn: "The theorem gives a construction. To bisect $\overline{AB}$, swing arcs with the same opening from A and from B, so they cross at C and D."
- Teach: "Watch the arcs cross at C and D"

**21 `open-guess`** · GUESS
- Screen: three choices.
- Learn: "How wide must the compass be opened for those two arcs to cross?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (more "More than half of AB", any "Any opening", exact "Exactly AB"). Judge: right `more`. After the reveal the compass shrinks its opening below half of AB and the arcs stop meeting.
- Check: right `h.clickSel('[data-opt="more"]')`; wrong `h.clickSel('[data-opt="any"]')`.
- Feedback — more: "Yes: each arc has to reach past the middle of AB, so the opening must be more than half of AB." · any: "Not any: an opening of half AB or less never reaches past the middle, so the arcs don't cross. That's the rusted compass's trouble." · exact: "AB works, but so does any opening more than half of AB. The arcs just need to reach past the middle."

**22 `draw-cd`**
- Screen: the opening returns to 4; the straightedge draws line CD; M marks where it crosses $\overline{AB}$, with matching ticks on the halves.
- Learn: "Draw the line through C and D. It crosses $\overline{AB}$ at its midpoint."
- Teach: "Watch line CD cut AB in half"

**23 `bisect-why`**
- Screen: CA, CB gold; DA, DB pink; "Equidistant Points Theorem" flashes.
- Learn: "Why? The same opening from both ends makes CA = CB and DA = DB. By the Equidistant Points Theorem, CD is the perpendicular bisector."
- Teach: "Watch the equal distances get marked"

**24 `bisect-ang`**
- Screen: ∠A draws; the compass swings an arc from A crossing both sides at B and C; AB and AC gold.
- Learn: "Now bisect an angle. With A as center, draw an arc crossing the sides of ∠A at B and C."
- Teach: "Watch the arc cross both sides"

**25 `ang-arcs`**
- Screen: arcs with the same opening from B and from C meet at D inside the angle; the straightedge draws $\overrightarrow{AD}$; the two halves turn teal.
- Learn: "With B and C as centers, draw arcs with the same opening that meet inside the angle at D. Draw $\overrightarrow{AD}$: it bisects ∠A."
- Teach: "Watch the arcs meet at D"

**26 `ang-why-guess`** · GUESS
- Screen: △ABD and △ACD shade (dashed $\overline{BD}$, $\overline{CD}$); three choices.
- Learn: "Why does $\overrightarrow{AD}$ bisect ∠A? Which reason makes △ABD ≅ △ACD?"
- Teach: "Choose a reason, then the › arrow"
- Do: `W.options` (sas, asa, sss). Judge: right `sss`.
- Check: right `h.clickSel('[data-opt="sss"]')`; wrong `h.clickSel('[data-opt="sas"]')`.
- Feedback — sss: "Yes: AB = AC, BD = CD, and AD is shared. Then ∠BAD and ∠CAD correspond, so they're equal." · sas: "S.A.S. needs an equal angle, and that's what we want to show. The compass gave three pairs of sides: S.S.S." · asa: "We copied lengths, not angles. AB = AC, BD = CD and the shared AD make S.S.S."

**27 `tug-fig`**
- Screen: △TUG draws; ∠G outlined teal.
- Learn: "Your turn. Here's △TUG. Imagine bisecting ∠G and running the bisector down to $\overline{TU}$."
- Teach: "Look at △TUG and ∠G"

**28 `your-turn`** · YOUR TURN
- Screen: three choices.
- Learn: "Does the bisector of ∠G also bisect $\overline{TU}$?"
- Teach: "Choose an answer, then the › arrow"
- Do: `W.options` (always "Yes, always", notalways "Not always", never "Never"), `markWrong: true`. Judge: right `notalways`.
- Check: right `h.clickSel('[data-opt="notalways"]')`; wrong `h.clickSel('[data-opt="always"]')`.
- Feedback — notalways: "Right: here it meets $\overline{TU}$ well left of the middle. It lands in the middle only when GT = GU." · always: "Tempting, since it bisects the angle. The next step constructs it and checks." · never: "Sometimes it does: when GT = GU the two halves match by S.A.S. Here GT ≠ GU, so it misses."

**29 `your-turn-why`**
- Screen: the angle bisection plays on ∠G (arc, two arcs, ray); the ray meets $\overline{TU}$ at a teal dot; the midpoint of $\overline{TU}$ appears as a white dot 1.29 to its right.
- Learn (picked always): "Halving the angle doesn't halve the opposite side. GT is much shorter than GU, so the bisector lands closer to T."
- Learn (any other pick): "Constructed: the bisector lands at the teal dot, the midpoint is the white one. GT is shorter than GU, so it lands nearer T."
- Teach: "Compare the bisector's foot with the midpoint"

**30 `resolve1`** · HOOK RESOLVED
- Screen: the rusted compass and $\overline{AB}$ (−4 to 4) return; the compass puts its point on A and marks A′ on $\overline{AB}$, then on B and marks B′.
- Learn: "Back to the rusted compass. The trick: don't bisect AB itself. From each end, step inward by the stuck opening, to A′ and B′."
- Teach: "Watch the compass step in from each end"

**31 `resolve2`**
- Screen: the two cut-off pieces AA′ and BB′ flash gray with equal ticks; the middle of $\overline{A′B′}$ and the middle of $\overline{AB}$ are shown to be the same point.
- Learn: "We cut equal pieces off both ends, so $\overline{A′B′}$ has the same middle as $\overline{AB}$. And A′B′ is short enough for the arcs to cross."
- Teach: "Compare the middles of AB and A′B′"

**32 `resolve3`**
- Screen: arcs from A′ and B′ cross at (0, ±2.828); the straightedge draws the line through them; M lights blue; the learner's held answer appears in yellow beside "Yes" in blue (✓ if right).
- Learn (picked yes): "You said yes, and it works: arcs from A′ and B′ cross, and their line bisects A′B′, and so AB too."
- Learn (picked no): "It can be done: arcs from A′ and B′ cross, and the line through the crossings bisects A′B′, and so AB too."
- Teach: "Watch the arcs cross and the middle appear"

**33 `takeaway`** · TAKEAWAY
- Screen: on screen: "Points equidistant from a segment's ends lie on its perpendicular bisector. Two such points, found by arcs, bisect it."
- Learn: "Two points equidistant from a segment's ends fix its perpendicular bisector. That bisects segments; S.S.S. bisects angles."
- Teach: "Read the takeaway"

**34 `teaser`** · TEASER
- Screen: a row of standing figures of different heights (simple line art), tallest at the left, except one out of place; it blinks.
- Learn: "Next chapter: a bartender likes customers lined up from tallest to shortest, and one is out of place. How do we write 'taller than'?"
- Teach: "Next chapter: Inequalities"

**Interactions.**

| Beat | Widget | Right | Wrong |
| --- | --- | --- | --- |
| 4 hook-q (held, judged at 32) | `W.options` | yes | no |
| 6 equi-guess | `W.options` (feedback at 7) | line | mid |
| 7 equi-explore | `W.dragPoint` (explore, 3 marks) | three drags onto x = 0 (see beat) | drag to (1.5, 1) |
| 11 cd-guess | `W.options` | sss | sas |
| 14 right-guess | `W.options` | right | cant |
| 21 open-guess | `W.options` | more | any |
| 26 ang-why-guess | `W.options` | sss | sas |
| 28 your-turn | `W.options`, markWrong | notalways | always |

**Teacher's guide.**
- Concepts and coverage: equidistant points and where they lie (5–8); perpendicular bisector (8); the Equidistant Points Theorem and its proof, then the same-side case (9–19); bisecting a segment and the size of the opening (20–23); bisecting an angle and why it works by S.S.S. (24–26); an angle bisector need not bisect the opposite side (27–29); using the theorem to bisect with a fixed-opening compass (2–4, 30–32).
- Examples: the rusted compass and $\overline{AB}$; C and D on opposite sides and on the same side; $\overline{AB}$ bisected with opening 4; ∠A of 70°; △TUG.
- Where students go wrong: using an opening of half the segment or less; thinking the theorem needs C and D on opposite sides; assuming an angle bisector of a triangle hits the midpoint of the opposite side; giving S.A.S. as the reason in the angle bisection, which assumes what is to be shown.
- Background: the theorem's converse, that every point on the perpendicular bisector is equidistant from the endpoints, is also true and comes later; the explore at 7 only suggests it. Constructions with a fixed-opening ("rusty") compass have been studied since the Middle Ages; it was later shown that with a straightedge, a rusty compass can do every construction an ordinary compass can.

## 4. Shared widgets needed

One file, `lessons/shared/src/ch4.js`, exposing one global, `window.CH4` (the pure helpers are also on `module.exports` for Node tests in `lessons/shared/test/ch4.test.mjs`). It loads after `angles.js` in both `SHARED_SCRIPTS` and `GUIDE_SCRIPTS` of `build.mjs`, and uses `E`, `G`, `W` and `AN`. Everything below is used by two or more Chapter 4 lessons and is not in the shared code today.

| Piece | Used by |
| --- | --- |
| pure helpers | `circleX` 4.7, 4.8; `rayX` 4.1, 4.2; `reflect` 4.2, 4.5; `corr`/`match` 4.2, 4.3, 4.4, 4.5; `isometry` 4.1, 4.2, 4.4, 4.5, 4.6; `fourBar` 4.6, 4.7 |
| `CH4.poly`, `CH4.ticks`, `CH4.arcs` | all eight |
| `CH4.pick` | 4.1, 4.2, 4.3, 4.4, 4.5 |
| `CH4.compass`, `CH4.straightedge` | 4.7, 4.8 |
| `CH4.frame` | 4.6, 4.7 |
| `CH4.proof` | 4.4, 4.6, 4.8 |

### 4.1 Contract (same as `W.*`)

- World figures size their strokes, labels, marks and hit areas in px × `scene.uiScale`, so they stay legible when the camera zooms.
- Methods return an E `Anim` unless marked *(instant)*. Every Anim's end state is a pure function of the widget's stored state, so the player's instant replay (`scene.instant`) of earlier beats lands every figure, mark and tool exactly where the live run left it. No state lives only in timers or the DOM.
- Guess widgets have the base fields: `draft` (undefined until the learner acts), `setDraft(v)` *(instant)*, `on(fn)`, `onChange` (owned by the player), `lock()`, `destroy()`, `mobs`, plus `reveal(right)` Anim and `judge()` → `'right' | 'wrong' | undefined` (undefined before `reveal`). `ctx.ask` restores a committed pick on rebuild with `setDraft` then `lock`; the beat re-runs `reveal`.
- Explore widgets: `ctx.explore` returns at once on rebuild, so each explore widget has an *(instant)* setter (`setDraft`, `setAngle`) that the beat calls after `await ctx.explore(...)` to apply the end pose in both runs.
- Every interactive element is keyboard-reachable (`tabindex="0"`, a `role`, an `aria-label`) and carries the data attribute named below for `check.config.mjs`.

### 4.2 Pure helpers

- `CH4.circleX(c1, r1, c2, r2)` → `[]` | `[p]` | `[p, q]`: where two circles cross. With two points, the first lies to the left of the direction c1 → c2. Tangency within 1e-9 gives one point. Tests: `circleX([0,0], 5, [6,0], 5)` → `[[3,4],[3,-4]]`; `circleX([-4,0], 3, [4,0], 3)` → `[]`.
- `CH4.rayX(p, deg1, q, deg2)` → `[x, y]` | `null`: where the ray from p at heading deg1 meets the ray from q at heading deg2 (degrees counterclockwise from +x); `null` when parallel or when the crossing is behind either start. Test: `rayX([-2.5,-1.5], 40, [2.5,-1.5], 120)` lies above the x-axis with both headings matching.
- `CH4.reflect(pts, a, b)` → a new array of points reflected across line ab.
- `CH4.corr(src, dst)` → `{ letter: letter }` pairing letters by position: `corr('ABC', 'FED')` → `{A:'F', B:'E', C:'D'}`. Throws if the lengths differ or a name repeats a letter.
- `CH4.match(src, dst, part)` → the corresponding part's name: `match('ABC', 'FED', 'AB')` → `'FE'`; `'B'` → `'E'`; `'CAB'` → `'DFE'`.
- `CH4.isometry(from, to)` → `{ mirror, angle, shift, map(p) }`: the rigid motion taking `from[i]` to `to[i]` (two or more points); `mirror` is true when it reverses orientation; `angle` in degrees; `shift` [dx, dy]; `map` applies it. Throws when the two point sets are not congruent (pairwise distances differ by more than 1e-6 of the figure's size).
- `CH4.fourBar(p1, p2, l2, l3, l4, theta, prev)` → `{ p3, p4 }` | `null`: a four-sided frame p1-p2-p3-p4 with p1, p2 pinned, side p2p3 of length l2 at interior angle `theta` (degrees) at p2, p3p4 = l3, p4p1 = l4. Of the two closings it returns the one nearer `prev` (an earlier `{ p3, p4 }`), so dragging never jumps branches; `null` when the frame can't close.

### 4.3 `CH4.poly(scene, verts, opts)` → fig

- `verts`: an object `{ A: [x, y], B: [x, y], … }` in drawing order (names are the keys), or an array of points for an unnamed polygon (names `'0'`, `'1'`, …). 3 to 50 vertices.
- `opts`: `{ color '#ffffff', width 2, fill null, fillOpacity 0.12, dash null | [a, b] (px), labels true | false | { A: 'A′' } (text overrides), labelGap 16 (px), labelSize 20, dots false, z 10 }`. A label sits outside the figure on the bisector of its vertex's angle.
- Returns:
  - `p(name)` → `[x, y]` *(instant)*; `side(key)` → the side's Line mob (`'AB'` or `'BA'`); `label(name)` → its Label mob.
  - `angle(key, o)` → an `AN.arc` at the vertex (`'B'` for the angle between its two neighbors, or three letters `'CAB'`), made on first use and cached; `o` goes to `AN.arc`.
  - `show({ runTime 1.2, labels true })` Anim: sides draw on with `Create`, staggered, then labels `Write`. `hide()` Anim.
  - `mark(key, { n 1, color, kind 'tick' | 'arc' | 'right', recolor true })` Anim: n ticks across side `key`, n concentric arcs at angle `key`, or a right-angle square; with `recolor` the side or angle arc turns `color` too. `unmark(key)` Anim.
  - `color(key, color)` Anim (a side or an angle arc); `glow(key)` Anim (`Indicate`).
  - `measure(key, { digits 1, unit '' | '°', color })` → a Label mob showing a side's length or an angle's measure, kept up to date while the figure moves.
  - `copy(opts)` → a new fig on the same vertices; by default the tracing look (dash [6, 4], color and fill `#888888`, fill opacity 0.12, labels off).
  - `setVerts(verts)` *(instant)*: move vertices; sides, labels, marks, arcs and measures follow. `moveTo(verts, { runTime 1 })` Anim: the same as a tween.
  - `moveOnto(target, order, { runTime 1.6 })` Anim: the rigid motion (from `CH4.isometry`) that puts vertex `order[i]` of this figure on the i-th vertex of `target` (another fig). If the motion keeps orientation, it slides and turns; if it reverses it, it slides and turns to line up with the target's mirror axis, then flips (a squash through zero width across that axis), then settles. Ends exactly on the target. Throws if not congruent.
  - `region(pad 0.6)` → `{ x0, y0, x1, y1 }` world box including labels and marks; `mobs`.

### 4.4 `CH4.ticks` and `CH4.arcs`

- `CH4.ticks(scene, p, q, n, { color '#ffffff', len 10, gap 4, width 2 })` → `{ show() Anim, hide() Anim, setEnds(p, q) (instant), mobs }`: n short strokes across the middle of pq, `len` px long and `gap` px apart.
- `CH4.arcs(scene, v, p, q, n, { color '#ffffff', rpx 26, step 5, width 2, right false })` → the same shape of object: n concentric arcs at vertex v between rays vp and vq at radii rpx, rpx + step, …, px; `right: true` draws a square instead.
- `CH4.poly`'s `mark` uses these; lessons use them directly on figures that are not polygons (a shared side drawn alone, the angles at a crossing).

### 4.5 `CH4.pick(scene, items, opts)` → guess widget (tap parts of figures)

- `items`: `[{ id, fig, part }]`, where `part` is a side key (`'BC'`) or an angle key (`'B'`, `'CAB'`) of a `CH4.poly`; or `[{ id, mob, hit }]` for any mob, with an optional hit mob.
- Hit areas, transparent and on top: a side gets a 28 px-wide band along it, trimmed 18 px at each end so the corners stay free for angles; an angle gets a 44 px-radius wedge between its sides. Each is a DOM element with `role="button"`, `tabindex="0"`, `aria-label` ("side B C", "angle B"), `aria-pressed`, and `data-part="<id>"`. Enter or Space toggles.
- `opts`: `{ need 1, max need, markWrong false }`.
- Behavior: a tap toggles a part between its own color and yellow (width 3.5 px). With `need: 1` a new tap moves the pick. With `need > 1`, a tap beyond `max` drops the oldest pick. `draft` is the id (need 1) or the sorted array of ids once exactly `need` are picked, and undefined otherwise, so Continue unlocks only with enough picks.
- Returns the base fields plus:
  - `picked()` → the current array of ids *(instant)*.
  - `reveal(right)` Anim (`right` an id or an array): blue overlays on the right parts (a 4 px truth-blue stroke on a side; a 3 px truth-blue arc on an angle); picks stay yellow; a green ✓ (`W.mark`) beside each picked right part; a red ✗ beside each picked wrong part only when `markWrong`.
  - `judge()` → `'right'` when the picked set equals the right set, `'wrong'` otherwise.
  - `pointOf(id)` → `[x, y]`, the middle of the part (for captions and tests).
- Events: `on(fn)` gets the draft on every change; `onChange` as in the base.

### 4.6 `CH4.compass(scene, opts)` → tool

- `opts`: `{ at [x, y] (metal point), r 2 (opening), heading 60 (degrees, from the point to the pencil), leg 4, rust false, color '#ffffff', z 25 }`. Drawn as two legs hinged at a knob, the metal point at `at`, the pencil at `at + r·(cos heading, sin heading)`; with `rust`, gray speckles on the legs.
- Returns:
  - `show()` / `hide()` Anims.
  - `moveTo(p, { runTime 0.8 })` Anim: lifts and carries the metal point to p, opening and heading kept.
  - `open(r, { runTime 0.6 })` Anim: changes the opening by spreading the legs. With `rust` and a new r, it plays a shudder and the opening stays the same.
  - `setTo(p, q, { runTime 0.9 })` Anim: metal point to p, pencil to q, so the opening becomes |pq| ("set the compass to this length").
  - `arc(fromDeg, toDeg, { color '#888888', width 1.5, dash null, runTime 1 })` → `{ mob, anim }`: the pencil sweeps from heading `fromDeg` to `toDeg` (the sign of to − from gives the direction) while an arc mob draws on in step; the mob stays in the scene after the tool moves.
  - `circle(opts)` → `{ mob, anim }`: a full turn.
  - `glow(color)` Anim: a thin line between point and pencil shows the opening in `color`, for "the compass now holds AB".
  - `state()` → `{ at, r, heading }` *(instant)*; `setState(s)` *(instant)*.
  - `region()`; `mobs`.

### 4.7 `CH4.straightedge(scene, opts)` → tool

- `opts`: `{ color '#ffffff', z 24 }`.
- `draw(p, q, { extend 0 (world units past each end), ray false (extend past q only), color '#ffffff', width 2, dash null, runTime 1 })` → `{ mob, anim }`: the straightedge slides in along pq, the line draws on, the straightedge fades out; the line mob stays.
- `show()` / `hide()` Anims; `mobs`.

### 4.8 `CH4.frame(scene, opts)` → explore widget (jointed frames)

- `opts`: `{ pts [[x, y], …] (3 or 4 points, in order), pins [i, …] (pinned vertices, drawn as gray pins), drag i (the vertex with the white handle), colors [side colors] (default white), joint 'dot' }`.
- Solving while dragging:
  - 3 points, 2 pins: rigid. The handle follows the pointer at most 0.15 world units, then on release springs back (0.3 s) with three small shakes.
  - 3 points, 1 pin: the whole triangle turns about the pin, following the pointer's direction.
  - 4 points, 2 adjacent pins: a four-bar linkage through `CH4.fourBar`; the handle's vertex is held on its circle about its pinned neighbor; the branch stays continuous; when it can't close, it stops at the nearest pose that does.
- DOM: the handle has `role="slider"`, `tabindex="0"`, `aria-label`, `aria-valuenow` (the driving angle), and `data-pin="<i>"`; ← and → change the driving angle by 2°.
- Returns `on(fn)` (fn gets `{ pts, angles }` on every move), `onRelease(fn)` (fn gets `{ moved }`, the distance from the handle's starting spot to where it was let go, before any spring-back), `lock()`, `pts()` *(instant)*, `angles()` → interior angles in degrees *(instant)*, `setAngle(deg)` *(instant)*: sets the driving angle (the interior angle at the handle's pinned neighbor), `bendTo(deg, { runTime 1 })` Anim, `region()`, `mobs`. `draft` stays undefined (it is not a guess widget).

### 4.9 `CH4.proof(scene, rows, opts)` → the `W.proof` widget, numbered from `start`

- Same `rows` and `opts` as `W.proof` (at most 7 rows, reasons ≤ 60 characters), plus `start` (default 1). It calls `W.proof` with `numbered: false` and puts each row's number in front of its statement in gray KaTeX (`\textcolor{#888888}{n.}\;`), so pages of a long proof keep their numbers (4.4 rows 1–4 and 5–8; 4.6 rows 1–5, 6–11, 12–16; 4.8 rows 1–6 and 7–11). It returns the `W.proof` widget unchanged (`show`, `blank`, `fill`, `set`, `flash`, `mark`, `rowBox`, `inset`, `hide`, `mobs`), with the same `data-row` DOM.

### 4.10 Reused without change

`W.options`, `W.choice`, `W.sorter`, `W.dragPoint`, `W.pathMarker`, `W.proof`, `W.mark`, `AN.arc`, `AN.fan` (with `drag`), `G.*`, and the engine's Label and Text. No change to existing shared files is needed beyond adding `ch4.js` to the two script lists.

## 5. Decisions

Each open question, decided with the most faithful default.

1. **Lost openings.** The last lesson's opening scene is missing from the text copy, so its hook is the lesson's own rusted-compass exercise. The constructions lesson's opening cartoon cannot be reproduced or quoted, so its hook is the lesson's own scene of Euclid's two tools. No lesson needs a generic placeholder.
2. **The star solid** is drawn from its true coordinates. The three triangle shapes are shown beside it, not pinned to places on it, because the text does not say where they are.
3. **The lizard print** is not reproduced. Our own tile keeps the source's number: a 50-vertex polygon (6 + 2·22) that tiles by translation and has no mirror symmetry. The artist is named only in the guide.
4. **Rebuilt figures** (the text lost or never gave coordinates): △FEB with ∠B ≈ 116° (obtuse, scalene); △JAN acute; △MAY right at Y; Example 1 and Example 2 from their givens; HON; the canyon map; the kite with CH = CD; the lake; △PEA with R on $\overline{PA}$ and ∠1, ∠2 at R (the fix adds ∡PER = ∡AER); △PLM with U placed at the middle by eye; HODR; △PAK and △CKA; △LEG and △ION with angles 40°, 60°, 80° and scale 1.6; △TUG; the PUMA lengths 4, 3, 3.5 and 2.5 (the text gives segments without lengths). Each uses only facts the text states.
5. **Names on screen**: S.A.S. Postulate, A.S.A. Postulate, Third Triangle Theorem, Isosceles Triangle Theorem, Isosceles Triangle Converse, S.S.S. Congruence Theorem ("S.S.S. Theorem" in reasons), Equidistant Points Theorem; the two corollaries keep their sentences and get no names. The reason for reading parts off congruent triangles is always written in full: "Corresponding parts of congruent triangles are equal".
6. **Proofs shown** are exactly the source lesson's: the two examples (4.3), the canyon proof (4.4), the isosceles proof and the equiangular corollary (4.5), the S.S.S. proof (4.6), the "why" of each construction (4.7, 4.8), and the Equidistant Points proof in both cases (4.8). The Third Triangle Theorem (4.4) and the Isosceles Triangle Converse (4.5) get one-beat outlines taken from those lessons' own exercises, since later lessons depend on them. Side-side-angle is not shown, since the chapter doesn't discuss it.
7. **Long proofs** are split into pages of at most seven rows (`CH4.proof` keeps the row numbers). 4.4's proof lists D-B-E in its given so the vertical angles have a source. 4.6's proof covers only the case where $\overline{BP}$ crosses $\overline{AC}$ between A and C; the other cases are in the guide.
8. **Confessions** only where something is taken back: 4.1 (isosceles means at least two), 4.2 (a tracing may be turned over), 4.5 (the second triangle was the same one), 4.6 (one straw triangle proves nothing), 4.8 (C and D on the same side). None in 4.3, 4.4 or 4.7.
9. **Held guesses**: 4.2 (the odd tile), 4.7 (can △ABC be copied with these tools), 4.8 (can the rusted compass still bisect).
10. **People**: Louis Poinsot, Lewis Carroll (as the author of Alice's story), Alexander Graham Bell and Euclid are named. The source's two named students are not used; their questions come from "a friend" or are asked plainly.
11. **Languages (4.3)**: German, Italian, Turkish and Greek words are shown with their letters; French is the learner's guess at the end. The Chinese version is mentioned only in the guide, because it isn't an abbreviation.
12. **The canyon strides** are drawn as marks with no numbers, since the text gives none.
13. **Recipes (4.1)**: the source asks learners to draw △OCT, △NOV and △DEC with ruler and protractor; the lesson draws them after the guess. △DEC is drawn as its recipe reads, which makes it a mirror image of △OCT; the turned-over fit is shown and explained in the next lesson.
14. **△GHI shows 60° angles** in 4.1 as measurements, before 4.5 proves equilateral implies equiangular.
15. **Definitions use "iff"**, as taught in the first chapter.
16. **Colors**: the chapter's equal-part convention (section 2.3); 4.1 has its own table. The rusted compass is drawn with gray speckles, not a new color.
17. **Teasers**: each points to the next lesson's own opening scene; the last one points to the next chapter's first opening (a bartender who wants customers lined up tallest first, with one out of place) and says "Next chapter: Inequalities".
18. **Beat counts** run 31 to 39 designed beats per lesson plus the quote beat, in line with the rewritten earlier lessons.
