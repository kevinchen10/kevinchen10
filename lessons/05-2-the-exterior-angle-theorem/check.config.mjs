// What a learner does in "The Exterior Angle Theorem", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const drags = (cards) => async (h) => { for (const [card, bin] of cards) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(600); } };
// drag the flying object along its path (world points), checking the counter and the lock after each drag
const fly = (id, steps, need) => async (h) => {
  const counter = async () => (await h.screenText()).match(/tried: (\d) of \d/)?.[1];
  for (const [from, to, n] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    if ((await counter()) !== n) h.problem(`${id}: the counter should read ${n}, it reads ${await counter()}`);
    if (n !== need && !(await h.locked())) h.problem(`${id}: Continue opened too early`);
    if (n === need && (await h.locked())) h.problem(`${id}: Continue still locked after every place`);
  }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    always: pick('yes', 'catch'),
    fly: { right: fly('fly', [[[-5, 5], [0, 5], '2'], [[0, 5], [6, 5], '3']], '3') },
    'per-vertex': pick('n2', 'n1'),
    'all-six': pick('n6', 'n3'),
    'fly-c': { right: fly('fly-c', [[[1, 5], [-6, 5], '1'], [[-6, 5], [6, 5], '2']], '2') },
    'which-move': pick('spin', 'slide'),
    sas: pick('sas', 'asa'),
    'whole-guess': pick('whole', 'trans'),
    'other-guess': pick('cn', 'an'),
    'true-false': {
      right: drags([['c1', 't'], ['c2', 'f'], ['c3', 'f'], ['c4', 't']]),
      wrong: drags([['c1', 'f'], ['c2', 't'], ['c3', 't'], ['c4', 'f']]),
    },
    'jud-x': pick('x36', 'x22'),
    'your-turn': pick('less', 'eq76'),
  },
};
