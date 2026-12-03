// What a learner does in "Betweenness of Points", for lessons/shared/check.mjs: the taps on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the three cities of the first guess (world points on the map)
const LAS_VEGAS = [10.29, 1.96], SANTA_FE = [5.34, 2.29];

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    'between-guess': { right: (h) => h.tapWorld(LAS_VEGAS), wrong: (h) => h.tapWorld(SANTA_FE) },
    'no-between': pick('none', 'den'),
    detour: pick('d10', 'd500'),
    'other-way': pick('yes', 'no'),
    proof: pick('subst', 'refl'),
    'your-turn': pick('A', 'P'),
  },
};
