// What a learner does in "The Tangent Ratio", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the boxes (world units) the captions must not cover: the core of each figure. The trains, the end car, the part of the two
// 35° triangles that is on screen in both layouts, the stretched ramp, the roles triangle, the special triangles, the turning
// triangle, the shadow, the palm tree, the street and the kite. The trig word and the takeaway have no figure box.
const TRAINS = [[-1.2, -2], [3.7, -0.55]], CARF = [[0, 0], [13, 3.5]], TWO = [[0, -1.5], [3, 1.7]], RAMP = [[0, 0], [8, 2.1]];
const ROLE = [[-4, -1.5], [2, 2.7]], S45 = [[-1, -1], [1, 1]], S30 = [[-1.7, -1], [1.7, 1]], TURN = [[-3, -2], [0, 0.8]];
const SH = [[-4.1, 0], [0, 3.5]], PALM = [[-6, 0], [0, 4.2]], ST = [[0, 0], [12, 3.2]], KITE = [[-4.3, -2], [3, 3.9]];
const FIGURE = {
  'train-collision': TRAINS, 'ramp-car': TRAINS, 'end-car-triangle': CARF, 'length-guess': CARF, need: CARF,
  'idea-guess': TWO, 'two-triangles': TWO, swap: TWO, 'same-ratio': TWO, 'drag-size': RAMP,
  'opposite-adjacent': ROLE, 'not-adjacent': ROLE, 'roles-guess': ROLE, 'tangent-def': ROLE, 'tan-b': ROLE,
  tan45: S45, tan30: S30, tan60: S30, 'drag-angle': TURN, table: TURN,
  elevation: SH, 'shadow-guess': SH, 'shadow-solve': SH, 'shadow-divide': SH, 'palm-guess': PALM, backward: PALM,
  'your-turn': ST, 'your-turn-why': ST, 'your-turn-solve': ST, resolve: CARF, teaser: KITE,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'length-guess': pick('l52', 'l14'),
    'idea-guess': pick('yes', 'no'),
    // three new lengths: 20 ft, 44 ft, then 56 ft
    'drag-size': {
      right: async (h) => {
        await h.drag([8, 0], [5, 0]);
        if (!(await h.locked())) h.problem('Continue unlocked after one length');
        await h.drag([5, 0], [11, 0]);
        await h.drag([11, 0], [14, 0]);
        if (await h.locked()) h.problem('Continue still locked after three lengths');
      },
    },
    // AC is the leg across from the pink angle at B; BC touches it
    'roles-guess': { right: (h) => h.tapWorld([-1, -1.5]), wrong: (h) => h.tapWorld([2, 0.6]) },
    tan45: pick('one', 'root2'),
    // three angles, one over 45°: 30°, 60°, then 15°
    'drag-angle': {
      right: async (h) => {
        await h.drag([1.096, 0.868], [1.33, 0.5]);
        if (!(await h.locked())) h.problem('Continue unlocked after one angle');
        await h.drag([1.33, 0.5], [-0.5, 2.33]);
        await h.drag([-0.5, 2.33], [1.83, -0.706]);
        if (await h.locked()) h.problem('Continue still locked after three angles');
      },
    },
    'shadow-guess': pick('ox', 'xo'),
    'palm-guess': pick('a35', 'a70'),
    'your-turn': pick('h32', 'h40'),
  },
};
