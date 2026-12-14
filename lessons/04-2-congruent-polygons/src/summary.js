// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's △ABC and its mirror image
// △FED: the two triangles draw, a tracing of △ABC slides and turns over toward △FED (B on E, C on D, A misses) and fades,
// the turned-over tracing fits △FED exactly, and then the matching marks appear on both, in the lesson's colors (sides gold,
// pink, violet with 1, 2, 3 ticks; angles teal, lavender, white with 1, 2, 3 arcs); "△ABC" and "△FED" fly into the statement.
(function () {
  const k = 31, cx = 235, cy = 146, ox = 0.16, oy = 0.21; // the lesson's world units (y up) to the hero's pixels
  const P = (p) => [+(cx + (p[0] - ox) * k).toFixed(1), +(cy - (p[1] - oy) * k).toFixed(1)];
  const A = P([-6, -1.5]), B = P([-1.8, -1.5]), C = P([-5.2, 2.2]);
  const F = P([6.32008022, -0.931250649]), E = P([2.26319175, -2.018290639]), D = P([4.589709092, 2.435619672]);
  const grid = [];
  for (let x = 15; x <= 455; x += 20) grid.push(`M${x} 8 V292`);
  for (let y = 12; y <= 292; y += 20) grid.push(`M15 ${y} H455`);
  const f1 = (v) => v.toFixed(1);
  const mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  // n tick marks across the middle of side pq
  const ticks = (p, q, n, color) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], nv = [-u[1], u[0]], m = mid(p, q);
    let d = '';
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 5, c = [m[0] + u[0] * o, m[1] + u[1] * o];
      d += `M${f1(c[0] - nv[0] * 6)} ${f1(c[1] - nv[1] * 6)} L${f1(c[0] + nv[0] * 6)} ${f1(c[1] + nv[1] * 6)}`;
    }
    return `<path data-a="sideM" d="${d}" stroke="${color}" stroke-width="2" stroke-linecap="round" fill="none"/>`;
  };
  // n arcs of the angle at V between its sides toward p and q
  const arcs = (V, p, q, n, color) => {
    let d = '';
    for (let i = 0; i < n; i++) {
      const r = 17 + i * 4;
      const u = (w) => { const L = Math.hypot(w[0] - V[0], w[1] - V[1]); return [V[0] + (r * (w[0] - V[0])) / L, V[1] + (r * (w[1] - V[1])) / L]; };
      const s = u(p), e = u(q), cross = (p[0] - V[0]) * (q[1] - V[1]) - (p[1] - V[1]) * (q[0] - V[0]);
      d += `M${f1(s[0])} ${f1(s[1])} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${f1(e[0])} ${f1(e[1])}`;
    }
    return `<path data-a="angM" d="${d}" stroke="${color}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`;
  };
  const side = (name, p, q, color) => `<path data-a="${name}" pathLength="1" d="M${p} L${q}" stroke="${color}" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  // a vertex name, pushed out from the triangle's center
  const name = (V, G, s) => { const L = Math.hypot(V[0] - G[0], V[1] - G[1]), x = V[0] + (V[0] - G[0]) / L * 18, y = V[1] + (V[1] - G[1]) / L * 18 + 6; return `<text x="${f1(x)}" y="${f1(y)}" text-anchor="middle">${s}</text>`; };
  const G1 = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3], G2 = [(D[0] + E[0] + F[0]) / 3, (D[1] + E[1] + F[1]) / 3];
  // the tracing of △ABC, drawn around B, slid and turned so that B lands on E and C on D: A misses (it would need turning over)
  const rel = (p) => `${f1(p[0] - B[0])} ${f1(p[1] - B[1])}`;
  const rot = (Math.atan2(D[1] - E[1], D[0] - E[0]) - Math.atan2(C[1] - B[1], C[0] - B[0])) * 180 / Math.PI;
  const dash = 'stroke="#888888" stroke-width="2" stroke-dasharray="6 4" stroke-linejoin="round" fill="#888888" fill-opacity="0.12"';
  const sty = 'font-size="20" font-style="italic" fill="#FFFFFF"';
  // a run of words that stays on one line, in a color class or none
  const nw = (c, s) => `<span${c ? ` class="${c}"` : ''} style="white-space:nowrap">${s}</span>`;
  window.LESSON_SUMMARY = {
    key: '<span data-fly="abc">△<span class="c-teal">A</span><span class="c-lav">B</span><span class="c-white">C</span></span> ≅ <span data-fly="fed">△<span class="c-teal">F</span><span class="c-lav">E</span><span class="c-white">D</span></span>',
    keep: [
      'Two polygons are congruent when some pairing of their vertices makes all corresponding sides and all corresponding angles equal: a tracing of one fits exactly on the other.',
      `The tracing may slide, turn and even turn over. ${nw('', '△FED')} is a mirror image of ${nw('', '△ABC')} and still congruent to it, like the odd tile among the seven.`,
      `The order of the letters is the pairing: ${nw('', '△ABC ≅ △FED')} says ${nw('c-gold', 'AB = FE')}, ${nw('c-pink', 'BC = ED')}, ${nw('c-peri', 'CA = DF')}, ${nw('c-teal', '∡A = ∡F')}, ${nw('c-lav', '∡B = ∡E')}, ${nw('', '∡C = ∡D')}. So ${nw('', '△ABC ≅ △DEF')} would be wrong.`,
      `For triangles, three pairs in the right places are enough. S.A.S.: sides ${nw('c-gold', '3')} and ${nw('c-pink', '4')} with ${nw('c-teal', '60°')} between them fix one triangle. A.S.A.: side ${nw('c-gold', 'AB')} with ${nw('c-teal', '40°')} and ${nw('c-lav', '60°')} at its ends fix one too.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="fit" d="M${F} L${E} L${D} Z" ${dash}/>
        ${side('abc', A, B, '#F0AC5F')}${side('abc', B, C, '#EE8FC6')}${side('abc', C, A, '#8C93F5')}
        ${side('fed', F, E, '#F0AC5F')}${side('fed', E, D, '#EE8FC6')}${side('fed', D, F, '#8C93F5')}
        <g data-a="abcN" ${sty}>${name(A, G1, 'A')}${name(B, G1, 'B')}${name(C, G1, 'C')}</g>
        <g data-a="fedN" ${sty}>${name(F, G2, 'F')}${name(E, G2, 'E')}${name(D, G2, 'D')}</g>
        <g data-a="trace"><g data-a="slide" data-from="${B[0]} ${B[1]}" data-to="${E[0]} ${E[1]}" data-rot="${rot.toFixed(2)}" data-leave style="opacity:0"><path d="M${rel(A)} L0 0 L${rel(C)} Z" ${dash}/></g></g>
        ${ticks(A, B, 1, '#F0AC5F')}${ticks(F, E, 1, '#F0AC5F')}${ticks(B, C, 2, '#EE8FC6')}${ticks(E, D, 2, '#EE8FC6')}${ticks(C, A, 3, '#8C93F5')}${ticks(D, F, 3, '#8C93F5')}
        ${arcs(A, B, C, 1, '#5CD0B3')}${arcs(F, E, D, 1, '#5CD0B3')}${arcs(B, C, A, 2, '#C08CE8')}${arcs(E, D, F, 2, '#C08CE8')}${arcs(C, A, B, 3, '#FFFFFF')}${arcs(D, F, E, 3, '#FFFFFF')}
        <text data-a="fitL" x="${f1(D[0])}" y="30" text-anchor="middle" fill="#888888" font-size="15">turned over, it fits</text>
        <text data-a="triL" x="${f1(G1[0])}" y="284" text-anchor="middle" fill="#FFFFFF" font-size="20"><tspan data-fly-src="abc">△ABC</tspan></text>
        <text data-a="triL" x="${f1(G2[0])}" y="284" text-anchor="middle" fill="#FFFFFF" font-size="20"><tspan data-fly-src="fed">△FED</tspan></text>`,
      steps: [['grid', 'fade', 0, 400], ['abc', 'draw', 100, 600], ['abcN', 'fade', 400, 300], ['fed', 'draw', 500, 600], ['fedN', 'fade', 800, 300],
        ['trace', 'fade', 1050, 250], ['slide', 'move', 1150, 1000], ['fit', 'fade', 2050, 350], ['fitL', 'fade', 2100, 350],
        ['sideM', 'pop', 2250, 350], ['angM', 'pop', 2350, 350], ['triL', 'fade', 2450, 350]],
      end: 2850,
    },
    strip: [
      { svg: '<path d="M6 36 H56 L22 6 Z"/><path d="M31 32 V40 M36.4 24 L41.6 18 M10.5 22.9 L17.5 19.1" stroke="#888888" stroke-width="2"/><path d="M14 36 A8 8 0 0 0 9.8 28.9 M48 36 A8 8 0 0 1 50 30.7 M18.7 12.2 A7 7 0 0 0 27.3 10.6" stroke="#888888" stroke-width="2" fill="none"/>', value: '6 pairs', label: 'the definition', beat: 'six-is-many' },
      { svg: '<path d="M6 36 H56 L22 6 Z"/><path d="M31 32 V40" stroke="#F0AC5F" stroke-width="2"/><path d="M10 22 L18 19 M11 25 L19 22" stroke="#EE8FC6" stroke-width="2"/><path d="M15 36 A9 9 0 0 0 10.8 28.6" stroke="#5CD0B3" stroke-width="2" fill="none"/>', value: 'S.A.S.', label: 'two sides, angle between', beat: 'sas-post' },
      { svg: '<path d="M6 36 H56 L22 6 Z"/><path d="M31 32 V40" stroke="#F0AC5F" stroke-width="2"/><path d="M15 36 A9 9 0 0 0 10.8 28.6" stroke="#5CD0B3" stroke-width="2" fill="none"/><path d="M46 36 A10 10 0 0 1 49.4 29.8" stroke="#C08CE8" stroke-width="2" fill="none"/>', value: 'A.S.A.', label: 'two angles, side between', beat: 'asa-post' },
    ],
    parts: [
      { title: 'Which tile is odd?', beat: 'tiling', still: 'odd-one' },
      { title: 'The tracing test', beat: 'polygon-50', still: 'parts-equal' },
      { title: 'Turned over, it still fits', beat: 'two-tri', still: 'flip' },
      { title: 'The order of the letters', beat: 'arrows', still: 'marks' },
      { title: 'Two sides, angle between: S.A.S.', beat: 'six-is-many', still: 'sas-lock' },
      { title: 'Two angles, side between: A.S.A.', beat: 'asa-explore', still: 'asa-guess' },
      { title: 'Your turn: △PIN and △PEN', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'The odd tile, tested', beat: 'resolve', still: 'resolve-cong' },
    ],
    guesses: [
      { beat: 'odd-one', q: 'The odd tile out', opts: { 0: 'the middle tile', 1: 'the top tile', 2: 'the upper-right tile', 3: 'the lower-right tile', 4: 'the bottom tile', 5: 'the lower-left tile', 6: 'the upper-left tile' }, right: 3, see: 'resolve' },
      { beat: 'fit-guess', q: 'What makes the tracing fit on △DEF?', opts: { stretch: 'Stretch the tracing a little', flip: 'Turn the tracing over', none: 'Nothing: they aren’t copies' }, right: 'flip', see: 'flip' },
      { beat: 'read-eq', q: 'In △ABC ≅ △FED, the side equal to AB', opts: { FE: 'FE', ED: 'ED', DF: 'DF' }, right: 'FE' },
      { beat: 'order-guess', q: 'Is △ABC ≅ △DEF also correct?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
      { beat: 'sas-guess', q: 'Triangles with sides 3, 4 and 60° between', opts: { one: 'Exactly one size and shape', two: 'Two different ones', many: 'Many different ones' }, right: 'one' },
      { beat: 'asa-guess', q: 'Triangles with AB, 40° and 60° fixed', opts: { one: 'Exactly one size and shape', two: 'Two different ones', many: 'Many different ones' }, right: 'one' },
      { beat: 'your-turn', q: 'Your turn: are △PIN and △PEN congruent?', opts: { sas: 'Yes, by S.A.S.', asa: 'Yes, by A.S.A.', cant: 'Can’t tell: only two pairs are marked' }, right: 'sas', see: 'your-turn-why' },
    ],
  };
})();
