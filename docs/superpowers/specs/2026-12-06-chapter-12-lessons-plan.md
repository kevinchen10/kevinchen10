# Chapter 12 lessons: plan (circles)

Date: 2026-12-06. Status: plan for the build lane. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner except the items listed at the very end under "NOT IN THE BOOK (needs the owner's OK)", none of which is planned in.

## 1. Scope

One lesson per lesson of the source's Chapter 12, in its order. The chapter names the parts of a circle (radius, chord, diameter, tangent, secant, arcs), proves how a line through the center treats a chord, how a tangent meets its radius, how chords and arcs match, and how every angle that reaches a circle (central, inscribed, with its vertex inside or outside) is measured by the arcs it cuts off; it ends with the two tangent segments from a point and the products of the pieces of crossing chords and secants. The chapter's summary and review is not a lesson.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `12-1-circles-radii-and-chords` | Circles, Radii, and Chords | 1 + 34 |
| `12-2-tangents` | Tangents | 1 + 29 |
| `12-3-central-angles-and-arcs` | Central Angles and Arcs | 1 + 30 |
| `12-4-inscribed-angles` | Inscribed Angles | 1 + 29 |
| `12-5-secant-angles` | Secant Angles | 1 + 28 |
| `12-6-tangent-segments` | Tangent Segments | 1 + 29 |
| `12-7-chord-and-secant-segments` | Chord and Secant Segments | 1 + 30 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Numbers we chose (coordinates, radii, the slant of a drawn chord, the readout positions of a dragged point) are measurements, listed with each lesson's *World* and in the Decisions; no number a learner computes is ours.

**Gaps in the source copy, and what we did (details in section 5).**
- 12.1: whole. The ants drawing is a credited museum drawing; we never redraw it (D3).
- 12.2: whole. The cartoon printed at the end of the previous lesson is not used (D9).
- 12.3: whole, except the rainbow diagram's labels; the text gives everything we draw (sun on the horizon: half; sun higher: less than half; the 120° example).
- 12.4: whole. The theater's seat letters (L, H, P, A, B) survive in the text.
- 12.5: the four figures that show a fixed angle with its vertex inside, then outside, lost their numbers in our copy. The lesson shows the same claim with a live drag and measured arcs, not invented figure numbers (D24). The Escher woodcut is named, never redrawn (D22).
- 12.6: whole. The eclipse diagram is rebuilt from what the text states (two circles, two common tangent lines crossing at E) and drawn not to scale (D30).
- 12.7: whole. The tunnel numbers (2,412 miles, 188 miles, 42.2 minutes) and the worked example (x = 13) survive.
No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (already in `lessons/shared/quotes.json` under the seven folder names), the chapter review, the problem sets' fill-in proofs beyond the one your turn per lesson, the Ferris wheel and the op-art chords (problem sets of 12.1 and 12.2), the star-trail photograph (12.3), the crushed hat (12.4), the statue cartoon (12.5) and the problem from a Korean geometry book (12.7).

## 2. Rules every Chapter 12 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only where the lesson takes back something it showed or said (12.1 and 12.4 only: D6, D20); one **YOUR TURN** whose tempting wrong answer gets its own explanation beat; **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last) that states on screen what to keep; the **TEASER** (12.7's points to the next chapter). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat; the builder writes *Ask*/*Answer* from them, as Chapters 4–11 do (Ask = the beat's question, or for narration the question its caption answers; Answer = what the beat shows, with its reason; for guesses, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs, the right one first. A teach line after a reveal is *Teach after*.
- **Held guesses** (answered early, judged in the resolve beat; the Chapter 3 pattern: the pick lives in `S`/`ctx.store`, `ctx.ask` returns it on a rebuild, the resolve beat rebuilds the options, calls `setDraft(saved)`, `lock()`, then `reveal()`): 12.1 `ring-guess`, 12.2 `fly-guess`, 12.3 `rainbow-guess`, 12.4 `seat-guess`, 12.5 `sum-guess`, 12.6 `eclipse-guess`, 12.7 `tunnel-guess` (D38). At the held beat itself the yellow pick stays in its box and nothing is revealed; its after-caption says the guess is saved.
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray counter ("spots: 1 of 3"), and on a rebuild restore the explored state from `ctx.store` (`handle.setDraft(saved)`, then `lock()`).
- Files per lesson, as in Chapters 5–11: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. Each `lesson.config.json` lists `"../shared/src/ch6.js", "../shared/src/ch12.js"` first in both `scripts` and `guide.scripts`, the way Chapter 6 lessons load `ch6.js` (D41); `build.mjs` is not touched.

### 2.2 Notation and names

- **A circle is named by its center**: "circle O". Its radius length is r and its diameter length d (italic letters, so `tint` can color them). Points on a circle are capital letters; the center is O unless the source names it otherwise (H in 12.1's your turn, N in 12.2's, B in 12.3's, R in 12.4's).
- **Arcs.** A minor arc is written with its two endpoints under an arc sign, $\overgroup{AB}$ (KaTeX `\overgroup{AB}`), and read "arc AB"; a major arc or a semicircle gets a middle letter, $\overgroup{ACB}$. Its degree measure is $m\overgroup{AB}$, read "the measure of arc AB". Captions say "arc AB" in words wherever the symbol isn't needed; equation lines always use the symbol. Arc measures always carry °.
- Angle ∠AOB and its measure ∡AOB, segment $\overline{AB}$ and its length AB, triangle △ABC, perpendicular ⊥, congruent ≅, similar ∼ (letters in matching order), as in Chapters 2–11.
- Products of two lengths are written with a raised dot, `PA \cdot PB`; a number times a letter with no sign (`2r`, `2x`); halves as `\tfrac{1}{2}` before a parenthesis or an arc, `\tfrac{1}{2}\,m\overgroup{BC}`.
- Units in words in captions ("miles", "minutes"); figure labels use "mi". Most figures are unitless, as in the source.
- **Names.** Numbers never appear. Each statement gets one name, given where it first appears (the name in the caption, the statement on a `CH6.card`), and used unchanged afterward. The source's own names are kept (the Arc Addition Postulate, the Intersecting Chords Theorem, the Secant Segments Theorem); the others are ours, built from what each statement says. Card texts are our wording and share no run of 7 words with the source:

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| Circle (recalled) | A circle is every point of a plane that lies one fixed distance from one fixed point, its center. | 12.1 |
| Concentric (definition) | Circles in one plane are concentric when they share the same center. | 12.1 |
| Radius (definition) | A radius is a segment from the center to a point of the circle. Its length is also called the radius. | 12.1 |
| Equal Radii Corollary | Every radius of a circle has the same length. | 12.1 |
| Chord, diameter (definitions) | A chord is a segment whose two ends lie on the circle. A diameter is a chord through the center, and d = 2r. | 12.1 |
| Perpendicular Chord Theorem | A line through the center that is perpendicular to a chord cuts that chord into two equal halves. | 12.1 |
| Chord Midpoint Theorem | A line through the center and the midpoint of a chord that isn't a diameter is perpendicular to the chord. | 12.1 (D6) |
| Chord Bisector Theorem | The perpendicular bisector of any chord passes through the circle's center. | 12.1 |
| Tangent (definition) | A tangent is a line in a circle's plane that meets the circle at exactly one point, its point of contact. | 12.2 |
| Tangent Radius Theorem | A tangent line meets the radius at its point of contact at a right angle. | 12.2 |
| Converse of the Tangent Radius Theorem | A line perpendicular to a radius at the radius's outer end touches the circle only there: it is a tangent. | 12.2 |
| Central angle (definition) | A central angle is an angle with its vertex at the circle's center. | 12.3 |
| Degree measure of an arc (definition) | A minor arc measures the same as its central angle. A semicircle measures 180°, a major arc 360° minus its minor arc, a whole circle 360°. | 12.3 |
| The Arc Addition Postulate | If C lies on arc AB, then $m\overgroup{AC} + m\overgroup{CB} = m\overgroup{ACB}$. | 12.3 |
| Equal Chords Theorem | In one circle, chords of equal length have minor arcs of equal measure. | 12.3 |
| Equal Arcs Theorem | In one circle, minor arcs of equal measure have chords of equal length. | 12.3 |
| Inscribed angle (definition) | An inscribed angle has its vertex on a circle, and each of its sides crosses the circle at a second point. | 12.4 |
| Inscribed Angle Theorem | An inscribed angle measures half of the arc it intercepts. | 12.4 |
| Same Arc Corollary | Inscribed angles that intercept one arc, or arcs of equal measure, are equal. | 12.4 |
| Semicircle Corollary | If an inscribed angle's sides pass through the two ends of a diameter, the angle is 90°. | 12.4 |
| Secant (definition) | A secant is a line that crosses a circle at two points. | 12.5 |
| Secant angle (definition) | A secant angle's sides lie on two secants, and each side meets the circle at some point besides the vertex. | 12.5 |
| Inside Secant Angle Theorem | A secant angle with its vertex inside the circle measures half the sum of its own arc and its vertical angle's arc. | 12.5 |
| Outside Secant Angle Theorem | A secant angle with its vertex outside the circle measures half the far arc minus the near arc. | 12.5 |
| Tangent segment (definition) | A tangent segment is a piece of a tangent line that has the point of contact as one end. | 12.6 |
| Tangent Segments Theorem | From a point outside a circle, the two tangent segments to the circle have equal lengths. | 12.6 |
| The Intersecting Chords Theorem | When two chords cross inside a circle, the two pieces of one chord have the same product as the two pieces of the other. | 12.7 |
| Secant segment (definition) | A secant segment meets the circle at two points, and only one of them is its endpoint. | 12.7 |
| The Secant Segments Theorem | For two secant segments from one outside point, each whole segment times its outside part gives the same product. | 12.7 |

- Words defined in a caption (no card): **minor arc**, **major arc**, **semicircle** (12.3), **intercept** (12.4: an angle intercepts the arc that lies inside it, between the points where its sides cross the circle), **inscribed in an arc** (12.4), **external point** (12.6: a point outside the circle), **construction** steps (12.6, recalling straightedge-and-compass constructions).
- Earlier results keep the names earlier chapters give them and are recalled by their idea, never by a lesson number: the definition of a circle, its center and radius (the compass constructions), diameter, the Equidistant Points Theorem ("two points each equidistant from a segment's ends fix its perpendicular bisector"), "through a point there is exactly one perpendicular to a line", the HL Congruence Theorem, S.A.S., S.S.S., the Isosceles Triangle Theorem, the Exterior Angle Sum Theorem, vertical angles, the Pythagorean Theorem, the A.A. Similarity Theorem, the Means-Extremes Property, the tangent ratio (opposite over adjacent), the Betweenness of Points Theorem, an indirect proof ("suppose the opposite and reach a contradiction"), substitution.

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF` (every circle and every point is white); muted `#888888` (construction arcs, ghost lines, the hidden part of a scene, "?" marks, counters, "not to scale" notes); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗. The rainbow, the sky, the sun, the moon and the earth are drawn in white and gray, never in color, so no color means two things.

Chapter convention (each lesson's table lists every quantity and every reuse of a color in a scene where its first quantity is absent):

| Color | Role in the chapter |
| --- | --- |
| gold `#F0AC5F` | a **radius** and its length r: OP (12.1), OA (12.2), the radii of the proofs (12.3, 12.4), OA and OB to the points of contact (12.6) |
| pink `#EE8FC6` | the **chord** in focus and its halves (12.1, 12.3); the **second arc** of a secant angle (12.5: the vertical angle's arc inside, the near arc outside); PB (12.7) |
| teal `#5CD0B3` | a **tangent** line or tangent segment (12.2, 12.6); the **intercepted arc** (12.3, 12.4, 12.5); PA (12.7) |
| lavender `#C08CE8` | the **angle in focus**: central (12.3), inscribed (12.4), secant (12.5); the line through the center (12.1); PC (12.7) |
| periwinkle `#8C93F5` (captions say "violet") | a **diameter** (12.1, 12.4); the **major arc** (12.3); PD (12.7) |

Equal angles that are not the angle in focus are marked the classic way, with white arcs (one arc, two arcs), as Chapter 11 did. Fills are 0.2 opacity unless a beat says otherwise. Arc highlights are 5 px strokes laid over the 2 px white circle, so the circle stays visible under them.

### 2.4 Judging (as the pilot and Chapters 1–11)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Readouts (`CH7.readout`) and live arc labels show in both modes; they are measurements, never verdicts (no green, no red; a blue frame may mark "this one").

### 2.5 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; `CH6.card` names at most 48 characters, texts at most 240.
- Directions name the object and the action and describe a control by its look ("Drag the white dot at P", "Tap 4, 8 or 10 below").
- Captions are written here in Unicode for reading; the builder writes formulas in KaTeX (`$m\overgroup{AB}$`, `$\tfrac{1}{2}$`, `$PA \cdot PB$`).

### 2.6 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `CH12.eqs`, `CH7.readout`, `CH6.card`, `CH6.keep`) return insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`).
- Circle figures are framed square: each *World* gives a box about as tall as wide, so a circle looks round and the frame fits it on every stage. A wide scene (12.2's throw, 12.3's rainbow, 12.6's eclipse, 12.7's tunnel) stacks its HUD above the figure on a stage narrower than 700 px.
- `CH12.eqs` sits beside the figure on a wide stage and above it on a narrow one (at most 4 lines on a phone; older lines fade).
- Arc labels sit outside the circle beside the arc's midpoint, 0.45 units out, and are pushed apart when two would overlap (`CH12.circle` handles it). Point names sit outside the circle, away from the center.
- Scenes that are not to scale (the sun and moon in 12.6, the tunnel's depth in 12.7, the theater in 12.4) carry a gray "not to scale" note.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Takeaway lists use `CH6.keep`, measured and stacked.

### 2.7 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing; regions fill after their outline is drawn.
- **Artwork is never redrawn.** The army ants drawing (12.1) and Escher's woodcut (12.5) are replaced by our own simple stand-ins, and the caption names the original: the ants become short gray dashes walking on rings, "after a drawing kept by the American Museum of Natural History" (D3); the woodcut becomes our own circle with six equilateral triangles meeting at the center and rows of smaller gray triangles toward the rim, named in the caption as M. C. Escher's woodcut *Circle Limit IV* (D22). Nothing is traced.
- Scenes the text describes are rebuilt from the text alone: the whirled weight on a rope (12.2), the rainbow over a horizon (12.3), the theater with its screen and seats (12.4), the sun, moon and earth with the shadow lines (12.6), the earth with two straight tunnels (12.7).
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- No proofs beyond what the source lesson does: 12.1 proves its three theorems (HL; the Equidistant Points Theorem; an indirect proof); 12.2 proves both tangent theorems indirectly; 12.3 proves both chord-arc theorems (S.S.S., S.A.S.) and assumes the Arc Addition Postulate; 12.4 proves the Inscribed Angle Theorem only for the case with the center on a side, as the source does, and states the corollaries; 12.5 proves both secant angle theorems with the Exterior Angle Sum Theorem; 12.6 proves the Tangent Segments Theorem (HL) and justifies both constructions; 12.7 proves both product theorems with similar triangles. The other two cases of the Inscribed Angle Theorem go to the guide (D20).
- US spelling everywhere a person reads (center, color, gray, meter, labeled, theater).

### 2.8 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, and what it leaves out.
- **Arc**: hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors** and **World** (coordinates the builder cannot derive; world units, y up; angles in degrees counterclockwise from +x; "P at 40°" means the point of the circle in that direction from its center).
- **Habits**: (a) every construction or proof trick as need → idea → do beats; (b) the tint list; (c) every equation rewrite shown with `TransformMatchingTex` (TMT), what moves and where substituted symbols fly from (`extra`); (d) every live or morphing figure, what the learner moves and which measures update.
- **Beats**: number, id, kind (scene, reveal, guess, explore) and marker. *Screen*, *Learn*, *Teach*; guess beats add *Do* (widget and ids), *Check* (right and wrong walkthrough actions) and *After*; explore beats add *Do* and *Done*.
- **Interactions** table for `check.config.mjs`, then the **Teacher's guide** (big idea and time, concepts and how covered, examples, where students go wrong, background for the teacher).
- Checker selectors: `W.options` `[data-opt="<id>"]`; handles `h.drag(from, to)` in world coordinates from the handle's position (also reachable as `[data-handle="<id>"]`).

---

## 3. The lessons

### 3.1 `12-1-circles-radii-and-chords`: Circles, Radii, and Chords

**From the source.** Blind army ants follow one another's scent trails, and a group cut off from its path can start milling in circles; in one recorded case ants circled for more than thirty hours, until all of them were dead. The path is a circle; the rings in the drawing seem to share a center (concentric). The lesson recalls the circle (all points of a plane at one distance from a point), its center and radius, names a circle by its center, gives "radius" its second meaning (a segment), states that all radii are equal, defines chord and diameter, notes d = 2r, and proves three theorems about a line through the center and a chord: perpendicular to it ⇒ bisects it; bisects it (not a diameter) ⇒ perpendicular to it; and the perpendicular bisector of a chord passes through the center (indirectly). The problems add a pebble's ripples (concentric circles) and the your turn, circle H. Left out: the Ferris wheel, the other proofs and drawings of the problem sets.

**Arc.**
- Hook: the ants' rings (beats 2–4; held). Resolved early, in `concentric` (9): the rings share one center, so they are concentric circles (D4).
- Confession (`confess`, 25): the proof that a line through the center and a chord's midpoint is perpendicular quietly needed O and the midpoint to be two points; a diameter breaks it, so the theorem excludes diameters (D6).
- Your turn (`your-turn`, 31): circle H, where diameter RA halves chord BU at M, HU = 5, HM = 3: find BU (8). Tempting wrong answer: 4, which is only MU, half the chord. Explained in `your-turn-why` (32) and `your-turn-double` (33).
- Takeaway (34); teaser (35): a line that touches a circle at one point, and a weight whirled on a rope.

**Colors.**

| Quantity | Color |
| --- | --- |
| a radius and its length r (OP, the radii fan, OA and OB in the proof, HU = 5 in the your turn) | gold |
| the chord in focus and its halves (AB, AC, CB; BU, BM, MU in the your turn) | pink |
| a diameter and its length d (the chord through O; RA in the your turn) | violet |
| the line through the center in the three theorems (OC) | lavender |
| the constructed perpendicular bisector | white, dashed |
| HM = 3 in the your turn; circles, points, right-angle and tick marks | white |
| the ants, the ripples, the compass and its arcs, the "suppose" ghost | gray |

**World.**
- Ants (`ants`…`ring-guess`, `concentric`): O (0, 0) is never marked before `concentric`. Four rings with radii 1.0, 1.7, 2.4 and 3.1; on each ring, 10 to 18 gray dashes 0.22 long, evenly spaced, each tangent to its ring, moving counterclockwise at 0.25 units per second (instant mode: still). A few loose dashes sit off the rings. Box (−4, −3.8)–(4, 3.8).
- Main circle (`compass`…`radii-equal`, and every later figure except the your turn): circle O, center (0, 0), r = 3. Box (−4.2, −3.8)–(4.2, 3.8).
- `drag-p`: P rides `CH12.onCircle([0,0], 3, { snapDeg: 5 })`, starting at 40° (2.298, 1.928).
- `ripples`: the drop point (0, 0); five rings grow from radius 0 to 3.4 in turn, 0.6 s apart, fading as they grow; afterward they rest at radii 0.7, 1.4, 2.1, 2.8, 3.4.
- `chord`, `through-center`, `diameter`, `d-2r`: A at 200° (−2.819, −1.026); B rides `onCircle([0,0], 3, { from: 30, to: 190, snapDeg: 5 })`, starting at 100° (−0.521, 2.954); AB = 6 sin(½ · the arc between them), 4.60 at the start. AB is 6.00 only at B = 20° (2.819, 1.026), where AB passes through O.
- Chord and line (`line-meets`…`drag-chord`, `turn-around`, `equi-guess`): A at 150° (−2.598, 1.5), B at 30° (2.598, 1.5), so AB is level at y = 1.5; C (0, 1.5); the lavender line runs through O at heading 90°, clipped to the box. In `drag-chord`, B stays at 30° and A rides `onCircle([0,0], 3, { from: 40, to: 340, snapDeg: 5 })`; the line stays through O at heading (A° + 30°)/2, C is AB's midpoint.
- `confess` (morph, 2 s): A slides along the circle from 150° to 180° (−3, 0) and B from 30° to 0° (3, 0), keeping AB level; C lands on O. Then the lavender line turns about O from heading 90° to 50° (1.2 s) while the ticks on AC and CB stay.
- Bisector (`bisector`…`bisector-card`): A at 190° (−2.954, −0.521), B at 280° (0.521, −2.954); C, their midpoint, (−1.217, −1.737). Compass arcs of radius 2.6 from A and from B cross at two points on the bisector line (heading 55° through C). In `bisector-drag`, A stays and B rides `onCircle([0,0], 3, { from: 200, to: 350, snapDeg: 5 })`. In `suppose`, a gray ghost O′ sits at (0.8, 0.9), off the dashed bisector, and the lavender segment O′C is drawn with its own right-angle mark at C.
- Your turn (`your-turn`…`your-turn-double`), 1 unit = 0.6 of the problem's units (HU = 5 is 3 units): H (0, 0), circle radius 3; R (0, 3), A (0, −3); B (−2.4, −1.8), U (2.4, −1.8), M (0, −1.8). Labels: "5" beside HU, "3" beside HM; one tick on BM and one on MU. No right-angle mark until `your-turn-why`. Box (−4, −3.8)–(4, 3.8).

**Habits.**
- (a) Need → idea → do. The Perpendicular Chord Theorem: `perp-need` (18, need: something that ties A and B to C) → `perp-idea` (19, idea: draw the radii OA and OB, which are equal) → `perp-do` (20, do: HL makes the two triangles congruent, so AC = CB). The Chord Midpoint Theorem: `turn-around` (23, need) → `equi-guess` (24, idea: O and C are each equidistant from A and B) → `equi-guess` after-caption and `confess` (do, then the fix). The Chord Bisector Theorem: `suppose` (29, need and idea: suppose it misses O and draw OC) → `bisector-card` (30, do: two perpendiculars at one point is impossible).
- (b) Tint list (lesson-wide, from `compass` on): `['r', gold, 'tex']`, `['d', violet, 'tex']`, `['radius', gold, 'text']`, `['radii', gold, 'text']`, `['chord', pink, 'text']`, `['diameter', violet, 'text']`. Your turn: `['HU', gold, 'tex']`, `['BU', pink, 'tex']`, `['MU', pink, 'tex']`. Point names, O and C stay white. No caption below names more than 3 tinted items.
- (c) TMT steps (`CH12.eqs`):
  - `d-2r`: `d = r + r` → `d = 2r`; the second r slides into the first (key `[['r', 'r']]` on the first r), the plus sign fades, the 2 writes in front.
  - `your-turn-why`: `HM^2 + MU^2 = HU^2` → `3^2 + MU^2 = 5^2`; key `[['HM', null], ['HU', null]]`, and 3 flies from the white "3" label, 5 from the gold "5" label (`extra`). Then `MU = 4` writes as a new line (Write, not a TMT), with a gray note `MU^2 = 25 - 9 = 16`.
  - `your-turn-double`: `BU = 2\,MU` → `BU = 2 \cdot 4 = 8`; 4 flies from the line `MU = 4` (`extra`).
- (d) Live and morphing figures:
  - `drag-p` (live): the learner drags P around the circle; the readout shows OP (always 3.00).
  - `through-center` (live): the learner drags B until chord AB passes through O; the readout shows AB (6.00 there, twice the radius).
  - `drag-chord` (live): the learner drags A; the line through O stays perpendicular to AB; the readout shows AC and CB (always equal).
  - `confess` (morph): the chord slides into a diameter and the line through O turns while still passing through the midpoint.
  - `bisector-drag` (live): the learner drags B; the dashed perpendicular bisector follows; the readout shows its distance from O (always 0.00).

**Beats.**

**2 · `ants`** · scene · HOOK
- Screen: gray dashes draw on along four rings and start walking counterclockwise; a few loose dashes wander in from the edge and join the rings.
- Learn: "Army ants are blind. Each one follows the scent trail of the ant ahead, and a group cut off from its path can start marching in circles."
- Teach: "Watch the ants march."

**3 · `ants-hours`** · scene
- Screen: the rings keep turning; a gray note at the bottom: "after a drawing kept by the American Museum of Natural History".
- Learn: "In one drawing of a real ant mill, kept by the American Museum of Natural History, ants circled like this for over thirty hours, until all of them died."
- Teach: "Keep watching the rings."

**4 · `ring-guess`** · guess (held)
- Learn: "The ants walk in rings, one inside another. What might all the rings share? Guess now; we'll check soon."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `center` "The same center", `length` "The same length around", `none` "Nothing in particular". Held (D38).
- Check: right `center`; wrong `length`.
- After (any): "Saved. Your guess waits in its box while we look at one ring."

**5 · `compass`** · scene
- Screen: the ants fade; the outer ring is replaced by circle O (r = 3): a gray compass stands at O and sweeps the circle on; O is marked.
- Learn: "Recall the compass: it marks every point at one distance from a fixed point. That set of points is a circle, and the fixed point is its center."
- Teach: "Watch the compass draw the circle."

**6 · `drag-p`** · explore (live)
- Screen: P on the circle; the gold segment OP; `CH7.readout` row OP (2 decimals).
- Learn: "Drag P anywhere on the circle and watch the readout. It shows OP, the distance from P to the center."
- Teach: "Drag the white dot at P to three spots."
- Do: `CH12.handle` id `P` with the projection in *World*.
- Done: three releases at least 40° apart. Counter "spots: n of 3". After: "OP never changes. Every point of the circle is the same distance from its center, and no other point is."

**7 · `circle-card`** · reveal
- Screen: `CH6.card` "Circle"; the label "circle O" appears beside the circle.
- Learn: "That is the definition: one fixed distance from one fixed point, in one plane. We name a circle by its center, so this is circle O."
- Teach: "Read the card."

**8 · `radius`** · reveal
- Screen: the gold OP pulses; the readout's "3" flies to a label "r = 3" beside it; `CH6.card` "Radius".
- Learn: "The word *radius* names two things: the distance, r = 3 here, and the segment OP itself. Which one is meant is clear from the sentence."
- Teach: "Read the card."

**9 · `concentric`** · reveal · HOOK RESOLVED
- Screen: the four ant rings return around circle O; a white dot marks their shared center and a gold radius runs from it to each ring. The held options are rebuilt and judged: the blue frame lands on "The same center", the yellow pick stays. `CH6.card` "Concentric".
- Learn: "All four rings share one center. Circles in one plane with the same center are *concentric*: each ant stays one distance from that point."
- Teach: "Compare your guess with the rings."
- After (right `center`): "Right: the rings are concentric. Each ant keeps its own distance from the same center."
- After (`length`): "The inner rings are shorter around, so their lengths differ. What they share is the center."
- After (`none`): "They do share something: one center. Each ant keeps its own distance from that point."

**10 · `ripples`** · scene
- Screen: the ants fade; a gray drop falls at the center and five white ripples grow from it, one after another.
- Learn: "Drop a pebble in a lake and the ripples do the same thing: concentric circles, spreading from the spot where it fell."
- Teach: "Watch the ripples spread."

**11 · `radii-equal`** · reveal
- Screen: the ripples fade to circle O; six gold radii draw on from O in a staggered fan, each with a small "3"; `CH6.card` "Equal Radii Corollary".
- Learn: "Every point of the circle is 3 from O, so every radius is 3 long. That follows straight from the definition: the Equal Radii Corollary."
- Teach: "Read the card."

**12 · `chord`** · scene
- Screen: the fan fades; points A and B appear on the circle and the pink segment AB draws between them.
- Learn: "A segment that joins two points of a circle is a *chord*. Chords can be short or long, depending on where their ends sit."
- Teach: "Look at the chord AB."

**13 · `through-center`** · explore (live)
- Screen: `CH7.readout` row AB (2 decimals); B is a handle; O pulses; a gray counter "through O: not yet".
- Learn: "Drag B around the circle until chord AB passes right through the center O. Watch the readout."
- Teach: "Drag the white dot at B until AB crosses O."
- Do: `CH12.handle` id `B` with the projection in *World*.
- Done: B at 20°, where AB passes through O (D8). After: "Now AB runs through the center. It's 6.00 long: a radius on each side of O."

**14 · `diameter`** · reveal
- Screen: AB turns violet; O pulses on it; the two halves OA and OB flash gold; the card "Chord, diameter".
- Learn: "A chord through the center is a *diameter*. Like radius, the word names the segment and its length, d."
- Teach: "Read the card."

**15 · `d-2r`** · reveal
- Screen: `CH12.eqs` writes `d = r + r`, then the TMT to `d = 2r` (habit c).
- Learn: "A diameter is two radii end to end, so d = r + r. In short, d = 2r: here 6 = 2 · 3."
- Teach: "Watch r + r become 2r."

**16 · `line-meets`** · scene
- Screen: a new chord AB (level, at y = 1.5) draws in pink; the lavender line through O draws straight down across it, meeting it at C with a white right-angle mark.
- Learn: "Now let a line through the center cross a chord at a right angle. Call the crossing point C."
- Teach: "Watch the line cross the chord at C."

**17 · `perp-guess`** · guess
- Learn: "This line through O is perpendicular to chord AB. Does it cut AB into two equal halves?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `always` "Yes, always", `sometimes` "Only for some chords", `never` "Never".
- Check: right `always`; wrong `sometimes`.
- After (right `always`): "Always. Let's see why it has to happen."
- After (`sometimes`): "It works for every chord. Let's see why it has to happen."
- After (`never`): "It always does, though it may not look that way. Let's see why it has to happen."

**18 · `perp-need`** · scene · (a) need
- Screen: AC and CB pulse pink with "?" between them; O, A and B pulse; nothing joins them yet.
- Learn: "To show AC = CB, we want two triangles to compare. But so far nothing joins O to A or to B."
- Teach: "Look at the two halves of the chord."

**19 · `perp-idea`** · scene · (a) idea
- Screen: the gold radii OA and OB draw on; each gets a small "r".
- Learn: "Idea: draw OA and OB. They're radii, so they're equal. Now there are two right triangles, △OCA and △OCB."
- Teach: "Watch the two radii draw on."

**20 · `perp-do`** · reveal · (a) do
- Screen: △OCA and △OCB fill faintly in turn; OA and OB flash (equal hypotenuses); OC flashes (shared leg); the gray note "HL"; one tick lands on AC and on CB.
- Learn: "Equal hypotenuses OA and OB, a shared leg OC: by the HL Congruence Theorem the triangles are congruent, so AC = CB."
- Teach: "Watch the triangles match."

**21 · `perp-card`** · reveal
- Screen: `CH6.card` "Perpendicular Chord Theorem".
- Learn: "That's the Perpendicular Chord Theorem: a line through the center that's perpendicular to a chord cuts it into equal halves."
- Teach: "Read the card."

**22 · `drag-chord`** · explore (live)
- Screen: the radii fade; `CH7.readout` rows AC and CB (2 decimals); A is a handle; the lavender line keeps through O at a right angle to AB.
- Learn: "Drag A to make other chords. The line through O stays perpendicular to AB. Watch AC and CB."
- Teach: "Drag the white dot at A to three new spots."
- Do: `CH12.handle` id `A` with the projection in *World*.
- Done: three releases at different angles. Counter "chords: n of 3". After: "AC and CB match for every chord, just as the theorem says."

**23 · `turn-around`** · scene · (a) need
- Screen: A returns to 150°; the right-angle mark fades; ticks stay on AC and CB; the lavender line now runs through O and the midpoint C; a gray "?" sits at C.
- Learn: "Turn it around: a line through O passes through the midpoint C of chord AB. Must it be perpendicular to AB?"
- Teach: "Look at the line through O and C."

**24 · `equi-guess`** · guess · (a) idea
- Screen: OA and OB draw gold; the ticks on AC and CB pulse.
- Learn: "O is the same distance from A and B (radii), and so is C (the midpoint). What does that make line OC?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `bis` "AB's perpendicular bisector", `par` "A line parallel to AB", `rad` "Just another radius".
- Check: right `bis`; wrong `par`.
- After (right `bis`): "Yes: two points each equidistant from A and B fix AB's perpendicular bisector (the Equidistant Points Theorem). So OC ⊥ AB."
- After (`par`): "OC crosses AB, so it can't be parallel. Two points each equidistant from A and B fix AB's perpendicular bisector."
- After (`rad`): "OC stops short of the circle. Two points each equidistant from A and B fix AB's perpendicular bisector, so OC ⊥ AB."

**25 · `confess`** · reveal · CONFESSION (morph)
- Screen: the chord slides down until it passes through O (*World*); C lands on O; then the lavender line turns from 90° to 50°, still through C; a white angle readout at C counts down from 90°.
- Learn: "I have to confess: that proof needs O and C to be two points. If AB is a diameter, C is O, and every line through O halves it."
- Teach: "Watch the chord become a diameter."

**26 · `mid-card`** · reveal
- Screen: the chord slides back to y = 1.5; the line returns to 90°; `CH6.card` "Chord Midpoint Theorem" with "isn't a diameter" in it.
- Learn: "So the fact holds for every chord except a diameter. That's the Chord Midpoint Theorem, with its exception written in."
- Teach: "Read the card."

**27 · `bisector`** · scene
- Screen: a new chord AB (*World*) draws pink; a gray compass swings two arcs from A and two from B; they cross twice; the white dashed line through the crossings draws on and runs right through O.
- Learn: "Now construct a chord's perpendicular bisector with compass arcs, as in the constructions lesson. Look where it goes."
- Teach: "Watch the arcs and the dashed line."

**28 · `bisector-drag`** · explore (live)
- Screen: B is a handle; the arcs fade; the dashed bisector follows AB; `CH7.readout` row "distance from O to the line" (2 decimals).
- Learn: "Drag B to make other chords. The dashed line is always that chord's perpendicular bisector. Watch how far it passes from O."
- Teach: "Drag the white dot at B to three new spots."
- Do: `CH12.handle` id `B` with the projection in *World*.
- Done: three releases at different angles. Counter "chords: n of 3". After: "The distance stays 0.00: every chord's perpendicular bisector passes through the center."

**29 · `suppose`** · scene · (a) need and idea
- Screen: B returns to 280°; a gray ghost O′ slides off the dashed line; the lavender segment O′C draws with its own right-angle mark at C (by the Chord Midpoint Theorem); the gray label "suppose".
- Learn: "Why must it? Suppose it missed the center. A line through the center and C would be perpendicular to AB too, by the Chord Midpoint Theorem."
- Teach: "Look at the two lines at C."

**30 · `bisector-card`** · reveal · (a) do
- Screen: both right-angle marks at C flash; a gray "only one!" note; the ghost fades back onto the line; `CH6.card` "Chord Bisector Theorem".
- Learn: "That's two perpendiculars to AB at C, but there is only one. So the bisector passes through the center: the Chord Bisector Theorem."
- Teach: "Read the card."

**31 · `your-turn`** · guess · YOUR TURN
- Screen: circle H with diameter RA (violet) crossing chord BU (pink) at M; ticks on BM and MU; "5" on HU (gold), "3" on HM.
- Learn: "Your turn. In circle H, diameter RA cuts chord BU into two equal halves at M. HU = 5 and HM = 3. How long is BU?"
- Teach: "Tap 4, 8 or 10 below."
- Do: `W.options` `b4` "4", `b8` "8", `b10` "10"; `markWrong: true`.
- Check: right `b8`; wrong `b4`.
- After (right `b8`): "Yes, 8. Half of BU is 4, and BU is twice that."
- After (`b4`): "4 is only MU, half of the chord. BU is twice as long. Here's where the 4 comes from."
- After (`b10`): "10 is the diameter RA, twice HU. BU is shorter than a diameter. Here's how to find it."

**32 · `your-turn-why`** · reveal
- Screen: a white right-angle mark draws at M; △HMU fills faintly; `CH12.eqs` writes `HM^2 + MU^2 = HU^2`, then the TMT to `3^2 + MU^2 = 5^2` (habit c), then `MU = 4` with the gray note `MU^2 = 25 - 9 = 16`.
- Learn: "RA halves BU, which isn't a diameter, so RA ⊥ BU by the Chord Midpoint Theorem. The Pythagorean Theorem in △HMU gives MU = 4."
- Teach: "Watch the numbers fly into the equation."

**33 · `your-turn-double`** · reveal
- Screen: BM and MU pulse together; `CH12.eqs` writes `BU = 2\,MU`, then the TMT to `BU = 2 \cdot 4 = 8`.
- Learn: "M is the midpoint, so BU is twice MU: 2 · 4 = 8. The answer 4 stops halfway across the chord."
- Teach: "Watch 4 fly in from MU."

**34 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "A circle: every point r from its center; d = 2r." / "Through the center: ⊥ a chord ⇔ halves it (not a diameter)." / "A chord's perpendicular bisector passes through the center."
- Learn: "What to keep: radii are equal, a diameter is two radii, and a line through the center meets a chord in a very tidy way."
- Teach: "Read the three rows."

**35 · `teaser`** · scene · TEASER
- Screen: circle O; a gray line slides down toward it, crosses it at two points, then lifts until the two points merge into one and it just touches.
- Learn: "Next: a line that touches a circle at exactly one point. A weight whirled on a rope shows where such lines come from."
- Teach: "Next: Tangents"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `ring-guess` (held) | options | `[data-opt="center"]` | `[data-opt="length"]` |
| `drag-p` | explore | `h.drag([2.298,1.928],[-2.819,1.026])` (160°), `h.drag([-2.819,1.026],[-1.026,-2.819])` (250°), `h.drag([-1.026,-2.819],[2.298,-1.928])` (320°) | none |
| `through-center` | explore | `h.drag([-0.521,2.954],[2.819,1.026])` (B to 20°) | none |
| `perp-guess` | options | `[data-opt="always"]` | `[data-opt="sometimes"]` |
| `drag-chord` | explore | `h.drag([-2.598,1.5],[-2.819,-1.026])` (200°), `h.drag([-2.819,-1.026],[-1.026,-2.819])` (250°), `h.drag([-1.026,-2.819],[-1.026,2.819])` (110°) | none |
| `equi-guess` | options | `[data-opt="bis"]` | `[data-opt="par"]` |
| `bisector-drag` | explore | `h.drag([0.521,-2.954],[2.598,-1.5])` (330°), `h.drag([2.598,-1.5],[-1.5,-2.598])` (240°), `h.drag([-1.5,-2.598],[1.5,-2.598])` (300°) | none |
| `your-turn` | options | `[data-opt="b8"]` | `[data-opt="b4"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): a circle is one distance from one point, so all its radii are equal, and that single fact makes a line through the center treat every chord the same way.
- Concepts and how they're covered:
  - Circle, center, radius (two meanings), naming a circle: `compass`, `drag-p`, `circle-card`, `radius`.
  - Concentric circles: `ring-guess`, `concentric`, `ripples`.
  - All radii equal: `radii-equal`.
  - Chord, diameter, d = 2r: `chord`, `through-center`, `diameter`, `d-2r`.
  - Perpendicular Chord Theorem (HL): `line-meets`, `perp-guess`, `perp-need`, `perp-idea`, `perp-do`, `perp-card`, `drag-chord`.
  - Chord Midpoint Theorem and why diameters are excluded: `turn-around`, `equi-guess`, `confess`, `mid-card`.
  - Chord Bisector Theorem (indirect proof): `bisector`, `bisector-drag`, `suppose`, `bisector-card`.
  - Using the theorems with the Pythagorean Theorem: `your-turn`, `your-turn-why`, `your-turn-double`.
- Examples: the ants' rings; the pebble's ripples; circle O with r = 3 (diameter 6); circle H (HU = 5, HM = 3, MU = 4, BU = 8).
- Where students go wrong:
  - Stopping at half the chord (4 instead of 8).
  - Using the diameter where a chord is asked (10).
  - Assuming any line through the midpoint of a diameter is perpendicular to it.
  - Mixing the two meanings of "radius" (a segment or a number) and of "diameter".
  - Thinking the perpendicular bisector of a chord could miss the center if the chord is short.
- Background:
  - The ant mill was studied by the naturalist T. C. Schneirla; the ants follow pheromone trails, and when the trail closes on itself they can circle until they die of exhaustion.
  - The three theorems are one picture seen three ways: for a chord that isn't a diameter, the line through the center and the chord's midpoint, the line through the center perpendicular to it, and its perpendicular bisector are all the same line.
  - The Chord Bisector Theorem gives a way to find the center of any circle from three of its points: the perpendicular bisectors of two chords meet at the center. The next chapter uses exactly this.
  - In circle H, MA = 2 and BA = √20 (about 4.5); the lesson asks only for BU.

### 3.2 `12-2-tangents`: Tangents

**From the source.** A heavy object tied to a rope is whirled around the rope's other end, O; let go, it flies off along what looks like a straight line, which meets the circle at exactly one point, where the object was at release. Such a line is a tangent; "going off on a tangent" comes from this picture. The figure suggests that the tangent is perpendicular to the radius at the point of contact; the lesson proves it indirectly (drop the perpendicular OC, copy CA to CD on the other side, S.A.S. makes OD = OA, so the line meets the circle twice), then proves the converse indirectly (a second meeting point B makes isosceles △OAB with two right angles, so two perpendiculars from O). The your turn is the problem with tangent BD and △BND (BD = 15, BN = 17). Left out: the other problems, the common tangents of two circles (guide only), the op-art chords.

**Arc.**
- Hook: the whirled weight; at release, which way does it fly? (beats 2–5; held). Resolved in `fly-resolve` (27) and `fly-why` (28): along the tangent at the release point, perpendicular to the rope.
- Confession: none (D37).
- Your turn (`your-turn`, 25): BD is tangent to circle N at D, BD = 15, BN = 17; find the radius DN (8). Tempting wrong answer: about 22.7, from treating BN as a leg (√(15² + 17²)). Explained in `your-turn-why` (26).
- Takeaway (29); teaser (30): a rainbow, and arcs measured by angles at the center.

**Colors.**

| Quantity | Color |
| --- | --- |
| the radius to the point of contact (the rope OP, OA, OD in the proof, DN in the your turn) and r | gold |
| a tangent line or the flight path along it (BD in the your turn) | teal |
| the "suppose" lines in both proofs | teal dashed (first proof), white dashed (converse) |
| OC, the perpendicular from O; BN = 17 in the your turn | white |
| the three candidate paths, the lines that miss or cut the circle in `meet-count` | gray dashed (paths numbered 1, 2, 3) |
| circles, points, the weight (a white dot with a gray ring), right-angle and tick marks | white |

**World.**
- Hook (`whirl`…`fly-guess`, `fly-resolve`, `fly-why`): O (0, 0); the weight's circle has radius 3 (the rope). The weight turns counterclockwise, one turn every 1.6 s, and stops at P (0, 3) at the top. Path 1: a gray dashed arc continuing the circle from 90° to 160°, 0.15 outside it; path 2: gray dashed from P straight up to (0, 5); path 3: gray dashed from P straight left to (−6, 3). Box (−6.6, −3.8)–(4, 5.4). Narrow (< 700 px): box (−6.6, −3.8)–(3.4, 5.4) with the options above.
- `meet-count`: circle O, r = 3; three level lines across the box at y = 4.2 (0 points), y = 1.5 (2 points, at x = ±2.598) and y = 3 (1 point, at (0, 3)). Box (−4.6, −3.8)–(4.6, 4.8).
- Turning line (`angle-guess`, `turn-line`): A (0, −3) at the bottom; OA gold; the line through A at heading θ, clipped to the box; the handle sits on it at A + 2.4 (cos θ, sin θ) and rides `CH12.onCircle([0,-3], 2.4, { from: -60, to: 60, snapDeg: 5 })`, starting at θ = 30° (2.078, −1.8). The angle between the ray toward the handle and AO is 90° − θ. The second meeting point is A + 6 sin θ · (cos θ, sin θ) (`CH12.hits`); at θ = 0 it merges with A. Box (−4.6, −4.4)–(4.6, 3.8).
- First proof (`indirect`…`two-points`): A (0, −3); the supposed line through A at heading 20°; C, the foot of the perpendicular from O, (0.964, −2.649); D (1.928, −2.298), with CD = CA = 1.026; OD = 3. The line is drawn whole, so the circle can be seen crossing it near D only once D is named.
- `drag-contact`: A rides `onCircle([0,0], 3, { snapDeg: 5 })`, starting at 270°; the teal tangent through A at heading A° + 90°, clipped to the box.
- Converse (`converse-q`…`converse-card`): A (0, −3); the white line through A at heading 0 (y = −3); the ghost B (1.8, −3) in gray with gray dashed OB; ticks on OA and OB.
- Your turn (`your-turn`, `your-turn-why`), 1 unit = 5 of the problem's units: N (0, 0); circle radius 1.6; D (0, −1.6); B (3, −1.6); the teal tangent through D and B extends 0.8 past each; BN white. Labels "15" on BD, "17" on BN, "?" on DN (gold). Box (−2.4, −2.6)–(4.2, 2.2).

**Habits.**
- (a) Need → idea → do. Tangent Radius Theorem: `foot` (13, need: a second point to compare with A, starting from the one perpendicular OC) → `mirror` (14, idea: copy CA to the other side, CD = CA) → `sas-guess` and `two-points` (15–16, do: S.A.S. makes OD = OA, so D is on the circle; two meeting points). Converse: `converse-q` (19, need) → `converse-suppose` (20, idea: suppose a second point B and draw radius OB) → `iso-guess` and `converse-do` (21–22, do: base angles match, two perpendiculars from O).
- (b) Tint list (lesson-wide from `release` on): `['tangent', teal, 'text']`, `['radius', gold, 'text']`, `['OA', gold, 'tex']`, `['OD', gold, 'tex']`, `['r', gold, 'tex']`. Your turn: `['BD', teal, 'tex']`, `['DN', gold, 'tex']`. The rope is called "the rope" in captions and drawn gold. No caption names more than 3 tinted items.
- (c) TMT step (`CH12.eqs`): `your-turn-why`: `DN^2 + BD^2 = BN^2` → `DN^2 + 15^2 = 17^2`; key `[['BD', null], ['BN', null]]`, 15 flies from the teal "15" label, 17 from the white "17" label (`extra`). Then `DN = 8` writes as a new line, with the gray note `DN^2 = 289 - 225 = 64`. The proofs here rewrite no equations; their steps are pictures.
- (d) Live and morphing figures:
  - `whirl` (motion, not interactive): the weight circles on its rope.
  - `turn-line` (live): the learner turns a line about A; the readout shows the angle between the line and OA and how many points the line shares with the circle.
  - `drag-contact` (live): the learner drags the point of contact A around the circle; the tangent follows; the readout shows its angle with OA (always 90°).
  - `fly-resolve` (motion): the weight is let go and flies along path 3.

**Beats.**

**2 · `whirl`** · scene · HOOK
- Screen: O and a gold rope draw on; a white weight at the rope's end starts circling counterclockwise, leaving a faint white trail that closes into a circle.
- Learn: "One way to throw something hard: tie it to a rope and whirl it around and around before you let go."
- Teach: "Watch the weight circle."

**3 · `release`** · scene
- Screen: the weight slows and stops at P, the top; the rope OP pulses gold; a small label "r".
- Learn: "The rope always runs from the center O to the weight, so it's a radius of the weight's circle. Say you let go right at P."
- Teach: "Look at the rope OP."

**4 · `paths`** · scene
- Screen: three gray dashed paths draw from P, numbered 1 (keeps curving), 2 (straight up, along the rope's line), 3 (straight left).
- Learn: "Here are three ways it might fly off: still curving, straight out along the rope's line, or straight ahead the way it was moving."
- Teach: "Look at the three dashed paths."

**5 · `fly-guess`** · guess (held)
- Learn: "Guess now: which path does the weight take once you let go at P? We'll check at the end."
- Teach: "Tap path 1, 2 or 3 below."
- Do: `W.options` `curve` "Path 1: keeps curving", `out` "Path 2: straight out", `ahead` "Path 3: straight ahead". Held (D38).
- Check: right `ahead`; wrong `out`.
- After (any): "Saved. Your guess waits in its box while we study lines that touch circles."

**6 · `meet-count`** · scene
- Screen: the hook fades to circle O; three level lines slide in from the left one at a time: the top one misses (gray "0"), the middle one cuts through (two white dots, "2"), the third just touches at the top (one dot, "1").
- Learn: "A line can miss a circle, cut through it at two points, or just touch it at one point."
- Teach: "Count the dots on each line."

**7 · `tangent-card`** · reveal
- Screen: the two other lines fade; the touching line turns teal; its dot gets the label "point of contact"; `CH6.card` "Tangent".
- Learn: "A line in the circle's plane that meets it at exactly one point is a *tangent*. That one point is the *point of contact*."
- Teach: "Read the card."

**8 · `phrase`** · scene
- Screen: path 3 from the hook ghosts in gray, touching the weight's circle at P.
- Learn: "Someone who suddenly drops one subject for another is 'going off on a tangent', like the weight leaving its circle."
- Teach: "Look at the ghost of path 3."

**9 · `two-words`** · scene
- Screen: a small gray right triangle appears beside the circle with "tan" on its acute angle, then fades.
- Learn: "Careful: this tangent is a line. The tangent of an angle was a ratio of two legs. Same word, two meanings; a later lesson links them."
- Teach: "Keep the two meanings apart."

**10 · `angle-guess`** · guess
- Screen: A at the bottom of the circle; gold OA; a teal tangent at A; a gray "?" at the angle between them.
- Learn: "Here's a tangent at A and the radius OA. What angle do they make?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `a90` "Exactly 90°", `depends` "It depends on the circle", `less` "Less than 90°".
- Check: right `a90`; wrong `depends`.
- After (right `a90`): "90°, it seems. Turn a line about A and see that no other angle works."
- After (`depends`): "It's 90° on every circle, it seems. Turn a line about A and see."
- After (`less`): "It looks like exactly 90°. Turn a line about A and see that no other angle works."

**11 · `turn-line`** · explore (live)
- Screen: the tangent becomes a white line through A with a handle on it; `CH7.readout` rows "angle with OA" (whole degrees) and "points on the circle" (1 or 2); the second meeting point is a white dot that slides along the circle.
- Learn: "Turn the line about A. The readout shows its angle with OA and how many points it shares with the circle."
- Teach: "Drag the white dot on the line to three angles."
- Do: `CH12.handle` id `turn` with the projection in *World*.
- Done: three releases at different angles, one of them with 1 point. Counter "angles: n of 3". After: "Only at 90° does the line meet the circle once. Tilt it any other way and it cuts the circle a second time."

**12 · `indirect`** · scene
- Screen: the line turns teal dashed at heading 20°, with the gray label "suppose: tangent, but not ⊥ OA".
- Learn: "To prove it, use an indirect proof. Suppose a tangent at A is not perpendicular to OA, and look for a contradiction."
- Teach: "Look at the supposed tangent."

**13 · `foot`** · scene · (a) need
- Screen: the white segment OC drops from O to the line, with a right-angle mark at C.
- Learn: "Through O there's exactly one perpendicular to the line; it meets the line at C, not at A. Now we need a second point to compare with A."
- Teach: "Watch OC drop to the line."

**14 · `mirror`** · scene · (a) idea
- Screen: CA pulses; a copy of it swings over C to the other side, ending at D; one tick each on CA and CD; the gold dashed OD draws.
- Learn: "Idea: mark D on the line, past C, so that CD = CA. Then draw OD."
- Teach: "Watch CA copy to the other side."

**15 · `sas-guess`** · guess · (a) do
- Screen: △OCA and △OCD fill faintly.
- Learn: "△OCA and △OCD share OC, have right angles at C, and CA = CD. How does OD compare with OA?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `eq` "OD = OA", `long` "OD is longer", `short` "OD is shorter".
- Check: right `eq`; wrong `long`.
- After (right `eq`): "Equal: by S.A.S. the two triangles are congruent, so OD = OA."
- After (`long`): "By S.A.S. the two triangles are congruent, so OD = OA exactly."
- After (`short`): "By S.A.S. the two triangles are congruent, so OD = OA exactly."

**16 · `two-points`** · reveal · (a) do
- Screen: OD turns solid gold with "r"; D pulses on the circle; A and D flash together on the dashed line; a gray "2 points!" note.
- Learn: "OD = OA = r, so D is on the circle too. The line meets the circle at A and at D: two points. A tangent can't do that."
- Teach: "Watch A and D flash."

**17 · `tr-card`** · reveal
- Screen: the dashed line turns to the true tangent (heading 0) with its right-angle mark; `CH6.card` "Tangent Radius Theorem".
- Learn: "So the supposition was wrong. A tangent is perpendicular to the radius at its point of contact: the Tangent Radius Theorem."
- Teach: "Read the card."

**18 · `drag-contact`** · explore (live)
- Screen: A becomes a handle; the teal tangent follows it; `CH7.readout` row "angle with OA".
- Learn: "Drag the point of contact A around the circle. The tangent at A follows it. Watch its angle with OA."
- Teach: "Drag the white dot at A to three spots."
- Do: `CH12.handle` id `A` with the projection in *World*.
- Done: three releases at least 40° apart. Counter "spots: n of 3". After: "Always 90°, wherever the point of contact is."

**19 · `converse-q`** · scene · (a) need
- Screen: A returns to the bottom; the tangent becomes a white line through A, perpendicular to OA; a gray "?" over it.
- Learn: "Now the converse. A line is perpendicular to radius OA at A. Must it be a tangent, touching the circle only at A?"
- Teach: "Look at the line through A."

**20 · `converse-suppose`** · scene · (a) idea
- Screen: the line turns white dashed with the gray label "suppose"; a gray ghost point B appears on it; gray dashed OB draws; ticks on OA and OB.
- Learn: "Suppose it met the circle again at a point B. Draw OB. Since OA and OB are both radii, △OAB is isosceles."
- Teach: "Look at the triangle OAB."

**21 · `iso-guess`** · guess · (a) do
- Learn: "In △OAB, OA = OB and ∡OAB = 90°. What must ∡OBA be?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `b90` "90°", `b45` "45°", `bany` "It can't be told".
- Check: right `b90`; wrong `b45`.
- After (right `b90`): "90°: by the Isosceles Triangle Theorem the angles across from OA and OB are equal."
- After (`b45`): "45° would fit if the 90° were between the equal sides. Here the angles facing OA and OB match, so ∡OBA = 90° too."
- After (`bany`): "It can: the Isosceles Triangle Theorem says the angles facing OA and OB are equal. So ∡OBA = 90° too."

**22 · `converse-do`** · reveal · (a) do
- Screen: right-angle marks at A and at B flash; OA and OB both flash white as perpendiculars from O; a gray "only one!" note; the ghost B fades.
- Learn: "Then OA and OB are both perpendicular to the line, from O. But through O there's only one perpendicular to a line. So B can't exist."
- Teach: "Watch the two perpendiculars flash."

**23 · `converse-card`** · reveal
- Screen: the dashed line turns solid teal; `CH6.card` "Converse of the Tangent Radius Theorem".
- Learn: "So the line touches the circle only at A: it's a tangent. That's the Converse of the Tangent Radius Theorem."
- Teach: "Read the card."

**24 · `both`** · reveal
- Screen: both cards dock side by side, shrunk; between them a gray two-headed arrow.
- Learn: "Together: a line through a point of the circle is a tangent exactly when it's perpendicular to the radius there."
- Teach: "Compare the two cards."

**25 · `your-turn`** · guess · YOUR TURN
- Screen: circle N with the teal tangent BD at D; white BN; labels "15" on BD, "17" on BN, a gold "?" on DN.
- Learn: "Your turn. BD is tangent to circle N at D. BD = 15 and BN = 17. How long is the radius DN?"
- Teach: "Tap 8, about 22.7, or 2 below."
- Do: `W.options` `d8` "8", `d22` "about 22.7", `d2` "2"; `markWrong: true`.
- Check: right `d8`; wrong `d22`.
- After (right `d8`): "Yes, 8. The right angle at D makes BN the hypotenuse."
- After (`d22`): "That treats 17 as a leg. The tangent meets the radius at D at 90°, so BN is the hypotenuse. Here's the fix."
- After (`d2`): "2 is 17 − 15: lengths don't subtract here. Use the right angle at D. Here's how."

**26 · `your-turn-why`** · reveal
- Screen: a right-angle mark draws at D; △BND fills faintly; `CH12.eqs` writes `DN^2 + BD^2 = BN^2`, then the TMT to `DN^2 + 15^2 = 17^2` (habit c), then `DN = 8` with the gray note `DN^2 = 289 - 225 = 64`.
- Learn: "By the Tangent Radius Theorem, ∠D is right, so BN, across from it, is the hypotenuse. Then DN² = 17² − 15² = 64, and DN = 8."
- Teach: "Watch 15 and 17 fly into the equation."

**27 · `fly-resolve`** · reveal · HOOK RESOLVED
- Screen: the whirl returns, stopped at P with the three dashed paths. The held options are rebuilt and judged: the blue frame lands on path 3. The weight is let go: it flies along path 3 and leaves the box; path 3 turns teal.
- Learn: "Let go at P, and the weight flies straight ahead along path 3: a line that meets the circle only at P, a tangent."
- Teach: "Compare your guess with the flight."
- After (right `ahead`): "Right: it leaves along the tangent at P."
- After (`out`): "It doesn't fly outward along the rope's line. It keeps going the way it was moving: along the tangent at P."
- After (`curve`): "Nothing keeps it curving once the rope is let go. It flies straight, along the tangent at P."

**28 · `fly-why`** · reveal
- Screen: the gold rope OP returns as a ghost; a right-angle mark draws at P between it and the teal path.
- Learn: "And by the Tangent Radius Theorem, that path is perpendicular to OP: the weight leaves at right angles to the rope."
- Teach: "Look at the right angle at P."

**29 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "A tangent meets the circle at exactly one point." / "A tangent ⊥ the radius at the point of contact." / "A line ⊥ a radius at its outer end is a tangent."
- Learn: "What to keep: a tangent touches once, and it always meets the radius to its point of contact at a right angle."
- Teach: "Read the three rows."

**30 · `teaser`** · scene · TEASER
- Screen: a gray horizon line; a pale white arc rises over it, less than half a circle, with a gray "?" where its center hides below the horizon.
- Learn: "Next: a rainbow is part of a circle. How much of the circle do we see, and how can an angle at its hidden center measure it?"
- Teach: "Next: Central Angles and Arcs"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `fly-guess` (held) | options | `[data-opt="ahead"]` | `[data-opt="out"]` |
| `angle-guess` | options | `[data-opt="a90"]` | `[data-opt="depends"]` |
| `turn-line` | explore | `h.drag([2.078,-1.8],[2.255,-3.821])` (θ −20°), `h.drag([2.255,-3.821],[2.4,-3])` (θ 0°), `h.drag([2.4,-3],[1.697,-1.303])` (θ 45°) | none |
| `sas-guess` | options | `[data-opt="eq"]` | `[data-opt="long"]` |
| `drag-contact` | explore | `h.drag([0,-3],[2.598,-1.5])` (330°), `h.drag([2.598,-1.5],[2.598,1.5])` (30°), `h.drag([2.598,1.5],[-2.819,-1.026])` (200°) | none |
| `iso-guess` | options | `[data-opt="b90"]` | `[data-opt="b45"]` |
| `your-turn` | options | `[data-opt="d8"]` | `[data-opt="d22"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): a tangent touches a circle once, and that happens exactly when the line is perpendicular to the radius at the touching point.
- Concepts and how they're covered:
  - Tangent and point of contact: `meet-count`, `tangent-card`, `phrase`, `two-words`.
  - Tangent Radius Theorem (indirect proof, S.A.S.): `angle-guess`, `turn-line`, `indirect`, `foot`, `mirror`, `sas-guess`, `two-points`, `tr-card`, `drag-contact`.
  - The converse (indirect proof, Isosceles Triangle Theorem): `converse-q`, `converse-suppose`, `iso-guess`, `converse-do`, `converse-card`, `both`.
  - Using the right angle with the Pythagorean Theorem: `your-turn`, `your-turn-why`.
  - The whirled weight: `whirl`, `release`, `paths`, `fly-guess`, `fly-resolve`, `fly-why`.
- Examples: the weight on a rope; circle O with r = 3; the turning line at A; circle N with BD = 15, BN = 17 (DN = 8).
- Where students go wrong:
  - Treating the segment to the center as a leg instead of the hypotenuse (about 22.7).
  - Subtracting lengths (2).
  - Expecting the released weight to fly outward along the rope's line.
  - Confusing the tangent line with the tangent ratio.
  - In the proofs, forgetting why D is on the circle (OD equals a radius) or why B can't exist (only one perpendicular from O).
- Background:
  - "Tangent" comes from the Latin for "touching". The two meanings are linked: on a circle of radius 1, the tangent segment cut off by an angle at the center has length equal to the tangent ratio of that angle. The lesson on tangent segments shows this.
  - The released weight moves in a straight line because nothing pushes it sideways anymore; the rope was what kept bending its path.
  - Two circles can share 4, 3, 2, 1 or no common tangent lines, depending on whether they are apart, touching outside, crossing, touching inside, or one inside the other.
  - In the your turn, the hypotenuse BN = 17 and the leg BD = 15 make an 8-15-17 right triangle, a Pythagorean triple.

### 3.3 `12-3-central-angles-and-arcs`: Central Angles and Arcs

**From the source.** A rainbow is a set of circular arcs with one center. With the sun on the horizon, exactly half of each circle shows (a semicircle); with the sun higher, the center sinks below the horizon, so less than half shows (a minor arc) and more than half is hidden (a major arc). An arc is measured by the angle at the circle's center: if ∡AOB = 120°, arc AB measures 120° and the major arc ACB 240°. The lesson defines the central angle, minor and major arcs and their names (two letters, or three with a middle point), the degree measure of an arc (minor, semicircle, major, whole circle), takes the Arc Addition Postulate without proof (it looks like betweenness, but the points aren't on a line), calls arcs with equal measures "equal arcs", and proves that equal chords have equal minor arcs (S.S.S.) and equal minor arcs have equal chords (S.A.S.). The your turn is the problem with equilateral triangles BUL and BRE in two circles centered at B (BU = 4, UR = 2). Left out: the star-trail photograph and the other problems.

**Arc.**
- Hook: the rainbow; with the sun higher than the horizon, how much of each circle shows? (beats 2–5; held). Resolved in `rainbow-resolve` (28): the center is below the horizon, so the visible part is a minor arc (120° in the drawing) and the hidden part a major arc (240°).
- Confession: none (D37).
- Your turn (`your-turn`, 25): two circles centered at B; equilateral △BUL in the small one, △BRE in the large one, U on BR, BU = 4, UR = 2. How do the measures of arc UL and arc RE compare? (Equal: 60° each.) Tempting wrong answer: arc RE is larger, because chord RE (6) is longer than UL (4). Explained in `your-turn-why` (26) and `your-turn-length` (27).
- Takeaway (30); teaser (31): a theater screen and the angle it makes at different seats.

**Colors.**

| Quantity | Color |
| --- | --- |
| the central angle in focus (∠AOB, ∠COD; ∠UBL in the your turn) | lavender |
| the minor arc it intercepts (arc AB, 120°; the chords' minor arcs; arcs UL and RE; the visible rainbow arc at the resolve; arc AC in `drag-c`) | teal |
| the major arc (arc ACB; the hidden part of the rainbow's circle at the resolve) | violet |
| arc CB in `drag-c` (the second piece) | pink |
| chords (AB and CD in the proof; UL and RE in the your turn) | pink |
| radii in the proofs (OA, OB, OC, OD; BU, BR) | gold |
| the rainbow's three bands | white, light gray `#BBBBBB`, gray |
| the horizon, the sun, the hidden part of the rainbow before the resolve | gray |

In `drag-c` arc CB is pink while no chord is on screen; the chords come later (D18).

**World.**
- Rainbow (`rainbow`…`rainbow-guess`, `rainbow-resolve`, `rainbow-drag`): the horizon is the gray line y = 0 from x = −6 to 6. Three bands are arcs with one center K and radii 3.6 (white), 3.3 (light gray) and 3.0 (gray), 4 px wide. The sun is a small gray disk with short rays: on the horizon at (−5.3, 0) in `rainbow`, at (−5.3, 1.6) from `sun-up` on (not to scale; the gray note says so). K starts at (0, 0) (semicircles). In `rainbow-resolve`, K sinks to (0, −1.8): the visible arc of the outer band is 120° (half-angle 60°, since 1.8 = 3.6 cos 60°), the hidden arc 240°. In `rainbow-drag`, K rides `CH12.onSegment([0,0],[0,-3.2], { snapT: 1/32 })` (steps of 0.1): visible arc = 2 · arccos(depth/3.6), hidden arc = 360° − visible. Box (−6, −4.2)–(6, 4.2).
- Circle O (`central`…`drag-arc`): O (0, 0), r = 3; A at 30° (2.598, 1.5), B at 150° (−2.598, 1.5); ∡AOB = 120° and arc AB is the top arc through 90°; C at 270° (0, −3) on the major arc. In `drag-arc`, A stays and B rides `onCircle([0,0], 3, { from: 40, to: 200, snapDeg: 5 })`. Box (−4.2, −3.8)–(4.2, 3.8).
- `addition-q`, `drag-c`: A at 30°, B at 150°; C rides `onCircle([0,0], 3, { from: 35, to: 145, snapDeg: 5 })`, starting at 70° (1.026, 2.819).
- Chords (`chords-q`…`arcs-card`): A at 100°, B at 160°; C at 280°, D at 340°; both chords are 3 long (arcs of 60°).
- Your turn (`your-turn`…`your-turn-length`), 1 unit = 2 of the problem's units: B (0, 0); small circle radius 2, large circle radius 3; U (1, 1.732) and L (−1, 1.732) at 60° and 120° on the small circle; R (1.5, 2.598) and E (−1.5, 2.598) on the large one, on rays BU and BL. Labels "4" on BU, "2" on UR. Box (−3.6, −3.4)–(3.6, 3.6).

**Habits.**
- (a) Need → idea → do. Equal Chords Theorem: `chords-need` (19, need: arcs are measured by central angles, so we need triangles holding ∠AOB and ∠COD) → `chords-idea` (20, idea: draw the four radii) → `chords-do` (21, do: S.S.S., then swap each angle for its arc). Equal Arcs Theorem: `arcs-guess` (23, idea: equal arcs give equal central angles between equal radii) → `arcs-card` (24, do: S.A.S.).
- (b) Tint list (lesson-wide from `central` on): `['central angle', lavender, 'text']`, `['minor arc', teal, 'text']`, `['major arc', violet, 'text']`, `['\\overgroup{AB}', teal, 'tex']`, `['\\overgroup{ACB}', violet, 'tex']`, `['\\measuredangle AOB', lavender, 'tex']`, `['chord', pink, 'text']`, `['chords', pink, 'text']`. In `drag-c`: `['\\overgroup{AC}', teal, 'tex']`, `['\\overgroup{CB}', pink, 'tex']`. Your turn: `['\\overgroup{UL}', teal, 'tex']`, `['\\overgroup{RE}', teal, 'tex']`. No caption names more than 3 tinted items.
- (c) TMT steps (`CH12.eqs`):
  - `measure-arc`: `\measuredangle AOB = 120^\circ` → `m\overgroup{AB} = 120^\circ`; key `[['\\measuredangle AOB', 'm\\overgroup{AB}']]` (the angle's name morphs into the arc's), 120° stays put.
  - `major-tmt`: `m\overgroup{ACB} = 360^\circ - m\overgroup{AB}` → `m\overgroup{ACB} = 360^\circ - 120^\circ`; 120° flies from the teal arc label (`extra`). Then `= 240^\circ` writes at the end of the line (Write).
  - `chords-do`: `\measuredangle AOB = \measuredangle COD` → `m\overgroup{AB} = m\overgroup{CD}`; each angle's name morphs into its arc's (key pairs); a gray note "a minor arc measures its central angle" sits above as the reason.
  - `your-turn-why`: `m\overgroup{UL} = \measuredangle B = 60^\circ` and `m\overgroup{RE} = \measuredangle B = 60^\circ` merge into `m\overgroup{UL} = m\overgroup{RE} = 60^\circ` (`eqs.merge`); the two copies of `\measuredangle B =` fade.
- (d) Live and morphing figures:
  - `drag-arc` (live): the learner drags B; the readout shows the minor arc AB, the major arc and their total (always 360°).
  - `drag-c` (live): the learner slides C along arc AB; the readout shows arcs AC and CB and their sum (always 120°).
  - `rainbow-resolve` (morph): the sun rises and the rainbow's circles sink until their center is 1.8 below the horizon.
  - `rainbow-drag` (live): the learner drags the rainbow's hidden center up and down; the readout shows the visible arc, the hidden arc and their total.

**Beats.**

**2 · `rainbow`** · scene · HOOK
- Screen: the gray horizon draws; the sun sits on it at the left; three bands of a rainbow rise as half circles from the horizon, staggered, outer band first.
- Learn: "A rainbow is made of circular arcs that share one center. When the sun sits right on the horizon, the rainbow shows half of each circle."
- Teach: "Watch the rainbow rise."

**3 · `semicircle`** · scene
- Screen: the lower halves of the three circles draw below the horizon in gray dashes; the center K is marked on the horizon.
- Learn: "Half of a circle is a *semicircle*. Here the center sits on the horizon, so the horizon cuts each circle exactly in half."
- Teach: "Look at the hidden halves."

**4 · `sun-up`** · scene
- Screen: the dashed halves and the rainbow fade to faint ghosts; the sun climbs to its higher spot; a gray arrow at K points down with the label "center sinks below the horizon".
- Learn: "When the sun is higher in the sky, the rainbow's center sinks below the horizon. The circles go down with it."
- Teach: "Watch the sun climb."

**5 · `rainbow-guess`** · guess (held)
- Learn: "Guess now: with the center below the horizon, how much of each circle can you see? We'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `less` "Less than half", `half` "Still exactly half", `more` "More than half". Held (D38).
- Check: right `less`; wrong `more`.
- After (any): "Saved. Your guess waits in its box while we learn to measure arcs."

**6 · `central`** · scene
- Screen: the rainbow fades; circle O draws with A and B on it; the lavender rays OA and OB draw with an angle mark at O; `CH6.card` "Central angle".
- Learn: "An angle with its vertex at the center of a circle is a *central angle*. Here ∠AOB is a central angle of circle O."
- Teach: "Read the card."

**7 · `measure-arc`** · reveal
- Screen: the lavender mark shows "120°"; the top arc from A to B, inside the angle, thickens teal; `CH12.eqs` writes `\measuredangle AOB = 120^\circ`, then the TMT to `m\overgroup{AB} = 120^\circ` (habit c).
- Learn: "We measure an arc by its central angle. Since ∡AOB = 120°, the arc it cuts off, arc AB, measures 120° too."
- Teach: "Watch the angle's name turn into the arc's."

**8 · `two-arcs`** · scene
- Screen: the rest of the circle, from B around the bottom back to A, thickens violet.
- Learn: "But A and B split the circle into two arcs. The smaller one is a *minor arc*; the larger one is a *major arc*."
- Teach: "Compare the teal and violet arcs."

**9 · `naming`** · reveal
- Screen: the label $\overgroup{AB}$ lands by the teal arc; point C appears at the bottom of the violet arc and the label $\overgroup{ACB}$ lands beside it.
- Learn: "A minor arc is named by its two ends: arc AB. A major arc gets a middle letter, a point on it: arc ACB."
- Teach: "Read the two arc names."

**10 · `major-guess`** · guess
- Learn: "Arc AB measures 120°. What should the major arc ACB measure?"
- Teach: "Tap 240°, 120° or 180° below."
- Do: `W.options` `m240` "240°", `m120` "120°", `m180` "180°".
- Check: right `m240`; wrong `m120`.
- After (right `m240`): "240°. Together the two arcs are the whole circle, all the way around: 360°."
- After (`m120`): "The violet arc is clearly bigger. Together the two arcs make the whole circle, 360°, so it gets the rest."
- After (`m180`): "180° is a half circle; this arc is more than half. The two arcs make the whole circle, 360°."

**11 · `major-tmt`** · reveal
- Screen: `CH12.eqs` writes `m\overgroup{ACB} = 360^\circ - m\overgroup{AB}`, then the TMT to `360^\circ - 120^\circ` (habit c), then `= 240^\circ` writes.
- Learn: "So a major arc measures 360° minus its minor arc: 360° − 120° = 240°."
- Teach: "Watch 120° fly in from the teal arc."

**12 · `degree-card`** · reveal
- Screen: `CH6.card` "Degree measure of an arc"; a small gray semicircle icon beside the "180°" line.
- Learn: "The full rule: a minor arc measures its central angle, a semicircle 180°, a major arc 360° minus its minor arc, a circle 360°."
- Teach: "Read the card."

**13 · `drag-arc`** · explore (live)
- Screen: B is a handle; `CH7.readout` rows $m\overgroup{AB}$ (teal), $m\overgroup{ACB}$ (violet) and their total, in whole degrees.
- Learn: "Drag B to make other arcs. The readout shows the minor arc, the major arc and their total."
- Teach: "Drag the white dot at B to three spots."
- Do: `CH12.handle` id `B` with the projection in *World*.
- Done: three releases at different angles. Counter "spots: n of 3". After: "However you split it, the two arcs always total 360°."

**14 · `addition-q`** · scene
- Screen: B returns to 150°; the violet arc fades; C moves onto arc AB, splitting it into a teal piece AC and a pink piece CB.
- Learn: "Now put C on arc AB itself. It splits the arc into two smaller arcs, AC and CB. Here arc ACB means the arc from A through C to B."
- Teach: "Look at the two pieces of arc AB."

**15 · `drag-c`** · explore (live)
- Screen: C is a handle; `CH7.readout` rows $m\overgroup{AC}$ (teal), $m\overgroup{CB}$ (pink) and their sum, in whole degrees.
- Learn: "Slide C along the arc. The readout shows the two pieces and their sum."
- Teach: "Drag the white dot at C to three spots."
- Do: `CH12.handle` id `C` with the projection in *World*.
- Done: three releases at different angles. Counter "spots: n of 3". After: "The pieces change, but they always add up to the whole arc, 120°."

**16 · `addition-card`** · reveal
- Screen: three gray dots in a row appear beside the circle with "between" under them, then fade; `CH6.card` "The Arc Addition Postulate".
- Learn: "It looks like betweenness of points, but A, C and B aren't on one line. So we take it as a postulate: the Arc Addition Postulate."
- Teach: "Read the card."

**17 · `chords-q`** · scene
- Screen: the readout fades; two pink chords draw in different parts of the circle, AB and CD, each with one tick.
- Learn: "Arcs with equal measures we'll call equal arcs. Here are two chords of circle O with equal lengths."
- Teach: "Look at the two chords."

**18 · `chords-guess`** · guess
- Learn: "Chords AB and CD have equal lengths. What about their minor arcs?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `same` "They're equal arcs", `diff` "It depends where they are", `never` "They can't be equal".
- Check: right `same`; wrong `diff`.
- After (right `same`): "Equal. Here's the proof."
- After (`diff`): "Where they sit doesn't matter: the arcs are equal. Here's the proof."
- After (`never`): "They are equal. Here's the proof."

**19 · `chords-need`** · scene · (a) need
- Screen: the two minor arcs thicken teal with a "?" each; their central angles ∠AOB and ∠COD appear as lavender marks with "?".
- Learn: "Arcs are measured by their central angles. So we need to show ∡AOB = ∡COD, and for that we need triangles."
- Teach: "Look at the two central angles."

**20 · `chords-idea`** · scene · (a) idea
- Screen: four gold radii draw on, OA, OB, OC, OD, staggered; △AOB and △COD fill faintly.
- Learn: "Idea: draw the four radii. Now each chord is a side of a triangle, and all four other sides are radii."
- Teach: "Watch the four radii draw on."

**21 · `chords-do`** · reveal · (a) do
- Screen: matching sides flash in turn (OA with OC, OB with OD, AB with CD); the gray note "S.S.S."; `CH12.eqs` writes `\measuredangle AOB = \measuredangle COD`, then the TMT to `m\overgroup{AB} = m\overgroup{CD}`.
- Learn: "OA = OC and OB = OD (radii), AB = CD: by S.S.S. the triangles are congruent, so ∡AOB = ∡COD, and the arcs match."
- Teach: "Watch the angles become their arcs."

**22 · `chords-card`** · reveal
- Screen: `CH6.card` "Equal Chords Theorem".
- Learn: "That's the Equal Chords Theorem: in one circle, equal chords have equal minor arcs."
- Teach: "Read the card."

**23 · `arcs-guess`** · guess · (a) idea
- Screen: the chords' ticks fade; the arcs keep their teal and get one arc mark each; the central angles show as equal lavender marks.
- Learn: "Run it backward: now the arcs are equal, so ∡AOB = ∡COD. Which congruence makes the chords equal?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `sas` "S.A.S.", `sss` "S.S.S.", `hl` "HL".
- Check: right `sas`; wrong `sss`.
- After (right `sas`): "S.A.S.: radius, central angle, radius. So the triangles are congruent and AB = CD."
- After (`sss`): "S.S.S. needs the chords equal, which is what we want to prove. Radius, angle, radius: S.A.S."
- After (`hl`): "These triangles have no right angles. Radius, central angle, radius: S.A.S."

**24 · `arcs-card`** · reveal · (a) do
- Screen: the two triangles flash with their S.A.S. parts; ticks return on the chords; `CH6.card` "Equal Arcs Theorem".
- Learn: "So equal minor arcs have equal chords: the Equal Arcs Theorem. Chords and arcs go together, both ways."
- Teach: "Read the card."

**25 · `your-turn`** · guess · YOUR TURN
- Screen: two circles centered at B; equilateral △BUL and △BRE share the angle at B; labels "4" on BU and "2" on UR; arcs UL and RE thickened teal.
- Learn: "Your turn. Both circles have center B; △BUL and △BRE are equilateral, BU = 4 and UR = 2. How do arcs UL and RE compare in measure?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `equal` "They're equal", `re` "Arc RE is larger", `ul` "Arc UL is larger"; `markWrong: true`.
- Check: right `equal`; wrong `re`.
- After (right `equal`): "Yes: both are 60°, though RE is the longer chord."
- After (`re`): "Chord RE is longer, 6 to 4. But degree measure comes from the central angle, and both arcs share one. Here's why."
- After (`ul`): "Arc UL is the smaller one. Degree measure comes from the central angle, and both arcs share one. Here's why."

**26 · `your-turn-why`** · reveal
- Screen: the angle at B turns lavender with "60°"; `CH12.eqs` writes `m\overgroup{UL} = \measuredangle B = 60^\circ` and `m\overgroup{RE} = \measuredangle B = 60^\circ`, then merges them into `m\overgroup{UL} = m\overgroup{RE} = 60^\circ` (habit c).
- Learn: "Each triangle is equilateral, so the angle at B is 60°. It's the central angle of both arcs, so each arc measures 60°."
- Teach: "Watch the two lines merge."

**27 · `your-turn-length`** · reveal
- Screen: chords UL and RE flash pink with "4" and "6"; then each arc's sector fills faintly: the same sixth of each circle.
- Learn: "Chord RE is longer than UL, 6 to 4. But an arc's degree measure tells what part of its circle it is: one sixth of each circle here."
- Teach: "Compare the two shaded sixths."

**28 · `rainbow-resolve`** · reveal · HOOK RESOLVED (morph)
- Screen: the rainbow returns with the sun up; the circles sink until K is 1.8 below the horizon (*World*); the visible part of the outer band turns teal ("120°") and the hidden part violet dashes ("240°"). The held options are rebuilt and judged: the blue frame lands on "Less than half".
- Learn: "With the center below the horizon, we see less than half of each circle: a minor arc. The major arc stays hidden below."
- Teach: "Compare your guess with the rainbow."
- After (right `less`): "Right: the visible part is a minor arc, 120° in this drawing."
- After (`half`): "Half shows only when the center is on the horizon. Below it, we see less: a minor arc."
- After (`more`): "More than half would need the center above the horizon. It's below, so we see a minor arc."

**29 · `rainbow-drag`** · explore (live)
- Screen: K is a handle below the horizon; `CH7.readout` rows "visible arc" (teal), "hidden arc" (violet) and their total, in whole degrees.
- Learn: "Drag the rainbow's center up and down. The readout shows the arc you can see, the arc that's hidden and their total."
- Teach: "Drag the white dot below the horizon to three spots."
- Do: `CH12.handle` id `K` with the projection in *World*.
- Done: three releases at different depths. Counter "spots: n of 3". After: "The lower the center, the smaller the visible arc. At the horizon it's a semicircle, 180°."

**30 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "A minor arc measures its central angle; a major arc, 360° minus that." / "Arc Addition: the pieces of an arc add up to the arc." / "In one circle: equal chords ⇔ equal minor arcs."
- Learn: "What to keep: an arc is measured by its central angle, arcs add like pieces, and equal chords go with equal arcs."
- Teach: "Read the three rows."

**31 · `teaser`** · scene · TEASER
- Screen: a gray screen line LH at the top of a gray room outline; a gray dot P at the back; two gray rays from P to the screen's edges with a lavender "?" angle.
- Learn: "Next: the angle a movie screen makes at your eyes. Is it really smaller at every seat farther back?"
- Teach: "Next: Inscribed Angles"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `rainbow-guess` (held) | options | `[data-opt="less"]` | `[data-opt="more"]` |
| `major-guess` | options | `[data-opt="m240"]` | `[data-opt="m120"]` |
| `drag-arc` | explore | `h.drag([-2.598,1.5],[0,3])` (90°), `h.drag([0,3],[-3,0])` (180°), `h.drag([-3,0],[1.5,2.598])` (60°) | none |
| `drag-c` | explore | `h.drag([1.026,2.819],[-1.026,2.819])` (110°), `h.drag([-1.026,2.819],[2.121,2.121])` (45°), `h.drag([2.121,2.121],[-1.928,2.298])` (130°) | none |
| `chords-guess` | options | `[data-opt="same"]` | `[data-opt="diff"]` |
| `arcs-guess` | options | `[data-opt="sas"]` | `[data-opt="sss"]` |
| `your-turn` | options | `[data-opt="equal"]` | `[data-opt="re"]` |
| `rainbow-drag` | explore | `h.drag([0,-1.8],[0,-0.9])`, `h.drag([0,-0.9],[0,-2.7])`, `h.drag([0,-2.7],[0,-0.4])` | none |

**Teacher's guide.**
- Big idea (about 15 minutes): an arc is measured by the angle it makes at the circle's center, so arcs add like angles, and equal chords go with equal arcs.
- Concepts and how they're covered:
  - Semicircle, minor arc, major arc: `rainbow`, `semicircle`, `two-arcs`, `rainbow-resolve`, `rainbow-drag`.
  - Central angle and the degree measure of an arc: `central`, `measure-arc`, `major-guess`, `major-tmt`, `degree-card`, `drag-arc`.
  - Naming arcs with two or three letters: `naming`, `addition-q`.
  - The Arc Addition Postulate: `addition-q`, `drag-c`, `addition-card`.
  - Equal Chords and Equal Arcs Theorems (S.S.S., S.A.S.): `chords-q`…`arcs-card`.
  - Degree measure is not chord length: `your-turn`, `your-turn-why`, `your-turn-length`.
- Examples: the rainbow (semicircle with the sun on the horizon; 120° visible and 240° hidden in the drawing); ∡AOB = 120° with arcs of 120° and 240°; two 60° chords; the concentric circles with equilateral triangles (both arcs 60°).
- Where students go wrong:
  - Thinking a longer arc (or a longer chord) must have a larger degree measure.
  - Naming a major arc with only two letters.
  - Reading arc ACB as "the arc not containing C".
  - Using S.S.S. to prove the Equal Arcs Theorem, which assumes what it wants to prove.
  - Forgetting that the two arcs cut by two points always total 360°.
- Background:
  - A rainbow is centered on the point directly opposite the sun from the viewer, and its bright band is about 42° from that point. When the sun is higher than about 42°, the whole rainbow is below the horizon; from an airplane a full circle can sometimes be seen.
  - An arc's length depends on both its measure and the circle's size: an arc of m° on a circle of radius r is m/360 of the circumference.
  - The Arc Addition Postulate is the circle's version of the Betweenness of Points Theorem; the source takes it as a postulate rather than proving it from the Protractor Postulate.
  - In the your turn, chord UL = 4 and chord RE = 6, because an equilateral triangle's sides are all equal.

### 3.4 `12-4-inscribed-angles`: Inscribed Angles

**From the source.** From a front seat in a theater, a wide screen fills a huge angle at your eyes; from the back it's much smaller. It is tempting to think the angle always shrinks as you move back, but it doesn't: with LH the screen and P the center seat of the back row (under the projection booth), the other seats with P's screen angle are on the circle through L, H and P, such as seats A and B. These are inscribed angles. The lesson defines the inscribed angle, the arc it intercepts and the arc it is inscribed in (together the whole circle), and proves that an inscribed angle measures half its intercepted arc in the case where the center lies on a side (draw radius OB; the Isosceles Triangle Theorem and the Exterior Angle Sum Theorem give ∡BOC = 2∡A); the cases with the center inside or outside the angle are said to follow from this one. Two corollaries: inscribed angles on the same arc or equal arcs are equal (the theater), and an angle inscribed in a semicircle is right. The your turn is the problem with center R, arc IT = 140°, central ∠R and inscribed ∠D. Left out: the crushed hat, the other problems.

**Arc.**
- Hook: the theater; is seat A's screen angle larger than P's, since A is closer? (beats 2–5; held). Resolved in `theater-back` (27): A and P are on one circle through L and H, so both angles intercept arc LH and are equal.
- Confession (`confess`, 19): the proof covered only the case with the center on a side of the angle; the other two cases follow from it and the drag already showed the rule in all three (D20).
- Your turn (`your-turn`, 25): R is the center, arc IT = 140°; find the inscribed ∠D (70°). Tempting wrong answer: 140°, the central angle ∠R. Explained in `your-turn-why` (26).
- Takeaway (29); teaser (30): Escher's 60° angle at the center, then on the circle; what about in between?

**Colors.**

| Quantity | Color |
| --- | --- |
| the inscribed angle in focus (∠A; the screen angle at each seat; ∠D in the your turn) | lavender |
| the arc it intercepts (arc BC; arc LH; arc IT) | teal |
| the arc it is inscribed in (arc BAC in `intercept` only) | violet |
| the central angle on the same arc (∠BOC in the proof; ∠R in the your turn) | pink |
| radii in the proof (OA, OB) | gold |
| the diameter (AC in the first case; BC in `semicircle-guess`…`semicircle-card`) | violet |
| ∠ABO before it is matched with ∠A | white arc (turns lavender in `iso-guess`) |
| the theater's walls, seats, booth, the gray sight lines before the circle appears | gray |

In `intercept` violet marks the arc ∠A is inscribed in; no diameter is on screen then (D21).

**World.**
- Theater (`theater`…`seat-guess`, `theater-back`, `theater-drag`), top view, not to scale: the hidden circle has center (0, 0) and radius 3.6; the screen is the white segment from L (−2.314, 2.758) at 130° to H (2.314, 2.758) at 50°, so arc LH (top) is 80° and every seat on the circle's major arc sees it at 40°. P (0, −3.6) at 270°; A (−2.949, −2.065) at 215°; front seat F (0, 1.0), whose angle is about 106°. Room outline gray from (−4.2, −4.3) to (4.2, 3.0); the booth a gray box (−0.5, −4.6)–(0.5, −4.3) labeled "booth"; seats are rows of short gray ticks. In `theater-drag` the seat S rides `CH12.onCircle([0,0], 3.6, { from: 140, to: 400, snapDeg: 5 })` (the major arc, wrapping past 360°), starting at 270°. Box (−4.8, −4.8)–(4.8, 3.6).
- Circle O (`inscribed-def`…`drag-a`, `same-arc`, `same-arc-card`): O (0, 0), r = 3; B at 320° (2.298, −1.928), C at 60° (1.5, 2.598), so arc BC (through 0°) is 100° and ∡BOC = 100°; A rides `onCircle([0,0], 3, { from: 70, to: 310, snapDeg: 5 })`, starting at 190° (−2.954, −0.521); ∡A = 50° everywhere on that arc. In `same-arc`, three vertices sit at 130°, 190° and 250°. Box (−4.2, −3.8)–(4.2, 3.8).
- First case (`cases`…`confess`): C (3, 0) at 0°, A (−3, 0) at 180°, B at 80° (0.521, 2.954); arc BC 80°, ∡A = 40°, ∡ABO = 40°, ∡BOC = 80°. In `confess`, A slides along the circle to 220° (O inside ∠A) and then to 120° (O outside ∠A), each time with a gray dashed diameter through A, and back to 180°.
- Semicircle (`semicircle-guess`…`semicircle-card`): C at 60°, B at 240° (a diameter through O); A rides `onCircle([0,0], 3, { from: 70, to: 230, snapDeg: 5 })`, starting at 150° (−2.598, 1.5).
- Your turn (`your-turn`, `your-turn-why`): R (0, 0), circle radius 3; I at 20° (2.819, 1.026), T at 160° (−2.819, 1.026), so arc IT is the top arc, labeled "140°"; D at 270° (0, −3). ∠R and ∠D both open toward arc IT. Box (−4.2, −3.8)–(4.2, 3.8).

**Habits.**
- (a) Need → idea → do. Inscribed Angle Theorem (first case): `side-need` (12, need: a central angle on the same arc, whose measure we know) → `side-idea` (13, idea: draw radius OB, which makes ∠BOC and an isosceles triangle) → `iso-guess`, `exterior`, `double`, `half` (14–17, do: matching base angles, the exterior angle, halve).
- (b) Tint list (lesson-wide from `inscribed-def` on): `['inscribed angle', lavender, 'text']`, `['\\measuredangle A', lavender, 'tex']`, `['arc BC', teal, 'text']`, `['\\overgroup{BC}', teal, 'tex']`, `['central angle', pink, 'text']`, `['\\measuredangle BOC', pink, 'tex']`. Theater: `['screen angle', lavender, 'text']`, `['arc LH', teal, 'text']`. Your turn: `['\\measuredangle D', lavender, 'tex']`, `['\\overgroup{IT}', teal, 'tex']`, `['\\measuredangle R', pink, 'tex']`. ∡ABO stays white. No caption names more than 3 tinted items.
- (c) TMT steps (`CH12.eqs`):
  - `exterior`: `\measuredangle BOC = \measuredangle A + \measuredangle ABO` writes (Write; the reason note "exterior angle" in gray).
  - `double`: `\measuredangle BOC = \measuredangle A + \measuredangle ABO` → `\measuredangle BOC = 2\measuredangle A`; ∡ABO slides onto ∡A and the two fold into 2∡A (key `[['\\measuredangle ABO', '2\\measuredangle A'], ['\\measuredangle A', '2\\measuredangle A']]`), the plus sign fades.
  - `half`: `\measuredangle BOC = 2\measuredangle A` → `\measuredangle A = \tfrac{1}{2}\,m\overgroup{BC}`; ∡A slides to the left side, the 2 turns into ½ as it crosses, ∡BOC morphs into $m\overgroup{BC}$ (key pair); the gray note "a minor arc measures its central angle" sits above as the reason.
  - `your-turn-why`: `\measuredangle D = \tfrac{1}{2}\,m\overgroup{IT}` → `\measuredangle D = \tfrac{1}{2} \cdot 140^\circ = 70^\circ`; 140° flies from the teal "140°" label (`extra`).
- (d) Live and morphing figures:
  - `drag-a` (live): the learner drags the vertex A around the arc; the readout shows ∡A and the arc BC (always 50° and 100°).
  - `confess` (morph): A slides to put the center inside, then outside, the angle.
  - `semicircle-drag` (live): the learner drags A around a semicircle; the readout shows ∡A (always 90°).
  - `theater-drag` (live): the learner drags a seat around the circle through L, H and P; the readout shows its screen angle (always 40°).

**Beats.**

**2 · `theater`** · scene · HOOK
- Screen: a gray top view of a theater draws on: walls, rows of seats, the white screen LH at the front; a seat F near the front lights up and two gray sight lines run from it to L and H, with a wide lavender angle.
- Learn: "From a seat near the front of a theater, a wide screen is hard to take in at once: the angle it makes at your eyes is huge."
- Teach: "Look at the angle at the front seat."

**3 · `back-row`** · scene
- Screen: seat P at the center of the back row lights up, under the booth; its two sight lines draw with a much narrower lavender angle.
- Learn: "From P, the middle of the back row, the angle is much smaller. So is the screen angle smaller at every seat farther back?"
- Teach: "Compare the two angles."

**4 · `seat-a`** · scene
- Screen: seat A lights up, off to the left and closer to the screen than P; its sight lines draw in gray with a gray "?" angle.
- Learn: "Here's seat A. It's closer to the screen than P, but off to one side."
- Teach: "Look at seat A."

**5 · `seat-guess`** · guess (held)
- Learn: "Guess now: how does A's screen angle compare with P's? We'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `larger` "A's is larger", `same` "They're equal", `smaller` "A's is smaller". Held (D38).
- Check: right `same`; wrong `larger`.
- After (any): "Saved. Your guess waits in its box while we study angles on circles."

**6 · `inscribed-def`** · scene
- Screen: the theater fades; circle O draws with B and C on it; a vertex A on the circle; the lavender sides AB and AC draw with an angle mark at A; `CH6.card` "Inscribed angle".
- Learn: "An angle with its vertex on a circle, whose sides each cross the circle again, is an *inscribed angle*. ∠A is one."
- Teach: "Read the card."

**7 · `intercept`** · reveal
- Screen: arc BC, inside the angle, thickens teal; the rest of the circle, through A, thickens violet; then the violet fades back.
- Learn: "∠A *intercepts* arc BC, the arc inside it. It's *inscribed in* the other arc, BAC, where its vertex sits. Together they're the whole circle."
- Teach: "Compare the teal and violet arcs."

**8 · `half-guess`** · guess
- Screen: the pink central angle ∠BOC draws with "100°"; the teal arc gets "100°".
- Learn: "Arc BC measures 100°, like its central angle ∠BOC. What do you think the inscribed angle ∠A measures?"
- Teach: "Tap 50°, 100° or 200° below."
- Do: `W.options` `a50` "50°", `a100` "100°", `a200` "200°".
- Check: right `a50`; wrong `a100`.
- After (right `a50`): "50°, half of the arc. Move A and test it."
- After (`a100`): "∠A is narrower than the central angle: it's 50°, half of the arc. Move A and test it."
- After (`a200`): "That's more than a straight angle. ∠A is 50°, half of the arc. Move A and test it."

**9 · `drag-a`** · explore (live)
- Screen: A is a handle; `CH7.readout` rows ∡A (lavender) and $m\overgroup{BC}$ (teal), in whole degrees.
- Learn: "Drag A anywhere on the big arc. The readout shows ∡A and arc BC."
- Teach: "Drag the white dot at A to three spots."
- Do: `CH12.handle` id `A` with the projection in *World*.
- Done: three releases at different angles. Counter "spots: n of 3". After: "∡A stays 50° wherever A sits: always half of arc BC."

**10 · `cases`** · scene
- Screen: A returns; three small gray circles appear across the bottom (stacked on a narrow stage), each with an inscribed angle: the center on a side, inside the angle, outside it.
- Learn: "To prove it, notice where the center can be: on a side of the angle, inside it, or outside it. Start with the simplest."
- Teach: "Look at the three small pictures."

**11 · `case-side`** · scene
- Screen: the thumbnails fade; the main figure morphs so that side AC passes through O (AC turns violet: a diameter); arc BC teal, ∠A lavender.
- Learn: "Here the center O lies on side AC, so AC is a diameter. Arc BC is the arc ∠A intercepts."
- Teach: "Look at the diameter AC."

**12 · `side-need`** · scene · (a) need
- Screen: arc BC pulses; a gray "?" appears at O.
- Learn: "We know how to measure arc BC: by its central angle. So we need a central angle on arc BC to compare with ∠A."
- Teach: "Look at arc BC and the center."

**13 · `side-idea`** · scene · (a) idea
- Screen: the gold radius OB draws; the pink central angle ∠BOC appears; ticks on OA and OB; △AOB fills faintly.
- Learn: "Idea: draw radius OB. That makes the central angle ∠BOC, and a triangle AOB with two radii as sides."
- Teach: "Watch radius OB draw on."

**14 · `iso-guess`** · guess · (a) do
- Screen: a white arc marks ∠ABO.
- Learn: "In △AOB, OA = OB. Which angle must equal ∠A?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `abo` "∠ABO", `boc` "∠BOC", `aob` "∠AOB".
- Check: right `abo`; wrong `boc`.
- After (right `abo`): "∠ABO: by the Isosceles Triangle Theorem, the angles across from the equal sides OB and OA are equal."
- After (`boc`): "∠BOC is outside the triangle. Across from the equal sides OB and OA are ∠A and ∠ABO: those match."
- After (`aob`): "∠AOB sits between the equal sides. The angles across from them, ∠A and ∠ABO, match."
- Teach after: "Watch ∠ABO turn lavender."

**15 · `exterior`** · reveal · (a) do
- Screen: ∠ABO's arc turns lavender; ∠BOC pulses as an exterior angle of △AOB; `CH12.eqs` writes `\measuredangle BOC = \measuredangle A + \measuredangle ABO` with the gray note "exterior angle".
- Learn: "∠BOC is an exterior angle of △AOB, so by the Exterior Angle Sum Theorem it equals ∠A plus ∠ABO."
- Teach: "Read the equation."

**16 · `double`** · reveal · (a) do
- Screen: the TMT `\measuredangle BOC = \measuredangle A + \measuredangle ABO` → `\measuredangle BOC = 2\measuredangle A` (habit c).
- Learn: "But ∡ABO = ∡A, so the two add to twice ∡A. The central angle is double the inscribed one."
- Teach: "Watch the two angles fold into 2∡A."

**17 · `half`** · reveal · (a) do
- Screen: the TMT to `\measuredangle A = \tfrac{1}{2}\,m\overgroup{BC}`, with the gray note "a minor arc measures its central angle".
- Learn: "Halve both sides, and swap ∡BOC for the arc it measures: ∡A is half of arc BC."
- Teach: "Watch ∡BOC become arc BC."

**18 · `iat-card`** · reveal
- Screen: `CH6.card` "Inscribed Angle Theorem".
- Learn: "That's the Inscribed Angle Theorem: an inscribed angle measures half of the arc it intercepts."
- Teach: "Read the card."

**19 · `confess`** · reveal · CONFESSION (morph)
- Screen: A slides along the circle until O is inside ∠A, then until O is outside it; each time a gray dashed diameter through A draws and fades; a gray "proved" tag sits only by the first picture.
- Learn: "I have to confess: we proved only the case with O on a side. The other two cases follow from this one, and the drag showed all three."
- Teach: "Watch the center move inside, then outside."

**20 · `same-arc`** · scene
- Screen: the figure returns to arc BC (100°); three lavender inscribed angles draw from three points of the big arc, staggered, each labeled "50°".
- Learn: "Every inscribed angle that intercepts arc BC is half of it. So all of them are equal, wherever their vertices sit."
- Teach: "Look at the three equal angles."

**21 · `same-arc-card`** · reveal
- Screen: `CH6.card` "Same Arc Corollary".
- Learn: "That's the Same Arc Corollary. It holds for equal arcs too, since equal arcs have equal halves."
- Teach: "Read the card."

**22 · `semicircle-guess`** · guess
- Screen: B slides around to the end of the diameter through C; BC turns violet; the teal arc BC is now a half circle labeled "180°".
- Learn: "Now BC is a diameter, so arc BC is a semicircle, 180°. What is ∡A?"
- Teach: "Tap 90°, 180° or 45° below."
- Do: `W.options` `r90` "90°", `r180` "180°", `r45` "45°".
- Check: right `r90`; wrong `r180`.
- After (right `r90`): "90°: half of 180°. A right angle."
- After (`r180`): "180° is the arc. The inscribed angle is half of it: 90°."
- After (`r45`): "45° is a quarter of the arc. The inscribed angle is half of it: 90°."

**23 · `semicircle-drag`** · explore (live)
- Screen: A is a handle on the semicircle; a right-angle box at A; `CH7.readout` row ∡A.
- Learn: "Drag A along the semicircle. Watch ∡A."
- Teach: "Drag the white dot at A to three spots."
- Do: `CH12.handle` id `A` with the projection in *World*.
- Done: three releases at different angles. Counter "spots: n of 3". After: "Always 90°. That's why C could ride a half circle in the right-triangle lesson and keep its right angle."

**24 · `semicircle-card`** · reveal
- Screen: `CH6.card` "Semicircle Corollary".
- Learn: "So any inscribed angle whose sides pass through the ends of a diameter is a right angle: the Semicircle Corollary."
- Teach: "Read the card."

**25 · `your-turn`** · guess · YOUR TURN
- Screen: circle R; arc IT teal with "140°"; the pink central angle ∠R and the lavender inscribed angle ∠D both open onto arc IT.
- Learn: "Your turn. R is the center and arc IT measures 140°. ∠R and ∠D both intercept arc IT. What is ∡D?"
- Teach: "Tap 70°, 140° or 280° below."
- Do: `W.options` `d70` "70°", `d140` "140°", `d280` "280°"; `markWrong: true`.
- Check: right `d70`; wrong `d140`.
- After (right `d70`): "Yes, 70°: half of arc IT."
- After (`d140`): "140° is ∠R, the central angle. ∠D has its vertex on the circle, so it's half the arc. Here's the step."
- After (`d280`): "280° doubles the arc; an inscribed angle halves it. Here's the step."

**26 · `your-turn-why`** · reveal
- Screen: ∠R pulses with "140°"; `CH12.eqs` writes `\measuredangle D = \tfrac{1}{2}\,m\overgroup{IT}`, then the TMT to `\measuredangle D = \tfrac{1}{2} \cdot 140^\circ = 70^\circ` (habit c).
- Learn: "Only a central angle equals its arc, like ∠R = 140°. ∠D is inscribed, so by the Inscribed Angle Theorem it's half: 70°."
- Teach: "Watch 140° fly in from the arc."

**27 · `theater-back`** · reveal · HOOK RESOLVED
- Screen: the theater returns; the white circle through L, H and P draws; A is on it; arc LH thickens teal; both angles at A and P turn lavender with "40°". The held options are rebuilt and judged: the blue frame lands on "They're equal".
- Learn: "Seats A and P are on one circle through the screen's ends. Both angles intercept arc LH, so by the Same Arc Corollary they're equal."
- Teach: "Compare your guess with the two angles."
- After (right `same`): "Right: equal, though A is closer. Closer doesn't always mean a bigger angle."
- After (`larger`): "Closer seemed bigger, but A is on the circle with P. Same arc, same angle."
- After (`smaller`): "A is on the circle with P, so its angle intercepts the same arc. Same arc, same angle."

**28 · `theater-drag`** · explore (live)
- Screen: a seat S is a handle on the circle; its gray sight lines and lavender angle follow; `CH7.readout` row "screen angle".
- Learn: "Drag a seat around the circle and watch its screen angle."
- Teach: "Drag the white dot at the seat to three spots."
- Do: `CH12.handle` id `S` with the projection in *World*.
- Done: three releases at different angles. Counter "seats: n of 3". After: "Every seat on that circle sees the screen at the same 40°: half of arc LH."

**29 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "An inscribed angle is half the arc it intercepts." / "Same arc (or equal arcs) ⇒ equal inscribed angles." / "Sides through a diameter's ends ⇒ 90°."
- Learn: "What to keep: a central angle equals its arc, an inscribed angle is half of it, and so a diameter makes a right angle."
- Teach: "Read the three rows."

**30 · `teaser`** · scene · TEASER
- Screen: a gray circle; a lavender 60° angle at its center with a teal 60° arc; the vertex slides out to the circle and the arc grows to 120°; then the vertex stops halfway between, with a gray "?".
- Learn: "Next: at the center, a 60° angle cuts off 60°; on the circle, 120°. What happens with the vertex in between, or outside?"
- Teach: "Next: Secant Angles"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `seat-guess` (held) | options | `[data-opt="same"]` | `[data-opt="larger"]` |
| `half-guess` | options | `[data-opt="a50"]` | `[data-opt="a100"]` |
| `drag-a` | explore | `h.drag([-2.954,-0.521],[-1.5,2.598])` (120°), `h.drag([-1.5,2.598],[-1.026,-2.819])` (250°), `h.drag([-1.026,-2.819],[-2.598,1.5])` (150°) | none |
| `iso-guess` | options | `[data-opt="abo"]` | `[data-opt="boc"]` |
| `semicircle-guess` | options | `[data-opt="r90"]` | `[data-opt="r180"]` |
| `semicircle-drag` | explore | `h.drag([-2.598,1.5],[-0.521,2.954])` (100°), `h.drag([-0.521,2.954],[-2.819,-1.026])` (200°), `h.drag([-2.819,-1.026],[-2.954,0.521])` (170°) | none |
| `your-turn` | options | `[data-opt="d70"]` | `[data-opt="d140"]` |
| `theater-drag` | explore | `h.drag([0,-3.6],[-3.383,-1.231])` (200°), `h.drag([-3.383,-1.231],[3.118,-1.8])` (330°), `h.drag([3.118,-1.8],[-3.383,1.231])` (160°) | none |

**Teacher's guide.**
- Big idea (about 15 minutes): an angle with its vertex on a circle measures half the arc it cuts off, so every such angle on the same arc is the same, and one standing on a diameter is right.
- Concepts and how they're covered:
  - Inscribed angle, intercepted arc, the arc it is inscribed in: `inscribed-def`, `intercept`.
  - Inscribed Angle Theorem (first case): `half-guess`, `drag-a`, `cases`, `case-side`, `side-need`, `side-idea`, `iso-guess`, `exterior`, `double`, `half`, `iat-card`, `confess`.
  - Same Arc Corollary: `same-arc`, `same-arc-card`, `theater-back`, `theater-drag`.
  - Semicircle Corollary: `semicircle-guess`, `semicircle-drag`, `semicircle-card`.
  - Central versus inscribed: `your-turn`, `your-turn-why`.
- Examples: the theater (screen arc 80°, every seat on the circle sees 40°; the front seat about 106°); arc BC = 100° with ∡A = 50°; the first case with arc 80° and ∡A = 40°; arc IT = 140° with ∡R = 140°, ∡D = 70°.
- Where students go wrong:
  - Setting an inscribed angle equal to its arc (140° instead of 70°).
  - Doubling instead of halving (280°).
  - Believing a closer seat always sees a larger angle.
  - Thinking the proof is finished after the first case.
  - Matching the wrong base angle in △AOB.
- Background:
  - The other two cases: draw the diameter from the vertex A through O to a point X. If O is inside ∠A, ∠A splits into two angles of the first kind, and halving arc BX and arc XC and adding (Arc Addition) gives half of arc BC. If O is outside, ∠A is the difference of two such angles, and the halves subtract.
  - The Semicircle Corollary is often credited to Thales of Miletus, one of the earliest Greek geometers.
  - Seats inside the circle through L, H and P see the screen at a larger angle, seats outside it at a smaller one; the next lesson's theorems about angles with their vertex inside or outside a circle explain why.

### 3.5 `12-5-secant-angles`: Secant Angles

**From the source.** M. C. Escher's circular woodcut of angels and devils fits its figures together like a jigsaw, smaller and more numerous toward the rim, to suggest the infinite inside a finite circle. Joining the wing tips of the large figures that meet at the center to the center and to each other makes six equilateral triangles; one triangle's 60° angle at the center, extended to the circle, intercepts a 60° arc, while a 60° angle with its vertex on the circle would intercept 120°. What about other vertices? With the vertex inside the circle, the angle's arc changes but its sum with the arc of the vertical angle doesn't; with the vertex outside, the difference of the two arcs doesn't. The lesson defines the secant and the secant angle and proves both theorems with one chord and the Exterior Angle Sum Theorem (inside: draw BD; outside: draw AD). The your turn is the problem where arc FL and arc SA add to 180°, so chords LS and FA are perpendicular. Left out: the statue cartoon and the other problems.

**Arc.**
- Hook: the 60° angle in our stand-in for Escher's woodcut: at the center its front and back arcs are 60° + 60°; on the circle, 120° + 0°. With the vertex halfway, do the two arcs still add to 120°? (beats 2–7; held). Resolved in `escher-back` (27): yes, by the Inside Secant Angle Theorem the arcs add to twice the angle.
- Confession: none (D37).
- Your turn (`your-turn`, 25): chords LS and FA cross at X, and arc FL and arc SA add to 180°; what angle do the chords make? (90°, so LS ⊥ FA.) Tempting wrong answer: 180°, forgetting to halve. Explained in `your-turn-why` (26).
- Takeaway (28); teaser (29): an eclipse, and two tangent segments from one point.

**Colors.**

| Quantity | Color |
| --- | --- |
| the angle in focus (the 60° angle of the hook, ∠APB; ∠FXL in the your turn) | lavender |
| the angle's own arc (the front arc; arc AB, the far arc outside; arc FL) | teal |
| the second arc (the back arc, the vertical angle's arc CD inside; the near arc CD outside; arc SA) | pink |
| the inscribed angles used in the proofs (∠ADB one white arc; ∠CBD or ∠CAD two white arcs) | white |
| the secant lines, the chords drawn in the proofs (BD, AD), circles, points | white |
| the stand-in's six central triangles | white; the rows of smaller triangles gray |

**World.**
- Stand-in (`escher`…`sum-guess`, `escher-back`): circle O (0, 0), radius 3.4. The six "wing tips" are a hexagon of radius 1.6 at headings 0°, 60°, …, 300°; six white equilateral triangles join O to each pair of neighboring tips. Rows of gray triangles toward the rim: 12 of side 0.75 centered on radius 2.15, 24 of side 0.45 on 2.75, 48 of side 0.25 on 3.1, 96 of side 0.12 on 3.3, alternately pointing in and out. No angels, devils or other figures. Box (−4.4, −4.2)–(4.4, 4.2).
- The hook's angle: vertex V with sides at headings 60° and 120° (the triangle between the tips at 60° and 120°). V at O: front arc from (1.7, 2.944) to (−1.7, 2.944), 60°; back arc from (−1.7, −2.944) to (1.7, −2.944), 60°. In `on-circle`, V slides down the y-axis to (0, −3.4) on the circle, sides keeping their headings: the front arc runs from (2.944, 1.7) to (−2.944, 1.7), 120°, and there is no back arc. In `sum-guess` and `escher-back`, V sits halfway at (0, −1.7): front arc from (2.382, 2.426) to (−2.382, 2.426), 89°; back arc from (−0.910, −3.276) to (0.910, −3.276), 31°.
- Inside (`secant-def`…`inside-drag`): circle O (0, 0), r = 3. Two secants through P at headings 120° (line 1) and 60° (line 2), so ∡APB = 60°. `CH12.secants` names line 1's hits `['A', 'D']` (A ahead of P, D behind) and line 2's `['B', 'C']`. P starts at (0.8, −0.5): A (−1.100, 2.791), B (2.241, 1.995), C (−0.607, −2.938), D (1.867, −2.348); arc AB ≈ 69.8°, arc CD ≈ 50.2°. In `inside-drag`, P rides `CH12.inDisk([0,0], 3, { margin: 0.5 })`. Box (−4.2, −3.8)–(4.2, 3.8).
- Outside (`outside-fig`…`outside-drag`): the same headings; line 1's hits `['A', 'C']` (A far, C near), line 2's `['B', 'D']`. P starts at (0, −4.2): A (−2.890, 0.805), B (2.890, 0.805), C (−0.747, −2.905), D (0.747, −2.905); far arc AB ≈ 148.9°, near arc CD ≈ 28.9°. In `outside-drag`, P rides `CH12.outDisk([0,0], 3, { margin: 0.3, box: [-0.6, -4.6, 0.6, -3.35] })`; every point of that box keeps both lines secants (D25). Box (−4.2, −5.0)–(4.2, 3.6).
- Your turn (`your-turn`, `your-turn-why`): circle O, r = 3 (center not marked); X (0.6, 0.4); chord FA through X at heading 20°: F (−2.873, −0.864), A (2.756, 1.185); chord LS through X at heading 110°: L (−0.339, 2.981), S (1.656, −2.501). Arc FL (≈ 100.2°) teal and arc SA (≈ 79.8°) pink, unlabeled; only their sum is given. Box (−4.2, −3.8)–(4.2, 3.8).

**Habits.**
- (a) Need → idea → do. Inside Secant Angle Theorem: `inside-need` (11, need: angles we can measure by arcs, inscribed angles, linked to ∠APB) → `inside-idea` (12, idea: draw chord BD, making △BPD with ∠APB outside it) → `ext-guess`, `inside-halves`, `inside-tmt`, `inside-card` (13–16, do). Outside Secant Angle Theorem: `outside-guess` (19, need) → `outside-idea` (20, idea: draw chord AD) → `outside-do`, `outside-tmt`, `outside-card` (21–23, do).
- (b) Tint list (lesson-wide): `['front arc', teal, 'text']`, `['back arc', pink, 'text']` (hook beats); from `inside-fig` on, `['\\measuredangle APB', lavender, 'tex']`, `['\\overgroup{AB}', teal, 'tex']`, `['\\overgroup{CD}', pink, 'tex']`, `['arc AB', teal, 'text']`, `['arc CD', pink, 'text']`. Your turn: `['\\measuredangle FXL', lavender, 'tex']`, `['\\overgroup{FL}', teal, 'tex']`, `['\\overgroup{SA}', pink, 'tex']`. Point names and the inscribed angles stay white. No caption names more than 3 tinted items.
- (c) TMT steps (`CH12.eqs`):
  - `behind-60`: `60^\circ + 60^\circ = 120^\circ` writes (Write), its first 60° teal and second pink.
  - `on-circle`: `60^\circ + 60^\circ = 120^\circ` → `120^\circ + 0^\circ = 120^\circ`; the teal 60° grows into 120° and the pink 60° shrinks into 0° (key pairs), the total stays.
  - `inside-halves`: `\measuredangle APB = \measuredangle ADB + \measuredangle CBD` writes (Write), with the gray note "exterior angle of △BPD".
  - `inside-tmt`: → `\measuredangle APB = \tfrac{1}{2}\,m\overgroup{AB} + \tfrac{1}{2}\,m\overgroup{CD}`; ∡ADB morphs into ½ m⌒AB and ∡CBD into ½ m⌒CD (key pairs); gray note "Inscribed Angle Theorem".
  - `inside-card`: → `\measuredangle APB = \tfrac{1}{2}(m\overgroup{AB} + m\overgroup{CD})`; the two halves slide together into one ½ in front of the parentheses.
  - `outside-do`: `\measuredangle ADB = \measuredangle APB + \measuredangle CAD` → `\measuredangle APB = \measuredangle ADB - \measuredangle CAD`; ∡APB slides to the left side, ∡CAD crosses over with a minus sign.
  - `outside-tmt`: → `\measuredangle APB = \tfrac{1}{2}\,m\overgroup{AB} - \tfrac{1}{2}\,m\overgroup{CD}`, the same swaps as inside.
  - `outside-card`: → `\measuredangle APB = \tfrac{1}{2}(m\overgroup{AB} - m\overgroup{CD})`.
  - `your-turn-why`: `\measuredangle FXL = \tfrac{1}{2}(m\overgroup{FL} + m\overgroup{SA})` → `\measuredangle FXL = \tfrac{1}{2} \cdot 180^\circ = 90^\circ`; the parenthesis collapses into 180°, which flies from the given line `m\overgroup{FL} + m\overgroup{SA} = 180^\circ` (`extra`).
- (d) Live and morphing figures:
  - `on-circle` (morph): the 60° vertex slides from the center to the circle; the two arcs and their labels update.
  - `inside-drag` (live): the learner drags P inside the circle with the angle fixed at 60°; the readout shows arc AB, arc CD and half their sum (always 60°).
  - `outside-drag` (live): the learner drags P outside; the readout shows the far arc, the near arc and half their difference (always 60°).
  - `escher-back` (morph): the vertex slides from the center to halfway; the arc labels count to 89° and 31°.

**Beats.**

**2 · `escher`** · scene · HOOK
- Screen: a white circle; six white triangles meet at its center; rows of smaller gray triangles fill in toward the rim, staggered, each row smaller.
- Learn: "M. C. Escher's woodcut Circle Limit IV fits angels and devils together, smaller and smaller toward the rim. Here's our simple stand-in."
- Teach: "Watch the rows shrink toward the rim."

**3 · `six-triangles`** · scene
- Screen: the gray rows dim; the six central triangles brighten one by one; one of them, at the top, keeps a lavender "60°" mark at the center.
- Learn: "Joining the wing tips of the big figures that meet in the middle makes six equilateral triangles. Each has a 60° angle at the center."
- Teach: "Look at the top triangle's angle."

**4 · `center-60`** · reveal
- Screen: the top triangle's two sides extend to the circle; the arc between them thickens teal with "60°".
- Learn: "Extend that angle's sides to the circle. It's a central angle, so its front arc measures 60°."
- Teach: "Look at the front arc."

**5 · `behind-60`** · reveal
- Screen: the sides extend backward through the center to the circle; the bottom arc between them thickens pink with "60°"; `CH12.eqs` writes `60^\circ + 60^\circ = 120^\circ`.
- Learn: "Its sides also run backward through the vertex. The angle across from it cuts off a back arc of 60°. Together: 120°."
- Teach: "Look at the back arc."

**6 · `on-circle`** · reveal (morph)
- Screen: the vertex slides down to the circle with its sides keeping their directions; the teal arc grows to 120°, the pink arc shrinks to nothing; the TMT `60^\circ + 60^\circ = 120^\circ` → `120^\circ + 0^\circ = 120^\circ` (habit c).
- Learn: "Slide the vertex down to the circle and it's an inscribed angle: the front arc is 120° and no back arc is left. Still 120° in all."
- Teach: "Watch the vertex slide to the circle."

**7 · `sum-guess`** · guess (held)
- Screen: the vertex slides back up and stops halfway; both arcs show "?".
- Learn: "Guess now: with the vertex halfway, do the front and back arcs still add to 120°? We'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `less` "Less than 120°", `same` "Exactly 120°", `more` "More than 120°". Held (D38).
- Check: right `same`; wrong `more`.
- After (any): "Saved. Your guess waits in its box while we look at lines through circles."

**8 · `secant-def`** · scene
- Screen: the stand-in fades; circle O (r = 3); a white line slides across it and two dots mark where it crosses; `CH6.card` "Secant".
- Learn: "A line that crosses a circle at two points is a *secant*."
- Teach: "Read the card."

**9 · `secant-angle`** · reveal
- Screen: a second secant draws, crossing the first at P inside the circle; the angle between them at P is marked lavender; `CH6.card` "Secant angle".
- Learn: "An angle whose sides lie on two secants, each side meeting the circle past the vertex, is a *secant angle*. Its vertex can be anywhere."
- Teach: "Read the card."

**10 · `inside-fig`** · scene
- Screen: points A and B appear where ∠APB's sides meet the circle, C and D where the lines continue past P; arc AB teal, arc CD pink; the vertical angle ∠CPD gets a gray mark.
- Learn: "With P inside, ∠APB cuts off arc AB. Its vertical angle, ∠CPD, cuts off arc CD on the other side."
- Teach: "Compare the teal and pink arcs."

**11 · `inside-need`** · scene · (a) need
- Screen: ∠APB pulses with a gray "?"; a small gray inscribed angle flashes as a reminder, with "½ arc".
- Learn: "We can measure inscribed angles by their arcs, but ∠APB isn't one. We need inscribed angles tied to ∠APB."
- Teach: "Look at ∠APB."

**12 · `inside-idea`** · scene · (a) idea
- Screen: the white chord BD draws; △BPD fills faintly; ∠ADB gets one white arc and ∠CBD two white arcs.
- Learn: "Idea: draw chord BD. Now ∠ADB and ∠CBD are inscribed angles, and ∠APB sits just outside △BPD."
- Teach: "Watch chord BD draw on."

**13 · `ext-guess`** · guess · (a) do
- Learn: "∠APB is an exterior angle of △BPD. What does it equal?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `sum` "∡PDB + ∡PBD", `diff` "∡PDB − ∡PBD", `half` "Half of ∡BPD".
- Check: right `sum`; wrong `diff`.
- After (right `sum`): "The sum: by the Exterior Angle Sum Theorem, it equals the two angles of △BPD away from it."
- After (`diff`): "An exterior angle adds the two far angles of the triangle: the Exterior Angle Sum Theorem."
- After (`half`): "An exterior angle adds the two far angles of the triangle: the Exterior Angle Sum Theorem."

**14 · `inside-halves`** · reveal · (a) do
- Screen: the one-arc ∠ADB and the teal arc AB flash together; then the two-arc ∠CBD and the pink arc CD; `CH12.eqs` writes `\measuredangle APB = \measuredangle ADB + \measuredangle CBD` with the gray note "exterior angle of △BPD".
- Learn: "∠PDB is ∠ADB, inscribed on arc AB, and ∠PBD is ∠CBD, inscribed on arc CD. So ∠APB is their sum."
- Teach: "Watch each angle flash with its arc."

**15 · `inside-tmt`** · reveal · (a) do
- Screen: the TMT to `\tfrac{1}{2}\,m\overgroup{AB} + \tfrac{1}{2}\,m\overgroup{CD}` (habit c), with the gray note "Inscribed Angle Theorem".
- Learn: "Each inscribed angle is half its arc, so swap each one for half of its arc."
- Teach: "Watch the angles become half-arcs."

**16 · `inside-card`** · reveal
- Screen: the TMT to `\tfrac{1}{2}(m\overgroup{AB} + m\overgroup{CD})`; `CH6.card` "Inside Secant Angle Theorem".
- Learn: "So a secant angle with its vertex inside the circle is half the sum of its arc and its vertical angle's arc."
- Teach: "Read the card."

**17 · `inside-drag`** · explore (live)
- Screen: chord BD fades; P is a handle; `CH7.readout` rows $m\overgroup{AB}$ (teal), $m\overgroup{CD}$ (pink), their sum, and "half the sum", in whole degrees.
- Learn: "Drag P around inside the circle. The angle stays 60°. Watch the two arcs and half their sum."
- Teach: "Drag the white dot at P to three spots."
- Do: `CH12.handle` id `P` with the projection in *World*.
- Done: three releases at least 0.8 apart. Counter "spots: n of 3". After: "The arcs trade sizes, but half their sum stays 60°. With P at the center, it's ½(60° + 60°): a central angle."

**18 · `outside-fig`** · scene
- Screen: P slides out below the circle; the lines keep their directions; the near points become C and D, the far points A and B; far arc AB teal, near arc CD pink.
- Learn: "Now move P outside the circle. Each side of ∠APB crosses the circle twice: near at C and D, far at A and B."
- Teach: "Compare the far and near arcs."

**19 · `outside-guess`** · guess · (a) need
- Learn: "With P outside, both arcs lie inside the angle. Which do you think ∡APB equals?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `diff` "Half the far arc minus the near", `sum` "Half the sum of the two arcs", `far` "Half the far arc alone".
- Check: right `diff`; wrong `sum`.
- After (right `diff`): "Half the difference. Here's why."
- After (`sum`): "Not this time: the near arc takes away. It's half the difference. Here's why."
- After (`far`): "Close, but the near arc takes some away. It's half the difference. Here's why."

**20 · `outside-idea`** · scene · (a) idea
- Screen: the white chord AD draws; △PAD fills faintly; ∠ADB gets one white arc (at D, outside △PAD) and ∠CAD two white arcs.
- Learn: "Idea: draw chord AD. Now ∠ADB is an exterior angle of △PAD, and ∠ADB and ∠CAD are inscribed angles."
- Teach: "Watch chord AD draw on."

**21 · `outside-do`** · reveal · (a) do
- Screen: `CH12.eqs` writes `\measuredangle ADB = \measuredangle APB + \measuredangle CAD` (gray note "exterior angle of △PAD"), then the TMT to `\measuredangle APB = \measuredangle ADB - \measuredangle CAD` (habit c).
- Learn: "By the Exterior Angle Sum Theorem, ∡ADB = ∡APB + ∡CAD. Subtract ∡CAD from both sides to get ∡APB alone."
- Teach: "Watch ∠CAD cross over."

**22 · `outside-tmt`** · reveal · (a) do
- Screen: the TMT to `\tfrac{1}{2}\,m\overgroup{AB} - \tfrac{1}{2}\,m\overgroup{CD}`, with the gray note "Inscribed Angle Theorem".
- Learn: "∠ADB is inscribed on the far arc AB and ∠CAD on the near arc CD. Swap each for half its arc."
- Teach: "Watch the angles become half-arcs."

**23 · `outside-card`** · reveal
- Screen: the TMT to `\tfrac{1}{2}(m\overgroup{AB} - m\overgroup{CD})`; `CH6.card` "Outside Secant Angle Theorem".
- Learn: "So a secant angle with its vertex outside the circle is half of the far arc minus the near arc."
- Teach: "Read the card."

**24 · `outside-drag`** · explore (live)
- Screen: chord AD fades; P is a handle; `CH7.readout` rows "far arc" (teal), "near arc" (pink), their difference, and "half the difference", in whole degrees.
- Learn: "Drag P around outside the circle. The angle stays 60°. Watch the arcs and half their difference."
- Teach: "Drag the white dot at P to three spots."
- Do: `CH12.handle` id `P` with the projection in *World*.
- Done: three releases at least 0.4 apart. Counter "spots: n of 3". After: "Both arcs change, but half their difference stays 60°."

**25 · `your-turn`** · guess · YOUR TURN
- Screen: a circle with chords LS and FA crossing at X; arcs FL (teal) and SA (pink); `CH12.eqs` shows the given `m\overgroup{FL} + m\overgroup{SA} = 180^\circ`; a lavender "?" at ∠FXL.
- Learn: "Your turn. Chords LS and FA cross at X, and arcs FL and SA add up to 180°. What angle do the chords make at X?"
- Teach: "Tap 90°, 180° or 45° below."
- Do: `W.options` `r90` "90°", `r180` "180°", `r45` "45°"; `markWrong: true`.
- Check: right `r90`; wrong `r180`.
- After (right `r90`): "Yes, 90°: the chords are perpendicular."
- After (`r180`): "180° is the sum of the arcs. The angle is half of it. Here's the step."
- After (`r45`): "45° is a quarter of the arcs' sum. The angle is half of it. Here's the step."

**26 · `your-turn-why`** · reveal
- Screen: ∠FXL and its vertical angle ∠AXS flash with their arcs; `CH12.eqs` writes `\measuredangle FXL = \tfrac{1}{2}(m\overgroup{FL} + m\overgroup{SA})`, then the TMT to `\tfrac{1}{2} \cdot 180^\circ = 90^\circ`; a right-angle mark draws at X.
- Learn: "X is inside the circle, so ∡FXL is half the sum of arc FL and arc SA: half of 180° is 90°. So LS ⊥ FA."
- Teach: "Watch 180° fly in from the given line."

**27 · `escher-back`** · reveal · HOOK RESOLVED (morph)
- Screen: the stand-in returns with the 60° angle at the center; the vertex slides to halfway; the arc labels count to "89°" and "31°"; `CH12.eqs` writes `89^\circ + 31^\circ = 120^\circ`. The held options are rebuilt and judged: the blue frame lands on "Exactly 120°".
- Learn: "Halfway, the front arc is 89° and the back arc 31°: still 120°. By the Inside Secant Angle Theorem, they always add to twice 60°."
- Teach: "Compare your guess with the arcs."
- After (right `same`): "Right: exactly 120°, wherever the vertex sits inside."
- After (`more`): "The front arc grows, but the back arc shrinks just as much. Still 120°."
- After (`less`): "The back arc shrinks, but the front arc grows just as much. Still 120°."

**28 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with four rows, each with a small icon of where the vertex is: "At the center: the arc." / "On the circle: ½ the arc." / "Inside: ½ (arc + vertical angle's arc)." / "Outside: ½ (far arc − near arc)."
- Learn: "What to keep: every angle that reaches a circle is measured by its arcs. Where its vertex sits decides how."
- Teach: "Read the four rows."

**29 · `teaser`** · scene · TEASER
- Screen: a large gray circle and a small gray circle; two gray lines touch both and cross at a point E between them, with a gray "?" on each of E's two segments to the small circle.
- Learn: "Next: during an eclipse, the moon's shadow is bounded by lines that touch the sun and the moon. From one point, two tangents: equal?"
- Teach: "Next: Tangent Segments"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `sum-guess` (held) | options | `[data-opt="same"]` | `[data-opt="more"]` |
| `ext-guess` | options | `[data-opt="sum"]` | `[data-opt="diff"]` |
| `inside-drag` | explore | `h.drag([0.8,-0.5],[-1.2,0.6])`, `h.drag([-1.2,0.6],[1,1.2])`, `h.drag([1,1.2],[0.3,-1.6])` | none |
| `outside-guess` | options | `[data-opt="diff"]` | `[data-opt="sum"]` |
| `outside-drag` | explore | `h.drag([0,-4.2],[0.5,-3.6])`, `h.drag([0.5,-3.6],[-0.5,-4.5])`, `h.drag([-0.5,-4.5],[0.3,-4])` | none |
| `your-turn` | options | `[data-opt="r90"]` | `[data-opt="r180"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): any angle formed by two lines that cross a circle is measured by the arcs it cuts off: half their sum when the vertex is inside, half their difference when it's outside.
- Concepts and how they're covered:
  - Central and inscribed angles as two ends of one story: `escher`, `six-triangles`, `center-60`, `behind-60`, `on-circle`, `sum-guess`, `escher-back`.
  - Secant and secant angle: `secant-def`, `secant-angle`.
  - Inside Secant Angle Theorem: `inside-fig`, `inside-need`, `inside-idea`, `ext-guess`, `inside-halves`, `inside-tmt`, `inside-card`, `inside-drag`.
  - Outside Secant Angle Theorem: `outside-fig`, `outside-guess`, `outside-idea`, `outside-do`, `outside-tmt`, `outside-card`, `outside-drag`.
  - Using the inside theorem: `your-turn`, `your-turn-why`.
- Examples: the stand-in's 60° angle (60° + 60°, 120° + 0°, 89° + 31°); the 60° secant angle inside (arcs about 70° and 50°) and outside (about 149° and 29°); arcs FL and SA adding to 180° (a right angle).
- Where students go wrong:
  - Forgetting to halve (180° instead of 90°).
  - Adding the arcs when the vertex is outside.
  - Using the arc of the angle alone and ignoring the vertical angle's arc.
  - Pairing the wrong points: inside, A's line continues to D, not C.
  - Thinking a secant angle must have its vertex outside the circle.
- Background:
  - Escher's *Circle Limit IV* (1960) is one of four "Circle Limit" woodcuts, inspired by drawings of a model of non-Euclidean geometry that the geometer H. S. M. Coxeter showed him.
  - The rule covers every case: with the vertex at the center, the two arcs are equal and half their sum is either one; with the vertex on the circle, the back arc is 0°.
  - Tangents fit the outside rule too: if one or both sides of an outside angle are tangent, the angle is still half the far arc minus the near arc.
  - In the your turn, the arcs themselves (about 100° and 80° in the drawing) are never needed, only their sum.

### 3.6 `12-6-tangent-segments`: Tangent Segments

**From the source.** In a total eclipse of the sun the sky darkens, stars come out, flowers close and birds act as if it were night, for a few minutes (about seven at most). The moon passes between the earth and the sun, and its shadow is a cone; often the tip misses the earth, but where it touches, the eclipse is total, and that spot moves across the earth as it turns; a partial eclipse shows over a much larger region. The shadow's edges are lines tangent to the circles of the sun and the moon; two of them meet at E, giving tangent segments EA and EC to the sun's circle and EB and ED to the moon's. One might look longer than the other, but the two tangent segments from an external point are always equal (HL, with the radii to the points of contact). Two constructions follow: the tangent at a point of the circle (perpendicular to the radius there) and the tangents from an external point P (bisect OP, draw the circle on OP as diameter; its crossings with the circle are the points of contact, because an angle inscribed in a semicircle is right). A problem links the two meanings of "tangent": in right △YEN with the right angle at E and Y the center of a circle of radius 1, the tangent segment EN equals tan Y. The your turn is the problem with tangent segments AD = AE = 8 and a third tangent BC. Left out: the other problems.

**Arc.**
- Hook: the eclipse; from E, are the two tangent segments to the sun's circle equal wherever such a point is? (beats 2–5; held). Resolved in `eclipse-back` (28): yes, by the Tangent Segments Theorem, for the sun's circle and the moon's alike.
- Confession: none (D37).
- Your turn (`your-turn`, 25): AD and AE are tangent segments of length 8; BC is tangent at F with B on AD and C on AE; find the perimeter of △ABC (16). Tempting wrong answer: "It can't be found", since BC's position isn't given. Explained in `your-turn-why` (26) and `your-turn-sum` (27).
- Takeaway (29); teaser (30): gravity tunnels through the earth.

**Colors.**

| Quantity | Color |
| --- | --- |
| tangent lines and tangent segments (EA, EC, EB, ED; PA, PB; the constructed tangents; EN; AD, AE, BD, BF, CE, CF in the your turn) | teal |
| radii to the points of contact (OA, OB; OP in construction 9; YE = 1) | gold |
| the angle in focus in the two meanings (∡Y) | lavender |
| the sides of △ABC whose perimeter is asked (your turn) | lavender |
| PO, the shared hypotenuse; circles, points, right-angle and tick marks | white |
| the helper circle on OP, compass arcs, the sun, the moon, the earth, the shadow, the partial-eclipse band | gray |

In the your turn, lavender marks the triangle's perimeter; the two-meanings angle is gone by then (D31).

**World.**
- Eclipse (`eclipse`…`eclipse-guess`, `eclipse-back`), not to scale: sun S (−5.2, 0), radius 2, gray outline with short gray rays; moon M (0.8, 0), radius 0.55, gray outline (in `eclipse` it slides in from (0.8, 2.4) to its place); the earth's surface is the gray arc of the circle with center (10.076, 0) and radius 7, from 150° to 210°. The two outer shadow lines cross at E (3.076, 0) on that arc: A (−4.717, 1.941) and C (−4.717, −1.941) on the sun, B (0.933, 0.534) and D (0.933, −0.534) on the moon; EA = EC ≈ 8.03, EB = ED ≈ 2.21. The cone between the lines from the moon to E is filled gray 0.3; a lighter gray band marks the partial-eclipse region on the earth's arc from 168° to 192°. Box (−7.6, −3.6)–(5, 3.6); a gray "not to scale" note.
- One circle (`simplest`…`drag-p`): circle O (0, 0), r = 2; P starts at (4.4, 0); points of contact A (0.909, 1.781) and B (0.909, −1.781) (lesson-local `tangentPoints(O, r, P)` in `src/figures.js`); PA = PB ≈ 3.92. In `drag-p`, P rides `CH12.outDisk([0,0], 2, { margin: 0.6, box: [-2.6, -3, 5.2, 3] })`. Box (−2.8, −3.4)–(5.4, 3.4).
- Construction 9 (`c9-need`…`c9-do`): circle O (0, 0), r = 2; P at 40° (1.532, 1.286). The compass marks two points on line OP 0.8 from P on each side, then swings arcs of radius 1.2 from them that cross on both sides of OP; the teal tangent is the line through P at heading 130°, clipped to the box.
- Construction 10 (`c10-need`…`c10-drag`): circle O, r = 2; P (4.4, 0); compass arcs of radius 3 from O and from P cross at (2.2, ±2.04), and the line through them marks M (2.2, 0); the gray helper circle has center M and radius 2.2 and crosses circle O at A (0.909, 1.781) and B (0.909, −1.781). In `c10-drag`, P rides the same `outDisk` as `drag-p` and M, the helper circle, A and B follow.
- Two meanings (`two-meanings`…`tan-drag`), 1 unit = 2.4: Y (0, 0), circle radius 2.4 (1 unit); E (2.4, 0); the teal tangent at E is vertical; N starts at (2.4, 1.681), so ∡Y = 35° and EN = 0.700 units. In `tan-drag`, N rides `CH12.onSegment([2.4,0.2],[2.4,2.9], { snapT: 0.0037 })` (steps of 0.01 unit). Labels "1" on YE, "?" on EN. Box (−3, −3)–(3.8, 3.2).
- Your turn (`your-turn`…`your-turn-sum`), 1 unit = 0.401 (AD = 8 is 3.208 units): A (−3, 0); circle center (0.5, 0) (not marked), radius 1.4; D (−0.060, 1.283), E (−0.060, −1.283); F (−0.816, 0.479) at 160°; B (−0.611, 1.043), C (−1.266, −0.757). BF = BD ≈ 0.60 and CF = CE ≈ 1.32 in world units. Labels "8" on AD and AE. Box (−3.6, −2.2)–(2.4, 2.2).

**Habits.**
- (a) Need → idea → do. Tangent Segments Theorem: `tseg-need` (7, need: triangles to compare PA and PB) → `tseg-idea` (8, idea: draw the radii to the points of contact and PO) → `hl-guess`, `tseg-do` (9–10, do: HL). Construction 9: `c9-need` (13) → `c9-idea` (14: a line perpendicular to the radius at its end is a tangent) → `c9-do` (15: construct the perpendicular at P). Construction 10: `c10-need` (16: points A with ∡OAP = 90°) → `c10-guess` (17, idea: those points lie on the circle with diameter OP) → `c10-do` (18: bisect OP, draw the helper circle, join P to the crossings), with `c10-why` (19).
- (b) Tint list (lesson-wide): `['tangent segment', teal, 'text']`, `['tangent segments', teal, 'text']`, `['PA', teal, 'tex']`, `['PB', teal, 'tex']`, `['OA', gold, 'tex']`, `['OB', gold, 'tex']`, `['radius', gold, 'text']`, `['radii', gold, 'text']`. Two meanings: `['EN', teal, 'tex']`, `['YE', gold, 'tex']`, `['\\tan Y', lavender, 'tex']`. Your turn: `['AD', teal, 'tex']`, `['AE', teal, 'tex']`, `['perimeter', lavender, 'text']`. Eclipse beats: `['EA', teal, 'tex']`, `['EC', teal, 'tex']`. No caption names more than 3 tinted items.
- (c) TMT steps (`CH12.eqs`):
  - `tan-tmt`: `\tan Y = \frac{EN}{YE}` → `\tan Y = \frac{EN}{1}`; key `[['YE', null]]`, and 1 flies from the gold "1" label (`extra`). Then `= EN` writes at the end of the line.
  - `your-turn-why`: `p = AB + BC + CA` → `p = AB + BD + CE + CA`; BC splits into BD + CE (key `[['BC', 'BD + CE']]`), with the gray note `BF = BD,\ CF = CE`.
  - `your-turn-sum`: `p = AB + BD + CE + CA` → `p = AD + AE`; AB and BD slide together into AD, CE and CA into AE (key pairs), with the gray note "B is on AD, C is on AE". Then `= 8 + 8 = 16` writes, the 8s flying from the teal labels.
- (d) Live and morphing figures:
  - `eclipse` (motion): the moon slides between the sun and the earth; the cone's tip lands on the earth.
  - `drag-p` (live): the learner drags P outside the circle; the two tangent segments follow; the readout shows PA and PB (always equal).
  - `c10-drag` (live): the learner drags P; the midpoint M, the helper circle and the points of contact follow.
  - `tan-drag` (live): the learner slides N along the tangent; the readout shows EN and tan ∡Y (always equal).

**Beats.**

**2 · `eclipse`** · scene · HOOK
- Screen: the gray sun at the left, the earth's arc at the right; the gray moon slides down between them; as it lines up, the sky band behind the drawing darkens and a few white star dots appear.
- Learn: "In a total eclipse of the sun, the sky goes dark, stars come out, flowers close and birds act as if it's night, for a few minutes at most."
- Teach: "Watch the moon slide into line."

**3 · `shadow`** · scene
- Screen: two gray lines draw, each touching the sun and the moon, and cross at E on the earth's arc; the cone from the moon to E fills gray; the lighter partial band appears around E; the "not to scale" note.
- Learn: "The moon's shadow is a cone. Its edges touch both the sun and the moon. Where the tip reaches the earth, at E, the eclipse is total."
- Teach: "Follow the two shadow lines to E."

**4 · `tangent-segs`** · scene
- Screen: EA and EC turn teal to the sun's points of contact, then EB and ED to the moon's; `CH6.card` "Tangent segment".
- Learn: "EA and EC are *tangent segments* from E to the sun's circle: pieces of tangents ending at the points of contact. EB and ED go to the moon's."
- Teach: "Read the card."

**5 · `eclipse-guess`** · guess (held)
- Learn: "Here EA and EC look alike. But from any point outside a circle, are the two tangent segments always equal? We'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `always` "Equal, wherever the point is", `sym` "Equal only when lined up like this", `never` "Usually not equal". Held (D38).
- Check: right `always`; wrong `sym`.
- After (any): "Saved. Your guess waits in its box while we look at one circle."

**6 · `simplest`** · scene
- Screen: the eclipse fades; circle O (r = 2); a point P outside it; two teal tangent segments PA and PB draw from P to their points of contact.
- Learn: "Take one circle and a point P outside it, an *external point*. Two tangents from P touch the circle at A and at B."
- Teach: "Look at the two tangent segments."

**7 · `tseg-need`** · scene · (a) need
- Screen: PA and PB pulse with a gray "?" between them.
- Learn: "To show PA = PB, we want two congruent triangles. But nothing yet joins A and B to the center O."
- Teach: "Look at PA and PB."

**8 · `tseg-idea`** · scene · (a) idea
- Screen: the gold radii OA and OB draw, then the white PO; right-angle marks draw at A and at B.
- Learn: "Idea: draw radii OA and OB, and PO. By the Tangent Radius Theorem, each tangent meets its radius at a right angle."
- Teach: "Watch the radii and PO draw on."

**9 · `hl-guess`** · guess · (a) do
- Screen: △PAO and △PBO fill faintly; ticks on OA and OB; PO pulses.
- Learn: "△PAO and △PBO are right triangles with equal legs OA and OB and the same hypotenuse PO. Which theorem makes them congruent?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `hl` "HL", `sas` "S.A.S.", `aa` "A.A.".
- Check: right `hl`; wrong `sas`.
- After (right `hl`): "HL: a hypotenuse and a leg of one match a hypotenuse and a leg of the other."
- After (`sas`): "S.A.S. needs the angle between the two sides; the right angles here aren't between OA and PO. It's HL."
- After (`aa`): "A.A. gives the same shape, not the same size. Hypotenuse and leg: HL."

**10 · `tseg-do`** · reveal · (a) do
- Screen: the triangles flash together; one tick lands on PA and one on PB.
- Learn: "So the triangles are congruent, and their matching legs are equal: PA = PB."
- Teach: "Watch the ticks land on PA and PB."

**11 · `tseg-card`** · reveal
- Screen: `CH6.card` "Tangent Segments Theorem".
- Learn: "That's the Tangent Segments Theorem: from a point outside a circle, the two tangent segments are equal."
- Teach: "Read the card."

**12 · `drag-p`** · explore (live)
- Screen: the triangles fade; P is a handle; the tangent segments and points of contact follow it; `CH7.readout` rows PA and PB (2 decimals).
- Learn: "Drag P anywhere outside the circle. Watch PA and PB."
- Teach: "Drag the white dot at P to three spots."
- Do: `CH12.handle` id `P` with the projection in *World*.
- Done: three releases at least 1.5 apart. Counter "spots: n of 3". After: "PA and PB match everywhere, near or far, on any side."

**13 · `c9-need`** · scene · (a) need
- Screen: P moves onto the circle at 40°; a gray "?" line hovers through P.
- Learn: "How do we draw a tangent? Start with a point P on the circle. We need the one line through P that touches only there."
- Teach: "Look at the point P on the circle."

**14 · `c9-idea`** · scene · (a) idea
- Screen: the gold radius OP draws and extends past P in gray; a gray right-angle mark ghosts at P.
- Learn: "Idea: a line perpendicular to a radius at its outer end is a tangent, by the converse we proved. So draw OP and go perpendicular at P."
- Teach: "Watch radius OP extend past P."

**15 · `c9-do`** · reveal · (a) do
- Screen: a gray compass marks two points on line OP, one on each side of P, then swings two arcs from each that cross; the teal tangent draws through P and the crossings, with a right-angle mark at P.
- Learn: "With the compass, construct the perpendicular to OP at P, as in the constructions lesson. That line is the tangent at P."
- Teach: "Watch the compass build the tangent."

**16 · `c10-need`** · scene · (a) need
- Screen: the construction fades; P moves outside to (4.4, 0); gray "?" dots hover on the circle where the tangents might touch.
- Learn: "Harder: tangents from a point P outside. A tangent touches at a point A where ∡OAP = 90°. We need to find such points."
- Teach: "Look at P and the circle."

**17 · `c10-guess`** · guess · (a) idea
- Screen: OP draws white.
- Learn: "Which curve holds every point A where segment OP looks like a right angle, ∡OAP = 90°?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `semi` "The circle with diameter OP", `perp` "OP's perpendicular bisector", `line` "The line OP itself".
- Check: right `semi`; wrong `perp`.
- After (right `semi`): "Yes: by the Semicircle Corollary, every point of the circle on diameter OP makes a right angle with O and P."
- After (`perp`): "On the bisector the angle changes from point to point. The Semicircle Corollary says: the circle on diameter OP."
- After (`line`): "On line OP the angle is flat or zero. The Semicircle Corollary says: the circle on diameter OP."

**18 · `c10-do`** · reveal · (a) do
- Screen: the compass bisects OP and marks M; the gray helper circle on M through O and P draws on; it crosses circle O at A and B; the teal PA and PB draw.
- Learn: "So bisect OP to find its midpoint M, and draw the circle on M through O. Where it crosses circle O are A and B. Draw PA and PB."
- Teach: "Watch the helper circle find A and B."

**19 · `c10-why`** · reveal
- Screen: the gold radii OA and OB draw; right-angle marks at A and B flash with the halves of the helper circle they stand on.
- Learn: "∠OAP and ∠OBP are inscribed in semicircles of the helper circle, so they're right. So PA and PB are tangents, by the converse."
- Teach: "Look at the right angles at A and B."

**20 · `c10-drag`** · explore (live)
- Screen: P is a handle; M, the helper circle, A, B and the tangents follow.
- Learn: "Drag P. The helper circle on OP follows, and it always crosses circle O exactly where the tangents touch."
- Teach: "Drag the white dot at P to three spots."
- Do: `CH12.handle` id `P` with the projection in *World*.
- Done: three releases at least 1.5 apart. Counter "spots: n of 3". After: "Wherever P is, the construction finds both tangents."

**21 · `two-meanings`** · scene
- Screen: the construction fades; circle Y with radius YE labeled "1" (gold); the teal tangent at E; N on it; △YEN with a right-angle mark at E; ∡Y lavender.
- Learn: "Back to the word with two meanings. Circle Y has radius 1. EN is a tangent segment, so △YEN has its right angle at E."
- Teach: "Look at the right triangle YEN."

**22 · `tan-guess`** · guess
- Learn: "The tangent ratio of ∠Y is the opposite leg over the adjacent leg, EN ÷ YE. With YE = 1, what is tan Y?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `en` "The length EN", `yn` "The length YN", `one` "Always 1".
- Check: right `en`; wrong `yn`.
- After (right `en`): "Exactly EN: dividing by 1 changes nothing."
- After (`yn`): "YN is the hypotenuse; the tangent ratio uses the two legs. It's EN ÷ 1, which is EN."
- After (`one`): "Only YE is 1. The ratio is EN ÷ 1, which is EN."

**23 · `tan-tmt`** · reveal
- Screen: `CH12.eqs` writes `\tan Y = \frac{EN}{YE}`, then the TMT to `\tan Y = \frac{EN}{1}` (habit c), then `= EN` writes.
- Learn: "On a circle of radius 1, the tangent ratio of the angle at the center is the length of the tangent segment. That links the two meanings."
- Teach: "Watch 1 fly in from the radius."

**24 · `tan-drag`** · explore (live)
- Screen: N is a handle on the tangent; ∡Y and △YEN follow; `CH7.readout` rows EN and tan ∡Y (3 decimals), and ∡Y in whole degrees.
- Learn: "Slide N along the tangent. Watch EN and the tangent of ∡Y."
- Teach: "Drag the white dot at N to three spots."
- Do: `CH12.handle` id `N` with the projection in *World*.
- Done: three releases at different heights. Counter "spots: n of 3". After: "EN and tan ∡Y match at every angle."

**25 · `your-turn`** · guess · YOUR TURN
- Screen: point A with teal tangent segments AD and AE, each labeled "8"; a third tangent touches the circle at F and meets AD at B and AE at C; △ABC's sides lavender.
- Learn: "Your turn. AD and AE are tangent segments, each 8 long. BC touches the circle at F. What is the perimeter of △ABC?"
- Teach: "Tap 16, 24 or \"It can't be found\" below."
- Do: `W.options` `p16` "16", `p24` "24", `pcant` "It can't be found"; `markWrong: true`.
- Check: right `p16`; wrong `pcant`.
- After (right `p16`): "Yes, 16, wherever BC touches. Here's why."
- After (`pcant`): "It seems we need B and C, but we don't. Tangent segments trade lengths. Here's how."
- After (`p24`): "24 counts the 8s three times. Tangent segments trade lengths so the 8s are used just twice. Here's how."

**26 · `your-turn-why`** · reveal
- Screen: BF and BD flash with one tick each, CF and CE with two ticks each; `CH12.eqs` writes `p = AB + BC + CA`, then the TMT to `p = AB + BD + CE + CA` (habit c).
- Learn: "From B, the tangent segments BF and BD are equal; from C, CF and CE are. So the side BC = BF + FC can be swapped for BD + CE."
- Teach: "Watch BC split into BD and CE."

**27 · `your-turn-sum`** · reveal
- Screen: AB and BD slide together along AD; CE and CA along AE; the TMT to `p = AD + AE`, then `= 8 + 8 = 16`.
- Learn: "AB and BD make up AD, and CE and CA make up AE. So the perimeter is 8 + 8 = 16, wherever BC touches."
- Teach: "Watch the pieces join into AD and AE."

**28 · `eclipse-back`** · reveal · HOOK RESOLVED
- Screen: the eclipse returns; `CH7.readout` rows EA, EC, EB, ED (2 decimals) with EA = EC and EB = ED; ticks land on each pair. The held options are rebuilt and judged: the blue frame lands on "Equal, wherever the point is".
- Learn: "From E, EA = EC and EB = ED. By the Tangent Segments Theorem it holds for any point outside any circle, not just one lined up like this."
- Teach: "Compare your guess with the readout."
- After (right `always`): "Right: equal for every external point."
- After (`sym`): "Lining up doesn't matter: you dragged P all around and PA = PB every time."
- After (`never`): "They're always equal: you dragged P all around and PA = PB every time."

**29 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "From an outside point, the two tangent segments are equal." / "Tangent at P: the perpendicular to OP at P." / "Tangents from P: the circle on diameter OP finds the points of contact."
- Learn: "What to keep: two tangents from one point are equal, and right angles at the points of contact let us construct them."
- Teach: "Read the three rows."

**30 · `teaser`** · scene · TEASER
- Screen: a gray circle for the earth with two small dots on its rim, "Los Angeles" and "New York"; a straight gray tunnel draws between them through the earth; a second tunnel crosses it at a gray point P.
- Learn: "Next: straight tunnels through the earth. When two of them cross, a surprising rule links the four distances from the crossing."
- Teach: "Next: Chord and Secant Segments"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `eclipse-guess` (held) | options | `[data-opt="always"]` | `[data-opt="sym"]` |
| `hl-guess` | options | `[data-opt="hl"]` | `[data-opt="sas"]` |
| `drag-p` | explore | `h.drag([4.4,0],[3.2,2.4])`, `h.drag([3.2,2.4],[-1.8,2.6])`, `h.drag([-1.8,2.6],[2.8,-2.6])` | none |
| `c10-guess` | options | `[data-opt="semi"]` | `[data-opt="perp"]` |
| `c10-drag` | explore | `h.drag([4.4,0],[3.6,2.2])`, `h.drag([3.6,2.2],[-3,1.2])`, `h.drag([-3,1.2],[1,-3])` | none |
| `tan-guess` | options | `[data-opt="en"]` | `[data-opt="yn"]` |
| `tan-drag` | explore | `h.drag([2.4,1.681],[2.4,0.6])`, `h.drag([2.4,0.6],[2.4,2.4])`, `h.drag([2.4,2.4],[2.4,1.2])` | none |
| `your-turn` | options | `[data-opt="p16"]` | `[data-opt="pcant"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): the two tangent segments from an outside point are equal, and the right angle at each point of contact is what lets us prove it and construct tangents.
- Concepts and how they're covered:
  - Tangent segment, external point: `tangent-segs`, `simplest`.
  - Tangent Segments Theorem (HL): `tseg-need`, `tseg-idea`, `hl-guess`, `tseg-do`, `tseg-card`, `drag-p`, `eclipse-back`.
  - Construction of the tangent at a point: `c9-need`, `c9-idea`, `c9-do`.
  - Construction of the tangents from an external point: `c10-need`, `c10-guess`, `c10-do`, `c10-why`, `c10-drag`.
  - The two meanings of tangent: `two-meanings`, `tan-guess`, `tan-tmt`, `tan-drag`.
  - Using equal tangent segments: `your-turn`, `your-turn-why`, `your-turn-sum`.
- Examples: the eclipse (EA = EC, EB = ED); circle O with P outside; the construction from P (4.4, 0); circle Y of radius 1 (tan 35° ≈ 0.700); the triangle cut off by a third tangent (perimeter 16).
- Where students go wrong:
  - Thinking the perimeter needs B and C ("can't be found").
  - Using S.A.S. where the angle isn't between the two sides.
  - In construction 10, drawing the perpendicular bisector of OP and stopping there instead of drawing the circle on OP.
  - Confusing the tangent segment with the segment to the center.
  - Mixing up which legs the tangent ratio uses.
- Background:
  - Totality never lasts more than about seven and a half minutes. When the moon is farther from the earth, the cone's tip falls short and an annular eclipse, a ring of sun around the moon, is seen instead.
  - The word "tangent" for the ratio was introduced in 1583 by Thomas Fincke, after this tangent segment on a circle of radius 1.
  - The figure PAOB (two tangent segments and two radii) has two pairs of equal sides next to each other, a kite, and PO bisects the angle at P.
  - The your turn's answer is the same for every position of F on the near arc: the perimeter is always AD + AE.

### 3.7 `12-7-chord-and-secant-segments`: Chord and Secant Segments

**From the source.** If big cities were joined by straight tunnels, trains pulled only by gravity could run through them: a tunnel from Los Angeles to New York would be 2,412 miles long and 188 miles deep at its midpoint; a train would speed up for the first half and coast up the second, in 42.2 minutes, and every straight tunnel between two points of the earth takes the same 42.2 minutes, so trains leaving Los Angeles together for New York and for London would arrive together. That takes physics; easier to prove is that when two tunnels AB and CD cross at P, PA · PB = PC · PD wherever P is: the Intersecting Chords Theorem (draw CB and AD; inscribed angles on the same arc make △PAD ∼ △PCB; multiply means and extremes). The same holds when the chords' lines meet outside the circle: with secant segments PA and PC, PA · PB = PC · PD, the Secant Segments Theorem (the same two chords, a shared angle at P). A worked example solves (3 + x) · 3 = (4 + 8) · 4 to get x = 13. The your turn is the problem with secant segments from O: OC = 9, CL = 24, ON = 11, find NA. Left out: the problem from a Korean geometry book, the other problems, and the chord LF with FS and SL that the your turn's figure also carries (D35).

**Arc.**
- Hook: the gravity tunnels; when two tunnels cross at P, which rule links the four distances? (beats 2–7; held). Resolved in `tunnel-back` (29): PA · PB = PC · PD, the Intersecting Chords Theorem.
- Confession: none (D37).
- Your turn (`your-turn`, 26): secant segments OL and OA from O; OC = 9, CL = 24, ON = 11; find NA (16). Tempting wrong answer: about 19.6, from multiplying the outside part by the inside part (9 · 24 = 11 · NA). Explained in `your-turn-why` (27) and `your-turn-solve` (28).
- Takeaway (30); teaser (31): Stonehenge, the next chapter.

**Colors.**

| Quantity | Color |
| --- | --- |
| PA (the first chord's first piece; the first secant segment, whole; OL in the your turn) | teal |
| PB (the first chord's second piece; the first secant's outside part; OC) | pink |
| PC (the second chord's first piece; the second secant segment, whole; OA) | lavender |
| PD (the second chord's second piece; the second secant's outside part; ON) | violet |
| the inside parts of secant segments (AB, CD; CL, NA), chords CB and AD in the proofs, the earth, circles, points | white |
| equal inscribed angles in the proofs (∠A and ∠C: one white arc; ∠D and ∠B: two white arcs) | white |
| the tunnels' rock hatching, the trains' trails, the depth callout, "not to scale" | gray |

A secant segment's whole length is shown by a colored bracket beside its line, because its outside part sits on the same line in another color (D36).

**World.**
- Earth (`tunnels`…`london`, `tunnel-back`), 1 unit = 1,000 miles: the earth's cross-section is the white circle with center (0, 0) and radius 3.962; LA (−1.206, 3.774) and NY (1.206, 3.774), so the tunnel is 2.412 long and its midpoint (0, 3.774) is 0.188 below the surface point (0, 3.962); a gray callout magnifies the dip 4× in an inset at the top right (on a narrow stage, above the figure). London is drawn at 40° (3.035, 2.547), in the same slice for the picture's sake (a gray note "tunnels drawn in one slice"). Each train is a white dot that moves with x(t) = −cos(πt/T) along its tunnel (T = the trip, played in 4 s), so both arrive together. Box (−4.6, −4.4)–(4.6, 4.6).
- Crossing (`crossing`…`ic-card`, and the two tunnels of `tunnel-back`, scaled by 1.32 onto the earth): circle O (0, 0), r = 3; `CH12.secants` with line 1 at heading 15° (hits `['A', 'B']`: A ahead, B behind) and line 2 at heading 115° (`['C', 'D']`). P starts at (0.4, 0.3): A (2.844, 0.955), B (−2.940, −0.595), C (−0.807, 2.889), D (1.694, −2.476); PA ≈ 2.53, PB ≈ 3.46, PC ≈ 2.86, PD ≈ 3.06; both products 8.75. In `drag-cross`, P rides `CH12.inDisk([0,0], 3, { margin: 0.5 })`. Box (−4.2, −3.8)–(4.2, 3.8).
- Outside (`outside-q`…`ss-card`): the same circle; line 1 at heading 160° (`['A', 'B']`: A far, B near), line 2 at heading 200° (`['C', 'D']`: C far, D near). P starts at (4.6, 0.2): A (−1.680, 2.486), B (2.885, 0.824), C (−2.027, −2.212), D (2.974, −0.392); PA ≈ 6.68, PB ≈ 1.83, PC ≈ 7.05, PD ≈ 1.73; both products 12.20. In `drag-out`, P rides `CH12.outDisk([0,0], 3, { margin: 0.3, box: [3.4, -0.8, 5.2, 0.8] })`; every point of that box keeps both lines secants. Box (−3.6, −3.8)–(5.8, 3.8).
- Worked example (`example`…`example-solve`), 1 unit = 0.4: the circle has center (0, 0) and radius 2.631; P (−3.821, 0); B (−2.628, 0.126), A (2.544, 0.670) (PB = 3, BA = 13); D (−2.481, −0.875), C (0.199, −2.624) (PD = 4, DC = 8). Labels "3", "x", "4", "8". Box (−4.4, −3.2)–(3.2, 3.2).
- Your turn (`your-turn`…`your-turn-solve`), 1 unit = 0.2: the circle has center (0, 0) (not marked) and radius 2.433; the outside point O (−4.219, 0); C (−2.427, 0.171) and L (2.351, 0.626) on line 1 (OC = 9, CL = 24); N (−2.237, −0.956) and A (0.645, −2.346) on line 2 (ON = 11, NA = 16). Labels "9", "24", "11", "?". Box (−4.8, −3.0)–(3.0, 3.0).

**Habits.**
- (a) Need → idea → do. Intersecting Chords Theorem: `need` (9, need: products come from a proportion, so similar triangles with these sides) → `idea` (10, idea: draw chords CB and AD) → `angle-guess`, `similar`, `proportion`, `products` (11–14, do). Secant Segments Theorem: `outside-guess` (18, need) → `out-idea` (20, idea: the same two chords; the triangles share ∠P) → `out-do` (21, do).
- (b) Tint list (lesson-wide from `crossing` on): `['PA', teal, 'tex']`, `['PB', pink, 'tex']`, `['PC', lavender, 'tex']`, `['PD', violet, 'tex']`. Your turn: `['OL', teal, 'tex']`, `['OC', pink, 'tex']`, `['OA', lavender, 'tex']`, `['ON', violet, 'tex']`. Captions never write the full four-term rule (it would tint 4 symbols); they say it in words ("the two pieces of one chord") and the four-colored equation sits in `CH12.eqs`. No caption names more than 3 tinted items.
- (c) TMT steps (`CH12.eqs`):
  - `similar`: `\triangle PAD \sim \triangle PCB` writes (Write), with the gray note "A.A.".
  - `proportion`: `\frac{PA}{PC} = \frac{PD}{PB}` writes, each letter pair pulsing with its matching sides.
  - `products`: `\frac{PA}{PC} = \frac{PD}{PB}` → `PA \cdot PB = PC \cdot PD`; PB slides up and across beside PA, PC across beside PD (key pairs), the fraction bars fade; gray note "means × means = extremes × extremes".
  - `out-do`: the same TMT for the outside figure.
  - `example-tmt`: `PA \cdot PB = PC \cdot PD` → `(3 + x) \cdot 3 = (4 + 8) \cdot 4`; each name morphs into its numbers, which fly from the labels "3", "x", "4", "8" (`extra`).
  - `example-solve`: `(3 + x) \cdot 3 = (4 + 8) \cdot 4` → `9 + 3x = 48`; then `3x = 39` and `x = 13` write as new lines (Write).
  - `your-turn-why`: `OC \cdot OL = ON \cdot OA` → `9 \cdot 33 = 11 \cdot (11 + NA)`; 9, 11 fly from the labels, 33 from the gray note `OL = 9 + 24 = 33` (`extra`).
  - `your-turn-solve`: `9 \cdot 33 = 11 \cdot (11 + NA)` → `297 = 121 + 11\,NA`; then `11\,NA = 176` and `NA = 16` write.
- (d) Live and morphing figures:
  - `ride` and `london` (motion): the trains fall through their tunnels.
  - `drag-cross` (live): the learner drags the crossing point P inside the circle with the tunnels' directions fixed; the readout shows PA + PB, PC + PD, PA · PB and PC · PD.
  - `drag-out` (live): the learner drags P outside the circle; the readout shows PA · PB, PC · PD and the tempting AB · PB and CD · PD.

**Beats.**

**2 · `tunnels`** · scene · HOOK
- Screen: the earth's circle draws; LA and NY appear as dots near the top; a straight gray tunnel draws between them through the rock.
- Learn: "Imagine big cities joined by straight tunnels through the earth. Trains could run through them pulled by gravity alone."
- Teach: "Watch the tunnel draw on."

**3 · `la-ny`** · scene
- Screen: the label "2,412 mi" along the tunnel; the gray inset magnifies the dip with "188 mi" from the surface to the tunnel's middle.
- Learn: "A tunnel from Los Angeles to New York would be 2,412 miles long, dipping 188 miles below the surface at its middle."
- Teach: "Read the two numbers."

**4 · `ride`** · scene (motion)
- Screen: a train dot leaves LA, speeds up to the middle, slows and reaches NY; a gray clock counts to "42.2 min".
- Learn: "A train would speed up falling to the middle, then coast up to the far end. The whole trip takes 42.2 minutes."
- Teach: "Watch the train ride through."

**5 · `london`** · scene (motion)
- Screen: a second, longer tunnel from LA to London draws; two trains leave LA together and arrive at NY and London at the same moment; the clock shows "42.2 min" for both.
- Learn: "Strangely, every straight tunnel takes 42.2 minutes. Trains leaving Los Angeles together for New York and London arrive together."
- Teach: "Watch both trains arrive."

**6 · `crossing`** · scene
- Screen: the trains fade; two tunnels AB and CD cross at P; the four pieces from P turn teal (PA), pink (PB), lavender (PC) and violet (PD).
- Learn: "That needs physics. But here's a fact we can prove: when two tunnels cross at P, one rule links the four distances from P."
- Teach: "Look at the four colored pieces."

**7 · `tunnel-guess`** · guess (held)
- Learn: "Guess now: which rule holds for every crossing of two tunnels? We'll check at the end."
- Teach: "Tap one of the three rules below."
- Do: `W.options` `prod` "PA · PB = PC · PD", `sum` "PA + PB = PC + PD", `same` "PA = PC and PB = PD" (KaTeX, the letters colored). Held (D38).
- Check: right `prod`; wrong `sum`.
- After (any): "Saved. Your guess waits in its box. Now test the rules."

**8 · `drag-cross`** · explore (live)
- Screen: the earth becomes circle O with the two chords; P is a handle; `CH7.readout` rows "PA + PB", "PC + PD", "PA · PB", "PC · PD" (2 decimals).
- Learn: "These tunnels are chords of a circle. Drag the crossing point P and watch the sums and the products."
- Teach: "Drag the white dot at P to three spots."
- Do: `CH12.handle` id `P` with the projection in *World*.
- Done: three releases at least 0.8 apart. Counter "spots: n of 3". After: "The sums drift apart, but the two products match every time, even as they change."

**9 · `need`** · scene · (a) need
- Screen: the readout fades; the four pieces pulse.
- Learn: "Why would products match? Products come from proportions, by the Means-Extremes Property. We need similar triangles with these sides."
- Teach: "Look at the four pieces."

**10 · `idea`** · scene · (a) idea
- Screen: chords CB and AD draw in white; △PAD and △PCB fill faintly.
- Learn: "Idea: draw chords CB and AD. That makes two triangles, △PAD and △PCB, each with two of our pieces as sides."
- Teach: "Watch the two chords draw on."

**11 · `angle-guess`** · guess · (a) do
- Screen: ∠BAD and ∠BCD get white "?" marks; arc BD thickens gray.
- Learn: "∠A in △PAD and ∠C in △PCB both have their vertex on the circle and stand on arc BD. How do they compare?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `eq` "They're equal", `supp` "They add to 180°", `none` "We can't tell".
- Check: right `eq`; wrong `supp`.
- After (right `eq`): "Equal: inscribed angles on the same arc, by the Same Arc Corollary."
- After (`supp`): "Both intercept arc BD, so each is half of it: they're equal, by the Same Arc Corollary."
- After (`none`): "We can: both intercept arc BD, so each is half of it. Equal, by the Same Arc Corollary."

**12 · `similar`** · reveal · (a) do
- Screen: one white arc each at ∠A and ∠C; arc AC thickens gray and two white arcs mark ∠D and ∠B; `CH12.eqs` writes `\triangle PAD \sim \triangle PCB` with "A.A.".
- Learn: "Likewise ∠D and ∠B both stand on arc AC. Two pairs of equal angles: by the A.A. Similarity Theorem, △PAD ∼ △PCB."
- Teach: "Read the similarity."

**13 · `proportion`** · reveal · (a) do
- Screen: `CH12.eqs` writes `\frac{PA}{PC} = \frac{PD}{PB}`; PA with PC, then PD with PB pulse in the figure.
- Learn: "Matching sides are proportional: PA matches PC, and PD matches PB."
- Teach: "Watch the matching sides pulse."

**14 · `products`** · reveal · (a) do
- Screen: the TMT to `PA \cdot PB = PC \cdot PD` (habit c).
- Learn: "Multiply means and extremes, and the proportion becomes a statement about products. That's the rule you saw."
- Teach: "Watch the fractions become products."

**15 · `ic-card`** · reveal
- Screen: `CH6.card` "The Intersecting Chords Theorem".
- Learn: "That's the Intersecting Chords Theorem: the two pieces of one chord have the same product as the two pieces of the other."
- Teach: "Read the card."

**16 · `outside-q`** · scene
- Screen: the chords slide until their lines meet outside the circle at P; PB and PD (pink, violet) are the parts outside; teal and lavender brackets mark the whole segments PA and PC.
- Learn: "Now extend two chords until their lines meet outside the circle at P. PA and PC start outside and end on the far side."
- Teach: "Look at the two segments from P."

**17 · `secant-seg`** · reveal
- Screen: `CH6.card` "Secant segment"; PB and PD get the gray label "outside part".
- Learn: "PA and PC are *secant segments*: each meets the circle twice and ends on it. PB and PD are their outside parts."
- Teach: "Read the card."

**18 · `outside-guess`** · guess · (a) need
- Learn: "Is there a product rule out here too? Which pair of products do you think match?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `whole` "Whole segment × outside part", `inner` "Inside part × outside part", `none` "No rule outside".
- Check: right `whole`; wrong `inner`.
- After (right `whole`): "Whole times outside part. Drag P to see it."
- After (`inner`): "Close, but the rule uses the whole segment, not just the inside part. Drag P to compare."
- After (`none`): "There is one: whole segment times outside part. Drag P to see it."

**19 · `drag-out`** · explore (live)
- Screen: P is a handle; `CH7.readout` rows "PA · PB", "PC · PD", "AB · PB", "CD · PD" (2 decimals).
- Learn: "Drag P around outside the circle. Compare whole × outside with inside × outside."
- Teach: "Drag the white dot at P to three spots."
- Do: `CH12.handle` id `P` with the projection in *World*.
- Done: three releases at least 0.6 apart. Counter "spots: n of 3". After: "Whole × outside matches every time; inside × outside doesn't."

**20 · `out-idea`** · scene · (a) idea
- Screen: chords CB and AD draw in white; △PAD and △PCB fill faintly; ∠A and ∠C get one white arc each (both stand on arc BD); ∠P pulses as shared.
- Learn: "Same idea: draw CB and AD. ∠A and ∠C stand on arc BD, so they're equal, and both triangles share the angle at P."
- Teach: "Look at the two triangles."

**21 · `out-do`** · reveal · (a) do
- Screen: `CH12.eqs` writes `\triangle PAD \sim \triangle PCB` ("A.A.") and `\frac{PA}{PC} = \frac{PD}{PB}`, then the TMT to `PA \cdot PB = PC \cdot PD`.
- Learn: "By A.A. the triangles are similar, so PA/PC = PD/PB, and multiplying means and extremes gives the same product rule."
- Teach: "Watch the fractions become products."

**22 · `ss-card`** · reveal
- Screen: `CH6.card` "The Secant Segments Theorem".
- Learn: "That's the Secant Segments Theorem: from one outside point, each whole secant segment times its outside part gives the same product."
- Teach: "Read the card."

**23 · `example`** · scene
- Screen: a new circle with two secant segments from P; labels "3" (outside) and "x" (inside) on one, "4" and "8" on the other.
- Learn: "An example: one secant segment's outside part is 3 and its inside part x. The other's are 4 and 8. Find x."
- Teach: "Read the four labels."

**24 · `example-tmt`** · reveal
- Screen: `CH12.eqs` writes `PA \cdot PB = PC \cdot PD`, then the TMT to `(3 + x) \cdot 3 = (4 + 8) \cdot 4` (habit c).
- Learn: "Each whole segment is its outside part plus its inside part: 3 + x and 4 + 8. Multiply each by its outside part."
- Teach: "Watch the numbers fly in."

**25 · `example-solve`** · reveal
- Screen: the TMT to `9 + 3x = 48`, then `3x = 39` and `x = 13` write.
- Learn: "Multiply out: 9 + 3x = 48. Take 9 from both sides and divide by 3: x = 13."
- Teach: "Watch the equation solve."

**26 · `your-turn`** · guess · YOUR TURN
- Screen: the your-turn circle; secant segments OL and OA from O; labels "9" on OC, "24" on CL, "11" on ON, "?" on NA.
- Learn: "Your turn. OL and OA are secant segments from O. OC = 9, CL = 24 and ON = 11. How long is NA?"
- Teach: "Tap 16, about 19.6, or 27 below."
- Do: `W.options` `n16` "16", `n196` "about 19.6", `n27` "27"; `markWrong: true`.
- Check: right `n16`; wrong `n196`.
- After (right `n16`): "Yes, 16."
- After (`n196`): "That multiplies the outside part 9 by the inside part 24. The rule uses the whole segment, 33. Here's the fix."
- After (`n27`): "27 is the whole segment OA, not NA. Take away the outside part 11. Here's how."

**27 · `your-turn-why`** · reveal
- Screen: the teal bracket marks OL with the gray note `OL = 9 + 24 = 33`; `CH12.eqs` writes `OC \cdot OL = ON \cdot OA`, then the TMT to `9 \cdot 33 = 11 \cdot (11 + NA)` (habit c).
- Learn: "The Secant Segments Theorem uses each whole segment: OL = 9 + 24 = 33, and OA = 11 + NA."
- Teach: "Watch the numbers fly in."

**28 · `your-turn-solve`** · reveal
- Screen: the TMT to `297 = 121 + 11\,NA`, then `11\,NA = 176` and `NA = 16` write; "16" lands on NA.
- Learn: "So 297 = 121 + 11 · NA. Take 121 from both sides: 11 · NA = 176, and NA = 16."
- Teach: "Watch NA come out to 16."

**29 · `tunnel-back`** · reveal · HOOK RESOLVED
- Screen: the earth returns with two crossing tunnels; `CH7.readout` rows "PA · PB" and "PC · PD" (equal). The held options are rebuilt and judged: the blue frame lands on "PA · PB = PC · PD".
- Learn: "However two straight tunnels cross, the two pieces of one multiply to the same number as the two pieces of the other."
- Teach: "Compare your guess with the readout."
- After (right `prod`): "Right: the Intersecting Chords Theorem."
- After (`sum`): "The sums drifted apart when you dragged P. The products matched: the Intersecting Chords Theorem."
- After (`same`): "The pieces themselves differ. Their products match: the Intersecting Chords Theorem."

**30 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with two rows and a small icon each: "Chords crossing inside: piece × piece = piece × piece." / "Secant segments from outside: whole × outside part = whole × outside part."
- Learn: "What to keep: inscribed angles make similar triangles, and similar triangles turn the pieces of crossing lines into equal products."
- Teach: "Read the two rows."

**31 · `teaser`** · scene · TEASER
- Screen: a gray ring of standing stones seen from above; three of them light up; gray perpendicular bisectors of two segments between them meet at a point, with a "?".
- Learn: "Next chapter: Stonehenge, a ring of great stones. From just three of them, can we find the center of the circle?"
- Teach: "Next chapter: Concyclic Points"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `tunnel-guess` (held) | options | `[data-opt="prod"]` | `[data-opt="sum"]` |
| `drag-cross` | explore | `h.drag([0.4,0.3],[-1,1])`, `h.drag([-1,1],[1.2,-0.8])`, `h.drag([1.2,-0.8],[-0.6,-1.4])` | none |
| `angle-guess` | options | `[data-opt="eq"]` | `[data-opt="supp"]` |
| `outside-guess` | options | `[data-opt="whole"]` | `[data-opt="inner"]` |
| `drag-out` | explore | `h.drag([4.6,0.2],[3.6,-0.5])`, `h.drag([3.6,-0.5],[5,0.6])`, `h.drag([5,0.6],[4,0.7])` | none |
| `your-turn` | options | `[data-opt="n16"]` | `[data-opt="n196"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): when two lines through a point P both cross a circle, the distances from P to the two crossings on one line multiply to the same number as on the other line, whether P is inside or outside.
- Concepts and how they're covered:
  - The tunnels as chords: `tunnels`, `la-ny`, `ride`, `london`, `crossing`, `tunnel-guess`, `tunnel-back`.
  - Intersecting Chords Theorem (inscribed angles, A.A., Means-Extremes Property): `drag-cross`, `need`, `idea`, `angle-guess`, `similar`, `proportion`, `products`, `ic-card`.
  - Secant segment and its outside part: `outside-q`, `secant-seg`.
  - Secant Segments Theorem: `outside-guess`, `drag-out`, `out-idea`, `out-do`, `ss-card`.
  - Solving with the theorems: `example`, `example-tmt`, `example-solve`, `your-turn`, `your-turn-why`, `your-turn-solve`.
- Examples: the Los Angeles–New York tunnel (2,412 mi, 188 mi deep, 42.2 min); crossing chords with products 8.75; secant segments with products 12.20; the worked example (x = 13); the your turn (NA = 16).
- Where students go wrong:
  - Multiplying the outside part by the inside part (about 19.6).
  - Giving the whole segment instead of the piece asked for (27).
  - Adding instead of multiplying.
  - Pairing pieces from different chords.
  - Writing the proportion with sides that don't match in the similarity.
- Background:
  - The 42.2-minute trip assumes an earth of even density and no friction; the train moves like a pendulum swinging once, and the time doesn't depend on the tunnel's length.
  - The product PA · PB is the same for every line through P; it's called the power of the point P. For P inside it equals r² − OP², for P outside OP² − r².
  - A tangent is the limit of a secant whose two crossing points merge: from an outside point, the square of a tangent segment equals whole × outside part of any secant segment.
  - In the your turn, the whole segments are 33 and 27, and 9 · 33 = 11 · 27 = 297.

---

## 4. Shared widgets needed

Only what two or more Chapter 12 lessons use and the shared code lacks. Everything lives in one new file, `lessons/shared/src/ch12.js`, which defines one global, `window.CH12`.

**Reused, not rebuilt.** Statement cards are `CH6.card`, takeaway lists `CH6.keep`, compass constructions `CH6.compass` (12.1's perpendicular bisector, 12.6's two constructions), and the foot of a perpendicular `CH6.foot` (Chapter 6's file, loaded by each Chapter 12 lesson). Live values on the HUD are `CH7.readout` (rows `{ id, label, value, unit, dp, color }`, sum rows with `total`, `flash`, `set`, `inset`), which is loaded on every page. Segments, tick marks and side labels come from `CH5.seg` and `CH5.ticks`; angle and right-angle marks from `AN.arc` (function points, `right: 'auto'`, `label: 'measure'`). Guesses use `W.options`, rewrites `E.TransformMatchingTex`, points and angles `G`. One-lesson pieces stay in each lesson's `src/figures.js`: the ants and the ripples (12.1); the whirled weight, the three candidate paths and the turning line through A (12.2, with `CH12.hits`); the rainbow bands and horizon (12.3); the theater and the three case thumbnails (12.4); the Escher stand-in (12.5); the sun, moon, earth and shadow, `tangentPoints(O, r, P)` and the perimeter triangle (12.6); the earth, the tunnels, the trains, the depth inset and the whole-segment brackets (12.7).

**Why each piece is new.**
- `W.dragPoint` has box bounds only, and `CH6.slider` runs only along a segment, with no value text and no record of releases. All seven lessons drag a point: around a circle (12.1, 12.2, 12.3, 12.4), along a segment (12.3's rainbow center, 12.6's N), inside a circle (12.5, 12.7) or outside one (12.5, 12.6, 12.7). The Chapter 10 and 11 handles exist only in their own unmerged checkouts. So: `CH12.handle` with the projections `onCircle`, `onSegment`, `inDisk` and `outDisk`.
- `E.Arc` is a static path, and `CH4.circleX` and `CH6.compass` draw construction circles only. Nothing draws a circle whose named points move along it, keeps segments between those points live, or highlights an arc between two moving points with its degree measure as a live label (12.1–12.7): `CH12.circle`, with the pure helpers `arcDeg` and `minorArc`.
- `CH6.circleLine` finds where a segment's line meets a circle, but nothing follows two lines through a moving point at set headings, names their crossings with a circle by which side of the point they fall on, and keeps the four pieces from the point live (12.5 and 12.7): `CH12.secants`, with the pure helper `hits`.
- `W.proof` is a statement-and-reason table; no HUD column rewrites one line in place with a TMT and keeps small gray notes as sources for `extra` (all seven lessons): `CH12.eqs`.

### 4.1 File, loading and contract

- `lessons/shared/src/ch12.js` is an IIFE like `ch5.js` and `ch6.js`: `(function (root) { const CH12 = {}; … root.CH12 = CH12; if (typeof module !== 'undefined' && module.exports) module.exports = CH12; })(this)`. Its header comment carries the FINAL API below. In Node only the pure helpers (4.2) are used; the figure builders are defined but never called there.
- Loading: each Chapter 12 lesson lists `"../shared/src/ch6.js", "../shared/src/ch12.js"` as the first two entries of both `scripts` and `guide.scripts` in its `lesson.config.json`, the way Chapter 6 lessons load `ch6.js`. `build.mjs` and its test are not changed.
- Dependencies (browser only, read when a builder is called): `E` (engine.js), `W` (widgets.js), `AN` (angles.js), `CH5` (ch5.js), `CH6` (ch6.js, loaded just before), `G` (geom.js). The pure helpers depend on nothing.
- Contract (the same as CH5's and CH6's):
  - World units, y up; angles in degrees, counterclockwise from +x. A point argument is `[x, y]` or a function returning one; mobs built from function points re-read them every frame.
  - Every method that animates returns an engine Anim whose `finish()` sets the exact final state, so instant mode and rebuilds land on the same picture. A `hide()` made before its mobs are on stage still removes them when it runs.
  - Default colors are white `#FFFFFF` and gray `#888888`; the lesson passes every quantity color. CH12 never picks yellow `#FFFF00`, blue `#58C4DD`, green `#83C167` or red `#FC6255` itself.
  - Every object has `mobs` (an array), `region(pad = 0.5)` → `[x0, y0, x1, y1]` in world units, and `destroy()`. `CH12.eqs` also has `inset()` → `{ right }` or `{ top }` in px, for `ctx.frame(region, { insets })`.
  - Sizes in px are CSS px × `scene.uiScale`. KaTeX labels go through `E.Label`. Easing is the engine's quintic default; draw-ons use `E.Create`, staggered with `E.LaggedStart`.

### 4.2 Pure helpers (Node and browser)

- `CH12.norm(deg)` → the same direction in [0, 360).
- `CH12.arcDeg(c, p, q)` → the degrees swept counterclockwise about c from the direction of p to the direction of q, in [0, 360). Equal directions give 0.
- `CH12.minorArc(c, p, q)` → `Math.min(arcDeg(c, p, q), arcDeg(c, q, p))`, in [0, 180].
- `CH12.hits(c, r, P, heading, { eps = 1e-9 })` → the points where the line through P at `heading` meets circle (c, r), as `[{ p: [x, y], t }]` sorted by t, the signed distance from P along the heading: `[]` when the line misses; one entry when it touches (the discriminant is at most `eps · r²`); otherwise two. A point of P exactly on the circle comes back with t = 0.
- Projections for `CH12.handle` (each returns a function `proj(p) → point`, with extra readers; `c`, `a` and `b` may be function points, re-read on every call):
  - `CH12.onCircle(c, r, { from = 0, to = 360, snapDeg })` → the point of the circle in the direction of p. Its angle is taken in [from, to] (`to` may exceed 360, up to `from + 360`, so a range can wrap past 0°); outside the range it goes to the nearer end, measured around the circle; it is rounded to a multiple of `snapDeg` when given. `proj.deg(p)` returns that angle, in [from, to].
  - `CH12.onSegment(a, b, { t0 = 0, t1 = 1, snapT })` → the nearest point of ab with t clamped to [t0, t1] and rounded to a multiple of `snapT` when given; `proj.t(p)` returns that t.
  - `CH12.inDisk(c, r, { margin = 0, snap })` → p itself when its distance from c is at most r − margin, else the point at that distance in p's direction; `snap` (world units) rounds x and y first.
  - `CH12.outDisk(c, r, { margin = 0, box, snap })` → p clamped to `box` (`[x0, y0, x1, y1]`, when given); if it is then closer to c than r + margin, pushed out along its direction from c to that distance (a p at c itself goes straight down); then clamped to `box` again. Lessons choose boxes where the result is always outside the disk.

Tests (`lessons/shared/test/ch12.test.mjs`, Node):

| Call | Expect |
| --- | --- |
| `norm(-90)`, `norm(370)`, `norm(360)` | 270, 10, 0 |
| `arcDeg([0,0],[1,0],[0,1])`, `arcDeg([0,0],[0,1],[1,0])`, `arcDeg([0,0],[2,0],[5,0])` | 90, 270, 0 |
| `arcDeg([0,0],[2.598,1.5],[-2.598,1.5])` | 120 (within 1e-9) |
| `minorArc([0,0],[3,0],[-3,0])`, `minorArc([0,0],[-2.598,1.5],[2.598,1.5])` | 180, 120 (within 1e-9) |
| `hits([0,0],3,[0.8,-0.5],120)` | two: ≈ [1.867, −2.348] (t < 0), then ≈ [−1.100, 2.791] (t > 0) |
| `hits([0,0],3,[0,-4.2],60)` | two: ≈ [0.747, −2.905] (t ≈ 1.495), then ≈ [2.890, 0.805] (t ≈ 5.780); t₁ · t₂ ≈ 8.64 |
| `hits([0,0],3,[0,-3],0)`, `hits([0,0],3,[0,4.2],0)` | one: [0, −3] (t = 0); none: `[]` |
| `hits([0,0],3,[0,-3],30)` | two: [0, −3] (t = 0) and ≈ [2.598, −1.5] (t = 3) |
| `onCircle([0,0],3,{snapDeg:5})([2,1.1])`, `.deg([2,1.1])` | ≈ [2.598, 1.5], 30 |
| `onCircle([0,0],3.6,{from:140,to:400,snapDeg:5})([0,-1])` | ≈ [0, −3.6] (deg 270) |
| `onCircle([0,0],3.6,{from:140,to:400,snapDeg:5})([3,0.5])`, `.deg([3,0.5])` | ≈ [3.545, 0.625], 370 |
| `onCircle([0,0],3.6,{from:140,to:400})([-1,3])` | ≈ [−2.758, 2.314] (clamped to 140°) |
| `onCircle([0,-3],2.4,{from:-60,to:60,snapDeg:5})([2,-1.85])`, `.deg(...)` | ≈ [2.078, −1.8], 30 |
| `onSegment([0,0],[0,-3.2],{snapT:1/32})([0.5,-1.83])`, `.t(...)` | [0, −1.8], 0.5625 |
| `onSegment([2.4,0.2],[2.4,2.9])([9,9])` | [2.4, 2.9] |
| `inDisk([0,0],3,{margin:0.5})([3,4])`, `inDisk([0,0],3,{margin:0.5})([1,1])` | [1.5, 2], [1, 1] |
| `outDisk([0,0],3,{margin:0.3,box:[-0.6,-4.6,0.6,-3.35]})([0,0])`, `(...)([2,-6])` | [0, −3.35], [0.6, −4.6] |
| `outDisk([0,0],2,{margin:0.6,box:[-2.6,-3,5.2,3]})([1,0.5])` | ≈ [2.326, 1.163] |
| `outDisk([0,0],2,{margin:0.6})([0,0])` | [0, −2.6] |

### 4.3 `CH12.handle(scene, p0, opts)`: a white drag handle with projection, snap, value and releases

- `opts`: `{ id, label = '', labelDir = 'auto', project = null, bounds = null, snap = null, keyStep = null, value = (p) => p, valueText = null, onChange, onRelease, z = 20 }`. `bounds` is `[x0, y0, x1, y1]`, applied before `project`; `snap` (world units, for a handle with no projection) rounds x and y; `keyStep` defaults to the projection's step (`snapDeg` along a circle, `snapT` along a segment, else 0.1 units).
- The look and feel of `W.dragPoint`: a white dot with a dark ring, a 22 px hit area, grab and release in the shared key style (80 ms spring). An optional `label` (KaTeX) sits beside it (`labelDir` a heading, or `'auto'`: away from the figure's center). The DOM hit target carries `data-handle="<id>"`, `role="slider"`, an `aria-label` from `label` (or the id), and `aria-valuetext` from `valueText(p)` (default: each coordinate to 2 places). Arrow keys move it by `keyStep` (Shift: × 5) along the projection (left/down = back, right/up = forward along a circle or segment; x and y otherwise); letting go of the key counts as a release.
- Returns the base widget contract plus:
  - `p()` → the current point (usable as a function point); `value()` → `opts.value(p())`.
  - `draft()` → `{ p, value }`; `setDraft(p)`: moves there instantly (bounded, projected and snapped) and emits one `'change'`, never `'release'`.
  - `on('change', fn)` every frame the point moves, with `{ p, value }`; `on('release', fn)` once per release, with `{ p, value }`.
  - `releases` → the array of `{ p, value }` so far (an explore's `done` reads it; the lesson saves what it needs in `ctx.store`).
  - `lock()`, `unlock()`, `locked`; `show()`, `hide()`, `flash()` Anims; `moveTo(p, { runTime = 0.8 })` Anim (a scripted move, projected; emits `'change'` each frame, never `'release'`); `region(pad)`, `destroy()`, `mobs`.

### 4.4 `CH12.circle(scene, opts)`: a circle with named points, live segments and measured arcs

- `opts`: `{ c = [0, 0], r = 3, color = '#FFFFFF', width = 2, center = 'O' (KaTeX name; false hides the center dot and name), points = {}, nameSize = 18, z = 5 }`. `points` maps ids to a degree, to a function point (followed live; a function point is used as given, not pushed onto the circle), or to `{ deg | at, name = id (KaTeX, or false), nameDir = 'out' | heading }`. Names sit outside the circle, 0.35 units beyond the point, in the direction away from the center (`'out'`), never on top of a drawn arc's label (the label moves).
- Returns:
  - `c()`, `r()`; `pt(id)` → a function point for a named point (`'O'`, or the center's own id, gives the center); `deg(id)` → its direction from the center now, in [0, 360).
  - `add(id, degOrFn, { name, nameDir })` and `remove(id)` (instant; `add` makes the point appear with its next `show`, or at once if the circle is already shown); `setDeg(id, deg)` (instant); `moveTo(id, deg, { runTime = 1, dir = 'short' | 'ccw' | 'cw' })` Anim, the point traveling along the circle; `follow(id, fn)` makes the point follow a function point (a handle's `p`), and `follow(id, null)` freezes it where it is.
  - `to({ c, r }, { runTime = 1.2 })` Anim: the center slides and the radius changes together; named points keep their degrees, arcs and segments follow (12.1's ripples, 12.3's sinking rainbow).
  - `show({ runTime = 1, lag = 0.1 })` Anim (the circle draws on with `Create` from its rightmost point counterclockwise, then the center dot and the names stagger in); `hide()`; `flash()` Anim.
  - `seg(a, b, opts)` → a `CH5.seg` from `pt(a)` to `pt(b)`, live, with `opts` passed through (`color`, `width`, `label`, `labelSide`, `ticks`, `dash`); it is added to `mobs` and hidden with the circle.
  - `arc(a, b, opts)` → a highlighted arc from point a to point b. `opts`: `{ dir = 'ccw' | 'cw', via = null (a point id: the arc is the one through it, overriding dir), color = '#FFFFFF', width = 5, label = '' | 'measure' | KaTeX | (m) => KaTeX, labelColor = color, labelGap = 0.45, size = 18, z = 6 }`. `'measure'` shows the arc's degrees rounded to a whole number with a degree sign. The stroke lies over the circle and follows both endpoints every frame. Returns `{ measure() (degrees now, unrounded), mid() (world point at the arc's middle), show({ runTime = 0.8 }) Anim (draws on from a to b), hide(), recolor(color) Anim, flash() Anim, set({ color, label, width }) (instant), mobs }`. Labels of two arcs whose middles come within 0.5 units of each other are pushed apart along the circle.
  - `region(pad)` (the circle's box, plus names and arc labels), `destroy()`, `mobs`.

### 4.5 `CH12.secants(scene, circle, opts)`: lines through one point with their live crossings

- `circle` is a `CH12.circle`. `opts`: `{ P (point or function point), pName = 'P' (KaTeX, or false), lines = [], box = null, colors = {}, width = 2, z = 7 }`. Each entry of `lines` is `{ h (heading in degrees, or a function returning one), names: [ahead, other], color = '#FFFFFF', dash = null }`. `box` (`[x0, y0, x1, y1]`) clips each full line; without it a line runs 1 unit past its farther crossing (and past P) at both ends.
- Crossings: for each line, `CH12.hits` gives its points; `ahead` names the crossing with the larger t (farther along the heading), `other` the remaining one, which is behind P when P is inside the circle and between P and `ahead` when P is outside. Both are registered on `circle` with `circle.add(name, fn)`, so `circle.arc('B', 'A', …)` and `circle.seg(…)` use them live. A line that misses hides both names; one that touches shows only `ahead`.
- Pieces: `colors` maps a crossing's name to a color; `piece(name)` → a live `CH5.seg` from P to that crossing in that color (created on first call), drawn over the white line.
- Returns:
  - `pt(name)` → a function point (`pName` or a crossing); `len(name)` → the distance from P to that crossing now (`NaN` when it is hidden); `count(i)` → how many points line i shares with the circle now (0, 1 or 2); `inside()` → whether P is inside the circle; `angle()` → the angle at P between the rays toward line 0's and line 1's `ahead` points, in [0, 180].
  - `setP(p)` (instant; a function point is followed); `moveTo(p, { runTime = 1.2 })` Anim (P travels on a straight line; the crossings follow); `setHeading(i, h)` (instant); `turnTo(i, h, { runTime = 1 })` Anim; `rename(i, [ahead, other])` (instant: the names swap on the circle, for 12.5's move from inside to outside).
  - `show({ lag = 0.2 })` Anim (the lines draw on from P outward, then the crossing dots and names, then any pieces); `hide()`; `region(pad)`; `destroy()`; `mobs`.

### 4.6 `CH12.eqs(scene, opts)`: a HUD column of equation lines

- `opts`: `{ place = 'auto' | 'right' | 'top', size = 26, gap = 10, maxNarrow = 4, align = 'left' }`. `'auto'` puts the column beside the figure on stages at least 700 px wide and above it otherwise; on a narrow stage only the last `maxNarrow` lines stay, older ones fading out.
- Returns:
  - `add(tex, { id, color, runTime = 0.8 })` → `{ label, anim }` (a `Write` of the new line at the bottom).
  - `note(tex, { id, near })` → `{ label, anim }`: a small gray line (size × 0.7) beside or under line `near`, used as a reason ("exterior angle of △BPD", "Inscribed Angle Theorem") or as a source for `extra` (`OL = 9 + 24 = 33`).
  - `line(id)` → the current `E.Label` of that line or note.
  - `replace(id, tex, { extra = [], key = [], runTime = 1.2 })` → a `TransformMatchingTex` Anim from line `id` to `tex`; `extra` lists labels (or line or note ids) whose matching pieces fly in; `key` pairs pieces that change their text; afterward `line(id)` is the new label and the extras are untouched.
  - `append(id, tex, { runTime = 0.8 })` → a `Write` of `tex` at the end of line `id` (12.3 `major-tmt`, 12.6 `tan-tmt`); afterward `line(id)` is the whole line.
  - `merge(ids, tex, { id, runTime = 1.2 })` → a TMT Anim from several lines to one new line (12.3 `your-turn-why`); the old lines are removed.
  - `remove(id)` and `clear()` Anims; `rows()` → the ids in order; `inset()`; `region()` (null: it lives on the HUD); `destroy()`; `mobs`.
- The tint list of the lesson (`ctx.tint`) applies to every line and note, so a colored symbol keeps its color as it flies.

### 4.7 Events and instant replay

- Only `CH12.handle` emits events (`'change'`, `'release'`). Every other object is driven by Anims or by function points.
- Rebuilds: a lesson restores an explored state with `handle.setDraft(saved)` and then `lock()`; circles, secants, arcs, segments, angle marks and `CH7.readout` rows follow through function points, so an instant rebuild shows the same picture and numbers. `releases` is not restored by `setDraft`; lessons keep what `done` needs in `ctx.store`.
- In instant mode every Anim's `finish()` lands on the final state: `circle.moveTo` and `circle.to` at their targets with arcs and names in place, `arc.show` fully drawn, `secants.moveTo` and `turnTo` with the crossings renamed and placed, `handle.moveTo` at its projected target, `eqs.replace`, `eqs.append` and `eqs.merge` with only the new line on stage (no leftover fragments).

### 4.8 Who uses what

| Piece | 12.1 | 12.2 | 12.3 | 12.4 | 12.5 | 12.6 | 12.7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `norm`, `arcDeg`, `minorArc` | | | ✓ | ✓ | ✓ | | ✓ |
| `hits` | | ✓ | ✓ | | ✓ | | ✓ |
| `onCircle` | ✓ | ✓ | ✓ | ✓ | | | |
| `onSegment` | | | ✓ | | | ✓ | |
| `inDisk` | | | | | ✓ | | ✓ |
| `outDisk` | | | | | ✓ | ✓ | ✓ |
| `handle` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `circle` (with `seg`) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `circle.arc` | | | ✓ | ✓ | ✓ | | ✓ |
| `circle.to` | ✓ | | ✓ | | | | |
| `secants` | | | | | ✓ | | ✓ |
| `eqs` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

---

## 5. Decisions

Every open question, decided with the most faithful default.

- **D1 · Names.** The source numbers its theorems; we never show numbers. It names the Arc Addition Postulate, the Intersecting Chords Theorem and the Secant Segments Theorem, and we keep those. The other names (Equal Radii Corollary, Perpendicular Chord Theorem, Chord Midpoint Theorem, Chord Bisector Theorem, Tangent Radius Theorem and its converse, Equal Chords and Equal Arcs Theorems, Inscribed Angle Theorem, Same Arc and Semicircle Corollaries, Inside and Outside Secant Angle Theorems, Tangent Segments Theorem) are ours, built from what each statement says. One name per statement, used unchanged (table in 2.2); every card text shares no run of 7 words with the source.
- **D2 · Arc notation.** KaTeX has no arc-over-letters command of its own, so arcs are written `\overgroup{AB}` and their measures `m\overgroup{AB}`; captions say "arc AB" in words wherever the symbol isn't needed.
- **D3 · The ants.** The source's ants are a credited museum drawing. We never redraw it: the stand-in is our own gray dashes on rings, and the caption names the original as a drawing kept by the American Museum of Natural History. The naturalist who studied the ants is named only in the guide.
- **D4 · 12.1's hook resolves early.** The source uses the ants to introduce concentric circles, so the held guess (what the rings share) is judged in `concentric`, right after the circle and its radius are recalled, not at the end; the rest of the lesson is about chords.
- **D5 · The ripples.** The pebble's ripples come from the source's problems and appear once, as a second picture of concentric circles, not as a question.
- **D6 · 12.1's confession.** The source first says that a radius bisecting a chord must be perpendicular to it, then states the theorem with "not a diameter". The lesson follows that order: the proof by the Equidistant Points Theorem quietly needs O and the midpoint to be two points; the confession shows a diameter breaking it, and the Chord Midpoint Theorem's card carries the exception.
- **D7 · 12.1's your turn.** Circle H (HU = 5, HM = 3) asks only for BU (8), because its trap (stopping at MU = 4) is the lesson's point; RA, MU, MA and BA go to the guide.
- **D8 · Finding the diameter.** The explore asks the learner to drag B until chord AB passes through O, which is the source's definition of a diameter, and the readout shows d = 6 = 2r. The lesson does not claim that a diameter is the longest chord, which the source doesn't state (listed under NOT IN THE BOOK).
- **D9 · The cartoon.** A newspaper cartoon printed between 12.1 and 12.2 is not used; it is artwork, and neither lesson's text refers to it.
- **D10 · 12.2's hook.** The source shows the object's straight path after release; the lesson draws three candidate paths (keeps curving, straight out along the rope's line, straight ahead) so the guess is real, and resolves it with the source's tangent at the point of release.
- **D11 · Two meanings of "tangent".** The course already named the tangent ratio. 12.2 warns that the word now names a line and says a later lesson links them; 12.6 makes the link with the source's own problem (circle Y of radius 1). The everyday phrase "going off on a tangent" is the source's.
- **D12 · 12.2's proofs.** Both proofs are indirect, as in the source. Their "suppose" pictures are drawn as the impossible figures they are (a tangent that isn't perpendicular, a second meeting point B), labeled "suppose" in gray and dashed, and the contradiction is shown on them.
- **D13 · 12.2's your turn.** BD = 15, BN = 17: the lesson asks only for the radius DN (8). The other parts of the problem (BA and the triangle's area) are not asked.
- **D14 · Common tangents.** The source's problems on lines tangent to two circles (four, three, two, one or none) are practice, not the your turn; they go to the guide's background.
- **D15 · The rainbow.** The rainbow is drawn in white and grays, never in color, so no color means two things. The resolve sinks its center to a depth where the visible arc is 120°, the same measure as the source's worked example; that depth is our measurement.
- **D16 · 12.3's hook question.** The source says that with the sun higher the visible part is less than a semicircle; the held guess asks exactly that and is judged when the circles sink.
- **D17 · Three-letter arc names.** A three-letter name always means "from the first point through the middle one to the last". It names the major arc in `naming` and the whole arc AB in the Arc Addition Postulate; `addition-q` says so in its caption when C moves onto arc AB.
- **D18 · Pink in 12.3.** Arc CB in `drag-c` is pink, the chord color, because no chord is on screen until `chords-q`; the lesson's table lists the reuse.
- **D19 · 12.3's your turn.** The source's problem asks both how the chords compare in length and how the arcs compare in measure. The your turn asks the measure (equal, 60° each), whose trap is the length; the chord lengths (4 and 6) appear in the explanation.
- **D20 · 12.4's confession and the other cases.** The source proves the Inscribed Angle Theorem only with the center on a side and says the other two cases follow from it. The lesson does the same, and its confession says so; the proofs of the other two cases (with the diameter through the vertex) go to the guide only.
- **D21 · Violet in 12.4.** Violet marks the arc ∠A is inscribed in (`intercept`) before any diameter is on screen; later it marks diameters. The lesson's table lists both.
- **D22 · Escher's woodcut.** The woodcut is never redrawn. The stand-in is our own circle with six equilateral triangles at its center and rows of smaller gray triangles toward the rim; the caption names M. C. Escher's *Circle Limit IV*. The guide adds the date (1960) and the geometer whose figure inspired it.
- **D23 · 12.5's hook numbers.** 60° + 60° (vertex at the center) and 120° + 0° (vertex on the circle) are the source's; 89° + 31° (vertex halfway) are measurements of our drawing.
- **D24 · 12.5's lost figures.** The four figures showing a fixed angle with its vertex at different places lost their numbers in our copy. The lesson shows the same claim with live drags and measured arcs instead of rebuilt figure numbers.
- **D25 · Drag regions outside a circle.** In 12.5 and 12.7 the outside point's drag box is chosen so that both lines through it always cross the circle twice (no tangent or missing line mid-drag). In 12.6 the point may go anywhere outside, because the tangents always exist there.
- **D26 · 12.5's point names.** The proofs use the source's arrangement: inside, A and D lie on one line through P and B and C on the other (∠CPD is the vertical angle); outside, C lies between P and A and D between P and B. `CH12.secants` renames the crossings when P moves outside.
- **D27 · 12.5's your turn.** The source's problem is a proof (arcs FL and SA add to 180°, so LS ⊥ FA). The your turn asks for the angle between the chords (90°), which is the proof's key step; the crossing point, unnamed in the source, is called X.
- **D28 · 12.6's hook question.** The source notes that one tangent segment might look longer than the other in its eclipse figure. Our rebuilt figure is symmetric, so the held guess asks whether the two segments are equal wherever the outside point is, which is what the theorem says and what the drag tests.
- **D29 · 12.6's constructions.** Both are shown with `CH6.compass`, step by step, and justified as the source does (the converse of the Tangent Radius Theorem; the Semicircle Corollary).
- **D30 · The eclipse figure.** It is rebuilt from the text alone: the sun's and moon's circles, the two shadow lines tangent to both, crossing at E on the earth's surface, the cone filled, and a band for the partial eclipse. It is not to scale and says so.
- **D31 · Lavender in 12.6.** Lavender marks ∡Y in the two-meanings beats and later the perimeter triangle in the your turn; the two are never on screen together.
- **D32 · 12.6's your turn figure.** The third tangent touches the circle off-center (F at 160°), so the answer visibly doesn't depend on a symmetric picture.
- **D33 · The two meanings, drawn.** The source's problem gives circle Y of radius 1 and right △YEN; we draw ∡Y = 35° (our measurement) and let the learner slide N.
- **D34 · 12.7's tunnels.** The numbers (2,412 miles, 188 miles, 42.2 minutes) are the source's and are drawn to scale on a 3,962-mile earth, which is what they imply. The London tunnel is drawn in the same slice for the picture's sake, with a note. The trains move like a pendulum's swing so they arrive together; no physics is taught.
- **D35 · 12.7's your turn.** The source's figure also carries a chord LF with FS = 4 and SL = 15 for other questions. The your turn uses only the two secant segments (OC = 9, CL = 24, ON = 11) and asks for NA (16).
- **D36 · Whole secant segments.** A secant segment and its outside part lie on one line, so the outside part is colored on the line and the whole segment is shown by a colored bracket beside it.
- **D37 · Confession only in 12.1 and 12.4.** The other five lessons never show or say anything they later take back.
- **D38 · Held guesses.** Every hook is guessed early and judged in its resolve beat (the Chapter 3 pattern). 12.1's resolves early (D4); the others resolve after the your turn.
- **D39 · Numbers we chose.** Coordinates, radii, the slant of chords, the starting spots of dragged points, the rainbow's depth, the theater's circle, the 60° secant angles, ∡Y = 35°, and the drawn positions in the your turns are ours, listed in each *World*. No number a learner computes is ours.
- **D40 · Teasers.** Each teaser points to the next lesson's hook (12.1 → the whirled weight; 12.2 → the rainbow; 12.3 → the theater; 12.4 → Escher's 60° angle; 12.5 → the eclipse; 12.6 → the tunnels); 12.7's points to the next chapter's Stonehenge and its first lesson, Concyclic Points.
- **D41 · Shared code.** `CH12` stands alone in this checkout and is loaded per lesson after `ch6.js` (whose `card`, `keep`, `compass` and `foot` it reuses), so `build.mjs` is untouched and nothing collides with other chapters' lanes. Its handle, projection and equation-column names mirror the Chapter 10 and 11 plans (`handle`, `onCircle`, `onSegment`, `eqs`) so they can be merged later without changing lessons' calls; live values use the existing `CH7.readout` instead of a new readout.
- **D42 · Quotes.** The seven opening quotes are already in `lessons/shared/quotes.json` under the folder names; nothing changes there.
- **D43 · No placeholders.** Every scene and number is the source's or listed in D39. Teaching devices the source lacks are not planned in; they are listed below for the owner.

---

## NOT IN THE BOOK (needs the owner's OK)

None of these is planned into a lesson. Each would add something the source doesn't have.

1. **The earth's size from the tunnel (12.7).** The tunnel's numbers fit the Intersecting Chords Theorem: half the tunnel times half the tunnel equals the depth times the rest of the diameter, 1,206 · 1,206 = 188 · (d − 188), so d ≈ 7,924 miles. A worked example like this would tie the hook to the theorem, but the source doesn't do it.
2. **The other two cases of the Inscribed Angle Theorem on screen (12.4).** Drawing the diameter through the vertex and adding or subtracting two first-case angles. The source leaves these cases unproved; the plan puts them in the guide only.
3. **"A diameter is the longest chord" (12.1).** An explore where dragging B to make chord AB as long as possible finds the diameter. The source never states this fact; the plan's explore only asks the learner to make AB pass through the center.
4. **Seats inside or outside the theater's circle (12.4 → 12.5).** Showing that seats inside the circle through the screen's ends see a larger angle and seats outside a smaller one, using the secant angle theorems. The source doesn't connect them; the plan mentions it in 12.4's guide only.
5. **Arc length beside degree measure (12.3).** Straightening arcs UL and RE to show that equal degree measures can have different lengths. The source compares chords, not arc lengths; the plan's explanation stays with the chords.
