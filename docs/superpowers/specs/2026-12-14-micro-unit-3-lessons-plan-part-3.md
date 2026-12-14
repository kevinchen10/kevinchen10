# AP Microeconomics, Unit 3 lessons: plan, part 3 (lessons 5 and 6)

Date: 2026-12-14. Status: plan for the build lanes, part 3. It plans lesson 5, *Long-Run Costs and Economies of Scale*,
and lesson 6, *Introduction to Market Structure*, in full. Part 1 (`2026-12-14-micro-unit-3-lessons-plan-part-1.md`) is
binding: its §2 shared rules, §4 kit names, §5 quotes and §8 rulings hold here unchanged unless a decision below (§5)
says otherwise and why. Lesson 4 (the pilot, part 1 §3) is the model of detail.

Sources are the two lessons' briefs, cited only as "brief line N" (line numbers as `cat -n` prints them): lesson 5's
brief is the module on long-run costs, lesson 6's the module on market structure. The unit review's problems were read
too; none fits these two lessons better than the modules' own review questions (§5, D5 and D7). The course book is
never named, quoted or cited by module, page, table, figure or exercise number.

Contents: §1 lesson 5; §2 lesson 6; §3 kit additions needed; §4 not in the book; §5 decisions; §6 quotes.

| # | Folder (`lessons/…`) | Page title | Beats (quote + designed) | Time |
| --- | --- | --- | --- | --- |
| 5 | `micro-03-5-long-run-costs-and-economies-of-scale` | Long-Run Costs and Economies of Scale | 1 + 37 | about 25 min |
| 6 | `micro-03-6-introduction-to-market-structure` | Introduction to Market Structure | 1 + 37 | about 22 min |

Both lessons follow part 1 §2.1's files and `lesson.config.json` exactly (the kit listed first in both script lists).

---

## 1. Lesson 5: `micro-03-5-long-run-costs-and-economies-of-scale`, *Long-Run Costs and Economies of Scale*

**Folder** `lessons/micro-03-5-long-run-costs-and-economies-of-scale/`; **page title** "Long-Run Costs and Economies of
Scale"; **quote** part 1 §5 (Ford; see §6 below for one suggested change to its teacher's-guide answer).
1 + 37 beats, about 25 minutes. It continues the pilot's salsa maker with the pilot's numbers (FC $108, VC = 12Q²).

### 1.1 From the course book

Every example is the module's own; numbers are the book's unless a line says otherwise. The book's company and character
names are not used (part 1 D2): "the salsa maker", "a firm".

- **In the long run every input can change, so even fixed cost becomes a choice; the salsa maker could add or drop
  food-preparation equipment** (brief lines 15–21). Used in `long-run`.
- **The opening decision: more equipment raises fixed cost but makes workers more productive, so variable cost falls at
  every output** (brief lines 23–27). Used as the HOOK (`salsa-offer`, `hook-guess`) and in `more-fc`, `less-vc`.
- **The two kitchens' table: fixed cost $108 with VC = 12Q², against $216 with VC = 6Q², cases 1–10, with TC and ATC for
  each** (brief lines 28–35; the table's columns come out one after another at brief lines 104–219). Table rebuilt
  (§1.3). Used in `more-fc` … `best-of-two` and `resolve`.
- **At 3 cases ATC is $72 with $108 of fixed cost and $90 with $216; at 9 cases, $120 against $78; at 4 cases or fewer
  the low fixed cost is cheaper per case, above 4 the high one** (brief lines 53–77, 221–227). Used in `at3-guess`,
  `at9-guess`, `cross-drag`.
- **Why: at low output the extra fixed cost has too few cases to spread over; at high output the lower variable cost
  wins** (brief lines 228–234). Used in `why-flip`, with the split per case measured off the book's table (§4, item 3).
- **Many possible levels of fixed cost give a family of short-run ATC curves; the ones drawn so far are short-run curves**
  (brief lines 316–334). Used in `many-sizes`, `family`.
- **The long-run average total cost curve, LRATC: the lowest ATC for each output once fixed cost is chosen for that
  output; with many choices it is a smooth U** (brief lines 335–348; the summary table at brief lines 572–581). Used in
  `lowest-at-3`, `lratc`.
- **The book's unnumbered figure of ATC₃, ATC₆, ATC₉ and LRATC, with points A, B, C, X, Y: each short-run curve touches
  LRATC at its own output; built for 6 but making 3, the firm is at B, and in the long run moves to A; making 9 it is at
  Y, and in the long run moves to X** (figure caption brief lines 242–273; text brief lines 349–366). Measured (§1.3,
  §4 item 1; owner ruling R3 kept part 1's item 10). Used in `family` … `y-to-x`.
- **A sudden jump in orders makes short-run average cost soar; given time to add equipment, it falls** (brief lines
  366–370). Used in `surge`.
- **Washington, D.C., and Chicago: a city that rarely gets snow keeps few snowplows (low fixed cost), a snowy one many**
  (brief lines 472–504). Used in `snow-guess`. The cities stay named (§5, D8).
- **Economies of scale (LRATC falling as output grows, 0 to 6 cases in the figure) and diseconomies of scale (rising,
  above 6)** (brief lines 374–376, 383–385, 391–404, 460). Used in `econ-drag`, `scale-names`.
- **Returns to scale: doubling all inputs and getting more than double the output (increasing), exactly double
  (constant), less than double (decreasing); increasing returns imply economies of scale** (brief lines 377–382,
  397–402, 408–414, 460–461). Used in `returns-guess`, `returns-names`.
- **Where scale effects come from: specialization; a large setup cost (auto manufacturing, electricity generation,
  petroleum refining); network externalities; and, against size, coordination and communication problems** (brief
  lines 462–470). Used in `why-economies`, `why-diseconomies`. Network externalities go to the guide (the book defers
  them to a later module).
- **Sunk cost: brake pads already bought for $250; the brake system needs $1,500 more; a similar car costs $1,600 more;
  the $250 should be ignored, so repair** (definition brief lines 415–418; story brief lines 424–450, 506–508). Used in
  `brakes`, `sunk-guess`, `sunk-name`.
- **The module's review question with three setups ($8,000 and $1.00 AVC; $12,000 and $0.75; $24,000 and $0.25), ATC at
  12,000, 22,000 and 30,000 units** (brief lines 598–625). Used as the YOUR TURN at 22,000 units, numbers unchanged.
- **The next module's opening: the types of market** (lesson 6's brief, lines 18–28). Used in `teaser`.
- **Left out, to the guide:** the summary table of every cost measure (brief lines 510–590, used by the guide's
  background); network externalities (brief lines 465–467); the review's other parts (brief lines 614–625 parts b and c,
  626–631, the multiple-choice items 633–674 and the free-response items 686–740) as teacher material; "if you had known
  at the start, buy the new car" (brief lines 506–508) as a teacher's note.

### 1.2 Arc

- **Hook:** the salsa maker rents equipment for $108 a day; for $216 she could rent more and need fewer workers. Should
  she? (`salsa-offer`, `hook-guess`; held). **Resolved** in `resolve` (beat 36): it depends on how much she plans to make:
  up to 4 cases a day, keep the $108 kitchen; more, rent the extra equipment, if that output will last. The held pick is
  judged there.
- **Confession:** none. Nothing the lesson draws or says is taken back (§5, D3).
- **Your turn** (`your-turn`, beat 34): which setup gives the lowest ATC for 22,000 units. Right: choice 2 ($1.30).
  **Tempting wrong answer: choice 3**, the setup with the lowest AVC ($0.25). Explained in `your-turn-why` (beat 35): its
  $24,000 of fixed cost adds about $1.09 to each of 22,000 units, so its ATC is $1.34.
- **Takeaway** (beat 37); **teaser** (beat 38): next, why some markets have thousands of sellers and others one.

### 1.3 Numbers (every table and value the lesson shows, with its arithmetic)

**The two kitchens** (rebuilt from brief lines 104–219: the quantities 1–10 at 113–122; the $108 kitchen's VC at
124–133, TC at 166–175 and ATC at 177–186; the $216 kitchen's VC at 188–197, TC at 199–208 and ATC at 210–219). Costs per
day. The book's VC is 12·Q² for the $108 kitchen (the pilot's table) and 6·Q² for the $216 kitchen, exactly.

| Q (cases) | VC₁ = 12Q² | TC₁ = 108 + VC₁ | ATC₁ = TC₁/Q | VC₂ = 6Q² | TC₂ = 216 + VC₂ | ATC₂ = TC₂/Q | Lower |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | $12 | $120 | $120.00 | $6 | $222 | $222.00 | ATC₁ |
| 2 | $48 | $156 | $78.00 | $24 | $240 | $120.00 | ATC₁ |
| 3 | $108 | $216 | $72.00 | $54 | $270 | $90.00 | ATC₁ |
| 4 | $192 | $300 | $75.00 | $96 | $312 | $78.00 | ATC₁ |
| 5 | $300 | $408 | $81.60 | $150 | $366 | $73.20 | ATC₂ |
| 6 | $432 | $540 | $90.00 | $216 | $432 | $72.00 | ATC₂ |
| 7 | $588 | $696 | $99.43 | $294 | $510 | $72.86 | ATC₂ |
| 8 | $768 | $876 | $109.50 | $384 | $600 | $75.00 | ATC₂ |
| 9 | $972 | $1,080 | $120.00 | $486 | $702 | $78.00 | ATC₂ |
| 10 | $1,200 | $1,308 | $130.80 | $600 | $816 | $81.60 | ATC₂ |

Checks: 216 + 6·9 = 270, 270/3 = 90 ✓; 216 + 6·81 = 702, 702/9 = 78 ✓; 510/7 = 72.857 → $72.86 ✓; 696/7 = 99.43 ✓.
ATC₁ is lower through 4 cases (75 < 78) and ATC₂ from 5 on (73.20 < 81.60), as brief lines 70–77 say ✓.
**The crossing** (a measurement of the book's figure, §4 item 2): 108/Q + 12Q = 216/Q + 6Q ⟺ 6Q = 108/Q ⟺ Q² = 18,
Q = 3√2 ≈ 4.243 cases, where both ATCs are about $76.37. On screen: "about 4¼ cases".
**Why the order flips** (`why-flip`; a split of the book's table, §4 item 3): ATC₂ − ATC₁ = 108/Q − 6Q, the extra fixed
cost per case minus the wage saving per case (AVC₁ − AVC₂ = 12Q − 6Q = 6Q).

| Q | extra fixed cost per case, $108 ÷ Q | wage saving per case, 6Q (AVC₁ − AVC₂) | ATC₂ − ATC₁ |
| --- | --- | --- | --- |
| 3 | $36 | $36 − $18 = $18 | +$18 ($90 − $72) ✓ |
| 9 | $12 | $108 − $54 = $54 | −$42 ($78 − $120) ✓ |

**The long-run family, measured off the book's unnumbered figure** (owner ruling R3 on part 1's item 10; brief lines
242–308 and 349–366).

*How it was measured.* The figure was rendered at 220 dpi and cropped. The quantity ticks 3, 6 and 9 sit 67.55 px per case
apart with the axis corner at 0. Every half case, each pixel column was scanned for the LRATC stroke and the short-run
strokes (two different inks), and the height of each stroke's center above the quantity axis was read. The book's cost
axis has no numbers, so heights are given as multiples of C's height (37 px).

| Measured on the book's figure | Q (cases) | Height (px) | ÷ C's height |
| --- | --- | --- | --- |
| LRATC | 1 / 2 / 3 (A) / 4 / 5 | 416 / 195 / 103.5 / 62.5 / 44.5 | 11.2 / 5.3 / 2.8 / 1.7 / 1.2 |
| LRATC's lowest point C (ATC₆'s lowest point too) | 6 | 37 | 1.0 |
| LRATC | 7 / 8 / 9 (X) / 10 / 11 | 44.5 / 63.5 / 104 / 198 / 420 | 1.2 / 1.7 / 2.8 / 5.4 / 11.4 |
| B on ATC₆ / Y on ATC₆ | 3 / 9 | 358 / 358 | 9.7 / 9.7 |
| ATC₃'s lowest point / ATC₉'s lowest point | about 3.9 / about 8.1 | about 81 / about 81 | 2.2 / 2.2 |
| ATC₃ crosses ATC₆ / ATC₆ crosses ATC₉ | about 4.6 / about 7.4 | — | — |

*What was kept and what could not be.* Kept exactly: A, C, X at 3, 6 and 9 cases; LRATC lowest at C; each short-run
curve touching LRATC once at its own output; ATC₆'s bottom at C; ATC₃'s bottom right of A and ATC₉'s left of X; B far
above A, Y above X. Not kept: the heights. Read from a $0 axis, the book's LRATC falls so steeply at 3 cases (height 2.8,
slope about −1.7 per case) that total cost Q·LRATC would *fall* as output rises, which no cost schedule can do (the
anti-goal "a cost graph that lies"). The book's cost axis is unnumbered, so the lesson draws the family the same way:
**no dollar numbers on the cost axis**, a data window that starts above $0 (§5, D2), and every curve from one honest
cost schedule.

*The schedule.* Kitchen *k* is the equipment that makes *k* cases a day as cheaply as possible (the book's ATC₃, ATC₆,
ATC₉ are k = 3, 6, 9). Its fixed cost and variable cost are

  FC_k = 144 + 120k,  VC_k(Q) = 120Q²/k + Q⁴/27,  so ATC_k(Q) = (144 + 120k)/Q + 120Q/k + Q³/27.

More equipment (larger k) means a higher fixed cost and a lower variable cost at every output, which is the module's
own trade-off (brief lines 24–27). The 144 is a setup cost every kitchen pays (an economy of scale) and Q⁴/27 a
coordination cost that grows fast with output (a diseconomy), the module's own two sources (brief lines 464–469).
For a fixed Q, 120k/Q + 120Q/k is smallest at k = Q, so the lower envelope of the family is exactly

  LRATC(Q) = 144/Q + 240 + Q³/27,  and ATC_k(Q) − LRATC(Q) = 120(Q − k)²/(kQ) ≥ 0, zero only at Q = k.

Checks (all exact or to 1e-9 by `calc/l5nums.py` in the planner's scratchpad; the builder pins them in
`numbers.test.mjs`): LRATC′(Q) = −144/Q² + Q²/9 = 0 ⟺ Q⁴ = 1296 ⟺ Q = 6 ✓.

| Point | Where | Value (hidden: never on screen) | World (x = 10q/12, y = 6(c − 260)/120) |
| --- | --- | --- | --- |
| A | LRATC = ATC₃ at 3 | 144/3 + 240 + 1 = 289 | (2.5, 1.45) |
| B | ATC₆ at 3 | 864/3 + 60 + 1 = 349 | (2.5, 4.45) |
| C | LRATC = ATC₆ at 6, both lowest | 24 + 240 + 8 = 272 | (5, 0.6) |
| X | LRATC = ATC₉ at 9 | 16 + 240 + 27 = 283 | (7.5, 1.15) |
| Y | ATC₆ at 9 | 96 + 180 + 27 = 303 | (7.5, 2.15) |
| ATC₃'s lowest point | Q ≈ 3.49 | ≈ 285.59 (below A, as in the book) | (2.91, 1.28) |
| ATC₉'s lowest point | Q ≈ 7.80 | ≈ 278.50 (below X) | (6.50, 0.93) |
| ATC₃ meets ATC₆ | Q = √18 ≈ 4.24 | ≈ 291.33 | — |
| ATC₆ meets ATC₉ | Q = √54 ≈ 7.35 | ≈ 279.24 | — |

Every kitchen's marginal cost, 240Q/k + 4Q³/27, is positive for Q > 0, and long-run total cost 144 + 240Q + Q⁴/27 rises
with Q ✓ (an honest schedule). ATC₆′(6) = −864/36 + 20 + 4 = 0 ✓ (ATC₆'s bottom is C). The lower envelope of the
kitchens k = 2, 2.01, …, 10 matches LRATC to 1e-12 on [2, 10] ✓.

In the same terms as the book's measurements (heights above the window's bottom, $260, as multiples of C's): A 2.4, X 1.9,
B 7.4, Y 3.6, LRATC at 1 case 10.3, at 11 cases 3.5. The left side and B match the book closely; the right side is
gentler, because an honest average cost falls steeply at small output (fixed cost over few units) but cannot rise as
steeply at large output without the coordination term dominating everything.

**The your turn** (brief lines 598–625, unchanged; AVC is the same at every output, as the question says).

| Choice | FC | AVC | ATC at 12,000 | ATC at 22,000 (on screen) | ATC at 30,000 |
| --- | --- | --- | --- | --- | --- |
| 1 | $8,000 | $1.00 | 0.667 + 1 = $1.67 | 8,000/22,000 = 0.3636 → $0.36; + $1.00 = **$1.36** | 0.267 + 1 = $1.27 |
| 2 | $12,000 | $0.75 | 1.000 + 0.75 = $1.75 | 12,000/22,000 = 0.5455 → $0.55; + $0.75 = **$1.30** | 0.400 + 0.75 = $1.15 |
| 3 | $24,000 | $0.25 | 2.000 + 0.25 = $2.25 | 24,000/22,000 = 1.0909 → $1.09; + $0.25 = **$1.34** | 0.800 + 0.25 = $1.05 |

Lowest: choice 1 at 12,000, **choice 2 at 22,000**, choice 3 at 30,000: the long-run curve in miniature (guide). The
rounded parts add to the rounded totals shown (0.36 + 1.00, 0.55 + 0.75, 1.09 + 0.25) ✓; unrounded 1.3636, 1.2955,
1.3409 round to the same cents ✓.

**The brakes** (brief lines 429–444): $250 spent (sunk); $1,500 to repair; $1,600 more for a similar car. Counting the
sunk cost, $250 + $1,500 = $1,750 > $1,600 (the wrong comparison); from now on, $1,500 < $1,600, so repair, saving $100 ✓.

### 1.4 Colors

| Quantity | Color |
| --- | --- |
| fixed cost FC ($108, $216 tags and cells; the "extra fixed cost per case" in `why-flip`; FC in the your turn) | periwinkle |
| variable cost VC (wages) and AVC (the "wage saving per case" in `why-flip`; AVC in the your turn) | lavender |
| TC and every short-run ATC curve (ATC₁ solid; ATC₂ dashed [8, 5]; ATC₃, ATC₆, ATC₉ and the faint family) | teal |
| LRATC, 4 px, and its forerunner, the "cheaper kitchen" line in `best-of-two` | white |
| cases, workers, point names A, B, C, X, Y, sketches, car-repair amounts | white |
| the learner's picks, the yellow cursor and tapped point | yellow |
| revealed truths (right option frames, the blue line at about 4¼ cases and at 6 cases, the blue dots at A and B) | blue |
| axes, ticks, braces' strokes, notes, the struck-out $250, counters | gray |

No second use of a color. LRATC is white, not teal, so that the short-run curves and the long-run curve never share a
color (§5, D1). MC is not drawn in this lesson, so gold does not appear.

### 1.5 World

All axes are `MICRO.axes` with the plot area at world (0, 0)–(10, 6) (part 1 §2.6). Data → world:
x = 10·(q − q0)/(q1 − q0), y = 6·(c − c0)/(c1 − c0).

| Figure | Beats | Quantity window, ticks | Cost window, ticks | Titles | Data → world |
| --- | --- | --- | --- | --- | --- |
| two kitchens (single axes) | `two-curves` … `best-of-two`, `resolve` | 0–10 cases, every 1 | $0–$250, every 50 | "Quantity of salsa (cases)", "Cost per case ($)" | x = q, y = 0.024c; crossing (4.243, 1.833); ATC₁ at 3 (3, 1.728), ATC₂ at 3 (3, 2.16) |
| the family (single axes) | `many-sizes` … `scale-names` | 0–12 cases, every 1 | 260–380, **no ticks or numbers** (`cTicks: []`, §3 K2) | "Quantity of salsa (cases)", "Cost per case" | x = 10q/12, y = (c − 260)/20; points in §1.3 |

- Sketches (the kitchen in `salsa-offer` … `less-vc`, the cities in `snow-guess`, the doubling picture in `returns-guess`,
  the factory and office in `why-economies`/`why-diseconomies`, the car in `brakes` … `sunk-name`) sit in the box
  (0, 0)–(10, 6). Tables beside them follow part 1 §2.6 (`place: 'auto'`).
- Curves drawn from Q = 1 to 10 for the two kitchens (the book's table range); on the family axes each curve is drawn
  where it lies inside the window (ATC₃ from 1.6 to 7.42 cases, ATC₆ from 2.65 to 12, ATC₉ from 3.73 to 12, LRATC from
  1.03 to 12; the kit clips).
- The cursor's handle rides on the quantity axis at world y = 0.

### 1.6 Habits

- **(a) Need → idea → do** (at most 3 extra beats each):
  - The long-run curve: need (`many-sizes`: two kitchens give a kinked choice, but equipment comes in many sizes) → idea
    posed as a question (`lowest-at-3`: with any kitchen allowed, what is the lowest cost per case at 3 cases?) → do
    (`lratc`). 2 extra beats.
  - Why the cheaper kitchen flips: need (`at3-guess` and `at9-guess` give opposite answers) → idea (`why-flip`: compare
    the extra fixed cost per case with the wage saving per case). 1 extra beat.
- **(b) Tint list** (whole tokens; at most three per caption): `FC` periwinkle, `VC` lavender, `TC` teal, `ATC` teal,
  `\mathrm{ATC}_1` … `\mathrm{ATC}_9` teal (written ATC₁ … in captions as KaTeX), `AFC` periwinkle and `AVC` lavender
  (your turn only); "fixed cost" and "variable cost" in their colors in `more-fc` and `less-vc` only. LRATC and the point
  names stay white. In `why-flip`, "extra fixed cost" periwinkle and "wage saving" lavender.
- **(c) Moving equations** (`CH10.eqs`, one replace per beat, 1–1.4 s):
  - `at3-guess` (after the reveal): `\mathrm{ATC}_2 = \dfrac{\mathrm{TC}_2}{Q}` → `\mathrm{ATC}_2 = \dfrac{\$270}{3} = \$90`
    (the $270 flies from the table's TC₂ cell, `extra`).
  - `why-flip`: `\$108 \div 3 = \$36` → `\$108 \div 9 = \$12` (periwinkle line; the 3 and 36 change), with the lavender
    line `\$36 - \$18 = \$18` → `\$108 - \$54 = \$54` beside it as a plain fade (one transform per beat).
  - `sunk-guess` (after the reveal): `\$250 + \$1{,}500` → `\$1{,}500` (key `['\\$250', null]`: the gray $250 fades out
    where it was; the $1,500 slides into place), beside a still `< \$1{,}600`.
  - `your-turn-why`: `\mathrm{ATC} = \dfrac{\$24{,}000}{22{,}000} + \$0.25` → `\mathrm{ATC} = \$1.09 + \$0.25 = \$1.34`.
- **(d) Move it and watch** (one live figure per claim):
  - `best-of-two` (watch; claim: below about 4¼ cases the $108 kitchen is cheaper per case, above it the $216 one): the
    cursor sweeps 1 → 10; a dot rides the white lower line; a chip reads "$108 kitchen cheaper" or "$216 kitchen
    cheaper" (`chip`, §3 K3).
  - `family` (watch; claim: with many sizes the lowest-cost line becomes a smooth U): faint curves for k = 2, 2.5, …, 10
    draw one after another, and the white lower edge of what is drawn so far updates after each (`MICRO.lowerEnvelope`
    of the curves drawn so far, redrawn per curve).
  - `touch-explore` (drag; claim: every output has its own best kitchen, whose short-run curve touches LRATC there and
    lies above it everywhere else): a live teal curve ATC_k with k = the cursor's Q (`live`, §3 K1).
  - `econ-drag` (drag guess; claim: LRATC falls exactly up to its lowest point): the learner places the end of economies
    of scale.

### 1.7 Beats

**2 · `salsa-offer`** · scene · HOOK
- Source: the module's opening decision (brief lines 15–27).
- Screen: our kitchen sketch (a counter, two machine outlines, a stack of cases) with a periwinkle tag "equipment: $108
  a day" and three worker outlines with lavender wage tags. A dashed outline of a third machine slides in with a
  periwinkle tag "$216 a day?"; one worker outline fades to gray.
- Learn: "The salsa maker rents equipment for $108 a day. For $216 she could rent more, and then she'd need fewer
  workers."
- Teach: "Meet the salsa maker's equipment choice."

**3 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: the same.
- Screen: the sketch stays; `W.options` below.
- Do: `W.options` `yes` "Yes: she'd pay less in wages", `no` "No: her fixed cost doubles", `depends` "It depends on how
  much she makes". Saved in `ctx.store.hook`.
- Learn: "Should she rent the extra equipment?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll work out what the extra equipment does to her costs and check your guess at the end."
- Ask: "Should the salsa maker pay $216 a day for more equipment instead of $108?" / Answer: "Held until `resolve`: it
  depends on her planned output. Up to 4 cases a day the $108 kitchen has the lower ATC; above 4, the $216 one does."

**4 · `long-run`** · scene (recall: short run and long run)
- Source: brief lines 15–21.
- Screen: the sketch's machines get a gray padlock; a gray clock icon turns; the padlocks open and fade.
- Learn: "In the short run her equipment is stuck. Given time, every input can change. In the long run, fixed cost too
  is her choice."
- Teach: "Watch the equipment unlock over time."

**5 · `more-fc`** · scene
- Source: brief lines 24–25, 28–35.
- Screen: `MICRO.table` (`place: 'auto'`) with columns "Kitchen" (white), "FC" (periwinkle); rows "$108 kitchen" /
  "$216 kitchen"; the second row's FC writes $216 and flashes.
- Learn: "More equipment means more rent. Her fixed cost, FC, doubles from $108 to $216 a day, however much salsa she
  makes."
- Teach: "Compare the two kitchens' fixed costs."

**6 · `less-vc`** · scene
- Source: brief lines 26–27, 31–33; the VC columns (brief lines 124–133, 188–197).
- Screen: the table becomes "Q", "VC₁" (lavender), "VC₂" (lavender) for rows 1–4 ($12/$6, $48/$24, $108/$54, $192/$96);
  each VC₂ cell writes after its VC₁ with a gray "÷ 2" between.
- Learn: "But with more equipment, fewer workers make the same salsa. Her variable cost, VC, halves: 3 cases need $54 of
  wages, not $108."
- Teach: "Watch each wage bill halve."

**7 · `at3-guess`** · guess
- Source: brief lines 221–224 (3 cases: $72 against $90).
- Screen: the table: columns "Kitchen", "FC", "VC", "TC", "ATC" (narrow: "Kitchen", "TC", "ATC"); rows at 3 cases:
  $108 / $108 / $216 / ? and $216 / $54 / $270 / ? (gray "?"). A gray note "3 cases a day".
- Do: `W.options` `k108` "The $108 kitchen", `k216` "The $216 kitchen", `tie` "They tie".
- Check: right `k108`; wrong `k216`.
- Learn: "Say she makes 3 cases a day. Which kitchen gives her the lower average total cost, ATC?"
- Teach: "Tap one of the three boxes below."
- After (`k108`): "Right: $216 ÷ 3 = $72 a case with the $108 kitchen, but $270 ÷ 3 = $90 with the extra equipment."
- After (`k216`): "Its wages are lower, $54 against $108, but its rent is $108 higher. ATC is $90 a case, not $72."
- After (`tie`): "No tie: the $108 kitchen makes 3 cases for $72 each, the $216 kitchen for $90 each."
- On reveal: the ATC cells fill ($72.00, $90.00); the TMT of §1.6 (c) `at3-guess`.
- Ask: "At 3 cases a day, which kitchen has the lower ATC?" / Answer: "The $108 kitchen: $216 ÷ 3 = $72 against
  $270 ÷ 3 = $90."

**8 · `at9-guess`** · guess
- Source: brief lines 224–227 (9 cases: $120 against $78).
- Screen: the same table rows at 9 cases: $108 / $972 / $1,080 / ? and $216 / $486 / $702 / ?; the note reads "9 cases
  a day".
- Do: `W.options` `k108` "The $108 kitchen", `k216` "The $216 kitchen", `tie` "They tie".
- Check: right `k216`; wrong `k108`.
- Learn: "Now she makes 9 cases a day. Which kitchen gives the lower ATC this time?"
- Teach: "Tap one of the three boxes below."
- After (`k216`): "Right: $702 ÷ 9 = $78 a case with more equipment, against $1,080 ÷ 9 = $120 without it."
- After (`k108`): "At 9 cases the wage savings are big: $486 instead of $972. ATC is $78 with more equipment, $120 without."
- After (`tie`): "No tie: $120 a case with the $108 kitchen, only $78 with the $216 one."
- On reveal: the ATC cells fill ($120.00, $78.00).
- Ask: "At 9 cases a day, which kitchen has the lower ATC?" / Answer: "The $216 kitchen: $702 ÷ 9 = $78 against
  $1,080 ÷ 9 = $120."

**9 · `why-flip`** · reveal (idea)
- Source: brief lines 228–234; the split per case is measured from the table (§1.3, §4 item 3).
- Screen: two lines in `CH10.eqs`: periwinkle "extra fixed cost per case" `\$108 \div 3 = \$36`; lavender "wage saving per
  case" `\$36 - \$18 = \$18`; a gray "≥" between them flips to "≤" as the TMT of §1.6 (c) `why-flip` moves to 9 cases.
- Learn: "At 3 cases the extra $108 adds $36 to each case but saves only $18 in wages. At 9 it adds $12 and saves $54."
- Teach: "Compare what the extra rent adds and saves."

**10 · `two-curves`** · reveal
- Source: the book's figure of the two ATC curves (brief lines 51–103, 152–164).
- Screen: the two-kitchens axes draw; `MICRO.table` (Q, ATC₁, ATC₂) scrolls rows 1–10 while each row drops two teal
  points (`tbl.dropAll`); the teal ATC₁ curve draws (solid), then ATC₂ (dashed); labels ATC₁, ATC₂.
- Learn: "Each row becomes two points. The $108 kitchen's curve is ATC₁. The $216 kitchen's, dashed, is ATC₂."
- Teach: "Watch both kitchens' ATC curves draw."

**11 · `cross-drag`** · guess (drag)
- Source: brief lines 63–77 (at 4 or fewer cases ATC₁ is lower; above 4, ATC₂); the crossing measured (§4 item 2).
- Screen: the two curves; `MICRO.cursor` in guess mode: a yellow line and handle at Q = 1 (snap 0.25, range 1–10).
- Do: drag the yellow handle and let go. Judged by `cur.reveal(4.243, { tol: 0.5, label: 'about 4¼' })`: a blue line at
  4.243; the yellow line stays.
- Check: right `h.drag([1, 0], [4.25, 0])`; wrong `h.drag([1, 0], [6, 0])`.
- Learn: "For small outputs ATC₁ is lower; for big ones, ATC₂. Drag the yellow line to where the two curves cross."
- Teach: "Drag the yellow line to where the curves cross."
- After (right): "Right: they cross at about 4¼ cases. Up to 4 cases a day the $108 kitchen is cheaper per case; from 5
  on, the $216 one."
- After (wrong, Q within 5.5–6.5): "That's the bottom of ATC₂, at 6 cases. The curves cross sooner, at about 4¼ cases:
  the blue line."
- After (wrong, any other): "They cross at about 4¼ cases, the blue line. Left of it ATC₁ is lower; right of it, ATC₂."
- Ask: "Where do ATC₁ and ATC₂ cross, and what does that mean?" / Answer: "At about 4¼ cases (Q² = 18): below it the $108
  kitchen is cheaper per case, above it the $216 kitchen."

**12 · `best-of-two`** · reveal (watch; habit d)
- Source: brief lines 221–234 (choose the low fixed cost for 4 or fewer cases, the high one above).
- Screen: a white 4 px line traces the lower of the two curves (`MICRO.lowerEnvelope([atc1, atc2], [1, 10])`), with a
  kink at 4¼. Then the white cursor (not draggable) sweeps 1 → 10 (3 s) with a white dot on the white line and the chip
  (§3 K3) switching from "$108 kitchen cheaper" to "$216 kitchen cheaper" at 4¼.
- Learn: "If she can choose her kitchen, her cost per case follows whichever curve is lower: the white line."
- Teach: "Follow the white line across the graph."

**13 · `many-sizes`** · scene (need; names the short-run ATC curve)
- Source: brief lines 316–334.
- Screen: the two-kitchen graph shrinks and fades; the family axes draw (no dollar numbers; a gray note "cost per case,
  lower is cheaper"); one teal curve ATC₆ draws with a gray tag "one kitchen size".
- Learn: "Equipment comes in many sizes, not two. Each size has its own ATC curve, a short-run ATC: it holds while that
  equipment stays fixed."
- Teach: "Meet one kitchen's short-run ATC curve."

**14 · `family`** · reveal (watch; habit d)
- Source: the family of short-run curves (brief lines 324–327) and the book's ATC₃, ATC₆, ATC₉ (brief lines 349–354).
- Screen: faint teal curves (opacity 0.3, 2 px) for k = 2, 2.5, …, 10 draw one after another (`LaggedStart`, 0.12 s
  apart); ATC₃, ATC₆ and ATC₉ brighten to full teal with their labels. No envelope yet.
- Learn: "Here's a curve for each of many kitchen sizes. Three are labeled: the kitchens that make 3, 6 and 9 cases a day
  most cheaply."
- Teach: "Watch a curve draw for each kitchen size."

**15 · `lowest-at-3`** · guess (tap; idea)
- Source: LRATC's definition (brief lines 335–340) at the figure's point A (brief lines 349–351, 359–362).
- Screen: the family; a gray dashed `vline` at 3 cases; `CH8.pointGuess` over the plot area.
- Do: tap or drag the yellow dot. Judged by `pointGuess.reveal([2.5, 1.45], { tol: 0.6 })`; A gets a blue truth dot and
  its white name.
- Check: right `h.tapWorld([2.5, 1.45])`; wrong `h.tapWorld([2.5, 4.45])`.
- Learn: "Say she'll make 3 cases a day and can pick any kitchen. Tap the lowest cost per case she can reach at 3 cases."
- Teach: "Tap the lowest point above 3 cases."
- After (right): "Right: point A, on ATC₃. At 3 cases no other kitchen size beats the one built for 3 cases."
- After (wrong): "The lowest point above 3 cases is A, on ATC₃. Every other kitchen's curve is higher there."
- Ask: "With any kitchen allowed, what is the lowest cost per case at 3 cases?" / Answer: "Point A, on ATC₃: the kitchen
  that makes 3 cases most cheaply."

**16 · `lratc`** · reveal
- Source: brief lines 335–340, 344–348.
- Screen: the white 4 px LRATC traces left to right along the bottom of the faint curves (`ax.curve(LRATC)`), its
  label "LRATC" white; A stays.
- Learn: "Find the lowest point at every output and you trace this white curve. Its name: long-run average total cost
  curve, LRATC."
- Teach: "Watch the white curve trace the bottom edge."

**17 · `touch`** · scene
- Source: brief lines 349–354.
- Screen: the faint curves fade; ATC₃, ATC₆, ATC₉ and LRATC stay; C and X get white dots and names; each short-run curve
  flashes in turn with its touching point.
- Learn: "Each short-run curve touches LRATC at one output: ATC₃ at A, ATC₆ at C, ATC₉ at X. Everywhere else it sits
  above."
- Teach: "Find where each curve touches LRATC."

**18 · `not-bottom`** · scene
- Source: the figure itself (A is not ATC₃'s lowest point; brief lines 242–308), measured (§1.3).
- Screen: a small teal `marker` at ATC₃'s own lowest point (about 3½ cases) and a gray arrow from A to it; the same for
  ATC₉ (lowest near 7.8, left of X); C flashes.
- Learn: "A isn't the bottom of ATC₃: LRATC is still falling there, so the curve touching it falls too. Only at C do the
  two bottoms meet."
- Teach: "Compare A with the lowest point of ATC₃."

**19 · `touch-explore`** · explore (habit d)
- Source: the family of curves as a continuum (brief lines 324–334, 349–354).
- Screen: LRATC; ATC₃, ATC₆, ATC₉ dim to 30%; `MICRO.cursor` (white handle, start Q = 4, snap 0.25, range 2–10) with a
  white mark on LRATC; a live teal curve ATC_k with k = the cursor's Q (`ax.curve(fn, { live: true })`, §3 K1) and a
  readout "best kitchen for" with the cursor's Q in cases.
- Do: drag the handle. Done: three releases at quantities at least 1 apart (gray counter "outputs: 1 of 3").
- Learn: "Drag the cursor along the quantity axis. The bright teal curve is the kitchen built for that output. Watch where
  it touches LRATC."
- Teach: "Drag the white dot along the quantity axis."
- After (done): "Every output has its own best kitchen, and its curve touches LRATC right there. LRATC is the floor under
  all of them."

**20 · `b-tap`** · guess (tap)
- Source: point B (brief lines 355–362).
- Screen: LRATC, ATC₃, ATC₆, ATC₉; ATC₆ bright, the others dim; C marked; a gray tag "built for 6 cases"; a gray dashed
  `vline` at 3; `CH8.pointGuess`.
- Do: tap or drag the yellow dot. Judged by `pointGuess.reveal([2.5, 4.45], { tol: 0.6 })`; B gets a blue truth dot and
  its name.
- Check: right `h.tapWorld([2.5, 4.45])`; wrong `h.tapWorld([2.5, 1.45])`.
- Learn: "She chose the kitchen built for 6 cases, ATC₆. Then sales drop to 3 cases a day. Tap her cost per case right
  now."
- Teach: "Tap her cost per case at 3 cases."
- After (right): "Right: point B, on ATC₆. Her equipment can't change overnight, so she slides along ATC₆, far above
  LRATC."
- After (wrong, within 0.6 of A): "A needs a smaller kitchen, and that takes time. For now she's stuck on ATC₆, at B."
- After (wrong, any other): "She's still on ATC₆ at 3 cases: point B, the blue dot, far above LRATC."
- Ask: "Built for 6 cases but making 3: where is she in the short run?" / Answer: "At B on ATC₆: in the short run she
  moves along her current short-run curve."

**21 · `b-to-a`** · guess
- Source: brief lines 359–362.
- Screen: B and A both marked; a gray arrow from B down to A drawn only on reveal.
- Do: `W.options` `smaller` "Switch to a smaller kitchen", `keep` "Keep the 6-case kitchen", `bigger` "Get a bigger
  kitchen".
- Check: right `smaller`; wrong `keep`.
- Learn: "If 3 cases a day is here to stay, what should she do in the long run?"
- Teach: "Tap one of the three boxes below."
- After (`smaller`): "Right: with less equipment she moves to ATC₃, at A, below B. Her cost per case drops."
- After (`keep`): "Keeping it leaves her at B. A smaller kitchen takes her down to A, a lower cost per case."
- After (`bigger`): "A bigger kitchen makes 3 cases even costlier per case. She should shrink to ATC₃, point A."
- On reveal: the arrow B → A draws.
- Ask: "If her output stays at 3 cases, what does she do in the long run?" / Answer: "Cut her fixed cost: switch to the
  kitchen of ATC₃ and move from B down to A on LRATC."

**22 · `y-to-x`** · reveal
- Source: brief lines 363–366.
- Screen: a gray dashed `vline` at 9; Y appears on ATC₆ (white name), then X on LRATC; a gray arrow Y → X.
- Learn: "If sales jump to 9 cases instead, she slides up ATC₆ to Y. Given time to add equipment, she moves to ATC₉, at X,
  lower down."
- Teach: "Follow her from Y down to X."

**23 · `surge`** · scene
- Source: brief lines 366–370.
- Screen: the dot slides from C up ATC₆ toward Y (1.2 s, "short run" gray tag), then down to X ("long run" gray tag).
- Learn: "So a sudden rush of orders makes cost per case shoot up at first. With time to add equipment, it comes back
  down."
- Teach: "Watch cost rise, then fall, after a rush."

**24 · `snow-guess`** · guess
- Source: the module's snow story (brief lines 472–504).
- Screen: the graph fades. Our sketch: two city skylines labeled "Washington, D.C." and "Chicago", the same thin snow
  layer on both; no plows drawn yet.
- Do: `W.options` `plows` "Washington owns far fewer snowplows", `drivers` "Chicago's drivers are tougher", `snow`
  "Chicago's snow is lighter".
- Check: right `plows`; wrong `drivers`.
- Learn: "An inch of snow can snarl traffic in Washington, D.C., yet barely slows Chicago. What's the best explanation?"
- Teach: "Tap one of the three boxes below."
- After (`plows`): "Right: it rarely snows in Washington, so it owns few plows, a low fixed cost. Chicago expects lots of
  snow and pays for many."
- After (`drivers`): "Drivers aren't the difference. Washington expects little snow, so it chose few plows: a low fixed
  cost."
- After (`snow`): "The snow is the same inch. Washington chose few plows because it rarely snows; Chicago chose many."
- On reveal: plow outlines appear, one under Washington, a row of six under Chicago, with periwinkle "fixed cost" tags
  of different lengths.
- Ask: "Why does a small snowfall stop Washington but not Chicago?" / Answer: "Each city chose its fixed cost (snowplows)
  for the snow it expects: Washington little, Chicago a lot."

**25 · `econ-drag`** · guess (drag; habit d)
- Source: economies of scale (brief lines 374–376, 391–397: 0 to 6 cases in the figure).
- Screen: the family axes return with LRATC alone (white) and C unnamed; `MICRO.cursor` in guess mode: a yellow line and
  handle at Q = 2 (snap 0.25, range 1–12).
- Do: drag the yellow handle and let go. Judged by `cur.reveal(6, { tol: 0.5 })`: a blue line at 6; C gets its name.
- Check: right `h.drag([1.667, 0], [5, 0])`; wrong `h.drag([1.667, 0], [2.5, 0])` (Q = 3).
- Learn: "While LRATC falls as output grows, the firm has economies of scale. Drag the yellow line to the output where
  they end."
- Teach: "Drag the yellow line to where LRATC stops falling."
- After (right): "Right: LRATC falls until C, at 6 cases. Past that it rises: those are diseconomies of scale."
- After (wrong, Q < 5.5): "LRATC is still falling there. Economies of scale last until its bottom, C, at 6 cases."
- After (wrong, Q > 6.5): "LRATC is already rising there. Economies of scale ended at its bottom, C, at 6 cases."
- Ask: "Over what outputs does the firm have economies of scale?" / Answer: "From 0 up to 6 cases, where LRATC falls; above
  6, LRATC rises: diseconomies of scale."

**26 · `scale-names`** · reveal
- Source: brief lines 374–376, 383–385, 403–404 and the figure's two labels (brief lines 257, 275).
- Screen: two gray braces above the curve (`FIG.span`): 0–6 labeled "economies of scale", 6–12 "diseconomies of scale"
  (white text); a small white down-arrow on the left branch, up-arrow on the right.
- Learn: "Left of C, cost per case falls as the firm grows: economies of scale. Right of C, it rises: diseconomies of
  scale."
- Teach: "Read the two labels above the curve."

**27 · `returns-guess`** · guess
- Source: brief lines 397–402.
- Screen: the graph fades. Our sketch: a kitchen (two machines, three workers) and its output, 6 cases; then a copy
  doubled beside it (four machines, six workers, a "× 2" gray tag on inputs) with an output stack of 14 cases (a gray
  "more than × 2").
- Do: `W.options` `falls` "It falls", `same` "It stays the same", `rises` "It rises".
- Check: right `falls`; wrong `same`.
- Learn: "Suppose she doubles every input: equipment, space and workers. Her output more than doubles. What happens to her
  cost per case?"
- Teach: "Tap one of the three boxes below."
- After (`falls`): "Right: twice the cost buys more than twice the salsa, so each case costs less."
- After (`same`): "It would stay the same if output exactly doubled. It more than doubles, so each case costs less."
- After (`rises`): "Costs only double, while output more than doubles. So each case gets cheaper, not dearer."
- Ask: "If doubling all inputs more than doubles output, what happens to cost per unit?" / Answer: "It falls: twice the
  cost spread over more than twice the output."
- Note: the 6 and 14 are a drawing of "more than double", not book numbers; the caption states no output figure.

**28 · `returns-names`** · reveal
- Source: brief lines 377–382, 408–414, 460–461.
- Screen: `CH8.list`, three rows: "× 2 inputs → more than × 2 output: increasing returns to scale", "… exactly × 2:
  constant returns to scale", "… less than × 2: decreasing returns to scale".
- Learn: "Getting more than double the output from double the inputs is increasing returns to scale. Exactly double:
  constant. Less: decreasing."
- Teach: "Read the three kinds of returns to scale."

**29 · `why-economies`** · scene
- Source: brief lines 462–465.
- Screen: two small sketches: workers each tied to one task chip (recalling the pilot's specialization), and a large
  factory outline with a periwinkle tag "huge setup cost" and gray labels "car plants, power stations, oil refineries".
- Learn: "Why does cost per unit fall with size? Big firms let workers specialize, and industries like car making need
  costly plants before making anything."
- Teach: "See two reasons big firms cost less per unit."

**30 · `why-diseconomies`** · scene
- Source: brief lines 469–470.
- Screen: an office sketch: one manager connected to three teams by white lines; it grows to many teams and the lines
  tangle; a gray "slower, costlier" tag.
- Learn: "Why does it rise again? In a huge firm, keeping everyone informed and working together gets hard and costly.
  That limits how big firms grow."
- Teach: "Watch a growing firm get harder to run."

**31 · `brakes`** · scene
- Source: brief lines 424–433.
- Screen: our car sketch; a gray tag "brake pads: $250, paid" on a wheel; a white tag "whole brake system: $1,500"
  appears.
- Learn: "One more idea about costs. You just paid $250 for new brake pads. Then you learn the whole brake system is bad:
  $1,500 to fix."
- Teach: "Meet the car with the bad brakes."

**32 · `sunk-guess`** · guess
- Source: brief lines 431–444.
- Screen: the car; a second car outline with a white tag "similar car: $1,600 more".
- Do: `W.options` `fix` "Fix it for $1,500", `replace` "Replace it: fixing totals $1,750", `tie` "It doesn't matter".
- Check: right `fix`; wrong `replace`.
- Learn: "Or you could sell this car and buy a similar one for $1,600 more. Should you fix it or replace it?"
- Teach: "Tap one of the three boxes below."
- After (`fix`): "Right: the $250 is gone either way. From here, fixing costs $1,500 and replacing costs $1,600."
- After (`replace`): "The $250 is spent whatever you choose. Counting from now, fixing costs $1,500, less than $1,600."
- After (`tie`): "They differ by $100: from here, fixing costs $1,500 and replacing costs $1,600."
- On reveal: the TMT of §1.6 (c) `sunk-guess`; the $250 tag turns gray and is struck out.
- Ask: "Fix for $1,500 or replace for $1,600, after $250 already spent on pads?" / Answer: "Fix: the $250 can't be
  recovered, so the real choice is $1,500 against $1,600."

**33 · `sunk-name`** · reveal
- Source: brief lines 415–418, 445–451.
- Screen: `CH10.card` "sunk cost": "A cost already paid that can't be gotten back. It is the same whatever you do next, so
  it has no place in the decision."
- Learn: "A cost that's already paid and can't be recovered is a sunk cost. It's the same whatever you do next, so leave it
  out of the choice."
- Teach: "Read the card about sunk costs."

**34 · `your-turn`** · your turn · YOUR TURN
- Source: the module's review question with three setups (brief lines 598–617), at 22,000 units, numbers unchanged.
- Screen: no axes. `MICRO.table` (`place: 'center'`) columns "Choice" (white), "FC" (periwinkle), "AVC" (lavender); rows
  1: $8,000, $1.00; 2: $12,000, $0.75; 3: $24,000, $0.25. A gray note "AVC is the same at every output". `W.options`
  below.
- Do: `W.options` `c2` "Choice 2", `c3` "Choice 3", `c1` "Choice 1"; `markWrong: true`.
- Check: right `c2`; wrong `c3`.
- Learn: "Your turn. A firm can set up in three ways, shown in the table. It plans to make 22,000 units. Which choice gives
  the lowest ATC?"
- Teach: "Tap one of the three boxes below."
- After (`c2`): "Right: $12,000 ÷ 22,000 is about $0.55, plus $0.75 makes $1.30 a unit. Choice 1 costs $1.36; choice 3,
  $1.34."
- After (`c3`): (shown with ✗) "Close, but not the lowest. Next beat: why choice 3 tempts."
- After (`c1`): (✗) "Its fixed cost is lowest, but its AVC of $1.00 is high: $0.36 + $1.00 = $1.36, above choice 2's
  $1.30."
- On reveal: an "ATC" column (teal) fills: $1.36, $1.30, $1.34; the $1.30 framed blue.
- Ask: "Which setup gives the lowest ATC for 22,000 units?" / Answer: "Choice 2: $12,000 ÷ 22,000 + $0.75 ≈ $1.30, against
  $1.36 (choice 1) and $1.34 (choice 3)."

**35 · `your-turn-why`** · reveal
- Source: the same question (brief lines 614–617).
- Screen: the table's row 3 highlighted; the TMT of §1.6 (c) `your-turn-why`.
- Learn: "Choice 3 tempts with the lowest AVC, $0.25. But its $24,000 spread over 22,000 units adds about $1.09 to each:
  $1.34 in all."
- Teach: "Split choice 3's ATC into its two parts."

**36 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: brief lines 221–234 and 316–318.
- Screen: the two-kitchens graph returns with the white "cheaper kitchen" line and the blue line at about 4¼; the
  `hook-guess` boxes return with the saved pick; "It depends on how much she makes" framed blue (✓ if it was the pick).
- Learn: "Back to the salsa maker. It depends on her plans: up to 4 cases a day, keep the $108 kitchen; for more, rent the
  extra equipment."
- Teach: "Compare your guess with the blue answer."

**37 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items:
  1. "In the long run every input can change, so a firm picks its fixed cost to suit the output it expects."
  2. "LRATC is the lowest ATC at each output once fixed cost is chosen. Each short-run ATC touches it once."
  3. "Economies of scale: LRATC falls as output grows. Diseconomies of scale: it rises."
  4. "A sunk cost is spent and can't come back: leave it out of decisions."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**38 · `teaser`** · scene · TEASER
- Source: lesson 6's opening (its brief, lines 18–28).
- Screen: four gray cards slide in face down, each with a "?"; a white tag "one seller … thousands of sellers".
- Learn: "Next: why wheat has thousands of sellers while your town's gas comes from one. How economists sort markets."
- Teach: "Next: Introduction to Market Structure"

### 1.8 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` for every beat from `salsa-offer` to `sunk-guess` and for `resolve` and `teaser` (a
sketch or an axes figure is on stage in all of them; tables and equations sit beside it); `null` for `sunk-name`,
`your-turn`, `your-turn-why` and `takeaway` (card, table or list only).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="depends"]` | `[data-opt="yes"]` |
| `at3-guess` | options | `[data-opt="k108"]` | `[data-opt="k216"]` |
| `at9-guess` | options | `[data-opt="k216"]` | `[data-opt="k108"]` |
| `cross-drag` | cursor drag (tol 0.5) | `h.drag([1, 0], [4.25, 0])` | `h.drag([1, 0], [6, 0])` |
| `lowest-at-3` | point tap (tol 0.6) | `h.tapWorld([2.5, 1.45])` | `h.tapWorld([2.5, 4.45])` |
| `touch-explore` | explore | `h.drag([3.333, 0], [5, 0])`, `h.drag([5, 0], [7.5, 0])`, `h.drag([7.5, 0], [2.5, 0])`; after each, `h.problem` unless the counter advanced | none |
| `b-tap` | point tap (tol 0.6) | `h.tapWorld([2.5, 4.45])` | `h.tapWorld([2.5, 1.45])` |
| `b-to-a` | options | `[data-opt="smaller"]` | `[data-opt="keep"]` |
| `snow-guess` | options | `[data-opt="plows"]` | `[data-opt="drivers"]` |
| `econ-drag` | cursor drag (tol 0.5) | `h.drag([1.667, 0], [5, 0])` | `h.drag([1.667, 0], [2.5, 0])` |
| `returns-guess` | options | `[data-opt="falls"]` | `[data-opt="same"]` |
| `sunk-guess` | options | `[data-opt="fix"]` | `[data-opt="replace"]` |
| `your-turn` | options (`markWrong`) | `[data-opt="c2"]` | `[data-opt="c3"]` |

Tests the lesson adds (part 1 §2.1 and the process doc §6): `numbers.test.mjs` pins, through `MICRO.costs` in Node, the
two kitchens' ATC columns and the crossing √18; the family's `S.min('atc')` for k = 6 (Q = 6, 272) and for k = 3, 9
(3.49, 7.80 to 0.01); LRATC at 3, 6, 9 (289, 272, 283) and ATC₆ at 3 and 9 (349, 303); that `MICRO.lowerEnvelope` of
k = 2, 2.05, …, 10 equals LRATC within 0.05 on [2, 10] and its `which` picks the k nearest Q; the your turn's ATCs at
22,000 ($1.36, $1.30, $1.34) and their order at 12,000 and 30,000. `lesson.test.mjs` pins the `c3` explanation in
`your-turn-why`, that `cross-drag` judges 4.25 right and 6 wrong (with the "bottom of ATC₂" after-caption), and that the
family axes render no dollar tick labels.

### 1.9 Teacher's guide

- **Big idea** (about 25 minutes): fixed cost is fixed only in the short run. Given time, a firm chooses its equipment for
  the output it expects: low fixed cost for small output, high fixed cost (and low variable cost) for large output. The
  lowest short-run ATC at each output traces its long-run curve, LRATC, and each short-run curve touches it
  once. LRATC falls while there are economies of scale and rises with diseconomies. Sunk costs, already spent and gone,
  play no part in decisions.
- **Concepts and the beats that teach them:**
  - Short run and long run; fixed cost as a choice: `salsa-offer`, `long-run`, `more-fc`, `less-vc`.
  - Two kitchens and when each is cheaper: `at3-guess`, `at9-guess`, `why-flip`, `two-curves`, `cross-drag`,
    `best-of-two`.
  - Short-run ATC curves, LRATC, tangency: `many-sizes`, `family`, `lowest-at-3`, `lratc`, `touch`, `not-bottom`,
    `touch-explore`.
  - Short-run moves along a curve; long-run moves to LRATC: `b-tap`, `b-to-a`, `y-to-x`, `surge`, `snow-guess`.
  - Economies and diseconomies of scale; returns to scale; their sources: `econ-drag`, `scale-names`, `returns-guess`,
    `returns-names`, `why-economies`, `why-diseconomies`.
  - Sunk cost: `brakes`, `sunk-guess`, `sunk-name`.
  - Practice: `your-turn`, `your-turn-why`; the opening question: `resolve`.
- **Examples** (on screen; what students predict; the reveal): the two kitchens ($72 against $90 at 3 cases; $120 against
  $78 at 9; crossing at about 4¼ cases); the family of kitchens (A, B, C, X, Y; LRATC lowest at 6 cases); the two cities'
  snowplows; doubling every input; the brake repair ($1,500 against $1,600; the $250 is sunk); the three setups (choice 2
  at 22,000 units).
- **Where students go wrong, and what to say:**
  - Drawing each short-run ATC touching LRATC at its own lowest point: only the curve at LRATC's bottom does (C). Left of
    C the touching point is on the falling side of the short-run curve, right of C on the rising side (`not-bottom`).
  - Letting a short-run ATC dip below LRATC: LRATC is the lowest possible ATC at each output, so nothing goes under it.
  - Mixing up diminishing returns and decreasing returns to scale: diminishing returns is the short run, one input added
    to fixed equipment; returns to scale is the long run, every input grown together.
  - Thinking economies of scale mean "big firms are always cheaper": only while LRATC is falling; past its bottom,
    growing raises cost per unit.
  - Counting a sunk cost ("I've already paid $250, so fixing really costs $1,750"): compare only costs still to come.
  - The your turn: choosing the setup with the lowest AVC (choice 3) or the lowest fixed cost (choice 1) without
    spreading the fixed cost over the planned output.
- **Background:**
  - The two kitchens' numbers fit one pattern: fixed cost 36k and VC = 36Q²/k for a kitchen built for k cases (k = 3:
    $108, 12Q²; k = 6: $216, 6Q²). With only that pattern every kitchen's lowest ATC would be $72 and the long-run curve
    would be flat at $72 (constant returns to scale). The book's long-run figure adds what makes it U-shaped: savings that
    come with size and coordination costs that grow with it.
  - The long-run figure has no dollar scale, as in the course book. It is drawn from a measured model whose curves keep
    the book's shapes and positions (A, C, X at 3, 6, 9 cases; each short-run curve touching LRATC once).
  - The review question in full: at 12,000 units choice 1 is cheapest ($1.67), at 22,000 choice 2 ($1.30), at 30,000
    choice 3 ($1.05). A firm that has made 12,000 units with choice 1 and sees demand rise to 22,000 for good has a short-
    run ATC of $1.36 (choice 1 at 22,000), which falls to $1.30 in the long run once it switches to choice 2. If the rise
    is temporary, it keeps choice 1.
  - Network externalities, one more cause of economies of scale, come up in later units: a good worth more to each user
    as more people use it (software is the usual example).
  - With hindsight the brake choice is different: had you known at the start that pads plus system would cost $1,750,
    buying the $1,600 car would have been right. Once the $250 is paid, it no longer counts.
  - The cost measures so far: FC, VC, TC = FC + VC, AFC, AVC, ATC, MC are short-run ideas (fixed cost exists only in the
    short run); LRATC is a long-run idea. In the long run all costs are variable.
  - Book order: the course book puts long-run costs right after short-run costs and before market structure; the AP
    framework does the same.

### 1.10 Summary (`src/summary.js`)

- **key:** `\text{LRATC at } Q = \text{the lowest short-run } \mathrm{ATC} \text{ at } Q` (ATC teal; LRATC white).
- **keep:** (1) "In the long run a firm chooses its fixed cost for the output it expects." (2) "LRATC is the floor under
  every short-run ATC; it falls with economies of scale and rises with diseconomies." (3) "Sunk costs are gone: ignore
  them."
- **hero:** the family axes draw; faint teal curves draw one after another; the white LRATC traces their bottom edge; the
  two gray braces "economies of scale" and "diseconomies of scale" write (about 2.6 s).
- **strip:** none.
- **parts:** "Two kitchens" `salsa-offer` (still `why-flip`); "The cheaper kitchen" `two-curves` (still `best-of-two`);
  "The long-run curve" `many-sizes` (still `not-bottom`); "Short run and long run" `touch-explore` (still `snow-guess`);
  "Economies of scale" `econ-drag` (still `why-diseconomies`); "Sunk costs" `brakes` (still `sunk-name`); "Your turn"
  `your-turn` (still `your-turn-why`).
- **guesses:** `hook-guess` (see `resolve`), `at3-guess`, `at9-guess`, `cross-drag` (`opts: { right: 'about 4¼ cases',
  tried: 'elsewhere' }`), `lowest-at-3` (`opts: { right: 'A', tried: 'elsewhere' }`), `b-tap` (`opts: { right: 'B',
  tried: 'elsewhere' }`), `b-to-a`, `snow-guess`, `econ-drag` (`opts: { right: '6 cases', tried: 'elsewhere' }`),
  `returns-guess`, `sunk-guess`, `your-turn` (see `your-turn-why`).

### 1.11 What counts as already taught (lesson 5)

From the earlier lessons: short run and long run, fixed and variable inputs (production function); FC, VC, TC, ATC, AFC,
AVC, the U shape, specialization and the spreading effect (firm costs). Recalled on screen in a phrase where used
(`long-run`, `more-fc`, `less-vc`, `why-economies`). No idea from AP Units 1–2 needs a show-and-explain beat. New words,
each defined where it first appears: short-run ATC curve (`many-sizes`), LRATC (`lratc`), economies and diseconomies of
scale (`econ-drag`, `scale-names`), increasing, constant and decreasing returns to scale (`returns-names`), sunk cost
(`sunk-name`). "Specialize" is recalled from the firm-costs lesson.

### 1.12 The four habits, in summary

| Habit | Where | Within its limit because |
| --- | --- | --- |
| Discover, don't announce | `many-sizes` → `lowest-at-3` before `lratc`; `why-flip` after the two guesses | 2 and 1 extra beats |
| Color-linked captions | FC, VC, TC, ATC and the kitchens' ATC₁ … ATC₉ in their colors; LRATC and points white | at most 3 tinted tokens per caption |
| Moving equations | `at3-guess`, `why-flip`, `sunk-guess`, `your-turn-why` | one per beat, about 3 symbols change, 1–1.4 s |
| Move it and watch | `best-of-two` (watch), `family` (watch), `touch-explore` (drag), `econ-drag` (drag guess) | one live figure per claim; the handle stays on the quantity axis inside the plot at every size |

---

## 2. Lesson 6: `micro-03-6-introduction-to-market-structure`, *Introduction to Market Structure*

**Folder** `lessons/micro-03-6-introduction-to-market-structure/`; **page title** "Introduction to Market Structure";
**quote** part 1 §5 (Smith, the price of monopoly; its ask and answer fit this lesson as written).
1 + 37 beats, about 22 minutes. Per the course design it stays short on monopoly, oligopoly and monopolistic
competition: what tells the four types apart, not how each behaves. It has no cost graph.

### 2.1 From the course book

Real industries the book names stay named (wheat, corn, breakfast cereal, diamonds, natural gas, airlines, bananas,
colas, grocery stores, aircraft, cars). Companies, brands and people are not named anywhere a person sees (§5, D8): "the
biggest cereal maker", "one company", "a chip maker".

- **Markets vary: fierce competition in some, rivals that seem to coordinate in others, a single seller in some; four
  models** (brief lines 18–28). Used in `many-markets`.
- **Two dimensions: one, a few or many firms; identical or differentiated goods (different, but substitutes, like two
  colas)** (brief lines 29–37). Used in `two-questions`, `differentiated`.
- **The grid of market types, with "not applicable" for one firm selling a differentiated good** (brief lines 45–83).
  Rebuilt as our grid (rows one / a few / many, columns identical / differentiated). Used in `grid`, `pc-cell`,
  `monopolist`, `na-guess`, `oligopoly-cells`, `mc-name`, and the hero.
- **Two neighboring organic tomato farmers sell to the same grocery chains; should one stop the other, or should they
  agree to grow less? No: hundreds or thousands of growers, so one farm's output can't move the price; focusing on a few
  rivals is a sign competition is limited** (brief lines 85–98). Used as the HOOK (`neighbors`, `hook-guess`), in
  `thousands` and in `resolve`.
- **Price-taking firms and consumers; a perfectly competitive market is one where everyone is a price-taker** (brief
  lines 99–113, 120–123, 184–188). Used in `price-taker`.
- **Wheat and corn markets are perfectly competitive; breakfast cereal is not** (brief lines 138–142). Used in
  `wheat-cereal-guess`.
- **Condition 1: many firms, none with a large market share (the fraction of industry output a firm makes); the biggest
  cereal maker sells about a third of all cereal** (brief lines 130–132, 143–155). Used in `market-share`.
- **Condition 2: a standardized product (a commodity), which buyers see as the same from every firm; cereal brands are
  not substitutes** (brief lines 133–136, 156–165). Used in `standardized`.
- **Usually also free entry and exit** (brief lines 208–211, 238–250). Used in `free-entry`.
- **A diamond monopoly built in the 1880s by buying up South Africa's mines** (brief lines 260–266). Used in `diamonds`.
- **Monopolist: the only producer of a good with no close substitutes; monopoly is its industry** (brief lines
  270–275, 282–285). Used in `monopolist`.
- **Barrier to entry, and its four kinds: control of a scarce resource, economies of scale, technological superiority,
  government-created barriers** (brief lines 286–305). Used in `barrier`.
- **Local natural gas: the large fixed cost of gas lines gives the biggest seller the lowest average total cost; a
  natural monopoly; local utilities** (brief lines 290–293, 306–324). Used in `gas-guess`, `natural-monopoly`.
- **Technological superiority fades as rivals catch up; patents (16–20 years) and copyrights (creator's life plus 70
  years)** (brief lines 338–342, 348–352, 363–378). Used in `legal-barriers` (copyrights in the guide).
- **Oligopoly: a few sellers; two or three airlines on most routes, three firms with 65% of world banana exports, colas**
  (brief lines 392, 400–406, 442–445). Used in `few-sellers`, `oligopoly-cells`.
- **Market power and imperfect competition** (brief lines 393–399, 446–450). Used in `market-power`.
- **A small town with two grocery stores is an oligopoly too: the count matters, not the size** (brief lines 407–410).
  Used in `town-guess`.
- **Counting firms can mislead: nearly a hundred US airlines, most small regional ones** (brief lines 423–430). Used in
  `count-misleads`.
- **Concentration ratios (four firms 25, 20, 15, 10 → 70; eight firms adding 9, 8, 6, 2 → 95) and the HHI (shares 60,
  25, 15 → 4,450)** (brief lines 431–439, 451–460, 468–479). Used in `cr-guess`, `hhi-guess`, with `MICRO.table` and the
  book's shares (part 1 ruling on item 11: no share bars).
- **A mall food court's only Chinese food stand: can't charge $15 against a $4 burger meal, but won't lose every customer
  by charging a bit more** (brief lines 537–551, 600–606). Used in `food-court`, `food-guess`.
- **Monopolistic competition: many firms, differentiated products, free entry and exit in the long run; examples: food
  court vendors, gas stations along a highway, hotels at a beach resort; product differences of style, location or
  quality** (brief lines 558–582, 607–615). Used in `mc-name`, `sort-product`.
- **The module's review question about four industries** (brief lines 620–630): its item about high-fashion designers
  is the YOUR TURN, wording ours, facts unchanged.
- **The next module's opening: a tomato farm among many, taking the price as given** (lesson 7's brief, opening lines).
  Used in `teaser`.
- **Left out, to the guide:** the standardized-product sidebar (champagne, kimchi: brief lines 193–236); antitrust law
  (brief lines 276–280); network externalities (brief lines 353–362); the patented baldness drug and patents in poor
  countries (brief lines 363–366, 379–386); copyrights (brief lines 369–371); the HHI table of seven industries (brief
  lines 484–534); a price-taking firm's horizontal demand curve (brief lines 178–183, lesson 7's topic); collusion in
  oligopoly (brief lines 602–606, the AP unit on imperfect competition); the review's other items (brief lines 621–627,
  630, 632–701).

### 2.2 Arc

- **Hook:** two neighboring organic tomato farms sell to the same stores. Should one try to get its neighbor to grow
  fewer tomatoes? (`neighbors`, `hook-guess`; held). **Resolved** in `resolve` (beat 36): no. Among thousands of growers,
  two farms growing less wouldn't move the price; keeping a close eye on a few rivals is what sellers in an oligopoly
  do. The held pick is judged there.
- **Confession:** none (§5, D3).
- **Your turn** (`your-turn`, beat 34): many designers sell high-fashion clothes, each with its own style and loyal
  buyers. Right: monopolistic competition. **Tempting wrong answer: monopoly**, because each designer is the only seller
  of that style. Explained in `your-turn-why` (beat 35): other designers' clothes are close substitutes, and there are
  many designers; a monopolist's good has no close substitutes.
- **Takeaway** (beat 37); **teaser** (beat 38): next, a tomato farm that can't set its price: how does it decide how much
  to grow?

### 2.3 Numbers

| What | Arithmetic | On screen |
| --- | --- | --- |
| Four-firm concentration ratio (brief lines 436–437) | 25 + 20 + 15 + 10 = 70 | "70%" |
| Eight-firm concentration ratio (brief lines 438–439) | 70 + 9 + 8 + 6 + 2 = 95 | "95%" (a wrong option and an after-caption) |
| HHI (brief lines 474–477) | 60² + 25² + 15² = 3,600 + 625 + 225 = 4,450; shares sum to 100 | "4,450"; wrong options "100" (shares added unsquared) and "3,600" (largest share squared) |
| Banana exports (brief lines 403–404) | three firms, 65% | "65%" |
| Biggest cereal maker (brief lines 149–150) | about one-third of sales | "about a third" |
| Patent length (brief lines 367–368) | 16 to 20 years | "16 to 20 years" |
| US airlines (brief lines 427–429) | nearly one hundred | "nearly 100" |
| Food court prices (brief lines 541–542) | $15 lunch against $4 burger meal | "$15", "$4" |

### 2.4 Colors

| Quantity | Color |
| --- | --- |
| the market price (the gray-framed price tag in `thousands`, `price-taker`) | pink |
| fixed cost (the gas lines' tag in `gas-guess`, `natural-monopoly`) | periwinkle |
| market-type names, the grid's cells and headers, sellers, products, shares, cards | white |
| the learner's picks and sorted tags | yellow |
| revealed truths (right option frames, the filled ratio and HHI, right bins) | blue |
| frames, row and column rules, notes, counters, "?" cells, "not applicable" | gray |

No second use of a color. The four market types are white, not palette colors, because the palette's colors already
mean cost and price quantities across the course (§5, D9).

### 2.5 World

- **The grid** (`FIG.typeGrid`, lesson-local): world box (0, 0)–(10, 6). Header row at y 5–6: gray "Products:" with
  white "identical" (cell x 3–6.5) and "differentiated" (x 6.5–10). Row labels at x 0–3: gray "Sellers:" with white
  "one" (y 3.33–5), "a few" (y 1.67–3.33), "many" (y 0–1.67). Six cells: (one, identical) → "Monopoly"; (one,
  differentiated) → gray "not applicable"; (a few, both) → "Oligopoly"; (many, identical) → "Perfect competition";
  (many, differentiated) → "Monopolistic competition". Cell text 15 px (13 under 700 px), wrapped at a space to at most
  two lines; a cell fills by writing its name, then a 0.1 white fill. `grid.cell(row, col)` → `{ fill(text) Anim,
  flash(), mark(color) }`; `grid.question(row, col)` writes a gray "?".
- Sketches (the farms, the colas, the diamond mines, the gas lines, the airport, the grocery stores, the food court)
  sit in (0, 0)–(10, 6).
- Tables (`cr-guess`, `hhi-guess`) use `MICRO.table` with `place: 'center'` and no world figure.
- `figure` in `check.config.mjs`: `[[0, 0], [10, 6]]` while the grid or a sketch is on stage, `null` otherwise.

### 2.6 Habits

- **(a) Need → idea → do:**
  - Sorting markets: need (`many-markets`: markets differ wildly; a way to sort them is needed) → idea posed as a question
    (`two-questions`: which two questions would tell them apart?) → do (`grid`). 2 extra beats.
  - Measuring concentration: need (`count-misleads`: counting firms can mislead) → idea and do (`cr-guess`: add the
    biggest firms' shares). 1 extra beat.
- **(b) Tint list:** "market price" pink in `thousands` and `price-taker`; "fixed cost" periwinkle in `gas-guess` and
  `natural-monopoly`. Nothing else is tinted: names of market types are white.
- **(c) Moving equations:**
  - `cr-guess` (after the reveal): `25 + 20 + 15 + 10` → `= 70\%` (the four numbers slide together into 70).
  - `hhi-guess` (after the reveal): `\mathrm{HHI} = 60^2 + 25^2 + 15^2` → `\mathrm{HHI} = 3{,}600 + 625 + 225 = 4{,}450`.
- **(d) Move it and watch:** none. The lesson makes no claim that something holds for every figure of a kind; it defines
  categories and sorts examples into them. The two sorts (`sort-sellers`, `sort-product`) are where the learner acts on
  every case.

### 2.7 Beats

**2 · `neighbors`** · scene · HOOK
- Source: brief lines 85–87.
- Screen: our sketch: two farm plots side by side with rows of tomato plants (white outlines), a fence between them; two
  crates roll from each to one store outline labeled "grocery chain".
- Learn: "Two neighboring farms both grow organic tomatoes. They sell to the same grocery chains, so in a real sense they
  compete."
- Teach: "Meet two neighboring tomato farms."

**3 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: brief lines 88–89.
- Screen: the sketch stays; `W.options` below.
- Do: `W.options` `stop` "Yes: push the neighbor to grow less", `deal` "Yes: both agree to grow less", `no` "No: leave
  the neighbor alone". Saved in `ctx.store.hook`.
- Learn: "Should one farm try to get its neighbor to grow fewer tomatoes?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll see what kind of market these farms are in and check your guess at the end."
- Ask: "Should one tomato farm try to get its neighbor to grow less?" / Answer: "Held until `resolve`: no. Thousands of
  farms grow tomatoes, so two growing less wouldn't move the price."

**4 · `many-markets`** · scene (need)
- Source: brief lines 24–26.
- Screen: the farms shrink to a small card; three more cards slide in: a crowd of stalls (gray "fierce rivals"), two
  shops with a handshake line between them ("rivals holding back"), one gas tower ("one seller").
- Learn: "Markets differ a lot. In some, firms fight hard; in others rivals seem to hold back together; some have just one
  seller."
- Teach: "Compare the four kinds of market."

**5 · `two-questions`** · scene (idea)
- Source: brief lines 26–31.
- Screen: two gray question cards: "How many sellers? one · a few · many" and "Are the products identical or
  differentiated?".
- Learn: "Economists sort markets with two questions. How many firms sell: one, a few, or many? And are their products
  identical?"
- Teach: "Read the two sorting questions."

**6 · `differentiated`** · scene (show-and-explain: substitutes; §5, D11)
- Source: brief lines 32–33.
- Screen: two cola cans (white outlines, no brand marks) with different tags "sweeter", "sharper"; a gray arrow "buy
  this one instead" between them. Then two wheat sacks with no tags: "the same".
- Learn: "Two colas taste different, yet you'd drink one if the other ran out: they're substitutes. Goods like that are
  differentiated."
- Teach: "Compare the colas with the wheat."

**7 · `grid`** · reveal
- Source: the book's grid of market types (brief lines 45–83).
- Screen: `FIG.typeGrid` draws: headers, rules, and a gray "?" in each of the six cells.
- Learn: "Put the two questions together and you get a grid. Its cells hold four kinds of market, called market
  structures."
- Teach: "Look at the empty grid of market types."

**8 · `thousands`** · scene
- Source: brief lines 89–93.
- Screen: the farms sketch zooms out: the two plots become two of hundreds of small plots (a white dot grid); a pink
  price tag "market price" above. One plot doubles its rows; the tag doesn't move.
- Learn: "Back to the tomatoes. Thousands of farms grow them. If one grew more or less, the market price wouldn't
  budge."
- Teach: "Watch one farm change and the price stay."

**9 · `price-taker`** · scene
- Source: brief lines 99–113, 184–188.
- Screen: `CH10.card` "price-taker": "A buyer or seller whose actions can't change the market price. It takes the price as
  given." The pink tag stays.
- Learn: "A firm that can't change the market price, only take it as given, is a price-taker. Buyers can be price-takers
  too."
- Teach: "Read the card about price-takers."

**10 · `wheat-cereal-guess`** · guess
- Source: brief lines 138–142.
- Screen: two cards: a wheat field outline and a cereal bowl outline; `W.options` below. A gray note: "In a perfectly
  competitive market, every buyer and seller is a price-taker."
- Do: `W.options` `wheat` "Wheat farming", `cereal` "Breakfast cereal making", `both` "Both".
- Check: right `wheat`; wrong `both`.
- Learn: "A market where every buyer and seller is a price-taker is perfectly competitive. Which of these two markets is
  one?"
- Teach: "Tap one of the three boxes below."
- After (`wheat`): "Right: thousands of farms grow wheat, and wheat is wheat. Cereal makers compete hard, but not that
  way."
- After (`cereal`): "Cereal makers compete hard, but a few big firms sell most cereal, and brands differ. Wheat is the
  one."
- After (`both`): "Only wheat. A few big firms sell most cereal, and buyers don't treat the brands as the same."
- Ask: "Wheat farming or breakfast cereal: which is perfectly competitive?" / Answer: "Wheat: many small farms selling the
  same good. Cereal has a few big makers and differing brands."

**11 · `market-share`** · scene
- Source: brief lines 130–132, 143–155.
- Screen: a white circle for "all wheat sales" with hundreds of tiny wedges; a circle for "all cereal sales" with one
  wedge of about a third outlined (gray "biggest maker"), and three more large wedges.
- Learn: "Why wheat? Rule 1: lots of firms, none with a big market share, its part of all sales. The top cereal maker
  sells about a third."
- Teach: "Compare the two circles of sales."
- Note: the circles are the book's statement drawn, no numbers beyond "about a third"; not share bars (§4, item 9).

**12 · `standardized`** · scene
- Source: brief lines 133–136, 156–165.
- Screen: wheat sacks from three farms with the same tag; cereal boxes with different shapes; a gray "≠" between two
  boxes.
- Learn: "Rule 2: a standardized product, one buyers see as the same from any firm. Wheat is wheat, but buyers won't swap
  any cereal for another."
- Teach: "Compare the wheat sacks with the cereal boxes."

**13 · `free-entry`** · scene
- Source: brief lines 208–211, 238–250.
- Screen: the dot grid of farms; a few dots fade in at an edge (gray "entry") and a few fade out (gray "exit").
- Learn: "Usually there's a third feature, free entry and exit: new firms can start up easily, and old ones can leave
  easily."
- Teach: "Watch farms come and go freely."

**14 · `pc-cell`** · reveal
- Source: brief lines 34–35, 248–250.
- Screen: the grid returns; the (many, identical) cell fills "Perfect competition".
- Learn: "Many firms, identical products, and usually free entry and exit: that's perfect competition. Its cell fills
  in."
- Teach: "Watch the first cell fill."

**15 · `diamonds`** · scene
- Source: brief lines 260–266.
- Screen: our sketch: a row of small mine outlines, each with its own flag; one by one their flags switch to the same
  flag; a gray date tag "1880s → 1889".
- Learn: "The other extreme: in the 1880s one man bought most of South Africa's diamond mines. By 1889 his company made
  nearly all the world's diamonds."
- Teach: "Watch one company take over the mines."

**16 · `monopolist`** · reveal
- Source: brief lines 270–275, 282–285.
- Screen: `CH10.card` "monopolist": "The one and only seller of a good with no close substitutes. Its industry is a
  monopoly." Then the grid's (one, identical) cell fills "Monopoly".
- Learn: "A firm that alone makes a good with no close substitutes is a monopolist, and its industry is a monopoly."
- Teach: "Read the card, then watch the cell fill."

**17 · `na-guess`** · guess
- Source: the grid's "not applicable" cell (brief lines 69–71).
- Screen: the grid; the (one, differentiated) cell's "?" flashes.
- Do: `W.options` `na` "Nothing: it can't happen", `mono` "Monopoly", `pc` "Perfect competition".
- Check: right `na`; wrong `mono`.
- Learn: "Look at the cell for one seller with a differentiated product. Which market structure goes there?"
- Teach: "Tap one of the three boxes below."
- After (`na`): "Right: differentiated means different from rivals' goods. A lone seller has no rivals to differ from."
- After (`mono`): "Monopoly has one seller, but its cell is the identical column. With no rivals, there's nothing to be
  different from."
- After (`pc`): "Perfect competition needs many sellers, and this row has one. The cell stays empty: it can't happen."
- On reveal: the cell writes a gray "not applicable".
- Ask: "Why is one seller with a differentiated product not a market type?" / Answer: "Differentiated means different from
  other sellers' goods; with one seller there are none, so the cell is not applicable."

**18 · `barrier`** · scene
- Source: brief lines 286–300, 302–305.
- Screen: the mines sketch returns behind a gray fence; small outlines of would-be rivals stop at it. `CH8.list` (gray
  heading "four kinds"): "control of a key resource", "economies of scale", "a technology lead", "the law".
- Learn: "Others want a share of a monopoly's profit. To last, it needs a barrier to entry, something that keeps rivals
  out, like owning the mines."
- Teach: "See what keeps rivals out."

**19 · `gas-guess`** · guess
- Source: brief lines 306–317.
- Screen: our sketch: a town's streets with gas lines under them (white), a periwinkle tag "lines: a huge fixed cost".
- Do: `W.options` `scale` "Its lines cost a fortune to lay", `patent` "It holds a patent on gas", `tech` "It has better
  technology".
- Check: right `scale`; wrong `patent`.
- Learn: "In most towns just one company pipes in natural gas. What keeps a second company from competing?"
- Teach: "Tap one of the three boxes below."
- After (`scale`): "Right: the lines cost the same however much gas flows, so the biggest seller has the lowest average
  total cost."
- After (`patent`): "Gas can't be patented. The barrier is the lines' huge fixed cost: spread over more gas, it gives the
  biggest firm the lowest cost."
- After (`tech`): "Rivals could match the technology. The barrier is the lines' huge fixed cost, cheapest per unit for
  the biggest seller."
- Ask: "Why does one company supply a town's natural gas?" / Answer: "Economies of scale: the fixed cost of gas lines,
  spread over more gas, gives the biggest firm the lowest ATC, so rivals can't compete."

**20 · `natural-monopoly`** · scene
- Source: brief lines 290–293, 313–324.
- Screen: a small `MICRO.axes`-free sketch: a falling white curve over the whole width, a gray "one firm" dot at the
  right end and "two firms" dots higher up at half the output each; gray icons "water, gas, electricity".
- Learn: "When economies of scale make one firm cheaper than two for all the output a market wants, it's a natural
  monopoly: water, gas, power."
- Teach: "See why one firm beats two here."
- Note: the falling curve is a sketch (no axes or numbers), recalling the previous lesson's falling LRATC; it is not a
  cost schedule.

**21 · `legal-barriers`** · scene
- Source: brief lines 338–342, 348–352, 363–378.
- Screen: two cards: a chip outline with a gray "lead fades" arrow; a document with a seal labeled "patent: 16–20 years".
- Learn: "Two more barriers: a technology lead, which rivals usually catch up with, and the law. A patent gives an
  inventor 16 to 20 years alone."
- Teach: "See two more barriers to entry."

**22 · `few-sellers`** · scene
- Source: brief lines 392, 400–406.
- Screen: three cards: an air route with two plane outlines; a banana bunch with a gray "3 firms: 65% of exports"; two
  cola cans.
- Learn: "Many goods come from just a few sellers: two or three airlines fly most routes, and three firms ship 65% of the
  world's bananas. That's an oligopoly."
- Teach: "Meet markets with just a few sellers."

**23 · `oligopoly-cells`** · reveal
- Source: brief lines 35–36, 73.
- Screen: the grid; both "a few" cells fill "Oligopoly" (one with the airline icon, one with the colas).
- Learn: "A few sellers may sell identical goods or different ones, so oligopoly fills both middle cells."
- Teach: "Watch both middle cells fill."

**24 · `market-power`** · scene
- Source: brief lines 393–399, 446–450.
- Screen: two plane outlines; one shrinks its schedule (fewer seats) and a pink price tag above rises.
- Learn: "These few sellers know their output moves the price. That ability is market power. Rivals that compete but have
  it are in imperfect competition."
- Teach: "Watch fewer seats push the price up."

**25 · `town-guess`** · guess
- Source: brief lines 407–410.
- Screen: our sketch: a small town with two small store outlines.
- Do: `W.options` `oli` "An oligopoly", `pc` "Perfect competition", `mono` "A monopoly" (articles keep the right
  option's text out of `oligopoly-cells`' caption, two beats back, for the lint).
- Check: right `oli`; wrong `pc`.
- Learn: "A small town has just two grocery stores, both small businesses. Which market structure is this?"
- Teach: "Tap one of the three boxes below."
- After (`oli`): "Right: what counts is how many sellers there are, not how big they are. Two stores make an oligopoly."
- After (`pc`): "Small firms, but only two of them: each knows what the other charges. That's an oligopoly."
- After (`mono`): "A monopoly has one seller; this town has two. A few sellers make an oligopoly."
- Ask: "Two small grocery stores in a small town: which market structure?" / Answer: "Oligopoly: the number of sellers
  matters, not their size."

**26 · `count-misleads`** · scene (need)
- Source: brief lines 423–430.
- Screen: a spread of about 100 tiny plane dots; most stay gray and small, a handful grow large and white.
- Learn: "Counting firms can mislead. The US has nearly 100 airlines, but most are small regional ones; a handful of big
  ones fly most travelers."
- Teach: "Compare the many small airlines with the big few."

**27 · `cr-guess`** · guess (idea)
- Source: brief lines 431–439, 468–470.
- Screen: `MICRO.table` columns "Firm" (white), "Share of sales" (white, fmt `(v) => v + '\\%'`); rows 1–4: 25%, 20%,
  15%, 10%; a gray row "next four: 9%, 8%, 6%, 2%".
- Do: `W.options` `c70` "70%", `c25` "25%", `c95` "95%".
- Check: right `c70`; wrong `c95`.
- Learn: "Better: ask what share of sales the biggest firms have. The top four have 25%, 20%, 15% and 10%. What do they
  have together?"
- Teach: "Tap one of the three boxes below."
- After (`c70`): "Right: 70%. This is the four-firm concentration ratio. The higher it is, the more likely an oligopoly."
- After (`c25`): "25% is the biggest firm alone. Add all four: 25 + 20 + 15 + 10 = 70%, the four-firm concentration
  ratio."
- After (`c95`): "95% adds the next four firms too: the eight-firm ratio. The top four alone have 70%."
- On reveal: the TMT of §2.6 (c) `cr-guess`.
- Ask: "Shares 25%, 20%, 15%, 10%: what is the four-firm concentration ratio?" / Answer: "70: the sum of the four largest
  shares. Adding the next four (9, 8, 6, 2) gives the eight-firm ratio, 95."

**28 · `hhi-guess`** · guess
- Source: brief lines 456–460, 471–479.
- Screen: `MICRO.table` columns "Firm", "Share"; rows 60%, 25%, 15%; after the reveal a third column "Share²" fills
  3,600, 625, 225.
- Do: `W.options` `h4450` "4,450", `h100` "100", `h3600` "3,600".
- Check: right `h4450`; wrong `h100`.
- Learn: "A second measure, the HHI, squares each firm's share, then adds them. Three firms hold 60%, 25% and 15%. What's
  the HHI?"
- Teach: "Tap one of the three boxes below."
- After (`h4450`): "Right: 3,600 + 625 + 225 = 4,450. Squaring makes big firms count far more, so a few giants give a
  huge HHI."
- After (`h100`): "100 just adds the shares. The HHI squares each first: 3,600 + 625 + 225 = 4,450."
- After (`h3600`): "3,600 is the biggest firm's square alone. Add the others' squares, 625 and 225: 4,450."
- On reveal: the TMT of §2.6 (c) `hhi-guess`.
- Ask: "Shares 60%, 25%, 15%: what is the HHI?" / Answer: "60² + 25² + 15² = 3,600 + 625 + 225 = 4,450."

**29 · `food-court`** · scene
- Source: brief lines 537–548.
- Screen: our sketch: a food court, a dozen stand outlines with tags ("burgers", "pizza", "tacos", …); one tagged
  "Chinese food" in white. A gray "$15?" over it next to a "$4 burger meal" tag, then "$15" fades and a "a bit more" tag
  appears.
- Learn: "A mall food court has a dozen stands, and one sells the only Chinese food. It can't charge $15 when a burger
  meal is $4, but a bit more is fine."
- Teach: "Meet the only Chinese food stand."

**30 · `food-guess`** · guess
- Source: brief lines 549–551, 600–606.
- Screen: the sketch stays; `W.options` with four boxes.
- Do: `W.options` `none` "None of these", `mono` "Monopoly", `oli` "Oligopoly", `pc` "Perfect competition".
- Check: right `none`; wrong `mono`.
- Learn: "So which of the market structures we've met fits the Chinese food stand?"
- Teach: "Tap one of the four boxes below."
- After (`none`): "Right: it sets its own price a little, so it isn't perfect competition, but a dozen stands compete
  with it."
- After (`mono`): "It's the only Chinese food, but burgers and pizza are close substitutes. A monopoly has no close
  substitutes."
- After (`oli`): "An oligopoly has only a few sellers. This food court has a dozen, and new stands can open."
- After (`pc`): "Its food differs from the others', so it can charge a bit more without losing everyone. That's not price-
  taking."
- Ask: "Which market structure fits the only Chinese food stand in a busy food court?" / Answer: "None of the three
  so far: many sellers with differentiated products, the fourth type, monopolistic competition."

**31 · `mc-name`** · reveal
- Source: brief lines 558–582, 607–611.
- Screen: `CH8.list` three rows: "many sellers", "differentiated products", "easy to enter and leave in the long run"; then
  the grid's (many, differentiated) cell fills "Monopolistic competition". The grid is complete.
- Learn: "Many sellers, differentiated products, free entry and exit: monopolistic competition. Each stand has a little
  market power, not much."
- Teach: "Watch the last cell fill."

**32 · `sort-sellers`** · guess (sort, pass 1; part 1 D15)
- Source: the lesson's own examples (brief lines 138–155, 306–312, 400–406, 537–539, 363–368).
- Screen: `W.sorter`, bins `one` "One seller", `few` "A few sellers", `many` "Many sellers"; cards dealt in this order:
  `wheat` "Wheat farms", `gas` "A town's gas company", `route` "Airlines on one shuttle route", `food` "Stands in a mall
  food court", `cereal` "Breakfast cereal makers", `drug` "The maker of a newly patented drug". `counter: true`.
- Do: place every card (tap a bin or drag the card onto it). Judged by `reveal(key)` with key wheat → many, gas → one,
  route → few, food → many, cereal → few, drug → one.
- Check: right: `[data-bin="many"]`, `[data-bin="one"]`, `[data-bin="few"]`, `[data-bin="many"]`, `[data-bin="few"]`,
  `[data-bin="one"]` in turn; wrong: the same with the fifth tap `[data-bin="many"]` (cereal into many).
- Learn: "Let's sort some markets from this lesson. First, by how many sellers each has."
- Teach: "Drag each card onto one of the three bins."
- After (all right): "All six match. Next, the markets with many sellers: what do their products look like?"
- After (first wrong is `cereal`): "There are many cereal brands, but a few big firms make most of them: a few sellers."
- After (first wrong is `food`): "The Chinese stand is one of a kind, but a dozen stands sell lunch: many sellers."
- After (first wrong is `drug`): "A patent lets only the inventor sell the drug: one seller."
- After (first wrong is `gas`): "Gas lines cost too much to lay twice: one company."
- After (first wrong is `route`): "Two or three airlines fly most routes: a few sellers."
- After (first wrong is `wheat`): "Thousands of farms grow wheat: many sellers."
- Ask: "Sort wheat farms, a town's gas company, a shuttle route, food court stands, cereal makers and a patented drug's
  maker by number of sellers." / Answer: "One: gas company, patented drug. A few: shuttle route, cereal makers. Many:
  wheat farms, food court stands."

**33 · `sort-product`** · guess (sort, pass 2)
- Source: brief lines 156–165, 565–577.
- Screen: `W.sorter`, bins `same` "Identical products", `diff` "Differentiated products"; cards: `wheat2` "Wheat farms",
  `tomato` "Organic tomato farms", `food2` "Stands in a mall food court", `station` "Gas stations along a highway",
  `hotel` "Hotels at a beach resort". After the reveal the grid's two "many" cells flash: identical → perfect competition,
  differentiated → monopolistic competition.
- Do: place every card. Judged by `reveal(key)`: wheat2 → same, tomato → same, food2 → diff, station → diff, hotel →
  diff.
- Check: right: `[data-bin="same"]`, `[data-bin="same"]`, `[data-bin="diff"]`, `[data-bin="diff"]`, `[data-bin="diff"]`;
  wrong: the fourth tap `[data-bin="same"]` (gas stations into identical).
- Learn: "Each of these markets has many sellers. Are their products identical, or differentiated?"
- Teach: "Drag each card onto one of the two bins."
- After (all right): "All five match. Many sellers of identical goods: perfect competition. Of differentiated goods:
  monopolistic competition."
- After (first wrong is `station`): "Gas is gas, but location isn't: a station at your exit beats one ten miles on. They
  differ by place."
- After (first wrong is `hotel`): "Hotels differ in place, style and quality, though any of them will do for a night."
- After (first wrong is `food2`): "Burgers, pizza and Chinese food are different, yet each could replace another:
  differentiated."
- After (first wrong is `wheat2` or `tomato`): "Buyers don't care which farm grew it: identical."
- Ask: "Which of these many-seller markets sell identical goods?" / Answer: "Wheat and organic tomato farms; food court
  stands, highway gas stations and beach hotels sell differentiated goods (style, place or quality)."

**34 · `your-turn`** · your turn · YOUR TURN
- Source: the module's review question about four industries, its high-fashion item (brief lines 621–622, 628–629),
  wording ours.
- Screen: our sketch: a row of clothing racks, each with a different pattern and a few loyal-customer outlines;
  `W.options` below.
- Do: `W.options` `mc` "Monopolistic competition", `mono` "Monopoly", `oli` "Oligopoly", `pc` "Perfect competition";
  `markWrong: true`.
- Check: right `mc`; wrong `mono`.
- Learn: "Your turn. High-fashion clothes come from many designers, each with a style of its own and loyal buyers. Which
  market structure is this?"
- Teach: "Tap one of the four boxes below."
- After (`mc`): "Right: many sellers, each with a product a bit different from the rest. That's monopolistic competition."
- After (`mono`): (shown with ✗) "Tempting, but no. Next beat: why monopoly is the trap here."
- After (`oli`): (✗) "Oligopoly means only a few sellers. Here there are many designers."
- After (`pc`): (✗) "Many sellers, yes, but each style is different, so it isn't a standardized product."
- Ask: "Many designers, each with a distinct style and loyal buyers: which market structure?" / Answer: "Monopolistic
  competition: many sellers, differentiated products, free entry."

**35 · `your-turn-why`** · reveal
- Source: the same item, with the definitions of monopolist and monopolistic competition (brief lines 282–285, 558–563).
- Screen: one rack is highlighted with a gray tag "only seller of this style"; then the other racks light up with a gray
  "close substitutes"; the grid's monopoly cell and monopolistic-competition cell flash in turn.
- Learn: "Monopoly tempts: no one else sells that style. But other designers' clothes are close substitutes, and there
  are many designers."
- Teach: "Compare one designer with the many others."

**36 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: brief lines 88–98.
- Screen: the two farms in the dot grid of hundreds; the pink price tag; the `hook-guess` boxes return with the saved
  pick; "No: leave the neighbor alone" framed blue (✓ if it was the pick).
- Learn: "Back to the farms. No: among thousands of growers, two farms growing less wouldn't move the price. Watching a
  few rivals is what oligopolists do."
- Teach: "Compare your guess with the blue answer."

**37 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items, beside the completed grid on wide stages (above it on narrow ones):
  1. "Two questions sort markets: how many sellers, and are the products identical or differentiated?"
  2. "Perfect competition: many price-takers, identical products, free entry and exit."
  3. "Monopoly: one seller, no close substitutes, protected by a barrier to entry."
  4. "Oligopoly: a few sellers. Monopolistic competition: many sellers of differentiated goods, free entry."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**38 · `teaser`** · scene · TEASER
- Source: lesson 7's opening (its brief, opening lines).
- Screen: the dot grid of tomato farms; one dot grows into a farm sketch; the pink price tag above it, a gray "?" beside
  a crate stack.
- Learn: "Next: one tomato farm among thousands can't set its price. So how does it decide how many tomatoes to grow?"
- Teach: "Next: Introduction to Perfect Competition"

### 2.8 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` for every beat with the grid or a sketch on stage (all beats from `neighbors` to `teaser`
except two); `null` for `cr-guess` and `hhi-guess` (centered table only).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="no"]` | `[data-opt="stop"]` |
| `wheat-cereal-guess` | options | `[data-opt="wheat"]` | `[data-opt="both"]` |
| `na-guess` | options | `[data-opt="na"]` | `[data-opt="mono"]` |
| `gas-guess` | options | `[data-opt="scale"]` | `[data-opt="patent"]` |
| `town-guess` | options | `[data-opt="oli"]` | `[data-opt="pc"]` |
| `cr-guess` | options | `[data-opt="c70"]` | `[data-opt="c95"]` |
| `hhi-guess` | options | `[data-opt="h4450"]` | `[data-opt="h100"]` |
| `food-guess` | options | `[data-opt="none"]` | `[data-opt="mono"]` |
| `sort-sellers` | sorter (6 cards, 3 bins) | bins many, one, few, many, few, one | many, one, few, many, **many**, one |
| `sort-product` | sorter (5 cards, 2 bins) | bins same, same, diff, diff, diff | same, same, diff, **same**, diff |
| `your-turn` | options (`markWrong`) | `[data-opt="mc"]` | `[data-opt="mono"]` |

Sorter actions are `h.clickSel('[data-bin="<id>"]')`, one per dealt card, in the deal order of §2.7 (the sorter deals in
array order). After the last tap the checker confirms Continue unlocked.

Tests the lesson adds: `numbers.test.mjs` pins 25 + 20 + 15 + 10 = 70, 70 + 9 + 8 + 6 + 2 = 95, 60² + 25² + 15² = 4,450 and
the shares summing to 100; `lesson.test.mjs` pins the `mono` explanation in `your-turn-why`, the sorters' keys and the
first-wrong-card after-captions, and that no company, brand or person name from the brief appears in any visible text
(a list of the brief's names, written escaped as part 1 does for the book's authors).

### 2.9 Teacher's guide

- **Big idea** (about 22 minutes): economists sort markets with two questions, how many sellers there are and whether
  their products are identical or differentiated. The answers give four market structures: perfect competition (many
  price-takers, identical goods, free entry), monopoly (one seller, no close substitutes, a barrier to entry), oligopoly
  (a few sellers with market power) and monopolistic competition (many sellers of differentiated goods, free entry).
  Concentration ratios and the HHI measure how much of a market a few firms hold.
- **Concepts and the beats that teach them:**
  - The two dimensions and the grid: `many-markets`, `two-questions`, `differentiated`, `grid`.
  - Perfect competition: price-takers, market share, standardized product, free entry: `thousands`, `price-taker`,
    `wheat-cereal-guess`, `market-share`, `standardized`, `free-entry`, `pc-cell`.
  - Monopoly and barriers to entry; natural monopoly: `diamonds`, `monopolist`, `na-guess`, `barrier`, `gas-guess`,
    `natural-monopoly`, `legal-barriers`.
  - Oligopoly, market power, imperfect competition, measuring concentration: `few-sellers`, `oligopoly-cells`,
    `market-power`, `town-guess`, `count-misleads`, `cr-guess`, `hhi-guess`.
  - Monopolistic competition: `food-court`, `food-guess`, `mc-name`.
  - Sorting the lesson's examples: `sort-sellers`, `sort-product`. Practice: `your-turn`, `your-turn-why`; the opening
    question: `resolve`.
- **Examples:** the neighboring tomato farms; wheat against breakfast cereal; the 1880s diamond mines; a town's gas
  company; patents; airline routes, bananas and colas; two grocery stores in a small town; concentration ratio 70 and
  HHI 4,450; the food court's Chinese food stand; high-fashion designers.
- **Where students go wrong, and what to say:**
  - "Competition means a few rivals fighting": in perfect competition no firm can affect the price, so no one bothers
    to fight; watching rivals is a sign of few sellers.
  - "Big firms make an oligopoly": the count of sellers decides it (two small stores in a town).
  - "The only seller of something is a monopolist": only if the good has no close substitutes (the Chinese food stand,
    the designer).
  - Adding shares instead of squaring them for the HHI; reading the eight-firm ratio as the four-firm one.
  - "Identical" means buyers treat the goods as the same, not that the goods are physically the same: buyers decide.
  - Thinking free entry is required for perfect competition: it is usual, not one of the two necessary conditions.
- **Background:**
  - The sidebar the lesson leaves out: a product counts as standardized only if buyers think it is. Sparkling wine may be
    called champagne only if it comes from the Champagne region of France, and many buyers pay more for the name, so
    the wines are not standardized in buyers' minds.
  - The four kinds of barrier to entry: owning a key resource (the diamond mines), economies of scale (gas lines),
    technological superiority (usually temporary), government-created barriers (patents, 16–20 years; copyrights, the
    creator's life plus 70 years). Patents and copyrights trade a temporary monopoly for a reward to inventing.
  - Network externalities: in some high-tech industries a product is worth more to each user as more people use it, so
    the firm with the largest network can become a monopolist even without the best technology.
  - The HHI for some industries (data from 2006–07): computer operating systems 9,182; wide-body aircraft
    5,098; diamond mining 2,338; automobiles 1,432; movie distribution 1,096; internet service 750; retail grocery 321.
    A few big firms give a large HHI; many similar-sized firms give a small one.
  - A price-taking firm faces a flat demand line at the market price (next lesson). Oligopolists' incentive to
    coordinate (collusion) and how each structure sets prices come in the AP unit on imperfect competition.
  - Book order: the course book puts this survey between costs and perfect competition; the AP framework opens its
    imperfect-competition unit with much of it.

### 2.10 Summary (`src/summary.js`)

- **key:** the grid in words: `\text{sellers (one, a few, many)} \times \text{products (identical, differentiated)}`.
- **keep:** (1) "Two questions sort markets: how many sellers, and are the products identical?" (2) "Perfect
  competition and monopoly are the extremes; oligopoly and monopolistic competition lie between." (3) "A barrier to
  entry keeps a monopoly alone; concentration ratios and the HHI measure how much a few firms hold."
- **hero:** the grid draws its headers and rules, then the five cells fill in lesson order: perfect competition,
  monopoly, not applicable, oligopoly (both), monopolistic competition (about 2.5 s).
- **strip:** none.
- **parts:** "Two questions" `many-markets` (still `grid`); "Perfect competition" `thousands` (still `pc-cell`);
  "Monopoly" `diamonds` (still `legal-barriers`); "Oligopoly" `few-sellers` (still `hhi-guess`); "Monopolistic
  competition" `food-court` (still `mc-name`); "Sorting markets" `sort-sellers` (still `sort-product`); "Your turn"
  `your-turn` (still `your-turn-why`).
- **guesses:** `hook-guess` (see `resolve`), `wheat-cereal-guess`, `na-guess`, `gas-guess`, `town-guess`, `cr-guess`,
  `hhi-guess`, `food-guess`, `sort-sellers` (`opts: { right: 'all six', tried: 'some misplaced' }`), `sort-product`
  (`opts: { right: 'all five', tried: 'some misplaced' }`), `your-turn` (see `your-turn-why`).

### 2.11 What counts as already taught (lesson 6)

From the earlier lessons: profit (economic profit, `barrier`), fixed cost and average total cost (`gas-guess`),
economies of scale and LRATC (the previous lesson; `gas-guess`, `natural-monopoly`), the long run (`mc-name`). Everyday:
market price, a store, a brand. One show-and-explain beat for an AP Unit 1–2 idea: **substitutes** (`differentiated`).
New words, each defined where it first appears: differentiated (`differentiated`), market structure (`grid`), price-taker
and perfectly competitive market (`price-taker`, `wheat-cereal-guess`), market share (`market-share`), standardized
product (`standardized`), free entry and exit (`free-entry`), monopolist and monopoly (`monopolist`), barrier to entry
(`barrier`), natural monopoly (`natural-monopoly`), patent (`legal-barriers`), oligopoly (`few-sellers`), market power and
imperfect competition (`market-power`), concentration ratio (`cr-guess`), HHI (`hhi-guess`), monopolistic competition
(`mc-name`). Words avoided: collusion, antitrust, commodity (the guide may use them).

### 2.12 The four habits, in summary

| Habit | Where | Within its limit because |
| --- | --- | --- |
| Discover, don't announce | `many-markets` → `two-questions` before `grid`; `count-misleads` before `cr-guess` | 2 and 1 extra beats |
| Color-linked captions | "market price" pink; "fixed cost" periwinkle | at most 1 tinted phrase per caption |
| Moving equations | `cr-guess`, `hhi-guess` | one per beat, about 3 symbols change |
| Move it and watch | none (no claim about every figure of a kind) | — |

---

## 3. Kit additions needed

Each goes into `MICRO` through the kit's owner lane (part 1 §4), test-first. All are additive; no existing call changes.

- **K1 `ax.curve(fn, { live: true, from, to })`** [lesson 5 `touch-explore`]. When `live` is true and the source is a
  function `(q) => c`, the curve re-samples it every frame (`samples`, default 120), so the function may read lesson state
  such as `cur.q()`; `from` and `to` may also be functions. `finish()` leaves the last sampled shape; `hide()` stops the
  sampling. Clipped to the plot area like any curve. Test: a live curve whose function reads a variable shows the new
  shape within one frame after the variable changes, and an instant replay rebuilds the same polyline.
- **K2 `MICRO.axes(…, { cTicks: [] })`** [lesson 5's family figure]. An empty array draws no dollar ticks and no dollar
  numbers; the cost title still shows; the corner "0" belongs to the quantity axis only. If the kit already does this,
  the addition is the test: no element with a dollar tick label exists, and a data window that starts above $0
  (`c: [260, 380]`) maps 260 to the axis line.
- **K3 `MICRO.cursor(…, { chip: (q) => text })`** [lesson 5 `best-of-two`]. A gray-framed chip like `compare`'s, its
  text from the lesson's function (plain text, at most 32 characters, passed through the lesson's tint list), updated
  every frame, including during `toQ` sweeps; DOM `[data-chip]` with the current text. `compare` and `chip` may not be
  used together (throws).

Already in the kit and used as specified (part 1 §4): `MICRO.costs` (function form, one schedule per kitchen),
`MICRO.lowerEnvelope` with `which`, `MICRO.axes` (windows, `curve` with `dash` and `opacity`, `point`, `vline`, `marker`),
`MICRO.cursor` (guess mode with `reveal(truth, { tol, label })`, `marks` with `{ fn, color }`, readouts, `toQ`),
`MICRO.table` (text cells, functional `fmt`, `place: 'center'`, `addCol`, `dropAll`), `CH8.pointGuess`, `CH8.list`,
`CH10.card`, `CH10.eqs`, `W.options`, `W.sorter`. Lesson-local (each lesson's `src/figures.js`): lesson 5's kitchen, cities,
doubling, factory, office and car sketches and `FIG.span` (a gray horizontal brace over a quantity range, placed through
`ax.w`); lesson 6's `FIG.typeGrid` (§2.5) and its sketches.

---

## 4. Not in the book (lessons 5 and 6)

Part 1's items 10 and 11 were ruled on (R3): item 10 kept, item 11 cut. The items below are what these two lessons show
beyond the book's allowed changes. Each has a recommendation; the orchestrator rules.

| # | Lesson | What | Recommendation |
| --- | --- | --- | --- |
| 1 | 5 | **The measured long-run family** (part 1 item 10): FC_k = 144 + 120k, VC_k = 120Q²/k + Q⁴/27, LRATC = 144/Q + 240 + Q³/27; A, C, X at 3, 6, 9 cases; B and Y on ATC₆; drawn with no dollar numbers on a window that starts above $0. Measured values and method in §1.3. | **Keep** (ruled R3). The heights differ from the book's drawing, which no honest cost schedule can match from a $0 axis (§1.3); positions and tangencies match. |
| 2 | 5 | The two kitchens' crossing "about 4¼ cases" (Q² = 18), as the truth of `cross-drag`. The book says "4 or fewer" and "more than 4". | **Keep.** A measurement of the book's own figure; captions also give the book's whole-case statement. |
| 3 | 5 | `why-flip`'s split per case: extra fixed cost $108 ÷ Q against wage saving 6Q ($36 vs $18 at 3 cases; $12 vs $54 at 9). | **Keep.** Arithmetic on the book's table that puts numbers on the book's own reason (brief lines 228–234). |
| 4 | 5 | The white "cheaper kitchen" line over the two ATC curves, with a cursor sweep and a chip naming the cheaper kitchen (`best-of-two`). | **Keep.** The book's figure and caption shown in a new way. |
| 5 | 5 | A live short-run curve that rides the cursor, always touching LRATC (`touch-explore`), and faint curves for k = 2 … 10 in `family`. The book draws three short-run curves and says there are many. | **Keep.** The book's "family of curves" (brief lines 324–327) drawn as a continuum; one live figure for the lesson's central claim. |
| 6 | 5 | The returns-to-scale sketch (6 cases from one kitchen, 14 from a doubled one) in `returns-guess`. | **Keep.** A drawing of the book's sentence; the numbers are only a picture of "more than double" and no caption states them. If the owner prefers, draw stacks without counts. |
| 7 | 5 | A gray brace over each range of LRATC ("economies of scale", "diseconomies of scale") and up and down arrows. | **Keep.** The book's figure has the same two braces. |
| 8 | 6 | The market-type grid filled cell by cell through the lesson, and as the summary's hero. | **Keep.** The book's own grid, built in steps. |
| 9 | 6 | `market-share`'s two sales circles (hundreds of tiny wedges for wheat; one wedge of about a third for the biggest cereal maker). | **Ask the owner; recommend keep.** It draws the book's own statement without numbers. It is close to the share bars part 1 cut (item 11); if it counts as the same thing, replace it with two `MICRO.table` rows ("wheat: thousands of farms, each tiny" / "cereal: biggest maker about ⅓") at no other cost. |
| 10 | 6 | The two-pass sort of the lesson's examples (`sort-sellers`, `sort-product`), including two book examples first met there (highway gas stations, beach hotels). | **Keep.** Part 1 D15's planned sort; every card is the book's own text example, none from its exercises, so it is not a second practice problem. |
| 11 | 6 | `natural-monopoly`'s axis-free sketch of a falling cost curve with "one firm" and "two firms" dots. | **Keep.** It draws the book's sentence (one large firm has lower ATC than two smaller ones, brief lines 320–322); it is a sketch, not a cost schedule, so the kit's "no hand-drawn cost curve" rule is not at stake. If the reviewer reads it as a cost curve, draw it with `MICRO.axes` and LRATC = 144/Q + 240 from lesson 5's family without the coordination term. |
| — | 6 | Part 1 item 11 (share bars): **cut** as ruled; `cr-guess` and `hhi-guess` use `MICRO.table`. | Done. |

---

## 5. Decisions

Each says what was settled, why, and what it costs if wrong.

- **D1 LRATC is white; every short-run ATC is teal (ATC₂ dashed).** *Why:* the course gives ATC teal; the long-run curve
  is a different quantity that sits on top of the short-run ones, and the palette's other colors already mean MC, VC,
  FC and price. White, 4 px, reads as "the floor". *If wrong:* one color constant; the tint list leaves LRATC untinted
  either way.
- **D2 The family figure has no dollar numbers and a window from 260 to 380 (hidden units).** *Why:* the book's figure is
  unnumbered, and an honest schedule drawn from $0 would show a U so shallow that ATC₃, ATC₆ and ATC₉ nearly merge with
  LRATC; the narrower window shows the book's shapes without stating any false dollar value. No caption, readout or
  guess on that figure uses a dollar amount. *If wrong:* show the window from $0 with ticks (the U flattens), or rescale
  the model; the beats name only points and outputs, so no caption changes.
- **D3 No confession in either lesson.** Lesson 5 refines "fixed cost" (fixed only in the short run) but never takes
  back anything it drew or said itself; lesson 6 takes nothing back. The process doc forbids an invented one. *If
  wrong:* lesson 5's `long-run` could be phrased as a confession of the earlier lessons' simplification, but that is not
  this lesson taking something back.
- **D4 Lesson 5's hook is the module's opening decision (more equipment for $216), held to `resolve`.** The pilot's
  teaser already poses it. The answer starts to show at `at3-guess`/`at9-guess`; `resolve` adds what only the whole lesson
  gives: choose fixed cost for the output you expect to keep. *If wrong:* the snow story could be the hook, but it is a
  sidebar, not the module's opening.
- **D5 Lesson 5's your turn is the three-setup question at 22,000 units** (right choice 2, tempting choice 3, the lowest
  AVC). *Why:* it is the module's own question, it uses the lesson's central idea (fixed cost spread over planned output
  decides), and 22,000 is the one output where all three answers are close ($1.30, $1.34, $1.36), so the tempting answer
  needs real arithmetic to reject. The unit review's sunk-cost problems (meal plan, soccer ticket) were considered; they
  test only the last part of the lesson. *If wrong:* the free-response question on the A–B–C–X–Y figure (which point in
  the long run at 9 units?) could replace beats 34–35, but the lesson's own beats already walk that figure.
- **D6 Lesson 6's hook is the neighboring tomato farms, held to `resolve`.** It is the module's first everyday story and
  the next lesson opens by recalling it. `thousands` states the fact early (one farm can't move the price); `resolve`
  adds the contrast with oligopoly that only the whole lesson gives. *If wrong:* the food court stand would also resolve
  late (it is the last section) but is not the module's opening.
- **D7 Lesson 6's your turn is the high-fashion designers** (right monopolistic competition, tempting monopoly). *Why:* of
  the module's review items it is the one with a single strong trap, and its explanation (close substitutes) is the
  line between monopoly and monopolistic competition. The other three items (aluminum, soybeans, a lone bicycle shop)
  stay in the guide, not in the sorts, so they are not extra practice. *If wrong:* the multiple-choice item on a
  perfectly competitive industry (brief lines 633–642) fits beats 34–35.
- **D8 No company, brand or person names on screen; industries and cities stay.** *Why:* the rule for the book's
  characters (part 1 D2) extends naturally: real firms in the brief (cereal makers, a diamond company, chip makers, drug
  makers, airlines, banana and cola firms, retailers) date quickly and can read as endorsements; industries carry the
  idea. Washington, D.C., and Chicago are places, kept because the snow story needs them. *If wrong:* a caption
  find-and-replace.
- **D9 Lesson 6 colors market types white.** *Why:* the palette's colors are course-wide quantities; giving the four
  market types palette colors would be a second use across many beats and would collide with later lessons' cost curves.
  *If wrong:* the grid could take four palette colors with a listed second use (no cost curve appears in lesson 6).
- **D10 Sunk cost stays in lesson 5** (3 beats). The module teaches it and the AP exam asks about it; the course has no
  other home for it.
- **D11 Already taught.** Lesson 5 needs no show-and-explain beat (everything comes from lessons 3–4). Lesson 6 gives one,
  substitutes, in `differentiated`, and avoids "collusion", "antitrust" and "commodity" on screen.
- **D12 Lesson 6 keeps concentration ratios and the HHI** (3 beats with `count-misleads`). *Why:* the module teaches
  them and they tell oligopoly apart, which is the lesson's job; the industry HHI table goes to the guide (its data are
  from 2006–07). *If wrong:* cut `count-misleads`, `cr-guess`, `hhi-guess` (about 3 minutes) without touching anything
  else.
- **D13 Tolerances:** the cursor ±0.5 case (`cross-drag`: 6, the wrong answer the checker uses, is 1.76 cases away;
  `econ-drag`: 3 is 3 cases away); taps 0.6 world units (A and B are 3 world units apart).
- **D14 `not-bottom` is its own beat.** Drawing short-run curves that touch LRATC at their bottoms is the classic AP
  mistake with this figure; the book's figure shows it right but the text never says so.
- **D15 Lesson 6's sorts use only the lesson's examples, in a fixed deal order** (part 1 D15's two passes). Pass 2 brings
  in two of the book's monopolistic-competition examples (highway gas stations, beach hotels) as guesses before they are
  explained, which is the lesson's "guess before the reveal" rule, not new practice.
- **D16 Lesson 6 leaves the price-taker's horizontal demand line to lesson 7** and gives monopoly, oligopoly and
  monopolistic competition only their defining features (the course design). *If wrong:* lesson 7 opens on it anyway.
- **D17 The family's quantity axis keeps "Quantity of salsa (cases)"**, as the book's figure does, though its numbers are
  a measured model. *Why:* the story continues the salsa maker; no dollar value on that figure can be compared with the
  two kitchens' $72. *If wrong:* retitle "Quantity (units)" and "Cost per unit", as the book's own review copy of the
  figure does; captions say "cases" in six beats.

---

## 6. Quotes

Both quotes are in `lessons/shared/quotes.json` (part 1 §5, ruled R4). Checked against these plans:

- **Lesson 5 (Ford).** The ask fits. The answer's phrase "a long run of identical work" uses *long run* in a sense the
  lesson then defines differently (time to change every input), which could confuse a first-timer reading the guide.
  **Suggested change to `answer` only:** "Up to a point it falls: costly machines, and workers who each repeat one task,
  spread costs over far more cars. That fall is economies of scale." The orchestrator rules; nothing in the lesson
  depends on it.
- **Lesson 6 (Smith).** The ask and answer (a single seller charges the highest price buyers will pay; many competing
  sellers push it as low as it can stay) agree with the lesson, which defines the types but leaves pricing to later units.
  No change.

---

## Rulings (the owner delegated every approval for this unit; ruled by the orchestrator, 14 December)

- **Lesson 6's two sales circles: cut.** They are the cut market-share bars in another shape (part 1 §8 R3, item 11).
  The comparison goes in two `MICRO.table` rows.
- **D1, D8, D9, D17 accepted.**
- **D2 accepted with one addition:** a cost axis whose window starts above $0 shows an axis-break mark (a small zigzag
  at the foot of the cost axis), so the graph does not pass for one that starts at zero. Kit addition **K4**:
  `MICRO.axes(scene, { …, cBreak: true })` draws that mark.
- **Lesson 5's quote:** the guide answer no longer says "a long run of identical work". It now reads: "Up to a point it
  falls: big machines, and workers who each repeat one task all day, spread costs over far more cars. That fall is
  economies of scale." (`quotes.json` updated.)
- **Kit additions K1–K3 accepted**, plus K4 above. The kit's owner lane adds them before lessons 5–6 are built.
- **Not in the book:** every other item kept as recommended.
