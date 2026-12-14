// What a learner does in "Defining Profit", for lessons/shared/check.mjs: the taps on each guess beat (the opening one is held and
// judged at the end) and the five cards of the sort. The world box is the sketch's, (0, 0)-(10, 6), on every screen while a sketch
// is on stage; on a phone the sketch steps aside once the ledger has more than four rows (from "implicit" to the signals), so those beats have no box.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const taps = (bins) => async (h) => { // the top of the box, where placed tags have not reached yet
  for (const b of bins) {
    const r = await h.page.locator(`[data-bin="${b}"]`).first().boundingBox();
    const x = r.x + r.width / 2, y = r.y + Math.min(40, r.height / 2);
    if (h.touch) await h.page.touchscreen.tap(x, y); else await h.page.mouse.click(x, y);
    await h.page.waitForTimeout(650);
  }
};
const BOX = [[0, 0], [10, 6]];
const SKETCH = new Set(['crossroads', 'college-bills', 'hook-guess', 'cafe', 'profit-define', 'explicit', 'depreciation', 'acct-guess', 'acct-name', 'confess', 'opp-cost', 'your-turn', 'your-turn-why', 'resolve', 'resolve-why', 'teaser']);

export default {
  figure: (id) => (SKETCH.has(id) ? BOX : null),
  act: {
    'hook-guess': pick('all', 'bills'),
    'acct-guess': pick('a35', 'a40'),
    'sort-guess': {
      right: taps(['explicit', 'explicit', 'explicit', 'implicit', 'implicit']),
      wrong: taps(['explicit', 'explicit', 'implicit', 'implicit', 'implicit']), // rent misplaced
    },
    'econ-guess': pick('m2k', 'p35k'),
    'case2-guess': pick('p2', 'm2'),
    'normal-guess': pick('stay', 'close'),
    'your-turn': pick('c', 'e'),
  },
};
