// Shapes and numbers for "Modeling Variation" (window.FIG): the colors, the lamp and book of the hook, the storm, the three
// lines of the proportion guess, the braking bars, the gas in its cylinder, the curve P = 12/V and its explore, the your turn,
// gravity, the windows of the inverse-square picture, and every world box the lesson frames. World units are plane units in
// the graphs (y up) and meters in the lamp pictures.
// The quantity colors: a variable's role in its model. Gold the input, on the across axis (time t, speed s, volume V, the
// light's distance d, gravity's r); pink the output, on the up axis (the storm's distance d, stopping distance D, pressure P,
// brightness B, force F); violet an exponent; lavender a second input beside the first (the lamp's power L, the mass m₂);
// white the models' graphs, the objects in the pictures and settled results; gray notes, grid, rays and the tempting line;
// blue the truth at its reveal.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };

  // ---------------------------------------------------------------- the models
  // the bases AP.curve builds every model from: y = a·base(x), with a = k
  F.lin = (x) => x;
  F.inv = (x) => 1 / x;
  F.inv2 = (x) => 1 / (x * x);
  F.direct = (k) => (x) => k * x;
  F.inverse = (k) => (x) => k / x;

  // ---------------------------------------------------------------- the hook: a reading lamp and a book (meters)
  // 900 lux at 1 m; brightness varies inversely as the square of the distance, so a ninth, 100 lux, at 3 m
  F.lamp = { d1: 1, d2: 3, lux1: 900, lux2: 100, bulb: [0, 2], book: { y0: 0.6, y1: 1.8, w: 0.15 } };
  // the four gray rays leave the bulb through these points at x = 1 and run on to the floor or the box's right edge
  F.rayThrough = [[1, 0.6], [1, 1.0], [1, 1.4], [1, 1.8]];
  F.rayEnd = (p, xMax = 4) => {
    const [bx, by] = F.lamp.bulb, s = (p[1] - by) / (p[0] - bx);
    const xFloor = s < 0 ? bx - by / s : Infinity;
    const x = Math.min(xMax, xFloor);
    return [x, by + s * (x - bx)];
  };

  // ---------------------------------------------------------------- the storm (km and s; 1 world unit = 1/6 km on the ground)
  F.storm = { d: 2, t: 6, k: 1 / 3, t2: 15, d2: 5, listener: 12, cloud: [0, 5] };

  // ---------------------------------------------------------------- which line is a proportion (origin-guess)
  // each with the place its name sits on it
  F.originLines = [
    { id: 'r', m: 2, b: 0, tex: 'y = 2x', at: [3.4, 6.8], dir: 'r' },
    { id: 'w1', m: 2, b: 3, tex: 'y = 2x + 3', at: [1.5, 6], dir: 'l' },
    { id: 'w2', m: 1, b: 2, tex: 'y = x + 2', at: [3.5, 5.5], dir: 'r' },
  ];

  // ---------------------------------------------------------------- braking: D = ks², 1 world unit = 10 ft
  F.brake = { s1: 30, D1: 45, s2: 60, D2: 180, k: 1 / 20, unit: 10 };

  // ---------------------------------------------------------------- the gas (L and atm): P = 12/V
  F.gas = { V: 3, P: 4, k: 12, V2: 1.5, P2: 8 };
  F.piston = (V) => 2 * V; // the cylinder is 2 units long for every liter
  // 30 gas dots, fixed spots in the unit square (a seeded generator), scaled to the gas's room
  F.gasDots = (n = 30, seed = 7) => {
    let a = seed >>> 0;
    const rnd = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const out = [];
    for (let i = 0; i < n; i++) out.push([0.06 + 0.88 * rnd(), 0.08 + 0.84 * rnd()]);
    return out;
  };
  F.pv = { lo: 1, hi: 12, snap: 0.5, start: 3 };
  F.pvDots = [[1, 12], [2, 6], [3, 4], [6, 2], [12, 1]];
  // the small cylinder of pv-explore, top right: (6.5, 9)–(12.5, 11), its piston at x = 6.5 + 0.5V
  F.mini = { x0: 6.5, y0: 9, x1: 12.5, y1: 11, at: (V) => 6.5 + 0.5 * V };

  // ---------------------------------------------------------------- the your turn: 3 atm in 8 L, squeezed to 6 L
  F.yt = { P: 3, V: 8, V2: 6, k: 24, P2: 4, wrong: 2.25 };

  // ---------------------------------------------------------------- brightness: twice the power at a third of the distance
  F.factor = 2 * 9;

  // ---------------------------------------------------------------- gravity
  F.grav = { m1: [0, 0], r1: 1, m2: [7, 0], r2: 0.6 };

  // ---------------------------------------------------------------- the inverse-square picture: windows 1, 2 and 3 m away
  F.tile = 0.3;
  // the window at x m: an x by x grid of tiles, centered above its bar
  F.windows = () => [[1, 2.2], [2, 2.4], [3, 2.6]].map(([x, cy]) => {
    const n = x, s = n * F.tile;
    return { x, n, cy, box: [x - s / 2, cy - s / 2, x + s / 2, cy + s / 2] };
  });

  // ---------------------------------------------------------------- world boxes [x0, y0, x1, y1]
  F.W = {
    lamp: [-1, -0.8, 4, 3.5],
    storm: [-2, -1.2, 14, 6.5],
    stormLine: [-1, -0.8, 16.5, 6],
    origin: [-3, -2, 4, 8],
    originNarrow: [-3, -2, 5.5, 8],
    bars: [-3.5, 0, 19, 5],
    barsNarrow: [-0.5, 0, 19, 9.5],
    gas: [-1, -1, 8, 3],
    pv: [-1, -1, 13, 14.5],
    gravity: [-1.5, -1.8, 8.5, 1.8],
    gravGraph: [-0.5, -0.3, 5.5, 2.4],
    why: [-1, -1, 13, 9],
    spread: [-0.5, -1.9, 3.8, 3.6],
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
