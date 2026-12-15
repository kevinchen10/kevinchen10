// Shapes and numbers for "Rational Expressions" (window.FIG): the colors, the two resistors in parallel of the hook (wires,
// zigzags, terminals, the gray current chevrons and the bracket "R = ?"), the arrow of the teaser, every fraction the lesson
// rewrites (as functions of x, so each step can be checked equal to the last) and every world box the lesson frames. World
// units are grid units of the circuit drawing, number-line units on the real line, and arrow lengths in the teaser, y up. The
// quantity colors: white the first fraction, R₁, the wires, the real line and settled results; lavender the second fraction
// and R₂; pink the common factor (the factor that cancels, the factor missing from the LCD, the multiplier that clears a
// compound fraction or a root); violet (periwinkle) exponents; gold the excluded numbers on the real line; blue the truth at
// its reveal; gray notes, tags, tick numbers, current chevrons and canceled factors.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };

  // ---------------------------------------------------------------- the circuit: 3 Ω above, 6 Ω below, joined at A and B
  F.R1 = 3; F.R2 = 6;
  F.parallel = (a, b) => 1 / (1 / a + 1 / b);
  F.parallelProduct = (a, b) => (a * b) / (a + b);
  // a zigzag from (x0, y) to (x1, y): `teeth` up-and-down teeth, half-height h
  F.zig = (x0, x1, y, teeth = 6, h = 0.4) => {
    const n = 2 * teeth, dx = (x1 - x0) / n, pts = [[x0, y]];
    for (let i = 0; i < n; i++) pts.push([x0 + (i + 0.5) * dx, y + (i % 2 === 0 ? h : -h)]);
    pts.push([x1, y]);
    return pts;
  };
  F.circuit = {
    leads: [[[-2, 2], [0, 2]], [[10, 2], [12, 2]]],
    terminals: [[-2, 2], [12, 2]], // hollow rings, r 5 px
    nodes: [[0, 2], [10, 2]], // A and B, filled dots, r 4 px
    top: { in: [[0, 2], [0, 4], [3, 4]], out: [[7, 4], [10, 4], [10, 2]], zig: F.zig(3, 7, 4) },
    bottom: { in: [[0, 2], [0, 0], [3, 0]], out: [[7, 0], [10, 0], [10, 2]], zig: F.zig(3, 7, 0) },
    // the labels' anchors: r1's bottom edge just over the top zigzag, r2's top edge just under the bottom one
    labels: { r1: [5, 4.5], r2: [5, -0.5] },
    // the current: three chevrons along the left lead, then one on each branch after the split at A
    lead: [[-1.5, 2], [-1, 2], [-0.5, 2]],
    branches: [[1.5, 4], [1.5, 0]],
    bracket: [[-2, -1.7], [-2, -2], [12, -2], [12, -1.7]],
    bracketLabel: [5, -2.15], // its top edge, just under the bracket
  };
  // a chevron ">" pointing right, centered at p, half-size s (world units)
  F.chevron = (p, s = 0.22) => [[p[0] - s * 0.6, p[1] + s], [p[0] + s * 0.6, p[1]], [p[0] - s * 0.6, p[1] - s]];

  // ---------------------------------------------------------------- the arrow of the teaser (a copy of the next lesson's)
  // the arrow's strokes, 1 unit long, from its tip and direction (unit vector, tail to tip): the shaft, the head (a closed
  // triangle) and two fletching strokes at the tail
  F.arrow = (tip, d) => {
    const n = [-d[1], d[0]], at = (a, b) => [tip[0] + d[0] * a + n[0] * b, tip[1] + d[1] * a + n[1] * b];
    return {
      shaft: [at(-1, 0), at(-0.16, 0)],
      head: [at(0, 0), at(-0.24, 0.1), at(-0.24, -0.1)],
      fletch: [[at(-0.8, 0), at(-1.02, 0.13)], [at(-0.8, 0), at(-1.02, -0.13)]],
      tail: at(-1, 0),
    };
  };
  F.ground = [[-2, 0], [2, 0]];
  F.bow = { string: [[-0.5, 0.06], [0.5, 0.06]], limb: Array.from({ length: 17 }, (_, k) => { const a = Math.PI * (k / 16); return [-0.5 * Math.cos(a), 0.06 + 0.34 * Math.sin(a)]; }) };
  F.h = (t) => -16 * t * t + 160 * t;

  // ---------------------------------------------------------------- the lesson's fractions, as functions of x (NaN where a
  // bottom is 0); each list is one worked chain, every step equal to the first wherever all are defined
  const d = (p, q) => (Math.abs(q) < 1e-12 ? NaN : p / q);
  F.hole = (x) => d(x * x - 9, x - 3); // (x² − 9)/(x − 3)
  F.CHAINS = {
    domain: [(x) => d(x + 1, x * x - x - 6), (x) => d(x + 1, (x - 3) * (x + 2))],
    hole: [F.hole, (x) => d((x + 3) * (x - 3), x - 3), (x) => x + 3],
    terms: [(x) => d(x * x - 4, x * x - x - 2), (x) => d((x - 2) * (x + 2), (x - 2) * (x + 1)), (x) => d(x + 2, x + 1)],
    multiply: [(x) => d(x * x + x - 6, x * x + 10 * x + 25) * d(2 * x + 10, x - 2),
      (x) => d((x + 3) * (x - 2) * 2 * (x + 5), (x + 5) * (x + 5) * (x - 2)), (x) => d(2 * (x + 3), x + 5)],
    divide: [(x) => d(x - 5, x * x - 9) / d(x * x - 4 * x - 5, x * x + 5 * x + 6),
      (x) => d(x - 5, x * x - 9) * d(x * x + 5 * x + 6, x * x - 4 * x - 5),
      (x) => d((x - 5) * (x + 2) * (x + 3), (x - 3) * (x + 3) * (x - 5) * (x + 1)), (x) => d(x + 2, (x - 3) * (x + 1))],
    lcd: [(x) => d(2, x + 3) + d(x, x - 1), (x) => d(2 * (x - 1), (x + 3) * (x - 1)) + d(x * (x + 3), (x - 1) * (x + 3)),
      (x) => d(2 * x - 2 + x * x + 3 * x, (x + 3) * (x - 1)), (x) => d(x * x + 5 * x - 2, (x + 3) * (x - 1))],
    subtract: [(x) => d(1, x * x - 4) - d(3, (x + 2) ** 2), (x) => d(1, (x - 2) * (x + 2)) - d(3, (x + 2) ** 2),
      (x) => d((x + 2) - 3 * (x - 2), (x - 2) * (x + 2) ** 2), (x) => d(x + 2 - 3 * x + 6, (x - 2) * (x + 2) ** 2),
      (x) => d(-2 * x + 8, (x - 2) * (x + 2) ** 2), (x) => d(-2 * (x - 4), (x - 2) * (x + 2) ** 2)],
    compound: [(x) => d(1 + d(2, x), 1 - d(4, x * x)), (x) => d((1 + d(2, x)) * x * x, (1 - d(4, x * x)) * x * x),
      (x) => d(x * x + 2 * x, x * x - 4), (x) => d(x * (x + 2), (x - 2) * (x + 2)), (x) => d(x, x - 2)],
    yourTurn: [(x) => d(2, x + 1) + d(1, x - 3), (x) => d(2 * (x - 3) + (x + 1), (x + 1) * (x - 3)), (x) => d(3 * x - 5, (x + 1) * (x - 3))],
    parallel: [(x) => F.parallel(x, 6), (x) => d(1 * x * 6, (1 / x + 1 / 6) * x * 6), (x) => d(x * 6, 6 + x)],
  };
  // the numbers: 1/2 + 1/3, the conjugate, the resistors, the check at x = 1 and the your turn's check at x = 0
  F.NUM = {
    add: [1 / 2 + 1 / 3, (1 * 3) / (2 * 3) + (1 * 2) / (3 * 2), 3 / 6 + 2 / 6, 5 / 6],
    conjugate: [4 / (3 + Math.sqrt(5)), (4 * (3 - Math.sqrt(5))) / ((3 + Math.sqrt(5)) * (3 - Math.sqrt(5))), (4 * (3 - Math.sqrt(5))) / (9 - 5), 3 - Math.sqrt(5)],
    resolve: [F.parallel(3, 6), (3 * 6) / (6 + 3), 18 / 9, 2],
  };
  F.WRONG = {
    cancelTerms: (x) => d(4, x + 2), // (x² − 4)/(x² − x − 2) with the x²'s struck
    addAcross: (x) => d(3, 2 * x - 2), // 2/(x + 1) + 1/(x − 3) "=" 3/(2x − 2)
  };

  // ---------------------------------------------------------------- the real lines
  F.lines = {
    domain: { span: [-6, 7], out: [-2, 3] },
    root: { span: [-2, 8], start: 0, out: [4] },
    near: { span: [-1, 7], track: [0, 6], snap: 0.5, start: 1 },
  };
  F.ivLift = 0.5; F.goldLift = 1.3;

  // ---------------------------------------------------------------- world boxes [x0, y0, x1, y1]
  F.W = {
    circuit: [-3, -3.4, 13, 5.8],
    domain: [-6.5, -1, 7.5, 2],
    root: [-2.5, -1, 8.5, 2],
    near: [-1.5, -1, 7.5, 1.4],
    teaser: [-2.4, -0.6, 2.4, 2.6],
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
