// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the triangular board from the lesson
// (A, B, C at (−4, −2), (3, −2), (2, 2.4), 50 px to a unit): its sides, the midpoints X, Y, Z with their tick marks, the
// three pink medians, Ceva's product 1 · 1 · 1 = 1, then the centroid on its gray support; "centroid" flies into the key.
// The strip is the lesson's four centers, each in its own color, drawn on the same board.
(function () {
  const W = { A: [-4, -2], B: [3, -2], C: [2, 2.4] };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const f = (n) => Math.round(n * 10) / 10;
  const P = (p) => `${f(p[0])} ${f(p[1])}`;
  // the hero's frame: world → viewBox
  const H = (p) => [50 + (p[0] + 4) * 50, 262 - (p[1] + 2) * 50];
  const A = H(W.A), B = H(W.B), C = H(W.C);
  const X = mid(A, B), Y = mid(B, C), Z = mid(C, A), G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  // n tick marks across segment pq at its middle
  const ticks = (p, q, n) => {
    const m = mid(p, q), L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], v = [-u[1], u[0]];
    let d = '';
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 5, c = [m[0] + u[0] * o, m[1] + u[1] * o];
      d += `M${P([c[0] - v[0] * 6, c[1] - v[1] * 6])} L${P([c[0] + v[0] * 6, c[1] + v[1] * 6])}`;
    }
    return d;
  };
  const tk = ticks(A, X, 3) + ticks(X, B, 3) + ticks(B, Y, 1) + ticks(Y, C, 1) + ticks(C, Z, 2) + ticks(Z, A, 2);
  const grid = [];
  for (let x = 10; x <= 460; x += 25) grid.push(`M${x} 10 V290`);
  for (let y = 12; y <= 287; y += 25) grid.push(`M10 ${y} H460`);
  const seg = (p, q, extra) => `<path ${extra} pathLength="1" d="M${P(p)} L${P(q)}" stroke-linecap="round" fill="none"/>`;
  const dot = (p, name) => `<circle data-a="${name}" cx="${f(p[0])}" cy="${f(p[1])}" r="4.5" fill="#FFFFFF"/>`;

  // the strip: the same board, small, with one family of lines and its center
  const S = (p) => [4 + (p[0] + 4) * 7.4, 38 - (p[1] + 2) * 7.4];
  const a = S(W.A), b = S(W.B), c = S(W.C);
  const len = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const foot = (p, u, w) => { const d = [w[0] - u[0], w[1] - u[1]], t = ((p[0] - u[0]) * d[0] + (p[1] - u[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return [u[0] + t * d[0], u[1] + t * d[1]]; };
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const circ = (() => { const D = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1])), s = (p) => p[0] * p[0] + p[1] * p[1];
    return [(s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / D, (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / D]; })();
  const la = len(b, c), lb = len(c, a), lc = len(a, b);
  const inc = [(la * a[0] + lb * b[0] + lc * c[0]) / (la + lb + lc), (la * a[1] + lb * b[1] + lc * c[1]) / (la + lb + lc)];
  const cen = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3];
  const orth = [a[0] + b[0] + c[0] - 2 * circ[0], a[1] + b[1] + c[1] - 2 * circ[1]];
  const tri = `<path d="M${P(a)} L${P(b)} L${P(c)} Z" stroke-width="1.5" stroke-linejoin="round"/>`;
  const kind = (color, lines, at) => `${tri}<path d="${lines.map(([p, q]) => `M${P(p)} L${P(q)}`).join('')}" stroke="${color}" stroke-width="1.5"/><circle cx="${f(at[0])}" cy="${f(at[1])}" r="2.6" fill="${color}" stroke="none"/>`;

  window.LESSON_SUMMARY = {
    key: 'The three <span class="c-pink">medians</span> of every triangle meet at one point, its <span data-fly="centroid"><span class="c-pink">centroid</span></span>: the balance point.',
    keep: [
      'A <span class="c-pink">median</span> joins a corner to the midpoint of the side across. With X, Y, Z the midpoints, each ratio AX/XB, BY/YC, CZ/ZA is 1, so Ceva’s Theorem gives 1 · 1 · 1 = 1: the three medians meet.',
      'A triangular board of even thickness balances on its <span class="c-pink">centroid</span>, not on the <span class="c-lav">circumcenter</span> or the <span class="c-gold">incenter</span>. The centroid is always inside the triangle.',
      'The lines of the three <span class="c-peri">altitudes</span> always meet too, at the <span class="c-peri">orthocenter</span>: they are the perpendicular bisectors of a bigger triangle drawn through the corners. It can be inside, at the right-angle corner, or outside.',
      'In an equilateral triangle the four centers are one point: each line from a corner is a perpendicular bisector, an angle bisector, a median and an altitude at once.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="board" d="M${P(A)} L${P(B)} L${P(C)} Z" fill="#2a2a2a" stroke="none"/>
        <path data-a="sides" pathLength="1" d="M${P(A)} L${P(B)} L${P(C)} Z" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" fill="none"/>
        ${dot(A, 'corners')}${dot(B, 'corners')}${dot(C, 'corners')}
        <text data-a="names" x="${f(A[0] - 18)}" y="${f(A[1] + 6)}" fill="#FFFFFF">A</text>
        <text data-a="names" x="${f(B[0] + 8)}" y="${f(B[1] + 6)}" fill="#FFFFFF">B</text>
        <text data-a="names" x="${f(C[0] - 6)}" y="${f(C[1] - 12)}" fill="#FFFFFF">C</text>
        <path data-a="ticks" d="${tk}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        ${dot(X, 'mids')}${dot(Y, 'mids')}${dot(Z, 'mids')}
        <text data-a="midN" x="${f(X[0] - 6)}" y="${f(X[1] + 24)}" fill="#FFFFFF">X</text>
        <text data-a="midN" x="${f(Y[0] + 10)}" y="${f(Y[1] + 6)}" fill="#FFFFFF">Y</text>
        <text data-a="midN" x="${f(Z[0] - 20)}" y="${f(Z[1] - 4)}" fill="#FFFFFF">Z</text>
        ${seg(A, Y, 'data-a="mA" stroke="#EE8FC6" stroke-width="2.5"')}
        ${seg(B, Z, 'data-a="mB" stroke="#EE8FC6" stroke-width="2.5"')}
        ${seg(C, X, 'data-a="mC" stroke="#EE8FC6" stroke-width="2.5"')}
        <text data-a="ceva" x="110" y="72" text-anchor="middle" fill="#FFFFFF">1 · 1 · 1 = 1</text>
        <circle data-a="support" cx="${f(G[0])}" cy="${f(G[1])}" r="17" fill="#888888" fill-opacity="0.45" stroke="#888888" stroke-width="2"/>
        <circle data-a="cen" cx="${f(G[0])}" cy="${f(G[1])}" r="6.5" fill="#EE8FC6"/>
        <text data-a="cenL" x="${f(G[0] - 24)}" y="${f(G[1] + 4)}" text-anchor="end" fill="#EE8FC6" font-size="17"><tspan data-fly-src="centroid">centroid</tspan></text>`,
      steps: [['grid', 'fade', 0, 450], ['board', 'fade', 100, 500], ['sides', 'draw', 150, 650], ['corners', 'pop', 300, 300], ['names', 'fade', 500, 300],
        ['mids', 'pop', 850, 300], ['ticks', 'fade', 900, 300], ['midN', 'fade', 950, 300],
        ['mA', 'draw', 1200, 420], ['mB', 'draw', 1450, 420], ['mC', 'draw', 1700, 420], ['ceva', 'fade', 1900, 350],
        ['support', 'fade', 2200, 350], ['cen', 'pop', 2250, 350], ['cenL', 'fade', 2450, 350]],
      end: 2850,
    },
    strip: [
      { svg: kind('#C08CE8', [[mid(a, b), circ], [mid(b, c), circ], [mid(c, a), circ]], circ), value: '<span class="c-lav">circumcenter</span>', label: 'perpendicular bisectors', beat: 'not-circum' },
      { svg: kind('#F0AC5F', [[a, lerp(b, c, lc / (lc + lb))], [b, lerp(c, a, la / (la + lc))], [c, lerp(a, b, lb / (lb + la))]], inc), value: '<span class="c-gold">incenter</span>', label: 'angle bisectors', beat: 'not-in' },
      { svg: kind('#EE8FC6', [[a, mid(b, c)], [b, mid(c, a)], [c, mid(a, b)]], cen), value: '<span class="c-pink">centroid</span>', label: 'medians: the balance point', beat: 'centroid-word' },
      { svg: kind('#8C93F5', [[a, foot(a, b, c)], [b, foot(b, c, a)], [c, foot(c, a, b)]], orth), value: '<span class="c-peri">orthocenter</span>', label: 'altitudes', beat: 'orthocenter' },
    ],
    parts: [
      { title: 'Where does a board balance?', beat: 'stick', still: 'board' },
      { title: 'Medians', beat: 'median-word', still: 'three-medians' },
      { title: 'Ceva proves they meet', beat: 'concurrent-guess', still: 'ceva-do' },
      { title: 'The centroid is the balance point', beat: 'centroid-word', still: 'board-resolved' },
      { title: 'Do the altitudes meet?', beat: 'alt-recall', still: 'alt-need' },
      { title: 'A bigger triangle', beat: 'alt-misses', still: 'all-three' },
      { title: 'Your turn: a right triangle', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Four centers in one', beat: 'equilateral', still: 'four-centers' },
    ],
    guesses: [
      { beat: 'concurrent-guess', q: 'Do the medians always meet?', opts: { always: 'Yes, always', some: 'Only in some triangles', never: 'Never exactly' }, right: 'always', see: 'ceva-do' },
      { beat: 'alt-guess', q: 'Do the altitudes’ lines always meet?', opts: { always: 'Yes, always', acute: 'Only if the triangle is acute', never: 'No' }, right: 'always', see: 'all-three' },
      { beat: 'alt-idea', q: 'Which lines meet and are ⊥ to the sides?', opts: { pb: 'Perpendicular bisectors of sides', ab: 'Angle bisectors', md: 'Medians' }, right: 'pb' },
      { beat: 'your-turn', q: 'Your turn: orthocenter of right △PQR', opts: { q: 'At Q, the right-angle corner', mid: 'At the midpoint of PR', inside: 'Inside, near the middle', out: 'Outside the triangle' }, right: 'q', see: 'your-turn-why' },
    ],
  };
})();
