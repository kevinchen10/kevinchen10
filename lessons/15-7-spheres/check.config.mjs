// What a learner does in "Spheres", for lessons/shared/check.mjs: the taps on each guess beat and the drags of the cutting plane.
// The white dot is dragged onto invisible markers that the lesson places at 3D points (data-spot), so the same action works at
// every stage size.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  // the camera insets keep every picture clear of the captions, the cards and the boxes; the screenshots are checked by eye
  figure: null,
  act: {
    'weight-q': pick('l730', 'l70'),
    'x-q': pick('root', 'diff'),
    'twin-q': pick('carved', 'cyl'),
    twin: {
      // a low cut alone keeps Continue locked; a high cut after it opens it
      right: async (h) => {
        await h.dragSel('[data-handle="cut"]', '[data-spot="low"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('twin: Continue opened after the low cut alone');
        await h.dragSel('[data-handle="cut"]', '[data-spot="high"]');
        await h.page.waitForTimeout(500);
        if (await h.locked()) h.problem('twin: Continue still locked after the low and the high cut');
      },
    },
    'tiny-q': pick('third', 'whole'),
    'r5-q': pick('a100', 'a20'),
    'your-turn': pick('half', 'third'),
  },
};
