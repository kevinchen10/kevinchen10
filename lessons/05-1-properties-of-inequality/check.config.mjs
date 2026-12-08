// What a learner does in "Properties of Inequality", for lessons/shared/check.mjs: the taps and drags on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const drags = (cards) => async (h) => { for (const [card, bin] of cards) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(600); } };

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    // the customers' hit boxes carry data-cust: k3 is the little man, k4 his taller neighbor on the right
    'out-of-place': { right: (h) => h.clickSel('[data-cust="k3"]'), wrong: (h) => h.clickSel('[data-cust="k4"]') },
    'two-taller': pick('cant', 'gt'),
    chain: pick('gt', 'cant'),
    add: pick('ac', 'same'),
    'why-positive': pick('lt', 'gt'),
    'which-part': pick('bpc', 'apb'),
    'sort-1': {
      right: drags([['c1', 'trans'], ['c2', 'add'], ['c3', 'whole']]),
      wrong: drags([['c1', 'add'], ['c2', 'trans'], ['c3', 'whole']]),
    },
    'sort-2': {
      right: drags([['c1', 'subst'], ['c2', 'three'], ['c3', 'mult']]),
      wrong: drags([['c1', 'three'], ['c2', 'subst'], ['c3', 'mult']]),
    },
    facts: pick('t23', 's14'),
    'your-turn': pick('neg', 'both'),
  },
};
