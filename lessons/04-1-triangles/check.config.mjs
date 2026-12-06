// What a learner does in "Triangles", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const parts = (ids) => async (h) => { for (const id of ids) { await h.clickSel(`[data-part="${id}"]`); await h.page.waitForTimeout(150); } };
const pick = (right, wrong) => ({ right: parts(right), wrong: parts(wrong) });

export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'opp-guess': pick(['BC'], ['AB']),
    feb: pick(['FE', 'FB'], ['FE', 'EB']),
    'feb-opp': pick(['B'], ['E']),
    'iso-guess': opt('yes', 'no'),
    'rev-guess': opt('no', 'yes'),
    // drag C past A (an obtuse angle), then straight above A (a right angle)
    'explore-angles': {
      right: async (h) => {
        await h.drag([0.8, 2.6], [-3.5, 1.2]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('Continue unlocked after only the obtuse angle');
        await h.drag([-3.5, 1.2], [-3, 2.5]);
      },
      // a drag that keeps every angle acute finds nothing; then the two right drags
      wrong: async (h) => {
        await h.drag([0.8, 2.6], [0.5, 3.5]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('Continue unlocked after an all-acute drag');
        if (!/Found 0 of 2/.test(await h.screenText())) h.problem('an all-acute drag counted as found');
        await h.drag([0.5, 3.5], [-3.5, 1.2]);
        await h.page.waitForTimeout(300);
        await h.drag([-3.5, 1.2], [-3, 2.5]);
      },
    },
    'kind-guess': opt('obtuse', 'acute'),
    jan: pick(['JA', 'JN'], ['JA', 'AN']),
    may: pick(['MA'], ['MY']),
    'your-turn': opt('oct-dec', 'oct-nov'),
  },
};
