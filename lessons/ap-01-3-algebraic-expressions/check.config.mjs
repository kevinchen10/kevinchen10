// What a learner does in "Algebraic Expressions", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is
// held and judged in "resolve"), the drags of the explore (world points: x along the slider under the picture, the same on every
// stage), and the keys of the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const FIELD = [[-2, -2], [52, 52]];
const PRODUCT = [[0, 0], [8, 6.5]];
const BOXES = {
  field: FIELD, 'field-guess': FIELD, 'four-strips': FIELD, resolve: FIELD,
  'product-area': PRODUCT, 'product-guess': PRODUCT, foil: PRODUCT,
  'any-x': [[0, -2.2], [7, 6]], 'square-area': [[0, 0], [9, 9]], 'corner-cut': [[0, 0], [10, 7]],
  common: [[0, 0], [4.5, 7.5]], tiles: [[0, 0], [8, 6]],
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['(', '3', 'x', '−', '4', ')', '(', '2', 'x', '+', '3', ')'];
const WRONG = ['(', '3', 'x', '+', '4', ')', '(', '2', 'x', '−', '3', ')'];
const Y = -2.2;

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
    'field-guess': pick('a900', 'a1000'),
    'degree-guess': pick('d5', 'd4'),
    'subtract-guess': pick('r', 'w'),
    'product-guess': pick('r', 'w1'),
    'any-x': {
      right: (h) => drags(h, [[[2.5, Y], [1, Y]], [[1, Y], [3.5, Y]], [[3.5, Y], [2, Y]]], 'any-x'),
    },
    'square-guess': pick('r', 'w1'),
    'pair-guess': pick('35', '44'),
    'squares-guess': pick('r', 'w1'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (the swapped signs: a cross and its hint), then the right one; check.mjs needs Continue open at the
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
