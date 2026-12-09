// What a learner does in "Secant Angles", for lessons/shared/check.mjs: the taps and drags on each guess and explore beat.
// The handle P is dragged in world coordinates from where it sits (circle O: center (0, 0), radius 3; inside, P starts at
// (0.8, -0.5); outside, at (0, -4.2)).
const opt = (right, wrong) => ({ right: (h) => h.clickSel(`[data-opt="${right}"]`), wrong: (h) => h.clickSel(`[data-opt="${wrong}"]`) });
// the readout rows, as text shown ({ half: '60°', ... }); KaTeX draws the degree sign as ∘
const rows = (h) => h.page.evaluate(() => Object.fromEntries([...document.querySelectorAll('tr[data-row]')].map((r) => { const c = r.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return [r.dataset.row, c.textContent.replace(/\s/g, '').replace(/∘/g, '°').split(/[=:]/).pop()]; })));
// drag the handle through a list of spots, checking Continue stays locked until the last release and the readout after each
async function walk(h, id, spots, want) {
  for (let i = 1; i < spots.length; i++) {
    if (!(await h.locked())) h.problem(`${id}: Continue open after ${i - 1} of ${spots.length - 1} drags`);
    await h.drag(spots[i - 1], spots[i]);
    await h.page.waitForTimeout(300);
    const r = await rows(h);
    for (const [k, v] of Object.entries(want)) if (r[k] !== v) h.problem(`${id}: ${k} reads ${r[k]} after drag ${i}, not ${v}`);
  }
}
const HOOK = [[-4.4, -4.2], [4.4, 4.2]], IN = [[-4.2, -3.8], [4.2, 3.8]], OUT = [[-4.2, -5.0], [4.2, 3.6]], TEASE = [[-7.6, -3.6], [5, 3.6]];
const FIGURE = {
  escher: HOOK, 'six-triangles': HOOK, 'center-60': HOOK, 'behind-60': HOOK, 'on-circle': HOOK, 'sum-guess': HOOK, 'escher-back': HOOK,
  'outside-fig': OUT, 'outside-guess': OUT, 'outside-idea': OUT, 'outside-chord': OUT, 'outside-at-d': OUT, 'outside-do': OUT, 'outside-sub': OUT,
  'outside-tmt': OUT, 'outside-card': OUT, 'outside-drag': OUT, teaser: TEASE,
};

export default {
  figure: (id) => (id === 'quote' || id === 'takeaway' ? null : FIGURE[id] || IN),
  act: {
    'sum-guess': opt('same', 'more'),
    'ext-guess': opt('sum', 'diff'),
    'inside-drag': {
      // P from (0.8, -0.5) to three spots inside; half the sum stays 60° and the sum 120°
      right: (h) => walk(h, 'inside-drag', [[0.8, -0.5], [-1.2, 0.6], [1, 1.2], [0.3, -1.6]], { sum: '120°', half: '60°' }),
    },
    'outside-guess': opt('diff', 'sum'),
    'outside-drag': {
      // P from (0, -4.2) to three spots in its box below the circle; the difference stays 120° and half of it 60°
      right: (h) => walk(h, 'outside-drag', [[0, -4.2], [0.5, -3.6], [-0.5, -4.5], [0.5, -4.4]], { diff: '120°', half: '60°' }),
    },
    'your-turn': opt('r90', 'r180'),
  },
};
