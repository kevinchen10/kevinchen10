// What a learner does in "Points, Lines, and Planes", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const pick = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const PAIRS = [['q1', 'q2'], ['q1', 'q3'], ['q1', 'q4'], ['q1', 'q5'], ['q2', 'q3'], ['q2', 'q4'], ['q2', 'q5'], ['q3', 'q4'], ['q3', 'q5'], ['q4', 'q5']];
const pause = (h, ms = 700) => h.page.waitForTimeout(ms);
const joinCount = async (h) => { const t = await h.screenText(); const m = t.match(/lines (\d+)/); return m ? +m[1] : -1; };
// the true-or-false sort: drag each dealt card onto its bin, one after another
const sort = (bins) => async (h) => {
  for (let k = 0; k < bins.length; k++) {
    await h.dragSel(`[data-card="c${k + 1}"]`, `[data-bin="${bins[k]}"]`);
    await h.page.waitForTimeout(450);
  }
};

export default {
  // the figure is drawn in world units and the camera keeps it clear of the caption, so there is no extra box to protect
  figure: null,
  act: {
    posts: pick('two', 'one'),
    'odd-post': { right: (h) => h.tapWorld([1.5, 0.15]), wrong: (h) => h.tapWorld([6, 2]) },
    tripod: pick('wobble', 'steady'),
    'true-false': { right: sort(['true', 'false', 'true', 'false']), wrong: sort(['true', 'true', 'true', 'true']) },
    'five-lines': {
      right: async (h) => {
        if (!/lines 0/.test(await h.screenText())) h.problem('"lines 0" not on screen');
        for (let k = 0; k < PAIRS.length; k++) {
          const [a, b] = PAIRS[k];
          await h.clickSel(`[data-pt="${a}"]`);
          await h.clickSel(`[data-pt="${b}"]`);
          await pause(h, 650);
          if ((await joinCount(h)) !== k + 1) h.problem(`after ${k + 1} pair(s) the counter should read "lines ${k + 1}"`);
          if (k === 8) {
            // joining a pair again does not count, and Continue is still locked after nine
            await h.clickSel('[data-pt="q1"]'); await h.clickSel('[data-pt="q2"]');
            await pause(h, 700);
            if ((await joinCount(h)) !== 9) h.problem('a repeated pair changed the count');
          }
          const isLast = k === PAIRS.length - 1;
          if ((await h.locked()) !== !isLast) h.problem(`after ${k + 1} lines Continue should be ${isLast ? 'open' : 'locked'}`);
          if (k === 0) await h.check('first line');
        }
        const said = await h.page.evaluate(() => document.getElementById('caption').textContent + ' ' + document.getElementById('direction').textContent);
        if (!/continue|arrow/i.test(said)) h.problem('nothing says you can continue');
        await h.check('ten lines');
        await h.shot('ten');
      },
    },
    six: { right: (h) => h.tapWorld([0, -6.6]), wrong: (h) => h.tapWorld([-1.5, -6.6]) },
    'your-turn': pick('n45', 'n90'),
  },
};
