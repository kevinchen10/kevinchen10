// Figures for "Similar Solids": the colors, the worlds (3D coordinates, z up, x right, y away from the viewer at yaw 0) and the
// lesson's own numbers: Gulliver and a Lilliputian as plain block figures 12 to 1, two spheres, a thin and a wide cylinder,
// boxes A (2 by 1 by 1.5) and B (twice as big), three cones, box A grown k = 1 to 4 times, two similar bones (the second 3 times
// as long) and two similar cans of dog food (8 and 12 inches tall, 24 and 72 cents).
// Pure numbers and helpers are also exported for Node (module.exports) so the tests can pin them.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', light: '#BBBBBB', dim: '#555555',
    teal: '#5CD0B3',   // the ratio k of corresponding dimensions; a bone's cross section
    pink: '#EE8FC6',   // volume V: copies of box A, food in a can
    peri: '#8C93F5',   // surface area: faces, cloth (called violet in words)
    lav: '#C08CE8',    // a radius r
    gold: '#F0AC5F',   // a height h
    guess: '#FFFF00', truth: '#58C4DD',
  };
  const RAD = Math.PI / 180;
  const round = (x, dp = 3) => Math.round(x * 10 ** dp) / 10 ** dp;
  const boxArea = ([l, w, h]) => 2 * (l * w + w * h + l * h);
  const boxVol = ([l, w, h]) => l * w * h;
  const times = (d, k) => d.map((x) => x * k);

  // ---------------------------------------------------------------- Gulliver and a Lilliputian: block figures, 12 to 1
  const GUL = { k: 12, H: 6, x: 0, lx: 3.4 };
  // a block figure of height H standing on z = 0, centered on x (and on y = 0): [corner3, dims3] for the legs, body, arms and head
  GUL.blocks = (x, H) => {
    const u = H / 6;
    return [
      [[x - 0.55 * u, -0.25 * u, 0], [0.47 * u, 0.5 * u, 2.6 * u]],          // left leg
      [[x + 0.08 * u, -0.25 * u, 0], [0.47 * u, 0.5 * u, 2.6 * u]],          // right leg
      [[x - 0.7 * u, -0.4 * u, 2.6 * u], [1.4 * u, 0.8 * u, 2.2 * u]],       // body
      [[x - 1.05 * u, -0.15 * u, 2.7 * u], [0.3 * u, 0.3 * u, 2 * u]],       // left arm
      [[x + 0.75 * u, -0.15 * u, 2.7 * u], [0.3 * u, 0.3 * u, 2 * u]],       // right arm
      [[x - 0.45 * u, -0.45 * u, 4.9 * u], [0.9 * u, 0.9 * u, 1.1 * u]],     // head
    ];
  };
  GUL.BODY = 2;
  GUL.food = GUL.k ** 3;       // 1,728 Lilliputians' food: volume
  GUL.cloth = GUL.k ** 2;      // 144 times the cloth: surface area
  GUL.choices = { f12: GUL.k, f144: GUL.cloth, f1728: GUL.food };

  // ---------------------------------------------------------------- two spheres; a thin and a wide cylinder
  const SPH = { r1: 1, r2: 2, c1: [0, 0, 0], c2: [4, 0, 0] };
  const CYL = { thin: { c: [0, 0, 0], r: 0.8, h: 4 }, wide: { c: [5, 0, 0], r: 2, h: 1.5 }, to: [2.0, 0, 0] };
  CYL.k = CYL.thin.r / CYL.wide.r;                      // 0.4: shrink the wide one to the thin one's radius
  CYL.shrunkH = CYL.wide.h * CYL.k;                      // 0.6, far shorter than 4

  // ---------------------------------------------------------------- boxes A and B
  const BOX = { A: [2, 1, 1.5], k: 2, a: [0, 0, 0], b: [4.5, 0, 0] };
  BOX.B = times(BOX.A, BOX.k);                           // 4 by 2 by 3
  BOX.ratios = BOX.B.map((x, i) => x / BOX.A[i]);        // 2, 2, 2
  BOX.volA = boxVol(BOX.A); BOX.volB = boxVol(BOX.B);    // 3 and 24: 8 times
  BOX.areaA = boxArea(BOX.A); BOX.areaB = boxArea(BOX.B); // 13 and 52: 4 times
  BOX.copies = BOX.k ** 3;                               // 8 copies of A fill B
  BOX.netShift = 3;                                      // B slides right before the nets open, so the two nets stay apart

  // ---------------------------------------------------------------- cones: (r, h) = (1, 2) and (1.5, 3) are similar; (1.5, 2) is not
  const CONE = { list: [{ r: 1, h: 2, x: 0 }, { r: 1.5, h: 3, x: 3.6 }, { r: 1.5, h: 2, x: 7.6 }] };
  CONE.ratio = (i, j) => ({ r: CONE.list[j].r / CONE.list[i].r, h: CONE.list[j].h / CONE.list[i].h });
  CONE.similar = (i, j) => { const q = CONE.ratio(i, j); return Math.abs(q.r - q.h) < 1e-9; };

  // ---------------------------------------------------------------- grow: box A made k times as long, wide and tall
  const GROW = { values: [1, 2, 3, 4], start: 2, at: BOX.b };
  GROW.copies = (k) => k ** 3;                            // 1, 8, 27, 64
  GROW.faces = (k) => k ** 2;                             // 1, 4, 9, 16 of A's faces on each face
  GROW.dims = (k) => times(BOX.A, k);

  // ---------------------------------------------------------------- the bones: the second 3 times as long; strength 9, weight 27
  const BONE = { k: 3, L: 1, a: 0.2, R: 0.32, d: 0.22, small: [0, 2.7], big: [0, 0] };
  BONE.strength = BONE.k ** 2;                            // 9: strength is proportional to the cross section's area
  BONE.weight = BONE.k ** 3;                              // 27: weight is proportional to volume
  BONE.perPound = BONE.strength / BONE.weight;            // 1/3
  // a bone's outline, lying along x, centered at c, scaled by s: a shaft of half-width a with two round knobs (radius R,
  // centers L along and d to each side) at each end; counterclockwise, starting at the left end of the lower shaft edge
  BONE.outline = (c, s = 1, n = 24) => {
    const { L, a, R, d } = BONE, out = [];
    const xs = L - Math.sqrt(R * R - (a - d) ** 2);       // where a shaft edge meets a knob
    const nn = Math.sqrt(R * R - d * d);                  // where two knobs meet, past the knob centers
    const arc = (cx, cy, t0, t1) => { t1 = t0 + (((t1 - t0) % 360) + 360) % 360; /* always counterclockwise */ for (let i = 0; i <= n; i++) { const t = (t0 + (t1 - t0) * i / n) * RAD; out.push([cx + R * Math.cos(t), cy + R * Math.sin(t)]); } };
    const deg = (y, x) => Math.atan2(y, x) / RAD;
    out.push([-xs, -a]);
    const s1 = deg(-a + d, xs - L), e1 = deg(d, nn); arc(L, -d, s1, e1 + 360);
    const s2 = deg(-d, nn), e2 = deg(a - d, xs - L); arc(L, d, s2, e2);
    const s3 = deg(a - d, -xs + L), e3 = deg(-d, -nn) + 360; arc(-L, d, s3, e3);
    const s4 = deg(d, -nn), e4 = deg(-a + d, -xs + L) + 360; arc(-L, -d, s4, e4);
    return out.map(([x, y]) => [c[0] + s * x, c[1] + s * y]);
  };
  BONE.size = (s = 1) => ({ w: 2 * (BONE.L + BONE.R) * s, h: 2 * (BONE.d + BONE.R) * s });
  // the cross section across the middle of the shaft: a thin upright ellipse, as a slice seen at a slant
  BONE.section = (c, s = 1, n = 40) => [...Array(n).keys()].map((i) => { const t = 2 * Math.PI * i / n; return [c[0] + 0.45 * BONE.a * s * Math.cos(t), c[1] + BONE.a * s * Math.sin(t)]; });

  // ---------------------------------------------------------------- the cans: similar, 8 and 12 inches tall, 24 and 72 cents
  const CAN = { large: { h: 8, r: 3, price: 24, x: 0 }, colossal: { h: 12, r: 4.5, price: 72, x: 9.5 } };
  CAN.k = CAN.colossal.h / CAN.large.h;                   // 1.5
  CAN.food = CAN.k ** 3;                                  // 3.375 times the food
  CAN.priceRatio = CAN.colossal.price / CAN.large.price;  // 3 times the price
  CAN.centsPerLargeCan = CAN.colossal.price / CAN.food;   // 21.33 cents for a large can's worth of food, against 24
  CAN.better = CAN.food > CAN.priceRatio ? 'colossal' : CAN.food < CAN.priceRatio ? 'large' : 'same';

  // ---------------------------------------------------------------- the teaser: a sphere and two great circles
  const TEASE = { r: 2, tilt: 60 };
  TEASE.normal = [0, Math.sin(TEASE.tilt * RAD), Math.cos(TEASE.tilt * RAD)];
  TEASE.meet = [[TEASE.r, 0, 0], [-TEASE.r, 0, 0]];      // where the equator and the tilted circle cross

  const FIG = { K, RAD, round, boxArea, boxVol, times, GUL, SPH, CYL, BOX, CONE, GROW, BONE, CAN, TEASE };
  if (typeof module !== 'undefined' && module.exports) { module.exports = FIG; return; }
  root.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
