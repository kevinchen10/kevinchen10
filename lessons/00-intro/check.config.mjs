// What a learner does in this lesson, for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const ISLAND = [[0, 0], [12, 6 * Math.sqrt(3)]]; // the island's bounding box, in kilometers
const PINS = [[3, 2], [8.5, 1.5], [6, 7]];
const BEFORE_ISLAND = new Set(['quote', 'euclid', 'first-job', 'tools', 'segment', 'segment-name', 'compass', 'second-circle', 'where-circles', 'why-equal', 'equilateral']); // beats before the island is on screen
const HOUSE_START = [8.8, 2.2];

// a guess beat: where a learner who is right taps, and where one who is wrong taps
const tap = (right, wrong) => ({ right: (h) => h.tapWorld(right), wrong: (h) => h.tapWorld(wrong) });

// the explore beat: drop three pins by really dragging the house, and check the counter and the Continue lock after each
const explore = {
  right: async (h) => {
    if (!/pins 0 of 3/.test(await h.screenText())) h.problem('"pins 0 of 3" not on screen');
    let at = HOUSE_START;
    for (let k = 0; k < PINS.length; k++) {
      await h.drag(at, PINS[k]);
      at = PINS[k];
      await h.page.waitForTimeout(250); // enough for the lock checks; the caption is still fading in
      const isLast = k === PINS.length - 1;
      if ((await h.locked()) !== !isLast) h.problem(`after ${k + 1} pin(s) Continue should be ${isLast ? 'open' : 'locked'}`);
      if (!new RegExp(`pins ${k + 1} of 3`).test(await h.screenText())) h.problem(`"pins ${k + 1} of 3" not on screen`);
      const said = await h.page.evaluate(() => document.getElementById('caption').textContent + ' ' + document.getElementById('direction').textContent);
      if (isLast && !/continue|arrow|next/i.test(said)) h.problem('nothing says you can continue');
      await h.check(`pin ${k + 1}`);
      if (k === 0) { await h.page.waitForTimeout(950); await h.shot('pin1'); }
    }
  },
};

export default {
  // the captions must stay off the island once it is on screen
  figure: (id) => (BEFORE_ISLAND.has(id) ? null : ISLAND),
  act: {
    'where-circles': tap([2.3, 3.2], [0.5, 2.5]),
    'spotter-guess': tap([4.5, 3], [11.5, 0.3]),
    'spotter-measure': explore,
    'surfer-guess': tap([4.5, 3], [1, 0.5]),
    'surfer-measure': explore,
    'your-turn': tap([0.4, 0.25], [6, 0.3]),
  },
};
