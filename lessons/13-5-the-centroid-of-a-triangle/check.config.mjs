// What a learner does in "The Centroid of a Triangle", for lessons/shared/check.mjs: the taps and drags on each guess and
// explore beat, and the world box of each figure that the captions must not cover. Handles are dragged in world
// coordinates from where they sit.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const box = (b) => [[b[0], b[1]], [b[2], b[3]]];
const STICK = box([-4.2, -1.1, 4.2, 0.8]), BOARD = box([-4.4, -2.4, 3.4, 2.9]), BIG = box([-5.4, -6.8, 9.6, 2.9]);
const DRAG = box([-4.4, -2.4, 3.4, 2.9]), ODRAG = box([-4.4, -4.2, 4.2, 2.9]), YT = box([-3.6, -2.5, 3.8, 2.9]), EQ = box([-4.4, -2.5, 3.4, 4.4]);
const GRID = box([-4.2, -11.0, 12.2, 2.6]), TEASE = box([-2.4, -1.6, 2.4, 2.0]);
const FIGURE = {
  stick: STICK, 'segment-cg': STICK,
  'drag-centroid': DRAG, 'drag-ortho': ODRAG,
  'big-triangle': BIG, parallelograms: BIG, 'midpoint-b': BIG, perp: BIG, 'all-three': BIG,
  'your-turn': YT, 'your-turn-why': YT, 'your-turn-trap': YT,
  equilateral: EQ, 'equilateral-why': EQ, 'equilateral-roles': EQ, 'equilateral-angle': EQ,
  'four-centers': GRID, teaser: TEASE,
};
// the readout rows, as text shown ({ kind: 'right', B: '90°', shapes: 'shapes2of3', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
const wait = (h) => h.page.waitForTimeout(400);
// drag C from where it starts to a right angle at B (it snaps), then to an obtuse angle at B
const threeShapes = (name) => async (h) => {
  if (!(await h.locked())) h.problem(`${name}: Continue open before any drag`);
  await h.drag([2, 2.4], [2.95, 1.55]);
  await wait(h);
  let r = await rows(h);
  if (r.kind !== 'right' || r.B !== '90°') h.problem(`${name}: near a right angle at B, C should snap to 90° (kind ${r.kind}, B ${r.B})`);
  if (!(await h.locked())) h.problem(`${name}: Continue open after two shapes`);
  await h.drag([3, 1.5], [3.8, 1.6]);
  await wait(h);
  r = await rows(h);
  if (r.kind !== 'obtuse' || !['102°', '103°'].includes(r.B)) h.problem(`${name}: at (3.8, 1.6) the triangle should be obtuse with B about 102.5° (kind ${r.kind}, B ${r.B})`);
  if (await h.locked()) h.problem(`${name}: Continue still locked after all three shapes`);
};

export default {
  figure: (id) => (['quote', 'takeaway'].includes(id) ? null : FIGURE[id] || BOARD),
  act: {
    'board-guess': { right: (h) => h.tapWorld([0.333, -0.533]), wrong: (h) => h.tapWorld([-0.5, -0.482]) },
    'concurrent-guess': opt('always', 'some'),
    'drag-centroid': { right: threeShapes('drag-centroid') },
    'alt-guess': opt('always', 'acute'),
    'alt-idea': opt('pb', 'md'),
    'your-turn': opt('q', 'mid'),
    'drag-ortho': { right: threeShapes('drag-ortho') },
    equilateral: {
      right: async (h) => {
        if (!(await h.locked())) h.problem('equilateral: Continue open before any drag');
        await h.drag([2, 2.4], [-0.45, 4.0]);
        await wait(h);
        const r = await rows(h);
        if (!(r.AB === '7.00' && r.BC === '7.00' && r.CA === '7.00')) h.problem(`equilateral: C should snap so every side reads 7.00 (AB ${r.AB}, BC ${r.BC}, CA ${r.CA})`);
        if (await h.locked()) h.problem('equilateral: Continue still locked after the snap');
      },
    },
  },
};
