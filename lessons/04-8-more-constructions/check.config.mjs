// What a learner does in "More Constructions", for lessons/shared/check.mjs: the taps on each guess beat, and the hunt
// for three points equidistant from A (−3, 0) and B (3, 0).
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const hunt = async (h) => {
  // a release off the middle line leaves no mark
  await h.drag([2.5, 2.5], [1.5, 1]);
  await h.page.waitForTimeout(300);
  if (!(await h.locked())) h.problem('Continue unlocked after a release where PA ≠ PB');
  if (!/Marks: 0 of 3/.test(await h.screenText())) h.problem('a release where PA ≠ PB left a mark');
  await h.drag([1.5, 1], [0.02, 2]);
  await h.page.waitForTimeout(300);
  if (!/Marks: 1 of 3/.test(await h.screenText())) h.problem('the counter does not read "Marks: 1 of 3" after the first mark');
  await h.drag([0, 2], [0.03, -1.5]);
  await h.page.waitForTimeout(300);
  if (!(await h.locked())) h.problem('Continue unlocked after only two marks');
  await h.drag([0, -1.5], [-0.02, 3.6]);
  await h.page.waitForTimeout(400);
  if (!/Marks: 3 of 3/.test(await h.screenText())) h.problem('the counter does not read "Marks: 3 of 3" after three marks');
};

export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'hook-q': opt('yes', 'no'),
    'equi-guess': opt('line', 'mid'),
    'equi-explore': { right: hunt },
    'cd-guess': opt('sss', 'sas'),
    'right-guess': opt('right', 'cant'),
    'open-guess': opt('more', 'any'),
    'ang-why-guess': opt('sss', 'sas'),
    'your-turn': opt('notalways', 'always'),
  },
};
