# Version 1: Make the Target replaces Quick Math, and round cards wait for Start

## Intent

Two changes to version 1 of the daily game (play/v1/, the six-round game):

1. The Daily puzzle (version 2: four numbers, make the target) becomes one of version 1's rounds, in
   place of Quick Math, the mental-math speed round.
2. Every round's instructions stay on screen until the player presses Start, then fade, so every
   player knows what to do before a clock runs. Today a round's card holds about 1.6 s, fades on its
   own, and the clock starts by itself.

Version 2 stays at play/ as its own game, unchanged, with the home's two buttons and the rankings
server as built (the user's call, Dec 19).

## Goals

- Round 3 is "Make the Target" every day: the same four numbers and target as version 2 that day
  (version 2's schedule), played with version 2's cards: pick a card, an operation, then another
  card; undo and reset.
- 90 seconds. Solved within 30 s: 100. After that the score falls in a straight line to 40 at 90 s.
  Not solved: 0. (My call; easy to change.)
- "Quick Math practice" under More becomes "Make the Target practice": random solvable puzzles, no
  clock, as many as the player likes.
- Every round's opening card (all six rounds, every day, and the practice mode) shows the round's
  name, its "Round n of 6 · N seconds" line, its one-line instruction, and the how-to line that now
  appears at the bottom only after the card fades (for example "Drag up and down to set the water
  level."). The button reads Start, not Skip. The clock shows the full time and does not run.
  Pressing Start (or Enter or Space) fades the card the way it fades now, and the round and its
  clock begin.
- The end screen, the round names in saved runs, and version 1's rank add-on (site/v1-rank.js)
  name the new round.

## Non-goals

- No change to version 2 at play/, the rankings server, or the home page.
- No change to the other rounds' play or scoring.

## Anti-goals

- A clock that runs while instructions are still on screen.
- A Make the Target round whose numbers differ from version 2's that day.
- Any network request from version 1 (its policy has no connect-src for the game).

## Constraints

- Version 1 exists only as its built, minified page (lessons/home/play/v1/index.html). There is no
  source; both changes are edits to that file, as the Monthly Teasers removal was (3943723).
- The site build (tools/build-site.mjs) checks version 1's shape and adds the Learn link and
  site/v1-rank.js; those checks must keep passing or be updated with the change.
- Site look: background #0e0e0e, KaTeX_Main serif, the game's own colors.
- US spelling. No new external requests.

## Approaches

1. **Edit the built page in place** (chosen). Write the new round against the bundle's own scene
   engine and round interface, and change the round card to wait for Start. One file, the game
   stays one game, its scoring, history and end screen keep working.
2. Rebuild version 1 from scratch around version 2's code. Far larger, and it would lose version
   1's eleven-plus rounds and their animations.
3. Open version 2 in a frame as round 3. Two games' styles, sounds and keyboards fight; the score
   has to cross the frame; and the round card can't own its clock.

## Left to the builder

- How the round is wired into the bundle (round registry, the day's lineup, the scoring hook).
- How version 2's card UI is ported into version 1's stage (DOM over the stage, or the scene engine),
  as long as it looks like version 2's cards and follows version 1's look.
