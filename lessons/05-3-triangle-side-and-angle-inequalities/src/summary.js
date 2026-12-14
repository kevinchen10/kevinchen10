// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the portrait seen from above, as the
// lesson draws it: the wall with the picture AB, and the eye E gliding from the middle to near edge B. Then the lines of
// sight, gold EA (the longer) and periwinkle EB, and the angles they make at the edges, pink ∡A = 22° and teal ∡B = 75°,
// with the readouts at the top. "longer side" and "larger angle" fly into the statement.
(function () {
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', TEAL = '#5CD0B3', PERI = '#8C93F5', GRAY = '#888888', WHITE = '#FFFFFF';
  const mA = (s, c) => `<span class="c-${c}">∡${s}</span>`;
  const sd = (s, c) => `<span class="c-${c}">${s}</span>`;
  // the overhead view in pixels: 46 px to a unit, the wall at y = 88, the picture's middle at x = 210 (sides.js OVER)
  const s = 46, X = (x) => 210 + x * s, Y = (y) => 88 - y * s;
  const A = [X(-3), Y(0)], B = [X(3), Y(0)], E = [X(2.4), Y(-2.2)], C0 = [X(0), Y(-4)];
  const f = (n) => Math.round(n * 10) / 10;
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  const unit = (v, p) => { const dx = p[0] - v[0], dy = p[1] - v[1], L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
  const on = (v, u, r) => [v[0] + u[0] * r, v[1] + u[1] * r];
  const arcEnds = (v, a, b, r) => {
    const u = unit(v, a), w = unit(v, b), sweep = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0;
    return { p: on(v, u, r), q: on(v, w, r), sweep };
  };
  const arc = (v, a, b, r) => { const e = arcEnds(v, a, b, r); return `M${pt(e.p)} A${r} ${r} 0 0 ${e.sweep} ${pt(e.q)}`; };
  const wedge = (v, a, b, r) => { const e = arcEnds(v, a, b, r); return `M${pt(v)} L${pt(e.p)} A${r} ${r} 0 0 ${e.sweep} ${pt(e.q)} Z`; };
  // the wall's hatching, outside the picture
  const hatch = [];
  for (let x = 22; x <= 52; x += 10) hatch.push(`M${x} 88 L${x + 8} 78`);
  for (let x = 366; x <= 446; x += 10) hatch.push(`M${x} 88 L${x + 8} 78`);
  const read = (name, x, s2, color) => `<text data-a="${name}" x="${x}" y="28" text-anchor="middle" fill="${color}" font-size="16">${s2}</text>`;
  window.LESSON_SUMMARY = {
    key: `The <span data-fly="side"><span class="c-gold">longer side</span></span> faces the <span data-fly="angle"><span class="c-teal">larger angle</span></span>`,
    keep: [
      `The side opposite an angle doesn’t touch its corner. Near edge B, the line of sight ${sd('EA = 5.8', 'gold')} is longer than ${sd('EB = 2.3', 'peri')}, and the angle facing it, ${mA('B = 75°', 'teal')}, is larger than ${mA('A = 22°', 'pink')}.`,
      `Unequal Sides Theorem: if two sides of a triangle are unequal, the larger angle is opposite the longer side. The proof copies ${sd('CA', 'peri')} onto ${sd('CB', 'gold')} to make an isosceles triangle, then links ${mA('CAB', 'teal')} &gt; ${mA('2', 'lav')} &gt; ${mA('B', 'pink')}.`,
      `Its converse, the Unequal Angles Theorem, is true too: the longer side is opposite the larger angle. It takes an indirect proof: if BC were equal to AC or shorter, the angles would contradict the given.`,
      `To find the longest side, look across from the largest angle. In triangle RUM, the 100° angle at M faces RU, the longest side; the 30° angle at U faces RM, the shortest.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="wall" d="M18 88 H452 ${hatch.join(' ')}" stroke="${GRAY}" stroke-width="1.5" fill="none"/>
        <path data-a="pic" pathLength="1" d="M${pt(A)} L${pt(B)}" stroke="${WHITE}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="wA" d="${wedge(A, B, E, 46)}" fill="${PINK}" fill-opacity="0.18" stroke="none"/>
        <path data-a="wB" d="${wedge(B, A, E, 34)}" fill="${TEAL}" fill-opacity="0.18" stroke="none"/>
        <path data-a="ea" pathLength="1" d="M${pt(E)} L${pt(A)}" stroke="${GOLD}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="eb" pathLength="1" d="M${pt(E)} L${pt(B)}" stroke="${PERI}" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="aA" pathLength="1" d="${arc(A, B, E, 46)}" stroke="${PINK}" stroke-width="2.5" fill="none"/>
        <path data-a="aB" pathLength="1" d="${arc(B, A, E, 34)}" stroke="${TEAL}" stroke-width="2.5" fill="none"/>
        <text data-a="names" x="${f(A[0])}" y="74" text-anchor="middle" fill="${WHITE}" font-size="17">A</text>
        <text data-a="names" x="${f(B[0])}" y="74" text-anchor="middle" fill="${WHITE}" font-size="17">B</text>
        <g transform="translate(${pt(E)})"><g data-a="eye" data-from="${f(C0[0] - E[0])} ${f(C0[1] - E[1])}" data-to="0 0">
          <path d="M-15 0 Q0 -12 15 0 Q0 12 -15 0 Z" stroke="${WHITE}" stroke-width="2" fill="#000000"/><circle r="4.5" fill="${WHITE}"/>
          <text x="20" y="26" fill="${WHITE}" font-size="17">E</text></g></g>
        <text data-a="sideL" x="168" y="178" text-anchor="middle" fill="${GOLD}" font-size="16"><tspan data-fly-src="side">longer side</tspan></text>
        <text data-a="angL" x="306" y="122" text-anchor="end" fill="${TEAL}" font-size="16"><tspan data-fly-src="angle">larger angle</tspan></text>
        ${read('rEA', 62, 'EA = 5.8', GOLD)}${read('rEB', 172, 'EB = 2.3', PERI)}${read('rA', 288, '∡A = 22°', PINK)}${read('rB', 402, '∡B = 75°', TEAL)}`,
      steps: [['wall', 'fade', 0, 400], ['pic', 'draw', 100, 500], ['names', 'fade', 350, 300], ['eye', 'move', 450, 900],
        ['ea', 'draw', 1350, 450], ['rEA', 'fade', 1550, 300], ['sideL', 'fade', 1700, 300],
        ['eb', 'draw', 1550, 350], ['rEB', 'fade', 1800, 300],
        ['wA', 'fade', 2050, 350], ['aA', 'draw', 2050, 350], ['rA', 'fade', 2200, 300],
        ['wB', 'fade', 2300, 400], ['aB', 'draw', 2300, 400], ['rB', 'fade', 2450, 300], ['angL', 'fade', 2550, 300]],
      end: 2900,
    },
    parts: [
      { title: 'A stretched portrait', beat: 'portrait', still: 'edge' },
      { title: 'Lines of sight, opposite sides', beat: 'overhead', still: 'opposite' },
      { title: 'Where you stand changes the angles', beat: 'centered', still: 'near-angles' },
      { title: 'Proving the Unequal Sides Theorem', beat: 'theorem', still: 'chain' },
      { title: 'The converse, by indirect proof', beat: 'converse', still: 'less-case' },
      { title: 'Your turn: triangle RUM', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the portrait', beat: 'resolve', still: 'resolve-view' },
    ],
    guesses: [
      { beat: 'centered-angles', q: 'Centered: how do ∠A and ∠B compare?', opts: { gt: '∠A bigger', eq: 'Equal', lt: '∠B bigger' }, right: 'eq' },
      { beat: 'near-angles', q: 'Near edge B: which angle is bigger?', opts: { a: '∠A bigger', b: '∠B bigger', eq: 'Still equal' }, right: 'b' },
      { beat: 'exterior-guess', q: 'What is ∠2 to △ADB?', opts: { ext: 'An exterior angle of △ADB', rem: 'A remote interior angle of △ADB', neither: 'Neither' }, right: 'ext' },
      { beat: 'less-case', q: 'If BC < AC, how do the angles compare?', opts: { lt: '∡CAB &lt; ∡B', eq: '∡CAB = ∡B', gt: '∡CAB &gt; ∡B' }, right: 'lt' },
      { beat: 'your-turn', q: 'Your turn: longest side of △RUM', opts: { ru: 'RU', um: 'UM', rm: 'RM' }, right: 'ru', see: 'your-turn-why' },
    ],
  };
})();
