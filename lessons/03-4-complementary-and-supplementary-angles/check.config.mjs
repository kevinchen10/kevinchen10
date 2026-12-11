// What a learner does in "Complementary and Supplementary Angles", for lessons/shared/check.mjs: the taps and drags on each
// guess and explore beat.
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('./src/ramp.js');

const RAD = Math.PI / 180;
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const drags = (cards) => async (h) => { for (const [card, bin] of cards) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(600); } };

// an explore: drag a ray's tip around its vertex to three new headings; the counter and the Continue lock follow
const turns = (id, word, at, len, start, stops) => async (h) => {
  const V = typeof at === 'function' ? await at(h) : at;
  const counter = async () => (await h.screenText()).match(new RegExp(`${word} tried: (\\d) of 3`))?.[1];
  let from = start;
  for (let k = 0; k < stops.length; k++) {
    await h.drag(polar(V, len, from), polar(V, len, stops[k]));
    await h.page.waitForTimeout(500);
    const n = String(k + 1);
    if ((await counter()) !== n) h.problem(`${id}: counter should read ${n} of 3, reads ${await counter()}`);
    if (k < 2 && !(await h.locked())) h.problem(`${id}: Continue opened before three tries`);
    if (k === 2 && (await h.locked())) h.problem(`${id}: Continue still locked after three tries`);
    from = stops[k];
  }
};
// the vertex of ∠A in the row (a column on a phone) of three angles
const chainA = async (h) => ((await h.page.evaluate(() => window.innerWidth)) < 700 ? [0, 5] : [-6.6, 0]);

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    // the guess at the top of the ramp: 67 is right, 30 is far off (taps 2.2 out from C)
    wall: { right: (h) => h.tapWorld(R.guessPoint(67)), wrong: (h) => h.tapWorld(R.guessPoint(30)) },
    supplement: pick('d157', 'd67'),
    kinds: {
      right: drags([['c1', 'obtuse'], ['c2', 'acute'], ['c3', 'right']]),
      wrong: drags([['c1', 'acute'], ['c2', 'obtuse'], ['c3', 'obtuse']]),
    },
    'kinds-live': { right: turns('kinds-live', 'places', [0, 0], 3, R.ANGLE, [50, 72, 14]) },
    chain: pick('equal', 'comp'),
    'chain-drag': { right: turns('chain-drag', 'sizes', chainA, 2.6, 42, [60, 25, 70]) },
    theorem5: pick('sub', 'subst'),
    three: pick('no', 'yes'),
    'your-turn': pick('d60', 'd90'),
  },
};
