// Line art and numbers for "Reflections": the woodcut's day view (river, fields, village, windmill), its birds, the clock
// with stroke numerals, the block letters of the teaser, and every world box and point the beats use. Everything here is
// plain data (CH8.figure specs and points), so it also loads in Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: the mirror ℓ lavender; every image gold (its names stay white); distances
// to the mirror, AB = A′B′, AR = AM and CW = C′W′ teal; the compass opening r pink; ∡1 = ∡2 periwinkle; ∡3 = ∡4 white.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', lav: '#c08ce8', peri: '#8c93f5', gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3',
    guess: '#ffff00', truth: '#58c4dd', night: '#14161c',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  const polar = (c, r, deg) => [r3(c[0] + r * Math.cos(deg * RAD)), r3(c[1] + r * Math.sin(deg * RAD))];
  F.polar = polar;
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const shift = (pts, dx, dy, k = 1) => pts.map(([x, y]) => [r3(dx + k * x), r3(dy + k * y)]);

  // ---------------------------------------------------------------- the woodcut
  // ℓ is x = 0; the day view is on the left, the night panel on the right; C is the steeple's tip, W the windmill's hub
  F.WOOD = {
    box: [-11, -1, 11, 8], line: [[0, -0.6], [0, 7.6]], clip: [-11, -0.6, 11, 7.6], panel: [0, -1, 11, 8],
    C: [-3.4, 4.2], W: [-7.2, 3.4], C1: [3.4, 4.2], W1: [7.2, 3.4], slid: [3.8, 3.4],
    bounds: [0.3, 0, 10.8, 7.5], tol: 0.9,
    eye: [-9.8, 5.0],
  };
  const sails = [30, 120, 210, 300].map((d) => ({ pts: ['W', polar(F.WOOD.W, 0.9, d)] }));
  F.daySpec = () => ({
    id: 'day',
    paths: [
      { pts: [[-10.6, 2.6], [-0.25, 2.6]] }, // the horizon
      // the river, two banks narrowing toward the horizon
      { pts: [[-10.4, -0.6], [-9, 0], [-7.6, 0.25], [-6.2, 0.2], [-4.8, 0.6], [-3.4, 1.1], [-2, 1.7], [-0.9, 2.3], [-0.4, 2.6]] },
      { pts: [[-8.2, -0.6], [-7, -0.15], [-5.6, -0.1], [-4.2, 0.3], [-2.8, 0.85], [-1.6, 1.5], [-0.8, 2.15], [-0.4, 2.6]] },
      // fields
      { pts: [[-10.4, 0.6], [-8.6, 0.55], [-8.2, 1.5], [-10.2, 1.6]], closed: true },
      { pts: [[-8, 0.75], [-6, 0.75], [-5.6, 1.7], [-7.7, 1.7]], closed: true },
      { pts: [[-5.2, 1.3], [-3.9, 1.6], [-3.5, 2.25], [-5, 2.25]], closed: true },
      { pts: [[-5.4, -0.8], [-2.6, -0.8], [-2.4, 0.4], [-4.6, 0.05]], closed: true },
      // the village: the church (nave, tower, spire up to C) and two houses
      { pts: [[-4.3, 2.6], [-4.3, 3.1], [-3.65, 3.1]] },
      { pts: [[-3.65, 2.6], [-3.65, 3.6], [-3.15, 3.6], [-3.15, 2.6]] },
      { pts: [[-3.65, 3.6], 'C', [-3.15, 3.6]] },
      { pts: [[-2.9, 2.6], [-2.9, 3], [-2.55, 3.3], [-2.2, 3], [-2.2, 2.6]] },
      { pts: [[-5.2, 2.6], [-5.2, 2.95], [-4.85, 3.25], [-4.5, 2.95], [-4.5, 2.6]] },
      // the windmill: its tower and four sails about the hub W
      { pts: [[-7.65, 2.6], [-7.42, 3.3], [-6.98, 3.3], [-6.75, 2.6]] },
      ...sails,
    ],
    points: { C: { p: F.WOOD.C, name: '', dot: false }, W: { p: F.WOOD.W, name: '', dot: false } },
  });
  // a soaring bird: a flat "m" of two wings, s wide, at (x, y)
  const bird = (x, y, s) => shift([[-1, 0.25], [-0.55, 0.55], [-0.1, 0.12], [0, 0], [0.1, 0.12], [0.55, 0.55], [1, 0.25]], x, y, s / 2);
  F.BIRDS = [[-8.6, 6.8, 1.5], [-5.4, 6.1, 1.3], [-2.4, 7, 1.2], [2.4, 6.3, 1.2], [5.6, 7, 1.4], [8.8, 6.2, 1.5]].map(([x, y, s]) => bird(x, y, s));
  // on a phone the woodcut is small, so the birds fly higher, and the two by the steeples move in toward ℓ, clear of the
  // names C and C′ and of the teal readouts above CW and C′W′
  F.BIRDS_NARROW = [[-8.6, 7.1, 1.5], [-5.4, 7.2, 1.3], [-1.4, 7.4, 1.1], [1.4, 7.4, 1.1], [5.6, 7.2, 1.4], [8.8, 7.1, 1.5]].map(([x, y, s]) => bird(x, y, s));
  F.birds = (narrow) => (narrow ? F.BIRDS_NARROW : F.BIRDS);
  F.nightHorizon = [[0.25, 2.6], [10.6, 2.6]];

  // ---------------------------------------------------------------- the mirror plane, the construction, two points
  F.PLANE = { box: [-7, -3.6, 7, 3.6], line: [[0, -3.6], [0, 3.6]], P: [-4, 0.6], bounds: [-6, -3, 0, 3], snap: 0.2, sheet: [[-6.6, -3.3], [0, -3.3], [0, 3.3], [-6.6, 3.3]], sheetNarrow: [[-4.8, -2.9], [0, -2.9], [0, 2.9], [-4.8, 2.9]] };
  const rP = 3.6, Pc = [-3, 0.6], h = Math.sqrt(rP * rP - Pc[0] * Pc[0]);
  F.CON = { box: [-6.5, -3.4, 6.5, 4.6], line: [[0, -3.4], [0, 4.6]], P: Pc, r: rP, A: [0, r3(Pc[1] + h)], B: [0, r3(Pc[1] - h)], C: [-Pc[0], Pc[1]], Aex: [0, Pc[1] + h], Bex: [0, Pc[1] - h] };
  F.TWO = {
    box: [-7, -3.6, 7, 3.6], line: [[0, -3.6], [0, 3.6]], bounds: [-6, -3, 6, 3.4],
    A: [-4, 2.2], B: [-2.4, -1.2], A1: [4, 2.2], B1: [2.4, -1.2], C: [0, 2.2], D: [0, -1.2],
  };
  // A slides on ℓ only above RM (y = 1), where triangle RAM would flatten into a segment
  F.RAM = { box: [-6, -3, 6, 5], line: [[0, -3], [0, 5]], R: [-3, 1], M: [3, 1], A: [0, 3.5], range: [1.8, 4.4] };

  // ---------------------------------------------------------------- the clock
  // The real clock at (3, 0) shows 11:40: the hour hand 10° before 12, the minute hand on the 8. What the mirror x = 0 shows
  // is its reflection at (−3, 0): the hour hand 10° past 12 and the minute hand on the 4, so it seems to read 12:20.
  F.CLOCK = { box: [-6.5, -3.4, 6.5, 3.4], line: [[0, -3.4], [0, 3.4]], real: [3, 0], seen: [-3, 0], R: 2.6, hourLen: 1.35, minLen: 1.95 };
  // clock position (clockwise from 12, degrees) -> heading (counterclockwise from +x)
  F.heading = (clockDeg) => 90 - clockDeg;
  F.handDeg = (hh, mm) => ({ hour: ((hh % 12) * 30 + mm * 0.5) % 360, minute: (mm * 6) % 360 });
  // stroke numerals in a box 0.3 wide and 0.45 tall, centered on (0, 0)
  const DIGIT = {
    1: [[[-0.09, 0.13], [0.02, 0.225], [0.02, -0.225]]],
    2: [[[-0.15, 0.12], [-0.08, 0.215], [0.08, 0.215], [0.15, 0.12], [0.15, 0.04], [-0.15, -0.225], [0.15, -0.225]]],
    3: [[[-0.15, 0.225], [0.15, 0.225], [0, 0.03], [0.15, -0.06], [0.15, -0.15], [0.07, -0.225], [-0.08, -0.225], [-0.15, -0.15]]],
    6: [[[0.11, 0.225], [-0.08, 0.075], [-0.15, -0.09], [-0.13, -0.19], [-0.06, -0.225], [0.08, -0.225], [0.15, -0.165], [0.15, -0.06], [0.08, 0], [-0.06, 0], [-0.14, -0.075]]],
  };
  DIGIT[9] = DIGIT[6].map((s) => s.map(([x, y]) => [-x, -y]));
  const numeral = (s, at) => {
    const out = [], n = s.length;
    [...s].forEach((d, i) => { const dx = (i - (n - 1) / 2) * 0.3; for (const stroke of DIGIT[d]) out.push({ pts: shift(stroke, at[0] + dx, at[1]) }); });
    return out;
  };
  // the real clock as a CH8.figure spec, reading hh:mm; points O (center), H and Mi (hand tips)
  F.clockSpec = (hh, mm, o = {}) => {
    const c = F.CLOCK.real, R = F.CLOCK.R, d = F.handDeg(hh, mm);
    const face = Array.from({ length: 72 }, (_, k) => polar(c, R, k * 5));
    const ticks = Array.from({ length: 12 }, (_, k) => ({ pts: [polar(c, k % 3 ? R - 0.22 : R - 0.42, F.heading(k * 30)), polar(c, R, F.heading(k * 30))] }));
    const nums = o.numerals === false ? [] : [['12', 0], ['3', 90], ['6', 180], ['9', 270]].flatMap(([s, k]) => numeral(s, polar(c, R - 0.82, F.heading(k))));
    return {
      id: o.id || 'clock',
      paths: [{ pts: face, closed: true }, ...ticks, ...nums, { pts: ['O', 'H'], width: 3.5 }, { pts: ['O', 'Mi'], width: 2.5 }],
      points: {
        O: { p: c, name: '' }, H: { p: polar(c, F.CLOCK.hourLen, F.heading(d.hour)), name: '', dot: false },
        Mi: { p: polar(c, F.CLOCK.minLen, F.heading(d.minute)), name: '', dot: false },
      },
    };
  };
  // the spec reflected through the mirror x = 0, point by point (what the mirror shows)
  F.mirrorSpec = (spec, id) => {
    const m = ([x, y]) => [r3(-x), y];
    const paths = spec.paths.map((p) => Object.assign({}, p, { pts: p.pts.map((r) => (typeof r === 'string' ? r : m(r))) }));
    const points = Object.fromEntries(Object.entries(spec.points).map(([k, v]) => [k, Object.assign({}, v, { p: m(v.p) })]));
    return { id, paths, points };
  };

  // ---------------------------------------------------------------- the teaser: PROBLEM in block letters over a slanted line
  const LETTER = {
    P: [[[0, 0], [0, 1.2], [0.6, 1.2], [0.8, 1.0], [0.8, 0.8], [0.6, 0.6], [0, 0.6]]],
    R: [[[0, 0], [0, 1.2], [0.6, 1.2], [0.8, 1.0], [0.8, 0.8], [0.6, 0.6], [0, 0.6]], [[0.35, 0.6], [0.8, 0]]],
    O: [[[0.15, 0], [0.65, 0], [0.8, 0.15], [0.8, 1.05], [0.65, 1.2], [0.15, 1.2], [0, 1.05], [0, 0.15], [0.15, 0]]],
    B: [[[0, 0], [0, 1.2], [0.55, 1.2], [0.75, 1.05], [0.75, 0.75], [0.55, 0.6], [0, 0.6]], [[0.55, 0.6], [0.8, 0.45], [0.8, 0.15], [0.6, 0], [0, 0]]],
    L: [[[0, 1.2], [0, 0], [0.7, 0]]],
    E: [[[0.75, 1.2], [0, 1.2], [0, 0], [0.75, 0]], [[0, 0.6], [0.55, 0.6]]],
    M: [[[0, 0], [0, 1.2], [0.45, 0.5], [0.9, 1.2], [0.9, 0]]],
  };
  F.TEASER = { box: [-1.6, -3.4, 9.6, 2], line: [[-1, -0.9], [9, -0.3]], fold: 0.4, word: 'PROBLEM', at: [0, 0.1] };
  F.wordSpec = () => {
    let x = F.TEASER.at[0];
    const paths = [];
    for (const ch of F.TEASER.word) {
      for (const s of LETTER[ch]) paths.push({ pts: shift(s, x, F.TEASER.at[1]), width: 3 });
      x += (ch === 'M' ? 0.9 : 0.8) + 0.35;
    }
    return { id: 'word', paths, points: {} };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
