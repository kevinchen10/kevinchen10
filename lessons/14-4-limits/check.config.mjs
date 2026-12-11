// What a learner does in "Limits", for lessons/shared/check.mjs: the taps and slides on each guess and explore beat, and
// the world box of each figure that the captions must not cover.
import { createRequire } from 'node:module';

const FIG = createRequire(import.meta.url)('./src/figures.js');
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });

// the core of each picture (world units). The row of rectangles is smaller on a phone, so the first guess notes the width.
let narrow = false;
const noteWidth = (fn) => async (h) => { narrow = await h.page.evaluate(() => window.scene.size.w < 700); return fn(h); };
const row = () => { const s = narrow ? FIG.ROW.narrow.s : 1; return [[-6 * s, -3 * s], [6 * s, 3 * s]]; };
const terms = () => (narrow ? [[-3.36, -1.68], [3.36, 3.3]] : [[-6, -3], [6, 3]]);
const TERMLINE = [[0, -0.3], [10, 1.9]], SEQ = [[0, -0.3], [10, 0.6]], GROW = [[0, -0.3], [13, 0.6]];
const CIRCLE = [[-3.2, -3.2], [3.2, 3.2]], WORDS = [[-2.2, -2], [2.2, 1.8]];
const FIGURE = {
  'hard-to-draw': null, approach: TERMLINE, 'never-zero': TERMLINE, 'as-small': TERMLINE, 'limit-def': TERMLINE,
  ones: SEQ, symbols: SEQ, grow: GROW, threes: SEQ, 'your-turn': null, 'your-turn-why': SEQ,
  'back-to-n': CIRCLE, 'n-seq': CIRCLE, 'n-guess': CIRCLE, seven: WORDS, 'pi-q': WORDS, takeaway: null, teaser: CIRCLE,
};
const ROWS = ['mirrors', 'halves', 'hook-q', 'tenth-q', 'hundredth', 'resolve'], TERMS = ['sequence', 'subscripts', 'powers', 'nth'];
const NSTOPS = [60, 180, 540];

export default {
  figure: (id) => (ROWS.includes(id) ? row() : TERMS.includes(id) ? terms() : id in FIGURE ? FIGURE[id] : null),
  act: {
    'hook-q': { right: noteWidth(pick('approach', 'zero').right), wrong: noteWidth(pick('approach', 'zero').wrong) },
    'tenth-q': pick('t512', 't1024'),
    approach: {
      right: async (h) => {
        if (!(await h.locked())) h.problem('approach: Continue is open before the slide');
        await h.clickSel('[data-stop="10"]');
        await h.page.waitForTimeout(400);
        if (!(await h.locked())) h.problem('approach: Continue opened before the 20th term');
        await h.clickSel('[data-stop="20"]');
        await h.page.waitForTimeout(600);
        if (!/20th term reached/.test(await h.screenText())) h.problem('approach: the goal should read “20th term reached”');
        if (await h.locked()) h.problem('approach: Continue still locked at the 20th term');
      },
    },
    'as-small': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('as-small: Continue is open before any target is met');
        await h.clickSel('[data-stop="11"]');
        await h.page.waitForTimeout(1800);
        if (!/targets met: 1 of 2/.test(await h.screenText())) h.problem('as-small: the counter should read 1 of 2 after the 11th term');
        if (!(await h.locked())) h.problem('as-small: Continue opened after one target');
        await h.clickSel('[data-stop="21"]');
        await h.page.waitForTimeout(800);
        if (!/targets met: 2 of 2/.test(await h.screenText())) h.problem('as-small: the counter should read 2 of 2 after the 21st term');
        if (await h.locked()) h.problem('as-small: Continue still locked after both targets');
      },
    },
    ones: pick('l0', 'none'),
    grow: pick('none', 'l30'),
    threes: pick('third', 'l0333'),
    'your-turn': pick('m02', 'none'),
    'n-seq': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('n-seq: Continue is open before the slide');
        for (const [k, v] of NSTOPS.entries()) {
          await h.clickSel(`[data-stop="${v}"]`);
          await h.page.waitForTimeout(500);
          if (!new RegExp(`rows: ${k + 2} of 4`).test(await h.screenText())) h.problem(`n-seq: the counter should read ${k + 2} of 4`);
          if (k < 2 && !(await h.locked())) h.problem(`n-seq: Continue opened after ${k + 1} stops`);
        }
        if (await h.locked()) h.problem('n-seq: Continue still locked after all four rows');
      },
    },
    'n-guess': pick('p314', 'p313'),
    'pi-q': pick('pi', 'rho'),
  },
};
