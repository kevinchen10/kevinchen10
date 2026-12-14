// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero holds the lesson's two new tests, one per
// row, in the lesson's colors. Top: the AAS pair (∡A = ∡D = 50° gold, ∡B = ∡E = 70° pink, BC = EF ticked); the third angles
// (periwinkle) pop in last, since they follow from the first two. Bottom: the HL pair (right angles at C and F, legs BC = EF
// teal, hypotenuses AB = DE lavender). "AAS" and "HL" fly into the statement.
(function () {
  const RAD = Math.PI / 180, f = (n) => +n.toFixed(1);
  const gold = '#F0AC5F', pink = '#EE8FC6', peri = '#8C93F5', teal = '#5CD0B3', lav = '#C08CE8', white = '#FFFFFF';
  // the AAS triangle: ∡A = 50°, ∡B = 70°, BC = 3.2, 34 px to a unit, base on y = 124; DEF is 223 px to the right
  const k = 34, bc = 3.2 * k, ab = bc * Math.sin(120 * RAD) / Math.sin(50 * RAD), x0 = 62, y0 = 124, dx = 223;
  const A = [x0, y0], B = [x0 + ab, y0], C = [x0 + ab + bc * Math.cos(110 * RAD), y0 - bc * Math.sin(110 * RAD)];
  const sh = (p, d) => [p[0] + d, p[1]];
  const D = sh(A, dx), E = sh(B, dx), F = sh(C, dx);
  // the HL right triangle: right angle at C, leg CB = 4 up (teal), CA = 3 across, hypotenuse AB = 5 (lavender), 29 px to a unit
  const h = 29, hx = 96, hy = 288, hd = 191;
  const hC = [hx, hy], hB = [hx, hy - 4 * h], hA = [hx + 3 * h, hy];
  const hF = sh(hC, hd), hE = sh(hB, hd), hD = sh(hA, hd);
  const P = (p) => `${f(p[0])} ${f(p[1])}`;
  const tri = (a, b, c) => `M${P(a)} L${P(b)} L${P(c)} Z`;
  const seg = (a, b) => `M${P(a)} L${P(b)}`;
  // the arc of the angle at v between the rays toward p and q, radius r
  const arc = (v, p, q, r) => {
    const u = [p[0] - v[0], p[1] - v[1]], w = [q[0] - v[0], q[1] - v[1]], lu = Math.hypot(...u), lw = Math.hypot(...w);
    const sw = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0;
    return `M${P([v[0] + u[0] / lu * r, v[1] + u[1] / lu * r])} A${r} ${r} 0 0 ${sw} ${P([v[0] + w[0] / lw * r, v[1] + w[1] / lw * r])}`;
  };
  // n tick marks across the middle of side ab
  const ticks = (a, b, n) => {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
    let d = '';
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 4.5, cx = mx + ux * o, cy = my + uy * o; d += `M${P([cx - uy * 6, cy + ux * 6])} L${P([cx + uy * 6, cy - ux * 6])}`; }
    return d;
  };
  // the right-angle square at the corner c, 10 px on a side, inside the triangle (up and to the right)
  const sq = (c) => `M${P([c[0], c[1] - 10])} H${f(c[0] + 10)} V${f(c[1])}`;
  const line = (name, d, color, w = 2.5) => `<path data-a="${name}" pathLength="1" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const mark = (name, d, color, w = 2) => `<path data-a="${name}" d="${d}" stroke="${color}" stroke-width="${w}" fill="none"/>`;
  const wedge = (name, v, p, q, r, color) => `<path data-a="${name}" d="M${P(v)} ${arc(v, p, q, r).replace(/^M/, 'L')} Z" fill="${color}" fill-opacity="0.16" stroke="none"/>`;
  const aas = '<tspan fill="#F0AC5F">A</tspan><tspan fill="#EE8FC6">A</tspan><tspan fill="#FFFFFF">S</tspan>';
  const hl = '<tspan fill="#C08CE8">H</tspan><tspan fill="#5CD0B3">L</tspan>';

  window.LESSON_SUMMARY = {
    key: `<span data-fly="aas"><span class="c-gold">A</span><span class="c-pink">A</span><span class="c-white">S</span></span> proves any triangles congruent; <span data-fly="hl"><span class="c-lav">H</span><span class="c-teal">L</span></span> proves right triangles congruent`,
    keep: [
      'AAS: if <span class="c-gold">∠A = ∠D</span>, <span class="c-pink">∠B = ∠E</span> and BC = EF, then △ABC ≅ △DEF. The third angles must match too (<span class="c-peri">∠C = ∠F</span>), so BC has equal angles at both ends: that’s ASA.',
      'HL: two right triangles with equal <span class="c-lav">hypotenuses</span> and one pair of equal <span class="c-teal">legs</span> are congruent. The proof makes the two hypotenuses the equal sides of one isosceles triangle, then finishes with AAS.',
      'Not enough: AAA, since a 50°, 60°, 70° triangle can be 1.5 times as big, and SSA, since the side across from the angle can land in two places. Even five equal parts fail when they aren’t corresponding parts.',
      'In the kite IMTN, HL makes △IMT ≅ △INT, so the whole angle ∡MIN is 56° + 56° = 112°.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${wedge('angA', A, B, C, 20, gold)}${wedge('angA', D, E, F, 20, gold)}
        ${wedge('angB', B, A, C, 18, pink)}${wedge('angB', E, D, F, 18, pink)}
        ${wedge('angC', C, A, B, 18, peri)}${wedge('angC', F, D, E, 18, peri)}
        ${line('aasT', tri(A, B, C), white)}${line('aasT', tri(D, E, F), white)}
        ${mark('angA', arc(A, B, C, 20) + arc(D, E, F, 20), gold)}
        ${mark('angB', arc(B, A, C, 18) + arc(E, D, F, 18), pink)}
        ${mark('bcT', ticks(B, C, 1) + ticks(E, F, 1), white)}
        ${mark('angC', arc(C, A, B, 18) + arc(F, D, E, 18), peri)}
        <text data-a="aasL" x="235" y="84" text-anchor="middle" style="font-size:26px"><tspan data-fly-src="aas">${aas}</tspan></text>
        ${line('hlBase', seg(hC, hA) + seg(hF, hD), white)}
        ${mark('hlSq', sq(hC) + sq(hF), white, 1.6)}
        ${line('leg', seg(hC, hB) + seg(hF, hE), teal, 3)}
        ${line('hyp', seg(hB, hA) + seg(hE, hD), lav, 3)}
        ${mark('legT', ticks(hC, hB, 2) + ticks(hF, hE, 2), white)}
        ${mark('hypT', ticks(hB, hA, 1) + ticks(hE, hD, 1), white)}
        <text data-a="hlL" x="235" y="252" text-anchor="middle" style="font-size:26px"><tspan data-fly-src="hl">${hl}</tspan></text>`,
      steps: [['aasT', 'draw', 0, 650], ['angA', 'pop', 550, 300], ['angB', 'pop', 780, 300], ['bcT', 'fade', 1000, 250],
        ['angC', 'pop', 1250, 350], ['aasL', 'fade', 1450, 350],
        ['hlBase', 'draw', 1350, 350], ['hlSq', 'fade', 1600, 250], ['leg', 'draw', 1750, 400], ['legT', 'fade', 2100, 250],
        ['hyp', 'draw', 2100, 450], ['hypT', 'fade', 2500, 250], ['hlL', 'fade', 2550, 350]],
      end: 2950,
    },
    strip: [
      { svg: `<path d="M6 36 L48 36 L36 6 Z"/><path d="M14 36 A8 8 0 0 0 11.7 30.3" stroke="${gold}"/><path d="M41 36 A7 7 0 0 1 45.4 29.5" stroke="${pink}"/><path d="M38.3 22.5 L45.7 19.5" stroke-width="1.6"/>`, value: 'AAS', label: 'any two triangles', beat: 'aas-name' },
      { svg: `<path d="M10 36 L52 36"/><path d="M10 36 L10 6" stroke="${teal}"/><path d="M10 6 L52 36" stroke="${lav}"/><path d="M10 30 H16 V36" stroke-width="1.6"/>`, value: 'HL', label: 'right triangles only', beat: 'hl-name' },
      { svg: `<path d="M4 38 L22 38 L14.6 25.3 Z M28 38 L60 38 L46.9 15.4 Z" stroke-width="2"/><path d="M10 38 A6 6 0 0 0 7.9 33.4 M34 38 A6 6 0 0 0 31.9 33.4" stroke="${gold}" stroke-width="1.8"/>`, value: 'AAA', label: 'not enough: sizes differ', beat: 'aaa-why' },
      { svg: `<path d="M4 38 L45 9.3"/><path d="M4 38 L40 38 L38.9 13.5 M40 38 L17.4 28.6" stroke-width="2"/><path d="M12 38 A8 8 0 0 0 10.6 33.4" stroke="${gold}" stroke-width="1.8"/>`, value: 'SSA', label: 'not enough: lands twice', beat: 'ssa-not' },
    ],
    parts: [
      { title: 'A glider of two triangles', beat: 'glider', still: 'sas-recall' },
      { title: 'Two angles and a side across', beat: 'aas-setup', still: 'aas-name' },
      { title: 'Three angles aren’t enough', beat: 'aaa-setup', still: 'aaa-why' },
      { title: 'SSA: one side, two landings', beat: 'ssa-setup', still: 'ssa-not' },
      { title: 'Hypotenuse and leg', beat: 'legs-hyp', still: 'right-case' },
      { title: 'Proving HL with point G', beat: 'hl-need', still: 'hl-proof-3' },
      { title: 'Five equal parts, not congruent', beat: 'five-setup', still: 'five-guess' },
      { title: 'The kite IMTN', beat: 'imt-setup', still: 'your-turn' },
    ],
    guesses: [
      { beat: 'aas-guess', q: 'AAS: must they be congruent?', opts: { yes: 'Yes, always', no: 'Not always' }, right: 'yes', see: 'aas-why' },
      { beat: 'aaa-guess', q: 'AAA: must they be congruent?', opts: { yes: 'Yes, always', no: 'Not always' }, right: 'no', see: 'aaa-why' },
      { beat: 'hl-guess', q: 'HL: must right triangles be congruent?', opts: { yes: 'Yes, always', no: 'Not always' }, right: 'yes', see: 'right-case' },
      { beat: 'hl-proof-2', q: 'Why △ABC ≅ △GEF', opts: { sas: 'SAS', asa: 'ASA', sss: 'SSS' }, right: 'sas' },
      { beat: 'five-guess', q: 'Five equal parts: congruent?', opts: { yes: 'Yes', no: 'No' }, right: 'no' },
      { beat: 'your-turn', q: 'Your turn: ∡MIN in the kite', opts: { d56: '56°', d68: '68°', d112: '112°', d124: '124°' }, right: 'd112' },
    ],
  };
})();
