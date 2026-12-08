// The numbers of "The Isosceles Triangle Theorem": the looking glass and the triangles held up to it, the proof figure
// △DEF with its reversed copy △FED (and E dragged up and down, or the base angles turned together), equilateral △GHI,
// equilateral △PLM with U on LM, △PEA with R on PA (the friend's claim), and the kite of triangle cells of the teaser.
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
  F.dist = dist; F.angleAt = angleAt; F.lerp = lerp;
  F.collinear = (p, q, r) => Math.abs((q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])) < 1e-9;
  // a point (or every point of an object) reflected in the vertical line x = x0
  F.mirrorX = (p, x0 = 0) => [clean(2 * x0 - p[0]), p[1]];
  F.mirrorAll = (o, x0 = 0) => { const r = {}; for (const k in o) r[k] = F.mirrorX(o[k], x0); return r; };
  F.shift = (o, d) => { const r = {}; for (const k in o) r[k] = [clean(o[k][0] + d[0]), clean(o[k][1] + d[1])]; return r; };

  // ---------------------------------------------------------------- the looking glass: a tall frame standing on x = 0
  F.MIRROR = { x: 0, y0: -2.2, y1: 3.3, w: 0.35, foot: 0.9, footDrop: 0.4 };
  // a scalene triangle in front of it, and an isosceles one (D, E, F) whose image reads F, E, D from left to right
  F.SCALENE = { A: [-6, -1.5], B: [-2.5, -1.5], C: [-5.4, 1.6] };
  F.ISO = { D: [-5.8, -1.5], E: [-3.8, 2.5], F: [-1.8, -1.5] };
  // how far a copy slides straight across to land on the image (D onto the image of F)
  F.ISO_SLIDE = clean(F.mirrorX(F.ISO.F)[0] - F.ISO.D[0]);
  // the order in which a triangle's letters are met from left to right (ties: lower first)
  F.leftToRight = (o) => Object.keys(o).sort((a, b) => o[a][0] - o[b][0] || o[a][1] - o[b][1]).join('');

  // ---------------------------------------------------------------- the proof: △DEF, and its copy △FED seven units to the right
  F.PROOF = { D: [-2, -1.5], E: [0, 2.5], F: [2, -1.5] };
  F.SHIFT = 7;
  // the copy is the mirror image of △DEF in x = 3.5, so its letters run F, E, D from left to right
  F.FED = (() => { const m = F.mirrorAll(F.PROOF, F.SHIFT / 2); return { F: m.F, E: m.E, D: m.D }; })();

  // ---------------------------------------------------------------- every isosceles △DEF: E slides up and down the middle
  // D and F stay put, so ED = EF wherever E is; E's height runs over E_RANGE (base angles from about 41° to 71°)
  F.E_RANGE = [0.2, 4.2];
  F.isoAt = (ey) => ({ D: F.PROOF.D.slice(), E: [0, clean(ey)], F: F.PROOF.F.slice() });
  F.isoMeasures = (ey) => {
    const { D, E, F: Fv } = F.isoAt(ey);
    return { ED: dist(E, D), EF: dist(E, Fv), D: angleAt(D, E, Fv), F: angleAt(Fv, D, E) };
  };
  // the converse: turn the base angles at D and F together to `deg`; E is where their sides meet
  F.convE = (deg) => [0, clean(F.PROOF.D[1] + (F.PROOF.F[0] - F.PROOF.D[0]) / 2 * Math.tan(deg * RAD))];
  F.CONV_SWEEP = [40, 70];

  // ---------------------------------------------------------------- equilateral △GHI (side 4, as in the first lesson on triangles)
  F.GHI = { G: [-2, -1.5], H: [2, -1.5], I: [0, clean(-1.5 + 2 * Math.sqrt(3))] };

  // ---------------------------------------------------------------- equilateral △PLM, U on LM (where the drawing puts it, and how far it slides)
  F.PLM = { P: [0, clean(1.5 * Math.sqrt(3))], L: [-1.5, 0], M: [1.5, 0], U: [0, 0] };
  F.U_RANGE = [-1.2, 1.2];
  // the facts that hold wherever U sits, and those that hold only for some places of U
  F.plmFacts = (ux) => {
    const { P, L, M } = F.PLM, U = [ux, 0];
    return { LU: dist(L, U), UM: dist(U, M), PUL: angleAt(U, P, L), PUM: angleAt(U, P, M), PL: dist(P, L), LM: dist(L, M), PM: dist(P, M), LPM: angleAt(P, L, M), M: angleAt(M, P, L) };
  };

  // ---------------------------------------------------------------- your turn: △PEA with PE = EA, R on PA; ∠1 = ∠PRE, ∠2 = ∠ARE
  F.PEA = { P: [-3, -1.5], E: [0, 2], A: [3, -1.5], R: [-0.4, -1.5] };
  F.R_RANGE = [-1.9, 1.9];
  F.angles12 = (rx) => {
    const { P, E, A } = F.PEA, R = [rx, P[1]];
    return { one: angleAt(R, P, E), two: angleAt(R, A, E) };
  };
  // where R must sit for ∡PER = ∡AER (the foot of the bisector of ∠PEA)
  F.R_FIX = [0, -1.5];

  // ---------------------------------------------------------------- the teaser: a kite of open triangle cells, each braced to its center
  // A big triangle cut into n rows of small ones; the upright small triangles are the cells (the upside-down ones stay open).
  F.kite = (n = 4, side = 6, base = [-3, -2.2]) => {
    const h = side * Math.sqrt(3) / 2, u = [side / n, 0], v = [side / (2 * n), h / n];
    const at = (i, j) => [clean(base[0] + i * u[0] + j * v[0]), clean(base[1] + j * v[1])];
    const cells = [];
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n - j; i++) {
        const a = at(i, j), b = at(i + 1, j), c = at(i, j + 1);
        cells.push({ tri: [a, b, c], c: [clean((a[0] + b[0] + c[0]) / 3), clean((a[1] + b[1] + c[1]) / 3)], row: j });
      }
    }
    return { cells, top: at(0, n), left: at(0, 0), right: at(n, 0), string: [[base[0] + side / 2, base[1]], [base[0] + side / 2 + 2.4, base[1] - 1.6]] };
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
