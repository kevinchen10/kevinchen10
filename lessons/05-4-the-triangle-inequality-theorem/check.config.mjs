// What a learner does in "The Triangle Inequality Theorem", for lessons/shared/check.mjs: the taps and drags on each
// guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// swing the second jump straight on, then straight back, checking the counter and the lock after each drag
const swing = async (h) => {
  const counter = async () => (await h.screenText()).match(/tried: (\d) of \d/)?.[1];
  const steps = [[[5.5, 5.809], [10.5, 0], '1'], [[10, 0], [-2.5, 0.05], '2']];
  for (const [from, to, n] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    if ((await counter()) !== n) h.problem(`swing-jump: the counter should read ${n}, it reads ${await counter()}`);
    if (n !== '2' && !(await h.locked())) h.problem('swing-jump: Continue opened too early');
    if (n === '2' && (await h.locked())) h.problem('swing-jump: Continue still locked after both directions');
  }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    eight: pick('yes', 'no'),
    twelve: pick('no', 'yes'),
    'swing-jump': { right: swing },
    'which-side': pick('ad', 'ac'),
    roy: pick('no', 'yes'),
    'your-turn': pick('no', 'yes'),
    angles: pick('no', 'yes'),
  },
};
