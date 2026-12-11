// What a learner does in "Similar Solids", for lessons/shared/check.mjs: the taps on each guess beat and the arrow taps of the
// two explores (the right arrow twice, k = 2 to 4; Continue must stay locked after the first tap).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const grow = (name) => ({
  right: async (h) => {
    await h.clickSel('[data-step="1"]');
    await h.page.waitForTimeout(300);
    if (!(await h.locked())) h.problem(`${name}: Continue opened at k = 3 alone`);
    await h.clickSel('[data-step="1"]');
    await h.page.waitForTimeout(400);
    if (await h.locked()) h.problem(`${name}: Continue still locked after k = 3 and k = 4`);
  },
});

export default {
  // the camera insets keep every picture clear of the captions, the cards and the boxes; the screenshots are checked by eye
  figure: null,
  act: {
    'food-q': pick('f1728', 'f12'),
    'cyl-q': pick('no', 'yes'),
    'double-q': pick('c8', 'c2'),
    grow: grow('grow'),
    'area-q': pick('a4', 'a8'),
    'area-grow': grow('area-grow'),
    'suit-q': pick('c144', 'c1728'),
    'heavy-q': pick('small', 'same'),
    'your-turn': pick('colossal', 'large'),
  },
};
