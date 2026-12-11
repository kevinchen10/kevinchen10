// What a learner does in "Polygons", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const PAIRS = [['a', 'c'], ['a', 'd'], ['a', 'e'], ['b', 'd'], ['b', 'e'], ['b', 'f'], ['c', 'e'], ['c', 'f'], ['d', 'f']];
const isNarrow = (h) => h.page.evaluate(() => window.scene.size.w < 700);
// drag K out of the dent: K sits at (0.4, -0.3) in the quadrilateral's own coordinates, shifted right (laptop) or down (phone)
const dkAt = async (h, p) => { const b = (await isNarrow(h)) ? [0, -6.2] : [6, 0]; return [p[0] + b[0], p[1] + b[1]]; };
const dragK = {
  right: async (h) => {
    if ((await h.locked()) !== true) h.problem('Continue should be locked before K is dragged');
    if (!/concave: 2 side lines cut through/.test(await h.screenText())) h.problem('"concave: 2 side lines cut through" is not on screen');
    await h.drag(await dkAt(h, [0.4, -0.3]), await dkAt(h, [-3.5, 2.5]));
    await h.page.waitForTimeout(300);
    if (!/convex: no side line cuts through/.test(await h.screenText())) h.problem('out of the dent, the top line does not read convex');
    if ((await h.locked()) !== false) h.problem('Continue still locked after K left the dent');
  },
};
// slide n from 6 to three new values; the white dot sits on the scale at x = n - 7.5
const anyN = {
  right: async (h) => {
    const y = (await isNarrow(h)) ? -5.7 : -5;
    if (!/values of n tried: 0 of 3/.test(await h.screenText())) h.problem('"values of n tried: 0 of 3" is not on screen');
    const MOVES = [[6, 8], [8, 10], [10, 4]];
    for (let k = 0; k < MOVES.length; k++) {
      await h.drag([MOVES[k][0] - 7.5, y], [MOVES[k][1] - 7.5, y]);
      await h.page.waitForTimeout(250);
      const t = (await h.screenText()).replace(/\s+/g, '');
      if (!t.includes(`valuesofntried:${k + 1}of3`)) h.problem(`after drag ${k + 1} the counter does not read ${k + 1} of 3`);
      if (k < 2 && (await h.locked()) !== true) h.problem(`Continue opened after only ${k + 1} values of n`);
    }
    const t = (await h.screenText()).replace(/\s+/g, '');
    if (!t.includes('n=4:1diagonal,2triangles')) h.problem('at n = 4 the count does not read 1 diagonal, 2 triangles');
    if ((await h.locked()) !== false) h.problem('Continue still locked after three values of n');
  },
};
const joined = async (h) => { const m = (await h.screenText()).match(/diagonals (\d+)/); return m ? +m[1] : -1; };

export default {
  figure: null, // the camera insets already keep the picture clear of the captions; the screenshots are checked by eye
  act: {
    'rabbit-or-duck': pick('rabbit', 'duck'), // both are right
    sides: { right: async (h) => h.tapWorld([6.5, (await isNarrow(h)) ? -7.6 : -7]), wrong: async (h) => h.tapWorld([0, (await isNarrow(h)) ? -7.6 : -7]) },
    'four-points': pick('q3', 'q1'),
    diagonals: {
      right: async (h) => {
        if ((await joined(h)) !== 0) h.problem('"diagonals 0" is not on screen');
        // two neighbors are a side: refused, the counter stays at 0 and Continue stays locked
        await h.clickSel('[data-pt="a"]'); await h.clickSel('[data-pt="b"]');
        await h.page.waitForTimeout(700);
        if ((await joined(h)) !== 0) h.problem('a side counted as a diagonal');
        if (!(await h.locked())) h.problem('Continue opened after a refused pair');
        for (let k = 0; k < PAIRS.length; k++) {
          await h.clickSel(`[data-pt="${PAIRS[k][0]}"]`); await h.clickSel(`[data-pt="${PAIRS[k][1]}"]`);
          await h.page.waitForTimeout(650);
          if ((await joined(h)) !== k + 1) h.problem(`after ${k + 1} pair(s) the counter should read "diagonals ${k + 1}"`);
          const last = k === PAIRS.length - 1;
          if ((await h.locked()) !== !last) h.problem(`after ${k + 1} diagonals Continue should be ${last ? 'open' : 'locked'}`);
          if (k === 0) await h.check('first diagonal');
        }
        const said = await h.page.evaluate(() => document.getElementById('caption').textContent + ' ' + document.getElementById('direction').textContent);
        if (!/continue|arrow/i.test(said)) h.problem('nothing says you can continue');
        await h.shot('nine');
      },
    },
    // side by side on a laptop, one above the other on a phone
    convex: {
      right: async (h) => h.tapWorld((await isNarrow(h)) ? [2, -7.2] : [8, -1]),
      wrong: async (h) => h.tapWorld((await isNarrow(h)) ? [0, 6.8] : [-6, 0]),
    },
    'drag-k': dragK,
    'any-n': anyN,
    'one-vertex': { right: async (h) => h.tapWorld([0, (await isNarrow(h)) ? -5.7 : -5]), wrong: async (h) => h.tapWorld([2, (await isNarrow(h)) ? -5.7 : -5]) },
    'your-turn': pick('n3', 'n1'),
  },
};
