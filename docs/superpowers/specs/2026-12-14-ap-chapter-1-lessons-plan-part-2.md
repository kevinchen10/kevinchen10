# Algebra 2 & Precalculus, Chapter 1 lessons: plan, part 2 (lessons 1.4–1.12)

Date: 2026-12-14. Status: plan for the build lanes. It continues `2026-12-14-ap-chapter-1-lessons-plan.md` (part 1),
whose §1 scope, §2 shared rules, §4 kit and §5 decisions D1–D22 bind every lesson here. Each lesson below is written in
part 1's §2.8 format. Each was planned from its section of the course book and then reviewed against it (examples,
math, rules, teasers, quotes). The course book is called "the course book" everywhere; it is never named, quoted or
cited by page or exercise.

§6 holds each planning group's kit additions, decisions (numbered D<lesson>.<k>) and opening quotes. A quote marked
UNVERIFIED must be checked against a reliable source by the builder, or replaced with one that can be.

## 3. The lessons (continued)

### 3.4 `ap-01-4-rational-expressions`: Rational Expressions

**Quote** (`quotes.json` key `ap-01-4-rational-expressions`; Bhaskara II appears nowhere else in either course):
- text: "This fraction, of which the denominator is cipher, is termed an infinite quantity."
- who: "Bhaskara II (1114–1185)"
- source: "Bijaganita, c. 1150 (trans. Henry Thomas Colebrooke, Algebra, with Arithmetic and Mensuration, from the Sanscrit of Brahmegupta and Bháscara, 1817)"
- attributed: false
- ask: "Bhaskara called 3 divided by 0 an 'infinite quantity'. What do we say about x/(x − 4) at x = 4?"
- answer: "That it is undefined: no number times 0 gives 3, so a division by 0 has no value. x = 4 is left out of the expression's domain."

**From the course book.**
- The section's application about two resistors joined in parallel, whose total resistance is one over the sum of their
  reciprocals (a compound fraction). Used as the HOOK, in `parallel` and in `resolve`, with 3 Ω and 6 Ω (D1.4.1).
- The section's definition of a rational expression, with its list of examples, one of which is not rational because
  of a root. Used in `rational`, with our own fractions.
- The worked example finding the domain of a fraction (factor the bottom) and of a root over a linear bottom. Used in
  `domain-guess`, `domain` with (x + 1)/(x² − x − 6), and in `domain-root` with √x/(x − 4).
- The worked example simplifying by cancellation, with its margin warning that x² is not a factor. Used in `hole` and
  `near-three` with (x² − 9)/(x − 3) (the fraction 1.3's teaser asked about, D1.4.2), and in `cancel-guess`,
  `terms-not-factors` with (x² − 4)/(x² − x − 2).
- The worked examples multiplying and dividing rational expressions. Used in `multiply` with
  (x² + x − 6)/(x² + 10x + 25) · (2x + 10)/(x − 2), and in `divide-guess`, `divide` with
  (x − 5)/(x² − 9) ÷ (x² − 4x − 5)/(x² + 5x + 6).
- The section's error 1/a + 1/b ≠ 1/(a + b) from its table, checked with numbers as the section checks it, and its rule
  for adding over a common denominator (LCD). Used in `add-guess`, `common-bottom` with 1/2 + 1/3.
- The worked example adding and subtracting rational expressions, (a) with a product LCD and (b) with a squared factor.
  Used in `lcd` with 2/(x + 3) + x/(x − 1), and in `lcd-guess`, `subtract` with 1/(x² − 4) − 3/(x + 2)². The YOUR TURN
  (2/(x + 1) + 1/(x − 3)) is the same kind.
- The worked example simplifying a compound fraction by multiplying top and bottom by the LCD of all its little
  fractions (the section's second method). Used in `compound` with (1 + 2/x)/(1 − 4/x²), and in `parallel`.
- The worked example rationalizing a denominator with the conjugate radical. Used in `conjugate-guess`, `conjugate`
  with 4/(3 + √5).
- The section's table of common errors (properties of multiplication wrongly applied to addition). Used in
  `errors-guess`, `errors`.
- Left out (to the guide, D1.4.5): the two compound fractions the section writes for calculus (a difference quotient,
  and one with fractional powers); rationalizing a numerator; the first method for compound fractions (combine top and
  bottom, then invert and multiply); the application about average cost per item.

**Arc.**
- Hook: two resistors, 3 Ω and 6 Ω, side by side in a circuit; the total is R = 1/(1/R₁ + 1/R₂). What is R?
  (beats 2–3; held). Simplified in `parallel` (27) and resolved in `resolve` (28): R = R₁R₂/(R₁ + R₂) = 18/9 = 2 Ω.
- Confession: none (nothing is taken back; D1.4.4).
- Your turn (`your-turn`, 25): write 2/(x + 1) + 1/(x − 3) as one fraction. Tempting wrong answer: 3/(2x − 2), adding the
  tops and adding the bottoms. Explained in `your-turn-why` (26), with x = 0.
- Takeaway (29); teaser (30): an arrow shot straight up at 160 ft/s; how high does it go? (Next: Equations, whose hook
  this is.)

**Colors.**

| Quantity | Color |
| --- | --- |
| the first fraction, R₁ and its "3 Ω", the circuit's wires, the real line, results once settled | white |
| the second fraction being added, subtracted, multiplied or divided; R₂ and its "6 Ω" | lavender |
| a common factor: the factor that cancels (x − 3, x − 2, x − 5 and x + 3, x + 5), the factor a fraction is missing from the LCD (x − 1, x + 3, x + 2, x − 2), the multiplier that clears a compound fraction (x², R₁R₂), the conjugate 3 − √5 as it multiplies in | pink |
| exponents ((x + 2)², x²) | violet (periwinkle) |
| places on the real line: the excluded numbers −2, 3, 4 and the domain's end 0 | gold |
| revealed truths ((x + 2)/(x + 1), 2(x + 3)/(x + 5), (x + 2)/((x − 3)(x + 1)), 5/6, x² + 5x − 2 over the LCD, the right LCD, x/(x − 2), 3 − √5, (3x − 5)/((x + 1)(x − 3)), R = 2 Ω) | blue |
| a canceled factor after its slash, struck lines, tick numbers, current arrows, notes, counters | gray |

Pink carries the canceled factor and the LCD's missing factor in the same way D3 makes a common factor pink wherever it
is pulled out: in every beat of this lesson pink means "the factor that appears on top and bottom". No area picture is
on stage in this lesson, so pink never means "up" here. Gold appears only on the real line (`domain`, `domain-root`,
`near-three`).

**World** (world units: grid units of the circuit drawing; number-line units on the real line; y up).
- Circuit (`circuit`, `circuit-guess`, `parallel`, `resolve`): lesson-local `FIG.circuit`. Lead wires (−2, 2)–(0, 2) and
  (10, 2)–(12, 2), each ending in a hollow white terminal ring (r 5 px) at (−2, 2) and (12, 2). Node dots (filled white,
  r 4 px) at A (0, 2) and B (10, 2). Top branch: (0, 2)–(0, 4)–(3, 4), resistor R₁ a white zigzag from (3, 4) to (7, 4)
  (6 teeth, half-height 0.4), then (7, 4)–(10, 4)–(10, 2). Bottom branch: (0, 2)–(0, 0)–(3, 0), resistor R₂ a lavender
  zigzag (3, 0)–(7, 0), then (7, 0)–(10, 0)–(10, 2). Labels: "3 Ω" white centered at (5, 4.9); "6 Ω" lavender at (5, −0.9),
  size 22 (18 on phones). Current: three gray chevrons on the left lead pointing right, then one on each branch at
  (1.5, 4) and (1.5, 0). Under the drawing a gray bracket from (−2, −2) to (12, −2) with the label "R = ?" (white, size 24)
  centered at (5, −2.6); in `resolve` the "?" morphs into "2 Ω" (blue). Box (−3, −3.4)–(13, 5.8).
- `domain`: `AP.line` span [−6, 7], y = 0, ticks `{ every: 1, label: 1 }` on stages at least 700 px wide, `{ every: 1, label: 2 }`
  narrower (the gold labels name −2 and 3 there). Intervals (white, lift 0.5): (−∞, −2), (−2, 3), (3, ∞), all ends open.
  Gold labels "−2" and "3" above the hollow ends at lift 1.3, each with a 1 px gold leader line down to its end.
  Box (−6.5, −1)–(7.5, 2).
- `domain-root`: `AP.line` span [−2, 8], same ticks rule. Intervals [0, 4) and (4, ∞) (white, lift 0.5). Gold labels "0"
  and "4" above the ends at lift 1.3 with leader lines. Box (−2.5, −1)–(8.5, 2).
- `near-three`: `AP.line` span [−1, 7], ticks `{ every: 1, label: 1 }` on every stage. A gray track is the line itself
  between x = 0 and x = 6; `CH10.handle` `x` at (1, 0) projected on the segment (0, 0)–(6, 0) with `snapT` 0.5/6 (snap
  0.5). Box (−1.5, −1)–(7.5, 1.4).
- Every other beat has no world figure (`figure: null`).

**Habits.**
- (a) Need → idea → do. Simplifying: need (a simpler fraction with the same values) → idea (a fraction's value is
  unchanged when top and bottom lose the same factor) → do (`hole`, `terms-not-factors`, `multiply`, `divide`). Adding:
  need (one fraction from two) → idea (only fractions with the same bottom add, so give both the LCD) → do
  (`common-bottom`, `lcd`, `subtract`). The hook: need (the total resistance from a fraction of fractions) → idea (clear
  the little fractions by multiplying by their LCD) → do (`compound`, `parallel`, `resolve`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['x - 3', pink, 'hole'…'near-three']`;
  `['x - 2', pink, 'terms-not-factors']`; `['x^2', pink, 'compound']`; `['3 - \sqrt5', pink, 'conjugate-guess']`
  (after-captions only); `['3 - \sqrt5', blue, 'conjugate']`; `['R_1R_2', pink, 'parallel']`; `['2 ohms', blue, 'resolve']`;
  `['6 ohms', lavender, 'circuit'…'circuit-guess']`. At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines on screen, a fourth replaces the
  oldest):
  - `circuit`: `R = \dfrac{1}{\dfrac{1}{R_1} + \dfrac{1}{R_2}}` writes (R₁ white, R₂ lavender); no rewrite.
  - `domain`: `\dfrac{x + 1}{x^2 - x - 6}` → `\dfrac{x + 1}{(x - 3)(x + 2)}` (the bottom factors in place); gray notes
    "x − 3 = 0 at x = 3", "x + 2 = 0 at x = −2" fly down to the gold labels on the line (`extra`); then
    `(-\infty,\ -2) \cup (-2,\ 3) \cup (3,\ \infty)` writes from the three intervals (`AP.intervalTex` for each part).
  - `domain-root`: `\dfrac{\sqrt{x}}{x - 4}`; gray notes "√x needs x ≥ 0" under the top and "x − 4 ≠ 0" under the bottom;
    then `[0,\ 4) \cup (4,\ \infty)`.
  - `hole`: `\dfrac{x^2 - 9}{x - 3}` → `\dfrac{(x + 3)(x - 3)}{x - 3}` (the two `x - 3` pink, `key`) → `AP.sym.cancel` on
    both pink `x - 3` → `x + 3` (the top's `x + 3` slides down, `key`), with the gray note `x \ne 3` beside it.
  - `terms-not-factors`: `\dfrac{x^2 - 4}{x^2 - x - 2}` → `\dfrac{(x - 2)(x + 2)}{(x - 2)(x + 1)}` (`x - 2` pink twice) →
    `AP.sym.cancel` → `\dfrac{x + 2}{x + 1}` (blue); then the line `x = 1:\ \dfrac{-3}{-2} = \dfrac32,\ \ \dfrac{4}{3} \ne \dfrac32`
    (gray) writes under it.
  - `multiply`: `\dfrac{x^2 + x - 6}{x^2 + 10x + 25} \cdot \dfrac{2x + 10}{x - 2}` (second fraction lavender) →
    `\dfrac{(x + 3)(x - 2) \cdot 2(x + 5)}{(x + 5)(x + 5)(x - 2)}` (tops slide together over the bar, bottoms under it,
    `key`; each polynomial morphs into its factors) → `AP.sym.cancel` on `x - 2` (top, bottom) and one `x + 5` (top, first
    on the bottom), all pink before the slash → `\dfrac{2(x + 3)}{x + 5}` (blue).
  - `divide`: `\dfrac{x - 5}{x^2 - 9} \div \dfrac{x^2 - 4x - 5}{x^2 + 5x + 6}` → `\dfrac{x - 5}{x^2 - 9} \cdot \dfrac{x^2 + 5x + 6}{x^2 - 4x - 5}`
    (the lavender fraction turns over: its top and bottom swap places, `key`; ÷ morphs into ·) →
    `\dfrac{(x - 5)(x + 2)(x + 3)}{(x - 3)(x + 3)(x - 5)(x + 1)}` → cancel `x - 5` and `x + 3` (pink) → replaces the oldest
    line: `\dfrac{x + 2}{(x - 3)(x + 1)}` (blue).
  - `common-bottom`: `\dfrac12 + \dfrac13` → `\dfrac{1 \cdot 3}{2 \cdot 3} + \dfrac{1 \cdot 2}{3 \cdot 2}` (pink `3` and `2`
    fly in, top and bottom together) → `\dfrac36 + \dfrac26` → replaces the oldest line: `\dfrac56` (blue).
  - `lcd`: `\dfrac{2}{x + 3} + \dfrac{x}{x - 1}` (second lavender) →
    `\dfrac{2(x - 1)}{(x + 3)(x - 1)} + \dfrac{x(x + 3)}{(x - 1)(x + 3)}` (pink `x - 1` and `x + 3` fly in, each into its
    fraction's top and bottom) → `\dfrac{2x - 2 + x^2 + 3x}{(x + 3)(x - 1)}` (two `AP.sym.arrow` arcs from the 2 and from
    the x to the terms they multiply, before the replace) → replaces the oldest line: `\dfrac{x^2 + 5x - 2}{(x + 3)(x - 1)}`
    (blue; 2x and 3x merge).
  - `lcd-guess`: `\dfrac{1}{x^2 - 4} - \dfrac{3}{(x + 2)^2}` → `\dfrac{1}{(x - 2)(x + 2)} - \dfrac{3}{(x + 2)^2}` before the
    options (the exponent 2 violet).
  - `subtract`: `\dfrac{1}{(x - 2)(x + 2)} - \dfrac{3}{(x + 2)^2}` → `\dfrac{(x + 2) - 3(x - 2)}{(x - 2)(x + 2)^2}` (pink
    `x + 2` and `x - 2` fly in as the missing factors) → two `AP.sym.arrow` arcs from the `-3` to `x` and to `-2` →
    `\dfrac{x + 2 - 3x + 6}{(x - 2)(x + 2)^2}` (the sign of 6 morphs in place) → replaces the oldest line:
    `\dfrac{-2x + 8}{(x - 2)(x + 2)^2}` (blue); then the gray `= \dfrac{-2(x - 4)}{(x - 2)(x + 2)^2}` extends that same line at
    its right end, with the gray tag "nothing cancels" under it (no new line, so the beat stays at three).
  - `compound`: `\dfrac{1 + \dfrac{2}{x}}{1 - \dfrac{4}{x^2}}` → `\dfrac{\left(1 + \dfrac{2}{x}\right) x^2}{\left(1 - \dfrac{4}{x^2}\right) x^2}`
    (pink `x^2` flies in twice) → `\dfrac{x^2 + 2x}{x^2 - 4}` → replaces the oldest line:
    `\dfrac{x(x + 2)}{(x - 2)(x + 2)}` → cancel `x + 2` → `\dfrac{x}{x - 2}` (blue).
  - `conjugate`: `\dfrac{4}{3 + \sqrt5}` → `\dfrac{4(3 - \sqrt5)}{(3 + \sqrt5)(3 - \sqrt5)}` (pink `3 - \sqrt5` flies in
    twice) → `\dfrac{4(3 - \sqrt5)}{9 - 5}` (gray tag "A² − B²" under the bottom while it morphs) → replaces the oldest
    line: `\dfrac{4(3 - \sqrt5)}{4}` → cancel the 4s → `3 - \sqrt5` (blue).
  - `errors`: three lines write one after another, no rewrite: `(a + b)^2 \ne a^2 + b^2`, `\sqrt{a + b} \ne \sqrt a + \sqrt b`,
    `\dfrac1a + \dfrac1b \ne \dfrac{1}{a + b}`.
  - `your-turn-why`: `\dfrac{2}{x + 1} + \dfrac{1}{x - 3} \overset{?}{=} \dfrac{3}{2x - 2}` → line 2 writes
    `x = 0:\ \ 2 - \tfrac13 = \tfrac53,\ \ \tfrac{3}{-2} = -\tfrac32` (gray; the `\overset{?}{=}` of line 1 morphs into `\ne`)
    → line 3: `\dfrac{2(x - 3) + (x + 1)}{(x + 1)(x - 3)} = \dfrac{3x - 5}{(x + 1)(x - 3)}` (the result blue).
  - `parallel`: `R = \dfrac{1}{\dfrac{1}{R_1} + \dfrac{1}{R_2}}` → `R = \dfrac{1 \cdot R_1R_2}{\left(\dfrac{1}{R_1} + \dfrac{1}{R_2}\right) R_1R_2}`
    (pink `R_1R_2` flies in twice) → two `AP.sym.arrow` arcs from the bottom `R_1R_2` to each little fraction → replaces
    the oldest line: `R = \dfrac{R_1R_2}{R_2 + R_1}`.
  - `resolve`: `R = \dfrac{R_1R_2}{R_2 + R_1}` → `R = \dfrac{3 \cdot 6}{6 + 3}` (3 white and 6 lavender fly from the circuit's
    labels, `extra`) → `R = \dfrac{18}{9}` → replaces the oldest line: `R = 2\ \Omega` (blue).
- (d) Live and morphing figures:
  - `near-three` (live; claim: (x² − 9)/(x − 3) = x + 3 for every x except 3): the learner drags x along the line;
    readout rows "x", "(x² − 9)/(x − 3)" and "x + 3" follow; the middle row reads "undefined" (gray) when x = 3.
  - `resolve` (morph): the bracket's "?" turns into a blue "2 Ω".

**Beats.**

**2 · `circuit`** · scene · HOOK
- Source: the application about two resistors joined in parallel (values changed).
- Screen: the circuit of *World* draws (wires, then the two zigzags, then labels); the gray chevrons run along the wires
  and split at A; the formula of (c) writes beside it (above on phones).
- Learn: "Two resistors, 3 ohms and 6 ohms, sit side by side, so current can take either path. Their total resistance R is this fraction of fractions."
- Teach: "Watch the current split between the two paths."
- Ask: "What does the picture show?" / Answer: "Two resistors of 3 Ω and 6 Ω joined in parallel, and the formula R = 1/(1/R₁ + 1/R₂) for their total resistance."

**3 · `circuit-guess`** · guess · held
- Source: the same application.
- Do: `W.options` `a2` "2 ohms", `a9` "9 ohms", `a45` "4.5 ohms". Saved; judged in `resolve`.
- Learn: "What is the total resistance R of the two together?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. Fractions of fractions are this lesson's last stop; we'll check your pick there."
- Ask: "What is R when R₁ = 3 Ω and R₂ = 6 Ω?" / Answer: "Held until the end of the lesson: 2 Ω, since 1/3 + 1/6 = 1/2, or R₁R₂/(R₁ + R₂) = 18/9."

**4 · `rational`** · scene
- Source: the section's definition of a rational expression and its list of examples (our fractions).
- Screen: the circuit fades; three fractions write in a row: `\dfrac{2x - 1}{x^2 + 4}`, `\dfrac{x^3 + x}{x - 5}`,
  `\dfrac{\sqrt{x}}{x + 1}`; gray tags "rational" under the first two, "not rational: √x" under the third.
- Learn: "A rational expression is a fraction whose top and bottom are both polynomials. √x/(x + 1) isn't one: √x is not a polynomial."
- Teach: "Compare the three fractions."
- Ask: "What makes a fraction a rational expression?" / Answer: "Its numerator and denominator are both polynomials; (2x − 1)/(x² + 4) is one, √x/(x + 1) is not, because √x is not a polynomial."

**5 · `domain-guess`** · guess
- Source: the worked example finding the domain of a fraction (fraction changed).
- Screen: `\dfrac{x + 1}{x^2 - x - 6}`.
- Do: `W.options` `r` "all x except 3 and −2", `w1` "all x except −1", `w2` "all real numbers".
- Check: right `r`; wrong `w1`.
- Learn: "Which numbers may x be in (x + 1)/(x² − x − 6)?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: x² − x − 6 = (x − 3)(x + 2) is 0 at x = 3 and x = −2, and we can't divide by 0."
- After (`w1`): "At x = −1 the top is 0, and 0 divided by −4 is just 0. Only a zero bottom is a problem: x = 3 and x = −2."
- After (`w2`): "A polynomial is defined for every x, but a fraction isn't: here the bottom is 0 at x = 3 and at x = −2."
- Ask: "What is the domain of (x + 1)/(x² − x − 6)?" / Answer: "Every real number except 3 and −2, where the bottom (x − 3)(x + 2) is 0."

**6 · `domain`** · reveal
- Source: the same worked example.
- Screen: the TMT of `domain`; the real line draws under it with the three open intervals and the gold labels −2 and 3.
- Learn: "Factor the bottom: (x − 3)(x + 2). Those two numbers are cut out, and the domain is the whole line minus two holes."
- Teach: "Find the two holes on the line."
- Ask: "How do you find the domain of a rational expression?" / Answer: "Factor the denominator and leave out every x that makes it 0; here x = 3 and x = −2, so the domain is (−∞, −2) ∪ (−2, 3) ∪ (3, ∞)."

**7 · `domain-root`** · reveal
- Source: the worked example finding the domain of a root over a linear bottom (numbers changed).
- Screen: the TMT of `domain-root`; the line with [0, 4) and (4, ∞); then `CH10.card` "Domain of an expression".
- Learn: "With a root on top there are two rules: √x needs x ≥ 0, and the bottom x − 4 can't be 0. The domain is [0, 4) ∪ (4, ∞)."
- Teach: "Read the card."
- Ask: "What is the domain of √x/(x − 4)?" / Answer: "[0, 4) ∪ (4, ∞): x must be at least 0 for the square root, and x ≠ 4 so the bottom is not 0."

**8 · `hole`** · reveal
- Source: the worked example simplifying by cancellation (fraction changed to the one 1.3's teaser asked about, D1.4.2).
- Screen: the TMT of `hole`; then `CH10.card` "Canceling common factors".
- Learn: "Factor the top: (x + 3)(x − 3). The x − 3 above and below cancel, leaving x + 3, for every x but 3, where the fraction was undefined."
- Teach: "Watch the common factor cancel."
- Ask: "Simplify (x² − 9)/(x − 3)." / Answer: "x + 3, for x ≠ 3: the top factors as (x + 3)(x − 3), and the common factor x − 3 cancels, as AC/BC = A/B. At x = 3 the original fraction is undefined."

**9 · `near-three`** · explore
- Source: the same worked example (the canceled fraction and x + 3 agree except at x = 3).
- Screen: the line of *World*; readout rows `x` (dp 1), `fr` "\dfrac{x^2 - 9}{x - 3}" (the value, or at x = 3 the string
  value `\textcolor{#888888}{\text{undefined}}`: `CH10.readout` takes a KaTeX string as a value), `sum` "x + 3"; the gray
  counter.
- Do: `CH10.handle` `x` (on (0, 0)–(6, 0), snap 0.5, start 1); `CH10.readout` rows `x`, `fr`, `sum`.
- Done: a release at x = 3 and releases at two other values (gray counter "○ x = 3 ○ two other values", each ○ turning
  to ● when met).
- Learn: "Drag x along the line and compare the fraction with x + 3. Try x = 3 too."
- Teach: "Drag the white dot along the line."
- After (done): "They agree at every x but 3. There the fraction is 0/0, undefined, while x + 3 is 6. Canceling is fine if we keep x ≠ 3."
- Ask: "Are (x² − 9)/(x − 3) and x + 3 the same?" / Answer: "For every x except 3 they give the same number; at x = 3 the fraction is 0/0, undefined, while x + 3 = 6. So (x² − 9)/(x − 3) = x + 3 with x ≠ 3."

**10 · `cancel-guess`** · guess
- Source: the worked example simplifying by cancellation and its warning that x² is not a factor (fraction changed).
- Screen: `\dfrac{x^2 - 4}{x^2 - x - 2}`.
- Do: `W.options` (`tex: true`) `r` "$\dfrac{x + 2}{x + 1}$", `w1` "$\dfrac{4}{x + 2}$", `w2` "$\dfrac{x - 2}{x - 1}$".
- Check: right `r`; wrong `w1`.
- Learn: "Simplify (x² − 4)/(x² − x − 2). Which is it?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: (x − 2)(x + 2) over (x − 2)(x + 1). The common factor x − 2 cancels."
- After (`w1`): "That cancels the x²'s, but x² is a term here, not a factor. Factor first: the common factor is x − 2."
- After (`w2`): "Check the bottom: (x + 2)(x − 1) is x² + x − 2. It's (x − 2)(x + 1), so x − 2 is what cancels."
- Ask: "What is (x² − 4)/(x² − x − 2) in lowest terms?" / Answer: "(x + 2)/(x + 1): the top is (x − 2)(x + 2), the bottom (x − 2)(x + 1), and x − 2 cancels."

**11 · `terms-not-factors`** · reveal
- Source: the same worked example and its margin warning.
- Screen: the TMT of `terms-not-factors`, with its gray check at x = 1.
- Learn: "Only factors cancel, never terms. Test x = 1: the fraction is −3/−2 = 3/2, but 4/(x + 2) gives 4/3. Factor first, then cancel."
- Teach: "Compare the two values at x = 1."
- Ask: "Why can't the x²'s in (x² − 4)/(x² − x − 2) cancel?" / Answer: "x² is a term, added to the rest, not a factor multiplying it; only a factor of the whole top and the whole bottom cancels. At x = 1 the fraction is 3/2, and 4/(x + 2) is 4/3."

**12 · `multiply`** · reveal
- Source: the worked example multiplying rational expressions (fractions changed).
- Screen: the TMT of `multiply`.
- Learn: "To multiply, put tops over bottoms and factor everything. Then x − 2 and one x + 5 cancel: 2(x + 3)/(x + 5)."
- Teach: "Watch the common factors cancel."
- Ask: "What is (x² + x − 6)/(x² + 10x + 25) · (2x + 10)/(x − 2)?" / Answer: "2(x + 3)/(x + 5): it is (x + 3)(x − 2) · 2(x + 5) over (x + 5)²(x − 2), and x − 2 and one x + 5 cancel."

**13 · `divide-guess`** · guess
- Source: the worked example dividing rational expressions (fractions changed).
- Screen: `\dfrac{x - 5}{x^2 - 9} \div \dfrac{x^2 - 4x - 5}{x^2 + 5x + 6}` (second fraction lavender).
- Do: `W.options` `r` "Flip the second fraction, then multiply", `w1` "Flip the first fraction, then multiply", `w2`
  "Multiply them straight across".
- Check: right `r`; wrong `w1`.
- Learn: "Dividing by a fraction. What's the first move?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: dividing by a fraction is multiplying by its reciprocal. Turn the divisor over and multiply."
- After (`w1`): "That gives the answer upside down. Turn over the divisor, the fraction you divide by: here, the second."
- After (`w2`): "That multiplies them instead. To divide, turn the second fraction over first, then multiply."
- Ask: "How do you divide one rational expression by another?" / Answer: "Invert the divisor (the second fraction) and multiply: A/B ÷ C/D = A/B · D/C."

**14 · `divide`** · reveal
- Source: the same worked example.
- Screen: the TMT of `divide`; then `CH10.card` "Multiplying and dividing fractions".
- Learn: "Turn the second fraction over and multiply. Factor, and x − 5 and x + 3 cancel: (x + 2)/((x − 3)(x + 1))."
- Teach: "Read the card."
- Ask: "What is (x − 5)/(x² − 9) ÷ (x² − 4x − 5)/(x² + 5x + 6)?" / Answer: "(x + 2)/((x − 3)(x + 1)): invert and multiply, factor every polynomial, then cancel x − 5 and x + 3."

**15 · `add-guess`** · guess
- Source: the section's table of common errors, its entry 1/a + 1/b ≠ 1/(a + b), which the section checks with numbers
  (our numbers: a = 2, b = 3).
- Screen: `\dfrac12 + \dfrac13`.
- Do: `W.options` (`tex: true`) `r` "$\dfrac56$", `w1` "$\dfrac15$", `w2` "$\dfrac25$".
- Check: right `r`; wrong `w1`.
- Learn: "Before letters, numbers. What is 1/2 + 1/3?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: 1/2 = 3/6 and 1/3 = 2/6, so the sum is 5/6. Same bottoms first, then add the tops."
- After (`w1`): "1/5 adds the bottoms, but the sum must be more than 1/2 and 1/5 is less. Over 6: 3/6 + 2/6 = 5/6."
- After (`w2`): "2/5 adds tops and bottoms, and it's less than 1/2 alone, so it can't be. Over 6: 3/6 + 2/6 = 5/6."
- Ask: "What is 1/2 + 1/3?" / Answer: "5/6: rewrite both over 6, 3/6 + 2/6, and add the tops."

**16 · `common-bottom`** · reveal
- Source: the section's rule for adding over a common denominator and its advice to use the least one.
- Screen: the TMT of `common-bottom`; then `CH10.card` "Adding fractions".
- Learn: "Tops add only over a common bottom. 6 is the smallest number 2 and 3 both go into: the least common denominator, the LCD."
- Teach: "Read the card."
- Ask: "Why is the LCD of 1/2 and 1/3 equal to 6?" / Answer: "6 is the smallest number that both 2 and 3 divide; multiplying 1/2 by 3/3 and 1/3 by 2/2 puts both over 6."

**17 · `lcd`** · reveal
- Source: the worked example adding rational expressions whose LCD is the product of the bottoms (fractions changed).
- Screen: the TMT of `lcd`.
- Learn: "Same idea with letters. The LCD is (x + 3)(x − 1): each fraction gets the factor it's missing, then the tops add."
- Teach: "Watch each fraction get its missing factor."
- Ask: "What is 2/(x + 3) + x/(x − 1)?" / Answer: "(x² + 5x − 2)/((x + 3)(x − 1)): over the LCD the tops are 2(x − 1) and x(x + 3), which add to x² + 5x − 2."

**18 · `lcd-guess`** · guess
- Source: the worked example subtracting rational expressions whose bottoms share a squared factor (fractions changed).
- Screen: the TMT of `lcd-guess`.
- Do: `W.options` (`tex: true`) `r` "$(x - 2)(x + 2)^2$", `w1` "$(x - 2)(x + 2)^3$", `w2` "$(x + 2)^2$".
- Check: right `r`; wrong `w1`.
- Learn: "The bottoms are (x − 2)(x + 2) and (x + 2)². Which is their least common denominator?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: take each factor once, at its highest power: x − 2 once, x + 2 squared."
- After (`w1`): "That multiplies the two bottoms. It works, but it's bigger than needed: x + 2 only needs its highest power, 2."
- After (`w2`): "(x + 2)² isn't a multiple of (x − 2)(x + 2): the factor x − 2 is missing. The LCD is (x − 2)(x + 2)²."
- Ask: "What is the LCD of (x − 2)(x + 2) and (x + 2)²?" / Answer: "(x − 2)(x + 2)²: every factor that appears, each at the highest power it has in either bottom."

**19 · `subtract`** · reveal
- Source: the same worked example.
- Screen: the TMT of `subtract`.
- Learn: "Over the LCD the minus reaches the whole second top: −3(x − 2) is −3x + 6. Gather: (−2x + 8) over (x − 2)(x + 2)²."
- Teach: "Watch the minus reach both terms."
- Ask: "What is 1/(x² − 4) − 3/(x + 2)²?" / Answer: "(−2x + 8)/((x − 2)(x + 2)²): the tops over the LCD are (x + 2) and 3(x − 2); subtracting gives x + 2 − 3x + 6 = −2x + 8, and −2(x − 4) shares no factor with the bottom."

**20 · `compound`** · reveal
- Source: the worked example simplifying a compound fraction by multiplying by the LCD of all its fractions (changed).
- Screen: the TMT of `compound`.
- Learn: "A compound fraction has fractions inside it. Multiply its top and bottom by x², the LCD of the small ones, and they clear: x/(x − 2)."
- Teach: "Watch the small fractions clear."
- Ask: "Simplify (1 + 2/x)/(1 − 4/x²)." / Answer: "x/(x − 2): multiplying top and bottom by x² gives (x² + 2x)/(x² − 4) = x(x + 2)/((x − 2)(x + 2)), and x + 2 cancels."

**21 · `conjugate-guess`** · guess
- Source: the worked example rationalizing a denominator with the conjugate radical (numbers changed).
- Screen: `\dfrac{4}{3 + \sqrt5}`.
- Do: `W.options` (`tex: true`) `r` "$3 - \sqrt5$", `w1` "$\sqrt5$", `w2` "$3 + \sqrt5$".
- Check: right `r`; wrong `w1`.
- Learn: "To clear the root from the bottom of 4/(3 + √5), multiply top and bottom by what?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: (3 + √5)(3 − √5) = 9 − 5 = 4, a difference of squares from the last lesson. No root is left."
- After (`w1`): "That makes the bottom 3√5 + 5: still a root. The conjugate 3 − √5 makes a difference of squares."
- After (`w2`): "(3 + √5)² is 14 + 6√5: still a root. Change the sign: 3 − √5 makes a difference of squares."
- Ask: "What do you multiply by to rationalize the denominator of 4/(3 + √5)?" / Answer: "Its conjugate 3 − √5, top and bottom: (3 + √5)(3 − √5) = 3² − (√5)² = 4 has no root."

**22 · `conjugate`** · reveal
- Source: the same worked example.
- Screen: the TMT of `conjugate`.
- Learn: "3 + √5 and 3 − √5 are conjugates; their product is 9 − 5 = 4. So 4/(3 + √5) = 4(3 − √5)/4 = 3 − √5."
- Teach: "Watch the root leave the bottom."
- Ask: "What is 4/(3 + √5) with a rational denominator?" / Answer: "3 − √5: multiplying top and bottom by 3 − √5 gives 4(3 − √5)/(9 − 5), and the 4s cancel."

**23 · `errors-guess`** · guess
- Source: the section's table of common errors.
- Screen: nothing but the three boxes (the statements are the options; `figure: null`).
- Do: `W.options` (`tex: true`) `r` "$\sqrt{ab} = \sqrt a\,\sqrt b$", `w1` "$\sqrt{a + b} = \sqrt a + \sqrt b$", `w2`
  "$\dfrac1a + \dfrac1b = \dfrac{1}{a + b}$".
- Check: right `r`; wrong `w1`.
- Learn: "Which of these is true for all positive numbers a and b?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: roots split over a product, as in Exponents and Radicals, but never over a sum."
- After (`w1`): "Try a = 9 and b = 16: √25 = 5, but √9 + √16 = 7. Roots split over products, not sums."
- After (`w2`): "Try a = b = 2: 1/2 + 1/2 = 1, but 1/(2 + 2) = 1/4. Fractions add over a common bottom."
- Ask: "Which is true for all positive a and b: √(ab) = √a√b, √(a + b) = √a + √b, or 1/a + 1/b = 1/(a + b)?" / Answer: "Only √(ab) = √a√b. Numbers break the other two: √(9 + 16) = 5 but √9 + √16 = 7; 1/2 + 1/2 = 1 but 1/(2 + 2) = 1/4."

**24 · `errors`** · reveal
- Source: the same table.
- Screen: the three lines of `errors` write one by one, each with its ≠ drawn last.
- Learn: "Rules for multiplying don't carry over to adding. Each of these fails: try a = b = 1 in the first, (1 + 1)² = 4, not 2."
- Teach: "Read the three warnings."
- Ask: "Why are (a + b)² = a² + b², √(a + b) = √a + √b and 1/a + 1/b = 1/(a + b) wrong?" / Answer: "Each applies a rule for products to a sum. One set of numbers is enough to break each: a = b = 1 gives 4 ≠ 2; a = 9, b = 16 gives 5 ≠ 7; a = b = 2 gives 1 ≠ 1/4."

**25 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example adding rational expressions (fractions changed).
- Screen: `\dfrac{2}{x + 1} + \dfrac{1}{x - 3}` large on the left; the answer box and keypad.
- Do: `AP.answer` with `prompt` "Write 2/(x + 1) + 1/(x − 3) as one fraction.", `answer` `(3x-5)/((x+1)(x-3))`, `vars`
  `['x']`, `lo` −6, `hi` 6, `form` `['exact', 'oneFraction']` (the new form, needs-g1.md), `preview` `''` (as 1.3), `keys`
  `{ drop: ['π', '√', '±'] }`; hints: `3/(2x-2)` → "That adds the tops and adds the bottoms. Rewrite both over
  (x + 1)(x − 3) first, then add the tops."; `(3x-2)/((x+1)(x-3))` → "Close: 2(x − 3) is 2x − 6, not 2x − 3. The top is
  2x − 6 + x + 1."; `3/((x+1)(x-3))` → "Each top must be multiplied by the factor its bottom is missing: 2(x − 3) and
  1(x + 1)."; `2/(x+1)+1/(x-3)` → (form message "Right value; now write it as one fraction with no common factor left
  to cancel."); fallback "Use the LCD (x + 1)(x − 3): the tops become 2(x − 3) and x + 1. Add them over it."
- Check: right keys `(`, `3`, `x`, `−`, `5`, `)`, `/`, `(`, `(`, `x`, `+`, `1`, `)`, `(`, `x`, `−`, `3`, `)`, `)`, `check`;
  wrong keys `3`, `/`, `(`, `2`, `x`, `−`, `2`, `)`, `check`.
- Learn: "Your turn. Write 2/(x + 1) + 1/(x − 3) as a single fraction."
- Teach: "Type the answer, then press Check."
- Ask: "What is 2/(x + 1) + 1/(x − 3) as one fraction?" / Answer: "(3x − 5)/((x + 1)(x − 3)): over the LCD the tops are 2(x − 3) = 2x − 6 and x + 1, which add to 3x − 5. (x² − 2x − 3 as the bottom is also right.)"

**26 · `your-turn-why`** · reveal
- Source: the section's warning about adding fractions, checked with a number (as the section does).
- Screen: the TMT of `your-turn-why`.
- Learn: "3/(2x − 2) adds tops and bottoms. Test x = 0: the sum is 2 − 1/3 = 5/3, but 3/(−2) = −3/2. Over the LCD: (3x − 5)/((x + 1)(x − 3))."
- Teach: "Compare the two values at x = 0."
- Ask: "Why is 2/(x + 1) + 1/(x − 3) not 3/(2x − 2)?" / Answer: "Fractions don't add top to top and bottom to bottom. At x = 0 the sum is 5/3 while 3/(2x − 2) is −3/2; over the LCD the sum is (3x − 5)/((x + 1)(x − 3)), which is 5/3 at x = 0."

**27 · `parallel`** · reveal
- Source: the application about two resistors in parallel (simplifying its formula).
- Screen: the circuit returns; the TMT of `parallel` beside it (above on phones).
- Learn: "R is a compound fraction. Multiply its top and bottom by R₁R₂, the LCD of the small fractions: R = R₁R₂ over R₁ + R₂."
- Teach: "Watch the small fractions clear."
- Ask: "Why is 1/(1/R₁ + 1/R₂) equal to R₁R₂/(R₁ + R₂)?" / Answer: "Multiplying top and bottom by R₁R₂ turns 1 into R₁R₂ and 1/R₁ + 1/R₂ into R₂ + R₁; a compound fraction clears when multiplied by the LCD of its parts."

**28 · `resolve`** · reveal · HOOK RESOLVED (judges `circuit-guess`)
- Source: the same application.
- Screen: the TMT of `resolve` (3 and 6 fly from the labels); the bracket's "R = ?" becomes "R = 2 Ω" (blue); the
  `circuit-guess` boxes return with the saved pick and "2 ohms" framed blue (✓ if picked).
- Learn: "R = (3 · 6)/(3 + 6) = 18/9 = 2 ohms, less than either resistor: two paths let more current through. 9 Ω treats 1/3 + 1/6 as 1/9."
- Teach: "Compare your guess with the blue answer."
- Ask: "What is the total resistance, and why isn't it 9 Ω or 4.5 Ω?" / Answer: "2 Ω: R = R₁R₂/(R₁ + R₂) = 18/9. 9 Ω comes from 1/3 + 1/6 = 1/9, adding the bottoms; 4.5 Ω is the average. Two paths make R smaller than either resistor."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Factor first, then cancel only common factors, never terms. Keep out every x that makes a bottom 0." / "Multiply tops and bottoms; to divide, turn the divisor over and multiply. To add, rewrite over the LCD, then add the tops." / "Clear a compound fraction by multiplying top and bottom by the LCD of its parts; clear a root below with its conjugate."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "Cancel only common factors, after factoring, and track the domain; multiply straight across, divide by inverting, add over the LCD; clear compound fractions with the LCD and roots with the conjugate."

**30 · `teaser`** · scene · TEASER
- Source: the next lesson's hook (1.5's `arrow`).
- Screen: a white arrow on the ground (`FIG.arrow`, a lesson-local copy of 3.5's *World* drawing: shaft, head, fletching
  and the small bow, ground line from (−2, 0) to (2, 0)) points up and flies off the top of the stage; `h = -16t^2 + 160t`
  writes (all white: pink in this lesson means a common factor; place `'top'`); a gray "?" beside the gray words "how high". World box
  (−2.4, −0.6)–(2.4, 2.6); on stages under 700 px wide the equation sits above the figure.
- Learn: "Next: equations. An arrow shot straight up at 160 feet per second: how high does it go before it falls back?"
- Teach: "Next: Equations"
- Ask: "What question does the next lesson start from?" / Answer: "How high an arrow shot straight up at 160 ft/s rises, when its height after t seconds is h = −16t² + 160t."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `circuit-guess` | options (held) | `[data-opt="a2"]` | `[data-opt="a9"]` |
| `domain-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `near-three` | explore | `h.drag([1,0],[3,0])`, `h.drag([3,0],[5,0])`, `h.drag([5,0],[2,0])` (Continue locked after the first two) | none |
| `cancel-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `divide-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `add-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `lcd-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `conjugate-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `errors-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `your-turn` | answer | keys `( 3 x − 5 ) / ( ( x + 1 ) ( x − 3 ) )`, then `check` | keys `3 / ( 2 x − 2 )`, then `check` (✗, Continue locked), then clear and the right keys |

`figure` boxes: `circuit`, `circuit-guess`, `parallel`, `resolve` [[−2, −2.6], [12, 4.9]]; `domain` [[−6, 0], [7, 1.3]];
`domain-root` [[−2, 0], [8, 1.3]]; `near-three` [[−1, −0.4], [7, 0.4]]; `teaser` [[−2, −0.4], [2, 2.2]]; all others
`null`.

**Teacher's guide.**
- Big idea (about 25 minutes): a rational expression is a fraction of polynomials, and it follows the rules of number
  fractions: cancel common factors (never terms), multiply straight across, divide by inverting, add over a common
  denominator. A fraction of fractions clears when multiplied by the LCD of its parts, which is how the two resistors'
  total comes out to 2 Ω.
- Concepts and how they're covered:
  - Rational expressions and their domains: `rational`, `domain-guess`, `domain`, `domain-root`.
  - Simplifying by cancelling common factors; the excluded value: `hole`, `near-three`, `cancel-guess`, `terms-not-factors`.
  - Multiplying and dividing: `multiply`, `divide-guess`, `divide`.
  - Adding and subtracting over the LCD: `add-guess`, `common-bottom`, `lcd`, `lcd-guess`, `subtract`, `your-turn`,
    `your-turn-why`.
  - Compound fractions: `compound`, `parallel`, `resolve`.
  - Rationalizing a denominator: `conjugate-guess`, `conjugate`.
  - Common errors: `errors-guess`, `errors`.
- Examples: resistors of 3 Ω and 6 Ω in parallel; (2x − 1)/(x² + 4), (x³ + x)/(x − 5), √x/(x + 1); (x + 1)/(x² − x − 6);
  √x/(x − 4); (x² − 9)/(x − 3); (x² − 4)/(x² − x − 2); (x² + x − 6)/(x² + 10x + 25) · (2x + 10)/(x − 2);
  (x − 5)/(x² − 9) ÷ (x² − 4x − 5)/(x² + 5x + 6); 1/2 + 1/3; 2/(x + 3) + x/(x − 1); 1/(x² − 4) − 3/(x + 2)²;
  (1 + 2/x)/(1 − 4/x²); 4/(3 + √5); 2/(x + 1) + 1/(x − 3).
- Where students go wrong:
  - Canceling terms instead of factors: (x² − 4)/(x² − x − 2) "=" 4/(x + 2).
  - Adding fractions top to top and bottom to bottom: 1/a + 1/b "=" 2/(a + b) or 1/(a + b).
  - Letting the minus reach only the first term of the second numerator when subtracting.
  - Inverting the wrong fraction when dividing.
  - Forgetting that the simplified form still excludes the canceled value (x + 3 "at x = 3").
  - Using a product of all the bottoms as the LCD: it works but makes larger polynomials to cancel later.
  - Multiplying by √5 instead of the conjugate to clear 3 + √5 from a denominator.
- Background:
  - Combining first, then inverting (the section's other method for compound fractions): (1 + 2/x)/(1 − 4/x²) =
    ((x + 2)/x) ÷ ((x² − 4)/x²) = (x + 2)/x · x²/((x − 2)(x + 2)) = x/(x − 2).
  - A difference quotient, as in calculus: (2/(a + h) − 2/a)/h = (2a − 2(a + h))/(a(a + h)h) = −2h/(a(a + h)h) =
    −2/(a(a + h)). (Our numbers; use your own.)
  - Fractional powers: ((4 + x²)^{1/2} − x²(4 + x²)^{−1/2})/(4 + x²). Factor out the smallest power, (4 + x²)^{−1/2}:
    the top is (4 + x²)^{−1/2}((4 + x²) − x²) = 4(4 + x²)^{−1/2}, so the whole is 4/(4 + x²)^{3/2}.
  - Rationalizing a numerator: (√(9 + h) − 3)/h · (√(9 + h) + 3)/(√(9 + h) + 3) = (9 + h − 9)/(h(√(9 + h) + 3)) =
    1/(√(9 + h) + 3). Calculus uses this to let h shrink to 0.
  - Near the hole: (x² − 9)/(x − 3) at x = 2.99 is 5.99 and at 3.01 is 6.01; the values close in on 6, the value x + 3 would
    give, though at 3 itself the fraction has none.
  - Average cost: if making x shirts costs 400 + 5x + 0.02x² dollars, the cost per shirt is (400 + 5x + 0.02x²)/x =
    400/x + 5 + 0.02x, which is 11 dollars at 100 shirts and again at 200, and less in between.
  - More errors from the section's table: (a + b)/b is not a, a⁻¹ + b⁻¹ is not (a + b)⁻¹, √(a² + b²) is not a + b.
    Test each with a = 3, b = 4: (3 + 4)/4 = 7/4, not 3; 1/3 + 1/4 = 7/12, not 1/7; √25 = 5, not 7.
  - Bhaskara's "infinite quantity": today 3/0 is undefined, because no number times 0 gives 3. Calculus makes his idea
    precise: 3/x grows without bound as x shrinks toward 0.

**Summary** (`src/summary.js`).
- key: `\dfrac{AC}{BC} = \dfrac{A}{B}`, with both C pink (the common factor) and "C ≠ 0" gray beside it.
- keep: (1) "Factor, then cancel only common factors, never terms; keep out every x that makes a bottom 0." (2) "Multiply straight across; to divide, turn the divisor over; to add, rewrite over the LCD and add the tops." (3) "Clear a compound fraction with the LCD of its parts, and a root below with its conjugate."
- hero: the circuit: wires and the white and lavender zigzags draw; "3 Ω" and "6 Ω" write; gray chevrons split at A;
  "R = 18/9 = 2 Ω" writes under it, the 2 blue then white (about 2.6 s).
- strip: none.
- parts: "Two resistors" `circuit`; "Domain" `rational` (still `domain-root`); "Canceling" `hole` (still
  `terms-not-factors`); "Multiplying and dividing" `multiply` (still `divide`); "Adding and subtracting" `add-guess`
  (still `subtract`); "Fractions of fractions; roots" `compound` (still `conjugate`); "Common errors" `errors-guess`
  (still `errors`); "Your turn" `your-turn` (still `your-turn-why`).
- guesses: `circuit-guess` (see `resolve`), `domain-guess`, `cancel-guess`, `divide-guess`, `add-guess`, `lcd-guess`,
  `conjugate-guess`, `errors-guess`, `your-turn` (`opts: { right: '(3x − 5)/((x + 1)(x − 3))', tried: 'another answer first' }`,
  see `your-turn-why`).

**Cards** (name, then text; our wording):
- "Domain of an expression": "The set of real numbers the variable may take. No denominator may be 0, and no square root (or other even root) may be of a negative number."
- "Canceling common factors": "$\dfrac{AC}{BC} = \dfrac{A}{B}$ when $C \ne 0$. A factor of the whole top and the whole bottom cancels. Factor both first: only factors cancel, never terms."
- "Multiplying and dividing fractions": "$\dfrac{A}{B} \cdot \dfrac{C}{D} = \dfrac{AC}{BD}$ and $\dfrac{A}{B} \div \dfrac{C}{D} = \dfrac{A}{B} \cdot \dfrac{D}{C}$. Factor everything, then cancel common factors."
- "Adding fractions": "$\dfrac{A}{C} + \dfrac{B}{C} = \dfrac{A + B}{C}$. Rewrite each fraction over a common denominator, best the least one (LCD: each factor at its highest power), then add the tops."
- Words named in captions, not on cards: rational expression, domain, lowest terms, least common denominator (LCD),
  compound fraction, conjugate, rationalizing the denominator (from 1.2), counterexample (guide only).


### 3.5 `ap-01-5-equations`: Equations

**Quote** (`quotes.json` key `ap-01-5-equations`; Viète appears nowhere else in either course):
- text: "To leave no problem unsolved."
- who: "François Viète (1540–1603)"
- source: "In artem analyticem isagoge (Introduction to the Analytic Art), 1591, its closing words, “nullum non problema solvere” (English as in the translation printed in Jacob Klein, Greek Mathematical Thought and the Origin of Algebra, 1968)"
- attributed: false
- ask: "Viète wrote equations with letters for the known numbers, like ax² + bx + c = 0. How does that help to leave no problem unsolved?"
- answer: "Solving the lettered equation once solves every equation of that shape at once. Completing the square on ax² + bx + c = 0 gives the quadratic formula, which solves every quadratic equation."

**From the course book.**
- The section's application about an object fired straight up, whose height after t seconds is −16t² + v₀t feet, and its
  four questions: when it lands, when it is at a given height (twice), whether it ever reaches a greater height (never),
  and how high it goes (where the discriminant is 0). Used as the HOOK and in `land`, `twice`, `heights` and `resolve`,
  with an arrow at 160 ft/s (D1.5.1).
- The section's definitions of an equation, a solution and equivalent equations, and its Properties of Equality. Used in
  `equation`, `linear` (card), and taken back in `confess`.
- The worked example solving a linear equation, with its check. Used in `linear-guess`, `linear` with 5x − 7 = 2x + 8.
- The worked examples solving a formula for one of its letters; the one about a closed box's surface area. Used in
  `solve-for`, solving A = 2lw + 2wh + 2lh for h (the section solves for w).
- The section's Zero-Product Property and the worked example solving a quadratic by factoring, with its warning that one
  side must be 0. Used in `land` (card), `factor-guess`, `factor` with x² + 2x = 15.
- The worked example solving simple quadratics by square roots. Used in `simple-square` with (x − 2)² = 3.
- The section's rule for completing the square and its margin picture of the missing corner square, and the worked
  example completing the square. Used in `complete-guess` (x² + 10x), `complete-area` (our area picture of the same
  idea, D9), `complete` with x² + 10x + 18 = 0.
- The section's derivation of the quadratic formula. Used in `formula`.
- The worked example using the quadratic formula. Used in `formula-guess`, `plug` with 2x² − 3x − 4 = 0.
- The section's discriminant box and the worked example using the discriminant. Used in `disc-guess`, `discriminant`
  with 9x² + 12x + 4 = 0, x² − 3x + 1 = 0 and x² + 2x + 5 = 0.
- The worked example solving an equation with fractional expressions, whose check throws out one candidate, and the
  section's paragraph on extraneous solutions. Used in `extra-guess`, `confess` with x/(x − 3) − 1/(x + 3) = 6/(x² − 9).
- The worked example solving an equation with a radical. Used in `radical` with x = √(x + 6), and in the YOUR TURN
  (x − 1 = √(x + 5)).
- The worked example solving a fourth-degree equation of quadratic type. Used in `quad-type` with x⁴ − 13x² + 36 = 0.
- The worked example solving an absolute value equation. Used in `abs` with |2x − 3| = 5.
- Left out (to the guide, D1.5.5): solving Newton's law of gravity for a mass; completing the square when x² has a
  coefficient other than 1; the worked example with fractional powers (quadratic type with W = x^{1/6}); the quadratic
  formula's example with no real solution, beyond the count in `discriminant` (the next lesson solves such equations; the
  teaser previews its hook).

**Arc.**
- Hook: an arrow shot straight up at 160 ft/s has height h = −16t² + 160t feet after t seconds. How high does it go?
  (beats 2–3; held). `land` (8), `twice` (20) and `heights` (21) ask the section's other questions; resolved in `resolve`
  (29): the top is the one height reached only once, so there b² − 4ac = 0: 160² − 64h = 0, h = 400 ft.
- Confession (`confess`, 23): `linear-guess` says to "do the same thing to both sides", and `linear`'s caption says each
  such step keeps the solutions. Multiplying both sides by (x − 3)(x + 3), which is 0 at x = −3, let in a false solution; squaring does
  the same (`radical`). The truth: only adding the same quantity or multiplying by a nonzero one is safe; after
  multiplying by an expression in x or squaring, check every candidate in the original equation.
- Your turn (`your-turn`, 27): solve x − 1 = √(x + 5). Tempting wrong answer: −1, the extraneous root of the squared
  equation. Explained in `your-turn-why` (28).
- Takeaway (30); teaser (31): x² − 6x + 13 = 0, where the formula asks for √−16. (Next: Complex Numbers, whose hook this
  is.)

**Colors.**

| Quantity | Color |
| --- | --- |
| equations, the arrow, the ruler, the ground, results once settled | white |
| heights: h in the hook formula, the height ruler's target bar, "256 ft"; the up side x + 5 of the completing-square picture | pink |
| times: t, the time line's points, "t = 2", "t = 8", "t = 10"; the across side x + 5 of the completing-square picture | gold |
| exponents (x², t², x⁴) | violet (periwinkle) |
| the stand-in W = x² of `quad-type` (a second variable beside x) | lavender |
| revealed truths (x = 5, h's formula solved for h, x = −5 or 3, x = 2 ± √3, the corner 25, x = −5 ± √7, the quadratic formula's result (3 ± √41)/4, x = 1, x = 3, x = ±2, ±3, x = 4 or −1, 400 ft) | blue |
| a struck candidate (x = −3, x = −2, x = −1), quantities added to both sides while they move, tags, tick numbers, notes, counters | gray |

Pink and gold keep D3's roles: in the arrow's scenes "up" is height and "across" is time along the time line, and in
`complete-area` they are the area picture's sides. The two never share a scene. The `abs` line draws its two distances
from 0 in gold, as 1.1 does.

**World** (world units: in the arrow's scenes x is seconds and y is feet ÷ 50, so 1 unit up = 50 ft; number-line units
on the real line; 1 unit = 1 in the area picture; y up).
- Sky (`arrow`, `arrow-guess`, `land`, `twice`, `heights`, `resolve`): lesson-local `FIG.sky`. Ground: a gray line from
  (−3, 0) to (0.4, 0). Height ruler (the arrow's path): a white line x = −1 from y = 0 to y = 10 (0–500 ft); ticks every
  1 unit (50 ft), 8 px; labels every 2 units ("100", "200", "300", "400", "500") gray, size 15 (13 on phones), left of the
  ruler, and "ft" gray above the top label. Time line: `AP.line` y = −1.4, span [0, 10], `ticks { every: 1, label: 2 }`,
  `arrows: false`, numbers gray; the gray word "seconds" right of 10. The arrow (`FIG.arrow`): a white shaft 1 unit long
  pointing up, with a head and two fletching strokes, its tip at (−1, y); a small bow (an arc and its string) at the
  ruler's foot, (−1.5, 0)–(−0.5, 0). The arrow's tip height in world units is h(t)/50 with h(t) = −16t² + 160t.
  - `arrow`, `arrow-guess`: box (−3.4, −0.6)–(1.6, 2.6): only the ground and the first 100 ft show; the arrow leaves the
    top of the stage. A gray note "no air resistance" under the ground at (−1, −0.4) on stages at least 700 px wide (in
    the caption's place on phones: the guide says it).
  - `land`: box (−3.4, −2.2)–(10.8, 2.6); gold points `L.point('t0', 0, { name: '0' })`, `L.point('t10', 10, { name: '10' })`
    on the time line, with gray names "launch" and "lands" above them.
  - `twice`: box (−3.4, −2.2)–(10.8, 10.6); a pink bar 1.2 units long across the ruler at y = 5.12 (256 ft) with the pink
    label "256 ft" right of it; two ghost arrows (white, opacity 0.5) with their tips at that height, beside the ruler
    at x = −1.6 and x = −0.4, gray tags "going up" and "coming down"; gold points at t = 2 and t = 8 on the time line.
  - `heights`: the same box. The pink target bar across the ruler at y = h/50; `CH10.handle` `h` on the segment
    (−1, 0)–(−1, 10), `snapT` 0.2/10 (snap 10 ft), starting at (−1, 2) (h = 100). Gold points on the time line at the
    times the arrow is at height h (two, one or none; they slide as h changes, `c` a function; hidden when there is no
    time).
  - `resolve`: the same box; the arrow flies its whole path (10 s of flight in 3 s of play), a gold point riding the time
    line with it; at the top the blue label "400 ft" appears left of the ruler at y = 8 with a 1 px blue leader line.
- `solve-for`: lesson-local `FIG.box`, a closed box drawn in oblique view: front face (0, 0)–(5, 3); the back face offset by
  (1.6, 1.1); white edges 2 px, hidden edges gray dashed. Labels: "l" gold under the front bottom edge, "h" pink left of the
  front left edge, "w" white along the bottom right receding edge. Box (−1, −1)–(7.6, 4.8).
- `complete-area`: `AP.area` at (0, 0), x drawn as 4: `across` [{ `x`, 4 }, { `5`, 5 }], `up` [{ `x`, 4 }, { `5`, 5 }]
  (across gold, up pink); tiles `x^2`, `5x`, `5x`, `25`. Tile (1, 1) starts hidden (its sides and fill at opacity 0, a gray
  dashed outline in its place) and fades in with its label blue. Box (−2, −2)–(11, 11).
- `abs`: `AP.line` span [−7, 7], ticks `{ every: 1, label: 1 }` (`{ every: 1, label: 5 }` under 700 px wide); white points
  at −5 and 5; gold braces 0→5 and −5→0 above the line, each labeled 5. Box (−7.5, −1)–(7.5, 2.2).
- Every other beat has no world figure (`figure: null`).

**Habits.**
- (a) Need → idea → do. Solving: need (the x that makes an equation true) → idea (rewrite it as simpler equations with the
  same solutions until x stands alone) → do (`linear`, `solve-for`, `factor`, `complete`). Quadratics: need (an equation
  that won't factor) → idea (make a perfect square: complete the square, once with letters) → do (`complete-area`,
  `formula`, `plug`). The hook: need (the top of the flight, reached only once) → idea (a height reached once means the
  equation for t has one solution, so the discriminant is 0) → do (`heights`, `resolve`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['h', pink, 'arrow'…'arrow-guess']`,
  `['t', gold, 'arrow'…'arrow-guess']`; `['t = 10', gold, 'land']`; `['h', pink, 'solve-for']`; `['25', blue, 'complete-area']`;
  `['t = 2', gold, 'twice']`, `['t = 8', gold, 'twice']`; `['W', lavender, 'quad-type']`; `['400', blue, 'resolve']`.
  At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines on screen, a fourth replaces the
  oldest; "both sides" moves show the added quantity gray on both sides, then it merges):
  - `arrow`: `h = -16t^2 + 160t` writes (h pink, t gold, the exponent violet); no rewrite.
  - `equation`: `3x + 5 = 20`; then the gray line `3 \cdot 5 + 5 = 20\ \checkmark` writes under it (the 5 flies in for x,
    `extra`, from a gray tag "x = 5"). The ✓ is white, not green: a check, not a verdict on the learner.
  - `linear`: `5x - 7 = 2x + 8` → `5x - 7 + 7 = 2x + 8 + 7` (gray `+ 7` appears on both sides) → `5x = 2x + 15` →
    `5x - 2x = 15` (the `2x` slides across and its sign flips, `key`) → `3x = 15` → `x = 5` (blue; the 3 drops under the
    15 as a divisor, then the division resolves). Gray note: `5 \cdot 5 - 7 = 18 = 2 \cdot 5 + 8`.
  - `solve-for`: `A = 2lw + 2wh + 2lh` → `A - 2lw = 2wh + 2lh` (the `2lw` term slides across, its sign flips) →
    `A - 2lw = (2w + 2l)h` (the two pink h's merge and slide out to the right, `key`; the h is the common factor, pink as in
    D3) → `h = \dfrac{A - 2lw}{2w + 2l}` (blue; the bracket drops under the bar).
  - `land`: `0 = -16t^2 + 160t` → `0 = -16t(t - 10)` (pink `-16t` surfaces from both terms, as 1.3 `common`) →
    `t = 0 \text{ or } t - 10 = 0` (two `AP.sym.arrow` arcs from the `= 0` down to each factor) → `t = 0 \text{ or } t = 10`
    (gold, the 10 flies to the time line's point).
  - `factor`: `x^2 + 2x = 15` → `x^2 + 2x - 15 = 0` (the 15 slides across, sign flips) → `(x + 5)(x - 3) = 0` →
    replaces the oldest line: `x = -5 \text{ or } x = 3` (blue).
  - `simple-square`: `(x - 2)^2 = 3` → `x - 2 = \pm\sqrt3` (the violet exponent fades as the √ grows over the 3) →
    `x = 2 \pm \sqrt3` (blue; the −2 slides across as + 2).
  - `complete-area`: `x^2 + 10x` (from the three tiles' labels, `extra`) → `x^2 + 10x + 25` (the blue 25 flies from the
    corner tile) → `(x + 5)^2` (the gold and pink side labels fly in, `extra`).
  - `complete`: `x^2 + 10x + 18 = 0` → `x^2 + 10x = -18` → `x^2 + 10x + 25 = -18 + 25` (gray `+ 25` on both sides) →
    replaces the oldest line: `(x + 5)^2 = 7` → `x + 5 = \pm\sqrt7` → `x = -5 \pm \sqrt7` (blue).
  - `formula`: `ax^2 + bx + c = 0` → `x^2 + \dfrac{b}{a}x = -\dfrac{c}{a}` → `\left(x + \dfrac{b}{2a}\right)^2 = \dfrac{b^2 - 4ac}{4a^2}`
    (gray tag "add (b/2a)² to both sides" while it morphs) → replaces the oldest line:
    `x + \dfrac{b}{2a} = \pm\dfrac{\sqrt{b^2 - 4ac}}{2a}` → `x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}` (blue).
  - `plug`: `2x^2 - 3x - 4 = 0` with gray tags `a = 2`, `b = -3`, `c = -4` under the coefficients →
    `x = \dfrac{-(-3) \pm \sqrt{(-3)^2 - 4(2)(-4)}}{2(2)}` (each number flies from its tag, `extra`) →
    `x = \dfrac{3 \pm \sqrt{9 + 32}}{4}` → `x = \dfrac{3 \pm \sqrt{41}}{4}` (blue), gray note `\approx 2.35 \text{ or } -0.85`.
  - `disc-guess`: `9x^2 + 12x + 4 = 0`; no rewrite before the options.
  - `discriminant`: three lines write one by one, each with its gray note: `x^2 - 3x + 1 = 0` "D = 9 − 4 = 5 > 0: two";
    `9x^2 + 12x + 4 = 0` "D = 144 − 144 = 0: one"; `x^2 + 2x + 5 = 0` "D = 4 − 20 = −16 < 0: none". (Each note rides at the
    end of its own line, not on a row of its own, so the beat stays at three lines.)
  - `twice`: `256 = -16t^2 + 160t` → `16t^2 - 160t + 256 = 0` → `t^2 - 10t + 16 = 0` (gray tag "÷ 16") → replaces the
    oldest line: `(t - 2)(t - 8) = 0` → `t = 2 \text{ or } t = 8` (gold; the 2 and 8 fly to the time line's points).
  - `extra-guess`: line 1 `\dfrac{x}{x - 3} - \dfrac{1}{x + 3} = \dfrac{6}{x^2 - 9}` stays; line 2 writes
    `x(x + 3) - (x - 3) = 6` (gray tag "× (x − 3)(x + 3)" before it) → in place `x^2 + 2x - 3 = 0` → in place
    `(x + 3)(x - 1) = 0`; line 3 writes `x = -3 \text{ or } x = 1`.
  - `confess`: line 3 is replaced in place by the same text with `x = -3` gray and `x = 1` blue; then
    `AP.sym.cancel(eqs, 'l3', [['x = -3', 0]])` slashes the gray candidate (not `eqs.strike`, which strikes a whole line,
    and x = 1 shares it; the slash comes after the replace, since a replace takes marks away); line 2 is replaced by the gray check
    `x = 1:\ -\tfrac12 - \tfrac14 = -\tfrac34 = \tfrac{6}{-8}`; a gray note on line 1 under `x + 3`: "0 at x = −3".
  - `radical`: `x = \sqrt{x + 6}` → `x^2 = x + 6` (the violet 2 grows on both sides) → `x^2 - x - 6 = 0` → replaces the
    oldest line: `(x - 3)(x + 2) = 0`; line 3 `x = 3\ \checkmark \quad x = -2:\ -2 \ne \sqrt4` (the 3 blue, the part from
    `x = -2` on gray; then `AP.sym.cancel` slashes the fragment `x = -2`, not the whole line).
  - `quad-type`: `x^4 - 13x^2 + 36 = 0` → `(x^2)^2 - 13x^2 + 36 = 0` → `W^2 - 13W + 36 = 0` (each `x^2` morphs into a
    lavender W, gray tag `W = x^2`) → replaces the oldest line: `(W - 4)(W - 9) = 0` → `x^2 = 4 \text{ or } x^2 = 9` (the
    W's morph back) → `x = \pm 2 \text{ or } x = \pm 3` (blue).
  - `abs`: `|2x - 3| = 5` → `2x - 3 = 5 \text{ or } 2x - 3 = -5` (the 5 and −5 fly from the line's two points, `extra`) →
    `2x = 8 \text{ or } 2x = -2` → replaces the oldest line: `x = 4 \text{ or } x = -1` (blue).
  - `your-turn-why`: `x - 1 = \sqrt{x + 5}` → `(x - 1)^2 = x + 5` → `x^2 - 2x + 1 = x + 5` → replaces the oldest line:
    `x^2 - 3x - 4 = 0` → `(x - 4)(x + 1) = 0`; line 3: `x = 4:\ 3 = \sqrt9\ \checkmark \quad x = -1:\ -2 \ne \sqrt4` (the 4
    blue, the part from `x = -1` on gray; then `AP.sym.cancel` slashes the fragment `x = -1`, not the whole line).
  - `resolve`: `h = -16t^2 + 160t` → `16t^2 - 160t + h = 0` → `160^2 - 4 \cdot 16 \cdot h = 0` (gray tag "one time: D = 0";
    the 160 and 16 fly from the line above, `key`) → replaces the oldest line: `25600 = 64h` → `h = 400` (blue; the label
    "400 ft" drops onto the ruler).
- (d) Live and morphing figures:
  - `heights` (live; claim: a height below 400 ft is reached twice, 400 ft once, above it never): the learner drags the pink
    bar; readout rows "h" (ft), "b² − 4ac" (25600 − 64h) and "t" (two times to 0.1 s, one time, or "none") follow, and the
    gold points on the time line slide, merge at t = 5, and vanish.
  - `resolve`, `arrow`, `teaser`-style flights: the arrow's tip follows h(t)/50 as t runs.
  - `complete-area` (morph): the missing corner fills in.

**Beats.**

**2 · `arrow`** · scene · HOOK
- Source: the application about an object fired straight up (an arrow; speed changed).
- Screen: the ground, the bow and the ruler's foot draw; the arrow leaves the bow and flies up off the top of the stage;
  `h = -16t^2 + 160t` writes beside the figure (above it on phones).
- Learn: "An arrow is shot straight up at 160 feet per second. After t seconds it is h = −16t² + 160t feet high, ignoring the air."
- Teach: "Watch the arrow leave the bow."
- Ask: "What does the picture show?" / Answer: "An arrow shot straight up at 160 ft/s; its height after t seconds is h = −16t² + 160t feet, neglecting air resistance."

**3 · `arrow-guess`** · guess · held
- Source: the same application.
- Do: `W.options` `a400` "400 feet", `a800` "800 feet", `a1600` "1600 feet". Saved; judged in `resolve`.
- Learn: "How high does the arrow go before it falls back?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. Equations will pin this down exactly; we'll check at the end."
- Ask: "What is the greatest height the arrow reaches?" / Answer: "Held until the end of the lesson: 400 ft, the height where 16t² − 160t + h = 0 has exactly one solution."

**4 · `equation`** · scene
- Source: the section's definitions of an equation and a solution (numbers changed).
- Screen: the sky fades; the TMT of `equation`.
- Learn: "An equation says two expressions are equal. A solution makes it true: 3 · 5 + 5 = 20, so x = 5 solves 3x + 5 = 20."
- Teach: "Watch 5 go in for x."
- Ask: "What is a solution of an equation?" / Answer: "A value of the variable that makes the equation true; x = 5 solves 3x + 5 = 20 because 3 · 5 + 5 = 20."

**5 · `linear-guess`** · guess
- Source: the worked example solving a linear equation (numbers changed).
- Screen: `5x - 7 = 2x + 8`.
- Do: `W.options` (`tex: true`) `r` "$x = 5$", `w1` "$x = \tfrac{15}{7}$", `w2` "$x = \tfrac13$".
- Check: right `r`; wrong `w1`.
- Learn: "To solve, do the same thing to both sides until x stands alone. What is x in 5x − 7 = 2x + 8?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: take 2x from both sides and add 7: 3x = 15, so x = 5. Check: both sides are 18."
- After (`w1`): "That adds 2x to the left instead of taking it away. Subtract 2x from both sides: 3x − 7 = 8, so x = 5."
- After (`w2`): "That moves the 7 the wrong way. Add 7 to both sides, not subtract: 3x = 15, so x = 5."
- Ask: "Solve 5x − 7 = 2x + 8." / Answer: "x = 5: subtracting 2x and adding 7 on both sides gives 3x = 15; check: 5 · 5 − 7 = 18 = 2 · 5 + 8."

**6 · `linear`** · reveal
- Source: the same worked example and the section's Properties of Equality.
- Screen: the TMT of `linear`; then `CH10.card` "Properties of Equality".
- Learn: "Add 7 to both sides, take 2x from both, divide by 3: x = 5. Each step gives an equivalent equation, one with the same solutions."
- Teach: "Read the card."
- Ask: "Why does each step keep the solution?" / Answer: "Adding the same quantity to both sides, or multiplying both by the same nonzero number, gives an equivalent equation: one with exactly the same solutions."

**7 · `solve-for`** · reveal
- Source: the worked example solving the surface area formula of a closed box for one of its letters (letter changed).
- Screen: the box of *World* draws with its labels; the TMT of `solve-for` beside it.
- Learn: "A formula is an equation too. To solve A = 2lw + 2wh + 2lh for h, treat the other letters as numbers: gather the h terms, factor h out, divide."
- Teach: "Watch h come out as a common factor."
- Ask: "Solve A = 2lw + 2wh + 2lh for h." / Answer: "h = (A − 2lw)/(2w + 2l): subtract 2lw, factor h out of 2wh + 2lh, then divide by 2w + 2l."

**8 · `land`** · reveal
- Source: the application's first question, when the object comes back to the ground.
- Screen: the sky (box of `land`); the TMT of `land`; the gold points 0 and 10 pop on the time line; then `CH10.card`
  "Zero-Product Property".
- Learn: "The arrow lands when h = 0. Factor: −16t(t − 10) = 0. A product is 0 only if a factor is 0, so t = 0, the launch, or t = 10."
- Teach: "Read the card."
- Ask: "When does the arrow come back to the ground?" / Answer: "After 10 seconds: 0 = −16t² + 160t = −16t(t − 10), and a product is 0 only when a factor is, so t = 0 (the launch) or t = 10."

**9 · `factor-guess`** · guess
- Source: the worked example solving a quadratic by factoring (numbers changed).
- Screen: `x^2 + 2x = 15`.
- Do: `W.options` `r` "3 and −5", `w1` "15 and 13", `w2` "−3 and 5".
- Check: right `r`; wrong `w1`.
- Learn: "Which numbers solve x² + 2x = 15?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: move 15 over, x² + 2x − 15 = 0, factor, (x + 5)(x − 3) = 0, and set each factor to 0."
- After (`w1`): "x(x + 2) = 15 doesn't force x = 15: 3 · 5 is 15 too. Only a product of 0 forces a factor, so move 15 over first."
- After (`w2`): "Check 5: 25 + 10 = 35, not 15. The factors are (x + 5)(x − 3), so x = −5 or x = 3."
- Ask: "Solve x² + 2x = 15." / Answer: "x = 3 or x = −5: x² + 2x − 15 = (x + 5)(x − 3) = 0. Check: 9 + 6 = 15 and 25 − 10 = 15."

**10 · `factor`** · reveal
- Source: the same worked example and its warning that one side must be 0.
- Screen: the TMT of `factor`.
- Learn: "Get 0 on one side first: x² + 2x − 15 = 0. Factor, (x + 5)(x − 3) = 0, and the Zero-Product Property gives x = −5 or x = 3."
- Teach: "Watch the 15 move across first."
- Ask: "Why must one side be 0 before factoring?" / Answer: "Only 0 forces a factor's value: if AB = 0, then A = 0 or B = 0. A product equal to 15 could be 3 · 5, 1 · 15 or anything else."

**11 · `simple-square`** · reveal
- Source: the worked example solving simple quadratics by square roots (numbers changed).
- Screen: the TMT of `simple-square`.
- Learn: "If a square is 3, what was squared is √3 or −√3. So x − 2 = ±√3 and x = 2 ± √3: two solutions."
- Teach: "Watch the square root give two answers."
- Ask: "Solve (x − 2)² = 3." / Answer: "x = 2 + √3 or x = 2 − √3: x − 2 must be √3 or −√3, since both square to 3."

**12 · `complete-guess`** · guess
- Source: the section's rule for completing the square (number changed).
- Screen: `x^2 + 10x + \square`.
- Do: `W.options` `r` "25", `w1` "100", `w2` "5".
- Check: right `r`; wrong `w1`.
- Learn: "Which number in the box makes x² + 10x + ▢ a perfect square, the square of something?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: half of 10 is 5, and 5² = 25. x² + 10x + 25 = (x + 5)²."
- After (`w1`): "100 squares the whole 10. Half of 10 is 5, and 5² = 25: x² + 10x + 25 = (x + 5)²."
- After (`w2`): "5 is half of 10; now square it: 25. Then x² + 10x + 25 = (x + 5)²."
- Ask: "What must be added to x² + 10x to make a perfect square?" / Answer: "25, the square of half of 10: x² + 10x + 25 = (x + 5)²."

**13 · `complete-area`** · reveal
- Source: the section's margin picture of completing the square (our area drawing of it, D9).
- Screen: the `complete-area` picture draws with its corner missing (gray dashed); the corner fills in blue "25"; the TMT of
  `complete-area`; then `CH10.card` "Completing the Square".
- Learn: "x² + 10x is a square with two 5x strips and its corner missing. The corner is 5 by 5: add 25 and you have (x + 5)²."
- Teach: "Watch the missing corner fill in."
- Ask: "Why is the number to add the square of half the coefficient of x?" / Answer: "Split bx into two strips b/2 wide along a side of x²; the square they nearly make is missing a (b/2)-by-(b/2) corner, so adding (b/2)² completes (x + b/2)²."

**14 · `complete`** · reveal
- Source: the worked example solving by completing the square (numbers changed).
- Screen: the TMT of `complete`.
- Learn: "Solve x² + 10x + 18 = 0: move 18 over, add 25 to both sides to complete the square, (x + 5)² = 7, so x = −5 ± √7."
- Teach: "Watch 25 go on both sides."
- Ask: "Solve x² + 10x + 18 = 0 by completing the square." / Answer: "x = −5 ± √7: x² + 10x = −18, add 25 to both sides, (x + 5)² = 7, so x + 5 = ±√7. (About −2.35 and −7.65.)"

**15 · `formula`** · reveal
- Source: the section's derivation of the quadratic formula by completing the square.
- Screen: the TMT of `formula`; then `CH10.card` "The Quadratic Formula".
- Learn: "Complete the square once on ax² + bx + c = 0, with letters, and you solve every quadratic at once: the quadratic formula."
- Teach: "Read the card."
- Ask: "Where does the quadratic formula come from?" / Answer: "From completing the square on ax² + bx + c = 0: divide by a, add (b/2a)² to both sides, take square roots, and solve for x."

**16 · `formula-guess`** · guess
- Source: the worked example using the quadratic formula (numbers changed).
- Screen: `2x^2 - 3x - 4 = 0`.
- Do: `W.options` (`tex: true`) `r` "$\dfrac{3 \pm \sqrt{41}}{4}$", `w1` "$\dfrac{-3 \pm \sqrt{41}}{4}$", `w2`
  "$\dfrac{3 \pm \sqrt{-23}}{4}$".
- Check: right `r`; wrong `w1`.
- Learn: "Use the formula on 2x² − 3x − 4 = 0. Which are the solutions?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: a = 2, b = −3, c = −4. So −b = 3, and b² − 4ac = 9 + 32 = 41."
- After (`w1`): "b is −3, so −b is +3. Watch the sign: x = (3 ± √41)/4."
- After (`w2`): "c is −4, so −4ac = −4 · 2 · (−4) = +32, and b² − 4ac = 9 + 32 = 41."
- Ask: "What are the solutions of 2x² − 3x − 4 = 0?" / Answer: "x = (3 ± √41)/4, about 2.35 and −0.85: with a = 2, b = −3, c = −4, −b = 3 and b² − 4ac = 41."

**17 · `plug`** · reveal
- Source: the same worked example.
- Screen: the TMT of `plug`.
- Learn: "Read a, b and c with their signs, then drop them into the formula: x = (3 ± √41)/4, about 2.35 or −0.85."
- Teach: "Watch each number fly into the formula."
- Ask: "How do you use the quadratic formula?" / Answer: "Write the equation as ax² + bx + c = 0, read a, b and c with their signs (here 2, −3, −4), and substitute: x = (3 ± √(9 + 32))/4."

**18 · `disc-guess`** · guess
- Source: the worked example using the discriminant (equation changed).
- Screen: `9x^2 + 12x + 4 = 0`.
- Do: `W.options` `two` "two", `one` "one", `none` "none".
- Check: right `one`; wrong `two`.
- Learn: "How many real solutions does 9x² + 12x + 4 = 0 have?"
- Teach: "Tap one of the three boxes below."
- After (`one`): "Right: b² − 4ac = 144 − 144 = 0, so ± adds nothing: x = −12/18 = −2/3 only. It's (3x + 2)² = 0."
- After (`two`): "± usually gives two, but here b² − 4ac = 144 − 144 = 0, and ±0 is just 0. One solution: −2/3."
- After (`none`): "None happens when b² − 4ac is negative. Here it is 144 − 144 = 0: exactly one solution, −2/3."
- Ask: "How many real solutions has 9x² + 12x + 4 = 0?" / Answer: "One: b² − 4ac = 12² − 4 · 9 · 4 = 0, so x = −12/18 = −2/3; the left side is (3x + 2)²."

**19 · `discriminant`** · reveal
- Source: the section's discriminant box and the same worked example (equations changed).
- Screen: the three lines of `discriminant`; then `CH10.card` "The Discriminant".
- Learn: "The number under the root, b² − 4ac, is the discriminant. Positive: two solutions. Zero: one. Negative: none."
- Teach: "Read the card."
- Ask: "Why does a negative discriminant mean no real solution?" / Answer: "The formula needs √(b² − 4ac), and no real number squares to a negative; x² + 2x + 5 = 0 has D = −16, so it has no real solution."

**20 · `twice`** · reveal
- Source: the application's second question, when the object is at a given height (height changed).
- Screen: the sky (box of `twice`): the pink bar at 256 ft, the two ghost arrows, then the TMT of `twice` and the gold
  points at 2 and 8.
- Learn: "When is the arrow 256 feet up? Divide by 16: t² − 10t + 16 = 0, so t = 2 or t = 8. Once going up, once coming down."
- Teach: "Find the two times on the time line."
- Ask: "When is the arrow 256 ft high?" / Answer: "At t = 2 s on the way up and t = 8 s on the way down: 16t² − 160t + 256 = 0 is t² − 10t + 16 = (t − 2)(t − 8) = 0."

**21 · `heights`** · explore
- Source: the application's second and third questions (heights reached twice, and a height never reached).
- Screen: the sky (box of `heights`); readout rows `h` "h" (value, unit `ft`, dp 0), `d` "b^2 - 4ac" (25600 − 64h, dp 0),
  `t` "t" (`1.9\text{ s or }8.1\text{ s}` to 0.1 s, `5\text{ s}`, or `\text{none}` in gray); the gray counter.
- Do: `CH10.handle` `h` (on (−1, 0)–(−1, 10), snap 0.2 = 10 ft, start (−1, 2)); `CH10.readout` rows `h`, `d`, `t`.
- Done: a release at a height with two times and a release at a height with none (gray counter "○ two times ○ no time",
  each ○ turning to ● when met; the start at 100 ft does not count, only releases).
- Learn: "Drag the pink bar to a height. For each height, the equation 16t² − 160t + h = 0 has two times, one, or none."
- Teach: "Drag the white dot up and down the ruler."
- After (done): "Low heights come twice, high ones never, as b² − 4ac turns from positive to negative. Where is it exactly 0?"
- Ask: "Which heights does the arrow reach twice, and which never?" / Answer: "Every height below the top is reached twice (b² − 4ac > 0), heights above it never (b² − 4ac < 0); the top itself is reached once, where b² − 4ac = 0."

**22 · `extra-guess`** · guess
- Source: the worked example solving an equation with fractional expressions (fractions changed).
- Screen: the TMT of `extra-guess` (the equation, the cleared quadratic, and its two candidates).
- Do: `W.options` `r` "only x = 1", `w1` "both", `w2` "only x = −3".
- Check: right `r`; wrong `w1`.
- Learn: "Multiplying both sides by (x − 3)(x + 3) gave x = −3 or x = 1. Which of them solve the original equation?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: at x = −3 the term 1/(x + 3) divides by 0, so −3 can't be a solution. x = 1 checks: both sides are −3/4."
- After (`w1`): "Put −3 into the original: 1/(x + 3) becomes 1/0, undefined. Only x = 1 checks."
- After (`w2`): "−3 makes x + 3 zero, a zero bottom. It's x = 1 that checks: both sides are −3/4."
- Ask: "Which of x = −3 and x = 1 solve x/(x − 3) − 1/(x + 3) = 6/(x² − 9)?" / Answer: "Only x = 1 (both sides −3/4); x = −3 makes two denominators 0, so it is not in the equation's domain."

**23 · `confess`** · reveal · CONFESSION
- Source: the section's paragraph on extraneous solutions and the check of the same worked example.
- Screen: the TMT of `confess`: x = −3 struck gray, x = 1 blue with its check; the "Properties of Equality" card returns
  (`CH10.card`, same text) with the word "nonzero" flashing.
- Learn: "I have to confess: “do the same to both sides” was too loose. (x − 3)(x + 3) is 0 at x = −3, and multiplying by 0 let a false solution in."
- Teach: "Find the word the card stressed."
- Ask: "What went wrong, and what is the rule?" / Answer: "Multiplying by an expression in x multiplies by 0 at some x, which the Properties of Equality don't allow; it can add solutions. So after multiplying by an expression with x (or squaring), check every candidate in the original equation."

**24 · `radical`** · reveal
- Source: the worked example solving an equation with a radical, and the section's remark that squaring turns 1 ≠ −1 into a true equation (equation changed).
- Screen: the TMT of `radical`.
- Learn: "Squaring adds false solutions too: −2 and 2 have the same square. x = √(x + 6) gives 3 and −2, and −2 is extraneous. Always check."
- Teach: "Check each candidate in the original."
- Ask: "Solve x = √(x + 6)." / Answer: "x = 3. Squaring gives x² − x − 6 = (x − 3)(x + 2) = 0, so 3 or −2; but at −2 the left is −2 and √4 = 2, so −2 is extraneous."

**25 · `quad-type`** · reveal
- Source: the worked example solving a fourth-degree equation of quadratic type (numbers changed).
- Screen: the TMT of `quad-type`.
- Learn: "x⁴ − 13x² + 36 = 0 is a quadratic in disguise: let W = x². Then W = 4 or 9, so x = ±2 or ±3: four solutions."
- Teach: "Watch x² turn into W and back."
- Ask: "Solve x⁴ − 13x² + 36 = 0." / Answer: "x = ±2 or ±3: with W = x² it is W² − 13W + 36 = (W − 4)(W − 9) = 0, so x² = 4 or x² = 9."

**26 · `abs`** · reveal
- Source: the worked example solving an absolute value equation (numbers changed).
- Screen: the line of *World* with the gold distances 5 on each side of 0; the TMT of `abs`.
- Learn: "|2x − 3| = 5 says 2x − 3 is 5 away from 0, so it's 5 or −5. Two equations: x = 4 or x = −1."
- Teach: "Find the two numbers 5 away from 0."
- Ask: "Solve |2x − 3| = 5." / Answer: "x = 4 or x = −1: 2x − 3 = 5 gives x = 4 and 2x − 3 = −5 gives x = −1; |5| = |−5| = 5."

**27 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example solving an equation with a radical (equation changed).
- Screen: `x - 1 = \sqrt{x + 5}` large on the left; the answer box and keypad.
- Do: `AP.answer` with `prompt` "Solve x − 1 = √(x + 5). Type the solution.", `answer` `4`, `vars` `[]`, `form` `['exact']`,
  `keys` `{ drop: ['π', '√', '±', '^'] }`; hints: `-1` → "Check −1 in the original: −1 − 1 = −2, but √4 = 2. Squaring
  let −1 in; it's extraneous."; fallback "Square both sides: (x − 1)² = x² − 2x + 1 = x + 5. Solve, then check each answer
  in the original."
- Check: right keys `4`, `check`; wrong keys `−`, `1`, `check`.
- Learn: "Your turn. Solve x − 1 = √(x + 5), and check what you find."
- Teach: "Type the answer, then press Check."
- Ask: "Solve x − 1 = √(x + 5)." / Answer: "x = 4. Squaring gives x² − 3x − 4 = (x − 4)(x + 1) = 0; x = 4 checks (3 = √9), but x = −1 gives −2 on the left and √4 = 2 on the right."

**28 · `your-turn-why`** · reveal
- Source: the same worked example (checking the candidates).
- Screen: the TMT of `your-turn-why`.
- Learn: "Squaring gives x² − 3x − 4 = 0: x = 4 or −1. At −1 the left is −2 and the root is 2; squaring hid the sign. Only 4 works."
- Teach: "Compare the two checks."
- Ask: "Why is −1 not a solution of x − 1 = √(x + 5)?" / Answer: "It solves the squared equation, (−2)² = 4, but not the original: −1 − 1 = −2 while √(−1 + 5) = 2. A square root is never negative."

**29 · `resolve`** · reveal · HOOK RESOLVED (judges `arrow-guess`)
- Source: the application's last question, the greatest height (speed changed).
- Screen: the sky (box of `resolve`); the TMT of `resolve`; the arrow flies its whole path, its gold time point riding the
  time line, and pauses at the top as "400 ft" (blue) drops onto the ruler; the `arrow-guess` boxes return with the saved
  pick and "400 feet" framed blue (✓ if picked).
- Learn: "The top is the one height reached only once, so there b² − 4ac = 0: 160² − 4 · 16 · h = 0, and h = 400 feet."
- Teach: "Compare your guess with the blue answer."
- Ask: "How high does the arrow go, and why not 800 or 1600 feet?" / Answer: "400 ft, reached at t = 5 s: 25600 − 64h = 0. 1600 is 160 ft/s for 10 s and 800 is 160 ft/s for 5 s, but the arrow slows as it climbs, averaging 80 ft/s on the way up."

**30 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Solve by equivalent steps: add the same thing to both sides, or multiply by the same nonzero thing." / "A quadratic: get 0 on one side, then factor, complete the square or use the formula. b² − 4ac says how many solutions." / "After multiplying by an expression in x, or squaring, check every answer in the original equation."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "Equivalent steps keep the solutions; quadratics are solved by factoring, completing the square or the formula, with the discriminant counting solutions; steps that can add solutions demand a check."

**31 · `teaser`** · scene · TEASER
- Source: the next lesson's hook (1.6's `stuck` and `count-guess`), D1.5.6.
- Screen: `x^2 - 6x + 13 = 0` writes (`place: 'top'`); it morphs into `x = \dfrac{6 \pm \sqrt{-16}}{2}` (6, 36 − 52 as in
  1.6's `stuck`, shown here in one replace); a gray "?" rises over `\sqrt{-16}`. `figure: null`.
- Learn: "Next: the formula on x² − 6x + 13 = 0 asks for √−16, and no real number squares to −16. Does it have solutions at all?"
- Teach: "Next: Complex Numbers"
- Ask: "What question does the next lesson start from?" / Answer: "How many solutions x² − 6x + 13 = 0 has, when the quadratic formula needs √−16 and no real number squares to −16."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `arrow-guess` | options (held) | `[data-opt="a400"]` | `[data-opt="a1600"]` |
| `linear-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `factor-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `complete-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `formula-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `disc-guess` | options | `[data-opt="one"]` | `[data-opt="two"]` |
| `heights` | explore | `h.drag([-1,2],[-1,5])` (250 ft: two times; Continue still locked), `h.drag([-1,5],[-1,9])` (450 ft: none) | none |
| `extra-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `your-turn` | answer | keys `4`, then `check` | keys `− 1`, then `check` (✗, Continue locked), then clear and `4`, `check` |

`figure` boxes: `arrow`, `arrow-guess` [[−3, −0.4], [1.2, 2.2]]; `land` [[−3, −2], [10.4, 2.2]]; `twice`, `heights`,
`resolve` [[−3, −2], [10.4, 10.2]]; `solve-for` [[−0.6, −0.6], [7.2, 4.4]]; `complete-area` [[0, 0], [9, 9]];
`abs` [[−7, −0.6], [7, 1.8]]; all others `null`.

**Teacher's guide.**
- Big idea (about 30 minutes): to solve an equation, rewrite it as simpler equations with the same solutions. Quadratics
  need 0 on one side and then factoring, completing the square or the quadratic formula, which is completing the square
  done once with letters; its discriminant b² − 4ac counts the solutions. Steps that are not equivalent (multiplying by an
  expression in x, squaring) can add false solutions, so check. The arrow's top is the height whose equation has one
  solution: 400 ft.
- Concepts and how they're covered:
  - Equations, solutions, equivalent equations: `equation`, `linear-guess`, `linear`.
  - Solving a formula for one letter: `solve-for`.
  - Quadratics by factoring (Zero-Product Property): `land`, `factor-guess`, `factor`.
  - Square roots and completing the square: `simple-square`, `complete-guess`, `complete-area`, `complete`.
  - The quadratic formula: `formula`, `formula-guess`, `plug`.
  - The discriminant: `disc-guess`, `discriminant`, `twice`, `heights`, `resolve`.
  - Extraneous solutions (fractions, radicals): `extra-guess`, `confess`, `radical`, `your-turn`, `your-turn-why`.
  - Other types: quadratic type, absolute value: `quad-type`, `abs`.
  - The arrow: `arrow`, `arrow-guess`, `land`, `twice`, `heights`, `resolve`.
- Examples: the arrow at 160 ft/s (lands at 10 s, 256 ft at 2 s and 8 s, never 500 ft, top 400 ft at 5 s); 3x + 5 = 20;
  5x − 7 = 2x + 8; A = 2lw + 2wh + 2lh for h; x² + 2x = 15; (x − 2)² = 3; x² + 10x + 18 = 0; 2x² − 3x − 4 = 0;
  9x² + 12x + 4 = 0, x² − 3x + 1 = 0, x² + 2x + 5 = 0; x/(x − 3) − 1/(x + 3) = 6/(x² − 9); x = √(x + 6);
  x⁴ − 13x² + 36 = 0; |2x − 3| = 5; x − 1 = √(x + 5).
- Where students go wrong:
  - Factoring before getting 0 on one side: x(x + 2) = 15 "so" x = 15 or x + 2 = 15.
  - Losing the ± when taking a square root.
  - Completing the square by adding (b/2)² to one side only, or adding b² instead of (b/2)².
  - Sign slips in the formula: −b when b is negative; −4ac when c is negative.
  - Not checking after multiplying by an expression in x or squaring, and keeping an extraneous solution.
  - Solving |X| = C as X = C only.
  - Dividing both sides by x (losing the solution x = 0, as in −16t² + 160t = 0).
- Background:
  - Solving for a letter in a law of physics: F = GmM/r² solved for m is m = Fr²/(GM). (Our letter; use your own.)
  - Completing the square when x² has a coefficient: 2x² − 8x + 2 = 0 → 2(x² − 4x) = −2 → 2(x² − 4x + 4) = −2 + 8 →
    (x − 2)² = 3 → x = 2 ± √3. The 4 added inside the parentheses is 8 on the left, so 8 goes on the right.
  - Fractional powers of quadratic type: x^{1/3} − x^{1/6} − 6 = 0 with W = x^{1/6} is W² − W − 6 = (W − 3)(W + 2) = 0.
    W = 3 gives x = 3⁶ = 729 (check: 9 − 3 − 6 = 0); W = −2 gives x = 64, but 64^{1/6} = 2, not −2, so 64 is extraneous
    (check: 4 − 2 − 6 = −4).
  - The arrow at 500 ft: 16t² − 160t + 500 = 0 has b² − 4ac = 25600 − 32000 = −6400 < 0, so it never gets there.
  - Why the top is at t = 5: the two times for any height are symmetric about the middle of the flight, t = 5, where they
    meet. h(5) = −400 + 800 = 400.
  - A formula for the top of any such flight: b² − 4ac = v₀² − 64h = 0 gives h = v₀²/64. At 160 ft/s that is 25600/64 = 400.
  - Viète (in the section's margin) wrote equations with letters for the known numbers, which is what made a formula for
    every quadratic possible; he also broke an enemy's cipher. His closing words are the quote.
  - Equivalent equations: multiplying by a nonzero number can be undone (divide by it), so no solution is gained or lost;
    multiplying by 0, or squaring, cannot be undone.

**Summary** (`src/summary.js`).
- key: `x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}`, white, with a gray brace under `b^2 - 4ac` labeled "how many".
- keep: (1) "Equivalent steps keep the solutions: add the same thing to both sides, or multiply by the same nonzero thing." (2) "Quadratics: 0 on one side, then factor, complete the square, or use the formula; b² − 4ac counts the solutions." (3) "After multiplying by an expression in x, or squaring, check every answer: some may be extraneous."
- hero: the sky: the ruler draws; the arrow flies up and back down as its gold time point runs 0 to 10; at the top
  "400 ft" writes, blue then white (about 2.8 s).
- strip: none.
- parts: "How high?" `arrow`; "Linear equations" `equation` (still `solve-for`); "Factoring" `land` (still `factor`);
  "Completing the square" `simple-square` (still `complete`); "The formula and the discriminant" `formula` (still
  `heights`); "False solutions" `extra-guess` (still `radical`); "Other types" `quad-type` (still `abs`); "Your turn"
  `your-turn` (still `your-turn-why`).
- guesses: `arrow-guess` (see `resolve`), `linear-guess`, `factor-guess`, `complete-guess`, `formula-guess`, `disc-guess`,
  `extra-guess`, `your-turn` (`opts: { right: 'x = 4', tried: 'another answer first' }`, see `your-turn-why`).

**Cards** (name, then text; our wording):
- "Properties of Equality": "$A = B$ has the same solutions as $A + C = B + C$, and, when $C \ne 0$, as $CA = CB$. Adding the same quantity to both sides, or multiplying both by the same nonzero quantity, gives an equivalent equation."
- "Zero-Product Property": "$AB = 0$ exactly when $A = 0$ or $B = 0$. Get 0 alone on one side, factor, and set each factor equal to 0."
- "Completing the Square": "To make $x^2 + bx$ a perfect square, add $\left(\tfrac{b}{2}\right)^2$, the square of half the coefficient of $x$: $x^2 + bx + \left(\tfrac{b}{2}\right)^2 = \left(x + \tfrac{b}{2}\right)^2$."
- "The Quadratic Formula": "The solutions of $ax^2 + bx + c = 0$, where $a \ne 0$, are $x = \dfrac{-b \pm \sqrt{b^2 - 4ac}}{2a}$."
- "The Discriminant": "For $ax^2 + bx + c = 0$, $D = b^2 - 4ac$. If $D > 0$ there are two real solutions, if $D = 0$ exactly one, and if $D < 0$ none."
- Words named in captions, not on cards: equation, solution, equivalent equation, linear equation, quadratic equation,
  perfect square, extraneous solution, quadratic type.


### 3.6 `ap-01-6-complex-numbers`: Complex Numbers

**Quote** (`quotes.json` key `ap-01-6-complex-numbers`; this passage appears nowhere else in either course; D1.6.8):
- text: "In this manner we are led to the idea of numbers, which from their nature are impossible; and therefore they are usually called imaginary quantities, because they exist merely in the imagination."
- who: "Leonhard Euler (1707–1783)"
- source: "Elements of Algebra, 1770, Part I, Section I, Chapter XIII, §143 (trans. John Hewlett, 1822)"
- attributed: false
- ask: "Euler called √−4 'impossible', yet he computed with it. What do we know about √−4 that lets us compute with it?"
- answer: "That it is a number whose square is −4. With i² = −1 it is 2i, since (2i)² = 4i² = −4. Knowing how a number multiplies is enough to compute with it, imaginary or not."

**From the course book.**
- The section's opening: x² + 4 = 0 has no real solution, because no real square is negative, so a new number i with
  i² = −1 is invented. Used as the HOOK with our own equation x² − 6x + 13 = 0 (discriminant −16), in `stuck`,
  `count-guess`, `never-zero`, `why-never`, and resolved in `resolve` (D1.6.3).
- The section's definition of a complex number, real part and imaginary part, pure imaginary numbers, and real numbers
  as complex numbers with imaginary part 0; its worked example listing numbers with their parts. Used in `invent-i`,
  `parts-guess`, `parts`, with 4 − 7i, −3/4 + 1/2 i, 5i and −9.
- The worked example adding, subtracting and multiplying two complex numbers and computing a power of i. Used in `add`,
  `subtract-guess`, `multiply-guess`, `multiply` with (2 + 6i) and (5 − 3i); `powers`, `power-guess` with i³⁰.
- The section's complex conjugate and the worked example dividing complex numbers. Used in `conj-guess`, `conjugate`
  with (3 + 4i)(3 − 4i); `divide-guess`, `divide` with (4 + 3i)/(1 + 2i); the YOUR TURN with (7 + i)/(1 − i).
- The section's square roots of negative numbers, its worked example of them, its warning that √a·√b = √(ab) fails when
  both are negative, and the worked example evaluating a product with such roots. Used in `solve-guess`, `two-roots`
  (x² + 25 = 0), `root-guess`, `confess` (√−4·√−9), `mixed` ((√8 − √−2)(1 + √−9)).
- The worked examples solving quadratics with complex solutions and showing they are conjugates. Used in `pair-guess`,
  `pairs` (x² + 4x + 13 = 0) and `resolve` (the hook's equation).
- Left out (to the guide): dividing by a pure imaginary number (the second half of the division example); the general
  quotient formula; the conjugate exercises (z̄ + w̄ = conjugate of z + w, and so on); the reactance of a circuit
  mentioned in the section's text; the complex plane (D1.6.2).

**Arc.**
- Hook: how many solutions does x² − 6x + 13 = 0 have (beats 2–3; held)? `never-zero` (4) and `why-never` (5) show no
  real number works; resolved in `resolve` (28): two, 3 + 2i and 3 − 2i.
- Confession (`confess`, 22): in Exponents and Radicals the Properties of roots card said √a·√b = √(ab) "whenever the roots
  exist". Now √−4 and √−9 exist and the rule gives 6 where the truth is −6 (D1.6.4).
- Your turn (`your-turn`, 26): write (7 + i)/(1 − i) as a + bi. Tempting wrong answer: 7 − i (dividing real part by real
  part and imaginary by imaginary). Explained in `your-turn-why` (27) by multiplying back.
- Takeaway (29); teaser (30): two spillways lower a reservoir in 3 and 6 hours; how long together? (Next: Modeling with
  Equations, whose hook it is.)

**Colors** (the course design's table: real parts gold, imaginary parts pink; D1.6.1).

| Quantity | Color |
| --- | --- |
| numbers, signs and settled results; the real line; the dragged x | white |
| every real part (the a of a + bi): 4 in 4 − 7i, 2 and 5 in the sums, the −2 of −2 ± 3i | gold |
| every imaginary part with its i (the bi of a + bi): −7i, 6i, −3i, the ±2i of the hook | pink |
| the exponent of a power of i (30 in i³⁰, the exponents collected on the loop) | violet (periwinkle) |
| the value x² − 6x + 13 on the line in `never-zero` (a second object beside x) | lavender |
| revealed truths (7 + 3i, 28 + 24i, −1, 25, 2 − i, −6, −2 − 3i, 3 ± 2i) | blue, white afterward |
| notes, the "never reached" brace from 0 to 4, struck candidates, the "× i" arcs | gray |

Lavender appears only in `never-zero` and `why-never`, where no complex number is on stage. A product's parts are not
recolored while they are being multiplied (in `multiply` the four FOIL terms keep the color of what they are once
i² is replaced: −6i and 30i pink, 10 and +18 gold).

**World** (world units: real-line units; y up).
- `never-zero`, `why-never`: `AP.line` at y = 0, span [−2, 21], `ticks: 'auto'`. A `CH10.handle` `x` on the line itself
  (projected on y = 0, x ∈ [−1, 7], snap 0.1, starting at 0), white, its label "x" above. A lavender `L.point('v', () => F.v(S.x), { side: 'below', name: 'x^2 - 6x + 13' })`
  with `F.v = (x) => x*x - 6*x + 13` (13 at the start). The two points never meet: x = x² − 6x + 13 has discriminant
  49 − 52 < 0; the closest they come is 0.75 units at x = 3.5, so the labels go above and below. In `why-never` a gray
  `L.brace('gap', 0, 4, { side: 'below', label: '\\text{never reached}' })`, gap 44 px (below the value label). Box (−3, −2.8)–(22, 2.6).
- `powers`, `power-guess`: the loop (our drawing, no axes): four spots at (1.8, 0) "1", (0, 1.8) "i", (−1.8, 0) "−1",
  (0, −1.8) "−i", size 30 (24 on phones), white. Four gray arcs (quarter circles of radius 1.8, drawn 0.35 inside the
  spots so they don't touch the labels) run counterclockwise from each spot to the next, each with a gray "× i" at its
  middle, outside the circle. A white pointer dot (r 6) rides the arcs. Each spot collects the powers that land on it in
  a violet-exponent stack beside it, outward: right "i⁴, i⁸", top "i¹, i⁵", left "i², i⁶", bottom "i³, i⁷" (size 18,
  15 on phones). Box (−4.2, −3.2)–(4.2, 3.2).
- `parts`: a three-column table of world labels: column x = 0 "number" (white), x = 4.2 "real part" (gold), x = 7.6
  "imaginary part" (pink); header row y = 4.4 (gray, size 16), rows y = 3.4, 2.4, 1.4, 0.4 for 4 − 7i, −3/4 + 1/2 i
  (`-\tfrac{3}{4} + \tfrac{1}{2}i`), 5i, −9; the parts are the plain reals 4 / −7, −3/4 / 1/2, 0 / 5, −9 / 0 (size 26,
  20 on phones). Box (−1.6, −0.4)–(9.2, 5). On an upright phone the table turns on its side: each number takes its own
  row of two lines, the number on top (x = 0) and "real 4 · imaginary −7" under it in gold and pink (x = 0.3); rows at
  y = 9, 6.5, 4, 1.5. Box (−0.6, 0)–(7.4, 10.2).
- Every other beat has no world figure (`figure: null`): its lines sit at `place: 'top'`.

**Habits.**
- (a) Need → idea → do. The new number: need (a square equal to −16) → idea (invent i with i² = −1 and keep every old
  rule of arithmetic) → do (`invent-i`, `two-roots`, `resolve`). Division: need (no i in a denominator, like no root in
  one in 1.2) → idea (the conjugate turns the bottom into a² + b², a real number) → do (`divide`, `your-turn`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['real part', gold, 'invent-i'…'parts']`,
  `['imaginary part', pink, same]`; `['i^2 = -1', pink, 'invent-i', 'multiply']`; `['conjugate', white, —]` (not
  tinted); `['-6', blue, 'confess']`; `['3 \pm 2i', blue, 'resolve']`; `['x^2 - 6x + 13', lavender, 'never-zero', 'why-never']`.
  At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines on screen, the oldest replaced):
  - `stuck`: `x^2 - 6x + 13 = 0` → `x = \dfrac{6 \pm \sqrt{36 - 52}}{2}` (6, 36 and 52 fly from the coefficients, `key`)
    → `x = \dfrac{6 \pm \sqrt{-16}}{2}`; a gray "?" rises over `\sqrt{-16}`.
  - `why-never`: `x^2 - 6x + 13` → `(x - 3)^2 + 4` (13 splits as 9 + 4, then 9 folds into the square; one replace with
    `key` on `x` and `4`).
  - `solve-guess` reveal: `x^2 + 25 = 0` → `x^2 = -25` (25 crosses and turns negative).
  - `two-roots`: `(5i)^2 = 25i^2` → `25i^2 = -25` (i² morphs to −1, note "i² = −1"); a second line `(-5i)^2 = 25i^2 = -25`.
  - `add`: `(2 + 6i) + (5 - 3i)` (2, 5 gold; 6i, −3i pink) → `(2 + 5) + (6 - 3)i` (gold terms slide left together, pink
    terms right, `key`) → `7 + 3i` (blue).
  - `subtract-guess` reveal: `(2 + 6i) - (5 - 3i)` → `(2 - 5) + (6 + 3)i` (an `AP.sym.arrow` from the minus to 5 and to
    −3i before the replace; each sign flips in place) → `-3 + 9i` (blue).
  - `multiply`: `(2 + 6i)(5 - 3i)`; four `AP.sym.arrow` arcs labeled F, O, I, L (gray) → `10 - 6i + 30i - 18i^2` →
    `10 - 6i + 30i + 18` (`-18i^2` morphs to `+18`, gray note "i² = −1") → `28 + 24i` (gold 10 and 18 merge to 28, pink
    −6i and 30i to 24i; blue).
  - `power-guess` reveal: `i^{30}` → `i^{28} \cdot i^{2}` → `(i^{4})^{7} \cdot i^{2}` → `1 \cdot (-1) = -1` (blue).
  - `conjugate`: `(3 + 4i)(3 - 4i)` → `3^2 - (4i)^2` (gray note "(A + B)(A − B) = A² − B²") →
    `9 - 16i^2` → `9 + 16 = 25` (blue); then, in place of the first line, the general `(a + bi)(a - bi) = a^2 + b^2`.
  - `divide`: `\dfrac{4 + 3i}{1 + 2i}` → `\dfrac{(4 + 3i)(1 - 2i)}{(1 + 2i)(1 - 2i)}` (the conjugate `1 - 2i` flies in
    twice, `extra`) → `\dfrac{10 - 5i}{5}` (the bottom becomes 1² + 2² = 5, note "a² + b²") → `2 - i` (blue).
  - `confess`: `\sqrt{-4}\cdot\sqrt{-9}` → `2i \cdot 3i` → `6i^2` → `-6` (blue); beside it, gray, `\sqrt{(-4)(-9)} = \sqrt{36} = 6`
    with a gray "≠" between the two results (not a strike-through; the struck look is kept for wrong candidates).
  - `mixed`: `(\sqrt{8} - \sqrt{-2})(1 + \sqrt{-9})` → `(2\sqrt{2} - i\sqrt{2})(1 + 3i)` (i comes out of each root first;
    note "take out i first") → `2\sqrt{2} + 6i\sqrt{2} - i\sqrt{2} - 3i^2\sqrt{2}` → `5\sqrt{2} + 5i\sqrt{2}` (blue).
  - `pairs`: `x = \dfrac{-4 \pm \sqrt{16 - 52}}{2}` → `x = \dfrac{-4 \pm \sqrt{-36}}{2}` → `x = \dfrac{-4 \pm 6i}{2}` →
    `x = -2 \pm 3i` (blue; the ± flashes: "the same real part, opposite imaginary parts").
  - `your-turn-why`: `(7 - i)(1 - i) = 6 - 8i` (struck gray, note "not 7 + i") → a new line `(3 + 4i)(1 - i) = 7 + i` (blue).
  - `resolve`: `x = \dfrac{6 \pm \sqrt{-16}}{2}` (from `stuck`) → `x = \dfrac{6 \pm 4i}{2}` → `x = 3 \pm 2i` (blue).
- (d) Live and morphing figures:
  - `never-zero` (live; claim: x² − 6x + 13 is never 0 for a real x): the learner drags x; the lavender value point
    follows and never goes left of 4; readout rows "x" and "x² − 6x + 13" give both numbers.
  - `powers` (moving): the pointer steps around the loop twice, each step one "× i", while the exponent stacks grow.

**Beats.**

**2 · `stuck`** · scene · HOOK
- Source: the section's opening equation with no real solution, and its worked example solving a quadratic with complex
  solutions (our equation).
- Screen: black stage; the TMT of `stuck`; the gray "?" over √−16.
- Learn: "Solve x² − 6x + 13 = 0 with the quadratic formula and you reach √−16. No real number squared gives −16."
- Teach: "Watch the quadratic formula get stuck."
- Ask: "Where does the quadratic formula get stuck on x² − 6x + 13 = 0?" / Answer: "At √−16: the discriminant 36 − 52 is −16, and no real number has a negative square."

**3 · `count-guess`** · guess · held
- Source: the same equation.
- Do: `W.options` `n0` "None", `n1` "One", `n2` "Two". Saved; judged in `resolve`.
- Learn: "So how many solutions does x² − 6x + 13 = 0 have?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. First let's see why no real number works, and then what we can do about it."
- Ask: "How many solutions does x² − 6x + 13 = 0 have?" / Answer: "Held until the end: none among the real numbers, but two complex solutions, 3 + 2i and 3 − 2i."

**4 · `never-zero`** · explore
- Source: the section's reason there is no real solution (a real square is never negative).
- Screen: the line of *World*; the white x and the lavender value; readout rows `x` ("x = 0.0") and `v`
  ("x² − 6x + 13 = 13.0"); a gray "0" target arrow above 0.
- Do: `CH10.handle` `x` (projected on y = 0, x ∈ [−1, 7], snap 0.1); `CH10.readout` rows `x`, `v` (dp 1).
- Done: three releases at three different values (gray counter "values: 1 of 3").
- Learn: "Drag x along the line. Can you make x² − 6x + 13 land on 0?"
- Teach: "Drag the white dot along the line."
- After (done): "The lavender value never gets below 4. It is lowest at x = 3, and even there it's 4, not 0."
- Ask: "Can a real x make x² − 6x + 13 equal 0?" / Answer: "No: its smallest value is 4, at x = 3, so it never reaches 0."

**5 · `why-never`** · reveal
- Source: the same reason, with completing the square from Equations.
- Screen: the line stays, x at 3; the TMT of `why-never` in the upper middle; the gray brace from 0 to 4.
- Learn: "x² − 6x + 13 = (x − 3)² + 4. A real square is never negative, so the left side is at least 4. It can't be 0."
- Teach: "Read the brace under the line."
- Ask: "Why is x² − 6x + 13 never 0 for a real x?" / Answer: "It equals (x − 3)² + 4; a real square is at least 0, so the sum is at least 4."

**6 · `invent-i`** · scene
- Source: the section's definition of i and of complex numbers.
- Screen: the line fades; `i^2 = -1` writes large (i pink); then `a + bi` with a gold and bi pink, gray tags "real part"
  under a and "imaginary part" under b; `CH10.card` "Complex numbers".
- Learn: "So we invent a number i with i² = −1. A complex number is a + bi: a is its real part, b its imaginary part."
- Teach: "Read the card."
- Ask: "What is i, and what is a complex number?" / Answer: "i is a number with i² = −1. A complex number is a + bi with a and b real: a is the real part, b the imaginary part."
- Card "Complex numbers": "$i$ is a number with $i^2 = -1$. A complex number is $a + bi$ with $a$, $b$ real: $a$ is its real part and $b$ its imaginary part. Two complex numbers are equal when both parts are equal."

**7 · `parts-guess`** · guess
- Source: the worked example listing complex numbers with their parts (numbers changed).
- Screen: `4 - 7i` large.
- Do: `W.options` `m7` "−7", `m7i` "−7i", `p4` "4".
- Check: right `m7`; wrong `m7i`.
- Learn: "What is the imaginary part of 4 − 7i?"
- Teach: "Tap one of the three boxes below."
- After (`m7`): "Right: the imaginary part is the real number b in a + bi, here −7. The i is not part of it."
- After (`m7i`): "−7i is the imaginary term. The imaginary part is just its number, b = −7, a real number."
- After (`p4`): "4 is the real part. The imaginary part is the number in front of i: −7."
- Ask: "What are the real and imaginary parts of 4 − 7i?" / Answer: "The real part is 4 and the imaginary part is −7; both parts of a complex number are real numbers."

**8 · `parts`** · reveal
- Source: the same worked example and the section's pure imaginary and real numbers.
- Screen: the table of *World* fills row by row, each part flying from its number.
- Learn: "5i has real part 0: it's pure imaginary. −9 has imaginary part 0: every real number is a complex number too."
- Teach: "Read the table row by row."
- Ask: "What are the parts of 5i and of −9?" / Answer: "5i: real part 0, imaginary part 5 (a pure imaginary number). −9: real part −9, imaginary part 0 (a real number is a complex number with b = 0)."

**9 · `solve-guess`** · guess
- Source: the worked example solving x² + 9 = 0 (number changed).
- Screen: `x^2 + 25 = 0`.
- Do: `W.options` `p5i` "5i", `m5` "−5", `p25i` "25i".
- Check: right `p5i`; wrong `m5`.
- Learn: "Which of these is a solution of x² + 25 = 0?"
- Teach: "Tap one of the three boxes below."
- After (`p5i`): "Right: (5i)² = 25i² = 25 · (−1) = −25, and −25 + 25 = 0."
- After (`m5`): "(−5)² = 25, not −25: a real square is never negative. Try 5i: (5i)² = 25i² = −25."
- After (`p25i`): "(25i)² = 625i² = −625. We need a square of −25: (5i)² = 25i² = −25."
- Ask: "Which number solves x² + 25 = 0?" / Answer: "5i, because (5i)² = 25i² = −25 (and so does −5i)."

**10 · `two-roots`** · reveal
- Source: the section's square roots of negative numbers and its worked example of them.
- Screen: the TMT of `two-roots`; `CH10.card` "Square roots of negative numbers".
- Learn: "Like 25, −25 has two square roots: 5i and −5i. We call 5i the principal one and write √−25 = 5i."
- Teach: "Read the card."
- Ask: "What are the square roots of −25, and what does √−25 mean?" / Answer: "5i and −5i, since each squares to 25i² = −25; √−25 means the principal one, 5i = i√25."
- Card "Square roots of negative numbers": "For $r > 0$: $\sqrt{-r} = i\sqrt{r}$. The two square roots of $-r$ are $i\sqrt{r}$ and $-i\sqrt{r}$. Write the $i$ in front: $i\sqrt{3}$, not $\sqrt{3}i$."

**11 · `add`** · reveal
- Source: the worked example adding complex numbers (numbers changed).
- Screen: the TMT of `add`.
- Learn: "To add, add the real parts and add the imaginary parts: (2 + 6i) + (5 − 3i) = 7 + 3i."
- Teach: "Watch the gold parts and pink parts gather."
- Ask: "What is (2 + 6i) + (5 − 3i)?" / Answer: "7 + 3i: real parts 2 + 5 = 7, imaginary parts 6 − 3 = 3."

**12 · `subtract-guess`** · guess
- Source: the worked example subtracting complex numbers (numbers changed).
- Screen: `(2 + 6i) - (5 - 3i)`; after the reveal, the TMT of `subtract-guess`.
- Do: `W.options` (`tex: true`) `r` "$-3 + 9i$", `w` "$-3 + 3i$", `w2` "$3 - 9i$".
- Check: right `r`; wrong `w`.
- Learn: "Now subtract: what is (2 + 6i) − (5 − 3i)?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: 2 − 5 = −3, and 6i − (−3i) = 9i. The minus reaches both parts of 5 − 3i."
- After (`w`): "That keeps the −3i. Subtracting −3i adds 3i: the imaginary part is 6 + 3 = 9."
- After (`w2`): "That's (5 − 3i) − (2 + 6i), the other order. Subtraction keeps its order: −3 + 9i."
- Ask: "What is (2 + 6i) − (5 − 3i)?" / Answer: "−3 + 9i: subtract the real parts (2 − 5) and the imaginary parts (6 − (−3))."

**13 · `multiply-guess`** · guess
- Source: the worked example multiplying complex numbers (numbers changed).
- Screen: `(2 + 6i)(5 - 3i)`.
- Do: `W.options` (`tex: true`) `r` "$28 + 24i$", `w1` "$-8 + 24i$", `w2` "$10 - 18i$".
- Check: right `r`; wrong `w1`.
- Learn: "Multiply them like binomials. What is (2 + 6i)(5 − 3i)?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: 10 − 6i + 30i − 18i², and −18i² = +18. So 28 + 24i."
- After (`w1`): "Close, but −18i² is −18 · (−1) = +18, not −18. That makes the real part 10 + 18 = 28."
- After (`w2`): "Parts don't multiply part by part. Every term times every term: 10 − 6i + 30i − 18i² = 28 + 24i."
- Ask: "What is (2 + 6i)(5 − 3i)?" / Answer: "28 + 24i: FOIL gives 10 − 6i + 30i − 18i², and i² = −1 turns −18i² into +18."

**14 · `multiply`** · reveal
- Source: the same worked example and the section's rule for products.
- Screen: the TMT of `multiply` with the F, O, I, L arcs; `CH10.card` "Arithmetic with complex numbers".
- Learn: "Every term times every term, as with binomials. The only new step: i² = −1, so −18i² becomes +18."
- Teach: "Follow the four arcs, then watch i² turn into −1."
- Ask: "How do you multiply two complex numbers?" / Answer: "Like two binomials (FOIL), then replace i² with −1 and gather the real parts and the imaginary parts."
- Card "Arithmetic with complex numbers": "Add or subtract the real parts and the imaginary parts. Multiply like binomials, then use $i^2 = -1$: $(a + bi)(c + di) = (ac - bd) + (ad + bc)i$."

**15 · `powers`** · scene
- Source: the worked example computing a power of i (the pattern of powers).
- Screen: the loop of *World*: the pointer starts at 1 and steps twice around, each step one "× i"; the exponent stacks grow.
- Learn: "Multiplying by i again and again: i, then i² = −1, i³ = −i, i⁴ = 1, and around again. The powers repeat every 4."
- Teach: "Watch the dot go around twice."
- Ask: "What are i, i², i³, i⁴, and what comes next?" / Answer: "i, −1, −i, 1; then i⁵ = i again, because i⁴ = 1. The powers of i repeat in fours."

**16 · `power-guess`** · guess
- Source: the same worked example (exponent changed).
- Screen: the loop; `i^{30}` above it.
- Do: `W.options` `m1` "−1", `p1` "1", `mi` "−i".
- Check: right `m1`; wrong `p1`.
- Learn: "Where does the dot land after 30 steps? What is i³⁰?"
- Teach: "Tap one of the three boxes below."
- After (`m1`): "Right: 28 steps is 7 full turns, back at 1. Two more steps land on −1."
- After (`p1`): "Even powers alternate: i² = −1, i⁴ = 1. 30 is 28 + 2, and i²⁸ = 1, so i³⁰ = i² = −1."
- After (`mi`): "That's i³, three steps past a full turn. 30 = 28 + 2: two steps, so −1."
- Then: the pointer runs to the left spot, "i³⁰" joins its stack (violet 30); the TMT of `power-guess`.
- Ask: "What is i³⁰?" / Answer: "−1: i³⁰ = (i⁴)⁷ · i² = 1 · (−1). Divide the exponent by 4 and use the remainder."

**17 · `conj-guess`** · guess
- Source: the section's complex conjugate and its product (numbers ours).
- Screen: `(3 + 4i)(3 - 4i)`.
- Do: `W.options` (`tex: true`) `r` "$25$", `w1` "$-7$", `w2` "$9 - 16i$".
- Check: right `r`; wrong `w1`.
- Learn: "3 + 4i and 3 − 4i differ only in the sign of i. What is their product?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: the i-terms cancel, −12i + 12i = 0, and −16i² = +16. So 9 + 16 = 25, a real number."
- After (`w1`): "That's 9 − 16, as if i² were +1. Here −16i² = +16, so 9 + 16 = 25."
- After (`w2`): "Every term times every term: 9 − 12i + 12i − 16i². The middle terms cancel, and −16i² = 16: 25."
- Ask: "What is (3 + 4i)(3 − 4i)?" / Answer: "25: it is 3² − (4i)² = 9 − 16i² = 9 + 16, a real number."

**18 · `conjugate`** · reveal
- Source: the section's complex conjugate.
- Screen: the TMT of `conjugate`; `CH10.card` "Complex conjugate".
- Learn: "3 − 4i is the conjugate of 3 + 4i. As (A + B)(A − B) = A² − B², their product is a² + b², always a real number."
- Teach: "Read the card."
- Ask: "Why is a complex number times its conjugate always real?" / Answer: "(a + bi)(a − bi) = a² − (bi)² = a² − b²i² = a² + b², with no i left."
- Card "Complex conjugate": "The conjugate of $z = a + bi$ is $\overline{z} = a - bi$. Their product is a real number: $(a + bi)(a - bi) = a^2 + b^2$."

**19 · `divide-guess`** · guess
- Source: the worked example dividing complex numbers (numbers changed).
- Screen: `\dfrac{4 + 3i}{1 + 2i}`.
- Do: `W.options` (`tex: true`) `c` "$1 - 2i$", `s` "$1 + 2i$", `i` "$i$".
- Check: right `c`; wrong `s`.
- Learn: "To divide, we want no i in the bottom. Multiply top and bottom by what?"
- Teach: "Tap one of the three boxes below."
- After (`c`): "Right: the conjugate. (1 + 2i)(1 − 2i) = 1² + 2² = 5, a real number."
- After (`s`): "(1 + 2i)² = −3 + 4i still has an i. The conjugate 1 − 2i gives 1² + 2² = 5."
- After (`i`): "(1 + 2i) · i = −2 + i, still with an i. The conjugate 1 − 2i gives the real 5."
- Ask: "What do you multiply top and bottom of (4 + 3i)/(1 + 2i) by?" / Answer: "The conjugate of the bottom, 1 − 2i, because (1 + 2i)(1 − 2i) = 5 is real."

**20 · `divide`** · reveal
- Source: the same worked example.
- Screen: the TMT of `divide`.
- Learn: "Like clearing a root from a denominator: the bottom becomes 5, the top 10 − 5i, and (10 − 5i)/5 = 2 − i."
- Teach: "Watch the conjugate clear the bottom."
- Ask: "What is (4 + 3i)/(1 + 2i)?" / Answer: "2 − i: times (1 − 2i)/(1 − 2i), the top is 4 − 8i + 3i − 6i² = 10 − 5i and the bottom 5. Check: (2 − i)(1 + 2i) = 4 + 3i."

**21 · `root-guess`** · guess
- Source: the section's warning about multiplying square roots of negative numbers (numbers changed).
- Screen: `\sqrt{-4}\cdot\sqrt{-9}`.
- Do: `W.options` `m6` "−6", `p6` "6", `i6` "6i".
- Check: right `m6`; wrong `p6`.
- Learn: "What is √−4 · √−9?"
- Teach: "Tap one of the three boxes below."
- After (`m6`): "Right: √−4 = 2i and √−9 = 3i, so the product is 6i² = −6."
- After (`p6`): "That multiplies under one root first: √36 = 6. But √−4 = 2i and √−9 = 3i, and 2i · 3i = 6i² = −6."
- After (`i6`): "2i · 3i has two i's: 6i², and i² = −1. So −6."
- Ask: "What is √−4 · √−9?" / Answer: "−6: 2i · 3i = 6i² = −6."

**22 · `confess`** · reveal · CONFESSION
- Source: the same warning.
- Screen: the TMT of `confess` beside the gray `\sqrt{(-4)(-9)} = \sqrt{36} = 6` and "≠"; the 1.2 card "Properties
  of roots" returns at the side with its last sentence struck gray and a new gray line under it: "For square roots,
  only when a, b ≥ 0."
- Learn: "I have to confess: I said √a · √b = √(ab) whenever the roots exist. Now √−4 exists, and the rule fails: −6, not 6."
- Teach: "Compare the two results."
- Ask: "Why doesn't √a · √b = √(ab) work for √−4 · √−9?" / Answer: "The rule holds when a, b ≥ 0. With both negative, √−4 · √−9 = 2i · 3i = −6, while √36 = 6. Write each root as i√r first."

**23 · `mixed`** · reveal
- Source: the worked example evaluating a product with square roots of negative numbers (numbers changed).
- Screen: the TMT of `mixed`.
- Learn: "So take i out of each root first: √−2 = i√2, √−9 = 3i. Then multiply as usual: 5√2 + 5i√2."
- Teach: "Watch i come out before anything multiplies."
- Ask: "What is (√8 − √−2)(1 + √−9)?" / Answer: "5√2 + 5i√2: write it as (2√2 − i√2)(1 + 3i) = 2√2 + 6i√2 − i√2 − 3i²√2 = 5√2 + 5i√2."

**24 · `pair-guess`** · guess
- Source: the worked example showing a quadratic's complex solutions are conjugates (equation changed).
- Screen: `x^2 + 4x + 13 = 0` and, under it, "one solution: −2 + 3i" (gold −2, pink 3i).
- Do: `W.options` (`tex: true`) `c` "$-2 - 3i$", `n` "$2 - 3i$", `s` "$2 + 3i$".
- Check: right `c`; wrong `n`.
- Learn: "One solution of x² + 4x + 13 = 0 is −2 + 3i. What is the other?"
- Teach: "Tap one of the three boxes below."
- After (`c`): "Right: the conjugate. The quadratic formula gives −2 ± 3i: the same real part, opposite imaginary parts."
- After (`n`): "That flips both signs. The ± in the formula sits only in front of the root, so only 3i flips: −2 − 3i."
- After (`s`): "That changes the real part. Both solutions share the real part −2; the other is −2 − 3i."
- Ask: "If −2 + 3i solves x² + 4x + 13 = 0, what is the other solution?" / Answer: "−2 − 3i, its conjugate: x = (−4 ± √−36)/2 = −2 ± 3i."

**25 · `pairs`** · reveal
- Source: the same worked example.
- Screen: the TMT of `pairs`.
- Learn: "A negative discriminant gives √ of a negative: ± an imaginary number. So the two solutions are conjugates."
- Teach: "Watch the ± split one answer into two."
- Ask: "Why are the complex solutions of a quadratic with real coefficients conjugates?" / Answer: "The formula gives −b/(2a) ± √(b² − 4ac)/(2a); when b² − 4ac < 0 the second part is imaginary, so the two solutions differ only in its sign."

**26 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example dividing complex numbers (numbers changed).
- Screen: `\dfrac{7 + i}{1 - i}` large on the left (size 44, 34 on phones); the answer box and keypad.
- Do: `AP.answer` with `prompt` "Write (7 + i)/(1 − i) in the form a + bi.", `answer` `3+4i`, `vars` `[]`,
  `complex: true` (kit addition K1), `form` `['exact', 'aPlusBi']`, `keys` `{ drop: ['x', 'π', '√', '^'], add: ['i'] }`;
  hints: `7-i` → "That divides part by part, but a quotient mixes the parts. Multiply top and bottom by 1 + i.";
  `4+4i` → "Check i²: the top is (7 + i)(1 + i) = 7 + 8i + i², and i² = −1, so it's 6 + 8i.";
  `(6+8i)/2` → (the `aPlusBi` message "Right value; now write it as one real part plus one imaginary part: a + bi.");
  fallback "Multiply top and bottom by the conjugate of the bottom, 1 + i. The bottom becomes 1² + 1² = 2."
- Check: right keys `3`, `+`, `4`, `i`, `check`; wrong keys `7`, `−`, `i`, `check`.
- Learn: "Your turn. Write (7 + i)/(1 − i) in the form a + bi."
- Teach: "Type the answer, then press Check."
- Ask: "Write (7 + i)/(1 − i) as a + bi." / Answer: "3 + 4i: times (1 + i)/(1 + i), the top is 7 + 7i + i + i² = 6 + 8i and the bottom 2."

**27 · `your-turn-why`** · reveal
- Source: the same worked example (checking a quotient by multiplying back).
- Screen: the TMT of `your-turn-why`.
- Learn: "7 − i divides part by part: 7 by 1, and 1 by −1. Multiply back: (7 − i)(1 − i) = 6 − 8i, not 7 + i. 3 + 4i checks out."
- Teach: "Compare the two products."
- Ask: "Why is (7 + i)/(1 − i) not 7 − i?" / Answer: "Dividing complex numbers doesn't work part by part: (7 − i)(1 − i) = 6 − 8i, not 7 + i. The conjugate method gives 3 + 4i, and (3 + 4i)(1 − i) = 7 + i."

**28 · `resolve`** · reveal · HOOK RESOLVED (judges `count-guess`)
- Source: the hook's equation and the worked example solving quadratics with complex solutions.
- Screen: the TMT of `resolve`; under it, gray, the check "(3 + 2i)² − 6(3 + 2i) + 13 = 0"; the `count-guess` boxes return
  with the saved pick and "Two" framed blue (✓ if picked).
- Learn: "x = (6 ± 4i)/2 = 3 ± 2i. No real number works, but two complex numbers do: 3 + 2i and its conjugate 3 − 2i."
- Teach: "Compare your guess with the blue answer."
- Ask: "How many solutions does x² − 6x + 13 = 0 have, and what are they?" / Answer: "Two complex solutions, 3 + 2i and 3 − 2i (none real). If you said none, you were right about the real numbers; with i, every quadratic has solutions."

**29 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "i is a number with i² = −1. A complex number a + bi has real part a and imaginary part b; real numbers are the ones with b = 0." / "Add, subtract and multiply like binomials, using i² = −1. To divide, multiply top and bottom by the bottom's conjugate." / "√−r = i√r: take out i before multiplying roots. A quadratic with a negative discriminant has two conjugate solutions."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "i² = −1 and complex numbers a + bi; arithmetic like binomials, with conjugates for division; square roots of negatives as i√r, which give every quadratic solutions in conjugate pairs."

**30 · `teaser`** · scene · TEASER
- Source: the next section's worked example on the time needed to do a job (its hook).
- Screen: a small reservoir sketch, lesson-local `FIG.reservoir` copied from 3.7's *World* (bank, floor, dam, water
  line, gates A and B; gray outlines only, no streams), with gray labels "A: 3 h" and "B: 6 h" at x = 23 and a gray
  "together: ?" above the dam; world box (−5, −1)–(28, 12), figure [[−4, 0], [27, 11]]. Upright phones: the caption
  sits under the sketch, nothing else on stage.
- Learn: "Next: turning words into equations. One spillway lowers a reservoir 1 foot in 3 hours, another in 6. Both open?"
- Teach: "Next: Modeling with Equations"
- Ask: "What question does the next lesson start from?" / Answer: "How long two spillways that take 3 hours and 6 hours on their own need together, and how to write an equation that answers it."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `count-guess` | options (held) | `[data-opt="n2"]` | `[data-opt="n0"]` |
| `never-zero` | explore | `h.drag([0,0],[3,0])`, `h.drag([3,0],[6,0])`, `h.drag([6,0],[1.5,0])` | none |
| `parts-guess` | options | `[data-opt="m7"]` | `[data-opt="m7i"]` |
| `solve-guess` | options | `[data-opt="p5i"]` | `[data-opt="m5"]` |
| `subtract-guess` | options | `[data-opt="r"]` | `[data-opt="w"]` |
| `multiply-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `power-guess` | options | `[data-opt="m1"]` | `[data-opt="p1"]` |
| `conj-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `divide-guess` | options | `[data-opt="c"]` | `[data-opt="s"]` |
| `root-guess` | options | `[data-opt="m6"]` | `[data-opt="p6"]` |
| `pair-guess` | options | `[data-opt="c"]` | `[data-opt="n"]` |
| `your-turn` | answer | keys `3 + 4 i`, then `check` | keys `7 − i`, then `check` (✗, Continue locked), then clear and the right keys |

Readout values for the explore drags: x = 3 → 4.0; x = 6 → 13.0; x = 1.5 → 6.3 (6.25 to one place).

`figure` boxes: `never-zero`, `why-never` [[−2, −2.2], [21, 2.2]]; `powers`, `power-guess` [[−3.8, −2.8], [3.8, 2.8]];
`parts` [[−1.2, 0], [8.8, 4.8]] (upright phones [[−0.3, 0.8], [7, 9.8]]); `teaser` [[−4, 0], [27, 11]]; all others
`null`.

**Teacher's guide.**
- Big idea (about 25 minutes): some quadratics have no real solution because no real square is negative. Inventing one
  number, i with i² = −1, and keeping every old rule of arithmetic gives the complex numbers a + bi, in which every
  quadratic can be solved. They add and multiply like binomials, divide with the conjugate, and their square roots of
  negatives need care.
- Concepts and how they're covered:
  - Why a new number is needed: `stuck`, `count-guess`, `never-zero`, `why-never`.
  - i, complex numbers, real and imaginary parts: `invent-i`, `parts-guess`, `parts`.
  - Square roots of negative numbers: `solve-guess`, `two-roots`, `root-guess`, `confess`, `mixed`.
  - Adding, subtracting, multiplying: `add`, `subtract-guess`, `multiply-guess`, `multiply`.
  - Powers of i: `powers`, `power-guess`.
  - Conjugates and division: `conj-guess`, `conjugate`, `divide-guess`, `divide`, `your-turn`, `your-turn-why`.
  - Complex solutions of quadratics: `pair-guess`, `pairs`, `resolve`.
- Examples: x² − 6x + 13 = 0; 4 − 7i, −3/4 + 1/2 i, 5i, −9; x² + 25 = 0; (2 + 6i) ± (5 − 3i); (2 + 6i)(5 − 3i); i³⁰;
  (3 + 4i)(3 − 4i); (4 + 3i)/(1 + 2i); √−4 · √−9; (√8 − √−2)(1 + √−9); x² + 4x + 13 = 0; (7 + i)/(1 − i).
- Where students go wrong:
  - Calling −7i (not −7) the imaginary part of 4 − 7i.
  - Treating i² as 1, or forgetting to replace it, when multiplying.
  - Multiplying under one root: √−4 · √−9 = √36 = 6.
  - Dividing part by part, or multiplying only the bottom by the conjugate.
  - Taking the conjugate of a + bi as −a + bi or −a − bi.
  - i³⁰ = 1 "because 30 is even".
- Background:
  - Dividing by a pure imaginary number: multiply top and bottom by its conjugate, for example (6 + 2i)/(2i) =
    (6 + 2i)(−2i)/((2i)(−2i)) = (4 − 12i)/4 = 1 − 3i. (Our numbers; check: (1 − 3i)(2i) = 2i + 6 = 6 + 2i.)
  - The general quotient: (a + bi)/(c + di) = ((ac + bd) + (bc − ad)i)/(c² + d²). Remembering the first step (multiply by
    the conjugate) is easier than remembering this.
  - Conjugates respect arithmetic: the conjugate of a sum is the sum of the conjugates, and the same for products;
    z + z̄ = 2a is real and z − z̄ = 2bi is pure imaginary; z = z̄ exactly when z is real.
  - Powers of i by remainder: iⁿ depends only on the remainder of n on division by 4 (0 → 1, 1 → i, 2 → −1, 3 → −i).
    Students can check i¹⁰⁰⁰ = 1 and i¹⁰⁰² = −1.
  - The loop in `powers` puts 1, i, −1, −i at the four points of a diamond on purpose: each "× i" is a quarter turn. In
    the lesson on the polar form of complex numbers, that loop becomes the complex plane, with real parts across (gold)
    and imaginary parts up (pink).
  - "Imaginary" is a historical name, not a judgment: negative numbers and irrational numbers were once suspected too.
    Engineers use complex numbers for alternating current, where a circuit's reactance is measured by an imaginary number.

**Summary** (`src/summary.js`).
- key: `i^2 = -1`, with i pink.
- keep: (1) "i² = −1. A complex number a + bi has a real part a and an imaginary part b." (2) "Add and multiply like binomials, using i² = −1; to divide, multiply top and bottom by the conjugate." (3) "√−r = i√r: take out i first. Every quadratic has solutions, in conjugate pairs when not real."
- hero: a short real line; a lavender dot slides toward 0 and stops at 4; the gray brace "never reached" appears; then
  "√−16" writes and morphs to "4i" (pink), and "3 ± 2i" writes (gold 3, pink ±2i) (about 2.6 s).
- strip: none.
- parts: "Stuck at √−16" `stuck` (still `why-never`); "A new number, i" `invent-i` (still `parts`); "Square roots of
  negatives" `solve-guess` (still `two-roots`); "Arithmetic" `add` (still `multiply`); "Powers of i" `powers` (still
  `power-guess`); "Conjugates and division" `conj-guess` (still `divide`); "A rule that breaks" `root-guess` (still
  `mixed`); "Your turn" `your-turn` (still `your-turn-why`).
- guesses: `count-guess` (see `resolve`), `parts-guess`, `solve-guess`, `subtract-guess`, `multiply-guess`,
  `power-guess`, `conj-guess`, `divide-guess`, `root-guess`, `pair-guess`, `your-turn`
  (`opts: { right: '3 + 4i', tried: 'another answer first' }`, see `your-turn-why`).

**Numbers checked by hand.** 36 − 52 = −16; (6 ± 4i)/2 = 3 ± 2i; (3 + 2i)² = 5 + 12i, 5 + 12i − 18 − 12i + 13 = 0;
(x − 3)² + 4 = x² − 6x + 13; (±5i)² = −25; (2 + 6i) + (5 − 3i) = 7 + 3i; (2 + 6i) − (5 − 3i) = −3 + 9i;
(2 + 6i)(5 − 3i) = 10 − 6i + 30i + 18 = 28 + 24i (wrong pick: 10 − 18 = −8); i³⁰ = i²⁸ · i² = −1;
(3 + 4i)(3 − 4i) = 25 (wrong pick 9 − 16 = −7); (4 + 3i)(1 − 2i) = 10 − 5i, (1 + 2i)(1 − 2i) = 5, quotient 2 − i,
(2 − i)(1 + 2i) = 4 + 3i; (1 + 2i)² = −3 + 4i; (1 + 2i)i = −2 + i; 2i · 3i = −6; (2√2 − i√2)(1 + 3i) = 5√2 + 5i√2;
(−2 + 3i)² + 4(−2 + 3i) + 13 = (−5 − 12i) + (−8 + 12i) + 13 = 0; (7 + i)(1 + i) = 6 + 8i, (1 − i)(1 + i) = 2, so 3 + 4i;
(3 + 4i)(1 − i) = 7 + i; (7 − i)(1 − i) = 6 − 8i; wrong i² = +1 gives (8 + 8i)/2 = 4 + 4i.


### 3.7 `ap-01-7-modeling-with-equations`: Modeling with Equations

**Quote** (`quotes.json` key `ap-01-7-modeling-with-equations`; Box appears nowhere else in either course; D1.7.7):
- text: "All models are wrong but some are useful."
- who: "George E. P. Box (1919–2013)"
- source: "Robustness in the Strategy of Scientific Model Building, in Robustness in Statistics (R. L. Launer and G. N. Wilkinson, eds.), Academic Press, 1979"
- attributed: false
- ask: "An equation for a real situation leaves things out. How can it be wrong and still be useful?"
- answer: "A model keeps only the main facts: a bill's daily and per-mile charges, or a drain that runs at a steady rate, though real flow slows as water drops. If what it leaves out is small, its answer is close enough to plan by."

**From the course book.**
- The section's worked example on the time needed to do a job: two spillways that lower a reservoir by 1 ft in 4 and
  6 hours, and the remark that the time together is not their sum. Used as the HOOK with 3 and 6 hours, in `reservoir`,
  `both-guess`, `rates`, `resolve` (D1.7.1).
- The section's description of a model (real world → model → use the model) and its four guidelines for modeling. Used
  in `model-loop` and on the step chips (D1.7.3).
- The worked example renting a car (per day plus per mile). Used in `rental`, `rental-guess`, `rental-solve` with
  $40 a day, 20¢ a mile, 3 days and a $186 bill.
- The section's simple interest formula and the worked example splitting an inheritance between two rates. Used in
  `interest` ($2,000 at 4% for 3 years) and `split-guess`, `split-explore`, `split-solve` ($50,000 at 5% and 3%, $2,100
  a year).
- The worked example on a square garden with a walkway. Used in `garden`, `garden-guess`, `garden-solve` with a 4 ft
  walkway and 10,000 ft² in all.
- The worked example finding a building's height from shadows. Used in `shadow`, `shadow-guess`, `shadow-solve` with a
  5 ft person, a 4 ft shadow and a 36 ft building shadow.
- The section's concentration formula and the worked example adding pure juice to a drink. Used in `mixture`,
  `mixture-guess`, `mixture-solve` with 600 gal of 4% juice raised to 10%.
- The section's distance = rate × time and the worked example on a round-trip flight. Used in `jet`, `jet-guess`,
  `jet-solve` with 2,000 km each way, 100 km/h faster back, 9 hours in all.
- The worked example on a building lot's dimensions. Used in the YOUR TURN (6 ft longer than wide, 1,216 ft²).
- Left out (to the guide): the worked example on energy in a bird's flight (a radical equation; D1.7.2); the
  concentration formula's sugar example; the remark that large-number quadratics are quicker by the formula.

**Arc.**
- Hook: spillway A lowers a reservoir 1 ft in 3 hours, B in 6 hours; how long with both open (beats 2–3; held)?
  Modeled in `rates` (26) and resolved in `resolve` (27): 2 hours.
- Confession: none (nothing is taken back).
- Your turn (`your-turn`, 24): a lot 6 ft longer than wide has area 1,216 ft²; how long is it? Tempting wrong answer:
  32, the width (solving for w and stopping). Explained in `your-turn-why` (25): answer the question asked.
- Takeaway (28); teaser (29): 1.8's hook, 100 ft of fence for a rectangle with at least 600 ft² inside, whose answer is
  a range of lengths, not one (Next: Inequalities; D1.7.6).

**Colors.**

| Quantity | Color |
| --- | --- |
| the first thing in each example (spillway A, the daily charge, the 5% account, the drink, the outbound flight) and settled results | white |
| the second thing beside it (spillway B, the mileage charge, the 3% account, the juice and the pure juice, the return flight) | lavender |
| across lengths: the garden's and lot's across side and its factor, the shadows on the ground | gold |
| up lengths: the garden's and lot's up side and its factor, the heights of the building and the person | pink |
| revealed truths (330, $30,000, 92, 45, 40, 400, 38, 2 hours) | blue, white afterward |
| step chips not in use, notes, rays of sunlight, the gauge's ticks, struck candidates | gray |

Gold and pink are used only in `garden`…`shadow-solve`, `your-turn-why` and `teaser` (the fence's across side x and up
side 50 − x), where lavender has no role; lavender is not on stage in those beats.

**World** (world units: feet unless noted; y up; figures marked "not to scale" carry that gray note in their corner).
- `reservoir`, `both-guess`, `rates`, `resolve` (not to scale): the left bank, a white line from (−4, 10) to (2, 0); the
  floor (2, 0)–(20, 0); the dam, a white outlined block (20, 0)–(22, 11). Water: the region under y = 9 between the bank
  and the dam, white fill 0.12, surface line white. Gate A (white outline) at (20, 6.2)–(22, 7.8), gate B (lavender
  outline, smaller) at (20, 3.4)–(22, 4.2), labeled "A: 3 h" and "B: 6 h" outside the dam at x = 23 (white, lavender).
  When a gate opens a stream of three curved strokes in its color pours out to the right. The gauge: a white outlined bar
  (26, 3)–(28, 9) = "1 ft" (gray label above), split by five gray ticks into sixths; in `rates` and `resolve` it fills
  from the bottom, each hour two sixths white (A) then one sixth lavender (B). A `CH10.readout` "time: 0 h". Box
  (−5, −2)–(31, 12). The water surface drops from y = 9 to y = 8 as the gauge fills (1 ft drawn as 1 unit).
- `model-loop`: two rounded boxes, "real world" (0, 0)–(6, 3) and "model" (10, 0)–(16, 3) (white text size 22); a gray
  arc above from the first to the second, "make a model", and one below back, "use the model". Box (−1, −3.4)–(17, 6.4).
- `rental`, `rental-guess`, `rental-solve`: the bill (our drawing): a white outline (0, 0)–(11, 8); rows at y = 6.6
  "3 days at $40 a day" (white), y = 5 "x miles at 20¢ a mile" (lavender), a gray rule at y = 3.8, y = 2.4 "total $186"
  (white). Each row's algebra appears at x = 12: the mileage row's "0.20x" in `rental`, the days row's "3 · 40 = 120"
  only in `rental-solve` (so the guess must find the 3 days itself). Box (−1, −1)–(19, 9). On an upright phone
  the algebra goes under each row instead (rows at y = 7.4, 6.6 / 5.4, 4.6, rule 3.8, total 2.4); box (−1, −1)–(12, 9).
- `split-guess`, `split-explore`, `split-solve` (world units: thousands of dollars): the bar (0, 0)–(50, 1.2): white
  piece [0, x] labeled "at 5%" inside, lavender piece [x, 50] "at 3%" (both fill 0.25, outline 2 px); gray ticks under
  the bar every 10 labeled "$0", "$10,000", … "$50,000" (size 13). The `CH10.handle` `x` on the track y = −0.7,
  x ∈ [0, 50], snap 1, starting at 25, its value text "$25,000 at 5%". Readout rows: `a` "interest at 5%" = 50x,
  `b` "interest at 3%" = 30(50 − x), `t` "total" = 1500 + 20x (dollars, comma thousands), and a gray row "goal: $2,100".
  Box (−4, −3)–(54, 3.4).
- `garden`, `garden-guess`, `garden-solve`: the whole garden (0, 0)–(100, 100) white outline; the planted square
  (4, 4)–(96, 96), white fill 0.12, outline white; the walkway between, gray fill 0.15. Before the reveal: "x" gold under
  the planted square's bottom edge (inside, y = 9) and pink left of its left edge (inside, x = 9); "4 ft" white at
  (50, −10) with a gray leader line into the bottom walkway; "10,000 ft² in all" white above the garden (y = 108). At the
  reveal: gold "x + 8" under the outer bottom edge (y = −10, the "4 ft" label moves to (−12, 2) with its leader) and pink
  "x + 8" left of the outer left edge. Box (−24, −18)–(112, 114).
- `shadow`, `shadow-guess`, `shadow-solve`: the ground, a white line from (−10, 0) to (56, 0). The building, a white
  outlined rectangle (−6, 0)–(0, 45) with a pink "h" left of it; its shadow, a gold 4 px segment (0, 0)–(36, 0) with
  "36 ft" gold under it; a gray dashed ray from (0, 45) to (36, 0). The person: our stick figure 5 ft tall standing at
  x = 46, a pink "5 ft" left of it with a leader; the person's shadow, gold (46, 0)–(50, 0), "4 ft" under it with a gray
  leader to (53, −5); the ray, gray dashed, (46, 5) to (50, 0). The two rays are parallel (slope −5/4). In
  `shadow-solve` a white outline of the small triangle (46, 0), (46, 5), (50, 0) lifts off, scales ×9 about (46, 0) while
  moving so that corner lands on (0, 0), and lies on the building's triangle. Box (−16, −9)–(58, 50).
- `mixture`, `mixture-guess`, `mixture-solve` (not to scale): three containers: tank 1 (0, 0)–(10, 6), white outline,
  a lavender juice band 0–0.24 at the bottom (4%), label under "600 gal, 4% juice"; a white "+" at (12.5, 3); the jug
  (15, 0)–(19, 3), lavender outline, filled lavender 0.6, "x gal, pure juice"; a white "=" at (21.5, 3); tank 3
  (24, 0)–(34, 6), white outline, lavender band 0–0.6 (10%), "600 + x gal, 10% juice". The juice amounts write under the
  labels in `mixture-solve`: "24 gal", "x gal", "0.10(600 + x) gal" (lavender). Box (−2, −4.4)–(36, 8). On an upright
  phone the three stack top to bottom with "+" and "=" between (tank 1 at y ∈ [16, 22], jug [10, 13], tank 3 [0, 6]);
  box (−2, −2.6)–(12, 24).
- `jet`, `jet-guess`, `jet-solve`: a table of world labels: column headers at y = 3.2 "distance (km)" (x = 5),
  "speed (km/h)" (x = 10), "time (h)" (x = 15.5) (gray, size 16); row names at x = 0 "out" (white) and "back"
  (lavender), y = 2 and 0.8; cells "2000", "2000"; "s", "s + 100"; `\dfrac{2000}{s}`, `\dfrac{2000}{s + 100}` (row
  colors, size 24, 20 on phones). The cells fill column by column (distance, speed, time). Box (−1.6, 0)–(18, 3.8). On
  an upright phone the table turns on its side: the three headers run down the left (y = 6, 4, 2 at x = 0), "out" and
  "back" head two columns at x = 4.6 and 7.4 (y = 7.4); box (−0.6, 0.6)–(9, 8.2).
- `your-turn-why`: `AP.area` at (0, 0), `across` [{ `w + 6`, 38 }], `up` [{ `w`, 32 }], tile `1216\ \text{ft}^2`.
  Box (−9, −7)–(44, 36).
- **The step chips** (lesson-local `FIG.steps`, a HUD row, not world): four chips "1 Name", "2 Translate", "3 Model",
  "4 Solve" (size 15, 14 on phones; the lit chip white with a white 1.5 px outline, the others gray), at the top left of
  the stage on laptops and sideways phones, centered at the top on upright phones; it returns `insets.top` (its height
  plus 10 px) for framing. On stage in `rental` (1 and 2 lit in turn), `rental-guess` (3), `rental-solve` (4), and in
  every later example's scene (2), guess (3) and solve (4) beats; off in every other beat.
- `teaser` (1 unit = 1 ft, as 1.8 `fence`): the rectangle (0, 0)–(x, 50 − x), white outline 2 px with gray post ticks
  every 5 ft; "x" gold under the bottom edge, "50 − x" pink left of the left edge, "100 ft of fence" gray above the top
  edge; x runs 25 → 10 → 40 → 25 (2.4 s, perimeter fixed); then "at least 600 ft²?" white inside the rectangle. Box
  (−9, −6)–(46, 46). On an upright phone the same box (it is nearly square).
- Every other beat (`interest`, `your-turn`, `takeaway`) has no world figure (`figure: null`).

**Habits.**
- (a) Need → idea → do. Every example runs the same loop on the chips: need (the question's unknown) → idea (name it,
  write every quantity with it, find the one fact that ties them: the total bill, the total interest, the total area,
  equal ratios, juice before = juice after, total time, work rates add) → do (solve, check, answer in a sentence).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['0.20x', lavender, 'rental'…'rental-solve']`;
  `['0.03(50{,}000 - x)', lavender, 'split-guess'…'split-solve']`; `['x + 8', gold, 'garden-solve']`;
  `['h', pink, 'shadow'…'shadow-solve']`; `['x', lavender, 'mixture'…'mixture-solve']`;
  `['s + 100', lavender, 'jet'…'jet-solve']`; `['\tfrac{1}{6}', lavender, 'rates']`, `['\tfrac{1}{3}', white, —]`
  (not tinted); `['2', blue, 'resolve']`; `['x', gold, 'teaser']`, `['50 - x', pink, 'teaser']`. At most three per
  caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines on screen, the oldest replaced):
  - `rental-solve`: `0.20x + 120 = 186` (0.20x lavender; 0.20x and 120 fly from the bill's algebra, `extra`) →
    `0.20x = 66` (120 crosses and subtracts, gray note "subtract 120") → `x = \dfrac{66}{0.20}` → `x = 330` (blue);
    then the gray check `0.20(330) + 120 = 66 + 120 = 186` replaces the oldest line.
  - `split-solve`: `0.05x + 0.03(50{,}000 - x) = 2{,}100` → `0.05x + 1{,}500 - 0.03x = 2{,}100` (`AP.sym.arrow` from 0.03
    to each term first) → `0.02x + 1{,}500 = 2{,}100` (0.05x and −0.03x merge) → `0.02x = 600` → `x = 30{,}000` (blue);
    a gray note "$20,000 at 3%".
  - `garden-solve`: `(x + 8)^2 = 10{,}000` (x + 8 flies from the figure, `extra`) → `x + 8 = 100` (gray note "or −100,
    but a length is positive") → `x = 92` (blue).
  - `shadow-solve`: `\dfrac{h}{36} = \dfrac{5}{4}` (h and 36 from the building's labels, 5 and 4 from the person's,
    `extra`) → `h = 36 \cdot \dfrac{5}{4}` → `h = 45` (blue).
  - `mixture-solve`: `24 + x = 0.10(600 + x)` (each term flies from its container's juice label, `extra`) →
    `24 + x = 60 + 0.10x` → `0.90x = 36` → `x = 40` (blue); then the gray check `\dfrac{64}{640} = 10\%`.
  - `jet-solve`: `\dfrac{2000}{s} + \dfrac{2000}{s + 100} = 9` (the time cells fly in, `extra`) →
    `2000(s + 100) + 2000s = 9s(s + 100)` (gray note "multiply by s(s + 100)") → `9s^2 - 3100s - 200{,}000 = 0` →
    `(s - 400)(9s + 500) = 0` → `s = 400` (blue; gray note "or −500/9 ≈ −55.6, not a speed").
  - `your-turn-why`: `w(w + 6) = 1216` (from the area picture's labels, `extra`) → `w^2 + 6w - 1216 = 0` →
    `(w - 32)(w + 38) = 0` → `w = 32`, then `w + 6 = 38` (blue) replaces the oldest line.
  - `rates`: `\dfrac{1}{3} + \dfrac{1}{6} = \dfrac{1}{x}` (1/6 lavender) → `2x + x = 6` (gray note "multiply by 6x") →
    `3x = 6` → `x = 2` (blue).
- (d) Live and morphing figures:
  - `split-explore` (live; claim: moving $1,000 from 3% to 5% adds $20 a year): the learner drags the divider; the two
    pieces and the readout follow; the total changes by 20 per thousand.
  - `rates`, `resolve` (moving): the gauge fills by sixths hour by hour and the water surface drops with it.
  - `shadow-solve` (morph): the small triangle grows onto the large one: same shape, so the same ratio.

**Beats.**

**2 · `reservoir`** · scene · HOOK
- Source: the worked example on lowering a reservoir with two spillways (times changed).
- Screen: the reservoir draws; gate A opens alone (white stream), closes; gate B opens alone (lavender stream), closes;
  the readout shows "time: 0 h".
- Learn: "A storm is coming. Spillway A alone lowers the reservoir 1 foot in 3 hours; spillway B alone takes 6 hours."
- Teach: "Watch each spillway open in turn."
- Ask: "What does the picture show?" / Answer: "A reservoir with two spillways: A lowers it 1 ft in 3 hours, B in 6 hours."

**3 · `both-guess`** · guess · held
- Source: the same worked example.
- Do: `W.options` `h15` "1½ hours", `h2` "2 hours", `h45` "4½ hours". Saved; judged in `resolve`.
- Learn: "With both spillways open, how long does it take to lower the water 1 foot?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll build an equation for it at the end of the lesson."
- Ask: "How long do spillways that take 3 and 6 hours alone need together?" / Answer: "Held until the end: 2 hours, since together they lower 1/3 + 1/6 = 1/2 ft per hour."

**4 · `model-loop`** · scene
- Source: the section's description of a model and its four guidelines.
- Screen: the reservoir fades; the loop of *World* draws; then `CH10.card` "Four steps for modeling"; the step chips
  appear, all gray.
- Learn: "A model is an equation that describes something real. We make it from the words, then use it to answer the question."
- Teach: "Read the card."
- Ask: "What is a mathematical model, and how do we make one?" / Answer: "An equation that describes a real situation. Name the unknown, write the quantities with it, set up an equation from the key fact, then solve and check."
- Card "Four steps for modeling": "1. Name the unknown the question asks for. 2. Write every quantity in terms of it. 3. Set up an equation from the fact that ties them together. 4. Solve, check, and answer in a sentence."

**5 · `rental`** · scene
- Source: the worked example renting a car (prices, days and bill changed).
- Screen: the bill of *World* draws; chip 1 lights as "x miles" turns lavender; chip 2 lights as "0.20x" writes beside
  the mileage row (gray note "20¢ = $0.20"). The days row stays in words.
- Learn: "Dana rents a car for 3 days at $40 a day plus 20¢ a mile. The bill is $186. How far did she drive? Call it x miles."
- Teach: "Watch the mileage line turn into algebra."
- Ask: "What is the unknown, and how is the mileage cost written with it?" / Answer: "x, the miles driven. At 20¢ = $0.20 a mile, the mileage costs 0.20x dollars."

**6 · `rental-guess`** · guess
- Source: the same worked example.
- Screen: the bill; chip 3 lit.
- Do: `W.options` (`tex: true`) `r` "$0.20x + 120 = 186$", `w1` "$20x + 120 = 186$", `w2` "$0.20x + 40 = 186$".
- Check: right `r`; wrong `w2`.
- Learn: "Which equation models the bill?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: mileage cost plus daily cost equals the total, 0.20x + 120 = 186."
- After (`w1`): "20 is in cents. In dollars a mile costs 0.20, so the mileage is 0.20x dollars."
- After (`w2`): "That charges one day. Three days at $40 cost 120 dollars: 0.20x + 120 = 186."
- Ask: "Which equation models the bill?" / Answer: "0.20x + 120 = 186: the mileage cost plus the daily cost is the total bill, all in dollars."

**7 · `rental-solve`** · reveal
- Source: the same worked example.
- Screen: chip 2 lights again as "3 · 40 = 120" writes beside the days row; then chip 4; the TMT of `rental-solve` beside
  the bill; "330" drops into the bill's mileage row in blue.
- Learn: "Solve: 0.20x = 66, so x = 330. Check: 66 + 120 = 186. Answer in a sentence: Dana drove 330 miles."
- Teach: "Watch the equation solve, then the check."
- Ask: "How far did Dana drive?" / Answer: "330 miles: 0.20x = 186 − 120 = 66 and 66/0.20 = 330; check 0.20 · 330 + 120 = 186."

**8 · `interest`** · scene
- Source: the section's simple interest formula and its small example (numbers changed).
- Screen: the bill fades; `I = Prt` writes; `CH10.card` "Simple interest"; then `2000 \cdot 0.04 \cdot 3 = 240`.
- Learn: "Simple interest: I = Prt. $2,000 at 4% for 3 years earns 2000 · 0.04 · 3 = 240 dollars. Write the rate as a decimal."
- Teach: "Read the card."
- Ask: "How much simple interest do $2,000 at 4% earn in 3 years?" / Answer: "$240: I = Prt = 2000 · 0.04 · 3, with 4% written as 0.04."
- Card "Simple interest": "$I = Prt$: the interest $I$ earned by a principal $P$ at a yearly rate $r$ (as a decimal: 4% is 0.04) for $t$ years."

**9 · `split-guess`** · guess
- Source: the worked example splitting an inheritance between two rates (amounts and rates changed).
- Screen: the bar of *World* at 25 / 25 (no handle yet); chip 3 lit; under it "total interest: $2,100 a year".
- Do: `W.options` `more` "More than half at 5%", `half` "Exactly half at each", `less` "Less than half at 5%".
- Check: right `more`; wrong `half`.
- Learn: "Sam splits $50,000 between a 5% and a 3% account and earns $2,100 a year. Is more than half at 5%?"
- Teach: "Tap one of the three boxes below."
- After (`more`): "Right: half and half earns 1250 + 750 = 2000 dollars, short of 2100. More must sit at the higher rate."
- After (`half`): "Half and half earns 1250 + 750 = 2000 dollars, not 2100. More of it must earn 5%."
- After (`less`): "Less at 5% would earn under 2000 dollars. To reach 2100, more than half must be at 5%."
- Ask: "Is more than half of the $50,000 at 5%?" / Answer: "Yes: an even split earns $2,000, less than $2,100, so more than half is at the higher rate."

**10 · `split-explore`** · explore
- Source: the same worked example.
- Screen: the bar with its handle and readout of *World*.
- Do: `CH10.handle` `x` (projected on y = −0.7, x ∈ [0, 50], snap 1); `CH10.readout` rows `a`, `b`, `t`.
- Done: three releases at three different values (gray counter "values: 1 of 3").
- Learn: "Drag the divider and watch the total. How much changes when you move $1,000 into the 5% account?"
- Teach: "Drag the white dot along the bar."
- After (done): "Each $1,000 moved to 5% adds $20. From $2,000 to $2,100 takes $5,000 more: $30,000 at 5%."
- Ask: "How does the total interest change as money moves to the 5% account?" / Answer: "It rises $20 for every $1,000 moved (5% − 3% of $1,000), so $2,100 needs $30,000 at 5%."

**11 · `split-solve`** · reveal
- Source: the same worked example.
- Screen: chip 4 lit; the handle snaps to 30; the TMT of `split-solve`; "$30,000" (blue) and "$20,000" drop onto the
  bar's pieces.
- Learn: "x at 5% leaves 50,000 − x at 3%. Total interest: 0.05x + 0.03(50,000 − x) = 2,100, so x = 30,000."
- Teach: "Watch the equation solve."
- Ask: "How much is at each rate?" / Answer: "$30,000 at 5% and $20,000 at 3%: 0.02x + 1500 = 2100 gives x = 30,000; check 1500 + 600 = 2100."

**12 · `garden`** · scene
- Source: the worked example on a square garden with a walkway (sizes changed).
- Screen: the bar fades; the garden of *World* draws with its pre-reveal labels; chip 2 lit.
- Learn: "A square garden has a 4-foot walkway all around its edge. With the walkway it covers 10,000 square feet."
- Teach: "Find the walkway and the planted square."
- Ask: "What does the picture show?" / Answer: "A square planted area x ft on a side inside a 4 ft walkway; the whole square, walkway included, has area 10,000 ft²."

**13 · `garden-guess`** · guess
- Source: the same worked example.
- Screen: the garden; chip 3 lit.
- Do: `W.options` `g92` "92 ft", `g96` "96 ft", `g100` "100 ft".
- Check: right `g92`; wrong `g96`.
- Learn: "How long is a side of the planted square?"
- Teach: "Tap one of the three boxes below."
- After (`g92`): "Right: the whole garden is 100 ft across, and the walkway takes 4 ft off each side: 100 − 8 = 92."
- After (`g96`): "That takes the walkway off one side only. It runs along both: x + 4 + 4 = 100, so x = 92."
- After (`g100`): "100 ft is the whole garden with the walkway. The planted square is 8 ft less: 92 ft."
- Ask: "How long is a side of the planted square?" / Answer: "92 ft: the whole side is x + 8, and (x + 8)² = 10,000 gives x + 8 = 100."

**14 · `garden-solve`** · reveal
- Source: the same worked example.
- Screen: chip 4 lit; the outer labels "x + 8" appear; the TMT of `garden-solve`; "92 ft" drops onto the planted side.
- Learn: "The whole side is x + 8, so (x + 8)² = 10,000. Then x + 8 = 100 (a length isn't −100) and x = 92 feet."
- Teach: "Watch the side labels fly into the equation."
- Ask: "What equation models the garden, and what does it give?" / Answer: "(x + 8)² = 10,000, so x + 8 = 100 and x = 92 ft; the negative root −108 is not a length."

**15 · `shadow`** · scene
- Source: the worked example finding a building's height from shadows (heights and shadows changed).
- Screen: the garden fades; the shadow picture of *World* draws: ground, building, person, shadows, rays; chip 2 lit.
- Learn: "A 5-foot person casts a 4-foot shadow. At the same moment a building casts a 36-foot shadow. How tall is it?"
- Teach: "Find the two shadows on the ground."
- Ask: "What does the picture show?" / Answer: "A person 5 ft tall with a 4 ft shadow and a building of height h with a 36 ft shadow; the sun's rays are parallel."

**16 · `shadow-guess`** · guess
- Source: the same worked example.
- Screen: the picture; chip 3 lit.
- Do: `W.options` `b45` "45 ft", `b37` "37 ft", `b29` "28.8 ft".
- Check: right `b45`; wrong `b37`.
- Learn: "How tall is the building?"
- Teach: "Tap one of the three boxes below."
- After (`b45`): "Right: the person is 5/4 as tall as their shadow, and so is the building: 36 · 5/4 = 45."
- After (`b37`): "That adds 1 ft, as if heights and shadows differed by a fixed amount. Similar shapes keep ratios: 5/4."
- After (`b29`): "That flips the ratio: 36 · 4/5. Height over shadow is 5/4 for the person, so for the building too."
- Ask: "How tall is the building?" / Answer: "45 ft: h/36 = 5/4, because the two triangles are similar."

**17 · `shadow-solve`** · reveal
- Source: the same worked example.
- Screen: chip 4 lit; the small triangle grows onto the large one (×9); the TMT of `shadow-solve`; "45 ft" drops onto "h".
- Learn: "Same sun, same angle: the triangles are similar, so height over shadow matches. h/36 = 5/4, and h = 45 feet."
- Teach: "Watch the small triangle grow onto the large one."
- Ask: "Why is h/36 = 5/4?" / Answer: "Parallel rays make the two right triangles similar, so their height-to-shadow ratios are equal; h = 36 · 5/4 = 45."

**18 · `mixture`** · scene
- Source: the section's concentration formula and the worked example adding pure juice to a drink (amounts changed).
- Screen: the picture fades; the three containers of *World* draw; chip 2 lit.
- Learn: "A drink company has 600 gallons of drink that is 4% juice. How much pure juice must it add to make it 10% juice?"
- Teach: "Read the three labels."
- Ask: "What does the picture show?" / Answer: "600 gal of a 4% juice drink plus x gal of pure juice make 600 + x gal of a 10% juice drink."

**19 · `mixture-guess`** · guess
- Source: the same worked example.
- Screen: the containers; chip 3 lit.
- Do: `W.options` `j40` "40 gallons", `j36` "36 gallons", `j60` "60 gallons".
- Check: right `j40`; wrong `j36`.
- Learn: "How many gallons of pure juice must be added?"
- Teach: "Tap one of the three boxes below."
- After (`j40`): "Right: 24 + 40 = 64 gallons of juice in 640 gallons of drink, exactly 10%."
- After (`j36`): "36 gal is the missing 6% of 600. But the added juice adds volume too: 60 in 636 is only about 9.4%."
- After (`j60`): "60 gal is 10% of 600, but 24 gal of juice is already there. 84 in 660 is about 12.7%."
- Ask: "How much pure juice must be added?" / Answer: "40 gal: then 24 + 40 = 64 gal of juice in 640 gal of drink, which is 10%."

**20 · `mixture-solve`** · reveal
- Source: the same worked example.
- Screen: chip 4 lit; the juice amounts write under the containers; the TMT of `mixture-solve`; "40" drops onto the jug.
- Learn: "Juice before mixing equals juice after: 24 + x = 0.10(600 + x). So 0.90x = 36 and x = 40 gallons."
- Teach: "Watch each juice amount fly into the equation."
- Ask: "What fact gives the mixture equation?" / Answer: "The juice is conserved: 24 gal in the drink plus x gal added equals 10% of the 600 + x gal mixed; x = 40."

**21 · `jet`** · scene
- Source: the section's distance = rate × time and the worked example on a round-trip flight (distance, times changed).
- Screen: the containers fade; the table of *World* fills column by column (distance, speed, time = distance ÷ speed); chip 2 lit.
- Learn: "A jet flies 2,000 km out and 2,000 km back, 100 km/h faster on the way back. In all it flies 9 hours. Call its speed out s."
- Teach: "Watch the table fill column by column."
- Ask: "How is each leg's time written with s?" / Answer: "Time is distance over speed: 2000/s hours out and 2000/(s + 100) hours back."

**22 · `jet-guess`** · guess
- Source: the same worked example.
- Screen: the table; chip 3 lit.
- Do: `W.options` (`tex: true`) `r` "$\frac{2000}{s} + \frac{2000}{s + 100} = 9$", `w1` "$\frac{4000}{s + 50} = 9$", `w2` "$2000s + 2000(s + 100) = 9$".
- Check: right `r`; wrong `w1`.
- Learn: "Which equation says the whole trip took 9 hours?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: time out plus time back equals 9 hours."
- After (`w1`): "That uses the average speed, s + 50. But the jet spends longer at the slower speed. Add the two times instead."
- After (`w2`): "Distance times speed isn't a time. Time is distance ÷ speed: 2000/s out and 2000/(s + 100) back."
- Ask: "Which equation models the trip?" / Answer: "2000/s + 2000/(s + 100) = 9: the two flying times add up to the total time."

**23 · `jet-solve`** · reveal
- Source: the same worked example.
- Screen: chip 4 lit; the TMT of `jet-solve`; "400" drops into the speed cell (blue), and the time cells read 5 and 4.
- Learn: "Clear the fractions and it's a quadratic: (s − 400)(9s + 500) = 0. A speed can't be negative, so s = 400 km/h."
- Teach: "Watch the fractions clear."
- Ask: "How fast did the jet fly out?" / Answer: "400 km/h: 9s² − 3100s − 200,000 = 0 factors as (s − 400)(9s + 500) = 0; −500/9 is rejected. Check: 5 h + 4 h = 9 h."

**24 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example on a building lot's dimensions (sizes changed).
- Screen: on the left, large (size 30, 24 on phones), two white lines "6 ft longer than it is wide" and "area 1216 ft²";
  the answer box and keypad. No step chips.
- Do: `AP.answer` with `prompt` "A lot is 6 ft longer than it is wide; its area is 1216 ft². How long is it?",
  `answer` `38`, `vars` `[]`, `form` `['exact']`, `keys` `{ drop: ['x', 'π', '√', '^'] }`; hints:
  `32` → "32 ft is the width w. The question asks for the length, w + 6.";
  `-38` → "−38 solves the equation for w, but a width can't be negative. Use the positive root.";
  fallback "Let w be the width. Then w(w + 6) = 1216. Factor, keep the positive root, then find the length."
- Check: right keys `3`, `8`, `check`; wrong keys `3`, `2`, `check`.
- Learn: "Your turn. A rectangular lot is 6 feet longer than it is wide, and its area is 1,216 square feet. How long is it?"
- Teach: "Type the answer, then press Check."
- Ask: "How long is a lot 6 ft longer than wide with area 1,216 ft²?" / Answer: "38 ft: with width w, w(w + 6) = 1216 gives (w − 32)(w + 38) = 0, so w = 32 and the length is 38."

**25 · `your-turn-why`** · reveal
- Source: the same worked example (answering the question asked).
- Screen: the lot's area picture of *World*; the TMT of `your-turn-why`; "38" drops onto the gold side in blue, "32"
  onto the pink side in white.
- Learn: "32 is tempting: it solves the equation. But w is the width. Step 4 answers the question asked: the length, 32 + 6 = 38 feet."
- Teach: "Compare the two sides of the lot."
- Ask: "Why isn't 32 the answer?" / Answer: "32 is the width w, the root of (w − 32)(w + 38) = 0. The question asks for the length, w + 6 = 38 ft; check 32 · 38 = 1216."

**26 · `rates`** · reveal
- Source: the worked example on the time needed to do a job (its model).
- Screen: the reservoir returns; the gauge fills one hour: two white sixths (A) and one lavender sixth (B); the TMT of
  `rates`; `CH10.card` "Rates of work".
- Learn: "A lowers 1/3 foot each hour and B 1/6. Together they lower 1/x each hour: 1/3 + 1/6 = 1/x."
- Teach: "Watch one hour of the gauge fill."
- Ask: "What equation models the two spillways together?" / Answer: "1/3 + 1/6 = 1/x: in one hour A does 1/3 of the job, B 1/6, and both together 1/x. Multiplying by 6x gives 3x = 6."
- Card "Rates of work": "If a job takes $H$ hours, then $\tfrac{1}{H}$ of it is done each hour. When workers or machines work together, these rates add."

**27 · `resolve`** · reveal · HOOK RESOLVED (judges `both-guess`)
- Source: the same worked example.
- Screen: both gates open; the gauge fills a second hour and is full; the water surface has dropped 1 ft; the readout
  reads "time: 2 h"; the `both-guess` boxes return with the saved pick and "2 hours" framed blue (✓ if picked).
- Learn: "Half a foot each hour, so 1 foot takes 2 hours. Not the average, 4½ hours: that's slower than A alone."
- Teach: "Compare your guess with the blue answer."
- Ask: "How long do both spillways take, and why not 4½ hours?" / Answer: "2 hours: together they lower 1/3 + 1/6 = 1/2 ft per hour. Any answer over 3 hours is slower than A alone, so it can't be right."

**28 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "A model is an equation for a real situation. Name the unknown the question asks for, and write every quantity with it." / "Find the fact that ties them: a total, equal ratios, juice before = juice after, rates that add." / "Solve, throw out answers that make no sense, check in the words, and answer the question that was asked."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "Name the unknown and translate every quantity; set up an equation from the fact that ties them; solve, reject impossible roots, check, and answer the question asked."

**29 · `teaser`** · scene · TEASER
- Source: the next section's application about fencing a garden (1.8's hook, `fence`; D1.7.6).
- Screen: the fence of *World* draws and reshapes (x 25 → 10 → 40 → 25), its labels following; "at least 600 ft²?" writes
  inside.
- Learn: "Next: 100 feet of fence makes a rectangle x feet long and 50 − x wide. Which lengths give at least 600 square feet?"
- Teach: "Next: Inequalities"
- Ask: "What question does the next lesson start from?" / Answer: "Which lengths x make x(50 − x) at least 600: the answer is a whole range of lengths, not one number, so it needs an inequality."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `both-guess` | options (held) | `[data-opt="h2"]` | `[data-opt="h45"]` |
| `rental-guess` | options | `[data-opt="r"]` | `[data-opt="w2"]` |
| `split-guess` | options | `[data-opt="more"]` | `[data-opt="half"]` |
| `split-explore` | explore | `h.drag([25,-0.7],[40,-0.7])`, `h.drag([40,-0.7],[20,-0.7])`, `h.drag([20,-0.7],[30,-0.7])` | none |
| `garden-guess` | options | `[data-opt="g92"]` | `[data-opt="g96"]` |
| `shadow-guess` | options | `[data-opt="b45"]` | `[data-opt="b37"]` |
| `mixture-guess` | options | `[data-opt="j40"]` | `[data-opt="j36"]` |
| `jet-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `your-turn` | answer | keys `3 8`, then `check` | keys `3 2`, then `check` |

Readout totals for the explore drags: x = 40 → $2,000 + $300 = $2,300; x = 20 → $1,000 + $900 = $1,900; x = 30 →
$1,500 + $600 = $2,100.

**Teacher's guide.**
- Big idea (about 25 minutes): a word problem becomes an equation in four steps: name the unknown the question asks for,
  write every quantity with it, find the one fact that ties them together, then solve, check and answer in a sentence.
  The same loop handles bills, interest, areas, shadows, mixtures, trips and jobs done together.
- Concepts and how they're covered:
  - What a model is; the four steps: `model-loop`, the step chips in every example.
  - A linear model from a bill: `rental`, `rental-guess`, `rental-solve`.
  - Simple interest and a split investment: `interest`, `split-guess`, `split-explore`, `split-solve`.
  - Area models and rejecting a negative root: `garden`, `garden-guess`, `garden-solve`, `your-turn`, `your-turn-why`.
  - Similar triangles: `shadow`, `shadow-guess`, `shadow-solve`.
  - Mixtures and concentration: `mixture`, `mixture-guess`, `mixture-solve`.
  - Distance, rate and time: `jet`, `jet-guess`, `jet-solve`.
  - Work done together: `reservoir`, `both-guess`, `rates`, `resolve`.
- Examples: spillways of 3 h and 6 h; a $186 bill at $40 a day and 20¢ a mile for 3 days; $2,000 at 4% for 3 years;
  $50,000 at 5% and 3% earning $2,100; a garden with a 4 ft walkway and 10,000 ft²; a 5 ft person with a 4 ft shadow and a
  36 ft building shadow; 600 gal of 4% drink raised to 10%; 2,000 km each way, 100 km/h faster back, 9 hours; a lot 6 ft
  longer than wide with 1,216 ft².
- Where students go wrong:
  - Answering a different quantity than the question asks (the width instead of the length; the amount at 3% instead of 5%).
  - Mixing units (cents and dollars; percents not written as decimals).
  - Averaging rates or times: 4½ hours for the spillways, the average speed for the round trip.
  - Treating similar shapes additively (the building is "1 ft taller than its shadow") instead of by ratio.
  - Forgetting that added juice also adds volume.
  - Keeping a negative root for a length or speed; skipping the check.
- Background:
  - The bird's flight (the section's last worked example, our numbers): a bird leaves an island 10 mi from the nearest
    point B of a straight shore and flies to a point C on the shore, then along the shore to its nest 24 mi from B. It
    uses 14 kcal a mile over water and 10 over land and has 340 kcal. With x = BC: 14√(x² + 100) + 10(24 − x) = 340.
    Isolate the root, 14√(x² + 100) = 100 + 10x; square, 196x² + 19,600 = 10,000 + 2000x + 100x²; so
    96x² − 2000x + 9600 = 0 and x = (2000 ± 560)/192, that is 13⅓ mi or 7.5 mi. Flying straight over water would be
    √(100 + 576) = 26 mi, costing 364 kcal: more than it has.
  - Concentration: C = x/V. 12 g of salt in 4 L of water is 3 g/L; solving for the amount, x = CV.
  - Distance = rate × time: 55 mi/h for 3 hours covers 165 miles; time = distance ÷ rate fills a trip table's last column.
  - Rates of work, in general: if one worker takes a hours and another b, together they take x with 1/a + 1/b = 1/x,
    so x = ab/(a + b): for 3 and 6, 18/9 = 2. The time together is always less than the faster worker's time alone.
  - The jet's quadratic also yields to the quadratic formula: s = (3100 ± 4100)/18, which is 400 or about −55.6.

**Summary** (`src/summary.js`).
- key: `\tfrac{1}{3} + \tfrac{1}{6} = \tfrac{1}{x}`, with 1/3 white and 1/6 lavender.
- keep: (1) "Name the unknown the question asks for, and write every quantity in terms of it." (2) "Set up an equation from the fact that ties them: a total, equal ratios, amounts that balance, rates that add." (3) "Solve, reject answers that make no sense, check in the words, and answer in a sentence."
- hero: the reservoir in outline; gate A pours white, gate B lavender; the gauge fills two white sixths and one lavender
  sixth, twice; "2 h" writes beside it (about 2.6 s).
- strip: none.
- parts: "Two spillways" `reservoir`; "Four steps" `model-loop` (still `rental-solve`); "Interest" `interest` (still
  `split-solve`); "Areas" `garden` (still `garden-solve`); "Shadows" `shadow` (still `shadow-solve`); "Mixtures"
  `mixture` (still `mixture-solve`); "A round trip" `jet` (still `jet-solve`); "Your turn" `your-turn` (still
  `your-turn-why`).
- guesses: `both-guess` (see `resolve`), `rental-guess`, `split-guess`, `garden-guess`, `shadow-guess`, `mixture-guess`,
  `jet-guess`, `your-turn` (`opts: { right: '38', tried: 'another answer first' }`, see `your-turn-why`).

**Numbers checked by hand.** 1/3 + 1/6 = 1/2, so 2 h; 3x = 6. Bill: 3 · 40 = 120, 186 − 120 = 66, 66/0.20 = 330,
0.20 · 330 + 120 = 186. Interest: 2000 · 0.04 · 3 = 240; split 25,000 / 25,000 earns 1250 + 750 = 2000;
0.05x + 0.03(50,000 − x) = 0.02x + 1500 = 2100 gives x = 30,000; 1500 + 600 = 2100; total = 1500 + 20x (x in thousands).
Garden: (x + 8)² = 10,000, x + 8 = 100, x = 92 (other root −108). Shadow: 36 · 5/4 = 45; wrong 36 + 1 = 37 and
36 · 4/5 = 28.8; slopes −45/36 = −5/4 = −1.25. Mixture: 0.04 · 600 = 24; 24 + x = 60 + 0.1x, 0.9x = 36, x = 40;
64/640 = 0.10; wrong 36: 60/636 ≈ 0.094; wrong 60: 84/660 ≈ 0.127. Jet: 2000/400 + 2000/500 = 5 + 4 = 9;
2000(s + 100) + 2000s = 9s² + 900s gives 9s² − 3100s − 200,000 = 0 = (s − 400)(9s + 500); 3100² + 36 · 200,000 =
16,810,000 = 4100²; wrong average model 4000/(s + 50) = 9 gives s ≈ 394.4, not 400. Lot: 32 · 38 = 1216;
(w − 32)(w + 38) = w² + 6w − 1216. Bird (guide): with x = 40/3, √(1600/9 + 100) = 50/3, 14 · 50/3 +
10 · 32/3 = (700 + 320)/3 = 340; with x = 7.5, √(56.25 + 100) = 12.5, 175 + 165 = 340.


### 3.8 `ap-01-8-inequalities`: Inequalities

**Quote** (`quotes.json` key `ap-01-8-inequalities`; Harald Bohr appears nowhere else in either course; wording as
secondary sources quote Hardy, one word UNVERIFIED: "and cannot prove" against one book's "but"; the builder checks it
once against Hardy's article before committing):
- text: "All analysts spend half their time hunting through the literature for inequalities which they want to use and cannot prove."
- who: "Harald Bohr (1887–1951)"
- source: "as reported by G. H. Hardy in \"Prolegomena to a chapter on inequalities\", his retiring presidential address to the London Mathematical Society (8 November 1928), Journal of the London Mathematical Society 4 (1929), 61–78"
- attributed: true
- ask: "Bohr's analysts hunted for inequalities they couldn't prove. What makes solving an inequality harder than solving an equation?"
- answer: "An inequality usually has a whole interval of answers, not one number, and one move works differently: multiplying or dividing by a negative number reverses the inequality."

**From the course book.**
- The section's application about fencing a rectangular garden with a fixed length of fence so that its area is at least
  a given amount, which leads to a quadratic inequality. Used as the HOOK, in `fence`, `fence-guess` and `resolve`, with
  100 ft of fence and at least 600 ft² (the course book's numbers differ): x(50 − x) ≥ 600, so 20 ≤ x ≤ 30 (D1.8.1).
- The section's opening table testing whole numbers in a linear inequality, and its picture contrasting an equation's
  one solution with an inequality's interval. Used in `table` and `ray` with 3x + 5 ≤ 17.
- The section's rules for inequalities and its example of multiplying both sides of an inequality between two numbers
  by a negative number. Used in `flip-guess`, `flip` (2 < 5 times −2; the section multiplies another pair) and the card
  "Rules for Inequalities" (our wording, rules 1–4 only).
- The worked example solving a linear inequality with a negative coefficient. Used in `linear-guess`, `linear` with
  2x < 7x + 10.
- The worked example solving a pair of simultaneous inequalities. Used in `between` with 1 ≤ 2x + 3 < 11.
- The section's sign-of-a-product principle, its guidelines for nonlinear inequalities and the worked example on a
  quadratic inequality with its sign table and sign diagram. Used in `signs`, `quad-setup`, `quad-guess`, `test-point`,
  `sign-chart` with x² ≤ 2x + 8, and in the YOUR TURN with x² ≥ x + 12.
- The worked example with a repeated factor. Used in `repeated-guess`, `repeated` with x(x − 2)²(x − 5) < 0.
- The worked example with a quotient, and the section's margin warning against multiplying by an expression of unknown
  sign. Used in `quotient-guess`, `quotient` with (3 + x)/(3 − x) ≥ 1.
- The section's properties of absolute value inequalities and the two worked examples (inside and outside). Used in
  `abs-guess`, `abs-distance` (|x − 4| < 3) and `abs-outside` (|2x − 1| ≥ 5).
- The worked example comparing two carnival ticket plans. Used in `carnival`, `carnival-guess`, `carnival-solve` with
  Plan A $6 plus $0.25 a ride and Plan B $2 plus $0.50 a ride.
- The worked example converting a medicine's storage range from Celsius to Fahrenheit. Used in `medicine` with 10 °C to
  25 °C (50 °F to 77 °F).
- Left out (to the guide): rules 5–7 (reciprocals of positive quantities, adding inequalities, transitivity); the
  equivalent-form table's ≤ and ≥ rows beyond the card; the other applications (rental plans, stopping distance, a falling
  ball, gravity, a bonfire); the discussion problems on whether powers keep order and on solving
  |x − a| < |x − b| by distances.

**Arc.**
- Hook: 100 ft of fence makes a rectangle x feet long; which lengths give at least 600 ft²? (beats 2–3; held). Resolved in
  `resolve` (30): x(50 − x) ≥ 600 becomes (x − 20)(x − 30) ≤ 0, so 20 ≤ x ≤ 30.
- Confession: none. The section never takes a rule back; the quotient warning (`quotient`) adds a caution to "multiply
  both sides", it does not withdraw anything the lesson said (D1.8.2).
- Your turn (`your-turn`, 28): solve x² ≥ x + 12, typed as intervals (D1.8.3). Tempting wrong answer: [4, ∞), forgetting
  the left piece of the line where x is very negative. Explained in `your-turn-why` (29).
- Takeaway (31); teaser (32): the next lesson's hook, a street grid with two homes and a café (Next: The Coordinate Plane).

**Colors.**

| Quantity | Color |
| --- | --- |
| the real line, the inequality being solved, the first factor and its zero (x + 2 and −2), the point 2 in `flip`, Plan A, the test point, settled results | white |
| the second object: the second factor and its zero (x − 4 and 4), the squared factor (x − 2)² in `repeated`, the denominator 3 − x, the point 5 in `flip`, Plan B, Leo's home in `teaser` | lavender |
| every exponent (the 2 of x², of (x − 2)²) | violet (periwinkle) |
| across: the fence's length x and the lengths on the fence's line in `resolve`; the brace "3" either side of 4 in `abs-distance` | gold |
| up: the fence's width 50 − x | pink |
| revealed truths: the reversed sign in `flip`, every solution interval at its reveal, x > −2, more than 16 rides, 50 ≤ F ≤ 77, [20, 30] | blue |
| tick numbers, notes ("÷ (−5): reverse"), "no" in the table, the dashed zero lines of the sign charts, test values, the °C tags, "undefined" | gray |

No beat puts the fence and the sign chart on stage together, so gold and pink never mean anything but the fence's sides
and the brace's distance. The sign charts' "+" and "−" are white; only the product row's chosen pieces turn blue at the
reveal (never green or red: a sign is not a verdict).

**World** (world units: number-line units, feet for the fence; y up).
- Fence (`fence`, `fence-guess`, `resolve`), 1 unit = 1 ft: the rectangle (0, 0)–(x, 50 − x), white outline 2 px with
  gray post ticks every 5 ft (our sketch); "x" gold under the bottom edge, "50 − x" pink left of the left edge, "100 ft
  of fence" gray above the top edge. In `fence` x runs 25 → 10 → 40 → 25 (2.4 s, constant perimeter, no area shown).
  Box (−9, −6)–(46, 46). In `resolve` an `AP.line` span [0, 50], y = −10, fixed ticks `{ every: 10, label: 10 }`, sits
  under the fence; box (−9, −14)–(46, 46).
- `table`: no world figure (`CH14.table`, or the sideways array on narrow stages, see `table`).
- `ray`: `AP.line` span [−2, 7]; the point x = 4 and the interval (−∞, 4] lifted 0.5. Box (−2.6, −1.4)–(7.6, 2.4).
- `flip-guess`, `flip`: `AP.line` span [−11, 6], ticks `{ every: 1, label: 2 }`; points 2 (white) and 5 (lavender) lifted
  0; their images −4 and −10 travel along gray half-arcs above the line (through y = 1.5). Box (−11.6, −1.4)–(6.6, 2.8).
- `linear-guess`, `linear`: span [−6, 4], interval (−2, ∞) lifted 0.5. Box (−6.6, −1.4)–(4.6, 2.4). `between`: span
  [−3, 6], interval [−1, 4) lifted 0.5. Box (−3.6, −1.4)–(6.6, 2.4).
- Sign charts. The line at y = 0; factor rows below it at y = −1.5, −2.5 (and −3.5 for a third factor); a gray rule
  under the factor rows; the product row 1.2 below the last factor row. Gray dashed verticals at each zero from y = 0.3
  down to 0.6 below the product row. Signs centered in each piece of the visible span, size 22 (18 under 700 px). Row
  labels (KaTeX, the factor's color) right-aligned at the span's left end minus 0.6 on wide stages; under 700 px they sit
  above their rows at the span's left end, size 14, and the rows are 1.6 apart instead of 1.
  - `quad-setup`, `quad-guess`, `test-point`, `sign-chart`: span [−5, 7]; zeros −2 (white) and 4 (lavender); rows
    `x + 2`, `x - 4`, product `(x + 2)(x - 4)`. Wide box (−9, −4.8)–(7.6, 1.8); narrow box (−5.6, −6.6)–(7.6, 1.8).
  - `repeated-guess`, `repeated`: span [−2, 7]; zeros 0, 2, 5; rows `x`, `(x - 2)^2` (lavender), `x - 5`, product.
    Wide box (−7, −5.8)–(7.6, 1.8); narrow box (−2.6, −8.2)–(7.6, 1.8).
  - `quotient-guess`, `quotient`: span [−3, 5]; zeros 0 and 3; rows `2x`, `3 - x` (lavender), quotient `\dfrac{2x}{3 - x}`;
    a gray "undefined" under the quotient row at x = 3. Wide box (−7, −4.8)–(5.6, 1.8); narrow box (−3.6, −6.6)–(5.6, 1.8).
  - `your-turn-why`: span [−7, 7]; zeros −3 and 4; test value −5 (gray). Wide box (−11, −4.8)–(7.6, 1.8); narrow box
    (−7.6, −6.6)–(7.6, 1.8).
- `test-point`: the chart's line; a `CH10.handle` `t` at (0, 0), projected on y = 0, x ∈ [−5, 7], snap 0.5.
- `abs-guess`, `abs-distance`: span [−2, 9]; the center 4 (white dot); gold braces above from 1 to 4 and 4 to 7,
  labeled 3; the interval (1, 7) lifted 0.5. Box (−2.6, −1.4)–(9.6, 3). `abs-outside`: span [−6, 7]; rays
  (−∞, −2] and [3, ∞) lifted 0.5. Box (−6.6, −1.4)–(7.6, 2.4).
- `carnival`: two ticket outlines (our sketch: rounded rectangles with a notch), Plan A (0, 0)–(10, 5) white, Plan B
  (12, 0)–(22, 5) lavender, each with two lines of KaTeX. Box (−1, −1)–(23, 6.5). `carnival-solve`: `AP.line` span [0, 30]
  (rides), fixed ticks `{ every: 2, label: 4 }` (on narrow stages `{ every: 2, label: 8 }`); the interval (16, ∞) lifted
  0.5. Box (−1, −1.4)–(31, 2.4).
- `medicine`: `AP.line` span [30, 100] (°F), fixed ticks `{ every: 5, label: 10 }` (narrow: `{ every: 10, label: 20 }`);
  [50, 77] lifted 0.5; gray tags "10 °C" over 50 and "25 °C" over 77, 1.4 above the line. Box (28, −1.4)–(102, 2.6).
- `teaser`: the street grid of 1.9 `city` (a lesson-local copy: gray lines every block, numbers gray, café and house
  glyphs); box (−0.9, −1.1)–(12, 12).
- Every other beat has no world figure (`figure: null`).

**Habits.**
- (a) Need → idea → do. Solving: need (all the x that work, not one) → idea (do the same thing to both sides, but a
  negative factor mirrors the line and reverses the order) → do (`flip`, `linear`, `between`). Products: need (where is a
  product negative?) → idea (a factor changes sign only at its zero, so one test value settles each piece) → do
  (`test-point`, `sign-chart`, `repeated`, `quotient`). The hook: need (the lengths whose area reaches 600) → idea (move
  everything to one side and factor) → do (`resolve`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['x', gold, 'fence'…'fence-guess']` and
  `['x', gold, 'resolve']`; `['50 - x', pink, same]`; `['x - 4', lavender, 'quad-setup'…'sign-chart']`;
  `['(x - 2)^2', lavender, 'repeated-guess'…'repeated']`; `['3 - x', lavender, 'quotient-guess'…'quotient']`;
  `['3', gold, 'abs-distance']`; `['Plan B', lavender, 'carnival'…'carnival-solve']`; `['[-2,\ 4]', blue, 'sign-chart']`;
  `['[20,\ 30]', blue, 'resolve']`. At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines on screen, the oldest replaced):
  - `ray`: `3x + 5 \le 17` → `3x \le 12` (the 5 fades with a gray note "− 5 from both sides"; 17 becomes 12) →
    `x \le 4` (the 3 slides under 12 and they become 4, note "÷ 3").
  - `flip`: `2 < 5` → `-2 \cdot 2 \;?\; -2 \cdot 5` (a gray `-2 \cdot` flies in front of each side) →
    `-4 > -10` (the `?` becomes `>`, blue, with `E.Indicate`).
  - `linear`: `2x < 7x + 10` → `-5x < 10` (the 7x slides left and merges with 2x, note "− 7x") → `x > -2` (−5 slides
    under 10; the `<` turns into `>` and flashes blue; gray note "÷ (−5): reverse").
  - `between`: `1 \le 2x + 3 < 11` → `-2 \le 2x < 8` (three gray "− 3" fly to the three parts at once) →
    `-1 \le x < 4` (three gray "÷ 2").
  - `signs`: `(-3)(-2)(5) = 30` (the two negatives get gray tally marks "1", "2") → beside it `(-3)(2)(5) = -30` (one
    tally); no replace, two lines.
  - `quad-setup`: `x^2 \le 2x + 8` → `x^2 - 2x - 8 \le 0` (2x and 8 slide left and change sign; `key` on each) →
    `(x + 2)(x - 4) \le 0` (the factors' zeros −2 and 4 then fly down to the line, `extra` sources reversed: the labels
    are new dots on the line).
  - `repeated`: no rewrite; the chart builds row by row (below).
  - `quotient`: `\dfrac{3 + x}{3 - x} \ge 1` → `\dfrac{3 + x}{3 - x} - 1 \ge 0` → `\dfrac{3 + x - (3 - x)}{3 - x} \ge 0`
    (the 1 becomes `\tfrac{3 - x}{3 - x}`, then merges over the bar) → `\dfrac{2x}{3 - x} \ge 0`. Four lines; the first
    leaves when the fourth arrives.
  - `abs-outside`: `|2x - 1| \ge 5` → `2x - 1 \le -5 \;\text{or}\; 2x - 1 \ge 5` (the bars split the line in two, `key`
    on `2x - 1` twice) → `x \le -2 \;\text{or}\; x \ge 3`.
  - `carnival-solve`: `6 + 0.25x < 2 + 0.50x` (right side lavender) → `4 + 0.25x < 0.50x` (note "− 2") →
    `4 < 0.25x` (note "− 0.25x") → `16 < x` (note "÷ 0.25"). Decimal points line up under each other in each line.
  - `medicine`: `10 \le \tfrac{5}{9}(F - 32) \le 25` → `18 \le F - 32 \le 45` (gray "· 9/5" to all three parts) →
    `50 \le F \le 77` (gray "+ 32" to all three).
  - `your-turn-why`: `x^2 \ge x + 12` → `x^2 - x - 12 \ge 0` → `(x + 3)(x - 4) \ge 0`.
  - `resolve`: `x(50 - x) \ge 600` → `50x - x^2 - 600 \ge 0` (x distributes, `AP.sym.arrow` arcs from x to 50 and
    to −x; 600 slides left, note "− 600") → `x^2 - 50x + 600 \le 0` (every sign changes and the `\ge` turns into `\le`,
    flashing blue; note "× (−1): reverse") → `(x - 20)(x - 30) \le 0` → `20 \le x \le 30` (blue). Five lines; the
    oldest leaves as each new one arrives, three at most.
- (d) Live and morphing figures:
  - `fence` (morph): the rectangle reshapes with its perimeter fixed at 100 ft; its sides' labels follow; no area shown.
  - `flip` (morph): the points 2 and 5 multiply by −2: each slides along a gray arc over 0 to −4 and −10, so the
    one on the right lands on the left.
  - `test-point` (live; claim: in each piece every factor keeps its sign): the learner drags x along the line; readout
    rows `x + 2`, `x - 4`, `(x + 2)(x - 4)` show the values; the piece under the point lights white (opacity 0.25).
  - `resolve` (morph): the fence reshapes to x = 35 (area 525, gray "525 < 600"), then 20, 25, 30 (areas 600, 625, 600).

**Beats.**

**2 · `fence`** · scene · HOOK
- Source: the application about fencing a rectangular garden with a fixed length of fence (numbers changed).
- Screen: the fence draws as a rectangle; it stretches long and thin, then short and wide, and comes back (constant
  perimeter); labels x (gold) and 50 − x (pink) follow.
- Learn: "A gardener has 100 feet of fence for a rectangle. If it's x feet long, it's 50 − x feet wide: longer means narrower."
- Teach: "Watch the fence change shape."
- Ask: "Why is the width 50 − x?" / Answer: "The four sides use all 100 ft: x + x + w + w = 100, so w = 50 − x. A longer garden is a narrower one."

**3 · `fence-guess`** · guess · held
- Source: the same application.
- Do: `W.options` `r` "From 20 to 30 feet long", `w1` "20 feet long or more", `w2` "Exactly 20 or 30 feet long". Saved;
  judged in `resolve`.
- Learn: "She wants at least 600 square feet inside. Which lengths x work?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll find out how to solve this kind of question, and check at the end."
- Ask: "For which lengths is x(50 − x) at least 600?" / Answer: "Held until the end: every length from 20 ft to 30 ft. At 20 and 30 the area is exactly 600; in between it's more; outside it's less."

**4 · `table`** · scene
- Source: the section's opening table testing numbers in a linear inequality (inequality changed).
- Screen: `3x + 5 \le 17` writes at the top; `CH14.table` (right, wide stages) with columns `x`, `3x + 5`, `\le 17?`;
  rows x = 1…5 add one at a time: 8 "yes", 11 "yes", 14 "yes", 17 "yes", 20 "no" (yes white, no gray). Under 700 px the
  table turns on its side: one KaTeX `array` across the top with rows x, 3x + 5, ≤ 17?, whose columns fill one at a
  time.
- Learn: "An inequality is true for some numbers and false for others. 1, 2, 3 and 4 work in 3x + 5 ≤ 17; 5 doesn't."
- Teach: "Watch each number get tested."
- Ask: "Which of 1, 2, 3, 4, 5 satisfy 3x + 5 ≤ 17?" / Answer: "1, 2, 3 and 4 (4 gives 17, and ≤ allows equal); 5 gives 20, too big."

**5 · `ray`** · reveal
- Source: the section's picture of an equation's solution beside an inequality's (inequality changed).
- Screen: the TMT of `ray`; the line draws; `3x + 5 = 17` gives one blue dot at 4, then it fades and the interval
  (−∞, 4] grows from 4 to the left (blue, solid dot at 4, arrowhead left).
- Learn: "3x + 5 = 17 has one answer, 4. But 3x + 5 ≤ 17 holds for every number up to 4, fractions too: the interval (−∞, 4]."
- Teach: "Compare the dot with the whole ray."
- Ask: "How does the solution of 3x + 5 ≤ 17 differ from that of 3x + 5 = 17?" / Answer: "The equation has one solution, 4; the inequality has infinitely many, every x ≤ 4: the interval (−∞, 4]."

**6 · `flip-guess`** · guess
- Source: the section's example of multiplying an inequality between two numbers by a negative number (numbers changed).
- Screen: the line with 2 (white) and 5 (lavender); `2 < 5` and below it `-4 \;?\; -10`.
- Do: `W.options` (`tex: true`) `gt` "$-4 > -10$", `lt` "$-4 < -10$".
- Check: right `gt`; wrong `lt`.
- Learn: "2 < 5. Multiply both sides by −2. Which sign belongs between −4 and −10?"
- Teach: "Tap one of the two boxes below."
- After (`gt`): "Right: −10 is farther left than −4, so −4 > −10. Multiplying by a negative turned the order around."
- After (`lt`): "−10 is left of −4 on the line, so −4 is the larger: −4 > −10. The sign had to turn around."
- Ask: "If 2 < 5, how do −2 · 2 and −2 · 5 compare?" / Answer: "−4 > −10: multiplying both sides by a negative number reverses the inequality."

**7 · `flip`** · reveal
- Source: the section's rules for inequalities (rules 1–4).
- Screen: the morph of `flip` (2 and 5 swing over 0 to −4 and −10); the TMT of `flip`; `CH10.card` "Rules for Inequalities".
- Learn: "Times a negative, the line flips over 0: the right one lands on the left. So a negative factor reverses the sign."
- Teach: "Watch the two points swap sides."
- Ask: "Which moves keep an inequality's direction, and which reverse it?" / Answer: "Adding or subtracting anything, and multiplying or dividing by a positive, keep it; multiplying or dividing by a negative reverses it, because it mirrors the line."

**8 · `linear-guess`** · guess
- Source: the worked example solving a linear inequality with a negative coefficient (numbers changed).
- Screen: `2x < 7x + 10`.
- Do: `W.options` (`tex: true`) `r` "$x > -2$", `w1` "$x < -2$", `w2` "$x > 2$".
- Check: right `r`; wrong `w1`.
- Learn: "Solve 2x < 7x + 10. Subtracting 7x leaves −5x < 10. What's the solution?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: dividing by −5 reverses the sign. Check x = 0: 0 < 10, true."
- After (`w1`): "Dividing by −5 reverses the sign: x > −2. Check x = 0: 0 < 10 is true, and 0 isn't below −2."
- After (`w2`): "10 ÷ (−5) is −2, not 2, and the sign reverses: x > −2."
- Ask: "Solve 2x < 7x + 10." / Answer: "x > −2: subtract 7x to get −5x < 10, then divide by −5 and reverse the inequality."

**9 · `linear`** · reveal
- Source: the same worked example.
- Screen: the TMT of `linear`; the line draws and (−2, ∞) grows blue with a hollow dot at −2.
- Learn: "Same steps as an equation, until we divide by −5. That flips < to >. The answer is every number above −2: (−2, ∞)."
- Teach: "Watch the sign turn around."
- Ask: "Why is the dot at −2 hollow?" / Answer: "x > −2 does not include −2 (at x = −2 both sides equal −4, and −4 < −4 is false), so the interval (−2, ∞) leaves that end out."

**10 · `between`** · reveal
- Source: the worked example solving a pair of simultaneous inequalities (numbers changed).
- Screen: the TMT of `between`; the line draws; [−1, 4) grows blue (solid at −1, hollow at 4).
- Learn: "Two inequalities at once: 1 ≤ 2x + 3 < 11. Do each step to all three parts: subtract 3, divide by 2. So [−1, 4)."
- Teach: "Watch each step reach all three parts."
- Ask: "Solve 1 ≤ 2x + 3 < 11." / Answer: "−1 ≤ x < 4, the interval [−1, 4): subtract 3 from all three parts, then divide all three by 2."

**11 · `signs`** · scene
- Source: the section's principle on the sign of a product or quotient.
- Screen: the two lines of `signs` with gray tallies under the negative factors; `CH10.card` "The sign of a product".
- Learn: "A product is positive when it has an even number of negative factors, and negative when it has an odd number."
- Teach: "Count the negative factors in each."
- Ask: "Why is (−3)(−2)(5) positive and (−3)(2)(5) negative?" / Answer: "Two negative factors make a positive; one makes a negative. Only the count of negative factors decides the sign."

**12 · `quad-setup`** · reveal
- Source: the worked example solving a quadratic inequality (numbers changed): moving everything to one side and factoring.
- Screen: the TMT of `quad-setup`; the line draws; dots at −2 (white) and 4 (lavender); gray dashed verticals cut the
  line into three pieces.
- Learn: "Get 0 on one side and factor: (x + 2)(x − 4) ≤ 0. Each factor is 0 at one point, −2 or 4. Those cut the line in three."
- Teach: "Watch the two zeros cut the line."
- Ask: "Why move everything to one side before factoring?" / Answer: "Then the question is about the sign of a product compared with 0, and a product's sign depends only on its factors' signs."

**13 · `quad-guess`** · guess
- Source: the same worked example.
- Screen: the cut line; `(x + 2)(x - 4) \le 0`.
- Do: `W.options` (`tex: true`) `r` "$[-2,\ 4]$", `w1` "$(-\infty,\ -2] \cup [4,\ \infty)$", `w2` "$(-\infty,\ 4]$".
- Check: right `r`; wrong `w1`.
- Learn: "Where is (x + 2)(x − 4) negative or 0?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: between −2 and 4 the factors have opposite signs, so the product is negative. Let's see why."
- After (`w1`): "Outside, both factors share a sign, so the product is positive. It's [−2, 4]. Let's test it."
- After (`w2`): "Far left, at x = −3, it's (−1)(−7) = 7, positive. It's [−2, 4]. Let's test it."
- The reveal: [−2, 4] grows blue above the line (solid ends).
- Ask: "Where is (x + 2)(x − 4) ≤ 0?" / Answer: "On [−2, 4]: there x + 2 ≥ 0 and x − 4 ≤ 0, so the product is negative or 0. Outside, both factors share a sign."

**14 · `test-point`** · explore
- Source: the same worked example (its test values).
- Screen: the cut line; the readout rows `x + 2`, `x - 4`, `(x + 2)(x - 4)`, each with its value at the point; the piece
  under the point lights; the gray counter "○ left of −2 ○ between ○ right of 4".
- Do: `CH10.handle` `t` (projected on y = 0, x ∈ [−5, 7], snap 0.5); `CH10.readout` rows `a`, `b`, `prod`.
- Done: a release inside each of the three pieces (a release exactly on −2 or 4 counts for none).
- Learn: "Drag the point into each piece of the line. Watch the signs of the two factors and of their product."
- Teach: "Drag the white dot along the line."
- After (done): "Inside a piece no factor changes sign, so one test value tells the sign of the whole piece."
- Ask: "Why is one test value enough for each piece?" / Answer: "A factor like x + 2 changes sign only at its zero, −2. Between zeros no factor changes sign, so the product's sign is the same all through a piece."

**15 · `sign-chart`** · reveal
- Source: the same worked example's sign table and sign diagram.
- Screen: the chart builds: test values −3, 0, 5 (gray) drop onto the pieces; row `x + 2` writes − + +, row `x - 4`
  writes − − +, the product row + − +; the "−" piece and the two zeros frame blue; `[-2,\ 4]` writes blue under the chart.
- Learn: "The sign chart: one row per factor, one test value per piece. The product is negative on (−2, 4); ≤ adds the ends: [−2, 4]."
- Teach: "Read the chart row by row."
- Ask: "How does the chart give the solution of (x + 2)(x − 4) ≤ 0?" / Answer: "Its last row shows the product's sign on each piece: negative only between −2 and 4. The zeros satisfy ≤ 0 too, so the solution is [−2, 4]."

**16 · `repeated-guess`** · guess
- Source: the worked example with a repeated factor (numbers changed).
- Screen: `x(x - 2)^2(x - 5) < 0`; the line with zeros 0, 2, 5.
- Do: `W.options` (`tex: true`) `r` "$(0,\ 2) \cup (2,\ 5)$", `w1` "$(0,\ 5)$", `w2` "$(0,\ 2) \cup (5,\ \infty)$".
- Check: right `r`; wrong `w1`.
- Learn: "Solve x(x − 2)²(x − 5) < 0. Careful with the squared factor."
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: (x − 2)² is never negative, so it doesn't change the sign, and at 2 the product is 0, not below 0."
- After (`w1`): "At x = 2 the product is 0, and 0 < 0 is false. So 2 is left out: (0, 2) ∪ (2, 5)."
- After (`w2`): "Signs don't always alternate: (x − 2)² stays positive, so at 3 it's (3)(1)(−2) = −6. It's (0, 2) ∪ (2, 5)."
- Ask: "Solve x(x − 2)²(x − 5) < 0." / Answer: "(0, 2) ∪ (2, 5): the product is negative from 0 to 5, except at 2, where the squared factor makes it 0."

**17 · `repeated`** · reveal
- Source: the same worked example's sign diagram.
- Screen: the chart builds (test values −1, 1, 3, 6): `x` − + + +, `(x - 2)^2` + + + + (lavender row), `x - 5` − − − +,
  product + − − +; the two "−" pieces frame blue; hollow dots at 0, 2 and 5; `(0,\ 2) \cup (2,\ 5)` writes blue.
- Learn: "A squared factor is never negative, so the sign doesn't change at 2. But the product is 0 there, so 2 stays out."
- Teach: "Find the row that never changes sign."
- Ask: "Why doesn't the sign change at 2, and why is 2 still excluded?" / Answer: "(x − 2)² is positive on both sides of 2, so the product keeps its sign. At x = 2 the product equals 0, which is not < 0."

**18 · `quotient-guess`** · guess
- Source: the worked example solving an inequality with a quotient (numbers changed).
- Screen: `\dfrac{3 + x}{3 - x} \ge 1`.
- Do: `W.options` (`tex: true`) `r` "$[0,\ 3)$", `w1` "$[0,\ \infty)$", `w2` "$[0,\ 3]$".
- Check: right `r`; wrong `w1`.
- Learn: "Solve (3 + x)/(3 − x) ≥ 1. Which is the solution?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: at 3 the fraction is undefined, and past 3 the bottom is negative, so the fraction is too."
- After (`w1`): "At x = 4 it's 7/(−1) = −7, not ≥ 1. Multiplying both sides by 3 − x fails: past 3 it's negative."
- After (`w2`): "At x = 3 the bottom is 0, so the fraction isn't defined there. 3 is left out: [0, 3)."
- Ask: "Solve (3 + x)/(3 − x) ≥ 1." / Answer: "[0, 3): rewritten as 2x/(3 − x) ≥ 0, it holds where top and bottom share a sign, from 0 up to (not including) 3."

**19 · `quotient`** · reveal
- Source: the same worked example and the section's warning against multiplying by an expression of unknown sign.
- Screen: the TMT of `quotient`; the chart builds (test values −1, 1, 4): `2x` − + +, `3 - x` + + −, quotient − + −;
  gray "undefined" at 3; [0, 3) blue (solid at 0, hollow at 3).
- Learn: "Don't multiply by 3 − x: its sign is unknown. Subtract 1 instead: 2x/(3 − x) ≥ 0. The chart gives [0, 3); 3 makes it undefined."
- Teach: "Read the chart, then check both ends."
- Ask: "Why not just multiply both sides by 3 − x?" / Answer: "3 − x is positive for x < 3 and negative for x > 3; we can't know whether to reverse the sign. Getting 0 on one side avoids the question."

**20 · `abs-guess`** · guess
- Source: the worked example solving an absolute value inequality, inside form (numbers changed).
- Screen: `|x - 4| < 3`; the line with 4 marked.
- Do: `W.options` (`tex: true`) `r` "$(1,\ 7)$", `w1` "$(-\infty,\ 7)$", `w2` "$(-3,\ 3)$".
- Check: right `r`; wrong `w1`.
- Learn: "|x − 4| is the distance from x to 4. Which numbers have |x − 4| < 3?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: within 3 of 4 means from 1 to 7, ends left out."
- After (`w1`): "That drops the bars. x = −10 is 14 away from 4, not within 3. Within 3 of 4 is (1, 7)."
- After (`w2`): "That's within 3 of 0. Here the center is 4: (1, 7)."
- Ask: "Solve |x − 4| < 3." / Answer: "(1, 7): the numbers less than 3 away from 4, that is −3 < x − 4 < 3, so 1 < x < 7."

**21 · `abs-distance`** · reveal
- Source: the same worked example (its distance picture) and the section's properties of absolute value inequalities.
- Screen: two gold braces "3" grow out from 4; (1, 7) blue with hollow ends; `-3 < x - 4 < 3` → `1 < x < 7` (TMT, one
  step, "+ 4" to all three parts); `CH10.card` "Absolute value inequalities".
- Learn: "Less than 3 from 4: one interval, 4 − 3 to 4 + 3. More than 3 from 4 would be two rays pointing away."
- Teach: "Read the card."
- Ask: "What do |x − a| < c and |x − a| > c mean on the line?" / Answer: "|x − a| < c: within c of a, the interval (a − c, a + c). |x − a| > c: farther than c from a, x < a − c or x > a + c."

**22 · `abs-outside`** · reveal
- Source: the worked example solving an absolute value inequality, outside form (numbers changed).
- Screen: the TMT of `abs-outside`; the line draws; the rays (−∞, −2] and [3, ∞) grow blue outward with solid ends.
- Learn: "|2x − 1| ≥ 5 means 2x − 1 is at least 5 from 0: 2x − 1 ≤ −5 or 2x − 1 ≥ 5. So x ≤ −2 or x ≥ 3."
- Teach: "Watch the bars split it in two."
- Ask: "Solve |2x − 1| ≥ 5." / Answer: "(−∞, −2] ∪ [3, ∞): 2x − 1 ≤ −5 gives x ≤ −2, and 2x − 1 ≥ 5 gives x ≥ 3."

**23 · `carnival`** · scene
- Source: the worked example comparing two carnival ticket plans (prices changed).
- Screen: the two tickets draw: Plan A "$6 to enter, $0.25 a ride" (white), Plan B "$2 to enter, $0.50 a ride"
  (lavender); under them `6 + 0.25x` and `2 + 0.50x` write, x = rides (gray).
- Learn: "A carnival sells two plans. Plan A: $6 to enter, $0.25 a ride. Plan B: $2 to enter, $0.50 a ride. With x rides:"
- Teach: "Compare the two tickets."
- Ask: "What does each plan cost for x rides?" / Answer: "Plan A costs 6 + 0.25x dollars and Plan B costs 2 + 0.50x dollars."

**24 · `carnival-guess`** · guess
- Source: the same worked example.
- Do: `W.options` `more16` "More than 16 rides", `fewer16` "Fewer than 16 rides", `more8` "More than 8 rides".
- Check: right `more16`; wrong `fewer16`.
- Learn: "For how many rides is Plan A cheaper?"
- Teach: "Tap one of the three boxes below."
- After (`more16`): "Right: A starts $4 higher but gains back $0.25 a ride. After 16 rides it has caught up."
- After (`fewer16`): "With few rides B is cheaper: its entry is $4 less. A wins only after 16 rides."
- After (`more8`): "At 8 rides A costs $8 and B $6. A saves $0.25 a ride, so it needs 16 rides to make up $4."
- Ask: "When is 6 + 0.25x < 2 + 0.50x?" / Answer: "When x > 16: Plan A costs $4 more to enter and $0.25 less per ride, so it is cheaper after 16 rides."

**25 · `carnival-solve`** · reveal
- Source: the same worked example.
- Screen: the TMT of `carnival-solve`; the rides line draws and (16, ∞) grows blue, hollow at 16; a gray note at 20:
  "A $11, B $12".
- Learn: "Solve it like an equation: 4 < 0.25x, so x > 16. At exactly 16 rides both cost $10, so Plan A wins from 17 rides on."
- Teach: "Watch each step, then find 16 on the line."
- Ask: "Why is 16 itself not included?" / Answer: "At 16 rides both plans cost $10; the question asks when A is less, so 16 is out. Rides are whole numbers: 17 or more."

**26 · `medicine`** · reveal
- Source: the worked example converting a storage range from Celsius to Fahrenheit (range changed).
- Screen: "Store between 10 °C and 25 °C" (gray); the TMT of `medicine`; the °F line draws; [50, 77] blue with solid
  ends and the gray °C tags over its ends.
- Learn: "Store at 10 °C to 25 °C. With C = 5/9(F − 32), do each step to all three parts: 50 °F to 77 °F."
- Teach: "Watch each step reach all three parts."
- Ask: "What Fahrenheit range matches 10 °C to 25 °C?" / Answer: "50 °F to 77 °F: multiply 10 ≤ 5/9(F − 32) ≤ 25 by 9/5 to get 18 ≤ F − 32 ≤ 45, then add 32."

**27 · `steps`** · scene
- Source: the section's guidelines for solving nonlinear inequalities.
- Screen: `x^2 \ge x + 12` writes; under it gray: "move, factor, cut, test, check the ends" as five small chips that
  light one by one.
- Learn: "Every nonlinear inequality runs the same way: 0 on one side, factor, cut the line at the zeros, test each piece, check the ends."
- Teach: "Read the five steps."
- Ask: "What are the steps for a nonlinear inequality?" / Answer: "Move everything to one side, factor, find the zeros, test one value in each piece, and check whether the ends belong."

**28 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example solving a quadratic inequality (expression changed).
- Screen: `x^2 \ge x + 12` large on the left; the answer box and keypad (interval kind, D1.8.3).
- Do: `AP.answer` with `kind` `'interval'`, `prompt` "Solve x² ≥ x + 12. Write the answer in interval notation.",
  `answer` `(-∞,-3]∪[4,∞)`; hints: `[4,∞)` → "x = −5 works too: 25 ≥ 7. Look at the left side of the line.";
  `[-3,4]` → "That's where (x + 3)(x − 4) is negative. ≥ asks where it's positive or 0."; `(-∞,-3)∪(4,∞)` → "Check the
  ends: at x = 4 both sides are 16, and ≥ allows equal."; fallback "Move everything to one side, factor, and test one
  number in each piece of the line."
- Check: right keys `(`, `−`, `∞`, `,`, `−`, `3`, `]`, `∪`, `[`, `4`, `,`, `∞`, `)`, `check`; wrong keys `[`, `4`, `,`,
  `∞`, `)`, `check`.
- Learn: "Your turn. Solve x² ≥ x + 12 and write the answer with intervals."
- Teach: "Type the answer, then press Check."
- Ask: "Solve x² ≥ x + 12." / Answer: "(−∞, −3] ∪ [4, ∞): x² − x − 12 = (x + 3)(x − 4) ≥ 0, which holds where both factors share a sign, ends included."

**29 · `your-turn-why`** · reveal
- Source: the same worked example (test values on every piece).
- Screen: the TMT of `your-turn-why`; the line with zeros −3 and 4; the test value −5 drops onto the left piece with
  the gray note "25 ≥ 7 ✓"; the chart builds (rows `x + 3` − + + and `x - 4` − − +, product + − +; test values −5, 0, 5); both rays blue.
- Learn: "[4, ∞) is tempting: big x make x² big. But very negative x do too: x = −5 gives 25 ≥ 7. Test every piece."
- Teach: "Watch the test value on the left piece."
- Ask: "Why isn't [4, ∞) the whole answer?" / Answer: "Squares of negative numbers are large too: (x + 3)(x − 4) is positive left of −3 as well, so (−∞, −3] belongs to the solution."

**30 · `resolve`** · reveal · HOOK RESOLVED (judges `fence-guess`)
- Source: the application about fencing a garden.
- Screen: the fence returns at x = 35 with "35 · 15 = 525 < 600" (gray); the TMT of `resolve` beside it; the fence's line
  draws under it and [20, 30] grows blue; the fence reshapes to 20, 25 and 30 with their areas (600, 625, 600) in gray;
  the `fence-guess` boxes return with the saved pick and "From 20 to 30 feet long" framed blue (✓ if picked).
- Learn: "x(50 − x) ≥ 600 becomes (x − 20)(x − 30) ≤ 0 (times −1 reversed it), so 20 ≤ x ≤ 30. At 35 feet it's too narrow."
- Teach: "Compare your guess with the blue answer."
- Ask: "Which lengths give at least 600 ft², and why not every length over 20?" / Answer: "20 ≤ x ≤ 30. The area x(50 − x) grows until x = 25 and then shrinks; at 35 ft it's 35 · 15 = 525 ft², too small."

**31 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Solve an inequality like an equation, but multiplying or dividing by a negative number reverses it." / "For products and quotients: get 0 on one side, factor, test one value in each piece the zeros make, then check the ends." / "|x − a| < c is one interval around a; |x − a| > c is two rays pointing away from it."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "A negative multiplier reverses an inequality; a sign chart solves products and quotients; absolute value inequalities are distances from a center."

**32 · `teaser`** · scene · TEASER
- Source: the next lesson's hook (1.9 `city`).
- Screen: a gray street grid draws (streets and avenues 1–11, one block apart); the café (a white cup) at 6th St & 6th Ave,
  Mia's home (white) at 2nd St & 3rd Ave and Leo's (lavender) at 10th St & 9th Ave; a white straight segment from Mia's
  home to the café with a gray "5 blocks"; a gray "?" beside the café. Box (−0.9, −1.1)–(12, 12), as 1.9 `city`.
- Learn: "Next: on a street grid, Mia lives 5 blocks from a café in a straight line. How many corners are exactly 5 blocks from it?"
- Teach: "Next: The Coordinate Plane"
- Ask: "What question does the next lesson start from?" / Answer: "How many street corners are exactly 5 blocks from the café in a straight line: corners become pairs of numbers, distances come from the Pythagorean Theorem, and the answer is a circle."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `fence-guess` | options (held) | `[data-opt="r"]` | `[data-opt="w1"]` |
| `flip-guess` | options | `[data-opt="gt"]` | `[data-opt="lt"]` |
| `linear-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `quad-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `test-point` | explore | `h.drag([0,0],[-4,0])`, `h.drag([-4,0],[1,0])`, `h.drag([1,0],[6,0])` | none |
| `repeated-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `quotient-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `abs-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `carnival-guess` | options | `[data-opt="more16"]` | `[data-opt="fewer16"]` |
| `your-turn` | answer (interval) | keys `( − ∞ , − 3 ] ∪ [ 4 , ∞ )`, then `check` | keys `[ 4 , ∞ )`, then `check` (then the right keys, as the pilot's wrong path does) |

**Teacher's guide.**
- Big idea (about 25 minutes): an inequality's solution is a set of numbers, usually intervals. Linear ones are solved
  like equations, except that multiplying or dividing by a negative number reverses the sign, because it mirrors the
  line. Products and quotients are solved by their signs: the zeros cut the line, and one test value per piece settles
  each piece. Absolute value inequalities are statements about distance.
- Concepts and how they're covered:
  - What a solution set is; an equation's point versus an inequality's ray: `table`, `ray`.
  - The rules; why a negative reverses the sign: `flip-guess`, `flip`.
  - Linear and double inequalities: `linear-guess`, `linear`, `between`.
  - Sign of a product; sign charts for quadratics, repeated factors and quotients: `signs`, `quad-setup`, `quad-guess`,
    `test-point`, `sign-chart`, `repeated-guess`, `repeated`, `quotient-guess`, `quotient`, `steps`, `your-turn`,
    `your-turn-why`.
  - Absolute value inequalities: `abs-guess`, `abs-distance`, `abs-outside`.
  - Modeling: `carnival`, `carnival-guess`, `carnival-solve`, `medicine`, and the fence `fence`, `fence-guess`, `resolve`.
- Examples: the 100 ft fence and 600 ft²; 3x + 5 ≤ 17; 2 < 5 times −2; 2x < 7x + 10; 1 ≤ 2x + 3 < 11; x² ≤ 2x + 8;
  x(x − 2)²(x − 5) < 0; (3 + x)/(3 − x) ≥ 1; |x − 4| < 3; |2x − 1| ≥ 5; the two carnival plans; 10 °C to 25 °C;
  x² ≥ x + 12.
- Where students go wrong:
  - Forgetting to reverse the sign when dividing by a negative (−5x < 10 → x < −2).
  - Solving a quadratic inequality like an equation and keeping only one piece ([4, ∞) for x² ≥ x + 12).
  - Multiplying both sides by an expression like 3 − x whose sign they don't know.
  - Treating a squared factor as if it changed sign, or including a zero of a strict inequality.
  - Including an end where the expression is undefined ([0, 3] instead of [0, 3)).
  - Dropping the absolute value bars (|x − 4| < 3 → x < 7).
- Background:
  - The other rules: if 0 < A < B then 1/A > 1/B (taking reciprocals of positives reverses); A < B and C < D give
    A + C < B + D; A < B and B < C give A < C. Example: 2 < 4 gives 1/2 > 1/4.
  - Do powers keep order? For positive numbers, a < b gives a² < b², but −3 < 2 while 9 > 4. Odd powers always keep
    order: a < b gives a³ < b³.
  - Distances: |x − 1| < |x − 5| says x is closer to 1 than to 5, so x < 3, the midpoint. (Our numbers.)
  - More applications for practice, with our numbers: a rental at $40 a day plus $0.20 a mile versus $60 a day flat is
    cheaper for fewer than 100 miles; a ball's height 96 + 16t − 16t² is at least 64 ft for 0 ≤ t ≤ 2.
  - Why the sign flips, algebraically: a < b means b − a > 0; multiplying by c < 0 makes c(b − a) < 0, that is
    cb < ca.
  - Harald Bohr was a Danish analyst (and an Olympic footballer); Hardy, Littlewood and Pólya later wrote a whole book
    called Inequalities.

**Summary** (`src/summary.js`).
- key: `c < 0:\quad a < b \iff ca > cb`, with the reversed `>` blue.
- keep: (1) "Solve like an equation, but multiplying or dividing by a negative number reverses the inequality." (2) "For a product or quotient: 0 on one side, factor, test one value in each piece the zeros make, check the ends." (3) "|x − a| < c is the interval (a − c, a + c); |x − a| > c is two rays away from a."
- hero: the sign chart of (x + 2)(x − 4): the line draws; the zeros drop; the two factor rows write their signs; the
  product row writes + − +; [−2, 4] grows blue (about 2.6 s).
- strip: none.
- parts: "How long a garden?" `fence`; "Solutions are intervals" `table` (still `ray`); "Reversing the sign"
  `flip-guess` (still `between`); "Sign charts" `signs` (still `sign-chart`); "Squares and fractions" `repeated-guess`
  (still `quotient`); "Absolute value" `abs-guess` (still `abs-outside`); "Modeling" `carnival` (still `medicine`); "Your
  turn" `your-turn` (still `your-turn-why`).
- guesses: `fence-guess` (see `resolve`), `flip-guess`, `linear-guess`, `quad-guess`, `repeated-guess`,
  `quotient-guess`, `abs-guess`, `carnival-guess`, `your-turn` (`opts: { right: '(−∞, −3] ∪ [4, ∞)', tried: 'another answer first' }`,
  see `your-turn-why`).


### 3.9 `ap-01-9-the-coordinate-plane-graphs-of-equations-circles`: The Coordinate Plane; Graphs of Equations; Circles

**Quote** (`quotes.json` key `ap-01-9-the-coordinate-plane-graphs-of-equations-circles`; Sophie Germain appears nowhere
else in either course):
- text: "Algebra is but written geometry and geometry is but figured algebra."
- who: "Sophie Germain (1776–1831)"
- source: "Pensées diverses, in Œuvres philosophiques de Sophie Germain, ed. Hippolyte Stupuy, Paris, 1879, p. 264 (French: « L'algèbre n'est qu'une géométrie écrite, la géométrie n'est qu'une algèbre figurée. »; English as in R. E. Moritz, Memorabilia Mathematica, 1914)"
- attributed: false
- ask: "What could it mean for geometry to be 'figured algebra'?"
- answer: "With coordinates, every point is a pair of numbers, so a shape is the set of pairs that make an equation true. The equation is the shape written; the shape is the equation drawn."

**From the course book.**
- The section's applications about a city whose streets and avenues form a grid, with two friends who meet at a coffee
  shop halfway between their homes, and its margin note about a city whose addresses are coordinates. Used as the HOOK in
  `city`, `corners-guess`, in `distance`, `midpoint-guess`, `midpoint`, `find-five` and `resolve`, with homes at 2nd St
  & 3rd Ave and 10th St & 9th Ave and the café at 6th & 6th. The hook's question is ours (D1.9.1): how many corners are
  exactly 5 blocks from the café in a straight line? (12.)
- The section's text on the coordinate plane: axes, origin, quadrants, a point's coordinates as its address. Used in
  `plane`, `address-guess` with (2, 3) and (−3, 2).
- The worked example describing regions given by conditions on x or y. Used in `regions` (x ≥ 2, y = −1) and
  `strip-guess` (|y| < 2).
- The section's derivation of the Distance Formula from a right triangle, and the worked example deciding which of two
  points is closer to a third. Used in `distance` (the café and Mia's home) and `closer-guess` with A(4, 3), P(−1, 1),
  Q(7, 8).
- The Midpoint Formula. Used in `midpoint-guess`, `midpoint` with the two homes.
- The section's statement of when a point lies on a graph (the fundamental principle), and the worked examples sketching
  graphs by plotting points. Used in `on-graph-guess` (y = x² − 3), `plot-line` (3x − y = 2) and `parabola` (y = x² − 3).
- The worked example finding intercepts. Used in `intercept-guess`, `intercepts` with y = x² − 3.
- The section's derivation of the equation of a circle from the Distance Formula, and the worked examples graphing a
  circle and finding an equation of a circle from a center and radius or from a diameter. Used in `circle` (center (6, 6),
  radius 5), `circle-guess`, `circle-graph` ((x − 3)² + (y + 2)² = 16) and `diameter` (P(1, 7), Q(5, −1)).
- The section's expansion of a circle's equation and the worked example identifying a circle by completing the square.
  Used in `expanded`, `complete-guess`, `complete` (x² + y² + 8x − 2y + 8 = 0), and the YOUR TURN
  (x² + y² + 4x − 10y = 7).
- The section's three symmetry tests and the worked examples using symmetry to sketch and testing an equation for
  symmetry. Used in `symmetry` (y = x² − 3), `sym-guess` (x = y² − 2) and `origin` (y = x³ − 4x).
- Left out (to the guide): the worked example showing a quadrilateral's diagonals bisect each other (a parallelogram);
  the graph of y = |x| by plotting points; graphing with a graphing calculator (y = 1/(1 + x²)); the satellite's orbit
  (an ellipse, Chapter 11); the walking distance along streets versus the straight-line distance beyond one note in
  `distance`; reflecting points in the axes as an exercise.

**Arc.**
- Hook: on a street grid, a café at 6th St & 6th Ave; Mia's home at 2nd & 3rd is exactly 5 blocks from it in a straight
  line. How many street corners are exactly 5 blocks from the café? (beats 2–3; held). Resolved in `resolve` (30): the
  corners on (x − 6)² + (y − 6)² = 25 are those whose across and up gaps square to 0 + 25, 25 + 0, 9 + 16 or 16 + 9:
  4 + 8 = 12.
- Confession: none (nothing is taken back; D1.9.2).
- Your turn (`your-turn`, 28): the radius of x² + y² + 4x − 10y = 7, typed as a number. Tempting wrong answer: √7, which
  forgets that completing the squares adds 4 and 25 to the left side, so they go on the right too: r² = 36, r = 6.
  Explained in `your-turn-why` (29).
- Takeaway (31); teaser (32): 1.10's hook, a pool filling steadily, 3 ft deep at 2 hours and 6 ft at 6 hours: how deep
  was it when the hose went on? (Next: Lines; D1.9.4.)

**Colors.**

| Quantity | Color |
| --- | --- |
| the café, Mia's home, the first point, every curve before its reveal, region boundaries and fills, results once settled | white |
| the second point: Leo's home, the point (−3, 2) of `address-guess`, Q in `closer-guess` and `diameter` | lavender |
| across: x-differences and the across leg of every distance triangle, the x-average of a midpoint, h in (x − h)², the x-intercepts' brace | gold |
| up: y-differences and the up leg, the y-average, k in (y − k)², the y-intercept's brace | pink |
| every exponent (the squares in the Distance Formula and the circle's equation, the 3 of x³) | violet (periwinkle) |
| revealed truths: a distance, a midpoint, a point on a graph, a curve or circle, a center and radius, intercepts, the symmetric half, the 12 corners | blue |
| the street grid and the plane's grid and numbers, test notes, mirror arrows, the dashed boundaries of `strip-guess`, struck options | gray |

The axes are drawn white by `AP.plane` (the kit's default). The radius r is white: it is a length in every direction,
neither across nor up. In `resolve` the gold and pink legs appear only on the corner being counted.
In `teaser` (no plane, nothing across on stage) gold carries the clock's time and pink the water's depth (up), as in
1.10, which they preview.

**World** (world units: city blocks, the same as plane units; y up).
- City (`city`, `corners-guess`, `find-five`, `circle`, `resolve`): streets x = 1…11 (vertical gray lines from y = 0.5
  to 11.5, 1 px, opacity 0.5), avenues y = 1…11 (horizontal, the same); street numbers gray under the grid at y = −0.1,
  avenue numbers gray left of it at x = 0.1; gray titles "Street" under the numbers and "Avenue" (turned) left of them.
  Under 700 px wide only odd numbers are written. Café at (6, 6): a white cup glyph (our sketch, 0.7 tall) and "café"
  in gray beside it. Mia's home at (2, 3) (white house glyph, 0.7 wide, "Mia" white); Leo's at (10, 9) (lavender, "Leo").
  Box (−0.9, −1.1)–(12, 12). On narrow stages the same box (it is square; the grid is about 27 px a block at 360 px).
- `plane`: the street grid and its numbers fade; `AP.plane` fades in with its axes on 0th Street and 0th Avenue (the
  grid's lower-left corner) while the camera widens from the city box to (−7, −6)–(7, 7); Mia's home stays as the point
  (2, 3) with gold dashed guide across from the y-axis and pink dashed guide up from the x-axis; gray Roman numerals
  I–IV at (4, 5), (−4, 5), (−4, −4), (4, −4).
- `address-guess`: the plane, box (−6, −5)–(6, 5); a lavender point at (−3, 2), unlabeled until the reveal.
- `regions`: box (−5, −4)–(5, 4). (a) the half-plane x ≥ 2: a white solid line x = 2 and a white fill (0.15) from it to
  the visible right edge (re-measured every frame, lesson-local); "x ≥ 2" at (3.5, 3). (b) the line y = −1, white, with
  "y = −1" at (−4.5, −0.5).
- `strip-guess`: the same box; at the reveal two dashed lines y = 2 and y = −2 (blue at the reveal, then white) and the
  band between them filled (blue 0.2, then white 0.15) across the visible width.
- `distance`: the plane, box (−1, −1)–(8.5, 7.5): Mia (2, 3), the café (6, 6); the across leg (2, 3)–(6, 3) gold
  labeled 4, the up leg (6, 3)–(6, 6) pink labeled 3, the straight segment white then blue labeled 5.
- `closer-guess`: box (−2.5, −0.5)–(9, 9.5): A(4, 3) white, P(−1, 1) white, Q(7, 8) lavender, named beside them. At the
  reveal each segment to A gets its legs (P: across 5, up 2; Q: across 3, up 5) and its length.
- `midpoint-guess`, `midpoint`: box (0, 0)–(12, 11), plane numbers on: Mia (2, 3), Leo (10, 9); at the reveal the midpoint
  (6, 6) blue, with gold ticks on the x-axis at 2, 6, 10 and pink ticks on the y-axis at 3, 6, 9.
- `on-graph-guess`, `parabola`, `intercept-guess`, `intercepts`, `symmetry`: box (−4, −4)–(4, 7); the curve
  `AP.curve(scene, FIG.sq, { params: { k: -3 } })` (lesson-local bases `FIG.sq = (x) => x * x` and
  `FIG.rt = (x) => Math.sqrt(x)`, as the pilot's `figures.js`).
- `plot-line`: box (−2.5, −6)–(4, 8); dots at (−1, −5), (0, −2), (1, 1), (2, 4), (3, 7); the line y = 3x − 2.
- `find-five`: the city; a `CH10.handle` `p` at (8, 7), `snap: 1`, `bounds: [1, 1, 11, 11]`; each corner found 5 away
  keeps a white dot (r 5).
- `circle`: the city; the circle center (6, 6), radius 5, lesson-local (`E.Arc([6, 6], 5, 0, 360)`, 2.5 px).
- `circle-guess`, `circle-graph`, `expanded`: box (−2.5, −7)–(8.5, 3): the circle center (3, −2), radius 4.
- `diameter`: box (−2.5, −2.5)–(8.5, 8.5): P(1, 7) white, Q(5, −1) lavender, center (3, 3), radius √20 ≈ 4.47.
- `complete-guess`: `AP.area` at (0, 0), x drawn as 5: `across` [{ `x`, 5 }, { `4`, 4 }], `up` [{ `x`, 5 }, { `4`, 4 }];
  tiles `x^2`, `4x`, `4x`, and the corner (1, 1) drawn dashed and empty (its label added at the reveal: `16`). Box
  (−2, −2)–(10.5, 10.5).
- `complete`: box (−8.5, −3)–(0.5, 5): the circle center (−4, 1), radius 3.
- `sym-guess`: box (−3, −4)–(8, 4): the points (−2, 0), (−1, 1), (2, 2), (7, 3) and the upper half
  `AP.curve(scene, FIG.rt, { params: { h: -2 } })` (y = √(x + 2)); at the reveal the lower half
  `AP.curve(scene, FIG.rt, { params: { h: -2, a: -1 } })` and the mirrored points (−1, −1), (2, −2), (7, −3).
- `origin`: box (−3.5, −6)–(3.5, 6): `AP.curve` of x³ − 4x (lesson-local base `FIG.cubic`); the points (1, −3) and
  (−1, 3), (2, 0) and (−2, 0).
- `your-turn-why`: box (−9, −2)–(5, 12): the circle center (−2, 5), radius 6.
- `teaser` (1.10 `pool`'s drawing, lesson-local; x in feet across, y in feet up): basin walls (0, 8)–(0, 0)–(16, 0)–(16, 8),
  white 2 px; water from y = 0 to the depth, white fill 0.15, its surface a white line; a hose (our sketch) over the left
  wall at (0.5, 8.6); a depth gauge on the right wall, gray ticks at y = 0…8 every 1 with gray numbers, the water level
  marked by a pink tick and a pink label ("3 ft", then "6 ft"); a gold clock readout `t = 2\ \text{h}` (`CH10.readout`,
  HUD). Box (−2, −1.5)–(20, 10); the same box upright (the readout sits above the pool).
- Every other beat has no world figure (`figure: null`).

**Habits.**
- (a) Need → idea → do. Distance: need (a straight-line distance across a grid) → idea (the across and up gaps are the legs
  of a right triangle) → do (`distance`, `closer-guess`). Circles: need (every corner exactly 5 from the café) → idea (a
  circle is all the points at one distance from its center; the Distance Formula squared is its equation) → do
  (`find-five`, `circle`, `resolve`). Hidden centers: need (the center of x² + y² + 8x − 2y + 8 = 0) → idea (complete each
  square, adding the same to both sides) → do (`complete`, `your-turn`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['Leo', lavender, 'city'…'corners-guess']` and
  `['Leo', lavender, 'midpoint-guess'…'midpoint']`; `['across', gold, 'distance'…'closer-guess']`,
  `['up', pink, same]`; `['(6, 6)', blue, 'midpoint']`; `['h', gold, 'circle'…'circle-graph']`, `['k', pink, same]`;
  `['16', blue, 'complete-guess']`; `['12', blue, 'resolve']`. At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines on screen):
  - `distance`: `d^2 = 4^2 + 3^2` (4 flies from the gold leg's label, 3 from the pink one, `extra`) → `d^2 = 25` →
    `d = 5` (blue; the 5 flies onto the segment). Then the card "Distance Formula".
  - `closer-guess` reveal: `d(P, A) = \sqrt{5^2 + 2^2} = \sqrt{29}` and `d(Q, A) = \sqrt{3^2 + 5^2} = \sqrt{34}` write one
    under the other (legs' numbers fly from the figure), then `\sqrt{29} < \sqrt{34}` (blue).
  - `midpoint`: `\left(\dfrac{2 + 10}{2},\ \dfrac{3 + 9}{2}\right)` (gold x's from the gold ticks, pink y's from the pink
    ticks) → `(6,\ 6)` (blue; flies onto the café).
  - `plot-line`: `3x - y = 2` → `-y = 2 - 3x` → `y = 3x - 2` (the minus on y reaches both terms).
  - `intercepts`: `0 = x^2 - 3` → `x^2 = 3` → `x = \pm\sqrt{3}` (blue); beside it `y = 0^2 - 3 = -3` (blue).
  - `circle`: `\sqrt{(x - 6)^2 + (y - 6)^2} = 5` → `(x - 6)^2 + (y - 6)^2 = 25` (the root's bar fades, the 5 squares)
    → general form `(x - h)^2 + (y - k)^2 = r^2` on the card.
  - `diameter`: `\left(\dfrac{1 + 5}{2},\ \dfrac{7 + (-1)}{2}\right) = (3,\ 3)` → `r^2 = (3 - 1)^2 + (3 - 7)^2 = 20` →
    `(x - 3)^2 + (y - 3)^2 = 20`.
  - `expanded`: `(x - 3)^2 + (y + 2)^2 = 16` → `x^2 - 6x + 9 + y^2 + 4y + 4 = 16` (each square opens, `key` on x² and y²)
    → `x^2 + y^2 - 6x + 4y - 3 = 0` (9, 4 and 16 merge into −3; the center's 3 and 2 vanish into −6x and 4y, flashing gold
    and pink).
  - `complete`: `x^2 + y^2 + 8x - 2y + 8 = 0` → `(x^2 + 8x) + (y^2 - 2y) = -8` → `(x^2 + 8x + 16) + (y^2 - 2y + 1) = -8 + 16 + 1`
    (16 and 1 fly in on both sides at once, blue then white) → `(x + 4)^2 + (y - 1)^2 = 9`. Gray note under the second
    line: "half of 8 is 4, squared 16; half of −2 is −1, squared 1".
  - `symmetry`: `y = (-x)^2 - 3` → `y = x^2 - 3` (the same equation: a gray "same" tag).
  - `sym-guess` reveal: `x = (-y)^2 - 2` → `x = y^2 - 2` (same).
  - `origin`: `-y = (-x)^3 - 4(-x)` → `-y = -x^3 + 4x` → `y = x^3 - 4x` (same).
  - `your-turn-why`: `x^2 + y^2 + 4x - 10y = 7` → `(x^2 + 4x + 4) + (y^2 - 10y + 25) = 7 + 4 + 25` →
    `(x + 2)^2 + (y - 5)^2 = 36` (36 blue; a gray "= 6²" tag).
  - `resolve`: `(x - 6)^2 + (y - 6)^2 = 25` stays; under it `0 + 25,\ 25 + 0,\ 9 + 16,\ 16 + 9` writes (gray), then
    `4 + 8 = 12` (blue).
- (d) Live and morphing figures:
  - `plane` (morph): the city's grid becomes the plane: the camera widens and the axes appear on the grid's edges, so the
    addresses become coordinates and the plane runs on into negative numbers.
  - `find-five` (live; claim: many corners are 5 from the café, not only the four straight along the streets): the learner
    drags a point from corner to corner; the gold across leg, pink up leg and white straight segment to the café follow;
    readout rows "across", "up", "distance" (√(a² + b²) and its decimal).
  - `circle` (morph): the circle draws through the corners the learner found.
  - `sym-guess` reveal and `origin` (morphs): the drawn half reflects across the x-axis; the cubic's right half turns
    180° about the origin onto its left half.

**Beats.**

**2 · `city`** · scene · HOOK
- Source: the applications about a city laid out on a grid and two friends meeting at a café halfway between their homes
  (places and numbers changed).
- Screen: the street grid draws; the café appears at 6th & 6th; Mia's and Leo's homes appear; a white straight segment
  from Mia's home to the café with a gray "5 blocks" label.
- Learn: "Streets and avenues form a grid one block apart. Mia lives at 2nd Street and 3rd Avenue, exactly 5 blocks from the café in a straight line."
- Teach: "Find Mia's home, Leo's home and the café."
- Ask: "Where are the café and the two homes?" / Answer: "The café is at 6th St & 6th Ave; Mia's home at 2nd St & 3rd Ave, 5 blocks from the café in a straight line; Leo's at 10th St & 9th Ave."

**3 · `corners-guess`** · guess · held
- Source: the same applications.
- Do: `W.options` `c4` "4 corners", `c8` "8 corners", `c12` "12 corners". Saved; judged in `resolve`.
- Learn: "How many street corners in the city are exactly 5 blocks from the café in a straight line?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll find a way to list them all, and check at the end."
- Ask: "How many corners are exactly 5 blocks from the café, measured in a straight line?" / Answer: "Held until the end: 12. Four lie straight along the streets; eight more lie 3 across and 4 up, or 4 across and 3 up, in each direction, like Mia's home."

**4 · `plane`** · reveal
- Source: the section's text on the coordinate plane and its note on addresses as coordinates.
- Screen: the morph of `plane`; Mia's home becomes the point (2, 3) with its gold and pink guides; "(2, 3)" writes beside
  it; the quadrant numerals fade in.
- Learn: "Number streets across and avenues up from 0: each corner gets an address (x, y). Run the lines on past 0: the coordinate plane."
- Teach: "Watch the city become the coordinate plane."
- Ask: "What do the two numbers of (2, 3) tell you?" / Answer: "x = 2 is how far across from the y-axis, y = 3 how far up from the x-axis. The axes split the plane into four quadrants, I to IV."

**5 · `address-guess`** · guess
- Source: the section's figure of labeled points (points changed).
- Screen: the plane with the lavender point at (−3, 2).
- Do: `W.options` (`tex: true`) `r` "$(-3,\ 2)$", `w1` "$(2,\ -3)$", `w2` "$(3,\ -2)$".
- Check: right `r`; wrong `w1`.
- Learn: "What are the coordinates of the lavender point?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: 3 to the left, so x = −3, then 2 up, so y = 2. It's in quadrant II."
- After (`w1`): "Across comes first: 3 left is x = −3. Then up 2 is y = 2. The point is (−3, 2)."
- After (`w2`): "Left of the y-axis is negative x and above the x-axis positive y: (−3, 2)."
- The reveal: gold dashed guide across to x = −3, pink up to y = 2, "(−3, 2)" in blue.
- Ask: "What are the coordinates of the point 3 left of the y-axis and 2 above the x-axis?" / Answer: "(−3, 2): x first, across (negative to the left), then y, up."

**6 · `regions`** · reveal
- Source: the worked example describing regions of the plane given by conditions (conditions changed).
- Screen: (a) the half-plane x ≥ 2 shades with its solid boundary; it fades; (b) the line y = −1 draws.
- Learn: "A condition picks out points. x ≥ 2 is everything on or right of the line x = 2. y = −1 is one horizontal line."
- Teach: "Watch each condition pick out its points."
- Ask: "What sets do x ≥ 2 and y = −1 describe?" / Answer: "x ≥ 2: the half-plane on and to the right of the vertical line x = 2. y = −1: the horizontal line one unit below the x-axis."

**7 · `strip-guess`** · guess
- Source: the same worked example (the absolute value condition; numbers changed).
- Screen: `\lvert y \rvert < 2` writes; the empty plane.
- Do: `W.options` `r` "The band between y = −2 and y = 2", `w1` "The band between x = −2 and x = 2", `w2` "Everything above y = 2".
- Check: right `r`; wrong `w1`.
- Learn: "A condition can use absolute value too. Which region of the plane is |y| < 2?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: |y| < 2 means −2 < y < 2, so every point whose height is between −2 and 2. The dashed edges are left out."
- After (`w1`): "That limits x. This limits y, the height: a horizontal band from y = −2 up to y = 2."
- After (`w2`): "|y| < 2 keeps y within 2 of 0, above and below: the band from y = −2 to y = 2."
- The reveal: the band and its dashed edges, blue, then white.
- Ask: "Which points satisfy |y| < 2?" / Answer: "All points with −2 < y < 2: the horizontal band between the lines y = −2 and y = 2, not including those lines (drawn dashed)."

**8 · `distance`** · reveal
- Source: the section's derivation of the Distance Formula from a right triangle (the hook's points).
- Screen: the plane with Mia (2, 3) and the café (6, 6); the gold across leg (4) and pink up leg (3) draw; the TMT of
  `distance`; the segment turns blue with 5; a gray note "on the streets: 4 + 3 = 7 blocks"; `CH10.card` "Distance Formula".
- Learn: "Across 4, up 3: a right triangle. So the straight distance is √(4² + 3²) = 5. That's why Mia is 5 blocks away."
- Teach: "Watch the two legs, then the straight line."
- Ask: "How far is (2, 3) from (6, 6)?" / Answer: "5: the across gap is 6 − 2 = 4 and the up gap 6 − 3 = 3, so by the Pythagorean Theorem d = √(4² + 3²) = √25 = 5."

**9 · `closer-guess`** · guess
- Source: the worked example deciding which of two points is closer to a third (points changed).
- Screen: A(4, 3), P(−1, 1), Q(7, 8) on the plane, no legs drawn.
- Do: `W.options` `P` "P is closer", `Q` "Q is closer", `same` "They're equally far".
- Check: right `P`; wrong `same`.
- Learn: "Which point is closer to A(4, 3): P(−1, 1) or Q(7, 8)?"
- Teach: "Tap one of the three boxes below."
- After (`P`): "Right: P is √(5² + 2²) = √29 away, Q is √(3² + 5²) = √34. √29 is smaller."
- After (`Q`): "Q is 3 across and 5 up: √34. P is 5 across and 2 up: √29, smaller. P is closer."
- After (`same`): "Both have a 5 in them, but the other legs differ: √(25 + 4) = √29 and √(9 + 25) = √34. P is closer."
- The reveal: the legs and the TMT lines of `closer-guess`; P's segment blue.
- Ask: "Is P(−1, 1) or Q(7, 8) closer to A(4, 3)?" / Answer: "P: d(P, A) = √(5² + 2²) = √29 ≈ 5.39 and d(Q, A) = √(3² + 5²) = √34 ≈ 5.83."

**10 · `midpoint-guess`** · guess
- Source: the application about two friends meeting halfway, and the Midpoint Formula (points changed).
- Screen: Mia (2, 3) and Leo (10, 9) on the plane; the segment between them.
- Do: `W.options` (`tex: true`) `r` "$(6,\ 6)$", `w1` "$(4,\ 3)$", `w2` "$(8,\ 6)$".
- Check: right `r`; wrong `w1`.
- Learn: "Mia lives at (2, 3) and Leo at (10, 9). Which point is exactly halfway between them?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: halfway across from 2 to 10 is 6, halfway up from 3 to 9 is 6. The café!"
- After (`w1`): "(4, 3) is half the gaps, measured from 0. Start at Mia: 2 + 4 = 6 across, 3 + 3 = 6 up: (6, 6)."
- After (`w2`): "(8, 6) are the whole gaps. Halfway is the average: ((2 + 10)/2, (3 + 9)/2) = (6, 6)."
- Ask: "What is the midpoint of (2, 3) and (10, 9)?" / Answer: "(6, 6): average the x's, (2 + 10)/2 = 6, and the y's, (3 + 9)/2 = 6."

**11 · `midpoint`** · reveal
- Source: the Midpoint Formula and the application about meeting halfway.
- Screen: the gold ticks at 2, 6, 10 on the x-axis and pink ticks at 3, 6, 9 on the y-axis; the TMT of `midpoint`; the
  blue (6, 6) lands on the café; `CH10.card` "Midpoint Formula".
- Learn: "The midpoint averages the x's and averages the y's. Here it's (6, 6): the café is halfway between Mia and Leo."
- Teach: "Read the card."
- Ask: "Why does averaging give the halfway point?" / Answer: "Halfway across is the average of the two x's and halfway up the average of the two y's; that point is equally far from both ends along the segment."

**12 · `on-graph-guess`** · guess
- Source: the section's statement of when a point lies on the graph of an equation (equation changed).
- Screen: the empty plane (box of `parabola`); `y = x^2 - 3` top left.
- Do: `W.options` (`tex: true`) `r` "$(2,\ 1)$", `w1` "$(1,\ 2)$", `w2` "$(-2,\ -7)$".
- Check: right `r`; wrong `w1`.
- Learn: "A point is on the graph of y = x² − 3 when its numbers make the equation true. Which point is on it?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: x = 2 gives 2² − 3 = 1, and y is 1. True, so (2, 1) is on the graph."
- After (`w1`): "x = 1 gives 1² − 3 = −2, not 2. The x comes first: (2, 1) works, since 2² − 3 = 1."
- After (`w2`): "(−2)² is +4, so x = −2 gives 4 − 3 = 1, not −7. (2, 1) is on it (and so is (−2, 1))."
- The reveal: (2, 1) appears blue on the plane; the other two gray.
- Ask: "Which of (2, 1), (1, 2), (−2, −7) satisfies y = x² − 3?" / Answer: "(2, 1), because 1 = 2² − 3. The graph of an equation is the set of all points whose coordinates make it true."

**13 · `plot-line`** · reveal
- Source: the worked example sketching a graph by plotting points (equation changed).
- Screen: the TMT of `plot-line` (solve for y); `CH14.table` (right, wide stages; sideways array on narrow stages, as in
  1.8 `table`) fills x = −1…3 with y = −5, −2, 1, 4, 7; each point drops onto the plane as its row arrives; then a line
  draws through them.
- Learn: "To graph 3x − y = 2, solve for y and make a table: y = 3x − 2. The points fall on a line, so join them."
- Teach: "Watch each row become a point."
- Ask: "How do you sketch the graph of 3x − y = 2?" / Answer: "Solve for y = 3x − 2, compute points such as (−1, −5), (0, −2), (1, 1), (2, 4), (3, 7), plot them and join them; they lie on a line."

**14 · `parabola`** · reveal
- Source: the worked example sketching a parabola by plotting points (equation changed).
- Screen: the table for y = x² − 3 (x = −3…3: 6, 1, −2, −3, −2, 1, 6); the seven points drop; the smooth curve draws
  through them (white).
- Learn: "Plot points for y = x² − 3 and join them smoothly: a U-shaped curve called a parabola, lowest at (0, −3)."
- Teach: "Watch the points, then the curve."
- Ask: "What does the graph of y = x² − 3 look like?" / Answer: "A parabola opening up with its lowest point (0, −3), through (±1, −2), (±2, 1) and (±3, 6)."

**15 · `intercept-guess`** · guess
- Source: the worked example finding intercepts (equation changed).
- Screen: the parabola; the x-axis flashes.
- Do: `W.options` (`tex: true`) `r` "$x = \sqrt{3}$ and $x = -\sqrt{3}$", `w1` "$x = 3$ and $x = -3$", `w2` "$x = -3$ only".
- Check: right `r`; wrong `w1`.
- Learn: "Where does y = x² − 3 cross the x-axis?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: on the x-axis y = 0, so x² = 3 and x = ±√3, about ±1.73."
- After (`w1`): "3² − 3 is 6, not 0. On the x-axis y = 0: x² = 3, so x = ±√3."
- After (`w2`): "−3 is where it crosses the y-axis (y at x = 0). The x-axis needs y = 0: x = ±√3."
- Ask: "What are the x-intercepts of y = x² − 3?" / Answer: "±√3 ≈ ±1.73: set y = 0, so x² − 3 = 0 and x² = 3."

**16 · `intercepts`** · reveal
- Source: the same worked example and the section's definition of intercepts.
- Screen: the TMT of `intercepts`; blue dots at (±√3, 0) with a gold tag "x-intercepts" and at (0, −3) with a pink tag
  "y-intercept"; `CH10.card` "Intercepts".
- Learn: "x-intercepts: set y = 0 and solve, here ±√3. The y-intercept: set x = 0, here −3."
- Teach: "Read the card."
- Ask: "How do you find a graph's intercepts?" / Answer: "Set y = 0 and solve for x to get the x-intercepts; set x = 0 and solve for y to get the y-intercepts. For y = x² − 3 they are ±√3 and −3."

**17 · `find-five`** · explore
- Source: the hook's application (the café and Mia's home), with the Distance Formula.
- Screen: the city returns with the café; the handle at (8, 7) with its gold and pink legs and white segment to the café;
  `CH10.readout` rows; the gray counter "corners 5 away: ○ ○ ○".
- Do: `CH10.handle` `p` (snap 1, bounds [1, 1, 11, 11]); `CH10.readout` rows `across` (|x − 6|, gold), `up` (|y − 6|,
  pink), `dist` ("√(a² + b²)" with its value: an integer when exact, else "√n ≈ d.dd").
- Done: releases at three different corners whose distance is exactly 5 (each keeps a white dot).
- Learn: "Drag the point from corner to corner. Find three corners exactly 5 blocks from the café in a straight line."
- Teach: "Drag the white dot to a street corner."
- After (done): "Five blocks straight along a street works, and so does 3 across with 4 up, like Mia's home. Every one is 5 away."
- Ask: "Which corners are exactly 5 blocks from the café?" / Answer: "Those whose across and up gaps a and b have a² + b² = 25: 5 and 0, or 3 and 4, in any direction, such as (11, 6), (9, 10) and (2, 3)."

**18 · `circle`** · reveal
- Source: the section's derivation of the equation of a circle.
- Screen: the circle (center (6, 6), radius 5) draws blue through the found corners, then turns white; the TMT of
  `circle`, with 6 and 6 gold and pink; `CH10.card` "Equation of a Circle".
- Learn: "All points 5 from the café form a circle. Squaring the Distance Formula gives its equation: (x − 6)² + (y − 6)² = 25."
- Teach: "Watch the circle pass through your corners."
- Ask: "Why is (x − h)² + (y − k)² = r² the equation of a circle?" / Answer: "A point (x, y) is on the circle when its distance to the center (h, k) is r: √((x − h)² + (y − k)²) = r. Squaring both sides gives the equation."

**19 · `circle-guess`** · guess
- Source: the worked example graphing a circle from its equation (equation changed).
- Screen: `(x - 3)^2 + (y + 2)^2 = 16`.
- Do: `W.options` (`tex: true`) `r` "center $(3,\ -2)$, radius $4$", `w1` "center $(-3,\ 2)$, radius $4$", `w2` "center $(3,\ -2)$, radius $16$".
- Check: right `r`; wrong `w1`.
- Learn: "What are the center and radius of (x − 3)² + (y + 2)² = 16?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: y + 2 is y − (−2), so k = −2. And r² = 16, so r = 4."
- After (`w1`): "The form has minus signs: x − 3 means h = 3, and y + 2 = y − (−2) means k = −2. Center (3, −2)."
- After (`w2`): "16 is r², the radius squared. The radius is √16 = 4."
- Ask: "Find the center and radius of (x − 3)² + (y + 2)² = 16." / Answer: "Center (3, −2), radius 4: compare with (x − h)² + (y − k)² = r², where y + 2 = y − (−2) and 16 = 4²."

**20 · `circle-graph`** · reveal
- Source: the same worked example.
- Screen: the plane; the center (3, −2) blue with a gold arrow from the y-axis across 3 and a pink arrow down 2; four
  white radii of 4 to (7, −2), (−1, −2), (3, 2), (3, −6); the circle draws blue, then white.
- Learn: "Center (3, −2), radius 4: go 4 left, right, up and down from the center, then draw the circle through those four points."
- Teach: "Watch the center, then the four radii."
- Ask: "How do you graph (x − 3)² + (y + 2)² = 16?" / Answer: "Plot the center (3, −2), mark the points 4 away in four directions ((7, −2), (−1, −2), (3, 2), (3, −6)), and draw the circle through them."

**21 · `diameter`** · reveal
- Source: the worked example finding a circle's equation from the ends of a diameter (points changed).
- Screen: P(1, 7) and Q(5, −1) with the segment between them; the TMT of `diameter`; the center (3, 3) appears blue at
  the segment's middle; the radius to P with gold leg 2 and pink leg 4; the circle draws.
- Learn: "P(1, 7) and Q(5, −1) end a diameter. The center is their midpoint (3, 3); r² = 2² + 4² = 20. So (x − 3)² + (y − 3)² = 20."
- Teach: "Find the center first, then the radius."
- Ask: "Find the circle with diameter from (1, 7) to (5, −1)." / Answer: "(x − 3)² + (y − 3)² = 20: the center is the midpoint (3, 3), and r² is the squared distance to an end, 2² + 4² = 20 (r = √20 ≈ 4.47)."

**22 · `expanded`** · reveal
- Source: the section's expansion of a circle's equation (equation changed).
- Screen: the circle of `circle-graph` stays; the TMT of `expanded`.
- Learn: "Multiply out the squares and gather everything on one side: x² + y² − 6x + 4y − 3 = 0. Same circle, but the center is hidden."
- Teach: "Watch the center's numbers disappear."
- Ask: "What happens to (x − 3)² + (y + 2)² = 16 when expanded?" / Answer: "It becomes x² + y² − 6x + 4y − 3 = 0. It's the same circle, but the center (3, −2) and radius 4 no longer show."

**23 · `complete-guess`** · guess
- Source: the worked example identifying a circle by completing the square (the square for x).
- Screen: the `AP.area` picture: an x² square, two 4x strips, an empty dashed corner; `x^2 + 8x + \square` above.
- Do: `W.options` `16` "16", `64` "64", `4` "4".
- Check: right `16`; wrong `64`.
- Learn: "What number completes x² + 8x to a perfect square? The picture has a corner missing."
- Teach: "Tap one of the three boxes below."
- After (`16`): "Right: the 8x splits into two 4x strips, and the missing corner is 4 by 4 = 16. (x + 4)² = x² + 8x + 16."
- After (`64`): "64 is 8², but each strip is only 4 wide: the corner is 4 · 4 = 16. Half of 8, squared."
- After (`4`): "4 is the corner's side, half of 8. Its area is 4² = 16."
- The reveal: the corner fills blue with `16`; the square's sides read x + 4 (gold across, pink up).
- Ask: "What completes x² + 8x to a perfect square?" / Answer: "16 = (8/2)², since x² + 8x + 16 = (x + 4)²: half the coefficient of x, squared."

**24 · `complete`** · reveal
- Source: the same worked example (equation changed).
- Screen: the TMT of `complete` (the area picture fades); the circle (center (−4, 1), radius 3) draws on the plane.
- Learn: "Group the x's and y's, complete both squares, and add the same numbers to the right: (x + 4)² + (y − 1)² = 9. Center (−4, 1), radius 3."
- Teach: "Watch 16 and 1 land on both sides."
- Ask: "Find the center and radius of x² + y² + 8x − 2y + 8 = 0." / Answer: "Center (−4, 1), radius 3: (x² + 8x + 16) + (y² − 2y + 1) = −8 + 16 + 1 gives (x + 4)² + (y − 1)² = 9."

**25 · `symmetry`** · reveal
- Source: the section's text on symmetry and its three tests.
- Screen: the parabola y = x² − 3 returns; the pairs (2, 1)/(−2, 1) and (1, −2)/(−1, −2) light with gray mirror arrows
  across the y-axis; the TMT of `symmetry`; `CH10.card` "Symmetry".
- Learn: "Swap x for −x in y = x² − 3 and nothing changes. So (−x, y) is on the graph whenever (x, y) is: a mirror image in the y-axis."
- Teach: "Read the card."
- Ask: "How can you tell a graph is symmetric about the y-axis without drawing it?" / Answer: "Replace x by −x: if the equation stays the same, then (−x, y) is on the graph whenever (x, y) is, so the y-axis is a mirror."

**26 · `sym-guess`** · guess
- Source: the worked example using symmetry to sketch a graph (equation changed).
- Screen: `x = y^2 - 2`; the points for y = 0, 1, 2, 3 ((−2, 0), (−1, 1), (2, 2), (7, 3)) and the upper half of the curve.
- Do: `W.options` `xaxis` "The x-axis", `yaxis` "The y-axis", `origin` "The origin".
- Check: right `xaxis`; wrong `yaxis`.
- Learn: "Here is x = y² − 2 for y ≥ 0. Its graph is symmetric about what? Try replacing x or y by its opposite."
- Teach: "Tap one of the three boxes below."
- After (`xaxis`): "Right: (−y)² = y², so the equation stays the same with −y. The lower half mirrors the upper one."
- After (`yaxis`): "Replacing x by −x gives −x = y² − 2, a new equation. Replacing y by −y changes nothing: the x-axis."
- After (`origin`): "With both swapped, −x = y² − 2 is a new equation. Only y → −y keeps it: the x-axis."
- The reveal: the TMT `sym-guess` line; the points and the upper half reflect down (lower half blue, then white).
- Ask: "Test x = y² − 2 for symmetry." / Answer: "It is symmetric about the x-axis: replacing y by −y gives x = (−y)² − 2 = y² − 2, the same. Replacing x by −x does not, so not about the y-axis or the origin."

**27 · `origin`** · reveal
- Source: the worked example testing an equation for symmetry about the origin (equation changed).
- Screen: y = x³ − 4x draws (right half first); the points (1, −3) and (−1, 3) light; the right half turns 180° about the
  origin onto the left half; the TMT of `origin`.
- Learn: "Swap both: −y = (−x)³ − 4(−x) simplifies back to y = x³ − 4x. So a half turn about the origin leaves the graph the same."
- Teach: "Watch the half turn about the origin."
- Ask: "Why is y = x³ − 4x symmetric about the origin?" / Answer: "Replacing x by −x and y by −y gives −y = −x³ + 4x, which is y = x³ − 4x again; so (−x, −y) is on the graph whenever (x, y) is, as (1, −3) and (−1, 3) are."

**28 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example identifying a circle by completing the square (equation changed).
- Screen: `x^2 + y^2 + 4x - 10y = 7` large on the left; the answer box and keypad.
- Do: `AP.answer` with `prompt` "x² + y² + 4x − 10y = 7 is a circle. What is its radius?", `answer` `6`, `vars` `[]`,
  `form` `['exact']`, `keys` `{ drop: ['x', 'π', '±', '^'] }`; hints: `√7` → "7 isn't r² yet: completing the squares adds
  4 and 25 on the left, so add them on the right too."; `36` → "That's r². The radius is its square root."; `√11` →
  "Close: you added 4 to the right side. The y-square adds 25 too."; fallback "Complete the square for x and for y, adding
  the same numbers to both sides. Then r² is the right side."
- Check: right keys `6`, `check`; wrong keys `√`, `7`, `)`, `check` (then the right keys).
- Learn: "Your turn. Complete the squares to find the radius of this circle."
- Teach: "Type the answer, then press Check."
- Ask: "What is the radius of x² + y² + 4x − 10y = 7?" / Answer: "6: (x² + 4x + 4) + (y² − 10y + 25) = 7 + 4 + 25 gives (x + 2)² + (y − 5)² = 36, so the center is (−2, 5) and r = √36 = 6."

**29 · `your-turn-why`** · reveal
- Source: the same worked example (adding the same numbers to both sides).
- Screen: the TMT of `your-turn-why`; 4 and 25 fly onto both sides at once; the circle with center (−2, 5) and radius 6
  draws blue on the plane; beside it, gray, a dashed circle of radius √7 ≈ 2.65 about the same center, labeled "√7: too
  small".
- Learn: "√7 is tempting: 7 sits where r² goes. But completing the squares added 4 and 25 on the left, so the right is 36: r = 6."
- Teach: "Watch 4 and 25 land on both sides."
- Ask: "Why isn't the radius √7?" / Answer: "Before completing the squares, 7 is not r². Adding 4 and 25 to make (x + 2)² and (y − 5)² must be done on both sides, so r² = 7 + 4 + 25 = 36 and r = 6."

**30 · `resolve`** · reveal · HOOK RESOLVED (judges `corners-guess`)
- Source: the hook's application, with the equation of a circle.
- Screen: the city with the circle (x − 6)² + (y − 6)² = 25 through the café's neighborhood; the four corners straight
  along the streets light first, then the eight 3-and-4 corners, each with its gold and pink legs for a moment; the TMT of
  `resolve`; the `corners-guess` boxes return with the saved pick and "12 corners" framed blue (✓ if picked).
- Learn: "A corner is on the circle when its gaps square to 25: 0 and 25 give 4 corners; 9 and 16 give 8 more. 12 in all."
- Teach: "Compare your guess with the blue answer."
- Ask: "Which corners are exactly 5 blocks from the café, and how many are there?" / Answer: "12: (11, 6), (1, 6), (6, 11), (6, 1), and (6 ± 3, 6 ± 4), (6 ± 4, 6 ± 3): the whole-number points on (x − 6)² + (y − 6)² = 25, Mia's (2, 3) among them."

**31 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Points are pairs (x, y). Distance: √((x₂ − x₁)² + (y₂ − y₁)²). Midpoint: the average of the x's and of the y's." / "A graph is every point that makes its equation true. Intercepts: set y = 0 for x, x = 0 for y. Symmetry: swap signs and compare." / "A circle is every point at distance r from (h, k): (x − h)² + (y − k)² = r². Complete the squares to find a hidden center."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "Distance and midpoint from coordinates; a graph as the set of points satisfying an equation, with intercepts and symmetry; the circle's equation from the Distance Formula, found by completing squares."

**32 · `teaser`** · scene · TEASER
- Source: the next section's application about a pool filled by a hose (1.10's hook, `pool`; D1.9.4).
- Screen: the pool of *World* draws at 3 ft with the clock at 2 h; the clock runs to 6 h as the water rises steadily to
  6 ft; a gray "t = 0: ?" appears under the gauge.
- Learn: "Next: a pool fills at a steady rate, 3 feet deep 2 hours after the hose went on and 6 feet at 6 hours. How deep was it at the start?"
- Teach: "Next: Lines"
- Ask: "What question does the next lesson start from?" / Answer: "How deep the pool was when the hose was turned on: a steady rate draws a straight line through the two readings, and the next lesson reads a line from two of its points."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `corners-guess` | options (held) | `[data-opt="c12"]` | `[data-opt="c4"]` |
| `address-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `strip-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `closer-guess` | options | `[data-opt="P"]` | `[data-opt="same"]` |
| `midpoint-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `on-graph-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `intercept-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `find-five` | explore | `h.drag([8,7],[11,6])`, `h.drag([11,6],[6,11])`, `h.drag([6,11],[9,10])` | none |
| `circle-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `complete-guess` | options | `[data-opt="16"]` | `[data-opt="64"]` |
| `sym-guess` | options | `[data-opt="xaxis"]` | `[data-opt="yaxis"]` |
| `your-turn` | answer | keys `6`, then `check` | keys `√ 7 )`, then `check` (then the right keys, as the pilot's wrong path does) |

**Teacher's guide.**
- Big idea (about 25 minutes): coordinates turn points into pairs of numbers, so geometry becomes algebra. Distance is the
  Pythagorean Theorem on the across and up gaps; the midpoint averages coordinates; a graph is every point that makes an
  equation true; and a circle, all points at one distance from a center, has the equation (x − h)² + (y − k)² = r²,
  which completing the square recovers from its expanded form.
- Concepts and how they're covered:
  - The coordinate plane, quadrants and regions: `plane`, `address-guess`, `regions`, `strip-guess`.
  - Distance and midpoint: `distance`, `closer-guess`, `midpoint-guess`, `midpoint`.
  - Graphs of equations, plotting points, intercepts: `on-graph-guess`, `plot-line`, `parabola`, `intercept-guess`,
    `intercepts`.
  - Circles: standard form, graphing, from a diameter, expanded form, completing the square: `find-five`, `circle`,
    `circle-guess`, `circle-graph`, `diameter`, `expanded`, `complete-guess`, `complete`, `your-turn`, `your-turn-why`.
  - Symmetry: `symmetry`, `sym-guess`, `origin`.
  - The street grid and the café: `city`, `corners-guess`, `find-five`, `resolve`.
- Examples: the café at (6, 6), Mia at (2, 3) and Leo at (10, 9); (−3, 2); x ≥ 2, y = −1, |y| < 2; A(4, 3), P(−1, 1),
  Q(7, 8); y = x² − 3; 3x − y = 2; (x − 6)² + (y − 6)² = 25; (x − 3)² + (y + 2)² = 16; the diameter from (1, 7) to
  (5, −1); x² + y² + 8x − 2y + 8 = 0; x = y² − 2; y = x³ − 4x; x² + y² + 4x − 10y = 7.
- Where students go wrong:
  - Swapping coordinates: (2, −3) for (−3, 2).
  - Adding the gaps instead of using the Distance Formula (3 + 4 = 7 instead of 5): that's walking distance on the
    streets, not the straight line.
  - Midpoint as half the differences ((4, 3)) instead of the averages.
  - Reading the center's signs off the equation: (x − 3)² + (y + 2)² has center (3, −2), not (−3, 2).
  - Taking r² for r; forgetting to add the completed squares' numbers to the other side.
  - (−2)² written as −4 when testing a point.
- Background:
  - A parallelogram test: the quadrilateral with vertices (0, 1), (3, 2), (5, 6), (2, 5) has diagonals with the same
    midpoint, (2.5, 3.5), so they bisect each other and it is a parallelogram. (Our numbers.)
  - y = |x| plotted from a table: a V with its corner at (0, 0), symmetric about the y-axis.
  - A graphing calculator plots points just as we do, only more of them: y = 1/(1 + x²) is a bump of height 1 at x = 0,
    symmetric about the y-axis.
  - Walking distance on a grid (the "taxicab" distance) is |x₂ − x₁| + |y₂ − y₁|: Mia walks 4 + 3 = 7 blocks to the café.
    Its "circles" are squares turned 45°.
  - When is x² + y² + ax + by + c = 0 a circle? After completing the squares the right side is a²/4 + b²/4 − c: a
    circle if it is positive, a single point if 0, nothing if negative. E.g. x² + y² − 2x + 5 = 0 gives (x − 1)² + y² = −4:
    no points.
  - Descartes and Fermat both found coordinate geometry in the 1630s; Sophie Germain, quoted at the start, taught herself
    mathematics and won the Paris Academy's prize in 1816 for her work on vibrating plates.

**Summary** (`src/summary.js`).
- key: `(x - h)^2 + (y - k)^2 = r^2`, with h gold and k pink.
- keep: (1) "The distance between two points is √(across² + up²); the midpoint averages the x's and the y's." (2) "A graph is every point whose coordinates make the equation true; set y = 0 or x = 0 for the intercepts." (3) "A circle with center (h, k) and radius r is (x − h)² + (y − k)² = r²; complete the squares to find a hidden center."
- hero: the city: the grid draws; the café appears; the twelve corners 5 away light one by one; the circle draws through
  them (about 2.6 s).
- strip: none.
- parts: "Corners 5 blocks away" `city`; "Coordinates" `plane` (still `strip-guess`); "Distance and midpoint" `distance`
  (still `midpoint`); "Graphs of equations" `on-graph-guess` (still `intercepts`); "Circles" `find-five` (still
  `diameter`); "Hidden centers" `expanded` (still `complete`); "Symmetry" `symmetry` (still `origin`); "Your turn"
  `your-turn` (still `your-turn-why`).
- guesses: `corners-guess` (see `resolve`), `address-guess`, `strip-guess`, `closer-guess`, `midpoint-guess`,
  `on-graph-guess`, `intercept-guess`, `circle-guess`, `complete-guess`, `sym-guess`, `your-turn`
  (`opts: { right: '6', tried: 'another answer first' }`, see `your-turn-why`).


### 3.10 `ap-01-10-lines`: Lines

**Quote** (`quotes.json` key `ap-01-10-lines`; this definition of Euclid's appears nowhere else in either course):
- text: "A straight line is a line which lies evenly with the points on itself."
- who: "Euclid (fl. 300 BC)"
- source: "Elements, Book I, Definition 4 (trans. Thomas L. Heath, The Thirteen Books of Euclid's Elements, 1908)"
- attributed: false
- ask: "What could it mean, in coordinates, for a line to 'lie evenly'?"
- answer: "Between any two of its points the rise over the run is the same number, its slope. That one number is what makes it straight, and it is the number every equation of the line records."

**From the course book.**
- The section's application about a pool filled by a hose, whose depth grows at a steady rate, with the slope read as the
  rate and the y-intercept as the depth when the hose was turned on. Used as the HOOK, in `pool-line` and in `resolve`. We
  give two depth readings instead of the equation (2 h: 3 ft, 6 h: 6 ft), so the learner must find the line (D1.10.1).
- The section's definition of slope as rise over run, its two-point formula, and its remark (with similar triangles) that
  any two points give the same slope. Used in `plot`, `run-rise`, `slope-formula`, `any-two`.
- The worked example finding the slope through two points. Used in `slope-guess` with A(−2, 4) and B(4, 1).
- The section's box of lines with positive, negative, zero and no slope. Used in `four-lines`.
- The section's derivation of the point-slope form, and the worked example sketching a line from a point and a slope.
  Used in `point-slope` (P₁(1, 1), slope ½) and `sketch` (through (2, −3), slope −⅓).
- The worked example finding a line through two points (either point works). Used in `two-points-guess` and
  `either-point` with (−1, 1) and (2, 7).
- The section's slope-intercept form and its two-part worked example. Used in `slope-intercept` (slope −2, intercept 5),
  `read-guess` and `solve-for-y` (4y + 3x = 8).
- The worked example on vertical and horizontal lines. Used in `vertical-guess` with the point (4, −1).
- The section's general equation Ax + By + C = 0, and the worked example graphing one by its intercepts. Used in `general`,
  `intercepts-guess`, `intercepts` with 2x − 5y − 10 = 0.
- The worked example graphing a family of lines with one slope and several intercepts. Used in the explore `family`
  (y = ⅓x + b).
- The section's statement on parallel lines (with its similar-triangle proof) and the worked example finding a parallel
  line. Used in `parallel`, `parallel-guess` (through (−3, 1), parallel to 4x − 2y = 5).
- The section's statement on perpendicular lines, the worked example showing three points make a right triangle, and the
  worked example finding a perpendicular line. Used in `perp-guess`, `perp-turn` (slope ⅔), `corner-guess` (P(2, 1),
  R(8, 3), Q(6, 9)) and the YOUR TURN (through (3, 1), perpendicular to 3x − 2y = 8).
- Left out (to the guide): the figure of a ramp, a roof's pitch and a road's grade (one line in the guide); the
  Pythagorean proof that perpendicular slopes multiply to −1 (the lesson turns a slope triangle instead, D1.10.6); the
  families with a fixed point and changing slope; the two-intercept form; the applications on global temperature, drug
  dosage, flea-market rents, crickets, depreciation and ocean pressure.

**Arc.**
- Hook: a pool reads 3 ft deep 2 hours after the hose went on, and 6 ft deep at 6 hours, rising steadily. How deep was it
  when the hose was turned on? (beats 2–3; held). Built in `pool-line` (29), resolved in `resolve` (30): the line
  y = ¾t + 1.5, so 1.5 ft.
- Confession: none (nothing is taken back; D1.10.5).
- Your turn (`your-turn`, 27): an equation of the line through (3, 1) perpendicular to 3x − 2y = 8; answer
  y = −⅔x + 3 in any arrangement. Tempting wrong answer: y = ⅔x − 1, the reciprocal slope without the sign change.
  Explained in `your-turn-why` (28).
- Takeaway (31); teaser (32): 1.11's hook, x³ − 8x² + 16x = 3√x: where two curves meet. (Next: Solving Equations and
  Inequalities Graphically.)

**Colors.**

| Quantity | Color |
| --- | --- |
| the first line, points and their names, the axes, results once settled | white |
| the run, x − x₁, a horizontal step, the x-intercept and its number, a vertical line's a in x = a, time t in the pool | gold |
| the rise, y − y₁, a vertical step, the y-intercept b and its number, a horizontal line's b in y = b, depth y in the pool | pink |
| a second line on the same plane (the parallel line, the perpendicular line, the turned line) | lavender |
| the explore's left-behind copies, the tempting wrong line in `your-turn-why`, notes, grid and axis numbers | gray |
| revealed truths (the slope −½, the line y = 2x + 7, the right angle at R, the intercept 1.5 ft) | blue |

- A slope written as a fraction from a triangle has a pink top and a gold bottom: `\tfrac{\color{pink}3}{\color{gold}4}`
  (rise over run). A slope written as one number (m = −2) is white.
- Only in `perp-turn`: the turned triangle keeps its side colors, so the old gold run is drawn vertical and the old pink
  rise horizontal. That is the point of the beat ("the run became the rise"); the caption says it, and no other
  run or rise is on stage in that beat.

**World** (world units: plane units; in the pool, hours across and feet up; y up). Every plane is `AP.plane` with its
numbers; axis names are lesson-local labels (`FIG.axisNames`, D1.10.9). Lines are `AP.curve` with `FIG.lin = x => x` and
params `{ a: m, h: x₁, k: y₁ }` (point-slope form, D1.10.4); vertical lines are `FIG.vline(a)` (a white segment from the
frame box's bottom to its top). Slope triangles are `CH17.legs(scene, p, q, { colorRun: gold, colorRise: pink, labels:
{ run: 'value', rise: 'value' } })`.
- `pool`: the pool in side view: basin walls (0, 8)–(0, 0)–(16, 0)–(16, 8), white 2 px; water from y = 0 to the depth,
  filled white 0.15, its surface a white line; a hose (our sketch) over the left wall at (0.5, 8.6); a depth gauge on the
  right wall, ticks at y = 0…8 every 1, gray numbers, the water level marked by a pink tick and a pink label "3 ft"; a
  gold clock readout `t = 2\ \text{h}` (CH10.readout, HUD). The level rises 3 → 6 while the clock runs 2 → 6. Box
  (−2, −1.5)–(20, 10).
- Pool plane (`plot`, `run-rise`, `slope-formula`, `pool-line`, `resolve`): axis names "t (hours)" (gold) and
  "y (feet)" (pink); points P(2, 3), Q(6, 6) white, labeled `(2,\ 3)` and `(6,\ 6)`; the line through them white. Box
  (−1, −1)–(8.5, 8).
- `slope-guess`, `any-two`: A(−2, 4), B(4, 1); the line y = −½x + 3. Box (−4, −2)–(6, 6).
- `four-lines`: y = x + 1, y = −2x + 1, y = 1, x = −3, each white with a label "m = 1", "m = −2", "m = 0", "no slope" at its
  right or top end. Box (−5, −4)–(5, 5).
- `point-slope`: P₁(1, 1), the line y = ½x + ½; a moving point P(x, ½x + ½) with x tweened 5 → 7 → −3. Box (−5, −3)–(8, 5).
- `sketch`: the point (2, −3); legs to (5, −4); the line y = −⅓x − 7/3. Box (−3, −6)–(7, 2).
- `two-points-guess`, `either-point`: (−1, 1), (2, 7); the line y = 2x + 3. Box (−4, −2)–(4, 9).
- `slope-intercept`: (0, 5) pink, legs to (1, 3); the line y = −2x + 5. Box (−2, −2)–(5, 7).
- `read-guess`, `solve-for-y`: the line y = −¾x + 2, (0, 2) pink, legs to (4, −1). Box (−3, −3)–(6, 5).
- `vertical-guess`: the point (4, −1); after the reveal x = 4 (white, gold label "x = 4") and y = −1 (white, pink label
  "y = −1"). Box (−3, −4)–(7, 4).
- `general`: no world figure (`figure: null`).
- `intercepts-guess`, `intercepts`: 2x − 5y − 10 = 0, intercepts (5, 0) gold and (0, −2) pink. Box (−3, −4)–(8, 3).
- `family`: the line y = ⅓x + b (white), a `CH10.handle` `b` on the y-axis, projected on (0, −3)–(0, 4), snap 0.5, start
  (0, 1); each release leaves a gray copy (width 2). Box (−6, −4)–(6, 5).
- `parallel`: y = ⅓x + 1 (white) and y = ⅓x − 2 (lavender), each with legs run 3, rise 1 from (−3, 0) and (0, −2). Same box.
- `parallel-guess`: 4x − 2y = 5, i.e. y = 2x − 2.5 (white), the point (−3, 1); after the reveal y = 2x + 7 (blue, then
  lavender). Box (−6, −4)–(3, 6).
- `perp-guess`, `perp-turn`: the line through O at heading atan(⅔) ≈ 33.7° (`FIG.turnLine`, white, clipped to the box) and
  the triangle O(0, 0), (3, 0), (3, 2) (`CH10.poly`, sides gold for the run and pink for the rise); in `perp-turn` the line
  (lavender copy) and the triangle turn 90° counterclockwise about O (`poly.moveTo(CH10.sim([0,0],[3,0],[0,0],[0,3]))`),
  ending at (0, 0), (0, 3), (−2, 3). Box (−4, −2)–(5, 5).
- `corner-guess`: the triangle P(2, 1), R(8, 3), Q(6, 9) (`CH10.poly`, white, names outside). Box (0, −0.5)–(10, 10).
- `your-turn-why`: y = 3/2·x − 4 (white), (3, 1) white; y = ⅔x − 1 (gray, dash 6 6); y = −⅔x + 3 (blue) with a
  right-angle mark (blue) where it meets the white line, at (42/13, 11/13) ≈ (3.23, 0.85). Box (−1, −4)–(7, 6).
- `teaser`: y = x³ − 8x² + 16x (white) and y = 3√x (lavender). Box (−1, −1.5)–(6.5, 11).
- Every other beat has no world figure (`figure: null`).
- **Phones.** Sideways (844×390, 812×375) the equation column sits beside the plane as on laptops; upright (360×740) it
  sits above, and each box is framed in the space below. The pool (`pool`) is wide: upright it fills the width and its
  clock readout moves under the basin, centered. Axis names: "t (hours)" at the right end of the t-axis above it,
  "y (feet)" at the top of the y-axis to its right; upright they shorten to "t (h)" and "y (ft)". Point labels such as
  `(2,\ 3)` sit at least 14 px from their dot with a leader line when a leg or line crosses the spot. Slope triangles'
  numbers (run under the run leg, rise beside the rise leg, outside the triangle) keep 20 px; in `perp-turn` upright the box
  is framed to (−3, −1)–(4, 4.5) so the turned triangle stays large. Cards and options never shrink below 20 px text; on
  upright phones the three option boxes stack. In `corner-guess` the vertex names sit outside the triangle.

**Habits.**
- (a) Need → idea → do. Equations of lines: need (a rule that says which points are on the line) → idea (every point gives
  the same slope with a fixed point) → do (`point-slope`, `sketch`, `two-points-guess`). Parallel and perpendicular: need
  (tell from equations whether lines meet, or meet square) → idea (compare slopes; a quarter turn swaps run and rise) →
  do (`parallel-guess`, `perp-turn`, `corner-guess`). The hook: need (the depth at t = 0) → idea (steady rate = a line;
  the start is its y-intercept) → do (`pool-line`, `resolve`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['rise', pink, 'run-rise'…'any-two']`,
  `['run', gold, same]`; `['m', white]` never tinted; `['b', pink, 'slope-intercept'…'solve-for-y']`;
  `['x - x_1', gold, 'point-slope']`, `['y - y_1', pink, 'point-slope']`; `['1.5', blue, 'resolve']`;
  `['-1', blue, 'perp-turn']`. At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines on screen):
  - `slope-formula`: `m = \dfrac{y_2 - y_1}{x_2 - x_1}` → `m = \dfrac{6 - 3}{6 - 2}` (6 and 3 fly in from the points'
    labels, `extra`; 6 − 3 pink, 6 − 2 gold) → `m = \dfrac{3}{4}` (blue, then white) → note "0.75 ft per hour".
  - `point-slope`: `\dfrac{y - y_1}{x - x_1} = m` (top pink, bottom gold; the two legs' labels fly in) → `y - y_1 = m(x - x_1)`
    (the gold bottom slides to the right side, `key`, and m moves in front of it).
  - `sketch`: `y - y_1 = m(x - x_1)` → `y - (-3) = -\tfrac{1}{3}(x - 2)` (the point's −3 and 2 fly in from its label,
    `extra`; the slope from the legs' labels) → `y + 3 = -\tfrac{1}{3}(x - 2)`.
  - `either-point`: line 1 `y - 1 = 2(x + 1)` → `y = 2x + 3`; line 2 `y - 7 = 2(x - 2)` → `y = 2x + 3`; `eqs.merge` of the
    two results into one line `y = 2x + 3` (blue, then white). Distributing draws `AP.sym.arrow` from 2 to x and to the
    number before each replace.
  - `slope-intercept`: `y - b = m(x - 0)` → `y - b = mx` → `y = mx + b` (b slides across and its sign flips, `key`).
  - `solve-for-y`: `4y + 3x = 8` → `4y = -3x + 8` (3x slides across, its sign flips, `key`) → `y = -\tfrac{3}{4}x + 2`
    (two `AP.sym.arrow` arcs from the 4 under each term before the replace).
  - `general`: `y = -2x + 5` → `2x + y - 5 = 0`; then a second line `x = 4` → `x - 4 = 0` (with gray tags A, B, C under
    the coefficients, B = 0 tagged).
  - `intercepts`: `2x - 5y - 10 = 0` with a gray note "y = 0" → `2x - 10 = 0` → `x = 5` (gold); then "x = 0" →
    `-5y - 10 = 0` → `y = -2` (pink). The oldest line is replaced, never more than three.
  - `parallel-guess` (after the pick): `4x - 2y = 5` → `y = 2x - \tfrac{5}{2}` → beside the point: `y - 1 = 2(x + 3)` →
    `y = 2x + 7` (blue).
  - `perp-turn`: `\tfrac{\color{pink}2}{\color{gold}3}` → `\tfrac{\color{gold}3}{-\color{pink}2}` (the two numbers swap
    places, `key`, and the minus flies in) → `-\tfrac{3}{2}`; then `\tfrac{2}{3} \cdot \left(-\tfrac{3}{2}\right) = -1`.
  - `corner-guess` (after the pick): `m_{PR} = \tfrac{2}{6} = \tfrac{1}{3}`, `m_{RQ} = \tfrac{6}{-2} = -3`,
    `\tfrac{1}{3} \cdot (-3) = -1` (blue).
  - `your-turn-why`: `3x - 2y = 8` → `y = \tfrac{3}{2}x - 4`; `m = -\tfrac{2}{3}` (blue) beside a gray struck
    `\tfrac{2}{3}`; `y - 1 = -\tfrac{2}{3}(x - 3)` → `y = -\tfrac{2}{3}x + 3`.
  - `pool-line`: `y - 3 = \tfrac{3}{4}(t - 2)` → `y = \tfrac{3}{4}t - \tfrac{3}{2} + 3` (arcs from ¾ to t and to −2) →
    `y = \tfrac{3}{4}t + 1.5` (1.5 pink).
- (d) Live and morphing figures:
  - `any-two` (live): B slides along the line from (0, 3) to (4, 1) and back to (2, 2); the legs from A follow; readout rows
    run (gold), rise (pink), slope (white, `frac: true`) show −½ throughout.
  - `point-slope` (live): P slides; the legs from P₁ follow, and flip to the left and down when x < 1.
  - `family` (explore): the line's intercept follows the handle; the live equation `y = \tfrac{1}{3}x + b` (b pink) via
    `AP.formTex`.
  - `perp-turn` (morph): the triangle and a lavender copy of the line turn 90° together.

**Beats.**

**2 · `pool`** · scene · HOOK
- Source: the application about a pool filled by a hose (two readings instead of an equation; numbers ours).
- Screen: the pool draws; we arrive with the clock at 2 h and the water at 3 ft; the clock runs to 6 h as the level rises
  steadily to 6 ft; the gauge marks both readings.
- Learn: "A hose is filling a pool. Two hours after it was turned on, the water is 3 feet deep; at six hours, 6 feet. It rises at a steady rate."
- Teach: "Watch the water rise as the clock runs."
- Ask: "What does the picture show?" / Answer: "A pool filling at a steady rate: 3 ft deep at 2 hours, 6 ft deep at 6 hours after the hose was turned on."

**3 · `pool-guess`** · guess · held
- Source: the same application.
- Do: `W.options` `d15` "1.5 feet", `d1` "1 foot", `d0` "0 feet: it was empty". Saved; judged in `resolve`.
- Learn: "How deep was the water when the hose was turned on?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. A steady rate draws a straight line; we'll learn to read lines, then check."
- Ask: "How deep was the water at time 0?" / Answer: "Held until the end of the lesson: 1.5 ft, the y-intercept of the line through (2, 3) and (6, 6)."

**4 · `plot`** · scene
- Source: the same application (its graph).
- Screen: the pool fades; the plane draws; "t (hours)" gold and "y (feet)" pink; P(2, 3) and Q(6, 6) pop; the line through them
  draws from P to Q only (not yet extended).
- Learn: "Put time across and depth up. A steady rate means equal times add equal depths, so the readings lie on a straight line."
- Teach: "Find the two readings on the grid."
- Ask: "Why are the readings on a straight line?" / Answer: "The depth rises at a steady rate: every hour adds the same depth, so the graph of depth against time is a straight line."

**5 · `run-rise`** · scene
- Source: the section's definition of slope as rise over run.
- Screen: `CH17.legs` from P to Q: the run 4 (gold) draws across, then the rise 3 (pink) up.
- Learn: "From P to Q we move 4 hours across, the run, and the water rises 3 feet, the rise. Their ratio says how steep the line is."
- Teach: "Follow the gold run, then the pink rise."
- Ask: "What are the run and the rise from P to Q?" / Answer: "The run is 6 − 2 = 4 (hours across) and the rise is 6 − 3 = 3 (feet up)."

**6 · `slope-formula`** · reveal
- Source: the section's two-point slope formula.
- Screen: the TMT of `slope-formula` beside the plane; then `CH10.card` "Slope".
- Learn: "Slope is rise over run: m = (y₂ − y₁)/(x₂ − x₁) = 3/4. The water rises 3/4 foot, 0.75 ft, each hour."
- Teach: "Read the card."
- Ask: "What is the slope of the line through (2, 3) and (6, 6), and what does it mean here?" / Answer: "3/4: the change in y over the change in t. The depth grows 0.75 ft per hour."

**7 · `slope-guess`** · guess
- Source: the worked example finding the slope through two points (points changed).
- Screen: the plane; A(−2, 4) and B(4, 1) with their labels; the line through them.
- Do: `W.options` (`tex: true`) `r` "$-\tfrac{1}{2}$", `w1` "$-2$", `w2` "$\tfrac{1}{2}$".
- Check: right `r`; wrong `w1`.
- Learn: "What is the slope of the line through A(−2, 4) and B(4, 1)?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: the rise is 1 − 4 = −3 and the run 4 − (−2) = 6, so −3/6 = −1/2. A negative slope falls to the right."
- After (`w1`): "That's run over rise. Slope is rise over run: −3 over 6, which is −1/2."
- After (`w2`): "The line falls from A to B: the rise is 1 − 4 = −3, so the slope is −1/2, negative."
- Ask: "What is the slope through A(−2, 4) and B(4, 1)?" / Answer: "−1/2: rise 1 − 4 = −3 over run 4 − (−2) = 6. The legs draw: 6 across (gold), 3 down (pink)."

**8 · `any-two`** · scene
- Source: the section's remark that the slope does not depend on which two points are used (its similar triangles).
- Screen: legs from A to B; B slides along the line to (0, 3), then (2, 2); the readout's slope stays −1/2; a gray note
  "similar triangles" while the small and the large triangle are both on stage.
- Learn: "Any two points give the same slope: smaller triangles are scaled copies, so rise over run stays −1/2. That's what straight means."
- Teach: "Watch the slope while the point slides."
- Ask: "Why does any pair of points on a line give the same slope?" / Answer: "The slope triangles of one line are similar (same angles), so their sides keep one ratio: rise over run is the same for every pair."

**9 · `four-lines`** · scene
- Source: the section's box of lines with positive, negative, zero and no slope.
- Screen: the four lines of *World* draw one after another, each with its label.
- Learn: "Rising lines have positive slope, falling ones negative. A flat line rises 0: slope 0. A vertical line has run 0, so it has no slope."
- Teach: "Read the slope next to each line."
- Ask: "Why does a vertical line have no slope?" / Answer: "Between two of its points the run is 0, and rise over 0 is not a number. A horizontal line has rise 0, so its slope is 0."

**10 · `point-slope`** · reveal
- Source: the section's derivation of the point-slope form (our point and slope).
- Screen: P₁(1, 1) and the line; a point P (white, labeled `(x,\ y)`) slides along it with live legs labeled `x - x_1`
  (gold) and `y - y_1` (pink); the TMT of `point-slope`; `CH10.card` "Point-slope form".
- Learn: "A point (x, y) is on the line exactly when its slope with P₁ is m: (y − y₁)/(x − x₁) = m. Clear the fraction: y − y₁ = m(x − x₁)."
- Teach: "Watch the legs as P slides along the line."
- Ask: "Why is y − y₁ = m(x − x₁) an equation of the line?" / Answer: "A point is on the line exactly when its slope with (x₁, y₁) is m; multiplying (y − y₁)/(x − x₁) = m by x − x₁ gives the equation, which (x₁, y₁) also satisfies."

**11 · `sketch`** · reveal
- Source: the worked example finding and sketching a line from a point and a slope (numbers changed).
- Screen: the point (2, −3); legs 3 right (gold) and 1 down (pink) to (5, −4); the line draws through both; the TMT of `sketch`.
- Learn: "Slope −1/3 through (2, −3): from the point, 3 right and 1 down. The equation is y − (−3) = −1/3(x − 2), or y + 3 = −1/3(x − 2)."
- Teach: "Follow the steps from the point."
- Ask: "Find and sketch the line through (2, −3) with slope −1/3." / Answer: "y + 3 = −⅓(x − 2). From (2, −3) go right 3 and down 1 to (5, −4); the line runs through both points."

**12 · `two-points-guess`** · guess
- Source: the worked example finding a line through two points (points changed).
- Screen: the points (−1, 1) and (2, 7) with legs: run 3, rise 6.
- Do: `W.options` (`tex: true`) `r` "$y - 1 = 2(x + 1)$", `w1` "$y - 1 = 2(x - 1)$", `w2` "$y - 1 = \tfrac{1}{2}(x + 1)$".
- Check: right `r`; wrong `w1`.
- Learn: "The slope here is 6/3 = 2. Which equation is the line through (−1, 1) and (2, 7)?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: with the point (−1, 1), x − x₁ is x − (−1) = x + 1."
- After (`w1`): "x₁ is −1, so x − x₁ = x − (−1) = x + 1. Check: (2, 7) must fit, and 1 + 2(2 − 1) = 3, not 7."
- After (`w2`): "1/2 is run over rise. The slope is rise over run: 6/3 = 2."
- Ask: "What is an equation of the line through (−1, 1) and (2, 7)?" / Answer: "y − 1 = 2(x + 1): slope 6/3 = 2, and x − (−1) = x + 1. It simplifies to y = 2x + 3."

**13 · `either-point`** · reveal
- Source: the same worked example (its note that either point gives the same line).
- Screen: the line draws; the TMT of `either-point`.
- Learn: "Use the other point and you get y − 7 = 2(x − 2). Different-looking, same line: both simplify to y = 2x + 3."
- Teach: "Watch both equations become one."
- Ask: "Does it matter which point you use in point-slope form?" / Answer: "No: y − 1 = 2(x + 1) and y − 7 = 2(x − 2) both simplify to y = 2x + 3; they describe the same points."

**14 · `slope-intercept`** · reveal
- Source: the section's slope-intercept form and its worked example (slope and intercept changed).
- Screen: the point (0, b) on the y-axis (pink) with the TMT of `slope-intercept`; then `CH10.card` "Slope-intercept form";
  then the line y = −2x + 5: (0, 5) pops pink, legs 1 right and 2 down, the line draws.
- Learn: "Use the point where the line crosses the y-axis, (0, b): y − b = m(x − 0), so y = mx + b. Slope −2 and b = 5 give y = −2x + 5."
- Teach: "Read the card."
- Ask: "What is the line with slope −2 and y-intercept 5?" / Answer: "y = −2x + 5: start at (0, 5); each step right goes 2 down. In y = mx + b, m is the slope and b the y-intercept."

**15 · `read-guess`** · guess
- Source: the worked example reading slope and intercept from an equation (equation changed).
- Screen: `4y + 3x = 8` large; no graph yet.
- Do: `W.options` (`tex: true`) `r` "$m = -\tfrac{3}{4},\ b = 2$", `w1` "$m = 3,\ b = 8$", `w2` "$m = \tfrac{3}{4},\ b = 2$".
- Check: right `r`; wrong `w1`.
- Learn: "What are the slope and y-intercept of the line 4y + 3x = 8?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: solved for y it reads y = −3/4·x + 2."
- After (`w1`): "Read m and b only once the equation says y = mx + b. Solve for y first: y = −3/4·x + 2."
- After (`w2`): "Moving 3x to the other side makes it −3x: the slope is −3/4."
- Ask: "What are the slope and y-intercept of 4y + 3x = 8?" / Answer: "m = −3/4 and b = 2: solving for y gives 4y = −3x + 8, then y = −¾x + 2."

**16 · `solve-for-y`** · reveal
- Source: the same worked example.
- Screen: the TMT of `solve-for-y`; then the plane: (0, 2) pink, legs 4 right and 3 down, the line.
- Learn: "Solve for y: 4y = −3x + 8, then divide every term by 4: y = −3/4·x + 2. Start at (0, 2); go 4 right, 3 down."
- Teach: "Watch 3x move across, then the 4 divide."
- Ask: "How do you find the slope and intercept of 4y + 3x = 8?" / Answer: "Write it as y = mx + b: subtract 3x, divide by 4, y = −¾x + 2; the slope is −3/4 and the line crosses the y-axis at 2."

**17 · `vertical-guess`** · guess
- Source: the worked example on vertical and horizontal lines (point changed).
- Screen: the point (4, −1) on the plane.
- Do: `W.options` (`tex: true`) `r` "$x = 4$", `w1` "$y = 4$", `w2` "$y = -1$".
- Check: right `r`; wrong `w1`.
- Learn: "Which equation is the vertical line through (4, −1)?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: every point straight above or below (4, −1) has x = 4. Its y can be anything."
- After (`w1`): "On y = 4 every point has height 4: a horizontal line. On the vertical line it's x that stays 4."
- After (`w2`): "y = −1 is the horizontal line through the point. The vertical one keeps x fixed: x = 4."
- Then (all picks): both lines draw: x = 4 with a gold "x = 4", y = −1 with a pink "y = −1"; `CH10.card` "Vertical and horizontal lines".
- Ask: "What are the vertical and horizontal lines through (4, −1)?" / Answer: "x = 4 (every point has x = 4; no slope) and y = −1 (every point has y = −1; slope 0)."

**18 · `general`** · reveal
- Source: the section's general equation of a line.
- Screen: the TMT of `general`; `CH10.card` "General equation of a line".
- Learn: "Move every term to one side and any line fits Ax + By + C = 0: y = −2x + 5 is 2x + y − 5 = 0. x = 4 fits too, with B = 0."
- Teach: "Read the card."
- Ask: "Why is Ax + By + C = 0 called the general equation of a line?" / Answer: "Every line, vertical ones included, has an equation of this form, and every such equation (A, B not both 0) has a line as its graph; y = mx + b cannot write a vertical line."

**19 · `intercepts-guess`** · guess
- Source: the worked example graphing a linear equation by its intercepts (equation changed).
- Screen: `2x - 5y - 10 = 0` and an empty plane.
- Do: `W.options` (`tex: true`) `x5` "$(5,\ 0)$", `x10` "$(10,\ 0)$", `xm2` "$(-2,\ 0)$".
- Check: right `x5`; wrong `x10`.
- Learn: "Where does the line 2x − 5y − 10 = 0 cross the x-axis?"
- Teach: "Tap one of the three boxes below."
- After (`x5`): "Right: on the x-axis y = 0, so 2x − 10 = 0 and x = 5."
- After (`x10`): "Set y = 0: 2x − 10 = 0 gives 2x = 10, and x = 5."
- After (`xm2`): "−2 is where it crosses the y-axis, at (0, −2). The x-axis crossing has y = 0: x = 5."
- Ask: "What are the intercepts of 2x − 5y − 10 = 0?" / Answer: "(5, 0) and (0, −2): put y = 0 to get x = 5, and x = 0 to get y = −2."

**20 · `intercepts`** · reveal
- Source: the same worked example.
- Screen: the TMT of `intercepts`; (5, 0) pops gold, (0, −2) pink; the line draws through them; legs from (0, −2) to (5, 0).
- Learn: "Two points make a line, and the intercepts are the easiest: (5, 0) and (0, −2). The run 5 and rise 2 give the slope, 2/5."
- Teach: "Watch the line draw through the two intercepts."
- Ask: "How do the intercepts draw the line?" / Answer: "Any two points fix a line; set y = 0 for the x-intercept and x = 0 for the y-intercept. Here the slope is 2/5, and y = ⅖x − 2."

**21 · `family`** · explore
- Source: the worked example graphing a family of lines with one slope (slope changed).
- Screen: the plane; the line y = ⅓x + 1 with the live equation (b pink) and the handle on the y-axis.
- Do: `CH10.handle` `b` (projected on (0, −3)–(0, 4), snap 0.5, start (0, 1)); each release leaves a gray copy.
- Done: three releases at three different values (gray counter "lines: 1 of 3").
- Learn: "Drag the pink point up and down the y-axis. Every line has slope 1/3; only b changes. Make three lines."
- Teach: "Drag the white dot along the y-axis."
- After (done): "Same slope, different b: each line is the last one slid up or down. They never meet: they're parallel."
- Ask: "What do the lines y = ⅓x + b share?" / Answer: "Their slope, 1/3. Changing b slides the line up or down without turning it, so the lines are parallel."

**22 · `parallel`** · reveal
- Source: the section's statement and proof that parallel lines have equal slopes.
- Screen: y = ⅓x + 1 (white) and y = ⅓x − 2 (lavender), each with legs 3 across, 1 up; the legs flash together;
  `CH10.card` "Parallel lines".
- Learn: "Equal slopes, equal triangles: the lines tilt the same way and never meet. And lines that never meet have equal slopes."
- Teach: "Read the card."
- Ask: "When are two nonvertical lines parallel?" / Answer: "Exactly when their slopes are equal: equal slopes give congruent slope triangles, so the lines make equal angles with the horizontal; parallel lines force similar triangles, so equal slopes."

**23 · `parallel-guess`** · guess
- Source: the worked example finding a line parallel to a given line (line and point changed).
- Screen: `4x - 2y = 5` and its line (white); the point (−3, 1).
- Do: `W.options` `s2` "2", `s4` "4", `sm2` "−2".
- Check: right `s2`; wrong `s4`.
- Learn: "A line through (−3, 1) is parallel to 4x − 2y = 5. What is its slope?"
- Teach: "Tap one of the three boxes below."
- After (`s2`): "Right: solved for y, 4x − 2y = 5 is y = 2x − 5/2. The new line keeps slope 2: y − 1 = 2(x + 3), y = 2x + 7."
- After (`s4`): "4 is the coefficient of x, not the slope. Solve for y: y = 2x − 5/2, slope 2."
- After (`sm2`): "Dividing −2y = −4x + 5 by −2 flips both signs: y = 2x − 5/2. The slope is 2."
- Then: the TMT of `parallel-guess`; the new line draws blue, then turns lavender.
- Ask: "What line through (−3, 1) is parallel to 4x − 2y = 5?" / Answer: "y = 2x + 7: the given line is y = 2x − 5/2 (slope 2), and y − 1 = 2(x + 3)."

**24 · `perp-guess`** · guess
- Source: the section's statement on perpendicular slopes (slope ours).
- Screen: the line through O with slope 2/3 and its triangle: run 3 (gold), rise 2 (pink).
- Do: `W.options` (`tex: true`) `r` "$-\tfrac{3}{2}$", `w1` "$\tfrac{3}{2}$", `w2` "$-\tfrac{2}{3}$".
- Check: right `r`; wrong `w1`.
- Learn: "Turn this line a quarter turn about O. What slope does the turned line have?"
- Teach: "Tap one of the three boxes below."
- Then (all picks): a lavender copy of the line turns 90° about O and stops; its slope triangle (run 2 left, rise 3 up) draws.
- After (`r`): "Right: turned, the line climbs 3 for every 2 to the left: 3/(−2) = −3/2."
- After (`w1`): "The turned line falls to the right, so its slope is negative: 3/(−2) = −3/2."
- After (`w2`): "The steps swap too: it climbs 3 for every 2 to the left, so 3/(−2) = −3/2, not −2/3."
- Ask: "What is the slope of the line at right angles to a line of slope 2/3?" / Answer: "−3/2, the negative reciprocal: the turned line rises 3 for each 2 to the left."

**25 · `perp-turn`** · reveal
- Source: the same statement (our picture instead of the section's Pythagorean proof, D1.10.6).
- Screen: the lavender line goes back; now the triangle turns with it, 90° about O: the gold side ends standing up 3, the
  pink side pointing 2 left; the TMT of `perp-turn`; `CH10.card` "Perpendicular lines".
- Learn: "A quarter turn swaps the steps: the run 3 becomes a rise of 3, the rise 2 becomes a run of −2. New slope: 3/(−2) = −3/2."
- Teach: "Watch the triangle turn with the line."
- Ask: "Why do perpendicular slopes multiply to −1?" / Answer: "Turning a slope triangle a quarter turn makes the run the new rise and the rise the new run, with one sign flipped: m becomes −1/m, so m · (−1/m) = −1."

**26 · `corner-guess`** · guess
- Source: the worked example using slopes to show three points make a right triangle (points changed).
- Screen: the triangle PRQ with its vertices' coordinates.
- Do: `W.options` `cP` "At P", `cQ` "At Q", `cR` "At R".
- Check: right `cR`; wrong `cP`.
- Learn: "P(2, 1), R(8, 3) and Q(6, 9) make a triangle with one right angle. Where is it? We'll check with slopes."
- Teach: "Tap one of the three boxes below."
- After (`cR`): "Right: PR has slope 2/6 = 1/3 and RQ has slope 6/(−2) = −3. Their product is −1, so they meet square at R."
- After (`cP`): "PQ has slope 2 and PR 1/3: product 2/3, not −1. The square corner is at R: 1/3 · (−3) = −1."
- After (`cQ`): "PQ (slope 2) and RQ (slope −3) multiply to −6. At R: 1/3 · (−3) = −1."
- Then: the TMT of `corner-guess`; a blue right-angle mark at R.
- Ask: "Which angle of triangle PRQ is right?" / Answer: "The angle at R: the slopes of PR and RQ are 1/3 and −3, whose product is −1."

**27 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example finding a line perpendicular to a given line (line and point changed).
- Screen: `3x - 2y = 8` and the point `(3,\ 1)` large on the left; the answer box and keypad (no world figure, §2.6).
- Do: `AP.answer` (the equation kind, D1.10.7) with `prompt` "Find an equation of the line through (3, 1) perpendicular to
  3x − 2y = 8.", `answer` `y=-2/3x+3`, `kind` `'equation'`, `vars` `['x', 'y']`, `lo` −6, `hi` 6, `form` `['exact']`,
  `keys` `{ add: ['y', '='], drop: ['π', '√'] }`; hints: `y=2/3x-1` → "That's the reciprocal 2/3, but perpendicular slopes
  also have opposite signs."; `y=-3/2x+11/2` → "−3/2 flips the sign but not the fraction. Use the negative reciprocal of 3/2.";
  `y=-2/3x+1` → "Right slope, but check (3, 1): this line gives y = −1 at x = 3."; fallback "Find the slope of
  3x − 2y = 8, take its negative reciprocal, then use the point (3, 1)."
- Check: right keys `y`, `=`, `−`, `2`, `/`, `3`, `x`, `+`, `3`, `check`; wrong keys `y`, `=`, `2`, `/`, `3`, `x`, `−`, `1`,
  `check`.
- Learn: "Your turn. Find an equation of the line through (3, 1) that is perpendicular to 3x − 2y = 8."
- Teach: "Type the equation, then press Check."
- Ask: "What line through (3, 1) is perpendicular to 3x − 2y = 8?" / Answer: "y = −⅔x + 3 (or 2x + 3y = 9): the given line is y = 3/2·x − 4, the negative reciprocal of 3/2 is −2/3, and y − 1 = −⅔(x − 3)."

**28 · `your-turn-why`** · reveal
- Source: the same worked example (checking a slope by its product).
- Screen: the plane of *World*; the given line; the gray dashed y = ⅔x − 1 through (3, 1) with a gray note "2/3 · 3/2 = 1";
  the TMT of `your-turn-why`; the blue line and its right-angle mark.
- Learn: "Slope 2/3 is tempting, but its product with 3/2 is 1, not −1: that line isn't square. Flip and change the sign: −2/3."
- Teach: "Compare the two lines through (3, 1)."
- Ask: "Why is y = ⅔x − 1 not perpendicular to 3x − 2y = 8?" / Answer: "The given line has slope 3/2, and 2/3 · 3/2 = 1, not −1; the lines meet at about 23°. The negative reciprocal −2/3 gives y = −⅔x + 3, which meets it at a right angle."

**29 · `pool-line`** · reveal
- Source: the application about the pool (finding its line).
- Screen: the pool plane returns with P, Q, legs 4 and 3; the TMT of `pool-line`; the line extends left to the y-axis
  (dashed between t = 0 and t = 2: no one watched then).
- Learn: "Back to the pool. Slope 3/4 through (2, 3): y − 3 = 3/4(t − 2), so y = 3/4·t + 1.5. Every hour adds 0.75 ft."
- Teach: "Watch the pool's equation simplify."
- Ask: "What is the pool's line in slope-intercept form?" / Answer: "y = ¾t + 1.5: slope 3/4 from the two readings, and the point-slope form through (2, 3) simplified."

**30 · `resolve`** · reveal · HOOK RESOLVED (judges `pool-guess`)
- Source: the same application (reading the slope and intercept).
- Screen: (0, 1.5) pops blue with "1.5 ft"; a gray dashed line through the origin and P (y = 1.5t) reaches 9 at t = 6,
  above Q; the `pool-guess` boxes return with the saved pick and "1.5 feet" framed blue (✓ if picked).
- Learn: "At t = 0, y = 1.5: the water was 1.5 ft deep. Starting empty would put 9 ft at 6 hours, not 6. The intercept is the start."
- Teach: "Compare your guess with the blue answer."
- Ask: "How deep was the pool at the start, and what do the slope and intercept mean?" / Answer: "1.5 ft: the y-intercept of y = ¾t + 1.5 is the depth at t = 0, and the slope 0.75 is the rise per hour. An empty start (0 ft) would mean 1.5 ft an hour and 9 ft at 6 h; 1 ft (from 6 ft ÷ 6 h = 1 ft an hour, backed up 2 h from 3 ft) would give 7 ft at 6 h."

**31 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Slope is rise over run, the same for any two points: m = (y₂ − y₁)/(x₂ − x₁)." / "Through (x₁, y₁) with slope m: y − y₁ = m(x − x₁), or y = mx + b; vertical lines are x = a." / "Parallel lines have equal slopes; perpendicular slopes multiply to −1."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "Slope measures steepness and is the same between any two points; a point and a slope give the line's equation; parallel and perpendicular lines are recognized by their slopes."

**32 · `teaser`** · scene · TEASER
- Source: none from this section: the next lesson's hook (D12's rule), 1.11's equation.
- Screen: the plane of *World*; y = x³ − 8x² + 16x (white) and y = 3√x (lavender) draw; a gray "?" at each place they meet.
- Learn: "Two lines meet once, and algebra finds where. Next: x³ − 8x² + 16x = 3√x, which no rule untangles. Where do these meet?"
- Teach: "Next: Solving Equations and Inequalities Graphically"
- Ask: "What question does the next lesson start from?" / Answer: "How to solve an equation like x³ − 8x² + 16x = 3√x, which no algebra rule isolates: graph both sides and read where they meet."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `pool-guess` | options (held) | `[data-opt="d15"]` | `[data-opt="d0"]` |
| `slope-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `two-points-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `read-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `vertical-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `intercepts-guess` | options | `[data-opt="x5"]` | `[data-opt="x10"]` |
| `family` | explore | `h.drag([0,1],[0,3])`, `h.drag([0,3],[0,-2])`, `h.drag([0,-2],[0,0])` | none |
| `parallel-guess` | options | `[data-opt="s2"]` | `[data-opt="s4"]` |
| `perp-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `corner-guess` | options | `[data-opt="cR"]` | `[data-opt="cP"]` |
| `your-turn` | answer | keys `y = − 2 / 3 x + 3`, then `check` | keys `y = 2 / 3 x − 1`, then `check` |

`figure`: the *World* box of each beat with a plane or the pool (`pool` the pool box; `plot`…`slope-formula`,
`pool-line`, `resolve` the pool plane's box; and so on as listed), `null` for `general`, `your-turn`, `takeaway`.

**Teacher's guide.**
- Big idea (about 25 minutes): a line is the one shape with the same slope between any two of its points, so a point and a
  slope pin it down; every form of its equation (point-slope, slope-intercept, general) says that, and comparing slopes
  tells parallel and perpendicular lines apart. The pool shows the meaning: slope is a rate, the intercept a start.
- Concepts and how they're covered:
  - Slope as rise over run, from two points; the same for any two points: `plot`, `run-rise`, `slope-formula`,
    `slope-guess`, `any-two`.
  - Signs of slope; zero and no slope: `four-lines`, `vertical-guess`.
  - Point-slope and slope-intercept forms: `point-slope`, `sketch`, `two-points-guess`, `either-point`,
    `slope-intercept`, `read-guess`, `solve-for-y`.
  - Vertical and horizontal lines; the general equation; graphing by intercepts: `vertical-guess`, `general`,
    `intercepts-guess`, `intercepts`.
  - Parallel lines and families: `family`, `parallel`, `parallel-guess`.
  - Perpendicular lines: `perp-guess`, `perp-turn`, `corner-guess`, `your-turn`, `your-turn-why`.
  - Slope and intercept as rate and start: `pool`, `pool-guess`, `pool-line`, `resolve`.
- Examples: the pool (2 h: 3 ft, 6 h: 6 ft); A(−2, 4), B(4, 1); (1, 1) with slope ½; (2, −3) with slope −⅓; (−1, 1) and
  (2, 7); slope −2, intercept 5; 4y + 3x = 8; (4, −1); 2x − 5y − 10 = 0; y = ⅓x + b; 4x − 2y = 5 through (−3, 1); slope ⅔
  turned; P(2, 1), R(8, 3), Q(6, 9); through (3, 1) perpendicular to 3x − 2y = 8.
- Where students go wrong:
  - Run over rise instead of rise over run; subtracting the coordinates in different orders on top and bottom.
  - Sign slips with a negative coordinate: x − (−1) written as x − 1.
  - Reading the slope from Ax + By = C without solving for y (4y + 3x = 8 has slope −3/4, not 3).
  - Calling a vertical line's slope 0, or writing the vertical line through (4, −1) as y = 4.
  - Perpendicular slope: taking the reciprocal but not the opposite, or the opposite but not the reciprocal.
  - Using the given point's y as the intercept b.
- Background:
  - Carpenters call a roof's slope its pitch and engineers call a road's slope its grade: a road that climbs 6 ft in
    100 ft has grade 6/100, or 6%. (Our numbers.)
  - The section proves the perpendicular condition with the Pythagorean Theorem: for y = m₁x and y = m₂x, the points
    A(1, m₁) and B(1, m₂) make a right angle at O exactly when OA² + OB² = AB², that is (1 + m₁²) + (1 + m₂²) = (m₂ − m₁)²,
    which simplifies to m₁m₂ = −1.
  - A family with one point and different slopes: y = m(x − 3) + 2 passes through (3, 2) for every m.
  - Two-intercept form: a line with intercepts a and b (both nonzero) is x/a + y/b = 1; for 2x − 5y − 10 = 0 that is
    x/5 + y/(−2) = 1.
  - Slope as a rate in other settings: a car loses the same value each year (linear depreciation); a cricket's chirp rate
    grows steadily with temperature. In each, the slope is "change in output per unit of input" with units, and the
    intercept is the value at input 0.

**Summary** (`src/summary.js`).
- key: `y - y_1 = m(x - x_1)`, with `y - y_1` pink and `x - x_1` gold (rise and run), and the one-line `m = \dfrac{\text{rise}}{\text{run}}` beside it.
- keep: (1) "Slope = rise over run, the same between any two points of a line; vertical lines have no slope." (2) "A point and a slope give the line: y − y₁ = m(x − x₁), or y = mx + b with b the y-intercept." (3) "Parallel: equal slopes. Perpendicular: slopes multiply to −1."
- hero: the pool plane: the two readings pop, the gold run and pink rise draw, the line extends back to the y-axis and
  (0, 1.5) pops blue (about 2.6 s).
- strip: none.
- parts: "How deep at the start?" `pool`; "Slope" `plot` (still `any-two`); "Equations of lines" `four-lines` (still
  `either-point`); "Slope-intercept form" `slope-intercept` (still `solve-for-y`); "Every line" `vertical-guess` (still
  `intercepts`); "Parallel lines" `family` (still `parallel-guess`); "Perpendicular lines" `perp-guess` (still
  `corner-guess`); "Your turn" `your-turn` (still `your-turn-why`).
- guesses: `pool-guess` (see `resolve`), `slope-guess`, `two-points-guess`, `read-guess`, `vertical-guess`,
  `intercepts-guess`, `parallel-guess`, `perp-guess`, `corner-guess`, `your-turn`
  (`opts: { right: 'y = −⅔x + 3', tried: 'another answer first' }`, see `your-turn-why`).

---


### 3.11 `ap-01-11-solving-equations-and-inequalities-graphically`: Solving Equations and Inequalities Graphically

**Quote** (`quotes.json` key `ap-01-11-solving-equations-and-inequalities-graphically`; Hamming appears nowhere else in either course):
- text: "The purpose of computing is insight, not numbers."
- who: "Richard W. Hamming (1915–1998)"
- source: "Numerical Methods for Scientists and Engineers, 1962 (the book's motto)"
- attributed: false
- ask: "A graph gives the solutions of x² − 6x + 7 = 0 only as about 1.59 and 4.41. What insight does it give that the two numbers don't?"
- answer: "It shows why there are two: the U dips below the x-axis and comes back up. Raise it and the two crossings merge into one, then vanish, which is why a quadratic can have 2, 1 or 0 real solutions."

**From the course book.**
- The worked example solving an equation on an interval, with a cube on one side and a square root on the other, read
  from its graph by zooming; and the section's note that the same equation has two more solutions outside that interval.
  Used as the HOOK (`two-sides`, `count-guess`), in `interval`, `zoom-in`, `hidden` and `resolve`, with
  x³ − 8x² + 16x = 3√x (D1.11.1). Its solutions: 0, ≈ 0.04, ≈ 2.64, ≈ 5.15.
- The section's opening comparison of the algebraic and graphical methods, with a linear example done both ways, and its
  remark that algebra gives exact answers and graphs approximate ones. Used in `two-methods`, `zero-card`,
  `approx-exact`, with 2x − 5 = 2.
- The worked example solving three quadratics both ways (two, one and no real solutions). Used in `three-quads`,
  `c-explore`, `why-count`, `approx-exact`, with x² − 6x + c = 0 for c = 7, 9, 11.
- The worked example graphing both sides of an equation and reading where they meet, and its remark that one could
  instead move every term to one side. Used in `lines-guess`, `intersect`, `one-graph` with 6 − 2x = 3x − 8.
- The section's text example solving a linear inequality both ways, and its three worked examples solving inequalities
  graphically (a quadratic against the axis, a quadratic against a line, a cubic). Used in `ineq-idea` (2x − 5 ≥ 2),
  `below-guess`, `below`, `strict-guess` (x² − 2x − 3), `two-graph-guess`, `two-graph`
  (2.5x² + 0.5x − 2 ≤ 1 − 1.5x), `cubic-guess`, `cubic` (x³ − 4x² ≥ −2). The cubic example again, with its inequality
  turned to ≤ and whole-number crossings, is the YOUR TURN (x³ − 2x² − x ≤ −2, D1.11.3).
- Left out (to the guide): all calculator wording (no "trace", "zero" or "intersect" commands; the lesson's camera does
  the zooming); the side notes on two mathematicians; the applications on a manufacturer's profit and how far one can
  see from a ship; equations with fractional powers on an interval; the false roots that squaring both sides can add
  (1.5 taught them; its your turn was a root equation).

**Arc.**
- Hook: how many solutions has x³ − 8x² + 16x = 3√x? (beats 2–3; held). Partly seen in `interval` (13: two crossings
  between 1 and 6) and `zoom-in` (14); resolved in `hidden` (25) and `resolve` (26): four, two of them hidden near 0.
- Confession: none (nothing is taken back: the lesson never says the first window shows every solution; D1.11.6).
- Your turn (`your-turn`, 23): solve x³ − 2x² − x ≤ −2, typed in interval notation (needs-g3 K1); its graph's crossings
  −1, 1 and 2 are given. Answer (−∞, −1] ∪ [1, 2]. Tempting wrong answer: [−1, 2], "≤ 0 is between the crossings", the
  rule that was right for the U in `below-guess`, carried over to a cubic. Explained in `your-turn-why` (24) with the graph,
  which is above the axis between −1 and 1 and below it far to the left.
- Takeaway (27); teaser (28): 1.12's hook, a book moved from 1 m to 3 m from a lamp. (Next: Modeling Variation.)

**Colors.**

| Quantity | Color |
| --- | --- |
| the first graph (y = one side, or y = everything moved to one side), the axes, results once settled | white |
| the second graph (the other side of the equation) | lavender |
| x-values read from a graph: the gold dashed drop from a crossing to the x-axis and its number (≈ 2.64) | gold |
| heights: where two graphs meet (0.4), and c in y = x² − 6x + c (it moves the graph up and down) | pink |
| revealed solutions: crossing dots, the part of a graph that solves an inequality, the interval on the x-axis | blue |
| grid, axis numbers, notes, the tempting interval [−1, 2] in `your-turn-why` | gray |

- A blue part of a graph is an `AP.curve` copy (width 5) restricted with `domain`, drawn over the white one. Blue turns
  white when the next beat starts (the §2.3 merge rule).
- Intervals on the x-axis use `AP.line` overlaid on the plane's x-axis (D1.11.2): `AP.line(scene, { y: 0, span: [−100, 100],
  numbers: false, ticks: { every: 1e6 }, arrows: false, z: 3 })`, never `show()`n (the plane's own axis shows), and
  `L.interval(id, [a, b], { open, color: blue, lift: 0 })`. On an infinite end the bar runs to the stage edge with an
  arrowhead.

**World** (world units: plane units; y up). Every figure is `AP.plane` plus `AP.curve`s; bases in `FIG`:
`hook = x => x*(x−4)**2` (white), `root3 = x => 3*Math.sqrt(x)` (lavender), `hookD = x => x*(x−4)**2 − 3*Math.sqrt(x)`,
`sq = x => x*x`, `lin = x => x`, `cubic = x => x**3 − 4*x**2 + 2`, `par = x => 2.5*x*x + 0.5*x − 2`,
`yt = x => (x + 1)*(x − 1)*(x − 2)`. Readings in gold,
rounded to two decimals as the section does (D1.11.4).
- `two-sides`, `count-guess`: y = x³ − 8x² + 16x (white) and y = 3√x (lavender), labels at their right ends. Box
  (−1, −1.5)–(6.5, 11).
- `two-methods`, `zero-card`, `ineq-idea`: y = 2x − 7; crossing (3.5, 0). Box (−1, −3)–(6, 5).
- `three-quads`, `c-explore`, `why-count`, `approx-exact`: y = x² − 6x + c (`sq` with `h: 3, k: c − 9`), c = 7 at first;
  in `c-explore` a `CH10.handle` `c` on the vertex, projected on (3, −4)–(3, 3), snap 0.5 (start (3, −4), c = 5); a live
  label `y = x^2 - 6x + c` with c pink; `CH10.readout` rows `c` (pink) and `crossings` (white: 2, 1 or 0). Box
  (−1, −5)–(7, 8).
- `lines-guess`, `intersect`, `one-graph`: y = 6 − 2x (white), y = 3x − 8 (lavender), the meeting point (2.8, 0.4); in
  `one-graph`, y = 14 − 5x (white) while the two lines dim to gray. Box (−1, −4)–(5, 8).
- `interval`, `zoom-in`: y = x³ − 8x² + 16x − 3√x on the window x ∈ [1, 6] (curve `domain: [1, 6]`), box
  (0.5, −7)–(6.3, 7); `zoom-in` frames (2.4, −0.6)–(2.9, 0.6), then (2.62, −0.06)–(2.66, 0.06), then back, then
  (5.13, −0.06)–(5.17, 0.06), then back.
- `below-guess`, `below`, `strict-guess`: y = x² − 2x − 3 (vertex (1, −4)); box (−3, −5)–(5, 6).
- `two-graph-guess`, `two-graph`: y = 2.5x² + 0.5x − 2 (white), y = 1 − 1.5x (lavender), crossings (−1.57, 3.35) and
  (0.77, −0.15) labeled; box (−3, −3)–(2.5, 6).
- `cubic-guess`, `cubic`: y = x³ − 4x² + 2, crossings ≈ −0.66, 0.79, 3.87 (gold); box (−2, −9)–(5, 5).
- `your-turn-why`: y = x³ − 2x² − x + 2 (`yt`, white), crossings −1, 1, 2 (gold); its high point near (−0.22, 2.11), its
  low point near (1.55, −0.63); a gray dot (0, 2) with the gray note "y = 2 > 0"; the tempting [−1, 2] as a gray dashed bar
  at y = −2.6 from x = −1 to x = 2, labeled `[-1,\ 2]` in gray. Box (−2.5, −3.5)–(3.2, 3.5).
- `hidden`, `resolve`: y = x³ − 8x² + 16x − 3√x on its whole domain; box (−1, −7.5)–(6.5, 7.5); `hidden` zooms to
  (−0.01, −0.2)–(0.05, 0.08) with `ctx.frame` (about ×50; D1.11.5), where the dip's lowest point is (0.009, −0.14) and the
  crossing (0.036, 0).
- `teaser`: a lamp (our sketch: a shade and a bulb) at (0, 2), a book (an upright rectangle 0.3 × 1.2) at x = 1 then x = 3,
  a light meter readout (HUD) "900 lux", then "?". Box (−1, −0.5)–(4, 3.5).
- Every other beat has no world figure (`figure: null`).
- **Phones.** Sideways (844×390, 812×375) the equation column sits beside the plane as on laptops; upright (360×740) it
  sits above the plane, and each box is framed in the space below it. The upright stage is the better fit for the tall
  boxes (`interval`, `zoom-in`'s steps, `hidden`'s ×50 view, which is about 4.7 times as tall as wide); sideways they are
  framed by height and centered, with empty black on both sides. In `three-quads` the three equations stack with their gray
  notes to their right (upright: under each line, at 24 px). Every gold reading sits under the x-axis with a leader line
  to its crossing; in `cubic-guess`, `cubic` and `your-turn-why` upright, where 0.79 and 1, 2 crowd, the readings alternate
  above and below the axis. Meeting-point labels (`lines-guess`, `two-graph-guess`) sit outside the curves, on the side
  away from the other graph. Options are KaTeX text at least 20 px (never shrunk); on upright phones the three boxes
  stack.

**Habits.**
- (a) Need → idea → do. Need (solve an equation no rule untangles) → idea (a solution is where y = 0, or where two graphs
  meet) → do (`zero-card`, `intersect`, `zoom-in`). Inequalities: need (which x's make one side bigger) → idea (above or
  below the axis, or one graph above the other) → do (`below`, `two-graph`, `cubic`). The hook: need (count every
  solution) → idea (look in every part of the picture) → do (`hidden`, `resolve`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['c', pink, 'three-quads'…'why-count']`;
  `['2.8', gold, 'lines-guess'…'one-graph']`, `['0.4', pink, same]`; `['x-intercepts', white]` never tinted;
  `['[-1, 3]', blue, 'below']`; `['[-1, 2]', gray, 'your-turn-why']`; `['four', blue, 'resolve']`.
  At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines):
  - `two-methods`: `2x - 5 = 2` → `2x = 7` (−5 slides across and becomes +5, merging with 2, `key`) →
    `x = \tfrac{7}{2} = 3.5` (an `AP.sym.arrow` from the 2 under both sides; 3.5 blue). Three lines.
  - `zero-card`: `2x - 5 = 2` → `2x - 7 = 0` (the 2 slides across, `key`) → `y = 2x - 7` (the 0 becomes y and moves to the
    front).
  - `why-count`: `y = x^2 - 6x + c` → `y = (x - 3)^2 + c - 9` (gray note "complete the square") with `c - 9` pink.
  - `intersect`: `6 - 2x = 3x - 8` → `14 = 5x` (−2x and −8 slide across, `key`) → `x = \tfrac{14}{5} = 2.8` (gold); then the
    first two lines collapse and one check line forms under `x = 2.8`: `6 - 2(2.8) = 0.4 = 3(2.8) - 8` (0.4 pink). At most
    three lines at any moment.
  - `one-graph` (the column clears to its first line): `6 - 2x = 3x - 8` → `(6 - 2x) - (3x - 8) = 0` → `14 - 5x = 0` → the graph y = 14 − 5x draws.
  - `below`: `x^2 - 2x - 3 = 0` → `(x + 1)(x - 3) = 0` → `x = -1 \text{ or } x = 3` (gold); the ends fly to the axis
    (`extra`) as the interval's dots.
  - `two-graph`: `2.5x^2 + 0.5x - 2 \le 1 - 1.5x` → `2.5x^2 + 2x - 3 \le 0` (1 and −1.5x slide across, signs flip) → the
    one-graph form draws (white) with the same two crossings.
  - `cubic-guess`: `x^3 - 4x^2 \ge -2` → `x^3 - 4x^2 + 2 \ge 0` (−2 slides across).
  - `your-turn-why`: `x^3 - 2x^2 - x \le -2` → `x^3 - 2x^2 - x + 2 \le 0` (−2 slides across and becomes +2, `key`) →
    `x^2(x - 2) - (x - 2) \le 0` (gray note "group") → `(x + 1)(x - 1)(x - 2) \le 0` (replaces the oldest line; three at
    most); the three factors' zeros fly to the axis (`extra`) as the gold −1, 1, 2.
- (d) Live and morphing figures:
  - `c-explore` (live; claim: raising the U changes 2 crossings to 1 to 0): the learner drags the vertex; the curve,
    the live equation, the readout and the crossing dots (blue, at the current x-intercepts) follow.
  - `zoom-in`, `hidden` (camera moves): the plane's grid and numbers re-space; the curve is resampled at each scale, so the
    dip near 0 is drawn true at every zoom (§ "a graph that lies").

**Beats.**

**2 · `two-sides`** · scene · HOOK
- Source: the worked example solving an equation with a cube and a square root on an interval (equation changed).
- Screen: `x^3 - 8x^2 + 16x = 3\sqrt{x}` writes at the top; the plane draws; the left side's graph (white) and the right
  side's (lavender) draw with their labels.
- Learn: "Solve x³ − 8x² + 16x = 3√x. No rule of algebra gets x alone here. But we can draw each side and see where they're equal."
- Teach: "Watch both sides of the equation draw."
- Ask: "What does the picture show?" / Answer: "The graphs of y = x³ − 8x² + 16x and y = 3√x. Wherever they meet, the two sides are equal."

**3 · `count-guess`** · guess · held
- Source: the same worked example and its note about solutions outside the interval.
- Do: `W.options` `n2` "2 solutions", `n3` "3 solutions", `n4` "4 solutions". Saved; judged in `resolve`.
- Learn: "How many solutions does the equation have?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll learn to read solutions from graphs, then come back and look closely."
- Ask: "How many real solutions has x³ − 8x² + 16x = 3√x?" / Answer: "Held until the end of the lesson: four (0, ≈ 0.04, ≈ 2.64, ≈ 5.15); two hide near 0."

**4 · `two-methods`** · reveal
- Source: the section's comparison of the algebraic and graphical methods (its example changed).
- Screen: the hook fades; the TMT of `two-methods` in the equation column; the plane with y = 2x − 7 on the other side.
- Learn: "Two ways to solve 2x − 5 = 2. Algebra moves terms until x stands alone: x = 7/2. Or graph y = 2x − 7 and look where y is 0."
- Teach: "Watch the algebra, then find the crossing."
- Ask: "What are the two methods of solving an equation?" / Answer: "The algebraic method isolates x by the rules of algebra (x = 7/2); the graphical method graphs one side minus the other and reads where the graph crosses the x-axis."

**5 · `zero-card`** · reveal
- Source: the same comparison.
- Screen: the TMT of `zero-card`; the crossing (3.5, 0) pops blue with a gold "3.5"; `CH10.card` "Solving an equation graphically".
- Learn: "On the x-axis y = 0, so the crossing's x makes 2x − 7 = 0. Solutions are x-intercepts: move every term to one side, graph, read."
- Teach: "Read the card."
- Ask: "Why are the solutions of an equation the x-intercepts of a graph?" / Answer: "Rewrite the equation as (expression) = 0 and graph y = expression; at an x-intercept y = 0, so that x makes the expression 0."

**6 · `three-quads`** · scene
- Source: the worked example solving three quadratics both ways (equations changed).
- Screen: three lines `x^2 - 6x + 7 = 0`, `x^2 - 6x + 9 = 0`, `x^2 - 6x + 11 = 0` (the 7, 9, 11 pink) with gray notes
  "3 ± √2", "3", "no real solution"; the plane with y = x² − 6x + 7.
- Learn: "These three differ only in the last number, c. The quadratic formula gives two solutions, then one, then none. What do the graphs do?"
- Teach: "Compare the three equations."
- Ask: "How many real solutions do x² − 6x + c = 0 have for c = 7, 9 and 11?" / Answer: "Two (3 ± √2), one (3) and none: the discriminant 36 − 4c is 8, 0 and −8."

**7 · `c-explore`** · explore
- Source: the same worked example (its three graphs).
- Screen: the handle on the vertex, the live equation, the readout and the counter.
- Do: `CH10.handle` `c` (projected on (3, −4)–(3, 3), snap 0.5, start (3, −4)); `CH10.readout` rows `c`, `crossings`.
- Done: the curve set to c = 7, c = 9 and c = 11, in any order (gray counter "○ c = 7 ○ c = 9 ○ c = 11", each ○ turning ●).
- Learn: "Drag the lowest point up and down; that changes c. Find c = 7, 9 and 11, and count where the graph crosses the x-axis."
- Teach: "Drag the white dot up and down."
- After (done): "Dipping below the axis: two crossings. Touching it: one. Above it: none. That's 2, 1 and 0 solutions."
- Ask: "How does c change the number of x-intercepts of y = x² − 6x + c?" / Answer: "Raising c lifts the U: at c = 7 it crosses twice, at c = 9 it touches at x = 3, at c = 11 it misses the axis, so 2, 1 and 0 real solutions."

**8 · `why-count`** · reveal
- Source: the same worked example (why a quadratic has 2, 1 or 0 solutions).
- Screen: the TMT of `why-count`; the curve steps through c = 7, 9 and 11 (1 s each, ending at 9); a pink dashed segment
  from the axis to the lowest point, labeled with its height c − 9 = −2, then 0 (the segment shrinks to a pink dot on the
  axis), then 2.
- Learn: "Completing the square, y = (x − 3)² + c − 9: the lowest point is at height c − 9. Below 0: two crossings; at 0, one; above, none."
- Teach: "Watch the lowest point's height."
- Ask: "Why does c = 9 give exactly one solution?" / Answer: "y = (x − 3)² + c − 9 has its lowest point at height c − 9; for c = 9 that is 0, so the U touches the x-axis only at x = 3."

**9 · `approx-exact`** · scene
- Source: the section's remark that algebra is exact and a graph approximate.
- Screen: the curve at c = 7; gold readings "≈ 1.59" and "≈ 4.41" at the crossings; beside them the lines
  `3 - \sqrt{2} = 1.5857\ldots` and `3 + \sqrt{2} = 4.4142\ldots`.
- Learn: "The graph says about 1.59 and 4.41. Algebra says exactly 3 − √2 and 3 + √2. Graphs are quick and show the picture; algebra is exact."
- Teach: "Compare the readings with the exact values."
- Ask: "What does each method give for x² − 6x + 7 = 0?" / Answer: "The graph gives approximations, x ≈ 1.59 and x ≈ 4.41; algebra gives the exact 3 ± √2. Each has its use: a builder wants 4.41, a proof wants 3 + √2."

**10 · `lines-guess`** · guess
- Source: the worked example graphing both sides of an equation (equation changed).
- Screen: `6 - 2x = 3x - 8`; the plane with y = 6 − 2x (white) and y = 3x − 8 (lavender) meeting at a white dot labeled
  `(2.8,\ 0.4)`.
- Do: `W.options` (`tex: true`) `x28` "$x = 2.8$", `x04` "$x = 0.4$", `both` "$x = 2.8$ and $x = 0.4$".
- Check: right `x28`; wrong `x04`.
- Learn: "Graph each side of 6 − 2x = 3x − 8. The lines meet at (2.8, 0.4). What is the solution?"
- Teach: "Tap one of the three boxes below."
- After (`x28`): "Right: at x = 2.8 both sides equal 0.4. The solution is the x where the graphs meet."
- After (`x04`): "0.4 is the height where they meet: the value of both sides. The solution is the x there, 2.8."
- After (`both`): "There's one unknown, x. The point (2.8, 0.4) says: at x = 2.8 both sides equal 0.4."
- Ask: "What does the meeting point (2.8, 0.4) tell us about 6 − 2x = 3x − 8?" / Answer: "x = 2.8 is the solution: there the two sides have the same value, 0.4."

**11 · `intersect`** · reveal
- Source: the same worked example (algebra and graph agree).
- Screen: a gold dashed drop from (2.8, 0.4) to (2.8, 0) with a gold "2.8"; the TMT of `intersect`.
- Learn: "Algebra agrees: 14 = 5x, so x = 2.8. Where two graphs meet, their heights match, so the two sides are equal there."
- Teach: "Follow the gold line down to the x-axis."
- Ask: "Why is the x of the meeting point the solution?" / Answer: "At that x the two graphs have the same height, so 6 − 2x and 3x − 8 are equal there; algebra gives 5x = 14, x = 2.8."

**12 · `one-graph`** · reveal
- Source: the same worked example's remark that one could move every term to one side.
- Screen: the two lines dim gray; the TMT of `one-graph`; y = 14 − 5x draws (white) and crosses the x-axis at the same gold 2.8.
- Learn: "Or subtract one side from the other: 14 − 5x = 0. Its graph crosses the x-axis at the same x, 2.8. Both pictures give one answer."
- Teach: "Watch the new line cross at 2.8."
- Ask: "How do the two graphical methods compare?" / Answer: "Graphing both sides and reading where they meet, or graphing their difference and reading where it is 0, give the same x: the difference is 0 exactly where the sides are equal."

**13 · `interval`** · scene
- Source: the worked example solving an equation on an interval (the hook's equation).
- Screen: the TMT `x^3 - 8x^2 + 16x = 3\sqrt{x}` → `x^3 - 8x^2 + 16x - 3\sqrt{x} = 0`; the plane, then
  y = x³ − 8x² + 16x − 3√x drawn for 1 ≤ x ≤ 6 only, with gray marks at x = 1 and x = 6.
- Learn: "Back to our hard equation, moved to one side. Graph it for x from 1 to 6. In that window it crosses the x-axis twice."
- Teach: "Find the two crossings in the window."
- Ask: "How many solutions has the equation between 1 and 6?" / Answer: "Two: the graph of y = x³ − 8x² + 16x − 3√x crosses the x-axis twice for 1 ≤ x ≤ 6."

**14 · `zoom-in`** · scene
- Source: the same worked example (zooming in to read the solutions).
- Screen: the camera zooms twice into the left crossing; the plane's numbers re-space (step 0.1, then 0.01); a gold "2.64";
  back out, the same into the right crossing: "5.15"; back out with both gold readings on the axis.
- Learn: "Zoom in on a crossing and the grid gets finer, so we can read more digits: x ≈ 2.64, then x ≈ 5.15."
- Teach: "Watch the grid as the view zooms in."
- Ask: "How do we read a solution to two decimals from a graph?" / Answer: "Zoom in on the crossing until the grid lines are 0.01 apart; the crossings are at x ≈ 2.64 and x ≈ 5.15."

**15 · `ineq-idea`** · reveal
- Source: the section's text example solving a linear inequality both ways (numbers changed).
- Screen: y = 2x − 7 returns; its part from x = 3.5 on turns blue; the interval `[3.5,\ \infty)` grows on the x-axis (closed
  dot, arrow right) with its KaTeX beside; `CH10.card` "Solving an inequality graphically".
- Learn: "Inequalities too: 2x − 5 ≥ 2 means y = 2x − 7 is 0 or more. Keep the x's where the graph is on or above the axis: [3.5, ∞)."
- Teach: "Read the card."
- Ask: "How do you solve 2x − 5 ≥ 2 graphically?" / Answer: "Move every term to one side, 2x − 7 ≥ 0, graph y = 2x − 7, and keep the x's where the graph is on or above the x-axis: [3.5, ∞)."

**16 · `below-guess`** · guess
- Source: the worked example solving a quadratic inequality graphically (inequality changed).
- Screen: `x^2 - 2x - 3 \le 0` and the graph of y = x² − 2x − 3.
- Do: `W.options` (`tex: true`) `r` "$[-1,\ 3]$", `w1` "$(-\infty,\ -1] \cup [3,\ \infty)$", `w2` "$(-1,\ 3)$".
- Check: right `r`; wrong `w1`.
- Learn: "Solve x² − 2x − 3 ≤ 0 from its graph. Which x's make it true?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: from −1 to 3 the graph is on or below the axis. The ends count, since 0 ≤ 0."
- After (`w1`): "There the graph is above the axis, where y > 0. On or below means between: [−1, 3]."
- After (`w2`): "At −1 and 3, y = 0, and 0 ≤ 0 is true, so the ends are included: [−1, 3]."
- Ask: "Solve x² − 2x − 3 ≤ 0." / Answer: "[−1, 3]: the graph is on or below the x-axis from x = −1 to x = 3, ends included because there y = 0."

**17 · `below`** · reveal
- Source: the same worked example.
- Screen: the TMT of `below`; the graph's part between −1 and 3 turns blue; the ends fly to the axis; the interval [−1, 3]
  (solid dots) grows on the x-axis.
- Learn: "The ends are where y = 0: (x + 1)(x − 3) = 0 gives −1 and 3. Between them the U is below the axis. So: [−1, 3]."
- Teach: "Watch the blue part drop onto the axis."
- Ask: "Where do the ends of the solution come from?" / Answer: "From the equation x² − 2x − 3 = 0, whose solutions −1 and 3 are where the graph crosses the axis; the inequality then keeps the stretch where the graph is below."

**18 · `strict-guess`** · guess
- Source: the same worked example (the other side of the axis).
- Do: `W.options` (`tex: true`) `r` "$(-\infty,\ -1) \cup (3,\ \infty)$", `w1` "$(-\infty,\ -1] \cup [3,\ \infty)$", `w2` "$(-1,\ 3)$".
- Check: right `r`; wrong `w1`.
- Learn: "Now x² − 2x − 3 > 0. Which x's make it true?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: strictly above the axis is outside −1 and 3, and the ends, where y is 0, are left out."
- After (`w1`): "At −1 and 3, y = 0, and 0 > 0 is false: open ends, written with parentheses."
- After (`w2`): "Between −1 and 3 the graph is below the axis. > 0 means above: outside them."
- Then: the two outer parts of the graph turn blue; two intervals with hollow dots and arrows grow on the axis.
- Ask: "Solve x² − 2x − 3 > 0." / Answer: "(−∞, −1) ∪ (3, ∞): the graph is strictly above the x-axis outside −1 and 3; the ends, where y = 0, are not included."

**19 · `two-graph-guess`** · guess
- Source: the worked example solving an inequality with two graphs (numbers changed).
- Screen: `2.5x^2 + 0.5x - 2 \le 1 - 1.5x`; the white parabola, the lavender line, their meeting points labeled
  `(-1.57,\ 3.35)` and `(0.77,\ -0.15)`.
- Do: `W.options` (`tex: true`) `r` "$[-1.57,\ 0.77]$", `w1` "$(-\infty,\ -1.57] \cup [0.77,\ \infty)$", `w2` "$[-0.15,\ 3.35]$".
- Check: right `r`; wrong `w2`.
- Learn: "Solve 2.5x² + 0.5x − 2 ≤ 1 − 1.5x. Where is the white graph on or below the lavender one?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: between the meeting points the parabola is under the line: about [−1.57, 0.77]."
- After (`w1`): "Outside the meeting points the parabola is above the line. On or below is between: [−1.57, 0.77]."
- After (`w2`): "Those are the heights where they meet. The solutions are x's: [−1.57, 0.77]."
- Ask: "Solve 2.5x² + 0.5x − 2 ≤ 1 − 1.5x." / Answer: "About [−1.57, 0.77]: between the x's of the two meeting points the parabola is on or below the line."

**20 · `two-graph`** · reveal
- Source: the same worked example (and the one-side method on it).
- Screen: the part of the parabola under the line turns blue; gold dashed drops from both meeting points; the interval on
  the axis; the TMT of `two-graph`; the one-side graph y = 2.5x² + 2x − 3 draws and crosses the axis at the same gold x's.
- Learn: "Drop the meeting points to the x-axis: the solution runs from about −1.57 to 0.77. Moved to one side, 2.5x² + 2x − 3 ≤ 0 says the same."
- Teach: "Follow the gold lines down to the axis."
- Ask: "Why do both pictures give the same interval?" / Answer: "The parabola is below the line exactly where their difference 2.5x² + 2x − 3 is below 0, so the meeting points are its x-intercepts."

**21 · `cubic-guess`** · guess
- Source: the worked example solving a cubic inequality graphically (inequality changed).
- Screen: the TMT of `cubic-guess`; the graph of y = x³ − 4x² + 2 with gold readings −0.66, 0.79, 3.87 at its crossings.
- Do: `W.options` (`tex: true`) `r` "$[-0.66,\ 0.79] \cup [3.87,\ \infty)$", `w1` "$[3.87,\ \infty)$", `w2` "$(-\infty,\ -0.66] \cup [0.79,\ 3.87]$".
- Check: right `r`; wrong `w1`.
- Learn: "Solve x³ − 4x² ≥ −2. Moved to one side: x³ − 4x² + 2 ≥ 0. Where is this graph on or above the axis?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: the graph is above the axis in two stretches, so the answer is a union of two intervals."
- After (`w1`): "That's only the right stretch. Between −0.66 and 0.79 the graph is above the axis too."
- After (`w2`): "Those are the stretches below the axis, where y ≤ 0. We want y ≥ 0."
- Ask: "Solve x³ − 4x² ≥ −2." / Answer: "About [−0.66, 0.79] ∪ [3.87, ∞): x³ − 4x² + 2 is on or above the x-axis on those two stretches."

**22 · `cubic`** · reveal
- Source: the same worked example.
- Screen: the two stretches turn blue and drop onto the axis as two intervals (closed dots, the right one with an arrow); the
  KaTeX `[-0.66,\ 0.79] \cup [3.87,\ \infty)` beside.
- Learn: "Two blue stretches make a union: [−0.66, 0.79] ∪ [3.87, ∞), ends to two decimals. The graph shows every stretch at once."
- Teach: "Watch both stretches drop onto the axis."
- Ask: "What does the graph show that would be hard to find by algebra?" / Answer: "All three crossings (no factoring rule finds them) and which stretches lie above the axis, so the whole solution set at once."

**23 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example solving a cubic inequality graphically (inequality and numbers changed: ≤ in place of ≥,
  whole-number crossings; D1.11.3).
- Screen: `x^3 - 2x^2 - x \le -2` large on the left; under it a gray note: "The graph of y = x³ − 2x² − x + 2 crosses the
  x-axis at x = −1, 1 and 2." (it stands in for the graph, which the keypad leaves no room for, §2.6); the answer box and
  keypad.
- Do: `AP.answer` with `kind` `'interval'` (needs-g3 K1), `prompt` "Solve x³ − 2x² − x ≤ −2. Type the solution as
  intervals.", `answer` `(−∞,−1]∪[1,2]`, `form` `[]`; hints: `[−1,2]` → "Test x = 0: 0 ≤ −2 is false. A cubic isn't a U:
  between −1 and 1 this one is above the axis."; `[1,2]` → "That stretch is right, but left of −1 the cubic is below the
  axis too: it rises from far below."; `[−1,1]∪[2,∞)` → "Those are the stretches on or above the axis (≥ 0). We want on or
  below."; the ends message as the kit gives it (for `(−∞,−1)∪(1,2)`); fallback "Move −2 across: x³ − 2x² − x + 2 ≤ 0.
  Sketch the cubic through −1, 1 and 2; keep where it's on or below the axis."
- Check: right keys `(`, `−`, `∞`, `,`, `−`, `1`, `]`, `∪`, `[`, `1`, `,`, `2`, `]`, `check`; wrong keys `[`, `−`, `1`, `,`,
  `2`, `]`, `check`.
- Learn: "Your turn. Solve x³ − 2x² − x ≤ −2. Move every term to one side, sketch the cubic through its crossings, and read the stretches."
- Teach: "Type the answer, then press Check."
- Ask: "Solve x³ − 2x² − x ≤ −2." / Answer: "(−∞, −1] ∪ [1, 2]: moved to one side it is x³ − 2x² − x + 2 ≤ 0, and that cubic, which crosses at −1, 1 and 2, is on or below the x-axis left of −1 and from 1 to 2; ≤ keeps the ends."

**24 · `your-turn-why`** · reveal
- Source: the same worked example (reading the stretches from the graph).
- Screen: the plane of *World*; the TMT of `your-turn-why`; the cubic draws from the left; the gold crossings land; the
  stretches x ≤ −1 and 1 ≤ x ≤ 2 turn blue and drop onto the axis as `(-\infty,\ -1]` (arrow left) and `[1,\ 2]` (solid
  dots), with the blue KaTeX `(-\infty,\ -1] \cup [1,\ 2]`; then the gray dashed bar [−1, 2], the gray dot (0, 2) and its note.
- Learn: "This cubic rises from far below and crosses at −1, 1, 2. On or below the axis: left of −1 and from 1 to 2. Not [−1, 2]: at 0, y = 2."
- Teach: "Compare the blue stretches with the gray bar."
- Ask: "Why is [−1, 2] not the solution?" / Answer: "'Between the crossings' is the rule for a U, whose middle dips below the axis. This cubic is above the axis between −1 and 1 (at x = 0, y = 2, and 2 ≤ 0 is false) and below it everywhere left of −1, so the solution is (−∞, −1] ∪ [1, 2]."

**25 · `hidden`** · reveal
- Source: the worked example on an interval and its note that the equation has two more solutions outside it.
- Screen: y = x³ − 8x² + 16x − 3√x on its whole domain; the view zooms about ×50 into the corner at the origin: the graph
  starts at (0, 0), dips below the axis and crosses back at a gold "≈ 0.04".
- Learn: "Our window from 1 to 6 hid something. Zoom into the corner at 0: the graph starts at 0, dips below the axis and comes back up at x ≈ 0.04."
- Teach: "Watch the corner near 0 as we zoom."
- Ask: "What does zooming in near x = 0 show?" / Answer: "Two more solutions: x = 0 (both sides are 0) and x ≈ 0.04, where the graph dips below the axis and comes back; in the first view they were about a pixel apart."

**26 · `resolve`** · reveal · HOOK RESOLVED (judges `count-guess`)
- Source: the same worked example.
- Screen: the view zooms back out; four blue dots on the axis with gold readings 0, ≈ 0.04, ≈ 2.64, ≈ 5.15; the
  `count-guess` boxes return with the saved pick and "4 solutions" framed blue (✓ if picked).
- Learn: "Four solutions: 0, about 0.04, 2.64 and 5.15. Two were hiding in a corner. A graph shows only what its window shows."
- Teach: "Compare your guess with the blue answer."
- Ask: "How many solutions has x³ − 8x² + 16x = 3√x, and why did the first picture suggest fewer?" / Answer: "Four: 0, ≈ 0.04, ≈ 2.64, ≈ 5.15. The two near 0 are so close together that the first window drew them as one point at the origin; zooming in separates them."

**27 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Move everything to one side and graph it: the solutions are the x-intercepts. Or graph both sides: the solutions are the x's where they meet." / "For an inequality, keep the x's where the graph is above (≥ 0) or below (≤ 0) the axis; ends count only with ≤ or ≥." / "Graphs give approximate answers you can sharpen by zooming, and show every solution, if you look at the whole picture."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "Solutions are x-intercepts, or where two graphs meet; inequalities are read from where a graph is above or below; graphs are approximate but show the whole picture, and a window can hide solutions."

**28 · `teaser`** · scene · TEASER
- Source: none from this section: the next lesson's hook (D12's rule).
- Screen: the lamp, the book at 1 m and the meter reading 900 lux; the book slides to 3 m; the meter shows a gray "?".
- Learn: "Next: quantities that change together. A book 1 m from a lamp gets 900 lux of light. Move it to 3 m: how much now?"
- Teach: "Next: Modeling Variation"
- Ask: "What question does the next lesson start from?" / Answer: "How the light on a book changes when it moves from 1 m to 3 m from a lamp: brightness varies inversely as the square of the distance."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `count-guess` | options (held) | `[data-opt="n4"]` | `[data-opt="n2"]` |
| `c-explore` | explore | `h.drag([3,-4],[3,-2])`, `h.drag([3,-2],[3,0])`, `h.drag([3,0],[3,2])` | none |
| `lines-guess` | options | `[data-opt="x28"]` | `[data-opt="x04"]` |
| `below-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `strict-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `two-graph-guess` | options | `[data-opt="r"]` | `[data-opt="w2"]` |
| `cubic-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `your-turn` | answer | keys `( − ∞ , − 1 ] ∪ [ 1 , 2 ]`, then `check` | keys `[ − 1 , 2 ]`, then `check` |

`figure`: each beat's *World* box (for `zoom-in` and `hidden`, the box the beat starts and ends on), `null` for
`your-turn`, `takeaway`.

**Teacher's guide.**
- Big idea (about 25 minutes): an equation's solutions are the x-intercepts of one graph, or the x's where two graphs
  meet, and an inequality's solutions are where a graph is above or below the axis. Graphs solve what algebra can't,
  approximately, and show how many solutions there are, provided we look at the whole picture.
- Concepts and how they're covered:
  - Algebraic versus graphical method; solutions as x-intercepts: `two-methods`, `zero-card`.
  - Two, one or no real solutions of a quadratic: `three-quads`, `c-explore`, `why-count`.
  - Exact versus approximate: `approx-exact`, `zoom-in`.
  - Graphing both sides; the meeting point's x: `lines-guess`, `intersect`, `one-graph`.
  - Solving on an interval; zooming: `interval`, `zoom-in`, `hidden`.
  - Inequalities against the axis and against another graph; open and closed ends; unions: `ineq-idea`, `below-guess`,
    `below`, `strict-guess`, `two-graph-guess`, `two-graph`, `cubic-guess`, `cubic`, `your-turn`, `your-turn-why`.
  - The hook: `two-sides`, `count-guess`, `hidden`, `resolve`.
- Examples: x³ − 8x² + 16x = 3√x; 2x − 5 = 2 and 2x − 5 ≥ 2; x² − 6x + c = 0 for c = 7, 9, 11; 6 − 2x = 3x − 8;
  x² − 2x − 3 ≤ 0 and > 0; 2.5x² + 0.5x − 2 ≤ 1 − 1.5x; x³ − 4x² ≥ −2; x³ − 2x² − x ≤ −2.
- Where students go wrong:
  - Reading the y-coordinate of a meeting point as the solution.
  - Including the ends for a strict inequality, or leaving them out for ≤ and ≥.
  - Reading the stretches above the axis for a ≤ 0 inequality.
  - Trusting one window: solutions can sit outside it or too close together to see.
  - Carrying "≤ 0 means between the crossings" from a U to a cubic: for x³ − 2x² − x + 2 ≤ 0 they answer [−1, 2].
- Background:
  - Graphing calculators do the zooming with "zoom", "trace", "zero" and "intersect"; the lesson does it with its camera.
    Any graphing tool the class uses gives the same readings.
  - The discriminant from 1.5 counts the crossings: b² − 4ac > 0 two, = 0 one, < 0 none; for x² − 6x + c it is 36 − 4c.
  - An application: a company's monthly profit P(x) from making x items is often a polynomial with no easy roots; graphing
    y = P(x) shows the break-even point (where P crosses 0) and, against a line y = 15,000, the range of x with profit above
    $15,000. (Our framing; use the class's own numbers.)
  - Equations with fractional powers, such as x^{1/3} = x/4, are solved the same way: x = −8, 0, 8, where the graphs of
    y = x^{1/3} and y = x/4 meet.
  - Graphs also check algebra: squaring both sides of √(x + 5) = x − 1 gives x = 4 or x = −1, but the graphs of the two
    sides meet only at x = 4 (at −1 the sides are 2 and −2).
  - The hook's hidden pair: near 0, x³ − 8x² + 16x is about 16x, so 16x = 3√x gives √x = 3/16, x ≈ 0.035; the graph's
    reading 0.04 (more exactly 0.0365) agrees.

**Summary** (`src/summary.js`).
- key: `f(x) = 0 \iff \text{the graph of } y = f(x) \text{ crosses the x-axis}`, with the x-axis crossing's x gold.
- keep: (1) "Solutions of an equation are the x-intercepts of y = (one side − the other), or the x's where the two sides' graphs meet." (2) "An inequality keeps the x's where the graph is above or below the axis; ≤ and ≥ include the ends." (3) "Graphs give approximate solutions; zoom for digits, and look at the whole picture: a window can hide some."
- hero: the hook's one-side graph draws on its whole domain, two crossings pop blue, then the view zooms into the corner
  at 0 and the hidden dip and crossing appear (about 2.8 s).
- strip: none.
- parts: "How many solutions?" `two-sides`; "Solutions as x-intercepts" `two-methods` (still `zero-card`); "Two, one or none"
  `three-quads` (still `approx-exact`); "Where two graphs meet" `lines-guess` (still `one-graph`); "Zooming in" `interval`
  (still `zoom-in`); "Inequalities" `ineq-idea` (still `strict-guess`); "Two graphs and unions" `two-graph-guess` (still
  `cubic`); "Your turn" `your-turn` (still `your-turn-why`).
- guesses: `count-guess` (see `resolve`), `lines-guess`, `below-guess`, `strict-guess`, `two-graph-guess`, `cubic-guess`,
  `your-turn` (`opts: { right: '(−∞, −1] ∪ [1, 2]', tried: 'another answer first' }`, see `your-turn-why`).

---


### 3.12 `ap-01-12-modeling-variation`: Modeling Variation

**Quote** (`quotes.json` key `ap-01-12-modeling-variation`; Hooke appears nowhere else in either course):
- text: "Ut tensio sic vis; That is, The Power of any Spring is in the same proportion with the Tension thereof: That is, if one power stretch or bend it one space, two will bend it two, and three will bend it three, and so forward."
- who: "Robert Hooke (1635–1703)"
- source: "Lectures de Potentia Restitutiva, or of Spring, 1678"
- attributed: false
- ask: "Hooke says the force and the stretch grow together. What kind of variation is that, and what would its graph look like?"
- answer: "Direct variation: F = kx, where x is the stretch and k (the spring constant) the force per unit of stretch. Twice the force, twice the stretch; its graph is a line through the origin with slope k."

**From the course book.**
- The worked example on the apparent brightness of a light source, which varies directly as its luminosity and inversely
  as the square of the distance, with its parts asking how the brightness changes when the distance (and the luminosity)
  change. Used as the HOOK (a reading lamp, a book at 1 m then 3 m, 900 lux; D1.12.1), in `brightness`, `factor-guess`,
  `factor` (power doubled, distance cut to a third) and `resolve`.
- The section's text on why point sources obey inverse-square laws (light spread over a sphere). Used in `spread`, with our
  own drawing of windows 1, 2 and 3 units away (D1.12.5).
- The worked example on lightning and thunder (distance varies directly as the delay). Used in `storm`, `storm-k`,
  `direct-card`, `storm-line`, `storm-guess`, with 2 km at 6 s and a 15 s delay (units changed, D1.12.2).
- The section's text that the graph of direct variation is a line through the origin with slope k. Used in
  `storm-line` and `origin-guess`.
- The section's application on a car's stopping distance, which varies as the square of its speed. Used in
  `square-guess`, `square` (45 ft at 30 mi/h).
- The worked example on Boyle's law (pressure inversely proportional to volume). Used in `gas`, `squeeze-guess`,
  `inverse-card`, `pv-explore`, `pv-curve` (4 atm at 3 L), and in the YOUR TURN (3 atm at 8 L, squeezed to 6 L).
- The section's text on joint and combined variation, and the worked example writing Newton's law of gravity, with its
  graph of an inverse square. Used in `joint`, `gravity`, `gravity-graph`.
- Left out (to the guide): the frog project on shape and size; the applications on Hooke's law (in the quote only),
  printing costs, windmill power, a boat's drag, a plane's lift, Kepler's third law, the ideal gas law, skidding on a
  curve, loudness, a jet of water, a wire's resistance, cabbages, radiation, a lot's value, a pendulum, a campfire, a
  violin string, the spread of a disease and a star's distance.

**Arc.**
- Hook: a book 1 m from a lamp gets 900 lux; slid back to 3 m, how much light does it get? (beats 2–3; held). Explained
  in `spread` (25), resolved in `resolve` (26): a ninth, 100 lux.
- Confession: none (nothing is taken back; D1.12.9).
- Your turn (`your-turn`, 20): a gas at 3 atm fills 8 L and is squeezed to 6 L; its pressure is 4 atm. Tempting wrong
  answer: 2.25 atm, treating pressure as directly proportional to volume (3 · 6/8). Explained in `your-turn-why` (21).
- Takeaway (27); teaser (28): each model gives one output for each input, a function. (Next: Chapter 2, Functions; D1.12.7.)

**Colors.**

| Quantity | Color |
| --- | --- |
| a model's graph, the objects in the pictures (lamp, book, cylinder, masses), k once settled, results once settled | white |
| the input, on the across axis, and its numbers: time t, speed s, volume V, distance d (light) and r (gravity) | gold |
| the output, on the up axis, and its numbers: distance d (thunder), stopping distance D, pressure P, brightness B, force F | pink |
| an exponent: the 2 of s², d², r² | violet (periwinkle) |
| a second input beside the first: the lamp's power L, the second mass m₂ | lavender |
| revealed truths (k = 1/3, 5 km, 8 atm, the curve P = 12/V at its reveal, 18 times, 100 lux) | blue |
| notes, grid, axis numbers, light rays, the tempting direct line in `your-turn-why` | gray |

- In 1.12 a color names a variable's role in its model, input gold and output pink, matching the axes it sits on
  (D1.12.3). The one place this crosses Chapter 1's "pink is up": in `storm` the distance to the storm (the output d) is a
  horizontal brace along the ground, drawn pink; no across quantity is on stage in that beat except the timer, which is gold.
- Lux is written in words in captions and as "lux" on the meter; liters "L", atmospheres "atm", kilometers "km" on figures.

**World** (world units: plane units in the graphs, y up; meters in the lamp pictures). Planes are `AP.plane` with
lesson-local axis names (`FIG.axisNames`), curves `AP.curve`; bases `FIG.lin = x => x`, `FIG.inv = x => 1 / x`,
`FIG.inv2 = x => 1 / (x * x)` (`params.a` carries k), each with `domain: [0, ∞)` or `[0.02, ∞)`.
- `lamp`, `lamp-guess`, `resolve` (its first half): a floor line from (−0.5, 0) to (4, 0) (white); the lamp (our sketch: a
  shade and a bulb) with its bulb at (0, 2); the book an upright rectangle (1, 0.6)–(1.15, 1.8) (white outline, filled
  0.15), sliding to x = 3; four gray rays (opacity 0.4) from the bulb fanning past the book; a gold brace under the floor
  from 0 to the book, labeled "1 m" then "3 m"; a light meter readout (HUD, top right) "900 lux", then "?". Box
  (−1, −0.8)–(4, 3.5).
- `storm`: a cloud (our sketch) at (0, 5) with a lightning bolt to the ground at (0, 0); a listener (a stick figure) at
  (12, 0); a gold timer readout (HUD) "t = 0 s" counting to 6; then a pink brace along the ground from 0 to 12 labeled
  "2 km". Box (−2, −1.2)–(14, 6.5).
- `storm-line`, `storm-guess`: axis names "t (s)" gold and "d (km)" pink; the line d = t/3 from the origin (white);
  (6, 2) with legs run 3, rise 1 from (3, 1); after the guess (15, 5) blue. Box (−1, −0.8)–(16.5, 6).
- `origin-guess`: an empty plane (axes and grid) while the options are up; after the pick the three lines y = 2x,
  y = 2x + 3, y = x + 2 draw (white, the right one turning blue). Box (−3, −2)–(4, 8).
- `square-guess`, `square`: two pink bars (height 1): the 30 mi/h bar (0, 3)–(4.5, 4) labeled "45 ft", the 60 mi/h bar
  (0, 1)–(18, 2) labeled "180 ft", grown after the pick and split by gray ticks into four 4.5-long pieces; gold labels
  "30 mi/h" and "60 mi/h" left of the bars. 1 unit = 10 ft. Box (−3.5, 0)–(19, 5). Upright (under 700 px wide) the
  speed labels move above each bar's left end and the box becomes (−0.5, 0)–(19, 5.6), so a bar stays about 18 px tall.
- `gas`, `squeeze-guess`: a cylinder (0, 0)–(7, 2) open at the right (white); a piston (a bar with a rod) at x = 2V
  (V = 3 at first, so x = 6); about 30 gas dots (white, r 3) in random fixed spots scaled with the piston; a gold label
  "V = 3 L" under it and a pink gauge readout (HUD) "P = 4 atm". After the guess the piston slides to x = 3 (V = 1.5). Box
  (−1, −1)–(8, 3).
- `pv-explore`, `pv-curve`: axis names "V (L)" gold and "P (atm)" pink; the curve P = 12/V (white); a `CH10.handle` `V`
  on the V-axis, projected on (1, 0)–(12, 0), snap 0.5, start (3, 0); the point (V, 12/V) (white dot), a gold dashed drop to
  (V, 0) and a pink dashed one to (0, 12/V); the rectangle (0, 0)–(V, 12/V) filled white 0.12 with "PV = 12" at its center;
  a small cylinder in the top right, (6.5, 9)–(12.5, 11), its piston at x = 6.5 + 0.5V; `CH10.readout` rows `V` (gold),
  `P` (pink), `PV` (white). Box (−1, −1)–(13, 13).
- `gravity`: two balls, m₁ at (0, 0) radius 1 (white) and m₂ at (7, 0) radius 0.6 (lavender), names under them; a gold
  brace between their centers labeled r; two pink arrows from each ball toward the other labeled F. Box (−1.5, −1.8)–(8.5, 1.8).
- `gravity-graph`: axis names "r" gold and "F" pink; F = 1/r² (white, r > 0); points (1, 1) and (2, 0.25) with pink
  dashed heights and labels "1" and "1/4". Box (−0.5, −0.3)–(5.5, 2.4).
- `your-turn-why`: axis names as in `pv-explore`; the curve P = 24/V (blue); (8, 3) white and (6, 4) blue, each with its
  PV rectangle (white 0.12, "8 · 3 = 24", "6 · 4 = 24"); the gray dashed line P = 3V/8 from the origin through (8, 3) and
  the gray dot (6, 2.25) labeled "2.25". Box (−1, −1)–(13, 9).
- `spread`: the bulb at (0, 0); two gray rays from it through (1, ±0.5) to x = 3.2; white bars at x = 1, 2, 3 of heights
  1, 2, 3 (centered on y = 0), gold labels "1 m", "2 m", "3 m" under them; above each bar its window seen face-on,
  `AP.area` grids with 1 × 1, 2 × 2 and 3 × 3 tiles of side 0.4 (labels hidden), centered at (1, 2.2), (2, 2.4),
  (3, 2.6), each with a white count "1", "4", "9". Box (−0.5, −1.9)–(3.8, 3.6).
- `teaser`: the plane of `pv-curve` with P = 12/V (white) and the label `P = f(V)`; a gold dot slides along the V-axis
  from 2 to 6 and back, and a pink dot on the P-axis answers at 12/V, joined to it through the curve by the dashed drops.
  Box (−1, −1)–(13, 13).
- `joint`, `inverse-card`, `brightness`, `factor-guess`, `factor`, `your-turn`, `takeaway` have no world figure
  (`figure: null`).
- **Phones.** Sideways (844×390, 812×375) the equation column sits beside the figure as on laptops; upright (360×740) it
  sits above, and each box is framed in the space below. The light meter, timer and gauge readouts are HUD rows at the
  top right sideways and centered under the figure upright. The lamp scene and the storm are wide: upright they fill the
  width, and the "1 m"/"3 m" and "2 km" brace labels sit under the braces at 20 px. In `pv-explore` upright the small
  cylinder is hidden (the readout's V and P rows carry its meaning) so the handle and the rectangle keep the width; the
  "PV = 12" label moves above the rectangle when the rectangle is under 60 px wide. In `spread` upright the three windows
  keep tiles of at least 12 px. Options and cards never go below 20 px text; on upright phones the option boxes stack.

**Habits.**
- (a) Need → idea → do. Need (predict one quantity from another from one measurement) → idea (the ratio, or the
  product, stays fixed: find k once) → do (`storm-k`, `inverse-card`, `square`, `your-turn`). The hook: need (how much
  light at three times the distance) → idea (the light spreads over an area that grows as the square of the distance) →
  do (`factor`, `spread`, `resolve`).
- (b) Tint list (whole tokens; each beat clears the earlier ones): `['t', gold, 'storm-k'…'storm-guess']`,
  `['d', pink, same]`, `['k', white]` never tinted; `['V', gold, 'gas'…'pv-curve']`, `['P', pink, same]`;
  `['s^2', violet on the 2, 'square-guess'…'square']`; `['L', lavender, 'brightness'…'factor']`, `['d^2', gold d and
  violet 2, same]`; `['100', blue, 'resolve']`. At most three per caption.
- (c) Rewrite steps (`CH10.eqs`, one replace per step, 1–1.4 s; at most three lines):
  - `storm-k`: `d = kt` → `2 = k \cdot 6` (2 and 6 fly from the picture's brace and timer, `extra`) → `k = \tfrac{2}{6} = \tfrac{1}{3}`
    (blue) → `d = \tfrac{1}{3}t` (k flies back into the first line).
  - `storm-guess` (after the pick): `d = \tfrac{1}{3} \cdot 15` → `d = 5` (blue).
  - `square`: `D = ks^2` → `45 = k \cdot 30^2` → `45 = 900k` → `k = \tfrac{1}{20}`; then `D = \tfrac{1}{20} \cdot 60^2`
    → `D = \tfrac{3600}{20} = 180` (blue). The violet 2 flashes when 30² becomes 900.
  - `inverse-card`: `P = \dfrac{k}{V}` → `4 = \dfrac{k}{3}` (from the gauge and the label, `extra`) → `k = 4 \cdot 3 = 12`
    → `P = \dfrac{12}{V}`; note line `\dfrac{12}{1.5} = 8`.
  - `joint`: `z = kxy`; `z = k\dfrac{x}{y}` (two lines, no rewrite; gray notes "jointly" and "directly as x, inversely as y").
  - `gravity`: `F = G\dfrac{m_1 m_2}{r^2}` writes term by term as the caption names each part (m₂ lavender, r gold, 2 violet).
  - `brightness`: `B = k\dfrac{L}{d^2}` writes in three steps: `B = kL` → `B = k\dfrac{L}{d^2}` (the gray words "directly as L"
    and "inversely as d²" appear under each part).
  - `factor`: `B = k\dfrac{L}{d^2}` → `k\dfrac{2L}{(d/3)^2}` (2 and /3 fly in, `extra`) → `k\dfrac{2L}{d^2/9}` →
    `18 \cdot k\dfrac{L}{d^2}` (the 2 and the 9 merge into 18, blue).
  - `your-turn-why`: `P = \dfrac{k}{V}` → `3 = \dfrac{k}{8}` → `k = 24` (the oldest line goes) → `P = \dfrac{24}{6} = 4`
    (blue; `3 = k/8` goes); then a gray struck note `3 \cdot \tfrac{6}{8} = 2.25` under the two lines left. Never more than
    three lines, the note included.
  - `resolve`: `B = k\dfrac{L}{(3d)^2}` → `B = \tfrac{1}{9} \cdot k\dfrac{L}{d^2}` → `\tfrac{900}{9} = 100` (blue).
- (d) Live and morphing figures:
  - `pv-explore` (live; claim: PV stays 12 for every V): the learner drags V; the point, its drops, the rectangle, the
    cylinder's piston and the readout follow; the rectangle's label stays "PV = 12".
  - `lamp`, `squeeze-guess` (morphs): the book slides back; the piston slides in and the gas dots crowd together.

**Beats.**

**2 · `lamp`** · scene · HOOK
- Source: the worked example on a light source's apparent brightness (our lamp, distances and reading).
- Screen: the lamp lights; rays fan to the book at 1 m; the meter reads "900 lux"; the book slides to 3 m; the meter shows "?".
- Learn: "A book 1 meter from a lamp gets 900 lux of light (lux measures how bright a surface is lit). Slide the book back to 3 meters."
- Teach: "Watch the book slide away from the lamp."
- Ask: "What does the picture show?" / Answer: "A book lit by a lamp, first 1 m away with a light meter reading 900 lux, then moved to 3 m, where the reading is unknown."

**3 · `lamp-guess`** · guess · held
- Source: the same worked example.
- Do: `W.options` `third` "a third: 300 lux", `ninth` "a ninth: 100 lux", `cube` "a 27th: about 33 lux". Saved; judged in `resolve`.
- Learn: "How much light does the book get at 3 meters?"
- Teach: "Tap one of the three boxes below."
- After (any pick): "Saved. We'll learn how quantities vary together, then measure."
- Ask: "How bright is the book at 3 m if it gets 900 lux at 1 m?" / Answer: "Held until the end of the lesson: 100 lux, a ninth, because brightness varies inversely as the square of the distance."

**4 · `storm`** · scene
- Source: the worked example on lightning and thunder (units and numbers changed).
- Screen: the lamp fades; the bolt flashes; the gold timer counts to 6 s; a sound wave (gray arcs) reaches the listener;
  the pink brace "2 km" draws.
- Learn: "Lightning flashes, and its thunder arrives 6 seconds later. The storm is 2 km away. Sound travels at a steady speed."
- Teach: "Watch the flash, then count to the thunder."
- Ask: "What does the picture show?" / Answer: "The thunder from a storm 2 km away takes 6 s to arrive, because sound travels much slower than light."

**5 · `storm-k`** · reveal
- Source: the same worked example (finding the constant).
- Screen: the TMT of `storm-k`.
- Learn: "The distance d varies directly as the delay t: d = kt. With 2 km at 6 s, 2 = 6k, so k = 1/3. The model is d = t/3."
- Teach: "Watch the numbers fill in to find k."
- Ask: "How do you find k in d = kt?" / Answer: "Put in one known pair: 2 = k · 6, so k = 2/6 = 1/3 km per second. Then d = t/3 for every delay."

**6 · `direct-card`** · reveal
- Source: the section's definition of direct variation.
- Screen: a two-row table t: 3, 6, 9, 12 (gold) and d: 1, 2, 3, 4 (pink); a gold "×2" arc from 3 to 6 and a pink one from
  1 to 2; `CH10.card` "Direct variation".
- Learn: "Double the time, double the distance; triple it, triple. That's direct variation, y = kx, and k is the constant of proportionality."
- Teach: "Read the card."
- Ask: "What does it mean that y varies directly as x?" / Answer: "y = kx for a fixed k ≠ 0: the ratio y/x is always k, so multiplying x by any number multiplies y by the same number."

**7 · `storm-line`** · scene
- Source: the same worked example (its graph) and the section's text on the graph of y = kx.
- Screen: the plane; d = t/3 draws from the origin; (6, 2) pops; legs 3 across, 1 up.
- Learn: "Graphed, d = t/3 is a line through the origin with slope k = 1/3: sound covers 1/3 km each second."
- Teach: "Follow the legs: 3 across, 1 up."
- Ask: "What does the graph of d = t/3 look like, and what is k on it?" / Answer: "A line through the origin with slope 1/3; k is the slope, here the speed of sound, about 1/3 km per second."

**8 · `storm-guess`** · guess
- Source: the same worked example (a longer delay; ours).
- Do: `W.options` `d5` "5 km", `d45` "45 km", `d11` "11 km".
- Check: right `d5`; wrong `d45`.
- Learn: "The next thunder takes 15 seconds. How far away is that storm?"
- Teach: "Tap one of the three boxes below."
- After (`d5`): "Right: d = 15/3 = 5 km. 15 s is 2.5 times 6 s, so the distance is 2.5 times 2 km."
- After (`d45`): "That's 15 × 3. Sound covers 1/3 km each second: 15 × 1/3 = 5 km."
- After (`d11`): "That keeps the difference 6 − 2 = 4 fixed: 15 − 4 = 11. Direct variation keeps the ratio: 15/3 = 5 km."
- Then: the TMT line; (15, 5) pops blue on the line.
- Ask: "How far away is a storm whose thunder takes 15 s?" / Answer: "5 km: d = 15/3. On the graph, the line through the origin reaches height 5 at t = 15."

**9 · `origin-guess`** · guess
- Source: the section's text that direct variation graphs as a line through the origin.
- Screen: the empty plane; the three equations as options.
- Do: `W.options` (`tex: true`) `r` "$y = 2x$", `w1` "$y = 2x + 3$", `w2` "$y = x + 2$".
- Check: right `r`; wrong `w1`.
- Learn: "All three of these are lines. In which one is y proportional to x?"
- Teach: "Tap one of the three boxes below."
- After (`r`): "Right: y = 2x is y = kx with k = 2. Doubling x doubles y, and x = 0 gives y = 0."
- After (`w1`): "At x = 1, y = 5; at x = 2, y = 7, not 10. The + 3 breaks the proportion: the line misses the origin."
- After (`w2`): "At x = 1, y = 3; at x = 2, y = 4, not 6. Its line misses the origin."
- Then: the three lines draw on the plane; y = 2x turns blue through (0, 0).
- Ask: "Which of y = 2x, y = 2x + 3, y = x + 2 is a direct variation?" / Answer: "y = 2x: its graph passes through the origin. A line with a nonzero y-intercept is linear but not proportional."

**10 · `square-guess`** · guess
- Source: the section's application on a car's stopping distance (numbers ours).
- Screen: the 30 mi/h bar "45 ft".
- Do: `W.options` `f180` "180 ft", `f90` "90 ft", `f135` "135 ft".
- Check: right `f180`; wrong `f90`.
- Learn: "A car's braking distance varies as the square of its speed. At 30 mi/h it stops in 45 ft. How far at 60 mi/h?"
- Teach: "Tap one of the three boxes below."
- After (`f180`): "Right: twice the speed, 2² = 4 times the distance: 4 · 45 = 180 ft."
- After (`f90`): "That doubles the distance. The square of the speed grows 2² = 4 times, so 4 · 45 = 180 ft."
- After (`f135`): "Twice the speed squared is 2² = 4, not 3: 4 · 45 = 180 ft."
- Then: the 60 mi/h bar grows to 180 ft and splits into four 45 ft pieces.
- Ask: "If stopping distance varies as the square of speed, what happens when the speed doubles?" / Answer: "It is multiplied by 2² = 4: 45 ft at 30 mi/h becomes 180 ft at 60 mi/h."

**11 · `square`** · reveal
- Source: the same application.
- Screen: the TMT of `square` beside the bars.
- Learn: "As a formula, D = ks². From 45 = 900k, k = 1/20, and at 60 mi/h D = 3600/20 = 180. Double s, and s² grows 4 times."
- Teach: "Watch k come out, then the new distance."
- Ask: "Find the stopping distance at 60 mi/h from D = ks²." / Answer: "45 = k · 30² gives k = 1/20; then D = 60²/20 = 180 ft."

**12 · `gas`** · scene
- Source: the worked example on Boyle's law (numbers and units changed).
- Screen: the cylinder draws; the gas dots jiggle; "V = 3 L" gold; the gauge "P = 4 atm" pink.
- Learn: "Squeeze a gas at a steady temperature and its pressure rises. This gas fills 3 liters at a pressure of 4 atmospheres (atm)."
- Teach: "Look at the gas, its volume and its pressure."
- Ask: "What does the picture show?" / Answer: "A gas in a cylinder with a piston: volume 3 L, pressure 4 atm, at a fixed temperature."

**13 · `squeeze-guess`** · guess
- Source: the same worked example (a change of volume; ours).
- Do: `W.options` `p8` "8 atm", `p2` "2 atm", `p4` "4 atm, the same".
- Check: right `p8`; wrong `p2`.
- Learn: "Push the piston until the gas fills half the space, 1.5 liters. What is its pressure now?"
- Teach: "Tap one of the three boxes below."
- After (`p8`): "Right: half the room, twice the pressure. Pressure varies inversely as volume."
- After (`p2`): "That halves the pressure with the volume, as if it were direct. Less room means more push: 8 atm."
- After (`p4`): "The same gas in half the room hits the walls twice as often: 8 atm."
- Then: the piston slides to x = 3; the dots crowd; the gauge counts up to "P = 8 atm" (blue).
- Ask: "What happens to the pressure when the volume is halved?" / Answer: "It doubles, 4 atm to 8 atm: pressure is inversely proportional to volume (Boyle's law)."

**14 · `inverse-card`** · reveal
- Source: the same worked example and the section's definition of inverse variation.
- Screen: the TMT of `inverse-card`; `CH10.card` "Inverse variation".
- Learn: "P varies inversely as V: P = k/V. From 4 = k/3, k = 12, so P = 12/V. Halve V and P doubles: 12/1.5 = 8."
- Teach: "Read the card."
- Ask: "What does it mean that P varies inversely as V?" / Answer: "P = k/V for a fixed k ≠ 0, so P · V is always k; here k = 12, and multiplying V by any number divides P by it."

**15 · `pv-explore`** · explore
- Source: the same worked example (its graph).
- Screen: the plane, the curve, the handle, the point with its drops, the rectangle, the small cylinder and the readout.
- Do: `CH10.handle` `V` (projected on (1, 0)–(12, 0), snap 0.5, start (3, 0)); `CH10.readout` rows `V`, `P`, `PV`.
- Done: three releases at three different values (gray counter "values: 1 of 3").
- Learn: "Drag V along the axis. The point rides the graph of P = 12/V. The rectangle under it has area P times V."
- Teach: "Drag the white dot along the V-axis."
- After (done): "Wide and short, or narrow and tall: the rectangle's area stays 12. PV = k is inverse variation."
- Ask: "What stays the same as V changes on P = 12/V?" / Answer: "The product PV = 12: the rectangle from the origin to the point always has area 12, so when V grows, P shrinks in step."

**16 · `pv-curve`** · reveal
- Source: the same worked example (its graph for V > 0).
- Screen: the curve turns blue, then white; dots at (1, 12), (2, 6), (3, 4), (6, 2), (12, 1) with gray labels.
- Learn: "The graph of P = 12/V is a curve, not a line. As V grows, P falls toward 0 but never gets there. Doubling V halves P."
- Teach: "Follow the dots along the curve."
- Ask: "How does the graph of inverse variation differ from direct variation's?" / Answer: "y = kx is a line through the origin; y = k/x (x > 0) is a curve that falls toward the x-axis as x grows and shoots up as x nears 0, never touching either axis."

**17 · `joint`** · reveal
- Source: the section's text on joint and combined variation.
- Screen: the two lines of `joint`; `CH10.card` "Joint variation".
- Learn: "One quantity can depend on several. z = kxy: z varies jointly as x and y. z = kx/y: directly as x and inversely as y."
- Teach: "Read the card."
- Ask: "What does 'z varies jointly as x and y' mean?" / Answer: "z = kxy for a constant k: z is proportional to the product, so doubling x (or y) doubles z. z = kx/y varies directly as x and inversely as y."

**18 · `gravity`** · scene
- Source: the worked example writing Newton's law of gravity.
- Screen: the two balls, the r brace and the force arrows; the TMT of `gravity`.
- Learn: "Newton's law of gravity: the pull F varies jointly as the two masses and inversely as the square of the distance r: F = Gm₁m₂/r²."
- Teach: "Match each part of the formula to the picture."
- Ask: "Write Newton's law of gravity as a variation." / Answer: "F = G·m₁m₂/r²: jointly proportional to the masses m₁ and m₂ and inversely proportional to r²; G is the constant of proportionality."

**19 · `gravity-graph`** · scene
- Source: the same worked example (the graph of F = C/r² with C = 1).
- Screen: the plane; F = 1/r² draws; (1, 1) and (2, ¼) pop with their pink heights.
- Learn: "With the masses fixed, F = C/r². At twice the distance the pull is (1/2)² = 1/4 as strong. Gravity fades fast."
- Teach: "Compare the heights at r = 1 and r = 2."
- Ask: "How does the pull change when the distance doubles?" / Answer: "F = C/r² becomes C/(2r)² = ¼ · C/r²: a quarter as strong."

**20 · `your-turn`** · your turn · YOUR TURN
- Source: the worked example on Boyle's law (numbers ours).
- Screen: `P = 3\ \text{atm}`, `V = 8\ \text{L} \to 6\ \text{L}` large on the left (P pink, V gold); the answer box and keypad
  (no world figure, §2.6).
- Do: `AP.answer` with `prompt` "3 atm in 8 L, squeezed to 6 L. New pressure, in atm?", `answer` `4`, `vars` `[]`,
  `lo` −10, `hi` 10, `form` `[]` (D1.12.6), `keys` `{ drop: ['π', '√', '±'] }`; hints: `2.25` → "That lowers the pressure
  with the volume. Less room means more pressure: PV stays the same."; `24` → "24 is k = PV. Now divide it by the new
  volume."; `5` → "Pressure doesn't rise by the liters taken away. Find k = PV first."; fallback "Find k = P · V for the
  first state, then the new P = k ÷ 6."
- Check: right keys `4`, `check`; wrong keys `2`, `.`, `2`, `5`, `check`.
- Learn: "Your turn. A gas at 3 atm fills 8 liters. It's squeezed to 6 liters at the same temperature. What is its pressure now?"
- Teach: "Type the answer, then press Check."
- Ask: "A gas at 3 atm fills 8 L and is squeezed to 6 L. What is its pressure?" / Answer: "4 atm: k = PV = 3 · 8 = 24, and P = 24/6 = 4."

**21 · `your-turn-why`** · reveal
- Source: the same worked example.
- Screen: the plane of *World*; the TMT of `your-turn-why`; the two rectangles of area 24; the gray dashed direct line
  through (8, 3) reaching the gray "2.25" at V = 6, above which the blue point (6, 4) sits.
- Learn: "PV stays 24, so P = 24/6 = 4 atm. Getting 2.25 from 3 · 6/8 treats it as direct, but less room can't mean less pressure."
- Teach: "Compare the two rectangles' areas."
- Ask: "Why isn't the new pressure 3 · 6/8 = 2.25 atm?" / Answer: "That assumes P is proportional to V. Pressure varies inversely: PV stays 3 · 8 = 24, so at 6 L, P = 24/6 = 4 atm, higher, as squeezing should make it."

**22 · `brightness`** · reveal
- Source: the worked example on a light source's apparent brightness (its first part).
- Screen: the TMT of `brightness`.
- Learn: "Back to light. Brightness B varies directly as the lamp's power L and inversely as the square of the distance d: B = kL/d²."
- Teach: "Watch the formula build from the words."
- Ask: "Write the brightness model as an equation." / Answer: "B = k·L/d²: proportional to the luminosity L and inversely proportional to d², for a constant k."

**23 · `factor-guess`** · guess
- Source: the same worked example (its part changing both the distance and the power; changes ours).
- Screen: `B = k\dfrac{L}{d^2}`.
- Do: `W.options` `x18` "18 times as bright", `x6` "6 times as bright", `x29` "2/9 as bright".
- Check: right `x18`; wrong `x6`.
- Learn: "Double the lamp's power and move to a third of the distance. How does the brightness change?"
- Teach: "Tap one of the three boxes below."
- After (`x18`): "Right: twice the power gives ×2, and a third of the distance gives ×3² = ×9. Together, ×18."
- After (`x6`): "The distance is squared: a third of d makes d² a ninth, so ×9, then ×2 for the power: ×18."
- After (`x29`): "Dividing by a smaller distance makes it brighter, not dimmer: ×2 · 9 = ×18."
- Ask: "How does B = kL/d² change when L doubles and d becomes d/3?" / Answer: "It is multiplied by 18: 2 from the power and 3² = 9 from the distance."

**24 · `factor`** · reveal
- Source: the same worked example.
- Screen: the TMT of `factor`.
- Learn: "Replace L by 2L and d by d/3. Then (d/3)² = d²/9, and dividing by a ninth multiplies by 9: 2 · 9 = 18 times as bright."
- Teach: "Watch the 2 and the 9 combine."
- Ask: "Show that the brightness becomes 18 times as great." / Answer: "k(2L)/(d/3)² = k·2L/(d²/9) = 18·kL/d²: the factor 2 from L and 9 from the squared third."

**25 · `spread`** · reveal
- Source: the section's text on why point sources obey inverse-square laws (our drawing; D1.12.5).
- Screen: the rays draw from the bulb; the bars at 1, 2, 3 m grow; above each, its window's grid of 1, 4, 9 squares draws.
- Learn: "Why the square? Light through a 1-by-1 window at 1 m spreads over 2 by 2 at 2 m and 3 by 3 at 3 m: 1, 4, then 9 squares."
- Teach: "Count the squares at each distance."
- Ask: "Why is brightness inversely proportional to the square of the distance?" / Answer: "The same light spreads over an area that grows with the square of the distance (in 3D, a sphere of area 4πr²); at 3 times the distance it covers 9 times the area, so each square gets 1/9."

**26 · `resolve`** · reveal · HOOK RESOLVED (judges `lamp-guess`)
- Source: the same worked example.
- Screen: the lamp scene returns with the book at 3 m; the 3 × 3 grid beside the book; the TMT of `resolve`; the meter reads
  "100 lux" (blue); the `lamp-guess` boxes return with the saved pick and "a ninth: 100 lux" framed blue (✓ if picked).
- Learn: "At 3 m the light covers 9 times the area: B = kL/(3d)² is 1/9 as much. 900 ÷ 9 = 100 lux, not 300."
- Teach: "Compare your guess with the blue answer."
- Ask: "How much light reaches the book at 3 m, and why not 300 lux?" / Answer: "100 lux: brightness varies inversely as d², so tripling d divides it by 3² = 9. 300 lux would be inverse variation with d itself; 33 lux would be the cube."

**27 · `takeaway`** · scene · TAKEAWAY
- Screen: `CH8.list`: "Direct: y = kx, a line through the origin. Double x and y doubles." / "Inverse: y = k/x, so xy stays k. Double x and y halves." / "Several at once, like B = kL/d²: find k from one case, change one thing at a time; a square turns ×3 into ×9."
- Learn: "Three things to keep from this lesson."
- Teach: "Read the three points to keep."
- Ask: "What are the three main ideas of this lesson?" / Answer: "Direct variation y = kx (a line through the origin); inverse variation y = k/x (the product is constant); joint and combined variations are found the same way, from k, and powers multiply the effect."

**28 · `teaser`** · scene · TEASER
- Source: none from this section; our own preview of Chapter 2 (D1.12.7), built from this lesson's two models.
- Screen: the plane of *World*; the curve draws; `P = f(V)` writes; the gold input dot slides and the pink output dot answers.
- Learn: "Each model here gives one output for each input: a delay gives one distance, a volume one pressure. Next: functions."
- Teach: "Next: Functions"
- Ask: "What question does the next chapter start from?" / Answer: "What a function is: a rule that gives exactly one output for each input, like d = t/3 or P = 12/V, written P = f(V), and how its graph shows it."

**Interactions** (`check.config.mjs`).

| Beat | Kind | Right | Wrong |
| --- | --- | --- | --- |
| `lamp-guess` | options (held) | `[data-opt="ninth"]` | `[data-opt="third"]` |
| `storm-guess` | options | `[data-opt="d5"]` | `[data-opt="d45"]` |
| `origin-guess` | options | `[data-opt="r"]` | `[data-opt="w1"]` |
| `square-guess` | options | `[data-opt="f180"]` | `[data-opt="f90"]` |
| `squeeze-guess` | options | `[data-opt="p8"]` | `[data-opt="p2"]` |
| `pv-explore` | explore | `h.drag([3,0],[6,0])`, `h.drag([6,0],[1.5,0])`, `h.drag([1.5,0],[12,0])` | none |
| `factor-guess` | options | `[data-opt="x18"]` | `[data-opt="x6"]` |
| `your-turn` | answer | keys `4`, then `check` | keys `2 . 2 5`, then `check` |

`figure`: each beat's *World* box; `null` for `joint`, `inverse-card`, `brightness`, `factor-guess`, `factor`,
`your-turn`, `takeaway`.

**Teacher's guide.**
- Big idea (about 25 minutes): many laws of nature say how one quantity varies with others: directly (y = kx, a line
  through the origin), inversely (y = k/x, a constant product) or in combination (B = kL/d²). One measurement gives k;
  after that, scaling one quantity scales the other by a predictable factor, and a square turns ×3 into ×9.
- Concepts and how they're covered:
  - Direct variation, k, and its graph: `storm`, `storm-k`, `direct-card`, `storm-line`, `storm-guess`, `origin-guess`.
  - Variation with a power: `square-guess`, `square`, `gravity-graph`.
  - Inverse variation and its graph: `gas`, `squeeze-guess`, `inverse-card`, `pv-explore`, `pv-curve`, `your-turn`,
    `your-turn-why`.
  - Joint and combined variation: `joint`, `gravity`, `brightness`, `factor-guess`, `factor`.
  - Inverse-square laws and why: `lamp`, `lamp-guess`, `gravity-graph`, `spread`, `resolve`.
- Examples: the book 1 m then 3 m from a lamp, 900 lux; thunder 2 km at 6 s, then 15 s; y = 2x, 2x + 3, x + 2; braking
  45 ft at 30 mi/h; a gas at 4 atm in 3 L, squeezed to 1.5 L; F = Gm₁m₂/r²; B = kL/d² with 2L and d/3; 3 atm in 8 L
  squeezed to 6 L.
- Where students go wrong:
  - Treating every increasing relation as proportional (y = 2x + 3 is linear, not proportional).
  - Using direct variation where it is inverse (less volume, less pressure).
  - Forgetting the square: doubling d halves the brightness instead of quartering it.
  - Finding k and then forgetting to use it, or using k itself as the answer.
  - Writing "inversely as the square of d" as k/2d instead of k/d².
- Background:
  - The real speed of sound in air is about 343 m/s, a little over 1/3 km per second; "count the seconds and divide by 3"
    gives kilometers (divide by 5 for miles).
  - Boyle's law holds at a fixed temperature; combined with temperature it becomes the ideal gas law, P = kT/V.
  - More variations to try (our numbers): a windmill's power varies as the cube of the wind speed, so 20% more wind gives
    1.2³ ≈ 1.73 times the power; a pendulum's period varies as the square root of its length, so 4 times the length
    doubles the period; Kepler's third law says T² varies as d³ for the planets.
  - Hooke's law (the quote): the force F needed to hold a spring stretched x beyond its natural length is F = kx. If
    20 N holds it 4 cm past its natural length, k = 5 N/cm, and 6 cm needs 30 N.
  - Some laws are not proportions at all (a pool filling from a start depth, y = 0.75t + 1.5 in 1.10, is linear but not
    proportional).

**Summary** (`src/summary.js`).
- key: `y = kx` and `y = \dfrac{k}{x}`, with x gold and y pink, side by side.
- keep: (1) "Direct: y = kx, a line through the origin; doubling x doubles y." (2) "Inverse: y = k/x; xy stays k; doubling x halves y." (3) "Combined, like B = kL/d²: find k from one case; a square turns ×3 into ×9."
- hero: the rays fan out from the bulb; the 1, 4 and 9-square windows draw at 1, 2 and 3 m; "100 lux" writes in blue
  (about 2.6 s).
- strip: none.
- parts: "How much light at 3 m?" `lamp`; "Direct variation" `storm` (still `storm-line`); "Proportional or not" `storm-guess`
  (still `origin-guess`); "Squares" `square-guess` (still `square`); "Inverse variation" `gas` (still `pv-curve`); "Joint
  variation" `joint` (still `gravity-graph`); "Your turn" `your-turn` (still `your-turn-why`); "Combined variation"
  `brightness` (still `spread`).
- guesses: `lamp-guess` (see `resolve`), `storm-guess`, `origin-guess`, `square-guess`, `squeeze-guess`, `factor-guess`,
  `your-turn` (`opts: { right: '4 atm', tried: 'another answer first' }`, see `your-turn-why`).

---


## 6. Kit additions, decisions and quotes for 1.4–1.12

### 6.1 Group g1

#### Group g1 (1.4 Rational Expressions, 1.5 Equations): kit additions, decisions, quotes

#### Kit additions needed

One, in the kit's owner's step, pure code in `lessons/shared/src/ap-expr.js`. Everything else in 3.4 and 3.5 is built
from the kit as it is (`AP.line` points, intervals and braces; `AP.sym.cancel` and `arrow`; `AP.area`; `AP.answer`;
`CH10.eqs`, `handle`, `readout`, `card`; `CH8.list`; `W.options`) or is lesson-local in `src/figures.js`: the circuit
(`FIG.circuit`, 1.4), the sky with its height ruler, bow and arrow (`FIG.sky`, `FIG.arrow`, 1.5; 1.4's teaser draws
`FIG.arrow` from its own copy), and the box (`FIG.box`, 1.5).

### `AP.form` `'oneFraction'` (added to `FORMS` in `lessons/shared/src/ap-expr.js`)

- Used by: 1.4 `your-turn` (`form: ['exact', 'oneFraction']`). Probably also later rational-function lessons.
- Why the kit can't do it now: `AP.answer` judges value first, so the unsimplified sum 2/(x + 1) + 1/(x − 3) and a fraction
  with an uncanceled common factor have the right value and would get ✓. Only a form check can say "right value; now make
  it one fraction". `AP.form` has a closed list of four forms and no lesson-side hook, and lessons may not fork the kit, so
  this cannot be lesson-local.
- API: `AP.form.check(ast, 'oneFraction', { v = 'x' }) -> { ok, msg }`. Default msg (white, as the others):
  "Right value; now write it as one fraction with no common factor left to cancel." (81 characters.)
- Rule:
  1. Split the tree into a top N and a bottom D: a number or `v` is N = itself, D = 1; `neg` negates N; `a * b` gives
     N = Na·Nb, D = Da·Db; `a / b` gives N = Na·Db, D = Da·Nb; `a ^ k` with k a whole number ≥ 0 (no `v` in k) raises both;
     a sum or difference must itself be a polynomial in `v` (`AP.poly.coeffs` not `null`), and is then N = itself, D = 1
     (so a fraction with `v` in its bottom inside a sum fails: the expression is not one fraction); any other node (`sqrt`,
     `abs`, other functions) with `v` in it fails; one with no `v` is a number.
  2. N and D must be polynomials in `v` (`AP.poly.coeffs` of the built product trees not `null`, D not the zero polynomial).
  3. Their greatest common divisor must be a constant: Euclid's algorithm on the coefficient arrays in floating point,
     each remainder scaled so its largest |coefficient| is 1 and coefficients under 1e-9 dropped; `ok` when the last
     nonzero remainder has degree 0.
  - A polynomial alone (D = 1) and a number pass. The top need not be expanded: (2(x − 3) + (x + 1))/((x + 1)(x − 3)) passes
    (D1.4.3). Never throws (a failure inside is `ok: false`, as `check` already does).
- DOM hooks: none new (the message goes in `.ap-msg`, as every form's).
- Tests (`lessons/shared/test/ap-expr.test.mjs`, added cases; `check('s')` is short for `check(parse('s').ast, 'oneFraction')`):

| Call | Expect |
| --- | --- |
| `(3x-5)/((x+1)(x-3))`, `(3x-5)/(x^2-2x-3)`, `-(5-3x)/((x+1)(x-3))`, `(2(x-3)+(x+1))/((x+1)(x-3))` | all ok |
| `2(x+3)/(x+5)`, `x/(x-2)`, `x+3`, `7` | all ok |
| `2/(x+1)+1/(x-3)` | not ok (a fraction inside a sum) |
| `(x^2-9)/(x-3)`, `(x^2+2x)/(x^2-4)`, `(3x-5)(x+2)/((x+1)(x-3)(x+2))` | not ok (common factor x − 3, x + 2, x + 2) |
| `√x/(x-4)` | not ok |
| `AP.answer` (laptop and 844×390): answer `(3x-5)/((x+1)(x-3))`, forms `exact`, `oneFraction` | `(3x-5)/(x^2-2x-3)` ✓; `2/(x+1)+1/(x-3)` the form message in white, no mark, Continue locked; `3/(2x-2)` its hint and ✗ |

#### Decisions

- **D1.4.1 · 1.4's hook.** The section's application on two resistors in parallel gives the formula with letters and asks
  for 10 Ω and 20 Ω. We use 3 Ω and 6 Ω, whose total is a whole number (2 Ω). The held guess's tempting 9 Ω is the sum of
  the bottoms (1/3 + 1/6 "=" 1/9); 4.5 Ω is the average. Captions say "ohms", figures "Ω". The circuit has no battery
  (the section's figure shows only the two resistors), so no current values appear; the gray chevrons only show that the
  current splits.
- **D1.4.2 · 1.3's teaser stays.** D12 makes each teaser the next lesson's hook, and allows 1.3's teaser to change once
  1.4 is planned. 1.4's hook is the resistors, but 1.3's teaser question, whether x − 3 cancels from (x² − 9)/(x − 3) and
  what happens at x = 3, is answered by 1.4's `hole` and `near-three`, which use that exact fraction (the section's own
  cancellation example, numbers changed, and its exercise on values near the excluded number). So 1.3, already built,
  is not changed. 1.4's and 1.5's own teasers follow D12 (1.4's is 1.5's hook).
- **D1.4.3 · 1.4's your turn.** Adding two fractions over a product LCD, 2/(x + 1) + 1/(x − 3) = (3x − 5)/((x + 1)(x − 3)),
  because adding over the LCD is where the section spends most of its examples and where the hook's mistake lives. The
  tempting wrong answer 3/(2x − 2) is the "add tops, add bottoms" error of `add-guess`, `errors` and the hook. The form
  `oneFraction` (above) accepts either bottom, (x + 1)(x − 3) or x² − 2x − 3, and a top left unexpanded, since all three
  are one fraction in lowest terms; it rejects the unadded sum and any fraction with a common factor left. Rationalizing a
  denominator was considered (it needs no new form) and not used: it is the section's last topic, not its center.
- **D1.4.4 · No confession in 1.4.** Nothing the lesson says is taken back. The excluded value of a canceled fraction is
  stated where the cancelling first happens (`hole`, `near-three`), not withdrawn later.
- **D1.4.5 · Left out of 1.4.** The two calculus-flavored compound fractions (a difference quotient; one with fractional
  powers), rationalizing a numerator, the combine-then-invert method for compound fractions and the average-cost
  application go to the guide, with our numbers. Thirty beats already cover the section's other seven examples.
- **D1.4.6 · Pink in 1.4.** 1.4 has no area picture, so pink is used only for its D3 meaning "the common factor": the
  factor that cancels, the factor a fraction is missing from the LCD, and the multiplier that clears a compound fraction
  or a root (x², R₁R₂, 3 − √5). It is never "up" in this lesson.
- **D1.4.7 · Names.** New cards for §2.2's table: "Domain of an expression", "Canceling common factors", "Multiplying
  and dividing fractions", "Adding fractions" (1.4); "Properties of Equality", "Zero-Product Property", "Completing the
  Square", "The Quadratic Formula", "The Discriminant" (1.5). Card texts are in each plan's **Cards** list. Words named in
  captions only: rational expression, domain, lowest terms, least common denominator (LCD), compound fraction, conjugate
  (1.4); equation, solution, equivalent equation, linear equation, quadratic equation, perfect square, extraneous
  solution, quadratic type (1.5).
- **D1.4.8 · The common-errors table.** The section's table has six rows; `errors` shows three (the square of a sum, the
  root of a sum, the sum of reciprocals), to stay within three equation lines (D2). The others are in the guide.
- **D1.5.1 · 1.5's hook.** The section's projectile is a bullet at 800 ft/s with four questions. Ours is an arrow at
  160 ft/s (a light bow's speed), so h = −16t² + 160t: it lands at 10 s, is 256 ft high at 2 s and 8 s, never reaches 500 ft
  (b² − 4ac = −6400) and tops out at 400 ft. The four questions become `land`, `twice`, `heights` and `resolve`, as the
  section orders them. The held guess's tempting 1600 ft is 160 ft/s for the whole 10 s; 800 ft is 160 ft/s for 5 s. The
  section neglects air resistance; so do we, with a gray note on wide stages and in the guide.
- **D1.5.2 · No height-time graph before 1.9.** The section draws the path's ascent and descent. Chapter 1 has no
  coordinate plane until 1.9, so the arrow flies along a vertical height ruler and times are points on a separate time
  line (`AP.line`); no point is ever plotted at (t, h). World units mix (x seconds, y = feet ÷ 50); 3.5's *World* fixes
  every coordinate. The hook's frame shows only the first 100 ft, so the flight does not give the answer away.
- **D1.5.3 · 1.5's confession.** The section's own warning: multiplying by an expression in x, or squaring, can add
  solutions. `linear-guess` says "do the same thing to both sides", `linear` says each such step keeps the solutions, and
  `confess` takes the loose version back with the fractional equation whose candidate −3 makes a bottom 0; the card's
  "nonzero" is the fix. `radical` adds squaring. One confession, as §2.1 allows.
- **D1.5.4 · 1.5's your turn.** Solve x − 1 = √(x + 5), a numbers-only answer (`vars: []`, form `exact`): 4. The
  tempting wrong answer −1 solves the squared equation; it gets a hint and `your-turn-why`. The prompt says "Type the
  solution" (one): a learner who finds both candidates must still decide which one checks, and the box takes one number.
  Typing "4 or −1" is a parse error (gray, not judged), which is acceptable.
- **D1.5.5 · Left out of 1.5.** Solving Newton's law of gravity for a mass (1.5 keeps the box formula, which needs
  factoring the unknown out and is the harder of the two), completing the square with a leading coefficient other than 1,
  and the fractional-powers equation of quadratic type go to the guide with our numbers. Thirty beats cover the section's
  other eleven examples.
- **D1.5.6 · 1.5's teaser.** D12: the teaser previews the next lesson's hook. 1.6's hook is x² − 6x + 13 = 0, where the
  quadratic formula reaches √−16 (1.6 `stuck`, `count-guess`), so 1.5's `teaser` writes that equation, morphs it into
  x = (6 ± √−16)/2 and asks whether it has solutions at all. (Settled in review; the earlier own preview,
  x² + 2x + 5 = 0, is dropped.)
- **D1.5.7 · 1.5's explore.** `heights` is done when the learner has released the bar at a height with two times and at
  one with none (both kinds), not after a count of releases: the point is the change from two to none, which `resolve`
  then pins at 0. The snap is 10 ft, so 400 ft (one time, t = 5 s) can be found too but is not required.
- **D1.5.8 · Colors of the arrow.** Height is pink and time gold, D3's "up" and "across": h runs up the ruler and t along
  the time line. `complete-area` uses the same two colors for its sides; it never shares a scene with the arrow.
- **D1.5.9 · Length.** 1.4 is 1 + 29 beats (about 25 minutes), 1.5 is 1 + 30 (about 30 minutes): the section has
  fourteen worked examples and a four-part application, the most in Chapter 1 so far.

#### Quotes

- **1.4 (`ap-01-4-rational-expressions`).** Bhaskara II (1114–1185): "This fraction, of which the denominator is cipher,
  is termed an infinite quantity." Source: Bijaganita, c. 1150, in Henry Thomas Colebrooke's translation, *Algebra, with
  Arithmetic and Mensuration, from the Sanscrit of Brahmegupta and Bháscara* (London, 1817), in the rules for operations
  with zero (the example "dividend 3, divisor 0"). `attributed: false`. Not in `quotes.json`; Bhaskara II appears nowhere
  in either course. The builder checks the sentence against the 1817 edition (it is public domain and scanned online)
  and keeps Colebrooke's spelling "cipher". Review: secondary sources found by search quote the same passage (3 divided
  by 0 gives the fraction 3/0, "of which the denominator is cipher", "termed an infinite quantity"); the scan itself
  could not be opened from the review session, so the builder's check against it stands.
- **1.5 (`ap-01-5-equations`).** François Viète (1540–1603): "To leave no problem unsolved." Source: the closing words of
  *In artem analyticem isagoge* (Tours, 1591), "nullum non problema solvere". The English "to leave no problem unsolved"
  is the established rendering (the translation of the Isagoge printed in Jacob Klein's *Greek Mathematical Thought and
  the Origin of Algebra*, 1968, and the secondary sources that quote it), not ours; the source line says so.
  `attributed: false`. Verified in review by search; MacTutor gives a looser rendering ("There is no problem that cannot
  be solved"), so the builder keeps ours exactly. Not in `quotes.json`; Viète appears nowhere in either course, and the section itself features him
  in a margin note.

### 6.2 Group g2

#### Needs of group g2 (1.6 Complex Numbers, 1.7 Modeling with Equations)

#### Kit additions needed

### K1 · Complex answers (`lessons/shared/src/ap-expr.js` and `ap-answer.js`)

Used by: 1.6 `your-turn` only, in Chapter 1. Later users: 3.5 (complex zeros) and 8.3 (polar form).
Why the kit as it is can't: the parser has no `i` (typing it gives "This answer has no “i” in it"), `AP.expr.same`
compares real values only, and `AP.answer` calls `AP.expr.same` inside, so a lesson can't swap in its own judge. The
course design already lists this answer kind ("complex number a + bi: i added to the parser; real and imaginary parts
compared; first needed 1.6"). Typing `i` as a variable and comparing polynomials in i would mark 3 + 4i + i² + 1 wrong
and can't read i in a denominator, so it is not a lesson-local workaround.

- `AP.expr.parse(text, { vars, complex = false })`. With `complex: true` (and `'i'` not in `vars`) the letter `i` is
  read as the imaginary unit, a new node `{ t: 'i' }`; it is a factor like a number, so `4i`, `i√2`, `3i/5`, `(2+i)i`
  and `i^3` parse with implicit multiplication as now. With `complex` false nothing changes. `AP.expr.evaluate` returns
  NaN for any tree that contains an `i` node (so `same`, `coeffs` and every existing form stay real-only and unchanged).
- `AP.expr.toTex`: an `i` node prints `i`.
- `AP.cx.evaluate(ast) -> [re, im]` (both NaN outside the domain; never throws). Numbers, π, e, `i`; `+ − × ÷` on
  complex values (÷ by 0 + 0i is NaN); `neg`; `^` with a whole-number exponent n, |n| ≤ 64, by repeated multiplication
  (n < 0: the reciprocal; i^30 = −1 exactly), and with a non-whole exponent only when the base is real and positive
  (as `evaluate`); `sqrt` of a real argument: ≥ 0 gives the real root, < 0 gives [0, √|v|] (the principal root i√|v|);
  `sqrt` of a non-real argument: NaN; `abs`: the modulus [√(re² + im²), 0]; the other functions only on a real argument
  (as `evaluate`), else NaN. Variables are not read (complex answers are numbers; a `var` node gives NaN).
- `AP.cx.same(a, b) -> boolean`: both evaluate to finite pairs and |re_a − re_b| and |im_a − im_b| are each at most
  1e-9 + 1e-7 · max(|a|, |b|) (moduli).
- `AP.form.check(ast, 'aPlusBi')`. Split the tree into top-level terms through binary `+`/`−` and a unary minus at the
  front of a term. ok when: there are at most two terms; at most one term has no `i` node (the real term) and at most
  one has an `i` node (the imaginary term); the imaginary term has exactly one `i` node, reached from the term's root only
  through `*` (either side), `neg` and the left side of `/` (never inside `sqrt`, `abs`, another function, a power's base
  or exponent, a sum, or a denominator), and the term's other factors have no `i`. Either order passes (3 + 4i and
  4i + 3). msg: "Right value; now write it as one real part plus one imaginary part: a + bi."
- `AP.answer(ctx, { …, complex = false })`: with `complex: true` the box parses with `complex: true` and `vars: []`,
  judges with `AP.cx.same` (`lo`, `hi` ignored), `preview` defaults to `''`, and the hints are read the same way. The
  lesson adds the key with `keys: { add: ['i'] }` (DOM `[data-key="i"]`, typing "i"); the kit does not add it by itself.
  Judging order, form messages and the ledger are as now.
- Tests (`ap-expr.test.mjs`, `ap-answer.test.mjs`, added cases):

| Check | Expect |
| --- | --- |
| `cx.evaluate(parse('(7+i)/(1-i)', cplx))` | `[3, 4]` within 1e-12 |
| `cx.evaluate` of `i^30`, `i^23`, `(2+6i)(5-3i)`, `√(-16)`, `√(-4)·√(-9)` | `[-1, 0]`, `[0, -1]`, `[28, 24]`, `[0, 4]`, `[-6, 0]` |
| `cx.evaluate` of `1/(i-i)`, `√(1+i)` | `[NaN, NaN]` both |
| `cx.same('3+4i', '4i+3')`, `cx.same('3+4i', '(6+8i)/2')`, `cx.same('3+4i', '3-4i')` | true, true, false |
| `aPlusBi` ok: `3+4i`, `4i+3`, `3-4i`, `-3-4i`, `7/5+11i/5`, `7/5+(11/5)i`, `5i`, `-9`, `i`, `2-i`, `5√2+5i√2` | all ok |
| `aPlusBi` not ok: `(6+8i)/2`, `3+2i+2i`, `1+2+4i`, `(7+i)/(1-i)`, `i^2+4i+4`, `4i·i`, `3+4/i` | all not ok |
| `parse('3+4i')` without `complex` | not ok, "This answer has no “i” in it" (unchanged) |
| `evaluate(parse('2i', cplx).ast)` | NaN |
| answer `3+4i`, `complex: true`, forms `exact`, `aPlusBi`: `3+4i` ✓; `4i+3` ✓; `(6+8i)/2` the form message, no mark; `7-i` its hint and ✗; `3.0+4i` the `exact` message | as listed |
| `keys: { add: ['i'] }` | one `[data-key="i"]`, before ⌫ and Check; pressing it types "i" |

1.7 needs nothing new: the bill, the bar, the garden, the shadows, the containers, the trip table, the reservoir and
its gauge and the step chips are one-lesson drawings in its `src/figures.js`; the lot is `AP.area` with one tile.
1.6's loop of powers and its parts table are one-lesson drawings too; its explore uses `AP.line` and `CH10.handle`.

#### Decisions

- **D1.6.1 · Colors in 1.6.** Real parts gold and imaginary parts (with their i) pink, as the course design's table
  says. 1.6 has no area picture, so gold and pink never mean across and up there. Two complex numbers being combined are
  not lavender: their parts are colored by role in both. Lavender appears only in `never-zero`/`why-never` (the value
  beside x), where no complex number is on stage.
- **D1.6.2 · No complex plane in 1.6.** The section never draws one; it arrives with the polar form of complex numbers.
  The powers-of-i loop places 1, i, −1, −i at a diamond's corners with no axes, so it reads as a cycle; the guide says it
  becomes the complex plane later. The explore stays on the real line, where the section's argument (no real square is
  negative) lives.
- **D1.6.3 · The hook and its held guess.** The section opens on x² + 4 = 0; we use x² − 6x + 13 = 0 (discriminant
  −16), which has real coefficients, a real part and an imaginary part in its answer, and links to the quadratic formula
  of Equations. "Two" is judged right; "None" gets no ✗ (held guesses never do), and `resolve`'s caption and guide
  answer credit it as right for the real numbers. If the 1.5 planner's teaser previews a negative discriminant, it can
  point straight at this equation; if 1.5's teaser differs, nothing here changes.
- **D1.6.4 · The confession.** 1.2's card "Properties of roots" says √(ab) = √a·√b "whenever the roots exist", and its
  `guide` answer repeats it. Once √−4 exists that is false (√−4·√−9 = −6, √36 = 6), as the section itself warns. This
  is a real taking-back, so 1.6 has one "I have to confess"; `confess` shows the 1.2 card with its last sentence struck
  gray and the amended clause, never a red mark.
- **D1.6.5 · The your turn.** (7 + i)/(1 − i) = 3 + 4i: whole-number parts are quick to type on the keypad. Forms
  `exact` and `aPlusBi`; either order of the parts passes; (6 + 8i)/2 gets the white "right value; now …" message, not
  ✗. The tempting 7 − i (dividing part by part) has a hint and `your-turn-why`; the i² = +1 slip (4 + 4i) has a hint.
  The keypad drops x, π, √ and ^ and adds i.
- **D1.6.6 · Two points on one line in `never-zero`.** x and x² − 6x + 13 are both real numbers, so both ride one real
  line (span [−2, 21]) rather than two lines at different scales. They never coincide (x² − 7x + 13 = 0 has no real
  root); at their closest (x = 3.5) they are 0.75 units apart, so x's label sits above and the value's below.
- **D1.6.7 · Left out of 1.6** (to the guide): division by a pure imaginary number, the general quotient formula,
  conjugate identities, powers by remainder beyond i³⁰, and the circuit application, which the section only mentions.
- **D1.6.8 · Quote.** Euler's §143 in Hewlett's 1822 translation, cut to its last sentence (195 characters, with the comma after "numbers" that the Hewlett text has, within the
  longest existing quotes). The wording was confirmed against online copies of the Hewlett text through a search; the
  builder checks it once against a scan before committing. Cardano's 5 ± √−15 passage was considered and not used: its
  English differs by translator ("dismissing mental tortures", "putting aside the mental tortures involved", "the
  imaginary part being lost") and could not be pinned to one wording here.
- **D1.7.1 · 1.7's hook.** The spillways (the section's job example), not the rental car: its tempting answer (the
  average, 4½ hours) is wrong for a reason a student can see once told (slower than A alone), and its picture (a gauge
  filling by sixths) is the model itself. Times 3 and 6 hours give a whole answer, 2 hours. The options include
  1½ hours so the right one can't be found by "less than 3" alone.
- **D1.7.2 · Which worked examples get beats.** All but the bird's flight: rental, interest, garden, shadow, mixture,
  jet and spillways are taught; the building lot is the your turn. The bird's flight (a radical equation squared into a
  quadratic with large coefficients) would take three more beats past the time budget; it is worked in the guide with
  the section's numbers scaled (10 mi, 24 mi, 340 kcal: 7.5 mi or 13⅓ mi).
- **D1.7.3 · The step chips.** The section names four guidelines and works every example through them. A small HUD row
  of four chips (size 15, 14 on phones, never smaller) lights the current step, so each example repeats the loop without
  a caption saying so. Lesson-local (`FIG.steps`); it returns a top inset so figures frame below it; it is off in the
  your turn so nothing crowds the keypad.
- **D1.7.4 · The explore.** One per lesson: the $50,000 bar (`split-explore`), dragged to see that each $1,000 moved
  adds $20, so the algebra in `split-solve` confirms a number the learner has already found. Done by three releases, as
  1.1–1.3.
- **D1.7.5 · No confession in 1.7.** Nothing earlier is taken back.
- **D1.7.6 · 1.7's teaser.** 1.8's hook (D12): 100 ft of fence for a rectangle x ft long and 50 − x wide, asking which
  lengths give at least 600 ft². The fence is drawn as in 1.8 `fence` (gold x across, pink 50 − x up, as in 1.7's area
  pictures), so the next lesson opens on a picture the learner has seen.
- **D1.7.7 · Quote.** Box's 1979 sentence, not used by any lesson now. Its risk is a collision with 1.12 (Modeling
  Variation), planned at the same time; if 1.12's planner also picks it, 1.12 keeps it only if 1.7 is given another, and
  the merger decides. No other quote on modeling with a single verifiable wording fit the 200-character limit.
- **D1.7.8 · Numbers on screen.** Thousands carry commas in captions and KaTeX (`50{,}000`, `2{,}100`), except inside
  the jet's and lot's equations, where the section's style of plain 2000 and 1216 keeps the lines short. Typed answers
  never need a comma (the keypad has none): the your turn's answer is 38.
- **D1.7.9 · The your turn asks for the length.** Solving w(w + 6) = 1216 gives the width 32; the question asks for the
  length, 38. The tempting 32 tests step 4 ("answer the question asked"), the habit the chips teach. Form `exact` only
  (38.0 gets the exact message); hints for 32 and −38.
- **D1.7.10 · Letters.** The variable is x except where the section uses a letter that names the quantity: w (width),
  h (height), s (speed). Typed answers are numbers (`vars: []`), so D22's one-variable rule holds.
- **D1.7.11 · Not to scale.** The reservoir (1 ft drawn as a tenth of the depth) and the containers (the jug, all tanks
  the same height) carry a gray "not to scale" note; the garden, the shadows and the lot are drawn to scale.

#### Quotes

- `ap-01-6-complex-numbers`: "In this manner we are led to the idea of numbers, which from their nature are impossible;
  and therefore they are usually called imaginary quantities, because they exist merely in the imagination." Leonhard
  Euler (1707–1783), Elements of Algebra, 1770, Part I, Section I, Chapter XIII, §143 (trans. John Hewlett, 1822).
  `attributed: false`. Not in quotes.json (Euler's two entries there are other passages).
- `ap-01-7-modeling-with-equations`: "All models are wrong but some are useful." George E. P. Box (1919–2013),
  "Robustness in the Strategy of Scientific Model Building", in Robustness in Statistics (R. L. Launer and
  G. N. Wilkinson, eds.), Academic Press, 1979. `attributed: false`. Not in quotes.json.

### 6.3 Group g3

#### Group g3 (1.8 Inequalities, 1.9 The Coordinate Plane; Graphs of Equations; Circles): needs and decisions

#### Kit additions needed

One addition, for 1.8's your turn. Everything else in 1.8 and 1.9 is built from the kit as it is (`AP.line`,
`AP.intervalTex`, `AP.sym.arrow`, `AP.area`, `AP.plane`, `AP.curve`, `AP.answer` with `vars: []`) and the shared code
(`CH10.eqs`, `CH10.handle`, `CH10.readout`, `CH10.card`, `CH14.table`, `CH8.list`, `W.options`, `E.Arc`, `E.Poly`).

### K1 · `AP.answer` kind `'interval'`, with the pure helpers `AP.ivset` (in `lessons/shared/src/ap-line.js`, beside `AP.intervalTex`)

**Used by:** 1.8 `your-turn` (solve x² ≥ x + 12; answer `(−∞, −3] ∪ [4, ∞)`). Likely also 1.11 (solving inequalities
graphically) and 3.7; one kind serves them all.

**Why the kit can't do it now:** `AP.answer` parses only expressions (`AP.expr`), so a typed `[4, ∞)` is a parse error,
and its keypad has no brackets, ∞ or ∪. The course design lists "interval or union of intervals" as an answer kind,
"first needed 1.8". A lesson-local widget would fork the keypad, its phone layouts, the judging order and the summary
ledger, which the kit owns; so it belongs in `AP.answer`. The alternatives that avoid it (asking for one endpoint, or a
pick) either give the direction of the inequality away or are not typed (§2.1 asks for a typed your turn).

**Pure (Node and browser):**
- `AP.ivset.parse(text) -> { ok: true, set: [{ a, b, openA, openB }, …] } | { ok: false, msg }`.
  - Grammar: `piece (∪ piece)*`; `piece = ('(' | '[') end ',' end (')' | ']')`; `end` = `∞`, `−∞` (also `-∞`, `+∞`), or a
    number expression read by `AP.expr.parse(…, { vars: [] })` and evaluated (so `2/3`, `−1`, `√2`, `0.5` work). Spaces
    are ignored. `U`, `u` and `∪` all mean union; `inf` and `infinity` mean ∞ (typed on a keyboard).
    An end may hold balanced parentheses (the `√` key types `√(` as on the expression keypad, so `[√(2), 3)` is one
    piece): scan with a depth counter; a piece's ends are split at its one comma at depth 0, and the piece closes at the
    first `)` or `]` back at depth 0. Unbalanced parentheses give the brackets message.
  - Messages (gray, not judged; curly apostrophes as the kit's rulings say):
    - "∞ always takes a parenthesis: write ∞) or (−∞." (an infinite end with a bracket)
    - "Write each interval as two ends in brackets, like [2, 5) or (−∞, 3]."
    - "The left end must be smaller than the right end." (a > b, or a = b with an open end)
    - "Join two intervals with ∪."
- `AP.ivset.norm(set) -> set`: pieces sorted by left end; overlapping pieces merged; two pieces that share an end merged
  when either includes it (`[1, 2) ∪ [2, 3]` → `[1, 3]`); a single point `[a, a]` kept; an infinite end is always open.
- `AP.ivset.same(A, B) -> boolean`: equal after `norm`: the same number of pieces, ends equal within
  1e-9 · max(1, |end|), and the same open flags.
- `AP.ivset.endsOnly(A, B) -> boolean`: after `norm`, the same pieces and ends, but at least one open flag differs.
- `AP.ivset.tex(set) -> KaTeX`: each piece by `AP.intervalTex`, joined by ` \cup `.

**`AP.answer(ctx, { kind: 'interval', … })`:**
- `kind` (default `'expr'`, the pilot's behavior, unchanged). With `'interval'`: `answer` is interval text (throws at
  build time if it does not parse); `hints` are `[[text, msg], …]` matched by `AP.ivset.same`; `vars`, `lo`, `hi` and
  `form` are ignored (`form` non-empty throws); `endsMsg` (optional) overrides the default ends message below.
- Keypad keys (`data-key` values, in this order): `(` `[` `)` `]` `,` `∞` `∪` `−` `0`–`9` `.` `/` `√`, then `⌫` and
  `check` last. `keys.drop` / `keys.add` work as for expressions. A laptop types the characters themselves; `-` types −,
  `i` types ∞, `u` or `U` types ∪ (`AP.keepKeys` keeps them from the player).
- Preview: `x \in ` followed by `AP.ivset.tex` of the input once it parses; before that, the raw input.
- Judging order: (1) a parse failure shows its message in gray and judges nothing; (2) `same` as the answer: green ✓, the
  box locks; (3) `same` as a hint's text: that hint in white with a red ✗; (4) `endsOnly` with the answer: red ✗ and
  "Right ends; now check which ends belong: [ or ] includes an end, ( or ) leaves it out." (or `endsMsg`); (5) otherwise
  the fallback with a red ✗.
- Ledger: as for expressions (`player.guesses()[id]` = `'right'` | `'tried'`).
- Teach mode's Show answer types the `answer` text into the box and judges it, as for expressions.
- Layout: as the expression keypad (sideways: the 46% right panel; upright: docked at the bottom). The keypad has 21
  keys plus ⌫ and Check; upright at 360 px it is four rows of six (one cell blank).

**Tests** (`lessons/shared/test/ap-line.test.mjs` for the pure part; `ap-answer.test.mjs` for the widget, laptop and
844×390 and 360×740):

| Check | Expect |
| --- | --- |
| `parse('(−∞,−3]∪[4,∞)')` | ok; pieces `{−∞, −3, true, false}`, `{4, ∞, false, true}` |
| `parse('[2/3, √2)')`, `parse('[2/3, √(2))')` | ok, both; a ≈ 0.6667, b ≈ 1.4142, openA false, openB true |
| `parse('[√(2, 3)')` | not ok, the brackets message |
| `parse('[4, ∞]')`, `parse('4, ∞)')`, `parse('(5, 2)')`, `parse('(1,2)(3,4)')` | not ok, with the ∞, brackets, order and ∪ messages |
| `parse('(-inf, -3] U [4, inf)')` | ok, the same set as the first row |
| `same('[1, 2) ∪ [2, 3]', '[1, 3]')`, `same('(0, 2) ∪ (2, 5)', '(0, 5)')` | true, false |
| `same('(−∞, −3] ∪ [4, ∞)', '[4, ∞) ∪ (−∞, −3]')` | true (order does not matter) |
| `endsOnly('(−∞, −3) ∪ (4, ∞)', '(−∞, −3] ∪ [4, ∞)')` | true |
| `tex(parse('(−∞,−3]∪[4,∞)').set)` | `'(−\\infty,\\ −3] \\cup [4,\\ \\infty)'` |
| widget: answer `(−∞,−3]∪[4,∞)`; type `[4,∞)` (a hint) | the hint in white, a red ✗, Continue locked |
| widget: type `(−∞,−3)∪(4,∞)` (no hint for it) | the ends message, a red ✗ |
| widget: type `[4,∞]` | the ∞ message in gray, no mark, nothing recorded |
| widget: type the answer with the pieces swapped | green ✓, locked; ledger `'right'` after a wrong try records `'tried'` |
| widget: `kind: 'interval'` with `form: ['exact']` | throws |
| the pilot's expression call | unchanged (its own tests pass) |
| layout at 844×390, 812×375 and 360×740 | every key on screen, clear of the Back and Continue zones and the subtitle |

### Not kit additions (lesson-local, in each lesson's `src/figures.js`)

- 1.8 `FIG.signChart(scene, L, { zeros, rows: [{ tex, color, signs }], product: { tex, signs }, notes })` → `{ show()
  (row by row), test(values) (gray test values drop onto the pieces), pick(i, color) (frames a product piece), hide(),
  mobs }`: rows of KaTeX labels and white "+"/"−" placed at the line's piece centers, gray dashed zero lines. Only 1.8
  draws sign charts (1.11 solves graphically), so it stays local.
- 1.8 the fence (rectangle with posts, live x), the two tickets, the sideways phone table (a KaTeX `array` label).
- 1.9 the street grid (gray lines every block, numbers, café and house glyphs): `AP.plane`'s grid re-spaces to every 2
  blocks on a phone (`niceStep` at 48 px), but the hook needs every corner. Circles: `E.Arc(center, r, 0, 360)` with an
  updater for live center and radius (one stroke, draws on with `Create`, no seam), not two `AP.curve` half-circles.
  Half-planes and bands: an `E.Poly` whose corners are re-measured from the visible view every frame. The cubic base
  `FIG.cubic = (x) => x * x * x - 4 * x`, `FIG.sq = (x) => x * x` and `FIG.rt = (x) => Math.sqrt(x)` for `AP.curve`.
  1.9's teaser pool (1.10 `pool`'s drawing) and 1.8's teaser street grid (a copy of 1.9's) are lesson-local too. The dashed empty corner tile in `complete-guess` is
  `A.tile(1, 1).sides` set to `dash` by the lesson.

#### Decisions

- **D1.8.1 · 1.8's hook.** The section's worked examples are all linear or abstract until the carnival; its application
  about fencing a rectangular garden with a fixed fence and a minimum area is the one real question whose answer needs
  the whole lesson (moving terms, multiplying by −1, factoring, a sign chart). We keep the question and change the numbers
  to 100 ft and 600 ft², whose answer is [20, 30]. The tempting wrong pick, "20 ft or more", is the belief that a longer
  garden is a bigger one. **For the caller:** 1.7's teaser should preview this hook (a fixed fence, a minimum area).
- **D1.8.2 · No confession in 1.8.** The quotient example's warning ("don't multiply by 3 − x") adds a caution; it does
  not take back a rule the lesson stated, so there is no "I have to confess" (D7's standard).
- **D1.8.3 · 1.8's your turn is typed as intervals.** Solving an inequality means writing a set, so the answer is typed
  in interval notation through the new `'interval'` kind (K1). x² ≥ x + 12 was chosen because its answer is a union (both
  ∪ and brackets get used) and its tempting wrong answer, [4, ∞), has a clear reason (forgetting that large negative x
  also make x² large), explained in `your-turn-why` with the test value −5.
- **D1.8.4 · Signs are not verdicts.** The sign charts write "+" and "−" in white, and the opening table writes "yes"
  in white and "no" in gray, never ✓/✗ or green/red: §2.4 keeps green and red for the learner's answers. Chosen product
  pieces frame blue at the reveal.
- **D1.8.5 · The explore.** One `CH10.handle` test point on the real line (`test-point`), done after a release in each of
  the three pieces: it shows why one test value settles a whole piece, which the sign chart then organizes (D16's single
  handle on a track).
- **D1.8.6 · Rules on the card.** "Rules for Inequalities" states the four rules the lesson uses (add/subtract, multiply
  or divide by a positive, by a negative). The reciprocal, adding and transitivity rules go to the guide (D20's pattern).
- **D1.8.7 · Many guesses, one held.** 1.8 has eight picks plus the your turn, because nearly every example has a single
  tempting wrong answer the section itself warns about (the flip, alternating signs, the undefined end, dropped bars).
- **D1.8.8 · Length.** 1 + 31 beats, about 25 minutes, like 1.2: the section covers linear, nonlinear, absolute value and
  modeling inequalities.
- **D1.8.9 · The steps beat.** `steps` (27) lists the five steps of the section's guidelines just before the your turn,
  as chips that light in order, so the your turn practices a stated method rather than introducing one.
- **D1.9.1 · 1.9's hook.** The section's applications give a street grid, two friends and a café halfway between them,
  and ask where the café is and how far each walks. We keep the grid, the friends and the café (homes at 2nd & 3rd and
  10th & 9th, café at 6th & 6th, so Mia is a 3-4-5 triangle from it) and ask a sharper question with one answer that the
  lesson's circles settle: how many corners are exactly 5 blocks away in a straight line? (12; the tempting 4 counts
  only the corners straight along the streets.) The section's own questions are answered on the way: the café is the
  midpoint (`midpoint`), and each friend is 5 blocks away in a straight line, 7 walking (`distance`). This is D4's move
  (a sharper question about the section's own scenario).
- **D1.9.2 · No confession in 1.9.** Nothing the lesson says is taken back.
- **D1.9.3 · 1.9's your turn is a number.** The radius of x² + y² + 4x − 10y = 7 (6) uses the kit's number answer as it
  is. The center is asked as a pick in `circle-guess`, where its sign trap lives, so the design's point kind ("first
  needed 1.9") is not needed yet; it waits for the first lesson that types a point.
- **D1.9.4 · 1.9's teaser.** 1.10's hook (D12): the pool filled by a hose, 3 ft deep at 2 hours and 6 ft at 6 hours,
  asking how deep it was when the hose went on. The teaser redraws 1.10 `pool`'s side view lesson-locally (gold clock,
  pink depth: listed in 1.9's color table as the one reuse of gold).
- **D1.9.5 · Graphs that are not y = f(x).** Circles are lesson-local arcs (D above); x = y² − 2 is drawn as the two
  `AP.curve` halves y = ±√(x + 2), which meet at (−2, 0) because `AP.plot.sample` finds the domain edge exactly; the
  lower half is the mirror image in `sym-guess`, so the split shows the symmetry rather than hiding a seam.
- **D1.9.6 · The city's grid is not `AP.plane`'s.** Streets are drawn every block by the lesson (see above); `AP.plane`
  appears only from `plane` on, where its re-spacing is what we want.
- **D1.9.7 · Colors in a circle's equation.** h gold and k pink (the design's rule: a number takes the color of the
  direction it moves things; `AP.formTex`'s defaults agree); the squares violet (§2.3's exponent role); r white (a length
  in every direction). "Standard form" is named only in the guide: the card says "Equation of a Circle", and the term
  returns with the conics.
- **D1.9.8 · Names.** The friends are Mia and Leo (made up), as 1.1 made up its towns.
- **D1.9.9 · Left out.** The parallelogram example, y = |x|, the graphing-calculator example and the taxicab distance go
  to the guide with our numbers; the satellite's orbit is an ellipse and waits for Chapter 11.
- **D1.9.10 · Length.** 1 + 31 beats, about 25 minutes: the section has five topics (plane, distance and midpoint,
  graphs and intercepts, circles, symmetry).
- **D1.9.11 · Names added to §2.2's table** (card texts, our wording):

| Name (on screen and in captions) | Card text | Lesson |
| --- | --- | --- |
| Rules for Inequalities | Adding or subtracting the same quantity on both sides keeps an inequality's direction. Multiplying or dividing both sides by a positive number keeps it; by a negative number reverses it. | 1.8 |
| The sign of a product | A product or quotient with an even number of negative factors is positive; with an odd number, negative. A factor changes sign only where it is 0. | 1.8 |
| Absolute value inequalities | For $c > 0$: $\lvert x - a \rvert < c$ means $a - c < x < a + c$ (within c of a); $\lvert x - a \rvert > c$ means $x < a - c$ or $x > a + c$. The same with ≤ and ≥. | 1.8 |
| Distance Formula | The distance between $(x_1, y_1)$ and $(x_2, y_2)$ is $\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$: the Pythagorean Theorem on the across and up gaps. | 1.9 |
| Midpoint Formula | The midpoint of the segment from $(x_1, y_1)$ to $(x_2, y_2)$ is $\left(\tfrac{x_1 + x_2}{2}, \tfrac{y_1 + y_2}{2}\right)$: average the x's and average the y's. | 1.9 |
| Intercepts | x-intercepts: where a graph meets the x-axis; set $y = 0$ and solve for x. y-intercepts: where it meets the y-axis; set $x = 0$ and solve for y. | 1.9 |
| Equation of a Circle | The circle with center $(h, k)$ and radius $r$ is $(x - h)^2 + (y - k)^2 = r^2$: every point at distance r from the center. Centered at the origin: $x^2 + y^2 = r^2$. | 1.9 |
| Symmetry | About the y-axis: replacing x by −x gives the same equation. About the x-axis: replacing y by −y does. About the origin: replacing both does. | 1.9 |

  Words named in captions, not on cards: inequality, solution, sign chart, test value (1.8); coordinate plane, x-axis,
  y-axis, origin, quadrant, coordinates, graph, parabola, x-intercept, y-intercept, center, radius, diameter, completing
  the square, symmetric (1.9).

#### Quotes

- **1.8 `ap-01-8-inequalities`:** "All analysts spend half their time hunting through the literature for inequalities
  which they want to use and cannot prove." Harald Bohr (1887–1951), as reported by G. H. Hardy, "Prolegomena to a
  chapter on inequalities" (his retiring presidential address to the London Mathematical Society, 8 November 1928),
  Journal of the London Mathematical Society 4 (1929), 61–78. `attributed: true` (Hardy reports it as Bohr's remark).
  Review: "Most analysts" corrected to "All analysts", the wording secondary sources quoting Hardy agree on. **For the
  builder to check once** against the article: "and cannot prove" (one later book has "but cannot prove").
  Neither Bohr nor this remark appears in `quotes.json`.
- **1.9 `ap-01-9-the-coordinate-plane-graphs-of-equations-circles`:** "Algebra is but written geometry and geometry is
  but figured algebra." Sophie Germain (1776–1831), Pensées diverses, in Œuvres philosophiques de Sophie Germain, ed.
  Hippolyte Stupuy (Paris, 1879), p. 264 (placed there by the MAA's "Quotations in Context" column); French « L'algèbre n'est qu'une géométrie écrite, la géométrie n'est qu'une algèbre
  figurée. » `attributed: false` (her own written words, published after her death); the English is
  R. E. Moritz's (Memorabilia Mathematica, 1914), the usual rendering; review removed the planner's added comma. Germain appears nowhere in `quotes.json`. Lagrange's line on algebra and geometry joining (17-6), Fermat's
  locus (17-1) and Descartes's lines (04-8) were passed over because they are already used.

### 6.4 Group g4

#### Group g4 (1.10 Lines, 1.11 Solving Equations and Inequalities Graphically, 1.12 Modeling Variation): needs

#### Kit additions needed

### K-g4.1 · Typed equations in x and y: `AP.expr.parseEq`, `AP.expr.sameEq`, `AP.answer({ kind: 'equation' })`

The course design's answer-kind table lists "equation in x and y: the two equations have the same solution points
(sampled), whatever the arrangement" as first needed in 1.10. 1.10's YOUR TURN asks for an equation of a line, which a
learner may rightly write as y = −⅔x + 3, 2x + 3y = 9, 3y = −2x + 9 or y − 1 = −⅔(x − 3). `AP.answer` today judges one
expression in one variable (a leading "y =" is dropped), so 2x + 3y = 9 would not even parse: a right answer blocked,
which the design names as an anti-goal. Lesson-local code cannot do it, because the box, the keypad, the judging order
and the ledger all live inside `AP.answer`.

- **`AP.expr.parseEq(text, { vars: ['x', 'y'] }) -> { ok: true, left, right } | { ok: false, at, msg }`** (pure, in
  `ap-expr.js`). Exactly one "=" (the keypad's `=`, or typed); each side through `AP.expr.parse` with the same vars.
  - No "=": if the text has no `y`, it is read as `y = text` (so "−2/3x + 3" is accepted, as the pilot accepts it today);
    if it has a `y`, `{ ok: false, at: text.length, msg: 'Type a whole equation, with an = sign' }`.
  - Two or more "=": `{ ok: false, at: <the second =>, msg: 'Use one = sign' }`.
  - An empty side: the parser's own "something is missing" message at that side.
- **`AP.expr.sameEq(a, b, { lo: -10, hi: 10, n: 40 }) -> boolean`** (pure). a and b are parsed equations. With
  g = left − right for each, the equations are the same when g_a is a nonzero constant multiple of g_b, which for lines
  (and circles) is exactly "the same solution points":
  - sample n fixed points (x_k, y_k) in [lo, hi]², k = 0 … n − 1 (never random):
    x_k = lo + (hi − lo)·((k + 0.5)/n + 0.0123·sin(k)) (`same`'s formula) and
    y_k = lo + (hi − lo)·((j + 0.5)/n + 0.0123·cos(1.7k)) with j = (7k) mod n (n = 40 by default; 7 and n share no factor,
    so the j are a reordering of 0 … n − 1). The reordering spreads the points over the square; with j = k they would all
    lie near the diagonal y = x;
  - skip a point where either g is undefined; at least 12 points must remain, else false;
  - c = g_a / g_b at the remaining point where |g_b| is largest; false if that |g_b| < 1e-9, c is not finite, or
    |c| < 1e-12 (so "0 = 0" is never the same as a line);
  - true when every remaining point has |g_a − c·g_b| ≤ 1e-9 + 1e-7·max(|g_a|, |c·g_b|).
  - (The design's wording "sampled solution points" is met for every equation Chapter 1 asks for. Equations equal only
    on their solution sets, such as y = x and y³ = x³, are judged different; no lesson asks for one. Decided in D-g4.1.)
- **`AP.answer(ctx, { kind: 'expression' | 'equation', … })`**, default `'expression'` (the pilot's call is unchanged).
  With `'equation'`:
  - `answer` and every hint's wrong text are equation strings (or bare expressions, read as y = …) parsed by `parseEq`
    with `vars` (default `['x', 'y']` for this kind); `AP.answer` throws if `answer` does not parse;
  - the box reads the input with `parseEq`; a parse failure shows its message in gray and judges nothing (step 1);
  - steps 2–5 of the judging order use `sameEq` in place of `same`;
  - each `form` check runs on both sides' ASTs and must pass on both (so `exact` catches "2x + 3y = 9.0");
  - `preview` defaults to `''` and the live preview shows the whole equation (`left = right`, KaTeX through `toTex`);
  - `lo`, `hi` are the sampling box for both x and y;
  - the ledger, the insets, `fill`, `lock` and the rebuild behave exactly as for expressions.
  - The keypad gets `y` and `=` only through `keys.add` (the lesson passes `{ add: ['y', '='] }`), so existing calls see no
    change. DOM: `.ap-keys [data-key="y"]`, `.ap-keys [data-key="="]`; everything else as now.
- **Tests** (`lessons/shared/test/ap-expr.test.mjs` and `ap-answer.test.mjs`, added cases):

| Call | Expect |
| --- | --- |
| `parseEq('2x+3y=9')`, `parseEq('y=-2/3x+3')`, `parseEq('x=4')` | ok |
| `parseEq('-2/3x+3')` | ok, left `y`, right the expression |
| `parseEq('2x+3y')`, `parseEq('2x=3y=4')` | not ok: "Type a whole equation, with an = sign"; "Use one = sign" at index 5 |
| `sameEq` of `y=-2/3x+3` with `2x+3y=9`, `3y=-2x+9`, `y-1=-2/3(x-3)`, `2x+3y-9=0`, `9=2x+3y`, `-2/3x+3` | all true |
| `sameEq` of `y=-2/3x+3` with `y=2/3x-1`, `y=-3/2x+11/2`, `y=-2/3x+1`, `0=0` | all false |
| `sameEq` of `x=4` with `2x-8=0` / with `y=4` | true / false |
| `sameEq` of `y=x` with `x-y=0` / with `5x-9=0` / with `y=x+0.001` | true / false / false |
| the sample points for n = 40, lo −10, hi 10 | 40 distinct points; at least one in each quarter of the square |
| `sameEq` of `(x-2)^2+(y+1)^2=9` with `x^2+y^2-4x+2y-4=0` | true |
| `AP.answer` (kind `equation`, answer `y=-2/3x+3`, form `['exact']`): `2x+3y=9` | ✓, locks, ledger `'right'` |
| the same box: `y=2/3x-1` (a hint) / `y=x` / `2x+3y=9.0` / `2x+3y` | hint and ✗ / fallback and ✗ / the `exact` message, no mark / gray parse message, not judged |
| keys `{ add: ['y', '='] }` | `[data-key="y"]` and `[data-key="="]` before ⌫ and Check; layout at 844×390, 812×375, 360×740 as test 6 of §4.5 |
| an existing `kind`-less call (the pilot's) | behaves exactly as before (the pilot's lesson tests pass) |

- **Beats:** 1.10 `your-turn` only. The 1.9 planner may want it for a circle's equation; the API above covers that
  (the circle row of the tests).
- **If the kit owner declines it:** 1.10's your turn becomes the expression kind with preview "y = ", prompt "…perpendicular
  to 3x − 2y = 8. Type y in terms of x.", answer `-2/3x+3`, and the same hints written as expressions; its Learn caption
  adds "Write it as y = …". Nothing else in 1.10 changes.

### Used from group g3: the interval answer kind (needs-g3 K1)
- **1.11 `your-turn`** solves x³ − 2x² − x ≤ −2 and is typed through `AP.answer({ kind: 'interval' })` exactly as needs-g3
  K1 specifies: `answer` `(−∞,−1]∪[1,2]`, `form` `[]`, hints `[−1,2]`, `[1,2]`, `[−1,1]∪[2,∞)`, the default ends message.
  Nothing beyond K1 is needed (its keypad has every key the answer uses: `(` `[` `)` `]` `,` `∞` `∪` `−` and digits).
  K1's widget tests gain one case from 1.11: answer `(−∞,−1]∪[1,2]`; type `[−1,2]` → that hint in white, a red ✗.
- **If K1 is declined,** 1.8 and 1.11 lose their typed interval answers together; 1.11's your turn then follows whatever
  replacement 1.8 adopts, with the same three wrong answers as hints.

### Not asked for (built from the kit as it is)
- Vertical lines (`FIG.vline`), a line turning about a point (`FIG.turnLine`), axis names (`FIG.axisNames`), the pool, the
  lamp, the storm, the cylinder and the bars are lesson-local drawings in each lesson's `src/figures.js`.
- Lines are `AP.curve` with `x => x` and params `{ a: m, h: x₁, k: y₁ }`; slope triangles are `CH17.legs` (ch17.js is in
  every lesson's shared scripts); the turned triangle is `CH10.poly` with `moveTo(CH10.sim(…))`.
- Solution intervals on a plane's x-axis reuse `AP.line` laid over the axis (D1.11.2); no new interval drawer.
- The deep zoom of 1.11 uses `ctx.frame` (D1.11.5); `AP.plane`'s numbers and `AP.curve`'s sampling already follow the
  camera at any scale.

#### Decisions

- **D-g4.1 · Equations are judged by proportional sides.** `sameEq` tests g_a = c·g_b on fixed sample points. For lines
  this is exactly "same solution set"; for circles too. It is simple, deterministic and fast, and it never accepts a wrong
  line (two different lines are never proportional). The design's broader wording waits for a lesson that needs an
  equation whose arrangements are not constant multiples.
- **D-g4.2 · Names added to §2.2's table** (name on screen and in captions; card text, ≤ 240 characters):

| Name | Card text | Lesson |
| --- | --- | --- |
| Slope | The slope of the line through $(x_1, y_1)$ and $(x_2, y_2)$, $x_1 \ne x_2$, is $m = \dfrac{y_2 - y_1}{x_2 - x_1}$: rise over run. Any two points of the line give the same slope. A vertical line has no slope. | 1.10 |
| Point-slope form | The line through $(x_1, y_1)$ with slope $m$ is $y - y_1 = m(x - x_1)$. | 1.10 |
| Slope-intercept form | The line with slope $m$ that crosses the y-axis at $(0, b)$ is $y = mx + b$. | 1.10 |
| Vertical and horizontal lines | The vertical line through $(a, b)$ is $x = a$ (it has no slope); the horizontal line through it is $y = b$ (slope 0). | 1.10 |
| General equation of a line | Every line is the graph of an equation $Ax + By + C = 0$, with $A$ and $B$ not both 0, and every such graph is a line. $B = 0$ gives a vertical line. | 1.10 |
| Parallel lines | Nonvertical lines with equal slopes never meet, and nonvertical lines that never meet have equal slopes. | 1.10 |
| Perpendicular lines | Two lines with slopes $m_1$ and $m_2$ meet at right angles exactly when the slopes multiply to $-1$: $m_2 = -\dfrac{1}{m_1}$. Every horizontal line meets every vertical one at right angles. | 1.10 |
| Solving an equation graphically | Move every term to one side and graph $y =$ that side: the solutions are its x-intercepts. Or graph each side: the solutions are the x-coordinates where the graphs meet. | 1.11 |
| Solving an inequality graphically | Move every term to one side and graph $y =$ that side. For $\ge 0$ keep the x's where the graph is on or above the x-axis; for $\le 0$, on or below. $>$ and $<$ leave out the ends. | 1.11 |
| Direct variation | $y = kx$ for a constant $k \ne 0$: y varies directly as x, or is proportional to x. $k$ is the constant of proportionality; the graph is a line through the origin with slope $k$. | 1.12 |
| Inverse variation | $y = \dfrac{k}{x}$ for a constant $k \ne 0$: y varies inversely as x, or is inversely proportional to x. The product $xy$ is always $k$. | 1.12 |
| Joint variation | $z = kxy$: z varies jointly as x and y. $z = k\dfrac{x}{y}$: z varies directly as x and inversely as y. | 1.12 |

  Words named in captions, not on cards: rise, run, y-intercept, x-intercept, family of lines, negative reciprocal
  (1.10); algebraic method, graphical method, window (1.11); proportional, constant of proportionality, varies
  directly, inversely, jointly, inverse square (1.12).

### 1.10 Lines
- **D1.10.1 · The hook.** The course book's pool application gives the depth equation and asks what its slope and
  intercept mean. We give two readings instead (3 ft at 2 h, 6 ft at 6 h), so the hook needs the whole lesson (slope,
  point-slope, slope-intercept) and has one answer, 1.5 ft, with two tempting wrong ones: 0 ft (assuming it started empty,
  which, rising 1.5 ft an hour to reach 3 ft at 2 h, would give 9 ft at 6 h) and 1 ft (taking 6 ft ÷ 6 h = 1 ft an hour as
  the rate and backing up 2 h from 3 ft; that rate would give 7 ft at 6 h, not 6). The intercept 1.5 ft
  differs from the book's.
- **D1.10.2 · Slope is reviewed, not retaught.** Geometry's 17.3 taught slope with similar triangles at length. 1.10
  gives it five beats (`plot` to `any-two`) and spends the rest on equations of lines, as the section does.
- **D1.10.3 · Colors.** Run and everything across (x-intercepts, a in x = a, time) gold; rise and everything up (the
  y-intercept b, b in y = b, depth) pink, following D3. A slope from a triangle is written with a pink top and a gold
  bottom; a slope given as one number is white. A second line is lavender. In `perp-turn` the turned triangle keeps its
  side colors on purpose (the table in §3.10 says so).
- **D1.10.4 · Lines are curves of the kit.** A nonvertical line is `AP.curve(scene, x => x, { params: { a: m, h: x₁, k: y₁ } })`,
  which is literally the point-slope form y = m(x − x₁) + y₁ and gets the kit's resampling and clipping for free. Vertical
  lines and the turning line are lesson-local segments.
- **D1.10.5 · No confession.** The section never takes anything back. We considered claiming "every line is y = mx + b"
  in `slope-intercept` and taking it back at `general`, but that would plant a false statement just to retract it;
  `general` presents the general form as covering vertical lines instead.
- **D1.10.6 · Perpendicular slopes by turning a triangle.** The section proves m₁m₂ = −1 with the Pythagorean Theorem and the
  Distance Formula. The lesson turns the slope triangle a quarter turn, which shows run and rise swapping with one sign
  change. It is a picture, not a proof, like D9's area pictures; the section's proof is in the guide.
- **D1.10.7 · The your turn asks for an equation, in any arrangement** (K-g4.1), with `form: ['exact']`. Its tempting
  wrong answer is y = ⅔x − 1 (reciprocal without the sign), the slip the section's own warning targets; the other two
  slips (−3/2 slope, and the right slope through the wrong point) get hints.
- **D1.10.8 · The your turn has no world figure** (§2.6): the given line and point are written, not drawn, so the learner
  must find the slope from the equation; `your-turn-why` draws them.
- **D1.10.9 · Axis names** ("t (hours)", "y (feet)") are lesson-local labels at the frame box's edges, in the color of
  their variable; `AP.plane` stays unchanged. Beats with names never pan.
- **D1.10.10 · Teaser.** 1.10's teaser is 1.11's hook (D12's rule).

### 1.11 Solving Equations and Inequalities Graphically
- **D1.11.1 · The hook.** The section's worked example solves x³ − 6x² + 9x = √x on [1, 6] and an exercise asks for its
  two other solutions. We ask for all solutions of x³ − 8x² + 16x = 3√x: in the first view two crossings show clearly and
  the curves seem to share the origin, so 2 and 3 are the tempting answers; zooming ×50 near 0 shows the fourth, ≈ 0.04
  (0.0365). Checked numerically: the solutions are 0, 0.03647, 2.64136, 5.14978; the difference curve's dip near 0 bottoms
  at (0.0089, −0.141).
- **D1.11.2 · Intervals on a plane's x-axis reuse `AP.line`.** `AP.line(scene, { y: 0, span: [−100, 100], numbers: false,
  ticks: { every: 1e6 }, arrows: false, z: 3 })` lies exactly on the plane's x-axis (white over white), draws no ticks,
  numbers or arrows of its own, and gives `interval()` with 1.8's open, closed and infinite ends. No kit change.
- **D1.11.3 · The your turn: x³ − 2x² − x ≤ −2, typed as intervals.** (Replaces an earlier √(x + 5) = x − 1, which
  repeated 1.5's your turn and was not from this section.) It is the section's cubic-inequality example with numbers
  changed and ≤ in place of ≥, chosen so the crossings −1, 1 and 2 are whole numbers and the answer (−∞, −1] ∪ [1, 2] can be
  judged exactly with needs-g3's interval kind (K1). The keypad leaves no room for a graph (§2.6), so the screen states
  the graph's three crossings in a gray note, as `cubic-guess` shows its readings; the skill tested is the lesson's: move
  every term to one side and read which stretches lie on or below the axis. The tempting wrong answer, [−1, 2], is the
  "≤ 0 means between the crossings" rule that was right for the U in `below-guess`; `your-turn-why` draws the cubic, whose
  middle stretch is above the axis (y = 2 at x = 0). The ≤ (not the example's ≥) keeps the your turn from repeating
  `cubic-guess`'s pattern (a middle and a right stretch).
- **D1.11.4 · Readings to two decimals,** as the section states them (≈ 2.64), with "about" in captions and ≈ on screen.
- **D1.11.5 · Deep zooms by the camera.** `AP.pan` limits a unit to 400 px; `hidden` needs about 1,500 px a unit, so it
  frames with `ctx.frame` and does not turn panning on. The plane re-spaces (steps of 0.01) and the curve resamples at that
  scale, so the dip is drawn true (no "graph that lies").
- **D1.11.6 · No confession.** The lesson never says the first window shows every solution; `resolve` teaches that a
  window can hide solutions as a new point, not a retraction.
- **D1.11.7 · No calculator words.** Where the section says to use a calculator's trace, zero or intersect, the lesson's
  camera zooms and the lesson draws the readings; the guide mentions the commands once.
- **D1.11.8 · Teaser.** 1.11's teaser is 1.12's hook.

### 1.12 Modeling Variation
- **D1.12.1 · The hook.** The section's light-source example asks by what factor brightness changes when the distance
  doubles. We use a reading lamp and a book, 900 lux at 1 m, and triple the distance, so the answer is a ninth (100 lux)
  and the tempting wrong answers are a third (inverse, no square) and a 27th (a cube). Lux is a real unit of how brightly a
  surface is lit; the section's "watts per square meter" is left out.
- **D1.12.2 · Units changed so the planes draw at one scale.** `AP.plane` draws x and y at the same pixels per unit. The
  thunder example in feet (thousands of feet against seconds) and Boyle's law in kPa and m³ would be lines too flat or
  too steep to read. We use kilometers and seconds (k = 1/3 km/s, the "divide the seconds by 3" rule; the real speed is
  about 0.343 km/s, D1.12.8) and atmospheres and liters (P = 12/V on a square plane). No kit change.
- **D1.12.3 · Colors name a variable's role.** Input gold, output pink, the axes they sit on; exponents violet (D3);
  a second input (L, m₂) lavender. The only crossing of Chapter 1's "pink is up" is the horizontal pink brace for the
  storm's distance in `storm`, listed in §3.12's color notes.
- **D1.12.4 · The explore shows PV as an area.** Dragging V moves a point on P = 12/V, and the rectangle from the origin to
  the point keeps area 12: the constant product of inverse variation made visible. One handle on a track (D16).
- **D1.12.5 · The inverse-square picture is ours.** The section shows light spreading over spheres of radius 1, 2, 3. We draw
  windows 1, 2 and 3 m from the bulb, seen face-on as grids of 1, 4 and 9 squares, which a phone shows better than nested
  spheres. The sphere's area 4πr² is in the beat's answer and the guide.
- **D1.12.6 · The your turn is a number, with no form.** The answer 4 is a whole number; `exact` would refuse a learner's
  "4.0", which is not wrong here.
- **D1.12.7 · Teaser.** The next lesson is 2.1 Functions, not planned yet; like D12 for 1.3, the teaser is our own preview
  built from this lesson's P = 12/V. If 2.1's hook differs, only `teaser` changes.
- **D1.12.8 · The speed of sound.** k = 1/3 km/s rounds the real 0.343 km/s; `storm-line`'s caption says "about" and the
  guide gives the real value.
- **D1.12.9 · No confession.** Nothing is taken back.

### Shared
- **D-g4.3 · Your turns and figures.** All three your turns follow §2.6 (no world figure while the keypad is up), unlike the
  pilot's, which shows its curve; each lesson's `your-turn-why` draws the picture.
- **D-g4.4 · Lengths.** 1.10 has 1 + 31 beats (about 25 minutes), 1.11 has 1 + 27 (about 25), 1.12 has 1 + 27 (about 25).
- **D-g4.5 · Teaser chain.** 1.9's teaser should be 1.10's hook (the pool: 3 ft at 2 h, 6 ft at 6 h; how deep at the
  start?); the 1.9 planner or the merge sets that. 1.10 → 1.11 → 1.12 are chained here.

#### Quotes

Three new entries for `lessons/shared/quotes.json`; none of these quotes (or, for Hamming and Hooke, these people) appears
in the file now. Each is a plain-text quote beat.

1. `ap-01-10-lines`: Euclid (fl. 300 BC), "A straight line is a line which lies evenly with the points on itself."
   Elements, Book I, Definition 4, in Thomas L. Heath's translation (The Thirteen Books of Euclid's Elements, Cambridge,
   1908). `attributed: false`.
2. `ap-01-11-solving-equations-and-inequalities-graphically`: Richard W. Hamming (1915–1998), "The purpose of computing is
   insight, not numbers." The motto of his Numerical Methods for Scientists and Engineers (McGraw-Hill, 1962).
   `attributed: false`. (The course book's own sidebar quote in this section is not used, on purpose.)
3. `ap-01-12-modeling-variation`: Robert Hooke (1635–1703), "Ut tensio sic vis; That is, The Power of any Spring is in the
   same proportion with the Tension thereof: That is, if one power stretch or bend it one space, two will bend it two, and
   three will bend it three, and so forward." Lectures de Potentia Restitutiva, or of Spring (London, 1678).
   `attributed: false`. Spelling and capitals as in the 1678 text. Review (Dec 2026): the wording matches a secondary
   transcription word for word; no facsimile could be reached, so the builder still checks it against one before adding
   the entry. Euclid's wording is Heath's (checked); Hamming's motto is "computing" in the 1962 book (checked; some later
   sources write "computation").

