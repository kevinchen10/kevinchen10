// What a learner does in "Chord and Secant Segments", for lessons/shared/check.mjs: the taps and drags on each guess and
// explore beat. Handles are dragged in world coordinates from where they sit: inside, P starts at (1.5, 0.4) in circle O
// (radius 3, center (0, 0)); outside, P starts at (4.6, 0.2).
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// the readout rows, as text shown ({ p1: '6.59', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').split(/[=:]/).pop()]; })));
// drag the handle through a list of spots, checking Continue stays locked until the last release and that the two
// readout rows `same` match after each drag
async function walk(h, id, spots, same) {
  for (let i = 1; i < spots.length; i++) {
    if (!(await h.locked())) h.problem(`${id}: Continue open after ${i - 1} of ${spots.length - 1} drags`);
    await h.drag(spots[i - 1], spots[i]);
    await h.page.waitForTimeout(300);
    if (same) {
      const r = await rows(h);
      if (r[same[0]] !== r[same[1]]) h.problem(`${id}: ${same[0]} reads ${r[same[0]]} but ${same[1]} reads ${r[same[1]]} after drag ${i}`);
    }
  }
}
const EARTH = [[-4.6, -4.4], [4.6, 4.4]], CROSS = [[-4.2, -3.8], [4.2, 3.8]], OUT = [[-3.6, -3.8], [5.8, 3.8]], EX = [[-4.4, -3.2], [3.2, 3.2]], YT = [[-4.8, -3], [3, 3]];
const FIGURE = {
  tunnels: EARTH, 'la-ny': EARTH, ride: EARTH, london: EARTH, crossing: EARTH, 'tunnel-guess': EARTH, 'tunnel-back': EARTH,
  'outside-q': OUT, 'secant-seg': OUT, parts: OUT, 'outside-guess': OUT, 'drag-out': OUT, 'out-idea': OUT, 'out-do': OUT, 'out-prod': OUT, 'ss-card': OUT,
  example: EX, 'example-tmt': EX, 'example-solve': EX,
  'your-turn': YT, 'your-turn-why': YT, 'your-turn-solve': YT,
  teaser: [[-4.2, -4], [4.2, 4]],
};
export const SPOTS = {
  'drag-cross': [[1.5, 0.4], [-1, 1], [0, -1.8], [-1.6, -0.6]],
  'drag-out': [[4.6, 0.2], [3.6, -0.5], [5.1, 0.7], [4, 0.7]],
};

export default {
  figure: (id) => (id === 'quote' || id === 'takeaway' ? null : FIGURE[id] || CROSS),
  act: {
    'tunnel-guess': opt('prod', 'sum'),
    'drag-cross': { right: (h) => walk(h, 'drag-cross', SPOTS['drag-cross'], ['p1', 'p2']) },
    'angle-guess': opt('eq', 'supp'),
    'outside-guess': opt('whole', 'inner'),
    'drag-out': { right: (h) => walk(h, 'drag-out', SPOTS['drag-out'], ['p1', 'p2']) },
    'your-turn': opt('n16', 'n196'),
  },
};
