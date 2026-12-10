// What a learner does in "Pyramids", for lessons/shared/check.mjs: the taps on each guess beat and the drag of the vertex P
// of the leaning pyramid. The dot is dragged onto an invisible marker that the lesson places at a 3D point (data-spot), so the
// same action works at every stage size.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  // the camera insets keep every picture clear of the captions, the cards and the boxes; the screenshots are checked by eye
  figure: null,
  act: {
    'box-q': pick('third', 'half'),
    'faces-q': pick('tri', 'para'),
    'edges-q': pick('e10', 'e15'),
    'center-q': pick('center', 'side'),
    'cut-q': pick('p3', 'p2'),
    lean: {
      // a small drag first (Continue stays locked), then far from the center: Continue opens
      right: async (h) => {
        await h.dragSel('[data-handle="P"]', '[data-spot="center"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('lean: Continue opened before P moved far');
        await h.dragSel('[data-handle="P"]', '[data-spot="far"]');
        await h.page.waitForTimeout(400);
        if (await h.locked()) h.problem('lean: Continue still locked after dragging P far from the center');
      },
    },
    example: pick('v1280', 'v3840'),
    'slant-q': pick('s17', 's23'),
    'your-turn': pick('v36', 'v72'),
  },
};
