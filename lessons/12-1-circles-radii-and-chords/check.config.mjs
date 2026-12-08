// What a learner does in "Circles, Radii, and Chords", for lessons/shared/check.mjs: the taps and drags on each guess
// and explore beat. Handles are dragged in world coordinates from where they sit (circle O: center (0, 0), radius 3).
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
const P3 = (deg) => [3 * Math.cos(deg * RAD), 3 * Math.sin(deg * RAD)];
// the readout rows, as text shown ({ OP: '3.00', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop()]; })));
// drag a handle around the circle through a list of angles, checking Continue stays locked until the last release
async function walk(h, id, degs, check) {
  for (let i = 1; i < degs.length; i++) {
    if (!(await h.locked())) h.problem(`${id}: Continue open after ${i - 1} of ${degs.length - 1} drags`);
    await h.drag(P3(degs[i - 1]), P3(degs[i]));
    await h.page.waitForTimeout(300);
    if (check) await check(await rows(h), degs[i]);
  }
}
const ANT_BOX = [[-4, -3.8], [4, 3.8]], BOX = [[-4.2, -3.8], [4.2, 3.8]], YT = [[-4, -3.8], [4, 3.8]];
const FIGURE = {
  ants: ANT_BOX, 'ants-hours': ANT_BOX, 'ring-guess': ANT_BOX, concentric: ANT_BOX, 'concentric-card': ANT_BOX, ripples: ANT_BOX, 'ants-return': ANT_BOX,
  'your-turn': YT, 'your-turn-why': YT, 'your-turn-double': YT,
};

export default {
  figure: (id) => (id === 'quote' || id === 'takeaway' || id === 'teaser' ? null : FIGURE[id] || BOX),
  act: {
    'ring-guess': opt('center', 'length'),
    'drag-p': {
      right: async (h) => {
        // the third spot finishes the explore and the lesson moves on, so the readout is read after the first two
        await walk(h, 'drag-p', [40, 160, 250], (r) => { if (r.OP !== '3.00') h.problem(`drag-p: OP reads ${r.OP}`); });
        if (!/spots: 2 of 3/.test(await h.screenText())) h.problem('drag-p: the counter should read 2 of 3');
        await h.drag(P3(250), P3(320));
      },
    },
    'through-center': {
      right: async (h) => {
        await h.drag(P3(100), P3(60));
        await h.page.waitForTimeout(300);
        if (!(await h.locked())) h.problem('through-center: Continue open before AB passes through O');
        await h.drag(P3(60), P3(20));
        await h.page.waitForTimeout(400);
        const r = await rows(h);
        if (r.AB !== '6.00') h.problem(`through-center: AB reads ${r.AB} at 20°`);
      },
    },
    'perp-guess': opt('always', 'sometimes'),
    'drag-chord': {
      right: (h) => walk(h, 'drag-chord', [150, 200, 250, 110], (r, d) => { if (r.AC !== r.CB) h.problem(`drag-chord: AC ${r.AC}, CB ${r.CB} at ${d}°`); }),
    },
    'equi-guess': opt('bis', 'par'),
    'bisector-drag': {
      right: (h) => walk(h, 'bisector-drag', [280, 330, 240, 300], (r, d) => { if (r.dist !== '0.00') h.problem(`bisector-drag: distance reads ${r.dist} at ${d}°`); }),
    },
    'your-turn': opt('b8', 'b4'),
  },
};
