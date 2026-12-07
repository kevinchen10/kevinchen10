// What a learner does in "Quadrilaterals", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-pick="${right}"]`), wrong: (h) => h.clickSel(`[data-pick="${wrong}"]`) });
// drag corner A, then corner C; Continue stays locked after one corner and opens after two; the sum row reads 360°
const reshape = async (h) => {
  const steps = [[[-3.6, -2.2], [-4.2, -1.0], '1'], [[2.2, 2.6], [3.0, 3.0], '2']];
  for (const [from, to, n] of steps) {
    await h.drag(from, to);
    await h.page.waitForTimeout(500);
    const t = await h.screenText();
    const got = t.match(/corners moved: (\d) of 2/)?.[1];
    if (got !== n) h.problem(`sum-explore: the counter should read ${n}, it reads ${got}`);
    if (n === '1' && !(await h.locked())) h.problem('sum-explore: Continue opened after one corner');
    if (n === '2' && (await h.locked())) h.problem('sum-explore: Continue still locked after two corners');
  }
  const sum = await h.page.evaluate(() => { const r = document.querySelector('tr[data-row="sum"]'); return r ? r.textContent.replace(/\s/g, '') : ''; });
  if (!/360/.test(sum)) h.problem(`sum-explore: the sum row reads ${sum}`);
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'opp-side': pick('DA', 'AB'),
    'opp-angle': pick('D', 'C'),
    'name-it': opt('trap', 'para'),
    'sum-guess': opt('d360', 'dep'),
    'sum-explore': { right: reshape },
    'rect-guess': opt('d90', 'dep'),
    'your-turn': opt('rect', 'square'),
    'pane-guess': opt('trap', 'rect'),
  },
};
