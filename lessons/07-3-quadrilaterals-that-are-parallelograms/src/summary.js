// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the Opposite Sides Test, proved the
// lesson's way on its ABCD: the givens first (gold ticks AB = DC, pink ticks AD = BC), then diagonal DB, the congruent
// triangles' equal angles (teal ∡1 = ∡2, lavender ∡3 = ∡4), and last what follows: the parallel arrowheads on both pairs.
// The two given equations fly into the key. The strip holds the lesson's five ways, drawn like its five small figures.
(function () {
  const f = (n) => +n.toFixed(1);
  const gold = '#F0AC5F', pink = '#EE8FC6', teal = '#5CD0B3', lav = '#C08CE8', peri = '#8C93F5', white = '#FFFFFF';
  // the lesson's ABCD (A(−3, −1.6), B(2, −1.6), C(3.4, 1.8), D(−1.6, 1.8)), 48 px to a unit, centered on E(0.2, 0.1)
  const k = 48, W = (x, y) => [235 + k * (x - 0.2), 178 - k * (y - 0.1)];
  const A = W(-3, -1.6), B = W(2, -1.6), C = W(3.4, 1.8), D = W(-1.6, 1.8);
  const P = (p) => `${f(p[0])} ${f(p[1])}`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  // n arrowheads (chevrons) pointing from a to b, at the fraction t of the side
  const arrows = (a, b, n, t = 0.58) => {
    const [ux, uy] = unit(a, b), m = lerp(a, b, t);
    let d = '';
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 6, tip = [m[0] + ux * (o + 4), m[1] + uy * (o + 4)];
      d += `M${P([tip[0] - ux * 7 - uy * 5, tip[1] - uy * 7 + ux * 5])} L${P(tip)} L${P([tip[0] - ux * 7 + uy * 5, tip[1] - uy * 7 - ux * 5])}`;
    }
    return d;
  };
  // n tick marks across side ab at the fraction t of the way (the lesson puts them 0.28 of the way along)
  const ticks = (a, b, n, t = 0.28) => {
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
  const line = (name, d, color, w = 2.5) => `<path data-a="${name}" pathLength="1" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const mark = (name, d, color, w = 2) => `<path data-a="${name}" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const name = (s, p, dx, dy) => `<text data-a="names" x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="middle" fill="${white}" style="font-size:16px">${s}</text>`;
  // an angle's number, set out from the vertex along the bisector of the rays toward p and q
  const num = (name, s, v, p, q, r, color) => {
    const u = unit(v, p), w = unit(v, q), L = Math.hypot(u[0] + w[0], u[1] + w[1]), b = [(u[0] + w[0]) / L, (u[1] + w[1]) / L];
    return `<text data-a="${name}" x="${f(v[0] + b[0] * r)}" y="${f(v[1] + b[1] * r + 5)}" text-anchor="middle" fill="${color}" style="font-size:14px">${s}</text>`;
  };
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const ang = (s) => `∡${s}`;
  const nb = (s) => s.replace(/ /g, '\u00A0'); // an equation never breaks across lines

  window.LESSON_SUMMARY = {
    key: `<span data-fly="ab">${c('gold', 'AB = DC')}</span> and <span data-fly="ad">${c('pink', 'AD = BC')}</span><br>⇒ ABCD is a parallelogram`,
    keep: [
      `Opposite Sides Test: if ${c('gold', nb('AB = DC'))} and ${c('pink', nb('AD = BC'))}, diagonal DB makes ${nb('△DCB ≅ △BAD')} by S.S.S. Their equal angles ${c('teal', nb(`${ang('1')} = ${ang('2')}`))} and ${c('lav', nb(`${ang('3')} = ${ang('4')}`))} are alternate interior angles, so both pairs of sides are parallel.`,
      `Parallel-and-Equal Test: one pair of opposite sides both ${c('gold', 'parallel and equal')} is enough. Diagonals Test: ${c('peri', 'diagonals')} that bisect each other are enough too, since S.A.S. makes DC parallel and equal to AB.`,
      `Opposite Angles Test: with ${c('teal', nb(`${ang('A')} = ${ang('C')}`))} and ${c('lav', nb(`${ang('B')} = ${ang('D')}`))}, the 360° total gives ${nb('2∡A + 2∡B = 360°')}, so ${nb('∡A + ∡B = 180°')} and ${nb('AD ∥ BC')}.`,
      `One parallel pair is not enough, even with the other pair equal: BUIC, with ${nb('BC ∥ UI')} and ${nb('CI = BU')}, is a trapezoid. The room’s back wall is the same kind of trapezoid.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${line('quad', `M${P(A)} L${P(B)} L${P(C)} L${P(D)} Z`, white)}
        ${name('A', A, -14, 18)}${name('B', B, 12, 20)}${name('C', C, 12, -10)}${name('D', D, -12, -10)}
        ${mark('tkG', ticks(A, B, 1) + ticks(D, C, 1), gold)}${mark('tkP', ticks(A, D, 2) + ticks(B, C, 2), pink)}
        <text data-a="givG" x="16" y="30" fill="${gold}" style="font-size:17px"><tspan data-fly-src="ab">AB = DC</tspan></text>
        <text data-a="givP" x="16" y="54" fill="${pink}" style="font-size:17px"><tspan data-fly-src="ad">AD = BC</tspan></text>
        ${line('db', `M${P(D)} L${P(B)}`, white, 2)}
        ${line('a12', `${arc(D, C, B, 24)} ${arc(B, A, D, 24)}`, teal, 2.5)}
        ${num('n12', '1', D, C, B, 36, teal)}${num('n12', '2', B, A, D, 36, teal)}
        ${line('a34', `${arc(D, A, B, 19)} ${arc(D, A, B, 25)} ${arc(B, C, D, 19)} ${arc(B, C, D, 25)}`, lav, 2.2)}
        ${num('n34', '3', D, A, B, 38, lav)}${num('n34', '4', B, C, D, 38, lav)}
        ${mark('arG', arrows(A, B, 1) + arrows(D, C, 1), gold)}${mark('arP', arrows(A, D, 2) + arrows(B, C, 2), pink)}
        <text data-a="par" x="454" y="30" text-anchor="end" fill="${white}" style="font-size:17px"><tspan fill="${gold}">AB ∥ DC</tspan></text>
        <text data-a="par" x="454" y="54" text-anchor="end" fill="${white}" style="font-size:17px"><tspan fill="${pink}">AD ∥ BC</tspan></text>`,
      steps: [['quad', 'draw', 0, 700], ['names', 'fade', 400, 300],
        ['tkG', 'pop', 750, 280], ['givG', 'fade', 780, 300], ['tkP', 'pop', 1020, 280], ['givP', 'fade', 1050, 300],
        ['db', 'draw', 1350, 450],
        ['a12', 'draw', 1800, 320], ['n12', 'fade', 1900, 250], ['a34', 'draw', 2080, 320], ['n34', 'fade', 2180, 250],
        ['arG', 'pop', 2420, 280], ['arP', 'pop', 2560, 280], ['par', 'fade', 2600, 350]],
      end: 3000,
    },
    strip: [
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="M22 32 L26 36 L22 40 M36 2 L40 6 L36 10" stroke="${gold}" stroke-width="1.8"/><path d="M9.6 22.6 L13.6 19.8 L14.8 24.6 M10.7 20.3 L14.7 17.5 L15.9 22.3 M45.6 22.6 L49.6 19.8 L50.8 24.6 M46.7 20.3 L50.7 17.5 L51.9 22.3" stroke="${pink}" stroke-width="1.6"/>`, value: 'both pairs ∥', label: 'the definition', beat: 'definition' },
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="M24 32 V40 M38 2 V10" stroke="${gold}" stroke-width="1.8"/><path d="M10.2 17.5 L17.5 20.9 M8.5 21.1 L15.8 24.5 M46.2 17.5 L53.5 20.9 M44.5 21.1 L51.8 24.5" stroke="${pink}" stroke-width="1.6"/>`, value: 'both pairs =', label: 'Opposite Sides Test', beat: 'sides-test' },
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="M26 32 L30 36 L26 40 M40 2 L44 6 L40 10 M16 32 V40 M30 2 V10" stroke="${gold}" stroke-width="1.8"/>`, value: 'one pair ∥ and =', label: 'Parallel-and-Equal Test', beat: 'pe-test' },
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="M13 36 A7 7 0 0 0 9 29.7 M49 6 A7 7 0 0 0 53 12.3" stroke="${teal}" stroke-width="1.8"/><path d="M36 36 A6 6 0 0 1 44.5 30.6 M33 36 A9 9 0 0 1 45.8 27.9 M26 6 A6 6 0 0 1 17.5 11.4 M29 6 A9 9 0 0 1 16.2 14.2" stroke="${lav}" stroke-width="1.6"/>`, value: 'opposite ∠s =', label: 'Opposite Angles Test', beat: 'angles-test' },
      { svg: `<path d="M6 36 H42 L56 6 H20 Z"/><path d="M6 36 L56 6 M16.7 25.5 L20.3 31.5 M41.7 10.5 L45.3 16.5" stroke="${peri}" stroke-width="1.8"/><path d="M42 36 L20 6" stroke-width="1.4"/>`, value: 'diagonals bisect', label: 'Diagonals Test', beat: 'diag-test' },
    ],
    parts: [
      { title: 'One person, two sizes', beat: 'room', still: 'closer' },
      { title: 'The back wall is a trapezoid', beat: 'back-wall', still: 'back-wall' },
      { title: 'Equal opposite sides', beat: 'sides-guess', still: 'sides-test' },
      { title: 'One pair parallel and equal', beat: 'pe-guess', still: 'pe-sas' },
      { title: 'Equal opposite angles', beat: 'angles-guess', still: 'angles-parallel' },
      { title: 'Diagonals that bisect', beat: 'diag-guess', still: 'diag-proof' },
      { title: 'Five ways', beat: 'five' },
      { title: 'Your turn: BUIC', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'sides-guess', q: 'Opposite sides equal: a parallelogram?', opts: { yes: 'Yes', no: 'No', cant: 'Can’t tell without the angles' }, right: 'yes', see: 'sides-test' },
      { beat: 'pe-guess', q: 'One pair ∥ and equal: a parallelogram?', opts: { yes: 'Yes', no: 'No' }, right: 'yes', see: 'pe-sas' },
      { beat: 'angles-guess', q: 'Opposite angles equal: a parallelogram?', opts: { yes: 'Yes', no: 'No', cant: 'Can’t tell without the sides' }, right: 'yes', see: 'angles-half' },
      { beat: 'diag-guess', q: 'Diagonals bisect: a parallelogram?', opts: { yes: 'Yes', eq: 'Only if the diagonals are equal', no: 'No' }, right: 'yes', see: 'diag-proof' },
      { beat: 'your-turn', q: 'Your turn: BC ∥ UI and what else?', opts: { eq: 'BC = UI', other: 'CI = BU', 'bu-ui': 'BU = UI' }, right: 'eq', see: 'your-turn-why' },
    ],
  };
})();
