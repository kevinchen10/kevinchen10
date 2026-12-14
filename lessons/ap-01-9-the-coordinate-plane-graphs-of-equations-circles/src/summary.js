// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the hook's answer: the street grid fades
// in, the café appears at 6th & 6th, the twelve corners exactly 5 blocks from it light one by one (the four straight along the
// streets first), and the circle (x − 6)² + (y − 6)² = 25 draws through them.
(function () {
  const X0 = 110, Y0 = 285, s = 21; // block (x, y) sits at (X0 + s·x, Y0 − s·y)
  const px = (x) => X0 + s * x, py = (y) => Y0 - s * y;
  let grid = '';
  for (let v = 1; v <= 11; v++) grid += `M${px(v)} ${py(0.5)} V${py(11.5)} M${px(0.5)} ${py(v)} H${px(11.5)} `;
  const cx = px(6), cy = py(6);
  // the twelve corners: the four straight ones, then the eight with gaps 3 and 4
  const corners = [[11, 6], [6, 11], [1, 6], [6, 1], [10, 9], [9, 10], [3, 10], [2, 9], [2, 3], [3, 2], [9, 2], [10, 3]];
  const i = (t) => `<i>${t}</i>`, sup = (t) => `<sup class="c-peri">${t}</sup>`;
  window.LESSON_SUMMARY = {
    key: `(${i('x')} − <span class="c-gold">${i('h')}</span>)${sup('2')} + (${i('y')} − <span class="c-pink">${i('k')}</span>)${sup('2')} = ${i('r')}${sup('2')}`,
    keep: [
      'The distance between two points is √(across² + up²); the midpoint averages the x\'s and the y\'s.',
      'A graph is every point whose coordinates make the equation true; set y = 0 or x = 0 for the intercepts.',
      'A circle with center (h, k) and radius r is (x − h)² + (y − k)² = r²; complete the squares to find a hidden center.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid}" stroke="#888888" stroke-width="1" stroke-opacity="0.6" fill="none" style="opacity:0"/>
        <g data-a="cafe" style="opacity:0"><path d="M${cx - 6.3} ${cy - 6.3} L${cx - 4.6} ${cy + 6.7} H${cx + 4.6} L${cx + 6.3} ${cy - 6.3}" stroke="#FFFFFF" stroke-width="2" fill="#000000"/><path d="M${cx + 6} ${cy - 3} a3.2 3.2 0 0 1 0 6.4" stroke="#FFFFFF" stroke-width="2" fill="none"/></g>
        ${corners.map(([x, y], k) => `<circle data-a="c${k}" cx="${px(x)}" cy="${py(y)}" r="5.5" fill="#58C4DD" style="opacity:0"/>`).join('')}
        <circle data-a="circle" pathLength="1" cx="${cx}" cy="${cy}" r="${5 * s}" stroke="#FFFFFF" stroke-width="2.5" fill="none"/>`,
      steps: [['grid', 'fade', 0, 400], ['cafe', 'fade', 300, 300],
        ...corners.map((c, k) => [`c${k}`, 'pop', 650 + k * 95, 220]),
        ['circle', 'draw', 1850, 650]],
      end: 2600,
    },
    parts: [
      { title: 'Corners 5 blocks away', beat: 'city' },
      { title: 'Coordinates', beat: 'plane', still: 'strip-guess' },
      { title: 'Distance and midpoint', beat: 'distance', still: 'midpoint' },
      { title: 'Graphs of equations', beat: 'on-graph-guess', still: 'intercepts' },
      { title: 'Circles', beat: 'find-five', still: 'diameter' },
      { title: 'Hidden centers', beat: 'expanded', still: 'complete' },
      { title: 'Symmetry', beat: 'symmetry', still: 'origin' },
      { title: 'Your turn', beat: 'your-turn', still: 'your-turn-why' },
    ],
    guesses: [
      { beat: 'corners-guess', q: 'Street corners exactly 5 blocks from the café in a straight line', opts: { c4: '4 corners', c8: '8 corners', c12: '12 corners' }, right: 'c12', see: 'resolve' },
      { beat: 'address-guess', q: 'The point 3 left of the y-axis and 2 above the x-axis', opts: { r: '(−3, 2)', w1: '(2, −3)', w2: '(3, −2)' }, right: 'r' },
      { beat: 'strip-guess', q: 'The points with |y| < 2', opts: { r: 'The band between y = −2 and y = 2', w1: 'The band between x = −2 and x = 2', w2: 'Everything above y = 2' }, right: 'r' },
      { beat: 'closer-guess', q: 'Closer to A(4, 3): P(−1, 1) or Q(7, 8)?', opts: { P: 'P is closer', Q: 'Q is closer', same: 'They’re equally far' }, right: 'P' },
      { beat: 'midpoint-guess', q: 'Halfway between (2, 3) and (10, 9)', opts: { r: '(6, 6)', w1: '(4, 3)', w2: '(8, 6)' }, right: 'r', see: 'midpoint' },
      { beat: 'on-graph-guess', q: 'A point on the graph of y = x² − 3', opts: { r: '(2, 1)', w1: '(1, 2)', w2: '(−2, −7)' }, right: 'r' },
      { beat: 'intercept-guess', q: 'Where y = x² − 3 crosses the x-axis', opts: { r: 'x = √3 and x = −√3', w1: 'x = 3 and x = −3', w2: 'x = −3 only' }, right: 'r', see: 'intercepts' },
      { beat: 'circle-guess', q: 'The center and radius of (x − 3)² + (y + 2)² = 16', opts: { r: 'center (3, −2), radius 4', w1: 'center (−3, 2), radius 4', w2: 'center (3, −2), radius 16' }, right: 'r', see: 'circle-graph' },
      { beat: 'complete-guess', q: 'The number that completes x² + 8x to a perfect square', opts: { 16: '16', 64: '64', 4: '4' }, right: '16', see: 'complete' },
      { beat: 'sym-guess', q: 'The graph of x = y² − 2 is symmetric about', opts: { xaxis: 'The x-axis', yaxis: 'The y-axis', origin: 'The origin' }, right: 'xaxis' },
      { beat: 'your-turn', q: 'Your turn: the radius of x² + y² + 4x − 10y = 7', opts: { right: '6', tried: 'another answer first' }, right: 'right', see: 'your-turn-why' },
    ],
  };
})();
