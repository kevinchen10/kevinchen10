// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: two lanes, a short gold
// skid (30 ft) and one four times as long (120 ft), "×4" in gray between them; the speeds 30 and 60 mi/h write beside the skids
// and "×2" in blue: four times the skid is twice the speed.
(function () {
  const X0 = 30, k = 2.4;
  const A = { y: 60, d: 30 }, B = { y: 170, d: 120 };
  const lane = (y) => `M20 ${y} H450 M20 ${y + 48} H450`;
  const skid = (L) => `M${X0} ${L.y + 16} H${X0 + k * L.d} M${X0} ${L.y + 32} H${X0 + k * L.d}`;
  const i = (s) => `<i>${s}</i>`, sup = (s) => `<sup class="c-peri">${s}</sup>`;
  window.LESSON_SUMMARY = {
    key: `${i('a')}${sup(i('m'))} ${i('a')}${sup(i('n'))} = ${i('a')}${sup(`${i('m')}+${i('n')}`)} &nbsp;and&nbsp; ${i('a')}${sup(`${i('m')}/${i('n')}`)} = (${sup(i('n'))}√${i('a')})${sup(i('m'))}`,
    keep: [
      'Exponents count factors: add to multiply, subtract to divide, multiply for a power of a power. a⁰ = 1 and a⁻ⁿ = 1/aⁿ.',
      'ⁿ√a is the number whose nth power is a, and a^(m/n) = (ⁿ√a)ᵐ. Careful: √(a²) = |a|.',
      'Roots split over products, √(ab) = √a√b, never over sums.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="lanes" d="${lane(A.y)}${lane(B.y)}" stroke="#888888" stroke-width="2" fill="none" style="opacity:0"/>
        <path data-a="skidA" pathLength="1" d="${skid(A)}" stroke="#F0AC5F" stroke-width="4" fill="none"/>
        <path data-a="skidB" pathLength="1" d="${skid(B)}" stroke="#F0AC5F" stroke-width="4" fill="none"/>
        <text data-a="x4" x="${X0 + k * 60}" y="${(A.y + 48 + B.y) / 2 + 9}" text-anchor="middle" font-size="24" fill="#888888" style="opacity:0">×4</text>
        <text data-a="sA" x="${X0 + k * A.d + 14}" y="${A.y + 32}" font-size="22" fill="#FFFFFF" style="opacity:0">30 mi/h</text>
        <text data-a="sB" x="${X0 + k * B.d + 14}" y="${B.y + 32}" font-size="22" fill="#58C4DD" style="opacity:0">60 mi/h</text>
        <text data-a="x2" x="${X0 + k * B.d + 50}" y="${(A.y + 48 + B.y) / 2 + 9}" text-anchor="middle" font-size="26" fill="#58C4DD" style="opacity:0">×2</text>`,
      steps: [['lanes', 'fade', 0, 300], ['skidA', 'draw', 200, 400], ['skidB', 'draw', 650, 700], ['x4', 'fade', 1350, 300],
        ['sA', 'fade', 1600, 300], ['sB', 'fade', 1900, 300], ['x2', 'pop', 2150, 250]],
      end: 2400,
    },
    parts: [
      { title: 'How fast was the car?', beat: 'skid' },
      { title: 'Powers and their laws', beat: 'power', still: 'product-why' },
      { title: 'Zero and negative exponents', beat: 'zero-guess', still: 'negative' },
      { title: 'Scientific notation', beat: 'sci' },
      { title: 'Roots', beat: 'root', still: 'confess' },
      { title: 'Combining roots', beat: 'root-product', still: 'combine-area' },
      { title: 'Rational exponents', beat: 'third-guess', still: 'm-over-n' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'skid-guess', q: 'A skid four times as long: how many times as fast?', opts: { x2: '2 times as fast', x4: '4 times as fast', x16: '16 times as fast' }, right: 'x2', see: 'resolve' },
      { beat: 'sign-guess', q: 'Are (−2)⁴ and −2⁴ the same number?', opts: { diff: 'No: 16 and −16', same16: 'Yes, both are 16', samem: 'Yes, both are −16' }, right: 'diff' },
      { beat: 'product-guess', q: '2³ · 2⁴', opts: { p7: '2⁷', p12: '2¹²', f7: '4⁷' }, right: 'p7', see: 'product-why' },
      { beat: 'power-guess', q: '(x³)⁴', opts: { p12: 'x¹²', p7: 'x⁷', p81: 'x⁸¹' }, right: 'p12' },
      { beat: 'zero-guess', q: 'What must 7⁰ be?', opts: { one: '1', zero: '0', seven: '7' }, right: 'one', see: 'negative' },
      { beat: 'group-guess', q: '(3a²b)(4a²b⁶)', opts: { r: '12a⁴b⁷', w1: '12a⁴b⁶', w2: '7a⁴b⁷' }, right: 'r' },
      { beat: 'sci-guess', q: '0.000047 in scientific notation', opts: { r: '4.7 × 10⁻⁵', w1: '4.7 × 10⁵', w2: '47 × 10⁻⁶' }, right: 'r' },
      { beat: 'root-guess', q: 'The one that is not a real number', opts: { f4: '⁴√(−16)', c3: '∛(−125)', f5: '⁵√(−1)', z: '√0' }, right: 'f4' },
      { beat: 'undo-guess', q: '√((−6)²)', opts: { p6: '6', m6: '−6' }, right: 'p6', see: 'confess' },
      { beat: 'third-guess', q: 'The number whose cube is 8, 8^(1/3)', opts: { two: '2', eight3: '8/3', ttf: '24' }, right: 'two', see: 'm-over-n' },
      { beat: 'your-turn', q: 'Your turn: √12 + √75 in simplest radical form', opts: { right: '7√3', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
