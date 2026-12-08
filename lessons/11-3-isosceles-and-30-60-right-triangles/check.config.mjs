// What a learner does in "Isosceles and 30-60 Right Triangles", for lessons/shared/check.mjs: the taps and drags on each
// guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the boxes (world units) the captions must not cover: the core of each figure. The tablet, the isosceles right triangle
// (legs 3; legs 1 while the simplest case shows; legs up to 5 while dragged), the 30°-60° triangle with its flipped copy
// (and up to shorter leg 3 while dragged), and the your-turn triangle. The takeaway and the teaser have no figure box.
const TAB = [[-4.6, -4.2], [4.6, 4.5]], ISO = [[0, 0], [3, 3]], ONE = [[0, 0], [1, 1]], ISOD = [[0, 0], [3, 3]];
const T3 = [[-2, 0], [2, 3.46]], T3D = [[0, 0], [2, 3.46]], YT = [[0, 0], [2.4, 4.16]];
const FIGURE = {
  clay: TAB, tablet: TAB, 'diagonal-guess': TAB, 'two-triangles': ISO, 'angles-45': ISO, simplest: ONE, 'simplest-root': ONE,
  'drag-size': ISOD, confess: ISO, 'proof-sum': ISO, 'proof-root': ISO, 'proof-split': ISO, 'theorem-iso': ISO, 'square-corollary': ISO,
  'thirty-sixty': T3D, 'sides-3060': T3D, 'need-3060': T3D, 'idea-3060': T3D, flip: T3, sas: T3, equiangular: T3, equilateral: T3, double: T3,
  sub: T3, expand: T3, subtract: T3, root: T3, 'morph-3060': T3D, 'theorem-3060': T3D, 'equilateral-corollary': T3,
  'your-turn': YT, 'your-turn-why': YT, perimeter: YT, resolve: TAB,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'diagonal-guess': pick('d42', 'd60'),
    simplest: pick('r2', 'two'),
    // three new sizes: legs 1.5, 4.5, then 2
    'drag-size': {
      right: async (h) => {
        await h.drag([3, 0], [1.5, 0]);
        if (!(await h.locked())) h.problem('Continue unlocked after one size');
        await h.drag([1.5, 0], [4.5, 0]);
        await h.drag([4.5, 0], [2, 0]);
        if (await h.locked()) h.problem('Continue still locked after three sizes');
      },
    },
    'idea-3060': pick('eq', 'sq'),
    // two new sizes: shorter leg 1.25, then 2.75
    'morph-3060': {
      right: async (h) => {
        await h.drag([2, 0], [1.25, 0]);
        if (!(await h.locked())) h.problem('Continue unlocked after one size');
        await h.drag([1.25, 0], [2.75, 0]);
        if (await h.locked()) h.problem('Continue still locked after two sizes');
      },
    },
    'your-turn': pick('r3', 'eight'),
  },
};
