// Line art and numbers for "Properties of Isometries": the designer's lettering PROBLEM over a slanted mirror, square CHUM
// and the trapezoid it is pulled into, the points for the line drag and the proof, triangle PAL, the angle, the
// straightedge puzzle, the letter P reflected twice, and the barber shop of the teaser. Everything here is plain data
// (CH8.figure specs, points and pure maths), so it also loads in Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: the mirror ℓ (and ℓ₁) lavender, ℓ₂ violet; every image gold, its names
// white; figure C of the last problem pink; measured lengths and angle measures teal.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', lav: '#c08ce8', peri: '#8c93f5', gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  F.r3 = r3;
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  // the angle at v between the directions to p and to q, in degrees (0..180)
  F.angle = (v, p, q) => {
    const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]);
    let d = Math.abs(a - b) / RAD;
    return d > 180 ? 360 - d : d;
  };
  // where lines p1p2 and q1q2 cross (null for parallels)
  F.meet = (p1, p2, q1, q2) => {
    const d1 = [p2[0] - p1[0], p2[1] - p1[1]], d2 = [q2[0] - q1[0], q2[1] - q1[1]];
    const den = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(den) < 1e-12) return null;
    const t = ((q1[0] - p1[0]) * d2[1] - (q1[1] - p1[1]) * d2[0]) / den;
    return [p1[0] + t * d1[0], p1[1] + t * d1[1]];
  };
  const shift = (pts, dx, dy) => pts.map(([x, y]) => [r3(dx + x), r3(dy + y)]);

  // ---------------------------------------------------------------- the lettering
  // block capitals 0.8 wide (M 0.9) and 1.2 tall, one stroke or two each, as in the last lesson's closing picture
  const LETTER = {
    P: [[[0, 0], [0, 1.2], [0.6, 1.2], [0.8, 1.0], [0.8, 0.8], [0.6, 0.6], [0, 0.6]]],
    R: [[[0, 0], [0, 1.2], [0.6, 1.2], [0.8, 1.0], [0.8, 0.8], [0.6, 0.6], [0, 0.6]], [[0.35, 0.6], [0.8, 0]]],
    O: [[[0.15, 0], [0.65, 0], [0.8, 0.15], [0.8, 1.05], [0.65, 1.2], [0.15, 1.2], [0, 1.05], [0, 0.15], [0.15, 0]]],
    B: [[[0, 0], [0, 1.2], [0.55, 1.2], [0.75, 1.05], [0.75, 0.75], [0.55, 0.6], [0, 0.6]], [[0.55, 0.6], [0.8, 0.45], [0.8, 0.15], [0.6, 0], [0, 0]]],
    L: [[[0, 1.2], [0, 0], [0.7, 0]]],
    E: [[[0.75, 1.2], [0, 1.2], [0, 0], [0.75, 0]], [[0, 0.6], [0.55, 0.6]]],
    M: [[[0, 0], [0, 1.2], [0.45, 0.5], [0.9, 1.2], [0.9, 0]]],
  };
  F.LETTER = LETTER;
  // ℓ runs through (0, 0) at 20°; PROBLEM sits at the lower right with its lower-left corner at (−1, −2.2)
  const L20 = [Math.cos(20 * RAD), Math.sin(20 * RAD)];
  const at = [-1, -2.2], gap = 0.3;
  const letterX = [];
  { let x = at[0]; for (const ch of 'PROBLEM') { letterX.push(x); x += (ch === 'M' ? 0.9 : 0.8) + gap; } }
  const M0 = letterX[6];
  F.LET = {
    word: 'PROBLEM', at, letterX,
    line: [[r3(-4.9 * L20[0]), r3(-4.9 * L20[1])], [r3(7.6 * L20[0]), r3(7.6 * L20[1])]],
    box: [-3.4, -3.6, 7.4, 6.6], boxNarrow: [-3, -3.6, 7, 6.6],
    // ℓ is drawn from x = −2.6 on, so its lower arrowhead stays clear of the P's stem and the stem's length labels
    mirrorBox: [-2.6, -3.6, 7.4, 6.6],
    // the P's stem (a stroke whose length is shown) and three of its corners (the partners in `pairs`)
    stem: [[at[0], at[1]], [at[0], at[1] + 1.2]],
    corners: [[at[0], at[1]], [at[0], r3(at[1] + 1.2)], [r3(at[0] + 0.8), r3(at[1] + 0.8)]],
    // the M's middle corner (vertex V) and the two ends of its arms
    vee: { V: [r3(M0 + 0.45), r3(at[1] + 0.5)], P: [r3(M0), r3(at[1] + 1.2)], Q: [r3(M0 + 0.9), r3(at[1] + 1.2)] },
    // a small clockwise turning arrow under the middle of the word: its center and radius (a reflection makes it turn
    // counterclockwise, which no slide or turn can do)
    turn: { c: [r3((at[0] + M0 + 0.9) / 2), r3(at[1] - 0.85)], r: 0.5 },
  };
  F.wordSpec = (id = 'word') => {
    const paths = [];
    'PROBLEM'.split('').forEach((ch, i) => { for (const s of LETTER[ch]) paths.push({ pts: shift(s, letterX[i], at[1]), width: 3 }); });
    return { id, paths, points: {} };
  };
  // the turning arrow: an arc from 110° clockwise through 290° of a circle, with an arrowhead at its end
  F.turnSpec = (id = 'turn') => {
    const { c, r } = F.LET.turn, a0 = 110, sweep = -290, n = 30;
    const at2 = (deg) => [r3(c[0] + r * Math.cos(deg * RAD)), r3(c[1] + r * Math.sin(deg * RAD))];
    const arc = Array.from({ length: n + 1 }, (_, k) => at2(a0 + (sweep * k) / n));
    const e = a0 + sweep, E2 = at2(e), d = [Math.sin(e * RAD), -Math.cos(e * RAD)], nn = [-d[1], d[0]], h = 0.24, w = 0.16;
    const barb = (s) => [r3(E2[0] - h * d[0] + s * w * nn[0]), r3(E2[1] - h * d[1] + s * w * nn[1])];
    return { id, paths: [{ pts: arc }, { pts: [barb(1), E2, barb(-1)] }], points: {} };
  };
  // which way a closed run of points turns: 1 counterclockwise, -1 clockwise (the sign of its signed area)
  F.turning = (pts) => { let a = 0; for (let i = 0; i < pts.length - 1; i++) a += pts[i][0] * pts[i + 1][1] - pts[i + 1][0] * pts[i][1]; return Math.sign(a); };

  // ---------------------------------------------------------------- square CHUM pulled into trapezoid C′H′U′M′
  // the trapezoid sits 1 lower than the square, so no trail joining a corner to its partner runs along an edge
  F.SQ = {
    box: [-6, -3.6, 6.5, 2.6], boxNarrow: [-5.6, -3.6, 7, 2.6],
    C: [-4.5, 1.5], H: [-1.5, 1.5], U: [-1.5, -1.5], M: [-4.5, -1.5],
    C1: [2.5, 0.5], H1: [4.5, 0.5], U1: [5.5, -2.5], M1: [1.5, -2.5],
    // points on the square's edges whose partners flash in `stretch`
    edge: [[-3, 1.5], [-1.5, 0], [-3, -1.5], [-4.5, 0]],
  };
  // the pull: (u, v) in the square (0..1 each, from M) goes to the same (u, v) of the trapezoid, a one-to-one pairing
  F.stretch = (p) => {
    const S = F.SQ, u = (p[0] - S.M[0]) / 3, v = (p[1] - S.M[1]) / 3;
    const bot = F.lerp(S.M1, S.U1, u), top = F.lerp(S.C1, S.H1, u);
    return [bot[0] + (top[0] - bot[0]) * v, bot[1] + (top[1] - bot[1]) * v];
  };
  F.stretchInverse = (q) => {
    const S = F.SQ, v = (q[1] - S.M1[1]) / 3;
    const x0 = S.M1[0] + (S.C1[0] - S.M1[0]) * v, x1 = S.U1[0] + (S.H1[0] - S.U1[0]) * v, u = (q[0] - x0) / (x1 - x0);
    return [S.M[0] + 3 * u, S.M[1] + 3 * v];
  };
  F.squareSpec = () => ({
    id: 'sq', paths: [{ pts: ['C', 'H', 'U', 'M'], closed: true }],
    points: { C: { p: F.SQ.C, nameDeg: 135 }, H: { p: F.SQ.H, nameDeg: 45 }, U: { p: F.SQ.U, nameDeg: -90 }, M: { p: F.SQ.M, nameDeg: -90 } },
  });

  // ---------------------------------------------------------------- the line drag
  // A, B, C on the line y = −2; B slides between −3 and −0.4 (snapped to 0.1, so the lengths are exact tenths);
  // the mirror runs through two handles, each kept in a small box so the images stay on the stage
  F.LINE = {
    box: [-4.4, -4.8, 7.8, 4.4], boxNarrow: [-4, -4.8, 7.6, 4.4],
    A: [-3.4, -2], B: [-2, -2], C: [0, -2], bRange: [-3, -0.4], snap: 0.1,
    H1: [1.4, -4], H2: [0.6, 3.4], h1Box: [0.6, -4.4, 1.8, -3.6], h2Box: [0, 3, 1.5, 3.8],
  };

  // ---------------------------------------------------------------- the proof's small figure (any isometry: no mirror)
  // the originals on a line below; their images above, first on a line, then pulled into a thin triangle, then in the
  // order B′, A′, C′; a gray sketch of the order A′, C′, B′ for the confession
  F.PF = {
    box: [-5, -3.5, 1, 2.9],
    A: [-4, -2.2], B: [-2.4, -2.2], C: [0, -2.2],
    A1: [-4, 0.9], B1: [-2.4, 0.9], C1: [0, 0.9],
    B1up: [-2.4, 1.9],
    swap: { A1: [-2.4, 0.9], B1: [-4, 0.9] },
    sketch: { A1: [-4, 2.3], C1: [-2.4, 2.3], B1: [0, 2.3] },
  };

  // ---------------------------------------------------------------- triangle PAL
  F.TRI = {
    box: [-5.2, -1.8, 5.2, 3.6], line: [[0, -1.8], [0, 3.6]],
    P: [-4, 1.6], A: [-1.4, 2.6], L: [-2.4, -0.8],
  };
  F.triSpec = () => ({
    id: 'pal', paths: [{ pts: ['P', 'A', 'L'], closed: true }],
    points: { P: { p: F.TRI.P, nameDeg: 180 }, A: { p: F.TRI.A, nameDeg: 70 }, L: { p: F.TRI.L, nameDeg: -100 } },
  });

  // ---------------------------------------------------------------- the angle
  // vertex A, sides toward S1 and S2 (both 4 units or so long); B and C on the sides, 2.8 from A
  const A0 = [-4.6, 0], S1 = [-0.6, 1.6], S2 = [-0.8, -1.4];
  const unit = (p, q) => { const d = F.dist(p, q); return [(q[0] - p[0]) / d, (q[1] - p[1]) / d]; };
  const u1 = unit(A0, S1), u2 = unit(A0, S2);
  F.ANG = {
    box: [-5.4, -2.2, 5.4, 2.4], line: [[0, -2.2], [0, 2.4]],
    A: A0, S1, S2, B: [r3(A0[0] + 2.8 * u1[0]), r3(A0[1] + 2.8 * u1[1])], C: [r3(A0[0] + 2.8 * u2[0]), r3(A0[1] + 2.8 * u2[1])],
    // the openings ∠A passes through in `theorem3` (each side turns by half the change, so the picture stays in its box)
    opens: [65, 25],
  };
  F.ANG.deg = F.angle(A0, S1, S2);
  // the same angle turned a quarter turn (mirror across, A on top), for phone screens: (x, y) goes to (y, −x)
  const q = (p) => [p[1], -p[0] + 0];
  F.ANGV = {
    box: [-2.2, -5.4, 2.4, 5.4], line: [q(F.ANG.line[0]), q(F.ANG.line[1])],
    A: q(F.ANG.A), S1: q(S1), S2: q(S2), B: q(F.ANG.B), C: q(F.ANG.C), deg: F.ANG.deg, names: { A: 90, B: 0, C: 180 },
  };
  F.ANG.names = { A: 180, B: 90, C: -90 };

  // ---------------------------------------------------------------- the straightedge puzzle
  F.RUL = {
    box: [-5, -3, 5, 3], line: [[0, -3], [0, 3]],
    A: [-4, 1.4], B: [-1.6, -0.6], B1: [1.6, -0.6], A1: [4, 1.4],
  };
  F.RUL.X = F.meet(F.RUL.A, F.RUL.B, [0, 0], [0, 1]);
  F.RUL.Y = F.meet(F.RUL.A, F.RUL.B1, [0, 0], [0, 1]);
  F.RUL.cross = F.meet(F.RUL.X, F.RUL.B1, F.RUL.Y, F.RUL.B);
  // a line through p and q, run on past both ends by `a` and `b` units
  F.longer = (p, q, a = 0.6, b = 0.6) => { const u = unit(p, q); return [[p[0] - a * u[0], p[1] - a * u[1]], [q[0] + b * u[0], q[1] + b * u[1]]]; };

  // ---------------------------------------------------------------- your turn: the letter P reflected twice
  F.YT = {
    box: [-4.8, -3.8, 4.8, 3.8], l1: [[0, -3.8], [0, 3.8]], l2: [[-4.8, 0], [4.8, 0]],
    stem: [[-3.5, 0.8], [-3.5, 3.2]],
  };
  F.letterPSpec = (id = 'figA') => ({
    id,
    paths: [{ pts: ['S0', 'S1', [-2.7, 3.2], [-2.3, 2.95], [-2.3, 2.45], [-2.7, 2.2], 'K'], width: 3 }],
    points: { S0: { p: [-3.5, 0.8], name: '', dot: false }, S1: { p: [-3.5, 3.2], name: '', dot: false }, K: { p: [-3.5, 2.2], name: '', dot: false } },
  });

  // ---------------------------------------------------------------- the teaser: a barber shop with facing mirrors
  // mirrors at x = −2 and x = 2; the customer at 0 faces right; the first images of one chain land at 4, −8, 12
  F.SHOP = { box: [-10.5, -2.6, 14.5, 3.4], boxNarrow: [-9, -2.6, 5, 3.4], left: [[-2, -2.4], [-2, 3.2]], right: [[2, -2.4], [2, 3.2]] };
  F.customerSpec = (id = 'customer') => ({
    id,
    paths: [
      { pts: [[-0.75, -2.2], [-0.75, -0.6], [0.55, -0.6], [0.55, -2.2]] }, // the chair: back legs, seat, front legs
      { pts: [[-0.75, -0.6], [-0.75, 1.0]] }, // the chair's back
      { pts: [[-0.32, 0.9], [-0.32, -0.45], [0.7, -0.45], [0.95, -1.6]] }, // body, thighs and shins, facing right
      { pts: [[0.16, 1.62], [0.36, 1.38], [0.4, 1.12], [0.24, 0.92], [-0.12, 0.88], [-0.44, 1.1], [-0.5, 1.46], [-0.3, 1.74], [0.0, 1.8], [0.16, 1.62]], closed: true }, // the head
      { pts: [[0.36, 1.38], [0.56, 1.32], [0.4, 1.2]] }, // the nose, so the facing shows
    ],
    points: {},
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
