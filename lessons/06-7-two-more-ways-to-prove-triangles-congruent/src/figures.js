// World constants and small drawings for "Two More Ways to Prove Triangles Congruent": the hang glider whose sail is two
// triangles, the triangle pairs of each test (AAS, AAA, SSA and the right-angle swing), the HL proof figure with its point G,
// the right triangles SAV and ORY, the five-part triangles, the kite IMTN and the teaser's window.
// Everything is stroke-only and new: white 2 px line art, muted gray for idle marks and notes.
// Colors: in each figure the matching pairs of angles, in the order the caption names them, are gold, pink, periwinkle;
// hypotenuses lavender and legs teal; right-angle squares and equal-side ticks white.
// On a phone (narrow stage) a figure with two triangles side by side stacks them, the first one above.
(function (root) {
  const { PathMob } = E;
  const RAD = Math.PI / 180;
  const K = {
    white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd',
    lav: '#c08ce8', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5', teal: '#5cd0b3',
  };
  const F = { K, RAD };
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  F.polar = polar;
  F.len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.box = (pts, pad = 0) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  const shift = (P, d) => Object.fromEntries(Object.entries(P).map(([k, p]) => [k, [p[0] + d[0], p[1] + d[1]]]));
  F.shift = shift;
  const st = (o = {}) => Object.assign({ stroke: K.white, width: 2, z: 6, join: 'round', cap: 'round' }, o);

  // Two point sets side by side (wide), or the first above the second, both centered on x = 0 (narrow).
  // Returns the two sets moved, and the offsets used.
  F.stack = (P1, P2, narrow, gap = 1.4) => {
    if (!narrow) return { P1, P2, d1: [0, 0], d2: [0, 0] };
    const b1 = F.box(Object.values(P1)), b2 = F.box(Object.values(P2));
    const h = (b1[3] - b1[1]) + gap + (b2[3] - b2[1]);
    const top = h / 2;
    const d1 = [-(b1[0] + b1[2]) / 2, top - b1[3]];
    const d2 = [-(b2[0] + b2[2]) / 2, top - (b1[3] - b1[1]) - gap - b2[3]];
    return { P1: shift(P1, d1), P2: shift(P2, d2), d1, d2 };
  };

  // ---------------------------------------------------------------- the Rogallo hang glider
  // nose A, keel end C, wingtips B and D; ∠1 = ∠BAC, ∠2 = ∠DAC (36.2° each), ∠3 = ∠BCA, ∠4 = ∠DCA (99.0° each), ∡B = ∡D = 44.9°
  F.GL = { A: [0, 2.8], C: [0, -1.8], B: [-3.8, -2.4], D: [3.8, -2.4] };
  F.gliderBox = (narrow) => (narrow ? [-4.1, -3.7, 4.1, 3.4] : [-5, -3.6, 5, 3.6]);
  // the sail (two halves, each its own closed path, filled black so a fill can fade in), the keel, the control bar under C and a pilot
  F.glider = (d = [0, 0]) => {
    const P = (p) => [p[0] + d[0], p[1] + d[1]];
    const { A, B, C, D } = F.GL;
    const half = (Q) => new PathMob([P(A), P(Q), P(C)], st({ closed: true, z: 5, style: { fill: K.white, fillOpacity: 0 } }));
    const left = half(B), right = half(D);
    const keel = new PathMob([P(A), P(C)], st({ z: 6 }));
    const bar = new PathMob([P(C), P([-0.45, -3.3]), P([0.45, -3.3])], st({ closed: true, width: 1.5, z: 6 }));
    const head = new PathMob(Array.from({ length: 25 }, (_, i) => P([0.16 * Math.cos(i / 24 * 2 * Math.PI), -2.62 + 0.16 * Math.sin(i / 24 * 2 * Math.PI)])), st({ closed: true, width: 1.5, z: 6 }));
    const body = new PathMob([P([0, -2.78]), P([0, -3.12])], st({ width: 1.5, z: 6 }));
    const arms = new PathMob([P([-0.34, -3.3]), P([0, -2.9]), P([0.34, -3.3])], st({ width: 1.5, z: 6 }));
    return { left, right, keel, bar, pilot: [head, body, arms], all: [left, right, keel, bar, head, body, arms] };
  };

  // ---------------------------------------------------------------- AAS: ∡A = ∡D = 50°, ∡B = ∡E = 70°, BC = EF = 3.2
  // △ABC with B fixed; the side AB lies along y = B.y. DEF is the same triangle moved by `off`.
  F.AAS_B = [-2.182, -1];
  F.AAS_OFF = [7.6, 0];
  F.aasShape = (a, b, B = F.AAS_B) => {
    const ab = 3.2 * Math.sin((a + b) * RAD) / Math.sin(a * RAD);
    return { A: [B[0] - ab, B[1]], B: B.slice(), C: polar(B, 3.2, 180 - b) };
  };
  // the layout for this stage: where B sits and how far DEF is from ABC
  F.aasLayout = (narrow) => {
    if (!narrow) return { B: F.AAS_B, off: F.AAS_OFF, box: [-6.6, -1.8, 6.2, 2.8] };
    const P1 = F.aasShape(50, 70), P2 = shift(P1, F.AAS_OFF);
    const s = F.stack(P1, P2, true, 1.5);
    const B = s.P1.B, off = [s.P2.B[0] - B[0], s.P2.B[1] - B[1]];
    const all = [...Object.values(s.P1), ...Object.values(s.P2)];
    return { B, off, box: F.box(all, 0.8) };
  };
  // the shapes the pair passes through in aas-name (∡A, ∡B): BC stays 3.2
  F.AAS_SHAPES = [[50, 70], [62, 48], [44, 84], [50, 70]];

  // ---------------------------------------------------------------- AAA: 50°, 60°, 70°; DEF is 1.5 times as big
  F.AAA1 = { A: [-5.8, -1.2], B: [-2.8, -1.2], C: [-4.023, 0.918] };
  F.AAA2 = { D: [0.2, -1.2], E: [4.7, -1.2], F: [2.866, 1.977] };
  F.aaaLayout = (narrow) => {
    const s = F.stack(F.AAA1, F.AAA2, narrow, 1.6);
    const all = [...Object.values(s.P1), ...Object.values(s.P2)];
    return { P1: s.P1, P2: s.P2, box: narrow ? F.box(all, 0.8) : [-6.6, -2, 5.5, 2.8] };
  };

  // ---------------------------------------------------------------- SSA: ∡A = 35°, AB = 5, BC = 3.4
  // side BC starts at 70°, below the ray (C ≈ (6.16, 3.19); the ray is at y ≈ 4.31 there), so it closes nothing yet
  F.SSA = { A: [0, 0], B: [5, 0], rayDeg: 35, rayLen: 7, bc: 3.4, start: 70, range: [60, 175], snap: 0.5,
    C1: [1.859, 1.302], C2: [4.851, 3.397], land: [157.5, 92.5] };
  F.ssaBox = [-1, -1, 6.5, 4.4];

  // ---------------------------------------------------------------- the right case: ∡A = 90°, AB = 5, BC = 5.8
  // BC starts at 118° from B (inside the frame) and swings to the landing at 149.55°; its lengths stay under 6.2 so both
  // crossings stay on the drawn rays
  F.RC = { A: [0, 0], B: [5, 0], up: 4, bc: 5.8, top: [0, 2.939], low: [0, -2.939], from: 118, long: 6.2, short: 5.4 };
  F.rcBox = [-1.5, -3.6, 6.5, 4.2];

  // ---------------------------------------------------------------- a right triangle: the legs and the hypotenuse
  F.LH = { P: [-2.5, -1.2], Q: [2.5, -1.2], R: [-2.5, 2] };   // the right angle at P
  F.lhBox = [-3.6, -2.2, 3.6, 2.8];

  // ---------------------------------------------------------------- the HL proof
  // right angles at C and F; AB = DE = 5 (hypotenuses), BC = EF = 4 (legs); G on ray DF past F with FG = AC = 3
  F.HL_WIDE = { A: [-2.5, -1], B: [-5.5, 3], C: [-5.5, -1], D: [5.5, -1], E: [2.5, 3], F: [2.5, -1], G: [-0.5, -1] };
  F.HL_NARROW = { A: [1.5, 3.6], B: [-1.5, 7.6], C: [-1.5, 3.6], D: [3, -2.4], E: [0, 1.6], F: [0, -2.4], G: [-3, -2.4] };
  F.hl = (narrow) => (narrow ? F.HL_NARROW : F.HL_WIDE);
  F.hlBox = (narrow) => (narrow ? [-3.7, -3.3, 3.7, 8.2] : [-6.5, -2, 6.5, 4]);

  // ---------------------------------------------------------------- △SAV and △ORY: right angles at A and R, AV = RY
  F.SAV_WIDE = { S: [-4.5, 2.2], A: [-4.5, -1], V: [-1.5, -1], O: [4.5, 2.2], R: [4.5, -1], Y: [1.5, -1] };
  // on a phone the legs AV and RY are 2.6 long, so V and Y stay well apart
  F.SAV_NARROW = { S: [-3.9, 2.2], A: [-3.9, -1], V: [-1.3, -1], O: [3.9, 2.2], R: [3.9, -1], Y: [1.3, -1] };
  F.sav = (narrow) => (narrow ? F.SAV_NARROW : F.SAV_WIDE);
  F.savBox = (narrow) => (narrow ? [-4.7, -1.9, 4.7, 3] : [-5.5, -2, 5.5, 3]);

  // ---------------------------------------------------------------- five equal parts (0.75 world units per cm)
  // △ABC: AB = 5.4, AC = 3.6, BC = 2.4 cm; △DEF: DE = 8.1, DF = 5.4, EF = 3.6 cm. ∡A = ∡D ≈ 20.7°, ∡B = ∡E ≈ 32.1°, ∡C = ∡F ≈ 127.2°
  F.FIVE1 = { A: [-6.5, -1], B: [-2.45, -1], C: [-3.975, -0.044] };
  F.FIVE2 = { D: [-1.2, -1], E: [4.875, -1], F: [2.587, 0.434] };
  F.CM = 0.75;
  F.fiveLayout = (narrow) => {
    const s = F.stack(F.FIVE1, F.FIVE2, narrow, 1.5);
    const all = [...Object.values(s.P1), ...Object.values(s.P2)];
    return { P1: s.P1, P2: s.P2, box: narrow ? F.box(all, 0.7) : [-7, -2, 5.5, 1.6] };
  };

  // ---------------------------------------------------------------- the kite IMTN: IM ⊥ MT, IN ⊥ NT, IM = IN; ∡NIT = ∡MIT = 56°
  F.IMT = { I: [-3, 0], T: [3, 0], M: [-1.124, 2.782], N: [-1.124, -2.782] };
  F.imtBox = [-4, -3.6, 4, 3.6];

  // ---------------------------------------------------------------- the teaser: a window with two panes, the right one partly open
  F.windowBox = (narrow) => (narrow ? [-4.2, -3.6, 4.8, 3.6] : [-5.5, -3.6, 5.5, 3.6]);
  F.window = () => {
    const frameL = new PathMob([[-4, -3], [0, -3], [0, 3], [-4, 3]], st({ closed: true, z: 6 }));
    const innerL = new PathMob([[-3.6, -2.6], [-0.4, -2.6], [-0.4, 2.6], [-3.6, 2.6]], st({ closed: true, width: 1.5, z: 6 }));
    // the right pane swung toward us on its outer hinge: a four-sided outline with upright sides
    const frameR = new PathMob([[2.2, -3.4], [4.6, -3], [4.6, 3], [2.2, 3.4]], st({ closed: true, z: 6 }));
    const innerR = new PathMob([[2.5, -2.95], [4.3, -2.62], [4.3, 2.62], [2.5, 2.95]], st({ closed: true, width: 1.5, z: 6 }));
    const opening = new PathMob([[0, -3], [4.6, -3], [4.6, 3], [0, 3]], st({ stroke: K.muted, width: 1.2, z: 4, dash: '6 5' }));
    const cloud = (cx, cy, s) => new PathMob(Array.from({ length: 49 }, (_, i) => {
      const t = i / 48 * 2 * Math.PI, r = 1 + 0.18 * Math.cos(5 * t);
      return [cx + s * 1.1 * r * Math.cos(t), cy + s * 0.5 * r * Math.sin(t)];
    }), st({ closed: true, width: 1.2, stroke: K.muted, z: 5 }));
    const clouds = [cloud(-2.6, 1.4, 0.6), cloud(-1.4, -0.6, 0.5), cloud(3.4, 1.2, 0.4), cloud(3.3, -1.1, 0.35)];
    return { frames: [frameL, frameR], inner: [innerL, innerR], opening, clouds, all: [opening, frameL, innerL, frameR, innerR, ...clouds] };
  };

  // ---------------------------------------------------------------- shared drawing helpers
  // a right-angle square at corner V between directions d1 and d2 (degrees), k world units on a side
  F.square = (V, d1, d2, k, o = {}) => {
    const u = [Math.cos(d1 * RAD), Math.sin(d1 * RAD)], v = [Math.cos(d2 * RAD), Math.sin(d2 * RAD)];
    const A = [V[0] + k * u[0], V[1] + k * u[1]], C = [V[0] + k * v[0], V[1] + k * v[1]];
    return new PathMob([A, [A[0] + k * v[0], A[1] + k * v[1]], C], Object.assign({ stroke: K.white, width: 2, z: 9, join: 'miter' }, o));
  };

  root.FIG = F;
})(window);
