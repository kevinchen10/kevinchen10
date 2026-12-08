// What a learner does in "Heron's Theorem", for lessons/shared/check.mjs: the taps on each guess beat and the
// drags on the explore beat (world points; the handle at C starts at (-0.8, 2.2)).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// drag a handle (world points), checking a counter and the lock after each drag
const drags = (beat, re, steps, last) => async (h) => {
  const counter = async () => (await h.screenText()).match(re)?.[1];
  for (let k = 0; k < steps.length; k++) {
    const [from, to, n] = steps[k];
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    if (n !== null && (await counter()) !== n) h.problem(`${beat}: the counter should read ${n}, it reads ${await counter()}`);
    const end = k === steps.length - 1;
    if (!end && !(await h.locked())) h.problem(`${beat}: Continue opened too early`);
    if (end && (await h.locked())) h.problem(`${beat}: Continue still locked after ${last}`);
  }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'size-guess': pick('n460k', 'n1100k'),
    'sss-guess': pick('no', 'yes'),
    'example-guess': pick('n36', 'n1296'),
    // C to three spots at least 1 apart: right of the base, out past B, low near the middle
    'live': { right: drags('live', /spots: (\d) of 3/, [[[-0.8, 2.2], [2.5, 1.2], '1'], [[2.5, 1.2], [-4, 3], '2'], [[-4, 3], [0, 0.6], '3']], 'three spots') },
    'your-turn': pick('t41010', 't4410'),
    'four-sides': pick('no', 'yes'),
  },
};
