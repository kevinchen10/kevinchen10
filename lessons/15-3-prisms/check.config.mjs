// What a learner does in "Prisms", for lessons/shared/check.mjs: the taps on each guess beat, and the drag of the white dot
// where ℓ crosses plane B on the tilting beat (the dot is dragged onto invisible markers that the lesson places at 3D points,
// data-spot, so the same action works at every stage size).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  // the camera insets keep every picture clear of the captions, the cards and the boxes; the screenshots are checked by eye
  figure: null,
  act: {
    'edges-q': pick('e18', 'e12'),
    'slide-q': pick('solid', 'copy'),
    tilt: {
      // upright first, then leaning again: Continue opens only after both
      right: async (h) => {
        await h.dragSel('[data-handle="top"]', '[data-spot="upright"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('tilt: Continue opened after one drag');
        await h.dragSel('[data-handle="top"]', '[data-spot="lean"]');
        await h.page.waitForTimeout(400);
        if (await h.locked()) h.problem('tilt: Continue still locked after standing ℓ upright and leaning it again');
      },
    },
    'lateral-q': pick('para', 'rect'),
    'name-q': pick('obl5', 'obl6'),
    'label-q': pick('rect', 'hex'),
    'fold-q': pick('rhex', 'cube'),
    'your-turn': pick('f5', 'f4'),
  },
};
