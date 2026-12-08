// What a learner does in "Congruent Polygons", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const pause = (h, ms = 300) => h.page.waitForTimeout(ms);
// three drags of a ray's handle, each a new try; Continue must stay locked until the third
const threeDrags = (moves) => async (h) => {
  for (let k = 0; k < moves.length; k++) {
    await h.drag(moves[k][0], moves[k][1]);
    await pause(h);
    const t = await h.screenText();
    if (!new RegExp(`Tries: ${k + 1} of 3`).test(t)) h.problem(`after drag ${k + 1} the counter should read "Tries: ${k + 1} of 3"`);
    if (k < 2 && !(await h.locked())) h.problem(`Continue unlocked after ${k + 1} tries`);
  }
};
// a small drag (under 10°) does not count as a try; then the three real ones
const smallFirst = (small, moves) => async (h) => {
  await h.drag(small[0], small[1]);
  await pause(h);
  if (!/Tries: 0 of 3/.test(await h.screenText())) h.problem('a drag of under 10° counted as a try');
  await h.drag(small[1], small[0]);
  await pause(h);
  await threeDrags(moves)(h);
};
const HINGE = [[[0.571, 1.564], [-2.695, 2.439]], [[-2.695, 2.439], [1.464, 0.5]], [[1.464, 0.5], [-0.632, 2.259]]];
const ASA = [[[0.5, 1.964], [-0.964, 0.5]], [[-0.964, 0.5], [1.805, 2.439]], [[1.805, 2.439], [-0.328, 1.328]]];

export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'odd-one': { right: (h) => h.tapWorld([3.98, -2.3]), wrong: (h) => h.tapWorld([0, 0]) },
    'fit-guess': opt('flip', 'stretch'),
    'read-eq': { right: (h) => h.clickSel('[data-part="FE"]'), wrong: (h) => h.clickSel('[data-part="ED"]') },
    'order-guess': opt('no', 'yes'),
    'sas-hinge': { right: threeDrags(HINGE), wrong: smallFirst([[0.571, 1.564], [0.44, 1.65]], HINGE) },
    'sas-guess': opt('one', 'many'),
    'asa-explore': { right: threeDrags(ASA), wrong: smallFirst([[0.5, 1.964], [0.62, 2.0]], ASA) },
    'asa-guess': opt('one', 'two'),
    'name-guess': opt('asa', 'sas'),
    'your-turn': opt('sas', 'cant'),
  },
};
