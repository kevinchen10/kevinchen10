# Chapter 14 lessons: plan (regular polygons and the circle)

Date: 2026-12-06. Status: plan for the build lane. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner except the items listed at the very end under "NOT IN THE BOOK (needs the owner's OK)", none of which is planned in.

## 1. Scope

One lesson per lesson of the source's Chapter 14, in its order. The chapter starts with polygons whose sides and angles are all equal, proves that a circle always passes through their corners, and names their parts (center, radius, apothem, central angle). It then turns a radius into a side with the sine (perimeter ρ = 2Nr) and into an apothem with the cosine (area α = Mr²), makes the idea of a limit precise enough to use, and lets the inscribed polygons define a circle's circumference and area, which come out as 2πr and πr². It ends with the share m/360 of a circle that a sector and its arc take. The chapter's summary and review is not a lesson.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `14-1-regular-polygons` | Regular Polygons | 1 + 34 |
| `14-2-the-perimeter-of-a-regular-polygon` | The Perimeter of a Regular Polygon | 1 + 29 |
| `14-3-the-area-of-a-regular-polygon` | The Area of a Regular Polygon | 1 + 30 |
| `14-4-limits` | Limits | 1 + 26 |
| `14-5-the-circumference-and-area-of-a-circle` | The Circumference and Area of a Circle | 1 + 27 |
| `14-6-sectors-and-arcs` | Sectors and Arcs | 1 + 25 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Numbers we chose (coordinates, drawing scales, the stand-in rectangles' sizes, slider stops beyond the source's own) are measurements, listed with each lesson's *World* and in the Decisions; no number a learner computes is ours.

**Gaps in the source copy, and what we did (details in section 5).**
- 14.1: whole. The snowflake photographs and a newspaper cartoon are artwork: the flakes get our own stand-in drawings and the caption names the photographer (D4); the cartoon is not used.
- 14.2: whole. Some problem figures lost their labels, but the text gives every number we use (the hexagon of radius 7).
- 14.3: whole. Fuller's map is artwork: a plain net of twenty triangles stands in, named in the caption (D4). The window puzzle's figure is rebuilt from its own words.
- 14.4: one page of the lesson text is missing from our copy (between the list of terms and the informal meaning of "limit"). The limit notation is taken from the problems' own worked example (the limit of the sequence with nth term 1/n is 0, written with "lim"), and the nth term of the mirror heights is computed from the stated heights (D5). The photograph is replaced by the source's own drawing of nested rectangles.
- 14.5: the lesson's opening page is missing. The hook is the earth's yearly trip around the sun (the lesson's own problem); the inscribed polygons with 3, 6, 12 and 24 sides are rebuilt from the tables that refer to them; the definition of circumference is the text's own sentence that ends the first table (D6).
- 14.6: whole, except the table of arcs in the problems (lost) and the figures of the shaded-region problems (not used).
No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (already in `lessons/shared/quotes.json` under the six folder names), the chapter review, the dissection puzzles (14.1), the fill-in proofs of the problem sets beyond what the lessons show.

## 2. Rules every Chapter 14 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; no **CONFESSION** in this chapter, because no lesson takes back anything it drew, said or skipped (D7); one **YOUR TURN** whose tempting wrong answer gets its own explanation beat; **HOOK RESOLVED** (after the your turn everywhere except 14.2, where the turtle's walk is answered as soon as the theorem can answer it, D9); a **TAKEAWAY** beat (second to last) that states on screen what to keep; the **TEASER** (14.6's points to the next chapter). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat; the builder writes *Ask*/*Answer* from them, as Chapters 4–12 do (Ask = the beat's question, or for narration the question its caption answers; Answer = what the beat shows, with its reason; for guesses, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs, the right one first. A teach line after a reveal is *Teach after*.
- **Held guesses** (answered early, judged in the resolve beat; the Chapter 3 pattern: the pick lives in `S`/`ctx.store`, `ctx.ask` returns it on a rebuild, the resolve beat rebuilds the widget, calls `setDraft(saved)`, `lock()`, then `reveal()`): 14.1 `circle-q`, 14.2 `radius-q`, 14.3 `pent-q`, 14.4 `hook-q`, 14.5 `orbit-q` (D8). At the held beat itself the yellow pick stays where it is and nothing is revealed; its after-caption says the guess is saved.
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray counter ("stops: 2 of 4"), and on a rebuild restore the explored state from `ctx.store` (`slider.setDraft(saved)`, then `lock()`).
- Files per lesson, as in Chapters 5–12: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. Each `lesson.config.json` lists `"../shared/src/ch14.js"` first in both `scripts` and `guide.scripts`, the way Chapter 6 lessons load `ch6.js` (D22); `build.mjs` is not touched. A lesson test that builds in a temp folder links `shared` beside it, as `shared/test/ch6.test.mjs` does.

### 2.2 Notation and names

- **Letters (one meaning each, the whole chapter).** n the number of sides; s the length of a side; r the radius; h the apothem's length (the source's letter: the apothem is the altitude of each slice); ρ (rho) the perimeter and α (alpha) the area, as the course has written them since the lessons on polygons and on area; N = n sin(180°/n) and M = n sin(180°/n) cos(180°/n), the source's own capitals; c the circumference, d the diameter; an arc's degree measure m (as in Chapter 12, $m\overgroup{AB}$) and its length ℓ ($\ell\overgroup{AB}$), the source's letters. Angles in a sine or cosine are degrees: $\sin\tfrac{180^\circ}{n}$. Point names are white upright capitals.
- **Limits (14.4).** Terms $a_1, a_2, a_3, \ldots$ ("a sub 1"); the nth term $a_n$; $\lim_{n\to\infty} a_n = L$, read "the limit of a sub n, as n approaches infinity, is L". ∞ is "infinity".
- Angle ∠AOB and its measure ∡AOB, segment $\overline{AB}$ and its length AB, triangle △AOB, congruent ≅, as in Chapters 2–12. A product of letters has no sign (`2Nr`, `ns`); a product with a number written out uses a raised dot (`2 \cdot 3 \cdot 7`); halves as `\tfrac12`.
- Trigonometric values are shown to four places ("sin 36° ≈ 0.5878"), with the caption saying they come from a calculator or a table of sines, as the source allows (D11).
- **Names.** Numbers never appear. Each statement gets one name, given where it first appears (the name in the caption, the statement on a `CH8.card`), and used unchanged afterward. The source names none of its theorems; these names are ours, built from what each statement says. Card texts are our wording and share no run of 7 words with the source:

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| Regular polygon (definition) | A regular polygon is a convex polygon that is both equilateral and equiangular. | 14.1 |
| Regular Polygon Circle Theorem | Every regular polygon is cyclic: one circle passes through all of its corners. | 14.1 |
| Center, radius, apothem, central angle (definitions, in captions) | The center is the center of the circle through the corners; a radius joins it to a corner; an apothem drops from it perpendicular to a side; a central angle lies between radii to two corners in a row. | 14.1 |
| Regular Polygon Perimeter Theorem | A regular polygon with n sides and radius r has perimeter ρ = 2Nr, where N = n sin(180°/n). | 14.2 |
| Regular Polygon Area Theorem | A regular polygon with n sides and radius r has area α = Mr², where M = n sin(180°/n) cos(180°/n). | 14.3 |
| Limit (an informal meaning) | L is the limit of a₁, a₂, a₃, … when, by going far enough along, the gap between L and the terms becomes as small as we wish. | 14.4 |
| Circumference (definition) | The circumference of a circle is the limit of the perimeters of its inscribed regular polygons. | 14.5 |
| Circumference Theorem | A circle with radius r has circumference c = 2πr. | 14.5 |
| Area of a circle (definition) | The area of a circle is the limit of the areas of its inscribed regular polygons. | 14.5 |
| Circle Area Theorem | A circle with radius r has area α = πr². | 14.5 |
| Sector (definition) | A sector is the region bounded by an arc of a circle and the two radii to the arc's ends. | 14.6 |
| Sector Area Theorem | A sector whose arc measures m° has area (m/360)πr². | 14.6 |
| Arc Length Theorem | An arc that measures m° has length ℓ = (m/360) · 2πr. | 14.6 |

- Words defined in a caption (no card): hexagon, heptagon, octagon, nonagon, decagon (14.1); cyclic (recalled, 14.1); apothem's pronunciation "AP-uh-thum"; icosahedron (14.3); sequence, term, nth term, infinity (14.4); irrational, "in terms of π", cubit (14.5).
- Earlier results keep the names earlier chapters give them and are recalled by their idea, never by a lesson number: convex polygon and perimeter (the lesson on polygons), equilateral and equiangular, the Isosceles Triangle Theorem and its converse, S.A.S., S.S.S., HL, the subtraction property of equality, rhombus, rectangle and square, the Rectangle Diagonals Theorem, a regular pentagon's 72° turn (the lesson on symmetry), the Triangle Area Theorem, the Square Corollary, the Equilateral Triangle Area Corollary, the 30°-60° right triangle, sine and cosine (opposite or adjacent over hypotenuse), π beside 22/7 (the lesson on ratio), the Area Ratio Theorem, every triangle is cyclic, circumscribed circle, the Perpendicular Chord Theorem, central angle and arc measure, major arc.

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF` (every polygon outline, every circle, every point and name, and the side s, which is the polygon's own white stroke); muted `#888888` (construction, ghost outlines, "?" marks, counters, "not to scale" notes, boarded-up window parts); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗.

Chapter convention (one color per quantity; each lesson's section lists every use, and every reuse in a scene where the first quantity is absent):

| Color | Role in the chapter |
| --- | --- |
| gold `#F0AC5F` | the **radius** r of a polygon or circle (OA, OB, …; the earth's 93 million miles; the pizza's 12 inches; the diameter d = 2r in 14.5) |
| teal `#5CD0B3` | the **apothem** h (14.1–14.3); in 14.4, which has no apothem, the **gap** between a term and the limit |
| lavender `#C08CE8` | the **central angle** 360°/n and its half 180°/n (14.1–14.3); a sector's angle and its arc's measure m (14.6) |
| pink `#EE8FC6` | **length around**: the turtle's path and the perimeter ρ (14.2–14.4), the circumference c (14.5, 14.6), an arc's length ℓ (14.6) |
| periwinkle `#8C93F5` (captions say "violet") | **area** α: polygon slices and areas (14.3), a circle's area (14.5), a sector (14.6) |

Equal angles that are not the angle in focus are marked the classic way, with white arcs (one arc, two arcs), as Chapters 11 and 12 do. Fills are 0.2 opacity unless a beat says otherwise. N, M and π are white (numbers in equations; N and M get a thin gray frame where they are named).

### 2.4 The four habits (how this chapter applies them)

- **(a) Need → idea → do.** Every construction or proof trick is preceded by a *need* beat (what we want and why the obvious move falls short) and an *idea* beat (a guess or a short pause) before the steps. At most 3 added beats per trick. The tricks: 14.1 the circle through three corners; 14.2 the apothem that makes right triangles; 14.3 the slices from the center, and the cosine for h; 14.5 inscribed polygons as the measure of a curve; 14.4 and 14.6 have none.
- **(b) Color-linked words.** Each lesson declares `root.LESSON.tint` (listed per lesson) and calls `ctx.tint` where a beat needs a local rule. At most 3 tinted symbols per caption (counted in the drafts). Never green or red. White point names and the white s stay white.
- **(c) Equations morph.** Each rewriting step is its own beat: `CH8.eqs(...).morph(id, tex, { extra, key, runTime: 1.2 })` runs `TransformMatchingTex` in place; at most about 3 symbols change per step; symbols that come from another line or a figure label fly from it (`extra`). Each lesson lists its steps with where the symbols fly from.
- **(d) Live figures.** Every claim "for every regular polygon" or "for any angle" gets a live figure: a slider through n (`CH14.slider`, the polygon morphing with its measures updating) or a dragged edge (14.6). One live figure per claim; existence claims (a rhombus need not be equiangular) get a fixed counterexample.

### 2.5 Judging (as the pilot and Chapters 1–12)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Number-line guesses (`NL.line(...).marker`) are judged by distance to the truth (tolerance per beat); the truth shows as a blue dot with its value.
- Readouts (`CH7.readout`) and tables (`CH14.table`) show in both modes; they are measurements, never verdicts (no green, no red; a blue frame may mark "this one").

### 2.6 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; `CH8.card` titles at most 40 characters, texts at most 160; list items within 3 lines at 360 px.
- Directions name the object and the action and describe a control by its look ("Slide the white dot along the scale below", "Drag the yellow marker on the number line", "Tap a box below").
- Captions are written here in Unicode for reading; the builder writes formulas in KaTeX (`$\rho = 2Nr$`, `$\sin\tfrac{180^\circ}{n}$`, `$\lim_{n\to\infty}$`).

### 2.7 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `CH8.eqs`, `CH8.card`, `CH8.list`, `CH7.readout`, `CH14.slider`, `CH14.table`) return insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`).
- Circle figures are framed square: each *World* gives a box about as tall as wide, so a circle looks round on every stage. Rows of several figures (14.1's flakes and family, 14.5's four polygons, 14.2's three your-turn polygons) become columns or a 2-wide grid on a stage narrower than 700 px; each lesson gives both layouts.
- `CH8.eqs` sits beside the figure on a wide stage (`place: 'right'`) and above it on a narrow one (`place: 'top'`, at most 4 lines; older lines fade). When a `CH14.table` is also on stage, the table takes `right` and the equations `left` on a wide stage; on a narrow one the table sits on top and the equations are hidden until the table goes (each beat below says which).
- The slider (`CH14.slider`) sits just above the caption band; the figure reframes with its inset.
- Scenes that are not to scale (the sun and earth in 14.5) carry a gray "not to scale" note.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.

### 2.8 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing; regions fill after their outline is drawn.
- **Artwork and photographs are never redrawn** (D4): the snowflake photographs (14.1), the robot turtle's photograph (14.2), Fuller's map (14.3), the mirror photograph (14.4) and Escher's print (14.6's teaser) get our own stand-ins, and the caption names the original. Cartoons printed in the source (14.1, before 14.5) are not used.
- Scenes the text describes are rebuilt from the text alone: the turtle's path (14.2), the square and hexagon windows (14.3), the nested rectangles (14.4), the sun and the earth's path, the round pool (14.5), the pizza and the shed with the tied bulldog (14.6).
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- No proofs beyond what the source lesson does: 14.1 proves the Regular Polygon Circle Theorem for a pentagon (the steps for E said to go the same way), as the source does; 14.2 and 14.3 derive their formulas as the source does, for a pentagon, saying no step used five; 14.4 explains "limit" informally and proves nothing; 14.5 shows the tables and says, as the source does, that the limits can be proved to be π; 14.6 states both theorems without proof, as the source does, with the pizza's one-sixth reasoning as the why.
- US spelling everywhere a person reads (center, color, gray, meter, labeled).

### 2.9 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, each with the line of the lesson's brief it comes from (`brief:N` is a line of `scratchpad/tools/briefs/<folder>.txt`), and what it leaves out.
- **Arc**: hook and where it is resolved; confession (none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors and tint**, **World** (coordinates the builder cannot derive; world units, y up; angles in degrees counterclockwise from +x).
- **Habits**: (a) need → idea → do; (b) the tint list; (c) every equation rewrite shown with `TransformMatchingTex` (TMT), what moves and where symbols fly from (`extra`); (d) every live or morphing figure, what the learner moves and which measures update.
- **Beats**: number, id, kind (scene, reveal, card, pause, guess, explore) and marker. *Screen*, *Learn*, *Teach*; guess beats add *Do* (widget and ids), *Check* (right and wrong walkthrough actions) and *After*; explore beats add *Do* and *Done*.
- **Interactions** table for `check.config.mjs`, then the **Teacher's guide** (big idea and time, concepts and how covered, examples, where students go wrong, background for the teacher).
- Checker selectors: `W.options` `[data-opt="<id>"]`; `CH14.slider` stops `[data-stop="<value>"]` (`h.clickSel`) and handle `[data-slider="<id>"]`; number-line markers by `h.tapWorld(line.x(value))`, written below as `tapWorld(x(v))`; drag handles `h.drag(from, to)` in world coordinates.

---

## 3. The lessons

### 3.1 `14-1-regular-polygons` — "Regular Polygons"

**From the source (our words).**
- Opening scene (brief:5–16): a Vermont farmer who studied the weather spent many winters photographing thousands of snowflakes through a microscope. Whether or not any two are alike, the flakes shown share their shape: six sides, convex, equal sides and equal angles. Polygons like that are called regular.
- Definition (brief:18–20): a regular polygon is convex, equilateral and equiangular. For triangles, one of the two properties brings the other, as proved earlier (brief:22–24); for quadrilaterals it does not: a rhombus is equilateral but need not be equiangular, a rectangle equiangular but need not be equilateral, and only a square is both (brief:31–36).
- The regular polygons with 3 through 10 sides, named; as the number of sides grows, the polygon looks more and more like a circle, because every regular polygon is cyclic (brief:38–48).
- The theorem that every regular polygon is cyclic, proved for a pentagon ABCDE with the remark that the proof does not use the number of sides (brief:50–85): draw the circle through A, B, C with center O; OB = OC, so ∠1 = ∠2; ∡ABC = ∡BCD, so ∡3 = ∡4 by subtraction; AB = CD, so △OBA ≅ △OCD by S.A.S.; so OD = OA and D is on the circle; E the same way with △ODE and △OCB.
- Definitions (brief:93–101): the center (of the circumscribed circle), a radius (center to a vertex), an apothem (perpendicular from the center to a side), a central angle (between radii to two consecutive vertices).
- Problems used: "if a polygon is cyclic, it must be regular", true or false (brief:114), the your turn; the pentagon with apothem OG ⊥ RE and the question why OG bisects RE (brief:128–137, our `apothem-q`); the central angles of several regular polygons, how they change as n grows, and their measure in terms of n (brief:131–145, our `central-q` and `central-n`); the regular hexagon inscribed in a circle, the triangles around its center and how its side compares with the radius (brief:150–160, our `resolve-side`).
- Not used: the newspaper cartoon (artwork; not redrawn); the other true-or-false items (guide follow-ups); the compass constructions of the square, octagon, dodecagon and hexagon (guide follow-ups; no drawing tools are built); the pentagon problem that finds an apothem with a trigonometric ratio (it previews the next lesson; guide follow-up); the fill-in proofs and the dissection puzzles at the end of the problems.

**Arc.** Hook: `flakes`, the snowflakes and the held guess `circle-q` (could one circle pass through all six tips of a flake?), resolved in `resolve` and `resolve-side`. Confession: none (D7). Your turn: `your-turn` (tempting "True"), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, a robot turtle that walks a pentagon.

**Colors and tint.** Polygons, sides, circles, points and side ticks white; radii and the length r gold (a radius is drawn gray dashed until it is shown to be one: OD in the proof); the apothem teal; central angles lavender; ∠1 = ∠2 single white arcs, ∠3 = ∠4 double white arcs; equal-angle arcs at a polygon's corners white; the circle through A, B, C white; construction gray.
`tint: [['OA', GOLD], ['OB', GOLD], ['OC', GOLD], ['apothem', TEAL, 'text'], ['OG', TEAL], ['central angle', LAV, 'text'], ['\\tfrac{360^\\circ}{n}', LAV]]`. OD and OE are tinted gold locally with `ctx.tint` from `od` and `e-too` on, when they have been shown to be radii.

**World.**
- Flakes, wide `[-10.5, -4, 10.5, 4]`: three six-armed flakes, centers (−7, 0), (0, 0), (7, 0), arm tips at distance 3 at 90° + 60°k. Each is our own line art: a center hexagon of radius 0.5, six arms, with side branches of three different designs (left: two short pairs at 45°; middle: one long pair near the tip; right: plates, small hexagons at 1.6 along each arm). Narrow `[-4, -11, 4, 11]`: centers (0, 7), (0, 0), (0, −7).
- Hexagon (the middle flake alone, enlarged) `[-5, -4.4, 5, 4.4]`: tips (0, 3), (2.598, 1.5), (2.598, −1.5), (0, −3), (−2.598, −1.5), (−2.598, 1.5); side 3; corner angles 120°; center (0, 0).
- Triangle `[-4, -3, 4, 3]`: equilateral, side 4, base from (−2, −1.6) to (2, −1.6), apex (0, 1.864).
- Quadrilaterals, wide `[-6.5, -3, 6.5, 3]`: rhombus (−5.8, −1.3), (−2.8, −1.3), (−1.3, 1.298), (−4.3, 1.298) (sides 3, angles 60° and 120°); rectangle (1.5, −1), (5.5, −1), (5.5, 1), (1.5, 1) (4 by 2). Narrow `[-3.4, -5.6, 3.4, 5.6]`: the rhombus moved up by 3.2 and right by 4.05, the rectangle moved down by 3 and left by 3.5.
- Family, wide `[-6.4, -3.8, 6.4, 3.8]`: regular polygons with n = 3…10, radius 1.15, one vertex up, centers x = −4.8, −1.6, 1.6, 4.8 at y = 1.8 (n = 3…6) and y = −1.9 (n = 7…10); names under each at 1.45 below its center. Narrow `[-3.4, -8.2, 3.4, 8.2]`: two columns x = ±1.6, rows y = 6.3, 2.1, −2.1, −6.3.
- Morphing polygon `[-5, -4.4, 5, 4.4]`: `CH14.ngon` center (0, 0), r = 3.5, one vertex up.
- Proof pentagon `[-4.8, -3.8, 4.8, 4.4]`: O (0, 0), r = 3.2; A (−3.043, 0.989) at 162°, B (0, 3.2) at 90°, C (3.043, 0.989) at 18°, D (1.881, −2.589) at −54°, E (−1.881, −2.589) at −126°. ∠1 = ∠OBC, ∠2 = ∠OCB, ∠3 = ∠OBA, ∠4 = ∠OCD. Apothem OG to side DE, G (0, −2.589), length 2.589. On a wide stage the pentagon sits left (frame inset by the equations on the right).
- Your turn `[-3.8, -3, 3.8, 3]`: rectangle (±2, ±1), its circle center (0, 0), radius √5 ≈ 2.236; the regular hexagon of radius √5 drawn faint beside it only in `your-turn-why`, on a narrow stage below.

**Habits.**
- (a) The circle through the corners: `need` (14) and `idea` (15, guess), then do `circle-abc`, `isosceles`, `subtract`, `three-four`, `sas`, `od`, `e-too`.
- (b) Tint list above; at most 3 tinted symbols per caption (the most is `sas`: OB, OC and the local OD, which is still untinted there, so 2).
- (c) Steps, each its own beat, 1.2 s: `subtract`: "∡ABC = ∡BCD" → "∡ABC − ∡1 = ∡BCD − ∡2" (∡1 and ∡2 fly from the line "∡1 = ∡2" above, `extra: ['eq12']`). `three-four`: "∡ABC − ∡1 = ∡BCD − ∡2" → "∡3 = ∡4" (each difference collapses into the name of the angle it measures; the double arcs flash on the figure). `central-rule`: "72° = 360°/5" → "360°/n" (the 5 leaves, n arrives; the readout's n flies in, `extra: ['readout-n']`).
- (d) Live: `more-sides` (slider n = 3…24; the polygon morphs, its name and n update); `central-n` (slider n = 3…12; the central angles and their readout update). The counterexamples (rhombus, rectangle, the rectangle in its circle) are fixed figures.

**Beats.**

**2. `flakes`** · scene · HOOK
- Screen: three six-armed flakes draw on one after another (`LaggedStart`, arms then branches); a small gray line under them: "Drawings standing in for Wilson Bentley's microscope photographs of snowflakes".
- Learn: "A Vermont farmer spent many winters photographing snowflakes through a microscope. Each flake differs, yet they share something."
- Teach: "Snowflakes, drawn after a farmer's photographs."

**3. `hexagon`** · reveal
- Screen: the side flakes fade; the middle flake moves to the center and grows (hexagon world); six white segments join its tips in turn, and the word "hexagon" writes beside it.
- Learn: "Join the six tips of a flake in order and you get a hexagon, a polygon with six sides. Every flake here makes one."
- Teach: "Join the tips: a hexagon."

**4. `circle-q`** · guess (held)
- Screen: the hexagon and flake stay; a gray "?" sits at the center.
- Learn: "Could a single circle pass through all six tips of this flake? Pick an answer below. We will come back to it at the end."
- Teach: "Pick: does one circle pass through all six tips?"
- Do: `W.options` ids `all` "Yes, one circle through all six", `some` "One circle can catch only some", `none` "No circle fits it at all". The pick is saved (`ctx.store`); nothing is revealed here.
- Check: right `clickSel('[data-opt="all"]')`; wrong `clickSel('[data-opt="some"]')`.
- After (any pick): "Your guess is saved. To answer it we need to look closely at what makes this hexagon special."
  - Teach after: "Guess saved; we return to it at the end."

**5. `sides-angles`** · guess
- Screen: the flake's arms fade to gray; the hexagon stays white.
- Learn: "Look at the hexagon's six sides and six angles. What do they have in common? Pick one below."
- Teach: "Pick what the sides and angles share."
- Do: `W.options` ids `sides` "The six sides are equal", `angles` "The six angles are equal", `both` "Sides equal and angles equal".
- Check: right `clickSel('[data-opt="both"]')`; wrong `clickSel('[data-opt="sides"]')`.
- After: one white tick on each side and a length label "3" on two of them; white arcs at every corner, each labeled "120°"; `both` framed blue.
  - right: "Both. Every side measures 3 and every angle 120°. The flake grows the same way in all six directions."
  - sides: "The sides are equal, and so are the angles: each one measures 120°. Look at the arcs."
  - angles: "The angles are equal, each 120°, and so are the sides: each one measures 3. Look at the ticks."
  - Teach after: "Equal sides, equal angles."

**6. `convex`** · reveal
- Screen: one side extends into a gray dashed line across the frame and the hexagon lies wholly on one side of it; the same for two more sides in turn.
- Learn: "It is also convex, as in the lesson on polygons: the line through any side leaves the whole hexagon on one side."
- Teach: "Convex: each side's line leaves it on one side."

**7. `regular`** · card
- Screen: `CH8.card` title "Regular polygon", text "A regular polygon is a convex polygon that is both equilateral and equiangular."; the hexagon stays beside it.
- Learn: "Polygons like this get a name. A regular polygon is convex, equilateral (all sides equal) and equiangular (all angles equal)."
- Teach: "Regular: convex, equal sides, equal angles."

**8. `triangles`** · reveal
- Screen: the card shrinks to the top; an equilateral triangle draws (triangle world) with one tick per side, then a white arc at each corner labeled "60°".
- Learn: "For triangles, equal sides bring equal angles and equal angles bring equal sides, as we proved. So every equilateral triangle is regular."
- Teach: "Equilateral triangles are regular."

**9. `four-q`** · guess
- Screen: the triangle fades; a gray "?" quadrilateral outline with one tick on each side.
- Learn: "Now four sides. If a quadrilateral's four sides are equal, must its four angles be equal too? Pick one below."
- Teach: "Pick: do four equal sides force equal angles?"
- Do: `W.options` ids `yes` "Yes, the angles must be equal", `no` "No, the angles can differ".
- Check: right `clickSel('[data-opt="no"]')`; wrong `clickSel('[data-opt="yes"]')`.
- After: the "?" outline is replaced by the rhombus (quadrilaterals world), its sides ticked and labeled "3", its angles labeled "60°" and "120°"; `no` framed blue.
  - right: "Right. This rhombus has four sides of 3, but two angles of 60° and two of 120°. Equilateral, not equiangular."
  - yes: "Here is a rhombus with four sides of 3. Two of its angles are 60° and two are 120°, so equal sides did not force equal angles."
  - Teach after: "A rhombus: equal sides, unequal angles."

**10. `rectangle`** · reveal
- Screen: the rectangle draws beside the rhombus with four right-angle marks and side labels "4" and "2"; then a small square (side 2) draws between them with ticks and right-angle marks, labeled "regular".
- Learn: "And the reverse: this rectangle has four right angles but sides of 4 and 2. Among quadrilaterals, only a square is regular."
- Teach: "Rectangle: equal angles only. Square: both."

**11. `family`** · reveal
- Screen: the eight regular polygons with 3 through 10 sides draw one after another (family world), each with its name under it: equilateral triangle, square, regular pentagon, regular hexagon, regular heptagon, regular octagon, regular nonagon, regular decagon.
- Learn: "Regular polygons with 3 to 10 sides. New names: a heptagon has 7 sides, an octagon 8, a nonagon 9, a decagon 10."
- Teach: "Regular polygons with 3 to 10 sides."

**12. `more-sides`** · explore
- Screen: the family fades except the triangle, which moves to the center and grows into the morphing polygon (r = 3.5); `CH14.slider` id `n` appears with stops 3, 4, 5, 6, 7, 8, 9, 10, 12, 16, 20, 24; a label under the polygon shows its name or "n = 16" when it has no name here.
- Learn: "Slide the white dot to give the polygon more sides. What does it start to look like as the number of sides grows?"
- Teach: "Slide the white dot along the scale below."
- Do: `CH14.slider` id `n`, values 3…24 as listed; on each stop `ngon.toN(n)` (0.6 s).
- Done: the stop 24 visited (counter "reach 24 sides"). Then `ctx.say`: "More and more like a circle. That is no accident: as we prove next, a circle passes through the corners of every regular polygon." with teach "It looks more and more like a circle."

**13. `need`** · pause
- Screen: the slider leaves; the polygon morphs to the proof pentagon (proof world), its corners named A, B, C, D, E; a second gray outline shows a general quadrilateral with a circle through three of its corners missing the fourth.
- Learn: "Cyclic means one circle passes through every corner. Through any three corners we can draw a circle; the hard part is the rest."
- Teach: "Goal: one circle through all five corners."

**14. `idea`** · guess
- Screen: the gray quadrilateral fades; the circle through A, B, C draws white, its center O appears; D and E pulse.
- Learn: "Here is the circle through A, B and C, with center O. How could we show that D lies on it too? Pick one below."
- Teach: "Pick how to show D is on the circle."
- Do: `W.options` ids `od` "Show that OD equals the radius OA", `right` "Show that ∠ODC is a right angle", `look` "Check that it looks right in the drawing".
- Check: right `clickSel('[data-opt="od"]')`; wrong `clickSel('[data-opt="look"]')`.
- After: `od` framed blue; OA draws gold, OD draws gray dashed with a "?" beside it.
  - right: "Yes. A circle is every point one radius from its center, so if OD = OA, then D is on the circle."
  - right-angle pick: "A right angle at D would not put D on the circle. What does: D being exactly one radius from O, OD = OA."
  - look: "A drawing can fool us by a hair. What settles it: a circle is every point one radius from O, so we need OD = OA."
  - Teach after: "Prove OD = OA."

**15. `circle-abc`** · reveal
- Screen: OB and OC draw gold; the radius length "r" labels OA; `CH8.eqs` opens (right on wide, top on narrow).
- Learn: "Draw OA, OB and OC. They are radii of the circle we drew, so they are equal: OA = OB = OC."
- Teach: "OA, OB and OC are radii, so equal."

**16. `isosceles`** · reveal
- Screen: △OBC fills light gray; single white arcs mark ∠1 at B and ∠2 at C, inside △OBC; the line "∡1 = ∡2" writes in the stack.
- Learn: "In △OBC, OB = OC, so the angles opposite them are equal: ∡1 = ∡2, by the Isosceles Triangle Theorem."
- Teach: "OB = OC, so ∡1 = ∡2."

**17. `subtract`** · reveal
- Screen: white arcs mark the pentagon's whole angles at B and C; the line "∡ABC = ∡BCD" writes, then morphs (TMT) into "∡ABC − ∡1 = ∡BCD − ∡2", ∡1 and ∡2 flying from the line above.
- Learn: "A regular pentagon is equiangular, so ∡ABC = ∡BCD. Take the equal angles ∡1 and ∡2 away from both sides."
- Teach: "Subtract ∡1 and ∡2 from equal angles."

**18. `three-four`** · reveal
- Screen: the line morphs (TMT) into "∡3 = ∡4"; double white arcs mark ∠3 = ∠OBA and ∠4 = ∠OCD and flash.
- Learn: "What is left at B is ∠3, between OB and BA; at C it is ∠4, between OC and CD. So ∡3 = ∡4."
- Teach: "What is left is equal: ∡3 = ∡4."

**19. `sas`** · guess
- Screen: △OBA and △OCD fill light gray; AB and CD each get one white tick (the pentagon is equilateral).
- Learn: "AB = CD, since the pentagon is equilateral. Which statement can we now prove? Pick one below."
- Teach: "Pick what the marks prove."
- Do: `W.options` ids `sas` "△OBA ≅ △OCD, by S.A.S.", `sss` "△OBA ≅ △OCD, by S.S.S.", `none` "Nothing yet".
- Check: right `clickSel('[data-opt="sas"]')`; wrong `clickSel('[data-opt="sss"]')`.
- After: OB and OC, ∠3 and ∠4, BA and CD flash pair by pair; `sas` framed blue; "△OBA ≅ △OCD" writes in the stack.
  - right: "Yes: OB = OC, ∡3 = ∡4 and BA = CD, two sides and the angle between them. So △OBA ≅ △OCD by S.A.S."
  - sss: "S.S.S. needs OD = OA, and that is what we want to prove. We do have two sides and the angle between: S.A.S."
  - none: "We have enough: OB = OC, ∡3 = ∡4 and BA = CD, two sides and the angle between them. S.A.S. proves △OBA ≅ △OCD."
  - Teach after: "△OBA ≅ △OCD by S.A.S."

**20. `od`** · reveal
- Screen: OA and OD flash together; the "?" by OD leaves and OD turns gold; D lands on the circle with a small pulse; "OD = OA" writes.
- Learn: "Corresponding sides of congruent triangles are equal, so OD = OA. D is one radius from O: it is on the circle."
- Teach: "OD = OA: D is on the circle."

**21. `e-too`** · reveal
- Screen: △ODE and △OCB fill light gray in turn; OE draws gold; E pulses on the circle; the stack fades.
- Learn: "The same steps with △ODE and △OCB show OE = OB, so E is on the circle too. One circle passes through all five corners."
- Teach: "The same steps put E on the circle."

**22. `theorem`** · card
- Screen: `CH8.card` title "Regular Polygon Circle Theorem", text "Every regular polygon is cyclic: one circle passes through all of its corners."; beside it a small regular octagon and nonagon draw with their circles.
- Learn: "No step used the number five, so the proof works for any regular polygon: the Regular Polygon Circle Theorem."
- Teach: "Regular Polygon Circle Theorem."

**23. `center-radius`** · reveal
- Screen: back to the pentagon with its circle; O gets the label "center"; OB flashes gold with the label "radius".
- Learn: "The center of a regular polygon is the center of that circle. A radius joins the center to a corner; its length is r too."
- Teach: "Center and radius of a regular polygon."

**24. `apothem`** · reveal
- Screen: the teal segment OG drops from O to side DE with a right-angle mark at G; the label "apothem" writes beside it.
- Learn: "An apothem (say AP-uh-thum) is the segment from the center perpendicular to a side, like OG here."
- Teach: "Apothem: from the center, perpendicular to a side."

**25. `apothem-q`** · guess
- Screen: G pulses; DG and GE are gray.
- Learn: "Where does the apothem OG meet the side DE? Pick one below."
- Teach: "Pick where OG meets DE."
- Do: `W.options` ids `mid` "At the midpoint of DE", `near` "Nearer to D than to E", `depends` "It depends on the polygon".
- Check: right `clickSel('[data-opt="mid"]')`; wrong `clickSel('[data-opt="depends"]')`.
- After: DG and GE each get one white tick; DE flashes as a chord of the circle; `mid` framed blue.
  - right: "At the midpoint. DE is a chord of the circle, and a line from the center perpendicular to a chord bisects it."
  - near: "It meets DE exactly halfway. DE is a chord of the circle, and the Perpendicular Chord Theorem says OG bisects it."
  - depends: "It is always the midpoint: every side is a chord of the circle, and the perpendicular from the center bisects a chord."
  - Teach after: "The apothem bisects its side."

**26. `central`** · reveal
- Screen: radii OD and OE flash gold; a lavender arc marks ∠DOE, labeled "central angle"; then all five central angles get lavender arcs, and the five triangles around O flash one after another.
- Learn: "A central angle lies between radii to two corners in a row. The five triangles around O are congruent by S.S.S., so all five are equal."
- Teach: "Central angle: between radii to next corners."

**27. `central-q`** · guess
- Screen: the five lavender arcs stay; a gray "?°" at ∠DOE.
- Learn: "How large is each central angle of a regular pentagon? Pick one below."
- Teach: "Pick the central angle's measure."
- Do: `W.options` ids `a72` "72°", `a108` "108°", `a60` "60°".
- Check: right `clickSel('[data-opt="a72"]')`; wrong `clickSel('[data-opt="a108"]')`.
- After: the five arcs join into a full lavender turn around O labeled "360°", then each labels "72°"; `a72` framed blue.
  - right: "72°. Five equal central angles fill the whole turn around O, and 360° ÷ 5 = 72°."
  - a108: "108° is the pentagon's angle at a corner, not at the center. Five equal angles fill the 360° around O: 72° each."
  - a60: "60° is right for a hexagon, whose six angles share 360°. A pentagon has five: 360° ÷ 5 = 72°."
  - Teach after: "360° ÷ 5 = 72°."

**28. `central-n`** · explore
- Screen: the pentagon becomes the morphing polygon with its radii and lavender central angles; `CH14.slider` id `n` with stops 3…12; `CH7.readout` rows "sides n" and "central angle" (lavender).
- Learn: "Slide the white dot to change the number of sides. Watch the central angles: what happens to them as n grows?"
- Teach: "Slide the white dot; watch the central angles."
- Do: `CH14.slider` id `n`, stops 3…12; each stop `ngon.toN(n)`; the readout shows the angle to one decimal place.
- Done: 3 different stops visited (counter "stops: 1 of 3"). Then `ctx.say`: "More sides, smaller central angles: n equal angles always share the 360° around the center." with teach "n central angles share 360°."

**29. `central-rule`** · reveal
- Screen: the slider leaves (n stays where it was); the stack opens with "72° = 360°/5", which morphs (TMT) into "central angle = 360°/n" (lavender), the n flying from the readout.
- Learn: "So a regular polygon with n sides has central angles of 360°/n. For the pentagon, 360°/5 = 72°."
- Teach: "Each central angle measures 360°/n."

**30. `your-turn`** · guess · YOUR TURN
- Screen: the stack and figure clear; the statement in a gray box: "If a polygon is cyclic, it must be regular."
- Learn: "Your turn. We proved every regular polygon is cyclic. Is the statement below true or false? Pick one."
- Teach: "Pick: true or false?"
- Do: `W.options` ids `true` "True", `false` "False"; `markWrong: true`.
- Check: right `clickSel('[data-opt="false"]')`; wrong `clickSel('[data-opt="true"]')`.
- After: the 4-by-2 rectangle draws with its circle (your-turn world); `false` framed blue; ✓ beside a right pick, ✗ beside a wrong one.
  - right: "False. This rectangle is cyclic, since one circle passes through its four corners, but its sides are 4 and 2: not regular."
  - true: "It sounds like the theorem, but it runs the other way. This rectangle is cyclic, yet its sides are 4 and 2."
  - Teach after: "False: a cyclic rectangle is not regular."

**31. `your-turn-why`** · reveal
- Screen: the rectangle's diagonals draw gray, crossing at the circle's center; half a diagonal is labeled "√5" in gold; the two side lengths flash "4" and "2".
- Learn: "Turning a theorem around can make it false. The diagonals bisect each other and are equal, so their midpoint is √5 from every corner."
- Teach: "The converse is false."

**32. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the snowflake (hexagon world) with the saved pick beside it in yellow; the circle through the six tips draws blue; ✓ beside a right pick.
  - Learn (pick `all`): "You said yes, and it is so. The flake's hexagon is regular, so by the Regular Polygon Circle Theorem one circle passes through all six tips."
  - Learn (other picks): "One circle does pass through all six tips. The flake's hexagon is regular, so the Regular Polygon Circle Theorem applies."
- Teach: "One circle passes through all six tips."

**33. `resolve-side`** · reveal
- Screen: the six radii draw gold from the center to the tips; the six central angles get lavender arcs labeled "60°"; one triangle around the center fills and its three sides flash together.
- Learn: "Each central angle is 360°/6 = 60°, so each triangle around the center is equilateral: the side of the hexagon equals the radius."
- Teach: "A regular hexagon's side equals its radius."

**34. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list` with three items, staggered: "Regular polygon: convex, equilateral and equiangular." / "Regular Polygon Circle Theorem: every regular polygon is cyclic." / "Center, radius, apothem; each central angle measures 360°/n."
- Learn: "Keep these: what makes a polygon regular, why a circle passes through its corners, and the parts measured from its center."
- Teach: "Takeaway: regular, cyclic, its parts."

**35. `teaser`** · scene · TEASER
- Screen: the list fades; a small turtle outline (our own line art, as in the next lesson) walks a pink segment, turns, and walks another, then stops after two sides of a pentagon.
- Learn: "Next: a robot turtle walks a few steps, turns, and repeats. How far must it walk to trace a whole regular pentagon?"
- Teach: "Next: the perimeter of a regular polygon."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `circle-q` | guess (held) | `W.options` | `clickSel('[data-opt="all"]')` | `clickSel('[data-opt="some"]')` |
| `sides-angles` | guess | `W.options` | `clickSel('[data-opt="both"]')` | `clickSel('[data-opt="sides"]')` |
| `four-q` | guess | `W.options` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `more-sides` | explore | `CH14.slider` | `clickSel('[data-stop="24"]')` | — |
| `idea` | guess | `W.options` | `clickSel('[data-opt="od"]')` | `clickSel('[data-opt="look"]')` |
| `sas` | guess | `W.options` | `clickSel('[data-opt="sas"]')` | `clickSel('[data-opt="sss"]')` |
| `apothem-q` | guess | `W.options` | `clickSel('[data-opt="mid"]')` | `clickSel('[data-opt="depends"]')` |
| `central-q` | guess | `W.options` | `clickSel('[data-opt="a72"]')` | `clickSel('[data-opt="a108"]')` |
| `central-n` | explore | `CH14.slider` | `clickSel` stops 4, 6, 10 | — |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="false"]')` | `clickSel('[data-opt="true"]')` |

**Teacher's guide.**
- Big idea and time: equal sides and equal angles together make a polygon regular, and a regular polygon always fits a circle exactly; about 25 minutes.
- Concepts and how they are covered: regular polygon (`hexagon`…`regular`); equilateral and equiangular are independent beyond triangles (`triangles`, `four-q`, `rectangle`); names for 7 to 10 sides (`family`); looking like a circle as n grows (`more-sides`); the Regular Polygon Circle Theorem by the source's proof (`need`…`theorem`); center, radius, apothem, central angle (`center-radius`…`central`); the apothem bisects its side (`apothem-q`); each central angle is 360°/n (`central-q`…`central-rule`); a theorem's converse can fail (`your-turn`, `your-turn-why`); a regular hexagon's side equals its radius (`resolve-side`).
- Examples: the snowflake hexagon; the equilateral triangle; the rhombus with sides 3 and angles 60° and 120°; the 4-by-2 rectangle; the square; the family with 3 to 10 sides; the pentagon ABCDE with apothem OG; the rectangle in its circle of radius √5.
- Where students go wrong: thinking equal sides are enough for "regular" (the rhombus); confusing a polygon's angle at a corner (108° for a pentagon) with its central angle (72°); believing a theorem's converse automatically ("cyclic, so regular"); using S.S.S. in the proof, which assumes the very length to be proved; thinking an apothem may meet its side off-center.
- Background: the farmer was Wilson A. Bentley (1865–1931) of Jericho, Vermont, who photographed more than 5,000 snowflakes; many appear in "Snow Crystals" (1931). Flakes are six-sided because ice crystals are built on a hexagonal lattice; real flakes are close to, not exactly, regular. Not every regular polygon can be constructed with straightedge and compass: Gauss showed in 1796 that the 17-gon can be, and Wantzel proved in 1837 that the heptagon cannot. Follow-ups: construct a regular hexagon by stepping the radius around a circle six times; inscribe a square, then an octagon; prove that the segment from the center to a vertex bisects that vertex's angle.

---

### 3.2 `14-2-the-perimeter-of-a-regular-polygon` — "The Perimeter of a Regular Polygon"

**From the source (our words).**
- Opening scene (brief:5–25): a company, General Turtle, made a small robot "turtle" that a computer can order to move, turn through an angle, and trace its path with a pen, to help children learn mathematics. Told to move 10 cm, turn right 72°, and repeat until it is back where it began, it draws a regular pentagon. How far it walks is the perimeter, ρ = ns; for the pentagon with 10-cm sides, 50 cm.
- The derivation (brief:37–94): a regular pentagon with side s inscribed in a circle of radius r; the apothem is perpendicular to the side AB, so it bisects it (a line through a circle's center perpendicular to a chord bisects it); the two right triangles are congruent, so the apothem bisects the central angle, and half of it measures 180°/n; the sine in the right triangle gives sin(180°/n) = (s/2)/r; times r, times 2: s = 2r sin(180°/n); substituted into ρ = ns and regrouped, ρ = 2(n sin(180°/n))r; with N = n sin(180°/n), ρ = 2Nr. Stated for every n because nothing used the number five (brief:101–102).
- Worked example (brief:111–124): the turtle told to draw a regular pentagon with a 10-cm radius walks 2(5 sin 36°)(10) = 100 sin 36° ≈ 100(0.5878) = 58.78 cm. Sine values come from a short table or a calculator (brief:131).
- Problems used: the regular hexagon with radius OL = 7, its side and its perimeter found two ways (brief:155–175, our `hexagon` and `hexagon-check`); the table for polygons with 5, 10, 20 and 40 sides inscribed in a circle of radius 10 (brief:197–213, our `doubling`); what happens to the perimeter as the number of sides is doubled again and again, three choices (brief:215–232, our `doubling-q`); which has the greatest perimeter: 50 sides and radius 4, 200 sides and radius 4, or 50 sides and radius 12 (brief:242–250, the your turn).
- Not used: the proof questions about CRAWFIS (guide); the square with radius 5√2 and the equilateral triangle with apothem 3 (guide follow-ups); the nonagons with radii 6 and 12 and the 90-gon (guide follow-ups); the walk of 10 feet with a 1° turn each time (guide follow-up).

**Arc.** Hook: `turtle`, and the held guess `radius-q` (how far for a pentagon with a 10-cm radius?), resolved in `resolve`, as soon as the new theorem can answer it; the walk's 58.78 then starts the doubling table (D9). Confession: none (D7). Your turn: `your-turn` (tempting "200 sides, radius 4"), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, a world map made of twenty triangles.

**Colors and tint.** The turtle, polygons, sides s and points white; the turtle's trail and every perimeter ρ pink; the radius r and its "10 cm" label gold; the apothem teal; the central angle and its half 180°/n lavender; N white in a thin gray frame where it is named; the circle gray.
`tint: [['\\rho', PINK], ['ρ', PINK, 'text'], ['r', GOLD], ['OA', GOLD], ['OG', TEAL], ['apothem', TEAL, 'text'], ['\\tfrac{180^\\circ}{n}', LAV], ['180°/n', LAV, 'text']]`.

**World.**
- Turtle `[-6, -4.6, 6, 4.4]`: 1 cm is drawn as 0.45 units. The turtle is our own line art: a shell (an oval 1.2 by 0.9 with five plate outlines), a head, four legs, a pen dot at its center. The pentagon run starts at (−2.25, 3.097) heading east and visits (2.25, 3.097), (3.641, −1.183), (0, −3.828), (−3.641, −1.183) before returning; side 4.5 (10 cm), center (0, 0), r = 3.828. A gray program box (`CH8.card` without title) sits at the right on a wide stage and on top on a narrow one.
- Derivation pentagon `[-4.6, -4, 4.6, 4.4]`: O (0, 0), r = 3.4 (labeled "r", and "10 cm" in `radius-pent`); one vertex up: D (0, 3.4), C (3.234, 1.051), B (1.998, −2.751), A (−1.998, −2.751), E (−3.234, 1.051); apothem OG to AB, G (0, −2.751). The derivation fills △AOB and grays the other sides.
- Hexagon LBSTER `[-4.4, -4, 4.4, 4]`: O (0, 0), r = 3.4 (labeled "7"); L (−2.944, 1.7), B (0, 3.4), S (2.944, 1.7), T (2.944, −1.7), E (0, −3.4), R (−2.944, −1.7).
- Number line (radius-q, resolve): `NL.line` from 0 to 100 cm, ticks every 10, labels every 20, under the figure; truth 58.78, tol 5.
- Doubling `[-4.4, -4, 4.4, 4]`: `CH14.ngon` center (0, 0), r = 3.4 (labeled "10"), circle gray; `CH14.table` right on a wide stage, top on a narrow one (equations hidden while it shows).
- Your turn (after the pick) `[-6.5, -3.4, 6.5, 3.4]`: drawn to one scale, radius 4 as 1 unit: (a) 50 sides at (−5, 0) r 1; (b) 200 sides at (−2.6, 0) r 1; (c) 50 sides at (2.4, 0) r 3. Narrow `[-3.4, -6, 3.4, 6]`: (a) (−1.6, 4.4), (b) (1.6, 4.4), (c) (0, −1.6) r 3.

**Habits.**
- (a) From the radius to the side: `need` (9) and `idea` (10, guess), then do `apothem-cut`, `half-angle`, `sine-q`, `sine`, `times-r`, `times-2`, and finish in `substitute`, `regroup`, `name-N`.
- (b) Tint list above; drafted captions have at most 3 tinted symbols (`sine` tints 180°/n, r and nothing else; `name-N` tints ρ and r).
- (c) Steps, each its own beat, 1.2 s: `rho-ns`: "ρ = 5 · 10" → "ρ = ns" (5 becomes n, 10 becomes s). `half-angle`: "∡AOG = ½ · 360°/n" → "∡AOG = 180°/n". `sine`: "sin ∡AOG = AG/OA" → "sin(180°/n) = (s/2)/r" (180°/n flies from the line above, s/2 from the line "AG = s/2", r from the label on OA; `extra: ['half', 'ag']`). `times-r`: → "r sin(180°/n) = s/2" (r moves across). `times-2`: → "s = 2r sin(180°/n)" (2 moves across, sides swap). `substitute`: "ρ = ns" → "ρ = n · 2r sin(180°/n)" (the right side flies from the line "s = …", `extra: ['s-line']`). `regroup`: → "ρ = 2(n sin(180°/n))r" (2 and r move out). `name-N`: → "ρ = 2Nr" (the bracket collapses into N; "N = n sin(180°/n)" writes below). `hexagon-check`: "ρ = 2Nr" → "ρ = 2(6 sin 30°)(7)" (6, 30° and 7 arrive; the 7 flies from the label on OL), and the value "= 2 · 3 · 7 = 42" then writes after it without a morph. `turtle-plug`: "ρ = 2Nr" → "ρ = 2(5 sin 36°)(10)". `resolve`: → "ρ = 100 sin 36° ≈ 58.78".
- (d) Live: `pentagon-run` (the turtle walks and the trail grows); `doubling` (slider n = 5, 10, 20, 40; the polygon morphs and the table fills). The your turn's polygons are fixed, drawn after the pick.

**Beats.**

**2. `turtle`** · scene · HOOK
- Screen: the turtle draws on at (−2.25, 3.097) facing east; a gray line under it: "Our drawing stands in for a photograph of a General Turtle floor robot".
- Learn: "A company called General Turtle made a small robot turtle. A computer tells it to move or turn, and its pen draws the path it walks."
- Teach: "A robot turtle that draws as it walks."

**3. `pentagon-run`** · reveal
- Screen: the program box writes "move 10 cm", "turn right 72°", "repeat until home"; the turtle runs it: five pink sides, a small lavender turn arc at each corner; it stops where it began.
- Learn: "Told to move 10 cm, turn right 72°, and repeat until it is home, the turtle draws a regular pentagon."
- Teach: "Move 10 cm, turn right 72°, repeat."

**4. `turns`** · reveal
- Screen: the five turn arcs copy to one point and join into a full lavender circle labeled "5 × 72° = 360°"; the turtle spins once in place.
- Learn: "Why 72°? The turtle turns five times and ends facing the way it started. Five equal turns make one full turn: 360° ÷ 5 = 72°."
- Teach: "Five turns of 72° make 360°."

**5. `distance-q`** · guess
- Screen: the pink trail pulses.
- Learn: "How far did the turtle walk to draw this pentagon? Pick one below."
- Teach: "Pick the length of the turtle's walk."
- Do: `W.options` ids `d10` "10 cm", `d50` "50 cm", `d72` "72 cm".
- Check: right `clickSel('[data-opt="d50"]')`; wrong `clickSel('[data-opt="d10"]')`.
- After: the five sides each label "10"; `d50` framed blue; "5 · 10 = 50" writes under the program box.
  - right: "50 cm. It walked five sides of 10 cm each: 5 · 10 = 50."
  - d10: "10 cm is one side. The turtle walked five sides of 10 cm: 5 · 10 = 50 cm."
  - d72: "72 is the turn in degrees, not a distance. The walk is five sides of 10 cm: 50 cm."
  - Teach after: "5 sides of 10 cm: 50 cm."

**6. `rho-ns`** · reveal
- Screen: `CH8.eqs` opens with "ρ = 5 · 10", which morphs (TMT) into "ρ = ns"; the pink trail flashes.
- Learn: "The distance around a polygon is its perimeter ρ. A regular polygon with n sides of length s has ρ = ns."
- Teach: "ρ = ns for a regular polygon."

**7. `radius-pent`** · reveal
- Screen: the trail fades; the program box rewrites "regular pentagon, radius 10 cm"; the derivation pentagon draws white with its gray circle, center O, and one radius OD gold labeled "10 cm".
- Learn: "New orders: draw a regular pentagon whose radius is 10 cm, from the center to each corner. The sides are not given."
- Teach: "A pentagon with radius 10 cm."

**8. `radius-q`** · guess (held)
- Screen: the number line from 0 to 100 cm draws under the pentagon with a yellow marker at 0.
- Learn: "How far will the turtle walk this time? Drag the yellow marker to your guess. We will check it once we can work it out."
- Teach: "Drag the yellow marker on the number line."
- Do: `NL.line` marker id `walk`, range 0…100, step 0.5; the pick is saved (`ctx.store`); nothing is revealed here.
- Check: right `tapWorld(x(60))`; wrong `tapWorld(x(50))`.
- After (any pick): "Your guess is saved. To check it, we need the side of the pentagon, and we know only its radius."
  - Teach after: "Guess saved; we check it later."

**9. `need`** · pause
- Screen: the stack writes "ρ = ns" again with a gray "s = ?" under it; side AB flashes white, radius OA gold.
- Learn: "ρ = ns needs the side s, but this time we know the radius r. We need a way to turn a radius into a side."
- Teach: "Goal: find the side s from the radius r."

**10. `idea`** · guess
- Screen: radii OA and OB draw gold; △AOB fills light gray.
- Learn: "Look at △AOB, made by two radii and one side. Which segment would help us find s from r? Pick one below."
- Teach: "Pick the segment that helps."
- Do: `W.options` ids `apothem` "The apothem from O to AB", `diag` "The diagonal from A to C", `third` "A third radius, OC".
- Check: right `clickSel('[data-opt="apothem"]')`; wrong `clickSel('[data-opt="diag"]')`.
- After: the teal apothem OG drops to AB with a right-angle mark; `apothem` framed blue.
  - right: "Yes. The apothem cuts △AOB into two right triangles, and in a right triangle the sine joins an angle to two sides."
  - diag: "AC makes triangles with no right angle, so no sine or cosine applies. The apothem makes two right triangles."
  - third: "OC is just another radius, of known length. The apothem OG cuts △AOB into two right triangles, where the sine works."
  - Teach after: "The apothem makes right triangles."

**11. `apothem-cut`** · reveal
- Screen: AG and GB each get one white tick; "AG = s/2" writes in the stack.
- Learn: "OG is perpendicular to the chord AB, so it bisects it, as we saw last time: AG is half a side, s/2."
- Teach: "OG bisects AB: AG = s/2."

**12. `half-angle`** · reveal
- Screen: the lavender central angle ∠AOB draws with "360°/n"; △AOG and △BOG flash as a congruent pair; ∠AOG keeps a lavender arc; the stack writes "∡AOG = ½ · 360°/n", which morphs (TMT) into "∡AOG = 180°/n".
- Learn: "△AOG ≅ △BOG by HL, so OG also bisects the central angle. Half of 360°/n is 180°/n."
- Teach: "∡AOG = 180°/n."

**13. `sine-q`** · guess
- Screen: right △AOG zooms slightly; AG (opposite ∠AOG) and OA (the hypotenuse) pulse in turn.
- Learn: "In right △AOG, AG lies opposite ∠AOG and OA is the hypotenuse. Which ratio is AG over OA? Pick one below."
- Teach: "Pick the ratio for AG over OA."
- Do: `W.options` ids `sin` "the sine of ∠AOG", `cos` "the cosine of ∠AOG".
- Check: right `clickSel('[data-opt="sin"]')`; wrong `clickSel('[data-opt="cos"]')`.
- After: "sin ∡AOG = AG/OA" writes; `sin` framed blue.
  - right: "The sine: the opposite side over the hypotenuse. So sin ∡AOG = AG/OA."
  - cos: "The cosine uses the side next to the angle, OG. AG is opposite ∠AOG, so AG/OA is its sine."
  - Teach after: "sin ∡AOG = AG/OA."

**14. `sine`** · reveal
- Screen: the line morphs (TMT) into "sin(180°/n) = (s/2)/r"; 180°/n flies from "∡AOG = 180°/n", s/2 from "AG = s/2", r from the label on OA.
- Learn: "Put in what we know: the angle is 180°/n, AG is s/2 and OA is r. Now the radius and the side sit in one equation."
- Teach: "sin(180°/n) = (s/2)/r."

**15. `times-r`** · reveal
- Screen: the line morphs (TMT) into "r sin(180°/n) = s/2", r moving from under s/2 to the front.
- Learn: "Multiply both sides by r: r sin(180°/n) = s/2."
- Teach: "Multiply both sides by r."

**16. `times-2`** · reveal
- Screen: the line morphs (TMT) into "s = 2r sin(180°/n)", the 2 moving across and the sides swapping.
- Learn: "Multiply both sides by 2 and swap them: s = 2r sin(180°/n). Here is the side, found from the radius."
- Teach: "s = 2r sin(180°/n)."

**17. `substitute`** · reveal
- Screen: older lines fade; "ρ = ns" morphs (TMT) into "ρ = n · 2r sin(180°/n)", the right side flying from the line for s.
- Learn: "Now put 2r sin(180°/n) in place of s in ρ = ns."
- Teach: "Put 2r sin(180°/n) in for s."

**18. `regroup`** · reveal
- Screen: the line morphs (TMT) into "ρ = 2(n sin(180°/n))r", the 2 and r moving outside the bracket.
- Learn: "Regroup the factors: ρ = 2(n sin(180°/n))r. The part in brackets depends only on n, the number of sides."
- Teach: "Regroup: the bracket depends only on n."

**19. `name-N`** · reveal
- Screen: the bracket collapses (TMT) into N, giving "ρ = 2Nr"; "N = n sin(180°/n)" writes below; N gets a gray frame in both lines.
- Learn: "Call that number N, so N = n sin(180°/n). Then the perimeter is just ρ = 2Nr."
- Teach: "N = n sin(180°/n), so ρ = 2Nr."

**20. `theorem`** · card
- Screen: `CH8.card` title "Regular Polygon Perimeter Theorem", text "A regular polygon with n sides and radius r has perimeter ρ = 2Nr, where N = n sin(180°/n)."
- Learn: "No step used the number five, so this holds for every regular polygon: the Regular Polygon Perimeter Theorem."
- Teach: "Regular Polygon Perimeter Theorem."

**21. `hexagon`** · reveal
- Screen: the card shrinks; hexagon LBSTER draws with OL gold labeled "7"; the six central triangles flash; LB labels "7"; the stack writes "ρ = 6 · 7 = 42".
- Learn: "A check: a regular hexagon with radius 7. Its side equals its radius, as we saw for the snowflake, so ρ = ns = 6 · 7 = 42."
- Teach: "Hexagon, radius 7: ρ = 6 · 7 = 42."

**22. `hexagon-check`** · reveal
- Screen: a second line "ρ = 2Nr" morphs (TMT) into "ρ = 2(6 sin 30°)(7)", then "= 2 · 3 · 7 = 42" writes after it; both 42s flash.
- Learn: "Now by the theorem: N = 6 sin 30° = 6 · ½ = 3, so ρ = 2 · 3 · 7 = 42. Both ways give 42."
- Teach: "The theorem also gives 42."

**23. `turtle-plug`** · reveal
- Screen: back to the pentagon with radius 10 cm and the saved yellow marker on the number line; "ρ = 2Nr" morphs (TMT) into "ρ = 2(5 sin 36°)(10)", the 10 flying from the radius label.
- Learn: "Now the turtle. A pentagon has n = 5, so 180°/n = 36° and N = 5 sin 36°; the radius r is 10 cm."
- Teach: "n = 5, r = 10: ρ = 2(5 sin 36°)(10)."

**24. `resolve`** · reveal · HOOK RESOLVED
- Screen: the line morphs (TMT) into "ρ = 100 sin 36° ≈ 58.78" with "sin 36° ≈ 0.5878 (calculator)" in gray; the turtle walks the pentagon with a pink trail; the truth 58.78 shows as a blue dot on the number line beside the yellow pick; ✓ if the pick is within 5.
  - Learn (within 5): "Your guess was close: the turtle walks 100 sin 36° ≈ 58.78 cm. sin 36° ≈ 0.5878 comes from a calculator or a table."
  - Learn (other): "The turtle walks 100 sin 36° ≈ 58.78 cm, with sin 36° ≈ 0.5878 from a calculator or a table. Compare it with your guess."
- Teach: "The turtle walks about 58.78 cm."

**25. `doubling`** · explore
- Screen: the pentagon becomes `CH14.ngon` with n = 5 in a gray circle of radius 10; `CH14.table` with columns "n", "180°/n" (lavender), "N", "ρ = 2Nr" (pink), its first row filled for n = 5 (36°, 2.9389, 58.78); `CH14.slider` id `n` with stops 5, 10, 20, 40.
- Learn: "Double the number of sides again and again, in the same circle of radius 10. Slide the white dot and watch ρ."
- Teach: "Slide the white dot to 10, 20 and 40 sides."
- Do: `CH14.slider` id `n`; each stop `ngon.toN(n)` and `table.addRow` (n, 180°/n, N to 4 places, ρ to 2 places): 10 → 18°, 3.0902, 61.80; 20 → 9°, 3.1287, 62.57; 40 → 4.5°, 3.1384, 62.77.
- Done: stops 10, 20 and 40 visited (counter "rows: 1 of 4").

**26. `doubling-q`** · guess
- Screen: the table stays; the polygon sits at 40 sides.
- Learn: "As the number of sides is doubled again and again, what does the perimeter do? Pick one below."
- Teach: "Pick what ρ does as n doubles."
- Do: `W.options` ids `doubles` "It doubles each time", `equal` "It grows by equal amounts", `smaller` "It grows by smaller and smaller amounts".
- Check: right `clickSel('[data-opt="smaller"]')`; wrong `clickSel('[data-opt="doubles"]')`.
- After: the gains "+3.02", "+0.77", "+0.20" write pink between the rows; `smaller` framed blue.
  - right: "Yes: it grows by 3.02, then 0.77, then 0.20. The polygon is already hugging its circle, so there is little room left to grow."
  - doubles: "It went from 58.78 to 61.80, nowhere near double. The gains are 3.02, 0.77, 0.20: smaller and smaller."
  - equal: "The gains are 3.02, 0.77, 0.20, far from equal. Each is about a quarter of the one before."
  - Teach after: "ρ grows by smaller and smaller amounts."

**27. `your-turn`** · guess · YOUR TURN
- Screen: the table and figure clear; three gray boxes name the polygons; no drawing yet (D10).
- Learn: "Your turn. Which of these regular polygons has the greatest perimeter? Use ρ = 2Nr, and pick one below."
- Teach: "Pick the polygon with the greatest perimeter."
- Do: `W.options` ids `a` "50 sides, radius 4", `b` "200 sides, radius 4", `c` "50 sides, radius 12"; `markWrong: true`.
- Check: right `clickSel('[data-opt="c"]')`; wrong `clickSel('[data-opt="b"]')`.
- After: the three polygons draw to one scale (your-turn world) with ρ under each in pink: 25.12, 25.13, 75.35; `c` framed blue; ✓ or ✗ beside the pick.
  - right: "Yes: 50 sides and radius 12 gives about 75.35, three times the others. The radius counts far more."
  - b: "More sides helps, but barely: 200 sides and radius 4 gives 25.13, just above 25.12. Radius 12 gives 75.35."
  - a: "50 sides and radius 4 gives only 25.12. Tripling the radius to 12 triples the perimeter: 75.35."
  - Teach after: "Radius 12 wins: about 75.35."

**28. `your-turn-why`** · reveal
- Screen: the stack writes "N(50) ≈ 3.1395" and "N(200) ≈ 3.1415", then "ρ = 2Nr" with r flashing gold.
- Learn: "Past 50 sides, N hardly changes: 3.1395 versus 3.1415. But ρ = 2Nr grows in step with r, so tripling r triples ρ."
- Teach: "N barely moves; ρ grows in step with r."

**29. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list` with three items: "Perimeter of a regular polygon: ρ = ns." / "Regular Polygon Perimeter Theorem: ρ = 2Nr, with N = n sin(180°/n)." / "The apothem's right triangle turns a radius into a side."
- Learn: "Keep these: ρ = ns when you know the side; ρ = 2Nr when you know the radius; and the right triangle that links them."
- Teach: "Takeaway: ρ = ns and ρ = 2Nr."

**30. `teaser`** · scene · TEASER
- Screen: the list fades; twenty small equilateral triangles fall into a flat strip at the bottom, outlined white.
- Learn: "Next: a map of the world printed on twenty triangles. How much paper does it cover? Its area hides the same right triangle."
- Teach: "Next: the area of a regular polygon."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `distance-q` | guess | `W.options` | `clickSel('[data-opt="d50"]')` | `clickSel('[data-opt="d10"]')` |
| `radius-q` | guess (held) | `NL.line` marker | `tapWorld(x(60))` | `tapWorld(x(50))` |
| `idea` | guess | `W.options` | `clickSel('[data-opt="apothem"]')` | `clickSel('[data-opt="diag"]')` |
| `sine-q` | guess | `W.options` | `clickSel('[data-opt="sin"]')` | `clickSel('[data-opt="cos"]')` |
| `doubling` | explore | `CH14.slider` | `clickSel` stops 10, 20, 40 | — |
| `doubling-q` | guess | `W.options` | `clickSel('[data-opt="smaller"]')` | `clickSel('[data-opt="doubles"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="c"]')` | `clickSel('[data-opt="b"]')` |

**Teacher's guide.**
- Big idea and time: a right triangle inside each slice turns the radius into a side, so the perimeter is ρ = 2Nr; about 25 minutes.
- Concepts and how they are covered: perimeter ρ = ns (`distance-q`, `rho-ns`); why the turtle turns 72° (`turns`); the derivation of ρ = 2Nr (`need`…`name-N`); the theorem (`theorem`); checking it on a hexagon (`hexagon`, `hexagon-check`); using it (`turtle-plug`, `resolve`); the perimeter grows ever more slowly as n doubles (`doubling`, `doubling-q`); radius versus number of sides (`your-turn`, `your-turn-why`).
- Examples: the turtle's pentagon with 10-cm sides (50 cm); the pentagon with 10-cm radius (58.78 cm); the hexagon with radius 7 (42); polygons with 5, 10, 20, 40 sides in a circle of radius 10; the your turn's three polygons.
- Where students go wrong: using degrees for the whole central angle instead of its half (360°/n instead of 180°/n); using the cosine for the opposite side; forgetting the factor 2 (s/2 is only half a side); thinking more sides always means a much longer perimeter; reading N as a fixed number rather than one that depends on n.
- Background: the turtle comes from Logo, the programming language Seymour Papert and colleagues created at MIT in the late 1960s; Harold Abelson and Andrea diSessa's "Turtle Geometry" (1981) builds a whole course on it. N creeps up toward π as n grows (N(40) ≈ 3.1384, N(200) ≈ 3.1415), which a later lesson in this chapter uses. Follow-ups: the square with radius 5√2 (side 10, perimeter 40, and 2Nr = 2(4 sin 45°)(5√2) = 40); the regular nonagons with radii 6 and 12 (about 36.9 and 73.9); the walk of ten feet, turning 1° each time: a 360-gon with perimeter 3,600 feet, and its greatest distance from the start is its diameter, 10/sin 0.5° ≈ 1,146 feet.

---

### 3.3 `14-3-the-area-of-a-regular-polygon` — "The Area of a Regular Polygon"

**From the source (our words).**
- Opening scene (brief:6–29): Buckminster Fuller, the inventor of the geodesic dome, made a map of the earth on twenty equilateral triangles, each holding an equal share of the earth's surface; it folds along the triangles' sides into a solid called an icosahedron. With 10-cm edges, the map's area follows from the formula for an equilateral triangle: 20(25√3) = 500√3 ≈ 866 cm². That formula and the square's are the only area formulas for regular polygons so far.
- The derivation (brief:34–105): the radii cut a regular polygon into n congruent isosceles triangles; the apothem is the altitude of each, so one has area ½sh and all n have α = ½nsh = ½ρh; by the perimeter theorem ρ = 2n sin(180°/n) r; the cosine in the right triangle gives h = r cos(180°/n); substituting, α = (n sin(180°/n) cos(180°/n)) r² = Mr². Stated for every n because nothing used the number five (brief:108).
- Worked example (brief:128–134): the turtle's pentagon with a 10-cm radius has area 500 sin 36° cos 36° ≈ 500(0.588)(0.809) ≈ 238 cm².
- Problems used: the square WRAT with side 6, its area found with the square's formula and with the new theorem (brief:145–155, our `check-square`); the table for 5, 10, 20 and 40 sides in a circle of radius 10, and what the area does as the number of sides doubles (brief:170–205, our `doubling-q`); the old window puzzle, a window a yard square boarded up to half its light yet still a square a yard high and a yard wide, by joining the midpoints of its sides; then the same done to a regular hexagonal window, with the hint to use a 30°-60° right triangle (brief:245–261, our `window`, `window-how` and the your turn).
- Not used: the equilateral triangle GHT and the hexagon PHANTM (guide follow-ups); the polygons with 18 and 180 sides and the choice among 100 or 300 sides with radius 7 or 21 (the perimeter lesson asked the same question; guide follow-ups).

**Arc.** Hook: `map`; its question (`map-q`) is answered at once with the old formula, as the source does, and the map returns in `resolve`, where the new theorem gives the same 866 (D12). The held guess is the turtle's pentagon (`pent-q`), resolved in `pent-a`. Confession: none (D7). Your turn: `your-turn` (tempting "½"), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, two mirrors facing each other.

**Colors and tint.** Polygons, sides s and points white; radii and r gold; the apothem h teal; the half central angle 180°/n lavender; ρ pink; every area α and its fill violet (0.25); the map's triangles white, filled violet when their area is found; window boards gray (`#888888`, 0.4) with darker plank lines; glass a faint white fill (0.08).
`tint: [['\\alpha', PERI], ['α', PERI, 'text'], ['h', TEAL], ['r', GOLD], ['\\rho', PINK], ['ρ', PINK, 'text'], ['apothem', TEAL, 'text'], ['\\tfrac{180^\\circ}{n}', LAV]]`.

**World.**
- Map, wide `[-7, -3.6, 7, 3.6]`: a plain net of twenty equilateral triangles with edge e = 1.4 (labeled "10 cm" once): a strip of ten triangles between y = −0.606 and y = 0.606 starting at x = −6.6 (five pointing up, five down), five triangles pointing up on top of the strip's upper edge (apexes at y = 1.819) and five pointing down under its lower edge (apexes at y = −1.819); no continents (D4). Beside it, an icosahedron line drawing (our own, twelve vertices, front edges white, back edges gray dashed) centered (4.6, 0), radius 1.8. Narrow `[-4.2, -6.2, 4.2, 6.2]`: the net with e = 1.3 centered at (0, 3.2), the icosahedron at (0, −3) radius 2.
- Number lines: `map-q` from 0 to 2000 cm², ticks every 200, truth 866, tol 60; `pent-q` from 0 to 400 cm², ticks every 50, truth 237.8, tol 20.
- Known formulas `[-6.5, -3, 6.5, 3]`: an equilateral triangle with side 3 centered (−4.3, −0.2), a square with side 2.6 centered (0, 0), a regular pentagon with radius 1.6 centered (4.3, 0); each formula or "?" under its shape. Narrow `[-3, -6.5, 3, 6.5]`: the three in a column at y = 4.3, 0, −4.3.
- Derivation pentagon `[-4.6, -4, 4.6, 4.4]`: as in the perimeter lesson: O (0, 0), r = 3.4; A (−1.998, −2.751), B (1.998, −2.751), C (3.234, 1.051), D (0, 3.4), E (−3.234, 1.051); apothem OG, G (0, −2.751), h = 2.751.
- Square WRAT `[-4, -4, 4, 4]`: center H (0, 0), W (−2.4, 2.4), R (2.4, 2.4), A (2.4, −2.4), T (−2.4, −2.4); side labeled "6"; radius HT gold labeled "3√2".
- Doubling `[-4.4, -4, 4.4, 4]`: `CH14.ngon` center (0, 0), r = 3.4 (labeled "10"), filled violet, circle gray; `CH14.table` right on a wide stage, top on a narrow one.
- Windows, wide `[-8, -3.6, 8, 3.6]`: the square window centered (−4, 0), side 5 (labeled "1 yd"), the diamond through the side midpoints (−4, 2.5), (−1.5, 0), (−4, −2.5), (−6.5, 0); the hexagonal window centered (4, 0), radius 3, a vertex up, its midpoint hexagon of radius 2.598 turned 30°. Narrow `[-3.6, -7, 3.6, 7]`: the square at (0, 3.6), the hexagon at (0, −3.4).

**Habits.**
- (a) Two tricks. Cutting into slices: `need` (8) and `idea` (9, guess), then do `slices`, `one-slice`, `n-slices`, `rho-h`. The cosine for h: `need-r` (14) and `h-q` (15, guess), then do `h-r`, `substitute`, `simplify`, `name-M`.
- (b) Tint list above; drafted captions have at most 3 tinted symbols (`rho-h`: α, ρ, h; `substitute`: α, ρ, h).
- (c) Steps, each its own beat, 1.2 s: `map-q` after: "α = (s²/4)√3" → "α = (10²/4)√3 = 25√3" (10 flies from the edge label). `map-a`: "α = 25√3" → "α = 20 · 25√3 = 500√3 ≈ 866". `n-slices`: "α = n · ½sh" → "α = ½nsh". `rho-h`: "α = ½nsh" → "α = ½ρh" (ns becomes ρ, ρ flying from a recalled gray line "ρ = ns", `extra: ['rho-ns']`). `h-r`: "cos(180°/n) = h/r" → "h = r cos(180°/n)". `substitute`: "α = ½ρh" → "α = ½(2n sin(180°/n) r)(r cos(180°/n))" (the two groups fly from the lines for ρ and h, `extra: ['rho', 'h']`). `simplify`: → "α = (n sin(180°/n) cos(180°/n)) r²" (½ and 2 cancel; r and r join as r²). `name-M`: → "α = Mr²". `pent-plug`: "α = Mr²" → "α = (5 sin 36° cos 36°)(10)²". `pent-a`: → "α = 500 sin 36° cos 36° ≈ 238". `check-square`: "α = Mr²" → "α = 2(3√2)² = 36". `your-turn-why`: "small ÷ big = M(r cos 30°)² ÷ Mr²" → "= cos² 30° = ¾" (M and r² cancel).
- (d) Live: `doubling-q` after (the polygon morphs through 10, 20 and 40 sides while the table fills); `slices` (the five slices pull apart from O a little and close again, so they read as pieces). The windows and the map are fixed figures.

**Beats.**

**2. `map`** · scene · HOOK
- Screen: the twenty triangles of the net draw on row by row; a gray line under it: "A plain net standing in for Buckminster Fuller's world map".
- Learn: "Buckminster Fuller, inventor of the geodesic dome, drew a map of the earth on twenty equilateral triangles, each with an equal share."
- Teach: "A world map on twenty triangles."

**3. `icosahedron`** · reveal
- Screen: the icosahedron drawing draws beside the net; one of its faces and one triangle of the net flash together.
- Learn: "Folded along the triangles' sides, the map becomes a solid with twenty triangular faces, called an icosahedron (eye-KOH-suh-HEE-drun)."
- Teach: "Folded up: an icosahedron."

**4. `map-q`** · guess
- Screen: one triangle's edge is labeled "10 cm"; the number line from 0 to 2000 cm² draws under the net with a yellow marker at 0.
- Learn: "Make the map with edges of 10 cm. How much paper does it cover? Drag the yellow marker to your guess."
- Teach: "Drag the yellow marker on the number line."
- Do: `NL.line` marker id `map`, range 0…2000, step 10; judged at once.
- Check: right `tapWorld(x(870))`; wrong `tapWorld(x(200))`.
- After: `CH8.eqs` writes "α = (s²/4)√3", which morphs (TMT) into "α = (10²/4)√3 = 25√3"; one triangle fills violet with "≈ 43.3"; the truth 866 shows blue on the line (its sum comes next).
  - right (within 60): "Close. Each triangle is equilateral, and we know that area: (s²/4)√3 = 25√3 ≈ 43.3 cm². Twenty of them give the rest."
  - other: "Each triangle is equilateral, with area (s²/4)√3 = 25√3 ≈ 43.3 cm². Twenty of those make about 866, not your guess."
  - Teach after: "One triangle: 25√3 ≈ 43.3 cm²."

**5. `map-a`** · reveal
- Screen: the twenty triangles fill violet one after another; the line morphs (TMT) into "α = 20 · 25√3 = 500√3 ≈ 866 cm²".
- Learn: "Twenty triangles: α = 20 · 25√3 = 500√3 ≈ 866 cm². Easy, because each piece is a regular polygon whose area we know."
- Teach: "The map: 500√3 ≈ 866 cm²."

**6. `known`** · pause
- Screen: the map fades; the triangle, square and pentagon draw (known-formulas world) with "(s²/4)√3", "s²" and a gray "?" under them.
- Learn: "So far only two regular polygons have area formulas: the equilateral triangle and the square. A regular pentagon has none yet."
- Teach: "Only the triangle and square have formulas."

**7. `pent-q`** · guess (held)
- Screen: the pentagon grows into the derivation pentagon with its circle and a gold radius labeled "10 cm"; a gray turtle outline sits on one corner; the number line from 0 to 400 cm² draws under it with a yellow marker at 0.
- Learn: "Remember the turtle's pentagon with a 10-cm radius? Guess its area with the yellow marker. We will check it when we have a formula."
- Teach: "Drag the yellow marker on the number line."
- Do: `NL.line` marker id `pent`, range 0…400, step 1; the pick is saved (`ctx.store`); nothing is revealed here.
- Check: right `tapWorld(x(240))`; wrong `tapWorld(x(100))`.
- After (any pick): "Your guess is saved. Let's find a formula for the area of any regular polygon, from its radius."
  - Teach after: "Guess saved; we check it later."

**8. `need`** · pause
- Screen: the number line fades (the pick stays in `S`); the pentagon's inside flashes violet; a small triangle outline beside it is labeled "½ · base · height".
- Learn: "We can find the area of any triangle: half its base times its height. A pentagon is not a triangle, but we can cut it up."
- Teach: "Goal: cut the pentagon into triangles."

**9. `idea`** · guess
- Screen: O pulses at the center; corner A pulses.
- Learn: "How should we cut the pentagon so that every piece is easy to measure? Pick one below."
- Teach: "Pick a way to cut the pentagon."
- Do: `W.options` ids `center` "Radii from the center to every corner", `corner` "Diagonals from one corner", `strips` "Straight strips across it".
- Check: right `clickSel('[data-opt="center"]')`; wrong `clickSel('[data-opt="corner"]')`.
- After: the five radii draw gold; `center` framed blue.
  - right: "Yes. Radii from the center cut it into five triangles that are all alike, so one measurement serves all five."
  - corner: "Diagonals from a corner make triangles of two different shapes. Radii from the center make five that are all alike."
  - strips: "Strips come in many shapes and sizes, each to be measured on its own. Radii from the center make five identical triangles."
  - Teach after: "Cut along the radii from the center."

**10. `slices`** · reveal
- Screen: the five triangles fill violet one by one, pull out from O by 0.15 and close again; one tick on each side and the gold radii flash.
- Learn: "Each slice has two radii and one side of the pentagon, so the five slices are congruent, by S.S.S. A polygon with n sides has n slices."
- Teach: "n congruent slices."

**11. `one-slice`** · reveal
- Screen: the other slices dim; in △AOB the teal apothem OG draws, labeled "h", with its right angle; AB labels "s"; the stack writes "α(△AOB) = ½sh".
- Learn: "In △AOB, take AB as the base, s. The apothem h is perpendicular to it, so it is the height: the slice has area ½sh."
- Teach: "One slice: ½sh."

**12. `n-slices`** · reveal
- Screen: all slices light up; "α = n · ½sh" writes, then morphs (TMT) into "α = ½nsh".
- Learn: "There are n slices, so the whole polygon has area α = n · ½sh, which we write as α = ½nsh."
- Teach: "n slices: α = ½nsh."

**13. `rho-h`** · reveal
- Screen: a gray line "ρ = ns" writes above; the stack morphs (TMT) "α = ½nsh" into "α = ½ρh", ρ flying from the gray line; the pink perimeter traces once around.
- Learn: "ns is the perimeter, so α = ½ρh: half the perimeter times the apothem. It works for every regular polygon."
- Teach: "α = ½ρh."

**14. `need-r`** · pause
- Screen: the gold radius flashes; "ρ = 2n sin(180°/n) r" writes in gray as a reminder from the perimeter lesson; a gray "h = ?" under it.
- Learn: "As last time, we want α from the radius alone. The perimeter theorem gives ρ in terms of r. Now h."
- Teach: "Goal: write h in terms of r."

**15. `h-q`** · guess
- Screen: right △AOG zooms slightly; OG (next to ∠AOG) and OA (the hypotenuse) pulse in turn; ∠AOG keeps its lavender arc labeled "180°/n".
- Learn: "In right △AOG, h lies next to ∠AOG and r is the hypotenuse. Which ratio is h over r? Pick one below."
- Teach: "Pick the ratio for h over r."
- Do: `W.options` ids `cos` "the cosine of ∠AOG", `sin` "the sine of ∠AOG".
- Check: right `clickSel('[data-opt="cos"]')`; wrong `clickSel('[data-opt="sin"]')`.
- After: "cos(180°/n) = h/r" writes; `cos` framed blue.
  - right: "The cosine: the side next to the angle over the hypotenuse. So cos(180°/n) = h/r."
  - sin: "The sine used the opposite side, AG, for the perimeter. h lies next to the angle, so h/r is the cosine."
  - Teach after: "cos(180°/n) = h/r."

**16. `h-r`** · reveal
- Screen: the line morphs (TMT) into "h = r cos(180°/n)", r moving across.
- Learn: "Multiply both sides by r: h = r cos(180°/n). Now the apothem, too, comes from the radius."
- Teach: "h = r cos(180°/n)."

**17. `substitute`** · reveal
- Screen: "α = ½ρh" morphs (TMT) into "α = ½(2n sin(180°/n) r)(r cos(180°/n))", the first bracket flying from the line for ρ and the second from the line for h.
- Learn: "Put both into α = ½ρh: ρ becomes 2n sin(180°/n) r, and h becomes r cos(180°/n)."
- Teach: "Put ρ and h in terms of r."

**18. `simplify`** · reveal
- Screen: the line morphs (TMT) into "α = (n sin(180°/n) cos(180°/n)) r²": ½ and 2 fade out together, and the two r's slide together into r².
- Learn: "½ times 2 is 1, and r times r is r². What is left: α = (n sin(180°/n) cos(180°/n)) r²."
- Teach: "½ · 2 = 1 and r · r = r²."

**19. `name-M`** · reveal
- Screen: the bracket collapses (TMT) into M, giving "α = Mr²"; "M = n sin(180°/n) cos(180°/n)" writes below; M gets a gray frame in both lines.
- Learn: "The bracket depends only on n. Call it M, so M = n sin(180°/n) cos(180°/n). Then the area is just α = Mr²."
- Teach: "M = n sin(180°/n) cos(180°/n), so α = Mr²."

**20. `theorem`** · card
- Screen: `CH8.card` title "Regular Polygon Area Theorem", text "A regular polygon with n sides and radius r has area α = Mr², where M = n sin(180°/n) cos(180°/n)."
- Learn: "Again no step used the number five: the Regular Polygon Area Theorem works for every regular polygon."
- Teach: "Regular Polygon Area Theorem."

**21. `pent-plug`** · reveal
- Screen: back to the turtle's pentagon with the saved yellow marker on the 0–400 number line; "α = Mr²" morphs (TMT) into "α = (5 sin 36° cos 36°)(10)²", the 10 flying from the radius label.
- Learn: "The turtle's pentagon: n = 5, so 180°/n = 36° and M = 5 sin 36° cos 36°; the radius r is 10."
- Teach: "n = 5, r = 10."

**22. `pent-a`** · reveal
- Screen: the line morphs (TMT) into "α = 500 sin 36° cos 36° ≈ 238" with "sin 36° ≈ 0.588, cos 36° ≈ 0.809" in gray; the pentagon fills violet; the truth 237.8 shows blue on the number line; ✓ if the saved pick is within 20.
  - Learn (within 20): "Your guess was close: 500 sin 36° cos 36° ≈ 500(0.588)(0.809), about 238 cm² of paper inside the turtle's path."
  - Learn (other): "The area is 500 sin 36° cos 36° ≈ 500(0.588)(0.809), about 238 cm². Compare it with your guess."
- Teach: "The pentagon: about 238 cm²."

**23. `check-square`** · reveal
- Screen: square WRAT draws with side "6" and "α = 6² = 36" in the stack; radius HT draws gold labeled "3√2"; "α = Mr²" morphs (TMT) into "α = 2(3√2)² = 36" with "M = 4 sin 45° cos 45° = 2" in gray.
- Learn: "A check with a square of side 6: s² gives 36. Its radius is 3√2 and M = 4 sin 45° cos 45° = 2, so Mr² = 2 · 18 = 36 too."
- Teach: "The square: 36 both ways."

**24. `doubling-q`** · guess
- Screen: the doubling world with n = 5 filled violet; `CH14.table` with columns "n", "M", "α = Mr²" (violet) and its first row (5, 2.3776, 237.76).
- Learn: "Double the sides again and again in this circle of radius 10. What will the area do? Think back to the perimeter. Pick one."
- Teach: "Pick what α does as n doubles."
- Do: `W.options` ids `doubles` "It doubles each time", `equal` "It grows by equal amounts", `smaller` "It grows by smaller and smaller amounts".
- Check: right `clickSel('[data-opt="smaller"]')`; wrong `clickSel('[data-opt="equal"]')`.
- After: the polygon morphs to 10, 20 and 40 sides (0.8 s each) while rows fill: 10 → 2.9389, 293.89; 20 → 3.0902, 309.02; 40 → 3.1287, 312.87; the gains "+56.13", "+15.13", "+3.85" write violet between rows; `smaller` framed blue.
  - right: "Yes: the gains are 56.13, 15.13, 3.85. Like the perimeter, the area creeps up as the polygon fills its circle."
  - doubles: "From 237.76 to 293.89 is far from double. The gains are 56.13, 15.13, 3.85: smaller and smaller."
  - equal: "The gains are 56.13, then 15.13, then 3.85, each about a quarter of the last. Not equal."
  - Teach after: "α grows by smaller and smaller amounts."

**25. `window`** · scene
- Screen: the table and polygon clear; the square window draws (windows world; the hexagonal window not yet), labeled "1 yd" on two sides; glass faint white.
- Learn: "An old puzzle: a window a yard square let in too much light. Its owner boarded up half of it, yet it stayed a square a yard high and a yard wide."
- Teach: "A square window, half boarded, still square."

**26. `window-how`** · reveal
- Screen: the four side midpoints pulse; the diamond joining them draws white; the four corner triangles fill with gray boards; the two midlines draw gray dashed, cutting the window into four small squares, each half boarded.
- Learn: "He joined the midpoints of the sides. The new window is a square on its corner, a yard high and wide, and the boards cover half of each quarter."
- Teach: "Join the midpoints: half the light."

**27. `your-turn`** · guess · YOUR TURN
- Screen: the hexagonal window draws beside the square one; its side midpoints join into a smaller hexagon; the six corner triangles fill with gray boards.
- Learn: "Your turn. A regular hexagonal window is boarded the same way. How much light does the small hexagon let in, compared with the big one?"
- Teach: "Pick the small window's share of light."
- Do: `W.options` ids `half` "½ as much", `twothirds` "⅔ as much", `threeq` "¾ as much"; `markWrong: true`.
- Check: right `clickSel('[data-opt="threeq"]')`; wrong `clickSel('[data-opt="half"]')`.
- After: `threeq` framed blue; ✓ or ✗ beside the pick; the small hexagon fills violet, the big one's outline flashes.
  - right: "Yes, ¾. Boarding the hexagon this way covers only a quarter of it, less than the square's half."
  - half: "½ was the square's answer, but the hexagon loses less. The small hexagon lets in ¾ as much light. Next: why."
  - twothirds: "Close, but it is ¾. The small hexagon's radius is the big one's apothem, as the next step shows."
  - Teach after: "The small hexagon gets ¾ of the light."

**28. `your-turn-why`** · reveal
- Screen: the big hexagon's radius OA draws gold labeled "r"; the small hexagon's radius, which is the big one's apothem OG, draws teal; △AOG fills, with its 30° angle at O in lavender and its right angle at G; the stack writes "small ÷ big = M(r cos 30°)² ÷ Mr²", which morphs (TMT) into "= cos² 30° = ¾".
- Learn: "The small hexagon's radius is the big one's apothem, r cos 30°. Both have the same M, so the areas compare as cos² 30° = (√3/2)² = ¾."
- Teach: "Same M; radii r cos 30° and r: ¾."

**29. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the map; one triangle grows into a regular triangle with center, gold radius "10/√3 ≈ 5.77" and "M = 3 sin 60° cos 60° ≈ 1.299"; the stack writes "α ≈ 1.299 · 33.3 ≈ 43.3", then "20 · 43.3 ≈ 866"; the 866 from `map-a` flashes beside it.
- Learn: "The map once more, with the new theorem: each face has radius 10/√3, so α = Mr² ≈ 43.3, and twenty faces make 866 cm² again."
- Teach: "The new theorem gives 866 cm² too."

**30. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list` with three items: "Cut a regular polygon into n slices from its center: α = ½ρh." / "Regular Polygon Area Theorem: α = Mr², with M = n sin(180°/n) cos(180°/n)." / "Sine gives the side, cosine gives the apothem."
- Learn: "Keep these: α = ½ρh from the slices, α = Mr² from the radius, and the right triangle whose sine and cosine connect them."
- Teach: "Takeaway: α = ½ρh and α = Mr²."

**31. `teaser`** · scene · TEASER
- Screen: the list fades; a rectangle outline draws, then a smaller one inside it, then a smaller one, each about half as tall, shrinking toward a point.
- Learn: "Next: two mirrors facing each other make picture inside picture, each smaller than the last. Where does the shrinking end?"
- Teach: "Next: limits."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `map-q` | guess | `NL.line` marker | `tapWorld(x(870))` | `tapWorld(x(200))` |
| `pent-q` | guess (held) | `NL.line` marker | `tapWorld(x(240))` | `tapWorld(x(100))` |
| `idea` | guess | `W.options` | `clickSel('[data-opt="center"]')` | `clickSel('[data-opt="corner"]')` |
| `h-q` | guess | `W.options` | `clickSel('[data-opt="cos"]')` | `clickSel('[data-opt="sin"]')` |
| `doubling-q` | guess | `W.options` | `clickSel('[data-opt="smaller"]')` | `clickSel('[data-opt="equal"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="threeq"]')` | `clickSel('[data-opt="half"]')` |

**Teacher's guide.**
- Big idea and time: slices from the center turn a regular polygon into n equal triangles, so α = ½ρh, and the cosine puts it in terms of the radius, α = Mr²; about 25 minutes.
- Concepts and how they are covered: areas of regular polygons we already had (`map-q`, `map-a`, `known`); cutting into slices from the center (`need`…`slices`); α = ½ρh (`one-slice`…`rho-h`); the cosine gives the apothem (`need-r`…`h-r`); α = Mr² (`substitute`…`theorem`); using and checking it (`pent-plug`, `pent-a`, `check-square`, `resolve`); the area grows ever more slowly as n doubles (`doubling-q`); comparing two regular polygons with the same n (`window`…`your-turn-why`).
- Examples: the map of twenty triangles with 10-cm edges (866 cm²); the turtle's pentagon with radius 10 (238 cm²); the square with side 6 (36); polygons with 5, 10, 20 and 40 sides in a circle of radius 10; the square and hexagonal windows.
- Where students go wrong: using the side instead of the apothem as the slice's height; forgetting to square r; using the sine for the apothem; expecting the hexagon to lose half its light like the square; thinking more sides always means a much larger area.
- Background: R. Buckminster Fuller (1895–1983) patented his "Dymaxion" map in 1946 and gave it its icosahedral form in 1954; its pieces can be unfolded in many ways, so no ocean or continent need be cut in a bad place. The geodesic dome, which made him famous, is built from the same kind of triangles. A neat fact for later: M for n sides equals N for n/2 sides (2 sin x cos x = sin 2x), so the area constants trail the perimeter constants by a doubling; both approach π. Follow-ups: the equilateral triangle with side 4√3 (area 12√3, two ways); the regular hexagon with radius 8 (area 96√3 ≈ 166.3); regular polygons with 18 sides and radius 5 or 10 (about 76.9 and 307.8).

---

### 3.4 `14-4-limits` — "Limits"

**From the source (our words).**
- Opening scene (brief:5–14): a photograph of a boy holding a mirror, taken by aiming the camera at a second mirror facing him, so his image bounces back and forth apparently without end. Each image is half as tall as the one before: 1, ½, ¼, ⅛, 1/16, and so on.
- The text (brief:24–36): drawn as a row of similar rectangles, they soon become too small to draw; their heights come closer and closer to zero; the tenth is 1/512, about 0.002, and the hundredth about 0.000…0002 (29 zeros after the point). The numbers of a sequence are its terms.
- The informal meaning of "limit" (brief:44–48): L is the limit of a₁, a₂, a₃, …, aₙ, … if, by taking n large enough, the differences between L and aₙ can be made as small as we wish. One page of the text before it is missing from our copy (D5).
- Problems used: the sequence 1, ½, ⅓, ¼, ⅕, … and its limit (brief:57–73, our `ones`); 3, 6, 9, 12, … (brief:75–92, our `grow`); 0.3, 0.33, 0.333, … (brief:94–109, our `threes`); writing "the limit of the sequence whose nth term is 1/n is 0" in symbols (brief:112–121, our `symbols`); the sequence whose nth term is (5 − n)/(5n), its terms and its limit (brief:108–127, the your turn); the table of N = n sin(180°/n) for n = 20, 60, 180, 540, its limit to the nearest hundredth, 22/7 as an approximation, and the Greek letter that names it (brief:146–173, our `n-seq`, `N-guess`, `seven`, `pi-q`).
- Not used: the remaining symbol-writing and fraction problems (guide follow-ups); the table of M (the next lesson builds it); the cartoon after the lesson.

**Arc.** Hook: `mirrors`, and the held guess `hook-q` (what do the heights do if the images go on forever?), resolved in `resolve`. Confession: none (D7). Your turn: `your-turn` (tempting "No limit: the terms keep decreasing"; also wrong "0", the fifth term), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, polygons with more and more sides inside one circle.

**Colors and tint.** Rectangles, terms, numbers, N and π white; a term's dot on a number line white with a white name; the gap between a term and the limit teal; the limit as a white dashed line or tick; a polygon's perimeter in `n-seq` pink; the circle gray.
`tint: [['gap', TEAL, 'text'], ['\\rho', PINK], ['ρ', PINK, 'text']]`.

**World.**
- Mirrors, wide `[-7, -4, 7, 4]`: a row of similar rectangles standing on the base line y = −3; rectangle k (k = 1, 2, 3, …) has height 6/2ᵏ⁻¹ and width 4/2ᵏ⁻¹, with its left edge at x = −6 + 8(1 − 1/2ᵏ⁻¹), so they touch and close in on the point (2, −3); the first 14 are drawn. Height labels "1", "½", "¼", "⅛", "1/16" under the first five at y = −3.5. Our own drawing; the photograph is not redrawn (D4). Narrow `[-3.8, -4.2, 3.8, 4.2]`: the same row scaled by 0.85 about (−2, −3) and moved to start at x = −3.4.
- Zoom (`hard-to-draw`): the frame eases from the mirrors box to `[0.6, -3.15, 2.4, -2.1]`, then to `[1.6, -3.02, 2.1, -2.75]`.
- Term line `[-1, -2, 11, 2]` (`approach`, `as-small`): a number line from 0 to 1 drawn 10 units long from (0, 0) to (10, 0), ticks at tenths; the term dot on it; the limit 0 as a white dashed tick; the gap as a teal segment from the dot to 0; above it, the term's rectangle at a scale where 1 unit tall is 1.6.
- Sequence line `[-1, -2, 13, 2]` (`ones`, `grow`, `threes`, `your-turn-why`): a number line with its range per beat (0 to 1; 0 to 30; 0 to 1; −0.3 to 1), terms as white dots named a₁, a₂, … above.
- Circle `[-4.2, -4.2, 4.2, 4.2]` (`n-seq`): circle radius 3.4 standing for r = 1; `CH14.ngon` inside it; `CH14.table` right on a wide stage, top on a narrow one.

**Habits.**
- (a) No proof trick in this lesson (it explains a word, as the source does).
- (b) Tint list above; captions have at most 2 tinted symbols.
- (c) Steps, each its own beat, 1.2 s: `nth`: "a₁₀ = 1/2⁹" → "aₙ = 1/2ⁿ⁻¹" (10 becomes n, 9 becomes n − 1). `symbols`: "limit of 1/n = 0" (words in `\text{}`) → "lim_{n→∞} 1/n = 0". `pi-q` after: "lim_{n→∞} n sin(180°/n) ≈ 3.14" → "lim_{n→∞} n sin(180°/n) = π". `resolve`: "the limit of the heights" → "lim_{n→∞} 1/2ⁿ⁻¹ = 0" (the nth term flies from the line in `nth`, `extra: ['nth']`).
- (d) Live: `approach` (slider n; the term dot, its rectangle and the teal gap update); `as-small` (slider n with arrows; the gap readout updates against a target); `n-seq` (slider n = 20, 60, 180, 540; the polygon morphs in its circle and the table fills).

**Beats.**

**2. `mirrors`** · scene · HOOK
- Screen: the rectangles draw on one after another, large to small, from left to right; a gray line under them: "Our drawing stands in for a photograph of a boy holding a mirror, taken toward a second mirror".
- Learn: "A boy holds a mirror while a camera is aimed at another mirror facing him. His image bounces back and forth, again and again."
- Teach: "Two mirrors: an image inside an image."

**3. `halves`** · reveal
- Screen: the height labels "1", "½", "¼", "⅛", "1/16" write under the first five rectangles; a small white arrow from each rectangle to the next reads "÷ 2".
- Learn: "Each image is half as tall as the one before. If the first is 1 unit tall, the heights are 1, ½, ¼, ⅛, 1/16, and so on."
- Teach: "Each height is half the one before."

**4. `hook-q`** · guess (held)
- Screen: the last drawn rectangles pulse.
- Learn: "Suppose the images went on forever. What would their heights do? Pick one below. We will come back to it at the end."
- Teach: "Pick what the heights do."
- Do: `W.options` ids `zero` "Shrink until one has height 0", `approach` "Get ever closer to 0 without reaching it", `stop` "Stop shrinking at some small height". The pick is saved (`ctx.store`); nothing is revealed here.
- Check: right `clickSel('[data-opt="approach"]')`; wrong `clickSel('[data-opt="zero"]')`.
- After (any pick): "Your guess is saved. Let's look closely at the heights, far down the row."
  - Teach after: "Guess saved; we return to it at the end."

**5. `hard-to-draw`** · reveal
- Screen: the frame zooms into the end of the row (zoom world), showing rectangles 6 to 12; then zooms again, showing rectangles 9 to 14; a gray "…" at the end.
- Learn: "Soon the rectangles are too small to draw. Zoom in and there are still more, each half as tall as the last."
- Teach: "Too small to draw, but always more."

**6. `tenth-q`** · guess
- Screen: the frame returns; a gray "10th: ?" sits at the end of the row.
- Learn: "How tall is the tenth rectangle? Pick one below."
- Teach: "Pick the tenth rectangle's height."
- Do: `W.options` ids `t512` "1/512", `t1024` "1/1024", `t20` "1/20".
- Check: right `clickSel('[data-opt="t512"]')`; wrong `clickSel('[data-opt="t1024"]')`.
- After: a gray list writes "1, ½, ¼, …" with a 2 under each halving, counting nine halvings to "1/512 ≈ 0.002"; `t512` framed blue.
  - right: "Yes. The first is 1, and each later one halves it, so the tenth has been halved nine times: 1/2⁹ = 1/512, about 0.002."
  - t1024: "That halves ten times, but the first rectangle is not halved at all. The tenth is halved nine times: 1/512."
  - t20: "Halving again and again shrinks much faster than that. Nine halvings: 1/2⁹ = 1/512, about 0.002."
  - Teach after: "The tenth: 1/2⁹ = 1/512."

**7. `hundredth`** · reveal
- Screen: a long decimal writes across the frame, digit by digit: "0.000000000000000000000000000002", with a brace under the zeros labeled "29 zeros".
- Learn: "The hundredth rectangle is about 0.000…0002 units tall, with 29 zeros after the point: far too small to draw or see."
- Teach: "The hundredth: 29 zeros, then a 2."

**8. `sequence`** · reveal
- Screen: the heights lift off the rectangles into a row "1, ½, ¼, ⅛, 1/16, …"; each number gets a thin box.
- Learn: "Numbers listed in order like this form a sequence. Each number in it is a term of the sequence."
- Teach: "A sequence and its terms."

**9. `subscripts`** · reveal
- Screen: names write over the terms: a₁ = 1, a₂ = ½, a₃ = ¼, a₄ = ⅛, a₅ = 1/16.
- Learn: "We name the terms a₁, a₂, a₃, and so on, said 'a sub 1, a sub 2'. The small number tells the term's place in line."
- Teach: "Terms a₁, a₂, a₃, …"

**10. `nth`** · reveal
- Screen: `CH8.eqs` writes "a₁₀ = 1/2⁹", which morphs (TMT) into "aₙ = 1/2ⁿ⁻¹".
- Learn: "The tenth term is a₁₀ = 1/2⁹. The power is always one less than the place, so the nth term is aₙ = 1/2ⁿ⁻¹."
- Teach: "The nth term: aₙ = 1/2ⁿ⁻¹."

**11. `approach`** · explore
- Screen: the term line draws (term line world) with the dot for a₁ at 1 and its rectangle above; the limit 0 is a white dashed tick; a teal segment joins the dot to 0; `CH14.slider` id `n` with stops 1, 2, 3, 4, 5, 6, 8, 10, 15, 20, 25, 30; `CH7.readout` rows "n", "aₙ" and "gap" (teal).
- Learn: "Slide the white dot to move along the sequence. Watch the term's distance from 0, its gap."
- Teach: "Slide the white dot along the scale below."
- Do: `CH14.slider` id `n`; each stop moves the dot to aₙ, redraws the rectangle and the teal gap; the readout shows aₙ in decimals (up to 10 places).
- Done: the stop 20 or higher visited (counter "reach the 20th term"). Then `ctx.say`: "The gap closes fast: the 20th term is about 0.0000019. The terms come closer and closer to 0." with teach "The terms close in on 0."

**12. `never-zero`** · reveal
- Screen: the dot sits a hair right of 0; the frame zooms on it until the teal gap is clearly visible again; "½ of a positive number is positive" writes in gray.
- Learn: "Yet no term is ever 0. Half of a positive number is still positive, so every term stays a little above 0."
- Teach: "No term reaches 0."

**13. `as-small`** · explore
- Screen: the frame returns; the slider gets ◀ and ▶ arrows and stops 1 to 30; a gray target box reads "gap < 0.001".
- Learn: "Can the gap be made as small as we like? Find a term whose gap is less than 0.001. Then a smaller target appears."
- Teach: "Use the arrows to find a term under the target."
- Do: `CH14.slider` id `n`, stops 1…30, `arrows: true`; when a stop with gap below the target is reached (n ≥ 11, a₁₁ ≈ 0.00098), the box flashes and the target becomes "gap < 0.000001" (n ≥ 21, a₂₁ ≈ 0.00000095).
- Done: both targets met (counter "targets: 0 of 2"). Then `ctx.say`: "Whatever target you name, a term far enough along beats it, and so do all the terms after it." with teach "Any target can be beaten."

**14. `limit-def`** · card
- Screen: `CH8.card` title "Limit", text "L is the limit of a₁, a₂, a₃, … when, by going far enough along, the gap between L and the terms becomes as small as we wish."
- Learn: "That is what a limit means: going far enough along makes the gap between the terms and L as small as we wish. Here L is 0."
- Teach: "Limit: the gap can be made as small as we wish."

**15. `ones`** · guess
- Screen: the sequence line from 0 to 1 draws; dots for 1, ½, ⅓, ¼, ⅕ write with their names a₁…a₅; "1, ½, ⅓, ¼, ⅕, …" in the stack.
- Learn: "A new sequence: 1, ½, ⅓, ¼, ⅕, … Its nth term is 1/n. What is its limit? Pick one below."
- Teach: "Pick the limit of 1, ½, ⅓, ¼, …"
- Do: `W.options` ids `l0` "0", `l1` "1", `none` "It has no limit".
- Check: right `clickSel('[data-opt="l0"]')`; wrong `clickSel('[data-opt="none"]')`.
- After: more dots fall in, crowding toward 0 (1/10, 1/20, 1/100); the white dashed tick at 0; `l0` framed blue.
  - right: "0. The terms crowd toward 0, and going far enough makes 1/n as close to 0 as we wish: 1/1000 is only 0.001 away."
  - l1: "1 is the first term, but the terms move away from it. They crowd toward 0: 1/1000 is only 0.001 from 0."
  - none: "The terms do settle down: they crowd toward 0, and 1/n comes as close to 0 as we wish. The limit is 0."
  - Teach after: "The limit of 1/n is 0."

**16. `symbols`** · reveal
- Screen: the stack writes "limit of 1/n = 0" in words, which morphs (TMT) into "lim_{n→∞} 1/n = 0"; "n → ∞" gets a small gray note "n grows without end".
- Learn: "In symbols: lim (n→∞) 1/n = 0, said 'the limit of 1/n as n approaches infinity is 0'. Infinity, ∞, means n keeps growing."
- Teach: "Read: the limit as n approaches infinity."

**17. `grow`** · guess
- Screen: the sequence line from 0 to 30 draws with dots for 3, 6, 9, 12 named a₁…a₄; "3, 6, 9, 12, …" in the stack.
- Learn: "What about 3, 6, 9, 12, …? Does it have a limit? Pick one below."
- Teach: "Pick: does 3, 6, 9, … have a limit?"
- Do: `W.options` ids `none` "No: the terms grow without end", `l3` "Yes: 3", `l30` "Yes: 30".
- Check: right `clickSel('[data-opt="none"]')`; wrong `clickSel('[data-opt="l30"]')`.
- After: the dots march right past 30 and off the line; `none` framed blue.
  - right: "No limit. The terms run off past every number, so no number L has them all staying close."
  - l3: "3 is the first term, and the others move away from it. They grow past every number: no limit."
  - l30: "30 is just where the line ends. The terms pass it (33, 36, …) and keep going, so there is no limit."
  - Teach after: "3, 6, 9, … has no limit."

**18. `threes`** · guess
- Screen: the sequence line from 0 to 1 draws; dots for 0.3, 0.33, 0.333 named a₁…a₃; "0.3, 0.33, 0.333, …" in the stack.
- Learn: "One more: 0.3, 0.33, 0.333, … each with one more 3. What is its limit? Pick one below."
- Teach: "Pick the limit of 0.3, 0.33, 0.333, …"
- Do: `W.options` ids `third` "⅓", `l0333` "0.333", `none` "It has no limit".
- Check: right `clickSel('[data-opt="third"]')`; wrong `clickSel('[data-opt="l0333"]')`.
- After: the line zooms near ⅓; the dots close in on a white dashed tick at ⅓ with teal gaps 0.033…, 0.0033…, 0.00033…; `third` framed blue.
  - right: "⅓. The gap from ⅓ is a tenth as big at each step, so it gets as small as we wish."
  - l0333: "0.333 is only the third term; the next, 0.3333, passes it. The terms close in on ⅓, always a tenth of the gap left."
  - none: "The terms settle down: each step cuts the gap from ⅓ to a tenth. The limit is ⅓."
  - Teach after: "The limit is ⅓."

**19. `your-turn`** · guess · YOUR TURN
- Screen: the stack writes "aₙ = (5 − n)/(5n)" and, under it, "a₁ = 4/5 = 0.8".
- Learn: "Your turn. A sequence has nth term (5 − n)/(5n), and its first term is 0.8. What is its limit? Work out a few terms, then pick."
- Teach: "Pick the limit of (5 − n)/(5n)."
- Do: `W.options` ids `m02` "−0.2", `zero` "0", `none` "No limit: the terms keep decreasing"; `markWrong: true`.
- Check: right `clickSel('[data-opt="m02"]')`; wrong `clickSel('[data-opt="none"]')`.
- After: `m02` framed blue; ✓ or ✗ beside the pick; the explanation comes next.
  - right: "Yes, −0.2. The terms keep going down, but by less and less, closing in on −0.2."
  - none: "They do keep decreasing, but that alone does not rule out a limit: they close in on −0.2 and never pass it."
  - zero: "0 is the fifth term, (5 − 5)/25, but the terms go past it: the 10th is −0.1. They close in on −0.2."
  - Teach after: "The limit is −0.2."

**20. `your-turn-why`** · reveal
- Screen: the sequence line from −0.3 to 1 draws; dots for a₁ = 0.8, a₅ = 0, a₁₀ = −0.1, a₁₀₀ = −0.19 and the millionth term −0.199999 write with fraction and decimal labels; a white dashed tick at −0.2; teal gaps 0.1, 0.01, 0.000001.
- Learn: "The terms: 0.8, then 0 at the 5th, −0.1, −0.19 at the 100th, −0.199999 at the millionth. Falling ever more slowly, they close in on −0.2."
- Teach: "The gaps from −0.2 shrink toward 0."

**21. `n-seq`** · explore
- Screen: the circle world: a gray circle of radius 1 with `CH14.ngon` of 20 sides inside, its perimeter pink; a gray line recalls "ρ = 2Nr, so N = ρ/2 when r = 1"; `CH14.table` with columns "n" and "N = n sin(180°/n)"; `CH14.slider` id `n` with stops 20, 60, 180, 540.
- Learn: "Back to polygons. In ρ = 2Nr, N = n sin(180°/n) makes a sequence as n grows. Slide the white dot to fill the table."
- Teach: "Slide the white dot to 60, 180 and 540 sides."
- Do: `CH14.slider` id `n`; each stop `ngon.toN(n)` and `table.addRow`: 20 → 3.1287; 60 → 3.1402; 180 → 3.1414; 540 → 3.1416.
- Done: stops 60, 180 and 540 visited (counter "rows: 1 of 4").

**22. `N-guess`** · guess
- Screen: the table stays; its last digits flash.
- Learn: "These values of N settle down. To the nearest hundredth, what does their limit seem to be? Pick one below."
- Teach: "Pick the limit to the nearest hundredth."
- Do: `W.options` ids `p314` "3.14", `p315` "3.15", `p313` "3.13".
- Check: right `clickSel('[data-opt="p314"]')`; wrong `clickSel('[data-opt="p313"]')`.
- After: a white dashed line at 3.14 under the N column; `p314` framed blue.
  - right: "3.14. From 60 sides on, N rounds to 3.14, and it keeps creeping up by smaller and smaller amounts."
  - p315: "N stays below 3.1416 even at 540 sides; to the nearest hundredth that is 3.14."
  - p313: "3.13 fits only the 20-sided polygon. From 60 sides on, N rounds to 3.14."
  - Teach after: "The limit is about 3.14."

**23. `seven`** · reveal
- Screen: "22/7 = 3.142857…" writes beside the table and rounds to "3.14"; a gray note: "close, not equal".
- Learn: "Remember 22/7? It is 3.142857…, so it rounds to 3.14 as well. It is close to this limit, but not equal to it."
- Teach: "22/7 ≈ 3.14: close, not equal."

**24. `pi-q`** · guess
- Screen: the table and the 22/7 line stay.
- Learn: "This limit has a name, which is also a letter of the Greek alphabet. We met it before. Which letter is it?"
- Teach: "Pick the Greek letter."
- Do: `W.options` ids `pi` "π (pi)", `rho` "ρ (rho)", `alpha` "α (alpha)".
- Check: right `clickSel('[data-opt="pi"]')`; wrong `clickSel('[data-opt="rho"]')`.
- After: the stack's "lim_{n→∞} n sin(180°/n) ≈ 3.14" morphs (TMT) into "lim_{n→∞} n sin(180°/n) = π"; `pi` framed blue.
  - right: "π, the same number that 22/7 approximates. lim n sin(180°/n) = π."
  - rho: "ρ is our letter for perimeter, which this limit helps to find. The limit itself is π, the number 22/7 approximates."
  - alpha: "α is our letter for area. The limit is π, the number 22/7 approximates."
  - Teach after: "The limit of N is π."

**25. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the mirrors with the saved pick beside them in yellow; "lim_{n→∞} 1/2ⁿ⁻¹ = 0" writes (TMT from a gray "the limit of the heights"); the right option shows blue; ✓ beside a right pick.
  - Learn (pick `approach`): "You said it: the heights never reach 0, but they get as close to 0 as we wish. Their limit is 0."
  - Learn (other picks): "Every height is half of a positive number, so none is 0, and none stops shrinking. They get as close to 0 as we wish: the limit is 0."
- Teach: "The heights' limit is 0, never reached."

**26. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list` with three items: "A sequence is a list of terms a₁, a₂, a₃, …, with nth term aₙ." / "L is the limit when the gap between L and the terms can be made as small as we wish." / "A sequence may approach its limit without reaching it, or have no limit at all."
- Learn: "Keep these: what a sequence is, what its limit means, and that a limit may never be reached."
- Teach: "Takeaway: sequences and limits."

**27. `teaser`** · scene · TEASER
- Screen: the list fades; a gray circle draws and regular polygons with 3, 6, 12 and 24 sides appear inside it one after another, their perimeters pink.
- Learn: "Next: these polygons' perimeters form a sequence too, closing in on the distance around the circle. What is that distance?"
- Teach: "Next: the circumference and area of a circle."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `hook-q` | guess (held) | `W.options` | `clickSel('[data-opt="approach"]')` | `clickSel('[data-opt="zero"]')` |
| `tenth-q` | guess | `W.options` | `clickSel('[data-opt="t512"]')` | `clickSel('[data-opt="t1024"]')` |
| `approach` | explore | `CH14.slider` | `clickSel('[data-stop="20"]')` | — |
| `as-small` | explore | `CH14.slider` | `clickSel('[data-stop="11"]')`, then `clickSel('[data-stop="21"]')` | — |
| `ones` | guess | `W.options` | `clickSel('[data-opt="l0"]')` | `clickSel('[data-opt="none"]')` |
| `grow` | guess | `W.options` | `clickSel('[data-opt="none"]')` | `clickSel('[data-opt="l30"]')` |
| `threes` | guess | `W.options` | `clickSel('[data-opt="third"]')` | `clickSel('[data-opt="l0333"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="m02"]')` | `clickSel('[data-opt="none"]')` |
| `n-seq` | explore | `CH14.slider` | `clickSel` stops 60, 180, 540 | — |
| `N-guess` | guess | `W.options` | `clickSel('[data-opt="p314"]')` | `clickSel('[data-opt="p313"]')` |
| `pi-q` | guess | `W.options` | `clickSel('[data-opt="pi"]')` | `clickSel('[data-opt="rho"]')` |

**Teacher's guide.**
- Big idea and time: a limit is the number the terms of a sequence close in on, so that the gap can be made as small as we wish, whether or not any term reaches it; about 20 minutes.
- Concepts and how they are covered: sequence, term, nth term (`halves`, `sequence`…`nth`); closing in without reaching (`approach`, `never-zero`); "as small as we wish" (`as-small`); the informal meaning of limit (`limit-def`); notation with lim and ∞ (`symbols`); sequences with and without limits (`ones`, `grow`, `threes`, `your-turn`); the limit of N is π (`n-seq`…`pi-q`).
- Examples: the mirror heights 1, ½, ¼, …; 1, ½, ⅓, …; 3, 6, 9, …; 0.3, 0.33, …; (5 − n)/(5n); N for 20, 60, 180, 540 sides.
- Where students go wrong: thinking a limit must be reached by some term (the heights); thinking a sequence that keeps decreasing has no limit (the your turn); taking a term that happens to be round, like the 5th term 0, as the limit; off-by-one errors in the nth term (1/2ⁿ instead of 1/2ⁿ⁻¹); thinking ∞ is a number to substitute.
- Background: the endless picture-in-picture is often called the Droste effect, after a Dutch cocoa tin. Zeno's paradoxes (fifth century BCE) turn on the same halving. The precise "as small as we wish" definition, with ε and N, came from Cauchy and Weierstrass in the nineteenth century. The your turn's algebra: (5 − n)/(5n) = 1/n − 1/5, and 1/n has limit 0, so the limit is −1/5. 0.333… = ⅓ exactly, because the limit is what the endless decimal means. Follow-ups: write "the limit of the sequence whose nth term is (n + 5)/n is 1" in symbols; the limit of 3n/(n + 1) (it is 3).

---

### 3.5 `14-5-the-circumference-and-area-of-a-circle` — "The Circumference and Area of a Circle"

**From the source (our words).** The lesson's opening page is missing from our copy (D6).
- The perimeters of the regular polygons with 3, 6, 12 and 24 sides inscribed in a circle, as ρ = 2Nr with N = 2.59807…, 3.00000, 3.10582…, 3.13262… (brief:6–33); continued for 100, 1000 and 10000 sides (3.14107…, 3.14158…, 3.14159…), N approaches a limit, which can be proved to be π ≈ 3.1415926536 (brief:36–38). Because the circumference of a circle is the limit of the perimeters of its inscribed regular polygons, the circumference is 2πr (brief:38–44).
- The same for area (brief:46–104): as the number of sides grows, the inscribed polygon's area comes ever closer to the circle's; the area of a circle is defined as the limit of the areas of its inscribed regular polygons; the table of M for the same polygons approaches π, so the area is πr².
- π is irrational, so its decimals neither end nor repeat; it had been computed to more than 29,000,000 places; to ten places, 3.1415926536 (brief:107–111).
- Problems used: what the polygons' perimeters approach (brief:115–118, our `perimeters-q`); the circle with radius 3, circumference 6π and area 9π, "in terms of π" (brief:145–149, our `radius-3`); dividing c = 2πr by 2r, d = 2r, and the ratio of circumference to diameter (brief:151–157, our `c-over-2r`, `c-over-d`); the round bronze pool of Solomon's temple, ten cubits from rim to rim and thirty around (brief:130–132, our `pool`); two circles with radii 6 and 8 and the ratio of their areas (brief:164–177, the your turn); the earth about 93 million miles from the sun, its orbit taken as a circle: how far it moves in a year and in a day (brief:244–255, our hook and `resolve`).
- Not used: the approximations 3.14, 3 1/7 and 355/113 (guide); the ancient Egyptian rule (64/81)d² (guide follow-up); the shaded-region problems (figures lost); Obtuse Ollie's 47-inch waist (guide follow-up).

**Arc.** Hook: `orbit`, and the held guess `orbit-q` (how far does the earth travel in a year?), resolved in `resolve`. Confession: none (D7). Your turn: `your-turn` (tempting "3 : 4"), explained in `your-turn-why`. Takeaway: `takeaway`. Teaser: `teaser`, a pizza and one slice.

**Colors and tint.** Circles, polygons, points, N, M and π white; radii and r gold, and the diameter d (two radii) gold; every perimeter ρ and the circumference c pink (a pink trace runs around the shape when it is measured); areas α violet fills; the sun and the earth white line art; the limit π as a white dashed line in tables.
`tint: [['c', PINK], ['\\rho', PINK], ['r', GOLD], ['d', GOLD], ['\\alpha', PERI], ['circumference', PINK, 'text'], ['α', PERI, 'text']]`.

**World.**
- Orbit, wide `[-6, -5, 6, 5]`: the sun at (0, 0), a white circle of radius 0.8 with 12 short rays; the earth's path a white dashed circle of radius 4; the earth a white dot of radius 0.18 at (4, 0) (it later travels around); the gold radius from the sun's center to the earth labeled "93 million miles"; a gray "not to scale" note at the lower right. Narrow `[-4.6, -5.5, 4.6, 5.5]`: path radius 3.6. The number line (`orbit-q`) from 0 to 1000 million miles, ticks every 100, under the figure; truth 584, tol 40.
- Polygons, wide `[-8, -2.6, 8, 2.4]`: four circles of radius 1.7 centered (−6, 0.2), (−2, 0.2), (2, 0.2), (6, 0.2) with inscribed regular polygons of 3, 6, 12 and 24 sides (a vertex up), labels "n = 3" … under them at y = −2.2. Narrow `[-4, -4.4, 4, 4.2]`: centers (−2, 2), (2, 2), (−2, −2), (2, −2), labels under each.
- Table circle `[-4.4, -4.2, 4.4, 4.2]`: a circle of radius 3.4 standing for r = 1, `CH14.ngon` inside it; `CH14.table` right on a wide stage, top on a narrow one.
- Pool `[-5, -3.6, 5, 3.6]`: the pool seen from above, two concentric white circles of radius 2.8 and 2.6 (the rim); a gold diameter labeled "10 cubits"; a pink trace around labeled "30 cubits".
- Radius 3 `[-4, -3.8, 4, 3.8]`: a circle of radius 3 centered (0, 0) with radius OA gold to A (3, 0), labeled "3".
- Your turn (after the pick), wide `[-5.6, -3, 5.6, 3]`: circles of radius 1.8 (labeled "6") centered (−3, 0) and 2.4 (labeled "8") centered (2.6, 0); narrow `[-3, -5.8, 3, 5.8]`: centers (0, 3.4) and (0, −2.6).

**Habits.**
- (a) Measuring a curve with polygons: `need` (4) and `idea` (5, guess), then do `polygons`, `perimeters-q`, `circ-def`, `table`.
- (b) Tint list above; drafted captions have at most 3 tinted symbols (`c-over-d`: c, d; `resolve`: c, r).
- (c) Steps, each its own beat, 1.2 s: `c-2pir`: "ρ = 2Nr" → "c = 2πr" (ρ becomes c, N becomes π; π flies from the dashed π line of the table, `extra: ['pi-line']`). `c-over-2r`: "c = 2πr" → "c/(2r) = π" (2r moves under c). `c-over-d`: → "c/d = π" (2r collapses into d, which flies from the gray line "d = 2r", `extra: ['d']`). `pir2`: "α = Mr²" → "α = πr²" (M becomes π). `radius-3`: "c = 2πr" → "c = 2π(3) = 6π". `radius-3-area`: "α = πr²" → "α = π(3)² = 9π". `your-turn-why`: "π6² : π8²" → "36 : 64 = 9 : 16" (the π's cancel). `resolve`: "c = 2πr" → "c = 2π(93 million) ≈ 584 million" (93 million flies from the radius label).
- (d) Live: `table` (slider n; the polygon morphs inside its circle and the N column fills); `area-q` after (the polygon morphs again while the M column fills); `orbit` and `resolve` (the earth travels its path). The polygons of `polygons` are fixed.

**Beats.**

**2. `orbit`** · scene · HOOK
- Screen: the sun draws at the center, the dashed path around it, then the earth; the gold radius draws with its label; the earth starts to move along its path; "not to scale" in gray.
- Learn: "The earth is about 93 million miles from the sun. Take its path to be a circle. How far does the earth travel in one year?"
- Teach: "The earth's path: a circle of radius 93 million miles."

**3. `orbit-q`** · guess (held)
- Screen: the earth stops; the number line from 0 to 1000 million miles draws under the figure with a yellow marker at 0.
- Learn: "Guess the length of one trip around the sun, in millions of miles: drag the yellow marker. We will check it at the end."
- Teach: "Drag the yellow marker on the number line."
- Do: `NL.line` marker id `orbit`, range 0…1000, step 1; the pick is saved (`ctx.store`); nothing is revealed here.
- Check: right `tapWorld(x(580))`; wrong `tapWorld(x(186))`.
- After (any pick): "Your guess is saved. To check it we need the distance around a circle, and a circle has no sides to add up."
  - Teach after: "Guess saved; we check it at the end."

**4. `need`** · pause
- Screen: the orbit fades; a single circle draws (table circle world) with its gold radius; a gray ruler segment lies against it and touches it at only one point.
- Learn: "Perimeters add up straight sides. A circle has none, and a straight ruler touches it at one point. What does 'the distance around' even mean?"
- Teach: "Goal: say what the distance around a circle is."

**5. `idea`** · guess
- Screen: the ruler fades; the circle pulses.
- Learn: "How could we pin down the distance around a circle with what we know? Pick one below."
- Teach: "Pick a way to measure around a circle."
- Do: `W.options` ids `polys` "Fit regular polygons inside, with more and more sides", `square` "Fit one square around it", `string` "Wrap a string around it and measure".
- Check: right `clickSel('[data-opt="polys"]')`; wrong `clickSel('[data-opt="string"]')`.
- After: a regular hexagon draws inside the circle, then a 12-gon; `polys` framed blue.
  - right: "Yes. We can find the perimeter of any regular polygon, and with more sides it hugs the circle more closely."
  - square: "One square is a rough fit, and the gap never closes. Polygons inside with more and more sides close the gap."
  - string: "A string measures one circle roughly. We want an exact number for every circle: inscribed polygons give one."
  - Teach after: "Use inscribed regular polygons."

**6. `polygons`** · reveal
- Screen: the four circles draw (polygons world); in each, its regular polygon with 3, 6, 12 and 24 sides draws, and its perimeter traces pink.
- Learn: "Regular polygons with 3, 6, 12 and 24 sides inscribed in equal circles. The more sides, the closer the polygon lies to its circle."
- Teach: "Inscribed polygons with 3, 6, 12, 24 sides."

**7. `perimeters-q`** · guess
- Screen: the four pink perimeters pulse in turn.
- Learn: "As the number of sides keeps growing, what do the polygons' perimeters approach as a limit? Pick one below."
- Teach: "Pick what the perimeters approach."
- Do: `W.options` ids `around` "The distance around the circle", `diam` "The circle's diameter", `none` "Nothing: they grow without end".
- Check: right `clickSel('[data-opt="around"]')`; wrong `clickSel('[data-opt="none"]')`.
- After: the 24-gon's pink perimeter and its circle flash together; `around` framed blue.
  - right: "The distance around the circle. The polygons squeeze ever closer to it, so their perimeters close in on its length."
  - diam: "The perimeters pass the diameter at once: even the triangle's is longer. They close in on the distance around."
  - none: "They grow, but by less and less, since they stay inside the circle. They close in on the distance around it."
  - Teach after: "They approach the distance around."

**8. `circ-def`** · card
- Screen: `CH8.card` title "Circumference", text "The circumference of a circle is the limit of the perimeters of its inscribed regular polygons."
- Learn: "So we define the distance around: the circumference of a circle is the limit of the perimeters of its inscribed regular polygons."
- Teach: "Circumference: the limit of the perimeters."

**9. `table`** · explore
- Screen: the table circle world with a triangle inside; `CH14.table` with columns "n" and "N" (values cut to 5 places with "…"), and a gray header "ρ = 2Nr"; `CH14.slider` id `n` with stops 3, 6, 12, 24, 100, 1000, 10000 (log spacing).
- Learn: "Each perimeter is 2Nr. Slide the white dot to give the polygon more sides, and watch N."
- Teach: "Slide the white dot to more and more sides."
- Do: `CH14.slider` id `n`, `log: true`; each stop `ngon.toN(n)` (shapes above 200 sides draw as 200-gons, D17) and `table.addRow`: 3 → 2.59807…; 6 → 3.00000; 12 → 3.10582…; 24 → 3.13262…; 100 → 3.14107…; 1000 → 3.14158…; 10000 → 3.14159….
- Done: all seven rows filled (counter "rows: 1 of 7").

**10. `pi-limit`** · reveal
- Screen: a white dashed line under the N column labeled "π = 3.1415926536…".
- Learn: "N settles down, as we saw last time. It can be proved that its limit is π, about 3.1415926536."
- Teach: "N approaches π."

**11. `c-2pir`** · reveal
- Screen: `CH8.eqs` writes "ρ = 2Nr", which morphs (TMT) into "c = 2πr", π flying from the dashed line; the circle traces pink once.
- Learn: "The perimeters 2Nr approach the circumference, and N approaches π, so the circumference c is 2πr."
- Teach: "c = 2πr."

**12. `c-theorem`** · card
- Screen: `CH8.card` title "Circumference Theorem", text "A circle with radius r has circumference c = 2πr."
- Learn: "That is the Circumference Theorem: a circle with radius r has circumference c = 2πr."
- Teach: "Circumference Theorem."

**13. `c-over-2r`** · reveal
- Screen: "c = 2πr" morphs (TMT) into "c/(2r) = π".
- Learn: "Divide both sides of c = 2πr by 2r: c/(2r) = π."
- Teach: "Divide both sides by 2r."

**14. `c-over-d`** · reveal
- Screen: a gold diameter draws across the circle, labeled "d = 2r" in gray; the line morphs (TMT) into "c/d = π".
- Learn: "Two radii make a diameter, d = 2r. So c/d = π: every circle's circumference divided by its diameter is the same number, π."
- Teach: "c/d = π for every circle."

**15. `pool`** · guess
- Screen: the pool draws (pool world) with "10 cubits" across and "30 cubits" around.
- Learn: "An old description in the Bible gives a round bronze pool 10 cubits across and 30 around. A cubit is about a forearm's length. What π does that use?"
- Teach: "Pick the π these numbers use."
- Do: `W.options` ids `three` "3", `p314` "About 3.14", `p10` "10".
- Check: right `clickSel('[data-opt="three"]')`; wrong `clickSel('[data-opt="p314"]')`.
- After: "c/d = 30/10 = 3" writes; under it, gray "10π ≈ 31.4 cubits"; `three` framed blue.
  - right: "3: c/d = 30/10. A rough value; with π the pool would be about 31.4 cubits around."
  - p314: "That is π's real value, but these numbers give c/d = 30/10 = 3, a rough value."
  - p10: "10 is the distance across. The ratio around to across is 30/10 = 3, a rough value of π."
  - Teach after: "30/10 = 3: a rough π."

**16. `area-polys`** · reveal
- Screen: the polygons world returns; each polygon fills violet; the gaps between polygon and circle shrink from left to right.
- Learn: "Now area. With more sides, the inscribed polygon fills more and more of its circle, so its area comes closer to the circle's."
- Teach: "The polygons fill more of the circle."

**17. `area-def`** · card
- Screen: `CH8.card` title "Area of a circle", text "The area of a circle is the limit of the areas of its inscribed regular polygons."
- Learn: "So, as for the circumference: the area of a circle is the limit of the areas of its inscribed regular polygons."
- Teach: "Area of a circle: the limit of the areas."

**18. `area-q`** · guess
- Screen: the table circle with the triangle filled violet; `CH14.table` with columns "n" and "M", a gray header "α = Mr²"; nothing filled yet.
- Learn: "Each polygon's area is Mr². As n grows, what do you expect M to approach? Pick one below."
- Teach: "Pick the limit of M."
- Do: `W.options` ids `pi` "π, just like N", `twopi` "2π", `none` "No limit: M keeps growing".
- Check: right `clickSel('[data-opt="pi"]')`; wrong `clickSel('[data-opt="twopi"]')`.
- After: the polygon morphs through 3, 6, 12, 24, 100, 1000, 10000 sides (0.5 s each) while rows fill: 1.29903…, 2.59807…, 3.00000, 3.10582…, 3.13952…, 3.14157…, 3.14159…; the dashed π line draws under the column; `pi` framed blue.
  - right: "π. M climbs more slowly than N, but it settles at the same limit, π."
  - twopi: "The circumference has the 2, in 2πr. M stays below π and settles at π itself."
  - none: "M grows, but by less and less, and never passes π. Its limit is π."
  - Teach after: "M approaches π."

**19. `pir2`** · reveal
- Screen: "α = Mr²" morphs (TMT) into "α = πr²"; the circle fills violet.
- Learn: "The areas Mr² approach the circle's area, and M approaches π, so a circle's area is πr²."
- Teach: "α = πr²."

**20. `area-theorem`** · card
- Screen: `CH8.card` title "Circle Area Theorem", text "A circle with radius r has area α = πr²."
- Learn: "That is the Circle Area Theorem: a circle with radius r has area α = πr². Both theorems rest on the one number π."
- Teach: "Circle Area Theorem."

**21. `pi-digits`** · reveal
- Screen: "π = 3.1415926536…" writes large; gray digits stream on after it and fade toward the edge.
- Learn: "π is irrational: its decimals never end and never repeat. Computers had found more than 29 million places. To ten: 3.1415926536."
- Teach: "π is irrational."

**22. `radius-3`** · reveal
- Screen: the radius 3 world; "c = 2πr" morphs (TMT) into "c = 2π(3) = 6π"; the circle traces pink.
- Learn: "A circle with radius 3 has circumference 2π(3) = 6π. Leaving π as a letter, 'in terms of π', keeps the answer exact."
- Teach: "Radius 3: c = 6π."

**23. `radius-3-area`** · reveal
- Screen: "α = πr²" morphs (TMT) into "α = π(3)² = 9π"; the circle fills violet.
- Learn: "Its area is π(3)² = 9π. Square the radius first, then multiply by π."
- Teach: "Radius 3: α = 9π."

**24. `your-turn`** · guess · YOUR TURN
- Screen: the figure clears; a gray box: "Two circles have radii 6 and 8."
- Learn: "Your turn. Two circles have radii 6 and 8. What is the ratio of their areas? Pick one below."
- Teach: "Pick the ratio of the areas."
- Do: `W.options` ids `r34` "3 : 4", `r916` "9 : 16", `r2764` "27 : 64"; `markWrong: true`.
- Check: right `clickSel('[data-opt="r916"]')`; wrong `clickSel('[data-opt="r34"]')`.
- After: the two circles draw (your-turn world), filled violet; `r916` framed blue; ✓ or ✗ beside the pick.
  - right: "Yes, 9 : 16. The areas are 36π and 64π, and 36 : 64 = 9 : 16."
  - r34: "3 : 4 compares the radii, and the circumferences too. Areas grow with r², so they compare as 9 : 16."
  - r2764: "That cubes the radii. Areas grow with r²: 36π and 64π, so 9 : 16."
  - Teach after: "Areas: 9 : 16."

**25. `your-turn-why`** · reveal
- Screen: the stack writes "π6² : π8²", which morphs (TMT) into "36 : 64 = 9 : 16"; beside it in pink "2π6 : 2π8 = 3 : 4".
- Learn: "The circumferences compare like the radii, 3 : 4, and the areas like their squares, 9 : 16, as the Area Ratio Theorem said for similar polygons."
- Teach: "Circumferences 3 : 4, areas 9 : 16."

**26. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the orbit with the saved yellow marker on the number line; "c = 2πr" morphs (TMT) into "c = 2π(93 million) ≈ 584 million"; the earth travels once around, tracing its path pink; the truth 584 shows as a blue dot on the number line beside the yellow pick; ✓ if the pick is within 40; a gray line: "÷ 365 ≈ 1.6 million miles a day".
  - Learn (within 40): "Your guess was close: 2π(93 million) is about 584 million miles a year, some 1.6 million miles a day."
  - Learn (other): "c = 2π(93 million) ≈ 584 million miles a year, about 1.6 million miles a day. Compare it with your guess."
- Teach: "About 584 million miles a year."

**27. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list` with three items: "Circumference and area of a circle: limits for its inscribed regular polygons." / "Circumference Theorem: c = 2πr, so c/d = π." / "Circle Area Theorem: α = πr²."
- Learn: "Keep these: the circle's measures are limits of polygon measures, c = 2πr and α = πr², and π is the same number in both."
- Teach: "Takeaway: c = 2πr and α = πr²."

**28. `teaser`** · scene · TEASER
- Screen: the list fades; a round pizza outline draws and one slice pulls away from it.
- Learn: "Next: a pizza and one slice. How much of the pizza, and how much of its crust, does a slice get?"
- Teach: "Next: sectors and arcs."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `orbit-q` | guess (held) | `NL.line` marker | `tapWorld(x(580))` | `tapWorld(x(186))` |
| `idea` | guess | `W.options` | `clickSel('[data-opt="polys"]')` | `clickSel('[data-opt="string"]')` |
| `perimeters-q` | guess | `W.options` | `clickSel('[data-opt="around"]')` | `clickSel('[data-opt="none"]')` |
| `table` | explore | `CH14.slider` | `clickSel` stops 6, 12, 24, 100, 1000, 10000 | — |
| `pool` | guess | `W.options` | `clickSel('[data-opt="three"]')` | `clickSel('[data-opt="p314"]')` |
| `area-q` | guess | `W.options` | `clickSel('[data-opt="pi"]')` | `clickSel('[data-opt="twopi"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="r916"]')` | `clickSel('[data-opt="r34"]')` |

**Teacher's guide.**
- Big idea and time: a circle's circumference and area are defined as limits for its inscribed regular polygons, and since N and M both approach π, c = 2πr and α = πr²; about 25 minutes.
- Concepts and how they are covered: why a curve needs a definition (`need`, `idea`); circumference as a limit (`polygons`…`circ-def`); N → π and c = 2πr (`table`…`c-theorem`); c/d = π (`c-over-2r`, `c-over-d`, `pool`); area as a limit, M → π and α = πr² (`area-polys`…`area-theorem`); π is irrational (`pi-digits`); answers in terms of π (`radius-3`, `radius-3-area`); ratios of circumferences and areas (`your-turn`, `your-turn-why`); using c = 2πr (`resolve`).
- Examples: the earth's path of radius 93 million miles; inscribed polygons with 3 to 10000 sides; the pool 10 cubits across; the circle with radius 3; circles with radii 6 and 8.
- Where students go wrong: mixing up 2πr and πr²; squaring after multiplying by π (π(3)² read as (3π)²); using the diameter for r; thinking the areas compare like the radii; thinking π equals 22/7 or 3.14 exactly.
- Background: Archimedes (third century BCE) trapped π between the perimeters of 96-sided polygons inside and outside a circle, 3 10/71 < π < 3 1/7; Liu Hui in China used the same idea, and Zu Chongzhi (fifth century) found 355/113, right to six decimal places. 3.14 is closer to π than 3 1/7 (3.1429). Lambert proved π irrational in 1761, and Lindemann proved in 1882 that it is not the root of any polynomial with whole-number coefficients, which settled the ancient problem of squaring the circle. The 29-million-place record was set in 1986; computers have since passed one hundred trillion places. The pool appears in 1 Kings 7:23 and 2 Chronicles 4:2. The earth's orbit is really a slightly flattened ellipse. Follow-ups: the ancient Egyptian rule (64/81)d² gives 256 for a circle with diameter 18, where πr² ≈ 254; in terms of the diameter, α = πd²/4; Obtuse Ollie's waist of 47 inches means a radius of about 47/(2π) ≈ 7.5 inches.

---

### 3.6 `14-6-sectors-and-arcs` — "Sectors and Arcs"

**From the source (our words).**
- Opening scene (brief:5–14): a slice is cut from a large pizza; its central angle is 60°. Since 60° is one-sixth of 360°, the slice is one-sixth of the pizza: with radius 12 inches, the pizza has area π(12)² = 144π in² and the slice ⅙(144π) = 24π in².
- Definition (brief:16–19): a sector of a circle is the region bounded by an arc of the circle and the two radii to the arc's endpoints. The theorem (brief:28): a sector whose arc measures m° has area (m/360)πr², stated without proof.
- The rest of the pizza (brief:35–47) is also a sector, with an arc of 300°: (300/360)π(12)² = ⅚(144π) = 120π in².
- The crust (brief:51–75): the slice's arc measures 60°, the same as its central angle, one-sixth of the circle, so its length is one-sixth of the circumference 2π(12) = 24π in: 4π in. The theorem: an arc of m° has length (m/360)2πr, stated without proof; ℓ names an arc's length as m names its measure.
- Problem used: Dilcue tied his bulldog with a 15-foot rope to one corner of a shed 12 feet long and 10 feet wide; about how much area is within biting distance, to the nearest square foot (brief:164–165), the your turn.
- Not used: the practice circles O and E (guide follow-ups); the table of arcs (lost); the segment of a circle and the shaded-region problems (guide follow-ups); the chapter review's shot-put problem (not part of this lesson).

**Arc.** Hook: `pizza` and `slice`; the source answers the slice's share at once, and so do we (`slice-q`, revealed immediately, D8). The hook returns in `resolve` with both of the slice's measures, its area and its crust. Confession: none (D7). Your turn: `your-turn` (tempting 530 ft², three quarters of the big circle only), explained in `your-turn-why` and `your-turn-sum`. Takeaway: `takeaway`. Teaser: `teaser`, to the next chapter: a line above a plane.

**Colors and tint.** The pizza outline, crust ring, shed and points white; radii, r and the rope gold; a sector's region and every area α violet; central angles and arc measures m lavender; arc lengths ℓ, the crust and the circumference c pink; the dog our own small line art in white.
`tint: [['\\alpha', PERI], ['α', PERI, 'text'], ['r', GOLD], ['m', LAV], ['\\ell', PINK], ['ℓ', PINK, 'text'], ['c', PINK], ['sector', PERI, 'text']]`. Units are written `\,\text{in}^2`, so the tint never reaches their letters.

**World.**
- Pizza `[-5, -4.6, 5, 4.6]`: center O (0, 0), radius 3.6 standing for 12 in; the crust ring between radius 3.3 and 3.6; plain, no toppings (D4). The slice: the sector from A (3.118, 1.8) at 30° to B (0, 3.6) at 90°, pulled out by 0.5 along 60° in `slice` and pushed back in `slice-q`'s after. The six copies in `slice-q` are the slice turned by 60°, 120°, …, 300°.
- Live sector (`any-angle`): edge OA fixed at 30°; the handle on B moves around O (`AN.fan.drag`), the angle m from 10° to 350°, snapping to 5°; the sector fills violet, its arc lavender-marked; `CH7.readout` rows "m", "m/360", "area".
- Number line (`crust-q`): 0 to 80 in, ticks every 10; truth 4π ≈ 12.57, tol 2.
- Live arc (`arc-drag`): `[-5, -4.6, 5, 4.6]`: center O (0, 0); an arc from 30° to 30° + m, m from 10° to 350° (handle on its far end, `AN.fan.drag`), radius r from 1.2 to 3.6 world units standing for 4 to 12 in (handle on the near end, `W.dragPoint` along the 30° ray); `CH7.readout` rows "m", "r", "ℓ".
- Bulldog `[-16.5, -16.5, 16.5, 16.5]` (1 ft = 1 unit): the shed occupies x 0…12, y 0…10 (white outline, gray fill 0.2); the rope tied at T (0, 0), length 15, drawn gold toward (−10.6, −10.6) to a small dog at the rope's end; the reachable regions (after the pick): three quarters of a circle of radius 15 about T (angles 90° to 360°), a quarter circle of radius 3 about (12, 0) (angles 0° to 90°), a quarter circle of radius 5 about (0, 10) (angles 0° to 90°).
- Teaser `[-5, -3.6, 5, 3.6]`: a plane drawn as a parallelogram (−4, −2.6), (2.6, −2.6), (4.2, −0.6), (−2.4, −0.6), and a line above it from (−4, 1.6) to (4, 2.2).

**Habits.**
- (a) No proof trick (the source states both theorems without proof; the one-sixth reasoning is the why).
- (b) Tint list above; drafted captions have at most 3 tinted symbols (`arc-drag`: m, ℓ; `m-vs-l`: m, ℓ).
- (c) Steps, each its own beat, 1.2 s: `pizza-area`: "α = πr²" → "α = π(12)² = 144π" (12 flies from the radius label). `slice-area`: "α = ⅙ · 144π" → "α = 24π ≈ 75.4" (144π flies from the line above, `extra: ['pizza']`). `fraction`: "⅙" → "60/360" inside "α = (60/360) · 144π". `rest-q` after: "α = (300/360)π(12)²" → "α = ⅚(144π) = 120π". `circumference`: "c = 2πr" → "c = 2π(12) = 24π". `crust-a`: "ℓ = ⅙ · 24π" → "ℓ = 4π ≈ 12.57". `your-turn-sum`: "(270/360)π15² + (90/360)π3² + (90/360)π5²" → "168.75π + 2.25π + 6.25π = 177.25π ≈ 557".
- (d) Live: `any-angle` (the sector's edge turned by drag; its share and area update); `arc-drag` (the arc's angle and its radius dragged; m and ℓ update, showing that ℓ depends on both and m on the angle alone). The pizza's six copies and the bulldog's regions are fixed drawings.

**Beats.**

**2. `pizza`** · scene · HOOK
- Screen: the pizza draws (outline, then the crust ring); a gold radius labeled "12 in" draws from O.
- Learn: "A large pizza with a radius of 12 inches."
- Teach: "A pizza, radius 12 inches."

**3. `slice`** · reveal
- Screen: two gold radii draw from O to A and B; a lavender arc at O reads "60°"; the slice pulls out from the pizza.
- Learn: "A slice is cut from it, with an angle of 60° at the center. How does the slice compare in size with the whole pizza?"
- Teach: "One slice, 60° at the center."

**4. `slice-q`** · guess
- Screen: the slice pulses.
- Learn: "What part of the pizza is this slice? Pick one below."
- Teach: "Pick the slice's share of the pizza."
- Do: `W.options` ids `sixth` "⅙ of the pizza", `sixtieth` "1/60 of the pizza", `third` "⅓ of the pizza".
- Check: right `clickSel('[data-opt="sixth"]')`; wrong `clickSel('[data-opt="sixtieth"]')`.
- After: the slice slides back in; five copies of it appear one by one around O, each with its lavender "60°", filling the pizza; "6 × 60° = 360°" writes; `sixth` framed blue.
  - right: "⅙. Six slices like it fill the pizza, since 6 × 60° = 360°: the slice takes 60 of the 360 degrees around the center."
  - sixtieth: "60 is the slice's angle, but the pizza has 360°, not 60 parts. Six slices fill it: the slice is ⅙."
  - third: "Three slices would make only 180°, half the pizza. It takes six to fill the 360°, so the slice is ⅙."
  - Teach after: "60° of 360°: one sixth."

**5. `sector`** · card
- Screen: the copies fade; the slice fills violet; `CH8.card` title "Sector", text "A sector is the region bounded by an arc of a circle and the two radii to the arc's ends."
- Learn: "A region like the slice is a sector: bounded by an arc of the circle and the two radii to the arc's ends."
- Teach: "Sector: an arc and two radii."

**6. `pizza-area`** · reveal
- Screen: the whole pizza fills violet; `CH8.eqs` writes "α = πr²", which morphs (TMT) into "α = π(12)² = 144π" with "in²".
- Learn: "The whole pizza has area πr² = π(12)² = 144π square inches."
- Teach: "The pizza: 144π in²."

**7. `slice-area`** · reveal
- Screen: only the slice stays violet; "α = ⅙ · 144π" writes and morphs (TMT) into "α = 24π ≈ 75.4" in².
- Learn: "The slice is ⅙ of it: ⅙ · 144π = 24π, about 75.4 square inches."
- Teach: "The slice: 24π in²."

**8. `fraction`** · reveal
- Screen: the ⅙ morphs (TMT) into "60/360", the 60 flying from the lavender label at O.
- Learn: "The ⅙ came from the angle: 60 of the 360 degrees around the center. So the slice is (60/360) of πr²."
- Teach: "⅙ = 60/360: the angle's share."

**9. `any-angle`** · explore
- Screen: the live sector world; B gets a white handle; `CH7.readout` rows "m" (lavender), "m/360" and "area" (violet, in terms of π, and in²).
- Learn: "Drag the white dot on the slice's edge to change its angle. Watch what share of the pizza the sector takes."
- Teach: "Drag the white dot around the pizza."
- Do: `AN.fan.drag` on B about O, m in [10°, 350°], snap 5°; the sector, its arc mark and the readout follow.
- Done: m has been set at least once below 60° and once above 180° (counter "angles: 0 of 2"). Then `ctx.say`: "Whatever the angle, the sector takes m/360 of the circle, so its area is m/360 of πr²." with teach "A sector takes m/360 of the area."

**10. `sector-theorem`** · card
- Screen: `CH8.card` title "Sector Area Theorem", text "A sector whose arc measures m° has area (m/360)πr²."; the sector snaps back to 60°.
- Learn: "So the Sector Area Theorem: a sector whose arc measures m° has area (m/360)πr². The pizza slice showed why."
- Teach: "Sector Area Theorem."

**11. `rest`** · reveal
- Screen: the slice lifts out; the rest of the pizza fills violet; its arc (the major arc from B around to A) is marked lavender "300°".
- Learn: "What is left of the pizza is a sector too. Its arc is the major arc, so it measures 360° − 60° = 300°."
- Teach: "The rest: a sector with a 300° arc."

**12. `rest-q`** · guess
- Screen: the rest pulses.
- Learn: "What is the area of the rest of the pizza? Pick one below."
- Teach: "Pick the area of the rest."
- Do: `W.options` ids `a120` "120π in²", `a300` "300π in²", `a144` "144π in²".
- Check: right `clickSel('[data-opt="a120"]')`; wrong `clickSel('[data-opt="a300"]')`.
- After: "α = (300/360)π(12)²" writes and morphs (TMT) into "α = ⅚(144π) = 120π"; a gray line "144π − 24π = 120π" under it; `a120` framed blue.
  - right: "120π. The rest takes 300 of the 360 degrees, ⅚ of 144π. And it checks: the pizza minus the slice, 144π − 24π."
  - a300: "300 is the arc's measure, not its area. The rest is 300/360 = ⅚ of the pizza: ⅚(144π) = 120π."
  - a144: "144π is the whole pizza. Take the slice away: 144π − 24π = 120π, which is (300/360) of 144π."
  - Teach after: "The rest: 120π in²."

**13. `crust`** · reveal
- Screen: the rest fades back to white; the slice returns; its crust arc from A to B glows pink.
- Learn: "Now the slice's crust: the arc from A to B. Its measure is 60°, the same as the central angle. How long is it?"
- Teach: "The crust: an arc of 60°."

**14. `crust-q`** · guess
- Screen: the number line from 0 to 80 in draws under the pizza with a yellow marker at 0.
- Learn: "How many inches of crust does the slice get? Drag the yellow marker to your guess."
- Teach: "Drag the yellow marker on the number line."
- Do: `NL.line` marker id `crust`, range 0…80, step 0.5; judged at once.
- Check: right `tapWorld(x(12.5))`; wrong `tapWorld(x(60))`.
- After: the crust arc flashes pink; the truth 12.57 shows as a blue dot on the number line beside the yellow pick; ✓ beside a right pick.
  - right (within 2): "Close: about 12.57 inches. The crust is ⅙ of the way around the pizza; the next steps show the numbers."
  - near 60 (within 5 of 60): "60 is the arc's measure in degrees, not its length in inches. The crust is ⅙ of the way around: about 12.57 in."
  - other: "The crust is about 12.57 inches: ⅙ of the way around the pizza. The next steps show the numbers."
  - Teach after: "The crust: about 12.57 inches."

**15. `circumference`** · reveal
- Screen: the whole crust traces pink; "c = 2πr" writes and morphs (TMT) into "c = 2π(12) = 24π" in.
- Learn: "All the way around, the crust is the circumference: 2π(12) = 24π inches."
- Teach: "Around the pizza: 24π in."

**16. `crust-a`** · reveal
- Screen: only the slice's crust stays pink; "ℓ = ⅙ · 24π" writes and morphs (TMT) into "ℓ = 4π ≈ 12.57" in.
- Learn: "The slice's 60° is ⅙ of the circle, so its crust is ⅙ of 24π: 4π inches, about 12.57."
- Teach: "The slice's crust: 4π in."

**17. `m-vs-l`** · reveal
- Screen: beside the arc AB two labels write: lavender "m⌒AB = 60°" and pink "ℓ⌒AB = 4π in" (written with `\overgroup{AB}`).
- Learn: "An arc now has two numbers: its measure m⌒AB in degrees, and its length ℓ⌒AB in inches. We write ℓ for length as m for measure."
- Teach: "m: degrees. ℓ: length."

**18. `arc-drag`** · explore
- Screen: the live arc world: an arc of 60° with radius 12; a white handle at its far end and one at its near end; readout rows "m" (lavender), "r" (gold) and "ℓ" (pink).
- Learn: "Drag the white dots: one changes the arc's angle, the other its radius. Which numbers change, m or ℓ?"
- Teach: "Drag both white dots."
- Do: `AN.fan.drag` on the far end (m in [10°, 350°], snap 5°); `W.dragPoint` on the near end along the 30° ray (r from 4 to 12 in, snap 0.5); ℓ = (m/360) · 2πr updates.
- Done: both handles moved (counter "handles: 0 of 2"). Then `ctx.say`: "A wider angle makes the arc longer, and so does a bigger radius; m depends on the angle alone. ℓ = (m/360) · 2πr." with teach "ℓ depends on m and r."

**19. `arc-theorem`** · card
- Screen: `CH8.card` title "Arc Length Theorem", text "An arc that measures m° has length ℓ = (m/360) · 2πr."
- Learn: "The Arc Length Theorem: an arc of m° has length (m/360) · 2πr, its share of the circumference."
- Teach: "Arc Length Theorem."

**20. `bulldog`** · scene
- Screen: the bulldog world: the shed draws (labels "12 ft" and "10 ft"); the gold rope draws from corner T to the small dog; "15 ft" labels the rope.
- Learn: "Dilcue tied his bulldog with a 15-foot rope to one corner of a shed 12 feet long and 10 feet wide."
- Teach: "A bulldog tied to a shed's corner."

**21. `your-turn`** · guess · YOUR TURN
- Screen: the dog pulses at the rope's end.
- Learn: "Your turn. About how much ground lies within the dog's reach, to the nearest square foot? Pick one below."
- Teach: "Pick the area within reach."
- Do: `W.options` ids `a530` "About 530 ft²", `a557` "About 557 ft²", `a707` "About 707 ft²"; `markWrong: true`.
- Check: right `clickSel('[data-opt="a557"]')`; wrong `clickSel('[data-opt="a530"]')`.
- After: `a557` framed blue; ✓ or ✗ beside the pick; the regions come next.
  - right: "Yes, about 557 ft². The big sector is only part of it: the rope also bends around two corners of the shed."
  - a530: "530 counts three quarters of the circle of radius 15. But the rope also bends around the shed's corners."
  - a707: "707 is the full circle of radius 15, but the shed blocks a quarter of it, and the rope bends around its corners."
  - Teach after: "About 557 ft²."

**22. `your-turn-why`** · reveal
- Screen: the three-quarter sector of radius 15 fills violet, the dog walking its edge; the rope swings until it lies along the 12-ft side and wraps the far corner, sweeping a quarter circle of radius 3; then along the 10-ft side, sweeping a quarter circle of radius 5; each region fills violet with its angle in lavender ("270°", "90°", "90°").
- Learn: "Three quarters of a circle of radius 15, and where the rope bends round the shed: 3 ft left past the 12-ft side, 5 ft past the 10-ft side."
- Teach: "A 270° sector plus two 90° sectors."

**23. `your-turn-sum`** · reveal
- Screen: the stack writes "(270/360)π15² + (90/360)π3² + (90/360)π5²", which morphs (TMT) into "168.75π + 2.25π + 6.25π = 177.25π ≈ 557".
- Learn: "Add the three sectors: 168.75π + 2.25π + 6.25π = 177.25π, about 557 square feet."
- Teach: "Three sectors: about 557 ft²."

**24. `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the pizza and its slice; the slice fills violet with "24π in² ≈ 75.4 in²" and its crust traces pink with "4π in ≈ 12.6 in"; each gets a gray "= ⅙ of the pizza" note.
- Learn: "So the slice gets ⅙ of everything: 24π square inches of pizza and 4π inches of crust. (24π inches is also the whole crust: different units.)"
- Teach: "The slice: ⅙ of the area, ⅙ of the crust."

**25. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list` with three items: "A sector: the region between an arc and two radii." / "Sector Area Theorem: (m/360)πr²." / "Arc Length Theorem: ℓ = (m/360) · 2πr; m is in degrees, ℓ in units of length."
- Learn: "Keep these: a sector or an arc of m° takes m/360 of the whole circle, of its area or of its circumference."
- Teach: "Takeaway: the share m/360."

**26. `teaser`** · scene · TEASER
- Screen: the list fades; the plane draws as a parallelogram and a line draws above it; a gray line: "Our sketch stands in for a detail of M. C. Escher's print 'Ascending and Descending'".
- Learn: "Next: geometry leaves the page. A line above the ground runs on forever and never meets it. How else can a line and a plane sit in space?"
- Teach: "Next: lines and planes in space."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `slice-q` | guess | `W.options` | `clickSel('[data-opt="sixth"]')` | `clickSel('[data-opt="sixtieth"]')` |
| `any-angle` | explore | `AN.fan.drag` | `drag` B from 90° to 45°, then to 240° (world points on radius 3.6) | — |
| `rest-q` | guess | `W.options` | `clickSel('[data-opt="a120"]')` | `clickSel('[data-opt="a300"]')` |
| `crust-q` | guess | `NL.line` marker | `tapWorld(x(12.5))` | `tapWorld(x(60))` |
| `arc-drag` | explore | `AN.fan.drag`, `W.dragPoint` | `drag` the far end from 90° to 150°; `drag` the near end from (3.118, 1.8) to (1.559, 0.9) | — |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="a557"]')` | `clickSel('[data-opt="a530"]')` |

**Teacher's guide.**
- Big idea and time: a sector or an arc of m° is the fraction m/360 of its circle, so its area is (m/360)πr² and its length (m/360) · 2πr; about 20 minutes.
- Concepts and how they are covered: the slice as a share of 360° (`slice`, `slice-q`, `fraction`); sector (`sector`); its area (`pizza-area`, `slice-area`, `any-angle`, `sector-theorem`); a sector on a major arc (`rest`, `rest-q`); arc length (`crust`…`crust-a`); measure versus length (`m-vs-l`, `arc-drag`); the theorem (`arc-theorem`); combining sectors (`bulldog`…`your-turn-sum`).
- Examples: the pizza with radius 12 and its 60° slice (24π in², 4π in of crust); the rest of the pizza (120π in²); the bulldog's reach (177.25π ≈ 557 ft²).
- Where students go wrong: confusing an arc's measure (degrees) with its length; using m/360 of the circumference for an area or the reverse; forgetting to square r; for the bulldog, stopping at the three-quarter circle, or forgetting that the shed blocks a quarter of it.
- Background: the source states both theorems without proof, as the lesson does; a full proof needs limits as in the previous lesson. The ratio ℓ/r is an angle measure called the radian, used throughout calculus. The bulldog belongs to a family of "grazing goat" problems; the hardest classic version (a goat tied to the fence of a round field, grazing half of it) has no answer in simple closed form. Follow-ups: in a circle with radius 6 and a central angle of 30°, the arc is π long and the sector has area 3π; with radius 4 and 135°, the arc is 3π and the sector 6π; a segment of a circle (the region between a chord and its arc) has the area of its sector minus that of the triangle.

---

## 4. Shared widgets needed

These parts are used by two or more Chapter 14 lessons and do not exist in shared code yet. They live in one new file, `lessons/shared/src/ch14.js`, exposing one global, `window.CH14`.

| Part | Used by |
| --- | --- |
| Pure helpers (`sinDeg`, `cosDeg`, `N`, `M`, `side`, `apothem`, `perimeter`, `area`, `verts`, `resample`, `name`, `fmt`) | all six |
| `CH14.ngon` (a regular polygon with its circle, radii, apothem, central angles and slices, that morphs to another number of sides) | 14-1, 14-2, 14-3, 14-4, 14-5 |
| `CH14.slider` (a HUD slider over a list of values, such as numbers of sides) | 14-1 `more-sides`, `central-n`; 14-2 `doubling`; 14-4 `approach`, `as-small`, `n-seq`; 14-5 `table` |
| `CH14.table` (a HUD table that fills row by row) | 14-2 `doubling`; 14-3 `doubling-q`; 14-4 `n-seq`; 14-5 `table`, `area-q` |
| `CH14.turtle` (the line-art robot turtle that walks, turns and draws) | 14-1 `teaser`; 14-2 `turtle`…`resolve`; 14-3 `pent-q` |

### 4.1 File, global and loading

- `lessons/shared/src/ch14.js`: one IIFE, like `ch5.js` and `ch6.js`. In the browser it sets `window.CH14`; in Node (`typeof module !== 'undefined'`) it exports only the pure helpers of §4.3, for unit tests.
- It depends on `G`, `E`, `W`, `AN` and `CH5` only (all loaded before it by the shared build), never on `CH6` or any later chapter's file.
- Loading: each Chapter 14 lesson lists `"../shared/src/ch14.js"` in its `lesson.config.json`, in both `scripts` and `guide.scripts`, the way Chapter 6 lessons load `ch6.js`. `lessons/shared/build.mjs` is not changed. No Chapter 14 lesson loads `ch6.js`.

### 4.2 Contract (every part)

- World coordinates, y up; angles in degrees, counterclockwise from +x. A point is `[x, y]`.
- Every method that animates returns an `E.Anim` (or `E.AnimGroup`) whose `finish()` sets the exact final state, so instant replay and rebuild land where playing does. Every animated method has an instant twin (`setN` for `toN`, `setR` for `toR`, `setRows` for `addRow`, `place` for `run`).
- World widgets return `region(pad)` → `[x0, y0, x1, y1]` for `ctx.frame`; HUD widgets (`slider`, `table`) return `inset()` → `{ top, right, bottom, left }` in px, as `W.options` does.
- Colors are hex strings. Defaults are white `#FFFFFF`, gray `#888888`, or the chapter roles of §2.3 (gold `#F0AC5F` radii, teal `#5CD0B3` apothem, lavender `#C08CE8` central angles, pink `#EE8FC6` trails and perimeters, periwinkle `#8C93F5` area fills); nothing defaults to guess yellow, truth blue, right green or wrong red. Point names are white.
- HUD text accepts `$…$` KaTeX and goes through the lesson's tint list (`ctx.tint`).
- Widgets are rebuilt fresh by each beat's `run`; what an explore must keep across rebuilds goes through `ctx.store` and is restored with `setDraft` and `setRows`.

### 4.3 Pure helpers (Node and browser; unit-tested)

| Function | Returns | Test values (to 6 places unless exact) |
| --- | --- | --- |
| `CH14.sinDeg(d)`, `CH14.cosDeg(d)` | sine and cosine of `d` degrees | `sinDeg(30)` = 0.5, `cosDeg(60)` = 0.5 (both within 1e-12); `sinDeg(36)` = 0.587785 |
| `CH14.N(n)` | n sin(180°/n) | 3 → 2.598076; 4 → 2.828427; 5 → 2.938926; 6 → 3 (within 1e-12); 10 → 3.090170; 12 → 3.105829; 20 → 3.128689; 24 → 3.132629; 40 → 3.138364; 50 → 3.139526; 60 → 3.140157; 100 → 3.141076; 180 → 3.141433; 200 → 3.141463; 540 → 3.141575; 1000 → 3.141587; 10000 → 3.141593 |
| `CH14.M(n)` | n sin(180°/n) cos(180°/n) | 3 → 1.299038; 4 → 2 (within 1e-12); 5 → 2.377641; 6 → 2.598076; 10 → 2.938926; 12 → 3 (within 1e-12); 20 → 3.090170; 24 → 3.105829; 40 → 3.128689; 100 → 3.139526; 1000 → 3.141572; 10000 → 3.141592; and `M(2k)` = `N(k)` within 1e-12 for k = 2…50 |
| `CH14.side(n, r)` | 2r sin(180°/n) | `side(6, 7)` = 7 (within 1e-12); `side(4, 5√2)` = 10 |
| `CH14.apothem(n, r)` | r cos(180°/n) | `apothem(5, 3.4)` = 2.750658; `apothem(6, 3)` = 2.598076 |
| `CH14.perimeter(n, r)` | 2N(n) r | `perimeter(5, 10)` = 58.778525; `perimeter(6, 7)` = 42; `perimeter(50, 12)` = 75.348623; `perimeter(50, 4)` = 25.116208; `perimeter(200, 4)` = 25.131708 |
| `CH14.area(n, r)` | M(n) r² | `area(5, 10)` = 237.764129; `area(10, 10)` = 293.892626; `area(20, 10)` = 309.016994; `area(40, 10)` = 312.868930; `area(4, 3√2)` = 36; `area(3, 10/√3)` = 43.301270 |
| `CH14.verts(c, r, n, rot = 90)` | the n vertices of the regular polygon with center `c` and radius `r`, vertex 0 at angle `rot`, then counterclockwise | `verts([0, 0], 1, 4, 90)` = `[[0, 1], [-1, 0], [0, -1], [1, 0]]` (within 1e-12); `verts([0, 0], 3.2, 5, 90)[1]` = `[-3.043380, 0.988854]` |
| `CH14.resample(pts, k)` | k points spaced evenly by length along the closed polyline `pts`, starting at `pts[0]` | the square `[[1, 0], [0, 1], [-1, 0], [0, -1]]` with k = 8 gives `[0.5, 0.5]` at index 1 and `[0, 1]` at index 2 |
| `CH14.name(n)` | "equilateral triangle", "square", "regular pentagon", "regular hexagon", "regular heptagon", "regular octagon", "regular nonagon", "regular decagon" for n = 3…10; otherwise `null` | `name(7)` = "regular heptagon"; `name(12)` = `null` |
| `CH14.fmt(x, dp, { cut = false } = {})` | a string with `dp` decimal places and a Unicode minus (U+2212) for negatives. Default rounds. With `cut`, it first rounds `x` to 10 places, then truncates to `dp` places and appends "…" when nonzero digits were dropped | `fmt(58.778525, 2)` = "58.78"; `fmt(-0.199999, 6)` = "−0.199999"; `fmt(N(3), 5, { cut: true })` = "2.59807…"; `fmt(N(6), 5, { cut: true })` = "3.00000"; `fmt(N(1000), 5, { cut: true })` = "3.14158…"; `fmt(M(12), 5, { cut: true })` = "3.00000" |

### 4.4 Widgets (browser)

**`CH14.ngon(scene, opts)`**: a regular polygon with its parts. It can morph to another number of sides or radius.
- `opts`:
  - `c: [0, 0]`, `r: 3.5`, `n: 5`, `rot: 90`
  - `color: '#FFFFFF'`, `width: 2`
  - `fill: null` (a hex color), `fillOpacity: 0.25`
  - `circle: false`, or `{ color: '#888888', dash: null }`
  - `center: false` (a white dot at `c`)
  - `radii: false` | `'all'` | an array of vertex indices; `radiusColor: '#F0AC5F'`
  - `apothem: false` | a side index (side i joins vertex i to vertex i + 1); `apothemColor: '#5CD0B3'`; the right-angle mark is drawn with `AN.arc`
  - `central: false` | `'all'` | an array of side indices; `centralColor: '#C08CE8'`; drawn with `AN.arc`, with an optional `centralLabel: (n) => tex`
  - `slices: false` | `'all'` | an array of side indices. A slice fills the triangle from the center to that side with `fill`.
  - `names: null` | an array of names, one per vertex, in vertex order; `nameGap: 16` (px, outward from the center)
  - `maxDraw: 200`: above this many sides the shape is drawn as a `maxDraw`-gon, while every getter still uses the true n.
  - `z: 0`
- Returns `ng` with:
  - `mobs`, `region(pad = 0.5)`.
  - Getters, which read the current values every time (usable as `CH7.readout` `value` functions): `n()`, `r()`, `c()`, `verts()`, `s()` (side), `h()` (apothem), `rho()`, `alpha()`, `N()`, `M()`, `central()` (360/n, in degrees).
  - `show({ lag = 0.06, runTime = 1.2 })` → Anim: the outline is `Create`d, then the circle, center, radii, apothem, central arcs, slices and names are staggered in. `hide({ runTime = 0.5 })` → Anim.
  - `setN(n)` (instant); `toN(n, { runTime = 0.6 })` → Anim. The outline morphs point by point. Both shapes are resampled to the same number of points (`CH14.resample`, k = 720), starting at vertex 0. The radii, apothem, central arcs, slices and names fade out over the first 30% and come back on the new shape over the last 30%.
  - `setR(r)`; `toR(r, { runTime = 0.8 })` → Anim (scales about `c`).
  - `part(key)` → mob, where key is one of `'outline'`, `'circle'`, `'center'`, `'radius:i'`, `'apothem'`, `'central:i'`, `'slice:i'`, `'name:i'`; `parts(prefix)` → an array of mobs.
  - `set({ color, fill, fillOpacity, width, opacity })`; `flash(key)` → Anim (`Indicate`).
  - `pull(d, { runTime = 1.0 })` → Anim: every slice moves out from `c` by `d` along its own bisector, then back.

**`CH14.slider(scene, opts)`**: a HUD slider over a list of values. Used for explores.
- `opts`:
  - `id` (required) and `values` (an increasing array of numbers; required); `start: values[0]`
  - `name: 'n'` (KaTeX label at the left end); `fmt: (v) => String(v)` (stop labels)
  - `log: false`: when true, stops are spaced by `Math.log(v)` rather than by index
  - `arrows: false`: when true, adds ◀ ▶ buttons that step one stop
  - `width`: px, default `min(560, stage width − 32)`; `place: 'bottom'` (just above the caption band) or `'top'`
  - `color: '#FFFFFF'`; `label` (aria label, default "Slide to choose n")
- DOM:
  - The track has `data-slider="<id>"`, role slider, `aria-valuenow` and `aria-valuetext`.
  - Each stop has a hit target `data-stop="<value>"` (role button, `aria-label` "<name> = <value>"); a tap moves the handle there.
  - The handle is dragged along the track and snaps to the nearest stop on release. The left and right arrow keys step one stop.
  - Arrows, when present, are `data-step="-1"` and `data-step="1"`.
  - On a stage narrower than 700 px with more than 12 stops, only every other stop label is printed, always keeping the first and the last. Every stop stays tappable.
- Returns `sl` with:
  - `mobs`; `value()` (the value at rest); `draft()` (the value under the handle while dragging).
  - `setDraft(v)` (instant, does not fire `on`); `on(fn)` (fires `fn({ value, index })` each time the handle reaches a new stop, by tap, drag, key or arrow); `onRelease(fn)`.
  - `visited()` → a `Set` of values reached; `lock()` (the handle stays, input is ignored and the handle dims to gray); `show({ runTime = 0.5 })` → Anim; `hide()` → Anim; `inset()`.

**`CH14.table(scene, opts)`**: a HUD table that fills one row at a time.
- `opts`:
  - `cols: [{ id, head, fmt: (v) => string, color: '#FFFFFF', align: 'right' }]`, where `head` is KaTeX
  - `title: null`: a gray KaTeX line above the heads, such as "ρ = 2Nr"
  - `place`: `'right'` on a stage at least 700 px wide, `'top'` otherwise; `width`; `size` (font px, default 17 wide, 14 narrow)
  - `maxRows: 8`
  - `narrowCols: null`: the ids of the columns to keep on a narrow stage (default all)
- Returns `tb` with:
  - `mobs`
  - `addRow(values, { runTime = 0.4 })` → Anim: a row fades and slides in; `values` maps column ids to numbers or strings.
  - `setRows(rowsArray)` (instant, for rebuild); `rows()` → the array of rows so far.
  - `highlight(i, { color = '#58C4DD' })` → Anim: frames row i, only where a beat reveals a truth.
  - `note(i, tex, { color })` → Anim: writes a small note between rows i and i + 1 at the right edge, such as the pink "+3.02".
  - `limitLine(colId, tex)` → Anim: a white dashed rule under the column, with its KaTeX label (for "π = 3.1415926536…").
  - `hide()` → Anim; `inset()`.

**`CH14.turtle(scene, opts)`**: our own line-art robot turtle that walks and draws.
- `opts`:
  - `at: [0, 0]`, `heading: 0` (degrees)
  - `size: 1` (the shell is 1.2 by 0.9 at size 1)
  - `color: '#FFFFFF'`; `gray: false` (draws it gray and without a pen, as in 14-3)
  - `pen: '#EE8FC6'`, `penWidth: 3`
  - `unit: 0.45` (world units per centimeter of `forward`)
  - `turnArcs: true` (draws a small lavender arc at each corner for the turn)
- Returns `tu` with:
  - `mobs`; `show()` → Anim (draws on); `hide()` → Anim.
  - `forward(cm, { speed = 6 })` → Anim: moves and extends the pen trail; `speed` is in world units per second.
  - `right(deg, { runTime = 0.4 })` → Anim; `left(deg, …)` → Anim.
  - `run(program, { repeat = 1 })` → AnimGroup, where `program` is an array such as `[['fd', 10], ['rt', 72]]`.
  - `place(at, heading, trailPts = [])` (instant: puts the turtle and its trail in place for a rebuild).
  - `trail()` → the trail's mob; `trailPts()` → its points; `spin({ runTime = 0.8 })` → Anim (one full turn in place, for 14-2 `turns`); `region(pad)`.

### 4.5 Reused as they are (no new code)

- `W.options`: every multiple-choice guess.
- `NL.line`: markers for number guesses, with `reveal(truth, { tol, markWrong })`. It is also used without a marker as a plain number line in 14-4.
- `CH8.card`, `CH8.eqs` (with `morph` for every TransformMatchingTex step) and `CH8.list` (takeaways).
- `CH7.readout`: live values in explores. Its `value` functions are `CH14.ngon` getters.
- `AN.arc`: angle arcs and right-angle marks.
- `AN.fan.drag`: the sector's edge and the arc's end in 14-6.
- `W.dragPoint`: the arc's radius in 14-6.
- `CH5.seg` and `CH5.ticks`: labeled lengths and equal-side ticks.
- `CH7.poly`: the rhombus, rectangle, square, shed and windows.
- `CH6.slider` is not used. It moves a point along a world segment with continuous values, while these explores step through listed values such as numbers of sides.

Kept lesson-local (one lesson each), in each lesson's `src/figures.js`:
- 14-1: the snowflakes and the family grid.
- 14-3: the map net, the icosahedron drawing and the windows.
- 14-4: the row of mirror rectangles and the long decimal.
- 14-5: the sun and the earth's path, the pool and the stream of π's digits.
- 14-6: the pizza and its slice, the bulldog and the shed, and the teaser's plane.

### 4.6 Tests

- `lessons/shared/test/ch14.test.mjs` (Node) checks:
  - every test value in §4.3;
  - `resample` returns exactly k points and keeps `pts[0]` first;
  - `verts` returns n points on the circle (each at distance r from c, within 1e-12);
  - `fmt` never prints "-0";
  - `name` covers n = 3…10.
- Browser checks, built into the same file the way `ch6.test.mjs` does them:
  - after `ngon.toN(12).finish()`, the outline equals the outline after `setN(12)`, and `n()`, `rho()` and `alpha()` read 12, `perimeter(12, r)` and `area(12, r)`;
  - `ngon` with n = 10000 draws 200 sides while `N()` reads N(10000);
  - every slider stop carries `data-stop`; a tap on a stop fires `on` once and adds that value to `visited()`; after `lock()`, taps are ignored;
  - `table.addRow(...).finish()` shows the row, and `setRows` rebuilds the same text;
  - after `turtle.run([['fd', 10], ['rt', 72]], { repeat: 5 }).finish()`, the turtle is back at its start, its heading is unchanged (mod 360), and the trail has 6 points and a length of 5 × 4.5;
  - `slider`, `table`, `CH8.eqs` and `CH8.card` together fit at 360×740 and 1093×530 without overflow.

## 5. Decisions

Each open question, decided with the most faithful default.

- **D1 Theorem names.** The source numbers its seven theorems in this chapter. We name them by what they say: Regular Polygon Circle Theorem, Regular Polygon Perimeter Theorem, Regular Polygon Area Theorem, Circumference Theorem, Circle Area Theorem, Sector Area Theorem and Arc Length Theorem. Their card wordings are in §2.2. Definitions (regular polygon; center, radius, apothem, central angle; sequence, term, limit; circumference; area of a circle; sector) keep their plain names.
- **D2 Notation.**
  - ρ and α, as the course has used since the lessons on polygons and on area. The source's lowercase letters for perimeter and area are not used.
  - h for the apothem, the source's letter.
  - N and M as in the source.
  - m and ℓ for an arc's measure and length, with `\overgroup{AB}`, as the Chapter 12 plan writes arcs.
  - The foot of the apothem is always G. The source names it G in one figure and M in another, and M is kept for the area constant.
  - Trigonometric arguments are written in degrees as fractions, `\sin\tfrac{180^\circ}{n}`.
- **D3 Colors.** The chapter roles of §2.3: gold radius, teal apothem, lavender central angle and arc measure, pink length around, violet area.
  - 14-4 has no apothem, so teal marks the gap between a term and its limit there.
  - The polygon's side s stays white, the polygon's own stroke, so a slice's base and the outline never fight.
  - N, M and π stay white, because they are numbers, not lengths.
- **D4 Artwork and real names.**
  - Photographs, prints and maps are never redrawn. Each gets a stand-in of our own, and a gray caption line names the original:
    - Wilson Bentley's snowflake photographs: three six-armed line drawings.
    - General Turtle's robot: our turtle outline.
    - Buckminster Fuller's world map: a plain net of twenty triangles with no continents.
    - The photograph of a boy between two mirrors: a row of shrinking rectangles, which the source itself uses as its diagram.
    - M. C. Escher's "Ascending and Descending": a line above a plane, in 14-6's teaser.
  - The cartoons printed in 14.1 and before 14.5 are not used.
  - The pizza is a plain outline with a crust ring (no toppings: decoration).
  - People and makers named on screen: Wilson Bentley, General Turtle, Buckminster Fuller, Dilcue (the problem's character), M. C. Escher. "The Bible" is named in 14-5's pool caption. Book titles, the Logo language and historians' names stay in the teacher's guide.
- **D5 14-4's missing page.** One page between "terms" and the informal meaning of "limit" is missing from our copy.
  - We do not invent its text. The nth term 1/2ⁿ⁻¹ is computed from the stated heights.
  - The words "sequence" and "term" come from the surviving text.
  - The lim notation comes from the problems' own worked example (lim 1/n = 0).
- **D6 14-5's missing opening page.** The hook is the earth's yearly path, the lesson's own problem.
  - The four inscribed polygons are rebuilt from the table that refers to them (3, 6, 12, 24 sides).
  - The definition of circumference is the sentence the surviving text gives right before the Circumference Theorem.
  - We add no other scene.
- **D7 No confessions.** No Chapter 14 lesson draws, says or skips anything it later takes back.
  - The proofs in 14-1 to 14-3 are complete for the polygon drawn, and the lesson says why they hold for every n, as the source does.
  - 14-5 says plainly, as the source does, that N → π and M → π "can be proved".
  - 14-6 states its theorems without proof, as the source does, and gives the pizza's one-sixth reasoning as the why.
  - A confession beat would be invented, so none is added.
- **D8 Held guesses and immediate reveals.**
  - Held, judged in a later beat: 14-1 `circle-q`, 14-2 `radius-q`, 14-3 `pent-q`, 14-4 `hook-q`, 14-5 `orbit-q`.
  - Revealed at once, because the source answers them at once: 14-3 `map-q` (the old formula settles it) and 14-6 `slice-q` (one sixth).
  - Each of these hooks still returns in its lesson's `resolve`.
- **D9 14-2's resolve placement.** The turtle's walk (58.78 cm) is answered right after the theorem and its hexagon check, before the doubling table. Two reasons:
  - The doubling table starts from the same pentagon and would otherwise show the answer to the held guess.
  - This exception to "resolve after the your turn" is the only one in the chapter.
- **D10 14-2's your turn shows no drawing before the pick.** The three polygons drawn to scale would give the answer away, so they appear only after the pick.
- **D11 Trigonometric values.**
  - Shown to four places, or to three in 14-3's worked example, following the source's own 0.588 and 0.809.
  - Each caption says they come "from a calculator or a table", as the source allows. No table of sines is drawn.
- **D12 14-3's map.** The map's area is found at once with the equilateral-triangle formula, as in the source. The lesson's real question then becomes the general formula.
  - The held guess is the turtle's pentagon.
  - `resolve` returns to the map and shows that α = Mr² gives the same 866 cm², closing the loop.
- **D13 14-1's proof.**
  - It follows the source step for step, for the pentagon ABCDE: the circle through A, B, C; isosceles △OBC; subtraction; S.A.S.; OD = OA. E is done "the same way" with △ODE and △OCB.
  - The angle numbers ∠1…∠4 are the source's.
  - The guess in `sas` offers S.S.S. as the tempting wrong choice because it assumes the length being proved.
- **D14 14-1's counterexamples are fixed figures.** The rhombus (60° and 120°, sides 3) and the 4-by-2 rectangle are drawn still, with measures. No hinged frame is built (see the list at the end).
- **D15 14-1's apothem question.** The source asks why OG bisects RE. We ask where OG meets its side and answer with the Perpendicular Chord Theorem, which 14-2 then uses as "the apothem bisects its side".
- **D16 14-4's mirror drawing.** The rectangles stand in a row on one base line, touching, and close in on one point. Labels fit under the first five, and the zoom shows the row going on. The sizes are ours (measurements).
- **D17 Very large n.** `CH14.ngon` draws at most 200 sides. At 1000 or 10000 sides the drawing is a 200-gon (indistinguishable from a circle at any stage size), while N, M and every readout use the true n.
- **D18 Number-line guesses.** The ranges and tolerances are ours, chosen so that the tempting wrong answer falls outside the tolerance:

  | Guess | Range | Truth | Tolerance | Tempting wrong |
  | --- | --- | --- | --- | --- |
  | 14-2 `radius-q` | 0–100 | 58.78 | 5 | 50, the sides of the first pentagon |
  | 14-3 `map-q` | 0–2000 | 866 | 60 | 200 |
  | 14-3 `pent-q` | 0–400 | 237.8 | 20 | — |
  | 14-5 `orbit-q` | 0–1000 | 584 | 40 | 186, the diameter |
  | 14-6 `crust-q` | 0–80 | 12.57 | 2 | 60, the degree measure |
- **D19 14-6's six slices.** To show why the slice is one sixth, five copies of it appear one by one around the center. This is a drawing of the source's sentence "60° is one-sixth of 360°", not a new device. Both theorems are stated without proof, as in the source; the explores show the share m/360 live.
- **D20 No straightening of curves.** No trail, crust or orbit is unrolled onto a number line, and no circle is rolled. A held number guess is judged with the number line's own blue truth dot. The course is removing its one rolled circle, and the source does neither.
- **D21 Equation steps that replace two groups.** Two steps replace two letters by whole expressions, both flying from earlier lines: 14-3 `substitute` (ρ and h) and 14-6 `your-turn-sum` (three products to their values). They count as within the "about 3 symbols" budget because each group moves as one piece. Every other step changes at most 3 symbols.
- **D22 Loading.** `ch14.js` is listed per lesson in `lesson.config.json`, as `ch6.js` is. `build.mjs` and the other chapters' pages are untouched, and Chapter 14 needs neither `ch6.js` nor any chapter file that lives only in other worktrees.
- **D23 Beat counts.**
  - 14-1: 34 designed beats; 14-2: 29; 14-3: 30; 14-4: 26; 14-5: 27; 14-6: 25.
  - 14-6 is the shortest because its source lesson is the shortest, and no practice is added to pad it.
  - No lesson reaches 45 beats.
  - Each trick adds at most 3 beats (need, idea, and at most one setup).
- **D24 Problems not used.** Problems not used become follow-ups in the teacher's guides only, with their answers worked out there. They never become beats (one your turn per lesson).

## NOT IN THE BOOK (needs the owner's OK)

None of these is in the plan. Each is a teaching device the source lacks, listed here in case the owner wants one added later:

1. **14-1: a hinged rhombus.** A rhombus whose angles the learner could drag, showing that equal sides allow any angles. The plan draws one fixed rhombus instead.
2. **14-3: unrolling the slices.** Laying the n slices in a row, or rearranging them into one long triangle of base ρ and height h, to show α = ½ρh. The plan adds the slices' areas algebraically, as the source does.
3. **14-3: folding the map.** A 3D animation folding the net of twenty triangles into the icosahedron. The plan shows a still drawing of the solid beside the net. Folding is also costly to build.
4. **14-5: rolling a circle.** Rolling a circle along a line to show its circumference as a straight length, or unrolling the earth's path onto the number line. The source defines the circumference by polygons, and the course is removing its one rolled circle.
5. **14-5: rearranging sectors.** Cutting a circle into many sectors and fitting them into a near-parallelogram of base πr and height r to show α = πr².
6. **14-5: the rectangle method from the chapter review.** A Japanese mathematician's method of slicing the circle into thin rectangles appears only in the chapter review, not in the lesson, so it is not used.
7. **14-6: straightening the crust.** Laying the slice's crust arc flat on the number line to show its length.
