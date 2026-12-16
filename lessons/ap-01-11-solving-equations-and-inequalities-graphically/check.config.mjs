// What a learner does in "Solving Equations and Inequalities Graphically", for lessons/shared/check.mjs: the taps on each guess
// beat (the opening one is held and judged in "resolve"), the drags of the explore (world points on x = 3, the same on every
// stage), and the keys of the typed your turn (intervals).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): for zoom-in the box it starts and
// ends on, for hidden the corner it ends zoomed into.
const B = (b) => [[b[0], b[1]], [b[2], b[3]]];
const HOOK = B([-1, -1.5, 6.5, 11]), TWO = B([-1, -3, 6, 5]), QUADS = B([-1, -5, 7, 8]), LINES = B([-1, -4, 5, 8]), WINDOW = B([0.5, -7, 6.3, 7]);
const BELOW = B([-3, -5, 5, 6]), TWOG = B([-3, -3, 2.5, 6]), CUBIC = B([-2, -9, 5, 5]);
const BOXES = {
  'two-sides': HOOK, 'count-guess': HOOK, 'two-methods': TWO, 'zero-card': TWO, 'three-quads': QUADS, 'c-explore': QUADS, 'why-count': QUADS,
  'approx-exact': QUADS, 'lines-guess': LINES, intersect: LINES, 'one-graph': LINES, interval: WINDOW, 'zoom-in': WINDOW, 'ineq-idea': TWO,
  'below-guess': BELOW, below: BELOW, 'strict-guess': BELOW, 'two-graph-guess': TWOG, 'two-graph': TWOG, 'cubic-guess': CUBIC, cubic: CUBIC,
  'your-turn-why': B([-2.5, -3.5, 3.2, 3.5]), hidden: B([-0.01, -0.2, 0.05, 0.08]), resolve: B([-1, -7.5, 6.5, 7.5]), teaser: B([-1, -0.5, 4, 3.5]),
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const RIGHT = ['(', '−', '∞', ',', '−', '1', ']', '∪', '[', '1', ',', '2', ']'];
const WRONG = ['[', '−', '1', ',', '2', ']'];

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
    'count-guess': pick('n4', 'n2'),
    'c-explore': {
      right: (h) => drags(h, [[[3, -4], [3, -2]], [[3, -2], [3, 0]], [[3, 0], [3, 2]]], 'c-explore'),
    },
    'lines-guess': pick('x28', 'x04'),
    'below-guess': pick('r', 'w1'),
    'strict-guess': pick('r', 'w1'),
    'two-graph-guess': pick('r', 'w2'),
    'cubic-guess': pick('r', 'w1'),
    'your-turn': {
      right: keys(RIGHT),
      // a wrong try first (the U's rule carried over: a cross and its hint), then the right one; check.mjs needs Continue open at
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
