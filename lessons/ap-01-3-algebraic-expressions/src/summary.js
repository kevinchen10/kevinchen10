// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: the field's outline
// draws, the mowed strip fills, the lavender inner square comes in, the strip splits into four pieces that pull apart, and
// "50² − 40² = 900" writes beneath, the 900 in blue.
(function () {
  const X = 125, Y = 20, s = 220, w = 22; // the field: 50 ft drawn as 220 px, the 5 ft strip as 22 px
  const R = (x0, y0, x1, y1) => `M${X + x0} ${Y + y0} H${X + x1} V${Y + y1} H${X + x0} Z`;
  // the pinwheel, in svg coordinates (y down): bottom, right, top, left, each with the way it pulls apart
  const pins = [[0, s - w, s - w, s, '0 0', '0 7'], [s - w, w, s, s, '0 0', '7 0'], [w, 0, s, w, '0 0', '0 -7'], [0, 0, w, s - w, '0 0', '-7 0']];
  const i = (t) => `<i>${t}</i>`, sup = (t) => `<sup class="c-peri">${t}</sup>`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-gold">(${i('A')} + ${i('B')})</span><span class="c-pink">(${i('A')} − ${i('B')})</span> = ${i('A')}${sup('2')} − ${i('B')}${sup('2')}`,
    keep: [
      'Like terms have the same power; add or subtract their numbers. A minus in front flips every sign.',
      'Multiply every term by every term, the tiles of a rectangle: (A + B)² = A² + 2AB + B².',
      'Factoring runs it backward: common factor first, then pairs, special formulas or grouping. Check by multiplying.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="field" pathLength="1" d="${R(0, 0, s, s)}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <path data-a="strip" d="${R(0, 0, s, s)} ${R(w, w, s - w, s - w)}" fill="#FFFFFF" fill-opacity="0.2" fill-rule="evenodd" stroke="none" style="opacity:0"/>
        <path data-a="inner" d="${R(w, w, s - w, s - w)}" stroke="#C08CE8" stroke-width="2.5" fill="#888888" fill-opacity="0.08" style="opacity:0"/>
        <g data-a="pins" style="opacity:0">${pins.map(([x0, y0, x1, y1, f, t], k) => `<g data-a="pin${k}" data-from="${f}" data-to="${t}"><path d="${R(x0, y0, x1, y1)}" stroke="#FFFFFF" stroke-width="2" fill="#FFFFFF" fill-opacity="0.25"/></g>`).join('')}</g>
        <text data-a="eq" x="${X + s / 2}" y="${Y + s + 48}" text-anchor="middle" font-size="26" fill="#FFFFFF" style="opacity:0">50² − 40² = <tspan fill="#58C4DD">900</tspan></text>`,
      steps: [['field', 'draw', 0, 500], ['strip', 'fade', 450, 300], ['inner', 'fade', 700, 300], ['pins', 'fade', 1050, 250],
        ['pin0', 'move', 1350, 500], ['pin1', 'move', 1350, 500], ['pin2', 'move', 1350, 500], ['pin3', 'move', 1350, 500], ['eq', 'fade', 2000, 400]],
      end: 2600,
    },
    parts: [
      { title: 'How much grass is cut?', beat: 'field' },
      { title: 'Polynomials', beat: 'terms', still: 'degree-guess' },
      { title: 'Adding and subtracting', beat: 'add', still: 'subtract' },
      { title: 'Multiplying', beat: 'product-area', still: 'foil' },
      { title: 'Special products', beat: 'square-guess', still: 'corner-cut' },
      { title: 'Factoring', beat: 'backwards', still: 'tiles' },
      { title: 'More factoring', beat: 'trial', still: 'grouping' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'field-guess', q: 'The area of a 5 ft strip round a 50 ft square field', opts: { a900: '900 square feet', a1000: '1000 square feet', a250: '250 square feet' }, right: 'a900', see: 'resolve' },
      { beat: 'degree-guess', q: 'The degree of 9 + 2x − x⁵ + 3x²', opts: { d5: '5', d4: '4', d0: '0' }, right: 'd5' },
      { beat: 'subtract-guess', q: '(x³ + 4x² − 3x + 1) − (2x³ − x² + 5x)', opts: { r: '−x³ + 5x² − 8x + 1', w: '−x³ + 3x² + 2x + 1' }, right: 'r', see: 'subtract' },
      { beat: 'product-guess', q: '(2x + 3)(x + 4)', opts: { r: '2x² + 11x + 12', w1: '2x² + 12', w2: '2x² + 7x + 12' }, right: 'r', see: 'foil' },
      { beat: 'square-guess', q: '(2x + 5)²', opts: { r: '4x² + 20x + 25', w1: '4x² + 25', w2: '2x² + 20x + 25' }, right: 'r', see: 'square-area' },
      { beat: 'pair-guess', q: 'Two numbers that multiply to 15 and add to 8', opts: { 35: '3 and 5', 115: '1 and 15', 44: '4 and 4' }, right: '35', see: 'tiles' },
      { beat: 'squares-guess', q: '9x² − 16 factored', opts: { r: '(3x − 4)(3x + 4)', w1: '(3x − 4)²', w2: '(9x − 16)(x + 1)' }, right: 'r', see: 'special' },
      { beat: 'your-turn', q: 'Your turn: factor 6x² + x − 12', opts: { right: '(3x − 4)(2x + 3)', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
