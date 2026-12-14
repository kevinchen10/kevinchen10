// What a learner does in "Introduction to Perfect Competition", for lessons/shared/check.mjs: the taps on each pick (the opening one is
// held and judged at the end), the drags of the two cursor guesses and the three drags of the price line (world points are plane
// coordinates, the same on every stage: x = 4 Q / 3 and y = P / 4 on the farm's graph).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only a sketch, a table or text).
const BOX = [[0, 0], [10, 6]];
const BOXES = {
  'market-d': BOX, 'market-s': BOX, 'ask-19': BOX, 'ask-17': BOX, 'firm-demand': BOX, 'three-names': BOX,
  'cost-table': BOX, 'mc-curve': BOX, 'q-guess': BOX, 'pmc-rule': BOX, 'rises-through': BOX, 'two-steps': BOX, 'econ-profit': BOX,
  'atc-curve': BOX, 'profit-guess': BOX, 'per-unit': BOX, 'price-drag': BOX, 'rule-card': BOX, resolve: BOX,
  'your-turn': BOX, 'your-turn-why': BOX, 'your-turn-even': BOX, teaser: BOX,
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
    'hook-guess': pick('p14', 'p10'),
    'ask-19': pick('none', 'fewer'),
    'q-guess': {
      right: (h) => h.drag([1.333, 0], [6.667, 0]),
      wrong: (h) => h.drag([1.333, 0], [5.333, 0]),
    },
    'profit-guess': pick('p360', 'p4'),
    'price-drag': {
      right: (h) => drags(h, [[[0, 4.5], [0, 5.5]], [[0, 5.5], [0, 3.5]], [[0, 3.5], [0, 3.0]]], 'price-drag'),
    },
    'your-turn': {
      right: (h) => h.drag([8.667, 0], [5.333, 0]),
      wrong: (h) => h.drag([8.667, 0], [1.0, 0]),
    },
  },
};
