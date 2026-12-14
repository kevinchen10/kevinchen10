// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof figure as the lesson draws it:
// triangle ABC with AB extended to D, gold ∡A and teal ∡C (the remote interior angles), pink exterior ∡CBD; then the half
// turn about M, the midpoint of CB: line A through M on to P, join B to P, and the teal copy ∡CBP sits inside ∡CBD with
// lavender ∡PBD beside it. "∡CBD", "∡A" and "∡C" fly into the inequality.
(function () {
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', TEAL = '#5CD0B3', LAV = '#C08CE8', WHITE = '#FFFFFF';
  const mA = (s, c) => `<span class="c-${c}">∡${s}</span>`;
  // the proof figure in pixels: 40 px to a unit, the ground at y = 255
  const A = [35, 255], B = [275, 255], D = [435, 255], C = [135, 79];
  const M = [(C[0] + B[0]) / 2, (C[1] + B[1]) / 2], P = [2 * M[0] - A[0], 2 * M[1] - A[1]];
  const f = (n) => Math.round(n * 10) / 10;
  const pt = (p) => `${f(p[0])} ${f(p[1])}`;
  const unit = (v, p) => { const dx = p[0] - v[0], dy = p[1] - v[1], L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
  const on = (v, u, r) => [v[0] + u[0] * r, v[1] + u[1] * r];
  // the arc at v from ray v→a to ray v→b, radius r (always under 180°)
  const arcEnds = (v, a, b, r) => {
    const u = unit(v, a), w = unit(v, b), sweep = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0;
    return { p: on(v, u, r), q: on(v, w, r), sweep };
  };
  const arc = (v, a, b, r) => { const e = arcEnds(v, a, b, r); return `M${pt(e.p)} A${r} ${r} 0 0 ${e.sweep} ${pt(e.q)}`; };
  const wedge = (v, a, b, r) => { const e = arcEnds(v, a, b, r); return `M${pt(v)} L${pt(e.p)} A${r} ${r} 0 0 ${e.sweep} ${pt(e.q)} Z`; };
  // tick marks across segment pq at its middle: n of them
  const ticks = (p, q, n, at = 0.5) => {
    const u = unit(p, q), nn = [-u[1], u[0]], c = [p[0] + (q[0] - p[0]) * at, p[1] + (q[1] - p[1]) * at];
    let s = '';
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 5, m = on(c, u, o);
      s += `M${pt(on(m, nn, -6))} L${pt(on(m, nn, 6))}`;
    }
    return s;
  };
  const dot = (p, name) => `<circle data-a="${name}" cx="${f(p[0])}" cy="${f(p[1])}" r="4.5" fill="${WHITE}"/>`;
  const lbl = (x, y, s, name = 'names') => `<text data-a="${name}" x="${x}" y="${y}" text-anchor="middle" fill="${WHITE}" font-size="16">${s}</text>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="ext">${mA('CBD', 'pink')}</span> &gt; <span data-fly="a">${mA('A', 'gold')}</span> and ${mA('CBD', 'pink')} &gt; <span data-fly="c">${mA('C', 'teal')}</span>`,
    keep: [
      `An <span class="c-pink">exterior angle</span> makes a linear pair with an angle of the triangle, so the two add to 180°. A triangle has six, two at each corner, and the two at one corner are equal: they are vertical angles.`,
      `The Exterior Angle Theorem: an <span class="c-pink">exterior angle</span> is larger than both of its remote interior angles, the angles at the two far corners (${mA('A', 'gold')} and ${mA('C', 'teal')} for ${mA('CBD', 'pink')}).`,
      `Why: a half turn about M, the midpoint of CB, copies ${mA('C', 'teal')} to ${mA('CBP', 'teal')} inside ${mA('CBD', 'pink')} (S.A.S.), and a whole is greater than its part. A half turn about the midpoint of AB does the same for ${mA('A', 'gold')}.`,
      `It gives a limit, not a size. In triangle JUD, (3<i>x</i>&nbsp;−&nbsp;4)&nbsp;+&nbsp;(<i>x</i>&nbsp;+&nbsp;40)&nbsp;=&nbsp;180 gives <i>x</i>&nbsp;=&nbsp;36, so ${mA('JDE', 'pink')}&nbsp;=&nbsp;104°, and all we know is ${mA('U', 'gold')}&nbsp;&lt;&nbsp;104°.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="wA" d="${wedge(A, B, C, 30)}" fill="${GOLD}" fill-opacity="0.18" stroke="none"/>
        <path data-a="wC" d="${wedge(C, A, B, 30)}" fill="${TEAL}" fill-opacity="0.18" stroke="none"/>
        <path data-a="wB" d="${wedge(B, C, D, 44)}" fill="${PINK}" fill-opacity="0.14" stroke="none"/>
        <path data-a="tri" pathLength="1" d="M${pt(A)} L${pt(B)} L${pt(C)} Z" stroke="${WHITE}" stroke-width="2.5" stroke-linejoin="round" fill="none"/>
        <path data-a="bd" pathLength="1" d="M${pt(B)} L${pt(D)}" stroke="${WHITE}" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="ap" pathLength="1" d="M${pt(A)} L${pt(P)}" stroke="${WHITE}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path data-a="bp" pathLength="1" d="M${pt(B)} L${pt(P)}" stroke="${WHITE}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path data-a="ticks" d="${ticks(C, M, 1)}${ticks(M, B, 1)}${ticks(A, M, 2)}${ticks(M, P, 2)}" stroke="${WHITE}" stroke-width="1.6" fill="none"/>
        <path data-a="aA" pathLength="1" d="${arc(A, B, C, 30)}" stroke="${GOLD}" stroke-width="2.5" fill="none"/>
        <path data-a="aC" pathLength="1" d="${arc(C, A, B, 30)}" stroke="${TEAL}" stroke-width="2.5" fill="none"/>
        <path data-a="aB" pathLength="1" d="${arc(B, C, D, 44)}" stroke="${PINK}" stroke-width="2.5" fill="none"/>
        <g data-a="copy"><path d="${wedge(B, C, P, 30)}" fill="${TEAL}" fill-opacity="0.4" stroke="none"/><path d="${arc(B, C, P, 30)}" stroke="${TEAL}" stroke-width="2.5" fill="none"/></g>
        <g data-a="rest"><path d="${wedge(B, P, D, 30)}" fill="${LAV}" fill-opacity="0.3" stroke="none"/><path d="${arc(B, P, D, 30)}" stroke="${LAV}" stroke-width="2.5" fill="none"/></g>
        ${dot(A, 'pts')}${dot(B, 'pts')}${dot(C, 'pts')}${dot(D, 'pts')}${dot(M, 'mPt')}${dot(P, 'pPt')}
        ${lbl(20, 262, 'A')}${lbl(275, 280, 'B')}${lbl(135, 64, 'C')}${lbl(435, 280, 'D')}${lbl(f(M[0]) + 4, f(M[1]) - 12, 'M', 'mL')}${lbl(f(P[0]) + 12, f(P[1]) - 8, 'P', 'pL')}
        <text data-a="angA" x="72" y="280" text-anchor="middle" fill="${GOLD}" font-size="16"><tspan data-fly-src="a">∡A</tspan></text>
        <text data-a="angC" x="106" y="100" text-anchor="end" fill="${TEAL}" font-size="16"><tspan data-fly-src="c">∡C</tspan></text>
        <text data-a="angB" x="330" y="202" fill="${PINK}" font-size="16"><tspan data-fly-src="ext">∡CBD</tspan></text>
        <text data-a="cpL" x="222" y="228" text-anchor="end" fill="${TEAL}" font-size="14">copy of ∡C</text>`,
      steps: [['tri', 'draw', 0, 800], ['bd', 'draw', 550, 450], ['pts', 'pop', 300, 350], ['names', 'fade', 500, 400],
        ['wA', 'fade', 900, 400], ['aA', 'draw', 900, 400], ['angA', 'fade', 1050, 300],
        ['wC', 'fade', 1050, 400], ['aC', 'draw', 1050, 400], ['angC', 'fade', 1200, 300],
        ['wB', 'fade', 1250, 400], ['aB', 'draw', 1250, 450], ['angB', 'fade', 1450, 300],
        ['mPt', 'pop', 1650, 300], ['mL', 'fade', 1700, 300], ['ap', 'draw', 1750, 550], ['ticks', 'fade', 2050, 300],
        ['pPt', 'pop', 2250, 300], ['pL', 'fade', 2250, 300], ['bp', 'draw', 2300, 350],
        ['copy', 'pop', 2550, 350], ['cpL', 'fade', 2600, 300], ['rest', 'fade', 2650, 300]],
      end: 2950,
    },
    parts: [
      { title: 'Two watchers, one flying object', beat: 'ufo', still: 'sight-angles' },
      { title: 'Exterior angles, six in all', beat: 'triangle', still: 'all-six' },
      { title: 'Remote interior angles', beat: 'remote' },
      { title: 'A copy of ∠C by a half turn', beat: 'proof-figure', still: 'join' },
      { title: 'Proving ∡CBD > ∡C', beat: 'vertical', still: 'proof-table' },
      { title: 'The other half: ∡A', beat: 'confess', still: 'vertical-swap' },
      { title: 'Acute, right or obtuse', beat: 'any-kind', still: 'reshape' },
      { title: 'Your turn: triangle JUD', beat: 'jud', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'always', q: 'Does ∠2 stay bigger than ∠1?', opts: { yes: 'Yes, ∠2 stays bigger', catch: 'No, ∠1 catches up', equal: 'No, they become equal' }, right: 'yes', see: 'resolve' },
      { beat: 'per-vertex', q: 'Exterior angles at one corner', opts: { n1: '1', n2: '2', n3: '3' }, right: 'n2' },
      { beat: 'all-six', q: 'Exterior angles of a triangle in all', opts: { n3: '3', n6: '6', n9: '9' }, right: 'n6' },
      { beat: 'which-move', q: 'Move that carries ∠C to B', opts: { slide: 'Slide it across', fold: 'Fold it over', spin: 'Spin the triangle half a turn' }, right: 'spin' },
      { beat: 'sas', q: 'Rule for △ACM ≅ △PBM', opts: { sas: 'S.A.S.', asa: 'A.S.A.', sss: 'S.S.S.' }, right: 'sas' },
      { beat: 'whole-guess', q: 'Why ∡CBD > ∡CBP', opts: { whole: 'Whole greater than its part', trans: 'Transitive', three: 'Three possibilities' }, right: 'whole' },
      { beat: 'other-guess', q: 'The line that builds Q', opts: { an: 'From A through N', cb: 'From C through B', cn: 'From C through N' }, right: 'cn' },
      { beat: 'your-turn', q: 'Your turn: what about ∠U?', opts: { less: '∡U &lt; 104°', eq76: '∡U = 76°', more: '∡U &gt; 104°' }, right: 'less', see: 'your-turn-why' },
    ],
  };
})();
