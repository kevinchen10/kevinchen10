// What a learner does in "Proving Corresponding Parts Equal", for lessons/shared/check.mjs: the taps on each guess beat and
// the drag on the explore beat.
import { tapPart } from './test/tap.mjs';
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// tap one part of a figure, then make sure exactly that part is picked
const part = (id) => async (h) => {
  await tapPart(h.page, id, h.touch); await h.page.waitForTimeout(150);
  const on = await h.page.$$eval('[data-part][aria-pressed="true"]', (els) => els.map((e) => e.dataset.part));
  if (on.length !== 1 || on[0] !== id) h.problem(`picked ${on.join(', ')} instead of ${id}`);
};
const pick = (right, wrong) => ({ right: part(right), wrong: part(wrong) });

export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'which-dist': pick('CE', 'BE'),
    'post-guess': opt('asa', 'sas'),
    'step8-guess': opt('cpct', 'asa'),
    // drag B two strides toward A: C and E follow, CE stays 9 strides, and Continue opens
    'any-b': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('Continue was open before any drag');
        await h.drag([-3, 0], [-2, 0]);
        await h.page.waitForTimeout(300);
        const t = (await h.screenText()).replace(/\s+/g, '');
        if (!t.includes('BA=CB=4strides') || !t.includes('CE=9,AD=9strides')) h.problem(`the readings after the drag: ${t.match(/BA=CB=\d+strides|CE=\d+,AD=\d+strides/g)}`);
        if (await h.locked()) h.problem('Continue stayed locked after the drag');
      },
    },
    'third-guess': opt('yes', 'cant'),
    'kite-angles': opt('eq', 'ninety'),
    'your-turn': opt('copy', 'add'),
  },
};
