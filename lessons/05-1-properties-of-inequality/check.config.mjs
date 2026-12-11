// What a learner does in "Properties of Inequality", for lessons/shared/check.mjs: the taps and drags on each guess and
// explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// turn ray PB (its tip at 60° on a circle of radius 4 around P at the origin, world units), checking the measures above,
// the counter and the lock after each drag
const at = (deg) => [4 * Math.cos(deg * Math.PI / 180), 4 * Math.sin(deg * Math.PI / 180)];
const sweep = (steps) => async (h) => {
  for (const [from, to, n] of steps) {
    await h.drag(at(from), at(to));
    await h.page.waitForTimeout(500);
    const t = (await h.screenText()).replace(/\s/g, '');
    const m = t.match(/(\d+)[°∘]=(\d+)[°∘]\+(\d+)[°∘]/);
    if (!m || +m[1] !== 115 || +m[2] + +m[3] !== 115) h.problem(`sweep: the measures should read 115° = p° + q°: ${m && m[0]}`);
    const c = t.match(/placestried:(\d)of2/)?.[1];
    if (c !== n) h.problem(`sweep: the counter should read ${n}, it reads ${c}`);
    if (n !== '2' && !(await h.locked())) h.problem('sweep: Continue opened too early');
    if (n === '2' && (await h.locked())) h.problem('sweep: Continue still locked after both places');
  }
};

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    // the customers' hit boxes carry data-cust: k4 is the little man, k5 his taller neighbor on the right (c)
    'out-of-place': { right: (h) => h.clickSel('[data-cust="k4"]'), wrong: (h) => h.clickSel('[data-cust="k5"]') },
    'two-taller': pick('cant', 'gt'),
    chain: pick('gt', 'cant'),
    add: pick('ac', 'same'),
    'times-two': pick('gt', 'lt'),
    'which-part': pick('bpc', 'apb'),
    // right: close to PA, then close to PC; wrong: a turn that stays in the middle first (the count does not rise)
    sweep: {
      right: sweep([[60, 20, '1'], [20, 115, '2']]),
      wrong: sweep([[60, 80, '0'], [80, 115, '1'], [115, 20, '2']]),
    },
    'your-turn': pick('neg', 'both'),
  },
};
