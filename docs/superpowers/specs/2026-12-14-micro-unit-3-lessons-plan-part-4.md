# AP Microeconomics, Unit 3 lessons: plan, part 4 (lessons 7–9, perfect competition)

Date: 2026-12-14. Status: plan for the build lanes, part 4. It plans lessons 7, 8 and 9 in full: *Introduction to
Perfect Competition*, *Graphing Perfect Competition* and *Long-Run Outcomes in Perfect Competition*. Part 1
(`2026-12-14-micro-unit-3-lessons-plan-part-1.md`) is binding: its §2 (shared rules), §3 (the pilot, the model of detail),
§4 (the kit `MICRO`, whose names this part uses as written), §5 (the quotes, fixed), §6 and §8 (Not in the book and the
rulings). Anything this part needs that the kit lacks is under §5 "Kit additions needed", with an exact interface.

Sources are pointed at only as "brief line N": the line numbers of each lesson's own brief as `cat -n` prints them
(lesson 7: the perfect-competition introduction brief, plus the section opener; lesson 8: the graphing brief; lesson 9:
the long-run brief; "review line N" means the section-review brief, used only for its perfect-competition problems).
The course book, its authors, publisher and its module, page, table, figure and exercise numbers never appear on screen,
in the guide, in file or test names, or in code comments. The book's people and companies are not named (part 1, D2):
"a tomato farm", "a farmer", "egg farms".

## 1. Scope

| # | Folder (`lessons/…`) | Page title | Beats (quote + designed) | Minutes |
| --- | --- | --- | --- | --- |
| 7 | `micro-03-7-introduction-to-perfect-competition` | Introduction to Perfect Competition | 1 + 29 | about 20 |
| 8 | `micro-03-8-graphing-perfect-competition` | Graphing Perfect Competition | 1 + 33 | about 24 |
| 9 | `micro-03-9-long-run-outcomes-in-perfect-competition` | Long-Run Outcomes in Perfect Competition | 1 + 29 | about 21 |

Each lesson: `lesson.config.json` exactly as part 1 §2.1 (kit first in both script lists, no `"course"` key), the files
of §2.1, and the quote of part 1 §5 under its folder name.

### 1.1 The tomato farm: one schedule for all three lessons

All three lessons use the same farm, the farm of lesson 2, with the same costs. Built once per lesson as
`MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [14, 30, 36, 44, 56, 72, 92, 116] })` (part 1 §4.2's kit test row). The
table is rebuilt from the lesson 7 brief: the quantity, variable-cost and total-cost columns come out cleanly in row order
at brief lines 49–106, while the marginal-cost, marginal-revenue and net-gain columns come out afterwards as triples
(16, 18, 2), (6, 18, 12), … at brief lines 108–161; the averages come out cleanly at brief lines 302–393. Fixed cost $14
(brief lines 32–33). All costs are for a season's crop; bushels are whole bushels in the table.

| Q (bushels) | VC | TC = 14 + VC | MC of the step into Q | MR = P at $18 | Net gain 18 − MC | TR = 18·Q | AVC = VC/Q | ATC = TC/Q |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 0 | $0 | $14 | — | — | — | $0 | — | — |
| 1 | $16 | $30 | 30 − 14 = $16 | $18 | +$2 | $18 | $16.00 | $30.00 |
| 2 | $22 | $36 | 36 − 30 = $6 | $18 | +$12 | $36 | $11.00 | $18.00 |
| 3 | $30 | $44 | 44 − 36 = $8 | $18 | +$10 | $54 | **$10.00** | 44/3 = $14.67 |
| 4 | $42 | $56 | 56 − 44 = $12 | $18 | +$6 | $72 | $10.50 | **$14.00** |
| 5 | $58 | $72 | 72 − 56 = $16 | $18 | +$2 | $90 | $11.60 | $14.40 |
| 6 | $78 | $92 | 92 − 72 = $20 | $18 | −$2 | $108 | $13.00 | 92/6 = $15.33 |
| 7 | $102 | $116 | 116 − 92 = $24 | $18 | −$6 | $126 | 102/7 = $14.57 | 116/7 = $16.57 |

Checks: the book's own averages (brief lines 325–393) match every row ✓. ATC is lowest at 4 bushels, $14 (point C, brief
lines 399–402): the 4th bushel adds $12 < $14.67, the 5th adds $16 > $14 ✓. AVC is lowest at 3 bushels, $10 (point A,
lesson 8's brief lines 249–250): the 3rd adds $8 < $11, the 4th adds $12 > $10 ✓. AFC = ATC − AVC = 14/Q (4 bushels:
14.00 − 10.50 = 3.50 = 14/4 ✓).

**The drawn MC.** The kit plots the step values at the midpoints 0.5 … 6.5 (16, 6, 8, 12, 16, 20, 24) and adds the forced
knots (3, $10) and (4, $14) (part 1 §4.2, rule 4). Every knot from 2.5 bushels on lies on the line MC = 4Q − 2
(4 × 2.5 − 2 = 8; 4 × 3 − 2 = 10; 4 × 4.5 − 2 = 16; 4 × 6.5 − 2 = 24). From 3 bushels on, each knot's neighbors are on
that line too, so the monotone curve's slope there is 4 and the curve is exactly the line (between 2.5 and 3 it bends
slightly, because the slope at 2.5 averages in the 2 of the step before). So **the farm's output at a price P ≥ $10 is
Q = (P + 2) ÷ 4**: $10 → 3 (A), $12 → 3.5 (B, lesson 8's brief line 369),
$14 → 4 (C), $16 → 4.5 (lesson 9's brief line 332), $18 → 5 (E), $22 → 6, $24 → 6.5. These agree with part 1's kit tests
(`qAtPrice(18) = 5`, `(14) = 4`, `(10) = 3`, `(16) = 4.5`, `(9.99) = 0`). MC's lowest point is $6 at 1.5 bushels (a
table knot).

**Values between rows** come from the kit's smoothing (part 1 D4). Computed here with a copy of the smoothing rules
(monotone Hermite through AVC with slope 0 forced at 3 and 14/16 = 0.875 at 4; ATC = AVC + 14/Q); `numbers.test.mjs`
pins them through `MICRO.costs` in Node within ±0.05, and the builder replaces them with the kit's own values if the kit
differs slightly:

| Price | Q = (P + 2)/4 | AVC(Q) | ATC(Q) | Profit (P − ATC)·Q | Shown as |
| --- | --- | --- | --- | --- | --- |
| $12 | 3.5 | 10.14 | 14.14 | −7.49 | "about −$7.50" (lesson 8) |
| $13 | 3.75 | 10.30 | 14.03 | −3.87 | readout only |
| $16 | 4.5 | 11.00 | 14.11 | +8.49 | "about $8.50" (lesson 9) |
| $20 | 5.5 | 12.27 | 14.82 | +28.51 | readout only |

Exact rows need no smoothing: $10 → −14.00; $14 → 0; $18 → +18.00; $22 → (22 − 15.33)·6 = +40.00.

### 1.2 Shared firm axes (all three lessons)

`MICRO.axes` with plot area (0, 0)–(10, 6): quantity window 0–7.5 bushels, ticks every 1 (numbers 0–7); dollar window
$0–$24, ticks every 2, numbers every 2; titles "Quantity of tomatoes (bushels)" and "Price, cost per bushel ($)" (26
characters). Data → world: **x = 4Q/3, y = P/4.** Key points:

| Point | Data | World |
| --- | --- | --- |
| E (price $18, output 5) | (5, $18) | (6.667, 4.5) |
| Z (ATC at 5) | (5, $14.40) | (6.667, 3.6) |
| C (lowest ATC) | (4, $14) | (5.333, 3.5) |
| A (lowest AVC) | (3, $10) | (4, 2.5) |
| Y (ATC at 3) | (3, $14.67) | (4, 3.667) |
| B (price $12) | (3.5, $12) | (4.667, 3.0) |
| price $16, output 4.5 | (4.5, $16) | (6, 4.0) |
| MC's lowest point | (1.5, $6) | (2, 1.5) |

ATC ($30 at 1 bushel) is clipped at the top of the window and enters it near 1.3 bushels; the kit clips curves to the
plot area. A price-line handle rides on the dollar axis at world x = 0; a cursor handle on the quantity axis at y = 0.

---

## 2. Lesson 7: `micro-03-7-introduction-to-perfect-competition`, *Introduction to Perfect Competition*

**Folder** `lessons/micro-03-7-introduction-to-perfect-competition/`; **page title** "Introduction to Perfect
Competition"; **quote** part 1 §5 (Hayek; its ask and answer use the farm at $18 → 5 bushels, consistent with §1.1).
1 + 29 beats, about 20 minutes.

### 2.1 From the course book

- **Many farms sell the same organic tomatoes to the same grocery chains; buyers don't care which farm grew them; no
  farm is big enough to move the price, so every farm is a price taker; many sellers with small shares and a
  standardized product are the two conditions for perfect competition** (brief lines 15–24; the section opener's growing
  organic market with many buyers and sellers and identical products, opener lines 29–51). Used as the HOOK (`farms`,
  `hook-guess`) and in `one-of-many`. The opener's diamond seller is left out (it belongs to monopoly, next unit).
- **The farm grows up to the point where MR = MC, the optimal output rule from the profit lesson** (brief lines 26–30).
  Recalled in `cost-table` and `q-guess`; not re-taught (lesson 2 taught it with the same farm and table, P4-D2).
- **The farm's cost table, fixed cost $14, MC that falls then rises (a swoosh), MR constant at $18, net gain of each
  bushel** (brief lines 31–37, 47–171). Table rebuilt (§1.1). Used in `cost-table`, `mc-curve`, `rises-through`.
- **Bushels 1–5 each add profit, the 6th loses it; 5 bushels is where MC rises from below the price to above it**
  (brief lines 165–171). Used in `q-guess`, `rises-through`, and as the reason behind the your turn's tempting answer.
- **The rule for a price taker, P = MC (the book's named rule), because a price taker's MR is the price: it can't raise the
  price by selling less or lower it by selling more** (brief lines 172–182). Used in `ask-19`, `ask-17`, `mr-equals-p`,
  `pmc-rule`.
- **The MR line is horizontal at the market price; it is also the firm's demand curve, perfectly elastic, and its
  average revenue** (brief lines 183–189, 263–266). Used in `firm-demand`, `three-names`. The book's point that the farm
  can sell any amount at the market price (brief line 187) is the reason in `ask-19`.
- **First an either-or question (produce at all?), then a how-much question (P = MC)** (brief lines 267–277). Used in
  `two-steps`.
- **Decisions rest on economic profit, with implicit costs counted** (brief lines 283–292). Recalled in `econ-profit`.
- **The averages table; ATC lowest at C, 4 bushels, $14, the minimum-cost output** (brief lines 302–402). Used in
  `atc-table`, `atc-curve`.
- **At $14 the farm grows 4 bushels and breaks even** (the figure's caption, brief lines 414–420). Used in `price-drag`
  and `resolve`.
- **Profit = TR − TC; divided by Q: profit per unit = P − ATC; P > ATC profit, P = ATC break even, P < ATC loss**
  (brief lines 467–487). Used in `profit-guess` (ATC at 5 bushels is the table's $14.40), `per-unit`, `price-drag`,
  `rule-card`.
- **The module's review question with a graph of MC, ATC and a price line at $7** (brief lines 494–500 and the graph's
  labels at 502–536): find the profit-maximizing output, and say whether the firm makes a profit, breaks even or makes a
  loss. Used as the YOUR TURN (`your-turn` … `your-turn-even`), drawn from a schedule measured off that graph (§2.3, §6
  item N2).
- **The next module's opening** (lesson 8's brief lines 18–28: the farm at $18 and at $10). Used in `teaser`.
- **Left out, to the guide:** the other review questions (brief lines 530–583: the break-even price from a $500 total
  cost at 50 units; the multiple-choice items) and the free-response items (brief lines 585–653, including the table at
  $14) as teacher material; the note that the rule MR = MC holds in every market structure (brief lines 29–30).

### 2.2 Arc

- **Hook** (`farms`, `hook-guess`, held): hundreds of farms sell identical tomatoes at $18 a bushel. If the price slid
  lower, how low could it go before this farm's profit is gone? ($16, $14, $10). **Resolved** in `resolve` (beat 25):
  at $14, the bottom of the farm's ATC; above $14 the farm can find a profitable output by P = MC.
- **Confession:** none. Nothing drawn or said earlier is taken back. (Lesson 2's "MR is constant, for now" is explained
  here, not taken back.)
- **Your turn** (`your-turn`, beat 26): the review graph at a price of $7. Right: 4 units, where MC rises through the
  price line (and P = ATC there, so the firm breaks even). **Tempting wrong answer: about 1 unit**, where MC first
  touches $7 on its way down. Explained in `your-turn-why` (beat 27): on the falling part each extra unit still costs
  less than $7, so producing more adds profit; stop only where MC climbs past the price.
- **Takeaway** (beat 29); **teaser** (beat 30): next, the farm's whole profit as a shape on the graph, and what it does
  when the price falls to $10.

### 2.3 Numbers

The farm's table is §1.1. On screen in this lesson: rows of TC, MC (as arrows), TR and MR, and ATC; AVC is not shown
(lesson 8 needs it). Lesson-specific numbers:

- **$19 and $17** (`ask-19`, `ask-17`): at $19 the farm sells none; at $17 it gives up $1 on every bushel it could sell
  at $18 (5 bushels: $5).
- **Per-bushel profit at $18**: 18 − 14.40 = $3.60 (Z at 5 bushels). The wrong options: $18 − $14 = $4.00 (ATC's lowest
  point, not ATC at 5) and $18.00 (the price).
- **`atc-table`**: $56 ÷ 4 = $14.
- **`price-drag`**: profit per bushel P − ATC(Q) at Q = (P + 2)/4, read off the curves: $22 → 22 − 15.33 = $6.67;
  $18 → $3.60; $16 → about $1.89; $14 → $0; $12 → about −$2.14. The readout shows two decimals.

**The your-turn graph** (measured; §6 item N2). The book's graph has no table: an MC swoosh, a U-shaped ATC with dots at
1–7 units, a price line at $7 touching ATC's bottom at 4 units, dollar labels $7, $9, $15 (brief lines 502–536).
Measured off a rendering of it: ATC ≈ $15, 9, 7.35, 7, 7.2, 7.7, 8.3 at 1–7 units; MC from about $9 at 0.4 units down to
about $2.90 at 1.6, crossing $7 on the way down near 0.6 and on the way up at 4, reaching about $12.90 at 6.8. Rounded to
whole-dollar total costs, with fixed cost $6:

| Q (units) | TC | MC of the step | AVC = (TC − 6)/Q | ATC = TC/Q |
| --- | --- | --- | --- | --- |
| 0 | $6 | — | — | — |
| 1 | $15 | $9 | $9.00 | $15.00 |
| 2 | $18 | $3 | $6.00 | $9.00 |
| 3 | $22 | $4 | $5.33 | $7.33 |
| 4 | $28 | $6 | $5.50 | **$7.00** |
| 5 | $36 | $8 | $6.00 | $7.20 |
| 6 | $46 | $10 | $6.67 | $7.67 |
| 7 | $58 | $12 | $7.43 | $8.29 |

`MICRO.costs({ q: [0..7], tc: [6, 15, 18, 22, 28, 36, 46, 58] })`. ATC lowest at 4, $7: the 4th unit adds $6 < $7.33,
the 5th adds $8 > $7 ✓. MC knots (0.5, 9), (1.5, 3), (2.5, 4), (3, 5.33) (AVC's lowest), (3.5, 6), (4, 7) (ATC's
lowest), (4.5, 8), (5.5, 10), (6.5, 12): MC's lowest point $3 at 1.5 units; MC = $7 at about 0.78 units on the way down
(smoothing; checked with a copy of the rules) and exactly 4 on the way up (a knot) ✓. `qAtPrice(7) = 4`; `profit(7, 4)
= 0` ✓. Only the curves, the price line and the dollar labels $7, $9, $15 appear on screen, as on the book's graph.

### 2.4 Colors

| Quantity | Color |
| --- | --- |
| the farm's price line P = MR = D, TR, the "$18" tags | pink |
| MC (the farm's and the your-turn firm's); the market supply curve S (part 1 D14: supply is the sum of the firms' MC curves) | gold |
| TC, ATC, point C's curve | teal |
| the market demand curve D (part 1 D14) | white |
| fixed cost $14 (the table's first TC cell only) | periwinkle |
| bushels, farms, point names E and C, sketches, the profit-per-bushel brace and its label | white |
| picks, the yellow cursor | yellow |
| revealed truths (right option frames, the blue line at Q = 5 in `q-guess`, $14 in `resolve`, the blue line at 4 units in the your turn) | blue |
| axes, ticks, notes, counters, the market's unnumbered quantity axis | gray |

No color carries a second quantity. The market S (gold) and the farm's MC (gold) share a stage only in `firm-demand`;
the caption says S is all farms' supply, and the guide says why the color matches (lesson 9 builds S from MC).

### 2.5 World

| Figure | Beats | Windows | Titles | Data → world |
| --- | --- | --- | --- | --- |
| market (schematic), the `firmMarket` market panel | `market-d` … `firm-demand` | quantity 0–10, **no tick numbers** (`qTicks: []`); $0–$24 as §1.2 | "Quantity of tomatoes (all farms)", "Price per bushel ($)" | x = q, y = P/4 in the panel's box: side (−12.4, 0)–(−2.4, 6), stacked (0, 7.6)–(10, 13.6) |
| the farm (firm panel, §1.2) | `ask-19` … `resolve` | §1.2 | §1.2 | x = 4Q/3, y = P/4 |
| the your-turn firm (single axes) | `your-turn` … `your-turn-even` | 0–7.5 units, ticks every 1; $0–$16 with ticks and numbers at [7, 9, 15] only | "Quantity", "Price, cost per unit ($)" | x = 4q/3, y = 0.375·c; ATC's lowest point (5.333, 2.625); MC = $7 falling at (1.04, 2.625) |

Market lines (schematic): D = `MICRO.line([[1, 23], [9, 13]])` (white), S = `MICRO.line([[2, 10], [8, 26]])` (gold, drawn
to $24); `MICRO.meet` gives (5, $18) ✓ (D: 23 − 1.25·4 = 18; S: 10 + 8/3·3 = 18). The market panel hides from
`cost-table` on (a table never shares the stage with two panels, part 1 §2.6; and a dragged price would contradict a
fixed market crossing), so `cost-table` … `resolve` use the firm panel alone at (0, 0)–(10, 6).

### 2.6 Habits

- **(a) Need → idea → do:**
  - The price-taker's rule: need (`cost-table`: the farm grows where MR = MC, but what is MR when the market sets the
    price?) → idea posed as a question (`ask-19`: what if it asks $19?) → do (`firm-demand`, `mr-equals-p`, `pmc-rule`).
    2 extra beats.
  - The profit test: need (`two-steps`: should the farm grow at all?) → idea (`profit-guess`: how much does it make on
    each bushel?) → do (`per-unit`, `price-drag`, `rule-card`). 1 extra beat.
- **(b) Tint list** (whole tokens, at most 3 per caption): `P`, `MR`, `D` (the farm's), `TR` pink; `MC` gold; `S` gold;
  `TC`, `ATC` teal; the market's `D` white (it stays white in captions: written "market demand D"). Words "marginal
  revenue", "average revenue" pink and "average total cost" teal only in the beat that names them.
- **(c) Moving equations** (one per beat, `CH10.eqs.replace`, 1–1.4 s):
  - `mr-equals-p`: `\mathrm{MR} = \dfrac{\Delta \mathrm{TR}}{\Delta Q}` → `\mathrm{MR} = \dfrac{\$18}{1} = \mathrm{P}`.
  - `pmc-rule`: `\mathrm{MR} = \mathrm{MC}` → `\mathrm{P} = \mathrm{MC}` (MR morphs into P; MC stays).
  - `atc-table`: `\mathrm{ATC} = \dfrac{\mathrm{TC}}{Q}` → `\mathrm{ATC} = \dfrac{\$56}{4} = \$14`.
  - `per-unit`: `\dfrac{\text{Profit}}{Q} = \dfrac{\mathrm{TR}}{Q} - \dfrac{\mathrm{TC}}{Q}` →
    `\dfrac{\text{Profit}}{Q} = \mathrm{P} - \mathrm{ATC}` (each fraction collapses into its name, in its color).
- **(d) Move it and watch:**
  - `price-drag` (claim: at every price, the farm earns a profit per bushel exactly when P is above its ATC, so profit
    runs out at ATC's lowest point): the learner drags the pink price line; a white marker follows
    Q = (P + 2)/4 along MC; a white brace between P and ATC at Q shows "profit per bushel" with its signed value. The
    rule card comes after.
  - `q-guess` and `your-turn` are drag guesses (the cursor), not claims.

### 2.7 Beats

**2 · `farms`** · scene · HOOK
- Source: brief lines 15–24; opener lines 29–51.
- Screen: our sketch: a grid of small identical farm outlines (white), each with a crate; arrows from many crates to one
  grocery-chain outline; a pink tag "$18 a bushel" on the arrows.
- Learn: "Hundreds of farms grow the same organic tomatoes and sell them to the same grocery chains. The going price is
  $18 a bushel."
- Teach: "Meet hundreds of tomato farms."

**3 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: brief lines 395–396 (profit depends on how the price compares with minimum ATC).
- Screen: one farm outline brightens; the pink tag's number slides down from $18 and stops at a gray "?"; `W.options`.
- Do: `W.options` `p16` "$16 a bushel", `p14` "$14 a bushel", `p10` "$10 a bushel". Saved in `ctx.store.hook`.
- Learn: "Crop prices go up and down. If the price slid lower, how low could it go before this farm's profit is gone?"
- Teach: "Tap one of the three boxes below."
- After (any): "Saved. We'll find the exact price on the farm's own graph, and check your guess at the end."
- Ask: "How low can the price fall before the farm's profit is gone?" / Answer: "Held until `resolve`: $14, the lowest
  point of its average total cost."

**4 · `one-of-many`** · scene (recall)
- Source: brief lines 15–24.
- Screen: the farm grid zooms out until the farms are dots; one dot stays lit among hundreds of gray ones; white tags
  "same tomatoes" and "one of hundreds". (No share bar: part 1 cut share bars, §6 item 11.)
- Learn: "Each farm sells a tiny share, and buyers can't tell its tomatoes from the rest. As you saw with market types,
  that makes it a price taker."
- Teach: "Notice how small one farm's share is."

**5 · `market-d`** · scene (show-and-explain: the demand curve; P4-D8)
- Source: brief lines 17–21 (the market's buyers); the market drawn schematically (§6 item N1).
- Screen: the sketch fades; the market axes draw (unnumbered quantity axis); the white demand line D draws from upper
  left to lower right; two small white dots on it with gray tags "pricey: fewer bushels" and "cheap: more bushels".
- Learn: "First, all buyers together. The market demand curve D shows how many bushels buyers want at each price: more
  when tomatoes are cheaper."
- Teach: "Read the market's demand curve D."

**6 · `market-s`** · scene (show-and-explain: the supply curve and market equilibrium; P4-D8)
- Source: the same.
- Screen: the gold supply line S draws from lower left to upper right; where it crosses D a white dot appears, a gray
  dashed line runs to the dollar axis at $18 (pink tick label).
- Learn: "The supply curve S shows how many bushels all farms offer at each price: more when it pays more. Where S
  meets D, the market price: $18."
- Teach: "Find where supply meets demand."

**7 · `ask-19`** · guess (idea)
- Source: brief lines 177–180, 186–188.
- Screen: the market panel stays; one farm's sketch tag changes to a yellow "$19?".
- Do: `W.options` `none` "It sells no bushels at all", `fewer` "It sells a few bushels fewer", `same` "It sells just as
  many".
- Check: right `none`; wrong `fewer`.
- Learn: "Our farm can't move that $18. But what if it simply asked $19 a bushel? How many bushels would it sell?"
- Teach: "Tap one of the three boxes below."
- After (`none`): "Right: identical tomatoes cost $18 at any other farm, so at $19 every buyer goes elsewhere."
- After (`fewer`): "A few fewer is how a store with loyal shoppers fares. These tomatoes are identical and $18 next door,
  so it sells none."
- After (`same`): "Buyers aren't stuck with this farm. The same tomatoes sell for $18 at hundreds of others, so at $19 it
  sells none."
- Ask: "What happens if one farm asks $19 when the market price is $18?" / Answer: "It sells nothing: buyers get
  identical tomatoes for $18 from other farms."

**8 · `ask-17`** · scene
- Source: brief lines 178–180, 187.
- Screen: the tag changes to "$17?" and gets a gray strike.
- Learn: "And asking $17 is pointless: the farm can already sell every bushel it grows at $18. It would just give up $1
  on each."
- Teach: "Why would the farm never ask $17?"

**9 · `firm-demand`** · reveal (the farm's demand; "perfectly elastic", P4-D8)
- Source: brief lines 183–189.
- Screen: the firm panel draws beside (or below) the market (`MICRO.firmMarket`, §2.5); the pink line at $18 runs
  across the firm panel from the market's crossing (the shared price line, `fm.priceLine({ p: 18 })`, static, label "D"
  for now); a gray "none sold above" tag above it.
- Learn: "So the demand this one farm faces is a flat line at $18: any amount at $18, none above. A demand curve this
  flat is called perfectly elastic."
- Teach: "Compare the market's demand with the farm's."

**10 · `mr-equals-p`** · reveal
- Source: brief lines 172–182.
- Screen: the market panel fades out (it does not return in this lesson); `MICRO.table` (center-right) columns "Q",
  "TR" (pink), rows 0–3 ($0, $18, $36, $54) with pink marginal arrows "+$18" between rows (`marginal: [{ id: 'mr', of:
  'tr', color: '#EE8FC6' }]`); the TMT of §2.6 (c) `mr-equals-p`.
- Learn: "Each extra bushel sells for $18 and leaves the price alone, so each adds $18 to revenue. For a price taker,
  marginal revenue equals the price: MR = P."
- Teach: "Watch each bushel add the same $18."

**11 · `three-names`** · scene
- Source: brief lines 186–189, 263–265.
- Screen: the table hides; the pink line's label changes from "D" to `\mathrm{P} = \mathrm{MR} = \mathrm{D}` (a
  `Write`); a gray note "also average revenue, TR ÷ Q".
- Learn: "Revenue per bushel, average revenue, is $18 too. So one flat line is the farm's price, its MR and its demand:
  P = MR = D."
- Teach: "Read the three names on one line."

**12 · `cost-table`** · scene (need)
- Source: brief lines 26–37, 47–162.
- Screen: `MICRO.table` columns "Q", "TC" (teal; the 0 row's $14 periwinkle) with gold marginal arrows "+$16", "+$6",
  "+$8", "+$12", "+$16", "+$20", "+$24" (`marginal: [{ id: 'mc', of: 'tc' }]`), 4 rows at a time (3 on phones) with
  `pager: true`; it scrolls from rows 0–3 to 4–7.
- Learn: "The farm's costs, from the profit lesson: $14 fixed, then each bushel adds the gold amount. The farm grows
  where MR = MC."
- Teach: "Read the gold arrows: the cost of each bushel."

**13 · `mc-curve`** · reveal
- Source: brief lines 33–35, 183–186.
- Screen: the arrows drop one by one to gold points at 0.5 … 6.5 on the firm panel (`tbl.dropArrow`); the gold MC curve
  draws through them, dipping to $6 at 1.5 and climbing to $24 (`ax.curve('mc', { schedule: S })`); the table hides.
- Learn: "Plotted halfway between quantities, MC falls at first, then climbs: the swoosh shape of a typical firm's
  marginal cost."
- Teach: "Watch the arrows become the MC curve."

**14 · `q-guess`** · guess (drag)
- Source: brief lines 165–171, 183–186, 265–266.
- Screen: `MICRO.cursor(ax, { guess: true, q: 1, snap: 0.25, range: [0.5, 7], marks: ['mc'], readout: [{ id: 'mc',
  tex: '\\mathrm{MC}', value: 'mc', fmt: 'money' }] })`; the pink line at $18.
- Do: drag the yellow handle and let go. Judged by `cur.reveal(5, { tol: 0.5, label: 'E' })`: a blue line at Q = 5, the
  white point E at (5, $18).
- Check: right `h.drag([1.333, 0], [6.667, 0])`; wrong `h.drag([1.333, 0], [5.333, 0])` (Q = 4).
- Learn: "Drag the yellow line to the number of bushels the farm should grow when it sells every bushel at $18."
- Teach: "Drag the yellow line to the best output."
- After (right): "Right: bushels 1 to 5 each cost less than $18 to grow; the 6th costs $20. Grow 5, at E, where MC
  crosses the price line."
- After (wrong, Q < 4.5): "Stopping there leaves profit behind: every bushel up to the 5th costs less than $18. Grow 5,
  at E."
- After (wrong, Q > 5.5): "Past 5 bushels each extra one costs more than the $18 it brings in: the 6th adds $20. Grow 5,
  at E."
- Ask: "How many bushels should the farm grow at $18, and where is that on the graph?" / Answer: "5 bushels, at E, where
  the MC curve crosses the price line."

**15 · `pmc-rule`** · reveal
- Source: brief lines 172–176, 193–197.
- Screen: the TMT of §2.6 (c) `pmc-rule`; then `CH10.card` "Price-taking firm's optimal output rule": "A price taker
  maximizes profit by producing where the market price equals marginal cost: P = MC."
- Learn: "Every firm stops where MR = MC. A price taker's MR is the price, so its rule is simpler: produce where P = MC."
- Teach: "Watch MR turn into P."

**16 · `rises-through`** · scene
- Source: brief lines 165–171.
- Screen: the cursor sweeps from 0.5 to 7 (`cur.toQ`, 2.5 s); a white chip beside it shows the bushel's net gain, 18 − MC
  ("+$2", "+$12", "+$10", "+$6", "+$2", "−$2", "−$6"), each written as the cursor passes a bushel; the last two in gray.
- Learn: "Each bushel up to the 5th adds profit; from the 6th on, each loses some. The best output is where MC climbs from
  below the price to above it."
- Teach: "Watch each bushel's gain change sign."

**17 · `two-steps`** · scene (need)
- Source: brief lines 267–277.
- Screen: two white chips stack in the corner: "1. Grow at all?" and "2. How much? P = MC"; the second is checked (white
  ✓, not green); the first carries a gray "?".
- Learn: "P = MC answers how much to grow. But first comes an either-or question: should the farm grow at all? Start
  with when it makes a profit."
- Teach: "Ask the first question: grow at all?"

**18 · `econ-profit`** · scene (recall)
- Source: brief lines 283–292.
- Screen: a teal tag on the TC line of a small card "costs include the farmers' own time and land"; gray note "economic
  profit".
- Learn: "Profit here means economic profit: the costs include implicit ones, like what the farmers' own time could earn
  elsewhere."
- Teach: "Recall: all costs, implicit ones too."

**19 · `atc-table`** · reveal
- Source: brief lines 302–399.
- Screen: `MICRO.table` (top strip, 2 rows) columns "Q", "TC" (teal), "ATC" (teal) for rows 3–4 ($44, $14.67; $56,
  $14.00); the row for 4 is highlighted; the TMT of §2.6 (c) `atc-table`.
- Learn: "To judge profit, use average total cost, ATC = TC/Q: the cost per bushel. At 4 bushels it's $56 ÷ 4 = $14."
- Teach: "Find the cost per bushel at 4 bushels."

**20 · `atc-curve`** · reveal
- Source: brief lines 399–402, 408–420.
- Screen: the strip scrolls through rows 1–7 and each row drops as a teal point ($30 is above the window and drops to its
  clipped edge marker); the teal ATC curve draws; C at (4, $14) gets its white name and a gray tick label "minimum-cost
  output"; the gold MC visibly passes through C.
- Learn: "ATC is lowest at C: 4 bushels, $14 a bushel, the minimum-cost output. MC crosses ATC right there, at its
  bottom."
- Teach: "Find the bottom of ATC, point C."

**21 · `profit-guess`** · guess
- Source: brief lines 473–483 (profit per unit); ATC at 5 bushels from the averages table (brief lines 365–373).
- Screen: the pink line at $18; E at (5, $18); a white dot on ATC at (5, $14.40) with a teal value tag "$14.40"; a gray
  "?" between them.
- Do: `W.options` `p360` "$3.60 a bushel", `p4` "$4.00 a bushel", `p18` "$18.00 a bushel".
- Check: right `p360`; wrong `p4`.
- Learn: "At $18 the farm grows 5 bushels, and ATC there is $14.40. How much profit does it make on each bushel?"
- Teach: "Tap one of the three boxes below."
- After (`p360`): "Right: each bushel sells for $18 and costs $14.40 on average, so it earns $18 − $14.40 = $3.60."
- After (`p4`): "$14 is ATC's lowest point, at 4 bushels. The farm grows 5, where ATC is $14.40, so each bushel earns
  $3.60."
- After (`p18`): "$18 is what a bushel sells for, not what it earns. Take away its average cost, $14.40: $3.60 a bushel."
- On reveal: a white brace between (5, $14.40) and (5, $18) labeled "$3.60".
- Ask: "How much profit does the farm make on each bushel at $18?" / Answer: "$3.60: price $18 minus ATC at 5 bushels,
  $14.40."

**22 · `per-unit`** · reveal
- Source: brief lines 467–477.
- Screen: the TMT of §2.6 (c) `per-unit`; the brace stays.
- Learn: "Why that works: divide profit by Q. TR/Q is the price and TC/Q is ATC, so profit per bushel is P − ATC."
- Teach: "Watch profit per bushel become P − ATC."

**23 · `price-drag`** · explore (habit d)
- Source: brief lines 478–487, 414–420.
- Screen: `MICRO.priceLine(ax, { p: 18, drag: true, range: [12, 24], snap: 0.25, schedule: S })`; a white vertical
  marker at Q = `S.qAtPrice(p)` (via `pl.optimum()`); white dots where it meets MC and ATC; a white brace between ATC and
  P at that Q (`ax.brace(q, atc, p, { label })`, live, kit addition K1) labeled "profit per bushel" with the signed value
  ("$3.60", "−$2.14"); `CH10.readout` with P, Q (bushels, two decimals) and P − ATC.
- Do: drag the price handle. Done: three releases, one in each zone: **profit** P ≥ $14.25, **zero** |P − 14| < 0.25,
  **loss** P ≤ $13.75. Gray counter "profit ○ zero ○ loss ○" (the zones are not named by price).
- Learn: "Drag the pink price line up and down. The farm follows P = MC. Find a price with a profit, one with none, and
  one with a loss."
- Teach: "Drag the pink line on the price axis."
- After (done): "The gap closes at exactly $14, ATC's lowest point C. Above $14 each bushel earns a profit; below it,
  each loses money."
- Rebuild: restore the last price from `ctx.store`, then `pl.lock()`.

**24 · `rule-card`** · scene
- Source: brief lines 478–487.
- Screen: `CH10.card` "Price and ATC" (§2.9 names): "P > ATC: profit. P = ATC: the firm breaks even. P < ATC: a loss. So
  the farm can profit whenever the price is above its lowest ATC." C flashes.
- Learn: "So compare the price with ATC. Above it, profit; equal, break even; below, a loss. The lowest ATC is where
  profit runs out."
- Teach: "Read the card."

**25 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: brief lines 414–420.
- Screen: the price line slides to $14 (C); a gray dashed line from C to the dollar axis; the `hook-guess` boxes return
  with the saved pick; "$14 a bushel" framed blue (✓ if it was the pick).
- Learn: "So the price can slide to $14 before the profit is gone. There the farm grows 4 bushels and just breaks even."
- Teach: "Compare your guess with the blue answer."

**26 · `your-turn`** · your turn · YOUR TURN
- Source: the module's review question with an MC and ATC graph at a price of $7 (brief lines 494–536), drawn from the
  measured schedule (§2.3).
- Screen: the farm fades; the your-turn axes (§2.5) draw with gold MC, teal ATC and a pink line at $7 labeled
  `\mathrm{MR} = \mathrm{P} = \mathrm{D}`; `MICRO.cursor(ax, { guess: true, q: 6.5, snap: 0.25, range: [0.5, 7], marks:
  ['mc'] })`, no readout (the book gives none).
- Do: drag the yellow handle and let go; `markWrong: true`. Judged by `cur.reveal(4, { tol: 0.5, markWrong: true })`.
- Check: right `h.drag([8.667, 0], [5.333, 0])`; wrong `h.drag([8.667, 0], [1.0, 0])` (Q = 0.75, the falling crossing).
- Learn: "Your turn. This firm sells at $7. Drag the yellow line to the output that maximizes its profit."
- Teach: "Drag the yellow line to the best output."
- After (right): "Right: 4 units, where MC climbs up through the $7 price line."
- After (wrong, Q ≤ 1.5): (✗) "MC does touch $7 there, but on its way down. Next beat: why that's the wrong crossing."
- After (wrong, any other): (✗) "The best output is where MC rises through the $7 line: 4 units, the blue line."
- Ask: "At a price of $7, where does this firm maximize profit?" / Answer: "At 4 units, where MC crosses the price line
  from below."

**27 · `your-turn-why`** · reveal
- Source: the same; brief lines 165–171.
- Screen: the cursor sweeps from 0.75 to 4 (`cur.toQ`); a small gold-outlined chip "next unit costs less than $7" rides
  along while MC is below the line; at 4 the chip becomes "MC = $7".
- Learn: "Near 1 unit MC is falling through $7. Every unit from there to 4 costs less than $7 to make, so each adds
  profit. Stop where MC climbs past it."
- Teach: "Follow MC from the first crossing to the second."

**28 · `your-turn-even`** · reveal
- Source: the same question's second part (brief lines 498–500).
- Screen: a white dot at (4, $7) where the price line touches ATC's bottom; a gray tag "P = ATC".
- Learn: "And at 4 units, ATC is $7 too: the price just equals ATC. So this firm breaks even, with zero economic
  profit."
- Teach: "Is the firm making a profit here?"

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items:
  1. "A price taker faces a flat demand line at the market price: P = MR = D."
  2. "So its best output is where P = MC, with MC rising through the price."
  3. "Profit per unit is P − ATC: profit if P > ATC, break even if equal, a loss if below."
  4. "Profit runs out where the price falls to the bottom of ATC."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**30 · `teaser`** · scene · TEASER
- Source: lesson 8's brief lines 18–28.
- Screen: the farm's graph returns with the pink line at $18; it slides down to $10 and a gray "?" appears in the gap
  under ATC.
- Learn: "Next: the farm's whole profit drawn as a shape on the graph, and what it should do when the price drops to $10."
- Teach: "Next: Graphing Perfect Competition"

### 2.8 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` for every beat with the market or firm panel or the your-turn axes on stage (`market-d` …
`your-turn-even`, `teaser`); the market panel sits outside it as lesson 4's totals panel does; `null` for `farms`,
`hook-guess`, `one-of-many` (sketch only: the builder may return the sketch's box if the checker wants one) and
`takeaway`.

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="p14"]` | `[data-opt="p10"]` |
| `ask-19` | options | `[data-opt="none"]` | `[data-opt="fewer"]` |
| `q-guess` | cursor drag | `h.drag([1.333,0],[6.667,0])` | `h.drag([1.333,0],[5.333,0])` |
| `profit-guess` | options | `[data-opt="p360"]` | `[data-opt="p4"]` |
| `price-drag` | explore | `h.drag([0,4.5],[0,5.5])` (P $22), `h.drag([0,5.5],[0,3.5])` ($14), `h.drag([0,3.5],[0,3.0])` ($12); after each, `h.problem` unless the counter advanced | none |
| `your-turn` | cursor drag (`markWrong`) | `h.drag([8.667,0],[5.333,0])` | `h.drag([8.667,0],[1.0,0])` |

Tests beyond the standard ones: `numbers.test.mjs` pins the §1.1 table (TC, MC steps, AVC, ATC), `qAtPrice` at 10, 12,
14, 16, 18 (3, 3.5, 4, 4.5, 5), ATC(5) = 14.40, the per-bushel values of §2.3, and the your-turn schedule (ATC column,
`min('atc')` = { q: 4, value: 7 }, `qAtPrice(7)` = 4, MC = 7 on the falling part between 0.6 and 1.0); `lesson.test.mjs`
pins `your-turn-why`'s text, that `your-turn` judges Q = 4 ± 0.5 right and Q = 0.75 wrong with the "on its way down"
after-caption, and that `q-guess` judges Q = 4 wrong with the "leaves profit behind" caption.

### 2.9 Names given on screen (added to part 1 §2.2's table)

| Name | Where | Card text (our words) |
| --- | --- | --- |
| price taker (recall) | 7 `one-of-many` | — |
| market demand curve D; supply curve S; market price where they meet | 7 `market-d`, `market-s` | — |
| perfectly elastic (demand) | 7 `firm-demand` | — |
| average revenue; P = MR = D | 7 `three-names` | — |
| price-taking firm's optimal output rule | 7 `pmc-rule` | A price taker maximizes profit by producing where the market price equals marginal cost: P = MC. |
| Price and ATC | 7 `rule-card` | P > ATC: profit. P = ATC: the firm breaks even. P < ATC: a loss. So the farm can profit whenever the price is above its lowest ATC. |

### 2.10 Teacher's guide

- **Big idea** (about 20 minutes): a farm among hundreds selling identical tomatoes can't change the market price, so
  every extra bushel brings in exactly the price: P = MR = D, a flat demand line. Its best output is where P = MC, and
  whether it makes a profit depends on how the price compares with its ATC: the farm can profit only if the price is
  above the lowest point of ATC.
- **Concepts and the beats that teach them:**
  - Price takers and the market price: `farms`, `one-of-many`, `market-d`, `market-s`.
  - The farm's flat demand, MR = P, average revenue: `ask-19`, `ask-17`, `firm-demand`, `mr-equals-p`, `three-names`.
  - P = MC and the rising crossing: `cost-table`, `mc-curve`, `q-guess`, `pmc-rule`, `rises-through`.
  - When production is profitable: `two-steps`, `econ-profit`, `atc-table`, `atc-curve`, `profit-guess`, `per-unit`,
    `price-drag`, `rule-card`, `resolve`.
  - Practice: `your-turn`, `your-turn-why`, `your-turn-even`.
- **Examples** (on screen; what students predict; the reveal): the farm at $18 (asks $19 → sells none; best output 5
  bushels at E); ATC at 5 bushels $14.40 → $3.60 a bushel; the price line dragged until profit vanishes at $14 (C, 4
  bushels); the review graph at $7 (4 units, breaks even).
- **Where students go wrong, and what to say:**
  - Drawing the market demand curve flat: only the one farm's demand is flat; the market's slopes down (the module's
    multiple-choice item on this is a good exit ticket).
  - Taking the first place MC meets the price line: on the falling part each next unit still costs less than the price.
  - Measuring profit per unit to the bottom of ATC ($18 − $14) instead of to ATC at the chosen output ($18 − $14.40).
  - Thinking a price taker could gain by cutting its price: it can already sell all it wants at the market price.
  - "Breaks even" means zero economic profit, a normal profit: the farmers still earn what their time and land could
    earn elsewhere.
- **Background:**
  - Why MR = MC holds in every market structure but MR = P only here: other firms can raise their price and keep some
    buyers, so selling one more means lowering the price on all units (next unit).
  - The farm's MC above $10 follows MC = 4Q − 2 exactly (§1.1), which is why every output in these lessons is a clean
    number: Q = (P + 2) ÷ 4.
  - The your-turn graph is drawn from numbers measured off the review question's figure (TC $6, $15, $18, $22, $28, $36,
    $46, $58 for 0–7 units).
  - Teacher material from the module: the break-even price from TC $500 at the 50 units where ATC is lowest ($500 ÷ 50 =
    $10); the free-response table at a price of $14 (MC 16, 6, 8, 12, 16, 20, 24; best output 4 bushels, where P = MC =
    $14; profit 4 × $14 − $56 = $0).

### 2.11 Summary (`src/summary.js`)

- **key:** `\mathrm{P} = \mathrm{MR} = \mathrm{MC}` (P, MR pink; MC gold), second line `\dfrac{\text{Profit}}{Q} =
  \mathrm{P} - \mathrm{ATC}` (P pink, ATC teal).
- **keep:** (1) "A price taker's demand is flat at the market price, so P = MR." (2) "It produces where P = MC, as MC
  rises through the price." (3) "It profits when P > ATC; profit runs out at the bottom of ATC."
- **hero:** the firm panel: the pink line at $18 draws; MC (gold) and ATC (teal) draw; E lights; the price line slides
  down to C at $14 and the white brace shrinks to nothing (about 2.6 s).
- **strip:** none.
- **parts:** "Many farms, one price" `farms` (still `market-s`); "A flat demand line" `ask-19` (still `three-names`);
  "P = MC" `cost-table` (still `rises-through`); "Profit per bushel" `two-steps` (still `per-unit`); "Where profit runs
  out" `price-drag` (still `resolve`); "Your turn" `your-turn` (still `your-turn-even`).
- **guesses:** `hook-guess` (see `resolve`), `ask-19`, `q-guess` (`opts: { right: '5 bushels', tried: 'elsewhere' }`),
  `profit-guess`, `your-turn` (see `your-turn-why`; `opts: { right: '4 units', tried: 'elsewhere' }`).

### 2.12 Already taught, and first uses (lesson 7)

Assumed from earlier lessons: explicit and implicit cost, economic and normal profit (1); TR = P × Q, MR, MC, the
optimal output rule MR = MC with this farm at $18 (2); ATC, AVC, MC crossing ATC at its minimum, the minimum-cost output,
the swoosh MC (4); the four market structures, price takers, market share, standardized product, free entry (6). Shown
and explained once here (part 1 §2.8): the market demand curve (`market-d`), the supply curve and the market price where
they meet (`market-s`), "perfectly elastic" (`firm-demand`), average revenue (`three-names`).

---

## 3. Lesson 8: `micro-03-8-graphing-perfect-competition`, *Graphing Perfect Competition*

**Folder** `lessons/micro-03-8-graphing-perfect-competition/`; **page title** "Graphing Perfect Competition"; **quote**
part 1 §5 (Jevons; its ask and answer use the farm at $10: 3 bushels, TR $30, TC $44, loss $14 = FC, AVC at 3 = $10,
consistent with §1.1). 1 + 33 beats, about 24 minutes.

### 3.1 From the course book

- **The opening: the price compared with ATC decides profit, loss or break-even** (brief lines 18–21). The module has
  no everyday scene at its opening; the HOOK is the module's own tempting thought, posed at its own example price of $12
  (brief lines 216–219, 354–360): the farm loses money at any output; should it stop growing? (P4-D3).
- **At $18: E at 5 bushels, Z on ATC at $14.40, profit per bushel $3.60, profit = (P − ATC) × Q, the area of a
  rectangle, 5 × $3.60 = $18** (brief lines 24–38, 54–64, 162–166). Used in `at-18` … `rect-formula`.
- **At $10: A at 3 bushels, Y on ATC at $14.67, loss per bushel $4.67, total loss 3 × $4.67 = $14.00 "adjusted for
  rounding"** (brief lines 64–73, 167–186). Used in `at-10` … `loss-rect`.
- **The test: profitable whenever the price exceeds minimum ATC ($14 at C); the break-even price is minimum ATC, where
  economic profit is zero, a normal profit** (brief lines 187–210, 175–177). Used in `drag-profit`, `break-even`.
- **In the short run a firm may produce below minimum ATC: fixed cost (a tractor rented for the year) is owed whether
  or not it produces; variable cost (wages for planting and harvesting) is avoided by not producing** (brief lines
  212–241). Used in `below-14`, `fixed-stays`, `variable-goes`, `close-guess`.
- **ATC and AVC; the gap is AFC; a swoosh MC makes AVC U-shaped; AVC lowest at A, $10, 3 bushels** (brief lines 242–250,
  the figure at 252–311). Used in `avc-curve`.
- **The shut-down price is minimum AVC: below it no output covers variable cost, so the firm stops; at or above it, it
  produces where P = MC** (brief lines 313–353, 331–334). Used in `shutdown-drag`, `shutdown-card`.
- **Between $10 and $14, e.g. $12: the farm covers its variable cost and part of its fixed cost; shutting down would lose
  more; it produces 3.5 bushels at B** (brief lines 354–369). Used in `resolve` (the hook's answer).
- **Fixed cost acts like a sunk cost in the short run** (brief lines 370–377). Used in `sunk` (show-and-explain, P4-D8).
- **At exactly $10 the firm is indifferent; assume it produces** (brief lines 378–382). Used in `exactly-10`.
- **The short-run individual supply curve: MC above minimum AVC, and the price axis below it** (brief lines 383–395,
  the figure's caption at 256–268). Used in `supply-guess`, `supply-curve`.
- **Outdoor amusement parks in cold climates close for the winter** (brief lines 396–408). Used in `parks`.
- **In the long run fixed cost is a choice: exit if the price stays below $14; with free entry, new farms with similar
  costs enter if it stays above $14** (brief lines 410–443). Used in `exit`, `entry`.
- **The summary of profitability and production conditions** (brief lines 445–492, the summary table at 457–487). Used in
  `two-prices`.
- **The section review problem about a business that loses $10,000 a year with a fixed cost of $15,000** (review lines
  217–220): produce or close now, and stay or leave later? Used as the YOUR TURN; its
  second part (a fixed cost of $6,000, review lines 221–223) is used in `your-turn-why`'s last line and in the guide.
- **The next module's opening** (lesson 9's brief lines 36–42, 115–119: 100 farms like this one). Used in `teaser`.
- **Left out, to the guide:** the farmer who shifted his crop to corn when ethanol raised corn prices (brief lines
  494–547; a real person, not named): the guide's background uses it as "moving up the supply curve"; the module's review
  items (brief lines 553–733: the lobster shacks, the $20 graph's multiple-choice items, the free-response graphs) as
  teacher material.

### 3.2 Arc

- **Hook** (`price-drop`, `hook-guess`, held): the price slides to $12, below the farm's lowest ATC of $14, so it loses
  money at any output. Should it stop growing until prices recover? **Resolved** in `resolve` (beat 22): keep growing.
  At $12 it grows 3½ bushels and loses about $7.50; shutting down would lose the whole $14 of fixed cost.
- **Confession** (`confess`, beat 23): the last lesson said the question "grow at all?" starts with profit. In the short
  run that is taken back: the farm should grow at a loss as long as the price covers its average variable cost. (The
  book itself retracts the same tempting conclusion, brief lines 216–219.)
- **Your turn** (`your-turn`, beat 31): the business with a $10,000 loss and a $15,000 fixed cost. Right: produce now,
  exit in the long run. **Tempting wrong answer: "shut down now; exit in the long run"**, because it is losing money.
  Explained in `your-turn-why` (beat 32): shutting down still owes the $15,000, a bigger loss; producing brings in $5,000
  more than its variable cost.
- **Takeaway** (beat 33); **teaser** (beat 34): next, 100 farms like this one earn a profit at $18; what happens when
  other farmers notice?

### 3.3 Numbers

The farm's table, the drawn MC and the between-row values are §1.1. Lesson-specific arithmetic:

| Beat | Numbers |
| --- | --- |
| `at-18` … `rect` | E (5, $18), Z (5, $14.40); height 18 − 14.40 = $3.60; area 5 × 3.60 = $18 = TR 90 − TC 72 ✓ |
| `total-guess` wrong options | $3.60 (one bushel); $90.00 (TR = 5 × 18) |
| `at-10` … `loss-rect` | A (3, $10), Y (3, $14.67); 14.67 − 10 = $4.67; 3 × 4.67 = 14.01; exact: (44/3 − 10) × 3 = 44 − 30 = $14 ✓ (the kit's rectangle shows −$14.00) |
| `loss-guess` wrong options | $4.67 (one bushel); $12 = 3 × ($14 − $10), measuring to ATC's lowest point instead of Y |
| `break-even` | C (4, $14): at $14, TR 4 × 14 = 56 = TC ✓ |
| `close-guess` | grow nothing: TR 0, VC 0, FC 14 → profit −$14; wrong options $0 and −$44 (TC at 3 bushels) |
| `avc-curve` | AVC column §1.1 ($16.00, $11.00, $10.00, $10.50, $11.60, $13.00, $14.57); A (3, $10); AFC at 4 = $14.00 − $10.50 = $3.50 = 14/4 ✓ |
| `shutdown-drag` | the fixed-cost band between AVC and ATC from 0 to Q always has area Q × 14/Q = $14 ✓; producing loss along MC's rising branch (§6 item N5): $13 −$3.87; $12 −$7.49; $11 −$10.87; $10 −$14.00; $9 about −$16.80; $8 −$19.31 (Q 2.5, ATC $15.73); $6 −$24.88 (Q 1.5, ATC $22.58). Growing beats shutting down exactly when P > $10 ✓ |
| `exactly-10` | grow 3: 30 − 44 = −$14 = shutting down −$14 ✓ |
| `resolve` | $12: Q = 3.5 (B), loss about $7.49; table check: 3 bushels 36 − 44 = −$8, 4 bushels 48 − 56 = −$8; shutting down −$14 |
| `your-turn` | loss $10,000 = FC $15,000 − (TR − VC) → TR − VC = $5,000 > 0 → produce; shutting down loses $15,000; a lasting loss → exit. Part two: FC $6,000 → TR − VC = −$4,000 < 0 → shut down now (loses $6,000 instead of $10,000), and exit |

### 3.4 Colors

| Quantity | Color |
| --- | --- |
| price line P = MR = D | pink |
| MC; the short-run individual supply curve (MC from A up, and the price axis below $10), drawn 5 px over MC | gold |
| ATC | teal |
| AVC; the wage tag in `variable-goes` | lavender |
| the fixed-cost band ($14) and the tractor tag | periwinkle (captions: "violet") |
| the profit or loss rectangle | white, fill 0.15, labeled "profit" / "loss" / "break-even" (part 1 §2.3) |
| points E, Z, A, Y, C, B; bushels; sketches | white |
| the break-even and shut-down marks (`pl.mark`) | gray dashed line, value label in gray |
| picks; yellow | yellow |
| revealed truths (right option frames, "Keep growing" in `resolve`) | blue |

No second use of a color. The periwinkle band is the fixed cost itself (FC's color), not a profit or loss.

### 3.5 World

One figure: the farm's firm panel (§1.2) at (0, 0)–(10, 6) in every beat from `price-drop` to `two-prices` and in
`teaser`. Sketch tags (`fixed-stays`, `variable-goes`, `parks`, `exit`, `entry`) sit over the dimmed panel inside the
same box. `your-turn` and `your-turn-why` have no world figure (`W.options` and `CH10.eqs` only, with a small card sketch
"loss $10,000 a year", "fixed cost $15,000 a year" placed by insets).

### 3.6 Habits

- **(a) Need → idea → do:**
  - Total profit on the graph: need (`height`: $3.60 a bushel, but how much in all?) → idea posed as a question
    (`total-guess`) → do (`rect`, `rect-formula`). 1 extra beat.
  - The shut-down decision: need (`below-14`: losing at every output; stop?) → idea (`close-guess`: what does growing
    nothing cost?) → do (`avc-curve`, `shutdown-drag`, `shutdown-card`). 2 extra beats (`fixed-stays`, `variable-goes`
    are the book's own reasons, not extra).
- **(b) Tint list:** `P`, `MR`, `D`, `TR` pink; `MC` gold; `S` gold (from `supply-curve`); `ATC`, `TC` teal; `AVC`, `VC`
  lavender; `FC`, `AFC` periwinkle. Words "break-even price" and "shut-down price" white (they are prices of the pink
  line, but the marks are gray; no tint). At most 3 per caption.
- **(c) Moving equations:**
  - `rect-formula`: `\text{Profit} = \mathrm{TR} - \mathrm{TC}` → `\text{Profit} = (\mathrm{P} - \mathrm{ATC}) \times Q`
    (TR becomes P, TC becomes ATC, × Q writes on).
  - `shutdown-card`: `\mathrm{TR} \ge \mathrm{VC}` → `\mathrm{P} \ge \mathrm{AVC}` (dividing both sides by Q).
  - `your-turn-why`: `\text{Profit} = (\mathrm{TR} - \mathrm{VC}) - \mathrm{FC}` →
    `-\$10{,}000 = \$5{,}000 - \$15{,}000`.
- **(d) Move it and watch** (the learner drags before the rule is named):
  - `drag-profit` (claim: at every price the farm's profit is positive above minimum ATC and negative below it):
    the price line moves the farm along MC and the live rectangle flips from profit to loss through break-even at $14;
    then `break-even` names the break-even price.
  - `shutdown-drag` (claim: at every price, growing loses less than shutting down exactly when P is above minimum AVC):
    the live loss rectangle is compared with the fixed $14 band; then `shutdown-card` names the shut-down price.
  - `supply-curve` (watch; claim: the farm's output at every price lies on MC above A, or at zero): the price sweeps
    from $24 to $6 and the output dot traces the two-piece supply curve.

### 3.7 Beats

**2 · `price-drop`** · scene · HOOK
- Source: brief lines 18–21, 354–357.
- Screen: the firm panel draws with gold MC and teal ATC; C named; the pink price line draws at $18, then slides down to
  $12 (`pl.toP(12)`); a pink tag "$12".
- Learn: "The tomato farm again, with its MC and ATC curves. Suppose the market price slides from $18 down to $12 a
  bushel."
- Teach: "Watch the price fall to $12."

**3 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: brief lines 216–219.
- Screen: the panel stays; `W.options`.
- Do: `W.options` `shut` "Stop growing until prices recover", `grow` "Keep growing, even at a loss", `same` "It makes no
  difference". Saved in `ctx.store.hook`.
- Learn: "$12 is below the bottom of ATC, $14, so the farm loses money however much it grows. Should it stop growing?"
- Teach: "Tap one of the three boxes below."
- After (any): "Saved. First, a way to see profit and loss on the graph. Then we'll come back to $12."
- Ask: "At $12 the farm loses money at every output. Should it stop growing?" / Answer: "Held until `resolve`: keep
  growing; at $12 it loses about $7.50, while shutting down loses the whole $14 of fixed cost."

**4 · `at-18`** · scene
- Source: brief lines 27–33.
- Screen: the price line returns to $18; E at (5, $18) and Z at (5, $14.40) get white names; a gray dotted line from E
  down to the quantity axis at 5.
- Learn: "Start where things go well. At $18 the farm grows 5 bushels, at E. ATC at 5 bushels is $14.40, at Z, right
  below E."
- Teach: "Find E on the price line and Z on ATC."

**5 · `height`** · scene
- Source: brief lines 162–163.
- Screen: a white brace from Z to E labeled "$3.60".
- Learn: "The distance from Z up to E is the profit on each bushel: $18 − $14.40 = $3.60, as you found last lesson."
- Teach: "Read the gap between Z and E."

**6 · `total-guess`** · guess (idea)
- Source: brief lines 34–38, 164–166.
- Screen: the brace stays; a white "× 5 bushels?" tag beside it.
- Do: `W.options` `t18` "$18.00", `t360` "$3.60", `t90` "$90.00".
- Check: right `t18`; wrong `t360`.
- Learn: "The farm makes $3.60 on each of its 5 bushels. What is its total profit?"
- Teach: "Tap one of the three boxes below."
- After (`t18`): "Right: 5 × $3.60 = $18. Check it: revenue 5 × $18 = $90, total cost $72, and $90 − $72 = $18."
- After (`t360`): "$3.60 is the profit on one bushel. The farm sells 5, so its profit is 5 × $3.60 = $18."
- After (`t90`): "$90 is total revenue, 5 × $18. Take away total cost, $72, and $18 is left."
- Ask: "What is the farm's total profit at $18?" / Answer: "$18: $3.60 a bushel times 5 bushels, or $90 − $72."

**7 · `rect`** · reveal
- Source: brief lines 34–35, 162–166.
- Screen: `MICRO.profitRect(ax, { p: () => pl.p(), q: () => S.qAtPrice(pl.p()), atc: (q) => S.at('atc', q) })` draws:
  from 0 to 5 bushels, between $14.40 and $18, labeled "profit" and "$18.00".
- Learn: "Picture it as a rectangle: 5 bushels wide, $3.60 tall. Its area, 5 × $3.60 = $18, is the farm's profit."
- Teach: "See the profit as a rectangle."

**8 · `rect-formula`** · reveal
- Source: brief lines 35–38.
- Screen: the TMT of §3.6 (c) `rect-formula`, beside the panel.
- Learn: "In symbols, profit = TR − TC. Per bushel that's P − ATC, so profit = (P − ATC) × Q: height times width."
- Teach: "Watch TR − TC become height times width."

**9 · `at-10`** · scene
- Source: brief lines 28, 167–180.
- Screen: the rectangle hides; the price line slides to $10; the output marker follows MC to A at (3, $10); Y at
  (3, $14.67) on ATC gets its name.
- Learn: "Now let the price fall to $10. P = MC gives 3 bushels, at A. ATC at 3 bushels is $14.67, at Y, above the price."
- Teach: "Find A on the price line and Y on ATC."

**10 · `loss-guess`** · guess
- Source: brief lines 181–186.
- Screen: a white brace from A up to Y with a gray "?".
- Do: `W.options` `l14` "A loss of $14", `l467` "A loss of $4.67", `l12` "A loss of $12".
- Check: right `l14`; wrong `l12`.
- Learn: "At $10 the farm grows 3 bushels, and ATC there is $14.67. How much does it lose in total?"
- Teach: "Tap one of the three boxes below."
- After (`l14`): "Right: it loses $14.67 − $10 = $4.67 on each of 3 bushels, about $14. Exactly: $30 of revenue against $44
  of cost."
- After (`l467`): "$4.67 is the loss on one bushel. Over 3 bushels it's about 3 × $4.67 = $14: $30 of revenue, $44 of
  cost."
- After (`l12`): "$14 is ATC's lowest point, but the farm grows 3 bushels, where ATC is $14.67. So it's 3 × $4.67, about
  $14."
- Ask: "What is the farm's total loss at $10?" / Answer: "$14: $4.67 a bushel times 3 bushels (rounded), or $44 − $30."

**11 · `loss-rect`** · reveal
- Source: brief lines 70–73, 184–186.
- Screen: the profit rectangle returns, now from $10 up to $14.67 over 0–3 bushels, labeled "loss" and "−$14.00".
- Learn: "Now the rectangle sits above the price: 3 wide, $4.67 tall. 3 × $4.67 is $14.01; the extra cent is rounding.
  The loss is $14."
- Teach: "See the loss as a rectangle."

**12 · `drag-profit`** · explore (habit d)
- Source: brief lines 187–199.
- Screen: `MICRO.priceLine(ax, { p: 10, drag: true, range: [10, 24], snap: 0.25, schedule: S })`; the output marker and
  the live rectangle follow; `CH10.readout` with P, Q and profit (money, two decimals, signed).
- Do: drag the price handle. Done: one release in each zone: **profit** P ≥ $14.25, **break-even** |P − 14| < 0.25,
  **loss** P ≤ $13.75. Gray counter "profit ○ break-even ○ loss ○".
- Learn: "Drag the price line and watch the rectangle. Find a price with a profit, one where it vanishes, and one with a
  loss."
- Teach: "Drag the pink line on the price axis."
- After (done): "The rectangle vanishes at exactly $14, the bottom of ATC at C. Above $14 it's a profit; below $14, a
  loss."
- Rebuild: restore the last price from `ctx.store`, `pl.lock()`.

**13 · `break-even`** · reveal
- Source: brief lines 175–177, 200–210.
- Screen: `pl.mark('breakEven', { label: 'break-even price' })`: a gray dashed line at $14 and a white dot at C.
- Learn: "That price, the lowest point of ATC, is the farm's break-even price: $14. There it earns zero economic profit,
  a normal profit."
- Teach: "Name the price at the bottom of ATC."

**14 · `below-14`** · scene (need)
- Source: brief lines 216–221.
- Screen: the price line slides to $12; the loss rectangle shows (−$7.49); a gray "stop?" tag.
- Learn: "So below $14 the farm loses money at every output. Does that mean it should stop growing? It depends on which
  costs it can escape."
- Teach: "Ask which costs the farm can escape."

**15 · `fixed-stays`** · scene
- Source: brief lines 219–224.
- Screen: the panel dims; our sketch: a tractor outline with a periwinkle tag "rented for the year: $14"; a gray note
  "owed even at 0 bushels".
- Learn: "Some costs stay even if it grows nothing. Say it rented a tractor for the year: that's its $14 fixed cost, owed
  either way."
- Teach: "Which cost is owed no matter what?"

**16 · `variable-goes`** · scene
- Source: brief lines 225–241.
- Screen: beside the tractor, lavender tags "wages: planting", "wages: picking" fade out when a gray "grow 0" switch
  flips.
- Learn: "Other costs vanish if it grows nothing: wages for planting and picking. Only variable cost can be saved by
  shutting down."
- Teach: "Which costs go away if the farm stops?"

**17 · `close-guess`** · guess (idea)
- Source: brief lines 318–323.
- Screen: the tractor and the "grow 0" switch stay; `W.options`.
- Do: `W.options` `m14` "A loss of $14", `zero` "$0: no profit, no loss", `m44` "A loss of $44".
- Check: right `m14`; wrong `zero`.
- Learn: "Say the farm grows nothing this season: no revenue, no wages. What is its profit?"
- Teach: "Tap one of the three boxes below."
- After (`m14`): "Right: no tomatoes, no revenue, no wages, but the $14 tractor rent is still due. Shutting down loses
  $14."
- After (`zero`): "No revenue and no wages, true, but the $14 rent is still owed. So shutting down means a $14 loss, not
  zero."
- After (`m44`): "$44 is the total cost of growing 3 bushels. Grow nothing and only the $14 fixed cost is left: a $14
  loss."
- Ask: "What is the farm's profit if it grows nothing in the short run?" / Answer: "−$14: it still owes its fixed cost."

**18 · `avc-curve`** · reveal
- Source: brief lines 242–250.
- Screen: the sketch fades; the lavender AVC curve draws (rows 1–7 drop from a 2-row strip as lavender points first:
  $16.00, $11.00, $10.00, …); A at (3, $10) named; a periwinkle brace between AVC and ATC at 4 bushels labeled "AFC
  $3.50".
- Learn: "Average variable cost, AVC = VC/Q, is a U too, lowest at A: 3 bushels, $10. The gap up to ATC is fixed cost
  per bushel, AFC."
- Teach: "Find the bottom of AVC, point A."

**19 · `shutdown-drag`** · explore (habit d)
- Source: brief lines 313–369.
- Screen: the price line at $12 (`drag: true, range: [6, 18], snap: 0.25`); the output marker follows MC's rising branch
  (`S.qRising(p)`, kit addition K2) even below $10; the live white loss rectangle (`profitRect` with that `q`); the
  periwinkle fixed-cost band between AVC and ATC from 0 to the same Q (`MICRO.band`, kit addition K3) labeled "shut down:
  −$14"; `CH10.readout` "grow" (signed money) and "shut down" (−$14.00); a white chip "growing loses less" / "the same" /
  "shutting down loses less".
- Do: drag the price handle. Done: one release in each zone: **grow better** P ≥ $10.25, **same** |P − 10| < 0.25,
  **shut better** P ≤ $9.75. Gray counter "grow better ○ same ○ shut better ○".
- Learn: "Drag the price line. Compare the white loss from growing with the violet $14 lost by shutting down. Which is
  smaller?"
- Teach: "Drag the pink line on the price axis."
- After (done): "Above $10, growing loses less: revenue pays the wages and some rent. Below $10 it can't even pay the
  wages, so shut down."
- Rebuild: restore the last price, `pl.lock()`.

**20 · `shutdown-card`** · reveal
- Source: brief lines 323–334.
- Screen: `pl.mark('shutDown', { label: 'shut-down price' })` at $10 with a white dot at A; the TMT of §3.6 (c)
  `shutdown-card`; `CH10.card` "Shut-down price" (§3.9).
- Learn: "Grow only if revenue covers variable cost: TR ≥ VC, or per bushel, P ≥ AVC. So the lowest AVC, $10, is the
  shut-down price."
- Teach: "Name the price at the bottom of AVC."

**21 · `exactly-10`** · scene
- Source: brief lines 378–382.
- Screen: the price line at $10; the loss rectangle and the band have the same area; both readouts show −$14.00.
- Learn: "At exactly $10, growing 3 bushels loses $44 − $30 = $14, the same as shutting down. The farm doesn't care; we'll
  say it grows."
- Teach: "Compare the two losses at $10."

**22 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: brief lines 354–369.
- Screen: the price line slides to $12; B at (3.5, $12) named; the loss rectangle (−$7.49) sits inside the $14 band; the
  `hook-guess` boxes return with the saved pick; "Keep growing, even at a loss" framed blue (✓ if it was the pick).
- Learn: "Back to $12: growing 3½ bushels loses about $7.50, but shutting down loses the whole $14. So the farm keeps
  growing."
- Teach: "Compare your guess with the blue answer."

**23 · `confess`** · scene · CONFESSION
- Source: brief lines 216–219 (the module's own retraction).
- Screen: the two chips from lesson 7's `two-steps` reappear, "1. Grow at all?" now with a white note "cover AVC, not
  ATC"; a gray strike through the old note "profit?".
- Learn: "I have to confess: last lesson I said 'grow at all?' starts with profit. In the short run it doesn't: the farm
  grows at a loss if P covers AVC."
- Teach: "Fix last lesson's first question."

**24 · `sunk`** · scene (show-and-explain: sunk cost; P4-D8)
- Source: brief lines 370–377.
- Screen: the tractor tag returns with a gray "already committed" stamp.
- Learn: "In the short run the $14 acts like a sunk cost: money already committed that can't be gotten back. No choice
  changes it, so it shouldn't sway one."
- Teach: "Why should the $14 not sway the choice?"

**25 · `supply-guess`** · guess
- Source: brief lines 383–395.
- Screen: the panel with MC, ATC, AVC, A and C; the price line hides; `W.options`.
- Do: `W.options` `mc-above` "MC above $10, and zero below $10", `mc-all` "All of the MC curve", `atc` "The ATC curve".
- Check: right `mc-above`; wrong `mc-all`.
- Learn: "As the price changes, the farm's output changes. Which line on the graph shows how much it grows at each
  price?"
- Teach: "Tap one of the three boxes below."
- After (`mc-above`): "Right: at $10 or more it grows where P = MC; below $10 it shuts down and grows nothing."
- After (`mc-all`): "Below $10 the farm doesn't follow MC: it shuts down. The part of MC below A isn't where it grows."
- After (`atc`): "Output comes from P = MC, not from ATC. At $10 or more the farm rides up MC; below $10 it grows nothing."
- Ask: "Which points show the farm's output at each price?" / Answer: "MC from A ($10) upward, and zero output below
  $10."

**26 · `supply-curve`** · reveal (watch; habit d)
- Source: brief lines 383–395.
- Screen: the price line reappears at $24 and sweeps down to $6 (`pl.toP`, 3 s); a white output dot rides MC from (6.5,
  $24) down to A, then jumps to the price axis and slides down it; the path it traced draws as the thick gold
  two-piece curve labeled "S" (`ax.curve('mc', { from: 3, width: 5, label: 'S' })` and `ax.curve({ param: (t) => [0, t],
  t: [0, 10] }, { color: gold, width: 5 })`).
- Learn: "Trace the farm's output at every price: up MC from A, and zero on the price axis below $10. That's the farm's
  short-run individual supply curve."
- Teach: "Watch the output dot trace the supply curve."

**27 · `parks`** · scene
- Source: brief lines 396–408.
- Screen: the panel dims; our sketch: a roller-coaster outline with a gray snowflake; a lavender tag "wages, power" and a
  pink tag "winter prices" below it.
- Learn: "Some outdoor amusement parks close all winter. Prices low enough to draw winter crowds wouldn't cover wages
  and power: P is below AVC."
- Teach: "Why do some parks close for the winter?"

**28 · `exit`** · scene
- Source: brief lines 410–432.
- Screen: the panel returns; the price line at $12 with a gray "for years" tag; the tractor tag fades to "sold"; a gray
  note "fixed cost $0: out of the industry".
- Learn: "In the long run even the tractor can go: fixed cost becomes a choice. If prices stay below $14 for years, the
  farm sells up and exits."
- Teach: "What does the farm do if low prices last?"

**29 · `entry`** · scene
- Source: brief lines 433–443.
- Screen: the price line at $18 with "for years"; small farm outlines fade in at the edge of the stage with a gray
  "same costs" tag.
- Learn: "If prices stay above $14, the farm stays, and others notice. With free entry, new farms with the same costs
  come in."
- Teach: "What happens if high prices last?"

**30 · `two-prices`** · scene
- Source: brief lines 445–492.
- Screen: both marks on the panel ($14 and $10); `CH10.card` "Two prices to know" (§3.9).
- Learn: "Two prices sum it up. Above the break-even price, $14, a profit; below it, a loss. Below the shut-down price,
  $10, stop now."
- Teach: "Read the card."

**31 · `your-turn`** · your turn · YOUR TURN
- Source: the section review problem about a business losing $10,000 a year with a $15,000 fixed cost (review lines
  217–220), numbers unchanged.
- Screen: the panel fades; a small card sketch: "loses $10,000 a year" (white), "fixed cost $15,000 a year" (periwinkle);
  `W.options` below.
- Do: `W.options` `pe` "Produce now; exit in the long run", `se` "Shut down now; exit in the long run", `ps` "Produce
  now; stay in the long run", `ss` "Shut down now; stay in the long run"; `markWrong: true`.
- Check: right `pe`; wrong `se`.
- Learn: "Your turn. A business loses $10,000 a year while it produces. Its fixed cost is $15,000 a year. What should it
  do now, and in the long run?"
- Teach: "Tap one of the four boxes below."
- After (`pe`): "Right: shutting down would lose all $15,000, more than the $10,000 it loses now. But a loss that lasts
  means it exits."
- After (`se`): (✗) "Shutting down now loses more, not less. Next beat: why closing isn't the escape it looks like."
- After (`ps`): (✗) "Producing now is right. But a loss year after year is a reason to leave: in the long run it exits."
- After (`ss`): (✗) "Shutting down loses the full $15,000, more than producing. And a business that stays keeps owing
  it."
- Ask: "A business loses $10,000 a year producing; its fixed cost is $15,000. Produce or shut down now? Stay or exit
  later?" / Answer: "Produce now (its revenue exceeds its variable cost by $5,000); exit in the long run."

**32 · `your-turn-why`** · reveal
- Source: the same problem and its second part (review lines 217–223).
- Screen: the TMT of §3.6 (c) `your-turn-why`; then a gray second line "if fixed cost were $6,000: TR − VC = −$4,000 →
  shut down".
- Learn: "Shutting down is tempting, but it still owes $15,000. Producing, revenue beats variable cost by $5,000. With
  only $6,000 fixed, it should shut down."
- Teach: "Split the loss into its two parts."

**33 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items:
  1. "Profit = (P − ATC) × Q: a rectangle between the price and ATC, as wide as the output."
  2. "Break-even price = lowest ATC: above it a profit, below it a loss."
  3. "Shut-down price = lowest AVC: below it stop now; above it produce where P = MC, even at a loss."
  4. "So a firm's short-run supply curve is its MC above the lowest AVC."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**34 · `teaser`** · scene · TEASER
- Source: lesson 9's brief lines 36–42, 115–119.
- Screen: the panel at $18 with the profit rectangle; it shrinks to a thumbnail and copies of it fill a grid (100 small
  rectangles); a gray "?" beside the grid.
- Learn: "Next: 100 farms like this one each earn $18 of profit at $18 a bushel. What happens when other farmers notice?"
- Teach: "Next: Long-Run Outcomes in Perfect Competition"

### 3.8 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` from `price-drop` to `two-prices` and in `teaser`; `null` for `your-turn`, `your-turn-why`
and `takeaway`.

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="grow"]` | `[data-opt="shut"]` |
| `total-guess` | options | `[data-opt="t18"]` | `[data-opt="t360"]` |
| `loss-guess` | options | `[data-opt="l14"]` | `[data-opt="l12"]` |
| `drag-profit` | explore | `h.drag([0,2.5],[0,4.5])` ($18), `h.drag([0,4.5],[0,3.5])` ($14), `h.drag([0,3.5],[0,3.0])` ($12); after each, `h.problem` unless the counter advanced | none |
| `close-guess` | options | `[data-opt="m14"]` | `[data-opt="zero"]` |
| `shutdown-drag` | explore | `h.drag([0,3.0],[0,3.25])` ($13), `h.drag([0,3.25],[0,2.5])` ($10), `h.drag([0,2.5],[0,2.0])` ($8) | none |
| `supply-guess` | options | `[data-opt="mc-above"]` | `[data-opt="mc-all"]` |
| `your-turn` | options (`markWrong`) | `[data-opt="pe"]` | `[data-opt="se"]` |

Tests beyond the standard ones: `numbers.test.mjs` pins E, Z, A, Y, C, B, the rectangle values (+$18.00 at $18, −$14.00
at $10, 0 at $14, −$7.49 ± 0.05 at $12), the band's area ($14 at Q = 2.5, 3, 4.5), `S.qRising(8)` = 2.5 and the loss at
$8 (−$19.31 ± 0.05), and the your turn's arithmetic; `lesson.test.mjs` pins `your-turn-why`'s text and the `se` after-
caption, and that `shutdown-drag`'s chip reads "the same" at $10.

### 3.9 Names given on screen

| Name | Where | Card text (our words) |
| --- | --- | --- |
| profit rectangle (profit = (P − ATC) × Q) | 8 `rect`, `rect-formula` | — |
| break-even price | 8 `break-even` | — |
| sunk cost | 8 `sunk` | — |
| Shut-down price | 8 `shutdown-card` | The shut-down price is the lowest point of AVC. Below it, no output covers variable cost, so the firm stops producing in the short run. At or above it, the firm produces where P = MC. |
| short-run individual supply curve | 8 `supply-curve` | — |
| exit; entry (free entry recalled) | 8 `exit`, `entry` | — |
| Two prices to know | 8 `two-prices` | Break-even price = lowest ATC ($14): above it a profit, and in the long run new firms enter; below it a loss, and firms exit. Shut-down price = lowest AVC ($10): below it, stop producing now. |

### 3.10 Teacher's guide

- **Big idea** (about 24 minutes): on the firm's graph, profit is a rectangle: (P − ATC) × Q. Its sign flips at the
  break-even price, the lowest ATC. But a farm losing money should not always shut down: in the short run it owes its
  fixed cost either way, so it keeps producing as long as the price covers average variable cost. The lowest AVC is the
  shut-down price, and the farm's short-run supply curve is its MC above that point.
- **Concepts and the beats that teach them:**
  - Profit and loss rectangles: `at-18`, `height`, `total-guess`, `rect`, `rect-formula`, `at-10`, `loss-guess`,
    `loss-rect`.
  - Break-even price: `drag-profit`, `break-even`.
  - Fixed versus variable cost in the shut-down choice: `below-14`, `fixed-stays`, `variable-goes`, `close-guess`.
  - AVC and the shut-down price: `avc-curve`, `shutdown-drag`, `shutdown-card`, `exactly-10`, `resolve`, `confess`,
    `sunk`.
  - Short-run supply: `supply-guess`, `supply-curve`, `parks`.
  - The long run: `exit`, `entry`, `two-prices`.
  - Practice: `your-turn`, `your-turn-why`.
- **Examples:** $18 (profit $18, rectangle 5 × $3.60); $10 (loss $14, 3 × $4.67 rounded); the dragged price (break-even
  at $14); growing nothing loses $14; the dragged price against the $14 band (shut down below $10); $12 (keep growing,
  lose about $7.50); amusement parks in winter; the $10,000 loss with $15,000 fixed cost.
- **Where students go wrong, and what to say:**
  - Drawing the rectangle down to ATC's lowest point instead of ATC at the chosen output: the height is P − ATC at Q
    (`loss-guess`'s $12).
  - Shutting down whenever there is a loss: the fixed cost is owed anyway, so compare the price with AVC, not ATC.
  - Mixing up the two prices: break-even is the bottom of ATC; shut-down is the bottom of AVC, which is lower.
  - Drawing the supply curve as all of MC: below the shut-down price output is zero.
  - Thinking shutting down means leaving the industry: shutting down is short run (fixed cost still owed); exit is long
    run (fixed cost gone).
- **Background:**
  - The loss rectangle at $10 is exactly $14 = FC: at the shut-down price the farm's revenue just covers variable cost,
    so its loss is its fixed cost. Above $10 the loss is smaller than FC; that is the whole rule.
  - The violet band in `shutdown-drag` is the area between AVC and ATC up to Q: AFC × Q = FC, always $14, whatever Q.
  - Values between table rows (B's loss of about $7.49 at 3.5 bushels) come from the smooth curves; at whole bushels the
    farm loses $8 at 3 or at 4 bushels, still less than $14.
  - The corn farmer who cut his cotton crop when ethanol raised corn prices: he moved up his supply curve (his MC), and
    his costs rose with it as fertilizer and fuel got dearer.
  - Teacher material from the module: the lobster-shack question (summer-only opening: P covers AVC only in summer);
    the $20 graph's items (TR $1,000, TC $750, profit $250).
  - The section review problem's second part: with a fixed cost of $6,000, a $10,000 loss means revenue falls $4,000
    short of variable cost: shut down now (lose $6,000) and exit.

### 3.11 Summary (`src/summary.js`)

- **key:** `\text{Profit} = (\mathrm{P} - \mathrm{ATC}) \times Q` (P pink, ATC teal); second line: break-even =
  min ATC, shut-down = min AVC (ATC teal, AVC lavender).
- **keep:** (1) "Profit is the rectangle (P − ATC) × Q." (2) "Below the lowest ATC the farm loses money; below the lowest
  AVC it shuts down." (3) "Short-run supply is MC above the lowest AVC."
- **hero:** the firm panel: MC, ATC, AVC draw; the price line at $18 with the profit rectangle; it slides to $12 (the
  rectangle flips to a loss inside the violet band), then to $10 (they match), and the gold supply curve traces (about
  2.8 s).
- **parts:** "Profit as a rectangle" `at-18` (still `rect-formula`); "Loss as a rectangle" `at-10` (still `loss-rect`);
  "Break-even price" `drag-profit` (still `break-even`); "What shutting down costs" `below-14` (still `close-guess`);
  "Shut-down price" `avc-curve` (still `resolve`); "Supply and the long run" `supply-guess` (still `two-prices`); "Your
  turn" `your-turn` (still `your-turn-why`).
- **guesses:** `hook-guess` (see `resolve`), `total-guess`, `loss-guess`, `close-guess`, `supply-guess`, `your-turn` (see
  `your-turn-why`).

### 3.12 Already taught, and first uses (lesson 8)

Assumed: lessons 1–6 (part 1 §2.8) and lesson 7 (P = MR = D, P = MC, P vs ATC, the farm's ATC and C, "breaks even",
perfectly elastic). Shown and explained once here: sunk cost (`sunk`; an AP Unit 1 idea the book calls studied before).
Fixed and variable cost, AVC and AFC are lesson 4's; free entry is lesson 6's.

---

## 4. Lesson 9: `micro-03-9-long-run-outcomes-in-perfect-competition`, *Long-Run Outcomes in Perfect Competition*

**Folder** `lessons/micro-03-9-long-run-outcomes-in-perfect-competition/`; **page title** "Long-Run Outcomes in Perfect
Competition"; **quote** part 1 §5 (Marshall; its ask and answer use the farms at $18 and the long-run price $14 = 56 ÷
4, consistent with §1.1). 1 + 29 beats, about 21 minutes. The unit's last lesson: its teaser points to the next unit.

### 4.1 From the course book

- **The opening question: why does a rise in the demand for organic tomatoes raise the price a lot at first but much
  less in the long run?** (brief lines 24–25). Used as the HOOK (`demand-up`, `hook-guess`), resolved in `resolve`.
- **Short run: the number of firms is fixed; long run: firms can enter or exit** (brief lines 31–37, 313–317). Used in
  `run-lengths`.
- **Industry supply adds up, at each price, what every firm supplies; 100 farms with this farm's costs; none
  produce below $10; 4 bushels each at $14, 5 at $18; 100 × 5 = 500 bushels at $18** (brief lines 36–42, 115–122, the
  figure's caption at 124–136). Used in `one-farm-supply`, `hundred-guess`, `industry-supply`.
- **Demand D crosses S at $18 and 500 bushels: a short-run market equilibrium** (brief lines 120–136, 189–192, 307–311).
  Used in `market-eq`.
- **At $18 existing farms make a profit; potential farms with the same costs enter; S shifts right; the price falls;
  each existing farm grows less, the industry more** (brief lines 195–206, 275–280, 323–335). Used in `firm-profit`,
  `entry-guess`, `shift-guess`, `stop-guess`, `stepper`, `firm-shrinks`.
- **The stages: 167 farms, $16, 4.5 bushels each, 167 × 4.5 = 750 (rounded); 250 farms, $14, 1,000 bushels, zero
  profit, no entry or exit: a long-run market equilibrium** (brief lines 329–348, the figure at 210–299). Used in
  `stepper`, `lr-eq`. Market numbers measured as part 1's item 12 rules (§4.3).
- **From long-run equilibrium at $14, demand rises: the price jumps to $18 along S, each farm moves from X to Y; new
  farms enter, S shifts right, the price returns to $14 at Z; each farm back at the bottom of ATC; all the extra output
  comes from new farms; the line joining the two long-run points is LRS, flat at
  $14 (perfectly elastic)** (brief lines 349–366, 479–493, the figure at 370–477). Used in `back-to-hook` … `lrs`,
  `resolve`.
- **Constant, increasing and decreasing costs across the industry: farming and bakeries (flat), beachfront hotels
  (rising), electric cars and their batteries (falling)** (brief lines 507–524). Used in `cost-slopes`.
- **Long-run supply is always flatter, more elastic, than short-run supply, because of entry and exit** (brief lines
  525–531, the figure's caption at 535–550). Used in `flatter`.
- **Three conclusions: every firm's MC is the same; zero profit with each firm at minimum ATC, so the industry's total
  cost is minimized; the outcome is efficient** (brief lines 580–602). Used in `same-mc`, `min-atc`, `efficient`.
- **Wine grapes: demand for wine rose, grape prices rose about 50% and growers profited; growers expanded and entered,
  production nearly doubled; prices fell, then some growers left** (brief lines 604–636). Used in `grapes`.
- **The module's review question about the egg industry**: in long-run equilibrium, with flat (perfectly elastic) long-run
  supply curve, health worries cut demand; show the short run and how long-run equilibrium returns (brief lines
  658–663). Used as the YOUR TURN, as a pick plus a drawn answer.
- **Left out, to the guide:** the review question on events that cause entry or exit (brief lines 646–656) and the
  multiple-choice items (brief lines 665–706) as teacher material; the note that the market figures are rescaled (brief
  lines 323–325).

### 4.2 Arc

- **Hook** (`demand-up`, `hook-guess`, held): more shoppers want organic tomatoes; the price jumps at first. A few years
  on, what happens to it? (falls back; stays high; keeps climbing). **Resolved** in `resolve` (beat 20): it falls back to
  $14, because new farms enter; all 750 extra bushels come from new farms.
- **Confession:** none. Nothing earlier is taken back: each farm still can't move the price; entry moves it.
- **Your turn** (`your-turn`, beat 27): the egg industry after demand falls. Right: the price ends **back at its old
  level** (the flat long-run supply curve). **Tempting wrong answer: "lower than before, for good"**, because demand fell.
  Explained in `your-turn-why` (beat 28): the price does dip at first, but farms lose money, some exit, and supply shifts
  left until the price is back at the lowest ATC.
- **Takeaway** (beat 29); **teaser** (beat 30), one line, to the next unit: imperfect competition, starting with
  monopoly. No lesson date.

### 4.3 Numbers

**One farm** (§1.1): output Q = (P + 2) ÷ 4 for P ≥ $10, 0 below.

**Industry supply with n identical farms** (`MICRO.industrySupply(S, n)`): Q_industry = n × (P + 2) ÷ 4 for P ≥ $10.

| Farms n | at $10 | at $14 | at $16 | at $18 | at $24 |
| --- | --- | --- | --- | --- | --- |
| 100 (S₁) | 300 | 400 | 450 | 500 | 650 |
| 167 (S₂) | 501 | 668 | 751.5 | 835 | 1,085.5 |
| 250 (S₃) | 750 | 1,000 | 1,125 | 1,250 | 1,625 |

**Market demand D₁** (§6 item N6: part 1's item 12, measured): the book's three equilibria (500, $18), (750, $16),
(1,000, $14) (brief lines 118–119, 329–339) lie on one line: slope (14 − 18) ÷ (1000 − 500) = −0.008 and (16 − 18) ÷
(750 − 500) = −0.008 ✓. So **D₁: P = 22 − 0.008·Q**, i.e. Q = 125·(22 − P).

| Farms | Equilibrium (solve 125·(22 − P) = n·(P + 2)/4, i.e. P = (11000 − 2n)/(500 + n)) | Shown on screen |
| --- | --- | --- |
| 100 | P = 10800/600 = $18.00, Q = 500 ✓ | $18, 500 bushels; each farm 5 bushels, profit $18.00 |
| 167 | P = 10666/667 = $15.991, Q = 751.1 | $16, "about 750" bushels (the book: 167 × 4.5 = 750, rounded); each farm 4.5 bushels, profit about $8.49 (§1.1) |
| 250 | P = 10500/750 = $14.00, Q = 1,000 ✓ | $14, 1,000 bushels; each farm 4 bushels, profit $0 (break-even) |

The stepper locks the price to the book's stage prices ($18, $16, $14), places the market dot at (n·(P + 2)/4, P) on S
(751.5 at 167 farms: 1.5 bushels, 0.0075 world units, from where D₁ crosses $16) and shows the market quantity as
"500", "≈ 750", "1,000" (P4-D6).

**The demand increase** (`back-to-hook` … `resolve`; §6 item N6). The book's figure has no quantities (Q_X, Q_Y, Q_Z
only). We continue from the 250-farm long-run equilibrium: X_mkt = (1,000, $14). Demand shifts right in parallel to
**D₂: P = 28 − 0.008·Q**, chosen so that S₃ (250 farms) meets it at the book's $18: S₃ at $18 is 1,250, and D₂(1,250) =
28 − 10 = 18 ✓ → Y_mkt = (1,250, $18), each farm 5 bushels (Y). Entry until $14: D₂ at $14 is Q = 14/0.008 = 1,750 →
Z_mkt = (1,750, $14), each farm 4 bushels (Z): 1,750 ÷ 4 = 437.5 farms, never shown on screen (S₄ =
`industrySupply(S, 437.5)`). Increase from X to Z: 1,750 − 1,000 = 750 bushels, all from new farms (each old farm is back
at 4) ✓; from X to Y: +250, from existing farms growing 1 bushel more each (250 × 1) ✓.

**Firm at each stage**: $18 → 5 bushels, profit (18 − 14.40) × 5 = $18; $16 → 4.5, about (16 − 14.11) × 4.5 = $8.49;
$14 → 4, $0.

**Wine grapes** (brief lines 605–636; real data, quoted as rounded facts): wine drinking per person up 59% from 1993 to
2006; red wine grape prices up about 50% from 1993 to 2000; red wine grape production almost doubled from 1994 to 2002;
prices fell 17% in 2002; by 2004 grape production was 20% below 2002. On screen only: "prices up about 50%", "output
nearly doubled", "prices fell".

### 4.4 Colors

| Quantity | Color |
| --- | --- |
| the shared price line (P = MR = D on the firm panel); the farm's profit rectangle is white (part 1 §2.3) | pink |
| industry supply curves S₁, S₂, S₃ and the farm's MC; the farm's supply curve in `one-farm-supply` | gold (part 1 D14) |
| the long-run industry supply curve LRS | gold, dashed (P4-D7) |
| market demand D₁, D₂ | white (part 1 D14) |
| ATC | teal |
| farms, bushels, point names (E₁, E₂, E₃, X_mkt, Y_mkt, Z_mkt on the market; E, C, X, Y, Z on the farm), sketches | white |
| picks; the yellow price line in `stop-guess` | yellow |
| truths (right option frames, the blue line at $14 in `stop-guess`, "falls back" in `resolve`, "back at its old price") | blue |
| axes, ticks, notes, counters, the stepper's keys (key style, gray outline) | gray |

### 4.5 World

`MICRO.firmMarket` for `industry-supply` … `lrs` and `flatter` (market side (−12.4, 0)–(−2.4, 6) on wide stages, stacked
(0, 7.6)–(10, 13.6) on upright phones; firm (0, 0)–(10, 6)).

| Panel | Windows | Titles | Data → world (inside the panel's box) |
| --- | --- | --- | --- |
| market | 0–2,000 bushels, ticks every 250, numbers every 500; $0–$24, ticks and numbers every 2 | "Industry output (bushels)", "Price per bushel ($)" | x = Q/200, y = P/4: E₁ (2.5, 4.5), E₂ (3.758, 4.0), E₃ = X_mkt (5, 3.5), Y_mkt (6.25, 4.5), Z_mkt (8.75, 3.5); S₁ from (1.5, 2.5) to (3.25, 6); D₁ from (0, 5.5) to (10, 1.5); D₂ from (2.5, 6) to (10, 3) |
| firm | §1.2 | §1.2 | §1.2 |

`demand-up`, `hook-guess`, `run-lengths` (sketches), `cost-slopes` (three small unnumbered glyph graphs), `same-mc` …
`efficient` (the firm panel alone), `grapes` (sketch), `your-turn-why` (one unnumbered schematic market axes at (0, 0)–(10,
6): quantity and price with no tick numbers, titles "Quantity of eggs" and "Price per dozen ($)"). In that axes' own
units (0–10 and 0–6, plotted one to one): LRS dashed at P = 3, labeled "lowest ATC"; S = `MICRO.line([[2, 1], [8, 5]])`
(P = 2q/3 − 1/3) and D = `MICRO.line([[1, 5], [9, 1]])` (P = 5.5 − q/2) cross at (5, 3), on LRS ✓ (10/3 − 1/3 = 3;
5.5 − 2.5 = 3). Demand falls: D moves 2 left to `[[−1, 5], [7, 1]]` (P = 4.5 − q/2), crossing S at q = 29/7 ≈ 4.14,
P = 17/7 ≈ 2.43, below LRS ✓. Exit: S moves 2 left to `[[0, 1], [6, 5]]` (P = 2q/3 + 1), crossing the new D at (3, 3),
back on LRS ✓ (2 + 1 = 3; 4.5 − 1.5 = 3). `numbers.test.mjs` pins the three crossings through `MICRO.meet`.

### 4.6 Habits

- **(a) Need → idea → do:** the long-run equilibrium: need (`firm-profit`: farms profit at $18; will it last?) → idea
  posed as a question (`entry-guess`, `shift-guess`, `stop-guess`) → do (`stepper`, `lr-eq`). 3 extra beats (the limit).
- **(b) Tint list:** `S`, `S₁`–`S₃`, `MC`, `LRS` gold; `D` (market) white, written "demand D"; `P` pink; `ATC` teal. At
  most 3 per caption.
- **(c) Moving equations:**
  - `industry-supply`: `Q_{\text{industry}} = 100 \times q` → `500 = 100 \times 5`.
  - `lr-eq`: `\mathrm{P} = \mathrm{MC}` → `\mathrm{P} = \mathrm{MC} = \text{lowest } \mathrm{ATC}`, then `\$14` under
    each.
- **(d) Move it and watch:**
  - `stepper` (claim: entry continues as long as there is profit, and every stage moves the price toward the lowest
    ATC; it stops exactly where P = lowest ATC): the learner steps the number of farms (100 → 167 → 250) and watches S
    shift, the price fall and the farm's profit rectangle shrink to a line. The two-button stepper is part 1's ruled item
    13 (R3).
  - `entry-again` (watch; the same claim after a demand increase): S shifts until the price is back at $14.

### 4.7 Beats

**2 · `demand-up`** · scene · HOOK
- Source: brief lines 24–25.
- Screen: our sketch: a grocery shelf of tomato crates with a pink price tag "$14"; more shopper outlines arrive; the tag
  jumps to "$18".
- Learn: "More shoppers start wanting organic tomatoes. When demand jumps like this, the price jumps at first: from $14
  to $18."
- Teach: "Watch demand and the price jump."

**3 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: the same.
- Screen: the sketch with a gray "a few years later?" tag; `W.options`.
- Do: `W.options` `back` "It falls back toward where it was", `stays` "It stays high", `higher` "It keeps climbing".
  Saved in `ctx.store.hook`.
- Learn: "Now give the tomato business a few years. What happens to that higher price?"
- Teach: "Tap one of the three boxes below."
- After (any): "Saved. We'll watch the market adjust, and check your guess at the end."
- Ask: "After demand rises, what happens to the price over the following years?" / Answer: "Held until `resolve`: it
  falls back to $14 as new farms enter."

**4 · `run-lengths`** · scene
- Source: brief lines 31–37, 313–317.
- Screen: two white chips: "short run: the farms are fixed" (a row of 5 farm outlines, locked) and "long run: farms can
  enter or leave" (outlines fade in and out).
- Learn: "Two time frames. In the short run, the set of farms can't change. In the long run, new farms can start up and
  old ones can leave."
- Teach: "Compare the short run with the long run."

**5 · `one-farm-supply`** · scene (recall)
- Source: brief lines 115–118 (the previous lesson's supply figure, reprinted at brief lines 53–113).
- Screen: the firm panel draws with gold MC, teal ATC, A and C; the gold supply curve (MC from A up, plus the price axis
  below $10) thickens; white dots at (4, $14) and (5, $18).
- Learn: "Recall one farm's supply curve: nothing below $10, then up its MC: 4 bushels at $14, 5 at $18."
- Teach: "Read one farm's output at $14 and $18."

**6 · `hundred-guess`** · guess
- Source: brief lines 39–42, 118–119.
- Screen: a gray "× 100 farms" tag beside the dot at $18.
- Do: `W.options` `q500` "500 bushels", `q5` "5 bushels", `q1800` "1,800 bushels".
- Check: right `q500`; wrong `q1800`.
- Learn: "Now 100 farms, each with exactly these costs. At $18 a bushel, how many bushels do they grow in all?"
- Teach: "Tap one of the three boxes below."
- After (`q500`): "Right: each farm grows 5 bushels at $18, so 100 farms grow 100 × 5 = 500."
- After (`q5`): "5 bushels is one farm's crop. All 100 farms grow 5 each: 500 bushels."
- After (`q1800`): "$18 is the price, not a number of bushels. Each farm grows 5, so 100 farms grow 500."
- Ask: "How many bushels do 100 identical farms grow at $18?" / Answer: "500: 100 farms × 5 bushels each."

**7 · `industry-supply`** · reveal
- Source: brief lines 36–38, 115–122, 124–136.
- Screen: `MICRO.firmMarket`'s market panel draws; for $10, $14, $18 a copy of the farm's dot flies to the market at
  (300, $10), (400, $14), (500, $18); the gold S₁ draws through them from $10 up (`market.curve({ param:
  MICRO.industrySupply(S, 100).param, … })`); the TMT of §4.6 (c) `industry-supply`.
- Learn: "Add up the 100 farms at each price: 300 bushels at $10, 400 at $14, 500 at $18. That's the short-run industry
  supply curve S."
- Teach: "Watch 100 farms add up to one curve."

**8 · `market-eq`** · reveal
- Source: brief lines 120–136, 189–192, 307–311.
- Screen: the white market demand D₁ draws; E₁ at (500, $18) gets its name; a gray dashed line to the dollar axis.
- Learn: "Market demand D crosses S at 500 bushels and $18. That's a short-run market equilibrium: supply meets demand
  with the farms fixed."
- Teach: "Find where demand meets supply, E₁."

**9 · `firm-profit`** · scene (need)
- Source: brief lines 275–277, 326–328.
- Screen: the shared pink price line at $18 runs across both panels (`fm.priceLine({ p: 18 })`); on the firm panel E
  lights and the profit rectangle draws ("profit $18.00").
- Learn: "At $18 each of the 100 farms grows 5 bushels and makes $18 of profit: the rectangle from last lesson. Will
  that last?"
- Teach: "See each farm's profit at $18."

**10 · `entry-guess`** · guess (idea)
- Source: brief lines 195–202.
- Screen: small farm outlines wait at the stage edge in gray; `W.options`.
- Do: `W.options` `enter` "New farms start growing tomatoes", `keep` "Nothing: the 100 farms keep it", `leave` "Some farms
  leave".
- Check: right `enter`; wrong `keep`.
- Learn: "Farmers elsewhere see that profit, and starting a tomato farm is easy. What happens next?"
- Teach: "Tap one of the three boxes below."
- After (`enter`): "Right: free entry. Farmers with the same costs join the industry while there's a profit to be made."
- After (`keep`): "Nothing stops newcomers: land, seed and know-how are easy to get. While profit lasts, new farms come
  in."
- After (`leave`): "Farms leave when they lose money. These farms profit, so the pull goes the other way: new farms come
  in."
- Ask: "What happens when existing farms earn a profit and entry is free?" / Answer: "New farms with the same costs
  enter."

**11 · `shift-guess`** · guess
- Source: brief lines 203–206.
- Screen: the gray outlines turn white and move in; `W.options`.
- Do: `W.options` `right` "S shifts right: more at each price", `left` "S shifts left: less at each price", `none` "S
  stays put; only the price moves".
- Check: right `right`; wrong `none`.
- Learn: "New farms join the industry. What happens to the industry supply curve S?"
- Teach: "Tap one of the three boxes below."
- After (`right`): "Right: more farms grow more bushels at every price, so S shifts right."
- After (`left`): "More farms means more bushels at each price, not fewer: S shifts right."
- After (`none`): "S is drawn for a fixed number of farms. With more farms, each price brings more bushels: S shifts
  right."
- Ask: "How does entry move the short-run industry supply curve?" / Answer: "Right: more is supplied at every price."

**12 · `stop-guess`** · guess (drag)
- Source: brief lines 199–204, 336–348.
- Screen: the shared price line in guess mode (`fm.priceLine({ guess: true, p: 18, range: [8, 22], snap: 0.25 })`),
  yellow across both panels; the handle on the firm panel's dollar axis.
- Do: drag the yellow handle and let go. Judged by `pl.reveal(14, { tol: 0.5 })`: a blue line at $14 across both panels.
- Check: right `h.drag([0, 4.5], [0, 3.5])`; wrong `h.drag([0, 4.5], [0, 2.5])` ($10).
- Learn: "As farms keep entering, the price keeps falling. Drag the yellow line to the price where you think entry
  stops."
- Teach: "Drag the yellow line to where entry stops."
- After (right): "Right: entry stops at $14, the bottom of ATC. There profit is zero, so newcomers have nothing to gain."
- After (wrong, P within $9.50–$10.50): "$10 is the shut-down price: farms there lose $14 each and would leave. Entry
  stops sooner, at $14."
- After (wrong, other): "Entry goes on while there's profit, so the price falls until profit is zero: $14, the bottom of
  ATC."
- Ask: "At what price does entry stop?" / Answer: "$14, the farm's lowest ATC: profit is zero there."

**13 · `stepper`** · explore (habit d; part 1 item 13)
- Source: brief lines 323–348, the figure at 210–299.
- Screen: the price line back to pink at $18; two key-style buttons below the figure, "Fewer farms" (`[data-step="-1"]`,
  disabled at 100) and "More farms" (`[data-step="1"]`, disabled at 250); `CH10.readout` "farms", "price", "industry",
  "each farm" (bushels), "profit". Each press runs one stage change (about 1.6 s): S morphs to the new farm count
  (`curve.morphTo`, its label becomes S₁, S₂ or S₃), the price line moves to the stage price on both panels
  (`pl.toP`), the market dot slides along D₁ to E₁, E₂ or E₃, the farm's output marker and profit rectangle follow.
- Do: press the buttons. Done: both stages reached at least once (167 and 250 farms). Gray counter "167 farms ○
  250 farms ○".
- Learn: "Tap More farms and watch the market and one farm together. Go from 100 farms to 250."
- Teach: "Tap the More farms button."
- After (done): "At 167 farms the price is $16 and profit shrinks to about $8.50. At 250 it's $14: zero profit, so entry
  stops."
- Rebuild: restore the stage from `ctx.store` instantly; buttons stay live (they never lock Continue once done).

**14 · `lr-eq`** · reveal
- Source: brief lines 297–299, 340–348.
- Screen: E₃ on the market and C on the farm flash; the profit rectangle is a white line labeled "break-even"; the TMT
  of §4.6 (c) `lr-eq`.
- Learn: "No farm now wants to enter or leave, and supply meets demand. That's a long-run market equilibrium: P = MC =
  lowest ATC."
- Teach: "Name the resting point: long-run equilibrium."

**15 · `firm-shrinks`** · scene
- Source: brief lines 203–206, 332–335.
- Screen: the farm's output marker shows the path 5 → 4.5 → 4 in gray ghosts; the market dot's path 500 → ≈750 → 1,000.
- Learn: "Each farm now grows 4 bushels, not 5, yet the industry grows 1,000, not 500: 250 farms × 4. More farms, each a
  bit smaller."
- Teach: "Compare one farm's output with the industry's."

**16 · `back-to-hook`** · scene
- Source: brief lines 349–356.
- Screen: E₃ is renamed X_mkt, C on the farm is renamed X; gray note "250 farms".
- Learn: "Now the opening question. The market rests at $14 with 250 farms, each at the bottom of its ATC. Then demand
  for tomatoes jumps."
- Teach: "Start from rest at $14."

**17 · `demand-shift`** · reveal
- Source: brief lines 357–362.
- Screen: D₁ morphs to D₂ (`curve.morphTo`, label D₂; D₁ stays as a gray ghost); the price line rises to $18 along S₃;
  Y_mkt at (1,250, $18) named; on the farm the output moves to 5 bushels (Y) and the profit rectangle returns ($18.00).
- Learn: "Demand shifts right. With no time for new farms, the price climbs along S to $18, and each farm grows 5
  bushels at a profit again."
- Teach: "Watch demand shift and the price jump."

**18 · `entry-again`** · reveal (watch; habit d)
- Source: brief lines 363–366, 479–488.
- Screen: S₃ morphs right (through `industrySupply(S, 437.5)`; label S₄); the price falls back to $14; Z_mkt at (1,750,
  $14) named; the farm slides from Y back to 4 bushels, Z; the rectangle shrinks to "break-even".
- Learn: "That profit draws new farms in. S shifts right until the price is back to $14. Each farm returns to 4 bushels
  and zero profit."
- Teach: "Watch supply shift until profit is gone."

**19 · `lrs`** · reveal
- Source: brief lines 474–477, 489–493.
- Screen: a gold dashed line through X_mkt and Z_mkt across the market panel, labeled "LRS".
- Learn: "Join X and Z: a flat line at $14. Given time to enter, farms supply any amount at $14. That's the long-run
  industry supply curve, LRS."
- Teach: "Join the two long-run points."

**20 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: brief lines 24–25, 484–488.
- Screen: the `hook-guess` boxes return with the saved pick; "It falls back toward where it was" framed blue (✓ if it was
  the pick); a white brace on the market's quantity axis from 1,000 to 1,750 labeled "+750: all from new farms".
- Learn: "So the price leaps to $18 at first, but new farms bring it back to $14. The 750 extra bushels all come from new
  farms."
- Teach: "Compare your guess with the blue answer."

**21 · `flatter`** · scene
- Source: brief lines 525–531, 535–550.
- Screen: S₃ (gold) returns beside LRS; a gray note "short run: steep; long run: flatter".
- Learn: "Compare the curves: short-run S is steep, long-run LRS flat. Long-run supply is always flatter, more elastic,
  because farms can come and go."
- Teach: "Compare short-run and long-run supply."

**22 · `cost-slopes`** · scene
- Source: brief lines 507–524.
- Screen: the panels fade; three small unnumbered glyph graphs in a row, each a dashed gold LRS: flat "farms, bakeries",
  rising "beachfront hotels", falling "electric cars" (§6 item N9).
- Learn: "LRS is flat when inputs are easy to get, as for farms. It rises if an input is scarce, like beachfront land,
  and falls if growth cheapens inputs."
- Teach: "Match each industry to its long-run curve."

**23 · `same-mc`** · scene
- Source: brief lines 585–588.
- Screen: the firm panel at $14 with C; a column of three tiny farm outlines beside it, each tagged gold "MC = $14".
- Learn: "Now what the long run delivers. Every farm faces the same price and grows where P = MC, so every farm's MC is
  the same."
- Teach: "Every farm's MC matches the price."

**24 · `min-atc`** · scene
- Source: brief lines 589–592.
- Screen: C flashes; a gray note "zero profit, bottom of ATC".
- Learn: "With zero profit, each farm sits at the bottom of its ATC. So the industry grows its tomatoes at the lowest
  possible total cost."
- Teach: "Each farm sits at the bottom of ATC."

**25 · `efficient`** · scene (show-and-explain: efficient; P4-D8)
- Source: brief lines 593–602.
- Screen: the market panel at X_mkt; a gray note "every buyer who'll pay $14 gets tomatoes".
- Learn: "And every buyer willing to pay at least the $14 it costs gets tomatoes. No trade that would help both sides is
  missed: the outcome is efficient."
- Teach: "Why is this outcome efficient?"

**26 · `grapes`** · scene
- Source: brief lines 604–636.
- Screen: our sketch: a grape cluster outline; three gray tags in a row: "prices up about 50%", "output nearly doubled",
  "prices fell".
- Learn: "Real markets do this. When wine caught on, grape prices rose about 50% and growers profited. New growers
  came, output nearly doubled, prices fell."
- Teach: "A real market that followed this path."

**27 · `your-turn`** · your turn · YOUR TURN
- Source: the module's review question about the egg industry (brief lines 658–663).
- Screen: a sketch of an egg carton with a gray tag "demand falls"; `W.options`.
- Do: `W.options` `same` "Back at its old price", `lower` "Lower than before, for good", `higher` "Higher than before";
  `markWrong: true`.
- Check: right `same`; wrong `lower`.
- Learn: "Your turn. A competitive egg market rests in long-run equilibrium, flat LRS. Then demand for eggs falls.
  Where does the price settle in the long run?"
- Teach: "Tap one of the three boxes below."
- After (`same`): "Right: the price dips, farms lose money, some leave, and supply shrinks until the price is back at the
  lowest ATC."
- After (`lower`): (✗) "It does fall at first. Next beat: why it doesn't stay down."
- After (`higher`): (✗) "Less demand doesn't push the price up. It dips, then farms leave until it's back where it
  started."
- Ask: "After a fall in demand in a constant-cost competitive industry, where does the long-run price settle?" / Answer:
  "Back at its old level, the lowest ATC: exit shifts supply left until it gets there."

**28 · `your-turn-why`** · reveal
- Source: the same question (the figure it asks students to draw); brief lines 529–531, 577–578.
- Screen: the schematic egg market (§4.5): LRS dashed at "lowest ATC", S and D crossing on it; D shifts left and the price
  dips along S (a gray "loss" tag); S shifts left (`curve.morphTo`) until the crossing is back on LRS; a gray note "fewer
  farms".
- Learn: "Lower is tempting: demand fell and the price does drop. But farms then lose money, some leave, and S shifts left
  until the price is back on LRS."
- Teach: "Watch exit pull the price back up."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items:
  1. "Short run: the farms are fixed; industry supply is their supply curves added up."
  2. "Profit draws farms in and losses push them out, shifting supply until P = lowest ATC."
  3. "Long-run equilibrium: zero economic profit, each firm at the bottom of ATC, P = MC."
  4. "Long-run supply is flatter than short-run, here flat at $14; the outcome is efficient."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**30 · `teaser`** · scene · TEASER
- Screen: the farm grid fades to a single seller outline with a gray "no rivals" tag.
- Learn: "Next unit: imperfect competition, starting with monopoly, a single seller with no new firms to drive its price
  down."
- Teach: "Next unit: Imperfect Competition"

### 4.8 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` from `one-farm-supply` to `flatter`, `same-mc` … `efficient`, and `your-turn-why`; the
market panel sits outside it as lesson 4's totals panel does; `null` for `demand-up`, `hook-guess`, `run-lengths`,
`cost-slopes`, `grapes`, `your-turn`, `takeaway`, `teaser`.

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="back"]` | `[data-opt="stays"]` |
| `hundred-guess` | options | `[data-opt="q500"]` | `[data-opt="q1800"]` |
| `entry-guess` | options | `[data-opt="enter"]` | `[data-opt="keep"]` |
| `shift-guess` | options | `[data-opt="right"]` | `[data-opt="none"]` |
| `stop-guess` | price-line drag | `h.drag([0,4.5],[0,3.5])` | `h.drag([0,4.5],[0,2.5])` |
| `stepper` | explore | `h.tap('[data-step="1"]')` twice; after each, `h.problem` unless the counter advanced | none |
| `your-turn` | options (`markWrong`) | `[data-opt="same"]` | `[data-opt="lower"]` |

Tests beyond the standard ones: `numbers.test.mjs` pins D₁ through the three book points, S₁/S₂/S₃ at $10, $14, $18,
the equilibria (P = 18 and 14 exactly; 15.991 at 167 farms), D₂ and Y_mkt, Z_mkt, the 437.5-farm S₄, and the egg
schematic's crossings; `lesson.test.mjs` pins `your-turn-why`'s text and the `lower` after-caption, the stepper's three
stage readouts ("500", "≈ 750", "1,000"; $18, $16, $14), and that `stop-guess` judges $14 ± 0.5 right and $10 wrong with
the "shut-down price" caption.

### 4.9 Names given on screen

| Name | Where |
| --- | --- |
| short run (number of farms fixed), long run (farms enter or leave) | 9 `run-lengths` |
| short-run industry supply curve S | 9 `industry-supply` |
| short-run market equilibrium | 9 `market-eq` |
| long-run market equilibrium | 9 `lr-eq` |
| long-run industry supply curve, LRS | 9 `lrs` |
| more elastic (flatter) | 9 `flatter` |
| efficient | 9 `efficient` |

### 4.10 Teacher's guide

- **Big idea** (about 21 minutes): with a fixed number of farms, industry supply is the farms' supply curves added up,
  and the market price can sit above or below the lowest ATC. Given time, profit draws new farms in and losses push
  farms out, shifting supply until the price equals the lowest ATC: zero economic profit, each farm at the bottom of its
  ATC. So a rise in demand raises the price only for a while; the long-run supply curve is flat at $14 here, and the
  long-run outcome is lowest-cost and efficient.
- **Concepts and the beats that teach them:**
  - Short versus long run; adding up supply; short-run equilibrium: `run-lengths`, `one-farm-supply`, `hundred-guess`,
    `industry-supply`, `market-eq`.
  - Entry and the long-run equilibrium: `firm-profit`, `entry-guess`, `shift-guess`, `stop-guess`, `stepper`, `lr-eq`,
    `firm-shrinks`.
  - A demand increase, short run and long run; LRS: `back-to-hook`, `demand-shift`, `entry-again`, `lrs`, `resolve`,
    `flatter`, `cost-slopes`.
  - Efficiency: `same-mc`, `min-atc`, `efficient`, `grapes`.
  - Practice: `your-turn`, `your-turn-why`.
- **Examples:** 100 farms → 500 bushels at $18; entry to 167 farms ($16, about 750 bushels) and 250 farms ($14, 1,000
  bushels); demand up: $14 → $18 → $14 with output 1,000 → 1,250 → 1,750; wine grapes; eggs.
- **Where students go wrong, and what to say:**
  - Shifting demand when firms enter: entry shifts supply; demand moved only if buyers' wants changed.
  - Thinking existing firms grow when the industry grows: each existing farm ends up back at the bottom of its ATC;
    the extra output comes from new farms.
  - Expecting economic profit to persist in perfect competition: with free entry it is competed away; accounting
    profit can stay positive (zero economic profit is a normal profit).
  - Drawing the long-run supply curve steeper than short-run supply: it is always flatter.
  - Confusing "a lower price after demand falls" with the long run: in a constant-cost industry the price returns to the
    lowest ATC (the your turn).
- **Background:**
  - The book's 167-farm stage gives 167 × 4.5 = 751.5 bushels, "750, rounded"; solving supply against demand exactly
    gives $15.99. The lesson shows $16 and "about 750".
  - The demand-increase scene uses our D₂ (P = 28 − 0.008Q) because the book's figure gives no quantities; it needs
    437.5 farms at Z, so the lesson never shows the count.
  - The module's review question on entry and exit (teacher material): a cheaper technology that lowers fixed cost or a
    lasting rise in demand → entry; a lasting rise in wages or in a key input's price → exit; entry or exit stops when
    profit is back to zero.
  - Increasing-cost industries (a scarce input such as beachfront land) have a rising LRS; decreasing-cost industries
    (inputs that get cheaper as the industry grows, like batteries for electric cars) a falling one. Either way it is
    flatter than short-run supply.
  - This is the end of the unit. Monopoly, next, is the other end of the market-structure range: one seller and no entry,
    so profit can last.

### 4.11 Summary (`src/summary.js`)

- **key:** `\mathrm{P} = \mathrm{MC} = \text{lowest } \mathrm{ATC}` (P pink, MC gold, ATC teal) "in the long run";
  second line: "zero economic profit".
- **keep:** (1) "Industry supply adds up the firms' supply curves." (2) "Profit brings entry, losses bring exit, until P =
  lowest ATC." (3) "Long-run supply is flatter, here flat; the result is efficient."
- **hero:** the firm-and-market pair: S₁ at $18 with the farm's profit rectangle; S shifts right twice; the price line
  falls to $14 and the rectangle closes to a line; the dashed LRS draws (about 2.8 s).
- **parts:** "Adding up the farms" `run-lengths` (still `market-eq`); "Entry" `firm-profit` (still `stepper`); "Long-run
  equilibrium" `lr-eq` (still `firm-shrinks`); "When demand rises" `back-to-hook` (still `resolve`); "Long-run supply"
  `flatter` (still `cost-slopes`); "What the long run delivers" `same-mc` (still `grapes`); "Your turn" `your-turn`
  (still `your-turn-why`).
- **guesses:** `hook-guess` (see `resolve`), `hundred-guess`, `entry-guess`, `shift-guess`, `stop-guess`
  (`opts: { right: '$14', tried: 'elsewhere' }`), `your-turn` (see `your-turn-why`).

### 4.12 Already taught, and first uses (lesson 9)

Assumed: lessons 1–8, in particular normal profit (1), free entry (6), the market demand and supply curves and the market
price where they meet, perfectly elastic (7), the farm's short-run supply curve, break-even and shut-down prices,
entry and exit (8). Shown and explained once here: "more elastic" as "flatter: quantity responds more to price"
(`flatter`), and "efficient" (`efficient`), an AP Unit 2 idea.

---

## 5. Kit additions needed

Everything else these lessons draw is in part 1 §4 under its own name: `MICRO.costs` (table form), `S.qAtPrice`,
`S.breakEven`, `S.shutDown`, `S.profit`, `MICRO.axes` (`curve`, `dots`, `point`, `brace`, `spot`), `MICRO.table`
(`marginal`, `dropArrow`, `pager`), `MICRO.cursor` (guess mode), `MICRO.priceLine` (static, drag, guess, `optimum`,
`mark`), `MICRO.profitRect`, `MICRO.firmMarket` (with `priceLine`), `MICRO.line`, `MICRO.meet`,
`MICRO.industrySupply(S, n).param`, `curve.morphTo`. The additions below are small; each comes with its Node or browser
test, added to part 1 §4.2 / §4.11's tables by the kit lane.

| # | Addition | Exact interface | Used by | Test |
| --- | --- | --- | --- | --- |
| K1 | Live numbers in guides and braces | `ax.vline(q, opts)` and `ax.hline(c, opts)` accept a function for `q` / `c` (re-read every frame, like function points); `ax.brace(q, cLow, cHigh, { label })` accepts a function for `q`, and `label` may be a function returning KaTeX text (re-written when it changes) | 7 `price-drag`; 8 `drag-profit`, `shutdown-drag` (output marker); 9 `stepper` | browser: a vline bound to `() => S.qAtPrice(pl.p())` sits at the screen x of Q = 4 after `pl.setP(14)`; a brace label function's text updates after `setP` |
| K2 | MC's rising branch without the shut-down clamp | `S.qRising(p)` → the q on the rising branch of the drawn MC curve (from `S.min('mc').q` to the end of the curve) where MC = p; `NaN` when p is below `S.min('mc').value` or above the curve's top. `S.qAtPrice(p)` is then `p < S.shutDown().value ? 0 : S.qRising(p)` | 8 `shutdown-drag` (the loss from growing below $10) | Node: tomato `qRising(6)` = 1.5, `qRising(8)` = 2.5, `qRising(10)` = 3, `qRising(18)` = 5 (1e-6), `qRising(5)` NaN; `qAtPrice(8)` = 0 |
| K3 | A live area between two curves (one lesson; the kit owner may make it lesson-local instead) | `MICRO.band(ax, { q: () => number, low: (q) => number, high: (q) => number, color = '#8C93F5', opacity = 0.15, outline = 1.5, label = null, value = null })` → `{ show({ runTime = 0.8 }), hide(), area()` (= (high − low)·q)`, mobs }`: a rectangle from quantity 0 to q between `low(q)` and `high(q)`, redrawn every frame; label (KaTeX) centered, with `value()` under it formatted by `MICRO.fmt`. Never green or red | 8 `shutdown-drag`, `exactly-10`, `resolve` (the $14 fixed-cost band between AVC and ATC) | Node: tomato band with low AVC, high ATC: `area()` = 14 at q = 2.5, 3, 4.5 (1e-9) |
| K4 | Renaming a curve as it morphs | `curve.morphTo(src, { runTime = 1.2, label })`: when `label` is given, the old label cross-fades to the new one during the morph | 9 `stepper` (S₁ → S₂ → S₃), `demand-shift` (D₁ → D₂), `entry-again` | browser: after `finish()`, the label text is the new one |
| K5 | Axes with no tick numbers | `qTicks: []` / `cTicks: []` (empty arrays) draw the axis line and title only: no ticks, no numbers, no "0" | 7 `market-d` (quantity), 9 `cost-slopes`, `your-turn-why` (both axes) | browser: no tick mobs; titles present |
| K6 | Guess mode on a shared price line | (clarification, no new name) `firmMarket.priceLine({ guess: true, … })` draws the yellow line across both panels, its handle on the firm panel's dollar axis (world x = 0, the firm box's left edge), and `reveal` draws the blue line across both | 9 `stop-guess` | browser: `h.drag([0, 4.5], [0, 3.5])` sets `draft` = 14 in both layouts |

Lesson-local (one lesson each, in its `src/figures.js`): lesson 7's farm grid, the "$19?" tag, the net-gain chip, the
two-question chips (redrawn in lesson 8's `confess`); lesson 8's tractor, wage tags and amusement park; lesson 9's
stepper (two `KEY`-style buttons `[data-step="-1"]` and `[data-step="1"]` plus the stage table), the grocery shelf, the
three LRS glyphs, the grape cluster and the egg carton.

---

## 6. Not in the book (lessons 7–9)

Each item: lesson, what, and a recommendation for the orchestrator. Items N7 and N8 are part 1's items 12 and 13, already
ruled (R3) and listed again with their numbers.

| # | Lesson | What | Recommendation |
| --- | --- | --- | --- |
| N1 | 7 | **A schematic market panel**: straight demand and supply lines with an unnumbered quantity axis, crossing at $18 (`market-d`, `market-s`, `firm-demand`). The module says the farm takes the market's price but draws no market. | **Keep.** It is the one show-and-explain beat part 1 §2.8 expects for demand, supply and the market price, it carries no invented numbers, and the module's own review item asks whether the market's demand curve is flat. If cut: the hook sketch's "$18" tag stands in, and `firm-demand` loses its contrast. |
| N2 | 7 | **A measured schedule for the your-turn graph**: TC $6, $15, $18, $22, $28, $36, $46, $58 for 0–7 units (§2.3), fitted to the review graph's dots and curves (which have no table). | **Keep.** A measurement of the book's own exercise figure, the same approach as part 1's R1; the screen shows only the book's labels ($7, $9, $15). |
| N3 | 7 | `ask-19` / `ask-17`: asking $19 sells nothing; asking $17 gives up $1 a bushel. | **Keep.** A plain inference from the book's point that a price taker sells all it wants at the market price, posed as a question (allowed: wrong choices for a question the book raises). |
| N4 | 7–9 | Live figures: the draggable price line with the output marker following MC, the per-bushel brace (7), the live profit rectangle (8, 9), the net-gain chip sweeping the bushels (7), the output dot tracing the supply curve (8), the stepped table arrows dropping onto MC (7). | **Keep.** The book's own figures shown in a new way. |
| N5 | 8 | **The loss from growing below $10**, read along MC's rising branch (−$19.31 at $8, −$24.88 at $6), in `shutdown-drag`. The book says only that no output covers variable cost there. | **Keep.** A measurement of the book's curves; it is what makes the shut-down claim something the learner can watch. |
| N6 | 8 | **The fixed-cost band**: the area between AVC and ATC up to Q (always $14) drawn beside the loss rectangle in `shutdown-drag`, `exactly-10`, `resolve`. The book draws the AVC–ATC gap (AFC) and says shutting down costs the fixed cost. | **Keep.** A new picture of the book's own gap; it shows at a glance why the rule is "P vs AVC". If cut: two readouts ("grow" and "shut down") carry the comparison. |
| N7 | 9 | (part 1 item 12, ruled keep) **Market numbers**: D₁: P = 22 − 0.008Q through the book's three equilibria; industry supply n·(P + 2)/4 from the farm's MC; and, for the book's unnumbered demand-increase figure, our **D₂: P = 28 − 0.008Q** with Q_X, Q_Y, Q_Z = 1,000, 1,250, 1,750 (437.5 farms at Z, never shown). | **Keep D₁ and S** (book numbers). **Keep D₂**, flagged: the book's figure has no scale, so these are chosen, not measured. If the orchestrator prefers: hide the market's quantity numbers in `back-to-hook` … `resolve` and label only Q_X, Q_Y, Q_Z as the book does (the `resolve` caption then says "all the extra output", not "750 bushels"). |
| N8 | 9 | (part 1 item 13, ruled keep as a two-button stepper) The Fewer/More farms stepper through 100, 167, 250 farms at $18, $16, $14. | **Keep** as ruled. |
| N9 | 9 | Three small unnumbered glyph graphs of LRS (flat, rising, falling) in `cost-slopes`. The book names the three cases in words and draws one comparison figure. | **Keep.** No numbers; one beat. If cut: three text chips. |
| N10 | 9 | The egg your turn's explanation drawn as an unnumbered schematic market (§4.5). The question asks the student to draw exactly this. | **Keep.** |
| N11 | 7–9 | Sketches of the book's own sentences: the farm grid, the tractor and wage tags, the amusement park, the grocery shelf, the grape cluster, the egg carton. | **Keep.** Our drawings; no photographs redrawn. |

---

## 7. Decisions

Numbered P4-D1 … to keep them apart from part 1's D1–D25. Each says why and what it costs if wrong.

- **P4-D1 One farm schedule and one set of firm axes for all three lessons** (§1.1, §1.2: $0–$24, 0–7.5 bushels).
  *Why:* the three modules use the same farm, and the learner should recognize the graph. *If wrong:* ATC's first row
  ($30) is off the top in every lesson; a taller window ($0–$32) is one option change per lesson and moves every world
  coordinate in the checker tables (y = 6P/32).
- **P4-D2 Lesson 7 does not re-teach MR = MC.** Lesson 2 teaches it with this farm, this table and the $18 line (lesson 2's
  brief). Lesson 7 recalls it in `cost-table`, tests it once in `q-guess`, and spends its time on why MR = P (the new
  idea). *If wrong* (lesson 2's plan drops the MR line or the table): add one beat before `cost-table` showing TR and MR.
- **P4-D3 Hooks.** Lesson 7: the module's central question (how the price compares with the lowest ATC, brief lines
  395–396) inside its opening scene (many farms, one price). Lesson 8: the module opens with no everyday scene, so the
  hook is the module's own tempting conclusion (brief lines 216–219) at its own example price, $12. Lesson 9: the
  module's opening question (brief lines 24–25). *If wrong* for lesson 8: the amusement parks closing for winter (brief
  lines 396–408) can be the hook, resolved by `shutdown-card`; a two-beat swap.
- **P4-D4 Your turns.** Lesson 7: the review graph at $7 (drag; tempting = MC's falling crossing, the mistake the module
  itself warns about at brief lines 169–171). Lesson 8: the section review problem with a $10,000 loss and $15,000 fixed
  cost (pick; tempting = shut down). Rejected for lesson 8: the module's $20 graph (profit $250, tempting $5 or $300),
  because its labeled points cannot come from one cost schedule (ATC $14 at 40 and $15 at 50 with MC $20 at 50 would make
  the drawn MC jump), so the kit could not draw it honestly. Lesson 9: the egg industry (pick, with the drawn answer).
  *If wrong:* each your turn is two beats; any of the module's multiple-choice items can replace them.
- **P4-D5 Values between table rows** (ATC at 3.5 and 4.5 bushels; the profit at $12 and $16) come from the kit's
  smoothing, are written "about" on screen, and are pinned through the kit (§1.1). Captions prefer table rows and exact
  crossings (part 1 D4). *If the kit's smoothing differs:* only those readouts and the "about $7.50" / "about $8.50"
  captions change.
- **P4-D6 The stepper's stages are locked to the book's prices** ($18, $16, $14) and its market quantities shown as 500,
  ≈ 750, 1,000, although 167 farms solve to $15.99 and 751 bushels. *Why:* the book's own stages; a $15.99 readout would
  distract. *If wrong:* show the solved values (one line in the stage table).
- **P4-D7 Colors** confirm part 1 D14 (market supply gold, market demand white). New here: LRS gold dashed; the farm's
  short-run supply curve gold, 5 px over MC; the fixed-cost band periwinkle at 0.15 (FC's own color, not a profit or
  loss); break-even and shut-down marks gray. *If wrong:* `color` options only.
- **P4-D8 Show-and-explain beats (part 1 §2.8):** lesson 7: market demand curve, supply curve and market price
  (`market-d`, `market-s`), perfectly elastic (`firm-demand`), average revenue (`three-names`); lesson 8: sunk cost
  (`sunk`); lesson 9: "more elastic" (`flatter`), efficient (`efficient`). *If lessons 1–3 or 6 teach any of these first:*
  the beat becomes a recall and stays harmless.
- **P4-D9 Lesson 8's confession takes back lesson 7's `two-steps` line** ("start with when it makes a profit"), as the
  book retracts the same tempting conclusion. Lesson 7's lane must keep that line's sense. *If wrong:* the confession
  becomes a plain "In the short run, profit isn't the test" caption.
- **P4-D10 Point names:** the farm keeps the book's E, Z, A, Y, C, B; the market's three short-run equilibria are E₁, E₂,
  E₃ (the book's subscripted names include a D, which would clash with the demand curve D); the demand-increase story
  uses X_mkt, Y_mkt, Z_mkt and the farm's X, Y, Z, as the book does. Allowed changes of point names.
- **P4-D11 Lesson 9's demand-increase story starts where the entry story ends** (250 farms at $14) rather than in a new
  market. *Why:* one market on screen, and the learner already knows why $14 is a resting point. *Cost:* D₂ is chosen
  (N7).
- **P4-D12 Lesson 7 hides the market panel from `cost-table` on**: a table never shares the stage with two panels, and a
  dragged price would contradict the market's fixed crossing.
- **P4-D13 Tolerances:** cursor ±0.5 bushel or unit (part 1 D11); price-line guess ±$0.50; explore zones ±$0.25 around
  $14 and $10. *If too tight on phone360:* ±$0.50 for the zones.
- **P4-D14 Drag ranges:** lesson 7 $12–$24 (keeps out of the shut-down zone, which is lesson 8's); lesson 8 $10–$24
  (`drag-profit`) and $6–$18 (`shutdown-drag`; $6 is MC's lowest point, below which MC has no rising branch); lesson 9
  $8–$22 (`stop-guess`).
- **P4-D15 Real-world stories:** wine grapes on stage in lesson 9 (one beat, rounded figures, no names); the corn farmer
  in lesson 8 goes to the guide only (the book names a real person, and lesson 8 is already the unit's second-longest).
- **P4-D16 No sorts in lessons 7–9**: every question is a pick or a drag; the module's two-bin entry-or-exit question
  stays teacher material.
- **P4-D17 Lesson 9's teaser** names the next unit by its AP title ("Imperfect Competition") and monopoly as its first
  topic, with no date (the brief to this part).

**For the orchestrator to rule:** N1 (the schematic market), N6 (the fixed-cost band), N7 (our D₂ and its quantities, or
the book's unnumbered Q_X, Q_Y, Q_Z), P4-D3 (lesson 8's hook), P4-D4 (lesson 8's your turn), K3 (band in the kit or
lesson-local).

---

## Rulings (the owner delegated every approval for this unit; ruled by the orchestrator, 14 December)

- **N1–N11 kept**, including N1 (the schematic market in lesson 7), N6 (the fixed-cost band) and N7 (market numbers
  derived from the book's three equilibria, with D₂). The orchestrator checked the stepper: at 100, 167 and 250 farms the
  market clears at $18 (500), $16 (751) and $14 (1,000) on D₁, and each farm's supply (P + 2)/4 matches the tomato
  farm's MC at those prices.
- **P4-D3 and P4-D4 accepted** (the three hooks; the your-turn choices, with the book's inconsistent $20 graph left out).
- **K3 goes in the kit**, as `MICRO.band`, because lessons 8 and 9 both use it. K1, K2, K4, K5 and K6 accepted. The
  kit's owner lane adds them before lessons 7–9 are built.
