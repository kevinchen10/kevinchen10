// What a learner does in "Quadrilaterals That Are Parallelograms", for lessons/shared/check.mjs: the taps and drags on each
// guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const readText = (h) => h.screenText();
// the readout rows, as numbers shown ({ AB: '5.0', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop()]; })));

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'sides-guess': opt('yes', 'cant'),
    // bend the frame at D: Continue opens once corner A has turned 20°; the opposite sides keep their lengths
    'sides-flex': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('sides-flex: Continue open before the frame was bent');
        await h.drag([-1.6, 1.8], [-3.0, 2.4]);
        await h.page.waitForTimeout(500);
        const t = await readText(h);
        const got = Number(t.match(/corner A turned: (\d+)° of 20°/)?.[1]);
        if (!(got >= 20)) h.problem(`sides-flex: the counter should read 20° of 20°, it reads ${got}`);
        if (await h.locked()) h.problem('sides-flex: Continue still locked after the frame turned 20°');
        const r = await rows(h);
        if (r.AB !== r.DC || r.AD !== r.BC) h.problem(`sides-flex: AB ${r.AB}, DC ${r.DC}, AD ${r.AD}, BC ${r.BC}`);
      },
    },
    'pe-guess': opt('yes', 'no'),
    'angles-guess': opt('yes', 'cant'),
    'diag-guess': opt('yes', 'eq'),
    // move corner A, then corner B: Continue stays locked after one and opens after two; the halves stay equal
    'diag-explore': {
      right: async (h) => {
        const steps = [[[-3, -1.6], [-3.6, -0.6], '1'], [[2, -1.6], [2.8, -1.0], '2']];
        for (const [from, to, n] of steps) {
          await h.drag(from, to);
          await h.page.waitForTimeout(500);
          const got = (await readText(h)).match(/dots moved: (\d) of 2/)?.[1];
          if (got !== n) h.problem(`diag-explore: the counter should read ${n}, it reads ${got}`);
          if (n === '1' && !(await h.locked())) h.problem('diag-explore: Continue opened after one dot');
          if (n === '2' && (await h.locked())) h.problem('diag-explore: Continue still locked after two dots');
        }
        const r = await rows(h);
        if (r.AE !== r.EC || r.DE !== r.EB) h.problem(`diag-explore: AE ${r.AE}, EC ${r.EC}, DE ${r.DE}, EB ${r.EB}`);
      },
    },
    'tf-sort': {
      right: async (h) => {
        for (const [c, b] of [['c1', 'true'], ['c2', 'false'], ['c3', 'true'], ['c4', 'false']]) { await h.dragSel(`[data-card="${c}"]`, `[data-bin="${b}"]`); await h.page.waitForTimeout(400); }
      },
      wrong: async (h) => {
        for (const c of ['c1', 'c2', 'c3', 'c4']) { await h.dragSel(`[data-card="${c}"]`, '[data-bin="true"]'); await h.page.waitForTimeout(400); }
      },
    },
    'your-turn': opt('eq', 'other'),
    'resolve-guess': opt('pe', 'sides'),
  },
};
