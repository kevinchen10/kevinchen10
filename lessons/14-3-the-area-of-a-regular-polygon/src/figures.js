// Line art and numbers for "The Area of a Regular Polygon": the net of twenty equilateral triangles that stands in for
// Buckminster Fuller's world map, our own icosahedron drawing, the three regular polygons whose area formulas are known,
// the derivation pentagon ABCDE (radius 10 cm, as in the perimeter lesson), the square WRAT, the doubling table, the square
// and hexagonal windows and the teaser's nested rectangles. Everything here is plain data and pure maths, so it also loads
// in Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: polygons, sides s, points, names and M white; radii and r gold; the
// apothem h teal; the half central angle lavender; the perimeter ρ pink; every area α and its fill violet; boards and notes gray.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', dark: '#4a4a4a', gold: '#f0ac5f', teal: '#5cd0b3', lav: '#c08ce8', pink: '#ee8fc6',
    peri: '#8c93f5', guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r3 = (v) => { const r = Math.round(v * 1000) / 1000; return Object.is(r, -0) ? 0 : r; };
  F.r3 = r3;
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  const sinD = (d) => Math.sin(d * RAD), cosD = (d) => Math.cos(d * RAD);
  // the lesson's formulas: M = n sin(180°/n) cos(180°/n), α = Mr², the apothem h = r cos(180°/n), the side s = 2r sin(180°/n)
  F.M = (n) => n * sinD(180 / n) * cosD(180 / n);
  F.area = (n, r) => F.M(n) * r * r;
  F.apothem = (n, r) => r * cosD(180 / n);
  F.side = (n, r) => 2 * r * sinD(180 / n);
  // the vertices of a regular polygon, vertex 0 at heading rot, counterclockwise
  F.ngon = (c, r, n, rot = 90) => Array.from({ length: n }, (_, i) => F.polar(c, r, rot + 360 * i / n).map(r3));
  // a number to dp places, as a string with a Unicode minus
  F.fix = (x, dp) => { const s = (Math.round(x * 10 ** dp) / 10 ** dp).toFixed(dp); return s.replace('-', '−'); };

  // ---------------------------------------------------------------- the map: a net of twenty equilateral triangles
  // a strip of ten (five up, five down) from x = −6.6, with five more on its upper edge and five under its lower edge; edge 1.4
  const e = 1.4, th = r3(e * Math.sqrt(3) / 2), x0 = -6.6, yb = r3(-th / 2), yt = r3(th / 2);
  const tris = [];
  for (let k = 0; k < 5; k++) {
    const b0 = x0 + k * e, t0 = x0 + (k + 0.5) * e;
    tris.push({ row: 1, pts: [[b0, yb], [b0 + e, yb], [t0, yt]] });                // up, in the strip
    tris.push({ row: 1, pts: [[t0, yt], [t0 + e, yt], [b0 + e, yb]] });            // down, in the strip
    tris.push({ row: 0, pts: [[t0, yt], [t0 + e, yt], [t0 + e / 2, yt + th]] });   // up, on top
    tris.push({ row: 2, pts: [[b0, yb], [b0 + e, yb], [b0 + e / 2, yb - th]] });   // down, underneath
  }
  tris.forEach((t) => { t.pts = t.pts.map((p) => p.map(r3)); });
  // drawn row by row: the top row, the strip, the bottom row, each from left to right
  const order = [0, 1, 2].flatMap((row) => tris.filter((t) => t.row === row));
  F.MAP = {
    e, cm: 10, tris: order.map((t) => t.pts),
    // the face that carries the "10 cm" label and the one that flashes with the solid: the top face over the middle
    face: 2,
    note: 'A plain net standing in for Buckminster Fuller’s world map',
    noteAt: [-2.75, -2.45],
    wide: { box: [-7, -3.1, 7, 2.4], solid: { c: [4.6, -0.2], r: 1.8 } },
    narrow: { box: [-6.8, -6.3, 1.3, 2.3], solid: { c: [-2.75, -4.4], r: 1.7 } },
    // the guess: the net and the number line of square centimeters under it
    qbox: [-7, -4.5, 2.3, 2.3],
  };
  // one triangle's area, (s²/4)√3 with s = 10, and the map's
  F.MAP.one = 25 * Math.sqrt(3);
  F.MAP.total = 20 * F.MAP.one;
  // the number line: 0 to 2000 cm², c at x = −6.4 + 0.00365c on y = −3
  F.MLINE = { y: -3.6, at: -6.4, unit: 0.00365, span: [0, 2000], truth: F.MAP.total, tol: 60 };
  F.MLINE.x = (c) => [F.MLINE.at + F.MLINE.unit * c, F.MLINE.y];
  // the face used in resolve, with its center and radius 10/√3 (drawn: e/√3)
  {
    const t = F.MAP.tris[F.MAP.face];
    const c = [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3].map(r3);
    F.MAP.faceC = c;
    F.MAP.faceBox = [c[0] - 1.5, c[1] - 1.2, c[0] + 1.5, c[1] + 1.4];
  }

  // ---------------------------------------------------------------- our icosahedron, in orthographic view
  // twelve vertices (0, ±1, ±φ), (±1, ±φ, 0), (±φ, 0, ±1); edges join vertices 2 apart. Turned 18° about the x axis and
  // 24° about the y axis; an edge is drawn solid when one of its two faces looks toward the viewer, else gray and dashed.
  {
    const phi = (1 + Math.sqrt(5)) / 2;
    const V = [];
    for (const a of [-1, 1]) for (const b of [-1, 1]) { V.push([0, a, b * phi]); V.push([a, b * phi, 0]); V.push([b * phi, 0, a]); }
    const rx = 18 * RAD, ry = 24 * RAD;
    const turn = ([x, y, z]) => {
      const y1 = y * Math.cos(rx) - z * Math.sin(rx), z1 = y * Math.sin(rx) + z * Math.cos(rx);
      return [x * Math.cos(ry) + z1 * Math.sin(ry), y1, -x * Math.sin(ry) + z1 * Math.cos(ry)];
    };
    const T = V.map(turn), R = Math.hypot(1, phi);
    const d = (i, j) => Math.hypot(T[i][0] - T[j][0], T[i][1] - T[j][1], T[i][2] - T[j][2]);
    const edges = [], faces = [];
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(d(i, j) - 2) < 1e-6) edges.push([i, j]);
    for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
      if ([d(i, j), d(j, k), d(i, k)].every((x) => Math.abs(x - 2) < 1e-6)) faces.push([i, j, k]);
    }
    const front = faces.map((f) => f.reduce((s, i) => s + T[i][2], 0) > 0);
    const vis = edges.map(([i, j]) => faces.some((f, fi) => front[fi] && f.includes(i) && f.includes(j)));
    // the front face nearest the viewer flashes with the net's face
    let best = -1, bz = -Infinity;
    faces.forEach((f, fi) => { const z = f.reduce((s, i) => s + T[i][2], 0); if (z > bz) { bz = z; best = fi; } });
    F.SOLID = {
      unit: T.map(([x, y]) => [x / R, y / R]),      // the vertices on a circle of radius 1 (the circumscribed sphere)
      edges, faces, vis, frontFace: faces[best],
      count: { edges: edges.length, faces: faces.length, front: front.filter(Boolean).length },
    };
    F.SOLID.at = (c, r) => F.SOLID.unit.map(([x, y]) => [r3(c[0] + r * x), r3(c[1] + r * y)]);
  }

  // ---------------------------------------------------------------- the regular polygons with known area formulas
  F.KNOWN = {
    wide: { centers: [[-4.3, 0.1], [0, 0.1], [4.3, 0.1]], under: -2.15, box: [-6.3, -2.7, 6.3, 2.2] },
    narrow: { centers: [[0, 4.5], [0, 0.4], [0, -3.7]], under: -1.95, box: [-2.4, -6.1, 2.4, 6.4] },
    shapes: [{ n: 3, r: 3 / Math.sqrt(3) }, { n: 4, r: 2.6 / Math.sqrt(2) }, { n: 5, r: 1.6 }],
  };

  // ---------------------------------------------------------------- the derivation pentagon ABCDE
  // O (0, 0), radius 3.4 stands for 10 cm. D at 90°, then clockwise C, B, A, E; side AB at the bottom; G (0, −2.751) is
  // the foot of the apothem from O to AB.
  const PR = 3.4;
  const P = { O: [0, 0] };
  [['D', 90], ['E', 162], ['A', 234], ['B', 306], ['C', 18]].forEach(([nm, a]) => { P[nm] = F.polar([0, 0], PR, a).map(r3); });
  P.G = F.mid(P.A, P.B).map(r3);
  F.PENT = {
    r: PR, P, cm: 10,
    ring: ['D', 'C', 'B', 'A', 'E'],             // clockwise from the top, as drawn
    box: [-4.6, -4, 4.6, 4.4],
    zoom: [-3.6, -3.75, 3.6, 3.9],
    // the sample triangle of the Triangle Area Theorem, under the pentagon
    sample: { pts: [[-1.1, -5.75], [1.3, -5.75], [0.35, -4.45]], foot: [0.35, -5.75], text: [0.1, -6.3] },
    boxNeed: [-4.6, -6.75, 4.6, 4.4],
    h: PR * Math.cos(36 * RAD),                  // OG on the drawing (2.751)
    area: F.area(5, 10),                         // the turtle's pentagon, in cm² (237.76)
  };
  // the number line under it: 0 to 400 cm², c at x = −4 + 0.02c on y = −5.1
  F.PLINE = { y: -5.1, at: -4, unit: 0.02, span: [0, 400], truth: F.PENT.area, tol: 20 };
  F.PLINE.x = (c) => [F.PLINE.at + F.PLINE.unit * c, F.PLINE.y];
  F.PENT.boxLine = [-4.6, -6.05, 4.6, 4.4];

  // ---------------------------------------------------------------- the square WRAT with side 6 and center H
  F.SQ = {
    P: { H: [0, 0], W: [-2.4, 2.4], R: [2.4, 2.4], A: [2.4, -2.4], T: [-2.4, -2.4] },
    side: 6, box: [-3.6, -3.4, 3.6, 3.6],
    M: F.M(4), area: F.area(4, 3 * Math.sqrt(2)),
  };

  // ---------------------------------------------------------------- doubling: 5, 10, 20, 40 sides in a circle of radius 10
  F.DOUBLE = { r: 3.4, radius: 10, stops: [5, 10, 20, 40], box: [-4.4, -4, 4.4, 4] };
  F.DOUBLE.row = (n) => ({ n, M: F.M(n), a: F.area(n, 10) });
  // the gains between rows, from the rounded areas shown: 56.13, 15.13, 3.85
  F.DOUBLE.gains = () => {
    const as = F.DOUBLE.stops.map((n) => Number(F.fix(F.area(n, 10), 2)));
    return as.slice(1).map((a, i) => F.fix(a - as[i], 2));
  };

  // ---------------------------------------------------------------- the windows
  // the square window (side 5 stands for one yard) and the regular hexagonal window (radius 3, a corner up); each is
  // boarded by joining the midpoints of its sides
  const win = (c, s) => {
    const h = s / 2;
    const corners = [[c[0] - h, c[1] + h], [c[0] + h, c[1] + h], [c[0] + h, c[1] - h], [c[0] - h, c[1] - h]].map((p) => p.map(r3));
    const mids = corners.map((p, i) => F.mid(p, corners[(i + 1) % 4]).map(r3));
    return { c, s, corners, mids };
  };
  const hexWin = (c, r) => {
    const corners = F.ngon(c, r, 6, 90);
    const mids = corners.map((p, i) => F.mid(p, corners[(i + 1) % 6]).map(r3));
    return { c, r, corners, mids, small: r * Math.cos(30 * RAD) };
  };
  F.WIN = {
    wide: { sq: win([-4, 0], 5), hex: hexWin([4, 0], 3), box: [-7.2, -3.3, 7.2, 3.3], sqBox: [-7.2, -3.3, -0.8, 3.3] },
    narrow: { sq: win([0, 3.7], 5), hex: hexWin([0, -3.3], 3), box: [-3.4, -6.5, 3.4, 6.8], sqBox: [-3.4, 0.7, 3.4, 6.8] },
    share: 0.75,
  };

  // ---------------------------------------------------------------- teaser: pictures inside pictures
  // each rectangle 0.62 times the one before, closing in on the point (1.4, −0.4)
  {
    const P0 = [1.4, -0.4], w = 7, hgt = 4.6;
    const rects = [];
    let x0 = -3.5, y0 = -2.3, ww = w, hh = hgt;
    for (let k = 0; k < 8; k++) {
      rects.push([[x0, y0], [x0 + ww, y0], [x0 + ww, y0 + hh], [x0, y0 + hh]].map((p) => p.map(r3)));
      x0 = P0[0] + (x0 - P0[0]) * 0.62; y0 = P0[1] + (y0 - P0[1]) * 0.62; ww *= 0.62; hh *= 0.62;
    }
    F.TEASER = { rects, box: [-4, -2.8, 4, 2.8] };
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
