// Figures for "Spheres": the colors, the worlds (3D coordinates, z up, x right, y away from the viewer at yaw 0) and the lesson's
// own numbers: the ball of string 3 feet across (a stand-in for a photograph), a sphere of radius 2 marked out point by point and
// sliced at a height d, the ring whose area matches the slice, the sphere and the cylinder with two cones carved out side by side on
// one floor, the sphere cut into tiny cells with "pyramids" to its center, the sphere of radius 5, and the cone as tall as the sphere.
// Pure numbers and helpers are also exported for Node (module.exports) so the tests can pin them.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', light: '#BBBBBB', dim: '#555555',
    pink: '#EE8FC6',   // volume: V, the carved solid, the cones, the tiny pyramids
    teal: '#5CD0B3',   // every cross section, its radius x, the ring
    gold: '#F0AC5F',   // the distance d from the center to a slice
    peri: '#8C93F5',   // the surface, its area alpha, the tiny cells B1, B2, ... (called violet in words)
    lav: '#C08CE8',    // the radius r
    guess: '#FFFF00', truth: '#58C4DD',
  };
  const RAD = Math.PI / 180;
  const round = (x, dp = 2) => Math.round(x * 10 ** dp) / 10 ** dp;
  // a point of the sphere of radius r about c at longitude lon and latitude lat (degrees)
  const onSphere = (lon, lat, r = 1, c = [0, 0, 0]) => [c[0] + r * Math.cos(lat * RAD) * Math.cos(lon * RAD), c[1] + r * Math.cos(lat * RAD) * Math.sin(lon * RAD), c[2] + r * Math.sin(lat * RAD)];
  // n points spread evenly over a sphere (a Fibonacci spiral), from the top down
  const fib = (n, r = 1, c = [0, 0, 0]) => {
    const g = Math.PI * (3 - Math.sqrt(5)), out = [];
    for (let i = 0; i < n; i++) {
      const z = 1 - 2 * (i + 0.5) / n, s = Math.sqrt(1 - z * z), a = g * i;
      out.push([c[0] + r * s * Math.cos(a), c[1] + r * s * Math.sin(a), c[2] + r * z]);
    }
    return out;
  };
  const sliceR = (r, d) => Math.sqrt(Math.max(0, r * r - d * d));           // x = sqrt(r^2 - d^2)
  const ringArea = (r, d) => Math.PI * (r * r - d * d);                    // pi r^2 - pi d^2

  // ---------------------------------------------------------------- the ball of string: 3 feet across, 0.03 pound per cubic inch
  const BALL = { r: 1.5, across: 3, lbPerIn3: 0.03, in3PerFt3: 12 ** 3 };
  BALL.V = 4 / 3 * Math.PI * BALL.r ** 3;                                   // 4.5 pi = 14.14 cubic feet
  BALL.Vpi = 4 / 3 * BALL.r ** 3;                                           // 4.5
  BALL.in3 = BALL.V * BALL.in3PerFt3;                                       // 24,429 cubic inches
  BALL.lb = BALL.in3 * BALL.lbPerIn3;                                       // 733 pounds
  BALL.choices = { l70: 70, l730: 730, l7300: 7300 };

  // ---------------------------------------------------------------- the sphere of radius 2, its points, one slice at height d
  // u: the direction in the floor that the default view (yaw -30) shows straight to the right, so a triangle in the plane of u and
  // the z axis is seen in its true shape (its right angle looks right)
  const SPH = { r: 2, d: 1.2, n: 60, u: [Math.cos(30 * RAD), Math.sin(30 * RAD), 0], patch: { x: [-2.7, 2.7], y: [-2.7, 2.7] } };
  SPH.x = sliceR(SPH.r, SPH.d);                                             // 1.6
  SPH.area = ringArea(SPH.r, SPH.d);                                        // 8.04
  SPH.pts = fib(SPH.n, SPH.r);
  SPH.rim = [SPH.u[0] * SPH.x, SPH.u[1] * SPH.x, SPH.d];                     // where the slice's radius x meets the sphere
  // the radius drawn when the sphere is named: up and to the right, in the plane seen face on
  SPH.r0 = [SPH.r * Math.cos(35 * RAD) * SPH.u[0], SPH.r * Math.cos(35 * RAD) * SPH.u[1], SPH.r * Math.sin(35 * RAD)];

  // ---------------------------------------------------------------- the twin: the sphere and the carved cylinder on one floor
  const TWIN = { r: 2, h: 4, sc: [-3, 0, 2], cc: [3, 0, 0], c0: 3, lo: 0.1, hi: 3.9, patch: { x: [-5.8, 5.8], y: [-2.8, 2.8] } };
  TWIN.spots = { low: 0.6, mid: 2, high: 3.4 };
  TWIN.d = (c) => Math.abs(c - TWIN.h / 2);                                 // the plane's distance from the two centers
  TWIN.sphereArea = (c) => ringArea(TWIN.r, TWIN.d(c));                     // the sphere's slice: pi (r^2 - d^2)
  TWIN.hole = (c) => TWIN.d(c);                                             // each carved cone is as wide as it is tall: radius d at distance d
  TWIN.carvedArea = (c) => Math.PI * TWIN.r ** 2 - Math.PI * TWIN.hole(c) ** 2;
  TWIN.cHole = 3.2;                                                         // d = 1.2 for the beat that explains the hole
  // volumes in units of r^3 pi: the cylinder 2, each cone 1/3, the carved solid 4/3
  TWIN.cyl = 2; TWIN.cone = 1 / 3; TWIN.carved = TWIN.cyl - 2 * TWIN.cone;

  // ---------------------------------------------------------------- the tiny cells and their "pyramids"
  const TINY = { r: 2, lons: [...Array(12).keys()].map((i) => i * 30), lats: [-60, -30, 0, 30, 60] };
  // a cell: [lon0, lon1] x [lat0, lat1]; its corners (counterclockwise seen from outside) and its curved border
  TINY.corners = (cell, r = TINY.r) => [onSphere(cell[0], cell[2], r), onSphere(cell[1], cell[2], r), onSphere(cell[1], cell[3], r), onSphere(cell[0], cell[3], r)];
  TINY.border = (cell, r = TINY.r, n = 10) => {
    const [a0, a1, b0, b1] = cell, out = [];
    for (let i = 0; i < n; i++) out.push(onSphere(a0 + (a1 - a0) * i / n, b0, r));
    for (let i = 0; i < n; i++) out.push(onSphere(a1, b0 + (b1 - b0) * i / n, r));
    for (let i = 0; i < n; i++) out.push(onSphere(a1 - (a1 - a0) * i / n, b1, r));
    for (let i = 0; i < n; i++) out.push(onSphere(a0, b1 - (b1 - b0) * i / n, r));
    return out;
  };
  TINY.center = (cell, r = TINY.r) => onSphere((cell[0] + cell[1]) / 2, (cell[2] + cell[3]) / 2, r);
  TINY.main = [0, 30, 0, 30];
  TINY.more = [[-30, 0, 0, 30], [0, 30, 30, 60], [-30, 0, 30, 60], [0, 30, -30, 0], [-30, 0, -30, 0], [-60, -30, 0, 30], [-60, -30, 30, 60], [-60, -30, -30, 0]];
  // every cell of the mesh (12 x 6): the bands between the parallels, and the polar caps' cells, triangles meeting at a pole
  TINY.bands = [-90, ...TINY.lats, 90];
  TINY.all = [];
  for (const a of TINY.lons) for (let j = 0; j + 1 < TINY.bands.length; j++) TINY.all.push([a, a + 30, TINY.bands[j], TINY.bands[j + 1]]);
  // the four corners of a cell lie in one plane (the cell is symmetric about its middle meridian, its top and bottom chords are parallel)
  TINY.flat = (cell) => {
    const P = TINY.corners(cell), sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const u = sub(P[1], P[0]), v = sub(P[3], P[0]), w = sub(P[2], P[0]);
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
    return Math.abs(n[0] * w[0] + n[1] * w[1] + n[2] * w[2]);
  };
  TINY.sagitta = (deg, r = TINY.r) => r * (1 - Math.cos(deg * RAD / 2));   // how far a 30-degree arc bulges past its chord

  // ---------------------------------------------------------------- the sphere of radius 5
  const R5 = { r: 5 };
  R5.area = 4 * R5.r ** 2;                                                  // 100 (pi)
  R5.vol = 4 / 3 * R5.r ** 3;                                               // 500/3 (pi)
  R5.wrong = { a20: 4 * R5.r, a500: R5.vol };                               // 4 pi 5 (no square); the volume

  // ---------------------------------------------------------------- your turn: a cone with the sphere's radius and height
  const YT = { r: 1.5, sx: -2.2, cx: 2.2, patch: { x: [-4.4, 4.4], y: [-2.2, 2.2] } };
  YT.h = 2 * YT.r;                                                          // 3: as tall as the sphere
  // in units of pi r^3
  YT.cone = 1 / 3 * 2;                                                      // 1/3 pi r^2 (2r) = 2/3 pi r^3
  YT.sphere = 4 / 3;
  YT.cyl = 2;                                                               // pi r^2 (2r)
  YT.ratio = YT.cone / YT.sphere;                                           // 1/2
  YT.ratios = [YT.cyl, YT.sphere, YT.cone].map((v) => v / YT.cone);          // 3 : 2 : 1

  // ---------------------------------------------------------------- the teaser: two block figures, one 12 times as tall as the other
  const GUL = { k: 12, H: 6 };
  // a block figure of height H standing on y = 0 at x: legs, body, arms and head as rectangles [x0, y0, x1, y1]
  GUL.blocks = (x, H) => {
    const u = H / 6;
    return [[x - 0.55 * u, 0, x - 0.08 * u, 2.6 * u], [x + 0.08 * u, 0, x + 0.55 * u, 2.6 * u], [x - 0.7 * u, 2.6 * u, x + 0.7 * u, 4.8 * u],
      [x - 1.05 * u, 2.7 * u, x - 0.75 * u, 4.7 * u], [x + 0.75 * u, 2.7 * u, x + 1.05 * u, 4.7 * u], [x - 0.45 * u, 4.9 * u, x + 0.45 * u, 6 * u]];
  };

  const FIG = { K, RAD, round, onSphere, fib, sliceR, ringArea, BALL, SPH, TWIN, TINY, R5, YT, GUL };
  if (typeof module !== 'undefined' && module.exports) { module.exports = FIG; return; }
  root.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
