// What a learner does in "Betweenness of Points", for lessons/shared/check.mjs: the taps on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the three cities of the first guess (world points on the map)
const LAS_VEGAS = [10.29, 1.96], SANTA_FE = [5.34, 2.29];
// the ruler beats: the points sit at 4 to 7; a phone frames the ruler from 3 to 8 only, so the box keeps to that
const RULER = [[2.3, -0.9], [8.7, 0.3]];

export default {
  figure: (id) => ({
    'between-guess': [[4.4, 0.85], [15.2, 2.29]], 'two-trips': [[4.4, 0.85], [15.2, 2.29]], detour: [[4.4, 0.85], [15.2, 2.29]], resolve: [[4.4, 0.85], [15.2, 2.29]],
    'no-between': [[-4.0, -4.14], [6.2, 0.26]], 'detour-far': [[-4.0, -4.14], [6.2, 0.26]],
    collinear: [[-4.0, -4.14], [15.2, 2.29]],
    'abc-line': RULER, 'ruler-abc': RULER, 'less-than': RULER, 'other-way': RULER,
    letters: RULER, dash: RULER, definition: RULER,
    parts: RULER, sum: RULER, theorem: RULER,
    'proof-plan': [[3.2, -0.2], [7.8, 0.2]], 'proof-step2': [[3.2, -0.2], [7.8, 0.2]], 'proof-step3': [[3.2, -0.2], [7.8, 0.2]], 'proof-step4': [[3.2, -0.2], [7.8, 0.2]],
    proof: [[3.2, -0.2], [7.8, 0.2]], confess: [[3.2, -0.2], [7.8, 0.2]], 'confess-why': [[3.2, -0.2], [7.8, 0.2]],
    'your-turn': [[-0.5, -0.2], [8.5, 0.2]], 'your-sum': [[-0.5, -0.2], [8.5, 0.2]],
  })[id] || null,
  act: {
    'between-guess': { right: (h) => h.tapWorld(LAS_VEGAS), wrong: (h) => h.tapWorld(SANTA_FE) },
    'no-between': pick('none', 'den'),
    detour: pick('d10', 'd500'),
    'other-way': pick('yes', 'no'),
    proof: pick('subst', 'refl'),
    'your-turn': pick('A', 'P'),
  },
};
