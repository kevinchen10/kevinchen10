// What a learner does in "The Coordinate Plane; Graphs of Equations; Circles", for lessons/shared/check.mjs: the taps on each
// guess beat (the opening one is held and judged in "resolve"), the drags of the explore (world points are street corners, the
// same on every stage), and the keys of the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const B = (b) => [[b[0], b[1]], [b[2], b[3]]];
const CITY = B([-0.9, -1.1, 12, 12]), PAR = B([-4, -4, 4, 7]), REG = B([-5, -4, 5, 4]), CIRC = B([-2.5, -7, 8.5, 3]), MID = B([0, 0, 12, 11]);
const BOXES = {
  city: CITY, 'corners-guess': CITY, 'find-five': CITY, circle: CITY, resolve: CITY,
  plane: B([-7, -6, 7, 7]), 'address-guess': B([-6, -5, 6, 5]), regions: REG, 'strip-guess': REG,
  distance: B([-1, -1, 8.5, 7.5]), 'closer-guess': B([-2.5, -0.5, 9, 9.5]), 'midpoint-guess': MID, midpoint: MID,
  'on-graph-guess': PAR, 'plot-line': B([-2.5, -6, 4, 8]), parabola: PAR, 'intercept-guess': PAR, intercepts: PAR, symmetry: PAR,
  'circle-guess': CIRC, 'circle-graph': CIRC, expanded: CIRC, diameter: B([-2.5, -2.5, 8.5, 8.5]),
  'complete-guess': B([-2, -2, 10.5, 10.5]), complete: B([-8.5, -3, 0.5, 5]),
  'sym-guess': B([-3, -4, 8, 4]), origin: B([-3.5, -6, 3.5, 6]), 'your-turn-why': B([-9, -2, 5, 12]), teaser: B([-2, -1.5, 20, 10]),
};
// the keypad, key by key, then Check (√ opens a parenthesis, so ")" closes it)
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['6'];
const WRONG = ['√', '7', ')'];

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
    'corners-guess': pick('c12', 'c4'),
    'address-guess': pick('r', 'w1'),
    'strip-guess': pick('r', 'w1'),
    'closer-guess': pick('P', 'same'),
    'midpoint-guess': pick('r', 'w1'),
    'on-graph-guess': pick('r', 'w1'),
    'intercept-guess': pick('r', 'w1'),
    'find-five': {
      right: (h) => drags(h, [[[8, 7], [11, 6]], [[11, 6], [6, 11]], [[6, 11], [9, 10]]], 'find-five'),
    },
    'circle-guess': pick('r', 'w1'),
    'complete-guess': pick('16', '64'),
    'sym-guess': pick('xaxis', 'yaxis'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (√7: a cross and its hint), then the right one; check.mjs needs Continue open at the end of an
      // explore's act, so the wrong path ends right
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
