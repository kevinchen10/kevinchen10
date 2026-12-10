// What a learner does in "The Distance Formula", for lessons/shared/check.mjs: the tap on the number line of the held guess, the
// taps on each guess beat, and the drags of the one explore (world points are plane coordinates, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text).
const COURT = [[-4.4, -1.8], [20.6, 13.6]];
const GUESS = [[-4.4, -5.8], [20.6, 13.6]];
const PLANE_COURT = [[-4.2, -1.6], [19.6, 13.6]];
const GEN = [[-3.4, -2.2], [10.4, 7.9]];
const ANY = [[-6.6, -5.6], [9.6, 7.9]];
const YT = [[-5.6, -3.6], [9.6, 7.6]];
const TEASE = [[-9, -2.2], [13, 10.5]];
// the guess line's height: lower on a phone (the player's narrow layout is a stage under 700 px wide)
const guessY = async (h) => ((await h.page.evaluate(() => innerWidth < 700)) ? -8.6 : -4.6);

const BOXES = {
  throw: COURT, 'throw-guess': GUESS,
  'plane-on': PLANE_COURT, need: PLANE_COURT, 'legs-court': PLANE_COURT, 'leg-lengths': PLANE_COURT, idea: PLANE_COURT,
  general: GEN, subscripts: GEN, perps: GEN, 'pyth-eq': GEN, 'why-equal': GEN, 'swap-in': GEN, 'feet-coords': GEN, 'ruler-legs': GEN,
  bars: GEN, 'bars-go': GEN, root: GEN, card: GEN,
  'any-pair': ANY, 'your-turn': YT, 'your-turn-why': YT,
  'back-court-x': PLANE_COURT, 'back-court-y': PLANE_COURT, subtract: PLANE_COURT, 'square-add': PLANE_COURT, resolve: GUESS,
  teaser: TEASE,
};

async function drags(h, steps, label) {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(steps[k][0], steps[k][1]);
    await h.page.waitForTimeout(400);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${label}: Continue opened after ${k + 1} of ${steps.length} drags`);
  }
  if (await h.locked()) h.problem(`${label}: Continue still locked after the drags`);
}

export default {
  figure: (id) => BOXES[id] || null,
  act: {
    'throw-guess': { right: async (h) => h.tapWorld([6.6, await guessY(h)]), wrong: async (h) => h.tapWorld([9.6, await guessY(h)]) },
    'leg-lengths': pick('l15_3', 'l15_10'),
    idea: pick('pyth', 'ineq'),
    'why-equal': pick('para', 'isos'),
    bars: pick('same', 'diff'),
    'any-pair': {
      right: async (h) => {
        await drags(h, [[[2, 6], [-3, 4]], [[7, 2], [5, -3]], [[-3, 4], [1, 1]]], 'any-pair');
        if (!/moves: 3 of 3\s+● a point outside quadrant I/.test(await h.screenText())) h.problem('any-pair: the counter should read 3 of 3 with a point outside quadrant I');
      },
    },
    'your-turn': pick('no', 'yes'),
  },
};
