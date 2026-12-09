// World constants, pure geometry and small drawings for "Proportions in a Right Triangle": the carpenter's square on its post
// (the hook), the general right triangle cut by the altitude to its hypotenuse, the motion that lifts, flips and turns the two
// small triangles into a row beside the big one, and the 3-4-5 triangle of the "your turn".
// The pure parts (numbers and motion) also load in Node: require('./figures.js').
// Colors: leg a gold, leg b lavender, hypotenuse c periwinkle ("violet" in words), piece x teal, piece y pink; the altitude h,
// corner letters and angle arcs white; idle lines, sight lines, hatching and light rays gray. Yellow is only the learner's
// guess and blue only the truth; green and red only mean right and wrong.
(function (root) {
  const RAD = Math.PI / 180;
  const K = {
    white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', lav: '#c08ce8', peri: '#8c93f5', teal: '#5cd0b3', pink: '#ee8fc6',
  };
  const F = { K, RAD };
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const unit = (v) => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpP = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const rot = (v, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [c * v[0] - s * v[1], s * v[0] + c * v[1]]; };
  const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (t * 6 - 15) + 10); };
  Object.assign(F, { add, sub, mul, dot, len, unit, lerp, lerpP, rot, smooth });
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.box = (pts, pad = 0) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  F.union = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  // the foot of the perpendicular from p to line ab
  F.foot = (p, a, b) => { const d = sub(b, a), t = dot(sub(p, a), d) / dot(d, d); return add(a, mul(d, t)); };
  F.reflect = (p, a, b) => { const f = F.foot(p, a, b); return sub(mul(f, 2), p); };
  // the interior angle at v of triangle v p q, in degrees
  F.angle = (v, p, q) => {
    const u = sub(p, v), w = sub(q, v);
    return Math.acos(Math.max(-1, Math.min(1, dot(u, w) / (Math.hypot(u[0], u[1]) * Math.hypot(w[0], w[1]))))) / RAD;
  };
  // the six lengths of a right triangle cut by the altitude from C (right angle at C): x = BD, y = DA, h = CD, a = BC, b = AC, c = AB
  F.cut = (A, B, C) => { const D = F.foot(C, A, B); return { D, x: len(B, D), y: len(D, A), h: len(C, D), a: len(B, C), b: len(A, C), c: len(A, B) }; };

  // ---------------------------------------------------------------- the hook: a carpenter's square on a post (1 unit = 1 ft)
  // corner C on top of an 8-ft post DC; the short arm sights the near mark B, 2 ft from the post; the long arm sights the far mark A
  const HOOK = {
    D: [0, 0], C: [0, 8], B: [2, 0], A: [-32, 0],
    box: [-12, -1, 4, 10], wideBox: [-34, -1, 4, 10],
    short: 1.6, long: 3.2, w: 0.25,           // the arms (one twice the other) and their width
    groundTo: [-33.6, 3.7],                   // the ground runs past the far mark; until the end the camera shows only its right part
  };
  HOOK.u = unit(sub(HOOK.B, HOOK.C));          // along the short arm, toward the near mark
  HOOK.v = unit(sub(HOOK.A, HOOK.C));          // along the long arm, toward the far mark
  HOOK.turn = Math.atan2(HOOK.u[1], HOOK.u[0]) / RAD;   // the square's final heading (local +x along the short arm), about −75.96°
  HOOK.shortTip = add(HOOK.C, mul(HOOK.u, HOOK.short));
  HOOK.longTip = add(HOOK.C, mul(HOOK.v, HOOK.long));
  F.HOOK = HOOK;
  // the square in its own frame: corner at the origin, short arm along +x, long arm along −y, both strips inside the right angle
  F.squareLocal = () => {
    const { short: s, long: l, w } = HOOK;
    return { outline: [[0, 0], [s, 0], [s, -w], [w, -w], [w, -l], [0, -l]], grain: [[[0.18, -w / 2], [s - 0.12, -w / 2]], [[w / 2, -0.18], [w / 2, -l + 0.12]]] };
  };
  // a pose { x, y, deg }: local point p goes to (x, y) + rot(p, deg)
  F.place = (pose, p) => add([pose.x, pose.y], rot(p, pose.deg));
  F.SQ_POSES = {
    start: { x: -6.2, y: 3.2, deg: 90 },      // drawn as an upright "L": long arm along the ground, short arm up
    tipped: { x: -3.4, y: 6.6, deg: HOOK.turn },
    post: { x: HOOK.C[0], y: HOOK.C[1], deg: HOOK.turn },
  };

  // ---------------------------------------------------------------- the general figure: C on a half circle on AB (never drawn)
  const GEN = { O: [0, -1.5], R: 4, theta: 70, box: [-4.6, -2.2, 4.6, 3.2], track: { from: 30, to: 150, snapDeg: 2 } };
  GEN.A = [-4, -1.5]; GEN.B = [4, -1.5];
  F.GEN = GEN;
  // the triangle on a circle of center O and radius R, with C at polar angle theta (AB is the diameter, so the angle at C is right)
  F.onCircle = (O, R, theta) => ({ A: [O[0] - R, O[1]], B: [O[0] + R, O[1]], C: [O[0] + R * Math.cos(theta * RAD), O[1] + R * Math.sin(theta * RAD)] });
  F.gen = (theta = GEN.theta) => F.onCircle(GEN.O, GEN.R, theta);
  // the hook's triangle as a triangle on a circle: AB from (−32, 0) to (2, 0), C (0, 8)
  HOOK.O = F.mid(HOOK.A, HOOK.B); HOOK.R = len(HOOK.A, HOOK.B) / 2;
  HOOK.theta = Math.atan2(HOOK.C[1] - HOOK.O[1], HOOK.C[0] - HOOK.O[0]) / RAD;
  // the morph from the hook's triangle to the general one: center, radius and angle move together, so every frame is a right triangle
  F.morph = (s) => {
    const t = smooth(s);
    return F.onCircle(lerpP(HOOK.O, GEN.O, t), lerp(HOOK.R, GEN.R, t), lerp(HOOK.theta, GEN.theta, t));
  };

  // ---------------------------------------------------------------- the two small triangles pulled apart
  // piece 1 is △ACD and piece 2 is △CBD. Each is written with the roles of △ABC: role A is its one-arc corner, role B its two-arc
  // corner, role C its right angle. In the row each lands as a copy of △ABC: role X goes to start + k (X − A), k = its scale.
  const ROW = {
    wide: { s1: [7.3, -1.5], s2: [16.6, -1.5], box: [-4.6, -2.2, 21.8, 3.2] },
    narrow: { s1: [-4, -8.4], s2: [-4, -14.2], box: [-4.6, -14.9, 4.6, 3.2] },
  };
  F.ROW = ROW;
  F.pieces = (P) => {
    const D = F.foot(P.C, P.A, P.B);
    return { 1: { A: P.A, B: P.C, C: D }, 2: { A: P.C, B: P.B, C: D } };
  };
  F.dest = (P, k, narrow) => {
    const L = narrow ? ROW.narrow : ROW.wide, c = len(P.A, P.B);
    const s = k === 1 ? len(P.A, P.C) / c : len(P.B, P.C) / c, at = k === 1 ? L.s1 : L.s2;
    const to = (X) => add(at, mul(sub(X, P.A), s));
    return { A: to(P.A), B: to(P.B), C: to(P.C) };
  };
  // the keyframes of piece k: R0 in place, R1 lifted off its hypotenuse (away from its right angle), R2 folded over that
  // hypotenuse (a reflection), R3 in the row (a turn and a slide of R2)
  F.pullKeys = (P, k, narrow, lift = 0.6) => {
    const R0 = F.pieces(P)[k];
    const f = F.foot(R0.C, R0.A, R0.B), n = unit(sub(f, R0.C));
    const R1 = { A: add(R0.A, mul(n, lift)), B: add(R0.B, mul(n, lift)), C: add(R0.C, mul(n, lift)) };
    const R2 = { A: R1.A, B: R1.B, C: F.reflect(R1.C, R1.A, R1.B) };
    const R3 = F.dest(P, k, narrow);
    const h2 = Math.atan2(R2.B[1] - R2.A[1], R2.B[0] - R2.A[0]) / RAD, h3 = Math.atan2(R3.B[1] - R3.A[1], R3.B[0] - R3.A[0]) / RAD;
    let turn = h3 - h2;
    while (turn > 180) turn -= 360;
    while (turn <= -180) turn += 360;
    return { R0, R1, R2, R3, turn };
  };
  // the piece's corners at time t in [0, 3]: 0–1 lift, 1–2 fold (seen edge on: the right angle's corner passes over the hypotenuse),
  // 2–3 turn and slide into the row
  F.pullAt = (keys, t) => {
    const { R0, R1, R2, R3, turn } = keys;
    if (t <= 0) return R0;
    if (t < 1) { const s = smooth(t); return { A: lerpP(R0.A, R1.A, s), B: lerpP(R0.B, R1.B, s), C: lerpP(R0.C, R1.C, s) }; }
    if (t < 2) {
      const s = smooth(t - 1), f = F.foot(R1.C, R1.A, R1.B), k = Math.cos(Math.PI * s);
      return { A: R1.A, B: R1.B, C: add(f, mul(sub(R1.C, f), k)) };
    }
    if (t < 3) {
      const s = smooth(t - 2);
      const g2 = mul(add(add(R2.A, R2.B), R2.C), 1 / 3), g3 = mul(add(add(R3.A, R3.B), R3.C), 1 / 3), g = lerpP(g2, g3, s);
      const go = (p) => add(g, rot(sub(p, g2), turn * s));
      return { A: go(R2.A), B: go(R2.B), C: go(R2.C) };
    }
    return R3;
  };
  // the world box every frame of the motion stays inside
  F.pullBox = (P, narrow) => {
    const pts = [];
    for (const k of [1, 2]) {
      const keys = F.pullKeys(P, k, narrow);
      for (let i = 0; i <= 60; i++) { const Q = F.pullAt(keys, i / 20); pts.push(Q.A, Q.B, Q.C); }
    }
    return F.box(pts, 0.6);
  };

  // ---------------------------------------------------------------- your turn: the 3-4-5 cm triangle (1.5 units = 1 cm)
  const YT = { A: [-3.75, -1.5], B: [3.75, -1.5], C: [1.05, 2.1], D: [1.05, -1.5], M: [0, -1.5], cm: 1.5, box: [-4.4, -2.2, 4.4, 2.8] };
  F.YT = YT;

  // ---------------------------------------------------------------- drawings (browser only)
  const st = (o = {}) => Object.assign({ stroke: K.white, width: 2, z: 6, join: 'round', cap: 'round' }, o);
  // the carpenter's square: its outline and grain follow S.pose ({ at, deg }) every frame
  F.square = (S) => {
    const { PathMob } = root.E;
    const L = F.squareLocal();
    const live = (m, pts) => m.addUpdater((mm) => { mm.pts = pts.map((p) => F.place(S.pose, p)); });
    const outline = live(new PathMob(L.outline.map((p) => F.place(S.pose, p)), st({ closed: true, z: 8, style: { fill: '#000000', fillOpacity: 1 } })), L.outline);
    const grain = L.grain.map((g) => live(new PathMob(g.map((p) => F.place(S.pose, p)), st({ stroke: K.muted, width: 1.5, z: 9 })), g));
    return { outline, grain, all: [outline, ...grain] };
  };
  // the ground line with short gray hatching under it, from x0 to x1
  F.ground = (x0, x1) => {
    const { PathMob } = root.E;
    const line = new PathMob([[x0, 0], [x1, 0]], st({ z: 4 }));
    const hatch = [];
    for (let x = x0 + 0.4; x < x1 - 0.2; x += 0.8) hatch.push(new PathMob([[x, 0], [x - 0.35, -0.35]], st({ stroke: K.muted, width: 1.5, z: 3 })));
    return { line, hatch };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
