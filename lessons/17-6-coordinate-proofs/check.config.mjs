// What a learner does in "Coordinate Proofs", for lessons/shared/check.mjs: the taps on each guess beat and the drags of the two
// explores (world points are plane coordinates, the same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). Where a phone frames more than a
// laptop (the page with a figure beside it), the box is the part both show: the page.
const PAGE = [[-4, -5.4], [4, 5]];
const RECT = [[-1.6, -1.6], [8.4, 5.6]];
const TRI = [[-1.6, -1.6], [7.8, 5.6]];
const PG = [[-1.6, -1.6], [10, 5]];
const BOXES = {
  descartes: PAGE, idea: PAGE, 'proof-guess': PAGE, resolve: PAGE,
  'rect-given': RECT, 'place-guess': RECT, letters: RECT, 'c-guess': RECT, 'any-rect': RECT, 'ac-x': RECT, 'ac-y': RECT, 'ac-simplify': RECT,
  'db-x': RECT, 'db-y': RECT, 'db-simplify': RECT, equal: RECT,
  'mid-given': TRI, place2: TRI, 'm-guess': TRI, 'n-mid': TRI, 'n-same': TRI, 'slopes-idea': TRI, 'slopes-tool': TRI, 'slope-mn': TRI, 'slope-run': TRI,
  'slope-top': TRI, 'slope-bottom': TRI, parallel: TRI, 'drag-c': TRI,
  pgram: PG, 'your-turn': PG, 'your-turn-why': PG,
  teaser: [[-5, -4.6], [5, 4.8]],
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
    'proof-guess': pick('all', 'one'),
    'place-guess': pick('corner', 'center'),
    'c-guess': pick('ab', 'ba'),
    // C starts at (5, 3): wider, then taller, then square
    'any-rect': {
      right: (h) => drags(h, [[[5, 3], [6, 2]], [[6, 2], [2, 4.5]], [[2, 4.5], [3, 3]]], 'any-rect', async () => {
        if (!/moves: 3 of 3\s+● wider than tall\s+● taller than wide/.test(await h.screenText())) h.problem('any-rect: the counter should read 3 of 3 with both marks filled');
      }),
    },
    'm-guess': pick('half', 'ac'),
    // C starts at (2, 4): left of A, right of B, then back over the middle
    'drag-c': {
      right: (h) => drags(h, [[[2, 4], [-1, 3]], [[-1, 3], [6.5, 2]], [[6.5, 2], [3, 4.5]]], 'drag-c', async () => {
        if (!/moves: 3 of 3\s+● C left of A\s+● C right of B/.test(await h.screenText())) h.problem('drag-c: the counter should read 3 of 3 with both marks filled');
      }),
    },
    'your-turn': pick('bisect', 'equal'),
  },
};
