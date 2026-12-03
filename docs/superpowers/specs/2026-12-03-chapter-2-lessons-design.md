# Chapter 2 lessons: design (points, lines, and planes)

Date: 2026-12-03. Status: draft for the owner's review. Each decision is marked **owner** (the owner decided it) or **call** (Claude decided it; the owner can change it).

## 1. Scope

Six lessons follow Chapter 1, one per lesson of the source's Chapter 2, in its order. Chapter 2 starts the geometry proper: the undefined terms and the first postulates, coordinates and distance on a line, the properties of equality, betweenness, segments and midpoints, and polygons. **(owner)**

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `02-1-points-lines-and-planes` | Points, Lines, and Planes | 1 + 13 |
| `02-2-the-ruler-postulate` | The Ruler Postulate | 1 + 13 |
| `02-3-properties-of-equality` | Properties of Equality | 1 + 12 |
| `02-4-betweenness-of-points` | Betweenness of Points | 1 + 12 |
| `02-5-line-segments` | Line Segments | 1 + 12 |
| `02-6-polygons` | Polygons | 1 + 14 |

Every scene, example and number comes from the source lesson's opening scene, its text or its exercises, described here in our own words; the lessons redraw every scene as new line art and rewrite every sentence. A few numbers are computed rather than read (the straight-line mileage between cities in 02-4); each is marked where it is used. Where the source's scene cannot be drawn as it is (a real film star's portrait, comic-strip characters) or is not legible in the text copy, section 5 lists it as a question for the owner, with the default the build uses until the owner answers. **(owner: stay with the source; call: the flags)**

Out of scope: code, commits, Chapter 3.

## 2. Rules every Chapter 2 lesson shares

### 2.1 Structure **(owner)**

- **Beat 1 is always `Q.beat()`**, the shared opening quote (`lessons/shared/quotes.json`; all six Chapter 2 entries exist, with `ask`/`answer` that already match the beats below: the ruler sliding from 6/9 to 4/7, the three cities, Zeno's halving, the 33-gon). It is not designed here. Beat numbers below start at 2 and are the step numbers the teacher's guide prints.
- Each lesson opens with the source's everyday scene (**HOOK**), asks before telling (the learner's yellow guess stays on screen beside the blue truth), names an idea only after the learner has seen it, has one **CONFESSION** ("I have to confess"), one **YOUR TURN** whose tempting wrong answer gets its own caption, returns to the hook (**HOOK RESOLVED**) and ends on a **TEASER**. The last lesson's teaser points to Chapter 3.
- Continuous flow: no title cards, chapter cards or section headings inside a lesson. A teaser previews the next lesson's scene; only its teach line names the next lesson.
- Every beat carries `guide {learn, teach, ask, answer}` plus a `screen` line for the guide (the *Screen* text below, shortened). Guess beats also have after-reveal captions, set with `ctx.say(learn, teach)`; a reveal beat with a second caption marks it *Learn (then)*. The guide prints the first caption.
- Files per lesson, as in the pilot: `lesson.config.json` (title = the lesson name only), `src/figures.js` (line art), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/`, plus `src/<topic>.js` for pure geometry where noted (unit-tested).

### 2.2 Colors **(owner: roles; call: quantity assignments)**

Fixed roles: background `#000000`; text and line art `#FFFFFF`; muted `#888888` (ruler bands and their numbers, idle option frames, context cities, refused joins); learner's guess `#FFFF00`; truth `#58C4DD`; right `#83C167` / wrong `#FC6255` only on the ✓ and ✗ marks.

Quantities (a quantity never changes color inside a lesson; coordinates are teal and distances gold wherever they appear):

| Color | 02-1 | 02-2 | 02-3 | 02-4 | 02-5 | 02-6 |
| --- | --- | --- | --- | --- | --- | --- |
| teal `#5CD0B3` | — | coordinates | left side of an equation | coordinates | coordinates | diagonals (and the triangles they make, 12% fill) |
| gold `#F0AC5F` | — | distances | right side of an equation | the path through the middle point (AB + BC) | the parts (halves, thirds) | perimeter |
| pink `#EE8FC6` | — | — | — | the direct distance (AC) | the whole segment's length | — |
| periwinkle `#8C93F5` | lines through the points, and their count | — | — | — | bisectors | — |
| lavender `#C08CE8` | the words point, line, plane; the plane's surface (15% fill) | — | — | — | — | — |

Lavender continues the previous lesson's teaser (Chapter 1's last lesson writes "point", "line", "plane" in lavender as undefined terms).

### 2.3 Judging **(owner, as in the pilot and Chapter 1)**

- Every guess is a real tap or drag (each lesson's table lists the walkthrough actions). Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal: the right answer is framed or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on the "your turn" beat** (`markWrong: true`).
- Numeric guesses on a number line are judged exactly (tolerance 0) unless the beat says "estimate" (then a tolerance is given and nothing is marked wrong).

### 2.4 Text budgets **(owner: limits; call: character counts)**

- Learn captions (after-reveal captions included): at most 2 lines at 1093 px and 3 at 360 px, so **at most 135 characters** (KaTeX counted as its rendered characters).
- Teach directions: one line at 1093 px, **at most 55 characters**; they say what to do or name what is on screen, never explain a concept. Readouts (numbers, "you / truth") still show in teaching mode: they are data.
- Option texts at most 40 characters, sorter cards at most 70.

### 2.5 Layout and devices **(owner: devices; call: details)**

- Windows laptop 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (options, sorter, proof table) return insets; each beat frames its world figure with them (`ctx.frame(region, { insets })`) so the subtitle band, side zones and widgets never cover the figure.
- Number lines are world figures (`NL.line`, §4). On a stage under 700 px wide they label only named points and every 5th or 10th tick (each beat says which), never every unit.
- `check.config.mjs` `figure` is the beat's world region (given with each lesson as *World*) while a world figure is on stage, else `null`.
- Teaching mode scales labels, dots and widgets by 1.25 (`scene.uiScale`); every widget in §4 honors it.

### 2.6 Drawings and words **(owner)**

- All line art is new: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`. People are simple stick-and-curve figures like the pilot's spotter and surfer. No likeness of a comic-strip character or of a real person, no copy of a photograph, cartoon or artwork.
- The source, its author, its title, page numbers and exercise numbers never appear on screen, in the guide, in file names or in code comments. Comic dialogue is retold in our own words.
- No proofs beyond what the source lesson itself does: the source proves the Betweenness of Points Theorem (one case, the other set as a problem) and the midpoint theorem, solves one equation with reasons, and sets the two-lines-meet-once argument and the line-counting reasoning as problems. Anything further is in the guide's "Background for the teacher" only.

## 3. The lessons

Beat format: **number. `id`** · kind · marker. *Screen* says what is on stage and how it animates. *Learn* is the subtitle (learning mode); *Teach* is the direction (teaching mode). *Ask* and *Answer* are for the teacher's guide. Guess beats add *Interaction* (widget, right and wrong walkthrough actions) and *After* (captions once the answer shows). Widget names refer to section 4 (`NL`, `W.connect`, `W.proof`) and to the Chapter 1 design's section 4 (`W.options`, `W.sorter`, `h.dragSel`).

---

### 3.1 `02-1-points-lines-and-planes` — "Points, Lines, and Planes"

**Borrowed from the source.**
- Opening scene: the desert of southern Peru, crossed by giant drawings of birds and other animals and by many long, astonishingly straight lines running every way, made more than 1,500 years ago for reasons no one knows. The makers probably stretched strings between posts, and two posts are enough to fix a string's direction.
- The text: point, line and plane are undefined, given meaning by postulates. Two points determine a line (exactly one line contains them), so a line is straight and endless (the arrowheads); a line has at least two points, in fact infinitely many; collinear and noncollinear points; three noncollinear points determine a plane, which is flat and has no edges (a drawn piece of it does); coplanar points; if two points lie in a plane, the line through them lies in the plane.
- Problems used: true or false about *any* two, three or four points (collinear, coplanar, determining a line or a plane); the argument that two lines cannot meet in two points (the source draws the two "lines" deliberately bent); the lines through 3, 4, 5, 6 and 10 points, no three collinear (3, 6, then the learner's 10, 15 and 45, with the reason); from the chapter review, why a camera tripod has three legs and what could happen with four.
- Not used: the photograph (redrawn as line art), the figures of planes meeting planes, the fill-in-the-blank postulates, the direct proof that a line and a point off it determine one plane.

**Colors.** Lavender: the words "point", "line", "plane", and the plane's surface. Periwinkle: lines the learner draws in the counting beats, and their count. Everything else white; desert contours grey.

**Line art (figures.js).** The desert from above: faint grey dune contours, a giant bird outline drawn as one continuous stroke in the manner of the desert figures (a new drawing), eight long straight lines crossing at different angles. Close-up: the ground line, wooden posts (narrow uprights with pointed tops) and a string that can lie slack or taut. A camera on a three-legged stand and on a four-legged stand, in an oblique view. A flat board (parallelogram in oblique view). Two pins.

**World.** Desert `[-10, -6, 10, 6]`. Posts: P1 (−6, −1), P2 (−2, 0), P3 (1.5, 0.15), P4 (6, 2) (P1, P2, P4 on one line; P3 is 0.70 units off it, below the string). Five points q1 (−4, −2), q2 (3, −3), q3 (5, 1.5), q4 (0, 4), q5 (−5, 2) (no three within 2.2 units of a line); clip box `[-8, -5, 8, 6]`. Six points (−4, −1.5), (−1, −3.2), (3, −2.6), (4.6, 0.8), (1, 3.4), (−3.2, 2.6), lines clipped to `[-8, -4.0, 8, 5]`. Count line: `NL.line({ y: -6.6, at: -7.5, unit: 0.5, span: [0, 30], ticks: { label: 5 } })`. Ten points: a regular decagon of radius 4. `src/points.js` holds these and is tested (no three collinear, with `G.collinear`).

**Beats.**

**2. `nazca`** · scene · HOOK
- Screen: grey dune contours draw on; eight long straight white lines draw across the stage one after another (`LaggedStart`, lag 0.3); then the bird outline draws as one continuous stroke.
- Learn: "In a desert in southern Peru, giant birds and long, perfectly straight lines were drawn 1,500 years ago. Nobody knows why."
- Teach: "Lines in the Peruvian desert."
- Ask: How could people make lines this long and this straight without machines?
- Answer: One likely way: stretch a string between posts and follow it. The lesson starts there.

**3. `posts`** · guess
- Screen: the camera dives to one line; the ground, a slack string, one post planted at the left with the string tied on. Option boxes below.
- Learn: "The makers probably stretched strings between posts. How few posts fix the direction of a straight string? Tap your answer."
- Teach: "Tap how many posts fix the string."
- Interaction: `W.options` ids `one` ("1 post"), `two` ("2 posts"), `three` ("3 posts"). Right: `two`. Wrong: `one`.
- After: with one post, the taut string sweeps once round it like a clock hand, leaving grey ghost copies; a second post plants and the string snaps straight and stays. If `three` was picked, a third post drops in exactly on the taut string.
  - Learn after (right): "Two. With one post the string can swing any way. A second post pins it: one straight string, one direction."
  - Learn after (one): "One post lets the string swing all the way round. A second post pins it: one straight string, one direction."
  - Learn after (three): "Three is more than you need. Two posts already pin the string; a third can only go where those two point."
  - Teach after: "One post, then two."
- Ask: How many posts fix the direction of a straight string?
- Answer: Two. One post lets it turn; two leave exactly one way to stretch it.

**4. `endless`** · reveal
- Screen: the posts shrink to dots A and B; the string becomes a white line that runs on past both dots to the stage edges; the camera pulls back and the line keeps going; arrowheads draw at both ends. Small dots then sprinkle along the line, more and more (`LaggedStart`), until they merge. "point" (by A) and "line" (by the line) write on in lavender.
- Learn: "Call the posts points and the string a line. Two points determine a line: exactly one line holds both. It's straight and never ends."
- Teach: "Two posts become a line."
- Ask: Why do we draw arrowheads on a line?
- Answer: To show that it goes on without end in both directions. A line also holds infinitely many points, not only the two we named.

**5. `odd-post`** · guess
- Screen: back on the ground: four posts P1–P4 in a long row (World), a coiled string at P1.
- Learn: "Four posts for one long line. A string will run from the first post to the last. Tap the post it will miss."
- Teach: "Tap the post the string will miss."
- Interaction: `W.choice` on the four posts (hit radius 22 px). Right: `tapWorld([1.5, 0.15])` (P3). Wrong: `tapWorld([6, 2])` (P4).
- After: the string stretches from P1 to P4, touching P2 and missing P3 by a visible gap (a short grey dashed gap mark); P3 framed blue, the pick yellow, ✓ if right. "collinear" writes under P1, P2, P4; then "noncollinear" beside all four.
  - Learn after (right): "Right: it misses the third post. P1, P2 and P4 lie on one line: they're collinear. With P3, the four are noncollinear."
  - Learn after (other): "It misses the third post. P1, P2 and P4 lie on one line: they're collinear. With P3, the four are noncollinear."
  - Teach after: "The string and the four posts."
- Ask: Which posts are collinear?
- Answer: P1, P2 and P4: one line contains all of them. No line contains all four posts, so the four are noncollinear.

**6. `tripod`** · guess
- Screen: a camera on a three-legged stand (oblique view); its three feet are white dots on the ground. Beside it the same camera on four legs, one leg a little short. Option boxes.
- Learn: "Camera stands have three legs. Why not four? If four legs aren't perfectly even, what happens? Tap your answer."
- Teach: "Tap what a four-legged stand does."
- Interaction: `W.options` ids `steady` ("It stands just as firm."), `wobble` ("It can rock."). Right: `wobble`. Wrong: `steady`.
- After: the four-legged stand rocks twice between two pairs of opposite feet (`rate.thereAndBack`); the three-legged one stays still. A lavender board slides under its three feet and settles flat.
  - Learn after (right): "Yes. Three feet always rest flat on the floor. A fourth foot can miss the floor's plane, and the stand rocks."
  - Learn after (other): "It can rock. Three feet always rest flat, but a fourth foot can miss the floor's plane, and the stand teeters."
  - Teach after: "Three legs and four legs."
- Ask: Why do camera stands have three legs?
- Answer: Three feet that are not in a line always fit one flat surface. Four feet need not lie in one plane, so the stand can rock.

**7. `plane`** · reveal
- Screen: three dots A, B, C (not in a line) on the lavender board, oblique view; the board's edges turn dashed and the board spreads past the stage (a drawn piece of an endless plane); a lavender "P" and the word "plane". Two pins D and E go into the board; a string pulls taut between them and lies flat in it, then extends along the board with arrowheads. "coplanar" writes in white by A, B, C.
- Learn: "Three noncollinear points determine a plane: flat, and endless every way. And a line through two of its points lies in it."
- Teach: "Three points and a flat board."
- Ask: A, B and C lie in plane P. What word describes them?
- Answer: Coplanar: one plane contains them all. And the line through any two points of P lies in P.

**8. `true-false`** · guess
- Screen: the board shrinks to the top; the sorter deals four cards above two bins.
- Learn: "Each card makes a claim about any points at all. Sort it: true or false?"
- Teach: "Sort each card: true or false."
- Interaction: `W.sorter` bins `true` ("true"), `false` ("false"); cards in deal order `c1` "Any two points are collinear." (true), `c2` "Any two points determine a plane." (false), `c3` "Any three points are coplanar." (true), `c4` "Any three points determine a plane." (false). Right: `dragSel('[data-card="c1"]','[data-bin="true"]')`, then bins `false`, `true`, `false`. Wrong: `dragSel` to `true`, then `true`, `true`, `true`.
- After: ✓ on right cards, blue copies for wrong ones, "n of 4 match". For `c2` a lavender board swings round the line through two points like a door on its hinge; for `c4` three dots in a row, the same swinging board.
  - Learn after: "Two points always lie on a line, three in a plane. But two points, or three in a row, lie in endlessly many planes."
  - Teach after: "Each card in its bin."
- Ask: Why don't any three points determine a plane?
- Answer: If the three are collinear, a plane can turn about their line like a door on its hinge: endlessly many planes contain them.

**9. `bent`** · reveal · CONFESSION
- Screen: two "lines" ℓ and m, with arrowheads, cross at A and again at B; both are visibly, gently curved; a grey "?" at B. Then both straighten (`Transform`) into straight lines through A: they now meet only at A, and B splits into two points, one on each line.
- Learn: "I have to confess: I drew these 'lines' bent so they cross twice. If two straight lines met at A and B, both would hold A and B."
- Learn (then): "That breaks our first postulate: two points determine exactly one line. So two lines meet in one point at most."
- Teach: "Two lines that seem to cross twice."
- Ask: Can two different lines meet in two points?
- Answer: No. Both lines would contain the same two points, but two points determine exactly one line. So two lines meet in at most one point.

**10. `five-lines`** · explore
- Screen: three dots with their 3 lines draw quickly ("3"), then four dots with their 6 lines ("6"), counts in periwinkle; then five fresh dots q1–q5 and a counter "lines 0".
- Learn: "Three points, no three in a line, give 3 lines; four give 6. Now five: tap two points to draw their line. Draw every line."
- Teach: "Tap pairs of points. Draw every line."
- Interaction: `W.connect` (`draw: 'line'`, clip box from World, color periwinkle) inside `ctx.explore({ done: () => w.count() === 10 })`. Progress captions: "That's {n}. Keep going: some pairs aren't joined yet." / "Ten lines: every pair is joined. Tap the arrow to continue." (teach: "Draw {10 − n} more lines." / "All ten. Continue."). Right: `clickSel('[data-pt="q1"]')`, `clickSel('[data-pt="q2"]')`, then pairs q1-q3, q1-q4, q1-q5, q2-q3, q2-q4, q2-q5, q3-q4, q3-q5, q4-q5; check that tapping q1-q2 again leaves "lines 9" before the last pair, Continue locked after 9 and open after 10. Wrong falls back to right.
- Ask: How many lines do five points determine, no three collinear?
- Answer: 10.

**11. `six`** · guess
- Screen: the five-point picture shrinks to the left; a column of counts: 3 → 3, 4 → 6, 5 → 10. Six fresh dots appear; the count line (World) with the marker waiting grey at 8.
- Learn: "3 points: 3 lines. 4 points: 6. 5 points: 10. How many lines do six points determine? Drag the marker to your guess."
- Teach: "Drag the marker to your guess."
- Interaction: `line.marker({ range: [0, 30], snap: 1, start: 8 })`. Right: `tapWorld([0, -5.5])` (15). Wrong: `tapWorld([-1.5, -5.5])` (12).
- After: the 15 lines draw on (`LaggedStart`) while a periwinkle count climbs; `reveal(15)`; the column gains 6 → 15 and the jumps +3, +4, +5 write between its rows.
  - Learn after (right): "Fifteen. Each new point adds a line to every point already there: 3, then +3, +4, +5."
  - Learn after (other): "It's 15. Each new point adds a line to every point already there: 3, then +3, +4, +5. You guessed {n}."
  - Teach after: "Six points, all their lines."
- Ask: How many lines do six points determine, no three collinear?
- Answer: 15: the sixth point joins each of the other five, adding 5 lines to the 10.

**12. `your-turn`** · guess · YOUR TURN
- Screen: ten dots in a ring; option boxes.
- Learn: "Your turn. Ten points, no three in a line. How many lines do they determine? Tap your answer."
- Teach: "Your turn: how many lines for ten points?"
- Interaction: `W.options` (`markWrong: true`) ids `n45` ("45"), `n50` ("50"), `n90` ("90"), `n100` ("100"). Right: `n45`. Wrong (tempting): `n90`.
- Tempting wrong answer: 90, from "ten points, nine lines from each".
- After: from one point 9 periwinkle lines fan out; "10 × 9 = 90" writes; then every line flashes at both of its ends, a pulse from each end ("counted twice"); "90 ÷ 2 = 45" writes; blue frame on 45.
  - Learn after (right): "Right: 45. Each point sends 9 lines, 10 × 9 = 90, but that counts each line twice, once from each end."
  - Learn after (n90): "Each point sends 9 lines, so 90 is tempting. But every line was counted from both its ends. Half of 90: 45."
  - Learn after (other): "Each point sends 9 lines: 10 × 9 = 90. Every line got counted from both its ends, so there are 45."
  - Teach after: "Ten points, counted two ways."
- Ask: How many lines do ten points determine, no three collinear? Explain.
- Answer: 45. Each point joins the other 9 (10 × 9 = 90), but that counts every line twice, once from each end: 90 ÷ 2 = 45.

**13. `resolve`** · HOOK RESOLVED
- Screen: back to the desert from above. A small post appears at the two ends of each long line; the desert floor tints faint lavender, and the lines lie in it.
- Learn: "Back to the desert. Two posts fixed each line, and every line lies flat on the desert floor: points, lines and a plane."
- Teach: "Back to the desert."
- Ask: Which postulates were the desert's makers relying on?
- Answer: Two points determine a line (two posts per line), and a line through two points of a plane lies in that plane (the lines lie on the flat ground).

**14. `teaser`** · TEASER
- Screen: a girl holds a ruler under her dog's open mouth; one lip at 6, the other at 9, the two numbers glowing teal.
- Learn: "Next: measuring. A girl measures her dog's mouth with a ruler. One lip is on the 6, the other on the 9. How wide is it?"
- Teach: "Next: The Ruler Postulate."
- Ask: How wide is the dog's mouth?
- Answer: 3 inches, from 9 − 6. The next lesson asks why subtracting works.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `posts` | `clickSel('[data-opt="two"]')` | `clickSel('[data-opt="one"]')` |
| `odd-post` | `tapWorld([1.5, 0.15])` | `tapWorld([6, 2])` |
| `tripod` | `clickSel('[data-opt="wobble"]')` | `clickSel('[data-opt="steady"]')` |
| `true-false` | `dragSel('[data-card="c1"]','[data-bin="true"]')`, then bins `false`, `true`, `false` | `dragSel(…c1…, …true…)`, then `true`, `true`, `true` |
| `five-lines` | the ten `data-pt` pairs (with the repeat and lock checks) | falls back to right |
| `six` | `tapWorld([0, -5.5])` | `tapWorld([-1.5, -5.5])` |
| `your-turn` | `clickSel('[data-opt="n45"]')` | `clickSel('[data-opt="n90"]')` |

**Teacher's guide summary.**
- Big idea: point, line and plane are left undefined; four postulates say how they relate (two points determine a line; a line has at least two points; three noncollinear points determine a plane; a line through two points of a plane lies in it). From them follow facts such as "two lines meet at most once". Time: about 12–15 minutes in teaching mode.
- Concepts and how they are covered: *two points determine a line* (`posts`, `endless`: the class predicts, then sees one post let the string swing and two fix it); *lines are straight, endless and full of points* (`endless`); *collinear / noncollinear* (`odd-post`: a prediction about a string, named afterwards); *three noncollinear points determine a plane; coplanar; a line through two points of a plane lies in it* (`tripod`, `plane`); *what "any points" guarantees* (`true-false`: sorted, with the swinging-board picture for the false cards); *two lines meet at most once* (`bent`: the drawing is exposed, the postulate decides); *counting the lines through n points* (`five-lines`, `six`, `your-turn`: drawn, then predicted, then reasoned).
- Examples and how they are covered: the desert lines (hook and resolve); posts and string; four posts in a row; the camera stand; the four claims; the two bent "lines"; the lines through 3, 4, 5, 6 and 10 points.
- Where students go wrong: "three posts make a better line" (the third post can only go where two already point); a line is the piece that is drawn (point to the arrowheads); "any three points determine a plane" (three in a row: the swinging board); 90 lines for ten points (ask how many times the line from point 1 to point 2 was counted); trusting a drawing that shows two lines crossing twice (the figure lies; the postulate doesn't).
- Background for the teacher (beyond the lesson): the line count for n points with no three collinear is n(n − 1)/2, the same as the number of handshakes among n people; the counts 3, 6, 10, 15 are the triangular numbers. The desert figures are the Nazca Lines (Peru), made roughly between 500 BC and AD 500 by clearing the dark surface stones to expose lighter ground; they have been a UNESCO World Heritage Site since 1994. Euclid's first postulate lets a straight line be drawn between any two points; that only one such line exists was taken for granted until David Hilbert's *Foundations of Geometry* (1899) stated it outright among his axioms of incidence, which are the postulates of this lesson. The opening quote is Hilbert's remark that the undefined terms could as well be "tables, chairs and beer mugs".

---

### 3.2 `02-2-the-ruler-postulate` — "The Ruler Postulate"

**Borrowed from the source.**
- Opening scene: a comic strip: a girl's homework is to measure something with a ruler; she measures her dog's mouth, finds one lip on the 6 and the other on the 9, wonders how to write that down, and settles on "lip to lip, three inches".
- The text: the two points correspond to 6 and 9, so their distance is 9 − 6 = 3 inches; moving the ruler changes the coordinates to 4 and 7, but 7 − 4 = 3; distances are taken positive, by subtracting the smaller from the larger or by taking an absolute value (|7 − 4| = |4 − 7| = 3); AB = |a − b| = |b − a|; the Ruler Postulate's four parts.
- Problems used: eight points spelling S-T-I-N-K-B-U-G on a line numbered backwards from 13 to 6 (distance SB); six points spelling M-A-N-T-I-S at −20, −7, 0, 7, 11 and 32 (is MA = AT?); the distance between 0.7 and 0.07; the distance between 15 and −15.
- Not used: the clue puzzle with points from 5 to −3, the evenly spaced points, the expressions with letters for coordinates.

**Colors.** Coordinates teal (the numbers at points, live readouts); distances gold (braces and their numbers). Ruler band and its numbers grey; points white; people and dog white line art.

**Line art.** A girl holding a ruler; a scruffy, shaggy-haired mutt sitting with its mouth wide open, upright pointed ears (deliberately unlike any comic-strip dog); a 12-inch ruler as `NL.line` with `look: 'ruler'`; a small index card the girl writes on.

**World.** Inches. The mouth's lips are fixed world points A (6, 0) and B (9, 0); the hook's ruler is `NL.line({ look: 'ruler', at: 0, span: [0, 12], ticks: { label: 1, minor: 0.5 }, band: 0.9 })`, its band from y = 0 down to y = −0.9. Scene region `[-1, -2.2, 13, 6]`. STINKBUG: `NL.line({ at: 13, dir: -1, span: [5.5, 13.5] })`, so S (13) is at world x = 0 and G (6) at x = 7; region `[-1, -1.5, 8, 1.5]`. MANTIS: `NL.line({ at: 0, span: [-22, 34], ticks: { every: 1, label: [-20, -7, 0, 7, 11, 32] } })`; region `[-23, -1.5, 35, 1.5]`. Your turn: `span: [-20, 20]`, labels every 5.

**Beats.**

**2. `mouth`** · scene · HOOK
- Screen: the girl and the dog draw on; she holds the ruler under the open mouth; the ruler's numbers write on; two white dots appear at the corners of the lips, over 6 and 9, and those two numbers glow teal.
- Learn: "Homework: measure something with a ruler. A girl measures her dog's mouth. One lip is on the 6, the other on the 9."
- Teach: "Measuring a dog's mouth."
- Ask: What should she write down for the size of the mouth?
- Answer: Its width. The two numbers alone don't say it; the next step finds it.

**3. `how-wide`** · guess
- Screen: the dog fades to a thin grey outline; the lips A and B and the ruler stay. Option boxes.
- Learn: "She isn't sure how to write it down. How wide is the dog's mouth? Tap your answer."
- Teach: "Tap the width of the mouth."
- Interaction: `W.options` ids `three` ("3 inches"), `nine` ("9 inches"), `fifteen` ("15 inches"). Right: `three`. Wrong: `nine`.
- After: a gold brace from A to B labeled "9 − 6 = 3"; the three inch-gaps between 6 and 9 flash one by one.
  - Learn after (right): "3 inches: from 6 to 9 is three inch-marks. The 9 only says where one lip is, not how far apart they are."
  - Learn after (other): "3 inches: from 6 to 9 is three inch-marks. 9 only says where one lip sits; 15 adds the two positions."
  - Teach after: "From 6 to 9."
- Ask: How wide is the mouth?
- Answer: 3 inches: 9 − 6 = 3.

**4. `slide`** · explore
- Screen: a soft white outline pulses once on the ruler's band. Live readouts: A's and B's coordinates in teal under the dots, and the gold brace "b − a = 3" (with the live numbers). A counter "places 0 of 3".
- Learn: "The ruler could sit anywhere. Drag it left or right and watch the two numbers. Try three different places."
- Teach: "Drag the ruler to three places."
- Interaction: `line.ruler({ snap: 1, bounds: [-3, 6] })`; each release at a new position adds a place (the starting position doesn't count); `ctx.explore({ done: () => places.size >= 3 })`. Progress captions: "Now {a} and {b}: still 3 apart. {k} more to go." / "Three places, and the width never changed. Tap the arrow to continue." (teach: "Drag it {k} more times." / "Three places. Continue."). Right: `drag([3, -0.45], [5, -0.45])` (A 4, B 7), `drag([5, -0.45], [1, -0.45])` (A 8, B 11), `drag([1, -0.45], [6, -0.45])` (A 3, B 6), checking the counter and the lock after each. Wrong falls back to right.
- Ask: What changes when the ruler moves, and what doesn't?
- Answer: The two numbers change (6 and 9, then 4 and 7, and so on); their difference, the width, stays 3.

**5. `coordinate`** · reveal
- Screen: the ruler glides to the placement with A at 4 and B at 7; "coordinate" writes in teal under each number; the brace reads "7 − 4 = 3". At the side, two lines stack: "9 − 6 = 3" and "7 − 4 = 3".
- Learn: "The number at a point is its coordinate. Move the ruler and the coordinates change, but larger minus smaller stays 3."
- Teach: "Two placements of the ruler."
- Ask: A and B have coordinates 4 and 7. What is the distance between them?
- Answer: 7 − 4 = 3: the smaller coordinate subtracted from the larger.

**6. `backwards`** · guess
- Screen: the dog and lips fade. Eight points spelling S T I N K B U G write on along a line; under them a ruler numbered backwards, 13 down to 6 (S at 13, B at 8, G at 6). S and B glow. Option boxes.
- Learn: "This ruler runs backwards, so S is at 13 and B is at 8. How far is it from S to B? Tap your answer."
- Teach: "Tap the distance from S to B."
- Interaction: `W.options` ids `m5` ("−5"), `p5` ("5"), `p21` ("21"). Right: `p5`. Wrong: `m5`.
- After: a gold brace from S to B labeled "5"; the five gaps flash; beside it "8 − 13 = −5" writes and is struck through in grey, then "13 − 8 = 5".
  - Learn after (right): "5. Reading left to right gives 8 − 13 = −5, but a distance is never negative. Count the gaps: five."
  - Learn after (m5): "8 − 13 is −5, but a distance can't be negative: count the gaps from S to B, there are 5. Subtract the smaller."
  - Learn after (p21): "21 adds the coordinates. A distance is how far apart they are: 13 − 8 = 5. Count the gaps: five."
  - Teach after: "From S to B."
- Ask: How far is S from B?
- Answer: 5: subtract the smaller coordinate from the larger, 13 − 8 = 5.

**7. `absolute`** · reveal
- Screen: two KaTeX lines write under the points: $|13-8| = |5| = 5$ and $|8-13| = |-5| = 5$; the absolute-value bars draw on last and the −5 turns into 5. Then the general form, coordinates teal and distance gold: $AB = |a-b| = |b-a|$.
- Learn: "Or don't decide which is larger: subtract either way, then take the absolute value. AB = |a − b| = |b − a|."
- Teach: "Subtracting both ways."
- Ask: What is |4 − 7|?
- Answer: |−3| = 3, the same as |7 − 4|.

**8. `mantis`** · guess
- Screen: STINKBUG fades. A longer line with M, A, N, T, I, S at −20, −7, 0, 7, 11, 32 (teal numbers). Gold braces over MA and over AT, without numbers; they look about equal. Option boxes.
- Learn: "Six points spell MANTIS. MA and AT look about the same length. Are they equal? Tap your answer."
- Teach: "Tap: is MA equal to AT?"
- Interaction: `W.options` ids `yes` ("Yes, MA = AT."), `no` ("No."). Right: `no`. Wrong: `yes`.
- After: MA's brace fills "$|-7-(-20)| = 13$", AT's "$|7-(-7)| = 14$"; copies of the two braces slide one under the other, AT longer by a sliver.
  - Learn after (right): "Right. MA = |−7 − (−20)| = 13 and AT = |7 − (−7)| = 14. Close, but not equal: numbers settle what eyes can't."
  - Learn after (yes): "Close, but no. MA = |−7 − (−20)| = 13 and AT = |7 − (−7)| = 14. The numbers settle what the eye can't."
  - Teach after: "MA and AT, measured."
- Ask: Is MA = AT?
- Answer: No: MA = |−7 − (−20)| = 13 and AT = |7 − (−7)| = 14.

**9. `every-number`** · reveal
- Screen: the camera zooms into the stretch from 0 to 1 (N at 0): tenth ticks appear, a teal point at 0.7; a second zoom near 0 shows hundredths and a point at 0.07; the camera pulls back to show both, with a gold brace "$|0.7-0.07| = 0.63$".
- Learn: "Zoom in between 0 and 1. There's a point at 0.7, one at 0.07, one at every number in between. 0.7 and 0.07 are 0.63 apart."
- Teach: "Between 0 and 1."
- Ask: How far apart are the points at 0.7 and 0.07?
- Answer: |0.7 − 0.07| = 0.63.

**10. `confess`** · reveal · CONFESSION
- Screen: the 12-inch ruler from the hook returns; its two ends glow. Then it grows (`extend`): negative numbers write on to the left, the band runs off both edges of the stage, and its ticks multiply as the camera zooms in and out.
- Learn: "I have to confess: a real ruler ends, and its marks run out. No one can check every number. Geometry simply assumes a perfect ruler."
- Teach: "A real ruler and an endless one."
- Ask: Why can't we check by measuring that every point has a coordinate?
- Answer: A real ruler has ends and finitely many marks, and we can only look at finitely many points. That every point has a number, and every number a point, is assumed: a postulate.

**11. `postulate`** · reveal
- Screen: beside an endless line, the Ruler Postulate writes on in four short lines (our words), each flashing its picture: a point gets one teal number; a number gets one point; two points get one gold distance; the distance is the absolute difference.
- Learn: "The Ruler Postulate: a line's points can be numbered so each point has one number, each number one point, and AB = |a − b|."
- Teach: "The Ruler Postulate."
- Ask: State the four parts of the Ruler Postulate in your own words.
- Answer: Every point has exactly one coordinate; every real number belongs to exactly one point; every two points have exactly one distance; and that distance is the absolute value of the difference of their coordinates.

**12. `your-turn`** · guess · YOUR TURN
- Screen: a bare number line from −20 to 20 (labels every 5); two points appear at 15 and −15 with teal numbers. Option boxes.
- Learn: "Your turn. Two points have coordinates 15 and −15. How far apart are they? Tap your answer."
- Teach: "Your turn: from −15 to 15."
- Interaction: `W.options` (`markWrong: true`) ids `n0` ("0"), `n15` ("15"), `n30` ("30"). Right: `n30`. Wrong (tempting): `n0`.
- Tempting wrong answer: 0, from 15 + (−15) or from "15 take away 15".
- After: a gold brace from −15 to 15 labeled "$|15-(-15)| = 30$"; it splits at 0 into two braces of 15.
  - Learn after (right): "30. Subtracting a negative adds: |15 − (−15)| = 30. Fifteen to reach 0, then fifteen more."
  - Learn after (n0): "0 would mean the points coincide, yet they're far apart. 15 − (−15) = 30: fifteen to reach 0, fifteen more."
  - Learn after (n15): "15 only gets you to 0. From −15 to 15 is fifteen to 0 and fifteen more: |15 − (−15)| = 30."
  - Teach after: "From −15 to 15."
- Ask: How far apart are points with coordinates 15 and −15?
- Answer: |15 − (−15)| = 30.

**13. `resolve`** · HOOK RESOLVED
- Screen: back to the girl and the dog; the ruler slides once more under the mouth (numbers change, brace stays 3); on her card she writes "lip to lip: 3 inches".
- Learn: "Back to the dog. Wherever the ruler sits, the width is the difference of the two numbers: |9 − 6| = 3. Lip to lip, 3 inches."
- Teach: "Back to the dog."
- Ask: How should the girl write the width?
- Answer: As a distance: |9 − 6| = 3 inches, the same wherever the ruler is placed.

**14. `teaser`** · TEASER
- Screen: two students at a school desk; a speech balloon writes on: "I'm best where the answers are a matter of opinion."
- Learn: "Next: a student who prefers subjects where answers are a matter of opinion. In mathematics, what makes an answer certain?"
- Teach: "Next: Properties of Equality."
- Ask: Can an answer in arithmetic be a matter of opinion?
- Answer: No: each step follows from rules everyone accepts. The next lesson lists those rules for equations.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `how-wide` | `clickSel('[data-opt="three"]')` | `clickSel('[data-opt="nine"]')` |
| `slide` | `drag([3,-0.45],[5,-0.45])`, `drag([5,-0.45],[1,-0.45])`, `drag([1,-0.45],[6,-0.45])` with counter and lock checks | falls back to right |
| `backwards` | `clickSel('[data-opt="p5"]')` | `clickSel('[data-opt="m5"]')` |
| `mantis` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `your-turn` | `clickSel('[data-opt="n30"]')` | `clickSel('[data-opt="n0"]')` |

**Teacher's guide summary.**
- Big idea: put a ruler on a line and every point gets a number, its coordinate. Coordinates depend on where the ruler sits; the distance between two points, the absolute value of the difference of their coordinates, does not. The Ruler Postulate assumes such a perfect numbering exists. Time: about 12–15 minutes.
- Concepts: *coordinate* (`mouth`, `slide`, `coordinate`: the class slides the ruler and watches the numbers change); *distance as a difference* (`how-wide`, `slide`, `coordinate`); *distance is never negative; absolute value* (`backwards`, `absolute`, `your-turn`); *negative coordinates* (`mantis`, `your-turn`); *a point for every real number* (`every-number`); *the postulate is assumed, not measured* (`confess`, `postulate`).
- Examples: the dog's mouth at 6 and 9, then 4 and 7 (hook, explore, resolve); STINKBUG on a backwards ruler (S to B); MANTIS with negative coordinates (MA against AT); 0.7 and 0.07; 15 and −15.
- Where students go wrong: giving a coordinate as the distance ("9 inches"); subtracting in reading order and getting a negative distance; adding coordinates; 15 − (−15) = 0; thinking coordinates belong to the points rather than to the ruler's placement.
- Background (beyond the lesson): the Ruler Postulate goes back to G. D. Birkhoff's *A Set of Postulates for Plane Geometry, Based on Scale and Protractor* (1932) and became standard in school geometry in the 1960s; it quietly brings all the real numbers into geometry, including irrational ones such as √2, so every distance has an exact value. Its parts (a) and (b) say the numbering is a one-to-one correspondence between the points of a line and the real numbers. The opening quote is Lord Kelvin's claim that we know something once we can measure it and express it in numbers.

---

### 3.3 `02-3-properties-of-equality` — "Properties of Equality"

**Borrowed from the source.**
- Opening scene: a comic strip: a girl admits arithmetic gives her the most trouble; told it's a very precise subject, she says that's exactly the trouble: she's at her best where the answers are mostly a matter of opinion.
- The text: mathematics avoids "matters of opinion" by starting from accepted statements (postulates) and proving theorems; a = b means a and b stand for the same number; the properties of equality: reflexive, symmetric, transitive, substitution, addition and subtraction, multiplication, division (c ≠ 0), square roots (for a = b ≥ 0; √ means the positive root: 9 has square roots 3 and −3, but √9 = 3); the worked solution of 7 + x = 4(x − 2) with a reason for every line (distributive, transitive, subtraction, addition, division, symmetric), ending x = 5.
- Problems used: S, O, D, A on a line with SO = OD and OD + DA = OA (which fact and property give SO + DA = OA); M, A, T, L with MT² = AL² (so MT = AL); snails described as "as slow as" (reflexive, symmetric, transitive: an equivalence relation), and whether "is older than", "is the same color as" and "is a friend of" are equivalence relations.
- Not used: the matching and fill-in problems, the C-O-N-E facts, the review's equations.

**Colors.** Left side of an equation teal; right side gold (in the equations, the bars and the segment pictures); property names white. The learner's x is yellow, the true x blue. Snails white.

**Line art.** Two students at a desk with speech balloons (new figures); three snails (spiral shell, soft body, two feelers) labeled A, B, C on three parallel tracks; three small stick figures for the friendship picture.

**World.** Bars: `NL.line({ y: 0, at: 0, span: [0, 24], ticks: { every: 1, label: 4 } })` (narrow: label 12 and 24 only); the teal bar (7 + x) at lift 12 px, the gold bar (4(x − 2)) at lift 24 px. The x-line: `NL.line({ y: -2.5, at: -8, unit: 4, span: [2, 8], ticks: { every: 0.5, label: 1 } })`, so x sits at world x = 4x − 8. Region `[-1, -3.6, 25, 2.4]`. SODA: S (0, 0), O (3, 0), D (6, 0), A (10, 0), no numbers shown; region `[-1, -1.5, 11, 1.5]`.

**Beats.**

**2. `opinion`** · scene · HOOK
- Screen: two students at a desk draw on; three balloons write on in turn: "Arithmetic is my worst subject." / "But it's so precise!" / "That's the trouble. I do best where answers are a matter of opinion."
- Learn: "A student finds arithmetic hardest. 'But it's precise!' says a friend. 'That's the trouble. I like answers that are opinions.'"
- Teach: "A student who likes opinions."
- Ask: Why is the answer to an equation not a matter of opinion?
- Answer: It follows step by step from rules everyone has accepted. This lesson lists those rules.

**3. `bars`** · guess
- Screen: "$7 + x = 4(x-2)$" writes at the top, left side teal, right side gold. Below, the bar number line; a teal bar of length 7 + x and a gold bar of length 4(x − 2) grow from 0, with their values beside them; under them the x-line with a yellow marker at 3. Dragging the marker changes both bars live.
- Learn: "Draw the equation as two bars: 7 + x and 4(x − 2). Drag x until the bars are the same length. Is there more than one answer?"
- Teach: "Drag x until the bars match."
- Interaction: `xline.marker({ range: [2, 8], snap: 0.5, start: 3 })`; `on` redraws both bars. Right: `tapWorld([12, -2.5])` (x = 5). Wrong: `tapWorld([8, -2.5])` (x = 4).
- After: `reveal(5)` (blue 5 under the yellow marker); the bars for x = 5 settle at 12 and 12 and a white "=" joins their ends.
  - Learn after (right): "x = 5: both bars are 12. Move x either way and one bar outgrows the other. One answer, not an opinion."
  - Learn after (other): "At x = {x} the bars are {l} and {r}. They match only at x = 5, both 12. One answer, not an opinion."
  - Teach after: "The bars at x = 5."
- Ask: For which x are the bars equal?
- Answer: Only x = 5: 7 + 5 = 12 and 4(5 − 2) = 12.

**4. `same-number`** · reveal
- Screen: the two bars merge into one bar labeled 12 at both ends. Three small pictures then write their laws in turn: a bar beside a copy of itself, "$a = a$"; one bar read from either end, "if $a = b$, then $b = a$"; three bars a, b, c with a = b and b = c, then a slides next to c, "if $a = b$ and $b = c$, then $a = c$". The names reflexive, symmetric, transitive appear last.
- Learn: "a = b means a and b name the same number. So a = a; a = b gives b = a; and a = b with b = c gives a = c."
- Teach: "One number, three pictures."
- Ask: Which property says that if a = b, then b = a?
- Answer: The symmetric property.

**5. `which-property`** · guess
- Screen: a statements-and-reasons table (`W.proof`) for the equation: row 1 $4(x-2) = 4x-8$ (distributive property), row 2 $7+x = 4x-8$ (transitive property), row 3 $7 = 3x-8$ (subtraction: x from each side) write on; at row 3 both bars shrink by an x-piece together. Row 4 $15 = 3x$ appears with its reason blank (dashed); both bars grow by an 8-piece together. Option boxes.
- Learn: "Now solve it with reasons. Each step does the same thing to both bars. From 7 = 3x − 8 to 15 = 3x: which property? Tap it."
- Teach: "Tap the reason for 15 = 3x."
- Interaction: `W.options` ids `add` ("Addition"), `sub` ("Subtraction"), `sym` ("Symmetric"). Right: `add`. Wrong: `sub`.
- After: the blank fills in blue, "addition: 8 added to each side"; the two 8-pieces flash.
  - Learn after (right): "Addition: 8 was added to each side. Equal bars plus equal pieces stay equal."
  - Learn after (other): "Addition: 8 was added to each side. The '− 8' tempts you toward subtraction, but this step adds 8 to both bars."
  - Teach after: "The fourth step's reason."
- Ask: Which property takes 7 = 3x − 8 to 15 = 3x?
- Answer: The addition property: 8 is added to each side.

**6. `solution`** · reveal
- Screen: rows 5 and 6 write on: $5 = x$ (division: each side by 3; both bars shrink to a third, 5 each) and $x = 5$ (symmetric property). The finished table stays; the bars end equal at 5.
- Learn: "Divide each side by 3: 5 = x. Read it the other way: x = 5. Every step has a reason anyone can check."
- Teach: "The finished solution."
- Ask: Why is the last step, x = 5, needed?
- Answer: Only to put x first; it uses the symmetric property.

**7. `soda`** · guess
- Screen: the table and bars clear. Four points S, O, D, A on a line; matching tick marks on SO and OD; at the side "Fact 1: $SO = OD$" and "Fact 2: $OD + DA = OA$". Then the conclusion "$SO + DA = OA$". Option boxes.
- Learn: "S, O, D, A are on a line, with SO = OD and OD + DA = OA. Why must SO + DA = OA? Tap the reason."
- Teach: "Tap the reason for SO + DA = OA."
- Interaction: `W.options` ids `subst` ("Facts 1 and 2, substitution"), `sym` ("Fact 1, symmetric"), `add` ("Fact 2, addition"). Right: `subst`. Wrong: `add`.
- After: the teal bar SO lifts and lays exactly over OD; in Fact 2 the label "OD" is replaced by "SO" (`Transform`), giving SO + DA = OA (left side teal, right side gold).
  - Learn after (right): "Substitution. SO and OD are the same number, so SO can take OD's place in Fact 2: SO + DA = OA."
  - Learn after (other): "It's substitution: SO equals OD, so SO can take OD's place in Fact 2, which gives SO + DA = OA."
  - Teach after: "SO in place of OD."
- Ask: Which facts and which property prove SO + DA = OA?
- Answer: Facts 1 and 2 with the substitution property: SO = OD, so SO may replace OD in OD + DA = OA.

**8. `squares`** · guess
- Screen: "$x^2 = 9$" writes on. Option boxes.
- Learn: "One more property: if two numbers are equal, so are their square roots. Test it: if x² = 9, must x be 3? Tap your answer."
- Teach: "Tap: if x² = 9, is x = 3?"
- Interaction: `W.options` ids `yes` ("Yes."), `no` ("No."). Right: `no`. Wrong: `yes`.
- After: a short number line shows 3 and −3 in blue; an arc from each rises to a "9" above.
  - Learn after (right): "No: (−3)² is 9 too. x could be 3 or −3."
  - Learn after (yes): "Not necessarily: (−3)² is also 9. x could be 3 or −3."
  - Teach after: "Two numbers square to 9."
- Ask: If x² = 9, what can x be?
- Answer: 3 or −3.

**9. `confess`** · reveal · CONFESSION
- Screen: the square roots property writes on, "if $a = b \ge 0$, then $\sqrt{a} = \sqrt{b}$", the "≥ 0" underlined; then "$\sqrt{9} = 3$". Then four points M, A, T, L with segments MT and AL (gold), "$MT^2 = AL^2$", and the conclusion "$MT = AL$" writes on.
- Learn: "I have to confess: that property has fine print. It needs a = b ≥ 0, and √ means the positive root: √9 is 3. Lengths qualify."
- Teach: "The square roots property."
- Ask: Why may we conclude MT = AL from MT² = AL²?
- Answer: Distances are never negative, so the square roots property applies.

**10. `snails`** · reveal
- Screen: three snails A, B, C crawl along three parallel tracks at exactly the same pace. Three sentences write on one at a time, each beside a name: "A is as slow as itself." (reflexive), "If A is as slow as B, then B is as slow as A." (symmetric), "If A is as slow as B and B is as slow as C, then A is as slow as C." (transitive). "equivalence relation" writes last.
- Learn: "'Is as slow as' behaves like equals: reflexive, symmetric and transitive. A relation with all three is an equivalence relation."
- Teach: "Three snails."
- Ask: Which property does "snail A is as slow as itself" show?
- Answer: The reflexive property.

**11. `your-turn`** · guess · YOUR TURN
- Screen: the sorter deals three cards above two bins.
- Learn: "Your turn. Which of these act like equals, with all three properties? Sort each card."
- Teach: "Your turn: sort the three relations."
- Interaction: `W.sorter` (`markWrong: true`) bins `like` ("acts like equals"), `not` ("doesn't"); cards `r1` "is the same color as" (like), `r2` "is older than" (not), `r3` "is a friend of" (not). Right: `dragSel('[data-card="r1"]','[data-bin="like"]')`, then bins `not`, `not`. Wrong (tempting): `dragSel` to `like`, then `not`, `like`.
- Tempting wrong answer: "is a friend of" in "acts like equals", because friendship goes both ways.
- After: per card as in the sorter. For `r3`: three stick figures, A–B joined (friends), B–C joined, a grey "?" between A and C. For `r2`: a single figure with "older than myself?" struck through.
  - Learn after (all right): "Right. Same color has all three. No one is older than themselves, and a friend's friend can be a stranger."
  - Learn after (`r3` in like): "Friendship goes both ways, so it looks like equals. But your friend's friend can be a stranger: not transitive."
  - Learn after (other wrong): "Older than fails: no one is older than themselves, and it only goes one way. Same color has all three."
  - Teach after: "The three relations, sorted."
- Ask: Which of the three is an equivalence relation? Why not the others?
- Answer: "Is the same color as". "Is older than" is neither reflexive nor symmetric; "is a friend of" is not transitive (and usually not reflexive either).

**12. `resolve`** · HOOK RESOLVED
- Screen: back to the two students; the finished solution table lies on the desk between them; "$x = 5$" glows.
- Learn: "Back to our student. Arithmetic isn't opinion: each step has a reason everyone accepts. That makes it precise, and certain."
- Teach: "Back to the student."
- Ask: What makes x = 5 certain rather than an opinion?
- Answer: Each step follows from an accepted property of equality, and the bars confirm the result.

**13. `teaser`** · TEASER
- Screen: a map of the United States drawn upside down; three city dots glow: San Francisco, Las Vegas, Santa Fe.
- Learn: "Next: an upside-down map. Of San Francisco, Las Vegas and Santa Fe, which lies in between? What does between mean?"
- Teach: "Next: Betweenness of Points."
- Ask: Of these three cities, which lies in between?
- Answer: Las Vegas, nearly. The next lesson makes "between" exact.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `bars` | `tapWorld([12, -2.5])` | `tapWorld([8, -2.5])` |
| `which-property` | `clickSel('[data-opt="add"]')` | `clickSel('[data-opt="sub"]')` |
| `soda` | `clickSel('[data-opt="subst"]')` | `clickSel('[data-opt="add"]')` |
| `squares` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `your-turn` | `dragSel('[data-card="r1"]','[data-bin="like"]')`, then bins `not`, `not` | `dragSel(…r1…, …like…)`, then `not`, `like` |

**Teacher's guide summary.**
- Big idea: a = b means a and b name the same number. Everything we may do with equations follows from that, and the properties of equality name each move, so every step of a solution has a reason anyone can check. Time: about 12–15 minutes.
- Concepts: *a = b means the same number* (`bars`, `same-number`); *reflexive, symmetric, transitive* (`same-number`, `snails`); *addition, subtraction, multiplication, division: do the same to both sides* (`which-property`, `solution`: the bars change together); *substitution* (`soda`: one equal segment laid over the other); *square roots, and its fine print* (`squares`, `confess`); *equivalence relations* (`snails`, `your-turn`).
- Examples: the bars for 7 + x = 4(x − 2), then its solution with reasons; S-O-D-A; x² = 9 and MT² = AL²; the snails; same color, older than, friend of.
- Where students go wrong: naming the operation they see instead of the one performed (calling "add 8" subtraction because of the "− 8"); taking x² = 9 to mean only x = 3; reading "=" as "becomes" or "gives" rather than "is the same number as"; counting friendship as an equivalence relation because it is symmetric.
- Background (beyond the lesson): an equivalence relation sorts things into classes (all the red things, all the blue things), which is why it behaves like equality. In the solution, the transitive step (7 + x = 4(x − 2) and 4(x − 2) = 4x − 8) is often done silently; naming it is the point. The symbol √ is defined to mean the non-negative root, which is why the property needs a = b ≥ 0. The opening quote is Robert Recorde's *The Whetstone of Witte* (1557), where the equals sign first appears: two parallel lines of one length, "because no two things can be more equal".

---

### 3.4 `02-4-betweenness-of-points` — "Betweenness of Points"

**Borrowed from the source.**
- Opening scene: a map of the United States drawn upside down, the South Pole taken as "up"; had civilization in the southern hemisphere developed first, our maps might look like this. Of San Francisco, Las Vegas and Santa Fe, Las Vegas is plainly between the other two; of St. Louis, Minneapolis and Denver, the question doesn't even make sense, because those three are not on one line. Betweenness belongs only to collinear points.
- The text: A, B, C on a line with a ruler at 4, 5 and 7, so 4 < 5 < 7; the definition (A-B-C iff a < b < c or a > b > c); the Betweenness of Points Theorem (if A-B-C, then AB + BC = AC), proved with statements and reasons for a < b < c; the case a > b > c left to the reader.
- Problems used: Y, P and A collinear at 1, 7 and 3 (which is between; the inequality; YA, AP, YP; the theorem's equation); the proof of the second case.
- Numbers computed for this lesson (not in the source): straight-line distances between the cities, great-circle from their latitudes and longitudes, rounded to the mile: San Francisco–Las Vegas 417, Las Vegas–Santa Fe 516, San Francisco–Santa Fe 923; St. Louis–Minneapolis 466, Minneapolis–Denver 698, St. Louis–Denver 795. **(call; Q3)**
- Not used: the five students' seating puzzle (its seat spacing is not readable in the text copy, and with evenly spaced seats its clues have no answer; Q6), the N-E-I-G-H figure, the Y-E-L-P proof.

**Colors.** Coordinates teal; the path through the middle point (AB + BC, and the trip by way of Las Vegas) gold; the direct distance (AC, the direct flight) pink. The three cities in play white; other cities and the outline grey.

**Line art.** A coarse outline of the contiguous United States turned 180° (south up, east left): about 60 vertices, equirectangular at 39° N (x = −(lon + 96) · cos 39° · 0.6917, y = −(lat − 39) · 0.6917, in hundreds of miles). Outline points (lat, lon), clockwise from Cape Flattery: (48.4, −124.7) (46.3, −124.0) (42.0, −124.2) (40.4, −124.4) (38.0, −123.0) (36.6, −121.9) (34.5, −120.5) (34.0, −118.5) (32.5, −117.1) (32.7, −114.7) (31.3, −111.1) (31.3, −108.2) (31.8, −106.5) (29.6, −104.4) (29.1, −103.2) (29.8, −101.4) (27.5, −99.5) (25.9, −97.4) (27.8, −97.4) (29.4, −94.8) (29.7, −93.3) (29.5, −92.0) (29.1, −90.2) (29.0, −89.2) (30.3, −88.7) (30.4, −87.0) (29.7, −85.3) (30.0, −84.0) (29.0, −82.8) (27.8, −82.7) (26.1, −81.8) (25.2, −81.1) (25.8, −80.1) (27.0, −80.1) (28.5, −80.6) (30.3, −81.4) (32.0, −80.9) (32.8, −79.9) (33.9, −78.0) (35.2, −75.5) (36.9, −76.0) (38.9, −74.9) (40.5, −74.0) (41.2, −72.0) (41.7, −70.0) (42.7, −70.7) (43.6, −70.2) (44.4, −68.2) (44.8, −67.0) (47.1, −67.8) (47.4, −69.2) (45.0, −71.5) (45.0, −74.7) (43.6, −76.2) (43.3, −79.1) (42.5, −79.3) (41.7, −83.5) (42.3, −83.1) (43.0, −82.4) (46.5, −84.4) (47.5, −87.5) (48.0, −89.6) (48.6, −93.4) (49.0, −95.2) (49.0, −123.0) (48.4, −123.2). A small compass arrow with "N" pointing down. City labels stay upright.

**World.** 1 unit = 100 miles, already turned. Cities in play: San Francisco (14.20, 0.85), Las Vegas (10.29, 1.96), Santa Fe (5.34, 2.29), St. Louis (−3.12, 0.26), Minneapolis (−1.47, −4.14), Denver (4.83, −0.51). Context (grey): Seattle (14.15, −5.96), Portland (14.34, −4.51), Salt Lake City (8.54, −1.22), Los Angeles (11.96, 3.42), Phoenix (8.64, 3.84), Chicago (−4.50, −1.99), Detroit (−6.96, −2.30), Memphis (−3.20, 2.66), Miami (−8.50, 9.16), Washington (−10.19, 0.06), Pittsburgh (−8.60, −1.00), Philadelphia (−11.20, −0.66), New York (−11.82, −1.18), Boston (−13.41, −2.32). Map region `[-15, -7.5, 16, 10.5]`. Ruler beats: A, B, C fixed at world x 4, 5, 7 (`{ x }` points), `NL.line({ look: 'ruler', at: 0, span: [0, 10], band: 0.9 })`; region `[-0.5, -1.6, 10.5, 1.6]`. Flipped: `flip(5.5)` gives `at: 11, dir: -1` (A 7, B 6, C 4). `src/map.js` holds the projection and the cities; a test checks the six mileages from the latitudes and longitudes (haversine, radius 3,958.8 miles) to ±1 mile.

**Beats.**

**2. `upside-down`** · scene · HOOK
- Screen: the outline draws on (`Create`, 2 s); city dots pop in with a lagged stagger, labels upright; the compass arrow draws last, "N" pointing down.
- Learn: "A map of the United States, upside down. Why is north always on top? If the south had made the first maps, this might look normal."
- Teach: "An upside-down map."
- Ask: Find San Francisco, Las Vegas and Santa Fe. What do you notice about them?
- Answer: They look almost lined up, with Las Vegas in the middle.

**3. `between-guess`** · guess
- Screen: San Francisco, Las Vegas and Santa Fe brighten and grow; the rest dim.
- Learn: "San Francisco, Las Vegas, Santa Fe. One of them sits in between the others. Tap it."
- Teach: "Tap the city between the other two."
- Interaction: `W.choice` on the three city dots (hit radius 22 px). Right: `tapWorld([10.29, 1.96])` (Las Vegas). Wrong: `tapWorld([5.34, 2.29])` (Santa Fe).
- After: a thin white line draws from San Francisco to Santa Fe, passing close by Las Vegas; Las Vegas framed blue, the pick yellow, ✓ if right.
  - Learn after (right): "Las Vegas. The three cities lie almost on one line, and Las Vegas sits along it, between the others."
  - Learn after (other): "Las Vegas. The three lie almost on one line, and Las Vegas is the one in the middle of it."
  - Teach after: "A line through the three cities."
- Ask: Of these three cities, which lies in between?
- Answer: Las Vegas.

**4. `no-between`** · guess
- Screen: those three dim; St. Louis, Minneapolis and Denver brighten. Option boxes.
- Learn: "Now St. Louis, Minneapolis and Denver. Does one of them sit in between the others? Tap your answer."
- Teach: "Tap the city between, or the last box."
- Interaction: `W.options` ids `stl` ("St. Louis"), `min` ("Minneapolis"), `den` ("Denver"), `none` ("None of them"). Right: `none`. Wrong: `den`.
- After: the three cities join in a thin white triangle; for each city in turn the line through the other two draws on and passes it by, a grey dashed gap marking the miss.
  - Learn after (right): "Right. These three don't lie on one line. Each city sits off the line through the other two, so none is between."
  - Learn after (other): "None of them. These three don't lie on one line: each sits well off the line through the other two."
  - Teach after: "Three cities, three lines."
- Ask: Why doesn't "between" make sense for these three?
- Answer: They are not collinear: no line contains all three.

**5. `detour`** · guess
- Screen: back to the first three; a pink straight path from San Francisco to Santa Fe labeled "923 mi"; a gold path through Las Vegas, unlabeled. Option boxes.
- Learn: "Flying straight from San Francisco to Santa Fe is 923 miles. By way of Las Vegas, how much farther is it? Tap."
- Teach: "Tap how much farther via Las Vegas."
- Interaction: `W.options` ids `d10` ("about 10 miles"), `d100` ("about 100 miles"), `d500` ("about 500 miles"). Right: `d10`. Wrong: `d500`.
- After: the gold legs get "417" and "516"; "$417 + 516 = 933$" (gold) writes against "923" (pink) and "+10". Then the same for St. Louis → Minneapolis → Denver: "$466 + 698 = 1{,}164$" against "795", "+369".
  - Learn after (right): "About 10: 417 + 516 = 933, just over 923. But St. Louis to Denver by way of Minneapolis adds 369 miles."
  - Learn after (other): "Only about 10: 417 + 516 = 933 against 923. A city near the line costs little; Minneapolis, off it, costs 369."
  - Teach after: "Two trips, measured."
- Ask: Why does a stop in Las Vegas add so little?
- Answer: It lies nearly on the line from San Francisco to Santa Fe, so the two legs nearly add up to the direct distance.

**6. `ruler-abc`** · reveal
- Screen: the map fades. Three collinear points A, B, C; a ruler slides in under them; A reads 4, B 5, C 7 (teal); "$4 < 5 < 7$" writes. Then "A-B-C" writes, its hyphens drawn as two tiny segments, and the definition: "B is between A and C iff $a<b<c$ or $a>b>c$".
- Learn: "On a line, a ruler turns 'between' into numbers. B is between A and C, written A-B-C, when b is between a and c: 4 < 5 < 7."
- Teach: "A ruler under A, B and C."
- Ask: Why does the definition say "a < b < c or a > b > c"?
- Answer: Because the ruler may run either way; in both cases b lies between a and c.

**7. `other-way`** · guess
- Screen: the ruler flips over (`flip(5.5)`): A now reads 7, B 6, C 4. Option boxes.
- Learn: "Flip the ruler over. Now A is at 7, B at 6 and C at 4. Is B still between A and C? Tap your answer."
- Teach: "Tap: is B still between?"
- Interaction: `W.options` ids `yes` ("Yes."), `no` ("No."). Right: `yes`. Wrong: `no`.
- After: "$7 > 6 > 4$" writes under "$4 < 5 < 7$"; the "or" in the definition flashes.
  - Learn after (right): "Yes. The points didn't move, only the ruler. Now 7 > 6 > 4: the second half of the definition."
  - Learn after (other): "It is. The points didn't move, only the ruler. 7 > 6 > 4 fits the second half of the definition."
  - Teach after: "The flipped ruler."
- Ask: With the ruler flipped, why is B still between A and C?
- Answer: Its coordinate is still between the other two: 7 > 6 > 4.

**8. `sum`** · reveal
- Screen: the ruler flips back to 4, 5, 7. Gold bars AB (1) and BC (2) lift and lay end to end above the pink bar AC (3); they match exactly. "$AB + BC = AC$" writes, then "If A-B-C, then $AB + BC = AC$", then the theorem's name.
- Learn: "When B is between, the two short distances add up to the long one: 1 + 2 = 3. This is the Betweenness of Points Theorem."
- Teach: "AB, BC and AC."
- Ask: Use the coordinates to check AB + BC = AC.
- Answer: AB = 5 − 4 = 1, BC = 7 − 5 = 2, AC = 7 − 4 = 3, and 1 + 2 = 3.

**9. `proof`** · guess
- Screen: `W.proof` writes the source's five steps for a < b < c, in our words: 1 $a<b<c$ or $a>b>c$ (definition of betweenness); 2 $AB = |a-b| = b-a$, $BC = |b-c| = c-b$ (Ruler Postulate); 3 $AB+BC = (b-a)+(c-b) = c-a$ (addition property); 4 $AC = |a-c| = c-a$ (Ruler Postulate); 5 $AB+BC = AC$ (reason blank). Option boxes under the figure.
- Learn: "Here's the proof when the coordinates increase. The last step joins steps 3 and 4. Which property does it use? Tap."
- Teach: "Tap the reason for the last step."
- Interaction: `W.options` ids `subst` ("Substitution"), `refl` ("Reflexive"), `mult` ("Multiplication"). Right: `subst`. Wrong: `refl`.
- After: the blank fills in blue, "substitution (steps 3 and 4)"; the c − a in step 3 and in step 4 flash together.
  - Learn after (right): "Substitution: AC and AB + BC both equal c − a, so AC can take the place of c − a in step 3."
  - Learn after (other): "Substitution: AB + BC = c − a and AC = c − a, so AC can take the place of c − a in step 3."
  - Teach after: "The finished proof."
- Ask: Which property justifies the last step, and from which steps?
- Answer: Substitution, from steps 3 and 4: AC = c − a, so AC may replace c − a.

**10. `confess`** · reveal · CONFESSION
- Screen: the flipped ruler (7, 6, 4) returns under the points; a second table writes beside the first (on a narrow stage it replaces it): $a>b>c$; $AB = a-b$, $BC = b-c$; $AB+BC = (a-b)+(b-c) = a-c$; $AC = a-c$; $AB+BC=AC$, with the same reasons.
- Learn: "I have to confess: that proof only covered a ruler running one way. Flipped, AB = a − b and BC = b − c, and they still add to a − c."
- Teach: "The proof, ruler flipped."
- Ask: Complete the proof for a > b > c.
- Answer: AB = a − b and BC = b − c (Ruler Postulate), so AB + BC = a − c (addition); AC = a − c (Ruler Postulate); so AB + BC = AC (substitution).

**11. `your-turn`** · guess · YOUR TURN
- Screen: three lines of text and no picture: "Y: 1", "P: 7", "A: 3" (numbers teal). Option boxes Y, P, A.
- Learn: "Your turn. Y, P and A lie on one line, at 1, 7 and 3 on a ruler. Tap the one in between."
- Teach: "Your turn: tap the point between."
- Interaction: `W.options` (`markWrong: true`) ids `Y`, `P`, `A`. Right: `A`. Wrong (tempting): `P`.
- Tempting wrong answer: P, the letter listed in the middle.
- After: the three points drop onto a number line from 0 to 8 at 1, 3 and 7; "$1 < 3 < 7$"; gold YA = 2 and AP = 4 lay end to end over pink YP = 6; "$2 + 4 = 6$".
  - Learn after (right): "A: 1 < 3 < 7. The theorem checks out too: YA + AP = 2 + 4 = 6 = YP."
  - Learn after (P): "P is listed in the middle, but its coordinate isn't. A's is: 1 < 3 < 7, and YA + AP = 2 + 4 = 6 = YP."
  - Learn after (Y): "Y is at 1, the smallest. A is in the middle: 1 < 3 < 7, and YA + AP = 2 + 4 = 6 = YP."
  - Teach after: "Y, P and A on a number line."
- Ask: Which point is between the other two? Write the equation the theorem gives.
- Answer: A, since 1 < 3 < 7. YA + AP = YP: 2 + 4 = 6.

**12. `resolve`** · HOOK RESOLVED
- Screen: back to the upside-down map: San Francisco, Las Vegas, Santa Fe with "$417 + 516 = 933$" against "923"; the camera zooms toward Las Vegas, showing it just off the white line from San Francisco to Santa Fe.
- Learn: "Back to the map. 417 + 516 = 933, not 923. Were Las Vegas exactly between, they'd match: it sits just off the line."
- Teach: "Back to the map."
- Ask: Is Las Vegas exactly between San Francisco and Santa Fe?
- Answer: Not exactly: if it were, the theorem says 417 + 516 would equal 923. It is nearly between, which is why the detour is only 10 miles.

**13. `teaser`** · TEASER
- Screen: a net of short straight strokes draws on densely, top to bottom, into a picture (the next lesson's hook; Q2).
- Learn: "Next: a picture a computer drew with nothing but straight strokes, each with two ends. What exactly is one of those strokes?"
- Teach: "Next: Line Segments."
- Ask: How would you describe one stroke in geometry words?
- Answer: Two points and all the points between them: a line segment.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `between-guess` | `tapWorld([10.29, 1.96])` | `tapWorld([5.34, 2.29])` |
| `no-between` | `clickSel('[data-opt="none"]')` | `clickSel('[data-opt="den"]')` |
| `detour` | `clickSel('[data-opt="d10"]')` | `clickSel('[data-opt="d500"]')` |
| `other-way` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `proof` | `clickSel('[data-opt="subst"]')` | `clickSel('[data-opt="refl"]')` |
| `your-turn` | `clickSel('[data-opt="A"]')` | `clickSel('[data-opt="P"]')` |

**Teacher's guide summary.**
- Big idea: "between" makes sense only for collinear points, and a ruler makes it exact: B is between A and C when its coordinate is between theirs. Then the two short distances add up to the long one, AB + BC = AC, the first theorem proved in the course. Time: about 12–15 minutes.
- Concepts: *betweenness needs collinear points* (`between-guess`, `no-between`: two triples of cities); *the definition by coordinates, both directions* (`ruler-abc`, `other-way`); *the Betweenness of Points Theorem* (`detour`, `sum`: predicted with the cities, then seen with bars); *its proof, both cases* (`proof`, `confess`); *using the definition with bare numbers* (`your-turn`).
- Examples: the upside-down map (two triples of cities, two detours); A, B, C at 4, 5, 7 and flipped; the proof; Y, P, A at 1, 7, 3.
- Where students go wrong: judging betweenness by the order the letters are listed; thinking the definition needs a < b < c only (flip the ruler); calling a city "between" two others it is nowhere near the line of; believing AB + BC = AC for any three points (the Minneapolis detour shows it fails).
- Background (beyond the lesson): the mileages are great-circle distances (the shortest route over the globe), computed from latitudes and longitudes, so "straight line" on the map is only approximately the same thing. That AB + BC is never less than AC, with equality only when B is between, is the Triangle Inequality, proved in a later chapter. Hilbert's axioms of order make betweenness an undefined term; this course instead defines it with the Ruler Postulate. The opening quote is Archimedes' assumption that the straight line is the shortest of all lines with the same endpoints.

---

### 3.5 `02-5-line-segments` — "Line Segments"

**Borrowed from the source.**
- Opening scene: a portrait produced in the 1960s by a computer programmed to turn a photograph into a net pattern; the net consists entirely of line segments. The source's subject is a famous film actress; we do not draw her (Q2).
- The text: a line segment is two points and all the points between them; ↔AB is the line and ‾AB the segment, with endpoints A and B; a segment is a set of points, its length a number, the distance between its endpoints; "equal segments"; a midpoint is a point between the endpoints that divides the segment into two equal segments; to bisect is to divide into two equal parts, and any line, ray or segment through the midpoint bisects it (three bisectors drawn); the Midpoint Postulate (exactly one midpoint); Theorem 2 (a midpoint divides a segment into halves) with its six-step proof.
- Problems used: the three symbols for J and O (a line, a segment, a number); how many midpoints and how many bisectors a segment has; A-M-Y with A at 7 and Y at 15 (AY, AM, M's coordinate); I, N, A not on one line with IN = NA ("what is wrong with calling N the midpoint?"); L-I-S-A with L at 30 and A at 6, trisected by I and S (LA, LI, coordinates of I and S).
- Not used: S-U-E, the B-E-T-H and A-I-L-C proofs, the midpoint-coordinate algebra.

**Colors.** Coordinates teal; the whole segment's length pink; the parts (halves, thirds) gold; bisectors periwinkle; the net white.

**Line art.** The net (Q2): the default subject is the desert bird from the chapter's first lesson. A grid of horizontal strokes (about 40 rows) whose strokes bend at a few points so that the bird's shape shows as a change in their spacing; every stroke is straight between its bends and is stored as a list of segments. `src/net.js` builds it from the bird's outline and is tested (all pieces are segments; the count of pieces is known for the resolve beat).

**World.** AMY: `NL.line({ at: 0, span: [0, 20], ticks: { label: 1 } })` (narrow: labels at A, M, Y and every 5); region `[-1, -1.6, 21, 2]`. Halving uses the same line, zooming to `[6.5, -1.2, 11.5, 1.5]`. Theorem: A (0, 0), B (4, 0), C (8, 0). I, N, A: I (−4, 0), N (0, 1.6), A (4, 0) (IN = NA ≈ 4.31). LISA: `NL.line({ at: 30, dir: -1, span: [4, 32], ticks: { label: 2 } })`, so L (30) is at world x = 0 and A (6) at x = 24; region `[-3, -1.6, 27, 2]`.

**Beats.**

**2. `net`** · scene · HOOK
- Screen: rows of short horizontal strokes appear, then each row bends at a few points, top to bottom (`LaggedStart`), until the subject shows in the changing spacing.
- Learn: "In the 1960s, a computer turned a picture into a net. Look closely: every stroke in it is straight and has two ends."
- Teach: "A picture made of straight strokes."
- Ask: What is the whole picture made of?
- Answer: Only straight strokes, each with two endpoints: line segments.

**3. `endpoints`** · reveal
- Screen: one stroke lifts out of the net and grows across the stage; its ends become dots A and B. Points fill in between, more and more, until they merge into the stroke. Then the line through A and B runs past both ends in grey with arrowheads; the stroke stays white on top. "$\overline{AB}$" writes under the stroke and "$\overleftrightarrow{AB}$" beside the grey line.
- Learn: "Take one stroke: two endpoints, A and B, and every point between them. That's a line segment. The line through A and B never ends."
- Teach: "One stroke, enlarged."
- Ask: How is segment AB different from line AB?
- Answer: The segment stops at A and B; the line goes on forever both ways. The segment is part of the line.

**4. `symbols`** · guess
- Screen: the sorter deals three cards bearing KaTeX symbols above three bins.
- Learn: "Three ways to write J and O, three different things. Sort each symbol into what it names."
- Teach: "Sort each symbol."
- Interaction: `W.sorter` bins `line` ("a line"), `seg` ("a segment"), `num` ("a number"); cards (`tex: true`) `s1` $\overleftrightarrow{JO}$ (line), `s2` $\overline{JO}$ (seg), `s3` $JO$ (num). Right: `dragSel('[data-card="s1"]','[data-bin="line"]')`, then bins `seg`, `num`. Wrong: `dragSel(…s1…, …seg…)`, then `line`, `num`.
- After: per card; beside each bin a tiny picture: a line with arrowheads, a segment with two endpoints, and a gold brace with "length".
  - Learn after: "Arrows both ways: the line. A bar: the segment, a set of points. No mark at all: JO, its length, a number."
  - Teach after: "Each symbol in its bin."
- Ask: What does JO, with no mark over it, stand for?
- Answer: The length of segment JO: a number, the distance from J to O.

**5. `amy`** · guess
- Screen: the AMY line; A at 7 and Y at 15 with teal numbers; ‾AY in pink; the marker waits grey at 10.
- Learn: "Segment AY runs from 7 to 15. M is its midpoint, cutting it into two equal segments. Tap where M is."
- Teach: "Tap where the midpoint M goes."
- Interaction: `line.marker({ range: [0, 20], snap: 0.5, start: 10 })`. Right: `tapWorld([11, 0])`. Wrong: `tapWorld([4, 0])`.
- After: `reveal(11)`, the blue M labeled; gold halves AM = 4 and MY = 4 above; pink AY = 8 below.
  - Learn after (right): "M is at 11. AY = 15 − 7 = 8, so each half is 4, and 7 + 4 = 11."
  - Learn after (4): "4 is the length of each half, not where M sits. Count 4 from A at 7: M is at 11."
  - Learn after (other): "M is at 11. AY = 15 − 7 = 8, so each half is 4, and 7 + 4 = 11. You tapped {c}."
  - Teach after: "A, M and Y."
- Ask: Find AY, AM and the coordinate of M.
- Answer: AY = 8, AM = 4, and M is at 11.

**6. `bisectors`** · guess
- Screen: AY and M stay; one periwinkle line through M crossing AY at a slant. Option boxes.
- Learn: "This line cuts AY into two equal parts: it bisects AY. How many different lines bisect AY? Tap your answer."
- Teach: "Tap how many lines bisect AY."
- Interaction: `W.options` ids `one` ("1"), `two` ("2"), `many` ("Infinitely many"). Right: `many`. Wrong: `one`.
- After: the line turns about M, leaving periwinkle copies behind (a fan of 12); "bisector" writes on.
  - Learn after (right): "Infinitely many: any line through M bisects AY. Turn it around M and every position works."
  - Learn after (other): "Infinitely many: turn the line about M, and every position still cuts AY into equal halves."
  - Teach after: "Lines through M."
- Ask: How many bisectors does a segment have?
- Answer: Infinitely many: every line, ray or segment through its midpoint.

**7. `one-midpoint`** · reveal
- Screen: the fan fades; M flashes. Then halving: the midpoint of AM appears (9), then of the new left half (8), then 7.5, 7.25, 7.125, each a small teal dot with its number, the camera zooming in to keep up.
- Learn: "Many bisectors, but only one midpoint: we assume that, the Midpoint Postulate. Each half has its own midpoint, and so on forever."
- Teach: "Halving, again and again."
- Ask: How many midpoints does a segment have?
- Answer: Exactly one (the Midpoint Postulate).

**8. `theorem2`** · reveal
- Screen: a fresh segment AC with midpoint B. `W.proof` writes the six steps in our words: 1 B is the midpoint of $\overline{AC}$ (given); 2 A-B-C and $AB = BC$ (definition of midpoint); 3 $AB + BC = AC$ (Betweenness of Points Theorem); 4 $AB + AB = AC$, so $2AB = AC$ (substitution, steps 2 and 3); 5 $AB = \tfrac12 AC$ (multiplication by ½); 6 $BC = \tfrac12 AC$ (substitution, steps 2 and 5). As rows 3 and 4 write, the two gold halves lay end to end over the pink whole.
- Learn: "Our first proof about segments: a midpoint cuts a segment into halves. Every step leans on a definition, a theorem or a property."
- Teach: "A proof about the midpoint."
- Ask: Which earlier theorem does step 3 use?
- Answer: The Betweenness of Points Theorem: A-B-C gives AB + BC = AC.

**9. `ina`** · guess
- Screen: three points I, N, A (World), N above the level of I and A like the top of a shallow tent; equal tick marks on IN and NA. Option boxes.
- Learn: "Here IN = NA. Is N the midpoint of IA? Tap your answer."
- Teach: "Tap: is N the midpoint of IA?"
- Interaction: `W.options` ids `yes` ("Yes."), `no` ("No."). Right: `no`. Wrong: `yes`.
- After: ‾IA draws in pink and N sits clearly above it; the true midpoint of IA appears on it in blue.
  - Learn after (right): "No. N is the same distance from I and A, but it isn't on segment IA at all. The midpoint is down here."
  - Learn after (yes): "Tempting, with IN = NA. But N isn't on segment IA, so it isn't between I and A. The midpoint is down here."
  - Teach after: "I, N, A and segment IA."
- Ask: What is wrong with "If IN = NA, then N is the midpoint of IA"?
- Answer: A midpoint must be between the endpoints, so on the segment. Here I, N and A are not collinear.

**10. `confess`** · reveal · CONFESSION
- Screen: the definition of midpoint writes on in our words, and "between" is underlined in white (`LG.highlight`, Chapter 1 §4.8, or a plain line under the word). Small copies of this lesson's earlier pictures (AMY, the halving, the proof's segment) line up beside it, every one on a straight line.
- Learn: "I have to confess: I drew every midpoint on a straight line, so 'between' never seemed to matter. The definition needs it."
- Teach: "The definition of midpoint."
- Ask: Which word in the definition of midpoint rules out N?
- Answer: "Between": a midpoint is a point between the endpoints that divides the segment into two equal segments.

**11. `your-turn`** · guess · YOUR TURN
- Screen: the LISA line, numbered backwards: L at 30 on the left, A at 6 on the right (teal); ‾LA pink; under it: "I and S trisect $\overline{LA}$". The marker waits grey at 18.
- Learn: "Your turn. I and S cut LA into three equal parts: they trisect it. L is at 30, A at 6. Tap where I goes, next to L."
- Teach: "Your turn: tap where I goes."
- Interaction: `line.marker({ range: [6, 30], snap: 1, start: 18 })`, `reveal(22, { markWrong: true })`. Right: `tapWorld([8, 0])` (22). Wrong (tempting): `tapWorld([22, 0])` (8).
- Tempting wrong answer: 8, the length of each third.
- After: blue I at 22 and S at 14; gold thirds LI = IS = SA = 8; pink LA = 24.
  - Learn after (right): "I is at 22. LA = 30 − 6 = 24, so each third is 8: from 30 count down 8 to 22, then 8 more to S at 14."
  - Learn after (8): "8 is how long each third is, not where I sits. From L at 30, count down 8: I is at 22, and S at 14."
  - Learn after (other): "I is at 22. LA = 24, so each third is 8: count down from 30 to 22, then on to 14 for S."
  - Teach after: "L, I, S and A."
- Ask: Find LA, LI, and the coordinates of I and S.
- Answer: LA = 24, LI = 8, I is at 22 and S at 14.

**12. `resolve`** · HOOK RESOLVED
- Screen: back to the net. Each stroke's midpoint pops in as a small blue dot, sweeping from top to bottom.
- Learn: "Back to the net. Every stroke is a segment: two endpoints, the points between, and exactly one midpoint. Here they all are."
- Teach: "The net's midpoints."
- Ask: How many midpoints does the whole net have?
- Answer: One for each segment in it, no more.

**13. `teaser`** · TEASER
- Screen: 33 dots in a loose loop; segments join them in order, P1 to P2 to P3…; the drawing stops about halfway, the shape still unclear.
- Learn: "Next: 33 points joined in order, the last back to the first. The shape they make looks like two different animals."
- Teach: "Next: Polygons."
- Ask: What do we call a figure made by joining points in order?
- Answer: A polygon. The next lesson names them by their number of sides.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `symbols` | `dragSel('[data-card="s1"]','[data-bin="line"]')`, then bins `seg`, `num` | `dragSel(…s1…, …seg…)`, then `line`, `num` |
| `amy` | `tapWorld([11, 0])` | `tapWorld([4, 0])` |
| `bisectors` | `clickSel('[data-opt="many"]')` | `clickSel('[data-opt="one"]')` |
| `ina` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `your-turn` | `tapWorld([8, 0])` | `tapWorld([22, 0])` |

**Teacher's guide summary.**
- Big idea: a line segment is two endpoints and all the points between them; its length is the distance between the endpoints. Its midpoint is the one point between the endpoints that makes two equal segments, and it cuts the segment into halves. Time: about 12–15 minutes.
- Concepts: *segment vs line, set vs number* (`endpoints`, `symbols`); *midpoint and its coordinate* (`amy`); *bisectors: infinitely many* (`bisectors`); *the Midpoint Postulate: exactly one midpoint* (`one-midpoint`); *Theorem 2 and its proof* (`theorem2`); *"between" in the definition* (`ina`, `confess`); *trisection* (`your-turn`).
- Examples: the computer net (hook and resolve); J and O's three symbols; A-M-Y at 7 and 15; repeated halving; I, N, A off one line; L-I-S-A at 30 and 6.
- Where students go wrong: giving the half-length as the midpoint's coordinate (4 instead of 11; 8 instead of 22); calling any point equidistant from the endpoints a midpoint; thinking a segment has only one bisector; writing JO when they mean the segment.
- Background (beyond the lesson): with the Ruler Postulate the midpoint's coordinate is (a + c)/2, so its existence and uniqueness could be proved; the course assumes it instead, which is simpler at this stage. Dividing a segment into any number of equal parts is easy with straightedge and compass (a later construction), unlike trisecting an angle, which Pierre Wantzel proved impossible in 1837. The net technique was developed by the Computer Technique Group in Tokyo (1966–1969), among the first computer artists. The opening quote is Zeno's paradox of the runner, who must reach the halfway point first, and the halfway point of what remains, and so on.

---

### 3.6 `02-6-polygons` — "Polygons"

**Borrowed from the source.**
- Opening scene: 33 points P1, P2, …, P33 joined in order, the last to the first, making a figure that can be seen as a rabbit or as a duck (the well-known ambiguous figure, redrawn new).
- The text: a polygon is determined by n points (n ≥ 3) joined in order, the last back to the first (the exact conditions are not legible in the text copy; Q4); n = 3, a triangle; n = 4, a quadrilateral; vertices and sides; a hexagon ABCDEF has six vertices, six sides and nine diagonals; a diagonal joins two nonconsecutive vertices; polygons are named by their number of sides, an n-gon in general, and the rabbit-duck is a 33-gon; the perimeter is the distance traveled in drawing a polygon, the sum of its sides, written with the Greek letter ρ; polygons are convex or concave (shown by two pictures).
- Problems used: four points joined with four segments in three different ways, giving three different polygons; joining five points into polygons; the diagonals from one vertex of a convex pentagon (2, forming 3 triangles), hexagon (3, 4), octagon and n-gon; the perimeter of a square with side a (4a).
- Not used: H-O-A-X, the perimeter expressions for other figures, the two proofs, the "invent a polygon" prompt (offered in the guide as a follow-up).

**Colors.** Sides and vertices white; diagonals teal (the triangles they form, teal at 12%); perimeter gold. Counts and names white.

**Line art.** The 33-gon (below); a convex hexagon, pentagon and octagon; the four points; a ring of five points; a square; the Earth with a small reflector-dish glyph, the Moon with a tiny mirror, and a thin beam (teaser).

**World.** The 33-gon `RABBIT_DUCK` in `src/polygons.js`: 33 vertices tracing one outline in about `[-9, -5, 9, 5.5]`: a rounded head on the right, two long lobes pointing left with a narrow slit between them (the duck's bill, or the rabbit's ears), a small notch on the right side of the head (the rabbit's mouth, or the back of the duck's head), and a short neck at the bottom; the eye is a separate dot, not a vertex. Tests: 33 vertices; simple (no two non-adjacent sides meet, with `G.segmentsCross`). Count line: `NL.line({ y: -7, at: -10, unit: 0.5, span: [0, 40], ticks: { label: 5 } })`. Hexagon ABCDEF: A (−3, −2.6), B (1.5, −3.2), C (4.2, −0.2), D (3.0, 3.0), E (−1.2, 3.4), F (−4.4, 0.6) (convex; perimeter 23.96). Four points: M (−4, −2.5), O (4, −2.5), N (0, 4), K (0.4, −0.3) (K inside triangle MON; Q5). Convex beat: the hexagon shifted by (−6, 0), MONK by (+6, 0); region `[-11.5, -4, 11, 5]`. Five points: a regular pentagon of radius 3.5, first vertex straight up. Octagon count line: `NL.line({ y: -5, at: -6, span: [0, 12] })`.

**Beats.**

**2. `dots`** · scene · HOOK
- Screen: 33 white dots appear with a lagged stagger; then one path draws through them in order (each side draws on in turn, quickening), and the last side closes back to the first dot; the eye dot appears last.
- Learn: "33 points, joined in order, and the last one back to the first. What do you see?"
- Teach: "33 points, joined in order."
- Ask: What animal do you see?
- Answer: Some see a rabbit, some a duck. Both are right.

**3. `rabbit-or-duck`** · guess
- Screen: the figure stays; option boxes.
- Learn: "Rabbit or duck? Tap what you saw first."
- Teach: "Tap what you see first."
- Interaction: `W.options` ids `rabbit` ("A rabbit"), `duck` ("A duck"); both are right: `reveal(draft)` (✓ on whichever was picked, never ✗). Right: `clickSel('[data-opt="rabbit"]')`. Wrong: `clickSel('[data-opt="duck"]')` (also accepted).
- After: a white pulse runs along the two left lobes while "bill" writes by them and "duck" under the figure; then "ears" and "rabbit" write the other way round.
  - Learn after: "Both. Look left for a duck's bill, or for a rabbit's ears. Same 33 points, same sides: one figure."
  - Teach after: "A rabbit and a duck."
- Ask: Can the same figure be both?
- Answer: Yes: the long shapes on the left are the duck's bill or the rabbit's ears.

**4. `sides`** · guess (estimate)
- Screen: the count line under the figure with the marker grey at 20.
- Learn: "Without counting one by one: how many sides does it have? Drag the marker to your guess."
- Teach: "Drag the marker to your guess."
- Interaction: `line.marker({ range: [0, 40], snap: 1, start: 20 })`, `reveal(33, { tol: 3 })` (an estimate: ✓ within 3, never ✗). Right: `tapWorld([6.5, -7])` (33). Wrong: `tapWorld([0, -7])` (20).
- After: labels P1…P33 sweep round the figure, each side flashing as a counter ticks up to 33.
  - Learn after (close): "33 sides, one for each point. Joining 33 points in order, the last back to the first, takes exactly 33 segments."
  - Learn after (far): "33: each point starts exactly one side, and the last point's side closes the loop. You guessed {n}."
  - Teach after: "33 points, counted."
- Ask: How many sides? How can you know without counting them?
- Answer: 33, one for each point: each point begins one side, and the last closes back to P1.

**5. `polygon`** · reveal
- Screen: the figure shrinks to a corner. Three points P1, P2, P3 join in order and back: a triangle; four points: a quadrilateral. "vertices" writes by the dots, "sides" by the segments; "polygon" writes last.
- Learn: "Join n points in order, the last back to the first, and you get a polygon. Three points make a triangle; four, a quadrilateral."
- Teach: "Three points, then four."
- Ask: What are the points called, and what are the segments?
- Answer: The points are its vertices; the segments are its sides.

**6. `four-points`** · guess
- Screen: four points M, O, N, K (K inside the triangle of the others). Option boxes.
- Learn: "Four points. In how many different ways can you join them into a quadrilateral? Tap your answer."
- Teach: "Tap how many quadrilaterals."
- Interaction: `W.options` ids `q1` ("1"), `q2` ("2"), `q3` ("3"), `q4` ("4"). Right: `q3`. Wrong: `q1`.
- After: three small copies draw side by side: MONK, MOKN, MKON, each dented at K.
  - Learn after (right): "Three. K, inside, can go between any two of the outer points, and each choice makes a different polygon."
  - Learn after (other): "Three: K can go between any two of the outer points, and each choice gives a different quadrilateral."
  - Teach after: "Three quadrilaterals."
- Ask: How many different polygons can these four points make?
- Answer: Three: the inside point can sit between any of the three pairs of outer points.

**7. `confess`** · reveal · CONFESSION
- Screen: five points in a ring. Joined around the ring: a pentagon. Then joined in the order 1, 3, 5, 2, 4 and back: a star; its sides cross at five points that are not vertices, each ringed in grey with a "?".
- Learn: "I have to confess: 'join them in order' isn't the whole rule. Join these five as a star and the sides cross between their ends."
- Learn (then): "A polygon's sides may meet only at their endpoints, two at each vertex. So the pentagon is a polygon; the star is not."
- Teach: "A pentagon and a star."
- Ask: Why is the star not a polygon?
- Answer: Its sides cross at points that are not endpoints. In a polygon, sides meet only at their endpoints.

**8. `names`** · reveal
- Screen: a table writes on, row by row, each with a small polygon: 3 triangle, 4 quadrilateral, 5 pentagon, 6 hexagon, 8 octagon, 10 decagon, 12 dodecagon (Q4); then "n sides: n-gon"; the rabbit-duck slides back in with "33-gon".
- Learn: "Polygons are named by their number of sides. With n sides it's an n-gon, so our rabbit-duck is a 33-gon."
- Teach: "Names by number of sides."
- Ask: What is a polygon with 8 sides called? With 33?
- Answer: An octagon; a 33-gon.

**9. `diagonals`** · explore
- Screen: the hexagon ABCDEF; a counter "diagonals 0".
- Learn: "A diagonal joins two vertices that aren't next to each other. Tap two vertices to draw one. Draw them all."
- Teach: "Tap pairs of vertices. Draw every diagonal."
- Interaction: `W.connect` (`draw: 'segment'`, color teal, `allow` refuses neighbors with "That's a side.") inside `ctx.explore({ done: () => w.count() === 9 })`. Progress captions: "{n} so far. Some pairs aren't joined yet." / "That's a side, not a diagonal." / "Nine diagonals: every one is drawn. Tap the arrow to continue." (teach: "Draw {9 − n} more." / "All nine. Continue."). Right: first tap `a` then `b` and check the counter still reads 0; then pairs a-c, a-d, a-e, b-d, b-e, b-f, c-e, c-f, d-f, checking the lock after 8 and 9. Wrong falls back to right.
- Ask: How many diagonals does a hexagon have?
- Answer: Nine.

**10. `convex`** · guess
- Screen: the hexagon on the left and quadrilateral MONK on the right.
- Learn: "One of these polygons is caved in; the other isn't. Tap the caved-in one."
- Teach: "Tap the caved-in polygon."
- Interaction: `W.choice` on the two polygons (`hitMode: 'all'`, so the inside is tappable). Right: `tapWorld([8, -1])` (MONK). Wrong: `tapWorld([-6, 0])` (the hexagon).
- After: each side of each polygon extends into a grey dashed line: the hexagon always stays on one side of its side lines; one of MONK's cuts through it. "convex" writes under the hexagon, "concave" under MONK.
  - Learn after (right): "Yes, that one is concave, caved in at K. The hexagon is convex. Extend a side of the concave one: it cuts through."
  - Learn after (other): "The hexagon has no dents: it's convex. The quadrilateral is caved in at K: concave. Extend a side there: it cuts through."
  - Teach after: "Side lines extended."
- Ask: Which polygon is concave?
- Answer: The quadrilateral, dented at K. The hexagon is convex.

**11. `one-vertex`** · guess
- Screen: a convex pentagon ABCDE: the two diagonals from B draw (teal) and the three triangles shade in turn, "2 diagonals, 3 triangles"; the hexagon from A: "3 diagonals, 4 triangles". Then an octagon with one vertex marked, and the octagon count line with the marker grey at 3.
- Learn: "From one vertex, a pentagon has 2 diagonals and 3 triangles; a hexagon 3 and 4. Guess an octagon's triangles."
- Teach: "Drag the marker to your guess."
- Interaction: `line.marker({ range: [0, 12], snap: 1, start: 3 })`. Right: `tapWorld([0, -5])` (6). Wrong: `tapWorld([2, -5])` (8).
- After: the octagon's 5 diagonals from the vertex draw; its 6 triangles shade one by one with a count; `reveal(6)`.
  - Learn after (right): "Six: 5 diagonals from one vertex make 6 triangles, two fewer than the 8 sides."
  - Learn after (other): "Six: from one vertex an octagon has 5 diagonals, and they make 6 triangles, two fewer than its 8 sides."
  - Teach after: "An octagon's triangles."
- Ask: How many triangles do the diagonals from one vertex of an octagon form?
- Answer: Six, using five diagonals.

**12. `perimeter`** · reveal
- Screen: a pen point travels round the hexagon from A; each side, as it is traveled, peels off and lays flat, end to end, along a gold bar on a line below. "ρ" writes beside the bar. Then a square with side a: its four sides lay end to end, "$\rho = a + a + a + a = 4a$".
- Learn: "Trace a polygon all the way round. The distance you travel is its perimeter: the sum of its sides. A square of side a: 4a."
- Teach: "A trip around the hexagon."
- Ask: What is the perimeter of a square with side a?
- Answer: a + a + a + a = 4a.

**13. `your-turn`** · guess · YOUR TURN
- Screen: a convex polygon with many vertices, a "…" gap on its far side standing for "and so on", labeled "n sides"; one vertex V marked. Option boxes.
- Learn: "Your turn. A convex polygon has n sides. How many diagonals can you draw from one vertex? Tap your answer."
- Teach: "Your turn: diagonals from one vertex?"
- Interaction: `W.options` (`markWrong: true`, `tex: true`) ids `n1` ("$n-1$"), `n2` ("$n-2$"), `n3` ("$n-3$"). Right: `n3`. Wrong (tempting): `n1`.
- Tempting wrong answer: n − 1, one to every other vertex.
- After: from V, a line to every other vertex: the two to its neighbors turn white (they are sides), V itself greys, the rest are teal; a count "n − 3" writes.
  - Learn after (right): "n − 3. Of the n vertices, one is V itself and two are its neighbors, joined to V by sides."
  - Learn after (n1): "There are n − 1 other vertices, but the two next door are joined by sides, not diagonals: n − 3."
  - Learn after (n2): "n − 2 is the number of triangles. Diagonals skip V and its two neighbors: n − 3."
  - Teach after: "Diagonals from one vertex."
- Ask: How many diagonals from one vertex of a convex n-gon? How many triangles do they form?
- Answer: n − 3 diagonals, forming n − 2 triangles.

**14. `resolve`** · HOOK RESOLVED
- Screen: back to the rabbit-duck. "33-gon", "33 vertices", "33 sides" write beside it; one side line extends and cuts through the figure, and "concave" writes.
- Learn: "Back to the rabbit-duck. It's a polygon: a 33-gon, with 33 vertices and 33 sides. And it's concave, caved in at the mouth."
- Teach: "The rabbit-duck, named."
- Ask: Name the rabbit-duck figure as precisely as you can.
- Answer: A concave 33-gon.

**15. `teaser`** · TEASER
- Screen: the Earth and the Moon; a thin beam runs from the Earth to a small mirror on the Moon and back. The beam then turns slightly, misses the Moon, and runs off the stage edge, an arrowhead at its tip.
- Learn: "Next: a laser beam from Earth to a mirror on the Moon is a segment. Turn it a hair, and it misses and goes on forever."
- Teach: "Next: Chapter 3, Rays and Angles."
- Ask: How is the missed beam different from a segment?
- Answer: It has only one endpoint and goes on forever in one direction: a ray. Chapter 3 begins there.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `rabbit-or-duck` | `clickSel('[data-opt="rabbit"]')` | `clickSel('[data-opt="duck"]')` (also accepted) |
| `sides` | `tapWorld([6.5, -7])` | `tapWorld([0, -7])` |
| `four-points` | `clickSel('[data-opt="q3"]')` | `clickSel('[data-opt="q1"]')` |
| `diagonals` | `data-pt` a then b (refused, count 0), then the nine pairs | falls back to right |
| `convex` | `tapWorld([8, -1])` | `tapWorld([-6, 0])` |
| `one-vertex` | `tapWorld([0, -5])` | `tapWorld([2, -5])` |
| `your-turn` | `clickSel('[data-opt="n3"]')` | `clickSel('[data-opt="n1"]')` |

**Teacher's guide summary.**
- Big idea: a polygon is made by joining n points in order, the last back to the first, with sides that meet only at their endpoints. Polygons are named by their number of sides, have diagonals, are convex or concave, and have a perimeter, the sum of their sides. Time: about 12–15 minutes.
- Concepts: *polygon, vertex, side* (`dots`, `sides`, `polygon`); *the same points can make different polygons* (`four-points`); *sides meet only at endpoints* (`confess`: pentagon vs star); *names; n-gon* (`names`); *diagonals* (`diagonals`, `one-vertex`, `your-turn`); *convex vs concave* (`convex`, `resolve`); *perimeter* (`perimeter`).
- Examples: the rabbit-duck 33-gon (hook and resolve); triangle and quadrilateral; four points, three quadrilaterals; five points, pentagon and star; the hexagon's nine diagonals; diagonals from one vertex in a pentagon, hexagon, octagon and n-gon; the square's perimeter 4a.
- Where students go wrong: counting n − 1 diagonals from a vertex (the neighbors are joined by sides); thinking four points make only one quadrilateral; calling the star a polygon; mixing up convex and concave ("concave" has a cave in it); forgetting the closing side when counting sides.
- Background (beyond the lesson): a polygon has n(n − 3)/2 diagonals in all (a hexagon: 9); the n − 2 triangles from one vertex lead later to the angle sum (n − 2) · 180°. A figure like the star is a "star polygon" in some books, but not a polygon by this course's definition. The rabbit-duck first appeared in the German humor magazine *Fliegende Blätter* in 1892 and was made famous by the psychologist Joseph Jastrow (1899) and later by Wittgenstein. Follow-up: students invent a polygon with an interesting shape and give its number of sides and whether it is convex or concave. The opening quote is Euclid's own naming of figures by their number of sides.

## 4. Shared widgets needed

**Reused as they are.** From `lessons/shared/src/`: `E.*` (mobs, `Create`/`Write`/`FadeIn`/`FadeOut`/`Transform`/`Shift`/`Indicate`/`ShowPassingFlash`/`MoveAlong`, `LaggedStart`/`Succession`, `Label` for KaTeX, `E.Text`), `W.choice` (the posts in 02-1, the cities in 02-4, the two polygons in 02-6), `W.mark`, `W.draggable`, `W.local`, `ctx.ask` / `ctx.explore({ done })` / `ctx.say` / `ctx.poke`, `GLYPH`, `Q.beat()`. Everything lesson-specific (the desert, the stands and the board, the dog, the snails, the map, the net, the 33-gon, the Earth and Moon) stays in each lesson's `figures.js`.

**From the Chapter 1 design (its §4), built once for both chapters:** `W.options` (every Chapter 2 lesson), `W.sorter` with box bins (02-1, 02-3, 02-5), `h.dragSel` in `check.mjs` (the first card of each sorter beat), and optionally `LG.highlight` (one underline in 02-5). If Chapter 2 is built before Chapter 1, these are built first, to that spec. No other `LG.*` widget is used here.

**New, and nothing else:**
- `lessons/shared/src/numberline.js`, exposing `window.NL` (§4.2): number lines and rulers with points, bars, braces, a draggable ruler and a guess marker. Used by all six lessons.
- `W.connect` in `widgets.js` (§4.3): join points by tapping pairs. Used by 02-1 (the lines through five points) and 02-6 (a hexagon's diagonals).
- `W.proof` in `widgets.js` (§4.4): a statements-and-reasons table. Used by 02-3 (the solved equation), 02-4 (the betweenness proof, both cases) and 02-5 (the midpoint theorem).
- Three pure helpers in `geom.js` (§4.5): `G.collinear`, `G.segmentsCross`, `G.clipLine`.
- `build.mjs`: `'src/numberline.js'` goes right after `'src/widgets.js'` (after `'src/logic.js'` once that exists) in both `SHARED_SCRIPTS` and `GUIDE_SCRIPTS`.
- Tests: `lessons/shared/test/numberline.test.mjs` (`node:test`) on `NL.map`, `NL.snap` and `NL.fmt`, which `numberline.js` also exports through `module.exports` when loaded in Node (as `geom.js` does); `geom.test.mjs` gains cases for the three helpers; browser tests in the style of `chrome.test.mjs` for `marker()` (tap, drag, snap, keys, `lock`, rebuild through `setDraft`, `reveal` and `judge`), `ruler()` (drag, snap, bounds, `onRelease`), `slide`/`flip` (fixed points read new coordinates), `W.connect` (join, repeat, refuse, `need`, `setDraft`) and `W.proof` (wide and narrow layouts, `blank`/`fill`, `inset`).

### 4.1 Contract every new widget keeps (as Chapter 1 §4.1)

- Guess widgets are built on the existing `base()`: `draft` (undefined until the learner acts), `setDraft(v)`, `on(fn)`, `onChange` (owned by the player), `emit()`, `lock()`, `destroy()`, `mobs`. So `ctx.ask(widget, { default })` works unchanged, and on rebuild the player calls `setDraft(saved)` then `lock()`.
- Drafts are JSON: a number (`marker`), an array of `[id, id]` pairs (`connect`).
- `setDraft(v)` and every `set(...)` redraw the final state for `v` at once, with no animation, so rebuilds and resizes are exact; every method that returns an Anim has an instant end state when `scene.instant` is true.
- Sizes are CSS px × `scene.uiScale`. Colors: idle `#888888`; the learner's pick or marker `#FFFF00`; revealed truth `#58C4DD`; ✓ via `W.mark(…, true)`; ✗ only when `markWrong` is true.
- Every tappable or draggable element has `role` (`button` or `slider`), `tabindex="0"`, an `aria-label`, keyboard use as listed, and loses them on `lock()`.
- Data attributes for walkthroughs: `data-track`, `data-marker`, `data-ruler`, `data-pt`, `data-row` (listed per widget).
- HUD widgets return `inset()`, the px band they occupy, for `ctx.frame(region, { insets })`. World widgets return `region()`, their world box, for `ctx.frame` and for `check.config.mjs` `figure`.

### 4.2 `NL.line(scene, opts)` — a number line or a ruler

Numbering: coordinate `c` sits at world point `[at + dir · unit · c, y]`. Pure helper `NL.map({ at, unit, dir })` → `{ x(c), c(wx) }`.

`opts`:
- `y` (default 0); `at`, the world x of coordinate 0 (default 0); `unit`, world units per coordinate unit (default 1); `dir`, 1 when numbers grow to the right, −1 when they grow to the left (default 1).
- `span: [c0, c1]` (required): the coordinates drawn.
- `look`: `'line'` (default) or `'ruler'`.
  - `'line'`: a white 2 px line over the span plus 0.6 unit at each end, with arrowheads at both ends (`arrows`, default true); ticks 8 px tall centered on the line; numbers under the ticks.
  - `'ruler'`: the white line stays fixed (it is the thing measured); under it hangs a hollow grey band `band` world units tall (default 0.9 × `unit`), from `y` down to `y − band`, with ticks rising from the band's top edge (whole units 40% of the band, `minor` ticks 25%) and the numbers inside the band. The band carries the numbering: `slide`, `flip`, `extend` and `ruler()` move the band and its numbers, never the line.
- `ticks: { every = 1, label = 1, minor = 0 }`: tick spacing; `label` is a step (label every k units), an array of coordinates to label, or 0 for none; `minor` adds shorter ticks at that spacing.
- `color` (line and ticks; default `#FFFFFF` for `'line'`, `#888888` for the band), `numColor` (default `#888888`), `size` (number font px; default 16, 13 when narrow; × uiScale), `z` (default 10), `id` (default `'nl'`, used in data attributes).

Returns `line`:
- `mobs`; `x(c)` → world point of coordinate `c`; `c(p)` → coordinate (unsnapped) of the foot of world point `p` on the line.
- `state()` → `{ at, unit, dir }`; `set({ at, dir })` → instant redraw (band, numbers and every attached point, bar and brace follow).
- `show({ runTime })` → Anim: the line (and band) draw on with `Create`, ticks with `LaggedStart` (lag 0.05), numbers with `Write`. `hide()` → Anim: everything the line made fades out.
- `slide(dAt, opts)` → Anim: the numbering moves `dAt` world units; points fixed in the world read their new coordinates live.
- `flip(pivotC, opts)` → Anim: the numbering reverses about coordinate `pivotC` (the band narrows to nothing and opens mirrored; numbers re-write); afterwards `dir` is `−dir` and `pivotC` is where it was.
- `extend(span, opts)` → Anim: the line or band grows (or shrinks) to a new span; new ticks and numbers write on.
- `point(id, where, opts)` → `pt`. `where` is `{ c }` (rides the numbering: moves with `slide` and `flip`) or `{ x }` (fixed in the world: its coordinate changes when the numbering moves). `opts`: `name` (KaTeX; default `id`; `''` for none), `nameSide` (`'above'`, default, or `'below'`), `color` (dot; default `#FFFFFF`), `r` (px, default 5), `coord` (default false; when true the live coordinate is written under the dot, or just above the band for `'ruler'`, in `coordColor`, default teal `#5CD0B3`, formatted by `NL.fmt`). `pt.c()` → current coordinate; `pt.moveTo(c, opts)` → Anim; `pt.show()` / `pt.hide()` → Anims; `pt.mobs`.
- `bar(a, b, opts)` → mob: a thick bar along the line from `a` to `b` (each a coordinate or a `pt`, followed live). `color` (required), `width` (px, default 6), `lift` (px above the line, default 0; stacked bars use 12, 24, …), `label` (KaTeX string, or `(ca, cb) => string` re-evaluated live; centered above the bar), `labelColor` (default `color`). `bar.grow(opts)` → Anim (draws on from `a` to `b`); `bar.set({ a, b, lift })` instant; `bar.moveTo({ a, b, lift }, opts)` → Anim (slides the bar to lie elsewhere, e.g. two bars end to end over a third).
- `brace(a, b, opts)` → mob: a bracket from `a` to `b` with a label. `side` (`'above'`, default, or `'below'`), `color` (default gold `#F0AC5F`), `label` (KaTeX string or function of the two coordinates, live). `brace.show()` → Anim; `brace.set({ a, b })` instant.
- `ruler(opts)` → explore widget, `look: 'ruler'` only: the band can be dragged sideways. `snap` (in world units of `at`; default `unit`), `bounds: [atMin, atMax]`, `onRelease(state)`. `on(fn)` fires with `state()` on every move; `lock()`. Keyboard: ←/→ move by `snap`. DOM: the band's hit path carries `data-ruler="<id>"`. The walkthrough drags it with `h.drag` between world points inside the band (y between `y` and `y − band`).
- `marker(opts)` → guess widget: a marker riding the line. `id` (default `'m'`), `range: [c0, c1]` (default `span`), `snap` (default 1), `start` (default the middle of `range`; drawn grey until the learner acts), `readout` (default true: the snapped value written in yellow above the marker), `fmt` (default `NL.fmt`), `label` (aria-label). A tap anywhere on the line inside `range` (hit band 40 px tall) puts the marker there; dragging moves it; ←/→ step by `snap`, Shift+←/→ by 5 × `snap`, Home/End jump to the ends. `draft` is the snapped coordinate. Plus `reveal(truth, { tol = 0, markWrong = false, label })` → Anim: a blue dot at `truth` with its value (or `label`) in blue; ✓ beside the yellow marker when |draft − truth| ≤ `tol`; ✗ only with `markWrong`. `judge()` → `'right'` / `'wrong'`, or undefined before `reveal`. DOM: hit band `data-track="<id>"`; handle `data-marker="<id>"` (role `slider`, `aria-valuenow`).
- `region(pad = 0.5)` → world box `[x0, y0, x1, y1]` holding the line, band, numbers and labels (label heights converted at the current camera scale).
- `on(fn)` fires with `state()` whenever the numbering moves (`slide`, `flip`, `set`, a ruler drag).

Pure (exported in Node): `NL.map(state)`; `NL.snap(v, step, [lo, hi])` (nearest multiple of `step`, clamped); `NL.fmt(c)` (integers plain; up to 3 decimals without trailing zeros, so 0.07 and 7.125; negatives with a true minus sign "−"; a thousands comma, 1,164).

### 4.3 `W.connect(scene, pts, opts)` — join points by tapping pairs

- `pts`: `[{ id, p, label }]`, world points. The widget draws each as a white dot (r 5 px) with its KaTeX label, unless `opts.drawDots === false` (the lesson drew them).
- `opts`: `draw` (`'segment'`, default, or `'line'`: the whole line through the two points, clipped to `clip`, with arrowheads at the clip edge); `clip` (world box, required for `'line'`); `allow(a, b)` → `true`, or a short reason (≤ 30 characters, e.g. "That's a side."); `color` (joins; default `#FFFFFF`); `width` (px, default 2); `need` (joins needed for `draft` to be defined; default the number of allowed pairs).
- Behavior: tap a point and it gets a yellow ring (selected); tap another and the pair joins (draws on in 0.5 s), and the selection clears. Tapping the selected point again unselects it. A pair already joined flashes and does not count again. A pair `allow` refuses flashes grey and dashed for 0.6 s and is not joined. Keyboard: Tab between points, Enter or Space selects.
- Returns a widget (§4.1) plus `joins()` → `[[a, b], …]` in the order drawn (each pair in `pts` order); `count()`; `allPairs()` → every allowed pair; `undo()`; `clear()` → Anim (joins fade, state resets). `draft` is undefined until `count() ≥ need`, then `joins()`. `setDraft(pairs)` draws exactly those joins at once.
- Events: `on(fn)` receives `{ kind, a, b, reason, count }`, `kind` one of `'select'`, `'unselect'`, `'join'`, `'repeat'`, `'refused'`. The lesson updates its counter and caption from these and calls `ctx.poke()`.
- DOM: each point's hit circle (r 22 px × uiScale) carries `data-pt="<id>"`, role `button`, `aria-label` "point <label>", and `aria-pressed="true"` while selected.
- Use: `ctx.explore({ done: () => w.count() >= N })`; the walkthrough taps pairs with `clickSel('[data-pt="…"]')`.

### 4.4 `W.proof(scene, rows, opts)` — a statements-and-reasons table

- `rows`: `[{ id, s, r }]`: `s`, a statement (KaTeX; colors allowed with `\textcolor`); `r`, its reason (plain text, ≤ 60 characters). At most 7 rows.
- `opts`: `place` (`'left'`, `'right'` or `'top'`; default `'left'` on a stage ≥ 700 px wide, `'top'` when narrow); `width` (px; default 46% of the stage beside a figure, the full width between the side zones on top); `size` (default 17, 14 when narrow; × uiScale); `numbered` (default true); `header` (default true: small grey "statement" and "reason" over the columns; never when narrow).
- Wide layout: two columns, statements white, reasons grey `#888888`. Narrow layout: one column, each reason under its statement in grey italic at 0.85 × `size`.
- Returns:
  - `show({ from, upTo })` → Anim: rows write on one at a time, statement then reason, from row `from` through row `upTo` (ids; defaults first and last).
  - `blank(id, part)` (instant): cell `'s'` or `'r'` becomes a dashed 1.5 px grey box the size of its text.
  - `fill(id, part, text, { color })` → Anim: writes the cell (default color truth blue). `set(id, part, text, { color })` does it at once.
  - `flash(id)` → Anim (`Indicate` on the row); `mark(id, ok)` → a `W.mark` beside the row.
  - `rowBox(id)` → `{ x, y, w, h }` in HUD px; `inset()` → px band (`{ left }` or `{ right }` beside a figure, `{ top }` on top); `hide()` → Anim; `mobs`.
- The table is never tapped: guesses about a row use `W.options`, placed under the figure. DOM: each row carries `data-row="<id>"`.

### 4.5 Pure helpers in `geom.js`

- `G.collinear(p, q, r, eps = 1e-9)` → true when twice the triangle's area is at most `eps` × the longest side.
- `G.segmentsCross(p1, p2, q1, q2)` → true when the two closed segments share a point other than a shared endpoint.
- `G.clipLine(p, q, box)` → `[a, b]`: where the line through `p` and `q` leaves `box` (`[x0, y0, x1, y1]`). Used by `W.connect` with `draw: 'line'` and by lessons' own drawn lines.

The lessons' tests use them: 02-1 (no three of its five, six or ten points collinear), 02-6 (the 33-gon and the quadrilaterals are simple; the star is not).

## 5. Open questions for the owner

1. **Q1 (02-2, 02-3): comic-strip scenes.** Both hooks come from comic strips. The lessons retell them with new characters: a girl and a scruffy mutt (nothing like any comic dog), and two students at a desk, with the dialogue in our own words. Default: as designed.
2. **Q2 (02-5, and the 02-4 teaser): the net picture's subject.** The source's computer net is a portrait of a famous actress; we draw no real person's likeness and do not copy the artwork. Default: the same net technique applied to the desert bird from 02-1, so the chapter's own scene returns. The owner may name a different subject; the net builder in `src/net.js` takes any outline.
3. **Q3 (02-4): computed mileage.** The source gives no distances between the cities; the lesson computes great-circle miles (417, 516, 923; 466, 698, 795) and shows them. Default: shown, marked in the guide as computed. The alternative is to measure on the drawn map in "map units" only.
4. **Q4 (02-6): the definition of polygon and the names table.** The page with the source's formal definition and its table of names did not survive in the text copy. The lesson uses: n ≥ 3 points in a plane joined in order, the last to the first, sides meeting only at their endpoints, two at each vertex; and the names for 3, 4, 5, 6, 8, 10 and 12 sides. Please check both against the printed page (for example, whether the source also forbids two neighboring sides from lying on one line).
5. **Q5 (02-6): the four points' labels.** The source's figure labels are only partly legible (an M, an O and a K show); the lesson uses M, O, N, K, with K inside the triangle of the others, which is the arrangement that gives the source's "three different polygons".
6. **Q6 (02-4): the seating puzzle.** Five students in a row with four clues has no answer if the seats are evenly spaced, so it depends on the spacing in the source's figure, which the text copy does not show. Default: not used. With the spacing, it could replace or follow `your-turn`, using `W.sorter` with five seat bins.
7. **Q7 (02-1): the desert drawings.** The source shows a photograph; the lesson draws new line art of straight lines and a large bird outline in the manner of the desert figures. Default: as designed.
