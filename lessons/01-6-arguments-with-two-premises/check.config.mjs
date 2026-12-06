// What a learner does in "Arguments with Two Premises", for lessons/shared/check.mjs: the taps and drags on each guess beat.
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
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

export default {
  // the drawing's world box that the captions must not cover (null where the picture is made of screen-space parts)
  figure: (id) => ({
    garden: [[0.1, -0.8], [13.9, 5.9]], ground: [[0.1, -0.8], [13.9, 5.9]], 'lily-argument': [[0.1, -0.8], [13.9, 5.9]], link: [[0.1, -0.8], [13.9, 5.9]],
    circles: [[-2.9, -2.9], [2.9, 3.4]], combine: [[-2.9, -2.9], [2.9, 3.4]], 'drop-middle': [[-2.9, -2.9], [2.9, 3.4]],
    map: [[-4.7, -3.0], [4.7, 3.6]], whangamata: [[-4.7, -3.0], [4.7, 3.6]],
    confess: [[-5, -3.3], [5, 4]], 'still-valid': [[-5, -3.3], [5, 4]], 'true-premises': [[-5, -3.3], [5, 4]],
    spaulding: [[-4.4, 0], [4.4, 3.2]], 'your-turn': [[-4.4, 0], [4.4, 3.2]],
    bread: [[-5.1, -0.8], [5.1, 2.3]], breadcrumbs: [[-5.1, -0.8], [5.1, 2.3]],
    resolve: [[0, -0.8], [14.2, 4.8]],
  }[id] || null),
  act: {
    'follows-guess': pick('must', 'not-necessarily'),
    'which-pairs': {
      right: sorterRight(['syl', 'no', 'no', 'syl']),
      wrong: sorterTaps(['syl', 'syl', 'syl', 'no']),
    },
    'who-guess': pick('flip', 'none'),
    'your-turn': pick('o3', 'o1'),
    breadcrumbs: pick('two-meanings', 'false-premise'),
  },
};
