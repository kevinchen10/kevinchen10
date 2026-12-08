// What a learner does in "Parallelograms", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// drag corner B, then corner D; Continue stays locked after one corner and opens after two; the paired readings stay equal
const reshape = (beat, pairs) => async (h) => {
  const steps = [[[2, -1.6], [2.6, -2.2], '1'], [[-1.6, 1.8], [-2.4, 1.4], '2']];
  for (const [from, to, n] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    const t = await h.screenText();
    const got = t.match(/corners moved: (\d) of 2/)?.[1];
    if (got !== n) h.problem(`${beat}: the counter should read ${n}, it reads ${got}`);
    if (n === '1' && !(await h.locked())) h.problem(`${beat}: Continue opened after one corner`);
    if (n === '2' && (await h.locked())) h.problem(`${beat}: Continue still locked after two corners`);
  }
  const rows = await h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop()]; })));
  for (const [a, b] of pairs) if (!rows[a] || rows[a] !== rows[b]) h.problem(`${beat}: ${a} reads ${rows[a]} but ${b} reads ${rows[b]}`);
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'octo-guess': opt('b', 'c'),
    'sides-guess': opt('always', 'some'),
    'sides-drag': { right: reshape('sides-drag', [['AB', 'DC'], ['AD', 'BC']]) },
    'consec-guess': opt('d180', 'd360'),
    'opp-guess': opt('eq', 'sum'),
    'diag-guess': opt('eq', 'dep'),
    'diag-drag': { right: reshape('diag-drag', [['AE', 'EC'], ['DE', 'EB']]) },
    'stag-guess': opt('ge-et', 'ge-sa'),
    'your-turn': opt('x35', 'x20'),
  },
};
