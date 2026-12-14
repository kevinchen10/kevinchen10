// What a learner does in "Real Numbers", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held and
// judged in "resolve"), the drags of the explore (world points are feet in the garden, the same on every stage), and the keys of
// the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const TABLE = [[0, 1.1], [4.4, 2.5]]; // the same world box covers part of the table in both of its layouts
const KINDS = [[-6, -0.5], [6, 0.6]];
const NEAR0 = [[-1, -0.5], [2.4, 1.9]];
const GARDEN = [[0, 0], [33, 12]];
const IV = [[-3, 0], [8, 2.2]];
const BOXES = {
  highs: TABLE, diffs: TABLE, 'close-guess': TABLE,
  counting: KINDS, rationals: NEAR0, decimals: NEAR0, 'repeat-guess': NEAR0, 'line-up': NEAR0, subtract: NEAR0,
  diagonal: [[0, -0.3], [1.6, 1.1]], 'which-irr': KINDS, 'real-numbers': [[0.4, 0.4], [7.6, 7]],
  garden: GARDEN, 'garden-guess': GARDEN, distribute: GARDEN, stretch: [[0, 0], [45, 12]], negatives: null,
  'order-guess': [[-2.6, -0.2], [-2.1, 0.5]], intervals: IV, 'smallest-guess': [[-0.4, -0.2], [1.4, 0.3]],
  zoom: [[-0.0003, -0.0004], [0.0013, 0.0006]], 'both-guess': IV, union: IV,
  abs: [[-8, -0.5], [8, 1]], 'abs-inside': [[2, -0.4], [5, 1]], distance: [[-8, -0.5], [6, 1]],
  'your-turn': null, 'your-turn-why': [[1, -0.4], [4, 1]], resolve: [[64, 0], [86, 0.3]], takeaway: null, teaser: [[0, -6], [140, 30]],
};
// the keypad, key by key, then Check (√ opens a parenthesis, so ")" closes it)
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['3', '−', '√', '5', ')'];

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
    'close-guess': pick('thu', 'wed'),
    'repeat-guess': pick('yes', 'no'),
    'which-irr': pick('s7', 's9'),
    'garden-guess': pick('r', 'w1'),
    stretch: {
      right: (h) => drags(h, [[[33, 6], [29, 6]], [[29, 6], [40, 6]], [[40, 6], [35, 6]]], 'stretch'),
    },
    'order-guess': pick('rs5', 'r25'),
    'smallest-guess': pick('none', 'zero'),
    'both-guess': pick('i1', 'i2'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (√5 − 3, the bars just dropped: a cross and its hint), then the right one; check.mjs needs Continue
      // open at the end of an explore's act, so the wrong path ends right
      wrong: async (h) => {
        await keys(['√', '5', ')', '−', '3'])(h);
        if (!(await h.locked())) h.problem('your-turn: Continue opened after a wrong answer');
        if (!/✗/.test(await h.screenText())) h.problem('your-turn: no cross after a wrong answer');
        const n = await h.page.evaluate(() => document.querySelector('.ap-ans-in').value.length);
        for (let i = 0; i < n; i++) await h.clickSel('.ap-keys [data-key="⌫"]');
        await keys(RIGHT)(h);
      },
    },
  },
};
