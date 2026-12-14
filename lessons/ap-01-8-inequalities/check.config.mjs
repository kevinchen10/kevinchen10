// What a learner does in "Inequalities", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held
// and judged in "resolve"), the drags of the explore (world points on the real line, the same on every stage), and the keys
// of the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const FENCE = [[0, 0], [25, 25]];
const CHART = [[-5, -3.7], [7, 0.5]];
const BOXES = {
  fence: FENCE, 'fence-guess': FENCE, resolve: [[0, -10], [35, 15]],
  ray: [[-2, -0.4], [7, 0.8]], 'flip-guess': [[-10, -0.4], [5, 0.8]], flip: [[-10, -0.4], [5, 1.5]],
  'linear-guess': [[-6, -0.4], [4, 0.8]], linear: [[-6, -0.4], [4, 0.8]], between: [[-3, -0.4], [6, 0.8]],
  'quad-setup': CHART, 'quad-guess': CHART, 'test-point': [[-5, -0.3], [7, 0.3]], 'sign-chart': CHART,
  'repeated-guess': [[-2, -0.3], [7, 0.5]], repeated: [[-2, -4.7], [7, 0.5]],
  'quotient-guess': [[-3, -0.3], [5, 0.5]], quotient: [[-3, -3.7], [5, 0.5]],
  'abs-guess': [[-2, -0.4], [9, 0.8]], 'abs-distance': [[-2, -0.4], [9, 1.2]], 'abs-outside': [[-6, -0.4], [7, 0.8]],
  carnival: [[0, 0], [10, 5]], 'carnival-guess': [[0, 0], [10, 5]], 'carnival-solve': [[0, -0.4], [30, 0.8]],
  medicine: [[30, -0.4], [100, 0.8]], 'your-turn-why': [[-7, -3.7], [7, 0.5]], teaser: [[1, 1], [11, 11]],
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['(', '−', '∞', ',', '−', '3', ']', '∪', '[', '4', ',', '∞', ')'];
const WRONG = ['[', '4', ',', '∞', ')'];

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
    'fence-guess': pick('r', 'w1'),
    'flip-guess': pick('gt', 'lt'),
    'linear-guess': pick('r', 'w1'),
    'quad-guess': pick('r', 'w1'),
    // left of −2, then between, then right of 4
    'test-point': { right: (h) => drags(h, [[[0, 0], [-4, 0]], [[-4, 0], [1, 0]], [[1, 0], [6, 0]]], 'test-point') },
    'repeated-guess': pick('r', 'w1'),
    'quotient-guess': pick('r', 'w1'),
    'abs-guess': pick('r', 'w1'),
    'carnival-guess': pick('more16', 'fewer16'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first ([4, ∞), the left piece forgotten: a cross and its hint), then the right one; check.mjs needs
      // Continue open at the end of an explore's act, so the wrong path ends right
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
