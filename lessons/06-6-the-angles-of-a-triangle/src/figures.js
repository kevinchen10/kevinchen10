// World constants and small drawings for "The Angles of a Triangle": the survey mark in a pasture, the map of Kansas
// with its net of triangles, the triangle the learner reshapes, the proof figure with the parallel line DE, the triangles
// of the examples (TAC and KLE, JIB, RUN, BOW), the exterior-angle figure, the your-turn figure SAIL and the teaser's
// hang glider.
// Everything is stroke-only and new: white 2 px line art, muted gray for idle marks and notes.
// Colors: in each triangle the angles in the order named are gold, pink, periwinkle (∡A, ∡B, ∡C in △ABC); exterior
// angles lavender; right-angle squares and equal-side ticks white.
(function (root) {
  const { PathMob } = E;
  const RAD = Math.PI / 180;
  const K = {
    white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd',
    lav: '#c08ce8', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5',
  };
  const F = { K, RAD };
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  F.polar = polar;
  F.len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.box = (pts, pad = 0) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  const st = (o = {}) => Object.assign({ stroke: K.white, width: 2, z: 6, join: 'round', cap: 'round' }, o);

  // ---------------------------------------------------------------- the survey mark in a pasture (side view)
  // a concrete block seen a little from above, a round disk on its top with a small cross, a fence behind, grass tufts
  F.ranchBox = (narrow) => (narrow ? [-2.7, -1.2, 2.7, 3.0] : [-6, -1.4, 6, 3.4]);
  F.ranch = (narrow) => {
    const s = narrow ? 1 : 1.15, x = 0, y = 0;
    const ground = new PathMob([[-7, 0], [7, 0]], st({ stroke: K.muted, width: 1.5, z: 4 }));
    const posts = (narrow ? [-3.2, -1.6, 1.6, 3.2] : [-5.4, -3.6, -1.8, 1.8, 3.6, 5.4]).map((px) => new PathMob([[px, 0], [px, 1.9]], st({ stroke: K.muted, width: 1.5, z: 3 })));
    const fx = narrow ? 3.5 : 5.8;
    const wires = [1.1, 1.7].map((h) => new PathMob([[-fx, h], [fx, h]], st({ stroke: K.muted, width: 1.2, z: 3 })));
    const block = new PathMob([[x - 1.2 * s, y], [x + 1.2 * s, y], [x + 1.2 * s, y + 1.1 * s], [x - 1.2 * s, y + 1.1 * s]], st({ closed: true, z: 6 }));
    const top = new PathMob([[x - 1.2 * s, y + 1.1 * s], [x - 0.8 * s, y + 1.6 * s], [x + 1.6 * s, y + 1.6 * s], [x + 1.2 * s, y + 1.1 * s]], st());
    const side = new PathMob([[x + 1.2 * s, y], [x + 1.6 * s, y + 0.5 * s], [x + 1.6 * s, y + 1.6 * s]], st());
    // the block hides the fence behind it: a black face
    const face = new PathMob([[x - 1.2 * s, y], [x + 1.2 * s, y], [x + 1.6 * s, y + 0.5 * s], [x + 1.6 * s, y + 1.6 * s], [x - 0.8 * s, y + 1.6 * s], [x - 1.2 * s, y + 1.1 * s]],
      { stroke: 'none', width: 0, closed: true, z: 5, style: { fill: '#000000', fillOpacity: 1 } });
    const c = [x + 0.2 * s, y + 1.35 * s];
    const disk = new PathMob(Array.from({ length: 41 }, (_, i) => [c[0] + 0.42 * s * Math.cos(i / 40 * 2 * Math.PI), c[1] + 0.15 * s * Math.sin(i / 40 * 2 * Math.PI)]), st({ closed: true, z: 7 }));
    const cross = [new PathMob([[c[0] - 0.14 * s, c[1]], [c[0] + 0.14 * s, c[1]]], st({ width: 1.5, z: 7 })),
      new PathMob([[c[0], c[1] - 0.06 * s], [c[0], c[1] + 0.06 * s]], st({ width: 1.5, z: 7 }))];
    // a four-point glint just above the disk
    const g = [c[0] + 0.55 * s, c[1] + 0.45 * s], a = 0.28 * s, b = 0.07 * s;
    const glint = new PathMob([[g[0], g[1] + a], [g[0] + b, g[1] + b], [g[0] + a, g[1]], [g[0] + b, g[1] - b], [g[0], g[1] - a], [g[0] - b, g[1] - b], [g[0] - a, g[1]], [g[0] - b, g[1] + b]],
      st({ closed: true, width: 1.5, z: 8 }));
    const tufts = (narrow ? [-2.6, -1.9, 2.5, 3.1] : [-4.6, -2.6, -1.9, 2.5, 3.1, 4.7]).map((gx) => new PathMob([[gx - 0.22, 0.3], [gx - 0.17, 0.14], [gx - 0.08, 0], [gx - 0.07, 0.25], [gx - 0.1, 0.5], [gx - 0.02, 0.26], [gx, 0], [gx + 0.05, 0.3], [gx + 0.12, 0.42], [gx + 0.09, 0.2], [gx + 0.07, 0], [gx + 0.17, 0.12], [gx + 0.27, 0.24]], st({ stroke: K.muted, width: 1.2, z: 4 })));
    return { ground, posts, wires, face, block: [block, top, side], disk: [disk, ...cross], glint, tufts, diskAt: c };
  };

  // ---------------------------------------------------------------- Kansas and its net of triangles
  // a simplified outline (the northeast corner follows a river), and a net of 16 triangles spreading out from Meades Ranch, M
  F.kansasBox = [-7, -3.5, 7, 3.9];
  F.KANSAS = [[-6.5, -2.8], [6.5, -2.8], [6.5, 1.3], [6.15, 1.65], [6.3, 2.05], [5.85, 2.35], [5.6, 2.8], [-6.5, 2.8]];
  F.NET = {
    M: [-0.4, 0.7], P1: [-2.8, 1.9], P2: [1.6, 2.0], P3: [3.4, 0.4], P4: [1.4, -1.2], P5: [-1.8, -1.4], P6: [-3.4, -0.2],
    P7: [-5.2, 1.2], P8: [-5.0, -1.8], P9: [4.8, -1.6], P10: [5.0, 1.6], P11: [-0.2, -2.3], P12: [-0.5, 2.55],
  };
  // the first six share the corner M; the rest spread outward
  F.TRIS = [
    ['M', 'P3', 'P2'], ['M', 'P2', 'P1'], ['M', 'P1', 'P6'], ['M', 'P6', 'P5'], ['M', 'P5', 'P4'], ['M', 'P4', 'P3'],
    ['P1', 'P12', 'P2'], ['P2', 'P10', 'P3'], ['P3', 'P9', 'P4'], ['P5', 'P4', 'P11'], ['P1', 'P6', 'P7'], ['P6', 'P5', 'P8'],
    ['P3', 'P10', 'P9'], ['P4', 'P9', 'P11'], ['P6', 'P8', 'P7'], ['P5', 'P11', 'P8'],
  ];
  // a triangle of the net scaled k times about its centroid and moved to `to`
  F.lift = (ids, to, k) => {
    const ps = ids.map((id) => F.NET[id]);
    const g = [(ps[0][0] + ps[1][0] + ps[2][0]) / 3, (ps[0][1] + ps[1][1] + ps[2][1]) / 3];
    return ps.map((p) => [to[0] + k * (p[0] - g[0]), to[1] + k * (p[1] - g[1])]);
  };
  // the triangle that lifts out in check-idea, and the two of the resolve (one checks, one does not)
  F.LIFT = ['M', 'P3', 'P2'];
  F.LIFT2 = ['P6', 'P5', 'P8'];

  // ---------------------------------------------------------------- triangle ABC
  // the shape the learner reshapes and the proof uses: ∡A ≈ 45.8, ∡B ≈ 57.0, ∡C ≈ 77.2 (rounded 46 + 57 + 77 = 180)
  F.ABC = { A: [-3, -1.5], B: [3, -1.5], C: [0.6, 2.2] };
  // where the corners may be dragged, and no angle may drop under MIN_ANGLE degrees
  F.dragBounds = (narrow) => (narrow ? [-3.4, -3, 3.4, 3.2] : [-6, -3, 6, 3.2]);
  F.MIN_ANGLE = 12;
  // the confession shape: 40.6°, 60.6°, 78.8°, whose whole-degree readouts 41 + 61 + 79 add to 181
  F.CONFESS = { A: [-3, 0], B: [3, 0], C: [1.046, 3.468] };
  // the proof: line DE through C, parallel to AB
  F.D = [-4.5, 2.2];
  F.E = [5.5, 2.2];
  // the drawn stretch of line DE: shorter on a phone, so the figure can be larger (D and E stay on the same line)
  F.DE = (narrow) => (narrow ? [[-3.3, 2.2], [4.3, 2.2]] : [F.D, F.E]);
  F.proofBox = (narrow) => (narrow ? [-3.9, -2.0, 4.5, 2.8] : [-5, -2.2, 6, 2.9]);

  // ---------------------------------------------------------------- triangles TAC and KLE: 55°, 70°, 55°
  // TAC has TA = 4 along the ground; KLE is the same shape turned 20°. Side by side on a laptop, KLE under TAC on a phone.
  F.TAKL = (narrow) => {
    const TC = 4 * Math.sin(70 * RAD) / Math.sin(55 * RAD);
    const make = (at, turn) => [at, polar(at, 4, turn), polar(at, TC, 55 + turn)];
    const [T, A, C] = narrow ? make([-2.2, 3.6], 0) : make([-6.2, 0], 0);
    const [Kp, L, Ep] = narrow ? make([-1.6, -2.4], 20) : make([1.2, -0.6], 20);
    return { T, A, C, K: Kp, L, E: Ep };
  };

  // ---------------------------------------------------------------- the other triangles
  F.JIB = { J: [0, 0], I: [0, 3], B: [4, 0] };                 // the right angle at J
  F.RUN = { N: [0, 0], U: [0, 3.2], R: [3.314, 0] };           // the right angle at N: ∡R = 44°, ∡U = 46°
  F.BOW = { B: [0, 0], O: [2, 3.464], W: [4, 0] };              // equilateral, 4 on a side
  // the exterior angle: side AC extended past C to D; ∠1 = ∠ACB, ∠2 = ∠BCD
  F.EXT = { A: [-3, 0], B: [0.5, 3], C: [2.5, 0], D: [5.5, 0] };
  F.extBox = [-3.8, -1, 6.2, 3.6];

  // ---------------------------------------------------------------- the your-turn figure: S-A-I on one line, L above
  // ∡SAL = (−25x)°, ∡ALI = (35 − x)°, ∡I = (x + 65)°; at x = −4 they are 100°, 39° and 61°, so ∡LAI = 80°
  F.SAIL = (() => {
    const A = [0, 0], I = [3.6, 0];
    const AL = 3.6 * Math.sin(61 * RAD) / Math.sin(39 * RAD);
    return { S: [-3, 0], A, I, L: polar(A, AL, 80) };
  })();
  F.sailBox = [-3.7, -1.5, 4.7, 5.4];

  // ---------------------------------------------------------------- the teaser: a hang glider
  // the sail is two triangles sharing the keel AC; a small control bar hangs under C
  F.glider = (at, s = 1) => {
    const P = (x, y) => [at[0] + x * s, at[1] + y * s];
    const A = P(0, 1.4), C = P(0, -0.9), B = P(-1.9, -1.2), D = P(1.9, -1.2);
    const sail = new PathMob([A, B, C, D], st({ closed: true, z: 6 }));
    const keel = new PathMob([A, C], st({ z: 6 }));
    const bar = new PathMob([C, P(-0.35, -1.75), P(0.35, -1.75)], st({ closed: true, width: 1.5, z: 6 }));
    return [sail, keel, bar];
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
