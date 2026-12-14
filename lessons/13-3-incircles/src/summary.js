// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's main triangle ABC: the
// gold bisectors of ∠A and ∠B cross at P, the third bisector passes through P too, the teal perpendiculars PD, PE, PF
// come out equal, and the white incircle through D, E and F follows; "P" and "PD = PE = PF" fly into the statement.
(function () {
  const A = [48, 266], B = [404, 266], C = [244, 24];
  const f1 = (n) => +n.toFixed(1), pt = (p) => `${f1(p[0])} ${f1(p[1])}`;
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const a = dist(B, C), b = dist(C, A), c = dist(A, B), s = a + b + c;
  const P = [(a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s];
  const foot = (p, u, v) => {
    const d = [v[0] - u[0], v[1] - u[1]], t = ((p[0] - u[0]) * d[0] + (p[1] - u[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return [u[0] + t * d[0], u[1] + t * d[1]];
  };
  const D = foot(P, C, A), E = foot(P, A, B), F = foot(P, B, C), r = dist(P, E);
  // where the bisector from V meets the opposite side UW: it splits UW in the ratio of the sides next to V
  const cut = (V, U, W) => { const k = dist(V, U) / (dist(V, U) + dist(V, W)); return [U[0] + (W[0] - U[0]) * k, U[1] + (W[1] - U[1]) * k]; };
  const bis = (V, U, W) => `M${pt(V)} L${pt(cut(V, U, W))}`;
  // a right-angle mark at foot f: one leg along the side toward Q, the other toward P
  const sq = (f, Q, n = 10) => {
    const u = (T) => { const l = dist(f, T); return [(T[0] - f[0]) / l * n, (T[1] - f[1]) / l * n]; };
    const x = u(Q), y = u(P);
    return `M${pt([f[0] + x[0], f[1] + x[1]])} L${pt([f[0] + x[0] + y[0], f[1] + x[1] + y[1]])} L${pt([f[0] + y[0], f[1] + y[1]])}`;
  };
  const dot = (Q, k, rr = 4.5, fill = '#FFFFFF') => `<circle data-a="${k}" cx="${f1(Q[0])}" cy="${f1(Q[1])}" r="${rr}" fill="${fill}"/>`;
  const name = (Q, t, dx, dy) => `<text x="${f1(Q[0] + dx)}" y="${f1(Q[1] + dy)}" text-anchor="middle" fill="#FFFFFF">${t}</text>`;
  window.LESSON_SUMMARY = {
    key: `The <span class="c-gold">angle bisectors</span> meet at the <span class="c-gold">incenter</span> <span data-fly="P"><span class="c-gold">P</span></span>, and <span data-fly="eq"><span class="c-teal">PD = PE = PF</span></span>&nbsp;=&nbsp;radius`,
    keep: [
      'An <b>incircle</b> touches every side of a polygon. In a triangle its center, the <span class="c-gold">incenter</span> P, is where the three <span class="c-gold">angle bisectors</span> meet, and it is always inside.',
      'P is equally far from all three sides, <span class="c-teal">PD&nbsp;=&nbsp;PE&nbsp;=&nbsp;PF</span>, and that distance is the radius. To construct the incircle, bisect two angles to find P, then open the compass from P to the foot of a perpendicular to a side.',
      'From each corner the two tangent segments are equal. So in △AIO, with pieces 3, 2 and 5, the perimeter is 2 · (3 + 2 + 5) = 20, not 10.',
      'A four-sided shape has an incircle only when its four <span class="c-gold">angle bisectors</span> meet at one point. Among parallelograms, only a rhombus does.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="tri" pathLength="1" d="M${pt(A)} L${pt(B)} L${pt(C)} Z" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" fill="none"/>
        ${dot(A, 'corners')}${dot(B, 'corners')}${dot(C, 'corners')}
        <g data-a="cnames">${name(A, 'A', -16, 8)}${name(B, 'B', 16, 8)}${name(C, 'C', 0, -9)}</g>
        <path data-a="bisA" pathLength="1" d="${bis(A, B, C)}" stroke="#F0AC5F" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="bisB" pathLength="1" d="${bis(B, C, A)}" stroke="#F0AC5F" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="bisC" pathLength="1" d="${bis(C, A, B)}" stroke="#F0AC5F" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="perp" pathLength="1" d="M${pt(P)} L${pt(D)}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="perp" pathLength="1" d="M${pt(P)} L${pt(E)}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="perp" pathLength="1" d="M${pt(P)} L${pt(F)}" stroke="#5CD0B3" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="${sq(D, A)} ${sq(E, B)} ${sq(F, C)}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        ${dot(D, 'feet', 3.5)}${dot(E, 'feet', 3.5)}${dot(F, 'feet', 3.5)}
        <g data-a="fnames">${name(D, 'D', -13, -6)}${name(E, 'E', 0, 24)}${name(F, 'F', 14, -6)}</g>
        <circle data-a="inc" pathLength="1" cx="${f1(P[0])}" cy="${f1(P[1])}" r="${f1(r)}" stroke="#FFFFFF" stroke-width="2" fill="none" transform="rotate(${f1(Math.atan2(D[1] - P[1], D[0] - P[0]) * 180 / Math.PI)} ${pt(P)})"/>
        ${dot(P, 'P', 6, '#F0AC5F')}
        <text data-a="Pname" x="${f1(P[0] - 14)}" y="${f1(P[1] + 22)}" text-anchor="middle" fill="#F0AC5F"><tspan data-fly-src="P">P</tspan></text>
        <text data-a="eqL" x="100" y="62" text-anchor="middle" fill="#5CD0B3"><tspan data-fly-src="eq">PD = PE = PF</tspan></text>`,
      steps: [['tri', 'draw', 0, 600], ['corners', 'pop', 300, 300], ['cnames', 'fade', 400, 300],
        ['bisA', 'draw', 650, 450], ['bisB', 'draw', 850, 450], ['P', 'pop', 1250, 300], ['Pname', 'fade', 1300, 300],
        ['bisC', 'draw', 1450, 400], ['perp', 'draw', 1800, 450], ['sq', 'fade', 2100, 250], ['feet', 'pop', 2100, 250],
        ['fnames', 'fade', 2150, 300], ['eqL', 'fade', 2300, 350], ['inc', 'draw', 2350, 600]],
      end: 2950,
    },
    parts: [
      { title: 'Circles inside rhombuses', beat: 'atoms', still: 'atom-diagram' },
      { title: 'Equally far from three sides', beat: 'triangle-first', still: 'equal-explore' },
      { title: 'Bisectors give PD = PE = PF', beat: 'two-sides-guess', still: 'chain' },
      { title: 'Every triangle has an incircle', beat: 'third-guess', still: 'corollary-card' },
      { title: 'The incenter is always inside', beat: 'outside-guess', still: 'drag-inc' },
      { title: 'Constructing the incircle', beat: 'build-need', still: 'build-4' },
      { title: 'Your turn: perimeter of △AIO', beat: 'your-turn', still: 'your-turn-sum' },
      { title: 'Which four-sided shapes?', beat: 'rhombus', still: 'rhombus-why' },
    ],
    guesses: [
      { beat: 'hook-q', q: 'Can every four-sided shape hold an incircle?', opts: { any: 'Yes, any of them', some: 'Only some of them', none: 'Only rhombuses can' }, right: 'some', see: 'rhombus' },
      { beat: 'two-sides-guess', q: 'Points equally far from AB and AC', opts: { bis: 'On the ray that bisects ∠A', pbis: 'On the perpendicular bisector of BC', mid: 'On the line from A to BC’s midpoint' }, right: 'bis', see: 'bis-a' },
      { beat: 'third-guess', q: 'Does CP bisect ∠C?', opts: { yes: 'Yes, in every triangle', this: 'Only in this triangle', no: 'No, it misses slightly' }, right: 'yes', see: 'hl' },
      { beat: 'outside-guess', q: 'Can the incenter be outside?', opts: { obtuse: 'Yes, when the triangle is obtuse', right: 'Only on a right triangle’s side', never: 'No, never' }, right: 'never', see: 'drag-inc' },
      { beat: 'build-idea', q: 'How to get the incircle’s radius', opts: { perp: 'Drop a perpendicular from P to a side', corner: 'Open from P to a corner', mid: 'Open from P to a side’s midpoint' }, right: 'perp' },
      { beat: 'your-turn', q: 'Your turn: perimeter of △AIO', opts: { n10: '10', n15: '15', n20: '20', n30: '30' }, right: 'n20', see: 'your-turn-why' },
    ],
  };
})();
