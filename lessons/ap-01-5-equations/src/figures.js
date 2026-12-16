// Shapes and numbers for "Equations" (window.FIG): the colors, the arrow's flight and the sky it flies in (a height ruler, a
// bow, a time line), the closed box of the formula beat, the completing-the-square picture, and every world box the lesson
// frames. In the arrow's scenes x is seconds and y is feet ÷ 50 (1 unit up = 50 ft); the time line is a separate real line
// under the ground, so no point is ever plotted at (t, h). Elsewhere 1 unit = 1, y up. The quantity colors: white equations,
// the arrow, the ruler and settled results; pink heights (and the up side of the area picture); gold times (and its across
// side); violet (periwinkle) exponents; lavender the stand-in W = x²; blue the truth at its reveal; gray notes, tags, tick
// numbers and struck candidates.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };

  // ---------------------------------------------------------------- the arrow: h = −16t² + 160t feet after t seconds
  F.v0 = 160;
  F.h = (t) => -16 * t * t + F.v0 * t;
  F.v = (t) => F.v0 - 32 * t; // feet per second, up positive
  F.FT = 50; // feet per world unit up
  F.D = (h) => F.v0 * F.v0 - 64 * h; // b² − 4ac of 16t² − 160t + h = 0
  // the times (seconds) at which the arrow is h feet up: two, one (the top) or none
  F.times = (h) => {
    const d = F.D(h);
    if (d < -1e-9) return [];
    if (Math.abs(d) <= 1e-9) return [F.v0 / 32];
    const s = Math.sqrt(d) / 32;
    return [F.v0 / 32 - s, F.v0 / 32 + s];
  };
  F.top = () => (F.v0 * F.v0) / 64; // 400 ft, where b² − 4ac = 0
  F.tTop = () => F.v0 / 32; // 5 s
  F.tLand = () => F.v0 / 16; // 10 s
  const r1 = (x) => Math.round(x * 10) / 10;
  // the readout's t row: "1.9 s or 8.1 s", "5 s", or a gray "none"
  F.timesTex = (h) => {
    const ts = F.times(h);
    if (!ts.length) return `\\textcolor{${K.muted}}{\\text{none}}`;
    if (ts.length === 1) return `${r1(ts[0])}\\text{ s}`;
    return `${r1(ts[0])}\\text{ s or }${r1(ts[1])}\\text{ s}`;
  };
  // where the arrow is at time t: its tip on the ruler and the way it points (unit vector, tail to tip). It rests on the bow
  // (tip 1 unit up, its nock on the string) until the flight passes one arrow length; near the top it turns over through the
  // right-hand side, and it comes down tip first, so it lands standing in the ground.
  F.ruler = { x: -1, y0: 0, y1: 10 };
  F.flight = (t) => {
    const v = F.v(t), y = F.h(t) / F.FT;
    const th = (Math.PI / 2) * Math.max(-1, Math.min(1, v / 32));
    const d = [-Math.cos(th), Math.sin(th)];
    if (Math.abs(d[0]) < 1e-12) d[0] = 0;
    return { tip: [F.ruler.x, v > 0 ? Math.max(1, y) : y], d };
  };
  // the arrow's strokes, 1 unit long, from its tip and direction: the shaft, the head (a closed triangle) and two fletching
  // strokes at the tail
  F.arrow = (tip, d) => {
    const n = [-d[1], d[0]], at = (a, b) => [tip[0] + d[0] * a + n[0] * b, tip[1] + d[1] * a + n[1] * b];
    return {
      shaft: [at(-1, 0), at(-0.16, 0)],
      head: [at(0, 0), at(-0.24, 0.1), at(-0.24, -0.1)],
      fletch: [[at(-0.8, 0), at(-1.02, 0.13)], [at(-0.8, 0), at(-1.02, -0.13)]],
      tail: at(-1, 0),
    };
  };
  // the sky: the ground, the ruler's ticks (every 50 ft) and labels (every 100 ft), the bow, the time line and the bar
  F.sky = {
    ground: [[-3, 0], [0.4, 0]],
    ticks: Array.from({ length: 11 }, (_, k) => k), // world y of each tick
    labels: [2, 4, 6, 8, 10].map((y) => ({ y, ft: y * 50 })),
    bow: { string: [[-1.5, 0.06], [-0.5, 0.06]], limb: Array.from({ length: 17 }, (_, k) => { const a = Math.PI * (k / 16); return [-1 - 0.5 * Math.cos(a), 0.06 + 0.34 * Math.sin(a)]; }) },
    timeY: -1.4, span: [0, 10],
    bar: [-1.35, -0.65], // the pink target bar, across the ruler (short: it must not cross the ruler's numbers)
    ghosts: { up: -0.15, down: 0.45 }, // the x of the two ghost arrows at 256 ft, right of the ruler (its labels are on the left)
    note: [-1, -0.4], // "no air resistance", under the ground
  };
  F.twiceFt = 256;

  // ---------------------------------------------------------------- the closed box (oblique view): A = 2lw + 2wh + 2lh
  F.box = (() => {
    const o = [1.6, 1.1], P = (x, y) => [x, y], B = (x, y) => [x + o[0], y + o[1]];
    const L = 5, H = 3;
    return {
      front: [P(0, 0), P(L, 0), P(L, H), P(0, H)],
      seen: [[P(L, 0), B(L, 0)], [P(L, H), B(L, H)], [P(0, H), B(0, H)], [B(0, H), B(L, H)], [B(L, 0), B(L, H)]],
      hidden: [[P(0, 0), B(0, 0)], [B(0, 0), B(L, 0)], [B(0, 0), B(0, H)]],
      l: [L / 2, 0], h: [0, H / 2], w: [L + o[0] / 2, o[1] / 2],
    };
  })();
  F.surface = (l, w, h) => 2 * l * w + 2 * w * h + 2 * l * h;
  F.solveH = (A, l, w) => (A - 2 * l * w) / (2 * w + 2 * l);

  // ---------------------------------------------------------------- the area picture of x² + 10x + 25 = (x + 5)², x drawn as 4
  F.square = {
    x: 4,
    across: [{ tex: 'x', len: 4 }, { tex: '5', len: 5 }],
    up: [{ tex: 'x', len: 4 }, { tex: '5', len: 5 }],
    tiles: [['x^2', '5x'], ['5x', '25']], // tiles[i][j]: across part i times up part j
    corner: [4, 4, 9, 9],
  };

  // ---------------------------------------------------------------- the lesson's equations, numerically
  // the real solutions of ax² + bx + c = 0, smaller first
  F.solve = (a, b, c) => {
    const d = b * b - 4 * a * c;
    if (d < 0) return [];
    if (d === 0) return [-b / (2 * a)];
    const s = Math.sqrt(d);
    return [(-b - s) / (2 * a), (-b + s) / (2 * a)].map((v) => v + 0).sort((p, q) => p - q);
  };
  F.disc = (a, b, c) => b * b - 4 * a * c;
  // the fractional equation x/(x − 3) − 1/(x + 3) = 6/(x² − 9): its two sides (NaN where a bottom is 0)
  const div = (p, q) => (Math.abs(q) < 1e-12 ? NaN : p / q);
  F.fracL = (x) => div(x, x - 3) - div(1, x + 3);
  F.fracR = (x) => div(6, x * x - 9);
  F.radical = (x) => x === Math.sqrt(x + 6); // x = √(x + 6)
  F.yourTurn = (x) => x - 1 === Math.sqrt(x + 5); // x − 1 = √(x + 5)

  // ---------------------------------------------------------------- world boxes [x0, y0, x1, y1]
  F.W = {
    arrow: [-3.4, -0.6, 1.6, 2.6],
    land: [-3.4, -2.2, 12.2, 2.6],
    sky: [-3.4, -2.2, 12.2, 10.6],
    box: [-1, -1, 7.6, 4.8],
    area: [-2, -2, 11, 11],
    abs: [-7.5, -1, 7.5, 2.2],
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
