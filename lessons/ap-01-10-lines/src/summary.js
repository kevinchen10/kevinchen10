// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: the pool's plane, the two
// readings (2 h: 3 ft and 6 h: 6 ft) pop, the gold run and the pink rise draw between them, the line runs on through them and
// back to the y-axis (dashed where no one watched), and its intercept (0, 1.5) pops blue: the depth when the hose went on.
(function () {
  const X0 = 70, Y0 = 262, s = 30; // the plane's point (t, y) sits at (X0 + s·t, Y0 − s·y)
  const px = (t) => X0 + s * t, py = (y) => Y0 - s * y;
  let grid = '';
  for (let v = 1; v <= 8; v++) grid += `M${px(v)} ${py(0)} V${py(7.5)} `;
  for (let v = 1; v <= 7; v++) grid += `M${px(0)} ${py(v)} H${px(8.5)} `;
  const i = (t) => `<i>${t}</i>`, sub = (t) => `<sub>${t}</sub>`;
  const whole = (t) => t.replace(/ /g, '\u00a0'); // an equation that never wraps mid-way
  window.LESSON_SUMMARY = {
    key: `<span class="c-pink">${i('y')} − ${i('y')}${sub('1')}</span> = ${i('m')}(<span class="c-gold">${i('x')} − ${i('x')}${sub('1')}</span>), &nbsp; ${i('m')} = <span class="c-pink">rise</span> / <span class="c-gold">run</span>`,
    keep: [
      'Slope = rise over run, the same between any two points of a line; vertical lines have no slope.',
      `A point and a slope give the line: ${whole('y − y₁ = m(x − x₁)')}, or ${whole('y = mx + b')} with b the y-intercept.`,
      'Parallel: equal slopes. Perpendicular: slopes multiply to −1.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid}" stroke="#888888" stroke-width="1" stroke-opacity="0.45" fill="none"/>
        <g data-a="axes"><path d="M${px(0)} ${py(-0.4)} V${py(7.8)} M${px(-0.4)} ${py(0)} H${px(8.8)}" stroke="#FFFFFF" stroke-width="2" fill="none"/>
          <text x="${px(8.8)}" y="${py(0) - 8}" text-anchor="end" font-size="15" fill="#F0AC5F">t (hours)</text>
          <text x="${px(0) + 8}" y="${py(7.5)}" font-size="15" fill="#EE8FC6">y (feet)</text></g>
        <path data-a="back" pathLength="1" d="M${px(2)} ${py(3)} L${px(0)} ${py(1.5)}" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="0.03 0.03" fill="none"/>
        <path data-a="line" pathLength="1" d="M${px(2)} ${py(3)} L${px(8.4)} ${py(7.8)}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>
        <path data-a="run" pathLength="1" d="M${px(2)} ${py(3)} H${px(6)}" stroke="#F0AC5F" stroke-width="3.5" fill="none"/>
        <path data-a="rise" pathLength="1" d="M${px(6)} ${py(3)} V${py(6)}" stroke="#EE8FC6" stroke-width="3.5" fill="none"/>
        <circle data-a="P" cx="${px(2)}" cy="${py(3)}" r="6" fill="#FFFFFF"/>
        <circle data-a="Q" cx="${px(6)}" cy="${py(6)}" r="6" fill="#FFFFFF"/>
        <g data-a="b"><circle cx="${px(0)}" cy="${py(1.5)}" r="7" fill="#58C4DD"/>
          <text x="${px(0) + 12}" y="${py(1.5) + 18}" font-size="17" fill="#58C4DD">1.5 ft</text></g>`,
      steps: [['grid', 'fade', 0, 350], ['axes', 'fade', 100, 350], ['P', 'pop', 450, 220], ['Q', 'pop', 620, 220],
        ['run', 'draw', 850, 400], ['rise', 'draw', 1250, 400], ['line', 'draw', 1700, 450], ['back', 'fade', 2150, 300], ['b', 'pop', 2450, 200]],
      end: 2650,
    },
    parts: [
      { title: 'How deep at the start?', beat: 'pool' },
      { title: 'Slope', beat: 'plot', still: 'any-two' },
      { title: 'Equations of lines', beat: 'four-lines', still: 'either-point' },
      { title: 'Slope-intercept form', beat: 'slope-intercept', still: 'solve-for-y' },
      { title: 'Every line', beat: 'vertical-guess', still: 'intercepts' },
      { title: 'Parallel lines', beat: 'family', still: 'parallel-guess' },
      { title: 'Perpendicular lines', beat: 'perp-guess', still: 'corner-guess' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'pool-guess', q: 'How deep the pool was when the hose was turned on', opts: { d15: '1.5 feet', d1: '1 foot', d0: '0 feet: it was empty' }, right: 'd15', see: 'resolve' },
      { beat: 'slope-guess', q: 'The slope of the line through A(−2, 4) and B(4, 1)', opts: { r: '−1/2', w1: '−2', w2: '1/2' }, right: 'r' },
      { beat: 'two-points-guess', q: 'An equation of the line through (−1, 1) and (2, 7)', opts: { r: 'y − 1 = 2(x + 1)', w1: 'y − 1 = 2(x − 1)', w2: 'y − 1 = ½(x + 1)' }, right: 'r', see: 'either-point' },
      { beat: 'read-guess', q: 'The slope and y-intercept of 4y + 3x = 8', opts: { r: 'm = −3/4, b = 2', w1: 'm = 3, b = 8', w2: 'm = 3/4, b = 2' }, right: 'r', see: 'solve-for-y' },
      { beat: 'vertical-guess', q: 'The vertical line through (4, −1)', opts: { r: 'x = 4', w1: 'y = 4', w2: 'y = −1' }, right: 'r' },
      { beat: 'intercepts-guess', q: 'Where 2x − 5y − 10 = 0 crosses the x-axis', opts: { x5: '(5, 0)', x10: '(10, 0)', xm2: '(−2, 0)' }, right: 'x5', see: 'intercepts' },
      { beat: 'parallel-guess', q: 'The slope of a line parallel to 4x − 2y = 5', opts: { s2: '2', s4: '4', sm2: '−2' }, right: 's2' },
      { beat: 'perp-guess', q: 'The slope after a quarter turn of a line of slope 2/3', opts: { r: '−3/2', w1: '3/2', w2: '−2/3' }, right: 'r', see: 'perp-turn' },
      { beat: 'corner-guess', q: 'The right angle of triangle P(2, 1), R(8, 3), Q(6, 9)', opts: { cP: 'At P', cQ: 'At Q', cR: 'At R' }, right: 'cR' },
      { beat: 'your-turn', q: 'Your turn: the line through (3, 1) perpendicular to 3x − 2y = 8', opts: { right: 'y = −⅔x + 3', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
