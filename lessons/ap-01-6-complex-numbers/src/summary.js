// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: a short real line
// draws, the lavender value x² − 6x + 13 slides toward 0 and stops at 4, a gray brace marks "never reached", then √−16
// writes and turns into a pink 4i, and x = 3 ± 2i writes beneath (3 gold, ±2i pink).
(function () {
  const Y = 150, O = 50, u = 25; // the line at y = 150; 0 at x = 50; one unit is 25 px
  const X = (v) => O + v * u;
  const tick = (v) => `M${X(v)} ${Y - 7} V${Y + 7}`;
  // the brace under the line from 0 to 4
  const b0 = X(0), b1 = X(4), bm = (b0 + b1) / 2, by = Y + 40;
  const brace = `M${b0} ${by - 8} Q${b0} ${by} ${b0 + 12} ${by} H${bm - 10} Q${bm} ${by} ${bm} ${by + 9} Q${bm} ${by} ${bm + 10} ${by} H${b1 - 12} Q${b1} ${by} ${b1} ${by - 8}`;
  const i = (t) => `<i>${t}</i>`;
  window.LESSON_SUMMARY = {
    key: `<span class="c-pink">${i('i')}</span><sup>2</sup> = −1`,
    keep: [
      'i² = −1. A complex number a + bi has a real part a and an imaginary part b.',
      'Add and multiply like binomials, using i² = −1; to divide, multiply top and bottom by the conjugate.',
      '√−r = i√r: take out i first. Every quadratic has solutions, in conjugate pairs when not real.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="line" pathLength="1" d="M20 ${Y} H450 ${tick(0)} ${tick(4)} ${tick(13)}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <text data-a="nums" font-size="18" fill="#FFFFFF"><tspan x="${X(0)}" y="${Y + 28}" text-anchor="middle">0</tspan><tspan x="${X(4)}" y="${Y + 28}" text-anchor="middle">4</tspan><tspan x="${X(13)}" y="${Y + 28}" text-anchor="middle">13</tspan></text>
        <g data-a="dot" data-from="${X(13) - X(4)} 0" data-to="0 0"><circle cx="${X(4)}" cy="${Y}" r="8" fill="#C08CE8"/><text x="${X(4)}" y="${Y - 18}" text-anchor="middle" font-size="18" fill="#C08CE8"><tspan font-style="italic">x</tspan>² − 6<tspan font-style="italic">x</tspan> + 13</text></g>
        <path data-a="brace" pathLength="1" d="${brace}" stroke="#888888" stroke-width="2" fill="none"/>
        <text data-a="never" x="${bm}" y="${by + 30}" text-anchor="middle" font-size="17" fill="#888888">never reached</text>
        <g data-a="rootIn"><text data-a="root" data-from="0 0" data-to="0 -12" data-leave x="330" y="70" text-anchor="middle" font-size="30" fill="#FFFFFF" style="opacity:0">√−16</text></g>
        <text data-a="fouri" x="330" y="70" text-anchor="middle" font-size="30" fill="#EE8FC6">4<tspan font-style="italic">i</tspan></text>
        <text data-a="sol" x="330" y="275" text-anchor="middle" font-size="28" fill="#FFFFFF"><tspan font-style="italic">x</tspan> = <tspan fill="#F0AC5F">3</tspan> <tspan fill="#EE8FC6">± 2<tspan font-style="italic">i</tspan></tspan></text>`,
      steps: [['line', 'draw', 0, 450], ['nums', 'fade', 300, 250], ['dot', 'fade', 400, 200], ['dot', 'move', 600, 550],
        ['brace', 'draw', 1150, 300], ['never', 'fade', 1300, 250], ['rootIn', 'fade', 1450, 250], ['root', 'move', 1700, 450],
        ['fouri', 'pop', 2050, 300], ['sol', 'fade', 2250, 350]],
      end: 2600,
    },
    parts: [
      { title: 'Stuck at √−16', beat: 'stuck', still: 'why-never' },
      { title: 'A new number, i', beat: 'invent-i', still: 'parts' },
      { title: 'Square roots of negatives', beat: 'solve-guess', still: 'two-roots' },
      { title: 'Arithmetic', beat: 'add', still: 'multiply' },
      { title: 'Powers of i', beat: 'powers', still: 'power-guess' },
      { title: 'Conjugates and division', beat: 'conj-guess', still: 'divide' },
      { title: 'A rule that breaks', beat: 'root-guess', still: 'mixed' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'count-guess', q: 'How many solutions x² − 6x + 13 = 0 has', opts: { n0: 'None', n1: 'One', n2: 'Two' }, right: 'n2', see: 'resolve' },
      { beat: 'parts-guess', q: 'The imaginary part of 4 − 7i', opts: { m7: '−7', m7i: '−7i', p4: '4' }, right: 'm7' },
      { beat: 'solve-guess', q: 'A solution of x² + 25 = 0', opts: { p5i: '5i', m5: '−5', p25i: '25i' }, right: 'p5i', see: 'two-roots' },
      { beat: 'subtract-guess', q: '(2 + 6i) − (5 − 3i)', opts: { r: '−3 + 9i', w: '−3 + 3i', w2: '3 − 9i' }, right: 'r' },
      { beat: 'multiply-guess', q: '(2 + 6i)(5 − 3i)', opts: { r: '28 + 24i', w1: '−8 + 24i', w2: '10 − 18i' }, right: 'r', see: 'multiply' },
      { beat: 'power-guess', q: 'i³⁰', opts: { m1: '−1', p1: '1', mi: '−i' }, right: 'm1' },
      { beat: 'conj-guess', q: '(3 + 4i)(3 − 4i)', opts: { r: '25', w1: '−7', w2: '9 − 16i' }, right: 'r', see: 'conjugate' },
      { beat: 'divide-guess', q: 'What to multiply the top and bottom of (4 + 3i)/(1 + 2i) by', opts: { c: '1 − 2i', s: '1 + 2i', i: 'i' }, right: 'c', see: 'divide' },
      { beat: 'root-guess', q: '√−4 · √−9', opts: { m6: '−6', p6: '6', i6: '6i' }, right: 'm6', see: 'confess' },
      { beat: 'pair-guess', q: 'The other solution of x² + 4x + 13 = 0, if one is −2 + 3i', opts: { c: '−2 − 3i', n: '2 − 3i', s: '2 + 3i' }, right: 'c', see: 'pairs' },
      { beat: 'your-turn', q: 'Your turn: write (7 + i)/(1 − i) as a + bi', opts: { right: '3 + 4i', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
