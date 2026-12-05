// What a learner does in "Betweenness of Points", for lessons/shared/check.mjs: the taps on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the three cities of the first guess (world points on the map)
const LAS_VEGAS = [10.29, 1.96], SANTA_FE = [5.34, 2.29];

export default {
  figure: (id) => ({
    'between-guess': [[4.4, 0.85], [15.2, 2.29]], 'two-trips': [[4.4, 0.85], [15.2, 2.29]], detour: [[4.4, 0.85], [15.2, 2.29]], resolve: [[4.4, 0.85], [15.2, 2.29]],
    'no-between': [[-4.0, -4.14], [6.2, 0.26]], 'detour-far': [[-4.0, -4.14], [6.2, 0.26]],
    collinear: [[-4.0, -4.14], [15.2, 2.29]],
    'abc-line': [[0.5, -0.9], [10.5, 0.3]], 'ruler-abc': [[0.5, -0.9], [10.5, 0.3]], 'less-than': [[0.5, -0.9], [10.5, 0.3]], 'other-way': [[0.5, -0.9], [10.5, 0.3]],
    letters: [[0.5, -0.9], [10.5, 0.3]], dash: [[0.5, -0.9], [10.5, 0.3]], definition: [[0.5, -0.9], [10.5, 0.3]],
    parts: [[0.5, -0.9], [10.5, 0.3]], sum: [[0.5, -0.9], [10.5, 0.3]], theorem: [[0.5, -0.9], [10.5, 0.3]],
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
