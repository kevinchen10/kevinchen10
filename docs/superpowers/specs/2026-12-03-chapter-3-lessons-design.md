# Chapter 3 lessons: design (rays and angles)

Date: 2026-12-03. Status: draft for the owner's review. Each decision is marked **owner** (the owner decided it) or **call** (Claude decided it; the owner can change it).

## 1. Scope

One lesson per lesson of the source's Chapter 3, in its order. Chapter 3 builds angles out of rays: rays and the kinds of angle pairs; measuring with a protractor; betweenness of rays and bisectors; complementary and supplementary angles; linear pairs and vertical angles; parallel and perpendicular lines. The chapter's summary and review and its algebra review are skipped. **(owner)**

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `03-1-rays-and-angles` | Rays and Angles | 1 + 13 |
| `03-2-the-protractor-postulate` | The Protractor Postulate | 1 + 13 |
| `03-3-betweenness-of-rays` | Betweenness of Rays | 1 + 12 |
| `03-4-complementary-and-supplementary-angles` | Complementary and Supplementary Angles | 1 + 12 |
| `03-5-linear-pairs-and-vertical-angles` | Linear Pairs and Vertical Angles | 1 + 13 |
| `03-6-parallel-and-perpendicular-lines` | Parallel and Perpendicular Lines | 1 + 12 |

**The sixth lesson (Q1).** The work order listed five lessons, ending with Linear Pairs and Vertical Angles and a teaser for Chapter 4. The source's Chapter 3 has a sixth lesson, Parallel and Perpendicular Lines, before its summary. The owner asked for Chapter 3 to be finished, so 03-6 is designed here too, 03-5's teaser points to it, and 03-6's teaser points to Chapter 4. If the owner wants five lessons, drop 03-6 and use the alternative teaser given in 03-5. **(call)**

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every drawing and sentence is new. Numbers we computed rather than read are marked where they are used (the plane's altitude in 03-2). Where a source scene cannot be drawn as it is (photographs, a comic strip, an artist's print, a printed page in Chinese) or is not legible in the text copy, section 5 lists it as a question for the owner, with the default the build uses until the owner answers. **(owner: stay with the source; call: the flags)**

Out of scope: code, commits, quotes (below), the chapter review.

## 2. Rules every Chapter 3 lesson shares

### 2.1 Structure **(owner)**

- **Beat 1 is always `Q.beat()`**, the shared opening quote. It is not designed here. `lessons/shared/quotes.json` has no Chapter 3 entries yet: the six keys (the folder names above) must be added before the build, and each entry's `ask`/`answer` should tie the quote to the lesson's hook (the laser to the Moon; the 3° landing; the time zones; the ramp onto the house; the page in Chinese; the impossible cube). Beat numbers below start at 2 and are the step numbers the teacher's guide prints.
- Each lesson opens with the source's everyday scene (**HOOK**), asks before telling (the learner's yellow guess stays on screen beside the blue truth), names an idea only after the learner has seen it, has one **CONFESSION** ("I have to confess"), one **YOUR TURN** whose tempting wrong answer gets its own caption, returns to the hook (**HOOK RESOLVED**) and ends on a **TEASER**.
- Continuous flow: no title cards, chapter cards or section headings inside a lesson. A teaser previews the next lesson's scene; only its teach line names the next lesson.
- Every beat carries `guide {learn, teach, ask, answer}` plus a `screen` line for the guide (the *Screen* text below, shortened). Guess beats also have after-reveal captions, set with `ctx.say(learn, teach)`; a beat with a second caption marks it *Learn (then)*. The guide prints the first caption.
- Three guesses are **held**: answered early, judged in the lesson's `resolve` (03-2 `how-high`, 03-3 `hard`, 03-6 `build`). The lesson keeps the guess in its state object `S` (`ctx.ask` returns the saved value on rebuild), and `resolve` rebuilds the widget with `setDraft(saved)`, `lock()`, then reveals.
- Files per lesson, as in Chapter 2: `lesson.config.json` (title = the lesson name only), `src/figures.js` (line art and the World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/`, plus `src/<topic>.js` for pure maths where noted (unit-tested).
- Notation **(call)**: an angle is ∠ABC (a pair of rays); its measure is ∡ABC (a number), as in the source. KaTeX: `\angle`, `\measuredangle`. Ray $\overrightarrow{AB}$, line $\overleftrightarrow{AB}$, segment $\overline{AB}$. Coordinates of rays are plain numbers (160); measures carry the degree sign (110°). The guide notes that many books write m∠ABC.

### 2.2 Colors **(owner: roles; call: quantity assignments)**

Fixed roles: background `#000000`; text, rays and line art `#FFFFFF`; muted `#888888` (protractor bands and their numbers, idle arcs and dots, stars, page text, refused or "?" marks); learner's guess `#FFFF00`; truth `#58C4DD`; right `#83C167` / wrong `#FC6255` only on the ✓ and ✗ marks.

Quantities (a quantity never changes color inside a lesson; across the chapter, ray coordinates are always teal):

| Color | 03-1 | 03-2 | 03-3 | 03-4 | 03-5 | 03-6 |
| --- | --- | --- | --- | --- | --- | --- |
| teal `#5CD0B3` | ∠CAT and its vertical partner ∠EAR (no coordinates in this lesson) | ray coordinates | ray coordinates | ray coordinates (protractor readings) | ray coordinates (one protractor reading) | — |
| gold `#F0AC5F` | ray AB (the beam that misses) | angle measures (arcs and their degrees, 3° and 15°) | the two smaller angles (∡REX, ∡XED; ∡AJD, ∡DJE; the bisector's halves) | the given angle (23°; ∡A = 42°; x) | one angle of each equal pair (∡AOD and ∡BOC; ∡1 and ∡3; ∡SOT and ∡YOR; ∡BOC in the linear pair) | edges perpendicular to DL |
| pink `#EE8FC6` | ray BA | — | the whole angle (∡RED, ∡AJE) | the supplement (157°; 2x) | their neighbors (the other pair) | edges neither parallel nor perpendicular to DL |
| periwinkle `#8C93F5` | ∠TAE and ∠RAC | the plane's altitude | the date line's ray | the complement (67°; ∡B = 48°) | — | edges and lines parallel to DL |
| lavender `#C08CE8` | the new words (ray, vertex, sides, angle, opposite rays, linear pair, vertical angles) | — | — | — | — | — |

Right-angle marks are white squares in every lesson.

### 2.3 Judging **(owner, as in the pilot and Chapters 1–2)**

- Every guess is a real tap or drag (each lesson's table lists the walkthrough actions). Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal: the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on the "your turn" beat** (`markWrong: true`).
- Directions set with `AN.rayGuess` are judged exactly (tolerance 0, snapped) unless the beat says "estimate" (then a tolerance is given and nothing is marked wrong). A truth given as a range (03-3 `inside`) is right anywhere strictly inside it.

### 2.4 Text budgets **(owner: limits; call: character counts)**

- Learn captions (after-reveal captions included): at most 2 lines at 1093 px and 3 at 360 px, so **at most 135 characters** (KaTeX counted as its rendered characters).
- Teach directions: one line at 1093 px, **at most 55 characters**; they say what to do or name what is on screen, never explain a concept. Readouts (coordinates, measures, "you / truth") still show in teaching mode: they are data.
- Option texts at most 40 characters, sorter cards at most 70.

### 2.5 Layout and devices **(owner: devices; call: details)**

- Windows laptop 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (options, sorter, proof table) return insets; each beat frames its world figure with them (`ctx.frame(region, { insets })`) so the subtitle band, side zones and widgets never cover the figure.
- Angle figures are world figures (`AN.*`, §4). A protractor on a stage under 700 px wide labels every 30° and ticks every 5°; arcs and their labels are sized in px, so they stay legible when the camera zooms out.
- `check.config.mjs` `figure` is the beat's world region (given with each lesson as *World*) while a world figure is on stage, else `null`.
- Teaching mode scales labels, dots, arcs and widgets by 1.25 (`scene.uiScale`); every widget in §4 honors it.

### 2.6 Drawings and words **(owner)**

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`. No copy of the source's photographs (the Earth and Moon, the 1902 car, the crate), its comic strip, the artist's print or the printed Chinese page: each is redrawn as new line art, and the Chinese page is re-set in our own wording (Q4).
- The source, its author, its title, page numbers, exercise numbers and theorem numbers never appear on screen, in the guide, in file names or in code comments. The source's named characters (two students named after kinds of angle; an inventor of a joke angle relation) are not used: their questions are asked by "a friend" or asked plainly.
- No proofs beyond what the source lesson itself does: 03-3 proves the Betweenness of Rays Theorem (one case in the text, the other "similar", shown in the confession) and only states the Angle Bisector Theorem; 03-4 gives the two short proofs about complements and supplements; 03-5 gives the source's arguments for linear pairs and vertical angles; 03-6 the argument that perpendicular lines form four right angles. Anything further is in the guide's "Background for the teacher" only.

## 3. The lessons

Beat format: **number. `id`** · kind · marker. *Screen* says what is on stage and how it animates. *Learn* is the subtitle (learning mode); *Teach* is the direction (teaching mode). *Ask* and *Answer* are for the teacher's guide. Guess beats add *Interaction* (widget, right and wrong walkthrough actions) and *After* (captions once the answer shows). Widget names refer to section 4 (`AN.*`) and to the shared widgets of Chapters 1–2 (`W.options`, `W.sorter`, `W.choice`, `W.proof`, `NL.line`, `h.dragSel`).

---

### 3.1 `03-1-rays-and-angles` — "Rays and Angles"

**Borrowed from the source.**
- Opening scene: the first photograph to show the Earth and the Moon together, taken in 1977 from a spacecraft more than seven million miles away. The Moon is about 240,000 miles away, a distance a Greek astronomer first worked out with geometry in the second century BC; today it is known at any moment to within a few inches, by bouncing a laser beam off a reflector astronauts left on the Moon in 1969. The beam from the Earth to the Moon is a model of a segment. Turned slowly away until it just misses the Moon and goes on into space forever, it is a model of a ray, which starts at A (the laser) and passes the Moon at B.
- The text: ray AB is A, B and every point X with A-X-B or A-B-X; its symbol names the endpoint first; an angle is a pair of rays with the same endpoint, the rays its sides and the endpoint its vertex; four ways to name an angle (∠BAC, ∠CAB, ∠A when no other angle shares the vertex, ∠1); opposite rays (AB and AC are opposite iff B-A-C); a linear pair (a common side, the other sides opposite rays); vertical angles (the sides of one are opposite rays to the sides of the other).
- Problems used: the vertex and sides of ∠TUB, from its name alone; U-R-N: what rays RU and RN are called, and whether they form an angle (they do, by the definition); lines CE and RT crossing at A (AC, AE opposite; AR, AT opposite): an angle that forms a linear pair with ∠CAT, whether ∠CAT and ∠EAR are vertical angles, and how many angles the figure shows; that one ray can have two names, and that two rays are not a linear pair (both in the guide's mistakes).
- Not used: the matching set, the two short proofs to complete, the figure of six segments (its layout is not legible), the ten-frogs puzzle (a follow-up in the guide).

**Colors.** Gold: ray AB. Pink: ray BA. Teal: ∠CAT and ∠EAR. Periwinkle: ∠TAE and ∠RAC. Lavender: each new word as it is named. White: the beam to the mirror, other rays, arcs in the naming beats. Grey: stars, coastlines, idle dots and arcs.

**Line art (figures.js).** The Earth (a circle with a few loose grey coastline curves); the Moon (a smaller circle with three or four crater rings); a tiny square reflector on the Moon's near edge; a laser (a short tube) at A; star dots; a small "not to scale" note in grey type.

**World.** Laser scene `[-9.5, -3, 11, 4.5]`: Earth center (−7, 0), radius 2; laser A (−5, 0); Moon center (3, 0), radius 2; mirror C (1, 0); ray AB at heading 14.48° (tangent to the Moon's top), touching it at B (2.5, 1.936) and running to the stage edge; ∡BAC ≈ 14.5° (never shown as a number; the scene is not to scale). Line `[-9, -1.6, 9, 1.6]`: line from (−8.6, 0) to (8.6, 0) with arrowheads; P (−7, 0), A (−4, 0), Q (−1, 0), B (2, 0), R (5, 0). TUB `[-4, -1, 4.5, 3.4]`: U (0, 0), T (−2.681, 2.25) (heading 140°), B (3.289, 1.197) (heading 20°). URN `[-5.5, -1.5, 5.5, 2.5]`: U (−4, 0), R (0, 0), N (4, 0). Crossing `[-5, -5, 5, 5]`: `AN.fan` at A (0, 0), rays of length 4.4 at headings C 200°, E 20°, T 75°, R 255°, named points 3.6 out: C (−3.383, −1.231), E (3.383, 1.231), T (0.932, 3.477), R (−0.932, −3.477); ∡CAT = ∡EAR = 125°, ∡TAE = ∡RAC = 55° (not shown); `fan.sectorPoint` taps 2 units out along each bisector: CAT (−1.475, 1.351), TAE (1.351, 1.475), EAR (1.475, −1.351), RAC (−1.351, −1.475).

**Beats.**

**2. `earth-moon`** · scene · HOOK
- Screen: star dots fade in; the Earth draws on at the left, the Moon at the right, the reflector at C, the laser dot A; "not to scale" in small grey type. A white pulse runs from A to C and back twice (`MoveAlong`); a white segment AC stays; "about 240,000 miles" writes under it.
- Learn: "Astronauts left a mirror on the Moon in 1969. A laser beam bounced off it measures the 240,000 miles to the Moon within inches."
- Teach: "A laser from the Earth to the Moon."
- Ask: The beam runs from the laser to the mirror. What figure from the last chapter is it?
- Answer: A line segment, with its endpoints at the laser and the mirror.

**3. `miss`** · guess
- Screen: the white beam AC stays; a second beam from A turns slowly upward from it until it just grazes the Moon's top edge at B, and stops; its far end runs off the stage behind a small grey "?". Option boxes.
- Learn: "Now turn the laser until its beam just misses the Moon. Where does this beam end? Tap your answer."
- Teach: "Tap where the beam ends."
- Interaction: `W.options` ids `moon` ("At the Moon"), `far` ("Somewhere far beyond"), `never` ("It never ends"). Right: `never`. Wrong: `moon`.
- After: the camera pulls back three times, faster each time; the gold beam keeps running past the Moon and off every frame; an arrowhead draws on its tip; A stays a solid dot. "ray" writes in lavender beside it.
  - Learn after (right): "Right: in our picture it starts at the laser and goes on forever in one direction. One endpoint, no end: a ray."
  - Learn after (other): "Nothing stops it: it starts at the laser and goes on past the Moon forever. One endpoint and no end: a ray."
  - Teach after: "The beam that missed: a ray."
- Ask: How is the beam that misses different from the beam that hits the mirror?
- Answer: The beam to the mirror is a segment, with two endpoints. The beam that misses has one endpoint and goes on forever in one direction: a ray.

**4. `off-ray`** · guess
- Screen: the scene fades to one white line with arrowheads at both ends (the line through A and B, laid flat); dots A and B on it, and three grey dots P (left of A), Q (between A and B), R (right of B), labeled.
- Learn: "Here is the whole line through A and B. Which point is not on the ray that starts at A and passes through B? Tap it."
- Teach: "Tap the point not on ray AB."
- Interaction: `W.choice` on the three dots (hit radius 22 px × uiScale). Right: `tapWorld([-7, 0])` (P). Wrong: `tapWorld([5, 0])` (R).
- After: the gold ray draws from A through B to the right edge with its arrowhead; Q and R turn gold; P stays grey and is framed blue; ✓ if right.
  - Learn after (right): "Yes: P is behind the laser. The ray holds A, B, points between them like Q, and every point beyond B, like R."
  - Learn after (other): "R is on it: the ray runs past B forever. Only P, behind the laser, is off it. The ray holds Q and R."
  - Teach after: "Ray AB and the three points."
- Ask: Which of P, Q and R lie on ray AB?
- Answer: Q (between A and B) and R (beyond B). P is on line AB but behind A, so it is not on the ray.

**5. `definition`** · reveal
- Screen: "A-Q-B" writes in white under Q, "A-B-R" under R, "P-A-B" in grey under P. The definition writes beneath the figure; the symbol $\overrightarrow{AB}$ writes last, its arrow drawing on from A to B while the A flashes.
- Learn: "So ray AB is A, B, and every point X with A-X-B or A-B-X. We write it $\overrightarrow{AB}$, and the endpoint always comes first."
- Teach: "Ray AB, defined."
- Ask: Which points make up ray AB?
- Answer: A, B, every point X with A-X-B (between A and B) and every point X with A-B-X (beyond B).

**6. `ba`** · guess
- Screen: the gold ray AB stays; beside $\overrightarrow{AB}$ a white $\overrightarrow{BA}$ writes with a grey "?". Option boxes.
- Learn: "Is ray BA the same ray as ray AB? Tap your answer."
- Teach: "Tap: same ray, or different?"
- Interaction: `W.options` ids `same` ("The same ray"), `different` ("Different rays"). Right: `different`. Wrong: `same`.
- After: a pink ray draws from B leftward through A and P to the left edge, with its arrowhead there; between A and B the gold and pink run side by side (4 px apart); P turns pink; R stays gold only.
  - Learn after (right): "Different. Ray BA starts at B and runs the other way, through A and P, forever. P is on it; R isn't."
  - Learn after (other): "They share the piece from A to B, but ray BA starts at B and runs left forever, through P. Different rays."
  - Teach after: "Ray AB and ray BA."
- Ask: Are ray AB and ray BA the same? Name a point on one but not the other.
- Answer: No. P is on ray BA but not ray AB; R is on ray AB but not ray BA.

**7. `angle`** · reveal
- Screen: back to the Earth and the Moon with both beams from A: the white beam to the mirror, extended past C into ray AC (dashed where it passes behind the Moon), and the gold ray AB. The camera eases in on A. A white arc opens between the two rays; "vertex" writes (lavender) by A, "sides" by the rays, then "angle". The names write beside the figure one after another: ∠BAC, ∠CAB, ∠A; a small "1" appears inside the arc, then ∠1.
- Learn: "Two rays with the same endpoint form an angle. The rays are its sides; their shared endpoint, A, is its vertex."
- Learn (then): "Call it ∠BAC or ∠CAB, vertex in the middle. Or ∠A, if no other angle has vertex A. Or number it: ∠1."
- Teach: "Two beams from one laser."
- Ask: Name the angle between the two beams in four ways.
- Answer: ∠BAC, ∠CAB, ∠A, ∠1.

**8. `tub`** · guess
- Screen: the figure leaves; only "∠TUB" in large type at the center. Option boxes.
- Learn: "No picture this time, only a name: ∠TUB. Which point is its vertex? Tap it."
- Teach: "Tap the vertex of angle TUB."
- Interaction: `W.options` ids `T` ("T"), `U` ("U"), `B` ("B"). Right: `U`. Wrong: `T`.
- After: the U in ∠TUB flashes; the angle draws itself from its name: a dot U, then rays UT and UB grow out of it with dots T and B; "sides: $\overrightarrow{UT}$, $\overrightarrow{UB}$" writes.
  - Learn after (right): "U: the vertex is always the middle letter. The sides are ray UT and ray UB."
  - Learn after (other): "The vertex is the middle letter, U, whichever letter comes first. Its sides are ray UT and ray UB."
  - Teach after: "Angle TUB, drawn from its name."
- Ask: What point is the vertex of ∠TUB? What rays are its sides?
- Answer: U; rays UT and UB.

**9. `urn`** · guess · CONFESSION
- Screen: a white line with points U, R, N, R between the others; rays RU and RN draw outward from R, each with an arrowhead. Option boxes.
- Learn: "U-R-N: R is between U and N. Do rays RU and RN form an angle? Tap your answer."
- Teach: "Tap: do rays RU and RN make an angle?"
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right: `yes`. Wrong: `no`.
- After: the definition writes under the figure, "an angle: two rays with the same endpoint", and R flashes as the shared endpoint; a white half-circle arc opens above R from RN round to RU; "opposite rays" writes in lavender.
  - Learn after (right): "Yes. They're two rays with the same endpoint, R, so by our definition they form an angle, a flat one."
  - Learn after (other): "They do. It looks like a line, not a corner, but they are two rays with one endpoint: by our definition, an angle."
  - Learn (then): "I have to confess: I drew every angle as a corner, so you expected one. Rays like RU and RN are opposite rays."
  - Teach after: "Opposite rays make an angle too."
- Ask: Do rays RU and RN form an angle? Use the definition.
- Answer: Yes. An angle is a pair of rays with the same endpoint, and RU and RN both start at R. They are opposite rays (U-R-N); their angle is a straight angle, measured in the next lesson.

**10. `cat`** · guess
- Screen: the crossing (World): lines CE and RT cross at A, points labeled; a teal arc marks ∠CAT; the other three angles carry faint grey arcs.
- Learn: "Lines CE and RT cross at A. Tap an angle that sits beside ∠CAT so that the two of them fill a straight line."
- Teach: "Tap an angle that pairs with angle CAT."
- Interaction: `W.choice` on the three other angles (each item's `hit` is `fan.sector(…)`, its `mob` the grey arc), ids `TAE`, `EAR`, `RAC`; `TAE` and `RAC` are both right. Right: `tapWorld([1.351, 1.475])` (∠TAE). Wrong: `tapWorld([1.475, -1.351])` (∠EAR).
- After: ∠TAE turns periwinkle; the common side AT flashes; AC and AE flash together as one straight line; "linear pair" writes in lavender. Then ∠RAC turns periwinkle the same way, its common side AC flashing. Blue frames go round both right arcs; ✓ beside a right pick.
  - Learn after (TAE): "Yes. They share side AT, and their other sides, AC and AE, are opposite rays. Such angles are a linear pair."
  - Learn after (RAC): "Yes. They share side AC, and their other sides, AT and AR, are opposite rays. Such angles are a linear pair."
  - Learn after (EAR): "∠EAR is across from ∠CAT and shares no side. ∠TAE shares side AT, and AC, AE are opposite rays: a linear pair."
  - Teach after: "Two linear pairs with angle CAT."
- Ask: Name an angle that forms a linear pair with ∠CAT.
- Answer: ∠TAE (common side AT; AC and AE are opposite rays) or ∠RAC (common side AC; AT and AR are opposite rays).

**11. `ear`** · reveal
- Screen: ∠EAR turns teal like ∠CAT; the sides flash in pairs, each pair as one straight line: AC with AE, then AT with AR; "vertical angles" writes in lavender. Then ∠TAE and ∠RAC, both periwinkle, flash together as the second pair.
- Learn: "∠CAT and ∠EAR face each other. Each side of one is opposite a side of the other: AC and AE, AT and AR. Vertical angles."
- Teach: "Vertical angles."
- Ask: Are ∠CAT and ∠EAR vertical angles? Use the definition.
- Answer: Yes: AC and AE are opposite rays, and AT and AR are opposite rays, so the sides of ∠CAT are opposite rays to the sides of ∠EAR. ∠TAE and ∠RAC are vertical angles too.

**12. `your-turn`** · guess · YOUR TURN
- Screen: the two lines with no arcs; the four rays from A pulse once. Option boxes.
- Learn: "Your turn. Using our definition, how many angles do the four rays at A make? Tap your answer."
- Teach: "Your turn: how many angles at A?"
- Interaction: `W.options` (`markWrong: true`) ids `n2` ("2"), `n4` ("4"), `n6` ("6"), `n8` ("8"). Right: `n6`. Wrong (tempting): `n4`.
- Tempting wrong answer: 4, the four corners anyone sees.
- After: the four corner angles get arcs one at a time with a white count 1 to 4; then half-circle arcs draw for ∠CAE and ∠TAR (5, 6); the six pairs of rays list beside the figure; blue frame on 6.
  - Learn after (right): "Six. Every pair of the four rays is an angle: four corners, plus the straight angles ∠CAE and ∠TAR."
  - Learn after (n4): "Four is what you see as corners. But opposite rays make angles too: ∠CAE and ∠TAR. Every pair counts: six."
  - Learn after (other): "Every pair of the four rays makes an angle: the four corners, plus the straight angles ∠CAE and ∠TAR. Six."
  - Teach after: "Every pair of rays at A."
- Ask: How many angles do the four rays at A determine? Name them.
- Answer: Six: ∠CAT, ∠TAE, ∠EAR, ∠RAC, and the straight angles ∠CAE and ∠TAR. Each pair of the 4 rays makes one angle: 4 × 3 ÷ 2 = 6.

**13. `resolve`** · HOOK RESOLVED
- Screen: back to the Earth and the Moon: the white segment AC with both endpoint dots, the gold ray AB with its arrowhead, the white arc at A. Labels write: "segment AC", "ray AB", "∠BAC".
- Learn: "Back to the laser. Aimed at the mirror, its beam is a segment. Turned to miss, a ray. The turn between them is an angle, ∠BAC."
- Teach: "Back to the laser."
- Ask: Which figures from this lesson does the laser scene show?
- Answer: Segment AC (the beam to the mirror), ray AB (the beam that misses), and ∠BAC between them, with its vertex at the laser.

**14. `teaser`** · TEASER
- Screen: 36 evenly spaced grey rays draw out of one point, one after another round the full turn (`LaggedStart`); "360" writes beside them in white.
- Learn: "Next: how big is an angle? Over 4,000 years ago, people split a full turn into 360 equal parts. We still do."
- Teach: "Next: The Protractor Postulate."
- Ask: Why might a full turn have been split into 360 parts?
- Answer: Open for discussion (360 divides evenly by many numbers, and it is close to the number of days in a year). The next lesson measures angles in these degrees.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `miss` | `clickSel('[data-opt="never"]')` | `clickSel('[data-opt="moon"]')` |
| `off-ray` | `tapWorld([-7, 0])` | `tapWorld([5, 0])` |
| `ba` | `clickSel('[data-opt="different"]')` | `clickSel('[data-opt="same"]')` |
| `tub` | `clickSel('[data-opt="U"]')` | `clickSel('[data-opt="T"]')` |
| `urn` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `cat` | `tapWorld([1.351, 1.475])` | `tapWorld([1.475, -1.351])` |
| `your-turn` | `clickSel('[data-opt="n6"]')` | `clickSel('[data-opt="n4"]')` |

**Teacher's guide summary.**
- Big idea: a ray has one endpoint and goes on forever in one direction; two rays with the same endpoint make an angle, with sides and a vertex, named with the vertex in the middle. Opposite rays, linear pairs and vertical angles are all defined from rays. Time: about 12–15 minutes in teaching mode.
- Concepts and how they are covered: *segment vs ray* (`earth-moon`, `miss`: the class predicts where the turned beam ends); *the definition of ray AB; the endpoint first; ray AB is not ray BA* (`off-ray`, `definition`, `ba`: points are tested against the ray before it is defined); *angle, sides, vertex, four names* (`angle`, `tub`: an angle drawn from its name alone); *opposite rays form an angle* (`urn`, with the confession); *linear pair* (`cat`: predicted as "fills a straight line", then named); *vertical angles* (`ear`); *counting angles as pairs of rays* (`your-turn`).
- Examples and how they are covered: the laser and the mirror on the Moon (hook and resolve); P, Q and R on line AB; ∠TUB from its name; U-R-N; lines CE and RT crossing at A.
- Where students go wrong: taking the first letter of an angle's name as its vertex (∠TUB: U, not T); thinking ray AB and ray BA are the same; thinking a ray stops at its second named point; believing opposite rays cannot form an angle; choosing the angle across (vertical) as a linear pair; counting only the four corners at a crossing; calling two rays a linear pair (a linear pair is two angles); thinking SH and ST must be different rays because the names differ (if H-T-S, they are the same ray).
- Background for the teacher (beyond the lesson): the first photograph of the Earth and the Moon in one frame was taken by Voyager 1 on September 18, 1977, from about 7.25 million miles. The Apollo 11 crew left the first laser reflector in July 1969 (more came with Apollo 14 and 15 and two Soviet rovers); a pulse takes about 2.5 seconds for the round trip, the distance is now measured to within millimeters, and the measurements show the Moon drifting away by about 3.8 cm a year. Hipparchus estimated the Moon's distance with geometry in the second century BC. A real beam spreads to a few kilometers across by the time it reaches the Moon, so the "ray" is an idealization, as every figure in geometry is. Some axiom systems (Hilbert's, for one) allow an angle only for two rays not on one line; this course counts opposite rays as forming a straight angle. Follow-up puzzle: arrange ten coins in five straight rows of four.

---

### 3.2 `03-2-the-protractor-postulate` — "The Protractor Postulate"

**Borrowed from the source.**
- Opening scene: the source opens with a comic strip whose panels are not legible in the text copy (Q2). Its text begins with history: the Babylonians chose 360 as their number for measuring angles more than 4,000 years ago, and the unit based on it, the degree, has been used ever since. The everyday scene used as the hook comes from this lesson's closing puzzle: some airliners must descend at 3° for the last four miles of a landing; with a ruler and protractor, make a scale drawing (1 inch for 1 mile) and estimate the plane's altitude four miles before landing, in feet (1 mile = 5,280 feet).
- The text: a circular protractor on a rotation of rays (all rays in one plane with the same endpoint); 360 evenly spaced rays make 1° between neighbors, 36 make 10°; ∠AOB's sides carry the numbers 160 and 50, called the coordinates of the rays, and ∡AOB = 160 − 50 = 110°; a semicircular protractor (a half-rotation of rays) is enough to measure any angle, with its center on the vertex; ∡AOB = 180 − 45 = 135°; ∡COD = |20 − 90| = |−70| = 70°; the Protractor Postulate (four parts, much like the Ruler Postulate); acute, right, obtuse and straight angles; 1° = 60′, 1′ = 60″.
- Problems used: someone thinks one angle is larger than another because its sides are drawn longer; a coordinate is "100", a measure "100°", and an angle is not its measure; half of 19° from a calculator, 9.5, written wrongly as 9°5′; 20.7° = 20°42′; the 3° landing. In the guide: a protractor reading 30 on BA and 75 on BC (∡ABC = 45); 5.2° = 5°12′; 11.35° = 11°21′; 0.05° = 3′; one third of 100° = 33°20′; one fourth of 75° = 18°45′; evenly spaced rays at 36, 58 and ? (80).
- Not used: the comic strip (Q2); the figures whose coordinates are not legible in the text copy.

**Colors.** Teal: ray coordinates (the numbers where rays cross the protractor, and live readouts). Gold: angle measures (arcs and their degrees, including 3° and 15°). Periwinkle: the plane's altitude (the height segment, the feet). Protractor bands and numbers grey; rays white.

**Line art.** An airliner in side view (fuselage, one wing, tail fin, a row of window dots), facing right; a ground line with a short runway strip and a touchdown tick; a pocket calculator with a display; a half protractor and a ring protractor come from `AN.protractor`.

**World.** Hook `[-11, -4.5, 3, 3.5]`: ground y = 0 from x = −11 to 3; touchdown Z (0, 0); the drawn glide path at 15° (not to scale; Q3) from Z up to the left, the plane at (−8, 2.14); a brace "4 miles" along the ground from −8 to 0. Altitude line `NL.line({ y: -3, at: -10, unit: 0.002, span: [0, 6000], ticks: { every: 500, label: 1000 } })` (labels at 0, 2,000, 4,000, 6,000 on a stage under 700 px wide), "feet" at its right end; feet f sits at x = −10 + 0.002 f. Protractor scenes `[-5, -5, 5, 5]` (full) and `[-5, -1, 5, 5]` (half): O (0, 0), r 4; numbering base −30° (coordinate c at heading c − 30), so ray OB (coordinate 50) is at heading 20° and ray OA (160) at heading 130°. Longer sides `[-6.5, -2, 6.5, 4]`: ∠X at (−5.5, −1), sides at headings 5° and 45°, 5 units long; ∠Y at (3, −1), sides at headings 25° and 80°, 1.6 units long. Resolve `[-9.5, -3.8, 1, 1.6]`: a ruler `NL.line({ look: 'ruler', y: 0, at: 0, dir: -1, unit: 2, span: [0, 4.5], ticks: { every: 1, minor: 0.1 } })` (inches, touchdown at 0, growing to the left); a half protractor on Z (base 180°, dir −1, r 1.6); the 3° ray from Z through (−8, 0.419); the height segment from (−8, 0) to (−8, 0.419). `src/landing.js`: `height(miles, deg)` in inches on the drawing and `feet(inches)`; tested: 4 miles at 3° → 0.2096 inch → 1,107 feet (computed; Q3).

**Beats.**

**2. `landing`** · scene · HOOK
- Screen: the ground and touchdown mark draw on; the airliner glides in along a dashed straight path to touchdown (`MoveAlong`); the replay rewinds it to four miles out and freezes; a gold arc at the touchdown point with "3°"; the brace "4 miles"; "not to scale" in small grey type.
- Learn: "Some airliners must come in to land at 3° for their last four miles. How high is a plane when that last stretch begins?"
- Teach: "A plane landing at 3°."
- Ask: Where is the 3° angle in the picture?
- Answer: At the touchdown point, between the ground and the plane's straight path down.

**3. `how-high`** · guess (estimate, held until `resolve`)
- Screen: the altitude line (World) under the picture; the marker waits grey at 3,000.
- Learn: "Four miles out, how high is the plane, in feet? A mile is 5,280 feet. Drag the marker to your guess."
- Teach: "Drag the marker to your guess."
- Interaction: `line.marker({ range: [0, 6000], snap: 100, start: 3000 })`; judged in `resolve` with `reveal(1100, { tol: 300 })`, an estimate, never ✗. Right: `tapWorld([-7.8, -3])` (1,100). Wrong: `tapWorld([-2, -3])` (4,000).
- After: the marker locks; the picture shrinks to a corner and stays.
  - Learn after: "Hold on to your guess. To check it, we need to measure angles, and that story starts 4,000 years ago."
  - Teach after: "Your guess, kept for later."
- Ask: Estimate the plane's altitude four miles before touchdown.
- Answer: Any estimate for now; the lesson ends by measuring it (about 1,100 feet).

**4. `degree`** · reveal
- Screen: a point O; 36 grey rays draw out of it round a full turn (`LaggedStart`); one gap between neighbors flashes and splits into 10 thinner rays; one of those tiny gaps lights gold with "1°". The 36 rays then carry numbers 0, 10, …, 350 round a ring: a circular protractor (`AN.protractor({ kind: 'full', spokes: 10 })`).
- Learn: "Over 4,000 years ago, the Babylonians split a full turn into 360 equal angles, degrees. With 36 rays, neighbors are 10° apart."
- Teach: "A full turn: 360 degrees."
- Ask: How many degrees apart are 36 evenly spaced rays?
- Answer: 360 ÷ 36 = 10°.

**5. `aob`** · guess
- Screen: two white rays from O: OB through the 50 and OA through the 160; the two numbers glow teal. Option boxes.
- Learn: "Ray OB is on 50 and ray OA on 160. How many degrees is ∠AOB? Tap your answer."
- Teach: "Tap the size of angle AOB."
- Interaction: `W.options` ids `d50` ("50°"), `d110` ("110°"), `d160` ("160°"), `d250` ("250°"). Right: `d110`. Wrong: `d160`.
- After: a gold arc sweeps from OB to OA while a counter ticks through the eleven 10° steps; "$\measuredangle AOB = 160 - 50 = 110^\circ$" writes; "coordinates" labels the teal 50 and 160, "measure" the gold 110°.
  - Learn after (right): "110°: from 50 to 160 is eleven 10° steps. The rays' numbers are their coordinates; subtract them: 160 − 50 = 110."
  - Learn after (d160): "160 only says where ray OA is. The angle runs from 50 to 160: 160 − 50 = 110°. Subtract the coordinates."
  - Learn after (d50): "50 only says where ray OB is. The angle runs from 50 to 160: 160 − 50 = 110°. Subtract the coordinates."
  - Learn after (d250): "250° is the long way round. An angle here is the short way, never more than 180°: 160 − 50 = 110°."
  - Teach after: "From 50 to 160."
- Ask: Find ∡AOB. What are the numbers 50 and 160 called?
- Answer: ∡AOB = 160 − 50 = 110°. The numbers are the coordinates of the rays.

**6. `turn`** · explore
- Screen: the ring fades to a half protractor centered at O (base −30°), the teal readouts 50 and 160 where the rays cross it, a gold line "$160 - 50 = 110$" with live numbers; a white outline pulses once on the band. Counter "turns 0 of 3".
- Learn: "Half a protractor is enough, its center on the vertex. Turn it to three different places and watch the two coordinates."
- Teach: "Turn the protractor to three places."
- Interaction: `prot.rotate({ snap: 5, bounds: [-50, 20] })` inside `ctx.explore({ done: () => places.size >= 3 })`, counting releases at new bases. Progress captions: "Now {a} and {b}: still {a} − {b} = 110. Turn it again." / "Three places, three pairs of coordinates, one measure: 110°. Tap the arrow to continue." (teach: "Turn it {3 − n} more times." / "Three places. Continue."). Right: `h.drag([0, 3.6], [-0.625, 3.545])` (150 and 40), `h.drag([0, 3.6], [1.231, 3.383])` (170 and 60), `h.drag([0, 3.6], [-1.521, 3.263])` (145 and 35); after each, check the counter, the lock (open only after the third) and that the new coordinates show. Wrong falls back to right.
- Ask: Does turning the protractor change ∡AOB?
- Answer: No. The coordinates change (150 and 40, 170 and 60, …) but their difference is always 110°.

**7. `postulate`** · reveal
- Screen: four short lines write on, each with a small drawing: one ray and its one number; a number from 0 to 180 and its one ray; two rays and the one measure between them; "$\measuredangle AOB = |a - b|$". Beside it in grey, last chapter's "$AB = |a - b|$" on a small ruler. Then a second angle on the protractor, rays OC at 20 and OD at 90: "$|20 - 90| = |-70| = 70^\circ$".
- Learn: "The Protractor Postulate: the rays of a half-turn get numbers 0 to 180, one each, and an angle's measure is |a − b|."
- Learn (then): "It's the Ruler Postulate again, bent round a circle. The absolute value keeps it positive: |20 − 90| = 70°."
- Teach: "The Protractor Postulate."
- Ask: State the Protractor Postulate in your own words. Find ∡COD for coordinates 20 and 90.
- Answer: The rays of a half-rotation can be numbered so that each ray has one coordinate and each number from 0 to 180 has one ray; each pair of rays has one measure, the absolute value of the difference of their coordinates. ∡COD = |20 − 90| = 70°.

**8. `longer`** · guess
- Screen: ∠X with long sides opening 40° and ∠Y with short sides opening 55°, side by side (World). Option boxes.
- Learn: "A friend says ∠X is larger than ∠Y. Is the friend right? Tap the larger angle."
- Teach: "Tap the larger angle."
- Interaction: `W.options` ids `X` ("∠X"), `Y` ("∠Y"), `same` ("The same size"). Right: `Y`. Wrong: `X`.
- After: a half protractor slides onto ∠X (`prot.moveTo`): teal 5 and 45, gold "40°"; then onto ∠Y: 25 and 80, "55°". ∠Y's sides then stretch long and ∠X's shrink short; both measures stay.
  - Learn after (right): "∠Y: 55° against 40°. ∠X only looks bigger because its sides are drawn longer. Sides are rays; they never end."
  - Learn after (other): "∠X's sides are drawn longer, but sides are rays with no end. The protractor says ∠X is 40° and ∠Y is 55°."
  - Teach after: "Both angles, measured."
- Ask: Why might someone think ∠X is larger? How would you set them straight?
- Answer: Its sides are drawn longer. But an angle's sides are rays, which never end; its size is its measure. ∡X = 40° and ∡Y = 55°, so ∠Y is larger.

**9. `kinds`** · reveal
- Screen: the half protractor at O with base 0; a fan ray turns from 0 toward 180 (`fan.turn`) while a gold arc with its live measure follows. Each word writes only as the ray reaches its zone: "acute" under 90; at 90 the arc becomes a small square, "right"; "obtuse" past 90; at 180 the rays are opposite, "straight".
- Learn: "Angles are named by size: under 90°, acute; exactly 90°, right; between 90° and 180°, obtuse; exactly 180°, straight."
- Teach: "Acute, right, obtuse, straight."
- Ask: Classify angles of 45°, 90°, 110° and 180°.
- Answer: Acute, right, obtuse, straight. (The opposite rays of the last lesson make a straight angle.)

**10. `minutes`** · reveal
- Screen: the camera zooms into one degree of the protractor; it splits into 60 thin wedges, "$1^\circ = 60'$"; zoom into one of those: 60 more, "$1' = 60''$". Then "$20.7^\circ$": 0.7 of a degree lights gold, "$0.7 \times 60 = 42$", "$20.7^\circ = 20^\circ 42'$".
- Learn: "Split one degree into 60 equal angles: each is a minute, 1′. Split a minute into 60: a second. So 20.7° = 20°42′."
- Teach: "Degrees, minutes, seconds."
- Ask: Write 20.7° in degrees and minutes.
- Answer: 0.7 × 60 = 42, so 20.7° = 20°42′.

**11. `your-turn`** · guess · YOUR TURN
- Screen: the calculator showing "19 ÷ 2 = 9.5". Option boxes.
- Learn: "Your turn. Half of 19°: a calculator says 9.5. Write it in degrees and minutes. Tap your answer."
- Teach: "Your turn: 9.5° in degrees and minutes."
- Interaction: `W.options` (`markWrong: true`) ids `m5` ("9°5′"), `m30` ("9°30′"), `m50` ("9°50′"). Right: `m30`. Wrong (tempting): `m5`.
- Tempting wrong answer: 9°5′, reading the .5 as 5 minutes.
- After: the degree from 9 to 10 splits into 60 minutes; the first 30 light gold one after another, "$0.5 \times 60 = 30$", "$9.5^\circ = 9^\circ 30'$"; blue frame on 9°30′.
  - Learn after (right): "Right: half a degree is half of 60 minutes, 30 minutes. 9.5° = 9°30′."
  - Learn after (m5): "The .5 means half a degree, not 5 minutes. Half of 60 minutes is 30, so 9.5° = 9°30′."
  - Learn after (m50): "Minutes come in sixties, not hundreds: 0.5 × 60 = 30. So 9.5° = 9°30′."
  - Teach after: "Half a degree, in minutes."
- Ask: Write half of 19° in degrees and minutes. What goes wrong with 9°5′?
- Answer: 9.5° = 9°30′, since 0.5 × 60 = 30. 9°5′ treats the decimal as minutes, but a minute is a sixtieth of a degree, not a tenth.

**12. `confess`** · reveal · CONFESSION
- Screen: the landing picture returns; a half protractor slides onto the touchdown point, its base along the ground; the drawn path crosses it at 15. "15°" writes in gold beside the "3°" label, which turns grey.
- Learn: "I have to confess: that landing picture wasn't drawn at 3°. I drew it at 15° so you could see the plane at all."
- Teach: "The landing picture, measured."
- Ask: At what angle was the first picture really drawn?
- Answer: 15°, five times too steep. A true 3° path is much flatter.

**13. `resolve`** · HOOK RESOLVED
- Screen: the scale drawing (World): the ground becomes a ruler in inches, 1 inch for 1 mile, touchdown at 0; the protractor sits on the touchdown point and a gold ray draws at its coordinate 3; at 4 inches a periwinkle segment rises to meet the ray. The camera zooms in; the segment swings down to lie along the ruler: a little over 0.2 inch. "$0.21 \times 5{,}280 \approx 1{,}100$ feet" writes in periwinkle. The altitude line returns with the learner's yellow marker; `reveal(1100, { tol: 300 })`.
- Learn: "To scale, 1 inch per mile: draw 3° at touchdown, go out 4 inches, measure up. About 0.21 inch: 0.21 mile, about 1,100 feet."
- Learn after (close): "About 1,100 feet, close to your guess. Four miles out, the plane is only a fifth of a mile up: 3° is gentle."
- Learn after (far): "You guessed {n} feet; it's about 1,100. Four miles out, the plane is only a fifth of a mile up: 3° is gentle."
- Teach: "The 3° path, drawn to scale."
- Ask: How high is the plane four miles before touchdown?
- Answer: About 0.21 inch on the drawing, so about 0.21 mile ≈ 0.21 × 5,280 ≈ 1,100 feet.

**14. `teaser`** · TEASER
- Screen: the Earth seen from above the North Pole, 24 grey rays round it, a periwinkle ray turning with the Earth.
- Learn: "Next: the Earth from above the North Pole, a ray for each time zone. Which ray lies between two others? It's not obvious."
- Teach: "Next: Betweenness of Rays."
- Ask: Can you always tell by looking which of three rays is between the other two?
- Answer: Not always; the next lesson defines it with coordinates.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `how-high` | `tapWorld([-7.8, -3])` | `tapWorld([-2, -3])` |
| `aob` | `clickSel('[data-opt="d110"]')` | `clickSel('[data-opt="d160"]')` |
| `turn` | the three band drags (counter and lock checks) | falls back to right |
| `longer` | `clickSel('[data-opt="Y"]')` | `clickSel('[data-opt="X"]')` |
| `your-turn` | `clickSel('[data-opt="m30"]')` | `clickSel('[data-opt="m5"]')` |

**Teacher's guide summary.**
- Big idea: angles are measured in degrees with a protractor: put its center on the vertex, read the coordinates of the two sides and subtract. The Protractor Postulate makes this exact, as the Ruler Postulate did for distance; angles are classified by size, and degrees divide into minutes and seconds. Time: about 12–15 minutes.
- Concepts and how they are covered: *the degree* (`degree`); *coordinates of rays; the measure by subtraction* (`aob`: predicted, then counted in 10° steps); *the measure does not depend on how the protractor is turned* (`turn`: explored with live readouts); *the Protractor Postulate and |a − b|* (`postulate`, beside the Ruler Postulate); *size is not the length of the sides* (`longer`); *acute, right, obtuse, straight* (`kinds`: the words appear as a ray sweeps); *minutes and seconds* (`minutes`, `your-turn`); *a scale drawing with a protractor and ruler* (`confess`, `resolve`).
- Examples and how they are covered: the 3° landing (hook, held guess, confession, resolve); 36 rays at 10°; ∠AOB at 160 and 50; ∠COD at 20 and 90; ∠X and ∠Y; 20.7°; half of 19°.
- Where students go wrong: reading one coordinate as the measure (160 for ∠AOB); thinking longer sides make a larger angle; writing "100°" for a coordinate (coordinates are plain numbers, measures carry °); writing ∠ABC = 45° for ∡ABC = 45° (the angle is a pair of rays, its measure a number); 9°5′ for 9.5°; on a real protractor with two rows of numbers, reading the wrong row (check whether the angle looks acute or obtuse).
- Background for the teacher (beyond the lesson): the Babylonians counted in base 60, which is why minutes and seconds come in sixties; Greek astronomers, Hipparchus and Ptolemy among them, took over the Babylonian degree. "Minute" and "second" come from the Latin *pars minuta prima* and *pars minuta secunda*, the first and second small parts. Many textbooks write m∠AOB for the measure; this course writes ∡AOB. The 1,100 feet is computed with trigonometry, 4 × 5,280 × tan 3° ≈ 1,107 feet; 3° is the standard glide path at most airports, about 300 feet of descent per nautical mile. Follow-ups from the problems: a protractor reading 30 on one side and 75 on the other (45°); 5.2° = 5°12′; 11.35° = 11°21′; 0.05° = 3′; one third of 100° = 33°20′; one fourth of 75° = 18°45′; evenly spaced rays at 36, 58 and ? (80).

---

### 3.3 `03-3-betweenness-of-rays` — "Betweenness of Rays"

**Borrowed from the source.**
- Opening scene: the world's 24 time zones, with the Earth seen from above the North Pole: a ray from the pole for each zone, fixed, and a ray along the International Date Line that turns with the Earth. In the position shown, the date line's ray is plainly between the rays for 5 a.m. and noon; whether it is between the rays for 3 p.m. and 10 p.m. is not obvious at all. So betweenness of rays needs a careful definition.
- The text: OA, OB, OC in a half-rotation with coordinates a, b, c; OB is between OA and OC (OA-OB-OC) iff a < b < c or a > b > c; the Betweenness of Rays Theorem, ∡AOB + ∡BOC = ∡AOC, proved for a < b < c with the other case "similar"; a ray bisects an angle iff it is between the sides and divides the angle into two equal angles; the Angle Bisector Theorem (each half is half the angle), not proved because the proof is the midpoint proof again.
- Problems used: rays ER and ED at 20 and 90 and ray EX at x: EX between them (20 < x < 90), EX bisecting ∠RED (x = 55), ED bisecting ∠REX (x = 160); JA-JD-JE with ∡AJD = (4x + 5)°, ∡DJE = (10x − 3)°, ∡AJE = (15x − 4)° (x = 6: 29°, 57°, 86°). In the guide: SN bisects ∠ASD with (5x)° and (3x + 28)° (x = 14: 70°, 70°, 140°); the clock puzzle (in one minute of time the minute hand turns 6° = 360′ of angle; in one second the second hand turns 6° = 21,600″).
- Not used: the figures whose coordinates are only partly legible, the matching set, the proofs to complete.

**Colors.** Teal: ray coordinates. Gold: the two smaller angles. Pink: the whole angle. Periwinkle: the date line's ray. The half-turn test shape in `resolve`: white at 10% fill. Protractor grey; rays white.

**Line art.** The Earth from above the North Pole (a circle with loose grey coastline curves that turn with the date line); a small sun glyph (a circle with short rays) below the noon ray; hour labels.

**World.** Zones `[-7, -7, 7, 7]`: pole P (0, 0); Earth disk radius 2.4; 24 grey rays (`AN.fan`, no arrowheads) from P to radius 5.2, hour h (0 = midnight) at heading 90° + 15h°: midnight 90°, 5 a.m. 165°, 6 a.m. 180°, 8 a.m. 210°, noon 270°, 3 p.m. 315°, 6 p.m. 0°, 10 p.m. 60°; hour labels 5.8 out (named points beyond the tips): midnight, 6 a.m., noon and 6 p.m. always, 5 a.m., 3 p.m. and 10 p.m. while discussed (seven labels fit a phone at 13 px). The date line, periwinkle, at 8 a.m. (210°). Protractor scenes `[-5.2, -1, 5.2, 5.4]`: E (0, 0), half protractor r 4, base 0, dir 1; ER at coordinate 20, ED at 90; rays 4.6 long, named points 4.2 out; guess taps 3.2 out: x = 50 (2.057, 2.451), 120 (−1.6, 2.771), 55 (1.835, 2.621), 45 (2.263, 2.263), 160 (−3.007, 1.094); drag points 3 out: x = 50 (1.928, 2.298), 35 (2.457, 1.721), 70 (1.026, 2.819), 130 (−1.928, 2.298). JADE `[-4, -1, 5, 5]`: J (0, 0), JE at heading 20°, JD at 77°, JA at 106°. `src/zones.js`: hour → heading, and which of three hour rays is between (with `AN.halfRotation`); tested: date line at 8 a.m. → none; at noon → the 3 p.m. ray; at 6 p.m. → the date line.

**Beats.**

**2. `zones`** · scene · HOOK
- Screen: the Earth from above the North Pole draws on; 24 grey rays draw out of the pole round the full turn (`LaggedStart`); hour labels write at midnight, 6 a.m., noon and 6 p.m.; the sun glyph sits below noon. The Earth turns, and the periwinkle date-line ray turns with it, stopping at 8 a.m.
- Learn: "The Earth from above the North Pole. 24 fixed rays mark the time zones; the date line's ray turns with the Earth."
- Teach: "Time zones from above the North Pole."
- Ask: Which rays stay fixed, and which ray moves?
- Answer: The 24 time-zone rays stay fixed (they keep facing the same way toward the sun); the date line's ray turns with the Earth, once a day.

**3. `hard`** · guess (held until `resolve`)
- Screen: the 5 a.m. and noon rays brighten with a white arc between them that contains the date line; they dim, and the 3 p.m. and 10 p.m. rays brighten. Option boxes.
- Learn: "The date line is clearly between the 5 a.m. and noon rays. Is it between the 3 p.m. and 10 p.m. rays? Tap your answer."
- Teach: "Tap: is it between 3 p.m. and 10 p.m.?"
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"); judged in `resolve`. Right: `no`. Wrong: `yes`.
- After: a white arc from 3 p.m. to 10 p.m. the short way round leaves the date line outside; a dashed arc the long way round, through midnight and morning, contains it. Both arcs stay.
  - Learn after: "Round one way, the date line is outside; round the other way, inside. Which counts? We need a definition."
  - Teach after: "Two ways round."
- Ask: Is the date line's ray between the 3 p.m. and 10 p.m. rays?
- Answer: Hold the answer; the lesson returns to it once "between" is defined.

**4. `inside`** · guess
- Screen: the half protractor at E; rays ER and ED with teal readouts 20 and 90; a grey guess ray waits at 150.
- Learn: "Rays ER and ED sit at 20 and 90. Drag ray EX to a place where you'd say it's between them."
- Teach: "Drag ray EX between ER and ED."
- Interaction: `prot.marker({ range: [0, 180], snap: 5, start: 150 })`; `reveal([20, 90], { open: true })`. Right: `tapWorld([2.057, 2.451])` (50). Wrong: `tapWorld([-1.6, 2.771])` (120).
- After: a blue wedge from 20 to 90 shades; ✓ if inside; "$20 < x < 90$" writes in teal; if the pick was outside, the three coordinates write in order (e.g. "$20 < 90 < 120$") and the middle ray, ED or ER, flashes.
  - Learn after (right): "Yes: its coordinate, {x}, is between 20 and 90. That's what 'between' will mean for rays: 20 < {x} < 90."
  - Learn after (other): "At {x} it's outside: the three coordinates in order put {mid} in the middle, not EX. EX is between when 20 < x < 90."
  - Teach after: "Between, by coordinates."
- Ask: Where can ray EX be if it is between ER (20) and ED (90)?
- Answer: Anywhere with coordinate x such that 20 < x < 90.

**5. `definition`** · reveal
- Screen: three rays OA, OB, OC on a half protractor, with coordinates a, b, c in teal; the definition writes: "OB is between OA and OC, written OA-OB-OC, iff a < b < c or a > b > c". The protractor flips (`prot.flip`): the numbers reverse, the same ray stays in the middle, and the inequalities reverse.
- Learn: "Three rays in a half-turn, at a, b, c: OB is between OA and OC when a < b < c or a > b > c. We write OA-OB-OC."
- Teach: "Betweenness of rays, defined."
- Ask: Why does the definition allow a > b > c as well as a < b < c?
- Answer: The protractor can be numbered either way round; with the numbering reversed, the middle ray still has the middle coordinate, with the inequalities reversed.

**6. `sum`** · explore
- Screen: back at E: ER at 20, ED at 90, and a white ray EX at 50 with a handle. Gold arcs ∡REX and ∡XED, a larger pink arc ∡RED; a live line "$\measuredangle REX + \measuredangle XED = \measuredangle RED$" with its numbers, "30 + 40 = 70". Counter "places 0 of 3".
- Learn: "Drag ray EX to three different places, between ER and ED or outside them. Watch the three angles."
- Teach: "Drag ray EX to three places."
- Interaction: `fan.drag('X', { coords: [0, 180], snap: 5 })` in `ctx.explore({ done: () => places.size >= 3 })`. While EX is between, the line reads "p + q = 70"; outside, the pink arc moves to the angle that is now the whole, and the line names the ray that is between ("ED is between: 70 + 40 = 110"). Progress captions: "{p} + {q} = {r}. Keep going: try a place outside the angle too." / "Whenever one ray is between, the two smaller angles add up to the whole. Tap the arrow to continue." (teach: "Drag {3 − n} more times." / "Three places. Continue."). Right: `h.drag([1.928, 2.298], [2.457, 1.721])` (x = 35: 15 + 55 = 70), `h.drag([2.457, 1.721], [1.026, 2.819])` (x = 70: 50 + 20 = 70), `h.drag([1.026, 2.819], [-1.928, 2.298])` (x = 130: 70 + 40 = 110); after each, check the counter, the lock and the numbers. Wrong falls back to right.
- Ask: If EX is between ER and ED, what is true of the three angles?
- Answer: ∡REX + ∡XED = ∡RED. When EX is outside, the ray in the middle is ED, and ∡RED + ∡DEX = ∡REX.

**7. `proof`** · guess
- Screen: `W.proof` writes the source's case in our words: 1 $a<b<c$ (definition of betweenness of rays); 2 $\measuredangle AOB = b-a$, $\measuredangle BOC = c-b$, $\measuredangle AOC = c-a$ (reason blank); 3 $\measuredangle AOB+\measuredangle BOC = (b-a)+(c-b) = c-a$ (addition); 4 $\measuredangle AOB+\measuredangle BOC=\measuredangle AOC$ (substitution). Option boxes.
- Learn: "Why does it always work? Here's the proof when a < b < c. Step 2 needs a reason. Which one? Tap it."
- Teach: "Tap the reason for step 2."
- Interaction: `W.options` ids `prot` ("Protractor Postulate"), `ruler` ("Ruler Postulate"), `subst` ("Substitution"). Right: `prot`. Wrong: `ruler`.
- After: the blank fills blue, "Protractor Postulate"; the three subtractions flash with their rays on a small protractor beside the table.
  - Learn after (right): "Yes: the Protractor Postulate says each measure is the difference of the rays' coordinates."
  - Learn after (ruler): "Close, but these are angles, not distances. The Protractor Postulate says each measure is a difference of coordinates."
  - Learn after (other): "Nothing is substituted yet. The Protractor Postulate says each measure is a difference of coordinates."
  - Teach after: "The finished proof."
- Ask: Which postulate gives ∡AOB = b − a? Finish the proof.
- Answer: The Protractor Postulate. Then ∡AOB + ∡BOC = (b − a) + (c − b) = c − a = ∡AOC.

**8. `confess`** · reveal · CONFESSION
- Screen: the small protractor flips (numbering reversed); a second table writes beside the first (replacing it on a narrow stage): $a>b>c$; $\measuredangle AOB = a-b$, $\measuredangle BOC = b-c$, $\measuredangle AOC = a-c$; $(a-b)+(b-c) = a-c$; so the sum holds again. The name "Betweenness of Rays Theorem" writes under both.
- Learn: "I have to confess: that proof covered only a < b < c. With the numbers running the other way, the same steps give a − c again."
- Teach: "The proof, numbering reversed."
- Ask: Complete the proof for a > b > c.
- Answer: ∡AOB = a − b, ∡BOC = b − c, ∡AOC = a − c (Protractor Postulate); (a − b) + (b − c) = a − c (addition); so ∡AOB + ∡BOC = ∡AOC (substitution).

**9. `jade`** · guess
- Screen: three rays from J (World), JD between JA and JE; gold arcs labeled $(4x+5)^\circ$ and $(10x-3)^\circ$, the pink whole $(15x-4)^\circ$. Option boxes.
- Learn: "JA-JD-JE. The angles are (4x + 5)° and (10x − 3)°, and the whole is (15x − 4)°. How big is ∠AJE? Tap your answer."
- Teach: "Tap the size of angle AJE."
- Interaction: `W.options` ids `d6` ("6°"), `d57` ("57°"), `d86` ("86°"). Right: `d86`. Wrong: `d6`.
- After: the equation writes, $(4x+5)+(10x-3)=15x-4$, then $14x+2=15x-4$, $x=6$; the labels become 29°, 57° and 86°; "29 + 57 = 86".
  - Learn after (right): "86°. The theorem gives (4x + 5) + (10x − 3) = 15x − 4, so x = 6, and 29 + 57 = 86."
  - Learn after (d6): "6 is x, not the angle. Put x = 6 back in: ∡AJE = 15 · 6 − 4 = 86°. Check: 29 + 57 = 86."
  - Learn after (d57): "57° is ∡DJE, one part. The theorem gives x = 6, and the whole is 15 · 6 − 4 = 86°: 29 + 57 = 86."
  - Teach after: "Solved with the theorem."
- Ask: Find x and the three angles.
- Answer: By the Betweenness of Rays Theorem, (4x + 5) + (10x − 3) = 15x − 4, so 14x + 2 = 15x − 4 and x = 6: ∡AJD = 29°, ∡DJE = 57°, ∡AJE = 86°.

**10. `bisect`** · guess
- Screen: the half protractor again: ER at 20, ED at 90; the grey guess ray waits at 150.
- Learn: "Now drag ray EX so it cuts ∠RED into two equal angles. Where does it go?"
- Teach: "Drag EX to split angle RED in half."
- Interaction: `prot.marker({ range: [0, 180], snap: 5, start: 150 })`, `reveal(55)`. Right: `tapWorld([1.835, 2.621])` (55). Wrong: `tapWorld([2.263, 2.263])` (45).
- After: the blue ray at 55; two gold arcs, 35° and 35°; "$55 - 20 = 35 = 90 - 55$"; "bisects" writes; then "each half is half the angle: $35 = \tfrac12 \cdot 70$".
  - Learn after (right): "55: then 55 − 20 = 35 and 90 − 55 = 35. EX bisects ∠RED, and each half is half of 70°."
  - Learn after (45): "45 is half of 90, but ∠RED starts at 20, not 0. Halfway from 20 to 90 is 55: 35° on each side."
  - Learn after (other): "It's 55: halfway from 20 to 90, with 35° on each side. EX bisects ∠RED, and each half is half of 70°."
  - Teach after: "The bisector of angle RED."
- Ask: Where is the ray that bisects ∠RED? How big is each half?
- Answer: At 55, halfway between 20 and 90. Each half is 35°, half of ∡RED = 70°.

**11. `your-turn`** · guess · YOUR TURN
- Screen: ER at 20 and ED at 90 again, no EX; the grey guess ray at 150.
- Learn: "Your turn. Now ED must bisect ∠REX. Where does ray EX go? Drag it there."
- Teach: "Your turn: drag EX so ED bisects angle REX."
- Interaction: `prot.marker({ range: [0, 180], snap: 5, start: 150 })`, `reveal(160, { markWrong: true })`. Right: `tapWorld([-3.007, 1.094])` (160). Wrong (tempting): `tapWorld([1.835, 2.621])` (55).
- Tempting wrong answer: 55, bisecting ∠RED again, the angle just met.
- After: the blue ray at 160; gold arcs of 70° on both sides of ED; "$90 - 20 = 70$, $160 - 90 = 70$".
  - Learn after (right): "160. ED, at 90, must be in the middle: 90 − 20 = 70, so x − 90 = 70 and x = 160."
  - Learn after (55): "That bisects ∠RED. Here ED is the bisector, so ED sits in the middle, with 70° on each side: x = 160."
  - Learn after (other): "ED, at 90, must be in the middle with 70° on each side: 90 − 20 = 70, so x = 90 + 70 = 160."
  - Teach after: "ED in the middle."
- Ask: ED bisects ∠REX, with ER at 20 and ED at 90. Find the coordinate of EX.
- Answer: 160. ED is between ER and EX with equal halves: 90 − 20 = 70, so x − 90 = 70 and x = 160.

**12. `resolve`** · HOOK RESOLVED
- Screen: back to the time zones. A white half-disk (a half-turn, 10% fill) sweeps round the pole and stops in three places: holding the date line and 3 p.m. (10 p.m. outside), 3 p.m. and 10 p.m. (the date line outside), 10 p.m. and the date line (3 p.m. outside). The learner's pick from `hard` returns: blue frame on No, ✓ if picked. Then the Earth turns until the date line reads 6 p.m.: one half-turn holds all three, and the date line's coordinate is in the middle.
- Learn: "No half-turn holds all three rays, so none of them is between the others. The date line is not between them, for now."
- Learn (then): "Turn the Earth until the date line reads 6 p.m.: now one half-turn holds all three, and the date line is between."
- Teach: "Back to the time zones."
- Ask: Is the date line's ray between the 3 p.m. and 10 p.m. rays? When would it be?
- Answer: Not at 8 a.m.: no half-rotation contains all three rays. It is between them whenever it lies on the short way round from 3 p.m. to 10 p.m. (at 6 p.m., for example).

**13. `teaser`** · TEASER
- Screen: a boxy early car on tall wheels drives up a long ramp onto the roof of a house; "1902" writes beside it.
- Learn: "Next: in 1902, a car was driven up a ramp onto a house to show off its power. The ramp met the ground at 23°."
- Teach: "Next: Complementary and Supplementary Angles."
- Ask: The ramp makes 23° with the ground. What angle does it make with the ground on its other side?
- Answer: 157°, since the two angles fill a straight line. The next lesson names such pairs.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `hard` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `inside` | `tapWorld([2.057, 2.451])` | `tapWorld([-1.6, 2.771])` |
| `sum` | the three ray drags (counter, lock and number checks) | falls back to right |
| `proof` | `clickSel('[data-opt="prot"]')` | `clickSel('[data-opt="ruler"]')` |
| `jade` | `clickSel('[data-opt="d86"]')` | `clickSel('[data-opt="d6"]')` |
| `bisect` | `tapWorld([1.835, 2.621])` | `tapWorld([2.263, 2.263])` |
| `your-turn` | `tapWorld([-3.007, 1.094])` | `tapWorld([1.835, 2.621])` |

**Teacher's guide summary.**
- Big idea: one ray is between two others when all three lie in a half-turn and its coordinate is between theirs; then the two smaller angles add up to the whole (the Betweenness of Rays Theorem). A ray between the sides that makes two equal angles bisects the angle, and each half is half the angle. Time: about 12–15 minutes.
- Concepts and how they are covered: *betweenness needs a half-rotation* (`hard`, `resolve`: the time zones, held and then settled); *the definition by coordinates, both directions* (`inside`, `definition`); *the Betweenness of Rays Theorem* (`sum`: explored with live measures, inside and outside; `jade`: used with algebra); *its proof, both cases* (`proof`, `confess`); *the bisector and the Angle Bisector Theorem* (`bisect`, `your-turn`).
- Examples and how they are covered: the time zones (hook and resolve); ER at 20 and ED at 90 with EX anywhere; JA-JD-JE with 4x + 5, 10x − 3 and 15x − 4; the bisectors at 55 and at 160.
- Where students go wrong: deciding "between" by eye around a full circle; taking half of the larger coordinate as the bisector (45 instead of 55); bisecting the wrong angle (55 when ED must bisect ∠REX); stopping at x = 6 instead of finding the angle; giving the Ruler Postulate as the reason for an angle measure.
- Background for the teacher (beyond the lesson): time zones are nominally 15° of longitude wide (360° ÷ 24); the International Date Line roughly follows the 180° meridian, bending around island groups; standard time zones grew out of the 1884 International Meridian Conference, which fixed Greenwich as the prime meridian. The definition needs all three rays in one half-rotation, which is why at 8 a.m. none of the three rays is between the others. Follow-ups: SN bisects ∠ASD with 5x and 3x + 28 (x = 14: 70°, 70°, 140°); the clock puzzle: in one minute of time the minute hand turns 6° = 360′, and in one second the second hand turns 6° = 21,600″ (the first mechanical clocks, in the fourteenth century, had only hour hands; minute hands came in the seventeenth century and second hands in the eighteenth). Bisecting an angle with straightedge and compass is a later construction; trisecting an arbitrary angle that way is impossible (Pierre Wantzel, 1837).

---

### 3.4 `03-4-complementary-and-supplementary-angles` — "Complementary and Supplementary Angles"

**Borrowed from the source.**
- Opening scene: a photograph from a 1902 magazine of an early car being driven up a ramp to the top of a house, to show off its power and climbing ability (early motorists often had to get out and push on even a slight grade). The ramp BC, the side of the house CD and the ground AD: the ramp rises at 23° from the ground and makes 67° with the side of the house; 23 + 67 = 90, so the two angles are complementary. The two angles the ramp makes with the ground, ∠ABC and ∠CBD, add to 180°: supplementary.
- The text: the definitions; the complement of an angle is 90° minus it, the supplement 180° minus it; three angles with ∠A complementary to ∠B and ∠B to ∠C: if ∡A = 42°, then ∡B = 48° and ∡C = 42°, so ∠A and ∠C are equal, not complementary; complements of the same angle (or equal angles) are equal, proved for the same angle; supplements of the same angle (or equal angles) are equal, proved for equal angles.
- Problems used: the kind of angle that is the supplement of an acute angle (obtuse), the complement of an acute angle (acute), an angle that is both supplementary and equal to another (right); someone calling three angles of 30°, 90° and 60° supplementary, and whether one angle alone can be "complementary"; an angle whose supplement is twice the angle (60°). In the guide: an angle with no supplement (straight); ∠B supplementary to ∠I and ∠I to ∠Z (∠B and ∠Z equal; "supplementary" is not transitive); ∠DHS and ∠AHS complementary with (2x + 5)° and (x − 5)° (x = 30: 65°, 25°); ∠BDL and ∠BDO supplementary with (150 − x)° and (5x − 18)° (x = 12: 138°, 42°); an angle whose complement is twice the angle (30°); an angle whose supplement is twice its complement (none).
- Not used: the figures for the naming and coordinate problems (not legible), the proofs to complete, the source's name for its joke relation.

**Colors.** Gold: the given angle (23°, ∡A = 42°, x). Periwinkle: its complement (67°, ∡B = 48°). Pink: its supplement (157°, 2x). Teal: protractor coordinates. White: right-angle squares, ramp, house, car. Grey: the ground's hatching, idle arcs.

**Line art.** An early car in side view: a tall boxy body, a bench seat, a steering stick, four large spoked wheels; a house in side view (wall, a window, a pitched roof); a long plank ramp; ground hatching; a friend's speech bubble (`three`).

**World.** Ramp `[-12.6, -1.2, 6, 6.8]`: ground y = 0 from x = −12.4 to 5.8; D (0, 0) the foot of the house wall; C (0, 4) its top, where the ramp ends; the house body to x = 5, its roof from (−0.4, 4) up to (2.5, 6.3) and down to (5.4, 4); B (−9.423, 0) the foot of the ramp (4 ÷ tan 23°); A (−12, 0). ∡CBD = 23°, ∡BCD = 67°, ∡ABC = 157°, a right angle at D. Guess at C: `AN.rayGuess({ at: [0, 4], base: -90, dir: -1, range: [0, 120], snap: 1, start: 20, r: 2.6, arc: true })` (value 0 down the wall; the ramp is at value 67, heading −157°); taps 2.2 out: 67 at (−2.025, 3.14), 30 at (−1.1, 2.095). Three angles `[-9, -2, 10, 3]`: vertices (−7, −1), (0, −1), (7, −1), first sides at heading 0, length 2.6. Straight line `[-5, -1, 5, 3.5]`: O (0, 0), line from (−4.5, 0) to (4.5, 0).

**Beats.**

**2. `ramp`** · scene · HOOK
- Screen: the ground, the house and the ramp draw on; the car rolls up the ramp to the top (`MoveAlong`) and stops. Points A, B, C, D label; a gold arc at B with "23°".
- Learn: "In 1902, to show off a car's power, someone drove one up a ramp onto a house. The ramp rose from the ground at 23°."
- Teach: "A 1902 car climbs onto a house."
- Ask: Why would this picture have impressed people in 1902?
- Answer: Early cars often had to be pushed up even gentle slopes; climbing a ramp this steep showed unusual power.

**3. `wall`** · guess (estimate)
- Screen: the car fades to a grey outline; at C, where the ramp meets the wall, a grey guess ray hangs down the wall, ready to open toward the ramp.
- Learn: "At the top, the ramp meets the wall of the house. How big is the angle between them? Drag to open your guess."
- Teach: "Drag to show the angle at the top."
- Interaction: `AN.rayGuess` (World), `reveal(67, { tol: 8 })`: an estimate, ✓ within 8°, never ✗. Right: `tapWorld([-2.025, 3.14])` (67). Wrong: `tapWorld([-1.1, 2.095])` (30).
- After: a half protractor slides onto C, its base along the wall: the ramp crosses it at teal 67; the blue ray lies along the ramp; a periwinkle arc "67°"; a white square at D; then "$23 + 67 = 90$" writes, the 23 gold and the 67 periwinkle; "complementary" writes.
  - Learn after (close): "67°. And 23 + 67 = 90: together they make a right angle. Two angles whose measures add to 90° are complementary."
  - Learn after (far): "It's 67°; you guessed {n}°. And 23 + 67 = 90, a right angle. Angles whose measures add to 90° are complementary."
  - Teach after: "The angle at the top: 67°."
- Ask: What angle does the ramp make with the wall? What do you notice about 23 and 67?
- Answer: 67°; 23 + 67 = 90.

**4. `complement`** · reveal
- Screen: the gold 23° wedge lifts off at B and slides up beside the periwinkle 67° wedge at C; together they fill a right-angle square exactly. "complement" labels each, with an arrow to the other; "$90 - 23 = 67$", "$90 - 67 = 23$".
- Learn: "Each is the complement of the other. To find an angle's complement, subtract its measure from 90°."
- Teach: "Complements."
- Ask: Find the complement of 23° and the complement of 67°.
- Answer: 90 − 23 = 67°; 90 − 67 = 23°.

**5. `supplement`** · guess
- Screen: at B: the gold 23° arc between the ramp and the ground toward the house; on the other side, between the ramp and the ground toward A, a grey arc with "?". Option boxes.
- Learn: "At the foot of the ramp, B, it makes 23° with the ground. How big is the angle on its other side, ∠ABC? Tap your answer."
- Teach: "Tap the size of angle ABC."
- Interaction: `W.options` ids `d23` ("23°"), `d67` ("67°"), `d157` ("157°"), `d180` ("180°"). Right: `d157`. Wrong: `d67`.
- After: a half protractor slides onto B, its base along the ground: BD at teal 0, BC at 23, BA at 180; the pink arc ∡ABC = 180 − 23 = 157; "$23 + 157 = 180$"; "supplementary" writes.
  - Learn after (right): "157°: the two angles at B fill the straight ground, 180°. Angles whose measures add to 180° are supplementary."
  - Learn after (d67): "67 would make 90 with 23. But the two angles at B fill a straight line, 180°: ∡ABC = 157°."
  - Learn after (other): "The two angles at B fill the straight ground, 180°, so ∡ABC = 180 − 23 = 157°. They're supplementary."
  - Teach after: "Both angles at the foot."
- Ask: Find ∡ABC. What are ∠ABC and ∠CBD called?
- Answer: 180 − 23 = 157°. They are supplementary: each is the supplement of the other.

**6. `kinds`** · guess
- Screen: the sorter deals three cards above three bins.
- Learn: "Sort each card by the kind of angle it describes: acute, right, or obtuse."
- Teach: "Sort each card: acute, right or obtuse."
- Interaction: `W.sorter` bins `acute` ("acute"), `right` ("right"), `obtuse` ("obtuse"); cards in deal order `c1` "the supplement of an acute angle" (obtuse), `c2` "the complement of an acute angle" (acute), `c3` "an angle equal to its own supplement" (right). Right: `dragSel('[data-card="c1"]','[data-bin="obtuse"]')`, then `clickSel('[data-bin="acute"]')`, `clickSel('[data-bin="right"]')`. Wrong: `dragSel('[data-card="c1"]','[data-bin="acute"]')`, then bins `obtuse`, `obtuse`.
- After: ✓ on right cards, blue copies for wrong ones, "n of 3 match"; beside each card a tiny drawing with 23°: its supplement 157° (pink), its complement 67° (periwinkle), and a right angle beside its 90° supplement.
  - Learn after: "With 23°: its supplement, 157°, is obtuse; its complement, 67°, acute. An angle equal to its supplement is 90°."
  - Teach after: "Each card in its bin."
- Ask: What kind of angle is the supplement of an acute angle? Its complement? An angle equal to its own supplement?
- Answer: Obtuse; acute; right (x = 180 − x gives x = 90).

**7. `chain`** · guess
- Screen: three angles in a row (World): ∠A labeled 42° in gold, ∠B and ∠C white with "?"; a white link "complementary" joins A to B, another joins B to C. Option boxes.
- Learn: "∠A and ∠B are complementary, and so are ∠B and ∠C. ∡A = 42°. What's true of ∠A and ∠C? Tap your answer."
- Teach: "Tap what's true of angles A and C."
- Interaction: `W.options` ids `comp` ("They're complementary"), `equal` ("They're equal"), `supp` ("They're supplementary"). Right: `equal`. Wrong: `comp`.
- After: ∠B fills in periwinkle, "$90 - 42 = 48$"; ∠C fills in gold, "$90 - 48 = 42$"; a dashed copy of ∠C slides onto ∠A and matches it; "$42 + 42 = 84 \ne 90$" writes in grey.
  - Learn after (right): "Equal: ∡B = 90 − 42 = 48, so ∡C = 90 − 48 = 42. Both are 90° minus the same angle."
  - Learn after (comp): "If complementary worked like equals, yes. But ∡B = 48°, so ∡C = 42°, equal to ∡A. And 42 + 42 is 84, not 90."
  - Learn after (supp): "∡B = 90 − 42 = 48, and ∡C = 90 − 48 = 42: equal to ∡A. Not supplementary: 42 + 42 is only 84."
  - Teach after: "Angles A, B and C, measured."
- Ask: ∠A and ∠B are complementary, ∠B and ∠C are complementary, ∡A = 42°. Find ∡B and ∡C. Are ∠A and ∠C complementary?
- Answer: ∡B = 48°, ∡C = 42°. No (42 + 42 = 84); they are equal.

**8. `theorem5`** · guess
- Screen: the three angles shrink to a small figure with ∠C between ∠A and ∠B; `W.proof` writes the source's proof in our words: 1 ∠A and ∠B are complements of ∠C (given); 2 $\measuredangle A+\measuredangle C=90^\circ$, $\measuredangle B+\measuredangle C=90^\circ$ (complementary angles add to 90°); 3 $\measuredangle A=90^\circ-\measuredangle C$, $\measuredangle B=90^\circ-\measuredangle C$ (reason blank); 4 $\measuredangle A=\measuredangle B$ (substitution). Option boxes.
- Learn: "Complements of the same angle are equal. Here's why, in four steps. Which reason goes with step 3? Tap it."
- Teach: "Tap the reason for step 3."
- Interaction: `W.options` ids `sub` ("Subtraction"), `subst` ("Substitution"), `div` ("Division"). Right: `sub`. Wrong: `subst`.
- After: the blank fills blue, "Subtraction"; in step 2 a "− ∡C" appears on both sides of each equation and they slide into step 3; the theorem writes under the table: "Complements of the same angle (or of equal angles) are equal."
  - Learn after (right): "Yes: subtract ∡C from both sides of each equation in step 2. Then ∡A and ∡B both equal 90° − ∡C."
  - Learn after (subst): "Nothing is swapped in yet; that's step 4. Step 3 subtracts ∡C from both sides of each equation in step 2."
  - Learn after (div): "Nothing is divided. Step 3 subtracts ∡C from both sides of each equation, leaving ∡A and ∡B both 90° − ∡C."
  - Teach after: "Complements of the same angle."
- Ask: Which property gives step 3? State the theorem.
- Answer: Subtraction (∡C subtracted from both sides). Complements of the same angle (or of equal angles) are equal.

**9. `confess`** · reveal · CONFESSION
- Screen: under the theorem, "(or of equal angles)" pulses. A second table writes (replacing the first on a narrow stage), the source's proof for supplements of equal angles in our words: 1 ∠A is the supplement of ∠C, ∠B the supplement of ∠D (given); 2 $\measuredangle A+\measuredangle C=180^\circ$, $\measuredangle B+\measuredangle D=180^\circ$ (supplementary angles add to 180°); 3 $\measuredangle A=180^\circ-\measuredangle C$, $\measuredangle B=180^\circ-\measuredangle D$ (subtraction); 4 $\measuredangle C=\measuredangle D$ (given); 5 $\measuredangle A=180^\circ-\measuredangle D$ (substitution, steps 3 and 4); 6 $\measuredangle A=\measuredangle B$ (substitution, steps 3 and 5).
- Learn: "I have to confess: the theorem also says 'or of equal angles', and I skipped that case. Here it is, for supplements."
- Learn (then): "With ∡C = ∡D, one extra swap does it. So supplements of the same angle, or of equal angles, are equal too."
- Teach: "Supplements of equal angles."
- Ask: Why does this proof need more steps than the first?
- Answer: The two angles are supplements of different angles, ∠C and ∠D, so ∡D must first be substituted for ∡C (they are given equal); then both are 180° − ∡D.

**10. `three`** · guess
- Screen: three separate angles of 30°, 90° and 60°, labeled; a friend's speech bubble: "30 + 90 + 60 = 180, so they're supplementary!" Option boxes.
- Learn: "A friend says: 30° + 90° + 60° = 180°, so these three angles are supplementary. Are they? Tap your answer."
- Teach: "Tap: are the three supplementary?"
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right: `no`. Wrong: `yes`.
- After: the definition writes, "Two angles are supplementary iff their measures add to 180°", and "Two" glows; the angles try each pairing: 30 + 90 = 120, 90 + 60 = 150, 30 + 60 = 90 (the last pair turns gold and periwinkle: complementary).
  - Learn after (right): "Right: supplementary is about two angles. Three can't be. In fact, 30° and 60° are a complementary pair."
  - Learn after (other): "The sum is 180, but the definition is about two angles. Three can't be supplementary. 30° and 60° are complementary."
  - Teach after: "Supplementary means two angles."
- Ask: Why is the friend wrong? Can the 90° angle alone be called complementary?
- Answer: Supplementary (like complementary) describes a pair of angles, so three angles cannot be supplementary. One angle alone is not "complementary" either: it can only be complementary to another angle. The 30° and 60° angles are complementary.

**11. `your-turn`** · guess · YOUR TURN
- Screen: a straight line with a point O on it, nothing else. Option boxes.
- Learn: "Your turn. An angle's supplement is exactly twice the angle. How big is the angle? Tap your answer."
- Teach: "Your turn: its supplement is twice it."
- Interaction: `W.options` (`markWrong: true`) ids `d45` ("45°"), `d60` ("60°"), `d90` ("90°"), `d120` ("120°"). Right: `d60`. Wrong (tempting): `d90`.
- Tempting wrong answer: 90°, half of 180.
- After: on the line at O, a gold 60° angle and a pink 120° angle side by side fill the straight angle; the pink one splits into two gold-outlined 60° copies; "$x + 2x = 180$, $x = 60$".
  - Learn after (right): "60°: its supplement is 120°, twice as big. x + 2x = 180, so 3x = 180 and x = 60."
  - Learn after (d90): "Half of 180 gives two equal angles, 90° and 90°, not one twice the other. x + 2x = 180 gives x = 60."
  - Learn after (d120): "120° is the supplement, the one twice as big. The angle itself is 60°: x + 2x = 180."
  - Learn after (d45): "45° has supplement 135°, three times as big. x + 2x = 180 gives x = 60, with supplement 120°."
  - Teach after: "x and 2x on a straight line."
- Ask: Find the angle whose supplement is twice the angle. Why doesn't 90° work?
- Answer: 60°: x + 2x = 180 gives x = 60, and its supplement 120° is twice 60°. 90° and its supplement are equal, not one twice the other.

**12. `resolve`** · HOOK RESOLVED
- Screen: back to the car on the ramp, which rolls down and away. At B the gold 23° and the pink 157° on either side of the ramp; at C the periwinkle 67°; at D the white square. Two lines write: "$23 + 67 = 90$: complementary", "$23 + 157 = 180$: supplementary".
- Learn: "Back to the ramp. Its 23° with the ground and 67° with the wall are complementary; the two angles at its foot, supplementary."
- Teach: "Back to the ramp."
- Ask: Name a pair of complementary angles and a pair of supplementary angles in the ramp picture.
- Answer: ∠CBD (23°) and ∠BCD (67°) are complementary; ∠CBD (23°) and ∠ABC (157°) are supplementary.

**13. `teaser`** · TEASER
- Screen: a page from a geometry book in Chinese slides in: two crossing segments, a few lines of characters, and equations with ∠ in them.
- Learn: "Next: a page from a geometry book in Chinese. You may not read a word of it, but can you tell what it proves?"
- Teach: "Next: Linear Pairs and Vertical Angles."
- Ask: What might a proof about two crossing lines show?
- Answer: The next lesson decodes the page: the angles across from each other are equal.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `wall` | `tapWorld([-2.025, 3.14])` | `tapWorld([-1.1, 2.095])` |
| `supplement` | `clickSel('[data-opt="d157"]')` | `clickSel('[data-opt="d67"]')` |
| `kinds` | `dragSel('[data-card="c1"]','[data-bin="obtuse"]')`, then bins `acute`, `right` | `dragSel(…c1…, '[data-bin="acute"]')`, then `obtuse`, `obtuse` |
| `chain` | `clickSel('[data-opt="equal"]')` | `clickSel('[data-opt="comp"]')` |
| `theorem5` | `clickSel('[data-opt="sub"]')` | `clickSel('[data-opt="subst"]')` |
| `three` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `your-turn` | `clickSel('[data-opt="d60"]')` | `clickSel('[data-opt="d90"]')` |

**Teacher's guide summary.**
- Big idea: two angles are complementary when their measures add to 90°, supplementary when they add to 180°. Complements (or supplements) of the same angle, or of equal angles, are equal, so "complementary" does not chain the way "equal" does. Time: about 12–15 minutes.
- Concepts and how they are covered: *complementary angles and the complement* (`wall`, `complement`: estimated at the top of the ramp, then measured); *supplementary angles and the supplement* (`supplement`); *what kind of angle a complement or supplement is* (`kinds`: sorted); *complements of the same angle are equal, not complementary* (`chain`, `theorem5`); *supplements of equal angles are equal* (`confess`); *the definitions are about two angles* (`three`); *solving with the definitions* (`your-turn`).
- Examples and how they are covered: the 1902 ramp, 23°, 67° and 157° (hook and resolve); 42°, 48°, 42°; the two proofs; 30°, 90° and 60°; the angle whose supplement is twice it.
- Where students go wrong: mixing up complement (90°) and supplement (180°) (c before s, as 90 before 180; or a corner versus a straight line); thinking complementary angles must touch; calling three angles supplementary; calling a single angle "complementary"; expecting a complement of a complement to be a complement (it is equal to the first angle); answering 90° when the supplement is twice the angle.
- Background for the teacher (beyond the lesson): 23° and 67° add to 90° because the ramp, the wall and the ground make a right triangle, whose two acute angles always add to 90°, a fact proved in a later chapter. "Complement" comes from the Latin *complere*, to fill up (a right angle); "supplement" from *supplere*, to make complete (a straight angle). Early cars were weak climbers, and stunts like the ramp were advertising. Follow-ups from the problems: an angle with no supplement (a straight angle); ∠B supplementary to ∠I and ∠I to ∠Z (∠B and ∠Z are equal; "supplementary" is not transitive); ∠DHS and ∠AHS complementary, (2x + 5)° and (x − 5)° (x = 30: 65°, 25°); ∠BDL and ∠BDO supplementary, (150 − x)° and (5x − 18)° (x = 12: 138°, 42°); an angle whose complement is twice it (30°); an angle whose supplement is twice its complement (none: 180 − x = 2(90 − x) only for x = 0).

---

### 3.5 `03-5-linear-pairs-and-vertical-angles` — "Linear Pairs and Vertical Angles"

**Borrowed from the source.**
- Opening scene: a printed page from a geometry book in Chinese: two segments AB and CD crossing at O, the theorem that vertical angles are equal, what is given and what is to be proved, and a short proof in which "2∠R" (two right angles) stands for a straight angle. A puzzle at the end of the problems asks the reader to work out what each box of the page says, and what 2∠R means when the figure has no angle R.
- The text: if two angles are a linear pair, they are supplementary; if the two angles of a linear pair are equal, each is a right angle (∡AOB + ∡AOB = 180°, so ∡AOB = 90°); with OB opposite OA and OC opposite OD, ∠1 and ∠2 are a linear pair, ∠2 and ∠3 are a linear pair, so ∠1 and ∠3 are both supplements of ∠2 and therefore equal: vertical angles are equal.
- Problems used: the converse of "linear pairs are supplementary" (false); S-O-Y and R-O-T with ∡SOT = x (∡ROY = x, ∡TOY = 180 − x); two vertical angles that are also complementary (45° each; the other two 135°); EF and EB opposite, EA and EL opposite, ∡FEA = (x + 120)°, ∡BEL = (24 − 5x)° (x = −16: 104°); the page puzzle. In the guide: LA and LE opposite, ∡TLA = (6x − 1)°, ∡TLE = (20x − 1)° (x = 7: 41°, 139°); the inverse and contrapositive of the vertical-angle theorem.
- Not used: the proofs to complete and to write.

**Colors.** Gold: one angle of each equal pair (∡AOD and ∡BOC on the page; ∡1 and ∡3; ∡SOT and ∡YOR; ∡FEA and ∡BEL; ∡BOC in the linear pair). Pink: their neighbors (∡AOC and ∡BOD; ∡2; ∡TOY and ∡ROS; ∡AOB in the linear pair). Teal: protractor coordinates (one reading in `pair-sum`). White: lines and right-angle squares. Grey: the page frame and its Chinese words.

**Line art.** A printed page: a thin grey frame, the figure at the top, seven lines of text (Chinese words in grey via the system's Chinese fonts, math in white KaTeX; Q4); thin blue boxes and English glosses for `resolve`; the ramp from 03-4, small (`converse`).

**World.** Page `[-4.8, -6.4, 4.8, 6.4]` (portrait, fits a phone): O (0, 2.9); A (−3.2, 4.1), B (3.2, 1.7), C (−2.6, 1.1), D (2.6, 4.7) (AB and CD cross at O; ∠AOD is the top angle, ∠BOC the bottom one). Text lines at y = 0.4, −0.5, …, −5.0, left edge x = −4.2, each about 0.55 units tall (labels sized from the camera scale). The page text, in our own wording (Q4):
1. 定理　对顶角相等。 (Theorem: vertical angles are equal.)
2. 已知：直线 AB、CD 相交于点 O。 (Given: lines AB and CD meet at O.)
3. 求证：∠AOD = ∠BOC，∠AOC = ∠BOD。 (Prove: …)
4. 证明：∠AOD + ∠AOC = 2∠R， (Proof: …)
5. ∠BOC + ∠AOC = 2∠R，
6. ∴ ∠AOD = ∠BOC （等量减等量，差相等）。 (equals taken from equals leave equals)
7. 同理 ∠AOC = ∠BOD。 (In the same way, …)

Linear pair `[-5, -1, 5, 4.6]`: O (0, 0), OA at heading 180°, OC at 0°, 4.4 long; ray OB draggable over headings [5°, 175°], snap 5, starting at 60°; drag points 3 out: 60° (1.5, 2.598), 45° (2.121, 2.121), 100° (−0.521, 2.954), 150° (−2.598, 1.5); guess taps 3 out: 90° (0, 3), 60° (1.5, 2.598). Crossing `[-5, -5, 5, 5]`: O (0, 0); line SY fixed, S at 160°, Y at 340°; line RT turning, T starting at 50°, R its opposite, T's range [−5°, 145°], snap 5; drag points 3 out: 50° (1.928, 2.298), 20° (2.819, 1.026), 80° (0.521, 2.954), 120° (−1.5, 2.598). Proof figure: the page's lines without the page, with ∠1 (∠AOD), ∠2 (∠DOB), ∠3 (∠BOC). FEBAL `[-4.5, -4.5, 4.5, 4.5]`: E (0, 0); F at 20°, A at 124°, B at 200°, L at 304° (∡FEA = ∡BEL = 104°, the other two 76°).

**Beats.**

**2. `page`** · scene · HOOK
- Screen: the page slides in; segments AB and CD draw on and cross at O; the seven lines write on one after another, the Chinese words in grey and the math in white.
- Learn: "A page from a geometry book in Chinese. You may not read a word of it, but the figure and the math speak a language you know."
- Teach: "A geometry page in Chinese."
- Ask: Which parts of the page can you read?
- Answer: The figure, the letters, the angle names and the equations.

**3. `claim`** · guess
- Screen: line 3, "∠AOD = ∠BOC，∠AOC = ∠BOD", glows. Option boxes.
- Learn: "The page sets out to prove these two equations. In words we know, what does it claim? Tap your answer."
- Teach: "Tap what the page claims."
- Interaction: `W.options` ids `vertical` ("Vertical angles are equal"), `perp` ("The two lines are perpendicular"), `pair` ("A linear pair makes 180°"). Right: `vertical`. Wrong: `perp`.
- After: in the figure, ∠AOD and ∠BOC get gold arcs, ∠AOC and ∠BOD pink; the sides flash in opposite pairs, OA with OB and OC with OD; "vertical angles" writes.
  - Learn after (right): "Yes. ∠AOD and ∠BOC face each other across O with opposite sides: vertical angles. The page says they're equal."
  - Learn after (other): "Look at the pairs: ∠AOD and ∠BOC face each other across O, sides opposite. Vertical angles, claimed equal."
  - Teach after: "Two pairs of vertical angles."
- Ask: Which angles does the page claim are equal? What are they called?
- Answer: ∠AOD = ∠BOC and ∠AOC = ∠BOD: the two pairs of vertical angles.

**4. `pair-sum`** · explore
- Screen: a fresh figure (World): a line through O with opposite rays OA and OC, and a ray OB with a handle; a pink arc ∡AOB and a gold arc ∡BOC with live measures; a live line "$120 + 60 = 180$". Counter "places 0 of 3".
- Learn: "∠AOB and ∠BOC are a linear pair: OA and OC are opposite rays. Drag ray OB to three places and watch the two measures."
- Teach: "Drag ray OB to three places."
- Interaction: `fan.drag('B', { range: [5, 175], snap: 5 })` in `ctx.explore({ done: () => places.size >= 3 })`. Progress captions: "{p} + {q} = 180. Try another place." / "Always 180: the two angles of a linear pair are supplementary. Tap the arrow to continue." (teach: "Drag {3 − n} more times." / "Three places. Continue."). After the third place a half protractor fades in on O: OC at teal 0, OA at teal 180, OB at b, "$(180 - b) + b = 180$". Right: `h.drag([1.5, 2.598], [2.121, 2.121])` (135 + 45), `h.drag([2.121, 2.121], [-0.521, 2.954])` (80 + 100), `h.drag([-0.521, 2.954], [-2.598, 1.5])` (30 + 150); after each, check the counter, the lock and the numbers. Wrong falls back to right.
- Ask: Why do the two angles of a linear pair always add to 180°?
- Answer: Their outer sides are opposite rays, at 0 and 180 on a protractor; with the shared side at b, the measures are 180 − b and b, which add to 180. A linear pair is supplementary.

**5. `equal-pair`** · guess
- Screen: the same line with A and C; the grey guess ray waits at 40° from O.
- Learn: "Now drag ray OB so that the two angles of the linear pair are equal. Where does it go?"
- Teach: "Drag OB to make the two angles equal."
- Interaction: `AN.rayGuess({ at: [0, 0], base: 0, dir: 1, range: [5, 175], snap: 1, start: 40, r: 3.6 })`, `reveal(90, { tol: 2 })`. Right: `tapWorld([0, 3])` (90). Wrong: `tapWorld([1.5, 2.598])` (60).
- After: the blue ray at 90; two white squares; "$x + x = 180$, $2x = 180$, $x = 90$".
  - Learn after (right): "Straight up: x + x = 180, so each is 90°. If the two angles of a linear pair are equal, both are right angles."
  - Learn after (other): "At {x}° the angles are {x}° and {y}°. Equal means x + x = 180, so x = 90: both are right angles."
  - Teach after: "An equal linear pair."
- Ask: If the two angles of a linear pair are equal, what are they?
- Answer: Right angles: x + x = 180 gives x = 90.

**6. `cross`** · explore
- Screen: two lines cross at O (World): line SY fixed, line RT with a handle at T. Gold arcs ∡SOT and ∡YOR, pink arcs ∡TOY and ∡ROS, each with its live measure. Counter "places 0 of 3".
- Learn: "Two lines cross at O. Drag T to turn line RT to three places. Watch the four angles."
- Teach: "Drag T to three places."
- Interaction: `fan.drag('T', { range: [-5, 145], snap: 5 })` (R is T's `opposite`) in `ctx.explore({ done: () => places.size >= 3 })`. Progress captions: "Across from each other: {p} and {p}, {q} and {q}. Try another place." / "Every time: angles across match, and neighbors add to 180. Tap the arrow to continue." (teach: "Drag {3 − n} more times." / "Three places. Continue."). Right: `h.drag([1.928, 2.298], [2.819, 1.026])` (140 and 40), `h.drag([2.819, 1.026], [0.521, 2.954])` (80 and 100), `h.drag([0.521, 2.954], [-1.5, 2.598])` (40 and 140); checks as in `pair-sum`. Wrong falls back to right.
- Ask: What do you notice about the four angles?
- Answer: The angles across from each other (vertical angles) are always equal, and any two neighbors (a linear pair) add to 180°.

**7. `why`** · guess
- Screen: the proof figure with ∠1 and ∠3 gold and ∠2 pink; `W.proof` writes: 1 OB is opposite OA, OC is opposite OD (two lines cross at O); 2 ∠1 and ∠2 are a linear pair, ∠2 and ∠3 are a linear pair (definition of linear pair); 3 ∠1 and ∠3 are supplements of ∠2 (linear pairs are supplementary); 4 $\measuredangle 1 = \measuredangle 3$ (reason blank). Option boxes.
- Learn: "Why must they match? ∠1 and ∠3 are each a linear pair with ∠2. Which theorem finishes the argument? Tap it."
- Teach: "Tap the reason for the last step."
- Interaction: `W.options` ids `supp` ("Supplements of one angle are equal"), `comp` ("Complements of one angle are equal"), `subst` ("Substitution"). Right: `supp`. Wrong: `comp`.
- After: the blank fills blue; ∠2 flashes as the shared neighbor; "If two angles are vertical angles, then they are equal" writes under the table.
  - Learn after (right): "Yes: ∠1 and ∠3 are both supplements of ∠2, so they're equal. Vertical angles are always equal."
  - Learn after (comp): "Close, but these pairs add to 180°, not 90°: supplements. Supplements of the same angle are equal, so ∡1 = ∡3."
  - Learn after (subst): "Last lesson's theorem does it: ∠1 and ∠3 are supplements of the same angle, ∠2, so they're equal."
  - Teach after: "Vertical angles are equal."
- Ask: Explain why vertical angles are equal.
- Answer: Each one forms a linear pair with the same angle between them, so each is a supplement of that angle; supplements of the same angle are equal.

**8. `confess`** · reveal · CONFESSION
- Screen: the three crossings the learner made reappear as small ghost copies; then a line turns continuously through dozens more crossings, too many to count; the argument from `why` stays at the side with "∠2: any size" pulsing.
- Learn: "I have to confess: your three drags proved nothing. They showed three crossings out of infinitely many."
- Learn (then): "The argument never used the size of ∠2, so it covers every crossing at once. That's what a proof buys us."
- Teach: "Three crossings, or all of them?"
- Ask: Why is the argument better evidence than the drags?
- Answer: Dragging checks only the positions tried; the argument works for any size of ∠2, so for every pair of crossing lines.

**9. `converse`** · guess
- Screen: "If two angles are a linear pair, then they are supplementary." in white; under it the converse writes: "If two angles are supplementary, then they are a linear pair." Option boxes.
- Learn: "Linear pairs are supplementary. Is the converse true: are two supplementary angles always a linear pair? Tap your answer."
- Teach: "Tap: is the converse true?"
- Interaction: `W.options` ids `true` ("True"), `false` ("False"). Right: `false`. Wrong: `true`.
- After: the ramp from the last lesson slides in small with its gold 23° at the foot; a pink 157° angle draws far off on the roof's edge; "$23 + 157 = 180$" and "no common side" write.
  - Learn after (right): "False. The ramp's 23° and a 157° angle drawn anywhere else add to 180°, but share no side: not a linear pair."
  - Learn after (other): "Supplementary angles needn't touch: the ramp's 23° and a 157° angle elsewhere make 180°, with no common side."
  - Teach after: "Supplementary, but not a linear pair."
- Ask: State the converse of "linear pairs are supplementary". Is it true?
- Answer: "If two angles are supplementary, then they are a linear pair." False: two supplementary angles can be far apart, with no common side.

**10. `algebra`** · guess
- Screen: lines FB and AL cross at E (World); ∠FEA labeled $(x+120)^\circ$ and ∠BEL labeled $(24-5x)^\circ$, both gold. Option boxes.
- Learn: "EF and EB are opposite rays, and so are EA and EL. ∠FEA is (x + 120)° and ∠BEL is (24 − 5x)°. Find ∡FEA."
- Teach: "Tap the size of angle FEA."
- Interaction: `W.options` ids `d104` ("104°"), `d136` ("136°"), `d76` ("76°"). Right: `d104`. Wrong: `d136`.
- After: "vertical angles: equal" writes; $x + 120 = 24 - 5x$, $6x = -96$, $x = -16$; both labels become 104°; the other pair fills in pink, 76°.
  - Learn after (right): "104°. Vertical angles are equal: x + 120 = 24 − 5x, so x = −16. Then −16 + 120 = 104 and 24 + 80 = 104."
  - Learn after (d136): "That uses x = 16. But x + 120 = 24 − 5x gives 6x = −96, so x = −16, and both angles are 104°."
  - Learn after (d76): "76° is the angle next door. ∠FEA and ∠BEL are vertical, so equal: x = −16, and each is 104°."
  - Teach after: "x = −16; each angle 104°."
- Ask: Find x, ∡FEA and ∡BEL.
- Answer: Vertical angles are equal: x + 120 = 24 − 5x, so 6x = −96 and x = −16; ∡FEA = ∡BEL = 104°. (x may be negative; the angles may not.)

**11. `your-turn`** · guess · YOUR TURN
- Screen: two lines crossing; ∠1 and ∠2, a pair of vertical angles, marked gold with "?". Option boxes.
- Learn: "Your turn. ∠1 and ∠2 are vertical angles, and they're also complementary. How big is each? Tap your answer."
- Teach: "Your turn: vertical and complementary?"
- Interaction: `W.options` (`markWrong: true`) ids `d45` ("45°"), `d90` ("90°"), `d135` ("135°"). Right: `d45`. Wrong (tempting): `d90`.
- Tempting wrong answer: 90°, reading "vertical" as "upright", so the lines must be perpendicular.
- After: "equal" and "add to 90°" write; the lines turn until ∠1 and ∠2 are 45° each; "$x + x = 90$, $x = 45$"; the other two angles fill in pink, 135° each.
  - Learn after (right): "45°: vertical angles are equal, and complementary ones add to 90, so x + x = 90. The other two angles are 135°."
  - Learn after (d90): "'Vertical' here doesn't mean upright: it means across from each other. They're equal and add to 90: 45° each."
  - Learn after (d135): "135° is each of the other two angles. ∠1 and ∠2 are equal and add to 90°, so each is 45°."
  - Teach after: "45° each, and 135° each."
- Ask: Two vertical angles are complementary. Find all four angles at the crossing.
- Answer: The pair: x + x = 90, so 45° each; the other two are their supplements, 135° each.

**12. `two-r`** · guess
- Screen: the page returns; line 4, "∠AOD + ∠AOC = 2∠R", glows; the figure has no point R. Option boxes.
- Learn: "Back to the page. It writes ∠AOD + ∠AOC = 2∠R, but the figure has no point R. What could 2∠R mean? Tap it."
- Teach: "Tap what 2∠R means."
- Interaction: `W.options` ids `right2` ("Two right angles: 180°"), `atR` ("Twice an angle at a point R"), `ray` ("An angle on a ray named R"). Right: `right2`. Wrong: `atR`.
- After: ∠AOD (gold) and ∠AOC (pink), a linear pair along line CD, light up in the figure; two white right-angle squares appear side by side and fill the same straight angle; "$2\angle R = 2 \times 90^\circ = 180^\circ$".
  - Learn after (right): "Yes: R stands for a right angle, so 2∠R is two right angles, 180°. ∠AOD and ∠AOC are a linear pair."
  - Learn after (other): "There's no point R. R stands for a right angle: 2∠R is two right angles, 180°, what a linear pair adds to."
  - Teach after: "2∠R: two right angles."
- Ask: What does 2∠R mean on the page? Why does ∠AOD + ∠AOC equal it?
- Answer: Two right angles, 180°. ∠AOD and ∠AOC are a linear pair, so they are supplementary.

**13. `resolve`** · HOOK RESOLVED
- Screen: the page again; each line in turn gets a thin blue box and a short English gloss in white beside it (on a narrow stage, under the page, one at a time): "Theorem: vertical angles are equal." "Given: lines AB and CD meet at O." "Prove: ∠AOD = ∠BOC, ∠AOC = ∠BOD." "∠AOD and ∠AOC: a linear pair, 180°." "∠BOC and ∠AOC: a linear pair, 180°." "So ∠AOD = ∠BOC: take ∠AOC from both." "Likewise ∠AOC = ∠BOD."
- Learn: "Back to the page. Now you can read it: vertical angles are equal, because both are supplements of the same angle, ∠AOC."
- Teach: "The page, decoded."
- Ask: Retell the page's proof in English.
- Answer: AB and CD meet at O. ∠AOD + ∠AOC = 180° and ∠BOC + ∠AOC = 180° (linear pairs), so ∠AOD = ∠BOC; in the same way ∠AOC = ∠BOD. Vertical angles are equal.

**14. `teaser`** · TEASER
- Screen: a line-art cube draws on edge by edge; at two crossings its edges pass the wrong way (a back edge in front).
- Learn: "Next: a cube that can't exist. Some of its edges are parallel, some perpendicular, and two of them cross impossibly."
- Teach: "Next: Parallel and Perpendicular Lines."
- Ask: What looks wrong with this cube?
- Answer: At the two crossings, the edges pass in front of each other in a way no real cube allows. The next lesson starts there.
- Alternative if 03-6 is not built (Q1): Screen: a spiky star-shaped solid of many triangles turns slowly. Learn: "Next chapter: a star-shaped solid found in 1809, built of triangles. When are two triangles exactly alike?" Teach: "Next: Chapter 4, Congruent Triangles."

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `claim` | `clickSel('[data-opt="vertical"]')` | `clickSel('[data-opt="perp"]')` |
| `pair-sum` | the three ray drags (counter, lock and number checks) | falls back to right |
| `equal-pair` | `tapWorld([0, 3])` | `tapWorld([1.5, 2.598])` |
| `cross` | the three drags of T (counter, lock and number checks) | falls back to right |
| `why` | `clickSel('[data-opt="supp"]')` | `clickSel('[data-opt="comp"]')` |
| `converse` | `clickSel('[data-opt="false"]')` | `clickSel('[data-opt="true"]')` |
| `algebra` | `clickSel('[data-opt="d104"]')` | `clickSel('[data-opt="d136"]')` |
| `your-turn` | `clickSel('[data-opt="d45"]')` | `clickSel('[data-opt="d90"]')` |
| `two-r` | `clickSel('[data-opt="right2"]')` | `clickSel('[data-opt="atR"]')` |

**Teacher's guide summary.**
- Big idea: the two angles of a linear pair are supplementary, and if they are equal each is a right angle; vertical angles are equal, because each is a supplement of the same angle. Time: about 12–15 minutes.
- Concepts and how they are covered: *linear pairs are supplementary* (`pair-sum`: explored, then read off a protractor; `two-r`); *an equal linear pair is two right angles* (`equal-pair`); *vertical angles are equal* (`claim`, `cross`, `why`: claimed by the page, seen by dragging, then argued); *measuring is not proving* (`confess`); *a converse need not be true* (`converse`); *solving with vertical angles* (`algebra`, `your-turn`).
- Examples and how they are covered: the page in Chinese (hook, `two-r`, resolve); the linear pair AOB and BOC; lines SY and RT; ∠1, ∠2, ∠3; the ramp's 23° and a stray 157°; ∠FEA and ∠BEL; two vertical angles that are complementary.
- Where students go wrong: reading "vertical" as "upright"; thinking supplementary angles must be a linear pair; solving x + 120 = 24 − 5x as x = 16 (a sign slip); rejecting x = −16 because it is negative (x may be negative, the angles may not); taking a few drawings as proof.
- Background for the teacher (beyond the lesson): according to Proclus, Thales (sixth century BC) discovered that vertical angles are equal, and Euclid proved it (*Elements* I.15). Measuring a straight angle as "two right angles", as the page does, is Euclid's own way: he never uses degrees. The inverse of the vertical-angle theorem ("if two angles are not vertical angles, they are not equal") is false; its contrapositive ("if two angles are not equal, they are not vertical angles") is true, as the contrapositive of a true statement always is (Chapter 1). The page in the lesson is our own re-setting, in modern Chinese, of the kind of page the lesson's source shows. Follow-up: LA and LE are opposite rays, ∡TLA = (6x − 1)°, ∡TLE = (20x − 1)° (a linear pair: x = 7, 41° and 139°).

---

### 3.6 `03-6-parallel-and-perpendicular-lines` — "Parallel and Perpendicular Lines"

**Borrowed from the source.**
- Opening scene: part of a 1958 print by a Dutch artist, in which a young man holds a strange cube-like frame that is unlike any real cube. It is based on a drawing of a cube in which edges appear to cross in two places; in a real cube the edges at those crossings could pass one of two ways, and the artist chose a third, impossible combination. A puzzle at the end of the problems shows a photograph of a real wooden crate built like the impossible cube: the crate exists, but not everything in it is what it seems; how could it be built and photographed?
- The text: some edges of a cube are parallel because they lie in parallel lines; two lines are parallel iff they lie in the same plane and do not intersect (symbol ∥; rays and segments are parallel iff their lines are); other edges are perpendicular; two lines are perpendicular iff they form a right angle (symbol ⊥); if AB and CD meet at O and ∠AOC is a right angle, then ∠AOD and ∠BOC (linear pairs with it) and ∠DOB (vertical to it) are right angles too: perpendicular lines form four right angles; any two right angles are equal.
- Problems used: the edges of a cube that appear perpendicular to edge DL, parallel to it, and neither; four true-or-false statements about lines in a plane (two lines parallel to a third; two lines perpendicular to a third; a line perpendicular to one of two parallel lines; a line parallel to one of two perpendicular lines); the given and prove for the two theorems (in the guide).
- Not used: the quadrilateral PIKE and the four rays at T (figures not legible), the proofs to complete and write.

**Colors.** Periwinkle: edges and lines parallel to DL (and the plane they share, 12% fill). Gold: edges perpendicular to DL. Pink: edges that are neither. White: DL itself (3 px), the other edges, right-angle squares. Grey: hidden edges (dashed), idle marks.

**Line art.** A wireframe cube in oblique view, with hidden edges dashed; the impossible cube (every edge solid, small gaps showing which edge passes in front at each crossing); the same as a crate (each edge a double line, a plank); two hands at the sides of the impossible cube (`cube`); a spiky star-shaped solid for the teaser.

**World.** Cube `[-3.6, -3.2, 4.8, 4.4]`: front face D (−2, −2), K (2, −2), T (2, 2), L (−2, 2); back face offset (1.6, 1.2): B (−0.4, −0.8), R (3.6, −0.8), S (3.6, 3.2), E (−0.4, 3.2). Edges: DK, KT, TL, LD, BR, RS, SE, EB, DB, KR, TS, LE. Parallel to DL: KT, EB, RS. Perpendicular to DL: DK, DB, TL, LE. Neither: BR, SE, KR, TS. The two crossings in the drawing: EB with TL at (−0.4, 2), and BR with KT at (2, −0.8). Impossible cube: the same edges; at (−0.4, 2) TL passes in front (EB broken), at (2, −0.8) BR passes in front (KT broken). Three cubes `[-10.5, -3.5, 10.5, 3.5]`: three copies at 0.8 scale centered at x = −7, 0, 7: (1) the front edges pass in front at both crossings, (2) the back edges at both, (3) the impossible mix; each with a transparent hit box. Perpendicular lines `[-5, -5, 5, 5]`: O (0, 0), A at 180°, B at 0°, C at 90°, D at 270°, 4.4 long. `src/cube.js` holds the vertices, the edge list and the three classes, tested: 3 parallel, 4 perpendicular, 4 neither, and the crossings found with `G.segmentsCross`.

**Beats.**

**2. `cube`** · scene · HOOK
- Screen: the impossible cube draws on edge by edge (`LaggedStart`); small grey circles appear at its two crossings; two simple hands draw on at its sides, holding it.
- Learn: "A famous print shows a young man holding this cube. Look where its edges cross: no real cube could look like this."
- Teach: "An impossible cube."
- Ask: Where does the cube go wrong?
- Answer: At the two circled crossings; the next step compares them with real cubes.

**3. `which`** · guess
- Screen: the three cubes in a row (World), identical except at the two crossings.
- Learn: "These three cubes differ only at the two crossings. One of them can't be a real cube. Tap it."
- Teach: "Tap the cube that can't be real."
- Interaction: `W.choice` on the three cubes (`hitMode: 'all'` on each transparent box). Right: `tapWorld([7, 0])` (the third). Wrong: `tapWorld([0, 0])` (the second).
- After: cube 1's nearer face fills faintly (seen from above); cube 2's other square fills (seen from below); cube 3's fill flickers between the two and settles on neither; blue frame on cube 3, ✓ if picked.
  - Learn after (right): "Yes. The first is a cube seen from above, the second from below. The third mixes the two views: impossible."
  - Learn after (other): "That one's real: a cube seen from below. The third mixes two views, front edge in front at one crossing, back at the other."
  - Teach after: "Two real cubes and one impossible."
- Ask: Why is the third cube impossible?
- Answer: At one crossing the front face's edge passes in front; at the other, the back face's edge does. A real cube can be seen either way, but not both at once.

**4. `build`** · guess (held until `resolve`)
- Screen: the impossible cube alone again, drawn as a wooden crate of planks.
- Learn: "Could anyone build a real wooden crate that looks exactly like this in a photograph? Tap your answer."
- Teach: "Tap: could someone build it?"
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"); judged in `resolve`. Right: `yes`. Wrong: `no`.
- After:
  - Learn after: "Hold that thought. First, the two ways a cube's edges can relate: parallel and perpendicular."
  - Teach after: "Your answer, kept for later."
- Ask: Could a real crate look like this in a photograph?
- Answer: Hold the answer until the end of the lesson.

**5. `parallel`** · reveal
- Screen: a real cube (hidden edges dashed); edges DL and KT turn periwinkle; they extend into whole lines with arrowheads and run on, never meeting; the front face fills faint periwinkle (the plane holding both). "parallel" writes, then "$\overline{DL} \parallel \overline{KT}$".
- Learn: "Edges DL and KT lie in lines that never meet, however far they run, and both lie in one plane. Such lines are parallel."
- Teach: "Parallel edges."
- Ask: What two things make two lines parallel?
- Answer: They lie in the same plane, and they do not intersect.

**6. `perpendicular`** · reveal
- Screen: KT returns to white; edges DL and DK turn gold; a white square at D; "perpendicular" writes, then "$\overline{DL} \perp \overline{DK}$".
- Learn: "Edges DL and DK meet at D and form a right angle. Lines that form a right angle are perpendicular."
- Teach: "Perpendicular edges."
- Ask: What makes two lines perpendicular?
- Answer: They form a right angle (so they must meet).

**7. `four-right`** · guess
- Screen: lines AB and CD cross at O (World); a white square marks ∠AOC as a right angle; the other three angles carry grey arcs with "?". Option boxes.
- Learn: "AB ⊥ CD, so ∠AOC is a right angle. How many right angles do the two lines make in all? Tap your answer."
- Teach: "Tap how many right angles."
- Interaction: `W.options` ids `n1` ("1"), `n2` ("2"), `n4` ("4"). Right: `n4`. Wrong: `n1`.
- After: squares appear one at a time with small grey reasons: ∠AOD (a linear pair with ∠AOC: 180 − 90 = 90), ∠BOC (the same), ∠DOB (vertical to ∠AOC); "four right angles".
  - Learn after (right): "Four. ∠AOD and ∠BOC each make a linear pair with ∠AOC: 180 − 90 = 90. ∠DOB is vertical to ∠AOC: 90."
  - Learn after (other): "All four: ∠AOD and ∠BOC make linear pairs with ∠AOC (180 − 90 = 90), and ∠DOB is vertical to it."
  - Learn (then): "So perpendicular lines form four right angles. And any two right angles are equal: both measure 90°."
  - Teach after: "Four right angles."
- Ask: If AB ⊥ CD at O, why are all four angles right angles?
- Answer: ∠AOD and ∠BOC each form a linear pair with ∠AOC, so each is 180° − 90° = 90°; ∠DOB is vertical to ∠AOC, so it is 90°.

**8. `parallel-count`** · guess
- Screen: the real cube; edge DL white and thick, the rest white or dashed. Option boxes.
- Learn: "Back to the cube. How many of its other edges are parallel to edge DL? Tap your answer."
- Teach: "Tap how many edges are parallel to DL."
- Interaction: `W.options` ids `n1` ("1"), `n2` ("2"), `n3` ("3"), `n4` ("4"). Right: `n3`. Wrong: `n1`.
- After: KT, EB and RS turn periwinkle one at a time with a count; for EB, the left face fills to show the plane it shares with DL; for RS, the slice DLSR through the cube fills.
  - Learn after (right): "Three: KT, EB and RS. Each lies in one plane with DL and never meets it. RS shares a plane that slices the cube."
  - Learn after (other): "Three: KT, EB, and RS too. RS and DL lie in one plane, a slice through the cube, and never meet."
  - Teach after: "Three edges parallel to DL."
- Ask: Name the edges parallel to DL.
- Answer: KT, EB and RS: the other three upright edges.

**9. `plane-cards`** · guess
- Screen: the sorter deals four cards above two bins; a grey note above the bins: "all the lines lie in one plane".
- Learn: "Each card is about lines in one plane, like lines drawn on paper. Sort it: true or false?"
- Teach: "Sort each card: true or false."
- Interaction: `W.sorter` bins `true` ("true"), `false` ("false"); cards in deal order `c1` "Two lines parallel to a third line are parallel to each other." (true), `c2` "Two lines perpendicular to a third line are perpendicular to each other." (false), `c3` "A line perpendicular to one of two parallel lines is perpendicular to the other." (true), `c4` "A line parallel to one of two perpendicular lines is parallel to the other." (false). Right: `dragSel('[data-card="c1"]','[data-bin="true"]')`, then bins `false`, `true`, `false`. Wrong: `dragSel('[data-card="c1"]','[data-bin="true"]')`, then `true`, `true`, `true`.
- After: ✓ on right cards, blue copies for wrong ones, "n of 4 match"; for `c2` a small drawing: two lines perpendicular to a third come out parallel; for `c4`: a line parallel to one of two perpendicular lines is perpendicular to the other.
  - Learn after: "In a plane, two lines perpendicular to a third come out parallel, not perpendicular. Draw it and see."
  - Teach after: "Each card in its bin."
- Ask: In a plane, what can you say about two lines that are perpendicular to a third line?
- Answer: They are parallel to each other.

**10. `confess`** · reveal · CONFESSION
- Screen: back to the cube: edges DK and DB, both perpendicular to DL (gold, with squares at D), get a third white square between them on the bottom face. The card "Two lines perpendicular to a third line are parallel to each other." writes, and a grey line strikes through "parallel".
- Learn: "I have to confess: those cards only work in a plane. On the cube, DK and DB are both perpendicular to DL, and to each other."
- Learn (then): "In space, two lines perpendicular to a third needn't be parallel. Off the flat page, the rules change."
- Teach: "Off the page, on the cube."
- Ask: Find two cube edges that are both perpendicular to DL but not parallel to each other.
- Answer: DK and DB (or TL and LE): they meet, at D (or L), at a right angle.

**11. `your-turn`** · guess · YOUR TURN
- Screen: the cube; DL white; the 3 parallel edges periwinkle, the 4 edges meeting DL gold with squares; the remaining four edges grey. Option boxes.
- Learn: "Your turn. How many of the cube's other edges are neither parallel nor perpendicular to DL? Tap your answer."
- Teach: "Your turn: how many are neither?"
- Interaction: `W.options` (`markWrong: true`) ids `n0` ("0"), `n2` ("2"), `n4` ("4"), `n6` ("6"). Right: `n4`. Wrong (tempting): `n0`.
- Tempting wrong answer: 0, because every cube edge seems to run either along DL or square to it.
- After: BR, SE, KR and TS turn pink one at a time; for KR, DL's line and KR's line extend and pass each other without meeting, and no plane can be shaded through both.
  - Learn after (right): "Four: BR, SE, KR and TS. They never meet DL, so they make no angle with it, and no plane holds both."
  - Learn after (n0): "They look square to DL, but they never meet it, so they make no right angle with it. Nor do they share a plane: four."
  - Learn after (other): "BR, SE, KR and TS never meet DL (so not perpendicular) and share no plane with it (so not parallel): four."
  - Teach after: "Four edges: neither."
- Ask: Name the edges that are neither parallel nor perpendicular to DL, and explain.
- Answer: BR, SE, KR and TS. They do not meet DL, so they form no right angle with it (not perpendicular), and no plane contains both (not parallel).

**12. `resolve`** · HOOK RESOLVED
- Screen: the impossible crate returns. The view swings slowly to the side: the plank at one crossing turns out to be two pieces, one at the front of the crate and one at the back, with a gap; swinging back, the pieces line up and the crate looks impossible again. The learner's pick from `build` returns: blue frame on Yes, ✓ if picked.
- Learn: "Back to the crate. It can be built: one plank is cut in two, front and back. From exactly one spot, the pieces line up."
- Learn after (yes): "As you guessed: the photo shows a real crate. Only the camera's spot makes it look impossible."
- Learn after (no): "As a cube it's impossible, but the photo shows a real crate. The trick works only from the camera's spot."
- Teach: "The crate, from the side."
- Ask: How could such a crate be built and photographed?
- Answer: One way: the plank at one crossing is made of two separate pieces, one at the front and one at the back, and the camera is placed where they appear to line up.

**13. `teaser`** · TEASER
- Screen: a spiky star-shaped solid (a simplified great icosahedron in line art) turns slowly; its triangles flash one after another.
- Learn: "Next chapter: a star-shaped solid found in 1809, built of many triangles. When are two triangles exactly alike?"
- Teach: "Next: Chapter 4, Congruent Triangles."
- Ask: What would you check to be sure two triangles are exactly alike?
- Answer: Discussion; Chapter 4 answers it.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `which` | `tapWorld([7, 0])` | `tapWorld([0, 0])` |
| `build` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `four-right` | `clickSel('[data-opt="n4"]')` | `clickSel('[data-opt="n1"]')` |
| `parallel-count` | `clickSel('[data-opt="n3"]')` | `clickSel('[data-opt="n1"]')` |
| `plane-cards` | `dragSel('[data-card="c1"]','[data-bin="true"]')`, then bins `false`, `true`, `false` | `dragSel(…c1…, …true…)`, then `true`, `true`, `true` |
| `your-turn` | `clickSel('[data-opt="n4"]')` | `clickSel('[data-opt="n0"]')` |

**Teacher's guide summary.**
- Big idea: two lines are parallel when they lie in one plane and never meet, and perpendicular when they form a right angle; perpendicular lines form four right angles, and all right angles are equal. In space, two lines can be neither. Time: about 12–15 minutes.
- Concepts and how they are covered: *parallel needs one plane and no meeting* (`parallel`, `parallel-count`: the shared plane is shaded); *perpendicular means forming a right angle* (`perpendicular`); *four right angles; any two right angles are equal* (`four-right`: predicted, then argued with linear pairs and vertical angles); *facts about lines in a plane* (`plane-cards`: sorted); *space is different* (`confess`, `your-turn`); *a drawing can mislead* (`cube`, `which`, `build`, `resolve`).
- Examples and how they are covered: the impossible cube and the crate (hook and resolve); edges DL, KT and DK; AB ⊥ CD at O; the four statements about lines in a plane; the edges parallel, perpendicular and neither to DL.
- Where students go wrong: calling two lines parallel just because they don't meet (they must share a plane); calling edges perpendicular because they look square though they never meet; "two lines perpendicular to a third are perpendicular to each other" (in a plane they are parallel); thinking one right angle at a crossing says nothing about the other three.
- Background for the teacher (beyond the lesson): the print is M. C. Escher's lithograph *Belvedere* (1958); the impossible cube is sometimes called the Escher cube. Lines that neither meet nor are parallel are called skew lines; many solid-geometry books call skew lines at right angles "perpendicular" too, but by this course's definition perpendicular lines must meet. Euclid's twenty-third definition makes parallels straight lines in one plane that never meet however far they are extended. Given and prove, for the figure of AB and CD crossing at O: given AB ⊥ CD, prove ∠AOC, ∠AOD, ∠DOB and ∠BOC are right angles; given ∠1 and ∠2 are right angles, prove ∡1 = ∡2. The crate photograph is real; the lesson shows one way such a crate can be made.

## 4. Shared widgets needed

**Reused as they are.** From `lessons/shared/src/`: `E.*` (mobs including `Arc`, `Create`/`Write`/`FadeIn`/`FadeOut`/`Transform`/`Rotate`/`Shift`/`Indicate`/`ShowPassingFlash`/`MoveAlong`, `LaggedStart`/`Succession`, `Label` for KaTeX, `Text`), `W.options` (every lesson), `W.sorter` (03-4 `kinds`, 03-6 `plane-cards`), `W.choice` (03-1 `off-ray` and `cat`, 03-6 `which`), `W.proof` (03-3 `proof` and `confess`, 03-4 `theorem5` and `confess`, 03-5 `why`), `W.mark`, `W.chevron` (arrowheads on rays), `W.draggable`, `W.local`, `W.base`, `NL.line` with `marker()` (03-2 `how-high`) and `look: 'ruler'` (03-2 `resolve`), `G.heading`, `G.segmentsCross`, `h.drag`, `h.tapWorld`, `h.clickSel`, `h.dragSel`, `ctx.ask` / `ctx.explore({ done })` / `ctx.say` / `ctx.poke`, `Q.beat()`. Everything lesson-specific (the Earth and Moon, the airliner and runway, the calculator, the time-zone globe, the car, ramp and house, the page in Chinese, the cubes and the crate, the star-shaped solid) stays in each lesson's `figures.js`.

`W.angleMarker` is not used in Chapter 3: its handle sits a fixed number of screen pixels from the vertex, so a walkthrough cannot aim a tap at it in world coordinates, and only the handle is draggable. `AN.rayGuess` below replaces it here (and could replace it everywhere later).

**New, and nothing else:** one file, `lessons/shared/src/angles.js`, exposing `window.AN`:
- `AN.arc` (§4.2): an angle mark (arc or right-angle square) with a label. Used by all six lessons.
- `AN.fan` (§4.3): rays from one vertex, with named points, arcs, tappable angle wedges and draggable rays. Used by 03-1, 03-2, 03-3, 03-5 and 03-6.
- `AN.protractor` (§4.4): a numbered half or full rotation of rays that can be shown, turned, flipped, slid onto an angle, read and turned by the learner. Used by 03-2, 03-3, 03-4 and 03-5.
- `AN.rayGuess` (§4.5): a guess widget in which the learner sets a ray's direction by tapping or dragging. Used by 03-3 (through `prot.marker`), 03-4 and 03-5.
- Pure helpers (§4.6), exported through `module.exports` in Node, as `numberline.js` does.
- `build.mjs`: `'src/angles.js'` goes right after `'src/numberline.js'` in both `SHARED_SCRIPTS` and `GUIDE_SCRIPTS`.
- Tests: `lessons/shared/test/angles.test.mjs` (`node:test`) on the pure helpers, using this chapter's numbers (§4.6); browser tests in the style of `numberline-ui.test.mjs` for `AN.arc` (live label, the automatic right-angle square at 90°, `dir` on a straight angle), `AN.fan` (`turn`, `opposite`, `sector` hits and `sectorPoint`, `drag` with snap, range clamp without wrapping, keys, `onRelease`), `AN.protractor` (`turn`, `flip` and `moveTo` keep readouts right; a readout hides outside a half protractor; `rotate` drag, snap, bounds and keys) and `AN.rayGuess` (tap, drag, clamp without wrapping, keys, rebuild through `setDraft`, `reveal` with a number and with a range, `judge`, `markWrong`).
- No new walkthrough helper: `h.tapWorld`, `h.drag` and `h.clickSel` cover every Chapter 3 action.

### 4.1 Contract every new widget keeps (as Chapters 1 and 2)

- Angles are in degrees; a heading is measured counterclockwise from +x in world units (y up), as `G.heading`. A numbering is `{ base, dir }`: coordinate c lies at heading `base + dir · c`.
- The guess widget (`AN.rayGuess`) is built on `W.base()`: `draft` (undefined until the learner acts), `setDraft(v)`, `on(fn)`, `onChange` (owned by the player), `emit()`, `lock()`, `destroy()`, `mobs`; its draft is a number, so `ctx.ask(widget, { default })` works unchanged, and on rebuild the player calls `setDraft(saved)` then `lock()`.
- The explore widgets (`fan.drag`, `prot.rotate`) are also built on `W.base()`: `on(fn)` fires on every move, `lock()` ends them; the lesson counts distinct releases (`onRelease`) for its counter and calls `ctx.poke()`.
- `setDraft(v)`, every `set(...)` and every instant setter redraw the final state at once; every method that returns an Anim has an instant end state when `scene.instant` is true, so rebuilds and resizes are exact.
- Sizes are CSS px × `scene.uiScale`. Colors: idle `#888888`; the learner's guess `#FFFF00`; revealed truth `#58C4DD`; ✓ via `W.mark(…, true)`; ✗ only when `markWrong` is true. Every other color is the lesson's (`color` options), default white.
- Labels beside arcs and rays (names, measures, coordinates) are KaTeX, placed in px from the figure, so they keep their size at any zoom.
- Every tappable or draggable element has a role (`button` or `slider`), `tabindex="0"`, an `aria-label`, the keyboard use listed, and loses them on `lock()`.
- Data attributes for walkthroughs: `data-ray`, `data-sector`, `data-prot`, `data-track`, `data-marker` (listed per widget).
- Every widget returns `region(pad)`, its world box including labels (converted at the current camera scale), for `ctx.frame` and for `check.config.mjs` `figure`.

### 4.2 `AN.arc(scene, v, p, q, opts)` — an angle mark

- `v`, `p`, `q`: world points, or functions returning them (followed live). The mark sits at `v` and runs from the direction of `p` to the direction of `q`.
- `opts`:
  - `dir`: `'short'` (default: the side under 180°), `'ccw'` or `'cw'` (turn that way from p's direction; needed for a straight angle, whose two sides are both 180°).
  - `rpx` (radius in px, default 34; nested marks use 34, 46, 58), `color` (default `#FFFFFF`), `width` (px, 2.5), `fill` (0 to 1: opacity of a wedge fill in `color`, default 0), `z` (12).
  - `right`: `'auto'` (default: when the measure is within 0.25° of 90, a small parallelogram with sides 0.7 × rpx along the two sides replaces the arc; it is a square on screen whenever the two sides are at 90° on screen, and follows the faces of an oblique drawing), `true`, or `false`.
  - `label`: a KaTeX string; `'measure'` (the live measure, written `NL.fmt(m)°`); a function `(m) => KaTeX`; or `''` (none). `labelColor` (default `color`), `labelGap` (px beyond the arc along its bisector, default 14).
- Returns a mob (it owns its label) with:
  - `deg()` → the current measure (0 to 180 for `'short'`, 0 to 360 otherwise).
  - `show(opts)` → Anim: the arc draws on from p's side (`Create`), then the label writes. `hide()` → Anim. `flash()` → Anim (`Indicate`).
  - `set(opts)` → instant change of any option (color, label, rpx, fill).
  - `mid(t = 1)` → the world point on the arc's bisector at `t` × its radius (px converted at the current camera scale), for anything the lesson places itself.

### 4.3 `AN.fan(scene, opts)` — rays from one vertex

- `opts`: `at` (the vertex, world, default `[0, 0]`); `name` (KaTeX label of the vertex, default `''`); `nameDeg` (direction of that label from the vertex; default the middle of the widest gap between rays); `len` (default ray length, world units, 4); `numbering` (`{ base, dir }`, default `{ base: 0, dir: 1 }`; a protractor built on the fan shares it, §4.4); `rays` (below); `z` (10).
- Each ray: `{ id, deg | coord, len, name, at, dot, color, width, arrow, dash, opposite }`:
  - `deg` its heading, or `coord` its coordinate under the numbering;
  - `len` (default the fan's); `name` (KaTeX label of a point on the ray, e.g. `'B'`), `at` (that point's distance from the vertex, default 0.82 × len; it may exceed `len`, and then the label sits beyond the tip with no dot, as for the hour labels in 03-3); `dot` (default true when named and `at` ≤ `len`);
  - `color` (`#FFFFFF`), `width` (px, 2), `arrow` (default true: an open arrowhead at the tip, from `W.chevron`), `dash` (default false);
  - `opposite`: the id of another ray. This ray always points exactly the other way, so the two make one line that turns as one (03-5 `cross`).
- Returns `fan`:
  - `mobs`; `ray(id)` → `{ id, deg(), coord(), tip(), point(t), mobs }` (`point(t)`: the world point `t` units out along the ray).
  - `show({ ids, lag = 0.15 })` → Anim: the rays grow out of the vertex (`Create`, staggered), then arrowheads, dots and names. `hide()` → Anim. `add(ray)` → Anim (draws one new ray on). `remove(id)` → Anim.
  - `turn(id, deg, opts)` → Anim: the ray (and its `opposite`) rotates to a new heading; arcs, sectors and readouts follow. `turnTo(id, { coord }, opts)` the same by coordinate. `set(id, deg)` instant.
  - `angle(a, b)` → the measure in degrees (0 to 180) between rays `a` and `b`. `coordOf(id)` → coordinate under the numbering.
  - `arc(a, b, opts)` → an `AN.arc` between rays `a` and `b` that follows them (same options).
  - `sector(a, b, opts)` → an invisible wedge between rays `a` and `b` (radius `opts.r`, default 0.6 × the shorter ray; `dir` as in `AN.arc`) with `hit: 'all'`, to be passed to `W.choice` as an item's `hit` (the item's `mob`, which `W.choice` turns yellow when picked, is the matching arc). DOM: `data-sector="<a>-<b>"`. `sectorPoint(a, b, t = 0.5)` → the world point on that wedge's bisector, `t` × the shorter ray's length from the vertex: where a walkthrough taps.
  - `drag(id, opts)` → explore widget: the ray turns about the vertex under the pointer. A press counts anywhere on the ray (a hit band 30 px × uiScale wide along it) or on a 26 px handle circle at its tip; while dragging, the ray points at the pointer's heading from the vertex, whatever the pointer's distance. `opts`: `range: [d0, d1]` (headings, d0 < d1; values below 0 allowed) or `coords: [c0, c1]` (under the numbering), clamped to the angularly nearer end and never wrapping; `snap` (degrees, default 1); `onRelease({ id, deg, coord })`; `label` (aria-label). `on(fn)` fires on every move with `{ id, deg, coord }`; `lock()`. Keys: ←/↓ and →/↑ step by `snap` (Shift: 5 ×). A ray with an `opposite` drags its partner along. DOM: the band and the handle carry `data-ray="<id>"`, role `slider`, `aria-valuenow` (the coordinate). The walkthrough uses `h.drag(pointOnRay, target)` with world points.
  - `region(pad = 0.6)` → world box of the rays, names and arcs.

### 4.4 `AN.protractor(scene, opts)` — a numbered rotation of rays

- `opts`: `at` (center, world) or `fan` (a fan whose vertex and numbering it takes and then shares: turning the protractor changes the fan's coordinates, not its rays); `r` (outer radius, world, default 4); `kind` (`'half'`, default, or `'full'`); `base`, `dir` (the numbering, default 0 and 1); `ticks: { every = 5, minor = 1, label = 10 }` (`minor` ticks are drawn only while 1° spans at least 4 px on screen; `label` is a step or an array of coordinates; on a stage under 700 px wide the default label step is 30); `spokes` (0, or a step in degrees: faint grey rays from the center at that spacing, for the "rotation of rays" picture; 10 in 03-2); `color` (band and ticks, `#888888`); `numColor` (`#888888`); `size` (number px, 14; 12 narrow; × uiScale); `id` (`'prot'`); `z` (8, under the rays).
- Look: a hollow grey band from 0.8 r to r; for `'half'` a semicircle from coordinate 0 to 180, closed by a straight baseline through the center; a small cross at the center; ticks hang inward from the outer edge; numbers sit inside the band, upright.
- Returns `prot`:
  - `mobs`; `state()` → `{ at, base, dir }`; `set({ at, base, dir })` instant.
  - `coord(heading)` → the coordinate (in [0, 360)) of a world heading; `heading(c)` → the world heading of coordinate `c`; `point(c, t = 1)` → the world point at coordinate `c`, `t` × r from the center.
  - `show({ runTime })` → Anim (band `Create`, ticks `LaggedStart`, numbers `Write`). `hide()` → Anim.
  - `turn(dDeg, opts)` → Anim: the numbering rotates by `dDeg`; band, ticks, numbers and readouts move together.
  - `flip(opts)` → Anim: a half protractor stays where it is and renumbers the other way (c becomes 180 − c; the numbers fade and rewrite).
  - `moveTo({ at, base, dir }, opts)` → Anim: slides and turns onto another vertex. This is how a protractor is placed on an angle (03-2 `longer`, `confess`; 03-4 `wall`, `supplement`); the learner never has to carry it there.
  - `readout(fan, ids, opts)` → mob: for each listed ray, its coordinate written where the ray crosses the band, live, in `opts.color` (default teal `#5CD0B3`), hidden while the ray lies outside a half protractor. `values()` → `{ [id]: coordinate }`. `show()` / `hide()` → Anims.
  - `rotate(opts)` → explore widget: drag anywhere on the band to turn the numbering about the center; the turn is the change in the pointer's heading about the center, snapped. `opts`: `snap` (degrees, 5), `bounds: [baseMin, baseMax]`, `onRelease(state)`. `on(fn)` fires with `state()` on every move; `lock()`. Keys: ←/→ by `snap` (Shift: 5 ×). DOM: the band's hit path carries `data-prot="<id>"`, role `slider`. The walkthrough drags with `h.drag` between world points inside the band (03-2 `turn`).
  - `marker(opts)` → an `AN.rayGuess` bound to this protractor (`at`, `base`, `dir` and `r` taken from it); its `draft` and readout are the coordinate.
  - `region(pad = 0.4)`; `on(fn)` fires with `state()` whenever the numbering moves.

### 4.5 `AN.rayGuess(scene, opts)` — the learner sets a direction

- `opts`: `at` (the vertex); `base` (the heading of value 0, default 0); `dir` (1 or −1, default 1); `range` (default `[0, 180]`); `snap` (1); `start` (the grey ray shown before the learner acts; default the middle of `range`); `r` (the guess ray's length, world, default 4); `hit: [inner, outer]` (the band, in units of `r`, where taps and drags count; default `[0.25, 1.15]`); `readout` (default true: the value in yellow just beyond the tip, formatted by `fmt`, default `NL.fmt(v) + '°'`, or plain when made by `prot.marker`); `arc` (default false; true adds a yellow arc from the value-0 direction to the guess, at 40 px, for "open the angle" guesses such as 03-4 `wall`); `id` (`'g'`); `label` (aria-label).
- Behavior: a tap anywhere in the sector (inside `range` and the band) puts the ray there; dragging anywhere in the sector moves it; a point outside `range` clamps to the angularly nearer end, never wrapping. Keys: ←/→ by `snap` (Shift: 5 ×), Home/End jump to the ends. `draft` is the snapped value.
- `reveal(truth, { tol = 0, markWrong = false, open = false, label })` → Anim. `truth` is either a number (a blue ray draws on at `truth` with its value, or `label`, in blue; ✓ beside the readout when |draft − truth| ≤ `tol`) or a range `[lo, hi]` (a blue wedge from `lo` to `hi`; ✓ when the draft is inside it, strictly when `open`). ✗ only with `markWrong`. `judge()` → `'right'`, `'wrong'`, or undefined before `reveal`.
- DOM: the sector's hit path carries `data-track="<id>"`; the tip handle `data-marker="<id>"` (role `slider`, `aria-valuenow`), as `NL` markers do. The walkthrough taps world points, `h.tapWorld(AN.polar(at, 0.8 * r, heading))`, written out as numbers in each lesson's table.
- `region(pad = 0.5)`.

### 4.6 Pure helpers (also `module.exports` in Node)

- `AN.polar(at, r, deg)` → `[x, y]`.
- `AN.norm(deg)` → the same direction in [0, 360). `AN.gap(h1, h2)` → the angle in [0, 180] between two headings.
- `AN.coord({ base, dir }, heading)` → coordinate in [0, 360). `AN.heading({ base, dir }, c)` → heading.
- `AN.between(a, b, c)` → true when a < b < c or a > b > c.
- `AN.halfRotation(headings)` → `{ base, coords }`: the half-rotation that holds every heading (numbered counterclockwise from `base`, the first ray after the widest gap between neighbors), with each heading's coordinate in the same order as given; or `null` when the widest gap is under 180°, so no half-rotation holds them all. Tests (03-3's rays: 3 p.m. 315°, 10 p.m. 60°, the date line): date line at 210° (8 a.m.) → `null`; at 0° (6 p.m.) → `base` 315, coords 0, 105, 45; at 270° (noon) → `base` 270, coords 45, 150, 0.
- `AN.dms(deg, { seconds = false })` → plain text with true primes, rounded to the nearest minute (or second) and carrying 60 upward. Tests: 9.5 → "9°30′"; 20.7 → "20°42′"; 5.2 → "5°12′"; 11.35 → "11°21′"; 0.05 → "0°3′"; 100/3 → "33°20′"; 18.75 → "18°45′"; 0.1 with seconds → "0°6′0″".

## 5. Open questions for the owner

1. **Q1 (scope): the sixth lesson.** The work order listed five lessons; the source's Chapter 3 has six, the last being Parallel and Perpendicular Lines. Default: all six are built, 03-5 teases 03-6, and 03-6 teases Chapter 4. If the owner wants five, drop 03-6 and use 03-5's alternative teaser.
2. **Q2 (03-2): the opening comic strip.** Only the credit line of the source's opening comic survives in the text copy, so its scene is unknown. Default: the lesson opens with the 3° landing from the same lesson's closing puzzle, and tells the 360 history from its first paragraph in `degree`.
3. **Q3 (03-2): computed numbers and the steep first picture.** The source asks for an estimate from a scale drawing; the lesson shows the drawing and states "about 1,100 feet", computed as 4 × 5,280 × tan 3° ≈ 1,107 and marked as computed in the guide. The hook's picture is drawn at 15° on purpose (so the plane is visible), and the confession owns up to it. Default: as designed.
4. **Q4 (03-5): the page in Chinese.** The source shows a printed page from a Chinese geometry book; we do not copy it. Default: the page is re-set in our own wording in modern simplified Chinese (§3.5 World), which a reader of Chinese should check before release. Chinese characters use the system's fonts (Windows and phones have them); the Linux machine that runs the walkthrough checker may need a Chinese font installed for its screenshots (for example the Noto CJK fonts), or the seven lines can be stored as SVG outlines instead. The alternative, if the owner prefers no Chinese at all, is to draw the words as grey placeholder bars, which loses the point of the scene.
5. **Q5 (03-1, 03-4, 03-6): photographs and the print.** The Earth-and-Moon photograph, the 1902 car photograph, the artist's print and the crate photograph are all redrawn as new line art. The crate's construction in 03-6 `resolve` (one plank cut in two, front and back) is one way to do it; the source leaves it as a puzzle. Default: as designed.
6. **Q6 (03-1): counting straight angles.** `your-turn` counts six angles at a crossing of two lines, including the two straight angles, following the definition (any two rays with one endpoint) and the source's own question about opposite rays U-R-N. Please confirm against the source's answer key if it is available; if the source counts four, the beat changes to ask about the four corners and the confession stays as it is.
7. **Q7 (notation).** The lessons write ∡ABC for a measure, as the source does; many classrooms use m∠ABC. Default: ∡, with a note in every guide.
8. **Q8 (figures not legible).** Several problem figures are not legible in the text copy and are not used: the coordinate figures in the Protractor Postulate and Betweenness of Rays problems, the naming figure in Complementary and Supplementary Angles, and the quadrilateral PIKE and the four rays at T in Parallel and Perpendicular Lines. With the printed pages, some could replace or follow a guess beat.
