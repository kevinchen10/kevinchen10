// Figures for "Pyramids": the colors, the worlds (3D coordinates, z up, x right, y away from the viewer at yaw 0) and the
// lesson's own numbers: the stand-in for the Great Pyramid and its box, the three pyramids on different bases, plane A with the
// pentagon R and the point P, the leaning pyramid whose altitude lands outside its base, the regular pentagonal pyramid, the
// prism JKL-PMN cut into three pyramids, the square pyramid that leans at a fixed height, the regular pyramid on a square of
// side 16 with altitude 15, the cube of edge 6 made of six pyramids, and the pyramids of the teaser. Pure numbers are also
// exported for Node (module.exports) so the tests can pin them.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', light: '#BBBBBB',
    pink: '#EE8FC6',   // volume: V, filled solids, the three pieces of the prism
    teal: '#5CD0B3',   // a base, its area B, R, every cross section
    gold: '#F0AC5F',   // the altitude and its length h (PO)
    peri: '#8C93F5',   // the lateral faces and the lateral area (called violet in words)
    guess: '#FFFF00', truth: '#58C4DD',
  };
  const RAD = Math.PI / 180;
  const round = (x, dp = 2) => Math.round(x * 10 ** dp) / 10 ** dp;
  // a regular n-gon of circumradius r in a horizontal plane (first corner at heading rot), as CH15.ngon draws it
  const ngon = (n, r, rot = 90, c = [0, 0, 0]) => [...Array(n).keys()].map((i) => {
    const a = (rot + 360 * i / n) * RAD;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]];
  });
  const ngonArea = (n, r) => (n / 2) * r * r * Math.sin(2 * Math.PI / n);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  // the volume of the pyramid with corners a, b, c, d (a triangular pyramid): a sixth of the box product
  const tetVol = (a, b, c, d) => {
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], w = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    return Math.abs(u[0] * (v[1] * w[2] - v[2] * w[1]) - u[1] * (v[0] * w[2] - v[2] * w[0]) + u[2] * (v[0] * w[1] - v[1] * w[0])) / 6;
  };
  const sq = (s, z = 0) => [[-s / 2, -s / 2, z], [s / 2, -s / 2, z], [s / 2, s / 2, z], [-s / 2, s / 2, z]];

  // ---------------------------------------------------------------- the Great Pyramid (a stand-in) and a box around it
  // a square base 6 on a side and a vertex 3.8 above its center: about the real proportions (some 756 feet on a side, 481 tall)
  const GREAT = { side: 6, h: 3.8, rock: 91000000 };
  GREAT.base = sq(GREAT.side);
  GREAT.apex = [0, 0, GREAT.h];
  GREAT.box = { corner: [-3, -3, 0], dims: [6, 6, GREAT.h] };
  GREAT.notes = ['over 4,000 years old', 'as tall as a 40-story building', 'covers over 13 acres', 'over 2 million stone blocks', '2 to 150 tons each'];

  // ---------------------------------------------------------------- pyramids on three kinds of base, all 2.6 high
  const SHAPES = {
    h: 2.6,
    list: [
      { n: 3, r: 1.4, rot: 90, c: [-4, 0, 0], word: 'triangle' },
      { n: 4, r: 1.556, rot: 45, c: [0, 0, 0], word: 'square' },
      { n: 5, r: 1.4, rot: 90, c: [4, 0, 0], word: 'pentagon' },
    ],
  };

  // ---------------------------------------------------------------- the recipe: plane A, the pentagon R, the point P
  // seen from yaw -5 and pitch 32, P leaning toward the viewer: the five lateral edges fan out on screen about 18 degrees apart
  // or more, none lines up with the altitude, and the edge to the back corner is long enough to carry its number; on a phone the
  // plane's patch hugs R, so the pyramid fills the stage's width
  const REC = { R: ngon(5, 1.8, 90), P: [0.4, -0.8, 3.2], view: { yaw: -5, pitch: 32 }, patch: { a: [-2.7, 2.7], b: [-2.4, 2.4] },
    patchN: { a: [-1.9, 1.9], b: [-1.8, 2.05] } };
  REC.foot = [REC.P[0], REC.P[1], 0];
  REC.h = REC.P[2];
  // a pyramid on a pentagon: 5 edges around the base and 5 up to P; 5 + 1 vertices; 5 + 1 faces
  const count = (n) => ({ edges: 2 * n, vertices: n + 1, faces: n + 1, lateral: n });
  // the edges in the order the lesson counts them: around the base, then up to P (vertex 5)
  const EDGES5 = [...[0, 1, 2, 3, 4].map((i) => [i, (i + 1) % 5]), ...[0, 1, 2, 3, 4].map((i) => [i, 5])];

  // ---------------------------------------------------------------- a pyramid that leans far: its altitude lands outside the base
  const OBL = { base: sq(3), P: [3, 0, 3], patch: { a: [-2.4, 4.4], b: [-2.4, 2.4] } };
  OBL.foot = [OBL.P[0], OBL.P[1], 0];

  // ---------------------------------------------------------------- a regular pentagonal pyramid, its altitude to the center O
  // turned so that at yaw -30 no corner, front or back, sits straight below or above O: no lateral edge hides the altitude PO
  const REG = { R: ngon(5, 1.8, 66), P: [0, 0, 3.4], O: [0, 0, 0] };
  REG.edges = REG.R.map((p) => dist(p, REG.P));                 // all five the same, about 3.85

  // ---------------------------------------------------------------- the prism JKL-PMN and its three pyramids
  // P stands straight above J, so JP is the altitude of pyramid P-JKL; sliding JKL up along JP gives the prism, K going to M and
  // L to N. The pieces, each named vertex first: P-JKL (the original), P-KLM and L-PMN.
  const DIS = { J: [0, 0, 0], K: [3.2, 0, 0], L: [1.2, 2.4, 0], P: [0, 0, 3] };
  DIS.M = [DIS.K[0], DIS.K[1], 3];
  DIS.N = [DIS.L[0], DIS.L[1], 3];
  DIS.h = 3;
  DIS.B = round(Math.abs((DIS.K[0] - DIS.J[0]) * (DIS.L[1] - DIS.J[1]) - (DIS.L[0] - DIS.J[0]) * (DIS.K[1] - DIS.J[1])) / 2, 4);   // 3.84
  DIS.prismV = round(DIS.B * DIS.h, 4);                                                                                           // 11.52
  DIS.pieces = [
    { id: 'PJKL', base: ['J', 'K', 'L'], apex: 'P', tex: 'P\\text{-}JKL', off: [-1.4, -0.8, 0], opacity: 0.15 },
    { id: 'PKLM', base: ['K', 'L', 'M'], apex: 'P', tex: 'P\\text{-}KLM', off: [0, 0, 0], opacity: 0.3 },
    { id: 'LPMN', base: ['P', 'M', 'N'], apex: 'L', tex: 'L\\text{-}PMN', off: [1.4, 0.8, 0.8], opacity: 0.45 },
  ];
  DIS.pieceVols = DIS.pieces.map((pc) => round(tetVol(...pc.base.map((k) => DIS[k]), DIS[pc.apex]), 4));   // 3.84 each

  // ---------------------------------------------------------------- the square pyramid that leans at a fixed height
  const LEAN = { side: 3, h: 4, cut: 2, disk: 2.5, need: 2, spots: { center: [0, 0], far: [2, 1] } };
  LEAN.base = sq(LEAN.side);
  LEAN.B = LEAN.side * LEAN.side;                     // 9
  LEAN.V = LEAN.B * LEAN.h / 3;                       // 12
  LEAN.cross = (LEAN.side * (1 - LEAN.cut / LEAN.h)) ** 2;   // 2.25: a square of side 1.5 at half height, wherever P is
  LEAN.patch = { x: [-2.8, 2.8], y: [-2.8, 2.8] };

  // ---------------------------------------------------------------- the regular pyramid on a square of side 16, altitude 15
  const EX = { side: 16, h: 15 };
  EX.base = sq(EX.side);                              // the front edge, from D to C, runs along y = -8
  EX.D = EX.base[0]; EX.C = EX.base[1];
  EX.P = [0, 0, EX.h]; EX.O = [0, 0, 0]; EX.E = [0, -EX.side / 2, 0];
  EX.B = EX.side ** 2;                                // 256
  EX.V = EX.B * EX.h / 3;                             // 1,280
  EX.boxV = EX.B * EX.h;                              // 3,840: the box with the same base and height
  EX.OE = EX.side / 2;                                // 8
  EX.PE = Math.hypot(EX.h, EX.OE);                    // 17
  EX.face = EX.side * EX.PE / 2;                      // 136
  EX.lateral = 4 * EX.face;                           // 544
  EX.viewPOE = { yaw: -70, pitch: 28 };               // opens the right triangle POE (in the plane x = 0); no lateral edge near PO

  // ---------------------------------------------------------------- your turn: a cube of edge 6 made of six pyramids
  const YT = { e: 6 };
  YT.c = [YT.e / 2, YT.e / 2, YT.e / 2];
  YT.cube = YT.e ** 3;                                // 216
  YT.B = YT.e ** 2;                                   // 36
  YT.h = YT.e / 2;                                    // 3: the vertices meet at the center, halfway up
  YT.V = YT.B * YT.h / 3;                             // 36
  YT.wrong = YT.B * YT.e / 3;                         // 72: the cube's edge taken as the height
  YT.share = YT.cube / 6;                             // 36
  YT.bottom = [[0, 0, 0], [YT.e, 0, 0], [YT.e, YT.e, 0], [0, YT.e, 0]];
  YT.top = YT.bottom.map((p) => [p[0], p[1], YT.e]);

  // ---------------------------------------------------------------- the teaser: more and more sides, then a cone
  const TEASE = { sides: [4, 8, 16, 48], r: 2, h: 2.8 };

  const FIG = { K, RAD, round, ngon, ngonArea, dist, tetVol, count, EDGES5, GREAT, SHAPES, REC, OBL, REG, DIS, LEAN, EX, YT, TEASE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = FIG; return; }
  root.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
