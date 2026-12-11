// What a learner does in "Central Angles and Arcs", for lessons/shared/check.mjs: the taps and drags on each guess and
// explore beat. Handles are dragged in world coordinates from where they sit (circle O: center (0, 0), radius 3; the
// rainbow's center rides the line x = 0 from the horizon down to 3.2 below it).
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
const P3 = (deg) => [3 * Math.cos(deg * RAD), 3 * Math.sin(deg * RAD)];
// the readout rows, as text shown ({ ab: '90°', ... }); KaTeX draws the degree sign as ∘
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
// drag a handle through a list of spots, checking Continue stays locked until the last release
async function walk(h, id, spots, check) {
  for (let i = 1; i < spots.length; i++) {
    if (!(await h.locked())) h.problem(`${id}: Continue open after ${i - 1} of ${spots.length - 1} drags`);
    await h.drag(spots[i - 1], spots[i]);
    await h.page.waitForTimeout(300);
    if (check && i < spots.length - 1) await check(await rows(h), i);
  }
}
const BOW = [[-6, -4.2], [6, 4.2]], LOW = [[-6, -7.6], [6, 4.4]], CIRC = [[-4.2, -3.8], [4.2, 3.8]];
const YT = [[-3.6, -3.4], [3.6, 3.6]], TEASE = [[-4.8, -4.8], [4.8, 3.6]];
const FIGURE = {
  rainbow: BOW, semicircle: BOW, 'sun-up': BOW, 'rainbow-guess': BOW, 'rainbow-resolve': LOW, 'rainbow-drag': LOW,
  'your-turn': YT, 'your-turn-why': YT, 'your-turn-length': YT, teaser: TEASE,
};

export default {
  figure: (id) => (id === 'quote' || id === 'takeaway' ? null : FIGURE[id] || CIRC),
  act: {
    'rainbow-guess': opt('less', 'more'),
    'major-guess': opt('m240', 'm120'),
    'drag-arc': {
      right: async (h) => {
        // B starts at 150°: 90° (arcs 60° and 300°), 180° (150° and 210°), then 60° (30°) finishes the explore
        await walk(h, 'drag-arc', [P3(150), P3(90), P3(180), P3(60)], (r, i) => {
          const want = [null, ['60°', '300°'], ['150°', '210°']][i];
          if (r.ab !== want[0] || r.acb !== want[1] || r.tot !== '360°') h.problem(`drag-arc: reads ${r.ab}, ${r.acb}, ${r.tot} after drag ${i}`);
        });
      },
    },
    'drag-c': {
      right: async (h) => {
        // C starts at 70°: 110° (arcs 80° and 40°), 45° (15° and 105°), then 130° finishes the explore
        await walk(h, 'drag-c', [P3(70), P3(110), P3(45), P3(130)], (r, i) => {
          const want = [null, ['80°', '40°'], ['15°', '105°']][i];
          if (r.ac !== want[0] || r.cb !== want[1] || r.sum !== '120°') h.problem(`drag-c: reads ${r.ac}, ${r.cb}, ${r.sum} after drag ${i}`);
        });
      },
    },
    'chords-guess': opt('same', 'diff'),
    'arcs-guess': opt('sas', 'sss'),
    'your-turn': opt('equal', 're'),
    'rainbow-drag': {
      right: async (h) => {
        // the center starts 1.8 below: 0.9 below (visible 2 arccos(0.25) = 151°), 2.7 below (83°), then 0.4 below finishes
        await walk(h, 'rainbow-drag', [[0, -1.8], [0, -0.9], [0, -2.7], [0, -0.4]], (r, i) => {
          const want = [null, ['151°', '209°'], ['83°', '277°']][i];
          if (r.vis !== want[0] || r.hid !== want[1] || r.tot !== '360°') h.problem(`rainbow-drag: reads ${r.vis}, ${r.hid}, ${r.tot} after drag ${i}`);
        });
      },
    },
  },
};
