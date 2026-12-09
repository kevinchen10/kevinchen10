# Chapter 16 lessons: plan (non-Euclidean geometries)

Date: 2026-12-06. Status: plan for the build lanes. Every open question is decided here (section 5, "Decisions"). Nothing waits for the owner except the devices listed at the very end, under "NOT IN THE BOOK (needs the owner's OK)". None of those devices is in the plan.

## 1. Scope

There is one lesson for each lesson of the source's Chapter 16, in the source's order. The chapter asks what happens when the Parallel Postulate is given up:
- geometry on a sphere, where great circles act as lines and no line has a parallel;
- the Saccheri quadrilateral and four facts about it that need no Parallel Postulate;
- the Lobachevskian Postulate (acute summit angles), its first two theorems, and Riemannian geometry with no parallels at all;
- the triangle angle sum below 180° in Lobachevskian geometry, Gauss's mountain-top triangle, and the end of scale models.

The chapter summary and review is not a lesson.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `16-1-geometry-on-a-sphere` | Geometry on a Sphere | 1 + 34 |
| `16-2-the-saccheri-quadrilateral` | The Saccheri Quadrilateral | 1 + 32 |
| `16-3-the-geometries-of-lobachevsky-and-riemann` | The Geometries of Lobachevsky and Riemann | 1 + 33 |
| `16-4-the-triangle-angle-sum-theorem-revisited` | The Triangle Angle Sum Theorem Revisited | 1 + 31 |

Every scene, example and number comes from the source lesson: its opening scene, its text or its exercises. They are described here in our own words, and every sentence and drawing is new.

Numbers we chose are listed with each lesson's *World* and in the Decisions. These include coordinates, view angles, and the shapes of figures whose drawings are lost.

Brief lines are cited as `brief:N`: line N of `scratchpad/tools/briefs/<folder>.txt`.

**Gaps in the source copy, and what we did (details in section 5).**
- **16.1**
  - The first page of the lesson's text is lost. The copy starts in the middle of the sentence that calls great circles "lines" (brief:52).
  - We rebuild the opening only from what survives:
    - the cartoon of the explorer (brief:45–49);
    - "we might consider them 'lines'" (brief:52);
    - the course glossary's definition of a great circle (D5).
  - The figures for the exercise sets are lost. Each is rebuilt only from what its exercise states (D8).
- **16.2**
  - The figures for the questions about which quadrilaterals are Saccheri quadrilaterals (brief:115–139) are lost, and those questions are not used.
  - The DEIG and LAOU figures survive only as their letters. DEIG becomes a guide follow-up; LAOU is not used.
  - The Nasir Eddin figure is lost. We rebuild it only from its text (D14).
- **16.3**
  - The table of the three geometries is lost: only its first word, "Statement", survives (brief:103).
  - We rebuild it only from the statements the text makes (brief:54–98), together with the next lesson's angle sums (D20).
  - The FRIL, DAWC and sphere figures survive only as their letters and their questions. They are used only where the question is complete.
- **16.4**
  - The figure for Lobachevskian Theorem 4 is lost. We rebuild it from the proof's steps (brief:129–149) (D27).
  - The DOGA and GUA questions lost their figure and are not used.

No lesson needs a generic placeholder.

Out of scope:
- code;
- commits other than this plan;
- the quotes (already in `lessons/shared/quotes.json` under the four folder names);
- the chapter review.

## 2. Rules every Chapter 16 lesson shares

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote. It is not designed here.
  - Beat numbers below start at 2. They are the step numbers the teacher's guide prints.
  - The first designed beat resets the lesson's state object `S` and starts on a black stage.
- The order of the story:
  - the source's own **HOOK**;
  - a guess before every reveal (the learner's yellow pick stays on screen beside the blue truth);
  - the picture first, the name after;
  - one idea per caption, and a reason after every rule or reveal;
  - a **CONFESSION** ("I have to confess") only in 16.1 and 16.3, the two lessons that take back something they said (D11, D21);
  - one **YOUR TURN**, whose tempting wrong answer gets its own explanation beat;
  - **HOOK RESOLVED**;
  - a **TAKEAWAY** beat (second to last) that states on screen what to keep;
  - the **TEASER**. 16.4's teaser points to Chapter 17.
  - There are no title cards or section headings inside a lesson. The page title is the lesson's name only.
- Every beat carries `guide { learn, teach, ask, answer }` and a `screens` line in the guide.
  - This plan gives *Screen*, *Learn* and *Teach* for every beat. The builder writes *Ask* and *Answer* from them, as Chapters 4–15 do:
    - *Ask* is the beat's question. For narration, it is the question the caption answers.
    - *Answer* is what the beat shows, with its reason. For a guess, it is the right choice and the reason from *After*.
- Guess beats set their after-reveal caption with `ctx.say(learn, teach)`.
  - *After* gives one caption for each choice whose reason differs, the right one first.
  - A teach line after a reveal is labeled *Teach after*.
- **Held guesses** are answered early and judged later. They use the Chapter 3 pattern:
  - the pick lives in `S` and `ctx.store`, and `ctx.ask` returns it on a rebuild;
  - the judging beat rebuilds the options, calls `setDraft(saved)`, then `lock()`, then `reveal()`.
  - The held guesses (D3):

    | Lesson | Guess | Judged in |
    | --- | --- | --- |
    | 16.1 | `hook-q` | `no-parallel` |
    | 16.2 | `hook-q` | `resolve` |
    | 16.3 | `posts-q` | `posts-resolve` |
    | 16.4 | `lob-q` | `th3-done` |
    | 16.4 | `gauss-q` | `resolve` |

  - At the held beat itself, the yellow pick stays in its box and nothing is revealed. Its after-caption says the guess is saved.
- Explore beats:
  - lock Continue until their *Done* rule holds (`ctx.explore({ done })`);
  - show what is left in a gray counter ("tries: 1 of 2");
  - on a rebuild, restore the explored state from `ctx.store` (`handle.setDraft(saved)`, then `lock()`).
- Files per lesson, as in Chapters 5–15:
  - `lesson.config.json`, `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`.
  - Each `lesson.config.json` lists `"../shared/src/ch16.js"` first in both `scripts` and `guide.scripts`, the way Chapter 6 lessons load `ch6.js` (D35). `build.mjs` is not touched.
  - A lesson test that builds in a temp folder links `shared` beside it, as `shared/test/ch6.test.mjs` does.

### 2.2 Notation and names

- **Flat figures.**
  - Points are white upright capitals.
  - Segment $\overline{AB}$ and its length AB, angle ∠A and its measure ∡A, and the signs ∥, ⊥, △, ≅ and ∼ are written as in Chapters 2–15.
  - Numbered angles are ∠1, ∠2, … as the source numbers them.
- **On the sphere.**
  - Points are white capitals and lines are small italic letters (ℓ, m).
  - k is a circle that is not a line (16.1). O is always the sphere's center.
  - The first two captions that call a great circle a "line" put the word in quotes. After the dictionary beat of 16.1 (`dictionary`), "line" on a sphere means a great circle, with no quotes.
- **The three geometries.**
  - "Euclidean geometry" is the geometry of the whole course so far.
  - "Sphere geometry" is the geometry on a sphere, named in 16.1.
  - "Lobachevskian geometry" and "Riemannian geometry" are named in 16.3.
  - Captions never shorten these to letters.
- **Degrees and seconds.** Angle measures carry the degree sign. "A few seconds" of angle is recalled from the lesson on measuring angles ("a second is a sixtieth of a minute, a minute a sixtieth of a degree").
- **Names.**
  - Numbers never appear.
  - Each statement gets one name, given where it first appears (the name in the caption, the statement on a `CH10.card`), and used unchanged afterward.
  - Card texts are our wording and share no run of 7 words with the source.

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| Great circle (definition) | A great circle is the circle where a sphere meets a plane through its center. | 16.1 (D5) |
| Polar points (definition) | Polar points are the two points where a line through a sphere's center crosses the sphere. | 16.1 |
| Biperpendicular quadrilateral (definition) | A biperpendicular quadrilateral has two sides that are both perpendicular to a third side. | 16.2 |
| Saccheri quadrilateral (definition) | A biperpendicular quadrilateral with legs of the same length is a Saccheri quadrilateral. | 16.2 |
| Saccheri Summit Angles Theorem | In a Saccheri quadrilateral, the two summit angles are equal. | 16.2 |
| Saccheri Midline Theorem | In a Saccheri quadrilateral, the segment from the midpoint of the base to the midpoint of the summit is perpendicular to the base and to the summit. | 16.2 |
| Unequal Legs Theorem | If a biperpendicular quadrilateral has unequal legs, its summit angles are unequal, with the larger one across from the longer leg. | 16.2 |
| Unequal Summit Angles Theorem | If a biperpendicular quadrilateral has unequal summit angles, its legs are unequal, with the longer leg across from the larger angle. | 16.2 |
| Lobachevskian Postulate | In a Saccheri quadrilateral, both summit angles are acute. | 16.3 |
| Lobachevskian Summit Theorem | In Lobachevskian geometry, a Saccheri quadrilateral's summit is longer than its base. | 16.3 |
| Lobachevskian Midsegment Theorem | In Lobachevskian geometry, every triangle's midsegment is shorter than half of the third side. | 16.3 |
| Lobachevskian Angle Sum Theorem | In Lobachevskian geometry, the angles of any triangle add up to less than 180°. | 16.4 |
| Lobachevskian Quadrilateral Corollary | In Lobachevskian geometry, the angles of any quadrilateral add up to less than 360°. | 16.4 |
| Lobachevskian Similarity Theorem | In Lobachevskian geometry, two triangles that are similar are also congruent. | 16.4 |

- Words defined in a caption, with no card:
  - **16.1:** sphere geometry; the pole of a line; a triangle on a sphere.
  - **16.2:** base, legs, summit, base angles, summit angles, and "the summit angle across from a leg".
  - **16.3:** Lobachevskian geometry; Riemannian geometry.
  - **16.4:** scale model.
- Earlier results keep the names earlier chapters give them. They are recalled by their idea, never by a lesson number:
  - the Parallel Postulate (its card: "Through a point not on a line, there is exactly one line parallel to the line"), and non-Euclidean geometry (the lesson on the Parallel Postulate);
  - the Triangle Angle Sum Theorem ("always add to exactly 180°") and the Quadrilateral Angle Sum Theorem;
  - the Exterior Angle Theorem, the Unequal Sides Theorem and the Unequal Angles Theorem;
  - S.A.S., S.S.S. and A.S.A.; the Isosceles Triangle Theorem; the Equidistant Points Theorem;
  - the Linear Pair Theorem and the Vertical Angle Theorem; "the whole is greater than its part";
  - Indirect Proof;
  - the Two Perpendiculars Test, the Parallel-and-Equal Test and the Parallelogram Angles Property;
  - the Midsegment Theorem; similar triangles; the Semicircle Corollary;
  - "two points determine a line" and "three noncollinear points determine a plane";
  - the Intersecting Planes Postulate ("If two planes meet, the points they share make up a line");
  - sphere, center and radius;
  - a deductive system "is a lot like a game".

### 2.3 Colors

Fixed roles:
- background `#000000`;
- text and line art `#FFFFFF`: every segment, outline, point and name;
- muted `#888888`: the back halves of circles on a sphere (drawn dashed `[6, 5]`), planes, construction lines, ghost outlines, "?" marks, counters and "stand-in" notes;
- the learner's guess `#FFFF00`;
- revealed truth `#58C4DD`;
- right `#83C167` and wrong `#FC6255`, used only on ✓ and ✗.

Chapter convention: one color per quantity. Each lesson's table lists every use, and every reuse in a scene where the first quantity is absent.

| Color | Role in the chapter |
| --- | --- |
| gold `#F0AC5F` | **the given line or the base**: ℓ (16.1); the longer leg (16.2); the base of a Saccheri quadrilateral, and segments the proofs set against it (16.3: DE, FH, the midsegments LN, NE, EL); in 16.4, ∠4 and ∠6 (the second pair of equal angles) |
| teal `#5CD0B3` | **the other line or the first equal pair**: m and the lines through a point (16.1); the shorter leg (16.2); in 16.4, ∠1 and ∠5 (the first pair of equal angles) |
| pink `#EE8FC6` | **the summit**: the summit of a Saccheri quadrilateral, and the summit BC of BFHC (16.3); in 16.2, ∠1 and ∠2, the equal summit angles of ABED (16.2 draws its summit white) |
| lavender `#C08CE8` | **the angle under study**: ∠P (16.1); the larger summit angle (16.2); the summit angles (16.3); in 16.4 the inscribed angle ∠ALB |
| periwinkle `#8C93F5` (captions say "violet") | **the other angle or a non-line**: the circle k that is not a line (16.1); the smaller summit angle (16.2); in 16.4, ∠3 and ∠4 of the similarity proof |

- Fills are 0.15 opacity unless a beat says otherwise; planes are 0.1.
- Points and their names stay white in figures and captions.
- The sphere's outline is white; its back curves are gray dashed.
- Planes are gray.
- Measurement readouts are white.

### 2.4 The four habits (how this chapter applies them)

- **(a) Need → idea → do.** Every construction or trick gets two beats before its steps, at most 3 added beats per trick:
  - a *need* beat: what we want, and why the obvious move falls short;
  - an *idea* beat: a guess or a short pause.

  The tricks:
  - **16.1:** the two planes through O (why two lines always meet); the case left out (polar points).
  - **16.2:**
    - the diagonals, for the Saccheri Summit Angles Theorem;
    - the midline, for the Saccheri Midline Theorem;
    - the point E with BE = AD, for the Unequal Legs Theorem.
  - **16.3:**
    - the midline MN, for the Lobachevskian Summit Theorem;
    - the Saccheri quadrilateral BFHC built on a triangle, for the Lobachevskian Midsegment Theorem.
  - **16.4:**
    - the same BFHC, for the Lobachevskian Angle Sum Theorem;
    - the smaller triangle copied onto the larger, for the Lobachevskian Similarity Theorem.
- **(b) Color-linked words.**
  - Each lesson declares `root.LESSON.tint` (listed per lesson) and calls `ctx.tint` where a beat needs a local rule.
  - At most 3 tinted symbols per caption (counted in the drafts).
  - Never green or red. White points stay white.
- **(c) Equations morph.**
  - Each rewriting step is its own beat: `CH10.eqs(...).replace(id, tex, { extra, key, runTime: 1.2 })` runs `TransformMatchingTex` in place.
  - At most about 3 symbols change per step.
  - Symbols that come from another line or a figure label fly from it (`extra`, or `eqs.note` lines kept as sources).
  - Each lesson lists its steps and where the symbols fly from.
- **(d) Live figures.**
  - Every claim "for every …" gets one live figure:
    - a dragged handle (`CH10.handle`, riding a track that `CH16.sphere` projects or a flat `CH10.onSegment`);
    - a turned view (`sp.turnTo`);
    - a morph through the cases, with the measures updating (`CH10.readout`).
  - One live figure per claim. Drags are clamped so the figure stays valid and on screen at every size.

### 2.5 Judging (as the pilot and Chapters 1–15)

- Every guess is a real tap or drag.
  - Continue stays locked until the learner commits.
  - Explores stay locked until their task is done, with a visible counter.
- After a reveal:
  - the right answer is framed or drawn blue;
  - the learner's pick stays yellow;
  - a green ✓ marks a right pick;
  - a red ✗ appears **only on each YOUR TURN** (`markWrong: true`).
- Readouts (`CH10.readout`) show in both modes.
  - They are measurements, never verdicts: no green and no red.
  - A blue frame may mark "this one".

### 2.6 Text budgets

- **Learn captions**, after-captions included:
  - at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters** (KaTeX and Unicode counted as rendered);
  - the builder runs the caption-fit tests, and splits a beat rather than cut a reason.
- **Teach directions:**
  - one line at 1093 px, **at most 55 characters**;
  - directions or a neutral label only.
- **Other limits:**
  - option texts at most 40 characters;
  - `CH10.card` names at most 48 characters, texts at most 240;
  - `CH8.list` items within 3 lines at 360 px;
  - `CH16.table` cells at most 24 characters, row labels at most 44.
- **Directions** name the object and the action, and describe a control by its look ("Drag the white dot on m", "Tap one of the three boxes below").
- Captions are written here in Unicode for reading. The builder writes formulas in KaTeX (`$\measuredangle A + \measuredangle B + \measuredangle C < 180^\circ$`, `$\tfrac12 BC$`).

### 2.7 Layout and devices

- **Stages:**
  - Windows laptops 1093×530 and 1280×630, and phones 390×844 and 360×740, in both modes, with no horizontal scroll.
  - HUD widgets (`W.options`, `CH10.eqs`, `CH10.readout`, `CH10.card`, `CH8.list`, `CH16.table`) return insets.
  - Every beat frames its figure with them: `ctx.frame(region, { insets })`.
- **The sphere** is drawn by `CH16.sphere` (section 4) in a parallel (orthographic) view:
  - a white outline circle;
  - curves on the near half white or colored;
  - curves on the far half gray and dashed.

  The default view is yaw 0, pitch 20: we look at longitude 0, a little from above. Each *World* gives the view where it differs.

  A beat whose view turns (`turnTo`) frames with `sp.region(pad)`. That region is the outline's square plus the pad, so it never changes while the sphere turns.
- **`CH10.eqs` and `CH10.readout`:**
  - `CH10.eqs` sits beside the figure on a wide stage (`place: 'right'`) and above it on a narrow one (`'top'`, at most 4 lines; older lines fade).
  - When a `CH10.readout` is also on stage, the readout takes `'top'` and the equations `'right'` on a wide stage.
  - On a narrow stage the readout sits on top and the equations are hidden until it goes. Each beat says which.
- **`CH16.table`** sits under the figure on a wide stage and replaces the figure on a narrow one, while a beat about the table runs. Each beat says which.
- **Handles on the sphere** are `CH10.handle`s riding a track that `CH16.sphere` projects (`sp.onGreat`, `sp.onSmall`).
  - Every handle beat also places invisible `sp.spot` markers for the checker.
  - Walkthrough drags then use `h.dragSel('[data-handle="<id>"]', '[data-spot="<id>"]')` at every size.
- `check.config.mjs` `figure` is the beat's *World* box while a figure is on stage, else `null`.

### 2.8 Drawings and words

- **Line art.**
  - All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing.
  - Regions fill after their outline is drawn.
- **Artwork and photographs are never redrawn** (D2).
  - The source shows two cartoons (the explorer, 16.1; the houses on posts, 16.3) and two photographs (Albert Einstein; a night sky, 16.4).
  - Each cartoon gets a stand-in of our own, with a gray caption line naming the original:
    - **16.1:** a plain sphere with a dotted route around it.
    - **16.3:** a plain box house on four slanted posts.
  - The photographs are not used (D2).
  - No real person's likeness is drawn.
- **Lobachevskian figures.**
  - These figures draw the summit of a Saccheri quadrilateral (and the side BC of the Theorem 2 figure) as a shallow arc bowed toward the base, so the summit angles look acute and the summit looks longer than the base.
  - Everything else is straight.
  - 16.3 says plainly that this drawing cheats (its confession; D21).
- **The source is never named.** Its author, title, page numbers, exercise numbers and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- **No proofs beyond what the source lesson does:**
  - **16.1** proves nothing.
    - It describes great circles, polar points and the dictionary.
    - It gives one-sentence reasons from earlier postulates (D9).
    - It measures the triangle's angles.
  - **16.2** proves the Saccheri Summit Angles Theorem (two pairs of congruent triangles), the Saccheri Midline Theorem (congruent triangles and the Equidistant Points Theorem) and the Unequal Legs Theorem (the point E and the Exterior Angle Theorem), as the source's exercises outline them.
    - It gives the source's indirect argument for the Unequal Summit Angles Theorem in one beat.
    - It shows why the summit angles are right in Euclidean geometry (parallelogram).
  - **16.3** proves the two Lobachevskian theorems as the source's exercises do. It states the facts about Riemannian geometry without proof, as the source does.
  - **16.4** proves the angle sum theorem, its corollary and the similarity theorem as the source's exercises do.
- **US spelling** everywhere a person reads: color, gray, center, labeled, meter.

### 2.9 How each lesson below is written

- **From the source**: what the lesson borrows, in our words, each part with the brief line it comes from (`brief:N`), and what it leaves out.
- **Arc**:
  - the hook and where it is resolved;
  - the confession, or none;
  - the your turn and its tempting wrong answer;
  - the takeaway and the teaser.
- **Colors and tint**.
- **World**: coordinates the builder cannot derive.
  - Flat figures are given in world units.
  - The sphere is given as `{ at, R, yaw, pitch }`, with points by latitude and longitude in degrees through `CH16.ll(lat, lon)`. Latitude 90 is the top; longitude 0 faces the viewer at yaw 0; positive longitude is to the right.
- **Habits**:
  - (a) need → idea → do;
  - (b) the tint list;
  - (c) every equation rewrite shown with `TransformMatchingTex` (TMT): what moves, and where symbols fly from (`extra`);
  - (d) every live or morphing figure: what the learner moves, and which measures update.
- **Beats**: number, id, kind (scene, reveal, card, pause, guess, explore) and marker.
  - Every beat has *Screen*, *Learn* and *Teach*.
  - Guess beats add *Do* (widget and ids), *Check* (right and wrong walkthrough actions) and *After*.
  - Explore beats add *Do* and *Done*.
- **Interactions** table for `check.config.mjs`.
- **Teacher's guide**:
  - big idea and time;
  - concepts and how they are covered;
  - examples;
  - where students go wrong;
  - background for the teacher.
- Checker selectors:
  - `W.options`: `[data-opt="<id>"]`;
  - handles: `[data-handle="<id>"]`, dragged to `[data-spot="<id>"]` with `h.dragSel`.

---

## 3. The lessons

### 3.1 `16-1-geometry-on-a-sphere` — "Geometry on a Sphere"

**From the source (our words).**
- **Opening scene** (brief:45–49): a cartoon. A man tells a "rather dense individual" that he is about to set out on an expedition around the globe, to prove that parallel lines never meet.
- **Great circles as lines** (brief:52–53). The page before is lost. The surviving text says we might treat great circles as the "lines" of geometry on a sphere.
  - The course glossary defines a great circle as the circle where a sphere meets a plane through its center (D5).
- **Two points and a line** (brief:54–64).
  - Through two points of a sphere there is exactly one such line, unless the points are polar. Then there is more than one.
  - Polar points (definition, brief:66–69): the points where a line through the center meets the sphere.
- **The agreement** (brief:71–78): a pair of polar points counts as just one point. That rescues "two points determine a line".
- **Parallels** (brief:79–94).
  - Parallel lines lie in one plane and do not meet, so the sphere itself must be the "plane".
  - Through P, no line misses ℓ: every two great circles meet.
  - So the Parallel Postulate no longer holds; through a point off a line there are no parallels.
- **The new geometry** (brief:95–106).
  - With changes to distance and betweenness as well, a new geometry with surprising theorems can be built. Its theorems contradict Euclidean ones but agree with each other.
  - It is non-Euclidean, and the chapter meets the two main ones.
- **Exercises used:**
  - the dictionary of point, line and plane (brief:124–159);
  - endpoints, finite length, and dividing the plane (brief:125–143);
  - collinear points and betweenness (brief:145–167, our `between-q`);
  - two lines meeting at right angles (brief:195–196, our `angle`);
  - the pole P of ℓ, the triangle ABP and its exterior angle ∠PBX (brief:199–201, 210–217, our `pole`, `tri`, `ext-q`);
  - the angle sum (brief:218–227, our `sum-q`);
  - how many right angles a triangle can have (brief:200–204), the your turn.
- **Not used** (all become guide follow-ups with answers):
  - the drawing of two points and a line (brief:182–184);
  - "do two lines meet in no more than one point" (brief:177–178);
  - the rectangle on a sphere (brief:206–228);
  - Einstein's spherical universe and the astronaut (brief:232–245).

**Arc.**
- **Hook:** `globe`, the explorer's trip around the globe, then the held guess `hook-q` (how many straight paths through P never cross ℓ?).
  - The guess is judged in `no-parallel`. The explorer's story is resolved in `resolve`.
- **Confession:** `confess` (D11). The reason given in `two-pts-q` (A, B and O fix one plane) skipped the case where A, B and O are on one line. It is taken back, and the case is repaired by agreeing that a polar pair counts as one point.
- **Your turn:** `your-turn`, how many right angles a triangle on a sphere can have.
  - The tempting answer is "two, like this one". It is explained in `your-turn-why`.
- **Takeaway:** `takeaway`.
- **Teaser:** `teaser`, the priest's book of 1733.

**Colors and tint.**
- White: the sphere's outline, points, O, triangle sides and right-angle marks.
- Gray: back curves (dashed), planes (0.1) and axes.
- Gold: ℓ. In `two-pts-q` … `agree`, where ℓ is absent, the gold line is the line through A and B.
- Teal: m, and every other line through a given point (the fan of lines through a polar pair, the lines through P in `pole`, the second route in `resolve`).
- Violet (periwinkle): circles that are not lines (the small circles in `small` and `straightest`, and k).
- Lavender: ∠P and its measure.

`tint: [['\\ell', GOLD], ['m', TEAL], ['k', PERI], ['\\angle P', LAV], ['\\measuredangle P', LAV]]`.

**World.** The sphere: `at [0, 0]`, `R 3`, view `{ yaw: 0, pitch: 20 }`; region `[-3.4, -3.4, 3.4, 3.4]`. ℓ is the equator (pole `[0, 0, 1]`).
- **Hook and parallels** (`globe` … `hook-q`, `parallel-def` … `non-euclid`): P = ll(40, 20).
  - The explorer's walker is a white dot 6 px wide on ℓ at ll(0, 0).
  - The stand-in line reads: "Standing in for a cartoon of an explorer setting off around the globe".
- **Cut and small circles** (`cut`, `great-def`, `small`): the plane perpendicular to `[0, 0, 1]` at distance d from O, a gray square of half-size 4.2.
  - d is in sphere radii (`sp.plane`). `cut` uses d = 0. `small` slides d from 0 to 0.6 (1.8 world units), so the cut radius goes from 3 to 2.4.
- **Routes** (`straightest`): A = ll(40, −60), B = ll(40, 60).
  - The small-circle route runs along latitude 40, length 3 · cos 40° · 120° (in radians) ≈ 4.81.
  - The great-circle route has length ≈ 4.35.
- **Two points** (`two-pts-q`): A = ll(10, −50), B = ll(30, 40).
- **Polar points** (`confess` … `agree`):
  - A = ll(0, −90), at the left rim.
  - B rides the great circle through A whose pole is `[0, 0.5, 0.866]`. That circle runs from A over the upper front of the sphere to A′ = ll(0, 90) at the right rim.
  - `sp.onGreat([0, 0.5, 0.866], { zero: A, from: 20, to: 180 })`: the parameter is degrees from A, starting at 50.
  - The fan: six great circles through A and A′, with poles `[0, sin θ, cos θ]` for θ = 0°, 30°, …, 150°.
- **Spin** (`spin` … `meet-why`):
  - m is the great circle through P and the handle.
  - The handle rides the small circle of 50° about P (`sp.onSmall(P, 50, { from: -90, to: 90 })`): θ = 0 is toward the top of the sphere, and θ grows toward the right; start θ = 30.
  - Spots: `left` (θ = −60), `right` (θ = 60).
- **Not a line** (`not-a-line`): k is latitude 40, the circle through P. Its plane is `sp.plane` with d = sin 40° ≈ 0.643 (1.93 world units above O).
- **Betweenness** (`between-q`): A, B, C = ll(0, −50), ll(0, 0), ll(0, 50).
- **Angles** (`angle`): m is longitude 0 (pole `[1, 0, 0]`), crossing ℓ at ll(0, 0).
- **Triangle** (`pole` … `your-turn-why`):
  - The view turns to `{ yaw: 0, pitch: 35 }`.
  - P = ll(90, 0); A = ll(0, −30), B = ll(0, 30), X = ll(0, 60).
  - The handle B rides ℓ (`sp.onGreat([0, 0, 1], { from: -20, to: 50 })`, in degrees of longitude), so ∡P = lon B + 30 runs from 10° to 80°.
  - Spots: `near` (lon 0, ∡P = 30°), `far` (lon 45, ∡P = 75°).
  - In `your-turn-why`, A moves to ll(0, −45) and B to ll(0, 45).
- **Teaser:** a closed book drawn as a white rectangle with a spine line, 2.4 × 3.2, with "1733" in white beside it.

**Habits.**
- **(a) Need → idea → do.**
  - Why two lines always meet: need `spin` (m never misses ℓ: why?); idea `meet-idea` (what do the two planes share?); do `meet-why`.
  - The case left out: need `confess`; idea `polar-drag`; do `polar-def`, `agree`.
- **(b)** The tint list is above. The most in one caption is 2 (`hook-q`: ℓ; `meet-why`: ℓ, m; `sum-drag`: ℓ, ∠P).
- **(c) Steps,** each its own beat, 1.2 s:
  - `sum-q` after: "∡A + ∡B + ∡P = 90° + 90° + 60°" → "∡A + ∡B + ∡P = 240°". The three measures fly from the figure's angle labels (`extra`) when the line is written; the TMT merges them into 240°.
  - `your-turn-why`: "90° + 90° + 90°" → "270°". The 90° for ∠P flies from its new label.
- **(d) Live and morphing figures.** One per claim:
  - `small`: the plane slides; the cut circle shrinks; the radius readout updates.
  - `polar-drag`: B slides to the far side; "1 line" becomes "endless".
  - `spin`: m turns about P; its two crossings with ℓ stay.
  - `sum-drag`: B slides along ℓ; ∡P and the sum update.
  - Morphs: the walker's route in `straight-path`; the turn to pitch 35 in `pole`; A and B spreading in `your-turn-why`.

**Beats.**

**2. `globe`** · scene · HOOK
- Screen: the sphere's outline draws on. A dotted white route runs around its middle, with the walker dot at the front. The gray stand-in line sits under it.
- Learn: "A cartoon explorer announces a trip all the way around the globe. He means to prove, once and for all, that parallel lines never meet."
- Teach: "An explorer's trip around the globe."

**3. `straight-path`** · reveal
- Screen: the walker moves along the route, and ℓ draws on behind him in gold (front half solid, back half gray dashed) until it closes.
- Learn: "Walk straight ahead on a sphere, never turning left or right, and the path runs all the way around and closes up. Call this path ℓ."
- Teach: "A straight path on a sphere closes up."

**4. `flat-recall`** · card
- Screen: the sphere slides left and shrinks (on a narrow stage it fades). A small flat sketch draws: a line, a point P above it and one parallel through P, all white. `CH10.card` "Parallel Postulate" shows its earlier text.
- Learn: "On a flat plane, recall the Parallel Postulate: through a point off a line there is exactly one parallel. The explorer trusts it."
- Teach: "Recall: the Parallel Postulate."

**5. `hook-q`** · guess (held)
- Screen: the card shrinks to the corner and the sketch fades. The sphere returns with ℓ gold and the white point P above it.
- Learn: "Now on the sphere: P is off ℓ. How many straight paths through P never cross ℓ? Pick one below. We will come back to it."
- Teach: "Pick how many paths through P miss ℓ."
- Do: `W.options` ids `none` "None", `one` "Exactly one", `many` "More than one". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="none"]')`; wrong `clickSel('[data-opt="one"]')`.
- After (any pick): "Your guess is saved. First we need to know exactly what a straight path on a sphere is."
  - Teach after: "Guess saved; we return to it soon."

**6. `cut`** · reveal
- Screen: P fades. O appears at the center. A gray plane slides in edge-on and settles through O; its patch meets the sphere exactly along ℓ, which flashes.
- Learn: "Here is what makes ℓ special: it lies in a plane through the sphere's center O. That plane cuts the sphere along ℓ."
- Teach: "ℓ lies in a plane through the center O."

**7. `great-def`** · card
- Screen: a gray radius draws from O to ℓ, labeled "r". `CH10.card` "Great circle (definition)".
- Learn: "A circle cut by a plane through the center is a great circle. Its radius is the sphere's radius r, as large as a circle on it can be."
- Teach: "Great circle: cut by a plane through O."

**8. `small`** · reveal (morph)
- Screen: the card shrinks. The plane slides up, away from O (`plane.to(0.6)`). Its cut circle follows in violet and shrinks. `CH10.readout` top: "radius of the cut" 3.00 → 2.40, live.
- Learn: "Slide the plane away from O and it cuts a smaller circle. Only planes through the center cut circles as large as a great circle."
- Teach: "Off-center planes cut smaller circles."

**9. `straightest`** · reveal
- Screen: the plane and ℓ fade. A and B appear. The small circle through them (latitude 40) draws violet from A to B; the great circle through A and B draws gold from A to B. `CH10.readout` top: "small circle route = 4.81", "great circle route = 4.35".
- Learn: "Measure two routes from A to B: along a small circle, and along the great circle through A and B. The great circle's route is shorter."
- Teach: "Compare the two routes from A to B."

**10. `dictionary`** · reveal
- Screen: the routes fade.
  - `CH16.table` opens: on a wide stage below the sphere, on a narrow one in its place.
  - Its columns are "Euclidean geometry" and "sphere geometry". Its rows are "point", "line" and "plane".
  - The line and plane rows fill in turn: "straight line" | "great circle", then "flat plane" | "the sphere's surface". The point row shows "point" | gray "?".
- Learn: "So great circles act as the sphere's “lines”, and its surface as its “plane”. Geometry played by these rules is called sphere geometry."
- Teach: "Sphere geometry: lines are great circles."

**11. `two-pts-q`** · guess
- Screen: the table shrinks to its inset (`fill` keeps its rows). The sphere shows A and B, white.
- Learn: "In a plane, two points determine a line. How many lines on the sphere pass through both A and B? Pick one below."
- Teach: "Pick how many lines pass through A and B."
- Do: `W.options` ids `one` "Exactly one", `two` "Two", `none` "None".
- Check: right `clickSel('[data-opt="one"]')`; wrong `clickSel('[data-opt="two"]')`.
- After: the gray plane through A, B and O sweeps in, and its great circle draws gold through A and B. `one` is framed blue.
  - right: "Yes. A, B and the center O fix exactly one plane, and that plane cuts exactly one great circle: one line through A and B."
  - two: "A second line through A and B would need a second plane through A, B and O. But three points fix just one plane."
  - none: "There is always one: the plane through A, B and the center O cuts a great circle through both."
  - Teach after: "One plane through A, B and O: one line."

**12. `confess`** · pause · CONFESSION
- Screen: the plane fades. The figure moves to the polar World: A at the left rim, B on the gold track, and O. A gray dashed segment from A through O to the right rim draws, with a gray "?" beside it.
- Learn: "I have to confess: that reason skipped a case. Three points fix one plane only if they are not on one line. What if A, B and O are?"
- Teach: "Confession: a case was left out."

**13. `polar-drag`** · explore
- Screen: B is a white handle on the gold line. `CH10.readout` top: "lines through A and B = 1". A gray counter reads "drag B to the right edge".
- Learn: "Drag B along the gold line, all the way to the point straight across the sphere from A. Watch how many lines pass through both."
- Teach: "Drag the white dot B to the right edge."
- Do: `CH10.handle` id `B` on `sp.onGreat([0, 0.5, 0.866], { zero: A, from: 20, to: 180 })`, which snaps to 180 within 3°. At 180:
  - the readout changes to "lines through A and B = endless";
  - the six teal great circles of the fan sweep in one after another, turning about the gray dashed axis through A, O and B.
- Done: B has reached 180 (spot `far`). A second spot, `mid`, sits at 100.

**14. `polar-def`** · card
- Screen: the axis through A, O and B turns solid gray. `CH10.card` "Polar points (definition)".
- Learn: "Now A, B and O lie on one line, and every plane through that line cuts a great circle through A and B. Points like A and B are polar points."
- Teach: "Polar points: ends of a line through O."

**15. `agree`** · reveal
- Screen: the fan fades back to the gold line. A gray bracket links A and B. In the table's point row, the "?" becomes "a pair of polar points".
- Learn: "The repair: count a pair of polar points as just one point. Then two points again determine exactly one line, as in a plane."
- Teach: "A polar pair counts as one point."

**16. `parallel-def`** · pause
- Screen: the table hides. The sphere returns with ℓ gold and P white. A gray note reads "parallel: in one plane, never meet".
- Learn: "Back to P and ℓ. Parallel lines lie in one plane and never meet. On the sphere, every line lies in the same “plane”: the surface."
- Teach: "Parallel: one plane, never meet."

**17. `spin`** · explore
- Screen: m draws teal through P, with a white handle on it 50° from P. The two points where m crosses ℓ show as dots: white in front, gray behind. `CH10.readout` top: "crossings of m and ℓ = 1 polar pair".
- Learn: "Drag the white dot to turn m about P. Try to aim m so that it misses ℓ."
- Teach: "Drag the white dot on m to turn it."
- Do: `CH10.handle` id `turn` on `sp.onSmall(P, 50, { from: -90, to: 90 })`. m and its two crossings follow live; the readout stays "1 polar pair".
- Done: one release with θ < −20 and one with θ > 20. The counter reads "sides tried: 1 of 2".
- When done: `ctx.say` "However you turn it, m crosses ℓ. Every aim gives a crossing.", teach "m always crosses ℓ."

**18. `meet-idea`** · guess
- Screen: the handle locks. The planes of ℓ and of m draw gray through O.
- Learn: "m always crosses ℓ. Why? Look at the two planes that cut them out. What point must those planes share? Pick one below."
- Teach: "Pick what the two planes share."
- Do: `W.options` ids `o` "The center O", `p` "The point P", `none` "Nothing; they could miss".
- Check: right `clickSel('[data-opt="o"]')`; wrong `clickSel('[data-opt="p"]')`.
- After: O flashes, and `o` is framed blue.
  - right: "Yes. Every line on a sphere is cut out by a plane through O, so the two planes both contain O."
  - p: "P is on m's plane, but not on ℓ's. The point both planes always contain is the center O."
  - none: "They can't miss: each plane passes through the center O, so O is on both of them."
  - Teach after: "Both planes pass through O."

**19. `meet-why`** · reveal
- Screen: the line where the two planes meet draws white dashed through O. Its two ends on the sphere flash; they are the crossings of ℓ and m. The recalled `CH10.card` "Intersecting Planes Postulate" shows, then shrinks.
- Learn: "Two planes that meet share a line (Intersecting Planes Postulate). That line runs through O and hits the sphere at polar points on ℓ and m."
- Teach: "The planes share a line through O."

**20. `no-parallel`** · reveal (judges `hook-q`)
- Screen: the planes fade.
  - The `hook-q` options rebuild with the saved pick in yellow. `none` is framed blue, with a ✓ by a right pick.
  - The table returns with a new row, "parallels to ℓ through P": "exactly one" | "none".
- Learn: "So every two lines on a sphere meet. Through P there is no line parallel to ℓ at all: the answer is none."
- Teach: "Through P: no parallel to ℓ."

**21. `not-a-line`** · reveal
- Screen: the options and table hide. k draws violet through P. Its gray plane slides in and stops above O, with a visible gap between them.
- Learn: "This circle k through P never meets ℓ. But its plane misses O, so k is a small circle, not a line. It doesn't count."
- Teach: "k misses ℓ, but k is not a line."

**22. `non-euclid`** · reveal
- Screen: k fades. The "Parallel Postulate" card returns, and a gray strike draws across "exactly one". The table's parallels row flashes.
- Learn: "So in sphere geometry the Parallel Postulate is false. A geometry where it fails is called non-Euclidean."
- Teach: "Sphere geometry is non-Euclidean."

**23. `finite`** · reveal
- Screen: the card and table hide; P fades. A dot runs once around ℓ, and "2πr" writes beside it. The halves of the sphere above and below ℓ shade gray in turn, then clear.
- Learn: "Like a straight line, ℓ has no endpoints and splits its surface in two. Unlike one, it has a finite length: 2πr, once around."
- Teach: "No endpoints, yet a length of 2πr."

**24. `between-q`** · guess
- Screen: A, B and C appear, white, on ℓ.
- Learn: "On a straight line, one of three points is between the other two. On ℓ, is exactly one of A, B and C between the others?"
- Teach: "Pick whether exactly one is between."
- Do: `W.options` ids `yes` "Yes, exactly one", `no` "No".
- Check: right `clickSel('[data-opt="no"]')`; wrong `clickSel('[data-opt="yes"]')`.
- After: a dot runs from A to C the short way, through B, then from A to C the other way around, missing B. `no` is framed blue.
  - right: "Right. Going from A to C one way you pass B; going the other way you don't. Each point is between the others along some arc."
  - yes: "B looks between, but go from A to C the other way around ℓ and you never pass B. Each point is between the others along some arc."
  - Teach after: "On a circle, “between” breaks down."

**25. `angle`** · reveal
- Screen: A, B and C fade. m draws teal along longitude 0, crossing ℓ at the front. Four small right-angle marks appear at the crossing (`sp.angle`, right 'auto').
- Learn: "Where two lines cross, they make angles, measured between their directions at that point. These two cross at four right angles."
- Teach: "Lines on a sphere make angles."

**26. `pole`** · reveal
- Screen: m fades.
  - P returns at ll(40, 20) and slides up to the top, ll(90, 0). The view turns to pitch 35 (`turnTo`, 1.2 s).
  - The gray axis through O perpendicular to ℓ's plane draws, ending at P.
  - Three teal lines through P sweep down to ℓ, each with a right-angle mark where it meets ℓ.
- Learn: "Slide P to the top. The axis through O perpendicular to ℓ's plane ends at P, the pole of ℓ. Every line through P meets ℓ at right angles."
- Teach: "P is the pole of ℓ."

**27. `tri`** · reveal
- Screen: the teal lines fade. A and B appear on ℓ.
  - The arcs PA and PB draw white, and the arc AB is the piece of ℓ between them.
  - Right-angle marks appear at A and B, and ∠P is marked lavender.
  - The labels "90°", "90°" and "60°" write beside the angles.
- Learn: "Join P to two points A and B of ℓ by lines: a triangle on a sphere. Measure its angles: right angles at A and B, and 60° at P."
- Teach: "Triangle ABP: 90°, 90° and 60°."

**28. `ext-q`** · guess
- Screen: X appears on ℓ beyond B. The exterior angle ∠PBX is marked with a white arc.
- Learn: "∠PBX is an exterior angle of the triangle, and ∠A is a remote interior angle. How do they compare? Pick one below."
- Teach: "Pick how ∠PBX compares with ∠A."
- Do: `W.options` ids `big` "∠PBX is larger", `eq` "They are equal", `small` "∠PBX is smaller".
- Check: right `clickSel('[data-opt="eq"]')`; wrong `clickSel('[data-opt="big"]')`.
- After: ∠PBX gets a right-angle mark and "90°" beside ∠A's "90°". `eq` is framed blue.
  - right: "Yes. Both are right angles. In a plane the Exterior Angle Theorem makes ∠PBX larger. On a sphere that theorem fails."
  - big: "The Exterior Angle Theorem says so in a plane, but here both are right angles: equal. That theorem fails on a sphere."
  - small: "Both are right angles, so they are equal. In a plane ∠PBX would be larger (Exterior Angle Theorem); on a sphere it fails."
  - Teach after: "∠PBX = ∠A: the theorem fails here."

**29. `sum-q`** · guess
- Screen: X and the exterior arc fade. The three angle labels stay.
- Learn: "In a plane, a triangle's angles always add to 180°. What do the angles of triangle ABP add to? Pick one below."
- Teach: "Pick the triangle's angle sum."
- Do: `W.options` ids `s180` "180°", `s240` "240°", `s150` "Less than 180°".
- Check: right `clickSel('[data-opt="s240"]')`; wrong `clickSel('[data-opt="s180"]')`.
- After: `CH10.eqs` (`'right'`, or `'top'` on a narrow stage) writes "∡A + ∡B + ∡P = 90° + 90° + 60°", with the three measures flying from the figure's labels. Then a TMT makes it "∡A + ∡B + ∡P = 240°". `s240` is framed blue.
  - right: "Yes: 90° + 90° + 60° = 240°, more than 180°. The Triangle Angle Sum Theorem fails on a sphere."
  - s180: "That is the Triangle Angle Sum Theorem for a plane. Here 90° + 90° + 60° = 240°, more than 180°."
  - s150: "Add them: 90° + 90° + 60° = 240°. The sum is more than 180°, not less."
  - Teach after: "90° + 90° + 60° = 240°."

**30. `sum-drag`** · explore
- Screen: the equations fade. B becomes a white handle on ℓ. `CH10.readout` top: "∡P" (lavender) and "sum", both live, in degrees.
- Learn: "Drag B along ℓ. The angles at A and B stay right angles, while ∠P and the sum change. Does the sum ever come down to 180°?"
- Teach: "Drag the white dot B along ℓ."
- Do: `CH10.handle` id `B` on `sp.onGreat([0, 0, 1], { from: -20, to: 50 })`. The arcs, the marks and the readout follow, with ∡P = lon B + 30 and sum = 180 + ∡P.
- Done: two releases whose ∡P values differ by at least 30°. The counter reads "positions: 1 of 2".
- When done: `ctx.say` "The sum is always 180° plus ∡P, so it is always more than 180°.", teach "The sum stays above 180°."

**31. `your-turn`** · guess · YOUR TURN
- Screen: the handle and readout go, and B settles back at ll(0, 30).
- Learn: "Your turn. In a plane, a triangle has at most one right angle. What is the most right angles one triangle on a sphere can have?"
- Teach: "Pick the most right angles possible."
- Do: `W.options` ids `one` "Only one", `two` "Two, like this one", `three` "Three"; `markWrong: true`.
- Check: right `clickSel('[data-opt="three"]')`; wrong `clickSel('[data-opt="two"]')`.
- After: `three` is framed blue, with ✓ or ✗.
  - right: "Yes. Open ∠P up to 90° and all three angles are right angles: 90° + 90° + 90° = 270°."
  - two: "Two is the most we've seen, but ∠P can open up to 90° as well. Then all three angles are right angles: 270°."
  - one: "That holds in a plane. Here A and B already give two right angles, and ∠P can be a third."
  - Teach after: "Up to three right angles."

**32. `your-turn-why`** · reveal
- Screen: A slides to ll(0, −45) and B to ll(0, 45). ∠P's label becomes "90°", with a right-angle mark. The triangle shades gray 0.15. "90° + 90° + 90°" writes, then a TMT makes it "270°".
- Learn: "“Two” is tempting because it is all we have seen. Slide A and B apart until ∠P is right: three right angles, a triangle an eighth of the sphere."
- Teach: "Three right angles: 270°."

**33. `resolve`** · reveal · HOOK RESOLVED
- Screen: the triangle fades and the view returns to pitch 20. The explorer's stand-in returns: his route ℓ in gold, with the walker. A second route m, teal, through a point off ℓ draws and crosses ℓ; the front crossing flashes.
- Learn: "Back to the explorer. His route around the globe is a line, and every other line on the globe crosses it. His trip can't show parallels never meet."
- Teach: "On a globe, every two lines meet."

**34. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered:
  - "On a sphere, lines are great circles, and a polar pair counts as one point."
  - "Every two lines meet: no line has a parallel, so the Parallel Postulate fails."
  - "A triangle's angles add to more than 180°, and it can have three right angles."
- Learn: "Keep these: great circles are the sphere's lines, no line there has a parallel, and a triangle's angles add to more than 180°."
- Teach: "Takeaway: no parallels; sums over 180°."

**35. `teaser`** · scene · TEASER
- Screen: the list fades. The closed book draws on, with "1733" beside it.
- Learn: "Next: in 1733 a priest wrote a book to prove that Euclid's geometry is the only one possible. Instead, he began a new one."
- Teach: "Next: Saccheri's quadrilateral."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `hook-q` | guess (held) | `W.options` | `clickSel('[data-opt="none"]')` | `clickSel('[data-opt="one"]')` |
| `two-pts-q` | guess | `W.options` | `clickSel('[data-opt="one"]')` | `clickSel('[data-opt="two"]')` |
| `polar-drag` | explore | `CH10.handle` | `dragSel('[data-handle="B"]', '[data-spot="mid"]')`, then to `[data-spot="far"]` | — |
| `spin` | explore | `CH10.handle` | `dragSel('[data-handle="turn"]', '[data-spot="left"]')`, then to `[data-spot="right"]` | — |
| `meet-idea` | guess | `W.options` | `clickSel('[data-opt="o"]')` | `clickSel('[data-opt="p"]')` |
| `between-q` | guess | `W.options` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `ext-q` | guess | `W.options` | `clickSel('[data-opt="eq"]')` | `clickSel('[data-opt="big"]')` |
| `sum-q` | guess | `W.options` | `clickSel('[data-opt="s240"]')` | `clickSel('[data-opt="s180"]')` |
| `sum-drag` | explore | `CH10.handle` | `dragSel('[data-handle="B"]', '[data-spot="near"]')`, then to `[data-spot="far"]` | — |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="three"]')` | `clickSel('[data-opt="two"]')` |

**Teacher's guide.**
- **Big idea and time.** On a sphere, great circles play the part of lines. With a polar pair counted as one point, two points again determine a line. But every two lines meet, so no line has a parallel, and a triangle's angles add to more than 180°. About 30 minutes.
- **Concepts and how they are covered:**
  - great circles (`cut`, `great-def`, `small`, `straightest`);
  - sphere geometry and its dictionary (`dictionary`, `agree`);
  - two points and a line, and the polar-point exception (`two-pts-q` … `agree`);
  - parallels: none on a sphere (`parallel-def` … `non-euclid`);
  - length and betweenness (`finite`, `between-q`);
  - angles, the pole and a triangle on a sphere (`angle` … `tri`);
  - the Exterior Angle Theorem and the Triangle Angle Sum Theorem failing (`ext-q` … `sum-drag`);
  - three right angles (`your-turn`, `your-turn-why`).
- **Examples:**
  - the explorer and his route;
  - the two routes from A to B (4.35 against 4.81);
  - A and B fixing one plane with O, and the polar pair that fixes endless planes;
  - P, ℓ and the turning m;
  - the latitude circle k;
  - the triangle ABP with angles 90°, 90° and 60°, sum 240°;
  - the triangle with three right angles, sum 270°.
- **Where students go wrong:**
  - calling a latitude circle a line because it "looks parallel" (`not-a-line`);
  - assuming two points always give one line (`confess`);
  - expecting an exterior angle to be larger than a remote interior angle (`ext-q`);
  - expecting 180° (`sum-q`);
  - stopping at two right angles (`your-turn`).
- **Background:**
  - Sphere geometry with polar pairs counted as one point is a model of what is now called elliptic geometry. Riemann described geometries of this kind in his lecture of 1854.
  - Long-distance flights and ships' great-circle routes follow great circles because they are the shortest routes on a sphere.
- **Follow-ups with answers:**
  - **Point, line and plane.**
    - In Euclidean geometry a point has position but no extent, a line is straight and infinite, and a plane is flat and infinite.
    - In sphere geometry, they are a pair of polar points, a great circle, and the sphere's surface.
  - **Endpoints and length.** Neither kind of line has endpoints. A Euclidean line is infinite, and a great circle has length 2πr.
  - **Dividing the plane.** Both kinds of line divide their plane into two regions.
  - **Collinear points.** Three collinear Euclidean points have exactly one between the other two; three points on a great circle do not.
  - **Two lines meet once.** Two lines meet in at most one point in both geometries, once a polar pair counts as one point.
  - **Two points determine a line** in both geometries, with that agreement.
  - **A quadrilateral with four equal angles on a sphere.**
    - Its angles are obtuse.
    - It is not a parallelogram, since no two lines are parallel.
    - It can have four equal sides.
  - **Einstein's spherical universe.** If space behaved like a sphere's surface, the universe would have a finite volume. An astronaut who traveled far enough along a straight line would come back to the starting point.

---

### 3.2 `16-2-the-saccheri-quadrilateral` — "The Saccheri Quadrilateral"

**From the source (our words).**
- **Opening scene** (brief:5–25).
  - In 1733, roughly two millennia after Euclid's Elements, the Italian priest Girolamo Saccheri published the first book with some non-Euclidean geometry in it. He meant it to prove that Euclid's geometry is the only consistent one, and called it *Euclid Freed of Every Flaw*.
  - His plan was to make false assumptions about a special quadrilateral and reason indirectly until contradictions proved the Parallel Postulate. Instead, he began a new geometry without knowing it.
  - Saccheri's book was forgotten until 1889. By then others had rebuilt his results, especially Lobachevsky (a Russian) and Riemann (a German).
- **Definitions** (brief:26–59):
  - biperpendicular quadrilateral;
  - legs, base, summit, base angles and summit angles;
  - "the summit angle opposite a leg";
  - Saccheri quadrilateral (equal legs).
- **The rectangle question** (brief:65–87).
  - It looks like a rectangle, and in Euclidean geometry it is easily proved to be one.
  - With a different parallel postulate, its summit angles are not right.
  - Four theorems hold in both geometries, proved without the Parallel Postulate (brief:89–109).
- **Proof outlines from the exercises:**
  - summit angles equal, by the diagonals and two pairs of congruent triangles (brief:118–140);
  - unequal legs → unequal summit angles, by E on BC with BE = AD, then whole-and-part and the exterior angle (brief:143–177);
  - the converse, indirectly, through its three cases (brief:178–196, with the cases at brief:146–161);
  - the midline, by DM = CM, the midpoint N, then NA = NB (brief:162–207).
- **Euclidean case** (brief:242–244, 214–223): a Saccheri quadrilateral is a parallelogram, so its summit equals its base and its summit angles are right.
- **Your turn** (brief:250–265): Nasir Eddin's figure, ℓ and m with perpendiculars making unequal angles; which segment is longer, AB or CD?
- **Not used:**
  - the lost figures for "which are Saccheri quadrilaterals" (brief:115–139);
  - the DEIG questions (brief:215–231), which become a guide follow-up with answers;
  - the LAOU figure and its MD/ET questions (brief:231–241), whose figures are lost.

**Arc.**
- **Hook:** `book`, Saccheri's book of 1733 and his plan. The held guess `hook-q` asks what can be proved about the summit angles without the Parallel Postulate; it is judged in `resolve`.
- **Confession:** none. Nothing is taken back.
- **Your turn:** `your-turn`, Nasir Eddin's figure.
  - The tempting answer is "CD", where the obtuse angle ∠4 sits. It is explained in `your-turn-why`.
- **Takeaway:** `takeaway`.
- **Teaser:** `teaser`, one case knocked out and one that refused to break.

**Colors and tint.**
- White: base, summit, diagonals, MN, points and names, right-angle marks.
- Teal: leg AD (in Nasir Eddin's figure, CD).
- Gold: leg BC, the leg that grows longer (in Nasir Eddin's figure, AB).
- Lavender: the larger summit angle, ∠D (∠ADC). In Nasir Eddin's figure it is ∠4.
- Violet (periwinkle): the other summit angle, ∠C. In Nasir Eddin's figure it is ∠1.
  - While the summit angles are equal (`parts` … `thm100`), ∠D stays lavender and ∠C violet, each with one equal-tick.
- Pink: ∠1 and ∠2, the equal summit angles of ABED (`why101-idea` … `why101-step2`).
- Gray: the timeline and the stand-in book's spine.

`tint: [['AD', TEAL], ['BC', GOLD], ['\\angle D', LAV], ['\\measuredangle D', LAV], ['\\angle ADC', LAV], ['\\measuredangle ADC', LAV], ['\\angle C', PERI], ['\\measuredangle C', PERI]]`.
- `why101-idea` … `why101-step2` add `ctx.tint([['\\angle 1', PINK], ['\\measuredangle 1', PINK], ['\\angle 2', PINK], ['\\measuredangle 2', PINK]])`.
- `nasir` and `your-turn` clear the tint (`ctx.tint([])`) so that no color hints at the answer. The `your-turn` after-captions and `your-turn-why` use `ctx.tint([['AB', GOLD], ['CD', TEAL], ['\\angle 4', LAV], ['\\angle 1', PERI]])`.

**World.**
- **Book** (`book`, `plan`, `teaser`):
  - a gray timeline from (−4.5, −2.2) to (4.5, −2.2), with ticks labeled "about 300 BC: Euclid's Elements" (left) and "1733" (right);
  - Saccheri's book, a white rectangle 2.4 × 3.2 centered at (2.2, 0.6) with a spine line, its title written inside in white on two lines: "Euclid Freed / of Every Flaw".
- **Quadrilateral** (`biperp` … `thm100`, `euclid`, `euclid-right`, `resolve`, `three`):
  - A (−3, −1.5), B (3, −1.5).
  - In `biperp` and `parts`, AD = 2.4 and BC = 3.4. From `saccheri-def` on, both legs are 3: D (−3, 1.5), C (3, 1.5).
  - M (0, −1.5), N (0, 1.5). Region `[-4, -2.3, 4, 2.6]`.
- **Unequal legs** (`unequal` … `thm102`):
  - AD = 3, and C moves up the line x = 3; BC runs from 1.5 to 5 (C from (3, 0) to (3, 3.5)), starting at 4.5.
  - Region `[-4, -2.3, 4, 4.0]`.
  - Measured with BC = 4.5: ∡D = 90° + atan(1.5/6) ≈ 104.0° and ∡C ≈ 76.0°. The drawing is Euclidean, so the two always add to 180° here; the readout shows measures, nothing more.
  - Spots: `long` (3, 3), BC = 4.5; `short` (3, 0.5), BC = 2.
  - E (3, 1.5), so BE = AD = 3.
- **Nasir Eddin** (`nasir` … `your-turn-why`, D14):
  - ℓ is the line through A (−3, 1.5) and C (3, 0.8), drawn from x = −4.2 to 4.2. m is the line y = −2, drawn from x = −4.2 to 4.2.
  - B (−3, −2) and D (3, −2), with right-angle marks at B and D. AB = 3.5, CD = 2.8.
  - The angles: ∠1 at A, between AB and ℓ toward C (≈ 83.3°, acute); ∠2 at A on the other side (≈ 96.7°); ∠3 at C, between CD and ℓ beyond C (≈ 83.3°); ∠4 at C, between CD and ℓ toward A (≈ 96.7°, obtuse).
  - Only the numbers 1–4 are shown before the reveal.
- **Three cases** (`three`, `teaser`):
  - three small quadrilaterals, base 2.4 and legs 1.6, centered at x = −3.2, 0 and 3.2;
  - their summits have bows 0, +0.08 (toward the base: summit angles ≈ 71.8°) and −0.08 (away: ≈ 108.2°) (`CH16.bow`, D21);
  - labels under them: "right", "acute", "obtuse".

**Habits.**
- **(a) Need → idea → do.**
  - Summit angles equal: need `need99`; idea `idea99` (draw the diagonals); do `sas`, `diag-eq`, `sss-q`.
  - The midline: need and idea in `mid` (M and N are each equally far from D and C); do `thm100`.
  - The Unequal Legs Theorem: need `why101-need`; idea `why101-idea` (E with BE = AD); do `why101-step1`, `why101-step2`.
- **(b)** The tint list is above. The most in one caption is 3 (`why101-step2`: ∡ADC, ∡2, ∡C).
- **(c) Steps,** each its own beat, 1.2 s:
  - `why101-step1`: "∡ADC > ∡1" → "∡ADC > ∡2". ∡2 flies from the figure's ∠2 label (`extra`).
  - `why101-step2`: a second line "∡2 > ∡C" is written. `eqs.merge` then turns the two lines into "∡ADC > ∡C": ∡2 leaves, and ∡C stays.
  - `euclid-right`: "∡D + 90° = 180°" → "∡D = 90°". The 90° flies from A's right-angle label when the line is written.
- **(d) Live and morphing figures.**
  - Live: `explore101` (C slides; AD, BC, ∡D and ∡C update).
  - Morphs:
    - the legs evening out in `saccheri-def`;
    - C rising in `unequal`;
    - the summit bowing in and out in `three`.

**Beats.**

**2. `book`** · scene · HOOK
- Screen: the timeline draws on, left to right, and its two ticks write. Saccheri's book draws on at the 1733 end, and its title writes.
- Learn: "In 1733, some two thousand years after Euclid, an Italian priest, Girolamo Saccheri, published a book: Euclid Freed of Every Flaw."
- Teach: "Saccheri's book of 1733."

**3. `plan`** · pause
- Screen: the timeline fades, and Saccheri's book moves to the corner. A gray note reads "goal: prove the Parallel Postulate".
- Learn: "He hoped to prove the Parallel Postulate from the others by Indirect Proof: assume something false about one quadrilateral, reach a contradiction."
- Teach: "His plan: an indirect proof."

**4. `biperp`** · reveal + card
- Screen: Saccheri's book fades.
  - AB draws white. At A and B, AD (teal, 2.4) and BC (gold, 3.4) rise, each with a right-angle mark at its foot.
  - DC draws white.
  - `CH10.card` "Biperpendicular quadrilateral (definition)".
- Learn: "Draw AB, raise segments AD and BC perpendicular to it, and join D to C. A quadrilateral like this is called biperpendicular."
- Teach: "Two sides perpendicular to a third."

**5. `parts`** · reveal
- Screen: the card shrinks.
  - Gray words write in turn: "base" under AB, "legs" beside AD and BC, "summit" above DC.
  - ∠D's mark draws lavender and ∠C's violet.
  - A gray dashed arc runs from ∠C across to AD, then from ∠D across to BC.
- Learn: "AB is the base, the two perpendicular sides the legs, and DC the summit. ∠C and ∠D are the summit angles; each sits across from one leg."
- Teach: "Base, legs, summit, summit angles."

**6. `saccheri-def`** · card
- Screen: the dashed arcs fade. AD grows to 3 and BC shrinks to 3 (0.8 s); both get one tick. `CH10.card` "Saccheri quadrilateral (definition)".
- Learn: "Give it equal legs and it is a Saccheri quadrilateral, named in his honor. It looks just like a rectangle, doesn't it?"
- Teach: "Equal legs: a Saccheri quadrilateral."

**7. `hook-q`** · guess (held)
- Screen: the card shrinks. Gray "?" marks sit beside ∠C and ∠D.
- Learn: "In Euclidean geometry it is a rectangle. But without the Parallel Postulate, what can be proved about ∠C and ∠D? Pick one; we'll return."
- Teach: "Pick what can be proved about ∠C and ∠D."
- Do: `W.options` ids `right` "They are right angles", `equal` "Only that they are equal", `nothing` "Nothing at all". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="equal"]')`; wrong `clickSel('[data-opt="right"]')`.
- After (any pick): "Your guess is saved. Let's see what can be proved with only the ideas that come before the Parallel Postulate."
  - Teach after: "Guess saved; we return at the end."

**8. `need99`** · pause
- Screen: a gray note reads "no parallel lines allowed".
- Learn: "First: are ∠C and ∠D equal? We may not use parallel lines, so facts about rectangles are off limits. Only triangles can help."
- Teach: "Goal: ∡C = ∡D, with no parallels."

**9. `idea99`** · guess
- Screen: unchanged.
- Learn: "Which segments would give us congruent triangles to work with? Pick one below."
- Teach: "Pick the segments to draw."
- Do: `W.options` ids `diag` "The diagonals AC and BD", `par` "A parallel to AB through D", `mid` "From AB's midpoint to DC's".
- Check: right `clickSel('[data-opt="diag"]')`; wrong `clickSel('[data-opt="par"]')`.
- After: AC and BD draw white, and `diag` is framed blue.
  - right: "Yes. Each diagonal cuts the figure into triangles, and the equal legs and right angles make pairs of them congruent."
  - par: "That needs the Parallel Postulate, which we've set aside. The diagonals AC and BD give us triangles without it."
  - mid: "Midpoints help later, but nothing yet says that segment is perpendicular to anything. The diagonals AC and BD work now."
  - Teach after: "Draw the diagonals AC and BD."

**10. `sas`** · reveal
- Screen: △DAB fills gray 0.15, then △CBA. The parts flash in turn: the leg ticks, the right-angle marks at A and B, and AB.
- Learn: "△DAB and △CBA: AD = BC, the right angles at A and B are equal, and they share AB. So they are congruent by S.A.S."
- Teach: "△DAB ≅ △CBA by S.A.S."

**11. `diag-eq`** · reveal
- Screen: the fills clear. AC and BD each get two ticks.
- Learn: "Corresponding parts of congruent triangles are equal, so the two diagonals are equal: AC = BD."
- Teach: "So AC = BD."

**12. `sss-q`** · guess
- Screen: △ADC fills gray 0.15, then △BCD.
- Learn: "Now compare △ADC and △BCD. Which test shows they are congruent? Pick one below."
- Teach: "Pick the congruence test."
- Do: `W.options` ids `sss` "S.S.S.", `sas` "S.A.S.", `asa` "A.S.A.".
- Check: right `clickSel('[data-opt="sss"]')`; wrong `clickSel('[data-opt="sas"]')`.
- After: the three pairs of sides flash in turn (AD and BC, AC and BD, DC). ∠D and ∠C each get one equal-tick. `sss` is framed blue.
  - right: "Yes: AD = BC, AC = BD, and they share DC. By S.S.S. the triangles are congruent, so ∠ADC = ∠BCD."
  - sas: "We know no angle of these two triangles yet. But all three pairs of sides match: AD = BC, AC = BD, DC = CD. S.S.S."
  - asa: "We know no angles of these two triangles yet. But all three pairs of sides match: AD = BC, AC = BD, DC = CD. S.S.S."
  - Teach after: "△ADC ≅ △BCD, so ∡D = ∡C."

**13. `thm99`** · card
- Screen: the fills and diagonals fade. `CH10.card` "Saccheri Summit Angles Theorem".
- Learn: "This is the Saccheri Summit Angles Theorem. We proved it with congruent triangles alone, so it holds with or without the Parallel Postulate."
- Teach: "The summit angles are equal."

**14. `mid`** · reveal
- Screen: the card shrinks.
  - M and N appear, with one tick on each half of AB and two on each half of DC. MN draws white.
  - Gray MD and MC draw, and △DAM and △CBM flash in turn.
- Learn: "Mark the midpoints M of AB and N of DC. △DAM ≅ △CBM by S.A.S., so MD = MC. Then M and N are each equally far from D and C."
- Teach: "M and N are equidistant from D and C."

**15. `thm100`** · card
- Screen: a right-angle mark appears at N. MD and MC fade, and gray NA and NB draw. A right-angle mark appears at M. `CH10.card` "Saccheri Midline Theorem".
- Learn: "So MN is DC's perpendicular bisector (Equidistant Points Theorem). In the same way NA = NB makes it AB's. This is the Saccheri Midline Theorem."
- Teach: "MN ⊥ AB and MN ⊥ DC."

**16. `unequal`** · reveal
- Screen: the card, M, N and the gray segments fade, along with the ticks on the legs. C rises (1 s) until BC = 4.5. DC follows.
- Learn: "Now let the legs be unequal, BC longer than AD. The figure is still biperpendicular, but it is no longer a Saccheri quadrilateral."
- Teach: "Unequal legs: BC > AD."

**17. `unequal-q`** · guess
- Screen: gray "?" marks sit beside ∠D and ∠C.
- Learn: "Which summit angle is larger now? Recall a triangle: the larger angle sits across from the longer side. Pick one below."
- Teach: "Pick the larger summit angle."
- Do: `W.options` ids `d` "∠D", `c` "∠C", `eq` "They are still equal".
- Check: right `clickSel('[data-opt="d"]')`; wrong `clickSel('[data-opt="c"]')`.
- After: the labels "≈ 104°" by ∠D and "≈ 76°" by ∠C write. The gray arc from ∠D across to BC returns. `d` is framed blue.
  - right: "Yes. ∠D, across from the longer leg BC, measures about 104°, and ∠C about 76°, just as in a triangle."
  - c: "∠C sits next to the longer leg, not across from it. Measure: ∡D ≈ 104° and ∡C ≈ 76°. The larger angle is across from BC."
  - eq: "Equal summit angles came from equal legs. With BC longer, ∡D ≈ 104° and ∡C ≈ 76°: the angle across from BC is larger."
  - Teach after: "∠D, across from the longer leg."

**18. `explore101`** · explore
- Screen: the "?" marks and labels fade.
  - C is a white handle.
  - `CH10.readout` top: "AD" (teal), "BC" (gold), "∡D" (lavender) and "∡C" (violet), all live.
  - A gray counter reads "tries: 0 of 2".
- Learn: "Drag C up and down. Make BC longer than AD, then shorter. Watch which summit angle is larger each time."
- Teach: "Drag the white dot C up and down."
- Do: `CH10.handle` id `C` on `CH10.onSegment([3, 0], [3, 3.5])`. DC and both angle marks follow.
- Done: one release with BC > 3.2 and one with BC < 2.8.
- When done: `ctx.say` "Whichever leg is longer, the larger summit angle sits across from it.", teach "The larger angle is across from the longer leg."

**19. `thm101`** · card
- Screen: C settles at BC = 4.5 and the readout hides. `CH10.card` "Unequal Legs Theorem".
- Learn: "This is the Unequal Legs Theorem: the larger summit angle is across from the longer leg. It, too, can be proved without parallels."
- Teach: "Larger angle across from longer leg."

**20. `why101-need`** · pause
- Screen: the card shrinks. ∠ADC (lavender) and ∠C (violet) flash. A gray note reads "∡ADC > ∡C ?".
- Learn: "We want ∡ADC > ∡C. But the two angles sit at opposite ends of the summit, and nothing we know compares them directly."
- Teach: "Goal: ∡ADC > ∡C."

**21. `why101-idea`** · guess
- Screen: unchanged.
- Learn: "What could we draw that links the two angles? Pick one below."
- Teach: "Pick what to draw."
- Do: `W.options` ids `e` "Mark E on BC with BE = AD", `diag` "Draw the diagonal AC", `ext` "Extend AD past D".
- Check: right `clickSel('[data-opt="e"]')`; wrong `clickSel('[data-opt="diag"]')`.
- After: E appears on BC, and BE and AD each get one tick. DE draws white. ∠1 (∠ADE) and ∠2 (∠BED) draw pink, each with one equal-tick. `e` is framed blue.
  - right: "Yes. With BE = AD, ABED is a Saccheri quadrilateral, so its summit angles ∠1 and ∠2 are equal: a link between D and C."
  - diag: "AC gives triangles, but no pair with equal parts to work with. Mark E on BC with BE = AD: ABED is a Saccheri quadrilateral."
  - ext: "Extending AD adds nothing we can compare. Mark E on BC with BE = AD: ABED is a Saccheri quadrilateral."
  - Teach after: "E on BC with BE = AD."

**22. `why101-step1`** · reveal
- Screen: ∠3 (∠EDC) is marked white. `CH10.eqs` writes "∡ADC > ∡1", then a TMT makes it "∡ADC > ∡2", with ∡2 flying from the figure's label.
- Learn: "∡ADC = ∡1 + ∡3, and the whole is greater than its part, so ∡ADC > ∡1. And ∡1 = ∡2, so ∡ADC > ∡2."
- Teach: "∡ADC > ∡1 = ∡2."

**23. `why101-step2`** · reveal
- Screen: △DEC flashes, and ∠2 flashes as its exterior angle at E. A second line, "∡2 > ∡C", writes. `eqs.merge` then makes the two lines one: "∡ADC > ∡C".
- Learn: "∠2 is an exterior angle of △DEC, so ∡2 > ∡C by the Exterior Angle Theorem. Chain them: ∡ADC > ∡2 > ∡C, so ∡ADC > ∡C."
- Teach: "∡ADC > ∡2 > ∡C."

**24. `thm102`** · card
- Screen: E, DE and the pink marks fade. `CH10.card` "Unequal Summit Angles Theorem".
- Learn: "Its converse follows by Indirect Proof: if ∡D > ∡C, equal legs would make the angles equal, and a shorter BC would flip them. So BC is longer."
- Teach: "The converse holds too."

**25. `euclid`** · reveal
- Screen: the equations fade. C comes back down to BC = 3, and both legs get one tick. The recalled cards "Two Perpendiculars Test" and "Parallel-and-Equal Test" show in turn (shrunk), and arrow marks draw on AD and BC.
- Learn: "Now in Euclidean geometry: AD and BC are both ⊥ AB, so AD ∥ BC (Two Perpendiculars Test). They are equal too, so ABCD is a parallelogram."
- Teach: "In Euclidean geometry: a parallelogram."

**26. `euclid-right`** · reveal
- Screen: "∡D + 90° = 180°" writes, with 90° flying from A's right-angle mark. A TMT makes it "∡D = 90°". Right-angle marks replace the summit angle marks. DC and AB flash together.
- Learn: "A parallelogram's consecutive angles are supplementary, so ∡D = 90°, and its summit equals its base. That step leans on the Parallel Postulate."
- Teach: "∡D = 90°, thanks to parallels."

**27. `nasir`** · scene
- Screen: everything fades.
  - ℓ and m draw white. The perpendiculars AB and CD drop from ℓ to m, with right-angle marks at B and D, all white.
  - The numbers 1, 2, 3 and 4 write beside the four angles at A and C.
  - The tint is cleared.
- Learn: "In the 1200s, Nasir Eddin, court astronomer to a grandson of Genghis Khan, also tried to prove the Parallel Postulate. He drew this."
- Teach: "Nasir Eddin's figure."

**28. `your-turn`** · guess · YOUR TURN
- Screen: unchanged.
- Learn: "Your turn. AB and CD are perpendicular to m. ∠1 and ∠3 are acute; ∠2 and ∠4 are obtuse. Which of AB and CD has to be longer?"
- Teach: "Pick the longer segment."
- Do: `W.options` ids `ab` "AB", `cd` "CD", `eq` "Neither; they are equal"; `markWrong: true`.
- Check: right `clickSel('[data-opt="ab"]')`; wrong `clickSel('[data-opt="cd"]')`.
- After: ABDC outlines as a quadrilateral with base BD. ∠1 turns violet, ∠4 lavender and AB gold. `ab` is framed blue, with ✓ or ✗.
  - right: "Yes. ABDC is biperpendicular with base BD. Its summit angle ∠4 at C is larger than ∠1 at A, so the leg across from C, AB, is longer."
  - cd: "∠4 is at C, but the longer leg sits across from the larger angle, not beside it. Across from C is AB, so AB is longer."
  - eq: "Equal legs would force equal summit angles, yet ∠4 is obtuse and ∠1 acute. The leg across from the larger angle, AB, is longer."
  - Teach after: "AB, across from the larger angle ∠4."

**29. `your-turn-why`** · reveal
- Screen: a gray dashed arc runs from ∠4 across the quadrilateral to AB, and AB flashes gold. `CH10.readout` shows "AB = 3.5" and "CD = 2.8".
- Learn: "CD is tempting, because the big angle ∠4 sits on it. But the Unequal Summit Angles Theorem puts the longer leg across from ∠4: AB."
- Teach: "The longer leg is across from ∠4."

**30. `resolve`** · reveal · HOOK RESOLVED (judges `hook-q`)
- Screen: the Saccheri quadrilateral returns (legs 3), with its summit angle marks.
  - The `hook-q` options rebuild with the saved pick in yellow. `equal` is framed blue, with a ✓ by a right pick.
  - The cards "Saccheri Summit Angles Theorem" and "Parallel Postulate" sit side by side, small.
- Learn: "Back to the start. Without the Parallel Postulate we proved only that ∠C and ∠D are equal. Making them right angles took parallels."
- Teach: "Without parallels: only ∡C = ∡D."

**31. `three`** · reveal (morph)
- Screen: the options and cards go.
  - The summit bows toward the base (bow +0.08, 1.2 s): the summit angles shrink, and "acute?" writes in gray.
  - It then bows away (bow −0.08): "obtuse?".
  - It straightens again, and the figure splits into the three small cases labeled "right", "acute" and "obtuse".
- Learn: "So three cases stay open: the summit angles are right, acute or obtuse. Saccheri set out to knock out acute and obtuse."
- Teach: "Right, acute or obtuse?"

**32. `takeaway`** · reveal · TAKEAWAY
- Screen: the cases fade. `CH8.list`, staggered:
  - "A Saccheri quadrilateral: base AB, with equal legs AD and BC perpendicular to it."
  - "With no Parallel Postulate: its summit angles are equal, and MN is perpendicular to base and summit."
  - "Unequal legs go with unequal summit angles, the larger angle across from the longer leg."
- Learn: "Keep these: what a Saccheri quadrilateral is, and four facts about it that need no Parallel Postulate at all."
- Teach: "Takeaway: four facts, no parallels."

**33. `teaser`** · scene · TEASER
- Screen: the list fades. The three cases return. The obtuse one gets a gray strike, and the acute one a gray "?".
- Learn: "Next: Saccheri knocked out one case, but the other refused to break. From it grew a whole new geometry."
- Teach: "Next: Lobachevsky and Riemann."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `hook-q` | guess (held) | `W.options` | `clickSel('[data-opt="equal"]')` | `clickSel('[data-opt="right"]')` |
| `idea99` | guess | `W.options` | `clickSel('[data-opt="diag"]')` | `clickSel('[data-opt="par"]')` |
| `sss-q` | guess | `W.options` | `clickSel('[data-opt="sss"]')` | `clickSel('[data-opt="sas"]')` |
| `unequal-q` | guess | `W.options` | `clickSel('[data-opt="d"]')` | `clickSel('[data-opt="c"]')` |
| `explore101` | explore | `CH10.handle` | `dragSel('[data-handle="C"]', '[data-spot="long"]')`, then to `[data-spot="short"]` | — |
| `why101-idea` | guess | `W.options` | `clickSel('[data-opt="e"]')` | `clickSel('[data-opt="diag"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="ab"]')` | `clickSel('[data-opt="cd"]')` |

**Teacher's guide.**
- **Big idea and time.** A Saccheri quadrilateral (equal legs perpendicular to a base) has four properties that need no Parallel Postulate:
  - equal summit angles;
  - a midline perpendicular to base and summit;
  - unequal legs going with unequal summit angles, both ways.

  Only the Parallel Postulate makes its summit angles right. About 30 minutes.
- **Concepts and how they are covered:**
  - Saccheri's aim (`book`, `plan`);
  - biperpendicular and Saccheri quadrilaterals and their parts (`biperp` … `saccheri-def`);
  - the Saccheri Summit Angles Theorem (`need99` … `thm99`);
  - the Saccheri Midline Theorem (`mid`, `thm100`);
  - the Unequal Legs Theorem (`unequal` … `why101-step2`);
  - the Unequal Summit Angles Theorem (`thm102`);
  - the Euclidean case (`euclid`, `euclid-right`);
  - Nasir Eddin's figure (`nasir` … `your-turn-why`);
  - the three cases (`three`).
- **Examples:**
  - Saccheri's book of 1733;
  - ABCD with legs 3 and base 6;
  - BC = 4.5 against AD = 3 (∡D ≈ 104°, ∡C ≈ 76° in a Euclidean drawing);
  - E with BE = AD;
  - Nasir Eddin's perpendiculars (AB = 3.5, CD = 2.8).
- **Where students go wrong:**
  - assuming the summit angles must be right because the figure looks like a rectangle (`hook-q`);
  - reaching for a parallel line (`idea99`);
  - putting the larger angle next to the longer leg instead of across from it (`unequal-q`, `your-turn`);
  - forgetting that a theorem proved without parallels holds in every geometry that keeps the other postulates (`thm99`).
- **Background:**
  - Girolamo Saccheri (1667–1733), a Jesuit, taught at the University of Pavia. His book, *Euclides ab omni naevo vindicatus*, appeared in Milan in the year he died. Eugenio Beltrami drew attention to it again in 1889.
  - Nasir al-Din al-Tusi (1201–1274) directed the observatory at Maragha under Hulagu Khan, a grandson of Genghis Khan.
  - Omar Khayyam studied the same quadrilateral in the eleventh century.
- **Follow-ups with answers:**
  - **DEIG.** In a Saccheri quadrilateral DEIG with base EI and NS joining the midpoints of DG and EI:
    - DE = GI because the legs of a Saccheri quadrilateral are equal;
    - ∠D = ∠G by the Saccheri Summit Angles Theorem;
    - NS ⊥ DG and NS ⊥ EI by the Saccheri Midline Theorem.
  - **The Euclidean case.** In Euclidean geometry a Saccheri quadrilateral's summit equals its base because it is a parallelogram, whose opposite sides are equal.

---

### 3.3 `16-3-the-geometries-of-lobachevsky-and-riemann` — "The Geometries of Lobachevsky and Riemann"

**From the source (our words).**
- **Saccheri's plan** (brief:31–38): with the summit angles proved equal, he meant to show that "acute" and "obtuse" each lead to a contradiction. "Right" would then give the Parallel Postulate.
- **What happened** (brief:39–51).
  - The obtuse hypothesis did give a contradiction. The acute one never did, and it became the start of a non-Euclidean geometry.
  - Its sense was seen much later by three people independently: Gauss (German), Bolyai (Hungarian) and Lobachevsky. The geometry is called Lobachevskian.
- **The Lobachevskian Postulate** (brief:54–55) and its first two theorems (brief:59–66).
- **Consistency** (brief:68–77): these theorems contradict only Euclidean theorems that rest on the Parallel Postulate. They fit the idea that a point off a line does not have exactly one parallel through it.
- **The sphere and Riemann** (brief:78–98).
  - On a sphere there are no parallels. But that contradicts Euclidean theorems proved before the Parallel Postulate; it amounts to obtuse summit angles, which is why Saccheri could eliminate that case.
  - If distance and betweenness change too, a consistent geometry with no parallels exists: Riemann's.
- **The summary table** (brief:99–103, lost; D20).
- **Proof outlines from the exercises:**
  - **Theorem 1** (brief:115–162): ∠C acute and ∠B right; the midpoints M and N; MN ⊥ AB and DC; CNMB biperpendicular; NC > MB; halves; DC > AB.
  - **Theorem 2** (brief:112–157): AG ⊥ DE; F and H with DF = DG and EH = EG; △ADG ≅ △BDF and △AEG ≅ △CEH; BF = CH; BFHC is a Saccheri quadrilateral; BC > FH; FH = 2DE.
  - The exercises say proofs may use any idea from before the Parallel Postulate (brief:106–108).
- **Exercises used:**
  - the triangle BRI with BR = 8, RI = 10 and BI = 12 and its midpoints L, N, E (brief:166–185), the your turn;
  - the Saccheri quadrilateral on a sphere: its summit angles, and its summit against its base (brief:188–213), our `sphere-sacch`;
  - the posts (brief:245–256), the hook.
- **Not used** (all become guide follow-ups with answers): FRIL (brief:187–213, its figure lost; only the statements that need no figure); DAWC (brief:215–231); the sphere's midsegment (brief:233–241).

**Arc.**
- **Hook:** `posts`, the cartoon houses on slanted posts. The held guess `posts-q` asks whether the posts could be perpendicular to the floor; it is judged in `posts-resolve`.
- **Confession:** `confess` (D21). The bowed summit drawn since `three-cases` cheats: in Lobachevskian geometry the summit is a segment.
- **Your turn:** `your-turn`, the perimeter of △LNE in the triangle with sides 8, 10 and 12.
  - The tempting answer is "exactly 15", the Euclidean half of 30. It is explained in `your-turn-why`.
- **Takeaway:** `takeaway`.
- **Teaser:** `teaser`, Gauss's triangle of mountain tops.

**Colors and tint.**
- White: legs, MN, NC, MB, AG, BF, CH, triangle sides, points and names.
- Gold: the base of a Saccheri quadrilateral: AB; the floor AB in the posts; FH, and DE (half of FH) in the midsegment proof; the sphere's base AB.
  - In `your-turn` and `your-turn-why` (no base on stage): the midsegments LN, NE and EL.
- Pink: the summit: DC; the ground DC in the posts; BC in the midsegment proof (the summit of BFHC); the sphere's summit DC.
- Lavender: the summit angles (∠C and ∠D; at B and C of BFHC; on the sphere).
- Gray: chords under bowed summits (`confess`), construction ticks and stand-in notes.

`tint: [['AB', GOLD], ['DC', PINK], ['\\angle C', LAV], ['\\angle D', LAV], ['\\measuredangle C', LAV]]`.
- `th2-q` … `th2-done` use `ctx.tint([['DE', GOLD], ['FH', GOLD], ['BC', PINK]])` (in that figure BC is a summit, not a leg).
- `your-turn` after and `your-turn-why` use `ctx.tint([['LN', GOLD], ['NE', GOLD], ['EL', GOLD]])`.

**World.**
- **Posts** (`posts`, `posts-q`, `posts-resolve`):
  - floor A (−1.6, 1.2), B (1.6, 1.2); ground D (−2.4, −1.8), C (2.4, −1.8), so AD = BC ≈ 3.11 and AB = 3.2 < DC = 4.8;
  - the stand-in house, a white rectangle from (−1.9, 1.2) to (1.9, 2.6), and a gray line: "Standing in for a cartoon of houses on slanted posts";
  - region `[-3, -2.3, 3, 3]`;
  - in `posts-resolve` the posts turn upright (D to (−1.6, −1.8), C to (1.6, −1.8)), and the ground DC bows toward the floor by 0.1.
- **Quadrilateral** (`recall` … `th1-done`): `CH16.quad` with A (−3, −1.5), B (3, −1.5) and legs 3.
  - Bow 0 in `recall`. From `three-cases` on, bow +0.08: the summit's middle sits 0.48 nearer the base, and the summit angles are ≈ 71.8°, labeled "acute", never with a number (D21).
  - M (0, −1.5); N is the summit's middle, (0, 1.02). Region `[-4, -2.3, 4, 2.6]`.
  - The three cases are as in 16.2.
- **Midsegment proof** (`th2-q` … `th2-done`): `CH16.midfig` with A (0, 3), B (−3.5, −2), C (2.8, −2), and BC bowed 0.06 toward A.
  - D (−1.75, 0.5), E (1.4, 0.5), G (0, 0.5), F (−3.5, 0.5), H (2.8, 0.5). BF and CH are vertical, 2.5 long, equal to AG.
  - Region `[-4.2, -2.5, 3.6, 3.4]`.
- **Sphere** (`riemann`, `riemann2`, `sphere-sacch`): `CH16.sphere` at [0, 0], R 3, view `{ yaw: 0, pitch: 20 }`.
  - `riemann`: ℓ the equator (white here) and P = ll(40, 20), with one line through P crossing ℓ (white).
  - `sphere-sacch`:
    - A = ll(0, −30), B = ll(0, 30), D = ll(h, −30), C = ll(h, 30);
    - h from 10 to 70, starting at 30, with the handle on C riding the meridian through B: `sp.onGreat(CH16.pole(B, CH16.ll(90, 0)), { zero: B, from: 10, to: 70 })`, whose parameter is C's latitude;
    - D follows by symmetry.
    - Measured: h = 30 gives ∡D = ∡C ≈ 106.1°, base AB ≈ 3.14, summit DC ≈ 2.69; h = 60 gives ≈ 116.6° and summit ≈ 1.52.
    - Spots: `low` (h = 15), `high` (h = 60).
- **Your turn** (`your-turn`, `your-turn-why`):
  - B (−3, −2), I (3, −2), R (−0.75, 1.31): sides drawn at half scale. Labels "8" on BR, "10" on RI and "12" on BI.
  - L, N and E are the midpoints of BR, RI and BI: L (−1.875, −0.345), N (1.125, −0.345), E (0, −2).
  - All sides are straight; nothing is measured on screen (D21).
- **Teaser:** three white dots at (−4.2, −1.6), (4.2, −1.6) and (1.26, 1.93), joined by straight lines, with a gray "sum = ?" inside.

**Habits.**
- **(a) Need → idea → do.**
  - The Lobachevskian Summit Theorem: need, `th1-q` after ("let's prove it"); idea `th1-idea` (split along MN); do `th1-angles`, `th1-half`, `th1-done`.
  - The Lobachevskian Midsegment Theorem: need, `th2-q` after; idea `th2-idea` (a Saccheri quadrilateral on BC); do `th2-build` … `th2-done`.
- **(b)** The tint list is above. The most in one caption is 3 (`th2-done`: FH, DE, BC; `your-turn-why`: LN, NE, EL).
- **(c) Steps,** each its own beat, 1.2 s:
  - `th1-half`: "NC > MB" → "½DC > ½AB". DC and AB fly from the figure's summit and base (`extra`).
  - `th1-done`: "½DC > ½AB" → "DC > AB". The two halves leave.
  - `th2-fh`: "FH = FD + DG + GE + EH" → "FH = DG + DG + GE + GE". FD and EH change; their replacements fly from the tick marks DF = DG and EH = EG.
  - `th2-sum`: → "FH = 2DG + 2GE".
  - `th2-done`: → "FH = 2DE". DG + GE gather into DE, which flies from the figure's gold DE.
  - `your-turn-why`: "LN + NE + EL < 6 + 4 + 5" → "LN + NE + EL < 15".
- **(d) Live and morphing figures.**
  - Live: `sphere-sacch` (C slides up its meridian; the summit angles, base and summit update).
  - Morphs:
    - the summit bowing through the three cases (`three-cases`);
    - the midsegment figure building in stages (`th2-build`);
    - the posts turning upright (`posts-resolve`).

**Beats.**

**2. `posts`** · scene · HOOK
- Screen: the stand-in house draws on, then its four posts: AD and BC in front, slanting toward each other. The gray stand-in line sits under it. Then the floor AB and the ground DC draw white, and the names write.
- Learn: "In a cartoon, homes stand on four posts that lean in toward each other, so each pair stands wider apart at the ground than at the floor."
- Teach: "Homes on slanted posts."

**3. `posts-q`** · guess (held)
- Screen: the house fades to gray. Ticks mark AD = BC, and a gray note reads "AB < DC".
- Learn: "Here AD = BC and AB < DC. Could the posts stand perpendicular to the floor AB instead? Pick one below. We will come back to it."
- Teach: "Pick whether the posts could be ⊥ AB."
- Do: `W.options` ids `never` "No, never", `always` "Yes, always", `depends` "It depends on the geometry". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="depends"]')`; wrong `clickSel('[data-opt="never"]')`.
- After (any pick): "Your guess is saved. Posts perpendicular to AB would make ABCD a Saccheri quadrilateral. So what do we know about those?"
  - Teach after: "Guess saved; we return at the end."

**4. `recall`** · reveal
- Screen: the posts fade.
  - The Saccheri quadrilateral draws: base AB gold, legs with ticks and right-angle marks, summit DC pink.
  - The summit angles are lavender, each with one equal-tick.
  - The card "Saccheri Summit Angles Theorem" shows, small.
- Learn: "Recall the Saccheri quadrilateral: equal legs perpendicular to its base. Its summit angles are equal, and that needed no parallels."
- Teach: "Recall: the summit angles are equal."

**5. `three-cases`** · reveal (morph)
- Screen: the card shrinks.
  - The summit bows toward the base (+0.08, 1.2 s), and "acute?" writes in gray.
  - It bows away (−0.08): "obtuse?".
  - It straightens: "right?".
  - The three small cases appear side by side.
- Learn: "Equal, but how big? Right angles, as in a rectangle? Acute? Obtuse? Without the Parallel Postulate, all three are still possible."
- Teach: "Right, acute or obtuse?"

**6. `plan`** · pause
- Screen: a gray note under the acute and obtuse cases reads "contradiction?".
- Learn: "Saccheri's plan: show that acute and obtuse each lead to a contradiction. Then the angles must be right, and the Parallel Postulate follows."
- Teach: "Plan: knock out acute and obtuse."

**7. `which-q`** · guess
- Screen: unchanged.
- Learn: "Saccheri did reach a contradiction from one of the two cases. Which one? Pick one below."
- Teach: "Pick the case that broke down."
- Do: `W.options` ids `obtuse` "Obtuse", `acute` "Acute", `both` "Both of them".
- Check: right `clickSel('[data-opt="obtuse"]')`; wrong `clickSel('[data-opt="acute"]')`.
- After: the obtuse case gets a gray strike, the acute case stays, and `obtuse` is framed blue.
  - right: "Yes. Assuming obtuse summit angles, he reached a contradiction. The acute case was far harder: no contradiction ever came."
  - acute: "The acute case never gave him a contradiction, however hard he pushed. It was the obtuse case that broke down."
  - both: "Only the obtuse case broke down. From the acute case, no contradiction ever came."
  - Teach after: "Obtuse breaks down; acute holds up."

**8. `acute-ok`** · reveal
- Screen: the right and obtuse cases fade. The acute case grows to the full quadrilateral (bow +0.08). Gray names write under it: "Gauss · Bolyai · Lobachevsky".
- Learn: "Much later, Gauss, Bolyai and Lobachevsky each saw why: the acute case starts a consistent new geometry. It is called Lobachevskian geometry."
- Teach: "The acute case: Lobachevskian geometry."

**9. `postulate`** · card
- Screen: the names fade. The summit angles show the gray word "acute". `CH10.card` "Lobachevskian Postulate".
- Learn: "Its starting rule is the Lobachevskian Postulate. Only the Parallel Postulate is swapped out; everything proved before it still holds."
- Teach: "Acute summit angles, as a postulate."

**10. `confess`** · pause · CONFESSION
- Screen: the card shrinks. The bowed summit flashes, and a straight gray chord from D to C draws beneath it.
- Learn: "I have to confess: this drawing cheats. The summit is really a segment. We bend it only because flat paper can't show acute summit angles."
- Teach: "Confession: the bend is only a drawing."

**11. `th1-q`** · guess
- Screen: the chord fades.
- Learn: "In Lobachevskian geometry, how does the summit DC compare with the base AB? Pick one below."
- Teach: "Pick how DC compares with AB."
- Do: `W.options` ids `longer` "DC is longer", `equal` "They are equal", `shorter` "DC is shorter".
- Check: right `clickSel('[data-opt="longer"]')`; wrong `clickSel('[data-opt="equal"]')`.
- After: `longer` is framed blue. Nothing is measured.
  - right: "Yes, and it can be proved. Let's watch how the acute summit angles force DC to be longer than AB."
  - equal: "Equal holds in Euclidean geometry, where the angles are right. With acute summit angles, DC turns out longer. Let's prove it."
  - shorter: "Shorter goes with obtuse summit angles. With acute ones, DC turns out longer. Let's prove it."
  - Teach after: "Claim: the summit is longer."

**12. `th1-idea`** · reveal
- Screen: M and N appear. MN draws white, with right-angle marks at both ends. The right half, CNMB, outlines white, and the left half dims to gray.
- Learn: "Split it along MN, which is perpendicular to both base and summit (Saccheri Midline Theorem). The right half, CNMB, is biperpendicular."
- Teach: "Split along MN: CNMB."

**13. `th1-angles`** · reveal
- Screen: in CNMB, ∠C is lavender and ∠B has its right-angle mark. A gray dashed arc runs from ∠B across to NC. `CH10.eqs` writes "NC > MB".
- Learn: "In CNMB, ∠C is acute and ∠B is right, so ∡B > ∡C. The longer leg sits across from ∠B, so NC > MB (Unequal Summit Angles Theorem)."
- Teach: "∡B > ∡C, so NC > MB."

**14. `th1-half`** · reveal
- Screen: N's and M's halves tick. A TMT makes "NC > MB" into "½DC > ½AB".
- Learn: "N and M are midpoints, so NC is half of DC and MB is half of AB: ½DC > ½AB."
- Teach: "½DC > ½AB."

**15. `th1-done`** · card
- Screen: a TMT makes the line "DC > AB". The left half comes back to white, and DC and AB flash. `CH10.card` "Lobachevskian Summit Theorem".
- Learn: "Double both sides: DC > AB. This is the Lobachevskian Summit Theorem: the summit is longer than the base."
- Teach: "DC > AB."

**16. `th2-q`** · guess
- Screen: the quadrilateral fades. `CH16.midfig` stages `tri` and `mid`: △ABC (BC pink, bowed), then the midpoints D and E and DE gold.
- Learn: "D and E are the midpoints of AB and AC. In Euclidean geometry DE is exactly half of BC. In Lobachevskian geometry? Pick one below."
- Teach: "Pick how DE compares with ½BC."
- Do: `W.options` ids `less` "Less than ½BC", `half` "Exactly ½BC", `more` "More than ½BC".
- Check: right `clickSel('[data-opt="less"]')`; wrong `clickSel('[data-opt="half"]')`.
- After: `less` is framed blue.
  - right: "Yes. The Midsegment Theorem was proved with a parallelogram, so with parallels. Here DE comes out shorter. Let's see why."
  - half: "That is the Midsegment Theorem, proved with a parallelogram, so with parallels. In Lobachevskian geometry DE is shorter."
  - more: "It goes the other way: DE comes out shorter than ½BC. Let's see why."
  - Teach after: "Claim: DE < ½BC."

**17. `th2-idea`** · pause
- Screen: a gray dashed outline of a quadrilateral with summit BC appears below DE and fades.
- Learn: "We need one figure that holds both DE and BC. Idea: build a Saccheri quadrilateral with summit BC and a base exactly twice DE."
- Teach: "Idea: a Saccheri quadrilateral on BC."

**18. `th2-build`** · reveal
- Screen: `midfig` stages `foot`, `ends` and `legs`, each 0.8 s:
  - G appears, and AG drops white with a right-angle mark at G;
  - line DE extends gray both ways, and F and H appear, with ticks for DF = DG and EH = EG;
  - BF and CH draw white.
- Learn: "Drop AG perpendicular to line DE. Mark F and H on that line with DF = DG and EH = EG, then draw BF and CH."
- Teach: "Build G, F and H; draw BF and CH."

**19. `th2-cong`** · reveal
- Screen: △ADG and △BDF flash in turn with their matching parts (AD = DB, DG = DF, the vertical angles at D), then △AEG and △CEH. AG, BF and CH each get two ticks.
- Learn: "△ADG ≅ △BDF by S.A.S.: AD = DB, DG = DF, and the vertical angles at D. Likewise △AEG ≅ △CEH. So BF = AG = CH."
- Teach: "BF = AG = CH."

**20. `th2-sacch`** · reveal
- Screen: right-angle marks appear at F and H. `midfig` stage `quad`: BFHC outlines, with FH turning gold and BC pink. The summit angles at B and C are marked lavender. The card "Lobachevskian Summit Theorem" shows, small.
- Learn: "The congruent triangles also make ∠F and ∠H right angles. So BFHC is a Saccheri quadrilateral, base FH and summit BC, and BC > FH."
- Teach: "BFHC is Saccheri, so BC > FH."

**21. `th2-fh`** · reveal
- Screen: the card shrinks. "FH = FD + DG + GE + EH" writes, and its four pieces flash on the figure in turn. A TMT makes it "FH = DG + DG + GE + GE", with DG and GE flying from the ticks.
- Learn: "Measure FH in pieces: FD + DG + GE + EH. Since FD = DG and EH = GE, that is DG + DG + GE + GE."
- Teach: "FH = DG + DG + GE + GE."

**22. `th2-sum`** · reveal
- Screen: a TMT makes the line "FH = 2DG + 2GE".
- Learn: "Two DG's and two GE's: FH = 2DG + 2GE."
- Teach: "FH = 2DG + 2GE."

**23. `th2-done`** · card
- Screen: a TMT makes the line "FH = 2DE", with DE flying from the figure. `eqs.note` "BC > FH = 2DE, so DE < ½BC". `CH10.card` "Lobachevskian Midsegment Theorem".
- Learn: "DG + GE = DE, so FH = 2DE. With BC > FH, BC > 2DE: DE < ½BC. This is the Lobachevskian Midsegment Theorem."
- Teach: "DE < ½BC."

**24. `contradict`** · reveal
- Screen: the figure fades. Two small recalled cards sit side by side: "Midsegment Theorem" and "Parallel Postulate". A gray link line joins them, and both get a gray strike.
- Learn: "These clash only with Euclidean theorems that rest on the Parallel Postulate. Here, through a point off a line, there is more than one parallel."
- Teach: "Lobachevskian: more than one parallel."

**25. `riemann`** · reveal
- Screen: the cards fade.
  - `CH16.sphere` draws, with ℓ and P, and one line through P crossing ℓ.
  - The triangle ABP of sphere geometry draws (16.1's World: A = ll(0, −30), B = ll(0, 30), P = ll(90, 0)) with the view at pitch 35. Its exterior angle at B and ∠A show "90°" each.
- Learn: "A sphere has no parallels at all. But sphere geometry also breaks theorems proved before the Parallel Postulate, like the Exterior Angle Theorem."
- Teach: "The sphere breaks earlier theorems too."

**26. `riemann2`** · reveal
- Screen: the triangle fades. The three small cases return beside the sphere, and the obtuse one flashes with its gray strike.
- Learn: "Having no parallels amounts to obtuse summit angles. With the earlier theorems kept, that can't happen, which is how Saccheri ruled it out."
- Teach: "No parallels goes with obtuse angles."

**27. `riemann3`** · reveal
- Screen: the gray strike on the obtuse case lifts. The gray name "Riemann" writes under the sphere.
- Learn: "Riemann changed the rules about distance and betweenness as well. Then a geometry with no parallels makes sense: Riemannian geometry."
- Teach: "Riemannian geometry: no parallels."

**28. `sphere-sacch`** · explore
- Screen: the cases fade, and the view returns to pitch 20.
  - On the sphere: base AB gold on ℓ, legs AD and BC white along their meridians with ticks and right-angle marks at A and B, summit DC pink, and the summit angles lavender.
  - C is a white handle.
  - `CH10.readout` top: "∡D = ∡C" (lavender), "base AB" (gold) and "summit DC" (pink), all live.
- Learn: "The sphere models Riemannian geometry. Here is a Saccheri quadrilateral on it. Drag C up and down and compare the summit with the base."
- Teach: "Drag the white dot C up and down."
- Do: `CH10.handle` id `C` on the meridian through B (World), h from 10° to 70°. D, DC, the marks and the readout follow.
- Done: two releases whose heights differ by at least 20°. The counter reads "heights: 1 of 2".
- When done: `ctx.say` "Its summit angles are always obtuse, and its summit is always shorter than its base.", teach "Obtuse angles; summit shorter than base."

**29. `table`** · reveal
- Screen: the sphere shrinks to the corner (on a narrow stage it fades).
  - `CH16.table` opens with columns "Euclidean", "Lobachevskian" and "Riemannian".
  - Its rows fill in turn: "parallels through a point off a line": "exactly one" | "more than one" | "none"; then "summit angles of a Saccheri quadrilateral": "right" | "acute" | "obtuse".
- Learn: "Three geometries side by side. In each column, either statement can be proved from the other: change one, and you're in another geometry."
- Teach: "The three geometries side by side."

**30. `your-turn`** · guess · YOUR TURN
- Screen: the table hides. △BRI draws white with its side labels "8", "10" and "12". L, N and E appear, and △LNE draws white.
- Learn: "Your turn. A triangle in Lobachevskian geometry has sides 8, 10 and 12; L, N and E are their midpoints. What about the perimeter of △LNE?"
- Teach: "Pick the perimeter of △LNE."
- Do: `W.options` ids `less` "Less than 15", `eq` "Exactly 15", `more` "More than 15"; `markWrong: true`.
- Check: right `clickSel('[data-opt="less"]')`; wrong `clickSel('[data-opt="eq"]')`.
- After: LN, NE and EL turn gold. `less` is framed blue, with ✓ or ✗.
  - right: "Yes. Each side of △LNE is a midsegment, shorter than half the side across from it: in all, less than 6 + 4 + 5 = 15."
  - eq: "Exactly 15 is the Euclidean answer, half of 30. Here each midsegment is less than half its third side, so the total is under 15."
  - more: "Each midsegment is shorter than half the side across from it, so the perimeter is less than 6 + 4 + 5 = 15."
  - Teach after: "Perimeter of △LNE < 15."

**31. `your-turn-why`** · reveal
- Screen: LN and BI flash together, then NE and BR, then EL and RI. "LN + NE + EL < 6 + 4 + 5" writes, then a TMT makes it "LN + NE + EL < 15".
- Learn: "“Exactly 15” uses the Midsegment Theorem, a Euclidean result. In Lobachevskian geometry LN < 6, NE < 4 and EL < 5, so the sum is under 15."
- Teach: "LN + NE + EL < 15."

**32. `posts-resolve`** · reveal · HOOK RESOLVED (judges `posts-q`)
- Screen: the posts return.
  - The posts turn upright (1.2 s), with right-angle marks at A and B. The ground DC bows toward the floor, AB turns gold and DC pink.
  - The `posts-q` options rebuild with the saved pick in yellow. `depends` is framed blue, with a ✓ by a right pick.
- Learn: "Posts perpendicular to the floor would make ABCD a Saccheri quadrilateral with base AB. Its summit DC is longer only in Lobachevskian geometry."
- Teach: "Possible only in Lobachevskian geometry."

**33. `takeaway`** · reveal · TAKEAWAY
- Screen: `CH8.list`, staggered:
  - "Lobachevskian Postulate: a Saccheri quadrilateral has acute summit angles."
  - "Then the summit is longer than the base, and a midsegment is less than half the third side."
  - "Riemannian geometry has no parallels; on a sphere, summit angles are obtuse."
- Learn: "Keep these: acute summit angles give Lobachevskian geometry, with longer summits and shorter midsegments; Riemannian geometry has no parallels."
- Teach: "Takeaway: two new geometries."

**34. `teaser`** · scene · TEASER
- Screen: the list fades. The three white mountain-top dots and their triangle draw, with a gray "sum = ?".
- Learn: "Next: Gauss measured a triangle between three mountain tops to test which geometry our space follows. What did he find?"
- Teach: "Next: Gauss's mountain triangle."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `posts-q` | guess (held) | `W.options` | `clickSel('[data-opt="depends"]')` | `clickSel('[data-opt="never"]')` |
| `which-q` | guess | `W.options` | `clickSel('[data-opt="obtuse"]')` | `clickSel('[data-opt="acute"]')` |
| `th1-q` | guess | `W.options` | `clickSel('[data-opt="longer"]')` | `clickSel('[data-opt="equal"]')` |
| `th2-q` | guess | `W.options` | `clickSel('[data-opt="less"]')` | `clickSel('[data-opt="half"]')` |
| `sphere-sacch` | explore | `CH10.handle` | `dragSel('[data-handle="C"]', '[data-spot="low"]')`, then to `[data-spot="high"]` | — |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="less"]')` | `clickSel('[data-opt="eq"]')` |

**Teacher's guide.**
- **Big idea and time.** Saccheri's acute case never broke down. Taken as a postulate, it gives Lobachevskian geometry, where a Saccheri quadrilateral's summit is longer than its base and a midsegment is less than half the third side. Changing distance and betweenness as well gives Riemannian geometry, with no parallels at all. About 35 minutes.
- **Concepts and how they are covered:**
  - Saccheri's plan and its outcome (`recall` … `acute-ok`);
  - the Lobachevskian Postulate (`postulate`);
  - how the drawings cheat (`confess`);
  - the Lobachevskian Summit Theorem (`th1-q` … `th1-done`);
  - the Lobachevskian Midsegment Theorem (`th2-q` … `th2-done`);
  - why these theorems do not contradict each other (`contradict`);
  - Riemannian geometry and the sphere (`riemann` … `sphere-sacch`);
  - the table (`table`);
  - the triangle with sides 8, 10 and 12 (`your-turn`, `your-turn-why`);
  - the posts (`posts-resolve`).
- **Examples:**
  - the houses on slanted posts (AD = BC, AB < DC);
  - the Saccheri quadrilateral with acute summit angles, split by MN;
  - △ABC with midsegment DE and the Saccheri quadrilateral BFHC;
  - the Saccheri quadrilateral on a sphere (summit angles ≈ 106° and summit ≈ 2.69 against a base of ≈ 3.14 at h = 30°);
  - △BRI with sides 8, 10 and 12 and △LNE with perimeter less than 15.
- **Where students go wrong:**
  - taking the bowed summit literally (`confess`);
  - using the Midsegment Theorem in Lobachevskian geometry (`th2-q`, `your-turn`);
  - pairing each midsegment with the wrong side (`your-turn-why`; each midsegment is compared with the side it does not touch);
  - thinking sphere geometry is just Lobachevskian geometry "the other way" without other changes (`riemann` … `riemann3`).
- **Background:**
  - Gauss reached these ideas around 1816–1824 but published nothing on them.
  - János Bolyai's work appeared in 1832, as an appendix to a book by his father Farkas.
  - Nikolai Lobachevsky published first, in 1829–1830, in the *Kazan Messenger*.
  - Bernhard Riemann described geometries without parallels in his lecture of 1854.
  - In 1868 Eugenio Beltrami built a model of Lobachevskian geometry inside Euclidean geometry. This showed it is as consistent as Euclid's.
- **Follow-ups with answers:**
  - **FRIL.** In a Saccheri quadrilateral FRIL with base FL, in Lobachevskian geometry:
    - FR = LI must be true (legs);
    - RI = FL is false (the summit is longer);
    - ∠L is a right angle (a base angle) is true;
    - ∠I is acute is true.
  - **DAWC.** In DAWC with CD ⊥ DA, WA ⊥ DA, CO = OW, DR = RA and CD = WA:
    - DAWC is a Saccheri quadrilateral, and ∠C and ∠W are acute;
    - the four angles at O and R are right angles (Saccheri Midline Theorem);
    - DROC and RAWO are biperpendicular with base DR and RA;
    - RO < DC and RO < AW, because in DROC the right angle at O is larger than the acute ∠C, so the leg across from ∠O, DC, is the longer.
    - So the segment joining the midpoints of a Saccheri quadrilateral's base and summit is shorter than its legs.
  - **The sphere's midsegment.** On a sphere, a midsegment of a triangle is longer than half the third side, and it is not parallel to it: there are no parallels.

---

### 3.4 `16-4-the-triangle-angle-sum-theorem-revisited` — "The Triangle Angle Sum Theorem Revisited"

**From the source (our words).**
- **Opening** (brief:5–17).
  - The universe is a mysterious place. Before Einstein's relativity, space was assumed to be Euclidean, and even after mathematicians accepted other geometries, it was hard to believe one could describe the universe better. Relativity suggests one might.
  - The angle sum of a triangle is 180° in Euclidean geometry, less in Lobachevskian geometry and more in Riemannian geometry.
- **Gauss's experiment** (brief:12–14, 25–40).
  - Around the time of Lobachevsky and Bolyai, Gauss measured a huge triangle's angles; its sides were beams of light between three German mountain tops.
  - The sum came within a few seconds of 180°, slightly more, which could have been experimental error.
  - The triangle, with sides from 60 to 110 kilometers, was far too small to decide. In both non-Euclidean geometries, a triangle's sum nears 180° as the triangle shrinks.
  - Deciding would take a triangle of three stars.
- **No scale models** (brief:41–44): in the non-Euclidean geometries, similar figures must also be congruent.
- **Theorems** (brief:51–62): Lobachevskian Theorem 3 (angle sum less than 180°), its corollary (quadrilateral sum less than 360°) and Lobachevskian Theorem 4 (similar triangles are congruent).
- **The game** (brief:64–72): at the start of the course, geometry was compared to a game whose nature depends on its rules. Many other geometries have been invented since.
- **Proof outlines from the exercises:**
  - **Theorem 3** (brief:84–126): the midsegment figure again, BFHC a Saccheri quadrilateral, ∠FBC and ∠HCB acute; ∠FBC = ∠1 + ∠2 and ∠HCB = ∠3 + ∠4; ∠1 and ∠4 equal ∠5 and ∠6 at A.
  - **The corollary** (brief:91–110): the diagonal AC.
  - **Theorem 4** (brief:112–149): suppose not congruent, so BA ≠ ED and BC ≠ EF (else A.S.A.); G on ED with EG = BA and H on EF with EH = BC; △GEH ≅ △ABC; ∠D = ∠1 and ∠F = ∠2; linear pairs give ∠D + ∠F + ∠3 + ∠4 = 360°, impossible for quadrilateral DGHF.
- **Exercises used:**
  - the third angles, complementary acute angles, and the equilateral triangle (brief:161–173, our `equi-q` and `broken`);
  - the exterior angle of △EDA (brief:154–179, our `exterior`);
  - the true–false questions on similar and congruent triangles (brief:182–198, in `sim-q`);
  - a large triangle on a sphere (brief:183–194, our `size`);
  - Obtuse Ollie and the angle inscribed in a semicircle (brief:217–225), the your turn.
- **Not used:**
  - the photograph of Einstein (D2);
  - the quoted twentieth-century mathematician (brief:71–72);
  - BRIE (brief:196–213), which becomes a guide follow-up with answers;
  - GUA and DOGA (brief:200–213, figure lost).

**Arc.**
- **Hook:** `mountains`, Gauss's triangle of mountain tops.
  - The held guess `lob-q` (what Lobachevskian geometry predicts) is judged in `th3-done`.
  - The held guess `gauss-q` (what his measurement proved) is judged in `resolve`.
- **Confession:** none. The bowed BC is the drawing convention already confessed in the previous lesson. `th3-build` recalls it in one gray line: "BC drawn bent, as before".
- **Your turn:** `your-turn`, Obtuse Ollie's angle inscribed in a semicircle.
  - The tempting answer is "still exactly 90°". It is explained in `your-turn-why`.
- **Takeaway:** `takeaway`.
- **Teaser:** `teaser`, Chapter 17: two numbers that locate a point, as a map grid does.

**Colors and tint.**
- White: all segments, the mountain triangle, the table, points and names, ∠2 and ∠3 of the angle-sum proof, and ∠B and ∠E of the similarity proof.
- Teal: the first pair of equal angles.
  - In the angle-sum proof: ∠1 and ∠5.
  - In the similarity proof: ∠1, with ∠A and ∠D, its equals.
  - In Ollie's figure: ∠1 and ∠2.
- Gold: the second pair of equal angles.
  - In the angle-sum proof: ∠4 and ∠6.
  - In the similarity proof: ∠2, with ∠C and ∠F.
  - In Ollie's figure: ∠3 and ∠4.
- Violet (periwinkle): ∠3 and ∠4 of the similarity proof (the angles that make linear pairs).
- Lavender: Ollie's inscribed angle ∠ALB.
- Before each guess whose answer an equal-pair color would reveal (`th3-pick`, `your-turn`), the angles concerned stay white. They take their colors in the after-reveal.

`tint: [['\\angle 1', TEAL], ['\\measuredangle 1', TEAL], ['\\angle 5', TEAL], ['\\measuredangle 5', TEAL], ['\\angle 4', GOLD], ['\\measuredangle 4', GOLD], ['\\angle 6', GOLD], ['\\measuredangle 6', GOLD]]` (the angle-sum proof).
- `quad-cor`, `equi-q`, `broken` and `exterior` clear it (`ctx.tint([])`), because their numbered angles are other angles.
- `th4-need` … `th4-contra` use `ctx.tint([['\\angle 1', TEAL], ['\\measuredangle 1', TEAL], ['\\angle 2', GOLD], ['\\measuredangle 2', GOLD]])`.
- `your-turn` and `your-turn-why` use `ctx.tint([['\\angle ALB', LAV], ['\\measuredangle ALB', LAV]])`.

**World.**
- **Mountains** (`mountains`, `seconds`, `gauss-q`, `resolve`, `stars`):
  - P1 (−4.2, −1.6), P2 (4.2, −1.6), P3 (1.26, 1.93): three white dots;
  - the sides drawn as gray dashed "light rays" that turn white, with "≈ 110 km" under P1P2 and "≈ 60 km" beside P2P3 (the sides measure 8.4, 6.5 and 4.6 in world units, in the ratio of the real ones);
  - no names on screen; the region is `[-4.8, -2.3, 4.8, 2.6]`;
  - `stars`: the mountain triangle shrinks to 0.15 of its size about (0, 0); three white star dots appear at (−4.5, 2), (4.3, 1.4) and (0.5, −2.2), joined by a gray dashed triangle.
- **Angle-sum proof** (`th3-need` … `th3-done`): `CH16.midfig` as in 16.3: A (0, 3), B (−3.5, −2), C (2.8, −2), BC bowed 0.06 toward A.
  - The angles, as the source numbers them: ∠1 = ∠FBD, ∠2 = ∠ABC, ∠3 = ∠ACB, ∠4 = ∠ECH, ∠5 = ∠GAD, ∠6 = ∠GAE.
- **Corollary** (`quad-cor`): A (−2.4, 1.6), B (−3, −1.8), C (2.8, −1.8), D (2.0, 1.9), with the diagonal AC.
  - ∠1 = ∠BAC, ∠2 = ∠BCA, ∠3 = ∠CAD, ∠4 = ∠ACD.
- **Equilateral and broken facts** (`equi-q`, `broken`):
  - the equilateral triangle (−2, −1.5), (2, −1.5), (0, 1.96), with one tick on each side;
  - `broken`: on the left, two triangles (−4.6, −1.5), (−2.4, −1.5), (−3.7, 0.4) and (−1.9, −1.5), (0.6, −1.5), (−0.6, 0.6), with two pairs of angles marked equal and a gray "?" on the third pair; on the right, a right triangle (1.4, −1.5), (4.4, −1.5), (1.4, 1.2), with a gray note "∡ + ∡ < 90°" by its acute angles.
- **Exterior** (`exterior`): E (−2.8, −1.5), A (2.2, −1.5), D (1.2, 2); the ray from E through A runs on to (4, −1.5). ∠1 is the angle of the triangle at A, and ∠2 the exterior angle there.
- **Size** (`size`): `CH16.sphere` at [0, 0], R 3, view `{ yaw: 0, pitch: 20 }`.
  - The triangle's center is c = ll(20, 0), the point facing the viewer.
  - Its vertices lie at angular distance ρ from c, in the directions 0° (toward the top), 120° and 240°. ρ runs from 3° to 60°, starting at 30°.
  - The handle sits on the top vertex, riding the great circle from c toward the top (`sp.onGreat(CH16.pole(c, CH16.ll(90, 0)), { zero: c, from: 3, to: 60 })`).
  - Measured sums: ρ = 3° gives 180.2°; 10° gives 182.3°; 30° gives 202.1°; 60° gives 294.6°.
  - Spots: `small` (ρ = 5°), `big` (ρ = 50°).
- **Similarity proof** (`sim-q` … `th4-contra`):
  - △DEF: E (0, −2), F (5, −2), D (1.5, 2).
  - △ABC at 0.6 scale, to the left: B (−5.2, −2), C (−2.2, −2), A (−4.3, 0.4).
  - G = (0.9, 0.4) on ED and H = (3, −2) on EF, so EG = BA and EH = BC.
  - The angles: ∠1 = ∠EGH, ∠2 = ∠EHG, ∠3 = ∠DGH, ∠4 = ∠FHG.
  - The region is `[-5.8, -2.6, 5.6, 2.6]`; on a narrow stage the space scales down, and both triangles stay side by side.
- **Ollie** (`your-turn`, `your-turn-why`):
  - the semicircle with center U (0, −1.5) and radius 3, above its diameter AB: A (−3, −1.5), B (3, −1.5);
  - L (−1.27, 1.22), at 115° on the arc; AL, LB and the radius UL drawn white;
  - ∠1 = ∠LAU, ∠2 = ∠ALU, ∠3 = ∠ULB, ∠4 = ∠LBU.
- **Teaser:** a gray grid of 8 × 6 unit squares, with white axes and one white point at (3, 2) labeled "(3, 2)".

**Habits.**
- **(a) Need → idea → do.**
  - The angle sum: need `th3-need` (the Euclidean proof drew a parallel); idea `th3-idea` (build BFHC again); do `th3-build` … `th3-done`.
  - The similarity theorem: need `th4-need` (suppose they are not congruent); idea `th4-idea` (copy the smaller triangle into the larger); do `th4-copy` … `th4-contra`.
- **(b)** The tint lists are above. The most in one caption is 3 (`th3-pick` after: ∡1, ∡5 and ∠6). Captions that would need more name the angle by its place instead ("the angle at C").
- **(c) Steps,** each its own beat, 1.2 s:
  - `th3-acute`: "∡FBC + ∡HCB < 180°" → "∡1 + ∡2 + ∡3 + ∡4 < 180°". Each summit angle splits into its two parts, which fly from the figure's marks.
  - `th3-sub`: → "∡5 + ∡2 + ∡3 + ∡6 < 180°". ∡5 and ∡6 fly from the marks at A.
  - `th3-done`: → "∡A + ∡B + ∡C < 180°". ∡5 and ∡6 gather into ∡A; ∡2 becomes ∡B and ∡3 becomes ∡C.
  - `quad-cor`: "∡1 + ∡B + ∡2 + ∡3 + ∡D + ∡4 < 360°" → "∡A + ∡B + ∡C + ∡D < 360°". ∡1 and ∡3 gather into ∡A, and ∡2 and ∡4 into ∡C.
  - `exterior`: `eqs.merge` of "∡E + ∡D + ∡1 < 180°" and "∡1 + ∡2 = 180°" → "∡E + ∡D < ∡2".
  - `th4-sum`: "∡1 + ∡2 + ∡3 + ∡4 = 360°" → "∡D + ∡F + ∡3 + ∡4 = 360°". ∡D and ∡F fly from the figure.
  - `your-turn-why`: "2∡2 + 2∡3 < 180°" → "∡2 + ∡3 < 90°".
- **(d) Live and morphing figures.**
  - Live: `size` (the triangle on the sphere grows and shrinks; its angle sum and side update).
  - Morphs:
    - the light rays becoming sides (`mountains`);
    - the midsegment figure building in stages (`th3-build`);
    - the smaller triangle copied into the larger (`th4-copy`);
    - the mountain triangle shrinking among the stars (`stars`).

**Beats.**

**2. `mountains`** · scene · HOOK
- Screen: three white dots appear. Gray dashed light rays draw from dot to dot, then turn into white sides. The two km labels write.
- Learn: "While Lobachevsky and Bolyai worked, Gauss measured a giant triangle whose sides were beams of light between three German mountain tops."
- Teach: "Gauss's triangle of mountain tops."

**3. `predictions`** · reveal
- Screen: the triangle moves up and shrinks (on a narrow stage it fades).
  - `CH16.table` opens with columns "Euclidean", "Lobachevskian" and "Riemannian", and one row, "angle sum of a triangle".
  - Its cells fill: "180°" | gray "?" | "more than 180°".
- Learn: "He wanted to know which geometry fits space. In Euclidean geometry a triangle's angles add to 180°; in Riemannian, as on a sphere, to more."
- Teach: "What each geometry predicts."

**4. `lob-q`** · guess (held)
- Screen: the "?" cell flashes.
- Learn: "And in Lobachevskian geometry? Predict a triangle's angle sum there. Pick one below; we will prove the answer soon."
- Teach: "Pick the Lobachevskian angle sum."
- Do: `W.options` ids `less` "Less than 180°", `eq` "Exactly 180°", `more` "More than 180°". The pick is saved; the cell stays "?".
- Check: right `clickSel('[data-opt="less"]')`; wrong `clickSel('[data-opt="eq"]')`.
- After (any pick): "Your guess is saved. We will prove the answer from the Lobachevskian Postulate in a moment."
  - Teach after: "Guess saved; we prove it soon."

**5. `seconds`** · reveal
- Screen: the table shrinks to its inset. The mountain triangle returns, with its three angles marked white and a white note: "sum: 180° and a few seconds".
- Learn: "His three angles added to within a few seconds of 180°, a bit more, in fact. A second is a sixtieth of a minute, itself a sixtieth of a degree."
- Teach: "180° plus a few seconds."

**6. `gauss-q`** · guess (held)
- Screen: unchanged.
- Learn: "So which geometry did Gauss's measurement show our space follows? Pick one below. We will come back to it."
- Teach: "Pick what Gauss's measurement showed."
- Do: `W.options` ids `riem` "Riemannian: the sum was over 180°", `euc` "Euclidean: the sum was about 180°", `none` "Nothing certain yet". The pick is saved; nothing is revealed.
- Check: right `clickSel('[data-opt="none"]')`; wrong `clickSel('[data-opt="euc"]')`.
- After (any pick): "Your guess is saved. First, let's prove what Lobachevskian geometry really says about the angle sum."
  - Teach after: "Guess saved; we return at the end."

**7. `th3-need`** · pause
- Screen: the mountains fade. △ABC draws (BC bowed), and a gray note reads "∡A + ∡B + ∡C < 180° ?".
- Learn: "Now the proof. We want the angles of △ABC to add to less than 180°. The Euclidean proof drew a parallel, and that is off limits here."
- Teach: "Goal: ∡A + ∡B + ∡C < 180°."

**8. `th3-idea`** · guess
- Screen: unchanged.
- Learn: "What can we build instead? Pick one below."
- Teach: "Pick what to build."
- Do: `W.options` ids `bfhc` "The Saccheri quadrilateral BFHC again", `par` "A parallel to BC through A", `alt` "An altitude from A to BC".
- Check: right `clickSel('[data-opt="bfhc"]')`; wrong `clickSel('[data-opt="par"]')`.
- After: `bfhc` is framed blue.
  - right: "Yes. The midsegment proof built a Saccheri quadrilateral BFHC on any triangle, and its summit angles are acute. We can use that."
  - par: "That is the Euclidean proof, and it needs the Parallel Postulate. Build the Saccheri quadrilateral BFHC instead."
  - alt: "An altitude makes two right triangles, but says nothing new about their sums. Build the Saccheri quadrilateral BFHC instead."
  - Teach after: "Build BFHC again."

**9. `th3-build`** · reveal
- Screen: `midfig` stages `mid`, `foot`, `ends`, `legs` and `quad`, 0.5 s each. A gray line reads "BC drawn bent, as before".
- Learn: "Same steps as before: midpoints D and E, AG ⊥ DE, F and H with DF = DG and EH = EG, then BF and CH. BFHC is a Saccheri quadrilateral."
- Teach: "BFHC: a Saccheri quadrilateral."

**10. `th3-acute`** · reveal
- Screen: ∠FBC and ∠HCB flash with the word "acute". The marks for ∠1 (teal), ∠2 and ∠3 (white) and ∠4 (gold) draw. "∡FBC + ∡HCB < 180°" writes, then a TMT makes it "∡1 + ∡2 + ∡3 + ∡4 < 180°".
- Learn: "Its summit angles ∠FBC and ∠HCB are acute, so together they are less than 180°. Split each one: ∡1 + ∡2 + ∡3 + ∡4 < 180°."
- Teach: "∡1 + ∡2 + ∡3 + ∡4 < 180°."

**11. `th3-pick`** · guess
- Screen: ∠5 and ∠6 at A are marked white and numbered.
- Learn: "∠5 and ∠6 are the two parts of ∠A on either side of AG. Which angle equals ∠1? Pick one below."
- Teach: "Pick the angle equal to ∠1."
- Do: `W.options` ids `a5` "∠5", `a6` "∠6", `a2` "∠2".
- Check: right `clickSel('[data-opt="a5"]')`; wrong `clickSel('[data-opt="a6"]')`.
- After: △ADG and △BDF flash, then △AEG and △CEH. ∠5 turns teal and ∠6 gold. `a5` is framed blue.
  - right: "Yes: △ADG ≅ △BDF, so ∡1 = ∡5. In the same way △AEG ≅ △CEH, so the angle at C matches ∠6."
  - a6: "∠6 sits in △AEG, the partner of △CEH, so it matches the angle at C. ∠1 is in △BDF, the partner of △ADG: ∡1 = ∡5."
  - a2: "∠2 is an angle of the triangle itself. ∠1 lies in △BDF, which is congruent to △ADG, where its partner is ∠5."
  - Teach after: "∡1 = ∡5, and likewise for ∠6."

**12. `th3-sub`** · reveal
- Screen: a TMT makes the line "∡5 + ∡2 + ∡3 + ∡6 < 180°", with ∡5 and ∡6 flying from the marks at A.
- Learn: "Replace the two outer angles by their equals at A: ∡5 + ∡2 + ∡3 + ∡6 < 180°."
- Teach: "∡5 + ∡2 + ∡3 + ∡6 < 180°."

**13. `th3-done`** · card (judges `lob-q`)
- Screen: a TMT makes the line "∡A + ∡B + ∡C < 180°". `CH10.card` "Lobachevskian Angle Sum Theorem".
  - The `lob-q` options rebuild with the saved pick in yellow. `less` is framed blue, with a ✓ by a right pick.
  - The table's "?" cell fills: "less than 180°".
- Learn: "∡5 + ∡6 is ∡A, ∡2 is ∡B and ∡3 is ∡C: ∡A + ∡B + ∡C < 180°. This is the Lobachevskian Angle Sum Theorem."
- Teach: "∡A + ∡B + ∡C < 180°."

**14. `quad-cor`** · card
- Screen: the figure fades, and the tint clears.
  - Quadrilateral ABCD draws white, and the diagonal AC draws.
  - ∠1 and ∠2, then ∠3 and ∠4, are marked. Each triangle fills gray 0.15 in turn.
  - "∡1 + ∡B + ∡2 + ∡3 + ∡D + ∡4 < 360°" writes, then a TMT makes it "∡A + ∡B + ∡C + ∡D < 360°".
  - `CH10.card` "Lobachevskian Quadrilateral Corollary".
- Learn: "A diagonal splits any quadrilateral into two triangles, each with angles under 180°. So a quadrilateral's angles add to less than 360°."
- Teach: "Quadrilateral: less than 360°."

**15. `equi-q`** · guess
- Screen: the quadrilateral fades. The equilateral triangle draws, with one tick on each side.
- Learn: "In Lobachevskian geometry, how large is each angle of an equilateral triangle? Pick one below."
- Teach: "Pick the size of each angle."
- Do: `W.options` ids `lt` "Less than 60°", `eq` "Exactly 60°", `gt` "More than 60°".
- Check: right `clickSel('[data-opt="lt"]')`; wrong `clickSel('[data-opt="eq"]')`.
- After: the three angles are marked equal, and `lt` is framed blue.
  - right: "Yes. Its three angles are equal (Isosceles Triangle Theorem) and add to less than 180°, so each is less than 60°."
  - eq: "60° comes from a sum of exactly 180°. Here the three equal angles add to less than 180°, so each is under 60°."
  - gt: "Three angles over 60° would add to more than 180°. Here the sum is under 180°, so each angle is under 60°."
  - Teach after: "Each angle is less than 60°."

**16. `broken`** · reveal
- Screen: the equilateral triangle fades.
  - The two triangles draw on the left, with two pairs of equal angle marks and a gray "?" on the third pair.
  - The right triangle draws on the right, with its gray note by the acute angles.
- Learn: "More old facts fail: two equal pairs of angles don't force the third pair to be equal, and a right triangle's acute angles add to less than 90°."
- Teach: "Third angles and complements fail."

**17. `exterior`** · reveal
- Screen: the triangles fade. △EDA draws, with the ray past A, and ∠1 and ∠2 are marked at A.
  - "∡E + ∡D + ∡1 < 180°" writes, then "∡1 + ∡2 = 180°" under it.
  - `eqs.merge` makes the two lines one: "∡E + ∡D < ∡2".
- Learn: "Exterior angles change too: ∡E + ∡D + ∡1 < 180° and ∡1 + ∡2 = 180°, so ∡E + ∡D < ∡2. The exterior angle beats the remote two."
- Teach: "∡E + ∡D < ∡2."

**18. `size`** · explore
- Screen: everything fades.
  - `CH16.sphere` draws, with the equilateral triangle at ρ = 30° (white sides, white angle marks).
  - The top vertex is a white handle.
  - `CH10.readout` top: "angle sum" and "side", both live.
  - A gray counter reads "sizes: 0 of 2".
- Learn: "Back to the sphere, the model of Riemannian geometry. Drag the white dot to shrink or grow this triangle, and watch its angle sum."
- Teach: "Drag the white dot to resize the triangle."
- Do: `CH10.handle` id `size` on the track in the World, ρ from 3° to 60°. The other two vertices, the sides, the marks and the readout follow.
- Done: one release with ρ ≤ 8° and one with ρ ≥ 40°.
- When done: `ctx.say` "As the triangle shrinks, its sum comes ever closer to 180°. Lobachevskian triangles do the same, from below.", teach "Small triangles: nearly 180°."

**19. `sim-q`** · guess
- Screen: the sphere fades. △ABC (small) and △DEF (large) draw side by side, with matching angle marks: ∠A and ∠D teal, ∠C and ∠F gold, ∠B and ∠E white.
- Learn: "A scale model has the same shape as the original but a different size. Can two Lobachevskian triangles be similar without being congruent?"
- Teach: "Pick whether a scale model is possible."
- Do: `W.options` ids `yes` "Yes, at any size", `no` "No, never".
- Check: right `clickSel('[data-opt="no"]')`; wrong `clickSel('[data-opt="yes"]')`.
- After: `no` is framed blue.
  - right: "Right, and it is surprising. In Lobachevskian geometry, similar triangles must be congruent: there are no scale models. Let's see why."
  - yes: "Surprisingly, no. In Lobachevskian geometry, similar triangles must be congruent: there are no scale models. Let's see why."
  - Teach after: "No scale models. Let's see why."

**20. `th4-need`** · pause
- Screen: a gray note reads "suppose: △ABC ∼ △DEF, not ≅".
- Learn: "Suppose △ABC ∼ △DEF, yet they are not congruent. Then BA ≠ ED and BC ≠ EF, or A.S.A. would make them congruent. Look for a contradiction."
- Teach: "Suppose similar but not congruent."

**21. `th4-idea`** · pause
- Screen: a gray ghost of △ABC slides over toward the corner of △DEF at E and fades.
- Learn: "Idea: copy the smaller triangle into the corner of the larger one at E, where the two triangles have equal angles."
- Teach: "Copy △ABC into the corner at E."

**22. `th4-copy`** · reveal
- Screen: G appears on ED and H on EF. EG and BA each get one tick, and EH and BC two. GH draws white, and △GEH fills gray 0.15.
- Learn: "Mark G on ED with EG = BA, and H on EF with EH = BC. △GEH ≅ △ABC by S.A.S., since the angles at E and B are equal."
- Teach: "△GEH ≅ △ABC by S.A.S."

**23. `th4-angles`** · reveal
- Screen: ∠1 (at G) is marked teal and ∠2 (at H) gold. Each flashes with its equal at A and C, then at D and F.
- Learn: "So ∡1 = ∡A and ∡2 = ∡C. Similar triangles have equal angles, ∡A = ∡D and ∡C = ∡F, so ∡1 = ∡D and ∡2 = ∡F."
- Teach: "∡1 = ∡D and ∡2 = ∡F."

**24. `th4-sum`** · reveal
- Screen: ∠3 (at G) and ∠4 (at H) are marked violet. "∡1 + ∡2 + ∡3 + ∡4 = 360°" writes, then a TMT makes it "∡D + ∡F + ∡3 + ∡4 = 360°".
- Learn: "∠1 and ∠3 form a linear pair, and so do ∠2 and ∠4, so the four make 360°. Swap in ∡D and ∡F: ∡D + ∡F + ∡3 + ∡4 = 360°."
- Teach: "∡D + ∡F + ∡3 + ∡4 = 360°."

**25. `th4-contra`** · card
- Screen: quadrilateral DGHF outlines and flashes. The recalled "Lobachevskian Quadrilateral Corollary" card shows small. Then `CH10.card` "Lobachevskian Similarity Theorem".
- Learn: "But those are the angles of quadrilateral DGHF, which must add to less than 360°. Contradiction: the triangles are congruent after all."
- Teach: "Contradiction: similar means congruent."

**26. `your-turn`** · guess · YOUR TURN
- Screen: everything fades. The semicircle draws, then AL, LB and UL; ∠1–∠4 are marked white and numbered.
- Learn: "Your turn. Obtuse Ollie loves the Semicircle Corollary: inscribe an angle in a semicircle and it is right. In Lobachevskian geometry, is ∠ALB still 90°?"
- Teach: "Pick the size of ∠ALB."
- Do: `W.options` ids `lt` "Less than 90°", `eq` "Still exactly 90°", `gt` "More than 90°"; `markWrong: true`.
- Check: right `clickSel('[data-opt="lt"]')`; wrong `clickSel('[data-opt="eq"]')`.
- After: UA, UL and UB each get one tick. ∠1 and ∠2 turn teal, ∠3 and ∠4 gold, and ∠ALB lavender. `lt` is framed blue, with ✓ or ✗.
  - right: "Yes. UA = UL = UB, so both small triangles are isosceles. The angles of △ALB then add to twice ∡ALB, which must be under 180°."
  - eq: "90° rests on a 180° angle sum. Here the angles of △ALB add to twice ∡ALB, and that is under 180°: ∡ALB is less than 90°."
  - gt: "It shrinks instead: the angles of △ALB add to twice ∡ALB, and that is under 180°, so ∡ALB is less than 90°."
  - Teach after: "∡ALB < 90°."

**27. `your-turn-why`** · reveal
- Screen: ∠1 and ∠2 flash together, then ∠3 and ∠4. "2∡2 + 2∡3 < 180°" writes, then a TMT makes it "∡2 + ∡3 < 90°". The note "∡ALB = ∡2 + ∡3" writes under it.
- Learn: "“Still 90°” trusts the Semicircle Corollary, whose proof used a 180° sum. Here ∡1 = ∡2 and ∡4 = ∡3, so 2∡2 + 2∡3 < 180° and ∡ALB < 90°."
- Teach: "∡ALB = ∡2 + ∡3 < 90°."

**28. `resolve`** · reveal · HOOK RESOLVED (judges `gauss-q`)
- Screen: the mountain triangle returns with "sum: 180° and a few seconds".
  - The `gauss-q` options rebuild with the saved pick in yellow. `none` is framed blue, with a ✓ by a right pick.
  - The table shows its row of angle sums.
- Learn: "Back to Gauss. A sum a few seconds over 180° could be measuring error. And both new geometries say a small triangle comes very close to 180°."
- Teach: "Too small, and too close to call."

**29. `stars`** · reveal
- Screen: the mountain triangle shrinks toward the center. The three star dots appear far apart, and their gray dashed triangle draws.
- Learn: "Settling it needs a far bigger triangle: three stars instead of three mountain tops. Einstein's relativity even hints space isn't Euclidean."
- Teach: "It would take a triangle of stars."

**30. `rules`** · reveal
- Screen: the stars fade.
  - The full `CH16.table` returns: "parallels through a point off a line", "summit angles of a Saccheri quadrilateral" and "angle sum of a triangle", across the three columns.
  - The parallels row flashes.
- Learn: "Geometry is like a game whose nature depends on its rules. Change the rule about parallels and you get a new game; many more have been invented since."
- Teach: "Change a rule, get a new geometry."

**31. `takeaway`** · reveal · TAKEAWAY
- Screen: the table fades. `CH8.list`, staggered:
  - "Lobachevskian: a triangle's angles add to less than 180°, a quadrilateral's to less than 360°."
  - "Riemannian: more than 180°. In both, small triangles come close to 180°."
  - "In Lobachevskian geometry similar triangles are congruent: there are no scale models."
- Learn: "Keep these: the angle sum tells the three geometries apart, it nears 180° for small triangles, and Lobachevskian similar triangles are congruent."
- Teach: "Takeaway: the angle sum decides."

**32. `teaser`** · scene · TEASER
- Screen: the list fades. The gray grid draws, then its white axes. The point appears with its label "(3, 2)".
- Learn: "Next: a new tool. Two numbers can pin down any point of a plane, the way a map grid locates a place. Geometry meets algebra."
- Teach: "Next: coordinate geometry."

**Interactions.**

| Beat | Kind | Widget | Right action | Wrong action |
| --- | --- | --- | --- | --- |
| `lob-q` | guess (held) | `W.options` | `clickSel('[data-opt="less"]')` | `clickSel('[data-opt="eq"]')` |
| `gauss-q` | guess (held) | `W.options` | `clickSel('[data-opt="none"]')` | `clickSel('[data-opt="euc"]')` |
| `th3-idea` | guess | `W.options` | `clickSel('[data-opt="bfhc"]')` | `clickSel('[data-opt="par"]')` |
| `th3-pick` | guess | `W.options` | `clickSel('[data-opt="a5"]')` | `clickSel('[data-opt="a6"]')` |
| `equi-q` | guess | `W.options` | `clickSel('[data-opt="lt"]')` | `clickSel('[data-opt="eq"]')` |
| `size` | explore | `CH10.handle` | `dragSel('[data-handle="size"]', '[data-spot="small"]')`, then to `[data-spot="big"]` | — |
| `sim-q` | guess | `W.options` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `your-turn` | guess (your turn) | `W.options` | `clickSel('[data-opt="lt"]')` | `clickSel('[data-opt="eq"]')` |

**Teacher's guide.**
- **Big idea and time.** From the Lobachevskian Postulate:
  - a triangle's angles add to less than 180° and a quadrilateral's to less than 360°;
  - similar triangles are congruent.

  Gauss's mountain-top triangle could not tell the geometries apart, because small triangles come close to 180° in all of them. About 35 minutes.
- **Concepts and how they are covered:**
  - what each geometry predicts (`predictions`, `lob-q`);
  - Gauss's measurement (`mountains`, `seconds`, `gauss-q`);
  - the Lobachevskian Angle Sum Theorem (`th3-need` … `th3-done`);
  - the Lobachevskian Quadrilateral Corollary (`quad-cor`);
  - consequences: equilateral triangles, third angles, complements and exterior angles (`equi-q`, `broken`, `exterior`);
  - small triangles near 180° (`size`);
  - the Lobachevskian Similarity Theorem (`sim-q` … `th4-contra`);
  - the angle inscribed in a semicircle (`your-turn`, `your-turn-why`);
  - why Gauss's triangle could not decide (`resolve`, `stars`);
  - geometry as a game (`rules`).
- **Examples:**
  - Gauss's triangle (sides about 60 to 110 km; sum within a few seconds of 180°);
  - △ABC with the Saccheri quadrilateral BFHC;
  - quadrilateral ABCD and its diagonal;
  - the equilateral triangle (each angle under 60°);
  - △EDA and its exterior angle;
  - equilateral triangles on a sphere (sums 180.2° at ρ = 3° up to 294.6° at ρ = 60°);
  - △ABC ∼ △DEF and the copy △GEH;
  - Ollie's semicircle.
- **Where students go wrong:**
  - reading Gauss's result as proof that space is Euclidean (`gauss-q`);
  - drawing the Euclidean parallel through A (`th3-idea`);
  - matching ∠1 with ∠6 instead of ∠5 (`th3-pick`);
  - assuming a scale model always exists (`sim-q`);
  - trusting the Semicircle Corollary in every geometry (`your-turn`).
- **Background:**
  - Gauss directed the survey of the Kingdom of Hanover from 1821. Its largest triangle joined the Brocken, the Hohehagen and the Inselsberg, with sides of roughly 69, 85 and 107 km. Historians still debate whether he meant it as a test of geometry.
  - In Lobachevskian geometry, the amount by which a triangle's angle sum falls short of 180° is proportional to its area. On a sphere, the amount by which it exceeds 180° is proportional to its area. This is why small triangles come so close to 180°.
  - Einstein's general relativity (1915) describes gravity as the curving of space-time.
- **Follow-ups with answers:**
  - **Set II facts.** In Lobachevskian geometry:
    - two triangles with two pairs of equal angles need not have equal third angles;
    - a right triangle's acute angles are not complementary;
    - each angle of an equilateral triangle is less than 60°;
    - an exterior angle is greater than the sum of the two remote interior angles.
  - **BRIE.** In quadrilateral BRIE with right angles at B, R and I:
    - in Euclidean geometry ∠E is a right angle and BRIE is a rectangle;
    - in Lobachevskian geometry ∠E is acute;
    - BRIE cannot be a Saccheri quadrilateral, because a Saccheri quadrilateral's summit angles are equal and acute, and here one of the would-be summit angles is right.
  - **True or false.**

    | Statement | Euclidean | Lobachevskian |
    | --- | --- | --- |
    | Congruent triangles are similar | true | true |
    | Similar triangles are congruent | false | true |

  - **Riemannian sums.** On a sphere, a large triangle such as the one with three right angles (270°) shows why sums above 180° are plausible. The sums run from just above 180° up to, but not reaching, 540°.

---

## 4. Shared widgets needed

These parts are used by two or more Chapter 16 lessons and do not exist in shared code yet. They live in one new file, `lessons/shared/src/ch16.js`, exposing one global, `window.CH16`.

Shared code today draws only flat figures. Nothing in it:
- projects a sphere or splits a curve into its near and far halves;
- draws a segment bowed by a set amount;
- builds a biperpendicular quadrilateral or the midsegment construction;
- lays out a comparison table.

| Part | Used by |
| --- | --- |
| Pure helpers: sphere math (`v3`, `ll`, `toLL`, `arc`, `slerp`, `mid`, `pole`, `meet`, `turn`, `circleBasis`, `greatPt`, `smallPt`, `angle`, `sum`, `excess`, `view`) | 16-1, 16-3, 16-4 |
| Pure helpers: bowed segments (`bowPts`, `bowAt`, `bowTangent`, `bowLen`, `bowTurn`) | 16-2, 16-3, 16-4 |
| `CH16.sphere` (a sphere in parallel view, with points, great and small circles, arcs, spherical polygons, angle marks, planes, tracks for `CH10.handle`, and spots) | 16-1 (all but `flat-recall`); 16-3 `riemann`, `sphere-sacch`; 16-4 `size` |
| `CH16.bow` (a segment drawn as a shallow arc) | 16-2 `three`, `teaser`; 16-3 (inside `quad` and `midfig`); 16-4 (inside `midfig`) |
| `CH16.quad` (a biperpendicular quadrilateral with a bowable summit) | 16-2 `biperp` … `euclid-right`, `nasir` … `teaser`; 16-3 `recall` … `th1-done`, `posts-resolve` |
| `CH16.midfig` (the triangle-and-Saccheri construction, in stages, with ∠1–∠6) | 16-3 `th2-q` … `th2-done`; 16-4 `th3-need` … `th3-done` |
| `CH16.table` (a HUD comparison table of geometries) | 16-1 `dictionary`, `agree`, `no-parallel`, `non-euclid`; 16-3 `table`; 16-4 `predictions`, `lob-q`, `th3-done`, `resolve`, `rules` |

### 4.1 File, global and loading

- `lessons/shared/src/ch16.js` is one IIFE, like `ch6.js` and `ch10.js`.
  - In the browser it sets `window.CH16`.
  - In Node (`typeof module !== 'undefined'`) it exports only the pure helpers of §4.3, for unit tests.
- Dependencies:
  - It depends on `E`, `W`, `KEY`, `AN`, `CH5` and `CH10`, all loaded before it by the shared build, and on no other chapter's file.
  - It reads `AN`, `CH5` and `CH10` only when a widget is made, never at load.
- Loading:
  - Each Chapter 16 lesson lists `"../shared/src/ch16.js"` first in its `lesson.config.json`, in both `scripts` and `guide.scripts`, the way Chapter 6 lessons load `ch6.js`.
  - `lessons/shared/build.mjs` is not changed.

### 4.2 Contract (every part)

- **Coordinates.**
  - A 3D point is `[x, y, z]` on or about the unit sphere: z up; at yaw 0, x to the right and y away from the viewer.
  - A world point is `[x, y]`, y up, as in every lesson.
  - Angles are degrees.
  - A point argument may be an array or a function returning one. Mobs built from function points re-read them every frame, as `CH10` does.
- **Latitude and longitude.**
  - `ll(lat, lon) = [cos lat · sin lon, −cos lat · cos lon, sin lat]`.
  - Latitude 90 is the top. Longitude 0 faces the viewer at yaw 0, and positive longitude is to the right.
- **Projection.** Orthographic, as §4.3 `view` defines.
  - Every mob a sphere draws is built from `sp.at(p3)` function points, so `setView` and `turnTo` re-project everything on the next frame.
  - A curve is sampled every 2° (at least 16 samples per arc) and split into runs by `front`. Near runs are drawn in their own color; far runs are drawn gray `#888888`, width 1.5, dash `'6 5'`.
  - A point on the far half is drawn as a gray ring 6 px wide, with a gray name.
- **Animation.**
  - Every method that animates returns an `E.Anim` (or `E.AnimGroup`) whose `finish()` sets the exact final state, even when it was never played (instant replay, rebuilds).
  - Every animated method has an instant twin, named in its entry.
- **Objects.** Every object has:
  - `mobs`;
  - `show({ runTime = 1, lag = 0.08 })` → Anim: strokes `Create`d, fills faded in after their outline, staggered with `LaggedStart`, quintic easing;
  - `hide({ runTime = 0.5 })` → Anim;
  - `set(style)`, instant;
  - `flash()` → Anim (`Indicate`);
  - `region(pad)` → `[x0, y0, x1, y1]` in world units;
  - `destroy()`.

  HUD objects (`table`) have `inset()` → `{ top | bottom }` px instead of `region`.
- **Colors.**
  - Colors are hex strings. Defaults: strokes and points white `#FFFFFF`; planes, axes and far runs gray `#888888`.
  - Lessons pass every quantity color (§2.3 roles).
  - Nothing in `CH16` ever defaults to guess yellow, truth blue, right green or wrong red, except `table.mark`, which draws the truth-blue frame.
  - Point names are white.
- **Drawing order** (z): planes 1; far runs 2; the sphere's outline 3; fills 4; near runs and flat strokes 6; angle marks 7; points 8; names and labels 9.
- **Labels and HUD text** accept `$…$` KaTeX and go through the lesson's tint list (`ctx.tint`).
- **Rebuilds.**
  - Widgets are made fresh by each beat's `run`.
  - What an explore must keep goes through `ctx.store` and is restored with the handle's `setDraft`, then `lock()`.
  - `quad`, `midfig` and `table` have instant setters (`set`, `setStage`, `setCell`) so a beat can rebuild the previous beat's end state with no animation.

### 4.3 Pure helpers (Node and browser; unit-tested)

All take and return plain arrays. 3D vectors need not be unit length unless stated; results on the sphere are unit length.

| Function | Returns | Test values (to 6 places unless exact) |
| --- | --- | --- |
| `v3.add(a, b)`, `v3.sub`, `v3.scale(a, k)`, `v3.dot`, `v3.cross`, `v3.len`, `v3.norm` | vector arithmetic | `v3.cross([1,0,0],[0,1,0])` = `[0,0,1]` |
| `ll(lat, lon)` | unit vector | `ll(0,0)` = `[0,−1,0]`; `ll(90,0)` = `[0,0,1]`; `ll(0,90)` = `[1,0,0]`; `ll(40,20)` = `[0.262003, −0.719846, 0.642788]` |
| `toLL(p)` | `[lat, lon]` (lon 0 at the poles) | `toLL([1,0,0])` = `[0, 90]`; `toLL([0,0,1])` = `[90, 0]` |
| `arc(a, b)` | the angle between a and b in radians: arc length on the unit sphere | `arc(ll(0,0), ll(0,90))` = 1.570796 |
| `slerp(a, b, t)` | the point a fraction t of the way along the short great-circle arc from a to b | `slerp(ll(0,0), ll(0,90), 0.5)` = `[0.707107, −0.707107, 0]` |
| `mid(a, b)` | `norm(a + b)`, the arc's midpoint (throws for polar points) | `mid(ll(0,0), ll(0,90))` = `ll(0,45)` |
| `pole(a, b)` | `norm(a × b)`: the pole of the great circle through a and b (throws when a, b are equal or polar, 1e-9) | `pole(ll(0,0), ll(0,90))` = `[0,0,1]` |
| `meet(n1, n2)` | `[p, −p]` with `p = norm(n1 × n2)`: the polar pair where the great circles with poles n1, n2 cross (throws for one circle) | `meet([0,0,1],[1,0,0])` = `[[0,1,0],[0,−1,0]]` |
| `turn(p, axis, deg)` | p turned deg about the axis (right-hand rule) | `turn([0,−1,0],[0,0,1],90)` = `[1,0,0]` |
| `circleBasis(n)` | `{ u, w }`: unit u ⊥ n and w = n × u; u = `norm(n × [0,0,1])`, or `[1,0,0]` when n ∥ z | `circleBasis([0,0,1])` = `{ u: [1,0,0], w: [0,1,0] }` |
| `greatPt(n, deg, zero)` | `cos deg · zero + sin deg · (n × zero)`, with zero a unit point on the circle (default: `norm` of `[0,−1,0]` projected into the circle's plane, or `circleBasis(n).u` when that is 0) | `greatPt([0,0,1], 90, ll(0,0))` = `[1,0,0]`; `greatPt([0,0,1], deg)` = `ll(0, deg)` |
| `smallPt(c, rad, deg, zero)` | the point at angular distance rad from c, in direction deg: `cos rad · c + sin rad · (cos deg · u + sin deg · (u × c))`, where u is the unit tangent at c toward zero (default `[0,0,1]`; when c is a pole, the tangent toward `ll(0,0)`); deg 0 points toward zero and deg 90 to its right as seen from outside | `smallPt(ll(0,0), 90, 0)` = `[0,0,1]`; `smallPt(ll(0,0), 90, 90)` = `[1,0,0]` |
| `angle(v, a, b)` | degrees between the great-circle arcs from v to a and from v to b (between their tangents at v) | `angle(ll(90,0), ll(0,−30), ll(0,30))` = 60; `angle(ll(0,−30), ll(90,0), ll(0,30))` = 90 |
| `sum(pts)` | the sum of a spherical polygon's angles (degrees) | `sum([ll(0,−30), ll(0,30), ll(90,0)])` = 240; `sum([ll(0,−45), ll(0,45), ll(90,0)])` = 270 |
| `excess(pts)` | `sum(pts) − 180 · (n − 2)` | the first triangle above: 60 |
| `view({ yaw, pitch, R, at })` | `{ project(p3) → [x, y], depth(p3), front(p3), unproject([x, y]) → p3 or null }` (below) | with `{ yaw 0, pitch 20, R 3, at [0,0] }`: `project([0,0,1])` = `[0, 2.819078]`; `depth([0,0,1])` = −0.342020; `project(ll(0,0))` = `[0, −1.026060]`; `project(ll(0,90))` = `[3, 0]`; with yaw 90, `project(ll(0,90))` = `[0, −1.026060]` |
| `bowPts(p, q, b, n = 48)` | n + 1 points on the circular arc from p to q whose middle sits `b · |pq|` to the left of p→q (b = 0: the segment) | `bowPts([−3,0],[3,0],0.08)[24]` = `[0, 0.48]` |
| `bowAt(p, q, b, t)` | the point a fraction t of the arc length along it | `bowAt([−3,0],[3,0],0.08,0.5)` = `[0, 0.48]` |
| `bowTangent(p, q, b, end)` | the unit tangent at end `'p'` or `'q'`, pointing into the arc | `bowTangent([−3,0],[3,0],0.08,'p')` = `[0.950062, 0.312008]` |
| `bowTurn(b)` | `2 · atan(2b)`: degrees between the chord and the tangent at either end | `bowTurn(0.08)` = 18.180554; `bowTurn(0.06)` = 13.685547; `bowTurn(0)` = 0 |
| `bowLen(p, q, b)` | the arc length, `L · θ / sin θ` with θ = `bowTurn(b)` in radians (L when b = 0) | `bowLen([−3,0],[3,0],0.08)` = 6.101881; with L = 6.3 and b = 0.06: 6.360307 |

**`view` in full.** With c = cos yaw, s = sin yaw, cp = cos pitch, sp = sin pitch:
- `x1 = c·x + s·y`; `y1 = −s·x + c·y`; `z1 = z`.
- Screen: `sx = x1`; `sy = sp·y1 + cp·z1`.
- `depth = cp·y1 − sp·z1`.
- `project = [at[0] + R·sx, at[1] + R·sy]`, and `front(p) = depth(p) < 0` for a point on the sphere.
- `unproject(w)` returns null outside the disk. Otherwise it takes `depth = −√(1 − sx² − sy²)`, `y1 = sp·sy + cp·depth`, `z1 = cp·sy − sp·depth`, and undoes the yaw: `x = c·x1 − s·y1`, `y = s·x1 + c·y1`.

So "yaw" is the longitude that faces the viewer, and a positive pitch looks from above.

### 4.4 `CH16.sphere(scene, opts)`: a sphere in parallel view

`CH16.sphere(scene, { at [0, 0], R 3, yaw 0, pitch 20, outline true, color '#FFFFFF' })` → `sp`.

**View**
- `sp.view()` returns the current `CH16.view` object.
- `sp.at(p3)` → a function point (world), re-projected every frame.
- `sp.front(p3)` → boolean.
- `sp.setView({ yaw, pitch })` (instant); `sp.turnTo({ yaw, pitch }, { runTime 1.2 })` → Anim.
- `sp.region(pad = 0.4)` → the outline's square plus pad. It is the same in every view, so the frame never jumps during a turn.
- `sp.outline`: the outline circle (white, z 3), drawn by `sp.show()`.

**Things on the sphere.** Each takes an id, returns an object with the common methods of §4.2, and is redrawn every frame from function points.
- `sp.point(id, p3, { name, color, labelDir 'auto' | deg, dot true })` → `{ p3(), set(p3), moveTo(p3, { runTime 1 }) → Anim }`.
  - `moveTo` slides along the great-circle arc.
  - `'auto'` places the name outward from the sphere's center on screen.
- `sp.great(id, n | [a, b], { color, width 2, zero, from −180, to 180 })` → `{ pole(), setPole(n), setRange(from, to), sweep({ runTime 1, from }) → Anim }`.
  - It is the great circle with pole n, or the one through a and b (pole `CH16.pole(a, b)`).
  - The range is in `greatPt` degrees.
  - `sweep` draws it on in the order of its parameter.
- `sp.small(id, c, rad, { color, width 2 })` → `{ set(c, rad), to(rad, { runTime 1 }) → Anim }`: the circle at angular radius rad about c.
- `sp.arc(id, a, b, { color, width 2, long false })` → `{ set(a, b), len() }`: the great-circle arc from a to b, the short way unless `long`. `len()` is in world units (R · `arc`).
- `sp.poly(id, pts, { color, fill null, fillOpacity 0.15, names null })` → `{ set(pts), angle(i), sum(), mark(i, o) }`.
  - It is a spherical polygon with arc sides.
  - `angle(i)` and `sum()` are in degrees (§4.3).
  - `mark(i, { color, label, right 'auto', radius 0.35 })` → a mark object (below) at vertex i.
- `sp.angle(id, v, a, b, { color, label, right 'auto', radius 0.35 })` → `{ value(), set(v, a, b) }`: an angle mark at v between the arcs toward a and b.
  - It is drawn in the tangent plane at v and projected.
  - `radius` is in world units on screen.
  - `right: 'auto'` draws a square mark when `|value − 90| < 0.5`.
  - The label sits on the bisector.
  - Hidden while v is on the far half.
- `sp.plane(id, n, d, { color '#888888', opacity 0.1, size 4.2, cut true, cutColor })` → `{ d(), set(d), to(d, { runTime 1 }) → Anim, cutRadius() }`.
  - It is the plane ⊥ n at signed distance d (sphere radii) from O.
  - It is drawn as the projected square of half-size `size` (world units) centered on `d·n`, filled 0.1, with a gray edge.
  - With `cut`, the circle where it meets the sphere is drawn in `cutColor` (default the plane's color).
  - `cutRadius()` is in world units: `R·√(1 − d²)`, or 0 when `|d| ≥ 1`.
- `sp.axis(id, n, { color '#888888', dash true, extend 1.15 })`: the diameter through ±n, extended by `extend`. The part inside the sphere and behind O is dashed.
- `sp.seg3(id, a, b, { color, dash })`: a straight 3D segment (a radius, the line through two polar points).
- `sp.label(id, p3, tex, { dir 'auto' | deg, size 20, color })`.

**Tracks and spots**
- `sp.onGreat(n, { zero, from, to, snapDeg })` and `sp.onSmall(c, rad, { zero, from, to, snapDeg })` return projections in the `CH10` contract: `proj(p)` → the world point of the track nearest p on screen. Each also has:
  - `param(p)`: degrees, as `greatPt` / `smallPt`;
  - `at(param)`, `tangent(p)` (unit, toward a larger param) and `away(p)` (outward from the sphere's center);
  - `snapWorld()`;
  - `p3(param)` → the 3D point.

  The nearest point is searched over 1° samples in `[from, to]` that are on the near half, then refined. A handle on a track keeps its param through `turnTo`.
- `sp.spot(id, p3)`: an invisible 8 px DOM marker with `data-spot="<id>"` and `aria-hidden`, kept at the projected point every frame, for the walkthrough's `h.dragSel`.
- `sp.show()`, `sp.hide()`, `sp.destroy()` act on everything the sphere made.

### 4.5 `CH16.bow(scene, p, q, opts)`: a segment drawn as a shallow arc

`CH16.bow(scene, p, q, { bow 0, color '#FFFFFF', width 2, dash null, label '', ticks 0, z 6 })` → `{ mobs, pts(), len(), at(t), mid(), tangent(end), tip(end, d = 0.4), turn(), setBow(b), toBow(b, { runTime 1.2 }) → Anim, show, hide, flash, set, region, destroy }`.

- A positive bow bulges to the left of p→q (§4.3). p, q and bow may be functions.
- `at(t)` and `mid()` return function points.
- `tip(end, d)` returns a function point d world units along the arc from that end, so `AN.arc` can mark an angle against the curved side.
- `turn()` = `CH16.bowTurn(bow)`.
- `ticks` draws n equal-ticks at the arc's middle, square to the arc.

### 4.6 `CH16.quad(scene, opts)`: a biperpendicular quadrilateral

`CH16.quad(scene, opts)` takes:
- `A`, `B`: the base, from role A to role B. The legs rise on the left of A→B.
- `hA 3`, `hB 3`: the leg lengths AD and BC.
- `bow 0`: the summit DC's bow. Positive bows toward the base (acute summit angles); negative bows away (obtuse).
- `names { A: 'A', B: 'B', C: 'C', D: 'D' }`.
- `colors { base, summit, legA, legB, angleD, angleC }`.
- `rights true`, `legTicks 'auto'`, `measures null`, `z 5`.

`A`, `B`, `hA`, `hB` and `bow` may be numbers, points or functions.

It returns `{ mobs, p(id), angle(id), baseLen(), legLen(id), summitLen(), set(o), to(o, { runTime 1.2 }) → Anim, mid(), midline(o), mark(id, o), point(id, p, o), seg(id, p, q, o), ticks(sideId, n), shade(color, o), side(id), show({ runTime 1, lag 0.15 }), hide, flash, region(pad = 0.6), destroy }`.

- **Roles.**
  - Method ids are the four roles 'A', 'B', 'C', 'D' (D above A, C above B), whatever `names` shows. 16.2's Nasir Eddin figure maps roles A, B, C, D to the names B, D, C, A; 16.3's posts map them to B, A, D, C.
  - `names` takes KaTeX, and '' hides a name.
- **Drawing.**
  - The summit is a `CH16.bow` from D to C.
  - `rights` draws right-angle marks at A and B.
  - `legTicks: 'auto'` puts one tick on each leg while `|hA − hB| < 1e-9`.
- **Angles.**
  - `angle('C' | 'D')` is the interior summit angle in degrees, measured against the summit's tangent. With hA = hB and bow b, it is `90 − bowTurn(b)`.
  - `angle('A' | 'B')` is 90.
  - With `measures: 'measure'`, the summit angles carry their rounded degrees ("104°"); with `'kind'`, they carry the words "acute", "right" or "obtuse" (right when within 0.5°).
- **Changes.** `set({ hA, hB, bow })` is instant; `to(...)` is its animated twin.
- **Midpoints.**
  - `mid()` → `{ M, N }`: function points at the base's midpoint and the summit arc's middle.
  - `midline({ color, rights true })` → a `CH5.seg`-like object for MN, with right-angle marks at M and N.
- **Marks and extras.**
  - `mark(id, { color, label, right 'auto', radius })` → an `AN.arc` at a vertex. It is made once; later calls restyle it.
  - `point(id, p, { name, labelDir })` adds a point; `seg(id, p, q, { color, dash, ticks })` adds a `CH5.seg` (diagonals, DE, gray helpers); `ticks(sideId, n)` puts n ticks on 'AB', 'BC', 'CD' or 'DA'.
  - `shade(color | null, { opacity 0.15, half null | 'left' | 'right' })` fills the quadrilateral, or the half on one side of MN.
  - `side(id)` → the mob of a side.

### 4.7 `CH16.midfig(scene, opts)`: the triangle-and-Saccheri construction

`CH16.midfig(scene, { A, B, C, bow 0, names true, colors { de, bc, fh, ag, legs }, z 5 })` → `{ mobs, p(id), stage(name, { runTime 0.8 }) → Anim, setStage(name), angle(n, o), summitAngle(id, o), tri(ids, o), seg(id), ticks(id, n), flash(ids), show, hide, region(pad = 0.6), destroy }`.

- **Points.** BC is a `CH16.bow`, bowed toward A by `bow`; every other side is straight.
  - D and E are the midpoints of AB and AC.
  - G is the foot of the perpendicular from A to line DE.
  - F = 2D − G and H = 2E − G.
  - `p(id)` returns a function point for 'A' … 'H'.
- **Stages,** in order (each with its own strokes):
  - `'tri'`: △ABC.
  - `'mid'`: D, E, DE and the midpoint ticks.
  - `'foot'`: G, AG and the right-angle mark at G.
  - `'ends'`: line DE extended gray to F and H; F and H; ticks DF = DG and EH = EG.
  - `'legs'`: BF and CH.
  - `'quad'`: right-angle marks at F and H; FH and BC restyled to `colors.fh` and `colors.bc`.

  `stage(name)` draws that stage on. `setStage(name)` shows every stage up to and including it, instantly.
- **Angles** as the source numbers them: `angle(n, { color, label (default n), right 'auto', radius })` → an `AN.arc` for:
  - 1 = ∠FBD, 2 = ∠ABC, 3 = ∠ACB;
  - 4 = ∠ECH, 5 = ∠GAD, 6 = ∠GAE.

  At B and C the side BC's arc tangent is used (`bow.tip`). `summitAngle('B' | 'C', o)` marks ∠FBC or ∠HCB.
- **Highlights and pieces.**
  - `tri(['A', 'D', 'G'], { fill, opacity 0.15 })` → a highlight triangle for congruence flashes.
  - `seg('DE')` (or any drawn pair) → its mob.
  - `ticks(id, n)` adds ticks.
  - `flash(ids)` flashes segments or points.
- `region` covers every stage, so the frame does not move as the figure grows.

### 4.8 `CH16.table(scene, opts)`: a HUD comparison table

`CH16.table(scene, { cols: [string], rows: [{ id, label, cells: [tex | null] }], place 'auto' | 'bottom' | 'top' | 'full', size 18, width null, offset { top, bottom, x } })` returns `{ show({ runTime 0.8, lag 0.1 }) → Anim, hide(), addRow(row, { runTime 0.6 }) → Anim, fill(rowId, col, tex, { color, runTime 0.6 }) → Anim, setCell(rowId, col, tex, { color }), cell(rowId, col), mark(rowId, col), unmark(rowId, col), strike(rowId, col, { runTime 0.6 }) → Anim, flash(rowId) → Anim, shrink() → Anim, grow() → Anim, rows(), inset(), rect(), mobs, destroy() }`.

- **Look.**
  - A gray frame, gray column rules, white headers, gray row labels and white cells.
  - A `null` cell shows a gray "?".
  - Cells hold KaTeX and at most 24 characters; row labels at most 44.
- **Place.**
  - `'auto'`: under the figure, above the caption, on stages at least 700 px wide; `'full'` (centered, in place of the figure) on narrower stages.
  - On stages under 500 px wide, each row's label sits on its own line above its cells.
  - Two or three columns.
- **Building.**
  - `show` draws the frame, then the headers, then the rows in turn.
  - `addRow` opens a new row, and the rows below make room.
  - `fill` fades the old cell and writes the new one; `setCell` is its instant twin.
- **Marking.**
  - `mark` draws the truth-blue frame around a cell; `unmark` removes it.
  - `strike` draws a gray line across a cell.
- **Size and space.**
  - `shrink()` makes the table small and gray in the top-left corner; `grow()` brings it back.
  - `inset()` → `{ top | bottom }` px of stage it takes, for `ctx.frame`.

### 4.9 Reused as they are (no new code)

- `CH10.handle`: every dragged point. On the sphere it is given `project` set to an `sp.onGreat` or `sp.onSmall` projection; on flat figures, a `CH10.onSegment`.
- `CH10.readout`: live values. Its `value` functions read `CH16` getters, such as `poly.sum()`, `quad.angle('D')` or `arc.len()`.
- `CH10.eqs`: `add`, `note`, `replace` for every TransformMatchingTex step, `merge`, and `extra` for symbols that fly in.
- `CH10.card` (every named statement), `CH10.poly` (flat triangles and quadrilaterals), `CH10.onSegment`.
- `CH8.list` (every takeaway) and `W.options` (every multiple-choice guess, with `markWrong` on the your turns).
- `CH5.seg` (flat segments with ticks) and `AN.arc` (flat angle marks; it takes points or function points).

Kept lesson-local (one lesson each), in each lesson's `src/figures.js`, built from the parts above or from plain `E` mobs:
- **16-1:** the explorer stand-in and his walker; the flat sketch for the Parallel Postulate; the closed book of the teaser.
- **16-2:** the timeline and Saccheri's book; Nasir Eddin's lines ℓ and m (a `CH16.quad` plus two `CH5.seg`s).
- **16-3:** the stand-in house and its slanted posts; △BRI and △LNE.
- **16-4:** the mountain triangle and the stars; the corollary's quadrilateral; the broken-facts triangles; △EDA; the similar triangles and their copy; Ollie's semicircle; the grid of the teaser.

### 4.10 Tests

`lessons/shared/test/ch16.test.mjs` (Node) checks:
- every test value in §4.3;
- that `ll` and `toLL` invert each other on 50 random points (1e-9, away from the poles);
- that `view.unproject` inverts `project` on 50 random near-half points (1e-9);
- that `angle` is symmetric in a and b;
- that `sum` of an equilateral triangle about `ll(20, 0)` with vertices at angular distance 30° is 202.140405, and at 3° is 180.204216;
- that `bowAt(p, q, b, 0)` is p and `bowAt(p, q, b, 1)` is q;
- that `bowLen` grows with |b| and equals `|pq|` at b = 0.

Browser checks in the same file, the way `ch6.test.mjs` does them:
- **Sphere.**
  - After `sp.turnTo({ yaw: 30, pitch: 35 }).finish()`, every `sp.at(p3)()` equals `CH16.view({ yaw: 30, pitch: 35, R, at }).project(p3)`.
  - `sp.region(0.4)` is the same before and after the turn.
  - `sp.great('l', [0, 0, 1])` at pitch 20 draws its near run through `ll(0, 0)` and its far run through `ll(0, 180)`.
  - A `CH10.handle` on `sp.onGreat([0, 0, 1], { from: -20, to: 50 })` set to param 45 keeps `p3(45)` = `ll(0, 45)` through `turnTo(...).finish()`.
  - `sp.onSmall(ll(40, 20), 50).p3(0)` is 50° from `ll(40, 20)` toward the top.
  - `sp.poly` on `[ll(0, −30), ll(0, 30), ll(90, 0)]` gives `sum()` = 240, and its marks at A and B are squares.
  - `sp.plane('p', [0, 0, 1], 0).to(0.6).finish()` gives `cutRadius()` = 2.4 (R 3).
  - On the sphere-quadrilateral of 16.3 at h = 30, `angle` at D is 106.102114 and the summit arc's `len()` is 2.686994.
- **Bow and quadrilateral.**
  - `CH16.quad` with A (−3, −1.5), B (3, −1.5), legs 3 and bow 0.08 gives `angle('D')` = 71.819446 and `summitLen()` = 6.101881.
  - With hB 4.5 and bow 0, `angle('D')` = 104.036243 and `angle('C')` = 75.963757.
  - `to({ bow: -0.08 }).finish()` equals `set({ bow: -0.08 })` point for point.
- **Midsegment figure.** `CH16.midfig` with the 16.3 World gives `p('G')` = (0, 0.5), `p('F')` = (−3.5, 0.5) and `p('H')` = (2.8, 0.5). `setStage('quad')` equals the five `stage(...)` Anims finished in order.
- **Table.**
  - `fill(...).finish()` equals `setCell(...)`.
  - A 3-column, 3-row table, a `CH10.readout` of two rows and `W.options` together fit at 360×740 and at 1093×530 without overflow.
- Every `sp.spot` has `data-spot`.

---

## 5. Decisions

Each open question, decided with the most faithful default.

- **D1 Statement names.**
  - The source numbers its theorems. We name each by what it says (the table in §2.2):
    - Saccheri Summit Angles Theorem, Saccheri Midline Theorem;
    - Unequal Legs Theorem, Unequal Summit Angles Theorem;
    - Lobachevskian Postulate;
    - Lobachevskian Summit Theorem, Lobachevskian Midsegment Theorem, Lobachevskian Angle Sum Theorem;
    - Lobachevskian Quadrilateral Corollary, Lobachevskian Similarity Theorem.
  - Each name is given once, where the statement first appears, and used unchanged afterward.
  - Definitions get a card only where §2.2 lists one.
- **D2 Artwork, photographs and real people.**
  - Never redrawn.
    - The explorer cartoon (16.1) and the cartoon of houses on posts (16.3) get stand-ins of our own, with a gray line naming the original: "Standing in for a cartoon of …". The copy shows no artist for either, so none is named.
    - The photograph of Albert Einstein and the observatory photograph near the start of 16.4 are not used; the text needs neither. Einstein is named in words (16.4 `stars`).
    - The print in the chapter review is not used.
  - No portraits of Saccheri, Lobachevsky, Riemann or Gauss.
  - Named on screen: Euclid, Girolamo Saccheri, Nasir Eddin, Genghis Khan, Gauss, Bolyai, Lobachevsky, Riemann, Einstein and Obtuse Ollie (the people the source names in these lessons). The mountains' names stay in the teacher's guide.
- **D3 Held guesses.** Every lesson's hook question is held, by the Chapter 3 pattern (§2.1). 16.4 holds two (`lob-q`, judged by the proof; `gauss-q`, judged at the end), because its opening asks both what Lobachevskian geometry predicts and what Gauss found.
- **D4 Length.** Designed beats: 34, 32, 33 and 31, each within 27–40.
  - Each trick adds at most 3 beats: need, idea, and at most one setup.
  - No practice is added to pad a lesson; every guess is the source's own question or a step of its proofs.
- **D5 Great circles (16.1).**
  - The page that defines great circles is lost. We define a great circle as the course glossary does: the circle where the sphere meets a plane through its center.
  - We show it as the path of a walk straight ahead, which is the expedition of the cartoon.
- **D6 Polar points count as one point.**
  - This follows the source's agreement (brief:71–78) and its dictionary, where a point of sphere geometry is "a pair of polar points" (brief:152).
  - With it, two points determine one line, and two lines meet in one point (a polar pair). The `spin` readout says "1 polar pair".
- **D7 Sphere geometry is two-dimensional.** All points and lines lie in one "plane", the sphere's surface, as the exercises assume (brief:116–120). No line leaves the surface.
- **D8 Lost figures in 16.1.** They are rebuilt only from what their exercises state:
  - two lines crossing at right angles (m along longitude 0);
  - the pole P of ℓ with A and B on ℓ and X beyond B (A at longitude −30, B at 30, X at 60, so ∠P = 60°);
  - three collinear points on ℓ.
- **D9 One-sentence reasons in 16.1.**
  - The source states without reasons that one line passes through two non-polar points, and that every two great circles meet. Our first-timer rule asks for a reason after every rule, so each gets one caption built from the course's own postulates: three points determine a plane, and the Intersecting Planes Postulate.
  - These are reasons, not new theorems: no card, no proof steps.
- **D10 The shortest route (16.1 `straightest`).** That a great circle's route is the shorter one is shown by one measurement (4.35 against 4.81), not proved. It is the only claim the lost page must have made that we show.
- **D11 Confession in 16.1.**
  - `confess` takes back the reason given in `two-pts-q`: A, B and O fix one plane only when they are not on one line.
  - The case is repaired by the source's own agreement (D6). This is a genuine retraction, so the lesson confesses.
- **D12 `sum-drag` is clamped below a right angle.** ∡P stays between 10° and 80°, so the explore does not show three right angles before the your turn asks about them.
- **D13 Order of the four theorems in 16.2.**
  - The source states them as summit angles, midline, unequal legs, then unequal summit angles. Its exercises prove them in the order summit angles, unequal legs, unequal summit angles, midline.
  - We keep the statement order, and prove each right after it is stated. The Unequal Summit Angles Theorem comes after the proof of the Unequal Legs Theorem, because its indirect proof uses that theorem's cases.
  - Its indirect proof is the source's three cases, given in one caption.
- **D14 Nasir Eddin's figure (16.2).**
  - The figure is lost. The text gives two lines ℓ and m, perpendiculars from points of ℓ to m, ∠1 and ∠3 acute, and ∠2 and ∠4 obtuse.
  - We put ℓ above m, with perpendiculars AB and CD (A and C on ℓ), and ∠1 and ∠3 on the same side (the right) of their perpendiculars. This is the reading in which the question has an answer.
  - Then ABDC is biperpendicular with base BD and summit angles ∠1 (at A) and ∠4 (at C), so AB > CD.
- **D15 Measures in 16.2.**
  - The unequal-legs figure is drawn in Euclidean geometry, so its two summit angles always add to 180° there.
  - The readouts are measurements of the drawing, and no caption claims anything about their sum.
  - Numbers appear only where the drawing is honest (straight segments). No Lobachevskian figure carries a measured angle or length (D21).
- **D16 Saccheri's book title.** "Euclid Freed of Every Flaw" is shown in English, as the source gives it, on the stand-in book. The guide adds the Latin title.
- **D17 The three cases appear before the confession.**
  - 16.2 `three` and `teaser` show the bowed summits labeled "acute?" and "obtuse?", as pictures of what is being asked.
  - 16.3 confesses that the bend is only a drawing (D21) right after the acute case becomes a postulate.
- **D18 The Unequal Summit Angles Theorem in 16.3.** `th1-angles` uses it on CNMB with base MN, as the source's proof does (its leg across from the larger angle is the longer one).
- **D19 "More than one parallel" (16.3, 16.4).**
  - The source says that in Lobachevskian geometry a point off a line has "not exactly one" parallel through it, while sphere geometry has none.
  - The captions and the table say "more than one", the only reading left once "none" belongs to Riemannian geometry. No figure shows several parallels (NOT IN THE BOOK).
- **D20 The lost table (16.3) and its growth (16.4).** The columns are Euclidean, Lobachevskian and Riemannian. The rows are only the statements the text makes:
  - parallels through a point off a line: exactly one, more than one, none;
  - summit angles of a Saccheri quadrilateral: right, acute, obtuse;
  - in 16.4, from its opening text, the angle sum of a triangle: 180°, less than 180°, more than 180°.

  The caption keeps the source's point that either statement in a column can be proved from the other.
- **D21 How Lobachevskian figures are drawn.**
  - Flat paper is Euclidean. To show acute summit angles, a Saccheri quadrilateral's summit is drawn as a shallow arc bowed toward its base: bow +0.08 of its length, summit angles about 72°.
  - In the midsegment figure, BC is bowed 0.06 toward A.
  - All other segments are straight, and no Lobachevskian figure shows a measured angle or length. The summit angles are labeled "acute", in words.
  - △BRI and △LNE are drawn straight with their given side lengths as labels only.
  - 16.3 `confess` says plainly that the bend is only a drawing.
- **D22 Riemann in three beats (16.3).** The source's one paragraph holds three ideas, so it becomes three beats (`riemann`, `riemann2`, `riemann3`):
  - no parallels on a sphere, which clashes with earlier theorems;
  - why that is the obtuse case Saccheri ruled out;
  - Riemann's change of distance and betweenness.
- **D23 The sphere's Saccheri quadrilateral (16.3 `sphere-sacch`).**
  - The figure is lost. We rebuild it with its base on ℓ (longitudes −30 to 30) and its legs along meridians to latitude h.
  - We measure its summit angles (obtuse) and its summit (shorter than the base), the two things the exercise asks about.
- **D24 The posts (16.3).**
  - Upright posts with AD = BC would make ABCD a Saccheri quadrilateral with base AB.
  - Its summit DC is longer than AB only in Lobachevskian geometry: equal in Euclidean (16.2 `euclid-right`), shorter on a sphere (`sphere-sacch`).
  - So the answer to the hook is "it depends on the geometry".
- **D25 The prediction is asked before it is told (16.4).** The source states the Lobachevskian angle sum at the start. We ask for it (`lob-q`), hold the guess, and reveal it with the proof (`th3-done`), so the answer is never given away before it is asked.
- **D26 Seconds of angle (16.4 `seconds`).** "A few seconds" is recalled in one clause (a second is a sixtieth of a minute, a minute a sixtieth of a degree), from the lesson on measuring angles.
- **D27 The similarity figure (16.4).**
  - The figure is rebuilt from the proof's steps: G on ED with EG = BA, H on EF with EH = BC, and GH drawn.
  - ∠1 = ∠EGH, ∠2 = ∠EHG, ∠3 = ∠DGH, ∠4 = ∠FHG, read from "∠1 + ∠3 = 180°" and "∠2 + ∠4 = 180°".
  - It is drawn in Euclidean proportion (GH ∥ DF on screen), with no measures.
- **D28 "Smaller is closer to 180°" (16.4 `size`).**
  - The source says this of both non-Euclidean geometries. We show it live on the sphere only, the model the course already has, and state the Lobachevskian half in words.
  - A model of Lobachevskian geometry is NOT IN THE BOOK.
- **D29 Numbers we chose.**
  - Coordinates, view angles, bows, the Gauss triangle's on-screen proportions (sides in the ratio of about 110 : 85 : 60 km, labeled "≈ 110 km" and "≈ 60 km"), and the scale of △BRI (half size) are ours. Each is listed in its lesson's *World*.
  - The source's numbers are kept as given: 1733; two thousand years; 1889; 8, 10, 12; 60 to 110 km; a few seconds.
- **D30 The last teaser (16.4).** It points to Chapter 17 with a plain grid and one point named by two numbers. There is no scene, and no promise of a particular example.
- **D31 Exercises not used.**
  - Their figures are lost or incomplete, or they repeat an idea already shown. Each becomes a guide follow-up with answers where its question is complete:
    - 16.1: the rectangle on a sphere and Einstein's universe;
    - 16.2: DEIG;
    - 16.3: FRIL (only its figure-free statements), DAWC and the sphere's midsegment;
    - 16.4: BRIE, the true–false set, and the Riemannian sums.
  - Unused because their figures are lost: LAOU and the MD/ET questions (16.2), and GUA and DOGA (16.4).
- **D32 Option ids and wrong actions.** Each guess's wrong walkthrough action is its most tempting wrong answer, the one its after-caption explains first.
- **D33 Caption budgets.** Every learn caption here is at most about 150 characters and every teach line at most about 55, counted as rendered. The builder runs the caption-fit tests at all four sizes and splits a beat rather than cut a reason.
- **D34 Tints that would give an answer away are held back.**
  - In `nasir` / `your-turn` (16.2), `th3-pick` and `your-turn` (16.4), the angles or segments concerned are white until the reveal, and the tint list is cleared.
  - Where a caption would need more than 3 tinted symbols, one is named by its place instead ("the angle at C").
- **D35 Loading.** `ch16.js` is listed per lesson in `lesson.config.json`, like `ch6.js`. `build.mjs` is not touched, so no other chapter's build changes.
- **D36 No dependence on another chapter's 3D code.**
  - Chapter 15's planned `CH15.space` lives in another chapter's work and is not in this checkout's shared code.
  - `CH16.sphere` carries only the small sphere view this chapter needs: an orthographic sphere and curves on it. It has no solids, orbit or slicer.
- **D37 "Line" on a sphere.**
  - Captions put "line" in quotes until the dictionary beat (16.1 `dictionary`) names sphere geometry. After that, "line" on a sphere means a great circle.
  - The hook (`hook-q`) says "straight paths", because lines on a sphere are not yet defined there.
- **D38 One P in 16.1.** The source uses P for the point off ℓ and for the pole of ℓ. In `pole`, the point P slides up to the pole, so P keeps one meaning: a point off ℓ.
- **D39 Times.** 16.1 about 30 minutes, 16.2 about 30, 16.3 about 35 and 16.4 about 35, as each guide says.

---

## NOT IN THE BOOK (needs the owner's OK)

Teaching devices the source does not use. None is planned in or built; each would need the owner's OK.

- **16.1**
  - A string or rubber band stretched on a globe, or airline routes, to show that great circles are the shortest paths. The plan shows one measurement only (D10).
  - A free drag-to-turn orbit of the globe. The plan turns the view only in set steps (`turnTo`).
  - Spherical excess and area: that a triangle's angle sum exceeds 180° in proportion to its area.
  - An animation of the astronaut in Einstein's spherical universe traveling straight and returning home.
- **16.2**
  - A live explore of the converse (dragging a summit angle and watching the legs).
  - A fuller proof of the Unequal Summit Angles Theorem than the source's three cases.
- **16.3**
  - A model of Lobachevskian geometry in which the summit really is straight: the Poincaré disk, the Beltrami–Klein disk, a saddle surface or pseudosphere, or M. C. Escher's *Circle Limit III*.
  - A figure showing several parallels to a line through one point.
  - An animated search for Saccheri's contradiction.
- **16.4**
  - Gauss's three mountains on a map, with their names.
  - A live Lobachevskian triangle shrinking toward 180° (it needs a model).
  - The area–defect law.
  - An animation of light bending near the sun.
