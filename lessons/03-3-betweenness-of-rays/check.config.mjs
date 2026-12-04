// What a learner does in "Betweenness of Rays", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    hard: pick('no', 'yes'),
    inside: { right: (h) => h.tapWorld([2.057, 2.451]), wrong: (h) => h.tapWorld([-1.6, 2.771]) },
    sum: {
      right: async (h) => {
        const counter = async () => (await h.screenText()).match(/places (\d) of 3/)?.[1];
        const steps = [[[1.928, 2.298], [2.457, 1.721], '15+55=70', '1'], [[2.457, 1.721], [1.026, 2.819], '50+20=70', '2'], [[1.026, 2.819], [-1.928, 2.298], '70+40=110', '3']];
        for (const [from, to, sum, n] of steps) {
          await h.drag(from, to);
          await h.page.waitForTimeout(500);
          if ((await counter()) !== n) h.problem(`sum: counter should read ${n} of 3, reads ${await counter()}`);
          const txt = (await h.screenText()).replace(/\s+/g, '');
          if (!txt.includes(sum)) h.problem(`sum: expected ${sum}`);
          if (n !== '3' && !(await h.locked())) h.problem('sum: Continue opened before three places');
          if (n === '3' && (await h.locked())) h.problem('sum: Continue still locked after three places');
        }
      },
    },
    proof: pick('prot', 'ruler'),
    jade: pick('d86', 'd6'),
    bisect: { right: (h) => h.tapWorld([1.835, 2.621]), wrong: (h) => h.tapWorld([2.263, 2.263]) },
    'your-turn': { right: (h) => h.tapWorld([-3.007, 1.094]), wrong: (h) => h.tapWorld([1.835, 2.621]) },
  },
};
