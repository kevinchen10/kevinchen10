// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's ▱ABCD with its marks
// in the lesson's colors: the outline and its parallel arrowheads first (the definition), then what follows from it in
// the order the lesson proves it: equal opposite sides (gold AB = DC, pink AD = BC), equal opposite angles (teal ∠A, ∠C,
// lavender ∠B, ∠D), then the diagonals (periwinkle AC, white DB) halved at E. One equation per property flies into the key.
(function () {
  const f = (n) => +n.toFixed(1);
  const gold = '#F0AC5F', pink = '#EE8FC6', teal = '#5CD0B3', lav = '#C08CE8', peri = '#8C93F5', white = '#FFFFFF';
  // the lesson's ▱ABCD (A(−3, −1.6), B(2, −1.6), C(3.4, 1.8), D(−1.6, 1.8); E(0.2, 0.1)), 48 px to a unit
  const k = 48, W = (x, y) => [235 + k * (x - 0.2), 170 - k * (y - 0.1)];
  const A = W(-3, -1.6), B = W(2, -1.6), C = W(3.4, 1.8), D = W(-1.6, 1.8), E = W(0.2, 0.1);
  const P = (p) => `${f(p[0])} ${f(p[1])}`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  // n arrowheads (chevrons) pointing from a to b, at the middle of the side
  const arrows = (a, b, n) => {
    const [ux, uy] = unit(a, b), m = lerp(a, b, 0.5);
    let d = '';
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 6, tip = [m[0] + ux * (o + 4), m[1] + uy * (o + 4)];
      d += `M${P([tip[0] - ux * 7 - uy * 5, tip[1] - uy * 7 + ux * 5])} L${P(tip)} L${P([tip[0] - ux * 7 + uy * 5, tip[1] - uy * 7 - ux * 5])}`;
    }
    return d;
  };
  // n tick marks across side ab at the fraction t of the way
  const ticks = (a, b, n, t = 0.5) => {
    const [ux, uy] = unit(a, b), m = lerp(a, b, t);
    let d = '';
    for (let i = 0; i < n; i++) { const o = (i - (n - 1) / 2) * 4.5, cx = m[0] + ux * o, cy = m[1] + uy * o; d += `M${P([cx - uy * 6, cy + ux * 6])} L${P([cx + uy * 6, cy - ux * 6])}`; }
    return d;
  };
  // the arc of the angle at v between the rays toward p and q, radius r
  const arc = (v, p, q, r) => {
    const u = unit(v, p), w = unit(v, q), sw = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0;
    return `M${P([v[0] + u[0] * r, v[1] + u[1] * r])} A${r} ${r} 0 0 ${sw} ${P([v[0] + w[0] * r, v[1] + w[1] * r])}`;
  };
  const arcs = (v, p, q, n, r = 22) => Array.from({ length: n }, (_, i) => arc(v, p, q, r + 5 * i)).join(' ');
  const wedge = (name, v, p, q, r, color) => `<path data-a="${name}" d="M${P(v)} ${arc(v, p, q, r).replace(/^M/, 'L')} Z" fill="${color}" fill-opacity="0.16" stroke="none"/>`;
  const line = (name, d, color, w = 2.5) => `<path data-a="${name}" pathLength="1" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const mark = (name, d, color, w = 2) => `<path data-a="${name}" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const name = (s, p, dx, dy) => `<text data-a="names" x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="middle" fill="${white}" style="font-size:16px">${s}</text>`;
  const ang = (v) => `∡${v}`;
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;

  window.LESSON_SUMMARY = {
    key: `<span data-fly="sides">${c('gold', 'AB = DC')}</span>, ${c('pink', 'AD = BC')}<br>` +
      `<span data-fly="angles">${c('teal', `${ang('A')} = ${ang('C')}`)}</span>, ${c('lav', `${ang('B')} = ${ang('D')}`)}<br>` +
      `<span data-fly="diag">${c('peri', 'AE = EC')}</span>, ${c('white', 'DE = EB')}`,
    keep: [
      'A parallelogram has both pairs of opposite sides parallel. Diagonal DB cuts ▱ABCD into two triangles that are congruent by A.S.A., so its opposite sides are equal too: ' +
        `${c('gold', 'AB = DC')} and ${c('pink', 'AD = BC')}.`,
      `Each side crosses the other two, parallel, sides, so consecutive angles are supplementary: ${ang('A')} + ${ang('D')} = 180°. ∠A and ∠C are both supplementary to ∠D, so opposite angles are equal: ` +
        `${c('teal', `${ang('A')} = ${ang('C')}`)} and ${c('lav', `${ang('B')} = ${ang('D')}`)}.`,
      `The diagonals bisect each other: they cross at E, the midpoint of both, so ${c('peri', 'AE = EC')} and DE = EB.`,
      `In ▱CART, ${c('teal', '∡C = 3x°')} and ${c('lav', '∡A = (x + 40)°')} are consecutive, so 3x + x + 40 = 180 and x = 35. Then ∡C = ∡R = 105° and ∡A = ∡T = 75°.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${wedge('angAC', A, B, D, 22, teal)}${wedge('angAC', C, D, B, 22, teal)}
        ${wedge('angBD', B, C, A, 27, lav)}${wedge('angBD', D, A, C, 27, lav)}
        ${line('quad', `M${P(A)} L${P(B)} L${P(C)} L${P(D)} Z`, white)}
        ${name('A', A, -14, 18)}${name('B', B, 12, 22)}${name('C', C, 14, -8)}${name('D', D, -12, -10)}
        ${mark('parAB', arrows(A, B, 1) + arrows(D, C, 1), gold)}
        ${mark('parAD', arrows(A, D, 2) + arrows(B, C, 2), pink)}
        ${mark('tickAB', ticks(A, B, 1, 0.28) + ticks(D, C, 1, 0.28), gold)}
        ${mark('tickAD', ticks(A, D, 2, 0.28) + ticks(B, C, 2, 0.28), pink)}
        ${mark('angAC', arcs(A, B, D, 1) + ' ' + arcs(C, D, B, 1), teal)}
        ${mark('angBD', arcs(B, C, A, 2) + ' ' + arcs(D, A, C, 2), lav)}
        ${line('ac', `M${P(A)} L${P(C)}`, peri)}
        ${line('db', `M${P(D)} L${P(B)}`, white, 2)}
        <circle data-a="E" cx="${f(E[0])}" cy="${f(E[1])}" r="4.5" fill="${white}"/>
        <text data-a="E" x="${f(E[0])}" y="${f(E[1] + 24)}" text-anchor="middle" fill="${white}" style="font-size:16px">E</text>
        ${mark('tickAC', ticks(A, E, 1) + ticks(E, C, 1), peri)}
        ${mark('tickDB', ticks(D, E, 2) + ticks(E, B, 2), white)}
        <text data-a="sidesL" x="115" y="28" text-anchor="middle" fill="${gold}" style="font-size:17px"><tspan data-fly-src="sides">AB = DC</tspan></text>
        <text data-a="anglesL" x="235" y="28" text-anchor="middle" fill="${teal}" style="font-size:17px"><tspan data-fly-src="angles">∡A = ∡C</tspan></text>
        <text data-a="diagL" x="355" y="28" text-anchor="middle" fill="${peri}" style="font-size:17px"><tspan data-fly-src="diag">AE = EC</tspan></text>`,
      steps: [['quad', 'draw', 0, 750], ['names', 'fade', 450, 300], ['parAB', 'fade', 750, 250], ['parAD', 'fade', 900, 250],
        ['tickAB', 'pop', 1150, 250], ['tickAD', 'pop', 1250, 250], ['sidesL', 'fade', 1300, 300],
        ['angAC', 'pop', 1550, 300], ['angBD', 'pop', 1700, 300], ['anglesL', 'fade', 1800, 300],
        ['ac', 'draw', 2050, 400], ['db', 'draw', 2150, 400], ['E', 'pop', 2500, 250],
        ['tickAC', 'pop', 2600, 250], ['tickDB', 'pop', 2650, 250], ['diagL', 'fade', 2650, 300]],
      end: 3000,
    },
    strip: [
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="${ticks([6, 36], [42, 36], 1)} ${ticks([20, 6], [56, 6], 1)}" stroke="${gold}" stroke-width="1.8"/><path d="${ticks([6, 36], [20, 6], 2)} ${ticks([42, 36], [56, 6], 2)}" stroke="${pink}" stroke-width="1.8"/>`, value: 'sides', label: 'opposite sides equal', beat: 'sides-thm' },
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="${arcs([6, 36], [42, 36], [20, 6], 1, 8)} ${arcs([56, 6], [20, 6], [42, 36], 1, 8)}" stroke="${teal}" stroke-width="1.8"/><path d="${arcs([42, 36], [56, 6], [6, 36], 2, 6)} ${arcs([20, 6], [6, 36], [56, 6], 2, 6)}" stroke="${lav}" stroke-width="1.8"/>`, value: 'angles', label: 'opposite equal, neighbors 180°', beat: 'angles-thm' },
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="M6 36 L56 6" stroke="${peri}" stroke-width="1.8"/><path d="M20 6 L42 36" stroke-width="1.4"/><circle cx="31" cy="21" r="2" fill="${white}" stroke="none"/>`, value: 'diagonals', label: 'bisect each other', beat: 'diag-thm' },
    ],
    parts: [
      { title: 'Which shape is the odd one?', beat: 'octopus', still: 'surprise' },
      { title: 'Both pairs of sides parallel', beat: 'what-share', still: 'abcd' },
      { title: 'Are opposite sides equal?', beat: 'sides-guess', still: 'sides-drag' },
      { title: 'Two congruent triangles', beat: 'diagonal-db', still: 'asa' },
      { title: 'Neighbors add to 180°', beat: 'consec-guess', still: 'consec-all' },
      { title: 'Opposite angles are equal', beat: 'opp-guess', still: 'angles-thm' },
      { title: 'Diagonals cut each other in half', beat: 'diagonals', still: 'diag-thm' },
      { title: 'Your turn: the angles of ▱CART', beat: 'your-turn', still: 'your-turn-pairs' },
    ],
    guesses: [
      { beat: 'octo-guess', q: 'Which shape looks different to the octopus?', opts: { a: 'A', b: 'B', c: 'C' }, right: 'b' },
      { beat: 'sides-guess', q: 'Are opposite sides AB and DC equal?', opts: { always: 'Always', some: 'Sometimes', never: 'Never' }, right: 'always', see: 'sides-thm' },
      { beat: 'consec-guess', q: '∡A + ∡D in ▱ABCD', opts: { d90: '90°', d180: '180°', d360: '360°' }, right: 'd180', see: 'consec-why' },
      { beat: 'opp-guess', q: 'What follows for ∠A and ∠C?', opts: { eq: '∡A = ∡C', sum: '∡A + ∡C = 180°', none: 'We can’t tell' }, right: 'eq', see: 'angles-thm' },
      { beat: 'diag-guess', q: 'How do AE and EC compare?', opts: { eq: 'AE = EC', gt: 'AE > EC', dep: 'It depends on the shape' }, right: 'eq', see: 'diag-thm' },
      { beat: 'your-turn', q: 'Your turn: x in ▱CART', opts: { x20: '20', x35: '35', x40: '40' }, right: 'x35', see: 'your-turn-why' },
    ],
  };
})();
