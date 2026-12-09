// Line art and numbers for "The Perimeter of a Regular Polygon": the robot turtle's pentagon walk, the regular pentagon
// ABCDE of the derivation (radius 10 cm), the number line for the held guess, the regular hexagon LBSTER (radius 7), the
// doubling table's values, the your-turn polygons and the teaser's net of twenty triangles. Everything here is plain data
// and pure maths, so it also loads in Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: polygons, sides, points, names and N white; the turtle's trail and every
// perimeter pink; radii gold; the apothem teal; the central angle and its half lavender; circles and notes gray.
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
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  const sinD = (d) => Math.sin(d * RAD);
  // the lesson's formulas: N = n sin(180°/n), ρ = 2Nr, s = 2r sin(180°/n)
  F.N = (n) => n * sinD(180 / n);
  F.rho = (n, r) => 2 * F.N(n) * r;
  F.side = (n, r) => 2 * r * sinD(180 / n);
  // a number to dp places, as a string with a Unicode minus
  F.fix = (x, dp) => { const s = (Math.round(x * 10 ** dp) / 10 ** dp).toFixed(dp); return s.replace('-', '−'); };

  // ---------------------------------------------------------------- the turtle's walk (hook)
  // move 10 cm, turn right 72°, five times: 1 cm is drawn as 0.45 units, so each side is 4.5. It starts at the top left
  // heading east and walks clockwise; the pentagon's center is (0, 0) and its radius 3.828.
  const T0 = [-2.25, 3.097];
  const corners = [T0];
  for (let k = 1; k < 5; k++) corners.push(F.polar(corners[k - 1], 4.5, -72 * (k - 1)).map(r3));
  F.TURTLE = {
    start: T0, heading: 0, cm: 10, turn: 72, unit: 0.45, corners,
    box: [-6, -4.6, 6, 4.4],
    hookBox: [-5.4, 1.3, 0.9, 4.9],
    note: 'Our drawing, standing in for a photograph of a General Turtle robot',
  };
  // the turn at corner k (k = 1 … 5; corner 5 is the start) swings the heading from −72(k − 1)° to −72k°
  F.TURTLE.turnAt = (k) => ({ at: corners[k % 5], from: -72 * (k - 1), to: -72 * k });

  // ---------------------------------------------------------------- the derivation pentagon ABCDE
  // O (0, 0), radius 3.4 stands for 10 cm. D at 90°, then clockwise C, B, A, E; side AB at the bottom; G (0, −2.751) is
  // the foot of the apothem from O to AB.
  const PR = 3.4;
  const P = { O: [0, 0] };
  [['D', 90], ['E', 162], ['A', 234], ['B', 306], ['C', 18]].forEach(([nm, a]) => { P[nm] = F.polar([0, 0], PR, a).map(r3); });
  P.G = F.mid(P.A, P.B).map(r3);
  F.PENT = {
    r: PR, P, cm: 10,
    names: ['D', 'E', 'A', 'B', 'C'],          // in CH14.verts order (from 90°, counterclockwise)
    box: [-4.6, -4, 4.6, 4.4],
    zoom: [-3.6, -3.75, 3.6, 3.9],             // the sine steps: a little closer, but the whole pentagon stays in view (no sides running under the text)
    side: F.side(5, 10),                       // the side of a regular pentagon with radius 10 cm, in cm (11.76)
  };
  // the number line under it: 0 to 100 cm, c at x = −4 + 0.08c on y = −5.1
  F.LINE = { y: -5.1, at: -4, unit: 0.08, span: [0, 100], truth: 58.78, tol: 5 };
  F.LINE.x = (c) => [F.LINE.at + F.LINE.unit * c, F.LINE.y];
  F.PENT.boxLine = [-4.6, -6.05, 4.6, 4.4];

  // ---------------------------------------------------------------- the regular hexagon LBSTER, radius 7
  const HR = 3.4;
  const H = { O: [0, 0] };
  [['B', 90], ['L', 150], ['R', 210], ['E', 270], ['T', 330], ['S', 30]].forEach(([nm, a]) => { H[nm] = F.polar([0, 0], HR, a).map(r3); });
  F.HEX = { r: HR, P: H, names: ['B', 'L', 'R', 'E', 'T', 'S'], radius: 7, box: [-4.4, -4, 4.4, 4] };

  // ---------------------------------------------------------------- doubling: 5, 10, 20, 40 sides in a circle of radius 10
  F.DOUBLE = { r: 3.4, radius: 10, stops: [5, 10, 20, 40], box: [-4.4, -4, 4.4, 4] };
  F.DOUBLE.row = (n) => ({ n, a: 180 / n, N: F.N(n), p: F.rho(n, 10) });
  // the gains between rows, from the rounded perimeters shown: 3.02, 0.77, 0.20
  F.DOUBLE.gains = () => {
    const ps = F.DOUBLE.stops.map((n) => Number(F.fix(F.rho(n, 10), 2)));
    return ps.slice(1).map((p, i) => F.fix(p - ps[i], 2));
  };

  // ---------------------------------------------------------------- your turn: three polygons, drawn to one scale after the pick
  // radius 4 is drawn as 1 unit
  F.YT = {
    items: [{ id: 'a', n: 50, r: 4 }, { id: 'b', n: 200, r: 4 }, { id: 'c', n: 50, r: 12 }],
    scale: 0.25,
    wide: { centers: [[-6, 0], [-1.6, 0], [3.6, 0]], box: [-7.6, -4.6, 7.6, 3.4] },
    narrow: { centers: [[-1.6, 4.4], [1.6, 4.4], [0, -1.6]], box: [-3.4, -6.2, 3.4, 6] },
  };
  F.YT.items.forEach((it) => { it.rho = F.rho(it.n, it.r); });

  // ---------------------------------------------------------------- teaser: a flat net of twenty equilateral triangles
  // a strip of ten (five up, five down) with five more on its upper edge and five under its lower edge; edge 1.2
  const e = 1.2, h = r3(e * Math.sqrt(3) / 2), x0 = -3.3, yb = r3(-h / 2), yt = r3(h / 2);
  const tris = [];
  for (let k = 0; k < 5; k++) {
    const b0 = x0 + k * e, t0 = x0 + (k + 0.5) * e;
    tris.push([[b0, yb], [b0 + e, yb], [t0, yt]]);                 // up, in the strip
    tris.push([[t0, yt], [t0 + e, yt], [b0 + e, yb]]);             // down, in the strip
    tris.push([[t0, yt], [t0 + e, yt], [t0 + e / 2, yt + h]]);     // up, on top
    tris.push([[b0, yb], [b0 + e, yb], [b0 + e / 2, yb - h]]);     // down, underneath
  }
  F.TEASER = {
    tris: tris.map((t) => t.map((p) => p.map(r3))), box: [-4.2, -2.7, 4.2, 2.2], note: [0, -2.3],
    noteText: 'A plain net standing in for Buckminster Fuller’s world map',
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
