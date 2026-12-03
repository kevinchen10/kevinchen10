// What a learner does in this lesson, for lessons/shared/check.mjs: the taps and drags on each guess beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const region = (right, wrong) => ({ right: (h) => h.clickSel(`[data-region-anchor="${right}"]`), wrong: (h) => h.clickSel(`[data-region-anchor="${wrong}"]`) });
// A tap on the lower part of a bin: the middle of a small bin is where the first placed tag sits, and tapping a tag takes it back.
const tapBin = async (h, id) => {
  const b = await h.page.locator(`[data-bin="${id}"]`).first().boundingBox();
  if (!b) throw new Error(`no element [data-bin="${id}"]`);
  const [x, y] = [b.x + b.width / 2, b.y + b.height - 14];
  if (h.touch) await h.page.touchscreen.tap(x, y); else await h.page.mouse.click(x, y);
};
const bins = (a, b, c) => async (h) => {
  await h.dragSel('[data-card="s1"]', `[data-bin="${a}"]`); // a real drag the first time
  await tapBin(h, b);
  await tapBin(h, c);
};

export default {
  figure: null, // the drawings share the stage with rows of text, so the pictures are checked by eye in the screenshots
  act: {
    'same-guess': opt('different', 'same'),
    'converse-guess': opt('false', 'true'),
    outside: region('out', 'a'),
    atlantis: { right: bins('conv', 'inv', 'contra'), wrong: bins('conv', 'contra', 'inv') },
    'your-turn': opt('f3', 'f2'),
  },
};
