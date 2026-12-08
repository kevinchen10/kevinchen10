// Shapes and numbers for "Polygonal Regions and Area" (also loaded in Node by the tests: module.exports).
// World units, y up. The map is a coarse outline of our own from longitudes and latitudes (straight sides between a few
// dozen border points); the proposal's own borders are never drawn. Every other figure is the lesson's own coordinates.
(function (root) {
  const SH = {};
  const RAD = Math.PI / 180;
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };

  // ------------------------------------------------------------------ polygons
  SH.area = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return Math.abs(s) / 2; };
  SH.centroid = (P) => {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1]; a += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c; }
    return [cx / (3 * a), cy / (3 * a)];
  };
  SH.box = (P, pad = 0) => [Math.min(...P.map((p) => p[0])) - pad, Math.min(...P.map((p) => p[1])) - pad, Math.max(...P.map((p) => p[0])) + pad, Math.max(...P.map((p) => p[1])) + pad];
  SH.rotate = (p, c, deg) => { const t = deg * RAD, x = p[0] - c[0], y = p[1] - c[1]; return [clean(c[0] + x * Math.cos(t) - y * Math.sin(t)), clean(c[1] + x * Math.sin(t) + y * Math.cos(t))]; };
  SH.reflect = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy, t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2;
    const f = [a[0] + t * dx, a[1] + t * dy];
    return [clean(2 * f[0] - p[0]), clean(2 * f[1] - p[1])];
  };
  // the same moves as CH9.region.isometry: flip across line pq, then turn about `about` (default: the flipped centroid), then shift
  SH.isometry = (P, { flip = null, turn = 0, shift = [0, 0], about = null } = {}) => {
    const F = flip ? P.map((p) => SH.reflect(p, flip[0], flip[1])) : P.map((p) => p.slice());
    const c = about || SH.centroid(F);
    return F.map((p) => { const q = SH.rotate(p, c, turn); return [clean(q[0] + shift[0]), clean(q[1] + shift[1])]; });
  };
  SH.shift = (P, d) => P.map((p) => [clean(p[0] + d[0]), clean(p[1] + d[1])]);
  SH.scale = (P, k, c = [0, 0]) => P.map((p) => [clean(c[0] + (p[0] - c[0]) * k), clean(c[1] + (p[1] - c[1]) * k)]);
  SH.dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  // the triangles of a fan from vertex k of polygon P (each [P[k], P[i], P[i + 1]])
  SH.fan = (P, k = 0) => { const n = P.length, out = []; for (let s = 1; s < n - 1; s++) out.push([P[k], P[(k + s) % n], P[(k + s + 1) % n]]); return out; };
  // the part of convex polygon P inside convex polygon Q (both counterclockwise or both clockwise), Sutherland-Hodgman
  SH.clip = (P, Q) => {
    const sgn = Math.sign(SH.signed(Q)) || 1;
    const inside = (p, a, b) => sgn * ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) >= -1e-12;
    const cut = (p, q, a, b) => {
      const A1 = q[1] - p[1], B1 = p[0] - q[0], C1 = A1 * p[0] + B1 * p[1];
      const A2 = b[1] - a[1], B2 = a[0] - b[0], C2 = A2 * a[0] + B2 * a[1];
      const d = A1 * B2 - A2 * B1;
      return [clean((B2 * C1 - B1 * C2) / d), clean((A1 * C2 - A2 * C1) / d)];
    };
    let out = P.map((p) => p.slice());
    for (let i = 0; i < Q.length && out.length; i++) {
      const a = Q[i], b = Q[(i + 1) % Q.length], inp = out;
      out = [];
      for (let j = 0; j < inp.length; j++) {
        const p = inp[j], q = inp[(j + 1) % inp.length], pin = inside(p, a, b), qin = inside(q, a, b);
        if (pin) out.push(p);
        if (pin !== qin) out.push(cut(p, q, a, b));
      }
    }
    return out;
  };
  SH.signed = (P) => { let s = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; } return s / 2; };
  // where segment ab crosses the polygon's sides, as fractions along ab, sorted
  SH.crossings = (a, b, P) => {
    const out = [];
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length];
      const r = [b[0] - a[0], b[1] - a[1]], s = [q[0] - p[0], q[1] - p[1]], d = r[0] * s[1] - r[1] * s[0];
      if (Math.abs(d) < 1e-12) continue;
      const t = ((p[0] - a[0]) * s[1] - (p[1] - a[1]) * s[0]) / d, u = ((p[0] - a[0]) * r[1] - (p[1] - a[1]) * r[0]) / d;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1) out.push(t);
    }
    return out.sort((x, y) => x - y);
  };

  // ------------------------------------------------------------------ the map (coarse; longitude, latitude)
  const LOWER48 = [
    [-124.7, 48.4], [-123.0, 49.0], [-95.2, 49.0], [-89.6, 48.0], [-84.6, 46.5], [-82.5, 45.3], [-82.4, 43.0], [-83.1, 42.0],
    [-79.0, 43.3], [-76.3, 44.2], [-74.7, 45.0], [-71.5, 45.0], [-70.0, 46.7], [-69.2, 47.4], [-67.8, 47.1], [-67.0, 44.8],
    [-70.2, 43.6], [-70.6, 42.6], [-70.0, 41.7], [-71.9, 41.3], [-74.0, 40.6], [-74.0, 39.0], [-75.0, 38.4], [-76.0, 37.0],
    [-75.5, 35.2], [-77.9, 33.9], [-79.9, 32.7], [-81.4, 30.4], [-80.0, 26.7], [-80.4, 25.2], [-81.8, 26.1], [-82.7, 27.9],
    [-84.0, 30.0], [-85.4, 29.7], [-88.0, 30.5], [-89.2, 29.2], [-91.5, 29.5], [-94.0, 29.6], [-95.0, 29.2], [-97.2, 27.7],
    [-97.2, 26.0], [-99.5, 27.5], [-101.4, 29.8], [-103.0, 29.0], [-104.5, 29.6], [-106.5, 31.8], [-108.2, 31.8], [-108.2, 31.3],
    [-111.1, 31.3], [-114.8, 32.5], [-117.1, 32.5], [-118.5, 34.0], [-120.6, 34.6], [-122.5, 37.8], [-123.8, 39.8], [-124.4, 40.4],
    [-124.2, 42.0], [-124.0, 46.2],
  ];
  const ALASKA = [
    [-141.0, 69.6], [-148.0, 70.3], [-156.8, 71.3], [-162.0, 70.2], [-166.2, 68.9], [-162.5, 66.9], [-168.0, 65.6], [-161.0, 64.4],
    [-165.3, 62.5], [-162.0, 60.0], [-157.0, 58.7], [-162.8, 55.0], [-156.0, 57.0], [-152.5, 60.0], [-147.0, 60.8], [-144.0, 60.0],
    [-138.0, 59.0], [-132.0, 55.0], [-130.0, 55.9], [-136.5, 59.9], [-141.0, 60.6],
  ];
  // the five main Hawaiian islands, a few points each
  const HAWAII = [
    [[-159.8, 22.1], [-159.5, 22.25], [-159.3, 22.1], [-159.45, 21.9]],
    [[-158.3, 21.6], [-157.95, 21.72], [-157.65, 21.3], [-158.1, 21.3]],
    [[-157.3, 21.2], [-156.75, 21.17], [-156.75, 21.05], [-157.25, 21.1]],
    [[-156.7, 20.9], [-156.4, 21.0], [-155.98, 20.72], [-156.4, 20.6]],
    [[-155.88, 20.25], [-155.0, 19.75], [-155.6, 18.95], [-156.05, 19.7]],
  ];
  // two real states, for the size question (coarse outlines), and Utah again in the resolve
  const UTAH_LL = [[-114.05, 37.0], [-109.05, 37.0], [-109.05, 41.0], [-111.05, 41.0], [-111.05, 42.0], [-114.05, 42.0]];
  const TENN_LL = [[-90.3, 35.0], [-84.3, 35.0], [-81.65, 36.6], [-89.5, 36.5], [-89.7, 36.0]];
  // a stretch of the Florida coast with its bays, for the confession: [lon, lat] from the Georgia line south and around
  const FLORIDA_FINE = [
    [-81.45, 30.7], [-81.4, 30.15], [-81.2, 29.6], [-80.95, 29.15], [-80.6, 28.6], [-80.6, 28.15], [-80.35, 27.55], [-80.1, 26.9],
    [-80.05, 26.3], [-80.15, 25.75], [-80.35, 25.35], [-80.6, 25.15], [-81.05, 25.2], [-81.2, 25.5], [-81.75, 25.95],
    [-81.95, 26.5], [-82.2, 26.85], [-82.55, 27.3], [-82.7, 27.75], [-82.65, 28.2], [-82.75, 28.75], [-83.05, 29.15], [-83.6, 29.85], [-84.0, 30.05],
  ];
  const LON0 = -96, LAT0 = 37.5;
  const proj = (cosLat, lon0, lat0) => ([lon, lat]) => [(lon - lon0) * cosLat, lat - lat0];
  const fitTo = (pts, box) => {
    const [x0, y0, x1, y1] = SH.box(pts), [bx0, by0, bx1, by1] = box;
    const k = Math.min((bx1 - bx0) / (x1 - x0), (by1 - by0) / (y1 - y0));
    const ox = (bx0 + bx1) / 2 - k * (x0 + x1) / 2, oy = (by0 + by1) / 2 - k * (y0 + y1) / 2;
    return { k, f: (p) => [clean(ox + k * p[0]), clean(oy + k * p[1])] };
  };
  // the boxes the three parts are fitted into: wide (Alaska and Hawaii to the left, as insets) or narrow (below)
  SH.MAP_BOXES = {
    wide: { lower48: [-4.8, -3.6, 9.6, 3.4], alaska: [-11.8, -3.6, -5.8, 0.4], hawaii: [-5, -4, -3, -3], frame: [-12.2, -4.4, 10, 3.8] },
    narrow: { lower48: [-4.8, -3.6, 9.6, 3.4], alaska: [-4.6, -8.6, 1.4, -4.6], hawaii: [2.6, -6.9, 4.8, -5.8], frame: [-5.2, -9.0, 10, 3.8] },
  };
  SH.map = (narrow) => {
    const B = SH.MAP_BOXES[narrow ? 'narrow' : 'wide'];
    const p48 = proj(Math.cos(39 * RAD), LON0, LAT0), pak = proj(Math.cos(62 * RAD), -150, 63), phi = proj(Math.cos(20.5 * RAD), -157.5, 20.6);
    const t48 = fitTo(LOWER48.map(p48), B.lower48), tak = fitTo(ALASKA.map(pak), B.alaska), thi = fitTo(HAWAII.flat().map(phi), B.hawaii);
    const on48 = (ll) => t48.f(p48(ll));
    const alaska = ALASKA.map((ll) => tak.f(pak(ll)));
    // the schematic split of Alaska: a dashed line across it, ends on its outline (not any proposed border)
    const ab = SH.box(alaska), a = [ab[0] + 0.42 * (ab[2] - ab[0]), ab[3] + 0.5], b = [ab[0] + 0.62 * (ab[2] - ab[0]), ab[1] - 0.5];
    const ts = SH.crossings(a, b, alaska), at = (t) => [clean(a[0] + (b[0] - a[0]) * t), clean(a[1] + (b[1] - a[1]) * t)];
    return {
      frame: B.frame,
      lower48: LOWER48.map(on48),
      alaska,
      split: [at(ts[0]), at(ts[ts.length - 1])],
      hawaii: HAWAII.map((isl) => isl.map((ll) => thi.f(phi(ll)))),
      utah: UTAH_LL.map(on48),
      tenn: TENN_LL.map(on48),
      floridaFine: FLORIDA_FINE.map(on48),
      on48,
      // where the counts go: 35 on the lower 48, 2 above Alaska, 1 above Hawaii
      at35: on48([-99, 40.5]), at2: [(ab[0] + ab[2]) / 2, ab[3] + 0.55], at1: (() => { const h = SH.box(HAWAII.flat().map((ll) => thi.f(phi(ll)))); return [(h[0] + h[2]) / 2, h[3] + 0.5]; })(),
    };
  };
  // the stretch of the straight-sided map that the confession compares with the curved coast (the lower 48's Florida points)
  SH.FLORIDA_RANGE = [27, 33]; // indices into the lower 48 outline: Jacksonville around to the Big Bend
  // a smooth curve through points (Catmull-Rom), `n` steps per span
  SH.smooth = (P, n = 8) => {
    const out = [];
    for (let i = 0; i < P.length - 1; i++) {
      const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
      for (let s = 0; s < n; s++) {
        const t = s / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3)));
      }
    }
    out.push(P[P.length - 1].slice());
    return out;
  };

  // ------------------------------------------------------------------ Utah, for the resolve (a real outline, coarse)
  // southwest corner first, so the fan from vertex 0 gives 4 triangles
  SH.UTAH = SH.scale([[-1.95, -2.5], [1.95, -2.5], [1.95, 1.5], [0.39, 1.5], [0.39, 2.5], [-1.95, 2.5]], 1.2);

  // ------------------------------------------------------------------ the first triangle, and its congruent partner
  SH.TRI = [[-2.5, -1.6], [2.8, -1.2], [0.4, 2.2]];
  // same-shape: the teal triangle at the left, a flipped and turned congruent outline at the right
  SH.PAIR_K = 0.7;
  SH.pair = (narrow) => {
    const T = SH.scale(SH.TRI, SH.PAIR_K);
    const left = SH.shift(T, narrow ? [0, 2.6] : [-3.6, 0]);
    const move = narrow ? { flip: [[0, 0], [0, 1]], turn: 140, shift: [0, -5.6] } : { flip: [[0, 0], [0, 1]], turn: 125, shift: [7.4, 0] };
    const c = SH.centroid(left);
    const flipLine = [[c[0], c[1]], [c[0], c[1] + 1]];
    const m = Object.assign({}, move, { flip: flipLine });
    return { left, right: SH.isometry(left, m), move: m };
  };

  // ------------------------------------------------------------------ the three shapes cut into triangles
  // the four-sided shape (ABCD, AB = AD, CB = CD), the regular hexagon (6 from the center), the six-pointed star (12)
  SH.A = [-3.5, 0]; SH.C = [3, 0]; SH.B0 = [-0.5, -2.2];
  SH.mirrorD = (B) => SH.reflect(B, SH.A, SH.C);
  SH.kite = (B = SH.B0) => ({ A: SH.A, B, C: SH.C, D: SH.mirrorD(B) });
  SH.KITE_BOX = { x0: -2.5, y0: -2.8, x1: 1.5, y1: -0.8 };
  SH.hexagon = (r = 2, c = [0, 0]) => Array.from({ length: 6 }, (_, i) => [clean(c[0] + r * Math.cos(i * 60 * RAD)), clean(c[1] + r * Math.sin(i * 60 * RAD))]);
  SH.hexCenterCut = (r = 2, c = [0, 0]) => { const H = SH.hexagon(r, c); return H.map((p, i) => [c.slice(), p, H[(i + 1) % 6]]); };
  SH.hexCornerCut = (r = 2, c = [0, 0], k = 3) => SH.fan(SH.hexagon(r, c), k);
  // the star: the hexagon of side s with an equilateral triangle on each side (tips at radius s * sqrt 3)
  SH.star = (s = 1.4, c = [0, 0]) => {
    const H = SH.hexagon(s, c);
    const tips = H.map((_, i) => { const t = (i * 60 + 30) * RAD; return [clean(c[0] + s * Math.sqrt(3) * Math.cos(t)), clean(c[1] + s * Math.sqrt(3) * Math.sin(t))]; });
    const outline = []; H.forEach((p, i) => { outline.push(p, tips[i]); });
    const inner = H.map((p, i) => [c.slice(), p, H[(i + 1) % 6]]);
    const points = H.map((p, i) => [p, tips[i], H[(i + 1) % 6]]);
    return { outline, pieces: [...inner, ...points], inner, points, tips, hex: H };
  };
  // the three boxes: side by side on a wide stage, one above another on a narrow one
  SH.shapeCenters = (narrow) => (narrow ? [[0, 6.1], [0, 0.6], [0, -5.2]] : [[-5.4, 0], [0, 0], [5.6, 0]]);
  SH.SHAPE_KITE_K = 0.6;

  // ------------------------------------------------------------------ the rhombus SHEI
  SH.RH = { S: [-3, 0], H: [0, 1.8], E: [3, 0], I: [0, -1.8], K: [0, 0] };
  SH.SE = 6; SH.HI = 3.6;
  SH.rhombusArea = () => SH.area([SH.RH.S, SH.RH.H, SH.RH.E, SH.RH.I]); // 10.8
  SH.quarters = () => { const { S, H, E, I, K } = SH.RH; return { SHK: [S, H, K], HEK: [H, E, K], EIK: [E, I, K], ISK: [I, S, K] }; };

  root.SHAPES = SH;
  if (typeof module !== 'undefined' && module.exports) module.exports = SH;
})(typeof window !== 'undefined' ? window : globalThis);
