// What a learner does in "Rays and Angles", for lessons/shared/check.mjs: the taps on each guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    miss: pick('never', 'moon'),
    'off-ray': { right: (h) => h.tapWorld([-7, 0]), wrong: (h) => h.tapWorld([5, 0]) },
    ba: pick('different', 'same'),
    tub: pick('U', 'T'),
    urn: pick('yes', 'no'),
    cat: { right: (h) => h.tapWorld([1.351, 1.475]), wrong: (h) => h.tapWorld([1.475, -1.351]) },
    'your-turn': pick('n6', 'n4'),
  },
};
