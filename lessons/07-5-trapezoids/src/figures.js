// Line art and world constants for "Trapezoids": the puzzle (an equilateral triangle cut at its midpoints, the trapezoid
// left when the top piece is gone, and the four pieces that answer it), the isosceles trapezoid ABCD, the trapezoids
// OKAY, NICE and BEST, the small marked figures (HUD, for the hook's choices and the takeaway) and the teaser's mirror.
// Line art is stroke-only and white, 2 px, drawn on with Create; the puzzle's four pieces are the only filled art.
// World units, y up. Pure numbers live in FIG.W so the tests can read them.
(function (root) {
  const { PathMob, Line, Arc, Create, FadeIn, LaggedStart, AnimGroup } = E;
  const K = {
    text: '#ffffff', muted: '#888888', dim: '#555555', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3', lav: '#c08ce8', violet: '#8c93f5',
  };
  const F = { K };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.lerp = (a, b, t) => a + (b - a) * t;
  F.lerpPt = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.dist = dist;
  const s3 = Math.sqrt(3);

  // ---------------------------------------------------------------- the world
  const W = {
    // the puzzle: an equilateral triangle of side 8; the midpoints of its sides cut it into four triangles of side 4
    TRI: { P: [-4, -s3], Q: [4, -s3], R: [0, 3 * s3] },
    TRI_BOX: [-5, -2.6, 5, 6],
    // without the top triangle: the trapezoid, bases 8 and 4, legs 4, base angles 60° and 120°
    TRAP: { A: [-4, -s3], B: [4, -s3], C: [2, s3], D: [-2, s3] },
    TRAP_BOX: [-5, -2.6, 5, 2.6],
    // the four pieces, each a half-size copy of the trapezoid (long base 4, short base 2, legs 2), in the order they slide in
    PIECES: {
      M: [[-2, -s3], [2, -s3], [1, 0], [-1, 0]],
      T: [[1, 0], [-1, 0], [-2, s3], [2, s3]],
      L: [[-2, s3], [-4, -s3], [-2, -s3], [-1, 0]],
      R: [[2, s3], [1, 0], [2, -s3], [4, -s3]],
    },
    // the isosceles trapezoid ABCD: legs 3.49, ∡A = ∡B = 66.4°, ∡D = ∡C = 113.6°; AC = DB = 5.94; E on AB with CE ∥ DA
    ISO: { A: [-3.2, -1.6], B: [3.2, -1.6], C: [1.8, 1.6], D: [-1.8, 1.6] },
    ISO_E: [0.4, -1.6],
    ISO_RANGE: { x: [-2.9, -0.4], y: [0.6, 2.6] },
    ISO_BOX: [-4.0, -2.2, 4.0, 2.9],
    ISO_TIGHT: [-3.6, -1.9, 3.6, 1.9],
    // shapes the trapezoid passes through, its legs kept equal (the diagonal guess's reveal)
    ISO_MORPH: [{ D: [-0.8, 2.4], C: [0.8, 2.4] }, { D: [-2.6, 0.9], C: [2.6, 0.9] }],
    // shapes the trapezoid passes through in the bisect question, the bases kept parallel: the first not isosceles
    BISECT_MORPH: [{ D: [-2.9, 1.6], C: [0.5, 1.6] }, { D: [-0.6, 2.2], C: [2.6, 2.2] }],
    // trapezoid OKAY, tilted: OK ∥ YA (slope −0.172); legs KA 3.82 and YO 3.32
    OKAY: { O: [-3, -1.2], K: [2.8, -2.2], A: [1.39, 1.35], Y: [-1.8, 1.9] },
    OKAY_BOX: [-3.6, -2.8, 3.4, 2.5],
    // quadrilateral NICE: ∡N = 93°, ∡I = 84°, ∡C = 96°, ∡E = 87°; NI ∥ CE
    NICE: { N: [-3, -1.6], I: [3, -1.6], C: [2.664, 1.6], E: [-3.168, 1.6] },
    NICE_ANG: { N: 93, I: 84, C: 96, E: 87 },
    NICE_BOX: [-4.0, -2.2, 3.6, 2.2],
    // trapezoid BEST, bases BE and TS: at x = 18, ∡B = 70°, ∡E = 124°, ∡S = 56°, ∡T = 110°
    BEST: { B: [-2.6, -1.4], E: [1.8, -1.4], S: [3.689, 1.4], T: [-1.581, 1.4] },
    BEST_X: 18,
    BEST_BOX: [-3.2, -2.0, 4.3, 2.0],
    // the teaser: the floor y = 0, the wall x = 0, a person 5.4 tall standing 4 in front of it, the reflection 4 behind
    MIRROR_BOX: [-7.4, -0.8, 7.4, 6.4],
  };
  F.W = W;
  W.ISO_LEG = dist(W.ISO.A, W.ISO.D);
  W.ISO_DIAG = dist(W.ISO.A, W.ISO.C);
  // the angle at A between AB and AD, in degrees
  W.ISO_ANGLE = Math.atan2(W.ISO.D[1] - W.ISO.A[1], W.ISO.D[0] - W.ISO.A[0]) * 180 / Math.PI;
  W.OKAY_LEGS = { KA: dist(W.OKAY.K, W.OKAY.A), YO: dist(W.OKAY.Y, W.OKAY.O) };
  // BEST's angles as functions of x
  W.BEST_EXPR = { B: (x) => 5 * (x - 4), E: (x) => 4 * (x + 13), S: (x) => 7 * (x - 10) };

  // a polygon's area (shoelace), for the pieces' test
  F.area = (pts) => Math.abs(pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2;
  // scale points about a center
  F.scalePts = (pts, c, k) => pts.map((p) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k]);

  // ---------------------------------------------------------------- the puzzle
  F.puzzle = (ctx) => {
    const { P, Q, R } = W.TRI, w = ctx.narrow ? 1.8 : 2;
    const mid = (a, b) => F.lerpPt(a, b, 0.5);
    const mPQ = mid(P, Q), mQR = mid(Q, R), mRP = mid(R, P);
    const outline = new PathMob([P, Q, R], { closed: true, stroke: K.text, width: w, z: 6, join: 'miter' });
    // the three cuts: the top one first (it is the one that leaves with the top triangle)
    const cuts = [Line(mRP, mQR, { stroke: K.text, width: w, z: 6 }), Line(mPQ, mQR, { stroke: K.text, width: w, z: 6 }), Line(mPQ, mRP, { stroke: K.text, width: w, z: 6 })];
    // the four small triangles, for the flashes, in the order they light up
    const smalls = [[P, mPQ, mRP], [mPQ, Q, mQR], [mRP, mQR, R], [mPQ, mQR, mRP]];
    const top = new PathMob([mRP, mQR, R], { closed: true, stroke: K.text, width: w, z: 7, join: 'miter' });
    // the two cuts left inside the trapezoid, gray once the top triangle is gone
    const inner = [Line(mPQ, mQR, { stroke: K.muted, width: 1.5, z: 5 }), Line(mPQ, mRP, { stroke: K.muted, width: 1.5, z: 5 })];
    return { outline, cuts, top, inner, smalls, mids: [mPQ, mQR, mRP], mobs: [outline, ...cuts, top, ...inner] };
  };
  // one piece, filled in its color at 0.25 under a white outline
  F.piece = (pts, color, o = {}) => new PathMob(pts, { closed: true, stroke: K.text, width: o.width || 2, z: o.z || 7, join: 'miter', style: { fill: color, fillOpacity: o.opacity ?? 0.25 } });

  // ---------------------------------------------------------------- small marked figures (HUD px)
  // kind: 'tri' (a triangle), 'trap' (a small trapezoid), 'rhom' (a rhombus): plain outlines for the hook's choices;
  // 'bases' (gold arrowheads on the bases), 'legs' (pink double ticks on equal legs), 'angles' (teal arcs at the long
  // base, lavender double arcs at the short one), 'diag' (violet and white diagonals, one tick each), 'nobisect' (the
  // diagonals with a dot where they cross, the pieces plainly unequal).
  // (cx, cy) its center in px, w its width in px. Returns stroke mobs in HUD space; the first is the outline.
  const ISO_SHAPE = [[-0.5, -0.27], [0.5, -0.27], [0.26, 0.27], [-0.26, 0.27]];
  const SHAPES = {
    tri: [[-0.5, -0.36], [0.5, -0.36], [0, 0.5]],
    trap: [[-0.5, -0.22], [0.5, -0.22], [0.25, 0.22], [-0.25, 0.22]],
    rhom: [[-0.5, -0.24], [0.14, -0.24], [0.5, 0.24], [-0.14, 0.24]],
    bases: [[-0.5, -0.27], [0.5, -0.27], [0.3, 0.27], [-0.18, 0.27]],
    legs: ISO_SHAPE, angles: ISO_SHAPE, diag: ISO_SHAPE, nobisect: [[-0.5, -0.27], [0.5, -0.27], [0.3, 0.27], [-0.18, 0.27]],
  };
  F.SHAPES = SHAPES;
  F.mini = (kind, cx, cy, w) => {
    const H = (p) => [cx + w * p[0], cy - w * p[1]];
    const V = SHAPES[kind].map(H);
    const sw = 1.8, out = [];
    const line = (pts, color, o = {}) => { const m = new PathMob(pts, Object.assign({ space: 'hud', stroke: color, width: sw, z: 32, join: 'round' }, o)); out.push(m); return m; };
    line(V, K.text, { closed: true, join: 'miter' });
    if (V.length < 4) return out;
    const [A, B, C, D] = V;
    const s = Math.max(5, w * 0.07);
    const dir = (p, q) => { const L = dist(p, q); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
    const arrow = (p, q, n, color) => {
      const u = dir(p, q), nn = [-u[1], u[0]], m = F.lerpPt(p, q, 0.5);
      for (let i = 0; i < n; i++) {
        const t = [m[0] + u[0] * (s * 0.5 + (i - (n - 1) / 2) * s * 0.8), m[1] + u[1] * (s * 0.5 + (i - (n - 1) / 2) * s * 0.8)];
        line([[t[0] - u[0] * s + nn[0] * s * 0.6, t[1] - u[1] * s + nn[1] * s * 0.6], t, [t[0] - u[0] * s - nn[0] * s * 0.6, t[1] - u[1] * s - nn[1] * s * 0.6]], color);
      }
    };
    const tick = (p, q, n, color, at = 0.5) => {
      const u = dir(p, q), nn = [-u[1], u[0]], m = F.lerpPt(p, q, at);
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * s * 0.7, c = [m[0] + u[0] * o, m[1] + u[1] * o];
        line([[c[0] - nn[0] * s * 0.8, c[1] - nn[1] * s * 0.8], [c[0] + nn[0] * s * 0.8, c[1] + nn[1] * s * 0.8]], color);
      }
    };
    // an arc at v between the directions to a and b (the short way), radius r px
    const arc = (v, a, b, r, color) => {
      const h1 = Math.atan2(a[1] - v[1], a[0] - v[0]), h2 = Math.atan2(b[1] - v[1], b[0] - v[0]);
      let d = h2 - h1;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      const pts = [];
      for (let i = 0; i <= 16; i++) { const h = h1 + d * i / 16; pts.push([v[0] + r * Math.cos(h), v[1] + r * Math.sin(h)]); }
      line(pts, color, { width: 1.6 });
    };
    if (kind === 'bases') { arrow(A, B, 1, K.gold); arrow(D, C, 1, K.gold); }
    if (kind === 'legs') { tick(A, D, 2, K.pink); tick(B, C, 2, K.pink); }
    if (kind === 'angles') {
      const r = s * 1.7;
      arc(A, B, D, r, K.teal); arc(B, A, C, r, K.teal);
      for (const k of [0.8, 1.15]) { arc(D, A, C, r * k, K.lav); arc(C, B, D, r * k, K.lav); }
    }
    if (kind === 'diag') { line([A, C], K.violet); line([B, D], K.text, { width: 1.5 }); tick(A, C, 1, K.violet, 0.3); tick(B, D, 1, K.text, 0.3); }
    if (kind === 'nobisect') {
      line([A, C], K.violet); line([B, D], K.text, { width: 1.5 });
      // the crossing, marked by a small white dot
      const den = (A[0] - C[0]) * (B[1] - D[1]) - (A[1] - C[1]) * (B[0] - D[0]);
      const t = ((A[0] - B[0]) * (B[1] - D[1]) - (A[1] - B[1]) * (B[0] - D[0])) / den;
      const X = [A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])];
      const ring = [];
      for (let i = 0; i <= 12; i++) { const h = i * Math.PI / 6; ring.push([X[0] + 2.6 * Math.cos(h), X[1] + 2.6 * Math.sin(h)]); }
      line(ring, K.text, { closed: true, width: 2, style: { fill: K.text, fillOpacity: 1 } });
    }
    return out;
  };
  F.showMini = (mobs) => LaggedStart([Create(mobs[0], { runTime: 0.6 }), AnimGroup(mobs.slice(1).map((m) => FadeIn(m, { runTime: 0.4 })))], { lagRatio: 0.7 });

  // ---------------------------------------------------------------- the teaser's mirror
  // the floor and the wall; a person (head, body, arms, legs) facing the wall; a mirror on the wall; the reflection, dashed
  F.mirror = (ctx) => {
    const w = ctx.narrow ? 1.8 : 2;
    const floor = Line([-7, 0], [7, 0], { stroke: K.muted, width: 1.5, z: 4 });
    const wall = Line([0, 0], [0, 6.2], { stroke: K.muted, width: 1.5, z: 4 });
    const mirror = Line([0, 1.9], [0, 5.6], { stroke: K.text, width: 5, z: 6 });
    const person = (x, o) => {
      const s = Object.assign({ stroke: K.text, width: w, z: 6 }, o);
      const head = new Arc([x, 5.0], 0.4, 0, 360, Object.assign({ n: 40 }, s));
      return [head, Line([x, 4.6], [x, 2.5], s), Line([x, 2.5], [x - 0.5, 0], s), Line([x, 2.5], [x + 0.5, 0], s),
        Line([x, 4.2], [x - 0.6, 3.0], s), Line([x, 4.2], [x + 0.6, 3.0], s)];
    };
    const you = person(-4);
    const ghost = person(4, { stroke: K.muted, width: 1.5, dash: '6 5' });
    return { floor, wall, mirror, you, ghost, mobs: [floor, wall, mirror, ...you, ...ghost] };
  };

  root.FIG = F;
})(window);
