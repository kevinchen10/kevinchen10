// What a learner does in "Complex Numbers", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held
// and judged in "resolve"), the drags of the explore (world points: x along the real line, the same on every stage), and the
// keys of the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const LINE = [[-2, -2.2], [21, 2.2]];
const LOOP = [[-2.6, -2.6], [2.6, 2.6]];
const BOXES = {
  'never-zero': LINE, 'why-never': LINE,
  parts: [[-0.3, 0.8], [7, 4.8]],
  powers: LOOP, 'power-guess': LOOP,
  teaser: [[10, 0], [27, 11]],
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['3', '+', '4', 'i'];
const WRONG = ['7', '−', 'i'];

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
    'count-guess': pick('n2', 'n0'),
    'never-zero': {
      right: (h) => drags(h, [[[0, 0], [3, 0]], [[3, 0], [6, 0]], [[6, 0], [1.5, 0]]], 'never-zero'),
    },
    'parts-guess': pick('m7', 'm7i'),
    'solve-guess': pick('p5i', 'm5'),
    'subtract-guess': pick('r', 'w'),
    'multiply-guess': pick('r', 'w1'),
    'power-guess': pick('m1', 'p1'),
    'conj-guess': pick('r', 'w1'),
    'divide-guess': pick('c', 's'),
    'root-guess': pick('m6', 'p6'),
    'pair-guess': pick('c', 'n'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (dividing part by part: a cross and its hint), then the right one; check.mjs needs Continue open at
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
