// What a learner does in "The Pythagorean Theorem", for lessons/shared/check.mjs: the taps on each guess beat and the
// drags on the two explore beats (world points; each handle starts where its beat says).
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
    'compare-guess': pick('equal', 'bigger'),
    // B out to a = 4, A down to b = 2.5, B back to a = 2: three new shapes
    'drag': { right: drags('drag', /shapes tried: (\d) of 3/, [[[1.5, -1], [2.5, -1], '1'], [[-1.5, 3], [-1.5, 1.5], '2'], [[2.5, -1], [0.5, -1], '3']], 'three shapes') },
    'idea-guess': pick('apb', 'c'),
    // the hinge opens at 120°: close it past 90° to 60°, then bring it to 90°
    'angle-drag': { right: drags('angle-drag', /bars matched: (yes|not yet)/, [[[-3.5, 1.964], [0.5, 1.964], 'not yet'], [[0.5, 1.964], [-1.5, 2.5], 'yes']], 'the bars matched') },
    'converse-guess': pick('yes', 'no'),
    'your-turn': pick('n8', 'n22'),
  },
};
