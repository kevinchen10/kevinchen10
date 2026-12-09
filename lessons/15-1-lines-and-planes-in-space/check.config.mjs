// What a learner does in "Lines and Planes in Space", for lessons/shared/check.mjs: the taps on each guess beat, the drags across
// the picture on the turning beat, and the drags of the white dots (each handle is dragged onto an invisible marker that the
// lesson places at a 3D point, data-spot, so the same action works at every stage size).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const pickLine = (right, wrong) => ({ right: (h) => h.clickSel(`[data-pick="${right}"]`), wrong: (h) => h.clickSel(`[data-pick="${wrong}"]`) });
// drag a handle onto each spot in turn; Continue must stay locked until the last drag
const drags = (beat, handle, spots) => async (h) => {
  for (let k = 0; k < spots.length; k++) {
    await h.dragSel(`[data-handle="${handle}"]`, `[data-spot="${spots[k]}"]`);
    await h.page.waitForTimeout(400);
    if (k < spots.length - 1 && !(await h.locked())) h.problem(`${beat}: Continue opened before the last drag`);
  }
  if (await h.locked()) h.problem(`${beat}: Continue still locked after the drags`);
};

export default {
  // the camera insets keep every picture clear of the captions, the cards and the boxes; the screenshots are checked by eye
  figure: null,
  act: {
    'stairs-q': pick('no', 'yes'),
    turn: {
      // two sweeps across the block (the view at the block's middle): 45° right, then 45° back
      right: async (h) => {
        await h.drag([-1.5, -1.2], [1.5, -1.2]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('turn: Continue opened after only 45°');
        await h.drag([1.5, -1.2], [-1.5, -1.2]);
        await h.page.waitForTimeout(300);
        if (await h.locked()) h.problem('turn: Continue still locked after 90°');
      },
    },
    'meet-q': pickLine('level', 'gentle'),
    tilt: { right: drags('tilt', 'R', ['down', 'level']) },
    'foot-q': pick('foot', 'every'),
    spin: { right: drags('spin', 'n', ['n90', 'n180']) },
    lean: { right: drags('lean', 'n', ['n90']) },
    'walls-q': pick('back', 'roof'),
    'q-q': pick('perp', 'along'),
    'q-perp': { right: drags('q-perp', 'b', ['b0', 'b180']) },
    hinge: { right: drags('hinge', 'wall', ['lean']) },
    'your-turn': pick('false', 'true'),
  },
};
