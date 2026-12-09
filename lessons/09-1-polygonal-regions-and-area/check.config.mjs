// What a learner does in "Polygonal Regions and Area", for lessons/shared/check.mjs: the taps on the one guess beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'your-turn': pick('no', 'yes'),
  },
};
