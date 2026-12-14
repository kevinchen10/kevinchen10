// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero sets the lesson's two figures side by
// side, in its colors: rectangle ABCD (its right-angle squares white), then its diagonals, violet AC and white DB, equal;
// then rhombus ABCD (its four equal sides ticked teal), then its diagonals crossing at E at a right angle. "AC = DB" and
// "AC ⊥ DB" fly into the key. The strip sorts the three shapes by what their diagonals do, as the takeaway's small figures do.
(function () {
  const f = (n) => +n.toFixed(1);
  const teal = '#5CD0B3', peri = '#8C93F5', gray = '#888888', white = '#FFFFFF';
  const P = (p) => `${f(p[0])} ${f(p[1])}`;
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const unit = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; };
  // one tick mark across segment ab at the fraction t of the way
  const tick = (a, b, t, len = 6) => {
    const [ux, uy] = unit(a, b), m = lerp(a, b, t);
    return `M${P([m[0] - uy * len, m[1] + ux * len])} L${P([m[0] + uy * len, m[1] - ux * len])}`;
  };
  // the small square of a right angle at v, between the rays toward p and q
  const corner = (v, p, q, s) => {
    const u = unit(v, p), w = unit(v, q);
    return `M${P([v[0] + u[0] * s, v[1] + u[1] * s])} L${P([v[0] + (u[0] + w[0]) * s, v[1] + (u[1] + w[1]) * s])} L${P([v[0] + w[0] * s, v[1] + w[1] * s])}`;
  };
  // the lesson's rectangle A(−3, −1.8), B(3, −1.8), C(3, 1.8), D(−3, 1.8) and rhombus A(−2.6, −1.4), B(0.9, −1.4),
  // C(2.908, 1.467), D(−0.592, 1.467) with E(0.154, 0.034), 34 px to a unit, the rectangle left, the rhombus right
  const k = 34;
  const Wr = (x, y) => [124 + k * x, 138 - k * y];
  const Wh = (x, y) => [357 + k * (x - 0.154), 138 - k * (y - 0.034)];
  const rA = Wr(-3, -1.8), rB = Wr(3, -1.8), rC = Wr(3, 1.8), rD = Wr(-3, 1.8);
  const hA = Wh(-2.6, -1.4), hB = Wh(0.9, -1.4), hC = Wh(2.908, 1.467), hD = Wh(-0.592, 1.467), hE = Wh(0.154, 0.034);
  const line = (name, d, color, w = 2.5) => `<path data-a="${name}" pathLength="1" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const mark = (name, d, color, w = 2) => `<path data-a="${name}" d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  const name = (a, s, p, dx, dy) => `<text data-a="${a}" x="${f(p[0] + dx)}" y="${f(p[1] + dy)}" text-anchor="middle" fill="${white}" style="font-size:14px">${s}</text>`;
  const c = (cls, s) => `<span class="c-${cls}">${s}</span>`;
  const nb = (s) => s.replace(/ /g, ' '); // an equation never breaks across lines

  window.LESSON_SUMMARY = {
    key: `Rectangle: <span data-fly="eq">${c('peri', 'AC')}&nbsp;=&nbsp;DB</span><br>Rhombus: <span data-fly="perp">${c('peri', 'AC')}&nbsp;⊥&nbsp;DB</span><br>Square: both`,
    keep: [
      `Every rectangle is a parallelogram: its opposite angles are equal, so the Opposite Angles Test applies. Every rhombus is one too: its opposite sides are equal, so the Opposite Sides Test applies.`,
      `A rectangle’s diagonals are equal: ${nb('△DAB ≅ △CBA')} by S.A.S., using the right angles at A and B, so ${nb('DB =')} ${c('peri', 'CA')}. In rectangle JAME that gave ${nb('SE =')} ${c('peri', 'JS')} = 13 and a perimeter of ${nb('13 + 13 + 24 = 50')} for △JSE.`,
      `A rhombus’s diagonals are perpendicular: B and D are each as far from A as from C, so line BD is the perpendicular bisector of ${c('peri', 'AC')}.`,
      `A square is a rectangle and a rhombus at once, so its diagonals are equal, perpendicular and bisect each other. The converse fails: a kite has perpendicular diagonals but is not a rhombus.`,
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<text data-a="rT" x="124" y="34" text-anchor="middle" fill="${gray}" style="font-size:15px">rectangle</text>
        ${line('rect', `M${P(rA)} L${P(rB)} L${P(rC)} L${P(rD)} Z`, white)}
        ${name('rN', 'A', rA, -10, 16)}${name('rN', 'B', rB, 10, 16)}${name('rN', 'C', rC, 10, -8)}${name('rN', 'D', rD, -10, -8)}
        ${mark('rSq', corner(rA, rB, rD, 10) + corner(rB, rC, rA, 10) + corner(rC, rD, rB, 10) + corner(rD, rA, rC, 10), white, 1.5)}
        ${line('rAC', `M${P(rA)} L${P(rC)}`, peri)}
        ${line('rDB', `M${P(rD)} L${P(rB)}`, white, 2)}
        ${mark('rTk', tick(rA, rC, 0.25), peri)}${mark('rTk', tick(rB, rD, 0.25), white)}
        <text data-a="rEq" x="124" y="262" text-anchor="middle" fill="${white}" style="font-size:19px"><tspan data-fly-src="eq"><tspan fill="${peri}">AC</tspan> = DB</tspan></text>
        <text data-a="hT" x="357" y="34" text-anchor="middle" fill="${gray}" style="font-size:15px">rhombus</text>
        ${line('rhom', `M${P(hA)} L${P(hB)} L${P(hC)} L${P(hD)} Z`, white)}
        ${name('hN', 'A', hA, -10, 14)}${name('hN', 'B', hB, 6, 18)}${name('hN', 'C', hC, 10, -6)}${name('hN', 'D', hD, -6, -8)}
        ${mark('hTk', tick(hA, hB, 0.5) + tick(hB, hC, 0.5) + tick(hC, hD, 0.5) + tick(hD, hA, 0.5), teal)}
        ${line('hAC', `M${P(hA)} L${P(hC)}`, peri)}
        ${line('hDB', `M${P(hD)} L${P(hB)}`, white, 2)}
        ${mark('hSq', corner(hE, hC, hB, 9), white, 1.5)}
        <circle data-a="hE" cx="${f(hE[0])}" cy="${f(hE[1])}" r="3.5" fill="${white}"/>
        ${name('hE', 'E', hE, -17, -4)}
        <text data-a="hPerp" x="357" y="262" text-anchor="middle" fill="${white}" style="font-size:19px"><tspan data-fly-src="perp"><tspan fill="${peri}">AC</tspan> ⊥ DB</tspan></text>`,
      steps: [['rT', 'fade', 0, 300], ['rect', 'draw', 100, 600], ['rN', 'fade', 400, 300], ['rSq', 'fade', 650, 250],
        ['rAC', 'draw', 850, 420], ['rDB', 'draw', 1000, 420], ['rTk', 'pop', 1400, 250], ['rEq', 'fade', 1450, 350],
        ['hT', 'fade', 1450, 300], ['rhom', 'draw', 1550, 550], ['hN', 'fade', 1850, 300], ['hTk', 'pop', 2050, 250],
        ['hAC', 'draw', 2150, 380], ['hDB', 'draw', 2250, 380], ['hE', 'pop', 2550, 200], ['hSq', 'pop', 2600, 220], ['hPerp', 'fade', 2600, 350]],
      end: 3000,
    },
    strip: [
      { svg: `<path d="M6 8 H56 V34 H6 Z"/><path d="M6 8 L56 34"/><path d="M6 34 L56 8" stroke="${peri}" stroke-width="1.8"/>`, value: 'diagonals equal', label: 'rectangle', beat: 'rect-diag-thm' },
      { svg: `<path d="M4 34 H36 L54.6 8 H22.6 Z"/><path d="M22.6 8 L36 34"/><path d="M4 34 L54.6 8" stroke="${peri}" stroke-width="1.8"/>`, value: 'diagonals ⊥', label: 'rhombus', beat: 'rhom-diag-thm' },
      { svg: `<path d="M14 4 H48 V38 H14 Z"/><path d="M14 4 L48 38"/><path d="M14 38 L48 4" stroke="${peri}" stroke-width="1.8"/>`, value: 'equal and ⊥', label: 'square', beat: 'square-diag' },
    ],
    parts: [
      { title: 'A face made of squares', beat: 'portrait', still: 'tile' },
      { title: 'Rectangles are parallelograms', beat: 'recall-names', still: 'rect-para' },
      { title: 'Equal diagonals', beat: 'rect-diag-guess', still: 'rect-diag-sas' },
      { title: 'Rhombuses are parallelograms', beat: 'rhombus', still: 'rhom-para' },
      { title: 'Perpendicular diagonals', beat: 'rhom-diag-guess', still: 'rhom-diag-proof' },
      { title: 'A square is both', beat: 'square', still: 'square-diag' },
      { title: 'Perpendicular is not enough', beat: 'kite-guess', still: 'kite-explore' },
      { title: 'Your turn: rectangle JAME', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'rect-para-guess', q: 'Is every rectangle a parallelogram?', opts: { yes: 'Yes', no: 'No', some: 'Only some rectangles' }, right: 'yes', see: 'rect-para' },
      { beat: 'rect-diag-guess', q: 'A rectangle’s diagonals AC and DB', opts: { ac: 'AC is longer', eq: 'AC = DB', db: 'DB is longer', dep: 'It depends on the rectangle' }, right: 'eq', see: 'rect-diag-thm' },
      { beat: 'rhom-para-guess', q: 'Which test makes a rhombus a parallelogram?', opts: { sides: 'Opposite Sides Test', angles: 'Opposite Angles Test', diag: 'Diagonals Test' }, right: 'sides', see: 'rhom-para' },
      { beat: 'rhom-diag-guess', q: 'Where a rhombus’s diagonals cross', opts: { d45: '45°', d60: '60°', d90: '90°', dep: 'It depends on the rhombus' }, right: 'd90', see: 'rhom-diag-thm' },
      { beat: 'square-guess', q: 'Where the squares belong', opts: { quad: 'Quadrilaterals', para: 'Parallelograms', rect: 'Rectangles', rhom: 'Rhombuses', square: 'Where Rectangles and Rhombuses overlap' }, right: 'square' },
      { beat: 'kite-guess', q: 'Perpendicular diagonals: a rhombus?', opts: { yes: 'Yes', no: 'No' }, right: 'no', see: 'kite-explore' },
      { beat: 'your-turn', q: 'Your turn: perimeter of △JSE', opts: { p37: '37', p50: '50', p68: '68', cant: 'Can’t tell' }, right: 'p50', see: 'your-turn-why' },
    ],
  };
})();
