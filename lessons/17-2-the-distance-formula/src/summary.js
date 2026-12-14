// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the lesson's general figure, 36 px to a
// unit: P₁(2, 6) and P₂(7, 2), the paths down and across meeting at Q at a right angle, the gold leg QP₂ and its copy EF on the
// x-axis between x₁ and x₂, the pink leg P₁Q and its copy GH on the y-axis between y₁ and y₂, and last the teal distance P₁P₂.
// "x₂ − x₁", "y₂ − y₁" and "P₁P₂" fly into the Distance Formula.
(function () {
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', TEAL = '#5CD0B3', GRAY = '#888888', WHITE = '#FFFFFF';
  const U = 36, O = [120, 266];
  const pt = (x, y) => [O[0] + U * x, O[1] - U * y];
  const P1 = pt(2, 6), P2 = pt(7, 2), Q = pt(2, 2), E = pt(2, 0), F = pt(7, 0), G = pt(0, 6), H = pt(0, 2);
  const grid = [];
  for (let x = O[0] - 2 * U; x <= 460; x += U) grid.push(`M${x} 8 V292`);
  for (let y = O[1]; y >= 8; y -= U) grid.push(`M30 ${y} H460`);
  const line = (a, b, color, width, extra = '') => `<path d="M${a} L${b}" stroke="${color}" stroke-width="${width}" stroke-linecap="round" fill="none"${extra}/>`;
  const sub = (v, n) => `<tspan font-style="italic">${v}</tspan><tspan font-size="11" dy="4">${n}</tspan><tspan dy="-4"> </tspan>`;
  const dx = `<i>x</i><sub>2</sub> − <i>x</i><sub>1</sub>`, dy = `<i>y</i><sub>2</sub> − <i>y</i><sub>1</sub>`;
  const P12 = `<i>P</i><sub>1</sub><i>P</i><sub>2</sub>`;
  const root = (s) => `√<span style="border-top:0.07em solid currentColor;padding:0.06em 0.08em 0 0.04em">${s}</span>`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="d"><span class="c-teal">${P12}</span></span> = ${root(`(<span data-fly="dx"><span class="c-gold">${dx}</span></span>)<sup>2</sup> + (<span data-fly="dy"><span class="c-pink">${dy}</span></span>)<sup>2</sup>`)}`,
    keep: [
      'To find the distance from <span class="c-teal">P₁</span> to <span class="c-teal">P₂</span>: subtract the <span class="c-gold">x’s</span>, subtract the <span class="c-pink">y’s</span>, square both, add, and take the square root.',
      'It is the Pythagorean Theorem in coordinates: the <span class="c-gold">difference of the x’s</span> and the <span class="c-pink">difference of the y’s</span> are the legs, and the <span class="c-teal">distance</span> is the hypotenuse.',
      'Signs and order don’t matter: a negative difference squares to a positive number, so the formula works for any two points, named either way.',
      'The free throw: from the ball A(0, 7) to the basket B(15, 10), AB = √(<span class="c-gold">15</span><sup>2</sup> + <span class="c-pink">3</span><sup>2</sup>) = <span class="c-teal">√234 ≈ 15.3</span> feet, only a little more than the 15 feet across.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="grid" d="${grid.join('')}" stroke="#161616" stroke-width="1" fill="none"/>
        <g data-a="axes">${line([40, O[1]], [452, O[1]], WHITE, 1.6)}${line([O[0], 292], [O[0], 14], WHITE, 1.6)}
          <path d="M452 ${O[1]} l-8 -4 v8 Z M${O[0]} 14 l-4 8 h8 Z" fill="${WHITE}"/>
          <text x="446" y="${O[1] - 10}" fill="${WHITE}" font-size="15" font-style="italic">x</text>
          <text x="${O[0] + 10}" y="22" fill="${WHITE}" font-size="15" font-style="italic">y</text>
          <text x="${O[0] - 14}" y="${O[1] + 18}" fill="${WHITE}" font-size="14">O</text></g>
        <path data-a="fillX" d="M${Q} L${P2} L${F} L${E} Z" fill="${GOLD}" fill-opacity="0.15"/>
        <path data-a="fillY" d="M${P1} L${Q} L${H} L${G} Z" fill="${PINK}" fill-opacity="0.15"/>
        <path data-a="drops" pathLength="1" d="M${P1} L${E} M${P2} L${F} M${P1} L${G} M${P2} L${H}" stroke="${GRAY}" stroke-width="1.3" stroke-dasharray="5 4" fill="none"/>
        <path data-a="sq" d="M${Q[0]} ${Q[1] - 12} H${Q[0] + 12} V${Q[1]}" stroke="${WHITE}" stroke-width="1.5" fill="none"/>
        <text data-a="qL" x="${Q[0] - 8}" y="${Q[1] + 18}" text-anchor="end" fill="${WHITE}" font-size="15">Q</text>
        <path data-a="ef" pathLength="1" d="M${E} L${F}" stroke="${GOLD}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="gh" pathLength="1" d="M${G} L${H}" stroke="${PINK}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="xs" x="${E[0]}" y="${E[1] + 22}" text-anchor="middle" fill="${GOLD}" font-size="15">${sub('x', 1)}</text>
        <text data-a="xs" x="${F[0]}" y="${F[1] + 22}" text-anchor="middle" fill="${GOLD}" font-size="15">${sub('x', 2)}</text>
        <text data-a="ys" x="${G[0] - 10}" y="${G[1] + 5}" text-anchor="end" fill="${PINK}" font-size="15">${sub('y', 1)}</text>
        <text data-a="ys" x="${H[0] - 10}" y="${H[1] + 5}" text-anchor="end" fill="${PINK}" font-size="15">${sub('y', 2)}</text>
        <path data-a="run" pathLength="1" d="M${Q} L${P2}" stroke="${GOLD}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <path data-a="rise" pathLength="1" d="M${Q} L${P1}" stroke="${PINK}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <text data-a="runL" x="${(Q[0] + P2[0]) / 2}" y="${Q[1] + 42}" text-anchor="middle" fill="${GOLD}" font-size="17"><tspan data-fly-src="dx">x₂ − x₁</tspan></text>
        <text data-a="riseL" x="${(G[0] + P1[0]) / 2}" y="${(P1[1] + Q[1]) / 2 + 6}" text-anchor="middle" fill="${PINK}" font-size="17"><tspan data-fly-src="dy">y₂ − y₁</tspan></text>
        <path data-a="hyp" pathLength="1" d="M${P1} L${P2}" stroke="${TEAL}" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        <text data-a="hypL" x="${(P1[0] + P2[0]) / 2 + 14}" y="${(P1[1] + P2[1]) / 2 - 10}" fill="${TEAL}" font-size="18"><tspan data-fly-src="d">P₁P₂</tspan></text>
        <circle data-a="pts" cx="${P1[0]}" cy="${P1[1]}" r="5" fill="${WHITE}"/><circle data-a="pts" cx="${P2[0]}" cy="${P2[1]}" r="5" fill="${WHITE}"/>
        <text data-a="names" x="${P1[0] + 10}" y="${P1[1] - 10}" fill="${WHITE}" font-size="16">P₁(x₁, y₁)</text>
        <text data-a="names" x="${P2[0] + 10}" y="${P2[1] + 5}" fill="${WHITE}" font-size="16">P₂</text>`,
      steps: [['grid', 'fade', 0, 400], ['axes', 'fade', 100, 400], ['pts', 'pop', 350, 300], ['names', 'fade', 450, 300],
        ['drops', 'draw', 700, 500], ['sq', 'fade', 1050, 200], ['qL', 'fade', 1050, 200],
        ['fillX', 'fade', 1150, 300], ['ef', 'draw', 1150, 350], ['xs', 'fade', 1300, 250], ['run', 'draw', 1350, 350], ['runL', 'fade', 1550, 250],
        ['fillY', 'fade', 1550, 300], ['gh', 'draw', 1550, 350], ['ys', 'fade', 1700, 250], ['rise', 'draw', 1750, 350], ['riseL', 'fade', 1950, 250],
        ['hyp', 'draw', 2150, 550], ['hypL', 'fade', 2550, 300]],
      end: 2850,
    },
    parts: [
      { title: 'How far to the basket?', beat: 'throw', still: 'throw-guess' },
      { title: 'Across 15, up 3', beat: 'legs-court', still: 'leg-lengths' },
      { title: 'Any two points P₁ and P₂', beat: 'general', still: 'pyth-eq' },
      { title: 'The legs copied onto the axes', beat: 'why-equal', still: 'ruler-legs' },
      { title: 'Square away the signs, take the root', beat: 'bars', still: 'root' },
      { title: 'The formula, for any pair', beat: 'card', still: 'any-pair' },
      { title: 'Your turn: J, K and L', beat: 'your-turn', still: 'your-turn-why' },
      { title: 'Back to the ball: about 15.3 feet', beat: 'back-court-x', still: 'resolve' },
    ],
    guesses: [
      { beat: 'leg-lengths', q: 'Legs of the court triangle', opts: { l15_3: '15 feet and 3 feet', l15_10: '15 feet and 10 feet', l15_17: '15 feet and 17 feet' }, right: 'l15_3' },
      { beat: 'idea', q: 'The theorem that gives AB', opts: { pyth: 'The Pythagorean Theorem', mid: 'The Midsegment Theorem', ineq: 'The Triangle Inequality Theorem' }, right: 'pyth' },
      { beat: 'why-equal', q: 'Why QP₂ = EF and P₁Q = GH', opts: { para: 'Opposite sides of a parallelogram', isos: 'Sides of an isosceles triangle', mid: 'Halves made by a midpoint' }, right: 'para' },
      { beat: 'bars', q: 'Is |−3|² the same as (−3)²?', opts: { same: 'Yes, both are 9', diff: 'No, one of them is −9' }, right: 'same' },
      { beat: 'your-turn', q: 'Your turn: do J, K and L make a triangle?', opts: { no: 'No, they lie on one line', yes: 'Yes, three points make a triangle', right: 'Yes, a right triangle' }, right: 'no', see: 'your-turn-why' },
    ],
  };
})();
