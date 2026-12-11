// What a learner does in "The Midpoint Formula", for lessons/shared/check.mjs: the taps on each guess beat and the drags of the
// two explores (world points are plane coordinates, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). Where a phone frames more than a
// laptop, the box is the part both show.
const WIRE = [[-5, -10], [61, 52]];
const ONE = [[-6.6, -1.8], [8.6, 1.4]];
const TWO = [[-1.6, -2.6], [12.6, 8.8]];
const ANY = [[-6.6, -5.6], [9.6, 7.6]];
const HALF = [[-1.6, -8.6], [6.6, 1.6]];
const YT = [[-5.4, -7.1], [7.4, 3.2]];
const BOXES = {
  wire: WIRE, coords: WIRE, 'halfway-guess': WIRE, need: WIRE, 'back-wire': WIRE, resolve: WIRE,
  'one-d': ONE, equal: ONE, ruler: ONE, substitute: ONE, 'add-x': ONE, 'add-x1': ONE, divide: ONE, average: ONE, confess: ONE, 'either-way': ONE,
  'plane-need': TWO, feet: TWO, idea: TWO, around: TWO, drops: TWO, corr: TWO, 'aas-guess': TWO, 'um-vp': TWO, 'copy-down': TWO, 's-mid': TWO, 'same-y': TWO, card: TWO,
  'any-seg': ANY, 'half-rule': HALF, 'your-turn': YT, 'your-turn-why': YT,
  teaser: [[-6, -8], [6, 8]],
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
    'halfway-guess': pick('half', 'y'),
    // P₂ starts at 5: to the left of P₁ (at −3), then back to the right
    'either-way': {
      right: (h) => drags(h, [[[5, 0], [-5, 0]], [[-5, 0], [2, 0]]], 'either-way', async () => {
        if (!/● P₂ left of P₁\s+● P₂ right of P₁/.test(await h.screenText())) h.problem('either-way: the counter should show both sides');
      }),
    },
    idea: pick('yes', 'dep'),
    'aas-guess': pick('aas', 'sss'),
    // P₁ into quadrant II, P₂ into quadrant IV, P₁ again into quadrant III
    'any-seg': {
      right: (h) => drags(h, [[[1, 1], [-4, 3]], [[7, 5], [5, -3]], [[-4, 3], [0, -4]]], 'any-seg', async () => {
        if (!/moves: 3 of 3\s+● a point outside quadrant I/.test(await h.screenText())) h.problem('any-seg: the counter should read 3 of 3 with the mark filled');
      }),
    },
    'half-rule': pick('origin', 'always'),
    'your-turn': pick('f', 'mid'),
  },
};
