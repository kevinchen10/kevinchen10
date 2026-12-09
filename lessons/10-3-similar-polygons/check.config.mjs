// What a learner does in "Similar Polygons", for lessons/shared/check.mjs: the taps on each guess beat and the drags on the two
// explore beats (world points: the white dot at D from FORD's square position to ∡F = 60°, then to 135°; the white dot at E from
// NE = 3 to 4.5, then to 1.5).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// The world box of the picture on stage in each beat (null where the stage holds only text). check.mjs gives figure() no viewport,
// and a phone stacks the two figures (rhombuses, triangles, pentagons, equilateral triangles) where a laptop sets them side by side;
// so each box is the part of the picture that both layouts share (the second figure, which stays put), and the photo stands in
// for the poster on the guess beat, where the camera has not pulled back yet.
const CART = [[-6, -4], [6, 4.2]];
const PHOTO = [[-1.4, -1.3], [4.6, 5]];
const POSTER = [[-5, -3.5], [31, 38.5]];
const RHOMBUS = [[-2, -1.6], [6.5, 2.4]];
const TRI = [[-0.5, -2.8], [4.8, 2.3]];
const PENT = [[3.7, -0.8], [10.2, 3.9]];
const EQUI = [[-0.6, -1.6], [5.5, 3.6]];
const SQ = [[-0.6, -6.2], [5.5, 3.6]];
// the parallelograms: the part both layouts share, RATH (BONE stands right of it on a laptop, below it on a phone)
const PARS = [[-0.8, -0.2], [7.8, 4.4]];
const RESOLVE = [[-28, -3], [33, 67]];
const TREE = [[-9, -0.8], [8, 16.6]];
const WORLD = {
  cartoon: CART, photo: PHOTO, 'nine-times': PHOTO, 'same-shape': POSTER, ratios: POSTER, 'other-way': POSTER, angles: POSTER,
  confess: RHOMBUS, rhombuses: RHOMBUS, 'rhombus-drag': RHOMBUS, 'all-angles': RHOMBUS, fits: RHOMBUS, definition: RHOMBUS,
  order: TRI, pairs: TRI, 'angle-eqs': TRI, 'side-guess': TRI, 'side-eqs': TRI, 'why-letters': TRI, shrink: TRI, 'ratio-one': TRI,
  pentagons: PENT, 'fall-on': PENT, correspondence: PENT, 'pentagon-guess': PENT,
  equilateral: EQUI, 'equi-drag': EQUI, squares: SQ,
  rath: PARS, 'your-turn': PARS, 'your-turn-why': PARS,
  resolve: RESOLVE, teaser: TREE,
};

// drag the white dots in turn; after each drag the gray counter reads `left[k]`, and Continue stays locked until the last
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
    'nine-times': pick('p2736', 'p1213'),
    'rhombus-drag': {
      right: drags('rhombus-drag', [[[0.5, 2], [2.0, 1.598]], [[2.0, 1.598], [-1.621, 1.121]]],
        ['∡F = 60°: done · another angle: not yet', '∡F = 60°: done · another angle: done']),
    },
    'side-guess': pick('fd', 'ef'),
    'fall-on': { right: (h) => h.tapWorld([9.6, 3.2]), wrong: (h) => h.tapWorld([5.806, -0.208]) },
    'pentagon-guess': pick('j', 'f'),
    'equi-drag': {
      right: drags('equi-drag', [[[3, -1], [4.5, -1]], [[4.5, -1], [1.5, -1]]], ['sizes tried: 1 of 2', 'sizes tried: 2 of 2']),
    },
    'your-turn': pick('no', 'yes'),
  },
};
