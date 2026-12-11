// What a learner does in "Line Segments", for lessons/shared/check.mjs: the taps and drags on each guess beat and the drags of the explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const drags = (cards) => async (h) => { for (const [card, bin] of cards) { await h.dragSel(`[data-card="${card}"]`, `[data-bin="${bin}"]`); await h.page.waitForTimeout(600); } };

// the explore beat: drag the white dot at C (at 8) to three new lengths, checking the counter and the lock
const MOVES = [[8, 6], [6, 5], [5, 7]];
const stretch = {
  right: async (h) => {
    if (!/0 of 3 lengths tried/.test(await h.screenText())) h.problem('"0 of 3 lengths tried" not on screen');
    if ((await h.locked()) !== true) h.problem('Continue should be locked before any drag');
    for (let k = 0; k < MOVES.length; k++) {
      const [a, b] = MOVES[k];
      await h.drag([a, 0], [b, 0]);
      await h.page.waitForTimeout(150);
      const t = (await h.screenText()).replace(/\s+/g, '');
      if (!t.includes(`${k + 1}of3lengthstried`)) h.problem(`after drag ${k + 1} the counter does not read ${k + 1} of 3`);
      if (k < 2 && (await h.locked()) !== true) h.problem(`Continue opened after only ${k + 1} lengths`);
    }
    if ((await h.locked()) !== false) h.problem('Continue still locked after three lengths');
  },
};

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    symbols: { right: drags([['s1', 'line'], ['s2', 'seg'], ['s3', 'num']]), wrong: drags([['s1', 'seg'], ['s2', 'line'], ['s3', 'num']]) },
    amy: { right: (h) => h.tapWorld([11, 0]), wrong: (h) => h.tapWorld([4, 0]) },
    bisectors: pick('many', 'one'),
    midpoints: pick('one', 'many'),
    ina: pick('no', 'yes'),
    'proof-idea': pick('btw', 'post'),
    stretch,
    'your-turn': { right: (h) => h.tapWorld([8, 0]), wrong: (h) => h.tapWorld([22, 0]) },
  },
};
