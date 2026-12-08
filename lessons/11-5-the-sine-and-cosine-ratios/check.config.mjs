// What a learner does in "The Sine and Cosine Ratios", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
// the kite's corner B on the 35° line, L units of string (1 unit = 50 ft); the turning string's B at deg
const K = (L) => [L * Math.cos(35 * RAD), L * Math.sin(35 * RAD)];
const T = (deg) => [-4 + 6 * Math.cos(deg * RAD), -2 + 6 * Math.sin(deg * RAD)];

// the boxes (world units) the captions must not cover: the core of each figure. The takeaway has no figure box.
const KITE = [[0, 0], [8.2, 5.8]], ROLE = [[0, 0], [8.2, 5.8]], GAM = [[-3, -1.5], [2, 1.8]], S45 = [[-1, -1], [1, 1]], S30 = [[-1.7, -1], [1.7, 1]];
const TURN = [[-4, -2], [0.9, 1.5]], TOTEM = [[0, 0], [10.9, 8.1]], CROW = [[0, 0], [13.7, 5]], ANTS = [[0, -2], [4, 2]];
const FIGURE = {
  kite: KITE, 'kite-triangle': KITE, 'height-guess': KITE, need: KITE, 'idea-guess': KITE, 'drag-length': KITE, 'why-same': KITE,
  roles: ROLE, 'sine-def': ROLE, 'sine-b': ROLE, 'sine-guess': GAM, 'cos-def': ROLE, 'cos-b': ROLE, 'sin-cos-link': ROLE,
  'exact-45': S45, 'exact-30': S30, 'exact-60': S30, 'drag-angle': TURN, table: TURN, backward: TURN, 'backward-guess': TURN,
  'which-ratio': TOTEM, 'totem-solve': TOTEM, 'totem-value': TOTEM, 'your-turn': CROW, 'your-turn-why': CROW, 'your-turn-solve': CROW, 'your-turn-divide': CROW,
  resolve: KITE, 'resolve-cos': KITE, 'three-ratios': ROLE, teaser: ANTS,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'height-guess': pick('k290', 'k410'),
    'idea-guess': pick('same', 'up'),
    // three new lengths of string: 200 ft, 600 ft, then 350 ft
    'drag-length': {
      right: async (h) => {
        await h.drag(K(10), K(4));
        if (!(await h.locked())) h.problem('Continue unlocked after one length');
        await h.drag(K(4), K(12));
        await h.drag(K(12), K(7));
        if (await h.locked()) h.problem('Continue still locked after three lengths');
      },
    },
    'sine-guess': pick('gm_am', 'ag_am'),
    'sin-cos-link': pick('equal', 'sum1'),
    'exact-45': pick('r2', 'one'),
    // three angles, one under 20° and one over 70°: 15°, 75°, then 45°
    'drag-angle': {
      right: async (h) => {
        await h.drag(T(35), T(15));
        if (!(await h.locked())) h.problem('Continue unlocked after one angle');
        await h.drag(T(15), T(75));
        await h.drag(T(75), T(45));
        if (await h.locked()) h.problem('Continue still locked after three angles');
      },
    },
    'backward-guess': pick('a22', 'a68'),
    'which-ratio': pick('tan', 'sin'),
    'your-turn': pick('f73', 'f9'),
  },
};
