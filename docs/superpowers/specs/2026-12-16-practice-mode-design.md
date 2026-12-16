# Practice mode: design

Status: draft for the owner's approval (Dec 16, 2026). Pilot: Geometry Chapter 11, The Right Triangle.

## 1. Intent

QuantL's lessons teach an idea until it makes sense. Practice is a separate mode whose job is different:
make what was learned come to mind and work in situations unlike the lesson's, through real effort.
A student should struggle a little on each problem (the friction is the point), get only as much
help as unblocks them, see an honest verdict, and leave with every miss retested.

The method below was studied from an open-source tutoring app and is restated here in our own words.
Nothing of that app's code or prompt text is used. **Builders work only from this document and must
not open that app's files.** (The app is licensed AGPL-3.0; reusing its code or text would bind
QuantL to that license.)

## 2. Goals, non-goals, anti-goals

Goals
- A Practice mode per chapter, reached from the chapter view next to Learn.
- Each topic (one lesson = one topic) opens with about 3 prebuilt diagnostic questions, then adapts.
- Adaptive questions, hints and verdicts come from an AI that reads the student's typed working.
- Hints arrive one step at a time; a full solution is available; a **Visualize** button plays a
  lesson-style animation of that exact question.
- Everything the AI makes is checked, then saved to a shared pool and reused for later students.

Non-goals (for now)
- Photos of handwritten work (planned later).
- Accounts or sign-in. Progress lives in the browser, as with lessons and the Daily.
- Practice for Algebra 2 (after the Geometry pilot).

Anti-goals: it fails even if it works if
- practice turns into re-teaching (long explanations instead of short nudges);
- help gives away what the student could still work out;
- a student is marked wrong when right (a bad answer key);
- AI spending runs past the monthly budget;
- any code or wording is taken from the studied app.

## 3. The method (our own statement)

### 3.1 What practice is for
Knowing a fact and having it come to mind when needed are different. Right after a lesson, the fact is
still "warm"; a question then only tests whether it was understood. Practice asks for facts the
student is **not** currently thinking about, in a situation that does not say which fact applies.
Each time the student has to pick the right fact themselves is a **decision point**; those are what
make practice work, so good problems are short and have several decision points, not long chains of
routine steps.

### 3.2 Three kinds of problem, in order
| Kind | What it trains | Shape |
|---|---|---|
| **Recall** | the fact comes to mind from a new kind of situation | short, 1–2 decision points |
| **Tell apart** | the right fact wins over a look-alike (e.g. sine vs cosine, 45-45-90 vs 30-60-90) | twin situations where one feature decides |
| **Chain** | several facts run together as one solution | longer, decision points where facts join |

A topic moves Recall → Tell apart → Chain. A failure at a later kind often means an earlier kind is
weaker than it looked: step back and check it. Variations that fit any kind: give the result and ask
why (backwards), and change one given and ask what breaks.

### 3.3 Choosing the next problem
Before each problem: which topic is weakest and least recently practiced, and which kind has it not
yet shown? Pick the cheapest problem that would most strengthen it or most clarify where the student
stands. **Mix topics; never give several problems on the same topic in a row.**

Difficulty follows the last result on that topic: solved cleanly → a notch harder; solved with hints →
same; missed → a notch easier (and maybe an earlier kind). Two missed problems in a row on one topic →
switch topics next time. Aim for problems the student usually solves *with effort*.

Before showing a problem, the maker solves it completely, looks for a shortcut that would skip the
intended fact (if one exists, fix or drop the problem), and confirms it needs nothing beyond the
chapter. The problem never says which fact it is about.

### 3.4 Hints: one step per request
Help can't be taken back, and the student can always think longer, so each request gives the
**smallest** step that unblocks. From the typed working, find the first place the reasoning fails
(that is often earlier than where the student feels stuck) and respond only to that. Six steps, least
to most revealing:

1. **Look again**: point at a given or a feature to re-read.
2. **Name the pattern**: describe what kind of situation this is, without naming a fact.
3. **Narrow it down**: say which group of facts applies.
4. **Name the fact**.
5. **Outline the move**: how the fact applies here; the student does the work.
6. **Show the step**.

If the working applies the wrong fact, the nudge is "check the assumption behind this step", not the
correction. **Explaining what the question means is always free** and does not count as a hint.
How many steps a problem needed sets the next difficulty (steps 1–2: about right; step 4 or more: too hard).

### 3.5 Answers and verdicts
A claimed answer is judged plainly and honestly, never softened or inflated.
- **Right**: confirm in one line and name what made it work.
- **Wrong**: say so, point to where it first goes wrong without giving the fix, give the smallest nudge,
  and wait. Keep going until the student solves it or chooses to stop. A wrong answer never by itself
  ends the problem or reveals the solution.

Each miss is sorted as: **nothing came to mind**, **wrong fact chosen**, **slip in carrying it out**,
**careless**, or **misconception** (the fact itself is held wrongly). A misconception gets short,
targeted nudges until it is repaired, still not a re-taught lesson.

### 3.6 Ending a problem, and the pause
A problem ends only when the student solves it or chooses to stop (**Show solution** counts as stopping).
The solution then appears. Between problems the student may ask about the one just finished; answers are
focused and short. The next problem comes only when the student asks for it (**Next problem**).

### 3.7 Shape of a session
- **Warm up**: 1–3 easy recall problems on the weakest topics.
- **Middle**: mixed topics, kinds and difficulty as in 3.3.
- **Close**: retest every miss, every problem that needed step 4 or more, and every stopped problem,
  each in a **new** situation, never the same problem again.

## 4. What the student sees (pilot: Chapter 11)

Entry: the chapter view gets a **Practice** button next to Learn. The student chooses one topic or
"All of Chapter 11" (mixed).

The practice screen (black background, lesson colors: yellow = their answer, blue = exact, green = right,
red = wrong, gold = emphasis):
```
 Practice · The Right Triangle                     3 of ~10
 ┌───────────────────────────────────────────────┐
 │ problem statement (KaTeX), figure if needed    │
 └───────────────────────────────────────────────┘
 Your working   [ typed text box ]  [√] [x²] [a/b] [π] [°]
 Your answer    [ ______ ]   [Check]
 [Hint]  [Show solution]  [Visualize]            hints used: ●●○○○○
```
- Typing only for now; a row of math buttons helps on phones.
- **Diagnostic questions** (the first 3 per topic) are prebuilt: their answer is checked automatically,
  their hints are the six prebuilt steps, their solution and animation are prebuilt. They need no AI.
  They run once per topic per browser; later sessions start from what they showed.
- **Prebuilt follow-ups**: each topic also has 5 more prebuilt questions (spread over the three kinds),
  so a session and its closing retest work with no AI at all. When a topic's prebuilt questions are used
  up and no AI is available, the page says so and offers to redo the ones that were missed.
- **Adaptive questions** come from the AI, which reads the typed working for every hint and answer.
- **Saved (pool) questions** are tutored the same way while the budget lasts. When the monthly cap is
  reached, or the student is under 13, they run on their six saved hint steps and answer key instead.
- **Answers** are either short (a number, an expression or a choice, checked against the answer key)
  or written "why" answers in sentences (the "backwards" and "what breaks" variations, and proof-style
  steps). The answer box grows for a written answer. Only the tutor judges a written answer, against
  the question's model answer and its key points, so written questions appear only when the AI is
  available; without it, practice uses short-answer questions only. Every prebuilt question has a short
  answer.
- **Visualize** plays the question's animation in the lesson player's style. It appears only after
  the solution is shown: it animates the solution, for a student who is still confused.

## 5. How it is built

### 5.1 Pieces
- **Practice page** (static, built by the site build like the lessons): the screen above, the prebuilt
  diagnostic sets, the session rules that need no AI (warm-up, retest list, hint counting), and the
  recipe player for animations.
- **Practice API** (Cloudflare Pages Functions at `quantl.net/api/practice/...`): calls the AI, stores
  the pool, enforces limits. Same Cloudflare project as the site; the Daily's planned server sits beside it.
- **Deploying**: the site is a Git-connected Cloudflare Pages project whose production branch
  (`site-live`) holds the built site and builds nothing. The `functions/` folder and the D1 migrations
  ship inside that built site. Practice needs Cloudflare; the notes for other hosts don't cover it.
  The owner does the account steps from a list the builder writes: create the D1 database and bind it,
  add the AI key as a secret, create the Turnstile keys, add the rate-limit rule.
- **No ads** on the practice page, like the lessons.
- **Pool** (Cloudflare D1): AI-made questions with statement, answer, hints, solution, animation recipe,
  topic, kind, difficulty, check status, use count and a "pulled" flag. No student text is stored in it.

### 5.2 AI roles (starting choices; confirmed by the recorded-session test in 8)
| Role | When | Model, effort |
|---|---|---|
| Tutor: reads working, gives hints and verdicts | every hint/answer on adaptive and pool questions while the budget lasts | Sonnet 5.5, high |
| Maker: writes a new question, its hints, solution and animation recipe | only when no pool question fits | Opus 5.5, high |
| Checker: solves a new question independently | once per new question | Haiku 5.5 |

The checker's answer must match the maker's before a question is shown or pooled. For numeric answers
the server also checks the answer by computing it where it can. For a written question the maker also
writes a model answer and 2–4 key points; the checker writes its own answer, and the question is kept
only if that answer covers every key point. A tutor's verdict on a written answer lists which key
points it found, and when unsure it says what to add rather than marking the answer wrong.

### 5.3 Animations as recipes
The AI never writes code. It fills in a **recipe** in a fixed JSON format: points, segments, polygons,
angle and right-angle marks, labels, KaTeX lines, and timed steps (draw, highlight, move, fade, show
equation). Our recipe player, built on the shared lesson engine, draws it. This keeps the site's
security policy intact (no generated code runs), keeps the lesson look, and lets recipes be checked
automatically (valid against the schema, everything on screen, no overlapping labels, using the
existing layout survey tools). A recipe that fails falls back to the written solution. Making a new
animation takes about a minute; the button shows that it is being made. Pooled animations play at once.

### 5.4 The pool
Before making a question, the API looks for a pool question matching the topic, kind and difficulty
that this browser has not seen. Only if none fits does the maker run. Pool questions can be pulled
(hidden) by the owner if a problem is found. Students see a **Report this problem** button; a question
reported from 3 different browsers is hidden until the owner looks. The owner reviews reports with a
short list of commands the builder writes; there is no admin page.

## 6. Limits and cost
- **Monthly budget cap: $200.** When reached, adaptive practice pauses until next month;
  diagnostic and pool questions keep working. An alert goes to the owner at half the cap ($100), at the email on the account.
- **Per-browser limit**: generous, 300 AI replies per day (pool and prebuilt questions don't count).
- **Cloudflare Turnstile** (invisible human check) before an AI session, and a Cloudflare rate-limiting
  rule on `/api/practice/`.
- Rough cost (to confirm in 8): a tutor reply about 2–3¢ on Sonnet 5.5 at high, so a 10-problem session
  with AI help is about 50–75¢; a new pooled question about 4¢ plus under 0.1¢ to check. Reusing pool
  questions saves the making cost, not the tutor cost.

## 7. Privacy
- Before the first adaptive (AI) question: "Are you 13 or older?" Under 13: prebuilt questions only.
- Typed working goes to the AI provider to produce a reply and is not stored on our server. The pool
  stores only AI-made questions. Progress stays in the browser.
- The privacy page is updated before launch: what is sent to the AI provider and why, the 13+ rule,
  and what the pool stores.

## 8. Testing
- Unit tests for the session rules (choosing the next topic and kind, difficulty steps, retest list,
  hint counting) and for recipe validation.
- End-to-end tests of the practice page with the AI replaced by a stand-in.
- The prebuilt diagnostic questions go through the lesson checks (layout survey, phone and laptop sizes).
- A recorded-session test before launch: about 20 scripted student sessions run against each model and
  effort choice, comparing cost and the quality of hints and verdicts.
- The site's security check gains the practice page and the API's headers.

## 9. Phases
1. **Practice page with prebuilt questions only** (Chapter 11, 5 topics × 8 questions: 3 diagnostic + 5 follow-ups): the screen, the
   six-step hints, solutions, prebuilt animations, the recipe player. Shippable on its own; no AI, no cost.
2. **AI tutor and pool**: the API, the tutor/maker/checker, Turnstile, limits, budget, the 13+ gate,
   the privacy update.
3. **Visualize made on the click** for adaptive questions, saved to the pool.

## 10. Owner's decisions (Dec 16)
- Pool questions are tutored while the budget lasts; saved hints and key otherwise.
- Written "why" answers are allowed, judged by the tutor.
- Monthly budget cap $200, alert at $100.
- Visualize only after the solution.

## Calls made by the designer (owner may change)
- One topic = one lesson; a session is one topic or the whole chapter mixed.
- The six hint steps' names and the "explaining the question is free" rule's wording.
- Prebuilt diagnostic questions follow the chapter's problem types with our own numbers and wording.
- Typed working is not stored on the server.
- The models and efforts in 5.2, pending the recorded-session test.
- 5 prebuilt follow-ups per topic besides the 3 diagnostics; diagnostics once per topic per browser.
- Practice ships on Cloudflare only; the owner does the account steps from a written list.
- No ads on the practice page.
- Report button: 3 reports from different browsers hide a pool question until the owner looks.
- The half-budget alert goes to the account's email.
