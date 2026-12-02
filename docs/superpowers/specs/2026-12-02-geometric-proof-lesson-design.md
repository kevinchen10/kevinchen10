# Geometric proof and axiomatic reasoning: interactive lesson design

Date: 2026-12-02. Each decision is marked **owner** (the owner decided it) or **call** (Claude decided it; the owner can change it).

## 1. Intent

One interactive HTML page that teaches high school students what a geometric proof is and why every proof has to start from axioms. It is in the style of a 3Blue1Brown video: the learner builds a visual feel for each idea before seeing its name or formula. **(owner)**

The lesson is built around one theorem: two sides of a triangle are together longer than the third (Euclid, Elements I.20). The everyday hook is the shortcut people wear across a lawn where a paved path turns a corner. **(owner: "shortcut")**

The page plays like one video. It is not a set of chapters. **(owner)**

### What the learner should leave with

1. A proof is a chain. Each step leans on a fact that came before it.
2. The chain has to stop. If you keep asking "why?", you either go on forever, go in a circle, or stop at a short list of facts everyone agrees to accept. Mathematics chooses to stop, on purpose, and writes the list down. Those facts are axioms.
3. A theorem is only as true as its axioms. In a city where you can only walk along a street grid, one axiom (SAS) is false, and the shortcut is no longer shorter.

## 2. Goals, non-goals, anti-goals

| Type | Item |
| --- | --- |
| Goal | Every reveal comes after a learner action (a drag, a tap or a choice). The learner's guess stays on screen next to the truth. **(owner)** |
| Goal | The visual idea comes first. The formal name or formula appears only after the learner has seen why it must be true. **(owner)** |
| Goal | One planned "I have to confess" moment, where a case breaks the simple rule and the rule is refined. **(owner)** |
| Goal | It ends with a "your turn" problem whose tempting wrong answer gets its own explanation, then a teaser for the next topic. **(owner)** |
| Goal | It works at phone width (360 px and up, portrait) and on desktop, with touch, mouse and keyboard. **(owner: phone and desktop; call: 360 px minimum, keyboard)** |
| Goal | Every historical or mathematical claim on the page is checked against a source before release. **(call)** |
| Non-goal | For now, full WCAG 2.1 AA (a spoken description of the stage at every beat, typed entry for every estimate, spoken guess-versus-truth at reveals). The page is opened on a regular Windows laptop for now, not handed out to a school. **(owner: audience; call: what is deferred)** The basics stay in: captions are real text in a live region, every drag works with the arrow keys, and reduced motion is honored. Nothing in the step model should rule the full level out later. |
| Non-goal | Sound or voiceover. Captions carry the narration. **(call)** |
| Non-goal | Accounts, scores sent to a server, or a link to the grading app in this repo. **(call)** |
| Non-goal | A full proof of every step. The lesson animates the main proof and the isosceles step. The other steps show in the "why" tree (section 7, beat 14) and are not animated. **(call)** |
| Non-goal | Two-column (statement / reason) proofs, all of Euclid's postulates explained one by one, or congruence rules other than SAS. **(call)** |
| Anti-goal | Chapter-like structure: cards, section headings, numbered parts, or a "chapter 2 of 5" progress bar. **(owner)** |
| Anti-goal | A formal statement shown before the learner has seen why it is true. **(owner)** |
| Anti-goal | Colors used outside their roles (section 5): green or red for anything but right/wrong, yellow for anything but the learner's guesses, or a quantity that changes color. **(owner)** |
| Anti-goal | Textbook default examples. Avoided on purpose: the triangle angle sum proved with a parallel line, Pythagoras by rearranging squares, isosceles base angles proved with an angle bisector, Euclid's postulates listed on a slide, and hooks such as manhole covers, honeycombs or TV diagonals. **(owner preference; call on the list)** |
| Anti-goal | A catchy title. The page title is the topic name only. **(owner)** |

## 3. Constraints

- Background is `#000`. **(owner)** The QuantL playground uses `#0e0e0e`; this page follows the owner's `#000`.
- Animation looks like Manim: quintic "smooth" easing, strokes that draw on, staggered (LaggedStart) reveals. **(owner)**
- Math is set with KaTeX. **(owner)**
- The page is one fully self-contained HTML file with no build step and no network requests. KaTeX's JavaScript, CSS and the fonts the lesson uses are inlined (fonts as base64 `woff2`) from a pinned KaTeX release. It works offline and behind school network filters that block CDNs. **(call)**
- Main device for now: a regular Windows laptop. **(owner)** That means Chrome or Edge, typically 1366×768 or 1920×1080 at 125% to 150% display scaling, with a trackpad or mouse and sometimes a touchscreen. Windows shows classic scrollbars that take up width, so layout must not use `100vw`. Phone width (360 px and up) is still supported. **(call: browsers and sizes)**
- Page title: "Geometric Proof and Axiomatic Reasoning". **(owner: topic name only)**
- Reference for the animation feel: the QuantL animation playground (the owner's upload). Its engine is minified into its bundle, so this page has its own small engine that behaves the same way (section 6). **(call)**

## 4. Approaches

### 4.1 Which theorem and hook

| Approach | Trade-off | Decision |
| --- | --- | --- |
| A. The shortcut across a lawn, Euclid I.20, the Epicurean "even a donkey knows it" jibe, and a confess moment in a street-grid city where SAS fails | It is a "why?" question about something everyone already knows, which fits the 3Blue1Brown calculus opener the owner pointed to. Axioms are central from the first minute. The confess moment shows a theorem breaking when an axiom breaks. | **Picked (owner)** |
| B. The group photo: where else can you stand so a row of friends exactly fills the frame? (an arc of a circle; inscribed angle theorem) | Strong surprise, and its confess moment is a real gap in a proof (a missed case). But it asks "where", not "why", and axioms only arrive in the second half. | Not picked |
| C. The mirror that only has to be half your height | The strongest "guess first" moment, but the confess moment is not a gap in a proof. | Not picked |
| D. The wobbly four-legged table and the steady three-legged stool | The answer is an axiom itself, but there is little proof to build. | Not picked |

### 4.2 How the page plays

| Approach | Trade-off | Decision |
| --- | --- | --- |
| 1. One stage that never clears, moved forward one step at a time. Animations play by themselves within a step. A button moves to the next step, and it stays locked on guess steps until the learner commits. | Most like a video, and it enforces "ask before telling". Each step must be able to rebuild its starting picture so that Back and Replay work. | **Picked (owner)** |
| 2. Scroll-driven | On a phone, dragging fights with scrolling, and scrolling cannot force a guess before a reveal. | Not picked |
| 3. One autoplaying timeline that pauses at questions | Forces one reading speed on everyone, with no voice to set the pace. Option 1 already autoplays within a step. | Not picked |

### 4.3 Opening structure

The opening follows the 3Blue1Brown calculus opener: a concrete "why?" about something the learner already knows, a promise that they could have found the answer themselves, then a short preview of the bigger ideas it leads to. The second beat borrows the linear algebra opener's "what even is this?" framing, here as "what even is a proof?", seen from three viewpoints. **(owner: reference; call: how it is applied)**

## 5. Visual language

### 5.1 Color roles **(owner: roles; call: values, taken from QuantL)**

| Role | Color | Used for |
| --- | --- | --- |
| Background | `#000000` | Page and stage |
| Text | `#FFFFFF` | Captions and labels |
| Scaffold | `#888888` (lines), `#333333` (grass ticks, street grid) | Construction lines, extensions, swing traces, outlines of the steps in the "why" tree |
| The learner's guess | `#FFFF00` yellow | Only markers, ticks, arcs and outlines the learner places or picks |
| Truth | `#58C4DD` blue | Only the revealed answer shown next to a guess |
| Right | `#83C167` green | Only a correct mark (✓) |
| Wrong | `#FC6255` red | Only a wrong mark (✗) |

### 5.2 One color per key quantity, kept for the whole lesson **(owner: rule; call: assignment)**

| Quantity | Symbol | Color |
| --- | --- | --- |
| First leg of the paved path, A to C | `a` | teal `#5CD0B3` |
| Second leg of the paved path, C to B, and its swung copy C to D | `b` | gold `#F0AC5F` |
| The shortcut, A to B | `c` | pink `#EE8FC6` |
| The two equal base angles of the swung triangle | `x` | periwinkle `#8C93F5` |
| The extra angle at B between the shortcut and the second leg | `y` | purple `#C08CE8` |

Geometry keeps its quantity color. A guess and its truth are always markers (dots, ticks, arcs, outlines, numbers) drawn on top in yellow and blue. In KaTeX, each symbol is colored the same way as its quantity, for example `\textcolor{#5CD0B3}{a} + \textcolor{#F0AC5F}{b} > \textcolor{#EE8FC6}{c}`.

### 5.3 Type and layout **(call)**

- All text uses KaTeX_Main (with "CMU Serif", "Latin Modern Roman", Georgia, serif as fallbacks), as QuantL does. Captions are sentence case.
- The page has three parts, top to bottom. First, a thin top bar showing only the title. Second, the stage: an SVG that fills the remaining height. Third, a caption line and a dock with Back (ghost button) and Continue (primary button).
- The caption sits in a fixed area under the stage, holds at most about 3 lines on a phone, and is announced politely to screen readers (`aria-live="polite"`).
- There are no headings inside the lesson, no cards and no chapter markers.
- No horizontal scrolling at any width. Touch targets are at least 44 px. Text on the stage is at least 13 px on a phone.

## 6. Animation engine **(call)**

A small hand-written engine with Manim's meaning, matching the QuantL playground's behavior:

- **Easing**: `smooth(t) = 10t³ − 15t⁴ + 6t⁵` is the default for every animation. `doubleSmooth` is used for fills, `linear` for walkers, and `thereAndBack` for emphasis pulses.
- **Animation** has `runTime`, `rateFunc` and `lagRatio`. **AnimationGroup** runs children with a lag ratio. **LaggedStart** is a group with lag ratio 0.1, **Succession** is a group with lag ratio 1, and there is a **Wait**.
- **Create** draws a stroke on using its dash offset (the path length is measured), then fills with `doubleSmooth` if the shape has a fill. **Uncreate** reverses it.
- **Write** for KaTeX: a staggered reveal of the rendered glyphs (opacity plus a slight rise), with the lag ratio scaled by glyph count as in QuantL: `min(4/(n+1), 0.2)`.
- **FadeIn/FadeOut** with an optional shift. **Transform** moves points and polylines between shapes with the same structure. **Rotate** turns a shape about a point (used for the swing). **ShowPassingFlash** sends a short bright piece along a path. **Indicate** is a scale pulse.
- **ValueTracker plus updaters**: live numbers and shapes that follow a value during drags and animations.
- **Camera**: a world-to-screen frame (center and width) that can be animated with `smooth`. Each step names the region it is about, and the camera fits that region to the current stage size. This makes one world layout work in both phone portrait and desktop landscape.
- **Labels**: KaTeX labels live in an HTML layer over the SVG. Each frame they are placed at their world points, and they stay a constant pixel size so they stay readable on a phone.
- **Playback control**: `play()` returns a promise. An instant mode finishes every animation at once, so any step's end state can be reached at once. That instant end state is what Back and Replay start from.

## 7. The lesson, step by step

World units are meters. The lawn is a 40 m by 30 m rectangle. **A** = (0, 0) is the bottom-left corner, **C** = (40, 0) the bottom-right corner, and **B** = (40, 30) the top-right corner. The paved path runs A → C → B (a = 40, b = 30). The shortcut runs A → B (c = 50). **(call)**

Each step lists: what is on screen when it starts (carried over from the last step), what the learner does, what animates, and a draft of the key caption lines (the builder polishes the wording). "Locked" means Continue stays disabled until the learner acts.

**1. The lawn (hook).** The stage is empty. Grass ticks fade in with LaggedStart in scaffold grey (the lawn is not green, because green means "right"). The paved path draws on, teal A→C and then gold C→B. Small white walker dots move along the L. Then walkers cut across the diagonal, and a pink worn line builds up where they cross.
Caption: "Almost every lawn with a corner has one of these: a bare line worn across the grass where people stopped walking the long way round."

**2. How much shorter? (guess)** *Locked.* "Lay a rope as long as the shortcut along the paved path. Where would it run out? Drag the yellow marker." The learner drags a yellow marker along A→C→B. Reveal: a pink rope of length 50 slides along the L, bending at the corner, and ends 10 m up the gold leg. A blue marker sits there. A readout shows the guess next to the truth, for example "you: 62 m along · truth: 50 m".

**3. Why? (the donkey)** The rope fades. Caption sequence: "You knew it would be shorter. But why must it be: on every lawn, for every corner?" → "'Because a straight line is the shortest path.' Fine. Why is *that* true?" → "When Euclid proved this, about 2,300 years ago, the Epicurean philosophers laughed at him: even a donkey knows it. Put its food at one corner of a triangle and the donkey walks straight along one side to it, never along the other two." A line-art donkey glyph and a food pile draw on, and the donkey walks straight, not round the corner. The source is shown small under the quote: "as reported by Proclus, 5th century AD". The caption says "food" because translations differ: fodder (Heath), straw (Morrow), grass (Taylor).

**4. Three ways of knowing (explore).** Three small line-art glyphs appear with LaggedStart: *instinct* (the donkey), *measurement* (a surveyor's tape), *proof* (linked steps). Then: "A surveyor would measure. Try it: drag the corner anywhere." The corner C becomes a white draggable handle (not yellow: this is exploring, not guessing). The legs follow it. Bars show `a + b` (teal stacked on gold) against `c` (pink), with live numbers. A counter shows "corners tried: n · bent path shorter: 0". *Locked* until the learner has tried at least 4 clearly different corners. If the learner drops C on the line AB, the caption notes the tie: "Right on the line, they tie. Anywhere else, the bent path loses."

**5. Measuring is not proving (promise and preview).** C slides back to (40, 0). "Every corner you tried lost. But you tried a few, not every one. A mathematician wants a reason that covers all of them at once." → "Euclid's answer is one move, and you could have found it yourself. It leads to three ideas much bigger than lawns: what a proof actually is, why every proof has to start from something unproved, and what happens when one of those starting points is false." The three ideas appear as three short lines with LaggedStart, then fade.

**6. The swing (guess).** A grey dashed extension of line AC draws on past C. *Locked.* "Here's the move. Swing the gold leg around the corner like a gate until it lines up with the teal leg. Before it swings, tap where its end will land." The learner places a yellow tick on the extension. Reveal: the gold segment rotates 90° about C while its end traces a grey arc, and it lands at **D** = (70, 0). A blue tick appears at D, with the readout "you: … m past the corner · truth: 30 m, the gold leg's own length". Label: `AD = a + b`, with a and b in their colors.
Caption: "The whole paved path is now one straight line, A to D, and it's exactly as long as before."

**7. A new question.** The segment BD draws on in white, and triangle ABD is lit softly. "So 'is a + b longer than c?' has become: in triangle ABD, is side AD longer than side AB?" → "Your eyes say yes. Eyes are what we're trying to get past. We need a reason."

**8. Angles and sides (guess, then the name).** The camera pans to clear space beside the figure. First, a hinge: two fixed white arms that the learner can open and close. The side across from the hinge grows and shrinks, with live numbers. Then *locked*: a new triangle shows only its three angle arcs with degrees, and its sides are dashed so their lengths can't be read. "Which side is longest? Tap it." The learner's pick is outlined yellow, the true longest side is outlined blue, with ✓ or ✗. Then the name, after the evidence: "In every triangle, **the bigger angle faces the bigger side**." The side panel fades, and the camera returns to ABD.

**9. Two gold sides (guess).** Triangle CBD is lit. Both of its equal sides are gold, because CD is the swung copy of CB. The angle at B shows a periwinkle arc and 45°. *Locked.* "Two gold sides, equal in length. The angle at B is 45°. Drag the yellow arc to the size you think the angle at D is." Reveal: a blue arc of 45° next to the yellow one, with ✓ if within 3°, otherwise ✗.

**10. Why the angles match: the flip.** "Here's why they must match. Pick the triangle up and flip it over." The triangle lifts (a slight scale up), flips about its axis of symmetry (an x-scale animation from 1 to −1 with `smooth`), and settles exactly onto its own outline. B and D trade places, so the angle at B lands on the angle at D. Then: "The flipped triangle has the same two sides and the same angle between them. Two sides and the angle between them fix a triangle, so it is the same triangle, and its angles at B and D are equal." Only now does the name appear: **SAS** (side-angle-side), in KaTeX. Then: "Euclid justified SAS by picking one triangle up and laying it on the other. Later mathematicians objected: 'it doesn't stretch when you move it' is itself an assumption. So now we state it openly as an assumption." (This proof of the isosceles fact is Pappus's, chosen over the textbook angle-bisector proof.)

**11. Finish the proof.** At B, the angle ABD splits into the periwinkle part `x` and the purple part `y`. At D the angle is just `x`. Each is drawn on in turn. "The angle at B is x plus a bit more. The angle at D is only x. A whole is bigger than its part, so B's angle is bigger." → "Bigger angle faces bigger side, so AD is longer than AB." The result writes on: `a + b > c`, with symbols in their colors. Then the name: "the triangle inequality, Euclid's Elements, Book I, Proposition 20".

**12. What it leaned on.** Four short chips draw on with LaggedStart, each linked by a thin line to the part of the figure it explains:
① the swing keeps the length
② the two angles at the swung end are equal
③ a whole angle is bigger than its part
④ bigger angle faces bigger side
Caption: "Every step leaned on something that came before it. That's all a proof is: a chain where each link hangs on an earlier one."

**13. Keep asking why (guess).** *Locked.* "But each of those facts needs its own reason, and each reason needs another. Keep asking why. What happens?" Three choices: *it goes on forever*, *it comes back round to where it started*, *it stops somewhere*. The learner's choice is outlined yellow. Reveal: blue on "it stops", with a one-line explanation under each option. Forever: "Then nothing is ever finished being proved." Back round: "That's circular: 'straight is shortest because straight is shortest.'" Stops: "Mathematics chooses to stop, on purpose, at a short list of starting facts it writes down openly and agrees to accept." ✓ or ✗ on the learner's choice.

**14. The tree of whys.** The four chips move up, and the dependency tree grows downward with LaggedStart Create on its edges, ending in a bottom row of starting facts. Only then the word: **axioms**. The learner can tap any fact to light (ShowPassingFlash) every path from it down to the axioms. The tree, simplified (the builder checks every edge against D. E. Joyce's online Elements, which lists what each proposition uses):
- I.20, the shortcut is shorter: from ① (I.3, cut off a length), ② (I.5), ③ (Common Notion 5), ④ (I.19), Postulate 1 (join two points) and Postulate 2 (extend a line). Verified against Joyce's page for I.20.
- ④ I.19: from I.18 (bigger side faces bigger angle) and ② I.5
- I.18: from ② I.5 and I.16 (an outside angle beats either far inside angle)
- I.16: from SAS (I.4), vertical angles (I.15), Postulates 1 and 2
- ② I.5: from SAS (I.4)
- ① I.3: from Postulate 3 (a circle with any center and radius)
- Bottom row (axioms): Postulate 1 (one straight line through two points), Postulate 2 (a line can be extended), Postulate 3 (circles), Postulate 4 (right angles are equal; reached through I.15), SAS, and "the whole is greater than the part". One more box sits dimly at the end of the row with no lines into it: Postulate 5 (the parallel postulate). The caption does not mention it yet.
Caption, after the tree: "Archimedes simply assumed that a straight line is the shortest path. Euclid proved it from other assumptions. Neither is cheating: you may choose your starting facts. You just have to say what they are, and never sneak in another."

**15. The street grid (guess).** The grass ticks fade out, and a street grid draws on with LaggedStart in scaffold grey, one block every 10 m, so the lawn becomes 4 by 3 blocks. A, C and B now sit on street corners. "Now a city where you can only walk along streets. Is the shortcut still shorter?" *Locked:* the same rope marker as step 2. The learner drags a yellow marker along A→C→B to where a rope "as long as the shortest street route from A to B" would run out. Reveal: several staircase routes from A to B draw on with LaggedStart, each counting "7 blocks". The blue marker lands exactly at B.

**16. I have to confess (guess).** "I have to confess something. I promised you a proof that the shortcut is always shorter. Here it isn't: it ties. And the proof had no mistakes in it. So one of the four facts it leaned on must be false here. Which one?" *Locked:* the learner taps one of the four chips (yellow outline). Reveal: each fact is checked live on the grid in turn, with ✓ or ✗:
① ✓ The swing keeps the length. On the grid, everything 3 blocks from C forms a diamond, not a circle. The swing travels along the diamond and lands at D, 3 blocks away.
② ✓ 45° and 45°.
③ ✓ 98° is bigger than 45°.
④ ✗ The 98° angle and the 45° angle face sides of equal length, 7 blocks each.
The blue outline goes on ④, next to the learner's yellow.

**17. Why ④ broke, and the refined rule.** "Ask why one more time. Fact ④ was proved from the isosceles fact, and that came from SAS: shapes can be moved and turned without stretching. ② happened to pass for our triangle because it sits square to the streets. Tilt an isosceles triangle on the grid and its base angles stop matching, and ④'s proof uses a tilted one. On the grid, turning stretches." (The caption must say this so a sharp student isn't left asking why ② passed.) The pink AB turns about A down onto the street, and its block-length readout runs from 7.00 down to 5.00 as it turns. "SAS is false here, so everything built on it is in question." The refined rule writes on in KaTeX: a bent path is never shorter, `a + b ≥ c`. It is strictly longer, `a + b > c`, when the corner is off the straight line *and* shapes can turn without stretching. The tie the learner found in step 4 (the corner on the line) is called back here.

**18. Back to the lawn (resolve the hook).** The grid fades, and the grass and walkers return. "So why is there a bare line across the grass? On open ground, shapes turn without stretching, so SAS holds, so Euclid's swing works, so every bent path is longer. Each person cutting the corner is acting out Proposition 20 with their feet." → "The donkey knew the shortcut is shorter. It didn't know what that rests on, or that there are places where it isn't true."

**19. Your turn (Heron's river).** New scene beside the lawn, with the camera panning: a straight riverbank, a house 20 m from the bank and a barn 40 m from it, their nearest bank points 90 m apart. "Walk from the house to the river, fill a bucket, then carry it to the barn. Where on the bank should you touch to make the walk as short as possible?" *Locked:* the learner drags a yellow point along the bank and locks it in. An optional "Hint" link offers: "What would the barn look like in the river, as a reflection?" Reveal: the barn reflects across the bank (dashed), the straight line from the house to the reflected barn draws on, and it crosses the bank at the blue point, 30 m from the house's nearest bank point. It is ✓ if within 4 m. The learner's path and the best path show their lengths. The explanation: a reflection keeps lengths (SAS again), so any touch point gives a path as long as a bent path to the reflected barn, and the shortcut is shorter.
**Tempting wrong answer, always shown:** "Most people pick halfway, 45 m along. Halfway is only right when the house and barn are equally far from the river. Here the barn is twice as far away, so the best point splits the distance 1 to 2, not 1 to 1." If the learner picked within 4 m of halfway, this is addressed to them ("you picked halfway…"). Note: this is Heron's problem, a known classic, kept on purpose because it is exactly where this proof pays off. **(owner was told; call)**

**20. Teaser.** The camera returns to the tree of whys, and the dim Postulate 5 box lights up. "One more thing. Euclid wrote five postulates. The fifth, about parallel lines, never came up: the shortcut doesn't need it. For about 2,000 years, people tried to prove it from the other four. Next: why they never could, and what geometry looks like where it's false." A line, a point off it, and a single parallel through the point draw on, then the stage fades to black.

## 8. Interaction rules **(call)**

- **Beats**: each step in section 7 is split into beats. A beat is one caption (at most about 35 words, so it fits in 3 lines at 360 px) plus the animation that goes with it. Captions never advance on a timer: the learner presses for every beat, so no one is held to one reading speed. Continue, Back, resume and the walkthrough all move one beat at a time. Steps are only a way to group beats in this document; the learner never sees them.
- **Continue**: if a beat is still animating, the first press finishes it at once and the second press moves to the next beat. Space, Enter and → also continue.
- **Guess beats**: Continue is disabled until a guess exists. It then reads "Check", and pressing it locks the guess and plays the reveal. After the reveal it reads "Continue" again.
- **Back** (and ←): goes to the previous beat and replays it from its starting picture. A guess beat that is revisited clears its old guess and locks again.
- **Locked steps**: Continue is disabled, and the caption says what to do. Every drag also works with the arrow keys once its handle is focused.
- **Guess feedback**: choice guesses (steps 8, 13, 16) get ✓ or ✗. Estimate guesses (steps 2, 6, 15) show "you … · truth …" in white, and get a green ✓ only when within 10%, never a red ✗, so an honest estimate is not punished. The angle guess (step 9) and "your turn" (step 19) use the tolerances given in their steps.
- **Reduced motion**: if the user's system asks for reduced motion, run times are cut to 30% and the stage effects simplified. Easing stays quintic.
- **Resume**: the current step number is kept in `localStorage` (inside try/catch), and the page offers "pick up where you left off" on reload. If storage fails, the lesson simply starts at step 1.

## 9. Files **(call)**

```
lessons/geometric-proof/index.html     the whole lesson (HTML, CSS, JS in one file)
lessons/geometric-proof/check.mjs      Playwright walkthrough (uses the preinstalled Playwright)
docs/superpowers/specs/2026-12-02-geometric-proof-lesson-design.md   this document
```

The lesson is also published as a private claude.ai Artifact so the owner can open it on a phone.

## 10. Verification **(call)**

- `check.mjs` walks every beat at 1366×768 and 1920×1080 at 1.25 device scale (Windows laptop) and 390×844 (phone). It makes each guess automatically, then checks: no console errors, no horizontal scroll, Continue is locked on guess steps until a guess is made, and Back and Replay work. It saves a screenshot of the end of each beat for review.
- Geometry checks run inside the page: the rope runs out at 50 m, D = (70, 0), the base angles are 45°, the grid angles are about 98.13°, 45° and 36.87°, the grid lengths are 7, 7 and 6 blocks, and Heron's best point is 30 m from the house's nearest bank point.
- Every claim is checked against its source. Already verified during design (2026-12-02):
  - Proclus reports the Epicurean donkey jibe against I.20 (food named differently by translation; see Wilkins's transcriptions of Heath and Taylor).
  - Archimedes' first assumption: "of all lines which have the same extremities the straight line is the least" (Heath's translation, quoted in arXiv 1303.0904).
  - I.20 uses Post.1, Post.2, I.3, I.5, C.N.5 and I.19 (Joyce).
  - I.19 follows from I.5 and I.18 (Heath).
  - I.29 is the first proposition to use Postulate 5 (Joyce).
  - The taxicab plane satisfies Hilbert's axioms except SAS (Wikipedia, "Taxicab geometry").
  Still to check while building: the edges for I.18, I.16, I.5, I.3 and I.15.

## 11. Left to the builder

Exact screen coordinates, run times and lag ratios within Manim-like ranges, the final caption wording (keeping the meaning above), the line-art glyphs, the layout of the tree at phone width (it may wrap the axiom row into two lines or shorten labels and expand them on tap), and the internal code structure.
