// What a learner does in "Definitions", for lessons/shared/check.mjs: the taps and drags on each guess beat.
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

export default {
  // the drawing's world box that the captions must not cover (null where the picture is made of screen-space parts)
  // the three friends (their ground line, heads and the ball's path), and the duck on its water line
  figure: (id) => {
    const friends = [[0.1, 0], [13.9, 5.9]], duck = [[-2.0, -1.9], [2.0, 1.6]];
    return ({ duck: friends, 'two-meanings': friends, context: friends, 'why-define': friends, resolve: friends,
      'duck-bird': duck, definition: duck, 'same-meaning': duck }[id] || null);
  },
  act: {
    'flip-guess': {
      right: (h) => h.clickSel('[data-opt="must"]'),
      wrong: (h) => h.clickSel('[data-opt="might-not"]'),
    },
    'test-defs': {
      right: sorterRight(['good', 'not', 'not', 'good']),
      wrong: sorterTaps(['good', 'good', 'good', 'good']),
    },
    birthday: {
      right: (h) => h.clickSel('[data-opt="different"]'),
      wrong: (h) => h.clickSel('[data-opt="same"]'),
    },
    'your-turn': {
      right: (h) => h.clickSel('[data-opt="may-refuse"]'),
      wrong: (h) => h.clickSel('[data-opt="must"]'),
    },
  },
};
