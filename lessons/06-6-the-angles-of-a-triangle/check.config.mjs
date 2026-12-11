// What a learner does in "The Angles of a Triangle", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the boxes (world units) the captions must not cover: the core of each figure
const RANCH = [[-2.2, -0.2], [2.2, 2.4]], KANSAS = [[-6.5, -2.8], [6.5, 2.8]], LIFTED = [[-3.6, -1.4], [4.4, 2.6]];
const ABC = [[-3, -1.5], [3, 2.2]], CONF = [[-3, 0], [3, 3.5]], PROOF = [[-3.3, -1.5], [4.3, 2.2]];
const JIB = [[0, 0], [4, 3]], BOW = [[0, 0], [4, 3.46]], SAIL = [[-3, 0], [3.6, 4.93]];
const EXT = [[-3, 0], [5.5, 3]];
const FIGURE = {
  meades: RANCH, triangulation: KANSAS, 'check-idea': LIFTED, 'sum-guess': LIFTED, 'meet-abc': ABC, 'drag-explore': null, confess: CONF, decimals: CONF,
  'need-proof': ABC, gather: ABC, 'which-tool': ABC, 'draw-de': PROOF, 'three-at-c': PROOF, 'ac-transversal': PROOF, 'match-a': PROOF, 'match-b': PROOF,
  straight: PROOF, substitute: PROOF, 'proof-table': PROOF, 'sum-theorem': PROOF, 'corollary-word': null, 'two-triangles': null, 'third-sums': null,
  'third-angles': null, 'third-cor': null, 'right-tri': JIB, 'right-cor': JIB, 'right-any': JIB, equilateral: BOW, sixty: BOW, 'exterior-recall': EXT,
  remote: EXT, 'two-sums': EXT, 'exterior-guess': EXT, 'exterior-cancel': EXT, 'exterior-any': null, 'exterior-theorem': EXT, 'your-turn': SAIL,
  'your-turn-why': SAIL, resolve: null, teaser: null,
};
// on a phone the two triangles TAC and KLE stack, so their box is only checked through the camera (null above); in exterior-any
// corner B moves, so the box is checked in the beats around it; in right-any corner I glides and comes home inside JIB's box

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'sum-guess': pick('d180', 'dep'),
    // reshape the triangle three times: C up and left, B up and right, A down and left
    'drag-explore': {
      right: async (h) => {
        await h.drag([0.6, 2.2], [-1.5, 2.6]);
        if (!(await h.locked())) h.problem('Continue unlocked after one shape');
        await h.drag([3, -1.5], [4.5, -0.5]);
        await h.drag([-3, -1.5], [-4, -2.5]);
        const t = await h.screenText();
        if (!/=\s*1(79|80|81)\b/.test(t)) h.problem('the sum row does not read 179, 180 or 181 after the drags');
      },
    },
    // tap inside ∠1 (between CD and CA), or inside ∠3
    'match-a': { right: (h) => h.tapWorld([-0.05, 1.93]), wrong: (h) => h.tapWorld([1.22, 1.87]) },
    'which-tool': pick('par', 'vert'),
    'right-tri': pick('d90', 'd180'),
    'exterior-guess': pick('sum', 'one'),
    'your-turn': pick('xm4', 'none'),
  },
};
