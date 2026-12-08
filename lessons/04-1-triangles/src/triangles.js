// The numbers of "Triangles": the star-shaped solid, the lesson's triangles, their side lengths and angles, the names a
// triangle gets from its sides and from its angles, the drag that makes a right or an obtuse angle, and the three recipes.
// Pure maths; it loads in Node (module.exports) for the tests and in the lesson page (window.TRI).
(function (root) {
  const RAD = Math.PI / 180;
  const T = {};
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const angleAt = (v, p, q) => {
    const a = [p[0] - v[0], p[1] - v[1]], b = [q[0] - v[0], q[1] - v[1]];
    const c = Math.max(-1, Math.min(1, (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))));
    return Math.acos(c) / RAD;
  };
  T.dist = dist;
  T.angleAt = angleAt;

  // ---------------------------------------------------------------- the star-shaped solid (a great icosahedron)
  // 12 corners (0, ±1, ±φ), (±1, ±φ, 0), (±φ, 0, ±1); its 30 edges join corners 2φ apart.
  const PHI = (1 + Math.sqrt(5)) / 2;
  T.PHI = PHI;
  T.STAR_VERTS = [];
  for (const s1 of [1, -1]) for (const s2 of [1, -1]) {
    T.STAR_VERTS.push([0, s1, s2 * PHI], [s1, s2 * PHI, 0], [s1 * PHI, 0, s2]);
  }
  T.STAR_EDGES = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) {
    if (Math.abs(dist3(T.STAR_VERTS[i], T.STAR_VERTS[j]) - 2 * PHI) < 1e-9) T.STAR_EDGES.push([i, j]);
  }
  function dist3(p, q) { return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }
  T.STAR_R = Math.hypot(1, PHI);   // the distance of every corner from the center
  T.STAR_TILT = 24;                // the turning axis leans this far toward the viewer
  T.STAR_SPEED = 8;                // degrees a second
  // the corners turned by `turn` degrees about the vertical axis, then tilted, then scaled to radius r: [x, y, depth]
  T.starPoints = (turn, r = 2.6, tilt = T.STAR_TILT) => {
    const k = r / T.STAR_R, c = Math.cos(turn * RAD), s = Math.sin(turn * RAD), ct = Math.cos(tilt * RAD), st = Math.sin(tilt * RAD);
    return T.STAR_VERTS.map(([x, y, z]) => {
      const x1 = c * x + s * z, z1 = -s * x + c * z;      // about the vertical axis
      const y2 = ct * y - st * z1, z2 = st * y + ct * z1; // tilt toward the viewer
      return [x1 * k, y2 * k, z2 * k];
    });
  };

  // ---------------------------------------------------------------- the lesson's triangles (world units, y up)
  T.ABC = { A: [-3, -1.5], B: [3.5, -1.5], C: [0.8, 2.6] };
  T.DEF = { D: [-2, -1.5], E: [0, 2.5], F: [2, -1.5] };
  T.GHI = { G: [-2, -1.5], H: [2, -1.5], I: [0, clean(-1.5 + 2 * Math.sqrt(3))] };
  T.FEB = { F: [-3.5, -1], E: [3.5, -1], B: [-1.5, 0.9] };
  T.MAY = { M: [-2, 2.5], A: [3, -1.5], Y: [-2, -1.5] };
  T.RIGHT = { A: [-3, -1.5], B: [3.5, -1.5], C: [-3, 2.5] };      // △ABC with C dragged above A: a right angle at A
  T.OBTUSE = { A: [-3, -1.5], B: [3.5, -1.5], C: [-3.5, 1.2] };   // C dragged past A: an obtuse angle at A
  // where corner A of △ABC wanders while ∠A and its opposite side BC stay lit: a triangle with an obtuse angle at C, one
  // with an obtuse angle at A, then home again (every stop inside △ABC's own frame, x -3..3.5, y -1.5..2.6)
  T.WANDER = [[-2.6, 1.6], [1, -0.6], [-3, -1.5]];

  // the side lengths and angles of a triangle given as { P: [x, y], Q: .., R: .. } (keys in drawing order)
  T.sides = (tri) => {
    const n = Object.keys(tri), out = {};
    for (let i = 0; i < 3; i++) { const a = n[i], b = n[(i + 1) % 3]; out[a + b] = dist(tri[a], tri[b]); }
    return out;
  };
  T.angles = (tri) => {
    const n = Object.keys(tri), out = {};
    for (let i = 0; i < 3; i++) out[n[i]] = angleAt(tri[n[i]], tri[n[(i + 2) % 3]], tri[n[(i + 1) % 3]]);
    return out;
  };
  // the name by sides: equal within tol (world units)
  T.bySides = (tri, tol = 1e-6) => {
    const L = Object.values(T.sides(tri)), eq = (a, b) => Math.abs(a - b) <= tol;
    const pairs = [eq(L[0], L[1]), eq(L[1], L[2]), eq(L[0], L[2])].filter(Boolean).length;
    return pairs === 3 ? 'equilateral' : pairs >= 1 ? 'isosceles' : 'scalene';
  };
  // the name by angles: a right angle within tol degrees
  T.byAngles = (tri, tol = 1e-6) => {
    const a = Object.values(T.angles(tri));
    if (a.some((x) => Math.abs(x - 90) <= tol)) return 'right';
    if (a.some((x) => x > 90)) return 'obtuse';
    return 'acute';
  };
  T.equiangular = (tri, tol = 1e-6) => { const a = Object.values(T.angles(tri)); return Math.max(...a) - Math.min(...a) <= tol; };
  // an angle written to one decimal place, as the lesson shows it
  T.deg1 = (x) => Math.round(x * 10) / 10;

  // ---------------------------------------------------------------- the drag at C
  // bounds: where C may go (narrowBounds on phones, where the picture is zoomed in on the triangle)
  T.DRAG = { bounds: [-6, 0.3, 6, 4], narrowBounds: [-4.4, 0.3, 4.9, 4], snap: 2.5, start: T.ABC.C.slice() };
  // Where C lands for a pointer at p: inside the bounds, and moved onto an exact right angle when one is within `snap` degrees.
  // Returns { p, right: 'A' | 'B' | 'C' | null }.
  T.dragC = (p, A = T.ABC.A, B = T.ABC.B, bounds = T.DRAG.bounds) => {
    const [x0, y0, x1, y1] = bounds;
    let q = [Math.max(x0, Math.min(x1, p[0])), Math.max(y0, Math.min(y1, p[1]))];
    const near = (v) => Math.abs(v - 90) <= T.DRAG.snap;
    if (near(angleAt(A, B, q))) return { p: [A[0], q[1]], right: 'A' };
    if (near(angleAt(B, A, q))) return { p: [B[0], q[1]], right: 'B' };
    if (near(angleAt(q, A, B))) {
      // onto the circle on AB as diameter, straight out from its center
      const m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], r = dist(A, B) / 2, d = dist(q, m);
      if (d > 1e-9) return { p: [clean(m[0] + (q[0] - m[0]) * r / d), clean(m[1] + (q[1] - m[1]) * r / d)], right: 'C' };
    }
    return { p: q, right: null };
  };
  // the kind of triangle a release leaves: 'right', 'obtuse' or 'acute'
  T.dragKind = (C, A = T.ABC.A, B = T.ABC.B) => T.byAngles({ A, B, C }, 1e-6);

  // ---------------------------------------------------------------- the three recipes (1 cm = 0.6 world units)
  T.CM = 0.6;
  const ray = (p, deg, q, deg2) => {
    const u = [Math.cos(deg * RAD), Math.sin(deg * RAD)], v = [Math.cos(deg2 * RAD), Math.sin(deg2 * RAD)];
    const den = u[0] * v[1] - u[1] * v[0], w = [q[0] - p[0], q[1] - p[1]], t = (w[0] * v[1] - w[1] * v[0]) / den;
    return [clean(p[0] + t * u[0]), clean(p[1] + t * u[1])];
  };
  // gap: how far apart the recipes' bases are centered (△NOV's base is centered on x = 0; △DEC is drawn the way its
  // recipe reads, D on the left, so it comes out as the mirror image of △OCT)
  T.recipes = (gap = 6.3) => {
    const g = gap, b = clean(3 * T.CM), y = -2;
    const O = [clean(-g - b / 2), y], Tt = [clean(-g + b / 2), y];
    const N = [clean(-b / 2), y], V = [clean(b / 2), y];
    const D = [clean(g - b / 2), y], C2 = [clean(g + b / 2), y];
    return {
      OCT: { O, C: ray(O, 60, Tt, 180 - 95), T: Tt },                 // ∡O = 60°, OT = 3 cm, ∡T = 95°
      NOV: { N, O: [clean(V[0] + b * Math.cos(120 * RAD)), clean(y + b * Math.sin(120 * RAD))], V }, // NV = 3 cm, ∡V = 60°, VO = 3 cm
      DEC: { D, E: ray(D, 95, C2, 180 - 60), C: C2 },                   // ∡D = 95°, DC = 3 cm, ∡C = 60°
    };
  };
  // the parts each recipe names: [kind, key, value]
  T.RECIPE_PARTS = {
    OCT: [['angle', 'O', 60], ['side', 'OT', 3], ['angle', 'T', 95]],
    NOV: [['side', 'NV', 3], ['angle', 'V', 60], ['side', 'VO', 3]],
    DEC: [['angle', 'D', 95], ['side', 'DC', 3], ['angle', 'C', 60]],
  };
  // three sides of a triangle, sorted: two triangles with the same sorted sides have the same size and shape
  T.shape = (tri) => Object.values(T.sides(tri)).map((x) => Math.round(x * 1e6) / 1e6).sort((a, b) => a - b);
  T.sameShape = (t1, t2) => { const a = T.shape(t1), b = T.shape(t2); return a.every((x, i) => Math.abs(x - b[i]) < 1e-6); };
  // where △NOV lands on △OCT with V on O and N on T: its third corner is on OC, 3 cm from O
  T.novOnOct = (rec) => {
    const { O, C } = rec.OCT, L = dist(O, C), b = clean(3 * T.CM);
    return { N: rec.OCT.T.slice(), O: [clean(O[0] + (C[0] - O[0]) * b / L), clean(O[1] + (C[1] - O[1]) * b / L)], V: O.slice() };
  };

  // ---------------------------------------------------------------- the three shapes beside the solid (each 2.4 tall)
  // copies of △ABC, △DEF and △GHI scaled to the same height, centered at the origin
  T.piece = (tri, h = 2.4) => {
    const pts = Object.values(tri), ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
    const k = h / (Math.max(...ys) - Math.min(...ys)), cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    return pts.map((p) => [clean((p[0] - cx) * k), clean((p[1] - cy) * k)]);
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = T;
  else root.TRI = T;
})(typeof window !== 'undefined' ? window : globalThis);
