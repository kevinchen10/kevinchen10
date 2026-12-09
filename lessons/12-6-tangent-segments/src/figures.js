// "Tangent Segments": colors, the world coordinates every beat shares, and the pure maths of tangents from a point:
// where the two tangents from an outside point touch a circle, the eclipse's shadow lines (tangent to two circles), the
// two compass constructions, and the your turn's triangle cut off by a third tangent.
// World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  F.K = {
    text: '#FFFFFF', muted: '#888888',
    teal: '#5CD0B3',     // tangent lines and tangent segments (EA, EC, EB, ED; PA, PB; EN; AD, AE, BC in the your turn)
    gold: '#F0AC5F',     // radii to the points of contact (OA, OB; OP in the tangent at a point; YE = 1)
    lav: '#C08CE8',      // the angle in focus (∡Y), later the triangle whose perimeter is asked (never on screen together)
  };
  const polar = F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  const dist = F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.norm = (d) => ((d % 360) + 360) % 360;
  F.degOf = (p, c = [0, 0]) => F.norm(Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD);
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // the angle at v between the rays to p and to q, in [0, 180]
  F.angleAt = (v, p, q) => {
    const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]);
    const d = Math.abs(a - b) / RAD;
    return d > 180 ? 360 - d : d;
  };
  // the two points where tangents from P (outside the circle c, r) touch it: [A, B], A counterclockwise from the
  // direction c -> P, B clockwise; null when P is not outside
  F.tangentPoints = (c, r, P) => {
    const d = dist(c, P);
    if (d <= r + 1e-12) return null;
    const h = F.degOf(P, c), th = Math.acos(r / d) / RAD;
    return [polar(c, r, h + th), polar(c, r, h - th)];
  };
  // where the line through p and q meets the line through r and s (null when parallel)
  F.meet = (p, q, r, s) => {
    const d1 = [q[0] - p[0], q[1] - p[1]], d2 = [s[0] - r[0], s[1] - r[1]], den = d1[0] * d2[1] - d1[1] * d2[0];
    if (Math.abs(den) < 1e-12) return null;
    const t = ((r[0] - p[0]) * d2[1] - (r[1] - p[1]) * d2[0]) / den;
    return [p[0] + t * d1[0], p[1] + t * d1[1]];
  };
  // where the line through p at `heading` first crosses the circle (c, r) going forward: the nearer crossing, or null
  F.hitForward = (c, r, p, heading) => {
    const u = [Math.cos(heading * RAD), Math.sin(heading * RAD)], d = [p[0] - c[0], p[1] - c[1]];
    const b = d[0] * u[0] + d[1] * u[1], cc = d[0] * d[0] + d[1] * d[1] - r * r, disc = b * b - cc;
    if (disc < 0) return null;
    const ts = [-b - Math.sqrt(disc), -b + Math.sqrt(disc)].filter((t) => t > 1e-9);
    return ts.length ? [p[0] + ts[0] * u[0], p[1] + ts[0] * u[1]] : null;
  };
  const arcPts = F.arcPts = (c, r, from, to, step = 2) => {
    const n = Math.max(2, Math.ceil(Math.abs(to - from) / step));
    return Array.from({ length: n + 1 }, (_, i) => polar(c, r, from + (to - from) * i / n));
  };

  // ------------------------------------------------------------ the world
  F.W = {
    // the eclipse, not to scale: the sun S, the moon M (it slides down from MOON0), a stretch of the earth's surface
    ECL: { BOX: [-7.6, -3.6, 5, 3.6], SUN: [-5.2, 0], SR: 2, MOON: [0.8, 0], MOON0: [0.8, 2.4], MR: 0.55, EARTH: [10.076, 0], ER: 7,
      ARC: [150, 210], STARS: [[-1.6, 3.0], [1.9, 2.7], [-3.1, -3.1], [-0.6, -2.6], [4.2, 3.1], [-7.2, -2.3], [2.6, -3.2], [-2.4, 2.2]] },
    // one circle O and an outside point P (P is dragged outside the disk, within DRAG)
    ONE: { BOX: [-2.8, -3.4, 5.4, 3.4], R: 2, P: [4.4, 0], MARGIN: 0.6, DRAG: [-2.6, -3, 5.2, 3], GAP: 1.5 },
    // the tangent at a point of the circle: P at 40°; the compass marks two points 0.8 from P along line OP, then swings
    // arcs of radius 1.2 from them
    C9: { BOX: [-2.8, -3, 4.2, 3.4], R: 2, DEG: 40, MARK: 0.8, SWING: 1.2 },
    // the tangents from an outside point: arcs of radius 3 from O and from P bisect OP
    // P is dragged within DRAG and kept MIN..MAX from O, so the helper circle (center OP/2, radius |OP|/2) stays in BOX
    C10: { BOX: [-2.8, -3.4, 5.4, 3.4], R: 2, P: [4.4, 0], SWING: 3, DRAG: [-2.2, -2.4, 4.4, 2.4], MIN: 2.6, MAX: 4.4 },
    // the two meanings: 1 unit = 2.4 world units; circle Y of radius 1 unit; N rides the tangent at E in steps of 0.01 unit
    TWO: { BOX: [-3, -3, 3.8, 3.2], U: 2.4, N0: [2.4, 1.68], LO: [2.4, 0.24], HI: [2.4, 2.88], STEP: 1 / 110 },
    // your turn: 1 unit = 0.401 world units; the circle (center not marked) and the point A; F, where BC touches, at 160°
    YT: { BOX: [-3.6, -2.2, 2.4, 2.2], A: [-3, 0], C: [0.5, 0], R: 1.4, FDEG: 160, AD: 8 },
    // the teaser: the earth, two cities and two straight tunnels that cross inside it (X1 to X2 crosses LA to NY)
    TEASE: { BOX: [-5, -4.2, 5, 4.6], R: 3.4, LA: 150, NY: 30, X1: 115, X2: 260 },
  };

  // ------------------------------------------------------------ the eclipse
  // The outer shadow lines touch the sun and the moon on the same side and meet at E beyond the moon (on the earth's
  // surface); the inner ones cross between the sun and the moon and reach the earth around E, bounding the partial
  // eclipse. Returns { E, A, C (sun), B, D (moon), I (where the inner lines cross), inner: [[sunPt, earthPt] x 2], band: [deg, deg] }.
  F.eclipse = () => {
    const W = F.W.ECL;
    const E = [(W.MOON[0] * W.SR - W.SUN[0] * W.MR) / (W.SR - W.MR), 0];
    const [A, C] = F.tangentPoints(W.SUN, W.SR, E), [B, D] = F.tangentPoints(W.MOON, W.MR, E);
    const I = [(W.MOON[0] * W.SR + W.SUN[0] * W.MR) / (W.SR + W.MR), 0];
    const inner = [1, -1].map((s) => {
      // the inner line through I touching the moon above (s = 1) meets the sun below
      const th = Math.asin(W.MR / dist(I, W.MOON)) / RAD * s;
      const sunPt = F.tangentPoints(W.SUN, W.SR, I)[s === 1 ? 1 : 0];
      const earth = F.hitForward(W.EARTH, W.ER, I, th);
      return [sunPt, earth];
    });
    const band = inner.map((l) => F.norm(F.degOf(l[1], W.EARTH))).sort((a, b) => a - b);
    return { E, A, C, B, D, I, inner, band };
  };

  // ------------------------------------------------------------ the tangent at a point of the circle
  F.c9 = () => {
    const W = F.W.C9, P = polar([0, 0], W.R, W.DEG), u = [Math.cos(W.DEG * RAD), Math.sin(W.DEG * RAD)], n = [-u[1], u[0]];
    const Q1 = [P[0] - W.MARK * u[0], P[1] - W.MARK * u[1]], Q2 = [P[0] + W.MARK * u[0], P[1] + W.MARK * u[1]];
    const h = Math.sqrt(W.SWING * W.SWING - W.MARK * W.MARK);
    return { P, Q1, Q2, X1: [P[0] + h * n[0], P[1] + h * n[1]], X2: [P[0] - h * n[0], P[1] - h * n[1]], heading: W.DEG + 90 };
  };

  // ------------------------------------------------------------ the tangents from an outside point
  // for P: the crossings X1, X2 of the compass arcs about O and P (radius `swing`), the midpoint M, the helper circle's
  // radius, and the points of contact A, B (where the helper circle meets circle O)
  F.c10 = (P, R = F.W.C10.R, swing = F.W.C10.SWING) => {
    const M = F.mid([0, 0], P), d = dist([0, 0], P), h = Math.sqrt(Math.max(0, swing * swing - d * d / 4));
    const u = [P[0] / d, P[1] / d], n = [-u[1], u[0]];
    const [A, B] = F.tangentPoints([0, 0], R, P);
    return { M, r: d / 2, X1: [M[0] + h * n[0], M[1] + h * n[1]], X2: [M[0] - h * n[0], M[1] - h * n[1]], A, B };
  };
  // where the dragged P may go: inside DRAG, then MIN..MAX from O (pushed out or pulled in along its direction from O)
  F.c10Clamp = (p) => {
    const W = F.W.C10, cl = (v, a, b) => Math.min(b, Math.max(a, v));
    const inBox = (q) => [cl(q[0], W.DRAG[0], W.DRAG[2]), cl(q[1], W.DRAG[1], W.DRAG[3])];
    let q = inBox(p);
    const d = Math.hypot(q[0], q[1]), u = d < 1e-12 ? [1, 0] : [q[0] / d, q[1] / d];
    if (d < W.MIN) {
      q = inBox([u[0] * W.MIN, u[1] * W.MIN]);
      // stopped short by an edge of DRAG: slide along that edge out to MIN
      if (Math.hypot(q[0], q[1]) < W.MIN - 1e-9) {
        const sg = (v) => (v < 0 ? -1 : 1);
        if (q[0] <= W.DRAG[0] + 1e-9 || q[0] >= W.DRAG[2] - 1e-9) q[1] = sg(q[1]) * Math.sqrt(W.MIN * W.MIN - q[0] * q[0]);
        else q[0] = sg(q[0]) * Math.sqrt(W.MIN * W.MIN - q[1] * q[1]);
      }
    } else if (d > W.MAX) q = [u[0] * W.MAX, u[1] * W.MAX];
    return q;
  };

  // ------------------------------------------------------------ the two meanings
  // for N on the tangent at E: EN in units and the angle at Y in degrees
  F.two = (N) => {
    const U = F.W.TWO.U;
    return { en: N[1] / U, deg: Math.atan2(N[1], U) / RAD };
  };

  // ------------------------------------------------------------ your turn
  // D (upper) and E (lower) where the tangents from A touch; F at fdeg (default FDEG); the tangent at F meets AD at B and AE
  // at C; the perimeter of △ABC in the lesson's units (16 for every F on the near arc)
  F.yt = (fdeg = F.W.YT.FDEG) => {
    const W = F.W.YT;
    const [E, D] = F.tangentPoints(W.C, W.R, W.A);      // D above the line through A and the center, E below
    const Fp = polar(W.C, W.R, fdeg), t = [Math.cos((fdeg + 90) * RAD), Math.sin((fdeg + 90) * RAD)];
    const F2 = [Fp[0] + t[0], Fp[1] + t[1]];
    const B = F.meet(W.A, D, Fp, F2), C = F.meet(W.A, E, Fp, F2), unit = dist(W.A, D) / W.AD;
    return { A: W.A, D, E, F: Fp, B, C, unit, per: (dist(W.A, B) + dist(B, C) + dist(C, W.A)) / unit };
  };

  root.FIG = F;
  if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
