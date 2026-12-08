// What a learner does in "Ratio and Proportion", for lessons/shared/check.mjs: the taps on each guess beat and the drags
// on the two explore beats (world points; on a phone the top view of the car stands upright, so x and y swap).
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const narrow = (h) => h.page.evaluate(() => window.scene.size.w < 700);
const swap = (n, p) => (n ? [p[1], p[0]] : p);

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    puzzle: pick('model', 'same'),
    'model-guess': pick('l28', 'l370'),
    'which-means': pick('m1121', 'm733'),
    'products-guess': pick('eq', 'mb'),
    // a = 2 -> 4 -> 5.5 -> 1: three different values open Continue, and not before
    'try-more': {
      right: async (h) => {
        const steps = [[[2, 2], [4, 2]], [[4, 2], [5.5, 2]], [[5.5, 2], [1, 2]]];
        for (let k = 0; k < steps.length; k++) {
          await h.drag(...steps[k]);
          await h.page.waitForTimeout(400);
          const t = await h.screenText();
          if (!t.includes(`tries: ${k + 1} of 3`)) h.problem(`try-more: the counter should read ${k + 1} of 3`);
          if (k < 2 && !(await h.locked())) h.problem('try-more: Continue opened before three values');
        }
      },
    },
    'clear-idea': pick('bd', 'b'),
    'same-means': pick('g10', 'g145'),
    'your-turn': pick('no', 'yes'),
    // the model's corner, from k = 1 to k = 20 (the car's corner)
    'scale-up': {
      right: async (h) => {
        const n = await narrow(h);
        await h.drag(swap(n, [2.94, 1.05]), swap(n, [5.6, 2]));
        await h.page.waitForTimeout(400);
        if (!(await h.screenText()).includes('k = 20: done')) h.problem('scale-up: the counter should read "k = 20: done"');
      },
    },
  },
};
