// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's isosceles trapezoid ABCD,
// in its colors: the sides white, the bases marked parallel (gold arrowheads), the legs ticked equal (pink); a dashed copy
// of leg DA slides along AB to E, the proof's idea; then the base angles, teal at A and B and lavender at D and C, and the
// diagonals, violet AC and white DB. "∡A = ∡B" and "AC = DB" fly into the key.
(function () {
  const f = (n) => +n.toFixed(1);
  const gold = '#F0AC5F', pink = '#EE8FC6', teal = '#5CD0B3', lav = '#C08CE8', peri = '#8C93F5', gray = '#888888', white = '#FFFFFF';
  const P = (p) => `${f(p[0])} ${f(p[1])}`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  // the lesson's ABCD: A(−3.2, −1.6), B(3.2, −1.6), C(1.8, 1.6), D(−1.8, 1.6), E(0.4, −1.6) with CE ∥ DA; 48 px to a unit
  const k = 48;
  const Wp = (x, y) => [235 + k * x, 142 - k * y];
  const A = Wp(-3.2, -1.6), B = Wp(3.2, -1.6), C = Wp(1.8, 1.6), D = Wp(-1.8, 1.6), E = Wp(0.4, -1.6);
  // an arrowhead pointing from a to b, at the fraction t of the way
  const arrow = (a, b, t, s = 7) => {
    const [ux, uy] = unit(a, b), m = lerp(a, b, t);
    return `M${P([m[0] - ux * s - uy * s * 0.7, m[1] - uy * s + ux * s * 0.7])} L${P(m)} L${P([m[0] - ux * s + uy * s * 0.7, m[1] - uy * s - ux * s * 0.7])}`;
  };
  // two tick marks across ab near the fraction t
  const ticks = (a, b, t, len = 6, gap = 4) => {
    const [ux, uy] = unit(a, b), m = lerp(a, b, t);
    return [-gap / 2, gap / 2].map((o) => { const c = [m[0] + ux * o, m[1] + uy * o]; return `M${P([c[0] - uy * len, c[1] + ux * len])} L${P([c[0] + uy * len, c[1] - ux * len])}`; }).join(' ');
  };
  // the arc of radius r at v between the rays toward p and q
  const arc = (v, p, q, r) => {
    const u = unit(v, p), w = unit(v, q), sweep = u[0] * w[1] - u[1] * w[0] > 0 ? 1 : 0;
    return `M${P([v[0] + u[0] * r, v[1] + u[1] * r])} A${r} ${r} 0 0 ${sweep} ${P([v[0] + w[0] * r, v[1] + w[1] * r])}`;
  };
  const line = (name, d, color, w = 2.5, extra = '') => `<path data-a="${name}" pathLength="1" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"${extra}/>`;
  const mark = (name, d, color, w = 2.2) => `<path data-a="${name}" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const name = (s, p, dx, dy) => `<text data-a="names" x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="middle" fill="${white}" style="font-size:15px">${s}</text>`;
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const nb = (s) => s.replace(/ /g, '\u00a0'); // an equation never breaks across lines
  const dv = [D[0] - A[0], D[1] - A[1]];

  window.LESSON_SUMMARY = {
    key: `Isosceles trapezoid:<br><span data-fly="ang">${c('teal', nb('∡A = ∡B'))}</span>, ${c('lav', nb('∡D = ∡C'))}<br><span data-fly="diag">${c('peri', 'AC')}${nb(' = DB')}</span>`,
    keep: [
      `A trapezoid has exactly one pair of parallel sides, its ${c('gold', 'bases')}; the other two sides are its ${c('pink', 'legs')}. So it is never a parallelogram, and its diagonals never bisect each other.`,
      `When the ${c('pink', 'legs')} are equal, the trapezoid is isosceles and both pairs of base angles are equal: ${c('teal', nb('∡A = ∡B'))} and ${c('lav', nb('∡D = ∡C'))}. Sliding leg DA over to CE makes △CEB isosceles, which proves it.`,
      `Its diagonals are equal too: ${nb('△DAB ≅ △CBA')} by S.A.S., so ${c('peri', 'AC')} = DB, just like a rectangle’s.`,
      `Along each leg, the two angles add to 180°. In trapezoid BEST that gave ${nb('4(x + 13) + 7(x − 10) = 180')}, so x = 18; setting ∡B = ∡S borrows a parallelogram’s rule.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `${line('sides', `M${P(D)} L${P(A)} L${P(B)} L${P(C)} Z`, white)}
        ${name('A', A, -12, 18)}${name('B', B, 12, 18)}${name('C', C, 10, -10)}${name('D', D, -10, -10)}
        ${mark('par', arrow(A, B, 0.42) + ' ' + arrow(D, C, 0.42), gold)}
        ${mark('legT', ticks(A, D, 0.55) + ' ' + ticks(B, C, 0.55), pink)}
        <g data-a="slide" data-from="${P(A)}" data-to="${P(E)}" data-rot="0" data-leave style="opacity:0"><path d="M0 0 L${f(dv[0])} ${f(dv[1])}" stroke="${gray}" stroke-width="2" stroke-dasharray="6 5" fill="none"/></g>
        ${mark('angAB', arc(A, B, D, 22) + ' ' + arc(B, C, A, 22), teal, 2.5)}
        ${mark('angDC', arc(D, A, C, 18) + ' ' + arc(D, A, C, 24) + ' ' + arc(C, D, B, 18) + ' ' + arc(C, D, B, 24), lav, 2.5)}
        ${line('ac', `M${P(A)} L${P(C)}`, peri, 2.2)}
        ${line('db', `M${P(D)} L${P(B)}`, white, 2)}
        <text data-a="angL" x="130" y="284" text-anchor="middle" fill="${teal}"><tspan data-fly-src="ang">∡A = ∡B</tspan></text>
        <text data-a="dcL" x="235" y="30" text-anchor="middle" fill="${lav}">∡D = ∡C</text>
        <text data-a="diagL" x="340" y="284" text-anchor="middle" fill="${white}"><tspan data-fly-src="diag"><tspan fill="${peri}">AC</tspan> = DB</tspan></text>`,
      steps: [['sides', 'draw', 0, 800], ['names', 'fade', 500, 300], ['par', 'pop', 750, 260], ['legT', 'pop', 950, 260],
        ['slide', 'move', 1150, 800], ['angAB', 'pop', 1850, 280], ['angL', 'fade', 1950, 320], ['angDC', 'pop', 2050, 280], ['dcL', 'fade', 2150, 320],
        ['ac', 'draw', 2250, 420], ['db', 'draw', 2350, 420], ['diagL', 'fade', 2600, 350]],
      end: 3000,
    },
    parts: [
      { title: 'Cut it into four alike', beat: 'puzzle', still: 'remove-top' },
      { title: 'Bases and legs', beat: 'bases', still: 'legs' },
      { title: 'Where trapezoids belong', beat: 'family-guess' },
      { title: 'Equal base angles', beat: 'base-angles', still: 'angles-thm' },
      { title: 'Why: slide a leg', beat: 'proof-need', still: 'proof-iso' },
      { title: 'Equal diagonals, never bisecting', beat: 'diag-guess', still: 'diag-thm' },
      { title: 'Your turn: trapezoid BEST', beat: 'your-turn', still: 'your-turn-angles' },
      { title: 'Four half-size copies', beat: 'resolve', still: 'resolve-why' },
    ],
    guesses: [
      { beat: 'hook-guess', q: 'Shape of the four identical pieces', opts: { a: 'A triangle', b: 'A smaller trapezoid', c: 'A rhombus' }, right: 'b', see: 'resolve' },
      { beat: 'family-guess', q: 'Where trapezoids belong', opts: { quad: 'Quadrilaterals', para: 'Parallelograms', rect: 'Rectangles', rhom: 'Rhombuses', square: 'Squares' }, right: 'quad' },
      { beat: 'base-guess', q: 'Base angles ∠A and ∠B', opts: { eq: '∡A = ∡B', gt: '∡A > ∡B', dep: 'It depends on the trapezoid' }, right: 'eq', see: 'angles-thm' },
      { beat: 'diag-guess', q: 'Diagonals AC and DB', opts: { eq: 'AC = DB', gt: 'AC is longer', dep: 'It depends on the trapezoid' }, right: 'eq', see: 'diag-thm' },
      { beat: 'bisect-guess', q: 'Can a trapezoid’s diagonals bisect each other?', opts: { yes: 'Yes', no: 'No', some: 'Only in some trapezoids' }, right: 'no' },
      { beat: 'your-turn', q: 'Your turn: x in trapezoid BEST', opts: { x18: '18', x25: '25', x72: '72' }, right: 'x18', see: 'your-turn-solve' },
    ],
  };
})();
