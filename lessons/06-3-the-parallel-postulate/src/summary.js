// The lesson summary's content (lessons/shared/src/summary.js draws it). The hero is the puzzle figure: line ℓ and P above
// it, the periwinkle perpendicular PD, line m ⊥ PD at P, so m ∥ ℓ (arrow marks): "at least one", proved. Then the pink line n
// tipped 12° from m, which still meets ℓ 9.4 units from D, off the drawing: "no more than one" has to be assumed. Both
// halves fly into the statement.
(function () {
  const RAD = Math.PI / 180, Y_M = 115, Y_L = 235, X0 = 30, X1 = 440, P = [265, Y_M], D = [265, Y_L];
  const f = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
  const W = 'stroke="#FFFFFF" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const chevL = (x, y) => `M${x + 9} ${y - 6} L${x} ${y} L${x + 9} ${y + 6}`, chevR = (x, y) => `M${x - 9} ${y - 6} L${x} ${y} L${x - 9} ${y + 6}`;
  // n through P, tipped 12° up to the right from m
  const t = Math.tan(12 * RAD), nAt = (x) => [x, Y_M - (x - P[0]) * t];
  const nA = nAt(X0), nB = nAt(X1);
  // a chevron at point q, pointing along the unit direction (ux, uy)
  const head = (q, ux, uy) => { const b = [q[0] - 10 * ux, q[1] - 10 * uy], n = [-uy * 6, ux * 6]; return `M${f([b[0] + n[0], b[1] + n[1]])} L${f(q)} L${f([b[0] - n[0], b[1] - n[1]])}`; };
  const L = Math.hypot(1, t), ux = 1 / L, uy = -t / L;
  // the tip of n from m: an arc about P, radius 52, from 0° up to 12°
  const arc = `M${P[0] + 52} ${Y_M} A52 52 0 0 0 ${f([P[0] + 52 * Math.cos(12 * RAD), Y_M - 52 * Math.sin(12 * RAD)])}`;
  window.LESSON_SUMMARY = {
    key: `<span data-fly="least"><span class="c-peri">at least one</span></span> <span class="c-gray">(proved)</span> + <span data-fly="most"><span class="c-pink">no more than one</span></span> <span class="c-gray">(assumed)</span><br>= exactly one line through <i>P</i> ∥ ℓ`,
    keep: [
      'At least one parallel can be proved. Draw the perpendicular <span class="c-peri">PD</span> from P to ℓ, then line m ⊥ <span class="c-peri">PD</span> at P. Both m and ℓ are ⊥ <span class="c-peri">PD</span>, so m ∥ ℓ by the Two Perpendiculars Test.',
      'No more than one can’t be proved, and no drawing settles it: line <span class="c-pink">n</span>, tipped just <span class="c-pink">0.1°</span> from m, still meets ℓ <span class="c-teal">1,146 units</span> away. So we agree to it: the Parallel Postulate says that through a point not on a line there is exactly one parallel.',
      'You can also draw the parallel by copying an angle: draw line <span class="c-lav">PA</span> to any point A on ℓ, copy <span class="c-gold">∠1</span> at A to <span class="c-gold">∠2</span> at P, and m ∥ ℓ by the Corresponding Angles Test.',
      'In a plane, two lines parallel to a third line are parallel to each other. If a and b met at X, X would have two parallels to c, which the postulate forbids.',
    ],
    hero: {
      viewBox: '0 0 470 300',
      svg: `<path data-a="ell" pathLength="1" d="M${X0} ${Y_L} H${X1}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="ellH" d="${chevL(X0, Y_L)} ${chevR(X1, Y_L)}" ${W} stroke-width="2.5"/>
        <text data-a="ellH" x="${X1 - 8}" y="${Y_L + 24}" text-anchor="end" fill="#FFFFFF" font-style="italic">ℓ</text>
        <circle data-a="pP" cx="${P[0]}" cy="${P[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="pP" x="${P[0] - 12}" y="${P[1] - 10}" text-anchor="end" fill="#FFFFFF" font-style="italic">P</text>
        <path data-a="pd" pathLength="1" d="M${P[0]} 62 V284" stroke="#8C93F5" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="pdH" d="M${P[0] - 6} 71 L${P[0]} 62 L${P[0] + 6} 71 M${P[0] - 6} 275 L${P[0]} 284 L${P[0] + 6} 275" stroke="#8C93F5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <circle data-a="pD" cx="${D[0]}" cy="${D[1]}" r="5" fill="#FFFFFF"/>
        <text data-a="pD" x="${D[0] + 12}" y="${D[1] + 24}" fill="#FFFFFF" font-style="italic">D</text>
        <path data-a="sqD" d="M${D[0] + 13} ${Y_L} V${Y_L - 13} H${D[0]}" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
        <path data-a="m" pathLength="1" d="M${X0} ${Y_M} H${X1}" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="mH" d="${chevL(X0, Y_M)} ${chevR(X1, Y_M)}" ${W} stroke-width="2.5"/>
        <text data-a="mH" x="${X1 - 8}" y="${Y_M + 26}" text-anchor="end" fill="#FFFFFF" font-style="italic">m</text>
        <path data-a="sqP" d="M${P[0] + 13} ${Y_M} V${Y_M + 13} H${P[0]}" stroke="#FFFFFF" stroke-width="1.8" fill="none"/>
        <path data-a="marks" d="${chevR(345, Y_M)} ${chevR(345, Y_L)}" ${W} stroke-width="2.5"/>
        <text data-a="least" x="${X0}" y="30" fill="#8C93F5" font-size="17">✓ <tspan data-fly-src="least">at least one</tspan></text>
        <text data-a="least" x="${X0 + 16}" y="50" fill="#888888" font-size="14">proved</text>
        <path data-a="n" pathLength="1" d="M${f(nA)} L${f(nB)}" stroke="#EE8FC6" stroke-width="2.5" stroke-linecap="round" fill="none"/>
        <path data-a="nH" d="${head(nA, -ux, -uy)} ${head(nB, ux, uy)}" stroke="#EE8FC6" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <text data-a="nH" x="${X1 - 22}" y="${(nB[1] + 26).toFixed(1)}" text-anchor="end" fill="#EE8FC6" font-style="italic">n</text>
        <path data-a="tip" pathLength="1" d="${arc}" stroke="#EE8FC6" stroke-width="2" fill="none"/>
        <text data-a="tipL" x="${P[0] + 64}" y="${Y_M - 30}" fill="#EE8FC6" font-size="17">12°</text>
        <text data-a="two" x="${P[0] - 12}" y="${(Y_M + Y_L) / 2 + 6}" text-anchor="end" fill="#5CD0B3" font-size="17">2</text>
        <text data-a="meet" x="${X0}" y="${Y_L - 16}" fill="#5CD0B3" font-size="14">← meets ℓ 9.4 units from D</text>
        <text data-a="most" x="${X1}" y="30" text-anchor="end" fill="#EE8FC6" font-size="17"><tspan data-fly-src="most">no more than one</tspan></text>
        <text data-a="most" x="${X1}" y="50" text-anchor="end" fill="#888888" font-size="14">assumed</text>`,
      steps: [['ell', 'draw', 0, 450], ['ellH', 'fade', 350, 250], ['pP', 'pop', 400, 300],
        ['pd', 'draw', 600, 450], ['pdH', 'fade', 950, 200], ['pD', 'pop', 950, 250], ['sqD', 'fade', 1050, 200],
        ['m', 'draw', 1150, 450], ['mH', 'fade', 1500, 200], ['sqP', 'fade', 1500, 200], ['marks', 'pop', 1650, 250], ['least', 'fade', 1750, 300],
        ['n', 'draw', 2000, 450], ['nH', 'fade', 2350, 200], ['tip', 'draw', 2350, 250], ['tipL', 'fade', 2450, 200], ['two', 'fade', 2450, 200],
        ['meet', 'fade', 2550, 300], ['most', 'fade', 2700, 300]],
      end: 3000,
    },
    parts: [
      { title: 'How many lines miss ℓ?', beat: 'puzzle', still: 'guess-count' },
      { title: 'The plan: two halves', beat: 'recall-perp', still: 'plan' },
      { title: 'At least one: two perpendiculars', beat: 'need-parallel', still: 'at-least' },
      { title: 'A tipped line meets far away', beat: 'second-line', still: 'tiny-tilt' },
      { title: 'No proof, so a postulate', beat: 'try-prove', still: 'postulate' },
      { title: 'Draw it with a copied angle', beat: 'construct-need', still: 'copy-m' },
      { title: 'Two lines parallel to a third', beat: 'third-line', still: 'third-theorem' },
      { title: 'Your turn', beat: 'your-turn' },
    ],
    guesses: [
      { beat: 'guess-count', q: 'Parallels to ℓ through P', opts: { none: 'None', one: 'Exactly one', two: 'Two', many: 'Many' }, right: 'one', see: 'postulate' },
      { beat: 'why-parallel', q: 'What could promise a line never meets ℓ', opts: { two: 'Two lines ⊥ one line are parallel', look: 'Looking evenly spaced proves it', nope: 'Nothing: it must be assumed' }, right: 'two', see: 'at-least' },
      { beat: 'copy-why', q: 'Why m ∥ ℓ after copying ∠1', opts: { corr: 'Corresponding Angles Test', alt: 'Alternate Interior Angles Test', post: 'The Parallel Postulate' }, right: 'corr' },
      { beat: 'third-guess', q: 'a ∥ c and b ∥ c: must a ∥ b?', opts: { yes: 'Yes', no: 'No', between: 'Only if c is between them' }, right: 'yes', see: 'third-contra' },
      { beat: 'your-turn', q: 'Your turn: must c cross b?', opts: { yes: 'Yes', no: 'No' }, right: 'yes' },
    ],
  };
})();
