// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's general figure: right
// triangle ABC (leg a gold, leg b lavender, hypotenuse c periwinkle), the altitude h (white) dropped from C to D, cutting
// the hypotenuse into y (pink) and x (teal); then the two small triangles light up in the colors of their hypotenuses and
// the arcs show the matching angles that make all three similar. "h", "x", "y", "a" and "c" fly into the formulas.
// Coordinates are the lesson's figure (A (−4, −1.5), B (4, −1.5), C on the half circle at 70°), 46 px to a unit.
(function () {
  const S = 46, X = 235, Y = 222, rad = Math.PI / 180; // model (x, y), y up; AB lies on y = −1.5
  const r1 = (v) => Math.round(v * 10) / 10;
  const p = (x, y) => [r1(X + S * x), r1(Y - S * (y + 1.5))];
  const cx = 4 * Math.cos(70 * rad), cy = 4 * Math.sin(70 * rad) - 1.5;
  const A = p(-4, -1.5), B = p(4, -1.5), C = p(cx, cy), D = p(cx, -1.5);
  // an arc of radius r about V from heading d0 to heading d1 (degrees, counterclockwise as seen)
  const pt = (V, r, d) => [r1(V[0] + r * Math.cos(d * rad)), r1(V[1] - r * Math.sin(d * rad))];
  const arc = (V, r, d0, d1) => `M${pt(V, r, d0)} A${r} ${r} 0 0 0 ${pt(V, r, d1)}`;
  const angA = Math.atan2(A[1] - C[1], C[0] - A[0]) / rad, angB = 90 - angA;
  const toA = 180 + angA, toB = 360 - angB; // headings from C toward A and toward B
  const grid = [];
  for (let x = 20; x <= 450; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M20 ${y} H450`);
  const sq = (V, u, v, s) => `M${r1(V[0] + u[0] * s)} ${r1(V[1] + u[1] * s)} L${r1(V[0] + (u[0] + v[0]) * s)} ${r1(V[1] + (u[1] + v[1]) * s)} L${r1(V[0] + v[0] * s)} ${r1(V[1] + v[1] * s)}`;
  const dir = (P, Q) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
  const mid = (P, Q, dx = 0, dy = 0) => `x="${r1((P[0] + Q[0]) / 2 + dx)}" y="${r1((P[1] + Q[1]) / 2 + dy)}"`;
  const line = (name, P, Q, col, w) => `<path data-a="${name}" pathLength="1" d="M${P} L${Q}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  window.LESSON_SUMMARY = {
    key: '<span data-fly="h"><span class="c-white"><i>h</i></span></span><sup>2</sup> = <span data-fly="x"><span class="c-teal"><i>x</i></span></span><span data-fly="y"><span class="c-pink"><i>y</i></span></span>'
      + '<span class="c-gray" style="margin:0 .55em">·</span>'
      + '<span data-fly="a"><span class="c-gold"><i>a</i></span></span><sup>2</sup> = <span data-fly="c"><span class="c-peri"><i>c</i></span></span><span class="c-teal"><i>x</i></span>'
      + '<span class="c-gray" style="margin:0 .55em">·</span>'
      + '<span class="c-lav"><i>b</i></span><sup>2</sup> = <span class="c-peri"><i>c</i></span><span class="c-pink"><i>y</i></span>',
    keep: [
      'The <span class="c-white">altitude</span> to the hypotenuse cuts a right triangle into two smaller right triangles, and all three are similar: each small one has a right angle and shares ∠A or ∠B with △ABC.',
      'The altitude is the geometric mean of the two pieces of the hypotenuse: <span class="c-teal"><i>x</i></span>/<i>h</i> = <i>h</i>/<span class="c-pink"><i>y</i></span>, so <i>h</i><sup>2</sup> = <span class="c-teal"><i>x</i></span><span class="c-pink"><i>y</i></span>.',
      'Each leg is the geometric mean of the <span class="c-peri">hypotenuse</span> and its projection, the piece right under it: <span class="c-gold"><i>a</i></span><sup>2</sup> = <span class="c-peri"><i>c</i></span><span class="c-teal"><i>x</i></span>. With legs 3&nbsp;cm and 4&nbsp;cm and hypotenuse 5&nbsp;cm, the 3-cm leg’s projection is 9&nbsp;÷&nbsp;5 = <span class="c-teal">1.8&nbsp;cm</span>.',
      'The carpenter’s square on the 8-ft post: the post is the altitude and the near mark is <span class="c-teal">2&nbsp;ft</span> away, so 8<sup>2</sup> = 2<span class="c-pink"><i>y</i></span> and the far mark is <span class="c-pink">32&nbsp;ft</span> from the post.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <path data-a="fills" d="M${A} L${C} L${D} Z" fill="#C08CE8" fill-opacity="0.16" stroke="none"/>
        <path data-a="fills" d="M${C} L${B} L${D} Z" fill="#F0AC5F" fill-opacity="0.16" stroke="none"/>
        ${line('c', A, B, '#8C93F5', 3)}
        ${line('b', A, C, '#C08CE8', 3)}
        ${line('a', C, B, '#F0AC5F', 3)}
        <path data-a="sqC" d="${sq(C, dir(C, A), dir(C, B), 11)}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <text data-a="names" x="${A[0] - 10}" y="${A[1] + 6}" text-anchor="end" fill="#FFFFFF">A</text>
        <text data-a="names" x="${B[0] + 10}" y="${B[1] + 6}" fill="#FFFFFF">B</text>
        <text data-a="names" x="${C[0]}" y="${C[1] - 12}" text-anchor="middle" fill="#FFFFFF">C</text>
        <text data-a="labs" ${mid(A, C, -12, -12)} text-anchor="middle" font-style="italic" fill="#C08CE8">b</text>
        <text data-a="labs" ${mid(C, B, 16, -6)} text-anchor="middle" font-style="italic" fill="#F0AC5F"><tspan data-fly-src="a">a</tspan></text>
        <text data-a="labs" x="${r1((A[0] + B[0]) / 2)}" y="${A[1] + 48}" text-anchor="middle" font-style="italic" fill="#8C93F5"><tspan data-fly-src="c">c</tspan></text>
        ${line('h', C, D, '#FFFFFF', 2.5)}
        <path data-a="sqD" d="${sq(D, [-1, 0], [0, -1], 11)}" stroke="#FFFFFF" stroke-width="1.5" fill="none"/>
        <text data-a="names2" x="${D[0]}" y="${D[1] + 22}" text-anchor="middle" fill="#FFFFFF">D</text>
        <text data-a="hL" x="${D[0] - 10}" y="${r1((C[1] + D[1]) / 2 + 6)}" text-anchor="end" font-style="italic" fill="#FFFFFF"><tspan data-fly-src="h">h</tspan></text>
        ${line('y', A, D, '#EE8FC6', 3.5)}
        ${line('x', D, B, '#5CD0B3', 3.5)}
        <text data-a="yL" ${mid(A, D, 0, 24)} text-anchor="middle" font-style="italic" fill="#EE8FC6"><tspan data-fly-src="y">y</tspan></text>
        <text data-a="xL" ${mid(D, B, 0, 24)} text-anchor="middle" font-style="italic" fill="#5CD0B3"><tspan data-fly-src="x">x</tspan></text>
        <path data-a="arcs" pathLength="1" d="${arc(A, 26, 0, angA)}" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
        <path data-a="arcs" pathLength="1" d="${arc(B, 24, 180 - angB, 180)} ${arc(B, 29, 180 - angB, 180)}" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
        <path data-a="arcsC" pathLength="1" d="${arc(C, 26, 270, toB)}" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
        <path data-a="arcsC" pathLength="1" d="${arc(C, 26, toA, 270)} ${arc(C, 31, toA, 270)}" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>`,
      steps: [['grid', 'fade', 0, 400], ['c', 'draw', 100, 500], ['b', 'draw', 350, 450], ['a', 'draw', 700, 350],
        ['sqC', 'fade', 1000, 200], ['names', 'fade', 900, 300], ['labs', 'fade', 1000, 300],
        ['h', 'draw', 1250, 450], ['sqD', 'fade', 1650, 200], ['names2', 'fade', 1650, 250], ['hL', 'fade', 1650, 300],
        ['y', 'draw', 1850, 400], ['x', 'draw', 1950, 300], ['yL', 'fade', 2150, 250], ['xL', 'fade', 2200, 250],
        ['fills', 'fade', 2350, 400], ['arcs', 'draw', 2400, 350], ['arcsC', 'draw', 2550, 350]],
      end: 2950,
    },
    parts: [
      { title: 'Measuring with a square', beat: 'square-tool', still: 'far-mark' },
      { title: 'Three right triangles in one', beat: 'general', still: 'pieces' },
      { title: 'Same shape, flipped and turned', beat: 'shape-guess', still: 'pull-apart' },
      { title: 'Why the angles match', beat: 'drag-angles', still: 'drag-angles' },
      { title: 'The altitude is a geometric mean', beat: 'name-pieces', still: 'h-squared' },
      { title: 'Each leg is a geometric mean', beat: 'name-legs', still: 'leg-mean' },
      { title: 'Your turn: the 3-4-5 triangle', beat: 'your-turn' },
      { title: 'Back to the far mark', beat: 'resolve' },
    ],
    guesses: [
      { beat: 'far-guess', q: 'How far is the far mark from the post?', opts: { f10: '10 ft', f16: '16 ft', f32: '32 ft' }, right: 'f32', see: 'resolve' },
      { beat: 'shape-guess', q: 'Do △ACD and △CBD have △ABC’s shape?', opts: { both: 'Both of them', one: 'Only △ACD', neither: 'Neither' }, right: 'both', see: 'pull-apart' },
      { beat: 'ratio-guess', q: 'x/h equals which ratio?', opts: { hy: 'h/y', yh: 'y/h', xy: 'x/y' }, right: 'hy' },
      { beat: 'leg-guess', q: 'Which proportion holds for leg b?', opts: { by: 'c/b = b/y', bx: 'c/b = b/x', bh: 'c/b = b/h' }, right: 'by' },
      { beat: 'your-turn', q: 'Your turn: x for the 3-4-5 triangle', opts: { x18: '1.8 cm', x25: '2.5 cm', x32: '3.2 cm' }, right: 'x18', see: 'your-turn-why' },
    ],
  };
})();
