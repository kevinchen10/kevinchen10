// What a learner does in "Profit Maximization", for lessons/shared/check.mjs: the taps on each guess beat (the opening hook is held
// and judged at the end), the drags of the two cursor beats (world points are plane coordinates, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only a table or text).
const BOX = [[0, 0], [10, 6]];
const SKETCH = [[0.3, 0.4], [9.9, 4.8]]; // the farm sketch: plants, baskets and tag
const FIELD = [[0.8, 0.9], [9, 5]]; // the teaser's field and worker
const BOXES = {
  farm: SKETCH, 'hook-guess': SKETCH, 'mid-guess': BOX, 'mc-curve': BOX, 'mr-line': BOX, 'e-guess': BOX, 'mr-mc-explore': BOX, 'either-or': BOX, teaser: FIELD,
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
    'hook-guess': pick('margin', 'all'),
    'max-guess': pick('q5', 'q7'),
    'mc-guess': pick('m16', 'm72'),
    'sixth-guess': pick('down2', 'up18'),
    'mid-guess': pick('half', 'at6'),
    'e-guess': {
      right: (h) => h.drag([1.25, 0], [6.25, 0]),
      wrong: (h) => h.drag([1.25, 0], [8.75, 0]),
    },
    'mr-mc-explore': {
      right: (h) => drags(h, [[[2.5, 0], [3.75, 0]], [[3.75, 0], [6.25, 0]], [[6.25, 0], [8.125, 0]]], 'mr-mc-explore'),
    },
    'your-turn': pick('q3', 'q4'),
  },
};
