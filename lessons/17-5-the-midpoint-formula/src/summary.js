// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's slanted proof figure:
// P₁(2, 1), M(6, 4), P₂(10, 7) at 30 px to a unit, the two equal periwinkle halves, the right triangles through U and V with
// their gold runs, the drops to the feet R, S, T, the runs copied down as RS = ST, then the gold x's and pink y's, which fly
// into the formula.
(function () {
  const x1 = '<i>x</i><sub>1</sub>', x2 = '<i>x</i><sub>2</sub>', y1 = '<i>y</i><sub>1</sub>', y2 = '<i>y</i><sub>2</sub>';
  const fly = (w, html) => `<span data-fly="${w}">${html}</span>`;
  const O = [60, 250], u = 30;
  const P = (x, y) => [O[0] + x * u, O[1] - y * u];
  const P1 = P(2, 1), M = P(6, 4), P2 = P(10, 7), U = P(2, 4), V = P(6, 7), R = P(2, 0), S = P(6, 0), T = P(10, 0);
  const grid = [];
  for (let x = O[0]; x <= 450; x += u) grid.push(`M${x} 10 V280`);
  for (let y = O[1] + u; y >= 10; y -= u) grid.push(`M30 ${y} H450`);
  const L = (a, b) => `M${a} L${b}`;
  const tick = (m) => `M${m[0] + 4.2} ${m[1] + 5.6} L${m[0] - 4.2} ${m[1] - 5.6}`;
  const t = (a, x, y, s, fill, o = '') => `<text data-a="${a}" x="${x}" y="${y}" fill="${fill}"${o}>${s}</text>`;
  const sub = (v, n) => `<tspan font-style="italic">${v}</tspan>${n}`;
  window.LESSON_SUMMARY = {
    key: `M = <span style="font-size:1.5em">(</span><span class="s-frac"><span class="c-gold">${fly('x1', x1)} + ${fly('x2', x2)}</span><span>2</span></span>, <span class="s-frac"><span class="c-pink">${fly('y1', y1)} + ${fly('y2', y2)}</span><span>2</span></span><span style="font-size:1.5em">)</span>`,
    keep: [
      `The midpoint of P<sub>1</sub>(<span class="c-gold">${x1}</span>, <span class="c-pink">${y1}</span>) and P<sub>2</sub>(<span class="c-gold">${x2}</span>, <span class="c-pink">${y2}</span>) averages the ends: average the <span class="c-gold">x</span>’s, average the <span class="c-pink">y</span>’s. The wire from A(0, 0) to B(<span class="c-gold">54</span>, <span class="c-pink">45</span>) has its midpoint at <span class="c-teal">(27, 22.5)</span>.`,
      `Why it works: on one line, <span class="c-peri">P<sub>1</sub>M = MP<sub>2</sub></span> becomes <span class="c-gold"><i>x</i> − ${x1} = ${x2} − <i>x</i></span>. On a slant, AAS-congruent triangles and two rectangles copy the equal halves down to the x-axis as <span class="c-gold">RS = ST</span>.`,
      'Halving one end’s coordinates gives the midpoint only when the other end is (0, 0). From (3, −6) to (4, −7), the midpoint is <span class="c-teal">(3.5, −6.5)</span>, not (2, −3.5).',
      'Given the midpoint and one end, take the step from that end to the midpoint once more: E(5, −4) to C(1, −2) is 4 left and 2 up, so F is <span class="c-teal">(−3, 0)</span>.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="axes" pathLength="1" d="M30 ${O[1]} H448 M${O[0]} 282 V12" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <path data-a="axisEnds" d="M440 ${O[1] - 5} L448 ${O[1]} L440 ${O[1] + 5} M${O[0] - 5} 20 L${O[0]} 12 L${O[0] + 5} 20" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        ${t('axisEnds', 44, 266, 'O', '#FFFFFF', ' font-size="13"')}
        <path data-a="ydash" d="${L(P1, [O[0], P1[1]])} ${L(M, [O[0], M[1]])} ${L(P2, [O[0], P2[1]])}" stroke="#888888" stroke-width="1.2" stroke-dasharray="4 4" fill="none"/>
        <path data-a="drops" d="${L(P1, R)} ${L(M, S)} ${L(P2, T)}" stroke="#888888" stroke-width="1.2" stroke-dasharray="4 4" fill="none"/>
        <path data-a="rs" pathLength="1" d="${L(R, S)}" stroke="#F0AC5F" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="st" pathLength="1" d="${L(S, T)}" stroke="#F0AC5F" stroke-width="5" stroke-linecap="round" fill="none"/>
        <path data-a="up" pathLength="1" d="${L(P1, U)}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="up" pathLength="1" d="${L(M, V)}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="runs" pathLength="1" d="${L(U, M)}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="runs" pathLength="1" d="${L(V, P2)}" stroke="#F0AC5F" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path data-a="sq" d="M${U[0]} ${U[1] + 10} H${U[0] + 10} V${U[1]} M${V[0]} ${V[1] + 10} H${V[0] + 10} V${V[1]}" stroke="#FFFFFF" stroke-width="1.2" fill="none"/>
        <path data-a="ang" d="M${P1[0]} ${P1[1] - 22} A22 22 0 0 1 ${P1[0] + 17.6} ${P1[1] - 13.2} M${M[0]} ${M[1] - 22} A22 22 0 0 1 ${M[0] + 17.6} ${M[1] - 13.2}" stroke="#888888" stroke-width="2" fill="none"/>
        <path data-a="h1" pathLength="1" d="${L(P1, M)}" stroke="#8C93F5" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="h2" pathLength="1" d="${L(M, P2)}" stroke="#8C93F5" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="ticks" d="${tick(P(4, 2.5))} ${tick(P(8, 5.5))}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <circle data-a="ends" cx="${P1[0]}" cy="${P1[1]}" r="5" fill="#FFFFFF"/><circle data-a="ends" cx="${P2[0]}" cy="${P2[1]}" r="5" fill="#FFFFFF"/>
        <circle data-a="mid" cx="${M[0]}" cy="${M[1]}" r="5.5" fill="#FFFFFF"/>
        ${t('ends', P1[0] + 12, P1[1] + 14, 'P₁', '#FFFFFF')}
        ${t('ends', P2[0] + 10, P2[1] + 4, 'P₂', '#FFFFFF')}
        ${t('mid', M[0] + 10, M[1] + 22, 'M', '#FFFFFF')}
        ${t('uv', U[0] - 8, U[1] - 6, 'U', '#FFFFFF', ' text-anchor="end" font-size="14"')}
        ${t('uv', V[0] - 8, V[1] - 6, 'V', '#FFFFFF', ' text-anchor="end" font-size="14"')}
        ${t('eqH', 78, 84, 'P₁M = MP₂', '#8C93F5', ' font-size="16"')}
        <circle data-a="feet" cx="${R[0]}" cy="${R[1]}" r="3.5" fill="#888888"/><circle data-a="feet" cx="${S[0]}" cy="${S[1]}" r="3.5" fill="#888888"/><circle data-a="feet" cx="${T[0]}" cy="${T[1]}" r="3.5" fill="#888888"/>
        ${t('rst', R[0] - 6, R[1] - 8, 'R', '#FFFFFF', ' text-anchor="end" font-size="14"')}
        ${t('rst', S[0] - 6, S[1] - 8, 'S', '#FFFFFF', ' text-anchor="end" font-size="14"')}
        ${t('rst', T[0] + 6, T[1] - 8, 'T', '#FFFFFF', ' font-size="14"')}
        ${t('eqR', 405, 214, 'RS = ST', '#F0AC5F', ' text-anchor="middle" font-size="16"')}
        ${t('xL', R[0], 276, `<tspan data-fly-src="x1">${sub('x', '₁')}</tspan>`, '#F0AC5F', ' text-anchor="middle"')}
        ${t('xL', S[0], 276, sub('x', ''), '#F0AC5F', ' text-anchor="middle"')}
        ${t('xL', T[0], 276, `<tspan data-fly-src="x2">${sub('x', '₂')}</tspan>`, '#F0AC5F', ' text-anchor="middle"')}
        ${t('yL', O[0] - 8, P1[1] + 5, `<tspan data-fly-src="y1">${sub('y', '₁')}</tspan>`, '#EE8FC6', ' text-anchor="end"')}
        ${t('yL', O[0] - 8, M[1] + 5, sub('y', ''), '#EE8FC6', ' text-anchor="end"')}
        ${t('yL', O[0] - 8, P2[1] + 5, `<tspan data-fly-src="y2">${sub('y', '₂')}</tspan>`, '#EE8FC6', ' text-anchor="end"')}`,
      steps: [['grid', 'fade', 0, 400], ['axes', 'draw', 80, 500], ['axisEnds', 'fade', 300, 300],
        ['ends', 'pop', 450, 300], ['h1', 'draw', 650, 450], ['h2', 'draw', 850, 450], ['ticks', 'fade', 1200, 200], ['mid', 'pop', 1150, 300], ['eqH', 'fade', 1250, 300],
        ['up', 'draw', 1450, 400], ['runs', 'draw', 1700, 400], ['sq', 'fade', 1800, 250], ['ang', 'fade', 1800, 250], ['uv', 'fade', 1800, 250],
        ['drops', 'fade', 2000, 350], ['feet', 'pop', 2150, 250], ['rst', 'fade', 2150, 250], ['rs', 'draw', 2250, 350], ['st', 'draw', 2350, 350], ['eqR', 'fade', 2450, 300],
        ['xL', 'fade', 2500, 300], ['ydash', 'fade', 2550, 300], ['yL', 'fade', 2650, 300]],
      end: 3000,
    },
    parts: [
      { title: 'Halfway up the wire', beat: 'wire', still: 'halfway-guess' },
      { title: 'The midpoint on one line', beat: 'one-d', still: 'divide' },
      { title: 'P₂ on either side', beat: 'confess', still: 'either-way' },
      { title: 'Drop the points to the x-axis', beat: 'plane-need', still: 'feet' },
      { title: 'Congruent triangles, equal runs', beat: 'around', still: 's-mid' },
      { title: 'Average the x’s, average the y’s', beat: 'same-y', still: 'card' },
      { title: 'When halving works', beat: 'half-rule' },
      { title: 'Your turn: the far end of a diameter', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'halfway-guess', q: 'Midpoint of the wire', opts: { half: '(27, 22.5)', x: '(27, 45)', y: '(54, 22.5)' }, right: 'half', see: 'resolve' },
      { beat: 'idea', q: 'Is S the midpoint of RT?', opts: { yes: 'Yes, S is halfway', no: 'No, S is off-center', dep: 'It depends on the slant' }, right: 'yes', see: 's-mid' },
      { beat: 'aas-guess', q: 'Test for △P₁UM ≅ △MVP₂', opts: { aas: 'Two angles and a side: AAS', asa: 'Two angles, side between: ASA', sss: 'All three sides: SSS' }, right: 'aas' },
      { beat: 'half-rule', q: 'Does halving one end give the midpoint?', opts: { origin: 'Only if the other end is (0, 0)', always: 'Yes, always', never: 'No, never' }, right: 'origin' },
      { beat: 'your-turn', q: 'Your turn: the other end F', opts: { f: '(−3, 0)', mid: '(3, −3)', neg: '(−5, 4)', sum: '(6, −6)' }, right: 'f', see: 'your-turn-why' },
    ],
  };
})();
