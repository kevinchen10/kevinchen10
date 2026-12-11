// What a learner does in "Rays and Angles", for lessons/shared/check.mjs: the taps on each guess beat and the drags of
// the explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the explore beat: drag X (it starts between A and B, at -2.5) beyond B, past A, then back between, checking the counter
// and the lock after each drag
const MOVES = [[-2.5, 4], [4, -6], [-6, -1.6]];
const anyX = {
  right: async (h) => {
    if (!/0 of 3/.test(await h.screenText())) h.problem('"places tried: 0 of 3" not on screen');
    if ((await h.locked()) !== true) h.problem('Continue should be locked before any drag');
    for (let k = 0; k < MOVES.length; k++) {
      const [a, b] = MOVES[k];
      await h.drag([a, 0], [b, 0]);
      await h.page.waitForTimeout(150);
      const t = (await h.screenText()).replace(/\s+/g, '');
      if (!t.includes(`${k + 1}of3`)) h.problem(`after drag ${k + 1} the counter does not read ${k + 1} of 3`);
      if (k < 2 && (await h.locked()) !== true) h.problem(`Continue opened after only ${k + 1} places`);
    }
    if ((await h.locked()) !== false) h.problem('Continue still locked after three places');
  },
};

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    miss: pick('never', 'moon'),
    'any-x': anyX,
    'off-ray': { right: (h) => h.tapWorld([-7, 0]), wrong: (h) => h.tapWorld([5, 0]) },
    ba: pick('different', 'same'),
    urn: pick('yes', 'no'),
    cat: { right: (h) => h.tapWorld([1.351, 1.475]), wrong: (h) => h.tapWorld([1.475, -1.351]) },
    'your-turn': pick('n6', 'n4'),
  },
};
