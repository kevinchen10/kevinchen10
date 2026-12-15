// What a learner does in "Rational Expressions", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is
// held and judged in "resolve"), the drags of the explore (world points on the real line, the same on every stage), and the
// keys of the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const CIRCUIT = [[-2, -2.6], [12, 4.9]];
const BOXES = {
  circuit: CIRCUIT, 'circuit-guess': CIRCUIT, parallel: CIRCUIT, resolve: CIRCUIT,
  domain: [[-6, 0], [7, 1.3]],
  'domain-root': [[-2, 0], [8, 1.3]],
  'near-three': [[-1, -0.4], [7, 0.4]],
  teaser: [[-2, -0.4], [2, 2.2]],
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['(', '3', 'x', '−', '5', ')', '/', '(', '(', 'x', '+', '1', ')', '(', 'x', '−', '3', ')', ')'];
const WRONG = ['3', '/', '(', '2', 'x', '−', '2', ')'];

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
    'circuit-guess': pick('a2', 'a9'),
    'domain-guess': pick('r', 'w1'),
    // x = 3, then 5 (Continue still locked), then 2
    'near-three': { right: (h) => drags(h, [[[1, 0], [3, 0]], [[3, 0], [5, 0]], [[5, 0], [2, 0]]], 'near-three') },
    'cancel-guess': pick('r', 'w1'),
    'divide-guess': pick('r', 'w1'),
    'add-guess': pick('r', 'w1'),
    'lcd-guess': pick('r', 'w1'),
    'conjugate-guess': pick('r', 'w1'),
    'errors-guess': pick('r', 'w1'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (tops added and bottoms added: a cross and its hint), then the right one; check.mjs needs Continue
      // open at the end of an explore's act, so the wrong path ends right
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
