// The numbers of "Congruent Polygons": the 50-vertex tile and its tiling, the seven tiles of the hook (one a mirror
// image), △ABC and △FED, the hinge and the two-rays figures, △CAS and △HEW, and the kite of "your turn".
// Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.TILE).
(function (root) {
  const RAD = Math.PI / 180;
  const T = {};
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const cp = (p) => [clean(p[0]), clean(p[1])];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const rot = (p, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; };
  const angleAt = (v, p, q) => {
    const a = sub(p, v), b = sub(q, v);
    const c = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))));
    return Math.acos(c) / RAD;
  };
  T.dist = dist; T.angleAt = angleAt; T.rot = rot;

  // ---------------------------------------------------------------- the tile
  // A regular hexagon (circumradius 1.8, corners at 0°, 60°, ..., 300°). Edges 1, 2, 3 (counterclockwise from the corner at
  // 0°) become bent lines through 7, 7 and 8 extra points, each pushed off its edge at right angles by a fixed, irregular
  // amount; edges 4, 5, 6 are the same bent lines moved across the hexagon and run backward. 6 + 2 x 22 = 50 vertices.
  const R = 1.8, H = R * Math.sqrt(3) / 2;
  T.R = R;
  T.HEX = [0, 1, 2, 3, 4, 5].map((k) => cp([R * Math.cos(60 * k * RAD), R * Math.sin(60 * k * RAD)]));
  T.LA = cp([2.7, H]);        // the two moves that carry a tile onto its neighbors
  T.LB = cp([0, 2 * H]);
  T.OFFSETS = [
    [0.06, 0.2, 0.3, 0.22, 0.02, -0.16, -0.08],
    [-0.08, -0.22, -0.28, -0.1, 0.12, 0.24, 0.1],
    [0.05, -0.1, -0.24, -0.26, -0.08, 0.16, 0.25, 0.12],
  ];
  const bent = (p, q, offs) => {
    const e = sub(q, p), L = Math.hypot(...e), n = [-e[1] / L, e[0] / L], k = offs.length;
    return offs.map((o, i) => cp([p[0] + e[0] * (i + 1) / (k + 1) + n[0] * o, p[1] + e[1] * (i + 1) / (k + 1) + n[1] * o]));
  };
  const V = T.HEX;
  const e1 = bent(V[0], V[1], T.OFFSETS[0]), e2 = bent(V[1], V[2], T.OFFSETS[1]), e3 = bent(V[2], V[3], T.OFFSETS[2]);
  const e4 = e1.map((p) => cp(sub(p, T.LA))).reverse();               // V3 -> V4
  const e5 = e2.map((p) => cp(sub(p, T.LB))).reverse();               // V4 -> V5
  const e6 = e3.map((p) => cp(add(p, sub(T.LA, T.LB)))).reverse();    // V5 -> V0
  T.PTS = [V[0], ...e1, V[1], ...e2, V[2], ...e3, V[3], ...e4, V[4], ...e5, V[5], ...e6];
  T.CORNER = [0, 8, 16, 25, 33, 41];   // where the hexagon's corners sit in the list

  // the tile moved: turned over (left-right) first when `mirror`, then turned `deg` about its center, then moved to `c`
  T.place = (c, deg = 0, mirror = false, pts = T.PTS) => pts.map((p) => cp(add(rot([mirror ? -p[0] : p[0], p[1]], deg), c)));
  // the same with a squash: sx runs from 1 (face up) through 0 to -1 (turned over)
  T.placeS = (c, deg, sx, pts = T.PTS) => pts.map((p) => add(rot([sx * p[0], p[1]], deg), c));

  // the tiling: centers i·LA + j·LB whose tiles reach into the box [x0, y0, x1, y1], nearest the middle first
  T.lattice = (box) => {
    const [x0, y0, x1, y1] = box, out = [], m = 2.2;
    for (let i = -20; i <= 20; i++) for (let j = -30; j <= 30; j++) {
      const c = [i * T.LA[0] + j * T.LB[0], i * T.LA[1] + j * T.LB[1]];
      if (c[0] < x0 - m || c[0] > x1 + m || c[1] < y0 - m || c[1] > y1 + m) continue;
      out.push(cp(c));
    }
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    return out.sort((a, b) => Math.hypot(a[0] - mx, a[1] - my) - Math.hypot(b[0] - mx, b[1] - my));
  };

  // the seven tiles of the hook: a flower around the middle one; the one at the lower right is the mirror image
  T.FLOWER = [
    { c: [0, 0], deg: 0 }, { c: [0, 4.6], deg: 60 }, { c: [3.98, 2.3], deg: 200 }, { c: [3.98, -2.3], deg: 25, mirror: true },
    { c: [0, -4.6], deg: 140 }, { c: [-3.98, -2.3], deg: 300 }, { c: [-3.98, 2.3], deg: 95 },
  ];
  T.ODD = 3;
  T.flowerPts = (k) => { const f = T.FLOWER[k]; return T.place(f.c, f.deg, !!f.mirror); };

  // ---------------------------------------------------------------- polygon tests (for the unit tests)
  const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
  const segX = (a, b, c, d) => {
    const d1 = cross(sub(b, a), sub(c, a)), d2 = cross(sub(b, a), sub(d, a)), d3 = cross(sub(d, c), sub(a, c)), d4 = cross(sub(d, c), sub(b, c));
    return d1 * d2 < 0 && d3 * d4 < 0;
  };
  // no two sides that are not neighbors cross or touch
  T.simple = (pts) => {
    const n = pts.length;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (j === i + 1 || (i === 0 && j === n - 1)) continue;
      if (segX(pts[i], pts[(i + 1) % n], pts[j], pts[(j + 1) % n])) return false;
    }
    return true;
  };
  T.area = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) s += cross(pts[i], pts[(i + 1) % pts.length]); return s / 2; };
  T.inside = (pts, p) => {
    let c = false;
    for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      const a = pts[i], b = pts[j];
      if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  // the shape of a polygon as its run of (side length, turn at the next corner); equal runs, read from some corner, mean a
  // slide and a turn carry one polygon onto the other
  const signature = (pts) => pts.map((p, i) => {
    const q = pts[(i + 1) % pts.length], r = pts[(i + 2) % pts.length], u = sub(q, p), v = sub(r, q);
    return [dist(p, q), Math.atan2(cross(u, v), u[0] * v[0] + u[1] * v[1]) / RAD];
  });
  T.fitsBySlideAndTurn = (P, Q, eps = 1e-6) => {
    if (P.length !== Q.length) return false;
    const a = signature(P), b = signature(Q), n = a.length;
    for (let s = 0; s < n; s++) {
      let ok = true;
      for (let i = 0; i < n && ok; i++) { const x = a[i], y = b[(i + s) % n]; ok = Math.abs(x[0] - y[0]) < eps && Math.abs(x[1] - y[1]) < 1e-4; }
      if (ok) return true;
    }
    return false;
  };

  // ---------------------------------------------------------------- △ABC and △FED
  // △FED is △ABC reflected in the y-axis (A to F, B to E, C to D), then turned 15° counterclockwise about (4, 0)
  T.ABC = { A: [-6, -1.5], B: [-1.8, -1.5], C: [-5.2, 2.2] };
  const turnAbout = (p, c, deg) => cp(add(c, rot(sub(p, c), deg)));
  const mir = (p) => [-p[0], p[1]];
  T.FED = { F: turnAbout(mir(T.ABC.A), [4, 0], 15), E: turnAbout(mir(T.ABC.B), [4, 0], 15), D: turnAbout(mir(T.ABC.C), [4, 0], 15) };
  T.sides = (t) => { const k = Object.keys(t); return { [k[0] + k[1]]: dist(t[k[0]], t[k[1]]), [k[1] + k[2]]: dist(t[k[1]], t[k[2]]), [k[2] + k[0]]: dist(t[k[2]], t[k[0]]) }; };
  T.angles = (t) => { const k = Object.keys(t), out = {}; k.forEach((nm, i) => { out[nm] = angleAt(t[nm], t[k[(i + 2) % 3]], t[k[(i + 1) % 3]]); }); return out; };
  // a slide and a turn that put p0 on q0 and p1 on q1 (|p0p1| = |q0q1|); returns the map
  T.rigid = (p0, p1, q0, q1) => {
    const a = Math.atan2(q1[1] - q0[1], q1[0] - q0[0]) - Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    return (p) => cp(add(q0, rot(sub(p, p0), a / RAD)));
  };
  // the three tries of a tracing that only slides and turns: two corners land on their partners, the third misses
  T.tries = (abc = T.ABC, fed = T.FED) => {
    const { A, B, C } = abc, { F, E, D } = fed;
    const out = [];
    for (const [m, miss] of [[T.rigid(A, B, F, E), 'C'], [T.rigid(A, C, F, D), 'B'], [T.rigid(B, C, E, D), 'A']]) {
      const v = { A: m(A), B: m(B), C: m(C) };
      out.push({ verts: v, miss, target: { A: F, B: E, C: D }[miss] });
    }
    return out;
  };

  // on a phone the two triangles stack: △ABC above, △FED below
  const shiftT = (t, d) => { const o = {}; for (const k in t) o[k] = cp(add(t[k], d)); return o; };
  T.shiftT = shiftT;
  T.pairNarrow = () => ({ abc: shiftT(T.ABC, [4.3, 3.1]), fed: shiftT(T.FED, [-4.4, -2.95]) });

  // ---------------------------------------------------------------- the hinge: sides 3 and 4 hinged at A
  T.HINGE = { A: [-2, -1.5], gold: 3, pink: 4, start: 50, range: [15, 150], lock: 60 };
  T.hingeEnd = (deg) => cp(add(T.HINGE.A, [T.HINGE.pink * Math.cos(deg * RAD), T.HINGE.pink * Math.sin(deg * RAD)]));
  T.third = (deg) => Math.sqrt(9 + 16 - 24 * Math.cos(deg * RAD)); // the law of cosines, for the tests and the readout
  // a release counts as a new try when it is at least 10° from the start and from every earlier try
  T.newTry = (deg, earlier, start) => [start, ...earlier].every((d) => Math.abs(d - deg) >= 10);

  // ---------------------------------------------------------------- the two rays: side AB, a ray from A at 40°, a ray from B
  T.ASA = { A: [-2.5, -1.5], B: [2.5, -1.5], degA: 40, start: 120, range: [95, 175], lock: 120 };
  T.asaC = (deg) => {
    const p = T.ASA.A, q = T.ASA.B, u = [Math.cos(T.ASA.degA * RAD), Math.sin(T.ASA.degA * RAD)], v = [Math.cos(deg * RAD), Math.sin(deg * RAD)];
    const den = cross(u, v); if (Math.abs(den) < 1e-12) return null;
    const t = cross(sub(q, p), v) / den;
    return cp(add(p, [u[0] * t, u[1] * t]));
  };

  // ---------------------------------------------------------------- △CAS and △HEW (its half-turn about (0, 0.2))
  T.CAS = { C: [-5, 1.8], A: [-2.5, -1.5], S: [-6.5, -1.5] };
  const half = (p) => cp([-p[0], 0.4 - p[1]]);
  T.HEW = { H: half(T.CAS.C), E: half(T.CAS.A), W: half(T.CAS.S) };

  // ---------------------------------------------------------------- your turn: the kite PIEN, PN shared
  T.KITE = { P: [0, 2.5], I: [-2.5, 0], E: [2.5, 0], N: [0, -2] };

  if (typeof module !== 'undefined' && module.exports) module.exports = T;
  else root.TILE = T;
})(typeof window !== 'undefined' ? window : globalThis);
