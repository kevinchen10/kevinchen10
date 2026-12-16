// What a learner does in "Modeling with Equations", for lessons/shared/check.mjs: the taps on each guess beat (the opening one
// is held and judged in "resolve"), the drags of the explore (world points: thousands of dollars along the track under the bar,
// the same on every stage), and the keys of the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows (an
// upright phone draws the reservoir shorter and turns the containers and the table on their side).
const RES = [[13, 0], [26, 11]];
const BILL = [[0, 0], [11, 8]];
const BAR = [[0, 0], [50, 1.8]];
const GARDEN = [[0, 0], [100, 100]];
const SHADOW = [[-6, 0], [50, 45]];
const MIX = [[0, 0], [10, 6]];
const JET = [[4.8, 0.7], [7.6, 3.6]];
const BOXES = {
  reservoir: RES, 'both-guess': RES, rates: RES, resolve: RES,
  'model-loop': [[0, 0], [6, 3]],
  rental: BILL, 'rental-guess': BILL, 'rental-solve': BILL,
  'split-guess': BAR, 'split-explore': BAR, 'split-solve': BAR,
  garden: GARDEN, 'garden-guess': GARDEN, 'garden-solve': GARDEN,
  shadow: SHADOW, 'shadow-guess': SHADOW, 'shadow-solve': SHADOW,
  mixture: MIX, 'mixture-guess': MIX, 'mixture-solve': MIX,
  jet: JET, 'jet-guess': JET, 'jet-solve': JET,
  'your-turn-why': [[0, 0], [38, 32]],
  teaser: [[0, 0], [40, 40]],
};
// the keypad, key by key, then Check
const keys = (list) => async (h) => { for (const k of [...list, 'check']) await h.clickSel(`.ap-keys [data-key="${k}"]`); };
const Y = -0.7;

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
    'both-guess': pick('h2', 'h45'),
    'rental-guess': pick('r', 'w2'),
    'split-guess': pick('more', 'half'),
    'split-explore': {
      right: (h) => drags(h, [[[25, Y], [40, Y]], [[40, Y], [20, Y]], [[20, Y], [30, Y]]], 'split-explore'),
    },
    'garden-guess': pick('g92', 'g96'),
    'shadow-guess': pick('b45', 'b37'),
    'mixture-guess': pick('j40', 'j36'),
    'jet-guess': pick('r', 'w1'),
    'your-turn': {
      right: keys(['3', '8']),
      // a wrong try first (the width: a cross and its hint), then the right one; check.mjs needs Continue open at the end of
      // an explore's act, so the wrong path ends right
      wrong: async (h) => {
        await keys(['3', '2'])(h);
        if (!(await h.locked())) h.problem('your-turn: Continue opened after a wrong answer');
        if (!/✗/.test(await h.screenText())) h.problem('your-turn: no cross after a wrong answer');
        const n = await h.page.evaluate(() => document.querySelector('.ap-ans-in').value.length);
        for (let i = 0; i < n; i++) await h.clickSel('.ap-keys [data-key="⌫"]');
        await keys(['3', '8'])(h);
      },
    },
  },
};
