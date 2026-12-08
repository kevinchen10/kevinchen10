// What a learner does in "Triangle Side and Angle Inequalities", for lessons/shared/check.mjs: the taps and drags on each
// guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// drag the eye (world points), checking the counter and the lock after each drag
const eye = (steps, need) => async (h) => {
  const counter = async () => (await h.screenText()).match(/tried: (\d) of \d/)?.[1];
  for (const [from, to, n] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    if ((await counter()) !== n) h.problem(`drag-eye: the counter should read ${n}, it reads ${await counter()}`);
    if (n !== need && !(await h.locked())) h.problem('drag-eye: Continue opened too early');
    if (n === need && (await h.locked())) h.problem('drag-eye: Continue still locked after both places');
  }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'centered-angles': pick('eq', 'lt'),
    'near-angles': pick('b', 'a'),
    'drag-eye': { right: eye([[[2.4, -2.2], [-2.4, -2.2], '1'], [[-2.4, -2.2], [2.4, -2.2], '2']], '2') },
    'exterior-guess': pick('ext', 'rem'),
    'less-case': pick('lt', 'gt'),
    'ale-largest': { right: (h) => h.tapWorld([0.573, 1.509]), wrong: (h) => h.tapWorld([-1.362, 0.379]) },
    'your-turn': pick('ru', 'rm'),
  },
};
