// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: on a real line,
// Alder's and Brook's Thursday highs (80 and 81 °F) pop as a white and a lavender dot, and a gold brace between them reads
// their distance, 1°.
(function () {
  const X = (t) => 55 + 45 * (t - 76), Y = 190;
  const ticks = [], nums = [];
  for (let t = 76; t <= 84; t++) {
    ticks.push(`M${X(t)} ${Y - 6} V${Y + 6}`);
    nums.push(`<text x="${X(t)}" y="${Y + 30}" text-anchor="middle" fill="#888888">${t}</text>`);
  }
  const a = X(80), b = X(81), m = (a + b) / 2, top = Y - 30;
  const brace = `M${a} ${Y - 14} Q${a} ${top} ${a + 10} ${top} L${m - 6} ${top} Q${m} ${top} ${m} ${top - 10} Q${m} ${top} ${m + 6} ${top} L${b - 10} ${top} Q${b} ${top} ${b} ${Y - 14}`;
  const i = (s) => `<i>${s}</i>`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-gold">|</span>${i('b')} − ${i('a')}<span class="c-gold">|</span> = the distance from ${i('a')} to ${i('b')}`,
    keep: [
      'Every real number is a point on the line: rational ones have stopping or repeating decimals; irrational ones like √2 don’t.',
      'In an interval a parenthesis leaves the end out and a bracket keeps it; ∩ is the overlap, ∪ is everything in either.',
      '|<i>a</i>| is a distance, so it’s never negative: |π − 4| = 4 − π.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="line" pathLength="1" d="M20 ${Y} H450" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path data-a="ticks" d="${ticks.join('')}" stroke="#FFFFFF" stroke-width="2" fill="none" style="opacity:0"/>
        <g data-a="nums" font-size="18" style="opacity:0">${nums.join('')}</g>
        <circle data-a="alder" cx="${a}" cy="${Y}" r="8" fill="#FFFFFF"/>
        <circle data-a="brook" cx="${b}" cy="${Y}" r="8" fill="#C08CE8"/>
        <path data-a="brace" pathLength="1" d="${brace}" stroke="#F0AC5F" stroke-width="3" fill="none"/>
        <text data-a="gap" x="${m}" y="${top - 22}" text-anchor="middle" font-size="26" fill="#F0AC5F" style="opacity:0">1°</text>`,
      steps: [['line', 'draw', 0, 500], ['ticks', 'fade', 300, 300], ['nums', 'fade', 400, 300],
        ['alder', 'pop', 900, 250], ['brook', 'pop', 1150, 250], ['brace', 'draw', 1450, 500], ['gap', 'fade', 1950, 300]],
      end: 2300,
    },
    parts: [
      { title: 'How close were the towns?', beat: 'highs' },
      { title: 'Kinds of numbers', beat: 'counting', still: 'real-numbers' },
      { title: 'Repeating decimals', beat: 'repeat-guess', still: 'subtract' },
      { title: 'The Distributive Property', beat: 'garden', still: 'distribute' },
      { title: 'Intervals', beat: 'intervals', still: 'union' },
      { title: 'Absolute value and distance', beat: 'abs', still: 'distance' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'close-guess', q: 'The day the two towns’ highs were closest', opts: { thu: 'Thursday (−1)', wed: 'Wednesday (−8)', mon: 'Monday (+4)' }, right: 'thu', see: 'resolve' },
      { beat: 'repeat-guess', q: 'Is 2.1363636… rational?', opts: { yes: 'Yes, it’s a ratio of integers', no: 'No, it goes on forever', unk: 'Can’t tell without a calculator' }, right: 'yes', see: 'subtract' },
      { beat: 'which-irr', q: 'The irrational one', opts: { s7: '√7', s9: '√9', rep: '0.454545…', pi7: '−22/7' }, right: 's7' },
      { beat: 'garden-guess', q: '12(25 + x) without parentheses', opts: { r: '300 + 12x', w1: '300 + x', w2: '300x' }, right: 'r', see: 'distribute' },
      { beat: 'order-guess', q: 'The larger of −2.5 and −√5', opts: { rs5: '−√5 is larger', r25: '−2.5 is larger' }, right: 'rs5' },
      { beat: 'smallest-guess', q: 'The smallest number in (0, 1)', opts: { none: 'There isn’t one', zero: '0', tiny: '0.000001' }, right: 'none', see: 'zoom' },
      { beat: 'both-guess', q: '(−1, 4) ∩ [2, 6]', opts: { i1: '[2, 4)', i2: '(2, 4]', i3: '(−1, 6]' }, right: 'i1', see: 'union' },
      { beat: 'your-turn', q: 'Your turn: |√5 − 3| without bars', opts: { right: '3 − √5', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
