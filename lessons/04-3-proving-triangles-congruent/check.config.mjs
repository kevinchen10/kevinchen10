// What a learner does in "Proving Triangles Congruent", for lessons/shared/check.mjs: the taps on each guess beat and the drag on the explore beat.
import { tapPart } from './test/tap.mjs';
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// tap parts of the figures, then make sure exactly those parts are picked
const parts = (ids) => async (h) => {
  for (const id of ids) { await tapPart(h.page, id, h.touch); await h.page.waitForTimeout(150); }
  const on = await h.page.$$eval('[data-part][aria-pressed="true"]', (els) => els.map((e) => e.dataset.part).sort());
  if (JSON.stringify(on) !== JSON.stringify([...ids].sort())) h.problem(`picked ${on.join(', ')} instead of ${ids.join(', ')}`);
};
const pick = (right, wrong) => ({ right: parts(right), wrong: parts(wrong) });

export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'name-guess': opt('sas', 'asa'),
    'mark-sides': pick(['AC', 'AD'], ['AC', 'BC']),
    'mark-angles': pick(['CAB', 'DAB'], ['C', 'D']),
    'third-guess': pick(['AB'], ['BC']),
    'post-guess': opt('sas', 'asa'),
    // drag C up and in: D follows as its mirror image, and Continue opens once C has moved far enough
    'proof1-drag': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('Continue was open before any drag');
        await h.drag([-3, -0.5], [-1.4, 1.6]);
        await h.page.waitForTimeout(300);
        const t = (await h.screenText()).replace(/\s+/g, '');
        const bc = t.match(/BC=([\d.]+),BD=([\d.]+)/);
        if (!bc || bc[1] !== bc[2]) h.problem(`BC and BD do not match: ${bc && bc[0]}`);
        if (await h.locked()) h.problem('Continue stayed locked after the drag');
      },
    },
    'post-guess2': opt('asa', 'sas'),
    'your-turn': opt('n21', 'n9'),
    'french': opt('cac', 'aca'),
  },
};
