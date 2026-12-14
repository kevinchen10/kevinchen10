// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the canyon map from above: AD (pink,
// dashed) runs across to the drive-in and can't be measured; the riders count strides from A to B and on to C (CB = BA,
// gold), the second turns straight away from the edge at C and rides to E, where his line of sight through B reaches D;
// the vertical angles at B are teal. CE, which they can ride, comes out as long as AD; "AD" and "CE" fly into the statement.
(function () {
  const s = 28, X = (x) => +(313.4 + s * x).toFixed(1), Y = (y) => +(151.4 - s * y).toFixed(1), P = (p) => `${X(p[0])} ${Y(p[1])}`;
  const A = [0, 0], B = [-3, 0], C = [-6, 0], D = [0, 4.5], E = [-6, -4.5];
  const FAR = [[-7.6, 3.72], [-6.4, 3.86], [-5.3, 3.7], [-4.1, 3.9], [-2.9, 3.74], [-1.7, 3.88], [-0.6, 3.72], [0.6, 3.86], [1.4, 3.75], [2.0, 3.84]];
  const farY = (x) => { for (let k = 1; k < FAR.length; k++) if (x <= FAR[k][0]) { const [p, q] = [FAR[k - 1], FAR[k]]; return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); } return FAR[FAR.length - 1][1]; };
  // hachures: the near edge's point into the canyon, the far rim's point back down (as on the lesson's map)
  const hach = [];
  for (let x = -7.4; x < 1.9; x += 0.42) {
    hach.push(`M${P([x, 0.08])} L${P([x + 0.1, 0.4])}`);
    const y = farY(x);
    hach.push(`M${P([x, y - 0.08])} L${P([x + 0.1, y - 0.4])}`);
  }
  // stride marks, half a unit apart, beside each ride
  const dots = (p, q, off) => {
    const n = Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.5), out = [];
    for (let k = 0; k < n; k++) { const t = (k + 0.5) / n; out.push(`<circle cx="${X(p[0] + (q[0] - p[0]) * t + off[0])}" cy="${Y(p[1] + (q[1] - p[1]) * t + off[1])}" r="1.8"/>`); }
    return out.join('');
  };
  const ring = '<circle r="6" fill="#000000" stroke="#FFFFFF" stroke-width="2"/>';
  const lab = (t, x, y, o = '') => `<text x="${x}" y="${y}" fill="#FFFFFF" font-style="italic" ${o}>${t}</text>`;
  // (each ring also rests where its ride ends: the summary drops the animations once the intro is over)
  // the vertical angles at B: BA to BD above the edge, BC to BE below it (the same turn, half a turn apart)
  const deg = Math.atan2(D[1] - B[1], D[0] - B[0]), r = 18, bx = X(B[0]), by = Y(B[1]);
  const ex = +(r * Math.cos(deg)).toFixed(1), ey = +(r * Math.sin(deg)).toFixed(1);
  const arcs = `M${bx + r} ${by} A${r} ${r} 0 0 0 ${bx + ex} ${by - ey} M${bx - r} ${by} A${r} ${r} 0 0 0 ${bx - ex} ${by + ey}`;
  const midAD = Y(2.25), midCE = Y(-2.25);
  window.LESSON_SUMMARY = {
    key: '<span class="c-white">△<i>ABD</i> ≅ △<i>CBE</i></span>, so <span data-fly="ad"><span class="c-pink"><i>AD</i></span></span> <span class="c-pink">=</span> <span data-fly="ce"><span class="c-pink"><i>CE</i></span></span>',
    keep: [
      'Corresponding parts of congruent triangles are equal. Once △ABD ≅ △CBE, the matching sides <span class="c-pink">AD</span> and <span class="c-pink">CE</span> (1st and 3rd letters of each name) are equal.',
      'To prove two parts equal, put them in two triangles, prove the triangles congruent with S.A.S. or A.S.A., then read the parts off. The postulates go from equal parts to congruent triangles; corresponding parts go back.',
      'A congruent copy you can reach measures a distance you can’t: the cowboys rode <span class="c-pink">CE</span> to learn <span class="c-pink">AD</span>, and the friends measured <span class="c-peri">L′K′</span> for the lake’s <span class="c-peri">LK</span>.',
      'Third Triangle Theorem: two triangles congruent to a third triangle are congruent to each other.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="hach" d="${hach.join('')}" stroke="#888888" stroke-width="1" fill="none"/>
        <path data-a="edge" pathLength="1" d="M${P([-7.6, 0])} L${P([2.0, 0])}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path data-a="edge" pathLength="1" d="M${FAR.map(P).join(' L')}" stroke="#FFFFFF" stroke-width="2" stroke-linejoin="round" fill="none"/>
        <g data-a="labs">${lab('ℓ', X(2.0) + 8, Y(0) + 6)}${lab('A', X(0) + 6, Y(0) + 22)}${lab('D', X(0.7) + 10, Y(4.5) + 6)}</g>
        <path data-a="screen" d="M${P([-0.7, 4.4])} L${P([0.7, 4.4])} L${P([0.7, 4.62])} L${P([-0.7, 4.62])} Z" stroke="#FFFFFF" stroke-width="2" fill="rgba(255,255,255,0.35)"/>
        <path data-a="AD" d="M${P(A)} L${P([0, 4.4])}" stroke="#EE8FC6" stroke-width="2.5" stroke-dasharray="7 6" fill="none"/>
        <path data-a="sqA" d="M${X(0) - 12} ${Y(0)} V${Y(0) - 12} H${X(0)}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <text data-a="adL" x="${X(0) + 12}" y="${midAD + 6}" fill="#EE8FC6"><tspan data-fly-src="ad" font-style="italic">AD</tspan> = ?</text>
        <path data-a="AB" pathLength="1" d="M${P(A)} L${P(B)}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="BC" pathLength="1" d="M${P(B)} L${P(C)}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <g data-a="st1" fill="#FFFFFF">${dots(A, B, [0, -0.3])}</g>
        <g data-a="st2" fill="#FFFFFF">${dots(B, C, [0, -0.3])}</g>
        <g data-a="tk" stroke="#F0AC5F" stroke-width="2.5"><path d="M${X(-1.5)} ${Y(0) - 7} V${Y(0) + 7}"/><path d="M${X(-4.5)} ${Y(0) - 7} V${Y(0) + 7}"/></g>
        <g data-a="labs2">${lab('B', bx + 2, by + 29)}${lab('C', X(-6) - 30, Y(0) + 17)}</g>
        <path data-a="sqC" d="M${X(-6) + 12} ${Y(0)} V${Y(0) + 12} H${X(-6)}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <path data-a="CE" pathLength="1" d="M${P(C)} L${P(E)}" stroke="#EE8FC6" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <g data-a="st3" fill="#FFFFFF">${dots(C, E, [-0.3, 0])}</g>
        <path data-a="sight" pathLength="1" d="M${P(E)} L${P([0, 4.4])}" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path data-a="arcs" d="${arcs}" stroke="#5CD0B3" stroke-width="2.5" fill="none"/>
        ${lab('E', X(-6) - 30, Y(-4.5) + 8).replace('<text', '<text data-a="eL"')}
        <text data-a="ceL" x="${X(-6) - 22}" y="${midCE + 6}" text-anchor="end" fill="#EE8FC6"><tspan data-fly-src="ce" font-style="italic">CE</tspan> = 9 strides</text>
        <g data-a="eq" stroke="#EE8FC6" stroke-width="2"><path d="M${X(0) - 7} ${midAD - 3} H${X(0) + 7} M${X(0) - 7} ${midAD + 3} H${X(0) + 7}"/><path d="M${X(-6) - 7} ${midCE - 3} H${X(-6) + 7} M${X(-6) - 7} ${midCE + 3} H${X(-6) + 7}"/></g>
        <g data-a="riders">
          <g data-a="r1" data-from="${X(0.55)} ${Y(0)}" data-to="${X(-3)} ${Y(0)}" transform="translate(${X(-3)} ${Y(0)})">${ring}</g>
          <g data-a="r2down" data-from="0 0" data-to="0 ${Y(-4.5) - Y(0)}" transform="translate(0 ${Y(-4.5) - Y(0)})"><g data-a="r2" data-from="${P(A)}" data-to="${P(C)}" transform="translate(${P(C)})">${ring}</g></g>
        </g>`,
      steps: [['edge', 'draw', 0, 450], ['hach', 'fade', 200, 350], ['screen', 'fade', 350, 300], ['labs', 'fade', 350, 300], ['riders', 'fade', 350, 300],
        ['AD', 'fade', 600, 350], ['sqA', 'fade', 650, 250], ['adL', 'fade', 750, 300],
        ['r1', 'move', 900, 600], ['AB', 'draw', 900, 600], ['st1', 'fade', 900, 600], ['r2', 'move', 900, 1100], ['BC', 'draw', 1450, 550], ['st2', 'fade', 1450, 550],
        ['labs2', 'fade', 1500, 300], ['tk', 'pop', 1950, 250], ['sqC', 'fade', 1950, 250],
        ['r2down', 'move', 2050, 550], ['CE', 'draw', 2050, 550], ['st3', 'fade', 2050, 550], ['eL', 'fade', 2500, 250],
        ['sight', 'draw', 2500, 350], ['arcs', 'fade', 2750, 250], ['ceL', 'fade', 2650, 300], ['eq', 'pop', 2800, 200]],
      end: 3000,
    },
    parts: [
      { title: 'How far across the canyon?', beat: 'canyon', still: 'across' },
      { title: 'Riding out a copy', beat: 'ride1', still: 'stop-e' },
      { title: '△ABD ≅ △CBE by A.S.A.', beat: 'two-tri', still: 'vertical' },
      { title: 'Congruent, so AD = CE', beat: 'cpct', still: 'def-read' },
      { title: 'The proof, row by row', beat: 'proof-given', still: 'proof-p2' },
      { title: 'Third Triangle Theorem', beat: 'third-setup', still: 'third-name' },
      { title: 'Proving CA ⊥ HD', beat: 'kite-fig', still: 'kite-right' },
      { title: 'Your turn: the lake', beat: 'lake-fig', still: 'lake-proof' },
    ],
    guesses: [
      { beat: 'which-dist', q: 'Which segment should equal AD?', opts: { CE: 'CE', BE: 'BE', CB: 'CB' }, right: 'CE' },
      { beat: 'post-guess', q: 'Postulate for △ABD ≅ △CBE', opts: { sas: 'S.A.S.', asa: 'A.S.A.' }, right: 'asa' },
      { beat: 'step8-guess', q: 'Reason for row 8, AD = CE', opts: { cpct: 'Corresponding parts of congruent triangles are equal', asa: 'A.S.A. Postulate', given: 'Given' }, right: 'cpct' },
      { beat: 'third-guess', q: 'Must △ABC ≅ △DEF?', opts: { yes: 'Yes, always', no: 'No', cant: 'Can’t tell' }, right: 'yes', see: 'third-why' },
      { beat: 'kite-angles', q: 'What we know about ∠1 and ∠2', opts: { eq: '∡1 = ∡2', ninety: '∡1 + ∡2 = 90°', nothing: 'Nothing yet' }, right: 'eq' },
      { beat: 'your-turn', q: 'Your turn: how to find LK', opts: { copy: 'Each walks on past P as far again; measure between them', add: 'Add the two walks: LK = LP + PK', angle: 'Measure the angle at P' }, right: 'copy', see: 'lake-proof' },
    ],
  };
})();
