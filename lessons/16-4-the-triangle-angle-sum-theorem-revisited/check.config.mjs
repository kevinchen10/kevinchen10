// What a learner does in "The Triangle Angle Sum Theorem Revisited", for lessons/shared/check.mjs: the taps on each guess beat
// and the drags of the white dot that resizes the triangle on the sphere. The dot is dragged onto invisible markers the lesson
// places on its track (data-spot), so the same action works at every stage size.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// drag a handle onto each spot in turn; Continue must stay locked until the last drag
const drags = (beat, handle, spots) => async (h) => {
  for (let k = 0; k < spots.length; k++) {
    await h.dragSel(`[data-handle="${handle}"]`, `[data-spot="${spots[k]}"]`);
    await h.page.waitForTimeout(400);
    if (k < spots.length - 1 && !(await h.locked())) h.problem(`${beat}: Continue opened before the last drag`);
  }
  if (await h.locked()) h.problem(`${beat}: Continue still locked after the drags`);
};

// the world box of the picture on stage: the mountain triangle, the midsegment figure, the quadrilateral, the equilateral
// triangle, the failing facts, the triangle EDA, the sphere, the similar triangles, the semicircle and the grid; nothing on the
// quote, the table-only beats and the takeaway list
const PEAKS = [[-4.8, -2.4], [4.8, 2.6]];
const STARS = [[-5, -2.7], [4.9, 2.5]];
const MID = [[-4.2, -3.0], [3.6, 3.4]];
const QUAD = [[-3.6, -2.4], [3.4, 2.5]];
const EQUI = [[-2.7, -2.1], [2.7, 2.5]];
const BROKEN = [[-5.1, -2.1], [5.0, 1.8]];
const EXT = [[-3.5, -2.2], [4.4, 2.6]];
const SPHERE = [[-3.4, -3.4], [3.4, 3.4]];
const SIM = [[-5.8, -2.6], [5.6, 2.6]];
const OLLIE = [[-3.7, -2.2], [3.7, 2.0]];
const GRID = [[-2.6, -2.5], [6.6, 4.6]];
const BY = {
  quote: null, 'lob-judge': null, rules: null, takeaway: null, teaser: GRID,
  mountains: PEAKS, predictions: PEAKS, 'lob-q': PEAKS, seconds: PEAKS, 'gauss-q': PEAKS, resolve: PEAKS, stars: STARS,
  'quad-cor': QUAD, 'quad-done': QUAD, 'equi-q': EQUI, broken: BROKEN, 'broken-right': BROKEN, exterior: EXT, size: SPHERE,
  'your-turn': OLLIE, 'your-turn-sum': OLLIE, 'your-turn-why': OLLIE,
};
for (const id of ['th3-need', 'th3-idea', 'th3-build', 'th3-acute', 'th3-pick', 'th3-sub', 'th3-done']) BY[id] = MID;
for (const id of ['sim-q', 'th4-need', 'th4-sides', 'th4-idea', 'th4-copy', 'th4-angles', 'th4-similar', 'th4-sum', 'th4-contra', 'th4-done']) BY[id] = SIM;

export default {
  figure: (id) => (id in BY ? BY[id] : null),
  act: {
    'lob-q': pick('less', 'eq'),
    'gauss-q': pick('none', 'euc'),
    'th3-idea': pick('bfhc', 'par'),
    'th3-pick': pick('a5', 'a6'),
    'equi-q': pick('lt', 'eq'),
    size: { right: drags('size', 'size', ['small', 'big']) },
    'sim-q': pick('no', 'yes'),
    'your-turn': pick('lt', 'eq'),
  },
};
