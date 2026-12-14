// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof figure, as the lesson draws
// it: the straight side AC (teal), then the bent path A to B to C, gold AB and pink BC. BC swings around B like a compass
// onto line AB and lands at D, so the bent path becomes the straight AD = AB + BC; the side CD closes triangle ACD, where
// AD > AC. "AB", "BC" and "AC" fly into the inequality.
(function () {
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', TEAL = '#5CD0B3', GRAY = '#888888', WHITE = '#FFFFFF';
  const sd = (s, c) => `<span class="c-${c}">${s}</span>`;
  // trip.js PROOF in pixels: 36 px to a unit, A at (-4, 0), C at (4, 0), B at (-1.2, 2.8), D on ray AB beyond B with BD = BC
  const s = 36, X = (x) => 235 + x * s, Y = (y) => 268 - y * s;
  const A = [X(-4), Y(0)], C = [X(4), Y(0)], B = [X(-1.2), Y(2.8)];
  const BC = Math.hypot(C[0] - B[0], C[1] - B[1]), AB = Math.hypot(B[0] - A[0], B[1] - A[1]);
  const D = [B[0] + (B[0] - A[0]) * BC / AB, B[1] + (B[1] - A[1]) * BC / AB];
  const f = (n) => Math.round(n * 10) / 10;
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  // a small tick across segment pq at its middle (the equal-length marks on BC and BD)
  const tick = (p, q, k = 7) => { const m = mid(p, q), L = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; return `M${pt([m[0] - nx * k, m[1] - ny * k])} L${pt([m[0] + nx * k, m[1] + ny * k])}`; };
  const grid = [];
  for (let x = 15; x <= 455; x += 20) grid.push(`M${x} 6 V294`);
  for (let y = 8; y <= 288; y += 20) grid.push(`M15 ${y} H455`);
  const seg = (name, p, q, color, w) => `<path data-a="${name}" pathLength="1" d="M${pt(p)} L${pt(q)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const name = (n, p, dx, dy, anchor = 'middle') => `<text data-a="names" x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="${anchor}" fill="${WHITE}" font-size="17">${n}</text>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="ab">${sd('AB', 'gold')}</span> + <span data-fly="bc">${sd('BC', 'pink')}</span> &gt; <span data-fly="ac">${sd('AC', 'teal')}</span>`,
    keep: [
      `Triangle Inequality Theorem: in every triangle, any two sides together are longer than the third. A straight path is shorter than any bent one.`,
      `The frog’s jumps of ${sd('4 ft', 'gold')} and ${sd('6 ft', 'pink')} land a distance ${sd('d', 'teal')} away with ${sd('d', 'teal')} &lt; 10 whenever it turns: 8 ft is possible, 12 ft never, and exactly 10 ft only straight on, when S, J and F make no triangle.`,
      `The proof swings ${sd('BC', 'pink')} around B onto line AB, to D. Then AD = ${sd('AB', 'gold')} + ${sd('BC', 'pink')}, the isosceles triangle BCD gives ${sd('∡1', 'lav')} = ${sd('∡2', 'lav')}, so ${sd('∡ACD', 'peri')} &gt; ${sd('∡2', 'lav')}, and AD, facing the larger angle, is longer than ${sd('AC', 'teal')}.`,
      `To test three lengths, check that the two shortest beat the longest: 8, 2 and 5 cm make no triangle, since 2 + 5 &lt; 8. The rule is about sides only: angles of 50°, 30° and 100° break it.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${seg('ac', A, C, TEAL, 3.5)}${seg('ab', A, B, GOLD, 3.5)}${seg('bc', B, C, PINK, 3.5)}
        <path data-a="arc" pathLength="1" d="M${pt(C)} A${f(BC)} ${f(BC)} 0 0 0 ${pt(D)}" stroke="${GRAY}" stroke-width="1.5" fill="none"/>
        ${seg('bd', B, D, PINK, 3.5)}${seg('cd', C, D, WHITE, 2)}
        <path data-a="ticks" d="${tick(B, C)} ${tick(B, D)}" stroke="${WHITE}" stroke-width="2" fill="none"/>
        <circle data-a="pts" cx="${f(A[0])}" cy="${f(A[1])}" r="4.5" fill="${WHITE}"/><circle data-a="pts" cx="${f(B[0])}" cy="${f(B[1])}" r="4.5" fill="${WHITE}"/><circle data-a="pts" cx="${f(C[0])}" cy="${f(C[1])}" r="4.5" fill="${WHITE}"/>
        <circle data-a="dpt" cx="${f(D[0])}" cy="${f(D[1])}" r="4.5" fill="${WHITE}"/>
        ${name('A', A, -16, 6)}${name('B', B, -16, -6)}${name('C', C, 16, 6)}
        <text data-a="dname" x="${f(D[0] - 16)}" y="${f(D[1] + 6)}" text-anchor="middle" fill="${WHITE}" font-size="17">D</text>
        <text data-a="acL" x="235" y="292" text-anchor="middle" fill="${TEAL}" font-size="17"><tspan data-fly-src="ac">AC</tspan></text>
        <text data-a="abL" x="${f(mid(A, B)[0] - 12)}" y="${f(mid(A, B)[1] - 8)}" text-anchor="end" fill="${GOLD}" font-size="17"><tspan data-fly-src="ab">AB</tspan></text>
        <text data-a="bcL" x="${f(mid(B, C)[0] - 4)}" y="${f(mid(B, C)[1] + 26)}" text-anchor="middle" fill="${PINK}" font-size="17"><tspan data-fly-src="bc">BC</tspan></text>
        <text data-a="bdL" x="${f(mid(B, D)[0] - 14)}" y="${f(mid(B, D)[1] - 10)}" text-anchor="end" fill="${PINK}" font-size="16">BD = BC</text>
        <text data-a="adL" x="20" y="34" fill="${WHITE}" font-size="16">AD = <tspan fill="${GOLD}">AB</tspan> + <tspan fill="${PINK}">BC</tspan></text>
        <text data-a="gtL" x="20" y="60" fill="${WHITE}" font-size="16">AD &gt; <tspan fill="${TEAL}">AC</tspan></text>`,
      steps: [['grid', 'fade', 0, 450], ['ac', 'draw', 120, 500], ['acL', 'fade', 450, 300],
        ['ab', 'draw', 600, 380], ['bc', 'draw', 950, 420], ['pts', 'pop', 600, 300], ['names', 'fade', 700, 350], ['abL', 'fade', 900, 300], ['bcL', 'fade', 1250, 300],
        ['arc', 'draw', 1500, 650], ['bd', 'draw', 1500, 650], ['dpt', 'pop', 2100, 280], ['dname', 'fade', 2100, 280], ['ticks', 'fade', 2150, 300], ['bdL', 'fade', 2200, 300],
        ['adL', 'fade', 2300, 350], ['cd', 'draw', 2400, 350], ['gtL', 'fade', 2600, 350]],
      end: 2950,
    },
    parts: [
      { title: 'Two jumps of 4 ft and 6 ft', beat: 'frogs', still: 'two-jumps' },
      { title: '8 ft away? 12 ft away?', beat: 'eight', still: 'twelve' },
      { title: 'Two sides beat the third', beat: 'no-turn', still: 'turned' },
      { title: 'Swing BC onto line AB', beat: 'proof-figure', still: 'swing' },
      { title: 'From angles back to sides', beat: 'join', still: 'done' },
      { title: 'All three pairs', beat: 'confess', still: 'other-two' },
      { title: 'Your turn: triangle KEN', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Sides, not angles', beat: 'angles' },
    ],
    guesses: [
      { beat: 'eight', q: 'Can the frog land exactly 8 ft away?', opts: { yes: 'Yes', no: 'No' }, right: 'yes' },
      { beat: 'twelve', q: 'Can the frog land 12 ft away?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
      { beat: 'which-side', q: 'In △ACD, which side is longer?', opts: { ad: 'AD', ac: 'AC', cant: 'Can’t tell' }, right: 'ad' },
      { beat: 'your-turn', q: 'Your turn: can △KEN be built?', opts: { yes: 'Yes: 8 + 2 > 5', no: 'No triangle' }, right: 'no', see: 'your-turn-why' },
      { beat: 'angles', q: 'Do two angles always beat the third?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
    ],
  };
})();
