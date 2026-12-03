// What a learner does in "Valid and Invalid Deductions", for lessons/shared/check.mjs: the taps and drags on each guess beat.
// the first card is really dragged onto its bin; the rest are tapped in (a tap near the bottom of a bin, below the stacked tags)
const tapBin = async (h, id) => {
  const b = await h.page.locator(`[data-bin="${id}"]`).first().boundingBox();
  if (!b) throw new Error(`no bin ${id}`);
  const x = b.x + b.width / 2, y = b.y + b.height - 10;
  if (h.touch) await h.page.touchscreen.tap(x, y); else await h.page.mouse.click(x, y);
};
const sorterRight = (keys) => async (h) => {
  await h.dragSel('[data-card]', `[data-bin="${keys[0]}"]`);
  for (let k = 1; k < keys.length; k++) {
    await h.page.waitForTimeout(450);
    if (!(await h.locked())) h.problem(`Continue should be locked until all ${keys.length} cards are placed (after ${k})`);
    await tapBin(h, keys[k]);
  }
  await h.page.waitForTimeout(450);
};
const sorterTaps = (keys) => async (h) => {
  for (const k of keys) { await tapBin(h, k); await h.page.waitForTimeout(450); }
};
const region = (right, wrong) => ({ right: (h) => h.clickSel(`[data-region-anchor="${right}"]`), wrong: (h) => h.clickSel(`[data-region-anchor="${wrong}"]`) });

export default {
  // the layouts differ between a phone and a laptop, so the screenshots are the check on overlaps
  figure: null,
  act: {
    'black-guess': { right: (h) => h.clickSel('[data-opt="not-necessarily"]'), wrong: (h) => h.clickSel('[data-opt="guilty"]') },
    'place-black': region('b', 'out'),
    'place-white': region('out', 'a'),
    'sort-args': {
      right: sorterRight(['converse', 'inverse', 'valid', 'valid']),
      wrong: sorterTaps(['valid', 'valid', 'valid', 'valid']),
    },
    'your-turn': { right: (h) => h.clickSel('[data-opt="inverse"]'), wrong: (h) => h.clickSel('[data-opt="valid"]') },
  },
};
