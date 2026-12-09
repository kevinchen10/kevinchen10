// The numbers of "The S.S.S. Congruence Theorem": the kite of triangle cells, the straw triangle and square, the three
// loose straws, the proof figure (△ABC, the built point P and △DEF), △LEG and △ION with equal angles, the three ways to
// prove triangles congruent, and the four-sided figure HORD of the "your turn".
// Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.FIG).
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const angleAt = (v, p, q) => {
    const a = sub(p, v), b = sub(q, v);
    const c = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))));
    return Math.acos(c) / RAD;
  };
  const heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  const rotAbout = (p, c, deg) => {
    const co = Math.cos(deg * RAD), si = Math.sin(deg * RAD), d = sub(p, c);
    return [clean(c[0] + d[0] * co - d[1] * si), clean(c[1] + d[0] * si + d[1] * co)];
  };
  const centroid = (o) => { const v = Object.values(o); return [v.reduce((s, p) => s + p[0], 0) / v.length, v.reduce((s, p) => s + p[1], 0) / v.length]; };
  F.dist = dist; F.angleAt = angleAt; F.lerp = lerp; F.heading = heading; F.rotAbout = rotAbout; F.centroid = centroid;
  F.shift = (o, d) => { const r = {}; for (const k in o) r[k] = [clean(o[k][0] + d[0]), clean(o[k][1] + d[1])]; return r; };
  F.scaleAll = (o, k, c = [0, 0]) => { const r = {}; for (const k2 in o) r[k2] = [clean(c[0] + (o[k2][0] - c[0]) * k), clean(c[1] + (o[k2][1] - c[1]) * k)]; return r; };
  // the bisector heading of the angle at v between the rays to p and q (degrees, counterclockwise from +x)
  F.bisector = (v, p, q) => {
    const u1 = sub(p, v), u2 = sub(q, v), l1 = Math.hypot(...u1), l2 = Math.hypot(...u2);
    return heading([0, 0], [u1[0] / l1 + u2[0] / l2, u1[1] / l1 + u2[1] / l2]);
  };
  // where the segments pq and rs cross (null when parallel)
  F.cross = (p, q, r, s) => {
    const d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]);
    if (Math.abs(d) < 1e-12) return null;
    const t = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d;
    return [clean(p[0] + t * (q[0] - p[0])), clean(p[1] + t * (q[1] - p[1]))];
  };

  // ---------------------------------------------------------------- the kite: a big triangle cut into rows of small triangle cells,
  // each cell braced from its corners to its middle (a tetrahedron seen from above), as in the teaser of the lesson before
  F.kite = (n = 5, side = 6.5, base = [-3.25, -2.6]) => {
    const h = side * Math.sqrt(3) / 2, u = [side / n, 0], v = [side / (2 * n), h / n];
    const at = (i, j) => [clean(base[0] + i * u[0] + j * v[0]), clean(base[1] + j * v[1])];
    const cells = [];
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n - j; i++) {
        const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1);
        cells.push({ tri: [a, b, c], c: [clean((a[0] + b[0] + c[0]) / 3), clean((a[1] + b[1] + c[1]) / 3)], row: j });
      }
    }
    const mid = [clean(base[0] + side / 2), base[1]];
    return { cells, top: at(0, n), left: at(0, 0), right: at(n, 0), center: [mid[0], clean(base[1] + h / 3)], string: [mid, [clean(mid[0] + 2.6), clean(mid[1] - 1.8)]] };
  };
  F.KITE = F.kite();

  // ---------------------------------------------------------------- the straws: a triangle of side 3 and a square of side 3.5,
  // threaded on string, the two bottom corners of each pinned down
  F.T = [[-6.5, -1.5], [-3.5, -1.5], [-5, clean(-1.5 + 1.5 * Math.sqrt(3))]];
  F.Q = [[1, -1.5], [4.5, -1.5], [4.5, 2], [1, 2]];
  // the square's lean after a push (the interior angle at its pinned bottom left corner), and the range a drag may reach
  F.SQ_LEAN = 120;
  F.SQ_RANGE = [75, 160];
  // where a pushed square's corners are when the angle at its bottom left corner is t degrees (a rhombus of side 3.5)
  F.squareAt = (t) => {
    const [q1, q2] = F.Q, s = 3.5, p4 = [clean(q1[0] + s * Math.cos(t * RAD)), clean(q1[1] + s * Math.sin(t * RAD))];
    return [q1, q2, [clean(p4[0] + s), p4[1]], p4];
  };
  // on a phone the square sits under the triangle instead of beside it: moved by Q_DROP
  F.Q_DROP = [-7.75, -5.5];
  F.strawsAt = (narrow) => {
    const d = narrow ? F.Q_DROP : [0, 0], mv = (p) => [clean(p[0] + d[0]), clean(p[1] + d[1])];
    return { Q: F.Q.map(mv), at: (t) => F.squareAt(t).map(mv) };
  };
  // the three loose straws (the triangle's sides) fly apart to these places and come back; the second time they come back
  // turned over (left and right swapped), and still make the same triangle
  F.TC = centroid({ a: F.T[0], b: F.T[1], c: F.T[2] });
  F.SCATTER = [
    [{ c: [-7.3, -1.2], deg: 35 }, { c: [-2.6, 0.2], deg: -25 }, { c: [-4.6, 2.4], deg: 100 }],
    [{ c: [-2.9, -1.4], deg: -40 }, { c: [-7.1, 1.6], deg: 20 }, { c: [-5.6, 2.6], deg: 160 }],
  ];
  // the triangle turned over (mirrored in the upright line through its top): side i lands where side TURNED[i] was, ends swapped
  F.TURNED = [[1, 0], [0, 2], [2, 1]].map(([a, b]) => [F.T[a], F.T[b]]);
  // a crowd of other triangles round the straw triangle (the "?" of the confession)
  F.CROWD = [
    [[-10, 1.2], [-8.2, 0.9], [-9.4, 2.6]],
    [[-10.2, -2.6], [-7.8, -2.4], [-7.4, -1.1]],
    [[-1.6, 1.0], [0.6, 1.3], [-1.2, 2.5]],
    [[-1.8, -2.9], [0.4, -2.9], [0.2, -1.0]],
    [[-6.3, -4.2], [-3.2, -4.0], [-5.6, -3.3]],
    [[-8.6, -0.5], [-7.4, -0.8], [-8.1, 0.4]],
  ];

  // ---------------------------------------------------------------- the proof: △ABC; P is B reflected in AC, so BP crosses AC
  // between A and C; △DEF is △ABC turned 20° about its center and moved 8 to the right (on a phone, 9 down and 1.5 left, clear of P)
  F.ABC = { A: [-3, 0], B: [-1.2, 3], C: [2, 0] };
  F.P = [-1.2, -3];
  F.APC = { A: F.ABC.A, P: F.P, C: F.ABC.C };
  F.BP_X = F.cross(F.ABC.B, F.P, F.ABC.A, F.ABC.C);
  const turned = (() => { const c = centroid(F.ABC), r = {}; for (const k in F.ABC) r[k] = rotAbout(F.ABC[k], c, 20); return r; })();
  const name = (o) => ({ D: o.A, E: o.B, F: o.C });
  F.DEF_WIDE = name(F.shift(turned, [8, 0]));
  F.DEF_NARROW = name(F.shift(turned, [-1.5, -9]));
  // where the faint copy of △DEF drifts while the class thinks (a shift of △DEF): on a phone up into the empty band between
  // △ABC and △DEF; on a wider stage down and left, under the gap between them, clear of △DEF, C and D
  F.THIRD_DRIFT = { narrow: [1.8, 4.6], wide: [-4.5, -4.1] };
  // the ray from A below AC at the angle of ∠D, drawn a little past P
  F.RAY_END = lerp(F.ABC.A, F.P, 1.2);
  // the live proof figure: B dragged within B_RANGE (x0, y0, x1, y1), which keeps B above AC and its foot strictly between
  // A and C, so BP always crosses AC between A and C and the proof's two isosceles triangles stay as drawn; P is B
  // reflected in AC (the x-axis), where the copy of △DEF built on AC puts it
  F.B_RANGE = [-2.2, 1.6, 1.2, 3.8];
  F.proofAt = (b) => {
    const r = F.B_RANGE, B = [Math.max(r[0], Math.min(r[2], b[0])), Math.max(r[1], Math.min(r[3], b[1]))];
    return { A: F.ABC.A, B, C: F.ABC.C, P: [B[0], clean(-B[1])] };
  };

  // ---------------------------------------------------------------- three equal angles: △LEG (40°, 60°, 80°, longest side LE = 3)
  // and △ION, the same angles, 1.6 times as large
  F.LEG_ANGLES = { L: 40, E: 60, G: 80 };
  F.LEG = (() => {
    const LE = 3, LG = LE * Math.sin(60 * RAD) / Math.sin(80 * RAD);
    return { L: [-6.4, -1.3], E: [-3.4, -1.3], G: [clean(-6.4 + LG * Math.cos(40 * RAD)), clean(-1.3 + LG * Math.sin(40 * RAD))] };
  })();
  F.ION_SCALE = 1.6;
  F.ION = (() => {
    const s = F.scaleAll(F.LEG, F.ION_SCALE, F.LEG.L), d = [-1.4 - s.L[0], 0];
    const m = F.shift(s, d);
    return { I: m.L, O: m.E, N: m.G };
  })();
  // △LEG moved so that L lands on I and LE lies along IO (a tracing laid on △ION)
  F.LEG_ON_ION = F.shift(F.LEG, sub(F.ION.I, F.LEG.L));
  // on a phone △ION sits under △LEG, centered under it: { ION, LEG_ON_ION } for either stage
  F.ION_DROP = [-5.9, -5.2];
  F.aaaAt = (narrow) => {
    if (!narrow) return { ION: F.ION, LEG_ON_ION: F.LEG_ON_ION };
    return { ION: F.shift(F.ION, F.ION_DROP), LEG_ON_ION: F.shift(F.LEG_ON_ION, F.ION_DROP) };
  };

  // ---------------------------------------------------------------- the three ways (and the one that is not): a small triangle and its copy
  F.SMALL = { X: [0, 0], Y: [2.2, 0], Z: [0.6, 1.4] };
  F.WAYS = ['sas', 'asa', 'sss', 'aaa'];
  // where each pair sits: two rows of two on a wide stage, one column of four on a narrow one
  F.waysAt = (narrow) => F.WAYS.map((id, k) => (narrow ? [0, clean(-k * 3.6)] : [clean((k % 2) * 6.6), clean(-Math.floor(k / 2) * 3.6)]));
  F.wayPair = (id, at) => {
    const a = F.shift(F.SMALL, at);
    const b = id === 'aaa' ? F.shift(F.scaleAll(F.SMALL, 1.5), [at[0] + 2.7, at[1]]) : F.shift(F.SMALL, [at[0] + 3, at[1]]);
    return [a, b];
  };

  // ---------------------------------------------------------------- your turn: HO = HD, OR = DR; E where HR crosses OD
  F.HORD = { H: [0, 3], O: [-2.5, 0.5], D: [2.5, 0.5], R: [0, -2.5] };
  F.E = F.cross(F.HORD.H, F.HORD.R, F.HORD.O, F.HORD.D);

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
