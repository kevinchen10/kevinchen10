// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is x² turned into the mystery curve in three
// steps, as in the resolve: 1 to the right (gold), stretched ×2 and flipped (pink), then 3 up (pink); 50 px to a unit.
(function () {
  const X = (x) => 35 + 50 * (x + 3), Y = (y) => 300 - 50 * (y + 1.5);
  // a curve y = f(x) as a path, over x0..x1
  const path = (f, x0, x1, n = 60) => {
    let d = '';
    for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; d += `${i ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(x)).toFixed(1)}`; }
    return d;
  };
  const grid = [];
  for (let x = -3; x <= 5.4; x += 1) grid.push(`M${X(x)} 0 V300`);
  for (let y = -1; y <= 4.5; y += 1) grid.push(`M0 ${Y(y)} H470`);
  const sq = (x) => x * x, r1 = (x) => (x - 1) ** 2, fl = (x) => -2 * (x - 1) ** 2, my = (x) => -2 * (x - 1) ** 2 + 3;
  const i = (s) => `<i>${s}</i>`;
  window.LESSON_SUMMARY = {
    key: `${i('y')} = <span class="c-pink">${i('a')}</span>·${i('f')}(${i('x')} − <span class="c-gold">${i('h')}</span>) + <span class="c-pink">${i('k')}</span>`,
    keep: [
      '<span class="c-pink"><i>k</i></span> and <span class="c-pink"><i>a</i></span> act on heights, as written: + 3 lifts 3, × 2 stretches ×2, a minus flips.',
      '<span class="c-gold"><i>h</i></span> and a number times <i>x</i> inside act on <i>x</i>, backwards: <i>x</i> − 2 moves right 2, 2<i>x</i> squeezes to half.',
      'Stretch and flip before you shift up: in −2(<i>x</i> − 1)² + 3 the 3 is added last.',
      'Even: a mirror image in the y-axis, <i>f</i>(−<i>x</i>) = <i>f</i>(<i>x</i>). Odd: the same after a half turn about the origin, <i>f</i>(−<i>x</i>) = −<i>f</i>(<i>x</i>).',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="axes" d="M0 ${Y(0)} H470 M${X(0)} 0 V300" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <path data-a="sq" pathLength="1" d="${path(sq, -2.12, 2.12)}" stroke="#FFFFFF" stroke-width="3" fill="none"/>
        <path data-a="right" pathLength="1" d="M${X(0)} ${Y(0) + 14} H${X(1)}" stroke="#F0AC5F" stroke-width="3" fill="none"/>
        <path data-a="s1" d="${path(r1, -1.12, 3.12)}" stroke="#C08CE8" stroke-width="2" stroke-dasharray="6 6" fill="none" style="opacity:0"/>
        <path data-a="s2" d="${path(fl, 0.14, 1.86)}" stroke="#EE8FC6" stroke-width="2" stroke-dasharray="6 6" fill="none" style="opacity:0"/>
        <path data-a="up" pathLength="1" d="M${X(1)} ${Y(0)} V${Y(3)}" stroke="#EE8FC6" stroke-width="3" fill="none"/>
        <path data-a="my" pathLength="1" d="${path(my, -0.5, 2.5)}" stroke="#8C93F5" stroke-width="3.5" fill="none"/>
        <circle data-a="top" cx="${X(1)}" cy="${Y(3)}" r="5" fill="#8C93F5"/>
        <text data-a="myL" x="${X(1)}" y="${Y(3) - 14}" text-anchor="middle" fill="#8C93F5">(1, 3)</text>`,
      steps: [['grid', 'fade', 0, 400], ['axes', 'fade', 0, 400], ['sq', 'draw', 150, 600],
        ['right', 'draw', 750, 350], ['s1', 'fade', 800, 350], ['s2', 'fade', 1200, 400],
        ['up', 'draw', 1650, 350], ['my', 'draw', 1800, 700], ['top', 'pop', 2400, 250], ['myL', 'fade', 2450, 300]],
      end: 2800,
    },
    parts: [
      { title: 'One shape, moved', beat: 'plane', still: 'mystery' },
      { title: 'Shifts: up, down, right', beat: 'up', still: 'why-right' },
      { title: 'Flips and symmetry', beat: 'flip-x', still: 'even-odd-guess' },
      { title: 'Stretches and squeezes', beat: 'stretch', still: 'squeeze-reveal' },
      { title: 'Putting it together', beat: 'order-guess', still: 'resolve' },
    ],
    guesses: [
      { beat: 'mystery-guess', q: 'The mystery curve’s formula', opts: { m1: 'y = −2(x − 1)² + 3', m2: 'y = −2(x + 1)² + 3', m3: 'y = −½(x − 1)² + 3' }, right: 'm1', see: 'resolve' },
      { beat: 'right-guess', q: 'Where y = (x − 2)² sits', opts: { r2: '2 units to the right', l2: '2 units to the left' }, right: 'r2', see: 'right-reveal' },
      { beat: 'flip-y-guess', q: 'Which way y = √(−x) opens', opts: { left: 'To the left', right: 'To the right' }, right: 'left' },
      { beat: 'even-odd-guess', q: 'The curve that lands on itself', opts: { g: 'g(x) = 2 − x²', f: 'f(x) = x³ + x', h: 'h(x) = x² + 2x' }, right: 'g' },
      { beat: 'squeeze-guess', q: 'Where y = g(2x) crosses', opts: { half: 'At −1, 0 and 1', double: 'At −4, 0 and 4' }, right: 'half', see: 'squeeze-reveal' },
      { beat: 'order-guess', q: 'Lift then stretch, or stretch then lift', opts: { diff: 'Different curves', same: 'The same curve' }, right: 'diff', see: 'order-reveal' },
    ],
  };
})();
