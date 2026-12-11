// What a learner does in "A Deductive System", for lessons/shared/check.mjs: the taps and drags on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const click = (sel) => (h) => h.clickSel(sel);

export default {
  // every picture here is drawn in screen pixels inside the free area, so there is no world box to protect
  figure: null,
  act: {
    italian: pick('known', 'keep'),
    sufficient: { right: click('[data-sum="5"]'), wrong: click('[data-sum="7"]') },
    consistent: { right: click('[data-cell="3-3"]'), wrong: click('[data-cell="1-2"]') },
    'your-turn': pick('mustard', 'scarlet'),
  },
};
