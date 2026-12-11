# Chapter 17 lessons: plan (coordinate geometry)

Date: 2026-12-06. Status: plan for the build lane. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner except the items in section 6, which are not planned in.

## 1. Scope

One lesson per lesson of the source's Chapter 17, in its order. The chapter puts numbers on the plane: two perpendicular numbered lines give every point coordinates; the Pythagorean Theorem becomes the Distance Formula; a line's direction becomes a number, its slope; parallel lines have equal slopes and perpendicular lines slopes that multiply to −1; the midpoint of a segment averages its ends' coordinates; and coordinates with letters prove theorems by algebra. This is the source's last chapter; its summary and review is not a lesson, and the course ends with 17.6 (D29).

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `17-1-coordinate-systems` | Coordinate Systems | 1 + 29 |
| `17-2-the-distance-formula` | The Distance Formula | 1 + 28 |
| `17-3-slope` | Slope | 1 + 26 |
| `17-4-parallel-and-perpendicular-lines` | Parallel and Perpendicular Lines | 1 + 33 |
| `17-5-the-midpoint-formula` | The Midpoint Formula | 1 + 31 |
| `17-6-coordinate-proofs` | Coordinate Proofs | 1 + 30 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Numbers we chose (coordinates of figures whose numbers are lost, the shapes of stand-ins) are listed with each lesson's *World* and in the Decisions. Each lesson's *From the source* names the line of its brief each borrowed item comes from (`l.N`; for 17.6, whose text sits at the end of the 17.5 brief, `l5.N` and `l6.N`).

**Gaps in the source copy, and what we did (details in section 5).**
- 17.1: the map has no figure (the text only mentions maps), so the hook uses a plain map sheet with one spot (D5). The figure of book exercises is lost; those problems are not used.
- 17.2: the free-throw figure's labels (7 ft, 10 ft, 15 ft) survive at the end of the 17.1 brief and are used.
- 17.3: the photograph of the plane is replaced by our stand-in (D12). The numerators of the two example slopes are lost; we chose 3/4 and −2/5 to fit the surviving denominators and signs (D13). the exercises and the the exercises figure are lost and not used.
- 17.4: the runner drawings are replaced by our stick figure, built to have the stated slopes 4/5, 4/5 and −5/4, which we read from the damaged text (D17). the exercises is lost and not used.
- 17.5: the photograph of the walker is replaced by our stand-in (D21). The figure of book exercises is lost; those problems are not used.
- 17.6: the portrait is not drawn; the first page of the 1637 work is replaced by our stand-in page (D26).
No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (already in `lessons/shared/quotes.json` under the six folder names), the chapter review.

## 2. Rules every Chapter 17 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat`**, the shared opening quote; it is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets the lesson's state object `S` and starts on a black stage.
- Order of the story: the source's own everyday **HOOK**; a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth); the picture first, the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only where the lesson takes back something it drew, said or assumed (17.3, 17.4, 17.5; none in 17.1, 17.2, 17.6: D23); one **YOUR TURN** whose tempting wrong answer gets its own explanation beat; **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last) that states on screen what to keep; the **TEASER** (17.6's closes the chapter, D29). No title cards or section headings inside a lesson; the page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide. This plan gives *Screen*, *Learn* and *Teach* for every beat; the builder writes *Ask*/*Answer* from them, as Chapters 4–10 do (Ask = the beat's question, or for narration the question its caption answers; Answer = what the beat shows, with its reason; for guesses, the right choice and the reason from *After*).
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose reason differs, the right one first. A teach line after a reveal is *Teach after* (when not given, the beat's own *Teach* stays).
- **Held guesses** (answered early, judged later; the Chapter 3 pattern: the pick lives in `S`/`ctx.store`, `ctx.ask` returns it on a rebuild, the judging beat rebuilds the widget, calls `setDraft(saved)`, `lock`, then `reveal`): 17.1 `how-many` (judged in `two-numbers`, D7), 17.2 `throw-guess`, 17.3 `steep-guess`, 17.5 `halfway-guess`, 17.6 `proof-guess` (judged in `resolve`; D30). At the held beat itself the yellow pick stays in its box and nothing is revealed; its after-caption says the guess is saved.
- Explore beats lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray counter ("tries: 1 of 3"), and on a rebuild restore the explored state from `ctx.store` (`handle.setDraft(saved)`, then `lock`).
- Files per lesson, as in Chapters 5–10: `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`. `lesson.config.json` does not list `ch17.js`: `build.mjs` loads it for every lesson and guide (section 4).

### 2.2 Notation and names

- **Coordinates** are written `(3, 4)` with a comma and a space, the x-coordinate first; negative numbers with a true minus (−5). A named point carries its coordinates after its name: A(3, 4). In KaTeX: `A(3,\ 4)` (`CH17.pairTex`).
- **Subscripts** name which point a coordinate belongs to: P₁(x₁, y₁), read "P one", "x one". They are introduced in 17.2 `subscripts` and used in 17.2–17.6. In KaTeX: `P_1`, `x_1`; each is one token for `tint`.
- **Slope** is the word in 17.3 until `m-name`, then the letter m; two lines' slopes are m₁ and m₂ (17.4); the slope of a named segment is `m_{MN}` (17.6). "Undefined" is the word for a vertical line's slope. "Nonvertical" is introduced in 17.3 `confess` ("not vertical").
- "Iff" is used on cards as the course has since its definitions lesson; captions say "exactly when" or spell out both directions.
- Quadrants are numbered with Roman numerals I, II, III, IV, explained where they appear (17.1 `quadrants`).
- "A.S.A." keeps its periods; "AAS" and "SSS" are written as the course writes them (the AAS Congruence Theorem).
- Square roots stay in simple radical form (2√13, 3√26) where the lesson shows exact values; decimals that are approximate say "about" or use ≈.
- Units in words in captions ("feet", "meters"); figure labels use "ft" and "m".
- **Names.** Numbers never appear. Each statement gets one name, given where it first appears (the name in the caption, the statement on a `CH10.card`), and used unchanged afterward. Card texts are our wording (they share no run of 7 words with the source):

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| Coordinates | A point's x-coordinate is the number at the foot of the perpendicular dropped from it to the x-axis; its y-coordinate is the number at its foot on the y-axis. We write them $(x, y)$, x first. | 17.1 |
| The Distance Formula | For any two points $P_1(x_1, y_1)$ and $P_2(x_2, y_2)$: $P_1P_2 = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. | 17.2 (the source's name) |
| Slope | Pick two points on a line. Going from the left one to the right one, the run is the distance across and the rise the distance up (negative if the line goes down). The slope is $\frac{\text{rise}}{\text{run}}$, and every line's direction gets a number. | 17.3 (rewritten in `confess`: "every nonvertical line's direction") |
| Parallel Slopes Theorem | Two lines that aren't vertical are parallel iff they have the same slope: $m_1 = m_2$. | 17.4 (ours, D4) |
| Perpendicular Slopes Theorem | Two lines that aren't vertical are perpendicular iff their slopes multiply to −1: $m_1\,m_2 = -1$. | 17.4 (ours, D4) |
| The Midpoint Formula | The midpoint of the segment from $P_1(x_1, y_1)$ to $P_2(x_2, y_2)$ is $\left(\frac{x_1 + x_2}{2}, \frac{y_1 + y_2}{2}\right)$. | 17.5 (the source's name) |

- Words named in captions, not on cards: coordinate, one-dimensional and two-dimensional coordinate system, axes, x-axis, y-axis, origin (O), quadrant (17.1); run, rise, undefined (17.3); average (17.5); coordinate proof (17.6).
- Earlier results keep the names earlier chapters give them and are recalled by their idea, never by a lesson number: the Ruler Postulate (coordinates on a line; distance = absolute value of the difference), the Pythagorean Theorem (c² = a² + b²), the square roots property ("the root that isn't negative"), the substitution property, the Parallelogram Sides Property ("opposite sides of a parallelogram are equal"), the Parallelogram Diagonals Property ("the diagonals of a parallelogram bisect each other"), the Rectangle Diagonals Theorem, the Midsegment Theorem, the Corresponding Angles Property, A.S.A., the AAS Congruence Theorem, the A.A. Similarity Theorem, the Altitude Mean Corollary ("in a right triangle, the altitude to the hypotenuse is the geometric mean of the hypotenuse's two pieces"), the Triangle Inequality Theorem, the Semicircle Corollary (17.6 teaser and guide only), geometric mean, perpendicular ⊥, parallel ∥.

### 2.3 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF`; muted `#888888` (grids, tick numbers, dashed perpendiculars before they are colored, notes, counters, stand-in notes); the learner's guess `#FFFF00`; revealed truth `#58C4DD`; right `#83C167` and wrong `#FC6255` only on ✓ and ✗. Axes are white; points and their names stay white in figures and in captions.

Chapter conventions (each lesson's table says what holds each color; a quantity keeps its color for the whole lesson; a color may carry another quantity only in a scene where its first one is absent, and the tables list every such case):

| Color | Role in the chapter |
| --- | --- |
| gold `#F0AC5F` | **across**: x-coordinates, horizontal lengths, the run, x₂ − x₁, the letter x; the length a along the x-axis (17.6) |
| pink `#EE8FC6` | **up**: y-coordinates, vertical lengths, the rise, y₂ − y₁, the letter y; the height (b in the rectangle, c in the triangle and parallelogram, 17.6) |
| teal `#5CD0B3` | **the result being found**: a distance (17.1's 5, 17.2's AB and P₁P₂, 17.6's diagonals), a slope (17.3; m₁ in 17.4; m_MN in 17.6), a midpoint's coordinates (17.5, 17.6) |
| lavender `#C08CE8` | the **second slope** m₂ (17.4); b as the top vertex's offset (17.6, in scenes without the rectangle) |
| periwinkle `#8C93F5` (captions say "violet") | **equal pieces**: ∠1 = ∠2 and, in another scene, KH (17.4); the halves P₁M = MP₂ (17.5) |

Two measures shown equal share a color (QR = TU both gold; PR = SU both pink). Fills are 0.15 opacity unless a beat says otherwise. The learner's yellow and the truth blue are used only by guess widgets and their reveals.

### 2.4 Judging (as the pilot and Chapters 1–10)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Readouts (`CH10.readout`) show in both modes; they are measurements, never verdicts (no green, no red; a blue frame may mark "this one").
- Point guesses (`CH8.pointGuess`, 17.1 `plot-b`) snap to whole numbers and are judged exactly (tolerance 0.3). The number-line marker (17.2 `throw-guess`) is judged with tolerance 1 foot.

### 2.5 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a reason.
- Teach directions: one line at 1093 px (at most two on phones), **at most 55 characters**, directions or a neutral label only.
- Option texts at most 40 characters; `CH10.card` names at most 48 characters, texts at most 240.
- Directions name the object and the action and describe a control by its look ("Drag the white dot at C", "Tap one of the three boxes below", "Tap the grid where you think B is").
- Captions are written here in Unicode for reading; the builder writes formulas in KaTeX (`$P_1(x_1,\ y_1)$`, `$\sqrt{234}$`, `$m_1\,m_2 = -1$`).

### 2.6 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (`W.options`, `CH10.eqs`, `CH10.readout`, `CH10.card`, `CH8.list`) return insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`).
- `CH10.eqs` sits beside the figure on a wide stage and above it on a narrow one (at most 4 lines on a phone; older lines fade). Gray source notes (`eqs.note`) count as lines.
- Tall planes (17.4's your turn, 17.5's wire) fit by height on wide stages; the equations and readouts go to the right. No figure needs stacking; 17.6 `idea` puts the earlier rectangle beside the page on wide stages and below it on narrow ones.
- Tick numbers shrink to 13 px on stages narrower than 700 px (`CH17.plane` does this); where a plane's numbers would crowd on a phone, the lesson's *World* gives a coarser step.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Takeaway lists are `CH8.list`, measured and stacked.

### 2.7 Drawings and words

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing; regions fill after their outline is drawn.
- **Stand-ins.** The source's photographs and artwork are never redrawn. Each is replaced by our own simple sketch, with a gray note on screen that names the original: the airplane (17.3, "our sketch; the original is a photograph of a VSTOL plane"), the runner (17.4, "our stick figure; the originals were computer drawings made from high-speed photos of runners"), the tightrope walker (17.5, "our sketch; the original is a photograph of Steve McPeak on the wire"), the first page of the 1637 work (17.6, "our stand-in for the first page of Descartes's 1637 work"), and the free-throw drawing (17.2, "a stand-in sketch of a free throw"). The map of 17.1 is a plain sheet with one spot (no original figure exists, D5). No person's likeness is drawn.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- No proofs beyond what the source lesson does: 17.2 proves the Distance Formula; 17.4 proves one direction of each slope theorem (the confession says so); 17.5 proves the Midpoint Formula (one line, then the plane; the y-half "the same way"); 17.6 proves the Rectangle Diagonals Theorem and the parallel half of the Midsegment Theorem by coordinates. 17.1 and 17.3 prove nothing (17.3 gives one reason in a caption, D14).
- US spelling everywhere a person reads (color, gray, center, meter).

### 2.8 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, with the brief line each comes from, and what it leaves out.
- **Arc**: hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors** and **World** (coordinates the builder cannot derive; world units = plane units, y up).
- **Habits**: (a) every construction or proof trick as need → idea → do beats; (b) the tint list; (c) every equation rewrite shown with `TransformMatchingTex` (TMT), what moves and where substituted symbols fly from (`extra`); (d) every live or morphing figure, what the learner moves and which measures update.
- **Beats**: number, id, kind (scene, reveal, guess, explore) and marker. *Screen*, *Learn*, *Teach*; guess beats add *Do* (widget and ids), *Check* (right and wrong walkthrough actions) and *After*; explore beats add *Do*, *Done* and the caption after done.
- **Interactions** table for `check.config.mjs`, then the **Teacher's guide** (big idea and time, concepts and how covered, examples, where students go wrong, background for the teacher).
- Checker selectors: `W.options` `[data-opt="<id>"]`; handles `h.drag(from, to)` in world coordinates from the handle's position (also reachable as `[data-handle="<id>"]`); `CH8.pointGuess` and the number-line marker `h.tapWorld([x, y])`. An explore's wrong action falls back to its right one.

---


## 3. The lessons

### 3.1 `17-1-coordinate-systems`: Coordinate Systems

**From the source** (each line of the brief named as `l.N`).
- The opening: one way to say where a place is on a map is with coordinates; books on reading and making maps start with coordinate systems; coordinates are the base of a branch of mathematics called coordinate, or analytic, geometry. Used as the HOOK: a plain map sheet with one marked spot (D5).
- The Ruler Postulate recalled: a line's points numbered so every point has one coordinate and every number one point, and the distance between two points is the absolute value of the difference of their coordinates; such a line is a one-dimensional coordinate system; the figure numbers a line from −5 to 5. Used in `ruler`, `line-dist`, `abs`, `one-dim`; the points −2 and 3 are ours (a measurement on the source's own line).
- Two perpendicular numbered lines become the axes of a two-dimensional coordinate system, labeled x and y; they cross at 0 on each, the origin, labeled O; they split the plane into four quadrants numbered with Roman numerals. Used in `y-axis`, `axes`, `origin`, `quadrants`.
- Two numbers are needed; they are found by drawing perpendiculars from the point to the axes; the figures show A(3, 4) and B(−5, 2). Used in `drop-x`, `drop-y`, `two-numbers`, `plot-b`, `which-quadrant`; the map's spot is A.
- The definitions of x-coordinate and y-coordinate (the coordinate of the foot of the perpendicular to that axis) and the way coordinates are written, (x, y), x first. Used in `coords-def`, `write`, `order`.
- Book exercises and their worked example: a point whose x-coordinate is 0 lies on the y-axis. The worked example is `on-axis`; a book exercise (a point whose y-coordinate is 0) is the YOUR TURN.
- Left out: book exercises (their figure is lost), the three-dimensional solid of book exercises (to the guide), the connect-the-dots picture of the exercises (to the guide, D6).

**Arc.**
- Hook: how do you say exactly where a spot on a map is (beats 2–3; the guess "how many numbers?" is held). The held guess is judged in `two-numbers` (17), as soon as the lesson has found the answer; the hook is resolved in `resolve` (28): lay axes on the map and the spot is (3, 4).
- Confession: none (nothing is taken back; D23).
- Your turn (`your-turn`, 26): where is a point whose y-coordinate is 0? Tempting wrong answer: "on the y-axis", matching the letter. Explained in `your-turn-why` (27): the y-coordinate is a height, and height 0 is the x-axis.
- Takeaway (29); teaser (30): a basketball free throw, next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| x-coordinates: the foot on the x-axis and its number (3, −5), the letter x in captions and on the coordinates card, x readouts | gold |
| y-coordinates: the foot on the y-axis and its number (4, 2), the letter y, y readouts | pink |
| the distance 5 on the number line (`line-dist`, `abs`) | teal |
| points (the map spot A, B, P), their names, the axes, the number line | white |
| tick numbers, the grid, quadrant numerals, the map sheet, perpendiculars before they are colored | gray |

The two perpendiculars from a point are drawn dashed in the color of the coordinate they give (gold to the x-axis, pink to the y-axis). The learner's yellow and the truth blue appear only on guesses.

**World** (world units = plane units, y up; `CH17.plane` puts plane coordinates at world coordinates).
- Map (`map`, `how-many`, `resolve`): the sheet is the rectangle (−6, −5)–(6, 5), gray outline 2 px, gray fill 0.08, with one fold line across the middle (gray, 1 px, dashed). The spot: a white dot r 6 inside a white ring r 12 at (3, 4). Box (−6.6, −5.6)–(6.6, 5.6). In `ruler`…`one-dim` the sheet sits at opacity 0.2; from `spot-above` it is gone and only the spot (as a plain white dot) is kept.
- Number line (`ruler`…`enough`): `NL.line` y 0, span [−5, 5], unit 1, ticks every 1, numbers every 1. `line-dist` dots at −2 and 3; teal brace above, label 5. Box (−6, −1.4)–(6, 5).
- `slide-spot`: a `CH10.handle` at (3, 4) with `project` x = 3 and bounds y ∈ [−4.5, 4.5], snap 0.5; its gold dashed perpendicular to the line and the gold foot (3, 0) follow live.
- Plane (`y-axis`…`your-turn-why`, `resolve`): `CH17.plane` x [−6, 6], y [−6, 6], ticks and numbers every 1 (13 px on phones), grid every 1 (gray 0.25) from `drop-x`, names x and y, O. Box (−6.8, −6.6)–(6.8, 6.6). A (3, 4), B (−5, 2), the second point in `order` (4, 3).
- `signs`: a `CH10.handle` P starting at (2, 3), bounds [−5.5, −5.5, 5.5, 5.5], snap 1; A and B fade to gray 0.3 while it is on stage.
- `on-axis`: the point (3, −2) slides left to (0, −2) in 1.6 s; its gold foot slides into O.
- `your-turn-why`: the points (−4, 3), (2, −1), (5, 2) slide straight to (−4, 0), (2, 0), (5, 0); their pink feet slide into O.
- Teaser: the free-throw sketch of 17.2 at 0.6 scale, box (−2, −1)–(18, 13).
- Narrow stages: the plane is square and fits; the HUD goes on top (`CH10.readout`, `CH10.card` place 'auto').

**Habits.**
- (a) Need → idea → do. The second axis: `enough` and `slide-spot` (need: one number can't tell heights apart) → `need-second` (idea: a second numbered line at right angles) → `y-axis` (do). Finding coordinates by perpendiculars is shown, not constructed: `spot-above`, `drop-x`, `drop-y`.
- (b) Tint list (whole KaTeX tokens only): `['x', gold, 'axes'…'takeaway']`, `['y', pink, 'axes'…'takeaway']`, `['3', gold, 'spot-above'…'order']`, `['4', pink, 'drop-y'…'order']`, `['−5', gold, 'plot-b'…'which-quadrant']`, `['2', pink, 'plot-b'…'which-quadrant']`, `['5', teal, 'line-dist'…'abs']`. Point names (A, B, P, O) stay white; Roman numerals stay white. At most 3 tinted symbols per caption (`coords-def` tints only x and y).
- (c) TMT steps (`CH10.eqs`, one per beat, 1–1.2 s):
  - `abs`: `|3 - (-2)|` → `5`; the bars and the `−(−2)` fade as 3 and 2 merge into the teal 5 (3 changing symbols).
  - `write`: `(\ ,\ )` → `A(3,\ 4)`; the gold 3 flies from the x-foot's label and the pink 4 from the y-foot's label (`extra`: both foot labels), 1.2 s.
  - `order`: `(3,\ 4)` → `(4,\ 3)`; the two numbers swap places (`key` on each), 1 s.
- (d) Live and morphing figures (one claim each):
  - `slide-spot` (live; claim: one number can't tell heights apart): the learner drags the spot up and down the line x = 3; the readout shows the foot, always 3.
  - `y-axis` (morph; claim: the second numbered line is the first one turned a quarter turn): `plane.swingY` turns a copy of the x-axis 90° about O.
  - `signs` (live; claim: the signs of the two coordinates tell the quadrant): the learner drags P anywhere; the readout shows x (gold), y (pink) and the quadrant (white: I, II, III, IV, or "on an axis"). Drags are limited to the box and snap to whole numbers.
  - `on-axis` (morph; claim: x-coordinate 0 puts a point on the y-axis): the point slides until its x readout reaches 0.
  - `your-turn-why` (morph; claim: y-coordinate 0 puts a point on the x-axis): three points drop to y = 0.

**Beats.**

**2 · `map`** · scene · HOOK
- Screen: the map sheet draws on (outline, then the fold); the spot pops in with its ring.
- Learn: "Books on reading maps usually begin with one idea: coordinates, a way to say exactly where a place is. Here's a map with one spot marked."
- Teach: "Watch the map and its marked spot appear."

**3 · `how-many`** · guess · held
- Screen: the map stays; three boxes below.
- Learn: "Suppose you had to tell a friend exactly where the spot is, using only numbers. How many numbers would it take on a flat sheet?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `n1` "One number", `n2` "Two numbers", `n3` "Three numbers". The pick is saved (`ctx.store`) and judged in `two-numbers`.
- Check: right `n2`; wrong `n1`.
- After (any pick): "Your guess is saved. We'll build the tool for the job and check your guess along the way."

**4 · `ruler`** · scene
- Screen: the map fades to 0.2; the number line draws on from 0 outward, ticks and numbers staggered.
- Learn: "Start with one line. The Ruler Postulate numbers its points: each point gets one number, its coordinate, and each number one point."
- Teach: "Watch the numbered line draw on."

**5 · `line-dist`** · guess
- Screen: white dots at −2 and 3; a gray "?" between them.
- Learn: "How far apart are the points at −2 and 3?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `d5` "5", `d1` "1", `dm5` "−5".
- Check: right `d5`; wrong `d1`.
- After (right `d5`): "Right: 2 steps from −2 to 0, then 3 more to 3. Five steps in all."
- After (`d1`): "1 is 3 − 2, which forgets that −2 is left of 0. Count the steps: 2 to reach 0, then 3 more, 5 in all."
- After (`dm5`): "A distance is never negative. Counting the steps from −2 to 3 gives 5."

**6 · `abs`** · reveal
- Screen: the teal brace and 5 over the gap; the equation line writes, then the TMT to 5.
- Learn: "The Ruler Postulate says it in one rule: the distance is the absolute value of the difference of the coordinates. |3 − (−2)| = 5."
- Teach: "Watch the difference turn into 5."

**7 · `one-dim`** · scene
- Screen: the gray words "one direction" with a two-headed arrow along the line.
- Learn: "A line numbered this way is a one-dimensional coordinate system: it runs in one direction, so one number names each of its points."
- Teach: "Read the name under the line."

**8 · `spot-above`** · scene
- Screen: the map spot (plain white dot) at (3, 4) above the line; a gold dashed perpendicular drops from it; its foot and the number 3 turn gold.
- Learn: "Now a spot off the line, like our map spot. Drop a perpendicular from it to the line. The foot lands at 3."
- Teach: "Watch the dashed line drop to the number line."

**9 · `enough`** · guess
- Learn: "Does the single number 3 tell us exactly where the spot is?"
- Teach: "Tap Yes or No below."
- Do: `W.options` `yes` "Yes, 3 pins it down", `no` "No, other spots give 3 too".
- Check: right `no`; wrong `yes`.
- After (right `no`): "Right: every spot straight above or below that foot drops to 3 as well. One number can't tell them apart."
- After (`yes`): "Not quite: every spot straight above or below the foot also drops to 3. Try it in the next step."

**10 · `slide-spot`** · explore
- Screen: the spot becomes a white handle on a gray guide line x = 3; a readout "foot = 3" (gold).
- Learn: "Drag the spot up and down, even below the line. Watch where its foot lands."
- Teach: "Drag the white dot up and down."
- Do: `CH10.handle` `spot` (project x = 3, y ∈ [−4.5, 4.5], snap 0.5); `CH10.readout` row `foot` (gold, value 3).
- Done: three releases at different heights, at least one below the line (gray counter "heights: 1 of 3").
- After (done): "Every height gives the same foot, 3. One number tells where along the line, but nothing about how high."

**11 · `need-second`** · guess
- Learn: "We need a second number that measures the height. What could give it to us?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `perp` "A second numbered line, at right angles", `same` "A second line on top of the first", `long` "A longer first line".
- Check: right `perp`; wrong `same`.
- After (right `perp`): "Right: a numbered line pointing straight up catches the height, as the first line catches the left-right place."
- After (`same`): "A line on top of the first gives the same 3 again. The second line has to point a new way: straight up."
- After (`long`): "A longer line still gives only 3. The height needs a line that points another way: straight up."

**12 · `y-axis`** · scene
- Screen: `plane.swingY`: a copy of the number line turns a quarter turn about its 0; its numbers stay upright; a right-angle mark at 0.
- Learn: "Here it is: a copy of the numbered line, turned a quarter turn about its 0. The two lines are perpendicular and cross at 0 on each."
- Teach: "Watch the copy turn up into place."

**13 · `axes`** · scene
- Screen: the names x (right end) and y (top end) write on; the arrowheads flash.
- Learn: "These two lines are the axes: the flat one is the x-axis, the upright one the y-axis. Together they make a two-dimensional coordinate system."
- Teach: "Find the names x and y at the ends."

**14 · `origin`** · scene
- Screen: O writes at the crossing; a soft white pulse there.
- Learn: "The point where the axes cross, 0 on both, gets the letter O. It's called the origin: everything is measured from it."
- Teach: "Find the letter O where the axes cross."

**15 · `drop-x`** · scene
- Screen: the gray grid fades in; the spot A at (3, 4); its gold dashed perpendicular to the x-axis and the gold foot 3.
- Learn: "Back to the spot. Drop a perpendicular to the x-axis, just as before: its foot is at 3."
- Teach: "Watch the gold dashed line drop to the x-axis."

**16 · `drop-y`** · guess
- Screen: a gray dashed line starts from the spot toward the y-axis and stops halfway.
- Learn: "Now drop a perpendicular from the spot to the y-axis. Where will its foot land?"
- Teach: "Tap one of the three numbers below."
- Do: `W.options` `y4` "4", `y3` "3", `y7` "7".
- Check: right `y4`; wrong `y3`.
- After (right `y4`): "Right: the pink foot lands at 4, the spot's height above the x-axis."
- After (`y3`): "3 is the foot on the x-axis. The foot on the y-axis shows the height: 4."
- After (`y7`): "7 is 3 + 4, but the feet aren't added. The foot on the y-axis lands at the height: 4."

**17 · `two-numbers`** · reveal (judges `how-many`)
- Screen: the `how-many` boxes come back with the saved yellow pick; "Two numbers" framed blue; ✓ if right. The two feet pulse gold and pink.
- Learn: "So a spot on a flat sheet takes exactly two numbers, 3 and 4: one from each axis. Compare with your guess from the start."
- Teach: "Compare your guess with the blue answer."

**18 · `coords-def`** · scene
- Screen: `CH10.card` "Coordinates" (text in 2.2).
- Learn: "The two numbers get names. A point's x-coordinate is the number at its foot on the x-axis; its y-coordinate, the number at its foot on the y-axis."
- Teach: "Read the card."

**19 · `write`** · scene
- Screen: the TMT of `write` beside the spot: `A(3, 4)`.
- Learn: "We write them in parentheses with a comma between, the x-coordinate always first. Our spot is the point A(3, 4)."
- Teach: "Watch 3 and 4 fly into place."

**20 · `order`** · guess
- Screen: a second label `(4, 3)` (the TMT of `order` runs on a copy); "?" beside it.
- Learn: "Is the point (4, 3) the same point as (3, 4)?"
- Teach: "Tap Yes or No below."
- Do: `W.options` `diff` "No, a different point", `same` "Yes, same two numbers".
- Check: right `diff`; wrong `same`.
- After (right `diff`): "Right: (4, 3) is 4 across and 3 up, a different spot. That's why the x-coordinate always comes first." (A blue dot appears at (4, 3).)
- After (`same`): "Same numbers, different order, different place: (4, 3) is 4 across and 3 up. The order carries meaning." (A blue dot appears at (4, 3).)

**21 · `plot-b`** · guess
- Screen: the second point fades; the label "B(−5, 2)" sits at the top left of the stage.
- Learn: "Negative numbers work too: left of O and below O. Where is B(−5, 2)? Tap your guess on the grid."
- Teach: "Tap the grid where you think B is."
- Do: `CH8.pointGuess` `b` (bounds [−6, −6, 6, 6], snap 1); reveal `(−5, 2)` with tolerance 0.3.
- Check: right `h.tapWorld([-5, 2])`; wrong `h.tapWorld([2, -5])`.
- After (right): "Right: 5 to the left of O, then 2 up. A negative x-coordinate means left of the y-axis."
- After (the swapped spot (2, −5)): "That's (2, −5), the numbers swapped. B's x-coordinate comes first: 5 to the left of O, then 2 up."
- After (any other spot): "B is 5 to the left of O, since its x-coordinate is −5, and 2 up. Drop its perpendiculars to check: −5 and 2."

**22 · `quadrants`** · scene
- Screen: the four regions flash in turn (gray fill 0.12); I, II, III, IV write on, counterclockwise from the upper right.
- Learn: "The axes cut the plane into four quadrants, numbered counterclockwise from the upper right in Roman numerals: I, II, III, IV, for 1 to 4."
- Teach: "Watch the four quadrants light up in order."

**23 · `which-quadrant`** · guess
- Screen: B and its two feet stay.
- Learn: "Which quadrant is B(−5, 2) in?"
- Teach: "Tap I, II, III or IV below."
- Do: `W.options` `q1` "I", `q2` "II", `q3` "III", `q4` "IV".
- Check: right `q2`; wrong `q1`.
- After (right `q2`): "Right: B is left of the y-axis and above the x-axis: the upper left, quadrant II."
- After (`q1`): "I is the upper right, where both numbers are positive. B's x-coordinate is negative, so it's in II."
- After (`q3`): "III is the lower left. B is above the x-axis, since its y-coordinate is 2: quadrant II."
- After (`q4`): "IV is the lower right. B is left and up: quadrant II."

**24 · `signs`** · explore
- Screen: A and B fade to gray; the handle P at (2, 3) with its two dashed perpendiculars; readout rows x (gold), y (pink), quadrant (white).
- Learn: "Drag the white dot P into every quadrant. Watch the signs of its two coordinates as it moves."
- Teach: "Drag the white dot into each of the four quadrants."
- Do: `CH10.handle` `p` (bounds [−5.5, −5.5, 5.5, 5.5], snap 1); `plane.drops(p, { to: 'both', values: true })`; `CH10.readout` rows `x`, `y`, `quad` (value `CH17.quadrant`).
- Done: releases in all four quadrants (gray counter "quadrants: 1 of 4").
- After (done): "Each quadrant had its own pair of signs. The signs alone tell you where a point is."

**25 · `on-axis`** · scene
- Screen: a small gray sign chart writes in the corners: I (+, +), II (−, +), III (−, −), IV (+, −). Then the point (3, −2) slides left until its gold readout reads 0 and it sits on the y-axis.
- Learn: "And a point whose x-coordinate is 0? It's neither left nor right of the y-axis, so it lies on the y-axis itself."
- Teach: "Watch the point slide onto the y-axis."

**26 · `your-turn`** · guess · YOUR TURN
- Screen: the plane alone; the words "y-coordinate = 0" (y pink) at the top.
- Learn: "Your turn. Where is a point whose y-coordinate is 0?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `xaxis` "On the x-axis", `yaxis` "On the y-axis", `origin` "At the origin O", `q1` "In quadrant I"; reveal with `markWrong: true`.
- Check: right `xaxis`; wrong `yaxis`.
- After (right `xaxis`): "Right: a y-coordinate of 0 means no height at all, so the point sits on the x-axis, like (2, 0) or (−4, 0)."
- After (`yaxis`): "Tempting, but no. The next step shows why."
- After (`origin`): "Only (0, 0) is at the origin; that needs both coordinates 0. With just y = 0, the point is on the x-axis."
- After (`q1`): "Points in quadrant I have both coordinates positive. A y-coordinate of 0 isn't positive: the point is on the x-axis."

**27 · `your-turn-why`** · reveal
- Screen: the three points drop to the x-axis; their pink readouts count down to 0.
- Learn: "The y-axis is tempting because the letters match. But the y-coordinate is a height, and height 0 is the x-axis itself."
- Teach: "Watch each point drop to height 0."

**28 · `resolve`** · scene · HOOK RESOLVED
- Screen: the map sheet fades back in under the axes; the spot A(3, 4) with its two feet; the label writes beside it.
- Learn: "Back to the map: lay a pair of axes on it and the spot gets two numbers, (3, 4). That's what map coordinates do, and what this chapter builds on."
- Teach: "Watch the axes settle onto the map."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, three items: "Two numbered lines at right angles, the x-axis and the y-axis, cross at the origin O." / "A point's coordinates (x, y) are where its perpendiculars meet the axes; x comes first." / "The signs of x and y tell the quadrant; a coordinate of 0 puts the point on an axis."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."

**30 · `teaser`** · scene · TEASER
- Screen: the free-throw sketch (17.2's) draws on small; a gray dashed segment from the ball to the hoop with "?".
- Learn: "Next: a basketball free throw. How far is the ball from the basket when it leaves the player's hands? Coordinates will measure it."
- Teach: "Next: The Distance Formula"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `how-many` | options (held) | `[data-opt="n2"]` | `[data-opt="n1"]` |
| `line-dist` | options | `[data-opt="d5"]` | `[data-opt="d1"]` |
| `enough` | options | `[data-opt="no"]` | `[data-opt="yes"]` |
| `slide-spot` | explore | `h.drag([3,4],[3,1])`, `h.drag([3,1],[3,-3])`, `h.drag([3,-3],[3,2.5])` | none |
| `need-second` | options | `[data-opt="perp"]` | `[data-opt="same"]` |
| `drop-y` | options | `[data-opt="y4"]` | `[data-opt="y3"]` |
| `order` | options | `[data-opt="diff"]` | `[data-opt="same"]` |
| `plot-b` | point guess | `h.tapWorld([-5,2])` | `h.tapWorld([2,-5])` |
| `which-quadrant` | options | `[data-opt="q2"]` | `[data-opt="q1"]` |
| `signs` | explore | `h.drag([2,3],[-3,4])`, `h.drag([-3,4],[-3,-2])`, `h.drag([-3,-2],[2,-3])`, `h.drag([2,-3],[4,1])` | none |
| `your-turn` | options | `[data-opt="xaxis"]` | `[data-opt="yaxis"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): two numbered lines at right angles give every point of the plane two numbers, its coordinates, read off by dropping perpendiculars to the axes.
- Concepts and how they're covered:
  - The Ruler Postulate and distance on one line: `ruler`, `line-dist`, `abs`, `one-dim`.
  - Why one number can't place a point of the plane: `spot-above`, `enough`, `slide-spot`.
  - Axes, the two-dimensional coordinate system, the origin: `need-second`, `y-axis`, `axes`, `origin`.
  - x- and y-coordinates as feet of perpendiculars; writing (x, y), x first: `drop-x`, `drop-y`, `two-numbers`, `coords-def`, `write`, `order`.
  - Negative coordinates and quadrants: `plot-b`, `quadrants`, `which-quadrant`, `signs`.
  - Points on the axes: `on-axis`, `your-turn`, `your-turn-why`.
- Examples: the map spot A(3, 4); B(−5, 2); the distance from −2 to 3; (4, 3) against (3, 4); a point with x-coordinate 0; a point with y-coordinate 0.
- Where students go wrong:
  - Writing the coordinates in the wrong order, or plotting (−5, 2) as (2, −5).
  - Reading a distance on the number line as a plain difference without the absolute value (3 − 2 = 1 for −2 and 3).
  - Numbering the quadrants clockwise, or starting from the wrong corner.
  - Putting a point with y-coordinate 0 on the y-axis, matching the letters.
- Background:
  - Coordinates are also called rectangular or Cartesian coordinates, after René Descartes (the last lesson of the chapter is about him).
  - A third axis, the z-axis, perpendicular to both at O, gives a three-dimensional coordinate system; a box with one corner at the origin and one edge along the x-axis from (0, 0, 0) to (3, 0, 0) is a classic first example.
  - Problem to try: draw axes from −10 to 10 (x) and −10 to 15 (y), plot a long list of points and join them in order; the result is a picture. Any list of points joined in order makes such a picture.
  - Map grids that use a letter and a number for each square (like "C4") name squares, not points; coordinates name points exactly.

### 3.2 `17-2-the-distance-formula`: The Distance Formula

**From the source.**
- The opening: when a basketball player takes a free throw, how far is the ball from the basket at the moment it is released? It depends on the player's height; in the figure the ball leaves the hands 7 feet up; the figure, whose labels survive at the end of the 17.1 brief (17.1 ), gives the basket 10 feet up and 15 feet ahead. Used as the HOOK with our own stand-in sketch (D8).
- The method: a coordinate system, with the distance computed from the coordinates by the Pythagorean Theorem.
- The proof: points P₁(x₁, y₁) and P₂(x₂, y₂); lines through them perpendicular to the axes make a right triangle P₁QP₂ and two parallelograms; P₁P₂² = QP₂² + P₁Q² (1); the legs equal their copies on the axes as opposite sides of parallelograms, giving (2); the Ruler Postulate turns the copies into |x₂ − x₁| and |y₂ − y₁|; squaring drops the bars; substitute; take square roots. Used in `general`…`root`, with our letters for the feet (D9).
- The statement, named the Distance Formula. Used in `card`.
- The free throw finished: the origin at the free-throw line, the ball A(0, 7), the basket B(15, 10); AB = √(15² + 3²) = √234, about 15.3 feet. Used in `plane-on`, `legs-court`, `back-court-x`…`resolve`.
- Book exercises: A(−2, 5), B(1, 3), C(7, −1); find AB, BC, AC; do they determine a triangle; explain; plot. The YOUR TURN (points renamed J, K, L, D11).
- Left out (to the guide): book exercises (pairs of points, the triangle with C(0, 6), the circle through B(6, 5), the rectangle and the rhombus), the expressions of 29–32, the 1892 problem of the exercises.

**Arc.**
- Hook: how far is the ball from the basket when released (beats 2–3; held). Resolved in `resolve` (27): √234 ≈ 15.3 feet, judged against the held guess.
- Confession: none (D23).
- Your turn (`your-turn`, 21): J(−2, 5), K(1, 3), L(7, −1) with JK = √13, KL = 2√13, JL = 3√13: do they make a triangle? Tempting wrong answer: "Yes, three points always do." Explained in `your-turn-why` (22): JK + KL = JL, so K lies on JL.
- Takeaway (28); teaser (29): a plane that climbs steeply, next lesson.

**Colors.**

| Quantity | Color |
| --- | --- |
| horizontal lengths: the court's 15 ft leg, QP₂, EF, x₂ − x₁, \|x₂ − x₁\|, 15 − 0 | gold |
| vertical lengths: the court's 3 ft leg, P₁Q, GH, y₂ − y₁, \|y₂ − y₁\|, 10 − 7 | pink |
| the distance being found: AB, P₁P₂, √234, 15.3, the your-turn lengths | teal |
| parallelogram QP₂FE / P₁QHG fills | gold 0.15 / pink 0.15 |
| points, names, the court sketch, the axes | white; dimension lines, ticks, numbers gray |

**World** (world units = plane units, y up).
- Court (`throw`…`legs-court`, `back-court-x`…`resolve`), 1 unit = 1 foot: floor y = 0 from x = −4 to 19. Our stick player stands at x ≈ −0.5 (feet (−1, 0) and (−0.1, 0), hips (−0.5, 3), shoulders (−0.5, 5.2), head r 0.4 at (−0.5, 5.9), both arms up to the ball). Ball: circle r 0.4 at (0, 7). Rim: (14.25, 10)–(15.75, 10), its center B (15, 10); gray net lines down to y = 8.8; backboard x = 16.2 from y = 9.5 to 13; pole (17.2, 0)–(17.2, 12.6) with an arm to the board. Gray dimension lines: "7 ft" at x = −2.2 from 0 to 7, "10 ft" at x = 18.5 from 0 to 10, "15 ft" at y = −0.9 from x = 0 to 15. A gray note at the bottom left: "a stand-in sketch of a free throw". Box (−3, −1.8)–(19.2, 13.4).
- Held guess (`throw-guess`, `resolve`): `NL.line` y −3.2, span [10, 25], at −12, unit 1.2 (10 sits at x = 0, 25 at x = 18), ticks every 1, numbers every 5; `marker` `dist` (range [10, 25], snap 0.5, start 17.5 gray). Box with the line (−3, −4.4)–(19.2, 13.4).
- Plane on the court (`plane-on`…`idea`, `back-court-x`…`resolve`): `CH17.plane` x [−2, 18], y [−1, 13], ticks every 1, numbers every 5, names, O; the sketch drops to opacity 0.5. A (0, 7), B (15, 10). `CH17.legs(A, B, { corner: 'h' })`: corner (15, 7), run 15 gold below, rise 3 pink at the right.
- General figure (`general`…`root`): `CH17.plane` x [−1, 9], y [−1, 7.5], ticks every 1, no numbers. P₁ (2, 6), P₂ (7, 2), Q (2, 2). Feet on the x-axis E (2, 0), F (7, 0); on the y-axis G (0, 6), H (0, 2). Gray dashed lines through P₁ and P₂ perpendicular to both axes. Parallelogram QP₂FE (gold 0.15) and P₁QHG (pink 0.15). Gold brace under EF labeled \|x₂ − x₁\|; pink brace left of GH labeled \|y₂ − y₁\|. Box (−1.8, −1.6)–(9.6, 7.8). On a narrow stage the equations go above.
- `any-pair`: the plane widens to x [−6, 9], y [−5, 7.5], numbers every 2. Handles P₁ (2, 6) and P₂ (7, 2), bounds [−5.5, −4.5, 8.5, 7], snap 1; legs and drops follow live. Box (−6.6, −5.6)–(9.6, 7.8).
- Your turn (`your-turn`, `your-turn-why`): `CH17.plane` x [−4, 9], y [−3, 7], numbers every 1 (13 px on phones). J (−2, 5), K (1, 3), L (7, −1). In `your-turn` only the coordinates and lengths show (HUD), not the points; `your-turn-why` plots them. Box (−4.6, −3.6)–(9.6, 7.6).
- Teaser: an airplane outline climbing from a short runway (17.3's stand-in) at 0.6 scale.

**Habits.**
- (a) Need → idea → do.
  - The formula: `need` (AB is slanted; the Ruler Postulate measures only along one numbered line) → `idea` (the Pythagorean Theorem on a right triangle whose legs run parallel to the axes) → `general`…`root` (do).
  - The legs' copies: `perps` (need: the legs aren't on the axes) → `why-equal` (idea: opposite sides of a parallelogram) → `swap-in` (do).
- (b) Tint list (whole tokens): `['15', gold, 'legs-court'…'idea']` and `['15', gold, 'back-court-x'…'resolve']`, `['3', pink, same two ranges]`, `['x_2 - x_1', gold, 'ruler-legs'…'any-pair']`, `['y_2 - y_1', pink, same]`, `['EF', gold, 'perps'…'ruler-legs']`, `['GH', pink, same]`, `['QP_2', gold, 'perps'…'swap-in']`, `['P_1Q', pink, same]`, `['AB', teal, 'need'…'idea']` and `['AB', teal, 'back-court-x'…'resolve']`, `['P_1P_2', teal, 'pyth-eq'…'any-pair']`, `['\sqrt{234}', teal, 'square-add'…'resolve']`, `['15.3', teal, 'resolve']`. Point names stay white. At most 3 tinted symbols per caption.
- (c) TMT steps (`CH10.eqs`, one per beat):
  - `swap-in`: `P_1P_2^2 = QP_2^2 + P_1Q^2` → `P_1P_2^2 = EF^2 + GH^2`; EF and GH fly from the gray notes `QP_2 = EF` and `P_1Q = GH` (`extra`), 1.2 s.
  - `ruler-legs`: → `P_1P_2^2 = |x_2 - x_1|^2 + |y_2 - y_1|^2`; the two absolute values fly from the brace labels (`extra`), 1.2 s.
  - `bars-go`: → `P_1P_2^2 = (x_2 - x_1)^2 + (y_2 - y_1)^2`; each pair of bars turns into parentheses, 1 s.
  - `root`: → `P_1P_2 = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}`; the ² of P₁P₂ becomes the root sign, 1.2 s.
  - `back-court-x`: → `AB = \sqrt{(15 - 0)^2 + (y_2 - y_1)^2}`; AB replaces P₁P₂, 15 flies from B's label and 0 from A's (`extra`), 1.2 s.
  - `back-court-y`: → `AB = \sqrt{(15 - 0)^2 + (10 - 7)^2}`; 10 from B's label, 7 from A's (`extra`), 1.2 s.
  - `subtract`: → `AB = \sqrt{15^2 + 3^2}`; each difference collapses to its value, 1 s.
  - `square-add`: → `AB = \sqrt{234}`; 15², + and 3² merge into 234 (a gray note "225 + 9" sits under the line), 1.2 s.
  - `resolve`: → `AB \approx 15.3`; the root and 234 turn into 15.3, 1 s.
- (d) Live and morphing figures:
  - `perps` (morph; claim: lines through the two points perpendicular to the axes make a right triangle): the four gray lines grow from P₁ and P₂ to the axes; the right-angle mark draws at Q.
  - `any-pair` (live; claim: the formula works for any two points, in any quadrant, in either order): the learner drags P₁ and P₂; legs, drops and the readout (x₂ − x₁ gold, y₂ − y₁ pink, P₁P₂ teal) follow. Drags limited to the box, snapped to whole numbers.

**Beats.**

**2 · `throw`** · scene · HOOK
- Screen: the court sketch draws on: floor, player, ball, hoop and pole; then the gray dimension lines 7 ft, 10 ft, 15 ft.
- Learn: "A player takes a free throw. The ball leaves the hands 7 feet above the floor; the basket is 10 feet up and 15 feet ahead."
- Teach: "Watch the free-throw sketch draw on."

**3 · `throw-guess`** · guess · held
- Screen: a gray dashed segment from the ball to the rim with "?"; the guess line below the floor.
- Learn: "How far is the ball from the basket, in a straight line, at the moment it's released? Put the yellow marker at your guess."
- Teach: "Tap or drag on the number line below."
- Do: `NL.line(...).marker` `dist`; the pick is saved and judged in `resolve` with tolerance 1.
- Check: right `h.tapWorld([6.6, -3.2])` (15.5 ft); wrong `h.tapWorld([9.6, -3.2])` (18 ft).
- After (any pick): "Saved. Coordinates will find the true distance, and we'll check your guess at the end."

**4 · `plane-on`** · scene
- Screen: the axes settle on the court, O on the floor below the ball; A (0, 7) and B (15, 10) get their labels.
- Learn: "Lay axes on the court, in feet: O on the floor at the free-throw line, right below the ball. The ball is A(0, 7); the basket, B(15, 10)."
- Teach: "Watch the axes settle on the court."

**5 · `need`** · scene
- Screen: AB draws teal and dashed between the ball and the basket; "?" on it.
- Learn: "The distance we want is AB. It's slanted, so the Ruler Postulate can't measure it: that measures only along one numbered line."
- Teach: "Look at the slanted segment AB."

**6 · `legs-court`** · scene
- Screen: `CH17.legs(A, B)`: a gold line across from A and a pink line up to B meet at the corner (15, 7) with a right-angle mark; no lengths yet.
- Learn: "But we can go around: straight across from the ball, then straight up to the basket. The two paths meet at a right angle, at (15, 7)."
- Teach: "Watch the two legs draw from A to B."

**7 · `leg-lengths`** · guess
- Learn: "How long are the two legs?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `l15_3` "15 feet and 3 feet", `l15_10` "15 feet and 10 feet", `l15_17` "15 feet and 17 feet".
- Check: right `l15_3`; wrong `l15_10`.
- After (right `l15_3`): "Right: across, from x = 0 to x = 15, is 15 feet; up, from height 7 to height 10, is 3 feet." (Labels 15 and 3 write on the legs.)
- After (`l15_10`): "10 is the basket's height above the floor. The leg starts at the ball's height, 7, so it's 10 − 7 = 3 feet."
- After (`l15_17`): "17 is 7 + 10. The leg goes from height 7 up to height 10: 10 − 7 = 3 feet."

**8 · `idea`** · guess
- Learn: "We know both legs of a right triangle, and AB is the third side. Which theorem from earlier gives it?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `pyth` "The Pythagorean Theorem", `mid` "The Midsegment Theorem", `ineq` "The Triangle Inequality Theorem".
- Check: right `pyth`; wrong `ineq`.
- After (right `pyth`): "Right: in a right triangle, c² = a² + b². Before computing, let's make the method work for any two points at once."
- After (`ineq`): "That one only says AB is less than 15 + 3. For the exact length: the Pythagorean Theorem, c² = a² + b²."
- After (`mid`): "There's no midpoint here. A right triangle with known legs calls for the Pythagorean Theorem: c² = a² + b²."

**9 · `general`** · scene
- Screen: the court fades; the general plane draws; P₁ and P₂ appear with gray "(?, ?)" tags.
- Learn: "Any two points, then: call them P₁ and P₂. The small 1 and 2 below the letters only say which point is which."
- Teach: "Find the two points P₁ and P₂."

**10 · `subscripts`** · scene
- Screen: the tags become `P_1(x_1, y_1)` and `P_2(x_2, y_2)`; x₁ and x₂ gold, y₁ and y₂ pink.
- Learn: "Their coordinates get the same small numbers: P₁ is (x₁, y₁), read "x one, y one", and P₂ is (x₂, y₂)."
- Teach: "Read the coordinates of each point."

**11 · `perps`** · scene
- Screen: gray dashed lines grow from P₁ and P₂ to both axes; Q, E, F, G, H get names; the right-angle mark draws at Q; P₁P₂ teal.
- Learn: "Draw lines through P₁ and P₂ perpendicular to both axes. They make a right triangle, P₁QP₂, with its right angle at Q."
- Teach: "Watch the dashed lines grow to the axes."

**12 · `pyth-eq`** · scene
- Screen: line (1) writes in `CH10.eqs`: `P_1P_2^2 = QP_2^2 + P_1Q^2`; QP₂ glows gold, P₁Q pink.
- Learn: "By the Pythagorean Theorem, the hypotenuse squared is the sum of the legs squared: P₁P₂² = QP₂² + P₁Q²."
- Teach: "Read the new equation."

**13 · `why-equal`** · guess
- Screen: QP₂FE fills gold, P₁QHG pink; gray notes `QP_2 = EF ?` and `P_1Q = GH ?`.
- Learn: "The legs aren't on the axes, but each has a copy there: QP₂ matches EF, and P₁Q matches GH. Why are they equal?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `para` "Opposite sides of a parallelogram", `isos` "Sides of an isosceles triangle", `mid` "Halves made by a midpoint".
- Check: right `para`; wrong `isos`.
- After (right `para`): "Right: QP₂FE and P₁QHG have both pairs of sides parallel, so they're parallelograms, and opposite sides of a parallelogram are equal."
- After (`isos`): "No triangle here has two equal sides. QP₂FE and P₁QHG are parallelograms, and their opposite sides are equal."
- After (`mid`): "No point here halves anything. QP₂FE and P₁QHG are parallelograms, and their opposite sides are equal."

**14 · `swap-in`** · reveal
- Screen: the notes lose their "?"; the TMT of `swap-in`.
- Learn: "Substitute the copies for the legs: P₁P₂² = EF² + GH². Now both lengths lie on axes, where we can measure them."
- Teach: "Watch EF and GH fly into the equation."

**15 · `ruler-legs`** · reveal
- Screen: the braces and their labels draw under EF and beside GH; the TMT of `ruler-legs`.
- Learn: "On an axis the Ruler Postulate measures: EF = |x₂ − x₁| and GH = |y₂ − y₁|, absolute values of differences."
- Teach: "Watch the braces' labels fly into the equation."

**16 · `bars`** · guess
- Screen: a gray note `|-3|^2 \ ?\ (-3)^2`.
- Learn: "Once squared, do the absolute value bars still matter? Test a negative number: is |−3|² the same as (−3)²?"
- Teach: "Tap Yes or No below."
- Do: `W.options` `same` "Yes, both are 9", `diff` "No, one of them is −9".
- Check: right `same`; wrong `diff`.
- After (right `same`): "Right: |−3|² = 3² = 9 and (−3)² = (−3)(−3) = 9. Squaring makes every number positive, so the bars change nothing."
- After (`diff`): "(−3)² = (−3)(−3) = 9: a negative times a negative is positive. Both are 9, so the bars change nothing."

**17 · `bars-go`** · reveal
- Screen: the TMT of `bars-go`.
- Learn: "So drop the bars: P₁P₂² = (x₂ − x₁)² + (y₂ − y₁)²."
- Teach: "Watch the bars turn into parentheses."

**18 · `root`** · reveal
- Screen: the TMT of `root`.
- Learn: "Last, take square roots of both sides. A distance can't be negative, so it's the root that isn't negative."
- Teach: "Watch the square turn into a root sign."

**19 · `card`** · scene
- Screen: `CH10.card` "The Distance Formula" (text in 2.2).
- Learn: "That's the Distance Formula: subtract the x's, subtract the y's, square both, add, and take the root. It's the Pythagorean Theorem in coordinates."
- Teach: "Read the card."

**20 · `any-pair`** · explore
- Screen: the plane widens; P₁ and P₂ become white handles; readout rows P₁, P₂ (white), x₂ − x₁ (gold), y₂ − y₁ (pink), P₁P₂ (teal, simple radical form and "≈" decimal).
- Learn: "Drag P₁ and P₂ anywhere, even into other quadrants. The differences can turn negative; watch what happens to P₁P₂."
- Teach: "Drag the two white dots to new places."
- Do: two `CH10.handle`s `p1`, `p2` (bounds [−5.5, −4.5, 8.5, 7], snap 1); `CH17.legs` and `plane.drops` follow; `CH10.readout` rows `p1`, `p2`, `dx`, `dy`, `d`.
- Done: three releases, at least one with a point outside quadrant I (gray counter "moves: 1 of 3").
- After (done): "Negative differences don't matter: squaring makes them positive. The formula works for any two points, named in either order."

**21 · `your-turn`** · guess · YOUR TURN
- Screen: the plane without points; HUD: "J(−2, 5), K(1, 3), L(7, −1)" and a readout JK = √13, KL = √52 = 2√13, JL = √117 = 3√13 (teal).
- Learn: "Your turn. The Distance Formula gives these three lengths for J(−2, 5), K(1, 3) and L(7, −1). Do the three points make a triangle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `no` "No, they lie on one line", `yes` "Yes, three points make a triangle", `right` "Yes, a right triangle"; reveal with `markWrong: true`.
- Check: right `no`; wrong `yes`.
- After (right `no`): "Right: JK + KL = √13 + 2√13 = 3√13 = JL. The path through K is no longer than the direct one, so K lies on JL."
- After (`yes`): "Tempting, but no. The next step shows why."
- After (`right`): "Test it: JK² + KL² = 13 + 52 = 65, not JL² = 117. And JK + KL = 3√13 = JL: the points lie on one line."

**22 · `your-turn-why`** · reveal
- Screen: J, K, L plot one at a time; a teal line through all three; the lengths ride along it.
- Learn: "Three points usually make a triangle. But by the Triangle Inequality Theorem, two sides must add to more than the third. Here they tie: one line."
- Teach: "Watch the three points land on one line."

**23 · `back-court-x`** · reveal
- Screen: the court and its axes return with A(0, 7) and B(15, 10); the formula line comes back; the TMT of `back-court-x`.
- Learn: "Back to the free throw. Put the x-coordinates of B(15, 10) and A(0, 7) into the first parentheses."
- Teach: "Watch 15 and 0 fly into the formula."

**24 · `back-court-y`** · reveal
- Screen: the TMT of `back-court-y`.
- Learn: "Then the y-coordinates, 10 and 7, into the second."
- Teach: "Watch 10 and 7 fly into the formula."

**25 · `subtract`** · reveal
- Screen: the TMT of `subtract`; the legs' labels 15 and 3 pulse.
- Learn: "15 − 0 = 15 and 10 − 7 = 3: the very legs we found on the court."
- Teach: "Watch the differences turn into 15 and 3."

**26 · `square-add`** · reveal
- Screen: the gray note "225 + 9" writes; the TMT of `square-add`.
- Learn: "15² = 225 and 3² = 9, which add to 234. So AB = √234 feet."
- Teach: "Watch the squares add up to 234."

**27 · `resolve`** · reveal · HOOK RESOLVED (judges `throw-guess`)
- Screen: the TMT of `resolve`; the guess line returns with the saved yellow marker; `reveal(15.3, { tol: 1 })` puts the blue dot and "15.3" on it.
- Learn: "The ball is about 15.3 feet from the basket: only 0.3 foot more than the 15 feet across, because the 3-foot rise is small."
- Teach: "Compare your marker with the blue answer."

**28 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, three items: "The distance between P₁(x₁, y₁) and P₂(x₂, y₂) is √((x₂ − x₁)² + (y₂ − y₁)²)." / "It's the Pythagorean Theorem: the legs are the differences of the x's and of the y's." / "Signs and order don't matter: squaring makes every difference positive."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."

**29 · `teaser`** · scene · TEASER
- Screen: the airplane stand-in climbs steeply off a short runway.
- Learn: "Next: an airplane that climbs unusually steeply. How can one number say how steep a path is? Coordinates again."
- Teach: "Next: Slope"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `throw-guess` | number-line marker (held) | `h.tapWorld([6.6,-3.2])` | `h.tapWorld([9.6,-3.2])` |
| `leg-lengths` | options | `[data-opt="l15_3"]` | `[data-opt="l15_10"]` |
| `idea` | options | `[data-opt="pyth"]` | `[data-opt="ineq"]` |
| `why-equal` | options | `[data-opt="para"]` | `[data-opt="isos"]` |
| `bars` | options | `[data-opt="same"]` | `[data-opt="diff"]` |
| `any-pair` | explore | `h.drag([2,6],[-3,4])`, `h.drag([7,2],[5,-3])`, `h.drag([-3,4],[1,1])` | none |
| `your-turn` | options | `[data-opt="no"]` | `[data-opt="yes"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): the distance between two points is the hypotenuse of a right triangle whose legs are the differences of their x's and of their y's, so it can be computed from coordinates alone.
- Concepts and how they're covered:
  - Why a slanted distance needs more than the Ruler Postulate: `need`, `legs-court`, `leg-lengths`.
  - The idea: the Pythagorean Theorem on legs parallel to the axes: `idea`, `perps`, `pyth-eq`.
  - Moving the legs onto the axes (opposite sides of a parallelogram): `why-equal`, `swap-in`.
  - The Ruler Postulate on each axis, and why the bars can go: `ruler-legs`, `bars`, `bars-go`.
  - Square roots and the statement: `root`, `card`.
  - Any two points, in any order and any quadrant: `any-pair`.
  - Using the formula: `back-court-x`…`resolve`, `your-turn`, `your-turn-why`.
- Examples: the free throw, A(0, 7) and B(15, 10), AB = √234 ≈ 15.3 ft; J(−2, 5), K(1, 3), L(7, −1).
- Where students go wrong:
  - Taking the distance along the floor (15) or adding the legs (18) instead of using the Pythagorean Theorem.
  - Subtracting an x from a y, or mixing the order inside one pair of parentheses (x₂ − x₁ with y₁ − y₂ is fine once squared, but x₂ − y₁ is not).
  - Mishandling negative coordinates: 5 − (−2) is 7, not 3.
  - Writing √(a² + b²) = a + b.
  - Assuming any three points make a triangle without checking.
- Background:
  - More practice pairs, with answers: (11, 0) and (5, 8): 10; (4, 7) and (7, 4): 3√2; (0, 0) and (12, −5): 13; (3, −1) and (1, −8): √53; (−2, 11) and (6, 15): 4√5; (4, 40) and (−3, 16): 25.
  - The triangle A(0, 0), B(4, 3), C(0, 6) has sides 5, 5, 6 (isosceles, perimeter 16). The circle with center (2, 0) through (6, 5) has radius √41; it passes through (−3, 4) but not (5, −6), which is √45 away.
  - An 1892 problem: a segment of length 13 has one end at (−4, 8) and the other end's y-coordinate is 3; the other end's x-coordinate is 8 or −16 (a 5-12-13 right triangle, either way).
  - The formula extends to space: √((x₂ − x₁)² + (y₂ − y₁)² + (z₂ − z₁)²).

### 3.3 `17-3-slope`: Slope

**From the source.**
- The opening: a photograph of an airplane that can take off from very short runways because it climbs at an unusually large angle; it is called a VSTOL (Vertical Short Take Off and Landing) plane; it climbs 12 meters for every 15 meters it moves forward. Used as the HOOK with our own stand-in (D12).
- The ratio 12/15 is the slope of the plane's path; the figure marks 5, 10 and 15 meters across and 12 meters up. Used in `path`, `resolve`.
- A line's direction is given by a number, its slope: choose two points; going from the left one to the right one, the distance across is the run and the distance up is the rise; slope = rise/run. Used in `run-rise`, `left-right`, `slope-def`.
- Two figures: the slope of AB has denominator 4 and the slope of CD is negative with denominator 5; the numerators are lost. Rebuilt with our numerators: AB = 3/4, CD = −2/5 (D13). Used in `ab-guess`, `cd-guess`, `sign`, `formula-ab`, `formula-ab-run`, `order`.
- The slope of every vertical line is undefined. Used in `vertical-guess`, `confess`.
- The subscript formula m = (y₂ − y₁)/(x₂ − x₁) for a nonvertical line through P₁ and P₂ (the source's glossary entry for this lesson). Used in `formula`, `m-name`.
- Book exercises: triangle with A(8, 4), B(−6, 2), C(−4, −2): side lengths, right triangle, which sides are perpendicular, slopes of the sides, how the perpendicular sides' slopes are related. A book exercise (slope of BC) is the YOUR TURN; a book exercise is the teaser (vertices renamed R, S, T, D16).
- Left out (to the guide): the exercises (its figure and questions are lost), the rhombus of book exercises, the expressions of 32–35, the tall triangle of the exercises (its figure is lost).

**Arc.**
- Hook: how steep is the plane's climb (beats 2–4; held). Resolved in `resolve` (25): slope 12/15 = 4/5 = 0.8, 0.8 meter up for every meter forward.
- Confession (`confess`, 22): the card in `slope-def` promised that every line's direction gets a number; vertical lines don't get one. The lesson takes it back and says "nonvertical" from then on.
- Your turn (`your-turn`, 23): the slope of side ST, from S(−6, 2) to T(−4, −2). Tempting wrong answer: 2, dropping the sign of the rise. Explained in `your-turn-why` (24).
- Takeaway (26); teaser (27): the same triangle's two other slopes, 1/2 and −2, meet at a right angle.

**Colors.**

| Quantity | Color |
| --- | --- |
| the run (distance across), its label, x₂ − x₁, the bottom of a slope fraction | gold |
| the rise (distance up or down), its label, y₂ − y₁, the top of a slope fraction | pink |
| the slope (12/15, 0.8, m, 3/4, −2/5, 0, −2) | teal |
| the plane, the runway, points and their names, lines | white; the path dashed white |
| grid, tick numbers, the stand-in note | gray |

**World** (world units = plane units, y up).
- Hook (`plane`, `vstol`, `steep-guess`): a gray runway strip from x = −8 to 1 on y = 0; our airplane outline (fuselage 3 long, one wing, tail fin; white strokes) climbs from (0, 0) along the dashed path y = 0.8x to (11, 8.8). Gray note at the bottom: "our sketch; the original is a photograph of a VSTOL plane". Box (−8.5, −1.5)–(15, 12).
- Climb on a grid (`path`…`slope-def`, `resolve`), 1 unit = 1 meter: `CH17.plane` x [−2, 17], y [−1.5, 14], ticks every 1, numbers at 5, 10, 15, grid every 1 (0.2); the path is the ray from O through (15, 12), drawn to (16.5, 13.2). `CH17.legs(O, (15, 12))`: corner (15, 0); run 15 gold, rise 12 pink. Box (−2.6, −2)–(17.6, 14.6).
- `two-points`: two `CH10.handle`s on the path's line, projected with `CH10.onSegment([-1.25,-1],[16.25,13], { snapT: 1/14 })` (x moves in steps of 1.25, y in steps of 1), starting at (5, 4) and (15, 12); `CH17.legs` between them (live; the left handle is always the start). `why-same`: the slope triangles for (0, 0)–(5, 4) and (5, 4)–(15, 12).
- AB and CD (`ab-guess`…`order`): `CH17.plane` x [−5, 5], y [−3, 5], numbers every 1. A (−3, −1), B (1, 2); C (−2, 3), D (3, 1). Box (−5.6, −3.6)–(5.6, 5.6). In `sign`, AB and CD side by side on the same plane.
- `flat`: the horizontal line through (−4, −2) and (3, −2) on the same plane, two white dots on it.
- `steeper`: the line through O with a handle on a circle of radius 3.5 about O (`CH10.onCircle([0,0], 3.5, { from: -85, to: 85, snapDeg: 1 })`), starting at 30°; readout m = tan of the angle (teal, two decimals).
- `vertical-guess`: the vertical line through (2, −3) and (2, 4), two white dots; the pink rise 7, a gold dot for run 0.
- Your turn (`your-turn`, `your-turn-why`, `teaser`): `CH17.plane` x [−7, 9], y [−3, 5], numbers every 1 (every 2 on phones). R (8, 4), S (−6, 2), T (−4, −2); in `your-turn` only side ST is drawn (S and T with labels), R joins in `teaser`. Box (−7.6, −3.6)–(9.6, 5.6).

**Habits.**
- (a) Need → idea → do. Slope has no construction: the hook's need (one number for steepness) → `run-rise` (idea: compare the rise with the run) → `slope-def` (do). The formula: `formula` (need: run and rise from coordinates) → idea (they are differences, as in the Distance Formula) → `m-name`, `formula-ab`, `formula-ab-run` (do).
- (b) Tint list (whole tokens): `['\text{run}', gold]`, `['\text{rise}', pink]` (`run-rise`…`formula`), `['x_2 - x_1', gold, 'formula'…'formula-ab-run']`, `['y_2 - y_1', pink, same]`, `['15', gold, 'path'…'slope-def']` and `['15', gold, 'resolve']`, `['12', pink, same ranges]`, `['m', teal, 'm-name'…'takeaway']`, `['\tfrac{12}{15}', teal, 'slope-def']`, `['\tfrac{3}{4}', teal, 'ab-guess'…'formula-ab-run']`, `['−\tfrac{2}{5}', teal, 'cd-guess'…'order']`, `['0.8', teal, 'resolve']`, `['−2', teal, 'your-turn'…'teaser']`. Point names stay white. At most 3 tinted symbols per caption.
- (c) TMT steps (`CH10.eqs`, one per beat):
  - `formula`: `\text{slope} = \frac{\text{rise}}{\text{run}}` → `\text{slope} = \frac{y_2 - y_1}{x_2 - x_1}`; the differences fly from the legs' labels (`extra`), 1.2 s.
  - `m-name`: `\text{slope}` → `m`, 1 s.
  - `formula-ab`: `m = \frac{y_2 - y_1}{x_2 - x_1}` → `m = \frac{2 - (-1)}{x_2 - x_1}`; 2 flies from B's label, −1 from A's (`extra`), 1.2 s.
  - `formula-ab-run`: → `m = \frac{2 - (-1)}{1 - (-3)}`; 1 from B's label, −3 from A's (`extra`), 1.2 s; then `= \frac{3}{4}` writes on.
  - `resolve`: `\frac{12}{15}` → `\frac{4}{5} = 0.8`; 12 and 15 shrink into 4 and 5 (a gray note "÷ 3" beside), 1.2 s.
- (d) Live and morphing figures:
  - `two-points` (live; claim: the slope doesn't depend on which two points are used): the learner slides two points along the line; run and rise change, the readout's ratio stays 4/5.
  - `why-same` (morph; claim: two slope triangles on one line are similar): the small slope triangle grows from its corner (`CH10.poly.moveTo` a similarity) onto the big one, angle marks matching.
  - `steeper` (live; claim: the steeper the line, the farther its slope from 0): the learner turns the line about O; the readout m follows (limited to ±85°).
  - `your-turn-why` (morph): a point travels from S to T along the legs: 2 across, then 4 down.

**Beats.**

**2 · `plane`** · scene · HOOK
- Screen: the runway draws; the airplane outline rolls a short way and climbs along the dashed path; the gray stand-in note fades in.
- Learn: "This airplane can take off from very short runways, because it climbs at an unusually steep angle."
- Teach: "Watch the airplane take off and climb."

**3 · `vstol`** · scene
- Screen: the letters V S T O L write under the plane, each opening into its word: Vertical, Short, Take Off, Landing.
- Learn: "It's called a VSTOL plane: Vertical Short Take Off and Landing. It climbs 12 meters for every 15 meters it moves forward."
- Teach: "Read what the letters VSTOL stand for."

**4 · `steep-guess`** · guess · held
- Learn: "How steep is that? For each 1 meter the plane moves forward, about how many meters does it climb?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `p08` "0.8 meter", `p125` "1.25 meters", `p3` "3 meters"; saved, judged in `resolve`.
- Check: right `p08`; wrong `p125`.
- After (any pick): "Saved. We'll find one number for steepness and check your guess at the end."

**5 · `path`** · scene
- Screen: the grid and axes draw; the path becomes the ray from O through (15, 12); the legs draw: 15 across (gold), 12 up (pink).
- Learn: "Put the climb on a grid in meters. From O, the path reaches the point 15 meters across and 12 meters up."
- Teach: "Watch the path and its two legs draw on."

**6 · `run-rise`** · scene
- Screen: the words "run" (gold) under the bottom leg and "rise" (pink) beside the upright leg.
- Learn: "From one point of a line to another, the distance across is the run and the distance up is the rise. If the line goes down, the rise is negative."
- Teach: "Find the words run and rise on the legs."

**7 · `left-right`** · scene
- Screen: a gray arrow along the path from left to right; the run's arrowhead points right.
- Learn: "We always go from the left point to the right one. Then the run is never negative, and the rise alone tells up from down."
- Teach: "Follow the arrow from left to right."

**8 · `slope-def`** · scene
- Screen: `CH10.card` "Slope" (text in 2.2); then `\frac{12}{15}` writes beside the legs in teal.
- Learn: "Divide the rise by the run: that's the slope. The plane's path has slope 12/15. This way, every line's direction gets a number."
- Teach: "Read the card."

**9 · `two-points`** · explore
- Screen: two white handles on the path at (5, 4) and (15, 12) with their slope triangle; readout rows run (gold), rise (pink), rise/run (teal, the fraction as read and its value).
- Learn: "Does it matter which two points we pick? Slide the two white dots along the line and watch the run, the rise, and their ratio."
- Teach: "Drag the two white dots along the line."
- Do: two `CH10.handle`s `u`, `v` (projected on the line, snap 1.25 across); `CH17.legs(u, v)`; `CH10.readout` rows `run`, `rise`, `ratio` (`CH17.slope(u, v, { ltr: true })`).
- Done: three releases with three different runs (gray counter "tries: 1 of 3").
- After (done): "The run and rise changed every time, but their ratio stayed 4/5 = 0.8. Any two points of a line give the same slope."

**10 · `why-same`** · reveal
- Screen: the slope triangles for (0, 0)–(5, 4) and (5, 4)–(15, 12); the small one grows onto the large one; matching angle marks.
- Learn: "Why? Two slope triangles on one line have equal angles, so they're similar (the A.A. Similarity Theorem), and their legs keep one ratio."
- Teach: "Watch the small triangle grow onto the big one."

**11 · `ab-guess`** · guess
- Screen: a new plane; A (−3, −1), B (1, 2) and segment AB; no legs.
- Learn: "Here's segment AB. What is its slope? Count the run and the rise from A to B on the grid."
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `s34` "3/4", `s43` "4/3", `s3` "3", `sm34` "−3/4".
- Check: right `s34`; wrong `s43`.
- After (right `s34`): "Right: from A to B the run is 4 and the rise is 3, so the slope is 3/4." (The legs draw.)
- After (`s43`): "That's the run over the rise. Slope is rise over run: 3 up for 4 across, 3/4." (The legs draw.)
- After (`s3`): "3 is the rise alone. Divide it by the run, 4: the slope is 3/4." (The legs draw.)
- After (`sm34`): "From A to B the line goes up, so the rise is +3 and the slope is 3/4." (The legs draw.)

**12 · `cd-guess`** · guess
- Screen: AB dims; C (−2, 3), D (3, 1) and segment CD.
- Learn: "Now CD, which goes downhill from left to right. What is its slope?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `m25` "−2/5", `p25` "2/5", `m52` "−5/2".
- Check: right `m25`; wrong `p25`.
- After (right `m25`): "Right: from C to D the run is 5, but the line drops 2, so the rise is −2. The slope is −2/5." (The legs draw; the rise's arrow points down.)
- After (`p25`): "Going right, CD goes down, so its rise is −2, not 2. The slope is −2/5." (The legs draw.)
- After (`m52`): "That's run over rise. Rise over run is −2 over 5: −2/5." (The legs draw.)

**13 · `sign`** · scene
- Screen: AB and CD both bright, with their slopes 3/4 and −2/5; a gray "uphill" arrow along AB, "downhill" along CD.
- Learn: "So a slope's sign tells the tilt: a positive slope climbs from left to right, and a negative slope falls."
- Teach: "Compare the two segments' slopes."

**14 · `formula`** · reveal
- Screen: on AB, P₁ and P₂ tags at A and B; the legs' labels become x₂ − x₁ (gold) and y₂ − y₁ (pink); the TMT of `formula`.
- Learn: "With coordinates, run and rise are differences, as in the Distance Formula: from P₁(x₁, y₁) to P₂(x₂, y₂), rise y₂ − y₁ over run x₂ − x₁."
- Teach: "Watch the legs' labels fly into the fraction."

**15 · `m-name`** · reveal
- Screen: the TMT of `m-name`.
- Learn: "Slope gets its own letter, m. So m = (y₂ − y₁)/(x₂ − x₁): the y's on top, the x's below, in the same order."
- Teach: "Watch the word slope become m."

**16 · `formula-ab`** · reveal
- Screen: the labels A(−3, −1) and B(1, 2) write; the TMT of `formula-ab`.
- Learn: "Try it on AB, with A as P₁ and B as P₂. On top: B's y-coordinate minus A's, 2 − (−1)."
- Teach: "Watch 2 and −1 fly into the top."

**17 · `formula-ab-run`** · reveal
- Screen: the TMT of `formula-ab-run`; `= \frac{3}{4}` writes.
- Learn: "Below: B's x-coordinate minus A's, 1 − (−3). That's 3 over 4: the same 3/4 we counted."
- Teach: "Watch 1 and −3 fly into the bottom."

**18 · `order`** · guess
- Screen: CD again, with C(−2, 3) and D(3, 1).
- Learn: "The formula doesn't say which point is P₁. If we swap the two points, does m change?"
- Teach: "Tap one of the two boxes below."
- Do: `W.options` `same` "No, m stays the same", `flip` "Yes, m changes sign".
- Check: right `same`; wrong `flip`.
- After (right `same`): "Right: from D to C, m = (3 − 1)/(−2 − 3) = 2/(−5) = −2/5 again. Both differences change sign, and the two signs cancel."
- After (`flip`): "Both differences change sign, so the signs cancel: (3 − 1)/(−2 − 3) = 2/(−5) = −2/5, the same slope."

**19 · `flat`** · guess
- Screen: the horizontal line through (−4, −2) and (3, −2).
- Learn: "What is the slope of a horizontal line?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `zero` "0", `one` "1", `none` "It has no slope".
- Check: right `zero`; wrong `one`.
- After (right `zero`): "Right: a horizontal line never rises, so the rise is 0, and 0 divided by the run, 7, is 0."
- After (`one`): "Slope 1 means 1 up for every 1 across. A flat line goes 0 up: 0/7 = 0."
- After (`none`): "It has one: the rise 0 over the run 7 is 0/7 = 0."

**20 · `steeper`** · explore
- Screen: a line through O with a white handle on it; readout m (teal).
- Learn: "Drag the white dot to turn the line. Make it steep uphill, steep downhill, and nearly flat, and watch m."
- Teach: "Drag the white dot around to turn the line."
- Do: `CH10.handle` `turn` (projected on a circle of radius 3.5, from −85° to 85°, snap 1°); `CH10.readout` row `m`.
- Done: releases with m > 2, m < −2 and −0.5 < m < 0.5 (gray counter "1 of 3").
- After (done): "The steeper the line, the farther m is from 0. Near straight up, m runs into the dozens."

**21 · `vertical-guess`** · guess
- Screen: the vertical line through (2, −3) and (2, 4); the rise 7 (pink) and a gold dot where the run would be.
- Learn: "Now go all the way: a vertical line, through (2, −3) and (2, 4). What is its slope?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `undef` "It doesn't have one", `zero` "0", `big` "A huge number, like 1000".
- Check: right `undef`; wrong `zero`.
- After (right `undef`): "Right: the rise is 7 but the run is 0, and 7 divided by 0 has no answer. The slope of a vertical line is undefined."
- After (`zero`): "0 is the flat line's slope. Here the run is 0, not the rise, and 7/0 has no value: the slope is undefined."
- After (`big`): "Nearly vertical lines have huge slopes, but no number is right for vertical itself: 7/0 has no value. It's undefined."

**22 · `confess`** · scene · CONFESSION
- Screen: the `slope-def` card returns; "every line" gets a gray strike and "every nonvertical line" writes in.
- Learn: "I have to confess: I said every line's direction gets a number. Vertical lines get none. So slopes are for nonvertical lines only."
- Teach: "Read the corrected card."

**23 · `your-turn`** · guess · YOUR TURN
- Screen: the your-turn plane; S(−6, 2), T(−4, −2) and side ST.
- Learn: "Your turn. Side ST of a triangle runs from S(−6, 2) to T(−4, −2). What is its slope?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `m2` "−2", `p2` "2", `mhalf` "−1/2"; reveal with `markWrong: true`.
- Check: right `m2`; wrong `p2`.
- After (right `m2`): "Right: from S to T the run is −4 − (−6) = 2 and the rise is −2 − 2 = −4. The slope is −4/2 = −2."
- After (`p2`): "Tempting, but no. The next step shows why."
- After (`mhalf`): "That's run over rise, 2/(−4). Slope is rise over run: −4/2 = −2."

**24 · `your-turn-why`** · reveal
- Screen: a dot travels from S: 2 across (gold), then 4 down (pink, arrow down).
- Learn: "2 is tempting: the numbers 4 and 2 are right. But ST goes downhill from left to right, so its rise is −4 and its slope must be negative."
- Teach: "Follow the dot from S to T."

**25 · `resolve`** · reveal · HOOK RESOLVED (judges `steep-guess`)
- Screen: the climb on the grid returns; the TMT of `resolve`; the `steep-guess` boxes return with the saved pick and "0.8 meter" framed blue.
- Learn: "The plane's path has slope 12/15 = 4/5 = 0.8: it climbs 0.8 meter for every meter it moves forward."
- Teach: "Compare your guess with the blue answer."

**26 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, three items: "Slope m = rise/run = (y₂ − y₁)/(x₂ − x₁), the same for any two points of the line." / "Uphill lines have positive slopes, downhill lines negative, flat lines 0." / "A vertical line has no slope: its slope is undefined."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."

**27 · `teaser`** · scene · TEASER
- Screen: R (8, 4) joins S and T; RT and ST draw with their slopes 1/2 and −2 (teal); a right-angle mark at T.
- Learn: "Next: in this triangle, RT has slope 1/2 and ST slope −2, and they meet at a right angle. Is that a coincidence?"
- Teach: "Next: Parallel and Perpendicular Lines"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `steep-guess` | options (held) | `[data-opt="p08"]` | `[data-opt="p125"]` |
| `two-points` | explore | `h.drag([5,4],[10,8])`, `h.drag([15,12],[12.5,10])`, `h.drag([10,8],[0,0])` | none |
| `ab-guess` | options | `[data-opt="s34"]` | `[data-opt="s43"]` |
| `cd-guess` | options | `[data-opt="m25"]` | `[data-opt="p25"]` |
| `order` | options | `[data-opt="same"]` | `[data-opt="flip"]` |
| `flat` | options | `[data-opt="zero"]` | `[data-opt="one"]` |
| `steeper` | explore | `h.drag([3.031,1.75],[0.61,3.447])`, `h.drag([0.61,3.447],[0.61,-3.447])`, `h.drag([0.61,-3.447],[3.5,0])` | none |
| `vertical-guess` | options | `[data-opt="undef"]` | `[data-opt="zero"]` |
| `your-turn` | options | `[data-opt="m2"]` | `[data-opt="p2"]` |

(`steeper`: the handle starts at 30° on the radius-3.5 circle, (3.031, 1.75); 80° gives m ≈ 5.67, −80° gives m ≈ −5.67, 0° gives 0.)

**Teacher's guide.**
- Big idea (about 15 minutes): a line's steepness is one number, rise over run, the same wherever you measure it on the line; its sign tells uphill from downhill, and vertical lines have none.
- Concepts and how they're covered:
  - Run, rise and slope: `path`, `run-rise`, `left-right`, `slope-def`.
  - The slope doesn't depend on the two points, and why (similar slope triangles): `two-points`, `why-same`.
  - Positive and negative slopes: `ab-guess`, `cd-guess`, `sign`.
  - The formula m = (y₂ − y₁)/(x₂ − x₁) and why the order of the points doesn't matter: `formula`…`order`.
  - Horizontal lines (0), steep lines, vertical lines (undefined): `flat`, `steeper`, `vertical-guess`, `confess`.
  - Using the formula: `your-turn`, `your-turn-why`, `resolve`.
- Examples: the climb, 12 up for 15 across (slope 0.8); AB from (−3, −1) to (1, 2), slope 3/4; CD from (−2, 3) to (3, 1), slope −2/5; a horizontal line (0); a vertical line (undefined); ST from (−6, 2) to (−4, −2), slope −2.
- Where students go wrong:
  - Writing run over rise.
  - Dropping the sign of a downhill rise.
  - Mixing the order: (y₂ − y₁)/(x₁ − x₂).
  - Calling a vertical line's slope 0, or a horizontal line's slope undefined.
  - Subtracting negative coordinates carelessly: −4 − (−6) is 2.
- Background:
  - Why the letter m? Nobody knows for sure; it has been the custom in American textbooks for over a century.
  - A slope is the tangent ratio of the angle the line makes with the x-axis: 0.8 = tan 38.7°, so the plane climbs at about 39°. Road signs give grades as percents: slope 0.08 is an 8% grade.
  - The whole triangle R(8, 4), S(−6, 2), T(−4, −2): RS = 10√2, ST = 2√5, RT = 6√5; RT² + ST² = 180 + 20 = 200 = RS², so the right angle is at T. The slopes are RS 1/7, ST −2, RT 1/2.
  - More practice: the quadrilateral with vertices (16, 0), (6, −5), (−5, −7), (5, −2) has four sides of length 5√5 (a rhombus); its opposite sides have equal slopes (1/2 and 2/11), and its diagonals have slopes 1/3 and −3.

### 3.4 `17-4-parallel-and-perpendicular-lines`: Parallel and Perpendicular Lines

**From the source.**
- The opening: when a university built a new indoor track, a computer reduced high-speed pictures of runners to stick figures, comparing running on a very soft and a very hard surface; the drawings showed that the best surface was much springier than the designers had thought. Used as the HOOK with our own stick figure (D17); the university (Harvard) is named in the guide.
- The segments of the drawings have many slopes, but parallel and perpendicular ones are related simply: in the runner's last position, AB and CD look parallel and both have slope 4/5; CD and DE look perpendicular, with slopes 4/5 and −5/4 (the fractions read from the damaged text, D17). Used in `grid`…`puzzle`, `resolve`.
- Parallel lines: a line's direction is given by its slope, so parallel lines (not vertical) should have equal slopes; ℓ₁ ∥ ℓ₂ gives equal corresponding angles with a transversal; two right triangles with equal runs and right angles are congruent by A.S.A.; so the rises are equal; dividing by the equal runs gives m₁ = m₂; the reverse "can also be shown"; the theorem: two nonvertical lines are parallel iff their slopes are equal. Used in `direction`…`card-par`, with our letters (D18).
- Perpendicular lines: ℓ₁ ⊥ ℓ₂; a right triangle with one side parallel to the y-axis and its altitude to that side parallel to the x-axis; the altitude to the hypotenuse is the geometric mean of the hypotenuse's pieces; the two ratios are m₁ and −m₂ turned over, so m₁ = −1/m₂ and m₁m₂ = −1; the converse "can be shown"; the theorem: two nonvertical lines are perpendicular iff the product of their slopes is −1; a reminder that a vertical line's slope is undefined. Used in `perp-explore`…`nonvertical`.
- Book exercises: A(0, 1), B(5, 4), C(3, −2), D(18, y); find y for AB ∥ CD and for AB ⊥ CD. A book exercise is the YOUR TURN, with the points renamed J, K, L, N (D20); a book exercise's answer is the option "y = 7".
- Left out (to the guide): the exercises (lost), book exercises (the four points and the triangle A(0, 0), B(5, 2), C(7, −3)), the calculus problem of the exercises.

**Arc.**
- Hook: the runner's segments have slopes related in simple ways: what are the rules? (beats 2–6). Resolved in `resolve` (32): the two theorems explain both pairs.
- Confession (`confess`, 29): both theorem cards say "iff", but the lesson proved only one direction of each; the reverse directions are true and are used without proof.
- Your turn (`your-turn`, 30): for which y is JK ⊥ LN, with N(18, y)? Tempting wrong answer: y = 23, from flipping the slope 3/5 to 5/3 without changing its sign. Explained in `your-turn-why` (31).
- Takeaway (33); teaser (34): a tightrope walker halfway up a wire.

**Colors.**

| Quantity | Color |
| --- | --- |
| m₁: the slope of ℓ₁; in the runner, the equal slopes 4/5 of AB and CD | teal |
| m₂: the slope of ℓ₂; in the runner, DE's slope −5/4 | lavender |
| runs: QR = TU, GK, the across legs, the 15 of the your turn | gold |
| rises: PR = SU, FK, the up legs | pink |
| ∠1 = ∠2 (parallel proof); KH, ℓ₂'s drop (perpendicular proof, where the angles are absent) | periwinkle ("violet") |
| the runner's named limbs AB, CD, DE; lines ℓ₁ and ℓ₂; points and names | white; the rest of the runner gray |
| grid, tick numbers, notes | gray |

**World** (world units = plane units, y up).
- Runner (`runner`…`puzzle`, `resolve`), 1 unit = 1 grid square: knee D (0, 0), hip C (5, 4), foot E (−4, 5), shoulder A (8, 12), elbow B (3, 8). White: AB, CD, DE and the torso CA. Gray, unnamed: the back forearm B → (4.5, 5.5), the front leg (5, 4) → (10, 2) → (10, −4), the front arm (8, 12) → (12, 10) → (14, 13), the head (circle r 1.6 at (9.5, 15)), a ground line y = −4. Grid every 1 (gray 0.2) on x [−6, 16], y [−5, 17]. Gray note: "our stick figure; the originals were computer drawings made from high-speed photos of runners". Box (−6.6, −5.6)–(16.6, 17.6). The slope triangles: AB from B to A (run 5, rise 4); CD from D to C (run 5, rise 4); DE from E to D (run 4, rise −5).
- `par-explore`: `CH17.plane` x [−6, 6], y [−5, 5], no numbers, grid every 1. ℓ₁ through (−2, 1) and a handle on the circle of radius 3 about (−2, 1) (`CH10.onCircle`, from −80° to 80°, snap 1°), starting at 40°; ℓ₂ through (2, −1), always parallel. Readout m₁, m₂. Box (−6.6, −5.6)–(6.6, 5.6).
- Parallel proof (`need-par`…`card-par`): the x-axis drawn white across x ∈ [−6, 6]; ℓ₁ through Q (−4, 0) and P (−2, 3); ℓ₂ through T (1, 0) and S (3, 3) (both slope 3/2). R (−2, 0), U (3, 0). Runs QR = TU = 2 (gold, one tick each); rises PR = SU = 3 (pink); right-angle marks at R and U; ∠1 at Q and ∠2 at T (periwinkle arcs). Box (−6, −1.5)–(6.2, 5.5).
- `perp-explore`: `CH17.plane` x [−6, 6], y [−6, 6], no numbers, grid every 1. ℓ₁ through O and a `CH10.handle` H on lattice points (bounds [1, −5, 5, 5], snap 1), starting at (5, 4); ℓ₂ through O with direction (−rise, run) (always perpendicular; a right-angle mark at O). Readout m₁ (teal, fraction), m₂ (lavender, fraction, "undefined" when the rise is 0), product row hidden until `product-guess` is answered. Box (−6.6, −6.6)–(6.6, 6.6).
- Perpendicular proof (`need-perp`…`card-perp`): gray axes x [−5.5, 3], y [−1, 7.5]. G (−3, 2), F (−1, 6), H (−1, 1), K (−1, 2). ℓ₁ = line GF (slope 2), ℓ₂ = line GH (slope −1/2), right angle at G. FH vertical (white), GK horizontal (gold, the altitude). FK = 4 (pink), KH = 1 (periwinkle), GK = 2 (gold). Box (−5.6, −1.6)–(3.6, 7.6).
- Your turn (`your-turn`, `your-turn-why`): `CH17.plane` x [−2, 19], y [−28, 6], ticks every 1, numbers every 5, grid every 5 (0.2). J (0, 1), K (5, 4), L (3, −2); the gray vertical guide x = 18 with "N(18, y)?". In `your-turn-why`: the yellow dashed line through L with slope 5/3 (clipped to the plane), then the blue line LN to N (18, −27); JK extended meets it at about (0.88, 1.53), with a right-angle mark there. Box (−2.6, −28.6)–(19.6, 6.6).
- Teaser: the wire and walker of 17.5 at 0.6 scale.

**Habits.**
- (a) Need → idea → do.
  - Parallel: `need-par` (watching isn't proving) → `idea-par` (equal runs, then show the rises equal) → `triangles`, `corr`, `asa-guess`, `divide`, `m-equal` (do).
  - Perpendicular: `need-perp` → `idea-perp` (a vertical segment across both lines makes a right triangle whose altitude is horizontal) and `which-result` (the Altitude Mean Corollary links the pieces) → `mean-eq`…`product` (do).
- (b) Tint list (whole tokens): `['m_1', teal, 'par-explore'…'takeaway']`, `['m_2', lavender, same]`, `['\tfrac{4}{5}', teal, 'ab-cd'…'puzzle']` and `['\tfrac{4}{5}', teal, 'resolve']`, `['−\tfrac{5}{4}', lavender, 'cd-de'…'puzzle']` and `['−\tfrac{5}{4}', lavender, 'resolve']`, `['QR', gold, 'triangles'…'m-equal']`, `['TU', gold, same]`, `['PR', pink, same]`, `['SU', pink, same]`, `['GK', gold, 'idea-perp'…'product']`, `['FK', pink, same]`, `['KH', violet, same]`, `['\tfrac{3}{5}', teal, 'your-turn'…'your-turn-why']`, `['−\tfrac{5}{3}', lavender, same]`. ℓ₁, ℓ₂ and point names stay white. At most 3 tinted symbols per caption.
- (c) TMT steps (`CH10.eqs`, one per beat):
  - `divide`: `PR = SU` → `\frac{PR}{QR} = \frac{SU}{TU}`; QR and TU fly from the note `QR = TU` (`extra`), 1.2 s.
  - `m-equal`: → `m_1 = m_2`; each fraction folds into its slope, 1.2 s.
  - `m1`: `\frac{FK}{GK} = \frac{GK}{KH}` → `m_1 = \frac{GK}{KH}`; m₁ flies from the note `m_1 = \frac{FK}{GK}` (`extra`), 1.2 s.
  - `m2-flip`: `m_1 = \frac{GK}{KH}` → `m_1 = -\frac{1}{m_2}`; m₂ flies from the note `m_2 = -\frac{KH}{GK}` (`extra`), 1.2 s.
  - `product`: `m_1 = -\frac{1}{m_2}` → `m_1\,m_2 = -1`; m₂ leaves the denominator and slides beside m₁ (a gray note "× m₂" beside), 1.2 s.
- (d) Live and morphing figures:
  - `par-explore` (live; claim: parallel lines have equal slopes): the learner turns ℓ₁; ℓ₂ stays parallel; the readout shows m₁ and m₂, always equal. Limited to ±80°.
  - `perp-explore` (live; claim: perpendicular slopes multiply to −1): the learner drags ℓ₁'s dot to grid points; ℓ₂ stays perpendicular; the readout shows m₁ and m₂ as fractions (the product row appears after `product-guess`). Runs limited to 1–5, so ℓ₁ is never vertical.
  - `your-turn-why` (morph; claim: flipping without the sign change isn't perpendicular): LN turns about L from slope 5/3 to −5/3; the right-angle mark appears only at the end.

**Beats.**

**2 · `runner`** · scene · HOOK
- Screen: the stick runner draws on, limb by limb; the gray stand-in note fades in.
- Learn: "To find the best surface for a new indoor track, a computer turned high-speed photos of runners into stick figures like this one."
- Teach: "Watch the stick runner draw on."

**3 · `grid`** · scene
- Screen: the grid fades in behind; A, B, C, D, E write at the joints; AB, CD, DE brighten.
- Learn: "On a grid, every limb has a slope, and they all differ. But some pairs look special: the upper arm AB, the thigh CD and the shin DE."
- Teach: "Find the limbs AB, CD and DE."

**4 · `ab-cd`** · guess
- Screen: AB and CD pulse; a gray "∥?" between them.
- Learn: "The upper arm AB and the thigh CD look parallel. Count their runs and rises: what are their slopes?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `both` "Both 4/5", `flip` "4/5 and 5/4", `neg` "4/5 and −4/5".
- Check: right `both`; wrong `flip`.
- After (right `both`): "Right: from B to A, and from D to C, the run is 5 and the rise 4. Both slopes are 4/5." (Both slope triangles draw.)
- After (`flip`): "Count again: both go 5 across and 4 up, so both slopes are 4/5." (Both slope triangles draw.)
- After (`neg`): "Both climb from left to right, so both rises are +4: both slopes are 4/5." (Both slope triangles draw.)

**5 · `cd-de`** · guess
- Screen: CD and DE pulse; a gray "⊥?" at D.
- Learn: "The thigh CD and the shin DE look perpendicular. CD's slope is 4/5. What is DE's?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `m54` "−5/4", `m45` "−4/5", `p54` "5/4".
- Check: right `m54`; wrong `m45`.
- After (right `m54`): "Right: from E to D the run is 4 and the line drops 5, so the slope is −5/4." (The slope triangle draws.)
- After (`m45`): "From E to D the run is 4 and the rise −5: the slope is −5/4." (The slope triangle draws.)
- After (`p54`): "DE goes downhill from E to D, so its rise is −5: the slope is −5/4." (The slope triangle draws.)

**6 · `puzzle`** · scene
- Screen: two gray cards: "∥: 4/5 and 4/5", "⊥: 4/5 and −5/4".
- Learn: "Parallel limbs, equal slopes. Perpendicular limbs, 4/5 and −5/4: one flipped over, with its sign changed. Do these patterns always hold?"
- Teach: "Compare the two pairs of slopes."

**7 · `direction`** · scene
- Screen: the runner fades; two parallel lines draw with arrows pointing the same way.
- Learn: "A line's slope gives its direction, and parallel lines point the same way. So we'd expect parallel lines to have equal slopes."
- Teach: "Look at the two parallel lines."

**8 · `par-explore`** · explore
- Screen: ℓ₁ with its white handle, ℓ₂ parallel; readout m₁ (teal), m₂ (lavender).
- Learn: "Turn ℓ₁ by dragging its white dot. ℓ₂ turns with it and stays parallel. Watch both slopes."
- Teach: "Drag the white dot to turn the lines."
- Do: `CH10.handle` `turn` (projected on the circle); `CH17.plane.line` ×2; `CH10.readout` rows `m1`, `m2` (dp 2).
- Done: three releases at different angles, one of them downhill (gray counter "tries: 1 of 3").
- After (done): "Every time, m₁ = m₂. Parallel lines that aren't vertical have equal slopes, it seems."

**9 · `need-par`** · scene
- Screen: the readout fades; a gray note: "any two parallel lines?".
- Learn: "Watching a few positions isn't a proof. We need to show m₁ = m₂ for every pair of parallel lines that aren't vertical."
- Teach: "Read what we need to prove."

**10 · `idea-par`** · guess
- Screen: the parallel-proof lines ℓ₁, ℓ₂ and the x-axis.
- Learn: "A slope is a rise over a run. What would make the two slopes plainly equal?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `tri` "Equal runs, then show the rises equal", `meet` "Find where the lines meet", `long` "Make the lines equally long".
- Check: right `tri`; wrong `meet`.
- After (right `tri`): "Right: draw a right triangle on each line with the same run. If the rises turn out equal too, so do rise over run."
- After (`meet`): "Parallel lines never meet. Instead, draw a right triangle on each line with equal runs and compare the rises."
- After (`long`): "Lines go on forever. Instead, draw a right triangle on each line with equal runs and compare the rises."

**11 · `triangles`** · scene
- Screen: △PQR and △STU draw on: QR and TU gold with one tick each, PR and SU pink dashed, right-angle marks at R and U.
- Learn: "On the x-axis, take equal runs QR = TU. Go straight up to the lines: △PQR and △STU, with right angles at R and U."
- Teach: "Watch the two right triangles draw on."

**12 · `corr`** · scene
- Screen: the arcs ∠1 at Q and ∠2 at T draw periwinkle; the x-axis flashes as the transversal.
- Learn: "The x-axis crosses both parallel lines, so ∠1 and ∠2 are corresponding angles: they're equal, by the Corresponding Angles Property."
- Teach: "Find the two marked angles at Q and T."

**13 · `asa-guess`** · guess
- Learn: "What do we now know about △PQR and △STU?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `asa` "They're congruent, by A.S.A.", `sim` "Similar, but not congruent", `none` "Nothing yet".
- Check: right `asa`; wrong `sim`.
- After (right `asa`): "Right: ∠1 = ∠2, the runs QR = TU between them, and right angles at R and U. A.S.A., so the rises PR and SU are equal."
- After (`sim`): "They're more than similar: ∠1 = ∠2, QR = TU, and the right angles at R and U give A.S.A. So PR = SU."
- After (`none`): "We have ∠1 = ∠2, QR = TU and right angles at R and U: A.S.A. makes the triangles congruent, so PR = SU."

**14 · `divide`** · reveal
- Screen: `PR = SU` in the equations with the note `QR = TU`; the TMT of `divide`.
- Learn: "Divide the equal rises by the equal runs: PR/QR = SU/TU."
- Teach: "Watch the equal runs fly in underneath."

**15 · `m-equal`** · reveal
- Screen: the TMT of `m-equal`.
- Learn: "Each side is a rise over its run: a slope. So m₁ = m₂: parallel lines that aren't vertical have equal slopes."
- Teach: "Watch each fraction become a slope."

**16 · `card-par`** · scene
- Screen: `CH10.card` "Parallel Slopes Theorem" (text in 2.2).
- Learn: "That's the Parallel Slopes Theorem. It works backward too: lines with equal slopes are parallel."
- Teach: "Read the card."

**17 · `perp-explore`** · explore
- Screen: the perpendicular lines through O; ℓ₁'s white dot at (5, 4); readout m₁ (teal), m₂ (lavender).
- Learn: "Now perpendicular lines. Drag ℓ₁'s white dot to grid points; ℓ₂ stays at a right angle to it. Watch both slopes."
- Teach: "Drag the white dot to other grid points."
- Do: `CH10.handle` `h` (bounds [1, −5, 5, 5], snap 1); `CH17.plane.line` ×2; right-angle mark at O; `CH10.readout` rows `m1`, `m2` (frac: true), `prod` (hidden).
- Done: three releases at different slopes, none flat (gray counter "tries: 1 of 3").
- After (done): "Look at your pairs of slopes: each one is the other flipped over, with its sign changed."

**18 · `product-guess`** · guess
- Learn: "Multiply the two slopes, m₁ times m₂. What do you get, whatever the angle?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `m1` "−1", `p1` "1", `zero` "0", `dep` "It depends on the lines".
- Check: right `m1`; wrong `p1`.
- After (right `m1`): "Right: 4/5 times −5/4 is −1, and so is every pair you made. The product row shows it." (The `prod` row opens.)
- After (`p1`): "Flipped fractions multiply to 1, but one slope is negative: 4/5 times −5/4 is −1." (The `prod` row opens.)
- After (`zero`): "Neither slope is 0, so their product isn't either: 4/5 times −5/4 is −1." (The `prod` row opens.)
- After (`dep`): "Try any of your pairs: 4/5 times −5/4 is −1, and so is every other. The product row shows it." (The `prod` row opens.)

**19 · `need-perp`** · scene
- Screen: the explore fades; ℓ₁ and ℓ₂ of the proof figure meet at G with a right-angle mark.
- Learn: "Again, we need a proof that works for every pair of perpendicular lines that aren't vertical. The two slopes must be tied together."
- Teach: "Look at the two perpendicular lines."

**20 · `idea-perp`** · scene
- Screen: FH draws vertical across both lines (white); then GK draws horizontal from G (gold, dashed then solid); right-angle mark at K.
- Learn: "The trick: draw a vertical segment FH across both lines. △FGH has its right angle at G, and its altitude GK is horizontal."
- Teach: "Watch FH and the altitude GK draw on."

**21 · `which-result`** · guess
- Screen: FK pink, KH violet, GK gold.
- Learn: "Which earlier result ties FK, GK and KH together?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `alt` "The Altitude Mean Corollary", `pyth` "The Pythagorean Theorem", `mid` "The Midsegment Theorem".
- Check: right `alt`; wrong `pyth`.
- After (right `alt`): "Right: in a right triangle, the altitude to the hypotenuse is the geometric mean of the hypotenuse's two pieces."
- After (`pyth`): "It would bring in squares of slanted sides. The Altitude Mean Corollary ties the three straight pieces together."
- After (`mid`): "There are no midpoints here. The Altitude Mean Corollary ties the altitude GK to the pieces FK and KH."

**22 · `mean-eq`** · scene
- Screen: the equation writes: `\frac{FK}{GK} = \frac{GK}{KH}`.
- Learn: "GK is the geometric mean of FK and KH: FK/GK = GK/KH."
- Teach: "Read the new equation."

**23 · `read-slopes`** · scene
- Screen: the slope triangles of ℓ₁ (run GK, rise FK) and ℓ₂ (run GK, drop KH, arrow down); the notes `m_1 = \frac{FK}{GK}` and `m_2 = -\frac{KH}{GK}` write.
- Learn: "Now read the slopes from G. ℓ₁ rises FK over the run GK: m₁ = FK/GK. ℓ₂ drops KH over the same run: m₂ = −KH/GK."
- Teach: "Read the two slopes in the notes."

**24 · `m1`** · reveal
- Screen: the TMT of `m1`.
- Learn: "The left side is m₁ itself: m₁ = GK/KH."
- Teach: "Watch m₁ fly into the equation."

**25 · `m2-flip`** · reveal
- Screen: the TMT of `m2-flip`.
- Learn: "GK/KH is KH/GK turned over, and KH/GK is −m₂. So GK/KH = −1/m₂, and m₁ = −1/m₂."
- Teach: "Watch m₂ fly into the equation."

**26 · `product`** · reveal
- Screen: the TMT of `product`.
- Learn: "Multiply both sides by m₂: m₁m₂ = −1. Perpendicular lines that aren't vertical have slopes that multiply to −1."
- Teach: "Watch m₂ move beside m₁."

**27 · `card-perp`** · scene
- Screen: `CH10.card` "Perpendicular Slopes Theorem" (text in 2.2).
- Learn: "That's the Perpendicular Slopes Theorem. To find a perpendicular slope, flip the slope over and change its sign."
- Teach: "Read the card."

**28 · `nonvertical`** · scene
- Screen: a vertical line and a horizontal line meet at a right-angle mark; "undefined · 0 = ?" in gray.
- Learn: "Why "not vertical"? A vertical line has no slope, so a vertical line and a horizontal one, though perpendicular, have no product to take."
- Teach: "Look at the vertical and horizontal lines."

**29 · `confess`** · scene · CONFESSION
- Screen: both cards side by side; "iff" on each flashes; under each, the proved direction gets a white arrow and the reverse a gray dashed arrow with "true; not proved here".
- Learn: "I have to confess: both cards say "iff", but we proved only one way, from the lines to the slopes. The reverse is true too; we'll use it unproved."
- Teach: "Compare the proved and unproved directions."

**30 · `your-turn`** · guess · YOUR TURN
- Screen: the your-turn plane with J(0, 1), K(5, 4), JK, L(3, −2) and the gray guide x = 18 with "N(18, y)?".
- Learn: "Your turn. JK has slope 3/5. For which y does N(18, y) make LN perpendicular to JK?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `m27` "y = −27", `p23` "y = 23", `m11` "y = −11", `p7` "y = 7"; reveal with `markWrong: true`.
- Check: right `m27`; wrong `p23`.
- After (right `m27`): "Right: LN needs slope −5/3. With a run of 18 − 3 = 15, the rise must be −25, so y = −2 − 25 = −27."
- After (`p23`): "Tempting, but no. The next step shows why."
- After (`m11`): "That gives LN slope −9/15 = −3/5: the sign changed, but not flipped over. It needs −5/3: y = −27."
- After (`p7`): "That gives LN slope 9/15 = 3/5, equal to JK's: parallel, not perpendicular. It needs −5/3: y = −27."

**31 · `your-turn-why`** · reveal
- Screen: the yellow dashed line through L with slope 5/3; it turns about L to the blue line LN with slope −5/3; the right-angle mark draws where it meets JK extended.
- Learn: "y = 23 gives slope 5/3: flipped, but the sign wasn't changed. 3/5 times 5/3 is +1, not −1, so those lines aren't perpendicular."
- Teach: "Watch the line turn into place."

**32 · `resolve`** · scene · HOOK RESOLVED
- Screen: the runner returns; AB and CD flash with "4/5" each (teal) and a gray ∥ mark; CD and DE with "4/5 · (−5/4) = −1" and a right-angle mark at D.
- Learn: "Back to the runner: AB and CD have equal slopes, so they're parallel. CD's and DE's slopes multiply to −1, so the thigh and shin are perpendicular."
- Teach: "Find the parallel pair and the right angle."

**33 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, three items: "Two lines that aren't vertical are parallel iff their slopes are equal." / "Two lines that aren't vertical are perpendicular iff their slopes multiply to −1." / "To get a perpendicular slope, flip the slope over and change its sign."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."

**34 · `teaser`** · scene · TEASER
- Screen: a long wire rises to the right; a stand-in walker dot is partway up; a gray "halfway?" tag.
- Learn: "Next: a tightrope walker climbs a long sloping wire. Where is he when he's halfway up? Coordinates make it easy."
- Teach: "Next: The Midpoint Formula"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `ab-cd` | options | `[data-opt="both"]` | `[data-opt="flip"]` |
| `cd-de` | options | `[data-opt="m54"]` | `[data-opt="m45"]` |
| `par-explore` | explore | `h.drag([0.298,2.928],[-1.479,3.954])`, `h.drag([-1.479,3.954],[0.598,-0.5])`, `h.drag([0.598,-0.5],[0.954,1.521])` | none |
| `idea-par` | options | `[data-opt="tri"]` | `[data-opt="meet"]` |
| `asa-guess` | options | `[data-opt="asa"]` | `[data-opt="sim"]` |
| `perp-explore` | explore | `h.drag([5,4],[2,1])`, `h.drag([2,1],[3,-2])`, `h.drag([3,-2],[1,3])` | none |
| `product-guess` | options | `[data-opt="m1"]` | `[data-opt="p1"]` |
| `which-result` | options | `[data-opt="alt"]` | `[data-opt="pyth"]` |
| `your-turn` | options | `[data-opt="m27"]` | `[data-opt="p23"]` |

(`par-explore`: the handle starts at 40° on the radius-3 circle about (−2, 1), (0.298, 2.928); the drags go to 80°, −30° and 10°.)

**Teacher's guide.**
- Big idea (about 20 minutes): parallel lines have equal slopes and perpendicular lines have slopes that multiply to −1 (for lines that aren't vertical); both facts are proved with triangles from earlier chapters.
- Concepts and how they're covered:
  - The runner's pairs of slopes: `grid`…`puzzle`.
  - Parallel lines, equal slopes: `direction`, `par-explore`, and the proof `need-par`…`m-equal`; the statement `card-par`.
  - Perpendicular lines, slopes multiplying to −1: `perp-explore`, `product-guess`, and the proof `need-perp`…`product`; the statement `card-perp`.
  - Why vertical lines are left out: `nonvertical`.
  - What was proved and what wasn't (the converses): `confess`.
  - Using the theorems: `your-turn`, `your-turn-why`, `resolve`.
- Examples: the runner (AB and CD slope 4/5, DE slope −5/4); J(0, 1), K(5, 4), L(3, −2), N(18, y): y = −27 for perpendicular, y = 7 for parallel.
- Where students go wrong:
  - Flipping the slope without changing its sign, or changing the sign without flipping.
  - Using the theorems with a vertical line.
  - Calling two lines parallel from equal slopes when they share a point: then they are one and the same line.
  - In the proofs: reading m₂ as +KH/GK, forgetting that ℓ₂ goes down.
- Background:
  - The track: Harvard's indoor "tuned track" (1977), designed by Thomas McMahon and Peter Greene from the runner studies, was springier than usual tracks; runners there ran a few percent faster and were injured less.
  - The converses: if m₁ = m₂, take the line through a point of ℓ₂ parallel to ℓ₁; it has slope m₁ (proved), so it is the one line through that point with that slope, ℓ₂ itself (a nonvertical line is fixed by one point and its slope). The perpendicular converse goes the same way.
  - More practice: A(−4, 6), B(−2, 0), C(2, −3), D(5, −2): AB has slope −3, CD slope 1/3, so AB ⊥ CD. The triangle A(0, 0), B(5, 2), C(7, −3) has slopes 2/5, −5/2 and −3/7, a right angle at B, and AB = BC = √29 (isosceles).
  - In calculus, the slope of a curve at a point is the slope of its tangent line there; for a circle centered at O, the tangent at (x₁, y₁) is perpendicular to the radius, so its slope is −x₁/y₁.

### 3.5 `17-5-the-midpoint-formula`: The Midpoint Formula

**From the source.**
- The opening: a photograph of Steve McPeak, who holds several tightrope-walking records; once he walked up a wire rising at 40° to a height of 45 feet in 71 seconds. Used as the HOOK with our own stand-in (D21).
- The figure: the wire with his positions midway and at the top; the origin at the wire's bottom end A(0, 0); the top B(54, 45): 54 feet across and 45 feet up. Used in `coords`, `back-wire`, `resolve`.
- The question: his coordinates at the midpoint of the trip; it seems reasonable to guess half of the end's, (27, 22.5), and that is easy to prove. Used as the held guess `halfway-guess` and in `half-rule`.
- One dimension first: P₁P₂ on the x-axis with midpoint M, coordinates x₁, x, x₂ with x₁ < x < x₂; P₁M = MP₂; the Ruler Postulate gives x − x₁ = x₂ − x; so 2x = x₁ + x₂ and x = (x₁ + x₂)/2; the same holds if x₂ < x < x₁; the midpoint's coordinate is the average of the ends'. Used in `one-d`…`either-way`.
- Two dimensions: lines through P₁, M and P₂ perpendicular to both axes make two right triangles (congruent by A.A.S.) and two parallelograms; the triangles give equal runs, the parallelograms copy them onto the x-axis, so the foot of M is the midpoint of the feet of P₁ and P₂, and x = (x₁ + x₂)/2; the same reasoning gives y. Used in `plane-need`…`same-y`, with our letters (D22).
- The statement, named the Midpoint Formula. Used in `card`.
- A book exercise: the midpoint of (3, −6) and (4, −7); used only as the one-line counterexample in `half-rule` (D25).
- Book exercises: the circle with diameter endpoints (3, 2) and (−1, −6) has center C(1, −2); one end of diameter EF is E(5, −4); find F. A book exercise is the YOUR TURN (D24).
- Left out (to the guide): book exercises (expressions), 4–7 (their figure is lost), 8, 9, 11, the quadrilateral of 12–17, the triangle of 18–23, 25–26 and 28, the triangle of 29–34, and the centroid problem of the exercises.

**Arc.**
- Hook: where was the walker halfway up the wire (beats 2–4; held). Resolved in `resolve` (30): ((0 + 54)/2, (0 + 45)/2) = (27, 22.5).
- Confession (`confess`, 14): the one-dimensional proof assumed P₂ lies to the right of P₁; the lesson owns up and lets the learner drag P₂ past P₁.
- Your turn (`your-turn`, 27): the circle with center C(1, −2); diameter EF has E(5, −4); where is F? Tempting wrong answer: (3, −3), the midpoint of E and C. Explained in `your-turn-why` (28).
- Takeaway (31); teaser (32): Descartes and proofs by coordinates.

**Colors.**

| Quantity | Color |
| --- | --- |
| x-coordinates and horizontal lengths: x₁, x, x₂; UM, VP₂, RS, ST; 54, 27 | gold |
| y-coordinates: y₁, y, y₂; 45, 22.5 | pink |
| the midpoint's coordinates once found: (x₁ + x₂)/2 in readouts, (27, 22.5), (3.5, −6.5), (−3, 0) | teal |
| the two equal halves P₁M and MP₂ (one tick each) | periwinkle ("violet") |
| points (A, B, P₁, M, P₂, C, E, F) and names, the wire, the axes, the walker | white |
| grid, tick numbers, dashed perpendiculars, the circle, notes | gray |

**World** (world units = plane units, y up).
- Wire (`wire`, `coords`, `halfway-guess`, `back-wire`, `resolve`), 1 unit = 1 foot: ground y = 0 from x = −3 to 60; the wire from A (0, 0) to B (54, 45), white; a gray pole (54, 0)–(54, 47); a gray anchor stake at A. The walker: a white dot r 5 with a short gray balance pole across it. Gray note: "our sketch; the original is a photograph of Steve McPeak on the wire". From `coords`: `CH17.plane` x [−3, 58], y [−3, 48], ticks and numbers every 9 (9, 18, 27, 36, 45, 54), no grid, origin named A instead of O. Box (−4, −4)–(60, 50).
- One dimension (`one-d`…`divide`, `either-way`): `NL.line` y 0, span [−6, 8], unit 1, ticks every 1, no numbers until `either-way`. P₁ at −3, M at 1, P₂ at 5, with x₁, x, x₂ written under them (gold). Periwinkle ticks on P₁M and MP₂. Box (−6.6, −1.6)–(8.6, 1.8).
- `either-way`: numbers every 1 appear; P₁ fixed at −3; P₂ a `CH10.handle` on the line (span [−6, 8], snap 0.5), starting at 5; M follows at (x₁ + x₂)/2.
- Two dimensions (`plane-need`…`same-y`): `CH17.plane` x [−1, 9], y [−1, 6.5], ticks every 1, no numbers. P₁ (1, 1), M (4, 3), P₂ (7, 5). Gray dashed lines through each point perpendicular to both axes. U (1, 3), V (4, 5); feet on the x-axis R (1, 0), S (4, 0), T (7, 0). △P₁UM and △MVP₂ (white outlines, right-angle marks at U and V, gray arcs at P₁ and M for the equal angles) are drawn with `CH17.legs(P₁, M, { corner: 'v' })` and `CH17.legs(M, P₂, { corner: 'v' })` (up first, so the corners are U and V) plus the halves. Parallelograms UMSR and VP₂TS (gray fill 0.15). Box (−1.6, −1.6)–(9.6, 6.8).
- `any-seg`: the plane widens to x [−6, 9], y [−5, 7], numbers every 2, grid every 1 (0.2). Handles P₁ (1, 1), P₂ (7, 5), bounds [−5.5, −4.5, 8.5, 6.5], snap 1; M follows. Box (−6.6, −5.6)–(9.6, 7.6).
- `half-rule`: `CH17.plane` x [−1, 6], y [−8, 1], numbers every 1. The segment from (3, −6) to (4, −7); a gray hollow dot at (2, −3.5) labeled "half of (4, −7)"; the midpoint (3.5, −6.5) in the reveal. Box (−1.6, −8.6)–(6.6, 1.6).
- Your turn (`your-turn`, `your-turn-why`): `CH17.plane` x [−5, 7], y [−7, 3], numbers every 1. The gray circle with center C (1, −2) and radius √20 ≈ 4.47; E (5, −4) on it. In `your-turn-why`: the yellow hollow dot at (3, −3), the blue F (−3, 0), the diameter EF. Box (−5.6, −7.6)–(7.6, 3.6).
- Teaser: our stand-in page (17.6) at 0.6 scale.

**Habits.**
- (a) Need → idea → do.
  - One dimension: `need` (is halving right, and why?) → `one-d` (idea: start on one line, where the Ruler Postulate measures) → `equal`…`divide` (do).
  - Two dimensions: `plane-need` (a slanted segment can't be measured along one line) → `idea` (the feet of P₁, M, P₂ on the x-axis: is S the midpoint of RT? then the one-line result applies) → `drops`…`same-y` (do).
- (b) Tint list (whole tokens): `['x_1', gold, 'one-d'…'any-seg']`, `['x_2', gold, same]`, `['x', gold, same]`, `['y_1', pink, 'same-y'…'any-seg']`, `['y_2', pink, same]`, `['y', pink, same]`, `['54', gold, 'coords'…'halfway-guess']` and `['54', gold, 'average']` and `['54', gold, 'back-wire'…'resolve']`, `['45', pink, 'coords'…'halfway-guess']` and `['45', pink, 'resolve']`, `['27', teal, 'average']`, `['(27,\ 22.5)', teal, 'resolve']`, `['(3.5,\ −6.5)', teal, 'half-rule']`, `['(−3,\ 0)', teal, 'your-turn'…'your-turn-why']`, `['UM', gold, 'um-vp'…'copy-down']`, `['VP_2', gold, same]`, `['RS', gold, 'copy-down'…'s-mid']`, `['ST', gold, same]`, `['P_1M', violet, 'equal'…'substitute']`, `['MP_2', violet, same]`. Point names stay white. At most 3 tinted symbols per caption.
- (c) TMT steps (`CH10.eqs`, one per beat):
  - `substitute`: `P_1M = MP_2` → `x - x_1 = x_2 - x`; the differences fly from the notes `P_1M = x - x_1` and `MP_2 = x_2 - x` (`extra`), 1.2 s.
  - `add-x`: → `2x - x_1 = x_2`; the right-hand −x crosses over and joins x as 2x (gray note "+ x"), 1.2 s.
  - `add-x1`: → `2x = x_1 + x_2`; −x₁ crosses to the right as +x₁ (gray note "+ x₁"), 1.2 s.
  - `divide`: → `x = \frac{x_1 + x_2}{2}`; the 2 drops under the right side (gray note "÷ 2"), 1.2 s.
  - `average`: a copy of the right side `\frac{x_1 + x_2}{2}` → `\frac{0 + 54}{2} = 27`; 0 and 54 fly from the gray note "the wire: 0 and 54" (`extra`), 1.2 s.
  - `copy-down`: `UM = VP_2` → `RS = ST`; RS and ST fly from the notes `RS = UM` and `ST = VP_2` (`extra`), 1.2 s.
  - `s-mid`: the one-dimensional result, kept as a gray note since `divide`, slides into the column as `x = \frac{x_1 + x_2}{2}` and turns white, 1 s.
  - `same-y`: a copy → `y = \frac{y_1 + y_2}{2}`; the three x's become y's, 1.2 s.
  - `back-wire`: `\left(\frac{x_1 + x_2}{2},\ \frac{y_1 + y_2}{2}\right)` → `\left(\frac{0 + 54}{2},\ \frac{y_1 + y_2}{2}\right)`; 0 and 54 fly from the labels A(0, 0) and B(54, 45) (`extra`), 1.2 s.
  - `resolve`: → `\left(\frac{0 + 54}{2},\ \frac{0 + 45}{2}\right)`; 0 and 45 fly from the labels (`extra`), 1.2 s; then `= (27,\ 22.5)` writes on.
- (d) Live and morphing figures:
  - `wire` (morph): the walker slides from A to B along the wire.
  - `either-way` (live; claim: the one-line formula holds with P₂ on either side of P₁): the learner drags P₂ along the line; M follows at the average; the readout shows x₁, x₂, (x₁ + x₂)/2, P₁M and MP₂ (always equal).
  - `drops` (morph): the dashed perpendiculars grow from P₁, M and P₂ to the axes.
  - `any-seg` (live; claim: the Midpoint Formula finds the midpoint of any segment): the learner drags P₁ and P₂ anywhere; M follows; the readout shows M's coordinates and P₁M = MP₂. Snapped to whole numbers inside the box.
  - `your-turn-why` (morph): a dot steps from E to C (4 left, 2 up), then the same step again to F.

**Beats.**

**2 · `wire`** · scene · HOOK
- Screen: the ground, the pole and the wire draw on; the walker slides from the bottom to the top; the gray stand-in note fades in.
- Learn: "Steve McPeak, a record-setting tightrope walker, once walked up a wire rising at 40° to a height of 45 feet. It took him 71 seconds."
- Teach: "Watch the walker climb the wire."

**3 · `coords`** · scene
- Screen: the axes settle with the origin at the wire's bottom; A (0, 0) and B (54, 45) write.
- Learn: "Put the origin at the wire's bottom end, A(0, 0). At the top, B(54, 45), he had gone 54 feet across and 45 feet up."
- Teach: "Read the coordinates of A and B."

**4 · `halfway-guess`** · guess · held
- Screen: the walker returns to the middle of the wire with a gray "( ?, ? )" tag.
- Learn: "Where was he halfway up the wire? Pick the coordinates of the wire's midpoint."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `half` "(27, 22.5)", `x` "(27, 45)", `y` "(54, 22.5)"; saved, judged in `resolve`.
- Check: right `half`; wrong `y`.
- After (any pick): "Saved. Halving seems reasonable. Let's see why it works, and whether it always does."

**5 · `need`** · scene
- Screen: the wire dims; a gray segment with two free ends appears beside it, neither end at the origin.
- Learn: "To be sure, we need the midpoint of any segment, not just one that starts at the origin. As usual, start with the simplest case."
- Teach: "Look at a segment with both ends free."

**6 · `one-d`** · scene
- Screen: the number line; P₁, M, P₂ with x₁, x, x₂ under them (gold); periwinkle ticks on the halves.
- Learn: "One dimension first: a segment P₁P₂ on a numbered line, with midpoint M. Their coordinates are x₁, x and x₂, with P₂ on the right."
- Teach: "Find x₁, x and x₂ under the points."

**7 · `equal`** · scene
- Screen: `P_1M = MP_2` writes in the column; the two halves pulse periwinkle.
- Learn: "M is the midpoint, so its two halves are equal: P₁M = MP₂."
- Teach: "Read the equation."

**8 · `ruler`** · scene
- Screen: gray notes `P_1M = x - x_1` and `MP_2 = x_2 - x` write beside the halves.
- Learn: "The Ruler Postulate measures each half: P₁M = x − x₁ and MP₂ = x₂ − x. Both differences are positive here, so no bars are needed."
- Teach: "Read the two notes."

**9 · `substitute`** · reveal
- Screen: the TMT of `substitute`.
- Learn: "Substitute: x − x₁ = x₂ − x."
- Teach: "Watch the two differences fly in."

**10 · `add-x`** · reveal
- Screen: the TMT of `add-x`.
- Learn: "Add x to both sides. The two x's on the left join up: 2x − x₁ = x₂."
- Teach: "Watch the x cross over."

**11 · `add-x1`** · reveal
- Screen: the TMT of `add-x1`.
- Learn: "Add x₁ to both sides: 2x = x₁ + x₂."
- Teach: "Watch x₁ cross over."

**12 · `divide`** · reveal
- Screen: the TMT of `divide`; a gray copy of the result stays at the side as a note.
- Learn: "Divide both sides by 2: x = (x₁ + x₂)/2. The midpoint's coordinate is the two ends' coordinates added and halved."
- Teach: "Watch the 2 drop below."

**13 · `average`** · reveal
- Screen: the gray note "the wire: 0 and 54"; the TMT of `average`.
- Learn: "Adding two numbers and halving the sum is taking their average. For the wire's ends, 0 and 54, the average is 27."
- Teach: "Watch 0 and 54 fly into the average."

**14 · `confess`** · scene · CONFESSION
- Screen: the 1-D figure returns; P₂ gets a gray "what if it's here?" ghost to the left of P₁.
- Learn: "I have to confess: I assumed P₂ was to the right of P₁. If it's on the left, the halves are x₁ − x and x − x₂. Does the formula survive?"
- Teach: "Look at the ghost point on the left."

**15 · `either-way`** · explore
- Screen: numbers appear on the line; P₂ is a white handle; readout x₁ = −3, x₂ (gold), (x₁ + x₂)/2 (teal), P₁M and MP₂ (violet).
- Learn: "Drag P₂ to the left of P₁ and back. M sits at the average of the ends. Watch the two halves."
- Teach: "Drag the white dot past the other end."
- Do: `CH10.handle` `p2` (on the line, [−6, 8], snap 0.5); `CH10.readout` rows `x1`, `x2`, `avg`, `h1`, `h2`.
- Done: one release with P₂ left of P₁ and one with P₂ right of it (gray counter "sides: 1 of 2").
- After (done): "On either side, the halves stay equal: the same steps, with the signs flipped, give the same formula."

**16 · `plane-need`** · scene
- Screen: the 2-D plane; P₁ (1, 1), P₂ (7, 5), the segment, and M with periwinkle ticks on the halves.
- Learn: "Now a slanted segment in the plane, with midpoint M(x, y). No single numbered line runs along it."
- Teach: "Find the midpoint M on the segment."

**17 · `idea`** · guess
- Screen: gray dashed lines drop from P₁, M, P₂ to the x-axis, with feet R, S, T.
- Learn: "Drop P₁, M and P₂ straight down to the x-axis, landing at R, S and T. Is S the midpoint of RT?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `yes` "Yes, S is halfway", `no` "No, S is off-center", `dep` "It depends on the slant".
- Check: right `yes`; wrong `dep`.
- After (right `yes`): "Right, and that's the idea: prove it, and the one-line result gives M's x-coordinate at once."
- After (`no`): "It is halfway, whatever the slant. Prove that, and the one-line result gives M's x-coordinate at once."
- After (`dep`): "It is halfway for every slant. Prove that, and the one-line result gives M's x-coordinate at once."

**18 · `drops`** · scene
- Screen: the dashed lines grow through P₁, M and P₂ perpendicular to both axes; U and V get names; △P₁UM and △MVP₂ outline white with right-angle marks at U and V.
- Learn: "Draw lines through P₁, M and P₂ perpendicular to both axes. They make two right triangles, P₁UM and MVP₂, one under each half."
- Teach: "Watch the lines grow and the triangles appear."

**19 · `aas-guess`** · guess
- Screen: the gray arcs at P₁ and M; the halves' ticks.
- Learn: "Why are △P₁UM and △MVP₂ congruent?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `aas` "Two angles and a side: AAS", `sss` "All three sides: SSS", `not` "They aren't congruent".
- Check: right `aas`; wrong `sss`.
- After (right `aas`): "Right: right angles at U and V, equal corresponding angles at P₁ and M (P₁U ∥ MV), and P₁M = MP₂. The AAS Congruence Theorem."
- After (`sss`): "We don't know the legs yet. Right angles at U and V, equal corresponding angles at P₁ and M, and P₁M = MP₂: AAS."
- After (`not`): "They are: right angles at U and V, equal corresponding angles at P₁ and M, and P₁M = MP₂. AAS."

**20 · `um-vp`** · scene
- Screen: UM and VP₂ turn gold; `UM = VP_2` writes.
- Learn: "So their matching legs are equal: UM = VP₂, the two runs across."
- Teach: "Read the new equation."

**21 · `copy-down`** · reveal
- Screen: UMSR and VP₂TS fill gray; notes `RS = UM`, `ST = VP_2`; the TMT of `copy-down`.
- Learn: "Each run has a copy on the x-axis, its opposite side in a parallelogram: RS = UM and ST = VP₂. So RS = ST."
- Teach: "Watch RS and ST fly into the equation."

**22 · `s-mid`** · reveal
- Screen: S pulses between R and T; the TMT of `s-mid`.
- Learn: "So S is the midpoint of RT. R, S and T have coordinates x₁, x and x₂, so the one-line result applies: x = (x₁ + x₂)/2."
- Teach: "Watch the one-line result slide in."

**23 · `same-y`** · reveal
- Screen: the dashed lines to the y-axis brighten briefly, feet labeled y₁, y, y₂ (pink); the TMT of `same-y`.
- Learn: "The same steps along the y-axis give y = (y₁ + y₂)/2."
- Teach: "Watch the x's turn into y's."

**24 · `card`** · scene
- Screen: `CH10.card` "The Midpoint Formula" (text in 2.2).
- Learn: "That's the Midpoint Formula: the midpoint's coordinates are the averages of the ends' coordinates."
- Teach: "Read the card."

**25 · `any-seg`** · explore
- Screen: the plane widens; P₁ and P₂ become white handles; M follows; readout P₁, P₂ (white), M (teal), P₁M and MP₂ (violet, two decimals).
- Learn: "Drag P₁ and P₂ anywhere, into any quadrant. Watch M's coordinates and the two halves."
- Teach: "Drag the two white dots to new places."
- Do: two `CH10.handle`s `p1`, `p2` (bounds [−5.5, −4.5, 8.5, 6.5], snap 1); `CH17.mid`; `CH10.readout` rows `p1`, `p2`, `m`, `h1`, `h2`.
- Done: three releases, at least one with a point outside quadrant I (gray counter "moves: 1 of 3").
- After (done): "Wherever the ends go, averaging their coordinates lands exactly halfway: the halves always match."

**26 · `half-rule`** · guess
- Screen: the half-rule plane; the segment from (3, −6) to (4, −7).
- Learn: "The wire's midpoint looked like half of B's coordinates. Does halving the far end's coordinates always give the midpoint?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `origin` "Only when the other end is (0, 0)", `always` "Yes, always", `never` "No, never".
- Check: right `origin`; wrong `always`.
- After (right `origin`): "Right: halving (4, −7) gives (2, −3.5), far from the segment. Averaging gives (3.5, −6.5). Halving works only from (0, 0)." (The gray and teal dots appear.)
- After (`always`): "Halving (4, −7) gives (2, −3.5), far from the segment. Averaging gives (3.5, −6.5). Halving works only from (0, 0)." (The dots appear.)
- After (`never`): "It works when the other end is (0, 0): (0 + x₂)/2 is half of x₂. Here, halving gives (2, −3.5); the midpoint is (3.5, −6.5)." (The dots appear.)

**27 · `your-turn`** · guess · YOUR TURN
- Screen: the your-turn plane; the gray circle, its center C(1, −2), the point E(5, −4) and a gray "F?" on the far side.
- Learn: "Your turn. A circle has center C(1, −2). One end of the diameter EF is E(5, −4). Where is F?"
- Teach: "Tap one of the four boxes below."
- Do: `W.options` `f` "(−3, 0)", `mid` "(3, −3)", `neg` "(−5, 4)", `sum` "(6, −6)"; reveal with `markWrong: true`.
- Check: right `f`; wrong `mid`.
- After (right `f`): "Right: C is the midpoint of EF, so (5 + x)/2 = 1 and (−4 + y)/2 = −2. Then x = −3 and y = 0: F(−3, 0)."
- After (`mid`): "Tempting, but no. The next step shows why."
- After (`neg`): "(−5, 4) is E with its signs changed, the point opposite E across O, not across C. Step from E to C, then again: (−3, 0)."
- After (`sum`): "(6, −6) adds E and C. C is the average of E and F, so F = (2 · 1 − 5, 2 · (−2) + 4) = (−3, 0)."

**28 · `your-turn-why`** · reveal
- Screen: the yellow hollow dot at (3, −3) between E and C; a dot steps from E to C (4 left, 2 up), then the same step again to the blue F; the diameter draws.
- Learn: "(3, −3) is what the formula gives for E and C, but that's the midpoint of EC. Here C is the midpoint and F is the unknown end."
- Teach: "Follow the two equal steps from E to F."

**29 · `back-wire`** · reveal
- Screen: the wire and its axes return; the formula line comes back; the TMT of `back-wire`.
- Learn: "Back to the wire, from A(0, 0) to B(54, 45). Put the x-coordinates 0 and 54 into the formula."
- Teach: "Watch 0 and 54 fly into the formula."

**30 · `resolve`** · reveal · HOOK RESOLVED (judges `halfway-guess`)
- Screen: the TMT of `resolve`; `= (27, 22.5)` writes; the walker moves to (27, 22.5); the `halfway-guess` boxes return with the saved pick and "(27, 22.5)" framed blue.
- Learn: "Then 0 and 45 for y. Halfway, he was at (27, 22.5): half of B's coordinates, because the wire starts at the origin."
- Teach: "Compare your guess with the blue answer."

**31 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, three items: "The midpoint of P₁P₂ is ((x₁ + x₂)/2, (y₁ + y₂)/2): average the x's, average the y's." / "Halving one end's coordinates works only when the other end is the origin." / "Given the midpoint and one end, take the same step again to find the other end."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."

**32 · `teaser`** · scene · TEASER
- Screen: our stand-in page draws on (frame, the title "La Géométrie", "1637", gray lines of text).
- Learn: "Next: the man who joined algebra and geometry, and how coordinates can prove theorems with algebra alone."
- Teach: "Next: Coordinate Proofs"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `halfway-guess` | options (held) | `[data-opt="half"]` | `[data-opt="y"]` |
| `either-way` | explore | `h.drag([5,0],[-5,0])`, `h.drag([-5,0],[2,0])` | none |
| `idea` | options | `[data-opt="yes"]` | `[data-opt="dep"]` |
| `aas-guess` | options | `[data-opt="aas"]` | `[data-opt="sss"]` |
| `any-seg` | explore | `h.drag([1,1],[-4,3])`, `h.drag([7,5],[5,-3])`, `h.drag([-4,3],[0,-4])` | none |
| `half-rule` | options | `[data-opt="origin"]` | `[data-opt="always"]` |
| `your-turn` | options | `[data-opt="f"]` | `[data-opt="mid"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): the midpoint of a segment has the averages of its ends' coordinates, proved first on one line with the Ruler Postulate and then in the plane with congruent triangles and parallelograms.
- Concepts and how they're covered:
  - The question and the natural guess: `wire`, `coords`, `halfway-guess`, `need`.
  - One dimension: `one-d`…`divide`; the average: `average`; P₂ on either side: `confess`, `either-way`.
  - Two dimensions: `plane-need`, `idea`, `drops`, `aas-guess`, `um-vp`, `copy-down`, `s-mid`, `same-y`; the statement `card`.
  - Any segment: `any-seg`; when halving works: `half-rule`.
  - Working backward from a midpoint: `your-turn`, `your-turn-why`; the hook: `back-wire`, `resolve`.
- Examples: the wire from (0, 0) to (54, 45), midpoint (27, 22.5); (3, −6) and (4, −7), midpoint (3.5, −6.5); the circle with center (1, −2) and E(5, −4), so F(−3, 0).
- Where students go wrong:
  - Subtracting instead of adding: (x₂ − x₁)/2 is half the run, not the midpoint's coordinate.
  - Halving only the far end when neither end is at the origin.
  - Mixing x's and y's in one average.
  - Working backward: taking the midpoint of the known end and the center instead of doubling the step.
- Background:
  - Steve McPeak, an American high-wire walker, set several records; the photograph of this walk was taken by Franklin Berger in 1977. A 40° slope is about 0.84, close to 45/54 ≈ 0.83.
  - More practice: (0, 0) and (12, −20) → (6, −10); (5, −8) and (−5, 8) → (0, 0); (−11, 9) and (1, −13) → (−5, −2). The quadrilateral (4, 9), (8, −3), (2, −7), (−2, 5) has both diagonals' midpoints at (3, 1), so its diagonals bisect each other and it is a parallelogram. In the triangle (6, 7), (−4, 9), (0, 1), the segment joining the midpoints of two sides has slope −2, equal to the third side's: they are parallel, as the Midsegment Theorem says.
  - The circle with diameter ends (3, 2) and (−1, −6) has center (1, −2) and radius 2√5 ≈ 4.47; the point (4, 1) is 3√2 ≈ 4.24 from the center, so it lies inside.
  - The centroid: for (0, 9), (2, 1), (10, 11) the medians meet at (4, 7), the average of the three vertices. In general the centroid is ((x₁ + x₂ + x₃)/3, (y₁ + y₂ + y₃)/3).
  - The formula generalizes: the point a fraction t of the way from P₁ to P₂ is (x₁ + t(x₂ − x₁), y₁ + t(y₂ − y₁)).

### 3.6 `17-6-coordinate-proofs`: Coordinate Proofs

**From the source** (this lesson's text sits at the end of the 17.5 brief, `l5.N`; its exercises in the 17.6 brief, `l6.N`).
- The opening: coordinate (analytic) geometry was created in the seventeenth century by René Descartes, who believed mathematics was a uniquely powerful tool and applied deductive reasoning to other fields; his creation joined geometry and algebra into one subject; his idea was to use coordinates and algebra to find facts that only ingenuity could find with earlier methods; a portrait (from a painting by Frans Hals in the Louvre) and the first page of his 1637 work are shown (l5.271–289, the page itself l5.235–268). Used as the HOOK with our own stand-in page (D26); his words are not quoted.
- The method: place a coordinate system on the figure, then use algebra to show the relation (l5.290–293). Used in `procedure`.
- Example 1: the diagonals of a rectangle are equal; A(0, 0), B(a, 0), C(a, b), D(0, b); by the Distance Formula AC = √(a² + b²) = DB (l5.294–315). Used in `rect-given`…`equal`.
- The advice: the proof is simple because of where the axes were placed; put the origin at a vertex and the x-axis along a side (l5.317–320). Used in `place-guess`, `letters`.
- Example 2: a midsegment of a triangle is parallel to the third side; A(0, 0), B(a, 0), C(b, c); M(b/2, c/2), N((a + b)/2, c/2) by the Midpoint Formula; the slope of MN is 0, like AB's (l5.321–341). Used in `mid-given`…`drag-c`.
- Book exercises: the parallelogram A(0, 0), B(a, 0), D(b, c), C(a + b, c); write the midpoints of the diagonals AC and DB; which theorem about a parallelogram's diagonals does their equality prove? (l6.30–37). The YOUR TURN (D28).
- the exercises: a circle with the origin at its center; find A and C from B's coordinates and prove that an angle inscribed in a semicircle is right (l6.118–133). Named in the closing teaser only, not worked (D29).
- Left out (to the guide): the trapezoid of 1–5, the isosceles right triangle of 6–8, the parallelogram test of 9–13 (l6.5–43), and the exercises's median to the hypotenuse, rectangle test, midpoint quadrilateral and rhombus (l6.48–116).

**Arc.**
- Hook: Descartes's claim that coordinates and algebra can do what took ingenuity (beats 2–4; the guess "does a proof with letters cover every rectangle?" is held). Resolved in `resolve` (29): one computation with a and b proved the Rectangle Diagonals Theorem for every rectangle, with no clever triangles.
- Confession: none (D23).
- Your turn (`your-turn`, 27): the diagonals of parallelogram ABCD have the same midpoint, ((a + b)/2, c/2): which theorem does that prove? Tempting wrong answer: "the diagonals are equal", because two equal things were found. Explained in `your-turn-why` (28).
- Takeaway (30); teaser (31): the closing beat of the chapter and the course (D29).

**Colors.**

| Quantity | Color |
| --- | --- |
| a: the length along the x-axis (rectangle's width, AB in the triangle and parallelogram) | gold |
| the height: b in the rectangle; c in the triangle and parallelogram | pink |
| b in the triangle and parallelogram (how far right the top vertex sits), only in scenes without the rectangle | lavender |
| results: the diagonals AC and DB and √(a² + b²) (rectangle); the slope of MN (triangle); the shared midpoint ((a + b)/2, c/2) (your turn) | teal |
| points and names, sides, the stand-in page, the axes | white; notes, ticks gray |

**World** (world units = plane units, y up).
- Page (`descartes`, `idea`, `proof-guess`, `resolve`): our stand-in: a white rectangle (−3, −4)–(3, 4) with a gray margin line; the title "La Géométrie" (our text) at (0, 3.1); "1637" at (0, 2.4); ten gray text lines from y = 1.6 down to y = −3.4. Gray note: "our stand-in for the first page of Descartes's 1637 work". Box (−4, −5)–(4, 5).
- `idea`: beside the page (to its right on wide stages, below on narrow ones, shift (8, 0) or (0, −9)): the rectangle A (−2.5, −1.5), B (2.5, −1.5), C (2.5, 1.5), D (−2.5, 1.5) with diagonals and the two triangles △DAB and △CBA filled gray 0.2, recalling the earlier proof.
- Rectangle (`rect-given`…`equal`): A (0, 0), B (5, 0), C (5, 3), D (0, 3); diagonals AC, DB teal. Before `place-guess` there are no axes; from `letters` `CH17.plane` x [−1, 7], y [−1, 5], ticks every 1, no numbers; vertex labels A(0, 0), B(a, 0), C(a, b), D(0, b) (a gold, b pink). Box (−1.6, −1.6)–(7.6, 5.6).
- `any-rect`: `CH10.handle` at C, bounds [1, 1, 6.5, 4.5], snap 0.5; B (a, 0) and D (0, b) follow; readout a, b, AC, DB.
- Triangle (`mid-given`…`drag-c`): A (0, 0), B (6, 0), C (2, 4) (a = 6, b = 2, c = 4); M (1, 2), N (4, 2); MN white, a gray "∥?" between MN and AB until `parallel`. Plane x [−1, 7], y [−1, 5], no numbers. Box (−1.6, −1.6)–(7.6, 5.6).
- `drag-c`: `CH10.handle` at C, bounds [−1, 1, 7, 4.8], snap 0.5; M and N follow; readout slope of MN, slope of AB (teal).
- Your turn (`your-turn`, `your-turn-why`): A (0, 0), B (5, 0), D (2, 3), C (7, 3) (a = 5, b = 2, c = 3); diagonals AC and DB; their shared midpoint (3.5, 1.5) marked by one white dot. Plane x [−1, 8], y [−1, 4.5], no numbers. Box (−1.6, −1.6)–(8.6, 5). `your-turn-why`: D slides from (0, 3) (a rectangle) to (2, 3) to (3.5, 3), C following at (a + b, c); readout AC and DB (teal, two decimals); the midpoint dot stays shared.
- Teaser: a circle of radius 4 about O; A (−4, 0), C (4, 0), B (2.4, 3.2) labeled "B(a, b)"; △ABC with a right-angle mark at B. Box (−5, −4.6)–(5, 4.8).

**Habits.**
- (a) Need → idea → do. The whole method is one trick, shown twice: `rect-given` (need: prove AC = DB) → `place-guess` (idea: put the origin at a vertex and the x-axis along a side, so many coordinates are 0) → `letters`…`equal` (do); then `mid-given` (need) → `place2` (the same idea) → `m-guess`…`parallel` (do).
- (b) Tint list (whole tokens): `['a', gold, 'letters'…'equal']`, `['b', pink, 'letters'…'equal']`, `['AC', teal, 'rect-given'…'equal']`, `['DB', teal, same]`, `['\sqrt{a^2 + b^2}', teal, 'ac-simplify'…'equal']`; `['a', gold, 'place2'…'your-turn-why']`, `['b', lavender, same]`, `['c', pink, same]`, `['m_{MN}', teal, 'slope-mn'…'drag-c']`. The letter a or b inside words is never tinted (KaTeX tokens only). Point names stay white. At most 3 tinted symbols per caption.
- (c) TMT steps (`CH10.eqs`, one per beat; the Distance Formula and the slope formula sit as gray notes at the top of the column, the sources of each new line):
  - `ac-x`: a copy of `P_1P_2 = \sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}` → `AC = \sqrt{(a - 0)^2 + (y_2 - y_1)^2}`; a flies from C's label, 0 from A's (`extra`), 1.2 s.
  - `ac-y`: → `AC = \sqrt{(a - 0)^2 + (b - 0)^2}`; b from C's label, 0 from A's, 1.2 s.
  - `ac-simplify`: → `AC = \sqrt{a^2 + b^2}`; the two "− 0"s fade, 1 s.
  - `db-x`: a copy of the formula → `DB = \sqrt{(a - 0)^2 + (y_2 - y_1)^2}`; a from B's label, 0 from D's, 1.2 s.
  - `db-y`: → `DB = \sqrt{(a - 0)^2 + (0 - b)^2}`; 0 from B's label, b from D's, 1.2 s.
  - `db-simplify`: → `DB = \sqrt{a^2 + b^2}`; (0 − b)² becomes b², 1 s.
  - `equal`: the two lines merge into `AC = DB`; the two √(a² + b²) slide together and fade, 1.2 s.
  - `slope-mn`: a copy of `m = \frac{y_2 - y_1}{x_2 - x_1}` → `m_{MN} = \frac{\frac{c}{2} - \frac{c}{2}}{x_2 - x_1}`; the c/2's fly from N's and M's labels (`extra`), 1.2 s.
  - `slope-run`: → `m_{MN} = \frac{\frac{c}{2} - \frac{c}{2}}{\frac{a+b}{2} - \frac{b}{2}}`; (a + b)/2 from N's label, b/2 from M's, 1.2 s.
  - `slope-zero`: → `m_{MN} = \frac{0}{\frac{a}{2}} = 0`; the top collapses to 0 and the bottom to a/2, 1.2 s.
- (d) Live and morphing figures:
  - `any-rect` (live; claim: the letters a and b cover every rectangle): the learner drags C; B and D follow; the readout shows a, b, AC and DB, always equal.
  - `drag-c` (live; claim: MN ∥ AB for every triangle): the learner drags C anywhere above the x-axis; M and N follow; the readout shows the slope of MN, always 0.
  - `your-turn-why` (morph; claim: a shared midpoint doesn't make the diagonals equal): D slides right; AC and DB grow unequal while their midpoint stays shared.

**Beats.**

**2 · `descartes`** · scene · HOOK
- Screen: the stand-in page draws on: frame, margin, title, year, text lines; the gray note fades in.
- Learn: "In 1637 René Descartes published the work that joined algebra and geometry into one subject: coordinate geometry."
- Teach: "Watch the page draw on."

**3 · `idea`** · scene
- Screen: beside the page, the earlier rectangle with its diagonals and two gray triangles.
- Learn: "His idea: let coordinates and algebra find facts that used to take ingenuity, like spotting the right pair of congruent triangles."
- Teach: "Look at the earlier proof's two triangles."

**4 · `proof-guess`** · guess · held
- Learn: "A coordinate proof names points with letters, like (a, b), and computes. Can one computation prove a fact for every rectangle?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `all` "Yes, for every rectangle at once", `one` "No, it checks one rectangle", `grid` "Only whole-number rectangles"; saved, judged in `resolve`.
- Check: right `all`; wrong `one`.
- After (any pick): "Saved. Let's try it on a theorem we already know, and check your guess at the end."

**5 · `procedure`** · scene
- Screen: three gray steps write: "1 place the axes", "2 name the corners", "3 compute".
- Learn: "The method: place a coordinate system on the figure, write its corners' coordinates, then let algebra show what we want."
- Teach: "Read the three steps."

**6 · `rect-given`** · scene
- Screen: the page fades; rectangle ABCD draws with its diagonals AC and DB in teal; gray "Given / Prove" lines: "rectangle ABCD", "AC = DB".
- Learn: "Our first target is an old friend, the Rectangle Diagonals Theorem. Given rectangle ABCD, prove its diagonals are equal: AC = DB."
- Teach: "Read what is given and what to prove."

**7 · `place-guess`** · guess
- Learn: "Where should the axes go? We want as many coordinates as possible to be 0, since zeros make the algebra short."
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `corner` "Origin at A, x-axis along AB", `center` "Origin at the center", `off` "Origin outside the rectangle".
- Check: right `corner`; wrong `center`.
- After (right `corner`): "Right: with O at A and the x-axis along AB, three corners touch an axis, and four coordinates are 0." (The axes settle.)
- After (`center`): "Centered axes give every corner a nonzero coordinate, like (a/2, b/2). With O at A, four coordinates are 0." (The axes settle.)
- After (`off`): "Then no coordinate is 0 at all. With O at A and the x-axis along AB, four of them are." (The axes settle.)

**8 · `letters`** · scene
- Screen: a gold brace "a" under AB and a pink brace "b" beside AD; the labels A(0, 0), B(a, 0), D(0, b) write.
- Learn: "Let the rectangle be a wide and b tall, where a and b stand for any positive numbers. Then A is (0, 0), B is (a, 0) and D is (0, b)."
- Teach: "Read the labels at A, B and D."

**9 · `c-guess`** · guess
- Screen: a gray "C(?, ?)" at C.
- Learn: "What are C's coordinates?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `ab` "(a, b)", `ba` "(b, a)", `apb` "(a + b, b)".
- Check: right `ab`; wrong `ba`.
- After (right `ab`): "Right: C is straight above B, so its x-coordinate is a, and level with D, so its y-coordinate is b."
- After (`ba`): "x comes first: C is above B, so x = a, and level with D, so y = b. C is (a, b)."
- After (`apb`): "C is straight above B, not farther right: x = a. Level with D: y = b. C is (a, b)."

**10 · `any-rect`** · explore
- Screen: C becomes a white handle; readout a (gold), b (pink), AC and DB (teal).
- Learn: "Drag C to make the rectangle wide, tall or square. Whatever its shape, it's still A(0, 0), B(a, 0), C(a, b), D(0, b)."
- Teach: "Drag the white dot at C."
- Do: `CH10.handle` `c` (bounds [1, 1, 6.5, 4.5], snap 0.5); `CH10.readout` rows `a`, `b`, `ac`, `db`.
- Done: three releases, one wider than tall and one taller than wide (gray counter "shapes: 1 of 3").
- After (done): "One picture with letters stands for all of these rectangles. Now let algebra measure the diagonals."

**11 · `ac-x`** · reveal
- Screen: the gray formula note at the top of the column; the TMT of `ac-x`.
- Learn: "Use the Distance Formula on A(0, 0) and C(a, b). Across: a − 0."
- Teach: "Watch a and 0 fly into the formula."

**12 · `ac-y`** · reveal
- Screen: the TMT of `ac-y`.
- Learn: "Up: b − 0."
- Teach: "Watch b and 0 fly into the formula."

**13 · `ac-simplify`** · reveal
- Screen: the TMT of `ac-simplify`.
- Learn: "Subtracting 0 changes nothing: AC = √(a² + b²)."
- Teach: "Watch the zeros disappear."

**14 · `db-x`** · reveal
- Screen: the TMT of `db-x`.
- Learn: "Now DB, from D(0, b) to B(a, 0). Across: a − 0 again."
- Teach: "Watch a and 0 fly into the formula."

**15 · `db-y`** · reveal
- Screen: the TMT of `db-y`.
- Learn: "Up: 0 − b. It's negative, because D is higher than B."
- Teach: "Watch 0 and b fly into the formula."

**16 · `db-simplify`** · reveal
- Screen: the TMT of `db-simplify`.
- Learn: "But (0 − b)² = (−b)² = b², since squaring makes it positive. So DB = √(a² + b²) too."
- Teach: "Watch (0 − b)² become b²."

**17 · `equal`** · reveal
- Screen: the TMT of `equal`; both diagonals flash teal.
- Learn: "Both diagonals equal √(a² + b²), so AC = DB, by substitution. And a and b were any lengths, so that's every rectangle."
- Teach: "Watch the two lines become AC = DB."

**18 · `mid-given`** · scene
- Screen: the rectangle clears; △ABC draws with M and N, the midpoints of AC and BC (tick marks), and MN; gray "Prove: MN ∥ AB".
- Learn: "Now a triangle, with new letters. M and N are the midpoints of AC and BC. Prove MN ∥ AB, the Midsegment Theorem's first half."
- Teach: "Read what is given and what to prove."

**19 · `place2`** · scene
- Screen: the axes settle with O at A and the x-axis along AB; labels A(0, 0), B(a, 0), C(b, c) (a gold, b lavender, c pink).
- Learn: "Same placement: O at A, x-axis along AB, so A(0, 0) and B(a, 0). C can be anywhere above, so give it new letters: (b, c)."
- Teach: "Read the labels at A, B and C."

**20 · `m-guess`** · guess
- Screen: a gray "M(?, ?)".
- Learn: "Where is M, the midpoint of AC?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `half` "(b/2, c/2)", `bc` "(b, c/2)", `ac` "(a/2, c/2)".
- Check: right `half`; wrong `ac`.
- After (right `half`): "Right: average A(0, 0) and C(b, c): ((0 + b)/2, (0 + c)/2) = (b/2, c/2), by the Midpoint Formula."
- After (`bc`): "Both coordinates are averaged: ((0 + b)/2, (0 + c)/2) = (b/2, c/2)."
- After (`ac`): "M is on AC, not AB: average A(0, 0) and C(b, c) to get (b/2, c/2)."

**21 · `n-mid`** · scene
- Screen: N's label writes: `N\left(\tfrac{a+b}{2},\ \tfrac{c}{2}\right)`.
- Learn: "N averages B(a, 0) and C(b, c): N is ((a + b)/2, c/2). M and N have the same y-coordinate, c/2."
- Teach: "Read N's coordinates."

**22 · `slope-mn`** · reveal
- Screen: the gray slope note at the top; the TMT of `slope-mn`.
- Learn: "MN's slope: rise over run. The rise is N's y-coordinate minus M's: c/2 − c/2."
- Teach: "Watch the two y-coordinates fly in."

**23 · `slope-run`** · reveal
- Screen: the TMT of `slope-run`.
- Learn: "The run is N's x-coordinate minus M's: (a + b)/2 − b/2."
- Teach: "Watch the two x-coordinates fly in."

**24 · `slope-zero`** · reveal
- Screen: the TMT of `slope-zero`.
- Learn: "The top is 0, and the bottom is a/2, which isn't 0 since B isn't A. So MN's slope is 0."
- Teach: "Watch the slope come out to 0."

**25 · `parallel`** · scene
- Screen: AB flashes with "slope 0"; the gray "∥?" becomes ∥ marks on MN and AB.
- Learn: "AB lies on the x-axis, so its slope is 0 too. Equal slopes: by the Parallel Slopes Theorem, MN ∥ AB."
- Teach: "Find the parallel marks on MN and AB."

**26 · `drag-c`** · explore
- Screen: C becomes a white handle; readout slope of MN, slope of AB (teal).
- Learn: "Drag C anywhere above the x-axis. M and N follow. Watch MN's slope."
- Teach: "Drag the white dot at C."
- Do: `CH10.handle` `c` (bounds [−1, 1, 7, 4.8], snap 0.5); `CH17.mid` for M and N; `CH10.readout` rows `mn`, `ab`.
- Done: three releases, one with C left of A and one right of B (gray counter "triangles: 1 of 3").
- After (done): "MN's slope is always 0: M and N are always at the same height, c/2. One computation covered all these triangles."

**27 · `your-turn`** · guess · YOUR TURN
- Screen: the parallelogram with labels A(0, 0), B(a, 0), D(b, c), C(a + b, c); diagonals AC and DB; the two midpoints, written ((a + b)/2, c/2) for each (teal), meet in one dot.
- Learn: "Your turn. In parallelogram ABCD, both diagonals have the same midpoint, ((a + b)/2, c/2). Which theorem does that prove?"
- Teach: "Tap one of the three boxes below."
- Do: `W.options` `bisect` "Its diagonals bisect each other", `equal` "Its diagonals are equal", `perp` "Its diagonals are perpendicular"; reveal with `markWrong: true`.
- Check: right `bisect`; wrong `equal`.
- After (right `bisect`): "Right: the shared midpoint cuts each diagonal into two equal halves. That's the Parallelogram Diagonals Property, proved with algebra."
- After (`equal`): "Tempting, but no. The next step shows why."
- After (`perp`): "Nothing here measures an angle. A shared midpoint cuts each diagonal in half: the diagonals bisect each other."

**28 · `your-turn-why`** · reveal
- Screen: D slides from (0, 3) to (2, 3) to (3.5, 3); the readout AC and DB pulls apart (equal only at the start); the midpoint dot stays shared.
- Learn: "Two equal midpoints aren't two equal lengths. As D slides, the diagonals grow unequal, yet they still share a midpoint."
- Teach: "Watch the diagonals' lengths as D slides."

**29 · `resolve`** · scene · HOOK RESOLVED (judges `proof-guess`)
- Screen: the stand-in page returns beside the rectangle and its lines √(a² + b²); the `proof-guess` boxes return with the saved pick and "Yes, for every rectangle at once" framed blue.
- Learn: "Because a and b stood for any lengths, one computation proved the theorem for every rectangle, with no clever triangles. That was Descartes's idea."
- Teach: "Compare your guess with the blue answer."

**30 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, three items: "Place the axes well: the origin at a corner and the x-axis along a side." / "Name the corners with letters, so one computation covers every figure of the kind." / "Distance, slope and midpoint formulas turn lengths, parallels and midpoints into algebra."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."

**31 · `teaser`** · scene · TEASER (closing)
- Screen: the circle about O draws; A, C and B(a, b) on it; △ABC with a right-angle mark at B.
- Learn: "Coordinates reach circles too. Put O at a circle's center and B(a, b) on it: slopes alone show an angle in a semicircle is right."
- Teach: "The end of the chapter"

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `proof-guess` | options (held) | `[data-opt="all"]` | `[data-opt="one"]` |
| `place-guess` | options | `[data-opt="corner"]` | `[data-opt="center"]` |
| `c-guess` | options | `[data-opt="ab"]` | `[data-opt="ba"]` |
| `any-rect` | explore | `h.drag([5,3],[6,2])`, `h.drag([6,2],[2,4.5])`, `h.drag([2,4.5],[3,3])` | none |
| `m-guess` | options | `[data-opt="half"]` | `[data-opt="ac"]` |
| `drag-c` | explore | `h.drag([2,4],[-1,3])`, `h.drag([-1,3],[6.5,2])`, `h.drag([6.5,2],[3,4.5])` | none |
| `your-turn` | options | `[data-opt="bisect"]` | `[data-opt="equal"]` |

**Teacher's guide.**
- Big idea (about 15 minutes): to prove a theorem with coordinates, place the axes so many coordinates are 0, name the corners with letters, and compute with the Distance Formula, slopes and the Midpoint Formula; letters make the proof cover every figure of its kind.
- Concepts and how they're covered:
  - Descartes's idea, against the earlier proof's congruent triangles: `descartes`, `idea`, `proof-guess`, `resolve`.
  - The method and good placement: `procedure`, `rect-given`, `place-guess`, `letters`, `c-guess`.
  - Letters cover every figure: `any-rect`, `drag-c`.
  - The Rectangle Diagonals Theorem by coordinates: `ac-x`…`equal`.
  - The Midsegment Theorem's parallel half by coordinates: `mid-given`…`parallel`.
  - Reading what a computation proves: `your-turn`, `your-turn-why`.
- Examples: the rectangle A(0, 0), B(a, 0), C(a, b), D(0, b); the triangle A(0, 0), B(a, 0), C(b, c) with M(b/2, c/2) and N((a + b)/2, c/2); the parallelogram A(0, 0), B(a, 0), D(b, c), C(a + b, c).
- Where students go wrong:
  - Placing the axes so no coordinate is 0, which makes the algebra long.
  - Giving a figure special coordinates it doesn't have (C at (a, a) makes the rectangle a square, and the proof covers only squares).
  - Treating a check with numbers as a proof.
  - Reading "equal midpoints" as "equal diagonals".
- Background:
  - René Descartes (1596–1650) published *La Géométrie* in 1637 as an appendix to his *Discourse on the Method*. The best-known portrait of him is after Frans Hals; it hangs in the Louvre.
  - More coordinate proofs to try: the median to the hypotenuse of a right triangle is half the hypotenuse (with A(0, 0), B(2a, 0), C(0, 2b), the midpoint of BC is (a, b), at distance √(a² + b²) from A, half of BC = 2√(a² + b²)); a parallelogram with equal diagonals is a rectangle (with D(b, c), (a + b)² + c² = (a − b)² + c² forces 4ab = 0, so b = 0); the midpoints of any quadrilateral's sides form a parallelogram (corners at multiples of 2 make the midpoints whole); a rhombus's diagonals are perpendicular (slopes c/(a + b) and c/(b − a) multiply to c²/(b² − a²) = −1, because a² = b² + c²).
  - The closing problem: with the center at O and radius r, A(−r, 0), C(r, 0) and B(a, b) with a² + b² = r²; the slopes of BA and BC are b/(a + r) and b/(a − r), whose product is b²/(a² − r²) = −1. So the angle at B is right: the Semicircle Corollary, by algebra.
  - The isosceles right triangle with A(0, 0), B(a, 0), C(0, a): CB = a√2 and the midpoint of CB is (a/2, a/2).

---

## 4. Shared widgets needed

Only what two or more Chapter 17 lessons use and the shared code lacks. Everything lives in one new file, `lessons/shared/src/ch17.js`, which defines one global, `window.CH17`.

**Reused, not rebuilt.**
- Drag handles: `CH10.handle` (box bounds, `snap: 1` for grid points, projections `CH10.onSegment` and `CH10.onCircle`, `releases`, `setDraft`, `lock`).
- Guesses: `W.options` (`data-opt`), `CH8.pointGuess` (17.1 `plot-b`), `NL.line(...).marker` (17.2 `throw-guess`). `NL.line` also draws the one-dimensional lines of 17.1 and 17.5.
- HUD: `CH10.readout` (live rows, `frac: true` for slopes), `CH10.eqs` (lines, gray `note`s as `extra` sources, `replace`, `merge`), `CH10.card` (statements), `CH8.list` (takeaways).
- Figures: `CH10.poly` (triangles, rectangles, parallelograms; 17.3 `why-same` grows a slope triangle with `CH10.sim` and `moveTo`), `CH5.seg` and `CH5.ticks` (segments, labels, equal-length ticks), `AN.arc` (angle marks and right-angle marks, `right: 'auto'`), `CH7.par` (parallel arrow marks), `CH8.mirror` (a line clipped to a box; wrapped by `plane.line`).
- Rewrites: `E.TransformMatchingTex`, through `CH10.eqs`.
- Numbers: `CH10.num`, `CH10.frac`, `NL.fmt`.
- One-lesson pieces stay in each lesson's `src/figures.js`: the map sheet (17.1), the court and player and a simple-radical helper for 17.2's readouts (17.2), the airplane (17.3), the runner (17.4), the wire and walker (17.5), the stand-in page and the closing circle (17.6).

**Why each piece is new.**
- `NL.line` numbers one horizontal line and `CH9.grid` draws a block of unit cells; nothing draws two perpendicular numbered axes with an origin, a grid, quadrant numerals and named points whose labels show their live coordinates, or drops a point's perpendiculars to both axes with colored feet: `CH17.plane` (with `point`, `drops`, `line`, `swingY`).
- Nothing draws the two legs from one point to another (across, then up, or up, then across) with live run and rise labels that keep their signs and a right-angle mark at the corner: `CH17.legs`.
- No shared helper writes a coordinate pair in KaTeX, gives a slope as a reduced fraction or "undefined", a midpoint, a squared distance, or a point's quadrant: `CH17.pairTex`, `CH17.slope`, `CH17.mid`, `CH17.dist2`, `CH17.dist`, `CH17.quadrant`.

### 4.1 File, loading and contract

- `lessons/shared/src/ch17.js` is an IIFE like `ch10.js`: `(function (root) { const CH17 = {}; … root.CH17 = CH17; if (typeof module !== 'undefined' && module.exports) module.exports = CH17; })(this)`. Its header comment carries the FINAL API below. In Node only the pure helpers (4.2) are used; the figure builders are defined but never called there.
- Load order: `'src/ch17.js'` goes right after `'src/ch10.js'` in both `SHARED_SCRIPTS` and `GUIDE_SCRIPTS` in `lessons/shared/build.mjs`, and in the expected order in `test/build.test.mjs`, giving `… 'ch9.js', 'ch10.js', 'ch17.js', 'quote.js', …`. If other chapters' files (`ch11.js`…`ch16.js`) have been placed after `ch10.js` when this lands, `ch17.js` goes after the last of them; the order among chapter files doesn't matter. Lesson configs never list it.
- Dependencies: only what this checkout already has: `E` (engine.js), `W` (widgets.js), `AN` (angles.js), `NL.fmt` (numberline.js), `CH5.seg` and `CH5.ticks` (ch5.js), `CH8.mirror` (ch8.js), `CH10.num` and `CH10.frac` (ch10.js) and `G` (geom.js). CH17 never calls another chapter's file from another lane (`CH11`…`CH16`), even when one is present; in particular the Chapter 11 lane's `CH11.surd` is not used (D32).
- Contract (the same as CH10's):
  - World units are plane units, y up: the plane's point (x, y) is the world point [x, y], so `CH10.handle`, `CH8.pointGuess` and `h.tapWorld` work in coordinates directly. A point argument is `[x, y]` or a function returning one; mobs built from function points re-read them every frame.
  - Every method that animates returns an engine Anim whose `finish` sets the exact final state, even on an Anim that was never played (instant replay, rebuilds). A `hide` made before its mobs are on stage still removes them when it runs.
  - Default colors are white `#FFFFFF` and gray `#888888`; the lesson passes every quantity color. CH17 never picks yellow, blue, green or red.
  - Every object has `mobs` (an array) and `region(pad)` → `[x0, y0, x1, y1]` in world units.
  - Sizes in px are CSS px × `scene.uiScale`; KaTeX labels go through `E.Label`. No CH17 object takes pointer events or emits events.

### 4.2 Pure helpers (Node and browser)

- `CH17.pairTex(p, { dp = 2 })` → string. `p` is `[x, y]`; a number goes through `CH10.num(v, { dp, tex: true })` (true minus, no trailing zeros), a string (KaTeX) is used as given. Returns `'(' + x + ',\\ ' + y + ')'`.
- `CH17.dist2(p, q)` → `(q[0] − p[0])² + (q[1] − p[1])²`, exact for integers. `CH17.dist(p, q)` → its square root.
- `CH17.slope(p, q, { ltr = false })` → `{ rise, run, m, tex, raw }`. `rise = q[1] − p[1]`, `run = q[0] − p[0]`; with `ltr: true` the two points are first put in left-to-right order (so `run ≥ 0`). `m = rise / run`, or `null` when `run` is 0. `tex`: `CH10.frac(rise, run).tex` when both are integers, else `CH10.num(m, { dp: 2, tex: true })`, or `'\\text{undefined}'` when `run` is 0. `raw`: `'\\tfrac{' + rise + '}{' + run + '}'`, unreduced, with true minus signs. Throws when p and q coincide.
- `CH17.mid(p, q)` → `[(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]`.
- `CH17.quadrant(p)` → `1 | 2 | 3 | 4 | 'x-axis' | 'y-axis' | 'origin'` (a coordinate within 1e-9 of 0 counts as 0).

Tests (`lessons/shared/test/ch17.test.mjs`, Node):

| Call | Expect |
| --- | --- |
| `pairTex([3, 4])`, `pairTex([-5, 2])` | `'(3,\\ 4)'`, `'(−5,\\ 2)'` |
| `pairTex([27, 22.5])`, `pairTex([3.5, -6.5])` | `'(27,\\ 22.5)'`, `'(3.5,\\ −6.5)'` |
| `pairTex(['x_1', 'y_1'])` | `'(x_1,\\ y_1)'` |
| `dist2([0, 7], [15, 10])`, `dist([0, 7], [15, 10])` | 234, ≈ 15.2971 |
| `dist([-2, 5], [7, -1])` | ≈ 10.8167 (√117) |
| `slope([-3, -1], [1, 2])` | rise 3, run 4, m 0.75, tex `'\\tfrac{3}{4}'`, raw `'\\tfrac{3}{4}'` |
| `slope([-6, 2], [-4, -2])` | rise −4, run 2, m −2, tex `'−2'`, raw `'\\tfrac{−4}{2}'` |
| `slope([3, 1], [-2, 3])` | rise 2, run −5, m −0.4, tex `'−\\tfrac{2}{5}'`, raw `'\\tfrac{2}{−5}'` |
| `slope([3, 1], [-2, 3], { ltr: true })` | rise −2, run 5, m −0.4, tex `'−\\tfrac{2}{5}'`, raw `'\\tfrac{−2}{5}'` |
| `slope([2, -3], [2, 4])` | rise 7, run 0, m `null`, tex `'\\text{undefined}'` |
| `slope([0, 0], [5, 4.5])` | m 0.9, tex `'0.9'` |
| `slope([1, 1], [1, 1])` | throws |
| `mid([0, 0], [54, 45])`, `mid([3, -6], [4, -7])` | [27, 22.5], [3.5, −6.5] |
| `quadrant([3, 4])`, `([-5, 2])`, `([-3, -2])`, `([2, -3])` | 1, 2, 3, 4 |
| `quadrant([3, 0])`, `([0, -2])`, `([0, 0])` | `'x-axis'`, `'y-axis'`, `'origin'` |

### 4.3 `CH17.plane(scene, opts)`: numbered axes, grid, points with coordinates, perpendiculars

- `opts`: `{ x: [x0, x1], y: [y0, y1]` (required: the drawn span of each axis), `ticks = { every: 1, label: 1 }` (`label`: a step, an array of values, or 0 for none), `numbers = true`, `numColor = '#888888'`, `size = 15` (13 on stages narrower than 700 px), `grid = false` (or `{ every = 1, color = '#888888', opacity = 0.25, width = 1 }`), `axisNames = true` (x at the right end, y at the top end, white), `origin = 'O'` (KaTeX name written below-left of the crossing, or `false`), `quadrants = false` (`true`: gray I, II, III, IV at the centers of the four visible regions), `color = '#FFFFFF'`, `width = 2`, `arrows = true` (arrowheads at both ends of both axes), `z = 2 }`. The number 0 is never written at the origin. Tick numbers on the x-axis sit below it, on the y-axis to its left.
- Returns:
  - `show({ parts, runTime = 1.2, lag = 0.15 })` Anim. `parts` defaults to `['grid', 'x', 'y', 'ticks', 'numbers', 'names', 'origin']` plus `'quadrants'` when that option is on; the grid fades in, the x-axis draws from O outward both ways, then the y-axis, then ticks and numbers stagger, then names. Given `parts`, only those draw.
  - `hide({ parts })` Anim (fades; all parts by default).
  - `swingY({ runTime = 1.4 })` Anim: the y-axis, with its ticks and numbers, appears as a copy of the x-axis turning 90° counterclockwise about O; numbers stay upright the whole time; `finish` leaves exactly the y-axis that `show({ parts: ['y', …] })` draws. Used only by 17.1, but it moves the plane's own y-axis mobs, which no lesson should reach into.
  - `box(pad = 0)` → `[x0, y0, x1, y1]`, the axes' span; `region(pad = 0.6)` includes the names and numbers.
  - `point(id, c, popts)` → `pt`. `c` is a point or a function point. `popts`: `{ name = id` (KaTeX, `''` for none), `nameDeg = 'auto'` (away from the origin), `dot = true`, `r = 5`, `color = '#FFFFFF'`, `coords = false` (`true`: the label is the name followed by `CH17.pairTex(c)`, updated live; a KaTeX string: that text instead; a function `(p) => KaTeX`), `xColor`, `yColor` (with `coords: true`, the two numbers in these colors), `dp = 2`, `size = 19 }`. `pt`: `{ id, c, moveTo(c, { runTime = 1 })` Anim, `set(c)` (instant), `show({ runTime = 0.5 })` Anim (the dot pops, then the label writes), `hide` Anim, `setLabel(tex | true | false)` (instant), `label` (the `E.Label` or `null`), `mobs`, `region(pad)` `}`. A function `c` makes the dot and label follow every frame.
  - `drops(pt | c, dopts)` → `{ show({ runTime = 0.8, lag = 0.2 })` Anim (each dashed line grows from the point to its axis), `hide` Anim, `feet` → `{ x: [px, 0], y: [0, py] }`, `mobs }`. `dopts`: `{ to = 'both' | 'x' | 'y', colorX = '#888888', colorY = '#888888', dash = [6, 5], width = 1.5, feet = true` (a dot r 3.5 at each foot, in its drop's color), `footNames = {}` (`{ x: KaTeX, y: KaTeX }`, written beside the feet), `mark = true` (right-angle marks at the feet), `values = false` (`true`: the foot's coordinate written by the axis in its drop's color) `}`. Live: follows a moving point every frame; a drop of length 0 hides itself and its mark.
  - `line(p, q, { color = '#FFFFFF', width = 2, dash, name = '', nameColor, arrows = true })` → the `CH8.mirror` object for the line through p and q, clipped to `box(0.3)`; p and q may be function points.
  - `mobs`.

### 4.4 `CH17.legs(scene, p, q, opts)`: the run and rise from one point to another

- `opts`: `{ corner = 'h'` (`'h'`: across first, corner `[q[0], p[1]]`; `'v'`: up first, corner `[p[0], q[1]]`), `colorRun = '#FFFFFF'`, `colorRise = '#FFFFFF'`, `width = 3`, `labels = { run: false, rise: false }` (each `false`, `'value'` (the signed difference, `CH10.num`), `'abs'` (its absolute value), a KaTeX string, or `(values) => KaTeX`), `labelColor` (defaults to each leg's color), `size = 18`, `arrows = false` (`true`: an arrowhead at the end of each leg in its direction of travel, so a negative rise points down), `mark = true` (a right-angle mark at the corner), `z = 6 }`.
- The run's label sits on the side of the run away from the rise; the rise's label sits on the side of the rise away from p (outside the right triangle p, corner, q).
- Returns `{ run, rise` (the two `CH5.seg` objects), `corner` → point, `values` → `{ run: q[0] − p[0], rise: q[1] − p[1] }`, `show({ runTime = 0.9, lag = 0.3 })` Anim (the run draws, then the rise, then the mark and the labels), `hide` Anim, `set({ colorRun, colorRise, labels })` (instant), `flash(which = 'both' | 'run' | 'rise')` Anim, `mobs`, `region(pad = 0.5) }`.
- Live: p and q may be function points; a leg of length 0, with its label and the corner mark, is hidden for that frame.

### 4.5 Events and instant replay

- CH17 emits no events and takes no input. Input comes from `CH10.handle`, `CH8.pointGuess`, `NL.line(...).marker` and `W.options`.
- Rebuilds: a lesson restores an explored state with `handle.setDraft(saved)` and then `lock`; plane points, drops and legs built on the handle's `p` follow through function points, and `CH10.readout` rows recompute from them, so an instant rebuild draws the same picture with the same labels and numbers.
- In instant mode every Anim's `finish` lands on the final state: `plane.show` with every requested part drawn, `swingY` with the y-axis upright and its numbers in place, `pt.moveTo` at the target, `drops.show` fully grown, `legs.show` with its mark and labels.

### 4.6 Who uses what

| Piece | 17.1 | 17.2 | 17.3 | 17.4 | 17.5 | 17.6 |
| --- | --- | --- | --- | --- | --- | --- |
| `pairTex` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `dist2`, `dist` | | ✓ | | | ✓ | ✓ |
| `slope` | | | ✓ | ✓ | | ✓ |
| `mid` | | | | | ✓ | ✓ |
| `quadrant` | ✓ | ✓ | | | ✓ | |
| `plane` (`show`, `hide`, `point`) | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `plane.drops` | ✓ | ✓ | | | ✓ | |
| `plane.line` | | | ✓ | ✓ | | |
| `plane.swingY`, `quadrants` | ✓ | | | | | |
| `legs` | | ✓ | ✓ | ✓ | ✓ | |


---

## 5. Decisions

Every open question, decided with the most faithful default.

- **D1 · Scope.** Six lessons, one per source lesson, in the source's order. The chapter summary and review is not a lesson. Chapter 17 is the source's last chapter, so 17.6 is the course's last lesson (D29).
- **D2 · Plane coordinates are world coordinates.** `CH17.plane` puts the plane's point (x, y) at the world point [x, y] (unit 1). Handles, point guesses and the checker's `h.tapWorld` then work in coordinates directly; each lesson frames its plane with `ctx.frame`.
- **D3 · Notation.** Coordinates `(x, y)` with true minus signs; subscripts read "x one" (introduced in 17.2 `subscripts`); slope as a word until 17.3 `m-name`, then m, m₁, m₂, m_MN; Roman numerals for quadrants, explained where they appear; "iff" on cards, as the course has used it since its definitions lesson. "Nonvertical" is introduced in 17.3 `confess` and spelled "not vertical" or "that aren't vertical" in captions.
- **D4 · Names.** One name per statement (table in 2.2). The source names the Distance Formula and the Midpoint Formula. Its two slope theorems have only numbers; we call them the Parallel Slopes Theorem and the Perpendicular Slopes Theorem, built from what each says. Earlier results keep the course's names (2.2), including the Triangle Inequality Theorem and the AAS Congruence Theorem.
- **D5 · 17.1's map.** The source only mentions maps; there is no map figure. The hook shows a plain gray map sheet with one marked spot and a fold line: no streets, places or grid letters (those would be new scenery). The spot becomes A(3, 4), the source's own first point.
- **D6 · 17.1's left-out problems.** The figure of book exercises is lost. The three-dimensional box of book exercises and the connect-the-dots picture of the exercises go to the guide's background; neither is a lesson beat.
- **D7 · 17.1's held guess.** "How many numbers?" is judged in `two-numbers`, as soon as the lesson has found the answer, not at the end; the hook itself is resolved at the end by laying axes on the map.
- **D8 · 17.2's free throw.** Our stand-in sketch (player, ball, hoop, pole; gray note "a stand-in sketch of a free throw") carries the source's numbers: release 7 ft up, basket 10 ft up and 15 ft ahead. The origin is on the floor at the free-throw line, under the ball, as the source places it, so A(0, 7) and B(15, 10).
- **D9 · 17.2's letters.** The source names the feet on the axes A, B, C, D, the same letters as the ball and basket. Because the court returns at the end, the feet here are E, F (on the x-axis) and G, H (on the y-axis); the parallelograms are QP₂FE and P₁QHG. The your-turn points A, B, C become J, K, L for the same reason.
- **D10 · 17.2's order.** The court's two legs (15 and 3) are found before the general proof, as the simplest case and the reason to want a formula; the hook's number is computed only after the formula is proved, as the source does.
- **D11 · 17.2's your turn.** Book exercises as one question: the three lengths are given (in simple radical form), and the learner decides whether the points make a triangle. The plot (a book exercise) is the explanation beat.
- **D12 · 17.3's airplane.** Our outline stand-in with the gray note naming the photograph. The held guess asks for the climb per meter forward (0.8), the source's 12/15 in another form.
- **D13 · 17.3's lost numerators.** The source's AB has a slope with denominator 4 and CD a negative slope with denominator 5; the numerators are lost. We chose AB from (−3, −1) to (1, 2), slope 3/4, and CD from (−2, 3) to (3, 1), slope −2/5.
- **D14 · 17.3's reason.** The source states that a line's slope is one number without saying why any two points give the same value. The lesson gives the reason in one caption beat (`why-same`): two slope triangles on one line are similar by the A.A. Similarity Theorem. This is a reason from an earlier chapter, shown on the lesson's own figure, not a new scene.
- **D15 · 17.3's confession.** `slope-def` says every line's direction gets a number; vertical lines (the source's "undefined" sentence) get none. The lesson takes it back in `confess` and rewrites the card.
- **D16 · 17.3's your turn and teaser.** A book exercise's side BC (slope −2) is the your turn; a book exercise (the perpendicular sides' slopes, 1/2 and −2) is the teaser. The vertices A, B, C are renamed R, S, T because A, B, C already name the slope examples.
- **D17 · 17.4's runner.** The computer drawings are replaced by our stick figure on a grid, built so that AB and CD have slope 4/5 and DE slope −5/4, the values read from the damaged text ("4/5" for both parallel limbs, "4/5 and −5/4" for the perpendicular pair). The university (Harvard) and the track's story are in the guide; the caption says "a university".
- **D18 · 17.4's proof letters.** The source reuses A–F in its proofs; the runner already uses A–E. The parallel proof uses △PQR and △STU with the x-axis as the transversal; the perpendicular proof uses △FGH with the right angle at G and the altitude GK.
- **D19 · 17.4's confession.** The source proves one direction of each theorem and says the other "can be shown". The cards state both directions ("iff"); `confess` says only one was proved and that the reverse is used without proof (in `resolve`, the your turn's parallel option, and 17.6 `parallel`). The guide sketches the converses.
- **D20 · 17.4's your turn.** A book exercise (y = −27), with the points renamed J(0, 1), K(5, 4), L(3, −2), N(18, y). The options include a book exercise's parallel answer (7) as a plain wrong choice.
- **D21 · 17.5's walker.** Our stand-in (a white dot with a balance pole) with the gray note naming the photograph of Steve McPeak; the 40°, 45 feet and 71 seconds are stated as facts. The photographer's name is in the guide only.
- **D22 · 17.5's letters.** The source's feet A, B, C and corners D, F would clash with the wire's A and B; the lesson uses feet R, S, T and corners U, V.
- **D23 · Confessions.** Only 17.3 (vertical lines), 17.4 (converses) and 17.5 (P₂ assumed on the right) take something back. 17.1, 17.2 and 17.6 draw, say and assume nothing they later retract.
- **D24 · 17.5's your turn.** A book exercise with the center from a book exercise given: C(1, −2), E(5, −4), so F(−3, 0). The source's diameter ends A and B are not shown (A, B name the wire's ends).
- **D25 · 17.5's half rule.** The source's own guess (halve the top's coordinates) is tested with a book exercise's points as a one-line counterexample in `half-rule`; it is not a practice problem, and its answer is given in the after-caption.
- **D26 · 17.6's page.** No portrait is drawn (it is a person's likeness). The first page of the 1637 work is replaced by our stand-in: a frame, the title "La Géométrie" in our type, "1637", and gray lines; the gray note names the original. Descartes's words are not quoted. The Frans Hals portrait is named in the guide only.
- **D27 · 17.6's held guess.** "Can one computation with letters prove a fact for every rectangle?" is the hook's question, answered by `any-rect` and the proof, and judged in `resolve`.
- **D28 · 17.6's your turn.** Book exercises as one question: the two midpoints are shown equal, and the learner names the theorem it proves. The tempting "equal diagonals" is answered by sliding D (`your-turn-why`).
- **D29 · The closing teaser.** There is no next chapter. 17.6's teaser points to where the same tools go next, using the source's the exercises idea (with the center at O and B(a, b) on the circle, slopes show that an angle in a semicircle is right). It is a closing picture, not a practice task; the guide gives the computation. Its teach line reads "The end of the chapter".
- **D30 · Held guesses.** 17.1 `how-many` (judged in `two-numbers`), 17.2 `throw-guess`, 17.3 `steep-guess`, 17.5 `halfway-guess` and 17.6 `proof-guess` (judged in `resolve`). 17.4 answers its hook's two questions at once (`ab-cd`, `cd-de`), because the lesson is built on the patterns they show, and explains them in `resolve`.
- **D31 · Letters in 17.6.** The source reuses a, b, c and A, B, C, D across its three figures. 17.6 keeps them, because each figure is alone on stage and each `*-given` beat says "new letters"; colors follow the role (a gold, the height pink, the top vertex's offset lavender).
- **D32 · Shared code.** `CH17` stands alone in this checkout and uses only files present here (CH5, CH8, CH10 and the core). It doesn't call other lanes' files (CH11–CH16), even where a similar helper exists (`CH11.surd`); 17.2 keeps its own simple-radical helper in `src/figures.js` because no other Chapter 17 lesson needs one.
- **D33 · Proof scope.** Proofs match the source: 17.2 the Distance Formula; 17.4 one direction of each slope theorem; 17.5 the Midpoint Formula (one dimension, then the plane, the y-half "the same way"); 17.6 the Rectangle Diagonals Theorem and the parallel half of the Midsegment Theorem. 17.1 and 17.3 prove nothing beyond D14's one-line reason.
- **D34 · Stand-ins, no placeholders.** The free-throw sketch, the airplane, the runner, the walker and the page are our own simple drawings, each with a gray note naming the original. The map is a plain sheet (D5). No generic placeholder is used.
- **D35 · Quotes.** The six opening quotes are already in `lessons/shared/quotes.json` under the folder names; nothing changes there.
- **D36 · Numbers on screen.** Feet and meters as in the source; exact values in simple radical form where shown (√13, 2√13, 3√13, √234); approximations say "about" or use ≈ (15.3); readouts show at most two decimals; slopes are reduced fractions in readouts (`CH17.slope`), with the unreduced form (12/15) shown only where the lesson reduces it.
- **D37 · Colors.** The chapter convention in 2.3: across gold, up pink, the result teal; the second slope lavender; equal pieces periwinkle. Each lesson's table lists every quantity and every reuse of a color in a scene where its first quantity is absent.

---

## 6. NOT IN THE BOOK (needs the owner's OK)

Teaching devices the source does not have. None of them is planned in; each would need the owner's OK first.

- **A lettered map grid (17.1).** A road-atlas grid ("C4") on the hook's map, to contrast naming squares with naming points. The plan keeps the map plain (D5) and puts the contrast in the guide only.
- **Taxicab distance (17.2).** Walking the court's legs (15 + 3 = 18 feet) as a second "distance" to compare with the straight line. Only the 18 appears, as a wrong guess.
- **Everyday grades (17.3).** Road signs and ramps given as percents ("an 8% grade") to connect slope to daily life. In the guide's background only.
- **Slope as the tangent ratio (17.3).** Linking slope to the tangent of the line's angle with the x-axis (0.8 = tan 38.7°), which the course taught earlier. In the guide's background only.
- **A live check of the converses (17.4).** An explore where the learner sets two slopes equal (or with product −1) and watches the lines become parallel (or perpendicular), to make the unproved directions believable. The plan states the converses in the confession without a demonstration.
