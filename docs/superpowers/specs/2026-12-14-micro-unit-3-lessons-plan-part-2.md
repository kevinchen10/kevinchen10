# AP Microeconomics, Unit 3 lessons: plan, part 2 (lessons 1–3)

Date: 2026-12-14. Status: plan for the build lanes, part 2 of 3. It plans lessons 1, 2 and 3 in full: *Defining Profit*,
*Profit Maximization* and *The Production Function*. Part 1 (`2026-12-14-micro-unit-3-lessons-plan-part-1.md`) is binding
here: its §2 rules (structure, notation, colors, judging, text budgets, layout, drawings and words, already taught, how a
lesson's plan is written), its §4 kit `MICRO` (names and signatures used exactly as written there), its §5 quotes (already
in `lessons/shared/quotes.json`) and its §8 rulings. This part changes none of them; where a lesson needs something the kit
lacks, §5 below gives the exact interface, and where a lesson departs from a part 1 expectation, §7 says so with the
reason.

The source is called "the course book" everywhere. It is never named, quoted, or cited by module, page, table, figure or
exercise number. This plan points into each lesson's brief only as "brief line N" (line numbers of that lesson's brief as
`cat -n` prints them: lesson 1 `m52-defining-profit.txt`, lesson 2 `m53-profit-maximization.txt`, lesson 3
`m54-production-function.txt`; "opener line N" is `section10-opener.txt`, "review line N" is `section10-review.txt`,
"next brief line N" is the following lesson's brief). The book's company and character names are dropped (part 1 D2): "a
graduate", "a small restaurant" and "its owner", "a tomato farm", "a wheat farm", "an ice maker".

| # | Folder (`lessons/…`) | Page title | Beats (quote + designed) | Time |
| --- | --- | --- | --- | --- |
| 1 | `micro-03-1-defining-profit` | Defining Profit | 1 + 29 | about 20 min |
| 2 | `micro-03-2-profit-maximization` | Profit Maximization | 1 + 29 | about 22 min |
| 3 | `micro-03-3-the-production-function` | The Production Function | 1 + 27 | about 20 min |

Sections: §1 lesson 1; §2 lesson 2; §3 lesson 3; §4 names given on screen (additions to part 1 §2.2's table); §5 kit
additions needed; §6 not in the book; §7 decisions.

**Book order.** The course book teaches profit (lessons 1–2) before production (lesson 3) and costs (lessons 4–5); the AP
framework lists production and costs first. These lessons follow the book; the teacher's guides of lessons 1 and 3 say so
(§1.9, §3.9).

**Shared reminders that every beat below assumes** (part 1 §2): beat 1 is `root.Q.beat()`; beat numbers start at 2 and
are the guide's step numbers; the first designed beat resets `S`; every guess keeps the yellow pick beside the blue truth
and Continue stays locked until the learner commits; a red ✗ appears only on the your turn (`markWrong: true`); captions
at most about 150 characters, Teach directions at most 55, option texts at most 40; every abbreviation is spelled out in the
caption the first time it appears in the lesson; money as `MICRO.fmt` writes it (`$35,000`, `−$2,000`, `$4.28`).

---

## 1. Lesson 1: `micro-03-1-defining-profit`, *Defining Profit*

**Folder** `lessons/micro-03-1-defining-profit/`; **page title** "Defining Profit"; **quote** Thoreau, "The cost of a
thing…" (part 1 §5; its ask and answer use this lesson's college example and need no change). 1 + 29 beats, about 20
minutes. This is the course's first lesson: it assumes no economics at all (§1.8).

### 1.1 From the course book

Every example is the module's own; numbers are the book's unless a line says otherwise.

- **Profit is total revenue minus total cost; total revenue is price times quantity sold** (brief lines 18–26; the
  section's opening, opener lines 24–28, says the section turns from buyers to sellers). Used in `cafe`, `profit-define`,
  and the your turn.
- **Two kinds of cost: explicit (money paid out) and implicit (the dollar value of what is given up)** (brief lines
  27–37, 49–53). Used in `explicit`, `implicit`, `sort-guess`.
- **The graduate choosing between college and a job** (brief lines 43–48), **with the cost of a year of college**: tuition
  $17,000, books and supplies $1,000, a computer $1,500, so $19,500 of explicit cost; the salary given up, $35,000, the
  implicit cost; together $54,500 (the table at brief lines 63–91, read in order: the explicit items and their total come
  first, then the salary and its total, then the grand total; nothing is garbled). The implicit cost is larger than the
  explicit one, and ignoring it misleads (brief lines 54–55, 126–131); time is one of your own resources (brief lines
  93–98). Used as the HOOK (`crossroads`, `college-bills`, `hook-guess`) and in `resolve`, `resolve-why`.
- **Opportunity cost: what you give up to do something** (brief lines 45–48, 93–98). The book takes the idea as known; it
  gets this course's one show-and-explain beat (`opp-cost`, §1.8), using the restaurant owner's chef job.
- **The small restaurant** (brief lines 100–112): revenue $100,000 a year; $60,000 of expenses (food and other supplies,
  workers' wages, rent for the space); it owns its equipment; "$40,000 profit?" is the first thought; the accountant takes
  off $5,000 of depreciation (equipment wearing out), leaving a $35,000 **accounting profit** (definition brief lines
  59–61, 133–134: the number for tax forms and investors). Used in `cafe` … `acct-name`.
- **Economic profit: revenue minus every opportunity cost, implicit included; it is what economists mean by profit**
  (brief lines 135–144, 172–175: usually less than accounting profit). Used in `econ-reveal`, `usually-less`.
- **Two sources of implicit cost: owned capital and the owner's time** (brief lines 145–150). **The implicit cost of
  capital**: the owner could sell the equipment for $50,000 and earn $3,000 a year in a bank; had she rented the
  equipment, the rent would be explicit (brief lines 136–143, 151–162). **Her time**: another restaurant would pay her $34,000
  to cook (brief lines 163–165). Used in `confess`, `opp-cost`, `implicit`, `capital`, `sort-guess`.
- **The profit table, two cases** (brief lines 177–225, rebuilt in §1.3: the rows come out in order but the last block
  lists the two chef salaries, then the two economic profits, with the heading "Implicit cost of business" printed after
  them; it is a heading over the two implicit rows, not a row of its own). Case 1: economic profit −$2,000, so she would do
  better closing and using her time and money elsewhere; Case 2: a chef earns only $30,000, so economic profit is +$2,000
  and she should stay open (brief lines 285–291). Used in `econ-guess`, `econ-reveal`, `loss-means`, `case2-guess`,
  `case-sweep`.
- **Economic profit signals the best use of resources; zero economic profit is a normal profit, just enough to keep the
  firm where it is** (brief lines 294–317, margin definition 307–310). Used in `normal-guess`, `normal-name`, `signals`.
  Our number (an allowed change, §6 item 1): a chef salary of $32,000, which puts the restaurant exactly at zero.
- **The module's review question about selling T-shirts at a school's football games**: 100 shirts a game at $10 each,
  each costing $5 to make, 2 hours a game, $8 an hour at another job; which accounting and economic profit (brief lines
  377–386). Used as the YOUR TURN, numbers unchanged.
- **The next module's opening**: a tomato farm that sells at $18 a bushel and must choose how much to grow (next brief
  lines 21–24). Used in `teaser`.
- **Left out, to the guide:** the farms-near-cities story (brief lines 233–283: owning land a developer would buy is a
  large implicit cost of capital), the other review questions (brief lines 323–363 and 369–376, 390–431) as teacher
  material, and the restaurant's location and the owner's name.

### 1.2 Arc

- **Hook:** after high school you can go to college or take a job paying $35,000; a year of college brings $19,500 of
  bills. What does that year really cost you? (`crossroads`, `college-bills`, `hook-guess`; held.) **Resolved** in
  `resolve` (beat 27): $19,500 of explicit cost plus $35,000 of implicit cost, $54,500; `resolve-why` (beat 28) adds the
  book's point that the cost nobody bills you for is the bigger part.
- **Confession** (`confess`, beat 11): `acct-name` says that by the accountant's count the restaurant is profitable. The
  lesson takes that back: the count skipped what the owner gives up to run it. This is the module's own turn (brief lines
  106–112, 145–150), and the lesson really did say it.
- **Your turn** (`your-turn`, beat 25): the T-shirt seller. Right: accounting profit $500, economic profit $484.
  **Tempting wrong answer: $500 and $500**, which leaves out the 2 hours of pay given up. Explained in `your-turn-why`
  (beat 26).
- **Takeaway** (beat 29); **teaser** (beat 30): next, a tomato farm sells at $18 a bushel: how many bushels earn it the
  most profit?

### 1.3 Numbers (every table the lesson shows, with its arithmetic)

**A year of college** (brief lines 63–91).

| Item | Kind | Amount |
| --- | --- | --- |
| Tuition | explicit | $17,000 |
| Books and supplies | explicit | $1,000 |
| Computer | explicit | $1,500 |
| Explicit total | | 17,000 + 1,000 + 1,500 = $19,500 |
| Salary given up | implicit | $35,000 |
| Total cost of the year | | 19,500 + 35,000 = $54,500 |

Check: 35,000 > 19,500, so the implicit part is the larger (35,000 ÷ 54,500 ≈ 64%; on screen only "more than the bills").

**The small restaurant, a year** (brief lines 100–112, 151–165, 177–225, rebuilt as described in §1.1). The third column
is ours (§6 item 1).

| Line | Case 1 (book) | Case 2 (book) | Our zero case |
| --- | --- | --- | --- |
| Total revenue | $100,000 | $100,000 | $100,000 |
| Explicit costs (food and supplies, wages, rent) | −$60,000 | −$60,000 | −$60,000 |
| Depreciation | −$5,000 | −$5,000 | −$5,000 |
| **Accounting profit** | 100,000 − 60,000 − 5,000 = **$35,000** | $35,000 | $35,000 |
| Interest the equipment could earn (implicit cost of capital) | −$3,000 | −$3,000 | −$3,000 |
| Pay as a chef elsewhere (owner's time) | −$34,000 | −$30,000 | −$32,000 |
| **Economic profit** | 35,000 − 3,000 − 34,000 = **−$2,000** | 35,000 − 3,000 − 30,000 = **$2,000** | 35,000 − 3,000 − 32,000 = **$0** |

Checks: the "first thought" profit is 100,000 − 60,000 = $40,000 ✓ (brief line 108). Implicit costs total 3,000 + 34,000
= $37,000 in Case 1, which exceeds the $35,000 accounting profit by $2,000 ✓. Each $1,000 drop in the chef salary raises
economic profit by $1,000, so the sweep in `case-sweep` passes $0 at $32,000 ✓. The interest is 3,000 ÷ 50,000 = 6% a
year (not shown).

**The your turn: T-shirts** (brief lines 377–386).

| Quantity | Arithmetic |
| --- | --- |
| Total revenue | 100 shirts × $10 = $1,000 |
| Explicit cost | 100 × $5 = $500 |
| Accounting profit | 1,000 − 500 = $500 (no equipment, so no depreciation) |
| Implicit cost (time) | 2 hours × $8 = $16 |
| Economic profit | 500 − 16 = $484 |

The four options and what each one does: "$500 and $484" right; "$500 and $500" leaves out the $16 (tempting); "$1,000
and $500" calls revenue a profit and leaves out the time; "$484 and $500" swaps the two.

### 1.4 Colors

Course colors from part 1 §2.3. This lesson has no fixed or variable cost, so two of their colors carry this lesson's two
kinds of cost (§2.3 allows it where the first quantity is absent; D-P2-3 gives the reason and the cost).

| Quantity | Color |
| --- | --- |
| total revenue TR, the price of a T-shirt, the restaurant's $100,000 | pink |
| explicit costs: tuition, books, computer, the $60,000 of expenses, the shirts' $5 each; the word "explicit" | periwinkle (second use; FC is absent in this lesson) |
| implicit costs: the $35,000 salary given up, the $3,000 of interest, the chef pay, the $16 of time; the word "implicit" | lavender (second use; VC is absent) |
| total cost TC, including the year of college's $54,500 | teal |
| depreciation; accounting profit; economic profit; counts (shirts, hours) | white |
| the learner's picks; revealed truths | yellow; blue |
| notes, the "?" cells, struck-out lines, counters | gray |

### 1.5 World

No economic axes in this lesson (D-P2-2). The figure is a lesson-local sketch in the box (0, 0)–(10, 6): the crossroads
(`crossroads` … `hook-guess`, `resolve`), the restaurant (`cafe` … `signals`), the T-shirt table (`your-turn`,
`your-turn-why`). The money lives in HUD widgets: a `CH10.readout` used as a ledger (`S.ledger`, `place: 'auto'`, right on
stages ≥ 700 px, top on narrower ones), `CH10.eqs` for the moving equations, `CH10.card` for definitions. On narrow
stages, once the ledger has more than 4 rows the sketch hides and `figure` is `null` (the builder returns the box only
while a sketch is on stage).

Ledger rows (`tex` = the label in `\text{…}`, value a function of `S` so `case-sweep` can count them live; colors as
§1.4): `rev` "Total revenue" $100,000 (pink); `exp` "Explicit costs" $60,000 (periwinkle); `dep` "Depreciation" $5,000
(white); `acct` "Accounting profit" $35,000 (white); `int` "Interest given up" $3,000 (lavender); `chef` "Chef pay given
up" `S.chef` (lavender); `econ` "Economic profit" `35000 − 3000 − S.chef` (white). Rows open with `add`/`showRow` as the
beats name them. Lesson-local helper in `figures.js`: `FIG.tweenValue(S, key, to, { runTime })` → Anim (tweens a number
on `S`; `finish()` sets it exactly), used by `case-sweep`.

### 1.6 Habits

- **(a) Need → idea → do** (at most 3 extra beats): economic profit. Need (`confess`: the accountant's count leaves out
  what the owner gives up) → idea posed as a question (`opp-cost`: is giving something up a cost?) → do (`implicit`,
  `capital`, then `econ-guess`, `econ-reveal`). Two extra beats.
- **(b) Tint list** (whole tokens, at most three per caption): `TR` pink, `TC` teal, from `cafe` and `profit-define`;
  the words "explicit cost(s)" periwinkle and "implicit cost(s)" lavender from the beats that name them (`explicit`,
  `implicit`); "total revenue" pink and "total cost" teal in their naming beats only. Profit words stay white.
- **(c) Moving equations** (`CH10.eqs`, one replace per beat, 1–1.4 s):
  - `acct-guess` (after the reveal): `\text{Accounting profit} = \mathrm{TR} - \text{explicit} - \text{depreciation}` →
    `\$35{,}000 = \$100{,}000 - \$60{,}000 - \$5{,}000` (each word morphs into its number; colors stay).
  - `econ-reveal`: `\text{Economic profit} = \text{accounting profit} - \text{implicit costs}` →
    `-\$2{,}000 = \$35{,}000 - \$37{,}000`; a gray note under it: `\$37{,}000 = \$3{,}000 + \$34{,}000`.
  - `your-turn-why`: `\$500 - \$0 = \$500` → `\$500 - \$16 = \$484` (the $16 flies in from the gray note
    `2 \times \$8 = \$16`, `extra`).
  - `resolve`: `\text{explicit} + \text{implicit} = \mathrm{TC}` → `\$19{,}500 + \$35{,}000 = \$54{,}500`.
- **(d) Move it and watch** (one live figure per claim): `case-sweep` (watch; claim: economic profit's sign says whether
  the owner's time and money are in their best use, for any outside pay): the chef pay counts down from $34,000 to $30,000
  in the ledger, economic profit counts up from −$2,000 to +$2,000, and a gray tag beside the economic profit row reads
  "better elsewhere", then "normal profit" (held 1 s at $32,000 and $0), then "stay open". This is the book's own two
  cases shown in a new way (§6 item 2). No drag: there is no figure to drag, and a pay slider would be a model the book
  doesn't use.

### 1.7 Beats

**2 · `crossroads`** · scene · HOOK
- Source: the graduate's choice (brief lines 43–48).
- Screen: our sketch: a road that forks; the left branch ends at a simple building tagged "college", the right at a
  building tagged "job"; a lavender tag "$35,000 a year" appears on the job branch.
- Learn: "You've just finished high school. You could go to college, or take a job that pays $35,000 a year."
- Teach: "Meet the choice: college or a job."
- Ask: "What two paths does the graduate have?" / Answer: "College, or a job paying $35,000 a year; choosing one means
  not taking the other."

**3 · `college-bills`** · scene
- Source: the year's explicit items (brief lines 63–81, 126–129).
- Screen: three periwinkle bill tags drop onto the college branch one at a time: "tuition $17,000", "books and supplies
  $1,000", "computer $1,500".
- Learn: "A year of college comes with bills: $17,000 for tuition, $1,000 for books and supplies, and $1,500 for a
  computer."
- Teach: "Read the three college bills."
- Ask: "What does a year of college bill you for?" / Answer: "Tuition $17,000, books and supplies $1,000, a computer
  $1,500: $19,500 in all."

**4 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: the same question: what does the year cost? (brief lines 44–45).
- Screen: the sketch stays; `W.options` below.
- Do: `W.options` `bills` "$19,500: the three bills", `all` "$54,500: bills plus pay given up", `pay` "$35,000: the
  pay given up". Saved in `ctx.store.hook`.
- Learn: "Counting everything, what does that year of college really cost you?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll learn how economists count costs, then come back to college at the end."
- Ask: "What does a year of college cost, counting everything?" / Answer: "Held until `resolve`: $54,500, the $19,500 of
  bills plus the $35,000 of pay you give up."

**5 · `cafe`** · scene
- Source: the restaurant's revenue (brief lines 100–104); TR = P × Q (brief lines 23–24).
- Screen: the crossroads fades. Our sketch: a small restaurant front with a counter and two tables; a pink tag "$100,000
  this year" rises from the counter. Under it, gray: `\mathrm{TR} = P \times Q`.
- Learn: "Now a small restaurant. This year its customers paid it $100,000. That's its total revenue, TR: each price
  times the number sold."
- Teach: "Meet the restaurant and its revenue."

**6 · `profit-define`** · reveal
- Source: profit = total revenue − total cost (brief lines 18–26).
- Screen: `CH10.eqs` writes `\text{Profit} = \mathrm{TR} - \mathrm{TC}` (TR pink, TC teal).
- Learn: "A firm's profit is what's left of its total revenue after its total cost, TC, the cost of all it uses: Profit =
  TR − TC."
- Teach: "Read how profit is defined."

**7 · `explicit`** · scene
- Source: the restaurant's expenses (brief lines 104–105); explicit cost (brief lines 33–34, 49–50).
- Screen: four periwinkle tags fly out of the restaurant: "food and supplies", "workers' wages", "rent for the space",
  then a total "$60,000"; the ledger (`S.ledger`) opens with rows `rev` and `exp`.
- Learn: "Running it, the owner paid out $60,000 for food, supplies, wages and rent. A cost you pay in money is an
  explicit cost."
- Teach: "Watch the restaurant's bills go out."

**8 · `depreciation`** · scene
- Source: owned equipment and its depreciation (brief lines 105–111).
- Screen: an oven and a table in the sketch are tagged "owned"; a white tag "−$5,000" with the word "wear" rises from
  them; the ledger adds row `dep`.
- Learn: "The owner owns the ovens and tables, and they wear out. Each year they lose about $5,000 of value. That loss is
  called depreciation."
- Teach: "See what wear and tear costs each year."

**9 · `acct-guess`** · guess
- Source: the accountant's profit (brief lines 107–112).
- Screen: the ledger with `rev`, `exp`, `dep`, and a row `acct` "Profit?" whose value is a gray "?".
- Do: `W.options` `a35` "$35,000", `a40` "$40,000", `a45` "$45,000".
- Check: right `a35`; wrong `a40`.
- Learn: "$100,000 came in; $60,000 was paid out; the equipment lost $5,000 of value. What profit does the owner's
  accountant report?"
- Teach: "Tap one of the three boxes below."
- After (`a35`): "Right: $100,000 − $60,000 − $5,000 = $35,000. The accountant counts the wear on the equipment as a
  cost too."
- After (`a40`): "$40,000 leaves out the equipment's $5,000 of wear. The accountant subtracts it: $35,000."
- After (`a45`): "The $5,000 of wear is a cost, so it comes off, not on: $100,000 − $60,000 − $5,000 = $35,000."
- On reveal: the `?` becomes $35,000; the TMT of §1.6 (c) `acct-guess`.
- Ask: "What profit does the accountant report?" / Answer: "$35,000: revenue $100,000 minus $60,000 of explicit costs
  minus $5,000 of depreciation."

**10 · `acct-name`** · reveal
- Source: accounting profit and what it is for (brief lines 59–61, 112, 133–134).
- Screen: the ledger row's label changes from "Profit?" to "Accounting profit"; `CH10.card` "accounting profit" (§4).
- Learn: "This is accounting profit: revenue minus explicit costs and depreciation. It goes on tax forms. By this count,
  the restaurant is profitable."
- Teach: "Read the card: accounting profit."

**11 · `confess`** · scene · CONFESSION (need)
- Source: the module's turn from accounting to economic profit (brief lines 135–150).
- Screen: the card shrinks to the corner; the word "profitable" from the last caption appears in the sketch and is struck
  through in gray; a gray "?" floats over the owner's outline.
- Learn: "I have to confess: calling it profitable skipped some costs. Nobody sends a bill for them, but the owner gives
  things up to run this place."
- Teach: "Ask what the owner gives up."

**12 · `opp-cost`** · scene (opportunity cost, the one show-and-explain beat; §1.8)
- Source: the owner's own time (brief lines 163–165); opportunity cost (brief lines 45–48, 93–98).
- Screen: beside the restaurant, a second building fades in tagged "another restaurant"; a dashed arrow from the owner to
  it with a lavender tag "chef: $34,000 a year".
- Learn: "Instead, the owner could cook for another restaurant for $34,000 a year. What you give up to do something is its
  opportunity cost."
- Teach: "See the job the owner passes up."

**13 · `implicit`** · reveal
- Source: implicit cost (brief lines 34–37, 50–53, 145–150).
- Screen: the lavender tag "$34,000" slides into the ledger as row `chef` "Chef pay given up"; `CH10.card` "implicit cost"
  (§4) beside "explicit cost" (periwinkle).
- Learn: "No money changes hands, yet that $34,000 is a real cost. A cost you pay by giving something up is an implicit
  cost."
- Teach: "Compare explicit and implicit costs."

**14 · `capital`** · scene
- Source: the implicit cost of capital (brief lines 136–143, 146–162).
- Screen: the "owned" oven and table get a tag "sell: $50,000"; a dashed arrow to a simple bank outline with a lavender
  tag "$3,000 a year"; the ledger adds row `int` "Interest given up".
- Learn: "Her equipment is capital. Sold, it would bring $50,000, earning $3,000 a year in a bank. Keeping it costs her
  that $3,000, implicitly."
- Teach: "See what owning the equipment costs."
- Ask: "Why is owning the equipment a cost even though she pays no rent for it?" / Answer: "She could sell it and earn
  $3,000 a year in interest; using it gives that up. Had she rented it, the rent would be an explicit cost."

**15 · `sort-guess`** · guess (sort)
- Source: the restaurant's costs (brief lines 104–105, 151–165).
- Screen: the sketch dims; `W.sorter` with bins `explicit` "Explicit: money paid out" and `implicit` "Implicit: value
  given up".
- Do: cards dealt in this order: `food` "food and supplies", `wages` "workers' wages", `rent` "rent for the space",
  `interest` "interest the equipment could earn", `chef` "pay as a chef elsewhere". Right when every card is in its bin
  (the first three explicit, the last two implicit).
- Check: right: tap `[data-bin="explicit"]` three times, then `[data-bin="implicit"]` twice; wrong: tap
  `[data-bin="explicit"]`, `[data-bin="explicit"]`, `[data-bin="implicit"]` (rent as implicit), then `implicit`, `implicit`.
- Learn: "Sort the restaurant's costs. Which are paid in money, and which are paid by giving something up?"
- Teach: "Drag each cost card onto explicit or implicit."
- After (all right): "Right: food, wages and rent are paid out in money. The interest and the chef pay are given up,
  not paid."
- After (`rent` misplaced): "Rent is money paid to a landlord, so it's explicit. Only what the owner gives up without
  paying is implicit."
- After (`interest` or `chef` misplaced): "No one bills her for the interest or the chef pay. She just gives them up, so
  they're implicit costs."
- After (`food` or `wages` misplaced): "Food, supplies and wages are paid out in money every month, so they're explicit
  costs."
- Ask: "Which of the restaurant's costs are explicit and which implicit?" / Answer: "Explicit: food and supplies, wages,
  rent. Implicit: the $3,000 of interest the equipment could earn and the $34,000 she could earn as a chef."

**16 · `econ-guess`** · guess
- Source: the profit table, Case 1 (brief lines 177–225, 285–287).
- Screen: the ledger with every row but `econ`, which shows a gray "?".
- Do: `W.options` `m2k` "−$2,000", `p1k` "$1,000", `p35k` "$35,000".
- Check: right `m2k`; wrong `p35k`.
- Learn: "Now take the implicit costs, $3,000 and $34,000, out of the $35,000 accounting profit. What is left?"
- Teach: "Tap one of the three boxes below."
- After (`m2k`): "Right: $35,000 − $3,000 − $34,000 = −$2,000. Counting what she gives up, she's behind."
- After (`p1k`): "$1,000 takes off the chef pay but not the $3,000 of interest. Both come off: −$2,000."
- After (`p35k`): "$35,000 counts only money paid out. Take off the $37,000 she gives up too: −$2,000."
- Ask: "What is left of the accounting profit after the implicit costs?" / Answer: "−$2,000: $35,000 − $3,000 −
  $34,000."

**17 · `econ-reveal`** · reveal
- Source: economic profit (brief lines 140–144, 172–175).
- Screen: the `?` becomes −$2,000 and the row is named "Economic profit"; the TMT of §1.6 (c) `econ-reveal`.
- Learn: "That's economic profit: revenue minus all costs, implicit ones too. When economists say \"profit\", this is the
  one they mean."
- Teach: "Watch the implicit costs come off."

**18 · `usually-less`** · reveal
- Source: economic profit is usually less than accounting profit (brief lines 172–175, 285–286).
- Screen: the two profit rows flash in turn: $35,000, then −$2,000; a gray brace between them labeled "implicit costs:
  $37,000".
- Learn: "Both start from the same revenue, but economic profit also takes off what's given up. So it's usually smaller,
  here by $37,000."
- Teach: "Compare the two kinds of profit."

**19 · `loss-means`** · scene
- Source: what a negative economic profit says (brief lines 285–288, 297–300).
- Screen: the dashed arrows to "another restaurant" and the bank brighten; a gray tag "−$2,000" sits on the restaurant.
- Learn: "Below zero, economic profit is a loss: her time and equipment would earn more somewhere else. Money-wise, she'd
  do better closing."
- Teach: "Read what a negative economic profit says."

**20 · `case2-guess`** · guess
- Source: Case 2 (brief lines 289–291; the table's second column).
- Screen: the chef tag changes to "chef: $30,000 a year"; the ledger's `chef` row shows $30,000 and `econ` a gray "?".
- Do: `W.options` `p2` "$2,000", `m2` "−$2,000", `p6` "$6,000".
- Check: right `p2`; wrong `m2`.
- Learn: "Suppose chef jobs start paying less: $30,000 a year. Nothing else changes. Now what is the restaurant's economic
  profit?"
- Teach: "Tap one of the three boxes below."
- After (`p2`): "Right: $35,000 − $3,000 − $30,000 = $2,000. She gives up less, so her economic profit rises."
- After (`m2`): "The chef pay she gives up fell by $4,000, so economic profit rises by $4,000: from −$2,000 to $2,000."
- After (`p6`): "It rises by $4,000 from −$2,000, not from $2,000: $35,000 − $3,000 − $30,000 = $2,000."
- Ask: "If the owner could earn only $30,000 as a chef, what is her economic profit?" / Answer: "$2,000: her implicit
  costs fall to $33,000, so $35,000 − $33,000 = $2,000."

**21 · `case-sweep`** · reveal (watch; habit d)
- Source: the two cases and what their signs mean (brief lines 285–291, 297–300).
- Screen: the chef pay resets to $34,000, then `FIG.tweenValue(S, 'chef', 30000, { runTime: 3 })` with a 1 s hold at
  $32,000: the `chef` row counts down, the `econ` row counts −$2,000 → $0 → $2,000, and the gray tag beside it reads
  "better elsewhere", "normal profit" (at $0), "stay open".
- Learn: "Watch the chef pay fall from $34,000 to $30,000. Economic profit climbs from −$2,000, through zero at $32,000,
  to $2,000."
- Teach: "Watch economic profit change sign."

**22 · `normal-guess`** · guess
- Source: zero economic profit (brief lines 312–317).
- Screen: the sweep sits at $32,000 and $0; the accounting profit row still reads $35,000.
- Do: `W.options` `stay` "Keep it open: nothing pays more", `close` "Close it: it earns no profit", `depends` "Only if
  its accounting profit is $0".
- Check: right `stay`; wrong `close`.
- Learn: "At $32,000 of chef pay, economic profit is exactly $0. Should the owner keep the restaurant open?"
- Teach: "Tap one of the three boxes below."
- After (`stay`): "Right: $0 means her time and equipment earn exactly what they'd earn anywhere else. Nothing else would
  do better."
- After (`close`): "Zero economic profit isn't zero money: she still clears $35,000. It just matches her best other
  choice, so she can stay."
- After (`depends`): "Her accounting profit is $35,000 here. What decides it is economic profit: at $0, no other use
  pays more."
- Ask: "Is zero economic profit a reason to close?" / Answer: "No: it means the resources earn exactly what they would
  in their next best use, so staying is as good as anything else."

**23 · `normal-name`** · reveal
- Source: normal profit (brief lines 307–310, 316–317).
- Screen: the gray tag "normal profit" turns white; `CH10.card` "normal profit" (§4).
- Learn: "An economic profit of zero is called a normal profit. It's just enough to keep the owner doing what she's
  doing."
- Teach: "Read the card: normal profit."

**24 · `signals`** · scene
- Source: economic profit signals the best use of resources (brief lines 295–300).
- Screen: `CH10.card` "What economic profit says" (§4) with three lines: positive, zero, negative.
- Learn: "So economic profit is a signal. Above zero: this is the best use. Zero: as good as any. Below zero: something
  else pays more."
- Teach: "Read the three signals."

**25 · `your-turn`** · your turn · YOUR TURN
- Source: the module's review question about T-shirts at football games (brief lines 377–386), numbers unchanged.
- Screen: the restaurant and ledger leave. Our sketch: a folding table with a stack of shirts, a pink tag "$10 each", a
  periwinkle tag "$5 each to make", a gray clock "2 hours", a lavender tag "other job: $8 an hour"; `W.options` below.
- Do: `W.options` `c` "Accounting $500, economic $484", `e` "Accounting $500, economic $500", `a` "Accounting $1,000,
  economic $500", `d` "Accounting $484, economic $500"; `markWrong: true`.
- Check: right `c`; wrong `e`.
- Learn: "Your turn. At a 2-hour game you sell 100 T-shirts at $10; each costs $5 to make. Your other job pays $8 an hour.
  Your two profits?"
- Teach: "Tap one of the four boxes below."
- After (`c`): "Right: $1,000 − $500 = $500 accounting profit. Two hours at $8 is $16 given up, so economic profit is
  $484."
- After (`e`): (✗) "Close, but something you give up is missing. Next beat: why $500 is the tempting answer."
- After (`a`): (✗) "$1,000 is the revenue. The shirts cost $500 to make, so accounting profit is $500, and economic
  profit $484."
- After (`d`): (✗) "Swapped: accounting profit counts only money paid out, $500. The $16 of time comes off economic
  profit: $484."
- Ask: "What are the shirt seller's accounting and economic profits for one game?" / Answer: "Accounting $500 ($1,000
  revenue − $500 of shirts); economic $484 (also minus 2 hours × $8 = $16 of pay given up)."

**26 · `your-turn-why`** · reveal
- Source: the same question.
- Screen: a gray note `2 \times \$8 = \$16` (lavender $16) beside the clock; the TMT of §1.6 (c) `your-turn-why`.
- Learn: "$500 is tempting because you pay nothing for your time. But those 2 hours could earn $16 at your job, so the
  game costs you $16 more."
- Teach: "Watch the $16 come off the profit."

**27 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: the year of college (brief lines 63–91).
- Screen: the crossroads returns with its bill tags and the job tag; the TMT of §1.6 (c) `resolve` (19,500 periwinkle,
  35,000 lavender, 54,500 teal). The `hook-guess` boxes return with the saved pick; `all` framed blue (✓ if it was the
  pick).
- Learn: "Back to college. The bills are $19,500 of explicit cost; the $35,000 of pay you give up is implicit. The year
  costs $54,500."
- Teach: "Compare your guess with the blue answer."

**28 · `resolve-why`** · reveal
- Source: the implicit part is the larger one, and ignoring it misleads (brief lines 54–55, 126–131).
- Screen: the lavender $35,000 tag grows beside the periwinkle $19,500 group; gray note "more than all the bills".
- Learn: "The cost nobody bills you for is the biggest part. Leave it out and college looks far cheaper than it is."
- Teach: "Compare the hidden cost with the bills."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items:
  1. "Explicit costs are paid in money; implicit costs are paid by giving something up. Both are real."
  2. "Accounting profit = revenue − explicit costs − depreciation."
  3. "Economic profit = accounting profit − implicit costs. It's what economists mean by profit."
  4. "Zero economic profit is a normal profit: no other use of your resources would pay more."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**30 · `teaser`** · scene · TEASER
- Source: the next module's opening (next brief lines 21–24).
- Screen: a small sketch of a tomato field and a bushel basket with a pink tag "$18 a bushel"; a gray "?" over the basket.
- Learn: "Next: a tomato farm can sell every bushel for $18. How many bushels should it grow to earn the most profit?"
- Teach: "Next: Profit Maximization"

### 1.8 Already taught, for lesson 1

Lesson 1 is the course's first lesson, so it assumes only everyday ideas (money, a job, a bill, rent, interest from a
bank, a restaurant) and arithmetic. Each new word is defined on screen where it first appears: total revenue (`cafe`),
profit and total cost (`profit-define`), explicit cost (`explicit`), depreciation (`depreciation`), accounting profit
(`acct-name`), opportunity cost (`opp-cost`, the AP Unit 1 idea's one show-and-explain beat), implicit cost (`implicit`),
capital and the implicit cost of capital (`capital`), economic profit (`econ-reveal`), loss (`loss-means`), normal profit
(`normal-name`). "Marginal" and Δ are not used.

### 1.9 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` while a sketch is on stage (`crossroads` … `depreciation` on every screen; `acct-guess` …
`signals` on stages ≥ 700 px wide; `your-turn`, `your-turn-why`, `resolve`, `resolve-why`, `teaser`), `null` otherwise and
for `takeaway`.

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="all"]` | `[data-opt="bills"]` |
| `acct-guess` | options | `[data-opt="a35"]` | `[data-opt="a40"]` |
| `sort-guess` | sorter | `[data-bin="explicit"]` ×3, then `[data-bin="implicit"]` ×2 | `explicit`, `explicit`, `implicit`, `implicit`, `implicit` (rent misplaced) |
| `econ-guess` | options | `[data-opt="m2k"]` | `[data-opt="p35k"]` |
| `case2-guess` | options | `[data-opt="p2"]` | `[data-opt="m2"]` |
| `normal-guess` | options | `[data-opt="stay"]` | `[data-opt="close"]` |
| `your-turn` | options (`markWrong`) | `[data-opt="c"]` | `[data-opt="e"]` |

Tests the lesson adds (part 1 §2.1): `numbers.test.mjs` pins every amount of §1.3 (the college totals 19,500 and 54,500;
the restaurant's 40,000, 35,000, −2,000, 2,000 and 0 at 32,000; the shirts' 1,000, 500, 16, 484) through `MICRO.fmt` in
Node; `lesson.test.mjs` pins the `e` explanation in `your-turn-why`, the sorter's key (`food`, `wages`, `rent` → explicit;
`interest`, `chef` → implicit), and that `case-sweep` ends with the ledger at $30,000 and $2,000 on a rebuild.

### 1.10 Teacher's guide

- **Big idea** (about 20 minutes): a cost is anything you give up, whether you pay it in money (explicit) or not
  (implicit). Accounting profit subtracts only the money paid out and depreciation; economic profit subtracts the implicit
  costs too, so it tells an owner whether the business is the best use of her time and money. Zero economic profit, a
  normal profit, means it is exactly as good as the next best use.
- **Concepts and the beats that teach them:**
  - Total revenue and profit: `cafe`, `profit-define`.
  - Explicit and implicit costs, opportunity cost: `explicit`, `confess`, `opp-cost`, `implicit`, `capital`, `sort-guess`.
  - Depreciation and accounting profit: `depreciation`, `acct-guess`, `acct-name`.
  - Economic profit and what its sign says: `econ-guess`, `econ-reveal`, `usually-less`, `loss-means`, `case2-guess`,
    `case-sweep`.
  - Normal profit and economic profit as a signal: `normal-guess`, `normal-name`, `signals`.
  - Practice and the hook: `your-turn`, `your-turn-why`; `crossroads`, `college-bills`, `hook-guess`, `resolve`,
    `resolve-why`.
- **Examples** (on screen; what students predict; the reveal): the year of college ($19,500 of bills; predict the full
  cost; $54,500); the small restaurant ($100,000 revenue; predict the accountant's profit; $35,000; predict economic
  profit; −$2,000; chef pay $30,000: $2,000; at $32,000: $0, a normal profit); the T-shirt seller ($500 and $484).
- **Where students go wrong, and what to say:**
  - Counting only bills as costs: a cost is what you give up; pay you pass up is a cost even with no bill.
  - Treating depreciation as an implicit cost: it is the accountant's estimate of wear, and accounting profit already
    subtracts it; the implicit cost of owned equipment is what it could earn elsewhere (the $3,000).
  - Thinking zero economic profit means the owner earns nothing: the restaurant still clears $35,000 of accounting profit;
    zero means no other use would pay more.
  - Calling rent implicit because the owner "has to" pay it: rent is money paid, so explicit; equipment she owns has an
    implicit cost instead.
  - Calling revenue profit (the T-shirt seller's "$1,000").
- **Background:**
  - The book order: this course follows the course book, which teaches profit (this lesson and the next) before
    production and costs; the AP framework lists production and costs first. Teachers working from the framework can
    take lessons 3–5 before 1–2; nothing in lessons 3–5 depends on lesson 2 except the word "marginal" and the Δ
    notation, which lesson 4 recalls on screen.
  - Owned land works like owned equipment: a farm near a growing city gives up what a developer would pay for its land,
    a large implicit cost of capital, even if it owes nothing on the land. This is why many such farms sell.
  - Some owners keep a business that earns a small or negative economic profit because they enjoy it: a benefit to them
    that revenue does not show.
  - Throughout the unit, cost tables include implicit costs, so every "profit" is economic profit.
  - The $32,000 case is ours (between the course book's two cases) so the lesson can show zero economic profit with the
    restaurant's own numbers.
  - The review question's other parts and the book's other review items (sorting a home furniture business's costs;
    an accounting profit of $25,000 with $25,000 of implicit costs) make good warm-ups.

### 1.11 Summary (`src/summary.js`)

- **key:** `\text{Economic profit} = \text{accounting profit} - \text{implicit costs}` (implicit lavender), with a second
  line `\text{Accounting profit} = \mathrm{TR} - \text{explicit costs} - \text{depreciation}` (TR pink, explicit
  periwinkle).
- **keep:** (1) "Explicit costs are paid in money; implicit costs are paid by giving something up." (2) "Economic profit
  takes off implicit costs too, so it is usually less than accounting profit." (3) "Zero economic profit is a normal
  profit: no other use would pay more."
- **hero:** the ledger writes on row by row (revenue pink, explicit periwinkle, depreciation, accounting profit $35,000),
  then the two lavender implicit rows slide in and economic profit lands on −$2,000 (about 2.6 s).
- **strip:** none.
- **parts:** "What college costs" `crossroads` (still `hook-guess`); "Accounting profit" `cafe` (still `acct-name`);
  "Implicit costs" `confess` (still `sort-guess`); "Economic profit" `econ-guess` (still `loss-means`); "Normal profit"
  `case2-guess` (still `signals`); "Your turn" `your-turn` (still `your-turn-why`); "College, answered" `resolve` (still
  `resolve-why`).
- **guesses:** `hook-guess` (see `resolve`), `acct-guess`, `sort-guess` (`opts: { right: 'all 5 sorted', tried: 'some in
  the wrong bin' }`), `econ-guess`, `case2-guess`, `normal-guess`, `your-turn` (see `your-turn-why`).

### 1.12 The four habits, in summary

| Habit | Where | Within its limit because |
| --- | --- | --- |
| Discover, don't announce | `confess` → `opp-cost` before `implicit` and `econ-reveal` | 2 extra beats |
| Color-linked captions | TR pink, TC teal, "explicit" periwinkle, "implicit" lavender | at most 3 tinted tokens per caption; profits and counts stay white |
| Moving equations | `acct-guess`, `econ-reveal`, `your-turn-why`, `resolve` | one per beat, 3 terms change into numbers, 1–1.4 s |
| Move it and watch | `case-sweep` (watch) | one live figure for one claim; nothing to drag, so no handle |

---

## 2. Lesson 2: `micro-03-2-profit-maximization`, *Profit Maximization*

**Folder** `lessons/micro-03-2-profit-maximization/`; **page title** "Profit Maximization"; **quote** Smith, "It is not
from the benevolence of the butcher…" (part 1 §5; its answer, "the 5th bushel adds $16 of cost and the 6th adds $20, so
at $18 it grows 5", matches §2.3 exactly and needs no change). 1 + 29 beats, about 22 minutes.

### 2.1 From the course book

- **The module's question: which output gives the most profit; first by totals, then by marginal analysis** (brief lines
  14–20). Used in the HOOK and to order the lesson: totals first (`tr` … `profit-col`), then marginal analysis.
- **The organic tomato farm: the market price is $18 a bushel and it can sell as many bushels as it likes** (brief lines
  21–24). Used as the HOOK (`farm`, `hook-guess`) and throughout; resolved in `resolve`.
- **TR = P × Q; profit = TR − TC; the profit table for 0–7 bushels, best at 5 bushels with $18 of profit** (brief lines
  25–35; the table at brief lines 45–123, clean: each row's Q, TR, TC and profit come out in order). Used in `tr`, `tc`,
  `max-guess`, `profit-col`.
- **The costs include implicit costs, so the profit is economic profit** (brief lines 378–390). Used in `economic`.
- **The principle of marginal analysis: keep going while the marginal benefit is above the marginal cost** (brief lines
  127–128, 156–158). "Marginal" itself is an AP Unit 1 idea the book takes as known (brief line 19); it gets this
  course's one show-and-explain beat (`marginal`, §2.8). Used in `need-shortcut`, `marginal`, `principle`.
- **Marginal revenue, MR = ΔTR/ΔQ, with Δ meaning "change in"** (brief lines 128–142, 159–161). Used in `mr`.
- **The farm's marginal costs and net gains: MC 16, 6, 8, 12, 16, 20, 24; MR $18 for every bushel; net gain MR − MC 2,
  12, 10, 6, 2, −2, −6** (the table at brief lines 172–279, rebuilt in §2.3: the TC column comes out first, then each
  bushel's MC, MR and net gain as a run of triples). MC "swooshes": it falls, then rises (brief lines 280–283). MR is
  constant here as an assumption that holds in one kind of market, studied later (brief lines 284–288). The first five
  bushels raise profit, the 6th and 7th lower it, which the profit table confirms (brief lines 288–292). Used in
  `mc-guess`, `mc-arrows`, `sixth-guess`, `net-gain`, `check-totals`.
- **The optimal output rule: profit is greatest where the last unit's MR equals its MC; with no exact match, produce
  until one more unit would cost more than it brings in; the usual simplification draws MC as rising smoothly** (brief
  lines 143–152, 162–166). Used in `rule-name`, `no-exact`.
- **The farm's graph: MC plotted halfway between quantities, the horizontal MR line at $18 (labeled MR = P), the optimal
  point E at 5 bushels** (brief lines 175–179, 293–298; figure labels at brief lines 310–368: dollar ticks 6, 8, 12, 16,
  18, 20, 24; quantity 0–7). Used in `mid-guess`, `mc-curve`, `mr-line`, `e-guess`, `mr-mc-explore`.
- **First an "either–or" question (produce at all?), then "how much"; producing at all depends on earning at least a
  normal profit at the market price** (brief lines 299–304, 370–394). Used in `either-or`.
- **The module's first review question: a firm sells at $15 a unit with total costs $2, $10, $20, $33, $50, $71 for 0–5
  units; find the profit-maximizing output with the optimal output rule** (brief lines 406–425). Used as the YOUR TURN,
  numbers unchanged.
- **The next module's opening: a wheat farm on 10 fixed acres hiring workers** (next brief lines 41–51). Used in `teaser`.
- **Left out, to the guide:** why MC swooshes (the book defers it; lesson 4 explains it with specialization); the
  multiple-choice items on the same tomato table (brief lines 429–495) and the free-response table (brief lines 499–555)
  as teacher material; the farm couple's names.

### 2.2 Arc

- **Hook:** the tomato farm can sell every bushel it grows for $18. How should it decide when to stop growing more?
  (`farm`, `hook-guess`; held.) The guess is a stopping rule, not a number, because the module's first table shows the
  best number (5) halfway through; the rule is what the lesson's second half builds (D-P2-7). **Resolved** in `resolve`
  (beat 28): each rule applied to the farm's table: "as many as it can sell" keeps going past 5 while profit falls ($10 by
  7 bushels); "stop once revenue covers cost" stops at 2 bushels with $0; "stop before a bushel costs more than $18"
  stops at 5 with $18, the most.
- **Confession:** none. Nothing drawn or said is taken back; the "no exact match" point (`no-exact`) is new, not a
  retraction, so it is stated plainly.
- **Your turn** (`your-turn`, beat 26): the firm selling at $15. Right: 3 units. **Tempting wrong answer: 4 units**, the
  first unit whose MC ($17) passes the price, so it looks like "where MC meets MR". Explained in `your-turn-why` (beat
  27): the 4th unit brings in $15 and costs $17, so profit falls from $12 to $10.
- **Takeaway** (beat 29); **teaser** (beat 30): next, where do costs come from? A wheat farm with 10 fixed acres hires one
  worker at a time.

### 2.3 Numbers (every table the lesson shows, with its arithmetic)

**The tomato farm at $18 a bushel** (brief lines 45–123 and 172–279). TR = 18 × Q; profit = TR − TC; MC = TC − previous
TC; MR = TR − previous TR = 18; net gain = MR − MC. These are the course book's numbers, unchanged; lessons 7–9 use the
same farm (§7 D-P2-8).

| Q (bushels) | TR = 18·Q | TC | Profit = TR − TC | MC of the bushel into Q | MR | Net gain MR − MC |
| --- | --- | --- | --- | --- | --- | --- |
| 0 | $0 | $14 | 0 − 14 = −$14 | — | — | — |
| 1 | $18 | $30 | 18 − 30 = −$12 | 30 − 14 = $16 | $18 | +$2 |
| 2 | $36 | $36 | 36 − 36 = $0 | 36 − 30 = $6 | $18 | +$12 |
| 3 | $54 | $44 | 54 − 44 = $10 | 44 − 36 = $8 | $18 | +$10 |
| 4 | $72 | $56 | 72 − 56 = $16 | 56 − 44 = $12 | $18 | +$6 |
| 5 | $90 | $72 | 90 − 72 = **$18** | 72 − 56 = $16 | $18 | +$2 |
| 6 | $108 | $92 | 108 − 92 = $16 | 92 − 72 = $20 | $18 | −$2 |
| 7 | $126 | $116 | 126 − 116 = $10 | 116 − 92 = $24 | $18 | −$6 |

Checks: each profit step equals that bushel's net gain (−12 − (−14) = 2; 0 − (−12) = 12; 10 − 0 = 10; 16 − 10 = 6; 18 − 16
= 2; 16 − 18 = −2; 10 − 16 = −6) ✓. The net gains of bushels 1–5 sum to 32 = 18 − (−14) ✓. MC is lowest for the 2nd bushel
($6), then rises: the swoosh ✓. Profit is first $0 at 2 bushels (TR = TC = $36): the "stop once revenue covers cost" rule
stops there ✓.

**On the graph.** MC points at the step midpoints: (0.5, 16), (1.5, 6), (2.5, 8), (3.5, 12), (4.5, 16), (5.5, 20), (6.5,
24); the kit's curve also passes (3, 10) and (4, 14), its forced knots at AVC's and ATC's lowest rows (part 1 §4.2). From
2.5 bushels on, every one of these points lies on the line MC = 4q − 2 (4·2.5 − 2 = 8, 4·3 − 2 = 10, 4·5 − 2 = 18,
4·6.5 − 2 = 24), so the drawn MC is straight there and reads exactly $18 at 5 bushels (`S.qAtPrice(18)` = 5, part 1
§4.2's test) ✓. The lesson states no
between-row value except that crossing, which the book's own figure shows (point E).

**The your turn at $15 a unit** (brief lines 407–425). TR = 15·Q.

| Q | TC | MC of unit Q | TR | Profit | MR − MC |
| --- | --- | --- | --- | --- | --- |
| 0 | $2 | — | $0 | −$2 | — |
| 1 | $10 | $8 | $15 | $5 | +$7 |
| 2 | $20 | $10 | $30 | $10 | +$5 |
| 3 | $33 | $13 | $45 | **$12** | +$2 |
| 4 | $50 | $17 | $60 | $10 | −$2 |
| 5 | $71 | $21 | $75 | $4 | −$6 |

Best output 3 units, profit $12 ✓. The rule agrees: units 1–3 have MC below $15; the 4th's $17 is above ✓. On the screen
only Q, TC, the MC arrows and the price appear (profit appears only in `your-turn-why`).

**The hook's three rules**: "as many as it can sell": the table runs to 7 bushels, profit $10, and each later bushel's MC
($24 and up) keeps pulling it down; "stop once revenue covers cost": 2 bushels, $0; "stop before a bushel costs more than
$18": the 6th costs $20, so 5 bushels, $18 ✓.

### 2.4 Colors

| Quantity | Color |
| --- | --- |
| price $18 (and $15), total revenue TR, marginal revenue MR, the MR = P line | pink |
| total cost TC | teal |
| marginal cost MC (arrows, points, curve), the cost change in `marginal` | gold |
| profit, net gain MR − MC, bushels, units, the point name E | white |
| the learner's picks, the yellow cursor | yellow |
| revealed truths (option frames, the blue line at Q = 5, the hook's answer) | blue |
| axes, ticks, notes, "?" cells, counters | gray |

No second use of any color.

### 2.5 World

| Figure | Beats | Quantity window, ticks | Dollar window, ticks | Titles | Data → world |
| --- | --- | --- | --- | --- | --- |
| tomato MC and MR (single axes, `S.ax`) | `mid-guess` … `mr-mc-explore`, `resolve` (small, beside the options on wide stages; hidden on narrow) | 0–8 bushels, every 1 | $0–$30, every 6 | "Quantity of tomatoes (bushels)", "Price, cost per bushel ($)" | x = 1.25·q, y = 0.2·c; MC points (0.625, 3.2), (1.875, 1.2), (3.125, 1.6), (4.375, 2.4), (5.625, 3.2), (6.875, 4.0), (8.125, 4.8); E = (5, 18) → (6.25, 3.6); the MR line at y = 3.6 |

- The schedule `S.S = MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [14, 30, 36, 44, 56, 72, 92, 116] })`. The MC curve
  is `S.ax.curve('mc', { schedule: S.S })` (drawn from 0.5 to 6.5). The MR line is `MICRO.priceLine(S.ax, { p: 18, label:
  '\\mathrm{MR} = \\mathrm{P}' })`, static (kit step 2): the book's own label, because demand is not taught until lesson 7.
- Tables are HUD (`MICRO.table`): `S.tbl` (the totals) with cols `q` "Q" (white, `int`), `tr` "TR" (pink), `tc` "TC"
  (teal), `profit` "Profit" (white), and marginal columns `mr` (of `tr`, pink, head "MR") and `mc` (of `tc`, gold, head
  "MC"); `window` 4 (3 under 700 px), `pager: true` in `max-guess`. `S.per` (per bushel, from `net-gain`): rows `b1`…`b7`;
  cols `n` "Bushel" (white, `(v) => '\\text{' + ordinal + '}'`, "1st" … "7th"), `mr` "MR" (pink), `mc` "MC" (gold), `net`
  "MR − MC" (white, `sign: true` through `MICRO.fmt`). Columns shown under 700 px (`narrowCols`), per beat: `tr`: q, tr;
  `tc` … `max-guess`: q, tr, tc; `profit-col` … `check-totals`: q, profit (the beat's `CH10.eqs` line carries TR and TC);
  `marginal`, `principle`: q, tr, tc; `mr`: q, tr, mr; `mc-guess`, `mc-arrows`: q, tc, mc; `S.per`: n, mc, net (MR is
  $18 in every row and the caption says so). On wide stages all of a beat's columns show (at most 5).
- A beat with a table and no axes has `figure` `null`; with the axes, the table is a 2-row `'top'` strip on narrow stages
  and sits right of the axes on wide ones (part 1 §2.6).
- The cursor's handle rides on the quantity axis at world y = 0. Sketches (`farm`, `teaser`) sit in (0, 0)–(10, 6).

### 2.6 Habits

- **(a) Need → idea → do** (at most 3 extra beats each):
  - Marginal analysis: need (`need-shortcut`: the totals found the peak, but a farmer decides one bushel at a time) →
    idea posed as a question (`marginal`: what does one more bushel add?) → do (`principle`, `mr`, `mc-arrows`). Two
    extra beats.
  - Where to plot a marginal value: need (the 6th bushel's $20 belongs to neither 5 nor 6 bushels) → idea as a question
    (`mid-guess`) → do (`mc-curve`). One extra beat.
- **(b) Tint list** (whole tokens, at most three per caption): `TR`, `MR`, `P` pink; `TC` teal; `MC` gold; from the beat
  each is named on. Words "total revenue", "marginal revenue" pink, "total cost" teal, "marginal cost" gold in their naming
  beats only. `E` stays white.
- **(c) Moving equations** (`CH10.eqs`, one replace per beat, 1–1.4 s):
  - `tr`: `\mathrm{TR} = P \times Q` → `\$54 = \$18 \times 3`.
  - `profit-col`: `\text{Profit} = \mathrm{TR} - \mathrm{TC}` → `\$18 = \$90 - \$72` (the 90 and 72 fly from the table's
    row 5 cells, `extra`).
  - `mr`: `\mathrm{MR} = \dfrac{\Delta \mathrm{TR}}{\Delta Q}` → `\mathrm{MR} = \dfrac{\$90 - \$72}{5 - 4} = \$18`.
  - `your-turn-why`: `\$12 + \mathrm{MR} - \mathrm{MC}` → `\$12 + \$15 - \$17 = \$10` (MR and MC open into their numbers).
- **(d) Move it and watch:** `mr-mc-explore` (drag; claim: at every output left of E one more bushel adds profit, at every
  output right of E it takes profit away): the cursor with readouts MR and MC and the compare chip (§5 K1) "MR > MC",
  "MR = MC" or "MR < MC".

### 2.7 Beats

**2 · `farm`** · scene · HOOK
- Source: the farm and its price (brief lines 21–24).
- Screen: our sketch: rows of tomato plants (outlined circles on stems), a few bushel baskets; a pink tag "$18 a bushel"
  hangs on a basket; more baskets appear one by one, each getting a small pink "$18".
- Learn: "A family tomato farm sells at the market price, $18 a bushel, and it can sell every bushel it grows."
- Teach: "Meet the tomato farm and its price."
- Ask: "What does the farm get for each bushel, and how many can it sell?" / Answer: "$18 a bushel, and as many bushels as
  it grows."

**3 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: the module's question (brief lines 14–17).
- Screen: the sketch stays; `W.options` below.
- Do: `W.options` `all` "Grow as many as it can sell", `even` "Stop once revenue covers cost", `margin` "Stop when one
  more costs over $18". Saved in `ctx.store.hook`.
- Learn: "Growing more bushels brings in more money, but it costs more too. How should the farm decide when to stop?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll find the farm's best output, then test your rule against it at the end."
- Ask: "How should the farm decide how many bushels to grow?" / Answer: "Held until `resolve`: keep growing while the next
  bushel adds less to cost than its $18; that stops at 5 bushels with $18 of profit, the most."

**4 · `tr`** · reveal
- Source: TR = P × Q (brief lines 25–29).
- Screen: the sketch shrinks away; `S.tbl` with `q` and `tr`; the TR column fills $0, $18, $36, … $126; the TMT of §2.6
  (c) `tr` beside it.
- Learn: "Each bushel sells for $18, so total revenue, TR, is price times quantity: TR = P × Q. Three bushels bring in
  $54."
- Teach: "Watch total revenue grow by $18 a bushel."

**5 · `tc`** · scene
- Source: the farm's total cost (brief lines 30, 45–123).
- Screen: the `tc` column fills, teal: $14, $30, $36, $44, $56, $72, $92, $116; the 0-bushel cell flashes.
- Learn: "Growing costs money too. Total cost, TC, is already $14 at zero bushels and climbs to $116 at 7. A later
  lesson looks inside it."
- Teach: "Watch the total cost column fill."

**6 · `economic`** · scene
- Source: the costs include implicit costs (brief lines 378–390).
- Screen: a gray note writes under the TC header: "includes implicit costs", and the TC column flashes once.
- Learn: "As with the restaurant, these costs count what the family gives up, not only what it pays. So every profit here
  is economic profit."
- Teach: "Note that these costs include implicit costs."

**7 · `max-guess`** · guess
- Source: the profit table (brief lines 31–35, 45–123).
- Screen: `S.tbl` with q, TR, TC (pager keys on narrow stages); a gray header "Profit = TR − TC" over an empty column.
- Do: `W.options` `q5` "5 bushels", `q7` "7 bushels", `q2` "2 bushels".
- Check: right `q5`; wrong `q7`.
- Learn: "Profit is TR minus TC. Compare the two columns row by row. At which output is the farm's profit the largest?"
- Teach: "Tap one of the three boxes below."
- After (`q5`): "Right: at 5 bushels, $90 − $72 = $18, the biggest gap between revenue and cost."
- After (`q7`): "7 brings in the most revenue, $126, but costs $116: profit $10. At 5 bushels it's $90 − $72 = $18."
- After (`q2`): "At 2 bushels revenue just covers cost: $36 − $36 = $0. Profit keeps growing until 5 bushels: $18."
- Ask: "Which output gives the most profit?" / Answer: "5 bushels: TR $90 − TC $72 = $18."

**8 · `profit-col`** · reveal
- Source: the profit column (brief lines 33–34, 45–123).
- Screen: the `profit` column fills: −$14, −$12, $0, $10, $16, $18, $16, $10; row 5 highlighted; the TMT of §2.6 (c)
  `profit-col`.
- Learn: "Profit climbs from −$14 to a peak of $18 at 5 bushels, then falls to $10 by 7. Growing more isn't always
  better."
- Teach: "Find the peak of the profit column."

**9 · `need-shortcut`** · scene (need)
- Source: the module's second method (brief lines 34–35, 127–128).
- Screen: the profit column dims; the step between rows 2 and 3 gets a gray bracket with a "?".
- Learn: "We found the peak by totaling every row. But a farmer adds bushels one at a time. Can we decide bushel by bushel
  instead?"
- Teach: "Ask how to decide one bushel at a time."

**10 · `marginal`** · scene ("marginal", the one show-and-explain beat; §2.8)
- Source: marginal benefit and marginal cost of one more unit (brief lines 127–130).
- Screen: rows 2 and 3 highlighted; a pink arrow between their TR cells "+$18" and a gold arrow between their TC cells
  "+$8".
- Learn: "Going from 2 bushels to 3 adds $18 of revenue and $8 of cost. What one more unit changes is called marginal:
  it happens at the edge."
- Teach: "Compare what the 3rd bushel adds to each."

**11 · `principle`** · reveal
- Source: the principle of marginal analysis (brief lines 127–128, 156–158).
- Screen: a white "+$10" between the two arrows; `CH10.card` "principle of marginal analysis" (§4).
- Learn: "The 3rd bushel brings in $10 more than it costs, so it's worth growing. Keep doing anything while its extra
  benefit beats its extra cost."
- Teach: "Read the card: marginal analysis."

**12 · `mr`** · reveal
- Source: marginal revenue (brief lines 128–142).
- Screen: the card shrinks; pink `mr` arrows between every pair of TR rows, all "+$18"; the TMT of §2.6 (c) `mr`.
- Learn: "Marginal revenue, MR, is the extra revenue from one more bushel: MR = ΔTR/ΔQ, where Δ means \"change in\". Here
  it's always $18."
- Teach: "Read the marginal revenue arrows."

**13 · `mc-guess`** · guess
- Source: the 5th bushel's marginal cost (brief lines 172–279; the quote's answer uses it).
- Screen: rows 4–5 of TC ($56, $72) with a gold arrow labeled with a gray "?".
- Do: `W.options` `m16` "$16", `m72` "$72", `m18` "$18".
- Check: right `m16`; wrong `m72`.
- Learn: "Growing 4 bushels costs $56 in total; growing 5 costs $72. How much does the 5th bushel add to total cost?"
- Teach: "Tap one of the three boxes below."
- After (`m16`): "Right: $72 − $56 = $16. That jump is the 5th bushel's marginal cost."
- After (`m72`): "$72 pays for all 5 bushels. The 5th alone adds only the jump: $72 − $56 = $16."
- After (`m18`): "$18 is what the 5th bushel sells for, its MR. What it adds to cost is $72 − $56 = $16."
- Ask: "What does the 5th bushel add to total cost?" / Answer: "$16 = $72 − $56: the 5th bushel's marginal cost."

**14 · `mc-arrows`** · reveal
- Source: the MC column and its swoosh (brief lines 225–279, 280–283).
- Screen: gold `mc` arrows fill in: +$16, +$6, +$8, +$12, +$16, +$20, +$24 (the window scrolls through them).
- Learn: "Marginal cost, MC, is the extra cost of one more bushel. Here it dips from $16 to $6, then climbs to $24."
- Teach: "Read the marginal cost arrows."

**15 · `sixth-guess`** · guess
- Source: the 6th bushel's net gain (brief lines 288–292).
- Screen: rows 5–6 with the pink "+$18" and the gold "+$20" between them.
- Do: `W.options` `down2` "Profit falls by $2", `up18` "Profit rises by $18", `up2` "Profit rises by $2".
- Check: right `down2`; wrong `up18`.
- Learn: "The 6th bushel brings in $18 and adds $20 to cost. What does growing it do to the farm's profit?"
- Teach: "Tap one of the three boxes below."
- After (`down2`): "Right: $18 − $20 = −$2. The 6th bushel costs more than it brings in, so it lowers profit."
- After (`up18`): "It does bring in $18, but it also costs $20. Together: $18 − $20 = −$2, so profit falls."
- After (`up2`): "The sign is the other way: it adds $20 of cost and only $18 of revenue, so profit falls by $2."
- Ask: "What does the 6th bushel do to profit?" / Answer: "Lowers it by $2: MR $18 − MC $20."

**16 · `net-gain`** · reveal
- Source: the net-gain column (brief lines 288–292).
- Screen: `S.tbl` slides aside; `S.per` builds: each row's MR and MC fly in from the arrows, then the `net` column fills:
  +$2, +$12, +$10, +$6, +$2, −$2, −$6.
- Learn: "Do that for every bushel: MR − MC. The first five each add to profit; the 6th and 7th each take some away."
- Teach: "Read each bushel's net gain."

**17 · `check-totals`** · reveal
- Source: the book's "check it against the profit table" (brief lines 291–292).
- Screen: `S.tbl`'s profit column returns beside `S.per`; rows 5–7 linked by gray arrows: $18 → $16 (−$2), $16 → $10
  (−$6).
- Learn: "The totals agree: profit drops $2 from 5 bushels to 6, and $6 more from 6 to 7. The best output is 5, as
  before."
- Teach: "Match the net gains with the profit column."

**18 · `rule-name`** · reveal
- Source: the optimal output rule (brief lines 143–147, 162–166).
- Screen: `CH10.card` "optimal output rule" (§4).
- Learn: "So grow each bushel whose MR beats its MC, and stop. This is the optimal output rule: produce where MR =
  MC."
- Teach: "Read the card: the optimal output rule."

**19 · `no-exact`** · reveal
- Source: when no quantity has MR exactly equal to MC (brief lines 148–152).
- Screen: in `S.per`, the 5th row's MC $16 and the 6th's $20 are framed; a gray "$18?" sits between them.
- Learn: "No bushel's MC is exactly $18: the 5th's is $16, the 6th's $20. Then stop at the last one whose MR is above MC:
  the 5th."
- Teach: "Find where MC passes $18."

**20 · `mid-guess`** · guess (need → idea)
- Source: plotting MC halfway between quantities (brief lines 296–297).
- Screen: the tables leave (a 2-row strip of rows 5–6 stays at the top on narrow stages); `S.ax` draws; a gray marker
  hovers over the quantity axis between 5 and 6, with the gold "+$20" above it.
- Do: `W.options` `half` "Halfway, at 5½ bushels", `at6` "At 6 bushels", `at5` "At 5 bushels".
- Check: right `half`; wrong `at6`.
- Learn: "The 6th bushel's $20 belongs to the step from 5 bushels to 6. On a graph, at what quantity should that $20
  go?"
- Teach: "Tap one of the three boxes below."
- After (`half`): "Right: it measures the move from 5 to 6, so it sits halfway, at 5½. Every marginal value goes between
  its two quantities."
- After (`at6`): "At 6 it would look like a cost of 6 bushels. It's the cost of the step from 5 to 6, so it goes halfway,
  at 5½."
- After (`at5`): "At 5 it would look like a cost of 5 bushels. It belongs to the move from 5 to 6, so it goes at 5½."
- Ask: "Where do we plot the marginal cost of going from 5 to 6 bushels?" / Answer: "Halfway, at 5½ bushels: it belongs
  to the step between the two quantities."

**21 · `mc-curve`** · reveal
- Source: the farm's MC curve (brief lines 175–177, 296–297).
- Screen: the seven MC arrows drop one by one to gold points at 0.5 … 6.5 (`tbl.dropArrow('mc', i, S.ax)`); the gold MC
  curve draws through them (`S.ax.curve('mc', { schedule: S.S })`).
- Learn: "Each arrow drops to a point halfway between its quantities. Drawn smoothly through them, the marginal cost
  curve dips, then climbs."
- Teach: "Watch each arrow drop onto the graph."

**22 · `mr-line`** · reveal
- Source: the MR line at the price (brief lines 178–179, 284–288, 297–298).
- Screen: `MICRO.priceLine(S.ax, { p: 18, label: '\\mathrm{MR} = \\mathrm{P}' })` draws on, pink, at $18.
- Learn: "MR is $18 for every bushel, so the marginal revenue curve is a flat line at the price: MR = P. A later lesson
  shows when that holds."
- Teach: "Watch the marginal revenue line draw on."

**23 · `e-guess`** · guess (drag)
- Source: the optimal point E (brief lines 293–298, 316–322).
- Screen: `MICRO.cursor(S.ax, { guess: true, q: 1, snap: 0.25, range: [0.5, 7.5], schedule: S.S, marks: ['mc'] })`: a
  yellow line and handle at Q = 1, a mark on MC.
- Do: drag the yellow handle and let go. Judged by `cur.reveal(5, { tol: 0.5, label: '5' })`: a blue line at Q = 5; the
  point E (white name) at (5, $18); the yellow line stays.
- Check: right `h.drag([1.25, 0], [6.25, 0])`; wrong `h.drag([1.25, 0], [8.75, 0])` (Q = 7).
- Learn: "Drag the yellow line to the quantity where the gold MC curve crosses the pink MR line."
- Teach: "Drag the yellow line to where MC meets MR."
- After (right): "Right: they cross at 5 bushels and $18. That point, E, is the farm's best output, the same 5 the table
  found."
- After (wrong, Q ≥ 5.75): "There MC is above $18: those bushels lose money. MC climbs to meet MR at 5 bushels, point E."
- After (wrong, Q ≤ 4.25): "There MC is still under $18, so more bushels add profit. MC meets MR at 5 bushels, point E."
- Ask: "Where does the MC curve cross the MR line, and what does that output mean?" / Answer: "At 5 bushels, $18: point
  E, the profit-maximizing output."

**24 · `mr-mc-explore`** · explore (habit d)
- Source: the rule on the graph (brief lines 288–298).
- Screen: `MICRO.cursor(S.ax, { q: 2, snap: 0.25, range: [0.5, 7.5], schedule: S.S, marks: ['mc'], readout: [{ id: 'mr',
  tex: '\\mathrm{MR}', value: () => 18, color: pink }, { id: 'mc', tex: '\\mathrm{MC}', value: 'mc', color: gold }],
  compare: [{ tex: '\\mathrm{MR}', fn: () => 18, color: pink }, 'mc'] })` (white handle; §5 K1 for the object form of
  `compare`).
- Do: drag the handle. Done: one release left of E (Q ≤ 4.5), one at E (|Q − 5| ≤ 0.25), one right of E (Q ≥ 5.5); gray
  counter "left of E ○ at E ○ right of E ○".
- Learn: "Drag the cursor left of E, onto E, and right of E. Each time, compare what one more bushel brings in with what it
  costs."
- Teach: "Drag the white dot along the quantity axis."
- After (done): "Left of E, MR > MC: one more bushel adds profit. Right of E, MR < MC: it takes profit away. So profit
  peaks at E."

**25 · `either-or`** · scene
- Source: the "either–or" question before "how much" (brief lines 299–304, 374–394).
- Screen: `CH10.card` "Two questions" (§4): "1. Produce at all? Only if the best output earns at least a normal profit.
  2. How much? Where MR = MC."; a white tag at E: "profit $18".
- Learn: "First the farm asks: grow at all? Only if its best output earns at least a normal profit. At $18 it earns
  $18, so yes."
- Teach: "Read the two questions a firm asks."

**26 · `your-turn`** · your turn · YOUR TURN
- Source: the module's first review question (brief lines 406–425), numbers unchanged.
- Screen: the graph leaves. A pink label "price: $15 a unit"; `MICRO.table` (`yt`) with cols `q` "Q", `tc` "TC" (teal),
  marginal `mc` (gold): rows 0–5 ($2, $10, $20, $33, $50, $71), arrows +$8, +$10, +$13, +$17, +$21; 3 rows at a time on
  phones with pager keys; `W.options` below.
- Do: `W.options` `q3` "3 units", `q4` "4 units", `q5` "5 units", `q2` "2 units"; `markWrong: true`.
- Check: right `q3`; wrong `q4`.
- Learn: "Your turn. A firm sells every unit for $15. Its total costs are in the table, with each unit's MC. What output
  earns it the most profit?"
- Teach: "Tap one of the four boxes below."
- After (`q3`): "Right: units 1, 2 and 3 cost $8, $10 and $13, all under $15. The 4th costs $17, more than it brings
  in."
- After (`q4`): (✗) "Close, but the 4th unit loses money. Next beat: why 4 is the tempting answer."
- After (`q5`): (✗) "The 4th and 5th units cost $17 and $21, both over $15. Each one pulls profit down."
- After (`q2`): (✗) "The 3rd unit costs $13 and sells for $15, so it adds $2. Stopping at 2 leaves that profit behind."
- Ask: "At $15 a unit, what output maximizes the firm's profit?" / Answer: "3 units: MC is $8, $10, $13 for units 1–3
  (below $15) and $17 for the 4th (above); profit is $45 − $33 = $12."

**27 · `your-turn-why`** · reveal
- Source: the same question.
- Screen: rows 3–4 of `yt` with a white profit column added ($12, $10); the 4th unit's gold "+$17" flashes beside the
  pink "$15"; the TMT of §2.6 (c) `your-turn-why`.
- Learn: "4 is tempting: it's where MC first passes $15. But that unit brings in $15 and costs $17, so profit falls from
  $12 to $10."
- Teach: "Compare the 4th unit's MR and MC."

**28 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: the farm's table (§2.3).
- Screen: the `hook-guess` boxes return with the saved pick; under each a white outcome: `all` "past 5, profit falls:
  $10 at 7", `even` "2 bushels: $0", `margin` "5 bushels: $18"; `margin` framed blue (✓ if it was the pick). On wide
  stages the small graph with E sits beside them.
- Learn: "Back to the farm. Growing all it can sells more but earns less; stopping at break-even earns $0. Stopping
  before MC passes $18 earns the most."
- Teach: "Compare your rule with the blue answer."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items:
  1. "Profit = TR − TC, and total revenue TR = P × Q."
  2. "MR and MC are what one more unit adds to total revenue and to total cost."
  3. "Optimal output rule: keep producing while MR > MC; stop where MR = MC, or at the last unit with MR above MC."
  4. "Produce at all only if the best output earns at least a normal profit."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**30 · `teaser`** · scene · TEASER
- Source: the next module's opening (next brief lines 41–51).
- Screen: a field outline tagged "10 acres" (periwinkle) and one worker outline; a gray "+1 worker?" beside it.
- Learn: "Next: where do costs like these come from? A wheat farm with 10 acres hires one more worker at a time."
- Teach: "Next: The Production Function"

### 2.8 Already taught, for lesson 2

Earlier lesson: *Defining Profit* (total revenue, profit, total cost, explicit and implicit costs, economic profit, normal
profit). New here, each shown before it is named: "marginal" (`marginal`, the AP Unit 1 idea's one show-and-explain
beat), the principle of marginal analysis (`principle`), Δ "change in" (`mr`, the course's first use), marginal revenue
(`mr`), marginal cost (`mc-arrows`), the optimal output rule (`rule-name`), plotting at midpoints (`mid-guess`), the MC
and MR curves (`mc-curve`, `mr-line`). Not used: fixed and variable cost (lesson 4), demand, "perfect competition" (the
caption in `mr-line` says only "a later lesson shows when that holds").

### 2.9 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` for `farm`, `hook-guess`, `mid-guess` … `either-or`, `resolve` (wide stages) and `teaser`;
`null` for the table beats (`tr` … `no-exact`, `your-turn`, `your-turn-why`), `resolve` on narrow stages and `takeaway`.

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="margin"]` | `[data-opt="all"]` |
| `max-guess` | options | `[data-opt="q5"]` | `[data-opt="q7"]` |
| `mc-guess` | options | `[data-opt="m16"]` | `[data-opt="m72"]` |
| `sixth-guess` | options | `[data-opt="down2"]` | `[data-opt="up18"]` |
| `mid-guess` | options | `[data-opt="half"]` | `[data-opt="at6"]` |
| `e-guess` | cursor drag | `h.drag([1.25, 0], [6.25, 0])` | `h.drag([1.25, 0], [8.75, 0])` |
| `mr-mc-explore` | explore | `h.drag([2.5, 0], [3.75, 0])`, `h.drag([3.75, 0], [6.25, 0])`, `h.drag([6.25, 0], [8.125, 0])`; after each, `h.problem` unless the counter advanced | none |
| `your-turn` | options (`markWrong`) | `[data-opt="q3"]` | `[data-opt="q4"]` |

Tests the lesson adds: `numbers.test.mjs` pins, through `MICRO.costs` in Node, the TR, TC, profit, MC and net-gain columns
of §2.3, `S.at('mc', 5)` = 18 and `S.qAtPrice(18)` = 5, and the your turn's TC table (MC 8, 10, 13, 17, 21; profit
maximum $12 at 3); `lesson.test.mjs` pins the `q4` explanation in `your-turn-why`, that `e-guess` judges Q = 5 ± 0.5 right
and Q = 7 wrong with the "MC is above $18" after-caption, and the explore's three zones.

### 2.10 Teacher's guide

- **Big idea** (about 22 minutes): a firm finds its best output either by comparing total profit at every quantity or,
  more usefully, by thinking one unit at a time. Each unit is worth making while its marginal revenue is above its
  marginal cost, so profit peaks where MR = MC. Before "how much", a firm asks whether to produce at all, which depends on
  earning at least a normal profit.
- **Concepts and the beats that teach them:**
  - Total revenue and profit by totals: `farm`, `tr`, `tc`, `economic`, `max-guess`, `profit-col`.
  - Marginal analysis, marginal revenue, marginal cost: `need-shortcut`, `marginal`, `principle`, `mr`, `mc-guess`,
    `mc-arrows`.
  - Net gain and the optimal output rule: `sixth-guess`, `net-gain`, `check-totals`, `rule-name`, `no-exact`.
  - The MC and MR curves and the optimal point: `mid-guess`, `mc-curve`, `mr-line`, `e-guess`, `mr-mc-explore`.
  - Whether to produce at all: `either-or`.
  - Practice and the hook: `your-turn`, `your-turn-why`; `hook-guess`, `resolve`.
- **Examples:** the tomato farm at $18 (predict the best output from TR and TC; 5 bushels, $18 of profit; the 5th
  bushel's MC $16; the 6th lowers profit by $2; MC plotted at 5½; MC crosses MR = $18 at 5, point E); the firm at $15
  (3 units).
- **Where students go wrong, and what to say:**
  - Producing where revenue is largest: revenue keeps rising with every bushel, but profit is revenue minus cost.
  - Including the first unit whose MC passes MR (the your turn's 4): that unit costs more than it brings in.
  - Confusing MC with total cost ("the 5th bushel costs $72"): MC is the jump in total cost.
  - Plotting MC at the larger quantity: it belongs to the step, so halfway.
  - Thinking zero economic profit means the farm should quit (recall the restaurant at $32,000).
  - Reading "MR = MC" as "make every unit where MR ≥ MC, then one more".
- **Background:**
  - MR is $18 for every bushel because the farm is one of many small sellers and can sell all it wants at the market
    price; the course takes this up in *Introduction to Perfect Competition*, where the same farm returns. For a firm
    with a downward-sloping demand, MR falls as it sells more (a later unit).
  - The farm's MC first falls, then rises (a "swoosh"); *Firm Costs* explains why (specialization, then diminishing
    returns).
  - With whole-unit data, "MR = MC" may have no exact match; the rule then means "produce up to the last unit with MR
    at least MC". Drawn as a smooth curve, MC crosses MR at that output, here exactly at 5 bushels.
  - The farm's costs are economic costs (implicit included), so its $18 of profit is economic profit, above a normal
    profit.
  - Book order: see *Defining Profit*'s guide; the AP framework puts this rule after production and costs.
  - The course book's other review items on the same farm (the MR of the 3rd unit, the MC of the 1st, the best output)
    and its free-response table (best output 5, where MC = $16 and the 6th unit's MC is $22) make good checks.

### 2.11 Summary (`src/summary.js`)

- **key:** `\mathrm{MR} = \mathrm{MC}` at the profit-maximizing output (MR pink, MC gold), with a second line
  `\text{Profit} = \mathrm{TR} - \mathrm{TC}` (TR pink, TC teal).
- **keep:** (1) "Profit = TR − TC; total revenue TR = P × Q." (2) "Make one more unit while MR > MC; stop where MR = MC."
  (3) "Produce at all only if the best output earns at least a normal profit."
- **hero:** the tomato axes draw; the gold MC swoosh draws left to right; the pink MR = P line draws at $18; E writes at
  (5, $18) and a gray dashed line drops to 5 bushels (about 2.6 s).
- **strip:** none.
- **parts:** "The farm's profit" `farm` (still `profit-col`); "Thinking one more" `need-shortcut` (still `mr`); "Marginal
  cost" `mc-guess` (still `mc-arrows`); "The optimal output rule" `sixth-guess` (still `no-exact`); "MR = MC on a graph"
  `mid-guess` (still `mr-mc-explore`); "Produce at all?" `either-or`; "Your turn" `your-turn` (still `your-turn-why`);
  "The farm's rule" `resolve`.
- **guesses:** `hook-guess` (see `resolve`), `max-guess`, `mc-guess`, `sixth-guess`, `mid-guess`, `e-guess` (`opts: {
  right: 'at 5 bushels', tried: 'elsewhere' }`), `your-turn` (see `your-turn-why`).

### 2.12 The four habits, in summary

| Habit | Where | Within its limit because |
| --- | --- | --- |
| Discover, don't announce | `need-shortcut` → `marginal` before `principle`/`mr`; `mid-guess` before `mc-curve` | 2 and 1 extra beats |
| Color-linked captions | TR, MR, P pink; TC teal; MC gold, from the beat each is named on | at most 3 tinted tokens per caption; profit, Q and E stay white |
| Moving equations | `tr`, `profit-col`, `mr`, `your-turn-why` | one per beat, 2–3 symbols open into numbers, 1–1.4 s |
| Move it and watch | `mr-mc-explore` | one live figure for one claim; the handle stays on the quantity axis inside the plot at every size |

---

## 3. Lesson 3: `micro-03-3-the-production-function`, *The Production Function*

**Folder** `lessons/micro-03-3-the-production-function/`; **page title** "The Production Function"; **quote** Malthus,
"Population, when unchecked…" (part 1 §5; its ask quotes the farm's 19, 17, 15 extra bushels, which match §3.3; no
change). 1 + 27 beats, about 20 minutes.

### 3.1 From the course book

- **A firm turns inputs into output; the production function is the relationship between them** (brief lines 17–20,
  24–26). Used in `inputs`, `table`.
- **The wheat farm: one output (wheat), two inputs (land and labor), equally able workers, 10 acres it cannot change, as
  many workers as it likes** (brief lines 41–51). Used as the HOOK (`farm`) and throughout.
- **Fixed and variable inputs; the short run (at least one input fixed) and the long run (every input can change)**
  (brief lines 27–35, 45–58). Used in `fixed-variable`, `short-long`.
- **The farm's production function: 0–8 workers grow 0, 19, 36, 51, 64, 75, 84, 91, 96 bushels; marginal product of
  labor 19, 17, 15, 13, 11, 9, 7, 5** (the table at brief lines 112–177, rebuilt in §3.3: the worker counts, the bushels
  and the MPL column come out as three separate runs, with the axis numbers of the graph mixed in; the callouts at brief
  lines 66–69 and 75–78, "the 2nd worker adds 17" and "the 7th adds 7", and the text at brief lines 246–248, "from 4 to 5
  workers output rises from 64 to 75", confirm the alignment). Used in `table`, `mp-guess`, `mp-name`, `mp-arrows`, and
  the hook (`hook-guess`, `resolve`).
- **MPL = ΔQ/ΔL, the extra output from one more worker** (brief lines 90–92, 210–231). Used in `mp-name`.
- **The total product curve slopes up and flattens; its slope is the MPL (rise over run: 19 from 0 to 1 worker, 17 from 1
  to 2)** (brief lines 94–106, 179–186, 203–209, 231–242). Used in `tp-points`, `slope-guess`, `slope-is-mp`,
  `slope-explore`.
- **The MPL curve, each value plotted halfway between worker counts (11 at 4½), sloping down** (brief lines 243–264,
  266–302, 419–420). Used in `mp-curve`.
- **Diminishing returns to an input: more of it, all else fixed, and its marginal product falls** (brief lines 284–285,
  308–312, 421–423). Used in `dim-name`.
- **Why: the 10 acres are split among more workers (5 acres each for 2 workers, 3⅓ for 3), so each new worker has less
  land to work with** (brief lines 196–199, 424–428). Used in `why-guess`, `acres-share`.
- **An "other things equal" claim: with 20 acres instead of 10, the total product curve shifts up (TP20 above TP10 except
  at 0 workers) and the MPL curve shifts up too, yet both MPL curves still slope down** (brief lines 429–438, the
  unnumbered two-panel figure at brief lines 314–409, and brief lines 491–498). The figure is lost: only its axis ranges
  (wheat to 160 bushels, MPL to 30 bushels a worker) and its description survive, so TP20 and MPL20 are drawn from values
  fitted to them (§3.3; part 1 §6 item 9, kept by ruling R3). Used in `other-equal`, `land-guess`, `tp20`, `still-dim`.
- **Was Malthus right? With land fixed, each added farmer adds less, so food would fall behind people; better farming
  methods have so far lifted output instead, which doesn't disprove diminishing returns, since that holds with technology
  fixed** (brief lines 440–489). Used in `malthus` (and the quote).
- **The module's review question about an ice maker**: a 10-ton machine (fixed) and electricity (variable), 0–4 kilowatts
  making 0, 1,000, 1,800, 2,400, 2,800 pounds of ice; work out what each added kilowatt adds and whether that
  falls (brief lines 503–529, with the kilowatt column at brief lines 627–632, rebuilt: the two
  columns of the table come out 100 lines apart). Used as the YOUR TURN (the 4th kilowatt's marginal product), numbers
  unchanged.
- **The next module's opening: the same farm pays $400 for its land and $200 a worker** (next brief lines 40–51). Used in
  `teaser`.
- **Left out, to the guide:** the ice maker's bigger machine (brief lines 516–519), the multiple-choice and free-response
  items (brief lines 530–618), the population figures and the 2008 grain-price story from the Malthus box, and the farm
  couple's names.

### 3.2 Arc

- **Hook:** the farm has 4 workers on its 10 acres. If it doubles to 8 workers, does it double its wheat? (`farm`,
  `hook-guess`; held.) **Resolved** in `resolve` (beat 26): 4 workers grow 64 bushels, 8 grow 96, only 1.5 times as much;
  the first four workers added 64 bushels, the next four only 32, because each shares less of the same land.
- **Confession:** none. The `land-guess` beats add a case (more land) but take nothing back.
- **Your turn** (`your-turn`, beat 24): the ice maker's 4th kilowatt. Right: 400 pounds. **Tempting wrong answer: 700
  pounds**, which is 2,800 ÷ 4, the average per kilowatt. Explained in `your-turn-why` (beat 25): "marginal" is what the
  last kilowatt adds, 2,800 − 2,400 = 400.
- **Takeaway** (beat 27); **teaser** (beat 28): next, the farm pays $400 for its land and $200 a worker: what does each
  bushel cost it?

### 3.3 Numbers (every table the lesson shows, with its arithmetic)

**The wheat farm on 10 acres** (brief lines 112–177). MPL of the worker into L = Q − previous Q; acres per worker = 10 ÷
L (shown only for 1–3 workers, as the book does). The book's numbers fit TP = 20L − L² exactly (20 − 1 = 19, 40 − 4 = 36,
…, 160 − 64 = 96), so MPL of the step into L is 21 − 2L and its midpoint value is 20 − 2·(L − ½).

| Workers L | Wheat Q (bushels) | MPL of worker L (Q − previous Q) | plotted at | Acres per worker |
| --- | --- | --- | --- | --- |
| 0 | 0 | — | — | — |
| 1 | 19 | 19 − 0 = 19 | 0.5 | 10 |
| 2 | 36 | 36 − 19 = 17 | 1.5 | 5 |
| 3 | 51 | 51 − 36 = 15 | 2.5 | 3⅓ |
| 4 | 64 | 64 − 51 = 13 | 3.5 | (2.5) |
| 5 | 75 | 75 − 64 = 11 | 4.5 | (2) |
| 6 | 84 | 84 − 75 = 9 | 5.5 | |
| 7 | 91 | 91 − 84 = 7 | 6.5 | |
| 8 | 96 | 96 − 91 = 5 | 7.5 | |

Checks: 19 + 17 + 15 + 13 + 11 + 9 + 7 + 5 = 96 ✓. The hook: workers 1–4 add 19 + 17 + 15 + 13 = 64; workers 5–8 add 11 +
9 + 7 + 5 = 32; 64 + 32 = 96 = 1.5 × 64 ✓. The slope of TP between rows equals the MPL (rise over a run of 1) ✓; at a half
worker, the chord from L − ½ to L + ½ of 20L − L² is 20 − 2L, the MPL line's height there ✓ (so in `slope-explore` the two
readouts agree; at whole-number L the kit's smoothed TP may differ from the quadratic by a few tenths, and both readouts
round to whole bushels).

**20 acres** (fitted values, never stated in a caption; §6 item 4). The book's lost figure shows TP20 above TP10 with a
wheat axis to 160 bushels, and MPL20 above MPL10 with an axis to 30. We use TP20 = 31.5L − 1.5L²:

| Workers L | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| TP20 (bushels) | 0 | 30 | 57 | 81 | 102 | 120 | 135 | 147 | 156 |
| MPL20 of worker L | — | 30 | 27 | 24 | 21 | 18 | 15 | 12 | 9 |
| TP10, for comparison | 0 | 19 | 36 | 51 | 64 | 75 | 84 | 91 | 96 |
| MPL10 | — | 19 | 17 | 15 | 13 | 11 | 9 | 7 | 5 |

Checks: 31.5 − 1.5 = 30; 63 − 6 = 57; 94.5 − 13.5 = 81; 126 − 24 = 102; 157.5 − 37.5 = 120; 189 − 54 = 135; 220.5 −
73.5 = 147; 252 − 96 = 156 ✓. TP20 > TP10 for L ≥ 1 and MPL20 > MPL10 for every worker (30 > 19, …, 12 > 7, 9 > 5) ✓;
MPL20 falls by 3 a worker, so it too slopes down ✓; 156 fits under the 160 axis and 30 is the top of the MPL axis ✓.

**The your turn: the ice maker** (brief lines 523–528, 627–632).

| Electricity (kW) | Ice (pounds) | MP of kW (Q − previous Q) | Average per kW (Q ÷ kW) |
| --- | --- | --- | --- |
| 0 | 0 | — | — |
| 1 | 1,000 | 1,000 | 1,000 |
| 2 | 1,800 | 800 | 900 |
| 3 | 2,400 | 600 | 800 |
| 4 | 2,800 | **400** | **700** |

Right: 400 pounds. Tempting: 700 = 2,800 ÷ 4 (an average, not a marginal value; no kilowatt adds 700). Other options:
2,800 (the total) and 600 (the 3rd kilowatt). The MP column falls by 200 each kilowatt: diminishing returns ✓. Only the
first two columns appear before the answer; the MP column fills in `your-turn-why`.

### 3.4 Colors

| Quantity | Color |
| --- | --- |
| workers, bushels, kilowatts, pounds; the total product curves TP (white, part 1 D14, confirmed here) | white |
| the fixed input: the land ("10 acres", "20 acres"), the ice machine | periwinkle (second use; no fixed cost in this lesson, and lesson 4 makes the land's rent its fixed cost) |
| the variable input: the "labor" and "electricity" tags | lavender (second use; no variable cost here, and lesson 4 makes wages its variable cost) |
| marginal product MPL (arrows, points, the line), the ice maker's MP | gold |
| the learner's picks; revealed truths | yellow; blue |
| axes, ticks, notes, "?" cells, counters; the 10-acre curves once the 20-acre ones arrive (50% opacity, not gray) | gray / dimmed |

Worker outlines in the sketches are white (counts); only the "labor" input tag is lavender.

### 3.5 World

| Figure | Beats | Labor window, ticks | Output window, ticks | Titles | Data → world |
| --- | --- | --- | --- | --- | --- |
| TP (single axes at the origin, `S.tp`) | `tp-points` … `slope-is-mp` | 0–8 workers, every 1 | 0–100 bushels, every 20 (`money: false`) | "Quantity of labor (workers)", "Quantity of wheat (bushels)" | x = 1.25·L, y = 0.06·Q; points (1.25, 1.14), (2.5, 2.16), (3.75, 3.06), (5, 3.84), (6.25, 4.5), (7.5, 5.04), (8.75, 5.46), (10, 5.76) |
| TP and MPL panels (`S.pan = MICRO.panels(scene, { totals: S.tp, units: {…} })`) | `mp-curve` … `still-dim` | 0–8 workers, every 1 (shared) | TP 0–100, then 0–160 every 20, labels every 40 (from `land-guess`); MPL 0–25 every 5, then 0–35 every 5, labels every 10 | units: "Quantity of labor (workers)", "Marginal product (bushels)" | units: x = 1.25·L, y = 0.24·mp, then y = 6·mp/35; MPL points (0.625, 4.56) … (9.375, 1.2); after the window change (0.625, 3.257) … (9.375, 0.857) |

- Schedules: `S.P10 = MICRO.production({ L: [0, 1, 2, 3, 4, 5, 6, 7, 8], Q: [0, 19, 36, 51, 64, 75, 84, 91, 96] })` and
  `S.P20 = MICRO.production({ L: [0, …, 8], Q: [0, 30, 57, 81, 102, 120, 135, 147, 156] })`. Curves:
  `ax.curve('tp', { production: S.P10, label: '\\mathrm{TP}' })` (relabeled `\mathrm{TP}_{10}` in `tp20`), and
  `'mp'` likewise (`\mathrm{MPL}`, then `\mathrm{MPL}_{10}`); the 20-acre curves are labeled `\mathrm{TP}_{20}`,
  `\mathrm{MPL}_{20}`.
- The window change (`land-guess` reveal) is `setWindow` on both panels (1.2 s; kit step 1), so the 10-acre curves visibly
  squeeze down before the 20-acre ones draw.
- The cursor's handle rides on the MPL panel's labor axis at world y = 0 (part 1 §2.6). `S.tbl` (the production table,
  HUD) has cols `l` "L (workers)" header "Workers" (white, `int`), `q` "Wheat Q" (white, `int`), marginal `mp` (of `q`,
  gold, head "MPL", `fmt: 'int'`, `sign: true`); window 4 (3 under 700 px).
- Sketches (`farm`, `inputs`, `fixed-variable`, `short-long`, `acres-share`, `malthus`, `your-turn`, `teaser`) sit in
  (0, 0)–(10, 6).

### 3.6 Habits

- **(a) Need → idea → do** (at most 3 extra beats each):
  - Why marginal product falls: need (`dim-name`'s caption ends: all the workers are equally able, so why?) → idea as a
    question (`why-guess`) → do (`acres-share`). One extra beat.
  - What "all else fixed" means: need (`other-equal`) → idea as a question (`land-guess`: what if the land changes?) → do
    (`tp20`, `still-dim`). Two extra beats.
- **(b) Tint list** (whole tokens, at most three per caption): `MPL` and "marginal product" gold (from `mp-name`); `TP`
  stays white (it is white on screen); "fixed input" periwinkle and "variable input" lavender in `fixed-variable` only;
  `Q`, `L` white.
- **(c) Moving equations** (`CH10.eqs`, one replace per beat, 1–1.4 s):
  - `mp-name`: `\mathrm{MPL} = \dfrac{\Delta Q}{\Delta L}` → `\mathrm{MPL} = \dfrac{75 - 64}{5 - 4} = 11` (75 and 64 fly
    from the table's cells, `extra`).
  - `your-turn-why`: `\mathrm{MP} = \dfrac{\Delta Q}{\Delta \text{kW}}` → `\mathrm{MP} = \dfrac{2{,}800 - 2{,}400}{4 - 3}
    = 400`.
  - `resolve`: `96 \overset{?}{=} 2 \times 64` → `96 = 1.5 \times 64`.
- **(d) Move it and watch:** `slope-explore` (drag; claim: at every number of workers the slope of TP equals the MPL): the
  cursor on the panels with `chord: { key: 'tp', run: 1 }` on the TP panel (its rise labeled) and a mark on the MPL line;
  readouts "slope of TP" (the chord's rise, whole bushels) and "MPL" (the line's height, whole bushels).

### 3.7 Beats

**2 · `farm`** · scene · HOOK
- Source: the farm, its inputs and its fixed land (brief lines 41–51).
- Screen: our sketch: a field (white rectangle) with a periwinkle tag "10 acres"; four white worker outlines stand in it;
  a bundle of wheat beside each.
- Learn: "A wheat farm has 10 acres, and for now it can't get more. To grow more wheat, it can only hire more workers.
  Today it has 4."
- Teach: "Meet the wheat farm and its 4 workers."
- Ask: "What can the farm change, and what can't it?" / Answer: "It can change how many workers it hires; it can't
  change its 10 acres."

**3 · `hook-guess`** · guess · held (judged in `resolve`)
- Source: how output depends on the number of workers (brief lines 196–203).
- Screen: four more worker outlines fade in as dashed shapes ("8?"); `W.options` below.
- Do: `W.options` `double` "Twice as much wheat", `less` "Less than twice as much", `more` "More than twice as much".
  Saved in `ctx.store.hook`.
- Learn: "If the farm doubles its workers from 4 to 8 on the same 10 acres, what happens to its wheat harvest?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll see how wheat depends on workers and check your guess at the end."
- Ask: "Does doubling the workers double the wheat?" / Answer: "Held until `resolve`: no; 4 workers grow 64 bushels and 8
  grow 96, only 1.5 times as much."

**4 · `inputs`** · scene
- Source: inputs into output (brief lines 17–19, 41).
- Screen: the sketch shrinks left; two tags, "land" and "labor", with arrows into a simple box, and an arrow out to
  "wheat".
- Learn: "Every firm turns inputs into output. This farm's inputs are land and labor, the workers' work; its output is
  bushels of wheat."
- Teach: "See the farm's inputs and its output."

**5 · `fixed-variable`** · scene
- Source: fixed and variable inputs (brief lines 27–31, 45–51).
- Screen: the "land" tag turns periwinkle and gets a gray lock icon; the "labor" tag turns lavender with gray "+" and "−"
  keys beside it.
- Learn: "The farm can't change its land for now, so land is a fixed input. It can hire workers any time, so labor is a
  variable input."
- Teach: "Compare the fixed and the variable input."

**6 · `short-long`** · scene
- Source: the two time horizons (brief lines 32–35, 52–58).
- Screen: a gray timeline arrow under the sketch: "now" (land locked) → "later" (the lock opens, a second field outline
  appears dashed).
- Learn: "Given enough time, the farm could buy more land. While some input is fixed, that's the short run; once every
  input can change, the long run."
- Teach: "Compare the short run with the long run."

**7 · `table`** · scene
- Source: the production function (brief lines 24–26, 112–177, 196–203).
- Screen: `S.tbl` with "Workers" and "Wheat Q" rows 0–3 writing in (0, 19, 36, 51).
- Learn: "On its 10 acres, 1 worker grows 19 bushels, 2 grow 36, 3 grow 51. This workers-to-wheat list is the farm's
  production function."
- Teach: "Read the farm's workers-to-wheat table."

**8 · `mp-guess`** · guess
- Source: the 5th worker's extra output (brief lines 246–248, 419).
- Screen: the table scrolls to rows 4–5 (64, 75); between them a gold arrow with a gray "?".
- Do: `W.options` `m11` "11 bushels", `m75` "75 bushels", `m19` "19 bushels".
- Check: right `m11`; wrong `m75`.
- Learn: "4 workers grow 64 bushels and 5 workers grow 75. How much extra wheat does the 5th worker add?"
- Teach: "Tap one of the three boxes below."
- After (`m11`): "Right: 75 − 64 = 11 bushels. That's what the 5th worker adds on top of the first four."
- After (`m75`): "75 bushels is what all 5 workers grow together. The 5th alone adds the jump: 75 − 64 = 11."
- After (`m19`): "19 is what the 1st worker added. By the 5th, the jump is only 75 − 64 = 11 bushels."
- Ask: "How many extra bushels does the 5th worker add?" / Answer: "11 = 75 − 64: the 5th worker's marginal product."

**9 · `mp-name`** · reveal
- Source: the marginal product of labor (brief lines 90–92, 210–231).
- Screen: the "?" becomes "+11"; the TMT of §3.6 (c) `mp-name`.
- Learn: "Like marginal cost, it's a \"one more\" amount. MPL = ΔQ/ΔL is the marginal product of labor: the change in
  output from one more worker."
- Teach: "Watch the numbers slot into the formula."

**10 · `mp-arrows`** · reveal
- Source: the MPL column (brief lines 112–177, 240–242).
- Screen: gold `mp` arrows fill in for every step, +19, +17, +15, +13, +11, +9, +7, +5, as the window scrolls down
  through rows 0–8.
- Learn: "Down the list, each new worker adds less: 19 bushels, then 17, then 15, and the 8th worker adds only 5."
- Teach: "Watch each worker's extra wheat shrink."

**11 · `tp-points`** · reveal
- Source: the total product curve (brief lines 94–106, 184–186, 203–207).
- Screen: `S.tp` axes draw; row by row a copy of (L, Q) drops from the table to its white point
  (`tbl.dropAll(S.tp, { q: 'l', c: 'q' })`); the white curve draws through them, labeled `\mathrm{TP}`.
- Learn: "Each row becomes a point: workers across, wheat up. Joined, they make the total product curve, TP."
- Teach: "Watch each row drop onto the graph."

**12 · `slope-guess`** · guess
- Source: the curve's changing slope (brief lines 184–186, 208–209).
- Screen: the TP curve alone; the table hides.
- Do: `W.options` `flatter` "It gets flatter", `steeper` "It gets steeper", `straight` "It stays straight".
- Check: right `flatter`; wrong `steeper`.
- Learn: "Follow the TP curve from 0 workers to 8. As the farm hires more workers, how does the curve's slope change?"
- Teach: "Tap one of the three boxes below."
- After (`flatter`): "Right: each step across is one more worker, but each climbs fewer bushels: 19, then 17, then 15. So it
  flattens."
- After (`steeper`): "Each worker adds fewer bushels than the last, so each step climbs less. The curve flattens."
- After (`straight`): "It would be straight if every worker added the same wheat. They add less and less, so it bends
  over."
- Ask: "How does the TP curve's slope change as workers are added, and why?" / Answer: "It flattens:
  each one-worker step rises by fewer bushels (19, 17, 15, …)."

**13 · `slope-is-mp`** · reveal
- Source: the slope of TP is the MPL (brief lines 231–239).
- Screen: `S.tp.legs` on the step 0→1 (run "1 worker" white, rise "19" gold), then on 7→8 (run "1 worker", rise "5"
  gold).
- Learn: "Slope is rise over run. From 0 to 1 worker the curve rises 19 bushels; from 7 to 8, just 5. The slope of TP is
  the MPL."
- Teach: "Compare the first and last steps' rises."

**14 · `mp-curve`** · reveal
- Source: the MPL curve, plotted halfway (brief lines 243–264, 419–420).
- Screen: `MICRO.panels` adopts `S.tp` (it moves to its slot) and draws the MPL panel at the origin (0–25); the table's
  arrows drop one by one to gold points at 0.5, 1.5, … 7.5 (`tbl.dropArrow('mp', i, S.pan.units)`); the gold MPL line
  draws through them, labeled `\mathrm{MPL}`.
- Learn: "As with marginal cost, each MPL goes halfway between its two worker counts: the 5th worker's 11 at 4½. The MPL
  curve slopes down."
- Teach: "Watch each arrow drop onto the MPL graph."

**15 · `slope-explore`** · explore (habit d)
- Source: slope of TP = MPL at every point (brief lines 231–239).
- Screen: `MICRO.cursor(S.pan, { q: 0.5, snap: 0.5, range: [0.5, 7.5], schedule: S.P10, chord: { key: 'tp', run: 1 },
  marks: ['mp'], readout: [{ id: 'slope', tex: '\\text{slope of TP}', value: (l) => P.at('tp', l + 0.5) − P.at('tp',
  l − 0.5), fmt: 'int' }, { id: 'mpl', tex: '\\mathrm{MPL}', value: 'mp', color: gold, fmt: 'int' }] })` (white handle;
  §5 K2 for production keys).
- Do: drag the handle. Done: three releases at worker counts at least 1 apart (gray counter "spots: 1 of 3").
- Learn: "Drag the cursor along the workers axis. Compare the TP curve's slope over one worker with the MPL below it."
- Teach: "Drag the white dot along the workers axis."
- After (done): "They match everywhere: the slope of TP is the MPL. As MPL falls, the TP curve flattens."

**16 · `dim-name`** · reveal (need)
- Source: diminishing returns (brief lines 284–285, 308–312, 421–423).
- Screen: the MPL line flashes; `CH10.card` "diminishing returns" (§4).
- Learn: "When more of one input, all else fixed, makes its marginal product fall, that's diminishing returns. But the
  workers are equally able. So why?"
- Teach: "Read the card: diminishing returns."

**17 · `why-guess`** · guess (idea)
- Source: why diminishing returns happen here (brief lines 42–44, 424–428).
- Screen: the panels dim; the field sketch returns with its workers.
- Do: `W.options` `land` "Each shares less of the 10 acres", `skill` "Later hires are less skilled", `tired` "Workers
  get tired as they're added".
- Check: right `land`; wrong `skill`.
- Learn: "Every worker on this farm is just as able as the others. So why does each new one add less wheat?"
- Teach: "Tap one of the three boxes below."
- After (`land`): "Right: the land doesn't grow. Each new worker has a smaller share of the same 10 acres to work."
- After (`skill`): "The workers are all equally able. What changes is the land each one has: the same 10 acres split more
  ways."
- After (`tired`): "Adding a worker doesn't tire the others. What shrinks is each one's share of the 10 fixed acres."
- Ask: "Why does each added worker add less?" / Answer: "The land is fixed: each new worker works a smaller share of the
  same 10 acres, so adds less output."

**18 · `acres-share`** · reveal
- Source: the 10 acres divided among workers (brief lines 196–199).
- Screen: the field divides with gray lines: 1 worker "10 acres", then 2 workers "5 acres each", then 3 workers "3⅓
  acres each" (periwinkle labels).
- Learn: "1 worker farms all 10 acres; 2 get 5 acres each; 3 get 3⅓. Each new worker has less land, so adds less wheat."
- Teach: "Watch the 10 acres split among more workers."

**19 · `other-equal`** · scene (need)
- Source: diminishing returns is an "other things equal" claim (brief lines 429–432).
- Screen: the panels return; a gray note "land: 10 acres" pinned to both curves.
- Learn: "So diminishing returns holds while everything else stays fixed, here the 10 acres. What happens if the land
  changes too?"
- Teach: "Note what was held fixed."

**20 · `land-guess`** · guess
- Source: the 20-acre curves (brief lines 433–438).
- Screen: the field sketch's tag changes to "20 acres" (periwinkle), shown small above the panels.
- Do: `W.options` `up` "It shifts up", `down` "It shifts down", `same` "It stays the same".
- Check: right `up`; wrong `same`.
- Learn: "The farm doubles its land to 20 acres. With the same workers as before, how does its TP curve
  change?"
- Teach: "Tap one of the three boxes below."
- After (`up`): "Right: with more land each worker grows more wheat, so the whole TP curve moves up."
- After (`same`): "More land gives each worker more to farm, so every number of workers grows more wheat. TP moves up."
- After (`down`): "More land can only help each worker grow more wheat. The TP curve moves up, not down."
- On reveal: both panels' windows change (§3.5), then `tp20` draws.
- Ask: "If the fixed input grows from 10 to 20 acres, what happens to the TP curve?" / Answer: "It shifts up: any
  number of workers (above zero) grows more wheat on more land."

**21 · `tp20`** · reveal
- Source: the two-panel figure (brief lines 383–409, 434–438).
- Screen: the 10-acre curves dim to 50% and are relabeled `\mathrm{TP}_{10}`, `\mathrm{MPL}_{10}`; the white
  `\mathrm{TP}_{20}` curve draws above TP10; the gold `\mathrm{MPL}_{20}` line draws above MPL10.
- Learn: "With 20 acres, TP sits above the 10-acre curve at every number of workers, and so does MPL: each worker has
  more land to work."
- Teach: "Compare the 20-acre curves with the 10-acre ones."

**22 · `still-dim`** · reveal
- Source: both MPL curves still slope down (brief lines 491–498).
- Screen: MPL20 flashes; gray down-arrows ride along both MPL lines.
- Learn: "But MPL still falls on 20 acres: the land is fixed again, just bigger. Changing a fixed input shifts both
  curves; it doesn't end diminishing returns."
- Teach: "Watch both MPL curves fall."

**23 · `malthus`** · scene
- Source: the Malthus box (brief lines 440–489).
- Screen: the panels fade; a simple sketch: a row of people outlines growing longer beside a field of fixed size, a gray
  "1798"; then a gray up-arrow labeled "better farming methods" lifts a TP curve icon.
- Learn: "In 1798 Malthus feared that on fixed land food would fall behind people. Better farming methods have lifted the
  curves instead, so far."
- Teach: "Recall the quote: Malthus and fixed land."

**24 · `your-turn`** · your turn · YOUR TURN
- Source: the module's review question about an ice maker (brief lines 503–529, 627–632), numbers unchanged.
- Screen: a sketch of a box-shaped machine with a periwinkle tag "10-ton machine (fixed)" and a lavender tag
  "electricity (variable)"; `MICRO.table` (`yt`) with cols `kw` "kW" (white) and `ice` "Ice (lb)" (white), rows 0–4 (3
  rows at a time on phones, pager keys); `W.options` below.
- Do: `W.options` `m400` "400 pounds", `m700` "700 pounds", `m2800` "2,800 pounds", `m600` "600 pounds";
  `markWrong: true`.
- Check: right `m400`; wrong `m700`.
- Learn: "Your turn. An ice maker has one machine and adds electricity, in kilowatts. How much extra ice does the 4th
  kilowatt make?"
- Teach: "Tap one of the four boxes below."
- After (`m400`): "Right: 2,800 − 2,400 = 400 pounds. Each kilowatt adds less, 1,000, 800, 600, 400: diminishing
  returns."
- After (`m700`): (✗) "Close, but that isn't what the 4th kilowatt adds. Next beat: why 700 is the tempting answer."
- After (`m2800`): (✗) "2,800 pounds is all the ice from 4 kilowatts. The 4th alone adds 2,800 − 2,400 = 400."
- After (`m600`): (✗) "600 is what the 3rd kilowatt adds (2,400 − 1,800). The 4th adds less: 400."
- Ask: "How much ice does the 4th kilowatt add, and does the ice maker show diminishing returns?" / Answer:
  "400 pounds (2,800 − 2,400); yes, the marginal products 1,000, 800, 600, 400 fall as electricity is added with the
  machine fixed."

**25 · `your-turn-why`** · reveal
- Source: the same question.
- Screen: a gray note `2{,}800 \div 4 = 700` (struck through in gray after 1 s); the gold MP arrows fill the table:
  +1,000, +800, +600, +400; the TMT of §3.6 (c) `your-turn-why`.
- Learn: "700 is tempting: it's 2,800 ÷ 4, the average per kilowatt. But marginal means the last one: 2,800 − 2,400 =
  400 pounds."
- Teach: "Compare the average with the last kilowatt."

**26 · `resolve`** · reveal · HOOK RESOLVED (judges `hook-guess`)
- Source: the farm's table (§3.3).
- Screen: the panels return with TP10 only (the 20-acre curves leave; TP10 back to full white, window back to 0–100);
  gray guides at L = 4 (64) and L = 8 (96); the TMT of §3.6 (c) `resolve`. The `hook-guess` boxes return with the saved
  pick; `less` framed blue (✓ if it was the pick).
- Learn: "Back to the farm: 4 workers grow 64 bushels, 8 grow 96, only 1.5 times as much. The last four add 32
  bushels, the first four added 64."
- Teach: "Compare your guess with the blue answer."

**27 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`, four items:
  1. "A production function links inputs to output. In the short run some input is fixed; in the long run none is."
  2. "MPL = ΔQ/ΔL, the marginal product of labor, is what one more worker adds. It is the slope of TP."
  3. "Diminishing returns: with other inputs fixed, each added unit of an input adds less, so TP flattens and MPL
     falls."
  4. "More of the fixed input shifts TP and MPL up, but MPL still falls."
- Learn: "Four things to keep from this lesson."
- Teach: "Read the four points to keep."

**28 · `teaser`** · scene · TEASER
- Source: the next module's opening (next brief lines 40–51).
- Screen: the field sketch with a periwinkle tag "land: $400" and a lavender tag "$200 a worker"; a gray "$ per
  bushel?" over the wheat.
- Learn: "Next: the farm pays $400 for its land and $200 for each worker. What does each bushel of wheat cost it?"
- Teach: "Next: Firm Costs"

### 3.8 Already taught, for lesson 3

Earlier lessons: *Defining Profit* (costs, profit) and *Profit Maximization* ("marginal" as "one more", Δ as "change in",
marginal cost, plotting a marginal value halfway between quantities). Lesson 3 recalls each of these on screen in a
phrase where it uses them ("Like marginal cost, it's a 'one more' amount", `mp-name`; "As with marginal cost, each MPL goes
halfway", `mp-curve`) so the lesson also works for a class that takes it first (book-order note, §3.10). New here, each
shown before it is named: input and output, production function, fixed and variable input, short run and long run,
marginal product of labor, total product curve, diminishing returns, "other things equal". Slope as rise over run is
high-school algebra (part 1 §2.8).

### 3.9 Interactions (`check.config.mjs`)

`figure`: `[[0, 0], [10, 6]]` for every beat with a sketch or axes on stage (`farm` … `short-long`, `tp-points` …
`malthus`, `resolve`, `teaser`); `null` for `table` … `mp-arrows` (the table alone), `your-turn`, `your-turn-why` while
the table is centered on narrow stages (the builder returns the box while the machine sketch is on stage), and
`takeaway`.

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `hook-guess` | options (held) | `[data-opt="less"]` | `[data-opt="double"]` |
| `mp-guess` | options | `[data-opt="m11"]` | `[data-opt="m75"]` |
| `slope-guess` | options | `[data-opt="flatter"]` | `[data-opt="steeper"]` |
| `slope-explore` | explore | `h.drag([0.625, 0], [3.125, 0])`, `h.drag([3.125, 0], [6.875, 0])`, `h.drag([6.875, 0], [8.75, 0])` (L = 2.5, 5.5, 7); after each, `h.problem` unless the counter advanced | none |
| `why-guess` | options | `[data-opt="land"]` | `[data-opt="skill"]` |
| `land-guess` | options | `[data-opt="up"]` | `[data-opt="same"]` |
| `your-turn` | options (`markWrong`) | `[data-opt="m400"]` | `[data-opt="m700"]` |

Tests the lesson adds: `numbers.test.mjs` pins, through `MICRO.production` in Node, the 10-acre rows and steps (MPL 19 …
5 at 0.5 … 7.5), `P.at('mp', 4.5)` = 11, the chord readout equal to the MPL at every half worker from 0.5 to 7.5 (exactly)
and within 0.5 at whole workers, the 20-acre rows of §3.3 (TP20 > TP10 and MPL20 > MPL10 at every worker), and the ice
maker's MP column (1,000, 800, 600, 400) and average 700; `lesson.test.mjs` pins the `m700` explanation in
`your-turn-why` and the explore's three-release rule.

### 3.10 Teacher's guide

- **Big idea** (about 20 minutes): a firm's production function says how much output its inputs make. In the short run
  some input is fixed, so adding more of a variable input runs into diminishing returns: each added worker adds less
  (the marginal product falls), and the total product curve flattens. More of the fixed input shifts both curves up, but
  diminishing returns remains. This is where the rising costs of the next lesson come from.
- **Concepts and the beats that teach them:**
  - Inputs, output, fixed and variable inputs, short and long run: `farm`, `inputs`, `fixed-variable`, `short-long`.
  - The production function and MPL: `table`, `mp-guess`, `mp-name`, `mp-arrows`.
  - The total product curve, its slope, the MPL curve: `tp-points`, `slope-guess`, `slope-is-mp`, `mp-curve`,
    `slope-explore`.
  - Diminishing returns and why: `dim-name`, `why-guess`, `acres-share`.
  - Other things equal; more land; Malthus: `other-equal`, `land-guess`, `tp20`, `still-dim`, `malthus`.
  - Practice and the hook: `your-turn`, `your-turn-why`; `hook-guess`, `resolve`.
- **Examples:** the wheat farm on 10 acres (predict the 5th worker's extra wheat, 11 bushels; the TP curve flattens; the
  slope matches the MPL; why: less land each; 20 acres shifts both curves up; doubling workers from 4 to 8 grows 1.5
  times the wheat); the ice maker (the 4th kilowatt adds 400 pounds).
- **Where students go wrong, and what to say:**
  - Saying output falls under diminishing returns: total output still rises; what falls is the extra output from each
    added worker.
  - Confusing marginal and average product (the your turn's 700): marginal is what the last unit adds.
  - Drawing TP as steepening, or MPL as rising: diminishing returns makes TP flatten and MPL fall.
  - Blaming worse workers: the model assumes identical workers; the fixed land is the reason.
  - Thinking more land ends diminishing returns: it shifts the curves up, but with land fixed at any size, MPL still
    falls.
  - Plotting MPL at the larger worker count instead of halfway.
- **Background:**
  - Book order: this course follows the course book, which teaches profit (*Defining Profit*, *Profit Maximization*)
    before production; the AP framework lists production (and costs) first. Classes following the framework can take
    this lesson first: where it uses "marginal" or Δ from *Profit Maximization*, it says what they mean on screen.
  - The farm's numbers fit TP = 20L − L² exactly, so its MPL falls by 2 bushels per worker; real data falls less evenly.
  - The 20-acre curves are drawn from values fitted to the course book's unlabeled figure (TP20 reaching 156 bushels with
    8 workers; MPL20 from 30 down to 9). Only their position matters: above the 10-acre curves, MPL still falling.
  - The ice maker's question goes on: a machine 50% bigger that doubles output at every kilowatt gives 0, 2,000, 3,600,
    4,800, 5,600 pounds, with marginal products 2,000, 1,600, 1,200, 800: still diminishing. A good extension.
  - Malthus (1798) argued that with land fixed, food would fall behind a growing population. World population grew many
    times over since, yet most people eat better, because new farming methods shifted the production function up.
    Diminishing returns still holds with methods unchanged; the AP exam's "other things equal" questions test exactly
    this.
  - The next lesson turns this table into costs: with $200 a worker, the cost of each extra bushel is $200 divided by
    the MPL, so falling MPL means rising marginal cost.

### 3.11 Summary (`src/summary.js`)

- **key:** `\mathrm{MPL} = \dfrac{\Delta Q}{\Delta L}` = the slope of TP (MPL gold), with a second line "diminishing
  returns: MPL falls as L grows, other inputs fixed".
- **keep:** (1) "A production function links inputs to output; in the short run at least one input is fixed." (2) "MPL =
  ΔQ/ΔL is the total product curve's slope." (3) "With a fixed input, each added worker adds less: TP flattens and
  MPL falls."
- **hero:** the TP axes draw; the white TP curve draws while gold rise marks on one-worker steps shrink (19 … 5); the
  gold MPL line draws falling in the panel below or beside (about 2.6 s).
- **strip:** none.
- **parts:** "Inputs and output" `farm` (still `short-long`); "The production function" `table` (still `mp-arrows`);
  "The total product curve" `tp-points` (still `slope-is-mp`); "The MPL curve" `mp-curve` (still `slope-explore`);
  "Diminishing returns" `dim-name` (still `acres-share`); "More land" `other-equal` (still `malthus`); "Your turn"
  `your-turn` (still `your-turn-why`); "Doubling the workers" `resolve`.
- **guesses:** `hook-guess` (see `resolve`), `mp-guess`, `slope-guess`, `why-guess`, `land-guess`, `your-turn` (see
  `your-turn-why`).

### 3.12 The four habits, in summary

| Habit | Where | Within its limit because |
| --- | --- | --- |
| Discover, don't announce | `dim-name`'s "why?" → `why-guess` before `acres-share`; `other-equal` → `land-guess` before `tp20` | 1 and 2 extra beats |
| Color-linked captions | MPL gold from `mp-name`; "fixed input" periwinkle and "variable input" lavender in their naming beat | at most 3 tinted tokens per caption; TP, workers and bushels stay white |
| Moving equations | `mp-name`, `your-turn-why`, `resolve` | one per beat, 2–3 symbols change, 1–1.4 s |
| Move it and watch | `slope-explore` | one live figure for one claim; the handle stays on the workers axis inside the MPL panel at every size |

---

## 4. Names given on screen (added to part 1 §2.2's table)

Each keeps this wording wherever it appears in the unit. Card texts are ours (`CH10.card`: name at most 48 characters,
text at most 240).

| Name (caption and screen) | Where it is named | Card text (our words) |
| --- | --- | --- |
| total revenue, TR; profit; total cost, TC | 1 (`cafe`, `profit-define`); 2 recalls with TR = P × Q | — |
| explicit cost; implicit cost | 1 (`explicit`; `implicit`, card) | **explicit cost / implicit cost**: Explicit cost: a cost paid in money. Implicit cost: a cost paid by giving something up, measured by what it would have been worth in dollars. |
| opportunity cost | 1 (`opp-cost`, caption) | — |
| depreciation; capital; implicit cost of capital | 1 (`depreciation`, `capital`, captions) | — |
| accounting profit | 1 (`acct-name`) | **accounting profit**: Total revenue minus explicit costs and depreciation. It is the profit a business reports on its tax forms. |
| economic profit; loss | 1 (`econ-reveal`, `loss-means`, captions) | — |
| normal profit | 1 (`normal-name`) | **normal profit**: An economic profit of zero. The firm's resources earn exactly what they would in their next best use, so it has no reason to move them. |
| What economic profit says | 1 (`signals`) | **What economic profit says**: Above zero: this is the best use of the firm's resources. Zero, a normal profit: as good as the next best use. Below zero: another use would pay more. |
| marginal | 2 (`marginal`, caption) | — |
| principle of marginal analysis | 2 (`principle`) | **principle of marginal analysis**: Keep doing something as long as one more unit of it adds more benefit than cost. Stop where the marginal benefit equals the marginal cost. |
| marginal revenue, MR; marginal cost, MC; net gain | 2 (`mr`, `mc-arrows`, `net-gain`); lesson 4 recalls MC on the salsa maker | — |
| optimal output rule | 2 (`rule-name`) | **optimal output rule**: Profit is largest at the output where the last unit's marginal revenue equals its marginal cost, MR = MC. With whole units: make every unit whose MR is at least its MC. |
| Two questions | 2 (`either-or`) | **Two questions**: 1. Produce at all? Only if the best output earns at least a normal profit. 2. How much? Where MR = MC. |
| marginal cost curve; marginal revenue curve; MR = P | 2 (`mc-curve`, `mr-line`) | — |
| input; output; production function | 3 (`inputs`, `table`); lesson 4 recalls it | — |
| fixed input; variable input; short run; long run | 3 (`fixed-variable`, `short-long`); lesson 5 builds on the long run | — |
| marginal product of labor, MPL; total product curve, TP | 3 (`mp-name`, `tp-points`) | — |
| diminishing returns | 3 (`dim-name`); lesson 4 recalls it | **diminishing returns**: When more of one input is added while every other input stays fixed, and each added unit adds less output than the last, there are diminishing returns to that input. |
| other things equal | 3 (`other-equal`, caption) | — |

## 5. Kit additions needed

Two, both small, both inside existing `MICRO` functions (no new names). Everything else these lessons draw is in part 1
§4 (steps 1 and 2) or is lesson-local (`figures.js`: the sketches; lesson 1's `FIG.tweenValue`; the outcome labels under
lesson 2's hook boxes, placed from `W.options`' `rect(id)`).

- **K1 `MICRO.cursor` `compare` takes a non-schedule value** [lesson 2, `mr-mc-explore`]. `compare: [A, B]`, where each
  of A and B is either a schedule key (as in part 1 §4.6) or an object `{ tex, fn: (q) => number, color }`. The chip
  reads `"<A> > <B>"`, `"<A> = <B>"` (when |A − B| ≤ 0.5% of |B|) or `"<A> < <B>"`, each name in its color (a key's from
  `MICRO.COLORS`, an object's `color`). `[data-compare]` text as now. Test (salsa-style unit test in
  `micro-ui.test.mjs`, tomato schedule): `compare: [{ tex: '\\mathrm{MR}', fn: () => 18, color: '#EE8FC6' }, 'mc']` reads
  "MR > MC" at q = 3, "MR = MC" at q = 5, "MR < MC" at q = 6.5.
- **K2 `MICRO.cursor` and `MICRO.table` accept a production schedule's keys** [lesson 3, `mp-curve`, `slope-explore`].
  With `schedule: P` (a `MICRO.production`), the keys `'tp'` and `'mp'` are valid in `marks`, in `readout[].value`, and
  in `chord` (`{ key: 'tp', run: 1 }`); `'tp'` belongs to the totals panel and `'mp'` to the per-unit panel, as `'tc'` and
  `'mc'` do; the handle's `aria-valuetext` reads "L = 4.5, MPL 11". `tbl.dropArrow(marginalId, i, ax)` plots at the step's
  `at` for a production table as for a cost table. Part 1 §4.6 shows only cost keys; this says the production keys work
  the same way. Test: on the 10-acre schedule, the chord's labeled rise at l = 4.5 is 11 and the `mp` mark sits at
  (4.5, 11).

Kit usage by these lessons (for the kit lane's step 2 check): lesson 1: `fmt` only (plus `COLORS`); lesson 2: `costs`
(table form, `steps`, `at`, `qAtPrice`), `table` (marginal arrows, `dropArrow`, pager, `hideCol`, `narrowCols`), `axes`,
`curve`, `point`, `vline`, `cursor` (guess and explore, K1), `priceLine` (static, custom label); lesson 3: `production`,
`table` (`dropAll`, `dropArrow`), `axes` (`money: false`, `setWindow`), `legs`, `panels`, `cursor` (K2).

## 6. Not in the book

Teaching models and numbers these lessons show that the course book does not, beyond the allowed changes. Part 1 §6 items
7 and 8 stay **cut** and are not used: lesson 1 has no dollar bars (the ledger and moving equations carry the
comparison), and lesson 2 has no profit-against-quantity curve (the profit column and the MR = MC crossing carry it).
Part 1 item 9 is used as item 4 below.

| # | Lesson | What | Recommendation |
| --- | --- | --- | --- |
| 1 | 1 | **A third chef salary, $32,000**, between the book's two cases ($34,000 and $30,000), giving the restaurant an economic profit of exactly $0, so normal profit is shown with the lesson's own example (`case-sweep`, `normal-guess`). The book defines normal profit with no number. | **Keep.** A changed number inside the book's own example; the guide says it is ours. |
| 2 | 1 | The book's profit table built row by row as a ledger, and `case-sweep` counting smoothly from the book's Case 1 to Case 2 with a "better elsewhere / normal profit / stay open" tag. | **Keep.** The book's table shown in a new way (an animated count, no new chart type); it carries the lesson's one "move it and watch". |
| 3 | 2 | The book's per-bushel table (MC, MR, net gain) shown as its own table beside the totals, and the cursor's MR and MC readouts with the "MR > MC" chip on the book's MC/MR figure. | **Keep.** The book's own table and figure in a new way. |
| 4 | 3 | **The 20-acre curves' values** (TP20 = 0, 30, 57, 81, 102, 120, 135, 147, 156; MPL20 = 30, 27, 24, 21, 18, 15, 12, 9), fitted to the book's lost two-panel figure (its axis ranges and its description: TP20 above TP10, MPL20 above MPL10, both MPL curves falling). Never quoted in a caption. | **Keep**, per ruling R3 on part 1 item 9. The alternative, an unnumbered sketch, would have to be hand-drawn, which part 1 §2.7 forbids. |
| 5 | 3 | `slope-explore`: a chord on TP over one worker with its rise as a readout beside the MPL readout. | **Keep.** A measurement of the book's own curve (its slope), the claim the book states. |
| 6 | 2 | The hook's three stopping rules ("as many as it can sell", "once revenue covers cost", "when one more costs over $18") and the outcome of each, read off the book's table. | **Keep.** Wrong choices for the book's own question (allowed); every outcome is a row of the book's table. |
| 7 | 3 | The hook's question "does doubling the workers from 4 to 8 double the wheat?" The book doesn't ask it; its table answers it (64 → 96). | **Keep.** A question asked of the book's own numbers; it previews the lesson's idea in everyday terms. |
| 8 | 1–3 | Our sketches: the forking road, the restaurant and its tags, the T-shirt table, the tomato field and baskets, the wheat field divided among workers, the ice machine, the row of people beside a fixed field (Malthus). | **Keep.** Simple outlines of the book's own scenes (part 1 §2.7); the book's photographs and cartoon are not redrawn. |

## 7. Decisions

Each settles an open question, says why, and what it costs if wrong. "For the orchestrator" marks the ones to rule on.

- **D-P2-1 Scope.** Lessons 1–3 in full, two kit additions, the not-in-book list and these decisions. Nothing in part 1
  changes. *If wrong:* part 3 is unaffected; only the three lessons here.
- **D-P2-2 Lesson 1 has no axes and no `MICRO.table`; its money lives in a `CH10.readout` ledger and `CH10.eqs`.**
  *Why:* the restaurant's lines ("Accounting profit", "Chef pay given up") are far over the table's 10-character cells,
  a ledger of label = amount reads like the book's own table, and a readout's values can be live functions for
  `case-sweep`. Part 1 §4.12 expected lesson 1 to use `table`; it needs only `fmt`. *If wrong:* a `MICRO.table` with a
  wide label column would need a kit change; the beats stay the same.
- **D-P2-3 Lesson 1 colors: explicit costs periwinkle, implicit costs lavender, total cost teal** (second uses of FC's and
  VC's colors; neither is in the lesson). *Why:* the palette has no free color; explicit + implicit = total cost mirrors
  FC + VC = TC, which lesson 4 draws in the same colors, and teal keeps TC's meaning. *If wrong:* a student might tie
  "explicit" to "fixed" (they are different ideas). The alternative is explicit white and implicit lavender only, one
  tint list change. **For the orchestrator.**
- **D-P2-4 Lesson 1's hook (the cost of college) is held across the restaurant and resolved at the end.** *Why:* the
  college is the module's everyday opening; the restaurant teaches the vocabulary (explicit, implicit, opportunity cost)
  that answers it, as the pilot holds its farm hook across the salsa maker. The opportunity-cost beat uses the owner's
  chef job, not the college, so the hook isn't answered early. *If wrong:* judge the hook right after `implicit`; one
  beat moves.
- **D-P2-5 Lesson 1's confession** takes back `acct-name`'s "by this count, the restaurant is profitable". *Why:* the
  lesson does say it, and the module itself makes the same turn; it is the one take-back in lessons 1–3. *If wrong:*
  `confess` becomes a plain "But that count left something out" caption.
- **D-P2-6 Lesson 1's your turn: the T-shirt seller** (right: accounting $500, economic $484; tempting: $500 and $500).
  *Why:* it is the module's own review question, close to a high schooler's life, and its tempting answer is exactly the
  lesson's central mistake (ignoring an implicit cost). *If wrong:* the review question with an accounting profit of
  $25,000 and $25,000 of implicit costs (economic profit $0, a normal profit) can replace beats 25–26.
- **D-P2-7 Lesson 2's held hook is a stopping rule, not a number.** *Why:* part 1 §2.1 holds the hook to the end, but the
  module's first table shows the best number (5 bushels) in the lesson's first third; the rule is what the second half
  builds, and `resolve` judges it with the table's own outcomes. *If wrong:* make the hook a number (2, 5 or 7 bushels)
  judged at `profit-col` and let `resolve` restate the rule; the beat count is unchanged. **For the orchestrator.**
- **D-P2-8 The tomato farm's numbers are the course book's, unchanged, for part 3 to match.** Q 0–7 bushels; TC $14, $30,
  $36, $44, $56, $72, $92, $116; price $18, TR = 18·Q; profit −$14, −$12, $0, $10, $16, $18, $16, $10; MC $16, $6, $8, $12,
  $16, $20, $24, plotted at 0.5 … 6.5; best output 5 bushels with $18 of profit; the drawn MC reads exactly $18 at 5
  (`S.qAtPrice(18)` = 5) and passes (3, $10) and (4, $14). Implied for lessons 7–9 (lesson 2 never shows them): fixed cost
  $14 (TC at zero output); VC $0, $16, $22, $30, $42, $58, $78, $102; AVC lowest $10 at 3 bushels; ATC lowest $14 at 4
  bushels, as part 1's quotes for lessons 8–9 and its kit tests already assume. Lesson 2's MC/MR graph uses quantity 0–8
  and $0–$30 (x = 1.25·q, y = 0.2·c); part 3 may choose its own windows. Lesson 2 calls the $14 only "the cost at zero
  bushels" and leaves fixed cost to lesson 4.
- **D-P2-9 Lesson 2 is the course's first use of "marginal", Δ, marginal cost and plotting at midpoints** (with its own
  `mid-guess`). Lesson 4, the pilot, was planned before lesson 2 and re-teaches these on the salsa maker (`mc-define`,
  `mc-formula`, `mid-guess`). *Recommend* leaving lesson 4 as built: its captions read as recall ("That's marginal cost,
  MC"), and its `mid-guess` becomes a second-example check of the same convention. *If the orchestrator wants no
  overlap:* lesson 4's `mid-guess` becomes a plain reveal, a pilot change. **For the orchestrator.**
- **D-P2-10 Lesson 2's your turn: the firm selling at $15** (right 3 units; tempting 4). *Why:* the module's own review
  question with numbers different from the lesson's farm (the module's multiple-choice items reuse the farm's table and
  would repeat the lesson), and 4 is the classic "include the unit where MC passes MR" mistake. *If wrong:* the module's
  free-response table (answer 5 units) can replace beats 26–27.
- **D-P2-11 Lesson 2's MR line is labeled "MR = P"**, the book's label, through `MICRO.priceLine`'s `label` option, not
  the kit's default "P = MR = D". *Why:* demand and perfect competition come in lesson 7; `mr-line` says only that "a
  later lesson shows when that holds".
- **D-P2-12 Tolerances:** lesson 2's `e-guess` ±0.5 bushel (part 1 D11's cursor tolerance; 7 bushels, the wrong action, is
  2 away). Lessons 1 and 3 have no drag guesses.
- **D-P2-13 Lesson 2's per-bushel table** (`S.per`) holds MR, MC and net gain, instead of a sixth column on the totals
  table. *Why:* part 1 §2.6 caps a laptop table at 5 columns and a phone table at 3. *If wrong:* show net gain as a
  marginal column on the totals table with TR and TC hidden.
- **D-P2-14 No confession in lessons 2 and 3.** Nothing they draw or say is taken back; `no-exact` (lesson 2) and
  `tp20` (lesson 3) add cases, so they are stated plainly (process doc: "I have to confess" only where something is
  truly taken back).
- **D-P2-15 Lesson 3's hook: does doubling the workers from 4 to 8 double the wheat?** *Why:* it is the farm's own
  numbers (64 → 96), it needs no vocabulary to guess, and diminishing returns is exactly its answer. *If wrong:* ask
  instead "what happens to each new worker's extra wheat?" (same, less, more), resolved with the MPL column.
- **D-P2-16 Lesson 3's your turn: the ice maker's 4th kilowatt** (right 400 pounds; tempting 700, the average). *Why:*
  the module's own review question; marginal versus average is the confusion the AP exam tests; the lesson's own
  `mp-guess` deliberately offers no average, so the trap is still live in the your turn. *If wrong:* ask "does it show
  diminishing returns?" with "No: output rises with every kilowatt" as the tempting answer.
- **D-P2-17 Lesson 3 colors:** TP white (part 1 D14 confirmed), the 20-acre curves white and gold with subscripts, the
  10-acre ones dimmed to 50% (not gray, which means struck out); the fixed input (land, the ice machine) periwinkle and
  the variable input tags (labor, electricity) lavender, second uses that preview lesson 4's FC and VC. Worker and
  bushel counts stay white.
- **D-P2-18 Lesson 3's windows change** (TP 0–100 → 0–160; MPL 0–25 → 0–35) in `land-guess`'s reveal, rather than
  starting at the larger windows. *Why:* TP10's bend is clear only in its own window; the animated change also shows the
  10-acre curves weren't moved, only rescaled. *If wrong:* start at the larger windows; the 10-acre curves look flatter.
- **D-P2-19 Lesson 3's "move it and watch" is a drag, not a watch** (`slope-explore`, snap 0.5): the claim "slope of TP
  = MPL" holds at every worker count, and dragging lets the learner test it. Readouts are whole bushels.
- **D-P2-20 Already-taught beats** (part 1 §2.8): opportunity cost gets its one show-and-explain beat in lesson 1
  (`opp-cost`), "marginal" in lesson 2 (`marginal`); Δ is explained in words on first use (lesson 2 `mr`). Lesson 3 recalls
  "marginal", Δ and midpoints on screen, so it also works taken first (the guide's book-order note). No supply or demand
  curve appears in lessons 1–3.
- **D-P2-21 Lesson 4 needs no change from this part.** Its production-function and diminishing-returns beats (`production`,
  `fewer-bushels`) read as recall after lesson 3; lesson 3's teaser ("the farm pays $400 for its land and $200 for each
  worker: what does each bushel cost it?") leads straight into lesson 4's hook.
- **D-P2-22 Units of time:** college, the restaurant and the jobs per year; the T-shirt seller per game; the tomato and
  wheat farms and the ice maker with no time unit (the book gives none).
- **D-P2-23 The restaurant's owner is "the owner" and "she"** (the book's owner is a woman; her name and the restaurant's
  name and city are dropped, part 1 D2).
- **D-P2-24 TR = P × Q first appears in lesson 1** (a gray note in `cafe`, used in the your turn), and lesson 2 shows it
  with numbers (`tr`). *Why:* the module defines it beside profit; lesson 2 needs it with the farm's numbers.
- **D-P2-25 Every lesson still lists `../shared/src/micro.js` first** in `lesson.config.json`, lesson 1 included (it uses
  `MICRO.fmt` and `MICRO.COLORS`), as part 1 §2.1 requires.

**For the orchestrator to rule first:** D-P2-3 (lesson 1's reuse of periwinkle and lavender), D-P2-7 (lesson 2's held
hook as a rule), D-P2-9 (lesson 4's overlap with lesson 2), and §6 items 1, 4, 6 and 7.

---

## Rulings (the owner delegated every approval for this unit; ruled by the orchestrator, 14 December)

- **D-P2-3 accepted.** Lesson 1 shows explicit costs in periwinkle and implicit costs in lavender. No cost curve is on
  stage in lesson 1, so nothing competes for those colors (the same precedent as part 1 D19).
- **D-P2-7 accepted.** Lesson 2's held hook is a stopping rule.
- **D-P2-9 accepted.** Lesson 4 is built as part 1 plans it; its first-use beats for "marginal", Δ and midpoints read as
  recall once lessons 1–3 exist.
- **Not in the book, items 1–8: all kept.** Each is a changed number, a measurement of the book's own figure, or the
  book's own table shown in a new way.
- **Kit additions K1 and K2 accepted.** The kit's owner lane adds them before lessons 2 and 3 are built.
