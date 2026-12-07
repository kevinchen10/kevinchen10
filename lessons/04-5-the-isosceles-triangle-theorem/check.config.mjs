// What a learner does in "The Isosceles Triangle Theorem", for lessons/shared/check.mjs: the taps and drags on each guess beat.
import { tapPart } from './test/tap.mjs';
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// tap two sides of △LAH, then make sure exactly those two are picked
const sides = (ids) => async (h) => {
  for (const id of ids) { await tapPart(h.page, id, h.touch); await h.page.waitForTimeout(150); }
  const on = await h.page.$$eval('[data-part][aria-pressed="true"]', (els) => els.map((e) => e.dataset.part).sort());
  if (on.join() !== [...ids].sort().join()) h.problem(`picked ${on.join(', ')} instead of ${ids.join(', ')}`);
};
// drag each dealt card onto its box
const sort = (plan) => async (h) => {
  for (const [card, bin] of plan) { await h.page.waitForTimeout(300); await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(600); }
  if (await h.locked()) h.problem('Continue still locked after all six cards were placed');
};
const RIGHT = [['iso', 'must'], ['lmpm', 'must'], ['ang', 'must'], ['lu', 'may'], ['pu', 'may'], ['cong', 'may']];
const WRONG = RIGHT.map(([c, b]) => [c, c === 'lu' ? 'must' : b]);

export default {
  figure: null, // the camera insets keep every figure clear of the captions; the screenshots are checked by eye
  act: {
    'iso-mirror': opt('same', 'other'),
    'ask-angles': opt('df', 'de'),
    'pairs-guess': opt('sas', 'asa'),
    'equi-guess': opt('yes', 'sometimes'),
    'lah-guess': { right: sides(['LH', 'LA']), wrong: sides(['AH', 'LA']) },
    'scalene-guess': opt('no', 'yes'),
    'plm-sort': { right: sort(RIGHT), wrong: sort(WRONG) },
    'your-turn': opt('notopp', 'yes'),
  },
};
