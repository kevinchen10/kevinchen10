// What a learner does in "Parallelograms and Trapezoids", for lessons/shared/check.mjs: the taps on each guess beat and the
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
    'size-guess': pick('same', 'slanted'),
    'para-guess': pick('adbe', 'ab'),
    // B: far left, far right, back to the middle
    'shear-drag': { right: drags('shear-drag', /spots tried: (\d) of 3/, [[[-2, 1.5], [-6, 1.5], '1'], [[-6, 1.5], [0.5, 1.5], '2'], [[0.5, 1.5], [-3, 1.5], '3']], 'three spots') },
    'perim-guess': pick('grows', 'same'),
    'trap-guess': pick('half', 'bh'),
    // C: to the left end (a triangle), then to the right end (a parallelogram)
    'trap-morph': { right: drags('trap-morph', /ends reached: (\d) of 2/, [[[1, 1.5], [-2.5, 1.5], '1'], [[-2, 1.5], [6.5, 1.5], '2']], 'both ends') },
    'your-turn': pick('less', 'same'),
  },
};
