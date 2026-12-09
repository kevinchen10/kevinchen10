// Line art and numbers for "Regular Polygons": three snowflakes (our own drawings, standing in for photographs), the
// flake's hexagon, an equilateral triangle, a rhombus, a rectangle and a square, the family of regular polygons with 3 to
// 10 sides, the regular pentagon ABCDE of the proof, the your-turn rectangle in its circle and the teaser's turtle walk.
// Everything here is plain data and pure maths, so it also loads in Node for the tests; the drawings are new, stroke-only
// line art. Colors, one per quantity for the whole lesson: polygons, sides, circles, points and ticks white; radii gold;
// the apothem teal; central angles lavender; construction and ghost outlines gray.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', gold: '#f0ac5f', teal: '#5cd0b3', lav: '#c08ce8', pink: '#ee8fc6',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r3 = (v) => { const r = Math.round(v * 1000) / 1000; return Object.is(r, -0) ? 0 : r; };
  F.r3 = r3;
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.shift = (pts, v) => pts.map((p) => [r3(p[0] + v[0]), r3(p[1] + v[1])]);
  // the center of the circle through three points
  F.circumcenter = (a, b, c) => {
    const d = 2 * (a[0] * (b[1] - c[1]) + b[0] * (c[1] - a[1]) + c[0] * (a[1] - b[1]));
    const s = (p) => p[0] * p[0] + p[1] * p[1];
    return [(s(a) * (b[1] - c[1]) + s(b) * (c[1] - a[1]) + s(c) * (a[1] - b[1])) / d,
      (s(a) * (c[0] - b[0]) + s(b) * (a[0] - c[0]) + s(c) * (b[0] - a[0])) / d];
  };
  // interior angle at v between the directions to p and q, in degrees
  F.angleAt = (v, p, q) => {
    const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]);
    let d = Math.abs(a - b) / RAD;
    return d > 180 ? 360 - d : d;
  };
  // the corners of a regular polygon: n corners on a circle of radius r about c, the first at heading rot
  F.ngon = (c, r, n, rot = 90) => Array.from({ length: n }, (_, i) => F.polar(c, r, rot + 360 * i / n).map(r3));

  // ---------------------------------------------------------------- the snowflakes (hook)
  // Three six-armed flakes, arm tips 3 from the center at 90° + 60°k. Each has a small center hexagon of radius 0.5 and six
  // arms from its corners to the tips, with side branches of three designs: two short pairs (left), one long pair near the
  // tip (middle), small hexagonal plates on the arms (right).
  const TIP = 3;
  F.flake = (design, c) => {
    const paths = [];
    paths.push({ part: 'core', pts: F.ngon(c, 0.5, 6), closed: true });
    for (let k = 0; k < 6; k++) {
      const a = 90 + 60 * k;
      paths.push({ part: 'arm', pts: [F.polar(c, 0.5, a), F.polar(c, TIP, a)] });
      const pair = (at, len, spread) => {
        const p = F.polar(c, at, a);
        paths.push({ part: 'branch', pts: [F.polar(p, len, a + spread), p, F.polar(p, len, a - spread)] });
      };
      if (design === 'twig') { pair(1.3, 0.55, 45); pair(2.1, 0.5, 45); }
      else if (design === 'fern') { pair(2.0, 0.85, 50); pair(1.2, 0.3, 60); }
      else if (design === 'plate') {
        const p = F.polar(c, 1.6, a);
        paths.push({ part: 'branch', pts: F.ngon(p, 0.36, 6, a), closed: true });
        pair(2.45, 0.35, 60);
      }
    }
    return paths;
  };
  F.FLAKES = {
    designs: ['twig', 'fern', 'plate'],
    wide: { centers: [[-7, 0], [0, 0], [7, 0]], box: [-10.5, -4.3, 10.5, 3.6], note: [0, -3.75] },
    narrow: { centers: [[0, 7], [0, 0], [0, -7]], box: [-3.6, -11.8, 3.6, 10.2], note: [0, -11.0] },
    note: 'Our drawings, after Wilson Bentley’s photographs of snowflakes',
  };
  // the middle flake alone, and the hexagon through its tips: side 3, angles 120°, center (0, 0)
  F.HEX = {
    box: [-5, -4.4, 5, 4.4],
    tips: F.ngon([0, 0], TIP, 6),
    side: 3, angle: 120, center: [0, 0], r: TIP,
  };

  // ---------------------------------------------------------------- the triangle and the quadrilaterals
  F.TRI = { box: [-4, -2.6, 4, 2.6], pts: [[-2, -1.6], [2, -1.6], [0, r3(-1.6 + 2 * Math.sqrt(3))]], side: 4, angle: 60 };
  // rhombus: sides 3, angles 60° and 120°; rectangle 4 by 2; the square between them, side 1.6
  const RHOMBUS = [[-5.8, -1.3], [-2.8, -1.3], [-1.3, 1.298], [-4.3, 1.298]];
  const SQUARE0 = [[-5.8, -1.3], [-2.8, -1.3], [-2.8, 1.7], [-5.8, 1.7]];   // the "?" outline: four sides of 3, shown before the rhombus
  const RECT = [[1.5, -1], [5.5, -1], [5.5, 1], [1.5, 1]];
  const SQ = [[-0.7, -0.8], [0.9, -0.8], [0.9, 0.8], [-0.7, 0.8]];
  F.QUAD = {
    wide: { rhombus: RHOMBUS, square0: SQUARE0, rect: RECT, square: SQ, box: [-6.5, -2.4, 6.5, 2.4], rhBox: [-6.4, -2, -0.7, 2.4] },
    narrow: {
      rhombus: F.shift(RHOMBUS, [4.05, 3.2]), square0: F.shift(SQUARE0, [4.05, 3.2]), rect: F.shift(RECT, [-3.5, -3]),
      square: F.shift(SQ, [0, -0.3]), box: [-3, -4.9, 3, 5.4], rhBox: [-2.4, 1.2, 3.4, 5.6],
    },
    angles: [60, 120],
  };

  // ---------------------------------------------------------------- the family with 3 to 10 sides
  F.FAMILY = {
    ns: [3, 4, 5, 6, 7, 8, 9, 10], r: 1.15, nameDy: -1.5,
    wide: { centers: [[-4.8, 1.8], [-1.6, 1.8], [1.6, 1.8], [4.8, 1.8], [-4.8, -1.9], [-1.6, -1.9], [1.6, -1.9], [4.8, -1.9]], box: [-6.4, -3.75, 6.4, 3.1] },
    narrow: { centers: [[-1.6, 6.3], [1.6, 6.3], [-1.6, 2.1], [1.6, 2.1], [-1.6, -2.1], [1.6, -2.1], [-1.6, -6.3], [1.6, -6.3]], box: [-3.3, -8.1, 3.3, 7.6] },
  };
  F.MORPH = { box: [-4.4, -4.6, 4.4, 4.1], c: [0, 0], r: 3.5, nameAt: [0, -4.15] };

  // ---------------------------------------------------------------- the proof pentagon ABCDE
  // O (0, 0), r = 3.2; B at 90°, A at 162°, E at 234°, D at 306°, C at 18°: CH14.verts order (from 90°, counterclockwise)
  // is B, A, E, D, C. ∠1 = ∠OBC, ∠2 = ∠OCB, ∠3 = ∠OBA, ∠4 = ∠OCD. The apothem OG goes to side DE, G its midpoint.
  const PR = 3.2;
  const P = {};
  [['B', 90], ['A', 162], ['E', 234], ['D', 306], ['C', 18]].forEach(([nm, a]) => { P[nm] = F.polar([0, 0], PR, a).map(r3); });
  P.O = [0, 0];
  P.G = F.mid(P.D, P.E).map(r3);
  F.PENT = {
    r: PR, P, names: ['B', 'A', 'E', 'D', 'C'], order: ['A', 'B', 'C', 'D', 'E'],
    box: [-4.4, -3.6, 4.4, 4.05],
    corner: 108, central: 72, apothem: r3(PR * Math.cos(36 * RAD)),
  };
  // the counterexample beside it: the rhombus (sides 3, angles 60° and 120°) and the circle through three of its corners
  const RH2 = (c) => [[c[0] - 2.598, c[1]], [c[0], c[1] - 1.5], [c[0] + 2.598, c[1]], [c[0], c[1] + 1.5]].map((p) => p.map(r3));
  F.NEED = {
    wide: { rh: RH2([8.4, 0.3]), box: [-4.4, -3.6, 11.6, 4.05] },
    narrow: { rh: RH2([0, -6.2]), box: [-4.2, -8.4, 4.2, 4.05] },
  };
  F.NEED.circle = (rh) => { const c = F.circumcenter(rh[0], rh[1], rh[3]); return { c, r: F.dist(c, rh[0]) }; };

  // ---------------------------------------------------------------- your turn: the 4-by-2 rectangle in its circle
  F.YT = { box: [-3.4, -2.7, 3.4, 2.7], rect: [[-2, -1], [2, -1], [2, 1], [-2, 1]], r: Math.sqrt(5), w: 4, h: 2 };

  // ---------------------------------------------------------------- teaser: a turtle walks two sides of a pentagon
  F.TEASER = { box: [-5, -4.4, 5, 4.3], at: [-2.25, 3.097], heading: 0, cm: 10, turn: 72 };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
