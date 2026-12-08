// What a learner does in "Proving Corresponding Parts Equal", for lessons/shared/check.mjs: the taps on each guess beat.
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
    'koa-guess': pick('EK', 'KA'),
    'step8-guess': opt('cpct', 'asa'),
    'third-guess': opt('yes', 'cant'),
    'kite-angles': opt('eq', 'ninety'),
    'your-turn': opt('copy', 'add'),
  },
};
