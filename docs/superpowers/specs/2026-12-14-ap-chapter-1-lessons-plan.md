# Algebra 2 & Precalculus, Chapter 1 lessons: plan, part 1 (shared rules and 1.1–1.3)

Date: 2026-12-14. Status: plan for the build lane, part 1. It covers the chapter's shared rules and the full plans of the
first three lessons. Lessons 1.4–1.12 are planned after the pilot (2.6 Transformations of Functions) is approved; they
will be added to this file as §3.4–§3.12 under the same rules. Every open question for 1.1–1.3 is decided in §5.

Binding inputs: the course design (`2026-12-14-algebra-2-precalculus-course-design.md`), the pilot plan
(`docs/superpowers/plans/2026-12-14-ap-pilot.md`) for the kit's names and the lesson file layout, and Geometry's chapter
plans for the shape of this one. The course book is called "the course book" everywhere; it is never named, quoted or
cited by page or exercise.

## 1. Scope

Chapter 1, Fundamentals: one lesson per section of the course book's first chapter, in its order. The chapter builds the
toolkit the rest of the course stands on: the real numbers and their line, exponents and roots, algebraic expressions
and factoring, fractions of polynomials, equations, complex numbers, modeling, inequalities, the coordinate plane,
lines, solving by graphs and variation.

| § | Folder (`lessons/…`) | Page title | Beats (quote + designed) | Status |
| --- | --- | --- | --- | --- |
| 1.1 | `ap-01-1-real-numbers` | Real Numbers | 1 + 31 | planned here (§3.1) |
| 1.2 | `ap-01-2-exponents-and-radicals` | Exponents and Radicals | 1 + 33 | planned here (§3.2) |
| 1.3 | `ap-01-3-algebraic-expressions` | Algebraic Expressions | 1 + 29 | planned here (§3.3) |
| 1.4 | `ap-01-4-rational-expressions` | Rational Expressions | — | planned after the pilot is approved |
| 1.5 | `ap-01-5-equations` | Equations | — | planned after the pilot is approved |
| 1.6 | `ap-01-6-complex-numbers` | Complex Numbers | — | planned after the pilot is approved |
| 1.7 | `ap-01-7-modeling-with-equations` | Modeling with Equations | — | planned after the pilot is approved |
| 1.8 | `ap-01-8-inequalities` | Inequalities | — | planned after the pilot is approved |
| 1.9 | `ap-01-9-the-coordinate-plane-graphs-of-equations-circles` | The Coordinate Plane; Graphs of Equations; Circles | — | planned after the pilot is approved |
| 1.10 | `ap-01-10-lines` | Lines | — | planned after the pilot is approved |
| 1.11 | `ap-01-11-solving-equations-and-inequalities-graphically` | Solving Equations and Inequalities Graphically | — | planned after the pilot is approved |
| 1.12 | `ap-01-12-modeling-variation` | Modeling Variation | — | planned after the pilot is approved |

Every hook and example in 1.1–1.3 comes from that section's own worked examples, its applications, or (where a beat
only states a definition) the section's own text, with numbers and names changed. Each beat's *Source* line says which
kind, in our own words. No beat needs a generic stand-in. No figure of the course book is redrawn: its photographs (the
measuring pictures at the start of 1.1) are not used at all, and its diagrams (the number-type diagram, the real line,
the distributive-property rectangle, the square-of-a-sum picture) are replaced by our own drawings of the same idea.

Out of scope: code; commits; lessons 1.4–1.12; the chapter review and test; the course book's opening chapter on problem
solving; the home's ruler for this course (the design leaves it to mockups).

## 2. Rules every Chapter 1 lesson shares

These apply to all twelve lessons. §3.4–§3.12 will follow them unless a later decision in §5 changes them for every
lesson at once.

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote; its text comes from `lessons/shared/quotes.json` under the
  folder name. Beat numbers below start at 2 and are the step numbers the teacher's guide prints. The first designed
  beat resets the lesson's state object `S` (`reset()`, as `17-3-slope/src/lesson.js` does) and starts on a black stage.
- **Order of the story:** the section's own **HOOK**; a guess before every reveal (the learner's yellow pick stays on
  screen beside the blue truth); the picture or the moving symbols first, the name after; one idea per caption; a reason
  after every rule or reveal; a **CONFESSION** ("I have to confess") only where the lesson takes back something it said
  (1.2 only, among 1.1–1.3: D7); exactly one **YOUR TURN**, whose tempting wrong answer gets its own explanation beat
  (`your-turn-why`); **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last); a **TEASER** for the next lesson. No title
  cards or section headings inside a lesson; the page title is the lesson's name only.
- **Guides.** Every beat carries `guide { learn, teach, ask, answer }`. This plan gives all four for every beat. *Learn*
  is the caption (written here as the idea in our words; the builder may tighten wording within the budgets of §2.5 but
  keeps the idea and the reason). *Ask* is the beat's question, or, for narration, the question its caption answers.
  *Answer* is what the beat shows, with its reason; for a held guess it says when the guess is judged.
- **Guess beats** set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose
  reason differs, the right one first.
- **Held guesses** (answered early, judged later; the 17-3 pattern: the pick lives in `S`/`ctx.store`, `ctx.ask` returns
  it on a rebuild, the judging beat rebuilds the widget, calls `setDraft(saved)`, `lock`, then `reveal`): each lesson's
  hook guess, judged in `resolve`. At the held beat the yellow pick stays in its box; its after-caption says the guess is
  saved.
- **Explore beats** lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray
  counter ("○ d = 120 ○ d = 270"), and on a rebuild restore the explored state from `ctx.store` (`handle.setDraft(saved)`,
  then `lock`). Each of 1.1–1.3 has one explore (a slider that shows an identity holds for every value).
- **The your turn** uses `AP.answer` (typed; §2.4) and locks Continue in Learn mode until it is right. Teach mode has the
  "Show answer" key.
- **Files per lesson**, as the pilot: `lesson.config.json`
  (`{ "title": "<page title>", "course": "ap", "scripts": ["src/figures.js", "src/lesson.js", "src/summary.js", "src/summary-thumbs.js"], "guide": { "scripts": ["src/figures.js", "src/lesson.js", "src/guide.js"] } }`),
  `src/figures.js` (`window.FIG`: colors `K`, world boxes `W`, one-lesson drawings), `src/lesson.js`, `src/guide.js`
  (`window.GUIDE_SUMMARY`), `src/summary.js` (`window.LESSON_SUMMARY`), `src/summary-thumbs.js` (generated),
  `check.config.mjs`, `test/figures.test.mjs`, `test/lesson.test.mjs`, `test/guide.test.mjs`, `.gitignore`.
- **End-of-lesson summary** (shared `summary.js`): each lesson's §3 gives its data: `key` (the formula or statement, in
  the lesson's colors), `keep` (2–4 lines), `hero` (a 2–3 s line drawing), optional `strip`, `parts` (4–8 cards, in lesson
  order, the first at beat 2), and `guesses` (every pick, with `see` for held guesses and the your turn).
  `QSummary.validate(LESSON_SUMMARY, beats)` must return `[]`.

### 2.2 Notation and names

- **Minus signs** are true minus (−) on screen and in KaTeX (`AP.expr.toTex` and `CH10.num` already do this).
- **Intervals:** `(a, b)`, `[a, b]`, `[a, b)`, `(a, b]`, `(a, ∞)`, `(−∞, b]`, `(−∞, ∞)`; ∞ is never inside a bracket.
  KaTeX `(-1,\ 4]` with a thin space after the comma (`AP.intervalTex`, §4). On the line a parenthesis end is a hollow
  dot, a bracket end a solid dot, an infinite end an arrowhead. Union ∪, intersection ∩. Set braces `\{1, 2, 3\}` appear
  only in the guide.
- **Repeating decimals** with a bar: `2.1\overline{36}`; captions write "2.1363636…" the first time and the bar after.
- **Approximately:** ≈, and "about" in captions.
- **Powers and roots:** `a^n`; `\sqrt{a}`, `\sqrt[n]{a}` (the index is drawn even for cube roots, never assumed);
  rational exponents `a^{m/n}` (`a^{2/3}`, never `a^{\frac{2}{3}}`, which is too small on a phone).
- **Scientific notation:** `8.1 \times 10^{13}`; the × is a true times sign.
- **Multiplication:** juxtaposition (`3x`, `2ab^3`); a centered dot `\cdot` between two numbers (`12 \cdot 25`); never ×
  between letters.
- **Polynomials** are written in descending powers once simplified (`3x^3 + 3x^2 + 2x + 1`).
- **Units:** words in captions ("feet", "miles per hour"); `ft`, `ft²`, `mi/h`, `°F` on figures.
- **Names.** Each statement gets one name where it first appears (the name in the caption, the statement on a
  `CH10.card`), used unchanged afterward and in later lessons of the chapter. Card texts are our wording:

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| The real numbers | The natural numbers 1, 2, 3, … sit inside the integers, which sit inside the rational numbers: ratios $\tfrac{m}{n}$ of integers, $n \ne 0$. The irrational numbers fill the rest of the line. All of them together are the real numbers. | 1.1 |
| The Distributive Property | For all real numbers $a$, $b$, $c$: $a(b + c) = ab + ac$. Multiplying a sum multiplies each of its terms. | 1.1 |
| Absolute value | $\lvert a \rvert$ is the distance from $a$ to 0 on the real line: $\lvert a \rvert = a$ when $a \ge 0$, and $\lvert a \rvert = -a$ when $a < 0$. | 1.1 |
| Distance on the real line | The distance between the numbers $a$ and $b$ is $\lvert b - a \rvert$, which is the same as $\lvert a - b \rvert$. | 1.1 |
| Powers | $a^n = a \cdot a \cdots a$, with $n$ factors. $a$ is the base and $n$ the exponent. | 1.2 |
| Zero and negative exponents | For $a \ne 0$ and a whole number $n$: $a^0 = 1$ and $a^{-n} = \dfrac{1}{a^n}$. | 1.2 |
| Laws of Exponents | $a^m a^n = a^{m+n}$, $\dfrac{a^m}{a^n} = a^{m-n}$, $(a^m)^n = a^{mn}$, $(ab)^n = a^n b^n$, $\left(\dfrac{a}{b}\right)^n = \dfrac{a^n}{b^n}$. | 1.2 |
| Scientific notation | A positive number written as $a \times 10^n$, with $1 \le a < 10$ and $n$ an integer. | 1.2 |
| nth root | $\sqrt[n]{a} = b$ means $b^n = a$. When $n$ is even, $a$ and $b$ must both be at least 0. | 1.2 |
| Properties of roots | $\sqrt[n]{ab} = \sqrt[n]{a}\,\sqrt[n]{b}$, $\sqrt[n]{a/b} = \sqrt[n]{a}/\sqrt[n]{b}$, and $\sqrt{a^2} = \lvert a \rvert$. (Whenever the roots exist.) | 1.2 |
| Rational exponents | $a^{1/n} = \sqrt[n]{a}$ and $a^{m/n} = (\sqrt[n]{a})^m = \sqrt[n]{a^m}$. | 1.2 |
| Simplest radical form | No square factor left under a square root, like roots combined, and no root in a denominator. | 1.2 (ours, D11) |
| Polynomial | A sum of terms $a x^k$, each $k$ a whole number. Its degree is the highest power of $x$ with a nonzero coefficient. | 1.3 |
| Special Product Formulas | $(A + B)^2 = A^2 + 2AB + B^2$, $(A - B)^2 = A^2 - 2AB + B^2$, $(A + B)(A - B) = A^2 - B^2$. | 1.3 |
| Special Factoring Formulas | $A^2 - B^2 = (A - B)(A + B)$, $A^2 \pm 2AB + B^2 = (A \pm B)^2$. Any expression may stand in for $A$ and $B$. | 1.3 |

- Words named in captions, not on cards: natural number, integer, rational, irrational, real line, coordinate, origin,
  interval, open, closed, union, intersection, repeating decimal (1.1); base, exponent, radical, radicand, index,
  principal root, rationalizing (1.2); term, monomial, binomial, trinomial, coefficient, degree, like terms, FOIL,
  factor, common factor, factoring completely, grouping (1.3).
- The Commutative and Associative Properties are named in 1.1's guide and used silently in moves (terms reorder); they
  get no card (D10).

### 2.3 Colors

Fixed roles, from the course design: background `#000000`; text and line art `#FFFFFF`; gray `#888888` for tick numbers,
grids, notes, counters and a term that has just been cancelled; the learner's guess yellow `#FFFF00`; revealed truth
blue `#58C4DD`; right green `#83C167` and wrong red `#FC6255` only on ✓ and ✗.

**Chapter 1 role colors.** These lessons are mostly symbols, so a color names a role, and the role keeps its color in
all three lessons (and in 1.4–1.12 unless §5 changes it for the chapter):

| Color | Role in Chapter 1 | Examples |
| --- | --- | --- |
| white `#FFFFFF` | the first (or only) object; numbers, letters and signs; the base of a power; the real line; a settled result | the base 2 in 2⁷; the town Alder; the interval S |
| gold `#F0AC5F` | **across**: places and distances along the real line; the across side of an area picture and the factor written along it | the brace \|b − a\| = 9; the 25 + x of the garden; the sum (x + 3) in 5x(x + 3) |
| pink `#EE8FC6` | **up**: the up side of an area picture and the factor written along it; in $a(b + c)$, the factor $a$, with or without a picture | the 12 of 12(25 + x); the common factor 5x; the common root √2 in 3√2 + 5√2 |
| lavender `#C08CE8` | a **second object** beside the first: the second town, the second interval, the second power or polynomial being combined | the town Brook; T = [2, 6]; the lavender 2⁴ in 2³ · 2⁴ |
| periwinkle `#8C93F5` (captions say "violet") | an **exponent** or a root's **index**: "how many factors" | the 7 of 2⁷; the 3 of ∛; the 2/3 of 27^{2/3} |
| teal `#5CD0B3` | not used in Chapter 1 (the design reserves it for the z-direction) | — |

Rules that follow from the table:
- The Distributive Property is always pink times gold: the front factor is the up side, the sum the across side
  (D3). Factoring runs it backwards and the colors stay: a common factor is pink wherever it is pulled out.
- Like terms are the terms with the same violet exponents; when they slide together their exponents flash.
- When two objects merge into one result (a union, a sum of polynomials, a product of powers), the result is blue at its
  reveal and white afterward.
- A guess's yellow and the truth's blue are used only by guess widgets and their reveals; a color may carry another
  quantity only in a scene where its first one is absent, and each lesson's table lists every such case.
- Captions tint at most three quantities (`ctx.tint`, whole KaTeX tokens), as in 17-3.

### 2.4 Judging

Answer kinds are the design's four; Chapter 1 uses them as follows.
- **pick** (`W.options`, `data-opt`): every guess except the your turns. Option texts may be KaTeX (`tex: true`).
- **number** and **expression** (`AP.answer`, typed, with our keypad): the three your turns. 1.1 and 1.2 ask for an
  exact number (`vars: []`), 1.3 for an expression in x. Each uses the `form` checks of §4.4: a right value in the wrong
  form gets the white "right value; now …" message, no ✗, and the box stays open. Hints match a typed answer by value
  (`AP.expr.same`), as in the pilot.
- **drag** (`CH10.handle`): the three explores move a point along a fixed track and are not judged; Done is by releases.
- Every guess is a real tap; Continue stays locked until the learner commits. After a reveal the right answer is framed
  or drawn blue, the learner's pick stays yellow, a green ✓ marks a right pick. A red ✗ appears **only on each YOUR
  TURN** (`markWrong: true` for picks; `AP.answer` marks its own).
- Readouts (`CH10.readout`) are measurements, never verdicts: no green, no red.
- Held guesses are judged in `resolve` with ✓ when right and no ✗ when wrong (not a your turn).

### 2.5 Text budgets

Geometry's rules, unchanged:
- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most ~150 characters**
  (KaTeX and Unicode counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a
  reason.
- Teach directions: one line at 1093 px (at most two on phones), **at most 55 characters**, directions or a neutral label.
- Option texts at most 40 characters; `CH10.card` names at most 48 characters, texts at most 240.
- Directions name the object and the action and describe a control by its look ("Tap one of the three boxes below",
  "Drag the white dot along the road", "Type your answer in the box, then press Check").
- `AP.answer` prompts at most 80 characters; hints and fallbacks at most 120.

### 2.6 Layout and devices

- **Devices:** laptops 1093×530 and 1366×768 (Windows, mouse, wheel, keyboard); phones sideways 844×390 and 812×375 and
  upright 360×740 (touch). Both Learn and Teach modes; no horizontal scroll at any size.
- **Insets.** HUD widgets (`W.options`, `CH10.eqs`, `CH10.readout`, `CH10.card`, `CH8.list`, `AP.answer`) return insets;
  every beat frames its world figure with them (`ctx.frame(box, { insets })`), and on phones keeps 18 px clear of the
  Back and Continue zones, as 17-3 does (`side()`).
- **Equations.** `CH10.eqs` sits beside the figure on stages at least 700 px wide (both sideways phones included) and
  above it on narrower ones (at most 4 lines on a phone; older lines fade and collapse). A beat with no world figure
  places its lines in the upper middle of the stage (`place: 'top'`, `offset.top` = 22% of the stage height) at size 30
  (24 on phones). No beat shows more than three equation lines at once on any device; a longer rewrite replaces its
  oldest line (the "never a wall of algebra" rule, D2).
- **The real line** (`AP.line`, §4.1) fits by width; its tick numbers re-space on their own (13 px under 700 px wide).
- **The keypad** (`AP.answer`): sideways it takes a right side panel 46% wide and the expression being asked about sits
  in the left part; upright it docks at the bottom under the prompt. The your-turn beats have no world figure while the
  keypad is up (their `figure` is `null`), so nothing has to fit beside it.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Takeaway lists are `CH8.list`, measured and stacked.

### 2.7 Drawings and words

- All line art is ours: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing;
  regions fill (0.15 opacity) after their outline is drawn.
- **Every manipulation moves.** Each rewrite is one `CH10.eqs.replace` (a `TransformMatchingTex`, 1–1.4 s) per step, with
  `key` pairs for every term that moves and `extra` sources for symbols that fly in from a figure label. Cancelling is
  `AP.sym.cancel` (a gray slash, then the pair fades as the next line forms). Distributing and FOIL draw `AP.sym.arrow`
  arcs from the factor to each term before the replace. Counting factors uses `AP.sym.brace`. Each lesson's *Habits (c)*
  lists every step, what moves and where it flies from.
- No proof beyond what the course book's section does: 1.2 argues the zero and negative exponents and the rational
  exponents from the laws, as the section does, and the product law by counting factors; 1.3's area pictures show the
  products, they are not proofs. 1.1 shows that √2 is a length, not why it is irrational (the guide sketches the reason).
- The course book, its author, title, publisher, page and exercise numbers never appear on screen, in the guide, in file
  names or in code comments. Beat sources are described by kind ("the worked example on…", "the application about…").
- US spelling everywhere a person reads (color, gray, center, meter).

### 2.8 How each lesson below is written

- **From the course book:** what the lesson borrows, in our words, with the numbers we changed; and what it leaves out
  (to the guide).
- **Arc:** hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway; teaser.
- **Colors** (the lesson's quantities and their roles) and **World** (world boxes and coordinates the builder cannot
  derive; world units are number-line units or feet, y up).
- **Habits:** (a) need → idea → do; (b) the tint list; (c) every rewrite step; (d) every live or morphing figure.
- **Beats:** number, id, kind (scene, reveal, guess, explore, your turn) and marker. *Source* (which kind of book example
  the beat draws on, or "none: the lesson's own step"), *Screen*, *Do* (for guesses, explores and the your turn: the
  widget, ids, right and wrong), *Learn*, *Teach*, *Ask*, *Answer*, and *After* for guesses.
- **Interactions** table for `check.config.mjs`; **Teacher's guide** (big idea and time, concepts and where covered,
  examples, where students go wrong, background); **Summary** data.
- Checker selectors: `W.options` `[data-opt="<id>"]`; handles `h.drag(from, to)` in world coordinates; keypad keys
  `[data-key="<k>"]`, then `[data-key="check"]`.

---

## 3. The lessons

### 3.1 `ap-01-1-real-numbers`: Real Numbers

**Quote** (`quotes.json` key `ap-01-1-real-numbers`; no quote in either course repeats it):
- text: "God made the integers; all else is the work of man."
- who: "Leopold Kronecker (1823–1891)"
- source: "said in a lecture in Berlin, 1886, as reported by Heinrich Weber in his memorial of Kronecker, 1893 (translated from the German)"
- attributed: true (the wording comes to us through Weber, not from Kronecker's own writing)
- ask: "Kronecker says the integers came ready-made. Which numbers in this lesson have to be built from them, and which can't be?"
- answer: "Fractions are built as ratios of two integers: those are the rational numbers. A length like √2 is no ratio of integers at all; such irrational numbers fill the rest of the real line."

**From the course book.**
- The section's application about two towns' daily highs over a week, where the difference of the two temperatures is
  compared with its absolute value. Used as the HOOK and its resolution, with our own towns (Alder and Brook) and our
  own week of highs (D4).
- The section's text on the kinds of numbers (counting numbers; integers for debts and cold days; ratios of integers;
  numbers like √2 that measure a square's diagonal and are no ratio) and on decimals that end or repeat. Used in
  `counting`, `rationals`, `decimals`, `diagonal`, `real-numbers`. The diagonal construction stands for the section's
  remark that irrational numbers measure lengths like a square's diagonal (D8).
- The worked example (in the margin) that turns a repeating decimal into a ratio by multiplying by powers of 10 and
  subtracting. Used in `repeat-guess`, `line-up`, `subtract`, with our number 2.1363636… (= 47/22).
- The section's list of irrational numbers and its examples of rational ones. Used in `which-irr` with our own set.
- The application about a rectangular garden made longer, whose area is a number times a sum. Used in `garden`,
  `garden-guess`, `distribute`, `stretch`, with a 12 ft by 25 ft garden.
- The worked example on removing parentheses after a minus sign. Used in `negatives` with −(x − y + 4).
- The section's true inequalities read off the real line. Used in `order-guess` with −2.5 and −√5.
- The worked examples on graphing intervals and on the union and intersection of two intervals. Used in `intervals`,
  `both-guess`, `union`, with S = (−1, 4) and T = [2, 6].
- The section's note that an open interval has no smallest number (0.01, 0.001, 0.0001, …). Used in `smallest-guess`,
  `zoom`.
- The worked examples on absolute values of numbers (including one whose inside is negative because π is between two
  integers) and on the distance between two numbers. Used in `abs`, `abs-inside` (|π − 4|), `distance` (−6 and 3), and
  the YOUR TURN (|√5 − 3|).
- Left out (to the guide): the commutative and associative properties as named rules (used silently, D10); the
  fraction rules and the least common denominator worked example; set-builder notation and the worked example on unions
  and intersections of finite sets; the full table of interval types (four of its nine rows are shown); the properties
  of absolute value beyond the definition.

**Arc.**
- Hook: on which day of the week were two towns' highs closest (beats 2–4; held). Resolved in `resolve` (30): closeness
  is distance, |A − B|, not the signed difference; Thursday, 1 °F apart.
- Confession: none (nothing is taken back; D7).
- Your turn (`your-turn`, 28): write |√5 − 3| without the bars. Tempting wrong answer: √5 − 3, the bars simply dropped.
  Explained in `your-turn-why` (29): √5 is left of 3, so √5 − 3 is negative and the bars turn it around.
- Takeaway (31); teaser (32): skid marks four times as long; was the car four times as fast? (Next: Exponents and
  Radicals.)

**Colors.**

| Quantity | Color |
| --- | --- |
| Alder's highs, the interval S, the real line, points and their numbers | white |
| Brook's highs, the interval T | lavender |
| distances along the line: \|a\|, \|b − a\|, the gap between two highs, their braces and numbers; the across side of the garden (25, x, 25 + x) | gold |
| the up side of the garden and its factor (12); the −1 hidden in −( … ) in `negatives` | pink |
| the intersection and union at their reveal; the revealed fraction 47/22; the point √2 when it lands | blue |
| tick numbers, the difference row's header, notes, the repeating tails once cancelled | gray |

No exponent appears, so violet is unused. Pink carries the −1 of `negatives` only in that beat, where the garden is gone.

**World** (world units = number-line units, or feet in the garden; y up).
- Highs table (`highs`, `diffs`, `close-guess`): columns Mon–Sun at x = 0…6; rows: day names y = 2.5 (gray), Alder
  y = 1.8 (white: 78, 84, 71, 80, 75, 69, 82), Brook y = 1.1 (lavender: 74, 77, 79, 81, 70, 76, 73), "A − B" y = 0.2
  (white: +4, +7, −8, −1, +5, −7, +9); row names at x = −1 (right-aligned). Box (−1.8, −0.5)–(6.6, 3).
- Real line, kinds of numbers (`counting`…`which-irr`, `order-guess`): `AP.line` span [−6, 6], ticks auto. Box
  (−6.6, −1.4)–(6.6, 2.6). `rationals` dots: −3/7, 1/2, 0.17, 47/22. `order-guess` dots: −2.5, −√5 (≈ −2.236).
- `diagonal`: the unit square (0, 0)–(1, 1) on the line, its diagonal from (0, 0) to (1, 1), a gray arc of radius √2
  about (0, 0) from 45° down to 0°, landing at (√2, 0). Box (−0.6, −0.8)–(2.4, 1.6).
- `real-numbers`: nested rounded boxes (our drawing): natural ⊂ integers ⊂ rational, irrational beside rational, all
  inside "real numbers"; box (0, 0)–(12, 7); labels and two sample members per region. Box (−0.5, −0.5)–(12.5, 7.5).
- Garden (`garden`…`stretch`), 1 unit = 1 ft: the old garden (0, 0)–(25, 12); the added strip (25, 0)–(33, 12) (x drawn as
  8 ft); side labels 25 and x (gold, below), 12 (pink, left). Box (−4, −4)–(36, 15). In `stretch` the strip's right edge
  is a `CH10.handle` `w` at (33, 6), projected on y = 6, x ∈ [26, 45] (x from 1 to 20), snap 0.5. Box (−4, −4)–(48, 15).
- Intervals (`intervals`…`union`): `AP.line` span [−3, 8]; S lifted 1.2, T lifted 2.2, results on the line (lift 0.35).
  Box (−3.6, −1.4)–(8.6, 3.2).
- `smallest-guess`, `zoom`: `AP.line` span [−0.5, 1.5], (0, 1) lifted 0.3 (white, both ends hollow). Box
  (−0.4, −1)–(1.4, 1.6), then three zooms toward 0: (−0.04, −0.1)–(0.14, 0.16), (−0.004, −0.01)–(0.014, 0.016),
  (−0.0004, −0.001)–(0.0014, 0.0016). The line's numbers re-space (0.1 → 0.01 → 0.001 steps).
- Absolute value (`abs`): span [−8, 8], box (−8.6, −1.4)–(8.6, 2.6). `abs-inside`: span [2, 5], box (1.6, −1.4)–(5.4, 2.2).
  `distance`: span [−8, 6], box (−8.6, −1.4)–(6.6, 2.6). `your-turn-why`: span [1, 4], box (0.6, −1.4)–(4.4, 2.2).
- `resolve`: seven rows, Mon y = 6 down to Sun y = 0; in each, Alder's high (white dot) and Brook's (lavender dot) at
  x = the temperature, a gold brace between them labeled with the gap; a shared °F line at y = −0.8 (ticks auto, span
  [64, 86]); day names at x = 62 (gray). Box (59.5, −1.6)–(88, 6.6).

**Habits.**
- (a) Need → idea → do. The repeating decimal: need (is 2.1363636… a ratio?) → idea (shift the decimal point so the
  repeating tails line up, then subtract them away) → do (`line-up`, `subtract`). Absolute value: need (closeness has no
  sign) → idea (distance from 0) → do (`abs`, `abs-inside`, `distance`).
- (b) Tint list (whole tokens; each beat clears the earlier ones, as 17-3's `paint`): `['Brook', lavender, 'highs'…'close-guess']`
  and `['Brook', lavender, 'resolve']`; `['12', pink, 'garden'…'stretch']`; `['25 + x', gold, same]`; `['x', gold, 'garden'…'stretch']`;
  `['T', lavender, 'intervals'…'union']`; `['|a|', gold, 'abs'…'distance']`; `['9', gold, 'distance']`;
  `['1', gold, 'resolve']`. At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step):
  - `diffs`: `78 − 74` → `+4` for Monday (78 white flies from Alder's cell, 74 lavender from Brook's; `extra`), 1 s; the
    other six differences write on in a `LaggedStart`.
  - `line-up`: `x = 2.1\overline{36}` copied twice; in the first copy the decimal point slides 3 places right while `x`
    gains `1000` (`1000x = 2136.\overline{36}`), in the second it slides 1 place (`10x = 21.\overline{36}`); `key` on
    each digit, 1.2 s each. The two lines sit one above the other with their decimal points aligned.
  - `subtract`: `AP.sym.cancel` on both `.\overline{36}` tails (gray slash, 0.6 s); `merge` the two lines into
    `990x = 2115` (1.2 s); `replace` → `x = \tfrac{2115}{990}` (the 990 slides under the bar); `replace` → `x = \tfrac{47}{22}`
    (blue) with a gray `note` "÷ 45".
  - `distribute`: `12(25 + x)`; two `AP.sym.arrow` arcs from the pink 12 to 25 and to x (0.6 s); `replace` →
    `12 \cdot 25 + 12x` (the 12 splits into two copies, `key`); `replace` → `300 + 12x` (`12 \cdot 25` shrinks into 300;
    `extra`: the old garden's tile label "300").
  - `negatives`: `-(x - y + 4)`; arcs from the minus to each term; `replace` → `-x + y - 4` (each sign morphs in place,
    the parentheses fade, `key` on x, y, 4), 1.2 s; then a second line `-(a - b)` → `-a + b` → `b - a` (the two terms swap,
    `key`).
  - `abs-inside`: `|\pi - 4|` → `-(\pi - 4)` (the bars turn into a pink minus and parentheses) → `4 - \pi` (terms swap).
  - `distance`: `|3 - (-6)|` → `|9|` → `9` (gold); second line `|-6 - 3|` → `|-9|` → `9`.
  - `your-turn-why`: `|\sqrt5 - 3|` → `-(\sqrt5 - 3)` → `3 - \sqrt5`, as in `abs-inside`.
  - `resolve`: in Thursday's row `|80 - 81|` → `|-1|` → `1` (gold); other rows' gaps write on directly.
- (d) Live and morphing figures:
  - `stretch` (live; claim: the two ways of writing the area agree for every x): the learner drags the garden's right
    edge; readout rows "12(25 + x)" and "300 + 12x" (both white, the 12 pink, the x gold) show the same number every time.
  - `diagonal` (morph): the diagonal swings down along the gray arc and lands on the line at √2.
  - `zoom` (camera): three ×10 zooms toward 0; the hollow dot at 0 stays hollow.

**Beats.**

**2 · `highs`** · scene · HOOK
- Source: the application comparing two towns' daily highs (towns and temperatures changed, D4).
- Screen: the table draws on: day names, Alder's row (white), Brook's row (lavender), staggered by column.
- Learn: "Two towns a few miles apart, Alder and Brook, wrote down their high temperature every day for a week."
- Teach: "Watch the week's highs fill the table."
- Ask: "What does this table show?" / Answer: "The daily high temperature, in °F, in two nearby towns, Alder and Brook, for each day of one week."

**3 · `diffs`** · scene
- Source: the same application (the difference of the two highs).
- Screen: the row "A − B" writes on: Monday's by the TMT of *Habits (c)*, then the rest: +4, +7, −8, −1, +5, −7, +9.
- Learn: "Subtract each day: Alder's high minus Brook's. A negative result means Brook was the warmer town that day."
- Teach: "Watch each day's difference appear."
- Ask: "What does a negative number in the A − B row mean?" / Answer: "Brook was warmer that day: Alder's high minus Brook's is below 0, as on Wednesday (−8) and Thursday (−1)."

**4 · `close-guess`** · guess · held
- Source: the same application (which comparison tells more).
- Do: `W.options` `thu` "Thursday (−1)", `wed` "Wednesday (−8)", `mon` "Monday (+4)". Saved; judged in `resolve`.
- Learn: "On which day were the two towns' highs closest to each other?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll come back to the towns at the end, with a better tool for 'how close'."
- Ask: "On which day were the two highs closest?" / Answer: "Held until the end of the lesson: Thursday, when the highs were 1 °F apart. Closeness is the size of the difference, its absolute value, not the difference itself."

**5 · `counting`** · scene
- Source: the section's text on natural numbers and integers.
- Screen: the real line draws from 0 outward (`AP.line`); white dots pop at 1, 2, 3, 4, 5 with a gray "…"; then 0 and
  −1…−5 pop as their mirror images.
- Learn: "Counting gives the natural numbers 1, 2, 3, … . Add 0 and the negatives, for debts and cold days, and you have the integers."
- Teach: "Watch the counting numbers, then their mirrors."
- Ask: "What are the natural numbers and the integers?" / Answer: "The natural numbers are 1, 2, 3, …; the integers add 0 and the negatives …, −2, −1."

**6 · `rationals`** · scene
- Source: the section's text on ratios of integers and its examples of rational numbers (our own examples).
- Screen: new dots at 1/2, −3/7, 0.17 (labeled "17/100" beneath it in gray), each label writing as its dot pops.
- Learn: "Ratios of integers m/n, with n not 0, are the rational numbers: half a gallon is 1/2, and 0.17 is 17/100."
- Teach: "Find the three new points on the line."
- Ask: "What makes a number rational?" / Answer: "It can be written as m/n with m and n integers and n ≠ 0, like 1/2, −3/7 or 0.17 = 17/100."

**7 · `decimals`** · scene
- Source: the section's text on the decimals of rational numbers (our own fractions).
- Screen: three lines in the column: `1/2 = 0.5`, `2/3 = 0.666…` → `0.\overline{6}`, `9/7 = 1.285714285714…` →
  `1.\overline{285714}` (each long decimal writes on, then collapses to its bar form, 1 s).
- Learn: "Divide out a ratio and the decimal either stops or settles into a block of digits that repeats forever. A bar marks the block."
- Teach: "Watch each decimal collapse under its bar."
- Ask: "What do the decimals of rational numbers look like?" / Answer: "They stop (1/2 = 0.5) or repeat a block forever (2/3 = 0.6̄, 9/7 = 1.285714 repeating)."

**8 · `repeat-guess`** · guess
- Source: the worked example that turns a repeating decimal into a ratio (number changed).
- Screen: `x = 2.1363636…` writes, then becomes `x = 2.1\overline{36}`.
- Do: `W.options` `yes` "Yes, it's a ratio of integers", `no` "No, it goes on forever", `unk` "Can't tell without a calculator".
- Check: right `yes`; wrong `no`.
- Learn: "Turn it around: is 2.1363636…, with 36 repeating forever, a rational number?"
- Teach: "Tap one of the three boxes below."
- After (`yes`): "Right: every repeating decimal is a ratio of integers. Here's a way to find this one."
- After (`no`): "Going on forever isn't the test; repeating is. Every repeating decimal is a ratio of integers. Watch."
- After (`unk`): "No calculator needed: every repeating decimal is a ratio of integers, and we can find this one exactly."
- Ask: "Is 2.1363636… (36 repeating) rational?" / Answer: "Yes. Every repeating decimal is a ratio of integers; this one is 47/22."

**9 · `line-up`** · reveal
- Source: the same worked example.
- Screen: the TMT of `line-up`: `1000x = 2136.\overline{36}` above `10x = 21.\overline{36}`, decimal points aligned; the two
  tails glow white.
- Learn: "Multiply by 1000 and by 10. Both results end in the same endless tail .363636…, lined up under each other."
- Teach: "Watch the decimal point move right."
- Ask: "Why multiply x by 1000 and by 10?" / Answer: "Moving the point 3 places and 1 place leaves both numbers with the same repeating tail .3636…, lined up, so the tails can be subtracted away."

**10 · `subtract`** · reveal
- Source: the same worked example.
- Screen: the TMT of `subtract`: the tails are struck and fade; `990x = 2115`; `x = 2115/990`; `x = 47/22` (blue), "÷ 45" note.
- Learn: "Subtract: the endless tails cancel, leaving 990x = 2115. So x = 2115/990 = 47/22, a ratio of integers."
- Teach: "Watch the tails cancel."
- Ask: "What happens when you subtract 10x from 1000x?" / Answer: "The identical tails cancel: 990x = 2136 − 21 = 2115, so x = 2115/990 = 47/22."

**11 · `diagonal`** · scene
- Source: the section's text (irrational numbers measure lengths like a square's diagonal; √2 on the real line).
- Screen: the unit square sits on the line over [0, 1]; its diagonal draws; it swings down along the gray arc and lands
  on the line; a blue dot and label √2 ≈ 1.414 appear.
- Learn: "Not every point is a ratio. The diagonal of a square with side 1 has length √2, and √2 is no ratio of integers: it's irrational."
- Teach: "Watch the diagonal swing down onto the line."
- Ask: "Where is √2 on the real line, and what kind of number is it?" / Answer: "At the end of a unit square's diagonal swung down from 0, about 1.414. It is irrational: no ratio of integers equals it, and its decimal never repeats."

**12 · `which-irr`** · guess
- Source: the section's list of irrational numbers and its rational examples (our own set).
- Do: `W.options` (`tex: true`) `s7` "$\sqrt{7}$", `s9` "$\sqrt{9}$", `rep` "$0.\overline{45}$", `pi7` "$-\tfrac{22}{7}$".
- Check: right `s7`; wrong `s9`.
- Learn: "Which one of these is irrational?"
- Teach: "Tap one of the four boxes below."
- After (`s7`): "Right: 7 isn't a perfect square, so √7 is irrational. √9 = 3, 0.454545… repeats, and −22/7 is a ratio."
- After (`s9`): "√9 looks irrational, but it is exactly 3, an integer. √7 is the irrational one."
- After (`rep`): "0.454545… repeats, so it's a ratio (it's 5/11). √7 is the irrational one."
- After (`pi7`): "−22/7 is close to −π, but it is a ratio of integers. √7 is the irrational one."
- Ask: "Which of √7, √9, 0.4̄5̄ and −22/7 is irrational?" / Answer: "√7. √9 = 3, 0.454545… = 5/11 and −22/7 are all ratios of integers."

**13 · `real-numbers`** · scene
- Source: the section's text on the real number system (our own nested drawing).
- Screen: the nested boxes draw from the inside out, each with two members (natural: 1, 46; integers: 0, −5; rational:
  1/2, 0.17; irrational: √2, π); then `CH10.card` "The real numbers".
- Learn: "Every point of the line is a real number. Natural numbers sit inside the integers, inside the rationals; the irrationals fill the rest."
- Teach: "Read the card."
- Ask: "How do the kinds of real numbers fit together?" / Answer: "Natural numbers ⊂ integers ⊂ rational numbers; the irrational numbers are the reals that aren't rational. Together they are the real numbers, every point of the line."

**14 · `garden`** · scene
- Source: the application about a garden made longer (sizes changed).
- Screen: the old garden draws (12 pink, 25 gold), its area "300 ft²" written inside; then the added strip of length x
  slides out of its right side (x gold); the whole width reads 25 + x.
- Learn: "A garden is 12 feet by 25 feet: 300 square feet. Its owner makes it x feet longer. Its area is now 12(25 + x)."
- Teach: "Watch the garden grow longer."
- Ask: "What is the area of the longer garden?" / Answer: "Its width times its length: 12(25 + x) square feet."

**15 · `garden-guess`** · guess
- Source: the same application (which property rewrites the area).
- Do: `W.options` (`tex: true`) `r` "$300 + 12x$", `w1` "$300 + x$", `w2` "$300x$".
- Check: right `r`; wrong `w1`.
- Learn: "Which of these is also the new area, written without parentheses?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: the old part is 12 · 25 = 300, and the new strip is 12 by x, so 12x."
- After (`w1`): "The new strip isn't 1 foot wide; it's 12 feet by x feet, so its area is 12x. Total: 300 + 12x."
- After (`w2`): "300x would multiply the whole old garden by x. The new strip only adds 12 by x: total 300 + 12x."
- Ask: "Write 12(25 + x) without parentheses." / Answer: "300 + 12x: the old 12-by-25 part plus the new 12-by-x strip."

**16 · `distribute`** · reveal
- Source: the same application; the Distributive Property from the section's text.
- Screen: the TMT of `distribute`; the two tiles light in turn as their terms form; then `CH10.card` "The Distributive Property".
- Learn: "The 12 multiplies each part of the sum: 12(25 + x) = 12 · 25 + 12x = 300 + 12x. That's the Distributive Property."
- Teach: "Watch the 12 go to each term."
- Ask: "What does the Distributive Property say?" / Answer: "a(b + c) = ab + ac: a number times a sum is the sum of the number times each term, as the garden's two tiles show."

**17 · `stretch`** · explore
- Source: the same application (the strip's length x is any number).
- Screen: the strip's right edge becomes a white handle; readout rows "12(25 + x)" and "300 + 12x".
- Do: `CH10.handle` `w` (projected on y = 6, x ∈ [26, 45], snap 0.5); `CH10.readout` rows `fact`, `exp`.
- Done: three releases at three different lengths (gray counter "lengths: 1 of 3").
- Learn: "Drag the garden's end to make it longer or shorter. Watch both ways of writing the area."
- Teach: "Drag the white dot at the garden's end."
- After (done): "Whatever x is, the two numbers match: the Distributive Property holds for every number, not just one."
- Ask: "Does 12(25 + x) = 300 + 12x hold for every x?" / Answer: "Yes. Every length gives the same area both ways, because the rule holds for all real numbers."

**18 · `negatives`** · reveal
- Source: the worked example on removing parentheses after a minus sign (expressions changed).
- Screen: the garden fades; the TMT of `negatives` in the middle of the stage.
- Learn: "A minus sign before parentheses is −1 times them, so it flips every sign inside: −(x − y + 4) = −x + y − 4."
- Teach: "Watch each sign flip."
- Ask: "What is −(x − y + 4)?" / Answer: "−x + y − 4. The minus is −1 times the sum, so by the Distributive Property every term changes sign. In the same way −(a − b) = b − a."

**19 · `order-guess`** · guess
- Source: the section's true inequalities read from the real line (numbers changed).
- Screen: the real line returns with dots at −2.5 and −√5 (labels only, no decimals yet).
- Do: `W.options` (`tex: true`) `rs5` "$-\sqrt{5}$ is larger", `r25` "$-2.5$ is larger".
- Check: right `rs5`; wrong `r25`.
- Learn: "On the real line, a < b means a is to the left of b. Which is larger, −2.5 or −√5?"
- Teach: "Tap one of the two boxes below."
- After (`rs5`): "Right: √5 is about 2.24, so −√5 ≈ −2.24 sits to the right of −2.5. Further right is larger." (The gray decimal labels appear.)
- After (`r25`): "2.5 is larger than √5 ≈ 2.24, but their negatives switch: −2.5 is further left, so −√5 is larger."
- Ask: "Which is larger, −2.5 or −√5?" / Answer: "−√5 ≈ −2.24, because it is to the right of −2.5 on the real line."

**20 · `intervals`** · scene
- Source: the worked example on graphing intervals (intervals changed).
- Screen: S = (−1, 4) grows above the line (white bar, hollow ends) with its notation; then T = [2, 6] (lavender bar, solid
  ends) above it; then, briefly, [6, ∞) in gray with its arrowhead, and fades.
- Learn: "All the numbers between two ends form an interval. A parenthesis and a hollow dot leave an end out; a bracket and a solid dot put it in."
- Teach: "Compare the hollow and solid ends."
- Ask: "What do (−1, 4) and [2, 6] mean?" / Answer: "(−1, 4) is every number strictly between −1 and 4; [2, 6] is every number from 2 to 6, both ends included. ∞ marks an interval with no right end."

**21 · `smallest-guess`** · guess
- Source: the section's note that an open interval has no smallest number.
- Screen: the line rescales to [−0.5, 1.5] with (0, 1) above it, hollow at both ends.
- Do: `W.options` `none` "There isn't one", `zero` "0", `tiny` "0.000001".
- Check: right `none`; wrong `zero`.
- Learn: "What is the smallest number in the interval (0, 1)?"
- Teach: "Tap one of the three boxes below."
- After (`none`): "Right: whatever small number you name, half of it is smaller and still above 0. Let's zoom in."
- After (`zero`): "The parenthesis leaves 0 out: the hollow dot. And any number above 0 has a smaller one. Let's zoom in."
- After (`tiny`): "0.0000005 is smaller and still in (0, 1). No number is the smallest. Let's zoom in."
- Ask: "What is the smallest number in (0, 1)?" / Answer: "There is none. 0 is not in the interval, and every number in it has a smaller one still in it, such as its half."

**22 · `zoom`** · reveal
- Source: the same note (0.1, 0.01, 0.001, …).
- Screen: a white dot at 0.1; the camera zooms ×10 toward 0 (1 s) and the numbers re-space; a dot at 0.01; again; 0.001;
  the hollow dot at 0 stays hollow and empty at every zoom.
- Learn: "0.1 is in. Zoom in: 0.01 is smaller, and in. Again: 0.001. Zoom forever and 0 stays hollow: there's always a smaller number."
- Teach: "Watch the line zoom in toward 0."
- Ask: "Why does (0, 1) have no smallest number?" / Answer: "For each number in it, like 0.001, there is a smaller one, 0.0001, still above 0; and 0 itself is left out."

**23 · `both-guess`** · guess
- Source: the worked example on the intersection and union of two intervals (intervals changed).
- Screen: back to S = (−1, 4) and T = [2, 6] above the line [−3, 8].
- Do: `W.options` (`tex: true`) `i1` "$[2,\ 4)$", `i2` "$(2,\ 4]$", `i3` "$(-1,\ 6]$".
- Check: right `i1`; wrong `i2`.
- Learn: "Which numbers are in both S and T? That set is their intersection, S ∩ T."
- Teach: "Tap one of the three boxes below."
- After (`i1`): "Right: the overlap starts at 2, which T includes, and stops at 4, which S leaves out: [2, 4)." (A blue bar on the line.)
- After (`i2`): "Check the ends: 2 is in both (T's solid dot), but 4 isn't in S (hollow). So it's [2, 4)." (Blue bar.)
- After (`i3`): "That's every number in either one, their union. In both at once is only the overlap: [2, 4)." (Blue bar.)
- Ask: "What is (−1, 4) ∩ [2, 6]?" / Answer: "[2, 4): the overlap of the two bars; 2 is included because both contain it, 4 is left out because S does not contain it."

**24 · `union`** · reveal
- Source: the same worked example.
- Screen: the intersection bar dims to white; S and T slide down onto the line and join into one blue bar (−1, 6], hollow at
  −1, solid at 6; the labels `S ∩ T = [2, 4)` and `S ∪ T = (−1, 6]` sit above.
- Learn: "Their union S ∪ T is every number in either one: (−1, 6]. Intersection: in both. Union: in at least one."
- Teach: "Watch the two bars join."
- Ask: "What is (−1, 4) ∪ [2, 6]?" / Answer: "(−1, 6]: everything from just after −1 up to and including 6, because each such number is in S or in T."

**25 · `abs`** · scene
- Source: the section's definition of absolute value and its worked examples on absolute values of numbers (numbers changed).
- Screen: the line [−8, 8]; a gold brace from 0 to 4 labeled |4| = 4, then one from −7 to 0 labeled |−7| = 7; then
  `CH10.card` "Absolute value".
- Learn: "The absolute value |a| is a's distance from 0, so it's never negative: |4| = 4 and |−7| = 7. For negative a, |a| = −a."
- Teach: "Read the card."
- Ask: "What is |a|, and why is |−7| = 7?" / Answer: "|a| is the distance from a to 0. −7 is 7 units from 0; in symbols, for negative a, |a| = −a, so |−7| = −(−7) = 7."

**26 · `abs-inside`** · reveal
- Source: the worked example whose inside is negative because π lies between two integers (numbers changed).
- Screen: the line [2, 5] with π (≈ 3.14) and 4; a gray arrow from 4 back to π marks π − 4 as negative; the TMT of `abs-inside`.
- Learn: "|π − 4|: π is about 3.14, left of 4, so π − 4 is negative. The bars flip it: |π − 4| = −(π − 4) = 4 − π."
- Teach: "Watch the bars turn into a minus sign."
- Ask: "Write |π − 4| without bars." / Answer: "4 − π. Because π < 4, the inside is negative, and |a| = −a for negative a: −(π − 4) = 4 − π ≈ 0.86."

**27 · `distance`** · reveal
- Source: the worked example on the distance between two numbers on the real line (numbers changed).
- Screen: the line [−8, 6], dots at −6 and 3, a gold brace 9; the two TMT lines of `distance`; `CH10.card` "Distance on
  the real line".
- Learn: "The distance between a and b is |b − a|. From −6 to 3: |3 − (−6)| = 9, and the other order gives |−9| = 9 too."
- Teach: "Read the card."
- Ask: "How far apart are −6 and 3?" / Answer: "9, which is |3 − (−6)| = |9|. Subtracting the other way gives |−9| = 9 as well, because b − a and a − b are negatives of each other."

**28 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example on absolute values whose inside is negative (number changed).
- Screen: `\lvert \sqrt{5} - 3 \rvert` large in the left part of the stage; the answer box and keypad.
- Do: `AP.answer` with `prompt` "Write |√5 − 3| without the absolute value bars.", `answer` `3-√5`, `vars` `[]`,
  `form` `['exact', 'noAbs']`, `keys` `{ drop: ['x', 'π', '±', '^'] }`; hints: `√5-3` → "That's negative: √5 ≈ 2.24 is
  less than 3. Bars never give a negative." ; `3+√5` → "That's the distance from −√5 to 3. Which is bigger, √5 or 3?";
  fallback "Decide the sign of √5 − 3 first. If it's negative, |a| = −a."
- Check: right keys `3`, `−`, `√`, `5`, `check`; wrong keys `√`, `5`, `−`, `3`, `check`.
- Learn: "Your turn. Write |√5 − 3| as an exact expression with no absolute value bars."
- Teach: "Type the answer, then press Check."
- Ask: "Write |√5 − 3| without bars." / Answer: "3 − √5. Since √5 ≈ 2.24 < 3, √5 − 3 is negative, so |√5 − 3| = −(√5 − 3) = 3 − √5 ≈ 0.76."

**29 · `your-turn-why`** · reveal
- Source: the same worked example.
- Screen: the line [1, 4] with √5 and 3; a gray arrow from 3 back to √5 labeled "√5 − 3 < 0"; then the gold brace from √5
  to 3 labeled 3 − √5; the TMT of `your-turn-why`.
- Learn: "Just dropping the bars gives √5 − 3, which is negative: √5 is left of 3. A distance can't be negative, so the answer is 3 − √5."
- Teach: "Compare the arrow with the gold distance."
- Ask: "Why isn't |√5 − 3| equal to √5 − 3?" / Answer: "√5 − 3 is about −0.76, a negative number, and an absolute value is a distance, never negative. The bars turn it into −(√5 − 3) = 3 − √5."

**30 · `resolve`** · reveal · HOOK RESOLVED (judges `close-guess`)
- Source: the application about the two towns' highs.
- Screen: the seven-row picture: each day's two highs on a °F line with a gold brace; the gaps 4, 7, 8, 1, 5, 7, 9 write
  on (Thursday's by the TMT of *Habits (c)*); Thursday's brace flashes; the `close-guess` boxes return with the saved pick
  and "Thursday (−1)" framed blue (✓ if picked).
- Learn: "How close is a distance, |A − B|, not the signed difference. Wednesday's −8 is the smallest number, but Thursday's gap, 1°, is smallest."
- Teach: "Compare your guess with the blue answer."
- Ask: "On which day were Alder's and Brook's highs closest, and why?" / Answer: "Thursday: |80 − 81| = 1 °F. The signed differences rank Wednesday (−8) lowest, but closeness is the absolute value of the difference."

**31 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Real numbers are rational (ratios of integers: their decimals stop or repeat) or irrational, and every one is a point of the line." / "Intervals: a parenthesis leaves an end out, a bracket puts it in; ∩ means in both, ∪ in either." / "|a| is the distance from a to 0, and |b − a| the distance between a and b, never negative."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "The kinds of real numbers and their decimals; intervals with open and closed ends, and their intersection and union; absolute value as distance."

**32 · `teaser`** · scene · TEASER
- Source: the next section's application about skid marks (its hook).
- Screen: two gray roads, one above the other; a short skid mark (gold, 30 ft) and one four times as long (gold, 120 ft);
  a "?" beside the second.
- Learn: "Next: one car's skid marks are four times as long as another's. Was it going four times as fast? Roots will tell us."
- Teach: "Next: Exponents and Radicals"
- Ask: "What question does the next lesson start from?" / Answer: "If a car skids four times as far, how many times as fast was it going? The answer needs square roots."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `close-guess` | options (held) | `[data-opt="thu"]` | `[data-opt="wed"]` |
| `repeat-guess` | options | `[data-opt="yes"]` | `[data-opt="no"]` |
| `which-irr` | options | `[data-opt="s7"]` | `[data-opt="s9"]` |
| `garden-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `stretch` | explore | `h.drag([33,6],[29,6])`, `h.drag([29,6],[40,6])`, `h.drag([40,6],[35,6])` | none |
| `order-guess` | options | `[data-opt="rs5"]` | `[data-opt="r25"]` |
| `smallest-guess` | options | `[data-opt="none"]` | `[data-opt="zero"]` |
| `both-guess` | options | `[data-opt="i1"]` | `[data-opt="i2"]` |
| `your-turn` | answer | keys `3 − √ 5`, then `check` | keys `√ 5 − 3`, then `check` |

**Teacher's guide.**
- Big idea (about 20 minutes): the real numbers are the points of a line; rational ones have stopping or repeating
  decimals, irrational ones fill the rest; sets of them are intervals; and the absolute value measures distance on the
  line, which is what "how close" means.
- Concepts and how they're covered:
  - Natural numbers, integers, rational and irrational numbers: `counting`, `rationals`, `diagonal`, `which-irr`, `real-numbers`.
  - Decimals; repeating decimals as ratios: `decimals`, `repeat-guess`, `line-up`, `subtract`.
  - The Distributive Property and the negative of a sum: `garden`, `garden-guess`, `distribute`, `stretch`, `negatives`.
  - Order on the real line: `order-guess`.
  - Intervals, open and closed ends, intersection and union; open intervals have no smallest number: `intervals`,
    `smallest-guess`, `zoom`, `both-guess`, `union`.
  - Absolute value and distance: `abs`, `abs-inside`, `distance`, `your-turn`, `your-turn-why`, `resolve`.
- Examples: the two towns' highs; 2.1363636… = 47/22; √2 from a unit square; √7, √9, 0.4̄5̄, −22/7; the garden
  12(25 + x); −(x − y + 4); −2.5 and −√5; S = (−1, 4), T = [2, 6]; (0, 1); |4|, |−7|, |π − 4|; −6 and 3; |√5 − 3|.
- Where students go wrong:
  - Thinking a decimal that "goes on forever" must be irrational (repeating ones are rational).
  - Calling √9 irrational because it has a root sign.
  - Distributing a minus sign to the first term only: −(x − y + 4) = −x − y + 4.
  - Reading −2.5 > −√5 because 2.5 > √5.
  - Mixing up open and closed ends; swapping ∩ and ∪.
  - Dropping absolute value bars without checking the sign inside.
- Background:
  - The Commutative Properties (a + b = b + a, ab = ba) and Associative Properties ((a + b) + c = a + (b + c), (ab)c = a(bc))
    are used silently whenever terms move; name them if the class asks why a move is allowed.
  - Fractions: to add 5/36 + 7/120, factor the denominators (2²·3² and 2³·3·5), take the least common denominator 2³·3²·5 = 360,
    and add 50/360 + 21/360 = 71/360. (Our numbers here match no example on screen; use your own.)
  - Set-builder notation: (−1, 4) = {x | −1 < x < 4}. Finite sets have unions and intersections too: {1, 2, 3} ∪ {3, 4} = {1, 2, 3, 4}.
  - Why √2 is irrational: if √2 = m/n in lowest terms, then m² = 2n², so m is even, then n is even too, a contradiction.
  - A rational plus an irrational is always irrational; two irrationals can add to a rational (√2 + (−√2) = 0).
  - The triangle inequality |a + b| ≤ |a| + |b|, with equality when a and b have the same sign.

**Summary** (`src/summary.js`).
- key: `|b − a|` = the distance from a to b, with the bars and the brace gold.
- keep: (1) "Every real number is a point on the line: rational ones have stopping or repeating decimals; irrational ones like √2 don't." (2) "In an interval a parenthesis leaves the end out and a bracket keeps it; ∩ is the overlap, ∪ everything." (3) "|a| is a distance, so it's never negative: |π − 4| = 4 − π."
- hero: a real line; Alder's and Brook's Thursday highs (80 and 81) pop as a white and a lavender dot; a gold brace grows
  between them; "1°" fades in (about 2.2 s).
- strip: none.
- parts: "How close were the towns?" `highs`; "Kinds of numbers" `counting` (still `real-numbers`); "Repeating decimals"
  `repeat-guess` (still `subtract`); "The Distributive Property" `garden` (still `distribute`); "Intervals" `intervals`
  (still `union`); "Absolute value and distance" `abs` (still `distance`); "Your turn" `your-turn` (still `your-turn-why`).
- guesses: `close-guess` (see `resolve`), `repeat-guess`, `which-irr`, `garden-guess`, `order-guess`, `smallest-guess`,
  `both-guess`, `your-turn` (q "Your turn: |√5 − 3| without bars", `opts: { right: '3 − √5', tried: 'another answer first' }`,
  right `right`, see `your-turn-why`; `AP.answer` records its first judged try as `right` or `tried`, §4.5, so the
  shared summary needs no change).

### 3.2 `ap-01-2-exponents-and-radicals`: Exponents and Radicals

**Quote** (`quotes.json` key `ap-01-2-exponents-and-radicals`; Archimedes appears in Geometry's quotes, but never this
text):
- text: "There are some, King Gelon, who think that the number of the sand is infinite in multitude."
- who: "Archimedes (c. 287–212 BC)"
- source: "The Sand-Reckoner, opening (trans. T. L. Heath, The Works of Archimedes, 1897)"
- attributed: false
- ask: "Archimedes showed that fewer than 10⁶³ grains of sand would fill the whole universe as he pictured it. How many zeros does 10⁶³ have, and why is the short form so useful?"
- answer: "63 zeros after the 1. The exponent says in two digits what would take 64 digits to write, which is why scientists write very large and very small numbers as powers of 10."

**From the course book.**
- The section's application on estimating a car's speed from its skid marks, s = √(30fd) (speed in miles per hour, skid
  length d in feet, f the road's grip). Used as the HOOK, its explore and its resolution, with our own skids: 30 ft and
  120 ft on a dry road with f = 1 (D5).
- The definition of a power and the worked example contrasting a negative base in parentheses with a minus outside.
  Used in `power`, `sign-guess`, with (−2)⁴ and −2⁴.
- The section's argument for the product law by counting factors, and its argument that the law should keep working
  for exponent 0 and for negative exponents. Used in `product-guess`, `product-why`, `zero-guess`, `negative`, with
  2³ · 2⁴, 7⁰ · 7² and 3⁴ · 3⁻⁴.
- The worked examples using the Laws of Exponents (dividing powers, a power of a power) and the worked examples
  simplifying a product of monomials and moving factors with negative exponents across a fraction bar. Used in
  `quotient` (x⁸/x³), `power-guess` ((x³)⁴), `laws`, `square-it`, `group-guess` ((3a²b)(2ab³)²), `cross-bar`
  (10xy⁻³ / (2x⁻²y²)).
- The section's illustrations of scientific notation with the distance to a star and the mass of a tiny particle, and
  its worked example changing decimals to scientific notation. Used in `sci` (Sirius, about 8.1 × 10¹³ km; an electron,
  about 9.11 × 10⁻²⁸ g) and `sci-guess` (0.000047).
- The definitions of the square root and the nth root with their examples, and the section's remark that √(a²) = a is
  not always true but √(a²) = |a| is. Used in `root`, `root-guess`, `undo`, `undo-guess`, `confess`.
- The properties of nth roots and the worked example combining radicals. Used in `root-product`, `combine`,
  `combine-area` (√18 + √50 = 8√2) and the YOUR TURN (√12 + √75).
- The section's margin warning that the root of a sum is not the sum of the roots. Used in `your-turn-why` with
  √(36 + 64).
- The section's argument for a^{1/n} from the Laws of Exponents and its worked example on rational exponents. Used in
  `third-guess` (8^{1/3}) and `m-over-n` (27^{2/3}).
- The worked example on rationalizing a denominator. Used in `rationalize` (3/√5).
- Left out (to the guide): the remaining laws as separate beats (a quotient to a power and the reciprocal-flip law
  appear on the `laws` card only); computing with scientific notation (the product-and-quotient worked example);
  simplifying roots of variables (∛(x⁴), ⁴√(81x⁸y⁴)); rational exponents with variables and writing radicals as rational
  exponents; rationalizing cube-root and seventh-root denominators. The section's calculator notes are not used (the
  design rules out calculator instructions).

**Arc.**
- Hook: a second car skids four times as far as the first; how many times as fast was it going (beats 2–3; held).
  Explored in `skid-slide` (31) and resolved in `resolve` (32): √(30 · 4d) = √4 · √(30d), twice as fast.
- Confession (`confess`, 22): `undo` says that taking a square root undoes squaring, √(a²) = a. For negative a it
  doesn't: √((−6)²) = 6. The lesson takes it back and states √(a²) = |a|.
- Your turn (`your-turn`, 29): √12 + √75 in simplest radical form (7√3). Tempting wrong answer: √87, adding under the
  root. Explained in `your-turn-why` (30).
- Takeaway (33); teaser (34): a square field mowed around its edge (next: Algebraic Expressions).

**Colors.**

| Quantity | Color |
| --- | --- |
| bases, coefficients, the first power or factor of a product (2³, 3a²b), speeds, the real line | white |
| the second power or factor being combined (the 2⁴ of 2³ · 2⁴; (2ab³)²) | lavender |
| every exponent and root index, and the braces that count factors; the decimal point's hop count in scientific notation | violet (periwinkle) |
| skid lengths and the road's distances; distances from 0 on the real line in `confess` (\|−6\| = 6); the across side 3 + 5 in `combine-area` | gold |
| the common root √2 in `combine-area` (the up side) | pink |
| truths at reveals (16 and −16, 2⁷, 12a⁴b⁷, 4.7 × 10⁻⁵, 6, 8√2, 2, 9, 60 mi/h) | blue |
| cancelled factors, notes ("8 − 3 = 5", "= 1"), the road, tick numbers | gray |

Gold carries skid lengths in the hook, explore and resolve, and distances from 0 only in `confess`; pink appears only in
`combine-area`.

**World** (world units are feet on the road and number-line units on the line; y up).
- Road (`skid`, `skid-guess`, `teaser` of 1.1 reuses it small): two lanes drawn as gray strips, lane A y ∈ [20, 36],
  lane B y ∈ [0, 16], from x = −10 to 130 (the lanes are drawn wider than real lanes so the cars are readable; a gray note
  "not to scale across"). Our car outline (a rounded body with two wheels, white, 16 ft long) stops with its rear at
  x = 30 in lane A and at x = 120 in lane B; skid marks are two gold lines per car from x = 0 to the rear wheels, at the
  lane's ⅓ and ⅔ heights; labels "30 ft" and "120 ft" (gold) under them. Box (−12, −5)–(150, 40).
- `skid-slide`: lane B only, the road extended to x = 300; car B's skid end is a `CH10.handle` `d` that starts at
  (30, 8), the first car's skid length, projected on y = 8, x ∈ [10, 280], snap 10; the car rides with it. Box
  (−12, −5)–(300, 20).
- `confess`: `AP.line` span [−8, 8]; dots at −6 and 6; gray arrows from each up to a label "36" above the middle; gold
  braces from 0 to 6 and from −6 to 0. Box (−8.6, −1.4)–(8.6, 4).
- `combine-area`: a rectangle with up side √2 (drawn 1.414 high) and across side 3 + 5 (8 wide), split at x = 3;
  `AP.area` with `up: [{ tex: '\\sqrt2', len: 1.414 }]`, `across: [{ tex: '3', len: 3 }, { tex: '5', len: 5 }]`, tiles
  `3\sqrt2`, `5\sqrt2`. Box (−1.6, −1.6)–(9.6, 3.2).
- Every other beat has no world figure (its `figure` is `null`): the equation lines are the picture.

**Habits.**
- (a) Need → idea → do. Exponent 0 and negative exponents: need (what should 7⁰ mean?) → idea (keep the product law
  working) → do (`zero-guess`, `negative`). Rational exponents: need (what should 8^{1/3} mean?) → idea (keep the power
  law working) → do (`third-guess`, `m-over-n`). The resolve: need (compare two speeds without computing both) → idea
  (the root of a product is the product of roots) → do (`root-product`, then `resolve`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['exponent', violet, 'power']`;
  `['30 ft', gold, 'skid'…'skid-guess']`, `['120 ft', gold, same]`, again in `skid-slide`…`resolve`; `['2^4', lavender, 'product-guess'…'product-why']`;
  `['|a|', gold, 'confess']`; `['\sqrt2', pink, 'combine-area']`; `['7\sqrt3', blue, 'your-turn-why']`. At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; braces are `AP.sym.brace`, cancels `AP.sym.cancel`,
  arcs `AP.sym.arrow`):
  - `power`: `5 \cdot 5 \cdot 5` with a brace "3 factors" (violet) → `5^3`: the three 5s slide into one and the violet
    3 flies from the brace's label into the exponent (`extra`).
  - `sign-guess` (after the pick): `(-2)^4` → `(-2)(-2)(-2)(-2)` → `16`; beside it `-2^4` → `-(2 \cdot 2 \cdot 2 \cdot 2)`
    → `-16` (the minus stays outside, `key`).
  - `product-why`: `2^3 \cdot 2^4` (2⁴ lavender) → `(2 \cdot 2 \cdot 2)(2 \cdot 2 \cdot 2 \cdot 2)`, white then lavender,
    braces "3" and "4" (violet) → the parentheses fade, the two braces hide and one brace "7" shows → `2^7` (blue; the 7
    flies from the brace label).
  - `quotient`: `\frac{x^8}{x^3}` → eight x's over three x's → three cancel pairs (one `AP.sym.cancel` per pair, top and
    bottom together, 0.4 s each) → `x^5`, gray note "8 − 3 = 5".
  - `power-guess` (after the pick): `(x^3)^4` → `x^3 \cdot x^3 \cdot x^3 \cdot x^3` (four copies fly out of the
    parentheses) → `x^{12}`, note "3 · 4 = 12".
  - `zero-guess` (after the pick): `7^0 \cdot 7^2` → `7^{0+2}` → `7^2`; then a second line `7^0 = 1` writes (blue 1).
  - `negative`: `3^4 \cdot 3^{-4}` → `3^{4 + (-4)}` → `3^0` → `1`; then `3^{-4}` → `\frac{1}{3^4}`: the power drops below a
    new fraction bar and its violet exponent loses its minus in flight (`key` on 3 and 4).
  - `square-it`: `(3a^2b)(2ab^3)^2`; arcs from the outer violet 2 to 2, a and b³ inside the lavender parentheses →
    `(3a^2b)(2^2a^2b^6)` (each exponent multiplies by 2 as it lands) → `(3a^2b)(4a^2b^6)`.
  - `group-guess` (after the pick): → `3 \cdot 4 \cdot a^2a^2 \cdot b\,b^6` (like bases slide next to each other,
    `key`) → `12a^4b^7` (blue).
  - `cross-bar`: `\frac{10xy^{-3}}{2x^{-2}y^2}` → `\frac{10x\,x^2}{2y^2y^3}` (y⁻³ falls through the bar, x⁻² rises
    through it; each violet exponent loses its minus mid-flight) → `\frac{5x^3}{y^5}`.
  - `sci`: `81{,}000{,}000{,}000{,}000` → the decimal point hops left 13 times (`FIG.hops`, gray arcs, a violet counter
    1…13, 1.6 s in all) → `8.1 \times 10^{13}` (the counter's 13 flies into the exponent). Then
    `0.000\ldots000911` (with a gray "27 zeros" brace) → hops right 28 (the first five shown, then the counter runs) →
    `9.11 \times 10^{-28}`.
  - `sci-guess` (after the pick): `0.000047` → five hops → `4.7 \times 10^{-5}` (blue).
  - `root`: `\sqrt{49} = 7`, note "7² = 49 and 7 ≥ 0"; a gray line `(-7)^2 = 49` writes and is struck through as a value of
    √49; then `\sqrt[3]{-125} = -5`, note "(−5)³ = −125".
  - `confess`: `\sqrt{(-6)^2}` → `\sqrt{36}` → `6` → `= |-6|`.
  - `root-product`: `\sqrt{4 \cdot 9}` → `\sqrt4\,\sqrt9` → `2 \cdot 3` → `6`; beside it `\sqrt{36} = 6`.
  - `combine`: `\sqrt{18} + \sqrt{50}` → `\sqrt{9 \cdot 2} + \sqrt{25 \cdot 2}` → `\sqrt9\,\sqrt2 + \sqrt{25}\,\sqrt2`
    → `3\sqrt2 + 5\sqrt2`.
  - `combine-area`: `3\sqrt2 + 5\sqrt2` → `(3 + 5)\sqrt2` (the two √2 merge into one pink factor; `extra` the tile labels)
    → `8\sqrt2` (blue).
  - `third-guess` (after the pick): `(8^{1/3})^3` → `8^{(1/3) \cdot 3}` → `8^1` → `8`; then `8^{1/3} = \sqrt[3]{8} = 2`.
  - `m-over-n`: `27^{2/3}` → `(\sqrt[3]{27})^2` (the violet 3 of the denominator becomes the root's index, the 2 stays
    up) → `3^2` → `9` (blue).
  - `rationalize`: `\frac{3}{\sqrt5}` → `\frac{3}{\sqrt5} \cdot \frac{\sqrt5}{\sqrt5}` (gray note "= 1") →
    `\frac{3\sqrt5}{5}`.
  - `your-turn-why`: `\sqrt{36 + 64}` → `\sqrt{100}` → `10`; beside it `\sqrt{36} + \sqrt{64}` → `6 + 8` → `14`; then
    `\sqrt{12} + \sqrt{75}` → `\sqrt{4}\sqrt3 + \sqrt{25}\sqrt3` → `2\sqrt3 + 5\sqrt3` → `7\sqrt3` (blue).
  - `resolve`: `s = \sqrt{30 \cdot 120}` → `\sqrt{4 \cdot 30 \cdot 30}` → `\sqrt4 \cdot \sqrt{30 \cdot 30}` → `2 \cdot 30`
    → `60` (blue), and the first car's line `\sqrt{30 \cdot 30} = 30` above it.
- (d) Live and morphing figures:
  - `skid` (morph): each car drives in and brakes; its gold skid marks draw behind it as it slows.
  - `skid-slide` (live; claim: four times the skid gives twice the speed, nine times three times): the learner drags car
    B's skid end; readout rows d (gold, ft) and s = √(30d) (white, mi/h, one decimal); the first car's 30 ft and 30 mi/h
    stay above in gray.
  - `combine-area` (morph): two tiles 3√2 and 5√2 slide together into one rectangle 8 by √2.

**Beats.**

**2 · `skid`** · scene · HOOK
- Source: the application on speed from skid marks (skid lengths changed).
- Screen: the road; car A drives in, brakes, and leaves 30 ft of gold skid marks; the formula `s = \sqrt{30fd}` writes in
  the column with gray notes "d: skid length in feet", "f: grip of the road (1 on this dry road)".
- Learn: "Accident investigators estimate speed from skid marks: s = √(30fd) miles per hour. This car skidded 30 feet on a dry road, where f = 1."
- Teach: "Watch the car brake and leave skid marks."
- Ask: "How do investigators estimate a car's speed from its skid marks?" / Answer: "With s = √(30fd): d is the skid length in feet and f the road's grip. On this dry road f = 1, so s = √(30d)."

**3 · `skid-guess`** · guess · held
- Source: the same application.
- Screen: car B drives in below and leaves 120 ft of skid marks; gray "4 × as long" between the two skids.
- Do: `W.options` `x2` "2 times as fast", `x4` "4 times as fast", `x16` "16 times as fast". Saved; judged in `resolve`.
- Learn: "A second car on the same road skidded 120 feet, four times as far. How many times as fast was it going?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. Roots and powers will settle it at the end."
- Ask: "One car skids 30 ft, another 120 ft on the same road. How many times as fast was the second?" / Answer: "Held until the end of the lesson: 2 times. √(30 · 4d) = √4 · √(30d) = 2√(30d)."

**4 · `power`** · scene
- Source: the section's definition of a power.
- Screen: the road fades; the TMT of `power`; then `CH10.card` "Powers".
- Learn: "Repeated multiplication gets a short form: 5 · 5 · 5 = 5³. The 5 is the base; the small 3, the exponent, counts the factors."
- Teach: "Read the card."
- Ask: "What do the base and the exponent of 5³ mean?" / Answer: "5³ = 5 · 5 · 5: the base 5 is the factor, and the exponent 3 says how many times it appears."

**5 · `sign-guess`** · guess
- Source: the worked example contrasting a negative base in parentheses with a minus outside (numbers changed).
- Do: `W.options` (`tex: true`) `diff` "No: $16$ and $-16$", `same16` "Yes, both are $16$", `samem` "Yes, both are $-16$".
- Check: right `diff`; wrong `same16`.
- Learn: "Are (−2)⁴ and −2⁴ the same number?"
- Teach: "Tap one of the three boxes below."
- After (`diff`): "Right: in (−2)⁴ the base is −2, four negatives make 16. In −2⁴ the base is 2, and the minus waits outside: −16."
- After (`same16`): "Look at what the exponent touches: in −2⁴ it's only the 2. That's −(2 · 2 · 2 · 2) = −16."
- After (`samem`): "In (−2)⁴ the parentheses make −2 the base: four negatives multiply to +16."
- Ask: "What are (−2)⁴ and −2⁴?" / Answer: "(−2)⁴ = 16, because the base is −2 and an even number of negatives is positive; −2⁴ = −16, because the exponent applies only to 2."

**6 · `product-guess`** · guess
- Source: the section's discovery of the product law by counting factors (numbers changed).
- Screen: `2^3 \cdot 2^4` (2⁴ lavender).
- Do: `W.options` (`tex: true`) `p7` "$2^7$", `p12` "$2^{12}$", `f7` "$4^7$".
- Check: right `p7`; wrong `p12`.
- Learn: "Multiply two powers of the same base: 2³ · 2⁴ = ?"
- Teach: "Tap one of the three boxes below."
- After (`p7`): "Right. Let's count the factors to see why."
- After (`p12`): "Multiplying the exponents is tempting. Count the factors instead."
- After (`f7`): "The base stays 2: no 2 gets multiplied into a 4. Count the factors."
- Ask: "What is 2³ · 2⁴?" / Answer: "2⁷: three 2s times four more 2s is seven 2s."

**7 · `product-why`** · reveal
- Source: the same argument.
- Screen: the TMT of `product-why`.
- Learn: "Three 2s, then four more: seven 2s in a row. To multiply powers of the same base, add the exponents: aᵐ · aⁿ = aᵐ⁺ⁿ."
- Teach: "Watch the factors line up and get counted."
- Ask: "Why is aᵐ · aⁿ = aᵐ⁺ⁿ?" / Answer: "aᵐ is m factors of a and aⁿ is n more; together they are m + n factors of a."

**8 · `quotient`** · reveal
- Source: the worked example dividing two powers (numbers changed).
- Screen: the TMT of `quotient`.
- Learn: "Dividing, each x below cancels one above: x⁸/x³ leaves 8 − 3 = 5 x's. To divide powers of one base, subtract the exponents."
- Teach: "Watch the x's cancel in pairs."
- Ask: "What is x⁸/x³, and why?" / Answer: "x⁵: the three x's in the denominator cancel three of the eight on top, leaving 8 − 3 = 5."

**9 · `power-guess`** · guess
- Source: the worked example raising a power to a power (numbers changed).
- Do: `W.options` (`tex: true`) `p12` "$x^{12}$", `p7` "$x^{7}$", `p81` "$x^{81}$".
- Check: right `p12`; wrong `p7`.
- Learn: "Now a power of a power: (x³)⁴ = ?"
- Teach: "Tap one of the three boxes below."
- After (`p12`): "Right: four copies of x³ is four groups of three x's, 12 in all. Multiply the exponents." (The TMT plays.)
- After (`p7`): "Adding is for x³ · x⁴. Here there are four groups of three x's: 3 · 4 = 12." (The TMT plays.)
- After (`p81`): "3⁴ = 81 would raise the exponent to a power. It's four groups of three x's: x¹²." (The TMT plays.)
- Ask: "What is (x³)⁴?" / Answer: "x¹²: four factors of x³ hold 4 · 3 = 12 factors of x, so (aᵐ)ⁿ = aᵐⁿ."

**10 · `zero-guess`** · guess
- Source: the section's argument for exponent 0 (numbers changed).
- Screen: `7^0 \cdot 7^2 = 7^{0+2} = 7^2` writes.
- Do: `W.options` `one` "1", `zero` "0", `seven` "7".
- Check: right `one`; wrong `zero`.
- Learn: "7⁰ means zero factors of 7, which sounds like nothing. If adding exponents is to keep working, 7⁰ · 7² = 7². So what must 7⁰ be?"
- Teach: "Tap one of the three boxes below."
- After (`one`): "Right: multiplying 7² by 7⁰ leaves it unchanged, and only 1 does that. So a⁰ = 1."
- After (`zero`): "Then 7⁰ · 7² would be 0, not 7². Only multiplying by 1 leaves 7² unchanged: 7⁰ = 1."
- After (`seven`): "Then 7⁰ · 7² would be 7³. Only 1 leaves 7² unchanged: 7⁰ = 1."
- Ask: "Why is 7⁰ = 1?" / Answer: "The product law needs 7⁰ · 7² = 7⁰⁺² = 7², and the only number that leaves 7² unchanged when it multiplies it is 1."

**11 · `negative`** · reveal
- Source: the section's argument for negative exponents (numbers changed).
- Screen: the TMT of `negative`; then `CH10.card` "Zero and negative exponents".
- Learn: "The same idea: 3⁴ · 3⁻⁴ = 3⁰ = 1, so 3⁻⁴ must be 1/3⁴. A negative exponent means 'one over'."
- Teach: "Read the card."
- Ask: "What does 3⁻⁴ mean, and why?" / Answer: "1/3⁴ = 1/81. The product law gives 3⁴ · 3⁻⁴ = 3⁰ = 1, so 3⁻⁴ is the number that multiplies 3⁴ to 1."

**12 · `laws`** · scene
- Source: the section's list of the Laws of Exponents.
- Screen: `CH10.card` "Laws of Exponents" (the five laws, exponents violet); each law flashes in turn.
- Learn: "Here are the laws together. They hold for every integer exponent, positive, zero or negative. We've seen the first three."
- Teach: "Read the card."
- Ask: "What are the Laws of Exponents?" / Answer: "aᵐaⁿ = aᵐ⁺ⁿ, aᵐ/aⁿ = aᵐ⁻ⁿ, (aᵐ)ⁿ = aᵐⁿ, (ab)ⁿ = aⁿbⁿ and (a/b)ⁿ = aⁿ/bⁿ, for integers m and n and nonzero bases where needed."

**13 · `square-it`** · reveal
- Source: the worked example simplifying a product of monomials with the laws (expression changed).
- Screen: the card shrinks to the corner; the TMT of `square-it`.
- Learn: "Simplify (3a²b)(2ab³)². First the square: it reaches every factor inside, (ab)ⁿ = aⁿbⁿ, and multiplies each exponent by 2."
- Teach: "Watch the 2 reach each factor."
- Ask: "What is (2ab³)²?" / Answer: "4a²b⁶: squaring a product squares each factor, 2² = 4, (a¹)² = a², (b³)² = b⁶."

**14 · `group-guess`** · guess
- Source: the same worked example.
- Screen: `(3a^2b)(4a^2b^6)`.
- Do: `W.options` (`tex: true`) `r` "$12a^4b^7$", `w1` "$12a^4b^6$", `w2` "$7a^4b^7$".
- Check: right `r`; wrong `w1`.
- Learn: "Now put like bases together and use the first law. What is (3a²b)(4a²b⁶)?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: 3 · 4 = 12, a² · a² = a⁴, and b · b⁶ = b⁷ (b alone is b¹)." (The TMT plays.)
- After (`w1`): "b by itself is b¹, so b · b⁶ = b⁷: 12a⁴b⁷." (The TMT plays.)
- After (`w2`): "The numbers 3 and 4 multiply; only exponents add. 3 · 4 = 12: 12a⁴b⁷." (The TMT plays.)
- Ask: "Simplify (3a²b)(4a²b⁶)." / Answer: "12a⁴b⁷: multiply the numbers (12), then add the exponents of each base (a²⁺² = a⁴, b¹⁺⁶ = b⁷)."

**15 · `cross-bar`** · reveal
- Source: the worked example removing negative exponents from a fraction (expression changed).
- Screen: the TMT of `cross-bar`.
- Learn: "A factor may cross the fraction bar if its exponent changes sign. So y⁻³ drops down as y³ and x⁻² rises as x²: 5x³/y⁵."
- Teach: "Watch two factors cross the bar."
- Ask: "Simplify 10xy⁻³ / (2x⁻²y²) with only positive exponents." / Answer: "5x³/y⁵. y⁻³ = 1/y³ moves to the bottom as y³ and x⁻² = 1/x² moves to the top as x²; then 10/2 = 5, x · x² = x³, y² · y³ = y⁵."

**16 · `sci`** · scene
- Source: the section's illustrations of scientific notation with a star's distance and a tiny particle's mass (both changed).
- Screen: the two TMTs of `sci`, the first under the label "Sirius, from Earth (km)", the second under "an electron's
  mass (g)"; then `CH10.card` "Scientific notation".
- Learn: "The star Sirius is about 81,000,000,000,000 km away: move the point 13 places and that's 8.1 × 10¹³. Tiny numbers get negative exponents."
- Teach: "Count the hops of the decimal point."
- Ask: "How do you write 81,000,000,000,000 and 0.000…000911 (27 zeros) in scientific notation?" / Answer: "8.1 × 10¹³ (the point moves 13 places left) and 9.11 × 10⁻²⁸ (it moves 28 places right): a number from 1 to 10 times a power of 10."

**17 · `sci-guess`** · guess
- Source: the worked example changing decimals to scientific notation (number changed).
- Do: `W.options` (`tex: true`) `r` "$4.7 \times 10^{-5}$", `w1` "$4.7 \times 10^{5}$", `w2` "$47 \times 10^{-6}$".
- Check: right `r`; wrong `w1`.
- Learn: "Write 0.000047 in scientific notation."
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: the point moves 5 places right to make 4.7, and a small number gets a negative exponent." (The TMT plays.)
- After (`w1`): "4.7 × 10⁵ is 470,000, a huge number. 0.000047 is tiny: its exponent is negative, 4.7 × 10⁻⁵." (The TMT plays.)
- After (`w2`): "47 × 10⁻⁶ has the right value, but scientific notation needs a number from 1 to 10 in front: 4.7 × 10⁻⁵." (The TMT plays.)
- Ask: "Write 0.000047 in scientific notation." / Answer: "4.7 × 10⁻⁵: 4.7 is between 1 and 10, and the decimal point moves 5 places, toward the right, so the exponent is −5."

**18 · `root`** · scene
- Source: the definitions of the square root and the nth root with their examples (numbers changed).
- Screen: the TMTs of `root`; then `CH10.card` "nth root" (index violet).
- Learn: "√49 = 7 because 7² = 49 and 7 isn't negative. −7 squares to 49 too, but √ means the root that isn't negative. ∛(−125) = −5."
- Teach: "Read the card."
- Ask: "Why is √49 = 7 and not −7, and what is ∛(−125)?" / Answer: "√ names the root that is not negative: 7² = 49 and 7 ≥ 0. A cube root can be negative: (−5)³ = −125, so ∛(−125) = −5."

**19 · `root-guess`** · guess
- Source: the same examples (numbers changed).
- Do: `W.options` (`tex: true`) `f4` "$\sqrt[4]{-16}$", `c3` "$\sqrt[3]{-125}$", `f5` "$\sqrt[5]{-1}$", `z` "$\sqrt{0}$".
- Check: right `f4`; wrong `f5`.
- Learn: "Which of these is not a real number?"
- Teach: "Tap one of the four boxes below."
- After (`f4`): "Right: any real number to the 4th power is 0 or positive, so nothing gives −16. Even roots of negatives don't exist."
- After (`c3`): "(−5)³ = −125, so ∛(−125) = −5 exists. The 4th root of −16 doesn't: 4th powers are never negative."
- After (`f5`): "(−1)⁵ = −1, so the 5th root of −1 is −1. The 4th root of −16 doesn't exist: 4th powers are never negative."
- After (`z`): "√0 = 0, since 0² = 0. The 4th root of −16 doesn't exist: 4th powers are never negative."
- Ask: "Which of ⁴√(−16), ∛(−125), ⁵√(−1), √0 is not a real number?" / Answer: "⁴√(−16): an even power of a real number is never negative. Odd roots of negatives exist (−5 and −1), and √0 = 0."

**20 · `undo`** · scene
- Source: the section's remark on roots of squares (numbers ours).
- Screen: `\sqrt{6^2} = \sqrt{36} = 6` and `\sqrt{2.5^2} = \sqrt{6.25} = 2.5` write; then `\sqrt{a^2} = a`.
- Learn: "Taking the square root undoes squaring: √(6²) = 6 and √(2.5²) = 2.5. It seems that √(a²) = a."
- Teach: "Watch the root undo the square."
- Ask: "What happens when you take the square root of a square, as in √(6²)?" / Answer: "You get back the number: √(6²) = √36 = 6. (The next steps show this needs a correction for negative numbers.)"

**21 · `undo-guess`** · guess
- Source: the same remark (number ours).
- Do: `W.options` (`tex: true`) `p6` "$6$", `m6` "$-6$".
- Check: right `p6`; wrong `m6`.
- Learn: "Then what is √((−6)²)?"
- Teach: "Tap one of the two boxes below."
- After (`p6`): "Right: (−6)² = 36, and √36 = 6. The root of a square didn't give back −6."
- After (`m6`): "(−6)² is 36, and √36 is 6, never −6: the root isn't negative. So the root didn't give back −6."
- Ask: "What is √((−6)²)?" / Answer: "6: (−6)² = 36 and √36 = 6, because √ gives the root that is not negative."

**22 · `confess`** · reveal · CONFESSION
- Source: the section's remark that √(a²) = a is not always true and √(a²) = |a| is.
- Screen: the line with −6 and 6, both arrows up to 36, the gold distances from 0; the TMT of `confess`; `\sqrt{a^2} = a`
  gets a gray strike and `\sqrt{a^2} = |a|` writes beneath it.
- Learn: "I have to confess: √(a²) = a is wrong when a is negative. −6 and 6 square to the same 36, and √36 is 6. The truth: √(a²) = |a|."
- Teach: "Compare the struck line with the new one."
- Ask: "What is wrong with √(a²) = a, and what is right?" / Answer: "For negative a, √(a²) is positive while a is negative: √((−6)²) = 6. The correct rule is √(a²) = |a|, the distance of a from 0."

**23 · `root-product`** · reveal
- Source: the properties of nth roots (numbers ours).
- Screen: the TMTs of `root-product`; then `CH10.card` "Properties of roots".
- Learn: "Roots split over products: √(4 · 9) = √4 · √9 = 2 · 3 = 6, the same as √36. That's what will settle the skid marks."
- Teach: "Read the card."
- Ask: "Is √(4 · 9) equal to √4 · √9?" / Answer: "Yes: both are 6. In general ⁿ√(ab) = ⁿ√a · ⁿ√b, and the same for quotients, whenever the roots exist."

**24 · `combine`** · reveal
- Source: the worked example combining radicals (numbers changed).
- Screen: the card shrinks; the TMT of `combine`.
- Learn: "√18 + √50: take out the largest square from each. 18 = 9 · 2 and 50 = 25 · 2, so the sum is 3√2 + 5√2."
- Teach: "Watch each square come out of its root."
- Ask: "How do you rewrite √18 and √50?" / Answer: "√18 = √9 · √2 = 3√2 and √50 = √25 · √2 = 5√2, using the root of a product and the largest square factor of each."

**25 · `combine-area`** · reveal
- Source: the same worked example (its step that uses the Distributive Property).
- Screen: the area picture of *World* draws; the tiles slide together; the TMT of `combine-area`; `CH10.card` "Simplest
  radical form" appears at the end.
- Learn: "3√2 + 5√2 is a strip √2 high and 3 + 5 long: (3 + 5)√2 = 8√2. Like roots combine just like like terms."
- Teach: "Watch the two tiles become one."
- Ask: "What is 3√2 + 5√2, and why?" / Answer: "8√2, by the Distributive Property: 3√2 + 5√2 = (3 + 5)√2. The result is in simplest radical form: no square factor under the root."

**26 · `third-guess`** · guess
- Source: the section's argument for a^{1/n} (number changed).
- Screen: `(8^{1/3})^3 = 8^{(1/3) \cdot 3} = 8^1 = 8` writes.
- Do: `W.options` (`tex: true`) `two` "$2$", `eight3` "$\tfrac{8}{3}$", `ttf` "$24$".
- Check: right `two`; wrong `eight3`.
- Learn: "What could 8^{1/3} mean? If powers of powers still multiply, (8^{1/3})³ = 8. So 8^{1/3} is the number whose cube is 8:"
- Teach: "Tap one of the three boxes below."
- After (`two`): "Right: 2³ = 8, so 8^{1/3} = ∛8 = 2. In general a^{1/n} = ⁿ√a."
- After (`eight3`): "(8/3)³ is about 19, not 8. The number whose cube is 8 is 2: 8^{1/3} = ∛8 = 2."
- After (`ttf`): "24 is 8 · 3. We need the number whose cube is 8: 2. So 8^{1/3} = ∛8 = 2."
- Ask: "What is 8^{1/3}, and why?" / Answer: "2. For the law (aᵐ)ⁿ = aᵐⁿ to hold, (8^{1/3})³ = 8¹ = 8, so 8^{1/3} is the cube root of 8."

**27 · `m-over-n`** · reveal
- Source: the worked example on rational exponents (number changed).
- Screen: the TMT of `m-over-n`; then `CH10.card` "Rational exponents".
- Learn: "Then 27^{2/3}: the 3 below takes a cube root, the 2 above squares. (∛27)² = 3² = 9."
- Teach: "Read the card."
- Ask: "What is 27^{2/3}?" / Answer: "9: 27^{2/3} = (∛27)² = 3² = 9. The denominator of the exponent is the root's index, the numerator the power."

**28 · `rationalize`** · reveal
- Source: the worked example on rationalizing a denominator (number changed).
- Screen: the TMT of `rationalize`.
- Learn: "To clear a root from a denominator, multiply by a form of 1: 3/√5 · √5/√5 = 3√5/5. Same value, no root below."
- Teach: "Watch the root leave the denominator."
- Ask: "How do you rewrite 3/√5 with no root in the denominator?" / Answer: "Multiply top and bottom by √5, which multiplies by 1: 3√5/(√5 · √5) = 3√5/5."

**29 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example combining radicals (numbers changed).
- Screen: `\sqrt{12} + \sqrt{75}` large on the left; the answer box and keypad.
- Do: `AP.answer` with `prompt` "Write √12 + √75 in simplest radical form.", `answer` `7√3`, `vars` `[]`,
  `form` `['exact', 'simplestRadical']`, `keys` `{ drop: ['x', 'π', '±', '^'] }`; hints: `√87` → "Roots don't add
  under one sign: √12 + √75 isn't √87. Take a square out of each first."; `√12+√75` → (form message); `2√3+5√3` →
  (form message: "Right value; now combine the like roots."); `√147` → (form message: "Right value; now take the largest
  square out of the root."); fallback "Find the largest square in 12 and in 75: 4 and 25."
- Check: right keys `7`, `√`, `3`, `check`; wrong keys `√`, `8`, `7`, `check`.
- Learn: "Your turn. Write √12 + √75 as one term in simplest radical form."
- Teach: "Type the answer, then press Check."
- Ask: "Simplify √12 + √75." / Answer: "7√3: √12 = √4 · √3 = 2√3 and √75 = √25 · √3 = 5√3, and 2√3 + 5√3 = 7√3."

**30 · `your-turn-why`** · reveal
- Source: the section's margin warning about the root of a sum (numbers changed).
- Screen: the two TMT columns of `your-turn-why` side by side (10 and 14, a gray ≠ between), then the right path to 7√3.
- Learn: "Adding under one root is tempting, but √(36 + 64) = 10 while √36 + √64 = 14. Roots split over products, not sums."
- Teach: "Compare 10 with 14."
- Ask: "Why isn't √12 + √75 equal to √87?" / Answer: "The root of a sum is not the sum of roots: √(36 + 64) = 10 but √36 + √64 = 14. Only products split: √12 = 2√3 and √75 = 5√3, so the sum is 7√3 ≈ 12.1, while √87 ≈ 9.3."

**31 · `skid-slide`** · explore
- Source: the skid-mark application.
- Screen: lane B alone on the long road, car B's skid reset to 30 ft; the first car's "30 ft, 30 mi/h" in gray above;
  the handle on car B's skid end; readout rows d and s.
- Do: `CH10.handle` `d` (projected on y = 8, x ∈ [10, 280], snap 10); `CH10.readout` rows `d` (gold, "d = 120 ft"),
  `s` (white, "s = 60.0 mi/h").
- Done: releases at d = 120 and d = 270 (gray counter "○ 120 ft ○ 270 ft").
- Learn: "Back to the skids. Drag the end of the second car's skid. Stop at 120 feet, then at 270 feet, and read the speeds."
- Teach: "Drag the white dot along the road."
- After (done): "120 ft, four times the skid, gives 60 mi/h, twice the speed. 270 ft, nine times the skid, gives 90 mi/h, three times."
- Ask: "How does the speed change when the skid is 4 or 9 times as long?" / Answer: "It doubles at 4 times (30 → 60 mi/h) and triples at 9 times (30 → 90 mi/h): the speed grows like the square root of the skid length."

**32 · `resolve`** · reveal · HOOK RESOLVED (judges `skid-guess`)
- Source: the skid-mark application.
- Screen: both lanes again; the TMT of `resolve`; the `skid-guess` boxes return with the saved pick, "2 times as fast"
  framed blue (✓ if picked).
- Learn: "Four times the skid: √(30 · 4 · 30) = √4 · √(30 · 30) = 2 · 30. The root turns 4 times as far into 2 times as fast."
- Teach: "Compare your guess with the blue answer."
- Ask: "Why was the second car going exactly twice as fast?" / Answer: "Its skid was 4 times as long, and the root of a product splits: √(30 · 4d) = √4 · √(30d) = 2√(30d). 30 mi/h became 60 mi/h."

**33 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Exponents count factors: add them to multiply powers, subtract to divide, multiply for a power of a power; a⁰ = 1 and a⁻ⁿ = 1/aⁿ." / "ⁿ√a is the number whose nth power is a; a^{m/n} = (ⁿ√a)ᵐ, and √(a²) = |a|." / "Roots split over products, never over sums: take squares out and combine like roots."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "The Laws of Exponents with zero and negative exponents; roots and rational exponents, with √(a²) = |a|; roots split over products, not sums, which gives simplest radical form."

**34 · `teaser`** · scene · TEASER
- Source: the next section's application about a mowed strip around a square field (its hook).
- Screen: a square field from above (white outline, gray fill), a mower tracing a strip around its edge; the strip fills
  gray; "?" in the strip.
- Learn: "Next: a square field is mowed only around its edge. How much grass gets cut? Factoring will find out without counting corners twice."
- Teach: "Next: Algebraic Expressions"
- Ask: "What question does the next lesson start from?" / Answer: "The area of a strip mowed around the edge of a square field; factoring a difference of two squares answers it."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `skid-guess` | options (held) | `[data-opt="x2"]` | `[data-opt="x4"]` |
| `sign-guess` | options | `[data-opt="diff"]` | `[data-opt="same16"]` |
| `product-guess` | options | `[data-opt="p7"]` | `[data-opt="p12"]` |
| `power-guess` | options | `[data-opt="p12"]` | `[data-opt="p7"]` |
| `zero-guess` | options | `[data-opt="one"]` | `[data-opt="zero"]` |
| `group-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `sci-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `root-guess` | options | `[data-opt="f4"]` | `[data-opt="f5"]` |
| `undo-guess` | options | `[data-opt="p6"]` | `[data-opt="m6"]` |
| `third-guess` | options | `[data-opt="two"]` | `[data-opt="eight3"]` |
| `your-turn` | answer | keys `7 √ 3`, then `check` | keys `√ 8 7`, then `check` |
| `skid-slide` | explore | `h.drag([30,8],[120,8])`, `h.drag([120,8],[270,8])` | none |

**Teacher's guide.**
- Big idea (about 25 minutes): exponents count factors, and keeping their laws working tells us what zero, negative
  and fractional exponents must mean; roots undo powers (up to a sign: √(a²) = |a|) and split over products but not sums.
- Concepts and how they're covered:
  - Powers, bases and exponents; a negative base: `power`, `sign-guess`.
  - The Laws of Exponents: `product-guess`, `product-why`, `quotient`, `power-guess`, `laws`, `square-it`, `group-guess`.
  - Zero and negative exponents: `zero-guess`, `negative`, `cross-bar`.
  - Scientific notation: `sci`, `sci-guess`.
  - Square roots and nth roots; √(a²) = |a|: `root`, `root-guess`, `undo`, `undo-guess`, `confess`.
  - Properties of roots; combining radicals; simplest radical form: `root-product`, `combine`, `combine-area`,
    `rationalize`, `your-turn`, `your-turn-why`.
  - Rational exponents: `third-guess`, `m-over-n`.
  - The skid formula: `skid`, `skid-guess`, `skid-slide`, `resolve`.
- Examples: skids of 30 ft and 120 ft (30 and 60 mi/h); (−2)⁴ and −2⁴; 2³ · 2⁴; x⁸/x³; (x³)⁴; 7⁰; 3⁻⁴;
  (3a²b)(2ab³)²; 10xy⁻³/(2x⁻²y²); Sirius at 8.1 × 10¹³ km; an electron at 9.11 × 10⁻²⁸ g; 0.000047; √49; ∛(−125);
  ⁴√(−16); √((−6)²); √(4 · 9); √18 + √50; 8^{1/3}; 27^{2/3}; 3/√5; √12 + √75.
- Where students go wrong:
  - Reading −2⁴ as (−2)⁴.
  - Multiplying exponents when multiplying powers (2³ · 2⁴ = 2¹²), or multiplying the bases (4⁷).
  - Thinking a negative exponent makes a number negative (3⁻⁴ = −81).
  - Writing √49 = ±7; writing √(a²) = a for every a.
  - Splitting a root over a sum: √(a + b) = √a + √b.
  - Leaving 47 × 10⁻⁶ as "scientific notation".
- Background:
  - The skid formula is an estimate: f is about 1.0 on dry asphalt and 0.5 on wet, lower on gravel. On a wet road with
    f = 0.5, a 65 ft skid gives √(30 · 0.5 · 65) ≈ 31 mi/h. (Use your own numbers in class.)
  - The other two laws: (a/b)ⁿ = aⁿ/bⁿ and (a/b)⁻ⁿ = (b/a)ⁿ; and a⁻ⁿ/b⁻ᵐ = bᵐ/aⁿ (factors cross the bar).
  - Multiplying in scientific notation: (3 × 10⁸)(2 × 10⁻³) = 6 × 10⁵; multiply the fronts, add the exponents.
  - Roots of variables: ∛(x⁴) = x∛x; ⁴√(16x⁸y⁴) = 2x²|y| (an even root of an even power needs absolute value bars unless the
    variable is known to be positive).
  - Radicals as exponents: (2√x)(3∛x) = 6x^{1/2 + 1/3} = 6x^{5/6}.
  - Higher roots in a denominator: 1/∛5 = ∛25/5, multiplying by ∛(5²)/∛(5²).
  - Archimedes's large numbers: in the Sand-Reckoner he counted in "myriads of myriads" (10⁸) and built orders on them, an
    early system of powers.

**Summary** (`src/summary.js`).
- key: `a^m a^n = a^{m+n}` and `a^{m/n} = (\sqrt[n]{a})^m`, exponents violet (HTML spans, as 17-3's key).
- keep: (1) "Exponents count factors: add to multiply, subtract to divide, multiply for a power of a power. a⁰ = 1 and a⁻ⁿ = 1/aⁿ." (2) "ⁿ√a is the number whose nth power is a, and a^{m/n} = (ⁿ√a)ᵐ. Careful: √(a²) = |a|." (3) "Roots split over products, √(ab) = √a√b, never over sums."
- hero: the skids: a short gold skid (30) and a long one (120) draw; "×4" in gray between them; "s = 30" and then
  "s = 60" write beside the cars; "×2" in blue (about 2.4 s).
- strip: none.
- parts: "How fast was the car?" `skid`; "Powers and their laws" `power` (still `product-why`); "Zero and negative
  exponents" `zero-guess` (still `negative`); "Scientific notation" `sci`; "Roots" `root` (still `confess`); "Combining
  roots" `root-product` (still `combine-area`); "Rational exponents" `third-guess` (still `m-over-n`); "Your turn"
  `your-turn` (still `your-turn-why`).
- guesses: `skid-guess` (see `resolve`), `sign-guess`, `product-guess`, `power-guess`, `zero-guess`, `group-guess`,
  `sci-guess`, `root-guess`, `undo-guess` (see `confess`), `third-guess`, `your-turn` (`opts: { right: '7√3', tried: 'another answer first' }`, see `your-turn-why`).

### 3.3 `ap-01-3-algebraic-expressions`: Algebraic Expressions

**Quote** (`quotes.json` key `ap-01-3-algebraic-expressions`; al-Khwarizmi appears nowhere else in either course):
- text: "I observed that the numbers which are required in calculating by Completion and Reduction are of three kinds, namely, roots, squares, and simple numbers relative to neither root nor square."
- who: "Muhammad ibn Musa al-Khwarizmi (c. 780–c. 850)"
- source: "The Compendious Book on Calculation by Completion and Balancing, c. 820 (trans. Frederic Rosen, The Algebra of Mohammed ben Musa, 1831)"
- attributed: false
- ask: "In 6x² + x − 12, which term is al-Khwarizmi's square, which his root, and which his simple number?"
- answer: "6x² is the square term, x the root term (x is the 'root' whose square is x²), and −12 the simple number. Sorting terms by their power is how we add, multiply and factor polynomials."

**From the course book.**
- The section's application about a square field mowed only in a strip around its edge, whose mowed area is a
  difference of two squares that factors into four times the strip's width times another length. Used as the HOOK, in
  `four-strips` and in `resolve`, with a 50 ft field and a 5 ft strip (D6).
- The section's definitions of monomial, polynomial, terms and degree, with its table of examples. Used in `terms`,
  `degree-guess`, with our own polynomials.
- The worked example adding and subtracting two polynomials. Used in `add`, `subtract-guess`, `subtract`, with
  (x³ + 4x² − 3x + 1) and (2x³ − x² + 5x).
- The worked example multiplying two binomials by FOIL, and the section's project page that reads product formulas as
  areas of rectangles and squares. Used in `product-area`, `product-guess`, `foil`, `any-x` with (2x + 3)(x + 4), and in
  `square-guess`, `square-area` with (2x + 5)² (D9).
- The worked example using the sum-and-difference product formula. Used in `corner-cut` with (x + 3)(x − 3).
- The worked examples factoring out a common factor, factoring x² + bx + c and ax² + bx + c by trial, factoring a
  difference of squares, factoring completely, and factoring by grouping. Used in `backwards`, `common` (5x² + 15x),
  `pair-guess` and `tiles` (x² + 8x + 15), `trial` (2x² + 7x + 3), `squares-guess` and `special` (9x² − 16),
  `completely` (3x⁴ − 12x²), `grouping` (x³ + 2x² + 3x + 6), and the YOUR TURN (6x² + x − 12).
- Left out (to the guide): multiplying a binomial by a trinomial (the distributive and table methods); the cube
  formulas (products and factoring); the principle of substitution beyond `special`; the worked examples with radicals and
  with a grouped binomial inside a product formula; perfect-square trinomials as their own beat (on the card only);
  recognizing a form with a stand-in expression; factoring expressions with fractional exponents.

**Arc.**
- Hook: how many square feet of a 50 ft square field does a 5 ft strip around its edge take (beats 2–3; held).
  Factored in `four-strips` (27) and resolved in `resolve` (28): 50² − 40² = (50 − 40)(50 + 40) = 900.
- Confession: none (nothing is taken back; D7).
- Your turn (`your-turn`, 25): factor 6x² + x − 12. Tempting wrong answer: (3x + 4)(2x − 3), right outer and last numbers
  with the signs swapped, whose middle term is −x. Explained in `your-turn-why` (26).
- Takeaway (29); teaser (30): (x² − 9)/(x − 3): can a factor cancel from a fraction? (Next: Rational Expressions.)

**Colors.**

| Quantity | Color |
| --- | --- |
| the first polynomial, every tile's label, the field's outline, results once settled | white |
| the second polynomial being added or subtracted; the field's unmowed inner square (b − 2x)² | lavender |
| every exponent (like terms share violet exponents; they flash as like terms slide together) | violet (periwinkle) |
| the across side of an area picture and its factor ((2x + 3), the x + 3 left in 5x(x + 3), the field's 50 across) | gold |
| the up side and its factor ((x + 4), the common factor 5x, 3x², the common binomial (x + 2), the field's 50 up) | pink |
| revealed truths (−x³ + 5x² − 8x + 1, 2x² + 11x + 12, 4x² + 20x + 25, (3x − 4)(3x + 4), the right candidate in `trial`, 900) | blue |
| struck candidates, the four corner squares counted twice, the field's fill, notes | gray |

In `grouping` the common binomial (x + 2) is pink (it is the factor pulled out); the area picture is not on stage there.

**World** (world units: feet in the field; in the area pictures 1 unit = 1, with the drawn value of x given; y up).
- Field (`field`, `field-guess`, `four-strips`, `resolve`): the field (0, 0)–(50, 50), white outline 2 px; the mowed strip
  between it and the inner square (5, 5)–(45, 45) filled white 0.2; the inner square outlined lavender, filled gray 0.08;
  labels "50 ft" gold under the bottom edge and pink left of the left edge; "5 ft" white across the bottom strip. A small
  mower (our sketch: a box with a handle, white) runs once around the strip in `field`. Box (−9, −9)–(58, 56).
- `four-strips`: the strip splits into four 5 × 45 rectangles in a pinwheel: bottom (0, 0)–(45, 5), right (45, 0)–(50, 45),
  top (5, 45)–(50, 50), left (0, 5)–(5, 50); each moves 2 ft outward and gets the label "5 × 45". The four corner squares
  (5 × 5) flash gray in `resolve`. Same box.
- `product-area`, `foil`: `AP.area` at (0, 0), x drawn as 2.5: `across` [{ `2x`, 5 }, { `3`, 3 }], `up` [{ `x`, 2.5 },
  { `4`, 4 }]; tiles `2x^2`, `3x`, `8x`, `12`. Box (−2, −2)–(10, 8.4).
- `any-x`: the same picture with live lengths (x drawn as its value); a gray slider track under it at y = −1.6 from x = 0.5 to
  x = 4, a `CH10.handle` `x` on it starting at 2.5, snap 0.1; the rectangle's corner stays at (0, 0). Box (−2, −3)–(13, 9).
- `square-area`: `AP.area`, x drawn as 2: `across` [{ `2x`, 4 }, { `5`, 5 }], `up` the same; tiles `4x^2`, `10x`, `10x`,
  `25`. Box (−2, −2)–(11, 11).
- `corner-cut`: the square (0, 0)–(7, 7) (x drawn as 7); the corner square (4, 4)–(7, 7) labeled 9 lifts away (gray, fades);
  the L-shape splits into (0, 0)–(7, 4) and (0, 4)–(4, 7); the second turns a quarter turn and slides to (7, 0)–(10, 4),
  making the rectangle (0, 0)–(10, 4): across x + 3 (gold), up x − 3 (pink). Box (−2, −2)–(12, 9).
- `common`: `AP.area`, x drawn as 1.5: `up` [{ `5x`, 7.5 }], `across` [{ `x`, 1.5 }, { `3`, 3 }]; tiles `5x^2`, `15x`.
  Box (−2.4, −1.6)–(6.6, 9.2).
- `tiles`: x drawn as 3. One x² tile (3 × 3, white outline), eight x-strips (3 × 1, white outline) and fifteen unit squares
  start in a row along y ∈ [−1, 3]; they slide into the rectangle (0, 0)–(8, 6): the x² tile at (0, 3)–(3, 6), five
  strips standing at (3, 3)–(8, 6), three lying at (0, 0)–(3, 3), the fifteen units at (3, 0)–(8, 3). Across x + 5 (gold),
  up x + 3 (pink). Box (−1, −1.6)–(20, 7).
- Every other beat has no world figure (`figure: null`).

**Habits.**
- (a) Need → idea → do. Factoring: need (undo a product) → idea (a product is a rectangle's area; find its sides) → do
  (`backwards`, `common`, `tiles`). The hook: need (the strip's area without counting corners twice) → idea (big square
  minus small square, a difference of squares) → do (`four-strips`, `resolve`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['2x^3 - x^2 + 5x', lavender, 'add'…'subtract']`;
  `['2x + 3', gold, 'product-area'…'any-x']`, `['x + 4', pink, same]`; `['5x', pink, 'common']`; `['x + 3', gold, 'common']`;
  `['x + 2', pink, 'grouping']`; `['degree', violet, 'terms'…'degree-guess']`; `['900', blue, 'resolve']`. At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s):
  - `add`: `(x^3 + 4x^2 - 3x + 1) + (2x^3 - x^2 + 5x)` (second group lavender) → `(x^3 + 2x^3) + (4x^2 - x^2) + (-3x + 5x) + 1`
    (each lavender term slides next to its like term, `key`; the violet exponents flash as pairs meet) →
    `3x^3 + 3x^2 + 2x + 1`.
  - `subtract`: `(x^3 + 4x^2 - 3x + 1) - (2x^3 - x^2 + 5x)`; three `AP.sym.arrow` arcs from the minus to each lavender term
    → `x^3 + 4x^2 - 3x + 1 - 2x^3 + x^2 - 5x` (each lavender sign morphs in place, the parentheses fade) → grouped like
    terms → `-x^3 + 5x^2 - 8x + 1` (blue).
  - `foil`: `(2x + 3)(x + 4)` (gold, pink); four arcs labeled F, O, I, L (gray) from each gold term to each pink term →
    `2x^2 + 8x + 3x + 12` (each term flies from its tile's label, `extra`) → `2x^2 + 11x + 12` (8x and 3x merge; in the
    picture the two tiles' shared edge fades, `AP.area.merge`).
  - `square-area`: `(2x + 5)^2` → `(2x + 5)(2x + 5)` → `4x^2 + 10x + 10x + 25` (from the tiles) → `4x^2 + 20x + 25`.
  - `corner-cut`: `x^2 - 9` (the L-shape's label) → `(x + 3)(x - 3)` (the two side labels fly in, `extra`).
  - `common`: `5x^2 + 15x` → `5x \cdot x + 5x \cdot 3` (a pink 5x surfaces in each term) → `5x(x + 3)` (the two pink 5x
    merge and slide to the front; x and 3 close up inside gold parentheses).
  - `tiles`: `x^2 + 8x + 15` → `x^2 + 3x + 5x + 15` (8x splits as the strips separate 3 and 5) → `(x + 3)(x + 5)`
    (the side labels fly in, `extra`).
  - `trial`: `2x^2 + 7x + 3`; candidate `(2x + 3)(x + 1)` with outer and inner arcs and the note "2x + 3x = 5x" → the
    candidate is struck gray; candidate `(2x + 1)(x + 3)` with "6x + x = 7x" → blue.
  - `special`: `9x^2 - 16` → `(3x)^2 - 4^2` (gray tags A = 3x and B = 4 under the bases) → `(3x - 4)(3x + 4)` (A and B fly
    from the tags into the card's pattern, `extra`).
  - `completely`: `3x^4 - 12x^2` → `3x^2(x^2 - 4)` (pink 3x² out front) → `3x^2(x - 2)(x + 2)`.
  - `grouping`: `x^3 + 2x^2 + 3x + 6` → `(x^3 + 2x^2) + (3x + 6)` → `x^2(x + 2) + 3(x + 2)` (pink x + 2 twice) →
    `(x^2 + 3)(x + 2)` (the two pink copies merge and slide to the end).
  - `your-turn-why`: `(3x + 4)(2x - 3)` with outer and inner arcs, note "−9x + 8x = −x" → the two inner signs swap,
    `(3x - 4)(2x + 3)`, note "9x − 8x = x" (blue).
  - `four-strips`: `b^2 - (b - 2x)^2` → `(b - (b - 2x))(b + (b - 2x))` → `2x(2b - 2x)` → `4x(b - x)`.
  - `resolve`: `50^2 - 40^2` → `(50 - 40)(50 + 40)` → `10 \cdot 90` → `900` (blue); beside it `4 \cdot 5 \cdot 45 = 900`.
- (d) Live and morphing figures:
  - `any-x` (live; claim: (2x + 3)(x + 4) = 2x² + 11x + 12 for every x): the learner drags x; the rectangle and its tiles
    resize; readout rows "(2x + 3)(x + 4)" and "2x² + 11x + 12" with x's value show the same number.
  - `corner-cut`, `tiles`, `four-strips` (morphs): pieces of area slide and turn into a rectangle whose sides are the
    factors.

**Beats.**

**2 · `field`** · scene · HOOK
- Source: the application about a strip mowed around a square field (sizes changed).
- Screen: the field draws; the mower runs once around the edge and the strip fills behind it; the inner square stays dim.
- Learn: "A park mows a strip 5 feet wide around the edge of a square field 50 feet on a side. The middle stays wild for birds."
- Teach: "Watch the mower go around the field."
- Ask: "What does the picture show?" / Answer: "A square field 50 ft on a side with a 5 ft strip mowed around its edge and an unmowed square in the middle."

**3 · `field-guess`** · guess · held
- Source: the same application.
- Do: `W.options` `a900` "900 square feet", `a1000` "1000 square feet", `a250` "250 square feet". Saved; judged in `resolve`.
- Learn: "How many square feet does the mower cut each week?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll find a way to count it exactly, and check at the end."
- Ask: "What is the area of the 5 ft strip around a 50 ft square field?" / Answer: "Held until the end of the lesson: 900 ft², which is 50² − 40², the whole field minus the unmowed middle."

**4 · `terms`** · scene
- Source: the section's definitions of polynomial, terms and degree (our polynomial).
- Screen: the field fades; `4x^3 - x^2 + 7x - 2` writes; its four terms separate a little, each with a gray tag (term),
  exponents violet; then `CH10.card` "Polynomial".
- Learn: "A polynomial is a sum of terms like 4x³, −x², 7x and −2: a number times a whole-number power of x. The highest power, 3, is its degree."
- Teach: "Read the card."
- Ask: "What are the terms and the degree of 4x³ − x² + 7x − 2?" / Answer: "The terms are 4x³, −x², 7x and −2; the degree is 3, the highest power of x."

**5 · `degree-guess`** · guess
- Source: the section's table of polynomials with their terms and degrees (our polynomial).
- Screen: `9 + 2x - x^5 + 3x^2`.
- Do: `W.options` `d5` "5", `d4` "4", `d0` "0".
- Check: right `d5`; wrong `d4`.
- Learn: "What is the degree of 9 + 2x − x⁵ + 3x²?"
- Teach: "Tap one of the three boxes below."
- After (`d5`): "Right: the highest power is x⁵, even though it isn't written first. In descending order: −x⁵ + 3x² + 2x + 9."
- After (`d4`): "4 is the number of terms. The degree is the highest power: x⁵, so 5."
- After (`d0`): "The first term, 9, has degree 0, but the polynomial's degree is its highest power: 5."
- Ask: "What is the degree of 9 + 2x − x⁵ + 3x²?" / Answer: "5, the highest power of x; written in descending order it is −x⁵ + 3x² + 2x + 9."

**6 · `add`** · reveal
- Source: the worked example adding two polynomials (polynomials changed).
- Screen: the TMT of `add`.
- Learn: "To add polynomials, gather like terms, the ones with the same power, and add their numbers: x³ + 2x³ = 3x³, 4x² − x² = 3x²."
- Teach: "Watch like terms slide together."
- Ask: "What is (x³ + 4x² − 3x + 1) + (2x³ − x² + 5x)?" / Answer: "3x³ + 3x² + 2x + 1: like terms, with the same power of x, combine by the Distributive Property."

**7 · `subtract-guess`** · guess
- Source: the worked example subtracting two polynomials (polynomials changed).
- Screen: `(x^3 + 4x^2 - 3x + 1) - (2x^3 - x^2 + 5x)`.
- Do: `W.options` (`tex: true`) `r` "$-x^3 + 5x^2 - 8x + 1$", `w` "$-x^3 + 3x^2 + 2x + 1$".
- Check: right `r`; wrong `w`.
- Learn: "Now subtract the same two. What is the difference?"
- Teach: "Tap one of the two boxes below."
- After (`r`): "Right: the minus changes the sign of every term in the second polynomial before you gather like terms."
- After (`w`): "That changes only the first sign. The minus is −1 times the whole second polynomial: every term flips."
- Ask: "What is (x³ + 4x² − 3x + 1) − (2x³ − x² + 5x)?" / Answer: "−x³ + 5x² − 8x + 1: flip every sign in the second polynomial, then gather like terms."

**8 · `subtract`** · reveal
- Source: the same worked example.
- Screen: the TMT of `subtract`.
- Learn: "The minus reaches every term, as in the last lesson's −(a − b) = b − a: −x² becomes +x² and 5x becomes −5x. Then gather."
- Teach: "Watch each lavender sign flip."
- Ask: "Why does −x² become +x² here?" / Answer: "Subtracting a polynomial is adding −1 times it, and −1 · (−x²) = +x²; every term of the second polynomial changes sign."

**9 · `product-area`** · scene
- Source: the worked example multiplying two binomials, read as an area as on the section's project page (binomials changed).
- Screen: the `AP.area` picture draws: the across side 2x + 3 (gold), the up side x + 4 (pink), then the four tiles and
  their labels.
- Learn: "Multiplying two sums: a rectangle 2x + 3 across and x + 4 up has area (2x + 3)(x + 4), and it splits into four tiles."
- Teach: "Find the four tiles inside the rectangle."
- Ask: "How does a rectangle show (2x + 3)(x + 4)?" / Answer: "Its sides are 2x + 3 and x + 4, so its area is the product; splitting the sides splits it into four tiles: 2x², 3x, 8x and 12."

**10 · `product-guess`** · guess
- Source: the same worked example.
- Do: `W.options` (`tex: true`) `r` "$2x^2 + 11x + 12$", `w1` "$2x^2 + 12$", `w2` "$2x^2 + 7x + 12$".
- Check: right `r`; wrong `w1`.
- Learn: "Add up the four tiles. What is (2x + 3)(x + 4)?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: 2x² + 8x + 3x + 12, and the two x-tiles combine into 11x."
- After (`w1`): "That leaves out two tiles, 8x and 3x. All four count: 2x² + 11x + 12."
- After (`w2`): "7 is 3 + 4, but the x-tiles are 2x · 4 = 8x and 3 · x = 3x: 11x in all."
- Ask: "What is (2x + 3)(x + 4)?" / Answer: "2x² + 11x + 12: the four tiles are 2x², 8x, 3x and 12, and 8x + 3x = 11x."

**11 · `foil`** · reveal
- Source: the same worked example (the FOIL order).
- Screen: the TMT of `foil` beside the picture; each arc lights its tile.
- Learn: "Each term of one factor times each term of the other: First, Outer, Inner, Last. FOIL is the four tiles, in order."
- Teach: "Follow the four arcs to the four tiles."
- Ask: "What does FOIL stand for?" / Answer: "First, Outer, Inner, Last: the four products of a term of the first binomial with a term of the second, one per tile."

**12 · `any-x`** · explore
- Source: the same worked example (x is any number).
- Screen: the slider under the picture; readout rows "(2x + 3)(x + 4)" and "2x² + 11x + 12", each with x's value.
- Do: `CH10.handle` `x` (projected on y = −1.6, x ∈ [0.5, 4], snap 0.1); `CH10.readout` rows `prod`, `exp`.
- Done: three releases at three different values (gray counter "values: 1 of 3").
- Learn: "Drag x and watch the rectangle change. Compare the two ways of computing its area."
- Teach: "Drag the white dot along the slider."
- After (done): "Every x gives the same number both ways: the product and the expanded form are equal for all x."
- Ask: "Is (2x + 3)(x + 4) = 2x² + 11x + 12 true for every x?" / Answer: "Yes: it is the Distributive Property used twice, which holds for all real numbers; every value of x gives the same area both ways."

**13 · `square-guess`** · guess
- Source: the worked example using the special product formulas (expression changed).
- Screen: `(2x + 5)^2`.
- Do: `W.options` (`tex: true`) `r` "$4x^2 + 20x + 25$", `w1` "$4x^2 + 25$", `w2` "$2x^2 + 20x + 25$".
- Check: right `r`; wrong `w1`.
- Learn: "A square of a sum: what is (2x + 5)²?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: it's (2x + 5)(2x + 5), four tiles: 4x², 10x, 10x and 25."
- After (`w1`): "That drops the two middle tiles. (2x + 5)² is a square with four tiles: 4x² + 20x + 25."
- After (`w2`): "(2x)² is 4x², not 2x²: both the 2 and the x get squared. 4x² + 20x + 25."
- Ask: "What is (2x + 5)²?" / Answer: "4x² + 20x + 25: (2x)² + 2(2x)(5) + 5²; squaring a sum leaves two middle tiles, not none."

**14 · `square-area`** · reveal
- Source: the same worked example and the section's project page reading the square of a sum as an area.
- Screen: the square picture draws; its two 10x tiles flash; the TMT of `square-area`; `CH10.card` "Special Product Formulas".
- Learn: "The square has two equal middle tiles, so (A + B)² = A² + 2AB + B². Leaving them out is the classic mistake."
- Teach: "Read the card."
- Ask: "Why is (A + B)² = A² + 2AB + B² and not A² + B²?" / Answer: "A square with side A + B splits into A², B² and two A-by-B rectangles; those two middle tiles give 2AB."

**15 · `corner-cut`** · reveal
- Source: the worked example using the sum-and-difference formula (expression changed).
- Screen: the morph of *World*: the corner square lifts away, the leftover piece turns and slides into a rectangle; the TMT
  of `corner-cut`.
- Learn: "Cut a 3 by 3 corner from an x by x square: x² − 9 is left. Move one piece and it's a rectangle x + 3 by x − 3."
- Teach: "Watch the leftover piece move."
- Ask: "Why is (x + 3)(x − 3) = x² − 9?" / Answer: "The L-shape left after cutting a 3 × 3 corner from an x × x square has area x² − 9, and it rearranges into an (x + 3)-by-(x − 3) rectangle. In general (A + B)(A − B) = A² − B²."

**16 · `backwards`** · scene
- Source: the section's text on factoring as the reverse of expanding.
- Screen: two arrows between `(x + 3)(x - 3)` and `x^2 - 9`: "expand" pointing right, "factor" pointing left (gray words).
- Learn: "Expanding goes from sides to area. Factoring goes back: from x² − 9 to its factors (x + 3)(x − 3), the rectangle's sides."
- Teach: "Follow the arrows both ways."
- Ask: "What does it mean to factor x² − 9?" / Answer: "To write it as a product of simpler expressions, (x + 3)(x − 3): the reverse of expanding."

**17 · `common`** · reveal
- Source: the worked example factoring out a common factor (expression changed).
- Screen: the `common` picture (two tiles 5x² and 15x, both 5x tall); the TMT of `common`.
- Learn: "5x² + 15x: both tiles are 5x tall. That shared factor is the up side, and what's left, x + 3, runs across: 5x(x + 3)."
- Teach: "Watch the common factor move to the front."
- Ask: "Factor 5x² + 15x." / Answer: "5x(x + 3): 5x is the greatest common factor of 5x² and 15x; dividing it out leaves x and 3."

**18 · `pair-guess`** · guess
- Source: the worked example factoring x² + bx + c by trial (numbers changed).
- Screen: `x^2 + 8x + 15 = (x + \square)(x + \square)`.
- Do: `W.options` `35` "3 and 5", `115` "1 and 15", `44` "4 and 4".
- Check: right `35`; wrong `44`.
- Learn: "To factor x² + 8x + 15 we need two numbers that multiply to 15 and add to 8. Which pair?"
- Teach: "Tap one of the three boxes below."
- After (`35`): "Right: 3 · 5 = 15 and 3 + 5 = 8. So x² + 8x + 15 = (x + 3)(x + 5)."
- After (`115`): "1 · 15 = 15, but 1 + 15 = 16, not 8. The pair is 3 and 5."
- After (`44`): "4 + 4 = 8, but 4 · 4 = 16, not 15. The pair is 3 and 5."
- Ask: "Which two numbers multiply to 15 and add to 8?" / Answer: "3 and 5, so x² + 8x + 15 = (x + 3)(x + 5): multiplying out gives x² + (3 + 5)x + 3 · 5."

**19 · `tiles`** · reveal
- Source: the same worked example, read as an area.
- Screen: the tiles of *World* slide into the rectangle; the TMT of `tiles`.
- Learn: "As tiles: one x², eight x-strips and fifteen units fit a rectangle only one way, x + 5 across and x + 3 up."
- Teach: "Watch the tiles form a rectangle."
- Ask: "Why does the 8x split as 3x + 5x?" / Answer: "In (x + 3)(x + 5) the strips come from x · 5 and 3 · x; arranging the tiles into a rectangle puts 5 strips on one side and 3 on the other, with 3 · 5 = 15 units in the corner."

**20 · `trial`** · reveal
- Source: the worked example factoring ax² + bx + c by trial (expression changed).
- Screen: the TMT of `trial`: one candidate struck, one confirmed.
- Learn: "With 2x² in front, try factor pairs and check the middle term. (2x + 3)(x + 1) gives 5x; (2x + 1)(x + 3) gives 7x. That's it."
- Teach: "Compare the two middle terms."
- Ask: "Factor 2x² + 7x + 3." / Answer: "(2x + 1)(x + 3): the first terms must make 2x² and the last 3; of the arrangements, only this one gives outer + inner = 6x + x = 7x."

**21 · `squares-guess`** · guess
- Source: the worked example factoring a difference of squares (expression changed).
- Screen: `9x^2 - 16`.
- Do: `W.options` (`tex: true`) `r` "$(3x - 4)(3x + 4)$", `w1` "$(3x - 4)^2$", `w2` "$(9x - 16)(x + 1)$".
- Check: right `r`; wrong `w1`.
- Learn: "9x² − 16 is a difference of two squares. Which is its factored form?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: 9x² = (3x)² and 16 = 4², so it's A² − B² with A = 3x, B = 4."
- After (`w1`): "(3x − 4)² = 9x² − 24x + 16 has a middle term. A difference of squares factors as (A − B)(A + B)."
- After (`w2`): "That multiplies to 9x² − 7x − 16. Write 9x² − 16 as (3x)² − 4²; then it's (3x − 4)(3x + 4)."
- Ask: "Factor 9x² − 16." / Answer: "(3x − 4)(3x + 4), because 9x² − 16 = (3x)² − 4² and A² − B² = (A − B)(A + B)."

**22 · `special`** · reveal
- Source: the same worked example and the section's special factoring formulas.
- Screen: the TMT of `special`; `CH10.card` "Special Factoring Formulas".
- Learn: "Read the formulas backward to factor. A and B can be anything: here A = 3x and B = 4 slot right in."
- Teach: "Read the card."
- Ask: "How do you use the Special Factoring Formulas?" / Answer: "Match the expression to a pattern, A² − B² or A² ± 2AB + B², decide what A and B are (here 3x and 4), and write the factors."

**23 · `completely`** · reveal
- Source: the worked example factoring an expression completely (expression changed).
- Screen: the TMT of `completely`.
- Learn: "Take out the common factor first, then look again: 3x⁴ − 12x² = 3x²(x² − 4), and x² − 4 is a difference of squares."
- Teach: "Watch the factoring happen in two moves."
- Ask: "Factor 3x⁴ − 12x² completely." / Answer: "3x²(x − 2)(x + 2): the common factor 3x² first, then x² − 4 = (x − 2)(x + 2). Nothing left can be factored."

**24 · `grouping`** · reveal
- Source: the worked example factoring by grouping terms (polynomial changed).
- Screen: the TMT of `grouping`.
- Learn: "Four terms? Group them in pairs: x²(x + 2) + 3(x + 2). Now x + 2 is a common factor: (x² + 3)(x + 2)."
- Teach: "Watch the shared x + 2 come out."
- Ask: "Factor x³ + 2x² + 3x + 6." / Answer: "(x² + 3)(x + 2): grouping gives x²(x + 2) + 3(x + 2), and the common factor x + 2 comes out of both."

**25 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example factoring ax² + bx + c by trial (expression changed).
- Screen: `6x^2 + x - 12` large on the left; the answer box and keypad.
- Do: `AP.answer` with `prompt` "Factor 6x² + x − 12.", `answer` `(3x-4)(2x+3)`, `vars` `['x']`, `lo` −6, `hi` 6,
  `form` `['exact', 'factored']`, `keys` `{ drop: ['π', '√', '±'] }`; hints: `(3x+4)(2x-3)` → "Close: that multiplies to
  6x² − x − 12. The middle sign is flipped; swap the signs."; `(6x-8)(x+1.5)` → (the `exact` message); `6x^2+x-12` →
  (form message "Right value; now write it as a product of factors."); fallback "Try factors (3x ± …)(2x ± …) whose last terms multiply to −12, and check the middle term."
- Check: right keys `(`, `3`, `x`, `−`, `4`, `)`, `(`, `2`, `x`, `+`, `3`, `)`, `check`; wrong keys `(`, `3`, `x`, `+`, `4`,
  `)`, `(`, `2`, `x`, `−`, `3`, `)`, `check`.
- Learn: "Your turn. Factor 6x² + x − 12 into two binomials."
- Teach: "Type the answer, then press Check."
- Ask: "Factor 6x² + x − 12." / Answer: "(3x − 4)(2x + 3): first terms 3x · 2x = 6x², last terms −4 · 3 = −12, middle 9x − 8x = x."

**26 · `your-turn-why`** · reveal
- Source: the same worked example (checking a candidate by its middle term).
- Screen: the TMT of `your-turn-why`.
- Learn: "(3x + 4)(2x − 3) is tempting: the first and last terms are right. But its middle is −9x + 8x = −x. Swap the signs to get +x."
- Teach: "Compare the two middle terms."
- Ask: "Why is (3x + 4)(2x − 3) not a factorization of 6x² + x − 12?" / Answer: "It multiplies to 6x² − x − 12: the outer and inner products are −9x and 8x. Swapping the signs, (3x − 4)(2x + 3), gives 9x − 8x = +x."

**27 · `four-strips`** · reveal
- Source: the application about the mowed field (factoring its area).
- Screen: the field returns; the inner square's area `(b - 2x)^2` writes on it (lavender) and the whole `b^2` (white); the
  TMT of `four-strips`; then the strip splits into the four pinwheel rectangles of *World*, each labeled x × (b − x).
- Learn: "The strip is the big square minus the small one: b² − (b − 2x)². That's a difference of squares, and it factors to 4x(b − x): four strips."
- Teach: "Watch the strip split into four pieces."
- Ask: "Why is the mowed area 4x(b − x)?" / Answer: "It is b² − (b − 2x)², a difference of squares: (b − (b − 2x))(b + (b − 2x)) = 2x(2b − 2x) = 4x(b − x). The picture shows the same four x-by-(b − x) strips."

**28 · `resolve`** · reveal · HOOK RESOLVED (judges `field-guess`)
- Source: the same application.
- Screen: the TMT of `resolve`; the four corner squares flash gray with "4 × 25 = 100"; the `field-guess` boxes return with
  the saved pick and "900 square feet" framed blue (✓ if picked).
- Learn: "50² − 40² = (50 − 40)(50 + 40) = 10 · 90 = 900 square feet. Four 50-foot strips would make 1000, but count each corner twice."
- Teach: "Compare your guess with the blue answer."
- Ask: "How many square feet are mowed, and why isn't it 4 · 50 · 5?" / Answer: "900 ft²: 50² − 40² = 10 · 90 = 900, or four strips of 5 × 45. Four strips of 5 × 50 make 1000 but count the four 5 × 5 corners twice."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Add and subtract polynomials by gathering like terms, with the same power; a minus flips every sign it reaches." / "To multiply, every term times every term: the tiles of a rectangle. (A + B)² = A² + 2AB + B²; (A + B)(A − B) = A² − B²." / "To factor, run it backward: a common factor first, then trial pairs, special formulas or grouping. Check by multiplying."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "Like terms combine; products expand term by term (with the special product formulas); factoring reverses expanding, common factor first, and is checked by multiplying back."

**30 · `teaser`** · scene · TEASER
- Source: none from the next section yet (D12): our own fraction built from this lesson's `corner-cut`.
- Screen: `\dfrac{x^2 - 9}{x - 3}` writes; the top turns into `(x + 3)(x - 3)`; a gray "?" over the two x − 3 factors.
- Learn: "Next: fractions with polynomials in them. When the top factors, can a factor on top cancel one below, and when can't it?"
- Teach: "Next: Rational Expressions"
- Ask: "What question does the next lesson start from?" / Answer: "Whether a common factor of a polynomial fraction's top and bottom can be cancelled, such as x − 3 in (x² − 9)/(x − 3), and what happens at x = 3."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `field-guess` | options (held) | `[data-opt="a900"]` | `[data-opt="a1000"]` |
| `degree-guess` | options | `[data-opt="d5"]` | `[data-opt="d4"]` |
| `subtract-guess` | options | `[data-opt="r"]` | `[data-opt="w"]` |
| `product-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `any-x` | explore | `h.drag([2.5,-1.6],[1,-1.6])`, `h.drag([1,-1.6],[3.5,-1.6])`, `h.drag([3.5,-1.6],[2,-1.6])` | none |
| `square-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `pair-guess` | options | `[data-opt="35"]` | `[data-opt="44"]` |
| `squares-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `your-turn` | answer | keys `( 3 x − 4 ) ( 2 x + 3 )`, then `check` | keys `( 3 x + 4 ) ( 2 x − 3 )`, then `check` |

**Teacher's guide.**
- Big idea (about 25 minutes): polynomials add by like terms and multiply term by term, which a rectangle of tiles
  shows; factoring runs multiplication backward, finding a rectangle's sides from its area, and the difference of two
  squares is the pattern that answers the mowing question.
- Concepts and how they're covered:
  - Terms, polynomials and degree: `terms`, `degree-guess`.
  - Adding and subtracting polynomials: `add`, `subtract-guess`, `subtract`.
  - Multiplying; FOIL; the product holds for every x: `product-area`, `product-guess`, `foil`, `any-x`.
  - Special products: `square-guess`, `square-area`, `corner-cut`.
  - Factoring: common factors, trinomials, special formulas, completely, grouping: `backwards`, `common`, `pair-guess`,
    `tiles`, `trial`, `squares-guess`, `special`, `completely`, `grouping`, `your-turn`, `your-turn-why`.
  - The mowed strip as a difference of squares: `field`, `field-guess`, `four-strips`, `resolve`.
- Examples: the 50 ft field with a 5 ft strip; 4x³ − x² + 7x − 2; 9 + 2x − x⁵ + 3x²; (x³ + 4x² − 3x + 1) ± (2x³ − x² + 5x);
  (2x + 3)(x + 4); (2x + 5)²; (x + 3)(x − 3); 5x² + 15x; x² + 8x + 15; 2x² + 7x + 3; 9x² − 16; 3x⁴ − 12x²;
  x³ + 2x² + 3x + 6; 6x² + x − 12.
- Where students go wrong:
  - Flipping only the first sign when subtracting a polynomial.
  - (A + B)² = A² + B², leaving out the middle term; (2x)² = 2x².
  - Combining unlike terms (x² + x = x³).
  - Stopping too early: 3x²(x² − 4) is not factored completely.
  - Getting the middle term's sign wrong in trial factoring; not checking by multiplying back.
- Background:
  - Multiplying a binomial by a trinomial: (2x + 1)(x² − 3x + 5) = 2x³ − 5x² + 7x + 5, by distributing 2x and then 1, or in a
    table that lines up like terms. (Our numbers; use your own.)
  - The cube formulas: (A ± B)³ = A³ ± 3A²B + 3AB² ± B³; A³ − B³ = (A − B)(A² + AB + B²); A³ + B³ = (A + B)(A² − AB + B²).
    For example, 8x³ − 27 = (2x − 3)(4x² + 6x + 9).
  - Perfect squares: x² − 10x + 25 = (x − 5)², since the middle term is −2 · x · 5.
  - Recognizing a form: (2a + 1)² − 3(2a + 1) − 10 is u² − 3u − 10 with u = 2a + 1, so it factors as (2a + 1 − 5)(2a + 1 + 2) = (2a − 4)(2a + 3) = 2(a − 2)(2a + 3).
  - Fractional exponents: x^{5/2} − 4x^{1/2} = x^{1/2}(x² − 4) = x^{1/2}(x − 2)(x + 2): take out the smallest power.
  - Mental arithmetic from the formulas: 52² − 48² = 4 · 100 = 400; 61 · 59 = 60² − 1 = 3599.
  - Al-Khwarizmi's "roots", "squares" and "numbers" are our x-terms, x²-terms and constants; his book's title gave us
    the word "algebra" (al-jabr, "restoring").

**Summary** (`src/summary.js`).
- key: `(A + B)(A − B) = A^2 − B^2`, with A + B gold and A − B pink (the rectangle's sides).
- keep: (1) "Like terms have the same power; add or subtract their numbers. A minus in front flips every sign." (2) "Multiply every term by every term, the tiles of a rectangle: (A + B)² = A² + 2AB + B²." (3) "Factoring runs it backward: common factor first, then pairs, special formulas or grouping. Check by multiplying."
- hero: the field: the outline draws; the strip fills; the inner lavender square fades; the strip splits into four
  rectangles that pull apart; "50² − 40² = 900" writes (about 2.6 s).
- strip: none.
- parts: "How much grass is cut?" `field`; "Polynomials" `terms` (still `degree-guess`); "Adding and subtracting" `add`
  (still `subtract`); "Multiplying" `product-area` (still `foil`); "Special products" `square-guess` (still
  `corner-cut`); "Factoring" `backwards` (still `tiles`); "More factoring" `trial` (still `grouping`); "Your turn"
  `your-turn` (still `your-turn-why`).
- guesses: `field-guess` (see `resolve`), `degree-guess`, `subtract-guess`, `product-guess`, `square-guess`, `pair-guess`,
  `squares-guess`, `your-turn` (`opts: { right: '(3x − 4)(2x + 3)', tried: 'another answer first' }`, see `your-turn-why`).

---

## 4. Kit additions needed

Built once, as one kit step by the kit's owner, before any Chapter 1 lesson is built (the design's "just in time, by
one owner"). Lessons use them and never fork them. Everything new lives in AP files, which the build inlines only into
lessons whose config says `"course": "ap"`, so every Geometry lesson's built page stays byte-identical (the pilot's
rule, D13).

**Reused, not rebuilt.**
- From the pilot kit: `AP.expr` (`parse`, `evaluate`, `same`, `toTex`), `AP.plot.niceStep`, `AP.answer` and its keypad,
  `AP.keepKeys`. Chapter 1 part 1 does not use `AP.plane`, `AP.curve` or `AP.pan` (no coordinate plane until 1.9).
- From the shared code: `CH10.eqs` (lines, `replace` with `key` and `extra`, `merge`, `note`, `strike`, `glyph`),
  `CH10.handle` (the three explores), `CH10.readout`, `CH10.card`, `CH8.list`, `W.options`, `E.TransformMatchingTex`,
  `Q.beat`, `QSummary`.
- One-lesson pieces stay in each lesson's `src/figures.js`: the highs table and the seven-row temperature picture (1.1),
  the unit square's swing and the nested number-type boxes (1.1); the road, cars and skid marks and the decimal-point
  hops `FIG.hops` (1.2); the field, mower and pinwheel strips, the corner-cut dissection and the algebra tiles (1.3).

**Why each piece is new.**
- The pilot's kit has a plane but no one-dimensional real line, and `NL.line` (numberline.js) neither re-spaces its
  numbers when the camera zooms (1.1 `zoom`) nor draws intervals with open, closed and infinite ends: `AP.line`.
- `CH10.eqs` moves terms between lines but draws nothing over a line: no cancel slashes, no arcs from a factor to the
  terms it multiplies, no braces counting factors. Chapter 1 needs all three in every lesson: `AP.sym`.
- Nothing draws a rectangle whose sides are sums and whose tiles are the products, with labels that fly into an equation
  and tiles that merge, resize live or slide: `AP.area` (1.1, 1.2 and 1.3).
- The pilot's checker judges value only. Chapter 1's your turns ask for a form (exact, no bars, simplest radical form,
  factored), as the design requires: `AP.form`, with `AP.poly` to read a polynomial's coefficients.
- `AP.answer` needs the form checks, a numbers-only mode, per-lesson keys and a record for the summary's guess ledger.

### 4.1 `AP.line(scene, opts)`: the real line (new file `lessons/shared/src/ap-line.js`)

- `opts`: `{ y = 0, span: [c0, c1]` (the drawn part of the line; numbers outside it are not drawn), `numbers = true`,
  `ticks = 'auto'` (or `{ every, label }` fixed), `color = '#FFFFFF'`, `numColor = '#888888'`, `size = 15` (13 on
  stages narrower than 700 px), `arrows = true`, `z = 2 }`. World units are line units: the number c sits at the world
  point `[c, y]`.
- `ticks: 'auto'`: ticks and numbers re-space every frame with `AP.plot.niceStep(cam.s, 56)`, covering the visible part
  of the span; numbers sit under the line; 0 is written; decimals print through `NL.fmt` (up to 6 places in auto mode,
  so 0.001 and 0.0001 show).
- Returns `L`:
  - `show({ runTime = 0.8 })` Anim (the line draws from 0 outward, then ticks and numbers stagger); `hide()` Anim;
    `mobs`; `x(c) -> [c, y]`; `step() -> number` (the current tick step); `region(pad = 0.6)`.
  - `point(id, c, { name = '', side = 'above', color = '#FFFFFF', r = 5, hollow = false })` → `{ c(), moveTo(c, { runTime = 1 }) Anim, show() Anim, hide() Anim, mobs }`.
    `c` may be a number or a function (followed every frame).
  - `interval(id, [a, b], { open = [false, false], color = '#FFFFFF', lift = 0.5` (world units above the line; 0 puts it
    on the line), `width = 6 })` → `iv { show({ runTime = 0.8 })` Anim (the bar grows left to right, then the end dots
    pop), `to([a, b], { open }, { runTime = 1 })` Anim, `hide()` Anim, `tex() -> KaTeX`, `mobs }`. An open end is a dot
    of radius 6 px with a black fill and a 2.5 px ring in the bar's color; a closed end is a filled dot; an end at
    ±Infinity runs to the visible edge minus 8 px and ends in an arrowhead (no dot), re-measured every frame.
  - `brace(id, a, b, { side = 'above', color = '#F0AC5F', label` (KaTeX, or `(a, b) => KaTeX`), `gap = 28` (px) `})` →
    `{ show() Anim, set(a, b), hide() Anim, mobs }`.
- Pure (Node): `AP.intervalTex([a, b], [openA, openB]) -> KaTeX`. True minus signs, `,\ ` between the ends, `\infty`;
  an infinite end is always written with a parenthesis, whatever its flag.
- Contract: every Anim's `finish` sets the exact final state, even unplayed (instant replay and rebuilds); no pointer
  events; the lesson passes every color except white and gray (the kit never picks yellow, blue, green or red).

Tests (`lessons/shared/test/ap-line.test.mjs`; Node for the pure part, the browser in the `fixture-ap` pattern):

| Check | Expect |
| --- | --- |
| `intervalTex([-1, 4], [true, false])` | `'(−1,\\ 4]'` |
| `intervalTex([2, Infinity], [false, false])` | `'[2,\\ \\infty)'` |
| `intervalTex([-Infinity, 6], [false, false])` | `'(−\\infty,\\ 6]'` |
| `intervalTex([0.5, 1], [true, true])` | `'(0.5,\\ 1)'` |
| auto ticks after the camera zooms ×10 three times toward 0 (laptop and 360 px) | neighboring tick numbers 48–130 px apart; a number reading "0.001" exists |
| an interval with `open: [true, false]` | the left dot's fill is black and its stroke the bar's color; the right dot is filled |
| an interval to `Infinity`, then the camera pans right | its arrowhead stays within 8 ± 1 px of the visible right edge |
| `iv.to([2, 4], { open: [false, true] })`, never played, `finish()` | the bar's ends at the world x of 2 and 4 within 0.5 px; dots as asked |
| a rebuild of the beat (`player.goTo` the same beat) | the same tick numbers and dots as the first build |

### 4.2 `AP.sym`: marks over equation lines (new file `lessons/shared/src/ap-sym.js`)

All three draw HUD mobs positioned from `eqs.glyph(id, frag, { nth })` every frame, so they follow a line through a
`replace`, a merge into it and the phone's narrow collapse. They take no pointer events. A mark built on a line is
removed when that line is replaced, removed or cleared (the same rule as `eqs.strike`).

- `AP.sym.cancel(eqs, id, picks, { color = '#888888', runTime = 0.6 })` → Anim. `picks`: `[[frag, nth], …]`. For each
  pick, a slash is drawn on from the lower left to the upper right of the glyph group's rect (2 px), and the glyphs dim to
  opacity 0.45. Several picks animate together (one cancel pair per call in 1.2 `quotient`).
- `AP.sym.arrow(eqs, from, to, { color = '#FFFFFF', side = 'above', bend = 0.35, label = '', labelColor = '#888888', runTime = 0.6 })`
  → `{ show() Anim, hide() Anim, mobs }`. `from`, `to`: `{ id, frag, nth = 0 }`, possibly on two different lines. A
  quadratic arc from the top center of `from`'s glyphs to the top center of `to`'s (bottom centers with
  `side: 'below'`), bulging by `bend` times its length, with an arrowhead at `to` and an optional KaTeX label at its peak
  (the F, O, I, L of 1.3 `foil`).
- `AP.sym.brace(eqs, id, [fromFrag, nthA], [toFrag, nthB], { side = 'below', color = '#8C93F5', label = '', size = 18 })`
  → `{ show() Anim, hide() Anim, label` (the `E.Label`, usable as `extra` in an `eqs.replace`) `, mobs }`. A curly brace
  from the left edge of the first glyph group to the right edge of the last, with its label centered beyond it.

Tests (`lessons/shared/test/ap-sym.test.mjs`, browser, `fixture-ap` beats):

| Check | Expect |
| --- | --- |
| `cancel` on `x` (nth 0) in `\frac{x\,x\,x}{x\,x}` | one slash whose ends are within 1 px of the glyph rect's lower-left and upper-right corners; the glyph's opacity 0.45 |
| `cancel`, then `eqs.replace` of that line | no slash left in the DOM |
| `arrow` from `12` to `x` in `12(25 + x)`, at 1093 px and after a resize to 360 px | both ends within 1 px of the glyphs' top centers each time |
| `brace` over the first three `2`s of `2 \cdot 2 \cdot 2 \cdot 2` | spans from the first glyph's left edge to the third's right edge within 1 px; label centered within 1 px |
| every Anim, never played, `finish()` in instant mode | the final state exactly (slash drawn, arrow full, brace shown) |
| any mark | `pointer-events: none` |

### 4.3 `AP.area(scene, opts)`: rectangles of tiles (new file `lessons/shared/src/ap-area.js`)

- `opts`: `{ at = [0, 0]` (the lower-left corner, world units), `across: [{ tex, len }]`, `up: [{ tex, len }]` (`len` a
  number or a function, for live sizes), `tile: (i, j) => KaTeX` (the label of the tile in across part i and up part j),
  `colors = { across: '#F0AC5F', up: '#EE8FC6', tile: '#FFFFFF', fill: 0.12 }`, `size = 20` (px; 16 on stages narrower
  than 700 px), `z = 4 }`.
- Side labels: the across parts' labels under the bottom edge, each centered on its part, in `colors.across`; the up
  parts' labels left of the left edge in `colors.up`. Tile borders white 1.5 px; tile fills white at `fill`. A tile label
  shrinks to fit its tile down to 11 px and hides below that.
- Returns `A`:
  - `show({ runTime = 1.2 })` Anim: the outline draws, then the split lines, then the side labels, then the tile labels.
  - `tile(i, j) -> { rect, label, region() }`; `side('across' | 'up', i) -> E.Label`. Labels are `E.Label`s, usable as
    `extra` sources in `eqs.replace`.
  - `merge(cells: [[i, j], …], tex, { runTime = 1 })` Anim: the borders between the cells fade, their labels fly into one
    new label `tex` at the merged region's center (1.2 `combine-area`, 1.3 `foil`).
  - `setLen({ across, up })` (instant): new lengths; tiles, borders and labels lay out again at once (1.3 `any-x`, 1.1
    `stretch` uses `len` functions instead).
  - `move(i, j, { to: [x, y], turn = 0, runTime = 1 })` Anim: a tile slides (and turns by `turn` degrees about its
    center) to a new lower-left corner (1.3 `corner-cut`).
  - `hide()` Anim; `mobs`; `region(pad = 0.5)` (labels included).
- Pure (Node): `AP.area.layout(at, across, up) -> { tiles: [[x0, y0, x1, y1] …] (row-major), width, height }`.

Tests (`lessons/shared/test/ap-area.test.mjs`):

| Check | Expect |
| --- | --- |
| `layout([0, 0], [{len: 5}, {len: 3}], [{len: 2.5}, {len: 4}])` | 4 tiles; their areas sum to 8 × 6.5 = 52 within 1e-9; tile (1, 1) is [5, 2.5, 8, 6.5] |
| `layout` with one across part and two up parts | 2 tiles stacked, sharing the edge y = first up length |
| browser: every tile label's rect inside its tile's screen rect at 1093×530 and 360×740 | yes, or hidden when under 11 px |
| `merge([[0,0],[1,0]], '8\\sqrt2')`, `finish()` | one label with that text at the merged region's center within 1 px; the shared border's opacity 0 |
| `setLen({ across: [4, 3] })` after `show` | the tiles' rects equal `layout`'s for the new lengths, within 0.5 px |
| `move(0, 1, { to: [7, 0], turn: 90 })`, `finish()` | the tile's corners at the turned, moved rectangle within 0.5 px |
| a rebuild of the beat | the same labels and rects as the first build |

### 4.4 `AP.form` and `AP.poly`: answer forms (pure, added to `lessons/shared/src/ap-expr.js`)

- `AP.poly.coeffs(ast, v = 'x', { maxDeg = 8 }) -> number[] | null`. The coefficients `[a0, a1, …]` of a polynomial in
  `v`, or `null` when the expression is not one. Method: evaluate at v = 0, 1, …, maxDeg; take Newton forward differences;
  convert to monomial coefficients; round each to the nearest integer when within 1e-9; then check the result against the
  expression at v = 0.5, −1.7 and 2.3 (agreement within 1e-9 + 1e-9·|value|), else `null`; trailing zero coefficients are
  dropped. Never throws.
- `AP.form.check(ast, name, { v = 'x' }) -> { ok: boolean, msg: string }`. `msg` is the default "right value; now …"
  text, shown in white by `AP.answer` (a lesson may override it).
  - `'exact'`: no number in the input has a decimal point. msg: "Right value; now give it exactly, without decimals."
  - `'noAbs'`: no `abs` node. msg: "Right value; now write it without the absolute value bars."
  - `'simplestRadical'`: (1) every `sqrt` whose argument is a positive integer has no square factor greater than 1;
    (2) no `sqrt` inside the denominator of a `/`; (3) no two terms of the top-level sum have the same radical part (the
    product of their `sqrt` factors, compared after (1)). msg: "Right value; now take every square out of the roots and
    combine like roots."
  - `'factored'`: after peeling a leading unary minus, the expression is a product of at least two factors, or a power
    `G^n` (n an integer ≥ 2) of a sum. Every factor is a number, or `G` or `G^n` (n an integer ≥ 2) where `G` is a
    polynomial in `v` (`AP.poly.coeffs` not `null`) with integer coefficients whose greatest common divisor is 1 (a
    monomial like `x` or `3x` counts as content 1 times a number), and, if `G` has degree 2 or 3, no rational root (the
    rational-root test on its integer coefficients). Degree-4 factors that split without rational roots are not caught
    (no Chapter 1 answer needs it). msg: "Right value; now write it as a product of factors that can't be factored further."

Tests (`lessons/shared/test/ap-expr.test.mjs`, added cases):

| Call | Expect |
| --- | --- |
| `coeffs(parse('(3x-4)(2x+3)'))` | `[-12, 1, 6]` |
| `coeffs(parse('(x+1)^3'))`, `coeffs(parse('x^2/2'))`, `coeffs(parse('7'))` | `[1, 3, 3, 1]`, `[0, 0, 0.5]`, `[7]` |
| `coeffs(parse('√x'))`, `coeffs(parse('1/x'))`, `coeffs(parse('x^9'))` | `null`, `null`, `null` (degree above 8) |
| `check('3-√5', 'noAbs')`, `check('|√5-3|', 'noAbs')` | ok, not ok |
| `check('3/4', 'exact')`, `check('0.764', 'exact')` | ok, not ok |
| `simplestRadical`: `7√3`, `√3·7`, `8√2`, `3√5/5` | all ok |
| `simplestRadical`: `√147`, `2√3+5√3`, `√12+√75`, `3/√5`, `√8` | all not ok |
| `factored`: `(3x-4)(2x+3)`, `(2x+3)(3x-4)`, `-(4-3x)(2x+3)`, `5x(x+3)`, `3x^2(x-2)(x+2)`, `(x^2+3)(x+2)`, `(x+3)^2` | all ok |
| `factored`: `6x^2+x-12`, `3x^2(x^2-4)`, `(2x-4)(2x+3)`, `(6x-8)(x+3/2)` | all not ok |

(Here `check('s', …)` is short for `check(parse('s', { vars }).ast, …)`.)

### 4.5 `AP.answer` additions (`lessons/shared/src/ap-answer.js`)

- New options, all optional, so the pilot's call is unchanged:
  - `vars = ['x']`: the variables the box accepts; `[]` makes a numbers-only answer (typing x gets the parser's own "This
    answer has no “x” in it" message).
  - `form = []`: names from `AP.form`, all required.
  - `formMsg = {}`: per-form overrides of the "right value; now …" text.
  - `keys = { drop: [], add: [] }`: keys removed from or added to the keypad (`data-key` values).
  - `id` (default the beat's id): the key of the summary ledger record below.
- **Judging order:** (1) a parse error shows the parse message in gray and judges nothing; (2) if the input is `same` as
  the answer and passes every form, ✓ and the box locks; (3) if it is `same` but fails a form, that form's message in
  white, no mark, the box stays open and Continue stays locked; (4) if it is `same` as a hint's wrong text, that hint in
  white with a red ✗; (5) otherwise the fallback with a red ✗.
- **Ledger record:** the first judged try (steps 2–5; a parse error is not a try) is recorded through the same path
  `ctx.ask` uses to fill `player.guesses()`: `'right'` if it was right, else `'tried'`. Lessons list the your turn in
  `LESSON_SUMMARY.guesses` with `opts: { right: '<answer as text>', tried: 'another answer first' }` and `right: 'right'`,
  so the shared summary needs no change.
- Tests (`lessons/shared/test/ap-answer.test.mjs`, added cases, laptop and 844×390):
  1. `vars: []`, answer `3-√5`, forms `exact`, `noAbs`: `3-√5` ✓; `√5-3` its hint and ✗; `|√5-3|` the `noAbs` message,
     no mark, Continue locked; `0.7639320225` the `exact` message; `x` the parse message.
  2. answer `7√3`, forms `exact`, `simplestRadical`: `7√3` ✓; `√147` and `2√3+5√3` the form message; `√87` its hint and ✗.
  3. answer `(3x-4)(2x+3)`, forms `exact`, `factored`: `(2x+3)(3x-4)` ✓; `6x^2+x-12` the form message;
     `(3x+4)(2x-3)` its hint and ✗; `(6x-8)(x+1.5)` the `exact` message.
  4. `keys: { drop: ['x'] }`: no `[data-key="x"]` in the keypad.
  5. Ledger: a wrong try then a right one records `'tried'`; a first right try records `'right'`.
  6. Layout at 844×390, 812×375 and 360×740 with no world figure: the prompt and a line placed by the lesson in the
     returned free area are fully visible; the keypad does not cover the Back or Continue zones.

### 4.6 Build and who uses what

- `lessons/shared/build.mjs`: `AP_SCRIPTS` becomes `['src/ap-expr.js', 'src/ap-plot.js', 'src/ap-plane.js', 'src/ap-line.js', 'src/ap-sym.js', 'src/ap-area.js', 'src/ap-answer.js']`;
  `test/build.test.mjs` expects that order. The Geometry byte-identity check of the pilot's Task 1 runs again on two
  Geometry lessons, and the pilot lesson's own tests run again (its `AP.answer` call must behave exactly as before).

| Piece | 1.1 | 1.2 | 1.3 |
| --- | --- | --- | --- |
| `AP.line` (`point`, `interval`, `brace`, auto ticks) | ✓ | ✓ (`confess`) | |
| `AP.intervalTex` | ✓ | | |
| `AP.sym.cancel` | ✓ (`subtract`) | ✓ | |
| `AP.sym.arrow` | ✓ | ✓ | ✓ |
| `AP.sym.brace` | | ✓ | |
| `AP.area` | ✓ (garden) | ✓ (`combine-area`) | ✓ |
| `AP.form` `exact` | ✓ | ✓ | ✓ |
| `AP.form` `noAbs` / `simplestRadical` / `factored` | `noAbs` | `simplestRadical` | `factored` |
| `AP.poly.coeffs` | | | ✓ (through `factored`) |
| `AP.answer` (`vars`, `form`, `keys`, ledger) | ✓ | ✓ | ✓ |

---

## 5. Decisions

- **D1 · Scope of this part.** §1 lists all twelve Chapter 1 lessons; §2 holds for all twelve; §3 plans 1.1–1.3 only.
  1.4–1.12 are planned after the pilot is approved, in this file, under these rules.
- **D2 · Never a wall of algebra.** Every rewrite is a sequence of `TransformMatchingTex` steps, one change per step,
  with the moving terms colored by role; at most three equation lines are on screen at once on any device, and a longer
  rewrite replaces its oldest line. Cancelling, distributing and counting have their own marks (`AP.sym`).
- **D3 · Chapter 1 colors.** The design's direction colors keep their meaning: gold is "across" (distances along the
  real line, the across side of an area picture) and pink is "up" (the up side). In a(b + c) the front factor is always
  pink and the sum gold, with or without a picture, so the Distributive Property and factoring always look the same.
  Exponents and root indexes are violet (periwinkle). Lavender is a second object beside the first, as in the design's
  "second function". Teal is not used in Chapter 1, because the design reserves it for the z-direction. A color never
  carries two roles in one scene.
- **D4 · 1.1's hook.** The course book's application compares two real towns' daily highs and asks which of the
  difference and its absolute value tells more. We use two made-up towns (Alder and Brook), our own week of highs, and a
  sharper question with one answer ("which day were they closest?"), whose tempting wrong pick is the most negative
  difference.
- **D5 · 1.2's hook.** The course book's skid formula s = √(30fd) is kept, because it is the application, and it is a
  standard estimate, not the book's wording. Our skids are 30 ft and 120 ft on a dry road with f = 1, which give exact
  speeds (30 and 60 mi/h); the explore adds 270 ft (90 mi/h). The road's lanes are drawn wider than real lanes, with a gray
  note.
- **D6 · 1.3's hook.** A 50 ft field with a 5 ft strip (the course book's field has letters only): 900 ft². The held
  guess's tempting 1000 counts the four corners twice, and `resolve` shows those corners.
- **D7 · Confessions.** Only 1.2 takes something back: `undo` says that a root undoes a square, √(a²) = a, which fails for
  negative a; `confess` replaces it with √(a²) = |a|, as the course book's section itself warns. 1.1 and 1.3 take nothing
  back.
- **D8 · √2 on the line (1.1 `diagonal`).** The section says irrational numbers measure lengths like a square's diagonal
  and puts √2 on its real line. The beat shows that with a unit square whose diagonal swings down to the line. It
  explains nothing about why √2 is irrational (that is in the guide).
- **D9 · Area pictures.** The course book reads the Distributive Property as an area (1.1) and the special products as
  areas of squares and rectangles (a project page in 1.3). We use the same picture for FOIL, the square of a sum, the
  sum-and-difference product, a common factor, combining like roots (1.2) and, with algebra tiles, factoring
  x² + 8x + 15. The tiles and the corner-cut dissection are our own drawings of the course book's idea, not its figures.
  **For the user to check:** algebra tiles appear only in 1.3 `tiles`; if they read as too young for this course,
  `tiles` becomes a plain area split with the same caption.
- **D10 · Properties named.** The Distributive Property gets a card; the Commutative and Associative Properties are used
  silently whenever terms reorder and are explained in 1.1's guide. Five beats on properties the class already uses
  would slow the first lesson down.
- **D11 · "Simplest radical form".** The course book calls a fraction with no root in its denominator "standard form". We
  use one name, simplest radical form, for all three conditions the 1.2 your turn checks (no square factor under a root,
  like roots combined, no root in a denominator), because "standard form" means something else in later chapters (a
  line's or a conic's equation).
- **D12 · Teasers.** 1.1's teaser is 1.2's hook (the skids) and 1.2's is 1.3's (the field). 1.4 is not planned yet, so
  1.3's teaser is our own preview built from `corner-cut`'s x² − 9. When 1.4 is planned, if its hook differs, only
  1.3's `teaser` beat changes.
- **D13 · The real line is `AP.line`, not an extended `NL.line`.** The design says the number line comes from
  numberline.js, extended. But numberline.js is inlined into every Geometry lesson, and the pilot requires Geometry's
  built pages to stay byte-identical, so Chapter 1's real line is a new AP file reusing `NL.fmt` and the plane's
  re-spacing. **For the user to check:** the departure from the design's wording.
- **D14 · Your turns and their forms.** 1.1: |√5 − 3| without bars, `exact` and `noAbs`. 1.2: √12 + √75, `exact` and
  `simplestRadical`. 1.3: factor 6x² + x − 12, `exact` and `factored`. Each tempting wrong answer has a hint and its own
  `your-turn-why` beat; a right value in the wrong form gets the white "right value; now …" message and no ✗, as the design
  requires.
- **D15 · Typed answers in the summary.** The your turn is listed in `LESSON_SUMMARY.guesses` with the two options
  `right` and `tried`, filled by `AP.answer`'s ledger record (§4.5), so `summary.js` needs no change for typed answers.
- **D16 · Explores.** One per lesson, each a single `CH10.handle` on a track: 1.1 `stretch` and 1.3 `any-x` show an
  identity holding for every value; 1.2 `skid-slide` shows the square-root pattern before `resolve` proves it.
- **D17 · Quotes.** Three new entries for `lessons/shared/quotes.json`, none a repeat of a quote in either course:
  Kronecker (1.1), marked `attributed: true` because his words come to us through Weber; Archimedes's opening of the
  Sand-Reckoner in Heath's 1897 translation (1.2); al-Khwarizmi's "three kinds" sentence in Rosen's 1831 translation
  (1.3). Newton's 1676 letter introducing negative and fractional exponents was considered for 1.2 and not used, because
  the wording of an English translation could not be confirmed; and its exponents cannot be typeset in the quote beat,
  which is plain text.
- **D18 · Real figures in 1.2's scientific notation.** The course book's star and particle are replaced by Sirius (about
  8.6 light-years, 8.1 × 10¹³ km) and an electron (9.11 × 10⁻²⁸ g): both real values, rounded as shown.
- **D19 · Decimals that stop.** The course book treats a stopping decimal as one that repeats zeros. On screen we say
  "stops or repeats", which is clearer to a student; the guide mentions 0.5 = 0.5000….
- **D20 · Left out.** Each lesson's *From the course book* lists what goes to the guide instead of a beat: chiefly the
  fraction rules and least common denominator (1.1), computing in scientific notation, roots of variables and higher-index
  rationalizing (1.2), and the cube formulas, longer products and fractional-exponent factoring (1.3). They are worked in
  the guides with our own numbers.
- **D21 · Length.** 1 + 31, 1 + 33 and 1 + 29 beats; about 20, 25 and 25 minutes. 1.2 is the longest, like Geometry's
  17.4, because the section covers both exponents and radicals; splitting it would break the one-lesson-per-section rule.
- **D22 · One variable.** Every typed answer in 1.1–1.3 is a number or an expression in x, so `AP.expr.same` with one
  variable is enough; several variables wait for the first lesson that needs them.
