// What a learner does in "Graphing Perfect Competition", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held and
// judged in resolve), the drags of the two price-line explores (world points are the figure's world coordinates: the price handle sits on the
// dollar axis at x = 0, and a price P is at height P / 4) and the your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const BOX = [[0, 0], [10, 6]];
// beats with no world figure on stage (a card, a list, the your turn's cards), and the sketches, which sit in part of the box
const OFF = new Set(['quote', 'your-turn', 'your-turn-why', 'takeaway']);
const SKETCH = { 'fixed-stays': [[0.8, 0.2], [5.4, 5.0]], 'variable-goes': [[0.8, 0.2], [9.6, 5.0]], 'close-guess': [[0.8, 0.2], [9.6, 5.0]], sunk: [[0.8, 0.2], [9.4, 5.0]],
  parks: [[0.8, 0], [9.2, 5.2]], confess: [[0.6, 1.4], [9.4, 4.7]] };

async function drags(h, steps, label) {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(steps[k][0], steps[k][1]);
    await h.page.waitForTimeout(400);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${label}: Continue opened after ${k + 1} of ${steps.length} drags`);
  }
  if (await h.locked()) h.problem(`${label}: Continue still locked after the drags`);
}

export default {
  figure: (id) => (OFF.has(id) ? null : SKETCH[id] || BOX),
  act: {
    'hook-guess': pick('grow', 'shut'),
    'total-guess': pick('t18', 't360'),
    'loss-guess': pick('l14', 'l12'),
    // the price starts at $10: $18, then $14, then $12 (profit, break-even, loss)
    'drag-profit': { right: (h) => drags(h, [[[0, 2.5], [0, 4.5]], [[0, 4.5], [0, 3.5]], [[0, 3.5], [0, 3.0]]], 'drag-profit') },
    'close-guess': pick('m14', 'zero'),
    // the price starts at $12: $13, then $10, then $8 (grow better, same, shut better)
    'shutdown-drag': { right: (h) => drags(h, [[[0, 3.0], [0, 3.25]], [[0, 3.25], [0, 2.5]], [[0, 2.5], [0, 2.0]]], 'shutdown-drag') },
    'supply-guess': pick('mc-above', 'mc-all'),
    'your-turn': pick('pe', 'se'),
  },
};
