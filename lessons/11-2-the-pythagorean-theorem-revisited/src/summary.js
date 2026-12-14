// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the proof itself on the lesson's
// figure: right triangle ABC in the 3-4-5 shape (leg a gold, leg b lavender, hypotenuse c periwinkle), the altitude from C
// (white) cutting the hypotenuse into y (pink) and x (teal); then each leg's fact appears beside it (a² = cx, b² = cy), and
// the brace under the hypotenuse shows the pieces fill it (x + y = c). "a" and "b" fly from the two facts and "c" from the
// brace into a² + b² = c(x + y) = c².
(function () {
  const r1 = (v) => Math.round(v * 10) / 10;
  // c = 370 px; a : b : c = 3 : 4 : 5, so x = a²/c = 0.36c, y = 0.64c, h = √(xy) = 0.48c
  const c = 370, X0 = 50, Y0 = 222;
  const A = [X0, Y0], B = [X0 + c, Y0], D = [r1(X0 + 0.64 * c), Y0], C = [r1(X0 + 0.64 * c), r1(Y0 - 0.48 * c)];
  const grid = [];
  for (let x = 20; x <= 450; x += 20) grid.push(`M${x} 10 V290`);
  for (let y = 10; y <= 290; y += 20) grid.push(`M20 ${y} H450`);
  const dir = (P, Q) => { const dx = Q[0] - P[0], dy = Q[1] - P[1], L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
  const sq = (V, u, v, s) => `M${r1(V[0] + u[0] * s)} ${r1(V[1] + u[1] * s)} L${r1(V[0] + (u[0] + v[0]) * s)} ${r1(V[1] + (u[1] + v[1]) * s)} L${r1(V[0] + v[0] * s)} ${r1(V[1] + v[1] * s)}`;
  const line = (name, P, Q, col, w) => `<path data-a="${name}" pathLength="1" d="M${P} L${Q}" stroke="${col}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
  const it = (s, col, src) => `<tspan font-style="italic" fill="${col}"${src ? ` data-fly-src="${src}"` : ''}>${s}</tspan>`;
  const GOLD = '#F0AC5F', LAV = '#C08CE8', PERI = '#8C93F5', TEAL = '#5CD0B3', PINK = '#EE8FC6', WHITE = '#FFFFFF';
  // the brace under the hypotenuse, A to B
  const by = Y0 + 34, bm = r1((A[0] + B[0]) / 2);
  const brace = `M${A[0]} ${by - 7} Q${A[0]} ${by} ${A[0] + 10} ${by} H${bm - 10} Q${bm} ${by} ${bm} ${by + 7} Q${bm} ${by} ${bm + 10} ${by} H${B[0] - 10} Q${B[0]} ${by} ${B[0]} ${by - 7}`;
  window.LESSON_SUMMARY = {
    key: '<span data-fly="a"><span class="c-gold"><i>a</i></span></span><sup>2</sup> + <span data-fly="b"><span class="c-lav"><i>b</i></span></span><sup>2</sup>'
      + ' = <span class="c-peri"><i>c</i></span>(<span class="c-teal"><i>x</i></span> + <span class="c-pink"><i>y</i></span>)'
      + ' = <span data-fly="c"><span class="c-peri"><i>c</i></span></span><sup>2</sup>',
    keep: [
      'Each leg is the geometric mean of the <span class="c-peri">hypotenuse</span> and its own projection, so <span class="c-gold"><i>a</i></span><sup>2</sup> = <span class="c-peri"><i>c</i></span><span class="c-teal"><i>x</i></span> and <span class="c-lav"><i>b</i></span><sup>2</sup> = <span class="c-peri"><i>c</i></span><span class="c-pink"><i>y</i></span>. In the 3-4-5 triangle: <span class="c-gold">3</span> · <span class="c-gold">3</span> = <span class="c-peri">5</span> · <span class="c-teal">1.8</span> and <span class="c-lav">4</span> · <span class="c-lav">4</span> = <span class="c-peri">5</span> · <span class="c-pink">3.2</span>.',
      'Add the two facts and take out the common <span class="c-peri"><i>c</i></span>. The two pieces fill the hypotenuse, <span class="c-teal"><i>x</i></span> + <span class="c-pink"><i>y</i></span> = <span class="c-peri"><i>c</i></span>, so <span class="c-gold"><i>a</i></span><sup>2</sup> + <span class="c-lav"><i>b</i></span><sup>2</sup> = <span class="c-peri"><i>c</i></span><sup>2</sup>: a proof by similar triangles, with no areas cut or moved, for every right triangle.',
      'The theorem adds the legs’ squares, not the legs: a rectangle 8 by 6 has a diagonal of 10, since 36 + 64 = 100, not 6 + 8 = 14.',
      'Three whole numbers that fit a right triangle, like 3, 4, 5, are a Pythagorean triple. Multiply all three by any counting number <i>k</i> and you get another: 6, 8, 10.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        ${line('c', A, B, PERI, 3)}
        ${line('b', A, C, LAV, 3)}
        ${line('a', C, B, GOLD, 3)}
        <path data-a="sqC" d="${sq(C, dir(C, A), dir(C, B), 11)}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <text data-a="names" x="${A[0] - 10}" y="${A[1] + 6}" text-anchor="end" fill="${WHITE}">A</text>
        <text data-a="names" x="${B[0] + 10}" y="${B[1] + 6}" fill="${WHITE}">B</text>
        <text data-a="names" x="${C[0]}" y="${C[1] - 12}" text-anchor="middle" fill="${WHITE}">C</text>
        <text data-a="labs" x="${r1((A[0] + C[0]) / 2 - 12)}" y="${r1((A[1] + C[1]) / 2 - 10)}" text-anchor="middle" font-style="italic" fill="${LAV}">b</text>
        <text data-a="labs" x="${r1((C[0] + B[0]) / 2 + 16)}" y="${r1((C[1] + B[1]) / 2 - 4)}" text-anchor="middle" font-style="italic" fill="${GOLD}">a</text>
        ${line('h', C, D, WHITE, 2.5)}
        <path data-a="sqD" d="${sq(D, [-1, 0], [0, -1], 11)}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <text data-a="dName" x="${D[0] + 4}" y="${D[1] - 16}" fill="${WHITE}">D</text>
        ${line('y', A, D, PINK, 4)}
        ${line('x', D, B, TEAL, 4)}
        <text data-a="yL" x="${r1((A[0] + D[0]) / 2)}" y="${Y0 + 24}" text-anchor="middle" font-style="italic" fill="${PINK}">y</text>
        <text data-a="xL" x="${r1((D[0] + B[0]) / 2)}" y="${Y0 + 24}" text-anchor="middle" font-style="italic" fill="${TEAL}">x</text>
        <text data-a="eqA" x="358" y="62" fill="${WHITE}">${it('a', GOLD, 'a')}² = ${it('c', PERI)}${it('x', TEAL)}</text>
        <text data-a="eqB" x="58" y="92" fill="${WHITE}">${it('b', LAV, 'b')}² = ${it('c', PERI)}${it('y', PINK)}</text>
        <path data-a="brace" pathLength="1" d="${brace}" stroke="${PERI}" stroke-width="1.8" fill="none"/>
        <text data-a="braceL" x="${bm}" y="${by + 28}" text-anchor="middle" fill="${WHITE}">${it('x', TEAL)} + ${it('y', PINK)} = ${it('c', PERI, 'c')}</text>`,
      steps: [['grid', 'fade', 0, 400], ['c', 'draw', 100, 450], ['b', 'draw', 350, 400], ['a', 'draw', 650, 350],
        ['sqC', 'fade', 950, 200], ['names', 'fade', 900, 300], ['labs', 'fade', 1000, 300],
        ['h', 'draw', 1200, 400], ['sqD', 'fade', 1550, 200], ['dName', 'fade', 1550, 250],
        ['y', 'draw', 1650, 350], ['x', 'draw', 1750, 300], ['yL', 'fade', 1950, 250], ['xL', 'fade', 2000, 250],
        ['eqA', 'fade', 2150, 300], ['eqB', 'fade', 2350, 300], ['brace', 'draw', 2500, 300], ['braceL', 'fade', 2650, 250]],
      end: 2950,
    },
    parts: [
      { title: 'The squares on 3, 4 and 5', beat: 'oldest-book', still: 'squares-recall' },
      { title: 'A proof without moving areas?', beat: 'area-proofs', still: 'need' },
      { title: 'The proof with 3, 4 and 5', beat: 'do-345-alt', still: 'do-345-fill' },
      { title: 'Any right triangle: drag C', beat: 'general', still: 'drag-proof' },
      { title: 'Each leg: a² = cx, b² = cy', beat: 'leg-a', still: 'add' },
      { title: 'Add them: a² + b² = c²', beat: 'factor', still: 'square' },
      { title: 'Your turn: a rectangle’s diagonal', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Multiples of a triple', beat: 'scale-copy', still: 'scale-k-2' },
    ],
    guesses: [
      { beat: 'hook-question', q: 'Can similar triangles prove a² + b² = c²?', opts: { yes: 'Yes, for every right triangle', no: 'No, only moving areas can', only: 'Only for 3-4-5' }, right: 'yes', see: 'resolve' },
      { beat: 'idea-guess', q: 'Which fact gives a leg times itself?', opts: { leg: 'Each leg is a geometric mean', alt: 'The altitude is a geometric mean', aa: 'Two equal angles mean similar' }, right: 'leg' },
      { beat: 'leg-b', q: 'The same fact for leg b', opts: { cy: 'b² = cy', cx: 'b² = cx', xy: 'b² = xy' }, right: 'cy' },
      { beat: 'pieces-guess', q: 'What is x + y?', opts: { c: 'c', h: 'h', ab: 'a + b' }, right: 'c' },
      { beat: 'your-turn', q: 'Your turn: diagonal of an 8-by-6 rectangle', opts: { c10: '10', c14: '14', c100: '100' }, right: 'c10', see: 'your-turn-why' },
    ],
  };
})();
