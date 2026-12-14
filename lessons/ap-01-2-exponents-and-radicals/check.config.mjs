// What a learner does in "Exponents and Radicals", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is
// held and judged in "resolve"), the drags of the explore (world points are feet on the road, the same on every stage), and the
// keys of the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const ROAD = [[0, 0], [136, 36]];
const BOXES = {
  skid: ROAD, 'skid-guess': ROAD, resolve: ROAD,
  confess: [[-7, -0.3], [7, 3.3]], 'combine-area': [[0, 0], [8, 1.414]],
  'skid-slide': [[0, 0], [296, 16]], teaser: [[0, 0], [30, 30]],
};
// the keypad, key by key, then Check (√ opens a parenthesis, so ")" closes it)
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['7', '√', '3', ')'];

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
    'skid-guess': pick('x2', 'x4'),
    'sign-guess': pick('diff', 'same16'),
    'product-guess': pick('p7', 'p12'),
    'power-guess': pick('p12', 'p7'),
    'zero-guess': pick('one', 'zero'),
    'group-guess': pick('r', 'w1'),
    'sci-guess': pick('r', 'w1'),
    'root-guess': pick('f4', 'f5'),
    'undo-guess': pick('p6', 'm6'),
    'third-guess': pick('two', 'eight3'),
    'skid-slide': {
      right: (h) => drags(h, [[[30, 8], [120, 8]], [[120, 8], [270, 8]]], 'skid-slide'),
    },
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (√87, adding under one root: a cross and its hint), then the right one; check.mjs needs Continue
      // open at the end of an explore's act, so the wrong path ends right
      wrong: async (h) => {
        await keys(['√', '8', '7', ')'])(h);
        if (!(await h.locked())) h.problem('your-turn: Continue opened after a wrong answer');
        if (!/✗/.test(await h.screenText())) h.problem('your-turn: no cross after a wrong answer');
        const n = await h.page.evaluate(() => document.querySelector('.ap-ans-in').value.length);
        for (let i = 0; i < n; i++) await h.clickSel('.ap-keys [data-key="⌫"]');
        await keys(RIGHT)(h);
      },
    },
  },
};
