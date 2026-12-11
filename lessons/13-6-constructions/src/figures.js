// "Constructions": colors, the world coordinates every beat shares, and the pure geometry the beats and the tests use.
// World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const F = {};
  F.K = {
    white: '#FFFFFF', muted: '#888888', guess: '#FFFF00', truth: '#58C4DD',
    gold: '#F0AC5F',     // the given leg a (the right triangle) and the given side x (the second puzzle)
    pink: '#EE8FC6',     // the given hypotenuse c and the given side y; in Napoleon's figure the centers and the medians that find them
    violet: '#8C93F5',   // the given altitude z
    teal: '#5CD0B3',     // Napoleon's triangle and its side readouts
    lav: '#C08CE8',      // a perpendicular bisector drawn as a construction step
  };
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.heading = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
  F.centroid = (A, B, C) => [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
  F.reflectX = (p, x0) => [2 * x0 - p[0], p[1]];
  // the angle at v between the directions to p and q, in degrees
  F.angle = (v, p, q) => {
    const a = [p[0] - v[0], p[1] - v[1]], b = [q[0] - v[0], q[1] - v[1]];
    return Math.acos(Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))))) * 180 / Math.PI;
  };
  // the third corner of the equilateral triangle on pq: left of p → q when side is 1, right when −1
  F.apex = (p, q, side = 1) => {
    const m = F.mid(p, q), d = [q[0] - p[0], q[1] - p[1]], h = Math.sqrt(3) / 2 * side;
    return [m[0] - d[1] * h, m[1] + d[0] * h];
  };
  // where the circle about c of radius r meets the horizontal line y = y0 (left crossing first)
  F.onLevel = (c, r, y0) => { const dy = y0 - c[1], dx = Math.sqrt(Math.max(0, r * r - dy * dy)); return [[c[0] - dx, y0], [c[0] + dx, y0]]; };
  // Napoleon's figure for a counterclockwise △ABC: the outward apexes on AB, BC, CA, the centers of those equilateral
  // triangles, and the three sides of the triangle joining the centers (center on AB to BC, BC to CA, CA to AB)
  F.napoleon = (A, B, C) => {
    const apex = { AB: F.apex(A, B, -1), BC: F.apex(B, C, -1), CA: F.apex(C, A, -1) };
    const cen = { AB: F.centroid(A, B, apex.AB), BC: F.centroid(B, C, apex.BC), CA: F.centroid(C, A, apex.CA) };
    const sides = [F.dist(cen.AB, cen.BC), F.dist(cen.BC, cen.CA), F.dist(cen.CA, cen.AB)];
    return { apex, cen, sides };
  };

  // ------------------------------------------------------------ the world
  // Euclid's first construction: the equilateral triangle on AB
  const EUC = { A: [-1.5, 0], B: [1.5, 0], R: 3, BOX: [-5, -3.6, 5, 3.6] };
  EUC.C = F.apex(EUC.A, EUC.B, 1);                       // (0, 2.598)

  // the right triangle from leg a = 3 and hypotenuse c = 5
  const RT = { a: 3, c: 5, ELL: -2.5, BOX: [-7, -3.4, 4.7, 2.4], NBOX: [-6.9, -3.3, 4.7, 2.4] };
  RT.GA = [[1.4, 2.0], [4.4, 2.0]];                      // the given segment a, gold
  RT.GC = [[-0.6, 1.3], [4.4, 1.3]];                     // the given segment c, pink
  RT.C = [-2, RT.ELL];
  RT.R1 = 1.2; RT.R2 = 2;                                // the arcs of the perpendicular at C
  RT.U1 = [RT.C[0] - RT.R1, RT.ELL]; RT.U2 = [RT.C[0] + RT.R1, RT.ELL];
  RT.X = [RT.C[0], RT.ELL + Math.sqrt(RT.R2 * RT.R2 - RT.R1 * RT.R1)];   // (−2, −0.9): where the two arcs above ℓ cross
  RT.B = [RT.C[0], RT.ELL + RT.a];                       // (−2, 0.5)
  [RT.A2, RT.A] = F.onLevel(RT.B, RT.c, RT.ELL);         // A′ (−6, −2.5) and A (2, −2.5)
  RT.CA = F.dist(RT.C, RT.A);                            // 4
  // the rough sketch: the finished triangle, drawn big in the empty space, then small in the top left corner
  RT.SK_BIG = { at: [-1.4, -1.6], s: 0.62 };             // where C goes, and the scale
  RT.SK_SMALL = { at: [-6.3, 0.15], s: 0.42 };

  // the second puzzle: sides x = 3 and y = 3.6, altitude z = 2.4 to the third side
  const TWO = { x: 3, y: 3.6, z: 2.4, ELL: -2, BOX: [-4.4, -3.0, 4.4, 3.0] };
  TWO.GX = [[-3.9, 2.6], [-0.9, 2.6]];
  TWO.GZ = [[1.5, 2.6], [3.9, 2.6]];
  TWO.GY = [[-3.9, 1.9], [-0.3, 1.9]];
  TWO.F = [0, TWO.ELL];
  TWO.V = [0, TWO.ELL + TWO.z];                          // (0, 0.4)
  TWO.XS = F.onLevel(TWO.V, TWO.x, TWO.ELL);             // (±1.8, −2)
  TWO.YS = F.onLevel(TWO.V, TWO.y, TWO.ELL);             // (±2.683, −2)
  TWO.ACUTE = [TWO.V, TWO.XS[0], TWO.YS[1]];             // crossings on opposite sides of F
  TWO.OBTUSE = [TWO.V, TWO.XS[1], TWO.YS[1]];            // both on the same side: obtuse at (1.8, −2)
  TWO.SK_BIG = { at: [0, -1.4], s: 0.8 };                // where the foot goes, and the scale
  TWO.SK_SMALL = { at: [2.7, 0.45], s: 0.36 };
  // the two shapes side by side (stacked on a phone): offsets of the two panels
  TWO.PANELS = { wide: [[-3.6, 0], [3.6, 0]], narrow: [[0, 1.9], [0, -3.0]] };
  TWO.PBOX = { wide: [-6.8, -3.1, 6.8, 1.1], narrow: [-3.3, -6.3, 3.3, 3.0] };

  // the second method (the your turn): BA = c, its midpoint M, the circle on BA, C at distance a from B
  const YT = { a: 3, c: 5, B: [-2.5, -1], A: [2.5, -1], BOX: [-4.2, -3.8, 4.2, 3.3] };
  YT.GA = [[0.6, 3.0], [3.6, 3.0]];
  YT.GC = [[-1.4, 2.4], [3.6, 2.4]];
  YT.M = F.mid(YT.B, YT.A);                              // (0, −1)
  YT.R = F.dist(YT.M, YT.A);                             // 2.5
  YT.C = [-0.7, 1.4];                                    // on the circle, 3 from B, 4 from A

  // Napoleon's figure
  // a clearly scalene start (angles about 36°, 62°, 82°), so a triangle similar to it can't pass for equilateral
  const NAP = { A: [-2.4, -1.4], B: [2.6, -1.4], C: [1.2, 1.2], BOX: [-5.2, -6.4, 5.6, 3.8] };
  Object.assign(NAP, F.napoleon(NAP.A, NAP.B, NAP.C));   // apexes (0.1, −5.73), (4.152, 1.112), (−2.852, 3.018); sides 4.051
  NAP.C_BOX = [-3.2, -0.4, 3.6, 3.2];                    // where the dragged corner C may go
  NAP.SPOTS = [[-0.8, 2.2], [0.4, 2.0], [-1.6, 1.0]];    // the walkthrough's three spots: sides 4.61, 4.47, 4.01
  NAP.GAP = 1.0;                                         // a new spot is at least this far from the start and the others

  // the figures gathered around Euclid's at the end: centers of the small copies and their scale
  const END = {
    wide: { euc: [0, 0], s: 0.62, at: { rt: [-7.6, 2.3], two: [-7.6, -2.6], yt: [7.6, 2.3], nap: [7.6, -2.6] }, BOX: [-10.6, -4.8, 10.6, 4.4] },
    narrow: { euc: [0, 4.2], s: 0.5, at: { rt: [-2.6, 0.2], two: [2.6, 0.2], yt: [-2.6, -4.0], nap: [2.6, -4.0] }, BOX: [-4.8, -6.6, 4.8, 6.4] },
  };
  // the teaser: a regular hexagon
  const HEX = { R: 2.2, BOX: [-3.6, -3.2, 3.6, 3.0] };
  HEX.PTS = Array.from({ length: 6 }, (_, i) => [HEX.R * Math.cos((i * 60) * Math.PI / 180), HEX.R * Math.sin((i * 60) * Math.PI / 180) + 0.2]);
  F.W = { EUC, RT, TWO, YT, NAP, END, HEX };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
