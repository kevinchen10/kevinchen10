// What a learner does in "Tangent Segments", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
// Handles are dragged in world coordinates from where they sit: P starts at (4.4, 0) outside circle O (radius 2, center
// (0, 0)); N starts at (2.4, 1.68) on the tangent x = 2.4 of circle Y.
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// the readout rows, as text shown ({ pa: '3.92', ... })
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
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
const ECL = [[-7.6, -3.6], [5, 3.6]], ONE = [[-2.8, -3.4], [5.4, 3.4]], C9 = [[-2.8, -3], [4.2, 3.4]], TWO = [[-3, -3], [3.8, 3.2]], YT = [[-3.6, -2.2], [2.4, 2.2]];
const FIGURE = {
  eclipse: ECL, shadow: ECL, partial: ECL, 'tangent-segs': ECL, 'eclipse-guess': ECL, 'eclipse-back': ECL,
  'c9-need': C9, 'c9-idea': C9, 'c9-why': C9, 'c9-do': C9,
  'two-meanings': TWO, 'en-tangent': TWO, 'tan-guess': TWO, 'tan-tmt': TWO, 'tan-drag': TWO,
  'your-turn': YT, 'your-turn-why': YT, 'your-turn-sum': YT, 'your-turn-16': YT,
  teaser: [[-5, -4.2], [5, 4.6]],
};
export const SPOTS = {
  'drag-p': [[4.4, 0], [3.2, 2.4], [-1.8, 2.6], [2.8, -2.6]],
  'c10-drag': [[4.4, 0], [3.6, 2.2], [-2, 1.8], [1.2, -2.4]],
  'tan-drag': [[2.4, 1.68], [2.4, 0.6], [2.4, 2.4], [2.4, 1.2]],
};

export default {
  figure: (id) => (id === 'quote' || id === 'takeaway' ? null : FIGURE[id] || ONE),
  act: {
    'eclipse-guess': opt('always', 'sym'),
    'hl-guess': opt('hl', 'sas'),
    'drag-p': { right: (h) => walk(h, 'drag-p', SPOTS['drag-p'], ['pa', 'pb']) },
    'c10-guess': opt('semi', 'perp'),
    'c10-drag': { right: (h) => walk(h, 'c10-drag', SPOTS['c10-drag']) },
    'tan-guess': opt('en', 'yn'),
    'tan-drag': { right: (h) => walk(h, 'tan-drag', SPOTS['tan-drag'], ['en', 'tan']) },
    'your-turn': opt('p16', 'pcant'),
  },
};
