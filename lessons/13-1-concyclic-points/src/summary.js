// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof's triangle ABC: the
// perpendicular bisectors l1 (of AB) and l2 (of BC) in lavender cross at the circumcenter P, the equal distances PA, PB,
// PC in teal, then the circumcircle through all three corners and the third bisector l3 through P as well; "PA", "PB"
// and "PC" fly from the figure's readout into the formula. The strip sorts triangles by where the circumcenter sits.
(function () {
  const W = '#FFFFFF', LAV = '#C08CE8', TEAL = '#5CD0B3', GRAY = '#888888';
  const sp = (c, s) => `<span class="c-${c}">${s}</span>`;
  const nw = (s) => `<span style="white-space:nowrap">${s}</span>`;
  // the lesson's triangle (world units, y up), 44 px to a unit, P at (235, 150)
  const toS = ([x, y]) => [235 + 44 * (x + 0.5), 150 - 44 * (y - 0.7)];
  const A = toS([-2.4, -1.0]), B = toS([2.0, 0.2]), C = toS([0.6, 3.0]), P = toS([-0.5, 0.7]);
  const R = Math.hypot(A[0] - P[0], A[1] - P[1]);
  const f = (n) => Math.round(n * 10) / 10;
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  const add = (p, u, k) => [p[0] + u[0] * k, p[1] + u[1] * k];
  const unit = (p, q) => { const d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]); return [d[0] / L, d[1] / L]; };
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  // a perpendicular bisector: the line through P and the side's midpoint, `back` px behind P and `fwd` px past it
  const bis = (p, q, back, fwd) => {
    const m = mid(p, q), u = unit(P, m), e0 = add(P, u, -back), e1 = add(P, u, fwd);
    return { m, u, d: `M${pt(e0)} L${pt(e1)}`, top: e0[1] < e1[1] ? e0 : e1 };
  };
  const l1 = bis(A, B, 145, 145), l2 = bis(B, C, 170, 170), l3 = bis(C, A, 150, 165);
  // the right-angle mark at a side's midpoint, and n ticks on each half of the side
  const sq = (p, q, b) => { const m = mid(p, q), a = unit(p, q), s = 9; return `M${pt(add(m, a, s))} L${pt(add(add(m, a, s), b.u, s * Math.sign(dot(b.u, unit(m, P)))))} L${pt(add(m, b.u, s * Math.sign(dot(b.u, unit(m, P)))))}`; };
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1];
  const ticks = (p, q, n) => {
    const a = unit(p, q), nrm = [-a[1], a[0]], out = [];
    for (const c of [mid(p, mid(p, q)), mid(mid(p, q), q)]) for (let i = 0; i < n; i++) {
      const o = add(c, a, (i - (n - 1) / 2) * 4);
      out.push(`M${pt(add(o, nrm, -5))} L${pt(add(o, nrm, 5))}`);
    }
    return out.join(' ');
  };
  const grid = [];
  for (let x = 15; x <= 455; x += 20) grid.push(`M${x} 8 V292`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M15 ${y} H455`);
  const line = (a, d, color, w) => `<path data-a="${a}" pathLength="1" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const label = (a, p, s, color, anchor = 'middle') => `<text data-a="${a}" x="${f(p[0])}" y="${f(p[1])}" text-anchor="${anchor}" fill="${color}">${s}</text>`;
  // the strip: a small triangle and its circumcenter's dot
  const mini = (a, b, c, o) => `<path d="M${a} L${b} L${c} Z" stroke-width="2" stroke-linejoin="round"/><circle cx="${o[0]}" cy="${o[1]}" r="3.2" fill="${LAV}" stroke="none"/>`;
  const fly = (id) => `<span data-fly="${id}">${sp('teal', id.toUpperCase())}</span>`;

  window.LESSON_SUMMARY = {
    key: `${nw(`${fly('pa')} = ${fly('pb')} = ${fly('pc')}`)}<br><span style="font-size:.6em">${nw(`the ${sp('lav', 'perpendicular bisectors')}`)} ${nw(`meet at the ${sp('lav', 'circumcenter')} P`)}</span>`,
    keep: [
      'Points that lie on one circle are <i>concyclic</i>, like the middles of the Stonehenge stones. Two stones leave a whole line of possible centers; a third stone pins the center down.',
      `The ${sp('lav', 'perpendicular bisectors')} ℓ₁ of AB and ℓ₂ of BC cross at P, and S.A.S. twice gives ${nw(sp('teal', 'PA = PB = PC'))}. So every triangle has a circumcircle, and the third bisector ℓ₃ passes through the ${sp('lav', 'circumcenter')} P too.`,
      `The ${sp('lav', 'circumcenter')} is inside an acute triangle, at the midpoint of a right triangle’s longest side (a rectangle’s equal diagonals show why), and outside an obtuse one.`,
      `To draw the circumcircle, construct two perpendicular bisectors and open the compass from their crossing to a corner. In the your turn, ${sp('lav', 'OE')} = 3 and half of ${nw('KR = 8')} is 4, so the radius ${sp('teal', 'OK')} = 5.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <circle data-a="circ" pathLength="1" cx="${f(P[0])}" cy="${f(P[1])}" r="${f(R)}" stroke="${W}" stroke-width="2.5" fill="none" transform="rotate(${f(Math.atan2(A[1] - P[1], A[0] - P[0]) * 180 / Math.PI)} ${pt(P)})"/>
        ${line('l1', l1.d, LAV, 2.5)}${line('l2', l2.d, LAV, 2.5)}${line('l3', l3.d, LAV, 2.5)}
        <path data-a="sq1" d="${sq(A, B, l1)}" stroke="${W}" stroke-width="1.5" fill="none"/>
        <path data-a="sq2" d="${sq(B, C, l2)}" stroke="${W}" stroke-width="1.5" fill="none"/>
        <path data-a="sq3" d="${sq(C, A, l3)}" stroke="${W}" stroke-width="1.5" fill="none"/>
        <path data-a="tk1" d="${ticks(A, B, 1)}" stroke="${W}" stroke-width="1.6" fill="none"/>
        <path data-a="tk2" d="${ticks(B, C, 2)}" stroke="${W}" stroke-width="1.6" fill="none"/>
        <path data-a="tk3" d="${ticks(C, A, 3)}" stroke="${W}" stroke-width="1.6" fill="none"/>
        ${line('tri', `M${pt(A)} L${pt(B)} L${pt(C)} Z`, W, 2.5)}
        ${line('teal', `M${pt(P)} L${pt(A)}`, TEAL, 3.5)}${line('teal', `M${pt(P)} L${pt(B)}`, TEAL, 3.5)}${line('teal', `M${pt(P)} L${pt(C)}`, TEAL, 3.5)}
        <circle data-a="abc" cx="${f(A[0])}" cy="${f(A[1])}" r="5" fill="${W}"/><circle data-a="abc" cx="${f(B[0])}" cy="${f(B[1])}" r="5" fill="${W}"/><circle data-a="abc" cx="${f(C[0])}" cy="${f(C[1])}" r="5" fill="${W}"/>
        ${label('abcL', [A[0] - 16, A[1] + 14], 'A', W)}${label('abcL', [B[0] + 16, B[1] + 6], 'B', W)}${label('abcL', [C[0] + 2, C[1] - 12], 'C', W)}
        <circle data-a="p" cx="${f(P[0])}" cy="${f(P[1])}" r="6" fill="${LAV}"/>
        ${label('pL', [P[0] - 10, P[1] + 33], 'P', W)}
        ${label('l1L', add(l1.top, [1, 0.6], 14), 'ℓ₁', LAV, 'start')}${label('l2L', add(l2.top, [0, 1], 22), 'ℓ₂', LAV, 'middle')}${label('l3L', add(l3.top, [-0.6, 1], 18), 'ℓ₃', LAV, 'end')}
        <text data-a="eq" x="455" y="286" text-anchor="end" fill="${TEAL}"><tspan data-fly-src="pa">PA</tspan> = <tspan data-fly-src="pb">PB</tspan> = <tspan data-fly-src="pc">PC</tspan></text>`,
      steps: [['grid', 'fade', 0, 450], ['abc', 'pop', 120, 300], ['abcL', 'fade', 200, 300], ['tri', 'draw', 250, 550],
        ['tk1', 'fade', 750, 250], ['sq1', 'fade', 800, 250], ['l1', 'draw', 800, 450], ['l1L', 'fade', 1100, 250],
        ['tk2', 'fade', 1150, 250], ['sq2', 'fade', 1200, 250], ['l2', 'draw', 1200, 450], ['l2L', 'fade', 1500, 250],
        ['p', 'pop', 1600, 300], ['pL', 'fade', 1650, 250], ['teal', 'draw', 1800, 400], ['eq', 'fade', 2050, 350],
        ['circ', 'draw', 2150, 650], ['tk3', 'fade', 2450, 250], ['sq3', 'fade', 2500, 250], ['l3', 'draw', 2500, 400], ['l3L', 'fade', 2750, 200]],
      end: 2950,
    },
    strip: [
      { svg: mini('6 36', '56 36', '34 5', [31, 30.4]), value: 'inside', label: 'an acute triangle', beat: 'drag-shape' },
      { svg: mini('10 36', '54 36', '10 6', [32, 21]), value: 'midpoint', label: 'a right triangle’s longest side', beat: 'right-circle' },
      { svg: mini('6 34', '56 34', '18 18', [31, 40.3]), value: 'outside', label: 'an obtuse triangle', beat: 'confess' },
    ],
    parts: [
      { title: 'Stones on one circle', beat: 'stonehenge', still: 'concyclic' },
      { title: 'One, two, three stones', beat: 'one-stone', still: 'third-stone' },
      { title: 'Equal distances from P', beat: 'prove-need', still: 'chain' },
      { title: 'The third bisector', beat: 'third-guess', still: 'concurrent' },
      { title: 'Where the circumcenter sits', beat: 'right-guess', still: 'drag-shape' },
      { title: 'Why the midpoint: a rectangle', beat: 'right-need', still: 'right-circle' },
      { title: 'Constructing the circumcircle', beat: 'build-need', still: 'build-3' },
      { title: 'Your turn: OK = 5', beat: 'your-turn', still: 'your-turn-done' },
    ],
    guesses: [
      { beat: 'how-many', q: 'Stones needed to find the center', opts: { two: '2', three: '3', four: '4', all: 'Every stone' }, right: 'three', see: 'three-stones' },
      { beat: 'prove-idea', q: 'Which reason shows PA = PB?', opts: { sas: '△PAM ≅ △PBM by S.A.S.', sss: '△PAM ≅ △PBM by S.S.S.', radii: 'PA and PB are radii of the circle' }, right: 'sas', see: 'sas-ab' },
      { beat: 'third-guess', q: 'Where the third bisector goes', opts: { through: 'Through P too', near: 'Close to P, but missing it', depends: 'It depends on the triangle' }, right: 'through', see: 'third-why' },
      { beat: 'right-guess', q: 'Circumcenter of a right triangle', opts: { inside: 'Inside the triangle', mid: 'On the longest side, at its midpoint', outside: 'Outside the triangle' }, right: 'mid', see: 'drag-shape' },
      { beat: 'right-need', q: 'Equal diagonals that bisect each other', opts: { rect: 'Rectangle', rhombus: 'Rhombus', trap: 'Trapezoid' }, right: 'rect' },
      { beat: 'build-idea', q: 'What to construct first', opts: { pb: 'Perpendicular bisectors of two sides', ab: 'Bisectors of two angles', perp: 'A perpendicular from each corner' }, right: 'pb' },
      { beat: 'your-turn', q: 'Your turn: length of OK', opts: { three: '3', four: '4', five: '5', rt73: '√73 ≈ 8.5' }, right: 'five', see: 'your-turn-why' },
    ],
  };
})();
