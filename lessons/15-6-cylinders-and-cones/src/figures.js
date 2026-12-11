// Figures for "Cylinders and Cones": the colors, the worlds (3D coordinates, z up, x right, y away from the viewer at yaw 0) and
// the lesson's own numbers: the stand-in for the painting (a tower with a cone roof, a street running to the horizon), plane A with
// the circular region R and the point P, the cylinder swept along a line, the cylinder and cone with prisms and pyramids of more and
// more sides inside, the upright and the leaning cylinder that share their cross sections, the cone whose radius and height are
// doubled, the cylinder whose lateral surface is cut and flattened, and the hourglass of two cones in a cylinder. Pure numbers and
// the flattening's geometry are also exported for Node (module.exports) so the tests can pin them.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', light: '#BBBBBB', dim: '#555555',
    pink: '#EE8FC6',   // volume: V, filled solids, the hourglass
    teal: '#5CD0B3',   // a base, its area B, R, every cross section
    gold: '#F0AC5F',   // the altitude and its length h
    peri: '#8C93F5',   // the lateral surface and the lateral area (called violet in words)
    lav: '#C08CE8',    // a radius and r
    guess: '#FFFF00', truth: '#58C4DD',
  };
  const RAD = Math.PI / 180;
  const round = (x, dp = 2) => Math.round(x * 10 ** dp) / 10 ** dp;
  // the area of a regular n-gon whose corners lie on a circle of radius r
  const ngonArea = (n, r) => (n / 2) * r * r * Math.sin(2 * Math.PI / n);
  const shift = (pts, d) => pts.map((p) => [p[0] + d[0], p[1] + d[1]]);

  // ---------------------------------------------------------------- the stand-in for the painting (2D line art, world units)
  // the tower (two sides and a gray arc at its round foot), its roof, the horizon and the street; the street's triangle is the roof's
  // shape at twice the size. On a phone the tower moves up and right and the street (with the horizon) down and left, one above the other.
  const PAINT = {
    wide: {
      box: [-7, -4, 8, 4.5],
      tower: [[-5.2, -3], [-5.2, 1], [-3.6, 1], [-3.6, -3]],
      foot: { c: [-4.4, -3], rx: 0.8, ry: 0.22 },
      roof: [[-5.6, 1], [-3.2, 1], [-4.4, 3.6]],
      horizon: [[-1, 2.2], [7.5, 2.2]],
      street: [[1, -3], [5.8, -3], [3.4, 2.2]],
      strip: [[1, -3], [5.8, -3], [5.8, 4.5], [1, 4.5]],
    },
  };
  const T_N = [4.4, 4.5], S_N = [-3.4, -2];
  PAINT.narrow = {
    box: [-4.5, -8, 4.5, 8],
    tower: shift(PAINT.wide.tower, T_N),
    foot: { c: [PAINT.wide.foot.c[0] + T_N[0], PAINT.wide.foot.c[1] + T_N[1]], rx: 0.8, ry: 0.22 },
    roof: shift(PAINT.wide.roof, T_N),
    horizon: shift(PAINT.wide.horizon, S_N),
    street: shift(PAINT.wide.street, S_N),
    strip: [[-2.4, -5], [2.4, -5], [2.4, 7], [-2.4, 7]],
  };
  // the roof as a solid: a right cone on the roof's base line, as tall as the roof
  PAINT.roofCone = { r: 1.2, h: 2.6 };
  const base = (tri) => tri[1][0] - tri[0][0], height = (tri) => tri[2][1] - tri[0][1];
  PAINT.scale = base(PAINT.wide.street) / base(PAINT.wide.roof);                // 2: the street is the roof at twice the size
  PAINT.sameShape = Math.abs(height(PAINT.wide.street) / base(PAINT.wide.street) - height(PAINT.wide.roof) / base(PAINT.wide.roof)) < 1e-9;

  // ---------------------------------------------------------------- the cone: plane A, the circular region R about O, the point P
  // Pob: the leaning vertex, far enough past the rim (1.4) that its drop to the plane stands apart from the cone's outline, still over the patch
  const CONE = { r: 2, P: [0, 0, 4], Pob: [3.4, 0, 4], O: [0, 0, 0], patch: { a: [-3.5, 3.5], b: [-3, 3] } };
  CONE.h = CONE.P[2];

  // ---------------------------------------------------------------- the cylinder: R slid along a line l up to plane B
  // l crosses both planes beside R (2.9 from O, more than the radius 2), parallel to the axis, so the slide sweeps a right cylinder
  const CYL = { r: 2, h: 4.5, ellA: [3.1, -2.1, 0], lean: [2, 0, 4.5] };
  CYL.ellB = [CYL.ellA[0], CYL.ellA[1], CYL.h];
  CYL.ellMiss = Math.hypot(CYL.ellA[0], CYL.ellA[1]) - CYL.r;                     // > 0: l misses R

  // ---------------------------------------------------------------- more and more sides: the prisms in a cylinder, the pyramids in a cone
  const SIDES = { r: 2, h: 5, values: [4, 6, 8, 12, 24, 48], start: 6 };
  SIDES.B = (n) => ngonArea(n, SIDES.r);
  SIDES.circle = Math.PI * SIDES.r ** 2;                                        // 12.57
  SIDES.prism = (n) => SIDES.B(n) * SIDES.h;                                    // Bh: 40 ... 62.65
  SIDES.cyl = SIDES.circle * SIDES.h;                                           // 62.83
  SIDES.pyr = (n) => SIDES.B(n) * SIDES.h / 3;                                  // 1/3 Bh: 13.33 ... 20.88
  SIDES.cone = SIDES.cyl / 3;                                                   // 20.94
  SIDES.auto = [6, 8, 12, 24, 48];                                              // the cone's pyramids, stepped by the lesson

  // ---------------------------------------------------------------- the upright cylinder and the leaning stack of disks
  const PAIR = { r: 3, h: 7, upright: [-4.5, 0, 0], lean: [3, 0, 0], shear: [3, 0, 0], disks: 28, cut: 3.5, patch: { x: [-8.5, 10.5], y: [-4.2, 4.2] } };
  PAIR.V = PAIR.r ** 2 * PAIR.h;                                                // 63: V = 63 pi
  PAIR.wrongCone = PAIR.V / 3;                                                  // 21: a cone's third
  PAIR.section = Math.PI * PAIR.r ** 2;                                         // every cross section, either solid
  PAIR.sweep = [1.2, 5.8, PAIR.cut];

  // ---------------------------------------------------------------- doubling a cone's radius and height
  const DBL = { r0: 1.5, h0: 3, r: [1, 3.2], h: [2, 6.5], snapR: [1.5, 3], snapH: [3, 6], tol: 0.08 };
  DBL.V = (r, h) => r * r * h / 3;                                              // in units of pi
  DBL.V0 = DBL.V(DBL.r0, DBL.h0);                                               // 2.25
  DBL.times = (r, h) => DBL.V(r, h) / DBL.V0;
  DBL.cases = { h: DBL.times(DBL.r0, 2 * DBL.h0), r: DBL.times(2 * DBL.r0, DBL.h0), both: DBL.times(2 * DBL.r0, 2 * DBL.h0) };   // 2, 4, 8
  // track parameters (0..1 along each track) of the snaps, and the snap tolerance in those units
  DBL.tR = (r) => (r - DBL.r[0]) / (DBL.r[1] - DBL.r[0]);
  DBL.tH = (h) => (h - DBL.h[0]) / (DBL.h[1] - DBL.h[0]);

  // ---------------------------------------------------------------- the cylinder cut and flattened
  // The cut runs down the front (s = +/- pi r from the back line). At stage t the sheet bends with curvature (1 - t) / r about the
  // line at the back, which stays put: t = 0 is the cylinder, t = 1 the flat rectangle, 2 pi r wide and h tall, in the plane y = r.
  const UNR = { r: 1.5, h: 4, gap: 0.4 };
  UNR.width = 2 * Math.PI * UNR.r;                                              // 9.42
  UNR.lateral = UNR.width * UNR.h;                                              // 37.70 = 2 pi r h
  UNR.total = UNR.lateral + 2 * Math.PI * UNR.r ** 2;
  UNR.pt = (s, z, t) => {
    const r = UNR.r, k = (1 - t) / r;
    if (k < 1e-9) return [s, r, z];
    const rho = 1 / k, f = s * k;
    return [rho * Math.sin(f), r - rho + rho * Math.cos(f), z];
  };
  // where the two lids end up: in the plane of the flat sheet, the top one touching its top edge on the left, the bottom one its bottom
  // edge on the right (so the long side's label and the short side's label have room)
  UNR.lidX = UNR.width / 2 - UNR.r - UNR.gap;
  UNR.lidTop = [-UNR.lidX, UNR.r, UNR.h + UNR.r];
  UNR.lidBot = [UNR.lidX, UNR.r, -UNR.r];
  // is the point of the bottom edge at s0 hidden by the sheet, looking along w (unit, toward the viewer)? A ray from the point toward the
  // viewer climbs w_z per unit; it is hidden when its shadow on the floor crosses the sheet's floor curve at a height between 0 and h
  UNR.hidden = (s0, t, w, N = 120) => {
    const wz = w[2], d = [w[0], w[1]];
    if (wz <= 1e-9 || Math.hypot(d[0], d[1]) < 1e-9) return false;
    const P = UNR.pt(s0, 0, t), L = Math.PI * UNR.r;
    for (let i = 0; i < N; i++) {
      const sa = -L + 2 * L * i / N, sb = -L + 2 * L * (i + 1) / N;
      if (Math.abs(sa - s0) < 1e-6 || Math.abs(sb - s0) < 1e-6 || (s0 > sa && s0 < sb)) continue;
      const A = UNR.pt(sa, 0, t), B = UNR.pt(sb, 0, t);
      const e = [B[0] - A[0], B[1] - A[1]], den = d[0] * e[1] - d[1] * e[0];
      if (Math.abs(den) < 1e-12) continue;
      const q = [A[0] - P[0], A[1] - P[1]];
      const mu = (q[0] * e[1] - q[1] * e[0]) / den, nu = (q[0] * d[1] - q[1] * d[0]) / den;
      if (nu < 0 || nu > 1 || mu <= 1e-6) continue;
      const z = mu * wz;
      if (z > 1e-6 && z < UNR.h) return true;
    }
    return false;
  };

  // ---------------------------------------------------------------- your turn: the hourglass, two cones in a right cylinder
  const YT = { r: 2, h: 6 };
  YT.cyl = YT.r ** 2 * YT.h;                                                    // 24 (pi)
  YT.coneH = YT.h / 2;                                                          // 3: the vertices meet at the center
  YT.cone = YT.r ** 2 * YT.coneH / 3;                                           // 4 (pi)
  YT.space = YT.cyl - 2 * YT.cone;                                              // 16 (pi)
  YT.wrongCone = YT.r ** 2 * YT.h / 3;                                          // 8: a cone as tall as the cylinder
  YT.wrong = YT.cyl - 2 * YT.wrongCone;                                         // 8 (pi)
  YT.oneCone = YT.cyl - YT.cone;                                                // 20 (pi): only one cone taken away

  // ---------------------------------------------------------------- the teaser: a ball 3 feet across
  const BALL = { r: 1.5 };

  const FIG = { K, RAD, round, ngonArea, PAINT, CONE, CYL, SIDES, PAIR, DBL, UNR, YT, BALL };
  if (typeof module !== 'undefined' && module.exports) { module.exports = FIG; return; }
  root.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
