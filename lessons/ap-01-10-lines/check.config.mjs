// What a learner does in "Lines", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held and judged
// in "resolve"), the drags of the explore (world points on the y-axis, the same on every stage), and the keys of the typed your
// turn (an equation: the keypad gains y and =).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const B = (b) => [[b[0], b[1]], [b[2], b[3]]];
const POOL = B([-2, -1.5, 20, 10]), PLANE = B([-1, -1, 8.5, 8]), AB = B([-4, -2, 6, 6]), TWO = B([-4, -2, 4, 9]), FAM = B([-6, -4, 6, 5]);
// the perpendicular beats frame (−4, −2)–(5, 5) on wide stages and (−3, −1)–(4, 4.5) on upright phones; the check takes the
// smaller box, which every stage shows
const ICPT = B([-3, -4, 8, 3]), PERP = B([-3, -1, 4, 4.5]);
const BOXES = {
  pool: POOL, 'pool-guess': POOL, plot: PLANE, 'run-rise': PLANE, 'slope-formula': PLANE, 'pool-line': PLANE, resolve: B([-1, -1, 8.5, 10]),
  'slope-guess': AB, 'any-two': AB, 'four-lines': B([-5, -4, 5, 5]), 'point-slope': B([-5, -3, 8, 5]), sketch: B([-3, -6, 7, 2]),
  'two-points-guess': TWO, 'either-point': TWO, 'slope-intercept': B([-2, -2, 5, 7]), 'solve-for-y': B([-3, -3, 6, 5]),
  'vertical-guess': B([-3, -4, 7, 4]), 'intercepts-guess': ICPT, intercepts: ICPT, family: FAM, parallel: FAM,
  'parallel-guess': B([-6, -4, 3, 6]), 'perp-guess': PERP, 'perp-turn': PERP, 'corner-guess': B([0, -0.5, 10, 10]),
  'your-turn-why': B([-1, -4, 7, 6]), teaser: B([-1, -1.5, 6.5, 11]),
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['y', '=', '−', '2', '/', '3', 'x', '+', '3'];
const WRONG = ['y', '=', '2', '/', '3', 'x', '−', '1'];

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
    'pool-guess': pick('d15', 'd0'),
    'slope-guess': pick('r', 'w1'),
    'two-points-guess': pick('r', 'w1'),
    'read-guess': pick('r', 'w1'),
    'vertical-guess': pick('r', 'w1'),
    'intercepts-guess': pick('x5', 'x10'),
    family: {
      right: (h) => drags(h, [[[0, 1], [0, 3]], [[0, 3], [0, -2]], [[0, -2], [0, 0]]], 'family'),
    },
    'parallel-guess': pick('s2', 's4'),
    'perp-guess': pick('r', 'w1'),
    'corner-guess': pick('cR', 'cP'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (the reciprocal slope: a cross and its hint), then the right one; check.mjs needs Continue open at the
      // end of an explore's act, so the wrong path ends right
      wrong: async (h) => {
        await keys(WRONG)(h);
        if (!(await h.locked())) h.problem('your-turn: Continue opened after a wrong answer');
        if (!/✗/.test(await h.screenText())) h.problem('your-turn: no cross after a wrong answer');
        const n = await h.page.evaluate(() => document.querySelector('.ap-ans-in').value.length);
        for (let i = 0; i < n; i++) await h.clickSel('.ap-keys [data-key="⌫"]');
        await keys(RIGHT)(h);
      },
    },
  },
};
