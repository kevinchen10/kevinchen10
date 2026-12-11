// What a learner does in "Cylinders and Cones", for lessons/shared/check.mjs: the taps on each guess beat, the arrow taps
// that give the prism more sides, and the two drags of the doubling cone. Each dot is dragged onto an invisible marker that the
// lesson places at a 3D point (data-spot), so the same action works at every stage size.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  // the camera insets keep every picture clear of the captions, the cards and the boxes; the screenshots are checked by eye
  figure: null,
  act: {
    'street-q': pick('never', 'far'),
    'right-q': pick('same', 'longer'),
    'sides-q': pick('fills', 'over'),
    'many-sides': {
      // three taps leave Continue locked (24 sides); the fourth reaches 48 and opens it
      right: async (h) => {
        for (let i = 0; i < 3; i++) { await h.clickSel('[data-step="1"]'); await h.page.waitForTimeout(350); }
        if (!(await h.locked())) h.problem('many-sides: Continue opened before 48 sides');
        await h.clickSel('[data-step="1"]');
        await h.page.waitForTimeout(500);
        if (await h.locked()) h.problem('many-sides: Continue still locked at 48 sides');
      },
    },
    'oblique-q': pick('v63', 'cant'),
    'double-q': pick('x4', 'x2'),
    double: {
      // doubling the radius alone (one case) keeps Continue locked; doubling the height too (both) opens it
      right: async (h) => {
        await h.dragSel('[data-handle="r"]', '[data-spot="r3"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('double: Continue opened after one doubling');
        await h.dragSel('[data-handle="h"]', '[data-spot="h6"]');
        await h.page.waitForTimeout(500);
        if (await h.locked()) h.problem('double: Continue still locked after doubling both');
      },
    },
    'unroll-q': pick('rect', 'circle'),
    'your-turn': pick('v16', 'v8'),
  },
};
