// What a learner does in "The A.A. Similarity Theorem", for lessons/shared/check.mjs: the taps on each guess beat and the drags
// on the explore beat (world points: the white dot at F from EF = 4.8 to EF = 3, then to EF = 4.2).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). check.mjs gives figure() no viewport,
// and a phone stacks △ABC above △DEF (and the corollary's three triangles in a column), so each box is the part both layouts
// share: △DEF, and the largest of the three triangles.
const REDWOOD = [[-7, -3], [7, 6]];
const MIRROR = [[-7.6, -2.8], [4.6, 4.8]];
const DEF = [[-2.6, -2.2], [2.6, 4.2]];
const CORO = [[-1.6, -1.6], [2.2, 2.4]];
const SHADOW = [[-6.3, -2.8], [3, 3.1]];
const TEASER = [[-4.6, -2], [3.2, 1.9]];
const WORLD = {
  redwoods: REDWOOD,
  mirror: MIRROR, points: MIRROR, 'light-path': MIRROR, 'three-lengths': MIRROR, 'height-guess': MIRROR, triangles: MIRROR,
  'angles-equal': MIRROR, 'third-angle': MIRROR, 'sides-question': MIRROR,
  'two-triangles': DEF, 'fixed-shape': DEF, theorem: DEF, 'proof-need': DEF, tool: DEF, 'proof-idea': DEF, 'copy-points': DEF, sas: DEF,
  parallel: DEF, 'gh-parallel': DEF, split: DEF, 'swap-in': DEF, 'second-copy': DEF, chain: DEF,
  corollary: CORO,
  resolve: MIRROR, 'resolve-solve': MIRROR, 'resolve-times': MIRROR, 'guess-back': MIRROR,
  shadow: SHADOW, 'shadow-sim': SHADOW, 'your-turn': SHADOW, 'your-turn-why': SHADOW,
  teaser: TEASER,
};

// drag the white dot in turn; after each drag the gray counter reads `left[k]`, and Continue stays locked until the last
const drags = (beat, steps, left) => async (h) => {
  for (let k = 0; k < steps.length; k++) {
    await h.drag(...steps[k]);
    await h.page.waitForTimeout(400);
    const t = await h.screenText();
    if (!t.includes(left[k])) h.problem(`${beat}: the counter should read "${left[k]}"`);
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`${beat}: Continue opened before the last try`);
  }
};

export default {
  figure: (id) => WORLD[id] || null,
  act: {
    'height-guess': pick('h345', 'h123'),
    'third-angle': pick('equal', 'maybe'),
    'fixed-shape': {
      right: drags('fixed-shape', [[[2.4, -1.5], [0.6, -1.5]], [[0.6, -1.5], [1.8, -1.5]]], ['sizes tried: 1 of 2', 'sizes tried: 2 of 2']),
    },
    'proof-idea': pick('par', 'cross'),
    'your-turn': pick('t18', 't12'),
  },
};
