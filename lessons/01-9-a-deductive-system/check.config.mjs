// What a learner does in "A Deductive System", for lessons/shared/check.mjs: the taps and drags on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const click = (sel) => (h) => h.clickSel(sel);
// the card sort: drag each dealt card onto its bin, one after another
const sort = (bins) => async (h) => {
  for (let k = 0; k < bins.length; k++) {
    await h.dragSel(`[data-card="c${k + 1}"]`, `[data-bin="${bins[k]}"]`);
    await h.page.waitForTimeout(450);
  }
};

export default {
  // every picture here is drawn in screen pixels inside the free area, so there is no world box to protect
  figure: null,
  act: {
    italian: pick('known', 'keep'),
    'card-terms': { right: sort(['def', 'post', 'def', 'post']), wrong: sort(['post', 'post', 'def', 'def']) },
    sufficient: { right: click('[data-sum="5"]'), wrong: click('[data-sum="7"]') },
    consistent: { right: click('[data-cell="3-3"]'), wrong: click('[data-cell="1-2"]') },
    'your-turn': pick('mustard', 'scarlet'),
  },
};
