// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: the circuit's wires
// draw, then the white and lavender zigzags; "3 Ω" and "6 Ω" write; gray chevrons run along the lead and split at A; and
// "R = 18/9 = 2 Ω" writes under it, the 2 blue, then white. The summary cancels the hero's animations when the intro ends
// (shared/src/summary.js settle), so the resting hero is the svg's own styles: every part is visible there except the blue
// copy of the result ("eq", opacity 0), which shows only during the intro, under the white one that fades in over it.
(function () {
  const X = (x) => 45 + (x + 2) * 27, Y = (y) => 200 - y * 30; // world (circuit grid units) to svg px
  const P = (pts) => pts.map(([x, y], k) => `${k ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`).join(' ');
  const zig = (y) => { const out = [[3, y]]; for (let i = 0; i < 12; i++) out.push([3 + (i + 0.5) / 3, y + (i % 2 ? -0.4 : 0.4)]); out.push([7, y]); return out; };
  const chev = ([x, y]) => P([[x - 0.13, y + 0.22], [x + 0.13, y], [x - 0.13, y - 0.22]]);
  const wires = [[[-2, 2], [0, 2]], [[10, 2], [12, 2]], [[0, 2], [0, 4], [3, 4]], [[7, 4], [10, 4], [10, 2]], [[0, 2], [0, 0], [3, 0]], [[7, 0], [10, 0], [10, 2]]].map(P).join(' ');
  const i = (t) => `<i>${t}</i>`;
  const C = '<span class="c-pink"><i>C</i></span>';
  window.LESSON_SUMMARY = {
    key: `<span class="s-frac"><span>${i('A')}${C}</span><span>${i('B')}${C}</span></span> = <span class="s-frac"><span>${i('A')}</span><span>${i('B')}</span></span> <span class="c-gray" style="font-size:.6em">(${C} ≠ 0)</span>`,
    keep: [
      'Factor, then cancel only common factors, never terms; keep out every x that makes a bottom 0.',
      'Multiply straight across; to divide, turn the divisor over; to add, rewrite over the LCD and add the tops.',
      'Clear a compound fraction with the LCD of its parts, and a root below with its conjugate.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="wires" pathLength="1" d="${wires}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <path data-a="z1" pathLength="1" d="${P(zig(4))}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <path data-a="z2" pathLength="1" d="${P(zig(0))}" stroke="#C08CE8" stroke-width="2.5" fill="none"/>
        <circle cx="${X(-2)}" cy="${Y(2)}" r="5" fill="#000000" stroke="#FFFFFF" stroke-width="2"/><circle cx="${X(12)}" cy="${Y(2)}" r="5" fill="#000000" stroke="#FFFFFF" stroke-width="2"/>
        <circle cx="${X(0)}" cy="${Y(2)}" r="4" fill="#FFFFFF"/><circle cx="${X(10)}" cy="${Y(2)}" r="4" fill="#FFFFFF"/>
        <text data-a="l1" x="${X(5)}" y="${Y(4.75)}" text-anchor="middle" font-size="22" fill="#FFFFFF">3 Ω</text>
        <text data-a="l2" x="${X(5)}" y="${Y(-1.25)}" text-anchor="middle" font-size="22" fill="#C08CE8">6 Ω</text>
        <path data-a="lead" d="${[[-1.5, 2], [-1, 2], [-0.5, 2]].map(chev).join(' ')}" stroke="#888888" stroke-width="2" fill="none"/>
        <path data-a="split" d="${[[1.5, 4], [1.5, 0]].map(chev).join(' ')}" stroke="#888888" stroke-width="2" fill="none"/>
        <text data-a="eq" x="${X(5)}" y="282" text-anchor="middle" font-size="26" fill="#FFFFFF" style="opacity:0">R = 18/9 = <tspan fill="#58C4DD">2 Ω</tspan></text>
        <text data-a="eqW" x="${X(5)}" y="282" text-anchor="middle" font-size="26" fill="#FFFFFF">R = 18/9 = 2 Ω</text>`,
      steps: [['wires', 'draw', 0, 600], ['z1', 'draw', 450, 450], ['z2', 'draw', 450, 450], ['l1', 'fade', 900, 300], ['l2', 'fade', 900, 300],
        ['lead', 'fade', 1200, 300], ['split', 'fade', 1450, 300], ['eq', 'fade', 1800, 350], ['eqW', 'fade', 2300, 300]],
      end: 2700,
    },
    parts: [
      { title: 'Two resistors', beat: 'circuit' },
      { title: 'Domain', beat: 'rational', still: 'domain-root' },
      { title: 'Canceling', beat: 'hole', still: 'terms-not-factors' },
      { title: 'Multiplying and dividing', beat: 'multiply', still: 'divide' },
      { title: 'Adding and subtracting', beat: 'add-guess', still: 'subtract' },
      { title: 'Fractions of fractions; roots', beat: 'compound', still: 'conjugate' },
      { title: 'Common errors', beat: 'errors-guess', still: 'errors' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'circuit-guess', q: 'The total resistance of 3 Ω and 6 Ω in parallel', opts: { a2: '2 ohms', a9: '9 ohms', a45: '4.5 ohms' }, right: 'a2', see: 'resolve' },
      { beat: 'domain-guess', q: 'The domain of (x + 1)/(x² − x − 6)', opts: { r: 'all x except 3 and −2', w1: 'all x except −1', w2: 'all real numbers' }, right: 'r', see: 'domain' },
      { beat: 'cancel-guess', q: '(x² − 4)/(x² − x − 2) in lowest terms', opts: { r: '(x + 2)/(x + 1)', w1: '4/(x + 2)', w2: '(x − 2)/(x − 1)' }, right: 'r', see: 'terms-not-factors' },
      { beat: 'divide-guess', q: 'The first move in dividing by a fraction', opts: { r: 'Flip the second fraction, then multiply', w1: 'Flip the first fraction, then multiply', w2: 'Multiply them straight across' }, right: 'r', see: 'divide' },
      { beat: 'add-guess', q: '1/2 + 1/3', opts: { r: '5/6', w1: '1/5', w2: '2/5' }, right: 'r', see: 'common-bottom' },
      { beat: 'lcd-guess', q: 'The LCD of (x − 2)(x + 2) and (x + 2)²', opts: { r: '(x − 2)(x + 2)²', w1: '(x − 2)(x + 2)³', w2: '(x + 2)²' }, right: 'r', see: 'subtract' },
      { beat: 'conjugate-guess', q: 'What clears the root from 4/(3 + √5)', opts: { r: '3 − √5', w1: '√5', w2: '3 + √5' }, right: 'r', see: 'conjugate' },
      { beat: 'errors-guess', q: 'True for all positive a and b', opts: { r: '√(ab) = √a √b', w1: '√(a + b) = √a + √b', w2: '1/a + 1/b = 1/(a + b)' }, right: 'r', see: 'errors' },
      { beat: 'your-turn', q: 'Your turn: 2/(x + 1) + 1/(x − 3) as one fraction', opts: { right: '(3x − 5)/((x + 1)(x − 3))', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
