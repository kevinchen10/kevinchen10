// What a learner does in "Firm Costs", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held and
// judged at the end), the point tap of the crossing, and the drags of the explores and the last guess. World points are the
// figure's world coordinates (the per-unit panel always sits at (0, 0)-(10, 6)).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const BOX = [[0, 0], [10, 6]];
// beats with no world figure on stage (a table, a card or a list alone), and the sketches, which sit in part of the box
const OFF = new Set(['quote', 'production', 'fewer-bushels', 'fixed-cost', 'variable-cost', 'tc-guess', 'takeaway']);
const SKETCH = { farm: [[1, 0.5], [9, 4.5]], 'hook-guess': [[1, 0.5], [9, 4.5]], salsa: [[0.8, 0.2], [6, 4]], 'gpa-guess': [[1, 1.8], [9, 3.5]],
  specialize: [[1, 0.5], [9, 4.5]], 'your-turn': [[1, 0.5], [5, 4]], 'your-turn-why': [[1, 0.5], [5, 4]] };

async function drags(h, steps, label, counter) {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(steps[k][0], steps[k][1]);
    await h.page.waitForTimeout(400);
    if (counter && !counter(await h.screenText(), k)) h.problem(`${label}: the counter did not advance after drag ${k + 1}`);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${label}: Continue opened after ${k + 1} of ${steps.length} drags`);
  }
  if (await h.locked()) h.problem(`${label}: Continue still locked after the drags`);
}

export default {
  figure: (id) => (OFF.has(id) ? null : SKETCH[id] || BOX),
  act: {
    'hook-guess': pick('both', 'down'),
    'tc-guess': pick('t1000', 't600'),
    'steeper-guess': pick('steeper', 'flatter'),
    'mc-guess': pick('m180', 'm876'),
    'mid-guess': pick('half', 'at8'),
    'atc-guess': pick('u', 'down'),
    'gap-explore': {
      right: (h) => drags(h, [[[1, 0], [4, 0]], [[4, 0], [8, 0]], [[8, 0], [2, 0]]], 'gap-explore', (t, k) => new RegExp(`quantities: ${k + 1} of 3`).test(t)),
    },
    'cross-guess': { right: (h) => h.tapWorld([3, 1.728]), wrong: (h) => h.tapWorld([7, 4.5]) },
    'gpa-guess': pick('down', 'up'),
    'mc-atc-explore': {
      right: (h) => drags(h, [[[5, 0], [1.5, 0]], [[1.5, 0], [3, 0]], [[3, 0], [6, 0]]], 'mc-atc-explore'),
    },
    'avc-low-drag': { right: (h) => h.drag([0.909, 0], [5.455, 0]), wrong: (h) => h.drag([0.909, 0], [3.636, 0]) },
    'your-turn': pick('p4', 'p5'),
  },
};
