// What a learner does in "Inscribed Angles", for lessons/shared/check.mjs: the taps and drags on each guess and explore
// beat. Handles are dragged in world coordinates from where they sit (circle O: center (0, 0), radius 3; the theater's
// circle: center (0, 0), radius 3.6).
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
const RAD = Math.PI / 180;
const P = (r) => (deg) => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD)];
const P3 = P(3), P36 = P(3.6);
// the readout rows, as text shown ({ a: '50°', ... }); KaTeX draws the degree sign as ∘
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
// drag a handle through a list of spots, checking Continue stays locked until the last release and the readout after each
async function walk(h, id, spots, want) {
  for (let i = 1; i < spots.length; i++) {
    if (!(await h.locked())) h.problem(`${id}: Continue open after ${i - 1} of ${spots.length - 1} drags`);
    await h.drag(spots[i - 1], spots[i]);
    await h.page.waitForTimeout(300);
    const r = await rows(h);
    for (const [k, v] of Object.entries(want)) if (r[k] !== v) h.problem(`${id}: ${k} reads ${r[k]} after drag ${i}, not ${v}`);
  }
}
const CIRC = [[-4.2, -3.8], [4.2, 3.8]], TH = [[-4.8, -4.9], [4.8, 4.4]];
const FIGURE = {
  theater: TH, 'back-row': TH, farther: TH, 'seat-a': TH, 'seat-guess': TH, 'theater-back': TH, 'theater-drag': TH, 'theater-again': TH,
};

export default {
  // the three small pictures in `cases` sit in a row on a laptop and a column on a phone: no single box fits both
  figure: (id) => (id === 'quote' || id === 'takeaway' || id === 'cases' ? null : FIGURE[id] || CIRC),
  act: {
    'seat-guess': opt('same', 'larger'),
    'half-guess': opt('a50', 'a100'),
    'drag-a': {
      // A starts at 190°: 120°, 250°, then 150° finishes the explore; ∡A stays 50° and arc BC 100°
      right: (h) => walk(h, 'drag-a', [P3(190), P3(120), P3(250), P3(150)], { a: '50°', bc: '100°' }),
    },
    'iso-guess': opt('abo', 'boc'),
    'semicircle-guess': opt('r90', 'r180'),
    'semicircle-drag': {
      // A starts at 190° on the half from 70° to 230°: 100°, 200°, then 170°; ∡A stays 90°
      right: (h) => walk(h, 'semicircle-drag', [P3(190), P3(100), P3(200), P3(170)], { a: '90°', bc: '180°' }),
    },
    'your-turn': opt('d70', 'd140'),
    'theater-drag': {
      // the seat S starts at 320° on the circle of radius 3.6: 200°, 330°, then 170°; the screen angle stays 40°
      right: (h) => walk(h, 'theater-drag', [P36(320), P36(200), P36(330), P36(170)], { s: '40°', lh: '80°' }),
    },
  },
};
