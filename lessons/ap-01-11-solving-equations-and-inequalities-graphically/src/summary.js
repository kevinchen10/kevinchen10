// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: the one-side graph
// y = x³ − 8x² + 16x − 3√x draws, its two clear crossings (≈ 2.64, ≈ 5.15) pop blue, then a small box at the origin opens into
// a magnified panel where the hidden dip draws and its two crossings (0 and ≈ 0.04) pop: four solutions, two in the corner.
(function () {
  const f = (x) => x * (x - 4) ** 2 - 3 * Math.sqrt(x);
  const X0 = 40, Y0 = 160, sx = 60, sy = 17; // the plane's point (x, y) sits at (X0 + sx·x, Y0 − sy·y)
  const px = (x) => X0 + sx * x, py = (y) => Y0 - sy * y;
  const r = (v) => Math.round(v * 10) / 10;
  // the graph from 0 to 6.5, cut where it leaves the top of the picture
  let d = '';
  for (let i = 0; i <= 260; i++) {
    const x = (6.5 * i) / 260, y = f(x);
    if (y > 8.2) break;
    d += `${i ? 'L' : 'M'}${r(px(x))} ${r(py(y))} `;
  }
  let grid = '';
  for (let v = 1; v <= 6; v++) grid += `M${px(v)} ${py(-6.5)} V${py(8)} `;
  for (const v of [-6, -4, -2, 2, 4, 6, 8]) grid += `M${px(-0.3)} ${py(v)} H${px(6.6)} `;
  // the magnified panel: x from −0.005 to 0.05, y from −0.16 to 0.06
  const P = { x0: 52, y0: 182, w: 165, h: 108 }, lx = (x) => P.x0 + ((x + 0.005) / 0.055) * P.w, ly = (y) => P.y0 + ((0.06 - y) / 0.22) * P.h;
  let dz = '';
  // (it stops at the panel's top edge, y = 0.06)
  for (let i = 0; i <= 240; i++) { const x = (0.05 * i) / 240; if (f(x) > 0.058) break; dz += `${i ? 'L' : 'M'}${r(lx(x))} ${r(ly(f(x)))} `; }
  const s = [2.64136, 5.14978], z = 0.03647;
  window.LESSON_SUMMARY = {
    key: '<i>f</i>(<span class="c-gold"><i>x</i></span>) = 0 &nbsp;⟺&nbsp; the graph of <i>y</i> = <i>f</i>(<i>x</i>) crosses the x-axis at <span class="c-gold"><i>x</i></span>',
    keep: [
      'Solutions of an equation are the x-intercepts of y = (one side − the other), or the x\'s where the two sides\' graphs meet.',
      'An inequality keeps the x\'s where the graph is above or below the axis; ≤ and ≥ include the ends.',
      'Graphs give approximate solutions; zoom for digits, and look at the whole picture: a window can hide some.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid}" stroke="#888888" stroke-width="1" stroke-opacity="0.45" fill="none"/>
        <path data-a="axes" d="M${px(-0.3)} ${py(0)} H${px(6.7)} M${px(0)} ${py(-6.8)} V${py(8.3)}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="curve" pathLength="1" d="${d}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <g data-a="s1"><circle cx="${r(px(s[0]))}" cy="${py(0)}" r="6" fill="#58C4DD"/><text x="${r(px(s[0])) + 8}" y="${py(0) - 10}" text-anchor="start" font-size="15" fill="#F0AC5F">≈ 2.64</text></g>
        <g data-a="s2"><circle cx="${r(px(s[1]))}" cy="${py(0)}" r="6" fill="#58C4DD"/><text x="${r(px(s[1])) + 8}" y="${py(0) + 22}" text-anchor="start" font-size="15" fill="#F0AC5F">≈ 5.15</text></g>
        <g data-a="box"><rect x="${px(0) - 7}" y="${py(0) - 7}" width="14" height="14" stroke="#F0AC5F" stroke-width="1.5" fill="none"/>
          <path d="M${px(0) - 7} ${py(0) + 7} L${P.x0} ${P.y0} M${px(0) + 7} ${py(0) + 7} L${P.x0 + P.w} ${P.y0}" stroke="#888888" stroke-width="1" fill="none"/></g>
        <g data-a="panel"><rect x="${P.x0}" y="${P.y0}" width="${P.w}" height="${P.h}" stroke="#888888" stroke-width="1.5" fill="#000000"/>
          <path d="M${P.x0} ${r(ly(0))} H${P.x0 + P.w} M${r(lx(0))} ${P.y0} V${P.y0 + P.h}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/></g>
        <path data-a="dip" pathLength="1" d="${dz}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <g data-a="z"><circle cx="${r(lx(0))}" cy="${r(ly(0))}" r="5" fill="#58C4DD"/><circle cx="${r(lx(z))}" cy="${r(ly(0))}" r="5" fill="#58C4DD"/>
          <text x="${r(lx(z)) - 9}" y="${r(ly(0)) - 9}" text-anchor="end" font-size="14" fill="#F0AC5F">≈ 0.04</text></g>`,
      steps: [['grid', 'fade', 0, 300], ['axes', 'fade', 100, 300], ['curve', 'draw', 350, 700], ['s1', 'pop', 1100, 200], ['s2', 'pop', 1300, 200],
        ['box', 'fade', 1650, 300], ['panel', 'fade', 1900, 300], ['dip', 'draw', 2150, 400], ['z', 'pop', 2600, 200]],
      end: 2800,
    },
    parts: [
      { title: 'How many solutions?', beat: 'two-sides' },
      { title: 'Solutions as x-intercepts', beat: 'two-methods', still: 'zero-card' },
      { title: 'Two, one or none', beat: 'three-quads', still: 'approx-exact' },
      { title: 'Where two graphs meet', beat: 'lines-guess', still: 'one-graph' },
      { title: 'Zooming in', beat: 'interval', still: 'zoom-in' },
      { title: 'Inequalities', beat: 'ineq-idea', still: 'strict-guess' },
      { title: 'Two graphs and unions', beat: 'two-graph-guess', still: 'cubic' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'count-guess', q: 'How many real solutions x³ − 8x² + 16x = 3√x has', opts: { n2: '2 solutions', n3: '3 solutions', n4: '4 solutions' }, right: 'n4', see: 'resolve' },
      { beat: 'lines-guess', q: 'The solution of 6 − 2x = 3x − 8, from the meeting point (2.8, 0.4)', opts: { x28: 'x = 2.8', x04: 'x = 0.4', both: 'x = 2.8 and x = 0.4' }, right: 'x28', see: 'intersect' },
      { beat: 'below-guess', q: 'The solution of x² − 2x − 3 ≤ 0', opts: { r: '[−1, 3]', w1: '(−∞, −1] ∪ [3, ∞)', w2: '(−1, 3)' }, right: 'r', see: 'below' },
      { beat: 'strict-guess', q: 'The solution of x² − 2x − 3 > 0', opts: { r: '(−∞, −1) ∪ (3, ∞)', w1: '(−∞, −1] ∪ [3, ∞)', w2: '(−1, 3)' }, right: 'r' },
      { beat: 'two-graph-guess', q: 'The solution of 2.5x² + 0.5x − 2 ≤ 1 − 1.5x', opts: { r: '[−1.57, 0.77]', w1: '(−∞, −1.57] ∪ [0.77, ∞)', w2: '[−0.15, 3.35]' }, right: 'r', see: 'two-graph' },
      { beat: 'cubic-guess', q: 'The solution of x³ − 4x² ≥ −2', opts: { r: '[−0.66, 0.79] ∪ [3.87, ∞)', w1: '[3.87, ∞)', w2: '(−∞, −0.66] ∪ [0.79, 3.87]' }, right: 'r', see: 'cubic' },
      { beat: 'your-turn', q: 'Your turn: solve x³ − 2x² − x ≤ −2', opts: { right: '(−∞, −1] ∪ [1, 2]', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
