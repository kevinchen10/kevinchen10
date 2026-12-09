# Chapter 9 lessons: plan (area)

Date: 2026-12-06. Status: plan for the build lanes. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner.

## 1. Scope

One lesson per lesson of the source's Chapter 9, in its order. The chapter defines polygonal regions and agrees what area must do (the Area Postulate), takes the rectangle's area as a postulate, derives the areas of right triangles, all triangles, rhombuses, parallelograms and trapezoids from it, proves the Pythagorean Theorem by moving areas around, and ends with Heron's formula from the three sides. The chapter's summary and review is skipped (a few of its problems appear in the guides).

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `09-1-polygonal-regions-and-area` | Polygonal Regions and Area | 1 + 32 |
| `09-2-squares-and-rectangles` | Squares and Rectangles | 1 + 28 |
| `09-3-triangles` | Triangles | 1 + 37 |
| `09-4-parallelograms-and-trapezoids` | Parallelograms and Trapezoids | 1 + 29 |
| `09-5-the-pythagorean-theorem` | The Pythagorean Theorem | 1 + 27 |
| `09-6-herons-theorem` | Heron's Theorem | 1 + 32 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Numbers we chose (coordinates, the size of a figure the text gives only in letters) are listed with each lesson's *World* and in the Decisions.

**Gaps in the source copy, and what we did (details in section 5).**
- 9.1: the proposed 38-state map is lost. The lesson draws only coarse outlines of the real country and the facts the text states (Hawaii intact, Alaska split in two, the rest redrawn; 38 − 1 − 2 = 35 new states), never the proposal's boundaries (D5).
- 9.2: the opening paragraph is lost; only the figure's court names (volleyball, tennis, basketball) and the remark that the tennis court suggests multiplying survive. The tennis court's size is not in the text, so the lesson measures the basketball court, 28 by 15 yards, from the lesson's own problems (D8).
- 9.3: the sail's numbers are lost; the hook asks what to measure, not how much (D11). The △LOU figure is rebuilt from its surviving numbers (D10).
- 9.4: the problem figures are lost; the lesson's figures carry letters, as the text's do (D15).
- 9.5: the proof's two figures are lost ("two figures, each a square" survives); they are rebuilt as the two squares of side a + b that this description and the leg labels point to (D16).
No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (already in `lessons/shared/quotes.json` under the six folder names), the chapter review.

## 2. Rules every Chapter 9 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own everyday **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only where the lesson takes back something it drew, said or skipped (9.1, 9.2, 9.3, 9.5, 9.6; none in 9.4, D23); one **YOUR TURN** whose tempting wrong answer gets its own explanation; **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last) that states on screen what to keep; the **TEASER** (9.6's points to the next chapter). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat; the builder writes *Ask*/*Answer* from them, as Chapters 4, 6 and 7 do (Ask = the beat's question, or for narration the question its caption answers; Answer = what the beat shows, with its reason; for guesses, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs, the right one first. A teach line after a reveal is *Teach after*.
- **Held guesses** (answered early, judged in the resolve beat; the Chapter 3 pattern: the pick lives in `S`/`ctx.store`, `ctx.ask` returns it on a rebuild, the resolve beat rebuilds the options, calls `setDraft(saved)`, `lock()`, then `reveal()`): 9.2 `court-guess`, 9.3 `sail-guess`, 9.4 `size-guess`, 9.5 `compare-guess`, 9.6 `size-guess` (D24). At the held beat itself the yellow pick stays in its box and nothing is revealed.
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in the readout ("tries: 1 of 2"), and on a rebuild restore the explored state from `ctx.store` (`handle.set(saved)`, then `lock()`).
- Files per lesson, as in Chapter 5: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. `lesson.config.json` does not list `ch9.js`: `build.mjs` loads it for every lesson and guide (section 4).

### 2.2 Notation and names

- **Area is α** (alpha), written before the region's name: α△ABC (the area of the region bounded by △ABC), αABCD, α▱ABCD. This is the source's own letter, introduced in 9.1 next to ρ for perimeter (the polygons lesson's letter). KaTeX `\alpha\triangle ABC`, `\alpha ABCD`, `\alpha\,\text{▱}ABCD`.
- Triangle △ABC, angle ∠A and its measure ∡A, segment $\overline{AB}$ and its length AB, parallel ∥, perpendicular ⊥, congruent ≅, ▱ABCD (parallelogram ABCD), as in Chapters 2–7.
- Products are written with a raised dot in every formula (`\cdot`): ½ · AD · BE, 28 · 15. Two letters multiplied are written with a thin space, `b\,h`, so each letter is its own token for `tint`. Dimensions in words say "by": "an 8-by-5 rectangle".
- Units in words in captions ("square yards", "square feet", "square units"); figure labels use "yd", "ft", "cm", "mi" for lengths and "sq yd", "sq ft", "sq mi" for areas, introduced in 9.2 `square-yard` ("sq yd" = square yard). 9.1 shows no numbers for areas (D32).
- Square roots: √ as in the equality lesson ("the root that isn't negative"). Decimal approximations say "about" and keep one decimal place. The product rule √(xy) = √x · √y is shown in 9.6 `root-rule` before it is used (D20).
- **Names.** The source numbers its postulates and theorems; numbers never appear. Each statement gets one name, given where it first appears (the name in the caption, the full statement on screen in a `CH9.card`), and used unchanged afterward.

| Name (on screen and in captions) | Statement | Lesson |
| --- | --- | --- |
| The Area Postulate | Every polygonal region has an area, a positive number, such that (a) triangular regions bounded by congruent triangles have equal areas, and (b) a region made of non-overlapping regions has an area equal to the sum of their areas. | 9.1 (the source's name) |
| Rectangle Area Postulate | The area of a rectangle is the product of the lengths of its base and its altitude. | 9.2 |
| Square Corollary | The area of a square is the square of the length of its side. | 9.2 |
| Right Triangle Area Theorem | The area of a right triangle is half the product of the lengths of its legs. | 9.3 |
| Triangle Area Theorem | The area of a triangle is half the product of the lengths of any base and its corresponding altitude. | 9.3 |
| Equal Areas Corollary | Triangles with equal bases and equal altitudes have equal areas. | 9.3 |
| Rhombus Area Theorem | The area of a rhombus is half the product of the lengths of its diagonals. | 9.3 |
| Parallelogram Area Theorem | The area of a parallelogram is the product of the lengths of any base and its corresponding altitude. | 9.4 |
| Trapezoid Area Theorem | The area of a trapezoid is half the product of the length of its altitude and the sum of the lengths of its bases. | 9.4 |
| The Pythagorean Theorem | In a right triangle, the square of the hypotenuse is equal to the sum of the squares of the legs. | 9.5 (the source's name) |
| Converse of the Pythagorean Theorem | If the square of one side of a triangle is equal to the sum of the squares of the other two sides, then the triangle is a right triangle. | 9.5 |
| Heron's Theorem | The area of a triangle with sides of lengths a, b and c and semiperimeter s is √(s(s − a)(s − b)(s − c)). | 9.6 (the source's name) |
| Equilateral Triangle Area Corollary | The area of an equilateral triangle with sides of length a is (a²/4)√3. | 9.6 |

- Earlier results keep the names the earlier chapters give them and are recalled by their idea, never by a lesson number: the Betweenness of Points Theorem, the distributive property and the square roots property (the equality lesson), the transitive property, perimeter ρ and diagonals (the polygons lesson), legs and hypotenuse (the lesson on triangles), the **S.A.S. Postulate**, the **A.S.A. Postulate**, the **S.S.S. Congruence Theorem** ("S.A.S.", "A.S.A.", "S.S.S." in captions), the Triangle Inequality Theorem, the Equal Perpendiculars Theorem, the Triangle Angle Sum Theorem, the Right Triangle Corollary (the acute angles of a right triangle are complementary), the Equilateral Triangle Corollary (60°), the Parallelogram Sides, Angles and Diagonals Properties, the Rhombus Diagonals Theorem, the Rectangle Corollary, reflections, translations, rotations and isometries (the transformations lessons), converse (the conditional statements lesson).

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF`; muted `#888888` (grid lines, cut lines, construction, extensions, "?" marks, idle option frames); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗.

Chapter convention (by role; each lesson's table says what holds each color):

| Color | Role in the chapter |
| --- | --- |
| gold `#F0AC5F` | a **base** b (rectangle, triangle, parallelogram, the trapezoid's longer base); a square's side s; leg a in 9.5 and side a in 9.6 |
| pink `#EE8FC6` | an **altitude** h and every segment shown equal to it |
| teal `#5CD0B3` | the **area being found**: the region's fill (0.25–0.35) and α; one triangle T in 9.5; the semiperimeter s in 9.6 |
| lavender `#C08CE8` | a second region (the other half, the other triangle), the trapezoid's other base a, leg b in 9.5, side b in 9.6 |
| violet `#8C93F5` (captions say "violet") | perimeter ρ (9.2, 9.4); hypotenuse c (9.5); side c (9.6) |

A quantity keeps its color for the whole lesson; a color may carry another quantity only in a scene where its main role is absent (the 05-1 rule), and the lesson tables list every such case. Two segments shown equal share a color (DF = BE both pink). Region fills are 0.25 unless a beat says otherwise; a pulse ("flash") doubles the fill opacity and returns.

### 2.4 Judging (as the pilot and Chapters 1–8)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Readouts (`CH9.readout`) show in both modes; they are measurements, never verdicts (no green, no red; a blue frame may mark "this one").

### 2.5 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; `CH9.card` names at most 48 characters, statements at most 240.
- Directions name the object and the action and describe a control by its look ("Drag the white dot at B", "Tap 13, 26 or 40 in the boxes below").
- Captions are written here in Unicode for reading; the builder writes formulas in KaTeX (`$\alpha\triangle ABC$`, `$\tfrac12\,b\,h$`).

### 2.6 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `CH9.eqs`, `CH9.readout`, `CH9.card`) return insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`), as 03-4 does.
- `CH9.eqs` sits beside the figure on a wide stage and above it on a narrow one (≤ 4 lines on a phone; older lines fade).
- Two figures side by side (two fish, two big squares, three courts or constructions) stack top-to-bottom on a stage narrower than 700 px; each lesson's *World* gives both boxes.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Takeaway lists are measured with `W.measure` and stacked, as 03-4 `takeaway`.

### 2.7 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing; regions fill after their outline is drawn. The map, the court, the yacht, the fish, Mars and the Earth, the boxing ring and the Bermuda map are redrawn from what the text says, never traced.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments. The source's named characters (students named after kinds of angle) are not used.
- No proofs beyond what the source lesson does (D19, D17).
- US spelling everywhere a person reads (color, gray, center, meter, labeled).

### 2.8 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, and what it leaves out.
- **Arc**: hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors** and **World** (coordinates the builder cannot derive; world units, y up).
- **Beats**: number, id, kind (scene, reveal, guess, explore) and marker. *Screen*, *Learn*, *Teach*; guess beats add *Do* (widget and ids), *Check* (right and wrong walkthrough actions) and *After*; explore beats add *Do* and *Done*.
- **Habits**: (a) every construction or proof trick as need → idea → do beats; (b) the tint list; (c) every equation rewrite shown with `TransformMatchingTex` (TMT), what moves and where substituted symbols fly from (`extra`); (d) every live or morphing figure, what the learner moves and which measures update.
- **Interactions** table for `check.config.mjs`, then the **Teacher's guide** (big idea and time, concepts and how covered, examples, where students go wrong, background for the teacher).
- Checker selectors: `W.options` `[data-opt="<id>"]`; handles `h.drag(from, to)` in world coordinates from the handle's position (also reachable as `[data-handle="<id>"]`).

---

## 3. The lessons

### 3.1 `09-1-polygonal-regions-and-area`: Polygonal Regions and Area

**From the source.** The opening scene: a proposal to redraw the United States as 38 states, keeping Hawaii, splitting Alaska in two and cutting the rest into new states, with the aim of evening out both population and size. The text defines a triangular region and a polygonal region (one made of a finite number of triangular regions that don't overlap), shows shapes cut into triangles, and states the Area Postulate (each polygonal region has a positive area; congruent triangles give equal areas; non-overlapping pieces add). Its worked figures are a quadrilateral with two pairs of equal adjacent sides (ABCD, AB = AD and CB = CD) cut by diagonal AC, and rhombus SHEI with diagonals meeting at K. Left out: the proposal's actual borders (lost, D5) and any numbers for areas (D32).

**Arc.**
- Hook: the 38-state proposal and its question, "what number measures a state's size?" (beats 2–4). Resolved in `resolve` (31): trace a state with straight sides, cut it into triangles, add their areas.
- Confession (`confess`, 30): the map cheated; real borders curve, so a real state is not a polygonal region.
- Your turn (`your-turn`, 28): △SHE and △SHI from the rhombus. Tempting wrong answer: "equal areas, so congruent." Explained in `your-turn-why` (29): part (a) of the postulate only runs one way.
- Takeaway (32); teaser (33): courts, the next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| a region whose area is being found: the triangular region, △ABC and α△ABC, the quarter △SHK | teal |
| a second piece: △ADC and α△ADC | lavender |
| △SHE in the your turn (no base in this lesson) | gold |
| △SHI in the your turn (no altitude in this lesson) | pink |
| map, outlines, letters; αABCD and αSHEI | white |
| cut lines, diagonals, the dashed Alaska split, idle bars' frames | gray |

**World.**
- Map (1 unit ≈ 120 miles, a coarse outline of our own, about 40 vertices for the contiguous states, 14 for Alaska, 5 small polygons for the main Hawaiian islands): contiguous states inside x ∈ [−4.8, 9.6], y ∈ [−3.6, 3.4]; Alaska inset x ∈ [−11.8, −5.8], y ∈ [−3.6, 0.4]; Hawaii inset x ∈ [−5, −3], y ∈ [−4, −3]. Frame box (−12.2, −4.4)–(10, 3.8). The Alaska split is a schematic dashed line from (−9.6, 0.3) to (−8.4, −3.4); it is not the proposal's border (D5).
- Utah for `resolve` (a real outline, coarse): (−1.95, −2.5), (1.95, −2.5), (1.95, 1.5), (0.39, 1.5), (0.39, 2.5), (−1.95, 2.5), scaled ×1.2 about the origin. The fan from (−1.95, −2.5) gives 4 triangles.
- Triangle for `triangle`/`region`: (−2.5, −1.6), (2.8, −1.2), (0.4, 2.2).
- Shapes for `regions` (three boxes side by side, stacked on narrow): the ABCD shape below at scale 0.6; a regular hexagon, radius 2, vertices at 0°, 60°, …, cut from the center into six equilateral triangles (D6); a six-pointed star, the hexagon of side 1.4 with an equilateral triangle on each side (tip radius 1.4√3), cut into 12 equilateral triangles.
- ABCD: A (−3.5, 0), C (3, 0), B (−0.5, −2.2), D (−0.5, 2.2). Handle B in `kite-drag`: box x ∈ [−2.5, 1.5], y ∈ [−2.8, −0.8]; D is always B reflected across line AC. Frame box (−4.2, −3.2)–(3.8, 3.2).
- Rhombus SHEI: S (−3, 0), H (0, 1.8), E (3, 0), I (0, −1.8), K (0, 0). SE = 6, HI = 3.6; each quarter has area 2.7; △SHE and △SHI each 5.4. Frame box (−3.8, −2.6)–(3.8, 2.6); in `your-turn` the two copies slide to boxes centered (−4.5, −4) and (4.5, −4) (stacked on narrow).

**Habits.**
- (a) Need → idea → do. The fewest triangles: `fewest-guess` (need and idea) → `fewest-why` (do: three diagonals from one corner). The ABCD halves: `kite` (need: how does each half compare with the whole?) → `kite-guess` (idea: diagonal AC gives two congruent triangles) → `kite-equal` (do). The rhombus quarter: `rhombus` (need) → `rhombus-guess` (idea: the diagonals make four pieces) → `rhombus-why` (do: S.A.S.).
- (b) Tint list: `['α△ABC', teal]`, `['α△ADC', lavender]`, `['△SHK', teal, 'rhombus-guess'…'rhombus-why']`, `['△SHE', gold, 'your-turn'…'your-turn-why']`, `['△SHI', pink, 'your-turn'…'your-turn-why']`. Never more than 3 per caption; αABCD, αSHEI and all vertex letters stay white.
- (c) TMT steps (all in `CH9.eqs`, 1.2 s):
  - `kite-sub`: line 2 `αABCD = α△ABC + α△ADC` → `αABCD = α△ABC + α△ABC`. The new α△ABC flies from line 1 (`α△ABC = α△ADC`, `extra`), α△ADC fades out; key `α△ABC`.
  - `kite-double`: `α△ABC + α△ABC` → `2 · α△ABC`; the two copies merge into one, `2 ·` fades in.
  - `rhombus-why`: `αSHEI = 4 · α△SHK` → `α△SHK = ¼ · αSHEI`; the two areas swap sides, 4 becomes ¼.
- (d) Live and morphing figures:
  - `kite-drag` (live, the claim "the halves stay equal and add up"): the learner drags B inside its box below AC; D mirrors it, so AB = AD and CB = CD always hold. `CH9.readout` bars (no numbers) for α△ABC, α△ADC and αABCD (stacked from the two) update every frame.
  - `same-shape` (morph): a lavender copy of a teal triangle slides, turns and flips (`region.isometry`) onto a congruent outline.
  - `adds-up` (morph): the two halves of ABCD pull apart and close again; their bars stack into αABCD's.
  - `your-turn-why` (morph): the copy of △SHI tries an isometry onto △SHE and visibly fails to fit.
  - `resolve` (morph): the Utah outline lifts off the map and fans into 4 triangles.

**Beats.**

**2 · `map`** · scene · HOOK
- Screen: the contiguous outline draws on (`Create`, 2 s), then Alaska and Hawaii fade in at their insets. All white.
- Learn: "A proposal once offered to redraw the United States as 38 states, with new borders meant to make the states more even."
- Teach: "Watch the map draw on."

**3 · `map-plan`** · scene
- Screen: Hawaii pulses white; the dashed gray line splits Alaska and "2" appears on it; "35" appears over the contiguous states; `CH9.eqs` writes `1 + 2 + 35 = 38`.
- Learn: "Hawaii would stay as it is, Alaska would become two states, and everything else would be cut into 35 new ones."
- Teach: "Watch the count add up to 38."

**4 · `map-size`** · scene
- Screen: two blobs of different shapes, drawn on the contiguous outline, with a gray "?" between them.
- Learn: "The goal was states balanced in population and in size. Population counts people. But what number measures a state's size?"
- Teach: "Keep the question; it's answered at the end."

**5 · `triangle`** · scene
- Screen: the map fades; a white triangle draws on.
- Learn: "Start with the simplest border there is: a triangle. A triangle is just its three sides, the outline itself."
- Teach: "Watch the triangle draw on."

**6 · `region`** · reveal
- Screen: a teal fill sweeps into the triangle (`CH9.region` show).
- Learn: "A triangular region is a triangle together with every point inside it. Area belongs to regions, not to outlines."
- Teach: "Watch the inside fill teal."

**7 · `regions`** · scene
- Screen: the ABCD shape, the hexagon and the star draw on; gray cut lines split them into 2, 6 and 12 triangles, each filling teal in turn (`LaggedStart`).
- Learn: "Many shapes can be cut into triangular regions: two for this four-sided one, six for the hexagon, twelve for the star."
- Teach: "Watch each shape split into triangles."

**8 · `polygonal`** · reveal
- Screen: the star alone; two neighboring triangles pulse, and their shared edge flashes white.
- Learn: "A polygonal region is one made of a finite number of triangular regions that don't overlap. Neighbors share only edges or corners."
- Teach: "Watch two neighbors share an edge."

**9 · `fewest-guess`** · guess
- Screen: the hexagon outline only.
- Learn: "What is the fewest triangular regions this hexagon can be cut into?"
- Teach: "Tap 3, 4 or 6 in the boxes below."
- Do: `W.options` `three` "3", `four` "4", `six` "6".
- Check: right `four`; wrong `six`.
- After (right `four`): "Four. The next beat shows the cuts."
- After (`six`): "Six works, cutting from the center, but it isn't the fewest. Cutting from one corner needs only 4."
- After (`three`): "Three can't: each corner here is 120°, so six corners need 720°, and 3 triangles hold only 3 · 180° = 540°."

**10 · `fewest-why`** · reveal
- Screen: three gray diagonals from one corner; the 4 triangles fill teal in turn; `6 − 2 = 4` writes.
- Learn: "From one corner, three diagonals cut the hexagon into 6 − 2 = 4 triangles. Fewer can't hold its 720° of corners."
- Teach: "Watch the diagonals from one corner."

**11 · `area-idea`** · scene
- Screen: the hexagon's region with a teal box beside it holding "α = ?".
- Learn: "Area is a positive number that goes with every polygonal region. Before any formula, we agree on two things area must do."
- Teach: "Watch the region get its number."

**12 · `same-shape`** · reveal (morph)
- Screen: a teal triangle and, elsewhere, a congruent white outline turned and flipped; a lavender copy slides, turns and flips onto the outline and fits exactly.
- Learn: "Congruent triangles are images of each other under an isometry. Moved onto the other, a copy covers it exactly, so their areas should match."
- Teach: "Watch the copy slide, turn and flip into place."

**13 · `adds-up`** · reveal (morph)
- Screen: ABCD's two halves (teal, lavender) pull apart and close again; their bars stack into one.
- Learn: "And when a region is made of pieces, its area should be the sum of the pieces' areas."
- Teach: "Watch the two pieces join and their bars stack."

**14 · `overlap`** · scene
- Screen: two overlapping triangles; the overlap flashes gray-hatched twice.
- Learn: "The pieces mustn't overlap, or the shared part would be counted twice. They may share only edges and corners."
- Teach: "Watch the shared part flash."

**15 · `postulate`** · reveal
- Screen: `CH9.card` "The Area Postulate" with parts (a) and (b).
- Learn: "These two agreements make the Area Postulate. We don't prove it; the rest of this chapter is built on it."
- Teach: "Read parts (a) and (b) on the card."

**16 · `alpha`** · scene
- Screen: a teal △ABC with `α△ABC` under it; a white quadrilateral with `αABCD` under it.
- Learn: "We write α for area, as we wrote ρ for perimeter: α△ABC is the area of the region bounded by △ABC."
- Teach: "Read α as \"the area of\"."

**17 · `kite`** · scene
- Screen: ABCD; AB and AD get single tick marks, CB and CD double ones; diagonal AC draws gray.
- Learn: "In ABCD, AB = AD and CB = CD. Diagonal AC cuts it into two triangles. How does each compare with the whole?"
- Teach: "Watch the equal sides get their marks."

**18 · `kite-guess`** · guess
- Screen: △ABC teal, △ADC lavender.
- Learn: "Why are △ABC and △ADC congruent?"
- Teach: "Tap S.S.S., S.A.S. or A.S.A. in the boxes below."
- Do: `W.options` `sss` "S.S.S.", `sas` "S.A.S.", `asa` "A.S.A.".
- Check: right `sss`; wrong `sas`.
- After (right `sss`): "S.S.S.: AB = AD, CB = CD, and AC is a side of both. Three pairs of equal sides."
- After (`sas`): "S.A.S. needs an angle we know is equal, and none is given. The three sides are: AB = AD, CB = CD, AC = AC."
- After (`asa`): "A.S.A. needs two angles we know are equal; none is given. All three pairs of sides are, so S.S.S. applies."

**19 · `kite-equal`** · reveal
- Screen: `CH9.eqs` line 1 `α△ABC = α△ADC`.
- Learn: "Part (a) of the Area Postulate: congruent triangles have equal areas, so α△ABC = α△ADC."
- Teach: "Watch the first line appear."

**20 · `kite-sum`** · reveal
- Screen: line 2 `αABCD = α△ABC + α△ADC`; the two halves pulse in turn.
- Learn: "They don't overlap and together make ABCD, so part (b) gives αABCD = α△ABC + α△ADC."
- Teach: "Watch the second line appear."

**21 · `kite-sub`** · reveal (TMT)
- Screen: TMT on line 2 (habit c).
- Learn: "α△ADC equals α△ABC, so put α△ABC in its place: αABCD = α△ABC + α△ABC."
- Teach: "Watch α△ABC replace α△ADC."

**22 · `kite-double`** · reveal (TMT)
- Screen: TMT to `αABCD = 2 · α△ABC`.
- Learn: "Two of the same thing is twice it: αABCD = 2 · α△ABC. Each triangle is exactly half of ABCD."
- Teach: "Watch the sum become a double."

**23 · `kite-drag`** · explore
- Screen: B becomes a white handle; three bars (α△ABC teal, α△ADC lavender, αABCD white, stacked from the two).
- Learn: "Drag B. D follows as its mirror image across AC, so the equal sides stay equal. Watch the bars."
- Teach: "Drag the white dot at B; try 2 shapes."
- Do: `CH9.handle` id `B`, bounds as in World, `keyStep` 0.25.
- Done: two releases at least 0.8 apart. Counter "shapes: 1 of 2".

**24 · `rhombus`** · scene
- Screen: rhombus SHEI; diagonals SE and HI draw gray and meet at K; a right-angle mark at K; tick marks SK = KE, HK = KI.
- Learn: "A rhombus's diagonals are perpendicular and bisect each other. In rhombus SHEI they cross at K."
- Teach: "Watch the diagonals cross at K."

**25 · `rhombus-guess`** · guess
- Screen: △SHK fills teal.
- Learn: "What fraction of αSHEI is α△SHK?"
- Teach: "Tap ½, ⅓ or ¼ in the boxes below."
- Do: `W.options` `half` "½", `third` "⅓", `quarter` "¼".
- Check: right `quarter`; wrong `half`.
- After (right `quarter`): "One fourth. The diagonals cut SHEI into four triangles, and the next beat shows they are congruent."
- After (`half`): "△SHK is half of △SHE, and △SHE is half of SHEI. So △SHK is ¼ of it, not ½."
- After (`third`): "The diagonals make four pieces, not three: △SHK, △HEK, △EIK and △ISK. So ¼."

**26 · `rhombus-why`** · reveal (TMT)
- Screen: the four triangles fill teal in turn with their marks; `CH9.eqs` writes `αSHEI = 4 · α△SHK`, then the TMT (habit c).
- Learn: "SK = KE, HK = KI, and all four angles at K are right, so the four triangles are congruent by S.A.S. Each is ¼ of SHEI."
- Teach: "Watch the equation solve for α△SHK."

**27 · `your-turn-setup`** · scene
- Screen: copies of △SHE (gold) and △SHI (pink) slide out of the rhombus to their boxes.
- Learn: "Look at △SHE and △SHI, two halves of the same rhombus, cut along different diagonals."
- Teach: "Watch the two triangles slide out."

**28 · `your-turn`** · guess · YOUR TURN
- Screen: the two copies side by side.
- Learn: "Do △SHE and △SHI have equal areas? Are they congruent?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `eq-cong` "Equal areas, congruent", `eq-not` "Equal areas, not congruent", `diff` "Different areas"; `markWrong: true`.
- Check: right `eq-not`; wrong `eq-cong`.
- After (right `eq-not`): "Equal areas: each holds two of the four congruent quarters. Not congruent: SE is 6 long, HI only 3.6."
- After (`eq-cong`): "Equal areas, yes, but not congruent: the third sides differ, SE = 6 and HI = 3.6. The next beat shows why that's allowed."
- After (`diff`): "Each one holds two of the four congruent quarters, so the areas match: α△SHE = α△SHI = ½ · αSHEI."

**29 · `your-turn-why`** · reveal (morph)
- Screen: SE and HI get their lengths; the copy of △SHI slides, turns and flips toward △SHE and never fits.
- Learn: "Part (a) runs one way: congruent triangles have equal areas. Its converse is false; equal areas don't make triangles congruent."
- Teach: "Watch the copy fail to fit."

**30 · `confess`** · scene · CONFESSION
- Screen: the map returns; a stretch of coast is redrawn as a smooth curve beside our straight-edged version.
- Learn: "I have to confess: my map cheated. Real borders and coastlines curve, so a real state isn't a polygonal region at all."
- Teach: "Compare the curved coast with the straight one."

**31 · `resolve`** · reveal · HOOK RESOLVED
- Screen: Utah's outline lifts off the map and grows; gray diagonals fan from its southwest corner into 4 teal triangles; their bars stack into one white bar.
- Learn: "So a state's size is its area: trace it with straight sides, cut it into triangles, add their areas. Shorter sides fit curves better."
- Teach: "Watch the state split into triangles."

**32 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "A polygonal region is built from triangular regions." / "Area Postulate: (a) congruent triangles, equal areas; (b) pieces add." / "Equal areas don't mean congruent."
- Learn: "Keep these: regions are built from triangles, and area obeys the two parts of the Area Postulate, which run one way only."
- Teach: "Read the three lines on screen."

**33 · `teaser`** · scene · TEASER
- Screen: a court outline draws on in gray, with a grid of squares fading in.
- Learn: "Next: the area of a rectangle from two lengths, and how many squares a basketball court covers."
- Teach: "Next: Squares and Rectangles"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `fewest-guess` | options | `[data-opt="four"]` | `[data-opt="six"]` |
| `kite-guess` | options | `[data-opt="sss"]` | `[data-opt="sas"]` |
| `kite-drag` | explore | `h.drag([-0.5,-2.2],[-1.8,-1.2])`, then `h.drag([-1.8,-1.2],[1,-2.6])` | none |
| `rhombus-guess` | options | `[data-opt="quarter"]` | `[data-opt="half"]` |
| `your-turn` | options | `[data-opt="eq-not"]` | `[data-opt="eq-cong"]` |

**Teacher's guide.**
- Big idea (about 12 minutes): area is a number we agree on by two rules, and every later formula is built on those rules.
- Concepts and how they're covered:
  - Triangular and polygonal regions: `triangle`, `region`, `regions`, `polygonal`, with three shapes cut into triangles.
  - Cutting into the fewest triangles: `fewest-guess`, `fewest-why` (n − 2 for a hexagon, cut from one corner).
  - The Area Postulate, parts (a) and (b), and why the pieces mustn't overlap: `same-shape`, `adds-up`, `overlap`, `postulate`.
  - α notation: `alpha`.
  - Using the postulate in a proof: the ABCD halves (`kite`…`kite-drag`) and the rhombus quarters (`rhombus`…`rhombus-why`).
  - A converse that fails: `your-turn`, `your-turn-why`.
- Examples: the 38-state map; the hexagon (4 triangles); ABCD split by AC; rhombus SHEI and △SHK; △SHE and △SHI (areas 5.4 each, third sides 6 and 3.6); Utah cut into 4 triangles.
- Where students go wrong:
  - Thinking area belongs to the outline, so a triangle "has" an area; the region does.
  - Cutting from the center and calling 6 the fewest.
  - Adding overlapping pieces.
  - Reading part (a) backward: "equal areas, so congruent."
  - Picking S.A.S. for ABCD without any angle known equal.
- Background:
  - Why a postulate: defining area from scratch needs limits; the chapter instead agrees on what area must do, and the rectangle's area (next lesson) is the one other thing taken on trust.
  - Any polygon with n sides can be cut from one corner into n − 2 triangles when it's convex; a non-convex one (like Utah) needs a corner that "sees" every other corner, or more cuts.
  - Problem to try: the six-pointed star is the hexagon's 6 central triangles plus 6 points; with all 12 triangles congruent, the star has twice the hexagon's area.

### 3.2 `09-2-squares-and-rectangles`: Squares and Rectangles

**From the source.** The opening is lost apart from its figure's names: courts for volleyball, tennis and basketball, all rectangles, with the remark that a court suggests multiplying its two dimensions. The text recalls that a square 3 units on a side holds 3 · 3 = 9 unit squares, shows a rectangle whose sides aren't whole numbers, admits that counting can't settle a side like √6, takes the rectangle's area as the Rectangle Area Postulate, and derives the Square Corollary. Its problems supply the basketball court (28 by 15 yards), a rectangle with perimeter 20 and altitude 4, a boxing ring of 400 square feet, a 7.5-by-7.5 square, and square yards against square feet (D8, D9). Left out: the tennis and volleyball courts' sizes (not given; the courts are only named).

**Arc.**
- Hook: the basketball court, "how much floor does it cover?" (beats 2–4; the guess is held). Resolved in `resolve` (25): α = 28 · 15 = 420 square yards. It comes before the your turn, which builds on its answer (D25).
- Confession (`confess`, 14): counting squares proves nothing in general; a √6 square can't be counted.
- Your turn (`your-turn`, 26): the court in square feet. Tempting wrong answer: 1,260 = 420 · 3. Explained in `your-turn-why` (27): a square yard is 3 feet by 3 feet, 9 square feet.
- Takeaway (28); teaser (29): the yacht's sail, next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| base b and its numbers (8, 28, 6, 84); a square's side s (with √6, 5, 20) | gold |
| altitude h and its numbers (5, 15, 4, 45) | pink |
| area α and the filled unit squares | teal |
| perimeter ρ (`table`, `perim-20`, `perimeter-drag`) | violet |
| unit-square grid lines, the court's inner lines, cut lines | gray |

**World** (1 unit = 1 yard on the court, 1 unit = 1 unit elsewhere).
- Court: (−14, −7.5)–(14, 7.5), with a center line and center circle (radius 2) in gray. The square yard: (−14, −7.5)–(−13, −6.5). Frame box (−15, −8.5)–(15, 8.5).
- 3-by-3 square: (−1.5, −1.5)–(1.5, 1.5).
- 8-by-5 rectangle: (−4, −2.5)–(4, 2.5).
- `drag-rect`: fixed corner (−6, −3.5); handle starts at (2, 1.5) (b = 8, h = 5); bounds x ∈ [−5, 6], y ∈ [−2.5, 3.5] (b 1…12, h 1…7); snap 1. Frame box (−6.5, −4)–(6.5, 4).
- 7.5 square: (−3.75, −3.75)–(3.75, 3.75), its grid from the bottom-left corner.
- √6 square: side √6 ≈ 2.449 at scale 1.5: (−1.837, −1.837)–(1.837, 1.837) over a unit grid (scale 1.5) centered on the origin.
- Perimeter rectangle: fixed corner (−5, −3); handle on the line x + y = 2 (that is, b + h = 10), b ∈ [1, 9], snap 0.5; starts at b = 7 (2, 0). Frame box (−5.5, −3.5)–(5, 6.5).
- Boxing ring: a square of side 20 ft at scale 0.2: (−2, −2)–(2, 2), with corner posts as small gray squares.

**Habits.**
- (a) Need → idea → do. The rectangle rule: `small` (need: how many squares?) → `small-guess`, `rows` (idea: rows of equal length) → `formula` (do). The missing base: `perim-20` (need and idea: 2b + 8 = 20) → `perim-area` (do). Square feet: `your-turn` (need) → `your-turn-why` (idea and do: split one square yard).
- (b) Tint list: `['b', gold]`, `['s', gold]`, `['h', pink]`, `['α', teal]`, `['ρ', violet]`; numbers are tinted only inside formulas, scoped to the beats that pair them with b or h (`['8', gold, 'formula']`, `['5', pink, 'formula']`, `['28', gold, 'resolve']`, `['15', pink, 'resolve']`, `['84', gold, 'your-turn-why']`, `['45', pink, 'your-turn-why']`). At most 3 per caption.
- (c) TMT steps (`CH9.eqs`, 1–1.5 s):
  - `formula`: `α = b h` → `α = 8 · 5`; 8 flies from the base's label, 5 from the altitude's (`extra`); b and h fade.
  - `half-sum`: `49 + 14 · ½ + ¼` → `56.25`; then `7.5 · 7.5 = 56.25` writes below.
  - `root6`: `α = √6 · √6` → `α = 6`.
  - `square-guess` (on reveal): `α = b h` → `α = s · s`; b and h become s.
  - `corollary`: `α = s · s` → `α = s²`; the second s shrinks into the exponent.
  - `perim-20`: `2b + 8 = 20` → `2b = 12`; 8 leaves, 20 becomes 12. `b = 6` then writes.
  - `perim-area`: `α = b h` → `α = 6 · 4`; 6 flies from the line `b = 6`, 4 from the altitude's label. `= 24` writes.
  - `resolve`: `α = b h` → `α = 28 · 15`; 28 and 15 fly from the court's side labels. `= 420` writes.
  - `your-turn-why`: `α = 28 · 15` → `α = 84 · 45`; 84 and 45 fly from the relabeled sides.
- (d) Live and morphing figures:
  - `drag-rect` (live, the claim "the count is always b h"): the learner drags the top-right corner, snapped to whole units; the grid fills to match and the readout shows b, h and α.
  - `perimeter-drag` (live, the claim "equal perimeters don't mean equal areas"): the corner moves only along b + h = 10, so ρ stays 20; the ρ bar holds still while the α bar changes.
  - `rows`, `half` (morph): the grid fills row by row with a running count; halves count ½.
  - `your-turn-why` (morph): one square yard splits into a 3-by-3 grid of square feet.

**Beats.**

**2 · `court`** · scene · HOOK
- Screen: the basketball court draws on in white, its inner lines gray; "volleyball" and "tennis" appear as gray words above it, then fade.
- Learn: "Volleyball, tennis and basketball are all played on rectangles. This basketball court is 28 yards long and 15 yards wide."
- Teach: "Watch the court draw on."

**3 · `square-yard`** · scene
- Screen: one square in the court's corner fills teal, labeled "1 sq yd".
- Learn: "Floor is measured in square yards. A square yard is a square 1 yard on each side; we write it sq yd."
- Teach: "Watch one square yard fill in the corner."

**4 · `court-guess`** · guess (held)
- Screen: the court with "α = ?".
- Learn: "How many square yards does the court cover? Guess now; we'll check at the end."
- Teach: "Tap 43, 86 or 420 in the boxes below."
- Do: `W.options` `n43` "43 sq yd", `n86` "86 sq yd", `n420` "420 sq yd". Held: the pick stays yellow, nothing is revealed (D24).
- Check: right `n420`; wrong `n86`.

**5 · `three-squared`** · scene
- Screen: a 3-by-3 square of gray cells fills teal one cell at a time, counting 1 to 9.
- Learn: "Remember: a square 3 units on a side holds 3 · 3 = 9 unit squares. That's why 3 · 3 is called 3 squared."
- Teach: "Watch the nine squares fill and count."

**6 · `small`** · scene
- Screen: an 8-by-5 rectangle, its sides labeled 8 and 5 in white, grid lines gray.
- Learn: "Try a smaller rectangle first: 8 units long and 5 units high."
- Teach: "Watch the 8-by-5 rectangle draw on."

**7 · `small-guess`** · guess
- Learn: "How many unit squares cover the 8-by-5 rectangle?"
- Teach: "Tap 13, 26 or 40 in the boxes below."
- Do: `W.options` `n13` "13", `n26` "26", `n40` "40".
- Check: right `n40`; wrong `n26`.
- After (right `n40`): "40: five rows of 8 squares each."
- After (`n26`): "26 is the distance around, 8 + 5 + 8 + 5: the perimeter. Area counts the squares inside: five rows of 8, so 40."
- After (`n13`): "13 = 8 + 5 adds two sides. Area counts the squares inside: five rows of 8, so 40."

**8 · `rows`** · reveal (morph)
- Screen: the grid fills row by row; the count reads 8, 16, 24, 32, 40.
- Learn: "Row by row: 8, 16, 24, 32, 40. Five rows of 8 squares make 5 · 8 = 40 square units."
- Teach: "Watch the rows fill and count."

**9 · `base-altitude`** · scene
- Screen: the bottom side turns gold with "b", the left side pink with "h", a right-angle mark where they meet.
- Learn: "Call the bottom side the base b and the side meeting it at a right angle the altitude h. Here b = 8 and h = 5."
- Teach: "Watch b and h get their colors."

**10 · `formula`** · reveal (TMT)
- Screen: `CH9.eqs` writes `α = b h`, then the TMT (habit c); `= 40` writes.
- Learn: "So a rectangle's area is its base times its altitude: α = b h. Here α = 8 · 5 = 40 square units."
- Teach: "Watch 8 and 5 fly into the formula."

**11 · `drag-rect`** · explore
- Screen: the corner becomes a white handle; `CH9.readout` rows b, h, α (numbers, no bars).
- Learn: "Drag the corner. However long or tall you make it, the count of squares is always the base times the altitude."
- Teach: "Drag the white dot at the corner; try 3 sizes."
- Do: `CH9.handle` id `corner`, bounds and snap as in World.
- Done: three releases at three different (b, h). Counter "sizes: 1 of 3".

**12 · `half`** · reveal (morph)
- Screen: the 7.5-by-7.5 square; 49 whole squares fill teal, then 14 half squares along two sides, then one quarter square in the corner.
- Learn: "Sides needn't be whole numbers. A 7.5-by-7.5 square holds 49 whole squares, 14 half squares and one quarter square."
- Teach: "Watch whole, half and quarter squares fill."

**13 · `half-sum`** · reveal (TMT)
- Screen: TMT `49 + 14 · ½ + ¼` → `56.25`; `7.5 · 7.5 = 56.25` writes below.
- Learn: "Add them: 49 + 7 + 0.25 = 56.25, and 7.5 · 7.5 = 56.25 too. Base times altitude still counts the squares."
- Teach: "Watch the pieces add up."

**14 · `confess`** · scene · CONFESSION
- Screen: a square with side √6 over a unit grid; its sides fall between the grid lines everywhere.
- Learn: "I have to confess: counting doesn't prove the rule. A √6-by-√6 square can't be filled with whole or half squares: √6 isn't a sum of 1s and ½s."
- Teach: "Watch the grid miss the square's sides."

**15 · `postulate`** · reveal
- Screen: `CH9.card` "Rectangle Area Postulate".
- Learn: "So we take the rule as a postulate, the Rectangle Area Postulate: a rectangle's area is the product of its base and its altitude."
- Teach: "Read the postulate on the card."

**16 · `root6`** · reveal (TMT)
- Screen: the √6 square fills teal; TMT `α = √6 · √6` → `α = 6`.
- Learn: "Now the √6 square has area √6 · √6 = 6 exactly, even though no count of squares could show it."
- Teach: "Watch √6 · √6 become 6."

**17 · `square-guess`** · guess
- Screen: a square with one side gold "s".
- Learn: "A square is a rectangle whose base and altitude are both its side s. What is its area?"
- Teach: "Tap 4s, s² or 2s in the boxes below."
- Do: `W.options` `four-s` "4s", `s-sq` "s²", `two-s` "2s".
- Check: right `s-sq`; wrong `four-s`.
- After (right `s-sq`): "s². Base s times altitude s is s · s, which we write s², read \"s squared\"."
- After (`four-s`): "4s is the perimeter, the distance around. Area is base times altitude: s · s = s²."
- After (`two-s`): "2s is s + s, a sum of two sides. Area multiplies them: s · s = s²."
- On reveal: TMT `α = b h` → `α = s · s` (habit c).

**18 · `corollary`** · reveal (TMT)
- Screen: TMT `α = s · s` → `α = s²`; `CH9.card` "Square Corollary"; a 5-by-5 example fills with `5² = 25`.
- Learn: "That's the Square Corollary: a square's area is the square of its side. A 5-by-5 square has area 5² = 25."
- Teach: "Read the corollary on the card."

**19 · `table`** · scene
- Screen: a two-by-two table: square ρ = 4s, α = s²; rectangle ρ = 2b + 2h, α = b h.
- Learn: "Perimeter adds lengths and area multiplies them. Keep the two formulas for each shape apart."
- Teach: "Read the table: ρ on the left, α on the right."

**20 · `perim-20`** · reveal (TMT)
- Screen: a rectangle with altitude 4 (pink) and base "?" (gold), "ρ = 20" in violet; `CH9.eqs` writes `2b + 2 · 4 = 20`, then `2b + 8 = 20`, then the TMT; `b = 6` writes.
- Learn: "A rectangle has perimeter 20 and altitude 4. Then 2b + 8 = 20, so 2b = 12 and the base is b = 6."
- Teach: "Watch the equation give the base."

**21 · `perim-area`** · reveal (TMT)
- Screen: the base's "?" becomes 6; TMT `α = b h` → `α = 6 · 4`; `= 24` writes and the rectangle fills teal.
- Learn: "Now its area: α = 6 · 4 = 24 square units."
- Teach: "Watch 6 and 4 fly into the formula."

**22 · `perimeter-drag`** · explore
- Screen: the corner becomes a handle on the line b + h = 10; `CH9.readout` rows ρ (violet, bar max 20) and α (teal, bar max 25), with numbers.
- Learn: "Keep the perimeter at 20 and change the shape. The ρ bar never moves, but α does. Find the largest area you can."
- Teach: "Drag the white dot; find the most area."
- Do: `CH9.handle` id `corner`, `project` onto x + y = 2 with b clamped to [1, 9], snap 0.5.
- Done: a release with b = 5, and at least two releases. Counter "largest so far: 24".

**23 · `perim-why`** · reveal
- Screen: three ghosts side by side: 6 by 4 (24), 8 by 2 (16), 5 by 5 (25, framed truth blue).
- Learn: "The 5-by-5 square gives the most, 25. The 6-by-4 gives 24, the 8-by-2 only 16: equal perimeters don't mean equal areas."
- Teach: "Compare the three rectangles on screen."

**24 · `ring-guess`** · guess
- Screen: a boxing ring seen from above, "α = 400 sq ft", side "s = ?".
- Learn: "A boxing ring is a square with an area of 400 square feet. How long is each side?"
- Teach: "Tap 20, 100 or 200 in the boxes below."
- Do: `W.options` `n20` "20 ft", `n100` "100 ft", `n200` "200 ft".
- Check: right `n20`; wrong `n100`.
- After (right `n20`): "20 feet: s² = 400 and 20 · 20 = 400, so s = √400 = 20."
- After (`n100`): "100 is 400 ÷ 4, which treats 400 as a perimeter. Here 400 is the area, s², and 20² = 400, so s = 20."
- After (`n200`): "200 is 400 ÷ 2. The area is s · s, so we need a number that times itself makes 400: 20."

**25 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the court returns with 28 (gold) and 15 (pink); the held options rebuild with the saved pick, lock, and reveal; TMT `α = b h` → `α = 28 · 15`, `= 420` writes; the court fills teal.
- Learn: "Back to the court: α = 28 · 15 = 420 square yards. 86 is its perimeter, and 43 just adds two sides."
- Teach: "Watch 28 and 15 fly into α = b h."

**26 · `your-turn`** · guess · YOUR TURN
- Screen: the court with "α = 420 sq yd" and "α = ? sq ft".
- Learn: "A yard is 3 feet. How many square feet does the same court cover?"
- Teach: "Tap 140, 1,260 or 3,780 in the boxes below."
- Do: `W.options` `n140` "140 sq ft", `n1260` "1,260 sq ft", `n3780` "3,780 sq ft"; `markWrong: true`.
- Check: right `n3780`; wrong `n1260`.
- After (right `n3780`): "3,780. In feet the court is 84 by 45, and 84 · 45 = 3,780: each square yard holds 9 square feet."
- After (`n1260`): "1,260 = 420 · 3 multiplies by 3 only once. The next beat shows why it takes 9."
- After (`n140`): "Feet are shorter than yards, so there are more square feet, not fewer. 420 · 9 = 3,780."

**27 · `your-turn-why`** · reveal (morph, TMT)
- Screen: the corner square yard splits into a 3-by-3 grid of square feet that count to 9; the sides relabel 84 and 45; TMT (habit c); `= 3,780` writes.
- Learn: "Times 3 is the tempting slip. A square yard is 3 feet by 3 feet, which is 9 square feet, so 420 · 9 = 3,780."
- Teach: "Watch one square yard split into 9 square feet."

**28 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "Rectangle: α = b h." / "Square: α = s²." / "Area multiplies lengths; square the units too."
- Learn: "Keep these: a rectangle's area is b h and a square's is s². Area multiplies lengths, and its units are squared too."
- Teach: "Read the three lines on screen."

**29 · `teaser`** · scene · TEASER
- Screen: a rectangle splits along its diagonal; one half rises and becomes a sail on a mast.
- Learn: "Next: cut a rectangle along its diagonal. A racing yacht's mainsail is shaped like one of the halves."
- Teach: "Next: Triangles"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `court-guess` (held) | options | `[data-opt="n420"]` | `[data-opt="n86"]` |
| `small-guess` | options | `[data-opt="n40"]` | `[data-opt="n26"]` |
| `drag-rect` | explore | `h.drag([2,1.5],[-1,-0.5])`, `h.drag([-1,-0.5],[4,2.5])`, `h.drag([4,2.5],[0,3.5])` | none |
| `square-guess` | options | `[data-opt="s-sq"]` | `[data-opt="four-s"]` |
| `perimeter-drag` | explore | `h.drag([2,0],[0,2])` (b = 5), then `h.drag([0,2],[1,1])` | none |
| `ring-guess` | options | `[data-opt="n20"]` | `[data-opt="n100"]` |
| `your-turn` | options | `[data-opt="n3780"]` | `[data-opt="n1260"]` |

**Teacher's guide.**
- Big idea (about 12 minutes): a rectangle's area is base times altitude; we take it as a postulate because counting can't reach every side length.
- Concepts and how they're covered:
  - Square units and counting: `square-yard`, `three-squared`, `small-guess`, `rows`.
  - Base and altitude: `base-altitude`, `formula`, `drag-rect`.
  - Sides that aren't whole numbers: `half`, `half-sum`; the √6 square in `confess` and `root6`.
  - Rectangle Area Postulate and Square Corollary: `postulate`, `square-guess`, `corollary`.
  - Perimeter against area: `table`, `perim-20`, `perim-area`, `perimeter-drag`, `perim-why`.
  - Going backward from an area: `ring-guess`.
  - Converting square units: `your-turn`, `your-turn-why`.
- Examples: the court (28 by 15 yd, 420 sq yd, 3,780 sq ft); 8 by 5 (40); 7.5 by 7.5 (56.25); √6 by √6 (6); 5 by 5 (25); perimeter 20 with altitude 4 (base 6, area 24); the ring (400 sq ft, side 20 ft).
- Where students go wrong:
  - Mixing up perimeter and area (26 for the 8-by-5; 4s for the square).
  - Converting square yards to square feet by multiplying by 3.
  - Thinking that counting proves the rule.
  - Dividing an area by 4 to get a square's side.
  - Believing equal perimeters mean equal areas.
- Background:
  - The postulate stands in for a limit argument: squares of side 1/n fill a rectangle with rational sides exactly, and an irrational side needs a limit.
  - The square is the rectangle with the most area for a given perimeter; with b + h fixed, b h is largest when b = h.
  - Problem to try: which square has a perimeter equal to its area? 4s = s² gives s = 4 (perimeter 16, area 16), though the two are measured in different units.
  - Problem to try: a room is 288 square feet and carpet costs $20 a square yard. Dividing by 3 (96 sq yd) or dividing by 20 ($4.80) are both slips; 288 ÷ 9 = 32 sq yd, and 32 · $20 = $640.

### 3.3 `09-3-triangles`: Triangles

**From the source.** The opening scene: the racing yacht Crossbow II, reported at more than 50 miles per hour; racing classes depend partly on sail area; since 1920 most sails have been triangles, and the mainsail is a right triangle. The text proves the right triangle's area by completing a rectangle (lines through A parallel to BC and through C parallel to AB, meeting at D), defines an altitude of a triangle (inside, outside, or a side), proves the general formula for the inside case by adding two right triangles, states the corollary on equal bases and altitudes, and proves the rhombus formula from its perpendicular diagonals. Its problems give △LOU with altitudes LT and OS (OT = 7, TU = 18, LT = 24) and the three "triangles" 5, 5, 6; 5, 5, 8; 5, 5, 10 cm. Left out: the sail's numbers (lost, D11), △LOU's other two sides (rebuilt, D10).

**Arc.**
- Hook: the mainsail, "how few edges must we measure?" (beats 2–5; held). Resolved in `resolve` (36): two, the legs along the mast and the boom.
- Confession (`confess`, 23): only the inside-altitude case was proved.
- Your turn (`your-turn`, 33): which of the 5, 5, 6 / 5, 5, 8 / 5, 5, 10 "triangles" has the most area. Tempting wrong answer: 5, 5, 10, the longest base. Explained in `your-turn-why` (34): it lies flat, area 0; the other two tie at 12.
- Takeaway (37); teaser (38): the fish on a grid, next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| the base: BC in the right triangle, AC in the general triangle, OU, EA, the your-turn bases | gold |
| the altitude: AB in the right triangle, BD, LT, GN and NR (and GR, their sum), the your-turn altitudes | pink |
| the region whose area is found: △ABC, △ADB, △LOU, the rhombus, α | teal |
| the second piece: △CDA, △BDC | lavender |
| △LOU's second base LU | lavender |
| △LOU's second altitude OS | violet |
| the yacht, the sea line, letters | white; construction lines gray |

**World.**
- Yacht: hull from (−4, −3) to (4, −3) with a curved keel; mast x = −1 from y = −2.8 to 3.6; mainsail (−1, 3.5), (−1, −2.2), (2.8, −2.2); jib in front of the mast. Frame box (−5, −4)–(5, 4.2).
- Right triangle: A (−3, 2.5), B (−3, −2), C (2, −2); D (2, 2.5). AB = 4.5, BC = 5, α = 11.25.
- General (acute) triangle: A (−3.5, −2), C (3.5, −2), B (−0.8, 2.5), foot D (−0.8, −2). AC = 7, BD = 4.5, α = 15.75.
- Obtuse triangle: A (−3, −2), C (1.5, −2), B (3.5, 2); foot (3.5, −2), extension dashed from C.
- `three-cases`: the three triangles at scale 0.5, side by side (stacked on narrow).
- `live-base`: A, C as in the general triangle; handle B on y = 2.5, x ∈ [−6.5, 6.5]. Frame box (−7, −2.6)–(7, 3.2).
- △LOU at scale 0.25 (1 unit = 4): O (−4.25, −3), T (−2.5, −3), U (2, −3), L (−2.5, 3), S (−0.25, 0) on LU. OT = 7, TU = 18, OU = 25, LT = 24, LU = 30, LO = 25, OS = 20, α = 300.
- Rhombus GERA (D12): G (−3.5, 0), E (0, 2), R (3.5, 0), A (0, −2), N (0, 0). GR = 7, EA = 4, α = 14.
- Your turn: three constructions with `CH5.build`, 1 unit = 1 cm at scale 0.5, bases on y = −1 centered at x = −7, 0, 7 (stacked on narrow).
- `hinge`: V (0, 3); P = V + 5(−sin θ, −cos θ), Q = V + 5(sin θ, −cos θ); θ (half the apex angle) ∈ [20°, 89°], starts at 30°. Handle on Q, projected onto the circle of radius 5 about V. Frame box (−5.5, −2.5)–(5.5, 3.6).

**Habits.**
- (a) Need → idea → do. The right triangle: `need` → `idea-guess` (a copy makes a rectangle) → `construct` (two parallels meet at D). The general triangle: `not-right` (need) → `split` (idea: the altitude makes two right triangles) → `sum` (do). The rhombus: `rhombus` (need and idea: EA splits it into two triangles) → `rhombus-sum` → `rhombus-end` (do).
- (b) Tint list: `['BC', gold, 'right-tri'…'right-thm']`, `['AB', pink, 'right-tri'…'right-thm']`, `['AC', gold, 'altitude'…'area-thm']`, `['BD', pink, 'altitude'…'area-thm']`, `['OU', gold]`, `['LT', pink]`, `['LU', lavender]`, `['OS', violet]`, `['EA', gold]`, `['GR', pink]`, `['GN', pink]`, `['NR', pink]`, `['base', gold]`, `['altitude', pink]`. At most 3 per caption; vertex letters elsewhere stay white.
- (c) TMT steps (`CH9.eqs`):
  - `half`: `2 · α△ABC = AB · BC` → `α△ABC = ½ · AB · BC`; the 2 crosses the equals sign and becomes ½.
  - `sum`: `α△ABC = α△ADB + α△BDC` → `α△ABC = ½ · AD · BD + ½ · DC · BD`; each area term is replaced as a group (two groups), its lengths flying from the figure's labels.
  - `factor`: `½ · AD · BD + ½ · DC · BD` → `½ · BD(AD + DC)`; one ½ · BD flies out front, the other fades.
  - `betweenness`: `AD + DC` → `AC`; AC flies from the base's label.
  - `lou`: `α = ½ · OU · LT` → `α = ½ · 25 · 24`; 25 flies from the merged labels 7 and 18, 24 from LT's label. `= 300` writes.
  - `lou-why`: `½ · 30 · OS = 300` → `15 · OS = 300`; `OS = 20` writes.
  - `rhombus-sum`: `½ · EA · GN + ½ · EA · NR` → `½ · EA(GN + NR)`.
  - `rhombus-end`: `GN + NR` → `GR`; GR flies from the diagonal's label.
- (d) Live and morphing figures:
  - `live-base` (live, the claim "same base and altitude, same area"): the learner slides B along a line parallel to AC; the altitude (with a dashed extension when its foot is outside) and the readout (AC, BD, α) update; α never changes.
  - `hinge` (live, the claim behind the your turn): the learner opens two hinged 5 cm sides; the readout shows the base, the altitude and α, passing 12 at bases 6 and 8 and reaching 0 as the base nears 10.
  - `right-tri` (morph): the sail slides off the yacht and becomes △ABC.
  - `construct`, `rectangle`, `halves` (morph): the parallels draw on; the copy △CDA fills lavender.
  - `your-turn-why` (morph): the three compass constructions.

**Beats.**

**2 · `yacht`** · scene · HOOK
- Screen: the yacht sails in from the left with a gray wake.
- Learn: "The Crossbow II, one of the fastest racing yachts ever, is said to have topped 50 miles per hour."
- Teach: "Watch the yacht sail in."

**3 · `classes`** · scene
- Screen: the sails pulse white twice.
- Learn: "Racing yachts are sorted into classes by things that affect their speed, and one of those things is the area of their sails."
- Teach: "Watch the sails pulse."

**4 · `mainsail`** · scene
- Screen: the mainsail fills teal; a right-angle mark where the mast meets the boom.
- Learn: "Since 1920 most sails have been triangles. The mainsail is a right triangle: its mast edge meets its boom edge at a right angle."
- Teach: "Watch the right angle at the foot of the mast."

**5 · `sail-guess`** · guess (held)
- Learn: "To find the mainsail's area, how few of its edges must we measure? Guess now; we'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `one` "1 edge", `two` "2: the edges at the right angle", `three` "All 3 edges". Held (D24).
- Check: right `two`; wrong `three`.

**6 · `right-tri`** · scene (morph)
- Screen: the sail slides off and becomes △ABC with the right angle at B; BC gold, AB pink, AC white.
- Learn: "Here is the sail as right △ABC, with its right angle at B. Its legs are AB and BC."
- Teach: "Watch the sail become △ABC."

**7 · `need`** · scene
- Screen: a ghost rectangle outline flickers around the triangle and fades.
- Learn: "We know a rectangle's area, not a triangle's. Could two copies of this triangle make a rectangle?"
- Teach: "Watch the ghost rectangle flicker."

**8 · `idea-guess`** · guess
- Learn: "Turn a copy of △ABC halfway around and lay it along AC. What shape do the two make?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `rect` "A rectangle", `bigger` "A bigger triangle", `trap` "A trapezoid".
- Check: right `rect`; wrong `bigger`.
- After (right `rect`): "A rectangle. The copy fills the missing corner opposite B."
- After (`bigger`): "Laid along AC, the copy doesn't extend a side; it fills the opposite corner and makes four sides: a rectangle."
- After (`trap`): "The copy's sides run parallel to AB and BC, so both pairs of sides are parallel: a rectangle, not a trapezoid."

**9 · `construct`** · reveal
- Screen: a gray line through A parallel to BC and a gray line through C parallel to AB draw on and meet at D.
- Learn: "To build it: through A draw a line parallel to BC, and through C one parallel to AB. They meet at D."
- Teach: "Watch the two parallels meet at D."

**10 · `rectangle`** · reveal
- Screen: ABCD outlined white; right-angle marks appear at A, C and D.
- Learn: "ABCD is a parallelogram with a right angle at B, so by the Parallelogram Angles Property all its angles are right: a rectangle."
- Teach: "Watch right angles appear at A, C and D."

**11 · `halves`** · reveal
- Screen: △CDA fills lavender; tick marks show AB = CD and BC = DA; AC pulses.
- Learn: "Opposite sides are equal and AC is shared, so △ABC ≅ △CDA by S.S.S. Their areas are equal."
- Teach: "Watch the matching sides get their marks."

**12 · `half`** · reveal (TMT)
- Screen: `CH9.eqs` writes `αABCD = AB · BC` and `2 · α△ABC = AB · BC`, then the TMT (habit c).
- Learn: "Two equal halves make the rectangle: 2 · α△ABC = AB · BC. Halve both sides: α△ABC = ½ · AB · BC."
- Teach: "Watch the 2 move across as ½."

**13 · `right-thm`** · reveal
- Screen: `CH9.card` "Right Triangle Area Theorem".
- Learn: "That's the Right Triangle Area Theorem: a right triangle's area is half the product of its legs."
- Teach: "Read the theorem on the card."

**14 · `not-right`** · scene
- Screen: the acute triangle; a gray "?" where a right angle would be.
- Learn: "Most triangles have no right angle, so no side stands straight up from another. We need a segment that does."
- Teach: "Watch the triangle lose its right angle."

**15 · `altitude`** · reveal
- Screen: AC turns gold; BD drops from B, pink, with a right-angle mark at D.
- Learn: "An altitude of a triangle is a segment from a vertex perpendicular to the line of the opposite side, called its base."
- Teach: "Watch BD drop onto AC."

**16 · `outside-guess`** · guess
- Screen: the obtuse triangle, base AC gold.
- Learn: "This triangle leans far over. Where does the altitude from B meet the line of base AC?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `inside` "Inside AC", `outside` "Outside AC, on its line", `at-c` "Exactly at C".
- Check: right `outside`; wrong `inside`.
- After (right `outside`): "Outside. The angle at C is obtuse, so the perpendicular from B lands past C, on line AC extended."
- After (`inside`): "B overhangs C, since the angle at C is obtuse. The perpendicular from B lands past C, outside the triangle."
- After (`at-c`): "Only if the angle at C were right. It's obtuse, so the foot lands past C."
- On reveal: `CH9.altitude` shows the dashed extension, the drop and the mark.

**17 · `three-cases`** · scene
- Screen: three small triangles: altitude inside, altitude a side, altitude outside.
- Learn: "So an altitude can lie inside the triangle, be one of its sides, or lie outside it. One rule will cover all three."
- Teach: "Compare the three altitudes."

**18 · `split`** · reveal
- Screen: the acute triangle; BD splits it into △ADB (teal) and △BDC (lavender).
- Learn: "When the altitude is inside, it splits △ABC into two right triangles, △ADB and △BDC. Those we can do."
- Teach: "Watch BD split the triangle in two."

**19 · `sum`** · reveal (TMT)
- Screen: `CH9.eqs` writes `α△ABC = α△ADB + α△BDC`, then the TMT (habit c).
- Learn: "By the Area Postulate the two pieces add up. Each is a right triangle, so each is half the product of its legs."
- Teach: "Watch each piece become ½ · leg · leg."

**20 · `factor`** · reveal (TMT)
- Learn: "Both terms share ½ · BD. Pull it out front, the distributive property used backward: α△ABC = ½ · BD(AD + DC)."
- Teach: "Watch ½ · BD come out front."

**21 · `betweenness`** · reveal (TMT)
- Learn: "D is between A and C, so AD + DC = AC by the Betweenness of Points Theorem. That makes α△ABC = ½ · BD · AC."
- Teach: "Watch AD + DC become AC."

**22 · `area-thm`** · reveal
- Screen: `CH9.card` "Triangle Area Theorem".
- Learn: "That's the Triangle Area Theorem: half of any base times its altitude. Any side can be the base, with the altitude to it."
- Teach: "Read the theorem on the card."

**23 · `confess`** · scene · CONFESSION
- Screen: the obtuse triangle returns with its outside altitude.
- Learn: "I have to confess: we proved only the inside case. When the altitude falls outside, a similar proof subtracts areas instead of adding."
- Teach: "Look at the outside altitude again."

**24 · `live-base`** · explore
- Screen: the acute triangle; a dashed gray line through B parallel to AC; B becomes a handle; `CH9.readout` AC (gold), BD (pink), α (teal), with numbers.
- Learn: "Slide B along the dashed line, parallel to AC. Wherever its altitude falls, watch what happens to the area."
- Teach: "Drag the white dot at B; try 3 spots."
- Do: `CH9.handle` id `B`, `project` onto y = 2.5, x clamped to [−6.5, 6.5].
- Done: three releases, at least one with the foot outside AC. Counter "spots: 1 of 3".

**25 · `corollary`** · reveal
- Screen: three ghost triangles on the same base with apexes on the dashed line; `CH9.card` "Equal Areas Corollary".
- Learn: "The base and altitude never changed, so neither did the area. Triangles with equal bases and equal altitudes have equal areas."
- Teach: "Read the corollary on the card."

**26 · `lou`** · reveal (TMT)
- Screen: △LOU with OT = 7 and TU = 18 on OU (gold), LT = 24 (pink) with its right-angle mark; TMT (habit c).
- Learn: "In △LOU, altitude LT = 24 meets OU, with OT = 7 and TU = 18. So α△LOU = ½ · 25 · 24 = 300."
- Teach: "Watch 7 + 18 fly into the formula as 25."

**27 · `lou-guess`** · guess
- Screen: LU = 30 (lavender); OS draws dashed violet from O to LU, with "?".
- Learn: "Now take LU = 30 as the base. Its altitude is OS. How long is OS?"
- Teach: "Tap 10, 20 or 24 in the boxes below."
- Do: `W.options` `n10` "10", `n20` "20", `n24` "24".
- Check: right `n20`; wrong `n10`.
- After (right `n20`): "20. The area is still 300, so ½ · 30 · OS = 300, and OS = 20."
- After (`n10`): "10 forgets the ½: 30 · 10 = 300 is a rectangle's area. With the half, ½ · 30 · OS = 300 gives OS = 20."
- After (`n24`): "Different bases have different altitudes. A longer base needs a shorter altitude for the same area: OS = 20."

**28 · `lou-why`** · reveal (TMT)
- Screen: OS turns solid violet; TMT (habit c).
- Learn: "One triangle, one area, whichever base: ½ · 30 · OS = 300, so 15 · OS = 300 and OS = 20."
- Teach: "Watch ½ · 30 become 15."

**29 · `rhombus`** · scene
- Screen: rhombus GERA; diagonal EA (gold) and GR (pink) cross at N with a right-angle mark; △GEA fills teal, △REA lavender.
- Learn: "A rhombus's diagonals are perpendicular. In rhombus GERA, diagonal EA cuts it into two triangles with altitudes GN and NR."
- Teach: "Watch EA split the rhombus in two."

**30 · `rhombus-sum`** · reveal (TMT)
- Screen: `CH9.eqs` writes `αGERA = ½ · EA · GN + ½ · EA · NR`, then the TMT (habit c).
- Learn: "Each triangle has base EA, so αGERA = ½ · EA · GN + ½ · EA · NR. Factor out ½ · EA, as before."
- Teach: "Watch ½ · EA come out front."

**31 · `rhombus-end`** · reveal (TMT)
- Learn: "N is between G and R, so GN + NR = GR, and αGERA = ½ · EA · GR. Here that's ½ · 4 · 7 = 14."
- Teach: "Watch GN + NR become GR."

**32 · `rhombus-thm`** · reveal
- Screen: `CH9.card` "Rhombus Area Theorem".
- Learn: "That's the Rhombus Area Theorem: a rhombus's area is half the product of its diagonals."
- Teach: "Read the theorem on the card."

**33 · `your-turn`** · guess · YOUR TURN
- Screen: three lines of side lengths in white: "5, 5, 6 cm", "5, 5, 8 cm", "5, 5, 10 cm".
- Learn: "Three \"triangles\" have sides 5, 5, 6; 5, 5, 8; and 5, 5, 10 cm. Which has the largest area?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `t6` "5, 5, 6", `t8` "5, 5, 8", `t10` "5, 5, 10", `tie` "Two of them tie"; `markWrong: true`.
- Check: right `tie`; wrong `t10`.
- After (right `tie`): "Two tie. The 5, 5, 6 has altitude 4, so ½ · 6 · 4 = 12. The 5, 5, 8 has altitude 3, so ½ · 8 · 3 = 12."
- After (`t10`): "The longest base is tempting, but look what happens when we build it."
- After (`t8`): "The 5, 5, 8 has area ½ · 8 · 3 = 12, but the 5, 5, 6 has ½ · 6 · 4 = 12 too. They tie."
- After (`t6`): "½ · 6 · 4 = 12, but the 5, 5, 8 also gives ½ · 8 · 3 = 12. They tie."

**34 · `your-turn-why`** · reveal (morph)
- Screen: `CH5.build` constructs all three: two 5 cm arcs from the ends of each base; altitudes measured 4 and 3 (pink); for the 10 cm base the arcs meet on the base itself.
- Learn: "The arcs for 5, 5, 10 meet on the base: 5 + 5 = 10, so the \"triangle\" lies flat and its area is 0. The others tie at 12."
- Teach: "Watch the three constructions."

**35 · `hinge`** · explore
- Screen: two 5 cm sides hinged at V; the base PQ (gold) and altitude (pink) update; `CH9.readout` base, altitude, α with numbers and an α bar (max 12.5).
- Learn: "Hinge the two 5 cm sides and open them. The area passes 12 twice, at bases 6 and 8, then shrinks to 0 near 10."
- Teach: "Drag the white dot to open the hinge all the way."
- Do: `CH9.handle` id `Q`, `project` onto the circle about V with θ clamped to [20°, 89°].
- Done: a release with the base at most 6 and one with the base at least 9.5. Counter "open it wide: not yet".

**36 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the yacht returns; the mast edge turns pink, the boom edge gold; the held options rebuild, lock and reveal; `α = ½ · mast · boom` writes.
- Learn: "Back to the sail: it's a right triangle, so two measurements do it, its edges along the mast and the boom. α = ½ · mast · boom."
- Teach: "Watch the two legs light up."

**37 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "Right triangle: ½ · leg · leg." / "Any triangle: ½ · base · altitude, any base." / "Rhombus: ½ · diagonal · diagonal."
- Learn: "Keep these: a triangle's area is ½ · base · altitude, for any base, wherever its altitude falls. A rhombus's is half its diagonals' product."
- Teach: "Read the three lines on screen."

**38 · `teaser`** · scene · TEASER
- Screen: a fish outline on a gray grid; the grid starts to lean.
- Learn: "Next: a fish drawn on a grid, and the same fish on a slanted grid. Is the slanted one any bigger?"
- Teach: "Next: Parallelograms and Trapezoids"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `sail-guess` (held) | options | `[data-opt="two"]` | `[data-opt="three"]` |
| `idea-guess` | options | `[data-opt="rect"]` | `[data-opt="bigger"]` |
| `outside-guess` | options | `[data-opt="outside"]` | `[data-opt="inside"]` |
| `live-base` | explore | `h.drag([-0.8,2.5],[5.5,2.5])`, `h.drag([5.5,2.5],[-2,2.5])`, `h.drag([-2,2.5],[-6,2.5])` | none |
| `lou-guess` | options | `[data-opt="n20"]` | `[data-opt="n10"]` |
| `your-turn` | options | `[data-opt="tie"]` | `[data-opt="t10"]` |
| `hinge` | explore | `h.drag([2.5,-1.33],[1.71,-1.70])` (θ = 20°, base 3.4), then `h.drag([1.71,-1.70],[4.98,2.56])` (θ = 85°, base 9.96) | none |

**Teacher's guide.**
- Big idea (about 14 minutes): every triangle is half of something we already know, so its area is ½ · base · altitude, for any base.
- Concepts and how they're covered:
  - Right triangle area by completing a rectangle: `need`…`right-thm`.
  - Altitude of a triangle, inside, a side, or outside: `not-right`, `altitude`, `outside-guess`, `three-cases`.
  - The general formula (inside case): `split`, `sum`, `factor`, `betweenness`, `area-thm`; the outside case named in `confess`.
  - Equal bases and altitudes: `live-base`, `corollary`.
  - Two bases, two altitudes, one area: `lou`, `lou-guess`, `lou-why`.
  - Rhombus area from its diagonals: `rhombus`…`rhombus-thm`.
  - Side lengths that don't make a triangle: `your-turn`, `your-turn-why`, `hinge`.
- Examples: the mainsail; right △ABC (4.5 and 5, area 11.25); the acute triangle (base 7, altitude 4.5, area 15.75); △LOU (300, OS = 20); GERA (diagonals 4 and 7, area 14); 5, 5, 6 and 5, 5, 8 (12 each) and 5, 5, 10 (0).
- Where students go wrong:
  - Forgetting the ½.
  - Using a slanted side as the altitude.
  - Believing the altitude must lie inside the triangle.
  - Pairing a base with the wrong altitude (LU with LT).
  - Expecting the longest base to give the most area.
- Background:
  - The outside case: with the foot E past C, α△ABC = α△ABE − α△CBE = ½ · BE · AE − ½ · BE · CE = ½ · BE(AE − CE) = ½ · BE · AC.
  - △LOU's other sides: LO = 25 and LU = 30 are given here; the next lesson's Pythagorean Theorem finds them from 7, 18 and 24 (7² + 24² = 25², 18² + 24² = 30²).
  - The hinge: with two sides fixed, the area is greatest when the angle between them is right; equal areas at bases 6 and 8 happen because 3-4-5 appears both ways.
  - Problem to try: double every side of a right triangle. The perimeter doubles; the area is multiplied by 4, because both base and altitude double.
  - The hook's "3 would do": the last lesson of the chapter finds a triangle's area from its three sides.

### 3.4 `09-4-parallelograms-and-trapezoids`: Parallelograms and Trapezoids

**From the source.** The opening scene: an ancient Greek (perhaps Plato or Pythagoras) said the book of nature is written in characters of geometry; the biologist D'Arcy Thompson, in *On Growth and Form*, showed one species as a geometric transformation of another: the fish *Argyropelecus olfersi* drawn on a rectangular grid becomes *Sternoptyx diaphana*, of a different genus, when the rectangles become parallelograms. The question: how do the two pictures compare in size? The text defines the altitude of a quadrilateral with parallel sides, proves the parallelogram's area with diagonal BD (△ABD ≅ △CDB by S.S.S.), and proves the trapezoid's area with diagonal BD and a second altitude DF to line BC (BE = DF, since the bases are parallel). Its problems ask whether equal perimeters force equal areas and the reverse. Left out: the problem figures (lost; this lesson's figures carry letters and chosen numbers, D15); the fish drawings themselves (redrawn as our own outline, D21).

**Arc.**
- Hook: the two fish, "how do they compare in size?" (beats 2–5; held). Resolved in `resolve` (28): each slanted cell has the same base and altitude as its rectangle, so the fish are the same size.
- Confession: none; nothing drawn or said is taken back (D23).
- Your turn (`your-turn`, 26): a 6-by-4 frame with hinged corners pushed over. Tempting wrong answer: "the area stays the same," carried over from sliding the top side. Explained in `your-turn-why` (27): a hinged frame keeps its sides, not its altitude.
- Takeaway (29); teaser (30): signaling Mars, next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| the base: AD = b | gold |
| the altitude: BE = h, and DF (equal to it) | pink |
| the region and α; △ABD | teal |
| the second triangle △CDB; the trapezoid's other base BC = a | lavender |
| perimeter ρ (`shear-drag`, `perim-guess`) | violet |
| the fish, the grid's outer frame, letters | white; grid lines, diagonals, extensions gray |

**World.**
- Fish grid: 6 by 4 cells of 1.5 by 1.2 from (−4.5, −2.4). The fish lives in grid coordinates (u, v) ∈ [0, 6] × [0, 4] as our own outline: (0.3, 2.2), (1.2, 3.4), (3.0, 3.8), (4.4, 3.0), (5.2, 2.4), (5.9, 2.9), (5.9, 1.3), (5.2, 1.8), (4.4, 1.0), (2.8, 0.3), (1.2, 0.6), (0.3, 1.6), with an eye at (1.1, 2.4). The slant is a shear: a point at height y moves right by 0.6 (y + 2.4) (D21). Side by side on wide stages (first grid from (−11, −2.4), second from (1, −2.4); frame box (−11.5, −3)–(12, 3)); stacked on narrow (from (−4.5, 0.6) and (−4.5, −5.4)).
- Parallelogram: A (−4, −2), D (2, −2), B (−2, 1.5), C (4, 1.5), E (−2, −2). AD = 6, BE = 3.5, α = 21. `shear-drag`: handle B on y = 1.5, B.x ∈ [−7, 1] (offset from A between −3 and 5); C = B + (6, 0). Frame box (−7.5, −2.6)–(7.5, 2.2).
- Trapezoid: A (−4, −2), D (4, −2), B (−2, 1.5), C (1, 1.5), E (−2, −2), F (4, 1.5). AD = b = 8, BC = a = 3, h = 3.5, α = 19.25. `trap-morph`: handle C on y = 1.5, C.x ∈ [−2, 6] (a from 0 to 8). Frame box (−4.6, −2.6)–(6.6, 2.2).
- Frame (your turn): A (−3, −2), D (3, −2), B = A + 4(cos φ, sin φ), C = B + (6, 0); φ from 90° to 50°. α = 24 sin φ (about 18.4 at 50°).

**Habits.**
- (a) Need → idea → do. The parallelogram: `need` → `diagonal` (idea: BD gives two congruent triangles) → `tri-area` (do). The trapezoid: `trap-need` (need and idea: diagonal BD) → `trap-perp` (idea: △CDB's altitude DF equals BE) → `trap-sum` (do).
- (b) Tint list: `['AD', gold]`, `['b', gold]`, `['BE', pink]`, `['DF', pink]`, `['h', pink]`, `['BC', lavender, 'trapezoid'…]`, `['a', lavender, 'trapezoid'…]`, `['α', teal]`, `['ρ', violet]`. At most 3 per caption.
- (c) TMT steps (`CH9.eqs`):
  - `tri-area`: `α▱ABCD = α△ABD + α△CDB` → `α▱ABCD = 2 · α△ABD`; α△CDB fades, the two α△ABD merge, `2 ·` fades in (one step; the substitution is said in the caption).
  - `double`: `2 · α△ABD` → `2 · ½ · AD · BE`; α△ABD is replaced as a group, AD and BE flying from the figure's labels.
  - `para-thm`: `2 · ½ · AD · BE` → `AD · BE`; 2 and ½ fade together.
  - `trap-sum`: `½ · AD · BE + ½ · BC · DF` → `½ · AD · BE + ½ · BC · BE`; BE flies from the figure's BE label onto DF's place.
  - `trap-factor`: `½ · AD · BE + ½ · BC · BE` → `½ · BE(AD + BC)`.
- (d) Live and morphing figures:
  - `fish2` (morph): the grid shears (`CH9.grid` morph) and the fish, drawn in grid coordinates, shears with it.
  - `shear-drag` (live, the claim "same base, same altitude, same area"): the learner slides the top side along its line; AD, BE and α hold, ρ grows as the sides slant.
  - `trap-morph` (live, the claim "the trapezoid formula holds triangles and parallelograms too"): the learner slides C; a runs from 0 (a triangle) to 8 = b (a parallelogram); the readout shows a, b, h and α.
  - `your-turn-why` (morph): the hinged frame leans from 90° to 50°; its altitude and α shrink.
  - `resolve` (morph): matching cells of the two grids pulse together.

**Beats.**

**2 · `nature`** · scene · HOOK
- Screen: a gray grid draws on, slowly.
- Learn: "An ancient Greek, maybe Plato or Pythagoras, once said that the book of nature is written in the characters of geometry."
- Teach: "Watch the grid draw on."

**3 · `fish`** · scene
- Screen: the fish draws on over the grid.
- Learn: "The biologist D'Arcy Thompson drew one kind of fish, Argyropelecus olfersi, on a grid of rectangles."
- Teach: "Watch the fish appear on its grid."

**4 · `fish2`** · reveal (morph)
- Screen: a copy of grid and fish slides right; its grid shears into parallelograms and the fish changes with it.
- Learn: "Slant the rectangles into parallelograms and the fish becomes Sternoptyx diaphana, from a different genus altogether."
- Teach: "Watch the grid lean and the fish change."

**5 · `size-guess`** · guess (held)
- Learn: "How do the two fish compare in size? Guess now; we'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `first` "The first is bigger", `slanted` "The slanted one is bigger", `same` "Same size". Held (D24).
- Check: right `same`; wrong `slanted`.

**6 · `depends`** · scene
- Screen: one rectangle cell fills teal and its slanted partner lavender.
- Learn: "It comes down to one question: does a parallelogram have the same area as the rectangle it was slanted from?"
- Teach: "Compare the two colored cells."

**7 · `para`** · scene
- Screen: ▱ABCD; AD turns gold; BE drops from B, pink, with a right-angle mark at E.
- Learn: "Take ▱ABCD with base AD. Its altitude BE runs from B straight down to AD, meeting it at a right angle."
- Teach: "Watch altitude BE drop to AD."

**8 · `alt-def`** · reveal
- Screen: three more pink segments drop from points of BC to line AD.
- Learn: "In a figure with parallel sides, an altitude joins a point of one side to the other side's line, perpendicular to it. Any side can be the base."
- Teach: "Watch altitudes drop from several points."

**9 · `same-height`** · reveal
- Screen: the four pink segments slide side by side and match.
- Learn: "All these altitudes are equal: perpendiculars joining two parallel lines have the same length, by the Equal Perpendiculars Theorem."
- Teach: "Watch the altitudes line up."

**10 · `para-guess`** · guess
- Learn: "What is the area of ▱ABCD?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `ab` "AB · AD", `adbe` "AD · BE", `half` "½ · AD · BE".
- Check: right `adbe`; wrong `ab`.
- After (right `adbe`): "AD · BE, base times altitude, just like a rectangle. The next beats show why."
- After (`ab`): "AB slants, so it isn't the altitude, and AB · AD is too big. Area uses the altitude: AD · BE."
- After (`half`): "½ · AD · BE is one triangle with this base and altitude. The parallelogram holds two of them: AD · BE."

**11 · `need`** · scene
- Screen: the parallelogram pulses; a gray "?" over it.
- Learn: "We know triangles well now. Can we cut ▱ABCD into triangles we can compare?"
- Teach: "Watch the parallelogram pulse."

**12 · `diagonal`** · reveal
- Screen: diagonal BD draws gray; △ABD fills teal, △CDB lavender; tick marks AB = CD and AD = CB.
- Learn: "Draw diagonal BD. Opposite sides are equal and BD is shared, so △ABD ≅ △CDB by S.S.S. Their areas are equal."
- Teach: "Watch BD split the parallelogram."

**13 · `tri-area`** · reveal (TMT)
- Screen: `CH9.eqs` writes `α▱ABCD = α△ABD + α△CDB`, then the TMT (habit c).
- Learn: "The triangles make up ▱ABCD and have equal areas, so α▱ABCD = α△ABD + α△ABD = 2 · α△ABD."
- Teach: "Watch the sum become a double."

**14 · `double`** · reveal (TMT)
- Screen: BE pulses as △ABD's altitude; the TMT (habit c).
- Learn: "BE is also the altitude of △ABD to base AD, so α△ABD = ½ · AD · BE, and α▱ABCD = 2 · ½ · AD · BE."
- Teach: "Watch α△ABD become ½ · AD · BE."

**15 · `para-thm`** · reveal (TMT)
- Screen: the TMT (habit c); `CH9.card` "Parallelogram Area Theorem".
- Learn: "2 · ½ = 1, so α▱ABCD = AD · BE. That's the Parallelogram Area Theorem: any base times its altitude."
- Teach: "Watch 2 · ½ cancel; read the card."

**16 · `shear-drag`** · explore
- Screen: B becomes a handle; `CH9.readout` AD (gold), BE (pink), α (teal), ρ (violet), with numbers.
- Learn: "Slide the top side along its line. The base and altitude stay put, so the area stays 21. Keep an eye on ρ."
- Teach: "Drag the white dot at B; try 3 spots."
- Do: `CH9.handle` id `B`, `project` onto y = 1.5, x clamped to [−7, 1].
- Done: three releases spread over at least 3 units. Counter "spots: 1 of 3".

**17 · `perim-guess`** · guess
- Screen: the rectangle (B straight above A) as a ghost beside the current parallelogram.
- Learn: "Leaning the rectangle into a parallelogram kept its area. What does leaning do to its perimeter?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `same` "It stays the same", `grows` "It grows", `shrinks` "It shrinks".
- Check: right `grows`; wrong `same`.
- After (right `grows`): "It grows. AD and BC stay 6, but AB and CD get longer as they slant. Same area, more perimeter."
- After (`same`): "The area stayed the same, not the perimeter. AB and CD lengthen as they lean, so ρ grows."
- After (`shrinks`): "AB and CD can't get shorter than the altitude 3.5, their length when upright. Leaning lengthens them, so ρ grows."

**18 · `trapezoid`** · scene
- Screen: the trapezoid; AD gold "b", BC lavender "a", BE pink "h".
- Learn: "A trapezoid has one pair of parallel sides, its bases. Call them a and b, and the altitude between them h."
- Teach: "Watch bases a and b and altitude h appear."

**19 · `trap-guess`** · guess
- Learn: "What is the trapezoid's area?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `ah` "a · h", `bh` "b · h", `half` "½ · h(a + b)", `full` "h(a + b)".
- Check: right `half`; wrong `bh`.
- After (right `half`): "½ · h(a + b): half the altitude times the sum of the bases. The next beats prove it."
- After (`ah`): "a · h is too small: it leaves out the parts beyond the short base. The answer averages the bases: ½ · h(a + b)."
- After (`bh`): "b · h is a parallelogram on the long base, too big. The answer averages a and b: ½ · h(a + b)."
- After (`full`): "h(a + b) is the area of two copies of the trapezoid put together. One copy is ½ · h(a + b)."

**20 · `trap-need`** · reveal
- Screen: diagonal BD draws gray; △ABD fills teal, △CDB lavender.
- Learn: "A trapezoid isn't a parallelogram, so its triangles aren't congruent. But diagonal BD still cuts it into two triangles."
- Teach: "Watch BD split the trapezoid."

**21 · `trap-perp`** · reveal
- Screen: line BC extends dashed gray to F; DF drops from D, pink, with a right-angle mark at F; tick marks BE = DF.
- Learn: "△ABD has base AD and altitude BE. △CDB has base BC and altitude DF, on BC extended. Both join the parallel lines, so DF = BE."
- Teach: "Watch DF drop from D to line BC."

**22 · `trap-sum`** · reveal (TMT)
- Screen: `CH9.eqs` writes `αABCD = ½ · AD · BE + ½ · BC · DF`, then the TMT (habit c).
- Learn: "By the Area Postulate, αABCD = ½ · AD · BE + ½ · BC · DF. Since DF = BE, put BE in DF's place."
- Teach: "Watch BE take DF's place."

**23 · `trap-factor`** · reveal (TMT)
- Learn: "Factor out ½ · BE: αABCD = ½ · BE(AD + BC). In letters, α = ½ · h(a + b)."
- Teach: "Watch ½ · BE come out front."

**24 · `trap-thm`** · reveal
- Screen: `CH9.card` "Trapezoid Area Theorem"; `½ · 3.5 · (8 + 3) = 19.25` writes.
- Learn: "That's the Trapezoid Area Theorem: half the altitude times the sum of the bases. Here ½ · 3.5 · (8 + 3) = 19.25."
- Teach: "Read the theorem on the card."

**25 · `trap-morph`** · explore
- Screen: C becomes a handle; `CH9.readout` a (lavender), b (gold), h (pink), α (teal), with numbers.
- Learn: "Drag C. Shrink the top base to 0 and you have a triangle, ½ · h · b. Stretch it to b and you have a parallelogram, h · b."
- Teach: "Drag the white dot at C to both ends."
- Do: `CH9.handle` id `C`, `project` onto y = 1.5, x clamped to [−2, 6].
- Done: a release with a ≤ 0.1 and one with a ≥ 7.9. Counter "ends: 0 of 2".

**26 · `your-turn`** · guess · YOUR TURN
- Screen: a 6-by-4 rectangle frame (white), small gray circles at its corners for hinges; "ρ = 20".
- Learn: "This 6-by-4 frame has hinges at its corners. Push it over into a parallelogram. What happens to the area inside?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `same` "It stays the same", `less` "It gets smaller", `more` "It gets bigger"; `markWrong: true`.
- Check: right `less`; wrong `same`.
- After (right `less`): "Smaller. The sides stay 6 and 4, but the slanted side is no longer the altitude. The altitude shrinks, and so does 6 · h."
- After (`same`): "Tempting after the sliding top side, but this frame changes in a different way. The next beat shows how."
- After (`more`): "The base stays 6, and the altitude can only shrink below 4 as the frame leans. So 6 · h gets smaller."

**27 · `your-turn-why`** · reveal (morph)
- Screen: the frame leans from 90° to 50°; its altitude (pink) shrinks beside the side of 4; the α readout falls from 24 to about 18.4.
- Learn: "Sliding kept the altitude. A hinged frame keeps its sides instead, and a leaning side of 4 leaves an altitude less than 4."
- Teach: "Watch the altitude shrink as the frame leans."

**28 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the two fish return; the held options rebuild, lock and reveal; matching cells pulse together in pairs.
- Learn: "Back to the fish: each slanted cell has the same base and altitude as its rectangle, so the same area. The fish are the same size."
- Teach: "Watch matching cells pulse together."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "Parallelogram: α = base · altitude." / "Trapezoid: α = ½ · h(a + b)." / "Equal areas don't mean equal perimeters."
- Learn: "Keep these: a parallelogram's area is base · altitude, a trapezoid's is ½ · h(a + b), and equal areas don't mean equal perimeters."
- Teach: "Read the three lines on screen."

**30 · `teaser`** · scene · TEASER
- Screen: a right triangle with a square on each side, small, glowing gray against the black.
- Learn: "Next: a plan to signal Mars with a giant right triangle and the squares on its sides."
- Teach: "Next: The Pythagorean Theorem"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `size-guess` (held) | options | `[data-opt="same"]` | `[data-opt="slanted"]` |
| `para-guess` | options | `[data-opt="adbe"]` | `[data-opt="ab"]` |
| `shear-drag` | explore | `h.drag([-2,1.5],[-6,1.5])`, `h.drag([-6,1.5],[0.5,1.5])`, `h.drag([0.5,1.5],[-3,1.5])` | none |
| `perim-guess` | options | `[data-opt="grows"]` | `[data-opt="same"]` |
| `trap-guess` | options | `[data-opt="half"]` | `[data-opt="bh"]` |
| `trap-morph` | explore | `h.drag([1,1.5],[-2,1.5])`, then `h.drag([-2,1.5],[6,1.5])` | none |
| `your-turn` | options | `[data-opt="less"]` | `[data-opt="same"]` |

**Teacher's guide.**
- Big idea (about 12 minutes): a diagonal cuts a parallelogram or a trapezoid into two triangles, and adding their areas gives each shape's formula.
- Concepts and how they're covered:
  - Altitude of a quadrilateral with parallel sides, and why all such altitudes are equal: `para`, `alt-def`, `same-height`.
  - The parallelogram's area: `para-guess`…`para-thm`, then `shear-drag`.
  - Area against perimeter: `perim-guess`, `your-turn`, `your-turn-why`.
  - The trapezoid's area: `trapezoid`…`trap-thm`, then `trap-morph`.
- Examples: the two fish grids; ▱ABCD (6 by 3.5, area 21); the trapezoid (bases 8 and 3, altitude 3.5, area 19.25); the hinged 6-by-4 frame (24 down to about 18.4 at 50°).
- Where students go wrong:
  - Multiplying the two sides of a parallelogram (AB · AD).
  - Forgetting the ½ in the trapezoid formula, or using only one base.
  - Treating "same area" and "same perimeter" as the same thing.
  - Missing that DF meets BC's line outside the trapezoid.
- Background:
  - Thompson's grids: the lesson's slant keeps every cell's base and height (a shear); his real drawings also bend the grid, but the comparison of sizes rests on the same idea.
  - A shear keeps area; a hinge keeps side lengths. Shearing a rectangle and pushing over a frame look alike but change different things.
  - The trapezoid formula covers the triangle (a = 0) and the parallelogram (a = b), as `trap-morph` shows.
  - Problems to try: two parallelograms with equal perimeters need not have equal areas, and two with equal areas need not have equal perimeters. The 6-by-4 rectangle and the 5-by-5 square share a perimeter of 20 but not an area; the 6-by-4 rectangle and any slanted parallelogram with base 6 and altitude 4 share an area of 24 but not a perimeter.

### 3.5 `09-5-the-pythagorean-theorem`: The Pythagorean Theorem

**From the source.** The opening scene: early in the twentieth century many scientists thought intelligent beings might live on Mars, among them the astronomer Percival Lowell, who believed he saw canals there, perhaps dug to carry water from melting polar ice. To signal the Martians, people proposed giant figures: lanes of trees in Siberia forming a huge right triangle, or canals in the Sahara filled with water and kerosene and set alight at night. The figure thought best was a right triangle with a square on each side, the Pythagorean Theorem. The text states the theorem as c² = a² + b² and proves it with two figures, each a square. Its problems give the converse (with a proof to complete), right-or-not questions, and squares of 225 and 289 on two sides with x to find. Left out: the two proof figures (lost; rebuilt from "two squares" and the legs' labels, D16); the longer historical proofs, which go to the guide (D28).

**Arc.**
- Hook: the Mars signal and its figure, "how does the big square compare with the two small ones?" (beats 2–7; held). Resolved in `resolve` (26): they are always equal.
- Confession (`confess`, 12): measuring and dragging isn't proving.
- Your turn (`your-turn`, 24): squares of 225 and 289, the 289 on the hypotenuse; find x. Tempting wrong answer: about 22.7 = √(225 + 289), adding as if 289 were on a leg. Explained in `your-turn-why` (25).
- Takeaway (27); teaser (28): the Bermuda Triangle, next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| leg a and its square a² (no base in this lesson) | gold |
| leg b and its square b² | lavender |
| hypotenuse c and its square c² | violet |
| one copy of the right triangle, T | teal |
| Mars, the Earth, canals, letters | white; tree lanes, grid, construction gray |

Squares fill with their side's color at 0.25.

**World.**
- Mars scene: Mars a circle of radius 2.5 at (−4, 0.5) with gray patches and thin canal lines; the Earth a circle of radius 2.5 at (4.5, −0.5) with coarse continents. Frame box (−7, −3.2)–(7.5, 3.2).
- Hook triangle: C (−1.5, −1), B (1.5, −1), A (−1.5, 3); a = CB = 3, b = CA = 4, c = AB = 5. Squares outward: on CB down to y = −4; on CA left to x = −5.5; on AB through A + (4, 3) = (2.5, 6) and B + (4, 3) = (5.5, 2). Frame box (−6, −4.5)–(6, 6.5).
- `simplest`: the same triangle over a unit grid.
- `drag`: right angle fixed at C; handle B on y = −1 with a = B.x + 1.5 ∈ [2, 4.5]; handle A on x = −1.5 with b = A.y + 1 ∈ [2, 4.5]; snap 0.25. The squares follow. Frame box (−6.5, −6)–(8.5, 9).
- Proof squares: a = 2, b = 3.5, side 5.5. First square (−6, −2.75)–(−0.5, 2.75); its hole's corners (−4, −2.75), (−0.5, −0.75), (−2.5, 2.75), (−6, 0.75). Second square (0.5, −2.75)–(6, 2.75): a² at (0.5, 0.75)–(2.5, 2.75), b² at (2.5, −2.75)–(6, 0.75), rectangles (2.5, 0.75)–(6, 2.75) and (0.5, −2.75)–(2.5, 0.75), each cut by a diagonal. Stacked on narrow (first square centered (0, 3.1), second (0, −3.1)).
- `angle-drag`: C (−2, −1.5), B (2, −1.5) (a = 4); A = C + 3(cos θ, sin θ) (b = 3), θ ∈ [50°, 130°], snap 1°, starting at 90°.
- Your turn at scale 0.25: C (−1, −1), B (1, −1) (x = 8), A (−1, 2.75) (15), AB = 17. Squares: x² below CB; 225 left of CA; 289 outward through (2.75, 4.75) and (4.75, 1). Frame box (−5.2, −3.4)–(5.2, 5.2).

**Habits.**
- (a) Need → idea → do. The proof: `need` (a reason that works for all) → `idea-guess` (four copies inside a square of side a + b) → `square1` (do). The second arrangement reuses the same idea: `square2` → `subtract`. The converse: `converse` (need) → `converse-why` (idea and do: build a right triangle with the same legs).
- (b) Tint list: `['a', gold]`, `['a²', gold]`, `['b', lavender]`, `['b²', lavender]`, `['c', violet]`, `['c²', violet]`, `['T', teal]`. At most 3 per caption.
- (c) TMT steps (`CH9.eqs`):
  - `subtract`: `4T + c² = 4T + a² + b²` → `c² = a² + b²`; both 4T groups fade, c² and a² + b² close up.
  - `converse-check`: `8² + 15² = 17²` → `64 + 225 = 289`; each square becomes its number (three groups).
  - `your-turn-why`: `x² + 225 = 289` → `x² = 64`; 225 crosses the equals sign and 289 becomes 64.
- (d) Live and morphing figures:
  - `drag` (live, the claim "a² + b² = c² for every right triangle"): the learner drags the ends of the legs; the right angle stays; `CH9.readout` shows a², b², a² + b² (stacked bars) and c² (bar) with numbers.
  - `angle-drag` (live, the claim of the converse): the learner opens or closes the angle between legs 4 and 3; c² matches 25 only at 90°.
  - `square2` (morph): the same four triangles slide from the first arrangement into the second.
  - `resolve` (morph): the a² and b² bars slide into the c² bar.

**Beats.**

**2 · `mars`** · scene · HOOK
- Screen: Mars draws on: a white outline with gray patches.
- Learn: "Early in the 1900s, many scientists thought intelligent beings might live on Mars. One was the American astronomer Percival Lowell."
- Teach: "Watch Mars appear."

**3 · `canals`** · scene
- Screen: thin white lines draw across Mars from the poles.
- Learn: "Lowell believed he saw canals on Mars, dug perhaps by Martians to carry water from melting polar ice to their dry land."
- Teach: "Watch the canals draw across Mars."

**4 · `signal`** · scene
- Screen: the Earth; gray lanes of trees form a huge right triangle across northern Asia; then short flickering lines appear in North Africa.
- Learn: "To show we're here, one plan was lanes of trees in Siberia forming a giant right triangle; another, Sahara canals with burning kerosene."
- Teach: "Watch the giant triangle appear."

**5 · `figure`** · scene
- Screen: the hook triangle; a square grows outward on each side (white outlines).
- Learn: "One figure seemed best of all: a right triangle with a square built outward on each of its three sides."
- Teach: "Watch a square grow on each side."

**6 · `names`** · scene
- Screen: CB turns gold "a", CA lavender "b", AB violet "c"; each square fills with its side's color.
- Learn: "Call the legs a and b and the hypotenuse c, the side across from the right angle. Each square takes its side's color."
- Teach: "Watch a, b and c label the sides."

**7 · `compare-guess`** · guess (held)
- Learn: "Compare the big square on c with the two small squares together. Guess now; we'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `bigger` "The big square is bigger", `smaller` "The big square is smaller", `equal` "They're equal". Held (D24).
- Check: right `equal`; wrong `bigger`.

**8 · `simplest`** · scene
- Screen: a unit grid; the a² square fills cell by cell to 9, the b² square to 16; the c² square shows "5 · 5 = 25".
- Learn: "Legs 3 and 4 make half of the 5, 5, 6 triangle, so the hypotenuse is 5. The squares: 9 and 16 on the legs, 25 on c."
- Teach: "Watch the squares fill and count."

**9 · `add`** · reveal
- Screen: `9 + 16 = 25` writes; stacked bars 9 (gold) and 16 (lavender) match the 25 bar (violet).
- Learn: "And 9 + 16 = 25. For this triangle, the big square equals the two small ones together."
- Teach: "Watch the small squares' bars add up."

**10 · `drag`** · explore
- Screen: A and B become handles; `CH9.readout` rows a², b², a² + b² (stacked bars) and c² (bar), with numbers to one decimal place.
- Learn: "Change the legs, keeping the right angle. Compare a² and b² stacked together with c²."
- Teach: "Drag either white dot; try 3 shapes."
- Do: `CH9.handle` ids `A`, `B`, each projected onto its leg's line with the ranges in World.
- Done: three releases giving three different (a, b). Counter "shapes: 1 of 3".

**11 · `pythagoras`** · reveal
- Screen: `CH9.card` "The Pythagorean Theorem"; `c² = a² + b²` writes.
- Learn: "This is the Pythagorean Theorem, perhaps the most famous in all of geometry: in a right triangle, c² = a² + b²."
- Teach: "Read the theorem on the card."

**12 · `confess`** · scene · CONFESSION
- Screen: the readouts dim and fade.
- Learn: "I have to confess: measuring a few triangles isn't a proof. A small error could hide in every reading. We need a reason that covers them all."
- Teach: "Watch the readouts fade."

**13 · `need`** · scene
- Screen: four teal copies of a right triangle (legs 2 and 3.5) appear in a row.
- Learn: "One proof uses only areas we know: squares and right triangles. Its trick: four copies of the triangle, T each."
- Teach: "Watch four copies of the triangle appear."

**14 · `idea-guess`** · guess
- Screen: an empty white square frame beside the four copies.
- Learn: "Put one copy in each corner of a big square, legs along its sides. How long must the big square's side be?"
- Teach: "Tap a + b, c or 2a in the boxes below."
- Do: `W.options` `apb` "a + b", `c` "c", `twoa` "2a".
- Check: right `apb`; wrong `c`.
- After (right `apb`): "a + b. Each side holds one leg a and one leg b, end to end."
- After (`c`): "c is the hypotenuse, and it ends up inside the square. Along each side lie one a and one b: a + b."
- After (`twoa`): "Each side holds one a and one b, since neighboring corners hold different legs: a + b."

**15 · `square1`** · reveal
- Screen: the four copies slide into the first square's corners; the tilted hole outlines violet.
- Learn: "The four copies fill the corners of a square with side a + b. The hole in the middle has four sides, each the hypotenuse c."
- Teach: "Watch the copies settle into the corners."

**16 · `square1-why`** · reveal
- Screen: at one corner of the hole, the two acute angles beside it mark gray and the hole's angle marks white; they lie along one straight side.
- Learn: "Along each side, T's two acute angles add to 90° (the Right Triangle Corollary), so the hole's angle is 180° − 90° = 90°: a square, c²."
- Teach: "Watch the three angles fill a straight line."

**17 · `square2`** · reveal (morph)
- Screen: copies of the four triangles slide into the second square as two a-by-b rectangles; the a² and b² squares are left and fill gold and lavender.
- Learn: "Arrange the same four triangles in a second square of side a + b as two rectangles. What's left: a square a² and a square b²."
- Teach: "Watch the triangles slide into two rectangles."

**18 · `subtract`** · reveal (TMT)
- Screen: `CH9.eqs` writes `4T + c² = 4T + a² + b²`, then the TMT (habit c).
- Learn: "The two big squares have equal areas: 4T + c² = 4T + a² + b². Take the four triangles from each side: c² = a² + b²."
- Teach: "Watch the four triangles drop from both sides."

**19 · `angle-drag`** · explore
- Screen: legs 4 (gold) and 3 (lavender) hinged at C; the third side c (violet); `CH9.readout` a² + b² = 25 (stacked bar) and c² (bar), with numbers; the angle at C shown in degrees.
- Learn: "Now unlock the right angle. Open or close it and compare c² with a² + b² = 25. When do they match?"
- Teach: "Drag the white dot; find when the bars match."
- Do: `CH9.handle` id `A`, `project` onto the circle of radius 3 about C, θ ∈ [50°, 130°], snap 1°.
- Done: a release at least 10° from 90° and a later release at 90°. Counter "bars matched: not yet".

**20 · `converse`** · reveal
- Screen: `CH9.card` "Converse of the Pythagorean Theorem".
- Learn: "Only at 90°. That's the Converse of the Pythagorean Theorem: if c² = a² + b², then the triangle is a right triangle."
- Teach: "Read the converse on the card."

**21 · `converse-why`** · reveal
- Screen: beside a triangle with c² = a² + b², a right triangle with legs a and b builds; its hypotenuse is marked c too; tick marks pair all three sides.
- Learn: "Why: build a right triangle with the same legs. Its hypotenuse squared is a² + b² = c², so it's c too, and S.S.S. makes them congruent."
- Teach: "Watch the matching right triangle build."

**22 · `converse-guess`** · guess
- Screen: a triangle with sides labeled 8, 15 and 17.
- Learn: "A triangle has sides 8, 15 and 17. Is it a right triangle?"
- Teach: "Tap Yes, No or Can't tell in the boxes below."
- Do: `W.options` `yes` "Yes", `no` "No", `cant` "Can't tell".
- Check: right `yes`; wrong `no`.
- After (right `yes`): "Yes: 8² + 15² = 17². By the converse, the angle across from 17 is right."
- After (`no`): "Check the squares: 64 + 225 = 289, which is 17². They match, so by the converse it's a right triangle."
- After (`cant`): "The sides are enough: 64 + 225 = 289 = 17², so the converse says it's a right triangle."

**23 · `converse-check`** · reveal (TMT)
- Screen: `CH9.eqs` writes `8² + 15² = 17²`, then the TMT (habit c); a right-angle mark appears across from 17.
- Learn: "Square each side: 64 + 225 = 289. The two small squares fill the big one exactly, so the angle across from 17 is right."
- Teach: "Watch each side get squared."

**24 · `your-turn`** · guess · YOUR TURN
- Screen: the your-turn triangle; the square on CA reads 225, the square on the hypotenuse 289, the square on CB "?"; CB is labeled x.
- Learn: "The squares on two sides of this right triangle are 225 and 289, and the 289 is on the hypotenuse. How long is x?"
- Teach: "Tap 8, 22.7 or 64 in the boxes below."
- Do: `W.options` `n8` "8", `n22` "about 22.7", `n64` "64"; `markWrong: true`.
- Check: right `n8`; wrong `n22`.
- After (right `n8`): "8. The hypotenuse's square equals the other two together: x² + 225 = 289, so x² = 64 and x = 8."
- After (`n22`): "22.7 is √514, from adding 225 + 289. The next beat shows why the squares don't add here."
- After (`n64`): "64 is the third square's area, x². Its side is the root: x = √64 = 8."

**25 · `your-turn-why`** · reveal (TMT)
- Screen: the 289 square pulses violet; `CH9.eqs` writes `x² + 225 = 289`, then the TMT (habit c); `x = 8` writes.
- Learn: "Adding 225 + 289 treats 289 as a leg's square. It sits on the hypotenuse, so the others add up to it: x² + 225 = 289."
- Teach: "Watch 225 move across the equals sign."

**26 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the Mars-signal figure returns; the held options rebuild, lock and reveal; the a² and b² bars slide end to end into the c² bar.
- Learn: "Back to the signal: the big square always equals the two small ones together. Anyone who knew geometry would read it."
- Teach: "Watch the small squares fill the big one."

**27 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "Right triangle: c² = a² + b²." / "c is the hypotenuse, across from the right angle." / "If c² = a² + b², the angle across from c is right."
- Learn: "Keep these: in a right triangle, c² = a² + b², with c the hypotenuse. And if c² = a² + b², the angle across from c is right."
- Teach: "Read the three lines on screen."

**28 · `teaser`** · scene · TEASER
- Screen: a coarse ocean map; three dots join into a large triangle with no right angle.
- Learn: "Next: a triangle of ocean where ships are said to vanish. Only its three sides are known. Is that enough to find its area?"
- Teach: "Next: Heron's Theorem"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `compare-guess` (held) | options | `[data-opt="equal"]` | `[data-opt="bigger"]` |
| `drag` | explore | `h.drag([1.5,-1],[3,-1])`, `h.drag([-1.5,3],[-1.5,1.5])`, `h.drag([3,-1],[1,-1])` | none |
| `idea-guess` | options | `[data-opt="apb"]` | `[data-opt="c"]` |
| `angle-drag` | explore | `h.drag([-2,1.5],[-3.5,1.098])` (120°), then `h.drag([-3.5,1.098],[-2,1.5])` (90°) | none |
| `converse-guess` | options | `[data-opt="yes"]` | `[data-opt="no"]` |
| `your-turn` | options | `[data-opt="n8"]` | `[data-opt="n22"]` |

**Teacher's guide.**
- Big idea (about 13 minutes): the squares on a right triangle's legs together equal the square on its hypotenuse, and the reason is two arrangements of the same four triangles.
- Concepts and how they're covered:
  - The statement, by area and by lengths: `figure`, `names`, `simplest`, `add`, `drag`, `pythagoras`.
  - Evidence isn't proof: `confess`.
  - The two-square proof: `need`, `idea-guess`, `square1`, `square1-why`, `square2`, `subtract`.
  - The converse and using it: `angle-drag`, `converse`, `converse-why`, `converse-guess`, `converse-check`.
  - Which square is which: `your-turn`, `your-turn-why`.
- Examples: 3, 4, 5 (9 + 16 = 25); the proof square with legs 2 and 3.5; legs 4 and 3 hinged; 8, 15, 17 (64 + 225 = 289).
- Where students go wrong:
  - Adding the two given squares when one of them is on the hypotenuse.
  - Stopping at x² = 64 and giving 64.
  - Calling any side c, rather than the side across from the right angle.
  - Believing a few measurements prove the theorem.
  - Using the theorem itself, instead of its converse, to decide whether a triangle is right.
- Background:
  - The converse in full: build right △A′B′C′ with legs a and b; its hypotenuse c′ satisfies c′² = a² + b² = c², so c′ = c (square roots property), the triangles are congruent by S.S.S., and the angle across from c equals the right angle at C′.
  - President Garfield's proof (1876): two copies of the triangle and the isosceles right triangle between their hypotenuses make a trapezoid; ½(a + b)(a + b) = 2 · ½ab + ½c² simplifies to c² = a² + b².
  - Bhaskara's proof (twelfth century): four copies inside the square on c leave a small square of side b − a; c² = 4 · ½ab + (b − a)² = a² + b².
  - Euclid's proof splits the square on c into two rectangles, each equal to one leg's square, using pairs of triangles with equal bases and altitudes.
  - Problems to try: the hypotenuse is 2 longer than one leg and the other leg is 8 (x² + 64 = (x + 2)², so x = 15, the hypotenuse 17, area 60); one leg is three times the other and the hypotenuse is 10 (legs √10 and 3√10, area 15); the hypotenuse is twice one leg and the other leg is 12 (legs 4√3 and 12, area 24√3).
  - △LOU from the triangles lesson: 7² + 24² = 25² and 18² + 24² = 30² give its two slanted sides.

### 3.6 `09-6-herons-theorem`: Heron's Theorem

**From the source.** The opening scene: the Bermuda Triangle, the stretch of the Atlantic from Bermuda to southern Florida to Puerto Rico, where more than 50 ships and 20 planes have vanished, though many of the stories have little basis in fact. A formula for its area from its sides was proved by Heron of Alexandria in the first century AD; Archimedes is thought to have found it first, but Heron's proof survives. The text defines the semiperimeter, states Heron's Theorem, proves it with the altitude CD and the Pythagorean Theorem twice (several lines of algebra), computes the Bermuda Triangle (sides 1,000, 1,000 and 1,100 miles; about 460,000 square miles), and derives the equilateral triangle's area. Its problems give the 17, 10, 9 triangle (area 36), the right triangle 9, 12, 15, an equilateral triangle with perimeter 36, an isosceles triangle with sides 4 and 10, and the question of why no side-only formula exists for a general four-sided figure. Left out: the middle of the proof's algebra, condensed on screen and given in full in the guide (D19); the formula for four-sided figures on a circle (guide only, D22).

**Arc.**
- Hook: the Bermuda Triangle's sides and its area (beats 2–5; held). Resolved in `resolve` (31): √(1,550 · 550 · 550 · 450), about 460,000 square miles.
- Confession (`confess`, 22): the middle of the proof's algebra was skipped.
- Your turn (`your-turn`, 24): an isosceles triangle with sides 4 and 10. Tempting wrong answer: 4, 4, 10. Explained in `your-turn-why` (25): 4 + 4 < 10, and the formula asks for √(−225).
- Takeaway (32); teaser (33): a real car and its model, the next chapter.

**Colors.**

| Quantity | Color |
| --- | --- |
| side a (PB; 17 in the example; BC in the proof) | gold |
| side b (FP; 10; CA) | lavender |
| side c (FB; 9; AB) | violet |
| the altitude h (CD) | pink |
| the semiperimeter s and its bar; α | teal |
| x (BD) and c − x, the map, letters | white; the ocean coast and construction gray |

The region itself is left unfilled in this lesson, so teal belongs to s and α alone.

**World.**
- Bermuda map (1 unit = 100 miles): a coarse outline of the Florida peninsula and the east coast in gray; F (southern Florida) (−6.16, 0.2), B (Bermuda) (3.81, 4.85), P (Puerto Rico) (2.36, −5.04). FB = 1,100, FP = 1,000, PB = 1,000. Frame box (−8, −5.8)–(5.5, 5.6).
- Example triangle (scale 0.4): the side of 17 from (−3.4, −1.5) to (3.4, −1.5); apex (−0.224, 0.194), so the left side is 9 and the right side 10; its altitude is 4.235, area 36.
- Right triangle 9, 12, 15 at scale 0.3: right angle at (−1.8, −1.8), legs to (0.9, −1.8) and (−1.8, 1.8).
- Live triangle: B (−3, −2), A (3, −2) fixed (c = 6); handle C starts at (−0.8, 2.2) and stays in the box x ∈ [−5, 5], y ∈ [0.3, 3.5]. Frame box (−5.5, −2.6)–(5.5, 4).
- Proof triangle: B (−3, −2), A (3, −2), C (−0.8, 2.2), D (−0.8, −2). c = 6, h = 4.2, x = 2.2, c − x = 3.8.
- Your turn at scale 0.3: the 4, 10, 10 triangle on a base of 4; the failed 4, 4, 10 as a base of 10 with two arcs of radius 4 that don't meet.
- Equilateral example: side 12 at scale 0.35, centered.

**Habits.**
- (a) Need → idea → do. The formula's use: `sss-guess` (need: do three sides settle the area?) → `semiperimeter`, `s-minus` (idea: s and the gaps s − a, s − b, s − c) → `example-guess` (do). The proof: `proof-need` (h from the sides) → `proof-idea` (the Pythagorean Theorem twice) → `proof-x` (do); the rest of the proof follows in `proof-diff`…`proof-end`.
- (b) Tint list: `['a', gold]`, `['b', lavender]`, `['c', violet]`, `['h', pink]`, `['s', teal]`, `['α', teal]`; scoped numbers `['17', gold, 'semiperimeter'…'example-guess']`, `['10', lavender, …]`, `['9', violet, …]`. At most 3 per caption; x stays white.
- (c) TMT steps (`CH9.eqs`):
  - `example-guess` (on reveal): `√(s(s − a)(s − b)(s − c))` → `√(18 · 1 · 8 · 9)`; the four numbers fly from the bars of `s-minus` (`extra`). `= √1,296 = 36` writes.
  - `check-right`: `√2,916` → `54`; then `½ · 9 · 12 = 54` writes beside it.
  - `proof-s`: `4c²h² = (b + c − a)(a + b − c)(a + c − b)(a + b + c)` → `4c²h² = 2(s − a) · 2(s − c) · 2(s − b) · 2s`; each factor is replaced as a group, flying from the small table `a + b + c = 2s, …` (four groups, the one step that changes more than three; D19).
  - `proof-end`: `4c²h² = 16 · s(s − a)(s − b)(s − c)` → `(½ · c · h)² = s(s − a)(s − b)(s − c)`; 4 and 16 fade, c and h gather under the square.
  - `equilateral`: `√(s(s − a)(s − b)(s − c))` → `√(3a/2 · a/2 · a/2 · a/2)`; the factors fly from `s = 3a/2` and `s − a = a/2`. `= √(3a⁴/16)` writes.
  - `equi-corollary`: `√(3a⁴/16)` → `(a²/4)√3`; a⁴/16 leaves the root as a²/4.
  - `equi-example`: `(a²/4)√3` → `(12²/4)√3`; 12 flies from the side's label. `= 36√3 ≈ 62.4` writes.
  - `resolve`: `√(s(s − a)(s − b)(s − c))` → `√(1,550 · 550 · 550 · 450)`; the numbers fly from the map's s and side gaps. `≈ 459,341` writes, then "about 460,000".
- (d) Live and morphing figures:
  - `live` (live, the claim "Heron's value is the area"): the learner drags C; `CH9.readout` shows a, b, c, s, Heron's value and ½ · c · h, which always match.
  - `flat` (morph): C slides down onto AB; s − c shrinks to 0 and so does the area.
  - `semiperimeter`, `s-minus` (morph): the three sides straighten into one bar, fold in half, and each side is cut from s.
  - `proof-diff` (morph): a square with a corner square removed slides into a rectangle.
  - `your-turn-why` (morph): the two short sides swing and fail to meet over 10.
  - `four-sides` (morph): the hinged 6-by-4 frame from the parallelograms lesson leans again.

**Beats.**

**2 · `bermuda`** · scene · HOOK
- Screen: the coast draws on in gray; three dots (southern Florida, Bermuda, Puerto Rico) join into a white triangle.
- Learn: "The Bermuda Triangle is a stretch of the Atlantic Ocean with corners at Bermuda, southern Florida and Puerto Rico."
- Teach: "Watch the triangle draw across the ocean."

**3 · `legend`** · scene
- Screen: a small ship outline crosses the triangle and fades.
- Learn: "More than 50 ships and 20 planes are said to have vanished there, though many of the stories have little basis in fact."
- Teach: "Watch the ship fade from the map."

**4 · `sides`** · scene
- Screen: side labels write: FB 1,100 mi (violet), FP 1,000 mi (lavender), PB 1,000 mi (gold).
- Learn: "Its sides are about 1,000, 1,000 and 1,100 miles long. But no altitude is marked anywhere on the map."
- Teach: "Watch the three side lengths appear."

**5 · `size-guess`** · guess (held)
- Learn: "How many square miles does the Bermuda Triangle cover? Guess now; we'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `n3100` "3,100 sq mi", `n460k` "About 460,000 sq mi", `n1100k` "1,100,000 sq mi". Held (D24).
- Check: right `n460k`; wrong `n1100k`.

**6 · `sss-guess`** · guess
- Screen: a triangle and a copy of it turned elsewhere, both with sides labeled a, b, c.
- Learn: "Every area formula so far needs an altitude, and we only know sides. Can two triangles with the same three sides have different areas?"
- Teach: "Tap Yes or No in the boxes below."
- Do: `W.options` `yes` "Yes", `no` "No".
- Check: right `no`; wrong `yes`.
- After (right `no`): "No. Same three sides make them congruent, by S.S.S., and congruent triangles have equal areas. The sides settle it."
- After (`yes`): "Same three sides make the triangles congruent, by S.S.S., and the Area Postulate gives them equal areas. The sides settle it."

**7 · `heron`** · scene
- Screen: "Heron of Alexandria · 1st century AD" writes in white.
- Learn: "Heron of Alexandria proved a formula from the sides alone, in the first century AD. Archimedes probably found it first, but Heron's proof survives."
- Teach: "Read the name and the date."

**8 · `semiperimeter`** · reveal (morph)
- Screen: the triangle 17, 10, 9; its sides straighten into one bar of 36 (gold, lavender, violet), which folds in half into a teal bar s = 18.
- Learn: "The formula uses the semiperimeter s, half the perimeter: s = (a + b + c)/2. For sides 17, 10 and 9, s = 36/2 = 18."
- Teach: "Watch the sides line up and fold in half."

**9 · `s-minus`** · reveal (morph)
- Screen: under the s bar, each side's bar is laid against s; the leftovers glow: 1, 8, 9.
- Learn: "It also uses how far s reaches past each side: s − a = 18 − 17 = 1, s − b = 8 and s − c = 9."
- Teach: "Watch each side cut from s."

**10 · `theorem`** · reveal
- Screen: `CH9.card` "Heron's Theorem".
- Learn: "Heron's Theorem: a triangle with sides a, b, c and semiperimeter s has area √(s(s − a)(s − b)(s − c))."
- Teach: "Read the theorem on the card."

**11 · `example-guess`** · guess
- Learn: "Use it on the 17, 10, 9 triangle. What is its area?"
- Teach: "Tap 18, 36 or 1,296 in the boxes below."
- Do: `W.options` `n18` "18", `n36` "36", `n1296` "1,296".
- Check: right `n36`; wrong `n1296`.
- After (right `n36`): "36: √(18 · 1 · 8 · 9) = √1,296 = 36."
- After (`n1296`): "1,296 is the product under the root. The area is its square root: √1,296 = 36."
- After (`n18`): "18 is s, the semiperimeter. Multiply 18 · 1 · 8 · 9 = 1,296, then take the root: 36."
- On reveal: TMT (habit c).

**12 · `check-right`** · reveal (TMT)
- Screen: the 9, 12, 15 right triangle; `CH9.eqs` writes `s = 18`, `√(18 · 9 · 6 · 3) = √2,916`, then the TMT; `½ · 9 · 12 = 54` writes beside it.
- Learn: "Check it on the right triangle 9, 12, 15: s = 18, and √(18 · 9 · 6 · 3) = √2,916 = 54, the same as ½ · 9 · 12."
- Teach: "Watch both formulas give 54."

**13 · `live`** · explore
- Screen: the live triangle; C is a handle; the altitude h (pink) follows; `CH9.readout` rows a, b, c, s, "Heron" and "½ · c · h", with numbers.
- Learn: "Drag C anywhere. Heron's value, from the sides alone, always matches ½ · c · h, from a base and its altitude."
- Teach: "Drag the white dot at C; try 3 spots."
- Do: `CH9.handle` id `C`, bounds as in World.
- Done: three releases at least 1 unit apart. Counter "spots: 1 of 3".

**14 · `flat`** · reveal (morph)
- Screen: C slides down onto AB; the s − c row falls to 0, the area rows to 0.
- Learn: "Squash C onto AB: now a + b = c, so s − c = 0 and the area is 0, like the flat 5, 5, 10 \"triangle\"."
- Teach: "Watch C flatten onto AB."

**15 · `proof-need`** · scene
- Screen: the proof triangle; CD drops to AB (pink, "h") with a right-angle mark; BD labeled x, DA labeled c − x.
- Learn: "Why does it work? Drop altitude CD = h onto AB. Then α = ½ · c · h, and we need h in terms of the sides. Call BD = x."
- Teach: "Watch CD drop onto AB."

**16 · `proof-idea`** · reveal
- Screen: △CBD and △CAD pulse in turn; `CH9.eqs` writes `h² + x² = a²` and `h² + (c − x)² = b²`.
- Learn: "Two right triangles share h. The Pythagorean Theorem in each gives h² + x² = a² and h² + (c − x)² = b²."
- Teach: "Watch one equation for each right triangle."

**17 · `proof-x`** · reveal
- Screen: the two lines fade into `x = (a² − b² + c²)/2c` (a plain fade, not a TMT).
- Learn: "Subtract one equation from the other and h² cancels. Solving for x gives x = (a² − b² + c²)/2c, from the sides alone."
- Teach: "Watch h² cancel and x appear."

**18 · `proof-diff`** · reveal (morph)
- Screen: a square of side a with a square of side x cut from its corner; the L-shaped rest slides into an (a − x)-by-(a + x) rectangle.
- Learn: "Then h² = a² − x². A square minus a smaller square rearranges into a rectangle: a² − x² = (a − x)(a + x)."
- Teach: "Watch the L-shape slide into a rectangle."

**19 · `proof-four`** · reveal
- Screen: `CH9.eqs` writes `4c²h² = (b + c − a)(a + b − c)(a + c − b)(a + b + c)`.
- Learn: "Put in x and use that trick twice more. After the algebra: 4c²h² = (b + c − a)(a + b − c)(a + c − b)(a + b + c)."
- Teach: "Watch the four factors appear."

**20 · `proof-s`** · reveal (TMT)
- Screen: a small table writes `a + b + c = 2s`, `b + c − a = 2(s − a)`, `a + b − c = 2(s − c)`, `a + c − b = 2(s − b)`; then the TMT (habit c).
- Learn: "Since a + b + c = 2s, each factor is twice something: b + c − a = 2s − 2a = 2(s − a), and so on."
- Teach: "Watch each factor become 2(s − ·)."

**21 · `proof-end`** · reveal (TMT)
- Screen: `= 16 · s(s − a)(s − b)(s − c)` writes; then the TMT (habit c).
- Learn: "The four 2s make 16. Divide by 16: (½ · c · h)² = s(s − a)(s − b)(s − c). Take the root, and ½ · c · h is the area."
- Teach: "Watch 16 divide away."

**22 · `confess`** · scene · CONFESSION
- Screen: the proof's lines stack small, with a gap marked "…" between `proof-x` and `proof-four`.
- Learn: "I have to confess: I skipped the middle of that algebra, about a page of it. What you saw is its outline, step by step."
- Teach: "Look over the proof's outline."

**23 · `triangle-ineq`** · reveal
- Screen: the live triangle; the bars b + c and a side by side; b + c is longer.
- Learn: "Why is s − a never negative? By the Triangle Inequality Theorem, b + c > a, so 2(s − a) = b + c − a > 0."
- Teach: "Watch b + c outlast a."

**24 · `your-turn`** · guess · YOUR TURN
- Screen: "isosceles; sides 4 and 10" in white.
- Learn: "An isosceles triangle has two sides with lengths 4 and 10. Which three sides does it have?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `t4410` "4, 4, 10", `t41010` "4, 10, 10", `either` "Either one"; `markWrong: true`.
- Check: right `t41010`; wrong `t4410`.
- After (right `t41010`): "4, 10, 10. Its area is √(12 · 8 · 2 · 2) = √384, about 19.6."
- After (`t4410`): "4, 4, 10 is tempting, but watch what happens when we try to build it."
- After (`either`): "Not either: 4, 4, 10 can't be built, since 4 + 4 < 10. Only 4, 10, 10 works, with area √384, about 19.6."

**25 · `your-turn-why`** · reveal (morph)
- Screen: on a base of 10, two sides of 4 swing up and fail to meet; `s = 9`, `√(9 · 5 · 5 · (−1)) = √(−225)` writes; then 4, 10, 10 builds.
- Learn: "Sides 4 and 4 can't meet across 10, since 4 + 4 < 10. Heron's formula agrees: s − 10 = −1, and it asks for √(−225)."
- Teach: "Watch the short sides fail to meet."

**26 · `root-rule`** · reveal
- Screen: `√(16 · 9) = √144 = 12` and `√16 · √9 = 4 · 3 = 12` write one above the other.
- Learn: "A root of a product is the product of the roots: √(16 · 9) = √144 = 12, and √16 · √9 = 4 · 3 = 12."
- Teach: "Watch both lines come to 12."

**27 · `equilateral`** · reveal (TMT)
- Screen: an equilateral triangle with sides a (gold); `s = 3a/2` and `s − a = a/2` write; the TMT (habit c).
- Learn: "For an equilateral triangle with side a, s = 3a/2 and each gap is a/2. So the area is √(3a/2 · a/2 · a/2 · a/2) = √(3a⁴/16)."
- Teach: "Watch the factors fly into the formula."

**28 · `equi-corollary`** · reveal (TMT)
- Screen: the TMT (habit c); `CH9.card` "Equilateral Triangle Area Corollary".
- Learn: "Split the root: √(a⁴/16) = a²/4. So the area is (a²/4)√3, the Equilateral Triangle Area Corollary."
- Teach: "Watch a⁴/16 leave the root as a²/4."

**29 · `equi-example`** · reveal (TMT)
- Screen: an equilateral triangle with "ρ = 36"; each side labels 12; the TMT (habit c).
- Learn: "An equilateral triangle with perimeter 36 has sides of 12, so its area is (144/4)√3 = 36√3, about 62.4."
- Teach: "Watch 12 take a's place."

**30 · `four-sides`** · guess
- Screen: the hinged 6-by-4 frame from the parallelograms lesson.
- Learn: "Could there be a formula like Heron's for four-sided figures, from their four sides alone?"
- Teach: "Tap Yes or No in the boxes below."
- Do: `W.options` `yes` "Yes", `no` "No".
- Check: right `no`; wrong `yes`.
- After (right `no`): "No. A four-sided frame flexes: the same four sides enclose a rectangle or a thin parallelogram, so the sides can't settle the area."
- After (`yes`): "Watch the frame: the same four sides lean from a rectangle to a thin parallelogram, so the sides alone can't settle the area."
- On reveal: the frame leans from 90° to 30° and back.

**31 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the Bermuda map returns; `s = 3,100/2 = 1,550` writes; the TMT (habit c); the held options rebuild, lock and reveal.
- Learn: "Back to the Bermuda Triangle: s = 3,100/2 = 1,550, and √(1,550 · 550 · 550 · 450) is about 460,000 square miles."
- Teach: "Watch the sides fly into Heron's formula."
- After (right `n460k`): "About 460,000 square miles, from three sides and nothing else."
- After (`n3100`): "3,100 miles is the perimeter, a length. The area is about 460,000 square miles."
- After (`n1100k`): "1,000 · 1,100 multiplies two sides, but a side isn't an altitude and the ½ is missing. It's about 460,000."

**32 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "s = (a + b + c)/2." / "α = √(s(s − a)(s − b)(s − c))." / "Equilateral: α = (a²/4)√3."
- Learn: "Keep these: three sides settle a triangle's area, √(s(s − a)(s − b)(s − c)), and an equilateral triangle's is (a²/4)√3."
- Teach: "Read the three lines on screen."

**33 · `teaser`** · scene · TEASER
- Screen: two car outlines of the same shape, one large, one small, side by side; the large one labeled 200 cm wide and 560 cm long, the small one 10 cm wide and "?" long.
- Learn: "Next chapter: a car 200 cm wide and 560 cm long, and a model of it 10 cm wide. How long must the model be to look right?"
- Teach: "Next: Ratio and Proportion"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `size-guess` (held) | options | `[data-opt="n460k"]` | `[data-opt="n1100k"]` |
| `sss-guess` | options | `[data-opt="no"]` | `[data-opt="yes"]` |
| `example-guess` | options | `[data-opt="n36"]` | `[data-opt="n1296"]` |
| `live` | explore | `h.drag([-0.8,2.2],[2.5,1.2])`, `h.drag([2.5,1.2],[-4,3])`, `h.drag([-4,3],[0,0.6])` | none |
| `your-turn` | options | `[data-opt="t41010"]` | `[data-opt="t4410"]` |
| `four-sides` | options | `[data-opt="no"]` | `[data-opt="yes"]` |

**Teacher's guide.**
- Big idea (about 14 minutes): three sides fix a triangle, so they fix its area, and Heron's formula computes it without any altitude.
- Concepts and how they're covered:
  - Why sides are enough: `sss-guess`.
  - Semiperimeter and the gaps s − a, s − b, s − c: `semiperimeter`, `s-minus`.
  - Using the formula: `theorem`, `example-guess`, `check-right`, `live`, `flat`.
  - The proof's outline: `proof-need`…`proof-end`, with `confess`.
  - Why the root is never of a negative number: `triangle-ineq`, `your-turn`, `your-turn-why`.
  - The product rule for roots and the equilateral corollary: `root-rule`, `equilateral`, `equi-corollary`, `equi-example`.
  - Four sides aren't enough: `four-sides`.
- Examples: the Bermuda Triangle (about 460,000 sq mi); 17, 10, 9 (36); 9, 12, 15 (54); 4, 10, 10 (√384, about 19.6); equilateral with perimeter 36 (36√3, about 62.4).
- Where students go wrong:
  - Using the perimeter instead of the semiperimeter.
  - Forgetting the square root.
  - Picking 4, 4, 10 for the isosceles triangle.
  - Taking a slanted side as the altitude.
- Background, the full proof:
  - h² + x² = a², so h² = a² − x²; and h² + (c − x)² = b², so h² = b² − c² + 2cx − x².
  - Setting them equal: a² − x² = b² − c² + 2cx − x², so a² = b² − c² + 2cx and x = (a² − b² + c²)/2c.
  - h² = (a − x)(a + x) = [(2ac − a² + b² − c²)/2c] · [(2ac + a² − b² + c²)/2c], so 4c²h² = (2ac − a² + b² − c²)(2ac + a² − b² + c²).
  - = [b² − (a − c)²][(a + c)² − b²] = (b − a + c)(b + a − c)(a + c − b)(a + c + b).
  - With a + b + c = 2s: b + c − a = 2(s − a), a + c − b = 2(s − b), a + b − c = 2(s − c), so 4c²h² = 16s(s − a)(s − b)(s − c), c²h² = 4s(s − a)(s − b)(s − c), and ½ · c · h = √(s(s − a)(s − b)(s − c)).
- Background, four sides: a four-sided figure whose corners lie on a circle has area √((s − a)(s − b)(s − c)(s − d)), found by Brahmagupta in the seventh century; letting d shrink to 0 turns it into Heron's formula (with s − d = s). A general four-sided figure has no such formula, because a hinged four-sided frame flexes.

---

## 4. Shared widgets needed

Only what two or more Chapter 9 lessons use and the shared code lacks. Everything lives in one new file, `lessons/shared/src/ch9.js`, which defines one global, `window.CH9`.

**Reused, not rebuilt.** Segments, tick marks and vertex names come from `CH5.seg`, `CH5.ticks` and `CH5.tri`. Compass constructions (9.3 your turn, 9.6 your turn) use `CH5.build`. Right-angle and angle marks use `AN.arc` (`right: 'auto'`). Guesses use `W.options`, text fitting uses `W.measure`, and rewrites use `E.TransformMatchingTex`. One-lesson line art (the map, the court, the yacht, the fish, Mars and the Earth, the ring, the Bermuda coast, the cars) stays in each lesson's `src/figures.js`.

**Why each piece is new.**
- `E.Poly` draws an outline but has no filled region that can show itself, report its area, or move rigidly: `CH9.region`.
- Nothing draws unit squares that fill, count halves, or shear: `CH9.grid`.
- `CH5.seg` has no perpendicular foot or dashed extension: `CH9.altitude`.
- `W.dragPoint` has bounds only, with no projection onto a line or circle, no snap and no record of releases: `CH9.handle`.
- `AN`'s readout is for one fan's angles only; `W.measure` measures text and isn't a live display: `CH9.readout`.
- `W.proof` is a statement-and-reason table; no HUD column rewrites one line in place with a TMT: `CH9.eqs`.
- The opening quote is the only card on the HUD: `CH9.card`.

### 4.1 File, loading and contract

- `lessons/shared/src/ch9.js` is an IIFE like `ch5.js`: `(function (root) { const CH9 = {}; … root.CH9 = CH9; if (typeof module !== 'undefined' && module.exports) module.exports = CH9; })(this)`. Its header comment carries the FINAL API below. In Node only the pure helpers (4.2) are used; the figure builders are defined but never called there.
- Load order: `'src/ch9.js'` goes right after `'src/ch5.js'` in both `SHARED_SCRIPTS` and `GUIDE_SCRIPTS` in `lessons/shared/build.mjs`, and in the expected order in `test/build.test.mjs`, giving `… 'angles.js', 'ch5.js', 'ch9.js', 'quote.js', …`. Lesson configs never list it.
- Dependencies: only what this checkout already has: `E` (engine.js), `W` (widgets.js, options.js), `AN` (angles.js), `NL.fmt` (numberline.js), `CH5` (ch5.js) and `G` (geom.js). If another chapter's shared file (such as a `CH7` polygon helper) lands first, CH9 still ships exactly as specified and doesn't call it.
- Contract (the same as CH5's):
  - World units, y up. A point argument is `[x, y]` or a function returning one; mobs built from function points re-read them every frame.
  - Every method that animates returns an engine Anim whose `finish()` sets the exact final state, so instant mode and rebuilds land on the same picture. A `hide()` made before its mobs are on stage still removes them when it runs.
  - Default colors are white `#FFFFFF` and gray `#888888`; the lesson passes every quantity color. CH9 never picks yellow, blue, green or red itself. The one exception is `readout.mark(id)`, which uses the truth blue `#58C4DD` for its frame.
  - Every object has `mobs` (an array) and `region(pad)` → `[x0, y0, x1, y1]` in world units. HUD objects (`readout`, `eqs`, `card`) also have `inset()` → `{ right }`, `{ top }` or `{ bottom }` in px, for `ctx.frame(region, { insets })`.
  - Sizes in px are CSS px × `scene.uiScale`. KaTeX labels go through `E.Label`.

### 4.2 Pure helpers (Node and browser)

- `CH9.area(pts)` → number. The shoelace area of the polygon `pts` (an array of points, any orientation), always ≥ 0.
- `CH9.foot(p, a, b)` → `{ p, t, inside, d }`. The foot of the perpendicular from `p` to line `ab`: `p` is the foot point; `t` its fraction along a→b; `inside` is true when 0 ≤ t ≤ 1 (with a 1e-9 tolerance); `d` the distance from `p` to the line.
- `CH9.heron(a, b, c)` → `{ s, f, area2, area, kind }`. Here `s = (a + b + c)/2`; `f = [s, s − a, s − b, s − c]`; `area2 = s(s − a)(s − b)(s − c)`; `area = √area2` when `area2 ≥ −1e-9` (clamped to 0), else `NaN`; and `kind = CH5.kind(a, b, c)`.
- `CH9.num(v, { dp = 1, tex = false })` → string. Rounds to `dp` places, drops trailing zeros and a bare point, groups thousands with commas (`{,}` when `tex`), and writes negatives with a true minus `−`.

Tests (`lessons/shared/test/ch9.test.mjs`, Node):

| Call | Expect |
| --- | --- |
| `area([[0,0],[1,0],[1,1],[0,1]])` | 1 |
| `area` of the 8-by-5 rectangle | 40 |
| `area([[0,0],[4,0],[0,3]])`, and the same reversed | 6 both |
| `area` of three collinear points | 0 |
| `foot([-0.8,2.5],[-3.5,-2],[3.5,-2])` | p [−0.8, −2], t ≈ 0.3857, inside, d 4.5 |
| `foot([3.5,2],[-3,-2],[1.5,-2])` | p [3.5, −2], t ≈ 1.4444, not inside, d 4 |
| `heron(17,10,9)` | s 18, f [18, 1, 8, 9], area 36 |
| `heron(9,12,15)` | 54 |
| `heron(1000,1000,1100)` | s 1550, area ≈ 459340.8 |
| `heron(5,5,6)`, `heron(5,5,8)` | 12, 12 |
| `heron(5,5,10)` | area 0, kind 'flat' |
| `heron(4,4,10)` | area2 −225, area NaN, kind 'none' |
| `heron(4,10,10)` | ≈ 19.596 |
| `heron(12,12,12)` | ≈ 62.354 |
| `num(459340.8, { dp: 0 })` | '459,341' |
| `num(12.0)`, `num(56.25, { dp: 2 })`, `num(1296)` | '12', '56.25', '1,296' |
| `num(3780, { tex: true })`, `num(-1)` | '3{,}780', '−1' |

### 4.3 `CH9.region(scene, pts, opts)`: a filled polygonal region

- `pts`: an array of points (or a function returning one, re-read every frame).
- `opts`: `{ id, color = '#FFFFFF', fill = color, fillOpacity = 0.25, width = 2, dash, z = 5, label = '' | KaTeX | 'area', labelColor = color, labelAt (a point; default the centroid), size = 18, dp = 1 }`. `label: 'area'` shows the live `CH9.num(area)`.
- Returns:
  - `pts()`, `area()`, `centroid()`.
  - `show({ runTime = 1 })` Anim: the outline draws on, then the fill fades in.
  - `hide()` Anim.
  - `fill(color, { opacity, runTime = 0.6 })` Anim: changes the fill color and/or opacity.
  - `flash()` Anim: doubles the fill opacity and returns.
  - `set({ color, fill, fillOpacity, width, dash, label })`: instant.
  - `moveTo(pts2, { runTime = 1 })` Anim: each vertex moves straight to its partner; the same vertex count is required.
  - `isometry({ shift = [0,0], turn = 0, about = centroid, flip = null | [p, q] }, { runTime = 1.2 })` Anim: a rigid motion in the order flip, then turn about `about`, then shift. A flip moves every point perpendicular to line pq, crossing it, so the figure visibly folds over. Shape and area are kept at every frame.
  - `copy({ color, fill, fillOpacity, z })` → a new region at the same place, not yet shown.
  - `region(pad = 0.3)`, `mobs`.

### 4.4 `CH9.grid(scene, origin, u, v, nu, nv, opts)`: unit cells that fill and count

- `origin`: a point. `u` and `v`: cell edge vectors (`[1,0]` and `[0,1]` for unit squares). `nu` and `nv`: cell counts. A fractional count (7.5) makes the last column or row half cells, and the corner a quarter cell.
- `opts`: `{ color = '#888888', width = 1, fill = '#5CD0B3', fillOpacity = 0.3, z = 3, counter = null | { at, size = 20, color, place: 'hud' | 'world' }, order = 'row' | 'cell' }`.
- Returns:
  - `cells()` → `[{ i, j, pts, frac }]`, where `frac` is 1, 0.5 or 0.25.
  - `showLines({ runTime = 1 })` Anim.
  - `fill({ upTo = all, by = 'row' | 'cell', lag = 0.08, runTime })` Anim: fills cells in order. The counter climbs by each cell's `frac`, or by a whole row at once when `by: 'row'`, showing 8, 16, 24, ….
  - `unfill()` Anim; `count()` → the filled total.
  - `set({ nu, nv, upTo })`: instant (`drag-rect` calls it every frame).
  - `morph({ u, v, origin }, { runTime = 1.5 })` Anim: every line and cell moves to the new vectors (the fish shear). Things drawn in grid coordinates through `grid.at(s, t)` follow.
  - `at(s, t)` → `origin + s·u + t·v`.
  - `highlight(i, j, { color })` Anim: one cell pulses.
  - `region(pad = 0.2)`, `mobs`.

### 4.5 `CH9.altitude(scene, from, a, b, opts)`: the perpendicular from a point to a line

- `from`, `a`, `b`: points (functions allowed; a live figure passes functions). The base is line ab.
- `opts`: `{ color = '#FFFFFF', width = 2.5, ext = true, extColor = '#888888', extDash = '6 5', right = true, foot = null | { name, dot = false, nameDeg }, label = '' | KaTeX | 'length', labelColor = color, dp = 1, unit = '', size = 17 }`.
  - When `ext` is on and the foot falls outside segment ab, a dashed gray extension runs from the nearer endpoint to the foot.
  - `right` adds an `AN.arc` right-angle mark at the foot, on the side away from `from`.
- Returns:
  - `foot()` → `CH9.foot(from, a, b)`; `len()`; `inside()`.
  - `seg` (the altitude, a `CH5.seg`) and `ext` (the extension, null when not needed).
  - `show({ runTime = 1 })` Anim: the extension draws first, then the altitude drops from `from`, then the mark and the foot's name appear.
  - `hide()` Anim; `set({ color, label })`.
  - `region(pad = 0.3)`, `mobs`.
  - With function points, the foot, the extension (appearing and vanishing as the foot crosses an endpoint) and the mark update every frame.

### 4.6 `CH9.handle(scene, p0, opts)`: a white drag handle with projection, snap and releases

- Looks like `W.dragPoint`: a white dot, a focus ring and a 26 px hit circle. It keeps the `W.base` contract: `draft`, `value`, `p()`, `setDraft(q)`, `on(fn)`, `onChange`, `lock()`, `destroy()`, `mobs`.
- `opts`: `{ id (required; becomes data-handle="<id>"), label (required; the aria-label, such as "Drag B along the dashed line"), project = (q) => q, bounds = [x0, y0, x1, y1], snap = 0 | number | (q) => q, keyStep = 0.25, onRelease, valueText = (q) => string }`.
- `setDraft(q)` applies, in order: bounds clamp, then `project`, then snap, then bounds clamp again. It then moves the dot and emits. A projection onto a line or circle is written by the lesson (for example `q => [clamp(q[0], -7, 1), 1.5]`). Two small helpers cover the common cases:
  - `CH9.onLine(a, b, { t0, t1 })` → a `project` function, clamped to the fraction range.
  - `CH9.onCircle(c, r, { from, to })` → a `project` function, clamped to the heading range in degrees.
- `releases` is an array of every released value, in order, for Done rules (`releases.length >= 3`, spreads, "reached a ≤ 0.1"). `lastRelease()` returns the latest.
- Keyboard: `role="slider"`, `tabindex=0`, `aria-valuetext` from `valueText`. Arrow keys move by `keyStep` in world units (Shift ×4) before projection and snap; each key press counts as a release.
- Checker: `h.drag(from, to)` in world coordinates from the handle's position works unchanged; `[data-handle="<id>"]` lets `h.dragSel` find it.

### 4.7 `CH9.readout(scene, rows, opts)`: live values and bars on the HUD

- `rows`: `[{ id, tex, value: () => number, color = '#FFFFFF', dp = 1, unit = '', text = true, bar = false | { max }, stack = null | rowId }]`.
  - `tex` is the row's KaTeX name, such as `\alpha\triangle ABC`.
  - `text: false` hides the number (9.1's bars without numbers).
  - `bar.max` sets the full bar length.
  - `stack: 'x'` draws this row's bar end to end after row x's, on x's line (a² then b² in 9.5; α△ABC then α△ADC in 9.1).
- `opts`: `{ place = 'right' | 'top' | 'bottom' (default 'right' on wide stages, 'top' below 700 px), size = 17, title = '' , width }`.
- Values update every frame through updaters, never on a timer. Numbers sit in a fixed-width column so they don't jitter, formatted by `CH9.num`.
- Returns:
  - `show()` Anim; `hide()` Anim.
  - `flash(id)` Anim.
  - `mark(id)`: a truth-blue frame around a row; `unmark(id)`.
  - `value(id)` → the current number; `rect(id)` → the HUD px box.
  - `inset()`, `mobs`.

### 4.8 `CH9.eqs(scene, opts)`: a HUD column of equation lines

- `opts`: `{ place = 'right' | 'top' (default 'right' at 700 px and wider, 'top' below), width (px; default 42 % of the stage on 'right', full width on 'top'), size = 20 (17 below 700 px), gap = 10, align = 'left' | 'center', maxNarrow = 4 }`. On a narrow stage, lines beyond `maxNarrow` fade out from the top, the oldest first.
- Returns:
  - `add(tex, { id, color })` → `{ label, anim }`. The line writes in (`E.Write`) below the last one; `anim` is its Anim.
  - `line(id)` → the `E.Label`, for `extra` and `key` in other TMTs (a line can fly into a figure label and back).
  - `replace(id, tex, { extra = [], key = [], runTime = 1.2 })` Anim: a `TransformMatchingTex` from the line to the new TeX at the same spot. `extra` lists other labels (figure labels, other lines) whose glyphs fly in; `key` pairs fragments as in the engine. The line keeps its id.
  - `remove(id)` Anim; `clear()` Anim.
  - `rows()` → the ids in order; `inset()`, `mobs`.

### 4.9 `CH9.card(scene, { name, text }, opts)`: a statement card

- `name`: at most 48 characters, shown bold. `text`: at most 240 characters, plain text with `$…$` KaTeX. Longer values throw, like `W.sorter`'s limits.
- `opts`: `{ place = 'top' | 'bottom' | 'right' (default 'top'), width (px; default min(560, stage − 32)), size = 17, frame = '#888888' }`.
- Returns:
  - `show()` Anim: the frame draws, then the name and the text write.
  - `hide()` Anim; `flash()` Anim.
  - `highlight(phrase, color)` Anim: tints one phrase of the text, for example "(a)" or "congruent".
  - `inset()`, `mobs`.

### 4.10 Events and instant replay

- Events: only `CH9.handle` takes pointer or keyboard input. It emits through `on(fn)` and `onChange` on every move and calls `onRelease(value)` on every release. `region`, `grid`, `altitude`, `readout`, `eqs` and `card` take no input and emit nothing.
- Instant mode (`ctx.rebuilding`, or the player's instant replay): every Anim above has a `finish()` that puts the mobs in their end state. For `grid.fill` that includes the counter's final number; for `eqs.replace`, the new TeX with no glyph left in flight; for `region.isometry` and `moveTo`, the final vertices; for `altitude.show`, the extension, segment and mark all present.
- Rebuilding an explore: the lesson restores the handle with `handle.setDraft(saved)` (which updates every dependent figure and readout in the same frame), then `lock()`. `releases` is not restored; the Done rule reads the saved state from `ctx.store` instead.

### 4.11 Tests

- `lessons/shared/test/ch9.test.mjs`: the Node table in 4.2.
- `lessons/shared/test/ch9-ui.test.mjs`, in a browser on a new fixture `lessons/shared/test/fixture-ch9` (one lesson with a beat per builder, as `fixture-ch5`):
  - For each builder's Anims, playing and calling `finish()` give the same final state (vertex lists, fill opacities, label text, counter value).
  - `grid.fill` on 7.5 × 7.5 counts 56.25, and on 8 × 5 by row shows 8, 16, 24, 32, 40.
  - `region.isometry` keeps `area()` within 1e-9 at every sampled frame, and a flip across [p, q] maps each vertex to its mirror image.
  - `altitude` with the obtuse triangle shows an extension. Dragging `from` back over the segment removes it.
  - `handle` with `CH9.onLine` stays on the line under `h.drag` to a point off it. Snap 0.5 lands on halves. Three drags give `releases.length === 3`. Arrow keys move by 0.25 and count as releases.
  - `readout` with `stack` draws the second bar starting where the first ends. Values follow a handle within one frame.
  - `eqs.replace` with `extra` leaves no stray glyphs, and `inset()` reports `{ right }` at 1093 px and `{ top }` at 360 px.
  - `card` throws on a 49-character name.

### 4.12 Who uses what

| CH9 piece | 9.1 | 9.2 | 9.3 | 9.4 | 9.5 | 9.6 |
| --- | --- | --- | --- | --- | --- | --- |
| `area`, `num` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `foot` (through `altitude`) | | | ✓ | ✓ | | ✓ |
| `heron` | | | ✓ (your turn check) | | | ✓ |
| `region` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ (the frame in `four-sides`) |
| `grid` | | ✓ | | ✓ | ✓ | |
| `altitude` | | | ✓ | ✓ | | ✓ |
| `handle` (with `onLine` / `onCircle`) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `readout` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `eqs` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `card` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

---

## 5. Decisions

- **D1. Scope.** Six lessons, one per source lesson, in its order. The chapter's summary and review is not a lesson; three of its problems go to the guides (D28).
- **D2. Notation.** Area is α written before the region's name (α△ABC, αABCD, α▱ABCD), the source's own letter, beside ρ for perimeter from the polygons lesson. Products always carry a raised dot in formulas.
- **D3. Names.** Each numbered statement gets the name in the table in 2.2, shown in a `CH9.card` where it first appears and used unchanged after. The source's names are kept where it has them (the Area Postulate, the Pythagorean Theorem, Heron's Theorem). Numbers never appear, in captions, guides, beat ids or code.
- **D4. Colors.** The chapter roles in 2.3: gold base, pink altitude, teal the area being found, lavender a second piece or base, violet perimeter (9.2, 9.4) or the third side (9.5, 9.6). Each lesson's table lists the cases where a color carries another quantity because its main role is absent from that lesson.
- **D5. The 38-state map (9.1).** The proposal's borders are lost and are never drawn. The lesson shows a coarse outline of the real country, with Alaska's split as a schematic dashed line, and only the facts the text gives (Hawaii kept, Alaska in two, 35 new states from the rest, 38 in all). The resolve uses Utah's real outline, cut into triangles.
- **D6. The 9.1 shapes.** The six equilateral triangles are arranged as a regular hexagon around a center, and the twelve as a six-pointed star (that hexagon plus six points). The arrangement is our choice; the counts are the text's.
- **D7. 9.1 letters.** ABCD (AB = AD, CB = CD, diagonal AC) and rhombus SHEI with center K are the text's letters. The coordinates are ours (World). The word "kite" is not used on screen, since the chapter never defines it.
- **D8. The court (9.2).** The opening paragraph is lost, and the tennis and volleyball courts' sizes aren't given. Those two courts are only named; the measured court is the basketball court, 28 by 15 yards, from the lesson's own problems.
- **D9. The 7.5 and √6 squares (9.2).** The copy's numbers for the non-whole square and the "can't be counted" square are garbled. We use 7.5 by 7.5 (49 whole, 14 half and one quarter squares) and √6 by √6 (area 6), which make the text's two points.
- **D10. △LOU (9.3).** The surviving numbers are OT = 7, TU = 18 and LT = 24. LO = 25 and LU = 30 are rebuilt from them (they satisfy the next lesson's theorem). The lesson gives LU = 30 as a label, since the Pythagorean Theorem comes a lesson later; the guide shows where it comes from.
- **D11. The sail (9.3).** The sail's measurements are lost, so the hook asks what to measure (two legs), not how big the area is. Its held guess is judged on that.
- **D12. The rhombus in 9.3 is GERA.** The text's rhombus proof uses ABCD with E, which would clash with the △ABC of the same lesson. GERA, a rhombus name from the lesson's own problems, is used instead, with N where the diagonals cross.
- **D13. The outside-altitude case (9.3).** As in the source, only the inside case is proved; the confession says so, and the guide gives the subtraction proof.
- **D14. The 9.3 your turn.** The three "triangles" 5, 5, 6; 5, 5, 8; 5, 5, 10 come from the lesson's problems. They are built with `CH5.build`, and their altitudes 4 and 3 are shown as measured (the theorem that computes them comes next lesson).
- **D15. 9.4's figures.** The problem figures are lost. The parallelogram and trapezoid carry the text's letters (ABCD, E, F), and their numbers are ours: AD = 6, BE = 3.5, α = 21; bases 8 and 3, altitude 3.5, α = 19.25.
- **D16. The Pythagorean proof (9.5).** Only "two figures, each a square" and the legs' labels survive. They are rebuilt as two squares of side a + b: one with four copies in the corners around a tilted square c², one with two a-by-b rectangles beside a² and b². This is the standard proof those clues point to.
- **D17. The converse (9.5).** The lesson's problems ask for the converse's proof, so the lesson states it and gives its idea in one beat (`converse-why`: a right triangle with the same legs, then S.S.S.). The guide has the full outline.
- **D18. 3, 4, 5 without measuring (9.5).** The first example is the half of 9.3's 5, 5, 6 triangle, so its hypotenuse 5 is already known and the counts 9 + 16 = 25 need no ruler.
- **D19. Heron's proof (9.6).** The source proves the theorem in full. The lesson shows the outline (the altitude, the theorem twice, x, a difference of squares as an area picture, the four factors, 2(s − a), and the end), confesses the skipped algebra, and puts every line in the guide. `proof-s` is the one TMT with four changing groups, because the four factors change together.
- **D20. The product rule for roots (9.6).** √(xy) = √x · √y is shown in its own beat (`root-rule`) before the equilateral corollary uses it, since earlier lessons only use √ on a single number.
- **D21. The fish (9.4).** Our own fish outline, in grid coordinates, with the slant modeled as a shear (k = 0.6). That keeps every cell's base and height, which is the comparison the lesson's question rests on. The species names and *On Growth and Form* are named as the text names them.
- **D22. Four-sided figures (9.6).** The lesson answers "no side-only formula" with the hinged frame from 9.4. Brahmagupta's formula for figures inscribed in a circle is in the guide only.
- **D23. No confession in 9.4.** Nothing drawn, said or skipped is taken back: both proofs are complete, and the fish's slant is modeled as a shear from the start (D21).
- **D24. Held guesses.** The hook guesses in 9.2 (`court-guess`), 9.3 (`sail-guess`), 9.4 (`size-guess`), 9.5 (`compare-guess`) and 9.6 (`size-guess`) are answered early and judged in each lesson's `resolve` beat, using the Chapter 3 pattern (2.1). 9.1's hook question is answered in words at the end and has no guess.
- **D25. Resolve before the your turn in 9.2.** The your turn converts the court's 420 square yards to square feet, so the hook is resolved first.
- **D26. Quotes.** All six folders already have their opening quotes in `lessons/shared/quotes.json`; this plan doesn't touch them.
- **D27. CH9 stands alone.** `ch9.js` depends only on files in this checkout (4.1), so the chapter can build before or after other chapters' shared files merge.
- **D28. Problems moved to the guides.**
  - 9.1: the six-pointed star.
  - 9.2: the 4s = s² square (side 4) and the review's carpet problem (288 sq ft ÷ 9 = 32 sq yd; 32 · $20 = $640, not $4.80).
  - 9.3: the outside case, doubling a triangle's sides.
  - 9.4: equal perimeters against equal areas.
  - 9.5: Garfield's, Bhaskara's and Euclid's proofs, and three right-triangle problems.
  - 9.6: the full proof and Brahmagupta's formula.

  The midsegment triangle and the MOGU trapezoid problems are left out; they repeat what the lessons already show.
- **D29. Teasers.** 9.1 → the court; 9.2 → the yacht's sail; 9.3 → the fish; 9.4 → Mars; 9.5 → the Bermuda Triangle; 9.6 → the car and its model, "Next: Ratio and Proportion", the next chapter's first lesson.
- **D30. The Bermuda map (9.6).** A coarse coast in gray and the three corners placed so that the sides are exactly 1,000, 1,000 and 1,100 at 1 unit = 100 miles. The corners are close to, not exactly at, the real places.
- **D31. Coordinates.** Every number a lesson chose is in its World section. The builder uses them as given, so the checker's world coordinates match.
- **D32. No area numbers in 9.1.** The lesson comes before any formula, so its readouts are bars without numbers and its figures carry no area values; the first area number is 9.2's 9.
- **D33. No generic placeholders.** Every figure is rebuilt from what the text states, or is a real outline (the country, Utah, Florida's coast) drawn coarsely. Nothing stands in for a lost picture without the text's facts behind it.
- **D34. Units.** Captions say units in words. Labels use "yd", "ft", "cm", "mi" and "sq yd", "sq ft", "sq mi" after 9.2's `square-yard` introduces the form.
- **D35. The your-turn tempting answers.** 9.1: equal areas, so congruent. 9.2: 420 · 3. 9.3: the longest base. 9.4: the area stays the same. 9.5: adding the two given squares. 9.6: 4, 4, 10. Each has its own explanation beat.
