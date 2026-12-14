# AP Microeconomics: course design (Unit 3)

## Intent

QuantL gets its first course outside mathematics: **AP Microeconomics**. It starts with Unit 3 of the AP course,
**production, cost, and the perfect competition model**. Like Geometry and Algebra 2 & Precalculus, it follows one
course book, section by section, and every section becomes a full 3Blue1Brown-style lesson. That means a quote, the
book's everyday opening posed as a question, guesses before reveals, the picture before the name, one "your turn", a
takeaway, a teaser, a teacher's guide and an end-of-lesson summary.

Unit 3 is where AP Micro stops being words and becomes graphs. Students meet a family of cost curves (MC, ATC, AVC,
AFC) and a firm's graph with a price line and a shaded profit rectangle, and are expected to draw and read them under
exam pressure. Textbooks show these as finished, static drawings, and students memorize the shapes ("MC crosses ATC at
its lowest point") without seeing why. These lessons build each curve from the book's own tables, one unit of output
at a time. The learner drags output or price and watches the curves, totals and the profit rectangle respond, so the
shapes follow from the numbers instead of being memorized.

The audience is the same as the other courses: mostly high schoolers on Windows laptops and phones, here in an AP
Microeconomics class or studying for the exam alone.

## Goals

- **Nine lessons, one per course-book module, in book order** (list below). In this book a "module" is the unit the
  other courses call a section: one topic, its own learning goals, its own practice questions. Each lesson's title is
  the module's heading.
- **A shared economics graph kit** (below), designed with the pilot and used by all nine lessons. Later units (market
  structures, factor markets) will reuse it.
- **A pilot first:** lesson 4, *Firm Costs*. It is built on the kit and shown to the owner with screenshots and its
  teacher's guide before anything else is built.
- Everything the other courses' lessons have: Learn and Teach modes, the teacher's guide, the end-of-lesson summary,
  a quote, progress saved on the device, and every check in the process doc.

## Non-goals

- **Only Unit 3.** No lessons for the book's other modules (supply and demand, elasticity, consumer choice, monopoly,
  oligopoly, factor markets, market failure). They wait for their own requests.
- **No macroeconomics.** The course book covers both halves of the AP course; this course uses only its micro modules.
- **No section reviews, "economics by example" pages or AP-review question sets as lessons.** Their exercises are a
  source for each lesson's one "your turn", as exercises are in the other courses.
- **No home-page or course-listing changes in this work.** The site lists lessons by a folder-name pattern that these
  folders don't match (see "Where the course appears on the site"), so they are reachable only by direct link until the
  owner decides how the course appears.
- **No change to Geometry, and no edit to any shared engine file** (`build.mjs`, `player.js`, `engine.js`,
  `widgets.js`, …). The kit loads per lesson, so Geometry pages stay byte-for-byte identical. This also keeps this work
  from colliding with the Algebra 2 & Precalculus kit, which is still being built on a branch that hasn't been pushed.
- **Two agent tools get small, additive edits (my call), and nothing else shared does:**
  - `taught.mjs` today throws on any folder name that isn't `NN-M-name`. It learns `micro-03-M-name` and lists only
    this course's earlier lessons for a micro lesson.
  - `lint.mjs` bans only the Geometry book's author and "page N" / "exercise N". For `micro-` folders it also bans
    this book's authors (written as escaped characters, as the existing pattern does, so the names never appear in plain
    text in the repo) and this book's own numbering: "Module N", "Table N.N", "Figure N.N", "Section N".
  - Neither edit changes a Geometry result: the build check compares Geometry pages before and after.

## Anti-goals

These would make the course a failure even if every lesson builds and passes its checks:

- **A cost graph that lies.** MC that misses the lowest point of ATC or AVC; an AVC-to-ATC gap that doesn't shrink
  as output grows (the gap is AFC); a firm demand line that isn't horizontal in perfect competition; a profit rectangle
  whose height isn't P − ATC at the chosen quantity. The kit draws every cost curve from one cost schedule, so these
  relationships hold by construction. No lesson hand-draws a cost curve.
- **Memorize-the-shape teaching.** Every curve is built from numbers first (a table row becoming a point), and every
  "always true" claim (MC crosses ATC at its minimum; a firm keeps producing at a loss as long as P ≥ AVC) is shown with
  a live figure the learner drags before it is named. The "move it and watch" habit carries most of this course.
- **A wall of tables.** The book's tables are long. A lesson shows a table a few rows at a time, highlights the row
  that matches the figure, and draws marginal values as arrows between rows. It never puts a full 10-row, 7-column
  table on a phone.
- **Generic examples.** The hooks are the book's own: the college-or-job decision, the organic tomato farm, the wheat
  farm with fixed land, the salsa maker's costs. Numbers and names may change. A made-up "widget factory" stand-in is
  a failure.
- **Copying the book.** The same rules as the other courses: no text, figures or exercise wording; no page, module or
  exercise numbers anywhere a person can see; the book and its authors are never named anywhere visible or in the
  repository.

## Constraints

- **The book:** the owner's course book, downloaded into the session scratchpad and cut into one brief per module. It
  is never committed: the repository is public. Plans, code, comments, guides and commit messages call it "the course
  book".
- **Its text is clean:** the PDF has a real text layer, so briefs need no OCR. Tables and figure labels come out of
  order in the briefs, and planners rebuild each table from the text around it and say where they did.
- **US spelling. "I have to confess" only where a lesson takes something back.**
- **Colors:** the process doc's rules (black background; yellow guess; blue truth; green and red only for right and
  wrong; one color per quantity per lesson), plus the course-wide assignments below.
- **Devices and text limits:** the process doc's screens and caption limits, unchanged.
- **Lessons' security policy:** single built pages, hashed scripts and styles, `data:` images only, no network calls.

## Approaches

1. **Per-lesson kit file, no change to shared engine files (chosen, my call).** The kit is one file,
   `lessons/shared/src/micro.js` (`window.MICRO`). Each lesson loads it by listing `"../shared/src/micro.js"` first in
   `scripts` and `guide.scripts`, the way Chapter 15 and 16 lessons load `ch15.js` and `ch16.js` today. No build change,
   Geometry pages stay identical, and nothing touches the files the unpushed Algebra 2 kit work is changing.
2. **A `"course": "micro"` key in `lesson.config.json`, like the Algebra 2 course's `"course": "ap"`.** Cleaner once
   both courses exist, but that mechanism is only on an unpushed branch. Adding it here would mean writing the same
   `build.mjs` change twice and resolving the conflict later. When the Algebra 2 branch merges, switching these nine
   lessons to a course key is a one-line change per lesson.
3. **Plain Geometry widgets only, no kit.** Geometry's widgets (choices, number lines, drag points) have no economic
   axes, curve families or tables. Nine lessons would each redraw the same cost curves and drift apart, which is the
   "graph that lies" failure.

## The lessons

Folders sit next to the others in `lessons/`, named `micro-03-M-slug`. The `03` is the AP course's unit number, not the
book's. The `micro-` prefix keeps them apart wherever a folder name is a key (saved progress, quotes, thumbnails, the
site's `/learn/<dir>/` pages).

| # | Folder | Title (the module's heading) | The book's example (our words) |
|---|---|---|---|
| 1 | `micro-03-1-defining-profit` | Defining Profit | a graduate weighing college against a job; explicit and implicit costs; accounting, economic and normal profit |
| 2 | `micro-03-2-profit-maximization` | Profit Maximization | a family's organic tomato farm choosing how much to grow, one more unit at a time |
| 3 | `micro-03-3-the-production-function` | The Production Function | a wheat farm with fixed land hiring one more worker at a time; diminishing returns |
| 4 | `micro-03-4-firm-costs` | Firm Costs | a small salsa maker's fixed, variable, total, average and marginal costs |
| 5 | `micro-03-5-long-run-costs-and-economies-of-scale` | Long-Run Costs and Economies of Scale | the salsa maker deciding whether to add more food-preparation equipment |
| 6 | `micro-03-6-introduction-to-market-structure` | Introduction to Market Structure | the four market types, sorted by number of sellers, product sameness and ease of entry |
| 7 | `micro-03-7-introduction-to-perfect-competition` | Introduction to Perfect Competition | the tomato farm as one of many price-taking farms |
| 8 | `micro-03-8-graphing-perfect-competition` | Graphing Perfect Competition | the tomato farm's profit, loss and shut-down decision on one graph |
| 9 | `micro-03-9-long-run-outcomes-in-perfect-competition` | Long-Run Outcomes in Perfect Competition | farms entering and leaving the tomato industry until profit is zero |

The example column is a pointer for the planner, not the plan. The chapter plan traces every example to its line in
the brief.

**Book order, not AP order (process rule).** The book teaches profit (lessons 1–2) before production and costs
(3–5). The AP course framework lists production first. The lessons follow the book, and the teacher's guide for
lessons 1 and 3 says so, for teachers working from the framework.

**Lesson 6 stays in.** The survey of the four market types sits between costs and perfect competition in the book,
and lesson 7 leans on it. The AP framework treats most of it as Unit 4's opening. The lesson stays short on the three
other market types: what tells them apart, not how they behave.

## What every lesson shares

The process doc's rules, unchanged: the beat shape, the four habits and their limits, the first-timer rules, the
replay rule, the text limits, the files per lesson, the checks and the review.

**What counts as "already taught".** Every earlier QuantL lesson is mathematics, so `taught.mjs` lists no economics.
The rule for this course (my call): a lesson assumes only everyday ideas (money, prices, a business, hiring someone)
and the earlier lessons of this course. An idea from AP Units 1–2 that the book takes as known (opportunity cost, a
supply curve, "marginal") gets a short show-and-explain beat the first time a lesson uses it. One beat, not a review
lesson. The planner lists each one under "Decisions".

### Colors in this course

The same quantity keeps the same color in every lesson, because these curves recur across all nine, and students
should learn them once. A total and its average share a color: the average is the total divided by quantity, and the
total is drawn in an upper panel, the average in a lower one.

| What | Color |
|---|---|
| Axes, grid, tick labels | gray `#888888` |
| A guess (a dragged point, a predicted curve, a picked answer) | yellow `#FFFF00` |
| The true curve or value, revealed after a guess | blue `#58C4DD` |
| Marginal cost MC, and marginal product MP (its mirror image) | gold `#F0AC5F` |
| Total cost TC and average total cost ATC | teal `#5CD0B3` |
| Variable cost VC and average variable cost AVC | lavender `#C08CE8` |
| Fixed cost FC and average fixed cost AFC | periwinkle `#8C93F5` |
| Price, marginal revenue, the firm's demand line (P = MR = D), total revenue TR | pink `#EE8FC6` |
| The profit or loss rectangle | white at low opacity, outlined, labeled "profit" or "loss" |
| Right / wrong, and nothing else | green `#83c167` / red `#fc6255` |

My call on the profit rectangle: textbooks shade profit green and loss red, but those two colors mean only right and
wrong here. The rectangle is neutral, and its label and its sign say which it is.

In equations a symbol takes its curve's color (`ATC = TC / Q` has ATC and TC in teal), at most three tinted symbols
per caption, per the color-linked captions habit.

### Notation

- Quantity of output `Q`; quantity of labor `L`; price `P`; dollar amounts with `$` and two decimals only where cents
  matter.
- Abbreviations as the AP exam writes them: TR, TC, FC, VC, ATC, AVC, AFC, MC, MR, MP (or MPL), TP. Each one is
  spelled out in words the first time it appears in a lesson, and in the caption under the figure, not only in the
  narration.
- Changes written with Δ ("change in"), shown in words the first time: `MC = ΔTC / ΔQ`.
- The chapter plan adds a notation table for anything else.

## The economics graph kit (`micro.js`)

One file, `window.MICRO`, loaded per lesson. Pure helpers (cost schedules, marginal and average values, minimum
points) also load in Node and have unit tests, like `geom.js`. The names below are proposals: the builder may rename
them, and the API goes into `LESSON_TEMPLATE.md` as a new section like the per-chapter ones.

- **Economic axes:** first quadrant only, axis titles in words ("Quantity of salsa (cases)", "Cost per case ($)"),
  ticks that re-space as the window changes, an animated change of window. Two panels can be stacked (totals above,
  averages and marginals below) and share one quantity axis, so a vertical line at Q goes through both.
- **A cost schedule** built from the book's table (quantity → TC, or fixed cost plus VC). It computes FC, VC, TC, AFC,
  AVC, ATC and MC, with MC plotted at the midpoint between quantities, as the book plots it, and draws any of them as
  smooth curves through the table points. Because every curve comes from one schedule, MC meets ATC and AVC at their
  lowest points, and ATC − AVC = AFC, without any lesson arranging it.
- **A production schedule** (labor → output) giving TP and MP, with MP plotted between worker counts.
- **A quantity cursor:** a draggable vertical line at Q, snapping to table quantities or moving freely. It carries live
  readouts of whatever the lesson asks for (TR, TC, profit, ATC at Q). It shows MR and MC at Q side by side, so "produce
  while MR > MC" is something the learner watches.
- **A price line:** a horizontal line P = MR = D that the learner can drag, for the perfect-competition lessons. It
  shows the break-even price (the lowest ATC) and the shut-down price (the lowest AVC) as labeled marks once a lesson
  reveals them.
- **The profit rectangle:** width Q, height P − ATC at Q, redrawn live as the quantity or price moves. It switches
  label between profit and loss and shrinks to a line at break-even.
- **Side-by-side firm and market:** the market's supply and demand on one panel and the firm on the other, sharing
  the price line, for lessons 7–9. The market panel shows supply shifting as firms enter or leave (lesson 9).
- **A stepped table:** shows a few rows at a time, highlights the row at the cursor's quantity, and draws the
  marginal column as arrows between rows. Each new row can drop from the table onto the graph as a point, which is the
  "picture before the name" move for every curve.

**When the kit is built (my call):** the parts the pilot uses (axes and two panels, the production schedule, the cost
schedule, the quantity cursor, the stepped table) are built with the pilot. The rest (production schedule, price line, profit rectangle,
firm-and-market) are added before the lessons that need them, by the kit's one owner lane. Lesson lanes use the kit and
may ask for additions; they never fork it.

### Answers

Unit 3's guesses and "your turn" problems use the answer kinds the engine already has: **pick** (choices, including
numeric choices with tempting wrong values), **sort** (card sorters, for example explicit vs. implicit costs, or the
four market types), and **drag** (place a point, drag the cursor to the profit-maximizing quantity, drag the price
line to the shut-down price, judged within a stated tolerance).

**No typed answers in Unit 3 (my call).** The Algebra 2 course is building a typed-answer keypad on its unpushed
branch. Building a second one here would duplicate it. Every Unit 3 question the book asks has a pick or drag form
("which quantity?" becomes dragging the cursor; "how much profit?" becomes a choice whose wrong options are the
classic mistakes, such as using AVC instead of ATC). Once the keypad is merged, later units can use it.

## Where the course appears on the site

Not yet. The site build builds every lesson folder but copies into `dist/` only the lessons the course data lists as
ready, and the course data matches only `NN-M-slug` folders. So in this work, **"done" for a lesson means built,
checked and reviewed on the branch, not live on the site** (my call). The site-wide checks (security, site, turn, ads)
can't visit these pages, so each lesson's own full check carries the weight they would: every lesson page and guide is
also loaded once with the security check's rules (no blocked request, no page or console error, no request to another
site).

How AP Microeconomics joins the site (a sixth point on the Learn line, or part of the multi-course listing the
Algebra 2 work is introducing), and the chapter back-link that is hard-wired to Geometry today, are for the owner to
decide once that work has merged. Nothing about it is built here.

## How the course gets built

Who does what (the owner's instruction): **Opus at high effort orchestrates and plans; Opus at medium effort
reviews; Sonnet subagents write the code**, both the kit and the lessons, and the fixes.

1. **Chapter plan.** One plan, `docs/superpowers/specs/<date>-micro-unit-3-lessons-plan.md`, written by an Opus
   planning agent that reads all nine briefs. It follows the process doc: per lesson, the examples traced to brief lines,
   about 27–40 beats, the guess and drag beats with a right and a wrong action each, one "your turn" with its tempting
   wrong answer, colors, the guide, the four habits, "Shared widgets needed" (the kit's interface), "Decisions" and
   "Not in the book". It also proposes the nine quotes, each with life years and source, from economists or writers whose
   words fit the lesson; I check each one's wording and source before it goes into `quotes.json`.
2. **The owner rules on "Not in the book"** before anything is built.
3. **The kit's pilot parts and the pilot lesson (lesson 4).** A Sonnet lane builds the kit test-first, then a fresh
   Opus reviewer reviews it and a Sonnet lane fixes it. Then a Sonnet lane builds lesson 4 through the process doc's
   checklist (steps 3–12), and the same review-and-fix loop runs on it. The owner sees it with screenshots (laptop and
   phone, both modes) and its teacher's guide. Nothing else is built until the owner approves it, and what they change
   becomes a kit or rules change first.
4. **The other eight lessons**, in lanes (up to the owner's limit of 5, one browser job per lane), each through
   build → Opus review → Sonnet fix, with handoff notes and rulings as the process doc describes.
5. **Merge.** This session can push only to its own branch, `claude/determined-curie-5zqgvn`. Finished work is
   checked there (the site build still passes and Geometry pages are unchanged), pushed there, and merged into the main
   branch `claude/exciting-allen-kx2wa4` by the owner or the main session. Putting the course on the site is a later
   step (above).

## Calls I made (for the owner to check)

- The course id `ap-microeconomics`, the folder prefix `micro-`, and `03` for the AP unit number.
- One lesson per book module, in book order; lesson 6 (market structure) included.
- The kit loads per lesson (`../shared/src/micro.js`) instead of through a course key, to keep clear of the unpushed
  Algebra 2 kit work.
- Course-wide colors, with a total and its average sharing one color, and a neutral profit rectangle instead of
  green and red.
- Ideas from AP Units 1–2 get one show-and-explain beat each where first used; there is no review lesson.
- No typed answers in Unit 3; pick, sort and drag cover every question.
- **The pilot opens the way the book's module does: with the wheat farm** (fixed land rent plus a wage per worker,
  turned into a total-cost table from the farm's production table), then moves to the salsa maker for the full cost
  family. So the pilot needs the production schedule too, and gives the production-function idea one show-and-explain
  beat, since lesson 3 won't exist yet.
- **The pilot is lesson 4, *Firm Costs*, not lesson 3 as I first said.** It uses the riskiest part of the kit: seven
  curves from one schedule, MC crossing the minimums, two linked panels. Lesson 3 would test only one curve and its
  marginal.
- No home or course-listing change in this work.

## Decided by the owner

- **How the pilot shows MC crossing AVC at its lowest point (the owner chose the measured book figure).** The salsa maker's numbers in the book give a U-shaped
  ATC that MC crosses at its minimum, but their AVC rises in a straight line from the start and has no lowest point.
  The book shows the "realistic" curves (MC dipping, then rising; AVC U-shaped) only as an unnumbered figure.
  The salsa numbers build every curve and show MC meeting ATC at its minimum. Then the book's realistic
  figure is drawn with numbers measured off it (the process doc's "measurements on figures the book doesn't measure")
  and the learner drags along it to see MC meet AVC at its minimum. The measured numbers are listed under "Not in the book" in the chapter plan, so
  they stay visible and traceable.
- **Reviewers are Opus at medium effort** (owner's instruction). Planning is Opus at high effort; code is Sonnet.

## Left to the builder

- File and function names inside the kit, within the interface the chapter plan fixes.
- Curve smoothing between table points, as long as the curves pass through every table point and keep the minimums
  where the schedule puts them.
- Each lesson's beats, figures and guide, which the chapter plan decides.
- Which lanes take which lessons.
