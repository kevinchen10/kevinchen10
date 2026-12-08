// What a learner does in "The Midsegment Theorem", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// the readout rows, as numbers shown ({ MN: '3.6', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split('=').pop()]; })));

export default {
  figure: null, // the camera insets already keep each picture clear of the captions; the screenshots are checked by eye
  act: {
    'hook-guess': opt('half', 'dep'),
    'how-many': opt('n3', 'n1'),
    'mid-guess': opt('half', 'none'),
    // move P, then R: Continue opens after two corners moved; QR ÷ MN stays 2
    'mid-drag': {
      right: async (h) => {
        if (!(await h.locked())) h.problem('mid-drag: Continue open before a corner moved');
        await h.drag([-1.2, 3.2], [1.0, 3.0]);
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('mid-drag: Continue open after one corner');
        await h.drag([3.6, -1.8], [2.8, -2.4]);
        await h.page.waitForTimeout(500);
        if (!/corners moved: 2 of 2/.test(await h.screenText())) h.problem('mid-drag: the counter should read 2 of 2');
        if (await h.locked()) h.problem('mid-drag: Continue still locked after two corners');
        const r = await rows(h);
        if (r.ratio !== '2.00') h.problem(`mid-drag: QR ÷ MN reads ${r.ratio}`);
        if (r.MN === '3.6') h.problem('mid-drag: MN did not change');
      },
    },
    'tua-guess': opt('para', 'trap'),
    'your-turn': opt('m6', 'p45'),
    'varignon-guess': opt('para', 'dep'),
    'varignon-drag': {
      right: async (h) => {
        // W, then Y: GHJK goes from sides 3.4 and 2.6 to 3.8 and 2.6, angles 70° to 44°
        await h.drag([-3.2, -2.2], [-3.9, -0.9]);
        await h.page.waitForTimeout(300);
        await h.drag([1.6, 2.6], [3.2, 1.6]);
        await h.page.waitForTimeout(500);
        if (await h.locked()) h.problem('varignon-drag: Continue still locked after two corners');
        const r = await rows(h);
        if (r.GK !== r.HJ || r.GH !== r.JK) h.problem(`varignon-drag: GK ${r.GK}, HJ ${r.HJ}, GH ${r.GH}, JK ${r.JK}`);
        if (r.GK === r.GH) h.problem(`varignon-drag: GHJK should not have four equal sides (${r.GK}, ${r.GH})`);
      },
    },
    // walk back 2 units: A and B stay put, AB stays 2.7
    'resolve-drag': {
      right: async (h) => {
        await h.drag([-4, 0], [-6, 0]);
        await h.page.waitForTimeout(500);
        if (await h.locked()) h.problem('resolve-drag: Continue still locked after walking 2');
        const r = await rows(h);
        if (r.AB !== '2.7') h.problem(`resolve-drag: AB reads ${r.AB}`);
        if (r.dist !== '6.0' && r.dist !== '6') h.problem(`resolve-drag: distance reads ${r.dist}`);
      },
    },
  },
};
