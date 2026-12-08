# Chapter 6 lessons: plan (parallel lines)

Date: 2026-12-06. Status: plan for the build. Every open question is decided; the decisions are listed in section 5.

## 1. Scope

One lesson per lesson of the source's Chapter 6, in its order. The chapter's summary and review are skipped. Each lesson is written for a first-time learner working alone: every object is shown before it is named or asked about, one idea per beat, a reason after every rule or reveal.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) | Confession |
| --- | --- | --- | --- |
| `06-1-proving-lines-parallel` | Proving Lines Parallel | 1 + 37 | none |
| `06-2-perpendicular-lines` | Perpendicular Lines | 1 + 32 | none |
| `06-3-the-parallel-postulate` | The Parallel Postulate | 1 + 28 | yes (`confess`) |
| `06-4-some-consequences-of-the-parallel-postulate` | Some Consequences of the Parallel Postulate | 1 + 31 | yes (`confess`) |
| `06-5-more-on-distance` | More on Distance | 1 + 28 | yes (`confess`) |
| `06-6-the-angles-of-a-triangle` | The Angles of a Triangle | 1 + 28 | yes (`confess`) |
| `06-7-two-more-ways-to-prove-triangles-congruent` | Two More Ways to Prove Triangles Congruent | 1 + 34 | none |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every drawing and sentence is new. Where a figure is lost in the text copy, it is rebuilt only from what the text states, and the lesson says which parts are ours. Figures that cannot be rebuilt are not used (listed per lesson under "Not used"). Coordinates, and the few demonstration values a lesson lists as "Ours", are chosen for clear drawings and presented as examples. No lesson needs a generic placeholder.

Out of scope: code, quotes (the shared quote beat `Q.beat()` is beat 1 of every lesson and is not designed here; `lessons/shared/quotes.json` needs the seven folder names as keys before the build), the chapter review.

## 2. Rules every Chapter 6 lesson shares

### 2.1 Structure

- **Beat 1 is `Q.beat()`.** Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's everyday **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; a **CONFESSION** ("I have to confess") only where the lesson genuinely takes back something it drew, said or skipped (6.3, 6.4, 6.5, 6.6; none in 6.1, 6.2, 6.7); one **YOUR TURN** whose tempting wrong answer gets its own explanation; **HOOK RESOLVED**; a **TAKEAWAY** beat that states on screen what to keep; the **TEASER** (6.7's points to Chapter 7). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. The plan gives *Screen*, *Learn* and *Teach* for every beat; for guess beats it gives the question, the choices, the walkthrough actions and one caption per outcome (*After*), set with `ctx.say(learn, teach)` once the answer shows. The builder writes *Ask*/*Answer* from these: Ask = the beat's question (or "What does this show?" for narration), Answer = the right choice and its reason.
- One held guess (6.3 `guess-count`) is answered early and judged later (in `postulate`): the pick is kept in `ctx.store`, and the judging beat rebuilds the options with `setDraft(saved)`, `lock()`, then `reveal()`.
- Explore beats lock Continue until their task is done (`ctx.explore({ done })`) and show what is left to do in the caption; on a rebuild they restore the explored state from `ctx.store` and lock the widget.
- Files per lesson: `lesson.config.json` (title = the lesson name only; `scripts` and `guide.scripts` both start with `"../shared/src/ch6.js"`, see section 4), `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`.

### 2.2 Notation (as in Chapter 3)

- An angle is ∠ABC or ∠1; its measure is ∡ABC or ∡1 ("the measure of angle 1"). A caption that first uses ∡ in a lesson says so once: "∡6, the measure of ∠6".
- Lines get one small letter, with a subscript where the source uses one: ℓ₁ ("ell one"), ℓ₂, t, m, n, a, b, c. A line through two points is "line PA". A segment is named by its ends (segment AB) and AB alone also means its length. Parallel ∥, perpendicular ⊥, triangle △ABC, congruent ≅. Captions use Unicode (∠, ∡, ∥, ⊥, △, ≅, ℓ₁); on-screen formulas use KaTeX (`\angle`, `\measuredangle`, `\parallel`, `\perp`, `\triangle`, `\cong`, `\ell_1`).
- Lines are drawn with an arrowhead at each end (they go on forever); segments without.
- Parallel lines carry the usual matching chevrons (">" marks) once they are known to be parallel, never before.

### 2.3 Names of postulates and theorems (on screen, in captions, in the guide)

The source numbers its theorems; numbers never appear. Each statement gets one name, given where it first appears and used unchanged afterward. Tests (angles prove lines parallel, 6.1) and properties (parallel lines give angles, 6.4) are named so the two directions stay apart.

| Name | Statement | Lesson |
| --- | --- | --- |
| Corresponding Angles Test | If two lines form equal corresponding angles with a transversal, then the lines are parallel. | 6.1 |
| Alternate Interior Angles Test | If two lines form equal alternate interior angles with a transversal, then the lines are parallel. | 6.1 |
| Same-Side Interior Angles Test | If two lines form supplementary interior angles on the same side of a transversal, then the lines are parallel. | 6.1 |
| Two Perpendiculars Test | In a plane, two lines perpendicular to a third line are parallel to each other. | 6.1 |
| Perpendicular Through a Point on a Line | In a plane, through a point on a line there is exactly one line perpendicular to the line. | 6.2 |
| Perpendicular Through a Point off a Line | Through a point not on a line, there is exactly one line perpendicular to the line. | 6.2 |
| The Parallel Postulate | Through a point not on a line, there is exactly one line parallel to the line. | 6.3 |
| Parallel to a Third Line Theorem | In a plane, two lines parallel to a third line are parallel to each other. | 6.3 |
| Corresponding Angles Property | If two parallel lines are cut by a transversal, then the corresponding angles are equal. | 6.4 |
| Alternate Interior Angles Property | If two parallel lines are cut by a transversal, then the alternate interior angles are equal. | 6.4 |
| Same-Side Interior Angles Property | If two parallel lines are cut by a transversal, then the interior angles on the same side of the transversal are supplementary. | 6.4 |
| Perpendicular to Parallels Property | In a plane, if a line is perpendicular to one of two parallel lines, it is also perpendicular to the other. | 6.4 |
| Shortest Segment Theorem | The perpendicular segment from a point to a line is the shortest segment joining them. | 6.5 |
| Equal Perpendiculars Theorem | If two lines are parallel, every perpendicular segment joining one line to the other has the same length. | 6.5 |
| Triangle Angle Sum Theorem | The sum of the measures of the angles of a triangle is 180°. | 6.6 |
| Third Angles Corollary | If two angles of one triangle are equal to two angles of another triangle, then the third pair of angles are equal. | 6.6 |
| Right Triangle Corollary | The acute angles of a right triangle are complementary. | 6.6 |
| Equilateral Triangle Corollary | Each angle of an equilateral triangle has a measure of 60°. | 6.6 |
| Exterior Angle Sum Theorem | An exterior angle of a triangle is equal in measure to the sum of the measures of the remote interior angles. | 6.6 |
| AAS Congruence Theorem | If two angles and the side opposite one of them in one triangle are equal to the corresponding parts of another triangle, then the triangles are congruent. | 6.7 |
| HL Congruence Theorem | If the hypotenuse and a leg of one right triangle are equal to the corresponding parts of another right triangle, then the triangles are congruent. | 6.7 |

Earlier ideas are recalled by their idea, never by a lesson number: the Ruler Postulate, the Protractor Postulate, linear pairs, vertical angles, supplements of the same angle, the Equal Right Angles Theorem and the Four Right Angles Theorem (the lesson on parallel and perpendicular lines), indirect proof, SAS, ASA and SSS, isosceles triangles (equal sides ↔ equal opposite angles), the perpendicular bisector fact (two points, each as far from A as from B, fix the perpendicular bisector of AB), the Exterior Angle Theorem (an exterior angle is larger than either remote interior angle), and the larger angle being across from the longer side.

### 2.4 Colors

Fixed roles: background `#000000`; text, lines and line art `#FFFFFF`; muted `#888888` (idle arcs, idle numbers, hatching, compass marks, "?" marks, refused picks); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗.

Quantities. A quantity keeps its color for the whole lesson. Each color's main role (second column) is the same in every lesson that has that role; a lesson without it may give the color to one other quantity, listed in its column.

| Color | Main role | 6.1 | 6.2 | 6.3 | 6.4 | 6.5 | 6.6 | 6.7 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| lavender `#C08CE8` | transversals | t | — | line PA | t (the line through Earth's center and Alexandria); m | — | exterior angles | hypotenuses |
| gold `#F0AC5F` | corresponding angles; the angle in focus | corresponding pairs; ∠1, ∠2, ∠3 of the four-line figure | the tower's angle with the ground; ∡PAB and its copy ∡QAD | ∠1 and its copy ∠2 | ∠1, ∠2 (and ∠3 of the proof) | ∡B in △SAB | ∡A (and its copies) | first matching pair of angles |
| pink `#EE8FC6` | alternate interior angles; a second line | alternate interior pairs | — | the tilted line n | alternate interior pairs | — | ∡B (and its copies) | second matching pair of angles |
| periwinkle `#8C93F5` | same-side interior angles; helper perpendiculars | same-side interior pairs | — | the perpendicular PD | same-side interior pairs | — | ∡C | third matching pair of angles |
| teal `#5CD0B3` | readings: protractor coordinates and lengths | — | protractor coordinates | distances to the meeting point | miles (500; 24,000) | lengths and distances | — | legs (HL) |

Right-angle marks are white squares in every lesson. Tick marks for equal sides are white.

### 2.5 Judging (as in Chapters 1–3)

- Every guess is a real tap or drag; Continue stays locked until the learner commits. After the reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears only on the YOUR TURN beat (`markWrong: true`).
- Every wrong choice listed has its own after-caption that says why it is wrong. A choice not listed uses the beat's general after-caption.
- Explores have a visible goal in the caption and unlock Continue when it is met; their walkthrough wrong action falls back to right.

### 2.6 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px; drafted here at **at most 150 characters** (KaTeX counted as rendered). The builder measures and splits into a further beat, never cuts the reason, if a caption breaks the limit.
- Teach directions: one line at 1093 px, **at most 55 characters**; directions only. Interactive beats name the object and the action ("Tap ∠5, ∠6, ∠7 or ∠8 at B", "Drag the white handle on line ℓ₂"), and describe a control by its look before it is touched.
- Option texts at most 40 characters; theorem cards wrap inside 640 px × uiScale.

### 2.7 Layout and devices

Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `W.proof`, `CH6.card`, `CH6.keep`) return insets; every beat frames its world figure with them so the subtitle band, side zones and widgets never cover the figure. On a stage narrower than 700 px, a figure with two triangles side by side stacks them (left one above), and readout rows stack. `check.config.mjs` `figure` is the beat's world box (given as *World* below) while a world figure is on stage, else `null`.

### 2.8 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing. The source's cartoons and photographs are never copied; scenes are redrawn from what the text says.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments. The source's named characters (a cartoon caveman; two students named after kinds of angle) are not used.
- No proofs beyond what the source lesson does: 6.1 proves the Corresponding Angles Test indirectly and gives the corollaries' key step; 6.2 proves both perpendicular theorems and justifies the two constructions; 6.3 proves "at least one parallel" and the Parallel to a Third Line Theorem; 6.4 proves the Corresponding Angles Property and the corollaries' key steps; 6.5 proves the Shortest Segment Theorem and gives the congruent-triangles reason for the Equal Perpendiculars Theorem (a problem of the source lesson); 6.6 proves the angle sum and the exterior angle sum and gives each corollary's one-line reason; 6.7 proves AAS and HL. Anything further goes in the guide's "Background for the teacher".
- US spelling everywhere a person reads.

## 3. The lessons

Beat format: **number. `id`** · kind · marker. *Screen* says what is on stage and how it animates. *Learn* is the subtitle (learning mode); *Teach* is the direction (teaching mode). Guess beats add *Interaction* (widget, choices, the right choice, walkthrough actions for `check.config.mjs`) and *After* captions (one for the right pick, one per listed wrong pick); *Teach after* replaces the direction once the answer shows. Explore beats add *Done when* and the walkthrough action. Widgets named `CH6.*` are specified in section 4; the rest are the shared widgets of Chapters 1–3 (`W.options`, `W.choice`, `W.proof`, `W.pathMarker`, `AN.arc`, `AN.fan`, `AN.protractor`, `LG.chain`). Walkthrough helpers are those of `check.mjs` (`h.clickSel`, `h.dragSel`, `h.tapWorld`, `h.drag`).

---

### 3.1 `06-1-proving-lines-parallel` — "Proving Lines Parallel"

**From the source.**
- Opening scene: a cartoon figure knows that parallel lines never meet, yet from wherever he looks they seem to meet. Rebuilt as new line art: a person standing between two straight lines that run across flat land to the horizon; ahead, and again behind, the lines seem to meet. The point drawn from it: lines go on forever, so "they never meet" can't be checked by looking or walking.
- Text: the definition of parallel lines (in one plane, never intersecting) and why it is hard to use; a third line drawn across two lines; the *transversal* (a line that crosses two or more lines of one plane at different points); the eight angles; *corresponding* angles, *alternate interior* angles, *interior angles on the same side of the transversal*; the theorem that equal corresponding angles make two lines parallel, proved indirectly with the Exterior Angle Theorem (the lines would form a triangle with one angle exterior and its partner remote interior); its three corollaries (equal alternate interior angles; supplementary same-side interior angles; two lines perpendicular to a third).
- Problems used: what a transversal is, and which line in a figure is one; naming pairs (which angle corresponds to a given angle; the other pair of alternate interior angles; the other same-side pair); lines y and a crossed by lines c and k, where one first names the three lines that form two angles and then the parallel pair (the figure is lost in the text copy: rebuilt only from what the text states, the four line names and that each pair of angles is formed by three of the lines; the positions are ours); the key step of the corollaries' proofs (a vertical angle; supplements of one angle).
- Guide only: triangle WRL with segments AB and BE (rebuilt from the problem's conditions: A on side WR, B on RL, E on WL) and the folding chair whose unequal legs are joined at their midpoints.
- Not used: the six-line figure with angles numbered 1 to 10 (lost), the figures of the two-column proofs (lost), the cartoon itself.

**Angle numbering (ours).** At A, where t crosses ℓ₁: ∠1 top left, ∠2 top right, ∠3 bottom left, ∠4 bottom right; at B, where t crosses ℓ₂: ∠5 to ∠8 in the same places. Corresponding pairs 1–5, 2–6, 3–7, 4–8; alternate interior 3–6 and 4–5; same-side interior 3–5 and 4–6; interior 3, 4, 5, 6; exterior 1, 2, 7, 8. The lesson's focus pair is ∠2 and ∠6.

**Colors.** ℓ₁ and ℓ₂ white; t lavender; corresponding pairs gold; alternate interior pairs pink; same-side interior pairs periwinkle; idle arcs and numbers gray; meeting point C and △ABC white (fill 10%). Transversal quiz: m and n white, candidates a, b, c gray until picked. Four-line figure: lines white, ∠1, ∠2, ∠3 gold.

**World.**
- Land (hook): horizon y = 3 from x = −7 to 7; the two lines from (−3, −3.4) and (3, −3.4) to the vanishing point (0, 3); ground hatching; a person 1.3 tall at (0, −2.4), seen from behind; box [−7, −3.6, 7, 3.6]. The view behind is the same drawing with the person seen from the front.
- Cross (`CH6.cross`): A (0.746, 1.6), B (−0.746, −1.6), t heading 65°, ℓ₁ and ℓ₂ heading 0, box [−6.5, −3.4, 6.5, 3.4]. Parallel: ∡1 = ∡4 = ∡5 = ∡8 = 115°, ∡2 = ∡3 = ∡6 = ∡7 = 65°. Turning ℓ₂ about B: ∡6 = 65° − h₂ (h₂ the heading of ℓ₂'s right half), h₂ in [−30°, 30°] so ∡6 in [35°, 95°]. Supposed meeting (proof): h₂ = 30°, ∡6 drawn 35°, C = (4.797, 1.6).
- Transversal quiz: m through (−5, −1.2) heading 14°, n through (−5, 1.8) heading −10°; they cross at X right of center (computed with `CH6.meet`). Candidate a crosses m and n left of X at two points (through (−2.6, 0) heading 80°); b passes through X (heading 100°); c has n's heading (−10°), passes through (−4, −1.9), crosses m and never n. Box [−6.5, −3, 6.5, 3].
- Four lines: y through (0, 2.2) heading 4°; a through (0, −1.2) heading −3°; c through (−2.2, 0.5) heading 70°; k through (2.2, 0.5) heading 62°; box [−6, −3.2, 6, 3.6]. ∠1 at y∩c, ∠2 at a∩c, ∠3 at a∩k, each below its horizontal line and right of its slanted line (∠1, ∠2 corresponding along c; ∠2, ∠3 corresponding along a).

**Beats.**

**2. `horizon`** · scene · HOOK
- Screen: ground hatching and the horizon draw on; the two lines draw from the bottom edge toward the vanishing point; the person fades in between them, facing away.
- Learn: "Two straight lines run side by side across flat land. Stand between them and look ahead: far away, they seem to meet."
- Teach: "Two lines run off to the horizon."

**3. `behind`** · scene
- Screen: the drawing turns (a quick horizontal squeeze and expand); the person now faces us; the lines again close in on a point at the horizon.
- Learn: "Turn around, and they seem to meet that way too. Yet whoever drew these lines says they never meet anywhere."
- Teach: "They seem to meet both ways."

**4. `above`** · scene
- Screen: the camera "rises": the perspective drawing morphs into a top view, the two lines becoming horizontal, each with an arrowhead at both ends; the person shrinks to a dot between them; labels ℓ₁ (top) and ℓ₂ write.
- Learn: "Seen from above: two lines in one flat surface, a plane. The arrowheads mean each goes on forever. Call them ℓ₁ and ℓ₂, “ell one” and “ell two”."
- Teach: "From above: lines ℓ₁ and ℓ₂."

**5. `parallel-def`** · reveal
- Screen: `CH6.card` at the top: "Parallel lines" / "Two lines are parallel if they lie in one plane and never meet." Parallel chevrons appear on ℓ₁ and ℓ₂ only after the card, dashed (claimed, not yet checked); "ℓ₁ ∥ ℓ₂" writes.
- Learn: "Lines in one plane that never meet are *parallel*, as in the lesson on parallel and perpendicular lines. In symbols: ℓ₁ ∥ ℓ₂."
- Teach: "Parallel: one plane, never meet."

**6. `walk`** · guess
- Screen: the dot walks to the right between the lines, leaving a dotted trail; the lines' right arrowheads pulse. Two option boxes.
- Learn: "Could you prove these two lines never meet by walking beside them, checking as you go? Tap Yes or No below."
- Teach: "Tap Yes or No below."
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right: `no`. Walkthrough right `h.clickSel('[data-opt="no"]')`, wrong `h.clickSel('[data-opt="yes"]')`.
- After (right): "No. Lines have no end. Wherever you stop, they go on, and could still meet farther on. We need a test we can check in one place."
- After (`yes`): "A line has no end, so no walk finishes. Wherever you stop, the lines could still meet beyond. We need a test we can check in one place."
- Teach after: "No walk can finish."

**7. `crossing`** · scene
- Screen: the options and the dot fade; line t draws across both lines (lavender, arrowheads); dots and labels A (on ℓ₁) and B (on ℓ₂) write.
- Learn: "Here's the idea: draw a third line across both. Call it t. It crosses ℓ₁ at point A and ℓ₂ at point B."
- Teach: "A third line, t, crosses both."

**8. `transversal`** · reveal
- Screen: A and B pulse in turn; the word *transversal* writes beside t; a short card: "Transversal: a line that crosses two lines of one plane at two different points."
- Learn: "A line that crosses two lines of one plane at two different points is called a *transversal*. So t is a transversal of ℓ₁ and ℓ₂."
- Teach: "t is a transversal."

**9. `which-transversal`** · guess
- Screen: a new figure (Transversal quiz): lines m and n, not parallel, crossing at X (dot and label); three gray lines a, b and c with letter labels, drawn on one after another.
- Learn: "Lines m and n cross at X. Which gray line is a transversal of m and n? Tap line a, b or c."
- Teach: "Tap line a, b or c."
- Interaction: `W.choice` with the three line mobs (a 30 px invisible stroke as each hit). Right: `a`. Walkthrough right `h.tapWorld` at a point of a away from the others (e.g. (−2.6, 0)); wrong `h.tapWorld` at a point of b near its top end.
- After (right): "Line a: it crosses m and n at two different points. And m and n aren't parallel: any two lines can have a transversal."
- After (`b`): "Line b meets both, but at one point, X. A transversal must cross them at two different points: line a does."
- After (`c`): "Line c crosses m but runs beside n and never meets it. A transversal crosses both lines: line a does."
- Teach after: "Line a is the transversal."

**10. `four-angles`** · scene
- Screen: back to ℓ₁, ℓ₂ and t (Cross). At A four gray arcs draw on one at a time, each getting its number: 1 top left, 2 top right, 3 bottom left, 4 bottom right.
- Learn: "Where t crosses ℓ₁, four angles open around A. Number them in reading order: 1 top left, 2 top right, 3 bottom left, 4 bottom right."
- Teach: "Four angles at A: ∠1 to ∠4."

**11. `eight-angles`** · scene
- Screen: the same at B: ∠5 to ∠8 in the same places.
- Learn: "Do the same at B: ∠5 to ∠8, in the same places. One transversal crossing two lines makes eight angles in all."
- Teach: "Four more at B: ∠5 to ∠8."

**12. `interior`** · reveal
- Screen: the strip between ℓ₁ and ℓ₂ fills with a faint gray; arcs 3, 4, 5, 6 brighten to white, then 1, 2, 7, 8 do; the words "interior" (inside the strip) and "exterior" (above and below) write.
- Learn: "Angles 3, 4, 5 and 6 lie between the two lines: they're *interior* angles. Angles 1, 2, 7 and 8 lie outside: *exterior* angles."
- Teach: "Interior: 3, 4, 5, 6. Exterior: 1, 2, 7, 8."

**13. `corresponding`** · reveal
- Screen: ∠2 and ∠6 turn gold; a gold copy of ∠2 slides down t from A to B and lands on ∠6's spot.
- Learn: "∠2 and ∠6 sit in the same spot at their crossings: above the line, right of t. Such a pair is called *corresponding* angles."
- Teach: "∠2 and ∠6: corresponding angles."

**14. `find-corresponding`** · guess
- Screen: ∠3 turns gold; the angles at B are tappable (gray).
- Learn: "Every angle at A has a corresponding angle at B. Which angle at B corresponds to ∠3? Tap ∠5, ∠6, ∠7 or ∠8."
- Teach: "Tap ∠5, ∠6, ∠7 or ∠8 at B."
- Interaction: `cross.pick({ ids: [5, 6, 7, 8] })`. Right: 7. Walkthrough right `h.clickSel('[data-angle="7"]')`, wrong `h.clickSel('[data-angle="6"]')`.
- After (right): "∠7: below its line and left of t, like ∠3. All four corresponding pairs: 1 and 5, 2 and 6, 3 and 7, 4 and 8."
- After (6): "∠6 is above ℓ₂, but ∠3 is below ℓ₁. The same spot means below the line and left of t: that's ∠7."
- After (5): "∠5 is above ℓ₂, but ∠3 is below ℓ₁. Below the line and left of t, at B, is ∠7."
- After (8): "∠8 is below its line, but right of t; ∠3 is left of t. Below and left, at B, is ∠7."
- Then: the four pairs flash gold in turn.
- Teach after: "Four corresponding pairs."

**15. `alternate`** · reveal
- Screen: the gold fades to gray; ∠3 and ∠6 turn pink; a curved arrow hops from one side of t to the other.
- Learn: "∠3 and ∠6 are both interior, on opposite sides of t, at different crossings: *alternate interior* angles. Alternate: they take turns sides."
- Teach: "∠3 and ∠6: alternate interior angles."

**16. `alternate-pair`** · guess
- Screen: ∠4 turns pink; the angles at B are tappable.
- Learn: "There's one more pair of alternate interior angles. Which angle at B pairs with ∠4? Tap ∠5, ∠6, ∠7 or ∠8."
- Teach: "Tap ∠5, ∠6, ∠7 or ∠8 at B."
- Interaction: `cross.pick({ ids: [5, 6, 7, 8] })`. Right: 5. Walkthrough right `h.clickSel('[data-angle="5"]')`, wrong `h.clickSel('[data-angle="6"]')`.
- After (right): "∠5: interior, and on the other side of t from ∠4. The two alternate interior pairs are 3 and 6, and 4 and 5."
- After (6): "∠6 is interior, but on the same side of t as ∠4, the right. Alternate means opposite sides: ∠5."
- After (7 or 8): "That one is outside the two lines, an exterior angle. The interior angle at B across t from ∠4 is ∠5."
- Teach after: "Alternate interior: 3 and 6, 4 and 5."

**17. `same-side`** · reveal
- Screen: pink fades; ∠4 and ∠6 turn periwinkle, then ∠3 and ∠5.
- Learn: "∠4 and ∠6 are interior and on the same side of t: *interior angles on the same side of the transversal*. So are ∠3 and ∠5."
- Teach: "Same side, interior: 4 and 6, 3 and 5."

**18. `predict`** · guess
- Screen: all arcs fade except ∠2 and ∠6 (gold, with measures). ℓ₂ animates (`cross.turnTo`) to h₂ = 10°: ∡6 reads 55°, and the lines now meet at C, 18 units right of B: `cross.meetMark()` shows an arrow at the right edge "C: 18 units from B". Option boxes.
- Learn: "Tilted like this, ∡6 (the measure of ∠6) is 55°, less than ∡2, and the lines meet at C. If ∡6 grows to 65°, where will they meet?"
- Teach: "Tap Closer to B, Farther right or Nowhere."
- Interaction: `W.options` ids `near` ("Closer to B"), `far` ("Farther to the right"), `never` ("Nowhere"). Right: `never`. Walkthrough right `h.clickSel('[data-opt="never"]')`, wrong `h.clickSel('[data-opt="near"]')`.
- After (right): "That's the guess to test. Turn ℓ₂ yourself next and watch C."
- After (`far`): "C does run farther right as ∡6 grows. But at exactly 65°, there's no C at all. Turn ℓ₂ yourself next and see."
- After (`near`): "Turning ℓ₂ toward 65° pushes C away from B, not closer. At exactly 65°, there's no C at all. Turn it next and see."
- Teach after: "Next: turn ℓ₂ and watch C."
- (No reveal frame here: the explore that follows is the reveal. The pick stays yellow; `turn-l2`'s after-caption names it right or wrong.)

**19. `turn-l2`** · explore
- Screen: a white handle appears on ℓ₂'s right end. Live: ∡6 (gold) beside ∠6, ∡2 = 65° fixed; `cross.meetMark()`: a dot at C when it is on screen, otherwise an edge arrow with "C: n units from B" (n rounded), and the gray words "never meet" when ∡6 = 65°.
- Learn: "Drag the white handle at the right end of ℓ₂ to turn it about B. Watch where C goes. Make ∡6 exactly 65°, equal to ∡2."
- Teach: "Drag the white handle on ℓ₂ to turn it."
- Interaction: `cross.turn('l2', { range: [-30, 30], snap: 1, handleAt: 6 })` (the handle sits 6 units from B along ℓ₂). Done when ∡6 has been 65° at least once. Walkthrough `h.drag([5.163, -0.558], [5.254, -1.6])` (the handle at h₂ = 10°, dragged to h₂ = 0°).
- After (done, `predict` was `never`): "As you guessed: at 64°, C is about 183 units away; at 65°, the lines never meet; past 65°, they meet again, on the left."
- After (done, any other pick): "At 64°, C is about 183 units away. At exactly 65°, the lines never meet; past 65°, they meet again, on the left."
- Teach after: "At 65°, no meeting point."

**20. `seem`** · narration
- Screen: ℓ₂ settles at 65°; the "never meet" label pulses; a large "?" writes at the right edge.
- Learn: "So equal corresponding angles seem to make lines parallel. But “seem” isn't proof: C might be just past the edge of the screen. Let's prove it."
- Teach: "Seeing isn't proving."

**21. `suppose`** · narration
- Screen: a card: "Given: ∡2 = ∡6. Suppose: ℓ₁ and ℓ₂ are not parallel."
- Learn: "We'll argue indirectly, as in the lesson on indirect proof: suppose ∡2 = ∡6 but the lines are not parallel, and look for a contradiction."
- Teach: "Suppose: ∡2 = ∡6, not parallel."

**22. `must-meet`** · scene
- Screen: ℓ₂ redraws dashed, tilted to meet ℓ₁ at C (4.797, 1.6), labeled "C (supposed)"; ∠2 and ∠6 keep gold marks and the label "∡2 = ∡6".
- Learn: "Both lines lie in one plane. Lines in one plane that aren't parallel must meet somewhere. Say they meet at a point C."
- Teach: "Then they meet at some point C."

**23. `triangle`** · scene
- Screen: △ABC fills faintly; ∠4 (the triangle's angle at A) outlined white; ∠2 gold outside the triangle beside it.
- Learn: "Then A, B and C are corners of a triangle, △ABC. ∠4 is the triangle's own angle at A. ∠2 sits just outside it, on the same line."
- Teach: "Triangle ABC."

**24. `exterior`** · reveal
- Screen: ∠2 and ∠4 flash together along ℓ₁ (a linear pair); then ∠6 inside the triangle at B flashes gold.
- Learn: "∠2 and ∠4 form a linear pair, so ∠2 is an *exterior angle* of △ABC. ∠6, at B, is one of its two *remote interior angles*: not next to ∠2."
- Teach: "∠2 exterior; ∠6 remote interior."

**25. `bigger`** · guess
- Screen: three option boxes under the triangle.
- Learn: "In △ABC, how do ∡2 and ∡6 compare? Tap ∡2 is larger, ∡6 is larger, or They're equal."
- Teach: "Tap one of the three comparisons below."
- Interaction: `W.options` ids `two` ("∡2 is larger"), `six` ("∡6 is larger"), `same` ("They're equal"). Right: `two`. Walkthrough right `h.clickSel('[data-opt="two"]')`, wrong `h.clickSel('[data-opt="same"]')`.
- After (right): "Yes. The Exterior Angle Theorem: an exterior angle of a triangle is larger than either remote interior angle. So ∡2 > ∡6."
- After (`same`): "Equal is only what we supposed. The Exterior Angle Theorem says an exterior angle is larger than either remote interior angle: ∡2 > ∡6."
- After (`six`): "It's the other way. By the Exterior Angle Theorem, the exterior angle ∠2 is larger than the remote interior angle ∠6."
- Teach after: "Exterior Angle Theorem: ∡2 > ∡6."

**26. `contradiction`** · reveal
- Screen: "∡2 > ∡6" and "∡2 = ∡6" slide together and a gray strike crosses them; C and the triangle fade; the dashed ℓ₂ swings back to parallel and turns solid; the chevrons on ℓ₁ and ℓ₂ turn solid.
- Learn: "But we were given ∡2 = ∡6. It can't be both equal and larger: a contradiction. So the lines can't meet anywhere: ℓ₁ ∥ ℓ₂."
- Teach: "Contradiction: so ℓ₁ ∥ ℓ₂."

**27. `theorem`** · reveal
- Screen: `CH6.card`: "Corresponding Angles Test" / "If two lines form equal corresponding angles with a transversal, then the lines are parallel."
- Learn: "Proved for any two lines and any transversal, it's a theorem: the Corresponding Angles Test. One check at one crossing proves the lines never meet."
- Teach: "The Corresponding Angles Test."

**28. `alt-test`** · guess
- Screen: the card shrinks to a corner tag; ∠3 and ∠6 pink with "∡3 = ∡6" (given); ∠1, ∠2, ∠4 at A gray and tappable.
- Learn: "Suppose instead the alternate interior angles are equal: ∡3 = ∡6. Which angle at A must then equal ∠6 too? Tap ∠1, ∠2 or ∠4."
- Teach: "Tap ∠1, ∠2 or ∠4 at A."
- Interaction: `cross.pick({ ids: [1, 2, 4] })`. Right: 2. Walkthrough right `h.clickSel('[data-angle="2"]')`, wrong `h.clickSel('[data-angle="1"]')`.
- After (right): "∠2: across from ∠3, so they're vertical angles, and vertical angles are equal. Then ∡2 = ∡6, corresponding angles, so ℓ₁ ∥ ℓ₂."
- After (1): "∠1 and ∠3 form a linear pair: they add to 180°. The angle equal to ∠3 is across from it, its vertical angle: ∠2."
- After (4): "∠4 and ∠3 form a linear pair, adding to 180°. Across from ∠3 is its vertical angle, ∠2, and that one is equal to it."
- Teach after: "∡2 = ∡3 = ∡6."

**29. `alt-name`** · reveal
- Screen: card: "Alternate Interior Angles Test" / its statement.
- Learn: "A theorem that follows quickly from another is a *corollary*. This one is the Alternate Interior Angles Test."
- Teach: "The Alternate Interior Angles Test."

**30. `same-side-test`** · guess
- Screen: ∠4 and ∠6 periwinkle with "∡4 + ∡6 = 180°" (given); ∠2 gold with "?". Option boxes.
- Learn: "Now suppose the same-side interior angles ∠4 and ∠6 add to 180°. Why must ∡2 = ∡6? Tap a reason below."
- Teach: "Tap the reason ∡2 = ∡6."
- Interaction: `W.options` ids `supp` ("Both are supplements of ∠4"), `vert` ("They are vertical angles"), `alt` ("They are alternate interior angles"). Right: `supp`. Walkthrough right `h.clickSel('[data-opt="supp"]')`, wrong `h.clickSel('[data-opt="vert"]')`.
- After (right): "∠2 and ∠4 are a linear pair, adding to 180°, like ∠6 and ∠4. Supplements of the same angle are equal: ∡2 = ∡6, so ℓ₁ ∥ ℓ₂."
- After (`vert`): "Vertical angles share a vertex; ∠2 and ∠6 are at different crossings. Each adds to 180° with ∠4, and supplements of one angle are equal."
- After (`alt`): "∠2 is exterior, so it isn't alternate interior with anything. Each of ∠2 and ∠6 adds to 180° with ∠4, so they're equal."
- Teach after: "Supplements of ∠4 are equal."

**31. `same-side-name`** · reveal
- Screen: card: "Same-Side Interior Angles Test" / its statement.
- Learn: "A second corollary: if the interior angles on the same side of a transversal add to 180°, the lines are parallel. The Same-Side Interior Angles Test."
- Teach: "The Same-Side Interior Angles Test."

**32. `two-perp`** · reveal
- Screen: t turns (`cross.turnTo`, keeping the lines parallel) until it stands at 90°; white squares at A and B; card: "Two Perpendiculars Test" / "In a plane, two lines perpendicular to a third line are parallel to each other."
- Learn: "And if ℓ₁ and ℓ₂ are both perpendicular to t, then ∡2 = ∡6 = 90°, corresponding angles. So two lines perpendicular to a third are parallel."
- Teach: "The Two Perpendiculars Test."

**33. `four-lines`** · scene
- Screen: a new figure (Four lines): y and a, then c and k draw on; ∠1 and ∠2 gold; the three lines through them (y, c, a) brighten.
- Learn: "Four lines: y, a, c and k. If ∡1 = ∡2, which two lines are parallel? First find the three lines that make the two angles: y, c and a."
- Teach: "Lines y, a, c, k. Angles 1 and 2."

**34. `four-lines-answer`** · reveal
- Screen: c flashes lavender as the transversal; y and a get chevrons; "y ∥ a" writes.
- Learn: "Both angles have a side on c, so c is their transversal, and ∠1 and ∠2 are corresponding. The other two lines are parallel: y ∥ a."
- Teach: "Transversal c: so y ∥ a."

**35. `your-turn`** · guess · YOUR TURN
- Screen: the chevrons and "y ∥ a" fade; ∠1 fades; ∠3 appears gold at a∩k beside ∠2. Four option boxes.
- Learn: "Your turn. Suppose instead ∡2 = ∡3. Which two lines must be parallel? Tap one of the four pairs below."
- Teach: "Your turn: tap a pair of lines below."
- Interaction: `W.options` (`markWrong: true`) ids `ya` ("y ∥ a"), `ck` ("c ∥ k"), `yk` ("y ∥ k"), `ac` ("a ∥ c"). Right: `ck`. Walkthrough right `h.clickSel('[data-opt="ck"]')`, wrong `h.clickSel('[data-opt="ya"]')`.
- Tempting wrong answer: y ∥ a, the last answer and the pair that looks parallel.
- After (right): "c ∥ k. Both angles have a side on a, so a is the transversal now, and the angles are corresponding: the other two lines are parallel."
- After (`ya`): "y ∥ a was last time's answer, but now both angles sit on line a. Here a is the transversal, so the parallel pair is the other two: c ∥ k."
- After (`yk`): "Line y doesn't touch ∠2 or ∠3. Both angles sit on a, the transversal, so the parallel lines are the other two: c and k."
- After (`ac`): "a can't be parallel to c: they cross where ∠2 is. a is the transversal here; the parallel pair is c ∥ k."
- Teach after: "Transversal a: so c ∥ k."

**36. `resolve`** · scene · HOOK RESOLVED
- Screen: back to the top view of the two lines across the land; a third line draws across them; gold arcs at both crossings with equal measures (65° and 65°); the chevrons go solid; then the perspective view returns, the lines still closing in at the horizon, now labeled "∥".
- Learn: "Back to the two lines. No walk needed: a line across them with equal corresponding angles proves they never meet. They only look as if they meet."
- Teach: "One crossing line settles it."

**37. `takeaway`** · reveal
- Screen: `CH6.keep` lists, each with a tiny icon of its angle pair: "1. A transversal crosses two lines at two points, making 8 angles." "2. Corresponding equal → parallel." "3. Alternate interior equal → parallel." "4. Same-side interior add to 180° → parallel." "5. Two lines ⊥ a third (in a plane) → parallel."
- Learn: "What to keep: you can't prove two lines parallel by following them. Check the angles one transversal makes; any of these four tests proves it."
- Teach: "Four tests for parallel lines."

**38. `teaser`** · TEASER
- Screen: line art of a tall round bell tower, leaning, slowly tipping a little more.
- Learn: "Next: a famous tower that has leaned for 800 years. Through the point where it stands, how many lines stand perfectly upright?"
- Teach: "Next: Perpendicular Lines."

**Teacher's guide.**
- Big idea: the definition of parallel lines cannot be checked directly, because lines never end; the angles one transversal makes can. Equal corresponding angles force two lines to be parallel (proved indirectly with the Exterior Angle Theorem), and three quick corollaries give three more tests. Time: about 15–18 minutes.
- Concepts and how they are covered: *why the definition is hard to use* (`horizon`, `behind`, `above`, `walk`: lines seem to meet; no walk can finish); *transversal* (`crossing`, `transversal`, `which-transversal`: shown, named, then picked out from lines through one point or missing a line); *the eight angles, interior and exterior* (`four-angles`, `eight-angles`, `interior`); *corresponding, alternate interior, same-side interior* (`corresponding` to `same-side`, two of them found by tapping); *equal corresponding angles make parallel lines* (`predict`, `turn-l2`: the meeting point runs off to infinity at 65°; `seem` to `theorem`: the indirect proof); *the corollaries* (`alt-test` to `two-perp`, each with its key step); *finding the transversal first* (`four-lines`, `four-lines-answer`, `your-turn`).
- Examples: the two lines across the land (hook and resolve); lines m and n with candidates a, b, c; ℓ₁, ℓ₂ and t with ∡2 = 65°; the turning line (55° meets 18 units away, 64° about 183 units away, 65° never); the four lines y, a, c, k with ∡1 = ∡2 (y ∥ a) and ∡2 = ∡3 (c ∥ k).
- Where students go wrong: believing a drawing that "looks parallel"; calling a line through the crossing point of two lines a transversal; mixing up corresponding and alternate interior angles (corresponding: the same spot at each crossing; alternate: opposite sides of t, both inside); thinking same-side interior angles are equal (they add to 180°); naming the parallel pair before finding which line is the transversal (the tempting y ∥ a); thinking the tests need the lines to be drawn parallel first.
- Background for the teacher: the drawing in `must-meet` cannot be accurate, since it pictures a supposition that turns out impossible; this is normal in indirect proofs. The proof covers lines meeting on the side where ∠2 is exterior; if they met on the other side, ∠6's linear-pair partner is exterior and ∠2's vertical angle is a remote interior angle, and the same argument applies (not shown to students). Extra problems from the lesson: in △WRL with A on WR, B on RL and E on WL, if ∡ABE = ∡BEL then AB ∥ WL (alternate interior, transversal BE); if ∠W and ∠WEB are supplementary then WR ∥ EB (same-side interior, transversal WE); if ∡R = ∡EBL then RW ∥ BE (corresponding, transversal RL). The folding chair: two legs of different lengths, joined at their midpoints M, cross like an X; BM = MF and CM = ME with vertical angles at M give △BMC ≅ △FME (SAS), so ∡MBC = ∡MFE, alternate interior angles of the seat BC and the floor EF with transversal BF: the seat is parallel to the floor whatever the legs' lengths.

---

### 3.2 `06-2-perpendicular-lines` — "Perpendicular Lines"

**From the source.**
- Opening scene: the Leaning Tower of Pisa, standing about 800 years and leaning a little more every year; built with a shallow foundation on sandy ground, it began to tip before it was finished. One man tried to straighten it with a rope around the tower pulled by his car; he drove off and left his bumper behind. In geometry terms: the tower is not perpendicular to the ground. A figure shows the ground as line ℓ and many positions of the tower as segments from one point P; only one is perpendicular.
- Text: through a point on a line there is exactly one perpendicular (in a plane), proved with the Protractor Postulate (exactly one ray at 90°); through a point not on a line there is exactly one perpendicular, proved in two parts: at least one (copy ∠PAB below the line, mark AQ = AP with the Ruler Postulate, draw PQ meeting the line at D, △APD ≅ △AQD by SAS, so the equal angles at D form a linear pair and are right angles) and no more than one (indirectly: two perpendiculars through P would be parallel, yet they meet at P). The two constructions: the perpendicular through a point on a line (an arc around P cuts the line at A and B; equal arcs from A and B cross at C; CP is the perpendicular bisector of AB because P and C are each as far from A as from B) and through a point not on the line (the same steps; C may be on either side).
- Problems used: the wheel on its axle, whose line is perpendicular to every spoke (in space there are infinitely many perpendiculars through one point of a line; in a plane, one); constructing perpendiculars to line BY through B and through A, and what relation the two lines have (parallel); "at least one" and "no more than one" statements about a point on a line and a point off it.
- Guide only: the triangle SEA with SE = 10 cm, SA = 9 cm, EA = 8 cm and the perpendiculars from its corners to the opposite sides (S, across from the shortest side, is farthest from its side, about 8.55 cm; A, across from the longest, closest, about 6.84 cm); perpendiculars to OP at P and to ON at N meeting at D (∠O and ∠PDN look supplementary); the rowboat whose two sight lines, to the dock and to a fishing spot, stay perpendicular (its path is a half circle).
- Not used: the figure with N, A, O, C, E (lost), the cartoon. Whether A in the BY problem lies on line BY is not stated: A is drawn off the line, so both constructions are used (section 5).

**Colors.** Ground ℓ and lines white; tower and its positions gray, the learner's turned tower white; the tower's angle with the ground gold (∡ on the right of the foot); ∡PAB and its copy ∡QAD gold; AP = AQ white single ticks; compass marks muted gray; protractor numbers teal; right-angle squares white.

**World.**
- Pisa: ground y = 0 from x = −6.5 to 6.5 with sand stipple below; P (0, 0); the tower a round eight-story shaft 1.1 wide and 4.6 tall, arcades as short arcs, leaning 5° (axis heading 95°); box [−6.5, −1, 6.5, 5.6]. Car (`rope`): a small sedan outline at (4.5, 0.4) with a rope from its rear to the tower's fifth floor.
- Positions: gray segments from P, length 4.2, at headings 60°, 75°, 90°, 105°, 120°.
- Tower explore: `AN.fan` at P, one ray `tw` (length 4.4, no arrow), numbering `{ base: 0, dir: 1 }`, `drag('tw', { range: [55, 125], snap: 1 })`, start 96; the gold arc between ℓ's right half and the ray, labeled with its measure.
- Wheel: axle a horizontal line through hub H (0, 0) from x = −5.5 to 5.5 with arrowheads; the wheel an upright ellipse centered at H (rx 0.9, ry 2.6) with 8 spokes; box [−6, −3.2, 6, 3.2].
- Off the line: ℓ y = 0 (x from −6.5 to 6.5); P (0.6, 3); slider F on ℓ for x in [−5, 5], snap 0.1, start x = −3 (∡ at F then 39.8°); the gold arc at F between F→P and ℓ's right half; box [−6.5, −1.2, 6.5, 4.2].
- Proof: A (−3, 0), B (4, 0) on ℓ; ∡PAB = 39.8°; ray AC heading −39.8°; Q (0.6, −3); D (0.6, 0); box [−6.5, −3.8, 6.5, 4].
- Construction on the line: P (0, 0); first arc radius 2 gives A (−2, 0) and B (2, 0); arcs radius 3.2 from A and B cross at C (0, 2.498); box [−5, −1.2, 5, 3.6].
- Construction off the line: P (0.5, 2.5); arc radius 3.2 gives A (−1.497, 0) and B (2.497, 0); arcs radius 2.8 from A and B cross below at C (0.5, −1.962); box [−5, −2.8, 5, 3.6].
- Your turn: line BY with B (−3, 0), Y (4, 0) (arrowheads); A (2, 2.2) above it; perpendiculars x = −3 and x = 2; box [−6, −2, 6, 3.6].

**Beats.**

**2. `tower`** · scene · HOOK
- Screen: the ground and sand stipple draw on; the tower draws floor by floor from the bottom, already leaning.
- Learn: "This bell tower in Pisa, Italy, has stood for about 800 years. Built on a shallow base in soft, sandy ground, it began to lean before it was done."
- Teach: "The Leaning Tower of Pisa."

**3. `rope`** · scene
- Screen: a small car drives in; a rope runs from its back to the tower; the car pulls away, the rope goes taut, the bumper pops off and stays on the rope as the car drives off screen; the tower doesn't move.
- Learn: "For centuries it leaned a little more each year. One man tied a rope to it and drove off in his car to pull it straight. He left without his bumper."
- Teach: "A rope, a car, and a lost bumper."

**4. `ground-line`** · scene
- Screen: the car and rope fade; the tower thins into a white segment from P along its axis; "ℓ" labels the ground, "P" the foot.
- Learn: "In geometry terms: the ground is a line, ℓ, and the tower stands on it at point P. The trouble is the angle between the tower and the ground."
- Teach: "Ground: line ℓ. Tower: from point P."

**5. `positions`** · scene
- Screen: five gray segments fan out from P one after another (Positions); the tower's own segment stays white.
- Learn: "The tower could have stood in many positions, every one starting at P. Each makes some angle with the ground."
- Teach: "Many positions, all from P."

**6. `how-many`** · guess
- Screen: four option boxes under the figure.
- Learn: "How many lines through P are perpendicular to ℓ, meeting it at a right angle? Tap None, Exactly one, Two or Many below."
- Teach: "Tap None, Exactly one, Two or Many."
- Interaction: `W.options` ids `none` ("None"), `one` ("Exactly one"), `two` ("Two"), `many` ("Many"). Right: `one`. Walkthrough right `h.clickSel('[data-opt="one"]')`, wrong `h.clickSel('[data-opt="many"]')`.
- After (right): "Exactly one: straight up from P. Every other position tips one way or the other, making more or less than 90°."
- After (`many`): "Each tilted position makes more or less than 90° with the ground. Only one direction makes exactly 90°: straight up."
- After (`two`): "Straight up and straight down from P are two halves of one line. Every other line through P tilts: exactly one is perpendicular."
- After (`none`): "There is one: the line straight up from P makes 90° on both sides. Every other line tilts."
- Teach after: "Exactly one perpendicular through P."

**7. `turn-tower`** · explore
- Screen: the gray positions fade; a white ray from P with a white handle at its tip; the gold arc and measure at P on the right side.
- Learn: "Drag the white handle at the top of the tower to turn it about P. The gold number is its angle with the ground. Find where it reads 90°."
- Teach: "Drag the white handle to turn the tower."
- Interaction: `fan.drag('tw', { range: [55, 125], snap: 1 })`. Done when the ray has been at 90°. Walkthrough `h.drag(AN.polar([0,0], 4.4, 96), AN.polar([0,0], 4.4, 90))`.
- After (done): "Only at 90° does the tower stand square to the ground, and then the angle on its other side is 90° too."
- Teach after: "Only one position reads 90°."

**8. `why-one`** · reveal
- Screen: a half protractor slides onto P, its 0 along ℓ's right half; teal 0 and 90; the ray at 90 turns white with a white square.
- Learn: "Why only one? Put a protractor on P, 0 along ℓ. The Protractor Postulate gives exactly one ray for each number, so exactly one ray at 90."
- Teach: "The Protractor Postulate: one ray at 90."

**9. `theorem-on`** · reveal
- Screen: the protractor fades; `CH6.card`: "Perpendicular Through a Point on a Line" / "In a plane, through a point on a line there is exactly one line perpendicular to the line."
- Learn: "That ray and its opposite ray make one line. A theorem: in a plane, through a point on a line, there is exactly one line perpendicular to the line."
- Teach: "Perpendicular through a point on a line."

**10. `wheel`** · scene
- Screen: the card shrinks to a corner tag; the wheel and axle draw on (Wheel); the hub H labeled; one spoke at a time flashes with a small square where it meets the axle.
- Learn: "Why “in a plane”? Here is a wheel on its axle, not lying flat on the page. Every spoke meets the axle line at the hub, at a right angle."
- Teach: "A wheel on its axle."

**11. `spokes`** · guess
- Screen: three option boxes.
- Learn: "Count lines in space, not just on the page: how many lines through the hub are perpendicular to the axle? Tap One, Eight or Infinitely many."
- Teach: "Tap One, Eight or Infinitely many."
- Interaction: `W.options` ids `one` ("One"), `eight` ("Eight, one per spoke"), `inf` ("Infinitely many"). Right: `inf`. Walkthrough right `h.clickSel('[data-opt="inf"]')`, wrong `h.clickSel('[data-opt="eight"]')`.
- After (right): "Infinitely many: a spoke could point any way around the hub, square to the axle. That's why the theorem says “in a plane”: there, just one."
- After (`eight`): "Eight are drawn, but a spoke could point any way around the hub, square to the axle: infinitely many. In one plane, just one."
- After (`one`): "In one flat plane, yes, one. But in space, every spoke is its own perpendicular through the hub, and there's room for infinitely many."
- Teach after: "In space: infinitely many."
- Then: the wheel spins once; a dashed plane outline through the hub shows where all the perpendiculars lie.

**12. `off-line`** · scene
- Screen: the wheel fades; line ℓ draws; P (0.6, 3) appears above it.
- Learn: "Back to a flat plane. Now move the point off the line: P sits above ℓ. How many lines through P are perpendicular to ℓ?"
- Teach: "Point P is off line ℓ."

**13. `off-guess`** · guess
- Screen: four option boxes.
- Learn: "Through P, how many lines are perpendicular to ℓ? Tap None, Exactly one, Two or Many below."
- Teach: "Tap None, Exactly one, Two or Many."
- Interaction: `W.options` ids `none`, `one`, `two`, `many` (texts as in `how-many`). Right: `one`. Walkthrough right `h.clickSel('[data-opt="one"]')`, wrong `h.clickSel('[data-opt="two"]')`.
- After (right): "Exactly one, it seems. Check it next: slide a point along ℓ and watch the angle."
- After (`many`): "A line through P that tilts meets ℓ at an angle other than 90°. Slide a point along ℓ next and watch: 90° comes only once."
- After (`two`): "Try it next: slide a point along ℓ and watch the angle there. It passes 90° only once."
- After (`none`): "There is one. Slide a point along ℓ next and watch the angle there reach 90°."
- Teach after: "Next: slide a point along ℓ."

**14. `slide-foot`** · explore
- Screen: `CH6.slider` on ℓ: a white dot F at x = −3 with label F; segment PF white; the gold arc at F with its measure (∡ between F→P and ℓ's right half).
- Learn: "Slide the white dot F along ℓ. The gold angle at F changes as it goes. Find the one spot where PF meets ℓ at a right angle."
- Teach: "Drag the white dot F along line ℓ."
- Interaction: `CH6.slider(scene, [-5, 0], [5, 0], { snap: 0.1, start: [-3, 0], id: 'F' })`. Done when F has been at x = 0.6 (∡ = 90°). Walkthrough `h.drag([-3, 0], [0.6, 0])`.
- After (done): "Left of that spot the angle is under 90°; right of it, over 90°. It passes 90° just once, where F sits right under P."
- Teach after: "One spot gives 90°."

**15. `two-halves`** · narration
- Screen: two boxes write under the figure: "at least one" and "no more than one", joined by "+" and "= exactly one".
- Learn: "It looks like exactly one. Proving “exactly one” takes two parts: there is at least one, and there is no more than one."
- Teach: "Exactly one = at least one + at most one."

**16. `copy-angle`** · scene
- Screen: the "at least one" box glows; points A (−3, 0) and B (4, 0) appear on ℓ; line AP draws; ∠PAB gold; a ray from A below ℓ (ray AC) draws with an equal gold angle ∠CAB.
- Learn: "At least one: pick points A and B on ℓ and draw line AP. Below ℓ, draw ray AC making the same angle with ℓ: ∡CAB = ∡PAB."
- Teach: "Copy angle PAB below line ℓ."

**17. `copy-length`** · scene
- Screen: a white tick on AP; a point slides down ray AC and stops at Q; a white tick on AQ.
- Learn: "On ray AC, mark point Q so that AQ = AP. The Ruler Postulate lets us measure off any length along a ray."
- Teach: "Mark Q with AQ = AP."

**18. `draw-pq`** · scene
- Screen: segment PQ draws from P down to Q; where it crosses ℓ, dot D appears.
- Learn: "Draw segment PQ. P is above ℓ and Q below, so PQ must cross ℓ. Call the crossing point D."
- Teach: "PQ crosses ℓ at D."

**19. `sas`** · guess
- Screen: △APD and △AQD outline in turn; side AD flashes (shared); three option boxes.
- Learn: "△APD and △AQD share side AD. AP = AQ, and their angles at A are equal. Why are they congruent? Tap SAS, ASA or SSS."
- Teach: "Tap SAS, ASA or SSS."
- Interaction: `W.options` ids `sas` ("SAS"), `asa` ("ASA"), `sss` ("SSS"). Right: `sas`. Walkthrough right `h.clickSel('[data-opt="sas"]')`, wrong `h.clickSel('[data-opt="asa"]')`.
- After (right): "SAS: two sides, AP = AQ and AD = AD, and the angle between them, at A. So △APD ≅ △AQD."
- After (`asa`): "ASA needs two pairs of angles; we know one, at A, between two pairs of equal sides. That's SAS: △APD ≅ △AQD."
- After (`sss`): "SSS needs all three sides, but we don't know PD = QD yet. Two sides and the angle between them: SAS."
- Teach after: "SAS: △APD ≅ △AQD."

**20. `right-at-d`** · reveal
- Screen: the angles at D, ∠ADP and ∠ADQ, flash together; "equal" writes; then they flash as a pair along PQ; both become white squares.
- Learn: "So ∡ADP = ∡ADQ, matching parts. They also form a linear pair, adding to 180°. Equal angles adding to 180° are 90° each: PQ ⊥ ℓ."
- Teach: "An equal linear pair: two right angles."

**21. `no-more`** · guess
- Screen: the "no more than one" box glows; the proof figure fades except P and ℓ; two dashed lines from P meet ℓ at D₁ and D₂, each with a dashed square, labeled "suppose". Three option boxes.
- Learn: "No more than one: suppose two lines through P were both perpendicular to ℓ. What does the Two Perpendiculars Test say about them? Tap one."
- Teach: "Tap what the test says about them."
- Interaction: `W.options` ids `par` ("They are parallel"), `perp` ("They are perpendicular"), `same` ("They are the same line"). Right: `par`. Walkthrough right `h.clickSel('[data-opt="par"]')`, wrong `h.clickSel('[data-opt="perp"]')`.
- After (right): "Two lines perpendicular to a third line, in a plane, are parallel. So these two lines would never meet."
- After (`perp`): "Each is perpendicular to ℓ, not to the other. The test says two lines perpendicular to the same line are parallel."
- After (`same`): "That's where this is heading, but the test itself says: two lines perpendicular to the same line are parallel."
- Teach after: "The test: they'd be parallel."

**22. `contradiction-p`** · reveal
- Screen: chevrons appear on the two dashed lines, then P pulses where they cross; a gray strike; one dashed line fades.
- Learn: "Parallel lines never meet. But both lines pass through P: they do meet. A contradiction, so there's no more than one perpendicular through P."
- Teach: "Both pass through P: contradiction."

**23. `theorem-off`** · reveal
- Screen: the two boxes merge into "exactly one"; card: "Perpendicular Through a Point off a Line" / "Through a point not on a line, there is exactly one line perpendicular to the line."
- Learn: "Both parts are proved: through a point not on a line, there is exactly one line perpendicular to the line."
- Teach: "Perpendicular through a point off a line."

**24. `tools`** · scene
- Screen: a compass glyph and a straightedge (a plain ruler without marks) draw on beside a fresh line ℓ with P on it.
- Learn: "Now to draw these perpendiculars with two tools from our first lesson: a straightedge, which draws lines, and a compass, which draws circles."
- Teach: "Compass and straightedge."

**25. `on-arc1`** · scene
- Screen: (Construction on the line) `CH6.compass().arc` around P, radius 2, swings across ℓ on both sides; A and B mark where it crosses; two short gray ticks show PA = PB.
- Learn: "P is on ℓ. Swing an arc around P that crosses ℓ twice, at A and B. Every point of the arc is equally far from P, so PA = PB."
- Teach: "An arc around P cuts ℓ at A and B."

**26. `on-arc2`** · scene
- Screen: the compass opens wider (radius 3.2) and swings an arc from A above ℓ, then the same arc from B; they cross at C (dot and label).
- Learn: "Open the compass wider and keep it fixed. Swing equal arcs from A and from B; they cross at C. So C, too, is as far from A as from B."
- Teach: "Equal arcs from A and B cross at C."

**27. `on-why`** · guess
- Screen: the straightedge draws line CP; two option boxes.
- Learn: "Draw line CP. Why must it be perpendicular to ℓ? Tap a reason below."
- Teach: "Tap the reason CP ⊥ ℓ."
- Interaction: `W.options` ids `eq` ("P and C are equally far from A and B"), `look` ("CP looks straight up"). Right: `eq`. Walkthrough right `h.clickSel('[data-opt="eq"]')`, wrong `h.clickSel('[data-opt="look"]')`.
- After (right): "Two points, each as far from A as from B, fix the perpendicular bisector of AB: the line ⊥ AB through its middle. That's CP."
- After (`look`): "Looks can't prove a right angle. P and C are each as far from A as from B, so CP is the perpendicular bisector of AB."
- Teach after: "CP is the perpendicular bisector of AB."

**28. `off-arc1`** · scene
- Screen: (Construction off the line) fresh ℓ with P above it; an arc around P (radius 3.2) crosses ℓ at A and B.
- Learn: "With P off the line, the same moves work. Swing an arc around P that crosses ℓ at two points, A and B. Again PA = PB."
- Teach: "An arc around P cuts ℓ at A and B."

**29. `off-arc2`** · scene
- Screen: equal arcs (radius 2.8) from A and B cross at C below ℓ; the straightedge draws line PC; a white square where it meets ℓ.
- Learn: "Equal arcs from A and B cross at C, here below ℓ (above works too). P and C are each as far from A as from B, so PC ⊥ ℓ."
- Teach: "Equal arcs cross at C. Draw line PC."

**30. `your-turn`** · guess · YOUR TURN
- Screen: (Your turn) line BY with A above it; the two constructions run quickly (one through B on the line, one through A off it) and leave two white lines, each with a square at BY. Three option boxes.
- Learn: "Your turn. One line is drawn through B, one through A, each perpendicular to line BY. How are the two lines related? Tap one below."
- Teach: "Your turn: tap how the two lines relate."
- Interaction: `W.options` (`markWrong: true`) ids `par` ("They are parallel"), `perp` ("They are perpendicular"), `meet` ("They meet above BY"). Right: `par`. Walkthrough right `h.clickSel('[data-opt="par"]')`, wrong `h.clickSel('[data-opt="perp"]')`.
- Tempting wrong answer: perpendicular, because both were drawn as perpendiculars.
- After (right): "Parallel. Both are perpendicular to BY, and in a plane two lines perpendicular to a third line are parallel."
- After (`perp`): "Each was drawn perpendicular to BY, not to each other. Two lines perpendicular to the same line, in a plane, are parallel."
- After (`meet`): "To meet, they'd have to lean toward each other. Both stand square on BY, so by the Two Perpendiculars Test they're parallel."
- Teach after: "Both ⊥ BY: parallel."

**31. `resolve`** · scene · HOOK RESOLVED
- Screen: back to the tower on its ground line; the one perpendicular through P draws dashed white, with a square; the tower's axis gold beside it, leaning off it.
- Learn: "Back to Pisa. Through the tower's foot there is exactly one upright line, and the tower isn't on it. For centuries, it tipped farther from it."
- Teach: "Exactly one upright line through P."

**32. `takeaway`** · reveal
- Screen: `CH6.keep`: "1. In a plane, through a point on a line: exactly one perpendicular." "2. Through a point off a line: exactly one perpendicular." "3. In space, a line has infinitely many perpendiculars through one point." "4. Construct either one with an arc around P and two equal arcs."
- Learn: "What to keep: through any point, on a line or off it, there is exactly one perpendicular to the line in a plane, and compass arcs can draw it."
- Teach: "One perpendicular through any point."

**33. `teaser`** · TEASER
- Screen: line ℓ and a point P above it; lines through P turn slowly, each meeting ℓ somewhere.
- Learn: "Next: through a point off a line, how many lines never meet it? Mathematicians argued about this for over 2,000 years."
- Teach: "Next: The Parallel Postulate."

**Teacher's guide.**
- Big idea: through any point, on a line or off it, exactly one line in the plane is perpendicular to the line. "Exactly one" is proved in two parts, at least one and no more than one, and the perpendicular can be constructed with compass and straightedge. Time: about 15–18 minutes.
- Concepts and how they are covered: *one perpendicular through a point on a line* (`positions` to `theorem-on`: guessed, found by turning the tower, justified with the Protractor Postulate); *why "in a plane"* (`wheel`, `spokes`); *one perpendicular through a point off a line* (`off-line` to `theorem-off`: guessed, explored with a sliding foot, then the two-part proof with SAS and the Two Perpendiculars Test); *the two constructions* (`tools` to `off-arc2`, justified by the perpendicular bisector fact); *two perpendiculars to one line are parallel* (`your-turn`).
- Examples: the tower in Pisa, its rope and lost bumper; the wheel and axle; P 3 units above ℓ with A and B on ℓ; the constructions on and off the line; perpendiculars to BY through B and A.
- Where students go wrong: thinking "straight up" and "straight down" are two perpendiculars; forgetting "in a plane" (in space there are infinitely many); thinking "exactly one" needs only one argument; trusting that a constructed line "looks" perpendicular instead of giving the reason; changing the compass opening between the two equal arcs; answering "perpendicular" for two lines both drawn perpendicular to a third.
- Background for the teacher: the tower's lean grew for centuries; between 1990 and 2001 engineers removed soil from under its high side and reduced the lean by about 40 cm, and it is now considered stable for centuries. The construction justifications use the fact, proved with the constructions earlier in the course, that two points each equidistant from the endpoints of a segment determine its perpendicular bisector. Further problems from the lesson: the triangle SEA with sides 10, 9 and 8 cm: its perpendiculars from the corners measure about 8.55 cm (from S), 7.60 cm (from E) and 6.84 cm (from A), so the corner across from the shortest side is farthest from its side; its angles are about 49°, 59° and 72°. Perpendiculars to the sides of an angle O, drawn at points P and N of its sides, meet at D with ∠O and ∠PDN supplementary (proved once the angle sum of a quadrilateral is known). Two rowers who keep their sight lines to the dock and to a fishing spot perpendicular travel along a half circle with the dock and the spot at its ends.

---

### 3.3 `06-3-the-parallel-postulate` — "The Parallel Postulate"

**From the source.**
- Opening scene: one of the most famous problems in geometry, which aggravated mathematicians before the 1800s: through a point P not on line ℓ, how many lines can be drawn parallel to ℓ? The perpendicular question was settled in the last lesson by proving "at least one" and then "no more than one"; the same plan seems reasonable here.
- Text: at least one parallel is easy (drop the perpendicular from P to ℓ, then draw the perpendicular to it at P: two lines perpendicular to a third are parallel); no more than one cannot be proved from the postulates and theorems so far, so it is assumed: the Parallel Postulate. A footnote: it took more than 2,000 years to realize this, and assuming more than one parallel leads to a non-Euclidean geometry, studied later in the course. Construction: the parallel through P by copying a corresponding angle at P (line PA as transversal). Theorem: in a plane, two lines parallel to a third are parallel to each other (proved indirectly with the postulate, in the problems).
- Problems used: the indirect proof of that theorem (if the two lines met at a point, that point would have two parallels to the third line); a ∥ b and line c crosses a at P: must c cross b? (yes); stating the postulate; the construction of a parallel by a corresponding angle.
- Guide only: a student's construction with four equal arcs (an arc around A cuts ℓ at B; an equal arc around B cuts ℓ at C; equal arcs around A and C cross at D; AD ∥ ℓ, because ABCD has four equal sides and its triangles are congruent); the problems on definitions and converses (a definition's converse is true; a theorem's converse need not be: vertical angles), which 6.4 uses on screen.
- Not used: the cartoon (illegible in the text copy).

**Colors.** ℓ, P and the parallel m white; the perpendicular PD periwinkle; the second, tilting line n pink; distances along ℓ to where n meets it teal; line PA lavender; ∠1 and its copy ∠2 gold; compass marks gray; lines a, b, c white.

**World.**
- Puzzle: ℓ y = 0 from x = −6.5 to 6.5; P (0, 2); D (0, 0); m y = 2; box [−6.5, −1, 6.5, 3.6].
- Tilting n: `CH6.cross` with A = P (line 1 = n, heading θ), B = D (line 2 = ℓ, heading 0), t = PD (heading 90°, drawn periwinkle and named ''), all angle arcs hidden; `turn('l1', { range: [-30, 30], snap: 1, handleAt: 4 })`, start θ = 12°. Where n meets ℓ: 2 / tan θ units from D (θ = 12°: 9.4; 1°: 114.6; 0.1°: 1,145.9; 0.001°: 114,591.6).
- Construction: P (0.8, 2.2), A (−1.2, 0) on ℓ; line PA heading 47.7°; ∠1 at A between ray AP and ℓ's right half (47.7°); ∠2 at P between the ray of line AP beyond P and m's right half; compass radius 1 at A and at P; box [−6, −1.2, 6, 4.2].
- Third line: c y = 0, a y = 1.6, b y = −1.4, x from −6 to 6; supposed meeting X (3.2, 0.2) with a dashed at heading 4° and b dashed at −4°; box [−6, −2.4, 6, 2.6].
- Your turn: a y = 1.4, b y = −1.4; c through P (−1.2, 1.4) at heading −62°, crossing b at (0.289, −1.4); box [−6, −2.6, 6, 2.6].

**Beats.**

**2. `puzzle`** · scene · HOOK
- Screen: ℓ draws (arrowheads); P appears above it with its label.
- Learn: "A line ℓ and a point P not on it. Through P, how many lines can be drawn that never meet ℓ? This question troubled mathematicians for 2,000 years."
- Teach: "Line ℓ and a point P off it."

**3. `guess-count`** · guess (held)
- Screen: four option boxes.
- Learn: "Make your guess now; we'll come back to it. Through P, how many lines never meet ℓ? Tap None, Exactly one, Two or Many."
- Teach: "Tap None, Exactly one, Two or Many."
- Interaction: `W.options` ids `none` ("None"), `one` ("Exactly one"), `two` ("Two"), `many` ("Many"). Held: no reveal here; the pick is stored and judged in `postulate` (right: `one`). Walkthrough right `h.clickSel('[data-opt="one"]')`, wrong `h.clickSel('[data-opt="many"]')`.
- After (any): "Your guess stays here. Let's see what can be proved."
- Teach after: "Guess saved."

**4. `recall-perp`** · scene
- Screen: the options shrink to a row of small tags with the yellow pick; the perpendicular PD draws (periwinkle) with a white square at D; two boxes "at least one" and "no more than one" flash beside it.
- Learn: "Last lesson asked the same about perpendiculars. Exactly one passes through P, proved in two parts: at least one, and no more than one."
- Teach: "Perpendiculars: proved in two parts."

**5. `plan`** · narration
- Screen: the two boxes rewrite: "at least one parallel" and "no more than one parallel".
- Learn: "So the plan for parallels looks the same: show at least one line through P is parallel to ℓ, then show no more than one is."
- Teach: "Plan: at least one, then no more."

**6. `step-perp`** · scene
- Screen: "at least one parallel" glows; the perpendicular PD (already drawn) flashes; D labeled.
- Learn: "At least one: start with the one line through P perpendicular to ℓ. It meets ℓ at a point D."
- Teach: "Step 1: the perpendicular PD."

**7. `step-perp2`** · scene
- Screen: at P, line m draws perpendicular to PD (white, arrowheads), with a white square at P.
- Learn: "Next, at P, draw line m perpendicular to line PD. P is on line PD, so this is the one perpendicular through a point on a line."
- Teach: "Step 2: line m ⊥ PD at P."

**8. `why-parallel`** · guess
- Screen: three option boxes.
- Learn: "Are m and ℓ parallel? Why? Tap a reason below."
- Teach: "Tap the reason m ∥ ℓ."
- Interaction: `W.options` ids `two` ("Both are ⊥ to line PD"), `look` ("They look evenly spaced"), `nope` ("They aren't parallel"). Right: `two`. Walkthrough right `h.clickSel('[data-opt="two"]')`, wrong `h.clickSel('[data-opt="look"]')`.
- After (right): "Yes: m and ℓ are both perpendicular to PD, and two lines perpendicular to a third are parallel. So m ∥ ℓ."
- After (`look`): "Looks can't show that lines never meet far away. The reason: m and ℓ are both ⊥ PD, and two such lines are parallel."
- After (`nope`): "They are: m and ℓ are both perpendicular to line PD, and two lines perpendicular to a third line are parallel."
- Teach after: "Both ⊥ PD: m ∥ ℓ."

**9. `at-least`** · reveal
- Screen: chevrons on m and ℓ; the "at least one" box gets a white check stroke (not green: it is a step done, not a judged answer).
- Learn: "So through P there is at least one parallel to ℓ. Half the plan is done. Now: can a second line through P also miss ℓ?"
- Teach: "At least one parallel: done."

**10. `second-line`** · explore
- Screen: a pink line n through P at 12° to m, with a white handle 4 units from P; where n meets ℓ, a dot, or an edge arrow with the teal distance from D ("meets ℓ 9.4 units from D").
- Learn: "Drag the white handle on the pink line n to turn it about P. Tip it closer and closer to m. Does it still meet ℓ? Watch the teal distance."
- Teach: "Drag the white handle on the pink line n."
- Interaction: `cross.turn('l1', …)`. Done when n has been at 1° (or −1°) from m. Walkthrough `h.drag(AN.polar([0, 2], 4, 12), AN.polar([0, 2], 4, 1))`.
- After (done): "Tipped 1°, n still meets ℓ, about 115 units from D. The smaller the tip, the farther away they meet."
- Teach after: "Small tips meet far away."

**11. `tiny-tilt`** · narration
- Screen: the teal readout counts up as n tips to 0.1° (1,146 units), then the caption's 0.001°; the camera pulls back and the figure shrinks to a dot.
- Learn: "Tip n by 0.001°, and it still meets ℓ, over 100,000 units away. No drawing could tell that line from one that never meets ℓ."
- Teach: "Drawings can't settle it."

**12. `try-prove`** · narration
- Screen: n set back to 4°; it turns dashed and labeled "suppose: n never meets ℓ"; the "no more than one" box glows.
- Learn: "So we need a proof that no second line through P misses ℓ. As before: suppose one does, and hunt for a contradiction."
- Teach: "Suppose a second parallel through P."

**13. `confess`** · reveal · CONFESSION
- Screen: the "no more than one" box dims to gray; the dashed n stays; the words "no contradiction" write in gray.
- Learn: "I have to confess: that plan can't work. From the postulates and theorems we have, no contradiction can ever be found. That half can't be proved."
- Teach: "The second half can't be proved."

**14. `history`** · narration
- Screen: a timeline: "about 300 B.C.: stated" at the left, a long gray bar of attempts, "1800s: other geometries" at the right.
- Learn: "Mathematicians tried to prove it for 2,000 years. In the 1800s they saw why they failed: assume more than one parallel, and no contradiction comes."
- Teach: "2,000 years of trying."

**15. `postulate-word`** · narration
- Screen: the timeline fades; the words "postulate: agreed, not proved" write.
- Learn: "Recall: a *postulate* is a statement we agree to accept without proof. If we want “exactly one parallel”, we have to agree to it."
- Teach: "So we assume it."

**16. `postulate`** · reveal (judges the held guess)
- Screen: `CH6.card`: "The Parallel Postulate" / "Through a point not on a line, there is exactly one line parallel to the line." The `guess-count` options rebuild from the stored pick, lock and reveal `one` (blue frame; ✓ if the pick was `one`); the dashed n fades; m stays.
- Learn (pick `one`): "This is the Parallel Postulate. You guessed exactly one: right, and now you know it's an agreement, not a proof."
- Learn (`many` or `two`): "This is the Parallel Postulate: exactly one. You guessed more. In some geometries that's true; in ours, we agree on one."
- Learn (`none`): "This is the Parallel Postulate: exactly one. There's never none: we built one from two perpendiculars."
- Teach: "The Parallel Postulate."

**17. `construct-intro`** · scene
- Screen: (Construction) a fresh ℓ and P; point A on ℓ; line PA draws lavender.
- Learn: "To draw the parallel, pick any point A on ℓ and draw line PA. It will be a transversal of ℓ and the parallel we want."
- Teach: "Pick A on ℓ. Draw line PA."

**18. `angle-1`** · scene
- Screen: ∠1 at A, between ray AP and ℓ's right half, gold, labeled 1.
- Learn: "Call one of the angles at A ∠1: the one between line PA and ℓ, above ℓ and to the right of PA."
- Teach: "∠1 at A."

**19. `copy`** · scene
- Screen: `CH6.compass`: an arc around A crosses both sides of ∠1; the same arc around P; the compass measures the chord of ∠1 and swings it from P's arc; the crossing fixes a ray from P; the straightedge extends it into line m (white); ∠2 at P gold, labeled 2.
- Learn: "At P, copy ∠1 in the same spot: on the side of P away from A, right of line PA. Call the copy ∠2 and extend its side into line m."
- Teach: "Copy ∠1 at P as ∠2. Draw line m."

**20. `copy-why`** · guess
- Screen: three option boxes.
- Learn: "Why is m parallel to ℓ? Tap a reason below."
- Teach: "Tap the reason m ∥ ℓ."
- Interaction: `W.options` ids `corr` ("Corresponding Angles Test"), `alt` ("Alternate Interior Angles Test"), `post` ("The Parallel Postulate"). Right: `corr`. Walkthrough right `h.clickSel('[data-opt="corr"]')`, wrong `h.clickSel('[data-opt="post"]')`.
- After (right): "∠1 and ∠2 sit in the same spot at their crossings: corresponding, and equal. By the Corresponding Angles Test, m ∥ ℓ."
- After (`post`): "The postulate says there's only one parallel through P; it doesn't say which line it is. Equal corresponding angles prove m is."
- After (`alt`): "∠1 and ∠2 are in the same spot at each crossing: corresponding, not alternate. The Corresponding Angles Test gives m ∥ ℓ."
- Teach after: "Corresponding angles: m ∥ ℓ."

**21. `third-line`** · scene
- Screen: (Third line) lines a, c, b draw, top to bottom; chevrons on a and c, then on b and c (in a second size).
- Learn: "One more consequence. Lines a and b are each parallel to a third line, c. Are a and b parallel to each other?"
- Teach: "a ∥ c and b ∥ c."

**22. `third-guess`** · guess
- Screen: three option boxes.
- Learn: "Must a and b be parallel to each other? Tap Yes, No, or Only if c is between them."
- Teach: "Tap Yes, No or Only if c is between."
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"), `between` ("Only if c is between them"). Right: `yes`. Walkthrough right `h.clickSel('[data-opt="yes"]')`, wrong `h.clickSel('[data-opt="between"]')`.
- After (right): "Yes. Next: why, using the Parallel Postulate."
- After (`between`): "c can be anywhere: above, below or between. Next: why a and b must be parallel wherever c is."
- After (`no`): "They must be. Next: why, using the Parallel Postulate."
- Teach after: "Next: why."

**23. `third-proof`** · reveal
- Screen: a and b redraw dashed, tilted to meet at X, labeled "suppose"; X pulses; both dashed lines flash with c's chevrons; a gray strike; a and b return to parallel.
- Learn: "Suppose a and b met at a point X. Then through X there'd be two lines parallel to c. The Parallel Postulate allows only one, so they can't meet."
- Teach: "Two parallels through X: impossible."

**24. `third-theorem`** · reveal
- Screen: card: "Parallel to a Third Line Theorem" / "In a plane, two lines parallel to a third line are parallel to each other."
- Learn: "A theorem: in a plane, two lines parallel to a third line are parallel to each other. Its proof needed the Parallel Postulate."
- Teach: "The Parallel to a Third Line Theorem."

**25. `your-turn`** · guess · YOUR TURN
- Screen: (Your turn) a ∥ b with chevrons; line c crosses a at P and runs down toward b; it is drawn only between the two lines and a little beyond a, so whether it reaches b is left open (its lower end fades out before b). Two option boxes.
- Learn: "Your turn. a ∥ b, and line c crosses a at P. Must c also cross b? Tap Yes or No below."
- Teach: "Your turn: tap Yes or No."
- Interaction: `W.options` (`markWrong: true`) ids `yes` ("Yes"), `no` ("No"). Right: `yes`. Walkthrough right `h.clickSel('[data-opt="yes"]')`, wrong `h.clickSel('[data-opt="no"]')`.
- Tempting wrong answer: no, since c could seem to tilt enough to miss b.
- After (right): "Yes. If c missed b, it would be parallel to b. Then a and c would be two lines through P, both parallel to b: the postulate allows one."
- After (`no`): "If c missed b, c would be parallel to b, and so is a. Two lines through P parallel to b: the Parallel Postulate forbids it. c crosses b."
- Then: c extends and crosses b; a dot marks the crossing.
- Teach after: "c must cross b."

**26. `resolve`** · scene · HOOK RESOLVED
- Screen: back to ℓ and P with m; the held guess's tags beside it with the blue frame on "Exactly one".
- Learn: "Back to the puzzle: through P, exactly one line never meets ℓ. That at least one exists, we proved. That there's only one, we assume."
- Teach: "Exactly one: half proved, half assumed."

**27. `other-geometries`** · narration
- Screen: m splits into a fan of gray dashed lines through P, all missing ℓ, labeled "a different geometry"; they fold back into m.
- Learn: "Assume more than one parallel, and you get a *non-Euclidean geometry*: different, but just as free of contradictions. A later chapter explores one."
- Teach: "Other choices, other geometries."

**28. `takeaway`** · reveal
- Screen: `CH6.keep`: "1. Through a point off a line, at least one parallel can be proved (two perpendiculars)." "2. That there's exactly one is assumed: the Parallel Postulate." "3. To draw it, copy a corresponding angle at P." "4. In a plane, two lines parallel to a third are parallel."
- Learn: "What to keep: one parallel through P can be proved to exist; that it's the only one is the Parallel Postulate, which we accept."
- Teach: "The Parallel Postulate and its uses."

**29. `teaser`** · TEASER
- Screen: a circle for the Earth; two far-off parallel rays of sunlight arriving at two points of it.
- Learn: "Next: about 2,200 years ago, a scholar in Egypt measured the whole Earth without traveling more than 500 miles. Parallel lines were the key."
- Teach: "Next: Some Consequences of the Parallel Postulate."

**Teacher's guide.**
- Big idea: through a point not on a line, at least one parallel can be proved to exist, but that there is only one cannot be proved from the earlier postulates; it is assumed as the Parallel Postulate. With it, two lines parallel to a third are parallel. Time: about 12–15 minutes.
- Concepts and how they are covered: *the question* (`puzzle`, `guess-count`: guessed early, judged once the postulate is stated); *at least one parallel* (`recall-perp` to `at-least`: two perpendiculars); *why drawings can't settle "no more than one"* (`second-line`, `tiny-tilt`); *why it can't be proved, and the postulate* (`try-prove`, `confess`, `history`, `postulate-word`, `postulate`); *constructing the parallel* (`construct-intro` to `copy-why`); *the Parallel to a Third Line Theorem* (`third-line` to `third-theorem`); *a line crossing one of two parallels crosses the other* (`your-turn`); *other geometries* (`other-geometries`).
- Examples: P 2 units above ℓ; the tilting line n (12° meets 9.4 units away; 1°, 115; 0.1°, about 1,146; 0.001°, about 114,600); the copied angle at P; lines a, b, c; c crossing a at P.
- Where students go wrong: thinking the postulate was proved, or that "obvious" means "provable"; trusting a drawing to show that two lines never meet; thinking the postulate tells which line is the parallel (it only says there is one); thinking a line can cross one of two parallels and miss the other.
- Background for the teacher: the statement is equivalent to Euclid's fifth postulate (stated differently, about two interior angles adding to less than two right angles); the form used here is often called Playfair's axiom. Saccheri (1733) tried to prove it by contradiction and derived much of hyperbolic geometry without recognizing it; Gauss, Bolyai (1820s) and Lobachevsky (1829) accepted geometries with many parallels; Beltrami (1868) showed hyperbolic geometry is as consistent as Euclid's, so the postulate cannot be proved from the others. A further problem from the lesson: a student draws an arc around A cutting ℓ at B, an equal arc around B cutting ℓ at C, and equal arcs around A and C crossing at D; then AB = BC = CD = DA, the diagonal AC splits ABCD into two triangles congruent by SSS, so ∡DAC = ∡ACB, alternate interior angles, and AD ∥ ℓ. The problems also ask whether a definition's converse is true (always, since definitions are "if and only if") and a theorem's (not necessarily: equal angles need not be vertical angles); the next lesson uses this.

---

### 3.4 `06-4-some-consequences-of-the-parallel-postulate` — "Some Consequences of the Parallel Postulate"

**From the source.**
- Opening scene: Eratosthenes, a Greek of the third century B.C., found the Earth's circumference without sailing around it or traveling more than 500 miles. Alexandria in Egypt is about 500 miles due north of Syene (now Aswan). At noon on a certain day the sun was straight overhead in Syene (line ℓ₂); at the same moment in Alexandria its direction (line ℓ₁) made about 7.5° with the overhead direction there. The sun is so far away that ℓ₁ and ℓ₂ are very nearly parallel, and he assumed they were. ∠1 (at Alexandria) and ∠2 (at the Earth's center) are corresponding angles of ℓ₁ and ℓ₂ with the transversal through the center and Alexandria; so ∡2 = 7.5°, which is 1/48 of 360°, and the circumference is 48 × 500 = 24,000 miles (the modern value is about 25,000 miles). The method rests on "parallel lines make equal corresponding angles", the converse of what was proved, so it needs its own proof.
- Text: the Corresponding Angles Property, proved indirectly with the Parallel Postulate (if ∡1 ≠ ∡2, draw ℓ₃ through P with ∡3 = ∡2 by the Protractor Postulate; then ℓ₃ ∥ ℓ₂, and ℓ₁ ∥ ℓ₂, two parallels through P); its corollaries (alternate interior angles equal; same-side interior angles supplementary; a line perpendicular to one of two parallels is perpendicular to the other), described as converses of the earlier tests.
- Problems used: a ∥ r cut by transversal m with ∠1 and ∠2 corresponding, ∠2 and ∠3 alternate interior, ∠3 and ∠4 same-side interior (figure lost: rebuilt only from these stated relations, which fix every position up to a mirror image); quadrilateral CHIN with CN ∥ HI, ∡C = (6x + 1)°, ∡H = (9x − 1)°, ∡I = 5(x + 3)°: x = 12, ∡C = 73°, ∡H = 107°, ∡I = 75°, and CH is not parallel to NI; from the previous lesson's problems, a statement whose converse is false (vertical angles).
- Guide only: △MUH with OT ∥ MH, ∡M = (x + 80)°, ∡H = (25 − 2x)°, ∡TOU = (−4x)°: x = −16, ∡M = 64°, ∡H = 57°, ∡TOU = 64°, ∡OTU = 57°; light rays bent by the same amount when they leave water: if AB ∥ DE, then ∡ABC = ∡DEF.
- Not used: the figure with N, O, E, S (lost); the construction figure with H, C, S (lost); the fishing-pole picture puzzle (lost).

**Colors.** Earth, sun lines ℓ₁ and ℓ₂, lines a and r white; the transversal t (and m) lavender; ∠1, ∠2 (and the proof's ∠3) gold; alternate interior pairs pink; same-side interior pairs periwinkle; miles (500, 24,000) teal; the proof's extra line ℓ₃ white dashed; the sun a white circle with short rays, top right.

**World.**
- Earth: center O (0, 0), radius 4; Syene S on the circle at heading 90°; Alexandria A at heading 110°: **drawn 20° from S, not 7.5°**, so the angles can be seen and labeled; a gray "not to scale" note sits under the figure in every Earth beat. ℓ₂ through O and S (vertical), drawn from O up to y = 7.5; ℓ₁ through A, vertical, from A up to y = 7.5; t from O through A on to radius 6.5 (heading 110°). ∠1 at A between t beyond A and ℓ₁ upward; ∠2 at O between t and ℓ₂ upward (both drawn 20°, labeled 7.5°). Arc AS labeled "500 miles" (teal). Box [−5, −4.6, 5, 7.8]; on a wide stage the lower half of the Earth may leave the frame (the camera frames y from −1 to 7.8).
- Converse trap: two separate angles of 40°, one at (−3.5, 0) opening right, one at (3, 1) opening at heading 120°, both gold-free (white) with "40°" labels.
- Proof: `CH6.cross` with crossing points named P (0.746, 1.6) on ℓ₁ and Q (−0.746, −1.6) on ℓ₂ (`names: { A: 'P', B: 'Q' }`), t heading 65°, ℓ₁ ∥ ℓ₂ heading 0; labels: position 2 shows "1", position 6 shows "2", others hidden; the proof's ℓ₃ through P at heading 8° (dashed), its angle in position 2 labeled "3".
- Exercise figure: `CH6.cross` with lines a (top) and r (bottom), transversal m, same geometry; labels {1: '1', 5: '2', 4: '3', 6: '4'} (∠1 top left at a, ∠2 top left at r, ∠3 bottom right at a, ∠4 top right at r).
- CHIN: H (0, 0), I (6, 0), C (−0.917, 3), N (5.196, 3); ∡C = 73°, ∡H = 107°, ∡I = 75°, ∡N = 105°; box [−2, −1, 7, 4].

**Beats.**

**2. `eratosthenes`** · scene · HOOK
- Screen: a circle (the Earth) draws on; a small outline of Egypt's Nile valley at its top as a few curved strokes; two dots, A and S.
- Learn: "About 2,200 years ago, Eratosthenes, a Greek scholar in Egypt, found how far it is around the whole Earth, without traveling more than 500 miles."
- Teach: "Measuring the Earth, 2,200 years ago."

**3. `two-cities`** · scene
- Screen: zoom to the top of the circle; labels "Alexandria" (A) and "Syene, now Aswan" (S); the arc AS glows teal with "500 miles".
- Learn: "He knew that the city of Alexandria was about 500 miles due north of the city of Syene, today called Aswan."
- Teach: "Alexandria: 500 miles north of Syene."

**4. `noon-syene`** · scene
- Screen: the sun appears top right, far off; a white line ℓ₂ draws from it straight down through S to the center O; O labeled.
- Learn: "At noon on one day of the year, the sun stood straight overhead in Syene. Its light came straight down there, along a line through Earth's center."
- Teach: "At Syene: the sun straight overhead."

**5. `noon-alex`** · scene
- Screen: at A, a dashed white "straight up" line draws outward from the center through A (this becomes t); then the sun's line ℓ₁ at A draws; the gold ∠1 between them, labeled 7.5°.
- Learn: "At that same moment, in Alexandria, the sun was not overhead. Its direction made a 7.5° angle with straight up there."
- Teach: "At Alexandria: 7.5° from straight up."

**6. `parallel-rays`** · reveal
- Screen: ℓ₁ and ℓ₂ extend toward the sun; chevrons appear on both; the "not to scale" note fades in.
- Learn: "The sun is so far away that the two lines of sunlight are almost exactly parallel. Eratosthenes treated them as parallel: ℓ₁ ∥ ℓ₂."
- Teach: "The sun's lines: ℓ₁ ∥ ℓ₂."

**7. `transversal-t`** · scene
- Screen: the dashed "straight up" line turns solid lavender from O through A and beyond, labeled t; at O, a gray arc ∠2 between t and ℓ₂ with "?".
- Learn: "Straight up at Alexandria points away from Earth's center: line t runs from the center through A, crossing both sun lines. It's a transversal."
- Teach: "Line t crosses both sun lines."

**8. `center-guess`** · guess
- Screen: three option boxes.
- Learn: "How big is ∠2, the angle at Earth's center between the two cities? Tap 7.5°, 82.5° or 172.5° below."
- Teach: "Tap 7.5°, 82.5° or 172.5°."
- Interaction: `W.options` ids `d7` ("7.5°"), `d82` ("82.5°"), `d172` ("172.5°"). Right: `d7`. Walkthrough right `h.clickSel('[data-opt="d7"]')`, wrong `h.clickSel('[data-opt="d172"]')`.
- After (right): "7.5°. ∠1 and ∠2 sit in the same spot at their crossings: corresponding angles of parallel lines, so they're equal."
- After (`d82`): "82.5° would make a right angle with 7.5°, but no right angle is here. ∠1 and ∠2 are corresponding angles of parallel lines: 7.5°."
- After (`d172`): "172.5° is the angle beside ∠1 on t, its linear-pair partner. ∠2 sits in ∠1's spot at its crossing: corresponding, 7.5°."
- Then: ∠2 turns gold, labeled 7.5°.
- Teach after: "∡2 = 7.5°."

**9. `confess`** · reveal · CONFESSION
- Screen: the words "corresponding angles of parallel lines are equal" write under the figure, then a gray "?" stamps beside them.
- Learn: "I have to confess: I just used a fact we never proved, that parallel lines make equal corresponding angles. We proved the reverse."
- Teach: "That fact was never proved."

**10. `converse`** · reveal
- Screen: two sentence rows (`LG.ifThen`): "If corresponding angles are equal, then the lines are parallel." (white check stroke: proved) and below it the halves swap places: "If the lines are parallel, then corresponding angles are equal." (gray "?").
- Learn: "Swap a statement's “if” part and “then” part and you get its *converse*. We proved the first statement; Eratosthenes needs its converse."
- Teach: "A statement and its converse."

**11. `converse-trap`** · guess
- Screen: the rows fade; "If two angles are vertical angles, then they are equal." writes, then its converse: "If two angles are equal, then they are vertical angles." Two option boxes.
- Learn: "Is a converse always true? Vertical angles are equal. Is the converse true: if two angles are equal, they're vertical angles? Tap True or False."
- Teach: "Tap True or False."
- Interaction: `W.options` ids `true` ("True"), `false` ("False"). Right: `false`. Walkthrough right `h.clickSel('[data-opt="false"]')`, wrong `h.clickSel('[data-opt="true"]')`.
- After (right): "False: these two 40° angles are equal, yet far apart, not vertical angles. A true statement can have a false converse."
- After (`true`): "Look: these two 40° angles are equal, but they don't even touch, so they aren't vertical angles. The converse is false."
- Then: the two separate 40° angles (Converse trap) draw on.
- Teach after: "Equal, but not vertical."

**12. `needs-proof`** · narration
- Screen: back to the two corresponding-angle statements; the "?" on the converse pulses.
- Learn: "So a converse needs its own proof. The Parallel Postulate makes one possible."
- Teach: "The converse needs its own proof."

**13. `setup-proof`** · scene
- Screen: (Proof) ℓ₁ ∥ ℓ₂ with chevrons, t lavender, P and Q; ∠1 at P and ∠2 at Q gold, corresponding; a card: "Given: ℓ₁ ∥ ℓ₂. Suppose: ∡1 ≠ ∡2."
- Learn: "Here ℓ₁ ∥ ℓ₂, cut by transversal t, with corresponding angles ∠1 and ∠2. Suppose they're not equal, and look for a contradiction."
- Teach: "Suppose ∡1 ≠ ∡2."

**14. `draw-l3`** · scene
- Screen: a dashed line ℓ₃ draws through P, at a slightly different tilt; its angle in ∠1's spot, ∠3, gold with "∡3 = ∡2".
- Learn: "Through P, draw line ℓ₃ so that its angle in ∠1's spot, ∠3, equals ∠2. The Protractor Postulate lets us draw an angle of any size."
- Teach: "Draw ℓ₃ with ∡3 = ∡2."

**15. `l3-parallel`** · reveal
- Screen: ∠3 and ∠2 flash together; chevrons appear on ℓ₃ matching ℓ₂'s.
- Learn: "∠3 and ∠2 are equal corresponding angles of ℓ₃ and ℓ₂. So by the Corresponding Angles Test, ℓ₃ ∥ ℓ₂."
- Teach: "Corresponding Angles Test: ℓ₃ ∥ ℓ₂."

**16. `which-rule`** · guess
- Screen: ℓ₁ and ℓ₃ both flash through P; three option boxes.
- Learn: "Now ℓ₁ and ℓ₃ both pass through P, and both are parallel to ℓ₂. Which rule does that break? Tap one below."
- Teach: "Tap the rule that is broken."
- Interaction: `W.options` ids `pp` ("The Parallel Postulate"), `prot` ("The Protractor Postulate"), `ext` ("The Exterior Angle Theorem"). Right: `pp`. Walkthrough right `h.clickSel('[data-opt="pp"]')`, wrong `h.clickSel('[data-opt="prot"]')`.
- After (right): "The Parallel Postulate: through P there is exactly one line parallel to ℓ₂, yet here are two. A contradiction."
- After (`prot`): "The Protractor Postulate is what let us draw ℓ₃. The rule broken: through P, exactly one parallel to ℓ₂, yet here are two."
- After (`ext`): "There's no triangle here. Two lines through P, both parallel to ℓ₂: that breaks the Parallel Postulate."
- Teach after: "Two parallels through P: impossible."

**17. `property`** · reveal
- Screen: ℓ₃ fades; "∡1 = ∡2" writes; card: "Corresponding Angles Property" / "If two parallel lines are cut by a transversal, then the corresponding angles are equal."
- Learn: "So ∡1 ≠ ∡2 was false: ∡1 = ∡2. The Corresponding Angles Property: parallel lines cut by a transversal make equal corresponding angles."
- Teach: "The Corresponding Angles Property."

**18. `cor-setup`** · scene
- Screen: (Exercise figure) lines a ∥ r with chevrons, transversal m lavender; ∠1 and ∠2 gold (corresponding), ∠3 and ∠4 gray; each label writes as its arc draws.
- Learn: "More follows quickly. Here a ∥ r, cut by m. ∠1 and ∠2 are corresponding angles, so ∡1 = ∡2."
- Teach: "a ∥ r, cut by m: ∡1 = ∡2."

**19. `alt-guess`** · guess
- Screen: ∠2 and ∠3 turn pink (alternate interior); three option boxes.
- Learn: "∠2 and ∠3 are alternate interior angles. Why must ∡2 = ∡3? Tap a reason below."
- Teach: "Tap the reason ∡2 = ∡3."
- Interaction: `W.options` ids `vert` ("∠3 and ∠1 are vertical; ∡1 = ∡2"), `lp` ("∠2 and ∠3 form a linear pair"), `look` ("They look the same size"). Right: `vert`. Walkthrough right `h.clickSel('[data-opt="vert"]')`, wrong `h.clickSel('[data-opt="lp"]')`.
- After (right): "∠3 is across from ∠1, so ∡3 = ∡1 (vertical angles), and ∡1 = ∡2 (corresponding). So ∡2 = ∡3."
- After (`lp`): "A linear pair shares a vertex; ∠2 and ∠3 are at different crossings. ∠3 is vertical to ∠1, and ∡1 = ∡2, so ∡2 = ∡3."
- After (`look`): "Looks can't prove it. ∠3 is vertical to ∠1, so ∡3 = ∡1, and corresponding angles give ∡1 = ∡2. So ∡2 = ∡3."
- Teach after: "∡2 = ∡1 = ∡3."

**20. `alt-name`** · reveal
- Screen: card: "Alternate Interior Angles Property" / its statement.
- Learn: "A corollary, the Alternate Interior Angles Property: parallel lines cut by a transversal make equal alternate interior angles."
- Teach: "The Alternate Interior Angles Property."

**21. `same-side-guess`** · guess
- Screen: ∠3 and ∠4 turn periwinkle (same-side interior); three option boxes.
- Learn: "∠3 and ∠4 are interior angles on the same side of m. What must be true of them? Tap one below."
- Teach: "Tap what is true of ∠3 and ∠4."
- Interaction: `W.options` ids `supp` ("They add up to 180°"), `eq` ("They are equal"), `comp` ("They add up to 90°"). Right: `supp`. Walkthrough right `h.clickSel('[data-opt="supp"]')`, wrong `h.clickSel('[data-opt="eq"]')`.
- After (right): "∠4 and ∠2 form a linear pair, adding to 180°, and ∡2 = ∡3. So ∡3 + ∡4 = 180°: they're supplementary."
- After (`eq`): "Only if both were 90°. ∠4 and ∠2 form a linear pair, adding to 180°, and ∡2 = ∡3. So ∡3 + ∡4 = 180°."
- After (`comp`): "∠4 and ∠2 form a linear pair, which adds to 180°, not 90°. With ∡2 = ∡3, that gives ∡3 + ∡4 = 180°."
- Teach after: "∡3 + ∡4 = 180°."

**22. `same-side-name`** · reveal
- Screen: card: "Same-Side Interior Angles Property" / its statement.
- Learn: "Another corollary, the Same-Side Interior Angles Property: parallel lines make same-side interior angles that are supplementary."
- Teach: "The Same-Side Interior Angles Property."

**23. `perp-property`** · reveal
- Screen: m turns until it is perpendicular to a (white square at a); the corresponding angle at r becomes a square too; card: "Perpendicular to Parallels Property" / its statement.
- Learn: "If m ⊥ a, then ∠1 is 90°, so its corresponding angle ∠2 is 90° too: m ⊥ r. A line perpendicular to one of two parallels is perpendicular to the other."
- Teach: "The Perpendicular to Parallels Property."

**24. `tests-vs-properties`** · reveal
- Screen: two columns write: "Tests (last lessons): angles → parallel" listing the three angle tests, and "Properties (today): parallel → angles" listing the three properties; arrows show each property is its test's converse.
- Learn: "Now both directions: tests use angles to prove lines parallel; properties use parallel lines to find angles. Each is the other's converse."
- Teach: "Tests and properties: converses."

**25. `chin-setup`** · scene
- Screen: (CHIN) the four-sided figure draws, corners C, H, I, N; chevrons on CN and HI; "∡C = (6x + 1)°" and "∡H = (9x − 1)°" write beside their periwinkle arcs; ∠I gray with "5(x + 3)°".
- Learn: "Four-sided figure CHIN has side CN ∥ side HI. Its angles: ∡C = (6x + 1)°, ∡H = (9x − 1)° and ∡I = 5(x + 3)°."
- Teach: "Figure CHIN, with CN ∥ HI."

**26. `your-turn`** · guess · YOUR TURN
- Screen: side CH flashes lavender (the transversal for ∠C and ∠H); four option boxes.
- Learn: "Your turn: find x. Tap x = 12, x = 2/3, x = 6 or x = 18 below."
- Teach: "Your turn: tap a value of x."
- Interaction: `W.options` (`markWrong: true`) ids `x12` ("x = 12"), `x23` ("x = 2/3"), `x6` ("x = 6"), `x18` ("x = 18"). Right: `x12`. Walkthrough right `h.clickSel('[data-opt="x12"]')`, wrong `h.clickSel('[data-opt="x23"]')`.
- Tempting wrong answer: x = 2/3, from setting the two angles equal.
- After (right): "x = 12. ∠C and ∠H are same-side interior angles of CN ∥ HI, so they add to 180°: 15x = 180, x = 12."
- After (`x23`): "That sets ∡C = ∡H. But ∠C and ∠H are interior angles on the same side of CH, so they add to 180°: 15x = 180, x = 12."
- After (`x6`): "That makes them add to 90°. Same-side interior angles of parallel lines add to 180°: 15x = 180, so x = 12."
- After (`x18`): "With x = 18 they'd add to 15 · 18 = 270°. Same-side interior angles add to 180°: 15x = 180, x = 12."
- Teach after: "15x = 180: x = 12."

**27. `chin-angles`** · reveal
- Screen: the three expressions turn into numbers: 73°, 107°, 75°; "73 + 107 = 180" writes.
- Learn: "With x = 12: ∡C = 73° and ∡H = 107°, which add to 180°. And ∡I = 5(12 + 3) = 75°."
- Teach: "73°, 107°, 75°."

**28. `chin-parallel`** · guess
- Screen: sides CH and NI flash; two option boxes.
- Learn: "Sides CH and NI look nearly parallel. Are they? Tap Yes or No below."
- Teach: "Tap Yes or No."
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right: `no`. Walkthrough right `h.clickSel('[data-opt="no"]')`, wrong `h.clickSel('[data-opt="yes"]')`.
- After (right): "No. If CH ∥ NI, the same-side interior angles ∠H and ∠I would add to 180°. They add to 107 + 75 = 182°."
- After (`yes`): "They're close, but no: if CH ∥ NI, ∠H and ∠I would add to exactly 180°. They add to 107 + 75 = 182°."
- Then: lines CH and NI extend downward until they meet far below (the camera pulls back).
- Teach after: "107 + 75 = 182: not parallel."

**29. `fraction`** · guess
- Screen: back to the Earth: ∠2 at the center labeled 7.5°; a full circle of 48 thin wedges flickers around O. Four option boxes.
- Learn: "Back to Eratosthenes. The cities are 7.5° apart, seen from Earth's center. What part of a full 360° turn is 7.5°? Tap a fraction below."
- Teach: "Tap 1/24, 1/36, 1/48 or 1/75."
- Interaction: `W.options` ids `f24` ("1/24"), `f36` ("1/36"), `f48` ("1/48"), `f75` ("1/75"). Right: `f48`. Walkthrough right `h.clickSel('[data-opt="f48"]')`, wrong `h.clickSel('[data-opt="f36"]')`.
- After (right): "1/48: 48 wedges of 7.5° fill the 360° around the center, since 48 × 7.5 = 360."
- After (`f36`): "1/36 of 360° is 10°. 7.5° fits into 360° 48 times: 48 × 7.5 = 360, so it's 1/48."
- After (`f24`): "1/24 of 360° is 15°, twice 7.5°. 7.5° fits 48 times: 1/48."
- After (`f75`): "75 wedges of 7.5° make 562.5°, more than a full turn. 48 × 7.5 = 360, so it's 1/48."
- Teach after: "7.5° is 1/48 of 360°."

**30. `resolve`** · reveal · HOOK RESOLVED
- Screen: the arc AS (teal, 500 miles) copies itself around the circle 48 times; "48 × 500 = 24,000 miles" writes in teal; beneath, gray: "today: about 25,000 miles".
- Learn: "So 500 miles is 1/48 of the way around, and the whole way is 48 × 500 = 24,000 miles. Today's figure is about 25,000. Not bad for 2,200 years ago."
- Teach: "48 × 500 = 24,000 miles."

**31. `takeaway`** · reveal
- Screen: `CH6.keep`: "1. A converse needs its own proof." "2. Parallel lines cut by a transversal: corresponding angles are equal," "3. alternate interior angles are equal," "4. same-side interior angles add to 180°." "5. A line ⊥ one of two parallels is ⊥ the other."
- Learn: "What to keep: once lines are known to be parallel, the angles any transversal makes are tied together: these four properties say how."
- Teach: "Four properties of parallel lines."

**32. `teaser`** · TEASER
- Screen: a coastline and a small ship offshore.
- Learn: "Next: countries ban foreign ships from fishing within 200 miles of their shores. How do you measure a ship's distance from a coastline?"
- Teach: "Next: More on Distance."

**Teacher's guide.**
- Big idea: the converse of a theorem needs its own proof. With the Parallel Postulate, parallel lines can be shown to make equal corresponding angles, and from that, equal alternate interior angles, supplementary same-side interior angles and the perpendicular property. Eratosthenes' measurement of the Earth uses exactly this fact. Time: about 15–18 minutes.
- Concepts and how they are covered: *using corresponding angles of parallel lines* (`eratosthenes` to `center-guess`); *converse* (`confess`, `converse`, `converse-trap`, `needs-proof`); *the Corresponding Angles Property* (`setup-proof` to `property`: the indirect proof with ℓ₃); *the corollaries* (`cor-setup` to `perp-property`, each key step asked or shown); *tests versus properties* (`tests-vs-properties`); *algebra with parallel lines* (`chin-setup` to `chin-parallel`); *the circumference* (`fraction`, `resolve`).
- Examples: Alexandria and Syene, 500 miles, 7.5°, 1/48, 24,000 miles (modern about 25,000); vertical angles and their false converse; a ∥ r cut by m with ∠1 to ∠4; quadrilateral CHIN (x = 12; 73°, 107°, 75°; CH not parallel to NI since 107 + 75 = 182).
- Where students go wrong: using a property to prove lines parallel, or a test to find angles (mixing up a statement and its converse); assuming a converse is true because the statement is; setting same-side interior angles equal (the tempting x = 2/3) or adding them to 90°; deciding two segments are parallel because they look it (CH and NI differ by 2°).
- Background for the teacher: Eratosthenes (about 276–194 B.C.) was librarian at Alexandria; his angle came from the shadow of a vertical pointer at Alexandria while the sun lit the bottom of a deep well at Syene (a traditional detail not used on screen). The cities are not exactly on one north–south line, the stadion he used has uncertain length, and the sun's rays are not exactly parallel (the sun's disk spans about half a degree), so the close result is partly luck. The Earth figure is drawn with 20° in place of 7.5° so the angles can be seen; the screen says so. Further problems from the lesson: in △MUH with OT ∥ MH, ∡M = (x + 80)°, ∡H = (25 − 2x)°, ∡TOU = (−4x)°: corresponding angles give −4x = x + 80, so x = −16 (a negative x is fine; the angles are positive): ∡M = ∡TOU = 64°, ∡H = ∡OTU = 57°. Parallel light rays bent by the same amount on leaving water stay parallel: if AB ∥ DE, then ∡ABC = ∡DEF.

---

### 3.5 `06-5-more-on-distance` — "More on Distance"

**From the source.**
- Opening scene: most countries, the United States among them, ban foreign ships from fishing within 200 miles of their shorelines. On a map, point S is a ship off the coast of Alaska: how is its distance from the shoreline found? The distance between two points is the length of the shortest path between them, so the ship's distance from shore should be its shortest segment SB to the shoreline. If the shoreline is straight, that shortest segment is the perpendicular one.
- Text: the Shortest Segment Theorem with its two-column proof (SA ⊥ ℓ; ∠1 and ∠2 are right angles; ∡1 = ∡2, any two right angles are equal; ∡1 > ∡B, the Exterior Angle Theorem; ∡2 > ∡B, substitution; SB > SA, the longer side is opposite the larger angle); this is the basis for defining the distance from a point to a line, something taken for granted with the surfer in the course's introduction. The definitions: the distance from a point to a line is the length of the perpendicular segment from the point to the line; the distance between two parallel lines is the length of any perpendicular segment joining one to the other. The Equal Perpendiculars Theorem (its proof is a problem of the lesson).
- Problems used: in △COR with CO ⊥ OR and ON ⊥ CR, which segment gives the distance from C to OR (CO), from O to CR (ON), from R to CO (RO); line m drawn parallel to ℓ 2 cm above it and line n parallel to ℓ 3 cm below it: m ∥ n (two lines parallel to a third), 5 cm apart; the proof that perpendicular segments between parallel lines are equal (congruent triangles).
- Guide only: the figure with WH ∥ TE, WT ⊥ TE and HA ⊥ TE, with a theorem for each statement; the figure BALY with BA ∥ YL, YB ∥ LA, BE ⊥ YL, BR ⊥ LA (BE and BR give the distances between the two pairs of parallel sides).
- Not used: the map of downtown Chicago with distances for a bird, a taxi and a boat (the map is lost).

**Colors.** Coast, shore line ℓ, ship, lines white; the perpendicular segments (SA, ON, the segments between parallels) gold; other segments from S gray, the learner's SB white; lengths and distances teal; ∡B in △SAB pink; right-angle squares white; the island (`confess`) as in the introduction lesson: white outline, paths white.

**World.**
- Coast: a jagged coastline (12-point polyline) from (−7, −1.5) to (7, −0.5) with bays; ship S (0.8, 3) with a small hull outline; three gray sample segments from S to coast points; box [−7, −2.2, 7, 4.2].
- Straight shore: ℓ y = 0 from −7 to 7; S (0.8, 3); foot A (0.8, 0); guess `W.pathMarker` along ℓ from (−6, 0) to (6, 0), start at (−3, 0); slider B on ℓ for x in [−6, 6], snap 0.1, start (4, 0); box [−7, −1.4, 7, 4].
- △SAB: S (0.8, 3), A (0.8, 0), B (4, 0); ∠2 = ∠SAB (inside, right angle), ∠1 = the right angle between AS and ℓ's left half (outside); ∡B = 43.2°; SA = 3, SB = 4.39.
- Island (`confess`): the introduction's equilateral island, 12 km on a side, the surfer's house at D with paths 1.5, 2.8 and 6.1 km to the three beaches, each meeting its beach with a square (reuse the drawing from `lessons/00-intro/src/island.js`'s numbers, redrawn).
- △COR: O (0, 0), C (0, 3), R (4, 0); N (1.44, 1.92) on CR, ON = 2.4; box [−1.5, −1, 5.5, 3.8].
- Parallels: ℓ₁ y = 2.5, ℓ₂ y = 0, x from −6 to 6; slider on ℓ₁ for x in [−5, 5], start (−2, 2.5), carrying a gold perpendicular down to ℓ₂ with a teal "2.5" readout; for the proof A (−2, 2.5), B (−2, 0), C (2.5, 2.5), D (2.5, 0), diagonal AD; box [−6.5, −1, 6.5, 3.4].
- m and n: ℓ y = 0, m y = 2, n y = −3, x from −6 to 6; a vertical centimeter scale at x = 5.2 from y = −3 to 2 (1 world unit = 1 cm); box [−6.5, −3.8, 6.5, 2.8].

**Beats.**

**2. `ship`** · scene · HOOK
- Screen: the coastline draws on from left to right; the sea gets light wave strokes; ship S fades in offshore.
- Learn: "The United States, like most countries, bans foreign ships from fishing within 200 miles of its shores. Here a ship, S, is off the coast of Alaska."
- Teach: "A ship, S, off the coast of Alaska."

**3. `how-far`** · scene
- Screen: three gray segments from S to different points of the coast draw on, each with its length in teal (in map units).
- Learn: "How far is the ship from shore? Segments from S reach the shore at many points, with many different lengths. Which one is “the” distance?"
- Teach: "Many segments from S to shore."

**4. `shortest-idea`** · narration
- Screen: the three segments line up side by side and the shortest one brightens.
- Learn: "The distance between two points is the length of the shortest path between them. So the ship's distance from shore is its shortest segment to shore."
- Teach: "Distance: the shortest segment."

**5. `straight-shore`** · scene
- Screen: the jagged coast straightens into line ℓ (a morph of the polyline into a straight line with arrowheads); S stays.
- Learn: "Start with the simplest case: a perfectly straight shore, line ℓ. Which segment from S to ℓ is the shortest?"
- Teach: "A straight shore: line ℓ."

**6. `shortest-guess`** · guess
- Screen: `W.pathMarker` along ℓ: a gray dot on ℓ, and a gray segment from S to it that follows the dot.
- Learn: "Where on ℓ does the shortest segment from S land? Drag the gray dot along ℓ, or tap a spot on ℓ, then the › arrow."
- Teach: "Drag the gray dot along line ℓ."
- Interaction: `W.pathMarker(scene, [[-6, 0], [6, 0]], { start: 3, step: 0.1 })` (value = distance from (−6, 0)); judged right within 0.4 of 6.8 (the foot A). Walkthrough right `h.tapWorld([0.8, 0])`, wrong `h.tapWorld([-4, 0])`.
- After (right): "Right there, at A, straight under S: segment SA meets ℓ at a right angle. Every other segment slants and is longer."
- After (wrong): "The shortest one lands at A, straight under S, and meets ℓ at a right angle. Your spot's segment slants, and is longer."
- Then: the blue foot A and blue segment SA draw, with a square at A; SA's length "3" in teal; the yellow guess segment's length in teal beside it.
- Teach after: "The shortest lands at A, square to ℓ."

**7. `slide-explore`** · explore
- Screen: the guess becomes gray; SA turns gold; `CH6.slider` puts a white dot B on ℓ at (4, 0); segment SB white with its teal length; the angle at B pink with its measure.
- Learn: "Drag the white dot B along ℓ. Watch the teal length of SB: it's never shorter than SA. Bring B onto A, then away again."
- Teach: "Drag the white dot B along line ℓ."
- Interaction: `CH6.slider(scene, [-6, 0], [6, 0], { snap: 0.1, start: [4, 0], id: 'B' })`. Done when B has been within 0.2 of A and then at least 2 units from A. Walkthrough `h.drag([4, 0], [0.8, 0])`, then `h.drag([0.8, 0], [-3, 0])`.
- After (done): "SB is shortest exactly when B is at A, and grows on either side. The segment that meets ℓ square is the shortest."
- Teach after: "Shortest at A."

**8. `name-perp`** · reveal
- Screen: B returns to (4, 0); SA gold with its square; "perpendicular segment" labels it.
- Learn: "SA meets ℓ at a right angle: it's the *perpendicular segment* from S to ℓ. Every other segment, like SB, is longer. But why?"
- Teach: "SA: the perpendicular segment."

**9. `triangle-sab`** · scene
- Screen: △SAB fills faintly; at A, two white squares: ∠2 inside the triangle and ∠1 outside it, on the other side of SA along ℓ; labels 1 and 2.
- Learn: "S, A and B make a triangle. At A there are two right angles: ∠2 inside the triangle, and ∠1 just outside it, beside ∠2 on line ℓ."
- Teach: "Triangle SAB; right angles ∠1 and ∠2."

**10. `exterior-b`** · guess
- Screen: ∠B pink; three option boxes.
- Learn: "∠1 is an exterior angle of △SAB, and ∠B is a remote interior angle. How do ∡1 and ∡B compare? Tap one below."
- Teach: "Tap how ∡1 and ∡B compare."
- Interaction: `W.options` ids `gt` ("∡1 is larger"), `eq` ("They're equal"), `lt` ("∡B is larger"). Right: `gt`. Walkthrough right `h.clickSel('[data-opt="gt"]')`, wrong `h.clickSel('[data-opt="eq"]')`.
- After (right): "∡1 > ∡B, by the Exterior Angle Theorem. And ∡2 = ∡1, since any two right angles are equal. So ∡2 > ∡B."
- After (`eq`): "The Exterior Angle Theorem says the exterior angle ∠1 is larger than the remote interior angle ∠B. With ∡2 = ∡1, ∡2 > ∡B."
- After (`lt`): "It's the other way: by the Exterior Angle Theorem, ∡1 > ∡B. Right angles are all equal, so ∡2 > ∡B too."
- Teach after: "∡2 = ∡1 > ∡B."

**11. `longer-side`** · guess
- Screen: side SB (across from ∠2) and side SA (across from ∠B) flash in turn; two option boxes.
- Learn: "In △SAB, ∡2 > ∡B. SB lies across from ∠2, and SA across from ∠B. Which side is longer? Tap SB or SA."
- Teach: "Tap SB or SA."
- Interaction: `W.options` ids `sb` ("SB"), `sa` ("SA"). Right: `sb`. Walkthrough right `h.clickSel('[data-opt="sb"]')`, wrong `h.clickSel('[data-opt="sa"]')`.
- After (right): "SB. In a triangle, the longer side is across from the larger angle, so SB > SA."
- After (`sa`): "The longer side of a triangle lies across from the larger angle. ∠2 is larger, so SB, across from it, is longer: SB > SA."
- Teach after: "SB > SA."

**12. `shortest`** · reveal
- Screen: B slides to several spots, the triangle following; each time "SB > SA" flashes; card: "Shortest Segment Theorem" / "The perpendicular segment from a point to a line is the shortest segment joining them."
- Learn: "B was any other point of ℓ, so every slanted segment is longer than SA. The Shortest Segment Theorem: the perpendicular segment is the shortest."
- Teach: "The Shortest Segment Theorem."

**13. `proof-table`** · reveal
- Screen: `W.proof` writes six rows beside the figure (on top when narrow): 1 SA ⊥ ℓ (Given) · 2 ∠1 and ∠2 are right angles (Perpendicular lines form right angles) · 3 ∡1 = ∡2 (Any two right angles are equal) · 4 ∡1 > ∡B (Exterior Angle Theorem) · 5 ∡2 > ∡B (Substitution) · 6 SB > SA (Longer side is across from the larger angle).
- Learn: "Here is the same argument as a two-column proof: each statement on the left, its reason on the right."
- Teach: "The proof in two columns."

**14. `definition-point`** · reveal
- Screen: the table fades; card: "Distance from a point to a line" / "the length of the perpendicular segment from the point to the line".
- Learn: "So we define: the *distance from a point to a line* is the length of the perpendicular segment from the point to the line."
- Teach: "Distance from a point to a line."

**15. `confess`** · reveal · CONFESSION
- Screen: the island from the course's first lesson draws: the equilateral island, the surfer's house D and its three paths, each meeting a beach with a square, labeled 1.5, 2.8 and 6.1 km.
- Learn: "I have to confess: in our first lesson, the surfer cut each path straight across to its beach because that's shortest. We never proved it, until now."
- Teach: "The surfer's paths, finally proved."

**16. `cor-figure`** · scene
- Screen: (△COR) the triangle draws; a square at O; segment ON draws from O to N on CR, with a square at N.
- Learn: "Here CO ⊥ OR, and segment ON is perpendicular to CR, with N on CR. Each corner has a distance to the line across from it."
- Teach: "Triangle COR with ON ⊥ CR."

**17. `which-segment`** · guess
- Screen: segments OC, ON and OR are tappable (30 px invisible hit strokes).
- Learn: "Which segment measures the distance from O to line CR? Tap segment OC, ON or OR."
- Teach: "Tap segment OC, ON or OR."
- Interaction: `W.choice` on the three segment mobs. Right: `ON`. Walkthrough right `h.tapWorld([0.72, 0.96])`, wrong `h.tapWorld([2.6, 0])`.
- After (right): "ON: it's the perpendicular segment from O to CR. Likewise, the distance from C to OR is CO, and from R to CO is RO."
- After (`OR`): "OR runs from O to a point of line CR, but it slants: it isn't perpendicular to CR. The distance runs along ON, square to CR."
- After (`OC`): "OC reaches line CR at C, but slants, so it's longer than the distance. Only ON meets CR at a right angle."
- Teach after: "The distance from O to CR: ON."

**18. `two-lines`** · scene
- Screen: (Parallels) ℓ₁ and ℓ₂ draw with chevrons; a gold segment from (−2, 2.5) to (−2, 0) with squares at both ends.
- Learn: "Now two parallel lines. This gold segment joins them and is perpendicular to both. Is every such segment the same length?"
- Teach: "A perpendicular segment between parallels."

**19. `slide-gap`** · explore
- Screen: a white dot at the gold segment's top end; the teal readout "2.5" beside it.
- Learn: "Drag the white dot along the top line to slide the gold segment. It stays perpendicular to both lines. Watch its teal length."
- Teach: "Drag the white dot along the top line."
- Interaction: `CH6.slider(scene, [-5, 2.5], [5, 2.5], { snap: 0.1, start: [-2, 2.5], id: 'gap' })`. Done when it has moved at least 4 units in total. Walkthrough `h.drag([-2, 2.5], [3, 2.5])`.
- After (done): "Wherever it goes, it measures 2.5. The two parallel lines stay the same distance apart."
- Teach after: "Always 2.5."

**20. `why-gap`** · scene
- Screen: two gold segments AB and CD (A, C on ℓ₁; B, D on ℓ₂); diagonal AD draws; the two triangles △ABD and △DCA shade faintly in turn.
- Learn: "Why? Take two perpendicular segments, AB and CD, and draw the diagonal AD. It cuts the strip into two triangles, △ABD and △DCA."
- Teach: "Diagonal AD: two triangles."

**21. `asa`** · guess
- Screen: chevrons on AB and CD (both ⊥ ℓ₂, so parallel); the angle pairs at A and D flash in matching colors (pink pair, then pink double-arc pair); AD flashes; three option boxes.
- Learn: "AB ∥ CD and ℓ₁ ∥ ℓ₂, so alternate interior angles match at both ends of AD. Why are the triangles congruent? Tap SAS, ASA or SSS."
- Teach: "Tap SAS, ASA or SSS."
- Interaction: `W.options` ids `sas` ("SAS"), `asa` ("ASA"), `sss` ("SSS"). Right: `asa`. Walkthrough right `h.clickSel('[data-opt="asa"]')`, wrong `h.clickSel('[data-opt="sas"]')`.
- After (right): "ASA: two angles and the side between them, AD, which both triangles share. So △ABD ≅ △DCA."
- After (`sas`): "SAS needs two pairs of sides; we know only AD = DA. Two angles and the side between them: ASA."
- After (`sss`): "We know just one pair of sides, AD. Two pairs of angles and the side between them: ASA."
- Teach after: "ASA: △ABD ≅ △DCA."

**22. `equal-perps`** · reveal
- Screen: AB and CD flash together; "AB = CD"; card: "Equal Perpendiculars Theorem" / "If two lines are parallel, every perpendicular segment joining one line to the other has the same length."
- Learn: "So AB = CD, matching sides of congruent triangles. The Equal Perpendiculars Theorem: perpendicular segments between parallel lines are all equal."
- Teach: "The Equal Perpendiculars Theorem."

**23. `definition-lines`** · reveal
- Screen: card: "Distance between two parallel lines" / "the length of any perpendicular segment joining them".
- Learn: "So we define: the *distance between two parallel lines* is the length of any perpendicular segment joining them. Any one gives the same answer."
- Teach: "Distance between parallel lines."

**24. `mn-setup`** · scene
- Screen: (m and n) ℓ draws; the centimeter scale appears at the right; m draws 2 cm above ℓ, then n 3 cm below it, each with a gold perpendicular and its length in teal.
- Learn: "Draw line ℓ. Draw line m parallel to ℓ, 2 cm above it, and line n parallel to ℓ, 3 cm below it."
- Teach: "m: 2 cm above ℓ. n: 3 cm below ℓ."

**25. `mn-relation`** · guess
- Screen: three option boxes.
- Learn: "How are lines m and n related? Tap Parallel, Perpendicular or They meet."
- Teach: "Tap Parallel, Perpendicular or They meet."
- Interaction: `W.options` ids `par` ("Parallel"), `perp` ("Perpendicular"), `meet` ("They meet"). Right: `par`. Walkthrough right `h.clickSel('[data-opt="par"]')`, wrong `h.clickSel('[data-opt="meet"]')`.
- After (right): "Parallel: m and n are each parallel to ℓ, and in a plane two lines parallel to a third line are parallel to each other."
- After (`meet`): "m and n are each parallel to ℓ. By the Parallel to a Third Line Theorem, they're parallel to each other: they never meet."
- After (`perp`): "Perpendicular lines cross at right angles, but m and n are both parallel to ℓ, so they're parallel to each other."
- Teach after: "m ∥ n."

**26. `your-turn`** · guess · YOUR TURN
- Screen: four option boxes; the teal 2 and 3 stay on screen.
- Learn: "Your turn. How far apart are lines m and n? Tap 1 cm, 5 cm, 6 cm or 2.5 cm below."
- Teach: "Your turn: tap the distance from m to n."
- Interaction: `W.options` (`markWrong: true`) ids `c1` ("1 cm"), `c5` ("5 cm"), `c6` ("6 cm"), `c25` ("2.5 cm"). Right: `c5`. Walkthrough right `h.clickSel('[data-opt="c5"]')`, wrong `h.clickSel('[data-opt="c1"]')`.
- Tempting wrong answer: 1 cm, from 3 − 2.
- After (right): "5 cm. A perpendicular from m to n crosses ℓ on the way: 2 cm down to ℓ, then 3 cm more to n. 2 + 3 = 5."
- After (`c1`): "3 − 2 would fit if both lines were on the same side of ℓ. But m is above and n below, so the perpendicular crosses ℓ: 2 + 3 = 5 cm."
- After (`c6`): "Distances along one segment add, they don't multiply: 2 cm to ℓ, then 3 cm more. 2 + 3 = 5 cm."
- After (`c25`): "2.5 is halfway between 2 and 3. The perpendicular from m to n crosses ℓ: 2 cm plus 3 cm, 5 cm."
- Then: a gold perpendicular from m to n draws through ℓ with "2" and "3" stacking into "5" in teal.
- Teach after: "2 + 3 = 5 cm."

**27. `resolve`** · scene · HOOK RESOLVED
- Screen: back to the ship and the coast; a straight stretch of the coast near S is highlighted; the gold perpendicular from S to it with a square; a dashed white line parallel to that stretch, labeled "200 miles".
- Learn: "Back to the ship. Its distance from a straight shore is its perpendicular segment. The limit is a line parallel to the shore, 200 miles out."
- Teach: "The ship's distance: its perpendicular."

**28. `takeaway`** · reveal
- Screen: `CH6.keep`: "1. The perpendicular segment from a point to a line is the shortest." "2. Distance from a point to a line: the length of that segment." "3. Parallel lines: every perpendicular segment between them has the same length." "4. Distance between parallel lines: that length."
- Learn: "What to keep: distance always means the shortest way, and to a line the shortest way is the perpendicular. Parallel lines keep one distance apart."
- Teach: "Distance: the perpendicular."

**29. `teaser`** · TEASER
- Screen: a small concrete block in a grassy pasture with a round metal disk on top marked with a small cross.
- Learn: "Next: a small bronze disk in a Kansas pasture, the starting point for mapping a whole continent with triangles."
- Teach: "Next: The Angles of a Triangle."

**Teacher's guide.**
- Big idea: distance is measured along the shortest path. From a point to a line the shortest segment is the perpendicular one (proved with the Exterior Angle Theorem and the larger-angle, longer-side theorem), which defines the distance from a point to a line; perpendicular segments between two parallel lines are all equal, which defines the distance between them. Time: about 15 minutes.
- Concepts and how they are covered: *distance as the shortest segment* (`ship` to `straight-shore`); *the perpendicular is shortest* (`shortest-guess`, `slide-explore`, `name-perp` to `proof-table`); *distance from a point to a line* (`definition-point`, `confess`, `cor-figure`, `which-segment`); *parallel lines stay equally far apart* (`two-lines` to `definition-lines`); *distances between lines that add* (`mn-setup` to `your-turn`).
- Examples: the ship off Alaska and the 200-mile limit; S 3 units above ℓ (SA = 3; with B 3.2 units along, SB ≈ 4.39); the surfer's paths from the first lesson; △COR (CO = 3, OR = 4, ON = 2.4); parallels 2.5 units apart; m 2 cm above ℓ, n 3 cm below, 5 cm apart.
- Where students go wrong: measuring the distance to a line along any segment, or along a side of a triangle instead of the perpendicular; thinking the distance between parallels depends on where it is measured; subtracting distances on opposite sides of a line (the tempting 1 cm); forgetting that the theorem needs a straight line (a jagged coast has no single perpendicular).
- Background for the teacher: real fishing zones (exclusive economic zones, up to 200 nautical miles) are measured from baselines that follow the coast, so the boundary is not one straight line; the lesson keeps to the straight-shore case its theorem covers. The proof of the Equal Perpendiculars Theorem uses the Two Perpendiculars Test (AB ∥ CD) and the Alternate Interior Angles Property twice. Further problems from the lesson: with WH ∥ TE, WT ⊥ TE and HA ⊥ TE: WT is the only line at T perpendicular to TE (perpendicular through a point on a line); WT ∥ HA (Two Perpendiculars Test); WT ⊥ WH (Perpendicular to Parallels Property); WT = HA (Equal Perpendiculars Theorem); HA < HE for any other point E of TE (Shortest Segment Theorem). In BALY with BA ∥ YL, YB ∥ LA, BE ⊥ YL and BR ⊥ LA: the distance between BA and YL is BE, between YB and LA is BR.

---

### 3.6 `06-6-the-angles-of-a-triangle` — "The Angles of a Triangle"

**From the source.**
- Opening scene: in a pasture at Meades Ranch, Kansas, a concrete block holds a bronze disk marked with a small cross: the starting point from which the whole North American continent was mapped. Surveyors mapped the United States by *triangulation*, locating points through a network of triangles, part of which shows on a map of Kansas. A basic step is measuring the triangles' angles; one check of a triangle's accuracy is the sum of its angles, which should be exactly 180°. That is easy to prove with the Parallel Postulate.
- Text: the Triangle Angle Sum Theorem, proved by drawing through C the line DE parallel to AB (Parallel Postulate), using alternate interior angles (∡1 = ∡A, ∡3 = ∡B), the linear pair at C and the Betweenness of Rays Theorem, then substitution; its corollaries (third angles; the acute angles of a right triangle are complementary; each angle of an equilateral triangle is 60°); the Exterior Angle Sum Theorem (an exterior angle equals the sum of the remote interior angles), proved from the angle sum and the linear pair, sharpening the earlier Exterior Angle Theorem.
- Problems used: △OAR with ∡O = 5° and ∡A = 25° (∡R = 150°, an obtuse triangle); △RIG with ∡R = 30° and ∡I = 75° (∡G = 75°, isosceles); △TAC and △KLE with ∡T = ∡K and ∡A = ∡L (∡C = ∡E); right △JIB with the right angle at J (∠I and ∠B complementary); △RUN with UN ⊥ RN, ∡R = (3x + 5)°, ∡U = (4x − 6)° (x = 13, ∡R = 44°, ∡U = 46°, not isosceles); equilateral △BOW (60° each).
- Guide only: △SIL with S-A-I, ∡SAL = (−25x)°, ∡ALI = (35 − x)°, ∡I = (x + 65)° (x = −4: ∡SAL = 100°, ∡ALI = 39°, ∡I = 61°; △SIL is not equilateral); the six exterior angles of a triangle (two at each corner) always add to 720°.
- Not used: the map of Kansas with its triangles (no numbers survive in the text: the resolve uses no measured values); the figures of the problems that find a marked angle (lost).

**Colors.** Triangles and lines white; ∡A and its copies gold; ∡B and its copies pink; ∡C (the triangle's angle at C, ∠2 in the proof) periwinkle; exterior angles lavender; right-angle squares and equal-side ticks white; in the other triangles, the same three colors go to the angles in the order named (first gold, second pink, third periwinkle).

**World.**
- Ranch: a fence line, grass strokes, the concrete block (a short box in side view) with a disk on top and a small cross; box [−6, −2, 6, 3.5]. Kansas: a simplified state outline (a rectangle with a notched upper-right corner) with a net of about 14 triangles; an arrow marks Meades Ranch near the middle; box [−7, −3.4, 7, 3.4].
- Explore triangle: A (−3, −1.5), B (3, −1.5), C (0.6, 2.2); corners draggable inside [−6, −3, 6, 3.2], no angle under 12°; readouts rounded to whole degrees, and their sum (the sum of the rounded readouts).
- Confession shape: A (−3, 0), B (3, 0), C (1.046, 3.468): angles 40.6°, 60.6°, 78.8°, readouts 41, 61, 79, sum of readouts 181.
- Proof: A (−3, −1.5), B (3, −1.5), C (0.6, 2.2); line DE through C parallel to AB, from D (−4.5, 2.2) to E (5.5, 2.2); at C, ∠1 = ∠DCA, ∠2 = ∠ACB, ∠3 = ∠BCE.
- △OAR: O (−4.5, 0), A (4.5, 0), R (3.078, 0.663); for `your-turn`, side AR extends past R to X (1.719, 1.297), and the exterior angle at R is ∠ORX; box [−5.5, −1.2, 6.5, 2.2]. The triangle is very flat; on a phone the camera frames it full width and the labels sit outside.
- △RIG: R (−3.5, 0), I (2.5, 0), G (1.696, 3); RI = RG = 6.
- △RUN: N (0, 0) with the right angle, U (0, 3.2), R (3.314, 0); ∡R = 44°, ∡U = 46°.
- △BOW: B (0, 0), W (4, 0), O (2, 3.464).
- △TAC and △KLE: two triangles with angles 55°, 70°, 55° (TAC: T (−6, 0), A (−2, 0); KLE: same shape, turned 20° and moved right).
- Exterior angle figure: A (−3, 0), B (0.5, 3), C (2.5, 0), D (5.5, 0) (AC extended past C); ∠1 = ∠ACB, ∠2 = ∠BCD.

**Beats.**

**2. `meades`** · scene · HOOK
- Screen: (Ranch) grass and a fence draw on; the concrete block rises; the disk and its small cross draw last, with a glint.
- Learn: "In a pasture at Meades Ranch, Kansas, sits a concrete block with a bronze disk marked by a small cross. Maps of all North America started from it."
- Teach: "A survey mark at Meades Ranch, Kansas."

**3. `triangulation`** · scene
- Screen: (Kansas) the state outline draws; from the arrow at Meades Ranch, triangles spread outward one by one in a net.
- Learn: "From that point, surveyors covered the land with a net of triangles, measuring their angles to fix where places are. This is called *triangulation*."
- Teach: "Triangulation: a net of triangles."

**4. `check-idea`** · narration
- Screen: one triangle of the net lifts out, enlarges to the middle, and three gray arcs mark its angles with "?".
- Learn: "To check their work, surveyors add up each triangle's three angles. For every triangle, the sum should be the same exact number."
- Teach: "They check each triangle's angle sum."

**5. `sum-guess`** · guess
- Screen: four option boxes.
- Learn: "What should the three angles of every triangle add up to? Tap 90°, 180°, 360° or It depends on the triangle."
- Teach: "Tap 90°, 180°, 360° or It depends."
- Interaction: `W.options` ids `d90` ("90°"), `d180` ("180°"), `d360` ("360°"), `dep` ("It depends on the triangle"). Right: `d180`. Walkthrough right `h.clickSel('[data-opt="d180"]')`, wrong `h.clickSel('[data-opt="dep"]')`.
- After (right): "180°, as a straight angle. Try it next on triangles of your own."
- After (`dep`): "It doesn't depend: every triangle's angles add to 180°. Try it next on triangles of your own."
- After (`d360`): "360° is a full turn. A triangle's three angles add to half of that, 180°. Try it next."
- After (`d90`): "90° is a right angle, and one angle of a triangle can be that big alone. The three add to 180°. Try it next."
- Teach after: "Next: try your own triangles."

**6. `drag-explore`** · explore
- Screen: (Explore triangle) △ABC with white handles at its corners; the arcs gold (A), pink (B), periwinkle (C) with rounded measures; a HUD row: "∡A + ∡B + ∡C = 52 + 61 + 67 = 180" in matching colors, updated live (a lesson-local HUD row; each value is the rounded `CH6.angles3` measure, and the sum is the sum of the rounded values).
- Learn: "Drag the white corners of △ABC to make all kinds of triangles. The three angles change; watch their sum in the row of numbers."
- Teach: "Drag the white corners of triangle ABC."
- Interaction: lesson-local: a `W.dragPoint` on each corner (bounds [−6, −3, 6, 3.2]) moves the `CH6.triangle` with `tri.set`; a move that would make any angle smaller than 12° is refused (the corner stays at its last allowed place). Done when the corners have been released 3 times (the caption shows "3 shapes to try", counting down). Walkthrough `h.drag([0.6, 2.2], [-1.5, 2.6])`, `h.drag([3, -1.5], [4.5, -0.5])`, `h.drag([-3, -1.5], [-4, -2.5])`.
- After (done): "Wide or narrow, tall or flat: the sum comes out 180 every time, or so the readouts say."
- Teach after: "The sum stays put."

**7. `confess`** · reveal · CONFESSION
- Screen: the handles fade; the triangle glides (`tri.morphTo`) to the confession shape; the readouts show 41 + 61 + 79 = 181; "181" pulses gray; then each readout grows one decimal: 40.6, 60.6, 78.8.
- Learn: "I have to confess: those readouts were rounded to whole degrees. In this triangle they add to 181. Measuring can never show “exactly 180”."
- Teach: "Rounded readouts can add to 181."

**8. `need-proof`** · scene
- Screen: (Proof) the triangle returns to the proof shape, decimals gone; a white line DE draws through C, parallel to AB, with chevrons on both.
- Learn: "A proof can. The key is the Parallel Postulate: through C there is exactly one line parallel to AB. Draw it: line DE."
- Teach: "Through C: line DE ∥ AB."

**9. `three-at-c`** · scene
- Screen: at C three arcs draw: ∠1 (between CD and CA) gray, ∠2 (the triangle's angle, ∠ACB) periwinkle, ∠3 (between CB and CE) gray; labels 1, 2, 3.
- Learn: "Line DE makes three angles at C: ∠1, then ∠2, the triangle's own angle at C, then ∠3. Together they fill the straight line DE."
- Teach: "Three angles at C: ∠1, ∠2, ∠3."

**10. `match-a`** · guess
- Screen: ∠A gold; the three angles at C are tappable sectors.
- Learn: "One angle at C equals ∠A. Which one? Tap ∠1, ∠2 or ∠3."
- Teach: "Tap ∠1, ∠2 or ∠3 at C."
- Interaction: `W.choice` over three `AN.fan` sectors at C (`data-sector`). Right: ∠1. Walkthrough right `h.tapWorld(fan.sectorPoint('d', 'a'))` (inside ∠1), wrong `h.tapWorld(fan.sectorPoint('b', 'e'))` (inside ∠3).
- After (right): "∠1. Line AC is a transversal of DE ∥ AB, and ∠1 and ∠A are alternate interior angles, so ∡1 = ∡A."
- After (∠3): "∠3 sits by side CB: it matches ∠B. ∠1 and ∠A are alternate interior angles along AC, so ∡1 = ∡A."
- After (∠2): "∠2 is the triangle's own angle at C. ∠1 and ∠A are alternate interior angles along AC: ∡1 = ∡A."
- Then: a gold copy of ∠A flies up to C and lands on ∠1.
- Teach after: "∡1 = ∡A."

**11. `match-b`** · reveal
- Screen: ∠B pink; a pink copy flies up to C and lands on ∠3.
- Learn: "In the same way, line BC is a transversal, and ∠3 and ∠B are alternate interior angles. So ∡3 = ∡B."
- Teach: "∡3 = ∡B."

**12. `straight`** · reveal
- Screen: the gold, periwinkle and pink wedges at C glow in a row along DE; "∡1 + ∡2 + ∡3 = 180°" writes, then ∡1 and ∡3 swap for ∡A and ∡B: "∡A + ∡C + ∡B = 180°".
- Learn: "The three angles at C fill a straight line: 180°. They are copies of ∠A, ∠C and ∠B. So ∡A + ∡B + ∡C = 180°."
- Teach: "∡A + ∡B + ∡C = 180°."

**13. `sum-theorem`** · reveal
- Screen: card: "Triangle Angle Sum Theorem" / "The sum of the measures of the angles of a triangle is 180°." DE flashes.
- Learn: "The argument works for every triangle: the Triangle Angle Sum Theorem. It leans on the Parallel Postulate: one parallel through C, no more."
- Teach: "The Triangle Angle Sum Theorem."

**14. `oar`** · guess
- Screen: (△OAR) the flat triangle draws; "∡O = 5°" gold, "∡A = 25°" pink, ∠R periwinkle with "?". Three option boxes.
- Learn: "Triangle OAR has ∡O = 5° and ∡A = 25°. How big is ∡R? Tap 30°, 60° or 150° below."
- Teach: "Tap 30°, 60° or 150°."
- Interaction: `W.options` ids `d30` ("30°"), `d60` ("60°"), `d150` ("150°"). Right: `d150`. Walkthrough right `h.clickSel('[data-opt="d150"]')`, wrong `h.clickSel('[data-opt="d30"]')`.
- After (right): "150°: the three angles add to 180°, so ∡R = 180 − (5 + 25) = 150°."
- After (`d30`): "30° is ∡O + ∡A. The three angles add to 180°, so ∡R = 180 − 30 = 150°."
- After (`d60`): "60° fits an equilateral triangle, not this one. ∡R = 180 − (5 + 25) = 150°."
- Teach after: "∡R = 150°."

**15. `oar-kind`** · narration
- Screen: the 150° arc pulses; the word "obtuse" writes.
- Learn: "With a 150° angle, △OAR has an obtuse angle: it's an *obtuse triangle*. A triangle can have at most one, since two would already pass 180°."
- Teach: "An obtuse triangle."

**16. `corollary-word`** · narration
- Screen: three empty card outlines appear in a row.
- Learn: "Three quick consequences follow, each a *corollary*: a theorem that follows easily from another one."
- Teach: "Three corollaries."

**17. `third-angles`** · reveal
- Screen: (△TAC, △KLE) the two triangles; ∠T and ∠K gold, ∠A and ∠L pink; ∠C and ∠E periwinkle with "?", then "=" between them; the first card fills: "Third Angles Corollary".
- Learn: "If two angles of one triangle equal two angles of another, the third angles are equal: each is 180° minus the same sum."
- Teach: "Third Angles Corollary."

**18. `right-tri`** · reveal
- Screen: right △JIB with its square at J; ∠I and ∠B gold and pink, with "∡I + ∡B = 90°"; the second card fills: "Right Triangle Corollary".
- Learn: "In a right triangle the right angle takes 90° of the 180°, leaving 90° for the other two. So the two acute angles are complementary."
- Teach: "Right Triangle Corollary."

**19. `run-guess`** · guess
- Screen: (△RUN) the right angle at N; "∡R = (3x + 5)°" gold, "∡U = (4x − 6)°" pink. Three option boxes.
- Learn: "In △RUN, UN ⊥ RN, so the right angle is at N. ∡R = (3x + 5)° and ∡U = (4x − 6)°. Find x. Tap a value below."
- Teach: "Tap a value of x."
- Interaction: `W.options` ids `x13` ("x = 13"), `x11` ("x = 11"), `x26` ("x ≈ 25.9"). Right: `x13`. Walkthrough right `h.clickSel('[data-opt="x13"]')`, wrong `h.clickSel('[data-opt="x11"]')`.
- After (right): "x = 13. The acute angles add to 90°: (3x + 5) + (4x − 6) = 90, so 7x = 91. Then ∡R = 44° and ∡U = 46°."
- After (`x11`): "That sets ∡R = ∡U, but nothing says they're equal. They're complementary: 7x − 1 = 90, so x = 13: 44° and 46°."
- After (`x26`): "That makes them add to 180°, but the right angle at N already takes 90°. They add to 90°: 7x − 1 = 90, x = 13."
- Teach after: "x = 13: 44° and 46°."

**20. `equilateral`** · reveal
- Screen: (△BOW) the triangle with a tick on each side; three equal white arcs; "180° ÷ 3 = 60°"; the third card fills: "Equilateral Triangle Corollary".
- Learn: "An equilateral triangle has all three sides equal, so all three angles are equal too. Each is 180° ÷ 3 = 60°."
- Teach: "Equilateral Triangle Corollary."

**21. `rig`** · guess
- Screen: (△RIG) "∡R = 30°" gold, "∡I = 75°" pink, ∠G "?". Three option boxes.
- Learn: "Triangle RIG has ∡R = 30° and ∡I = 75°. How big is ∡G? Tap 45°, 75° or 105° below."
- Teach: "Tap 45°, 75° or 105°."
- Interaction: `W.options` ids `d45` ("45°"), `d75` ("75°"), `d105` ("105°"). Right: `d75`. Walkthrough right `h.clickSel('[data-opt="d75"]')`, wrong `h.clickSel('[data-opt="d105"]')`.
- After (right): "75°: 180 − (30 + 75) = 75. So ∠I and ∠G are equal."
- After (`d105`): "105° is 30 + 75. The three angles add to 180°: ∡G = 180 − 105 = 75°."
- After (`d45`): "That would make the sum 150°. ∡G = 180 − (30 + 75) = 75°."
- Teach after: "∡G = 75°."

**22. `rig-sides`** · reveal
- Screen: ∠I and ∠G periwinkle; the sides across from them, RG and RI, get one tick each.
- Learn: "Two equal angles mean the sides across from them are equal, as with isosceles triangles: RG = RI. So △RIG is isosceles."
- Teach: "RG = RI: isosceles."

**23. `exterior-recall`** · scene
- Screen: (Exterior angle figure) △ABC; side AC extends past C to D; ∠2 = ∠BCD lavender; ∠1 = ∠ACB periwinkle; ∠A gold and ∠B pink.
- Learn: "Extend side AC past C: ∠2 is an exterior angle, forming a linear pair with ∠1. Earlier we proved ∠2 is larger than ∠A and than ∠B."
- Teach: "Exterior angle ∠2 at C."

**24. `exterior-guess`** · guess
- Screen: two lines write: "∡1 + ∡2 = 180°" and "∡A + ∡B + ∡1 = 180°". Three option boxes (KaTeX).
- Learn: "∡1 + ∡2 = 180° (a linear pair) and ∡A + ∡B + ∡1 = 180°. So what does ∡2 equal? Tap one below."
- Teach: "Tap what ∡2 equals."
- Interaction: `W.options` with `tex` ids `sum` ("∡A + ∡B"), `one` ("180° − ∡A − ∡B"), `a` ("∡A"). Right: `sum`. Walkthrough right `h.clickSel('[data-opt="sum"]')`, wrong `h.clickSel('[data-opt="one"]')`.
- After (right): "Both sums are 180°, so ∡1 + ∡2 = ∡A + ∡B + ∡1. Take ∡1 away from both sides: ∡2 = ∡A + ∡B."
- After (`one`): "180° − ∡A − ∡B is ∡1, the triangle's own angle at C. Take ∡1 from both equal sums: ∡2 = ∡A + ∡B."
- After (`a`): "∡2 is larger than ∡A alone. Both sums are 180°, so ∡1 + ∡2 = ∡A + ∡B + ∡1: ∡2 = ∡A + ∡B."
- Then: the gold ∠A and pink ∠B wedges slide to C and fill ∠2 exactly.
- Teach after: "∡2 = ∡A + ∡B."

**25. `exterior-theorem`** · reveal
- Screen: card: "Exterior Angle Sum Theorem" / "An exterior angle of a triangle equals the sum of the two remote interior angles."
- Learn: "So an exterior angle isn't just larger than each remote interior angle: it equals their sum. The Exterior Angle Sum Theorem."
- Teach: "The Exterior Angle Sum Theorem."

**26. `your-turn`** · guess · YOUR TURN
- Screen: back to △OAR, with ∡O = 5°, ∡A = 25°, ∡R = 150°; side AR extends past R; the lavender exterior angle at R with "?". Three option boxes.
- Learn: "Your turn. In △OAR, ∡O = 5°, ∡A = 25° and ∡R = 150°. How big is the exterior angle at R? Tap 30°, 150° or 180°."
- Teach: "Your turn: tap 30°, 150° or 180°."
- Interaction: `W.options` (`markWrong: true`) ids `e30` ("30°"), `e150` ("150°"), `e180` ("180°"). Right: `e30`. Walkthrough right `h.clickSel('[data-opt="e30"]')`, wrong `h.clickSel('[data-opt="e150"]')`.
- Tempting wrong answer: 150°, the angle at R just found.
- After (right): "30°: the sum of the remote interior angles, 5 + 25. It also forms a linear pair with the 150° angle: 180 − 150 = 30."
- After (`e150`): "150° is the triangle's own angle at R. The exterior angle is its linear-pair partner: 180 − 150 = 30°, which is also 5 + 25."
- After (`e180`): "180° is the whole straight line at R. The exterior angle is only the part outside the triangle: 180 − 150 = 30°."
- Teach after: "Exterior angle at R: 30°."

**27. `resolve`** · scene · HOOK RESOLVED
- Screen: back to the Kansas net; one triangle lifts out with three gray arcs; "180°" writes inside it; a second triangle shows "≠ 180°" in gray and its arcs flash "remeasure".
- Learn: "Back to Kansas. Every triangle's angles add to exactly 180°, so when a triangle's measured angles don't, the surveyors know a measurement is off."
- Teach: "Exactly 180°: the surveyors' check."

**28. `takeaway`** · reveal
- Screen: `CH6.keep`: "1. Angles of a triangle: ∡A + ∡B + ∡C = 180° (from the Parallel Postulate)." "2. Two angles match → the third matches." "3. Right triangle: the acute angles add to 90°." "4. Equilateral: 60° each." "5. Exterior angle = sum of the two remote interior angles."
- Learn: "What to keep: a triangle's three angles always add to exactly 180°, and the corollaries and the exterior angle rule all follow from that."
- Teach: "180°, and what follows."

**29. `teaser`** · TEASER
- Screen: a hang glider's sail drawn as two triangles sharing an edge, gliding across.
- Learn: "Next: a hang glider whose sail is two matching triangles. Which parts must match to prove two triangles are exact copies?"
- Teach: "Next: Two More Ways to Prove Triangles Congruent."

**Teacher's guide.**
- Big idea: the angles of every triangle add to exactly 180°, a fact measuring can suggest but only a proof can show; the proof rests on the Parallel Postulate. Three corollaries and the Exterior Angle Sum Theorem follow at once. Time: about 15 minutes.
- Concepts and how they are covered: *the angle sum, suggested* (`meades` to `drag-explore`); *measuring is not proving* (`confess`); *the angle sum, proved* (`need-proof` to `sum-theorem`: the parallel through C and alternate interior angles); *using it* (`oar`, `oar-kind`); *corollaries* (`corollary-word` to `equilateral`, with `run-guess`); *equal angles, equal sides* (`rig`, `rig-sides`); *the exterior angle* (`exterior-recall` to `your-turn`).
- Examples: Meades Ranch and triangulation; the explore triangle and the 40.6°, 60.6°, 78.8° triangle whose rounded readouts add to 181; △OAR (5°, 25°, 150°; exterior angle at R 30°); △TAC and △KLE; △JIB; △RUN (x = 13; 44°, 46°); △BOW (60°); △RIG (75°, isosceles).
- Where students go wrong: trusting measured sums (rounding, protractor error); subtracting only one angle from 180°; giving the interior angle when the exterior angle is asked (the tempting 150°); setting the acute angles of a right triangle equal (x = 11) or adding them to 180°; thinking a triangle could have two obtuse or two right angles.
- Background for the teacher: Meades Ranch was the origin of the North American Datum of 1927; the mark there is called "Meades Ranch Triangulation Station". On the curved Earth, the angles of a large surveyed triangle add to slightly more than 180° (about 1″ for every 196 km² of area), and surveyors correct for it; the lesson's flat-plane theorem is exact for flat triangles, and it depends on the Parallel Postulate (in geometries without it, the sum is not 180°). Further problems from the lesson: in △SIL with A between S and I, ∡SAL = (−25x)°, ∡ALI = (35 − x)°, ∡I = (x + 65)°: the exterior angle at A gives −25x = 100, x = −4, so ∡SAL = 100°, ∡ALI = 39°, ∡I = 61°, and △SIL is not equilateral. A triangle has six exterior angles, two at each corner; they always add to 720°, since each corner's two add to 2(180° − its angle), and 6 · 180° − 2 · 180° = 720°.

---

### 3.7 `06-7-two-more-ways-to-prove-triangles-congruent` — "Two More Ways to Prove Triangles Congruent"

**From the source.**
- Opening scene: the Rogallo, a popular kind of hang glider, named for the engineer who invented the design in the 1940s, meant as a possible vehicle for returning from space. Its sail is two congruent triangles, ABC and ADC, that share side AC. SAS (AB = AD and ∠1 = ∠2 at A), ASA (∠1 = ∠2 and ∠3 = ∠4 at C) and SSS (AB = AD and BC = DC) would each show the halves congruent. Are there other sets of parts that work? Yes: this lesson gives two.
- Text: the AAS Congruence Theorem, proved from the third angles and ASA; it works for all triangles; the HL Congruence Theorem, for right triangles only, proved by extending DF to G with FG = AC (the Ruler Postulate), △ABC ≅ △GEF (SAS), GE = AB = DE, so ∡D = ∡G (isosceles), and ∡G = ∡A, then AAS.
- Problems used: in △SAV and △ORY, ∠A and ∠R are right angles and AV = RY; the third pair needed for ASA (∠V = ∠Y), SAS (SA = OR), HL (SV = OY) and AAS (∠S = ∠O); whether three equal angles make triangles congruent (no); whether two sides and the angle opposite one of them do (no); the figure with IM ⊥ MT, IN ⊥ NT, IM = IN, ∡NIT = (x² + 10x)°, ∡ITN = (50 − x²)° (x = 4; ∡NIT = 56°, ∡ITN = 34°, ∡MIN = 112°); two triangles with sides 5.4, 3.6, 2.4 cm and 8.1, 5.4, 3.6 cm that have five pairs of equal parts and are not congruent.
- Guide only: whether a hypotenuse and an acute angle are enough (yes, by AAS); △CPK with KI ⊥ CP, CL ⊥ KP and KI = CL is isosceles (HL).
- Not used: the figures for naming congruence reasons among three triangles and for "do you know they are congruent from the marks" (lost); a proof whose given is unreadable in the text copy.
- Ours: the AAS triangle (50°, 70°, side 3.2), the AAA triangles (50°, 60°, 70°) and the SSA numbers (35°, 5, 3.4; right case 90°, 5, 5.8) are figure values chosen for clear drawings; captions present them as examples.

**Colors.** Triangles white; the first matching pair of angles gold, the second pink, the third periwinkle (in each figure, the pairs in the order the caption names them); hypotenuses lavender and legs teal once those words exist (`legs-hyp` on); right-angle squares and equal-side ticks white; the swinging side BC in `ssa-explore` white with a white handle; landing spots blue once found.

**World.**
- Glider: nose A (0, 2.8), C (0, −1.8), wingtips B (−3.8, −2.4) and D (3.8, −2.4); ∠1 = ∠BAC, ∠2 = ∠DAC (36.2° each), ∠3 = ∠BCA, ∠4 = ∠DCA (99.0° each), ∡B = ∡D = 44.9°; a thin control bar (a small triangle under C) and a pilot outline; box [−5, −3.6, 5, 3.6].
- AAS: A (−5.8, −1), B (−2.182, −1), C (−3.277, 2.007); D (1.8, −1), E (5.418, −1), F (4.323, 2.007); ∡A = ∡D = 50°, ∡B = ∡E = 70°, ∡C = ∡F = 60°, BC = EF = 3.2; box [−6.6, −1.8, 6.2, 2.8].
- AAA: A (−5.8, −1.2), B (−2.8, −1.2), C (−4.023, 0.918); the bigger copy D (0.2, −1.2), E (4.7, −1.2), F (2.866, 1.977) (1.5 times as big); ∡A = ∡D = 50°, ∡B = ∡E = 60°, ∡C = ∡F = 70°; box [−6.6, −2, 5.5, 2.8].
- SSA: A (0, 0), the ray of ∠A at 35° (to length 7), B (5, 0); side BC of length 3.4 swings around B as an `AN.fan` ray `bc` (range 60° to 175°, snap 0.5°, start 125°); it lands on the ray at C₁ (1.859, 1.302) (fan angle 157.5°) and C₂ (4.851, 3.397) (fan angle 92.5°); box [−1, −1, 6.5, 4.4].
- Right case: A (0, 0) with a right angle; the ray of ∠A straight up (to length 4); B (5, 0); a gray arc of radius 5.8 around B meets the ray at (0, 2.939) and the opposite ray, drawn gray dashed, at (0, −2.939); box [−1.5, −3.6, 6.5, 4.2].
- Legs and hypotenuse: a right triangle (−2.5, −1.2), (2.5, −1.2), (−2.5, 2), right angle at (−2.5, −1.2).
- HL proof: C (−5.5, −1), A (−2.5, −1), B (−5.5, 3) with the right angle at C; F (2.5, −1), D (5.5, −1), E (2.5, 3) with the right angle at F; G (−0.5, −1) on the ray from D through F, with FG = AC = 3; box [−6.5, −2, 6.5, 4].
- SAV: A (−4.5, −1), S (−4.5, 2.2), V (−1.5, −1); R (4.5, −1), O (4.5, 2.2), Y (1.5, −1) (a mirror image); right angles at A and R; box [−5.5, −2, 5.5, 3].
- IMT: I (−3, 0), T (3, 0), M (−1.124, 2.782), N (−1.124, −2.782); right angles at M and N; box [−4, −3.6, 4, 3.6].
- Five parts (0.75 world units per cm): A (−6.5, −1), B (−2.45, −1), C (−3.975, −0.044); D (−1.2, −1), E (4.875, −1), F (2.587, 0.434); ∡A = ∡D ≈ 20.7°, ∡B = ∡E ≈ 32.1°, ∡C = ∡F ≈ 127.2°; AB = DF = 5.4 cm, AC = EF = 3.6 cm, BC = 2.4 cm, DE = 8.1 cm; box [−7, −2, 5.5, 1.6].

**Beats.**

**2. `glider`** · scene · HOOK
- Screen: (Glider) the sail draws on as a wide arrowhead, then the control bar and the pilot; the glider drifts slowly left to right and settles in the middle.
- Learn: "This hang glider's design is named for Francis Rogallo, who invented it in the 1940s. NASA later tested it for bringing spacecraft back to Earth."
- Teach: "A Rogallo hang glider."

**3. `two-halves`** · scene
- Screen: labels A, B, C, D appear; side AC flashes; the left half fills faint white, then the right half.
- Learn: "Its sail is two triangles, ABC and ADC, sharing side AC down the middle. They are congruent: exact copies of each other."
- Teach: "Two triangles sharing side AC."

**4. `sas-recall`** · reveal
- Screen: AB and AD get one tick each; ∠1 and ∠2 gold; a small "SAS" tag appears beside the glider.
- Learn: "We already know ways to prove it. If AB = AD and ∠1 = ∠2, then with side AC shared, the halves are congruent by SAS."
- Teach: "SAS: AB = AD, ∠1 = ∠2."

**5. `asa-recall`** · reveal
- Screen: the ticks fade; ∠1 and ∠2 stay gold; ∠3 and ∠4 pink at C; AC flashes; tag "ASA".
- Learn: "Or if ∠1 = ∠2 and ∠3 = ∠4: two angles and the shared side AC between them. That's ASA."
- Teach: "ASA: ∠1 = ∠2, ∠3 = ∠4."

**6. `sss-recall`** · reveal
- Screen: the arcs fade; AB, AD one tick each; BC, DC two ticks each; AC flashes; tag "SSS".
- Learn: "Or if AB = AD and BC = DC: with AC shared, all three sides match. That's SSS."
- Teach: "SSS: all three sides."

**7. `question`** · narration
- Screen: the glider shrinks to a corner; four gray tags appear in a row: "AAS?", "AAA?", "SSA?" and a plain "?" (it becomes "HL?" in `hl-guess`, once the words exist).
- Learn: "Are there other sets of three parts that prove triangles congruent? Let's test four sets. Some work, and some don't."
- Teach: "Test four more sets of parts."

**8. `aas-setup`** · scene
- Screen: (AAS) △ABC and △DEF draw on; ∠A, ∠D gold; ∠B, ∠E pink; BC and EF one tick each; the "AAS?" tag moves above.
- Learn: "In △ABC and △DEF, ∠A = ∠D, ∠B = ∠E and BC = EF. This side is across from ∠A, not between the two angles."
- Teach: "Two angles and a side not between them."

**9. `aas-guess`** · guess
- Screen: two option boxes.
- Learn: "Two angles and a side across from one of them: must the triangles be congruent? Tap Yes, always or Not always."
- Teach: "Tap Yes, always or Not always."
- Interaction: `W.options` ids `yes` ("Yes, always"), `no` ("Not always"). Right: `yes`. Walkthrough right `h.clickSel('[data-opt="yes"]')`, wrong `h.clickSel('[data-opt="no"]')`.
- After (right): "Yes, always. The reason: two pairs of equal angles bring a third pair with them."
- After (`no`): "They must be congruent. The reason: two pairs of equal angles bring a third pair with them."
- Teach after: "Yes: congruent."

**10. `aas-why`** · reveal
- Screen: ∠C and ∠F appear periwinkle with "=" between them; then BC glows with the pink ∠B and periwinkle ∠C at its ends, and the tag "ASA" appears.
- Learn: "∠A = ∠D and ∠B = ∠E, so ∠C = ∠F (Third Angles Corollary). Now BC = EF lies between two pairs of equal angles: ASA."
- Teach: "Third angles, then ASA."

**11. `aas-name`** · reveal
- Screen: card: "AAS Congruence Theorem" / "If two angles and the side opposite one of them in one triangle are equal to the corresponding parts of another triangle, the triangles are congruent." The tag "AAS?" turns to "AAS ✓" in white.
- Learn: "Two angles and a side across from one of them: the AAS Congruence Theorem. Like SAS, ASA and SSS, it works for any triangles."
- Teach: "The AAS Congruence Theorem."

**12. `aaa-setup`** · scene
- Screen: (AAA) △ABC draws with arcs 50° gold, 60° pink, 70° periwinkle; to the right, three loose arcs of the same sizes and colors, with "△DEF" and "?" above them.
- Learn: "Now three angles. △ABC has angles of 50°, 60° and 70°. Triangle DEF has the same three angles."
- Teach: "Three pairs of equal angles."

**13. `aaa-guess`** · guess
- Screen: two option boxes.
- Learn: "If all three angles match, must the triangles be congruent? Tap Yes, always or Not always."
- Teach: "Tap Yes, always or Not always."
- Interaction: `W.options` ids `yes` ("Yes, always"), `no` ("Not always"). Right: `no`. Walkthrough right `h.clickSel('[data-opt="no"]')`, wrong `h.clickSel('[data-opt="yes"]')`.
- Then: the loose arcs fly into the corners of △DEF, which draws 1.5 times as big as △ABC.
- After (right): "Not always. Here △DEF has the same three angles but is 1.5 times as big: not congruent."
- After (`yes`): "Not so: here △DEF has the same three angles but is 1.5 times as big. Same angles, different triangles."
- Teach after: "Not always: same angles, bigger."

**14. `aaa-why`** · narration
- Screen: △DEF shrinks onto △ABC and grows back once; the tag "AAA?" turns to "AAA ✗" in gray (not red: red is only for a wrong pick).
- Learn: "Equal angles fix a triangle's shape, not its size. So three pairs of equal angles don't prove triangles congruent."
- Teach: "AAA: shape, not size."

**15. `ssa-setup`** · scene
- Screen: (SSA) point A, a gold 35° arc and its ray; AB = 5 along the bottom with "5"; at B a white segment BC of length 3.4 ("3.4") pointing up-left, not reaching the ray; the tag "SSA?" above.
- Learn: "Now two sides and an angle not between them. Take ∡A = 35°, AB = 5, and BC = 3.4. Side BC is across from ∠A."
- Teach: "∡A = 35°, AB = 5, BC = 3.4."

**16. `ssa-explore`** · explore
- Screen: side BC swings around B by a white handle at its free end; when the end touches the ray, the spot turns blue and the triangle it closes is drawn white.
- Learn: "Swing side BC around B by its white end. Find every spot where it lands on the ray from A: each one closes a triangle."
- Teach: "Drag the white end of side BC."
- Interaction: an `AN.fan` at B with ray `bc` (length 3.4), `fan.drag('bc', { range: [60, 175], snap: 0.5 })`. A landing counts when the ray is within 1° of 157.5° or 92.5°. Done when both have been found. After the first find the caption reads "One triangle. Is there another spot?". Walkthrough `h.drag(AN.polar([5, 0], 3.4, 125), AN.polar([5, 0], 3.4, 157.5))`, then `h.drag(AN.polar([5, 0], 3.4, 157.5), AN.polar([5, 0], 3.4, 92.5))`.
- After (done): "Two spots, two different triangles."
- Teach after: "Two spots: two triangles."

**17. `ssa-not`** · reveal
- Screen: both triangles drawn together, ABC₁ and ABC₂; ∡A, AB and BC marked in each; the tag "SSA?" turns to "SSA ✗" in gray.
- Learn: "Both triangles have ∡A = 35°, AB = 5 and BC = 3.4, yet they differ. So two sides and an angle not between them aren't enough."
- Teach: "SSA: not enough."

**18. `legs-hyp`** · narration
- Screen: (Legs and hypotenuse) a right triangle with its white square; the long side turns lavender with the label "hypotenuse"; the two other sides turn teal, each labeled "leg".
- Learn: "A right triangle has names for its sides. The side across from the right angle is the *hypotenuse*; the two sides of the right angle are its *legs*."
- Teach: "Hypotenuse and legs."

**19. `hl-guess`** · guess
- Screen: two right triangles side by side (the HL proof's △ABC and △DEF, without G): hypotenuses AB, DE lavender with one tick each; legs BC, EF teal with two ticks each; the tag "HL?". Two option boxes.
- Learn: "Two right triangles have equal hypotenuses and one pair of equal legs. Must they be congruent? Tap Yes, always or Not always."
- Teach: "Tap Yes, always or Not always."
- Interaction: `W.options` ids `yes` ("Yes, always"), `no` ("Not always"). Right: `yes`. Walkthrough right `h.clickSel('[data-opt="yes"]')`, wrong `h.clickSel('[data-opt="no"]')`.
- Tempting wrong answer: Not always, since this is two sides and an angle not between them, like SSA.
- After (right): "Yes, always, though it looks like SSA. The angle we know is a right angle, and that changes things. Watch."
- After (`no`): "It looks like SSA, but they must be congruent. The angle we know is a right angle, and that changes things. Watch."
- Teach after: "Yes, always."

**20. `right-case`** · reveal
- Screen: (Right case) the right angle at A, AB = 5, the up ray; a white side of length 5.8 swings from B as a gray arc draws; it touches the up ray once (blue dot); the arc's other crossing lands on the dashed ray below A, which is not part of the angle.
- Learn: "With a right angle at A, a swing from B meets the ray from A only once. Its other crossing lands below A, off the angle. One triangle."
- Teach: "A right angle leaves one spot."

**21. `hl-proof-1`** · scene
- Screen: (HL proof) △ABC and △DEF return; DF extends past F (dashed) to G; AC and FG turn teal with three ticks each; segment GE draws, gray.
- Learn: "Here's the proof. Hypotenuses AB = DE and legs BC = EF. Extend DF past F to a point G with FG = AC, and draw GE."
- Teach: "Extend DF to G with FG = AC."

**22. `hl-proof-2`** · guess
- Screen: △GEF outlined white; a white square at F inside △GEF (∠EFG); three option boxes.
- Learn: "△ABC and △GEF: AC = GF, BC = EF, and ∠C and ∠EFG are right angles. Why are they congruent? Tap SAS, ASA or SSS."
- Teach: "Tap SAS, ASA or SSS."
- Interaction: `W.options` ids `sas` ("SAS"), `asa` ("ASA"), `sss` ("SSS"). Right: `sas`. Walkthrough right `h.clickSel('[data-opt="sas"]')`, wrong `h.clickSel('[data-opt="asa"]')`.
- After (right): "SAS: two legs and the right angle between them. So △ABC ≅ △GEF, and their hypotenuses match: GE = AB."
- After (`asa`): "ASA needs two pairs of angles; we know one, the right angles, between two pairs of legs. That's SAS, so GE = AB."
- After (`sss`): "SSS needs GE = AB, which we don't know yet. Two legs and the right angle between them: SAS, so GE = AB."
- Then: GE turns lavender.
- Teach after: "SAS: so GE = AB."

**23. `hl-proof-3`** · reveal
- Screen: △DEG outlined; GE and DE lavender with one tick each; ∠G and ∠D gold.
- Learn: "GE = AB and AB = DE, so GE = DE. In △DEG two sides are equal, so the angles across from them are equal: ∡G = ∡D."
- Teach: "Isosceles △DEG: ∡G = ∡D."

**24. `hl-proof-4`** · reveal
- Screen: ∠A turns gold and a copy of it flies to G, landing on ∠G; then ∠A and ∠D glow, the right angles at C and F glow, AB and DE glow; the tag "AAS" appears.
- Learn: "From △ABC ≅ △GEF, ∡A = ∡G, so ∡A = ∡D. With the right angles and AB = DE across from them: AAS, △ABC ≅ △DEF."
- Teach: "∡A = ∡D, then AAS."

**25. `hl-name`** · reveal
- Screen: card: "HL Congruence Theorem" / "If the hypotenuse and a leg of one right triangle are equal to the corresponding parts of another right triangle, the triangles are congruent." The tag "HL?" turns to "HL ✓" in white.
- Learn: "So a hypotenuse and a leg are enough, but only in right triangles: the HL Congruence Theorem, for Hypotenuse and Leg."
- Teach: "The HL Congruence Theorem."

**26. `sav-guess`** · guess
- Screen: (SAV) right triangles SAV and ORY with squares at A and R; AV and RY teal with one tick each. Four option boxes.
- Learn: "△SAV and △ORY have right angles at A and R, and AV = RY. Which third pair proves them congruent by HL? Tap one below."
- Teach: "Tap the pair that gives HL."
- Interaction: `W.options` ids `hyp` ("SV = OY"), `leg` ("SA = OR"), `vy` ("∠V = ∠Y"), `so` ("∠S = ∠O"). Right: `hyp`. Walkthrough right `h.clickSel('[data-opt="hyp"]')`, wrong `h.clickSel('[data-opt="leg"]')`.
- After (right): "SV = OY: the hypotenuses, across from the right angles. With legs AV = RY, that's HL."
- After (`leg`): "SA = OR is a second pair of legs: with the right angles between them, that's SAS. HL needs the hypotenuses, SV = OY."
- After (`vy`): "∠V = ∠Y gives ASA, with AV = RY between the angles. HL needs the hypotenuses: SV = OY."
- After (`so`): "∠S = ∠O gives AAS: AV = RY is across from them. HL needs the hypotenuses: SV = OY."
- Teach after: "HL: SV = OY."

**27. `sav-table`** · reveal
- Screen: a four-row list beside the triangles: "SV = OY → HL", "SA = OR → SAS", "∠V = ∠Y → ASA", "∠S = ∠O → AAS"; each row lights its parts on the triangles in turn.
- Learn: "Each of the four choices works, each by a different rule. Only the hypotenuses make it HL."
- Teach: "Four pairs, four rules."

**28. `five-setup`** · scene
- Screen: (Five parts) △ABC and △DEF draw with side lengths in white; arcs: ∠A, ∠D gold "21°"; ∠B, ∠E pink "32°"; ∠C, ∠F periwinkle "127°"; AB and DF one tick each, AC and EF two ticks each.
- Learn: "△ABC has sides 5.4, 3.6 and 2.4 cm; △DEF has sides 8.1, 5.4 and 3.6 cm. Their angles match, and two pairs of sides match."
- Teach: "Five pairs of equal parts."

**29. `five-guess`** · guess
- Screen: two option boxes.
- Learn: "That's five pairs of equal parts: three angles and two sides. Must △ABC and △DEF be congruent? Tap Yes or No."
- Teach: "Tap Yes or No."
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right: `no`. Walkthrough right `h.clickSel('[data-opt="no"]')`, wrong `h.clickSel('[data-opt="yes"]')`.
- Then: AB and DF glow with the angles across from them (∠C, ∠E).
- After (right): "No: △DEF is 1.5 times as big. AB = DF, but AB is across from ∠C and DF across from ∠E. Equal parts in different places."
- After (`yes`): "No: △DEF is 1.5 times as big. AB = DF, yet AB is across from ∠C and DF across from ∠E. The parts must correspond."
- Teach after: "No: the parts don't correspond."

**30. `imt-setup`** · scene
- Screen: (IMT) the kite-shaped figure IMTN with segment IT; squares at M and N; IM and IN teal with one tick each; IT lavender; "∡NIT = (x² + 10x)°" gold, "∡ITN = (50 − x²)°" pink.
- Learn: "Here IM ⊥ MT, IN ⊥ NT and IM = IN. In right △INT, ∡NIT = (x² + 10x)° and ∡ITN = (50 − x²)°."
- Teach: "Right triangles IMT and INT."

**31. `imt-x`** · reveal
- Screen: "(x² + 10x) + (50 − x²) = 90" writes, then "10x + 50 = 90", "x = 4"; the labels become "56°" and "34°".
- Learn: "The acute angles of a right triangle add to 90°: (x² + 10x) + (50 − x²) = 90, so 10x = 40 and x = 4: ∡NIT = 56°, ∡ITN = 34°."
- Teach: "x = 4: 56° and 34°."

**32. `your-turn`** · guess · YOUR TURN
- Screen: the whole angle MIN at I gets a gray arc with "?". Four option boxes.
- Learn: "Your turn. How big is ∡MIN, the whole angle at I? Tap 56°, 68°, 112° or 124°."
- Teach: "Your turn: tap 56°, 68°, 112° or 124°."
- Interaction: `W.options` (`markWrong: true`) ids `d56` ("56°"), `d68` ("68°"), `d112` ("112°"), `d124` ("124°"). Right: `d112`. Walkthrough right `h.clickSel('[data-opt="d112"]')`, wrong `h.clickSel('[data-opt="d56"]')`.
- Tempting wrong answer: 56°, the angle just found.
- Then: △IMT and △INT flash; ∠MIT turns gold with "56°".
- After (right): "112°: △IMT ≅ △INT by HL (shared hypotenuse IT, legs IM = IN), so ∡MIT = 56° too, and 56 + 56 = 112."
- After (`d56`): "56° is only ∡NIT, the lower half. By HL, △IMT ≅ △INT, so the upper half is 56° too: ∡MIN = 112°."
- After (`d68`): "68° doubles ∡ITN, the angle at T. The two halves at I are 56° each (HL): ∡MIN = 112°."
- After (`d124`): "124° is 180 − 56. The two halves at I are equal by HL, 56° each: ∡MIN = 112°."
- Teach after: "∡MIN = 112°."

**33. `resolve`** · scene · HOOK RESOLVED
- Screen: (Glider) back in the middle; ∠1 and ∠2 gold; ∠B and ∠D pink; AC glows; the tag "AAS" appears; the glider drifts off to the right.
- Learn: "Back to the glider: if ∠1 = ∠2 and ∡B = ∡D, then with shared side AC across from ∠B and ∠D, AAS proves the halves congruent."
- Teach: "AAS proves the halves congruent."

**34. `takeaway`** · reveal
- Screen: `CH6.keep`: "1. SAS, ASA, SSS, and now AAS: for any triangles." "2. HL: hypotenuse and a leg, for right triangles only." "3. Not enough: AAA (same shape, any size)." "4. Not enough: SSA (it can land in two places)."
- Learn: "What to keep: SAS, ASA, SSS and AAS prove any triangles congruent, and HL proves right triangles congruent. AAA and SSA don't."
- Teach: "Five ways; two that fail."

**35. `teaser`** · TEASER
- Screen: new line art: a window with two panes, the right pane swung partly open onto black; a few cloud outlines on the glass; the four-sided frames glow one by one.
- Learn: "Next: a René Magritte painting of a partly open window, with sky on the glass and darkness behind. Its frames are four-sided figures."
- Teach: "Next chapter: Quadrilaterals."

**Teacher's guide.**
- Big idea: two more sets of three parts prove triangles congruent, AAS for any triangles and HL for right triangles, while three angles (AAA) or two sides with an angle not between them (SSA) do not. Time: about 16 minutes.
- Concepts and how they are covered: *what we know* (`glider` to `sss-recall`); *AAS* (`aas-setup` to `aas-name`: guessed, then proved with the Third Angles Corollary and ASA); *AAA fails* (`aaa-setup` to `aaa-why`); *SSA fails* (`ssa-setup` to `ssa-not`: found by swinging a side); *legs and hypotenuse* (`legs-hyp`); *HL* (`hl-guess` to `hl-name`: guessed, shown with the swing, then proved with G, SAS, an isosceles triangle and AAS); *choosing a rule* (`sav-guess`, `sav-table`); *more equal parts is not enough* (`five-setup`, `five-guess`); *using HL* (`imt-setup` to `your-turn`).
- Examples: the Rogallo glider; the AAS triangles (50°, 70°, side 3.2); the AAA triangles (50°, 60°, 70°, one 1.5 times as big); the SSA swing (35°, 5, 3.4) and the right case (90°, 5, 5.8); △SAV and △ORY; the five-part triangles (5.4, 3.6, 2.4 cm and 8.1, 5.4, 3.6 cm); the figure IMTN (x = 4; 56°, 34°; ∡MIN = 112°).
- Where students go wrong: reading AAS as ASA (the side must be across from an angle, not between the two); using AAA or SSA as if they proved congruence; using HL in a triangle that has no right angle; matching a leg with a hypotenuse; counting equal parts instead of checking that they correspond (the five-part triangles); answering a half angle when the whole angle is asked (56° for ∡MIN).
- Background for the teacher: Francis Rogallo and his wife Gertrude invented the flexible wing in the late 1940s and patented it in 1951; he worked for NACA, NASA's predecessor, and in the early 1960s NASA tested Rogallo wings for bringing Gemini capsules down on land; hang gliding took up the shape in the 1960s and 1970s. SSA is the "ambiguous case": it fixes the triangle when the given angle is right or obtuse, or when the side across from it is at least as long as the other given side; HL is the right-angle case. A hypotenuse and an acute angle (HA) are enough, by AAS, since the right angles match too. Three equal angles make triangles similar, a later topic. Triangles with five equal parts have sides a, ar, ar² and ar, ar², ar³ (here a = 2.4 cm, r = 1.5); r must be less than the golden ratio, about 1.618, for such triangles to exist. A further problem from the lesson: in △CPK with KI ⊥ CP, CL ⊥ KP and KI = CL, the right triangles CKI and KCL share the hypotenuse CK and have equal legs, so they are congruent by HL; their angles at C and K are equal, so △CPK is isosceles (PC = PK).

---

## 4. Shared widgets needed

One new file, `lessons/shared/src/ch6.js`, exposing one global, `window.CH6`. Only pieces used by two or more Chapter 6 lessons and not already in shared code are in it; everything used by a single lesson stays in that lesson's `src/` (6.1's small angle-pair icons, 6.4's Earth-and-sun figure, 6.5's coastline, 6.6's corner dragging, rounded-readout row and exterior-angle drawing, 6.7's side swing in `ssa-explore` and its rule tags).

**Loading.** Each Chapter 6 `lesson.config.json` lists `"../shared/src/ch6.js"` as the first entry of both `scripts` and `guide.scripts`; `build.mjs` already resolves lesson script paths against the lesson folder, so it does not change, and the file is not added to `SHARED_SCRIPTS`. It loads after the shared scripts and uses `E` (mobs and animations), `W` (`base`, `chevron`, `measure`, `draggable`, `mark`), `AN` (`arc`, `polar`, `gap`, `norm`) and `G`. The pure helpers also load in Node (`module.exports`) and are tested in `lessons/shared/test/ch6.test.mjs`.

**Conventions.** World units, y up; headings in degrees counterclockwise from +x; sizes in CSS px × `scene.uiScale`. Points may be given as `[x, y]` or as functions returning one (live). Every Anim ends in its final state at once when `scene.instant` is set (rebuilds). Every figure object has `mobs`, `show(opts) → Anim`, `hide() → Anim` and `region(pad = 0.5) → [x0, y0, x1, y1]` (for framing). Every guess or explore widget follows the base contract (`draft`, `setDraft(v)`, `on(fn)`, `onChange`, `lock()`, `destroy()`, `mobs`); its hit targets carry a role, an `aria-label` and the `data-` attribute named below, and handles move with the arrow keys by one snap step. Colors default to white `#FFFFFF`; idle marks to muted `#888888`; the guess, truth, right and wrong colors are those of section 2.4.

**Pure helpers (browser and Node).**
- `CH6.meet(p, q, r, s) → [x, y] | null`: where line pq meets line rs; `null` when they are parallel (|cross product| < 1e-9 of the lengths).
- `CH6.foot(p, a, b) → [x, y]`: the foot of the perpendicular from p to line ab.
- `CH6.dist(p, a, b) → number`: the distance from p to line ab.
- `CH6.circleLine(c, r, p, q) → [] | [pt] | [pt, pt]`: where the circle (center c, radius r) meets line pq, ordered along p→q (one point when tangent within 1e-9).
- `CH6.circles(c1, r1, c2, r2) → [] | [pt] | [pt, pt]`: where two circles meet; the point to the left of c1→c2 first.
- `CH6.angles3(A, B, C) → { A, B, C }`: the triangle's three angle measures in degrees, unrounded.
- `CH6.crossAngles(t, h1, h2) → { 1: …, 8: … }`: the eight measures where a transversal of heading t (0 < t < 180) crosses a line of heading h1 at A and a line of heading h2 at B (h1, h2 in (−90, 90), the headings of the lines' right halves; A lies on the side of B that t points to). Numbering as in 6.1: at A ∠1 top left, ∠2 top right, ∠3 bottom left, ∠4 bottom right; at B ∠5 to ∠8 in the same places. So ∡2 = ∡3 = AN.norm(t − h1), ∡1 = ∡4 = 180 − ∡2; ∡6 = ∡7 = AN.norm(t − h2), ∡5 = ∡8 = 180 − ∡6.

**Figures and widgets.**

`CH6.line(scene, p, q, opts) → line` — a line through p and q with an arrowhead (`W.chevron`) at each end.
- opts: `box` (world box the line is clipped to; required unless `span`), `span: [s0, s1]` (draw from p + s0·u to p + s1·u instead, u the unit vector p→q), `color`, `width` (2), `dash` (px array), `arrows` (true), `name` (KaTeX, '' for none), `nameAt` ('end' | 'start' | a fraction 0–1 along the drawn part), `z` (5).
- `show({ runTime = 0.8 })` draws it from one end (`Create`); `set(p, q)` instant; `ends() → [e0, e1]` (drawn ends); `heading() → deg`.

`CH6.parallelMarks(scene, p, q, n = 1, opts) → marks` — n matching chevrons on segment or line pq, pointing p→q, centered at fraction `at` (0.5), 7 px apart, built from `W.chevron`.
- opts: `color`, `at`, `dash` (true draws them dashed: "claimed, not yet checked").
- `show()` (`FadeIn`, 0.4 s), `hide()`, `set({ dash })`.

`CH6.ticks(scene, p, q, n = 1, opts) → ticks` — n short strokes across segment pq at its midpoint (equal-length marks), 10 px long, 5 px apart.
- opts: `color`, `at` (0.5), `len` (10), `gap` (5).
- `show()` (`Create`, 0.4 s), `hide()`, `color(c) → Anim`.

`CH6.cross(scene, opts) → cross` — two lines cut by a transversal, with the eight numbered angles.
- opts: `A`, `B` (crossing points), `t` (heading of the transversal), `h1`, `h2` (headings of ℓ₁ at A and ℓ₂ at B), `box`, `names` ({ l1: '\\ell_1', l2: '\\ell_2', t: 't', A: 'A', B: 'B' }; '' hides one), `labels` ({ 1: '1', …, 8: '8' }; a missing key hides that number; values are KaTeX), `colors` ({ l1, l2, t }), `rpx` (30; 26 when the stage is narrower than 700 px), `size` (16; 14 narrow), `spans` ({ l1, l2, t } passed to `CH6.line` as `span`).
- `show({ ids = ['l1', 'l2', 't', 'names'], lag = 0.25 })`, `hide()`.
- `angle(n) → AN.arc mob` (made on first use, hidden until shown; measured from `crossAngles`); `angles({ ids, color = muted, label = 'number' | 'measure' | 'both' | '', lag = 0.2 }) → Anim`; `color(n, c) → Anim`; `deg(n) → number`; `sector(n) → hit mob` (DOM `data-angle="n"`, role button, `aria-label` "angle n").
- `pick({ ids, markWrong = false }) → guess widget`: tapping a sector turns that arc yellow; `draft` = n. `reveal(right) → Anim`: the right arc turns blue, the pick stays yellow, a ✓ by a right pick, and a ✗ by a wrong pick only with `markWrong`. `judge() → 'right' | 'wrong' | undefined`.
- `turn(line, { range = [-30, 30], snap = 1, handleAt = 5, onRelease, label }) → explore widget`: a white handle on `line` ('l1' turns about A, 'l2' about B) `handleAt` units from its crossing point, toward the right half; dragging turns the line within `range` (headings); `draft` = heading; `on(fn)` fires `{ h, deg: { 1…8 }, meet }`; DOM handle `data-turn="l1"` or `"l2"`, role slider, `aria-valuenow` = heading.
- `setHeading(line, h)` instant; `turnTo(line, h, { runTime = 1 }) → Anim` (line 'l1', 'l2' or 't'; turning 't' turns it about the midpoint of AB while A and B slide along ℓ₁ and ℓ₂, so the crossings stay on the lines).
- `meet() → [x, y] | null` (`CH6.meet` of the two lines; `null` when |h1 − h2| < 0.05°).
- `meetMark({ name = 'C', from = 'B', color = '#FFFFFF' }) → mark` (live): a dot and its name at the meeting point when it is inside `box`; otherwise an arrow at the box edge toward it with "C: n units from B" (n rounded to a whole number, with thousands separators); the gray words "never meet" when `meet()` is `null`. `show()`, `hide()`.
- `region(pad)`, `mobs`, `lines` ({ l1, l2, t } as `CH6.line` objects).

`CH6.compass(scene, opts) → kit` — compass-and-straightedge constructions drawn as line art. Marks are muted gray, 1.5 px, unless `color` is given.
- opts: `color` (muted), `z` (6).
- `arc(center, r, from, to, { dir = 'ccw', runTime = 1 }) → Anim`: a compass glyph (two legs and a hinge) appears with its point at `center`, opens to r and its pencil traces the arc from heading `from` to `to`; the glyph fades; the arc stays.
- `measure(p, q, { runTime = 0.6 }) → Anim`: the glyph opens from p to q (copying a length) and fades.
- `straightedge(p, q, { box | span, color = '#FFFFFF', arrows = true }) → { anim, line }`: a plain ruler glyph (no marks) lies along pq, a `CH6.line` draws along it, the ruler fades.
- `dot(p, name, { color = '#FFFFFF', dir }) → Anim`: a point and its label.
- `clear() → Anim` fades every mark; `marks` (the arcs drawn so far), `mobs`, `region(pad)`.

`CH6.slider(scene, a, b, opts) → explore widget` — a white handle that slides along segment ab (the lesson draws the line itself).
- opts: `snap` (0.1, world units along ab), `start` (a point on ab), `id` (DOM `data-slider="<id>"`), `name` (KaTeX label beside the handle; default `id`; '' for none), `label` (`aria-label`), `onRelease`.
- `draft` = the handle's point; `on(fn)` fires `{ t, p }` (t in 0–1 along ab); `set(p)` instant; `lock()`; role slider, `aria-valuenow` = x rounded to 0.1.

`CH6.triangle(scene, opts) → tri` — a triangle whose corners, arcs, ticks and names move together.
- opts: `pts` (an object of three named corners in order, e.g. `{ O: [-4.5, 0], A: [4.5, 0], R: [3.078, 0.663] }`; the keys are the corner ids and their labels), `labels` (overrides, '' hides), `color`, `width` (2), `z` (6).
- `show({ lag = 0.2 })` draws the sides then the names; `hide()`.
- `pts() → { … }` current corners; `set({ id: point, … })` instant; `morphTo({ id: point, … }, { runTime = 1 }) → Anim`.
- `side('OA') → PathMob` (either letter order; for recoloring: lavender hypotenuse, teal legs); `angle(id, { color, label = 'measure' | KaTeX | '', digits = 0, rpx, fill, right }) → AN.arc mob` attached to that corner (measure labels from `CH6.angles3`, rounded to `digits`); `ticks('OA', n, opts) → CH6.ticks` attached to that side.
- `region(pad)`, `mobs`.

`CH6.card(ctx, { name, text }, opts) → card` — a theorem, definition or "Given/Suppose" card on the HUD.
- `name` (may be '' for a one-part card) at 21 px (18 narrow) above `text` at 17 px (15 narrow), centered, width min(stage width − 32 px, 640 px × uiScale), a thin muted frame; plain text with inline KaTeX between `$…$`.
- opts: `place` ('top' | 'bottom'), `z` (30).
- `show()`, `hide()`, `flash() → Anim` (one brief brightening of the frame), `inset() → { top } | { bottom }` (px it takes, for framing), `box() → [x, y, w, h]` px, `mobs`.

`CH6.keep(ctx, items, opts) → list` — the takeaway list.
- `items`: 1 to 5 rows; each a string (inline KaTeX between `$…$`) or rich parts `[[text, color], …]`, optionally `{ row, icon: (box) => mobs }` to put a small figure in a 40 × 28 px box left of the row.
- Numbered rows in muted gray numbers, 19 px (15 narrow), centered in the stage area left free by the insets, width min(area, 780 px × uiScale).
- `show({ lag = 0.7 })`, `hide()`, `inset()`, `mobs`.

**Who uses what.**

| Piece | Lessons |
| --- | --- |
| pure helpers | `meet`: 6.1, 6.3 (through `cross`); `foot`, `dist`: 6.2, 6.5; `circleLine`, `circles`: 6.2, 6.3, 6.7 (`circleLine` for the landing spots); `angles3`: 6.5, 6.6, 6.7; `crossAngles`: 6.1, 6.3, 6.4 (through `cross`) |
| `CH6.line` | all seven |
| `CH6.parallelMarks` | 6.1, 6.2, 6.3, 6.4, 6.5, 6.6 |
| `CH6.ticks` | 6.2, 6.6, 6.7 |
| `CH6.cross` | 6.1, 6.3, 6.4 |
| `CH6.compass` | 6.2, 6.3 |
| `CH6.slider` | 6.2, 6.5 |
| `CH6.triangle` | 6.2, 6.5, 6.6, 6.7 |
| `CH6.card`, `CH6.keep` | all seven |

**Tests.** `lessons/shared/test/ch6.test.mjs` (Node): `meet` (a crossing; parallel lines give `null`), `foot` and `dist` (S (0.8, 3) to y = 0 gives (0.8, 0) and 3), `circleLine` (0, 1 and 2 points, in order; the SSA landing spots (1.859, 1.302) and (4.851, 3.397) to 0.001), `circles` (the 6.2 arcs), `angles3` (sum 180; the 6.6 confession triangle gives 40.6, 60.6, 78.8 to 0.1), `crossAngles` (t = 65, h1 = 0, h2 = 10 gives ∡2 = 65 and ∡6 = 55; the pairs listed in 6.1). The widgets are covered by each lesson's `check.config.mjs` walkthrough at the four sizes.

## 5. Decisions

1. **One chapter file, loaded per lesson.** The Chapter 6 widgets live in `lessons/shared/src/ch6.js` and each lesson loads it through its own `scripts` and `guide.scripts`; `build.mjs` and `SHARED_SCRIPTS` stay unchanged, so other chapters don't load it.
2. **Our own angle numbering.** At a crossing the angles are numbered in reading order (1 top left, 2 top right, 3 bottom left, 4 bottom right; 5–8 the same at the second crossing). The source's figures, which number differently, are rebuilt, never copied.
3. **Theorem names.** Numbers never appear. "Test" names (angles prove lines parallel) and "Property" names (parallel lines give angles) keep the two directions of 6.1 and 6.4 apart; the full list is section 2.3. The exterior angle result of 6.6 is the Exterior Angle Sum Theorem, beside the earlier Exterior Angle Theorem.
4. **SAS, ASA, SSS, AAS, HL** are written without periods. If Chapter 4's built lessons spell them otherwise, the builder matches Chapter 4.
5. **Measure notation.** ∡ for measures, as in Chapter 3, introduced once per lesson.
6. **No cartoon characters.** 6.1's opening, built on a cartoon, is redrawn from its idea as new line art; the cartoons of 6.2 and 6.3 are not used; the source's named characters never appear.
7. **Lines across land, not rails.** 6.1's hook draws two straight lines running across flat land to the horizon, not railroad tracks, which end and curve.
8. **Rebuilt figures.** 6.1's lines y, a, c, k and 6.4's a ∥ r with ∠1–∠4 are rebuilt from what the text states; other lost figures are not used (listed per lesson).
9. **6.2's your-turn**: the source doesn't say whether A lies on line BY; A is drawn off the line, so the beat uses both constructions (on the line at B, off the line at A).
10. **Pisa**: the captions tell how the lean began and grew over the centuries; its stabilization (1990–2001) is in the guide.
11. **Eratosthenes' Earth** is drawn with a 20° angle and a "not to scale" note; the 7.5° stays in the numbers.
12. **Confessions** only where something is genuinely taken back: 6.3 (the plan to prove "no more than one" fails), 6.4 (the hook used the property before it was proved), 6.5 (the course's first lesson assumed the surfer's paths were shortest), 6.6 (measured sums are rounded; measuring can't show exactly 180°). None in 6.1, 6.2, 6.7.
13. **One held guess** in 6.3 (`guess-count`), answered before the proof and judged at the postulate.
14. **Definitions and converses** problems sit in 6.4, where the converse of a theorem first needs its own proof.
15. **6.6's confession triangle** is 40.6°, 60.6°, 78.8°, whose rounded readouts add to 181.
16. **6.6's hook resolves without numbers**: the map's measured triangles are not in the text, so the resolve shows the check, not values.
17. **6.7's HL order**: the guess comes before the right-angle swing and the proof, so the learner commits while SSA's failure is fresh.
18. **6.7's SSA swing** is lesson-local (built on `AN.fan`); its numbers (35°, 5, 3.4) and those of the AAS and AAA triangles are figure values of ours, presented as examples.
19. **Guide-only material**: 6.1's folding chair and △WRL; 6.2's △SEA, the perpendiculars meeting at D and the rowboat; 6.3's four-equal-arcs construction (the converse questions it raises are used on screen in 6.4); 6.4's △MUH and the light rays; 6.5's figures WHTE and BALY; 6.6's △SIL and the six exterior angles; 6.7's HA question and △CPK.
20. **Ask/Answer** for each beat are written by the builder from the plan's question and right answer (section 2.1).
21. **Chapter 7 teaser**: new line art of a partly open window, with a caption that names the painter and describes the painting in our own words; the teach line reads "Next chapter: Quadrilaterals."
22. **Rogallo wording**: the hook names Francis Rogallo, the 1940s invention and NASA's later tests; the details (Gertrude Rogallo, NACA, Gemini, the 1951 patent) are in the guide.
23. **Shared-file scope**: pieces used by one lesson only (listed at the top of section 4) stay in that lesson, even where a shared widget could hold them.
