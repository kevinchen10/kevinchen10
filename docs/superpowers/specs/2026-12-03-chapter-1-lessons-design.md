# Chapter 1 lessons: design (the nature of deductive reasoning)

Date: 2026-12-03. Status: draft for the owner's review. Each decision is marked **owner** (the owner decided it) or **call** (Claude decided it; the owner can change it).

## 1. Scope

Nine lessons follow the Introduction pilot, one per lesson of the source's Chapter 1, in its order. Chapter 1 is about logic: drawing conclusions, if-then statements, converse and contrapositive, definitions, valid and invalid deductions, syllogisms, direct and indirect proof, and what a deductive system is. **(owner)**

| Folder (`lessons/…`) | Page title | Beats (quote + designed) |
| --- | --- | --- |
| `01-1-drawing-conclusions` | Drawing Conclusions | 1 + 12 |
| `01-2-conditional-statements` | Conditional Statements | 1 + 12 |
| `01-3-equivalent-statements` | Equivalent Statements | 1 + 14 |
| `01-4-definitions` | Definitions | 1 + 11 |
| `01-5-valid-and-invalid-deductions` | Valid and Invalid Deductions | 1 + 12 |
| `01-6-arguments-with-two-premises` | Arguments with Two Premises | 1 + 13 |
| `01-7-direct-proof` | Direct Proof: Arguments with Several Premises | 1 + 13 |
| `01-8-indirect-proof` | Indirect Proof | 1 + 12 |
| `01-9-a-deductive-system` | A Deductive System | 1 + 13 |

Every example, scene and number comes from the source lesson's opening scene, its text or its exercises. They are described here in our own words; the lessons redraw every scene as new line art and rewrite every sentence. Where the source's scene is only partly known from the text copy (a cartoon's drawing, a sign inside a figure), section 5 lists it as a question for the owner instead of inventing a stand-in. **(owner: stay with the source; call: the flags)**

Out of scope: code, commits, Chapter 2.

## 2. Rules every Chapter 1 lesson shares

### 2.1 Structure

- **Beat 1 is always `Q.beat()`**, the shared opening quote (text from `lessons/shared/quotes.json`, keyed by folder name; all nine entries exist). It is not designed here. The beat numbers below start at 2 and are the step numbers the teacher's guide prints. **(owner)**
- Each lesson opens with the source's everyday scene (the **hook**), asks before telling, names an idea only after the learner has seen it, has one **"I have to confess"** beat, one **"your turn"** beat whose tempting wrong answer gets its own caption, comes back to the hook (**hook resolved**), and ends on a **teaser** for the next lesson. The last lesson's teaser points to Chapter 2. **(owner)**
- Continuous flow: no title cards, chapter cards or section headings inside a lesson. A teaser shows a preview of the next lesson's scene, never a title card; only the teach line names the next lesson ("Next: Definitions."). **(owner)**
- Every beat carries `guide {learn, teach, ask, answer}` plus a `screen` line for the guide (the "Screen" text below, shortened). Guess beats also have after-reveal captions, set with `ctx.say(learn, teach)`. **(owner)**
- Files per lesson, as in the pilot: `lesson.config.json` (title only the lesson name), `src/figures.js` (the lesson's line art), `src/lesson.js`, `src/guide.js`, `check.config.mjs`, `test/`. **(call)**

### 2.2 Colors **(owner: roles; call: quantity assignments)**

| Role | Color | Used for |
| --- | --- | --- |
| Background | `#000000` | always |
| Text, line art | `#FFFFFF` | captions, figures, connective words ("if", "then", "not") |
| Muted | `#888888` | idle frames of options and bins, region numbers, "false" lamps |
| Learner's guess | `#FFFF00` | the learner's pick, placement or tap; it stays on screen through the reveal |
| Truth | `#58C4DD` | the revealed right answer, always shown beside the yellow guess |
| Right / wrong | `#83C167` / `#FC6255` | only the ✓ and ✗ marks on the learner's answers |
| Quantity a | `#5CD0B3` (teal) | a hypothesis, the first term, the inner circle |
| Quantity b | `#F0AC5F` (gold) | a conclusion, the second term, the next circle |
| Quantity c | `#EE8FC6` (pink) | the third term of a syllogism |
| Quantity: supposition | `#8C93F5` (periwinkle) | the assumed opposite in an indirect proof |
| Quantity: undefined terms | `#C08CE8` (lavender) | lesson 9 only |

A quantity never changes color inside a lesson. Statement truth ("this sign is true") is never green or red: it is a white filled lamp for true and a grey hollow lamp for false (`LG.truth`), so green and red keep meaning only "your answer was right / wrong".

### 2.3 Judging

- Every guess is a real tap or drag (section 4 lists the exact walkthrough actions). Continue stays locked until the learner commits.
- After a reveal: the right answer is framed or shaded blue; the learner's pick stays yellow; a green ✓ marks a right pick. A red ✗ appears **only on the "your turn" beat** (the pilot's rule). **(owner)**
- Sorting beats are judged card by card; the caption gives the count ("4 of 5 match").

### 2.4 Text budgets **(owner: limits; call: character counts)**

- Learn captions: at most 2 lines at 1093 px and 3 lines at 360 px. At 360 px the caption is 16 px Newsreader in about 320 px, about 45 characters per line, so every learn caption here is **at most 135 characters**, after-reveal captions included.
- Teach directions: one line at 1093 px; every one here is **at most 55 characters**. They say what to do or name what is on screen, never explain a concept.
- On-screen texts (option boxes, cards, chain links) are written below and must fit the widget limits in section 4.

### 2.5 Layout and devices

- Windows laptop 1093×530 and 1280×630, phones 390×844 and 360×740, both modes. HUD widgets (options, sorter, chains) return insets; the beat frames its world figure with them (`ctx.frame(region, { insets })`) so the subtitle band, the side zones and the widgets never cover the figure. On a stage under 700 px wide, options stack in a column and figures move up.
- `check.config.mjs` `figure` is the beat's world box when a world figure (Euler diagram, scene) is on stage, else `null`.
- Teaching mode scales labels and widgets by 1.25 (`scene.uiScale`); every widget below honors it.

### 2.6 Drawings and words **(owner)**

- All line art is new: stroke-only, white, 2 px, drawn on with `Create` and staggered with `LaggedStart`. People are simple stick-and-curve figures like the pilot's spotter and surfer. No likeness of comic-strip, film or book characters, and no cartoon's text copied.
- Passages and dialogue from the source are retold in our own words, keeping names and numbers. Short example phrases that are the example itself ("I see what I eat") stay.
- The source, its author, its title, page numbers and exercise numbers never appear on screen, in the guide, in file names or in code comments. The guide's test already rejects the author's name and the word "exercise".
- No proofs beyond what the source lesson does. Anything further is in the guide's "Background for the teacher" only.

## 3. The lessons

Beat format: **number. `id`** · kind · marker. *Screen* says what is on the stage and how it animates. *Learn* is the subtitle (learning mode); *Teach* is the direction (teaching mode). *Ask* and *Answer* are for the teacher's guide. Guess beats add *Interaction* (widget, the right and wrong walkthrough actions) and *After* (the captions once the answer shows). Widget names refer to section 4.

---

### 3.1 `01-1-drawing-conclusions` — "Drawing Conclusions"

**Borrowed from the source.**
- Opening scene: a dinner host announces that the spaghetti is out and that someone called Peg will serve the meatballs. A couple at the table think they know what comes next and are probably in for a surprise. The point: everyday misunderstandings come from conclusions we draw that are wrong, or at least questionable.
- The method of its problems: take a passage as literally true, then mark each proposed conclusion true, false, or not certain.
- A humorist's memoir of his family's biting Airedale, Muggs: every Christmas Mother sent a box of candy to each person the dog had bitten; the list reached forty or more names; nobody understood why they kept him; the narrator thinks one or two people tried to poison him; old Major Moberly once fired his service revolver at him near the Seneca Hotel on East Broad Street; Muggs lived to be almost eleven and, barely able to walk, still bit a visiting Congressman. Conclusions used: he was an Airedale (true); he bit at least forty people (true); he was eleven when he died (false); the Major missed (not certain); everyone who got candy had been bitten (not certain).
- A passage about trolls: a wizard steps from behind a tree and helps Bilbo out of a thornbush; the wizard's voice kept the trolls quarrelling until the light came and made an end of them; the dwarves, untied from sacks, are annoyed, having lain listening to plans to roast, squash and mince them; they make Bilbo tell his part twice over. Conclusions used: the trolls had been quarrelling (true); the dwarves couldn't hear in the sacks (false); sunlight turned the trolls to stone (not certain); Bilbo told his part more than once (true).
- Not used: the student's essay passage, the photograph.

**Colors.** The story's numbers ("forty or more", "almost eleven"): gold. Bins, cards and line art: white. Guess yellow, truth blue, ✓ green, ✗ red (your turn only).

**Line art (figures.js).** Dinner table with spaghetti bowl, two seated guests, a standing host, a swinging kitchen door with a round window; an Airedale; a candy-box stack and a name list; a food bowl; an old major with a revolver, a hotel awning and a street sign; a visitor in a suit at a door; a row of birthday candles; a tree, a thornbush, three troll silhouettes and a sunrise line; a row of sacks.

**Beats.**

**2. `dinner`** · scene · HOOK
- Screen: the dinner scene draws on stroke by stroke (table, bowl, guests, host, then the kitchen door in grey). A speech balloon from the host writes on: "Spaghetti's on the table, folks. Peg is serving the meatballs."
- Learn: "Dinner at a friend's. The host says the spaghetti's on the table, and Peg is serving the meatballs. What do the guests now know?"
- Teach: "The host's announcement."
- Ask: What do the guests know for sure after hearing this?
- Answer: Only what the sentence says: there is spaghetti, and Peg will serve meatballs. Who Peg is, it never says.

**3. `guest-thoughts`** · guess
- Screen: three thought bubbles rise from the guests and settle as option boxes under the scene (the camera lifts the scene to make room): "There will be meatballs." / "Peg is a person." / "Peg is the host's wife."
- Learn: "Each guest draws a conclusion. Which one does the sentence really guarantee? Tap it."
- Teach: "Tap the thought the sentence guarantees."
- Interaction: `W.options` ids `meatballs`, `person`, `wife`. Right: tap `meatballs`. Wrong: tap `person`.
- After: blue frame on "There will be meatballs", the pick stays yellow, ✓ if right; a grey "?" fades in beside the other two.
  - Learn after (right): "Yes. If Peg serves meatballs, there are meatballs. Whether Peg is a person, or anyone's wife, the sentence never says."
  - Learn after (other): "Only the meatballs are guaranteed. Peg could be anyone, or anything. The guests filled that part in themselves."
  - Teach after: "Guaranteed: the meatballs."
- Ask: Which thought does the sentence guarantee?
- Answer: "There will be meatballs." The other two may be true, but the sentence does not settle them.

**4. `three-bins`** · reveal
- Screen: three bins draw on along the bottom, labeled "true", "false" and a third left blank. The three thoughts slide in: meatballs to "true", the two Peg thoughts to the blank bin. A new thought writes on, "There are no meatballs tonight.", and drops into "false". Only then does the blank bin's label write on: "not certain".
- Learn: "Take the sentence as true. Then each conclusion is true, false, or something else: the sentence can't settle it. Call that not certain."
- Teach: "Three bins: true, false, not certain."
- Ask: Where does "There are no meatballs tonight" go, and why?
- Answer: False: it contradicts the sentence.

**5. `muggs`** · scene
- Screen: the dinner fades. An Airedale walks on (line art). Panel one draws: candy boxes stack up beside a list whose names tick on while a gold counter climbs to "40+". Panel two: a food bowl with a question mark.
- Learn: "Another story, taken as true. The family Airedale, Muggs, bites. Each Christmas, Mother sends candy to everyone he bit: forty or more."
- Teach: "Muggs, the biting Airedale."
- Ask: How many people had Muggs bitten, according to the story?
- Answer: At least forty: the candy list reached forty or more names.

**6. `muggs-more`** · scene
- Screen: panel three: an old major raises a revolver, a puff of smoke, a street sign "East Broad St." and an awning "Seneca Hotel". Panel four: an old, stiff Muggs bites a visitor in a suit at the front door; a row of candles lights up to ten and a half, with "almost 11" in gold.
- Learn: "Someone may have tried to poison him. Major Moberly fired at him by the Seneca Hotel. Muggs lived to almost eleven, biting to the end."
- Teach: "The rest of Muggs's story."
- Ask: Did Muggs live to be eleven?
- Answer: Not quite: almost eleven.

**7. `sort-muggs`** · guess
- Screen: the four panels shrink into a strip at the top. The sorter deals five cards one at a time above three bins.
- Learn: "Sort five conclusions about Muggs. Take the story as literally true. Tap a bin for each card."
- Teach: "Sort each card into a bin."
- Interaction: `W.sorter`, bins `true` / `false` / `unsure` ("not certain"); cards in deal order: `c1` "Muggs was an Airedale." (true), `c2` "The dog bit at least forty people." (true), `c3` "Muggs was eleven when he died." (false), `c4` "The Major missed when he fired." (unsure), `c5` "Everyone who got candy had been bitten." (unsure). Right: drag `c1` onto `true`, then tap `true`, `false`, `unsure`, `unsure`. Wrong: tap `true` five times.
- After: each card's ✓ or its blue copy in the right bin; a line "4 of 5 match" (the learner's count).
  - Learn after: "Two true, one false, two not certain. The Major could have missed, or hit a dog that lived on. Both fit the story."
  - Teach after: "Each card in its bin."
- Ask: Which bin does each conclusion go in?
- Answer: Airedale: true. At least forty: true. Eleven when he died: false (almost eleven). The Major missed: not certain. Everyone who got candy had been bitten: not certain.

**8. `two-pictures`** · reveal
- Screen: card `c4` grows. Two small panels draw side by side: left, the shot goes wide and Muggs runs off; right, the shot grazes him, a bandage, and the candles keep counting to "almost 11". Under each, in white: "fits the story".
- Learn: "Not certain means you can picture it both ways and the story still holds. A miss fits. So does a hit Muggs survived."
- Teach: "Two pictures, both fit the story."
- Ask: Describe a version of events in which the Major hit Muggs and the story is still true.
- Answer: He hit him, the wound healed, and Muggs lived to almost eleven. Since a miss fits too, "missed" is not certain.

**9. `confess`** · CONFESSION
- Screen: card `c5` returns. Above it the story's claim draws as an arrow, "bitten → got candy"; under it the card's claim, "got candy → bitten". The lower arrow's head swings round so the two arrows visibly point opposite ways.
- Learn: "I have to confess: the candy card fooled me at first. The story says the bitten got candy. It never says only the bitten did."
- Teach: "The story's arrow and the card's arrow."
- Ask: Could Mother have sent candy to someone Muggs never bit?
- Answer: Nothing in the story rules it out, so the card is not certain. Turning a statement around like this is a trap that a later lesson names (the converse).

**10. `trolls`** · scene
- Screen: three panels draw on in turn: a figure steps from behind a tree and pulls a small figure out of a thornbush; three troll silhouettes fade as a sunrise line spreads (they are never shown turning to stone); sacks are untied and grumpy small faces peek out.
- Learn: "One more, about trolls. A wizard's voice kept them quarrelling until daylight finished them. The dwarves, tied in sacks, heard it all."
- Teach: "A story of trolls and sacks."
- Ask: What ended the trolls, according to this passage?
- Answer: Daylight: the light came and made an end of them. The passage does not say how.

**11. `your-turn`** · guess · YOUR TURN
- Screen: the panels shrink to a strip; four cards dealt above the three bins.
- Learn: "Your turn. Take the passage as literally true and sort four conclusions. Careful: use only what it says."
- Teach: "Your turn: sort the four cards."
- Interaction: `W.sorter` (`markWrong: true`), same bins; cards `t1` "The trolls had been quarrelling." (true), `t2` "The dwarves couldn't hear anything in the sacks." (false), `t3` "Daylight turned the trolls into stone." (unsure), `t4` "Bilbo told his part more than once." (true). Right: `true`, `false`, `unsure`, `true`. Wrong (the tempting one): `true`, `false`, `true`, `true`.
- Tempting wrong answer: `t3` in "true".
  - Learn after (all right): "All four right. Stone is how the full story goes, but this passage only says daylight made an end of them."
  - Learn after (`t3` in true): "You know the story, so stone feels true. But this passage only says daylight made an end of them. On its own: not certain."
  - Learn after (`t3` right, others wrong): "The dwarves heard the trolls' plans, so 'couldn't hear' is false. And 'twice over' makes Bilbo's card true."
  - Teach after: "The four cards, checked."
- Ask: Which bin does "Daylight turned the trolls into stone" go in?
- Answer: Not certain. Readers of the full story know it happens, but this passage only says the light made an end of them. Outside knowledge is the usual way to get it wrong.

**12. `peg`** · HOOK RESOLVED
- Screen: back to the dinner. The three thoughts sit in their bins under the table. The kitchen door: see open question Q1 (default: it stays shut, a small "?" in its window).
- Learn: "Back at dinner. The guests were sure Peg was a person bringing a dish. The sentence promised only meatballs. The rest they supplied."
- Teach: "Back at the dinner table."
- Ask: What mistake did the guests make?
- Answer: They treated not-certain conclusions as if they were true.

**13. `teaser`** · TEASER
- Screen: a rental-counter sign draws on: "If we're out of cars, we'll get you one from our competition." The first half glows teal, the second gold, and an arrow draws from one to the other.
- Learn: "Next: sentences shaped 'if this, then that'. A car-rental counter makes a promise. What exactly does it promise?"
- Teach: "Next: Conditional Statements."
- Ask: What is the counter promising?
- Answer: That on a day it runs out of cars, it will find you one from a competitor. The next lesson looks at what such a promise does and does not say.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `guest-thoughts` | `clickSel('[data-opt="meatballs"]')` | `clickSel('[data-opt="person"]')` |
| `sort-muggs` | `dragSel('[data-card="c1"]','[data-bin="true"]')`, then `clickSel('[data-bin="…"]')` for `true`, `false`, `unsure`, `unsure` | `clickSel('[data-bin="true"]')` × 5 |
| `your-turn` | bins `true`, `false`, `unsure`, `true` | bins `true`, `false`, `true`, `true` |

**Teacher's guide summary.**
- Big idea: taken literally, a passage makes each conclusion true, false or not certain. Most everyday mistakes are not-certain conclusions treated as true. Time: about 12–15 minutes in teaching mode.
- Concepts and how they are covered: *taking a passage as literally true* (`three-bins`, `sort-muggs`, `your-turn`: the class sorts cards and argues from the text only); *the three verdicts* (`guest-thoughts`, `three-bins`: predicted first, named after); *"not certain" means two pictures both fit* (`two-pictures`: two drawings of the Major's shot); *a statement is not its turned-around form* (`confess`: two arrows pointing opposite ways); *outside knowledge doesn't count* (`your-turn`).
- Examples and how they are covered: the dinner (predict what is guaranteed; the reveal shows only the meatballs are); Muggs (five cards sorted, then the two hard ones examined); the trolls (four cards, the stone card judged).
- Where students go wrong: "eleven" marked true (point to "almost"); the candy card marked true (ask whether Mother could send candy to a neighbor); the stone card marked true (ask whether the passage says it); "not certain" read as "probably false" (it only means the passage doesn't decide).
- Background (beyond the lesson): logicians call the three verdicts *entailed*, *contradicted* and *independent* of the premises. The "two pictures" test is the idea of a counterexample, which the later lessons draw as Euler diagrams. The candy card is the converse error, named in the fifth lesson. The Muggs passage is from James Thurber's *My Life and Hard Times* (1933); the trolls are from Tolkien's *The Hobbit* (1937).

---

### 3.2 `01-2-conditional-statements` — "Conditional Statements"

**Borrowed from the source.**
- Opening scene: two advertisements written as if-then promises: a car-rental company that, if it is out of cars, will get you one from its competition; and an airline ad whose hypothesis is "life is discovered on Mars" and whose conclusion is "it will come as news to you".
- The text: a conditional statement "if a, then b" (written a → b, read "a implies b"); a is the hypothesis, b the conclusion; "then" is often left out. An Euler diagram draws it as circle a inside circle b; a point inside a is inside b. The diagram splits the page into three regions, numbered 1, 2, 3.
- Problems used: "If you live in the Ozarks, then you live in the United States"; "It is cold outside if it is snowing" (find the hypothesis); hidden if-thens: "All leap years have 366 days", "No ghost has a shadow", "Koala bears eat nothing but eucalyptus leaves"; "If you live in Texas, you do not have to pay any state income tax" with candidate statements to check against its diagram.
- Not used: the Olympics-and-amateurs statement (no longer true), the cartoon about a stone wheel.

**Colors.** Hypothesis (a) teal, conclusion (b) gold, in sentences and in circles. Tokens and line art white; region numbers grey.

**Line art.** A rental counter with a clerk, a key rack with empty hooks and a sign; four small day-cards (a car driving off, a person walking, cars on a lot, a person sent across the street); a small rocket and planet; stick figures for "people".

**Beats.**

**2. `promise`** · scene · HOOK
- Screen: the rental counter draws on; the sign above it writes on: "If we're out of cars, we'll get you one from our competition."
- Learn: "A car-rental company once advertised: if we're out of cars, we'll get you one from our competition. What exactly is it promising?"
- Teach: "A car-rental promise."
- Ask: What is the company promising?
- Answer: Only this: on a day it runs out of cars, it will find you a car from a competitor.

**3. `four-days`** · guess
- Screen: four day-cards draw on in a row (a 2 × 2 grid on a phone), each a tiny picture with one line: d1 "Out of cars. You drive off in a rival's car." d2 "Out of cars. You walk home with no car." d3 "Cars on the lot. You rent one of theirs." d4 "Cars on the lot. They send you to a rival anyway."
- Learn: "Four customers, four days. On which day did the company break its promise? Tap it."
- Teach: "Tap the day the promise is broken."
- Interaction: `W.options` (the day-cards are the option boxes) ids `d1`…`d4`. Right: `d2`. Wrong: `d4`.
- After: blue frame on d2, pick yellow, ✓ if right.
  - Learn after (right): "Yes, day 2. The promise covers only the days they're out of cars. On days 3 and 4 it says nothing, so nothing breaks."
  - Learn after (other): "Only day 2 breaks it. The promise covers days they're out of cars. On other days it promises nothing, so day 4 is fine."
  - Teach after: "Broken only on day 2."
- Ask: On which day is the promise broken?
- Answer: Day 2: out of cars and no car found. On days with cars the promise makes no claim.

**4. `parts`** · reveal
- Screen: the sign's sentence moves to the center as an `LG.ifThen`. "we're out of cars" turns teal and slides left; "we'll get you one from our competition" turns gold and slides right; a grey "then" fades in where the comma was. "hypothesis" writes under the teal half, "conclusion" under the gold. Then `toSymbols()`: the halves shrink into a and b and the connectives into "→"; "if a, then b" and "a implies b" write beneath.
- Learn: "After 'if' comes the hypothesis; after 'then' (often left unsaid) comes the conclusion. Name them a and b, and write a → b."
- Teach: "Hypothesis and conclusion."
- Ask: In the rental promise, which part is the hypothesis?
- Answer: "We're out of cars." The conclusion is "we'll get you one from our competition."

**5. `mars`** · guess
- Screen: a rocket and a planet draw on; an airline ad writes on in white: "If life is discovered on Mars, it will come as news to you."
- Learn: "An airline's ad: if life is discovered on Mars, it will come as news to you. Tap its conclusion."
- Teach: "Tap the conclusion."
- Interaction: `LG.ifThen(...).askPart()`. Right: `[data-part="b"]`. Wrong: `[data-part="a"]`.
- After: the conclusion is underlined blue and turns gold, the hypothesis teal; letters a and b appear above.
  - Learn after: "The conclusion is 'it will come as news to you': what follows once the hypothesis, life on Mars, comes true."
  - Teach after: "Hypothesis teal, conclusion gold."
- Ask: Which part is the conclusion?
- Answer: "It will come as news to you." The hypothesis is "life is discovered on Mars."

**6. `euler`** · reveal
- Screen: "If you live in the Ozarks, then you live in the United States." writes at the top. `LG.euler` (nested, 2 circles): the gold circle "United States" draws on, then the teal circle "the Ozarks" inside it. A white stick figure walks into the teal circle; a pulse ring shows it is inside the gold one too. Only then "Euler diagram" writes on beside it.
- Learn: "Draw an if-then as circles: the Ozarks circle sits inside the United States circle. Anyone inside the small one is inside the big one."
- Teach: "The Ozarks statement as circles."
- Ask: Why must the Ozarks circle sit inside the other one?
- Answer: Everyone who lives in the Ozarks lives in the United States, so every point of the small circle must be in the big one.

**7. `place-people`** · guess
- Screen: the diagram moves up; the sorter deals three person-cards one at a time.
- Learn: "Place three people in the diagram. Tap the region where each one belongs."
- Teach: "Tap a region for each person."
- Interaction: `W.sorter` with bins `euler.regions()` (`a` = Ozarks, `b` = United States ring, `out`); cards `p1` "lives in the Ozarks" (a), `p2` "lives in Ohio" (b), `p3` "lives in Canada" (out). Right: `clickSel('[data-region-anchor="a"]')`, then `b`, then `out`. Wrong: `a`, `a`, `out`.
- After: tags settle in the regions; grey region numbers 1, 2, 3 write on.
  - Learn after: "Ozarks: inside both circles. Ohio: in the big one only. Canada: outside both. Three regions, numbered 1, 2 and 3."
  - Teach after: "Three regions, numbered."
- Ask: Which region is inside the big circle but outside the small one?
- Answer: Region 2: people in the United States who don't live in the Ozarks, such as someone in Ohio.

**8. `confess`** · CONFESSION
- Screen: three plain sentences write on, one per line, none with "if": "All leap years have 366 days." "No ghost has a shadow." "Koala bears eat nothing but eucalyptus leaves." The first one re-flows into "If a year is a leap year, then it has 366 days." with its halves teal and gold.
- Learn: "I have to confess: most if-then statements hide. 'All leap years have 366 days' means: if a year is a leap year, then it has 366 days."
- Teach: "Three sentences with no 'if'."
- Ask: Rewrite "Koala bears eat nothing but eucalyptus leaves" as an if-then.
- Answer: If an animal is a koala bear, then it eats only eucalyptus leaves.

**9. `ghost`** · guess
- Screen: "No ghost has a shadow." stays; two option boxes: g1 "If a creature is a ghost, it has no shadow." g2 "If a creature has no shadow, it is a ghost."
- Learn: "'No ghost has a shadow.' Which if-then means the same thing? Tap one."
- Teach: "Tap the matching if-then."
- Interaction: `W.options` ids `g1`, `g2`. Right: `g1`. Wrong: `g2`.
- After: blue frame on g1; a small Euler diagram: "ghosts" (teal) inside "no shadow" (gold).
  - Learn after: "If it's a ghost, it has no shadow. The other one claims every shadowless thing is a ghost, which the sentence never said."
  - Teach after: "Ghosts inside 'no shadow'."
- Ask: Which if-then means the same as "No ghost has a shadow"?
- Answer: "If a creature is a ghost, it has no shadow." The other turns the statement around and says something different.

**10. `your-turn`** · guess · YOUR TURN
- Screen: "It is cold outside if it is snowing." writes on, all white (no colors yet), with a few falling snowflakes.
- Learn: "Your turn. 'It is cold outside if it is snowing.' Tap the hypothesis."
- Teach: "Your turn: tap the hypothesis."
- Interaction: `LG.ifThen({ a: 'it is snowing', b: 'It is cold outside', form: 'b-if-a' }).askPart({ markWrong: true })`. Right: `[data-part="a"]`. Wrong (tempting): `[data-part="b"]`.
- Tempting wrong answer: "It is cold outside", because it comes first.
- After: "it is snowing" turns teal, "It is cold outside" gold, then `toForm('if-then')`: the sentence re-flows to "If it is snowing, then it is cold outside."
  - Learn after (right): "Right: 'if' marks the hypothesis, wherever it sits. Rearranged: if it is snowing, then it is cold outside."
  - Learn after (wrong): "It comes first, so it's tempting. But 'if' marks the hypothesis wherever it sits: snowing. Cold is the conclusion."
  - Teach after: "If it is snowing, then it is cold."
- Ask: What is the hypothesis of "It is cold outside if it is snowing"?
- Answer: "It is snowing." The word "if" marks the hypothesis even when it comes second.

**11. `texas`** · guess
- Screen: "If you live in Texas, you do not have to pay any state income tax." writes on; its Euler diagram: "Texas" (teal) inside "pays no state income tax" (gold). The sorter deals three cards above two bins.
- Learn: "Here's a true statement and its diagram. Which of these three does the diagram also show? Sort them."
- Teach: "Sort: shown by the diagram, or not."
- Interaction: `W.sorter` bins `shows` ("the diagram shows it"), `not` ("it doesn't"); cards `x1` "If you pay no state income tax, you live in Texas." (not), `x2` "If you have to pay state income tax, you don't live in Texas." (shows), `x3` "You pay no state income tax if you live in Texas." (shows). Right: `not`, `shows`, `shows`. Wrong: `shows`, `not`, `shows`.
- After: for x1 a white dot appears in the gold ring ("lives elsewhere, pays none"); for x2 a dot outside gold is outside teal too.
  - Learn after: "Shown: the original reworded, and 'pay the tax, so not Texas'. Not shown: someone outside Texas can skip the tax too."
  - Teach after: "Two shown, one not."
- Ask: Which of the three does the diagram show?
- Answer: The second and third. The first claims everyone who pays no state income tax lives in Texas; the ring holds people elsewhere who pay none.

**12. `resolve`** · HOOK RESOLVED
- Screen: back to the counter. A diagram: "days they're out of cars" (teal) inside "days you get a rival's car" (gold). The four day-cards fly in: d1 into teal; d4 into the gold ring; d3 outside both; d2 heads for the part of teal outside gold, finds none, and stops at the edge with a grey "breaks the promise".
- Learn: "Back at the counter. Out-of-car days must sit inside 'you get a car'. Day 2 has nowhere to go. The other days break nothing."
- Teach: "The four days, placed."
- Ask: Why does day 4 not break the promise?
- Answer: The promise only speaks about days they are out of cars. Day 4 had cars, so the promise makes no claim about it.

**13. `teaser`** · TEASER
- Screen: a long tea-party table draws on; two sentences face each other across it: "I see what I eat" and "I eat what I see", with "same?" between.
- Learn: "Next: swap the two halves of an if-then. Is it still the same statement? A tea party in Wonderland has opinions."
- Teach: "Next: Equivalent Statements."
- Ask: Do "I see what I eat" and "I eat what I see" mean the same?
- Answer: No. The next lesson shows why with circles.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `four-days` | `clickSel('[data-opt="d2"]')` | `clickSel('[data-opt="d4"]')` |
| `mars` | `clickSel('[data-part="b"]')` | `clickSel('[data-part="a"]')` |
| `place-people` | `clickSel('[data-region-anchor="a"]')`, `…="b"`, `…="out"` | anchors `a`, `a`, `out` |
| `ghost` | `clickSel('[data-opt="g1"]')` | `clickSel('[data-opt="g2"]')` |
| `your-turn` | `clickSel('[data-part="a"]')` | `clickSel('[data-part="b"]')` |
| `texas` | `dragSel('[data-card="x1"]','[data-bin="not"]')`, then bins `shows`, `shows` | bins `shows`, `not`, `shows` |

**Teacher's guide summary.**
- Big idea: an if-then statement has a hypothesis and a conclusion, and it promises something only when the hypothesis holds. An Euler diagram draws it as one circle inside another. Time: about 12–15 minutes.
- Concepts: *conditional statement as a promise* (`promise`, `four-days`, `resolve`: the class finds the only day that breaks it); *hypothesis and conclusion, a → b* (`parts`, `mars`, `your-turn`); *Euler diagram and its three regions* (`euler`, `place-people`, `texas`); *if-thens without "if"* (`confess`, `ghost`); *what a diagram does and doesn't show* (`texas`).
- Examples: the rental promise (four days, one broken); the Mars ad (tap the conclusion); the Ozarks (three people placed); leap years, ghosts and koalas (rewritten); cold and snowing (find the hypothesis); Texas (three statements checked against the diagram).
- Where students go wrong: day 4 "breaks the promise" (ask what the promise says about days with cars); the first clause taken as the hypothesis (point to the word "if"); "no ghost has a shadow" turned into "no shadow means ghost"; the first Texas card accepted (ask about someone in another state with no income tax).
- Background (beyond the lesson): the promise reading matches the logician's material conditional, false only when a is true and b false; days 3 and 4 are "vacuously" fine. The course never uses truth tables, so the lesson stays with circles. Leonhard Euler drew these diagrams in his *Letters to a German Princess* (1768); Venn's diagrams (1880) draw every region even when it is empty.

---

### 3.3 `01-3-equivalent-statements` — "Equivalent Statements"

**Borrowed from the source.**
- Opening scene: Lewis Carroll's mad tea party. Alice says that meaning what you say is the same as saying what you mean; the Hatter answers that then "I see what I eat" would be the same as "I eat what I see", the March Hare adds "I like what I get" / "I get what I like", the sleepy Dormouse "I breathe when I sleep" / "I sleep when I breathe", and the Hatter remarks that for the Dormouse it is the same thing.
- The text: "If I sleep, then I breathe" is true for ordinary beings, its converse "If I breathe, then I sleep" is false; the converse swaps hypothesis and conclusion. From the diagram, a point outside the larger circle is outside the smaller: the contrapositive (swap and deny both) draws the same diagram, so the two are logically equivalent. The inverse (deny both) draws the converse's diagram. Summary: a statement ≡ its contrapositive; its converse ≡ its inverse.
- Problems used: "If your temperature is more than 102°, then you have a fever" (converse and inverse false); "If you live in Atlantis, then you need a snorkel" (name the converse, inverse, contrapositive); can the converse, inverse or contrapositive of a true statement be false?
- Not used: the beer slogan, the astronaut height rule (out of date), the karate studio, the baseball team.

**Colors.** "I sleep" (a) teal, "I breathe" (b) gold, in sentences and circles; "not" white. Statement truth: `LG.truth` lamps (white = true, grey = false). Guess yellow, truth blue.

**Line art.** A long tea table with a teapot and cups, a top hat, long ears, a small sleeper slumped by a cup, a girl at the end; a thermometer; a snorkel.

**Beats.**

**2. `tea-party`** · scene · HOOK
- Screen: the table draws on, then the four figures (lagged). Two speech lines write on in turn: the girl: "I mean what I say, and that's the same as saying what I mean." The top hat: "Then 'I see what I eat' is the same as 'I eat what I see'!"
- Learn: "At a mad tea party, Alice says meaning what you say is the same as saying what you mean. The Hatter scoffs."
- Teach: "The tea party."
- Ask: Why does the Hatter scoff?
- Answer: Swapping the two halves of a sentence can change what it says, and he gives an example.

**3. `same-guess`** · guess
- Screen: "I see what I eat" and "I eat what I see" side by side; two option boxes below.
- Learn: "The Hatter's pair: 'I see what I eat' and 'I eat what I see'. Do they say the same thing? Tap your answer."
- Teach: "Tap: same or different."
- Interaction: `W.options` ids `same`, `different`. Right: `different`. Wrong: `same`.
- After: a cup of tea (seen and drunk) and the teapot (seen, not eaten) draw beside the sentences.
  - Learn after: "Different. You see the tea you drink, but you don't eat everything you see: not the teapot, not the table."
  - Teach after: "Different statements."
- Ask: Do the two sentences say the same thing?
- Answer: No. Everything I eat I see, but I don't eat everything I see.

**4. `dormouse`** · reveal
- Screen: the Dormouse's pair writes on, then each line re-flows into if-then form (`LG.ifThen`): "If I sleep, then I breathe." / "If I breathe, then I sleep." The teal "I sleep" and gold "I breathe" are seen trading places between the lines (arcs). Only after the swap, "converse" writes beside the second line.
- Learn: "The Dormouse's pair as if-thens: if I sleep, I breathe; if I breathe, I sleep. Swap the two halves and you get the converse."
- Teach: "The Dormouse's pair, swapped."
- Ask: What changed between the two statements?
- Answer: The hypothesis and conclusion traded places. The second is the converse of the first.

**5. `converse-guess`** · guess
- Screen: "If I sleep, then I breathe." with a white "true" lamp; below it the converse with a dashed "?" lamp; two option boxes.
- Learn: "For ordinary people, 'if I sleep, I breathe' is true. Is its converse, 'if I breathe, I sleep', true too? Tap one."
- Teach: "Tap: is the converse true?"
- Interaction: `W.options` ids `true`, `false`. Right: `false`. Wrong: `true`.
- After: the converse's lamp turns grey "false". `LG.euler` (nested): "sleep" (teal) inside "breathe" (gold); a white dot "you, now" lands in the gold ring.
  - Learn after: "False. You're breathing right now, and you're awake. A true statement can have a false converse."
  - Teach after: "The converse fails."
- Ask: Is "If I breathe, then I sleep" true?
- Answer: Not for ordinary people: anyone breathing while awake breaks it.

**6. `two-pictures`** · reveal
- Screen: the diagram slides left; a second one draws on the right with the roles swapped: "breathe" (gold) inside "sleep" (teal). Each statement writes under its picture.
- Learn: "Draw both. In the first, sleep sits inside breathe. In the converse, breathe sits inside sleep. Different pictures, different claims."
- Teach: "The statement and its converse, drawn."
- Ask: How do the two diagrams differ?
- Answer: The circles swap places: whichever phrase is the hypothesis is the inner circle.

**7. `outside`** · guess
- Screen: the left diagram grows; the right one dims. A line writes: "This creature is not breathing."
- Learn: "Something is not breathing. Where can it be in the first diagram? Tap the region."
- Teach: "Tap where a non-breather can be."
- Interaction: `euler.regionChoice()`, regions `a` (sleep), `b` (breathe ring), `out`. Right: `out`. Wrong: `a`.
- After: the outside shades blue; a token sits there; "not breathing → not sleeping" writes beneath.
  - Learn after: "Outside the breathe circle means outside the sleep circle too. So: if I do not breathe, then I do not sleep."
  - Teach after: "Outside the big circle, outside the small."
- Ask: Where can a non-breathing creature be?
- Answer: Only outside both circles, so it is not asleep.

**8. `contrapositive`** · reveal
- Screen: the original `LG.ifThen` plays `contrapositive()`: the halves swap, then "not" writes into both in white: "If I do not breathe, then I do not sleep." Then "contrapositive" writes on. Two arrows draw from the original and from the contrapositive into the same (left) diagram; "logically equivalent" writes under the pair.
- Learn: "Swap the halves and deny both: the contrapositive. It draws the same diagram as the original, so the two are logically equivalent."
- Teach: "Swap and deny both."
- Ask: Can a statement be true while its contrapositive is false?
- Answer: No. They draw the same picture, so they are both true or both false.

**9. `inverse`** · reveal
- Screen: a fresh copy of the original plays `inverse()` (deny both, no swap): "If I do not sleep, then I do not breathe." "inverse" writes on; its arrow goes to the right-hand diagram, not the left.
- Learn: "Deny both halves without swapping: the inverse. If I don't sleep, I don't breathe. It fits the converse's picture, not the original's."
- Teach: "Deny both, no swap."
- Ask: Which diagram does the inverse match?
- Answer: The converse's (breathe inside sleep): only there does outside "sleep" force outside "breathe".

**10. `four`** · reveal
- Screen: a 2 × 2 arrangement: left column a → b and not b → not a, bracketed "logically equivalent", beside the left diagram; right column b → a and not a → not b, bracketed, beside the right diagram. Letters in KaTeX, a teal, b gold.
- Learn: "Four statements, two pictures. A statement and its contrapositive share one. The converse and the inverse share the other."
- Teach: "Four statements, two pictures."
- Ask: Which statement always has the same truth as a → b?
- Answer: Its contrapositive, not b → not a.

**11. `confess`** · CONFESSION
- Screen: the Dormouse snores (small "z" strokes rise). In the right-hand diagram the two circles slide together until they coincide: for him, sleeping and breathing are the same set of moments.
- Learn: "I have to confess: for the Dormouse, the converse holds: he sleeps whenever he breathes. A converse can be true; it isn't promised."
- Teach: "The Dormouse's own circles."
- Ask: Why is "if I breathe, I sleep" true for the Dormouse?
- Answer: He sleeps all the time, so whenever he breathes he is asleep. That is a fact about him, not something that follows from the original statement.

**12. `atlantis`** · guess
- Screen: "If you live in Atlantis, then you need a snorkel." at the top (teal / gold), a snorkel drawing; the sorter deals three cards above three bins.
- Learn: "Name each relative of 'If you live in Atlantis, then you need a snorkel.' Sort the three cards."
- Teach: "Sort: converse, inverse, contrapositive."
- Interaction: `W.sorter` bins `conv`, `inv`, `contra`; cards `s1` "If you need a snorkel, you live in Atlantis." (conv), `s2` "If you don't live in Atlantis, you don't need a snorkel." (inv), `s3` "If you don't need a snorkel, you don't live in Atlantis." (contra). Right: `conv`, `inv`, `contra`. Wrong: `conv`, `contra`, `inv`.
- After:
  - Learn after: "Swap only: converse. Deny only: inverse. Swap and deny: contrapositive, the only one that must be true as well."
  - Teach after: "Each card named."
- Ask: Which of the three must be true if the original is?
- Answer: The contrapositive: if you don't need a snorkel, you don't live in Atlantis.

**13. `your-turn`** · guess · YOUR TURN
- Screen: a thermometer draws on; "If your temperature is more than 102 °F, then you have a fever." writes on with a "true" lamp; three option boxes: f1 "If you have a fever, your temperature is more than 102 °F." f2 "If your temperature is not more than 102 °F, you have no fever." f3 "If you have no fever, your temperature is not more than 102 °F."
- Learn: "Your turn. This is true: above 102 °F, you have a fever. Which of these must also be true? Tap one."
- Teach: "Your turn: tap the one that must be true."
- Interaction: `W.options` (`markWrong: true`) ids `f1`, `f2`, `f3`. Right: `f3`. Wrong (tempting): `f2`.
- Tempting wrong answer: the inverse (f2), which sounds like common sense.
- After: the thermometer drops to 101 °F with the word "fever" beside it; f1 and f2 get grey "false" lamps, f3 a white "true" lamp.
  - Learn after (f3): "Right: the contrapositive. No fever means you can't be above 102 °F. The others fail: 101 °F is still a fever."
  - Learn after (f2): "It sounds natural, but 101 °F is still a fever. Not above 102 doesn't mean no fever: the inverse can fail."
  - Learn after (f1): "A fever of 101 °F breaks it: having a fever doesn't mean being above 102 °F. The converse can fail."
  - Teach after: "Only the contrapositive must hold."
- Ask: Which statement must be true?
- Answer: The contrapositive (f3). A 101 °F fever breaks both the converse and the inverse.

**14. `resolve`** · HOOK RESOLVED
- Screen: the tea party again. The Hatter's pair re-flows into "If I eat it, I see it." / "If I see it, I eat it." with "converse" between them; then the girl's pair: "If I say it, I mean it." / "If I mean it, I say it." with "converse".
- Learn: "Back at the table: 'I see what I eat' means if I eat it, I see it. Swapped, it's the converse. Alice's pair is the same trap."
- Teach: "The tea party's pairs, rewritten."
- Ask: How are "I mean what I say" and "I say what I mean" related?
- Answer: They are converses (if I say it, I mean it / if I mean it, I say it). A converse can differ, so the Hatter is right.

**15. `teaser`** · TEASER
- Screen: a figure shouts "Duck!"; one friend crouches, another looks up for a bird.
- Learn: "Next: definitions, the one kind of statement whose converse is always true. And a word that means two things at once."
- Teach: "Next: Definitions."
- Ask: Why might one word get two different reactions?
- Answer: It has two meanings. A definition ties a word to one.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `same-guess` | `clickSel('[data-opt="different"]')` | `clickSel('[data-opt="same"]')` |
| `converse-guess` | `clickSel('[data-opt="false"]')` | `clickSel('[data-opt="true"]')` |
| `outside` | `clickSel('[data-region-anchor="out"]')` | `clickSel('[data-region-anchor="a"]')` |
| `atlantis` | `dragSel('[data-card="s1"]','[data-bin="conv"]')`, then bins `inv`, `contra` | bins `conv`, `contra`, `inv` |
| `your-turn` | `clickSel('[data-opt="f3"]')` | `clickSel('[data-opt="f2"]')` |

**Teacher's guide summary.**
- Big idea: swapping the halves of an if-then (converse) or denying both (inverse) can change its meaning; swapping and denying (contrapositive) never does. Statements that draw the same Euler diagram are logically equivalent. Time: about 14–16 minutes.
- Concepts: *converse* (`dormouse`, `converse-guess`, `two-pictures`); *contrapositive* (`outside`, `contrapositive`: found in the diagram before it is named); *inverse* (`inverse`); *logical equivalence as "same picture"* (`contrapositive`, `four`); *a converse may be true without following* (`confess`); *naming relatives* (`atlantis`).
- Examples: the tea party (predict same or different; resolved as converses); the Dormouse (all four statements drawn); Atlantis (sort three relatives); the 102 °F fever (which must be true).
- Where students go wrong: assuming the converse of a true statement is true; mixing up inverse and contrapositive (ask "did you swap?"); denying only one half; reading "equivalent" as "true" (equivalent statements can both be false).
- Background (beyond the lesson): a → b ≡ ¬b → ¬a. The inverse is the contrapositive of the converse, which is why those two are equivalent. Equivalence means the same truth value in every possible case; the Euler diagram shows that as "the same picture". Later chapters prove many theorems through their contrapositives.

---

### 3.4 `01-4-definitions` — "Definitions"

**Borrowed from the source.**
- Opening scene: a comic strip in which the word "duck" means one thing to one character and another thing to another, and they behave accordingly.
- The text: words with several meanings are usually sorted out by context, but they cause trouble in precise reasoning, so geometry defines its words; a word and its definition mean exactly the same thing. Duck: an aquatic bird with a flat bill and webbed feet, which works in both directions. The converse of a definition is always true; "a if b" and "a only if b" are converses; together, "a if and only if b", "a iff b", a ↔ b; definitions are written in iff form.
- Problems used: New Year's Day → January 1 (a good definition) and New Year's Day → a holiday (not one); dry ice is frozen carbon dioxide (good); a skunk is an animal with black and white fur (not: its converse fails); a ukulele is a musical instrument with four strings (not); an extraterrestrial is a being from a place other than the earth (good); "If it is your birthday, you get presents" vs "Only if it is your birthday do you get presents"; the Lodge of the Chocolate Moose, whose by-laws admit members only if they are crazy about chocolate, and Kermit, who is crazy about chocolate.
- Not used: water polo, marzipan, whodunit, convertible.

**Colors.** The defined word (a) teal, its definition (b) gold; in the birthday pair "birthday" teal, "presents" gold; in the lodge "member" teal, "crazy about chocolate" gold. Truth lamps white/grey.

**Line art.** Three friends (one shouting, one crouching, one looking up), a ball in flight (see Q2); a duck and a goose side by side; a calendar page, fireworks; a spotted dog; a violin; a gift box; a lodge door under a moose-head sign, a figure holding a chocolate bar.

**Beats.**

**2. `duck`** · scene · HOOK
- Screen: three friends draw on. The left one cups his hands; a balloon writes "Duck!". The middle one drops into a crouch; the right one shades his eyes and scans the sky for a bird. A ball arcs across (see Q2).
- Learn: "Someone shouts 'Duck!' One friend drops low. The other looks around for a bird. Same word, two meanings, two reactions."
- Teach: "One word, two reactions."
- Ask: Which meaning did the shouter intend?
- Answer: The verb: get down. The other friend heard the noun, the bird.

**3. `definition`** · reveal
- Screen: the scene shrinks to a corner. A definition card writes on: "duck: an aquatic bird with a flat bill and webbed feet". The word turns teal and the definition gold, and they part slightly with "means exactly" between them.
- Learn: "Reasoning needs words that mean one thing to everyone. So we define them: a duck is an aquatic bird with a flat bill and webbed feet."
- Teach: "A definition of 'duck'."
- Ask: Why do mathematicians define their words?
- Answer: So everyone means exactly the same thing. Small differences in meaning don't matter in conversation but break careful reasoning.

**4. `flip-guess`** · guess
- Screen: `LG.ifThen`: "If an animal is a duck, then it is an aquatic bird with a flat bill and webbed feet." Below it the converse, dimmed, with a "?" lamp: "If an animal is an aquatic bird with a flat bill and webbed feet, then it is a duck."
- Learn: "Turn it around: an aquatic bird with a flat bill and webbed feet is a duck. Must that be true too? Tap one."
- Teach: "Tap: must the converse be true?"
- Interaction: `W.options` ids `must`, `might-not`. Right: `must`. Wrong: `might-not`.
- After: two Euler circles, "duck" (teal) and "aquatic bird, flat bill, webbed feet" (gold), slide together and coincide (`layout: 'same'`); arrows draw both ways.
  - Learn after (right): "For a definition, yes. A word and its definition mean exactly the same thing, so the statement works both ways."
  - Learn after (wrong): "Usually a converse can fail, but not here: a word and its definition mean exactly the same, so it works both ways."
  - Teach after: "Both ways: one circle."
- Ask: Must the converse of a definition be true?
- Answer: Yes. The word and its definition are interchangeable, so either can be the hypothesis.

**5. `new-year`** · reveal
- Screen: two statements write on, each with its converse beneath and a lamp: "If it's New Year's Day, then it's January 1." → converse lamp white "true", tag "good definition". "If it's New Year's Day, then it's a holiday." → converse lamp grey "false"; a calendar page flips to a summer date with fireworks; tag "not a definition".
- Learn: "So test a definition by its converse. 'January 1' passes: it works both ways. 'A holiday' fails: other days are holidays too."
- Teach: "Testing two definitions."
- Ask: Why isn't "New Year's Day is a holiday" a definition?
- Answer: Its converse is false: there are other holidays.

**6. `test-defs`** · guess
- Screen: the sorter deals four cards above two bins.
- Learn: "Sort four definitions. For each, ask: is its converse true too? Tap a bin for each card."
- Teach: "Sort: good definition, or not."
- Interaction: `W.sorter` bins `good` ("good definition"), `not` ("not a definition"); cards `k1` "Dry ice is frozen carbon dioxide." (good), `k2` "A skunk is an animal with black and white fur." (not), `k3` "A ukulele is a musical instrument with four strings." (not), `k4` "An extraterrestrial is a being from somewhere other than Earth." (good). Right: `good`, `not`, `not`, `good`. Wrong: `good` × 4.
- After: a spotted dog draws on beside `k2`, a violin beside `k3`.
  - Learn after: "A spotted dog has black and white fur; a violin has four strings. Those converses fail. Dry ice and the extraterrestrial pass."
  - Teach after: "Counterexamples for the two that fail."
- Ask: What makes the skunk definition fail?
- Answer: Its converse is false: other animals, such as a Dalmatian, have black and white fur.

**7. `birthday`** · guess
- Screen: a gift box draws on; two sentences: "If it's your birthday, then you get presents." / "Only if it's your birthday do you get presents."; two option boxes.
- Learn: "'If it's your birthday, you get presents.' 'Only if it's your birthday do you get presents.' Same meaning? Tap one."
- Teach: "Tap: same or different."
- Interaction: `W.options` ids `same`, `different`. Right: `different`. Wrong: `same`.
- After: two Euler diagrams draw: (1) "birthday" (teal) inside "presents" (gold); (2) "presents" inside "birthday". A gift tagged "a holiday" lands in the gold ring of (1).
  - Learn after: "Different. 'If birthday, presents' puts birthday inside presents. 'Presents only if birthday' puts presents inside birthday."
  - Teach after: "'If' and 'only if' are converses."
- Ask: What does "only if" do to the diagram?
- Answer: "a only if b" means a → b, so a goes inside b. "Presents only if birthday" says presents → birthday, the converse of the first sentence.

**8. `iff`** · reveal
- Screen: the two diagrams slide together into one circle (`layout: 'same'`). Text morphs: "a if b" and "a only if b" join into "a if and only if b", which shortens to "a iff b" and then to the symbol a ↔ b (the double arrow draws). The duck definition re-flows: "An animal is a duck iff it is an aquatic bird with a flat bill and webbed feet."
- Learn: "When both hold, say 'a if and only if b', or 'a iff b', and write a ↔ b. Definitions are written this way."
- Teach: "If and only if."
- Ask: What does a ↔ b mean?
- Answer: Both a → b and b → a.

**9. `confess`** · CONFESSION
- Screen: a goose waddles in beside the duck circle. Three words write next to it in white: "aquatic bird", "flat bill", "webbed feet", each followed by "yes" (white, not a check mark). The goose steps inside the circle.
- Learn: "I have to confess: by our definition, a goose is a duck: aquatic bird, flat bill, webbed feet. A defined word means its definition."
- Teach: "A goose meets the definition."
- Ask: Is the definition wrong, or is the goose a duck?
- Answer: As a definition of the real bird it is too loose. In geometry a defined word means exactly its definition, no more and no less, so definitions are chosen with great care.

**10. `your-turn`** · guess · YOUR TURN
- Screen: a lodge door under a moose-head sign; a plaque writes: "You can become a member only if you are crazy about chocolate." A figure named Kermit holds a chocolate bar. Two option boxes.
- Learn: "Your turn. You can join the Chocolate Moose Lodge only if you're crazy about chocolate. Kermit is. Must they let him in?"
- Teach: "Your turn: must they let Kermit in?"
- Interaction: `W.options` (`markWrong: true`) ids `must`, `may-refuse`. Right: `may-refuse`. Wrong (tempting): `must`.
- Tempting wrong answer: "They must let him join", reading "only if" as "if".
- After: `LG.euler`: "member" (teal) inside "crazy about chocolate" (gold); Kermit's token lands in the gold ring with "member?" beside it.
  - Learn after (right): "Right. 'Only if' puts members inside chocolate lovers. Kermit is a chocolate lover, but that alone doesn't make him a member."
  - Learn after (wrong): "Tempting, but 'only if' is one-way: every member loves chocolate, not every chocolate lover is a member. They may say no."
  - Teach after: "Members sit inside chocolate lovers."
- Ask: Must the lodge accept Kermit?
- Answer: No. The by-law says member → crazy about chocolate. Kermit meets the conclusion, not the hypothesis; "must admit him" reads the rule backwards.

**11. `resolve`** · HOOK RESOLVED
- Screen: back to the three friends. Two tags write over the two listeners: "duck (verb): get down" and "duck (noun): a bird". The noun tag connects to the duck definition card, now in iff form.
- Learn: "Back to 'Duck!': one word, two meanings, two reactions. Geometry won't allow that. Each word gets one meaning, written as an iff."
- Teach: "The two meanings, labeled."
- Ask: Why does geometry write definitions as iff statements?
- Answer: The word and its definition must be interchangeable, so a proof can use either direction.

**12. `teaser`** · TEASER
- Screen: a courtroom outline; a board writes "The culprit is color-blind."; two suspect cards.
- Learn: "Next: a trial. The culprit is color-blind, and so is one suspect. Must the jury convict? Some deductions hold; some only seem to."
- Teach: "Next: Valid and Invalid Deductions."
- Ask: Does being color-blind make a suspect guilty?
- Answer: Not by itself. The next lesson shows why.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `flip-guess` | `clickSel('[data-opt="must"]')` | `clickSel('[data-opt="might-not"]')` |
| `test-defs` | `dragSel('[data-card="k1"]','[data-bin="good"]')`, then bins `not`, `not`, `good` | bins `good` × 4 |
| `birthday` | `clickSel('[data-opt="different"]')` | `clickSel('[data-opt="same"]')` |
| `your-turn` | `clickSel('[data-opt="may-refuse"]')` | `clickSel('[data-opt="must"]')` |

**Teacher's guide summary.**
- Big idea: in geometry a word and its definition mean exactly the same thing, so a definition works in both directions, and is written "a iff b". A true statement whose converse fails is not a definition. Time: about 12–14 minutes.
- Concepts: *words with two meanings* (`duck`, `resolve`); *a definition means exactly the word* (`definition`, `flip-guess`); *testing a definition by its converse* (`new-year`, `test-defs`); *"if" versus "only if"* (`birthday`, `your-turn`); *iff and ↔* (`iff`); *definitions are chosen, and then taken exactly* (`confess`).
- Examples: "Duck!" (two reactions); the duck definition (both ways); New Year's Day (one good, one not); four definitions sorted; birthday presents; the Chocolate Moose Lodge.
- Where students go wrong: reading "a only if b" as "b → a" (draw it: a goes inside); calling any true statement a definition (test the converse); "Kermit must be admitted"; objecting that the goose breaks the definition (it does, as zoology; that is the point of the confession).
- Background (beyond the lesson): a logical definition is an abbreviation: the defined word can always be replaced by its definition, which is why the iff holds. "a only if b" makes b a *necessary* condition for a; "a if b" makes b *sufficient*; "iff" is necessary and sufficient. The Humpty Dumpty quote at the start comes from *Through the Looking-Glass*, chapter 6.

---

### 3.5 `01-5-valid-and-invalid-deductions` — "Valid and Invalid Deductions"

**Borrowed from the source.**
- Opening scene: a trial. It is established that whoever committed the crime is color-blind; the main suspects are Mr. Black and Miss White. The prosecutor proves Mr. Black is color-blind: must the jury find him guilty? Miss White's lawyer proves she is not color-blind: must she be innocent?
- The text: the Euler diagram of "if a person is guilty, then he or she is color-blind"; where each suspect belongs (Mr. Black: can't tell; Miss White: outside both). Folding each argument into one if-then: Mr. Black's is the converse of the fact (not a valid deduction), Miss White's is the contrapositive (valid). The patterns a → b, a ∴ b and a → b, not b ∴ not a are valid; a → b, b ∴ a is the converse error; a → b, not a ∴ not b is the inverse error.
- Problems used: seeing spots before your eyes and looking at a leopard (converse error); all moths and candle flames (inverse error); the White Elephant Memory School and forgetful Eloise (valid); a forgotten pencil you may borrow (valid); students stop paying attention if the class is boring (inverse error).
- Not used: the hair-cream commercial, the soft drinks, the station-wagon advertisement.

**Colors.** "Guilty" (a) teal, "color-blind" (b) gold, in the fact, the circles and the pattern letters. Suspect tokens white with their names. "valid" white, "invalid" grey (never green/red).

**Line art.** A courtroom: bench, jury box of simple heads, a board, two suspect cards; a stamp; a classroom with desks and a clock near noon.

**Beats.**

**2. `trial`** · scene · HOOK
- Screen: the courtroom draws on; the two suspect cards slide in, "Mr. Black" and "Miss White"; the board writes: "Whoever committed the crime is color-blind."
- Learn: "A trial. The court has proved one fact: whoever committed the crime is color-blind. Two main suspects: Mr. Black and Miss White."
- Teach: "The trial and its one fact."
- Ask: What has the court established?
- Answer: If a person is guilty, then he or she is color-blind.

**3. `black-guess`** · guess
- Screen: a stamp lands on Mr. Black's card: "color-blind". Two option boxes.
- Learn: "The prosecutor proves Mr. Black is color-blind. Must the jury find him guilty? Tap your verdict."
- Teach: "Tap a verdict for Mr. Black."
- Interaction: `W.options` ids `guilty`, `not-necessarily`. Right: `not-necessarily`. Wrong: `guilty`.
- After: pick stays yellow, ✓ if right; no diagram yet.
  - Learn after (right): "Not necessarily. Plenty of innocent people are color-blind too. Let's draw it."
  - Learn after (wrong): "Most juries would lean that way. But plenty of innocent people are color-blind too. Let's draw it."
  - Teach after: "Mr. Black: let's draw it."
- Ask: Must the jury find Mr. Black guilty?
- Answer: No. Being color-blind is consistent with guilt but does not prove it.

**4. `euler`** · reveal
- Screen: the fact re-flows as `LG.ifThen`: "If a person is guilty, then he or she is color-blind." `LG.euler` (nested): "color-blind" (gold) draws, then "guilty" (teal) inside it.
- Learn: "Draw the fact. Everyone guilty is color-blind, so the guilty circle sits inside the color-blind circle."
- Teach: "The fact as circles."
- Ask: Why does "guilty" go inside?
- Answer: It is the hypothesis: whoever is guilty is also color-blind.

**5. `place-black`** · guess
- Screen: Mr. Black's card hovers beside the diagram.
- Learn: "Mr. Black is color-blind. Tap where he belongs in the diagram."
- Teach: "Tap where Mr. Black belongs."
- Interaction: `euler.regionChoice()`, regions `a` (guilty), `b` (color-blind ring), `out`. Right: `b` or `a` (both are inside the color-blind circle). Wrong: `out`. Walkthrough right: anchor `b`; wrong: anchor `out`.
- After: Mr. Black's token splits (`ghost`) into two dashed blue copies, one in `a` and one in `b`, each with "?"; ✓ if the tap was inside the gold circle.
  - Learn after: "He's somewhere inside the color-blind circle. Inside 'guilty', or just outside it? The diagram allows both. No verdict."
  - Teach after: "Two places he could be."
- Ask: Where does Mr. Black belong?
- Answer: Somewhere in the color-blind circle; the diagram cannot say whether he is in the guilty circle.

**6. `place-white`** · guess
- Screen: Miss White's card with a stamp "not color-blind".
- Learn: "Miss White's lawyer proves she is not color-blind. Tap where she belongs."
- Teach: "Tap where Miss White belongs."
- Interaction: `euler.regionChoice()`. Right: `out`. Wrong: `a`.
- After: the outside shades blue; her token settles there; the teal circle pulses once: she cannot be inside it.
  - Learn after: "Outside the color-blind circle, so outside the guilty circle too. Miss White is not guilty: that verdict is forced."
  - Teach after: "Miss White: outside both."
- Ask: Where does Miss White belong?
- Answer: Outside both circles, so she is not guilty.

**7. `two-arguments`** · reveal
- Screen: both arguments write on as three lines (left: Mr. Black's, right: Miss White's). In each, lines 2 and 3 fold together into one if-then: left "If a person is color-blind, then he or she is guilty." with "converse" beneath; right "If a person is not color-blind, then he or she is not guilty." with "contrapositive".
- Learn: "Fold each argument into one if-then. Mr. Black's becomes the converse of the fact. Miss White's becomes its contrapositive."
- Teach: "Each argument folded into one."
- Ask: Which argument rests on a statement equivalent to the fact?
- Answer: Miss White's: the contrapositive is equivalent. Mr. Black's rests on the converse, which may be false.

**8. `patterns`** · reveal
- Screen: four small Euler diagrams draw on in turn (2 × 2 on wide stages, a column on phones), each with its pattern in KaTeX and a white dot: (1) a → b, a ∴ b, dot inside a, therefore inside b; (2) a → b, b ∴ a, the dot in b could sit in the ring; (3) a → b, not a ∴ not b, the dot outside a could sit in the ring; (4) a → b, not b ∴ not a, the dot outside b is outside a. After each dot moves, its word writes: "valid", "converse error", "inverse error", "valid".
- Learn: "Four patterns. Two always work: a, so b; and not b, so not a. The other two make the converse error and the inverse error."
- Teach: "Four patterns of argument."
- Ask: Which pattern did the prosecutor use against Mr. Black?
- Answer: a → b, b, therefore a: the converse error.

**9. `confess`** · CONFESSION
- Screen: back to Mr. Black's two ghost tokens; the one inside "guilty" brightens.
- Learn: "I have to confess: 'invalid' doesn't mean Mr. Black is innocent. He might be guilty. It means this evidence can't prove it."
- Teach: "Invalid is not the same as false."
- Ask: If an argument is invalid, is its conclusion false?
- Answer: Not necessarily. Invalid means the conclusion doesn't follow from the premises; it may still happen to be true.

**10. `sort-args`** · guess
- Screen: the sorter deals four argument cards (three short lines each) above three bins.
- Learn: "Judge four arguments. Is each one valid, or does it make the converse error or the inverse error? Sort them."
- Teach: "Sort each argument."
- Interaction: `W.sorter` bins `valid`, `converse`, `inverse`; cards (tags in brackets):
  - `a1` "If you see spots before your eyes, you're looking at a leopard. You're looking at a leopard. So you see spots." [leopard] (converse)
  - `a2` "All moths are drawn to candle flames. This insect isn't a moth. So it isn't drawn to them." [moths] (inverse)
  - `a3` "No White Elephant Memory School graduate ever forgets. Eloise forgets everything. So she never graduated there." [Eloise] (valid)
  - `a4` "If you forgot your pencil, you may borrow mine. You forgot it. So you may borrow mine." [pencil] (valid)
  - Right: `converse`, `inverse`, `valid`, `valid`. Wrong: `valid` × 4.
- After:
  - Learn after: "The leopard turns the statement around: converse error. The moth denies the hypothesis: inverse error. Eloise and the pencil are valid."
  - Teach after: "Each argument sorted."
- Ask: Which pattern does the Eloise argument follow?
- Answer: a → b, not b, therefore not a (graduate → never forgets; she forgets; so not a graduate): valid.

**11. `your-turn`** · guess · YOUR TURN
- Screen: a classroom draws on, the clock just before noon; the argument writes on: "The students will stop paying attention if the class is boring. This class isn't boring. So the students will pay attention." Three option boxes.
- Learn: "Your turn. Students stop paying attention if the class is boring. This class isn't boring. So they'll pay attention. Valid?"
- Teach: "Your turn: judge the classroom argument."
- Interaction: `W.options` (`markWrong: true`) ids `valid`, `converse`, `inverse`. Right: `inverse`. Wrong (tempting): `valid`.
- Tempting wrong answer: "valid", because the conclusion sounds fair.
- After: Euler: "boring" (teal) inside "stop paying attention" (gold); "this class" token outside teal, with a dashed blue copy in the gold ring labeled "just before lunch".
  - Learn after (right): "Right: the inverse error. Not boring doesn't rule out drifting off. It could be just before lunch."
  - Learn after (valid): "It sounds fair, which is why it's tempting. But students drift for other reasons. Not boring doesn't force attention: inverse error."
  - Learn after (converse): "Invalid, yes, but it denies the hypothesis rather than swapping: 'not boring, so not drifting'. That's the inverse error."
  - Teach after: "The inverse error."
- Ask: Is the argument valid?
- Answer: No. Its pattern is a → b, not a, therefore not b: the inverse error. A class that isn't boring can still lose attention.

**12. `resolve`** · HOOK RESOLVED
- Screen: the courtroom; verdict cards slide over the suspects: Miss White "not guilty: it follows"; Mr. Black "no verdict from this evidence".
- Learn: "The verdicts. Miss White is cleared, because that deduction is valid. Mr. Black's color blindness proves nothing on its own."
- Teach: "The two verdicts."
- Ask: What more would the prosecutor need?
- Answer: Evidence that singles Mr. Black out; color blindness only puts him in a crowd.

**13. `teaser`** · TEASER
- Screen: a flower bed with a few large flowers with tiny faces; two if-thens fade in: "too-soft bed → sleepy flowers" and "sleepy flowers → silent flowers", then "?".
- Learn: "Next: chain two if-thens together. A talking flower in a looking-glass garden explains why other gardens are so quiet."
- Teach: "Next: Arguments with Two Premises."
- Ask: If soft beds make flowers sleepy and sleepy flowers don't talk, what follows?
- Answer: Flowers in soft beds don't talk. The next lesson shows why that must follow.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `black-guess` | `clickSel('[data-opt="not-necessarily"]')` | `clickSel('[data-opt="guilty"]')` |
| `place-black` | `clickSel('[data-region-anchor="b"]')` | `clickSel('[data-region-anchor="out"]')` |
| `place-white` | `clickSel('[data-region-anchor="out"]')` | `clickSel('[data-region-anchor="a"]')` |
| `sort-args` | `dragSel('[data-card="a1"]','[data-bin="converse"]')`, then bins `inverse`, `valid`, `valid` | bins `valid` × 4 |
| `your-turn` | `clickSel('[data-opt="inverse"]')` | `clickSel('[data-opt="valid"]')` |

**Teacher's guide summary.**
- Big idea: a deduction is valid when its conclusion is forced by its premises. With a → b, two patterns are valid (a so b; not b so not a) and two are errors (b so a: the converse error; not a so not b: the inverse error). Time: about 13–15 minutes.
- Concepts: *validity checked with an Euler diagram* (`euler`, `place-black`, `place-white`); *folding an argument into one if-then* (`two-arguments`); *the four patterns and the two named errors* (`patterns`, `sort-args`, `your-turn`); *invalid is not false* (`confess`).
- Examples: the trial (two verdicts predicted, then placed in the diagram); leopard, moths, Eloise, pencil (sorted); the classroom (judged).
- Where students go wrong: the converse error (Mr. Black, the leopard); the inverse error (the moths, the classroom); "invalid means the conclusion is false"; "valid means the conclusion is true" (only if the premises are true).
- Background (beyond the lesson): the valid patterns are traditionally called *modus ponens* and *modus tollens*; the errors are *affirming the consequent* and *denying the antecedent*. Validity belongs to the form: every argument with a valid form is valid, whatever its subject. An Euler diagram tests a form by looking for a picture where the premises hold and the conclusion fails.

---

### 3.6 `01-6-arguments-with-two-premises` — "Arguments with Two Premises"

**Borrowed from the source.**
- Opening scene: in the looking-glass garden, Alice asks how the flowers can talk when flowers in other gardens never do. The Tiger-Lily tells her to feel the ground; it is very hard. In most gardens, says the Lily, the beds are made too soft, so the flowers are always asleep. (A wry aside: some flowers might not talk even awake.)
- The text: the Lily's argument as three if-thens (soft bed → asleep; asleep → don't talk; therefore soft bed → don't talk); premises and conclusion; the two Euler diagrams combined, the middle circle omitted; the syllogism a → b, b → c, therefore a → c; true premises give a true conclusion, false premises may not, but the reasoning can still be valid: if you live in Whangamata, you live in Auckland; if in Auckland, then in New Zealand; so Whangamata → New Zealand, valid without an atlas.
- Problems used: which pairs of premises form a syllogism (a → b with a → c; and others); the Who's Who pair (Who's Who → know what's what; not sure where's where → don't know what's what), solved by a contrapositive; Captain Spaulding (in the jungle → can't play cards; too many cheetahs → can't play cards: no conclusion); breadcrumbs are better than nothing, nothing is better than a really good steak, so breadcrumbs are better than steak.
- Not used: the Hitchcock movie example, the dizzy duck, Indian-head pennies, Waikiki, donkeys, batters, shoplifting, the clock, the speeding-bullet pair, April Fools' soldiers, the restaurant mint, California earthquakes.

**Colors.** "The bed is too soft" (a) teal, "the flowers are asleep" (b) gold, "they don't talk" (c) pink; in every later example the same letters keep these colors (first term teal, middle gold, last pink). Lamps white/grey (`LG.truth`).

**Line art.** A flower bed with five tall flowers with small faces (one lily, taller), a kneeling girl with a hand on the ground; a map outline with three nested place labels; a jungle with a pith helmet and a deck of cards; a slice of bread and a steak on plates.

**Beats.**

**2. `garden`** · scene · HOOK
- Screen: the flower bed draws on, then the girl. Balloons write on in turn: "How can you all talk? Flowers never talk in other gardens." / "Feel the ground." / "It's very hard. So?" / "Most gardens make the beds too soft. The flowers there are always asleep."
- Learn: "In a looking-glass garden, Alice asks why the flowers can talk. Feel the ground, says the Tiger-Lily. Other gardens' beds are too soft."
- Teach: "Alice and the talking flowers."
- Ask: What is the Tiger-Lily's explanation?
- Answer: Soft beds keep flowers asleep, and sleeping flowers don't talk; this bed is hard.

**3. `lily-argument`** · reveal
- Screen: the balloons fold into two `LG.ifThen` lines: "If the bed is too soft, the flowers are asleep." (a teal, b gold) and "If the flowers are asleep, they don't talk." (b gold, c pink). The gold phrase pulses in both lines.
- Learn: "Her reasoning, as two if-thens. If the bed is too soft, the flowers are asleep. If the flowers are asleep, they don't talk."
- Teach: "The Lily's two if-thens."
- Ask: Which phrase appears in both statements?
- Answer: "The flowers are asleep": the conclusion of the first and the hypothesis of the second.

**4. `follows-guess`** · guess
- Screen: a third line writes on below a rule: "So: if the bed is too soft, the flowers don't talk." (teal, pink). Two option boxes.
- Learn: "Suppose both if-thens are true. Must this third one be true too? Tap your answer."
- Teach: "Tap: must the third one hold?"
- Interaction: `W.options` ids `must` ("It must be true."), `not-necessarily` ("Not necessarily."). Right: `must`. Wrong: `not-necessarily`.
- After: the pick stays yellow; ✓ if right; the right box framed blue.
  - Learn after (right): "It must. Let's see why with circles."
  - Learn after (wrong): "It feels like a leap, but it's forced. Let's see why with circles."
  - Teach after: "It must hold. Now the circles."
- Ask: If both premises are true, must the conclusion be true?
- Answer: Yes.

**5. `combine`** · reveal
- Screen: two `LG.euler` diagrams draw side by side: soft (teal) inside asleep (gold); asleep (gold) inside don't talk (pink). They slide together until the two gold circles coincide (`morph` to nested3). Then the gold circle fades to a dashed grey ghost and away, leaving teal inside pink.
- Learn: "Draw each if-then. The asleep circles are the same circle, so the pictures merge. Remove the middle one: soft beds sit inside silence."
- Teach: "Two diagrams merge; the middle goes."
- Ask: Why can the gold circle be removed?
- Answer: It only connects the other two. Teal inside gold inside pink means teal is inside pink.

**6. `syllogism`** · reveal
- Screen: `LG.chain` with the two premises (teal, gold, pink); `relabel` turns them into a → b, b → c; the chain `collapse`s to a → c. Labels write under the lines: "premise", "premise", "conclusion"; then the word "syllogism" writes beside the whole.
- Learn: "Two premises, one conclusion. When one premise ends where the next begins, a → b and b → c give a → c. That's a syllogism."
- Teach: "Premises, conclusion, syllogism."
- Ask: What must be true of two premises for them to form a syllogism?
- Answer: The conclusion of one must be the hypothesis of the other.

**7. `which-pairs`** · guess
- Screen: the sorter deals four pairs of premises (KaTeX, colored letters) above two bins.
- Learn: "Which pairs of premises chain into a syllogism? Sort them."
- Teach: "Sort the pairs."
- Interaction: `W.sorter` (cards with `tex: true`) bins `syl` ("chains"), `no` ("doesn't chain"); cards:
  - `p1` "a → b, b → c" (syl)
  - `p2` "a → b, a → c" (no)
  - `p3` "a → c, b → c" (no)
  - `p4` "b → c, a → b" (syl)
  - Right: `syl`, `no`, `no`, `syl`. Wrong: `syl`, `syl`, `syl`, `no`.
- After: `p4` swaps its two halves to read a → b, b → c; the two "no" cards show their shared letter in a grey ring.
  - Learn after: "A pair chains only when one conclusion is the other's hypothesis. The last pair does, read in the other order."
  - Teach after: "Pairs that chain."
- Ask: Why do a → b and a → c not chain?
- Answer: They share a hypothesis, not a link from one conclusion to the next hypothesis; nothing follows about b and c.

**8. `whangamata`** · reveal
- Screen: three nested map outlines draw on, labeled in white: "Whangamata", "Auckland", "New Zealand", with the circles' colors teal, gold, pink. The argument writes beside it as a chain and collapses: "If you live in Whangamata, you live in New Zealand."
- Learn: "Try a syllogism about places. Live in Whangamata, then you live in Auckland. Live in Auckland, then New Zealand. So: New Zealand."
- Teach: "A syllogism about places."
- Ask: Is this argument valid?
- Answer: Yes: it has the form a → b, b → c, therefore a → c.

**9. `confess`** · CONFESSION
- Screen: an atlas page draws on beside the diagram: Whangamata sits outside the Auckland region. A lamp (`LG.truth`) beside premise 1 turns grey hollow "false"; the conclusion's lamp stays white. The word "valid" stays under the chain.
- Learn: "I have to confess: the first premise is false; Whangamata isn't in Auckland. The argument is still valid: validity is about form."
- Teach: "A false premise, a valid argument."
- Ask: Can a valid argument have a false premise?
- Answer: Yes. Valid means the conclusion follows; whether it is true depends on the premises too. Here the conclusion happens to be true anyway.

**10. `who-guess`** · guess
- Screen: two premises write on: "If your name is in Who's Who, then you know what's what." and "If you're not sure of where's where, then you don't know what's what." Two option boxes.
- Learn: "These two don't chain as written: the second ends where the first ends. Is there any conclusion? Tap your answer."
- Teach: "Tap: is there a conclusion?"
- Interaction: `W.options` ids `none` ("No conclusion."), `flip` ("Yes, after rewriting one."). Right: `flip`. Wrong: `none`.
- After: the two premises are an `LG.chain` shown with `arrows: false`; the second `flip`s in place (↺ mark) to "If you know what's what, then you're sure of where's where."; `link()` draws the arrow and the chain `collapse`s: "If your name is in Who's Who, you're sure of where's where."
  - Learn after (right): "Yes. Swap the second for its contrapositive, which says the same thing, and now they chain."
  - Learn after (wrong): "There is one. Swap the second for its contrapositive, which says the same thing, and now they chain."
  - Teach after: "The contrapositive makes them chain."
- Ask: What does the pair prove?
- Answer: If your name is in Who's Who, then you are sure of where's where.

**11. `your-turn`** · guess · YOUR TURN
- Screen: a jungle edge draws on, a pith helmet, a fanned deck of cards, a pair of spotted eyes in the leaves. Premises: "If Captain Spaulding is in the jungle, he can't play cards." and "Captain Spaulding can't play cards if there are too many cheetahs." Three option boxes.
- Learn: "Your turn. In the jungle, Captain Spaulding can't play cards. With too many cheetahs, he can't play cards. What follows?"
- Teach: "Your turn: what follows?"
- Interaction: `W.options` (`markWrong: true`) ids `o1` ("If he's in the jungle, there are too many cheetahs."), `o2` ("If there are too many cheetahs, he's in the jungle."), `o3` ("No conclusion."). Right: `o3`. Wrong (tempting): `o1`.
- Tempting wrong answer: `o1`, because both premises end in "can't play cards", which looks like a link.
- After: `LG.euler`: "can't play cards" (pink) holds "jungle" (teal) and "too many cheetahs" (gold); the two inner circles slide apart, then overlap, then apart (`morph` 'side' and back): the premises allow both pictures.
  - Learn after (right): "Right. Both premises end in the same place; neither leads into the other. The circles can sit apart or overlap. Nothing follows."
  - Learn after (o1): "Tempting: they share a phrase. But both end there, so neither leads into the other. The circles can sit apart. Nothing follows."
  - Learn after (o2): "That reads a link that isn't there. Both premises end in 'can't play cards'; neither leads into the other. Nothing follows."
  - Teach after: "Both end in the same place."
- Ask: Can a conclusion be drawn?
- Answer: No. The premises have the form a → c, b → c; there is no link from a to b or from b to a. (The cheetahs are a pun on "cheaters".)

**12. `breadcrumbs`** · guess
- Screen: a plate with a slice of bread, an empty plate, a plate with a steak. The argument writes on: "Breadcrumbs are better than nothing. Nothing is better than a really good steak. So breadcrumbs are better than a really good steak." Three option boxes.
- Learn: "It has a syllogism's shape, yet nobody believes the conclusion. What went wrong? Tap your answer."
- Teach: "Tap what went wrong."
- Interaction: `W.options` ids `false-premise` ("A premise is false."), `two-meanings` ("'Nothing' means two things."), `valid-true` ("Nothing: it's valid, so it's true."). Right: `two-meanings`. Wrong: `false-premise`.
- After: the two "nothing"s lift out and rewrite as if-thens: "If you have breadcrumbs, you're better off than with an empty plate." / "If a food is better than a really good steak, it doesn't exist." The middle terms no longer match; the chain link snaps (grey).
  - Learn after (right): "Yes. In one, 'nothing' is an empty plate. In the other, it means no food at all beats steak. The middle terms don't match."
  - Learn after (other): "Both premises are believable. The trick is 'nothing': an empty plate in one, 'no food at all' in the other. The terms differ."
  - Teach after: "Two meanings of 'nothing'."
- Ask: Why isn't this a syllogism?
- Answer: Written as if-thens, the conclusion of the first premise is not the hypothesis of the second: "nothing" is used in two senses.

**13. `resolve`** · HOOK RESOLVED
- Screen: back to the garden; the Lily's syllogism under it with "valid"; a sleeping flower in a soft bed far away, and the hard-bed flowers talking.
- Learn: "Back to the garden. The Tiger-Lily's argument is a syllogism, so it's valid. Whether soft beds keep flowers quiet is another story."
- Teach: "The Lily's argument: valid."
- Ask: Does a valid argument make its conclusion true?
- Answer: Only if its premises are true.

**14. `teaser`** · TEASER
- Screen: a few parts of a contraption draw on: a wheelbarrow handle, a pulley, a wheel with a boot on it, then "…" and a fan at the end.
- Learn: "Next: not two premises but six, each setting off the next, like the parts of a ridiculous machine."
- Teach: "Next: Direct Proof."
- Ask: How many links can a chain of if-thens have?
- Answer: As many as you like; the next lesson builds a long one.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `follows-guess` | `clickSel('[data-opt="must"]')` | `clickSel('[data-opt="not-necessarily"]')` |
| `which-pairs` | `dragSel('[data-card="p1"]','[data-bin="syl"]')`, then bins `no`, `no`, `syl` | bins `syl`, `syl`, `syl`, `no` |
| `who-guess` | `clickSel('[data-opt="flip"]')` | `clickSel('[data-opt="none"]')` |
| `your-turn` | `clickSel('[data-opt="o3"]')` | `clickSel('[data-opt="o1"]')` |
| `breadcrumbs` | `clickSel('[data-opt="two-meanings"]')` | `clickSel('[data-opt="false-premise"]')` |

**Teacher's guide summary.**
- Big idea: two if-thens chain when the conclusion of one is the hypothesis of the other: a → b, b → c, therefore a → c (a syllogism). The argument is valid whatever the facts; true premises guarantee a true conclusion. Time: about 14–16 minutes.
- Concepts: *premises and conclusion* (`lily-argument`, `syllogism`); *why the chain works, with circles* (`combine`); *which pairs chain* (`which-pairs`, `your-turn`); *validity is form, not facts* (`whangamata`, `confess`); *a contrapositive can make a pair chain* (`who-guess`); *the middle term must mean the same thing* (`breadcrumbs`).
- Examples: the Tiger-Lily (predicted, then shown with circles); Whangamata (valid with a false premise); Who's Who (a contrapositive rescues it); Captain Spaulding (no conclusion); breadcrumbs and steak (a word with two meanings).
- Where students go wrong: chaining two premises that share a conclusion (Spaulding) or a hypothesis (a → b, a → c); thinking a false premise makes an argument invalid; missing that a contrapositive can be swapped in; not noticing a middle term that changes meaning.
- Background (beyond the lesson): this pattern is often called the *hypothetical syllogism*; the classical syllogism in the form "all A are B, all B are C, so all A are C" was nicknamed *Barbara* by medieval logicians. A middle term used in two senses is the *fallacy of equivocation*. Captain Spaulding is the explorer in the Marx Brothers' *Animal Crackers* (1930). The atlas fact (Whangamata is a Coromandel town in the Waikato region) is ours, not the source's.

---

### 3.7 `01-7-direct-proof` — "Direct Proof: Arguments with Several Premises"

**Borrowed from the source.**
- Opening scene: a famously ridiculous machine for keeping cool. The man pushes a wheelbarrow; a pulley turns a kicking wheel; the kicked bear, annoyed, eats a doll; that pulls a string to a toy bird, which asks "Do you love me?"; a love-bird nods its head; the nodding works a fan that blows a breeze on the man's face.
- The text: the machine as six if-thens in which each conclusion is the next hypothesis; with letters, a → b, b → c, …, f → g, so a → g ("if the man pushes the wheelbarrow, the fan blows a breeze on his face"); this is a direct proof; the six statements are its premises, the last its conclusion, which can be called a theorem. A theorem is a statement proved by reasoning deductively from already accepted statements.
- Problems used: the eclipse theorem with missing statements (total eclipse → sky dark → … → crickets chirp → … → temperature found without a thermometer); the Dallas statements to put in order (Dallas → plane → airport → cabs lined up → yellow rows of taxis); a scrambled proof by Lewis Carroll (babies are illogical; nobody who can manage a crocodile is despised; illogical persons are despised; so babies cannot manage crocodiles); the driver's five beliefs about cars and the cheap front-wheel drive.
- Not used: the 3-D movie, the power cut, the lunar mice, Sherlock Holmes, the Great Pumpkin proof, the last-problem joke.

**Colors.** The theorem's hypothesis (the first link, "a") teal; its conclusion (the last link) gold; every middle link white. In the driver puzzle: "front-wheel drive" teal, "high-priced" gold. Flipped links show the ↺ mark in white.

**Line art.** The machine, drawn new and left to right as one long strip: a man in a chair holding wheelbarrow handles, a rope over a pulley, a wheel with boots on spokes, a bear, a doll, a string up to a toy bird on a perch, a love-bird beside it, a fan on a hinge; then an eclipse (sun, moon disc, dark sky), a cricket, a thermometer crossed out; a plane, an airport, a row of cabs; a baby and a crocodile; a small car with labels.

**Beats.**

**2. `machine`** · scene · HOOK
- Screen: the machine draws on part by part, left to right, still. The camera pans across it on narrow stages, so each part is drawn large enough to read.
- Learn: "A machine for keeping cool. Push the wheelbarrow, and a pulley, a kicking wheel, a bear, two birds and a fan do the rest."
- Teach: "A machine for keeping cool."
- Ask: What does the man have to do to get a breeze?
- Answer: Push the wheelbarrow; the machine does the rest.

**3. `run`** · reveal
- Screen: the wheelbarrow moves; a pulse (`ShowPassingFlash`) runs along the rope; the wheel turns and kicks; the bear frowns and eats the doll; the string tightens; the toy bird's balloon "Do you love me?"; the love-bird nods; the fan swings; breeze lines reach the man's face. Each part flashes as it acts.
- Learn: "Watch it run. Each part sets off the next: wheel, bear, string, toy bird, love-bird, fan. The breeze reaches the man's face."
- Teach: "The machine runs."
- Ask: How many steps are there between the push and the breeze?
- Answer: Six cause-and-effect steps.

**4. `sure-guess`** · guess
- Screen: the machine resets. Two option boxes.
- Learn: "Without trying it, can you be sure a push will always bring a breeze? Tap your answer."
- Teach: "Tap: can you be sure?"
- Interaction: `W.options` ids `links` ("Yes, if every step always works."), `tests` ("Only by testing it many times."). Right: `links`. Wrong: `tests`.
- After: each part gets a small white tick in turn, left to right.
  - Learn after (right): "Yes. If every step is certain, the first event forces the last, every time. That's what a proof does."
  - Learn after (wrong): "Testing is induction: it makes the breeze likely, not sure. If every step is certain, the push forces the breeze."
  - Teach after: "Certain steps make a sure result."
- Ask: What would make the result certain?
- Answer: Every step being certain: if each event always causes the next, the push always causes the breeze.

**5. `links`** · reveal
- Screen: the machine shrinks to a strip at the top; below it `LG.chain` writes six if-thens (snake layout on wide stages, column on phones): "If the man pushes the wheelbarrow, the pulley turns the kicking wheel." … "If the love-bird nods, the fan blows a breeze on the man's face." Each matching conclusion/hypothesis pair flashes as the next link writes on.
- Learn: "Write it as if-thens. Each conclusion is the next hypothesis, so six statements link into one chain."
- Teach: "Six linked if-thens."
- Ask: What do neighboring statements have in common?
- Answer: The conclusion of each is the hypothesis of the next.

**6. `letters`** · reveal
- Screen: the chain `relabel`s to letters: a → b, b → c, c → d, d → e, e → f, f → g, with a teal and g gold. The middle letters fade; the chain `collapse`s to a → g, which `relabel`s back to words: "If the man pushes the wheelbarrow, the fan blows a breeze on his face."
- Learn: "Name each event with a letter: a → b, b → c, on to f → g. The middle letters drop out, leaving a → g: push, and get a breeze."
- Teach: "Six links collapse to a → g."
- Ask: What is the conclusion in words?
- Answer: If the man pushes the wheelbarrow, the fan blows a breeze on his face.

**7. `theorem`** · reveal
- Screen: a bracket labels the six links "premises" and a → g "conclusion"; the word "theorem" writes beside the conclusion; "direct proof" writes over the whole.
- Learn: "Six premises; a → g is the conclusion. A statement proved by deduction from accepted ones is a theorem. This is a direct proof."
- Teach: "Premises, theorem, direct proof."
- Ask: What is a theorem?
- Answer: A statement proved by reasoning deductively from statements already accepted.

**8. `missing`** · guess
- Screen: a new theorem writes on: "If there is a total eclipse of the sun, the temperature can be found without a thermometer." Below, its proof as a chain with one empty dashed slot: eclipse → sky dark → [ ? ] → crickets start chirping → temperature can be estimated by counting chirps → found without a thermometer. A small eclipse and a cricket draw on. Three option boxes.
- Learn: "A proof with a link missing. Which statement fills the gap? Tap it."
- Teach: "Tap the missing link."
- Interaction: `W.options` ids `m1` ("If the sky becomes dark, the crickets think it's night."), `m2` ("If the sky becomes dark, the temperature drops."), `m3` ("If the crickets chirp, the sun comes back."). Right: `m1`. Wrong: `m2`.
- After: the right statement slides into the slot (blue frame); the matching halves on either side flash.
  - Learn after (right): "Yes. It must start with 'sky dark' and end with 'crickets think it's night', so it hooks onto both neighbors."
  - Learn after (other): "True or not, it doesn't connect. The gap needs a statement that starts with 'sky dark' and ends with 'crickets think it's night'."
  - Teach after: "The link must hook both neighbors."
- Ask: How do you know what the missing statement must say?
- Answer: Its hypothesis must be the conclusion before it, and its conclusion must be the hypothesis after it.

**9. `order`** · guess
- Screen: four statements appear scrambled in a pool; four empty slots below.
- Learn: "These four belong in one chain. Tap them in order, first link first."
- Teach: "Tap the four statements in order."
- Interaction: `chain.order()` with nodes `q1` "If you take a plane, you go to the airport.", `q2` "If you go to Dallas, you take a plane.", `q3` "If you see the cabs lined up, you see rows of yellow taxis.", `q4` "If you go to the airport, you see the cabs lined up." Right: `q2`, `q1`, `q4`, `q3`. Wrong: `q1`, `q2`, `q4`, `q3`.
- After: the learner's order stays (yellow frames); if it differs, the right order writes beside it in blue; the right chain `collapse`s: "If you go to Dallas, you see rows of yellow taxis."
  - Learn after (right): "Yes: Dallas, plane, airport, cabs, taxis. The chain proves that if you go to Dallas, you see rows of yellow taxis."
  - Learn after (wrong): "Start with the link whose hypothesis appears nowhere else: Dallas. Then plane, airport, cabs, taxis."
  - Teach after: "Dallas, plane, airport, cabs, taxis."
- Ask: What theorem do the four statements prove?
- Answer: If you go to Dallas, you see rows of yellow taxis.

**10. `confess`** · CONFESSION
- Screen: three sentences write on, deliberately out of order and not as if-thens: "Babies are illogical." / "Nobody is despised who can manage a crocodile." / "Illogical persons are despised." Theorem above: "Babies cannot manage crocodiles." A baby and a crocodile draw on.
- Learn: "I have to confess: proofs rarely arrive this tidy. Lewis Carroll wrote this one scrambled, and not as if-thens, on purpose."
- Teach: "A scrambled proof."
- Ask: Why is this proof hard to follow?
- Answer: Its sentences are not in if-then form and not in order.

**11. `crocodiles`** · reveal
- Screen: each sentence rewrites as an if-then: "If you're a baby, you're illogical." / "If you can manage a crocodile, you're not despised." / "If you're illogical, you're despised." The second `flip`s to its contrapositive (↺): "If you're despised, you can't manage a crocodile." Then they reorder: baby (teal) → illogical → despised → can't manage a crocodile (gold), and collapse to the theorem.
- Learn: "Rewrite each as an if-then, flip the crocodile one to its contrapositive, and reorder: baby, illogical, despised, no crocodiles."
- Teach: "Rewrite, flip one, reorder."
- Ask: Why may we replace the crocodile sentence with its contrapositive?
- Answer: A statement and its contrapositive are equivalent.

**12. `your-turn`** · guess · YOUR TURN
- Screen: a small car draws on; five beliefs write on in a card: "A front-wheel drive grips the road well." / "A heavy car must have good brakes." / "Any powerful car is expensive." / "Light cars don't grip the road well." / "A low-powered car can't have good brakes." Two option boxes.
- Learn: "Your turn. A driver believes these five things. Does it make sense for this driver to buy a cheap front-wheel drive?"
- Teach: "Your turn: a cheap front-wheel drive?"
- Interaction: `W.options` (`markWrong: true`) ids `yes` ("Yes, it makes sense."), `no` ("No, it contradicts the beliefs."). Right: `no`. Wrong (tempting): `yes`.
- Tempting wrong answer: "yes", because no single belief mentions both front-wheel drive and price.
- After: `LG.chain` builds: front-wheel drive (teal) → grips well → not light (↺) = heavy → good brakes → not low-powered (↺) = powerful → expensive (gold). Grey "=" marks show light/heavy and low-powered/powerful taken as opposites.
  - Learn after (right): "Right. Chain them, flipping two: front-wheel drive, grips, heavy, good brakes, powerful, expensive. A cheap one makes no sense."
  - Learn after (wrong): "No belief links drive to price directly. But chain them, flipping two, and front-wheel drive ends at expensive."
  - Teach after: "Front-wheel drive → expensive."
- Ask: Is it logical for the driver to buy a cheap front-wheel drive?
- Answer: No. Front-wheel drive → grips well → not light (contrapositive), so heavy → good brakes → not low-powered (contrapositive), so powerful → expensive.

**13. `resolve`** · HOOK RESOLVED
- Screen: back to the machine; the man pushes; the pulse runs; the breeze; the chain a → g sits beneath, stamped "theorem".
- Learn: "Back to the machine. A direct proof is the same kind of thing: a chain of certain links, so the first statement always brings the last."
- Teach: "The machine as a proof."
- Ask: What happens to a proof if one link is false?
- Answer: The conclusion is no longer guaranteed.

**14. `teaser`** · TEASER
- Screen: two doors in a wall draw on; a sign on each, its text as grey squiggles; a young man before them.
- Learn: "Next: two doors. A lady waits behind one, a tiger behind the other, and one of the two signs lies. Which door?"
- Teach: "Next: Indirect Proof."
- Ask: How could two signs, one lying, tell you anything?
- Answer: By testing each door against the rule; the next lesson does it.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `sure-guess` | `clickSel('[data-opt="links"]')` | `clickSel('[data-opt="tests"]')` |
| `missing` | `clickSel('[data-opt="m1"]')` | `clickSel('[data-opt="m2"]')` |
| `order` | `clickSel('[data-link="q2"]')`, then `q1`, `q4`, `q3` | `q1`, `q2`, `q4`, `q3` |
| `your-turn` | `clickSel('[data-opt="no"]')` | `clickSel('[data-opt="yes"]')` |

**Teacher's guide summary.**
- Big idea: a direct proof is a chain of if-thens in which each conclusion is the next hypothesis; however long, it proves its first hypothesis implies its last conclusion. A statement proved this way from accepted statements is a theorem. Time: about 14–16 minutes.
- Concepts: *a chain of if-thens* (`links`, `letters`); *premises, conclusion, theorem, direct proof* (`theorem`); *certainty comes from the links, not from testing* (`sure-guess`); *a missing link must hook both neighbors* (`missing`); *putting links in order* (`order`, `crocodiles`); *contrapositives inside a chain* (`crocodiles`, `your-turn`).
- Examples: the cooling machine (run, then written as a proof); the eclipse and the crickets (a missing link); Dallas (ordering); babies and crocodiles (rewrite, flip, reorder); the driver's beliefs (a chain with two contrapositives).
- Where students go wrong: confusing many successful tests with proof; choosing a missing link that is true but doesn't connect; starting a chain in the wrong place (look for the hypothesis that appears nowhere else); not flipping a statement whose parts are "backwards".
- Background (beyond the lesson): machines like this are named after the cartoonist Rube Goldberg. The cricket link is real: counting a snowy tree cricket's chirps in 14 seconds and adding 40 gives roughly the temperature in °F (Dolbear's law, 1897). The driver puzzle assumes "not light" means "heavy" and "not low-powered" means "powerful"; worth saying aloud. Carroll's "sorites" puzzles (*Symbolic Logic*, 1896) are a good source of more scrambled chains.

---

### 3.8 `01-8-indirect-proof` — "Indirect Proof"

**Borrowed from the source.**
- Opening scene: the old story of the lady or the tiger: a young man must open one of two rooms; behind one, a lady he will marry; behind the other, a fierce tiger. The story never says which he chose. In a puzzle built on it, the king hangs a sign on each door and says one sign is true and one is false. Sign A: in this room there is a lady, and in the other room a tiger. Sign B (reconstructed, see Q3): one room holds a lady and one holds a tiger.
- The text: in an indirect proof, an assumption leads to a contradiction, so the assumption is false and the desired conclusion is true. The proof that the lady is in room B: suppose she is not in B; then she is in A; then both signs are true; that contradicts "one true, one false"; so she is in B. Direct proof chains from a to b; indirect proof chains from not b to a contradiction with a.
- Problems used: the opening assumption for "if a tailor wants a coat to last, he makes the pants first"; a bridge hand (13 cards) must contain more than three cards of the same suit; the Bears lead the Packers 7–6 at half-time, all second-half points come 6 or 7 at a time, the final score is 18 to 13: who won?
- Not used: the talking chicken, the cross-eyed teacher, tick-tack-toe, the true-false quiz, blood types, the diamond ring, Miss Piggy's keys, Grumpy's friends.

**Colors.** The supposition (the assumed opposite) periwinkle `#8C93F5`; the theorem's conclusion gold; the contradiction a white zigzag; sign lamps `LG.truth` (white true, grey false). Team names white; no team colors.

**Line art.** A stone wall with two arched doors labeled A and B, a sign on each; a young man; a lady silhouette and a tiger silhouette (shown only as imagined dashed outlines until the resolve); a hand of cards fanned and four suit columns; a tailor with a tape measure, a coat and a pair of pants; a scoreboard.

**Beats.**

**2. `doors`** · scene · HOOK
- Screen: the wall and the two doors draw on; the young man walks on and stops between them.
- Learn: "A young man must open one of two doors. Behind one is a lady he'll marry. Behind the other, a fierce tiger. One try only."
- Teach: "The lady or the tiger."
- Ask: What happens if he picks the wrong door?
- Answer: He faces the tiger.

**3. `signs`** · reveal
- Screen: Sign A writes on door A: "A lady is in this room, and a tiger is in the other room." Sign B writes on door B: "One of these rooms holds a lady, and one holds a tiger." Above both, the king's rule: "One sign is true. The other is false." A grey "?" lamp (`LG.truth` null) sits beside each sign.
- Learn: "The king hangs a sign on each door and adds a rule: one of the signs is true, and the other is false."
- Teach: "The two signs and the king's rule."
- Ask: What do we know for certain?
- Answer: Exactly one sign is true.

**4. `door-guess`** · guess
- Screen: both doors become tappable (`W.choice`, `data-door`).
- Learn: "Where's the lady? Tap the door you'd open."
- Teach: "Tap the door you'd open."
- Interaction: `W.choice` on the doors, ids `A`, `B`. Right: `B`. Wrong: `A`.
- After: the picked door stays yellow; no reveal yet (it comes in `resolve`).
  - Learn after: "Hold that guess. Before anyone opens a door, test each one against the signs."
  - Teach after: "Guess marked. Now test both doors."
- Ask: Which door did you pick, and why?
- Answer: Any reason is fine for now; the next beat tests both.

**5. `try-rooms`** · explore
- Screen: tapping a door places a dashed lady outline behind it and a dashed tiger behind the other, and sets each sign's lamp. Door A: both lamps white (true); the rule's line gets a white zigzag ("both true"). Door B: sign A grey (false), sign B white (true); the rule's line gets a white tick.
- Learn: "Test each door. Tap A to imagine the lady there and watch the signs. Then tap B."
- Teach: "Tap each door; watch the signs."
- Interaction: `ctx.explore({ done: both doors tried })`. Walkthrough: `clickSel('[data-door="A"]')`, then `clickSel('[data-door="B"]')`.
- After (done):
  - Learn after: "Lady in A makes both signs true, which breaks the rule. Lady in B makes exactly one true. Only B fits."
  - Teach after: "Only door B fits the rule."
- Ask: What goes wrong if the lady is in room A?
- Answer: Both signs are true, but the king said one is false.

**6. `suppose`** · reveal
- Screen: `LG.chain` (column): "Suppose the lady is not in room B." (periwinkle) → "Then she is in room A." → "Then both signs are true." → zigzag: "This contradicts the rule: one sign is false." → the supposition gets a strike → "So the lady is in room B." (gold).
- Learn: "As a proof: suppose she isn't in B. Then she's in A, and both signs are true. That contradicts the rule. So she's in B."
- Teach: "The proof, written out."
- Ask: Where does the proof start?
- Answer: With the opposite of what it wants to prove.

**7. `pattern`** · reveal
- Screen: two small chains side by side (stacked on phones): "Direct: a → … → b" and "Indirect: suppose not b → … → contradiction with a, so b". The "not b" is periwinkle, "b" gold, the zigzag white.
- Learn: "A direct proof chains from a to b. An indirect one supposes not b and chains to a contradiction. So not b is impossible, and b holds."
- Teach: "Direct and indirect, side by side."
- Ask: What does an indirect proof assume first?
- Answer: The opposite of the conclusion it wants to prove.

**8. `bridge`** · guess
- Screen: a hand of 13 cards fans out; the four suit symbols in white above four empty columns. Two option boxes.
- Learn: "A bridge hand is 13 cards from four suits. Must some suit have more than three cards? Tap your answer."
- Teach: "Tap: must one suit have four or more?"
- Interaction: `W.options` ids `yes` ("Yes, always."), `maybe` ("Not necessarily."). Right: `yes`. Wrong: `maybe`.
- After: "Suppose not" writes in periwinkle; each column shows three slots (12 in all); the cards deal into them; the 13th card has nowhere to go and shakes; zigzag "13 cards, only 12 places"; "So some suit has more than three." in gold.
  - Learn after (right): "Yes. Suppose not: then each suit has at most three, 12 cards at most. But the hand has 13. Contradiction."
  - Learn after (wrong): "Try to avoid it: at most three per suit is 12 cards at most. The 13th has nowhere to go. So some suit must have four."
  - Teach after: "Suppose not: 13 cards, 12 places."
- Ask: Prove it indirectly.
- Answer: Suppose no suit has more than three cards. Then the hand has at most 4 × 3 = 12 cards, contradicting the fact that it has 13. So some suit has more than three.

**9. `confess`** · CONFESSION
- Screen: the suppose-chain from `suppose` returns, its periwinkle first line glowing, then struck out.
- Learn: "I have to confess: indirect proof once felt like cheating. Assume what you don't believe? If it leads to the impossible, it's false."
- Teach: "Why supposing the opposite is fair."
- Ask: Why is it fair to assume something we believe is false?
- Answer: We only assume it to show it leads to a contradiction; that proves it false, which proves the conclusion.

**10. `assume`** · guess
- Screen: a tailor with a coat and a pair of pants; the theorem writes on: "If a tailor wants a coat to last, he makes the pants first." Two option boxes.
- Learn: "To prove this indirectly, what do you suppose first? Tap the opening line."
- Teach: "Tap the opening supposition."
- Interaction: `W.options` ids `not-want` ("Suppose the tailor doesn't want the coat to last."), `not-pants` ("Suppose the tailor doesn't make the pants first."). Right: `not-pants`. Wrong: `not-want`.
- After: the right line turns periwinkle; the conclusion "he makes the pants first" pulses gold.
  - Learn after (right): "Yes. Suppose the opposite of the conclusion. The hypothesis stays: he still wants the coat to last."
  - Learn after (wrong): "That denies the hypothesis. An indirect proof keeps the hypothesis and supposes the opposite of the conclusion."
  - Teach after: "Suppose the conclusion is false."
- Ask: What is the supposition?
- Answer: Suppose the tailor does not make the pants first. (The joke: if the pants come first, the coat is made last.)

**11. `your-turn`** · guess · YOUR TURN
- Screen: a scoreboard: "Half-time: Bears 7, Packers 6." A note: "Second half: points come only 6 or 7 at a time." The final row writes on: "Final: 18 to 13." Two option boxes.
- Learn: "Your turn. The Bears lead the Packers 7–6 at half-time. After that, points come 6 or 7 at a time. It ends 18 to 13. Who won?"
- Teach: "Your turn: who won?"
- Interaction: `W.options` (`markWrong: true`) ids `bears` ("The Bears."), `packers` ("The Packers."). Right: `packers`. Wrong (tempting): `bears`.
- Tempting wrong answer: the Bears, who led at half-time and seem to own the bigger number.
- After: "Suppose the Bears scored 18" (periwinkle); a strip of the second-half totals 6s and 7s can make (0, 6, 7, 12, 13, 14, 18, …) draws on, with a gap where 11 would be; zigzag "7 + 11 = 18, but 11 can't be made"; "So the Packers scored 18." (gold), and the scoreboard fills in: Packers 18, Bears 13.
  - Learn after (right): "Right. Suppose the Bears had 18: they'd need 11 more, and 6s and 7s can't make 11. So the Packers won, 18 to 13."
  - Learn after (wrong): "The half-time lead tempts you. But Bears 18 needs 11 more points, and 6s and 7s can't make 11. The Packers won."
  - Teach after: "Bears 18 is impossible."
- Ask: Who won, and how do you know?
- Answer: The Packers. Suppose the Bears scored 18; then they scored 11 in the second half, which no combination of 6s and 7s gives. So the Bears scored 13 (7 + 6) and the Packers 18 (6 + 6 + 6).

**12. `resolve`** · HOOK RESOLVED
- Screen: back at the wall; door B swings open; the lady (now drawn solid) steps out. Sign A's lamp turns grey, sign B's white. The learner's door from `door-guess` keeps its yellow frame; door B gets a blue frame, and a ✓ if it was the learner's pick.
- Learn: "Back to the doors. He opens B, and there's the lady. Sign A lied and sign B told the truth, just as the proof said."
- Teach: "Door B: the lady."
- Ask: Did he need to see behind the doors to know?
- Answer: No. The proof settled it before any door opened.

**13. `teaser`** · TEASER
- Screen: an open dictionary; "sorprendere" points to "meravigliare", which points back to "sorprendere": a loop of two arrows.
- Learn: "Next: an Italian dictionary sends you from one word to another and back again. Can a dictionary define every word?"
- Teach: "Next: A Deductive System."
- Ask: Can every word be defined using other words?
- Answer: Not without going in circles; the next lesson shows how geometry avoids it.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `door-guess` | `clickSel('[data-door="B"]')` | `clickSel('[data-door="A"]')` |
| `try-rooms` | `clickSel('[data-door="A"]')`, then `clickSel('[data-door="B"]')` | (explore: no wrong path) |
| `bridge` | `clickSel('[data-opt="yes"]')` | `clickSel('[data-opt="maybe"]')` |
| `assume` | `clickSel('[data-opt="not-pants"]')` | `clickSel('[data-opt="not-want"]')` |
| `your-turn` | `clickSel('[data-opt="packers"]')` | `clickSel('[data-opt="bears"]')` |

**Teacher's guide summary.**
- Big idea: an indirect proof supposes the opposite of what it wants to prove and chains that supposition to a contradiction; the supposition must then be false, so the conclusion is true. Time: about 14–16 minutes.
- Concepts: *testing cases against a rule* (`try-rooms`); *the indirect-proof pattern: suppose, contradict, conclude* (`suppose`, `bridge`, `your-turn`); *direct versus indirect* (`pattern`); *what to suppose: the opposite of the conclusion, not of the hypothesis* (`assume`); *why the method is fair* (`confess`).
- Examples: the lady or the tiger (guessed, tested, proved, opened); the bridge hand (13 cards, 12 places); the tailor (choosing the supposition); Bears and Packers (11 can't be made from 6s and 7s).
- Where students go wrong: supposing the opposite of the hypothesis instead of the conclusion; stopping at the contradiction without saying what it proves; thinking the method "assumes the answer"; in the football puzzle, trusting the half-time lead.
- Background (beyond the lesson): indirect proof is also called proof by contradiction or *reductio ad absurdum*. The bridge hand is an instance of the pigeonhole principle. The lady-or-tiger signs puzzle comes from a tradition of logic puzzles built on Frank Stockton's 1882 story, which itself ends without revealing the door. A classic next example for curious students: √2 is not a fraction (suppose it is, in lowest terms; both parts turn out even, a contradiction).

---

### 3.9 `01-9-a-deductive-system` — "A Deductive System"

**Borrowed from the source.**
- Opening scene (a comic strip; see Q4): a character tries to learn what "ecology" means from a friend's dictionary; the definitions lead through "cycle" ("to move in a circle") and "circle" ("to end up where you began") and back. It is impossible to define everything without going in circles, and impossible to prove everything without going in circles.
- The text: some words are left undefined (undefined terms) and some statements unproved (postulates: statements assumed true without proof). From them come definitions and, by direct or indirect proof, theorems; the whole is a deductive system. A deductive system is like a game: you learn its terms (definitions) and its rules (postulates). One football rulebook listed 197 rules. A game's rules must be sufficient (say what to do in every situation) and consistent (never contradict each other). Rules can be changed, and a game, or a geometry, changes with them.
- Problems used: an Italian dictionary that defines "sorprendere" as "meravigliare" (and the reader doesn't know "meravigliare"); dice rules that aren't sufficient (7 or 11 wins; 2, 3 or 12 loses); dice rules that aren't consistent (doubles win; even sums lose; odd sums throw again); a credit-card agreement's statements (two definitions, two rules that chain into a theorem); the murder of Mr. Boddy, proved indirectly from four facts.
- Not used: the comet joke from a film, Australia travel postulates, the felon statements, the department-store puzzle.

**Colors.** Undefined terms lavender `#C08CE8`; postulates teal; theorems gold; definitions white; the supposition in the indirect proof periwinkle. Dice faces white pips; rule outcomes as white words ("win", "lose", "again"), never colored.

**Line art.** A reader at a desk with a thick dictionary and arrows between three open pages; a second, Italian dictionary; a small building of blocks (a base row and upper rows); a credit card and a folded agreement; a football and goalposts; two dice; a strip of sums 2–12; a 6 × 6 grid of throws; a library-room silhouette with a revolver outline and a closed bullet box.

**Beats.**

**2. `dictionary`** · scene · HOOK
- Screen: the reader opens the dictionary at "ecology"; an arrow jumps to "cycle: to move in a circle", then to "circle: to end up where you began", then curves back to "ecology". The three entries spin slowly round the loop once.
- Learn: "Someone looks up 'ecology', then 'cycle' in its definition, then 'circle'. The last says: to end up where you began. And so they do."
- Teach: "A dictionary that goes in circles."
- Ask: Did the reader learn what "ecology" means?
- Answer: No: the definitions lead back to the start.

**3. `italian`** · guess
- Screen: a second, all-Italian dictionary: "sorprendere: meravigliare" and "meravigliare: sorprendere". Two option boxes.
- Learn: "An all-Italian dictionary defines 'sorprendere' as 'meravigliare'. If you don't know either word, can it teach you? Tap."
- Teach: "Tap: can this dictionary teach you?"
- Interaction: `W.options` ids `keep` ("Yes, if I keep looking."), `known` ("Not unless I already know some words."). Right: `known`. Wrong: `keep`.
- After: the arrows between the two entries loop round; a small lavender block appears under them labeled "a word you already know"; the loop rests on it.
  - Learn after (right): "Right. Every definition uses other words. Without some words you already know, you just go round."
  - Learn after (wrong): "You can look forever: every definition uses other words. Without some words you already know, you just go round."
  - Teach after: "It needs words you already know."
- Ask: Why can't the dictionary teach you the word?
- Answer: Every definition uses other words; without some starting words you already understand, you only go round in circles.

**4. `undefined`** · reveal
- Screen: a tree of definitions draws downward: each word points to the words that define it; the bottom row has no arrows out and turns lavender, labeled "undefined terms".
- Learn: "So a few words are left undefined. Every other word is defined from them. These starting words are the undefined terms."
- Teach: "Undefined terms."
- Ask: Why leave some words undefined?
- Answer: Otherwise definitions go round in circles.

**5. `postulates`** · reveal
- Screen: beside the word tree, a tree of statements: each proved statement points down to the statements it is proved from; the bottom row turns teal, labeled "postulates: accepted without proof".
- Learn: "Proofs have the same problem: each rests on earlier statements. Some must be accepted without proof. These are postulates."
- Teach: "Postulates."
- Ask: What is a postulate?
- Answer: A statement assumed to be true without proof.

**6. `system`** · reveal
- Screen: the two trees fold into a building: a base row of lavender (undefined terms) and teal (postulates) blocks; white definition blocks and gold theorem blocks stack above, each resting on blocks below; "deductive system" writes beside it.
- Learn: "Definitions grow from undefined terms; theorems are proved from postulates and definitions. The whole structure is a deductive system."
- Teach: "A deductive system."
- Ask: What are the four kinds of pieces in a deductive system?
- Answer: Undefined terms, definitions, postulates and theorems.

**7. `card-terms`** · guess
- Screen: a credit card and a folded agreement; the sorter deals four statements from it above two bins.
- Learn: "Four statements from a credit-card agreement. Which are definitions, and which are rules you must accept? Sort them."
- Teach: "Sort: definition or postulate?"
- Interaction: `W.sorter` bins `def` ("definition"), `post` ("postulate"); cards:
  - `c1` "A 'transaction finance charge' is a charge made each time a new advance is added to your account." [finance charge] (def)
  - `c2` "If you go over your credit limit, you will be charged a fee." [over the limit] (post)
  - `c3` "A 'supercheck' is a check made for use with your credit-card account." [supercheck] (def)
  - `c4` "If you are charged a fee, the fee is added to your new balance." [fee] (post)
  - Right: `def`, `post`, `def`, `post`. Wrong: `post`, `post`, `def`, `def`.
- After: the two definitions frame white; the two postulates turn teal, slide together into an `LG.chain` and `collapse` to a gold theorem: "If you go over your credit limit, the fee is added to your new balance."
  - Learn after: "Two definitions name things; two postulates are rules to accept. Chained, the rules prove a theorem: go over, and the fee is billed."
  - Teach after: "Two postulates prove a theorem."
- Ask: Which two statements form a syllogism, and what do they prove?
- Answer: "Over the limit → fee" and "fee → added to new balance" prove: if you go over your credit limit, the fee is added to your new balance.

**8. `game`** · reveal
- Screen: a football and goalposts draw on; a rulebook opens and a counter runs to "197 rules"; labels: "terms → definitions", "rules → postulates".
- Learn: "A deductive system is like a game. Its terms are definitions; its rules are postulates. One football rulebook once listed 197 rules."
- Teach: "A game: terms and rules."
- Ask: What do you have to learn to play a game?
- Answer: What its terms mean (definitions) and its rules (postulates).

**9. `sufficient`** · guess
- Screen: two dice roll on; two rules write on: "Rule 1: a sum of 7 or 11 wins." / "Rule 2: a sum of 2, 3 or 12 loses." A strip of sums 2–12 draws on, each sum a tappable cell (`W.choice`, `data-sum`).
- Learn: "Rules for a first throw of two dice. Tap a sum these rules don't cover."
- Teach: "Tap a sum the rules miss."
- Interaction: `W.choice` on the sum cells. Right: any of 4, 5, 6, 8, 9, 10 (walkthrough taps `5`). Wrong: 2, 3, 7, 11 or 12 (walkthrough taps `7`).
- After: "win" and "lose" write under the covered sums; the six uncovered sums shade blue with "?"; the learner's tap stays yellow, ✓ if it was uncovered.
  - Learn after (right): "Right. The rules say nothing about 4, 5, 6, 8, 9 or 10. Sufficient rules say what to do in every situation."
  - Learn after (wrong): "That one is covered. But 4, 5, 6, 8, 9 and 10 aren't. Sufficient rules say what to do in every situation."
  - Teach after: "Six sums left out: not sufficient."
- Ask: Why are these rules not sufficient?
- Answer: They don't say what happens on a sum of 4, 5, 6, 8, 9 or 10.

**10. `consistent`** · guess
- Screen: new rules: "Rule 1: doubles win." / "Rule 2: an even sum loses." / "Rule 3: an odd sum throws again." A 6 × 6 grid of throws (pips in white), each cell tappable (`W.choice`, `data-cell="r-c"`).
- Learn: "New rules. Tap a throw where these rules contradict each other."
- Teach: "Tap a throw where the rules clash."
- Interaction: `W.choice` on the grid cells. Right: any double (walkthrough taps `3-3`). Wrong: any other throw (walkthrough taps `1-2`).
- After: every cell fills with its outcome word; the six doubles show "win" and "lose" together and frame blue; the learner's tap stays yellow, ✓ if a double.
  - Learn after (right): "Right. A double always has an even sum, so it wins and loses at once. Consistent rules never contradict each other."
  - Learn after (wrong): "That throw gets one clear answer. Try a double: its sum is even, so it wins and loses at once. The rules clash."
  - Teach after: "Doubles win and lose: not consistent."
- Ask: Why are these rules not consistent?
- Answer: Every double has an even sum, so Rule 1 says it wins and Rule 2 says it loses.

**11. `confess`** · CONFESSION
- Screen: the building from `system`; the teal postulate blocks lift slightly and one is swapped for a different teal block; the gold theorems above it rearrange.
- Learn: "I have to confess: postulates are never proved. We agree to them, like a game's rules. Change one, and you get a different game."
- Teach: "Postulates are agreed, and can change."
- Ask: What happens to the theorems if a postulate changes?
- Answer: They can change too: a different set of postulates builds a different system.

**12. `your-turn`** · guess · YOUR TURN
- Screen: a room silhouette, a revolver outline, a closed box of bullets. "Mr. Boddy has been murdered." Four facts write on: "1. If Miss Scarlet did it, she used a revolver." / "2. No bullets were fired." / "3. If Colonel Mustard didn't do it, Miss Scarlet did." / "4. If a revolver was used, a bullet was fired." Three option boxes.
- Learn: "Your turn. Mr. Boddy has been murdered, and these four facts are known. Who did it? Tap your answer."
- Teach: "Your turn: who did it?"
- Interaction: `W.options` (`markWrong: true`) ids `scarlet` ("Miss Scarlet."), `mustard` ("Colonel Mustard."), `unknown` ("We can't tell."). Right: `mustard`. Wrong (tempting): `scarlet`.
- Tempting wrong answer: Miss Scarlet, who appears in more facts than anyone.
- After: `LG.chain` (column): "Suppose Colonel Mustard didn't do it." (periwinkle) → "Then Miss Scarlet did." (fact 3) → "She used a revolver." (fact 1) → "A bullet was fired." (fact 4) → zigzag "This contradicts fact 2." → strike on the supposition → "Colonel Mustard did it." (gold).
  - Learn after (right): "Right. Suppose he didn't: then Scarlet did, with a revolver, and a bullet was fired. But none was. So it was Mustard."
  - Learn after (scarlet): "She's in most of the facts, which tempts you. But if Scarlet did it, a bullet was fired, and none was. So it was Mustard."
  - Learn after (unknown): "The facts do decide it. Suppose Mustard didn't: then Scarlet did, and a bullet was fired. None was. So it was Mustard."
  - Teach after: "Suppose not Mustard: a contradiction."
- Ask: Prove that Colonel Mustard did it.
- Answer: Suppose he didn't. Then Miss Scarlet did (fact 3), so she used a revolver (fact 1), so a bullet was fired (fact 4). That contradicts fact 2, so Colonel Mustard did it.

**13. `resolve`** · HOOK RESOLVED
- Screen: back to the ecology loop; a lavender block slides under it, and the loop's arrows straighten into a tree resting on it.
- Learn: "Back to the dictionary. The loop breaks only when some words count as known. Geometry does that on purpose, from its first page."
- Teach: "The loop, broken."
- Ask: How does geometry avoid circular definitions?
- Answer: It leaves a few terms undefined and defines everything else from them.

**14. `teaser`** · TEASER
- Screen: a desert seen from above; long straight lines and a giant bird outline draw on across it; then, close up, two posts with a string stretched tight between them. Three words write on in lavender: "point", "line", "plane".
- Learn: "Next: geometry's own undefined words: point, line and plane. We'll start in a desert in Peru, crossed by lines drawn long ago."
- Teach: "Next: Points, Lines, and Planes."
- Ask: How few posts does it take to fix the direction of a string?
- Answer: Two. The next lesson turns that into geometry's first postulates.

**Interactions for `check.config.mjs`.**

| Beat | Right | Wrong |
| --- | --- | --- |
| `italian` | `clickSel('[data-opt="known"]')` | `clickSel('[data-opt="keep"]')` |
| `card-terms` | `dragSel('[data-card="c1"]','[data-bin="def"]')`, then bins `post`, `def`, `post` | bins `post`, `post`, `def`, `def` |
| `sufficient` | `clickSel('[data-sum="5"]')` | `clickSel('[data-sum="7"]')` |
| `consistent` | `clickSel('[data-cell="3-3"]')` | `clickSel('[data-cell="1-2"]')` |
| `your-turn` | `clickSel('[data-opt="mustard"]')` | `clickSel('[data-opt="scarlet"]')` |

**Teacher's guide summary.**
- Big idea: definitions and proofs can't go back forever without going in circles, so a deductive system starts from undefined terms and postulates, then builds definitions and theorems on them by logic. Like a game's rules, its postulates should be sufficient and consistent, and they can be changed. Time: about 14–16 minutes.
- Concepts: *circular definitions* (`dictionary`, `italian`, `resolve`); *undefined terms and postulates* (`undefined`, `postulates`); *the deductive system* (`system`, `card-terms`); *a system is like a game* (`game`); *sufficient and consistent rules* (`sufficient`, `consistent`); *postulates are agreed, not proved* (`confess`); *indirect proof inside a system* (`your-turn`).
- Examples: the ecology loop (hook and resolve); the Italian dictionary; the credit-card agreement (sorted, then a theorem proved); football's rulebook; two sets of dice rules (one not sufficient, one not consistent); Mr. Boddy (an indirect proof).
- Where students go wrong: thinking postulates are "obvious theorems" that just weren't proved yet; mixing up sufficient (covers every case) and consistent (no clashes); calling every if-then in a document a definition; in the murder puzzle, picking the person named most often.
- Background (beyond the lesson): Euclid's *Elements* (about 300 BC) begins with definitions, five postulates and five "common notions"; replacing his fifth (parallel) postulate gives the non-Euclidean geometries of Bolyai, Lobachevsky and Riemann, a real case of "change a rule, get a different game". Hilbert's *Foundations of Geometry* (1899) made the undefined terms explicit: point, line, plane. Gödel (1931) showed that a consistent system rich enough for arithmetic cannot be complete: some true statements can't be proved inside it, a deep cousin of "sufficient".

---

## 4. Shared widgets needed

**Reused as they are.** `E.*` (mobs, `Create`/`Write`/`FadeIn`/`Transform`/`ShowPassingFlash`/`Indicate`/`Shift`, `LaggedStart`/`Succession`, `Label` for KaTeX and `E.Text` for plain words), `W.choice` (doors in lesson 8, sum strip and dice grid in lesson 9; the lesson puts `data-door`, `data-sum` or `data-cell` on each hit mob through the existing mob `attrs` option), `W.mark`, `W.draggable`, `W.local`, `ctx.ask` / `ctx.explore({ done })` / `ctx.say`, `GLYPH`, `Q.beat()`. Everything lesson-specific (scenes, the cooling machine, doors, dice, scoreboard, building blocks, mini diagrams) stays in each lesson's `figures.js`.

**New, and nothing else:** two widgets added to `lessons/shared/src/widgets.js` (`W.options`, `W.sorter`), one new file `lessons/shared/src/logic.js` exposing `window.LG` (`LG.ifThen`, `LG.euler`, `LG.chain`, `LG.truth`, `LG.highlight`), and one walkthrough helper in `lessons/shared/check.mjs` (`h.dragSel`). `build.mjs` adds `'src/logic.js'` right after `'src/widgets.js'` in both `SHARED_SCRIPTS` and `GUIDE_SCRIPTS`. Tests: `lessons/shared/test/logic.test.mjs` (`node:test`), on the pure parts that `logic.js` also exports through `module.exports` when loaded in Node (`LG.layout`, `LG.regionAt`, `LG.score`).

### 4.1 Contract every new widget keeps

- Built on the existing `base()`: `draft` (undefined until the learner acts), `setDraft(v)`, `on(fn)`, `onChange` (owned by the player), `emit()`, `lock()`, `destroy()`, `mobs`. So `ctx.ask(widget, { default })` works unchanged: Continue unlocks when `draft !== undefined`; on rebuild the player calls `setDraft(saved)` then `lock()`.
- Drafts are JSON (strings, arrays of strings, flat objects of strings), because the player saves guesses to `localStorage`.
- `setDraft(v)` redraws the widget's final state for `v` instantly (no animation), so rebuilds and resizes are exact.
- Sizes are CSS px × `scene.uiScale` (1.25 in teaching mode). HUD frames: square corners, 1.5 px, idle `#888888`; learner's pick `#FFFF00` (2.5 px); revealed truth `#58C4DD`. ✓ via `W.mark(…, true)`; ✗ only when `opts.markWrong` is true.
- Every tappable element: `role="button"`, `tabindex="0"`, an `aria-label`, Enter/Space activates, `aria-pressed` reflects the pick; `lock()` sets `tabindex="-1"` and removes the pointer cursor.
- Data attributes for walkthroughs: `data-opt`, `data-card`, `data-bin`, `data-tag`, `data-part`, `data-region`, `data-region-anchor`, `data-link` (listed per widget below).
- HUD widgets return `inset()`, the px band they occupy (`{ top }` or `{ bottom }`, plus `{ left }`/`{ right }` beside a figure on wide stages), for `ctx.frame(region, { insets })`.

### 4.2 `W.options(scene, items, opts)` — tappable answer boxes

- `items`: `[{ id, text, tex? }]`. `text` at most 70 characters (plain, or KaTeX when `tex: true`).
- `opts`: `layout` `'auto' | 'row' | 'column'` (default `'auto'`: row when all boxes fit on one line at ≥ 700 px, else column); `place` `'bottom' | 'top'` (default `'bottom'`, sitting just above the subtitle band); `size` (font px; default 17, or 15 when narrow); `maxBox` (max box width px, default 300); `markWrong` (default false).
- Returns a widget (as `W.choice`, which it uses internally) plus:
  - `show()` → Anim: boxes draw on, staggered (`LaggedStart`, `Create` + `Write`).
  - `reveal(rightId)` → Anim: right box frames blue; the pick stays yellow; ✓ beside the pick if right, ✗ if wrong and `markWrong`.
  - `hide()` → Anim: boxes fade out.
  - `judge()` → `'right' | 'wrong' | undefined` after `reveal` (for choosing the after-caption).
  - `rect(id)` → `{ x, y, w, h }` in HUD px (to place a lesson's own extras next to a box).
  - `inset()` → px band.
- Events: `on(fn)` fires with the picked id on every pick.
- DOM: each box's hit element carries `data-opt="<id>"`.

### 4.3 `W.sorter(scene, cards, bins, opts)` — sort cards into bins, one at a time

- `cards`: `[{ id, text, tag?, tex? }]`. `text` at most 130 characters; `tag` (at most 22) is the short label left in the bin once placed (defaults to `text` when short enough).
- `bins`: either `[{ id, text }]` (2–3 labeled boxes in a row above the subtitle band), or `euler.regions()` from `LG.euler` (each `{ id, hit, anchor }`): then the bins are the diagram's regions and placed tags sit at the region's anchor, stacking downward.
- `opts`: `size` (default 16, 14 when narrow); `markWrong` (default false); `counter` (default true: `reveal` writes "n of N match").
- Behavior: the next card is dealt face up above the bins; the learner taps a bin (or drags the card onto it) to place it, and the next card is dealt. Tapping a placed tag takes that card back and deals it again next. `draft` stays undefined until every card is placed, then is `{ [cardId]: binId }`.
- Returns a widget plus:
  - `show()` → Anim: bins draw on, first card deals.
  - `reveal(key)` → Anim (`key` = `{ [cardId]: binId }`): right tags get ✓; a wrong tag stays yellow and a blue copy writes into the right bin (✗ on the wrong tag only if `markWrong`); then the counter line.
  - `score(key)` → `{ right, total, wrong: [cardIds] }` (pure; also `LG.score`).
  - `placed()` → number placed so far.
  - `inset()` → px band (the dealt card plus box bins; zero extra for Euler bins, which live in the world figure).
- Events: `on(fn)` fires on every placement or take-back with the partial map (`draft` itself stays undefined until complete).
- DOM: the dealt card `data-card="<id>"`; box bins `data-bin="<id>"`; Euler bins are the diagram's `data-region` paths (tested through `data-region-anchor`); placed tags `data-tag="<cardId>"`.

### 4.4 `LG.ifThen(scene, spec, opts)` — a conditional statement that can rearrange itself

- `spec`: `{ a, b, colors: { a, b }, form? }`. `a` and `b` are the hypothesis and conclusion phrases; their negations are given as `notA`, `notB`, with the negating words wrapped in `*…*` (drawn white). `form`: `'if-then'` (default) | `'b-if-a'` | `'only-if'` | `'iff'` | `'plain'` (with `text`, a full sentence in which `{a}` and `{b}` mark the phrases).
- `opts`: `at` (point), `space` `'world' | 'hud'`, `width` (wrap width px), `size` (font px, default 20 × uiScale), `align` `'left' | 'center'`.
- Returns `{ show(), converse(), inverse(), contrapositive(), toForm(form), toSymbols(), toWords(), phrase(part), bounds(), askPart(opts), mobs, state }`.
  - Each rearranging method returns an Anim that moves the colored phrases to their new places (phrases keep their colors; "not" writes on in white) and updates `state` (`{ form, swapped, negated, symbols }`).
  - `phrase('a' | 'b')` returns the phrase's Label (for `LG.highlight`, positions).
  - `askPart({ markWrong })` → widget: both phrases become tappable; `draft` `'a' | 'b'`; `reveal(rightPart)` → Anim (blue underline on the right phrase, ✓/✗ as 4.1). DOM: `data-part="a|b"`.

### 4.5 `LG.euler(scene, spec)` — Euler diagrams with fixed, testable geometry

- `spec`: `{ circles: [{ id, label, color }], layout, center = [0, 0], R = 4, labelSize = 16 }`. Circles are listed outermost first.
- `layout` and geometry (units of `R`, from `center`):
  - `'nested'` (2 circles): outer (0, 0) r 1; inner (−0.28, −0.18) r 0.48. Anchors: inner (−0.28, −0.18), ring (0.55, 0.35), `out` (1.15, −0.85).
  - `'nested3'`: c (0, 0) r 1; b (−0.2, −0.14) r 0.7; a (−0.36, −0.26) r 0.36. Anchors: a (−0.36, −0.26), b (0.2, 0.25), c (0.62, 0.55), `out` (1.15, −0.85).
  - `'side'` (one outer, two inner): outer (0, 0) r 1; inner1 (−0.42, −0.12) r 0.36; inner2 (0.42, −0.12) r 0.36. Anchors: each inner at its center, outer (0, 0.62), `out`.
  - `'same'` (two coinciding): both (0, 0) r 1. Anchors: first id (0, 0), `out`.
  - or an explicit `geom`: `{ [id]: { c: [x, y], r } }` (units of R) for one-off pictures (the overlapping inner circles in lesson 6).
- A point's region is the id of the smallest circle containing it, or `'out'` inside the diagram's box (`center ± (1.45R, 1.2R)`). This rule is `LG.regionAt(geom, p)`; `LG.layout(name)` returns the geometry; both are unit-tested.
- Returns `{ show(), morph(layoutOrGeom), moveTo(center), add(circle), remove(id), shade(regionId, color), unshade(regionId), token(id, regionId, { label }), moveToken(id, regionId), ghost(id, regionIds, { label }), regionChoice(opts), regions(), circle(id), label(id), anchor(regionId), region(), mobs }`.
  - `show`, `morph`, `moveTo`, `add`, `remove`, `shade`, `unshade`, `moveToken`, `ghost` return Anims; `token` returns the token mob (a white dot with a name label) already placed.
  - `ghost` draws dashed blue copies of a token in each listed region, each labeled (default "?").
  - `region()` → the diagram's world box (for `ctx.frame` and `check.config.mjs` `figure`).
  - `regionChoice({ markWrong })` → widget: tap anywhere in the diagram; `draft` = region id; a yellow dot marks the tap (at the region's anchor on rebuild); `reveal(rightIds)` → Anim (right regions shade blue; ✓/✗ as 4.1).
- DOM: one hit path per region (`data-region="<id>"`), each region with an invisible 2 px anchor (`data-region-anchor="<id>"`, `pointer-events: none`) so a walkthrough can tap a ring region by its anchor.

### 4.6 `LG.chain(scene, nodes, opts)` — statements linked by arrows

- `nodes`: `[{ id, text, color?, tex? }]`, `text` at most 80 characters (it wraps to at most 3 lines in a phone column).
- `opts`: `layout` `'auto' | 'row' | 'snake' | 'column'` (default `'auto'`: row if it fits, snake at ≥ 700 px, column when narrow); `place` `'top' | 'bottom' | 'center'`; `size` (default 17, 14 when narrow); `boxed` (frame each node, default true); `arrows` (default true; false shows the statements without links).
- Returns `{ show({ upTo }), link(), flash(id), relabel({ [id]: { text, tex } }), flip(id, text), strike(id), contradiction(afterId, text), append(node), collapse(firstId, lastId, text), box(id), order(opts), inset(), mobs }`. All but `order` and `inset` return Anims.
  - `link()` draws any arrows not yet drawn. `flash(id)` sends a pulse along the arrow into `id`. `relabel` rewrites nodes (words to letters, letters to words). `flip` rewrites a node as its contrapositive and adds a small white ↺. `strike` draws a line through a node. `contradiction` appends a white zigzag and its text. `collapse` folds the nodes from `firstId` to `lastId` into one node reading `text`, keeping the first node's color for its hypothesis and the last node's for its conclusion.
  - `order({ scramble })` → widget: nodes start in a scrambled pool; tapping a pool node appends it to the chain; tapping a placed node returns it and every node after it to the pool. `draft` = array of ids once all are placed, else undefined. `reveal(rightOrder)` → Anim: if the order differs, the right order writes beside it in blue.
- DOM: each node `data-link="<id>"`.

### 4.7 `LG.truth(scene, at, value, opts)` — a statement's truth lamp

- `value`: `true` (white filled disc, "true"), `false` (grey hollow ring, "false"), `null` (dashed ring, "?"). Never green or red.
- `opts`: `space` `'world' | 'hud'`, `size` (default 14), `label` (default true: the word beside the lamp).
- Returns a mob with `set(value)` → Anim (cross-fade).

### 4.8 `LG.highlight(label, phrase, opts)` — mark words inside a label

- `phrase`: a substring of the label's text, or `[i, j]` leaf indices.
- `opts`: `color` (default `#ffffff`), `underline` (default true; else recolors the words), `runTime` (default 0.6).
- Returns an Anim; `LG.highlight.clear(label)` removes it. Highlights are re-applied when the label is rebuilt (resize, mode switch).

### 4.9 `h.dragSel(fromSel, toSel)` in `lessons/shared/check.mjs`

- Presses at the center of the first element matching `fromSel`, moves in 8 steps to the center of the first element matching `toSel`, releases. Throws `no element <sel>` like `clickSel`. Used once per sorting beat to prove dragging works; the other placements use `clickSel` on bins.

---

## 5. Open questions for the owner

These are the places where the text copy of the source doesn't fully show a scene, or where a lesson relies on a fact the source doesn't give. Each has a default so the lessons can be built now. None of them is filled in with an invented stand-in.

- **Q1. Who Peg is (lesson 1, `dinner` and `peg`).** The source's opening cartoon shows the surprise, but only its caption survives in the text copy, so the punchline is unknown. Default: the kitchen door stays shut with a "?" in its window, and the lesson never says who Peg is, so its point (the sentence guarantees only the meatballs) still stands. If the owner knows the cartoon, one line in `peg` can show the surprise, drawn new.
- **Q2. What the "Duck!" scene shows (lesson 4, `duck`).** The text copy has only the two meanings of "duck". Default: a ball arcs across; one friend crouches, the other looks for a bird, and nobody is hit. Owner to confirm or describe the cartoon's object and outcome.
- **Q3. Sign B's wording (lesson 8, `signs`).** Sign B sits inside a figure the text copy lost. Its wording is reconstructed from the source's own proof ("if she is in room A, both signs are true") as "One of these rooms holds a lady, and one holds a tiger." Owner to check against the figure.
- **Q4. The dictionary loop (lesson 9, `dictionary` and `resolve`).** The comic strip's text is garbled in the copy; the readable pieces are "ecology", "cycle … to move in a circle", "circle … to end up where you began". The lesson retells the loop in those three steps with new drawings and no characters from the strip. Owner to confirm the steps.
- **Q5. Whangamata's region (lesson 6, `confess`).** The confession uses an outside fact: Whangamata is a town on the Coromandel Peninsula in the Waikato region, not in Auckland, so the source's first premise is false. Owner to confirm before the lesson says so on screen; if unwanted, the confession can instead say "suppose the first premise were false" without naming the fact.
- **Note (lesson 7, `your-turn`).** The driver puzzle only works if "not light" means "heavy" and "not low-powered" means "powerful". The after-reveal shows those two steps as grey "=" marks, and the guide says it aloud; no question unless the owner prefers to drop the puzzle.
