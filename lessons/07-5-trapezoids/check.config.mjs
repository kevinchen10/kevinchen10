// What a learner does in "Trapezoids", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const picks = (ids) => async (h) => { for (const id of ids) { await h.clickSel(`[data-pick="${id}"]`); await h.page.waitForTimeout(250); } };
// the readout rows, as numbers shown ({ A: '66°', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop().replace(/∘/g, '°')]; })));

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'hook-guess': opt('b', 'a'),
    'okay-guess': { right: picks(['KA', 'YO']), wrong: picks(['OK', 'AY']) },
    'base-guess': opt('eq', 'dep'),
    // drag D up and in: Continue opens after 1.0 of travel; both pairs of base angles stay equal
    'base-drag': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('base-drag: Continue open before D moved');
        await h.drag([-1.8, 1.6], [-0.8, 2.2]);
        await h.page.waitForTimeout(500);
        if (!/D moved: 1\.0 of 1\.0/.test(await h.screenText())) h.problem('base-drag: the counter should read 1.0 of 1.0');
        if (await h.locked()) h.problem('base-drag: Continue still locked after D moved');
        const r = await rows(h);
        if (r.A !== r.B || r.D !== r.C) h.problem(`base-drag: A ${r.A}, B ${r.B}, D ${r.D}, C ${r.C}`);
        if (r.A === '66°') h.problem('base-drag: the angles did not change');
      },
    },
    'diag-guess': opt('eq', 'dep'),
    'bisect-guess': opt('no', 'some'),
    'family-guess': { right: (h) => h.clickSel('[data-region-anchor="quad"]'), wrong: (h) => h.clickSel('[data-region-anchor="para"]') },
    'nice-guess': opt('ni-ce', 'both'),
    'your-turn': opt('x18', 'x25'),
  },
};
