// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the sign chart of (x + 2)(x − 4): the
// line draws; the zeros −2 (white) and 4 (lavender) drop with gray dashed cuts; the rows x + 2 and x − 4 write their signs;
// the product row writes + − +; and [−2, 4] grows blue over the line.
(function () {
  const X = (x) => 150 + (x + 5) * 25; // world x to svg px: the line runs from −5 (150) to 7 (450)
  const i = (t) => `<i>${t}</i>`;
  const LY = 62, R1 = 130, R2 = 175, RULE = 198, PR = 236;
  const mids = [-3.5, 1, 5.5];
  const sign = (s, y, k, color = '#FFFFFF') => `<text x="${X(mids[k])}" y="${y + 8}" text-anchor="middle" font-size="24" fill="${color}">${s}</text>`;
  const row = (id, y, name, color, signs) => `<g data-a="${id}" style="opacity:0"><text x="128" y="${y + 7}" text-anchor="end" font-size="20" fill="${color}">${name}</text>${signs.map((s, k) => sign(s, y, k)).join('')}</g>`;
  const ticks = Array.from({ length: 13 }, (_, k) => k - 5).map((v) => `M${X(v)} ${LY - 5} L${X(v)} ${LY + 5}`).join(' ');
  const nums = [-4, -2, 0, 2, 4, 6].map((v) => `<text x="${X(v)}" y="${LY + 24}" text-anchor="middle" font-size="14" fill="#888888">${String(v).replace('-', '−')}</text>`).join('');
  window.LESSON_SUMMARY = {
    key: `${i('c')} &lt; 0: &nbsp; ${i('a')} &lt; ${i('b')} &nbsp;⟺&nbsp; ${i('ca')} <span style="color:#58C4DD">&gt;</span> ${i('cb')}`,
    keep: [
      'Solve like an equation, but multiplying or dividing by a negative number reverses the inequality.',
      'For a product or quotient: 0 on one side, factor, test one value in each piece the zeros make, check the ends.',
      '|x − a| < c is the interval (a − c, a + c); |x − a| > c is two rays away from a.',
    ],
    hero: {
      viewBox: '0 0 470 270',
      svg: `<path data-a="line" pathLength="1" d="M${X(-5) - 10} ${LY} L${X(7) + 10} ${LY}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <g data-a="ticks" style="opacity:0"><path d="${ticks}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>${nums}</g>
        <g data-a="zeros" style="opacity:0"><path d="M${X(-2)} ${LY + 30} L${X(-2)} ${PR + 18} M${X(4)} ${LY + 30} L${X(4)} ${PR + 18}" stroke="#888888" stroke-width="1.5" stroke-dasharray="5 5" fill="none"/>
          <circle cx="${X(-2)}" cy="${LY}" r="6" fill="#FFFFFF"/><circle cx="${X(4)}" cy="${LY}" r="6" fill="#C08CE8"/></g>
        ${row('r1', R1, 'x + 2', '#FFFFFF', ['−', '+', '+'])}
        ${row('r2', R2, 'x − 4', '#C08CE8', ['−', '−', '+'])}
        <path data-a="rule" pathLength="1" d="M20 ${RULE} L${X(7)} ${RULE}" stroke="#888888" stroke-width="1" fill="none"/>
        ${row('pr', PR, '(x + 2)(x − 4)', '#FFFFFF', ['+', '−', '+']).replace('font-size="20"', 'font-size="17"')}
        <path data-a="sol" pathLength="1" d="M${X(-2)} ${LY - 16} L${X(4)} ${LY - 16}" stroke="#58C4DD" stroke-width="6" fill="none"/>
        <g data-a="ends" style="opacity:0"><circle cx="${X(-2)}" cy="${LY - 16}" r="6" fill="#58C4DD"/><circle cx="${X(4)}" cy="${LY - 16}" r="6" fill="#58C4DD"/></g>`,
      steps: [['line', 'draw', 0, 450], ['ticks', 'fade', 350, 300], ['zeros', 'fade', 650, 350], ['r1', 'fade', 1000, 350], ['r2', 'fade', 1300, 350],
        ['rule', 'draw', 1600, 250], ['pr', 'fade', 1800, 350], ['sol', 'draw', 2150, 350], ['ends', 'fade', 2400, 200]],
      end: 2600,
    },
    parts: [
      { title: 'How long a garden?', beat: 'fence' },
      { title: 'Solutions are intervals', beat: 'table', still: 'ray' },
      { title: 'Reversing the sign', beat: 'flip-guess', still: 'between' },
      { title: 'Sign charts', beat: 'signs', still: 'sign-chart' },
      { title: 'Squares and fractions', beat: 'repeated-guess', still: 'quotient' },
      { title: 'Absolute value', beat: 'abs-guess', still: 'abs-outside' },
      { title: 'Modeling', beat: 'carnival', still: 'medicine' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'fence-guess', q: 'Which lengths of a 100 ft fence give at least 600 ft²', opts: { r: 'From 20 to 30 feet long', w1: '20 feet long or more', w2: 'Exactly 20 or 30 feet long' }, right: 'r', see: 'resolve' },
      { beat: 'flip-guess', q: '2 < 5 multiplied by −2', opts: { gt: '−4 > −10', lt: '−4 < −10' }, right: 'gt', see: 'flip' },
      { beat: 'linear-guess', q: 'The solution of 2x < 7x + 10', opts: { r: 'x > −2', w1: 'x < −2', w2: 'x > 2' }, right: 'r', see: 'linear' },
      { beat: 'quad-guess', q: 'Where (x + 2)(x − 4) ≤ 0', opts: { r: '[−2, 4]', w1: '(−∞, −2] ∪ [4, ∞)', w2: '(−∞, 4]' }, right: 'r', see: 'sign-chart' },
      { beat: 'repeated-guess', q: 'The solution of x(x − 2)²(x − 5) < 0', opts: { r: '(0, 2) ∪ (2, 5)', w1: '(0, 5)', w2: '(0, 2) ∪ (5, ∞)' }, right: 'r', see: 'repeated' },
      { beat: 'quotient-guess', q: 'The solution of (3 + x)/(3 − x) ≥ 1', opts: { r: '[0, 3)', w1: '[0, ∞)', w2: '[0, 3]' }, right: 'r', see: 'quotient' },
      { beat: 'abs-guess', q: 'The solution of |x − 4| < 3', opts: { r: '(1, 7)', w1: '(−∞, 7)', w2: '(−3, 3)' }, right: 'r', see: 'abs-distance' },
      { beat: 'carnival-guess', q: 'When Plan A is cheaper', opts: { more16: 'More than 16 rides', fewer16: 'Fewer than 16 rides', more8: 'More than 8 rides' }, right: 'more16', see: 'carnival-solve' },
      { beat: 'your-turn', q: 'Your turn: solve x² ≥ x + 12', opts: { right: '(−∞, −3] ∪ [4, ∞)', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
