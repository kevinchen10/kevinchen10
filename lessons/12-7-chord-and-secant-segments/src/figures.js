// "Chord and Secant Segments": colors, the world coordinates every beat shares, and the pure maths of two lines through
// one point P that both cross a circle: where they cross it, the four pieces from P, and their products; the trains'
// swing through a straight tunnel; the takeaway icons; the teaser's ring of stones.
// World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const RAD = Math.PI / 180;
  const F = {};
  F.K = {
    text: '#FFFFFF', muted: '#888888', truth: '#58C4DD',
    teal: '#5CD0B3',     // PA: the first chord's first piece; the first secant segment, whole (OL in the your turn)
    pink: '#EE8FC6',     // PB: the first chord's second piece; the first secant segment's outside part (OC)
    lav: '#C08CE8',      // PC: the second chord's first piece; the second secant segment, whole (OA)
    violet: '#8C93F5',   // PD: the second chord's second piece; the second secant segment's outside part (ON)
  };
  const polar = F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  const dist = F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.norm = (d) => ((d % 360) + 360) % 360;
  F.degOf = (p, c = [0, 0]) => F.norm(Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD);
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.arcPts = (c, r, from, to, step = 2) => {
    const n = Math.max(2, Math.ceil(Math.abs(to - from) / step));
    return Array.from({ length: n + 1 }, (_, i) => polar(c, r, from + (to - from) * i / n));
  };
  // a number with a thousands comma (2,412)
  F.comma = (v) => String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  // where the line through P at `heading` meets the circle (c, r): [{ p, t }] sorted by t, the signed distance from P
  // along the heading ([] when it misses)
  F.hits = (c, r, P, heading) => {
    const u = [Math.cos(heading * RAD), Math.sin(heading * RAD)], d = [P[0] - c[0], P[1] - c[1]];
    const b = d[0] * u[0] + d[1] * u[1], cc = d[0] * d[0] + d[1] * d[1] - r * r, disc = b * b - cc;
    if (disc < 0) return [];
    const s = Math.sqrt(disc);
    return [-b - s, -b + s].map((t) => ({ p: [P[0] + t * u[0], P[1] + t * u[1]], t }));
  };
  // two lines through P (headings h1, h2) and the circle (c, r): A the crossing of line 1 farther along h1 and B the
  // other; C and D the same on line 2; the four pieces from P and the two products. Inside the circle A and B lie on
  // opposite sides of P; outside, A is the far crossing and B the near one (and C far, D near).
  F.four = (P, h1, h2, r, c = [0, 0]) => {
    const a = F.hits(c, r, P, h1), b = F.hits(c, r, P, h2);
    if (a.length < 2 || b.length < 2) return null;
    const A = a[1].p, B = a[0].p, C = b[1].p, D = b[0].p;
    const PA = dist(P, A), PB = dist(P, B), PC = dist(P, C), PD = dist(P, D);
    return { A, B, C, D, PA, PB, PC, PD, AB: dist(A, B), CD: dist(C, D), p1: PA * PB, p2: PC * PD };
  };
  // a train's place in a straight tunnel from a to b, a fraction s of the way through its trip: it swings like a
  // pendulum, x = -cos(pi s) from -1 (at a) to 1 (at b), fast in the middle and slow at the ends
  F.train = (a, b, s) => {
    const x = -Math.cos(Math.PI * Math.min(1, Math.max(0, s))), m = F.mid(a, b);
    return [m[0] + x * (b[0] - a[0]) / 2, m[1] + x * (b[1] - a[1]) / 2];
  };

  // ------------------------------------------------------------ the world
  const k = 3.962 / 3;
  F.W = {
    // the earth, 1 unit = 1,000 miles, to scale: radius 3.962; Los Angeles and New York 2.412 apart, the tunnel's middle
    // 0.188 below the surface; London drawn at 40° in the same slice. The inset magnifies the dip 4× (wide: at the right;
    // narrow: above the earth). TRIP: the 42.2 minutes, played in 4 s.
    EARTH: { BOX: [-4.8, -4.4, 6.6, 4.6], BOXN: [-4.6, -4.4, 4.6, 6.9], FIG: [-4.6, -4.4, 4.6, 4.4], R: 3.962,
      LA: [-1.206, 3.774], NY: [1.206, 3.774], LON: 40, MINUTES: 42.2, TRIP: 4,
      INSET: { C: [5.3, 3.5], CN: [0, 5.75], K: 4, HALF: 0.3, MID: 3.868, W: 3.2, H: 1.6 } },
    // the crossing tunnels on the earth are the crossing figure scaled by K (radius 3 becomes 3.962)
    K: k,
    // two chords crossing at P inside circle O (radius 3); P starts off center, where the sums of the pieces clearly differ
    // (6.00 and 5.16), and is dragged within MARGIN of the edge
    CROSS: { BOX: [-4.2, -3.8, 4.2, 3.8], R: 3, P: [1.5, 0.4], H1: 15, H2: 115, MARGIN: 0.5, GAP: 0.8 },
    // two secant segments from P outside the same circle; P is dragged within DRAG, where both lines cross the circle twice
    OUT: { BOX: [-3.6, -3.8, 5.8, 3.8], R: 3, P: [4.6, 0.2], H1: 160, H2: 200, MARGIN: 0.3, DRAG: [3.4, -0.8, 5.2, 0.8], GAP: 0.6 },
    // the worked example, 1 unit = 0.4 world units: PB = 3, BA = x (13), PD = 4, DC = 8
    EX: { BOX: [-4.4, -3.2, 3.2, 3.2], R: 2.631, U: 0.4, P: [-3.821, 0], B: [-2.628, 0.126], A: [2.544, 0.670], D: [-2.481, -0.875], C: [0.199, -2.624] },
    // your turn, 1 unit = 0.2 world units; the circle's center (not marked) at (0, 0): OC = 9, CL = 24, ON = 11, NA = 16
    YT: { BOX: [-4.8, -3.0, 3.0, 3.0], R: 2.433, U: 0.2, O: [-4.219, 0], C: [-2.427, 0.171], L: [2.351, 0.626], N: [-2.237, -0.956], A: [0.645, -2.346] },
    // the teaser: a ring of 30 standing stones seen from above (radius 3), three of them lit
    TEASE: { BOX: [-4.2, -4, 4.2, 4], R: 3, N: 30, LIT: [3, 12, 22] },
  };

  // ------------------------------------------------------------ the takeaway icons (hud px, inside box [x, y, w, h])
  // 'inside': a circle with two chords crossing inside; 'outside': a circle with two secant segments from a point outside
  F.icon = (box, kind) => {
    const { PathMob } = E;
    const [x, y, w, h] = box, r = h * 0.48, cx = x + (kind === 'inside' ? w * 0.5 : w * 0.36), cy = y + h / 2;
    const s = { space: 'hud', width: 1.6, z: 31 };
    const ring = new PathMob(F.arcPts([cx, cy], r, 0, 360, 12), Object.assign({ stroke: F.K.text, closed: true }, s));
    const L = (a, b, color, z = 31) => new PathMob([a, b], Object.assign({}, s, { stroke: color, width: 2, z }));
    // the figure in units of r about the center (y up), then onto the px box (y down)
    const px = (p) => [cx + p[0] * r, cy - p[1] * r];
    const P = kind === 'inside' ? [0.15, 0.1] : [(x + w - cx) / r, 0];
    const f = kind === 'inside' ? F.four(P, 15, 115, 1) : F.four(P, 165, 195, 1);
    const P0 = px(P);
    return [ring, L(P0, px(f.A), F.K.teal), L(P0, px(f.B), F.K.pink, 32), L(P0, px(f.C), F.K.lav), L(P0, px(f.D), F.K.violet, 32)];
  };

  root.FIG = F;
  if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
