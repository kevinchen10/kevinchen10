// What a learner does in "Squares and Rectangles", for lessons/shared/check.mjs: the taps on each guess beat and the
// drags on the two explore beats (world points; the corner's handle starts where each beat says).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// drag the corner (world points), checking a counter and the lock after each drag
const drags = (beat, re, steps, last) => async (h) => {
  const counter = async () => (await h.screenText()).match(re)?.[1];
  for (let k = 0; k < steps.length; k++) {
    const [from, to, n] = steps[k];
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    if ((await counter()) !== n) h.problem(`${beat}: the counter should read ${n}, it reads ${await counter()}`);
    const end = k === steps.length - 1;
    if (!end && !(await h.locked())) h.problem(`${beat}: Continue opened too early`);
    if (end && (await h.locked())) h.problem(`${beat}: Continue still locked after ${last}`);
  }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'court-guess': pick('n420', 'n86'),
    'small-guess': pick('n40', 'n26'),
    // 8 by 5 -> 5 by 3 -> 10 by 6 -> 6 by 7
    'drag-rect': { right: drags('drag-rect', /sizes tried: (\d) of 3/, [[[2, 1.5], [-1, -0.5], '1'], [[-1, -0.5], [4, 2.5], '2'], [[4, 2.5], [0, 3.5], '3']], 'three sizes') },
    'square-guess': pick('s-sq', 'four-s'),
    // 6 by 4 -> 5 by 5 (25): the first release on the square opens Continue
    'perimeter-drag': { right: drags('perimeter-drag', /largest so far: (\d+(?:\.\d+)?)/, [[[1, 1], [0, 2], '25']], 'the square') },
    'ring-guess': pick('n20', 'n100'),
    'your-turn': pick('n3780', 'n1260'),
  },
};
