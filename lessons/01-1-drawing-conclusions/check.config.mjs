// What a learner does in "Drawing Conclusions", for lessons/shared/check.mjs: the taps and drags on each guess beat.
// tap near the bottom of a bin: the placed tags stack from the top, and a tap on a tag would take that card back
const tapBin = async (h, id) => {
  const b = await h.page.locator(`[data-bin="${id}"]`).first().boundingBox();
  if (!b) throw new Error(`no bin ${id}`);
  const x = b.x + b.width / 2, y = b.y + b.height - 10;
  if (h.touch) await h.page.touchscreen.tap(x, y); else await h.page.mouse.click(x, y);
};
const sorterRight = (first, keys) => async (h) => {
  // the first card is really dragged onto its bin; the rest are tapped in
  await h.dragSel('[data-card]', `[data-bin="${keys[0]}"]`);
  for (let k = 1; k < keys.length; k++) {
    await h.page.waitForTimeout(450);
    if (!(await h.locked())) h.problem(`Continue should be locked until all ${keys.length} cards are placed (after ${k})`);
    await tapBin(h, keys[k]);
  }
  await h.page.waitForTimeout(450);
  void first;
};
const sorterTaps = (keys) => async (h) => {
  for (const k of keys) { await tapBin(h, k); await h.page.waitForTimeout(450); }
};

export default {
  // the drawing's world box that the captions must not cover (null where it depends on the screen)
  figure: (id) => ({ dinner: [[0.1, 0.9], [13.7, 7.0]], conclusion: [[0.1, 0.9], [13.7, 8.4]], 'guest-thoughts': [[0.1, 0.9], [13.7, 8.4]], literally: [[0.1, 0.9], [13.7, 8.4]], 'three-bins': [[0.1, 0.9], [13.7, 8.4]], 'false-bin': [[0.1, 0.9], [13.7, 8.4]], 'not-certain': [[0.1, 0.9], [13.7, 8.4]], peg: [[0.1, 0.9], [13.7, 7.0]] }[id] || null),
  act: {
    'guest-thoughts': {
      right: (h) => h.clickSel('[data-opt="meatballs"]'),
      wrong: (h) => h.clickSel('[data-opt="person"]'),
    },
    'sort-muggs': {
      right: sorterRight('c1', ['true', 'true', 'false', 'unsure', 'unsure']),
      wrong: sorterTaps(['true', 'true', 'true', 'true', 'true']),
    },
    'your-turn': {
      right: sorterTaps(['true', 'false', 'unsure', 'true']),
      wrong: sorterTaps(['true', 'false', 'true', 'true']),
    },
  },
};
