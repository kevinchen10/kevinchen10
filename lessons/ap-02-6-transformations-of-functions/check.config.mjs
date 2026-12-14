// What a learner does in "Transformations of Functions", for lessons/shared/check.mjs: the taps on each guess beat (the opening
// one is held and judged at the end), the drags of the explores and of the drag guess (world points are plane coordinates, the
// same on every stage).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const HOME = [[-4, -2], [4, 7]];
const RIGHT = [[-3, -1.5], [5, 6.5]];
const RT = [[-4, -1.5], [5, 4.5]];
const FLIP = [[-4, -5], [4, 5]];
const FLIPY = [[-5, -1.5], [5, 3.5]];
const EO = [[-3.5, -4], [3.5, 5]];
const STRETCH = [[-3, -1], [3, 6]];
const CUB = [[-4, -4], [4, 4]];
const ORDER = [[-3, -7.5], [5, 6]];
const YT = [[-4, -1], [3, 3]];
const BOXES = {
  plane: HOME, mystery: HOME, 'mystery-guess': HOME, up: HOME, 'why-up': HOME,
  'right-guess': RIGHT, 'right-reveal': RIGHT, 'why-right': RIGHT,
  both: RT, 'flip-x': FLIP, 'flip-y-guess': FLIPY, 'even-odd-guess': EO, 'even-odd': EO,
  stretch: STRETCH, 'squeeze-guess': CUB, 'squeeze-reveal': CUB, 'order-guess': ORDER, 'order-reveal': ORDER,
  resolve: HOME, 'your-turn': YT, 'your-turn-why': YT, takeaway: null, teaser: [[-1.5, -1], [3, 5]],
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };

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
    'mystery-guess': pick('m1', 'm2'),
    up: {
      right: (h) => drags(h, [[[0, 0], [0, 2]], [[0, 2], [0, -1]]], 'up'),
    },
    'right-guess': pick('r2', 'l2'),
    both: {
      right: (h) => h.drag([2, 3], [-2, 1]),
      wrong: (h) => h.drag([2, 3], [2, 1]),
    },
    'flip-y-guess': pick('left', 'right'),
    'even-odd-guess': pick('g', 'f'),
    stretch: {
      right: (h) => drags(h, [[[1, 1], [1, 2]], [[1, 2], [1, 0.5]]], 'stretch'),
    },
    'squeeze-guess': pick('half', 'double'),
    'order-guess': pick('diff', 'same'),
    'your-turn': {
      right: keys(['2', '−', '√', 'x', '+', '3', ')']),
      // a wrong try first (x, then Check: a cross and the fallback hint), then the right one; check.mjs needs Continue open
      // at the end of an explore's act, so the wrong path ends right
      wrong: async (h) => {
        await keys(['x'])(h);
        if (!(await h.locked())) h.problem('your-turn: Continue opened after a wrong answer');
        if (!/✗/.test(await h.screenText())) h.problem('your-turn: no cross after a wrong answer');
        await h.clickSel('.ap-keys [data-key="⌫"]');
        await keys(['2', '−', '√', 'x', '+', '3', ')'])(h);
      },
    },
  },
};
