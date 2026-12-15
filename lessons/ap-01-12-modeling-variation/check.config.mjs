// What a learner does in "Modeling Variation", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is
// held and judged in "resolve"), the drags of the explore (world points on the V-axis, the same on every stage), and the keys
// of the typed your turn (a number).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
// The braking bars frame (−3.5, 0)–(19, 5) on wide stages and (−0.5, 0)–(19, 9.5) on upright phones; the check takes the
// part both show.
const B = (b) => [[b[0], b[1]], [b[2], b[3]]];
const LAMP = B([-1, -0.8, 4, 3.5]), STORM = B([-2, -1.2, 14, 6.5]), SLINE = B([-1, -0.8, 16.5, 6]), BARS = B([-0.5, 0, 19, 5]);
const GAS = B([-1, -1, 8, 3]), PV = B([-1, -1, 13, 14.5]);
const BOXES = {
  lamp: LAMP, 'lamp-guess': LAMP, storm: STORM, 'storm-k': STORM, 'storm-line': SLINE, 'storm-guess': SLINE,
  'origin-guess': B([-3, -2, 4, 8]), 'square-guess': BARS, square: BARS, gas: GAS, 'squeeze-guess': GAS,
  'pv-explore': PV, 'pv-curve': PV, gravity: B([-1.5, -1.8, 8.5, 1.8]), 'gravity-graph': B([-0.5, -0.3, 5.5, 2.4]),
  'your-turn-why': B([-1, -1, 13, 9]), spread: B([-0.5, -1.9, 3.8, 3.6]), resolve: LAMP, teaser: PV,
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['4'];
const WRONG = ['2', '.', '2', '5'];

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
    'lamp-guess': pick('ninth', 'third'),
    'storm-guess': pick('d5', 'd45'),
    'origin-guess': pick('r', 'w1'),
    'square-guess': pick('f180', 'f90'),
    'squeeze-guess': pick('p8', 'p2'),
    'pv-explore': {
      right: (h) => drags(h, [[[3, 0], [6, 0]], [[6, 0], [1.5, 0]], [[1.5, 0], [12, 0]]], 'pv-explore'),
    },
    'factor-guess': pick('x18', 'x6'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (the direct-variation answer: a cross and its hint), then the right one; check.mjs needs Continue open at
      // the end of an explore's act, so the wrong path ends right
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
