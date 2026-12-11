// What a learner does in "The Volume of a Prism", for lessons/shared/check.mjs: the taps on each guess beat, the tap on one
// of three segments of the leaning prism, and the two drags (the corner of the deck's top card, and the corner of the
// cutting plane). Each dot is dragged onto invisible markers that the lesson places at 3D points (data-spot), so the same
// action works at every stage size.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  // the camera insets keep every picture clear of the captions, the cards and the boxes; the screenshots are checked by eye
  figure: null,
  act: {
    'share-q': pick('lt3', 'nine'),
    'fill-q': pick('c63', 'c21'),
    'alt-q': { right: (h) => h.clickSel('[data-pick="alt"]'), wrong: (h) => h.clickSel('[data-pick="edge"]') },
    'push-q': pick('same', 'less'),
    push: {
      // lean the deck first, then stand it straight again: Continue opens only after both
      right: async (h) => {
        await h.dragSel('[data-handle="shear"]', '[data-spot="lean"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('push: Continue opened after one drag');
        await h.dragSel('[data-handle="shear"]', '[data-spot="straight"]');
        await h.page.waitForTimeout(400);
        if (await h.locked()) h.problem('push: Continue still locked after leaning the deck and standing it straight');
      },
    },
    'slide-plane': {
      // low first, then high: Continue opens only after both
      right: async (h) => {
        await h.dragSel('[data-handle="cut"]', '[data-spot="low"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('slide-plane: Continue opened after one drag');
        await h.dragSel('[data-handle="cut"]', '[data-spot="high"]');
        await h.page.waitForTimeout(400);
        if (await h.locked()) h.problem('slide-plane: Continue still locked after moving the plane low and high');
      },
    },
    'cav-q': pick('equal', 'cant'),
    'your-turn': pick('i1728', 'i144'),
  },
};
