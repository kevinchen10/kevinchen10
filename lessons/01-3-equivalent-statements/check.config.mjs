// What a learner does in this lesson, for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const region = (right, wrong) => ({ right: (h) => h.clickSel(`[data-region-anchor="${right}"]`), wrong: (h) => h.clickSel(`[data-region-anchor="${wrong}"]`) });
// Drag the white dot on the small "I sleep" circle toward the spot outside both circles: it stops at the edge of its range,
// so the small circle pokes far out of the big one and the gray dot (asleep, not breathing) shows.
const pokeOut = async (h) => {
  await h.dragSel('[data-drag="sleep"]', '[data-region-anchor="out"]');
  const t = await h.screenText();
  if (!/Poked out|turn false together/.test(t)) h.problem('any-picture: the caption did not change after the small circle was dragged out');
};

export default {
  figure: null, // the drawings share the stage with rows of text, so the pictures are checked by eye in the screenshots
  act: {
    'same-guess': opt('different', 'same'),
    'converse-guess': opt('false', 'true'),
    outside: region('out', 'a'),
    'any-picture': { right: pokeOut },
    'your-turn': opt('f3', 'f2'),
  },
};
