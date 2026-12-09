// What a learner does in "Tangents", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
// Handles are dragged in world coordinates from where they sit (circle O: center (0, 0), radius 3; A at (0, -3)).
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
const polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
const A = [0, -3];
const T = (deg) => polar(A, 2.4, deg);          // the turning line's handle, deg from -60 to 60
const P3 = (deg) => polar([0, 0], 3, deg);      // the point of contact on circle O
// the readout rows, as text shown ({ ang: '60°', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop()]; })));
// drag a handle through a list of spots, checking Continue stays locked until the last release
async function walk(h, id, spots, check) {
  for (let i = 1; i < spots.length; i++) {
    if (!(await h.locked())) h.problem(`${id}: Continue open after ${i - 1} of ${spots.length - 1} drags`);
    await h.drag(spots[i - 1], spots[i]);
    await h.page.waitForTimeout(300);
    if (check) await check(await rows(h), i);
  }
}
const HOOK = [[-6.6, -3.8], [3.4, 5.4]], MEET = [[-4.6, -3.8], [4.6, 4.8]], TURN = [[-4.6, -5.6], [4.6, 3.8]];
const PROOF = [[-3.6, -4.1], [3.6, 3.95]];
const YT = [[-2.4, -2.6], [4.2, 2.2]], TEASE = [[-4.6, -3], [4.6, 3.4]];
const FIGURE = {
  whirl: HOOK, release: HOOK, paths: HOOK, 'fly-guess': HOOK, 'fly-resolve': HOOK, 'fly-why': HOOK, phrase: HOOK,
  'meet-count': MEET, 'tangent-card': MEET, 'two-words': MEET,
  both: [[-4.2, -3.8], [4.2, 3.4]],
  ...Object.fromEntries(['indirect', 'need-point', 'foot', 'foot-c', 'mirror', 'sas-guess', 'two-points', 'tr-card', 'converse-q', 'converse-suppose', 'iso-guess', 'converse-do', 'converse-card'].map((id) => [id, PROOF])),
  'your-turn': YT, 'your-turn-why': YT, 'your-turn-solve': YT, teaser: TEASE,
};

export default {
  figure: (id) => (id === 'quote' || id === 'takeaway' ? null : FIGURE[id] || TURN),
  act: {
    'fly-guess': opt('ahead', 'out'),
    'angle-guess': opt('a90', 'depends'),
    'turn-line': {
      right: async (h) => {
        // the handle starts at -30°: -20° (110° with OA, 2 points), 45° (45° with OA, 2 points), then 0° (90°, 1 point) finishes the explore
        await walk(h, 'turn-line', [T(-30), T(-20), T(45)], (r, i) => {
          const want = [null, ['110°', '2'], ['45°', '2']][i];
          if (r.ang !== want[0] || r.pts !== want[1]) h.problem(`turn-line: reads ${r.ang}, ${r.pts} after drag ${i}`);
        });
        if (!/angles: 2 of 3/.test(await h.screenText())) h.problem('turn-line: the counter should read 2 of 3');
        await h.drag(T(45), T(0));
      },
    },
    'sas-guess': opt('eq', 'long'),
    'drag-contact': {
      right: async (h) => {
        // the third spot finishes the explore and the lesson moves on, so the readout is read after the first two
        await walk(h, 'drag-contact', [P3(270), P3(330), P3(30)], (r) => { if (r.ang !== '90°') h.problem(`drag-contact: angle reads ${r.ang}`); });
        if (!/spots: 2 of 3/.test(await h.screenText())) h.problem('drag-contact: the counter should read 2 of 3');
        await h.drag(P3(30), P3(200));
      },
    },
    'iso-guess': opt('b90', 'b45'),
    'your-turn': opt('d8', 'd22'),
  },
};
