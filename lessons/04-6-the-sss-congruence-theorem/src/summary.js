// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof figure: the three given pairs
// of sides of △ABC and △DEF draw in their colors (AB = DE gold, BC = EF pink, AC = DF periwinkle), then the copy △APC is
// built on AC (∡CAP = ∡D teal), BP is drawn, the two isosceles triangles give ∡1 = ∡2 (lavender) and ∡3 = ∡4 (white), and
// the "≅" between △ABC and △DEF flies into the statement. △DEF sits 7 to the right of the lesson's (8), to fit the frame.
(function () {
  const S = 34, X = (x) => +(235 + (x - 3.09) * S).toFixed(1), Y = (y) => +(150 - y * S).toFixed(1);
  const rot = (p, c, deg) => { const r = deg * Math.PI / 180, dx = p[0] - c[0], dy = p[1] - c[1]; return [c[0] + dx * Math.cos(r) - dy * Math.sin(r), c[1] + dx * Math.sin(r) + dy * Math.cos(r)]; };
  const W = { A: [-3, 0], B: [-1.2, 3], C: [2, 0], P: [-1.2, -3] }, mid = [(W.A[0] + W.B[0] + W.C[0]) / 3, (W.A[1] + W.B[1] + W.C[1]) / 3];
  const t = (p) => { const q = rot(p, mid, 20); return [q[0] + 7, q[1]]; };
  Object.assign(W, { D: t(W.A), E: t(W.B), F: t(W.C) });
  const P = {}; for (const k in W) P[k] = [X(W[k][0]), Y(W[k][1])];
  const seg = (a, b) => `M${P[a]} L${P[b]}`;
  // n tick marks across the middle of side ab
  const ticks = (a, b, n) => {
    const [x1, y1] = P[a], [x2, y2] = P[b], L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L, mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
    let d = '';
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 4.5, cx = mx + ux * o, cy = my + uy * o; d += `M${(cx - uy * 6).toFixed(1)} ${(cy + ux * 6).toFixed(1)} L${(cx + uy * 6).toFixed(1)} ${(cy - ux * 6).toFixed(1)}`; }
    return d;
  };
  // n arcs of the angle at v between the rays to p and q, starting at radius r
  const arcs = (v, p, q, r, n) => {
    const [vx, vy] = P[v], u = P[p].map((c, i) => c - P[v][i]), w = P[q].map((c, i) => c - P[v][i]), lu = Math.hypot(...u), lw = Math.hypot(...w);
    const sw = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0;
    let d = '';
    for (let i = 0; i < n; i++) { const R = r + i * 4; d += `M${(vx + u[0] / lu * R).toFixed(1)} ${(vy + u[1] / lu * R).toFixed(1)} A${R} ${R} 0 0 ${sw} ${(vx + w[0] / lw * R).toFixed(1)} ${(vy + w[1] / lw * R).toFixed(1)}`; }
    return d;
  };
  const side = (name, a, b, color, n, w = 3) => `<path data-a="${name}" pathLength="1" d="${seg(a, b)}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" fill="none"/>
        <path data-a="${name}T" d="${ticks(a, b, n)}" stroke="${color}" stroke-width="2" fill="none"/>`;
  const lab = (k, dx, dy) => `<text data-a="${k === 'P' ? 'labP' : 'lab'}" x="${(P[k][0] + dx).toFixed(1)}" y="${(P[k][1] + dy).toFixed(1)}" text-anchor="middle" fill="#FFFFFF" font-style="italic">${k}</text>`;
  const gold = '#F0AC5F', pink = '#EE8FC6', peri = '#8C93F5', teal = '#5CD0B3', lav = '#C08CE8';
  window.LESSON_SUMMARY = {
    key: `<span class="c-gold"><i>AB</i> = <i>DE</i></span>, <span class="c-pink"><i>BC</i> = <i>EF</i></span>, <span class="c-peri"><i>AC</i> = <i>DF</i></span><br>⇒ △<i>ABC</i> <span data-fly="cong"><span class="c-white">≅</span></span> △<i>DEF</i>`,
    keep: [
      'S.S.S.: when the three sides of one triangle equal the three sides of another, pair by pair, the triangles are congruent. No angles are needed.',
      'It is a theorem, not a postulate. The proof builds a copy △<i>APC</i> of △<i>DEF</i> on side <span class="c-peri">AC</span>, joins B to P, and uses two isosceles triangles: <span class="c-lav">∡1 = ∡2</span> and ∡3 = ∡4 add up to ∡ABC = ∡APC.',
      'That is why three straws make a rigid triangle while four straws fold over, and why a kite built of triangle cells keeps its shape.',
      'Three equal angles are not enough: △ION has the angles of △LEG (40°, 60°, 80°) but is 1.6 times as large. The ways to prove triangles congruent are <span class="c-teal">S.A.S., A.S.A. and S.S.S.</span>',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="shade" d="M${P.A} L${P.P} L${P.C} Z" fill="#FFFFFF" fill-opacity="0.1" stroke="none"/>
        ${side('ab', 'A', 'B', gold, 1)}${side('de', 'D', 'E', gold, 1)}
        ${side('bc', 'B', 'C', pink, 2)}${side('ef', 'E', 'F', pink, 2)}
        ${side('ac', 'A', 'C', peri, 3)}${side('df', 'D', 'F', peri, 3)}
        <path data-a="angD" d="${arcs('D', 'F', 'E', 18, 1)}${arcs('A', 'C', 'P', 18, 1)}" stroke="${teal}" stroke-width="2" fill="none"/>
        ${side('ap', 'A', 'P', gold, 1)}${side('pc', 'P', 'C', pink, 2)}
        <path data-a="bp" pathLength="1" d="${seg('B', 'P')}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="a12" d="${arcs('B', 'A', 'P', 22, 2)}${arcs('P', 'B', 'A', 22, 2)}" stroke="${lav}" stroke-width="1.8" fill="none"/>
        <path data-a="a34" d="${arcs('B', 'P', 'C', 32, 3)}${arcs('P', 'C', 'B', 32, 3)}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        ${lab('A', -14, 6)}${lab('B', 0, -12)}${lab('C', 14, 6)}${lab('D', -6, 22)}${lab('E', -8, -10)}${lab('F', 15, 6)}${lab('P', 0, 26)}
        <text data-a="cong" x="242" y="118" text-anchor="middle" fill="#FFFFFF" style="font-size:36px"><tspan data-fly-src="cong">≅</tspan></text>`,
      steps: [['ab', 'draw', 0, 380], ['de', 'draw', 0, 380], ['abT', 'fade', 300, 200], ['deT', 'fade', 300, 200],
        ['bc', 'draw', 380, 380], ['ef', 'draw', 380, 380], ['bcT', 'fade', 680, 200], ['efT', 'fade', 680, 200],
        ['ac', 'draw', 760, 380], ['df', 'draw', 760, 380], ['acT', 'fade', 1060, 200], ['dfT', 'fade', 1060, 200], ['lab', 'fade', 900, 400],
        ['angD', 'pop', 1220, 300], ['ap', 'draw', 1320, 380], ['apT', 'fade', 1600, 200], ['pc', 'draw', 1620, 380], ['pcT', 'fade', 1900, 200],
        ['labP', 'fade', 1500, 300], ['shade', 'fade', 1900, 400], ['bp', 'draw', 2050, 380], ['a12', 'pop', 2350, 300], ['a34', 'pop', 2550, 300],
        ['cong', 'pop', 2600, 400]],
      end: 3000,
    },
    strip: [
      { svg: `<path d="M8 38 L56 38 L21 7 Z"/><path d="M8 38 L56 38" stroke="${gold}"/><path d="M8 38 L21 7" stroke="${pink}"/><path d="M15.4 38 A7.4 7.4 0 0 0 11 31.2" stroke="${teal}" stroke-width="1.8"/>`, value: 'S.A.S.', label: 'two sides and the angle between', beat: 'three-ways' },
      { svg: `<path d="M8 38 L56 38 L21 7 Z"/><path d="M8 38 L56 38" stroke="${gold}"/><path d="M15.4 38 A7.4 7.4 0 0 0 11 31.2" stroke="${teal}" stroke-width="1.8"/><path d="M48.6 38 A7.4 7.4 0 0 1 50.5 33.1" stroke="${lav}" stroke-width="1.8"/>`, value: 'A.S.A.', label: 'two angles and the side between', beat: 'three-ways' },
      { svg: `<path d="M8 38 L56 38" stroke="${gold}"/><path d="M56 38 L21 7" stroke="${pink}"/><path d="M21 7 L8 38" stroke="${peri}"/>`, value: 'S.S.S.', label: 'three pairs of sides, proved here', beat: 'theorem' },
      { svg: '<path d="M4 38 L30 38 L11.1 21.5 Z" stroke-width="2"/><path d="M28 38 L60 38 L36.7 17.7 Z" stroke-width="2"/><path d="M4 40 L60 16 M4 16 L60 40" stroke="#888888" stroke-width="1.5"/>', value: 'three angles', label: 'not enough: sizes can differ', beat: 'aaa-guess' },
    ],
    parts: [
      { title: 'Triangles don’t fold', beat: 'kite', still: 'push' },
      { title: 'A claim that needs a proof', beat: 'claim', still: 'sss-name' },
      { title: 'Build a copy of △DEF on AC', beat: 'setup', still: 'apc-guess' },
      { title: 'Two isosceles triangles', beat: 'ab-ap', still: 'angles-34' },
      { title: 'Add the angles, then S.A.S.', beat: 'add', still: 'sas-again' },
      { title: 'Any triangle works', beat: 'any-shape', still: 'theorem' },
      { title: 'Angles alone are not enough', beat: 'aaa-fig', still: 'three-ways' },
      { title: 'Your turn: the midpoint of OD', beat: 'hord-fig', still: 'midpoint' },
    ],
    guesses: [
      { beat: 'hold-guess', q: 'Which straw frame keeps its shape?', opts: { tri: 'The triangle', sq: 'The square', both: 'Both', neither: 'Neither' }, right: 'tri', see: 'push' },
      { beat: 'apc-guess', q: 'Reason for △APC ≅ △DEF', opts: { sas: 'S.A.S.', asa: 'A.S.A.', sss: 'S.S.S.' }, right: 'sas' },
      { beat: 'angles-12', q: 'In isosceles △ABP: ∡1 and ∡2', opts: { eq12: '∡1 = ∡2', eqA: '∡1 = ∡BAP', nothing: 'Nothing yet' }, right: 'eq12' },
      { beat: 'final-guess', q: 'Reason for △ABC ≅ △DEF', opts: { third: 'Third Triangle Theorem', sas: 'S.A.S. Postulate', refl: 'Reflexive property' }, right: 'third' },
      { beat: 'aaa-guess', q: 'Same three angles: congruent to △LEG?', opts: { yes: 'Yes', notnec: 'Not necessarily' }, right: 'notnec' },
      { beat: 'your-turn', q: 'Your turn: must E be the midpoint of OD?', opts: { yes: 'Yes, it must be', no: 'No', cant: 'Can\'t tell without measuring' }, right: 'yes', see: 'your-turn-why' },
    ],
  };
})();
