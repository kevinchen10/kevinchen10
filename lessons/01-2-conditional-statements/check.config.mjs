// What a learner does in this lesson, for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const R = 4; // every Euler diagram has radius 4 and sits at the origin
const EULER = [[-1.45 * R, -1.2 * R], [1.45 * R, 1.2 * R]]; // the diagram's world box
const PLAIN = [[-4.2, -4.1], [4.2, 4.6]]; // the circles and their labels, without the line of words below
const APART = [[-6.0, -4.0], [6.4, 4.4]]; // the two circles side by side, before the teal one slides in
const MARS = [[0, 0], [12, 5]];
const SNOW = [[0, 0], [10, 5]];
const TEA = [[0, 0], [16, 8]]; // the drawing; on a phone the two sentences sit above it, in a taller view
const WORLD = {
  mars: MARS,
  'draw-it': APART, apart: APART, 'where-teal': APART,
  euler: EULER, 'walk-in': EULER, 'euler-name': EULER, 'circle-rule': EULER, regions: PLAIN,
  'ghost-circles': PLAIN, 'your-turn': SNOW,
  'texas-diagram': PLAIN, 'texas-out': PLAIN, 'texas-shows': PLAIN, texas: PLAIN, 'texas-ring': PLAIN,
  resolve: EULER, 'only-teal': EULER, teaser: TEA,
};

const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const part = (right, wrong) => ({ right: (h) => h.clickSel(`[data-part="${right}"]`), wrong: (h) => h.clickSel(`[data-part="${wrong}"]`) });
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
// drag the white dot (world points) from the small circle into the gold ring, then outside both, reading the two lines and the lock
const TEAL = [-1.12, -0.72], RING = [2.2, 1.4], OUT = [4.7, -3.6];
const walk = async (h) => {
  const read = async () => (await h.screenText()).replace(/\s+/g, ' ');
  const steps = [[TEAL, RING, 'no', 'yes', false], [RING, OUT, 'no', 'no', true]];
  for (const [from, to, inA, inB, open] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    const t = await read();
    if (!t.includes(`lives in the Ozarks: ${inA}`)) h.problem(`walk-in: the teal line should read ${inA}: ${t}`);
    if (!t.includes(`lives in the United States: ${inB}`)) h.problem(`walk-in: the gold line should read ${inB}: ${t}`);
    if (open && (await h.locked())) h.problem('walk-in: Continue still locked after all three parts');
    if (!open && !(await h.locked())) h.problem('walk-in: Continue opened before the dot was outside both circles');
  }
};

export default {
  // the captions must stay off the drawing once it is on screen
  figure: (id) => WORLD[id] || null,
  act: {
    when: part('a', 'b'),
    mars: part('b', 'a'),
    'walk-in': { right: walk },
    ghost: opt('g1', 'g2'),
    'your-turn': part('a', 'b'),
    texas: { right: bins('not', 'shows', 'shows'), wrong: bins('shows', 'not', 'shows') },
  },
};
