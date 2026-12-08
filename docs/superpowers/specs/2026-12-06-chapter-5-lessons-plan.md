# Chapter 5 lessons: plan (inequalities)

Date: 2026-12-06. Status: plan for the build lanes. Every open question is decided here (section 5, "Decisions"); nothing waits for the owner.

## 1. Scope

One lesson per lesson of the source's Chapter 5, in its order. The chapter compares instead of equating: the rules of inequality; the Exterior Angle Theorem; the order of a triangle's sides and angles; the Triangle Inequality Theorem. The chapter's summary and review is skipped.

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `05-1-properties-of-inequality` | Properties of Inequality | 1 + 34 |
| `05-2-the-exterior-angle-theorem` | The Exterior Angle Theorem | 1 + 37 |
| `05-3-triangle-side-and-angle-inequalities` | Triangle Side and Angle Inequalities | 1 + 33 |
| `05-4-the-triangle-inequality-theorem` | The Triangle Inequality Theorem | 1 + 29 |

Every scene, example and number comes from the source lesson's opening scene, its text or its problems, described here in our own words; every sentence and drawing is new. Numbers we chose or computed (coordinates, the position of a flying object, a frog's turning angle) are listed with each lesson's *World* and in the Decisions. No lesson needs a generic placeholder.

Out of scope: code, commits other than this plan, the quotes (below), the chapter review.

## 2. Rules every Chapter 5 lesson shares

### 2.1 Structure

- **Beat 1 is `Q.beat()`**, the shared opening quote; it is not designed here. `lessons/shared/quotes.json` needs the four folder names as keys before the build; each entry's `ask`/`answer` should tie the quote to the lesson's hook (the bartender's row of customers; the two watchers; the stretched portrait; the frog). Beat numbers below start at 2 and are the step numbers the teacher's guide prints.
- Each lesson: the source's everyday scene (**HOOK**); a guess before every reveal, the learner's yellow pick staying beside the blue truth; a name only after the thing is on screen and understood; one idea per caption; a reason after every rule; a **CONFESSION** only where the lesson takes back something it said, drew or skipped; a **YOUR TURN** with a tempting wrong answer that gets its own caption; the hook resolved (**HOOK RESOLVED**); a **TAKEAWAY** beat stating on screen what to keep; a **TEASER**.
- Continuous flow: no title cards or section headings. A teaser previews the next lesson's scene; only its teach line names the next lesson.
- Every beat carries `guide {learn, teach, ask, answer}` and a `screens` line for the guide. Guess beats set after-reveal captions with `ctx.say(learn, teach)`; they are listed under *After* (one per choice where the reason differs).
- One guess is **held**: 05-2 `always` is answered early and judged in `resolve` (the Chapter 3 pattern: the pick lives in `S`, `ctx.ask` returns it on rebuild, `resolve` rebuilds the options with `setDraft(saved)`, `lock()`, then `reveal`).
- Files per lesson, as in Chapter 3: `lesson.config.json` (title = the lesson's name only), `src/figures.js` (line art and World constants), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/`, plus `src/<topic>.js` for pure maths where noted (unit-tested).
- Notation (as Chapter 3): ∠ABC is the angle, ∡ABC its measure (KaTeX `\angle`, `\measuredangle`); segment $\overline{AB}$, but a length is written AB (two letters side by side, as in the Properties of Equality lesson); △ for a triangle, ≅ for congruent (as in Chapter 4).

### 2.2 Colors

Fixed roles: background `#000000`; text and line art `#FFFFFF`; muted `#888888` (ground hatching, counters, construction arcs, idle arcs, stars); guess `#FFFF00`; truth `#58C4DD`; right `#83C167` / wrong `#FC6255` only on ✓ and ✗.

Quantities (one color per quantity inside a lesson; two measures shown equal share a color, as in Chapter 3):

| Color | 05-1 | 05-2 | 05-3 | 05-4 |
| --- | --- | --- | --- | --- |
| gold `#F0AC5F` | a (the first-named, larger number: man a, bar a; ∡APB; 3 in 12 = 3 + 9; −4 in 7 = −4 + 11; 5 on the number line) | ∠1 = ∠A, a remote interior angle; ∠U in JUD | the longer side (EA in the portrait, BC in the proof) | the first jump (4 ft) and side AB |
| pink `#EE8FC6` | b (man b, bar b; ∡BPC; 9; 11; 4 on the number line) | ∠2 = ∠CBD, the exterior angle (every exterior angle) | the angle opposite the shorter side (∠A in the portrait, ∠B in the proof) | the second jump (6 ft), side BC and BD = BC |
| periwinkle `#8C93F5` | c (man c, block c, bar c; ∡APC; 12; 7; the factor −1) | the interior angle beside the exterior one (∠ABC; ∠JDU) | the shorter side (EB, AC) | ∡ACD |
| teal `#5CD0B3` | — | ∠C, the other remote interior angle, and ∠CBP once shown equal to it; ∠J in JUD | the angle opposite the longer side (∠B in the portrait, ∠CAB in the proof) | the distance d from the start, side AC |
| lavender `#C08CE8` | d (block d) | ∠PBD | ∡1 = ∡2 (equal base angles) | ∡1 = ∡2 (equal base angles) |

White: ∠3, vertical-angle marks, equal-length ticks, right-angle squares, every side not listed. 05-1 colors by letter: a property statement is about any numbers, so a letter keeps its color across pictures (Decision D5).

### 2.3 Judging (as the pilot and Chapters 1–3)

- Every guess is a real tap or drag; Continue stays locked until the learner commits; explores stay locked until their task is done, with a visible counter.
- After a reveal: the right answer is framed or drawn blue, the pick stays yellow, a green ✓ marks a right pick. A red ✗ only on each **your turn** (`markWrong: true`).
- Taps on a figure (W.choice) are judged by the item tapped; `tri.angleItems` wedges never overlap (§4).

### 2.4 Text budgets

- Learn captions (after-reveal captions included): at most 2 lines at 1093 px and 3 at 360 px, so **at most ~145 characters** (KaTeX counted as rendered). All drafts below were counted.
- Teach directions: one line at 1093 px, **at most 55 characters**, directions or names only. Readouts (lengths, measures, counters) show in both modes.
- Option texts at most 40 characters, sorter cards at most 70, sorter tags at most 22.
- Directions name the object and the action and describe a control by its look ("the white dot on the flying object", "the boxes below").

### 2.5 Layout and devices

- Windows laptops 1093×530 and 1280×630, phones 390×844 and 360×740, both modes, no horizontal scroll. HUD widgets (options, sorter, proof table) give insets; each beat frames its world figure with them (`ctx.frame(region, { insets })`), as 03-4 does with `fitBox`.
- `check.config.mjs` `figure` is the beat's *World* box while a world figure is on stage, else `null`.
- Proof tables (`W.proof`, at most 7 rows): beside the figure on a wide stage; on a narrow stage the figure fades and the table takes the stage (as 03-4 `supp-proof`).
- Takeaway lists are measured with `W.measure` and stacked, as 03-4 `takeaway`.

### 2.6 Drawings and words

- All line art is new, stroke-only, white 2 px, drawn on with `Create`, staggered with `LaggedStart`: the bartender cartoon, the flying object, the portrait and the frog contest are redrawn from what the text says, never traced.
- The source, its author, its title, page, exercise and theorem numbers never appear on screen, in the guide, in file names or in code comments.
- No proofs beyond the source lesson's own: 05-1 proves nothing (its rules are postulates; the whole-part proof stays in the guide's background); 05-2 proves the Exterior Angle Theorem (one half in the text, the other half "the same way" in the confession); 05-3 proves the Unequal Sides Theorem and, in the confession, the converse by the indirect argument the source's own problems walk through; 05-4 proves the Triangle Inequality Theorem for one pair of sides and shows the other pairs follow by renaming.

## 3. The lessons

Beat format: **number. `id`** · kind · marker. *Screen*: what is on stage and how it animates. *Learn*: the subtitle (learning mode). *Teach*: the direction (teaching mode). *Q/A*: the guide's ask and answer. Guess beats add *Interaction* (widget, ids, right and wrong walkthrough actions) and *After* (captions once the answer shows). Explore beats add *Done* (the unlock rule). Widget names refer to §4 (`CH5.*`) and to the shared widgets (`W.options`, `W.sorter`, `W.choice`, `W.dragPoint`, `W.proof`, `NL.line`, `AN.arc`, `AN.fan`, `AN.protractor`).

---

### 3.1 `05-1-properties-of-inequality` — "Properties of Inequality"

**From the source (our words).**
- Opening scene: a magazine cartoon of a bartender who keeps everything in order, his customers included: they stand along his bar from tallest on the left to shortest on the right, except one little man in the wrong place. The heights of the little man and the two men beside him are called a, b and c: a > b, b < c, and b < c says the same as c > b, the order the bartender wants (the taller of the two on the left).
- Three small figures of three men each: in the first two, a > b and c > b, yet a is taller than c in one and shorter in the other, so nothing follows about a and c; in the third, a > b and b > c, which suggests a > c. That conclusion is taken as a postulate of algebra.
- The properties (the letters stand for any real numbers): three possibilities; transitive; substitution; two addition properties; subtraction; multiplication by c > 0; division by c > 0; whole greater than its part (c = a + b and b > 0 give c > a). The transitive, addition and subtraction properties hold with < as well.
- The whole-greater-than-its-part example: rays PA, PB, PC with ray PB between the other two; ∡APC = ∡APB + ∡BPC by the Betweenness of Rays Theorem; ∡BPC > 0 because every angle measures more than 0; so ∡APC > ∡APB, and in the same way ∡APC > ∡BPC.
- Problems used: name the property of x < y and y < 0 ⇒ x < 0 (transitive); x = y + z and z > 0 ⇒ x > y (whole and part); x > y and y = z ⇒ x > z (substitution); x > y, x = y or x < y (three possibilities); x < 3 and y < 7 ⇒ x + y < 10 (addition); x > 4 ⇒ 2x > 8 (multiplication). The four facts TK > RK, RA < CK, CK < TR, RK = RA + AK, and which facts and property prove RA < TR (facts 2 and 3, transitive). The worked example 12 = 3 + 9 (12 > 3 because 9 > 0, and 12 > 9 because 3 > 0) and the problem 7 = −4 + 11 (only 7 > −4 follows).
- Not used: the figures judged "by appearance" and the facts figure (lost in the text copy: the four facts are used as statements, with no drawing); the angle facts about T, A, H, P, Y (figure lost); the triangles RUN and WAY to draw and measure (they preview 05-3; in the guide); the proofs to complete (the whole-part proof is in the guide's background); the nine-bricks puzzle (a guide follow-up).

**Colors.** By letter (D5): a gold, b pink, c periwinkle, d lavender. Customers other than a, b, c dim to grey once the letters appear. Arcs in the angle beats: ∡APB gold, ∡BPC pink, ∡APC periwinkle (c = a + b). In 12 = 3 + 9 and 7 = −4 + 11 the whole is periwinkle, the first part gold, the second pink. Facts about T, R, A, C, K: white.

**Line art (figures.js).** A bar counter (grey: top edge and front panel), a bartender behind it at the left (white: head, bow tie, shoulders above the counter), five customers (each one closed white outline, head and body together, so W.choice can recolor it), height marks (a vertical line with end caps beside a man, in the letter's color, the letter at the top), bars (outlined rectangles with a 0.25 fill in the letter's color), blocks (shorter rectangles of the same kind), grey dashed silhouettes with "?" for unknown heights.

**World.**
- Bar `[-13.5, -0.8, 10.5, 7.8]`: floor y = 0; counter top y = 4.2 from x = −13 to 10; bartender at x = −11.4 (head center (−11.4, 6.1), r 0.55). Customers k1…k5 at x = −8, −4.5, −1, 2.5, 6 with heights 6.6, 6.0, 3.9, 5.4, 4.8 (feet at 0; head r 0.55; body 1.5 wide). Hit boxes x ± 1, y 0…h. Height marks 1.1 right of each center. So a = k2 (6.0), b = k3 (3.9), c = k4 (5.4). After the fix (resolve) the order is 6.6, 6.0, 5.4, 4.8, 3.9 at the same five x.
- Three men `[-10, -1.5, 10, 7.5]`: two groups at x = −8, −5.5, −3 and 3, 5.5, 8. `two-taller`: left a 5.6, b 3.6, c 4.8; right a 4.8, b 3.6, c 5.6. `chain`: one group at x = −2.5, 0, 2.5 with a 5.6, b 4.6, c 3.6.
- Bars `[-5, -0.8, 5, 8]`: floor y = 0; bar a centered at x = −1.6, bar b at 1.6, width 1.4; a = 5, b = 3.4; block c = 1.4, block d = 0.8; bar c (substitution) at x = 3.6, height 3.4.
- Number line: `NL.line` span [−7, 7], unit 0.9, y = 0; points 5 and 4, then −5 and −4.
- Fan `[-4.5, -1, 4.5, 4.6]`: `AN.fan` at P (0, 0), rays A 10°, B 60°, C 125°, length 4 (∡APB = 50°, ∡BPC = 65°, ∡APC = 115°, never shown as numbers).

**Beats.**

**2. `bar`** · scene · HOOK
- Screen: the floor and counter draw on in grey, the bartender writes on behind the counter, then the five customers draw on one by one from the left (`LaggedStart`).
- Learn: "A bartender likes everything in order, even the customers along his bar: tallest at the left, each one shorter, down to the right."
- Teach: "A bartender who likes his customers in order."
- Q/A: What order does the bartender want? / Tallest on the left, each man shorter than the one to his left.

**3. `out-of-place`** · guess
- Screen: the same picture; the five outlines pulse once, in turn.
- Learn: "But one man stands in the wrong place. Tap the customer who breaks the tallest-to-shortest order."
- Teach: "Tap the customer in the wrong place."
- Interaction: `W.choice` on the five customers (item `mob` = the outline, `hit` = the invisible box), ids `k1`…`k5`. Right `k3` `tapWorld([-1, 1.9])`. Wrong `k4` `tapWorld([2.5, 2.7])`.
- After: a white dashed line runs from each head to the next; every one slopes down except k3 → k4, which flashes; a blue frame goes round k3; ✓ beside a right pick.
  - right: "Yes, the little man. He is shorter than the man on his right, so the row goes up there instead of down."
  - k4: "He is taller than the little man beside him, true. But the little man is the one out of place: he belongs at the far right."
  - other: "That man is shorter than everyone on his left and taller than everyone on his right. The little man breaks the order."
  - Teach after: "The little man is out of place."
- Q/A: Which customer is out of place, and why? / The little man (third from the left): he is shorter than the man on his right.

**4. `heights`** · reveal
- Screen: k1 and k5 dim to grey; height marks grow from the floor beside k2 (gold), k3 (pink), k4 (periwinkle); the letters a, b, c write at their tops.
- Learn: "Call the heights of the little man and his two neighbors a, b and c. Each letter stands for a number, like the x in an equation."
- Teach: "Their heights: a, b and c."
- Q/A: What do a, b and c stand for? / The heights of the man on the little man's left (a), the little man (b), and the man on his right (c).

**5. `greater`** · reveal
- Screen: "a > b" writes under a and b; the wide side of the symbol flashes toward a, its point toward b.
- Learn: "a is greater than b. We write a > b: the symbol opens wide toward the bigger number and points at the smaller one."
- Teach: "a > b: a is greater than b."
- Q/A: How do you read a > b? / a is greater than b.

**6. `less`** · reveal
- Screen: "b < c" writes under b and c; its point flashes toward b.
- Learn: "b is less than c, written b < c. It is the same symbol turned around, and it still points at the smaller number, b."
- Teach: "b < c: b is less than c."
- Q/A: How do you read b < c? Which number does the symbol point at? / b is less than c; it points at b, the smaller.

**7. `both-ways`** · reveal
- Screen: "b < c" turns end for end into "c > b" (the letters trade places, the symbol flips); a white curved arrow over k3 and k4 shows the swap the bartender wants.
- Learn: "b < c and c > b say the same thing, read from opposite ends. The bartender wants it as c > b: the taller of the two on the left."
- Teach: "b < c is the same as c > b."
- Q/A: Write b < c another way. / c > b.

**8. `inequality`** · reveal
- Screen: the bar fades; "a > b", "b < c" and "c > b" gather at the center; the word "inequalities" writes above them.
- Learn: "Statements built with > or < are *inequalities*. Equations follow the properties of equality; inequalities have rules of their own."
- Teach: "Inequalities: statements with > or <."
- Q/A: What is an inequality? / A statement that one number is greater than (or less than) another, written with > or <.

**9. `two-taller`** · guess
- Screen: a pink man b alone at the center (3.6); a grey dashed silhouette taller than him on each side, labeled a (left) and c (right) with grey "?"; the facts "a > b" and "c > b" write above. Option boxes.
- Learn: "All we know: a > b and c > b, both taller than b. What follows about a and c? Tap a > c, a < c or Can't tell below."
- Teach: "Tap a > c, a < c or Can't tell below."
- Interaction: `W.options` ids `gt` ("a > c", tex), `lt` ("a < c", tex), `cant` ("Can't tell"). Right `cant`; wrong `gt`.
- After: the picture splits into the two complete pictures side by side (left a 5.6, c 4.8; right a 4.8, c 5.6), each with its marks; "a > c" writes in blue under the left one, "a < c" under the right one.
  - right: "Right. Both pictures fit a > b and c > b, yet a is taller on the left and c is taller on the right. The facts don't decide."
  - gt: "It can be, as on the left. But the right picture fits the facts too, and there c is taller. So we can't tell."
  - lt: "It can be, as on the right. But the left picture fits the facts too, and there a is taller. So we can't tell."
  - Teach after: "Two pictures, both with a > b and c > b."
- Q/A: If a > b and c > b, what can you conclude about a and c? / Nothing: either can be the taller.

**10. `chain`** · guess
- Screen: new facts "a > b" and "b > c"; b (pink, 4.6) in the middle; a grey dashed silhouette taller than b on the left (a, "?") and a shorter one on the right (c, "?"). Option boxes.
- Learn: "A different pair of facts: a > b and b > c. What follows about a and c this time? Tap a > c, a < c or Can't tell below."
- Teach: "Tap a > c, a < c or Can't tell below."
- Interaction: same ids. Right `gt`; wrong `cant`.
- After: the silhouettes fill in as a staircase (a 5.6, b 4.6, c 3.6) with marks; a dashed level line from b's head reaches across both; "a > c" writes in blue.
  - right: "Yes. a is taller than b, and b is taller than c, so a is taller than c. b sits between them and links the two."
  - cant: "This time b sits between them: a is taller than b, which is taller than c. So a must be taller than c: a > c."
  - lt: "c is the shortest here: b is taller than c, and a is taller than b. So a > c."
  - Teach after: "a > b and b > c give a > c."
- Q/A: If a > b and b > c, what can you conclude? / a > c.

**11. `transitive`** · reveal
- Screen: "If a > b and b > c, then a > c." writes under the picture; "transitive property" writes above it.
- Learn: "This is the *transitive property* of inequality. As with the transitive property of equality, b carries the comparison from a to c."
- Teach: "The transitive property."
- Q/A: State the transitive property of inequality. / If a > b and b > c, then a > c.

**12. `confess`** · reveal · CONFESSION
- Screen: the staircase keeps changing (a rises, b slides, c sinks, always a above b above c) and "a > c" re-lights each time; then the word "postulate" writes in grey beside the statement.
- Learn: "I have to confess: a picture only suggests a > c; it can't try every case. So we agree to it as a postulate, a rule we start from."
- Teach: "A postulate: agreed, not proved."
- Q/A: Did the pictures prove the transitive property? / No; they only suggest it. It is taken as a postulate of algebra, as are the other properties in this lesson.

**13. `bars`** · reveal
- Screen: the men fade; two bars rise from the floor: a (gold, 5) and b (pink, 3.4), letters on top; a white dashed level line from the top of b across to bar a marks the gap.
- Learn: "The other rules work for any numbers, so draw each number as a bar that tall, as with the properties of equality. Here a > b."
- Teach: "Numbers as bars: a > b."
- Q/A: In the bar picture, what shows that a > b? / The top of bar a is above the top of bar b; the gap between them is how much greater a is.

**14. `three`** · reveal
- Screen: bar a sinks below b, comes level, then rises past it; "a < b", "a = b", "a > b" light in turn as its top passes; "three possibilities property" writes above.
- Learn: "Slide a past b: its top is below, level, then above. Exactly one of a < b, a = b, a > b is true: the *three possibilities property*."
- Teach: "The three possibilities property."
- Q/A: State the three possibilities property. / For any two numbers a and b, either a > b, a = b or a < b (exactly one).

**15. `substitution`** · reveal
- Screen: a periwinkle bar c of the same height as b rises at the right; a dashed level line shows b = c; c slides into b's place and "a > b" becomes "a > c" (the letter transforms).
- Learn: "If b = c, they are one number, so c can take b's place in any inequality: a > b becomes a > c. This is the *substitution property*."
- Teach: "Substitution: b = c turns a > b into a > c."
- Q/A: State the substitution property. / If two numbers are equal, either can be put in place of the other in any inequality.

**16. `add`** · guess
- Screen: bars a and b; two equal periwinkle blocks labeled c appear beside them. Option boxes.
- Learn: "Stack the same block, c, on top of each bar. Which stack is taller now? Tap a + c, b + c or Same height below."
- Teach: "Tap a + c, b + c or Same height below."
- Interaction: `W.options` ids `ac` ("a + c", tex), `bc` ("b + c", tex), `same` ("Same height"). Right `ac`; wrong `same`.
- After: the blocks drop onto the bars; the dashed gap line rises with b's new top and the gap flashes, unchanged.
  - right: "a + c. Both grew by the same c, so the gap between the tops is exactly what it was: a + c > b + c."
  - same: "Both grew by c, but a was ahead before, and it stays ahead by the same gap: a + c > b + c."
  - bc: "Both grew by the same c, so a keeps its lead over b, by the same gap as before: a + c > b + c."
  - Teach after: "a > b gives a + c > b + c."
- Q/A: If a > b, how do a + c and b + c compare? / a + c > b + c.

**17. `add-two`** · reveal
- Screen: the blocks lift off; a taller block c goes on a and a shorter lavender block d on b ("c > d" written between the blocks); "a + c > b + d" writes; both addition statements write under "addition properties".
- Learn: "Better still: the taller bar gets the taller block. If a > b and c > d, then a + c > b + d. These are the *addition properties*."
- Teach: "The addition properties."
- Q/A: State the two addition properties. / If a > b, then a + c > b + c. If a > b and c > d, then a + c > b + d.

**18. `subtract`** · reveal
- Screen: the blocks go; a band of height c is cut off the top of each bar and fades; the gap line drops with b and keeps its length; "If a > b, then a − c > b − c." writes.
- Learn: "Cut the same piece c off the top of each bar: the gap stays the same, so a − c > b − c. This is the *subtraction property*."
- Teach: "Subtraction: a − c > b − c."
- Q/A: State the subtraction property. / If a > b, then a − c > b − c.

**19. `multiply`** · reveal
- Screen: a copy of each bar stacks on itself (2a, 2b); the gap doubles and stays on a's side; "If x > 4, then 2x > 8." writes in grey as an example, then "If a > b and c > 0, then ac > bc." with "c > 0" underlined.
- Learn: "Doubling both bars doubles the gap, but a stays ahead: if x > 4, then 2x > 8. This is the *multiplication property*, for c > 0."
- Teach: "Multiplication: ac > bc, when c > 0."
- Q/A: State the multiplication property. / If a > b and c > 0, then ac > bc.

**20. `why-positive`** · guess
- Screen: the bars fade; a number line from −7 to 7 (`NL.line`); points 5 (gold) and 4 (pink); "5 > 4" writes above. Option boxes.
- Learn: "Why must c be positive? Multiply both sides of 5 > 4 by −1. Which is true then? Tap −5 > −4 or −5 < −4 below."
- Teach: "Tap −5 > −4 or −5 < −4 below."
- Interaction: `W.options` ids `gt` ("−5 > −4"), `lt` ("−5 < −4"). Right `lt`; wrong `gt`.
- After: each point swings in an arc across 0 to its mirror place, −5 and −4; −5 lands left of −4; "−5 < −4" writes in blue.
  - right: "Right: −5 lies left of −4, so −5 < −4. Multiplying by a negative number flips the order. That's why c must be positive."
  - gt: "5 is the bigger, but −5 lies left of −4 on the line: −5 < −4. A negative multiplier flips the order, so c must be positive."
  - Teach after: "Times −1 flips the order."
- Q/A: What happens to 5 > 4 when both sides are multiplied by −1? / The order flips: −5 < −4. That is why the multiplication and division properties need c > 0.

**21. `divide`** · reveal
- Screen: back to bars a and b; each splits into two equal halves and the top halves fade; the half-bars keep a ahead; "If a > b and c > 0, then a/c > b/c." writes (KaTeX `\frac`).
- Learn: "Dividing works the same way, again only by a positive c: halve both bars and a's half is still taller. The *division property*."
- Teach: "Division: a/c > b/c, when c > 0."
- Q/A: State the division property. / If a > b and c > 0, then a/c > b/c.

**22. `less-too`** · reveal
- Screen: three statements write with <: "If a < b and b < c, then a < c." / "If a < b, then a + c < b + c." / "If a < b, then a − c < b − c."; each flashes beside its > twin, read from the other end.
- Learn: "The transitive, addition and subtraction properties hold just as well with <. Read each one from the other end: it is the same rule."
- Teach: "They work with < too."
- Q/A: Does the transitive property work with <? / Yes: if a < b and b < c, then a < c.

**23. `angles`** · reveal
- Screen: everything fades; `AN.fan` at P grows rays PA, PB, PC with their names; arcs ∠APB (gold) and ∠BPC (pink) inside, ∠APC (periwinkle) outside them at a larger radius.
- Learn: "Now angles. Three rays from P, with ray PB between PA and PC. The whole angle, ∠APC, is made of two parts: ∠APB and ∠BPC."
- Teach: "∠APC, split by ray PB."
- Q/A: Which angle is the whole, and which are its parts? / ∠APC is the whole; ∠APB and ∠BPC are its parts.

**24. `split`** · reveal
- Screen: "∡APC = ∡APB + ∡BPC" writes, each term in its arc's color; the arcs flash in turn.
- Learn: "The Betweenness of Rays Theorem says the parts add up to the whole: ∡APC = ∡APB + ∡BPC. (∡ means the measure.)"
- Teach: "∡APC = ∡APB + ∡BPC."
- Q/A: What equation does the Betweenness of Rays Theorem give here? / ∡APC = ∡APB + ∡BPC.

**25. `which-part`** · guess
- Screen: the same, with option boxes.
- Learn: "So why must ∡APC be greater than ∡APB? Tap the fact that settles it: ∡BPC > 0, ∡APB > 0 or ∡APC < 180°."
- Teach: "Tap the fact that makes ∡APC > ∡APB."
- Interaction: `W.options` ids `bpc` ("∡BPC > 0", tex), `apb` ("∡APB > 0", tex), `small` ("∡APC < 180°", tex). Right `bpc`; wrong `apb`.
- After: the pink arc flashes; "∡BPC > 0" writes in blue under the equation, then "∡APC > ∡APB".
  - right: "Yes. The whole is ∡APB plus a piece, ∡BPC, and that piece is more than 0: every angle measures more than 0°."
  - apb: "That gives the other one, ∡APC > ∡BPC. To beat ∡APB, the other part must add something: ∡BPC > 0."
  - small: "True, but it doesn't help. ∡APC is ∡APB plus ∡BPC, and ∡BPC > 0, so ∡APC > ∡APB."
  - Teach after: "∡BPC > 0, so ∡APC > ∡APB."
- Q/A: Why is ∡APC > ∡APB? / ∡APC = ∡APB + ∡BPC and ∡BPC > 0.

**26. `whole-part`** · reveal
- Screen: "If c = a + b and b > 0, then c > a." writes (letters in their colors), with "whole greater than its part" above; beside it a periwinkle bar c built of a gold piece a under a pink piece b, the pink piece flashing.
- Learn: "This is the *whole greater than its part* property: if c = a + b and b > 0, then c > a. The whole is a, plus a piece more than 0."
- Teach: "Whole greater than its part."
- Q/A: State the whole greater than its part property. / If c = a + b and b > 0, then c > a.

**27. `sort-1`** · guess
- Screen: `W.sorter` with bins `trans` ("Transitive"), `add` ("Addition"), `whole` ("Whole greater than its part"); cards c1 "If x < y and y < 0, then x < 0." (tag "x < y, y < 0: x < 0"), c2 "If x < 3 and y < 7, then x + y < 10." (tag "x < 3, y < 7: x+y < 10"), c3 "If x = y + z and z > 0, then x > y." (tag "x = y + z: x > y").
- Learn: "Which property does each statement use? Drag each card below onto Transitive, Addition or Whole greater than its part."
- Teach: "Drag each card onto its property."
- Interaction: right c1→trans, c2→add, c3→whole; wrong c1→add, c2→trans, c3→whole (drags with `h.dragSel`).
- After (with the counter "n of 3 right"): "x < y < 0 chains through y: transitive. x < 3 and y < 7 add side by side: addition. x is y plus z > 0: whole and part." Teach after: "Each card in its bin."
- Q/A: Name the property used in each statement. / Transitive; addition; whole greater than its part.

**28. `sort-2`** · guess
- Screen: bins `subst` ("Substitution"), `three` ("Three possibilities"), `mult` ("Multiplication"); cards c1 "If x > y and y = z, then x > z." (tag "y = z: x > z"), c2 "Either x > y, x = y, or x < y." (tag "x > y, x = y or x < y"), c3 "If x > 4, then 2x > 8." (tag "x > 4: 2x > 8").
- Learn: "Three more. Drag each card below onto Substitution, Three possibilities or Multiplication."
- Teach: "Drag each card onto its property."
- Interaction: right c1→subst, c2→three, c3→mult; wrong c1→three, c2→subst, c3→mult.
- After: "z takes y's place: substitution. Exactly one of three: three possibilities. Both sides doubled, and 2 > 0: multiplication." Teach after: "Each card in its bin."
- Q/A: Name the property used in each statement. / Substitution; three possibilities; multiplication.

**29. `facts`** · guess
- Screen: a grey reminder "two letters side by side: a distance" at the top; four facts in a column: Fact 1 TK > RK, Fact 2 RA < CK, Fact 3 CK < TR, Fact 4 RK = RA + AK; the claim "RA < TR" in white. Option boxes.
- Learn: "Four facts about distances between points. Which facts, and which property, prove RA < TR? Tap one of the three reasons below."
- Teach: "Tap one of the three reasons below."
- Interaction: `W.options` ids `t23` ("Facts 2 and 3: transitive"), `w4` ("Fact 4: whole greater than its part"), `s14` ("Facts 1 and 4: substitution"). Right `t23`; wrong `s14`.
- After: facts 2 and 3 flash and join into "RA < CK < TR", written in blue.
  - right: "Yes. RA < CK and CK < TR: CK links them, so RA < TR. That's the transitive property, written with <."
  - w4: "Fact 4 gives RK > RA, a different claim. RA < CK and CK < TR chain together: RA < TR, by the transitive property."
  - s14: "Those give TK > RA + AK. For RA < TR, chain facts 2 and 3: RA < CK < TR, the transitive property."
  - Teach after: "Facts 2 and 3: transitive."
- Q/A: Which facts and property prove RA < TR? What do facts 1 and 4 prove? / Facts 2 and 3, transitive. Facts 1 and 4 give TK > RA + AK by substitution (and fact 4 alone gives RK > RA).

**30. `example`** · reveal
- Screen: "12 = 3 + 9" writes (12 periwinkle, 3 gold, 9 pink); beside it a bar 12 made of a 3-piece under a 9-piece; then "12 > 3, because 9 > 0" and "12 > 9, because 3 > 0" write.
- Learn: "Try it on numbers: 12 = 3 + 9. Both parts are more than 0, so 12 beats each: 12 > 3 because 9 > 0, and 12 > 9 because 3 > 0."
- Teach: "12 = 3 + 9 gives two inequalities."
- Q/A: Which inequalities follow from 12 = 3 + 9? / 12 > 3 (because 9 > 0) and 12 > 9 (because 3 > 0).

**31. `your-turn`** · guess · YOUR TURN
- Screen: "7 = −4 + 11" writes (7 periwinkle, −4 gold, 11 pink). Option boxes (`markWrong: true`).
- Learn: "Your turn: 7 = −4 + 11. What does the whole greater than its part property give? Tap 7 > −4 only, 7 > 11 only or Both."
- Teach: "Tap 7 > −4 only, 7 > 11 only or Both."
- Interaction: `W.options` ids `neg` ("7 > −4 only"), `eleven` ("7 > 11 only"), `both` ("Both"). Right `neg`; wrong (tempting) `both`.
- Tempting wrong answer: Both, copying the pattern of 12 = 3 + 9.
- After:
  - right: "Right. 11 > 0, so 7 > −4. But −4 is not more than 0, so the rule says nothing about 7 and 11; in fact 7 < 11."
  - both: "Not both: 7 > 11 is false! The rule needs the other part above 0, and −4 isn't. Adding −4 to 11 makes it smaller: 7."
  - eleven: "7 > 11 is false. The rule needs the other part above 0: 11 > 0 gives 7 > −4, but −4 < 0 gives nothing about 11."
  - Teach after: "Only 7 > −4."
- Q/A: Which inequality follows from 7 = −4 + 11, and why not the other? / 7 > −4, because 11 > 0. Not 7 > 11: that would need −4 > 0.

**32. `your-turn-why`** · reveal
- Screen: a vertical scale: a pink bar 11 rises, then a gold arrow of −4 runs down from its top and stops at 7 (a periwinkle mark); the mark sits below the top of 11.
- Learn: "Picture it: start at 11 and add −4, which means go down 4. You land at 7, below 11. A part less than 0 makes the whole smaller."
- Teach: "11 + (−4) = 7, less than 11."
- Q/A: Why is the "whole" 7 smaller than its "part" 11? / The other part, −4, is negative, so adding it makes the sum smaller.

**33. `resolve`** · HOOK RESOLVED
- Screen: the bar picture rebuilds; the little man walks round to the right end and the two men on his right each step one place left; white ">" signs write between neighbors from left to right; then one long ">" arcs from the first man to the last.
- Learn: "Back at the bar: the little man moves to the end. Now each man is taller than the next, a chain of >, so the first is taller than all."
- Teach: "Back to the bar: a chain of >."
- Q/A: Why is the first man taller than the last? / Each man is taller than the next; by the transitive property, applied again and again, the first is taller than every man after him.

**34. `takeaway`** · TAKEAWAY
- Screen: a numbered list (as 03-4 `takeaway`): 1 "Three possibilities: exactly one of a < b, a = b, a > b." 2 "Transitive: if a > b and b > c, then a > c." 3 "Substitution: an equal number can take another's place." 4 "Adding or subtracting the same number keeps the order." 5 "Multiplying or dividing by a positive number keeps the order; a negative one flips it." 6 "Whole greater than its part: if c = a + b and b > 0, then c > a." 7 "All of these work with < too, read from the other end."
- Learn: "Keep these rules: each says what you may do to an inequality and still be sure it holds. Watch the one trap: a negative multiplier."
- Teach: "What to keep from this lesson."
- Q/A: List the properties of inequality from this lesson. / As on screen.

**35. `teaser`** · TEASER
- Screen: grey star dots; a ground line; two small watchers; a saucer outline glides overhead from left to right and out of frame.
- Learn: "Next: a strange object flies over two watchers, each following it with a line of sight. Whose line makes the bigger angle with the ground?"
- Teach: "Next: The Exterior Angle Theorem."
- Q/A: Which watcher's line of sight might make the bigger angle with the ground? / Open; the next lesson shows it is always the one at B (an exterior angle of a triangle).

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `out-of-place` | `tapWorld([-1, 1.9])` | `tapWorld([2.5, 2.7])` |
| `two-taller` | `clickSel('[data-opt="cant"]')` | `clickSel('[data-opt="gt"]')` |
| `chain` | `clickSel('[data-opt="gt"]')` | `clickSel('[data-opt="cant"]')` |
| `add` | `clickSel('[data-opt="ac"]')` | `clickSel('[data-opt="same"]')` |
| `why-positive` | `clickSel('[data-opt="lt"]')` | `clickSel('[data-opt="gt"]')` |
| `which-part` | `clickSel('[data-opt="bpc"]')` | `clickSel('[data-opt="apb"]')` |
| `sort-1` | drags c1→trans, c2→add, c3→whole | drags c1→add, c2→trans, c3→whole |
| `sort-2` | drags c1→subst, c2→three, c3→mult | drags c1→three, c2→subst, c3→mult |
| `facts` | `clickSel('[data-opt="t23"]')` | `clickSel('[data-opt="s14"]')` |
| `your-turn` | `clickSel('[data-opt="neg"]')` | `clickSel('[data-opt="both"]')` |

**Teacher's guide.**
- Big idea: inequalities follow rules much like equations: the same amount added or subtracted keeps the order, so does a positive multiplier, and a chain of > passes along; but a negative multiplier flips the order, a ">" relation is not symmetric, and the whole beats its part only when the other part is positive. Time: about 15–18 minutes in teaching mode.
- Concepts and how covered: *the symbols > and <, reading both ways* (`greater`, `less`, `both-ways`); *inequality* (`inequality`); *transitive property, and what does not follow* (`two-taller`, `chain`, `transitive`); *postulates of algebra* (`confess`); *three possibilities* (`three`); *substitution* (`substitution`); *addition, subtraction* (`add`, `add-two`, `subtract`: the gap picture); *multiplication, division, why c > 0* (`multiply`, `why-positive`, `divide`); *the rules with <* (`less-too`); *whole greater than its part, with angles* (`angles`, `split`, `which-part`, `whole-part`, `example`, `your-turn`); *naming the property* (`sort-1`, `sort-2`, `facts`).
- Examples: the bartender and the little man (hook, resolve); the three pictures of a, b, c; the bars; 5 > 4 times −1; rays PA, PB, PC; the six statements in x, y, z; the four facts about T, R, A, C, K; 12 = 3 + 9; 7 = −4 + 11.
- Where students go wrong: concluding a > c from a > b and c > b; reading the symbol backwards (the point is at the smaller number); multiplying or dividing an inequality by a negative number without flipping it; treating "b < c" and "c > b" as different facts; applying "whole greater than its part" when the other part is negative (7 = −4 + 11 does not give 7 > 11); choosing the wrong positive part (∡APB > 0 gives ∡APC > ∡BPC, not ∡APC > ∡APB); thinking > has a symmetric or reflexive property like = (a > a is false; a > b never gives b > a).
- Background for the teacher: the opening cartoon appeared in a weekly magazine; the drawing here is new. The three possibilities (trichotomy) and transitive properties are the axioms of an ordered field; addition and positive multiplication preserving order are the others, which is why the lesson treats all of them as postulates. Multiplying by 0 gives equality, by a negative number reverses the order. The whole-greater-than-its-part property can itself be proved: from c = a + b, subtract a (c − a = b), substitute in b > 0 (c − a > 0), then add a to both sides (c > a). Follow-ups: draw △RUN with RU = 6 cm, ∡R = 45°, ∡U = 60°, and △WAY with WA = 5 cm, ∡W = 25°, WY = 8 cm, and compare the largest angle with the longest side (a preview of the third lesson; AY ≈ 4.1 cm is the shortest side of △WAY, opposite the 25° angle); and the puzzle of nine bricks, one heavier, found in two weighings on a balance (weigh three against three; then one against one from the heavier group).

---

### 3.2 `05-2-the-exterior-angle-theorem` — "The Exterior Angle Theorem"

**From the source (our words).**
- Opening scene: an unidentified flying object passes overhead, watched by two observers at A and B. Their lines of sight, AC and BC, keep turning as it moves, and so do the angles they make with the ground, ∠1 at A and ∠2 at B. In every pictured position ∠2 > ∠1; would that stay true until the object flies out of sight?
- ∠1 is an angle of triangle ABC (an interior angle); ∠2 is an exterior angle. Definition: an exterior angle of a polygon is an angle that forms a linear pair with one of the polygon's angles. ∠A and ∠C are the remote interior angles with respect to the exterior angle at B. The pictures suggest ∠2 > ∠A and ∠2 > ∠C.
- The Exterior Angle Theorem: an exterior angle of a triangle is greater than either remote interior angle. Proof of one half (∡CBD > ∡C): M is the midpoint of CB; P lies on ray AM with MP = AM; draw BP; △ACM ≅ △PBM by SAS (vertical angles at M); so ∡C = ∡CBP; ∡CBD = ∡CBP + ∡PBD (Betweenness of Rays Theorem), so ∡CBD > ∡CBP (whole greater than its part), and ∡CBD > ∡C by substitution. The other half "is similar".
- Problems used: how many exterior angles at one vertex (two) and in all (six); true or false with an acute, a right and an obtuse triangle (all six exterior angles may be obtuse; one may be smaller than a remote interior angle; all six may have different measures; one may equal an angle of the triangle); △JUD with exterior angle ∠JDE = (3x − 4)° and ∠JDU = (x + 40)°: find x, find ∡JDE, say what follows about ∠U.
- Not used: the figures for the naming problems (lost in the text copy), the quadrilateral problems (an exterior angle of a quadrilateral need not beat a remote angle; it would distract), the fill-in and complete proofs (the JO ⊥ OB problem is in the guide), Proclus's argument (guide background).

**Colors.** gold ∠1 = ∠A (a remote interior angle) and ∠U; pink the exterior angle (∠2 = ∠CBD, every exterior angle in `per-vertex`, `all-six`, `three-kinds`, ∠JDE); periwinkle the interior angle beside it (∠ABC, ∠JDU); teal ∠C, then ∠CBP once shown equal to it, and ∠J; lavender ∠PBD. White: vertical-angle marks at M, equal-length ticks (one tick CM = MB, two ticks AM = MP), the triangle's sides. Readouts take their angle's color.

**Line art (figures.js).** Ground (white line with grey hatching below), two small standing watchers (white outlines) with their feet at A and B, the flying object (a saucer: a flat ellipse with a dome, white outline, a grey dotted path line at its height), grey star dots in the hook only.

**World.**
- Sky `[-12.5, -1.6, 12.5, 7.2]`: ground y = 0 from −12.5 to 12.5; A (−3, 0), B (3, 0); the object C moves along y = 5, x ∈ [−11, 11]; D is the ground point (6.5, 0) beyond B (named only from `linear-pair` on). ∠1 is between ray AB and ray AC; ∠2 is between ray BD and ray BC. Stops: x = 6 (∡1 29.1°, ∡2 59.0°, ∡C 30.0°), x = 1 (51.3°, 111.8°, 60.5°), x = −5 (111.8°, 148.0°, 36.2°). Far out, x = ±30, still ∡2 > ∡1. Regions: left of A (x < −3), between (−3 < x < 3), right of B (x > 3).
- Proof `[-5.5, -5.2, 6.5, 5.4]`: A (−4.5, 0), B (1.5, 0), D (5.5, 0), C (−2, 4.4), M (−0.25, 2.2), P (4, 4.4). ∡C = ∡CBP = 68.1°, ∡A = ∡PBD = 60.4°, ∡ABC = 51.5°, ∡CBD = 128.5°, ∡AMC = ∡PMB = 78.9°. Other half: N (−1.5, 0), Q (−1, −4.4), E (3.68, −2.74) on ray CB beyond B (BE = 3.5); ∡ABE = 128.5°. The picture sits in the top half until `other-half`; the frame uses the top half `[-5.5, -0.6, 6.5, 5.4]` before it.
- Three kinds `[-10, -1, 10, 4]` (wide: side by side at offsets −7, 0, 7) or `[-3.4, -12, 3.4, 4]` (narrow: stacked at y offsets 0, −5.5, −11): acute (−2, 0), (2, 0), (0.4, 3) with angles 51.3°, 61.9°, 66.8°; right (−2, 0), (2, 0), (−2, 3) with 90°, 36.9°, 53.1°; obtuse (−2.5, 0), (2.5, 0), (−1.6, 1.6) with 60.6°, 21.3°, 98.0°. Each side extended 1.4 past each vertex (dashed), so all six exterior angles show.
- JUD `[-5.2, -1, 6.6, 5]`: U (−4, 0), D (2, 0), E (5.5, 0), J (0.98, 4.08); ∡JDU = 76°, ∡JDE = 104°, ∡U = 39.3°, ∡J = 64.7°. In `your-turn-why` J slides along ray DJ (DJ from 0.6 to 9, the frame following), ∡U running from about 8° to about 97°.

**Beats.**

**2. `ufo`** · scene · HOOK
- Screen: grey stars fade in; the ground draws on; the two watchers write on at A and B; the flying object glides in from the right edge and stops at x = 6; the lines of sight AC and BC draw on from the watchers' feet.
- Learn: "A strange object flies over two watchers at A and B. Each follows it with a line of sight, AC and BC, that turns as it moves."
- Teach: "Two watchers follow a flying object."
- Q/A: What changes as the object flies? / The lines of sight AC and BC turn, so the angles they make with the ground change.

**3. `sight-angles`** · reveal
- Screen: arc ∠1 (gold) at A, between the ground toward B and line AC; arc ∠2 (pink) at B, between the ground beyond B and line BC; readouts ∡1 and ∡2 at the top. The object then glides to x = 1 and to x = −5, pausing at each; the arcs and readouts follow it (29° and 59°, 51° and 112°, 112° and 148°).
- Learn: "Each line of sight makes an angle with the ground ahead: ∠1 at A and ∠2 at B. In every place we stop, ∠2 is the bigger one."
- Teach: "∠1 at A, ∠2 at B."
- Q/A: Where are ∠1 and ∠2? / ∠1 at A, between the ground toward B and the line of sight AC; ∠2 at B, between the ground beyond B and the line of sight BC.

**4. `always`** · guess (held, judged in `resolve`)
- Screen: the object at x = −5 with its arcs and readouts; option boxes.
- Learn: "Will ∠2 stay bigger than ∠1 until the object flies out of sight? Tap your guess below; we'll check it at the end."
- Teach: "Tap your guess below."
- Interaction: `W.options` ids `yes` ("Yes, ∠2 stays bigger"), `catch` ("No, ∠1 catches up"), `equal` ("They become equal"). Right `yes`; wrong `catch`. No reveal here: the pick is saved in `S`.
- After (all picks): "Saved. Fly the object yourself next, and keep your guess in mind; the answer comes at the end of the lesson." Teach after: "Guess saved."
- Q/A: Will ∡2 > ∡1 stay true wherever the object flies? / Answered at the end: yes, always.

**5. `fly`** · explore
- Screen: a white dot on the object (`W.dragPoint`, bounds `[-11, 5, 11, 5]`); the lines, arcs and readouts follow it live; a grey counter "places tried: n of 3" (left of A, between A and B, right of B).
- Learn: "Fly it yourself. Drag the object left of A, between the watchers, and right of B, and watch the two readouts."
- Teach: "Drag the white dot on the flying object along its path."
- Done: the object has been in all three regions. Walkthrough: drag `[6, 5]` → `[0, 5]`, then `[0, 5]` → `[-7, 5]` (it starts at x = 6, already right of B).
- After: "In every place, ∡2 > ∡1. But a few hundred tries are not every place. Why should it always hold?" Teach after: "∡2 > ∡1 in every place tried."
- Q/A: Did ∠1 ever catch up? / No: in every position ∡2 > ∡1.

**6. `triangle`** · reveal
- Screen: the object settles at x = 1; the segment AB brightens and the three sides of triangle ABC flash in turn; the gold arc ∠1 pulses inside the triangle.
- Learn: "The lines of sight and the ground make a triangle, ABC. ∠1 is one of its three angles: an *interior* angle of the triangle."
- Teach: "Triangle ABC; ∠1 is an interior angle."
- Q/A: Which triangle do the watchers and the object make? Which angle of it is ∠1? / Triangle ABC; ∠1 is its angle at A.

**7. `interior-exterior`** · reveal
- Screen: the triangle's inside fills with a faint white wash; the pink arc ∠2 pulses outside it; the ground beyond B brightens and D writes at (6.5, 0).
- Learn: "∠2 is not one of the triangle's angles: it lies outside, between side BC and the ground beyond B. It's called an *exterior* angle."
- Teach: "∠2 is an exterior angle."
- Q/A: Why isn't ∠2 an angle of triangle ABC? / Its side BD is not a side of the triangle; it runs along the ground beyond B, outside the triangle.

**8. `linear-pair`** · reveal
- Screen: the triangle's own angle at B, ∠ABC, gets a periwinkle arc; the rays BA and BD flash as one straight line; ∠ABC and ∠CBD flash together.
- Learn: "Look at B. ∠2 and the triangle's own angle there, ∠ABC, share side BC, and BA and BD are opposite rays. They're a linear pair."
- Teach: "∠ABC and ∠2: a linear pair."
- Q/A: What do ∠2 and ∠ABC form? / A linear pair: they share side BC, and BA and BD are opposite rays.

**9. `definition`** · reveal
- Screen: the definition writes at the top: "An exterior angle of a polygon forms a linear pair with one of the polygon's angles."; the periwinkle and pink arcs flash as a pair.
- Learn: "That is what makes an angle exterior: it forms a linear pair with one of the polygon's angles. So by the Linear Pair Theorem they add to 180°."
- Teach: "Exterior angle: linear pair with a polygon's angle."
- Q/A: Define an exterior angle of a polygon. / An angle that forms a linear pair with one of the polygon's angles.

**10. `per-vertex`** · guess
- Screen: the object, the watchers and the hatching fade; the frame closes in on triangle ABC with its pink exterior angle at B; option boxes.
- Learn: "How many exterior angles does the triangle have at the one corner B? Tap 1, 2 or 3 below."
- Teach: "Tap 1, 2 or 3 below."
- Interaction: `W.options` ids `n1` ("1"), `n2` ("2"), `n3` ("3"). Right `n2`; wrong `n1`.
- After: side CB extends past B (dashed, 1.6) to E; a second pink arc ∠ABE draws; white vertical-angle marks flash on the two pink arcs.
  - right: "Two. Extend AB past B, or extend CB past B: each gives one. They are vertical angles, so they're equal (Vertical Angle Theorem)."
  - n1: "There's a second one: extend side CB past B. ∠ABE forms a linear pair with ∠ABC too. The two are vertical angles, so they're equal."
  - n3: "Only two: one for each side through B, extended past B. ∠DBE, across from ∠ABC, isn't exterior: it's vertical to ∠ABC."
  - Teach after: "Two at each corner, equal."
- Q/A: How many exterior angles at one vertex, and how do they compare? / Two; they are vertical angles, so they are equal.

**11. `all-six`** · guess
- Screen: option boxes beside the triangle.
- Learn: "Then how many exterior angles does a triangle have in all? Tap 3, 6 or 9 below."
- Teach: "Tap 3, 6 or 9 below."
- Interaction: `W.options` ids `n3` ("3"), `n6` ("6"), `n9` ("9"). Right `n6`; wrong `n3`.
- After: every side extends past both ends (dashed); six pink arcs draw, two per corner, with vertical-angle marks.
  - right: "Six: two at each of the three corners. Each pair is equal, so there are at most three different sizes."
  - n3: "Three corners, but two exterior angles at each: six in all. The two at a corner are equal, so three sizes at most."
  - n9: "Two at each of the three corners: six. The angle across from the triangle's own angle isn't exterior."
  - Teach after: "Six exterior angles: two at each corner."
- Q/A: How many exterior angles does a triangle have? / Six, two at each vertex.

**12. `remote`** · reveal
- Screen: the extra extensions and arcs fade back to ∠2 = ∠CBD at B; the gold arc at A and a teal arc at C draw; the word "remote" writes beside them; the periwinkle arc ∠ABC dims.
- Learn: "For ∠2 at B, the triangle's angles at the far corners, ∠A and ∠C, are its *remote interior angles*. ∠ABC sits right beside it."
- Teach: "∠A and ∠C: remote interior angles."
- Q/A: Name the remote interior angles for the exterior angle at B. / ∠A and ∠C.

**13. `fly-c`** · explore
- Screen: the object and sky return at x = 1; arcs ∠1 (gold), ∠C (teal, at the object), ∠2 (pink); three readouts; a counter "sides tried: n of 2" (left of A, right of B).
- Learn: "∠1 is one remote angle; ∠C at the object is the other. Drag the object far left and far right: does ∠2 beat ∠C too?"
- Teach: "Drag the object's white dot far left, then far right."
- Done: visited both x < −3 and x > 3. Walkthrough: drag `[1, 5]` → `[-7, 5]`, then `[-7, 5]` → `[7, 5]`.
- After: "∠2 beats ∠C as well, everywhere we tried: an exterior angle seems bigger than both remote interior angles." Teach after: "∡2 > ∡1 and ∡2 > ∡C."
- Q/A: How does ∡2 compare with ∡C? / ∡2 > ∡C in every position.

**14. `theorem`** · reveal
- Screen: the sky fades to a box at the top: "The Exterior Angle Theorem: An exterior angle of a triangle is greater than either remote interior angle."
- Learn: "This is the *Exterior Angle Theorem*. Trying positions can't cover them all, so it needs a proof, built from rules we already have."
- Teach: "The Exterior Angle Theorem."
- Q/A: State the Exterior Angle Theorem. / An exterior angle of a triangle is greater than either remote interior angle.

**15. `proof-figure`** · reveal
- Screen: triangle ABC draws on (Proof World, top half); AB extends past B to D; pink arc ∠CBD, teal arc ∠C; "Prove: ∡CBD > ∡C" writes beside it.
- Learn: "Any triangle ABC, with AB extended to D. We'll prove ∡CBD > ∡C. The trick: make a copy of ∠C that sits inside ∠CBD."
- Teach: "Prove ∡CBD > ∡C."
- Q/A: What do we set out to prove? / That the exterior angle ∠CBD is greater than the remote interior angle ∠C.

**16. `midpoint`** · reveal
- Screen: M dots at the middle of CB; one white tick on CM and one on MB.
- Learn: "Mark M, the midpoint of side CB. Every segment has exactly one midpoint (Midpoint Postulate), and it makes CM = MB."
- Teach: "M, the midpoint of CB."
- Q/A: Why is CM = MB? / M is the midpoint of CB (Midpoint Postulate and Midpoint Theorem).

**17. `double`** · reveal
- Screen: a line from A through M draws on and runs on past M; P dots on it so that MP = AM; two ticks on AM and on MP.
- Learn: "Draw the line from A through M and go on past M the same distance again, to P, so MP = AM. The Ruler Postulate lets us place P."
- Teach: "P on line AM, with MP = AM."
- Q/A: How is P placed, and why may we? / On line AM beyond M with MP = AM; the Ruler Postulate gives a point at any distance along a line.

**18. `join`** · reveal
- Screen: segment BP draws on; triangles ACM and PBM each flash their outline in turn.
- Learn: "Join B to P. Now two triangles share the point M: △ACM above and △PBM beside it."
- Teach: "Join BP: △ACM and △PBM."
- Q/A: Which two triangles does the construction make? / △ACM and △PBM.

**19. `vertical`** · reveal
- Screen: white arcs at M on ∠AMC and ∠PMB with matching marks.
- Learn: "At M, ∠AMC and ∠PMB are vertical angles, formed by the crossing lines CB and AP. So they're equal: the Vertical Angle Theorem."
- Teach: "∡AMC = ∡PMB."
- Q/A: Why is ∡AMC = ∡PMB? / They are vertical angles (Vertical Angle Theorem).

**20. `sas`** · guess
- Screen: the one-tick sides, the marked angles at M and the two-tick sides flash in turn; option boxes.
- Learn: "Two pairs of equal sides, with equal angles between them. Which shows △ACM ≅ △PBM? Tap SAS, ASA or SSS below."
- Teach: "Tap SAS, ASA or SSS below."
- Interaction: `W.options` ids `sas` ("SAS"), `asa` ("ASA"), `sss` ("SSS"). Right `sas`; wrong `asa`.
- After: "SAS" writes in blue: CM = MB, ∡AMC = ∡PMB, AM = PM, the angle between the sides.
  - right: "Yes, SAS: CM = MB and AM = MP, with the equal angles at M between them. So △ACM ≅ △PBM."
  - asa: "ASA needs two equal angles. We know two equal sides and the angle between them, at M: that's SAS."
  - sss: "We don't know AC = PB yet. Two sides and the angle between them are equal: SAS."
  - Teach after: "△ACM ≅ △PBM by SAS."
- Q/A: Why is △ACM ≅ △PBM? / SAS: CM = MB, ∡AMC = ∡PMB, AM = PM.

**21. `half-turn`** · reveal
- Screen: a copy of △ACM (white wash) turns half a turn about M and lands exactly on △PBM: C onto B, A onto P.
- Learn: "See it: turn △ACM half a turn about M. C lands on B and A lands on P, so it fits △PBM exactly."
- Teach: "△ACM turns onto △PBM."
- Q/A: Where do A and C land when △ACM turns half a turn about M? / A on P, C on B.

**22. `matching`** · reveal
- Screen: the teal arc at C slides along the turn to B and becomes a teal arc ∠CBP inside ∠CBD; "∡C = ∡CBP" writes.
- Learn: "So ∠C and ∠CBP match: corresponding parts of congruent triangles are equal. A copy of ∠C now sits at B, inside ∠CBD."
- Teach: "∡C = ∡CBP."
- Q/A: Why is ∡C = ∡CBP? / They are corresponding parts of the congruent triangles ACM and PBM.

**23. `split`** · reveal
- Screen: the lavender arc ∠PBD draws; ray BP flashes between BC and BD; "∡CBD = ∡CBP + ∡PBD" writes, each term in its arc's color.
- Learn: "Ray BP lies between BC and BD, so it splits ∠CBD in two: ∡CBD = ∡CBP + ∡PBD, by the Betweenness of Rays Theorem."
- Teach: "∡CBD = ∡CBP + ∡PBD."
- Q/A: How does ray BP split ∠CBD? / ∡CBD = ∡CBP + ∡PBD (Betweenness of Rays Theorem).

**24. `whole-guess`** · guess
- Screen: the equation; option boxes.
- Learn: "Which property now gives ∡CBD > ∡CBP? Tap one of the three properties of inequality below."
- Teach: "Tap one of the three properties below."
- Interaction: `W.options` ids `whole` ("Whole greater than its part"), `trans` ("Transitive"), `three` ("Three possibilities"). Right `whole`; wrong `trans`.
- After: the lavender arc flashes; "∡PBD > 0" then "∡CBD > ∡CBP" write in blue.
  - right: "Yes: ∠CBD is ∠CBP plus ∠PBD, and ∡PBD > 0. The whole is greater than its part: ∡CBD > ∡CBP."
  - trans: "No chain of > here yet. ∠CBD is ∠CBP plus a piece more than 0, ∠PBD: the whole is greater than its part."
  - three: "That only says one of three things holds. ∠CBD = ∠CBP plus ∠PBD, and ∡PBD > 0: the whole is greater than its part."
  - Teach after: "Whole greater than its part."
- Q/A: Why is ∡CBD > ∡CBP? / ∡CBD = ∡CBP + ∡PBD and ∡PBD > 0: the whole is greater than its part.

**25. `proved`** · reveal
- Screen: "∡CBD > ∡CBP" and "∡CBP = ∡C" stack; ∡C (teal) slides into ∡CBP's place; "∡CBD > ∡C" writes in blue; the pink and the original teal arc flash.
- Learn: "∡CBD > ∡CBP, and ∡CBP = ∡C. Substitution puts ∡C in its place: ∡CBD > ∡C. The exterior angle beats ∠C."
- Teach: "Substitution: ∡CBD > ∡C."
- Q/A: How does the proof finish? / ∡CBD > ∡CBP and ∡CBP = ∡C, so by substitution ∡CBD > ∡C.

**26. `proof-table`** · reveal
- Screen: `W.proof` writes row by row beside the figure (narrow: the figure fades and the table takes the stage). Given: ∠CBD is an exterior angle of △ABC. Prove: ∡CBD > ∡C.
  1. CM = MB; AM = MP | M is the midpoint; P placed by the Ruler Postulate
  2. ∡AMC = ∡PMB | Vertical Angle Theorem
  3. △ACM ≅ △PBM | SAS (steps 1 and 2)
  4. ∡C = ∡CBP | Corresponding parts of congruent triangles
  5. ∡CBD = ∡CBP + ∡PBD | Betweenness of Rays Theorem
  6. ∡CBD > ∡CBP | Whole greater than its part
  7. ∡CBD > ∡C | Substitution (steps 4 and 6)
- Learn: "Here is the whole argument, step by step, each with its reason."
- Teach: "The proof, step by step."
- Q/A: Give the steps and reasons of the proof. / As in the table.

**27. `confess`** · reveal · CONFESSION
- Screen: the table slides aside; the gold arc at A pulses; "∡CBD > ∡A ?" writes in grey.
- Learn: "I have to confess: we proved only half. The theorem says either remote angle, and we never compared ∠CBD with ∠A."
- Teach: "Only half proved: ∠A is left."
- Q/A: What did the proof leave out? / That ∡CBD > ∡A.

**28. `other-half`** · reveal
- Screen: the frame widens to the full Proof World; N dots at the midpoint of AB (one tick each side); line CN runs on to Q with NQ = CN (two ticks); BQ draws; △ANC turns half a turn about N onto △BNQ and the gold arc at A lands as ∠ABQ inside ∠ABE (CB extended to E); white marks show ∠ABE and ∠CBD are vertical angles.
- Learn: "Same moves, other side: the midpoint N of AB, then Q, gives ∡ABE > ∡A. And ∠ABE equals ∠CBD: vertical angles. So ∡CBD > ∡A too."
- Teach: "Same moves: ∡CBD > ∡A."
- Q/A: How does the other half go? / Take N, the midpoint of AB; put Q on line CN with NQ = CN; △ANC ≅ △BNQ, so ∡A = ∡ABQ < ∡ABE, and ∡ABE = ∡CBD (vertical angles).

**29. `three-kinds`** · reveal
- Screen: the proof clears; an acute, a right and an obtuse triangle draw on (Three kinds World), each with its sides extended both ways and all six exterior angles in pink.
- Learn: "The theorem holds for every triangle: acute, right or obtuse. Here each one has all six exterior angles drawn."
- Teach: "Six exterior angles on each kind of triangle."
- Q/A: Which kinds of triangle does the theorem cover? / All of them.

**30. `true-false`** · guess
- Screen: `W.sorter` under the three triangles with bins `t` ("True") and `f` ("False"); cards c1 "All six exterior angles of a triangle can be obtuse." (tag "All six obtuse"), c2 "An exterior angle can be smaller than a remote interior angle." (tag "Smaller than remote"), c3 "All six exterior angles can have different measures." (tag "All six different"), c4 "An exterior angle can equal one of the triangle's own angles." (tag "Equal to an own angle").
- Learn: "Use the three triangles. Drag each card below onto True or False."
- Teach: "Drag each card onto True or False."
- Interaction: right c1→t, c2→f, c3→f, c4→t; wrong c1→f, c2→t, c3→t, c4→f.
- After: counter "n of 4 right" and the next beat explains; teach after: "Each card in its bin."
- Q/A: True or false: all six obtuse; smaller than a remote interior angle; all six different; equal to an angle of the triangle? / True; false; false; true.

**31. `tf-why`** · reveal
- Screen: in turn: the acute triangle's six pink arcs flash (all obtuse); one vertical pair flashes with its marks (equal); the right triangle's 90° interior and exterior squares flash together.
- Learn: "Acute: all six exterior angles are obtuse. At each corner the pair is equal, so not six sizes. Right: 90° outside, 90° inside."
- Teach: "Why each card is true or false."
- Q/A: Why is each statement true or false? / Acute angles have obtuse supplements; the two exterior angles at a vertex are equal; the theorem forbids smaller; at a right angle the exterior angle is also 90°.

**32. `jud`** · reveal
- Screen: the triangles clear; △JUD draws on (JUD World) with UD extended to E; pink arc ∠JDE labeled (3x − 4)°, periwinkle arc ∠JDU labeled (x + 40)°.
- Learn: "Triangle JUD, with side UD extended to E. The exterior angle ∠JDE measures (3x − 4)°, and the angle beside it, ∠JDU, (x + 40)°."
- Teach: "∡JDE = (3x − 4)°, ∡JDU = (x + 40)°."
- Q/A: Which angle is exterior, and which interior angle forms a linear pair with it? / ∠JDE is exterior; ∠JDU forms the linear pair with it.

**33. `jud-x`** · guess
- Screen: the figure; option boxes.
- Learn: "Find x. Tap x = 22, x = 34 or x = 36 below."
- Teach: "Tap x = 22, x = 34 or x = 36 below."
- Interaction: `W.options` ids `x22` ("x = 22", tex), `x34` ("x = 34", tex), `x36` ("x = 36", tex). Right `x36`; wrong `x22`.
- After: "(3x − 4) + (x + 40) = 180", "4x + 36 = 180", "x = 36" write in blue; the arcs' labels change to 104° and 76°.
  - right: "Yes. A linear pair adds to 180°: 4x + 36 = 180, so x = 36. Then ∡JDE = 104° and ∡JDU = 76°."
  - x22: "x = 22 makes the two angles equal. They're a linear pair, so they add to 180°: 4x + 36 = 180, x = 36."
  - x34: "Check the constants: −4 + 40 = 36, so 4x + 36 = 180 and x = 36. Then ∡JDE = 104°, ∡JDU = 76°."
  - Teach after: "x = 36: ∡JDE = 104°, ∡JDU = 76°."
- Q/A: Find x, ∡JDE and ∡JDU. / x = 36; ∡JDE = 104°; ∡JDU = 76°.

**34. `your-turn`** · guess · YOUR TURN
- Screen: the gold arc at U pulses with a "?"; option boxes (`markWrong: true`).
- Learn: "Your turn: what can you say about ∠U? Tap ∡U < 104°, ∡U = 76° or ∡U > 104° below."
- Teach: "Tap ∡U < 104°, ∡U = 76° or ∡U > 104°."
- Interaction: `W.options` ids `less` ("∡U < 104°", tex), `eq76` ("∡U = 76°", tex), `more` ("∡U > 104°", tex). Right `less`; wrong (tempting) `eq76`.
- Tempting wrong answer: ∡U = 76°, taking the interior angle beside ∠JDE for a remote one (or treating the theorem as an equation).
- After:
  - right: "Right. ∠U is a remote interior angle for ∠JDE, so the theorem gives ∡U < 104°. It gives no more than that."
  - eq76: "76° belongs to ∠JDU, the angle beside ∠JDE at D. ∠U is at a far corner: the theorem only says ∡U < 104°."
  - more: "The other way round: the exterior angle is the greater. ∠U is remote from ∠JDE, so ∡U < 104°."
  - Teach after: "∡U < 104°."
- Q/A: What can you conclude about ∡U? / ∡U < 104° (Exterior Angle Theorem); its exact size is not determined.

**35. `your-turn-why`** · reveal
- Screen: J slides out along ray DJ and back (∡JDU stays 76°); the gold readout ∡U runs up toward 104° and down toward 0 but never reaches 104°.
- Learn: "Slide J along its line: ∠JDE stays 104°, while ∠U takes many sizes, every one less than 104°. The theorem gives a bound."
- Teach: "∡U changes, but stays under 104°."
- Q/A: Why can't we find ∡U exactly from this figure? / Moving J along line DJ keeps ∡JDE = 104° but changes ∡U; the theorem only says ∡U < 104°.

**36. `resolve`** · HOOK RESOLVED · judges `always`
- Screen: the sky and the watchers rebuild with the object at x = 1; triangle ABC shows faintly; ∠2 is marked as an exterior angle (pink) and ∠1 as a remote interior angle (gold); the saved options rebuild with the learner's pick and reveal (right option framed blue, ✓ if right).
- Learn (by pick):
  - yes: "You said ∠2 stays bigger, and it must: ∠2 is an exterior angle of triangle ABC, ∠1 a remote interior one. The theorem settles it."
  - catch: "∠1 never catches up: ∠2 is an exterior angle of triangle ABC and ∠1 a remote interior one, so ∡2 > ∡1 wherever it flies."
  - equal: "They never become equal: ∠2 is an exterior angle of triangle ABC and ∠1 a remote interior one, so ∡2 > ∡1 wherever it flies."
- Teach: "Back to the watchers: ∡2 > ∡1, always."
- Q/A: Does ∡2 > ∡1 stay true until the object is out of sight? Why? / Yes. Wherever the object is, ∠2 is an exterior angle of triangle ABC and ∠1 a remote interior angle.

**37. `takeaway`** · TAKEAWAY
- Screen: numbered list: 1 "An exterior angle forms a linear pair with an angle of the polygon." 2 "A triangle has six: two at each corner, equal as vertical angles." 3 "The two angles at the other corners are its remote interior angles." 4 "Exterior Angle Theorem: an exterior angle is greater than either remote interior angle." 5 "It says greater, not how much greater: it gives a bound, not a measure."
- Learn: "An exterior angle always beats the two far angles of its triangle, wherever the corners are. Keep that, and that it's only a bound."
- Teach: "What to keep from this lesson."
- Q/A: State what this lesson proved. / As on screen.

**38. `teaser`** · TEASER
- Screen: a tall stretched oval frame with a long smeared face draws on; the view tilts until it is seen almost edge-on and the face looks right.
- Learn: "Next: a painting that looks stretched until you view it from the edge. Which side of a triangle is longest, and where is its biggest angle?"
- Teach: "Next: Triangle Side and Angle Inequalities."
- Q/A: How might the angle you view a painting from depend on distances? / Open; the next lesson shows that in a triangle the longer side is opposite the larger angle.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `always` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="catch"]')` |
| `fly` (explore) | `drag([6, 5], [0, 5])`, then `drag([0, 5], [-7, 5])` | — |
| `per-vertex` | `clickSel('[data-opt="n2"]')` | `clickSel('[data-opt="n1"]')` |
| `all-six` | `clickSel('[data-opt="n6"]')` | `clickSel('[data-opt="n3"]')` |
| `fly-c` (explore) | `drag([1, 5], [-7, 5])`, then `drag([-7, 5], [7, 5])` | — |
| `sas` | `clickSel('[data-opt="sas"]')` | `clickSel('[data-opt="asa"]')` |
| `whole-guess` | `clickSel('[data-opt="whole"]')` | `clickSel('[data-opt="trans"]')` |
| `true-false` | drags c1→t, c2→f, c3→f, c4→t | drags c1→f, c2→t, c3→t, c4→f |
| `jud-x` | `clickSel('[data-opt="x36"]')` | `clickSel('[data-opt="x22"]')` |
| `your-turn` | `clickSel('[data-opt="less"]')` | `clickSel('[data-opt="eq76"]')` |

**Teacher's guide.**
- Big idea: an exterior angle of a triangle is greater than either remote interior angle; the proof copies a remote angle into the exterior angle by a half turn about a midpoint, and the theorem is a bound, not an equation. Time: about 17–20 minutes in teaching mode.
- Concepts and how covered: *interior and exterior angles* (`triangle`, `interior-exterior`); *exterior angle as a linear pair* (`linear-pair`, `definition`); *two per vertex, six in all, equal in pairs* (`per-vertex`, `all-six`); *remote interior angles* (`remote`); *evidence before proof* (`fly`, `fly-c`); *the theorem and its proof* (`theorem` through `proof-table`, `confess`, `other-half`); *the theorem on every kind of triangle* (`three-kinds`, `true-false`, `tf-why`); *algebra with an exterior angle; what the theorem does and doesn't say* (`jud`, `jud-x`, `your-turn`, `your-turn-why`).
- Examples: the two watchers and the flying object (hook, resolve); the proof figure ABC with D, M, P (and N, Q, E); acute, right and obtuse triangles with all six exterior angles; △JUD with (3x − 4)° and (x + 40)°.
- Where students go wrong: counting three exterior angles instead of six; calling the angle across from the triangle's angle (its vertical angle) an exterior angle; taking the interior angle beside the exterior angle as a remote one; setting the exterior angle equal to a remote angle (or to the angle beside it, x = 22); reading the theorem as an equation instead of an inequality; thinking the theorem also holds for quadrilaterals (an exterior angle of a quadrilateral can be smaller than a remote angle); believing the pictures prove it.
- Background for the teacher: the proof is Euclid's (Elements I.16); it never uses parallel lines, so the theorem holds in any geometry where lines are infinite, and it is why the proof doesn't simply use "the angles of a triangle add to 180°", which comes later in the course. It relies on ray BP lying inside ∠CBD, which the figure shows and the proof takes for granted. Proclus (fifth century) used the theorem to show that three equal segments can't be drawn from one point to the same line: two of them would make an isosceles triangle whose base angle is an exterior angle of the other, equal to a remote angle, which the theorem forbids. A follow-up: if ∠2 is an exterior angle of △JOB at B and JO ⊥ OB, then ∡2 > ∡O = 90°, so ∠2 is obtuse. Follow-up: in triangle MAR with exterior angle ∠MRK, show ∡MRK − ∡M > 0 (subtract ∡M from both sides of ∡MRK > ∡M).

---

### 3.3 `05-3-triangle-side-and-angle-inequalities` — "Triangle Side and Angle Inequalities"

**From the source (our words).**
- Opening scene: a sixteenth-century portrait of King Edward VI of England, painted in a strange perspective: from the front it is stretched almost past recognition, but seen from near its edge it looks normal. Seen from overhead, the picture's top edge is AB and the viewer's eye is E. Centered, EA = EB, so ∠A = ∠B (Isosceles Triangle Theorem): the lines of sight to the two edges make equal angles with the picture. From a point much closer to one edge, EA > EB, and ∠B > ∠A: the larger angle is opposite the longer side.
- The theorem (unnamed there): if two sides of a triangle are unequal, the angles opposite them are unequal, and the larger angle is opposite the longer side. Proof: in △ABC with BC > AC, choose D on CB with CD = CA; draw AD; ∡1 = ∡2 (isosceles); ∡CAB = ∡1 + ∡3, so ∡CAB > ∡1, so ∡CAB > ∡2; ∠2 is an exterior angle of △ADB, so ∡2 > ∡B; by the transitive property ∡CAB > ∡B.
- Its converse is also a theorem: if two angles of a triangle are unequal, the sides opposite them are unequal, and the longer side is opposite the larger angle. A problem walks through its indirect proof: assume BC is not longer than AC; then BC = AC (giving ∡A = ∡B) or BC < AC (giving ∡A < ∡B), both contradicting ∡A > ∡B.
- Problems used: △ALE with AL = 4 cm, AE = 5 cm, LE = 3 cm (largest and smallest angles; construct it; what kind of triangle); △RUM with ∡R = 50°, ∡U = 30°, ∡M = 100° (longest and shortest sides; what kind of triangle).
- Not used: the figures with marked angle measures and the accordion (lost in the text copy); the TEA problem (TA > EA and ∡A > ∡E; in the guide); the complete proofs.

**Colors.** gold the longer side (EA in the near position, BC in the proof); periwinkle the shorter side (EB, AC); pink the angle opposite the shorter side (∠A in the portrait, ∠B in the proof); teal the angle opposite the longer side (∠B in the portrait, ∠CAB in the proof); lavender equal base angles (∠A = ∠B when centered; ∡1 = ∡2 in the proof). White: ∠3, equal-length ticks, AD, the picture's edge AB, the sides of △ALE and △RUM (their angles are tapped, then the largest framed blue). While the eye is dragged, colors stay with their segments (EA gold, EB periwinkle, ∠A pink, ∠B teal) and blue frames in the readout mark whichever side is longer and whichever angle is larger.

**Line art (figures.js).** The portrait from the front: a wide, short frame (white rectangle) holding a face stretched sideways (long oval outline, eyes, nose and mouth drawn long and thin, a cap line, a collar line); the same portrait seen from near its edge: the frame narrows in perspective (a thin quadrilateral) and the face inside looks normal. The overhead view: the picture's top edge as a thick white segment AB, the eye as a small white eye shape at E, lines of sight EA and EB.

**World.**
- Front `[-6, -2.4, 6, 2.4]`: frame 12 × 2.8 centered at (0, 0); face oval rx 5, ry 1 (stretched); in `edge` the frame foreshortens to x ∈ [−0.9, 0.9] with perspective (left edge 2.8 tall, right edge 1.6 tall) and the face to a normal oval rx 0.6, ry 0.85.
- Overhead `[-6, -6.6, 6, 1]`: A (−3, 0), B (3, 0); eye centered at (0, −4): EA = EB = 5, ∡A = ∡B = 53.1°; near the right edge at (2.4, −2.2): EA = 5.83, EB = 2.28, ∡A = 22.2°, ∡B = 74.7°. Drag bounds `[-5.5, -6, 5.5, -0.6]`. Angles are measured between the edge AB and each line of sight (the triangle's angles at A and B).
- Proof `[-4.4, -0.9, 5, 4.3]`: A (−3.5, 0), B (4, 0), C (−2, 3.4), D (1.23, 1.57) on CB. CA = CD = 3.72, CB = 6.90, AB = 7.5; ∡CAB = 66.2°, ∡B = 29.5°, ∡C = 84.3°, ∡1 = ∡CAD = ∡2 = ∡CDA = 47.9°, ∡3 = ∡DAB = 18.3°, ∡ADB = 132.1°.
- ALE `[-3.6, -1, 3.6, 3.4]`: A (−2.5, 0), E (2.5, 0), L (0.7, 2.4); AL = 4 cm, LE = 3 cm, AE = 5 cm; ∡A = 36.9°, ∡L = 90°, ∡E = 53.1°. Angle tap points (on each bisector, 0.3 × the shorter adjacent side from the corner): A (−1.362, 0.379), L (0.573, 1.509), E (1.695, 0.402).
- RUM `[-3.8, -0.9, 3.8, 3]`: R (−3, 0), U (3, 0), M (−1.04, 2.33); RU = 6, UM = 4.67, RM = 3.05 (no lengths shown).

**Beats.**

**2. `portrait`** · scene · HOOK
- Screen: the stretched portrait draws on from the front (frame, then the long face, staggered).
- Learn: "This is a portrait of the young King Edward VI of England, painted about 480 years ago. From the front, it looks badly stretched."
- Teach: "A stretched portrait of a king."
- Q/A: What is odd about the portrait? / From the front, the face is stretched sideways almost past recognition.

**3. `edge`** · reveal
- Screen: the view swings round toward the right edge of the frame; the frame foreshortens and the face settles into a normal face.
- Learn: "Now look at it from close to its right edge, almost along the wall. The stretch disappears and the face looks normal."
- Teach: "From near the edge, it looks right."
- Q/A: From where does the portrait look normal? / From close to one edge, looking almost along the picture.

**4. `overhead`** · reveal
- Screen: the view lifts to overhead: the picture's top edge becomes the thick segment AB; an eye E appears in front of it; the lines of sight EA and EB draw on, making triangle EAB.
- Learn: "Look from above. The picture's top edge is AB, and your eye is at E. Your lines of sight to the two edges, EA and EB, make a triangle."
- Teach: "From above: edge AB, eye E."
- Q/A: What do the eye and the picture's edge make, seen from above? / Triangle EAB, with sides EA and EB the lines of sight.

**5. `opposite`** · reveal
- Screen: the angle at A gets a white arc; side EB flashes; then the angle at B and side EA.
- Learn: "Each angle has an opposite side: the side that doesn't touch its corner. EB is opposite ∠A, and EA is opposite ∠B."
- Teach: "EB is opposite ∠A; EA is opposite ∠B."
- Q/A: Which side is opposite ∠A? Opposite ∠B? / EB is opposite ∠A; EA is opposite ∠B.

**6. `centered`** · reveal
- Screen: the eye moves to the center (0, −4); EA and EB get one tick each; readouts "EA = 5", "EB = 5".
- Learn: "Stand in the middle, facing the picture. Your eye is just as far from each edge: EA = EB, so triangle EAB is isosceles."
- Teach: "Centered: EA = EB."
- Q/A: When the eye is centered, how do EA and EB compare? / They are equal; the triangle is isosceles.

**7. `centered-angles`** · guess
- Screen: grey arcs at A and B (no numbers); option boxes.
- Learn: "Then how do the angles at the two edges compare? Tap ∠A bigger, Equal or ∠B bigger below."
- Teach: "Tap ∠A bigger, Equal or ∠B bigger below."
- Interaction: `W.options` ids `gt` ("∠A bigger", tex), `eq` ("Equal"), `lt` ("∠B bigger", tex). Right `eq`; wrong `lt`.
- After: both arcs turn lavender with matching marks; readouts "∡A = 53°", "∡B = 53°".
  - right: "Equal. EA = EB, and in a triangle the angles opposite equal sides are equal: the Isosceles Triangle Theorem."
  - lt: "Not when centered: EA = EB, so the angles opposite them are equal, by the Isosceles Triangle Theorem. Both are 53°."
  - gt: "Not when centered: EA = EB, so the angles opposite them are equal, by the Isosceles Triangle Theorem. Both are 53°."
  - Teach after: "Equal sides, equal angles: ∡A = ∡B."
- Q/A: If EA = EB, how do ∠A and ∠B compare, and why? / They are equal (Isosceles Triangle Theorem).

**8. `near-edge`** · reveal
- Screen: the eye glides to (2.4, −2.2), close to B; EA turns gold and EB periwinkle; readouts "EA = 5.8", "EB = 2.3"; the angle arcs go grey and unlabeled.
- Learn: "Now walk close to edge B, where the face looked right. Your eye is much farther from A than from B: EA > EB."
- Teach: "Near edge B: EA > EB."
- Q/A: Near edge B, which line of sight is longer? / EA.

**9. `near-angles`** · guess
- Screen: grey arcs at A and B; option boxes.
- Learn: "Which angle is bigger now? Tap ∠A bigger, ∠B bigger or Still equal below."
- Teach: "Tap ∠A bigger, ∠B bigger or Still equal below."
- Interaction: `W.options` ids `a` ("∠A bigger", tex), `b` ("∠B bigger", tex), `eq` ("Still equal"). Right `b`; wrong `a`.
- After: arc ∠B turns teal and ∠A pink; readouts "∡A = 22°", "∡B = 75°"; EA (gold) and ∠B (teal) flash together, then EB and ∠A.
  - right: "Yes: ∡B = 75° and ∡A = 22°. And look where they sit: the bigger angle, ∠B, is opposite the longer side, EA."
  - a: "∠A is at the far edge, and it's the small one: 22° against 75°. The bigger angle, ∠B, is opposite the longer side, EA."
  - eq: "They split apart: ∡B = 75°, ∡A = 22°. The bigger angle, ∠B, sits opposite the longer side, EA."
  - Teach after: "∡B > ∡A, opposite EA > EB."
- Q/A: Near edge B, which angle is larger, and which side is it opposite? / ∠B; it is opposite the longer side, EA.

**10. `drag-eye`** · explore
- Screen: a white dot on the eye (`W.dragPoint`, bounds `[-5.5, -6, 5.5, -0.6]`); the triangle, live lengths EA and EB and live measures ∡A and ∡B follow it; blue frames mark the longer side and the larger angle in the readout; a counter "sides tried: n of 2" (closer to A, closer to B, each by more than 0.5).
- Learn: "Move your eye around. Get closer to A, then closer to B, and watch which side is longer and which angle is larger."
- Teach: "Drag the white dot on the eye: near A, then near B."
- Done: seen both EB − EA > 0.5 and EA − EB > 0.5 during the drags. Walkthrough: drag `[2.4, -2.2]` → `[-2.4, -2.2]`, then `[-2.4, -2.2]` → `[2.4, -2.2]`.
- After: "Every time, the blue frames sit opposite each other: the longer side always faces the larger angle." Teach after: "The longer side faces the larger angle."
- Q/A: What pattern did the readouts show? / The larger angle was always opposite the longer side; when the sides were equal, so were the angles.

**11. `pattern`** · reveal
- Screen: the eye settles at (2.4, −2.2) again; EA and ∠B flash together, EB and ∠A together; a grey "?" over "every triangle".
- Learn: "This isn't special to paintings. In every triangle we try, the larger of two angles sits opposite the longer of the two sides."
- Teach: "Larger angle, opposite longer side."
- Q/A: Does the pattern need the painting? / No; it is about any triangle.

**12. `theorem`** · reveal
- Screen: the overhead view fades; a box writes: "Unequal Sides Theorem: If two sides of a triangle are unequal, the angles opposite them are unequal, and the larger angle is opposite the longer side."
- Learn: "We'll call it the *Unequal Sides Theorem*: if two sides of a triangle are unequal, the larger angle is opposite the longer side."
- Teach: "The Unequal Sides Theorem."
- Q/A: State the Unequal Sides Theorem. / If two sides of a triangle are unequal, the angles opposite them are unequal, and the larger angle is opposite the longer side.

**13. `proof-figure`** · reveal
- Screen: △ABC draws on (Proof World); BC gold, AC periwinkle; arcs ∠CAB (teal) and ∠B (pink); "Given: BC > AC. Prove: ∡CAB > ∡B." writes beside it.
- Learn: "To prove it: a triangle ABC with BC > AC. The angle opposite BC is ∠CAB, and the angle opposite AC is ∠B. Show ∡CAB > ∡B."
- Teach: "Given BC > AC; prove ∡CAB > ∡B."
- Q/A: Which angles are opposite BC and AC? / ∠CAB is opposite BC; ∠B is opposite AC.

**14. `swing`** · reveal
- Screen: `CH5.compass` centered at C with radius CA swings from A down onto side CB and marks D (grey dashed trail arc); CD and CA each get one tick.
- Learn: "Swing the length CA around C onto the longer side CB. It lands at D, between C and B, with CD = CA. The Ruler Postulate places D."
- Teach: "D on CB with CD = CA."
- Q/A: How is D chosen, and why does it fall between C and B? / D is on CB with CD = CA (Ruler Postulate); CA < CB, so D is between C and B.

**15. `isosceles`** · reveal
- Screen: AD draws on; △ACD flashes; arcs ∡1 (∠CAD) and ∡2 (∠CDA) draw in lavender with matching marks, labeled 1 and 2.
- Learn: "Join A to D. Triangle ACD has CA = CD, so it's isosceles, and its base angles are equal: ∡1 = ∡2, by the Isosceles Triangle Theorem."
- Teach: "∡1 = ∡2."
- Q/A: Why is ∡1 = ∡2? / △ACD is isosceles (CA = CD); its base angles are equal (Isosceles Triangle Theorem).

**16. `part`** · reveal
- Screen: the white arc ∡3 (∠DAB) draws; "∡CAB = ∡1 + ∡3" writes, then "∡CAB > ∡1".
- Learn: "Ray AD splits ∠CAB into ∠1 and ∠3, so ∡CAB = ∡1 + ∡3. ∠3 is more than 0, so the whole is greater than its part: ∡CAB > ∡1."
- Teach: "∡CAB > ∡1."
- Q/A: Why is ∡CAB > ∡1? / ∡CAB = ∡1 + ∡3 (Betweenness of Rays Theorem) and ∡3 > 0: whole greater than its part.

**17. `swap`** · reveal
- Screen: "∡1 = ∡2" slides under "∡CAB > ∡1"; ∡2 takes ∡1's place: "∡CAB > ∡2".
- Learn: "And ∡1 = ∡2, so substitution gives ∡CAB > ∡2. Now we need ∠2 to beat ∠B."
- Teach: "∡CAB > ∡2."
- Q/A: How do we get ∡CAB > ∡2? / Substitute ∡2 for ∡1 in ∡CAB > ∡1.

**18. `exterior-guess`** · guess
- Screen: △ADB flashes; option boxes.
- Learn: "Look at the small triangle ADB. What is ∠2 to that triangle? Tap one of the three choices below."
- Teach: "Tap one of the three choices below."
- Interaction: `W.options` ids `ext` ("An exterior angle of △ADB"), `rem` ("A remote interior angle of △ADB"), `neither` ("Neither"). Right `ext`; wrong `rem`.
- After: ∠ADB gets a grey arc; ∠2 and ∠ADB flash as a linear pair; ∠DAB and ∠B flash as the remote angles; "∡2 > ∡B" writes in blue.
  - right: "Yes: ∠2 forms a linear pair with ∠ADB, the triangle's angle at D. So the Exterior Angle Theorem gives ∡2 > ∡B."
  - rem: "∠2 isn't inside △ADB: it forms a linear pair with ∠ADB. So it's an exterior angle, and ∡2 > ∡B."
  - neither: "∠2 forms a linear pair with ∠ADB, the angle of △ADB at D. That makes it an exterior angle: ∡2 > ∡B."
  - Teach after: "Exterior Angle Theorem: ∡2 > ∡B."
- Q/A: Why is ∡2 > ∡B? / ∠2 is an exterior angle of △ADB and ∠B a remote interior angle (Exterior Angle Theorem).

**19. `chain`** · reveal
- Screen: "∡CAB > ∡2" and "∡2 > ∡B" join into "∡CAB > ∡2 > ∡B", then "∡CAB > ∡B" writes in blue; the teal and pink arcs flash.
- Learn: "∡CAB > ∡2 and ∡2 > ∡B. The transitive property links them: ∡CAB > ∡B. The angle opposite the longer side is larger."
- Teach: "Transitive: ∡CAB > ∡B."
- Q/A: How does the proof finish? / ∡CAB > ∡2 and ∡2 > ∡B, so ∡CAB > ∡B (transitive property).

**20. `proof-table`** · reveal
- Screen: `W.proof` writes row by row (narrow: the figure fades first). Given: △ABC with BC > AC. Prove: ∡CAB > ∡B.
  1. CD = CA | D chosen on CB by the Ruler Postulate
  2. ∡1 = ∡2 | Isosceles Triangle Theorem
  3. ∡CAB = ∡1 + ∡3 | Betweenness of Rays Theorem
  4. ∡CAB > ∡1 | Whole greater than its part
  5. ∡CAB > ∡2 | Substitution (steps 2 and 4)
  6. ∡2 > ∡B | Exterior Angle Theorem
  7. ∡CAB > ∡B | Transitive property (steps 5 and 6)
- Learn: "The whole proof: an isosceles triangle inside, then the whole and its part, and the Exterior Angle Theorem to finish."
- Teach: "The proof, step by step."
- Q/A: Give the steps and reasons. / As in the table.

**21. `converse`** · reveal
- Screen: the table slides away; a second box writes under the first: "Unequal Angles Theorem: If two angles of a triangle are unequal, the sides opposite them are unequal, and the longer side is opposite the larger angle."
- Learn: "Turn it around: the larger angle faces the longer side. This converse is true too; call it the *Unequal Angles Theorem*."
- Teach: "The Unequal Angles Theorem."
- Q/A: State the Unequal Angles Theorem. / If two angles of a triangle are unequal, the sides opposite them are unequal, and the longer side is opposite the larger angle.

**22. `confess`** · reveal · CONFESSION
- Screen: "true too" in the box underlines in grey; a grey "proof?" writes beside the second box.
- Learn: "I have to confess: I called the converse a theorem without proving it, and converses can be false. Let's prove it."
- Teach: "The converse needs its own proof."
- Q/A: Does a theorem's converse have to be true? / No; it needs its own proof.

**23. `three-cases`** · reveal
- Screen: △ABC again, now with "Given: ∡CAB > ∡B" (teal arc larger); three lines write: "BC > AC", "BC = AC", "BC < AC" (three possibilities property).
- Learn: "Say ∡CAB > ∡B. Compare BC and AC: exactly one of three things is true, BC > AC, BC = AC or BC < AC. Rule out two of them."
- Teach: "Three possibilities: rule out two."
- Q/A: What are the three ways BC and AC can compare? / BC > AC, BC = AC, BC < AC.

**24. `equal-case`** · reveal
- Screen: the figure morphs so BC = AC (ticks), the two arcs come equal and turn lavender; a white ✗ crosses out "BC = AC".
- Learn: "If BC = AC, the triangle is isosceles and ∡CAB = ∡B. That contradicts ∡CAB > ∡B, so BC = AC is impossible."
- Teach: "BC = AC is ruled out."
- Q/A: Why can't BC = AC? / Then ∡CAB = ∡B (Isosceles Triangle Theorem), contradicting ∡CAB > ∡B.

**25. `less-case`** · guess
- Screen: the figure morphs so AC is the longer side; option boxes.
- Learn: "If BC < AC, what does the Unequal Sides Theorem say about the angles? Tap ∡CAB < ∡B, ∡CAB = ∡B or ∡CAB > ∡B."
- Teach: "Tap one of the three statements below."
- Interaction: `W.options` ids `lt` ("∡CAB < ∡B", tex), `eq` ("∡CAB = ∡B", tex), `gt` ("∡CAB > ∡B", tex). Right `lt`; wrong `gt`.
- After: AC and its opposite angle ∠B flash together; a white ✗ crosses out "BC < AC".
  - right: "Yes. AC would be the longer side, so the angle opposite it, ∠B, would be larger: ∡CAB < ∡B. Another contradiction."
  - gt: "That's what we were given, not what follows. If AC is longer, the angle opposite it, ∠B, is larger: ∡CAB < ∡B."
  - eq: "Equal angles need equal sides. If AC is longer, the angle opposite it, ∠B, is larger: ∡CAB < ∡B."
  - Teach after: "BC < AC is ruled out."
- Q/A: If BC < AC, what follows, and what does it contradict? / ∡CAB < ∡B (Unequal Sides Theorem), contradicting ∡CAB > ∡B.

**26. `only-one`** · reveal
- Screen: the figure returns to BC > AC; "BC > AC" lights blue, the crossed-out lines fade.
- Learn: "Two of the three possibilities lead to contradictions, so the third must hold: BC > AC. That's an indirect proof."
- Teach: "Only BC > AC is left."
- Q/A: What kind of proof is this, and what does it conclude? / An indirect proof; BC > AC.

**27. `ale-build`** · reveal
- Screen: `CH5.build` for △ALE: the base AE = 5 cm draws; an arc of radius 4 cm swings from A, an arc of radius 3 cm from E; they cross at L; sides AL and LE draw on with their lengths.
- Learn: "Use it on a real triangle: ALE, with AL = 4 cm, AE = 5 cm and LE = 3 cm. Build it with compass arcs from A and E."
- Teach: "Triangle ALE: 4 cm, 5 cm, 3 cm."
- Q/A: How do you construct △ALE? / Draw AE = 5 cm; arcs of 4 cm from A and 3 cm from E meet at L.

**28. `ale-largest`** · guess
- Screen: idle grey arcs at A, L and E (`tri.angleItems`).
- Learn: "Without measuring: which angle of triangle ALE must be the largest? Tap that angle."
- Teach: "Tap the largest angle of triangle ALE."
- Interaction: `W.choice` with `tri.angleItems(['A', 'L', 'E'])`. Right ∠L `tapWorld([0.573, 1.509])`. Wrong ∠A `tapWorld([-1.362, 0.379])`.
- After: AE (5 cm) flashes; ∠L framed blue.
  - right: "Yes, ∠L. The longest side, AE = 5 cm, is the one that doesn't touch L: the largest angle is opposite the longest side."
  - A: "∠A touches the longest side; it isn't opposite it. The side opposite ∠A is LE, the shortest. The largest is ∠L, opposite AE."
  - E: "∠E touches the longest side, AE. The angle opposite AE is ∠L, the corner it doesn't touch: that's the largest."
  - Teach after: "∠L: opposite the longest side, AE."
- Q/A: Which angle of △ALE is largest, and why? / ∠L, because it is opposite the longest side, AE.

**29. `ale-right`** · reveal
- Screen: LE (3 cm) flashes with ∠A (now the smallest, framed); `AN.protractor` lays on ∠L and reads 90°; a white right-angle square draws.
- Learn: "And the smallest angle is ∠A, opposite the shortest side, LE. Measure ∠L: it's 90°. Triangle ALE is a right triangle."
- Teach: "Smallest ∠A; ∠L = 90°."
- Q/A: Which angle is smallest, and what kind of triangle is ALE? / ∠A, opposite LE; a right triangle (∡L = 90°).

**30. `your-turn`** · guess · YOUR TURN
- Screen: no figure: "△RUM: ∡R = 50°, ∡U = 30°, ∡M = 100°" writes; option boxes (`markWrong: true`).
- Learn: "Your turn: in triangle RUM, ∡R = 50°, ∡U = 30° and ∡M = 100°. Which side must be the longest? Tap RU, UM or RM."
- Teach: "Tap RU, UM or RM below."
- Interaction: `W.options` ids `ru` ("RU"), `um` ("UM"), `rm` ("RM"). Right `ru`; wrong (tempting) `rm`.
- Tempting wrong answer: RM (or UM), a side that touches the largest angle M.
- After:
  - right: "Right. ∠M is the largest angle, and the side opposite it, the one without M, is RU. So RU is the longest side."
  - rm: "∠M is the largest, but RM touches M; it isn't opposite it. The side opposite ∠M is the one without M: RU, the longest."
  - um: "UM touches M, so it isn't opposite ∠M. The side opposite the largest angle is the one without M: RU."
  - Teach after: "RU: opposite the 100° angle."
- Q/A: Which side of △RUM is longest? Which is shortest? / RU (opposite ∠M); RM is shortest (opposite ∠U).

**31. `your-turn-why`** · reveal
- Screen: △RUM draws on (RUM World) with its three arcs; RU and ∠M flash together, then RM and ∠U.
- Learn: "Here it is drawn. RU faces the 100° angle, so it's longest; RM faces the 30° angle, so it's shortest. And with 100°, RUM is obtuse."
- Teach: "Longest RU, shortest RM; obtuse."
- Q/A: What kind of triangle is RUM? / Obtuse (∡M = 100°).

**32. `resolve`** · HOOK RESOLVED
- Screen: back to the overhead view with the eye near edge B; EA gold with teal ∠B, EB periwinkle with pink ∠A; then the view drops back to the portrait seen from near the edge, the face normal.
- Learn: "Back at the portrait: near edge B, EA is the longer line of sight, so the angle at B, opposite it, is the larger. The theorem settles it."
- Teach: "Back to the portrait: ∡B > ∡A."
- Q/A: Seen from near edge B, which angle is larger, and why must it be? / ∠B, because it is opposite the longer side EA (Unequal Sides Theorem).

**33. `takeaway`** · TAKEAWAY
- Screen: numbered list: 1 "The side opposite an angle is the side that doesn't touch its corner." 2 "Unequal Sides Theorem: the larger angle is opposite the longer side." 3 "Unequal Angles Theorem: the longer side is opposite the larger angle." 4 "So the longest side faces the largest angle, and the shortest faces the smallest." 5 "Equal sides, equal opposite angles (Isosceles Triangle Theorem)."
- Learn: "In any triangle, sides and angles line up in the same order: to find the longest side, look across from the largest angle."
- Teach: "What to keep from this lesson."
- Q/A: What links a triangle's sides and angles? / As on screen.

**34. `teaser`** · TEASER
- Screen: a frog outline at a start line; a 4-ft jump arc, then a 6-ft jump arc in a new direction; a grey dashed line from the start to the landing with "?".
- Learn: "Next: a frog jumps 4 ft, then 6 ft in some direction. Could it land 12 ft from where it started? Could it land 8 ft away?"
- Teach: "Next: The Triangle Inequality Theorem."
- Q/A: How far from the start can the frog land after jumps of 4 ft and 6 ft? / Open; the next lesson shows it is less than 10 ft (unless both jumps point the same way).

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `centered-angles` | `clickSel('[data-opt="eq"]')` | `clickSel('[data-opt="lt"]')` |
| `near-angles` | `clickSel('[data-opt="b"]')` | `clickSel('[data-opt="a"]')` |
| `drag-eye` (explore) | `drag([2.4, -2.2], [-2.4, -2.2])`, then `drag([-2.4, -2.2], [2.4, -2.2])` | — |
| `exterior-guess` | `clickSel('[data-opt="ext"]')` | `clickSel('[data-opt="rem"]')` |
| `less-case` | `clickSel('[data-opt="lt"]')` | `clickSel('[data-opt="gt"]')` |
| `ale-largest` | `tapWorld([0.573, 1.509])` | `tapWorld([-1.362, 0.379])` |
| `your-turn` | `clickSel('[data-opt="ru"]')` | `clickSel('[data-opt="rm"]')` |

**Teacher's guide.**
- Big idea: in a triangle, sides and angles come in the same order: the larger of two angles is opposite the longer of two sides, and conversely. The proof puts an isosceles triangle inside the given one and uses the Exterior Angle Theorem; the converse is proved indirectly. Time: about 16–19 minutes in teaching mode.
- Concepts and how covered: *opposite side and angle* (`overhead`, `opposite`); *equal sides, equal angles, recalled* (`centered`, `centered-angles`); *unequal sides, unequal angles, by evidence* (`near-edge`, `near-angles`, `drag-eye`, `pattern`); *the Unequal Sides Theorem and its proof* (`theorem` through `proof-table`); *the converse and its indirect proof* (`converse`, `confess`, `three-cases`, `equal-case`, `less-case`, `only-one`); *using the theorems* (`ale-build`, `ale-largest`, `ale-right`, `your-turn`, `your-turn-why`).
- Examples: the portrait seen from the front, from the edge and from above (hook, resolve); triangle ABC with D on CB; triangle ALE (4 cm, 5 cm, 3 cm); triangle RUM (50°, 30°, 100°).
- Where students go wrong: picking a side that touches the largest angle instead of the one across from it; mixing up which angle a side is "opposite"; assuming a converse is true without proof; thinking the theorem says how much longer (it only orders them); forgetting the equal case (equal sides give equal angles); expecting the angle to be proportional to the side (the 5 cm side faces 90°, the 4 cm side 53°, not in proportion).
- Background for the teacher: the portrait of Edward VI was painted in 1546, attributed to William Scrots, and hangs in the National Portrait Gallery, London; it is an anamorphosis, meant to be viewed through a hole in a frame at the side. The theorem and its converse are Euclid's Elements I.18 and I.19; Euclid also proves I.19 indirectly. The construction of D needs CD < CB so that D lands between C and B; that is where BC > AC is used. Follow-up problem: in triangle TEA, TA > EA and ∡A > ∡E. Then ∡E > ∡T (opposite TA and EA), so ∡A > ∡T by the transitive property, and TE > TA (opposite ∠A and ∠E), so TE > EA.

---

### 3.4 `05-4-the-triangle-inequality-theorem` — "The Triangle Inequality Theorem"

**From the source (our words).**
- Opening scene: the frog-jumping contest held every spring in Angels Camp, California (Calaveras County), where hundreds of frogs compete to jump farthest. A frog jumps 4 feet and then 6 feet. Could it end up 8 feet from where it started? Yes (a figure shows how). Could it end up 12 feet away? No: going straight on it lands 10 feet away, and if it changes direction it lands less than 10 feet away. The reason is the Triangle Inequality Theorem.
- The Triangle Inequality Theorem: the sum of the lengths of any two sides of a triangle is greater than the length of the third side. Proof that AB + BC > AC: extend AB past B to D with BD = BC; draw CD; ∡1 = ∡2 (isosceles △BCD); ∡ACD = ∡3 + ∡1, so ∡ACD > ∡1, so ∡ACD > ∡2; in △ACD the longer side is opposite the larger angle, so AD > AC; AD = AB + BD, so AB + BD > AC and AB + BC > AC. The other two inequalities "can be proved in the same way".
- Problems used: try to construct △TED (7 cm, 4 cm, 4 cm), △KEN (8 cm, 2 cm, 5 cm), △ROY (RO = 3 cm, RY = 7 cm, OY = 4 cm) and say why not when it fails; is the sum of any two angles of a triangle greater than the third (no).
- Not used: the DAV figure (lost in the text copy), △JIM (5, 6, 3: a second "yes" adds nothing to TED), the angle problems about a lost figure, the fill-in indirect proof, the complete proofs; the puzzle of a village 3, 4 and 5 km from three towns goes in the guide with its names dropped.

**Colors.** gold the first jump (4 ft) and side AB; pink the second jump (6 ft), side BC and BD = BC; periwinkle ∡ACD; teal the distance d from the start and side AC; lavender ∡1 = ∡2 (equal base angles). White: ∠3, the sides of TED, ROY and KEN with their lengths, equal-length ticks, the straight-ahead guide line; grey: construction arcs, the compass trail, the KEN gap brace.

**Line art (figures.js).** The contest (side view): a wooden stage edge, a start mark, a frog outline mid-leap above a dotted landing arc, a tape measure along the ground with tick marks; the frog from above (a small outline that turns to face its jump direction); lily-pad dots marking S, J and F in the top view.

**World.**
- Top view `[-3, -1.5, 11, 7]`: start S (0, 0); the first jump ends at J (4, 0); the second jump, 6 ft long from J, at heading θ (degrees from straight ahead, counterclockwise), ends at F. θ = 40°: F (8.60, 3.86), d = 9.42 ft. θ = 75.52°: F (5.5, 5.81), d = 8.00 ft. θ = 0: F (10, 0), d = 10. θ = 180°: F (−2, 0), d = 2. The explore drags the tip of the second jump (`AN.fan` ray at J, length 6, range [0°, 180°], snap 1°).
- Proof `[-5, -1.2, 5, 7.6]`: A (−4, 0), C (4, 0), B (−1.2, 2.8), D (2.98, 6.98) on ray AB beyond B. AB = 3.96, BC = BD = 5.91, AC = 8, AD = 9.87; ∡3 = ∡ACB = 28.3°, ∡1 = ∡BCD = ∡2 = ∡BDC = 53.4°, ∡ACD = 81.7°. Before D exists the frame is `[-5, -1.2, 5, 3.6]`.
- Builds `[-4.8, -1.4, 4.8, 3.4]` (1 unit = 1 cm): TED: T (−3.5, 0), E (3.5, 0), D (0, 1.94); angles 29.0°, 29.0°, 122.1°. ROY: R (−3.5, 0), Y (3.5, 0); arcs RO = 3 and OY = 4 meet only at (−0.5, 0) on RY. KEN: K (−4, 0), E (4, 0); the 2 cm arc from K reaches (−2, 0), the 5 cm arc from E reaches (−1, 0): a 1 cm gap.
- RUM (for `angles`) as in the previous lesson: R (−3, 0), U (3, 0), M (−1.04, 2.33), frame `[-3.8, -0.9, 3.8, 3]`.

**Beats.**

**2. `frogs`** · scene · HOOK
- Screen: the stage edge and tape measure draw on; a frog outline crouches at the start mark, then leaps along a dotted arc and lands.
- Learn: "Every spring in Angels Camp, California, hundreds of frogs compete to see which can jump the farthest."
- Teach: "A frog-jumping contest."
- Q/A: What is the contest about? / Which frog jumps the farthest.

**3. `two-jumps`** · reveal
- Screen: the view tips to overhead (Top view World); S dots; the frog jumps 4 ft to J (gold segment, label "4 ft"), turns 40° to its left and jumps 6 ft to F (pink segment, label "6 ft"); a teal dashed line SF draws with the readout "d = 9.4 ft".
- Learn: "Seen from above: a frog jumps 4 ft, turns, and jumps 6 ft more. Here it lands 9.4 ft from where it started."
- Teach: "Jumps of 4 ft and 6 ft."
- Q/A: What is d? / The straight-line distance from the start S to where the frog lands, F.

**4. `eight`** · guess
- Screen: the readout greys to "d = ?"; option boxes.
- Learn: "With jumps of 4 ft and then 6 ft, could the frog land exactly 8 ft from its start? Tap Yes or No below."
- Teach: "Tap Yes or No below."
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right `yes`; wrong `no`.
- After: the second jump turns from 40° to 75.5°; d runs down to "d = 8.0 ft" and SF flashes.
  - right: "Yes. Turn the second jump a bit more, about 76° from straight ahead, and it lands exactly 8 ft from the start."
  - no: "It can. Turn the second jump a bit more, about 76° from straight ahead, and the frog lands exactly 8 ft from the start."
  - Teach after: "Yes: 8 ft away."
- Q/A: Can jumps of 4 ft and 6 ft end 8 ft from the start? / Yes.

**5. `twelve`** · guess
- Screen: option boxes.
- Learn: "Could it land 12 ft from its start, with the same two jumps? Tap Yes or No below."
- Teach: "Tap Yes or No below."
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right `no`; wrong `yes`.
- After: the second jump swings to straight ahead (θ = 0); a white guide line runs through S, J and F; "d = 10 ft" lights; a grey mark at 12 ft on the line stays out of reach.
  - right: "No. Even jumping straight on, it gets only 4 + 6 = 10 ft away. Any turn lands it closer than that."
  - yes: "No: straight on is the farthest, and that's 4 + 6 = 10 ft. Any turn lands it closer than 10 ft."
  - Teach after: "No: 10 ft at most."
- Q/A: Can the frog land 12 ft away? / No; at most 10 ft, by jumping straight on.

**6. `swing-jump`** · explore
- Screen: the second jump back at 75.5°; a white dot at its tip (`AN.fan` drag, range [0°, 180°]); d updates live; the guide line and the 12 ft mark stay; a counter "directions tried: n of 2" (straight on, straight back).
- Learn: "Swing the second jump around yourself. Try straight on, and straight back toward the start. When is d largest and smallest?"
- Teach: "Drag the white dot at the end of the 6 ft jump."
- Done: the heading has been within 1° of 0° and within 1° of 180°. Walkthrough: drag `[5.5, 5.809]` → `[10.5, 0]`, then `[10, 0]` → `[-2.5, 0.05]`.
- After: "Straight on, d = 10 ft; straight back, d = 2 ft. Every other direction lands somewhere in between." Teach after: "d goes from 2 ft to 10 ft."
- Q/A: What are the largest and smallest d? / 10 ft (straight on) and 2 ft (straight back).

**7. `range`** · reveal
- Screen: the jump settles at 40°; a teal band on the guide line from 2 ft to 10 ft marks the possible distances; the ends flash.
- Learn: "So d is never more than 10 ft and never less than 2 ft. Only the straight-on and straight-back jumps reach the ends."
- Teach: "d is between 2 ft and 10 ft."
- Q/A: Between which values does d lie? / Between 2 ft and 10 ft.

**8. `turned`** · reveal
- Screen: S, J and F flash; the two jumps and SF wash white as a triangle; "d < 4 + 6" writes.
- Learn: "Whenever the frog turns, S, J and F make a triangle. Its side SF is shorter than the two jump sides put together: d < 4 + 6."
- Teach: "A turn makes a triangle: d < 4 + 6."
- Q/A: Why is d < 10 whenever the frog turns? / S, J and F make a triangle, and the side SF is shorter than the other two sides together.

**9. `detour`** · reveal
- Screen: a white dot travels S → J → F along the jumps while a teal dot runs straight S → F; the teal one arrives first.
- Learn: "Going by J is a detour. A straight path between two points is always shorter than any path that bends on the way."
- Teach: "The straight path is shorter."
- Q/A: Why is SF shorter than SJ + JF? / SF is the straight path; going through J bends the path and makes it longer.

**10. `theorem`** · reveal
- Screen: the frog fades; a box writes: "The Triangle Inequality Theorem: The sum of the lengths of any two sides of a triangle is greater than the length of the third side."
- Learn: "This is the *Triangle Inequality Theorem*: in any triangle, any two sides together are longer than the third side."
- Teach: "The Triangle Inequality Theorem."
- Q/A: State the Triangle Inequality Theorem. / The sum of the lengths of any two sides of a triangle is greater than the length of the third side.

**11. `proof-figure`** · reveal
- Screen: △ABC draws on (Proof World, lower part); AB gold, BC pink, AC teal; "Prove: AB + BC > AC" writes beside it.
- Learn: "Prove it for one pair: in triangle ABC, AB + BC > AC. The idea: lay AB and BC end to end in a straight line, then compare."
- Teach: "Prove AB + BC > AC."
- Q/A: What do we prove first? / AB + BC > AC.

**12. `swing`** · reveal
- Screen: AB extends past B (dashed); `CH5.compass` at B with radius BC swings from C up onto the extension and marks D; BD turns pink with BC; one tick on each.
- Learn: "Extend AB past B. Swing BC around B onto that line: it lands at D, with BD = BC. The Ruler Postulate places D."
- Teach: "D on AB extended, with BD = BC."
- Q/A: How is D chosen? / On ray AB beyond B with BD = BC (Ruler Postulate).

**13. `straight-path`** · reveal
- Screen: the gold AB and pink BD flash end to end; "AD = AB + BD" writes, then BD becomes BC: "AD = AB + BC"; AD and AC flash side by side.
- Learn: "Now AB and BC lie end to end: AD = AB + BD = AB + BC, by the Betweenness of Points Theorem. So compare AD with AC."
- Teach: "AD = AB + BC: compare AD with AC."
- Q/A: Why does AD = AB + BC? / B is between A and D, so AD = AB + BD (Betweenness of Points Theorem), and BD = BC.

**14. `isosceles`** · reveal
- Screen: CD draws on; △BCD flashes; lavender arcs ∡1 (∠BCD) and ∡2 (∠BDC) with matching marks.
- Learn: "Join C to D. Triangle BCD has BD = BC, so it's isosceles: ∡1 = ∡2, by the Isosceles Triangle Theorem."
- Teach: "∡1 = ∡2."
- Q/A: Why is ∡1 = ∡2? / △BCD is isosceles (BD = BC), so its base angles are equal (Isosceles Triangle Theorem).

**15. `part`** · reveal
- Screen: the white arc ∡3 (∠ACB) and the periwinkle arc ∡ACD draw; "∡ACD = ∡3 + ∡1", then "∡ACD > ∡1".
- Learn: "At C, ray CB splits ∠ACD into ∠3 and ∠1: ∡ACD = ∡3 + ∡1. ∠3 is more than 0, so the whole is greater than its part: ∡ACD > ∡1."
- Teach: "∡ACD > ∡1."
- Q/A: Why is ∡ACD > ∡1? / ∡ACD = ∡3 + ∡1 (Betweenness of Rays Theorem) and ∡3 > 0.

**16. `swap`** · reveal
- Screen: "∡1 = ∡2" slides under; "∡ACD > ∡2" writes; △ACD outlines in white.
- Learn: "∡1 = ∡2, so by substitution ∡ACD > ∡2. Now look at the big triangle ACD: its angle at C beats its angle at D."
- Teach: "∡ACD > ∡2, in triangle ACD."
- Q/A: Which two angles of △ACD do we now compare? / ∡ACD > ∡2 (the angle at D).

**17. `which-side`** · guess
- Screen: △ACD with its arcs at C (periwinkle) and D (lavender); option boxes.
- Learn: "In triangle ACD, ∡ACD > ∡D. Which side must be longer? Tap one of the three choices below."
- Teach: "Tap one of the three choices below."
- Interaction: `W.options` ids `ad` ("AD, opposite ∠ACD"), `ac` ("AC, opposite ∠D"), `cant` ("Can't tell"). Right `ad`; wrong `ac`.
- After: AD and ∠ACD flash together; "AD > AC" writes in blue.
  - right: "Yes. The larger angle, ∠ACD, faces AD, and the Unequal Angles Theorem puts the longer side opposite the larger angle."
  - ac: "AC faces the smaller angle, ∠D. The Unequal Angles Theorem puts the longer side opposite the larger angle: AD > AC."
  - cant: "We can tell: ∡ACD > ∡D, and the Unequal Angles Theorem puts the longer side opposite the larger one: AD > AC."
  - Teach after: "Unequal Angles Theorem: AD > AC."
- Q/A: Why is AD > AC? / In △ACD, ∡ACD > ∡D, and the longer side is opposite the larger angle (Unequal Angles Theorem).

**18. `done`** · reveal
- Screen: "AD > AC" and "AD = AB + BC" stack; AB + BC takes AD's place: "AB + BC > AC" writes in blue; gold and pink flash end to end against the teal AC.
- Learn: "AD > AC, and AD = AB + BC. Substitute: AB + BC > AC. The two sides together beat the third."
- Teach: "Substitution: AB + BC > AC."
- Q/A: How does the proof end? / AD > AC and AD = AB + BC, so AB + BC > AC (substitution).

**19. `proof-table`** · reveal
- Screen: `W.proof` writes row by row (narrow: the figure fades first). Given: △ABC. Prove: AB + BC > AC.
  1. BD = BC | D chosen on AB extended by the Ruler Postulate
  2. ∡1 = ∡2 | Isosceles Triangle Theorem
  3. ∡ACD > ∡1 | Betweenness of Rays; whole greater than its part
  4. ∡ACD > ∡2 | Substitution (steps 2 and 3)
  5. AD > AC | Unequal Angles Theorem
  6. AD = AB + BD | Betweenness of Points Theorem
  7. AB + BC > AC | Substitution (steps 1, 5 and 6)
- Learn: "The proof, step by step: an isosceles triangle beside the given one, then the angles, then back to the sides."
- Teach: "The proof, step by step."
- Q/A: Give the steps and reasons. / As in the table.

**20. `confess`** · reveal · CONFESSION
- Screen: the table slides aside; "AC + CB > AB" and "BA + AC > BC" write in grey under "AB + BC > AC".
- Learn: "I have to confess: the theorem says any two sides, and we proved just one pair. Two more inequalities are still waiting."
- Teach: "Two more pairs to go."
- Q/A: Which inequalities did the proof not cover? / AC + CB > AB and BA + AC > BC.

**21. `other-two`** · reveal
- Screen: the triangle's corner letters swap round (B ↔ C, then A ↔ B) and the same construction redraws quickly each time; the grey lines turn white.
- Learn: "But the proof never used which corner was which. Rename the corners and the same steps prove the other two inequalities."
- Teach: "Rename the corners: same proof."
- Q/A: How are the other two inequalities proved? / The same way, with the corners renamed.

**22. `ted`** · reveal
- Screen: the proof clears; `CH5.build` for △TED: TE = 7 cm, arcs of 4 cm from T and 4 cm from E cross at D; the triangle draws with its lengths; "4 + 4 > 7" writes.
- Learn: "Now build triangles from three lengths. TED: 7 cm, 4 cm, 4 cm. The arcs cross, so it exists: 4 + 4 = 8, more than 7."
- Teach: "TED: 7 cm, 4 cm, 4 cm builds."
- Q/A: Can △TED be built? / Yes; the 4 cm arcs cross because 4 + 4 > 7.

**23. `roy`** · guess
- Screen: "△ROY: RO = 3 cm, OY = 4 cm, RY = 7 cm" writes; the base RY = 7 cm draws; option boxes.
- Learn: "ROY: RO = 3 cm, OY = 4 cm and RY = 7 cm. Can you build this triangle? Tap Yes or No below."
- Teach: "Tap Yes or No below."
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right `no`; wrong `yes`.
- After: `CH5.build` swings the 3 cm arc from R and the 4 cm arc from Y; they meet only at one point on RY, which flashes; O lies flat on the base.
  - right: "Right. The arcs meet only on the base: 3 + 4 = 7 exactly, so O lies flat on RY. There's no triangle."
  - yes: "Watch the arcs: they meet only on RY itself. 3 + 4 = 7 exactly, so O lies flat on the base: no triangle."
  - Teach after: "No: 3 + 4 is only equal to 7."
- Q/A: Can △ROY be built? / No; O would lie on RY, since 3 + 4 = 7.

**24. `roy-why`** · reveal
- Screen: "3 + 4 > 7?" writes; "3 + 4 = 7" replaces it, the "=" flashing.
- Learn: "The theorem needs the two sides to be greater than the third. Equal isn't enough: then the two short sides just lie along the long one."
- Teach: "Equal is not greater: no triangle."
- Q/A: Why does 3 + 4 = 7 fail the theorem? / The sum must be greater than the third side; equal makes the points lie on one line.

**25. `your-turn`** · guess · YOUR TURN
- Screen: "△KEN: KE = 8 cm, KN = 2 cm, EN = 5 cm" writes; option boxes (`markWrong: true`).
- Learn: "Your turn: KEN, with KE = 8 cm, KN = 2 cm and EN = 5 cm. Can this triangle be built? Tap your answer below."
- Teach: "Tap your answer below."
- Interaction: `W.options` ids `yes` ("Yes, since 8 + 2 > 5"), `no` ("No triangle"). Right `no`; wrong (tempting) `yes`.
- Tempting wrong answer: yes, from checking one pair, 8 + 2 > 5.
- After:
  - right: "Right. 2 + 5 = 7, less than 8: the two short sides can't reach across the long one. One failing pair is enough."
  - yes: "8 + 2 > 5 passes, but every pair must. 2 + 5 = 7 is less than 8, so the short sides can't reach: no triangle."
  - Teach after: "No: 2 + 5 < 8."
- Q/A: Can △KEN be built? Why not? / No: KN + EN = 7 < 8 = KE.

**26. `your-turn-why`** · reveal
- Screen: `CH5.build` for KEN: base KE = 8 cm; the 2 cm arc from K and the 5 cm arc from E fall short of each other; a grey brace marks the 1 cm gap; then "2 + 5 < 8" writes, and "check the two shortest sides" writes in grey.
- Learn: "Here are the arcs: they never meet, missing by 1 cm. A quick test: if the two shortest sides beat the longest, all three pairs pass."
- Teach: "Check the two shortest against the longest."
- Q/A: What is a quick test for three lengths? / Add the two shortest; the sum must be greater than the longest.

**27. `angles`** · guess
- Screen: the builds clear; "∡A + ∡B > ∡C ?" writes in grey; option boxes.
- Learn: "Does the same rule work for angles: are any two angles of a triangle together greater than the third? Tap Yes or No below."
- Teach: "Tap Yes or No below."
- Interaction: `W.options` ids `yes` ("Yes"), `no` ("No"). Right `no`; wrong `yes`.
- After: △RUM from the previous lesson draws on with 50°, 30° and 100°; "50° + 30° = 80° < 100°" writes in blue.
  - right: "Right. In triangle RUM, 50° + 30° = 80°, less than 100°. The theorem is about sides, not angles."
  - yes: "Not for angles. Triangle RUM has 50° + 30° = 80°, less than its 100° angle. The theorem is about sides only."
  - Teach after: "No: it's about sides only."
- Q/A: Are any two angles of a triangle together greater than the third? / No; in △RUM, 50° + 30° < 100°.

**28. `resolve`** · HOOK RESOLVED
- Screen: back to the frog's top view at 40°; the triangle SJF washes white; "d < 4 + 6 = 10" writes, then "4 + d > 6, so d > 2"; the teal band from 2 to 10 returns, with 8 inside it and 12 outside.
- Learn: "Back to the frog: d < 4 + 6, so 12 ft is impossible, and 8 ft fits. The theorem also gives 4 + d > 6: it never lands within 2 ft."
- Teach: "Back to the frog: 8 ft yes, 12 ft never."
- Q/A: Why can't the frog land 12 ft away, and how close can it land? / d < 4 + 6 = 10 by the theorem (or d = 10 if it doesn't turn); and 4 + d > 6, so d > 2 (d = 2 only straight back).

**29. `takeaway`** · TAKEAWAY
- Screen: numbered list: 1 "Triangle Inequality Theorem: any two sides of a triangle together are longer than the third." 2 "The straight path between two points is shorter than any bent one." 3 "Three lengths make a triangle only if the two shortest add to more than the longest." 4 "If they add to exactly the longest, the points lie on one line." 5 "The rule is about sides; it fails for angles."
- Learn: "Any two sides beat the third. To test three lengths, add the two shortest: more than the longest, and they make a triangle."
- Teach: "What to keep from this lesson."
- Q/A: When can three lengths be the sides of a triangle? / When the two shortest add to more than the longest.

**30. `teaser`** · TEASER
- Screen: two straight rails run from the bottom of the screen toward a horizon and seem to meet at a point there; a grey "?" at the meeting point.
- Learn: "Next: parallel lines never meet, yet from wherever you look they seem to. How can anyone prove two lines never meet?"
- Teach: "Next: Proving Lines Parallel."
- Q/A: Why is it hard to prove two lines never meet? / Lines go on forever, so we can't check every point; the next lesson uses angles (and the Exterior Angle Theorem) instead.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `eight` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="no"]')` |
| `twelve` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `swing-jump` (explore) | `drag([5.5, 5.809], [10.5, 0])`, then `drag([10, 0], [-2.5, 0.05])` | — |
| `which-side` | `clickSel('[data-opt="ad"]')` | `clickSel('[data-opt="ac"]')` |
| `roy` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `your-turn` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |
| `angles` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |

**Teacher's guide.**
- Big idea: any two sides of a triangle together are longer than the third; a straight path beats a bent one. So three lengths make a triangle exactly when the two shortest add to more than the longest, and equality means the points are collinear. Time: about 15–18 minutes in teaching mode.
- Concepts and how covered: *bounds on a two-leg trip* (`two-jumps`, `eight`, `twelve`, `swing-jump`, `range`); *the triangle inside the trip; straight beats bent* (`turned`, `detour`); *the theorem and its proof* (`theorem` through `proof-table`); *the other two pairs* (`confess`, `other-two`); *testing three lengths* (`ted`, `roy`, `roy-why`, `your-turn`, `your-turn-why`); *not for angles* (`angles`).
- Examples: the frog's jumps of 4 ft and 6 ft (hook, resolve); triangle ABC with D on AB extended; △TED (7, 4, 4 cm); △ROY (3, 4, 7 cm); △KEN (8, 2, 5 cm); △RUM's angles (50°, 30°, 100°).
- Where students go wrong: checking only one pair (8 + 2 > 5) instead of all three, or instead of the two shortest against the longest; treating "equal" as enough (3 + 4 = 7 lies flat); thinking the third side can be as long as the sum (only when the points are collinear); applying the rule to angles; forgetting the lower bound (the third side must also be longer than the difference of the other two: d > 6 − 4 = 2).
- Background for the teacher: the frog jump at Angels Camp grew out of Mark Twain's 1865 story "The Celebrated Jumping Frog of Calaveras County" and has been held since 1928. The proof here is Euclid's (Elements I.20); the Epicureans mocked it as obvious even to a donkey, which walks straight to its food, and the lesson's `detour` beat is that intuition. The two bounds together say |a − b| < c < a + b. Follow-up puzzle: a village is 3, 4 and 5 km from three towns; a driver goes round the three towns along the roads between them and claims 25 km in all. Impossible: each road between two towns is shorter than the two distances through the village (less than 3 + 4, 4 + 5 and 5 + 3), so the trip is shorter than 7 + 9 + 8 = 24 km (taking the roads as straight).

---

## 4. Shared widgets needed

One new file, `lessons/shared/src/ch5.js`, exposing one global, `window.CH5`. It holds only what at least two Chapter 5 lessons use: named triangles with live sides and labels, equal-length ticks, a compass swing that copies a length, and the three-sides construction. 05-1 needs nothing new.

| Part | 05-2 | 05-3 | 05-4 |
| --- | --- | --- | --- |
| `CH5.tri` (with `point`, `extend`, `mark`, `markAt`) | proof figure (M, P, N, Q, D, E), triangle ABC under the flying object (C live), the six exterior angles, △JUD | overhead triangle (E live, `'length'` labels), proof figure (D), △RUM | top view (F live from the fan, `'length'` labels in ft), proof figure (D on AB extended), △RUM |
| `CH5.seg` | lines of sight AC, BC (live) | EA, EB with live lengths | SF with live `d` in ft |
| `CH5.ticks` | CM = MB, AM = MP, AN = NB, CN = NQ | EA = EB, CA = CD, BC = AC (`equal-case`) | BD = BC |
| `CH5.compass` | — | CA swung onto CB (D) | BC swung onto AB extended (D) |
| `CH5.build` | — | △ALE (4, 5, 3 cm) | △TED, △ROY (flat), △KEN (none) |

Reused as they are: `E.*` mobs and animations, `W.options`, `W.sorter`, `W.choice`, `W.dragPoint`, `W.mark`, `W.measure`, `W.proof`, `NL.line`, `AN.arc`, `AN.fan` (and `fan.drag`), `AN.protractor`, `LG.highlight`, `KEY`, `G.*`. No new walkthrough helper: explores are driven with `h.drag`, guesses with `h.clickSel`, `h.dragSel` and `h.tapWorld`.

### 4.1 File, global and loading

- `lessons/shared/src/ch5.js`: one IIFE `(function (root) { const CH5 = {}; … root.CH5 = CH5; if (typeof module !== 'undefined' && module.exports) module.exports = CH5; })(typeof window !== 'undefined' ? window : globalThis)`, the same shape as `angles.js`. The pure helpers (§4.3) work in Node without `E`, `W`, `AN` or `NL`; the widgets (§4.4) touch those globals only when called.
- `build.mjs`: add `'src/ch5.js'` right after `'src/angles.js'` in both `SHARED_SCRIPTS` and `GUIDE_SCRIPTS`.
- Depends on `E` (Line, PathMob, Arc, Dot, Label, Create, Write, FadeIn, FadeOut, Succession, LaggedStart, AnimGroup, ShowPassingFlash, Indicate), `AN.arc`, `AN.polar`. Nothing from Chapter 4 files.
- File header: a "FINAL API" comment block listing every function below, as `angles.js` does. No mention of any book or author.

### 4.2 Contract (every part)

- World units, y up. Headings are degrees counterclockwise from +x. Sizes in px are CSS px × `scene.uiScale`.
- A *point* argument is `[x, y]` or a function returning `[x, y]`. Mobs built from function points re-read them every frame, as `AN.arc` does, so a figure follows a `W.dragPoint` or an `AN.fan` drag live (the lesson calls `ctx.poke()` from the driving widget's `on`, as now).
- Every method that animates returns an engine Anim whose `finish()` sets the final state exactly (no timers, no promises). Instant replay: while `ctx.rebuilding` (`scene.instant`), the engine calls `finish()` on each Anim, so a rebuilt beat looks the same as a played one.
- Colors: lines default to white `#FFFFFF`, construction to grey `#888888`; the lesson passes quantity colors. CH5 never uses yellow, blue, green or red by itself.
- CH5 has no guess or explore widgets: nothing has `draft`, `setDraft`, `lock` or events. Guesses use `W.options`, `W.sorter` or `W.choice`; explores use `W.dragPoint` or `fan.drag` with function points; readouts read `tri.length` / `tri.angle` in the driving widget's `on`.
- Every object returns `mobs` (an array, for `scene.remove` and `FadeOut`) and `region(pad)` → `[x0, y0, x1, y1]`, a world box for `ctx.frame` that includes label room.
- Labels are KaTeX (rendered by `E.Label`); names are upright capitals at `size` px.

### 4.3 Pure helpers (Node and browser; unit-tested)

- `CH5.kind(a, b, c, eps = 1e-9)` → `'triangle' | 'flat' | 'none'`: with L the largest of the three and S the sum of the other two, `'triangle'` when S − L > eps, `'flat'` when |S − L| ≤ eps, else `'none'`. Tests: (7, 4, 4) triangle; (5, 6, 3) triangle; (3, 4, 5) triangle; (4, 6, 8) triangle; (3, 7, 4) flat; (4, 6, 10) flat; (8, 2, 5) none; (4, 6, 12) none.
- `CH5.apex(P, Q, rP, rQ, side = 1)` → `{ kind, p }`: the point at distance rP from P and rQ from Q, on the left of P→Q for side 1 and the right for side −1. `kind` is `CH5.kind(|PQ|, rP, rQ)`; for `'flat'` p is the single meeting point on line PQ; for `'none'` p is `null`. Tests: A (−2.5, 0), E (2.5, 0), 4, 3 → triangle, (0.7, 2.4); T (−3.5, 0), E (3.5, 0), 4, 4 → (0, 1.9365), and side −1 → (0, −1.9365); R (−3.5, 0), Y (3.5, 0), 3, 4 → flat, (−0.5, 0); K (−4, 0), E (4, 0), 2, 5 → none, null.
- `CH5.gap(P, Q, rP, rQ)` → how far the two circles miss each other: |PQ| − rP − rQ when positive (they fall short along PQ); |rP − rQ| − |PQ| when positive (one circle inside the other); else 0. Tests: K (−4, 0), E (4, 0), 2, 5 → 1; (0, 0), (1, 0), 5, 1 → 3; the ALE numbers → 0.
- `CH5.opposite(names, x)` → for a triangle named by three letters: a vertex letter gives the side without it, letters in the name's order; a two-letter side, in either order, gives the vertex it misses. Throws on a letter or pair not in the name. Tests: ('RUM', 'M') → 'RU'; ('RUM', 'R') → 'UM'; ('RUM', 'U') → 'RM'; ('ALE', 'AE') → 'L'; ('ALE', 'EA') → 'L'; ('RUM', 'X') throws.
- `CH5.len(v, { dp = 1, unit = '' })` → a KaTeX string: v rounded to dp places, a trailing ".0" dropped, then `\text{ <unit>}` when a unit is given. Tests: (8) → `'8'`; (5.83) → `'5.8'`; (10, { unit: 'ft' }) → `'10\\text{ ft}'`; (9.42, { unit: 'ft' }) → `'9.4\\text{ ft}'`; (4.667, { unit: 'cm' }) → `'4.7\\text{ cm}'`; (1, { unit: 'cm' }) → `'1\\text{ cm}'`.

### 4.4 Widgets (browser)

**`CH5.ticks(scene, p, q, n = 1, opts)`** → equal-length marks across segment pq.
- opts `{ at: 0.5, len: 12, gap: 5, color: '#FFFFFF', width: 2, z: 14 }`: n strokes `len` px long, perpendicular to pq, `gap` px apart, centered at fraction `at` along pq.
- Returns `{ mobs, show() → Anim (Create, 0.4 s), hide() → Anim, set({ n, color }) (instant), region(pad = 0.2) }`. p and q may be functions.

**`CH5.seg(scene, p, q, opts)`** → a segment with an optional label.
- opts `{ id, color: '#FFFFFF', width: 2, dash (e.g. '6 5'), z: 10, ticks: 0 (draws CH5.ticks with that n), label: '' | KaTeX | 'length' | (len) => KaTeX, labelColor (= color), dp: 1, unit: '', side: 1 | -1 | 'auto', away (a point or function), labelGap: 12, size: 17 }`. `side` puts the label left (1) or right (−1) of p→q; `'auto'` puts it on the side away from `away` (a triangle passes its centroid).
- `'length'` re-reads the length every frame and shows `CH5.len(len, { dp, unit })`; a function label gets the live length.
- Returns `{ id, line, label, mobs, len() → world length now, mid() → midpoint now, show({ runTime: 0.8 }) → Anim (Create the line, then Write the label), hide() → Anim, flash() → Anim (ShowPassingFlash along the line in its color, with Indicate on the label), set({ color, width, dash, label, labelColor }) (instant), region(pad = 0.3) }`.

**`CH5.tri(scene, verts, opts)`** → a named triangle and the named points added to it.
- verts: three `{ id, p, name = id, dot = false }` (p a point or function).
- opts `{ color: '#FFFFFF', width: 2, size: 19, nameGap: 16, sides: { AB: segOpts, … } (per-side CH5.seg options, keys in either order; labels default to side 'auto' away from the centroid), z: 10 }`. Names sit `nameGap` px from their point, on the heading away from the centroid.
- Returns:
  - `mobs`; `p(id)` → the current `[x, y]` of any named point (vertex or added); `pt(id)` → the point as given (array or live function).
  - `seg(a, b)` → the CH5.seg for side ab (either order); `seg(a, b, opts)` creates (or restyles) a segment between any two named points (e.g. A and D) and returns it.
  - `length(a, b)` → world length now; `angle(v)` → the interior angle at vertex v, degrees; `angleAt(v, a, b)` → ∡avb for any named points, degrees.
  - `opposite(x)` → `CH5.opposite` on the three vertex ids (vertex → side id such as `'EA'`, side → vertex id).
  - `centroid()` → `[x, y]`.
  - `point(id, p, { name = id, nameDeg, dot: true, color })` → adds a named point (M, P, D, N, Q); `nameDeg` defaults to the heading away from the centroid. Returns `{ mobs, show() → Anim (dot, then name), hide() → Anim }`.
  - `extend(at, from, len, { id, name, dash: '6 5', color, nameDeg })` → the segment from `at` onward along ray from→at for `len` world units, with an optional named end point; returns its CH5.seg (and adds the point when named). Examples: 05-2 `extend('B', 'A', 4, { name: 'D' })` → D (5.5, 0); `extend('B', 'C', 3.5, { name: 'E' })` → E (3.68, −2.74); 05-4 `extend('B', 'A', 5.906, { name: 'D' })` → D (2.98, 6.98).
  - `mark(v, opts)` → `AN.arc` for the interior angle at vertex v (dir `'short'`); `markAt(v, a, b, opts)` → `AN.arc` for ∠avb from named points (live). opts pass through to `AN.arc` (`rpx`, `color`, `fill`, `label`, `right`, …).
  - `show({ lag: 0.25, runTime: 0.8 })` → Anim: sides draw on (LaggedStart of Create), then names Write. `hide()` → Anim fading everything the triangle made (sides, names, points, extensions, marks).
  - `region(pad = 0.6)` → a box around every named point and extension, with room for names.

**`CH5.compass(scene, center, r, opts)`** → a compass swing that copies a length onto a line.
- opts `{ from, to, dir: 'short' | 'ccw' | 'cw', trail: true, arm: true, armColor: '#FFFFFF', armWidth: 2, keepArm: true, mark: true, z: 9 }`. `from` and `to` are headings or points (the arm points at them); `trail` is a grey `#888888` dashed (1.5 px, '6 5') arc swept by the tip; `keepArm: false` fades the arm when the swing ends; `mark` puts a short grey cross-tick at the trail's end.
- Returns `{ mobs, tip() → the tip now, at(t) → the tip at fraction t of the sweep, swing({ runTime: 1.4 }) → Anim (the arm draws from center toward from, turns to to, the trail grows behind the tip), trailArc({ sweep: 30 }) → a static grey arc of ±sweep degrees around the end tip, hide() → Anim, armMob, trailMob, region(pad = 0.4) }`.
- Uses: 05-3 compass at C, r = CA, from A, to B (the tip ends at D (1.233, 1.568)); 05-4 compass at B, r = BC, from C, to the heading of ray AB (the tip ends at D (2.976, 6.976)).

**`CH5.build(scene, P, Q, rP, rQ, opts)`** → the straightedge-and-compass construction of a triangle from three lengths: base PQ, an arc of radius rP around P, an arc of radius rQ around Q, then the result.
- opts `{ names: { P, Q, X } (X names the apex), side: 1, unit: 'cm', labels: true (side lengths with the unit), sweep (degrees each side of the aim: 30 for a triangle, 60 otherwise), color: '#FFFFFF', arcColor: '#888888', size: 19, z: 10 }`. Arcs aim at the apex for a triangle and along the base toward the other end for flat and none.
- `kind = CH5.kind(|PQ|, rP, rQ)`.
- Returns `{ kind, apex (point or null), gap (CH5.gap, 0 unless none), base() → the base CH5.seg, arcs() → [arcP, arcQ], show() → Anim, finish() → Anim, tri (a CH5.tri when kind is 'triangle', else null), hide() → Anim, mobs, region(pad = 0.6) }`.
- `show()` = Succession(base draws with its length; arc around P; arc around Q; `finish()`). `finish()` by kind: triangle → the apex dot and name, then sides PX and QX with their lengths draw on; flat → the one meeting point on PQ flashes, then two bars of lengths rP and rQ lie end to end along the base, 4 px above it, exactly covering PQ; none → a grey brace over the stretch of base between the two arcs, labeled `CH5.len(gap, { unit })`.
- Uses: 05-3 ALE (A, E, 4, 3 → L at (0.7, 2.4)); 05-4 TED (T, E, 4, 4 → D at (0, 1.94)), ROY (R, Y, 3, 4 → flat at (−0.5, 0)), KEN (K, E, 2, 5 → none, gap 1 cm).

### 4.5 Tests

- `lessons/shared/test/ch5.test.mjs` (node:test): every pure helper with the values in §4.3.
- `lessons/shared/test/ch5-ui.test.mjs`, in the style of `angles-ui.test.mjs`, with a fixture directory `lessons/shared/test/fixture-ch5`: a `tri` with a function vertex driven by `W.dragPoint` (its `'length'` label changes after a drag); `extend` and `point` land where §4.4 says; the compass tip ends on D within 1e-6 for the 05-3 and 05-4 numbers; `build` gives triangle, flat and none for ALE, ROY and KEN, with the gap label reading 1 cm; for every Anim, calling `finish()` leaves the same DOM state as playing it to the end (instant replay).

---

## 5. Decisions

Every open question, decided; none waits for the owner.

- **D1 Scope.** Four lessons, one per lesson of the source's Chapter 5, in its order. The chapter's summary and review (its optical illusion, true/false list and facts problems) is not a lesson.
- **D2 Notation.** ∠ names an angle and ∡ its measure, as in Chapter 3 (the source writes ∠ for both). A length is two letters side by side (AB); a segment drawn as a thing is $\overline{AB}$; △ and ≅ as in Chapter 4. Degrees always carry °; constructions carry cm, the frog ft; the portrait and proof figures carry no unit.
- **D3 Theorem names.** "Exterior Angle Theorem" and "Triangle Inequality Theorem" are the source's names. The source leaves the two theorems of 05-3 unnamed (numbered only); we call them the **Unequal Sides Theorem** (unequal sides → the larger angle is opposite the longer side) and the **Unequal Angles Theorem** (its converse), and use those names the same way in 05-3, 05-4 and the guides. Earlier results keep the names the built lessons use: Ruler Postulate, Midpoint Postulate, Midpoint Theorem, Betweenness of Points Theorem, Betweenness of Rays Theorem, Linear Pair Theorem, Vertical Angle Theorem, and from Chapter 4 the Isosceles Triangle Theorem and SAS.
- **D4 Property names.** As the source: three possibilities, transitive, substitution, addition (two forms), subtraction, multiplication, division, and "whole greater than its part" (written without quotation marks on screen).
- **D5 05-1 colors by letter.** A property of inequality is about any numbers, so a letter keeps its color from picture to picture (a gold, b pink, c periwinkle, d lavender), even where the bars have different heights. The facts about T, R, A, C, K stay white.
- **D6 Equal measures share a color** (the Chapter 3 rule): lavender for equal base angles (05-3, 05-4, and ∠A = ∠B in the centered portrait); teal for ∠C and its copy ∠CBP in 05-2. Pink always marks the exterior angle in 05-2.
- **D7 Proof tables at most 7 rows.** The source's tables run to 9–12 rows; steps that only draw a line ("two points determine a line") and the "Given" row move into the Given line, the midpoint steps merge, and in 05-4 the betweenness and whole-part steps share a row. Every reason is reworded, at most 60 characters, and names a postulate, theorem or property the course has already stated.
- **D8 Angle numbers in 05-2.** The proof writes ∠CBP and ∠PBD where the source numbers them, because ∠1 and ∠2 already name the watchers' angles in the hook. 05-3 and 05-4 keep ∠1, ∠2, ∠3 as the source numbers them; no clash there.
- **D9 Confessions.** 05-1: the pictures only suggest the transitive property, so it is agreed as a postulate. 05-2: only half of the theorem was proved. 05-3: the converse was called a theorem before it was proved. 05-4: only one of the three inequalities was proved. Each takes back something the lesson said or skipped.
- **D10 One held guess.** Only 05-2 `always` is held to the end: its answer needs the theorem. Every other guess is revealed at once.
- **D11 Line art.** The bartender cartoon, the flying object, the portrait and the frog contest are redrawn from what the text says, as stroke-only line art; nothing is traced. The portrait is a stylized stretched face, not a copy of the painting.
- **D12 Real names.** On screen: King Edward VI (the scene is his portrait) and Angels Camp, California (the scene's place). Only in the guide's background: the portrait's painter, Mark Twain, Euclid, Proclus. The source's fictional place and character names in the village puzzle are dropped ("a village", "three towns").
- **D13 Lost figures are not rebuilt.** 05-1: the figures judged by appearance, the facts figure (its four facts are used as text, with no drawing), the T-A-H-P-Y angle facts. 05-2: the naming-problem figures and the quadrilateral figure. 05-3: the marked-angle figures and the accordion. 05-4: the DAV figure and the angle problems on a lost figure. Nothing is invented in their place.
- **D14 Chosen numbers** (not in the source, picked to draw well and to give whole-degree or one-decimal readouts): the flying object's height 5 and the watchers 6 apart, its stops x = 6, 1, −5; the bar customers' heights; the three-men heights; bar and block sizes; the fan headings 10°, 60°, 125°; the eye at (0, −4) and (2.4, −2.2); the frog's first turn 40° (and the 75.5° turn that gives 8 ft); all proof coordinates (listed under each *World*). The examples themselves (4 and 6 ft, 8 and 12 ft, 7 = −4 + 11, 12 = 3 + 9, x > 4, JUD, ALE, RUM, TED, ROY, KEN) are the source's.
- **D15 Why c > 0.** 05-1 `why-positive` multiplies 5 > 4 by −1: the smallest case that shows the flip on a number line. The source states the condition without an example.
- **D16 No proofs beyond the source's.** 05-1 proves nothing (its rules are postulates; the whole-part derivation is in the guide). 05-2 proves one half and sketches the other "the same way". 05-3 proves the Unequal Sides Theorem and proves its converse indirectly, following the source's own guided problem. 05-4 proves one inequality and shows renaming gives the other two.
- **D17 Readings of the theorem, not new theorems.** 05-4's lower bound (4 + d > 6, so d > 2) and the "add the two shortest" test are the Triangle Inequality Theorem applied to the other pairs; the lesson says so and calls them nothing new.
- **D18 Construction problems.** 05-4 uses TED (yes), ROY (flat) and KEN (no, as the your-turn); JIM (5, 6, 3) is dropped as a second yes. 05-3 uses ALE as a construction.
- **D19 Angle tapping stays in 05-3.** `ale-largest` is the only beat in the chapter where the learner taps an angle, so 05-3 builds its own items (AN.arc marks plus invisible wedges; the tap points are in its *World*) and CH5 has no angle-picker.
- **D20 Explore colors in 05-3 `drag-eye`.** Colors stay with their segments while the eye moves (EA gold, EB periwinkle, ∠A pink, ∠B teal); blue frames in the readout mark the longer side and the larger angle, so the pattern shows without recoloring.
- **D21 SAS spelling.** "SAS" (the source writes S.A.S.). If the built Chapter 4 lessons spell it differently, follow Chapter 4.
- **D22 05-2 quadrilaterals left out.** The source's quadrilateral problems show an exterior angle that need not beat a remote one; inside this lesson that muddies the theorem, so it appears only as a mistake to watch for in the guide.
- **D23 Teasers.** Each previews the next lesson's opening scene and names that lesson only in its teach line. 05-4's teaser previews the first lesson of Chapter 6 (lines that seem to meet in the distance).
- **D24 Quotes.** `lessons/shared/quotes.json` needs the four folder names as keys before the build; choosing the quotes is out of scope for this plan.
- **D25 Shared file independence.** `ch5.js` depends on no Chapter 4 shared file. If Chapter 4 ships its own triangle helper first, CH5 still ships as specified; merging the two is a later cleanup.
- **D26 No generic placeholders.** Every scene and example comes from the source lesson; none of the four lessons needs a made-up stand-in.
- **D27 Out of scope.** The symbols ≥, ≤ and ≠ are not introduced (the source doesn't use them here). Euclid's and Proclus's arguments, the nine-bricks puzzle, the 05-3 TEA problem and the village puzzle are guide material only.
