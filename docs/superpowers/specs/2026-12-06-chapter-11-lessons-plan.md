# Chapter 11 lessons: plan (the right triangle)

Date: 2026-12-06. Status: plan for the build lane. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner.

## 1. Scope

One lesson per lesson of the source's Chapter 11, in its order. The chapter cuts a right triangle with the altitude to its hypotenuse and reads off proportions (the altitude and each leg are geometric means); proves the Pythagorean Theorem a second way, with similar triangles instead of areas; finds the side ratios of the two special right triangles (45°-45°-90° and 30°-60°-90°); and names the three ratios of a right triangle's sides that depend only on an angle: tangent, sine and cosine. The chapter's summary and review is not a lesson; one of its problems (the carpenter's square, D2) is 11.1's hook, and its perimeter problem is the end of 11.3's your turn (D17).

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `11-1-proportions-in-a-right-triangle` | Proportions in a Right Triangle | 1 + 34 |
| `11-2-the-pythagorean-theorem-revisited` | The Pythagorean Theorem Revisited | 1 + 29 |
| `11-3-isosceles-and-30-60-right-triangles` | Isosceles and 30°-60° Right Triangles | 1 + 32 |
| `11-4-the-tangent-ratio` | The Tangent Ratio | 1 + 29 |
| `11-5-the-sine-and-cosine-ratios` | The Sine and Cosine Ratios | 1 + 28 |

Every scene, example and number comes from the source lesson's opening scene, its text, its problems or the chapter review, described here in our own words; every sentence and drawing is new. Numbers we chose (coordinates, the post under the carpenter's square, the slant of a drawn triangle) are listed with each lesson's *World* and in the Decisions.

**Gaps in the source copy, and what we did (details in section 5).**
- 11.1: the opening page (its scene, the theorem's statement and both corollaries) is unreadable in our copy. The three statements are restored from the chapter summary's list, which survives, in our own wording (D1); the hook is the chapter review's carpenter's square from a 1556 geometry book, whose numbers survive whole (AC = 8 ft, AF = 2 ft; D2). The garbled solve-for-x figures are not used; the 3-4-5 problem (Set II) survives and is the your turn.
- 11.2: the page that defines a Pythagorean triple is lost; the definition is rebuilt from the source's glossary (three whole numbers that can be the sides of a right triangle; D9). The ka, kb, kc proof survives in outline and is the lesson's last proof (D10). The figures of the find-x problems are lost and not used.
- 11.3: whole. The tablet, its numbers (30, 1.41421, 42.4263) and both theorems survive.
- 11.4: whole for the train, the tangent's definition, the table, the shadow example (70 in, 40°) and the street (15°, 120 m). The ladder, river and movie-screen figures are lost; their numbers go to the guide only where they survive (D22).
- 11.5: the opening page (its scene and the sine's definition) is lost; the surviving text starts with sin A = BC/AB and sin B = AC/AB, then the kite (500 ft of string at 35°: 287 ft). The kite becomes the hook (D24). The cosine's definition and the rest survive.
No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (already in `lessons/shared/quotes.json` under the five folder names), the chapter review as a lesson, the golden rectangle problems (in the exercises of 11.1), the anteater and the cartoon (11.2), and the palm tree's time of day (11.4; it goes to the guide).

## 2. Rules every Chapter 11 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only where the lesson takes back something it showed or said (11.3 only: D16); one **YOUR TURN** whose tempting wrong answer gets its own explanation beat; **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last) that states on screen what to keep; the **TEASER** (11.5's points to the next chapter). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat; the builder writes *Ask*/*Answer* from them, as Chapters 4–10 do (Ask = the beat's question, or for narration the question its caption answers; Answer = what the beat shows, with its reason; for guesses, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs, the right one first. A teach line after a reveal is *Teach after*.
- **Held guesses** (answered early, judged in the resolve beat; the Chapter 3 pattern: the pick lives in `S`/`ctx.store`, `ctx.ask` returns it on a rebuild, the resolve beat rebuilds the options, calls `setDraft(saved)`, `lock()`, then `reveal()`): 11.1 `far-guess`, 11.2 `hook-question`, 11.3 `diagonal-guess`, 11.4 `length-guess`, 11.5 `height-guess` (D27). At the held beat itself the yellow pick stays in its box and nothing is revealed; its after-caption says the guess is saved.
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray counter ("sizes: 1 of 3"), and on a rebuild restore the explored state from `ctx.store` (`handle.setDraft(saved)`, then `lock()`).
- Files per lesson, as in Chapters 5–10: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. Each `lesson.config.json` lists `"../shared/src/ch6.js", "../shared/src/ch11.js"` first in both `scripts` and `guide.scripts`, the way Chapter 6 lessons load `ch6.js` (D33); `build.mjs` is not touched.

### 2.2 Notation and names

- **Labels for the cut right triangle** (11.1 and 11.2, D3): the right angle is at C; the hypotenuse is AB, with length c; the legs are BC = a (across from A) and AC = b (across from B); the altitude to the hypotenuse is CD, with length h, and D lies between A and B; the hypotenuse's two pieces are x = BD (under leg a) and y = DA (under leg b). In 11.3–11.5 the right angle stays at C, AB = c, BC = a, AC = b.
- Lengths are italic letters (a, b, c, h, x, y). Products of two letters are written with a thin space (`c\,x`, `x\,y`) so each letter is its own token for `tint`; a number times a letter is written with a raised dot (`5\cdot x`) or with no sign where the source does (`500\sin 35^\circ`).
- Triangle △ABC, angle ∠A and its measure ∡A, segment $\overline{AB}$ and its length AB, perpendicular ⊥, similar ∼ (read "is similar to", letters in matching order), as in Chapters 2–10.
- **sin, cos, tan** are KaTeX operators (`\sin A`, `\tan 15^\circ`), read "sine of A", "tangent of 15 degrees". Degrees always carry °.
- **Decimals** keep a leading zero (0.268, not .268). An approximate value says "about" in a caption and uses ≈ in an equation line. Table values have 3 decimal places; lengths found from them are rounded to the nearest whole unit, as the source does (about 52 feet, 287 feet). Square roots stay exact in equation lines (4√3) and get "about" for decimals (about 6.9).
- Units in words in captions ("feet", "inches", "meters", "centimeters"); figure labels use "ft", "in", "m", "cm".
- **Names.** Numbers never appear. Each statement gets one name, given where it first appears (the name in the caption, the statement on a `CH6.card`), and used unchanged afterward. Card texts are our wording (they share no run of 7 words with the source):

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| Hypotenuse Altitude Theorem | Drawing the altitude from a right triangle's right angle to its hypotenuse makes two smaller triangles; all three triangles are similar. | 11.1 (D4) |
| Altitude Mean Corollary | In a right triangle, the altitude to the hypotenuse is the geometric mean of the hypotenuse's two pieces: $\frac{x}{h} = \frac{h}{y}$. | 11.1 |
| Projection (definition) | The projection of a leg on the hypotenuse is the piece of the hypotenuse between the leg's end and the altitude's foot. | 11.1 |
| Leg Mean Corollary | In a right triangle, a leg's length is the geometric mean of the hypotenuse and that leg's projection: $\frac{c}{a} = \frac{a}{x}$ and $\frac{c}{b} = \frac{b}{y}$. | 11.1 |
| The Pythagorean Theorem | In every right triangle, the squares of the two legs add up to the square of the hypotenuse: $a^2 + b^2 = c^2$. | 11.2 (recalled from the area chapter; D8) |
| Pythagorean triple | Three whole numbers that can be the side lengths of one right triangle, such as 3, 4 and 5. | 11.2 (D9) |
| The Isosceles Right Triangle Theorem | The hypotenuse of an isosceles right triangle is $\sqrt{2}$ times as long as each leg. | 11.3 |
| Square Diagonal Corollary | A square's diagonal is $\sqrt{2}$ times as long as its side. | 11.3 |
| The 30°-60° Right Triangle Theorem | A 30°-60° right triangle's hypotenuse is twice as long as its shorter leg; its longer leg is $\sqrt{3}$ times as long as the shorter one. | 11.3 |
| Equilateral Altitude Corollary | In an equilateral triangle, every altitude is $\frac{\sqrt{3}}{2}$ times as long as a side. | 11.3 |
| Tangent (definition) | In a right triangle, an acute angle's tangent equals the opposite leg's length divided by the adjacent leg's length: $\tan A = \frac{BC}{AC}$. | 11.4 |
| Angle of elevation (definition) | The angle between the horizontal and your line of sight when you look up at something. | 11.4 |
| Sine (definition) | In a right triangle, an acute angle's sine equals the opposite leg's length divided by the hypotenuse's length: $\sin A = \frac{BC}{AB}$. | 11.5 |
| Cosine (definition) | In a right triangle, an acute angle's cosine equals the adjacent leg's length divided by the hypotenuse's length: $\cos A = \frac{AC}{AB}$. | 11.5 |

- Words defined in a caption (no card): **altitude to the hypotenuse** (11.1, recalling "altitude of a triangle"), **opposite leg** and **adjacent leg** of an acute angle (11.4), **trigonometry** (11.4: from Greek words for "triangle" and "measurement"), **trigonometric ratio** (11.5).
- Earlier results keep the names earlier chapters give them and are recalled by their idea, never by a lesson number: the Means-Extremes Property, geometric mean, the A.A. Similarity Theorem, the Third Triangle Similarity Corollary, the order of letters in a similarity (∼), the Triangle Angle Sum Theorem, the Third Angles Corollary, the acute angles of a right triangle being complementary, the Betweenness of Points Theorem, the Pythagorean Theorem and its converse, S.A.S. (congruence), an equiangular triangle being equilateral, the square roots property ("the root that isn't negative"), the rule √(xy) = √x · √y, the Triangle Inequality Theorem, the distributive property.

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF`; muted `#888888` (construction lines, ghost triangles, hatching, idle frames, "?" marks, counters, "not to scale" notes); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗. Sky, clay, wood and rails are drawn in white and gray, never blue.

Chapter convention (a color belongs to a **side**, never to a role such as "opposite", so a leg keeps its color when the angle in focus changes; each lesson's table lists every quantity and every reuse of a color in a scene where its first quantity is absent):

| Color | Role in the chapter |
| --- | --- |
| gold `#F0AC5F` | leg **a** = BC (across from A): the near leg of the carpenter's square, the 3 of 3-4-5, an isosceles leg, the shorter leg of a 30°-60° triangle, the boxcar's height, the kite's height |
| lavender `#C08CE8` | leg **b** = AC (across from B): the 4 of 3-4-5, the longer leg of a 30°-60° triangle, the car's length, the kite's ground distance |
| periwinkle `#8C93F5` (captions say "violet") | the hypotenuse **c** = AB: the square's diagonal, the ramp, the kite string |
| teal `#5CD0B3` | the projection **x** = BD (11.1, 11.2); the **angle in focus**, ∡A (11.3's 45° and 30° marks, 11.4, 11.5) |
| pink `#EE8FC6` | the projection **y** = DA (11.1, 11.2); the **second angle**, ∡B, when it becomes the focus (11.3's 60°, 11.4, 11.5) |

The altitude h is white (it is the one length every caption already points at by its letter), and so are vertex letters and points, in figures and in captions. In 11.1 the angles are marked with white arcs (one arc at ∡A and its copies, two arcs at ∡B and its copies), because the six lengths already use five colors (D5). Fills are 0.2 opacity unless a beat says otherwise. The words "opposite", "adjacent" and "hypotenuse" on a figure are white labels beside a side, never colors.

### 2.4 Judging (as the pilot and Chapters 1–10)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Readouts (`CH11.readout`) and the table (`CH11.table`) show in both modes; they are measurements, never verdicts (no green, no red; a blue frame may mark "this one").

### 2.5 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; `CH6.card` names at most 48 characters, texts at most 240.
- Directions name the object and the action and describe a control by its look ("Drag the white dot at C", "Tap 10 ft, 16 ft or 32 ft below").
- Captions are written here in Unicode for reading; the builder writes formulas in KaTeX (`$\tfrac{x}{h}$`, `$a^2 = c\,x$`, `$\tan 15^\circ$`).

### 2.6 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `CH11.eqs`, `CH11.readout`, `CH11.table`, `CH6.card`, `CH6.keep`) return insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`).
- `CH11.eqs` sits beside the figure on a wide stage and above it on a narrow one (at most 4 lines on a phone; older lines fade).
- Two figures side by side (11.1's three pulled-apart triangles, 11.4's two 15° triangles) stack top to bottom on a stage narrower than 700 px; each lesson's *World* gives the shift.
- Wide scenes (11.1's ground line out to the far mark, 11.4's two trains) are drawn not to scale where the text says so, with a gray "not to scale" note; the resolve beats pull the camera back to the true proportion where it fits.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Takeaway lists use `CH6.keep`, measured and stacked.

### 2.7 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing; regions fill after their outline is drawn. The carpenter's square, the old page with its 3-4-5 figure, the clay tablet, the trains and the kite are redrawn from what the text says, never traced. The tablet's marks are simple wedge strokes, not real cuneiform; the old Chinese page shows only a 3-4-5 triangle with squares, not the historical diagram.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- No proofs beyond what the source lesson does: 11.1 proves the Hypotenuse Altitude Theorem by A.A. and reads both corollaries off the similar pairs; 11.2 proves the Pythagorean Theorem from the Leg Mean Corollary and shows that multiples of a triple are triples; 11.3 proves both special-triangle theorems (Pythagorean Theorem; the flip into an equilateral triangle) and states each corollary as following directly; 11.4 shows that the tangent depends only on the angle (two triangles with a common acute angle are similar); 11.5 does the same for sine and cosine. Nothing proves sin² + cos² = 1 or the tables' values (guide only).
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

### 3.1 `11-1-proportions-in-a-right-triangle`: Proportions in a Right Triangle

**From the source.** The lesson draws the altitude from the right angle of a right triangle to its hypotenuse, shows that the two triangles it makes are each similar to the whole triangle and to each other (a common acute angle and a right angle, then A.A.), and reads two corollaries off the matching sides: the altitude is the geometric mean between the two pieces of the hypotenuse, and each leg is the mean of the hypotenuse and the leg's own shadow on it, its projection (the next lesson states this second fact in words, and the problems name the projections). The problems ask which segment is the projection of which leg and between which two segments a length is a mean, and give a 3-4-5 cm triangle whose altitude is to be found with the corollaries. The opening page is unreadable in our copy (D1); the hook is the chapter review's carpenter's square from a geometry book printed in 1556, with the corner 8 ft above the ground and the near mark 2 ft away (D2). Left out: the garbled solve-for-x figures and the golden rectangle (Set III).

**Arc.**
- Hook: a carpenter's square on top of an 8-ft post sights a mark 2 ft from the post along one arm; how far away is the mark the other arm sights? (beats 2–6; held). Resolved in `resolve` (33): the post is the altitude to the hypotenuse, so 8² = 2y and y = 32 ft.
- Confession: none (D7).
- Your turn (`your-turn`, 30): the 3-4-5 cm triangle; find x, the projection of the 3-cm leg (1.8 cm). Tempting wrong answer: 2.5 cm, half the hypotenuse, from assuming the altitude lands in the middle. Explained in `your-turn-why` (31); `your-turn-h` (32) finishes the problem (y = 3.2, h = 2.4).
- Takeaway (34); teaser (35): add a² = c x and b² = c y.

**Colors.**

| Quantity | Color |
| --- | --- |
| leg a = BC (hook: the near sight line) | gold |
| leg b = AC (hook: the far sight line) | lavender |
| hypotenuse c = AB (hook: the ground from mark to mark) | violet |
| projection x = BD (hook: the 2 ft from the post to the near mark) | teal |
| projection y = DA (hook: the unknown distance to the far mark) | pink |
| altitude h = CD (hook: the 8-ft post); right-angle marks; vertex letters | white |
| angle marks: one arc at ∡A, ∡BCD and their copies; two arcs at ∡B, ∡ACD and their copies | white (D5) |
| light rays (`shadow-light`), the square's wood grain, the ground hatching, "not to scale" | gray |

**World.**
- Hook (`square-tool`…`far-guess`, `big-triangle`, `resolve`), 1 unit = 1 ft, y up, ground y = 0: D (0, 0) the post's foot, C (0, 8) the square's corner on top of the post; near mark B (2, 0); far mark A (−32, 0). The square's short arm runs from C toward B (direction (2, −8)), 1.6 long; the long arm toward A (direction (−32, −8)), 3.2 long; the arms are 0.25 wide. Sight lines are gray dashed from each arm's tip to its mark. Box (−12, −1)–(4, 10) until `resolve`, which pulls the camera back to (−34, −1)–(4, 10) (gray "1 unit = 1 ft"). Before `resolve` the far sight line leaves the box at its left edge with a small gray arrow; A is not on screen, so no distance can be read off.
- General figure (`general`…`drag-mean`, `name-legs`…`leg-mean`, `teaser`): A (−4, −1.5), B (4, −1.5) (c = 8); C on the invisible semicircle with center O (0, −1.5) and radius 4, at polar angle θ from +x: C = (4 cos θ, −1.5 + 4 sin θ); ∡A = θ/2. Start θ = 70° (∡A = 35°, ∡B = 55°): C (1.368, 2.259), D (1.368, −1.5); x = 2.632, y = 5.368, h = 3.759, a = 4.589, b = 6.553. Box (−4.6, −2.2)–(4.6, 3.2).
- Drag (`drag-angles`, `drag-mean`): the handle C rides `CH11.onCircle([0,-1.5], 4, { from: 30, to: 150, snapDeg: 2 })` (∡A from 15° to 75° in whole degrees). D, the pieces, the arcs and the readouts follow C through function points (`CH11.right` with its `altitude()`, computed by `CH11.cut`). The path is never drawn (D6).
- Pulled apart (`pull-apart`, `order`…`ratio-guess`, `name-legs`, `big-pair`, `leg-guess`): △ABC stays put. △ACD lands as the image of △ABC under A ↦ A₁, B ↦ C₁, C ↦ D₁ at scale b/c = 0.819: A₁ (5.5, −1.5), C₁ (12.053, −1.5), D₁ (9.897, 1.579). △CBD lands as the image under A ↦ C₂, B ↦ B₂, C ↦ D₂ at scale a/c = 0.574: C₂ (13, −1.5), B₂ (17.589, −1.5), D₂ (16.079, 0.656). Box (−4.6, −2.2)–(18.2, 3.2). Narrow (< 700 px): the copies stack under △ABC: A₁ (−4, −7.5), C₁ (2.553, −7.5), D₁ (0.397, −4.421); C₂ (−4, −11.5), B₂ (0.589, −11.5), D₂ (−0.921, −9.344); box (−4.6, −12.2)–(4.6, 3.2). Each copy keeps its own letters (the copy of △ACD is labeled A, C, D, not A₁…; the subscripts are only for this plan).
- Your turn (`your-turn`…`your-turn-h`), 1 unit = ⅔ cm (scale 1.5): A (−3.75, −1.5), B (3.75, −1.5), D (1.05, −1.5), C (1.05, 2.1). BC = 4.5 (3 cm), AC = 6 (4 cm), AB = 7.5 (5 cm); BD = 2.7 (1.8 cm), DA = 4.8 (3.2 cm), CD = 3.6 (2.4 cm). The midpoint of AB, (0, −1.5), gets a gray tick in `your-turn-why`. Box (−4.4, −2.2)–(4.4, 2.8).

**Habits.**
- (a) Need → idea → do. Cutting with the altitude: `need` (9: we need a link between h and the two pieces) → `shape-guess` (11, idea: the pieces may be copies of the whole) → `pull-apart` (12, do: lift, flip and turn them into line). The projection: `name-legs` (24, need: link a leg to c) → `shadow-light` (25, idea: each leg's shadow on the hypotenuse) → `projection` (26, do: name it and use it).
- (b) Tint list (lesson-wide from `general` on, all `'tex'`, so the letters are written `$a$`…`$y$`): `['a', gold, 'tex']`, `['b', lavender, 'tex']`, `['c', violet, 'tex']`, `['x', teal, 'tex']`, `['y', pink, 'tex']`. Hook beats (`near-mark`…`far-guess`, `resolve`): `['2 feet', teal, 'text']`, `['far mark', pink, 'text']`. h, the vertex letters and the triangle names stay white. Every caption below names at most 3 of these quantities; where a statement needs more (the Leg Mean Corollary for both legs), the card shows it and the caption names one leg.
- (c) TMT steps (`CH11.eqs`):
  - `theorem`: the lines `△ABC ∼ △ACD` and `△ABC ∼ △CBD` merge into `△ABC ∼ △ACD ∼ △CBD`; the second `△ABC ∼` fades into the first.
  - `h-squared`: `\frac{x}{h} = \frac{h}{y}` → `h^2 = x\,y`; the two h's slide together into h² (key `[['h', 'h^2']]` on the first h, the second fades into it), x and y slide to the right side. A gray note "means × means = extremes × extremes" sits above as the reason (it donates nothing).
  - `leg-mean`: `\frac{c}{a} = \frac{a}{x}` → `a^2 = c\,x`, the same moves.
  - `your-turn-why`: `a^2 = c\,x` → `3^2 = 5\,x`; key `[['a', null], ['c', null]]`, and 3 flies from the gold "3 cm" label, 5 from the violet "5 cm" label (`extra`). Then `x = 9 \div 5 = 1.8` writes as a new line (Write, not a TMT).
  - `your-turn-h`: `h^2 = x\,y` → `h^2 = 1.8 \cdot 3.2`; 1.8 flies from the line `x = 1.8`, 3.2 from the note `y = 5 - 1.8 = 3.2` (`extra`). Then `h = \sqrt{5.76} = 2.4` writes.
  - `resolve`: `h^2 = x\,y` → `8^2 = 2\,y`; 8 flies from the post's "8 ft" label, 2 from the teal "2 ft" label (`extra`). Then `y = 64 \div 2 = 32` writes.
- (d) Live and morphing figures:
  - `general` (morph): the hook's triangle (not to scale) reshapes into the general figure; the post becomes CD.
  - `pull-apart` (morph): △ACD and △CBD lift off, fold over (a reflection shown as a flip through their own hypotenuse line), turn and shrink into place beside △ABC; their arcs ride along. Lesson-local motion in `src/figures.js` (D6).
  - `drag-angles` (live, the claim "the angles always match"): the learner drags C; the readout shows ∡A, ∡BCD, ∡B, ∡ACD.
  - `drag-mean` (live, the claim h² = x y for every shape): the learner drags C; the readout shows h² and x · y.

**Beats.**

**2 · `square-tool`** · scene · HOOK
- Screen: a carpenter's square (an L of two flat arms, one twice the other) draws on at the center, then turns to stand on its corner.
- Learn: "A carpenter's square is two straight arms joined at a right angle. A geometry book printed in 1556 uses one to measure a distance."
- Teach: "Watch the carpenter's square draw on."

**3 · `old-book`** · scene
- Screen: a ground line draws; a gray post rises from D to C with a white label "8 ft"; the square settles on top with its corner at C, tipped so both arms point down at the ground.
- Learn: "Set the square's corner on a post 8 feet above level ground, and tip it so both arms point down toward the ground."
- Teach: "Watch the post rise and the square tip."

**4 · `near-mark`** · scene
- Screen: a gray dashed sight line runs from the short arm's tip to the ground; mark B appears; the ground from D to B turns teal with the label "2 ft".
- Learn: "Sight along the short arm: it points at a mark on the ground 2 feet from the foot of the post."
- Teach: "Watch the sight line reach the near mark."

**5 · `far-mark`** · scene
- Screen: a second sight line runs along the long arm and leaves the left edge with a gray arrow; the ground from D toward it turns pink with a pink "?" label.
- Learn: "The long arm points at a far mark, off to the left. How far is the far mark from the post?"
- Teach: "Follow the long sight line to the left edge."

**6 · `far-guess`** · guess (held)
- Learn: "Guess now: how far is the far mark from the post? We'll check at the end."
- Teach: "Tap 10 ft, 16 ft or 32 ft below."
- Do: `W.options` `f10` "10 ft", `f16` "16 ft", `f32` "32 ft". Held (D27).
- Check: right `f32`; wrong `f10`.
- After (any): "Saved. Your guess waits in its box until the end."

**7 · `big-triangle`** · reveal
- Screen: the gray note "not to scale" appears; the two sight lines and the ground fill into a faint triangle; a right-angle mark draws at C; the post is CD.
- Learn: "The two sight lines and the ground make a triangle with its right angle at C. The post runs from C straight down to the far side."
- Teach: "Watch the triangle fill."

**8 · `general`** · scene
- Screen: the triangle reshapes into the general figure (A, B, C, D as in *World*); sides turn gold (a), lavender (b), violet (c); CD white with "h".
- Learn: "Let's study any right triangle cut this way. CD is the altitude to the hypotenuse: from the right angle, perpendicular to AB."
- Teach: "Watch the triangle reshape."

**9 · `need`** · scene · (a) need
- Screen: the hypotenuse's two pieces brighten: BD teal with "x", DA pink with "y"; h pulses; a gray "?" sits between h and the pieces.
- Learn: "In the hook, h was 8 and $x$ was 2, and we want $y$. We need a link between the altitude and the two pieces of the hypotenuse."
- Teach: "Look at h and the two pieces."

**10 · `pieces`** · scene
- Screen: △ACD and △CBD flash in turn with faint white fills; right-angle marks draw at D on both sides of CD.
- Learn: "The altitude cuts △ABC into two smaller right triangles, △ACD and △CBD. That's three right triangles in one picture."
- Teach: "Watch the two smaller triangles flash."

**11 · `shape-guess`** · guess · (a) idea
- Learn: "Do the two smaller triangles have the same shape as △ABC?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `both` "Both of them", `one` "Only △ACD", `neither` "Neither".
- Check: right `both`; wrong `neither`.
- After (right `both`): "Both do. Pull them apart and turn them, and you can see it."
- After (`one`): "△CBD matches too. Pull them apart and turn them, and you can see it."
- After (`neither`): "Both match, though they're turned over. Pull them apart and see."

**12 · `pull-apart`** · reveal · (a) do (morph)
- Screen: the frame widens; △ACD and △CBD lift off, flip, turn and shrink into the row beside △ABC (*World*); one white arc at A, at A in △ACD, at C in △CBD; two arcs at B, at C in △ACD, at B in △CBD; right-angle marks at C, D, D.
- Learn: "Flipped and turned, the three triangles line up: each has a right angle, an angle with one arc and an angle with two arcs."
- Teach: "Watch the two triangles flip and turn."

**13 · `drag-angles`** · explore (live)
- Screen: the frame returns to the cut figure; arcs at A (one), B (two), ∠BCD (one), ∠ACD (two); `CH11.readout` rows ∡A, ∡BCD, ∡B, ∡ACD in whole degrees.
- Learn: "Drag C to reshape the triangle and watch the four angles. Which pairs stay equal?"
- Teach: "Drag the white dot at C to three shapes."
- Do: `CH11.handle` id `C` on the path in *World*.
- Done: three releases at three different angles. Counter "shapes: n of 3". After: "∡BCD always equals ∡A, and ∡ACD always equals ∡B, whatever the shape."

**14 · `angles-why`** · reveal
- Screen: the arcs at A and at ∠ACD glow; a gray "90°" brace joins them inside △ACD; then the arcs at A and B join inside △ABC.
- Learn: "Why? A right triangle's acute angles add to 90°. ∡ACD and ∡B each complete ∡A to 90°, so they're equal."
- Teach: "Watch the two pairs of arcs make 90°."

**15 · `aa`** · reveal
- Screen: `CH11.eqs` writes `△ABC ∼ △ACD` and `△ABC ∼ △CBD`, each with a gray "A.A." note.
- Learn: "Each small triangle has a right angle and one acute angle of △ABC. By the A.A. Similarity Theorem, each is similar to △ABC."
- Teach: "Read the two similarities."

**16 · `theorem`** · reveal
- Screen: the two lines merge into `△ABC ∼ △ACD ∼ △CBD` (TMT); `CH6.card` "Hypotenuse Altitude Theorem".
- Learn: "Two triangles similar to a third are similar to each other, so all three match. This is the Hypotenuse Altitude Theorem."
- Teach: "Read the card."

**17 · `order`** · reveal
- Screen: the pulled-apart row; the letters of `△ABC ∼ △ACD ∼ △CBD` pulse in columns with the matching corners (A, A, C; then B, C, B; then C, D, D).
- Learn: "The letters are in matching order. The first letters are the one-arc corners, the second the two-arc corners, the last the right angles."
- Teach: "Watch matching corners pulse in columns."

**18 · `name-pieces`** · scene
- Screen: labels land on the copies: △CBD's sides x (teal), h (white), a (gold); △ACD's sides h, y (pink), b (lavender).
- Learn: "Label every side. △CBD has legs $x$ and h. △ACD has legs h and $y$. Each one's hypotenuse is a leg of △ABC."
- Teach: "Watch the labels land on each triangle."

**19 · `small-pair`** · scene
- Screen: △ABC dims; in the two copies, x and h (across from one arc) pulse together, then h and y (across from two arcs).
- Learn: "Match sides across from equal angles: across from one arc are $x$ and h; across from two arcs are h and $y$."
- Teach: "Watch the matching sides pulse."

**20 · `ratio-guess`** · guess
- Learn: "Similar triangles have proportional sides. So $\tfrac{x}{h}$ equals which ratio?"
- Teach: "Tap one of the three ratios below."
- Do: `W.options` `hy` "h/y", `yh` "y/h", `xy` "x/y" (KaTeX fractions).
- Check: right `hy`; wrong `yh`.
- After (right `hy`): "$\tfrac{x}{h} = \tfrac{h}{y}$: each side of △CBD over its match in △ACD gives the same ratio."
- After (`yh`): "That turns one ratio upside down. Keep △CBD on top in both: $x$ over its match h, then h over its match $y$."
- After (`xy`): "$x$ and $y$ aren't a matching pair. Pair $x$ with h, and h with $y$: the sides across from equal angles."

**21 · `mean`** · reveal
- Screen: `CH11.eqs` shows `\frac{x}{h} = \frac{h}{y}`; both h's pulse; `CH6.card` "Altitude Mean Corollary".
- Learn: "h sits in both middle places, so h is the geometric mean between $x$ and $y$. This is the Altitude Mean Corollary."
- Teach: "Read the card."

**22 · `h-squared`** · reveal
- Screen: the TMT `\frac{x}{h} = \frac{h}{y}` → `h^2 = x\,y` (habit c).
- Learn: "By the Means-Extremes Property, h · h = $x$ · $y$. So h² = $x$ $y$: the altitude squared is the product of the two pieces."
- Teach: "Watch the proportion become h² = xy."

**23 · `drag-mean`** · explore (live)
- Screen: the cut figure; `CH11.readout` rows h² and x · y (2 decimals).
- Learn: "Drag C to test it on other shapes. The readout shows h² and the product $x$ $y$."
- Teach: "Drag the white dot at C to two new shapes."
- Do: `CH11.handle` id `C`, as in `drag-angles`.
- Done: two releases at two angles other than 35°. Counter "shapes: n of 2". After: "Always equal: wherever C goes, h² matches the product of the pieces."

**24 · `name-legs`** · scene · (a) need
- Screen: the pulled-apart row; leg a pulses gold in △ABC and, as the hypotenuse, in △CBD.
- Learn: "Now the legs. Leg $a$ is a leg of △ABC but the hypotenuse of △CBD. Can we link $a$ to the big hypotenuse $c$?"
- Teach: "Watch leg a pulse in both triangles."

**25 · `shadow-light`** · scene · (a) idea
- Screen: the cut figure; gray light rays fall straight down onto AB (perpendicular to it) over leg a; BD lights up teal; then over leg b, DA lights up pink.
- Learn: "Shine light straight down onto the hypotenuse. Leg $a$'s shadow is the piece $x$, and the other leg's shadow is $y$."
- Teach: "Watch each leg cast its shadow on AB."

**26 · `projection`** · reveal · (a) do
- Screen: `CH6.card` "Projection"; leg a and BD pulse together.
- Learn: "That shadow has a name: $x$ is the projection of leg $a$ on the hypotenuse. It's the piece of the hypotenuse under that leg."
- Teach: "Read the card."

**27 · `big-pair`** · scene
- Screen: the pulled-apart row; △ACD dims; c and a pulse (the hypotenuses of △ABC and △CBD), then a and x (across from one arc); `CH11.eqs` writes `\frac{c}{a} = \frac{a}{x}`.
- Learn: "Compare △ABC with △CBD. The hypotenuses $c$ and $a$ match, and so do $a$ and $x$, across from one arc. So $\tfrac{c}{a} = \tfrac{a}{x}$."
- Teach: "Watch the matching sides pulse."

**28 · `leg-guess`** · guess
- Screen: △CBD dims; △ABC and △ACD glow.
- Learn: "Now compare △ABC with △ACD. Which proportion is true for leg $b$?"
- Teach: "Tap one of the three proportions below."
- Do: `W.options` `by` "c/b = b/y", `bx` "c/b = b/x", `bh` "c/b = b/h" (KaTeX).
- Check: right `by`; wrong `bx`.
- After (right `by`): "$\tfrac{c}{b} = \tfrac{b}{y}$: the hypotenuses $c$ and $b$ match, and $b$ matches $y$, across from two arcs."
- After (`bx`): "$x$ lies under the other leg. Leg $b$'s own projection, the piece under it, is $y$."
- After (`bh`): "h sits across from one arc in △ACD, so it matches the other leg. Leg $b$'s match is $y$."

**29 · `leg-mean`** · reveal
- Screen: the TMT `\frac{c}{a} = \frac{a}{x}` → `a^2 = c\,x` (habit c); `b^2 = c\,y` writes under it; `CH6.card` "Leg Mean Corollary".
- Learn: "So $a^2 = c\,x$: each leg is the geometric mean of the hypotenuse and its own projection. This is the Leg Mean Corollary."
- Teach: "Watch c/a = a/x become a² = cx."

**30 · `your-turn`** · guess · YOUR TURN
- Screen: the 3-4-5 triangle (*World*): BC "3 cm" gold, AC "4 cm" lavender, AB "5 cm" violet, the altitude CD white, BD teal with "x = ?".
- Learn: "Your turn. A right triangle's legs are 3 cm and 4 cm, and its hypotenuse is 5 cm. How long is $x$, the projection of the 3-cm leg?"
- Teach: "Tap 1.8 cm, 2.5 cm or 3.2 cm below."
- Do: `W.options` `x18` "1.8 cm", `x25` "2.5 cm", `x32` "3.2 cm"; `markWrong: true`.
- Check: right `x18`; wrong `x25`.
- After (right `x18`): "1.8 cm. The 3-cm leg is the mean of the hypotenuse and its projection: 3² = 5$x$, so $x$ = 9 ÷ 5 = 1.8."
- After (`x25`): "2.5 cm would put D in the middle of AB. It isn't there: 3² = 5$x$, so $x$ = 1.8. The next step shows why."
- After (`x32`): "3.2 cm is the other piece, the projection of the 4-cm leg. For the 3-cm leg, 3² = 5$x$ gives $x$ = 1.8."

**31 · `your-turn-why`** · reveal
- Screen: the TMT `a^2 = c\,x` → `3^2 = 5\,x` (habit c), then `x = 9 \div 5 = 1.8`; a gray tick marks AB's midpoint, and D sits clearly to its right, nearer B.
- Learn: "Why not 2.5? The altitude halves the hypotenuse only when the legs are equal. The shorter leg has the shorter shadow, so D sits nearer B."
- Teach: "Watch 3 and 5 fly into a² = cx."

**32 · `your-turn-h`** · reveal
- Screen: DA turns pink with "3.2 cm" (a gray note `y = 5 - 1.8 = 3.2`); the TMT `h^2 = x\,y` → `h^2 = 1.8 \cdot 3.2` (habit c), then `h = \sqrt{5.76} = 2.4`; CD gets "2.4 cm".
- Learn: "Then $y$ = 5 − 1.8 = 3.2, and h² = 1.8 · 3.2 = 5.76. So the altitude is √5.76 = 2.4 cm."
- Teach: "Watch 1.8 and 3.2 fly into h² = xy."

**33 · `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the carpenter's square; the triangle's letters appear (corner C, post foot D, near mark B, far mark A); the TMT `h^2 = x\,y` → `8^2 = 2\,y` (habit c), then `y = 64 \div 2 = 32`; the camera pulls back until the far mark A shows, 32 ft from D (the scene is now to scale; the gray note goes); the held options return with the learner's pick and `f32` framed blue.
- Learn: "The post is the altitude to the hypotenuse, so 8² = 2$y$, and $y$ = 32. The far mark is 32 feet from the post."
- Teach: "Watch 8 and 2 fly into h² = xy."
- After (right `f32`): "32 feet. The square's corner is the right angle, and the post is the altitude: 8 · 8 = 2 · 32."
- After (`f10`): "10 feet adds the post to the near piece. The rule multiplies: 8 · 8 = 2 · 32, so the far mark is 32 feet away."
- After (`f16`): "16 = 8 × 2 multiplies the two given lengths. The rule is 8 · 8 = 2 · $y$, so the far mark is 32 feet away."

**34 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "The altitude to the hypotenuse makes three similar right triangles."; "h² = x y: the altitude is the mean of the two pieces."; "a² = c x and b² = c y: each leg is the mean of c and its projection."
- Learn: "Keep this: one altitude makes three similar triangles, and three geometric means: h between the pieces, each leg between c and its shadow."
- Teach: "Read the three lines on screen."

**35 · `teaser`** · scene · TEASER
- Screen: the cut figure; `a^2 = c\,x` and `b^2 = c\,y` sit side by side; a gray "+" appears between them, and a gray "?" after.
- Learn: "Next: what happens if we add $a^2 = c\,x$ and the same fact for the other leg? The pieces of the hypotenuse have a surprise."
- Teach: "Next: The Pythagorean Theorem Revisited"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `far-guess` (held) | options | `[data-opt="f32"]` | `[data-opt="f10"]` |
| `shape-guess` | options | `[data-opt="both"]` | `[data-opt="neither"]` |
| `drag-angles` | explore | `h.drag([1.368,2.259],[2.571,1.564])` (θ 50°), `h.drag([2.571,1.564],[-1.368,2.259])` (θ 110°), `h.drag([-1.368,2.259],[0,2.5])` (θ 90°) | none |
| `ratio-guess` | options | `[data-opt="hy"]` | `[data-opt="yh"]` |
| `drag-mean` | explore | `h.drag([1.368,2.259],[3.064,1.071])` (θ 40°), `h.drag([3.064,1.071],[-2,1.964])` (θ 120°) | none |
| `leg-guess` | options | `[data-opt="by"]` | `[data-opt="bx"]` |
| `your-turn` | options | `[data-opt="x18"]` | `[data-opt="x25"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): the altitude to the hypotenuse cuts a right triangle into two copies of itself, and matching their sides gives three geometric means.
- Concepts and how they're covered:
  - The altitude to the hypotenuse: `big-triangle`, `general`.
  - Three similar right triangles: `pieces`, `shape-guess`, `pull-apart`, `drag-angles`, `angles-why`, `aa`, `theorem`, `order`.
  - The altitude as the mean of the pieces: `name-pieces`, `small-pair`, `ratio-guess`, `mean`, `h-squared`, `drag-mean`.
  - Projection: `name-legs`, `shadow-light`, `projection`.
  - Each leg as the mean of the hypotenuse and its projection: `big-pair`, `leg-guess`, `leg-mean`.
  - Using the means to find lengths: `your-turn`, `your-turn-why`, `your-turn-h`, `resolve`.
- Examples: the carpenter's square (post 8 ft, near mark 2 ft: far mark 32 ft); the general figure at ∡A = 35°; the 3-4-5 cm triangle (x = 1.8, y = 3.2, h = 2.4).
- Where students go wrong:
  - Assuming the altitude meets the hypotenuse at its midpoint (2.5 cm).
  - Pairing a leg with the wrong projection (b with x).
  - Turning one ratio upside down (x/h = y/h).
  - Adding where the rule multiplies (10 ft), or multiplying the two givens (16 ft).
  - Reading the letters of a similarity out of order.
- Background:
  - The small triangles are mirror images of the big one, which is why they must be flipped as well as turned before they line up.
  - The three means in one place: h² = x y, a² = c x, b² = c y. Adding the last two gives the next lesson's proof.
  - Problems to try: in a right triangle with legs 3 cm and 4 cm, construct the altitude to the hypotenuse with straightedge and compass, then measure the pieces (1.8 cm and 3.2 cm) and the altitude (2.4 cm).
  - The drag path for C is a half circle on AB; why every point on it makes a right angle is a fact about circles that comes in the next chapter.
  - A second question about the carpenter's square: the angle at C between the post and the far sight line has tangent 32/8 = 4 (about 76°); this comes back with the tangent ratio.

### 3.2 `11-2-the-pythagorean-theorem-revisited`: The Pythagorean Theorem Revisited

**From the source.** The opening scene: the Chou Pei, the oldest known Chinese book of mathematics, perhaps from about 1100 B.C., discusses using right triangles to measure distances, and one of its figures shows a proof of the Pythagorean Theorem that uses a triangle with sides 3, 4 and 5. The text notes that earlier proofs used area and gives one that uses similarity instead: project both legs on the hypotenuse, write each leg as the geometric mean of the hypotenuse and its projection (a² = c x, b² = c y), add, factor, and use x + y = c (betweenness: B-D-A). Its problems include a proof that a triangle with sides ka, kb and kc is right when a, b, c are the sides of a right triangle, and questions that lead into the next lesson (how an isosceles right triangle's hypotenuse compares with a leg). Left out: the old figure itself (we draw only a page outline with a 3-4-5 triangle and its squares, D11), the find-x figures (lost), the anteater and the cartoon.

**Arc.**
- Hook: the Chou Pei's 3-4-5 proof, and the question: can similar triangles alone, with no areas, prove a² + b² = c²? (beats 2–6; held). Resolved in `resolve` (28): yes, for every right triangle.
- Confession: none (D7).
- Your turn (`your-turn`, 24): legs 6 and 8; find the hypotenuse (10). Tempting wrong answer: 14, from adding the legs. Explained in `your-turn-why` (25): squares add, lengths don't (6² + 8² = 100 = 10²).
- Takeaway (29); teaser (30): a clay tablet showing a square's diagonal.

**Colors.**

| Quantity | Color |
| --- | --- |
| leg a = BC (3; 6 in the your turn) and its square | gold (square fill 0.2) |
| leg b = AC (4; 8 in the your turn) and its square | lavender (square fill 0.2) |
| hypotenuse c = AB (5; the your turn's "?") and its square | violet (square fill 0.2) |
| projection x = BD (1.8) | teal |
| projection y = DA (3.2) | pink |
| altitude h = CD; right-angle marks; vertex letters; k | white |
| the old page's outline and column lines; the ghost of the area proof | gray |

**World.**
- Page (`oldest-book`): a gray rectangle (−6, −4)–(6, 4) with eight thin gray vertical lines down its right third (columns of writing, no characters); the 3-4-5 triangle with its three squares at scale 0.4, centered at (−1.5, 0.2). Box (−6.5, −4.5)–(6.5, 4.5).
- 3-4-5 figure (`measuring`…`do-345-sum`, `triple-def`), 1 unit = 1: A (−2.5, 0), B (2.5, 0), C (0.7, 2.4), D (0.7, 0). Squares, outside the triangle: on BC, B, C, (3.1, 4.2), (4.9, 1.8); on AC, A, C, (−1.7, 5.6), (−4.9, 3.2); on AB, A, B, (2.5, −5), (−2.5, −5). Box (−5.4, −5.5)–(5.4, 6.1); without squares (from `need` on) (−3.1, −0.8)–(3.1, 3).
- General figure (`drag-proof`…`square`): as 11.1 (A (−4, −1.5), B (4, −1.5), C on the invisible half circle, start θ = 70°), with the handle `CH11.onCircle([0,-1.5], 4, { from: 30, to: 150, snapDeg: 2 })`.
- Your turn (`your-turn`, `your-turn-why`), 1 unit = 2: the same points as the 3-4-5 figure, labeled 6, 8 and "?".
- Two triangles (`scale-k`, `scale-k-2`): the 3-4-5 triangle at 1 unit = 2 (A (−7, 0), B (−4.5, 0), C (−5.6, 1.2)) to the left of the 6-8-10 triangle (as the your turn). Box (−7.6, −0.8)–(3.1, 3). Narrow: the small triangle moves above the big one (A (−1.25, 3.6), B (1.25, 3.6), C (0.35, 4.8)); box (−3.1, −0.8)–(3.1, 5.4).

**Habits.**
- (a) Need → idea → do. The proof: `need` (7: a leg's square from proportions alone) → `idea-guess` (8: the Leg Mean Corollary) → `do-345-a`, `do-345-b`, `do-345-sum` (do it with numbers first), then the general proof `project`…`square`.
- (b) Tint list (lesson-wide, `'tex'`): `['a', gold, 'tex']`, `['b', lavender, 'tex']`, `['c', violet, 'tex']`, `['x', teal, 'tex']`, `['y', pink, 'tex']`. Numbers are not tinted; their labels on the figure carry the color. At most 3 of these letters per caption (each caption below is written to keep that).
- (c) TMT steps (`CH11.eqs`):
  - `do-345-sum`: the lines `3^2 = 5 \cdot 1.8` and `4^2 = 5 \cdot 3.2` merge into `3^2 + 4^2 = 5\cdot(1.8 + 3.2)`; the second 5 fades into the first. Then `= 5 \cdot 5 = 25` writes on (not a TMT).
  - `leg-a`: `\frac{c}{a} = \frac{a}{x}` → `a^2 = c\,x`.
  - `add`: the lines `a^2 = c\,x` and `b^2 = c\,y` merge into `a^2 + b^2 = c\,x + c\,y`.
  - `factor`: `c\,x + c\,y` → `c(x + y)`; the second c fades into the first, parentheses fade in.
  - `substitute`: `a^2 + b^2 = c(x + y)` → `a^2 + b^2 = c \cdot c`; key `[['(x + y)', null]]`, and the new c flies from the gray note `x + y = c` (`extra`).
  - `square`: `c \cdot c` → `c^2`; the second c rises into the exponent's place as a 2 fades in.
  - `your-turn-why`: `a^2 + b^2 = c^2` → `6^2 + 8^2 = c^2`; 6 and 8 fly from the gold and lavender labels (`extra`). Then `36 + 64 = 100`, `c = \sqrt{100} = 10` write.
  - `scale-k`: `a^2 + b^2 = c^2` → `k^2a^2 + k^2b^2 = k^2c^2` (three k² fade in, the rest stays).
  - `scale-k-2`: `k^2a^2 + k^2b^2 = k^2c^2` → `(ka)^2 + (kb)^2 = (kc)^2`.
- (d) Live and morphing figures:
  - `measuring` (morph): the page's small triangle lifts off and grows to the 3-4-5 figure.
  - `drag-proof` (live, the claim a² + b² = c² for every shape, before the proof): the learner drags C; the readout shows a², c · x, b², c · y, a² + b² and c².
  - `scale-k` (morph): a copy of the small 3-4-5 triangle scales by 2 onto the 6-8-10 triangle.

**Beats.**

**2 · `oldest-book`** · scene · HOOK
- Screen: the gray page outline draws on, its columns of lines, then its small 3-4-5 triangle with three squares.
- Learn: "The oldest Chinese math book we know, the Chou Pei, may date from about 1100 B.C. It uses right triangles to measure distances."
- Teach: "Watch the old page draw on."

**3 · `measuring`** · scene
- Screen: the triangle lifts off the page and grows (habit d); its sides turn gold "3", lavender "4", violet "5".
- Learn: "One of its figures proves the Pythagorean Theorem with the right triangle whose sides are 3, 4 and 5."
- Teach: "Watch the 3-4-5 triangle grow."

**4 · `squares-recall`** · scene
- Screen: squares grow on the three sides with fills and labels 9, 16, 25.
- Learn: "Recall the Pythagorean Theorem: the squares on the legs, 9 and 16, add up to the square on the hypotenuse, 25."
- Teach: "Watch the three squares grow."

**5 · `area-proofs`** · scene
- Screen: a gray ghost of an area proof (the big square cut into pieces that slide) flickers over the squares and fades.
- Learn: "Earlier, we proved it by cutting up and moving areas. This time, let's try a different tool."
- Teach: "Watch the old area proof fade."

**6 · `hook-question`** · guess (held)
- Learn: "Could similar triangles alone, with no areas at all, prove that $a^2 + b^2 = c^2$? Guess now; we'll check at the end."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yes` "Yes, for every right triangle", `no` "No, it needs areas", `only` "Only for 3-4-5". Held (D27).
- Check: right `yes`; wrong `no`.
- After (any): "Saved. Your guess waits in its box until the end."

**7 · `need`** · scene · (a) need
- Screen: the squares fade; gray labels 3², 4², 5² float beside the sides with a gray "?".
- Learn: "Without areas, we need a fact that turns a leg's length into its square, using proportions alone."
- Teach: "Look at the gray squares of the sides."

**8 · `idea-guess`** · guess · (a) idea
- Learn: "Which fact about right triangles gives us a leg's square?"
- Teach: "Tap one of the three facts below."
- Do: `W.options` `leg` "Each leg is a geometric mean", `alt` "The altitude is a geometric mean", `aa` "Two equal angles mean similar".
- Check: right `leg`; wrong `alt`.
- After (right `leg`): "Yes: a leg is the mean of the hypotenuse and its projection, so its square is $c$ times that projection."
- After (`alt`): "That gives the altitude's square. For a leg's square, use the Leg Mean Corollary: $a^2 = c\,x$."
- After (`aa`): "A.A. gives similar triangles, but no square by itself. The Leg Mean Corollary does: $a^2 = c\,x$."

**9 · `do-345-a`** · reveal · (a) do
- Screen: the altitude CD drops; BD turns teal "1.8", DA pink "3.2"; `CH11.eqs` writes `3^2 = 5 \cdot 1.8`.
- Learn: "Drop the altitude. The 3-leg's projection is 1.8, and 3² = 9 = 5 · 1.8: the leg's square is the hypotenuse times its projection."
- Teach: "Read the first line."

**10 · `do-345-b`** · reveal
- Screen: `4^2 = 5 \cdot 3.2` writes under it; the 4-leg and DA pulse.
- Learn: "The same for the 4-leg: its projection is 3.2, and 4² = 16 = 5 · 3.2."
- Teach: "Read the second line."

**11 · `do-345-sum`** · reveal
- Screen: the two lines merge (habit c), then `= 5 \cdot 5 = 25` writes; the pieces 1.8 and 3.2 slide together along AB and fill it.
- Learn: "Add them: 3² + 4² = 5 · (1.8 + 3.2). The two pieces fill the hypotenuse, 1.8 + 3.2 = 5, so the sum is 5 · 5 = 25."
- Teach: "Watch the two lines merge."

**12 · `drag-proof`** · explore (live)
- Screen: the general figure; `CH11.readout` rows a², c·x, b², c·y, a² + b², c² (2 decimals; the a², b², c² rows in their colors).
- Learn: "Does it work for every right triangle? Drag C and compare each leg's square with c times its projection, and the sum with $c^2$."
- Teach: "Drag the white dot at C to three shapes."
- Do: `CH11.handle` id `C`, as in 11.1.
- Done: three releases at three different angles. Counter "shapes: n of 3". After: "Every shape agrees. Now let's see why it must, for any right triangle."

**13 · `general`** · scene
- Screen: the handle locks at θ = 70°; labels a, b, c appear on the sides.
- Learn: "Here is the proof for any right triangle. Call the legs $a$ and $b$, and the hypotenuse $c$."
- Teach: "Look at the three labels."

**14 · `project`** · reveal
- Screen: CD drops; BD turns teal "x", DA pink "y".
- Learn: "Project the legs onto the hypotenuse by drawing the altitude CD. Leg $a$'s projection is $x$; the other leg's is $y$."
- Teach: "Watch the altitude cut the hypotenuse."

**15 · `leg-a`** · reveal
- Screen: `\frac{c}{a} = \frac{a}{x}` writes with a gray note "Leg Mean Corollary"; then the TMT to `a^2 = c\,x` (habit c).
- Learn: "Leg $a$ is the geometric mean between $c$ and its projection $x$. Means times means equals extremes times extremes: $a^2 = c\,x$."
- Teach: "Watch c/a = a/x become a² = cx."

**16 · `leg-b`** · guess
- Learn: "What does the same fact say about leg $b$?"
- Teach: "Tap one of the three equations below."
- Do: `W.options` `cy` "b² = c y", `cx` "b² = c x", `xy` "b² = x y" (KaTeX).
- Check: right `cy`; wrong `cx`.
- After (right `cy`): "$b^2 = c\,y$: leg $b$ is the mean of the hypotenuse and its own projection, $y$."
- After (`cx`): "$x$ is the other leg's projection. Leg $b$'s own projection is $y$, so its square is the hypotenuse times $y$."
- After (`xy`): "The product of the pieces is the altitude's square. A leg's square is the hypotenuse times its own piece: $b^2 = c\,y$."

**17 · `add`** · reveal
- Screen: `b^2 = c\,y` writes under `a^2 = c\,x`; the two merge (habit c).
- Learn: "Add the two equations: the legs' squares on the left, and $c\,x + c\,y$ on the right."
- Teach: "Watch the two lines merge."

**18 · `factor`** · reveal
- Screen: the TMT `c\,x + c\,y` → `c(x + y)` (habit c).
- Learn: "Both terms share the factor $c$, so $c\,x + c\,y = c(x + y)$, by the distributive property."
- Teach: "Watch the two c's become one."

**19 · `pieces-guess`** · guess
- Screen: BD and DA pulse along the hypotenuse.
- Learn: "What is $x + y$, the two pieces of the hypotenuse together?"
- Teach: "Tap c, h or a + b below."
- Do: `W.options` `c` "c", `h` "h", `ab` "a + b" (KaTeX).
- Check: right `c`; wrong `ab`.
- After (right `c`): "$x + y = c$: D is between B and A, so BD + DA = BA, by the Betweenness of Points Theorem."
- After (`h`): "h stands up from AB; it isn't made of the pieces. The pieces lie along AB and fill it: $x + y = c$."
- After (`ab`): "The legs together are longer than the hypotenuse. The pieces lie along AB and fill it exactly: $x + y = c$."

**20 · `substitute`** · reveal
- Screen: a gray note `x + y = c` sits above; the TMT `c(x + y)` → `c \cdot c` (habit c).
- Learn: "Put $c$ in place of $x + y$: the right side becomes $c \cdot c$."
- Teach: "Watch c fly in for x + y."

**21 · `square`** · reveal
- Screen: the TMT `c \cdot c` → `c^2` (habit c); the line now reads `a^2 + b^2 = c^2`.
- Learn: "And $c \cdot c = c^2$. So $a^2 + b^2 = c^2$, from proportions alone."
- Teach: "Watch c · c become c²."

**22 · `qed`** · reveal
- Screen: the proof's lines shrink to the side; `CH6.card` "The Pythagorean Theorem".
- Learn: "That proves the Pythagorean Theorem a second way, for every right triangle, using similar triangles instead of areas."
- Teach: "Read the card."

**23 · `triple-def`** · reveal
- Screen: the 3-4-5 triangle returns; 3, 4, 5 pulse; `CH6.card` "Pythagorean triple".
- Learn: "Three whole numbers that can be the sides of a right triangle, like 3, 4 and 5, are called a Pythagorean triple."
- Teach: "Read the card."

**24 · `your-turn`** · guess · YOUR TURN
- Screen: the your-turn triangle: BC "6" gold, AC "8" lavender, AB "?" violet.
- Learn: "Your turn. A right triangle's legs are 6 and 8. How long is its hypotenuse?"
- Teach: "Tap 10, 14 or 100 below."
- Do: `W.options` `c10` "10", `c14` "14", `c100` "100"; `markWrong: true`.
- Check: right `c10`; wrong `c14`.
- After (right `c10`): "10. 6² + 8² = 36 + 64 = 100 = $c^2$, so $c$ = √100 = 10."
- After (`c14`): "14 adds the legs, but the theorem adds their squares: 6² + 8² = 100, so the hypotenuse is 10."
- After (`c100`): "100 is $c^2$, not $c$. Take the root that isn't negative: $c$ = √100 = 10."

**25 · `your-turn-why`** · reveal
- Screen: the TMT `a^2 + b^2 = c^2` → `6^2 + 8^2 = c^2` (habit c), then `36 + 64 = 100` and `c = \sqrt{100} = 10`; a gray copy of the two legs laid end to end (14) sits beside AB, clearly longer.
- Learn: "Why not 14? Squares add, lengths don't: 6 + 8 = 14, but 6² + 8² = 10². Two sides of a triangle always add to more than the third."
- Teach: "Watch 6 and 8 fly into the theorem."

**26 · `scale-k`** · reveal
- Screen: the small 3-4-5 triangle appears beside; a copy scales by 2 onto the 6-8-10 triangle (habit d); then the TMT `a^2 + b^2 = c^2` → `k^2a^2 + k^2b^2 = k^2c^2` (habit c).
- Learn: "6, 8, 10 is 3, 4, 5 times 2. For any multiple k, multiply both sides of $a^2 + b^2 = c^2$ by k²."
- Teach: "Watch k² join each term."

**27 · `scale-k-2`** · reveal
- Screen: the TMT to `(ka)^2 + (kb)^2 = (kc)^2` (habit c); a right-angle mark draws on the big triangle.
- Learn: "k²a² is (ka)², so (ka)² + (kb)² = (kc)². By the Converse of the Pythagorean Theorem, those sides make a right triangle."
- Teach: "Watch k² move inside the parentheses."

**28 · `resolve`** · reveal · HOOK RESOLVED
- Screen: the old page returns beside the proof's lines; the held options return with the learner's pick and `yes` framed blue.
- Learn: "So yes: similar triangles alone prove it, for every right triangle. The old page's 3-4-5 triangle is one case: 9 + 16 = 25."
- Teach: "Compare your guess with the blue answer."
- After (right `yes`): "Yes. Proportions from similar triangles, and the pieces filling the hypotenuse, gave $a^2 + b^2 = c^2$ with no area at all."
- After (`no`): "Areas are one way, not the only way. Proportions of similar triangles gave $a^2 + b^2 = c^2$ by themselves."
- After (`only`): "The proof never used 3, 4 or 5. It worked for any legs, so it holds for every right triangle."

**29 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "Each leg's square is c times its projection: a² = c x, b² = c y."; "Add them: a² + b² = c(x + y) = c · c = c²."; "Multiply a Pythagorean triple by any whole number: still a triple."
- Learn: "Keep this: add the two leg facts, use $x + y = c$, and the Pythagorean Theorem appears. Multiples of a triple are triples."
- Teach: "Read the three lines on screen."

**30 · `teaser`** · scene · TEASER
- Screen: a gray clay tablet outline with a square and its two diagonals scratched in, and wedge marks.
- Learn: "Next: a clay tablet about 3,700 years old shows a square and its diagonals. How long is a square's diagonal?"
- Teach: "Next: Isosceles and 30°-60° Right Triangles"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-question` (held) | options | `[data-opt="yes"]` | `[data-opt="no"]` |
| `idea-guess` | options | `[data-opt="leg"]` | `[data-opt="alt"]` |
| `drag-proof` | explore | `h.drag([1.368,2.259],[2.571,1.564])` (θ 50°), `h.drag([2.571,1.564],[-1.368,2.259])` (θ 110°), `h.drag([-1.368,2.259],[0,2.5])` (θ 90°) | none |
| `leg-b` | options | `[data-opt="cy"]` | `[data-opt="cx"]` |
| `pieces-guess` | options | `[data-opt="c"]` | `[data-opt="ab"]` |
| `your-turn` | options | `[data-opt="c10"]` | `[data-opt="c14"]` |

**Teacher's guide.**
- Big idea (about 14 minutes): the Pythagorean Theorem follows from similar triangles alone: each leg's square is the hypotenuse times its projection, and the projections fill the hypotenuse.
- Concepts and how they're covered:
  - The theorem and its old history: `oldest-book`, `measuring`, `squares-recall`, `area-proofs`.
  - Getting a square from a proportion (Leg Mean Corollary): `need`, `idea-guess`, `do-345-a`, `do-345-b`.
  - The proof with numbers: `do-345-sum`; checked live: `drag-proof`.
  - The general proof: `general`…`qed`.
  - Pythagorean triples and their multiples: `triple-def`, `scale-k`, `scale-k-2`.
  - Using the theorem: `your-turn`, `your-turn-why`.
- Examples: 3-4-5 with projections 1.8 and 3.2; legs 6 and 8 (hypotenuse 10); 6-8-10 as 3-4-5 doubled.
- Where students go wrong:
  - Adding the legs instead of their squares (14).
  - Stopping at c² (100).
  - Using the other leg's projection (b² = c x).
  - Thinking x + y is the altitude or the sum of the legs.
  - Believing a proof by area is the only kind.
- Background:
  - The full proof as the lesson writes it: c/a = a/x and c/b = b/y; a² = c x and b² = c y; a² + b² = c x + c y = c(x + y); x + y = c (B-D-A); so a² + b² = c · c = c².
  - The multiples proof is a statement-reason proof in the source's problems: a² + b² = c² (Pythagorean Theorem), k²a² + k²b² = k²c² (multiplication), (ka)² + (kb)² = (kc)² (substitution), so the triangle with sides ka, kb, kc is right (converse).
  - Problems to try: find the diagonal of a rectangle whose sides you choose from a triple (for example 3 by 4, or 6 by 8); describe how an isosceles right triangle's hypotenuse seems to compare with its legs (the next lesson answers it: √2 times).
  - The Chou Pei is often given the date 1100 B.C., but historians disagree; "may date from" is the honest wording.
  - Simple radical form (no square factor left under the root, no root in a denominator) is how the source asks for answers; the lessons write exact roots that way without naming the rule (D15).

### 3.3 `11-3-isosceles-and-30-60-right-triangles`: Isosceles and 30°-60° Right Triangles

**From the source.** The opening scene: in the late 1800s, archaeologists digging between the Tigris and Euphrates rivers found thousands of clay tablets, some from about 1700 B.C. One shows a square with its diagonals: wedge marks give the side as 30, the number along the diagonal as 1.41421, and the diagonal as 42.4263, so its makers knew the relation (and the Pythagorean Theorem) long before Pythagoras. The text finds the diagonal as the hypotenuse of an isosceles right triangle (30² + 30² = x², x = 30√2 ≈ 42.4263), proves the Isosceles Right Triangle Theorem (c² = a² + a² = 2a², c = a√2) with a corollary for a square's diagonal, then proves the 30°-60° Right Triangle Theorem: extend BC past C to D with CD = BC; △ADC ≅ △ABC by S.A.S., so △ABD is equiangular and therefore equilateral, c = 2a; then a² + b² = (2a)², b² = 3a², b = a√3. A corollary gives an equilateral triangle's altitude as √3/2 times its side. The chapter review asks for a perimeter: a 30°-60° right triangle with shorter leg 4 (D17). Left out: the find-x figures of the problems (lost).

**Arc.**
- Hook: the clay tablet: a square of side 30; how long is its diagonal? (beats 2–4; held). Resolved in `resolve` (31): 30√2 ≈ 30 × 1.41421 = 42.4263, the tablet's own numbers.
- Confession (`confess`, 10): the explore's readout showed c ÷ a = 1.414 for every size we tried, and the caption said the hypotenuse "looks like 1.414 times the leg". I have to confess: 1.414 is rounded, and a few sizes prove nothing about every size. The proof that follows gives the exact factor, √2 (D16).
- Your turn (`your-turn`, 29): a 30°-60° right triangle with shorter leg 4; find the longer leg (4√3, about 6.9). Tempting wrong answer: 8, which is the hypotenuse (twice the shorter leg). Explained in `your-turn-why` (30), which also finds the perimeter, 12 + 4√3, about 18.9.
- Takeaway (32); teaser (33): an 1895 patent for trains that ride over each other.

**Colors.**

| Quantity | Color |
| --- | --- |
| an isosceles right triangle's legs a (both); the tablet square's side 30; the 30°-60° triangle's shorter leg a = BC, its copy CD; the your turn's 4 | gold |
| the 30°-60° triangle's longer leg b = AC (and AC as the equilateral triangle's altitude) | lavender |
| the hypotenuse c = AB (the square's diagonal; AD in the flip, equal to AB) | violet |
| the 45° angles; the 30° angle at A and its flipped copy ∡CAD | teal |
| the 60° angle at B and its flipped copy at D; ∡BAD once it is shown to be 60° | pink |
| right-angle marks; vertex letters; the tablet's outline and wedges; tick marks | white; the tablet gray |

**World.**
- Tablet (`clay`…`diagonal-guess`, `two-triangles`, `resolve`): a gray rounded tablet (−5, −4)–(5, 4.4); on it the square (−2.6, −2.6)–(2.6, 2.6) with both diagonals; three wedge strokes at (−3.8, 3.2) (the side), a short row of wedges along the diagonal from (−2.6, 2.6) toward (2.6, −2.6), and a second row below it. Our labels: "30" gold under the bottom side, "?" violet on the diagonal from (−2.6, −2.6) to (2.6, 2.6). Box (−5.5, −4.5)–(5.5, 4.9).
- Isosceles right triangle (`angles-45`…`square-corollary`): C (0, 0), B (a, 0), A (0, a), the right angle at C; start a = 3 (box (−0.8, −0.8)–(3.8, 3.8)). `simplest` and `simplest-root` use a = 1 with the box (−0.4, −0.4)–(1.6, 1.4) (the camera zooms; labels keep their size).
- Drag (`drag-size`): the handle B rides `CH11.onSegment([1,0],[5,0], { snapT: 0.125 })` (a from 1 to 5 in steps of 0.5); A = (0, a) follows. Box (−0.8, −0.8)–(5.8, 5.8).
- 30°-60° triangle (`thirty-sixty`…`root`, `theorem-3060`, `equilateral-corollary`): C (0, 0), B (2, 0), A (0, 3.464); a = 2, b = 3.464, c = 4. Flip: D (−2, 0); △ABD has side 4. Box (−2.8, −0.8)–(2.8, 4.2).
- Drag (`morph-3060`): the handle B rides `CH11.onSegment([1,0],[3,0], { snapT: 0.125 })` (a from 1 to 3 in steps of 0.25); A = (0, a√3) follows. Box (−0.8, −0.8)–(3.8, 5.6).
- Your turn (`your-turn`, `your-turn-why`), 1 unit = 5/3 (scale 0.6): C (0, 0), B (2.4, 0), A (0, 4.157). Box (−0.8, −0.8)–(3.4, 4.8).

**Habits.**
- (a) Need → idea → do. The 30°-60° proof: `need-3060` (16: only one side is known, so we need a second link between c and a) → `idea-3060` (17: two copies make an equilateral triangle) → `flip` (18: extend BC to D with CD = BC). Then `sas`, `equiangular`, `equilateral` finish the construction, and `sub`…`root` the algebra.
- (b) Tint list (`'tex'`): `['a', gold, 'tex']`, `['b', lavender, 'tex']`, `['c', violet, 'tex']`, `['45^\\circ', teal, 'tex']`, `['30^\\circ', teal, 'tex']`, `['60^\\circ', pink, 'tex']`. Hook beats and `resolve` (`'text'`): `['30 units', gold, 'text']`, `['diagonal', violet, 'text']`. At most 3 per caption.
- (c) TMT steps (`CH11.eqs`):
  - `simplest-root`: `1^2 + 1^2 = c^2` → `2 = c^2` (the two 1² merge into 2); then `c = \sqrt{2} \approx 1.414` writes.
  - `proof-sum`: `c^2 = a^2 + a^2` → `c^2 = 2a^2` (the two a² merge, a 2 fades in).
  - `proof-root`: `c^2 = 2a^2` → `c = \sqrt{2a^2}` (the exponent 2 on c fades, a root sign grows over 2a²); then `= \sqrt{2}\cdot\sqrt{a^2} = a\sqrt{2}` writes with a gray note "√(xy) = √x · √y".
  - `sub`: `a^2 + b^2 = c^2` → `a^2 + b^2 = (2a)^2`; key `[['c', null]]`, and 2a flies from the gray note `c = 2a` (`extra`).
  - `expand`: `(2a)^2` → `4a^2`.
  - `subtract`: `a^2 + b^2 = 4a^2` → `b^2 = 3a^2` (a² leaves the left side, 4 turns into 3; a gray note "− a² on both sides").
  - `root`: `b^2 = 3a^2` → `b = a\sqrt{3}`.
  - `your-turn-why`: `b = a\sqrt{3}` → `b = 4\sqrt{3}`; 4 flies from the gold "4" label (`extra`); then `\approx 6.9` writes.
  - `resolve`: `c = a\sqrt{2}` → `c = 30\sqrt{2}`; 30 flies from the gold "30" label; then `\approx 30 \cdot 1.41421 = 42.4263` writes.
- (d) Live and morphing figures:
  - `two-triangles` (morph): one half of the tablet's square lifts out as an isosceles right triangle and turns so its right angle sits at the lower left.
  - `drag-size` (live, the claim "the hypotenuse is a fixed multiple of the leg"): the learner drags B; the readout shows a, c and c ÷ a.
  - `flip` (morph): a copy of △ABC folds across AC to become △ADC.
  - `morph-3060` (live, the claim "c = 2a and b = a√3 at every size"): the learner drags B; the readout shows c ÷ a and b ÷ a.

**Beats.**

**2 · `clay`** · scene · HOOK
- Screen: two gray river lines draw; a clay tablet rises between them.
- Learn: "In the late 1800s, diggers between the Tigris and Euphrates rivers found thousands of clay tablets. Some date from about 1700 B.C."
- Teach: "Watch the clay tablet rise."

**3 · `tablet`** · scene
- Screen: the square and its diagonals scratch onto the tablet; wedge marks appear; the label "30" (gold) under the side and "?" (violet) on a diagonal.
- Learn: "One tablet shows a square with its diagonals. Wedge-shaped marks say each side is 30 units long. Other marks give the diagonal."
- Teach: "Watch the square and its marks appear."

**4 · `diagonal-guess`** · guess (held)
- Learn: "How long is the square's diagonal? Guess now; we'll check at the end."
- Teach: "Tap 30, about 42.4 or 60 below."
- Do: `W.options` `d30` "30", `d42` "about 42.4", `d60` "60". Held (D27).
- Check: right `d42`; wrong `d60`.
- After (any): "Saved. Your guess waits in its box until the end."

**5 · `two-triangles`** · scene
- Screen: the diagonal splits the square into two triangles that flash in turn; one lifts out and turns (habit d); its legs turn gold, the diagonal violet.
- Learn: "The diagonal cuts the square into two right triangles. Each has two equal legs, the square's sides: an isosceles right triangle."
- Teach: "Watch one triangle lift out of the square."

**6 · `angles-45`** · reveal
- Screen: teal arcs at A and B with "45°".
- Learn: "Its legs are equal, so its acute angles are equal, and they add to 90°. Each one is 45°."
- Teach: "Watch the two 45° arcs draw."

**7 · `simplest`** · guess
- Screen: the triangle shrinks to legs 1 and 1 (labels "1" gold); the hypotenuse "?" violet.
- Learn: "Start with the simplest one: both legs 1. How long is the hypotenuse?"
- Teach: "Tap 2, √2 or 1.5 below."
- Do: `W.options` `two` "2", `r2` "√2", `onehalf` "1.5".
- Check: right `r2`; wrong `two`.
- After (right `r2`): "√2. The Pythagorean Theorem gives 1² + 1² = 2 = $c^2$, so $c$ = √2, about 1.414."
- After (`two`): "2 adds the legs, but the theorem adds their squares: 1 + 1 = 2 is $c^2$, so $c$ = √2."
- After (`onehalf`): "Close, but 1.5² = 2.25, a bit too big. $c^2$ = 2, so $c$ = √2, about 1.414."

**8 · `simplest-root`** · reveal
- Screen: the TMT `1^2 + 1^2 = c^2` → `2 = c^2` (habit c), then `c = \sqrt{2} \approx 1.414`.
- Learn: "So the hypotenuse is √2: the positive number whose square is 2. It's about 1.414."
- Teach: "Watch the two 1² become 2."

**9 · `drag-size`** · explore (live)
- Screen: the triangle grows back to a = 3; `CH11.readout` rows a, c and c ÷ a (3 decimals).
- Learn: "Now drag B to make the triangle bigger or smaller. Watch the hypotenuse divided by the leg."
- Teach: "Drag the white dot at B to three sizes."
- Do: `CH11.handle` id `B` on the segment in *World*.
- Done: three releases at three different sizes. Counter "sizes: n of 3". After: "Every size gives 1.414. It looks like the hypotenuse is always 1.414 times the leg."

**10 · `confess`** · reveal · CONFESSION
- Screen: the readout's "1.414" grows; gray digits "1.41421356…" run on past it and fade into dots.
- Learn: "I have to confess: 1.414 is rounded, and three sizes prove nothing about every size. We need the exact factor, and a reason."
- Teach: "Watch the digits run on past 1.414."

**11 · `proof-sum`** · reveal
- Screen: the legs labeled a (gold), the hypotenuse c (violet); `CH11.eqs` writes `c^2 = a^2 + a^2`, then the TMT to `c^2 = 2a^2` (habit c).
- Learn: "Call each leg $a$. By the Pythagorean Theorem, $c^2 = a^2 + a^2$, and two copies of $a^2$ make $2a^2$."
- Teach: "Watch the two a² merge."

**12 · `proof-root`** · reveal
- Screen: the TMT to `c = \sqrt{2a^2}` (habit c), then `= \sqrt{2}\cdot\sqrt{a^2} = a\sqrt{2}`.
- Learn: "Take the root that isn't negative, and split it: √(2$a^2$) = √2 · √($a^2$) = $a$√2. The factor is exactly √2."
- Teach: "Watch the square root split in two."

**13 · `theorem-iso`** · reveal
- Screen: `CH6.card` "The Isosceles Right Triangle Theorem".
- Learn: "This is the Isosceles Right Triangle Theorem: the hypotenuse is √2 times a leg, at every size."
- Teach: "Read the card."

**14 · `square-corollary`** · reveal
- Screen: the triangle slides back into its square; the diagonal pulses violet, a side gold; `CH6.card` "Square Diagonal Corollary".
- Learn: "A square's diagonal is the hypotenuse of this triangle, with the square's sides as legs. So the diagonal is √2 times the side."
- Teach: "Read the card."

**15 · `thirty-sixty`** · scene
- Screen: the square fades; the 30°-60° triangle draws: a teal 30° arc at A, a pink 60° arc at B, the right angle at C; BC gold "a", AC lavender "b", AB violet "c".
- Learn: "Another right triangle comes up often: its acute angles are 30° and 60°. Call it a 30°-60° right triangle."
- Teach: "Watch the 30°-60° right triangle draw."

**16 · `need-3060`** · scene · (a) need
- Screen: a, b, c pulse in turn; a gray "?" sits between c and a.
- Learn: "Its legs aren't equal, so the last trick won't work. The Pythagorean Theorem links all three sides; we need a second link."
- Teach: "Look at the three sides."

**17 · `idea-3060`** · guess · (a) idea
- Learn: "Flip a copy of this triangle across the leg AC. What shape do the two triangles make together?"
- Teach: "Tap one of the three shapes below."
- Do: `W.options` `eq` "An equilateral triangle", `sq` "A square", `iso` "An isosceles right triangle".
- Check: right `eq`; wrong `sq`.
- After (right `eq`): "Equilateral: two 60° angles at the ends, and 30° + 30° = 60° at the top. Let's build it."
- After (`sq`): "A square needs four right angles. Flipped across AC, the copies make a triangle with three 60° angles."
- After (`iso`): "The top angle becomes 30° + 30° = 60°, not 90°. All three angles are 60°: it's equilateral."

**18 · `flip`** · reveal · (a) do (morph)
- Screen: BC extends past C to D with CD = BC (gold, one tick each); a copy of △ABC folds across AC into △ADC (habit d); AD draws violet.
- Learn: "Extend BC past C to a point D with CD = BC, and draw AD. The new triangle, △ADC, is △ABC flipped across AC."
- Teach: "Watch the copy fold across AC."

**19 · `sas`** · reveal
- Screen: CD and CB tick, the right angles at C pulse, AC pulses; `CH11.eqs` writes `△ADC ≅ △ABC` with a gray "S.A.S.".
- Learn: "The two triangles are congruent by S.A.S.: CD = CB, the right angles at C are equal, and they share the side AC."
- Teach: "Watch the matching parts pulse."

**20 · `equiangular`** · reveal
- Screen: a pink 60° arc draws at D; the two teal 30° arcs at A join into one pink 60° arc for ∡BAD.
- Learn: "So ∡D = ∡B = $60^\circ$, and ∡BAD = $30^\circ$ + $30^\circ$ = $60^\circ$. All three angles of △ABD are $60^\circ$."
- Teach: "Watch the two 30° arcs join."

**21 · `equilateral`** · reveal
- Screen: △ABD's three sides tick alike; BD = BC + CD = a + a glows gold; `c = 2a` writes.
- Learn: "A triangle with equal angles has equal sides, so $c$ = AB = BD. And BD = $a$ + $a$, so $c$ = 2$a$."
- Teach: "Watch BD fill with two copies of a."

**22 · `sub`** · reveal
- Screen: `a^2 + b^2 = c^2` writes; the TMT to `a^2 + b^2 = (2a)^2` (habit c).
- Learn: "Now use the Pythagorean Theorem with $c$ = 2$a$ put in place of $c$."
- Teach: "Watch 2a fly in for c."

**23 · `expand`** · reveal
- Screen: the TMT `(2a)^2` → `4a^2` (habit c).
- Learn: "(2$a$)² = 2$a$ · 2$a$ = 4$a^2$."
- Teach: "Watch (2a)² become 4a²."

**24 · `subtract`** · reveal
- Screen: the TMT `a^2 + b^2 = 4a^2` → `b^2 = 3a^2` (habit c).
- Learn: "Subtract $a^2$ from both sides: $b^2$ = 3$a^2$."
- Teach: "Watch a² leave the left side."

**25 · `root`** · reveal
- Screen: the TMT `b^2 = 3a^2` → `b = a\sqrt{3}` (habit c).
- Learn: "Take the root that isn't negative: $b$ = √3 · $a$, so the longer leg is √3 times the shorter one, about 1.732 times."
- Teach: "Watch the square root come off b²."

**26 · `morph-3060`** · explore (live)
- Screen: the 30°-60° triangle with its arcs; `CH11.readout` rows c ÷ a and b ÷ a (3 decimals).
- Learn: "Drag B to change the size; the angles stay 30° and 60°. Watch the two ratios."
- Teach: "Drag the white dot at B to two sizes."
- Do: `CH11.handle` id `B` on the segment in *World*.
- Done: two releases at two sizes other than a = 2. Counter "sizes: n of 2". After: "At every size, $c$ ÷ $a$ = 2 and $b$ ÷ $a$ is about 1.732, which is √3, just as the proof says."

**27 · `theorem-3060`** · reveal
- Screen: `CH6.card` "The 30°-60° Right Triangle Theorem".
- Learn: "This is the 30°-60° Right Triangle Theorem: the hypotenuse is double the short leg, and the long leg is √3 times the short one."
- Teach: "Read the card."

**28 · `equilateral-corollary`** · reveal
- Screen: △ABD returns; AC pulses lavender as its altitude; `\frac{a\sqrt{3}}{2a} = \frac{\sqrt{3}}{2}` writes; `CH6.card` "Equilateral Altitude Corollary".
- Learn: "AC is an altitude of the equilateral △ABD, whose side is 2$a$. Its length, $a$√3, is √3/2 times that side, in every equilateral triangle."
- Teach: "Read the card."

**29 · `your-turn`** · guess · YOUR TURN
- Screen: the your-turn triangle with 30° and 60° arcs; BC "4" gold, AC "?" lavender.
- Learn: "Your turn. A 30°-60° right triangle's shorter leg is 4. How long is its longer leg?"
- Teach: "Tap 4√3, 8 or 4√2 below."
- Do: `W.options` `r3` "4√3 (about 6.9)", `eight` "8", `r2` "4√2 (about 5.7)"; `markWrong: true`.
- Check: right `r3`; wrong `eight`.
- After (right `r3`): "4√3, about 6.9. The longer leg is √3 times the shorter one."
- After (`eight`): "8 is twice the shorter leg: that's the hypotenuse. The longer leg is √3 times the shorter one: 4√3."
- After (`r2`): "√2 is the factor for the isosceles right triangle. With 30° and 60° the factor is √3: 4√3."

**30 · `your-turn-why`** · reveal
- Screen: AB "8" violet appears beside AC; the TMT `b = a\sqrt{3}` → `b = 4\sqrt{3}` (habit c), then `\approx 6.9`; the perimeter line `4 + 8 + 4\sqrt{3} = 12 + 4\sqrt{3} \approx 18.9` writes.
- Learn: "Why not 8? 8 is the hypotenuse, and a leg is always shorter than the hypotenuse. With 4√3, the perimeter is 12 + 4√3, about 18.9."
- Teach: "Watch 4 fly into b = a√3."

**31 · `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the tablet; the diagonal's triangle outlines; the TMT `c = a\sqrt{2}` → `c = 30\sqrt{2}` (habit c), then `\approx 30 \cdot 1.41421 = 42.4263`; the wedge rows along and under the diagonal glow; the held options return with `d42` framed blue.
- Learn: "The diagonal is 30√2, about 30 · 1.41421 = 42.4263, the very numbers on the tablet, written more than 1,000 years before Pythagoras."
- Teach: "Watch 30 fly into c = a√2."
- After (right `d42`): "About 42.4: the diagonal is the hypotenuse of an isosceles right triangle with legs 30, so it's 30√2."
- After (`d30`): "The diagonal is a hypotenuse, so it's longer than a side: 30√2, about 42.4."
- After (`d60`): "60 adds two sides; a straight cut is shorter. The diagonal is 30√2, about 42.4."

**32 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: the 45°-45°-90° triangle with sides a, a, a√2; the 30°-60°-90° triangle with sides a, a√3, 2a; "A square's diagonal is √2 times its side; an equilateral triangle's altitude is √3/2 times its side."
- Learn: "Keep this: legs $a$ and $a$ give a hypotenuse $a$√2; with 30° and 60°, the sides are $a$, $a$√3 and 2$a$."
- Teach: "Read the three lines on screen."

**33 · `teaser`** · scene · TEASER
- Screen: two gray trains head toward each other on one track; the front car of one has a slanted top.
- Learn: "Next: in 1895 someone patented a train that could ride right over another one on the same track. How long must its ramp car be?"
- Teach: "Next: The Tangent Ratio"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `diagonal-guess` (held) | options | `[data-opt="d42"]` | `[data-opt="d60"]` |
| `simplest` | options | `[data-opt="r2"]` | `[data-opt="two"]` |
| `drag-size` | explore | `h.drag([3,0],[1.5,0])`, `h.drag([1.5,0],[4.5,0])`, `h.drag([4.5,0],[2,0])` | none |
| `idea-3060` | options | `[data-opt="eq"]` | `[data-opt="sq"]` |
| `morph-3060` | explore | `h.drag([2,0],[1.25,0])`, `h.drag([1.25,0],[2.75,0])` | none |
| `your-turn` | options | `[data-opt="r3"]` | `[data-opt="eight"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): two right triangles have fixed side ratios: legs a and a give hypotenuse a√2; angles 30° and 60° give sides a, a√3 and 2a.
- Concepts and how they're covered:
  - A square's diagonal makes isosceles right triangles with 45° angles: `two-triangles`, `angles-45`.
  - The hypotenuse is √2 times a leg (simplest case, measuring, then proof): `simplest`, `simplest-root`, `drag-size`, `confess`, `proof-sum`, `proof-root`, `theorem-iso`, `square-corollary`.
  - The 30°-60° triangle doubled into an equilateral triangle: `thirty-sixty`…`equilateral`.
  - The longer leg is √3 times the shorter: `sub`…`root`, `morph-3060`, `theorem-3060`.
  - An equilateral triangle's altitude: `equilateral-corollary`.
  - Using the theorems: `your-turn`, `your-turn-why`, `resolve`.
- Examples: the tablet's square (side 30, diagonal 30√2 ≈ 42.4263); legs 1 (hypotenuse √2); the 30°-60° triangle with a = 2 (b = 2√3, c = 4); shorter leg 4 (longer leg 4√3, hypotenuse 8, perimeter 12 + 4√3 ≈ 18.9).
- Where students go wrong:
  - Mixing up the two factors (√2 for 45°-45°, √3 for 30°-60°).
  - Giving the hypotenuse (2a) when asked for the longer leg.
  - Treating 1.414 as exact, or thinking a few measurements prove a rule.
  - Putting √3 on the wrong leg: the longer leg is across from the 60° angle.
  - Adding legs to get a diagonal (60).
- Background:
  - Why the decimals never end: if √2 were a fraction p/q in lowest terms, p² = 2q² would make p even, then q even, which is impossible. This is the fact the lesson's opening quote alludes to; the lesson itself only says the digits run on.
  - The tablet writes numbers in base 60; its value for √2, 1;24,51,10 in that base, is about 1.41421296, correct to about one part in a million.
  - Problems to try: a 30°-60° right triangle's perimeter when its shorter leg is 4 (12 + 4√3); the area of an isosceles right triangle with hypotenuse 20 (each leg is 20/√2 = 10√2, so the area is 100); the altitude of an equilateral triangle with side 10 (5√3).
  - The source asks for answers in simple radical form (4√3 rather than √48); the lesson writes exact answers that way without naming the rule (D15).

### 3.4 `11-4-the-tangent-ratio`: The Tangent Ratio

**From the source.** The opening scene: in 1895 an invention for preventing train collisions was registered with the U.S. Patent Office. When two trains meet on one track, one climbs the sloping track of the other's end car, rolls along tracks laid over the roofs, and comes down at the far end; one train can also overtake another this way. The end cars are roughly right triangles: if the boxcars are 14 ft high and the end car's track rises at 15°, how long must the end car be? At 30° or 45° the last lesson's theorems would answer it; at 15° they can't. The text shows that two right triangles with an equal acute angle are similar, so the ratio of the leg opposite that angle to the leg next to it is the same for both; it depends only on the angle. That ratio is the tangent; the word trigonometry comes from Greek words for "triangle" and "measurement"; a table lists rounded tangents. Then x tan 15° = 14, x = 14 ÷ 0.268, about 52 ft. Problems: the exact values of tan 45°, tan 30° and tan 60°; a person 70 in tall with the sun at 40° (shadow about 83 in); a street rising at 15° over 120 m; a palm tree 21 ft tall with a 30-ft shadow (what time is it?). From the chapter review: a 7-foot creature casts a 45-ft shadow by moonlight; how high is the moon, as an angle above the ground? Left out: the problem figures that are lost (the ladder, the river, the movie screen; D22); the palm tree goes to the guide.

**Arc.**
- Hook: the 1895 train ramp car, 14 ft high at 15°; how long must it be? (beats 2–5; held). Resolved in `resolve` (28): tan 15° = 14/x, x = 14 ÷ 0.268, about 52 ft.
- Confession: none (D7).
- Your turn (`your-turn`, 26): a street rises at 15° over a horizontal 120 m; how high does it rise? (about 32 m). Tempting wrong answer: 40 m, from thinking 15° is a third of 45° so the rise is a third of 120. Explained in `your-turn-why` (27): the tangent doesn't grow in step with the angle (tan 15° is 0.268, not a third of tan 45° = 1).
- Takeaway (29); teaser (30): a kite on 500 ft of string.

**Colors.**

| Quantity | Color |
| --- | --- |
| the leg opposite ∡A, BC (the car's height 14 ft; EF; the person's 70 in; the creature's 7 ft; the street's rise) | gold |
| the leg adjacent to ∡A, AC (the car's length; DF; the shadow; the street's 120 m) | lavender |
| the hypotenuse AB (the ramp; DE; the sun's ray to the head) | violet |
| ∡A and its equal ∡D (15° at the ramp, 35° in the theorem figures, 40° for the sun, the moon's angle, 15° for the street) | teal |
| ∡B when it is the angle in focus (`roles-guess`, `tan-b`, the 60° of `tan30-60`) | pink |
| the words "opposite", "adjacent", "hypotenuse" beside the sides; right-angle marks; vertex letters | white |
| trains, wheels, the sun's rays, the moon, "not to scale" | gray |

**World.**
- Trains (`train-collision`, `ramp-car`), not to scale: a gray track along y = −2 from x = −9 to 9; the left train (engine and three boxcars, each 2.4 × 1.2) faces right from x = −8; the right train faces left from x = 8, its left end car a right triangle with its slope rising to the right. In `ramp-car` the left train's engine climbs the slope, rolls along the roofs and down the far end. Box (−9.5, −3)–(9.5, 2.5).
- End car (`end-car-triangle`…`need`, `resolve`), 1 unit = 4 ft, to scale: A (0, 0) the low end, C (13.06, 0), B (13.06, 3.5); ∡A = 15°, BC = 3.5 (14 ft), AC = 13.06 (52.2 ft); two gray wheels under AC. Ghost ramps (`need`): 45° from (9.56, 0) to B (car 14 ft long); 30° from (7.0, 0) to B (car 14√3, about 24 ft). Box (−1, −1.2)–(14.2, 4.8).
- Two triangles (`two-triangles`…`same-ratio`), ∡A = ∡D = 35°: A (−6, −1.5), C (−2, −1.5), B (−2, 1.301); D (0, −1.5), F (6, −1.5), E (6, 2.701) (scale 1.5). Box (−6.6, −2.2)–(6.8, 3.4). Narrow: △ABC moves above: A (−3, 3), C (1, 3), B (1, 5.801); △DEF: D (−3, −2.5), F (3, −2.5), E (3, 1.701); box (−3.6, −3.2)–(3.8, 6.4).
- Drag size (`drag-size`), the 15° ramp at 1 unit = 4 ft: A (0, 0) fixed; the handle C rides `CH11.onSegment([4,0],[14,0], { snapT: 0.1 })` (AC from 16 ft to 56 ft in steps of 4 ft); B = (C.x, C.x · tan 15°). Start C (13.06, 0) is snapped to (13, 0). Box (−1, −1)–(15, 4.8).
- Roles (`opposite-adjacent`…`trig-word`): A (−4, −1.5), C (2, −1.5), B (2, 2.701) (∡A = 35°). Box (−4.8, −2.4)–(3.6, 3.4).
- Drag angle (`drag-angle`): A (−3, −2); the handle B rides `CH11.onCircle([-3,-2], 5, { from: 5, to: 75, snapDeg: 1 })`; C = (B.x, −2). Start θ = 35°: B (1.096, 0.868). Box (−3.6, −2.8)–(3.2, 3.4).
- Special triangles (`tan45`, `tan30-60`): the 45° triangle A (−4.5, −1), C (−2.5, −1), B (−2.5, 1); the 30° triangle A (0, −1), C (3.464, −1), B (3.464, 1). Box (−5, −1.6)–(4.2, 1.8). Narrow: stacked, the 45° triangle shifted by (2.5, 3.2).
- Shadow (`elevation`…`shadow-solve`), 1 unit = 20 in: the person's feet C (0, 0), head B (0, 3.5) (70 in); the shadow's tip A (−4.17, 0) (about 83 in); a gray sun at (2.6, 5.2) with its ray through B to A. Box (−5, −0.8)–(3.4, 5.8).
- Moon (`moon-guess`, `backward`), 1 unit = 5 ft, not to scale vertically ×2 (gray note): the creature at C (0, 0)–B (0, 2.8); the shadow's tip A (−9, 0); a gray moon at (2, 4.2). Box (−9.6, −0.6)–(2.8, 4.8).
- Street (`your-turn`, `your-turn-why`), 1 unit = 10 m: A (0, 0), C (12, 0), B (12, 3.215). Box (−0.8, −0.8)–(13, 4).

**Habits.**
- (a) Need → idea → do. Measuring at 15°: `need` (6: the special triangles cover only 30°, 45° and 60°) → `idea-guess` (7: right triangles with an equal acute angle are similar) → `two-triangles` and `swap` (8, 9: write the proportion and regroup it).
- (b) Tint list: `['15^\\circ', teal, 'tex']`, `['35^\\circ', teal, 'tex']`, `['40^\\circ', teal, 'tex']`, `['\\angle A', teal, 'tex']`, `['\\angle D', teal, 'tex']`, `['\\angle B', pink, 'tex']`, `['BC', gold, 'tex']`, `['EF', gold, 'tex']`, `['AC', lavender, 'tex']`, `['DF', lavender, 'tex']`; scene words (`'text'`): `['14 feet', gold, 'text']`, `['70 inches', gold, 'text']`, `['120 meters', lavender, 'text']`. At most 3 per caption.
- (c) TMT steps (`CH11.eqs`):
  - `swap`: `\frac{BC}{EF} = \frac{AC}{DF}` → `\frac{BC}{AC} = \frac{EF}{DF}`; EF and AC trade places (a gray note "× EF, ÷ AC").
  - `shadow-solve`: `\tan 40^\circ = \frac{70}{x}` → `x = \frac{70}{\tan 40^\circ}`; then `\approx \frac{70}{0.839} \approx 83` writes, with 0.839 flying from the table's highlighted row (`extra`).
  - `backward`: `\tan x = \frac{7}{45}` → `\tan x \approx 0.156`; then `x \approx 9^\circ` writes as the table scrolls.
  - `your-turn-why`: `\tan 15^\circ = \frac{h}{120}` → `h = 120 \tan 15^\circ`; then `\approx 120 \cdot 0.268 \approx 32` writes.
  - `resolve`: `\tan 15^\circ = \frac{14}{x}` → `x = \frac{14}{\tan 15^\circ}`; then `\approx \frac{14}{0.268} \approx 52` writes.
- (d) Live and morphing figures:
  - `ramp-car` (morph): the train climbs over the other.
  - `drag-size` (live, the claim "the ratio depends only on the angle"): the learner stretches the 15° ramp; the readout shows the opposite leg, the adjacent leg and their ratio (about 0.268 at every size).
  - `tan-b` (morph): the white role labels slide to their new sides when the focus moves from ∡A to ∡B.
  - `drag-angle` (live, the claim "a different angle gives a different tangent"): the learner turns the hypotenuse; the readout shows ∡A and tan A.

**Beats.**

**2 · `train-collision`** · scene · HOOK
- Screen: two gray trains roll toward each other on one track and stop short.
- Learn: "Two trains are heading toward each other on the same track. In 1895, someone registered a patent for a strange way out."
- Teach: "Watch the two trains approach."

**3 · `ramp-car`** · scene
- Screen: one train's end car has a slanted top; the other train runs up it, along rails on the roofs, and down the far end (habit d).
- Learn: "Each train has a special end car with slanted rails. One train climbs up, rolls along the roofs, and comes down the other end."
- Teach: "Watch one train ride over the other."

**4 · `end-car-triangle`** · scene
- Screen: the end car grows into the to-scale triangle: BC gold "14 ft", ∡A teal "15°", AC lavender "?".
- Learn: "The end car is nearly a right triangle. The boxcars are 14 feet high, and the ramp rises at $15^\circ$. How long must the end car be?"
- Teach: "Read the height and the angle."

**5 · `length-guess`** · guess (held)
- Learn: "Guess the end car's length now. We'll check at the end."
- Teach: "Tap 14 ft, 24 ft or 52 ft below."
- Do: `W.options` `l14` "14 ft", `l24` "24 ft", `l52` "52 ft". Held (D27).
- Check: right `l52`; wrong `l14`.
- After (any): "Saved. Your guess waits in its box until the end."

**6 · `need`** · scene · (a) need
- Screen: gray ghost ramps at 45° (car 14 ft) and 30° (car about 24 ft) draw over the real one, then fade.
- Learn: "At 45° or 30°, the special right triangles would give the length. At $15^\circ$ they can't. We need a tool for any angle."
- Teach: "Watch the 45° and 30° ramps fade."

**7 · `idea-guess`** · guess · (a) idea
- Screen: two right triangles of different sizes, each with a teal arc of the same size at A and D.
- Learn: "Two right triangles have equal acute angles, ∠A and ∠D. Are the triangles similar?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yes` "Yes, always", `same` "Only if the same size", `no` "Not always".
- Check: right `yes`; wrong `no`.
- After (right `yes`): "Always: the right angles match and $\angle A$ = $\angle D$, so the A.A. Similarity Theorem applies."
- After (`same`): "Size doesn't matter. Two pairs of equal angles, the right angles and $\angle A$ = $\angle D$, make them similar by A.A."
- After (`no`): "They always are: a right angle and one acute angle are two equal pairs, so A.A. makes them similar."

**8 · `two-triangles`** · reveal · (a) do
- Screen: the two triangles (*World*), BC and EF gold, AC and DF lavender; `CH11.eqs` writes `\frac{BC}{EF} = \frac{AC}{DF}`.
- Learn: "Similar triangles have proportional sides. The legs across from the equal angles match, and so do the legs beside them."
- Teach: "Read the proportion."

**9 · `swap`** · reveal
- Screen: the TMT `\frac{BC}{EF} = \frac{AC}{DF}` → `\frac{BC}{AC} = \frac{EF}{DF}` (habit c); each new ratio's two sides pulse in its own triangle.
- Learn: "Multiply by $EF$ and divide by $AC$: now each side compares two legs of one triangle, the leg across from the angle over the leg beside it."
- Teach: "Watch EF and AC trade places."

**10 · `same-ratio`** · reveal
- Screen: the two ratios get readouts: 2.801/4 = 0.700 and 4.201/6 = 0.700.
- Learn: "So that ratio is the same in both triangles. It depends only on the angle, not on the triangle's size."
- Teach: "Compare the two ratios."

**11 · `drag-size`** · explore (live)
- Screen: the 15° ramp; `CH11.readout` rows opposite (ft), adjacent (ft) and opposite ÷ adjacent (3 decimals).
- Learn: "Test it on the ramp: drag C to make the 15° ramp longer or shorter. Watch the legs and their ratio."
- Teach: "Drag the white dot at C to three lengths."
- Do: `CH11.handle` id `C` on the segment in *World*.
- Done: three releases at three different lengths. Counter "lengths: n of 3". After: "The legs change, but their ratio stays about 0.268. Every 15° ramp has it."

**12 · `opposite-adjacent`** · reveal
- Screen: the 35° triangle; white labels "opposite" beside BC and "adjacent" beside AC, "hypotenuse" beside AB (`CH11.right` roles for A).
- Learn: "Name the legs by where they sit. For ∠A, $BC$ is the opposite leg, across from it; $AC$ is the adjacent leg, the leg next to it."
- Teach: "Read the three labels."

**13 · `roles-guess`** · guess
- Screen: the labels fade; a pink arc marks ∠B.
- Learn: "Now look from ∠B instead. Which leg is opposite ∠B?"
- Teach: "Tap the leg across from the pink angle."
- Do: `W.choice` with two targets, the legs BC and AC (tap areas along each side).
- Check: right tap AC; wrong tap BC.
- After (right AC): "$AC$: it's across the triangle from ∠B. The leg $BC$ touches ∠B, so it's the adjacent one."
- After (BC): "$BC$ touches ∠B, so it's adjacent to it. The leg across from ∠B is $AC$."

**14 · `tangent-def`** · reveal
- Screen: the labels return for ∠A; `CH11.eqs` writes `\tan A = \frac{BC}{AC}`; `CH6.card` "Tangent".
- Learn: "Opposite leg over adjacent leg gets a name: it's the tangent of the angle, written tan A."
- Teach: "Read the card."

**15 · `tan-b`** · reveal
- Screen: the focus moves to ∠B; the white labels slide to their new sides (habit d); `\tan B = \frac{AC}{BC}` writes.
- Learn: "From ∠B the legs trade roles, so tan B = $AC$ ÷ $BC$, the tangent of ∠A turned upside down."
- Teach: "Watch the labels trade places."

**16 · `trig-word`** · scene
- Screen: the word "trigonometry" writes, split into two gray parts with "triangle" and "measurement" under them.
- Learn: "The tangent is one of the ratios of trigonometry, a word made from Greek words for triangle and measurement."
- Teach: "Read the word and its two parts."

**17 · `drag-angle`** · explore (live)
- Screen: the triangle with A fixed and AB 5 long; `CH11.readout` rows ∡A (whole degrees) and tan A (3 decimals).
- Learn: "Now change the angle itself. Drag B around and watch the tangent. What happens as ∡A grows?"
- Teach: "Drag the white dot at B to three angles."
- Do: `CH11.handle` id `B` on the circle in *World*.
- Done: three releases at three different angles, at least one above 45°. Counter "angles: n of 3". After: "A bigger angle has a bigger tangent. Below 45° it's less than 1; above 45° it's more than 1."

**18 · `tan45`** · guess
- Screen: the 45° triangle with legs 2 and 2.
- Learn: "What is tan 45°? Use the isosceles right triangle."
- Teach: "Tap 1, 0.5 or √2 below."
- Do: `W.options` `one` "1", `half` "0.5", `root2` "√2".
- Check: right `one`; wrong `root2`.
- After (right `one`): "1. The two legs are equal, so opposite ÷ adjacent = 1. That's when your shadow is as long as you are tall."
- After (`half`): "The legs are equal, so their ratio is 1, not 0.5: tan 45° = 1."
- After (`root2`): "√2 compares the hypotenuse with a leg. The tangent compares the two legs, which are equal: tan 45° = 1."

**19 · `tan30-60`** · reveal
- Screen: the 30° triangle with legs 2 (gold) and 2√3 (lavender); `\tan 30^\circ = \frac{1}{\sqrt{3}} \approx 0.577` and `\tan 60^\circ = \sqrt{3} \approx 1.732` write.
- Learn: "In the 30°-60° triangle, the legs are $a$ and $a$√3. So tan 30° = 1/√3, about 0.577, and tan 60° = √3, about 1.732."
- Teach: "Read the two tangents."

**20 · `table`** · reveal
- Screen: `CH11.table` of tangents from 1° to 89° (3 decimals) slides in, scrolls to 15° and frames its row blue: 0.268; then scrolls to 89°: 57.290.
- Learn: "For other angles we use a table or a calculator. Most values are rounded. tan 15° is about 0.268; near 90°, the tangent gets huge."
- Teach: "Watch the table scroll to 15°."

**21 · `elevation`** · scene
- Screen: the person (70 in, gold), the shadow (lavender), the sun's gray ray through the head to the shadow's tip; a teal 40° arc at A; `CH6.card` "Angle of elevation".
- Learn: "Look up from the ground at the sun: the angle above the horizontal is the sun's angle of elevation. Here it's $40^\circ$."
- Teach: "Read the card."

**22 · `shadow-guess`** · guess
- Screen: the shadow is labeled "x" (lavender), the person "70 in".
- Learn: "A person 70 inches tall stands in the sun at an elevation of $40^\circ$. Which equation finds the shadow x?"
- Teach: "Tap one of the three equations below."
- Do: `W.options` `ox` "tan 40° = 70/x", `xo` "tan 40° = x/70", `mul` "x = 70 · tan 40°" (KaTeX).
- Check: right `ox`; wrong `xo`.
- After (right `ox`): "tan 40° = 70/x: the 70 inches is opposite the 40° angle, and the shadow is next to it."
- After (`xo`): "That puts the adjacent leg on top. The tangent is opposite over adjacent: tan 40° = 70/x."
- After (`mul`): "That would be right if the shadow were opposite the angle. It's adjacent, so tan 40° = 70/x."

**23 · `shadow-solve`** · reveal
- Screen: the TMT `\tan 40^\circ = \frac{70}{x}` → `x = \frac{70}{\tan 40^\circ}` (habit c); the table frames 40°: 0.839; `\approx \frac{70}{0.839} \approx 83` writes; the shadow gets "about 83 in".
- Learn: "Multiply by x and divide by tan 40°: x = 70 ÷ 0.839, about 83. The shadow is about 83 inches long."
- Teach: "Watch x move out from under the fraction bar."

**24 · `moon-guess`** · guess
- Screen: the moon scene: the creature "7 ft" (gold), its shadow "45 ft" (lavender), a teal "?" at A.
- Learn: "A creature 7 feet tall casts a moonlight shadow 45 feet long. What is the moon's angle of elevation?"
- Teach: "Tap 9°, 16° or 81° below."
- Do: `W.options` `a9` "9°", `a16` "16°", `a81` "81°".
- Check: right `a9`; wrong `a16`.
- After (right `a9`): "About 9°: tan x = 7 ÷ 45, about 0.156, and the table's closest tangent, 0.158, is at 9°."
- After (`a16`): "0.156 is the tangent, not the angle. Look 0.156 up in the table: the closest is 0.158, at 9°."
- After (`a81`): "81° is the angle at the creature's head. At the shadow's tip, tan x = 7 ÷ 45, so x is about 9°."

**25 · `backward`** · reveal
- Screen: the TMT `\tan x = \frac{7}{45}` → `\tan x \approx 0.156` (habit c); the table scrolls and frames 9°: 0.158, with 8°: 0.141 in gray above it; `x \approx 9^\circ` writes.
- Learn: "The table works backward too: find the tangent in its column, then read the angle beside it. 0.156 is closest to 0.158, at 9°."
- Teach: "Watch the table find 0.156."

**26 · `your-turn`** · guess · YOUR TURN
- Screen: the street: AC "120 m" lavender, ∡A teal "15°", BC gold "?".
- Learn: "Your turn. A street climbs at $15^\circ$. Measured level, it runs 120 meters. How much higher is its top end?"
- Teach: "Tap 32 m, 40 m or 448 m below."
- Do: `W.options` `h32` "about 32 m", `h40` "40 m", `h448` "about 448 m"; `markWrong: true`.
- Check: right `h32`; wrong `h40`.
- After (right `h32`): "About 32 m. The rise is opposite the angle and 120 m is adjacent: rise = 120 · tan 15° = 120 · 0.268."
- After (`h40`): "40 m treats 15° as a third of 45°, but tangents don't grow in step with angles: rise = 120 · 0.268, about 32 m."
- After (`h448`): "448 m divides by tan 15°. The unknown is on top this time: tan 15° = rise ÷ 120, so rise = 120 · 0.268, about 32 m."

**27 · `your-turn-why`** · reveal
- Screen: the TMT `\tan 15^\circ = \frac{h}{120}` → `h = 120 \tan 15^\circ` (habit c), then `\approx 120 \cdot 0.268 \approx 32`; beside it, the table frames 15°: 0.268 and 45°: 1.000, with a gray "1 ÷ 3 = 0.333" crossed out.
- Learn: "Why not 40? At 45° the rise would be 120, but a third of the angle isn't a third of the tangent: tan 15° is 0.268, not 0.333."
- Teach: "Watch 120 move out from under the fraction bar."

**28 · `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the end car; the TMT `\tan 15^\circ = \frac{14}{x}` → `x = \frac{14}{\tan 15^\circ}` (habit c), then `\approx \frac{14}{0.268} \approx 52`; AC gets "about 52 ft"; the held options return with `l52` framed blue.
- Learn: "The height is opposite the $15^\circ$ angle and the length is next to it: tan 15° = 14/x, so x = 14 ÷ 0.268, about 52 feet."
- Teach: "Watch x move out from under the fraction bar."
- After (right `l52`): "About 52 feet. A gentle 15° ramp needs a car almost four times as long as it is high."
- After (`l14`): "14 feet would be a 45° ramp, where the legs are equal. At 15° the car must be about 52 feet long."
- After (`l24`): "24 feet would be a 30° ramp. At 15°, gentler still, the car must be about 52 feet long."

**29 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "tan A = opposite leg ÷ adjacent leg."; "It depends only on the angle, not on the triangle's size."; "Know one leg and an angle? The tangent finds the other leg (and a table finds an angle from a tangent)."
- Learn: "Keep this: for an acute angle in a right triangle, opposite ÷ adjacent depends only on the angle. That's its tangent, and it measures legs."
- Teach: "Read the three lines on screen."

**30 · `teaser`** · scene · TEASER
- Screen: a kite on a long gray string rises over a field; the string is labeled "500 ft".
- Learn: "Next: a kite flies on 500 feet of string. We know the string, not a leg. Which ratio finds the kite's height?"
- Teach: "Next: The Sine and Cosine Ratios"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `length-guess` (held) | options | `[data-opt="l52"]` | `[data-opt="l14"]` |
| `idea-guess` | options | `[data-opt="yes"]` | `[data-opt="no"]` |
| `drag-size` | explore | `h.drag([13,0],[6,0])`, `h.drag([6,0],[10,0])`, `h.drag([10,0],[14,0])` | none |
| `roles-guess` | choice | `h.tapWorld([-1,-1.5])` (the midpoint of AC) | `h.tapWorld([2,0.6])` (the midpoint of BC) |
| `drag-angle` | explore | `h.drag([1.096,0.868],[1.33,0.5])` (θ 30°), `h.drag([1.33,0.5],[-0.5,2.33])` (θ 60°), `h.drag([-0.5,2.33],[1.83,-0.71])` (θ 15°) | none |
| `tan45` | options | `[data-opt="one"]` | `[data-opt="root2"]` |
| `shadow-guess` | options | `[data-opt="ox"]` | `[data-opt="xo"]` |
| `moon-guess` | options | `[data-opt="a9"]` | `[data-opt="a16"]` |
| `your-turn` | options | `[data-opt="h32"]` | `[data-opt="h40"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): in a right triangle, the ratio of the leg opposite an acute angle to the leg next to it depends only on the angle; it's the tangent, and with a table it turns one leg and an angle into the other leg.
- Concepts and how they're covered:
  - Why special triangles aren't enough: `end-car-triangle`, `need`.
  - Equal acute angle → similar → same leg ratio: `idea-guess`, `two-triangles`, `swap`, `same-ratio`, `drag-size`.
  - Opposite and adjacent legs: `opposite-adjacent`, `roles-guess`, `tan-b`.
  - The tangent and trigonometry: `tangent-def`, `trig-word`, `drag-angle`.
  - Exact and table values: `tan45`, `tan30-60`, `table`.
  - Angle of elevation and solving for a leg: `elevation`, `shadow-guess`, `shadow-solve`, `your-turn`, `your-turn-why`, `resolve`.
  - Finding an angle from a tangent: `moon-guess`, `backward`.
- Examples: the end car (14 ft, 15°: about 52 ft); two 35° triangles (ratio 0.700); tan 45° = 1, tan 30° ≈ 0.577, tan 60° ≈ 1.732; the person (70 in, 40°: about 83 in); the moon (7 ft, 45 ft: about 9°); the street (15°, 120 m: about 32 m).
- Where students go wrong:
  - Putting the adjacent leg on top.
  - Calling the hypotenuse "adjacent" (it touches the angle too, but it isn't a leg).
  - Thinking tangents grow in step with angles (40 m).
  - Dividing when the unknown is on top, or multiplying when it's underneath (448 m).
  - Reading a tangent as an angle (16°).
  - Forgetting that the roles of the legs swap for the other acute angle.
- Background:
  - tan A · tan B = 1 for the two acute angles of one right triangle, since each tangent is the other turned upside down.
  - The tangent table's values are rounded to three places; a calculator gives more. A calculator must be in degree mode.
  - Problem to try (the palm tree): a palm tree 21 ft tall casts a shadow 30 ft long. Sunrise was at 6:00 a.m., and the sun will stand straight above at 12:00. What's the time? tan x = 21 ÷ 30 = 0.700, so the sun is about 35° up; at 15° per hour that's about 2 h 20 min after sunrise, about 8:20 a.m.

### 3.5 `11-5-the-sine-and-cosine-ratios`: The Sine and Cosine Ratios

**From the source.** The opening page is lost (D24); the surviving text begins with the sines written as sin A = BC/AB and sin B = AC/AB, says that sines, like tangents, come from a table or a calculator, and works the kite: a kite on 500 ft of string at 35°, so sin 35° = h/500, h = 500 sin 35° = 500(0.574) = 287 ft. Then it defines the cosine (the adjacent leg over the hypotenuse: cos A = AC/AB, cos B = BC/AB) and prints a table of all three ratios. Problems: the exact values of sin 45°, cos 45°, and the 30°-60° triangle's ratios; finding angles to the nearest degree from sin C = 0.755, cos H = 0.927, tan A = 0.810, sin N = 0.340, tan C = 1.615, cos E = 0.093; a totem pole seen at 39° from 100 ft away; a crow on a branch 25 ft up swooping at 20°; a golfer's hooked drive (150 yd, 14°); proofs that sin B = cos E in a right triangle and that a triangle's area is ½ · RI · RS · sin R; and a passage from a Russian trigonometry book deriving sin² a + cos² a = 1. Left out: the area formula and the Russian passage go to the guide; the golfer goes to the guide.

**Arc.**
- Hook: a kite flies on 500 ft of string at 35° to the ground; how high is it? (beats 2–4; held). Resolved in `resolve` (25): sin 35° = h/500, h = 500 · 0.574, about 287 ft; `resolve-cos` (26) finds the ground distance, about 410 ft.
- Confession: none (D7).
- Your turn (`your-turn`, 23): the crow, 25 ft up, swoops down at 20°; how long is its flight? (about 73 ft). Tempting wrong answer: about 9 ft, from multiplying 25 · sin 20° instead of dividing. Explained in `your-turn-why` (24): the flight is the hypotenuse, so it must be longer than the 25-ft leg.
- Takeaway (28); teaser (29): the next chapter's army ants, marching in a circle.

**Colors.**

| Quantity | Color |
| --- | --- |
| the leg opposite ∡A, BC (the kite's height; the totem pole; the crow's 25 ft) | gold |
| the leg adjacent to ∡A, AC (the kite's ground distance; the 100 ft to the pole; the crow's ground run) | lavender |
| the hypotenuse AB (the kite string; the crow's flight) | violet |
| ∡A (35° for the kite; 39° for the pole; 20° for the crow) | teal |
| ∡B when it is the angle in focus (`sine-b`, `cos-b`, `sin-cos-link`) | pink |
| △GAM in `sine-guess` (white until the reveal, then its sides take gold, lavender, violet by their roles for ∠A); the words "opposite", "adjacent", "hypotenuse"; right-angle marks; letters | white |
| the kite's tail, the flier, the tree, the pole's carvings, the ants | gray |

**World.**
- Kite (`kite`…`need`, `resolve`, `resolve-cos`), 1 unit = 50 ft: A (0, 0) where the string leaves the flier's hand (drawn at ground level, as the source's triangle is); C (8.19, 0); B (8.19, 5.74) the kite. AB = 10 (500 ft), BC = 5.74 (287 ft), AC = 8.19 (410 ft). Box (−1, −1)–(9.6, 7).
- Drag length (`idea-guess`, `drag-length`, `why-same`): the handle B rides `CH11.onSegment([1.638,1.148], [9.828,6.888], { snapT: 0.1 })` along the 35° line (string 100 ft to 600 ft in steps of 50 ft; start t = 0.8); C = (B.x, 0). Box (−1, −1)–(10.6, 7.6).
- Roles (`sine-def`…`sin-cos-link`): A (−4, −1.5), C (2, −1.5), B (2, 2.701) (∡A = 35°). Box (−4.8, −2.4)–(3.6, 3.4).
- △GAM (`sine-guess`): A (−3, −1.5), G (2, −1.5), M (2, 1.8); the right angle at G. Box (−3.8, −2.3)–(3, 2.6).
- Drag angle (`drag-angle`): A (−4, −2); the handle B rides `CH11.onCircle([-4,-2], 6, { from: 5, to: 85, snapDeg: 1 })` (the hypotenuse stays "500 ft"); C = (B.x, −2). Start θ = 35°: B (0.915, 1.441). Box (−4.6, −2.8)–(2.6, 4.6).
- Special triangles (`exact-45`, `exact-30-60`): as 11.4's, labeled with hypotenuses: the 45° triangle legs 1 and 1, hypotenuse √2; the 30° triangle legs 1 and √3, hypotenuse 2.
- Totem pole (`which-ratio`, `totem-solve`), 1 unit = 10 ft: A (0, 0) the viewer's eye point on the ground, C (10, 0) the pole's base, B (10, 8.1) its top. Box (−1, −1)–(11.5, 9).
- Crow (`your-turn`, `your-turn-why`), 1 unit = 5 ft: C (0, 0) the foot of the tree, B (0, 5) the branch (25 ft), A (13.74, 0) where the crow lands; ∡A = 20°. Box (−1.6, −1)–(14.5, 6).

**Habits.**
- (a) Need → idea → do. A ratio for the hypotenuse: `need` (5: the tangent uses two legs, but we know the string) → `idea-guess` (6: height ÷ string may depend only on the angle too) → `drag-length` and `sine-def` (7, 9: test it, then name it).
- (b) Tint list: `['35^\\circ', teal, 'tex']`, `['39^\\circ', teal, 'tex']`, `['20^\\circ', teal, 'tex']`, `['\\angle A', teal, 'tex']`, `['\\angle B', pink, 'tex']`, `['BC', gold, 'tex']`, `['AC', lavender, 'tex']`, `['AB', violet, 'tex']`; scene words (`'text'`): `['500 feet', violet, 'text']`, `['25 feet', gold, 'text']`, `['100 feet', lavender, 'text']`. At most 3 per caption.
- (c) TMT steps (`CH11.eqs`):
  - `sin-cos-link`: the lines `\sin A = \frac{BC}{AB}` and `\cos B = \frac{BC}{AB}` merge into `\sin A = \cos B`; the second fraction fades into the first, then out.
  - `totem-solve`: `\tan 39^\circ = \frac{h}{100}` → `h = 100\tan 39^\circ`; then `\approx 100 \cdot 0.810 = 81` writes, 0.810 flying from the table's framed row (`extra`).
  - `your-turn-why`: `\sin 20^\circ = \frac{25}{x}` → `x = \frac{25}{\sin 20^\circ}`; then `\approx \frac{25}{0.342} \approx 73` writes.
  - `resolve`: `\sin 35^\circ = \frac{h}{500}` → `h = 500\sin 35^\circ`; then `\approx 500 \cdot 0.574 = 287` writes, 0.574 from the table's framed row (`extra`).
  - `resolve-cos`: `\cos 35^\circ = \frac{d}{500}` → `d = 500\cos 35^\circ`; then `\approx 500 \cdot 0.819 \approx 410` writes.
- (d) Live and morphing figures:
  - `drag-length` (live, the claim "with the angle fixed, ratios to the hypotenuse don't change"): the learner lets out or reels in string; the readout shows the height, the string, height ÷ string (about 0.574) and ground ÷ string (about 0.819).
  - `sine-b`, `cos-b` (morph): the white role labels slide when the focus moves to ∠B.
  - `drag-angle` (live, the claim "sine grows and cosine shrinks as the angle grows, both below 1"): the learner turns the string; the readout shows ∡A, sin A and cos A.

**Beats.**

**2 · `kite`** · scene · HOOK
- Screen: a gray flier on a field; a kite rises on a long string and settles high to the right.
- Learn: "A kite climbs until 500 feet of string is out, pulled tight at an angle of $35^\circ$ with the ground."
- Teach: "Watch the kite climb."

**3 · `kite-triangle`** · scene
- Screen: the string turns violet "500 ft"; a teal 35° arc at A; a gold dashed drop from the kite to the ground with "h = ?"; a right-angle mark at C.
- Learn: "Drop a line from the kite straight down to the ground. The string, that line and the ground make a right triangle. How high is the kite?"
- Teach: "Read the string's length and its angle."

**4 · `height-guess`** · guess (held)
- Learn: "Guess the kite's height now. We'll check at the end."
- Teach: "Tap about 290 ft, about 410 ft or 500 ft below."
- Do: `W.options` `k290` "about 290 ft", `k410` "about 410 ft", `k500` "500 ft". Held (D27).
- Check: right `k290`; wrong `k410`.
- After (any): "Saved. Your guess waits in its box until the end."

**5 · `need`** · scene · (a) need
- Screen: `\tan 35^\circ = \frac{h}{?}` writes in gray; the ground leg flashes with a gray "?".
- Learn: "The tangent compares two legs, but we know neither leg. We know the hypotenuse, the string. We need a ratio that uses it."
- Teach: "Look at the gray tangent with its missing leg."

**6 · `idea-guess`** · guess · (a) idea
- Learn: "Suppose the angle stays $35^\circ$ while more string goes out. Does height ÷ string change?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `same` "No, it stays the same", `up` "Yes, it gets bigger", `down` "Yes, it gets smaller".
- Check: right `same`; wrong `up`.
- After (right `same`): "It stays the same. All the right triangles with a $35^\circ$ angle are similar, so all their side ratios match. Try it."
- After (`up`): "The height grows, but the string grows in step. The triangles are similar, so the ratio stays put. Try it."
- After (`down`): "The triangles at $35^\circ$ are all similar, so no ratio of their sides changes. Try it."

**7 · `drag-length`** · explore (live) · (a) do
- Screen: `CH11.readout` rows height (ft), string (ft), height ÷ string and ground ÷ string (3 decimals).
- Learn: "Drag the kite along the string's line to let string out or reel it in. Watch the two ratios to the string's length."
- Teach: "Drag the white dot at the kite to three lengths."
- Do: `CH11.handle` id `B` on the segment in *World*.
- Done: three releases at three different string lengths. Counter "lengths: n of 3". After: "Height ÷ string stays about 0.574, and ground ÷ string about 0.819, however much string is out."

**8 · `why-same`** · reveal
- Screen: two of the explored triangles appear side by side, faint, with teal 35° arcs; `△ABC ∼ △A'B'C'` writes with a gray "A.A.".
- Learn: "Why? Every right triangle with a $35^\circ$ angle is similar to every other, by A.A. So each ratio of two sides depends only on the angle."
- Teach: "Compare the two triangles."

**9 · `sine-def`** · reveal
- Screen: the 35° roles triangle with white labels for ∠A; `CH11.eqs` writes `\sin A = \frac{BC}{AB}`; `CH6.card` "Sine".
- Learn: "Opposite leg ÷ hypotenuse is called the sine of the angle, written sin A. For ∠A, that's $BC$ ÷ $AB$."
- Teach: "Read the card."

**10 · `sine-b`** · reveal
- Screen: the focus moves to ∠B (pink); the labels slide (habit d); `\sin B = \frac{AC}{AB}` writes.
- Learn: "From ∠B, the opposite leg is $AC$, so sin B = $AC$ ÷ $AB$. The hypotenuse stays the same for both angles."
- Teach: "Watch the labels move to ∠B."

**11 · `sine-guess`** · guess
- Screen: △GAM in white with a right-angle mark at G and a teal arc at A.
- Learn: "Here's a new right triangle, △GAM, with the right angle at G. Which ratio is sin A?"
- Teach: "Tap one of the three ratios below."
- Do: `W.options` `gm_am` "GM/AM", `ag_am` "AG/AM", `gm_ag` "GM/AG" (KaTeX).
- Check: right `gm_am`; wrong `ag_am`.
- After (right `gm_am`): "GM/AM: GM is across from ∠A, and AM, across from the right angle, is the hypotenuse."
- After (`ag_am`): "AG touches ∠A, so it's the adjacent leg. The sine uses the opposite leg: GM/AM."
- After (`gm_ag`): "That's opposite over adjacent, the tangent. The sine divides by the hypotenuse: GM/AM."

**12 · `cos-def`** · reveal
- Screen: back to △ABC with labels for ∠A; `\cos A = \frac{AC}{AB}` writes; `CH6.card` "Cosine".
- Learn: "Adjacent leg ÷ hypotenuse is called the cosine, written cos A. For ∠A, that's $AC$ ÷ $AB$, the ground over the string."
- Teach: "Read the card."

**13 · `cos-b`** · reveal
- Screen: the focus moves to ∠B; the labels slide (habit d); `\cos B = \frac{BC}{AB}` writes.
- Learn: "From ∠B, the adjacent leg is $BC$, so cos B = $BC$ ÷ $AB$."
- Teach: "Watch the labels move to ∠B."

**14 · `sin-cos-link`** · guess
- Screen: the four lines sit in `CH11.eqs`; `\sin A` and `\cos B` pulse. After the reveal, the lines `\sin A = \frac{BC}{AB}` and `\cos B = \frac{BC}{AB}` merge into `\sin A = \cos B` (habit c).
- Learn: "Compare sin A and cos B. What do you notice?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `equal` "They're equal", `bigger` "sin A is bigger", `sum1` "They add up to 1".
- Check: right `equal`; wrong `sum1`.
- After (right `equal`): "Equal: both are $BC$ ÷ $AB$. ∠A and ∠B are complementary, and the cosine is the sine of the complement. That's the co- in cosine."
- After (`bigger`): "Both are $BC$ ÷ $AB$, the same fraction, so sin A = cos B. The co- in cosine means complement."
- After (`sum1`): "Both are $BC$ ÷ $AB$, so they're equal, not partners adding to 1. Then the two lines merge: sin A = cos B."

**15 · `drag-angle`** · explore (live)
- Screen: the string fixed at "500 ft"; `CH11.readout` rows ∡A, sin A, cos A (3 decimals).
- Learn: "Now turn the string to change the angle. Watch the sine and the cosine as ∡A grows."
- Teach: "Drag the white dot at the kite to three angles."
- Do: `CH11.handle` id `B` on the circle in *World*.
- Done: three releases at three different angles, one below 20° and one above 70°. Counter "angles: n of 3". After: "As ∡A grows, the sine grows and the cosine shrinks. Both stay below 1: a leg is shorter than the hypotenuse."

**16 · `exact-45`** · guess
- Screen: the 45° triangle with legs 1 and hypotenuse √2.
- Learn: "Use the isosceles right triangle: what is sin 45°?"
- Teach: "Tap √2/2, 1/2 or 1 below."
- Do: `W.options` `r2h` "√2/2 (about 0.707)", `half` "1/2", `one` "1".
- Check: right `r2h`; wrong `one`.
- After (right `r2h`): "1/√2, which is √2/2, about 0.707. And cos 45° is the same, since the two legs are equal."
- After (`half`): "1/2 is the sine of 30°. At 45° the opposite leg is 1 and the hypotenuse √2: 1/√2 = √2/2, about 0.707."
- After (`one`): "1 is tan 45°, leg over leg. The sine divides by the hypotenuse, √2: sin 45° = √2/2, about 0.707."

**17 · `exact-30-60`** · reveal
- Screen: the 30° triangle with sides 1, √3, 2; `\sin 30^\circ = \cos 60^\circ = \tfrac{1}{2}` and `\sin 60^\circ = \cos 30^\circ = \tfrac{\sqrt{3}}{2} \approx 0.866` write.
- Learn: "In the 30°-60° triangle the sides are 1, √3 and 2. So sin 30° = cos 60° = 1/2, and sin 60° = cos 30° = √3/2, about 0.866."
- Teach: "Read the two lines."

**18 · `table`** · reveal
- Screen: `CH11.table` with columns sin, cos, tan from 1° to 89° slides in, scrolls to 35° and frames the row: 0.574, 0.819, 0.700.
- Learn: "Other angles come from a table or a calculator. At $35^\circ$: sine 0.574, cosine 0.819, tangent 0.700."
- Teach: "Watch the table scroll to 35°."

**19 · `backward`** · reveal
- Screen: `\sin C = 0.755` writes; the table's sine column scrolls and frames 49°: 0.755; `\angle C \approx 49^\circ` writes.
- Learn: "The table also runs backward. If sin C = 0.755, look down the sine column for 0.755: it's in the row for 49°."
- Teach: "Watch the sine column find 0.755."

**20 · `backward-guess`** · guess
- Learn: "Now you: cos H = 0.927. About how big is ∠H?"
- Teach: "Tap 22°, 43° or 68° below."
- Do: `W.options` `a22` "22°", `a43` "43°", `a68` "68°".
- Check: right `a22`; wrong `a68`.
- After (right `a22`): "22°: in the cosine column, 0.927 is in the row for 22°."
- After (`a68`): "0.927 is sin 68°, in the sine column. In the cosine column, 0.927 is at 22°."
- After (`a43`): "Near 43° it's the tangent that is about 0.93. In the cosine column, 0.927 is at 22°."

**21 · `which-ratio`** · guess
- Screen: the totem pole: A (the viewer's point), "100 ft" lavender along the ground, a teal 39° arc, the pole BC gold "?".
- Learn: "From 100 feet away, the line of sight to a totem pole's top rises at $39^\circ$. Which ratio finds the pole's height?"
- Teach: "Tap sine, cosine or tangent below."
- Do: `W.options` `tan` "tangent", `sin` "sine", `cos` "cosine".
- Check: right `tan`; wrong `sin`.
- After (right `tan`): "Tangent: the height is opposite the angle, the 100 feet is adjacent, and the hypotenuse isn't involved."
- After (`sin`): "The sine needs the hypotenuse, the line of sight, which we don't know. Height and 100 feet are both legs: tangent."
- After (`cos`): "The cosine needs the hypotenuse, which we don't know. Height and 100 feet are both legs: tangent."

**22 · `totem-solve`** · reveal
- Screen: the TMT `\tan 39^\circ = \frac{h}{100}` → `h = 100\tan 39^\circ` (habit c), then `\approx 100 \cdot 0.810 = 81`; the pole gets "about 81 ft".
- Learn: "tan 39° = h ÷ 100, so h = 100 · 0.810, about 81. The totem pole is about 81 feet tall."
- Teach: "Watch 100 move out from under the fraction bar."

**23 · `your-turn`** · guess · YOUR TURN
- Screen: the crow scene: the branch BC "25 ft" gold, a teal 20° arc at A, the flight AB violet "?".
- Learn: "Your turn. A crow on a branch 25 feet up swoops straight down to its food at $20^\circ$ to the ground. How long is its flight?"
- Teach: "Tap 9 ft, 69 ft or 73 ft below."
- Do: `W.options` `f9` "about 9 ft", `f69` "about 69 ft", `f73` "about 73 ft"; `markWrong: true`.
- Check: right `f73`; wrong `f9`.
- After (right `f73`): "About 73 feet. The 25 feet is opposite the angle and the flight is the hypotenuse: sin 20° = 25/x, x = 25 ÷ 0.342."
- After (`f9`): "9 feet multiplies 25 by sin 20°, making the flight shorter than the branch's height. The flight is the hypotenuse: 25 ÷ 0.342, about 73."
- After (`f69`): "69 feet is the ground the crow passes over, from the tangent. The flight is the hypotenuse: 25 ÷ sin 20°, about 73 feet."

**24 · `your-turn-why`** · reveal
- Screen: the TMT `\sin 20^\circ = \frac{25}{x}` → `x = \frac{25}{\sin 20^\circ}` (habit c), then `\approx \frac{25}{0.342} \approx 73`; a gray 9-ft segment beside the 25-ft branch shows how short 9 would be.
- Learn: "Why not 9? The flight is the hypotenuse, so it's longer than the 25-foot leg. Dividing by a sine, which is less than 1, makes a number bigger."
- Teach: "Watch x move out from under the fraction bar."

**25 · `resolve`** · reveal · HOOK RESOLVED
- Screen: back to the kite; the TMT `\sin 35^\circ = \frac{h}{500}` → `h = 500\sin 35^\circ` (habit c), then `\approx 500 \cdot 0.574 = 287`; the drop gets "about 287 ft"; the held options return with `k290` framed blue.
- Learn: "The height is opposite the $35^\circ$ angle and the string is the hypotenuse: sin 35° = h ÷ 500, so h = 500 · 0.574 = 287 feet."
- Teach: "Watch 500 move out from under the fraction bar."
- After (right `k290`): "About 290 feet: 287, to be exact with the table's sine."
- After (`k410`): "410 feet is how far the kite is across the ground, not how high. The next step shows where 410 comes from."
- After (`k500`): "500 feet is the string itself, the hypotenuse. The height is a leg, so it's shorter: 287 feet."

**26 · `resolve-cos`** · reveal
- Screen: the ground leg AC turns lavender "d"; the TMT `\cos 35^\circ = \frac{d}{500}` → `d = 500\cos 35^\circ` (habit c), then `\approx 500 \cdot 0.819 \approx 410`.
- Learn: "The cosine gives the ground distance: d = 500 · 0.819, about 410 feet. A string at 35° covers more ground than height."
- Teach: "Watch 500 move out from under the fraction bar."

**27 · `three-ratios`** · reveal
- Screen: the 35° triangle with all three white labels; `\sin A = \frac{\text{opp}}{\text{hyp}}`, `\cos A = \frac{\text{adj}}{\text{hyp}}`, `\tan A = \frac{\text{opp}}{\text{adj}}` write in a column.
- Learn: "Sine, cosine and tangent are the trigonometric ratios. Pick the one that links the side you know with the side you want."
- Teach: "Read the three ratios."

**28 · `takeaway`** · reveal · TAKEAWAY
- Screen: `CH6.keep` with three rows: "sin A = opposite ÷ hypotenuse; cos A = adjacent ÷ hypotenuse."; "Each depends only on the angle; sin A = cos B for the two acute angles."; "Choose the ratio whose two sides are the one you know and the one you want."
- Learn: "Keep this: the sine and cosine compare a leg with the hypotenuse. With the tangent, they turn one side and an angle into any other side."
- Teach: "Read the three lines on screen."

**29 · `teaser`** · scene · TEASER
- Screen: a column of small gray ants bends around and closes into a ring, marching round and round.
- Learn: "Next: army ants that lose their trail can march in a circle for hours. What exactly makes a path a circle?"
- Teach: "Next chapter: Circles"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `height-guess` (held) | options | `[data-opt="k290"]` | `[data-opt="k410"]` |
| `idea-guess` | options | `[data-opt="same"]` | `[data-opt="up"]` |
| `drag-length` | explore | `h.drag([8.19,5.74],[3.276,2.296])` (200 ft), `h.drag([3.276,2.296],[9.828,6.888])` (600 ft), `h.drag([9.828,6.888],[5.733,4.018])` (350 ft) | none |
| `sine-guess` | options | `[data-opt="gm_am"]` | `[data-opt="ag_am"]` |
| `sin-cos-link` | options | `[data-opt="equal"]` | `[data-opt="sum1"]` |
| `drag-angle` | explore | `h.drag([0.915,1.441],[1.796,-0.447])` (θ 15°), `h.drag([1.796,-0.447],[-1.947,3.638])` (θ 70°), `h.drag([-1.947,3.638],[0.243,2.243])` (θ 45°) | none |
| `exact-45` | options | `[data-opt="r2h"]` | `[data-opt="one"]` |
| `backward-guess` | options | `[data-opt="a22"]` | `[data-opt="a68"]` |
| `which-ratio` | options | `[data-opt="tan"]` | `[data-opt="sin"]` |
| `your-turn` | options | `[data-opt="f73"]` | `[data-opt="f9"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): the sine and cosine compare a leg with the hypotenuse; like the tangent, they depend only on the angle, so with a table they turn an angle and one side into any other side.
- Concepts and how they're covered:
  - Why a new ratio is needed: `kite-triangle`, `need`.
  - Ratios to the hypotenuse depend only on the angle: `idea-guess`, `drag-length`, `why-same`.
  - Sine and cosine for each acute angle: `sine-def`, `sine-b`, `sine-guess`, `cos-def`, `cos-b`.
  - sin A = cos B (complementary angles): `sin-cos-link`.
  - How they change with the angle: `drag-angle`.
  - Exact values at 30°, 45°, 60°; the table forward and backward: `exact-45`, `exact-30-60`, `table`, `backward`, `backward-guess`.
  - Choosing the ratio and solving: `which-ratio`, `totem-solve`, `your-turn`, `your-turn-why`, `resolve`, `resolve-cos`, `three-ratios`.
- Examples: the kite (500 ft, 35°: height 287 ft, ground 410 ft); sin 45° = √2/2 ≈ 0.707; sin 30° = 1/2, sin 60° = √3/2 ≈ 0.866; sin C = 0.755 → 49°; cos H = 0.927 → 22°; the totem pole (100 ft, 39°: about 81 ft); the crow (25 ft, 20°: about 73 ft).
- Where students go wrong:
  - Multiplying when the unknown is in the denominator (9 ft).
  - Using the tangent when the hypotenuse is wanted (69 ft), or the sine when it isn't known.
  - Taking the adjacent leg for the opposite one after the focus moves to the other angle.
  - Reading the wrong column when going backward (68° for a cosine).
  - Expecting a sine or cosine above 1.
- Background:
  - sin² A + cos² A = 1: divide a² + b² = c² by c². A passage from a Russian trigonometry book derives exactly this; it makes a good puzzle for students who read it as symbols only.
  - Problems to try: the angles to the nearest degree for tan A = 0.810 (39°), sin N = 0.340 (20°), tan C = 1.615 (58°), cos E = 0.093 (85°); a golfer's drive hooks 14° off the line to a hole 150 yd away and stops due left of the hole: it lies about 150 · tan 14° ≈ 37 yd from the hole, and it traveled about 150 ÷ cos 14° ≈ 155 yd.
  - A triangle's area from two sides and the angle between them: ½ · RI · RS · sin R (the altitude from S to RI is RS · sin R).
  - The word sine comes from a Sanskrit word for a bowstring, by way of Arabic and Latin; cosine is short for "complement's sine".

---

## 4. Shared widgets needed

Only what two or more Chapter 11 lessons use and the shared code lacks. Everything lives in one new file, `lessons/shared/src/ch11.js`, which defines one global, `window.CH11`.

**Reused, not rebuilt.** Statement cards are `CH6.card` and takeaway lists `CH6.keep` (Chapter 6's file, loaded by each Chapter 11 lesson); the foot of a perpendicular is `CH6.foot`. Segments, tick marks and side labels come from `CH5.seg` and `CH5.ticks`; angle and right-angle marks from `AN.arc` (`right: 'auto'`). Guesses use `W.options` and `W.choice` (11.4 `roles-guess`), text fitting `W.measure`, rewrites `E.TransformMatchingTex`. Points and angles use `G`. One-lesson line art stays in each lesson's `src/figures.js`: the carpenter's square and post, and the fold that pulls the small triangles apart (11.1); the old page and the squares on the sides (11.2); the clay tablet (11.3); the trains, the person and sun, the creature and moon, the street (11.4); the kite and flier, the totem pole, the crow and tree, the ants (11.5).

**Why each piece is new.**
- `W.dragPoint` has box bounds only, and `CH6.slider` runs only along a segment, with no value text and no record of releases. Four lessons drag a point around a circle (C on the half circle in 11.1 and 11.2; B turning about A in 11.4 and 11.5), and three drag one along a segment (11.3, 11.4, 11.5): `CH11.handle` with `CH11.onSegment` and `CH11.onCircle`.
- `CH5.tri` and `CH6.triangle` draw a triangle, but nothing draws a right triangle whose right-angle mark, side colors and labels follow moving points, drops the altitude to its hypotenuse with its two colored pieces (11.1, 11.2), or labels its sides "opposite", "adjacent" and "hypotenuse" for a chosen angle and slides the labels when the angle changes (11.4, 11.5): `CH11.right`, with the pure helper `CH11.cut`.
- `AN`'s readout is for one fan's angles; nothing shows live lengths, products and ratios on the HUD: `CH11.readout`.
- `W.proof` is a statement-and-reason table; no HUD column rewrites one line in place with a TMT and keeps small gray notes as sources for `extra`: `CH11.eqs`.
- Nothing shows a scrolling table of trigonometric ratios (11.4, 11.5): `CH11.table`, with the pure helpers `CH11.trig`, `CH11.ratio` and `CH11.angleFor`.
- No shared helper writes an exact root in simplest form as KaTeX (11.3, 11.4, 11.5) or formats a decimal with a leading zero and fixed places: `CH11.surd`, `CH11.num`.

### 4.1 File, loading and contract

- `lessons/shared/src/ch11.js` is an IIFE like `ch5.js` and `ch6.js`: `(function (root) { const CH11 = {}; … root.CH11 = CH11; if (typeof module !== 'undefined' && module.exports) module.exports = CH11; })(this)`. Its header comment carries the FINAL API below. In Node only the pure helpers (4.2) are used; the figure builders are defined but never called there.
- Loading: each Chapter 11 lesson lists `"../shared/src/ch6.js", "../shared/src/ch11.js"` as the first two entries of both `scripts` and `guide.scripts` in its `lesson.config.json`, the way Chapter 6 lessons load `ch6.js`. `build.mjs` and its test are not changed (D33).
- Dependencies: `E` (engine.js), `W` (widgets.js, options.js), `AN` (angles.js), `CH5` (ch5.js), `G` (geom.js), and `CH6.foot` (ch6.js, loaded just before). CH11 calls no other chapter's file.
- Contract (the same as CH5's and CH6's):
  - World units, y up; angles in degrees, counterclockwise from +x. A point argument is `[x, y]` or a function returning one; mobs built from function points re-read them every frame.
  - Every method that animates returns an engine Anim whose `finish()` sets the exact final state, so instant mode and rebuilds land on the same picture. A `hide()` made before its mobs are on stage still removes them when it runs.
  - Default colors are white `#FFFFFF` and gray `#888888`; the lesson passes every quantity color. CH11 never picks yellow, blue, green or red itself. The one exception is the truth blue `#58C4DD` of `readout.mark(id)` and `table.highlight(deg)`.
  - Every object has `mobs` (an array) and `region(pad = 0.5)` → `[x0, y0, x1, y1]` in world units. HUD objects (`readout`, `eqs`, `table`) also have `inset()` → `{ right }`, `{ top }` or `{ bottom }` in px, for `ctx.frame(region, { insets })`.
  - Sizes in px are CSS px × `scene.uiScale`. KaTeX labels go through `E.Label`.

### 4.2 Pure helpers (Node and browser)

- `CH11.num(v, { dp = 2, fixed = false, tex = false, approx = false })` → string. Rounds to `dp` places; drops trailing zeros and a bare point unless `fixed`; always writes a leading zero (`0.268`, never `.268`); groups thousands with commas (`{,}` when `tex`); writes negatives with a true minus `−`; with `approx`, prefixes `≈ ` (`\approx ` when `tex`).
- `CH11.surd(coef, radicand, { den = 1 })` → KaTeX string for coef · √radicand ÷ den in simplest form: square factors leave the root, the fraction is reduced, a coefficient of 1 is dropped, a radicand of 1 drops the root, and a fraction is written `\tfrac{…}{…}`. Throws when `radicand` is negative or any argument isn't an integer, or `den` is 0.
- `CH11.trig(kind, deg)` → the exact (floating-point) sine, cosine or tangent; `kind` is `'sin'`, `'cos'` or `'tan'`. Throws for another kind or for `deg` outside (0, 90).
- `CH11.ratio(kind, deg, dp = 3)` → `CH11.trig(kind, deg)` rounded to `dp` places, as a number (the table's value).
- `CH11.angleFor(kind, value)` → the whole degree from 1 to 89 whose `CH11.ratio(kind, d)` is closest to `value` (ties go to the smaller angle).
- `CH11.cut(A, B, C)` → `{ D, x, y, h, a, b, c }` for a triangle with its right angle at C: D is the foot of the perpendicular from C to AB (`CH6.foot`), x = BD, y = DA, h = CD, a = BC, b = AC, c = AB. It does not check that the angle at C is right.
- Projections for `CH11.handle` (each returns a function `proj(p) → point`, with an extra reader; `a`, `b` and `c` may be function points, re-read on every call):
  - `CH11.onSegment(a, b, { t0 = 0, t1 = 1, snapT })` → the nearest point of ab with t clamped to [t0, t1] and rounded to a multiple of `snapT` when given; `proj.t(p)` returns that t.
  - `CH11.onCircle(c, r, { from = -180, to = 180, snapDeg })` → the point of the circle in the direction of p, its angle clamped to [from, to] and rounded to a multiple of `snapDeg`; `proj.deg(p)` returns the angle.

Tests (`lessons/shared/test/ch11.test.mjs`, Node):

| Call | Expect |
| --- | --- |
| `num(0.26795, { dp: 3 })`, `num(0.7, { dp: 3, fixed: true })`, `num(52.2388, { dp: 0 })` | `'0.268'`, `'0.700'`, `'52'` |
| `num(8100, { tex: true })`, `num(-1.5)`, `num(286.98, { dp: 0, approx: true })` | `'8{,}100'`, `'−1.5'`, `'≈ 287'` |
| `surd(4, 3)`, `surd(1, 2)`, `surd(1, 48)`, `surd(2, 4)` | `'4\\sqrt{3}'`, `'\\sqrt{2}'`, `'4\\sqrt{3}'`, `'4'` |
| `surd(1, 3, { den: 2 })`, `surd(1, 2, { den: 2 })`, `surd(3, 1, { den: 6 })` | `'\\tfrac{\\sqrt{3}}{2}'`, `'\\tfrac{\\sqrt{2}}{2}'`, `'\\tfrac{1}{2}'` |
| `surd(1, -2)`, `surd(1.5, 2)`, `surd(1, 2, { den: 0 })` | throw |
| `trig('sin', 30)`, `trig('tan', 45)` | 0.5 and 1 within 1e-12 |
| `trig('sec', 30)`, `trig('sin', 90)` | throw |
| `ratio('tan', 15)`, `ratio('sin', 35)`, `ratio('cos', 35)`, `ratio('tan', 35)` | 0.268, 0.574, 0.819, 0.7 |
| `ratio('tan', 40)`, `ratio('sin', 20)`, `ratio('tan', 39)`, `ratio('tan', 89)` | 0.839, 0.342, 0.81, 57.29 |
| `angleFor('sin', 0.755)`, `angleFor('cos', 0.927)`, `angleFor('tan', 0.156)` | 49, 22, 9 |
| `angleFor('sin', 0.34)`, `angleFor('tan', 1.615)`, `angleFor('cos', 0.093)` | 20, 58, 85 |
| `cut([-2.5,0],[2.5,0],[0.7,2.4])` | D [0.7, 0], x 1.8, y 3.2, h 2.4, a 3, b 4, c 5 (within 1e-9) |
| `cut([-4,-1.5],[4,-1.5],[4*cos70°, -1.5+4*sin70°])` | D ≈ [1.368, −1.5], x ≈ 2.632, y ≈ 5.368, h ≈ 3.759, a ≈ 4.589, b ≈ 6.553, c 8 |
| `onSegment([1,0],[5,0],{snapT:0.125})([3.2,1])`, `.t([3.2,1])` | [3, 0], 0.5 |
| `onSegment([4,0],[14,0],{snapT:0.1})([20,3])` | [14, 0] |
| `onSegment([1.638,1.148],[9.828,6.888],{snapT:0.1})([3,2])` | ≈ [3.276, 2.296] (t 0.2) |
| `onCircle([0,-1.5],4,{from:30,to:150,snapDeg:2})([1.5,3])`, `.deg([1.5,3])` | ≈ [1.236, 2.304], 72 |
| `onCircle([0,-1.5],4,{from:30,to:150})([5,-1.5])` | ≈ [3.464, 0.5] (clamped to 30°) |

### 4.3 `CH11.handle(scene, p0, opts)`: a white drag handle with projection, snap, value and releases

- `opts`: `{ id, label = '', labelDir = 'auto', project = null, bounds = null, snap = null, keyStep = null, value = (p) => p, valueText = null, onChange, onRelease, z = 20 }`. `bounds` is `[x0, y0, x1, y1]`, applied before `project`; `snap` (world units, for a handle with no projection) rounds x and y; `keyStep` defaults to the projection's step (or 0.1).
- The look and feel of `W.dragPoint`: a white dot with a dark ring, a 22 px hit area, grab and release in the shared key style (80 ms spring). The DOM hit target carries `data-handle="<id>"`, `role="slider"`, an `aria-label` from `label`, and `aria-valuetext` from `valueText(p)` (default `CH11.num` of each coordinate). Arrow keys move it by `keyStep` (Shift: ×5) along the projection; letting go of the key counts as a release.
- Returns the base widget contract plus:
  - `p()` → the current point (also usable as a function point); `value()` → `opts.value(p())`.
  - `draft()` → `{ p, value }`; `setDraft(p)`: moves there instantly (projected and snapped) and emits one `'change'`, never `'release'`.
  - `on('change', fn)` every frame the point moves; `on('release', fn)` once per release, with `{ p, value }`.
  - `releases` → the array of `{ p, value }` so far (an explore's `done` reads it; the lesson saves what it needs in `ctx.store`).
  - `lock()`, `unlock()`, `locked`; `show()`, `hide()`, `flash()` Anims; `region(pad)`, `destroy()`, `mobs`.

### 4.4 `CH11.right(scene, spec, opts)`: a live right triangle with its altitude and side roles

- `spec`: `{ A, B, C }`, points or function points; **C is the right-angle vertex**. `opts`: `{ names = { A: 'A', B: 'B', C: 'C' } (or false), sides = {}, color = '#FFFFFF', width = 2, size = 20, square = true, z = 5 }`. `sides` maps `'BC'`, `'CA'`, `'AB'` to `{ color, label (KaTeX), labelSide (1 | -1), ticks, dash }`; unlisted sides use `color`. Names sit outside the triangle, pushed away from its centroid; side labels sit outside, beside each side's midpoint. With `square`, a right-angle mark (`AN.arc`, `right: 'auto'`) sits at C and follows it.
- Returns:
  - `pts()` → `{ A, B, C }` now; `pt(id)` → a function point for one vertex; `angle(id)` → its measure in degrees now; `side(id)` → the `CH5.seg` of that side; `setSide(id, { color, label, ticks, dash })`: instant.
  - `show({ runTime = 1, lag = 0.15 })` Anim (sides draw on staggered, then the mark and names, then labels); `hide()`; `flash()` Anim; `fill(color, { opacity = 0.2, runTime = 0.6 })` Anim; `morphTo({ A, B, C }, { runTime = 1.2 })` Anim (each vertex on a straight line; afterward the vertices are fixed points there).
  - `mark(id, { color = '#FFFFFF', arcs = 1, label, radius })` → an angle mark at A or B with one or two nested arcs (created on first call, restyled after); it follows the vertices.
  - `altitude({ name = 'D', h = {}, x = {}, y = {}, mark = true })` → `{ D, info, show({ runTime = 0.8 }), hide(), h, x, y, mark }`: D is a function point (the foot, by `CH11.cut`); `info()` returns `CH11.cut` of the current points; `h`, `x`, `y` are `CH5.seg` objects for CD, BD and DA with the given `{ color, label, labelSide }`; `mark` is the right-angle mark at D. `show` drops CD from C, then colors the two pieces.
  - `roles(id, { size = 16 })` → `{ show(), hide(), set(id) }`: white words "opposite", "adjacent" and "hypotenuse" outside the triangle beside the three sides, for the angle at `id` (A or B); `set(other)` is an Anim that slides the two leg labels to their new sides (the hypotenuse's label stays).
  - `region(pad)`, `destroy()`, `mobs`.

### 4.5 `CH11.readout(scene, rows, opts)`: live values on the HUD

- `rows`: an array of `{ id, tex, value, color = '#FFFFFF', dp = 2, fixed = false, unit = '' }`. `tex` is the row's KaTeX name (`'h^2'`, `'x \\cdot y'`, `'\\tfrac{c}{a}'`, `'\\tan A'`, `'\\measuredangle A'`); `value` is a function returning a number or a string, re-read every frame; a number is shown with `CH11.num(v, { dp, fixed })` followed by `unit` (`'°'`, `' ft'`).
- `opts`: `{ place = 'auto' | 'right' | 'top' | 'bottom', size = 20, title = '' }`. `'auto'` is right on stages at least 700 px wide, top otherwise.
- Returns: `show({ runTime = 0.6 })` and `hide()` Anims; `flash(id)` Anim; `mark(id)` and `unmark(id)` (a truth-blue frame around the row, instant); `set(id, { tex, color, value })`: instant; `value(id)` → the text now shown; `rect(id)` → the row's px rect; `inset()`; `destroy()`; `mobs`.

### 4.6 `CH11.eqs(scene, opts)`: a HUD column of equation lines

- `opts`: `{ place = 'auto', size = 26, gap = 10, maxNarrow = 4, align = 'left' }`. `'auto'` puts the column beside the figure on stages at least 700 px wide and above it otherwise; on a narrow stage only the last `maxNarrow` lines stay, older ones fading out.
- Returns:
  - `add(tex, { id, color, runTime = 0.8 })` → `{ label, anim }` (a Write of the new line at the bottom).
  - `note(tex, { id, near })` → `{ label, anim }`: a small gray line (size × 0.7) beside or under line `near`, used as a reason ("Leg Mean Corollary", "− a² on both sides") or as a source for `extra` (`x + y = c`, `c = 2a`).
  - `line(id)` → the current `E.Label` of that line.
  - `replace(id, tex, { extra = [], key = [], runTime = 1.2 })` → a `TransformMatchingTex` Anim from line `id` to `tex`; `extra` lists labels (or line or note ids) whose matching pieces fly in; afterward `line(id)` is the new label and the extras are untouched.
  - `merge(ids, tex, { id, runTime = 1.2 })` → a TMT Anim from several lines to one new line (11.1 `theorem`, 11.2 `do-345-sum` and `add`, 11.5 `sin-cos-link`); the old lines are removed.
  - `remove(id)` and `clear()` Anims; `rows()` → the ids in order; `inset()`; `mobs`.

### 4.7 `CH11.table(scene, opts)`: a scrolling table of trigonometric ratios

- `opts`: `{ kinds = ['tan'], from = 1, to = 89, dp = 3, place = 'auto', size = 18, rowsShown = 9 }`. `kinds` is any of `'sin'`, `'cos'`, `'tan'` in the order given; a header row reads "angle" and the kinds' names (KaTeX `\sin`, `\cos`, `\tan`). Values are `CH11.num(CH11.ratio(kind, d, dp), { dp, fixed: true })`. `'auto'` places it at the right on stages at least 700 px wide and at the top otherwise, where `rowsShown` drops to 5. It is a display, never a guess widget (guesses use `W.options`).
- Returns: `show({ runTime = 0.6 })`, `hide()` Anims; `scrollTo(deg, { runTime = 0.8 })` Anim (the row for `deg` lands in the middle of the window); `highlight(deg, { kind })` Anim (a truth-blue frame around the row, or around one cell when `kind` is given) and `unhighlight()`; `value(kind, deg)` → the text shown; `cell(kind, deg)` → that cell's `E.Label`, usable as an `extra` source for `eqs.replace`; `rowRect(deg)` → px rect; `inset()`; `destroy()`; `mobs`.

### 4.8 Events and instant replay

- Only `CH11.handle` emits events (`'change'`, `'release'`). Every other object is driven by Anims or by function points.
- Rebuilds: a lesson restores an explored state with `handle.setDraft(saved)` and then `lock()`; the triangle, its altitude, role labels and readout rows follow through function points, so an instant rebuild shows the same picture and numbers. `releases` is not restored by `setDraft`; lessons keep what `done` needs in `ctx.store`.
- In instant mode every Anim's `finish()` lands on the final state: `right.morphTo` at the exact target points, `roles.set` with the labels on their new sides, `eqs.replace` and `eqs.merge` with only the new line on stage (no leftover fragments), `table.scrollTo` at its row with the highlight in place, `readout.show` with current values.

### 4.9 Who uses what

| Piece | 11.1 | 11.2 | 11.3 | 11.4 | 11.5 |
| --- | --- | --- | --- | --- | --- |
| `num` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `surd` | | | ✓ | ✓ | ✓ |
| `trig`, `ratio`, `angleFor` | | | | ✓ | ✓ |
| `cut` | ✓ | ✓ | | | |
| `onSegment` | | | ✓ | ✓ | ✓ |
| `onCircle` | ✓ | ✓ | | ✓ | ✓ |
| `handle` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `right` (with `mark`) | ✓ | ✓ | ✓ | ✓ | ✓ |
| `right.altitude` | ✓ | ✓ | | | |
| `right.roles` | | | | ✓ | ✓ |
| `readout` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `eqs` | ✓ | ✓ | ✓ | ✓ | ✓ |
| `table` | | | | ✓ | ✓ |

---

## 5. Decisions

Every open question, decided with the most faithful default.

- **D1 · 11.1's lost statements.** The opening page of 11.1 is unreadable in our copy. The theorem and both corollaries are restored from the chapter summary's list, which survives, and the next lesson's description of the second corollary; the cards use our own wording and share no 7-word run with the source. The proof (a common acute angle and a right angle, then A.A., then two triangles similar to a third) is the standard one the statements call for and uses only results the course has proved.
- **D2 · 11.1's hook.** Because the lesson's own opening scene is lost, the hook is the chapter review's carpenter's square from a geometry book printed in 1556 (AC = 8 ft, AF = 2 ft, so AB = 32 ft), which uses exactly this lesson's corollary. We relabeled it to match the lesson (corner C, foot D, near mark B, far mark A), put the corner on a post (the text gives only that the corner is 8 ft above the ground and the sight lines are perpendicular), and draw it not to scale until the resolve pulls back.
- **D3 · Labels.** One labeling for the cut right triangle in 11.1 and 11.2 (right angle at C, AB = c, BC = a, AC = b, CD = h, x = BD, y = DA), matching the source's proof in 11.2 (B-D-A, BD + DA = BA). 11.3–11.5 keep the right angle at C, BC = a and AC = b, which is also the source's labeling for the 30°-60° theorem (∡A = 30°) and for the trigonometric ratios (tan A = BC/AC).
- **D4 · Names.** The source numbers its theorems; we never show numbers. It names the Isosceles Right Triangle Theorem and the 30°-60° Right Triangle Theorem; the names Hypotenuse Altitude Theorem, Altitude Mean Corollary, Leg Mean Corollary, Square Diagonal Corollary and Equilateral Altitude Corollary are ours, built from what each statement says. One name per statement, used unchanged (table in 2.2).
- **D5 · Angle marks in 11.1.** Five lengths (a, b, c, x, y) already use the five quantity colors, so equal angles are marked the classic way, white arcs (one arc, two arcs), not with colors. The readout names them in white.
- **D6 · 11.1's motion and drag path.** The two small triangles are mirror images of the big one, so the pull-apart is a lift, a fold (a reflection shown as a flip through the triangle's own hypotenuse line), a turn and a shrink; this motion is lesson-local (`src/figures.js`) because no other Chapter 11 lesson needs it. C is dragged along a half circle on AB so the angle at C stays right; the half circle is never drawn, and why it works is left to the next chapter (the guide says so).
- **D7 · Confession only in 11.3.** 11.1, 11.2, 11.4 and 11.5 never show or say anything they later take back. 11.3's explore genuinely suggests a wrong factor (1.414), which the confession takes back (D16).
- **D8 · The Pythagorean Theorem's card.** The theorem was named in the area chapter; its card here uses our wording ("the squares of the two legs add up to the square of the hypotenuse"). If the area chapter's built card already has non-source wording, the builder copies that card's text so the course states the theorem one way.
- **D9 · Pythagorean triple.** The page that defines it is lost; the definition is rebuilt from the source's glossary (three whole numbers that can be the side lengths of a right triangle) and illustrated only with 3, 4, 5 and its multiple 6, 8, 10, the numbers the lesson already uses.
- **D10 · Multiples of a triple.** The source's problem proving that sides ka, kb, kc make a right triangle is shown as two TMT beats and the Converse of the Pythagorean Theorem, because it is the one fact about triples the lesson needs (6, 8, 10 from 3, 4, 5).
- **D11 · 11.2's hook.** The old Chinese figure is not copied: the page is a gray outline with columns of lines and a 3-4-5 triangle with squares on its sides, which is what the text says the figure shows. The held question (can similar triangles alone prove the theorem?) comes straight from the text's own contrast between area proofs and this one.
- **D12 · 11.2's numbers first.** The proof is done first with the 3-4-5 triangle's projections, 1.8 and 3.2, which the learner found in 11.1's your turn, before the letters; this is the simplest case and the source's own triangle.
- **D13 · 11.2's your turn.** Legs 6 and 8 (hypotenuse 10): the source's figures for the find-x problems are lost, and 6-8-10 is the doubled 3-4-5 that the multiples beats use next.
- **D14 · The tablet.** Drawn as a gray outline with a square, its diagonals and simple wedge strokes; no real cuneiform and no copy of the photograph. Its numbers (30, 1.41421, 42.4263) are the text's. The date is "about 1700 B.C."; the guide adds the base-60 value for teachers.
- **D15 · Simple radical form.** The source asks for answers "in simple radical form". The lessons always write exact roots that way (4√3, √3/2, a√2) and give decimals with "about", but never name the rule on screen, because naming it adds a word without an idea; the guides mention it.
- **D16 · 11.3's confession.** The explore shows c ÷ a = 1.414 at three sizes and its after-caption says the hypotenuse looks like 1.414 times the leg. The confession takes that back (the value is rounded, and three sizes are not every size) and motivates the proof, which gives √2 exactly. It echoes the lesson's opening quote without explaining it; the guide gives the classic argument that √2 is not a fraction.
- **D17 · 11.3's your turn.** The chapter review's 30°-60° triangle with shorter leg 4: the your turn asks for the longer leg (4√3), whose tempting wrong answer, 8, is the hypotenuse; the review's question, the perimeter (12 + 4√3, about 18.9), ends the explanation beat.
- **D18 · 11.3's flip.** The source extends BC past C to D with CD = BC; the lesson animates this as a copy folding across AC, then states S.A.S. and the equiangular-equilateral step exactly as the source does.
- **D19 · 11.4's numbers and scale.** The end car is drawn to scale (1 unit = 4 ft) so the answer, about 52 ft, can be seen once found; the trains themselves are not to scale. The ghost ramps at 45° and 30° (14 ft and about 24 ft) come from the text's remark that those angles would be easy.
- **D20 · 11.4's theorem figures.** The similarity argument is drawn at 35°, not 15°, because a 15° triangle is too thin to label; the explore that tests the claim uses the 15° ramp itself.
- **D21 · 11.4's backward lookup.** The source's angle-finding problems lost their figures, so the lesson uses the chapter review's 7-foot creature with a 45-ft moonlight shadow (about 9°), which needs no figure. The palm tree (21 ft, 30 ft; about 8:20 a.m.) goes to the guide.
- **D22 · 11.4's lost figures.** The ladder (16 ft, 50°), river (8 m, 65°) and movie-screen (48 ft, 103 ft) problems keep their numbers but lost the figures that say which sides they are; they are not used, rather than guessed.
- **D23 · Decimals.** Leading zeros (0.268), three-place table values, lengths from tables rounded to the nearest whole unit as the source does (52 ft, 83 in, 287 ft, 81 ft, 73 ft), and "about" or ≈ whenever a value is rounded.
- **D24 · 11.5's lost opening.** The page with the lesson's opening scene and the sine's definition is lost. The hook is the kite, the lesson's surviving worked example (500 ft, 35°: 287 ft); the sine's definition is restored from the surviving formulas sin A = BC/AB and sin B = AC/AB and from the cosine's surviving definition, in our wording.
- **D25 · 11.5's △GAM.** The letters are ours, chosen so the guess tests roles rather than memory of A, B, C; the triangle is drawn white until the reveal so colors don't give the answer away.
- **D26 · 11.5's your turn.** The crow (25 ft, 20°: about 73 ft) from the source's problems, because it asks for the hypotenuse and so has a real trap (multiplying gives about 9 ft). The totem pole (100 ft, 39°: about 81 ft) becomes the which-ratio guess; the golfer goes to the guide.
- **D27 · Held guesses.** Every hook is guessed early and judged in the resolve beat (the Chapter 3 pattern), because every hook here is a measurement the lesson builds toward.
- **D28 · Teasers.** Each teaser points to the next lesson's hook (11.1 → the sum of the leg facts; 11.2 → the clay tablet; 11.3 → the trains; 11.4 → the kite); 11.5's points to the next chapter, on circles, with its army ants.
- **D29 · Tables.** The tables are computed by `CH11.ratio` and rounded to three places, which reproduces the source's printed values; nothing is copied from the printed table.
- **D30 · Guide-only results.** sin² A + cos² A = 1 (the Russian passage), the area formula ½ · RI · RS · sin R, and tan A · tan B = 1 go to the guides, as do the golfer and the palm tree; the source states them only in problems.
- **D31 · Exact values.** tan 45°, tan 30°, tan 60°, sin 45°, sin 30° and sin 60° are found from the special triangles because the source's own problems ask for exactly these, and they tie 11.4 and 11.5 back to 11.3.
- **D32 · Numbers we chose.** Coordinates, the 35° general figures, the post in 11.1, the drawing scales, and the flier's hand at ground level in 11.5 are ours, listed in each *World*; no number a learner computes is ours.
- **D33 · Shared code.** `CH11` stands alone in this checkout and is loaded per lesson after `ch6.js` (whose `card`, `keep` and `foot` it reuses), so `build.mjs` is untouched and nothing collides with other chapters' lanes. Its handle, readout and equation-column APIs mirror the Chapter 10 plan's names (`handle`, `readout`, `eqs`, `onSegment`, `onCircle`) so the two can be merged later without changing lessons' calls.
- **D34 · Quotes.** The five opening quotes are already in `lessons/shared/quotes.json` under the folder names; nothing changes there.
- **D35 · No placeholders.** Every scene and number is the source's or listed in D32; no lesson needs a generic placeholder.
