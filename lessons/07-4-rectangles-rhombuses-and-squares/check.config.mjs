// What a learner does in "Rectangles, Rhombuses, and Squares", for lessons/shared/check.mjs: the taps and drags on each
// guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const readText = (h) => h.screenText();
// the readout rows, as numbers shown ({ AC: '7.0', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop().replace(/∘/g, '°')]; })));
const sort = (pairs) => async (h) => {
  for (const [c, b] of pairs) { await h.dragSel(`[data-card="${c}"]`, `[data-bin="${b}"]`); await h.page.waitForTimeout(400); }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'hook-sort': {
      right: sort([['quad', 'fits'], ['para', 'fits'], ['rhom', 'fits'], ['rect', 'fits'], ['trap', 'not']]),
      wrong: sort([['quad', 'fits'], ['para', 'not'], ['rhom', 'fits'], ['rect', 'not'], ['trap', 'not']]),
    },
    'rect-para-guess': opt('yes', 'some'),
    'rect-diag-guess': opt('eq', 'dep'),
    // move B, then D: Continue stays locked after one and opens after two; the diagonals stay equal
    'rect-diag-drag': {
      right: async (h) => {
        const steps = [[[3, -1.8], [1.6, -1.8], '1'], [[-3, 1.8], [-3, 2.6], '2']];
        for (const [from, to, n] of steps) {
          await h.drag(from, to);
          await h.page.waitForTimeout(500);
          const got = (await readText(h)).match(/dots moved: (\d) of 2/)?.[1];
          if (got !== n) h.problem(`rect-diag-drag: the counter should read ${n}, it reads ${got}`);
          if (n === '1' && !(await h.locked())) h.problem('rect-diag-drag: Continue opened after one dot');
          if (n === '2' && (await h.locked())) h.problem('rect-diag-drag: Continue still locked after two dots');
        }
        const r = await rows(h);
        if (r.AC !== r.DB) h.problem(`rect-diag-drag: AC ${r.AC}, DB ${r.DB}`);
      },
    },
    'rhom-para-guess': opt('sides', 'angles'),
    'rhom-diag-guess': opt('d90', 'dep'),
    // swing D about A: Continue opens once angle A has turned 20°; the diagonals stay perpendicular
    'rhom-diag-drag': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('rhom-diag-drag: Continue open before the rhombus moved');
        await h.drag([-0.592, 1.467], [-2.2, 2.6]);
        await h.page.waitForTimeout(500);
        const got = Number((await readText(h)).match(/turned: (\d+)° of 20°/)?.[1]);
        if (!(got >= 20)) h.problem(`rhom-diag-drag: the counter should read 20° of 20°, it reads ${got}`);
        if (await h.locked()) h.problem('rhom-diag-drag: Continue still locked after the rhombus turned 20°');
        const r = await rows(h);
        if (r.AEB !== '90°') h.problem(`rhom-diag-drag: angle AEB reads ${r.AEB}`);
      },
    },
    'square-guess': { right: (h) => h.clickSel('[data-region-anchor="square"]'), wrong: (h) => h.clickSel('[data-region-anchor="rect"]') },
    'kite-guess': opt('no', 'yes'),
    // slide A toward E: Continue opens once EA and EC differ by 0.5; the diagonals stay perpendicular
    'kite-explore': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('kite-explore: Continue open before a dot moved');
        await h.drag([-3, 0], [-1.6, 0]);
        await h.page.waitForTimeout(500);
        if (!/differ by 0\.5 of 0\.5/.test(await readText(h))) h.problem('kite-explore: the counter should read 0.5 of 0.5');
        if (await h.locked()) h.problem('kite-explore: Continue still locked after EA and EC differ');
        const r = await rows(h);
        if (r.AEB !== '90°') h.problem(`kite-explore: angle AEB reads ${r.AEB}`);
        if (r.EA === r.EC) h.problem(`kite-explore: EA ${r.EA} still equals EC ${r.EC}`);
      },
    },
    'your-turn': opt('p50', 'cant'),
  },
};
