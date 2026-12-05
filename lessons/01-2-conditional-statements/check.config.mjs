// What a learner does in this lesson, for lessons/shared/check.mjs: the taps and drags on each guess beat.
const R = 4; // every Euler diagram has radius 4 and sits at the origin
const EULER = [[-1.45 * R, -1.2 * R], [1.45 * R, 1.2 * R]]; // the diagram's world box
const PLAIN = [[-4.2, -4.1], [4.2, 4.6]]; // the circles and their labels, without the line of words below
const COUNTER = [[0, 0], [16, 7]];
const MARS = [[0, 0], [12, 5]];
const SNOW = [[0, 0], [10, 5]];
const TEA = [[0, 0], [16, 8]]; // the drawing; on a phone the two sentences sit above it, in a taller view
const WORLD = {
  counter: COUNTER, promise: COUNTER, mars: MARS,
  euler: EULER, 'walk-in': EULER, 'euler-name': EULER, 'circle-rule': EULER, 'circle-why': EULER, 'place-people': PLAIN, regions: PLAIN,
  'ghost-circles': PLAIN, 'your-turn': SNOW,
  'texas-diagram': PLAIN, 'texas-out': PLAIN, 'texas-shows': PLAIN, texas: PLAIN, 'texas-ring': PLAIN,
  resolve: EULER, 'days-placed': EULER, day2: EULER, teaser: TEA,
};

const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const part = (right, wrong) => ({ right: (h) => h.clickSel(`[data-part="${right}"]`), wrong: (h) => h.clickSel(`[data-part="${wrong}"]`) });
const anchors = (a, b, c) => async (h) => { for (const r of [a, b, c]) await h.clickSel(`[data-region-anchor="${r}"]`); };
// A tap on the lower part of a bin: the middle of a small bin is where the first placed tag sits, and tapping a tag takes it back.
const tapBin = async (h, id) => {
  const b = await h.page.locator(`[data-bin="${id}"]`).first().boundingBox();
  if (!b) throw new Error(`no element [data-bin="${id}"]`);
  const [x, y] = [b.x + b.width / 2, b.y + b.height - 14];
  if (h.touch) await h.page.touchscreen.tap(x, y); else await h.page.mouse.click(x, y);
};
const bins = (a, b, c) => async (h) => {
  await h.dragSel('[data-card="x1"]', `[data-bin="${a}"]`); // a real drag the first time
  await tapBin(h, b);
  await tapBin(h, c);
};

export default {
  // the captions must stay off the drawing once it is on screen
  figure: (id) => WORLD[id] || null,
  act: {
    'four-days': opt('d2', 'd4'),
    mars: part('b', 'a'),
    'place-people': { right: anchors('a', 'b', 'out'), wrong: anchors('a', 'a', 'out') },
    ghost: opt('g1', 'g2'),
    'your-turn': part('a', 'b'),
    texas: { right: bins('not', 'shows', 'shows'), wrong: bins('shows', 'not', 'shows') },
  },
};
