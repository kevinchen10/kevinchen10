// What a learner does in "Geometry on a Sphere", for lessons/shared/check.mjs: the taps on each guess beat and the drags of the
// white dots on the explore beats. Each handle is dragged onto an invisible marker that the lesson places at a point of the
// sphere (data-spot), so the same action works at every stage size.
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

// the world box of the picture on stage: the sphere (radius 3 about the origin) on every beat but the quote, the flat sketch,
// the takeaway list and the teaser's book
const SPHERE = [[-3.4, -3.4], [3.4, 3.4]];
const OTHER = { quote: null, 'flat-recall': [[4.8, -1.9], [12, 2]], takeaway: null, teaser: [[-2.6, -2.2], [3.4, 2.2]] };

export default {
  figure: (id) => (id in OTHER ? OTHER[id] : SPHERE),
  act: {
    'hook-q': pick('none', 'one'),
    'two-pts-q': pick('one', 'two'),
    'polar-drag': { right: drags('polar-drag', 'B', ['mid', 'far']) },
    spin: { right: drags('spin', 'turn', ['left', 'right']) },
    'meet-idea': pick('o', 'p'),
    'between-q': pick('no', 'yes'),
    'ext-q': pick('eq', 'big'),
    'sum-q': pick('s240', 's180'),
    'sum-drag': { right: drags('sum-drag', 'b', ['p30', 'p75']) },
    'your-turn': pick('three', 'two'),
  },
};
