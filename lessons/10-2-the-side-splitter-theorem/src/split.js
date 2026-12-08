// The numbers and coordinates of "The Side-Splitter Theorem" (window.SPLIT; also require('./split.js') in Node).
// World units, y up. Every figure is one triangle cut by a line parallel to its base; each is described by its top corner,
// its two base corners and the fraction t of each side the cut leaves above it.
//   the dam (1 unit = 20 m): D top, A on the ground to the right, M on the ground to the left; X on DA and Y on DM, a third
//     of the way down, so DX 80 m, XA 160 m, DY 100 m, YM 200 m
//   the midsegment triangle SWF: F top, S and W the base; T and I the midpoints of FS and FW
//   the general triangle ABC with D on AB and E on AC at t = 0.4; F and G the feet of the altitudes from E and D; H and I
//     the feet of the perpendiculars from B and C to line DE
//   the two triangles of the area idea: one apex, bases 2 and 3 on one line
//   the your-turn triangle WNE (1 unit = 4): I on WN and D on WE with ID parallel to NE; WI 12, IN 16, WD 18, DE 24
(function (root) {
  const S = {};
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // the triangle's area from its three corners
  const area = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (r[0] - p[0]) * (q[1] - p[1])) / 2;
  // the foot of the perpendicular from p to line ab, and its distance
  const foot = (p, a, b) => {
    const d = [b[0] - a[0], b[1] - a[1]], L2 = d[0] * d[0] + d[1] * d[1];
    const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / L2, f = [a[0] + d[0] * t, a[1] + d[1] * t];
    return { p: f, t, d: dist(p, f) };
  };
  S.lerp = lerp; S.dist = dist; S.area = area; S.foot = foot;
  // the cut at fraction t: c1 on top->b1, c2 on top->b2 (so c1c2 is parallel to b1b2)
  S.cut = (top, b1, b2, t) => ({ c1: lerp(top, b1, t), c2: lerp(top, b2, t) });

  // ---------------------------------------------------------------- the dam
  S.DAM = { D: [0, 10.5], A: [5.809, 0], M: [-10.712, 0], water: 7, unit: 20, box: [-12.6, -1, 7, 11.5] };
  S.DAM.X = lerp(S.DAM.D, S.DAM.A, 1 / 3);   // (1.936, 7)
  S.DAM.Y = lerp(S.DAM.D, S.DAM.M, 1 / 3);   // (−3.571, 7)
  S.DAM.len = { DX: 80, XA: 160, DY: 100 };
  // the oblique back face of the dam in the opening view, and the box that holds it
  S.DAM.depth = [2.6, 1.7];
  S.DAM.prismBox = [-11.5, -1, 9.2, 12.8];
  // the Side-Splitter Theorem: DX/XA = DY/YM, so YM = XA · DY / DX
  S.solve = (top1, bottom1, top2) => (bottom1 * top2) / top1;
  S.YM = S.solve(80, 160, 100);                  // 200
  S.WRONG_YM = { flip: (80 * 160) / 100, diff: 160 + (100 - 80) }; // 128 and 180

  // ---------------------------------------------------------------- the valley (opening scene)
  S.VALLEY = {
    box: [-7, -4.3, 7, 3.7],
    ridgeL: [[-7, 1.4], [-5, 2.6], [-3.2, 3.1], [-1.7, 2.3], [-1.15, 1.55]],
    ridgeR: [[1.15, 1.55], [1.7, 2.4], [3.4, 3.2], [5.4, 2.5], [7, 1.6]],
    dam: [[-1.15, 1.55], [1.15, 1.55], [0.8, 0.85], [-0.8, 0.85]],
    crack: [[-0.05, 1.55], [0.12, 1.32], [-0.06, 1.12], [0.1, 0.85]],
    floorL: [[-0.8, 0.85], [-2.5, -0.5], [-5, -2.5], [-7, -3.4]],
    floorR: [[0.8, 0.85], [2.6, -0.6], [5, -2.4], [7, -3.2]],
    river: [[0, 0.85], [0.35, 0.2], [-0.2, -0.6], [0.4, -1.5], [-0.3, -2.4], [0.15, -3.2], [0, -4.1]],
    houses: [[-3.7, -3.3], [-2.6, -2.9], [-1.4, -3.4], [1.3, -3.4], [2.5, -2.9], [3.6, -3.3]],
    town: [2.45, -4], // under the right-hand houses, clear of the flood's path
  };

  // ---------------------------------------------------------------- the midsegment triangle
  S.SWF = { S: [-3, 0], W: [3, 0], F: [-0.6, 4.4], box: [-3.6, -0.6, 3.6, 5] };
  Object.assign(S.SWF, (({ c1, c2 }) => ({ T: c1, I: c2 }))(S.cut(S.SWF.F, S.SWF.S, S.SWF.W, 0.5)));

  // ---------------------------------------------------------------- the general triangle
  const ABC = (S.ABC = { A: [-0.8, 4.4], B: [-4, -1.6], C: [4.2, -1.6], t: 0.4, box: [-4.6, -2.2, 4.8, 5], exploreBox: [-4.6, -2.2, 4.8, 5.4], bridgeBox: [-5.5, -2.2, 5.7, 5] }); // bridgeBox leaves room for the 3.6 labels outside BH and CI
  ABC.tRange = [0.1, 0.9];
  ABC.aBounds = [-3, 3, 3, 5];    // x0, y0, x1, y1 for the dot at A
  // every point of the proof figure for a top corner A and a cut fraction t
  S.parts = (A, t, B = ABC.B, C = ABC.C) => {
    const { c1: D, c2: E } = S.cut(A, B, C, t);
    const F = foot(E, A, B), G = foot(D, A, C), H = foot(B, D, E), I = foot(C, D, E);
    return {
      A, B, C, D, E, F: F.p, G: G.p, H: H.p, I: I.p, EF: F.d, DG: G.d, BH: H.d, CI: I.d,
      AD: dist(A, D), DB: dist(D, B), AE: dist(A, E), EC: dist(E, C), AB: dist(A, B), AC: dist(A, C), DE: dist(D, E),
      ADE: area(A, D, E), DEB: area(D, E, B), DEC: area(D, E, C),
    };
  };
  Object.assign(ABC, S.parts(ABC.A, ABC.t));

  // ---------------------------------------------------------------- the two triangles of the area idea
  S.IDEA = { apex: [0.5, 3], b0: [-2, 0], b1: [0, 0], b2: [3, 0], foot: [0.5, 0], bases: [2, 3], box: [-2.6, -0.7, 3.6, 3.5] };

  // ---------------------------------------------------------------- the your-turn triangle
  const WNE = (S.WNE = { N: [0, 0], E: [5.25, 0], W: [-3.208, 6.222], unit: 4, box: [-3.8, -0.6, 5.8, 6.8] });
  Object.assign(WNE, (({ c1, c2 }) => ({ I: c1, D: c2 }))(S.cut(WNE.W, WNE.N, WNE.E, 12 / 28)));
  WNE.len = { WI: 12, WD: 18, DE: 24 };
  WNE.IN = S.solve(18, 24, 12);                        // WI/IN = WD/DE: 12/IN = 18/24, IN = 16
  WNE.WRONG = { flip: (12 * 18) / 24, diff: 12 + (24 - 18) }; // 9 and 18

  root.SPLIT = S;
  if (typeof module !== 'undefined' && module.exports) module.exports = S;
})(typeof window !== 'undefined' ? window : globalThis);
