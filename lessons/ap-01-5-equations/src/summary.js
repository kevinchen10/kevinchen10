// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: the height ruler draws,
// the arrow flies up and back down while its gold time point runs from 0 to 10 s along the time line, and at the top "400 ft"
// writes in blue, then turns white.
(function () {
  const RX = 110, G = 250, k = 0.44; // the ruler's x, the ground's y, and px per foot (500 ft = 220 px)
  const Y = (ft) => G - ft * k;
  const T0 = 200, T1 = 440, TY = 285; // the time line: 0 s at T0, 10 s at T1
  const L = 30; // the arrow's length in px
  // an arrow with its tip at (0, 0), pointing up (dir −1) or down (dir 1)
  const arrow = (dir) => `<path d="M0 ${-dir * L} V0" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
      <path d="M0 0 L-4 ${-dir * 8} L4 ${-dir * 8} Z" fill="#FFFFFF" stroke="none"/>
      <path d="M0 ${-dir * (L - 7)} L-5 ${-dir * (L + 1)} M0 ${-dir * (L - 7)} L5 ${-dir * (L + 1)}" stroke="#FFFFFF" stroke-width="2" fill="none"/>`;
  const ticks = Array.from({ length: 11 }, (_, i) => `M${RX - 7} ${Y(50 * i)} H${RX}`).join(' ');
  const labels = [100, 200, 300, 500].map((f) => `<text x="${RX - 12}" y="${Y(f) + 5}" text-anchor="end" font-size="15" fill="#888888">${f}</text>`).join('');
  const tticks = Array.from({ length: 11 }, (_, i) => `M${T0 + (T1 - T0) * i / 10} ${TY - 4} V${TY + 4}`).join(' ');
  const i = (t) => `<i>${t}</i>`, sup = (t) => `<sup class="c-peri">${t}</sup>`;
  // b² − 4ac under the root, with a gray bracket under it labeled "how many"
  const disc = `<span style="display:inline-flex;flex-direction:column;align-items:center;vertical-align:top;border-top:1.5px solid #FFFFFF;padding:0 .1em">
      <span>${i('b')}${sup('2')} − 4${i('a')}${i('c')}</span>
      <span style="width:100%;height:.25em;border:1.5px solid #888888;border-top:none;box-sizing:border-box"></span>
      <span class="c-gray" style="font-size:.42em;font-style:normal;line-height:1.2">how many</span></span>`;
  window.LESSON_SUMMARY = {
    key: `${i('x')} = <span class="s-frac"><span>−${i('b')} ± √${disc}</span><span>2${i('a')}</span></span>`,
    keep: [
      'Equivalent steps keep the solutions: add the same thing to both sides, or multiply by the same nonzero thing.',
      'Quadratics: 0 on one side, then factor, complete the square, or use the formula; b² − 4ac counts the solutions.',
      'After multiplying by an expression in x, or squaring, check every answer: some may be extraneous.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path d="M40 ${G} H190" stroke="#888888" stroke-width="2" fill="none"/>
        <path data-a="ruler" pathLength="1" d="M${RX} ${G} V${Y(500)}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path d="${ticks}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        ${labels}<text x="${RX - 12}" y="${Y(500) - 16}" text-anchor="end" font-size="15" fill="#888888">ft</text>
        <path d="M${RX - 22} ${G - 1} Q${RX} ${G - 22} ${RX + 22} ${G - 1} Z" stroke="#FFFFFF" stroke-width="2" fill="none"/>
        <path d="M${T0} ${TY} H${T1}" stroke="#FFFFFF" stroke-width="2" fill="none"/><path d="${tticks}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <text x="${T0}" y="${TY + 20}" text-anchor="middle" font-size="14" fill="#888888">0</text>
        <text x="${(T0 + T1) / 2}" y="${TY + 20}" text-anchor="middle" font-size="14" fill="#888888">5</text>
        <text x="${T1}" y="${TY + 20}" text-anchor="middle" font-size="14" fill="#888888">10 s</text>
        <g data-a="up" data-from="${RX} ${G - L}" data-to="${RX} ${Y(400)}" data-leave="" style="opacity:0">${arrow(-1)}</g>
        <g data-a="downIn"><g data-a="down" data-from="${RX + 0.01} ${Y(400)}" data-to="${RX} ${G}" transform="translate(${RX} ${G})">${arrow(1)}</g></g>
        <circle data-a="clock" data-from="0 0" data-to="${T1 - T0} 0" cx="${T0}" cy="${TY}" r="6" fill="#F0AC5F" style="transform:translate(${T1 - T0}px,0)"/>
        <text data-a="top" x="${RX - 12}" y="${Y(400) + 6}" text-anchor="end" font-size="18" fill="#58C4DD">400 ft</text>
        <text data-a="topW" x="${RX - 12}" y="${Y(400) + 6}" text-anchor="end" font-size="18" fill="#FFFFFF">400 ft</text>`,
      steps: [['ruler', 'draw', 0, 500], ['up', 'move', 250, 1150], ['clock', 'move', 250, 2300], ['top', 'fade', 1350, 300],
        ['downIn', 'fade', 1400, 60], ['down', 'move', 1450, 1100], ['topW', 'fade', 2300, 450]],
      end: 2800,
    },
    parts: [
      { title: 'How high?', beat: 'arrow' },
      { title: 'Linear equations', beat: 'equation', still: 'solve-for' },
      { title: 'Factoring', beat: 'land', still: 'factor' },
      { title: 'Completing the square', beat: 'simple-square', still: 'complete' },
      { title: 'The formula and the discriminant', beat: 'formula', still: 'heights' },
      { title: 'False solutions', beat: 'extra-guess', still: 'radical' },
      { title: 'Other types', beat: 'quad-type', still: 'abs' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'arrow-guess', q: 'The greatest height of an arrow shot up at 160 ft/s', opts: { a400: '400 feet', a800: '800 feet', a1600: '1600 feet' }, right: 'a400', see: 'resolve' },
      { beat: 'linear-guess', q: 'Solve 5x − 7 = 2x + 8', opts: { r: 'x = 5', w1: 'x = 15/7', w2: 'x = 1/3' }, right: 'r', see: 'linear' },
      { beat: 'factor-guess', q: 'Solve x² + 2x = 15', opts: { r: '3 and −5', w1: '15 and 13', w2: '−3 and 5' }, right: 'r', see: 'factor' },
      { beat: 'complete-guess', q: 'What makes x² + 10x + ▢ a perfect square', opts: { r: '25', w1: '100', w2: '5' }, right: 'r', see: 'complete-area' },
      { beat: 'formula-guess', q: 'Solve 2x² − 3x − 4 = 0', opts: { r: '(3 ± √41)/4', w1: '(−3 ± √41)/4', w2: '(3 ± √−23)/4' }, right: 'r', see: 'plug' },
      { beat: 'disc-guess', q: 'How many real solutions 9x² + 12x + 4 = 0 has', opts: { two: 'two', one: 'one', none: 'none' }, right: 'one', see: 'discriminant' },
      { beat: 'extra-guess', q: 'Which of −3 and 1 solve x/(x − 3) − 1/(x + 3) = 6/(x² − 9)', opts: { r: 'only x = 1', w1: 'both', w2: 'only x = −3' }, right: 'r', see: 'confess' },
      { beat: 'your-turn', q: 'Your turn: solve x − 1 = √(x + 5)', opts: { right: 'x = 4', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
