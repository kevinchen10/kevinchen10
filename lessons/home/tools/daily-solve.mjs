// Plays the daily game (lessons/home/daily) in a browser test: starts today's puzzle and solves it with
// the keyboard, as daily/test/site.e2e.mjs does (a card's position, an operator key, another position),
// with moves from the game's own solver for the cards and target on the screen.
//   import { startPuzzle, playMoves, solvePuzzle, screen } from './daily-solve.mjs';
//   f: the game's document (a Page, or the Frame in play/index.html's shell); page: the Page, for the keyboard.
import { solve } from '../daily/tools/load-solver.mjs';

// keyboard moves for a solution tree: [a, op, b] with 1-based card positions, as the game reads them
export function movesFor(nums, tree) {
  let cards = nums.map((v, i) => ({ v, id: i })), next = nums.length; const used = new Set(), out = [];
  const leafId = v => { const c = cards.find(c => c.v === v && !used.has(c.id) && c.id < nums.length); used.add(c.id); return c.id; };
  const walk = n => {
    if (n.leaf) return leafId(n.v[0]);
    const l = walk(n.l), r = walk(n.r), a = cards.findIndex(c => c.id === l), b = cards.findIndex(c => c.id === r);
    out.push([a + 1, n.op, b + 1]);
    const c = cards.slice(); c[b] = { id: next++ }; c.splice(a, 1); cards = c; return c.find(x => x.id === next - 1).id;
  };
  walk(tree); return out;
}

/** The game's screen: 'home', 'play' or 'results' (the one of its three layers shown), or '' while it loads. */
export const screen = f => f.evaluate(() => ['home', 'play', 'results'].find(id => { const e = document.getElementById(id); return e && !e.hidden; }) || '');

/** Presses Start (or, with { button: '#again' }, "Play again for practice" on the results, which starts at once)
    and waits until the four cards are dealt and the clock runs. Returns {numbers, target}. */
export async function startPuzzle(f, { timeout = 30000, button = '#start' } = {}) {
  await f.waitForSelector(button, { timeout });
  await f.click(button);
  await f.waitForFunction(() => document.querySelectorAll('#cards .card .num').length === 4 && !/\bidle\b/.test(document.getElementById('clock').className)
    && document.getElementById('clock').textContent !== '0:00.0', null, { timeout });
  const numbers = (await f.$$eval('#cards .card .num', e => e.map(x => x.textContent.trim()))).map(Number);
  const target = Number(((await f.getAttribute('#tsvg', 'aria-label')) || '').replace(/^Target /, ''));
  return { numbers, target };
}

/** Solves the puzzle on the screen (after startPuzzle). Resolves true once the results show the solve. */
export async function playMoves(f, page, { numbers, target }, { timeout = 30000 } = {}) {
  const sol = solve(numbers, target).sols[0];
  if (!sol) throw new Error(`no solution for ${numbers} → ${target}`);
  // the game turns down a solve faster than a person could play (under 1.5 s on its clock)
  await page.waitForTimeout(2000);
  for (const [a, op, b] of movesFor(numbers, sol.tree)) {
    await page.keyboard.press(String(a)); await page.keyboard.press(op); await page.keyboard.press(String(b));
    await page.waitForTimeout(450);
  }
  // the results of a solve: "Solved" (the day's run) or "Practice run", with the time written big
  return f.waitForFunction(() => { const r = document.getElementById('results'); return r && !r.hidden && !!document.getElementById('bigtime') && /Solved|Practice run/.test(r.textContent); }, null, { timeout })
    .then(() => true, () => false);
}

/** Starts today's puzzle (the day's run, or practice once that is played) and solves it. Resolves true once the results show the solve. */
export async function solvePuzzle(f, page, opts = {}) {
  return playMoves(f, page, await startPuzzle(f, opts), opts);
}
