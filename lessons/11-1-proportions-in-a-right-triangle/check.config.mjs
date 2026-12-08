// What a learner does in "Proportions in a Right Triangle", for lessons/shared/check.mjs: the taps and drags on each
// guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
// corner C rides the circle on hypotenuse AB (center (0, -1.5), radius 4); theta 70 is home (∡A = 35°)
const onC = (deg) => [4 * Math.cos(deg * RAD), -1.5 + 4 * Math.sin(deg * RAD)];

// the boxes (world units) the captions must not cover: the core of each figure. Beats whose figure is two triangles
// side by side (stacked on a phone) or a pulled-back camera are only checked through the camera (null): pull-apart, order,
// name-pieces to h-squared, name-legs, big-pair and leg-guess. leg-mean ends on the cut figure again, so it keeps CUT.
const HOOK = [[-5, 0], [2.5, 8.2]], CUT = [[-3.9, -1.5], [3.9, 2.3]], YT = [[-3.75, -1.5], [3.75, 2.1]];
const FIGURE = {
  'square-tool': null, 'old-book': HOOK, 'near-mark': HOOK, 'far-mark': HOOK, 'far-guess': HOOK, resolve: HOOK,
  'big-triangle': HOOK, general: CUT, letters: CUT, need: CUT, pieces: CUT, 'shape-guess': CUT, 'drag-angles': CUT,
  'angles-why': CUT, 'angles-equal': CUT, 'angles-bcd': CUT, aa: CUT, theorem: CUT, 'drag-mean': CUT,
  'shadow-light': CUT, projection: CUT, 'leg-mean': CUT, teaser: CUT,
  'your-turn': YT, 'your-turn-why': YT, 'your-turn-h': YT,
};

export default {
  figure: (id) => FIGURE[id] || null,
  act: {
    'far-guess': pick('f32', 'f10'),
    'shape-guess': pick('both', 'neither'),
    // three new shapes: ∡A = 25°, 65°, then 45°
    'drag-angles': {
      right: async (h) => {
        await h.drag(onC(70), onC(50));
        if (!(await h.locked())) h.problem('Continue unlocked after one shape');
        await h.drag(onC(50), onC(130));
        await h.drag(onC(130), onC(90));
        if (await h.locked()) h.problem('Continue still locked after three shapes');
      },
    },
    'ratio-guess': pick('hy', 'yh'),
    // two new shapes: ∡A = 20°, then 60°
    'drag-mean': {
      right: async (h) => {
        await h.drag(onC(70), onC(40));
        if (!(await h.locked())) h.problem('Continue unlocked after one shape');
        await h.drag(onC(40), onC(120));
        if (await h.locked()) h.problem('Continue still locked after two shapes');
      },
    },
    'leg-guess': pick('by', 'bx'),
    'your-turn': pick('x18', 'x25'),
  },
};
