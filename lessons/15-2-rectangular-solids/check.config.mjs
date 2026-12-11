// What a learner does in "Rectangular Solids", for lessons/shared/check.mjs: the taps on each guess beat, the drags across
// the picture on the turning beat, and the drags of the two white dots on the stretching beat (each dot is dragged onto an
// invisible marker that the lesson places at a 3D point, data-spot, so the same action works at every stage size).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const pickVertex = (right, wrong) => ({ right: (h) => h.clickSel(`[data-pick="${right}"]`), wrong: (h) => h.clickSel(`[data-pick="${wrong}"]`) });

export default {
  // the camera insets keep every picture clear of the captions, the cards and the boxes; the screenshots are checked by eye
  figure: null,
  act: {
    'wall-q': pick('r45', 'nine'),
    'skis-q': pick('yes', 'no'),
    turn: {
      // two sweeps across the box (the view's center is the box's center): 45° one way, then 45° back
      right: async (h) => {
        await h.drag([-1.5, 0], [1.5, 0]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('turn: Continue opened after only 45°');
        await h.drag([1.5, 0], [-1.5, 0]);
        await h.page.waitForTimeout(300);
        if (await h.locked()) h.problem('turn: Continue still locked after 90°');
      },
    },
    'edges-q': pick('e12', 'e8'),
    'opposite-q': pickVertex('G', 'C'),
    'four-q': pick('d4', 'd8'),
    idea: pick('yes', 'cant'),
    stretch: {
      // the length to 6, then the height to 4: Continue opens only after both
      right: async (h) => {
        await h.dragSel('[data-handle="l"]', '[data-spot="l6"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('stretch: Continue opened after one drag');
        await h.dragSel('[data-handle="h"]', '[data-spot="h4"]');
        await h.page.waitForTimeout(400);
        if (await h.locked()) h.problem('stretch: Continue still locked after both drags');
      },
    },
    'your-turn': pick('r3', 'r2'),
  },
};
