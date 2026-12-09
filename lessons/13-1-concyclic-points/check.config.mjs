// What a learner does in "Concyclic Points", for lessons/shared/check.mjs: the taps and drags on each guess and explore
// beat, and the world box of each figure that the captions must not cover. Handles are dragged in world coordinates from
// where they sit.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const box = (b) => [[b[0], b[1]], [b[2], b[3]]];
const PLAN = box([-3.9, -3.9, 3.9, 3.9]), ONE = box([-6.3, -4.4, 2.1, 3.3]), TRI = box([-3.1, -1.9, 2.1, 3.3]), DRAG = box([-2.7, -4.3, 2.7, 2.2]);
const RECT = box([-2.2, -1.8, 2.6, 2.0]), THIRD = box([-2.8, -1.2, 1.0, 3.2]), CONFESS = box([-4.2, -1.2, 2.2, 3.2]), YT = box([-5.1, -2.1, 5.1, 8.1]), TEASE = box([-2.7, -2.7, 3.7, 2.7]);
const FIGURE = {
  stonehenge: PLAN, concyclic: PLAN, 'how-many': PLAN, 'stonehenge-back': PLAN, 'one-stone': ONE,
  'right-guess': DRAG, 'drag-shape': DRAG, 'right-need': RECT, 'right-why': RECT, 'right-rect': RECT, 'right-angles': RECT, 'right-equal': RECT,
  'right-circle': RECT, 'third-why': THIRD, confess: CONFESS,
  'your-turn': YT, 'your-turn-why': YT, 'your-turn-done': YT, teaser: TEASE,
};
// the readout rows, as text shown ({ PA: '2.55', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));

export default {
  figure: (id) => (id === 'quote' || id === 'takeaway' ? null : FIGURE[id] || TRI),
  act: {
    'how-many': opt('three', 'two'),
    'two-stones': {
      right: async (h) => {
        // two spots on l1, 1.5 apart: the first is the circumcenter itself, the second below it (P stays at y ≤ 1.4)
        await h.drag([-1.6, 1.0], [-0.5, 0.7]);
        await h.page.waitForTimeout(300);
        const r = await rows(h);
        if (r.PA !== r.PB) h.problem(`two-stones: PA ${r.PA} and PB ${r.PB} differ on l1`);
        if (!/spots: 1 of 2/.test(await h.screenText())) h.problem('two-stones: the counter should read 1 of 2');
        if (!(await h.locked())) h.problem('two-stones: Continue open after one spot');
        await h.drag([-0.5, 0.7], [-0.1, -0.75]);
        await h.page.waitForTimeout(300);
      },
    },
    'prove-idea': opt('sas', 'radii'),
    'third-guess': opt('through', 'near'),
    'right-guess': opt('mid', 'inside'),
    'right-need': opt('rect', 'rhombus'),
    'drag-shape': {
      right: async (h) => {
        const kind = async () => (await rows(h)).kind;
        await h.drag([0.8, 2.0], [1.2, 0.69]);
        await h.page.waitForTimeout(400);
        if ((await kind()) !== 'right') h.problem(`drag-shape: near a right angle the kind reads ${await kind()}`);
        if ((await rows(h)).C !== '90°') h.problem(`drag-shape: the right angle should snap to 90°, reads ${(await rows(h)).C}`);
        if (!(await h.locked())) h.problem('drag-shape: Continue open after two shapes');
        await h.drag([1.2, 0.69], [-3.4, 1.2]);
        await h.page.waitForTimeout(400);
        if ((await kind()) !== 'obtuse') h.problem(`drag-shape: at (−3.4, 1.2) the kind reads ${await kind()}`);
      },
    },
    'build-idea': opt('pb', 'ab'),
    'your-turn': opt('five', 'rt73'),
  },
};
