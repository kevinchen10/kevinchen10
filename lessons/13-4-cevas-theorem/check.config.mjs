// What a learner does in "Ceva's Theorem", for lessons/shared/check.mjs: the taps and drags on each guess and explore
// beat, and the world box of each figure that the captions must not cover. Handles are dragged in world coordinates
// from where they sit.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const box = (b) => [[b[0], b[1]], [b[2], b[3]]];
const MAIN = box([-3.0, -2.5, 2.9, 4.3]), NWR = box([-3.8, -2.4, 3.9, 3.4]), YT = box([-3.5, -2.5, 3.5, 3.4]), TEASE = box([-2.9, -2.4, 2.9, 2.6]);
const FIGURE = { 'which-cevian': NWR, 'your-turn': YT, 'your-turn-why': YT, teaser: TEASE };
// the readout rows, as text shown ({ r1: '2.00', prod: '1.50', meets: '0of2', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop()]; })));
const wait = (h) => h.page.waitForTimeout(400);

export default {
  figure: (id) => (['quote', 'euclid-known', 'takeaway'].includes(id) ? null : FIGURE[id] || MAIN),
  act: {
    'which-cevian': opt('nywk', 'all'),
    'hook-q': opt('yes', 'cant'),
    'ratio-explore': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('ratio-explore: Continue open before any drag');
        let r = await rows(h);
        if (r.prod !== '1.50') h.problem(`ratio-explore: the missing set's product should read 1.50, reads ${r.prod}`);
        await h.drag([0, -2], [-0.45, -2]);
        await wait(h);
        r = await rows(h);
        if (r.prod !== '1.00' || r.r2 !== '0.67') h.problem(`ratio-explore: Y should click onto BY/YC = 0.67, product 1.00 (r2 ${r.r2}, product ${r.prod})`);
        if (r.meets !== '1of2') h.problem(`ratio-explore: one meeting should count, reads ${r.meets}`);
        if (!(await h.locked())) h.problem('ratio-explore: Continue open after one meeting');
        await h.drag([0.871, 0.519], [1.233, -0.04]);
        await wait(h);
        r = await rows(h);
        if (r.prod !== '0.67') h.problem(`ratio-explore: with CZ = 7/3 the product should read 0.67, reads ${r.prod}`);
        await h.drag([-0.5, -2], [-0.05, -2]);
        await wait(h);
        r = await rows(h);
        if (r.prod !== '1.00' || r.meets !== '2of2') h.problem(`ratio-explore: the second meeting should read 1.00 and count (product ${r.prod}, ${r.meets})`);
      },
    },
    'proof-idea': opt('sim', 'cong'),
    'your-turn': opt('n6', 'n5'),
  },
};
