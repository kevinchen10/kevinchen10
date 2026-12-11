// What a learner does in "Incircles", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat,
// and the world box of each figure that the captions must not cover. Handles are dragged in world coordinates from
// where they sit.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const box = (b) => [[b[0], b[1]], [b[2], b[3]]];
const ATOMS = box([-2.8, -2.6, 2.8, 2.6]), TINY = box([-0.4, -0.45, 0.4, 0.35]), ONE = box([-0.95, -0.6, 0.95, 1.0]);
const MAIN = box([-3.2, -1.9, 3.4, 3.1]), DRAG = box([-4.0, -1.9, 4.2, 3.2]), YT = box([-4.3, -2.3, 4.3, 2.7]), PARA = box([-3.3, -1.8, 4.9, 2.6]), TEASE = box([-3.2, -2.0, 3.2, 2.8]);
const FIGURE = {
  atoms: ATOMS, tiny: TINY, 'atom-diagram': ATOMS, 'hook-q': ATOMS, 'inscribed-word': ONE,
  'outside-guess': DRAG, 'drag-inc': DRAG, 'your-turn': YT, 'your-turn-why': YT, 'your-turn-sum': YT,
  rhombus: PARA, 'rhombus-why': PARA, teaser: TEASE,
};
// the readout rows, as text shown ({ QD: '1.61', kind: 'right', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
const wait = (h) => h.page.waitForTimeout(400);

export default {
  figure: (id) => (['quote', 'takeaway'].includes(id) ? null : FIGURE[id] || MAIN),
  act: {
    'hook-q': opt('some', 'any'),
    'equal-explore': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('equal-explore: Continue open before Q is moved');
        await h.drag([1.6, -0.9], [0.30, 0.02]);
        await wait(h);
        const r = await rows(h);
        if (!(r.QD === r.QE && r.QE === r.QF)) h.problem(`equal-explore: the magnet should land Q on P (QD ${r.QD}, QE ${r.QE}, QF ${r.QF})`);
        if (r.QD !== '1.61') h.problem(`equal-explore: at P each distance should read 1.61, reads ${r.QD}`);
      },
    },
    'two-sides-guess': opt('bis', 'pbis'),
    'third-guess': opt('yes', 'this'),
    'outside-guess': opt('never', 'obtuse'),
    'drag-inc': {
      right: async (h) => {
        await h.drag([0.4, 2.8], [0.12, 1.55]);
        await wait(h);
        let r = await rows(h);
        if (r.kind !== 'right' || r.C !== '90°') h.problem(`drag-inc: near a right angle C should snap to 90° (kind ${r.kind}, C ${r.C})`);
        if (!(await h.locked())) h.problem('drag-inc: Continue open after two shapes');
        await h.drag([0.1, 1.5], [0.4, 0.4]);
        await wait(h);
        r = await rows(h);
        if (r.kind !== 'obtuse' || r.C !== '114°') h.problem(`drag-inc: at (0.4, 0.4) the triangle should be obtuse with C 114° (kind ${r.kind}, C ${r.C})`);
      },
    },
    'build-idea': opt('perp', 'corner'),
    'your-turn': opt('n20', 'n10'),
    rhombus: {
      right: async (h) => {
        await h.drag([-2, 1.5], [-0.62, 1.68]);
        await wait(h);
        if ((await rows(h)).meet !== '1point') h.problem(`rhombus: at the rhombus the bisectors should meet at 1 point, read ${(await rows(h)).meet}`);
        if (!(await h.locked())) h.problem('rhombus: Continue open after one shape');
        await h.drag([-0.6, 1.7], [-2.4, 1.2]);
        await wait(h);
        if ((await rows(h)).meet !== '4points') h.problem(`rhombus: away from the rhombus the bisectors should meet at 4 points, read ${(await rows(h)).meet}`);
      },
    },
  },
};
