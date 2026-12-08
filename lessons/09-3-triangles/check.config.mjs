// What a learner does in "Triangles", for lessons/shared/check.mjs: the taps on each guess beat and the drags on the
// two explore beats (world points; each handle starts where its beat says).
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
    'sail-guess': pick('two', 'three'),
    'idea-guess': pick('rect', 'bigger'),
    'outside-guess': pick('outside', 'inside'),
    // B: past C (outside), back inside, then past A
    'live-base': { right: drags('live-base', /spots tried: (\d) of 3/, [[[-0.8, 2.5], [5.5, 2.5], '1'], [[5.5, 2.5], [-2, 2.5], '2'], [[-2, 2.5], [-6, 2.5], '3']], 'three spots') },
    'lou-guess': pick('n20', 'n10'),
    'your-turn': pick('tie', 't10'),
    // the hinge: close it to a base of about 3.4, then open it to about 9.96
    'hinge': { right: drags('hinge', /widest base so far: ([\d.]+) cm/, [[[2.5, -1.33], [1.71, -1.70], '5'], [[1.71, -1.70], [4.98, 2.56], '10']], 'the wide opening') },
  },
};
