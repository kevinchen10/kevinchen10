// What a learner does in "Polygonal Regions and Area", for lessons/shared/check.mjs: the taps on each guess beat and the
// drags on the one explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// drag the white dot at B (world points), checking the counter and the lock after each drag
const reshape = (steps) => async (h) => {
  const counter = async () => (await h.screenText()).match(/shapes tried: (\d) of 2/)?.[1];
  for (const [from, to, n] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    if ((await counter()) !== n) h.problem(`kite-drag: the counter should read ${n}, it reads ${await counter()}`);
    if (n !== '2' && !(await h.locked())) h.problem('kite-drag: Continue opened too early');
    if (n === '2' && (await h.locked())) h.problem('kite-drag: Continue still locked after two shapes');
  }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'fewest-guess': pick('four', 'six'),
    'kite-guess': pick('sss', 'sas'),
    'kite-drag': { right: reshape([[[-0.5, -2.2], [-1.8, -1.2], '1'], [[-1.8, -1.2], [1, -2.6], '2']]) },
    'rhombus-guess': pick('quarter', 'half'),
    'your-turn': pick('eq-not', 'eq-cong'),
  },
};
