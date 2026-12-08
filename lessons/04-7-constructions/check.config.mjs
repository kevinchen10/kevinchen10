// What a learner does in "Constructions", for lessons/shared/check.mjs: the taps on each guess beat, the eye estimate
// on line ℓ, and the two drags that make ∠A narrow and then wide.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// a point on ∠A's upper side (A at (−6, −1), side length 4) at heading d degrees
const up = (d) => [-6 + 4 * Math.cos(d * Math.PI / 180), -1 + 4 * Math.sin(d * Math.PI / 180)];
const turn = async (h) => {
  await h.drag(up(50), up(25));
  await h.page.waitForTimeout(400);
  if (!(await h.locked())) h.problem('Continue unlocked after making ∠A only narrow');
  if (!/Tried: 1 of 2/.test(await h.screenText())) h.problem('the counter does not read "Tried: 1 of 2" after the narrow angle');
  await h.drag(up(25), up(105));
  await h.page.waitForTimeout(400);
  if (!/Tried: 2 of 2/.test(await h.screenText())) h.problem('the counter does not read "Tried: 2 of 2" after the wide angle');
};

export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'hook-q': opt('yes', 'no'),
    'seg-guess': { right: (h) => h.tapWorld([0.12, -2]), wrong: (h) => h.tapWorld([4.5, -2]) },
    'ang-step3': opt('de', 'ad'),
    'ang-why-guess': opt('sss', 'sas'),
    'ang-any': { right: turn },
    'tri-guess': opt('bc', 'ac'),
    'diff-guess': opt('back', 'on'),
    'your-turn': opt('no', 'yes'),
  },
};
