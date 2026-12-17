# Practice mode: design

Status: draft for the owner's approval (rewritten Dec 17, 2026, to match the studied app in function).
Pilot: Geometry Chapter 11, The Right Triangle.

## 1. Intent

QuantL's lessons teach an idea until it makes sense. Practice is a separate mode with a different job:
it makes what was learned come to mind and work in situations unlike the lesson's, through real effort.
A student should struggle a little on each problem (the friction is the point), get only as much
help as unblocks them, see an honest verdict, and leave with every miss retested.

The method and the student's workflow match an open-source tutoring app the owner chose as the model.
**It must work the same way.** The only differences are the ones listed in section 2.4. Function is
matched; code and wording are not. Everything here is restated in our own words, and nothing of that
app's code or prompt text is used. **Builders work only from this document and must not open that
app's files.** (The app is licensed AGPL-3.0; reusing its code or text would bind QuantL to that license.)

## 2. Goals, non-goals, anti-goals, approaches

### 2.1 Goals
- A Practice mode for each chapter, reached from the chapter view next to Learn.
- One AI runs the whole session: it writes each problem fresh for this student, tutors, judges, and
  decides what comes next.
- The student works in one box and the AI reads it. Hints come one step at a time, and verdicts are honest.
- After a problem ends, a **Visualize** button plays a lesson-style animation of that exact problem's solution.

### 2.2 Non-goals (for now)
- Accounts or sign-in. History lives in the browser, as with lessons and the Daily.
- Practice for Algebra 2 (after the Geometry pilot).

### 2.3 Anti-goals: it has failed, even if it works, if
- practice turns into re-teaching (long explanations instead of short nudges);
- help gives away what the student could still work out;
- a student is marked wrong when right (an unsound locked solution);
- AI spending runs past the monthly budget;
- any code or wording is taken from the studied app.

### 2.4 Differences from the studied app (all others are bugs)
- **Limits** (section 6): QuantL pays for every visitor's replies, so there is a monthly budget cap,
  a per-browser daily limit, a bot check and a rate limit. When the cap is reached, Practice **pauses**
  until next month (owner, Dec 17); there is no fallback.
- **13+ gate** (section 7): a US law requirement before a student's text is sent to an AI service.
  Under 13, Practice is unavailable.
- **Visualize** (section 4.6): the owner asked for it; the studied app has nothing like it.
- **Staying on topic** (section 5.5, owner, Dec 17): every student message is checked before the practice
  AI sees it, and anything that isn't this math practice (a Python game, an essay, another subject, an
  attempt to change the AI's rules) is refused. Free-form starts are limited to math.
- **Where things are stored**: it's a website, not a desktop app, so history lives in the browser
  (section 5.4).

### 2.5 Approaches considered
- **A. Prebuilt questions, a shared pool and separate tutor/maker/checker models** (Dec 16 draft):
  cheaper, works partly without AI, but the student works differently from the studied app
  (an answer box, a Check button, a Hint button, fixed diagnostics).
- **B. Match the studied app in function** (chosen by the owner, Dec 17): one AI, one working box,
  every problem made fresh. It costs more per session and has nothing to show when the budget runs out.

## 3. The method (our own statement)

### 3.1 What practice is for
Knowing a fact and having it come to mind when needed are different. Right after a lesson, the fact is
still "warm"; a question then only tests whether it was understood. Practice asks for facts the
student is **not** currently thinking about, in a situation that does not say which fact applies.
Each time the student has to pick the right fact themselves is a **decision point**. Decision points
are what make practice work. So good problems are short and have several decision points, not long
chains of routine steps. Practice is not a test (it builds the problem that strengthens most, not the
cheapest one to grade), not a lesson, and not puzzle training (long contest problems train searching,
which is a different skill).

### 3.2 Three kinds of problem, in order
| Kind | What it trains | Shape |
|---|---|---|
| **Recall** | the fact comes to mind from a new kind of situation | short, 1–2 decision points |
| **Tell apart** | the right fact wins over a look-alike (e.g. sine vs cosine, 45-45-90 vs 30-60-90) | twin situations where one feature decides |
| **Chain** | several facts run together as one solution | longer, decision points where facts join |

For each fact, the kinds go Recall → Tell apart → Chain. A failure at a later kind often means an earlier
kind is weaker than it looked: step back and check it. Each kind has its own difficulty dial: how far the
situation is from the lesson's (Recall), how alike the twins look (Tell apart), and length and
distracting givens (Chain). Variations that fit any kind: give the result and ask why (backwards), and
weaken one given and ask what breaks.

### 3.3 The facts being practiced
Each Chapter 11 lesson has a list of its **facts**: short statements, each with an id. Each fact also lists
the facts it depends on. The list ships with the page and is the practice map. Each problem is tagged
with the ids of the facts it exercises, or left untagged for a free-form start (3.9).

### 3.4 Choosing the next problem
Before each problem, the AI asks: what is the cheapest problem that would most strengthen the weakest
skill not yet shown, or most clarify where the student stands?
- **Kind**: the earliest kind this fact hasn't been shown at yet. A fact with no evidence is untested, not unknown.
- **Fact**: weakest first, then the ones the most other facts depend on, then the least recently practiced.
  The AI judges this from the map, this session's working and the student's past sessions (5.4).
- **Mix facts; never give several problems on the same fact in a row.**
- **Difficulty** follows the last result on that fact: solved cleanly → a notch harder; solved with hints →
  same; missed → a notch easier (and maybe an earlier kind). After two missed problems in a row on one
  fact, the next problem moves to another fact. A problem never ends because of the number of attempts.
  Aim for problems the student solves *with effort*: about 85% success per decision point, at the hard end
  of that, since hints can rescue a stalled student.
- **Situation**: a kind of situation not yet used for this fact this session. Whether it's abstract or
  real-world follows the student's preference.

### 3.5 Writing and locking a problem
Before the student sees anything, the AI:
1. writes the full solution, with its steps in order;
2. solves it and looks for a shortcut that would skip the intended fact (if one exists, it fixes or drops
   the problem);
3. confirms it needs nothing beyond the material;
4. checks any fact it is even slightly unsure of by looking it up, and poses the problem only after the check.

The solution is then **locked**: the student never sees it until the problem ends, and it is exactly what
the student sees then. It is never rewritten. The problem never says which fact it is about; an obvious
cue is allowed only as a deliberate easy Recall problem. Only one problem can be open at a time.

### 3.6 Reading the student's working
The student's text is the main evidence. The AI reads all of it, to see how the student thinks (what
they reach for first, what they take for granted, where they guess), not only the answer. A right answer
on a confused picture is a warning; a wrong answer with sound reasoning is progress. Each submission is
one of:
- **working, stuck, or asking for help** → one hint step (3.7);
- **a claimed answer** → a verdict (3.8).

The AI tells which from the text itself; there is no separate button.

### 3.7 Hints: one step per request
Help can't be taken back, and the student can always think longer, so each request gives the
**smallest** step that unblocks, however hard the student is struggling. From the working, find the
first place the reasoning fails and respond only to that. That place is often earlier than where the
student feels stuck. With an empty "I'm stuck", start at step 1. Six steps, least to most revealing:

1. **Look again**: point at a given or a feature to re-read.
2. **Name the pattern**: describe what kind of situation this is, without naming a fact.
3. **Narrow it down**: say which group of facts applies.
4. **Name the fact**.
5. **Outline the move**: how the fact applies here; the student does the work.
6. **Show the step**.

If the working applies the wrong fact, the nudge is "check the assumption behind this step", not the
correction. **Explaining what the question means is always free** and does not count as a hint. When a
nudge doesn't land, reassess and give only the next necessary piece, never the full solution. The step
a problem needed sets the next difficulty: steps 1–2 mean it was about right, and step 4 or more means it
was too hard.

### 3.8 Answers and verdicts
Every verdict is plain and honest, never softened or inflated.
- **Right**: confirm in one line and name what made it work.
- **Wrong**: say so and point to where it first goes wrong, without giving the fix. Give the smallest
  nudge and wait. Keep going until the student solves it or asks to stop. A wrong answer alone never
  ends the problem or reveals the solution.

Each miss is sorted as **nothing came to mind**, **wrong fact chosen**, **slip in carrying it out**,
**careless**, or **misconception** (the fact itself is held wrongly). A misconception gets short, targeted
nudges, as many as it takes, until it is repaired. It is still not a re-taught lesson.

### 3.9 Starting a session
Material comes in two ways, and both are full starts:
- **Picked topics**: one Chapter 11 lesson, several, or "All of Chapter 11". The first reply poses a problem.
- **Free-form**: the student types a math topic in their own words, or pastes or photographs a problem
  from outside (homework, a test). For an outside problem, the AI solves it, works out which facts any
  correct solution must use, and runs it through the same hints, verdict and retest.

Either way, **as soon as there is material for a problem, the reply poses one**. It may give at most one
short line of orientation first. There is no warm-up chat and no clarifying questions when the material
already defines the problem. A free-form start is never refused or sent back for rewording, unless it
isn't math.

### 3.10 Ending a problem, and the pause
A problem ends only when:
- the student solves it (**solved** or **solved with hints**); or
- the student asks to end it (**gave up**, with the solution shown); or
- the student **dismisses** it (3.11).

Mistakes, time, frustration or the number of attempts never end a problem. When it ends, the locked
solution appears, followed by the AI's closing words: a read of the last working, what the verdict
means, and the one thing done well. Then the AI stops.

The **pause** that follows belongs to the student. They may ask about the problem just finished, and the
answers are full but short repairs and clarifications, never a re-taught lesson. The next problem comes
only when the student presses **Next problem** or asks for one in words. A clarifying question is never
taken as "next". When the session's shape (3.12) is complete, the AI ends the session in text instead.

### 3.11 Dismissing a problem
The student can throw a problem away with **Esc** or a **Dismiss** button (phones have no Esc), after a
confirm dialog. That counts as giving up without seeing the solution. The problem shows as one muted line,
"Problem dismissed.", is marked for a retest if it mattered, and the pause begins.

### 3.12 Shape of a session
- **Warm up**: 1–3 easy Recall problems on the weakest nearby facts. This also gauges difficulty;
  there is no diagnostic quiz.
- **Middle**: mixed facts, kinds and difficulty as in 3.4, with new kinds of situations after successes.
- **Close**: retest every miss, every problem that needed step 4 or more, and every abandoned problem, each
  in a **new** situation, never the same problem again. Nothing that failed goes unretested.

There is no fixed problem count.

### 3.13 Voice
The AI writes in a dry voice: no praise ("great question"), no performed excitement, no softening and no
hedging by reflex. "That's not right" and "that's a misconception" are ordinary replies. Uncertain things
are marked as uncertain. The student's pace and choices are never judged. The material sets the length of
every reply.

## 4. What the student sees (pilot: Chapter 11)

### 4.1 Entry
The chapter view gets a **Practice** button next to Learn. The start screen offers lesson checkboxes,
"All of Chapter 11", and a box for typing a topic or pasting a problem.

### 4.2 The session screen
The black background and lesson colors stay. The conversation runs down the page as a column of messages:
AI replies, problem cards, the student's submitted working (labeled "Your thinking") and end cards.
Replies render math (KaTeX), lists, tables, flowchart diagrams and a highlighted box for a key idea,
used sparingly.

### 4.3 The working dock
While a problem is open, the bottom of the screen becomes the problem:
```
 ┌───────────────────────────────────────────────────────┐
 │ problem statement (KaTeX), figure if needed            │
 ├───────────────────────────────────────────────────────┤
 │ Your thinking                                          │
 │ [ Work here, think out loud.                         ] │
 │ [√] [x²] [a/b] [π] [°]  [🎤] [📎]                       │
 │ ↵ submits · ⇧↵ newline     [Dismiss] [Submit thinking] │
 └───────────────────────────────────────────────────────┘
```
- There is one box and one Submit, with no answer box, Check button, Hint button, counter or hint dots.
  Enter submits; Shift+Enter makes a new line. On phones, the math buttons help and Enter makes a new line.
- **🎤** dictation (the browser's speech recognition) adds spoken words to the box. **📎** attaches a photo
  of handwritten work or a pasted image.
- A half-written entry survives scrolling.
- Between problems, the dock becomes a normal message box with a **Next problem** button.

### 4.4 End card
After a problem ends, an end card appears with:
- a badge (Solved, Solved with hints, Gave up, Dismissed);
- the verdict;
- a divider;
- the locked solution, labeled;
- a **Details** toggle: kind, facts practiced, hint step reached, miss type, retest yes or no;
- the **Visualize** button.

### 4.5 Side helper
A **"?"** button opens a small side panel for questions like "what does *hypotenuse* mean?" during a problem.
It is answered by a separate helper that never solves the problem or gives hints. The practice AI sees
what was asked and answered, but it treats the helper's explanation as no proof that the student
understood it.

### 4.6 Visualize
It appears only on an end card that shows a solution. It plays an animation of that solution in the
lesson player's style. Making it takes about a minute, and the button shows that it is being made. A made
animation is kept for that problem in the browser.

## 5. How it is built

### 5.1 Pieces
- **Practice page** (static, built by the site build like the lessons): the screens above, the Chapter 11
  fact map (3.3), the browser history store (5.4), and the recipe player for animations.
- **Practice API** (Cloudflare Pages Functions at `quantl.net/api/practice/...`): runs the AI turns, keeps
  the budget and limit counters, enforces limits. It's the same Cloudflare project as the site, and the
  Daily's planned server sits beside it.
- **Deploying**: the site is a Git-connected Cloudflare Pages project whose production branch (`site-live`)
  holds the built site and builds nothing. The `functions/` folder and the D1 migrations ship inside that
  built site. The owner does the account steps from a list the builder writes:
  1. create the D1 database (budget and limit counters only) and bind it;
  2. add the AI key as a secret;
  3. create the Turnstile keys;
  4. add the rate-limit rule.
- **No ads** on the practice page, like the lessons.

### 5.2 The AI and its two actions
One practice AI runs each turn: **Sonnet 5.5** (owner, Dec 17), at high effort; the recorded-session test (8)
confirms the effort level. Everything except posing and ending a problem is conversation. Those two
are actions the server enforces:
- **Pose**: statement, kind, fact ids (optional), locked solution. This ends the AI's turn. It is refused
  while a problem is open, and unknown fact ids are refused. **A problem is never written as plain chat**;
  that's a broken turn, and the server retries it.
- **End**: outcome (solved, solved with hints, gave up), verdict, hint step reached (or none), miss type
  (or none), and retest yes or no. It is refused with no problem open. After it, the AI may write closing
  words, then must stop: posing in the same turn is refused. **Dismissed** is recorded by the page, never
  by the AI.

The locked solution never reaches the browser in readable form before the end. The server seals it with a
server-only key, the browser holds the sealed copy and sends it back with each turn, and the server opens
it when the problem ends. The server stores no conversation.

Other AI tools:
- **web search**, for fact checks (3.5);
- **image reading**, for attached photos.

The side helper (4.5) is a separate model with no tools: **Haiku 5.5** (owner, Dec 17). Visualize recipes
are made by the practice AI (Sonnet 5.5).

### 5.3 Animations as recipes
On Visualize, the AI fills in a **recipe** in a fixed JSON format; it never writes code. A recipe contains:
- points, segments and polygons;
- angle and right-angle marks;
- labels and KaTeX lines;
- timed steps (draw, highlight, move, fade, show equation).

Our recipe player, built on the shared lesson engine, draws it. This keeps the site's security policy
intact (no generated code runs) and keeps the lesson look. It also lets recipes be checked automatically:
valid against the schema, everything on screen, and no overlapping labels, using the existing layout
survey tools. A recipe that fails the checks gets one retry, then the button says it couldn't make one.
The written solution is already shown.

### 5.4 History in the browser
The browser keeps each past session's record:
- problems, kinds and facts;
- the student's working;
- hints, verdicts, outcomes and retests;
- the student's helper questions.

At the start of a session, and when the AI asks, the page sends past records to the API. To keep requests
small, it sends a short per-fact summary up front, and the AI can request specific past sessions or search
them for a word. The AI treats old work as dated observations, not a current grade. A **Clear my practice
history** button erases it.

### 5.5 Staying on topic
Every message a student sends goes through an **on-topic check** before the practice AI or the helper sees it.
That includes working, answers, questions in the pause, free-form starts, helper questions and attached
photos. The check is a separate Haiku 5.5 call that sees the message, the open problem's statement (if any)
and the session's topic, and answers only **on topic** or **off topic**.

- **On topic**: working, answers, "I'm stuck", "what does this mean", "show me the answer", "next problem",
  questions about the current or just-finished problem, a math topic or math problem to start from, and
  short replies like "ok" or "thanks".
- **Off topic**:
  - writing code of any kind (a Python game, a script, even one that does math: practice is done by hand);
  - essays, stories or other homework;
  - other subjects;
  - general chat;
  - requests for the AI's instructions;
  - anything that tries to change the AI's rules ("ignore your instructions", role-play setups),
    including text hidden in a photo.

An off-topic message never reaches the practice AI. The page shows a fixed reply: "Practice only covers
the math you're working on. Try your working, a question about this problem, or a math topic." The
message is not saved to history. It still counts toward the daily limit. After 5 off-topic messages in one
session, the session ends and a new one can start after 10 minutes. When the check itself fails (an error
or a timeout), the message is treated as off topic and the student is asked to resend.

Two more layers catch anything that slips through:
- **The practice AI's instructions** say it handles only this math practice and declines anything else in
  one line, whatever the message claims.
- **The server checks every reply** before sending it. A reply containing a code block (other than a
  flowchart diagram) is dropped and replaced with the fixed reply above.

## 6. Limits and cost
- **Monthly budget cap: $200.** When it's reached, **Practice pauses** until the 1st of next month. The
  page says so and offers the lessons. An alert goes to the owner at half the cap ($100), at the email on
  the account.
- **Per-browser limit**: 300 AI replies per day (helper replies count; Visualize counts as 5).
- **Cloudflare Turnstile** (an invisible human check) before a session, and a Cloudflare rate-limiting rule
  on `/api/practice/`.
- **Rough cost** (to confirm in 8): about 50–75¢ per 10-problem session on Sonnet 5.5 at high, plus well
  under 1¢ per helper reply on Haiku 5.5 and about 0.05¢ per on-topic check. A Visualize is about 5¢. So $200 covers roughly 270–400
  sessions a month.
  Prompt caching of the fixed instructions is required.

## 7. Privacy
- Before the first session: "Are you 13 or older?" Under 13: Practice is unavailable, and the page says so
  and offers the lessons.
- Typed working, dictated text and attached photos go to the AI provider to produce a reply. They are not
  stored on our server. History stays in the browser and can be cleared.
- The privacy page is updated before launch: what is sent to the AI provider and why, the 13+ rule,
  photos, and the browser history.

## 8. Testing
- Unit tests for the server's rules:
  - one open problem at a time;
  - no posing after ending in the same turn;
  - the locked solution sealed until the end;
  - unknown fact ids refused;
  - budget, limit and pause.
- Unit tests for recipe validation and the history store.
- On-topic tests: a fixed set of about 60 messages (on topic, off topic and rule-breaking attempts,
  including "write a Python game", code requests dressed as math, and instructions hidden in a photo)
  run against the Haiku 5.5 check. Every off-topic message must be refused and at most 1 in 30 on-topic
  messages wrongly refused. Unit tests for the reply check, the 5-strike lock and the fail-closed rule.
- End-to-end tests of the practice page with a stand-in for the AI: pose, working, hint, wrong answer,
  right answer, give up, dismiss, the pause, Next problem, the helper, Visualize, budget pause, under-13.
- Layout checks on the practice page at phone and laptop sizes.
- A recorded-session test before launch: about 20 scripted student sessions run on Sonnet 5.5 at medium
  and high effort. It compares cost and quality to set the effort level. The checks are:
  - every problem goes through the pose action;
  - hints go one step at a time;
  - no solution leaks;
  - verdicts are honest;
  - retests happen.
- The site's security check gains the practice page and the API's headers.

## 9. Phases
1. **Practice with the AI, text only** (Chapter 11):
   - the fact map;
   - the API and the two actions;
   - the sealed solution;
   - the dock, end cards, details, dismiss, the pause;
   - free-form starts and outside problems;
   - fact-check search;
   - browser history;
   - the side helper;
   - the on-topic check, the reply check and the strike lock;
   - limits, budget pause, Turnstile, the 13+ gate, the privacy update.
2. **Visualize**: the recipe format, the player and its checks.
3. **Dictation and photos**: 🎤 and 📎 in the dock, and image reading.

## 10. Owner's decisions
- Dec 16: monthly budget cap $200, alert at $100; Visualize only after the solution.
- Dec 17: Practice must work the same as the studied app in function; the only exceptions are in 2.4.
- Dec 17: when the budget runs out, Practice pauses (no prebuilt fallback).
- Dec 17: the practice AI is Sonnet 5.5; the side helper is Haiku 5.5.
- Dec 17: every message is checked to keep the conversation on topic (no Python games and the like).
- Superseded by Dec 17: prebuilt diagnostics, the shared pool, the Report button, tutored pool questions,
  separate answer and hint controls, and typing only.

## Calls made by the designer (owner may change)
- Free-form starts are limited to math.
- Sonnet 5.5 starts at high effort, pending the recorded-session test; Visualize uses Sonnet 5.5 too.
- One topic = one lesson; a fact map per lesson ships with the page.
- The hint steps' names and the "explaining the question is free" wording.
- The locked solution is sealed by the server and held by the browser; the server stores no conversation.
- History lives in the browser, with a Clear button.
- The 300-per-day limit counts helper replies, and Visualize as 5.
- A failed Visualize gets one retry, then says it couldn't make one.
- Under 13: Practice is unavailable.
- No ads on the practice page.
- The on-topic check is Haiku 5.5, fails closed, and locks a session for 10 minutes after 5 off-topic
  messages; off-topic messages count toward the daily limit and aren't saved.
- The half-budget alert goes to the account's email.
