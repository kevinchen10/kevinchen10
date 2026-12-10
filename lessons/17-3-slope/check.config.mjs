// What a learner does in "Slope", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held and judged
// at the end) and the drags of the two explores (world points are plane coordinates, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). Where a phone frames less than a
// laptop (the hook, AB, CD, the two slopes), the box is the part both show.
const HOOK = [[-4.5, -2.4], [16.5, 13.2]];
const CLIMB = [[-2.6, -2], [17.6, 14.6]];
const AB = [[-7.6, -3.6], [6.6, 5.6]];
const ABN = [[-5.2, -2.4], [3, 3.4]];
const CDN = [[-7.6, 0.6], [0.8, 5.2]];
const ABG = [[-4.4, -2.2], [2.4, 3.2]];
const CDG = [[-7, 0.8], [0.4, 4.8]];
const SIGN = [[-7, -2.2], [2.4, 5]];
const ST = [[-5.6, -4.6], [5.6, 5.1]];
const YT = [[-7.6, -3.6], [9.6, 5.6]];
const STN = [[-7.6, -3.2], [1.2, 3.6]];
const BOXES = {
  plane: HOOK, vstol: HOOK, 'steep-guess': HOOK,
  path: CLIMB, 'run-rise': CLIMB, 'left-right': CLIMB, 'slope-def': CLIMB, 'two-points': CLIMB, 'similar-idea': CLIMB, 'same-angles': CLIMB, 'why-same': CLIMB,
  'ab-guess': ABG, 'cd-guess': CDG, sign: SIGN, 'p-names': ABN, formula: ABN, 'm-name': ABN, 'formula-ab': ABN, 'formula-ab-run': ABN, order: CDN,
  flat: [[-6.2, -0.8], [2.9, 4.4]], steeper: ST, 'vertical-guess': AB, confess: AB,
  'your-turn': STN, 'your-turn-why': STN, resolve: CLIMB, teaser: YT,
};

async function drags(h, steps, label, after) {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(steps[k][0], steps[k][1]);
    await h.page.waitForTimeout(400);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${label}: Continue opened after ${k + 1} of ${steps.length} drags`);
  }
  if (await h.locked()) h.problem(`${label}: Continue still locked after the drags`);
  if (after) await after();
}

export default {
  figure: (id) => BOXES[id] || null,
  act: {
    'steep-guess': pick('p08', 'p125'),
    'two-points': {
      right: (h) => drags(h, [[[5, 4], [10, 8]], [[15, 12], [12.5, 10]], [[10, 8], [0, 0]]], 'two-points', async () => {
        if (!/different runs tried: 3 of 3/.test(await h.screenText())) h.problem('two-points: the counter should read 3 of 3');
      }),
    },
    'ab-guess': pick('s34', 's43'),
    'cd-guess': pick('m25', 'p25'),
    order: pick('same', 'flip'),
    flat: pick('zero', 'one'),
    steeper: {
      right: (h) => drags(h, [[[3.031, 1.75], [0.61, 3.447]], [[0.61, 3.447], [0.61, -3.447]], [[0.61, -3.447], [3.5, 0]]], 'steeper', async () => {
        if (!/● steep uphill\s+● steep downhill\s+● nearly flat/.test(await h.screenText())) h.problem('steeper: all three marks should be filled');
      }),
    },
    'vertical-guess': pick('undef', 'zero'),
    'your-turn': pick('m2', 'p2'),
  },
};
