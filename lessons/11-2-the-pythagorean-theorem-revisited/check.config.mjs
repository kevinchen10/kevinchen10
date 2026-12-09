// What a learner does in "The Pythagorean Theorem Revisited", for lessons/shared/check.mjs: the taps and drags on each
// guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
// corner C rides the half circle over the hypotenuse AB (center (0, -1.5), radius 4); theta 70 is home (∡A = 35°)
const onC = (deg) => [4 * Math.cos(deg * RAD), -1.5 + 4 * Math.sin(deg * RAD)];

// the boxes (world units) the captions must not cover: the core of each figure. The page, the 3-4-5 triangle (with its
// squares while they show), the general triangle, the your-turn rectangle and the tablet. The takeaway has no figure.
const PAGE = [[-6, -4], [6, 4]], SQ = [[-4.9, -5], [4.9, 5.6]], TRI = [[-2.5, 0], [2.5, 2.4]], CUT = [[-3.9, -1.5], [3.9, 2.3]], TAB = [[-3.6, -3.4], [3.6, 3.4]];
const RECT = [[-2.5, -2.4], [2.5, 2.4]];
const FIGURE = {
  'oldest-book': PAGE, measuring: TRI, 'squares-recall': SQ, 'area-proofs': SQ, 'hook-question': SQ, need: TRI, 'idea-guess': TRI,
  'do-345-alt': TRI, 'do-345-a': TRI, 'do-345-b': TRI, 'do-345-sum': TRI, 'do-345-fill': TRI,
  general: CUT, project: CUT, 'drag-proof': CUT, 'leg-a': CUT, 'leg-b': CUT, add: CUT, factor: CUT, 'pieces-guess': CUT, substitute: CUT, square: CUT, qed: CUT,
  'triple-def': TRI, 'your-turn': RECT, 'your-turn-why': RECT, 'your-turn-short': TRI, 'scale-copy': TRI, 'scale-k': TRI, 'scale-k-2': TRI,
  resolve: PAGE, teaser: TAB,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'hook-question': pick('yes', 'no'),
    'idea-guess': pick('leg', 'alt'),
    // three new shapes: ∡A = 25°, 55°, then 45°
    'drag-proof': {
      right: async (h) => {
        await h.drag(onC(70), onC(50));
        if (!(await h.locked())) h.problem('Continue unlocked after one shape');
        await h.drag(onC(50), onC(110));
        await h.drag(onC(110), onC(90));
        if (await h.locked()) h.problem('Continue still locked after three shapes');
      },
    },
    'leg-b': pick('cy', 'cx'),
    'pieces-guess': pick('c', 'ab'),
    'your-turn': pick('c10', 'c14'),
  },
};
