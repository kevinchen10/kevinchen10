// What a learner does in "Properties of Equality", for lessons/shared/check.mjs: the taps and drags on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the x-line hangs under the bars at a height the lesson computes from the zoom; x sits at world 4x - 8
const xLine = async (h) => h.page.evaluate(() => window.EQ.live.yx);
const bars = {
  right: async (h) => h.tapWorld([12, await xLine(h)]),   // x = 5
  wrong: async (h) => h.tapWorld([8, await xLine(h)]),    // x = 4
};

// sorting: each card is dealt in turn and dropped on a bin by a real drag
const sort = (bins) => async (h) => {
  const ids = ['r1', 'r2', 'r3'];
  for (let k = 0; k < ids.length; k++) {
    await h.dragSel(`[data-card="${ids[k]}"]`, `[data-bin="${bins[k]}"]`);
    await h.page.waitForTimeout(450);
  }
};

export default {
  // the beats' pictures: the world box the captions must not cover (null while the stage holds only text or widgets)
  figure: (id) => {
    const BARS = [[-1, -3.6], [25, 2.4]], SODA = [[-1, -1.5], [11, 1.5]], ROOTS = [[-4.5, -0.3], [4.5, 3.9]];
    return ({ 'two-bars': BARS, bars: BARS, 'same-number': [[-1, -0.5], [25, 1]], 'soda-points': SODA, 'soda-facts': SODA, 'soda-double': SODA, soda: SODA,
      square: [[-0.6, -0.4], [3.2, 3.2]], squares: ROOTS, 'root-sign': ROOTS, 'mtal-points': [[-1, -0.6], [7, 0.6]], mtal: [[-1, -0.6], [7, 0.6]] }[id] || null);
  },
  act: {
    bars,
    'which-property': pick('add', 'sub'),
    soda: pick('subst', 'add'),
    squares: pick('no', 'yes'),
    'your-turn': { right: sort(['like', 'not', 'not']), wrong: sort(['like', 'not', 'like']) },
  },
};
