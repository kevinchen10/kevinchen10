// What a learner does in "The S.S.S. Congruence Theorem", for lessons/shared/check.mjs: the taps on each guess beat and the
// two pushes of the straw frames.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// push the top of the straw triangle (it springs back), then the top left corner of the square (it leans over)
// (on a phone the square sits under the triangle: the lesson's figures say where)
const push = async (h) => {
  const [sqFrom, sqTo] = await h.page.evaluate(() => { const s = window.FIG.strawsAt(window.scene.size.w < 700); return [s.Q[3], s.at(120)[3]]; });
  await h.drag([-5, 1.098], [-5.979, 1.454]);
  await h.page.waitForTimeout(600);
  if (!(await h.locked())) h.problem('Continue unlocked after pushing only the triangle');
  if (!/Pushed: 1 of 2/.test(await h.screenText())) h.problem('the counter does not read "Pushed: 1 of 2" after the first push');
  await h.drag(sqFrom, sqTo);
  await h.page.waitForTimeout(400);
  if (!/Pushed: 2 of 2/.test(await h.screenText())) h.problem('the counter does not read "Pushed: 2 of 2" after both pushes');
};

export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'hold-guess': opt('tri', 'sq'),
    'push': { right: push },
    'apc-guess': opt('sas', 'sss'),
    'angles-12': opt('eq12', 'eqA'),
    'final-guess': opt('third', 'sas'),
    'aaa-guess': opt('notnec', 'yes'),
    'pak-guess': opt('sss', 'sas'),
    'your-turn': opt('yes', 'cant'),
  },
};
