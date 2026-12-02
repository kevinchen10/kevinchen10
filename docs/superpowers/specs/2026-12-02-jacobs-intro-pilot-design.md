# Jacobs Introduction pilot: "Euclid, the Surfer, and the Spotter"

Date: 2026-12-02. Each decision is marked **owner** (the owner decided it) or **call** (Claude decided it; the owner can change it).

## 1. Intent

A series of interactive lessons that follows Harold Jacobs' *Geometry: Seeing, Doing, Understanding* in the order of its table of contents, borrowing its examples as lesson ideas and visuals. **(owner)** This pilot builds the first entry, the book's Introduction, "Euclid, the Surfer, and the Spotter" (book pages 1–3). It also settles the template every later lesson reuses: the video-player look and the two modes. **(owner: pilot first)**

The source is the owner's PDF of Jacobs (Internet Archive scan, 682 pages). Text extracted with `pdftotext -layout`. Every example in this lesson comes from the Introduction. Where the lesson goes beyond the book, it says so (section 7). **(owner: stay with Jacobs)**

### What the learner should leave with

1. Euclid's *Elements* begins by constructing a triangle with three equal sides using only a straightedge and a compass.
2. Measuring many spots suggests where the spotter should build (near the center) and shows something surprising about the surfer (every spot seems to give the same total).
3. Measuring can only suggest. To be sure, we need reasoning, which is what Chapter 1 begins.

## 2. Goals, non-goals, anti-goals

| Type | Item |
| --- | --- |
| Goal | Two modes. **Teaching mode**: the on-screen words are directions only, never explanations of concepts, sized for a projector; a teacher clicks through while the class watches. **Learning mode**: full narration for a student alone. **(owner)** |
| Goal | The video-player look (section 5). **(owner)** |
| Goal | Every example, number and question comes from Jacobs' Introduction. The answers stay at the level Jacobs leaves them: measurements and conjectures, no proofs. **(owner)** |
| Goal | The 3Blue1Brown techniques from the original brief still hold: the learner guesses before every reveal, with their guess shown next to the truth; intuition before formal names; one planned "I have to confess" moment; a "your turn" problem whose tempting wrong answer gets its own explanation; a teaser for the next lesson. **(owner, original brief)** |
| Goal | Works on a Windows laptop (Chrome/Edge, 125–150% scaling), on a projected smart board (touch), and on a phone from 360 px. **(owner: laptop, smart board; call: phone kept)** |
| Non-goal | Proofs that Jacobs does not give here: the Fermat point / 60° rotation for the spotter, the area argument (Viviani's theorem) for the surfer. **(owner)** |
| Non-goal | Chapter 1 lessons. They come after the pilot is approved. **(owner)** |
| Non-goal | Accounts, saving work to a server, sound. **(call)** |
| Anti-goal | Explanations of concepts on screen in teaching mode. **(owner)** |
| Anti-goal | Generic app chrome: a header bar, a footer button bar, rounded pill buttons. **(owner: "doesn't look AI generated")** |
| Anti-goal | Copying Jacobs' text, cartoons or figures. Ideas, numbers and questions are borrowed; every drawing and sentence is new. **(call: copyright)** |
| Anti-goal | Chapter-like structure inside the lesson: cards, section headings. **(owner, original brief)** |

## 3. Constraints

- Background `#000`. **(owner)**
- Manim-like animation: quintic smooth easing, strokes that draw on, staggered reveals; KaTeX for math. **(owner)**
- One self-contained HTML file with KaTeX inlined, no network requests. **(call, as before)**
- Reuse the engine, player and widgets built for the first lesson (`lessons/geometric-proof/src/`); they are tested (46 tests). **(call)**
- Page title: "Euclid, the Surfer, and the Spotter" (the lesson's topic name, which is Jacobs' title). **(owner: topic name only)**

## 4. Approaches

| Decision | Options | Picked |
| --- | --- | --- |
| How far this round goes | A. Pilot the Introduction, then fan out Chapter 1. B. Introduction plus all of Chapter 1 now. C. One long lesson per chapter. | **A (owner)** |
| Look | 1. Compass and straightedge. 2. Video player. 3. Drafting sheet. (Mockups: claude.ai/artifact/FxY3mnGAFTieoVCzyyNuUm) | **2 (owner)** |
| Answers | Stay at Jacobs' level (measure, conjecture) vs. add proofs as marked extensions | **Stay with Jacobs (owner)** |
| Code | Reuse the first lesson's engine as a shared library vs. start fresh | **Reuse: copy into `lessons/shared/` (call)** |

## 5. The video-player look **(owner: theme; call: details)**

- The stage fills the whole window. There is no top bar and no bottom button bar.
- **Subtitles**: in learning mode the narration sits over the bottom of the stage, centered, at most two lines on a laptop and three on a phone, on a 72%-black band so it reads over any figure. Camera regions reserve the subtitle band so it never covers a figure.
- **Next zone**: a tall strip on the right edge, full height, about 64 px wide (48 px on a phone), with a chevron. Clicking or tapping anywhere in it continues. On guess beats it is locked (dimmed chevron) until a guess exists, then shows "check" under the chevron. A matching narrow **back zone** on the left edge, fainter.
- **Progress**: a 3 px line along the very bottom, filled to the current beat's share of the lesson. No step numbers, no chapter marks.
- **Teaching mode direction**: a short line of text in the top-left corner (24–28 px on a laptop), e.g. "Drag the house." Non-interactive beats show a short neutral label of what is on screen, never an explanation.
- Type: Newsreader (Google Fonts, inlined as woff2 so the file stays offline) for subtitles and directions; KaTeX_Main for math and point labels.
- Colors keep their roles: yellow `#FFFF00` is the learner's guess, blue `#58C4DD` the truth, green `#83C167` / red `#FC6255` only right/wrong. Quantities: the spotter's total path is teal `#5CD0B3`; the surfer's total path is gold `#F0AC5F`; the island outline is white; the sea is grey contour lines.
- Keys: → / Space / Enter / Page Down continue; ← / Page Up go back (presentation clickers send Page Down/Up). A guess slider with focus keeps its arrow keys.

## 6. The two modes **(owner: modes; call: switching)**

- A first screen shows the title and two large choices: **Teach** ("project it and click through with your class") and **Learn** ("work through it on your own").
- `?mode=teach` or `?mode=learn` in the URL skips the first screen, so a teacher can bookmark it. The chosen mode is remembered in `localStorage` (try/catch) and can be switched with the `T` key or a small mode label in the top-right corner.
- Both modes run the same beats, the same guesses and the same reveals. Only the words differ: each beat has a `learn` caption and a `teach` direction. In teaching mode, readouts (lengths, totals, "you / truth") still show: they are data, not explanations.
- Teaching mode uses larger figures and labels (scale 1.25) for projection.

### 6a. Delivery **(call, from the builder check)**

The lesson is published as a private claude.ai Artifact (as the first lesson was) and also kept as a standalone `index.html`. A query string on an Artifact link may not reach the page, so the Teach/Learn first screen always shows unless `?mode=` arrives; `?mode=` and the remembered mode are conveniences, never the only way in.

### 6b. Teacher's guide **(owner: printable guide that opens with a summary; call: contents and format)**

A printable page, `guide.html`, published beside the lesson and linked from the first screen ("Teacher's guide"). It is for the teacher, never projected. In order:

1. **Overview.** The lesson's source (Jacobs, Introduction, pp. 1–3, Exercises 1–7), its big idea in two sentences, and the running time (about 12–15 minutes in teaching mode).
2. **Concepts covered, and how each is covered.** For each concept (the equilateral triangle and Euclid's construction; distance to a point vs. distance to a line, the perpendicular; measuring to form a conjecture; measuring is not proving), one line naming the step(s) where it appears and what the class does there (predicts, drags, compares).
3. **Examples covered, and how.** Euclid's first construction (*Elements* I.1); the spotter (Exercises 2–4, Jacobs' points D and E); the surfer (Exercises 5–7, Jacobs' point D); the worst places (Exercises 4 and 7). For each: what is on screen, what the class predicts, what the reveal shows.
4. **Where students usually go wrong.** The surfer's best spot is "the center again"; the spotter's worst spot is "the middle of a beach". What to say when they do.
5. **Step-by-step script (an example, not a requirement).** For every step: what is on screen, the direction shown, a suggested thing to say (the learning-mode narration), the question to ask the class, and the answer.
6. **Background for the teacher (beyond the lesson).** Two short paragraphs, clearly marked as going beyond Jacobs' Introduction and not shown to students: the surfer's total is the same everywhere for a reason (Viviani's theorem, provable with areas once Chapter 9 is reached), and the spotter's best point is the center (a special case of the Fermat point). **(call: the lesson stays with Jacobs; this is only teacher background)**

The guide is generated from the same beat data the lesson uses (each beat carries its `learn`, `teach`, `ask` and `answer` text), so the script and the lesson cannot drift apart. It prints cleanly on Letter/A4 in black on white (its own print stylesheet), and reads well on screen.

## 7. The lesson, beat by beat

World units: kilometers. The island is the equilateral triangle **A** = (0, 0), **B** = (12, 0), **C** = (6, 6√3 ≈ 10.392). Numbers below are computed from these coordinates and agree with Jacobs' to 0.1 km.

- Jacobs' spotter point D: DA = 4.4, DB = 9.1, DC = 8.0, total 21.5 → **D ≈ (3.356, 2.845)**.
- Jacobs' spotter point E: EA = 10.5, EB = 5.0, EC = 7.0, total 22.5 → **E ≈ (9.552, 4.360)**.
- Jacobs' surfer point D: 1.5 (to AC) + 2.8 (to AB) + 6.1 (to BC) = 10.4 → **(3.349, 2.800)**, the same spot as the spotter's D to within 0.05 km, so the lesson uses one point D for both.
- Spotter total at the center (6, 3.464): 3 × 6.928 = **20.78 km**; at a corner: 0 + 12 + 12 = **24 km**; at the midpoint of a side: 6 + 6 + 10.39 = **22.39 km**.
- Surfer total anywhere on the island: **10.39 km** (Jacobs: 10.4).

Each beat lists what happens, the **learn** caption (draft) and the **teach** direction. "Guess" beats lock the next zone until the learner commits.

1. **Euclid.** A segment AB draws on. *Learn:* "About 2,300 years ago, Euclid's *Elements* began with one task: build a triangle with three equal sides, using only a straightedge and a compass." *Teach:* "Euclid's first construction."
2. **Where do the circles cross? (guess)** Two compass circles, centered at A and B with radius AB, are about to be drawn. The learner taps where they think the circles will meet above AB. Reveal: the circles draw on (compass swing animation), their crossing C appears in blue beside the yellow tap; then CA and CB draw on and the word **equilateral** appears only now. *Learn:* "Set the compass to the length of AB and draw a circle around A, then around B. Where will they cross? Tap your guess." *Teach:* "Tap where the circles will cross."
3. **The island.** The triangle scales up to 12 km a side; grey sea contours draw around it; labels "12 km". *Learn:* "Make it an island, 12 km on each side. One stormy night a ship sinks, and two sailors swim ashore." *Teach:* "An island, 12 km on each side."
4. **The spotter.** A small line-art lookout figure appears at corner A, then B, then C (rotating). *Learn:* "One sailor wants to be rescued. He'll watch for ships from a different corner each day, so he wants a house with a path to each corner, and as little path to clear as possible." *Teach:* "The spotter: a path to every corner."
5. **Where should the spotter build? (guess)** Tap a spot. *Learn:* "Where should he build? Tap your guess." *Teach:* "Tap the best place for the spotter's house."
6. **Measure (explore).** Two pins appear first, Jacobs' D (21.5 km) and E (22.5 km), with their three paths and lengths written as sums in KaTeX: `4.4 + 9.1 + 8.0 = 21.5`. Then the house is draggable: three teal paths follow it with live lengths and the total; each release drops a pin labeled with its total. Unlocks after 3 pins of the learner's own, with a visible counter ("pins 1 of 3") and the caption saying how many are left (lesson learned from the first lesson). *Learn:* "Jacobs measured two spots. D needs 21.5 km of path, E needs 22.5 km. D is better, but where is best? Drag the house and drop pins." *Teach:* "Drag the house. Drop three pins."
7. **Every spot, measured (reveal).** The island fills with a teal heat map of the total at about 2,000 spots, darkest where the total is least, fading in with a lagged sweep. The lowest measured spot is marked blue near the center (20.8 km) beside the yellow guess, with the score line "you: 21.9 km · lowest measured: 20.8 km". *Learn:* "Measuring 2,000 spots, the least path, about 20.8 km, is near the center. Your guess needs …" *Teach:* "Every spot, measured."
8. **The surfer.** The pins and heat map clear. A surfer figure appears. Paths now run from the house straight to each beach, meeting it square, with small right-angle marks; the word **perpendicular** appears only after the marks are seen. *Learn:* "The other sailor wants to surf, and loves all three beaches equally. His paths go straight out to each beach, meeting it square: the shortest way to reach it." *Teach:* "The surfer: a path to every beach."
9. **Where should the surfer build? (guess)** *Learn:* "Where should the surfer build to clear the least path? Tap your guess." *Teach:* "Tap the best place for the surfer's house."
10. **Measure (explore).** Jacobs' D first: `1.5 + 2.8 + 6.1 = 10.4`. Then drag and drop 3 pins of their own; gold paths, live lengths and total. *Teach:* "Drag the house. Drop three pins."
11. **I have to confess (reveal).** The gold heat map fills in, and it is one flat color: every spot gives 10.4 km. Score line: "you: 10.4 km · every spot: 10.4 km". The pins all read 10.4. *Learn:* "I have to confess: there is no best spot. Center, edge, anywhere: every spot we measure gives 10.4 km." *Teach:* "Every spot, measured."
12. **Measuring isn't proving.** A pin goes to a spot no one measured, with a question mark. *Learn:* "But we measured a few thousand spots, to a tenth of a kilometer. Is it 10.4 at every one of the infinitely many spots? Measuring can't tell us. Only reasoning can." *Teach:* "Measured spots vs. all spots."
13. **Your turn (guess; Jacobs' Exercise 4).** Back to the spotter. "Where is the *worst* place for the spotter to build?" Tap. Reveal: the spotter heat map returns; the worst spots are the three corners (24 km), marked blue. **Tempting wrong answer, always explained:** "Most people pick the middle of a beach: far from the opposite corner. But there the total is 22.4 km. At a corner one path is zero, yet the other two are a full 12 km each: 24 km." If the learner picked near a side's midpoint, the explanation is addressed to them. Then one line for Exercise 7: "And the surfer? No worst spot either: still 10.4 km." *Teach:* "Tap the worst place for the spotter."
14. **Teaser.** *Learn:* "That's why Jacobs starts the course with reasoning itself. Next: Chapter 1, how to tell when a conclusion really follows." *Teach:* "Next: Chapter 1, Drawing Conclusions."

Guess tolerances: circle crossing within 0.8 km of C → ✓; spotter best within 1.5 km of the center → ✓; surfer: any spot is right (✓ always, which is the surprise); worst spot within 1 km of a corner → ✓. Estimates never get a red ✗ except the "your turn" (owner's original rule).

## 8. Build and orchestration **(owner: Opus orchestrates at extra-high effort, Sonnet subagents program; call: split)**

- `lessons/shared/`: copies of `geom.js`, `engine.js`, `player.js`, `widgets.js`, `glyphs.js`, `build.mjs` (made to take a lesson directory), KaTeX vendor files, plus Newsreader fonts.
- `lessons/jacobs-00-intro/`: `lesson.js` (beats, each with `learn`, `teach`, `ask`, `answer` text), `guide.js` (the teacher's guide content and generator), `glyphs.js` additions (spotter, surfer figures), `index.html` and `guide.html` (built), `test/`, `check.mjs`.
- The first lesson keeps working untouched.
- Sonnet subagents implement, in dependency order: (1) shared library plus video chrome plus modes in the player, with tests; (2) the lesson's beats and figures; (3) the teacher's guide; (4) walkthrough checks in both modes at four viewports. Opus plans each brief, reviews each result against this document, and runs the final review.

## 9. Verification **(call)**

- All existing tests still pass; new player tests cover: mode chooser, `?mode=` link, `T` switch, next/back zones, Page Down/Up, locked next zone on guesses.
- `check.mjs` walks every beat in both modes at 1093×530, 1280×630, 390×844 and 360×740: no page errors, no horizontal scroll, subtitles ≤ 2 lines on laptops and ≤ 3 on phones, teaching directions ≤ 1 line on laptops, next zone locked on guesses and explores, and explores actually completed by dragging (not auto-completed).
- Geometry unit tests for every number in section 7.
- The teacher's guide: built from the beat data, it lists every beat, prints on one to three pages with no clipped content (Playwright print-to-PDF check), and its summary names every concept and example in section 6b.
- Screenshot review of every beat in both modes.

## 10. Left to the builder

Exact coordinates of figures, animation timings, the line-art spotter and surfer figures, heat-map resolution and color ramp within the quantity's hue, the first screen's layout.
