// What a learner does in "Betweenness of Points", for lessons/shared/check.mjs: the taps on each guess beat and the drags of the explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the three cities of the first guess (world points on the map)
const LAS_VEGAS = [10.29, 1.96], SANTA_FE = [5.34, 2.29];
// the ruler beats: the points sit at 4 to 7; a phone frames the ruler from 3 to 8 only, so the box keeps to that
const RULER = [[2.3, -0.9], [8.7, 0.3]];
const PROOF = [[3.2, -0.2], [7.8, 0.2]];

// the explore beat: drag the white dot at B to three new places between A (4) and C (7), checking the counter and the lock
const MOVES = [[5, 5.6], [5.6, 6.3], [6.3, 4.6]];
const slideB = {
  right: async (h) => {
    if (!/0 of 3 places tried/.test(await h.screenText())) h.problem('"0 of 3 places tried" not on screen');
    if ((await h.locked()) !== true) h.problem('Continue should be locked before any drag');
    for (let k = 0; k < MOVES.length; k++) {
      const [a, b] = MOVES[k];
      await h.drag([a, 0], [b, 0]);
      await h.page.waitForTimeout(150);
      const t = (await h.screenText()).replace(/\s+/g, '');
      if (!t.includes(`${k + 1}of3placestried`)) h.problem(`after drag ${k + 1} the counter does not read ${k + 1} of 3`);
      if (k < 2 && (await h.locked()) !== true) h.problem(`Continue opened after only ${k + 1} places`);
    }
    if ((await h.locked()) !== false) h.problem('Continue still locked after three places');
  },
};

export default {
  figure: (id) => ({
    'between-guess': [[4.4, 0.85], [15.2, 2.29]], 'two-trips': [[4.4, 0.85], [15.2, 2.29]], detour: [[4.4, 0.85], [15.2, 2.29]], resolve: [[4.4, 0.85], [15.2, 2.29]],
    'no-between': [[-4.0, -4.14], [6.2, 0.26]], 'detour-far': [[-4.0, -4.14], [6.2, 0.26]],
    collinear: [[-4.0, -4.14], [15.2, 2.29]],
    'abc-line': RULER, 'ruler-abc': RULER, 'less-than': RULER, 'other-way': RULER,
    letters: RULER, dash: RULER, definition: RULER,
    parts: RULER, sum: RULER, 'slide-b': RULER, theorem: RULER, 'why-prove': RULER,
    idea: PROOF, 'proof-plan': PROOF, 'proof-step2': PROOF, 'proof-step3': PROOF, 'proof-cancel': PROOF, 'proof-step4': PROOF,
    proof: PROOF, confess: PROOF, 'confess-why': PROOF,
    'your-turn': [[-0.5, -0.2], [8.5, 0.2]], 'your-sum': [[-0.5, -0.2], [8.5, 0.2]],
  })[id] || null,
  act: {
    'between-guess': { right: (h) => h.tapWorld(LAS_VEGAS), wrong: (h) => h.tapWorld(SANTA_FE) },
    'no-between': pick('none', 'den'),
    detour: pick('d10', 'd500'),
    'other-way': pick('yes', 'no'),
    'slide-b': slideB,
    proof: pick('subst', 'refl'),
    'your-turn': pick('A', 'P'),
  },
};
