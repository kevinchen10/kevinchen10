// What a learner does in "Linear Pairs and Vertical Angles", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// the places a learner drags to; after each one the counter, the lock and the numbers are checked
const drags = (steps) => async (h) => {
  for (let k = 0; k < steps.length; k++) {
    const [from, to, want] = steps[k];
    if (k < steps.length - 1 && !(await h.locked())) h.problem(`Continue is open after only ${k} places`);
    await h.drag(from, to);
    await h.page.waitForTimeout(250);
    const seen = await h.screenText();
    if (!seen.includes(`places ${k + 1} of 3`)) h.problem(`the counter does not say "places ${k + 1} of 3" (${want})`);
  }
  if (await h.locked()) h.problem('Continue is still locked after three places');
};
const PAIR = [[[1.5, 2.598], [2.121, 2.121], '135 + 45'], [[2.121, 2.121], [-0.521, 2.954], '80 + 100'], [[-0.521, 2.954], [-2.598, 1.5], '30 + 150']];
const CROSS = [[[1.928, 2.298], [2.819, 1.026], '140 and 40'], [[2.819, 1.026], [0.521, 2.954], '80 and 100'], [[0.521, 2.954], [-1.5, 2.598], '40 and 140']];

export default {
  figure: null, // the camera insets keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    claim: pick('vertical', 'perp'),
    'pair-sum': { right: drags(PAIR) },
    'equal-pair': { right: (h) => h.tapWorld([0, 3]), wrong: (h) => h.tapWorld([1.5, 2.598]) },
    cross: { right: drags(CROSS) },
    why: pick('supp', 'comp'),
    converse: pick('false', 'true'),
    algebra: pick('d104', 'd136'),
    'your-turn': pick('d45', 'd90'),
    'two-r': pick('right2', 'atR'),
  },
};
