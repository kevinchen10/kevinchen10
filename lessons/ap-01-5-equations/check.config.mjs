// What a learner does in "Equations", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held and
// judged in "resolve"), the drags of the explore (world points: the target height up the ruler at x = −1, where 1 unit up is
// 50 ft, the same on every stage), and the keys of the typed your turn.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text): the part every stage shows.
const ARROW = [[-3, -0.4], [1.2, 2.2]];
const SKY = [[-3, -2], [10.4, 10.2]];
const BOXES = {
  arrow: ARROW, 'arrow-guess': ARROW,
  land: [[-3, -2], [10.4, 2.2]],
  twice: SKY, heights: SKY, resolve: SKY,
  'solve-for': [[-0.6, -0.6], [7.2, 4.4]],
  'complete-area': [[0, 0], [9, 9]],
  abs: [[-7, -0.6], [7, 1.8]],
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
    'arrow-guess': pick('a400', 'a1600'),
    'linear-guess': pick('r', 'w1'),
    'factor-guess': pick('r', 'w1'),
    'complete-guess': pick('r', 'w1'),
    'formula-guess': pick('r', 'w1'),
    'disc-guess': pick('one', 'two'),
    // 250 ft (two times; Continue still locked), then 450 ft (no time)
    heights: { right: (h) => drags(h, [[[-1, 2], [-1, 5]], [[-1, 5], [-1, 9]]], 'heights') },
    'extra-guess': pick('r', 'w1'),
    'your-turn': {
      right: keys(['4']),
      // a wrong try first (−1, the extraneous root: a cross and its hint), then the right one; check.mjs needs Continue open at
      // the end of an explore's act, so the wrong path ends right
      wrong: async (h) => {
        await keys(['−', '1'])(h);
        if (!(await h.locked())) h.problem('your-turn: Continue opened after a wrong answer');
        if (!/✗/.test(await h.screenText())) h.problem('your-turn: no cross after a wrong answer');
        const n = await h.page.evaluate(() => document.querySelector('.ap-ans-in').value.length);
        for (let i = 0; i < n; i++) await h.clickSel('.ap-keys [data-key="⌫"]');
        await keys(['4'])(h);
      },
    },
  },
};
