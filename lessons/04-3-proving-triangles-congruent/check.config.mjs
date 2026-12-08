// What a learner does in "Proving Triangles Congruent", for lessons/shared/check.mjs: the taps on each guess beat.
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
    'post-guess2': opt('asa', 'sas'),
    'hon-guess': opt('sas', 'asa'),
    'your-turn': opt('n21', 'n9'),
    'french': opt('cac', 'aca'),
  },
};
