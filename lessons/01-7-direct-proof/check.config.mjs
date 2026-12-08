// What a learner does in "Direct Proof: Arguments with Several Premises", for lessons/shared/check.mjs: the taps on each guess beat.
const order = (ids) => async (h) => {
  for (let k = 0; k < ids.length; k++) {
    if (k > 0 && !(await h.locked())) h.problem(`Continue should be locked until all ${ids.length} links are placed (after ${k})`);
    await h.clickSel(`[data-link="${ids[k]}"]`);
    await h.page.waitForTimeout(1100); // the slide of the tapped box takes 0.9 s; wait for it so the next tap lands on the box
  }
};
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  // the beats mix HUD text and drawings, so the screenshots are the check on overlaps
  figure: null,
  act: {
    'sure-guess': opt('links', 'tests'),
    'missing': opt('m1', 'm2'),
    'order': { right: order(['q2', 'q1', 'q4', 'q3']), wrong: order(['q1', 'q2', 'q4', 'q3']) },
    'flip-idea': opt('cp', 'cv'),
    'your-turn': opt('no', 'yes'),
  },
};
