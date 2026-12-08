# Chapter 10 lessons: plan (similarity)

Date: 2026-12-06. Status: plan for the build lanes. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner.

## 1. Scope

One lesson per lesson of the source's Chapter 10, in its order. The chapter compares by dividing: ratios and proportions and the Means-Extremes Property; the Side-Splitter Theorem (proved with areas); the definition of similar polygons; the A.A. and S.A.S. Similarity Theorems with the Corresponding Altitudes Theorem; the Angle Bisector Theorem for a triangle; and how perimeters and areas of similar polygons compare. The chapter's summary and review is not a lesson (one of its problems, the framed photograph, is 10.3's your turn: D14).

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `10-1-ratio-and-proportion` | Ratio and Proportion | 1 + 37 |
| `10-2-the-side-splitter-theorem` | The Side-Splitter Theorem | 1 + 29 |
| `10-3-similar-polygons` | Similar Polygons | 1 + 28 |
| `10-4-the-aa-similarity-theorem` | The A.A. Similarity Theorem | 1 + 29 |
| `10-5-the-sas-similarity-theorem` | The S.A.S. Similarity Theorem | 1 + 30 |
| `10-6-the-angle-bisector-theorem` | The Angle Bisector Theorem | 1 + 28 |
| `10-7-perimeters-and-areas-of-similar-polygons` | Perimeters and Areas of Similar Polygons | 1 + 30 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Numbers we chose (coordinates, a flame's height, a trapezoid's shape) are listed with each lesson's *World* and in the Decisions.

**Gaps in the source copy, and what we did (details in section 5).**
- 10.1: the arm-span problem's numbers are lost; its point (a ratio of two lengths in one unit doesn't depend on the unit) is made with the car's own numbers in meters (D6). The garbled solve-for-x problems are not used.
- 10.2: the problem with △ARU is garbled and not used; △WNE survives whole and becomes the your turn (D11).
- 10.3: the pentagon figure is lost; the pentagons are our own shapes, built only so that the text's question ("where would A land?") has one answer (D13). The parallelogram and trapezoid problems lost their numbers and are not used.
- 10.4: the problem figures are lost; the mirror and shadow figures are rebuilt from the numbers the problems state (D16).
- 10.5: the problems on △NAP, △LES, △DUB and △LIN lost their numbers; the your turn uses the vertical-angles problem, which needs none (D21). The flame's height is ours (D19).
- 10.6: the photograph of the three winning airplanes is lost, so the lesson never asks which flew farthest (D23). The lopsided plane survives with its numbers.
- 10.7: the numbers for LEAP, FROG, HOC, KEY and the pentagons are lost; the trapezoid (perimeter 46, area 108) and the rectangles HURD and LING survive (D27, D28).
No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (already in `lessons/shared/quotes.json` under the seven folder names), the chapter review.

## 2. Rules every Chapter 10 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own everyday **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only where the lesson takes back something it drew, said or skipped (10.3, 10.5, 10.7; none in 10.1, 10.2, 10.4, 10.6: D7, D25); one **YOUR TURN** whose tempting wrong answer gets its own explanation beat; **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last) that states on screen what to keep; the **TEASER** (10.7's points to the next chapter). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat; the builder writes *Ask*/*Answer* from them, as Chapters 4–9 do (Ask = the beat's question, or for narration the question its caption answers; Answer = what the beat shows, with its reason; for guesses, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs, the right one first. A teach line after a reveal is *Teach after*.
- **Held guesses** (answered early, judged in the resolve beat; the Chapter 3 pattern: the pick lives in `S`/`ctx.store`, `ctx.ask` returns it on a rebuild, the resolve beat rebuilds the options, calls `setDraft(saved)`, `lock()`, then `reveal()`): 10.2 `ym-guess`, 10.4 `height-guess`, 10.5 `move-guess`, 10.6 `edges-guess`, 10.7 `area-guess` (D30). At the held beat itself the yellow pick stays in its box and nothing is revealed; its after-caption says the guess is saved.
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray counter ("tries: 1 of 3"), and on a rebuild restore the explored state from `ctx.store` (`handle.setDraft(saved)`, then `lock()`).
- Files per lesson, as in Chapters 5–9: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. `lesson.config.json` does not list `ch10.js`: `build.mjs` loads it for every lesson and guide (section 4).

### 2.2 Notation and names

- **Ratio** a/b is always written as a fraction (`\tfrac{a}{b}` in captions, `\frac` in equation lines); "the ratio of a to b" in words. The colon form a : b is never used.
- **Similar** is ∼ (`\sim`), read "is similar to", introduced in 10.3 `symbol` (≅ is described there as ∼ over =). Before 10.3 the word "similar" is used only in words (10.1 `similar-word`).
- Triangle △ABC, angle ∠A and its measure ∡A, segment $\overline{AB}$ and its length AB, parallel ∥, perpendicular ⊥, congruent ≅, as in Chapters 2–9. **Perimeter is ρ** (the polygons lesson's letter) and **area is α** (the area lessons' letter), written before the figure: ρ△ABC, α△ABC. Products carry a raised dot in formulas (`\cdot`); two letters multiplied are written with a thin space (`a\,d`) so each is its own token for `tint`.
- "A.A." and "S.A.S." keep their periods, as the congruence lessons write "S.A.S.".
- Units in words in captions ("centimeters", "feet", "square feet"); figure labels use "cm", "m", "in", "ft", "mm", "sq ft". Decimals that are approximate say "about" or end in "…".
- **Names.** Numbers never appear. Each statement gets one name, given where it first appears (the name in the caption, the statement on a `CH10.card`), and used unchanged afterward. Card texts are our wording (they share no run of 7 words with the source):

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| Ratio | The ratio of a to b is the number $\frac{a}{b}$. The second number, b, can't be 0. | 10.1 |
| Proportion | A proportion says that two ratios are equal: $\frac{a}{b} = \frac{c}{d}$. | 10.1 |
| Means-Extremes Property | In any proportion, the means multiplied together equal the extremes multiplied together: if $\frac{a}{b} = \frac{c}{d}$, then $a\,d = b\,c$. | 10.1 (the source's name) |
| Geometric mean | b is the geometric mean between a and c when a, b and c are all positive and $\frac{a}{b} = \frac{b}{c}$. | 10.1 |
| The Side-Splitter Theorem | When a line parallel to a triangle's side meets the other two sides at different points, it cuts them in the same ratio. | 10.2 (the source's name) |
| Side-Splitter Corollary | When a line parallel to a triangle's side meets the other two sides at different points, the pieces it cuts off are proportional to the whole sides. | 10.2 |
| Similar polygons | Two polygons are similar iff their vertices can be paired so that every pair of corresponding angles is equal and the corresponding sides are proportional. | 10.3 |
| The A.A. Similarity Theorem | If two angles of one triangle equal two angles of another, the two triangles are similar. | 10.4 (the source's name) |
| Third Triangle Similarity Corollary | If two triangles are each similar to a third triangle, they are similar to each other. | 10.4 (D18) |
| The S.A.S. Similarity Theorem | If one angle of a triangle equals one angle of another, and the two sides including those angles are in proportion, the triangles are similar. | 10.5 (the source's name) |
| Corresponding Altitudes Theorem | In similar triangles, corresponding altitudes have the same ratio as corresponding sides. | 10.5 |
| The Angle Bisector Theorem (in a triangle) | In a triangle, the bisector of an angle cuts the opposite side into two pieces whose ratio equals the ratio of the other two sides. | 10.6 (the source's name; D22) |
| Perimeter Ratio Theorem | For two similar polygons, the ratio of their perimeters equals the ratio of their corresponding sides. | 10.7 |
| Area Ratio Theorem | For two similar polygons, the ratio of their areas equals the square of the ratio of their corresponding sides. | 10.7 |

- Earlier results keep the names earlier chapters give them and are recalled by their idea, never by a lesson number: the multiplication and division properties of equality, the substitution and transitive properties, the square roots property ("the root that isn't negative"), the Betweenness of Points Theorem, the Ruler Postulate, the Vertical Angle Theorem, S.A.S. (the congruence postulate), "included", the Isosceles Triangle Converse, the Third Triangle Theorem, the Parallel Postulate, the Corresponding Angles Test, the Corresponding Angles Property, the Alternate Interior Angles Property, the Equal Perpendiculars Theorem, the Triangle Angle Sum Theorem, the Third Angles Corollary, rhombus, the Midsegment Theorem, altitude of a triangle, the Triangle Area Theorem ("½ · base · altitude"), α, ρ, "sq ft", the Pythagorean Theorem. The earlier Angle Bisector Theorem (each half of a bisected angle is half the whole) is recalled once in 10.6 `theorem` (D22).

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF`; muted `#888888` (construction lines, compass arcs, hatching, idle frames, "?" marks, counters, "not to scale" notes); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗. Water, mirrors and photographs are drawn in white and gray, never blue.

Chapter conventions (each lesson's table says what holds each color; a quantity keeps its color for the whole lesson; a color may carry another quantity only in a scene where its first one is absent, and the tables list every such case, as in Chapters 5 and 9):

| Color | Role in the chapter |
| --- | --- |
| gold `#F0AC5F` | the **larger figure's lengths** (the real car, the poster, the frame's outside, the baseball diamond, △ABC in 10.7); in a pair of similar triangles, the **first pair of equal angles** (∠A and ∠D); in a cut triangle, the **top piece of the first side** (10.2) or the **first side beside the bisected angle** (10.6) |
| pink `#EE8FC6` | the **smaller figure's lengths** (the model, the photo, the softball diamond, △DEF in 10.7); the **second pair of equal angles** (∠B and ∠E, or the pair found second); the **bottom piece of the first side** (10.2); the **second side beside the bisected angle** (10.6) |
| periwinkle `#8C93F5` (captions say "violet") | the **third pair of equal angles**; the **top piece of the second side** (10.2) or the **piece of the far side next to the first side** (10.6); perimeter ρ (10.7) |
| teal `#5CD0B3` | the **unknown length being found** (YM, the tree's height, an altitude PE); the **bottom piece of the second side** (10.2) or the **other piece of the far side** (10.6); area α (10.7); the scale factor (10.1, 10.3) |
| lavender `#C08CE8` | the **new line a proof adds or a cut makes** (XY, DE, GH); the **halves of a bisected angle** (10.6); the second altitude (PF, EH); the common ratio r (10.7) |

Two measures shown equal share a color (∡A = ∡D both gold; BE turns pink once BE = BC). Fills are 0.2 opacity unless a beat says otherwise. Vertex letters and points stay white in figures and in captions.

### 2.4 Judging (as the pilot and Chapters 1–9)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Readouts (`CH10.readout`) show in both modes; they are measurements, never verdicts (no green, no red; a blue frame may mark "this one").

### 2.5 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; `CH10.card` names at most 48 characters, texts at most 240.
- Directions name the object and the action and describe a control by its look ("Drag the white dot at D", "Tap 28 cm, 56 cm or 370 cm below").
- Captions are written here in Unicode for reading; the builder writes formulas in KaTeX (`$\tfrac{200}{10}$`, `$\alpha\triangle ADE$`, `$\measuredangle EGH$`).

### 2.6 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `CH10.eqs`, `CH10.readout`, `CH10.card`) return insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`), as 03-4 does with `fitBox`.
- `CH10.eqs` sits beside the figure on a wide stage and above it on a narrow one (at most 4 lines on a phone; older lines fade).
- Two figures side by side (two triangles, two rhombuses, two diamonds, two trapezoids) stack top to bottom on a stage narrower than 700 px; each lesson's *World* gives the shift. 10.6's plane figures turn a quarter turn on a narrow stage (D24).
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Takeaway lists are measured with `W.measure` and stacked, as 03-4 `takeaway`.

### 2.7 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing; regions fill after their outline is drawn. The street photo, the dam and its valley, the store, the redwood, the pinhole box and candle, the paper airplanes and the ball diamonds are redrawn from what the text says, never traced.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- No proofs beyond what the source lesson does: 10.1 proves the Means-Extremes Property (as the text does) and takes one step to b = √(ac); 10.2 proves the Side-Splitter Theorem by areas and states the corollary as following directly (its proof is in the guide); 10.4 proves A.A. and its corollary; 10.5 proves S.A.S. Similarity and the Corresponding Altitudes Theorem (inside case, with the source's own note on the outside case as the confession); 10.6 proves the Angle Bisector Theorem; 10.7 proves both ratio theorems for triangles (the confession says so). 10.3 proves nothing.
- US spelling everywhere a person reads (color, gray, center, meter, labeled).

### 2.8 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, and what it leaves out.
- **Arc**: hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors** and **World** (coordinates the builder cannot derive; world units, y up).
- **Habits**: (a) every construction or proof trick as need → idea → do beats; (b) the tint list; (c) every equation rewrite shown with `TransformMatchingTex` (TMT), what moves and where substituted symbols fly from (`extra`); (d) every live or morphing figure, what the learner moves and which measures update.
- **Beats**: number, id, kind (scene, reveal, guess, explore) and marker. *Screen*, *Learn*, *Teach*; guess beats add *Do* (widget and ids), *Check* (right and wrong walkthrough actions) and *After*; explore beats add *Do* and *Done*.
- **Interactions** table for `check.config.mjs`, then the **Teacher's guide** (big idea and time, concepts and how covered, examples, where students go wrong, background for the teacher).
- Checker selectors: `W.options` `[data-opt="<id>"]`; handles `h.drag(from, to)` in world coordinates from the handle's position (also reachable as `[data-handle="<id>"]`); `W.choice` taps `h.tapWorld([x, y])`.

---

## 3. The lessons

### 3.1 `10-1-ratio-and-proportion`: Ratio and Proportion

**From the source.** The opening scene: a photo of a street with two cars that look alike and look the same size, yet a band painted across the street is much narrower under the dark car than under the light one, so the two cars are far apart; the closer car is a small model, and the camera was placed so that it looks as big as the real car. The text defines a ratio (the second number not 0), a proportion, its first to fourth terms, the means and the extremes; proves the Means-Extremes Property by multiplying both sides by b · d; and defines the geometric mean. Its problems give the proportion 7/11 = 21/33 (means, extremes, equal products 231), the fractions 22/7 and 355/113 used for π, a proportion that finds a model's length, a geometric mean, a ratio that doesn't depend on the unit, and a starfish whose star shape hides a famous ratio. We use the car's own numbers for the model (D5): the real car is 200 cm wide and 560 cm long, the model 10 cm wide, so 28 cm long. Left out: the arm-span problem's numbers (lost; its point is made with the car in meters, D6), the garbled solve-for-x problems; the starfish goes to the guide.

**Arc.**
- Hook: two look-alike cars, one far and one near, look the same size (beats 2–4, answered at once: the near car is a model). Resolved in `resolve` (36): a camera shows shape, not size; the model has the car's shape, 20 times smaller.
- Confession: none (nothing is taken back; D7).
- Your turn (`your-turn`, 33): is 22/7 = 355/113 a proportion? Tempting wrong answer: yes, because both are about 3.14. Explained in `your-turn-why` (34): 22 · 113 = 2486 but 7 · 355 = 2485; rounding hid the difference.
- Takeaway (37); teaser (38): a dam holding back a lake, next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| the real car's lengths: 200 cm, 560 cm, 2 m | gold |
| the model's lengths: 10 cm, 28 cm, the unknown x, 0.1 m | pink |
| the ratio 20 (and the scale k in `scale-up`) | teal |
| the geometric mean b and its value 10 (`same-means`…`geo-root`, where the model is absent) | lavender |
| a, b, c, d, the numbers 7, 11, 21, 33, 22/7, 355/113, π; the means and extremes brackets | white; brackets and the words "means", "extremes" gray |
| the street, the band, the circle in `pi` | white and gray |

**World.**
- Photo (`photo`…`puzzle`, `resolve`): frame box (−6, −4.6)–(6, 4). The band is the gray quadrilateral (−1.6, −4.2), (1.6, −4.2), (0.45, 2.4), (−0.45, 2.4), with three thin stripes across it. Each car is a side view 3.2 wide and 1.3 tall (body, roof, two wheels), centered on x = 0: the light (near) car white outline with its bottom at y = −3.9; the dark (far) car filled gray `#888888` at 0.6 with its bottom at y = 2.2. On screen they are the same size; the band is 3.2 wide under the near car and about 1.0 under the far one.
- True size (`true-size`): both cars as side views on one ground line y = 0: the real car from x = 0 to 5.6 (1.6 tall); the model from x = 6.0 to 6.28 (0.08 tall), pink. Box (−0.5, −0.6)–(7, 2.2).
- Plan view (`measures`…`similar-word`, `scale-up`), 1 unit = 100 cm: the real car seen from above is the rounded rectangle (0, 0)–(5.6, 2), gold dimension lines below (560) and at the left (200); the model is (0, 0)–(0.28, 0.1) at the car's bottom-left corner, pink. `model-width` zooms the camera 20 times onto the model (box (−0.05, −0.05)–(0.33, 0.13)) and back. In `proportional` three extra gold/pink pairs: wheelbase 3.4 / 0.17, windshield width 1.6 / 0.08, hood length 1.2 / 0.06.
- `try-more`: track y = 2, the bar from (0, 2) to (a, 2) white with the handle at its end, a ∈ [1, 8], start a = 2; below it the gray bar (0, 1.4)–(4, 1.4) labeled 4. The second fraction: c's bar (0, −0.6)–(1.5a, −0.6), the gray bar (0, −1.2)–(6, −1.2) labeled 6. Box (−1, −2)–(13, 3).
- `pi`: a circle of diameter 1 centered (−3, 0.5) rolls right along y = 0 to x = −3 + π, leaving a gray segment; three diameter-long ticks show "3 and a bit". Box (−4, −0.6)–(1.2, 1.6).
- Equation lines live in `CH10.eqs` (HUD), never in the world.

**Habits.**
- (a) Need → idea → do. The Means-Extremes proof: `need-fractions` (need: the fractions are in the way) → `clear-idea` (idea: multiply by b · d) → `multiply`, `cancel` (do). The geometric mean's root: `geo-square` → `geo-root` (a rewrite, no construction).
- (b) Tint list: `['200', gold, 'measures'…'solve-divide']`, `['560', gold, same]`, `['2 m', gold, 'units']`, `['10', pink, 'model-width'…'solve-divide']` (whole token only, never inside 100 or 5600), `['28', pink, same]`, `['0.1 m', pink, 'units']`, `['x', pink, 'solve-car'…'solve-divide']`, `['20', teal, 'model-guess'…'similar-word']`, `['k', teal, 'scale-up']`, `['b', lavender, 'same-means'…'geo-root']`, `['10', lavender, 'same-means'…'geo-root']`. At most 3 per caption.
- (c) TMT steps (`CH10.eqs`):
  - `ratio`: `200 \text{ to } 10` → `\frac{200}{10} = 20`; "to" becomes the fraction bar, `= 20` writes on.
  - `proportion`: the lines `\frac{200}{10} = 20` and `\frac{560}{28} = 20` → `\frac{200}{10} = \frac{560}{28}`; the two 20s slide together and fade.
  - `multiply`: `\frac{a}{b} = \frac{c}{d}` → `\frac{a}{b}\cdot b\,d = \frac{c}{d}\cdot b\,d`; both `b\,d` fly from the gray note "× b d" (`extra`).
  - `cancel`: → `a\,d = b\,c`; the b under a and the b of b d fade together, as do the two d's; c slides behind b.
  - `solve-car`: `\frac{200}{10} = \frac{560}{x}` → `200\cdot x = 10\cdot 560`.
  - `solve-divide`: `200\cdot x = 10\cdot 560` → `x = \frac{10\cdot 560}{200}`; the 200 drops under the line; `= 28` writes on.
  - `geo-square`: `\frac{a}{b} = \frac{b}{c}` → `b^2 = a\,c`; the two b's merge into b².
  - `geo-root`: `b^2 = a\,c` → `b = \sqrt{a\,c}`; the ² becomes the root sign.
- (d) Live and morphing figures:
  - `try-more` (live, the claim "means times means equals extremes times extremes in every proportion"): the learner drags a; c follows as 1.5a so a/4 = c/6 always holds; the readout shows a, c, a · 6 and 4 · c, which stay equal.
  - `scale-up` (live, the claim "growing every length by the same factor keeps the shape"): the learner drags the model's far corner along the car's diagonal; the readout shows k, the width 10k and the length 28k; at k = 20 the model fills the car.
  - `similar-word` (morph): the model grows from its corner until it sits exactly on the car.
  - `model-guess` after (morph): the car's width splits into 20 pink copies of the model's width.

**Beats.**

**2 · `photo`** · scene · HOOK
- Screen: the street photo draws on: the band, then the near light car, then the far dark car.
- Learn: "Here's a photo of a street with two cars that look alike, and they look the same size. But something in this picture is strange."
- Teach: "Watch the photo draw on."

**3 · `band`** · scene
- Screen: gray double arrows mark the band's width under each car: wide under the light car, narrow under the dark one.
- Learn: "The band painted across the street is wide under the light car and narrow under the dark one. So the dark car is much farther away."
- Teach: "Compare the band's width under each car."

**4 · `puzzle`** · guess
- Learn: "Far things look smaller. Yet the far car looks just as big as the near one. How can that be?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `model` "The near car is a small model", `same` "The two cars are the same size", `band` "The band is painted narrower".
- Check: right `model`; wrong `same`.
- After (right `model`): "Right: the near car is a model, set close to the camera so it looks as big as the real car far away."
- After (`same`): "Equal cars would look unequal here, as the band does. For the near one to look no bigger, it must be smaller: a model."
- After (`band`): "A band like this is painted the same width all along; it only looks narrower far away. The near car is a model."

**5 · `true-size`** · reveal
- Screen: the two cars slide out of the photo and line up at their true sizes; the model is a pink speck beside the real car.
- Learn: "At their true sizes, the model is tiny. It fooled us anyway, because it has exactly the car's shape."
- Teach: "Watch the two cars line up."

**6 · `measures`** · scene
- Screen: the plan view: the real car from above; the gold labels "200 cm" and "560 cm" draw on.
- Learn: "Seen from above, the real car is 200 centimeters wide and 560 centimeters long."
- Teach: "Read the two gold lengths."

**7 · `model-width`** · scene
- Screen: the model appears at the car's corner; the camera zooms in 20 times; "10 cm" in pink.
- Learn: "Zoom in on the model at the car's corner. It is only 10 centimeters wide."
- Teach: "Watch the camera zoom in on the model."

**8 · `model-guess`** · guess
- Learn: "The model has exactly the car's shape. How long is it?"
- Teach: "Tap 28 cm, 56 cm or 370 cm below."
- Do: `W.options` `l28` "28 cm", `l56` "56 cm", `l370` "370 cm". The camera pulls back after the reveal; the morph of habit (d) runs; "28 cm" writes blue along the model.
- Check: right `l28`; wrong `l370`.
- After (right `l28`): "28 cm. The car is 20 times as wide as the model, so it is 20 times as long too: 560 ÷ 20 = 28."
- After (`l370`): "370 takes away the same 190 the width lost. But a car 10 cm wide and 370 cm long is a pole. Same shape needs the same multiple."
- After (`l56`): "56 is 560 ÷ 10, one tenth of the length. But the width is one twentieth, so this model would be too long for its width."

**9 · `ratio`** · reveal (TMT)
- Screen: `CH10.eqs` writes "200 to 10", then the TMT (habit c); 20 in teal.
- Learn: "We compared by dividing: 200 ÷ 10 = 20. Written as a fraction, this is the ratio of 200 to 10."
- Teach: "Watch "200 to 10" become a fraction."

**10 · `ratio-def`** · reveal
- Screen: `CH10.card` "Ratio".
- Learn: "The ratio of a to b is the number a/b. The second number can't be 0, because we can't divide by 0."
- Teach: "Read the card."

**11 · `units`** · reveal
- Screen: the width labels change to "2 m" and "0.1 m"; `CH10.eqs` writes `\frac{2\text{ m}}{0.1\text{ m}} = 20`; the two "m" gray out together.
- Learn: "In meters the widths are 2 and 0.1, and 2/0.1 is still 20. Both lengths use the same unit, so the ratio is the same in any unit."
- Teach: "Watch the ratio stay 20 in meters."

**12 · `same-ratio`** · reveal
- Screen: the lengths 560 (gold) and 28 (pink) glow; `CH10.eqs` writes `\frac{560}{28} = 20`.
- Learn: "Compare the lengths the same way: 560/28 = 20. The lengths have the same ratio as the widths."
- Teach: "Watch the lengths' ratio appear."

**13 · `proportion`** · reveal (TMT)
- Screen: the TMT joins the two ratios (habit c); `CH10.card` "Proportion".
- Learn: "Two equal ratios make a proportion: 200/10 = 560/28."
- Teach: "Watch the two ratios join."

**14 · `proportional`** · reveal
- Screen: three more gold/pink pairs light up in turn (wheelbase, windshield, hood), each with "× 20" in teal between them.
- Learn: "Every length of the car is 20 times the matching length of the model. We say their lengths are proportional."
- Teach: "Watch each pair of lengths light up."

**15 · `similar-word`** · reveal (morph)
- Screen: the model grows from its corner until it sits exactly on the car (habit d).
- Learn: "Because its lengths are proportional, the model has the car's exact shape, only smaller. Figures with the same shape are called similar."
- Teach: "Watch the model grow to fit the car."

**16 · `terms`** · scene
- Screen: `CH10.eqs` clears and writes `\frac{a}{b} = \frac{c}{d}`; gray labels "1st", "2nd", "3rd", "4th" appear under a, b, c, d in turn.
- Learn: "In a proportion a/b = c/d, the numbers a, b, c and d are its first, second, third and fourth terms."
- Teach: "Read the four labels."

**17 · `means`** · scene
- Screen: a gray bracket under b and c labeled "means"; a gray bracket over a and d labeled "extremes".
- Learn: "The second and third terms, b and c, are the means: the middle. The first and fourth, a and d, are the extremes: the ends."
- Teach: "Watch the two brackets draw on."

**18 · `which-means`** · guess
- Screen: `CH10.eqs` writes `\frac{7}{11} = \frac{21}{33}`.
- Learn: "In the proportion 7/11 = 21/33, which two numbers are the means?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `m1121` "11 and 21", `m733` "7 and 33", `m721` "7 and 21". The brackets draw on after.
- Check: right `m1121`; wrong `m733`.
- After (right `m1121`): "11 and 21, the second and third terms. 7 and 33 are the extremes."
- After (`m733`): "7 and 33 are the first and last terms, the ends: the extremes. The means are in the middle, 11 and 21."
- After (`m721`): "7 and 21 are the tops of the fractions. The means are the second and third terms: 11 and 21."

**19 · `products-guess`** · guess
- Learn: "Multiply the two means together, and the two extremes together. How do the two products compare?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `eq` "They're equal", `mb` "The means' product is bigger", `eb` "The extremes' product is bigger". After: `11 · 21 = 231` and `7 · 33 = 231` write under the brackets.
- Check: right `eq`; wrong `mb`.
- After (right `eq`): "Equal: 11 · 21 = 231 and 7 · 33 = 231."
- After (`mb` or `eb`): "Work them out: 11 · 21 = 231 and 7 · 33 = 231. Neither is bigger; the products are equal."

**20 · `try-more`** · explore (live)
- Screen: the two bar pairs for a/4 = c/6; `CH10.readout` rows a, c, `a\cdot 6`, `4\cdot c`.
- Learn: "Luck? Here a/4 = c/6 for every a you choose. Drag a and watch the two products."
- Teach: "Drag the white dot to change a, three times."
- Do: `CH10.handle` id `a`, `project: CH10.onSegment([1,2],[8,2], { snapT: 1/14 })` (a in steps of 0.5).
- Done: three releases at three different values of a. Counter "tries: n of 3".

**21 · `need-fractions`** · scene · (a) need
- Screen: `CH10.eqs` writes `\frac{a}{b} = \frac{c}{d}` and, gray, `a\,d = b\,c\;?`.
- Learn: "To be sure it always works, start from any proportion a/b = c/d. The fractions are in the way: we want an equation without them."
- Teach: "Read the question in gray."

**22 · `clear-idea`** · guess · (a) idea
- Learn: "Multiplying both sides by the same number keeps them equal. What could we multiply by to clear both fractions at once?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `bd` "b · d", `b` "b", `ad` "a · d".
- Check: right `bd`; wrong `b`.
- After (right `bd`): "b · d: the b cancels the bottom of a/b, and the d cancels the bottom of c/d."
- After (`b`): "b clears a/b, but c/d keeps its d. To clear both bottoms, multiply by b · d."
- After (`ad`): "a and d are tops, so a · d clears neither fraction. Multiply by the bottoms: b · d."

**23 · `multiply`** · reveal (TMT) · (a) do
- Screen: a gray note "× b d" beside the line; the TMT (habit c).
- Learn: "By the multiplication property of equality, multiply both sides by b · d."
- Teach: "Watch b d join both sides."

**24 · `cancel`** · reveal (TMT) · (a) do
- Screen: the TMT to `a\,d = b\,c`; the gray brackets return under b c ("means") and over a d ("extremes").
- Learn: "b cancels on the left and d on the right, leaving a · d = b · c: the extremes' product equals the means' product."
- Teach: "Watch b and d cancel."

**25 · `me-property`** · reveal
- Screen: `CH10.card` "Means-Extremes Property".
- Learn: "This is the Means-Extremes Property: in any proportion, the means multiplied together equal the extremes multiplied together."
- Teach: "Read the card."

**26 · `solve-car`** · reveal (TMT)
- Screen: the plan view returns small; the model's length shows a pink x; `CH10.eqs` writes `\frac{200}{10} = \frac{560}{x}`, then the TMT.
- Learn: "It finds unknowns. Say the model's length is x: 200/10 = 560/x. The extremes are 200 and x, the means 10 and 560: 200 · x = 10 · 560."
- Teach: "Watch the fractions clear."

**27 · `solve-divide`** · reveal (TMT)
- Screen: the TMT (habit c); `= 28` writes; the x on the model becomes 28.
- Learn: "Divide both sides by 200: x = 5600 ÷ 200 = 28 centimeters, the length we found before."
- Teach: "Watch 200 move under the line."

**28 · `same-means`** · guess
- Screen: the car fades; `CH10.eqs` writes `\frac{4}{b} = \frac{b}{25}`, both b lavender.
- Learn: "Sometimes the two means are the same number. What number b makes 4/b = b/25 a proportion?"
- Teach: "Tap 10, 14.5 or 21 below."
- Do: `W.options` `g10` "10", `g145` "14.5", `g21` "21". After: `\frac{4}{10} = \frac{10}{25}` writes, and both sides become `\frac{2}{5}`.
- Check: right `g10`; wrong `g145`.
- After (right `g10`): "10: 4/10 and 10/25 both equal 2/5. Each step multiplies by 2.5: 4, 10, 25."
- After (`g145`): "14.5 is halfway between 4 and 25, the everyday average. But a proportion needs equal ratios, not equal steps: 4/14.5 ≠ 14.5/25."
- After (`g21`): "21 is 25 − 4, but 4/21 and 21/25 are far apart. We need the same ratio on both sides: b = 10."

**29 · `geo-def`** · reveal
- Screen: `CH10.card` "Geometric mean".
- Learn: "A number like 10 here is the geometric mean between 4 and 25: a positive b with a/b = b/c."
- Teach: "Read the card."

**30 · `geo-square`** · reveal (TMT)
- Screen: `CH10.eqs` writes `\frac{a}{b} = \frac{b}{c}`, then the TMT.
- Learn: "Both means are b, so the Means-Extremes Property gives b · b = a · c, that is, b² = a · c."
- Teach: "Watch the two b's become b²."

**31 · `geo-root`** · reveal (TMT)
- Screen: the TMT to `b = \sqrt{a\,c}`; below, `\sqrt{4\cdot 25} = \sqrt{100} = 10` writes.
- Learn: "b is positive, so it is the root that isn't negative: b = √(a · c). For 4 and 25: √100 = 10."
- Teach: "Watch the square become a root."

**32 · `pi`** · scene
- Screen: the circle rolls one turn and leaves a gray segment a little over 3 diameters long; "π ≈ 3.14159…" writes; then `\frac{22}{7}` and `\frac{355}{113}`.
- Learn: "π is the number of diameters that fit around a circle, about 3.14159. Two fractions have long been used for it: 22/7 and 355/113."
- Teach: "Watch the circle unroll."

**33 · `your-turn`** · guess · YOUR TURN
- Screen: `CH10.eqs` writes `\frac{22}{7} = \frac{355}{113}\;?`.
- Learn: "Your turn: is 22/7 = 355/113 a proportion? Use the Means-Extremes Property."
- Teach: "Tap Yes, No, or Can't tell below."
- Do: `W.options` `yes` "Yes", `no` "No", `cant` "Can't tell without a calculator", `markWrong: true`. After: `22\cdot 113 = 2486` and `7\cdot 355 = 2485` write.
- Check: right `no`; wrong `yes`.
- After (right `no`): "No: 22 · 113 = 2486 but 7 · 355 = 2485. The products differ by 1, so the ratios aren't equal."
- After (`yes`): "Both are about 3.14, which tempts a yes. But 22 · 113 = 2486 and 7 · 355 = 2485. Close isn't equal."
- After (`cant`): "The property needs only multiplying: 22 · 113 = 2486 and 7 · 355 = 2485. They differ, so no."

**34 · `your-turn-why`** · reveal
- Screen: `22/7 = 3.1428…` and `355/113 = 3.1415…` write one above the other; "3.14" glows in both, then the next digits split apart.
- Learn: "Why did yes tempt us? Both round to 3.14. Rounding hid the difference: 3.1428… and 3.1415…."
- Teach: "Compare the digits after 3.14."

**35 · `scale-up`** · explore (live)
- Screen: the plan view with the model at the car's corner; the white handle on the model's far corner; `CH10.readout` rows k (teal), width `10k` cm, length `28k` cm.
- Learn: "Grow the model from its corner. At every size, width and length keep the ratio 10 to 28. Make it as big as the car."
- Teach: "Drag the white dot until the model fills the car."
- Do: `CH10.handle` id `k`, `project: CH10.onSegment([0,0],[5.6,2], { t0: 0.05, snapT: 0.05 })`, so k = 20t is a whole number 1–20; `value` = k.
- Done: a release at k = 20. Counter "k = 20: not yet".

**36 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the photo returns; beside it a gray inset shows the model 20 times smaller next to the real car.
- Learn: "So the photo works: the model has the car's shape, 20 times smaller, set close to the camera. A camera shows shape, not true size."
- Teach: "Watch the photo return."

**37 · `takeaway`** · scene · TAKEAWAY
- Screen: four lines: "Ratio: a/b, with b ≠ 0" / "Proportion: a/b = c/d; means b, c; extremes a, d" / "Means-Extremes Property: a · d = b · c" / "Geometric mean: b = √(a · c)".
- Learn: "Keep these: a ratio compares by dividing, a proportion sets two ratios equal, and the means' product equals the extremes'."
- Teach: "Read the four lines on screen."

**38 · `teaser`** · scene · TEASER
- Screen: a dam's cross section with a level water line across it.
- Learn: "Next: a dam holding back a lake. How much of its face is under water? A line parallel to the ground holds the answer."
- Teach: "Next: The Side-Splitter Theorem"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `puzzle` | options | `[data-opt="model"]` | `[data-opt="same"]` |
| `model-guess` | options | `[data-opt="l28"]` | `[data-opt="l370"]` |
| `which-means` | options | `[data-opt="m1121"]` | `[data-opt="m733"]` |
| `products-guess` | options | `[data-opt="eq"]` | `[data-opt="mb"]` |
| `try-more` | explore | `h.drag([2,2],[5,2])`, `h.drag([5,2],[7.5,2])`, `h.drag([7.5,2],[1,2])` | none |
| `clear-idea` | options | `[data-opt="bd"]` | `[data-opt="b"]` |
| `same-means` | options | `[data-opt="g10"]` | `[data-opt="g145"]` |
| `your-turn` | options | `[data-opt="no"]` | `[data-opt="yes"]` |
| `scale-up` | explore | `h.drag([0.28,0.1],[5.6,2])` | none |

**Teacher's guide.**
- Big idea (about 15 minutes): we compare two lengths by dividing; when two ratios are equal, the means multiplied equal the extremes multiplied, and that finds unknown lengths.
- Concepts and how they're covered:
  - Ratio, and why b ≠ 0: `model-guess`, `ratio`, `ratio-def`.
  - A ratio of two lengths in one unit doesn't depend on the unit: `units`.
  - Proportion; proportional lengths; the word "similar" informally: `same-ratio`, `proportion`, `proportional`, `similar-word`, `scale-up`.
  - Terms, means and extremes: `terms`, `means`, `which-means`.
  - The Means-Extremes Property and its proof: `products-guess`, `try-more`, `need-fractions`…`me-property`.
  - Solving a proportion: `solve-car`, `solve-divide`.
  - Geometric mean and b = √(a · c): `same-means`…`geo-root`.
  - Testing whether two ratios are equal: `pi`, `your-turn`, `your-turn-why`.
- Examples: the car (200 by 560 cm) and its model (10 by 28 cm), ratio 20; 2 m and 0.1 m; 7/11 = 21/33 (products 231); 4, 10, 25 (geometric mean 10); 22/7 and 355/113 (2486 and 2485).
- Where students go wrong:
  - Keeping the same difference instead of the same ratio (370 cm).
  - Mixing units in one ratio (2 m against 10 cm gives 0.2, not 20).
  - Mixing up the means and the extremes.
  - Taking the everyday average for the geometric mean (14.5 instead of 10).
  - Deciding two ratios are equal because their decimals agree to two places.
- Background:
  - The converse: if a · d = b · c with b and d not 0, then a/b = c/d (divide both sides by b · d). So a proportion can be rewritten as a/c = b/d or b/a = d/c.
  - Problem to try: if 5x = 12y, what is x/y? Divide both sides by 5y: x/y = 12/5.
  - 355/113 = 3.14159292…, which agrees with π = 3.14159265… to six decimal places; 22/7 agrees to two.
  - The starfish: in a regular five-pointed star, the ratio of a long segment to the next shorter one is the same everywhere, about 1.618, the golden ratio, which comes back in the next chapter.
  - Why 20 for every length: the model is the car shrunk the same way in every direction. Next lesson's theorem gives one place where equal ratios are forced: a line parallel to one side of a triangle.

### 3.2 `10-2-the-side-splitter-theorem`: The Side-Splitter Theorem

**From the source.** The opening scene: in 1889 a dam above Johnstown, Pennsylvania, broke and the flood killed more than 2,300 people; dams today are designed with mathematics, because the force of the water on a dam depends on how much of its face is under water. The cross section of a dam is a triangle, DAM, and the water's surface XY is parallel to the ground AM; given DX = 80 m, XA = 160 m and DY = 100 m, the wet length YM is 200 m. The text states the Side-Splitter Theorem and proves it with areas (BE and DC drawn, altitudes EF and DG, the equal altitudes BH and CI of △DEB and △DEC because DE ∥ BC), and adds a corollary: the pieces are also proportional to the whole sides. Its problems give a triangle whose midsegment splits its sides in the ratio 1, the triangle WNE with ID ∥ NE and IG ∥ WE (WI = 12, NG = 12, WD = 18, DE = 24), and a pantograph. Left out: the △ARU problem (garbled, D11), the pantograph (guide).

**Arc.**
- Hook: how much of the dam's face is under water? (beats 2–8; held). Resolved in `resolve` and `resolve-solve` (27–28): DX/XA = DY/YM, so YM = 200 m.
- Confession: none (D7).
- Your turn (`your-turn`, 25): find IN in △WNE. Tempting wrong answer: 9, from pairing the pieces top-over-bottom on one side and bottom-over-top on the other. Explained in `your-turn-why` (26).
- Takeaway (29); teaser (30): a photo blown up to a poster.

**Colors** (by role, the same in every figure; 2.3).

| Quantity | Color |
| --- | --- |
| top piece of the first side: DX, FT, AD, WI; base 2 in `idea-guess` | gold |
| bottom piece of the first side: XA, TS, DB, IN; base 3 in `idea-guess` | pink |
| top piece of the second side: DY, FI, AE, WD | periwinkle |
| bottom piece of the second side: YM, IW, EC, DE (in △WNE) | teal |
| the parallel cut: XY, TI, DE (in △ABC), ID | lavender |
| △ADE's region | gray fill 0.25 |
| △DEB and △DEC regions; the altitudes EF, DG, BH, CI | white fill 0.18; white dashed |
| the third side (AM, SW, BC, NE), BE, DC, IG, the valley, the town, the water | white and gray (water gray hatching, never blue) |

Captions never tint the areas α△…; the regions carry their own fills.

**World.**
- Valley (`johnstown`, `safe`): gray line-art hills, a river and a few house outlines below a dam at the valley's head; box (−7, −4)–(7, 4).
- Dam (`section`…`numbers`, `resolve`, `resolve-solve`), 1 unit = 20 m: D (0, 10.5), A (5.809, 0), M (−10.712, 0); DA = 12 (240 m), DM = 15 (300 m). X (1.936, 7.0) on DA, Y (−3.571, 7.0) on DM. DX = 4 (80 m), XA = 8 (160 m), DY = 5 (100 m), YM = 10 (200 m). Water on the left of DM, gray hatching up to y = 7. Angles: D 74.5°, A 61.0°, M 44.4°. Box (−11.5, −1)–(7, 11.5).
- △SWF (`simplest`, `midsegment-ratio`): S (−3, 0), W (3, 0), F (−0.6, 4.4), T (−1.8, 2.2), I (1.2, 2.2); one tick on FT and TS, two on FI and IW. Box (−3.6, −0.6)–(3.6, 5).
- General △ABC (`other-cuts`…`corollary`): A (−0.8, 4.4), B (−4, −1.6), C (4.2, −1.6). With t = AD/AB = 0.4 (`CH10.split`): D (−2.08, 2.0), E (1.2, 2.0). AD 2.72, DB 4.08, AE 3.124, EC 4.686, DE 3.28; ∡A 67.9°. F, the foot of E on AB: (−1.354, 3.362), EF 2.894. G, the foot of D on AC: (−0.144, 3.613), DG 2.52. Areas: △ADE 3.936, △DEB 5.904, △DEC 5.904. H (−4, 2) and I (4.2, 2), the feet of B and C on line DE extended, BH = CI = 3.6. Box (−4.6, −2.2)–(4.8, 5).
- `other-cuts`: handle D on AB with t ∈ [0.1, 0.9] (E follows at the same t on AC); handle A with bounds x ∈ [−3, 3], y ∈ [3, 5]. Box (−4.6, −2.2)–(4.8, 5.4).
- `idea-guess`: apex (0.5, 3), bases on y = 0: (−2, 0)–(0, 0) gold (2) and (0, 0)–(3, 0) pink (3); the shared altitude dashed from the apex to (0.5, 0). Box (−2.6, −0.6)–(3.6, 3.5).
- `bridge-guess` ghost apex: a gray dot slides from B to C along BC; the ghost triangle on base DE keeps its area readout 5.904.
- △WNE (`wne`…`your-turn-why`), 1 unit = 4: N (0, 0), E (5.25, 0), W (−3.208, 6.222), I (−1.833, 3.556) on WN, D (0.417, 3.556) on WE, G (3.0, 0) on NE. WN = 28, WE = 42, NE = 21; WI 12, IN 16, WD 18, DE 24, NG 12, GE 9, ID 9, IG 24. IG is gray. Box (−3.8, −0.6)–(5.8, 6.8).
- Narrow stages: every figure is one triangle; no stacking needed.

**Habits.**
- (a) Need → idea → do. The proof: `need` (the pieces lie on different sides; we need a link) → `idea-guess` (idea: triangles with one altitude have areas in the ratio of their bases) → `draw-be`, `ratio-1`, `draw-dc`, `ratio-2`, `bridge-guess`, `substitute`, `chain` (do). The two segments BE and DC are the only construction lines.
- (b) Tint list: dam `['DX', gold]`, `['XA', pink]`, `['DY', violet]`, `['YM', teal]`, `['XY', lavender]` (`section`…`numbers`, `resolve`, `resolve-solve`); `['FT', gold]`, `['TS', pink]`, `['FI', violet]`, `['IW', teal]`, `['TI', lavender]` (`simplest`, `midsegment-ratio`); `['AD', gold]`, `['DB', pink]`, `['AE', violet]`, `['EC', teal]`, `['DE', lavender]` (`other-cuts`…`corollary`); `['WI', gold]`, `['IN', pink]`, `['WD', violet]`, `['DE', teal]`, `['ID', lavender]` (`wne`…`your-turn-why`). Numbers in captions are white. At most 3 per caption.
- (c) TMT steps (`CH10.eqs`):
  - `ratio-1`: `\frac{\alpha\triangle ADE}{\alpha\triangle DEB} = \frac{\frac12\cdot AD\cdot EF}{\frac12\cdot DB\cdot EF}` → `\frac{\alpha\triangle ADE}{\alpha\triangle DEB} = \frac{AD}{DB}`; the ½s and the EFs fade in pairs.
  - `ratio-2`: the same with `AE`, `EC`, `DG` and `\alpha\triangle DEC`.
  - `substitute`: `\frac{\alpha\triangle ADE}{\alpha\triangle DEC} = \frac{AE}{EC}` → `\frac{\alpha\triangle ADE}{\alpha\triangle DEB} = \frac{AE}{EC}`; `\alpha\triangle DEB` flies from the line `\alpha\triangle DEB = \alpha\triangle DEC` (`extra`).
  - `chain`: the lines `\frac{\alpha\triangle ADE}{\alpha\triangle DEB} = \frac{AD}{DB}` and `\frac{\alpha\triangle ADE}{\alpha\triangle DEB} = \frac{AE}{EC}` → `\frac{AD}{DB} = \frac{AE}{EC}`; the two equal area ratios fade together.
  - `resolve-solve`: `\frac{80}{160} = \frac{100}{YM}` → `80\cdot YM = 160\cdot 100`; then `YM = 200` writes.
- (d) Live and morphing figures:
  - `other-cuts` (live, the claim of the Side-Splitter Theorem for every triangle and every parallel): the learner slides D along AB (DE stays parallel to BC) and drags A to reshape the triangle; the readout shows AD/DB and AE/EC, always equal.
  - `bridge-guess` after (morph, "B and C give the same area on base DE"): a ghost apex slides from B to C along BC with the area readout fixed at 5.904.
  - `corollary-guess` after (morph, the corollary for every parallel): D sweeps from t = 0.2 to 0.8 and back; the readout shows AD/AB and AE/AC, always equal.

**Beats.**

**2 · `johnstown`** · scene · HOOK
- Screen: the valley draws on; the dam at its head cracks and a gray flood line runs down toward the town.
- Learn: "In 1889 a dam above Johnstown, Pennsylvania, gave way. The flood that swept the town killed more than 2,300 people."
- Teach: "Watch the valley draw on."

**3 · `safe`** · scene
- Screen: a modern dam outline; gray arrows press on its wet face, longer near the bottom.
- Learn: "Dams today are designed with mathematics. Engineers must know how hard the water pushes on the dam's face."
- Teach: "Watch the arrows press on the dam."

**4 · `section`** · scene
- Screen: the dam is cut straight across; the cut face becomes △DAM with the water at the left.
- Learn: "Slice the dam straight across and look at the cut: a triangle, DAM, standing on the ground AM."
- Teach: "Watch the dam's cut become △DAM."

**5 · `level`** · scene
- Screen: the water line XY draws across the triangle in lavender; a gray "∥" mark on XY and AM.
- Learn: "Still water is level, so the line XY across the dam at the water's height is parallel to the ground AM."
- Teach: "Watch the water line XY draw on."

**6 · `contact`** · scene
- Screen: YM pulses teal under the hatching.
- Learn: "The water presses on the face from Y down to M. The force depends on that length: YM."
- Teach: "Watch YM light up."

**7 · `numbers`** · scene
- Screen: labels "80 m" on DX (gold), "160 m" on XA (pink), "100 m" on DY (violet), "?" on YM (teal).
- Learn: "On the dry side, DX = 80 m and XA = 160 m. On the wet face, DY = 100 m. YM can't be measured directly: it's under water."
- Teach: "Read the three lengths."

**8 · `ym-guess`** · guess (held)
- Learn: "How long is YM? Guess now; we'll check at the end."
- Teach: "Tap 180 m, 200 m or 128 m below."
- Do: `W.options` `y180` "180 m", `y200` "200 m", `y128` "128 m". Held (D30).
- Check: right `y200`; wrong `y180`.
- After (any): "Saved. Your guess waits in its box until the end."

**9 · `simplest`** · scene
- Screen: the dam fades; △SWF draws on; T and I mark the midpoints of FS and FW, with ticks; TI draws lavender.
- Learn: "Start with the simplest cut. T and I are the midpoints of FS and FW, so TI is a midsegment: parallel to SW."
- Teach: "Watch the midsegment TI draw on."

**10 · `midsegment-ratio`** · guess
- Learn: "What are the ratios FT/TS and FI/IW?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `r12` "Both 1/2", `r1` "Both 1", `r2` "Both 2". After: `\frac{FT}{TS} = 1 = \frac{FI}{IW}` writes.
- Check: right `r1`; wrong `r12`.
- After (right `r1`): "Both 1: each midpoint cuts its side into equal pieces. The two sides are cut in the same ratio."
- After (`r12`): "1/2 compares a piece with its whole side. Piece to piece, FT = TS, so FT/TS = 1, and FI/IW = 1 too."
- After (`r2`): "FT and TS are equal halves, so FT/TS = 1, not 2. The same holds for FI/IW."

**11 · `other-cuts`** · explore (live)
- Screen: △ABC with D on AB and E on AC, DE lavender and parallel to BC; `CH10.readout` rows AD/DB (gold over pink) and AE/EC (violet over teal), two decimals.
- Learn: "Is it just midpoints? Slide D along AB; DE stays parallel to BC. Then drag A to reshape the triangle. Watch both ratios."
- Teach: "Drag the dot at D, then the dot at A."
- Do: `CH10.handle` id `D`, `project: CH10.onSegment(A, B, { t0: 0.1, t1: 0.9 })`; `CH10.handle` id `A`, bounds as in *World*. E is `CH10.split(A, B, C, t).E`.
- Done: D released at t ≤ 0.3 and at t ≥ 0.7, and A moved at least 1 unit. Counter "D low, D high, A: n of 3".

**12 · `theorem`** · reveal
- Screen: `CH10.card` "The Side-Splitter Theorem".
- Learn: "The ratios always match. This is the Side-Splitter Theorem: a line parallel to one side cuts the other two sides in the same ratio."
- Teach: "Read the card."

**13 · `need`** · scene · (a) need
- Screen: D back at t = 0.4; `CH10.eqs` writes `\frac{AD}{DB} = \frac{AE}{EC}\;?` in gray.
- Learn: "Why must it work? AD and DB lie on one side, AE and EC on another. We need something that links the two sides."
- Teach: "Read the question in gray."

**14 · `idea-guess`** · guess · (a) idea
- Screen: the two triangles of *World* with one apex and one dashed altitude.
- Learn: "These two triangles share one altitude. Their bases are 2 and 3. How do their areas compare?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `ratio` "In the ratio 2/3", `same` "They're equal", `cant` "We can't tell".
- Check: right `ratio`; wrong `same`.
- After (right `ratio`): "2/3: each area is ½ · base · altitude, and the ½ and the altitude are shared. Only the bases differ."
- After (`same`): "A shared altitude alone doesn't make areas equal: ½ · 2 · h and ½ · 3 · h differ. Their ratio is 2/3."
- After (`cant`): "We can tell: ½ · 2 · h over ½ · 3 · h is 2/3, whatever the altitude h is."

**15 · `draw-be`** · reveal · (a) do
- Screen: BE draws on; the altitude EF from E to AB draws dashed with a right-angle mark; △ADE fills gray, △DEB fills white.
- Learn: "Draw BE. Triangles ADE and DEB have their bases AD and DB on one line, and share the altitude EF from E."
- Teach: "Watch BE and the altitude EF draw on."

**16 · `ratio-1`** · reveal (TMT) · (a) do
- Screen: `CH10.eqs` writes the area ratio with ½ · base · altitude, then the TMT.
- Learn: "So their areas are in the ratio of their bases: the ½ and EF cancel, and α△ADE/α△DEB = AD/DB."
- Teach: "Watch ½ and EF cancel."

**17 · `draw-dc`** · reveal · (a) do
- Screen: BE and its fill fade to gray outline; DC draws on; the altitude DG from D to AC draws dashed; △DEC fills white.
- Learn: "Now draw DC. Triangles ADE and DEC have their bases AE and EC on AC, and share the altitude DG from D."
- Teach: "Watch DC and the altitude DG draw on."

**18 · `ratio-2`** · reveal (TMT) · (a) do
- Screen: the second line and its TMT.
- Learn: "In the same way, α△ADE/α△DEC = AE/EC."
- Teach: "Watch ½ and DG cancel."

**19 · `bridge-guess`** · guess · (a) do
- Screen: △DEB and △DEC both fill white, sharing DE.
- Learn: "Triangles DEB and DEC share the base DE. How do their areas compare?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `equal` "They're equal", `deb` "△DEB is bigger", `dec` "△DEC is bigger". After: line DE extends dashed; BH and CI draw from B and C, perpendicular to it, both labeled 3.6; the ghost apex morph runs (habit d); `CH10.eqs` writes `\alpha\triangle DEB = \alpha\triangle DEC`.
- Check: right `equal`; wrong `deb`.
- After (right `equal`): "Equal. DE ∥ BC, so B and C are equally far from line DE: BH = CI by the Equal Perpendiculars Theorem. Same base, same altitude."
- After (`deb` or `dec`): "They look different, but B and C lie on BC, parallel to DE, so BH = CI. Same base DE and same altitude: equal areas."

**20 · `substitute`** · reveal (TMT) · (a) do
- Screen: the TMT (habit c).
- Learn: "So swap the equal area α△DEB in for α△DEC in the second equation."
- Teach: "Watch α△DEB take α△DEC's place."

**21 · `chain`** · reveal (TMT) · (a) do
- Screen: the TMT joins the two lines into `\frac{AD}{DB} = \frac{AE}{EC}`; the gray "?" from `need` disappears.
- Learn: "Both ratios equal α△ADE/α△DEB, so they equal each other: AD/DB = AE/EC. That proves the theorem."
- Teach: "Watch the two equations become one."

**22 · `corollary-guess`** · guess
- Screen: the fills and altitudes fade; AB and AC are marked as whole sides.
- Learn: "Is each top piece also in the same ratio to its whole side? Is AD/AB = AE/AC?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yes` "Yes, always", `no` "No", `mid` "Only for a midsegment". After: the corollary morph (habit d) with the readout AD/AB, AE/AC.
- Check: right `yes`; wrong `mid`.
- After (right `yes`): "Yes: wherever DE is, AD/AB and AE/AC stay equal, as the readout shows."
- After (`mid`): "Not only the midsegment: slide D anywhere and AD/AB and AE/AC stay equal."
- After (`no`): "Watch the readout: as D slides, AD/AB and AE/AC stay equal at every position."

**23 · `corollary`** · reveal
- Screen: `CH10.card` "Side-Splitter Corollary"; `CH10.eqs` writes `\frac{AD}{AB} = \frac{AE}{AC}` and `\frac{DB}{AB} = \frac{EC}{AC}`.
- Learn: "This is the Side-Splitter Corollary: the parallel cuts off pieces proportional to the whole sides, so also DB/AB = EC/AC."
- Teach: "Read the card."

**24 · `wne`** · scene
- Screen: △WNE draws on with ID lavender and IG gray; labels WI 12 (gold), WD 18 (violet), DE 24 (teal), IN "?" (pink).
- Learn: "In △WNE, ID is parallel to NE. WI = 12, WD = 18 and DE = 24."
- Teach: "Read the three lengths."

**25 · `your-turn`** · guess · YOUR TURN
- Learn: "Your turn: use the Side-Splitter Theorem to find IN."
- Teach: "Tap 9, 16 or 18 below."
- Do: `W.options` `n9` "9", `n16` "16", `n18` "18", `markWrong: true`. After: `\frac{12}{IN} = \frac{18}{24}` and `IN = 16` write.
- Check: right `n16`; wrong `n9`.
- After (right `n16`): "16: WI/IN = WD/DE gives 12/IN = 18/24, so 18 · IN = 12 · 24 = 288 and IN = 16."
- After (`n9`): "9 comes from 12/IN = 24/18: top over bottom on one side, but bottom over top on the other."
- After (`n18`): "18 adds to WI the same 6 that DE adds to WD. The sides are cut in the same ratio, not with the same difference."

**26 · `your-turn-why`** · reveal
- Screen: WI and WD glow together (top pieces), then IN and DE (bottom pieces); the flipped proportion `\frac{12}{IN} = \frac{24}{18}` writes gray and is crossed out.
- Learn: "Pair the pieces the same way on both sides: top over bottom = top over bottom. Flip just one side and you get 9."
- Teach: "Watch the matching pieces pair up."

**27 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the dam returns with its labels; `CH10.eqs` writes `\frac{DX}{XA} = \frac{DY}{YM}`, then `\frac{80}{160} = \frac{100}{YM}` below.
- Learn: "Back to the dam: XY is parallel to AM, so by the Side-Splitter Theorem DX/XA = DY/YM, that is, 80/160 = 100/YM."
- Teach: "Read the dam's proportion."

**28 · `resolve-solve`** · reveal (TMT) · HOOK RESOLVED
- Screen: the TMT (habit c); `YM = 200` writes; YM's "?" becomes "200 m"; the held options rebuild, lock and reveal.
- Learn: "By the Means-Extremes Property, 80 · YM = 160 · 100 = 16,000, so YM = 200: 200 meters of the face are under water."
- Teach: "Watch your saved guess return."
- After (right `y200`): "You guessed 200 m: right."
- After (`y180`): "180 adds the same 20 that DY adds to DX. The sides are cut in the same ratio, not with the same difference."
- After (`y128`): "128 pairs pieces from different sides wrongly: 100/160 = 80/YM. Top over bottom on both sides gives 200."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "A line parallel to one side cuts the other two sides in the same ratio: AD/DB = AE/EC." / "Pieces over whole sides match too: AD/AB = AE/AC." / "Pair top with top and bottom with bottom."
- Learn: "Keep this: a line parallel to one side of a triangle cuts the other two sides in the same ratio."
- Teach: "Read the three lines on screen."

**30 · `teaser`** · scene · TEASER
- Screen: a small photo grows into a poster beside a cartoon man.
- Learn: "Next: a photo blown up to poster size. What makes two pictures exactly the same shape?"
- Teach: "Next: Similar Polygons"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `ym-guess` (held) | options | `[data-opt="y200"]` | `[data-opt="y180"]` |
| `midsegment-ratio` | options | `[data-opt="r1"]` | `[data-opt="r12"]` |
| `other-cuts` | explore | `h.drag([-2.08,2.0],[-1.44,3.2])` (t = 0.2), `h.drag([-1.44,3.2],[-3.36,-0.4])` (t = 0.8), `h.drag([-0.8,4.4],[1.6,4.4])` (A) | none |
| `idea-guess` | options | `[data-opt="ratio"]` | `[data-opt="same"]` |
| `bridge-guess` | options | `[data-opt="equal"]` | `[data-opt="deb"]` |
| `corollary-guess` | options | `[data-opt="yes"]` | `[data-opt="mid"]` |
| `your-turn` | options | `[data-opt="n16"]` | `[data-opt="n9"]` |

**Teacher's guide.**
- Big idea (about 14 minutes): a line parallel to one side of a triangle cuts the other two sides in the same ratio; areas prove it.
- Concepts and how they're covered:
  - The water line is parallel to the ground: `section`, `level`, `contact`.
  - The midsegment as the simplest case: `simplest`, `midsegment-ratio`.
  - The Side-Splitter Theorem: `other-cuts`, `theorem`.
  - Areas of triangles that share an altitude: `idea-guess`, `draw-be`, `ratio-1`, `draw-dc`, `ratio-2`.
  - Equal areas from parallel lines: `bridge-guess`.
  - Finishing the proof: `substitute`, `chain`.
  - The Side-Splitter Corollary: `corollary-guess`, `corollary`.
  - Using the theorem: `wne`, `your-turn`, `your-turn-why`, `resolve`, `resolve-solve`.
- Examples: the dam (DX 80, XA 160, DY 100, YM 200 m); △SWF's midsegment (ratio 1); the general △ABC; △WNE (WI 12, WD 18, DE 24, IN 16).
- Where students go wrong:
  - Keeping the same difference instead of the same ratio (180 m; IN = 18).
  - Flipping the ratio on one side only (IN = 9; YM = 128).
  - Mixing a piece-to-piece ratio with a piece-to-whole one (AD/DB = AE/AC).
  - Using the theorem when the line is not parallel to the third side.
  - Expecting the cut DE itself to follow the piece ratio: DE/BC equals AD/AB, not AD/DB (later lessons).
- Background:
  - The corollary from the theorem: AD/DB = AE/EC gives DB/AD = EC/AE; add 1 to both sides: (AD + DB)/AD = (AE + EC)/AE, so AB/AD = AC/AE; flip: AD/AB = AE/AC. The second corollary proportion follows the same way.
  - △WNE's other lengths: IG ∥ WE, so NI/IW = NG/GE: 16/12 = 12/GE, GE = 9. And IG = 24, which needs the similar triangles of later lessons (IG/WE = NI/NW = 16/28, WE = 42).
  - The converse is also true (a line that cuts two sides in the same ratio is parallel to the third side), but this lesson doesn't use it.
  - The pantograph: four rods hinged as a parallelogram copy a drawing at a fixed ratio; the side-splitter is why the copy keeps its shape.
  - Water pressure grows with depth, so the force on the dam depends on the whole wet length YM, which is why engineers need it.

### 3.3 `10-3-similar-polygons`: Similar Polygons

**From the source.** The opening scene: a cartoon man with a 3-by-4-inch photo wants it "blown up" to poster size; making each side 9 times as long gives 27 by 36 inches, and the poster has the photo's shape. The text defines similar polygons (a correspondence with equal corresponding angles and proportional corresponding sides), introduces ∼, notes that 3/27 = 4/36 can also be written 3/4 = 27/36, compares congruence (sides equal) with similarity (sides proportional), and writes the equations that △ABC ∼ △EFD gives. Its problems give two similar pentagons (where would A land if one were placed on the other?), two equilateral triangles CAG and NEY (always similar), rhombuses PICK and FORD with ∡P = ∡F (similar), and the chapter review's photo 36 mm by 28 mm in a frame 6 mm wide (not similar). Left out: the pentagons' figure (lost; ours, D13), the parallelogram and trapezoid problems (numbers lost).

**Arc.**
- Hook: how big must the poster be to keep the photo's shape? (beats 2–3, answered at once: 27 by 36). Resolved in `resolve` (27): the poster is similar to the photo by the definition.
- Confession (`confess`, 8): in the car lesson I said proportional lengths give the same shape; for a polygon's sides that isn't enough (D15).
- Your turn (`your-turn`, 25): is the frame's outside similar to the photo? Tempting wrong answer: yes, because the frame is the same width all around. Explained in `your-turn-why` (26): an even border adds, it doesn't multiply; 48/36 ≠ 40/28.
- Takeaway (28); teaser (29): measuring a redwood with a mirror.

**Colors.**

| Quantity | Color |
| --- | --- |
| the poster's lengths 27, 36; the frame's outside 48, 40 | gold |
| the photo's lengths 3, 4; the framed photo 36, 28 | pink |
| the scale 9 | teal |
| △ABC/△EFD: ∡A and ∡E | gold |
| ∡B and ∡F (and ∡F of FORD, in the rhombus scene) | pink |
| ∡C and ∡D | violet |
| ∡P of PICK | gold |
| the pentagons' sharpest corners A and H (`fall-on`…`correspondence`) | gold |
| ∡C and ∡J (`pentagon-guess`) | violet |
| sides, vertex letters, the cartoon, the photo's sketch | white; the sketch gray |

In `fall-on` the pick is a vertex dot: yellow; the truth vertex gets a blue ring.

**World.**
- Cartoon (`cartoon`, `resolve`): box (−6, −4)–(6, 4). A line-art man at x ≈ −3 holds a small photo; the photo's content is a gray sketch of a house and a tree (decorative; D34).
- Photo and poster (`nine-times`…`angles`, `resolve`), 1 unit = 1 inch: photo (0, 0)–(3, 4) pink; poster (0, 0)–(27, 36) gold, sharing the bottom-left corner. The growth morph scales by 1 → 9 about (0, 0) while the camera pulls back from box (−1, −1)–(5, 5) to (−3, −3)–(30, 38). The dashed diagonal from (0, 0) through (3, 4) to (27, 36) stays one line.
- `nine-times` after: at 1 unit = 9 inches, the photo (0, 0)–(0.333, 0.444), the truth (0, 0)–(3, 4) blue, and the pick outlined yellow: `p2736` (0, 0)–(3, 4), `p1213` (0, 0)–(1.333, 1.444), `p274` (0, 0)–(3, 0.444). Box (−0.5, −0.5)–(4, 4.5).
- `confess`: a square of side 2 and a rhombus of side 3 with a 40° angle, both drawn at y ≈ 0.
- Rhombuses (`rhombus-drag`): PICK: P (−5.5, −1), I (−3.5, −1), C (−2.5, 0.732), K (−4.5, 0.732) (side 2, ∡P = 60°). FORD: F (0.5, −1), O (3.5, −1), D = F + 3(cos a, sin a), R = O + D − F, with a = ∡F ∈ [30°, 135°], start 90° (D (0.5, 2)); at a = 60°, D (2.0, 1.598), R (5.0, 1.598). Box (−6, −1.6)–(6.5, 2.4). Narrow: PICK shifts by (6, 3.6) to sit above FORD (P (0.5, 2.6)); box (−2, −1.6)–(6.5, 4.6).
- Triangles (`order`…`ratio-one`): △ABC with ∡A 50°, ∡B 70°, ∡C 60°: B (−6, −1), C (−3.6, −1), A (−5.072, 1.55); BC 2.4, AB 2.713, AC 2.944. △EFD is △ABC at scale 1.5, turned 200° about B and moved so B lands on F (4.2, 1.8): E (4.2, −2.27), F (4.2, 1.8), D (0.817, 0.569); EF 4.07, FD 3.6, ED 4.416. Box (−6.6, −2.8)–(4.8, 2.3). Narrow: △ABC shifts by (6, 3.6) above.
- Pentagons (`pentagons`…`pentagon-guess`; D13): ABCDE: A (0, 0), B (3.0, 0.9), C (2.9, 2.3), D (1.6, 3.0), E (0.5, 2.2); angles A 60.5°, B 102.6°, C 122.4°, D 115.7°, E 138.8°. The big one is ABCDE at scale 1.5, turned 160°, moved by (9.6, 3.2): H (9.6, 3.2), I (4.91, 3.471), J (4.332, 1.446), F (5.806, −0.208), G (7.767, 0.356). Box (−0.5, −0.8)–(10.2, 3.9). Narrow: ABCDE shifts by (4.6, 4.6) above the big one; box (3.7, −0.8)–(10.2, 8.2). The `fall-on` morph is `CH10.motion` with `CH10.sim(A, B, H, I)`.
- Equilateral triangles (`equilateral`, `squares`): CAG: C (−5, −1), A (−3, −1), G (−4, 0.732). NEY: N (0, −1), E (s, −1), Y (s/2, −1 + 0.866s), s = NE ∈ [1, 5], start 3. Box (−5.5, −1.6)–(5.5, 3.6). In `squares`, two squares of sides 1.5 and 3 join below.
- Frame (`frame`…`your-turn-why`), 1 unit = 4 mm: photo (0, 0)–(9, 7) pink (36 by 28 mm); frame outside (−1.5, −1.5)–(10.5, 8.5) gold (48 by 40 mm), the 6 mm border gray hatched. `your-turn-why`: the photo grown by 4/3 about (−1.5, −1.5) to width 12: height 9.333 (37.3 mm), drawn blue inside the gold outside (40 mm). Box (−2.2, −2.2)–(11.2, 9.2).

**Habits.**
- (a) Need → idea → do: no proof or construction in this lesson. The definition is reached by need (`angles`: equal angles matter?) → idea (`rhombus-drag`: proportional sides alone allow many shapes) → definition (`definition`).
- (b) Tint list: `['27', gold]`, `['36', gold, 'nine-times'…'angles']`, `['3', pink]`, `['4', pink, 'nine-times'…'angles']`, `['9', teal, 'nine-times'…'same-shape']`; `['∡A', gold]`, `['∡E', gold]`, `['∡B', pink]`, `['∡F', pink]`, `['∡C', violet]`, `['∡D', violet]` (`order`…`ratio-one`); `['∡P', gold]`, `['∡F', pink]` (`rhombus-drag`, `definition`); `['48', gold]`, `['40', gold]`, `['36', pink]`, `['28', pink]` (`frame`…`your-turn-why`). Whole tokens only. At most 3 per caption.
- (c) TMT steps (`CH10.eqs`):
  - `other-way`: `\frac{3}{27} = \frac{4}{36}` → `\frac{3}{4} = \frac{27}{36}`; 27 and 4 trade places; `3\cdot 36 = 4\cdot 27 = 108` writes below.
  - `your-turn-why`: `\frac{48}{36} \ne \frac{40}{28}` → `\frac{4}{3} \ne \frac{10}{7}`; each fraction reduces in place.
- (d) Live and morphing figures:
  - `rhombus-drag` (live, the claim "proportional sides don't fix a polygon's shape"): the learner tilts FORD by dragging D; the readout shows the four side ratios (always 2/3), ∡P and ∡F; FORD matches PICK's shape only at ∡F = 60°.
  - `equilateral` (live, the claim "all equilateral triangles are similar"): the learner resizes NEY; the readout shows CA/NE, AG/EY, GC/YN (always equal) and the angles (always 60°).
  - `same-shape` (morph): the photo grows ×9 into the poster.
  - `fall-on` after (morph): the small pentagon slides, turns and grows onto the big one.
  - `ratio-one` (morph): △EFD shrinks by 1/1.5 onto a copy of △ABC.

**Beats.**

**2 · `cartoon`** · scene · HOOK
- Screen: the cartoon man draws on, holding his small photo.
- Learn: "A man brings a photo 3 inches wide and 4 inches tall to a shop. He wants it blown up to poster size."
- Teach: "Watch the man and his photo draw on."

**3 · `nine-times`** · guess
- Learn: "The poster will be 9 times as wide as the photo. To keep the picture's shape, what size must the poster be?"
- Teach: "Tap one of the three sizes below."
- Do: `W.options` `p2736` "27 by 36 inches", `p1213` "12 by 13 inches", `p274` "27 by 4 inches". After: the three outlines of *World*.
- Check: right `p2736`; wrong `p1213`.
- After (right `p2736`): "27 by 36: both sides 9 times as long, so the picture grows evenly in both directions."
- After (`p1213`): "12 by 13 adds 9 to each side. The photo is clearly taller than wide; 12 by 13 is nearly a square."
- After (`p274`): "Stretching only the width makes everything in the picture 9 times as fat. Both sides must grow 9 times."

**4 · `same-shape`** · reveal (morph)
- Screen: the photo grows ×9 into the poster with the camera pulling back; the dashed diagonal stays one line.
- Learn: "Grown evenly, every part of the photo becomes 9 times as long, so the poster has exactly the photo's shape."
- Teach: "Watch the photo grow into the poster."

**5 · `ratios`** · reveal
- Screen: `CH10.eqs` writes `\frac{3}{27} = \frac{4}{36}`; both reduce to `\frac{1}{9}` beside it in gray.
- Learn: "Compare matching sides: 3/27 and 4/36 both equal 1/9. The sides are proportional."
- Teach: "Read the proportion."

**6 · `other-way`** · reveal (TMT)
- Screen: the TMT (habit c).
- Learn: "Swap the means: 3/4 = 27/36. Each picture's width over its height is the same. Both ways, 3 · 36 = 4 · 27 = 108."
- Teach: "Watch 27 and 4 trade places."

**7 · `angles`** · reveal
- Screen: right-angle marks appear at the four corners of the photo, then of the poster.
- Learn: "And every corner of the photo and of the poster is a right angle. Matching angles are equal."
- Teach: "Watch the corners get their marks."

**8 · `confess`** · scene · CONFESSION
- Screen: a small gray reminder of the car and its model; then a square of side 2 and a squashed rhombus of side 3 appear side by side.
- Learn: "I have to confess: with the car and its model, I said proportional lengths give the same shape. For a polygon's sides, that isn't enough."
- Teach: "Watch the square and the rhombus appear."

**9 · `rhombus-drag`** · explore (live)
- Screen: rhombuses PICK and FORD; `CH10.readout` rows PI/FO, IC/OR, CK/RD, KP/DF (shown as 2/3), ∡P (gold) and ∡F (pink); the readout frames ∡F blue when it equals ∡P.
- Learn: "PICK's sides are all 2 and FORD's all 3, so the sides are proportional. Tilt FORD. When does it have PICK's shape?"
- Teach: "Drag the white dot at D to tilt FORD."
- Do: `CH10.handle` id `D`, `project: CH10.onCircle(F, 3, { from: 30, to: 135, snapDeg: 5 })`.
- Done: one release at ∡F = 60° and one at another angle. Counter "∡F = 60°: not yet · another angle: not yet".

**10 · `definition`** · reveal
- Screen: FORD settles at 60° beside PICK; `CH10.card` "Similar polygons".
- Learn: "Only when ∡F = ∡P. So angles count too. Polygons are similar when their corners pair up with equal angles and proportional sides."
- Teach: "Read the card."

**11 · `symbol`** · reveal
- Screen: "∼" writes large with "is similar to" beneath; then "≅" appears, and its upper stroke and its two lower lines pull apart into ∼ and =.
- Learn: "The sign ∼ means "is similar to." The congruence sign ≅ is ∼ over =: same shape and equal size."
- Teach: "Watch ≅ split into ∼ and =."

**12 · `order`** · reveal
- Screen: △ABC and △EFD draw on; `CH10.eqs` writes `\triangle ABC \sim \triangle EFD`; gray arrows pair A with E, B with F, C with D in turn.
- Learn: "△ABC ∼ △EFD. As with congruence, the order of the letters pairs the corners: A with E, B with F, C with D."
- Teach: "Watch the letters pair up."

**13 · `angle-eqs`** · reveal
- Screen: arcs at A and E (gold), B and F (pink), C and D (violet); `CH10.eqs` writes the three angle equations.
- Learn: "The paired angles are equal: ∡A = ∡E, ∡B = ∡F and ∡C = ∡D."
- Teach: "Watch each pair of angles light up."

**14 · `side-guess`** · guess
- Learn: "Now the sides. AB pairs with EF. Which side of △EFD pairs with BC?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `fd` "FD", `ef` "EF", `ed` "ED".
- Check: right `fd`; wrong `ef`.
- After (right `fd`): "FD: B pairs with F and C with D, so BC pairs with FD."
- After (`ef`): "EF is AB's partner, because A goes with E and B with F. BC's partner is FD."
- After (`ed`): "ED joins the partners of A and C, so it pairs with AC. BC pairs with FD."

**15 · `side-eqs`** · reveal
- Screen: `CH10.eqs` writes `\frac{AB}{EF} = \frac{BC}{FD} = \frac{AC}{ED}`; each side pair flashes as its ratio writes.
- Learn: "So the sides are proportional this way: AB/EF = BC/FD = AC/ED. The letter order writes the proportion for us."
- Teach: "Read the three ratios."

**16 · `why-letters`** · reveal
- Screen: `CH10.readout` shows the three ratios, each 0.67; then a gray row `\frac{AB}{ED}` = 0.61 appears and is crossed out.
- Learn: "Pair the sides in another order and the ratios stop matching: AB/ED is about 0.61, not 0.67. The order matters."
- Teach: "Compare the gray ratio with the other three."

**17 · `ratio-one`** · reveal (morph)
- Screen: △EFD shrinks by 1/1.5 and lands exactly on a gray copy of △ABC.
- Learn: "If the ratio is 1, similar figures have equal sides too: they're congruent. Congruent figures are similar with ratio 1."
- Teach: "Watch the triangle shrink to a copy."

**18 · `pentagons`** · scene
- Screen: pentagons ABCDE (small) and HIJFG (big, turned) draw on with their letters.
- Learn: "These two pentagons are similar: the big one is the small one made 1.5 times as large and turned around."
- Teach: "Watch the two pentagons draw on."

**19 · `fall-on`** · guess
- Learn: "Slide the small pentagon onto the big one so the shapes match. Which corner of the big one does A land on?"
- Teach: "Tap a corner of the big pentagon."
- Do: `W.choice` on the five vertex dots H, I, J, F, G. After: A's arc and H's arc turn gold; the morph of habit (d) runs.
- Check: right `h.tapWorld([9.6,3.2])` (H); wrong `h.tapWorld([5.806,-0.208])` (F).
- After (right H): "H. A is the small pentagon's sharpest corner, and H is the big one's. Equal angles must land on each other."
- After (any other): "Not there: A is the sharpest corner, about 60°, and only H is that sharp. Equal angles must land on each other."

**20 · `correspondence`** · reveal
- Screen: `CH10.eqs` writes `ABCDE \sim HIJFG`; gray arrows pair the letters in order.
- Learn: "Matching corner by corner gives ABCDE ∼ HIJFG: A with H, B with I, C with J, D with F and E with G."
- Teach: "Watch the corners pair up."

**21 · `pentagon-guess`** · guess
- Learn: "Which angle of HIJFG equals ∡C?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `j` "∡J", `i` "∡I", `f` "∡F". After: arcs at C and J in violet.
- Check: right `j`; wrong `f`.
- After (right `j`): "∡J: C is the third letter of ABCDE, and J is the third letter of HIJFG."
- After (`f`): "F comes after C in the alphabet, but it's fourth in HIJFG, so ∡F pairs with ∡D. ∡C pairs with ∡J."
- After (`i`): "∡I is second in HIJFG, so it pairs with ∡B. ∡C pairs with the third letter: ∡J."

**22 · `equilateral`** · explore (live)
- Screen: equilateral △CAG and △NEY with 60° marks; `CH10.readout` rows CA/NE, AG/EY, GC/YN.
- Learn: "Two equilateral triangles: every angle is 60°. Resize NEY. Do the three side ratios stay equal?"
- Teach: "Drag the white dot at E, twice."
- Do: `CH10.handle` id `E`, `project: CH10.onSegment([1,-1],[5,-1], { snapT: 0.125 })` (NE in steps of 0.5).
- Done: two releases at two different sizes. Counter "sizes: n of 2".

**23 · `squares`** · reveal
- Screen: two squares of different sizes join the triangles, with right-angle marks.
- Learn: "So all equilateral triangles are similar. For the same reason, all squares are similar: right angles, and all sides in one ratio."
- Teach: "Watch two squares join the triangles."

**24 · `frame`** · scene
- Screen: the photo (pink) in its hatched frame (gold outside); labels 36 and 28 mm on the photo, 48 and 40 mm on the outside, 6 mm on the border.
- Learn: "A photo 36 by 28 millimeters sits in a frame 6 millimeters wide all around, so the frame's outside is 48 by 40."
- Teach: "Read the four lengths."

**25 · `your-turn`** · guess · YOUR TURN
- Learn: "Your turn: is the frame's outside rectangle similar to the photo?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yesangles` "Yes: all the angles are right", `yeseven` "Yes: the border is even all around", `no` "No", `markWrong: true`.
- Check: right `no`; wrong `yeseven`.
- After (right `no`): "No: 48/36 = 4/3 but 40/28 = 10/7. The angles match, but the sides aren't proportional."
- After (`yeseven`): "An even border adds the same 12 to each side. Adding doesn't keep a ratio: 48/36 ≠ 40/28."
- After (`yesangles`): "Right angles are only half the definition. 48/36 = 4/3 and 40/28 = 10/7: the sides aren't proportional."

**26 · `your-turn-why`** · reveal (TMT)
- Screen: the photo grows by 4/3 to width 48 mm, drawn blue, and stops at 37.3 mm tall inside the gold 40; the TMT (habit c).
- Learn: "Grow the photo to 48 wide and it is only about 37.3 tall, not 40. The frame's outside is a little too tall for the photo's shape."
- Teach: "Watch the photo grow to the frame's width."

**27 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the cartoon returns; the photo and the poster side by side, with "angles equal ✓" and "sides proportional ✓" in white.
- Learn: "Back to the poster: 27 by 36 has the photo's right angles and sides 9 times as long, so the poster is similar to the photo."
- Teach: "Watch the poster return."

**28 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "Similar polygons: corners paired, angles equal, sides proportional." / "△ABC ∼ △EFD: the letter order pairs the corners." / "Congruent means similar with ratio 1."
- Learn: "Keep these: similar polygons have equal matching angles and proportional matching sides, and the letter order says which match."
- Teach: "Read the three lines on screen."

**29 · `teaser`** · scene · TEASER
- Screen: a towering redwood and, far below, a small mirror on the ground.
- Learn: "Next: measuring one of the tallest trees on Earth with nothing but a small mirror."
- Teach: "Next: The A.A. Similarity Theorem"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `nine-times` | options | `[data-opt="p2736"]` | `[data-opt="p1213"]` |
| `rhombus-drag` | explore | `h.drag([0.5,2],[2.0,1.598])` (60°), `h.drag([2.0,1.598],[-1.621,1.121])` (135°) | none |
| `side-guess` | options | `[data-opt="fd"]` | `[data-opt="ef"]` |
| `fall-on` | choice | `h.tapWorld([9.6,3.2])` | `h.tapWorld([5.806,-0.208])` |
| `pentagon-guess` | options | `[data-opt="j"]` | `[data-opt="f"]` |
| `equilateral` | explore | `h.drag([3,-1],[4.5,-1])`, `h.drag([4.5,-1],[1.5,-1])` | none |
| `your-turn` | options | `[data-opt="no"]` | `[data-opt="yeseven"]` |

**Teacher's guide.**
- Big idea (about 13 minutes): two polygons have the same shape when their corners pair up so that matching angles are equal and matching sides are proportional; both conditions are needed.
- Concepts and how they're covered:
  - Enlarging by one factor keeps the shape: `nine-times`, `same-shape`, `ratios`, `other-way`.
  - Angles matter as well as sides: `angles`, `confess`, `rhombus-drag`.
  - The definition of similar polygons and the sign ∼: `definition`, `symbol`.
  - The letter order gives the equations: `order`, `angle-eqs`, `side-guess`, `side-eqs`, `why-letters`.
  - Congruent as similar with ratio 1: `ratio-one`.
  - Finding a correspondence: `pentagons`, `fall-on`, `correspondence`, `pentagon-guess`.
  - Families that are always similar: `equilateral`, `squares`.
  - Equal angles without proportional sides: `frame`, `your-turn`, `your-turn-why`.
- Examples: the photo (3 by 4) and the poster (27 by 36); rhombuses PICK (side 2, 60°) and FORD (side 3); △ABC ∼ △EFD; pentagons ABCDE ∼ HIJFG; equilateral △CAG and △NEY; the 36-by-28 mm photo in a 6 mm frame (48 by 40).
- Where students go wrong:
  - Adding the same amount to every side instead of multiplying (12 by 13; the frame).
  - Checking only the sides (rhombuses) or only the angles (rectangles).
  - Pairing corners by position or alphabet instead of by the letter order.
  - Thinking similar figures must face the same way.
  - Using "similar" in its everyday sense, "rather alike".
- Background:
  - For triangles, one condition is enough: equal angles force proportional sides (next lesson), and proportional sides force equal angles. For four or more sides, both are needed, as the rhombuses and the frame show.
  - All regular polygons with the same number of sides are similar; so are all circles.
  - Similarity behaves like congruence: every figure is similar to itself; if one figure is similar to a second, the second is similar to the first; and two figures similar to a third are similar to each other (next lesson).
  - An even border keeps a rectangle's shape only when the rectangle is a square.

### 3.4 `10-4-the-aa-similarity-theorem`: The A.A. Similarity Theorem

**From the source.** The opening scene: the tallest trees on Earth, the redwoods of the coast of northern California and southern Oregon, and a way to find a tree's height with a mirror laid faceup on level ground: stand where the treetop shows in the mirror; light leaves the mirror at the angle it arrives, and the tree and the person both stand straight, so two triangles have two pairs of equal angles. The text proves the A.A. Similarity Theorem (a copy of △ABC placed in the corner of △DEF, S.A.S., parallel lines, the Side-Splitter Corollary, and the same again at a second corner) and adds a corollary: two triangles similar to a third are similar to each other. Its problems give the mirror numbers (eyes 6 ft up, mirror 2 ft from the person and 115 ft from the tree: 345 ft), a tree measured by shadows (person 6 ft, BD = 20, DE = 10: 18 ft), and a river's width found from two right triangles (BA = 6, BC = 10, CD = 25: 15). Left out: the problem figures (lost; rebuilt from their numbers, D16); the river problem goes to the guide.

**Arc.**
- Hook: how tall is the redwood? (beats 2–6; held). Resolved in `resolve` and `resolve-solve` (23–24): △ABM ∼ △CDM by A.A., AB/6 = 115/2, AB = 345 ft.
- Confession: none (D25).
- Your turn (`your-turn`, 27): the tree measured by shadows. Tempting wrong answer: 12 ft, from using BD = 20 as the tree's shadow. Explained in `your-turn-why` (28): the tree's shadow is BE = 30.
- Takeaway (29); teaser (30): a camera made from a box.

**Colors.**

| Quantity | Color |
| --- | --- |
| tree scene: the mirror angles ∡AMB and ∡CMD | gold |
| tree scene: the third angles ∡A and ∡C (`third-angle` only) | pink |
| the tree's height AB (the unknown) | teal |
| MB = 115 ft | violet |
| MD = 2 ft | lavender |
| CD = 6 ft; right-angle marks; the light ray | white; the ray gray dashed |
| theorem figures: ∡A and ∡D (and ∡EGH) | gold |
| ∡B and ∡E | pink |
| ∡C and ∡F | violet |
| the copy's third side GH (and G₂H₂) | lavender |
| sides of △ABC and △DEF, compass arcs | white; arcs gray; one tick on EG and BA, two on EH and BC |
| shadow scene: the tree AB | teal |
| shadow scene: the tree's shadow BE | violet |
| shadow scene: DE | lavender |
| shadow scene: the shared ∡E | gold |
| shadow scene: CD, BD, right-angle marks | white |

**World.**
- Redwood (`redwoods`), box (−7, −3)–(7, 6): a tall redwood outline at x = −4 from y = −2.5 to 5.6; a person 0.5 tall at x = 2; a gray coastline.
- Mirror scene (`mirror`…`height-guess`, `resolve`, `resolve-solve`), not to scale (gray note "not to scale"): B (−5.5, −2) the tree's foot, A (−5.5, 4.2) its top; M (1.5, −2) the mirror; D (3.5, −2) the person's feet, C (3.5, −0.229) the eyes. MB = 7 and MD = 2 on screen; the ray A → M → C makes equal angles with the ground. Box (−7, −2.8)–(4.5, 4.8).
- Theorem figures (`fixed-shape`…`chain`): △ABC with ∡A 50°, ∡B 70°, ∡C 60°, BC 3, AB 3.392, AC 3.680: B (−7.5, −1.5), C (−4.5, −1.5), A (−6.34, 1.687). △DEF is △ABC at scale 1.6: E (−2.4, −1.5), F (2.4, −1.5), D (−0.544, 3.599); DE 5.427, EF 4.8, DF 5.888. Box (−8, −2.2)–(3, 4.2). Narrow: △ABC shifts by (5.1, 6.3) above △DEF (B (−2.4, 4.8), C (0.6, 4.8), A (−1.24, 7.987)); box (−3, −2.2)–(3, 8.6).
- `fixed-shape`: E fixed; the handle F on y = −1.5 with EF ∈ [1.5, 4.8], snap 0.3, start 4.8 (F (2.4, −1.5)); D is where the 70° ray from E meets the 60° ray from F. At EF = 3, D (−1.24, 1.687).
- The copy at E (`proof-idea`…`swap-in`): G (−1.24, 1.687) on ED with EG = BA = 3.392; H (0.6, −1.5) on EF with EH = BC = 3. The copy at D (`second-copy`): G₂ (−1.704, 0.412) on DE and H₂ (1.296, 0.412) on DF, with DG₂ = AB, DH₂ = AC; G₂H₂ ∥ EF.
- Third-triangle figures (`corollary`): three small triangles with angles 50°, 70°, 60° at scales 0.6, 0.9, 1.2, in a row (stacked on narrow).
- Shadow scene (`shadow`…`your-turn-why`), 1 unit = 5 ft: B (−4, −2), A (−4, 1.6) (18 ft), D (0, −2), C (0, −0.8) (6 ft), E (2, −2); BD = 4 (20 ft), DE = 2 (10 ft); line AE passes through C. Box (−5, −2.8)–(3, 2.4).

**Habits.**
- (a) Need → idea → do. The proof: `proof-need` (need: a triangle cut by a parallel inside △DEF) → `proof-idea` (idea: fit a copy of △ABC into the corner at E) → `copy-points`, `sas`, `parallel`, `split`, `swap-in` (do); then the same at D (`second-copy`) and `chain`.
- (b) Tint list: tree scene `['∡AMB', gold]`, `['∡CMD', gold]`, `['AB', teal]`, `['MB', violet]`, `['MD', lavender]` (`mirror`…`sides-question`, `resolve`, `resolve-solve`); `['∡A', pink]`, `['∡C', pink]` (`third-angle` only); theorem figures `['∡A', gold]`, `['∡D', gold]`, `['∡EGH', gold]`, `['∡B', pink]`, `['∡E', pink]`, `['∡C', violet]`, `['∡F', violet]`, `['GH', lavender]` (`fixed-shape`…`chain`); shadow scene `['AB', teal]`, `['BE', violet]`, `['DE', lavender]`, `['∡E', gold]` (`shadow`…`your-turn-why`). At most 3 per caption.
- (c) TMT steps (`CH10.eqs`):
  - `swap-in`: `\frac{EG}{ED} = \frac{EH}{EF}` → `\frac{BA}{ED} = \frac{BC}{EF}`; BA flies from the line `EG = BA`, BC from `EH = BC` (`extra`).
  - `chain`: the lines `\frac{BA}{ED} = \frac{BC}{EF}` and `\frac{BA}{ED} = \frac{AC}{DF}` → `\frac{BA}{ED} = \frac{BC}{EF} = \frac{AC}{DF}`; the second BA/ED fades into the first.
  - `resolve-solve`: `\frac{AB}{CD} = \frac{MB}{MD}` → `\frac{AB}{6} = \frac{115}{2}`; 6, 115 and 2 fly from the figure's labels (`extra`); then `AB = 6\cdot 115 \div 2 = 345` writes.
- (d) Live and morphing figures:
  - `fixed-shape` (live, the claim of A.A. for every size): the learner drags F to resize △DEF while ∡D = ∡A and ∡E = ∡B stay fixed; the readout shows DE/AB, EF/BC and DF/AC, always equal.
  - `proof-idea` (morph): a ghost copy of △ABC slides and turns into the corner at E.
  - `corollary` (morph): two triangles each slide onto a third.

**Beats.**

**2 · `redwoods`** · scene · HOOK
- Screen: a redwood grows up the screen beside a tiny person; a gray coastline.
- Learn: "The tallest trees on Earth are redwoods, growing near the coast of northern California and southern Oregon. How could we measure one?"
- Teach: "Watch the redwood grow."

**3 · `mirror`** · scene
- Screen: a small mirror appears on the ground; the person steps back until a gray dot of treetop shows in it.
- Learn: "One way: lay a small mirror faceup on level ground, then step back until you see the top of the tree in it."
- Teach: "Watch the person step back."

**4 · `light-path`** · reveal
- Screen: the ray draws from A to M to C; gold arcs mark ∡AMB and ∡CMD.
- Learn: "Light leaves a mirror at the same angle it arrives, so ∡AMB = ∡CMD."
- Teach: "Watch the ray bounce off the mirror."

**5 · `three-lengths`** · scene
- Screen: labels CD "6 ft" (white), MD "2 ft" (lavender), MB "115 ft" (violet), AB "?" (teal); right-angle marks at B and D.
- Learn: "The eyes are 6 feet up; the mirror is 2 feet from the person and 115 feet from the tree. Tree and person both stand straight."
- Teach: "Read the three lengths."

**6 · `height-guess`** · guess (held)
- Learn: "How tall is the tree? Guess now; we'll check at the end."
- Teach: "Tap 123 ft, 345 ft or 690 ft below."
- Do: `W.options` `h123` "123 ft", `h345` "345 ft", `h690` "690 ft". Held (D30).
- Check: right `h345`; wrong `h123`.
- After (any): "Saved. Your guess waits in its box until the end."

**7 · `triangles`** · reveal
- Screen: △ABM and △CDM fill faintly.
- Learn: "Two triangles appear: △ABM, with the tree, and △CDM, with the person. If they're similar, the tree's height will follow."
- Teach: "Watch the two triangles fill."

**8 · `angles-equal`** · reveal
- Screen: the gold mirror arcs pulse, then the right-angle marks at B and D.
- Learn: "Two pairs of angles are equal already: the mirror angles, and the right angles at B and D."
- Teach: "Watch the equal angles pulse."

**9 · `third-angle`** · guess
- Screen: pink "?" arcs at A and C.
- Learn: "What about the third angles, ∡A and ∡C?"
- Teach: "Tap one of the two boxes below."
- Do: `W.options` `equal` "They're equal too", `maybe` "Not necessarily".
- Check: right `equal`; wrong `maybe`.
- After (right `equal`): "Equal: each triangle's angles add to 180°, so when two pairs match, the third pair does too (the Third Angles Corollary)."
- After (`maybe`): "They must be equal: in each triangle the third angle is 180° minus the other two, and those match."

**10 · `sides-question`** · scene · (a) need
- Screen: `CH10.eqs` writes `\frac{AB}{CD} = \frac{MB}{MD}\;?` in gray.
- Learn: "All three angles match. But similar also needs proportional sides. Do equal angles force that?"
- Teach: "Read the question in gray."

**11 · `fixed-shape`** · explore (live)
- Screen: △ABC and △DEF with gold arcs at A and D, pink at B and E; `CH10.readout` rows DE/AB, EF/BC, DF/AC.
- Learn: "△DEF keeps ∡D = ∡A and ∡E = ∡B. Drag F to change its size, and watch the three side ratios."
- Teach: "Drag the white dot at F, twice."
- Do: `CH10.handle` id `F`, `project: CH10.onSegment([-0.9,-1.5],[2.4,-1.5], { snapT: 1/11 })` (EF in steps of 0.3).
- Done: two releases at two different sizes. Counter "sizes: n of 2".

**12 · `theorem`** · reveal
- Screen: `CH10.card` "The A.A. Similarity Theorem".
- Learn: "They stay equal: two angles fix the shape. This is the A.A. Similarity Theorem: two equal pairs of angles make triangles similar."
- Teach: "Read the card."

**13 · `proof-need`** · scene · (a) need
- Screen: △ABC and △DEF (scale 1.6) with their arcs; a gray Side-Splitter sketch flashes beside them.
- Learn: "To prove it, we must show the sides are proportional. The Side-Splitter Corollary could, but it needs a triangle cut by a parallel."
- Teach: "Watch the Side-Splitter sketch flash."

**14 · `proof-idea`** · guess · (a) idea
- Screen: a ghost copy of △ABC slides into the corner at E, along ED and EF (habit d).
- Learn: "Fit a copy of △ABC into the corner at E, along ED and EF. How does the copy's third side lie?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `par` "Parallel to DF", `cross` "Crossing DF", `on` "On top of DF".
- Check: right `par`; wrong `cross`.
- After (right `par`): "Parallel: the copy's angle at G equals ∡A, which equals ∡D. Equal corresponding angles mean parallel lines."
- After (`cross`): "It can't cross DF: the copy's angle at G equals ∡A, which equals ∡D, so its third side runs parallel to DF."
- After (`on`): "Only if the triangles were the same size. △ABC is smaller, so its copy's third side sits inside, parallel to DF."

**15 · `copy-points`** · reveal · (a) do
- Screen: the ghost fades; gray compass arcs mark G on ED and H on EF; one tick on EG and BA, two on EH and BC; GH draws.
- Learn: "To place the copy exactly, mark G on ED with EG = BA and H on EF with EH = BC. Draw GH."
- Teach: "Watch the compass mark G and H."

**16 · `sas`** · reveal · (a) do
- Screen: △GEH fills faintly; the pink arcs at E and B pulse.
- Learn: "EG = BA, EH = BC, and the angles between them are equal, ∡E = ∡B. So △GEH ≅ △ABC by S.A.S."
- Teach: "Watch the copy fit."

**17 · `parallel`** · reveal · (a) do
- Screen: a gold arc at G (∡EGH) joins those at A and D; GH turns lavender.
- Learn: "So ∡EGH = ∡A = ∡D. Equal corresponding angles: GH ∥ DF by the Corresponding Angles Test."
- Teach: "Watch GH turn lavender."

**18 · `split`** · reveal · (a) do
- Screen: `CH10.eqs` writes `EG = BA`, `EH = BC` (small, gray) and `\frac{EG}{ED} = \frac{EH}{EF}`.
- Learn: "GH is parallel to DF, so the Side-Splitter Corollary gives EG/ED = EH/EF."
- Teach: "Read the new proportion."

**19 · `swap-in`** · reveal (TMT) · (a) do
- Screen: the TMT (habit c).
- Learn: "Substitute EG = BA and EH = BC: BA/ED = BC/EF. Two pairs of sides are proportional."
- Teach: "Watch BA and BC take their places."

**20 · `second-copy`** · reveal
- Screen: the first copy fades; a copy fits into the corner at D: G₂ on DE, H₂ on DF, G₂H₂ lavender and parallel to EF; `CH10.eqs` writes `\frac{BA}{ED} = \frac{AC}{DF}`.
- Learn: "Fit a copy into the corner at D the same way. Its third side is parallel to EF, and the same steps give BA/ED = AC/DF."
- Teach: "Watch the second copy fit at D."

**21 · `chain`** · reveal (TMT)
- Screen: the TMT (habit c); `\triangle ABC \sim \triangle DEF` writes below.
- Learn: "Together: BA/ED = BC/EF = AC/DF. Equal angles and proportional sides, so △ABC ∼ △DEF."
- Teach: "Watch the two proportions join."

**22 · `corollary`** · reveal (morph)
- Screen: three triangles with the same angles; the two smaller ones each slide onto the largest, then onto each other; `CH10.card` "Third Triangle Similarity Corollary".
- Learn: "Two triangles similar to a third have its angles, so they're similar to each other: the Third Triangle Similarity Corollary."
- Teach: "Read the card."

**23 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the mirror scene returns with its arcs and labels; `CH10.eqs` writes `\frac{AB}{CD} = \frac{MB}{MD}` (the gray "?" from `sides-question` drops away).
- Learn: "Back to the tree: ∡AMB = ∡CMD and ∡B = ∡D, so △ABM ∼ △CDM by A.A. Then AB/CD = MB/MD."
- Teach: "Read the tree's proportion."

**24 · `resolve-solve`** · reveal (TMT) · HOOK RESOLVED
- Screen: the TMT (habit c); `AB = 345` writes; the "?" on AB becomes "345 ft"; the held options rebuild, lock and reveal.
- Learn: "AB/6 = 115/2, so AB = 6 · 115 ÷ 2 = 345. The tree is 345 feet tall."
- Teach: "Watch your saved guess return."
- After (right `h345`): "You guessed 345 feet: right."
- After (`h123`): "123 adds the lengths. Similar triangles multiply: the tree is 115/2 = 57.5 times as tall as the eyes are high."
- After (`h690`): "690 is 6 · 115: it forgets to divide by the 2 feet from the person to the mirror."

**25 · `shadow`** · scene
- Screen: the shadow scene draws on: the tree, the person standing in its shadow, the sun's gray ray through A and C to E; labels CD 6 ft, BD 20 ft, DE 10 ft.
- Learn: "With the sun: stand where your shadow's tip meets the tree's. The person is 6 feet tall, 20 feet from the tree and 10 from the tip."
- Teach: "Read the three lengths."

**26 · `shadow-sim`** · reveal
- Screen: a gold arc at E; right-angle marks at B and D; △ABE and △CDE outline in turn.
- Learn: "△ABE and △CDE share ∡E and both have a right angle, so △ABE ∼ △CDE by A.A."
- Teach: "Watch the two triangles outline."

**27 · `your-turn`** · guess · YOUR TURN
- Learn: "Your turn: how tall is the tree AB?"
- Teach: "Tap 12 ft, 18 ft or 30 ft below."
- Do: `W.options` `t12` "12 ft", `t18` "18 ft", `t30` "30 ft", `markWrong: true`. After: `\frac{AB}{6} = \frac{30}{10}` and `AB = 18` write.
- Check: right `t18`; wrong `t12`.
- After (right `t18`): "18 ft: AB/CD = BE/DE, with BE = 20 + 10 = 30. AB/6 = 30/10, so AB = 18."
- After (`t12`): "12 uses BD = 20 as the tree's shadow. The tree's shadow runs from B all the way to the tip E: 30 feet."
- After (`t30`): "30 is the shadow BE, not the tree. AB/6 = 30/10 gives AB = 18."

**28 · `your-turn-why`** · reveal
- Screen: BE glows violet across both pieces, with "20 + 10 = 30"; DE glows lavender.
- Learn: "Match whole sides: side BE of △ABE runs from the tree's foot to the tip, 20 + 10 = 30, and it matches DE. BD is only part of it."
- Teach: "Watch BE light up end to end."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: three lines: "Two pairs of equal angles: the triangles are similar (A.A.)." / "Then their matching sides are proportional." / "Two triangles similar to a third are similar to each other."
- Learn: "Keep this: for triangles, two equal pairs of angles are enough for similarity, and then the sides are proportional."
- Teach: "Read the three lines on screen."

**30 · `teaser`** · scene · TEASER
- Screen: a box with a pinhole in one wall; an upside-down candle flame glows on the far wall inside.
- Learn: "Next: a camera made from a box and a pinhole. Why is its picture upside down, and what sets its size?"
- Teach: "Next: The S.A.S. Similarity Theorem"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `height-guess` (held) | options | `[data-opt="h345"]` | `[data-opt="h123"]` |
| `third-angle` | options | `[data-opt="equal"]` | `[data-opt="maybe"]` |
| `fixed-shape` | explore | `h.drag([2.4,-1.5],[0.6,-1.5])` (EF = 3), `h.drag([0.6,-1.5],[1.8,-1.5])` (EF = 4.2) | none |
| `proof-idea` | options | `[data-opt="par"]` | `[data-opt="cross"]` |
| `your-turn` | options | `[data-opt="t18"]` | `[data-opt="t12"]` |

**Teacher's guide.**
- Big idea (about 14 minutes): for triangles, two pairs of equal angles are enough for similarity; then matching sides are proportional, and that measures what we can't reach.
- Concepts and how they're covered:
  - Two pairs of equal angles from a mirror: `mirror`, `light-path`, `triangles`, `angles-equal`.
  - The third pair comes free: `third-angle`.
  - Equal angles force proportional sides: `sides-question`, `fixed-shape`, `theorem`.
  - The proof (copy, S.A.S., parallel, Side-Splitter Corollary): `proof-need`…`chain`.
  - The Third Triangle Similarity Corollary: `corollary`.
  - Measuring heights: `resolve`, `resolve-solve`, `shadow`, `shadow-sim`, `your-turn`, `your-turn-why`.
- Examples: the redwood (eyes 6 ft, MD 2 ft, MB 115 ft: 345 ft); △ABC (50°, 70°, 60°) and △DEF at 1.6 times; the shadow (6 ft, 20 ft, 10 ft: 18 ft).
- Where students go wrong:
  - Adding lengths instead of setting up a proportion (123 ft).
  - Forgetting to divide (690 ft).
  - Using a piece (BD) instead of a whole side (BE).
  - Pairing sides that aren't opposite equal angles.
  - Thinking two equal angles are enough for any polygon (rectangles show they aren't).
- Background:
  - The second copy: with DG₂ = AB and DH₂ = AC, △G₂DH₂ ≅ △ABC by S.A.S., so ∡DG₂H₂ = ∡B = ∡E and G₂H₂ ∥ EF; the corollary gives DG₂/DE = DH₂/DF, that is, AB/DE = AC/DF.
  - If the triangles are the same size, the copy lands on △DEF itself and the triangles are congruent by A.S.A.
  - Problem to try (a river's width): two similar right triangles, △ABC ∼ △EDC, with BA = 6, BC = 10 and DC = 25. Then BA/DE = BC/DC, so DE = 15.
  - The mirror method works because light reflects at equal angles; a tilted mirror or uneven ground spoils it. The drawing is not to scale: the real tree is 57.5 times the eye height.

### 3.5 `10-5-the-sas-similarity-theorem`: The S.A.S. Similarity Theorem

**From the source.** The opening scene: a camera that takes recognizable pictures can be made from a box by poking a pinhole in the center of one wall; its image is upside down, and the image's size depends on how far the object is from the pinhole. In the drawing AB is the object, CD the image, P the pinhole; vertical angles make ∠APB = ∠CPD, and a second pair of equal angles (A.A.) or proportional sides around those angles (the new theorem) would make the triangles similar. The text proves the S.A.S. Similarity Theorem (G on ED with EG = BA, the parallel GH, the Side-Splitter Corollary, BC = EH, S.A.S., corresponding angles, A.A.), then shows that corresponding altitudes have the ratio of corresponding sides (PE/PF = AB/CD in the camera), proving it with two small right triangles and noting that the altitudes were drawn inside. Its problems give two segments crossing at R with RT/RI = RU/RN (which angle equals ∡T?) and a candle 6 inches from a wall with a pinhole card moved between them. Left out: the problems whose numbers are lost (D21); the flame's height is ours (D19). We name the camera's altitude feet X and Y, not E and F, so they never clash with △DEF (D20).

**Arc.**
- Hook: slide the pinhole card toward the candle; what happens to the image? (beats 2–5; held). Resolved in `resolve` (29): CD/AB = PY/PX, so CD = AB · PY/PX, which grows as the card nears the candle.
- Confession (`confess`, 25): both altitudes were drawn inside their triangles; an altitude can fall outside, and the proof needs small changes there.
- Your turn (`your-turn`, 26): segments crossing at R with RT/RI = RU/RN; which angle equals ∡T? Tempting wrong answer: ∡N, the angle in ∡T's "upside-down" position. Explained in `your-turn-why` (27): the ratio pairs RT with RI, so T pairs with I.
- Takeaway (30); teaser (31): a lopsided paper airplane.

**Colors.**

| Quantity | Color |
| --- | --- |
| the first equal pair: vertical angles ∡APB, ∡CPD; the given ∡B and ∡E; ∡TRU and ∡IRN | gold |
| the second equal pair: ∡A and ∡C in the camera (`upright`); ∡A, ∡EGH, ∡D in the proof and `alt-proof`; ∡T and ∡I | pink |
| the third pair: ∡C and ∡F (proof figures) | violet |
| the object's distance PX; the altitude BK in `alt-proof` | teal |
| the image's distance PY; the altitude EL in `alt-proof`; the parallel GH in the proof (no altitudes there) | lavender |
| the flame AB, the image CD, the sides of every triangle, the box, the card, the wall | white; rays and the box gray; one tick on EG and BA, two on EH and BC |

**World.**
- Box camera (`pinhole-box`, `upside-down`): a box outline (1, −1.5)–(7, 3.5) with a pinhole at (1, 1) in the center of its left wall; a candle at x = −2 (flame from y 0.5 to 1.5); inside, the image on the back wall x = 7, upside down. Box (−3.5, −2)–(7.5, 4).
- Candle, card and wall (`card`…`two-triangles`, `upright`…`altitude-guess`, `card-explore`, `resolve`), 1 unit = 1 inch (D19): flame A (0, 1.5) top, B (0, 0.5) bottom; the candle body (−0.3, −1)–(0.3, 0.5); the wall x = 6 from y = −1 to 3; the card a gray segment at x = p from y = −0.8 to 2.8 with the pinhole P = (p, 1). Image C (6, 1 − 0.5s) bottom, D (6, 1 + 0.5s) top, with s = (6 − p)/p. Feet X (0, 1) on AB and Y (6, 1) on CD; PX = p, PY = 6 − p. Start p = 3 (s = 1: C (6, 0.5), D (6, 1.5)). `altitude-guess` uses p = 4.5 (s = 1/3: C (6, 0.833), D (6, 1.167)). Box (−1, −1.2)–(7, 3.2).
- `sas-explore`: △ABC with ∡B = 70°, BA = 2, BC = 3: B (−7, −1.5), C (−4, −1.5), A (−6.316, 0.379). E (−2.5, −1.5); D = E + ED(0.342, 0.940) with ED ∈ [1, 6], snap 0.5, start 4 (D (−1.132, 2.259)); F = (−2.5 + EF, −1.5) with EF ∈ [1.5, 9], snap 0.75, start 4.5 (F (2, −1.5)). ED/BA and EF/BC both move in steps of 0.25. Box (−7.5, −2.2)–(7, 4.6). Narrow: △ABC shifts by (4.5, 6.5) above (B (−2.5, 5)); box (−3, −2.2)–(7, 7.4).
- Proof figures (`proof-need`…`second-angle`): 10.4's triangles with ∡B = ∡E = 70°: B (−7.5, −1.5), C (−4.5, −1.5), A (−6.34, 1.687); △DEF at scale 1.6: E (−2.4, −1.5), F (2.4, −1.5), D (−0.544, 3.599). G (−1.24, 1.687) on ED with EG = BA; H (0.6, −1.5) on EF. Box and narrow layout as in 10.4.
- `alt-proof`: the same triangles; K (−5.25, −0.201) the foot of B on AC, BK 2.598; L (1.2, 0.578) the foot of E on DF, EL 4.157.
- `confess`: an obtuse triangle with A₁ (−5, −1), C₁ (−3, −1), B₁ (−7, 1.2) (∡A₁ ≈ 132°); the altitude from B₁ meets line A₁C₁ at (−7, −1), outside, with A₁C₁ extended dashed. A copy at scale 1.6 sits to the right (stacked below on narrow).
- Your turn (`your-turn`, `your-turn-why`): R (0, 0), T (−3.6, 1.2), U (−3.2, −1.6), I (2.263, 1.131), N (2.263, −0.754); T, R, N on one line, U, R, I on another; RT/RI = RU/RN = 1.5. Box (−4.2, −2.2)–(3, 1.8). The `your-turn-why` motion is `CH10.motion` with `CH10.sim(I, R, T, R, { flip: true })`.

**Habits.**
- (a) Need → idea → do. The proof: `proof-need` (need: a triangle inside △DEF to compare with △ABC) → `proof-idea` (idea: through G draw the parallel to DF) → `construct`, `split`, `given`, `cancel`, `congruent`, `second-angle` (do). The altitude proof is short and has no construction beyond the altitudes.
- (b) Tint list: camera `['∡APB', gold]`, `['∡CPD', gold]`, `['PX', teal]`, `['PY', lavender]`, `['∡A', pink]`, `['∡C', pink]` (`card`…`one-pair`, `upright`…`altitude-guess`, `card-explore`, `resolve`); proof `['∡B', gold]`, `['∡E', gold]`, `['∡A', pink]`, `['∡D', pink]`, `['∡EGH', pink]`, `['GH', lavender]` (`sas-explore`…`second-angle`); `alt-proof` `['BK', teal]`, `['EL', lavender]`, `['∡A', pink]`, `['∡D', pink]`; your turn `['∡T', pink]`, `['∡I', pink]` (after the reveal only). At most 3 per caption.
- (c) TMT steps (`CH10.eqs`):
  - `split`: `\frac{EG}{ED} = \frac{EH}{EF}` → `\frac{BA}{ED} = \frac{EH}{EF}`; BA flies from the line `EG = BA` (`extra`).
  - `given`: the lines `\frac{BA}{ED} = \frac{BC}{EF}` (given) and `\frac{BA}{ED} = \frac{EH}{EF}` → `\frac{BC}{EF} = \frac{EH}{EF}`; the two BA/ED fade together.
  - `cancel`: `\frac{BC}{EF} = \frac{EH}{EF}` → `BC = EH`; the two EFs fade (multiplying both sides by EF).
  - `second-angle`: `\measuredangle A = \measuredangle EGH` → `\measuredangle A = \measuredangle D`; ∡D flies from the line `\measuredangle EGH = \measuredangle D` (`extra`).
  - `resolve`: `\frac{CD}{AB} = \frac{PY}{PX}` → `CD = AB\cdot\frac{PY}{PX}`; AB crosses to the right side.
- (d) Live and morphing figures:
  - `sas-explore` (live, the claim of S.A.S. Similarity for every pair of side lengths): the learner drags D and F along the two sides of ∡E; the readout shows ED/BA, EF/BC, ∡D beside ∡A and ∡F beside ∡C; the angles match exactly when the ratios do.
  - `card-explore` (live, the hook's claim for every card position): the learner slides the card between candle and wall; PX, PY and CD/AB = PY/PX update, and the image on the wall grows and shrinks.
  - `your-turn-why` (morph): △IRN turns over and shrinks onto △TRU.

**Beats.**

**2 · `pinhole-box`** · scene · HOOK
- Screen: a closed box draws on; a pinhole opens in the center of one wall; a candle burns outside.
- Learn: "A camera that takes real pictures can be made from a closed box: just poke a pinhole in the center of one wall."
- Teach: "Watch the box and the pinhole draw on."

**3 · `upside-down`** · reveal
- Screen: the box turns see-through; gray rays from the flame's top and bottom cross at the pinhole; an upside-down flame appears on the back wall.
- Learn: "Light from the top of the flame passes through the pinhole and lands low; light from the bottom lands high. The image is upside down."
- Teach: "Watch the rays cross at the pinhole."

**4 · `card`** · scene
- Screen: the box opens out into a candle, a card with a pinhole, and a wall 6 inches from the candle; labels A, B (flame), P (pinhole), C, D (image).
- Learn: "The same idea, opened up: a candle 6 inches from a wall, and between them a card with a pinhole. AB is the flame and CD its image."
- Teach: "Read the labels A, B, P, C and D."

**5 · `move-guess`** · guess (held)
- Learn: "Slide the card from the wall toward the candle. What happens to the image? Guess now; we'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `grows` "It grows", `shrinks` "It shrinks", `same` "It stays the same size". Held (D30).
- Check: right `grows`; wrong `shrinks`.
- After (any): "Saved. Your guess waits in its box until the end."

**6 · `two-triangles`** · reveal
- Screen: △APB and △CPD fill faintly.
- Learn: "The rays make two triangles that meet at the pinhole: △APB on the candle's side and △CPD on the wall's side."
- Teach: "Watch the two triangles fill."

**7 · `vertical`** · reveal
- Screen: gold arcs at P for ∡APB and ∡CPD.
- Learn: "∡APB and ∡CPD are vertical angles, so they're equal by the Vertical Angle Theorem."
- Teach: "Watch the two angles at P light up."

**8 · `one-pair`** · scene
- Screen: the four sides at P (PA, PB, PC, PD) glow white in turn.
- Learn: "One pair of equal angles. A.A. would need a second pair. Could the sides around the equal angles do the job instead?"
- Teach: "Watch the sides around P glow."

**9 · `sas-explore`** · explore (live)
- Screen: △ABC and △DEF with gold arcs at B and E; `CH10.readout` rows ED/BA, EF/BC, then ∡D beside ∡A and ∡F beside ∡C.
- Learn: "∡E = ∡B. Drag D and F along the sides of ∡E. When ED/BA equals EF/BC, compare the other angles."
- Teach: "Drag the dots at D and F; match the two ratios."
- Do: `CH10.handle` id `D`, `project: CH10.onRay(E, [0.342,0.940], { min: 1, max: 6, snap: 0.5 })`; `CH10.handle` id `F`, `project: CH10.onRay(E, [1,0], { min: 1.5, max: 9, snap: 0.75 })`.
- Done: one release with the two ratios equal and one with them unequal. Counter "ratios equal: not yet · unequal: not yet".

**10 · `theorem`** · reveal
- Screen: `CH10.card` "The S.A.S. Similarity Theorem".
- Learn: "When the ratios match, the other angles match too. This is the S.A.S. Similarity Theorem."
- Teach: "Read the card."

**11 · `including`** · reveal
- Screen: BA and BC glow around ∡B; a gray S.A.S. congruence card from earlier slides in beside the new one.
- Learn: "The sides "including" ∡B are the two that form it, as an included angle lies between two sides. Like S.A.S., but proportional, not equal."
- Teach: "Compare the two cards."

**12 · `proof-need`** · scene · (a) need
- Screen: the proof triangles with gold arcs at B and E; `CH10.eqs` writes the given `\frac{BA}{ED} = \frac{BC}{EF}`.
- Learn: "To prove it, we'll find a second pair of equal angles and use A.A. We need a triangle inside △DEF to compare with △ABC."
- Teach: "Read what we are given."

**13 · `proof-idea`** · guess · (a) idea
- Screen: G appears on ED with EG = BA (one tick on each).
- Learn: "Mark G on ED with EG = BA. Which line through G should we draw?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `par` "The line parallel to DF", `gf` "The segment GF", `perp` "The perpendicular to ED".
- Check: right `par`; wrong `gf`.
- After (right `par`): "The parallel to DF: it gives a Side-Splitter proportion, and a corresponding angle at G equal to ∡D."
- After (`gf`): "GF makes a triangle but no parallel, so nothing gets split. The line through G parallel to DF does both jobs."
- After (`perp`): "A perpendicular gives right angles, which △ABC may not have. The parallel to DF copies ∡D at G."

**14 · `construct`** · reveal · (a) do
- Screen: the line through G parallel to DF draws lavender and meets EF at H.
- Learn: "Through G there is exactly one parallel to DF (the Parallel Postulate). Draw it; it meets EF at H."
- Teach: "Watch GH draw on, parallel to DF."

**15 · `split`** · reveal (TMT) · (a) do
- Screen: `CH10.eqs` writes `EG = BA` (small, gray) and `\frac{EG}{ED} = \frac{EH}{EF}`, then the TMT.
- Learn: "The Side-Splitter Corollary gives EG/ED = EH/EF. Since EG = BA, BA/ED = EH/EF."
- Teach: "Watch BA replace EG."

**16 · `given`** · reveal (TMT) · (a) do
- Screen: the given line and the new one; the TMT.
- Learn: "We were given BA/ED = BC/EF. Both BC/EF and EH/EF equal BA/ED, so BC/EF = EH/EF."
- Teach: "Watch the two ratios meet."

**17 · `cancel`** · reveal (TMT) · (a) do
- Screen: the TMT to `BC = EH`; two ticks appear on EH, matching BC.
- Learn: "Multiply both sides by EF: BC = EH."
- Teach: "Watch EF cancel."

**18 · `congruent`** · reveal · (a) do
- Screen: △GEH fills faintly; a ghost of △ABC slides onto it and fits; a pink arc at G.
- Learn: "So △ABC ≅ △GEH by S.A.S.: BA = EG, ∡B = ∡E and BC = EH. Then ∡A = ∡EGH."
- Teach: "Watch the copy fit △ABC."

**19 · `second-angle`** · reveal (TMT) · (a) do
- Screen: `CH10.eqs` writes `\measuredangle EGH = \measuredangle D` (gray, small) and `\measuredangle A = \measuredangle EGH`, then the TMT; pink arcs at A and D; `\triangle ABC \sim \triangle DEF` writes.
- Learn: "GH ∥ DF, so ∡EGH = ∡D (Corresponding Angles Property). So ∡A = ∡D: a second pair. By A.A., △ABC ∼ △DEF."
- Teach: "Watch ∡D replace ∡EGH."

**20 · `upright`** · reveal
- Screen: back to the candle at p = 3; AB and CD glow; pink arcs at A and C.
- Learn: "Back at the pinhole: the flame and its image both stand upright, so AB ∥ CD and alternate interior angles make ∡A = ∡C."
- Teach: "Watch ∡A and ∡C light up."

**21 · `altitudes-show`** · reveal
- Screen: `\triangle APB \sim \triangle CPD` writes (A.A.); PX draws teal to the flame and PY lavender to the image, with right-angle marks.
- Learn: "With the vertical angles, △APB ∼ △CPD by A.A. Draw their altitudes from P: PX to the flame and PY to the image."
- Teach: "Watch the two altitudes draw on."

**22 · `altitude-guess`** · guess
- Screen: the card slides to p = 4.5; the image shrinks to one third of the flame; "1/3" in gray beside CD.
- Learn: "Now the image is one third as tall as the flame. How does PY compare with PX?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `third` "PY is one third of PX", `eq` "PY = PX", `ninth` "PY is one ninth of PX". After: labels PX = 4.5 in and PY = 1.5 in.
- Check: right `third`; wrong `eq`.
- After (right `third`): "One third: PX = 4.5 inches and PY = 1.5. The altitudes have the same ratio as the sides."
- After (`eq`): "PX = 4.5 inches and PY = 1.5: not equal. The smaller triangle's altitude is smaller too, one third as long."
- After (`ninth`): "One ninth is one third squared. In similar triangles every length shrinks by the same ratio: one third."

**23 · `alt-theorem`** · reveal
- Screen: `CH10.card` "Corresponding Altitudes Theorem".
- Learn: "This is the Corresponding Altitudes Theorem: in similar triangles, corresponding altitudes have the ratio of corresponding sides."
- Teach: "Read the card."

**24 · `alt-proof`** · reveal
- Screen: the proof triangles with altitudes BK (teal) and EL (lavender), right-angle marks at K and L, pink arcs at A and D; △ABK and △DEL fill.
- Learn: "Why: △ABK and △DEL have right angles at K and L, and ∡A = ∡D. By A.A. they're similar, so BK/EL = AB/DE."
- Teach: "Watch the two small right triangles fill."

**25 · `confess`** · scene · CONFESSION
- Screen: the obtuse pair; the altitude from B₁ falls outside, with A₁C₁ extended dashed.
- Learn: "I have to confess: I drew both altitudes inside their triangles. One can fall outside; the proof then needs small changes, and the theorem still holds."
- Teach: "Watch an altitude fall outside."

**26 · `your-turn`** · guess · YOUR TURN
- Screen: TN and UI cross at R; gold arcs at R for ∡TRU and ∡IRN; `CH10.eqs` writes `\frac{RT}{RI} = \frac{RU}{RN}`.
- Learn: "Your turn: TN and UI cross at R, and RT/RI = RU/RN. Which angle must equal ∡T?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `i` "∡I", `n` "∡N", `u` "∡U", `markWrong: true`. After: pink arcs at T and I; `\triangle TRU \sim \triangle IRN` writes.
- Check: right `i`; wrong `n`.
- After (right `i`): "∡I: the vertical angles at R are equal and the sides around them are proportional, so △TRU ∼ △IRN, T with I."
- After (`n`): "∡N sits where ∡T would land in an upside-down image. But the ratio pairs RT with RI, so T pairs with I."
- After (`u`): "∡U is in the same triangle as ∡T. The matching angle is in the other triangle: ∡I."

**27 · `your-turn-why`** · reveal (morph)
- Screen: △IRN turns over and shrinks onto △TRU (habit d); I lands on T, N on U.
- Learn: "Let the ratio pair the letters: RT with RI, RU with RN. Turn △IRN over onto △TRU, and I lands on T, not N."
- Teach: "Watch △IRN turn over onto △TRU."

**28 · `card-explore`** · explore (live)
- Screen: candle, card and wall at p = 3; `CH10.readout` rows PX (teal), PY (lavender), CD/AB = PY/PX.
- Learn: "Now slide the card between the candle and the wall. Watch PX, PY and the image."
- Teach: "Drag the card toward the candle, then back."
- Do: `CH10.handle` id `P`, `project: CH10.onSegment([1.5,1],[5,1], { snapT: 1/14 })` (p in steps of 0.25); the card and the rays follow.
- Done: one release with p ≤ 2 and one with p ≥ 4. Counter "near the candle: not yet · near the wall: not yet".

**29 · `resolve`** · reveal (TMT) · HOOK RESOLVED
- Screen: `CH10.eqs` writes `\frac{CD}{AB} = \frac{PY}{PX}`, then the TMT; the card glides toward the candle and the image grows; the held options rebuild, lock and reveal.
- Learn: "By the Corresponding Altitudes Theorem, CD = AB · PY/PX. Toward the candle, PX shrinks and PY grows, so the image grows."
- Teach: "Watch your saved guess return."
- After (right `grows`): "You guessed it grows: right."
- After (`shrinks`): "Toward the candle, PX gets smaller and PY bigger, so PY/PX and the image grow."
- After (`same`): "The image's size is AB · PY/PX, and PY/PX changes as the card moves: it grows toward the candle."

**30 · `takeaway`** · scene · TAKEAWAY
- Screen: two lines: "One equal angle + proportional sides around it: the triangles are similar (S.A.S. Similarity)." / "Corresponding altitudes have the ratio of corresponding sides."
- Learn: "Keep these: one equal angle with proportional sides around it makes triangles similar, and their altitudes keep the same ratio."
- Teach: "Read the two lines on screen."

**31 · `teaser`** · scene · TEASER
- Screen: a paper airplane seen from above, one wing visibly longer.
- Learn: "Next: a paper airplane with one wing longer than the other. Where does its center line meet the back edge?"
- Teach: "Next: The Angle Bisector Theorem"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `move-guess` (held) | options | `[data-opt="grows"]` | `[data-opt="shrinks"]` |
| `sas-explore` | explore | `h.drag([-1.132,2.259],[-1.474,1.320])` (ED = 3: both ratios 1.5), `h.drag([2,-1.5],[3.5,-1.5])` (EF = 6: 2 against 1.5) | none |
| `proof-idea` | options | `[data-opt="par"]` | `[data-opt="gf"]` |
| `altitude-guess` | options | `[data-opt="third"]` | `[data-opt="eq"]` |
| `your-turn` | options | `[data-opt="i"]` | `[data-opt="n"]` |
| `card-explore` | explore | `h.drag([3,1],[1.5,1])`, `h.drag([1.5,1],[4.5,1])` | none |

**Teacher's guide.**
- Big idea (about 15 minutes): one equal angle with proportional sides around it is enough for triangles to be similar; in similar triangles every length, altitudes included, keeps the same ratio.
- Concepts and how they're covered:
  - The pinhole camera's two triangles and their vertical angles: `pinhole-box`…`one-pair`.
  - S.A.S. Similarity and the word "including": `sas-explore`, `theorem`, `including`.
  - The proof (parallel, Side-Splitter Corollary, S.A.S., corresponding angles, A.A.): `proof-need`…`second-angle`.
  - The camera's triangles are similar by A.A.: `upright`, `altitudes-show`.
  - Corresponding altitudes: `altitude-guess`, `alt-theorem`, `alt-proof`, `confess`.
  - Pairing corners from a proportion: `your-turn`, `your-turn-why`.
  - The camera's image size: `card-explore`, `resolve`.
- Examples: the candle 6 inches from the wall (flame 1 inch, our choice); △ABC with ∡B = 70°, BA = 2, BC = 3 and its matches; △ABC ∼ △DEF at 1.6 times; crossing segments with RT/RI = RU/RN = 1.5.
- Where students go wrong:
  - Using sides that don't include the equal angle.
  - Pairing corners by position instead of by the proportion (∡N).
  - Thinking a closer object gives a smaller image.
  - Squaring the ratio for lengths (one ninth).
  - Forgetting that "including" sides are the two sides that form the angle.
- Background:
  - Either route proves the camera's triangles similar: a second pair of equal angles (A.A., used here) or, if the lengths PA, PB, PC, PD were measured, proportional sides around the vertical angles (S.A.S. Similarity).
  - The outside-altitude case: if the altitude from B meets line AC outside the segment, △ABK still has a right angle at K, and its angle at A is the supplement of ∡BAC; the matching angle in △DEL is the supplement of the equal ∡D, so the small triangles are still similar by A.A.
  - The image's size: CD = AB · (6 − p)/p for a card p inches from the candle. At p = 3 the image equals the flame; at p = 1.5 it is 3 times as tall; at p = 5, one fifth.
  - Real pinhole cameras: a smaller hole makes a sharper but dimmer picture.

### 3.6 `10-6-the-angle-bisector-theorem`: The Angle Bisector Theorem

**From the source.** The opening scene: the magazine Scientific American once held a paper airplane contest with more than 11,000 entries. Most paper airplanes are symmetric: the wings match in length and make equal angles with the center line. A lopsided plane is drawn with ∠ABD = ∠DBC, front edges BA = 7 in and BC = 8 in, and A, D, C in line because the plane is flat; the question is how D divides the back edge. The text notes that △ABD and △DBC need not be similar and that the Side-Splitter needs a parallel; it extends AB, draws CE ∥ DB through C, applies the Side-Splitter Theorem in △AEC (AD/DC = AB/BE), shows ∠3 = ∠4 (corresponding and alternate interior angles with ∠1 = ∠2), so BC = BE, and substitutes. Its problems give △OER (perimeter 120 mm, RV bisects ∠ORE, OV = 18, VE = 27) and △AON (AU bisects ∠OAN, NR bisects ∠ONA, OR = 15, RA = 20, ON = 30), and an origami plane. Left out: the photo of the three winning planes and the question about them (lost, D23); the origami plane (guide).

**Arc.**
- Hook: how does the center line of the lopsided plane divide its back edge? (beats 2–6; held). Resolved in `resolve` (27): AD/DC = 7/8; on a symmetric plane the ratio is 1 and D is the midpoint.
- Confession: none (D25).
- Your turn (`your-turn`, 24): △OER with perimeter 120; find RO and RE. Tempting wrong answer: RO = 45, RE = 30, pairing each side with the far piece. Explained in `your-turn-why` (25): each side goes with the piece it touches.
- Takeaway (28); teaser (29): baseball and softball diamonds.

**Colors.**

| Quantity | Color |
| --- | --- |
| the first side beside the bisected angle: AB = 7 in; NO, AO, RO in the problems | gold |
| the second side: BC = 8 in; BE once shown equal to BC; NA, AN, RE in the problems | pink |
| the piece of the far side touching the first side: AD; OR, OU, OV | violet |
| the other piece: DC; RA, UN, VE | teal |
| the two halves of the bisected angle ∡1, ∡2; then ∡3 and ∡4 once shown equal to them | lavender |
| BE before it is shown equal to BC; CE; the paper, the fold lines | white (BE dashed); paper fill gray 0.15 |

**World.**
- Contest (`contest`): five small paper airplanes cross the stage on gray dashed paths; box (−7, −4)–(7, 4).
- Symmetric plane (`symmetric`): nose (−4, 0), wingtips (3, 3) and (3, −3), back edge on x = 3; wings about 7.6 long at 23.2° on each side of the center line; box (−5, −4)–(4, 4). Tick marks show the equal wings, lavender arcs the equal angles.
- Lopsided plane (`lopsided`…`drag-apex`, `resolve`), 1 unit = 1 inch, horizontal on wide stages: B (−4, 0) the nose; the center line BD along the x-axis; A (2.344, 2.958), C (3.25, −3.381), D (2.767, 0) on AC. AB = 7, BC = 8, AD 2.988, DC 3.415 (ratio 0.875); ∡ABC 50° (∡1 = ∡2 = 25°), ∡A 73.1°, ∡C 56.9°. Box (−5, −4)–(4, 3.6).
- `drag-apex`: A and C fixed; the handle B with bounds x ∈ [−8, −1], y ∈ [−2.5, 2.5]. D is the point where the bisector of ∠ABC meets AC, found geometrically (from the angle, not from the theorem). AB = BC exactly when B lies on the perpendicular bisector of AC, y = −0.2115 + 0.1429(x − 2.797) (for example (−4, −1.183)). Box (−8.6, −4)–(4, 3.6).
- Proof figure (`need-parallel`…`substitute`): E (−11.25, −3.381) on line AB extended past B, BE = 8; CE horizontal, parallel to BD; ∡3 = ∡BEC = 25°, ∡4 = ∡BCE = 25°, ∡EBC 130°. Box (−11.8, −4)–(4, 3.6).
- Narrow stages (D24): every plane figure turns a quarter turn so the nose points up, (x, y) → (y, −x): B (0, 4), A (2.958, −2.344), C (−3.381, −3.25), D (0, −2.767), E (−3.381, 11.25). Plane box (−4, −3.8)–(3.6, 4.6); proof box (−4, −3.8)–(3.6, 11.8).
- △AON (`aon`…`aon-second`), 1 unit = 5 mm: O (0, 0), N (6, 0), A (1.75, 6.778); R (0.75, 2.905) on OA, U (2.8, 0) on ON. OA 35, AN 40, ON 30, OR 15, RA 20, OU 14, UN 16; angles O 75.5°, A 46.6°, N 57.9°. Box (−0.6, −0.6)–(6.6, 7.4).
- △OER (`your-turn`…`oer-kind`), 1 unit = 5 mm: O (0, 0), E (9, 0), R (2, 5.657); V (3.6, 0). RO 30, RE 45, OE 45, OV 18, VE 27; angles O 70.5°, E 38.9°, R 70.5°. Box (−0.6, −0.6)–(9.6, 6.3).

**Habits.**
- (a) Need → idea → do. The proof: `similar-try` and `need-parallel` (need: no similar triangles, and no parallel for the Side-Splitter) → `idea` (idea: which parallel to BD? a short pause, then the line through C, meeting AB extended at E) → `split`, `corr`, `alt`, `angles-chain`, `iso-sides`, `substitute` (do). Three beats of construction: `need-parallel`, `idea`, `split`.
- (b) Tint list: `['AB', gold]`, `['BC', pink]`, `['AD', violet]`, `['DC', teal]`, `['∡1', lavender]`, `['∡2', lavender]`, `['∡3', lavender]`, `['∡4', lavender]` (`lopsided`…`substitute`, `resolve`); `['BE', pink]` from `iso-sides` on; AON `['ON', gold]`, `['NA', pink]`, `['OR', violet]`, `['RA', teal]` (`aon`, `aon-guess`), then `['AO', gold]`, `['AN', pink]`, `['OU', violet]`, `['UN', teal]` (`aon-second`); OER `['RO', gold]`, `['RE', pink]`, `['OV', violet]`, `['VE', teal]` (`your-turn`…`oer-kind`). At most 3 per caption.
- (c) TMT steps (`CH10.eqs`):
  - `angles-chain`: `\measuredangle 1 = \measuredangle 2` → `\measuredangle 3 = \measuredangle 4`; ∡3 flies from the line `\measuredangle 3 = \measuredangle 1`, ∡4 from `\measuredangle 4 = \measuredangle 2` (`extra`).
  - `substitute`: `\frac{AD}{DC} = \frac{AB}{BE}` → `\frac{AD}{DC} = \frac{AB}{BC}`; BC flies from the line `BE = BC` (`extra`).
  - `resolve`: `\frac{AD}{DC} = \frac{AB}{BC}` → `\frac{AD}{DC} = \frac{7}{8}`; 7 and 8 fly from the edge labels (`extra`).
- (d) Live and morphing figures:
  - `drag-apex` (live, the claim of the theorem for every triangle): the learner drags B; BD stays the bisector; the readout shows AD/DC and AB/BC, always equal, and both equal 1 only when AB = BC.
  - `idea` (morph): gray lines parallel to BD sweep across the figure and settle on the one through C.

**Beats.**

**2 · `contest`** · scene · HOOK
- Screen: paper airplanes glide across the stage.
- Learn: "The magazine Scientific American once held a paper airplane contest. More than 11,000 planes were entered."
- Teach: "Watch the paper airplanes fly."

**3 · `symmetric`** · scene
- Screen: a symmetric plane seen from above; ticks mark its equal wings, lavender arcs its equal angles at the nose.
- Learn: "Most paper airplanes are symmetric: the two wings are equally long and make equal angles with the center line."
- Teach: "Watch the two wings match."

**4 · `lopsided`** · scene
- Screen: the lopsided plane draws on; labels AB "7 in" (gold), BC "8 in" (pink); the center line BD and lavender arcs ∡1 = ∡2.
- Learn: "This plane is lopsided: its front edges are 7 and 8 inches long. But its center line still cuts the angle at the nose in half."
- Teach: "Read the two edge lengths."

**5 · `flat`** · scene
- Screen: the back edge AC glows; D appears where the center line meets it; AD violet and DC teal.
- Learn: "The plane is flat, so its back edge AC is a straight line. The center line meets the back edge at D."
- Teach: "Watch D appear on the back edge."

**6 · `edges-guess`** · guess (held)
- Learn: "How does D divide the back edge? Guess now; we'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `equal` "AD = DC", `r78` "AD/DC = 7/8", `r87` "AD/DC = 8/7". Held (D30).
- Check: right `r78`; wrong `equal`.
- After (any): "Saved. Your guess waits in its box until the end."

**7 · `bisects`** · reveal
- Screen: the paper fill fades, leaving △ABC with BD.
- Learn: "As a triangle: BD bisects ∠ABC, so ∡1 = ∡2. AB = 7 and BC = 8."
- Teach: "Watch the plane become △ABC."

**8 · `drag-apex`** · explore (live)
- Screen: `CH10.readout` rows AD/DC (violet over teal) and AB/BC (gold over pink), two decimals.
- Learn: "Drag B to reshape the triangle; BD always bisects ∠B. Compare AD/DC with AB/BC."
- Teach: "Drag the white dot at B, three times."
- Do: `CH10.handle` id `B`, bounds as in *World*.
- Done: three releases at three different places. Counter "tries: n of 3".

**9 · `theorem`** · reveal
- Screen: `CH10.card` "The Angle Bisector Theorem (in a triangle)".
- Learn: "They always match. This is the Angle Bisector Theorem: a bisector cuts the opposite side in the ratio of the other two sides."
- Teach: "Read the card."

**10 · `name`** · scene
- Screen: a small gray angle with its bisector and "each half is half the whole" appears beside the card, then fades.
- Learn: "Earlier, this name went to a simpler fact: each half of a bisected angle is half the whole. Here it means the theorem on the card."
- Teach: "Compare the gray note with the card."

**11 · `similar-try`** · guess · (a) need
- Screen: △ABD and △DBC fill faintly.
- Learn: "To prove it, could we use similar triangles? Are △ABD and △DBC similar?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `no` "Not necessarily", `aa` "Yes, by A.A.", `sas` "Yes, by S.A.S. Similarity". After: angle readings at A (73°) and C (57°) appear.
- Check: right `no`; wrong `aa`.
- After (right `no`): "Not necessarily: they share only ∡1 = ∡2. Their angles at A and C differ here, 73° and 57°."
- After (`aa`): "A.A. needs two pairs. ∡1 = ∡2 is one, but the angles at A and C differ: 73° and 57°."
- After (`sas`): "S.A.S. Similarity needs proportional sides around the equal angles, and that's what we're trying to prove."

**12 · `need-parallel`** · scene · (a) need
- Screen: a gray Side-Splitter sketch flashes beside the triangle.
- Learn: "The Side-Splitter Theorem gives ratios like AD/DC, but it needs a line parallel to a side of a triangle. We don't have one yet."
- Teach: "Watch the Side-Splitter sketch flash."

**13 · `idea`** · reveal · (a) idea
- Screen: "Which parallel to BD?" in gray; a 1.5 s pause; gray parallels sweep across (habit d) and settle on the line through C; AB extends past B (white dashed) and meets it at E.
- Learn: "Which line parallel to BD would help? … Through C: extend AB past B until it meets that line, at E."
- Teach: "Watch the parallel through C find E."

**14 · `split`** · reveal · (a) do
- Screen: △AEC outlines; `CH10.eqs` writes `\frac{AD}{DC} = \frac{AB}{BE}`.
- Learn: "In △AEC, BD is parallel to EC, so the Side-Splitter Theorem gives AD/DC = AB/BE. Now we need BE."
- Teach: "Read the new proportion."

**15 · `isosceles-guess`** · guess · (a) do
- Screen: △BCE fills faintly.
- Learn: "Look at △BCE. What kind of triangle is it?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `iso` "Isosceles", `equi` "Equilateral", `right` "Right".
- Check: right `iso`; wrong `equi`.
- After (right `iso`): "Isosceles. The next steps show why: its angles at E and C are equal."
- After (`equi`): "Its angle at B is 130° here, so it can't be equilateral. Its angles at E and C are equal: isosceles."
- After (`right`): "None of its angles is right: 25°, 25° and 130°. Two equal angles make it isosceles."

**16 · `corr`** · reveal · (a) do
- Screen: arcs ∡3 at E and ∡1 at B light up.
- Learn: "BD ∥ EC, cut by line AE: ∡3 = ∡1 by the Corresponding Angles Property."
- Teach: "Watch ∡3 and ∡1 light up."

**17 · `alt`** · reveal · (a) do
- Screen: arcs ∡4 at C and ∡2 at B light up.
- Learn: "Cut by BC: ∡4 = ∡2 by the Alternate Interior Angles Property."
- Teach: "Watch ∡4 and ∡2 light up."

**18 · `angles-chain`** · reveal (TMT) · (a) do
- Screen: `CH10.eqs` writes `\measuredangle 3 = \measuredangle 1`, `\measuredangle 4 = \measuredangle 2` (small, gray) and `\measuredangle 1 = \measuredangle 2`, then the TMT.
- Learn: "∡1 = ∡2, so by substitution ∡3 = ∡4: △BCE has two equal angles."
- Teach: "Watch ∡3 and ∡4 take their places."

**19 · `iso-sides`** · reveal · (a) do
- Screen: BE turns pink and solid, like BC; `BE = BC` writes.
- Learn: "Equal angles face equal sides (the Isosceles Triangle Converse): BE = BC."
- Teach: "Watch BE turn pink like BC."

**20 · `substitute`** · reveal (TMT) · (a) do
- Screen: the TMT (habit c); E and CE fade.
- Learn: "Substitute BC for BE: AD/DC = AB/BC. That proves the theorem."
- Teach: "Watch BC take BE's place."

**21 · `aon`** · scene
- Screen: △AON draws on with NR (lavender arcs at N); labels ON 30 (gold), OR 15 (violet), RA 20 (teal), NA "?" (pink).
- Learn: "In △AON, NR bisects ∠ONA. OR = 15, RA = 20 and ON = 30."
- Teach: "Read the three lengths."

**22 · `aon-guess`** · guess
- Learn: "How long is NA?"
- Teach: "Tap 40, 22.5 or 35 below."
- Do: `W.options` `a40` "40", `a225` "22.5", `a35` "35". After: `\frac{15}{20} = \frac{30}{NA}` and `NA = 40` write.
- Check: right `a40`; wrong `a225`.
- After (right `a40`): "40: OR/RA = ON/NA, so 15/20 = 30/NA and 15 · NA = 600, NA = 40."
- After (`a225`): "22.5 pairs OR with NA. Each piece goes with the side it touches: OR with ON, RA with NA."
- After (`a35`): "35 adds 5, as RA adds 5 to OR. Ratios multiply: 15/20 = 30/NA gives 40."

**23 · `aon-second`** · reveal
- Screen: NR fades; AU bisects ∠OAN (lavender arcs at A); labels AO 35 (gold), AN 40 (pink); U splits ON into OU 14 (violet) and UN 16 (teal).
- Learn: "Now AU bisects ∠OAN: OU/UN = AO/AN = 35/40 = 7/8, so ON = 30 splits into 14 and 16."
- Teach: "Watch U split ON."

**24 · `your-turn`** · guess · YOUR TURN
- Screen: △OER with RV (lavender arcs at R); labels OV 18 (violet), VE 27 (teal), RO "?" and RE "?"; "perimeter 120 mm" in gray.
- Learn: "Your turn: △OER has perimeter 120 mm. RV bisects ∠ORE, OV = 18 and VE = 27. Find RO and RE."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `r30` "RO = 30, RE = 45", `r45` "RO = 45, RE = 30", `r375` "Both 37.5", `markWrong: true`. After: `\frac{RO}{RE} = \frac{18}{27} = \frac{2}{3}` and `RO + RE = 75` write.
- Check: right `r30`; wrong `r45`.
- After (right `r30`): "RO = 30, RE = 45: RO/RE = 18/27 = 2/3, and RO + RE = 120 − 45 = 75."
- After (`r45`): "That swaps them. OV touches RO, so RO pairs with the shorter piece: RO = 30 and RE = 45."
- After (`r375`): "Equal sides would put V at the midpoint, but 18 ≠ 27. RO/RE = 2/3: 30 and 45."

**25 · `your-turn-why`** · reveal
- Screen: RO and OV glow together, then RE and VE.
- Learn: "Each side goes with the piece it touches: RO with OV, RE with VE. The shorter piece sits next to the shorter side."
- Teach: "Watch each side pair with its piece."

**26 · `oer-kind`** · reveal
- Screen: OE = 18 + 27 = 45 writes; one tick on OE and on RE.
- Learn: "Notice: OE = 18 + 27 = 45 = RE. △OER is isosceles."
- Teach: "Watch the equal sides get their ticks."

**27 · `resolve`** · reveal (TMT) · HOOK RESOLVED
- Screen: the plane returns; `CH10.eqs` writes `\frac{AD}{DC} = \frac{AB}{BC}`, then the TMT; the held options rebuild, lock and reveal; a small symmetric plane beside it shows D at the midpoint.
- Learn: "Back to the plane: BD bisects the nose angle, so AD/DC = AB/BC = 7/8. On a symmetric plane the ratio is 1: D is the midpoint."
- Teach: "Watch your saved guess return."
- After (right `r78`): "You guessed 7/8: right."
- After (`equal`): "D is the midpoint only on a symmetric plane, where BA = BC. Here 7 ≠ 8, so AD/DC = 7/8."
- After (`r87`): "8/7 pairs each piece with the far edge. AD touches the 7-inch edge: AD/DC = 7/8."

**28 · `takeaway`** · scene · TAKEAWAY
- Screen: two lines: "A bisector of a triangle's angle cuts the opposite side in the ratio of the other two sides: AD/DC = AB/BC." / "Each piece goes with the side it touches."
- Learn: "Keep this: the bisector splits the opposite side in the ratio of the two sides beside the angle, each piece with the side it touches."
- Teach: "Read the two lines on screen."

**29 · `teaser`** · scene · TEASER
- Screen: a baseball diamond and a smaller softball diamond side by side.
- Learn: "Next: a baseball diamond and a softball diamond, both squares, with sides 90 and 60 feet. How do their areas compare?"
- Teach: "Next: Perimeters and Areas of Similar Polygons"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `edges-guess` (held) | options | `[data-opt="r78"]` | `[data-opt="equal"]` |
| `drag-apex` | explore | `h.drag([-4,0],[-6,1])`, `h.drag([-6,1],[-2,-1.5])`, `h.drag([-2,-1.5],[-4,-1.183])` (AB = BC) | none |
| `similar-try` | options | `[data-opt="no"]` | `[data-opt="aa"]` |
| `isosceles-guess` | options | `[data-opt="iso"]` | `[data-opt="equi"]` |
| `aon-guess` | options | `[data-opt="a40"]` | `[data-opt="a225"]` |
| `your-turn` | options | `[data-opt="r30"]` | `[data-opt="r45"]` |

**Teacher's guide.**
- Big idea (about 14 minutes): the bisector of a triangle's angle cuts the opposite side in the ratio of the two sides beside that angle.
- Concepts and how they're covered:
  - Symmetric and lopsided planes; the center line bisects the nose angle: `contest`…`bisects`.
  - The Angle Bisector Theorem: `drag-apex`, `theorem`, `name`.
  - Why similar triangles don't work directly: `similar-try`.
  - The proof (a parallel through C, the Side-Splitter Theorem, an isosceles triangle): `need-parallel`…`substitute`.
  - Using the theorem, and pairing each piece with the side it touches: `aon`, `aon-guess`, `aon-second`, `your-turn`, `your-turn-why`, `oer-kind`.
  - Back to the plane: `resolve`.
- Examples: the plane (7 in and 8 in: AD/DC = 7/8); △AON (NA = 40; OU = 14, UN = 16); △OER (RO = 30, RE = 45).
- Where students go wrong:
  - Thinking a bisector of an angle also bisects the opposite side (true only when the two sides are equal).
  - Pairing each piece with the far side (8/7; RO = 45).
  - Assuming the two small triangles are similar.
  - Confusing this theorem with the earlier fact of the same name about halving an angle.
- Background:
  - The converse also holds: if D on AC makes AD/DC = AB/BC, then BD bisects ∠B.
  - The other angle bisectors of △AON: all three bisectors of a triangle meet at one point.
  - Problem to try: fold a square sheet into a simple origami plane and check that its center line bisects the nose angle, making D the midpoint of the back edge.

### 3.7 `10-7-perimeters-and-areas-of-similar-polygons`: Perimeters and Areas of Similar Polygons

**From the source.** The opening scene: baseball, played since the 1830s, and softball, invented about 50 years later, are played on square "diamonds" with sides 90 ft and 60 ft. Running around them covers 360 ft and 240 ft, in the ratio 90/60; their areas are 8,100 and 3,600 square feet, whose ratio is (90/60)². All squares are similar. The text proves that the perimeters of similar triangles have the ratio of corresponding sides (common ratio r, add the three sides) and that their areas have the square of that ratio (the altitudes CG and FH have the ratio of the sides by the Corresponding Altitudes Theorem; divide the two ½ · base · altitude formulas), noting that the polygon cases hold too but are proved only for triangles. Its problems give a trapezoid with perimeter 46 and area 108 enlarged 2.5 times; similar rectangles HURD and LING where LING's area is twice HURD's and LING's perimeter is 6; and similar figures drawn on the sides of a right triangle. Left out: the problems whose numbers are lost (D27).

**Arc.**
- Hook: how many times the softball diamond's area is the baseball diamond's? (beats 2–5; held). Resolved in `resolve` and `resolve-square` (28–29): 8,100/3,600 = (90/60)² = 2.25.
- Confession (`confess`, 20): both theorems were proved only for triangles.
- Your turn (`your-turn`, 23): the trapezoid enlarged 2.5 times; its area? Tempting wrong answer: 270 = 2.5 · 108, scaling the area like a length. Explained in `your-turn-why` (24): stretched 2.5 across and 2.5 up, the area is multiplied by 2.5 twice.
- Takeaway (30); teaser (31): the altitude to the hypotenuse of a right triangle; the next chapter.

**Colors.**

| Quantity | Color |
| --- | --- |
| the larger figure's sides: 90 ft; △ABC; the big trapezoid; LING | gold |
| the smaller figure's sides: 60 ft; △DEF; the small trapezoid; HURD | pink |
| perimeter ρ and its values 360, 240, 46, 115 | violet |
| area α and its values 8,100, 3,600, 108, 675; area fills | teal |
| the ratio r (and the scale k in `scale-explore`) | lavender |
| altitudes CG and FH | white dashed |
| the tiling copies in `simplest` and `scale-explore`; the bases on the diamonds | gray |
| the 3-4-5 triangle and its sides | white |

**World.**
- Diamonds (`diamonds`…`area-guess`, `resolve`, `resolve-square`), 1 unit = 15 ft: the baseball diamond a square of side 6 turned 45°, centered (−4.5, 0): (−4.5, −4.243), (−0.257, 0), (−4.5, 4.243), (−8.743, 0); the softball diamond a square of side 4 turned 45°, centered (4.5, 0): (4.5, −2.828), (7.328, 0), (4.5, 2.828), (1.672, 0). Small gray squares mark the bases. Box (−9.3, −4.8)–(7.9, 4.8). Narrow: stacked, baseball centered (0, 3.2), softball (0, −5.0); box (−4.8, −8.2)–(4.8, 7.8).
- `simplest`: a pink square (0, 0)–(1.5, 1.5) and a gold square (3, 0)–(6, 3); four gray copies of the small square tile the big one. Box (−0.5, −0.5)–(6.5, 3.5).
- `scale-explore`: △DEF (pink) D (0, 0), E (2, 0), F handle (start (0.6, 1.2), bounds x ∈ [−0.4, 2.4], y ∈ [0.6, 1.6]); △ABC (gold) A = D, B = (2k, 0) the scale handle, C = k · F; k ∈ [1, 3], snap 0.25, start 1.5 (B (3, 0)). At whole k, k² gray copies of △DEF tile △ABC (k(k + 1)/2 upright and k(k − 1)/2 turned). Box (−1.6, −0.7)–(6.6, 5.2).
- Proof figures (`perim-setup`…`area-sq`): △DEF (pink) D (−6.34, 1.687), E (−7.5, −1.5), F (−4.5, −1.5) (angles D 50°, E 70°, F 60°); △ABC (gold) at scale r = 1.6: A (−0.544, 3.599), B (−2.4, −1.5), C (2.4, −1.5). Altitudes from C to AB: G (−1.838, 0.043), CG 4.510; from F to DE: H (−7.149, −0.536), FH 2.819. Areas: α△DEF 4.78, α△ABC 12.24. Box (−8, −2.2)–(3, 4.2). Narrow: △DEF shifts by (5.1, 6.3) above; box (−3, −2.2)–(3, 8.6).
- `confess`: two similar pentagons (10.3's shape) at scales 0.6 and 1.0 with a gray "?" between them.
- Trapezoids (`trap`…`your-turn-why`; D27): an isosceles trapezoid with height 9, legs 11, bases 5.6754 and 18.3246 (perimeter 46, area 108), drawn at 1 unit = 5: the small one (pink) (−7, −2), (−3.335, −2), (−4.6, −0.2), (−5.735, −0.2); the big one (gold), 2.5 times, (−1.5, −2), (7.662, −2), (4.5, 2.5), (1.662, 2.5). Box (−7.5, −2.6)–(8.2, 3.1). Narrow: stacked, small above. `your-turn-why`: the small one stretches ×2.5 across (gray), then ×2.5 up, onto the big one.
- Rectangles (`double-area`; D28): HURD (pink) (−4, −1)–(−2.586, −0.293) (1.414 by 0.707); LING (gold) (0, −1)–(2, 0) (2 by 1). Box (−4.5, −1.5)–(2.5, 0.5).
- 3-4-5 triangle (`pythagoras-guess`, `pythagoras-why`): P (0, 0), Q (4, 0), R (0, 3); equilateral triangles outward on each side, apexes (2.0, −3.464) on PQ, (−2.598, 1.5) on PR, (4.598, 4.964) on QR. `pythagoras-why` morphs them into squares, then into regular pentagons, on the same sides. Box (−3.6, −4.4)–(6.2, 6.2).

**Habits.**
- (a) Need → idea → do. The perimeter proof has no trick: name the ratio r (`perim-setup`), then rewrite (`perim-times`…`perim-sub`). The area proof: `area-need` (need: an area is ½ · base · altitude, and we know only the bases' ratio) → `area-idea` (idea: the altitudes have the sides' ratio) → `area-divide`, `area-swap`, `area-sq` (do).
- (b) Tint list: `['90', gold]`, `['60', pink]`, `['360', violet]`, `['240', violet]`, `['8,100', teal]`, `['3,600', teal]` (`diamonds`…`area-guess`, `resolve`, `resolve-square`); `['ρ', violet]`, `['α', teal]`, `['r', lavender]`, `['k', lavender]` (whole lesson; `r` as a whole token only); `['46', violet]`, `['115', violet]`, `['108', teal]`, `['675', teal]` (`trap`…`your-turn-why`); `['LING', gold]`, `['HURD', pink]` (`double-area`). At most 3 per caption.
- (c) TMT steps (`CH10.eqs`):
  - `ratio-sides`: `\frac{360}{240} = \frac{4\cdot 90}{4\cdot 60}` → `\frac{360}{240} = \frac{90}{60}`; the two 4s fade together.
  - `perim-times`: `\frac{AB}{DE} = r` → `AB = r\cdot DE`; DE crosses the equals sign; `BC = r\cdot EF` and `CA = r\cdot FD` write below.
  - `perim-add`: `\rho\triangle ABC = AB + BC + CA` → `\rho\triangle ABC = r\cdot DE + r\cdot EF + r\cdot FD`; each product flies from its line (`extra`).
  - `perim-factor`: → `\rho\triangle ABC = r(DE + EF + FD)`; one r slides out front, the other two fade.
  - `perim-sub`: → `\rho\triangle ABC = r\cdot\rho\triangle DEF`; the bracket becomes ρ△DEF; `\frac{\rho\triangle ABC}{\rho\triangle DEF} = r` writes below.
  - `area-divide`: `\frac{\alpha\triangle ABC}{\alpha\triangle DEF} = \frac{\frac12\cdot AB\cdot CG}{\frac12\cdot DE\cdot FH}` → `\frac{\alpha\triangle ABC}{\alpha\triangle DEF} = \frac{AB}{DE}\cdot\frac{CG}{FH}`; the ½s fade and the fraction splits in two.
  - `area-swap`: `\frac{CG}{FH}` → `\frac{AB}{DE}`, flying from the line `\frac{CG}{FH} = \frac{AB}{DE}` (`extra`).
  - `area-sq`: `\frac{AB}{DE}\cdot\frac{AB}{DE}` → `\left(\frac{AB}{DE}\right)^2`; `= r^2` writes.
  - `resolve`: `\frac{8100}{3600}` → `\frac{90^2}{60^2}`.
  - `resolve-square`: `\frac{90^2}{60^2}` → `\left(\frac{90}{60}\right)^2`; `= \left(\frac{3}{2}\right)^2 = 2.25` writes.
- (d) Live and morphing figures:
  - `scale-explore` (live, the claims of both theorems for every scale and shape): the learner drags B to scale △ABC by k from A and drags F to reshape both triangles; the readout shows k, ρ△ABC/ρ△DEF (always k) and α△ABC/α△DEF (always k²); at whole k the gray tiling shows k² copies.
  - `simplest` (morph): four copies of the small square slide into the big one.
  - `your-turn-why` (morph): the small trapezoid stretches 2.5 across, then 2.5 up.
  - `pythagoras-why` (morph): the shapes on the sides change from equilateral triangles to squares to pentagons; the area readout keeps "small + small = big".

**Beats.**

**2 · `diamonds`** · scene · HOOK
- Screen: the baseball diamond (gold, "90 ft") and the softball diamond (pink, "60 ft") draw on with their bases.
- Learn: "Baseball has been played since the 1830s; softball came about 50 years later. Both use a square "diamond," with sides 90 and 60 feet."
- Teach: "Watch the two diamonds draw on."

**3 · `run`** · reveal
- Screen: a runner dot circles each diamond; "360 ft" and "240 ft" write in violet.
- Learn: "Running all four bases covers 4 · 90 = 360 feet in baseball and 4 · 60 = 240 feet in softball."
- Teach: "Watch the runners circle the bases."

**4 · `ratio-sides`** · reveal (TMT)
- Screen: `CH10.eqs` writes the ratio of the runs, then the TMT.
- Learn: "Compare the runs: 360/240 = (4 · 90)/(4 · 60) = 90/60. The perimeters have the same ratio as the sides."
- Teach: "Watch the 4s cancel."

**5 · `area-guess`** · guess (held)
- Screen: both diamonds fill teal.
- Learn: "The diamonds are squares, so they're similar, with sides in the ratio 90/60 = 1.5. How many times the softball diamond's area is the baseball's?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `a15` "1.5 times", `a225` "2.25 times", `a3` "3 times". Held (D30).
- Check: right `a225`; wrong `a15`.
- After (any): "Saved. Your guess waits in its box until the end."

**6 · `simplest`** · reveal (morph)
- Screen: a pink square and a gold square with sides twice as long; four gray copies of the small one slide in and fill the big one.
- Learn: "Start simple: double a square's sides. Four copies of the small square fill the big one. Double the sides, 4 times the area."
- Teach: "Watch four copies fill the big square."

**7 · `scale-explore`** · explore (live)
- Screen: △DEF (pink) and △ABC (gold) sharing a corner; `CH10.readout` rows k (lavender), ρ△ABC/ρ△DEF (violet), α△ABC/α△DEF (teal).
- Learn: "Grow a triangle by k from one corner, and reshape it too. Compare the perimeters' ratio and the areas' ratio with k."
- Teach: "Drag the dot at B to grow it; drag F to reshape."
- Do: `CH10.handle` id `B`, `project: CH10.onSegment([2,0],[6,0], { snapT: 0.125 })` (k in steps of 0.25), `value` = k; `CH10.handle` id `F`, bounds as in *World*.
- Done: releases of B at two different k, one of them a whole number 2 or 3, and F moved at least 0.3. Counter "k = 2 or 3: not yet · another k: not yet · reshape: not yet".

**8 · `perimeter-theorem`** · reveal
- Screen: `CH10.card` "Perimeter Ratio Theorem".
- Learn: "The perimeters' ratio was always k. This is the Perimeter Ratio Theorem: similar polygons' perimeters have the ratio of their sides."
- Teach: "Read the card."

**9 · `perim-setup`** · scene
- Screen: the proof triangles; `CH10.eqs` writes `\triangle ABC \sim \triangle DEF` and `\frac{AB}{DE} = \frac{BC}{EF} = \frac{CA}{FD} = r`.
- Learn: "Why: in similar triangles △ABC ∼ △DEF, the three side ratios are one number. Call it r."
- Teach: "Read the three ratios equal to r."

**10 · `perim-times`** · reveal (TMT)
- Screen: the TMT (habit c).
- Learn: "Multiply both sides by DE: AB = r · DE. In the same way, BC = r · EF and CA = r · FD."
- Teach: "Watch DE cross the equals sign."

**11 · `perim-add`** · reveal (TMT)
- Screen: `CH10.eqs` writes `\rho\triangle ABC = AB + BC + CA`, then the TMT.
- Learn: "The perimeter is the sum of the sides: ρ△ABC = AB + BC + CA. Substitute the three products."
- Teach: "Watch the three products move in."

**12 · `perim-factor`** · reveal (TMT)
- Screen: the TMT (habit c).
- Learn: "Every term has the factor r, so take it out: ρ△ABC = r(DE + EF + FD)."
- Teach: "Watch r move out front."

**13 · `perim-sub`** · reveal (TMT)
- Screen: the TMT; the division line writes below.
- Learn: "DE + EF + FD is △DEF's perimeter: ρ△ABC = r · ρ△DEF. So ρ△ABC/ρ△DEF = r."
- Teach: "Watch the bracket become ρ△DEF."

**14 · `area-theorem`** · reveal
- Screen: the explore's last readout returns briefly; `CH10.card` "Area Ratio Theorem".
- Learn: "The areas' ratio was always k², the square of the sides' ratio. This is the Area Ratio Theorem."
- Teach: "Read the card."

**15 · `area-need`** · scene · (a) need
- Screen: the triangles fill teal; the bases AB and DE glow; `CH10.eqs` writes `\frac{\alpha\triangle ABC}{\alpha\triangle DEF} = \;?` in gray.
- Learn: "Why the square? An area is ½ · base · altitude. The bases AB and DE have ratio r. What about the altitudes?"
- Teach: "Watch the two bases glow."

**16 · `area-idea`** · guess · (a) idea
- Screen: the altitudes CG and FH draw dashed with right-angle marks.
- Learn: "Draw the altitudes CG and FH. How do their lengths compare?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `same` "Same ratio as the sides, r", `eq` "They're equal", `sq` "Ratio r²". After: `\frac{CG}{FH} = \frac{AB}{DE}` writes.
- Check: right `same`; wrong `eq`.
- After (right `same`): "Ratio r: the Corresponding Altitudes Theorem says corresponding altitudes have the ratio of corresponding sides."
- After (`eq`): "The bigger triangle is taller too: CG/FH = AB/DE = r, by the Corresponding Altitudes Theorem."
- After (`sq`): "r² is what we're after for areas. Altitudes are lengths, and every length scales by r."

**17 · `area-divide`** · reveal (TMT) · (a) do
- Screen: `CH10.eqs` writes the ratio of the two ½ · base · altitude formulas, then the TMT.
- Learn: "Divide the two area formulas. The ½s cancel, leaving AB/DE times CG/FH."
- Teach: "Watch the ½s cancel."

**18 · `area-swap`** · reveal (TMT) · (a) do
- Screen: the TMT (habit c).
- Learn: "By the Corresponding Altitudes Theorem, CG/FH = AB/DE. Substitute it."
- Teach: "Watch AB/DE replace CG/FH."

**19 · `area-sq`** · reveal (TMT) · (a) do
- Screen: the TMT; `= r^2` writes.
- Learn: "A ratio times itself is its square: α△ABC/α△DEF = (AB/DE)², that is, r²."
- Teach: "Watch the product become a square."

**20 · `confess`** · scene · CONFESSION
- Screen: the two theorem cards return small; two similar pentagons appear with a gray "?".
- Learn: "I have to confess: we proved both theorems only for triangles. They hold for all similar polygons, but we'll skip that longer proof."
- Teach: "Watch the pentagons appear."

**21 · `trap`** · scene
- Screen: the small trapezoid (pink) with "ρ = 46" (violet) and "α = 108" (teal); the big trapezoid (gold) draws on with "× 2.5" (lavender).
- Learn: "A trapezoid has perimeter 46 and area 108. A similar trapezoid has sides 2.5 times as long."
- Teach: "Read the perimeter and the area."

**22 · `trap-perim`** · reveal
- Screen: "ρ = 2.5 · 46 = 115" writes beside the big trapezoid.
- Learn: "By the Perimeter Ratio Theorem, the big trapezoid's perimeter is 2.5 · 46 = 115."
- Teach: "Read the big trapezoid's perimeter."

**23 · `your-turn`** · guess · YOUR TURN
- Learn: "Your turn: what is the big trapezoid's area?"
- Teach: "Tap 270, 675 or 115 below."
- Do: `W.options` `a270` "270", `a675` "675", `a115` "115", `markWrong: true`. After: "α = 2.5² · 108 = 675" writes.
- Check: right `a675`; wrong `a270`.
- After (right `a675`): "675: by the Area Ratio Theorem the areas' ratio is 2.5² = 6.25, and 6.25 · 108 = 675."
- After (`a270`): "270 = 2.5 · 108 scales the area like a length. Areas take the square of the ratio: 6.25 · 108 = 675."
- After (`a115`): "115 is the perimeter. The area is 2.5² · 108 = 675."

**24 · `your-turn-why`** · reveal (morph)
- Screen: the small trapezoid stretches 2.5 across (gray, "× 2.5"), then 2.5 up ("× 2.5"), onto the big one.
- Learn: "Why the square? The big trapezoid is 2.5 times as wide and 2.5 times as tall, so its area is multiplied by 2.5 twice: 6.25."
- Teach: "Watch it stretch across, then up."

**25 · `double-area`** · guess
- Screen: HURD (pink) and LING (gold); "α LING = 2 · α HURD" in gray.
- Learn: "LING and HURD are similar rectangles, and LING's area is twice HURD's. How many times as long are LING's sides?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `s2` "2 times", `sr2` "√2 times", `s4` "4 times".
- Check: right `sr2`; wrong `s2`.
- After (right `sr2`): "√2, about 1.41: the areas' ratio is the sides' ratio squared, and (√2)² = 2."
- After (`s2`): "Doubling the sides would make the area 4 times as big. We need a ratio whose square is 2: √2."
- After (`s4`): "Sides 4 times as long give 16 times the area. The sides' ratio is √2, since (√2)² = 2."

**26 · `pythagoras-guess`** · guess
- Screen: the 3-4-5 right triangle; equilateral triangles grow outward on its three sides and fill teal.
- Learn: "On each side of a 3-4-5 right triangle, build an equilateral triangle. Do the two smaller areas add up to the biggest?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yes` "Yes", `no` "No", `sq` "Only squares do that".
- Check: right `yes`; wrong `sq`.
- After (right `yes`): "Yes: the three triangles are similar, so their areas are one number times 9, 16 and 25. And 9 + 16 = 25."
- After (`sq` or `no`): "Not only squares. Similar shapes have areas one number times 9, 16 and 25, and 9 + 16 = 25."

**27 · `pythagoras-why`** · reveal (morph)
- Screen: the triangles morph into squares, then into regular pentagons; `CH10.readout` shows the three areas and "small + small", which always equals "big".
- Learn: "Any three similar shapes on the sides work. The Pythagorean Theorem, 9 + 16 = 25, just gets multiplied by one number."
- Teach: "Watch the shapes on the sides change."

**28 · `resolve`** · reveal (TMT) · HOOK RESOLVED
- Screen: the diamonds return; "8,100 sq ft" and "3,600 sq ft" write in teal; `CH10.eqs` writes `\frac{8100}{3600}`, then the TMT.
- Learn: "Back to the diamonds: their areas are 90² = 8,100 and 60² = 3,600 square feet, so the ratio is 90²/60²."
- Teach: "Watch the areas become squares."

**29 · `resolve-square`** · reveal (TMT) · HOOK RESOLVED
- Screen: the TMT; `= (3/2)² = 2.25` writes; the held options rebuild, lock and reveal.
- Learn: "That's (90/60)² = 1.5² = 2.25. The baseball diamond has 2.25 times the softball diamond's area."
- Teach: "Watch your saved guess return."
- After (right `a225`): "You guessed 2.25 times: right."
- After (`a15`): "1.5 is the ratio of the sides and of the perimeters. Areas take it twice: 1.5 · 1.5 = 2.25."
- After (`a3`): "3 is 1.5 + 1.5. Areas multiply the ratio by itself: 1.5 · 1.5 = 2.25."

**30 · `takeaway`** · scene · TAKEAWAY
- Screen: two lines: "Similar polygons with sides in ratio r:" / "perimeters in ratio r, areas in ratio r²."
- Learn: "Keep this: when similar figures have sides in ratio r, their perimeters are in ratio r and their areas in ratio r²."
- Teach: "Read the lines on screen."

**31 · `teaser`** · scene · TEASER
- Screen: a right triangle; the altitude to the hypotenuse draws, making two smaller triangles.
- Learn: "Next: the altitude to the hypotenuse of a right triangle makes two smaller triangles. Are they similar to the big one, and to each other?"
- Teach: "Next: Proportions in a Right Triangle"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `area-guess` (held) | options | `[data-opt="a225"]` | `[data-opt="a15"]` |
| `scale-explore` | explore | `h.drag([3,0],[4,0])` (k = 2), `h.drag([0.6,1.2],[1.4,1.0])` (reshape; C follows), `h.drag([4,0],[6,0])` (k = 3) | none |
| `area-idea` | options | `[data-opt="same"]` | `[data-opt="eq"]` |
| `your-turn` | options | `[data-opt="a675"]` | `[data-opt="a270"]` |
| `double-area` | options | `[data-opt="sr2"]` | `[data-opt="s2"]` |
| `pythagoras-guess` | options | `[data-opt="yes"]` | `[data-opt="sq"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): scaling a figure's sides by r scales its perimeter by r and its area by r².
- Concepts and how they're covered:
  - Perimeters of similar figures: `run`, `ratio-sides`, `scale-explore`, `perimeter-theorem`, `perim-setup`…`perim-sub`.
  - Areas of similar figures: `area-guess`, `simplest`, `scale-explore`, `area-theorem`, `area-need`…`area-sq`.
  - What was proved, and for which figures: `confess`.
  - Using the theorems both ways: `trap`, `trap-perim`, `your-turn`, `your-turn-why`, `double-area`.
  - Similar figures on the sides of a right triangle: `pythagoras-guess`, `pythagoras-why`.
  - Back to the diamonds: `resolve`, `resolve-square`.
- Examples: the diamonds (90 and 60 ft; 360 and 240 ft; 8,100 and 3,600 sq ft; 2.25); △ABC and △DEF at 1.6 times; the trapezoid (46 and 108 → 115 and 675); HURD and LING (√2); equilateral triangles on a 3-4-5 triangle.
- Where students go wrong:
  - Scaling an area by r instead of r² (270; 1.5 times).
  - Adding instead of multiplying (3 times).
  - Going backward from areas: an area ratio of 2 means sides in ratio √2, not 2.
  - Applying the theorems to figures that aren't similar (two rectangles with equal perimeters need not have equal areas).
- Background:
  - HURD's perimeter: LING's sides are √2 times HURD's, so HURD's perimeter is 6/√2 = 3√2, about 4.24.
  - Shrinking works the same way: the trapezoid at 1/5 the size has perimeter 46/5 = 9.2 and area 108/25 = 4.32.
  - The proof for polygons: draw diagonals from one corner to cut two similar polygons into matching similar triangles; each pair has area ratio r², so the sums do too.
  - Volumes of similar solids scale by r³, which is why a giant can't simply be a scaled-up person.
  - The next chapter starts with the altitude to the hypotenuse: the two small triangles are similar to the big one and to each other.

---

## 4. Shared widgets needed

Only what two or more Chapter 10 lessons use and the shared code lacks. Everything lives in one new file, `lessons/shared/src/ch10.js`, which defines one global, `window.CH10`.

**Reused, not rebuilt.** Segments, tick marks and side labels come from `CH5.seg` and `CH5.ticks`; compass marks (10.4 `copy-points`) from `CH5.compass`. Angle and right-angle marks use `AN.arc` (`right: 'auto'`). Guesses use `W.options` (and `W.choice` for 10.3 `fall-on`), text fitting uses `W.measure`, rewrites use `E.TransformMatchingTex`, number formatting falls back on `NL.fmt`, and points, angles and line work use `G` (`G.angleAt`, `G.rotate`, `G.reflectAcrossLine`, `G.clipLine`). One-lesson line art (the street photo and cars, the dam and valley, the cartoon man, the redwood, the box camera and candle, the paper airplanes, the ball diamonds) stays in each lesson's `src/figures.js`.

**Why each piece is new.**
- `CH5.tri` draws triangles only; nothing draws a named polygon with any number of corners that can fill, mark its angles, and move as a similarity (scale, turn, and if asked turn over) while keeping its shape every frame: `CH10.poly`, with the pure helpers `CH10.sim` and `CH10.motion`.
- `W.dragPoint` has box bounds only, with no projection onto a segment, ray or circle, no snap, no value and no record of releases: `CH10.handle` with `CH10.onSegment`, `CH10.onRay`, `CH10.onCircle`.
- `AN`'s readout is for one fan's angles; nothing shows live ratios as fractions or decimals on the HUD: `CH10.readout`.
- `W.proof` is a statement-and-reason table; no HUD column rewrites one line in place with a TMT and keeps small gray notes as sources for `extra`: `CH10.eqs`.
- The opening quote is the only card on the HUD: `CH10.card`.
- No shared helper reduces a fraction, writes a ratio as KaTeX, finds the points of a parallel cut, or finds the foot of a perpendicular with its distance: `CH10.frac`, `CH10.ratioTex`, `CH10.num`, `CH10.split`, `CH10.foot`.

### 4.1 File, loading and contract

- `lessons/shared/src/ch10.js` is an IIFE like `ch5.js`: `(function (root) { const CH10 = {}; … root.CH10 = CH10; if (typeof module !== 'undefined' && module.exports) module.exports = CH10; })(this)`. Its header comment carries the FINAL API below. In Node only the pure helpers (4.2) are used; the figure builders are defined but never called there.
- Load order: `'src/ch10.js'` goes right after `'src/ch5.js'` in both `SHARED_SCRIPTS` and `GUIDE_SCRIPTS` in `lessons/shared/build.mjs`, and in the expected order in `test/build.test.mjs`, giving `… 'angles.js', 'ch5.js', 'ch10.js', 'quote.js', …`. Lesson configs never list it. (If another chapter's file, such as `ch9.js`, has already been placed after `ch5.js` when this lands, `ch10.js` goes after that file; the order among chapter files doesn't matter.)
- Dependencies: only what this checkout already has: `E` (engine.js), `W` (widgets.js, options.js), `AN` (angles.js), `NL.fmt` (numberline.js), `CH5` (ch5.js) and `G` (geom.js). CH10 never calls another chapter's file (`CH6`…`CH9`), even when one is present (D32).
- Contract (the same as CH5's):
  - World units, y up. A point argument is `[x, y]` or a function returning one; mobs built from function points re-read them every frame.
  - Every method that animates returns an engine Anim whose `finish()` sets the exact final state, so instant mode and rebuilds land on the same picture. A `hide()` made before its mobs are on stage still removes them when it runs.
  - Default colors are white `#FFFFFF` and gray `#888888`; the lesson passes every quantity color. CH10 never picks yellow, blue, green or red itself. The one exception is `readout.mark(id)`, which uses the truth blue `#58C4DD` for its frame.
  - Every object has `mobs` (an array) and `region(pad)` → `[x0, y0, x1, y1]` in world units. HUD objects (`readout`, `eqs`, `card`) also have `inset()` → `{ right }`, `{ top }` or `{ bottom }` in px, for `ctx.frame(region, { insets })`.
  - Sizes in px are CSS px × `scene.uiScale`. KaTeX labels go through `E.Label`.

### 4.2 Pure helpers (Node and browser)

- `CH10.frac(n, d)` → `{ n, d, tex }`. Lowest terms, the sign carried by `n`, `d > 0`; `tex` is `'\\tfrac{n}{d}'`, or just `'n'` when `d` is 1 (with a true minus `−` for negatives). Throws when `d` is 0 or either argument isn't an integer.
- `CH10.ratioTex(v, { maxDen = 12, dp = 2 })` → string. If `v` is within 1e-6 of some n/d with 1 ≤ d ≤ `maxDen`, returns that fraction's `tex` (the smallest such d); otherwise `CH10.num(v, { dp, tex: true })`.
- `CH10.num(v, { dp = 2, tex = false })` → string. Rounds to `dp` places, drops trailing zeros and a bare point, groups thousands with commas (`{,}` when `tex`), and writes negatives with a true minus `−`.
- `CH10.split(A, B, C, t)` → `{ D, E }`: D = A + t(B − A), E = A + t(C − A), so DE ∥ BC with AD/AB = AE/AC = t.
- `CH10.foot(p, a, b)` → `{ p, t, inside, d }`: the foot of the perpendicular from `p` to line ab; `t` its fraction along a→b; `inside` when 0 ≤ t ≤ 1 (1e-9 tolerance); `d` the distance from `p` to the line.
- `CH10.sim(p1, p2, q1, q2, { flip = false })` → `{ k, deg, flip, map(p), inv(p) }`: the similarity that sends p1 to q1 and p2 to q2 (scale `k`, turn `deg` counterclockwise in (−180, 180], then a move); with `flip: true` it first reflects across the line through p1 and p2. Throws when p1 = p2 or q1 = q2.
- `CH10.motion(from, to)` → `f(t)` for t ∈ [0, 1], returning an array of points:
  - `to` a `sim` result: each frame applies the partial similarity with scale `k^t`, turn `t · deg` and the move of `from`'s centroid along a straight line, so every frame is similar to `from`. With `flip`, the reflection happens as a fold: the coordinate across the flip line is multiplied by `cos(πt)` before the scale and turn (the figure flattens through its line at t = ½ and comes out turned over).
  - `to` an array of points (same length): each vertex moves on a straight line.
  - `f(0)` equals `from` and `f(1)` equals the target exactly (no rounding drift).
- Projections for `CH10.handle` (each returns a function `proj(p) → point`, with extra readers; `a`, `b`, `o` and `c` may be function points, re-read on every call, so a handle can ride on a side that moves):
  - `CH10.onSegment(a, b, { t0 = 0, t1 = 1, snapT })` → the nearest point of ab with t clamped to [t0, t1] and rounded to a multiple of `snapT` when given; `proj.t(p)` returns that t.
  - `CH10.onRay(o, dir, { min = 0, max = Infinity, snap })` → the nearest point o + s · unit(dir) with s clamped to [min, max] and rounded to a multiple of `snap`; `proj.s(p)` returns s.
  - `CH10.onCircle(c, r, { from = -180, to = 180, snapDeg })` → the point of the circle in direction of p, its angle (degrees, counterclockwise from +x) clamped to [from, to] and rounded to a multiple of `snapDeg`; `proj.deg(p)` returns the angle.

Tests (`lessons/shared/test/ch10.test.mjs`, Node):

| Call | Expect |
| --- | --- |
| `frac(560, 28)`, `frac(36, 48)`, `frac(-4, 6)` | `{ n: 20, d: 1, tex: '20' }`; 3/4 with tex `'\\tfrac{3}{4}'`; n −2, d 3, tex `'−\\tfrac{2}{3}'` |
| `frac(1, 0)`, `frac(1.5, 2)` | throw |
| `ratioTex(0.875)`, `ratioTex(2/3)`, `ratioTex(Math.PI)` | `'\\tfrac{7}{8}'`, `'\\tfrac{2}{3}'`, `'3.14'` |
| `num(2486)`, `num(3.14159, { dp: 4 })`, `num(8100, { tex: true })`, `num(-1)`, `num(28.0)` | `'2,486'`, `'3.1416'`, `'8{,}100'`, `'−1'`, `'28'` |
| `split([-0.8,4.4],[-4,-1.6],[4.2,-1.6],0.4)` | D [−2.08, 2.0], E [1.2, 2.0] |
| `foot([1.2,2.0],[-0.8,4.4],[-4,-1.6])` | p ≈ [−1.354, 3.362], t ≈ 0.173, inside, d ≈ 2.894 |
| `foot([-4,-1.6],[-2.08,2.0],[1.2,2.0])` | p [−4, 2], t ≈ −0.585, not inside, d 3.6 |
| `sim([0,0],[3,0.9],[9.6,3.2],[4.91,3.471])` | k ≈ 1.5, deg ≈ 160, map([2.9,2.3]) ≈ [4.332, 1.446] |
| `sim([2.263,1.131],[0,0],[-3.6,1.2],[0,0],{flip:true})` | k ≈ 1.5, flip true, map([2.263,-0.754]) ≈ [−3.2, −1.6] |
| `sim(p, p, q1, q2)` | throws |
| `motion(tri, sim(...))(0)`, `(1)` | `tri` exactly; the mapped triangle exactly |
| `motion(tri, sim(...))(0.5)` | side ratios equal to `tri`'s within 1e-9 |
| `motion(tri, sim(..., {flip:true}))(0.5)` | collinear points (the fold's flat moment) |
| `onSegment([1,2],[8,2],{snapT:1/14})([4.9,3])` | [5, 2] |
| `onSegment([0,0],[5.6,2])([9,9])`, `.t([9,9])` | [5.6, 2], 1 |
| `onRay([-2.5,-1.5],[1,0],{min:1.5,max:9,snap:0.75})([20,0])` | [6.5, −1.5] |
| `onCircle([0.5,-1],3,{from:30,to:135,snapDeg:5})([2.1,1.6])` | ≈ [2.0, 1.598]; `.deg` 60 |
| `onCircle([0.5,-1],3,{from:30,to:135})([-3,-1])` | ≈ [−1.621, 1.121] (clamped to 135°) |

### 4.3 `CH10.poly(scene, verts, opts)`: a named polygon that can move as a similarity

- `verts`: an array of `{ id, p, name = id, dot = false }`; `p` is a point or a function point; `name` is KaTeX or `false`.
- `opts`: `{ color = '#FFFFFF', width = 2, fill = null, fillOpacity = 0.2, names = true, nameSize = 20, sides = {}, z = 5 }`. `sides` maps a side id (two vertex ids, such as `'AB'`) to `{ color, label (KaTeX), ticks, dash }`; unlisted sides use `color`. Names sit outside the polygon, pushed away from its centroid.
- Returns:
  - `pts()` → the current points; `pt(id)` → a function point for one vertex (other mobs may follow it); `centroid()`.
  - `side(id)` → the `CH5.seg` object for that side.
  - `show({ runTime = 1, lag = 0.15 })` Anim: the sides draw on staggered, then the names, then the fill.
  - `hide()` Anim; `flash()` Anim (the fill doubles and returns; the outline brightens).
  - `fill(color, { opacity, runTime = 0.6 })` Anim.
  - `setSide(id, { color, label, ticks, dash })`: instant.
  - `mark(vid, { color, label, right = 'auto', radius })` → the `AN.arc` object at that corner (created on first call; later calls restyle it).
  - `moveTo(target, { runTime = 1.2 })` Anim, where `target` is a `CH10.sim` result or a points array; it runs `CH10.motion` from the current points. Afterwards the polygon's vertices are fixed points at the target (function points stop being followed until `follow()`).
  - `follow()`: makes the vertices read their original `p` again.
  - `copy({ color, fill, names = false })` → a new `CH10.poly` at the current points.
  - `region(pad)`, `destroy()`, `mobs`.

### 4.4 `CH10.handle(scene, p0, opts)`: a white drag handle with projection, snap, value and releases

- `opts`: `{ id, label = '', labelDir = 'auto', project = null, bounds = null, snap = null, keyStep = null, value = (p) => p, valueText = null, onChange, onRelease, z = 20 }`. `bounds` is `[x0, y0, x1, y1]`, applied before `project`; `snap` (world units, for an unprojected handle) rounds x and y; `keyStep` defaults to the projection's snap or 0.1.
- The look and feel of `W.dragPoint`: a white dot with a dark ring, a 22 px hit area, grab and release in the shared key style (80 ms spring). The DOM hit target carries `data-handle="<id>"`, `role="slider"`, an `aria-label` from `label`, and `aria-valuetext` from `valueText(p)` (default `CH10.num` of each coordinate). Arrow keys move it by `keyStep` (Shift: ×5), then project and snap; letting go of the key counts as a release.
- Returns the base widget contract plus:
  - `p()` → the current point (also usable as a function point); `value()` → `opts.value(p())`.
  - `draft()` → `{ p, value }`; `setDraft(p)`: moves there instantly (projected and snapped) and emits one `'change'`, never `'release'`.
  - `on('change', fn)` while dragging, every frame the point moves; `on('release', fn)` once per release, with `{ p, value }`.
  - `releases` → the array of `{ p, value }` so far (the lesson's explore `done` reads it and saves it in `ctx.store`).
  - `lock()`, `unlock()`, `locked`; `show()`, `hide()`, `flash()` Anims; `region(pad)`, `destroy()`, `mobs`.

### 4.5 `CH10.readout(scene, rows, opts)`: live values on the HUD

- `rows`: an array of `{ id, tex, value, color = '#FFFFFF', dp = 2, frac = false, unit = '' }`. `tex` is the row's KaTeX name (for example `'\\tfrac{AD}{DB}'`); `value` is a function returning a number or a string, re-read every frame; with `frac: true` a number is shown with `CH10.ratioTex`, otherwise `CH10.num(v, { dp })`, followed by `unit`.
- `opts`: `{ place = 'auto' | 'right' | 'top' | 'bottom', size = 20, title = '' }`. `'auto'` is right on stages at least 700 px wide, top otherwise.
- Returns: `show({ runTime = 0.6 })` and `hide()` Anims; `flash(id)` Anim; `mark(id)` and `unmark(id)` (a truth-blue frame around the row, instant); `set(id, { tex, color, value })`: instant; `value(id)` → the text now shown; `rect(id)` → the row's px rect; `inset()`; `destroy()`; `mobs`.

### 4.6 `CH10.eqs(scene, opts)`: a HUD column of equation lines

- `opts`: `{ place = 'auto', size = 26, gap = 10, maxNarrow = 4, align = 'left' }`. `'auto'` puts the column beside the figure on stages at least 700 px wide and above it otherwise; on a narrow stage only the last `maxNarrow` lines stay, older ones fading out.
- Returns:
  - `add(tex, { id, color, runTime = 0.8 })` → `{ label, anim }` (a Write of the new line at the bottom).
  - `note(tex, { id, near })` → `{ label, anim }`: a small gray line (size × 0.7) beside or under line `near`, used as a source for `extra` ("× b d", "EG = BA").
  - `line(id)` → the current `E.Label` of that line.
  - `replace(id, tex, { extra = [], key = [], runTime = 1.2 })` → a `TransformMatchingTex` Anim from line `id` to `tex`; `extra` lists labels (or line ids) whose matching pieces fly in; afterwards `line(id)` is the new label and the extras are untouched.
  - `merge(ids, tex, { id, runTime = 1.2 })` → a TMT Anim from several lines to one new line (10.1 `proportion`, 10.2 `chain`, 10.4 `chain`, 10.5 `given`); the old lines are removed.
  - `remove(id)` and `clear()` Anims; `rows()` → the ids in order; `inset()`; `mobs`.

### 4.7 `CH10.card(scene, { name, text }, opts)`: a statement card

- `opts`: `{ place = 'auto', width = 520 }`. On a wide stage the card sits at the bottom of the stage, above the caption; on a narrow one at the top. `text` may hold KaTeX.
- Returns: `show({ runTime = 0.8 })` Anim (the frame draws on, then the name, then the text); `hide()` Anim; `flash()` Anim; `shrink({ to: 'corner' })` Anim (small, gray, top-left; for 10.7 `confess`); `inset()`; `mobs`.

### 4.8 Events and instant replay

- Only `CH10.handle` emits events (`'change'`, `'release'`). Every other object is driven by Anims or by function points.
- Rebuilds: a lesson restores an explored state with `handle.setDraft(saved)` and then `lock()`; dependent mobs follow through function points, and `readout` rows recompute from them, so an instant rebuild shows the same numbers. `releases` is not restored by `setDraft`; lessons keep what `done` needs in `ctx.store`.
- In instant mode every Anim's `finish()` lands on the final state: `poly.moveTo` at the exact target points, `eqs.replace` and `eqs.merge` with only the new line on stage (no leftover fragments), `card.show` fully drawn, `readout.show` with current values.

### 4.9 Who uses what

| Piece | 10.1 | 10.2 | 10.3 | 10.4 | 10.5 | 10.6 | 10.7 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `frac`, `ratioTex`, `num` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `split` | | ✓ | | ✓ | ✓ | | |
| `foot` | | ✓ | | | ✓ | | ✓ |
| `sim`, `motion` | ✓ | | ✓ | ✓ | ✓ | | ✓ |
| `onSegment`, `onRay`, `onCircle` | ✓ | ✓ | ✓ | ✓ | ✓ | | ✓ |
| `poly` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `handle` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `readout` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `eqs` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `card` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |

---

## 5. Decisions

Every open question, decided with the most faithful default.

- **D1 · Scope.** Seven lessons, one per source lesson, in the source's order. The chapter summary and review is not a lesson; one of its problems (the framed photo) becomes 10.3's your turn (D14).
- **D2 · Notation.** A ratio is always a fraction, never written with a colon. Similar is ∼, introduced in 10.3 and described there as half of ≅. Perimeter is ρ and area α, the letters the course already uses. "A.A." and "S.A.S." keep their periods.
- **D3 · Names.** One name per statement, given where it first appears and never varied (table in 2.2). The source names the Means-Extremes Property, the Side-Splitter Theorem, the A.A. and S.A.S. Similarity Theorems and the Angle Bisector Theorem; the names Side-Splitter Corollary, Third Triangle Similarity Corollary (D18), Corresponding Altitudes Theorem, Perimeter Ratio Theorem and Area Ratio Theorem are ours, built from what each statement says.
- **D4 · Colors.** The chapter convention in 2.3: the larger figure gold and the smaller pink; equal angle pairs gold, pink, violet in the order they're found; a cut triangle colored by role (top and bottom pieces of each side). Each lesson's table lists every quantity and every reuse of a color in a scene where its first quantity is absent.
- **D5 · 10.1's hook.** The street photo is redrawn as line art: a band across the street, a near light car and a far dark car of equal size on screen. The model's numbers come from the source: the real car 200 by 560 cm, the model 10 cm wide, so 28 cm long. The hook is answered at once (`puzzle`), because the rest of the lesson builds on knowing the near car is a model; it is resolved in words at the end.
- **D6 · 10.1's units problem.** The arm-span problem's numbers are lost. Its point, that a ratio of two lengths in one unit doesn't depend on the unit, is made with the car's own widths in meters (2 and 0.1), which keeps the lesson on one example. No new numbers are invented.
- **D7 · No confession in 10.1 or 10.2.** Neither lesson draws, says or skips anything it later takes back. 10.2's corollary is shown and named without its short algebra (D12), which is a choice of emphasis, not a retraction.
- **D8 · π in 10.1.** π hasn't been taught. One beat (`pi`) defines it in a phrase (the number of diameters around a circle, about 3.14159) only so the your turn's fractions make sense; nothing else uses it.
- **D9 · Geometric mean.** Defined for positive numbers only, as the source does; b = √(a · c) is one step using the square roots property ("the root that isn't negative").
- **D10 · The Johnstown flood.** Stated as fact (the year, the town, more than 2,300 deaths) in one calm caption with line art of a valley; no people are drawn. The dam in the lesson is a generic modern cross section, not the dam that failed.
- **D11 · 10.2's your turn.** The △ARU problem is garbled in our copy, so the your turn uses △WNE (WI = 12, WD = 18, DE = 24; IN = 16), which survives whole. GE = 9 and IG = 24 go to the guide.
- **D12 · 10.2's corollary.** Shown with numbers and a sweep of positions (`corollary-guess`), named on a card, and used as given in 10.4 and 10.5. Its three-line algebra is in the guide's background, matching the source, which states it as following directly.
- **D13 · 10.3's pentagons.** The figure is lost. We built ABCDE so that A is clearly its sharpest corner (60.5°) and made HIJFG from it by scale 1.5 and a 160° turn, so "where does A land?" has one answer, H, found by matching angles. The correspondence is ABCDE ∼ HIJFG, and `pentagon-guess` asks the third pair (∡C with ∡J).
- **D14 · 10.3's your turn.** The chapter review's framed photo (36 by 28 mm, frame 6 mm, outside 48 by 40): a faithful example of equal angles without proportional sides, and the natural companion to the rhombus explore (proportional sides without equal angles).
- **D15 · 10.3's confession.** It takes back 10.1's `similar-word` caption ("because its lengths are proportional, the model has the car's exact shape"), which is true for the car but not for a polygon's sides alone. The rhombus explore shows why, and the definition follows.
- **D16 · 10.4's problem figures.** Lost; the mirror and shadow scenes are rebuilt only from the numbers the problems state (6, 2, 115; 6, 20, 10). The mirror scene is drawn not to scale, and a gray note says so.
- **D17 · 10.4's second copy.** The source finishes the proof "in the same way" at a second corner; the lesson shows that copy (at D) in one beat so the third ratio isn't a leap, and the guide gives the steps.
- **D18 · The corollary's name.** "Third Triangle Similarity Corollary," echoing the Third Triangle Theorem for congruence that learners already know.
- **D19 · 10.5's numbers.** Only "6 inches from the wall" is given; the flame's height (1 inch) is ours, chosen so the image equals the flame with the card halfway.
- **D20 · 10.5's camera and letters.** The camera's triangles are shown similar by A.A. (vertical angles, and alternate interior angles because flame and image both stand upright), one of the two routes the source names. The camera's altitude feet are X and Y, and the altitude proof's feet are K and L, so no letter means two things in one lesson.
- **D21 · 10.5's your turn.** The vertical-angles problem (RT/RI = RU/RN; which angle equals ∡T?) needs no lost numbers; its figure is rebuilt with ratio 1.5. The problems on △NAP, △LES, △DUB and △LIN lost their numbers and are not used.
- **D22 · 10.6's name.** The source calls this the Angle Bisector Theorem, and the course already used that name for "each half of a bisected angle is half the whole." We keep the source's name with "(in a triangle)" on the card, and one beat (`name`) points out the reuse.
- **D23 · 10.6's lost photo.** The photo of the three winning planes is lost, so the lesson never asks which flew farthest. The magazine (Scientific American) and the entry count are stated as facts.
- **D24 · 10.6 on narrow stages.** The plane figures are wide; on stages narrower than 700 px they turn a quarter turn so the nose points up, and every label stays upright.
- **D25 · No confession in 10.4 or 10.6.** Both proofs are complete as drawn, and neither lesson takes anything back.
- **D26 · 10.6's problems.** △AON gives two uses (NA = 40, then OU = 14 and UN = 16); △OER is the your turn (RO = 30, RE = 45) and ends with the observation that it is isosceles.
- **D27 · 10.7's lost numbers.** Only the trapezoid (46, 108, × 2.5) and the rectangles HURD and LING survive whole; the lesson uses those. The trapezoid's shape is ours (isosceles, height 9, legs 11), chosen to have exactly perimeter 46 and area 108.
- **D28 · HURD and LING.** Drawn as 1-by-2 rectangles (LING 2 by 1, HURD √2 by √2/2); the lesson asks for the side ratio (√2), and the guide finishes the source's question (HURD's perimeter 3√2, about 4.24).
- **D29 · Similar figures on a right triangle.** The source's challenge problem becomes a guess and a morph (`pythagoras-guess`, `pythagoras-why`) on the 3-4-5 triangle the area chapter used; it shows the Area Ratio Theorem at work and needs no new proof.
- **D30 · Held guesses.** The hooks of 10.2, 10.4, 10.5, 10.6 and 10.7 are guessed early and judged in the resolve beat (the Chapter 3 pattern). 10.1 and 10.3 answer their hooks at once, because the rest of each lesson is built on the answer.
- **D31 · Teasers.** Each teaser points to the next lesson's hook; 10.7's points to the next chapter's first lesson, "Proportions in a Right Triangle," with its statement about the altitude to the hypotenuse.
- **D32 · Shared code.** `CH10` stands alone in this checkout. Other chapters' shared files (CH6–CH9) may exist in other lanes; CH10 doesn't call them, even where a similar helper exists, so the chapter builds the same wherever it lands.
- **D33 · Proof scope.** Proofs match the source: 10.1 Means-Extremes; 10.2 Side-Splitter (by areas); 10.4 A.A. and its corollary; 10.5 S.A.S. Similarity and Corresponding Altitudes (inside case, with the outside case in the confession and the guide); 10.6 the Angle Bisector Theorem; 10.7 both ratio theorems for triangles (the confession says so; the polygon idea is in the guide). 10.3 proves nothing.
- **D34 · Decorative content.** The photo the cartoon man carries shows a simple gray sketch (a house and a tree); it is decoration, not an example, so no source content is needed. No other placeholder is used anywhere in the chapter.
- **D35 · Quotes.** The seven opening quotes are already in `lessons/shared/quotes.json` under the folder names; nothing changes there.
- **D36 · Numbers on screen.** Lengths keep the source's units (cm, m, ft, in, mm); approximate values say "about" or end in "…"; thousands take a comma (2,300; 8,100); readouts show two decimals unless a fraction with a small denominator fits (`CH10.ratioTex`).
