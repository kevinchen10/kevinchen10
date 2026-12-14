# AP Microeconomics, Unit 3 lessons: plan, part 1 (shared rules, the pilot lesson 4, the kit, quotes)

Date: 2026-12-14. Status: plan for the build lanes, part 1 of 3. It fixes the rules every Unit 3 lesson shares, plans the
pilot (lesson 4, *Firm Costs*) in full, fixes the interface of the economics graph kit for the whole unit, proposes all
nine opening quotes, and lists every "Not in the book" item and every decision. Part 2 (lessons 1–3) and part 3
(lessons 5–9) are written later, in files of their own, and must obey this part's §2 and §4 unless a decision in §7
changes a rule for every lesson at once.

Binding inputs: the owner's process doc ("How QuantL lessons are built"), the approved course design
(`2026-12-14-ap-microeconomics-course-design.md`), whose color table, notation, kit description, answer kinds, "already
taught" rule and owner decisions are fixed; the Algebra 2 & Precalculus Chapter 1 plan for this plan's shape; and
`lessons/shared/LESSON_TEMPLATE.md` for the engine. The source is called "the course book" everywhere. It is never named,
quoted, or cited by module, page, table, figure or exercise number. This plan points into each lesson's brief only as
"brief line N" (line numbers of that lesson's brief, as `cat -n` prints them).

## 1. Scope

Unit 3 of AP Microeconomics: production, cost, and the perfect competition model. One lesson per course-book module,
in the book's order. Titles are the modules' headings.

| # | Folder (`lessons/…`) | Page title | Beats (quote + designed) | Planned in |
| --- | --- | --- | --- | --- |
| 1 | `micro-03-1-defining-profit` | Defining Profit | — | part 2 |
| 2 | `micro-03-2-profit-maximization` | Profit Maximization | — | part 2 |
| 3 | `micro-03-3-the-production-function` | The Production Function | — | part 2 |
| 4 | `micro-03-4-firm-costs` | Firm Costs | 1 + 41 | **here (§3), the pilot** |
| 5 | `micro-03-5-long-run-costs-and-economies-of-scale` | Long-Run Costs and Economies of Scale | — | part 3 |
| 6 | `micro-03-6-introduction-to-market-structure` | Introduction to Market Structure | — | part 3 |
| 7 | `micro-03-7-introduction-to-perfect-competition` | Introduction to Perfect Competition | — | part 3 |
| 8 | `micro-03-8-graphing-perfect-competition` | Graphing Perfect Competition | — | part 3 |
| 9 | `micro-03-9-long-run-outcomes-in-perfect-competition` | Long-Run Outcomes in Perfect Competition | — | part 3 |

What part 1 covers: §2 the shared rules; §3 lesson 4 in full (examples traced to brief lines, every beat, every guess
and drag with its checker actions and feedback, the your turn, colors, world coordinates, habits, guide, summary); §4 the
kit `MICRO` for all nine lessons, marked by when each piece is built; §5 the nine quotes; §6 "Not in the book" for the
whole unit; §7 decisions.

Out of scope: code; commits; lessons 1–3 and 5–9 beyond what the kit and the quotes need; the course's place on the site
(the design leaves it to the owner); the small `taught.mjs` and `lint.mjs` edits, which the design already specifies.

---

## 2. Rules every Unit 3 lesson shares

These hold for all nine lessons. Parts 2 and 3 follow them; a part that needs a different rule for one lesson says so in
its own decisions and gives the reason.

### 2.1 Structure

- **Beat 1 is `root.Q.beat()`**, the shared opening quote from `lessons/shared/quotes.json` under the folder name (§5).
  Beat numbers in the plans start at 2 and are the step numbers the teacher's guide prints. The first designed beat resets
  the lesson's state object `S` and starts on a black stage.
- **Order of the story** (the process doc's 3Blue1Brown shape): the module's own everyday **HOOK**, posed as a question
  and held; a guess before every reveal (the yellow pick stays beside the blue truth); the picture or the numbers first,
  the name after; one idea per caption; a reason after every rule or reveal; a **CONFESSION** ("I have to confess") only
  where the lesson takes back something it drew, said or skipped; exactly one **YOUR TURN** from the module's own review
  questions or the unit-opening section's review problems, whose tempting wrong answer gets its own explanation beat
  (`your-turn-why`); **HOOK RESOLVED**; a **TAKEAWAY** beat (second to last); a one-line **TEASER** for the next lesson
  (lesson 9's points to the next AP unit). No title cards or section headings inside a lesson; the page title is the
  module's heading only.
- **Guides.** Every beat carries `guide { learn, teach, ask, answer }`. The plans give *Screen*, *Learn* and *Teach* for
  every beat, and *Ask*/*Answer* for every guess, drag and your turn. For narration beats the builder writes *Ask* (the
  question the caption answers) and *Answer* (what the beat shows, with its reason) from *Learn*, as Geometry's
  Chapters 4–17 did.
- **Guess beats** set their after-reveal caption with `ctx.say(learn, teach)`; *After* gives one caption per choice whose
  reason differs, the right one first.
- **Held guesses** (the hook): the pick lives in `S` and `ctx.store`; `ctx.ask` returns it on a rebuild; the judging beat
  (`resolve`) rebuilds the widget, calls `setDraft(saved)`, `lock()`, then `reveal(...)`. At the held beat the yellow pick
  stays in its box, nothing is revealed, and the after-caption says the guess is saved.
- **Explore beats** lock Continue until their *Done* rule holds (`ctx.explore({ done })`), show what is left in a gray
  counter, and on a rebuild restore the explored state from `ctx.store` (`setDraft(saved)`, then `lock()`).
- **Files per lesson:** `lesson.config.json`, `src/figures.js` (`window.FIG`: the lesson's colors `K` taken from
  `MICRO.COLORS`, world boxes `W`, one-lesson drawings), `src/lesson.js`, `src/guide.js` (`window.GUIDE_SUMMARY`),
  `src/summary.js` (`window.LESSON_SUMMARY`), `src/summary-thumbs.js` (generated), `check.config.mjs`,
  `test/lesson.test.mjs`, `test/guide.test.mjs`, `test/numbers.test.mjs` (pins every number the lesson shows, through
  the kit's pure helpers in Node), `.gitignore`. `lesson.config.json`:
  `{ "title": "<module heading>", "scripts": ["../shared/src/micro.js", "src/figures.js", "src/lesson.js", "src/summary.js", "src/summary-thumbs.js"], "guide": { "scripts": ["../shared/src/micro.js", "src/figures.js", "src/lesson.js", "src/guide.js"] } }`.
  No `"course"` key (the design's approach 1); the kit is listed first in both lists, as Chapter 15 and 16 lessons list
  their chapter files.
- **End-of-lesson summary** (shared `summary.js`): each lesson's plan gives `key`, `keep` (2–4 lines), `hero` (a 2–3 s
  drawing), optional `strip`, `parts` (4–8 cards in lesson order, the first at beat 2) and `guesses` (every pick, drag and
  the your turn, with `see` for held guesses and the your turn). `QSummary.validate(LESSON_SUMMARY, beats)` returns `[]`.

### 2.2 Notation and names

- **Letters:** quantity of output `Q`, quantity of labor `L`, price `P`. Abbreviations as the AP exam writes them: TR, TC,
  FC, VC, ATC, AVC, AFC, MC, MR, MP (MPL where labor must be named), TP. Each is spelled out in words the first time it
  appears in a lesson, in the caption under the figure (not only in the narration), e.g. "Marginal cost, MC, is …".
  After that the abbreviation alone. In KaTeX they are upright: `\mathrm{ATC}`; the builder defines a helper so that
  `ctx.tint` patterns match whole tokens (`'\\mathrm{ATC}'` tints ATC but not AT or TC).
- **Change:** Δ, introduced in words the first time a lesson uses it ("Δ, the Greek letter delta, means *change in*"):
  `\mathrm{MC} = \dfrac{\Delta \mathrm{TC}}{\Delta Q}`.
- **Money:** `$` on every dollar amount on screen and in captions. Whole dollars have no cents ($400, $1,308); a value
  with cents has two decimals ($81.60, $10.53). In a table column, if any value has cents, every value in that column
  shows two decimals ($120.00), as `MICRO.fmt` does (§4.2). Thousands take a comma. Negative amounts take a true minus
  (−$14). "About" or ≈ for a rounded value the first time it appears in a beat.
- **Units in words** in captions ("bushels", "cases of salsa a day", "workers"); on axes as the axis title in words
  ("Quantity of salsa (cases)", "Cost per case ($)"), never a bare letter. Tick labels are numbers only.
- **"Per":** "per case", "a case", "each case"; never a slash in a caption ("$75 a case", not "$75/case"). Slashes appear
  only in formulas (`TC/Q`) and in table headers.
- **Midpoints:** a marginal value (MC, MP, MR) belongs to the step between two quantities and is plotted halfway between
  them, as the course book plots it. Captions say "the 8th case adds $180" or "going from 7 to 8 cases", never "MC at 8".
  On a smooth curve, a readout at a whole quantity reads the curve there ("MC is $72 where the cursor is").
- **Names given on screen** keep one wording in every lesson. Part 1 fixes these (parts 2 and 3 add theirs):

| Name (caption and screen) | Where it is named | Card text (our words) |
| --- | --- | --- |
| production function | 4 (recall; lesson 3 names it properly) | — |
| diminishing returns | 4 (recall; lesson 3 names it properly) | — |
| fixed cost, FC; variable cost, VC; total cost, TC | 4 | — |
| total cost curve | 4 | — |
| marginal cost, MC | 4 (recalled from lesson 2's "marginal") | — |
| average total cost, ATC (the guide adds: often just "average cost") | 4 | — |
| average fixed cost, AFC; average variable cost, AVC | 4 | — |
| U-shaped; minimum-cost output | 4 | — |
| the spreading effect; the diminishing returns effect | 4 | — |
| specialization | 4 | — |
| MC and ATC | 4 (`rule-card`) | At the minimum-cost output, $\mathrm{MC} = \mathrm{ATC}$. Below it, MC is under ATC and ATC falls; above it, MC is over ATC and ATC rises. So MC crosses ATC from below, at the bottom of the U. |

### 2.3 Colors

Fixed roles (the process doc and the course design): background `#000000`; text and line art `#FFFFFF`; gray `#888888`
for axes, grids, tick labels, notes, counters and anything struck out; the learner's guess yellow `#FFFF00`; the revealed
truth blue `#58C4DD`; right green `#83c167` and wrong red `#fc6255` only on ✓ and ✗.

**Course quantities** (the design's table; the same in all nine lessons; `MICRO.COLORS` holds them, §4.1):

| What | Color | `MICRO.COLORS` key |
| --- | --- | --- |
| Axes, grid, tick labels | gray `#888888` | `axis` |
| A guess (a dragged line, a tapped point, a picked answer) | yellow `#FFFF00` | `guess` |
| The true value revealed after a guess | blue `#58C4DD` | `truth` |
| Marginal cost MC; marginal product MP (its mirror image) | gold `#F0AC5F` | `mc`, `mp` |
| Total cost TC and average total cost ATC | teal `#5CD0B3` | `tc`, `atc` |
| Variable cost VC and average variable cost AVC | lavender `#C08CE8` | `vc`, `avc` |
| Fixed cost FC and average fixed cost AFC | periwinkle `#8C93F5` (captions say "violet") | `fc`, `afc` |
| Price, marginal revenue, the firm's demand line (P = MR = D), total revenue TR | pink `#EE8FC6` | `p`, `mr`, `d`, `tr` |
| The profit or loss rectangle | white, fill opacity 0.15, outlined 1.5 px, labeled "profit" or "loss" | `rect` |
| Right / wrong, and nothing else | green `#83c167` / red `#fc6255` | (never in `MICRO.COLORS`) |

Proposed for parts 2 and 3 (D14; they confirm or change it in their own decisions): total product TP white (it is an
output quantity, like Q); the market (industry) supply curve gold, because it is the sum of the firms' MC curves; the
market demand curve white.

Rules that follow:
- A total and its average share a color; the total sits in the totals panel, the average in the per-unit panel (§2.6).
- In a formula a symbol takes its curve's color (`ATC = TC/Q`: ATC and TC teal); at most three tinted symbols in a
  caption (`ctx.tint`), whole tokens only.
- Workers, bushels, cases and other plain counts are white. Table cells take their column's color; table headers are
  white with the abbreviation tinted.
- A color may carry a second quantity only in a scene where its first one is absent, and each lesson's color table lists
  every such case (lesson 4: the GPA scene, §3).
- Yellow and blue appear only in guess widgets and their reveals. The kit never picks green or red.

### 2.4 Judging

The design's three answer kinds; **no typed answers in Unit 3**.
- **pick** (`W.options`, `[data-opt="<id>"]`): choices, including numbers whose wrong options are the classic mistakes.
  Option texts may be KaTeX (`tex: true`).
- **sort** (`W.sorter`, `[data-card]`, `[data-bin]`): 2 or 3 bins, the engine's limit. A sort with four outcomes is two
  sorts (D15).
- **drag**, judged within a stated tolerance:
  - the quantity cursor in guess mode (`MICRO.cursor(…, { guess: true })`, §4.6): right when the released quantity is
    within the beat's tolerance of the truth, which the plan states in data units (lesson 4: ±0.5 unit);
  - the price line in guess mode (`MICRO.priceLine(…, { guess: true })`, §4.7): right within a stated dollar tolerance;
  - a tapped point (`CH8.pointGuess`) on a panel: right within a tolerance in world units (lesson 4: 0.6).
- Every guess is a real tap or drag; Continue stays locked until the learner commits. After a reveal the truth is blue,
  the learner's pick stays yellow, and a green ✓ marks a right pick. A red ✗ appears **only on the your turn**
  (`markWrong: true`). Held guesses are judged in `resolve` with ✓ when right and no ✗.
- Readouts (`CH10.readout`, the cursor's readout) are measurements, never verdicts: no green, no red.

### 2.5 Text budgets

- Learn captions, after-captions included: at most 2 lines at 1093 px and 3 at 360 px, so **at most about 150
  characters** (KaTeX counted as rendered). The builder runs the caption-fit tests and splits a beat rather than cut a
  reason.
- Teach directions: one line at 1093 px (at most two on phones), **at most 55 characters**, a direction or a neutral
  label only.
- Option texts at most 40 characters; `CH10.card` names at most 48 characters, texts at most 240; table headers at most
  14 characters as rendered; table cells at most 10.
- Directions name the object and the action, and describe a control by its look: "Tap one of the three boxes below",
  "Drag the white dot along the quantity axis", "Drag the yellow line to the lowest point of AVC", "Tap where MC will cross
  ATC". Never "tap your answer". Never "upper", "lower", "left" or "right" graph: the two panels sit side by side on
  laptops and stacked on phones, so a direction names a panel by what it shows ("the cost-per-case graph").
- Captions in this plan are written in Unicode for reading; the builder writes formulas in KaTeX.

### 2.6 Layout and devices

- **Screens:** laptop125 1093×530 and laptop150 1280×630 (Windows, mouse, wheel, keyboard), phone 390×844 and phone360
  360×740 (touch), both modes, no horizontal scroll at any size. **Learn asks upright phones to turn sideways**; the
  sideways check (`--vp=phoneSide,phoneSideMini`) walks the lesson on phones held sideways. Teach runs upright too, so
  every beat still fits 360×740.
- **Insets.** HUD widgets (`W.options`, `W.sorter`, `CH10.eqs`, `CH10.readout`, `CH10.card`, `CH8.list`, `MICRO.table`,
  the cursor's readout) return insets; every beat frames its world figure with them (`ctx.frame(region, { insets })`) and
  on phones keeps 18 px clear of the Back and Continue zones.
- **Economic axes are data-scaled** (§4.3): the engine's camera has one scale for x and y, so each axes object maps data
  (quantity, dollars) into a fixed world box. The plot area of a single axes, and of the **per-unit panel** of a two-panel
  figure, is always the world box **(0, 0)–(10, 6)**. This holds on every screen, so `check.config.mjs` uses
  `[[0, 0], [10, 6]]` as the figure box and world coordinates for drags in that panel on every screen.
- **Two panels** (`MICRO.panels`, §4.4): totals (TC, VC, FC, TR, TP) in one panel, per-unit values (ATC, AVC, AFC, MC, MR,
  P, MP) in the other, the same quantity window in both. `layout: 'auto'` puts them **side by side** (totals left at
  world (−12.4, 0)–(−2.4, 6), per-unit right at (0, 0)–(10, 6)) when the free stage area is wider than it is tall (both
  laptops, sideways phones), and **stacked** (totals above at (0, 7.6)–(10, 13.6), per-unit below at (0, 0)–(10, 6), one
  shared quantity axis) when it is taller than wide (upright phones). A quantity cursor draws its line in both panels at
  the same Q either way (D3).
- **Tables** (`MICRO.table`, §4.5) show at most 4 rows at once on laptops and 3 on phones, never more than 5 columns on a
  laptop or 3 on a stage narrower than 700 px (`narrowCols`), and never sit on stage beside two panels: a beat with two
  panels and a table shows the table as a 2-row strip at the top or hides it.
- **Equations.** `CH10.eqs` sits beside the figure on stages at least 700 px wide and above it on narrower ones (at most
  3 lines at once on any device; older lines fade). A beat with no world figure places its lines in the upper middle.
- **Takeaway** lists are `CH8.list`; definition and rule cards are `CH10.card`.
- `check.config.mjs` `figure` is the beat's world box while a world figure is on stage, else `null`.

### 2.7 Drawings and words

- **Every cost curve comes from one schedule** (`MICRO.costs`, §4.2) and is drawn by the kit; no lesson hand-draws a
  cost, product, revenue or supply curve. So MC meets ATC and AVC at their lowest points, ATC − AVC = AFC, and the profit
  rectangle's height is P − ATC, by construction.
- **Numbers before shapes.** Every curve is first a table (a few rows at a time), then its rows drop onto the graph as
  points, then the curve is drawn through them. Marginal values are gold arrows between rows that drop to midpoints.
- Line art is ours: stroke-only, white, 2 px, drawn on with `Create`, staggered with `LaggedStart`, quintic easing;
  regions fill (0.15) after their outline is drawn. Curves 3 px in their quantity's color, drawn left to right. Points
  are dots of radius 5 px; named points (A–I, M) have white names.
- **Sketches** of the book's scenes (a field with workers, a salsa kitchen's tasks, a pie stand) are simple and ours:
  outlines, a few labeled tags, no people's faces. The book's photographs and cartoons are never redrawn.
- **Moving equations:** each rewrite is one `CH10.eqs.replace` (`TransformMatchingTex`, 1–1.4 s) per beat, only when
  about three symbols change.
- No new economics beyond the module: each lesson teaches what its module teaches, in its order, and sends what it
  leaves out to the guide.
- The course book, its authors, title, publisher, module, page, table, figure and exercise numbers never appear on
  screen, in the guide, in file names, test names or code comments. Beat sources are described by kind ("the module's
  salsa cost table", "the module's review question about a pie stand"). The book's company and character names are not
  used (D2): the lessons say "a wheat farm", "a small salsa maker", "a roadside pie stand".
- Never 7 or more words in a row shared with the brief (lint checks it with `--brief`). Every sentence is new.
- US spelling everywhere a person reads (color, gray, center, labor, specialize).

### 2.8 What counts as already taught

- A lesson may use, without explaining, **everyday ideas** (money, prices, a business, hiring, wages, rent, an average
  of grades, cost per item = total ÷ number of items) and **high-school algebra** that AP students have (reading a graph,
  slope as rise over run, a table of values, percent), and **the earlier lessons of this course** (by idea, never by
  lesson number).
- An idea from **AP Units 1–2** that the book takes as known (opportunity cost, "marginal", a supply curve, a demand
  curve, market equilibrium, "perfectly elastic") gets **one show-and-explain beat** the first time a lesson uses it: on
  screen first, in everyday words, then named. One beat, not a review. Each plan lists its own under "Decisions".
  Expected first uses (parts 2–3 confirm): opportunity cost (1), marginal (2), supply curve (7), demand curve and market
  equilibrium (7), "perfectly elastic" (7, or avoided).
- **The pilot is built before lessons 1–3 exist.** Lesson 4 still assumes them (it is lesson 4 of the course), but
  wherever it leans on one of their ideas it recalls the idea on screen in a phrase, and the owner's decision gives the
  production function one show-and-explain beat. Lesson 4's list is in D7.
- Before a lesson is built, `taught.mjs` (with its `micro-` edit) lists the earlier Unit 3 lessons' terms; anything not on
  it and not in the lists above is shown and explained before it is used.

### 2.9 How each lesson's plan is written

- **From the course book:** each example in our words, traced to brief lines, with the numbers we changed; tables rebuilt
  from the text (the briefs' tables come out of order), saying where; what goes to the guide instead.
- **Arc:** hook and where it is resolved; confession (or none); your turn and its tempting wrong answer; takeaway;
  teaser.
- **Numbers:** every table the lesson shows, with its arithmetic.
- **Colors** (the lesson's quantities, and any second use of a color) and **World** (axes windows, world boxes, the
  coordinates the checker needs).
- **Habits:** (a) need → idea → do; (b) the tint list; (c) every moving equation; (d) every live or dragged figure and
  its claim.
- **Beats:** number, id, kind (scene, reveal, guess, explore, your turn) and marker; *Source*; *Screen*; *Do*, *Check*
  and *After* for guesses; *Do*, *Done* and *After* for explores; *Learn*; *Teach*; *Ask*/*Answer* for guesses.
- **Interactions** table for `check.config.mjs`; **Teacher's guide**; **Summary** data.
- Checker selectors: `W.options` `[data-opt="<id>"]`; the cursor handle `h.drag([x0, y0], [x1, y1])` in world
  coordinates of the per-unit panel (or `h.dragSel('[data-handle="<id>"]', '[data-spot="<spot id>"]')`); point taps
  `h.tapWorld([x, y])`.

---

## 3. Lesson 4 (the pilot): `micro-03-4-firm-costs`, *Firm Costs*

**Folder** `lessons/micro-03-4-firm-costs/`; **page title** "Firm Costs"; **quote** §5 (`micro-03-4-firm-costs`).
1 + 41 beats, about 28 minutes. The longest lesson of the unit, because the module defines seven measures (FC, VC, TC,
MC, ATC, AFC, AVC) and the relationships among them (D17).

### 3.1 From the course book

Every example is the module's own; numbers are the book's unless a line says otherwise. The book's company and character
names are not used (D2).

- **The wheat farm turns its production table into costs** (brief lines 33–39). The farm from the production lesson, 10
  acres of fixed land, hires workers; to think about profit it must turn "workers → bushels" into "bushels → cost". Used as
  the HOOK (`farm`, `hook-guess`) and in `production` … `per-bushel`, and in `resolve`.
- **The land is a $400 cost whatever the output** (brief lines 40–47): rented or owned, the farm gives up $400 for it, so
  it is a fixed cost. Used in `fixed-cost`. The owned-land (opportunity cost) point goes to the guide's background
  (D7).
- **Each worker costs $200** (brief lines 48–51), so wages are a variable cost; TC = FC + VC (brief lines 51–57). Used in
  `variable-cost`, `tc-guess`.
- **The farm's total-cost table and curve, points A–I** (brief lines 61–76, the table at brief lines 141–237, the
  figure's caption at brief lines 86–99). Table rebuilt (§3.3). Used in `tc-guess`, `tc-curve`.
- **The total cost curve gets steeper, the mirror of the flattening production curve** (brief lines 77, 245–249,
  527–530). Used in `steeper-guess`, `per-bushel`. The per-bushel cost of each step ($200 ÷ the extra bushels) is the
  slope of the book's curve, measured (§6, item 2).
- **The farm's production table** (workers 0–8 → 0, 19, 36, 51, 64, 75, 84, 91, 96 bushels; extra bushels 19, 17, 15, 13,
  11, 9, 7, 5), which this module takes from the production lesson (brief lines 61–63 point to it; the numbers are in the
  table at brief lines 158–207). Used in `production`, `fewer-bushels`: the owner's one show-and-explain beat for the
  production function, plus one recall beat for diminishing returns (D7).
- **The salsa maker's cost table**: fixed cost $108 a day, the daily rent of its food-preparation equipment (brief lines
  267–268, 481–482); output in whole cases a day; VC, TC and MC for 0–10 cases (brief lines 270–386). Table rebuilt
  (§3.3). Used from `salsa` to `mc-atc-explore`.
- **Marginal cost: how much one more unit adds to total cost; MC = ΔTC/ΔQ; it is the slope of TC; it is plotted
  halfway between quantities** (brief lines 260–266, 486–508; the book's two-panel figure of TC and MC, brief lines
  394–479, with the callouts "the 2nd case adds $36" and "the 8th case adds $180"). Used in `mc-define`, `mc-guess`,
  `mc-formula`, `mid-guess`, `mc-curve`, `mc-slope`.
- **Why MC slopes up: diminishing returns** (brief lines 524–531). Used in `mc-slope`.
- **Average total cost, ATC = TC/Q; at 4 cases $300 ÷ 4 = $75** (brief lines 533–552, 687). The averages table (brief
  lines 553–679). Used in `per-case-need`, `atc-define`, `atc-guess`.
- **The U shape; M at 3 cases, $72, the minimum-cost output** (brief lines 687–705, 878–887). Used in `atc-curve`.
- **AFC = FC/Q ($108 ÷ 4 = $27) and AVC = VC/Q ($192 ÷ 4 = $48); AFC falls, AVC rises** (brief lines 747–791). Used in
  `afc`, `avc`, `sum`.
- **Two opposing effects of more output on ATC: spreading (AFC falls) and diminishing returns (AVC rises)** (brief lines 792–804). Used in `two-effects`.
- **The family of curves: MC, ATC, AVC, AFC on one graph; MC crosses ATC at M** (brief lines 805–828, 958–964). Used in
  `gap-explore`, `cross-guess`.
- **The three rules at the minimum-cost output** (brief lines 888–895) **and the grade-point-average comparison, with
  its "low MC pulls ATC down, high MC pushes it up" figure** (brief lines 896–899, 905–946, 966–980). Used in
  `gpa-guess` (numbers changed: an average of 3.4 and a new grade of 3.0), `averaging` (with the salsa numbers in place
  of the figure's unlabeled points), `mc-atc-explore`, `rule-card`.
- **Realistic curves: MC first falls (workers specialize: choosing and preparing ingredients, mixing, bottling,
  labeling, packing), then rises; AVC is U-shaped; MC still passes through the bottom of ATC** (brief lines 982–994,
  1000–1027, 1134–1139). Used in `confess`, `specialize`, `real-curves`, `avc-low-drag`, with the measured schedule of §3.3
  (owner-approved approach; §6, item 1).
- **The module's review question about a roadside pie stand**: $9 a day in rent; the 1st pie costs $1.00 to make and
  each later pie 50% more than the one before; find the minimum-cost output (brief lines 1039–1058). Used as the YOUR
  TURN, numbers unchanged.
- **The next module's opening**: the salsa maker weighs more equipment, fixed cost $216 instead of $108, with lower
  variable cost (next lesson's brief, lines 18–24 and 28–39). Used in `teaser`.
- **Left out, to the guide:** the owned-land opportunity cost; the hint that variable cost is the sum of the marginal
  costs so far (brief lines 1046–1048, used in the your turn's explanation in the guide); the multiple-choice items
  (brief lines 1061–1124) and the free-response tables (brief lines 1141–1213) as teacher material; the note that a
  smoothed graph only approximates the crossing (brief lines 1210–1213).

### 3.2 Arc

- **Hook:** the wheat farm pays $400 for its land and $200 a worker. As it grows more wheat, what happens to its cost per
  bushel? (`farm`, `hook-guess`; held). **Resolved** in `resolve` (beat 40): the farm's average cost per bushel falls
  from $31.58 to $18.67 at 75 bushels, then rises to $20.83: down at first, then up, for the two reasons the salsa maker
  showed (spreading, then diminishing returns). The farm's own MC per bushel crosses it at that lowest point.
- **Confession** (`confess`, beat 34): the lesson's MC has risen from the very first case, and its AVC has had no lowest
  point. The book itself takes this back for real firms (brief lines 982–987); the lesson takes back its own claim that
  MC rises with output from the start (said in `mc-slope`).
- **Your turn** (`your-turn`, beat 38): the pie stand's minimum-cost output. Right: 4 pies. **Tempting wrong answer: 5
  pies**, the first pie whose own cost ($5.06) is above the average so far ($4.28), so it looks like "where MC crosses
  ATC". Explained in `your-turn-why` (beat 39): that pie raises the average to $4.44, so the U bottoms out at 4.
- **Takeaway** (beat 41); **teaser** (beat 42): next, the salsa maker can rent more equipment ($216 a day instead of
  $108) and spend less on workers: when is that worth it?

### 3.3 Numbers (every table the lesson shows, with its arithmetic)

**The wheat farm.** Rebuilt from brief lines 141–237, where the columns come out one after another (points A–I, then
workers 0–8, then bushels, then VC, FC and TC in blocks), and checked against brief lines 73–76 (A: 0 workers, 0 bushels,
$400; B: 1 worker, 19 bushels, $600) and the production lesson's table. VC = $200 × L; FC = $400; TC = FC + VC. The
last two columns are our measurements (§6, item 2): the cost of each extra bushel in a step is $200 ÷ (the step's extra
bushels), and the average cost per bushel is TC ÷ Q.

| Point | Workers L | Bushels Q | Extra bushels | VC = 200·L | FC | TC = FC + VC | $ per extra bushel (200 ÷ extra) | TC ÷ Q |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| A | 0 | 0 | — | $0 | $400 | $400 | — | — |
| B | 1 | 19 | 19 | $200 | $400 | $600 | 200/19 = $10.53 | 600/19 = $31.58 |
| C | 2 | 36 | 17 | $400 | $400 | $800 | 200/17 = $11.76 | 800/36 = $22.22 |
| D | 3 | 51 | 15 | $600 | $400 | $1,000 | 200/15 = $13.33 | 1000/51 = $19.61 |
| E | 4 | 64 | 13 | $800 | $400 | $1,200 | 200/13 = $15.38 | 1200/64 = $18.75 |
| F | 5 | 75 | 11 | $1,000 | $400 | $1,400 | 200/11 = $18.18 | 1400/75 = $18.67 |
| G | 6 | 84 | 9 | $1,200 | $400 | $1,600 | 200/9 = $22.22 | 1600/84 = $19.05 |
| H | 7 | 91 | 7 | $1,400 | $400 | $1,800 | 200/7 = $28.57 | 1800/91 = $19.78 |
| I | 8 | 96 | 5 | $1,600 | $400 | $2,000 | 200/5 = $40.00 | 2000/96 = $20.83 |

Checks: extra bushels 19 + 17 + 15 + 13 + 11 + 9 + 7 + 5 = 96 ✓. The average per bushel is lowest at F (75 bushels,
$18.67): the step into F costs $18.18 a bushel, below E's average $18.75, so the average falls (to $18.67); the step out
of F costs $22.22, above $18.67, so it rises (to $19.05) ✓. The per-bushel extra costs are plotted at the midpoints of
the steps in bushels: 9.5, 27.5, 43.5, 57.5, 69.5, 79.5, 87.5, 93.5.

**The salsa maker** (rebuilt from brief lines 270–386: rows come out as Q, FC, VC, TC in order, but the MC column is
garbled into "$12 0036 0060 0084 108 …"; its values are rebuilt as TC differences; the averages from brief lines
553–679, which are clean). All costs per day. The book's VC is 12·Q² exactly (12, 48, 108, …), which is why its MC is a
straight line and its AVC rises from the start.

| Q (cases) | FC | VC | TC = FC + VC | MC of the step into Q (TC − previous TC) | AFC = 108/Q | AVC = VC/Q | ATC = TC/Q |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | $108 | $0 | $108 | — | — | — | — |
| 1 | $108 | $12 | $120 | 120 − 108 = $12 | $108.00 | 12/1 = $12.00 | 120/1 = $120.00 |
| 2 | $108 | $48 | $156 | 156 − 120 = $36 | $54.00 | 48/2 = $24.00 | 156/2 = $78.00 |
| 3 | $108 | $108 | $216 | 216 − 156 = $60 | $36.00 | 108/3 = $36.00 | 216/3 = $72.00 |
| 4 | $108 | $192 | $300 | 300 − 216 = $84 | $27.00 | 192/4 = $48.00 | 300/4 = $75.00 |
| 5 | $108 | $300 | $408 | 408 − 300 = $108 | $21.60 | 300/5 = $60.00 | 408/5 = $81.60 |
| 6 | $108 | $432 | $540 | 540 − 408 = $132 | $18.00 | 432/6 = $72.00 | 540/6 = $90.00 |
| 7 | $108 | $588 | $696 | 696 − 540 = $156 | $15.43 | 588/7 = $84.00 | 696/7 = $99.43 |
| 8 | $108 | $768 | $876 | 876 − 696 = $180 | $13.50 | 768/8 = $96.00 | 876/8 = $109.50 |
| 9 | $108 | $972 | $1,080 | 1080 − 876 = $204 | $12.00 | 972/9 = $108.00 | 1080/9 = $120.00 |
| 10 | $108 | $1,200 | $1,308 | 1308 − 1080 = $228 | $10.80 | 1200/10 = $120.00 | 1308/10 = $130.80 |

Checks: AFC + AVC = ATC in every row (e.g. 27 + 48 = 75; 15.43 + 84 = 99.43 with 108/7 = 15.428…, 696/7 = 99.428…) ✓.
MC values are plotted at Q = 0.5, 1.5, …, 9.5 (12, 36, 60, 84, 108, 132, 156, 180, 204, 228); they lie on the line
MC = 24·Q (24 × 2.5 = 60), so the drawn MC passes through (3, $72) = M exactly ✓. ATC is lowest at Q = 3 ($72): the 3rd
case adds $60 < $78 (ATC at 2), so ATC falls; the 4th adds $84 > $72, so ATC rises ✓. AVC = 12·Q has no lowest point
after 0, which is what `confess` takes back.

**The measured "realistic" curves** (§6, item 1; the owner approved measuring the book's unnumbered realistic-curves
figure, brief lines 996–1027, rather than inventing a firm). We designed a schedule whose curves have that figure's
shapes: an MC "swoosh" that falls, bottoms out, then rises; a U-shaped AVC; a U-shaped ATC above it; MC crossing AVC's and
ATC's lowest points from below, AVC's bottom to the left of ATC's. Generic labels, as the book's figure has: "Quantity"
and "Cost per unit ($)". Defined by FC = $256 and VC(Q) = Q³ − 12Q² + 63Q, so MC(Q) = 3Q² − 24Q + 63 (the curve's height,
read at each Q, as a measurement off a drawn curve is), AVC = Q² − 12Q + 63, AFC = 256/Q, ATC = AVC + AFC. Exact by
algebra: AVC is lowest where 2Q − 12 = 0, Q = 6, AVC = 36 − 72 + 63 = 27, and MC(6) = 108 − 144 + 63 = 27 ✓; ATC is
lowest where 2Q − 12 − 256/Q² = 0, i.e. 2Q³ − 12Q² = 256, Q = 8 (1024 − 768 = 256 ✓), ATC = 64 − 96 + 63 + 32 = 63, and
MC(8) = 192 − 192 + 63 = 63 ✓; MC is lowest at Q = 4 (MC = 48 − 96 + 63 = 15).

| Q | VC | TC = 256 + VC | MC (curve height) | AVC | AFC | ATC |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | 0 | 256 | 63 | — | — | — |
| 1 | 52 | 308 | 42 | 52 | 256.00 | 308.00 |
| 2 | 86 | 342 | 27 | 43 | 128.00 | 171.00 |
| 3 | 108 | 364 | 18 | 36 | 85.33 | 121.33 |
| 4 | 124 | 380 | **15** (MC lowest) | 31 | 64.00 | 95.00 |
| 5 | 140 | 396 | 18 | 28 | 51.20 | 79.20 |
| 6 | 162 | 418 | 27 | **27** (AVC lowest) | 42.67 | 69.67 |
| 7 | 196 | 452 | 42 | 28 | 36.57 | 64.57 |
| 8 | 248 | 504 | 63 | 31 | 32.00 | **63.00** (ATC lowest) |
| 9 | 324 | 580 | 90 | 36 | 28.44 | 64.44 |
| 10 | 430 | 686 | 123 | 43 | 25.60 | 68.60 |
| 11 | 572 | 828 | 162 | 52 | 23.27 | 75.27 |

Only the curves and the readouts appear on screen (no table): the lesson shows the book's figure, measured.

**The pie stand** (the your turn; text at brief lines 1039–1043, no table in the book). Rent $9 a day (fixed). The cost
of each pie is 1.5 times the one before. VC is the sum of the pies' costs so far (the book's own hint, brief lines
1046–1048).

| Pies Q | Cost of this pie (MC) | VC | TC = 9 + VC (on screen) | AFC = 9/Q | AVC | ATC = TC/Q |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | $1.00 | $1.00 | $10.00 | $9.00 | $1.00 | $10.00 |
| 2 | 1 × 1.5 = $1.50 | $2.50 | $11.50 | $4.50 | $1.25 | 11.50/2 = $5.75 |
| 3 | 1.5 × 1.5 = $2.25 | $4.75 | $13.75 | $3.00 | $1.58 | 13.75/3 = $4.58 |
| 4 | 2.25 × 1.5 = $3.375 → $3.38 | $8.125 | $17.13 | $2.25 | $2.03 | 17.125/4 = $4.28 |
| 5 | 3.375 × 1.5 = $5.0625 → $5.06 | $13.1875 | $22.19 | $1.80 | $2.64 | 22.1875/5 = $4.44 |
| 6 | 5.0625 × 1.5 = $7.59375 → $7.59 | $20.78125 | $29.78 | $1.50 | $3.46 | 29.78125/6 = $4.96 |

ATC: $10.00, $5.75, $4.58, **$4.28**, $4.44, $4.96, lowest at 4 pies ✓. The rule agrees: the 4th pie costs $3.38, below
$4.58 (ATC at 3), so ATC falls; the 5th costs $5.06, above $4.28 (ATC at 4), so ATC rises ✓. Dividing the rounded totals
shown on screen gives the same cents (17.13 ÷ 4 = 4.2825 → $4.28; 22.19 ÷ 5 = 4.438 → $4.44; 29.78 ÷ 6 = 4.963 → $4.96;
13.75 ÷ 3 = 4.583 → $4.58) ✓. Spreading dominates from 1 to 4 pies (ATC falling), diminishing returns from 4 to 6 (ATC
rising): the guide uses this for the question's second part.

**The grade comparison** (our numbers for the book's comparison, brief lines 896–899): an average of 3.4 so far, a new
grade of 3.0. With, say, five earlier grades averaging 3.4 (total 17.0), the new average is (17.0 + 3.0) ÷ 6 = 3.33: down.
On screen only the direction is used, not 3.33.

### 3.4 Colors

| Quantity | Color |
| --- | --- |
| workers, bushels, cases, pies, point names A–I and M, the field and kitchen sketches | white |
| fixed cost FC (the land's $400, the equipment's $108, the stand's $9) and AFC | periwinkle |
| variable cost VC (wages) and AVC | lavender |
| total cost TC and ATC, including the wheat farm's average cost per bushel in `resolve` | teal |
| marginal cost MC, the extra bushels per worker (MP) in `fewer-bushels`, the cost per extra bushel in `per-bushel` and `resolve`, the cost of each pie | gold |
| the learner's picks, the yellow cursor and tapped point | yellow |
| revealed truths (the right option frames, M's truth dot in `cross-guess`, the blue line at Q = 6, "4 pies", the hook's answer) | blue |
| axes, ticks, the gap brace's tick marks, notes, counters, the "?" in `confess` | gray |

Second use of a color (D19): in `gpa-guess` and `averaging`'s inset, the new grade is gold (it plays MC's part) and the
average is teal (it plays ATC's part). No cost curve is on stage in `gpa-guess`.

### 3.5 World

All axes are `MICRO.axes` with the plot area at world (0, 0)–(10, 6) unless they are the totals panel of a two-panel
figure (§2.6). Data → world: x = 10·(q − q0)/(q1 − q0), y = 6·(c − c0)/(c1 − c0).

| Figure | Beats | Quantity window, ticks | Dollar window, ticks | Titles | Data → world |
| --- | --- | --- | --- | --- | --- |
| wheat TC (single axes) | `tc-curve` … `per-bushel` | 0–100 bushels, every 20 | $0–$2,000, every 400 | "Quantity of wheat (bushels)", "Total cost ($)" | x = Q/10, y = 0.003·c; A (0, 1.2), B (1.9, 1.8), C (3.6, 2.4), D (5.1, 3.0), E (6.4, 3.6), F (7.5, 4.2), G (8.4, 4.8), H (9.1, 5.4), I (9.6, 6.0) |
| salsa totals (single axes at the origin in `salsa-tc` … `mid-guess`, then the totals panel) | `salsa-tc` … `mc-atc-explore` | 0–10 cases, every 1 | $0–$1,400, every 200 | "Quantity of salsa (cases)", "Total cost ($)" | x = q (at the origin) or the panel slot; y = 6c/1400 |
| salsa per case (per-unit panel) | `mc-curve` … `confess` | 0–10 cases, every 1 | $0–$250, every 50 | "Quantity of salsa (cases)", "Cost per case ($)" | x = q, y = 0.024·c; M = (3, 1.728) |
| realistic (single axes) | `real-curves`, `avc-low-drag` | 0–11, every 1 | $0–$160, every 20 (labels every 40) | "Quantity", "Cost per unit ($)" | x = 10q/11, y = 0.0375·c; AVC's low (5.455, 0.9), ATC's low (7.273, 2.25) |
| wheat per bushel (single axes) | `resolve` | 0–100 bushels, every 20 | $0–$45, every 5 (labels every 10) | "Quantity of wheat (bushels)", "Cost per bushel ($)" | x = Q/10, y = 6c/45; F's average (7.5, 2.489) |

- Sketches (`farm`, `salsa`, `specialize`, `gpa-guess`, `your-turn`) sit in the box (0, 0)–(10, 6) or have no world figure;
  `figure` in `check.config.mjs` is `[[0, 0], [10, 6]]` while any of these or any axes is on stage, `null` otherwise.
- The cursor's handle rides on the per-unit panel's quantity axis at world y = 0.
- In `mc-curve` the salsa totals axes move from the origin to their panel slot (`MICRO.panels` adopting them, §4.4) and
  the per-unit panel draws on at the origin; the camera reframes to `panels.region()` with the beat's insets.

### 3.6 Habits

- **(a) Need → idea → do** (at most 3 extra beats each):
  - Where to plot a marginal value: need (the 8th case's $180 belongs to neither 7 nor 8 cases) → idea posed as a
    question (`mid-guess`: at 7, at 8, or halfway?) → do (`mc-curve`).
  - Average total cost: need (`per-case-need`: TC rises with every case, so totals can't say which output is cheapest
    per case) → idea (divide by Q) → do (`atc-define`).
  - Why MC crosses ATC at its bottom: need (`cross-guess`'s after: "is that luck?") → idea posed as a question
    (`gpa-guess`: what does a lower grade do to an average?) → do (`averaging`, `mc-atc-explore`, `rule-card`).
- **(b) Tint list** (whole tokens, KaTeX and words; at most three per caption): `FC` periwinkle, `VC` lavender, `TC` teal,
  `MC` gold, `ATC` teal, `AFC` periwinkle, `AVC` lavender, from the beat each is named on; the words "fixed cost",
  "variable cost", "total cost", "marginal cost", "average total cost", "average fixed cost", "average variable cost"
  in their colors in the beat that names them only. `\Delta \mathrm{TC}` teal in `mc-formula`. "extra bushels" gold in
  `fewer-bushels`. In `gpa-guess`, "average" teal and "next grade" gold.
- **(c) Moving equations** (`CH10.eqs`, one replace per beat, 1–1.4 s):
  - `tc-guess` (after the reveal): `\mathrm{TC} = \mathrm{FC} + \mathrm{VC}` → `\$1{,}000 = \$400 + \$600` (each
    abbreviation morphs into its number; colors stay).
  - `mc-formula`: `\mathrm{MC} = \dfrac{\Delta \mathrm{TC}}{\Delta Q}` → `\mathrm{MC} = \dfrac{876 - 696}{8 - 7} = \$180`
    (ΔTC opens into 876 − 696 and ΔQ into 8 − 7; the two numbers fly from the table's TC cells, `extra`).
  - `atc-define`: `\mathrm{ATC} = \dfrac{\mathrm{TC}}{Q}` → `\mathrm{ATC} = \dfrac{\$300}{4} = \$75`.
  - `sum`: `\dfrac{\mathrm{TC}}{Q} = \dfrac{\mathrm{FC}}{Q} + \dfrac{\mathrm{VC}}{Q}` → `\mathrm{ATC} = \mathrm{AFC} + \mathrm{AVC}`
    (each fraction collapses into its name in its color); a gray note under it: `\$75 = \$27 + \$48`.
  - `your-turn-why`: `\$4.28 \to \$4.44` written as `\dfrac{\$17.13 + \$5.06}{5} = \$4.44` (the 5.06 flies from the 5th
    pie's gold arrow, `extra`).
- **(d) Move it and watch** (one live figure per claim):
  - `mc-slope` (watch; claim: MC is the slope of TC everywhere): the cursor sweeps from 0.5 to 9.5; on the totals panel a
    chord from Q − ½ to Q + ½ shows its rise over a run of 1; on the per-unit panel the MC dot rides at that rise.
  - `gap-explore` (drag; claim: the gap between ATC and AVC is AFC at every quantity, and shrinks): readouts ATC, AVC,
    AFC; a periwinkle brace between the curves labeled with AFC's value.
  - `mc-atc-explore` (drag; claim: ATC falls where MC < ATC and rises where MC > ATC, so they meet only at the bottom):
    readouts MC and ATC, a chip "MC < ATC", "MC = ATC" or "MC > ATC", and a small arrow at the ATC dot pointing the way
    ATC moves next.
  - `avc-low-drag` (drag guess; claim: MC crosses AVC at its lowest point on any firm's curves, not only the salsa
    maker's): the learner finds AVC's lowest point on the realistic curves with readouts of AVC and MC.

### 3.7 Beats

**2 · `farm`** · scene · HOOK
- Source: the module's opening turn from the farm's production to its costs (brief lines 33–51).
- Screen: our sketch: a field (a white rectangle, gray "10 acres"), a periwinkle tag "land: $400"; three simple worker
  outlines step in one at a time, each with a lavender tag "$200".
- Learn: "A wheat farm works 10 acres. The land costs $400 however much wheat it grows, and every worker it hires costs
  $200."
- Teach: "Meet the wheat farm and its two costs."

**3 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: the same opening (the farm's question: how does cost depend on output?).
- Screen: the sketch stays; a fourth and fifth worker step in and more wheat bundles appear; `W.options` below.
- Do: `W.options` `down` "It keeps going down", `up` "It keeps going up", `both` "Down at first, then up". Saved in
  `ctx.store.hook`.
- Learn: "More workers grow more wheat. As the farm grows more, what happens to its cost per bushel?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll work out the farm's cost per bushel and check your guess at the end."
- Ask: "As the farm hires more workers and grows more wheat, what happens to its cost per bushel?" / Answer: "Held until
  `resolve`: it falls at first (the $400 is spread over more bushels), then rises (each new worker adds fewer bushels):
  lowest at 75 bushels, $18.67."

**4 · `production`** · scene (the production function, one show-and-explain beat; D7)
- Source: the farm's production table (brief lines 61–63, 158–207).
- Screen: `MICRO.table` with columns "Workers L" (white) and "Wheat Q (bushels)" (white); rows 0–3 write in, then the
  window scrolls to show rows 5–8.
- Learn: "On these 10 acres, 1 worker grows 19 bushels, 2 grow 36, 3 grow 51. This list is the farm's production
  function: workers in, wheat out."
- Teach: "Read the farm's workers-to-wheat table."

**5 · `fewer-bushels`** · scene (diminishing returns, recalled)
- Source: the same table's extra-bushels column (brief lines 158–207) and the module's link to it (brief lines 245–249).
- Screen: gold arrows between rows, labeled +19, +17, +15, +13, … +5 (`tbl.arrows('mp')`), staggered.
- Learn: "Each new worker adds fewer bushels: 19, then 17, then 15. They all share the same 10 acres. That's diminishing
  returns."
- Teach: "Watch each worker's extra bushels shrink."

**6 · `fixed-cost`** · scene
- Source: the land as a fixed cost (brief lines 40–47).
- Screen: a periwinkle column "FC" fills with $400 in every row at once; the land tag on the sketch thumbnail flashes.
- Learn: "The $400 for land is the same at 0 bushels or at 96. A cost that doesn't change with output is a fixed cost,
  FC."
- Teach: "Watch the land cost fill every row."

**7 · `variable-cost`** · scene
- Source: wages as a variable cost (brief lines 48–51).
- Screen: a lavender column "VC" fills row by row: $0, $200, $400, $600, … (each row 200 more than the last).
- Learn: "Wages depend on how much wheat they grow: 51 bushels need 3 workers, $600. A cost that changes with output is a
  variable cost, VC."
- Teach: "Watch the wage column grow row by row."

**8 · `tc-guess`** · guess
- Source: TC = FC + VC and the farm's table (brief lines 51–57, 61–67).
- Screen: the table's row for 3 workers is highlighted (51 bushels, VC $600, FC $400; the TC cell is a gray "?").
- Do: `W.options` `t1000` "$1,000", `t600` "$600", `t400` "$400".
- Check: right `t1000`; wrong `t600`.
- Learn: "Growing 51 bushels takes 3 workers. What is the farm's total cost for those 51 bushels?"
- Teach: "Tap one of the three boxes below."
- After (`t1000`): "Right: $400 for the land plus $600 in wages. Total cost is fixed cost plus variable cost: TC = FC + VC."
- After (`t600`): "$600 is the wages alone. The land's $400 is paid too, so the total is $1,000: TC = FC + VC."
- After (`t400`): "$400 is the land alone. Add 3 workers' wages, $600, for $1,000: TC = FC + VC."
- On reveal: the TMT of §3.6 (c) `tc-guess`; then the teal "TC" column fills: $400, $600, … $2,000.
- Ask: "What is total cost at 51 bushels?" / Answer: "$1,000: fixed cost $400 plus variable cost 3 × $200 = $600;
  TC = FC + VC."

**9 · `tc-curve`** · scene
- Source: the total cost curve with points A–I (brief lines 68–76, 86–99).
- Screen: the wheat TC axes draw; row by row a copy of (Q, TC) drops from the table to its point, named A … I (white);
  then the teal curve draws through them (`tbl.drop`, `ax.curve`).
- Learn: "Each row becomes a point: A is 0 bushels at $400, B is 19 bushels at $600. Joined up, they make the farm's
  total cost curve."
- Teach: "Watch each row drop onto the graph."

**10 · `steeper-guess`** · guess
- Source: the curve's shape (brief lines 77, 245–249).
- Screen: the curve from A to I; the table hides.
- Do: `W.options` `steeper` "It gets steeper", `flatter` "It gets flatter", `straight` "It stays straight".
- Check: right `steeper`; wrong `flatter`.
- Learn: "Follow the curve from A to I. As the farm grows more wheat, how does the curve's slope change?"
- Teach: "Tap one of the three boxes below."
- After (`steeper`): "Right: every step up is another $200, but it buys fewer bushels across, so the curve climbs
  faster."
- After (`flatter`): "Each step is the same $200 up but fewer bushels across: 19, then 17, then 15. So it gets steeper."
- After (`straight`): "It would be straight if each worker added the same bushels. They add fewer and fewer, so it bends
  upward."
- Ask: "Does the total cost curve get flatter or steeper as output grows, and why?" / Answer: "Steeper: each $200 worker
  adds fewer bushels, so each step rises $200 over a shorter run."

**11 · `per-bushel`** · reveal
- Source: the same; the slope of the curve as cost per extra bushel (brief lines 245–249, 500–504), measured (§6, item 2).
- Screen: `ax.legs` on the first step A→B (run 19 bushels, white; rise $200, teal) labeled "$200 ÷ 19 ≈ $10.53" in gold;
  then on the last step H→I (run 5, rise $200) labeled "$200 ÷ 5 = $40" in gold.
- Learn: "Each step adds $200. Spread over its extra bushels, that's about $10.53 a bushel at first, but $40 a bushel for
  the last 5."
- Teach: "Compare the cost of the first and last bushels."

**12 · `salsa`** · scene
- Source: the salsa maker's costs per day (brief lines 267–268, 481–485).
- Screen: the farm fades. Our sketch: a kitchen counter with a periwinkle tag "equipment: $108 a day" and a stack of
  cases; then `MICRO.table` columns "Q (cases)", "FC", "VC", "TC" with rows 0–3.
- Learn: "Now a small salsa maker. It rents its food-preparation equipment for $108 a day and counts its costs one case
  of salsa at a time."
- Teach: "Meet the salsa maker's cost table."

**13 · `salsa-tc`** · scene
- Source: the salsa total cost curve (brief lines 458–485).
- Screen: the table scrolls through rows 4–10; the salsa totals axes draw at the origin; rows drop as teal points; the
  teal TC curve draws; a gray note "every cost is per day".
- Learn: "Its total cost curve looks like the farm's: it starts at the $108 fixed cost and climbs more and more steeply."
- Teach: "Watch the salsa rows become a curve."

**14 · `mc-define`** · scene
- Source: marginal cost (brief lines 260–266, 486–488).
- Screen: the table returns (Q, TC) beside the curve; gold arrows between rows: +$12, +$36, +$60, +$84 (rows 0–4).
- Learn: "The gold arrows show how much each extra case adds to total cost. That's marginal cost, MC: the cost of one
  more case."
- Teach: "Read the gold arrows between the rows."

**15 · `mc-guess`** · guess
- Source: the book's callout on the 8th case (brief lines 407–409).
- Screen: the table scrolls to rows 7–8 (TC $696, $876); the arrow between them shows a gray "?".
- Do: `W.options` `m180` "$180", `m876` "$876", `m110` "$109.50".
- Check: right `m180`; wrong `m876`.
- Learn: "Making 7 cases costs $696 a day. Making 8 costs $876. How much does the 8th case add to total cost?"
- Teach: "Tap one of the three boxes below."
- After (`m180`): "Right: $876 − $696 = $180. The 8th case's marginal cost is the jump in total cost it causes."
- After (`m876`): "$876 pays for all 8 cases. The 8th case alone adds only the jump: $876 − $696 = $180."
- After (`m110`): "$109.50 is $876 shared over 8 cases, the cost per case so far. The 8th case itself adds $180."
- On reveal: the "?" becomes "+$180".
- Ask: "What does the 8th case add to total cost?" / Answer: "$180 = $876 − $696, the change in total cost from 7 to 8
  cases: the marginal cost of the 8th case."

**16 · `mc-formula`** · reveal
- Source: the formula MC = ΔTC/ΔQ (brief lines 489–499).
- Screen: the TMT of §3.6 (c) `mc-formula`.
- Learn: "In symbols, MC = ΔTC/ΔQ. Δ, the Greek letter delta, means \"change in\": the change in total cost over the
  change in quantity."
- Teach: "Watch the numbers slot into the formula."

**17 · `mid-guess`** · guess (need → idea)
- Source: plotting MC halfway between quantities (brief lines 505–508).
- Screen: the TC curve with the step from 7 to 8 lit (rise $180 teal, run 1 white); a gray marker hovers over the
  quantity axis between 7 and 8.
- Do: `W.options` `half` "Halfway, at 7½ cases", `at8` "At 8 cases", `at7` "At 7 cases".
- Check: right `half`; wrong `at8`.
- Learn: "The $180 belongs to the step from 7 cases to 8. To graph MC, at what quantity should that $180 go?"
- Teach: "Tap one of the three boxes below."
- After (`half`): "Right: it measures the move from 7 to 8, so it sits halfway, at 7½. Every MC value goes between its
  two quantities."
- After (`at8`): "At 8 it would look like a cost of 8 cases. It's the cost of the step from 7 to 8, so it goes halfway,
  at 7½."
- After (`at7`): "At 7 it would look like a cost of 7 cases. It's the cost of moving from 7 to 8, so it goes halfway,
  at 7½."
- Ask: "Where do we plot the marginal cost of going from 7 to 8 cases?" / Answer: "Halfway, at 7½ cases: it belongs to the
  step between the two quantities."

**18 · `mc-curve`** · reveal
- Source: the marginal cost curve (brief lines 478–479, 504–508).
- Screen: `MICRO.panels` adopts the totals axes (they move to their slot) and draws the per-unit panel at the origin
  (window $0–$250); the table's arrows drop one by one to gold points at 0.5, 1.5, … 9.5 (12 … 228); the gold MC line
  draws through them.
- Learn: "Every arrow drops to a gold point halfway between its two quantities. Joined, they make the marginal cost
  curve, MC, and it slopes upward."
- Teach: "Watch each arrow drop onto the cost-per-case graph."

**19 · `mc-slope`** · reveal (watch; habit d)
- Source: MC as the slope of TC, and why it rises (brief lines 500–504, 524–531).
- Screen: the cursor (white, not draggable here) sweeps from 0.5 to 9.5 (`cur.toQ`, 3 s); on the totals panel a chord
  from Q − ½ to Q + ½ with its rise in teal; on the per-unit panel the MC dot rides along.
- Learn: "MC is the slope of TC: its rise over a run of 1 case. Each extra case takes more work than the last, so TC
  steepens and MC rises."
- Teach: "Watch the slope above match MC below."

**20 · `per-case-need`** · scene (need)
- Source: the reason to look at averages (brief lines 545–548).
- Screen: MC fades from the per-unit panel (a gray note "MC will be back"); on the totals panel the TC curve flashes from
  left to right.
- Learn: "Total cost rises with every case, so it can't tell us which output makes salsa cheapest per case. For that we
  need cost per case."
- Teach: "Ask which output is cheapest per case."

**21 · `atc-define`** · reveal
- Source: ATC = TC/Q, with the 4-case example (brief lines 533–552, 687).
- Screen: `MICRO.table` (strip) with Q, TC, ATC for rows 1–4; the row for 4 cases is highlighted; the TMT of §3.6 (c)
  `atc-define`.
- Learn: "Average total cost, ATC, is total cost divided by quantity. At 4 cases: $300 ÷ 4 = $75 a case."
- Teach: "Watch total cost split over 4 cases."

**22 · `atc-guess`** · guess
- Source: the averages table (brief lines 553–679).
- Screen: the per-unit panel shows two teal points, (1, $120) and (2, $78); the table strip shows rows 1–2 only.
- Do: `W.options` `u` "Fall, then rise", `down` "Keep falling", `level` "Level off".
- Check: right `u`; wrong `down`.
- Learn: "ATC is $120 at 1 case and $78 at 2. As output grows to 10 cases, what will ATC do?"
- Teach: "Tap one of the three boxes below."
- After (`u`): "Right: it falls to $72 at 3 cases, then climbs: $75, $81.60, and up to $130.80 at 10 cases."
- After (`down`): "It falls only until 3 cases, $72. Then it climbs, all the way to $130.80 at 10 cases."
- After (`level`): "It doesn't settle. After its low of $72 at 3 cases it climbs again, to $130.80 at 10."
- Ask: "How does ATC change as output grows from 1 to 10 cases?" / Answer: "It falls to $72 at 3 cases, then rises to
  $130.80 at 10: a U shape."

**23 · `atc-curve`** · reveal
- Source: the U shape and M (brief lines 687–705, 878–887).
- Screen: rows 3–10 drop as teal points; the teal ATC curve draws; point M (3, $72) gets its name; a gray tick under it
  on the quantity axis labeled "minimum-cost output".
- Learn: "This U shape is typical of firms. Its lowest point, M, is 3 cases at $72 a case. That output is the
  minimum-cost output."
- Teach: "Find the lowest point of the U, M."

**24 · `afc`** · scene
- Source: AFC = FC/Q, $108 ÷ 4 = $27 (brief lines 747–752, 769–788).
- Screen: on the totals panel a periwinkle FC line at $108 draws; on the per-unit panel AFC points drop (108, 54, 36, 27,
  …) and the periwinkle AFC curve draws, falling.
- Learn: "Split ATC in two. Average fixed cost, AFC = FC/Q, keeps falling: at 4 cases the $108 is $27 a case."
- Teach: "Watch the $108 spread over more cases."

**25 · `avc`** · scene
- Source: AVC = VC/Q, $192 ÷ 4 = $48 (brief lines 750–752, 788–791).
- Screen: on the totals panel the lavender VC curve draws; on the per-unit panel the lavender AVC line draws (12, 24, 36,
  48, …), rising.
- Learn: "Average variable cost, AVC = VC/Q, rises: $192 ÷ 4 = $48 at 4 cases. With diminishing returns, each case needs
  more wages."
- Teach: "Watch average variable cost climb."

**26 · `sum`** · reveal
- Source: ATC = AFC + AVC (brief lines 767–768).
- Screen: the TMT of §3.6 (c) `sum`; at Q = 4 the three dots on the per-unit panel flash: 27 + 48 = 75.
- Learn: "Total cost is fixed plus variable, so dividing by Q splits the average the same way: ATC = AFC + AVC. At 4
  cases, $75 = $27 + $48."
- Teach: "Watch the average split into two parts."

**27 · `two-effects`** · reveal
- Source: the two opposing effects (brief lines 792–804).
- Screen: at Q = 1.5 a long periwinkle down-arrow beside AFC and a short lavender up-arrow beside AVC; at Q = 7 a short
  periwinkle down-arrow and a long lavender up-arrow; M flashes.
- Learn: "At low output, falling AFC wins and drags ATC down: the spreading effect. At high output, rising AVC wins: the
  diminishing returns effect."
- Teach: "Compare the two arrows on each side of M."

**28 · `gap-explore`** · explore (habit d)
- Source: the family of curves (brief lines 805–828).
- Screen: the per-unit panel with ATC, AVC, AFC; `MICRO.cursor` (white handle on the quantity axis, start Q = 1, snap
  0.25, range 0.5–10) with marks on ATC and AVC, a periwinkle brace between them labeled with AFC's value, and readouts
  "ATC", "AVC", "AFC" (money, two decimals).
- Do: drag the handle. Done: three releases at three quantities at least 1 apart (gray counter "quantities: 1 of 3").
- Learn: "Drag the cursor along the quantity axis and watch the gap between the ATC and AVC curves."
- Teach: "Drag the white dot along the quantity axis."
- After (done): "The gap is always AFC, the $108 spread over Q cases. So it shrinks as output grows, and the curves close
  in."

**29 · `cross-guess`** · guess (tap)
- Source: MC crossing ATC at M (brief lines 823–828, 888–890).
- Screen: the per-unit panel with ATC, AVC, AFC (MC still hidden); `CH8.pointGuess` over the panel (bounds (0, 0)–(10,
  6)).
- Do: tap or drag the yellow dot. Judged by `pointGuess.reveal([3, 1.728], { tol: 0.6 })`, then the gold MC line draws
  again and M gets a blue truth dot.
- Check: right `h.tapWorld([3, 1.728])`; wrong `h.tapWorld([7, 4.5])`.
- Learn: "MC comes back next. Tap the spot where you think the MC curve will cross the ATC curve."
- Teach: "Tap where MC will cross ATC."
- After (right): "Right: MC crosses ATC exactly at M, its lowest point: 3 cases, $72. Is that luck? Next, why."
- After (wrong): "MC crosses ATC exactly at M, the bottom of the U: 3 cases, $72. Is that luck? Next, why."
- Ask: "Where does the MC curve cross the ATC curve?" / Answer: "At M, ATC's lowest point (3 cases, $72)."

**30 · `gpa-guess`** · guess (idea)
- Source: the module's grade-point-average comparison (brief lines 896–899), numbers changed.
- Screen: the panels fade. Our sketch: a row of five gray grade cards with a teal "average so far: 3.4" above them; a
  sixth card "3.0" in gold slides in.
- Do: `W.options` `down` "It goes down", `up` "It goes up", `same` "It stays at 3.4".
- Check: right `down`; wrong `up`.
- Learn: "Think of grades. Your average so far is 3.4, and your next grade is a 3.0. What happens to your average?"
- Teach: "Tap one of the three boxes below."
- After (`down`): "Right: a grade below your average pulls it down. A grade above it would pull it up."
- After (`up`): "3.0 is below 3.4, so it drags the average down, not up. Only a grade above 3.4 raises it."
- After (`same`): "Only a grade of exactly 3.4 leaves the average alone. 3.0 is lower, so the average falls."
- Ask: "Your average is 3.4 and your next grade is 3.0. What happens to the average?" / Answer: "It falls: a new value
  below the average pulls the average down."

**31 · `averaging`** · reveal
- Source: low MC pulls ATC down, high MC pushes it up (brief lines 899, 966–976).
- Screen: the panels return; a small inset of the grade cards in the corner. The cursor jumps to 2: ATC dot $78; a gold
  bar from the axis up to $60 at 2.5 (the 3rd case's MC); the ATC dot slides to (3, $72). Then a gold bar to $84 at 3.5;
  the ATC dot rises to (4, $75).
- Learn: "Same with costs. At 2 cases ATC is $78; the 3rd case adds only $60, so ATC falls to $72. The 4th adds $84, so
  ATC rises."
- Teach: "Compare each new case's cost with the average."

**32 · `mc-atc-explore`** · explore (habit d)
- Source: the three rules (brief lines 888–895, 977–980).
- Screen: per-unit panel with MC and ATC (AFC and AVC dim to 30%); `MICRO.cursor` (start Q = 5, snap 0.25, range
  0.5–10) with marks on MC and ATC, readouts "MC" and "ATC", the chip (`compare: ['mc', 'atc']`), and a teal arrow at the
  ATC dot showing which way ATC moves next.
- Do: drag the handle. Done: one release left of M (Q ≤ 2.5), one at M (|Q − 3| ≤ 0.25), one right of M (Q ≥ 3.5); gray
  counter "left of M ○ at M ○ right of M ○".
- Learn: "Drag the cursor to the left of M, onto M, and to the right of M. Compare MC with ATC each time."
- Teach: "Drag the white dot along the quantity axis."
- After (done): "Where MC is below ATC, ATC falls; where MC is above, ATC rises. They can meet only where ATC is flat: at
  its bottom."

**33 · `rule-card`** · scene
- Source: the same rules.
- Screen: `CH10.card` "MC and ATC" (§2.2); M flashes.
- Learn: "So it's no accident. MC always crosses ATC from below, at ATC's lowest point: each new case pulls the average
  down or pushes it up."
- Teach: "Read the card."

**34 · `confess`** · scene · CONFESSION
- Source: the module's own "does MC always slope upward?" (brief lines 982–987).
- Screen: the per-unit panel; the gold MC line and the lavender AVC line flash; a gray "?" appears near the origin where
  each starts.
- Learn: "I have to confess: our MC has risen from the very first case, and our AVC has no lowest point. Real firms
  usually aren't like that."
- Teach: "Note what the salsa numbers left out."

**35 · `specialize`** · scene
- Source: specialization in a salsa kitchen (brief lines 988–994).
- Screen: the panels fade. Our sketch: five task chips, "choose", "chop", "mix", "bottle", "pack", all tied to one worker
  outline; a second and third worker step in and the chips regroup, one or two per worker.
- Learn: "One worker must do every task, from chopping to packing. Add workers and each can specialize in a few, so at
  first each extra case costs less."
- Teach: "Watch the tasks get divided among workers."

**36 · `real-curves`** · scene
- Source: the module's realistic curves figure (brief lines 996–1027, 1134–1139), measured (§3.3).
- Screen: the realistic axes draw at the origin; the gold MC swoosh draws left to right, then the lavender AVC U, then
  the teal ATC U; a gray note "a typical firm's curves".
- Learn: "So a typical MC curve dips, then rises: a swoosh. Now AVC is U-shaped too, sitting below ATC."
- Teach: "Watch the three curves draw on."

**37 · `avc-low-drag`** · guess (drag; habit d)
- Source: the same figure and its caption (brief lines 1001–1010).
- Screen: `MICRO.cursor` in guess mode: a yellow line and handle at Q = 1 (snap 0.25, range 0.5–11), marks on AVC and MC,
  readouts "AVC" and "MC" (money, whole dollars and cents).
- Do: drag the yellow handle and let go. Judged by `cur.reveal(6, { tol: 0.5 })`: a blue line at Q = 6; blue dots at
  (6, $27) on AVC and at (8, $63) on ATC; the yellow line stays.
- Check: right `h.drag([0.909, 0], [5.455, 0])`; wrong `h.drag([0.909, 0], [3.636, 0])` (Q = 4, MC's lowest point).
- Learn: "Drag the yellow line to the quantity where AVC is lowest. Keep an eye on MC as you go."
- Teach: "Drag the yellow line to AVC's lowest point."
- After (right): "Right: AVC is lowest at 6 units, $27, and MC is $27 there too. MC also crosses ATC at its lowest point,
  8 units, $63."
- After (wrong, Q within 3.5–4.5): "That's MC's lowest point, 4 units. AVC keeps falling until MC climbs up to meet it, at
  6 units, $27."
- After (wrong, any other): "AVC is lowest at 6 units, $27, the blue line, and MC crosses it right there. It crosses ATC's
  bottom too, at 8."
- Ask: "Where is AVC lowest, and what is MC there?" / Answer: "At 6 units, AVC = $27 = MC: MC crosses AVC at its lowest
  point (and ATC at its lowest, 8 units, $63), for the same averaging reason."

**38 · `your-turn`** · your turn · YOUR TURN
- Source: the module's review question about a roadside pie stand (brief lines 1039–1058), numbers unchanged.
- Screen: no axes. A sketch of a stand with a periwinkle tag "rent: $9 a day"; `MICRO.table` columns "Pies", "TC"
  (teal), with gold arrows between rows "+$1.00", "+$1.50", "+$2.25", "+$3.38", "+$5.06", "+$7.59" (row 0 is $9.00);
  3 rows at a time on phones, scrolled by two gray arrow keys (`tbl` paging, §4.5); `W.options` below.
- Do: `W.options` `p4` "4 pies", `p5` "5 pies", `p1` "1 pie", `p6` "6 pies"; `markWrong: true`.
- Check: right `p4`; wrong `p5`.
- Learn: "Your turn. A pie stand pays $9 a day in rent. Its 1st pie costs $1 to make, and each pie after costs 50% more.
  What's its minimum-cost output?"
- Teach: "Tap one of the four boxes below."
- After (`p4`): "Right: the cost per pie runs $10.00, $5.75, $4.58, $4.28, then $4.44. It's lowest at 4 pies."
- After (`p5`): (shown with ✗) "Close, but the 5th pie raises the average. Next beat: why 5 is the tempting answer."
- After (`p1`): (✗) "The 1st pie is the cheapest to make, but it carries all $9 of rent: $10 a pie. The average falls
  until 4 pies."
- After (`p6`): (✗) "At 6 pies the rent is spread thinnest, $1.50 a pie, but the 6th pie costs $7.59. The average is up to
  $4.96."
- Ask: "What is the pie stand's minimum-cost output?" / Answer: "4 pies: ATC is $10.00, $5.75, $4.58, $4.28, $4.44, $4.96
  for 1–6 pies, lowest at 4."

**39 · `your-turn-why`** · reveal
- Source: the same question's last part (why one more unit lowers or raises the average; brief lines 1053–1058).
- Screen: the table with rows 3–5 and an ATC column added (teal): $4.58, $4.28, $4.44; the 5th pie's gold arrow "+$5.06"
  flashes against the teal $4.28; the TMT of §3.6 (c) `your-turn-why`.
- Learn: "5 is tempting: its pie, at $5.06, is the first to cost more than the average so far. But that pie lifts the
  average from $4.28 to $4.44."
- Teach: "Compare the 5th pie's cost with the average."

**40 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: the farm's table (§3.3), measured per bushel (§6, item 2).
- Screen: the wheat per-bushel axes draw; teal average points at B … I drop and the teal curve draws: it falls to F
  (75 bushels, $18.67) and rises; gold extra-cost-per-bushel points at the step midpoints draw the gold MC line, crossing
  the teal curve at F. The `hook-guess` boxes return with the saved pick; "Down at first, then up" framed blue (✓ if it
  was the pick).
- Learn: "Back to the farm: its cost per bushel falls from $31.58 to $18.67 at 75 bushels, then rises. Spreading wins
  first, diminishing returns after."
- Teach: "Compare your guess with the blue answer."

**41 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items:
  1. "TC = FC + VC: a fixed cost that stays put plus a variable cost that grows with output."
  2. "Marginal cost, MC = ΔTC/ΔQ, is the cost of one more unit: the slope of TC, plotted halfway between quantities."
  3. "ATC = TC/Q = AFC + AVC. Spreading pulls it down, diminishing returns push it up: a U."
  4. "MC crosses ATC, and AVC, from below at their lowest points."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**42 · `teaser`** · scene · TEASER
- Source: the next module's opening (next lesson's brief, lines 18–39).
- Screen: the salsa per-unit panel returns with ATC alone; a second, gray dashed U fades in, lower and to the right, with
  a "?"; a periwinkle tag "$216 a day?".
- Learn: "Next: the salsa maker could rent more equipment, $216 a day instead of $108, and spend less on wages. When is
  that worth it?"
- Teach: "Next: Long-Run Costs and Economies of Scale"

### 3.8 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` for every beat from `farm` to `resolve` and `teaser`, except `production` … `variable-cost`,
`mc-define` … `mc-formula`, `atc-define`, `your-turn`, `your-turn-why`, `rule-card` while the table or card alone is up
(the builder returns `null` for a beat whose world figure is off stage), and `null` for `takeaway`.

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="both"]` | `[data-opt="down"]` |
| `tc-guess` | options | `[data-opt="t1000"]` | `[data-opt="t600"]` |
| `steeper-guess` | options | `[data-opt="steeper"]` | `[data-opt="flatter"]` |
| `mc-guess` | options | `[data-opt="m180"]` | `[data-opt="m876"]` |
| `mid-guess` | options | `[data-opt="half"]` | `[data-opt="at8"]` |
| `atc-guess` | options | `[data-opt="u"]` | `[data-opt="down"]` |
| `gap-explore` | explore | `h.drag([1,0],[4,0])`, `h.drag([4,0],[8,0])`, `h.drag([8,0],[2,0])`; after each, `h.problem` unless the counter advanced | none |
| `cross-guess` | point tap | `h.tapWorld([3, 1.728])` | `h.tapWorld([7, 4.5])` |
| `gpa-guess` | options | `[data-opt="down"]` | `[data-opt="up"]` |
| `mc-atc-explore` | explore | `h.drag([5,0],[1.5,0])`, `h.drag([1.5,0],[3,0])`, `h.drag([3,0],[6,0])` | none |
| `avc-low-drag` | cursor drag | `h.drag([0.909,0],[5.455,0])` | `h.drag([0.909,0],[3.636,0])` |
| `your-turn` | options (`markWrong`) | `[data-opt="p4"]` | `[data-opt="p5"]` |

Tests the lesson adds to the standard ones (§2.1, process doc §6): `numbers.test.mjs` pins, through `MICRO.costs` in
Node, every number in §3.3 that appears on screen (the wheat TC column and per-bushel values; the salsa table; M = (3, 72);
AVC's and ATC's lowest points (6, 27) and (8, 63) (R1) on the realistic schedule; the pie stand's ATC column and its minimum at
4); `lesson.test.mjs` pins the your turn's `p5` explanation text in `your-turn-why`, that `avc-low-drag` judges Q = 6 ±
0.5 right and Q = 4 wrong with the "MC's lowest point" after-caption, and that `cross-guess` judges within 0.6.

### 3.9 Teacher's guide

- **Big idea** (about 28 minutes): a firm's costs come from its production. A fixed cost stays put while a variable cost
  grows with output, and their sum, total cost, gets steeper because of diminishing returns. Its slope is marginal cost.
  Dividing by quantity gives average costs: AFC falls (spreading), AVC rises (diminishing returns), so ATC is a U, and
  MC crosses ATC (and AVC) at the bottom of the U for the same reason a low grade pulls a GPA down.
- **Concepts and the beats that teach them:**
  - Production function and diminishing returns (recalled): `production`, `fewer-bushels`.
  - Fixed, variable and total cost; the total cost curve and why it steepens: `farm`, `fixed-cost`, `variable-cost`,
    `tc-guess`, `tc-curve`, `steeper-guess`, `per-bushel`.
  - Marginal cost, its formula, midpoints, its curve, slope of TC: `salsa`, `salsa-tc`, `mc-define`, `mc-guess`,
    `mc-formula`, `mid-guess`, `mc-curve`, `mc-slope`.
  - ATC, the U shape, the minimum-cost output: `per-case-need`, `atc-define`, `atc-guess`, `atc-curve`.
  - AFC, AVC, ATC = AFC + AVC, the two effects, the shrinking gap: `afc`, `avc`, `sum`, `two-effects`, `gap-explore`.
  - MC crosses ATC at its minimum, and why: `cross-guess`, `gpa-guess`, `averaging`, `mc-atc-explore`, `rule-card`.
  - Realistic curves: specialization, the swoosh MC, U-shaped AVC, MC through AVC's minimum: `confess`, `specialize`,
    `real-curves`, `avc-low-drag`.
  - Practice: `your-turn`, `your-turn-why`; the farm's average cost per bushel: `resolve`.
- **Examples** (on screen; what students predict; the reveal): the wheat farm ($400 land, $200 a worker; TC at 51
  bushels; TC steepens; per-bushel cost $10.53 → $40; average per bushel lowest at 75 bushels, $18.67); the salsa maker
  ($108 a day; the 8th case adds $180; plotted at 7½; ATC U with M at 3 cases, $72; $75 = $27 + $48 at 4 cases); grades
  (3.4 average, a 3.0 lowers it); the realistic curves (AVC lowest at 6 units, $27 = MC; ATC lowest at 8 units,
  $63 = MC); the pie stand (minimum-cost output 4 pies).
- **Where students go wrong, and what to say:**
  - Confusing MC with ATC ("the 8th case costs $109.50"): MC is the jump in TC from one more unit; ATC is TC shared over
    all units.
  - Plotting MC at the larger quantity: it belongs to the step, so it goes halfway.
  - Saying TC starts at 0: at zero output TC equals FC.
  - Drawing AFC as a U, or letting AVC and ATC cross or meet: AFC only falls, and the ATC–AVC gap is AFC, which is never 0.
  - Drawing MC through ATC anywhere but its minimum, or from above: MC below the average pulls it down, so the crossing
    is at the bottom, from below. The AP free response checks exactly this.
  - Picking the first unit whose MC exceeds ATC as the minimum-cost output (the your turn's 5 pies).
  - Thinking "minimum-cost output" means the lowest total cost (that is always zero output, at TC = FC).
- **Background:**
  - The land is a fixed cost whether the farm rents it or owns it: owning it, the farm gives up the $400 rent it could
    earn, an implicit cost (Defining Profit).
  - For the farm, the cost of an extra bushel in a step is the wage divided by that worker's extra bushels ($200 ÷ 19 ≈
    $10.53): marginal cost rises because marginal product falls. The production lesson's falling MP and this lesson's
    rising MC are the same fact seen from two sides.
  - "Average cost" usually means ATC. AVC's lowest point comes at a smaller output than ATC's (6 versus 8 units on the
    realistic curves) because AFC keeps falling and pulls ATC's bottom to the right.
  - The realistic curves are a measured model of the course book's unnumbered figure (FC $256, VC = Q³ − 12Q² + 63Q); real
    firms' curves come from data like the salsa maker's table.
  - The salsa table's MC lies on a straight line, so the smoothed MC curve passes exactly through M. With other tables a
    curve drawn through the midpoint values crosses ATC only near its minimum; plotted as steps, MC crosses exactly
    there. AP graders accept a smooth MC drawn through ATC's minimum.
  - The pie stand's second part: from 1 to 4 pies the spreading effect wins (ATC falls from $10.00 to $4.28); from 4 to 6,
    diminishing returns win (ATC rises to $4.96). Variable cost is the sum of the pies' costs so far: $1.00 + $1.50 +
    $2.25 + $3.38 ≈ $8.13 for 4 pies.
  - Book order: this course follows the course book, which teaches profit before production and costs; the AP framework
    lists production and costs first.

### 3.10 Summary (`src/summary.js`)

- **key:** `\mathrm{MC} = \mathrm{ATC}` at the minimum-cost output (MC gold, ATC teal), with a second line
  `\mathrm{ATC} = \mathrm{AFC} + \mathrm{AVC}` (teal, periwinkle, lavender).
- **keep:** (1) "TC = FC + VC. Fixed cost stays put; variable cost grows with output." (2) "MC is the cost of one more
  unit, the slope of TC, plotted between quantities." (3) "ATC = AFC + AVC is a U; MC crosses it (and AVC) from below at
  the lowest point."
- **hero:** the salsa per-unit panel: axes draw; AFC (periwinkle) and AVC (lavender) draw; ATC (teal) draws as their sum;
  the gold MC line sweeps up through M; M's name writes (about 2.6 s).
- **strip:** none.
- **parts:** "The wheat farm's costs" `farm` (still `fixed-cost`); "Total cost" `tc-guess` (still `per-bushel`);
  "Marginal cost" `mc-define` (still `mc-slope`); "Average total cost" `per-case-need` (still `atc-curve`); "AFC and AVC"
  `afc` (still `gap-explore`); "Why MC crosses ATC at its bottom" `cross-guess` (still `rule-card`); "Realistic curves"
  `confess` (still `avc-low-drag`); "Your turn" `your-turn` (still `your-turn-why`).
- **guesses:** `hook-guess` (see `resolve`), `tc-guess`, `steeper-guess`, `mc-guess`, `mid-guess`, `atc-guess`,
  `cross-guess` (`opts: { right: 'at M', tried: 'elsewhere' }`), `gpa-guess`, `avc-low-drag`
  (`opts: { right: 'at 6 units', tried: 'elsewhere' }`), `your-turn` (see `your-turn-why`).

### 3.11 The four habits, in summary

| Habit | Where | Within its limit because |
| --- | --- | --- |
| Discover, don't announce | `mid-guess` before `mc-curve`; `per-case-need` before `atc-define`; `cross-guess`'s "is that luck?" → `gpa-guess` → `averaging` before `rule-card` | 1, 1 and 2 extra beats |
| Color-linked captions | every abbreviation in its curve's color from the beat it is named on | at most 3 tinted tokens per caption; counts stay white |
| Moving equations | `tc-guess`, `mc-formula`, `atc-define`, `sum`, `your-turn-why` | one per beat, about 3 symbols change, 1–1.4 s |
| Move it and watch | `mc-slope` (watch), `gap-explore`, `mc-atc-explore`, `avc-low-drag` | one live figure per claim; the handle stays on the quantity axis inside the panel at every size |

---

## 4. Shared widgets needed: the economics graph kit `MICRO` (whole unit)

One owner lane builds it, test-first, in three steps (§4.12): the pilot's pieces before lesson 4, the rest before the
lessons that need them. Lessons use it and may ask for additions; they never fork it. The kit builder also adds
"## 25. Kit for AP Microeconomics (src/micro.js, `window.MICRO`, loaded per lesson)" to `LESSON_TEMPLATE.md`, copying the
file's header comment.

### 4.0 Reused, not rebuilt

- `E` (engine: `Line`, `Poly`, `Dot`, `Label`, `Text`, `Create`, `Write`, `FadeIn`, `LaggedStart`, `TransformMatchingTex`,
  `Anim` with `finish()`), `KEY` (key-button press style).
- `W.options` (every pick), `W.sorter` (lessons 1 and 6).
- `CH10.handle` (every drag handle inside the cursor and the price line), `CH10.readout` (the cursor's readouts),
  `CH10.eqs` (moving equations), `CH10.card` (rule cards), `CH8.list` (takeaways), `CH8.pointGuess` (tap guesses on a
  panel), `CH10.num` (number formatting underneath `MICRO.fmt`).
- `ctx.tint` for color-linked captions; `QSummary` for the summary.
- Why new pieces at all: the camera has one scale, so dollars-against-quantity graphs need their own data-to-world
  mapping (`CH17.plane` and `NL` map one world unit to one data unit); `CH16.table` (2–3 columns, its own file) and
  `CH10.readout` cannot show marginal arrows between rows, scroll a few rows at a time, or drop a row onto a graph; and
  nothing draws a family of cost curves from one schedule.

### 4.1 File, loading and contract

- **File** `lessons/shared/src/micro.js`, `window.MICRO`. Not in the shared build: each Unit 3 lesson lists
  `"../shared/src/micro.js"` first in `scripts` and in `guide.scripts` (§2.1), as Chapter 15 and 16 lessons do with
  `ch15.js` and `ch16.js`. It reads `E`, `W`, `KEY`, `CH8` and `CH10` only when a figure is made, never at load, so it
  also loads in Node.
- **Node:** `require('../shared/src/micro.js')` returns the pure helpers of §4.2 (`COLORS`, `fmt`, `fmtCol`, `smooth`,
  `production`, `costs`, `line`, `meet`, `lowerEnvelope`, `industrySupply`), as `ch16.js` exports its pure part. Lessons'
  `numbers.test.mjs` and the kit's tests use them.
- **Contract** (the Chapter 10/16/17 kits' contract): world units, y up; a point argument may be an array or a function
  returning one (re-read every frame); every Anim's `finish()` sets the exact final state, even on an Anim never played
  (instant replay, Back, resize); a `hide()` made before its mobs are on stage still removes them. Every object has
  `mobs`, `show()`, `hide()`, `destroy()`, and either `region(pad)` (world) or, for HUD objects, `inset()` →
  `{ top | bottom | right | left }` px. Sizes in px are CSS px × `scene.uiScale`.
- **Colors:** `MICRO.COLORS` = `{ axis: '#888888', guess: '#FFFF00', truth: '#58C4DD', mc: '#F0AC5F', mp: '#F0AC5F',
  tc: '#5CD0B3', atc: '#5CD0B3', vc: '#C08CE8', avc: '#C08CE8', fc: '#8C93F5', afc: '#8C93F5', p: '#EE8FC6',
  mr: '#EE8FC6', d: '#EE8FC6', tr: '#EE8FC6', rect: '#FFFFFF', tp: '#FFFFFF' }`. Unlike the Geometry kits, the kit
  colors a curve by its key by default (the course fixes one color per quantity, D20); a lesson may pass `color`. The kit
  uses yellow only in guess mode, blue only in a `reveal` or `mark`, and never green or red.
- **Labels** are KaTeX (`'\\mathrm{MC}'`), white or the curve's color, and go through the lesson's tint list.
- **Pointer events:** only the handles (and the table's pager keys) take input; every other mob has `pointer-events:
  none`.
- **DOM hooks for the checker and tests:** handles `[data-handle="<id>"]` (role slider, `aria-valuetext` like "Q = 3.5,
  MC $84"); spots `[data-spot="<id>"]`; tables `[data-table="<id>"]`, rows `[data-row="<rowId>"]`, pager keys
  `[data-page="-1"]` / `[data-page="1"]`; the cursor's compare chip `[data-compare]` (its text, e.g. "MC < ATC").

### 4.2 Pure helpers (Node and browser)

- `MICRO.fmt(v, { kind = 'money', sign = false })` → text. `'money'`: `$1,308`, `$81.60` (two decimals only when not a
  whole number of dollars), `−$14` (true minus); `'cents'`: always two decimals (`$120.00`); `'int'`: `1,308`; `'num'`:
  like money without `$` (`10.53`, `19`). `sign: true` prefixes `+` to positives (arrow labels `+$36`). Rounds half up on
  the decimal value (`3.375` → `$3.38`, `5.0625` → `$5.06`, `4.4375` → `$4.44`).
- `MICRO.fmtCol(values, kind = 'money')` → texts: if any value needs cents, all get two decimals (§2.2).
- `MICRO.smooth(points, { slopes = {} })` → `f(x)` with `f.from`, `f.to`, `f.knots`: a monotone cubic Hermite curve
  (Fritsch–Carlson) through `points` (`[[x, y], …]`, x strictly increasing, else it throws). It passes through every
  point; between two points it never goes past them (no overshoot), so a point lower than both neighbors is the curve's
  lowest point there. `slopes` forces the slope at knot index i (clamped to the monotone bound with a console warning).
  `f(x)` is `NaN` outside `[from, to]`.
- `MICRO.production({ L, Q })` → `P` [lessons 3, 4]:
  - `P.rows` `[{ l, q }]`; `P.steps` `[{ from, to, at: (from + to) / 2, dL, dQ, mp: dQ / dL }]` (the marginal product of
    each step, plotted at `at`).
  - `P.at('tp' | 'mp', l)` → the smooth TP curve through the rows, or the smooth MP curve through the step midpoints
    (drawn from the first `at` to the last).
  - `P.curve('tp' | 'mp')` → `{ fn, from, to }`.
- `MICRO.costs(spec)` → `S`, the cost schedule. `spec` is one of:
  - `{ q: [0, …], tc: […] }` (a total-cost table; `q[0]` must be 0, and FC = `tc[0]`);
  - `{ q: […], fc, vc: […] }` (fixed cost and a variable-cost table);
  - `{ q: […], fc, vc: (q) => number, mc?: (q) => number }` (a designed schedule; its curves are the exact functions;
    `mc` defaults to a central-difference derivative of `vc`);
  - `MICRO.costs.fromProduction(P, { fc, wage })` builds the table form with `q = P.Q`, `vc = wage · L` [lesson 4's wheat
    farm; lesson 3 if part 2 wants].
  - It throws (message starting "MICRO.costs:") on lengths that differ, q not strictly increasing, a negative cost, or a
    `tc` table whose first q is not 0.
- `S` gives:
  - `S.kind` (`'table'` or `'function'`), `S.fc`.
  - `S.rows` `[{ q, fc, vc, tc, afc, avc, atc }]` (the three averages `null` at q = 0).
  - `S.steps` `[{ from, to, at, dQ, dTC, mc: dTC / dQ }]`: the marginal cost of each step, plotted at its midpoint `at`
    (steps of more than one unit are divided by ΔQ, as the course book allows for uneven data).
  - `S.row(q)` → the row at a table quantity, or `undefined`.
  - `S.at(key, q)` → the value of the drawn curve for `key` in `'fc' | 'vc' | 'tc' | 'afc' | 'avc' | 'atc' | 'mc'`
    (`NaN` where the curve is not drawn: averages at 0; MC outside its first and last midpoints for tables).
  - `S.curve(key)` → `{ fn, from, to }`, what `ax.curve` draws.
  - `S.min('atc' | 'avc' | 'mc')` → `{ q, value }`: for a table, the row (or, for MC, the step) with the lowest value,
    ties to the smaller q; for a function schedule, the exact minimum (golden-section search to 1e-9).
  - `S.interiorMin(key)` → the same, or `null` when the lowest row is the first or last (the salsa maker's AVC).
  - [step 2] `S.qAtPrice(p)` → the output where the rising branch of the MC curve reaches `p` (P = MC); `0` when `p` is
    below `S.min('avc').value` (the firm shuts down); `S.breakEven()` = `S.min('atc')`; `S.shutDown()` = `S.min('avc')`;
    `S.tr(p, q)` = p·q; `S.profit(p, q)` = (p − `S.at('atc', q)`)·q.
- **How a table schedule is smoothed** (so that the anti-goals hold by construction; the design leaves the method to the
  builder within these rules):
  1. AVC is `MICRO.smooth` through the rows q > 0, with the slope forced to 0 at AVC's interior lowest row (if any) and
     to FC/q² at ATC's interior lowest row (so ATC is flat there).
  2. AFC = FC/q exactly; **ATC is defined as AVC + AFC**, so ATC − AVC = AFC at every q, and ATC passes through every row.
  3. VC = q·AVC and TC = FC + VC, so the totals pass through every row and agree with the averages.
  4. **MC is `MICRO.smooth` through the step midpoints plus two forced knots: (q, ATC) at ATC's interior lowest row and
     (q, AVC) at AVC's interior lowest row.** With whole-unit steps these knots always lie between their neighboring MC
     values (an average falls exactly while the next marginal value is below it), so MC crosses each U exactly at its
     lowest point, from below.
  5. With the salsa maker's table (VC = 12Q²) every curve equals the exact function to within 1e-9.
- [step 3] `MICRO.line([[q0, p0], [q1, p1]])` → `{ at(q), q(p), slope }` (straight market curves);
  `MICRO.meet(f, g, [a, b])` → the q where f = g (bisection; throws without a sign change);
  `MICRO.lowerEnvelope(fns, [q0, q1])` → `f(q)` = the lowest of `fns` at q, with `f.which(q)` → index [lesson 5's
  long-run average total cost]; `MICRO.industrySupply(S, n)` → `{ q(p) = n · S.qAtPrice(p), param(t) }` (a parametric
  curve in (Q, P) from the shut-down price up) [lesson 9].

Node tests (`lessons/shared/test/micro.test.mjs`), every number from the briefs:

| Call | Expect |
| --- | --- |
| `fmt(1308)`, `fmt(81.6)`, `fmt(-14)`, `fmt(3.375)`, `fmt(36, { sign: true })` | `'$1,308'`, `'$81.60'`, `'−$14'`, `'$3.38'`, `'+$36'` |
| `fmtCol([120, 78, 72, 75, 81.6])` | `['$120.00', '$78.00', '$72.00', '$75.00', '$81.60']` |
| salsa `costs({ q: [0..10], tc: [108, 120, 156, 216, 300, 408, 540, 696, 876, 1080, 1308] })`: `rows[4]` | `{ q: 4, fc: 108, vc: 192, tc: 300, afc: 27, avc: 48, atc: 75 }` |
| salsa `steps.map(s => s.mc)`, `steps[7].at` | `[12, 36, 60, 84, 108, 132, 156, 180, 204, 228]`, `7.5` |
| salsa `min('atc')`, `at('mc', 3)`, `interiorMin('avc')` | `{ q: 3, value: 72 }`, `72` (1e-9), `null` |
| salsa `at('atc', q)` vs `108/q + 12q`, and `at('mc', q)` vs `24q`, q from 1 to 9.5 by 0.05 | equal within 1e-9 |
| salsa `at('atc', q) − at('avc', q) − 108/q`, q = 0.7, 2.5, 9.3 | 0 within 1e-9 |
| wheat `costs.fromProduction(production({ L: [0..8], Q: [0, 19, 36, 51, 64, 75, 84, 91, 96] }), { fc: 400, wage: 200 })`: TC column; `steps.map(s => s.mc)` | `[400, 600, …, 2000]`; `[200/19, 200/17, 200/15, 200/13, 200/11, 200/9, 200/7, 40]` (1e-9) |
| wheat `min('atc')`, `at('mc', 75)` | `{ q: 75, value: 1400/75 }`, `1400/75` (1e-9) |
| tomato farm `costs({ q: [0..7], tc: [14, 30, 36, 44, 56, 72, 92, 116] })`: MC steps; `min('avc')`; `min('atc')` | `[16, 6, 8, 12, 16, 20, 24]`; `{ q: 3, value: 10 }`; `{ q: 4, value: 14 }` |
| tomato `at('mc', 3)`, `at('mc', 4)`; sampled minimum of `at('atc')` on [1, 7] by 0.01 | `10`, `14`; at q = 4.00 ± 0.05, value 14 ± 0.03 |
| [step 2] tomato `qAtPrice(18)`, `qAtPrice(14)`, `qAtPrice(10)`, `qAtPrice(16)`, `qAtPrice(9.99)` | `5`, `4`, `3`, `4.5`, `0` (1e-6) |
| [step 2] tomato `profit(18, 5)`, `profit(10, 3)`, `breakEven()`, `shutDown()` | `18`, `−14` (1e-9), `{ q: 4, value: 14 }`, `{ q: 3, value: 10 }` |
| realistic `costs({ q: [0..11], fc: 256, vc: q => q**3 - 12*q**2 + 60*q, mc: q => 3*q**2 - 24*q + 60 })`: `min('avc')`, `min('atc')`, `min('mc')` | `{ q: 6, value: 24 }`, `{ q: 8, value: 60 }`, `{ q: 4, value: 12 }` (1e-6) |
| pie stand `costs({ q: [0..6], fc: 9, vc: [0, 1, 2.5, 4.75, 8.125, 13.1875, 20.78125] })`: ATC column; `min('atc')` | `[10, 5.75, 4.5833…, 4.28125, 4.4375, 4.9635…]`; `{ q: 4, value: 4.28125 }` |
| `smooth([[0, 0], [1, 1], [2, 0]])` sampled | max 1 at x = 1 (no overshoot); `smooth([[0, 0], [0, 1]])` throws |
| [step 3] `industrySupply(tomato, 100).q(18)`, `.q(9)` | `500`, `0` |

### 4.3 `MICRO.axes(scene, opts)`: economic axes [step 1]

- `opts`: `{ id = 'ax', box = [0, 0, 10, 6]` (world box of the plot area), `q: [q0, q1]`, `c: [c0, c1]` (data windows),
  `qTicks = { every, label = 1 }` (or an array of values), `cTicks = { every, label = 1 }`, `money = true` (dollar tick
  labels `$50`; `false` for a product axis), `qTitle`, `cTitle` (words, at most 32 characters, KaTeX allowed),
  `grid = false` (or `{ opacity: 0.15 }`), `size = 15` (13 under 700 px), `color = '#888888'`, `z = 2 }`.
- First quadrant only: two gray axis lines from the origin corner, no arrowheads; ticks outward; tick numbers below and
  left (numbers that would touch are thinned every frame, as `CH17.plane` does); "0" written once at the corner; the
  quantity title centered under the numbers, the dollar title above the dollar axis's top end, left-aligned (no rotated
  text).
- Returns `ax`:
  - `w([q, c])` → world `[x, y]` (a function point in, a function point out); `d([x, y])` → data; `box()`;
    `region(pad = 0.6)` (plot area, numbers and titles).
  - `show({ runTime = 1, parts = ['axes', 'ticks', 'numbers', 'titles'] })` → Anim; `hide()`.
  - `setWindow({ q, c, qTicks, cTicks }, { runTime = 1.2 })` → Anim: everything drawn from data follows the new mapping
    every frame; old ticks fade as new ones write.
  - `moveTo(box, { runTime = 1.2 })` → Anim: the plot area slides and scales to a new world box with everything on it
    (how `MICRO.panels` adopts an axes).
  - `curve(src, opts)` → `C`. `src`: a schedule key with `opts.schedule` (or `opts.production`), a function `(q) => c` with
    `from`/`to`, an array of `[q, c]` points (drawn through them with `MICRO.smooth`), or `{ param: (t) => [q, c], t:
    [t0, t1] }` [step 3]. `opts`: `{ color` (default `COLORS[key]`, else white)`, width = 3, from, to, label` (default the
    key in capitals, `'\\mathrm{MC}'`)`, labelAt` (q; default the last visible point)`, dash, opacity = 1, samples = 160,
    z = 5 }`. Clipped to the plot area. `C`: `show({ runTime = 1.2 })` (draws left to right, then the label writes),
    `hide()`, `set({ color, opacity, width, dash })`, `flash()`, `at(q)`, `point(q)` (world function point),
    [step 3] `morphTo(src, { runTime = 1.2 })` → Anim (each sample tweens; afterwards the curve is the new source), `mobs`.
  - `dots(points, { color, r = 5, names = null, nameDir = 'auto' })` → `D` with `show({ lag = 0.08 })`, `dot(i)`, `hide()`;
    `point(id, pt, { name, color = '#FFFFFF', r = 5, nameDir = 'auto' })` (one named point, e.g. M).
  - `legs(p, q, { run: { color, label }, rise: { color, label } })` → the run and rise from data point p to q (across,
    then up), labels outside the triangle; `show`, `hide`, `set` (lesson 4 `per-bushel`, `mid-guess`; lesson 3's slope of
    TP).
  - `vline(q, { color = '#888888', dash = [6, 5], label, to })`, `hline(c, { … })`: dashed guides from an axis to the
    plot edge, or `to` a curve.
  - `brace(q, cLow, cHigh, { color, label, side = 'right' })`: a vertical brace (values or functions).
  - `marker(q, c, dir = 'up' | 'down', { color, length = 28 })`: a short arrow (lesson 4 `two-effects`).
  - `spot(id, [q, c])`: an invisible 2 px DOM target `data-spot="<id>"` kept at that data point every frame.
  - `destroy()`, `mobs`.

### 4.4 `MICRO.panels(scene, opts)`: totals and per-unit panels [step 1]

- `opts`: `{ totals` (an existing `ax` to adopt, or axes opts)`, units` (axes opts; its box is always (0, 0)–(10, 6))`,
  layout = 'auto' | 'side' | 'stack' }`. Both panels have the same quantity window; `panels.setQ([q0, q1], o)` changes
  both.
- `'auto'`: `'side'` when the free stage (after the beat's insets) is at least as wide as it is tall, else `'stack'`
  (decided when made; a resize rebuilds the beat, which decides again). Side: totals at (−12.4, 0)–(−2.4, 6), left of the
  per-unit panel. Stack: totals at (0, 7.6)–(10, 13.6), above it; the totals panel's quantity numbers and title hide and
  the per-unit panel's serve both (one shared quantity axis).
- Returns `{ totals: ax, units: ax, layout, show({ runTime = 1.2 })` (moves an adopted totals axes to its slot, then
  draws the per-unit panel)`, hide(), region(pad = 0.6), slot('totals' | 'units') → box }`.

### 4.5 `MICRO.table(scene, opts)`: the stepped table [step 1]

- `opts`: `{ id = 'tbl', cols: [{ id, head` (KaTeX, at most 14 characters rendered)`, color = '#FFFFFF', fmt = 'money'
  | 'cents' | 'int' | 'num' | (v) => tex }], rows: [{ id, cells: { [colId]: number | tex | null } }]` (`null` shows a
  gray "?")`, marginal: [{ id, of` (the column it is the change of)`, head, color = '#F0AC5F', values = 'auto'` (the
  differences of `of`) or an array (one per gap)`, fmt = 'money', sign = true }], window = 4` (3 under 700 px)`, start = 0,
  narrowCols` (at most 3 column ids kept under 700 px; default the first three)`, place = 'auto' | 'right' | 'top' |
  'center', pager = false, size = 17` (15 narrow)`, offset }`. `'auto'` is right of the figure on stages ≥ 700 px wide and
  above it otherwise; `'center'` when there is no world figure.
- Look: a gray 1.5 px frame and column rules; white headers (abbreviations tinted), cells in their column's color,
  right-aligned; a marginal column sits right of its `of` column, each value centered between its two rows with a small
  gold curved arrow from the upper row to the lower.
- Returns `T`:
  - `show({ runTime = 0.8, lag = 0.08 })` → Anim; `hide()`.
  - `scrollTo(rowId, { runTime = 0.6 })` → Anim (the window slides so the row shows, second from the top when it can);
    `window()` → `[firstId, lastId]`.
  - `highlight(rowId | null)` (instant: a white 1.5 px frame and a 0.1 white fill on the row).
  - `fill(rowId, colId, value?, { runTime = 0.5 })` → Anim; `fillCol(colId, { lag = 0.1 })` → Anim; `addCol(col)` →
    Anim; `hideCol(colId)`.
  - `arrows(marginalId)` → `{ show({ lag = 0.12 }), hide(), set(i, tex), flash(i) }`.
  - `drop(rowId, ax, { q, c, name, color })` → Anim: a copy of the c-cell's text flies to the data point (q, c) on `ax`
    (`q` and `c` are column ids or numbers) and shrinks into a dot that stays; `dropAll(ax, { q, c, names, lag = 0.15,
    color })`; `dropArrow(marginalId, i, ax, { color })` (the arrow's label flies to (midpoint, value)); `dropped(colId)`
    → the dots, as `ax.dots` returns them.
  - `cell(rowId, colId)` → `{ x, y, w, h }` stage px; `mark(rowId, colId)` (blue frame), `strike(rowId, colId)` → Anim;
    `rows()`, `inset()`, `rect()`, `region()`, `destroy()`.
  - `pager: true` adds two gray key-style buttons (`data-page="-1"`, `"1"`) that scroll one row; they never lock Continue.
- Rules: never a full table on a phone (3 rows, 3 columns); cells at most 10 characters; a table never shares the stage
  with two panels except as a 2-row `'top'` strip (§2.6).

### 4.6 `MICRO.cursor(target, opts)`: the quantity cursor [step 1]

- `target`: an `ax` or a `panels` (the line is drawn in both panels; the handle rides on the per-unit panel's quantity
  axis, world y = `box[1]`).
- `opts`: `{ id = 'q', q` (start)`, range` (default the window)`, snap = 0 | number | 'table'` (table quantities, with
  `schedule`)`, schedule` (an `S` or `P`)`, guess = false, color = '#FFFFFF'` (yellow in guess mode)`, marks = []`
  (curve keys or `{ fn, color }`: a dot on each at q, in its color, on whichever panel the key belongs to)`, readout = []`
  (`[{ id, tex, value: key | (q) => number, color, fmt }]`, a `CH10.readout`)`, readoutPlace = 'auto', compare = null`
  (`[keyA, keyB]`: a chip "MC < ATC", "MC = ATC" (within 0.5%) or "MC > ATC", the two names tinted)`, gap = null`
  (`[keyHigh, keyLow, { color, label }]`: a brace between the two curves at q with the difference written)`, chord = null`
  (`{ key: 'tc', run: 1 }`: on the totals panel, a chord from q − run/2 to q + run/2 with its rise labeled)`, trend = null`
  (a key: a small arrow at that curve's dot pointing the way the curve goes as q grows)`, keyStep }`.
- Returns `cur`: `q()`, `setQ(q)` (instant, silent), `toQ(q, { runTime = 1.2 })` → Anim (a sweep; no events), `handle`
  (the `CH10.handle`), `readout`, `on('change' | 'release', fn)` with `{ q }`, `releases` (`[{ q, moved }]`), `lock()`,
  `unlock()`, `show()`, `hide()`, `destroy()`, `mobs`.
- Guess mode (`guess: true`; the W widget contract, so `ctx.ask(cur)` works): `draft` (a property: `undefined` until the
  first release, then the released q), `setDraft(q)` (places and commits), `judge(truth, tol)` → `'right' | 'wrong'`,
  `reveal(truth, { tol, label, markWrong = false, runTime = 1 })` → Anim (a blue vertical line at the truth with its
  label; a green ✓ beside the handle within `tol`; the yellow line stays), `judged()`.
- Explore pattern: `done: () => …cur.releases…`; after the explore store `cur.q()`; on a rebuild `cur.setQ(saved)` then
  `lock()`.

### 4.7 `MICRO.priceLine(target, opts)`: P = MR = D [step 2 static; step 3 drag, guess and marks]

- `target`: an `ax`, `panels` (drawn on the per-unit panel) or `firmMarket` (drawn across both panels at the same price).
- `opts`: `{ id = 'p', p, color = '#EE8FC6', label = '\\mathrm{P} = \\mathrm{MR} = \\mathrm{D}', drag = false,
  range, snap = 0.5, guess = false, schedule }`. The handle sits on the dollar axis.
- Returns `pl`: `p()`, `setP(p)`, `toP(p, { runTime })` → Anim, `handle`, `on`, `releases`, `lock()`, `unlock()`,
  guess mode as the cursor (`draft`, `setDraft`, `judge(truth, tol)` in dollars, `reveal`), `optimum()` → a function
  point at (`S.qAtPrice(p)`, p), `mark('breakEven' | 'shutDown', { label, runTime = 0.8 })` → Anim (a gray dashed line at
  `S.breakEven().value` or `S.shutDown().value`, its value labeled on the dollar axis, a white dot at the curve's lowest
  point), `show()`, `hide()`, `mobs`.

### 4.8 `MICRO.profitRect(ax, opts)`: the profit or loss rectangle [step 3]

- `opts`: `{ p: () => number, q: () => number, atc: (q) => number, label = true, value = true }`.
- Live every frame: the rectangle from quantity 0 to q, between `atc(q)` and p; white outline 1.5 px, white fill 0.15;
  "profit" or "loss" centered (white, 15 px) with its value under it (`$18.00`, `−$14.00`); when |p − atc(q)| is under
  0.5% of p it collapses to a white line labeled "break-even". Never green or red.
- Returns `{ show({ runTime = 0.8 }), hide(), value()` (signed (p − atc(q))·q)`, kind()` → `'profit' | 'loss' |
  'break-even'`, mobs }`.

### 4.9 `MICRO.firmMarket(scene, opts)`: the market beside the firm [step 3]

- `opts`: `{ market` (axes opts)`, firm` (axes opts; box (0, 0)–(10, 6))`, layout = 'auto' }`. Side by side: market at
  (−12.4, 0)–(−2.4, 6), left of the firm; stacked: market at (0, 7.6)–(10, 13.6), above it. Both use the same dollar
  window; each has its own quantity window and title (the market's in the industry's units).
- Returns `{ market: ax, firm: ax, layout, show(), hide(), region(), priceLine(opts) }`; market supply and demand are
  `market.curve(...)` (straight ones through `MICRO.line`, the industry supply through `MICRO.industrySupply(...).param`),
  and a supply shift is `curve.morphTo(...)` (lesson 9).

### 4.10 Replay and events

- Every object rebuilds the same picture on an instant replay: dropped dots, filled cells, scrolled windows and
  highlighted rows are state that `finish()` sets.
- Only handles and pager keys emit events. `ctx.poke()` is called from `cur.on('change')` / `pl.on('change')` by the
  lesson, as with `CH10.handle`.

### 4.11 Browser tests (`lessons/shared/test/micro-ui.test.mjs`, fixture `lessons/shared/test/fixture-micro`)

| Check | Expect |
| --- | --- |
| `panels` with `'auto'` at 1093×530, 1280×630, 844×390 / at 360×740, 390×844 | `'side'` / `'stack'`; the per-unit panel's plot area projects from world (0, 0)–(10, 6) in all five |
| the salsa family drawn on the per-unit panel; sample the drawn MC and ATC polylines | they cross within 1.5 px of M's screen point; ATC's lowest drawn vertex within 1.5 px of M |
| the ATC–AVC gap at q = 1, 4, 9 in screen px | equals the AFC curve's height above the axis within 1 px |
| `tbl.drop('r4', ax, { q: 'q', c: 'atc' })`, never played, `finish()` | a dot at the screen point of (4, 75) within 0.5 px |
| `table` at 360×740 | at most 3 rows and 3 columns visible; no cell outside the stage |
| `cursor` with `snap: 0.25`, `h.drag` to world x = 5.455 on the realistic axes | `cur.q()` = 6; readout "AVC" `$27.00` |
| cursor guess mode: `ctx.ask` resolves on the first release; `reveal(6, { tol: 0.5 })` with q = 6 / q = 4 | ✓ shown / no mark (no ✗ without `markWrong`) |
| every handle | `[data-handle]` with role slider and an `aria-valuetext`; arrow keys step `keyStep` |
| any kit mob other than handles and pager keys | `pointer-events: none` |
| a rebuild of each fixture beat (`player.goTo` the same beat) | the same dots, cells, readout texts and window as the first build |
| colors used by every kit object in the fixture | none is `#83c167` or `#fc6255` |

### 4.12 When each piece is built, and who uses what

- **Step 1, with the pilot** (built and reviewed before lesson 4): `COLORS`, `fmt`, `fmtCol`, `smooth`, `production`,
  `costs` (all three forms, `fromProduction`, `rows`, `steps`, `row`, `at`, `curve`, `min`, `interiorMin`), `axes`
  (everything but `curve.morphTo` and parametric curves), `panels`, `table`, `cursor` (all of it).
- **Step 2, before lessons 1–3:** `priceLine` (static), `costs.qAtPrice`, `breakEven`, `shutDown`, `tr`, `profit`.
- **Step 3, before lessons 5–9:** `curve.morphTo`, parametric curves, `line`, `meet`, `lowerEnvelope`,
  `industrySupply`, `priceLine` drag, guess and marks, `profitRect`, `firmMarket`.

| Piece | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `fmt`, `fmtCol` | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ |
| `table` (arrows, drop) | ✓ (no graph) | ✓ | ✓ | ✓ | ✓ | ✓ (no graph) | ✓ | ✓ | ✓ |
| `production` | | | ✓ | ✓ | | | | | |
| `costs` (table forms, min) | | ✓ | | ✓ | ✓ (two FCs) | | ✓ | ✓ | ✓ |
| `costs` function form | | | | ✓ | likely (§6, item 10) | | | | |
| `axes`, `curve`, `dots`, `point`, `vline`/`hline` | | ✓ | ✓ | ✓ | ✓ | | ✓ | ✓ | ✓ |
| `legs`, `brace`, `marker` | | | ✓ (legs) | ✓ | | | | | |
| `panels` | | maybe | ✓ (TP over MP) | ✓ | | | | | |
| `cursor` | | ✓ (MR vs MC) | ✓ | ✓ | ✓ | | ✓ | ✓ | |
| `qAtPrice`, `profit`, `breakEven`, `shutDown` | | ✓ | | | | | ✓ | ✓ | ✓ |
| `priceLine` static / drag, guess, marks | | static | | | | | static | ✓ | ✓ |
| `profitRect` | | | | | | | maybe | ✓ | ✓ |
| `lowerEnvelope`, `curve.morphTo` | | | | | ✓ | | | | ✓ (morphTo) |
| `firmMarket`, `line`, `meet`, `industrySupply` | | | | | | | ✓ (firmMarket) | | ✓ |

Lesson-only pieces stay in each lesson's `src/figures.js`: lesson 4's field-and-workers sketch, the salsa kitchen and its
task chips, the grade cards and the pie stand; other lessons' sketches likewise.

---

## 5. Quotes (all nine lessons)

Entries for `lessons/shared/quotes.json`, keyed by folder name, in its shape. None repeats an existing entry (the file
has 108 entries and no economist). Each `ask` and `answer` uses the lesson's own example from its brief, so the quote
beat sets up the hook. The quote-beat builder checks every `text` against a printed edition before the lesson ships;
entries marked **check** in the table below need that most.

```json
{
  "micro-03-1-defining-profit": {
    "text": "The cost of a thing is the amount of what I will call life which is required to be exchanged for it, immediately or in the long run.",
    "who": "Henry David Thoreau (1817–1862)",
    "source": "Walden; or, Life in the Woods, “Economy”, 1854",
    "attributed": false,
    "ask": "You could take a job right after high school or go to college. By Thoreau's measure, what does a year of college cost besides tuition?",
    "answer": "The year itself: the pay you would have earned at the job. That money is never paid out, but it is given up, so it is a real cost."
  },
  "micro-03-2-profit-maximization": {
    "text": "It is not from the benevolence of the butcher, the brewer, or the baker, that we expect our dinner, but from their regard to their own interest.",
    "who": "Adam Smith (1723–1790)",
    "source": "The Wealth of Nations, Book I, chapter 2, 1776",
    "attributed": false,
    "ask": "A tomato farm sells its tomatoes at $18 a bushel. If it grows them out of regard to its own interest, how does it decide how many bushels to grow?",
    "answer": "It keeps adding bushels while each one adds more to revenue than to cost. The 5th bushel adds $16 of cost and the 6th adds $20, so at $18 it grows 5."
  },
  "micro-03-3-the-production-function": {
    "text": "Population, when unchecked, increases in a geometrical ratio. Subsistence increases only in an arithmetical ratio.",
    "who": "Thomas Robert Malthus (1766–1834)",
    "source": "An Essay on the Principle of Population, chapter 1, 1798",
    "attributed": false,
    "ask": "A wheat farm has 10 acres and keeps hiring. Its workers add 19 bushels, then 17, then 15. Why did Malthus fear food would fall behind?",
    "answer": "Land is fixed. Each new worker on the same land adds fewer bushels than the one before, so output grows more slowly than the number of people."
  },
  "micro-03-4-firm-costs": {
    "text": "One man draws out the wire, another straights it, a third cuts it, a fourth points it, a fifth grinds it at the top for receiving the head.",
    "who": "Adam Smith (1723–1790)",
    "source": "The Wealth of Nations, Book I, chapter 1, 1776",
    "attributed": false,
    "ask": "In Smith's pin workshop each worker does one step. In a small salsa kitchen, why might the first few added workers make each extra case cheaper?",
    "answer": "With more hands, each worker can stick to a few tasks and get quick at them. So at first each extra case costs less, before crowding makes it cost more."
  },
  "micro-03-5-long-run-costs-and-economies-of-scale": {
    "text": "Any customer can have a car painted any colour that he wants so long as it is black.",
    "who": "Henry Ford (1863–1947)",
    "source": "My Life and Work (with Samuel Crowther), 1922",
    "attributed": false,
    "ask": "Ford built one model, in one color, by the million. What happens to a firm's average cost when it grows that big?",
    "answer": "Up to a point it falls: big equipment and a long run of identical work spread costs over far more units. That fall is economies of scale."
  },
  "micro-03-6-introduction-to-market-structure": {
    "text": "The price of monopoly is upon every occasion the highest which can be got. The natural price, or the price of free competition, on the contrary, is the lowest which can be taken, not upon every occasion indeed, but for any considerable time together.",
    "who": "Adam Smith (1723–1790)",
    "source": "The Wealth of Nations, Book I, chapter 7, 1776",
    "attributed": false,
    "ask": "Smith puts a single seller and a crowd of sellers at opposite ends. Which one charges the highest price, and which the lowest?",
    "answer": "The single seller, a monopoly, charges the highest price buyers will pay. Many sellers competing push the price as low as it can stay over time."
  },
  "micro-03-7-introduction-to-perfect-competition": {
    "text": "We must look at the price system as such a mechanism for communicating information if we want to understand its real function.",
    "who": "Friedrich A. Hayek (1899–1992)",
    "source": "“The Use of Knowledge in Society”, American Economic Review, 1945",
    "attributed": false,
    "ask": "One tomato farm among many can't change the market price of $18 a bushel. What does that price tell the farm?",
    "answer": "How much to grow. The farm adds bushels while each costs less than $18 to grow, so the price alone tells it to grow 5."
  },
  "micro-03-8-graphing-perfect-competition": {
    "text": "In commerce bygones are for ever bygones; and we are always starting clear at each moment, judging the values of things with a view to future utility.",
    "who": "William Stanley Jevons (1835–1882)",
    "source": "The Theory of Political Economy, chapter IV, 1871",
    "attributed": false,
    "ask": "At $10 a bushel a tomato farm that grows 3 bushels loses $14. Its land and equipment cost $14 whatever it does. Should it keep growing?",
    "answer": "Closing still costs the $14, a bygone. The $10 price just covers the cost of growing each bushel, so growing loses no more than closing."
  },
  "micro-03-9-long-run-outcomes-in-perfect-competition": {
    "text": "As a general rule, the shorter the period which we are considering, the greater must be the share of our attention which is given to the influence of demand on value; and the longer the period, the more important will be the influence of cost of production on value.",
    "who": "Alfred Marshall (1842–1924)",
    "source": "Principles of Economics, Book V, chapter III, 1890",
    "attributed": false,
    "ask": "Tomatoes sell for $18 a bushel and farms make a profit. In the long run, what decides the price tomatoes settle at?",
    "answer": "Cost. Profit draws new farms in, and the price falls until it equals the lowest average total cost, $14, where profit is zero."
  }
}
```

| Lesson | Quote, in one line | Status |
| --- | --- | --- |
| 1 | Thoreau: the cost of a thing is the life exchanged for it (*Walden*, 1854) | sure |
| 2 | Smith: not from the benevolence of the butcher (1776) | sure |
| 3 | Malthus: population geometric, subsistence arithmetic (1798) | sure |
| 4 | Smith: the pin workshop, one man draws out the wire (1776) | sure; Smith's "straights" is his word, not a typo |
| 5 | Ford: any color so long as it is black (1922) | **check**: wording is sure; the 1922 edition's spelling ("colour" or "color") is not. Keep the printed spelling; if the US-spelling lint reads quotes.json, the lint needs a quote exemption (D12) |
| 6 | Smith: the price of monopoly is the highest which can be got (1776) | sure in substance; **check** the commas around "indeed" |
| 7 | Hayek: the price system as a mechanism for communicating information (1945) | **check**: confident of the sense, less sure of the exact words; the sentence continues after "function" in the original, so the entry ends at "function." |
| 8 | Jevons: bygones are for ever bygones (1871) | sure; "for ever" is the original's two words (old usage, not UK spelling) |
| 9 | Marshall: the shorter the period, the more demand; the longer, the more cost (1890) | **check**: the original sentence begins "Thus we may conclude that, as a general rule"; the entry starts at "As a general rule". Confirm the chapter in the 8th edition |

Every ask and answer was checked against its lesson's numbers: tomato farm at $18: MC of the 5th bushel $16, of the 6th
$20, so 5 bushels; at $10: TR = 10 × 3 = $30, TC = $44, loss $14 = FC, and AVC at 3 bushels = (44 − 14) ÷ 3 = $10; long
run: price falls to the minimum ATC, 56 ÷ 4 = $14; wheat farm: 19, 17, 15 extra bushels.

---

## 6. Not in the book (whole unit)

Anything a lesson shows that the course book does not, beyond the allowed changes (a different number, a measurement of
the book's own figure, the book's figure drawn in a new way). Each item names its lesson, what it is, and a
recommendation. Items 1–6 are the pilot's; items 7–13 are for parts 2 and 3, which must list them again in their own
plans with the owner's answers.

| # | Lesson | What | Recommendation |
| --- | --- | --- | --- |
| 1 | 4 | **The measured "realistic" schedule**: FC $256, VC = Q³ − 12Q² + 63Q, giving an MC swoosh (lowest at 4 units, $15), AVC lowest at 6 units ($27) and ATC lowest at 8 units ($63), used for `real-curves` and `avc-low-drag`. The book's figure has no numbers. | **Keep.** The owner approved measuring the book's realistic figure; the numbers are generic ("units", "cost per unit"), never the salsa maker's (D9). |
| 2 | 4 | The wheat farm's cost per extra bushel ($200 ÷ 19 … $200 ÷ 5) and average cost per bushel ($31.58 … $20.83), used in `per-bushel` and `resolve`. The book gives the farm's TC table only. | **Keep.** They are measurements of the book's own TC curve (its slope and its height ÷ Q). |
| 3 | 4 | GPA numbers 3.4 and 3.0 in `gpa-guess` and `averaging`. | **Keep.** The book makes the grade comparison; only the numbers are ours (an allowed change). |
| 4 | 4 (all) | The quantity cursor, its readouts and compare chip, the AFC gap brace, the effect arrows, and rows dropping from the table onto the graph. | **Keep.** The book's figures shown in a new way; listed so the owner sees them. |
| 5 | 4 | The salsa kitchen's five task chips regrouping among workers (`specialize`). | **Keep.** Our drawing of the book's own specialization sentence; no new idea. |
| 6 | 4 | Point names B–I on the farm's per-bushel curve and the name M for the salsa minimum. | **Keep.** The book names points on both figures; our letters may differ (an allowed change). |
| 7 | 1 | Dollar bars comparing accounting and economic profit. | **Cut.** A new chart type; the book's own table, built row by row, makes the same point. |
| 8 | 2 | A profit-against-quantity curve beside the MR/MC table. | **Cut.** Not in the book; the table's profit column and the MR = MC crossing already carry the idea. |
| 9 | 3 | Values of total and marginal product read off the book's unnumbered figure, if part 2 needs more than the table. | **Keep if needed**, as a measurement; part 2 lists the values. |
| 10 | 5 | **A measured long-run ATC family**: short-run ATC curves for several plant sizes and their lower envelope, with numbers fitted to the book's unnumbered figure (the function form of `MICRO.costs`, `MICRO.lowerEnvelope`). | **Keep**, same approach as the pilot's item 1, but it needs the owner's OK for this lesson too. Without it, lesson 5 shows the book's two salsa tables and a drawn, unnumbered envelope. |
| 11 | 6 | Market-share bars for the concentration ratio and HHI. | **Cut.** Use `MICRO.table` with the book's shares. |
| 12 | 8–9 | Market demand and supply numbers read off the book's market figure (the firm's side is the tomato table). | **Keep**, as a measurement; part 3 lists them. |
| 13 | 9 | A Fewer/More stepper for the number of farms (100 → more), redrawing industry supply. Dragging the price line or the cursor is the book's figure; a firm-count control is not. | **Ask the owner.** Recommend a two-button stepper (not a slider) moving through the book's own stages (price $18 → $16 → $14). |

---

## 7. Decisions

Each settles an open question, says why, and what it costs if wrong.

- **D1 Scope of part 1.** Rules, the pilot, the kit for all nine lessons, the quotes, the whole unit's "Not in the
  book", and these decisions; lessons 1–3 in part 2 and 5–9 in part 3. *Why:* the pilot proves the kit and the rules
  before eight more lessons lean on them. *If wrong:* parts 2–3 may need kit pieces not listed; they add to `MICRO`,
  never fork it (§4).
- **D2 The book's company and character names are dropped** ("a wheat farm", "a small salsa maker", "a roadside pie
  stand", "a tomato farm"). *Why:* the names belong to the book and would point at it; plain names read as fast. *If
  wrong:* a caption find-and-replace; no layout changes.
- **D3 Two panels side by side on wide stages, stacked on upright phones** (§2.6), where the design shows the totals
  graph above the per-unit graph. *Why:* on a 1093 × 530 laptop, two stacked panels plus the caption leave each panel too
  short for readable tick numbers; the per-unit panel stays at (0, 0)–(10, 6) on every screen, so the checker's
  figure box is fixed. *If wrong:* `layout: 'stack'` everywhere is one option change; directions already avoid "upper"
  and "lower" (§2.5).
- **D4 How table schedules are smoothed** (§4.2): monotone Hermite curves, ATC defined as AVC + AFC, MC forced through
  the averages' lowest rows. *Why:* the book's rule "MC crosses ATC and AVC at their lowest points" must be true on
  screen to the pixel; a plain spline through the midpoints misses by several px and the rule card would look false.
  *If wrong:* values between table rows are our smoothing's (e.g. the tomato MC reads $18 at 5 bushels and 4.5 bushels at
  $16). Every number a caption states is a table row or an exact crossing, never a between-row value, unless the plan
  says it is read off the graph.
- **D5 Your turn: the pie stand's minimum-cost output** (right 4 pies, tempting 5). *Why:* it is the module's own review
  question, it uses the lesson's central idea (a new unit's cost against the average), and 5 has one clear reason to
  tempt (the 5th pie is the first to cost more than the average). *If wrong:* the module's multiple-choice review
  questions can replace beats 38–39 without touching the rest.
- **D6 The hook is the wheat farm's cost per bushel, held to the end.** The owner fixed the wheat-farm opening; the
  question "what happens to cost per bushel as the farm grows?" is the one the lesson's U answers, and `resolve` answers
  it with the farm's own numbers. *If wrong:* the hook could ask about total cost instead, but then `resolve` would only
  repeat `tc-curve`.
- **D7 Already taught, for the pilot** (built before lessons 1–3): the production function gets the owner's one
  show-and-explain beat (`production`); diminishing returns gets one recall beat (`fewer-bushels`); "marginal" is recalled
  in a phrase in `mc-define`; Δ is explained on first use ("the change in"); slope counts as high-school algebra; the
  owned-land opportunity-cost point goes to the guide, not the stage. *Why:* §2.8. *If wrong:* when lessons 1–3 exist the
  recall phrases stay harmless.
- **D8 The confession** takes back the salsa numbers' MC rising from the first case and its AVC with no lowest point.
  *Why:* the process doc allows "I have to confess" only where the lesson takes something back; this is the one place in
  lesson 4. *If wrong:* the beat becomes a plain "Real firms usually differ" caption.
- **D9 The realistic schedule is generic** (axes "Quantity" and "Cost per unit"), FC $256, VC = Q³ − 12Q² + 63Q. *Why:*
  the book's realistic figure has no numbers and is not the salsa maker's; this cubic gives whole-number lowest points
  (MC at 4, AVC at 6, ATC at 8) so readouts land on clean values, and its shape matches the book's figure. *If wrong:* the
  numbers can change in `numbers.test.mjs` and §3.3 alone; the beats only quote 6, $27, 8, $63 and 4.
- **D10 Not the unit review's car-maker table.** It has a swoosh MC and a U-shaped AVC in the book's own numbers, but it
  comes from the unit review rather than this module, and its MC between rows does not meet AVC at the table's lowest
  row (AVC lowest at 4 units, $22.50) without our smoothing. *Recommend* the measured schedule (§6, item 1). *If the
  owner prefers book numbers only:* swap the schedule in `real-curves` and `avc-low-drag`; the drag's truth becomes 4.
- **D11 Tolerances**: the cursor ±0.5 unit (half a step, so MC's lowest point, 2 units from the truth, is clearly wrong);
  a tapped point 0.6 world units (on the salsa panel, 0.6 of a case or $25 of cost). *If wrong:* too tight on the phone360 check →
  0.75.
- **D12 Quotes**: three are Smith's (lessons 2, 4, 6) because each is the classic line for its idea; the owner may ask
  part 3 to replace lesson 6's for variety. Ford's spelling: quotes keep the printed text; if the US-spelling lint reads
  `quotes.json`, it needs an exemption for quote `text` (a lint change, outside part 1), or lesson 5 takes another quote.
- **D13 Marginal values are plotted at midpoints** (the book's convention); tables show them between rows; the cursor's
  MC readout reads the smooth curve at the cursor. *If wrong:* none expected; it is the book's own convention.
- **D14 Colors not in the design**: total product white, market supply gold (the sum of the firms' MC curves), market
  demand white. Proposed; parts 2–3 confirm. *If wrong:* `MICRO.COLORS` keys `tp`, and the market curves' `color`.
- **D15 Sorts have 2 or 3 bins** (the engine's limit). Lesson 6's four market structures are sorted in two passes (many
  or few sellers, then identical or different products). *If wrong:* a 4-bin `W.sorter` is a shared-code change outside
  this plan.
- **D16 No new chart types without the owner's OK.** Dollar bars (lesson 1), a profit curve (lesson 2) and share bars
  (lesson 6) are recommended cut (§6). *If wrong:* each is a small lesson-local figure.
- **D17 Lesson 4 is long**: 1 + 41 beats, about 28 minutes, the longest in the unit, because the module defines seven
  measures and how they relate. One lesson per module rules out a split. *If too long:* cut `mc-slope`, `two-effects`,
  `gap-explore` and `afc`'s separate beat (merging it into `avc`), about 4 minutes, without losing an idea the takeaway
  lists.
- **D18 Units**: salsa in cases per day, pies per day, wheat in bushels with no time unit (the book gives none).
- **D19 A second use of gold and teal** in the grade scene only (new grade gold, average teal), with no cost curve on
  stage. *If wrong:* white cards with a gray average, losing the link to MC and ATC.
- **D20 The kit colors curves by key by default** (`MICRO.COLORS`), unlike the Geometry kits, because the course fixes
  one color per quantity; a lesson may still pass `color`.
- **D21 The wheat farm's cost per extra bushel** is shown in `per-bushel` before MC is named, so "the total cost curve
  gets steeper" has a number on it ($10.53 for the 1st worker's bushels, $40 for the 8th's). A measurement (§6, item 2).
- **D22 Tables never share the stage with two panels** except as a 2-row strip; 4 rows on laptops, 3 on phones. *Why:*
  the laptop stage cannot hold both readably. *If wrong:* `MICRO.table`'s `window` and `place` options.
- **D23 Reuse first**: handles, readouts, cards, lists, picks and taps are the existing widgets; `MICRO.table` is new
  because `CH16.table` cannot show marginal arrows, scroll, or drop rows onto a graph. *If wrong:* `CH16.table` grows
  instead; the lesson calls stay the same shape.
- **D24 MC is hidden from `per-case-need` until `cross-guess` reveals it**, so the tap guess is a real guess. *If wrong:*
  leaving MC on stage gives the answer away.
- **D25 The your turn's arrows** show each pie's cost rounded to the cent, half up ($3.375 → $3.38, $5.0625 → $5.06,
  $7.59375 → $7.59), as `MICRO.fmt` does; the averages are rounded the same way ($4.583… → $4.58, $4.4375 → $4.44).

**For the owner to see first:** D3 (layout departs from the design's stacked panels), D9–D10 (the generic realistic
schedule over the car-maker table), §6 items 10 and 13 (lesson 5's measured envelope and lesson 9's farm-count stepper
need an OK), D12 (Ford's spelling and three Smith quotes), D17 (lesson 4's length).

---

## 8. Rulings (the owner delegated every approval for this unit on 14 December)

The owner asked for the unit to be built through to the end without stopping for approvals. These rulings settle what
§6 and §7 left for the owner. Each is reported to the owner at the end.

- **R1 The realistic schedule is re-measured:** VC = Q³ − 12Q² + 63Q, FC = $256 (MC lowest at 4 units, $15; AVC lowest at
  6 units, $27; ATC lowest at 8 units, $63). Measured off the book's figure: its lowest points sit at about 1 : 1.6 : 2.2
  along the quantity axis and about 1 : 1.8 : 3.4 up the cost axis; the earlier 60Q schedule gave heights 1 : 2 : 5, and
  this one gives 1 : 1.8 : 4.2, the closest whole-number cubic. The labels stay generic ("Quantity", "Cost per unit"),
  because the book's figure is itself unlabeled.
- **R2 D3 accepted:** panels side by side on wide stages, stacked on upright phones.
- **R3 §6:** items 1–6, 9 and 12 kept. Item 10 kept: lesson 5's long-run family is measured off the book's figure, the
  same approach the owner chose for item 1. Items 7, 8 and 11 cut, as recommended. Item 13 kept as recommended: a
  two-button Fewer/More stepper through the book's own stages ($18 → $16 → $14), not a slider.
- **R4 D12:** all nine quotes stand. Ford keeps the printed "colour", following the existing precedent of printed
  spellings in quotes ("centre" in the Geometry quotes); the US-spelling lint reads lesson text, not `quotes.json`.
  Three quotes from Smith stay, because each is the classic line for its lesson's idea. Hayek's wording was checked
  against published excerpts. Marshall's source is Book V, chapter III, and his entry starts mid-sentence at "As a
  general rule".
- **R5 D17:** lesson 4 keeps all 41 beats (under the 45-beat cap). The listed cuts are held in reserve in case the
  review finds the lesson drags.
