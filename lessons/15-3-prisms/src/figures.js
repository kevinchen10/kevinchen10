// Figures for "Prisms": the colors, the worlds (3D coordinates, z up, x right, y away from the viewer at yaw 0) and the
// lesson's own numbers: the rock columns, the two parallel planes with the pentagon R and the line ℓ, the cube, the match box
// and its label, the pattern of six squares and two regular hexagons, Ollie and Alice's solids, and the booth of the teaser.
// Pure numbers are also exported for Node (module.exports) so the tests can pin them.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', light: '#BBBBBB',
    teal: '#5CD0B3',   // the bases: R, a prism's bases, a base's area
    peri: '#8C93F5',   // the lateral faces, the label, the lateral area (called violet in words)
    guess: '#FFFF00', truth: '#58C4DD',
  };
  const RAD = Math.PI / 180;
  // a regular n-gon of circumradius r in a horizontal plane (first corner at heading rot), as CH15.ngon draws it
  const ngon = (n, r, rot = 90, c = [0, 0, 0]) => [...Array(n).keys()].map((i) => {
    const a = (rot + 360 * i / n) * RAD;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]];
  });
  const ngonArea = (n, r) => (n / 2) * r * r * Math.sin(2 * Math.PI / n);

  // ---------------------------------------------------------------- the rock columns (hook) and the one column we study
  // right hexagonal prisms; the middle one is the tallest (it stands for some 60 feet) and stays as the column. The hexagons
  // are turned off the view's 30° grid (rot 75, 105), so no hidden lateral edge lines up behind a front one.
  const COL = { r: 1.2, h: 6, c: [0, 0.6, 0], rot: 75 };
  const COLUMNS = [
    { c: [-2.8, 0, 0], r: 1.2, h: 5.2, rot: 105 },
    { c: COL.c, r: COL.r, h: COL.h, rot: COL.rot },
    { c: [2.8, -0.2, 0], r: 1.2, h: 4.5, rot: 75 },
  ];
  // a prism whose bases have n sides: n lateral faces, n + 2 faces, 3n edges, 2n vertices
  const count = (n) => ({ faces: n + 2, edges: 3 * n, vertices: 2 * n, lateral: n });
  // the column's edges as the lesson counts them: around the bottom, around the top, then the lateral edges
  const COL_EDGES = [
    ...[0, 1, 2, 3, 4, 5].map((i) => [i, (i + 1) % 6]),
    ...[0, 1, 2, 3, 4, 5].map((i) => [6 + i, 6 + (i + 1) % 6]),
    ...[0, 1, 2, 3, 4, 5].map((i) => [i, 6 + i]),
  ];

  // ---------------------------------------------------------------- the recipe: planes A and B, the region R, the line ℓ
  const RC = {
    H: 4,                                   // plane A is z = 0, plane B is z = H
    R: ngon(5, 1.6, 90, [-1, 0, 0]),        // the pentagon R in plane A
    L0: [2.5, -1.5, 0],                     // where ℓ crosses plane A (outside R)
    lean: [1.5, 0],                         // where ℓ crosses plane B, as an offset (a, b) from straight above L0
    disk: 2,                                // the drag keeps the offset within 2 of straight up
    spots: { upright: [0, 0], lean: [1.5, 0.5] },
    patch: { a: [-4.5, 5], b: [-3.8, 3.8] },
    // on a narrow stage the plane patches are smaller, so the prism and ℓ fill more of the picture
    patchNarrow: { a: [-3.6, 4.8], b: [-2.6, 2.6] },
    sway: [-1, 1],                          // the other lean the lateral faces pass through (a parallelogram at every lean)
  };
  const areaR = ngonArea(5, 1.6);
  // ℓ's direction for an offset (a, b): from L0 to its crossing with plane B
  const vecOf = (ab) => [ab[0], ab[1], RC.H];
  // ℓ misses R: the point of ℓ in plane A (L0) lies outside R, and the line rises out of plane A
  const insidePoly = (P, q) => {
    let inside = false;
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, yi] = P[i], [xj, yj] = P[j];
      if ((yi > q[1]) !== (yj > q[1]) && q[0] < (xj - xi) * (q[1] - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };
  // sample points of R whose traces show the slide: the corners, a smaller pentagon inside, and the center
  const RC_C = [-1, 0, 0];
  const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const TRACE_PTS = [...RC.R, ...RC.R.map((p, i) => lerp3(RC_C, lerp3(p, RC.R[(i + 1) % 5], 0.5), 0.55)), RC_C];

  // ---------------------------------------------------------------- right and oblique, side by side
  const RO = { upright: { c: [-3, 0, 0], vec: [0, 0, 4] }, oblique: { c: [1.6, 0, 0], vec: [1.5, 0, 4] }, r: 1.6 };

  // ---------------------------------------------------------------- the cube (a prism three ways)
  const CUBE = { corner: [-1.5, -1.5, 0], e: 3 };

  // ---------------------------------------------------------------- the match box and its label
  // the label covers the six lateral faces from bottom to top (it is wrapped just outside them); the hexagons turn at 75°
  const BOX = { r: 1.2, h: 7, label: [0, 7], rot: 75 };
  // the label's panels are as wide as a side of the hexagon (a regular hexagon's side equals its radius)
  const labelStrip = { panels: 6, w: BOX.r, h: BOX.label[1] - BOX.label[0] };

  // ---------------------------------------------------------------- the pattern: six squares and two regular hexagons
  // A right hexagonal prism of side s lying on its bottom lateral face lat4 (in the plane z = 0); its bases stand in the
  // planes y = Y0 and y = Y0 + s. Unfolded, the strip of squares runs from x = -4.5 to 4.5 with lat4 third from the left,
  // and the hexagons hang from lat4's two other edges.
  const PAT = { s: 1.5 };
  PAT.cx = -0.75; PAT.y0 = -0.75; PAT.cz = PAT.s * Math.sqrt(3) / 2;
  PAT.base = [0, 1, 2, 3, 4, 5].map((i) => [PAT.cx + PAT.s * Math.cos(60 * i * RAD), PAT.y0, PAT.cz + PAT.s * Math.sin(60 * i * RAD)]);
  PAT.vec = [0, PAT.s, 0];
  PAT.hinges = { lat3: ['lat4', 4, 10], lat2: ['lat3', 3, 9], lat5: ['lat4', 5, 11], lat0: ['lat5', 0, 6], lat1: ['lat0', 1, 7], base: ['lat4', 4, 5], top: ['lat4', 10, 11] };
  PAT.squares = ['lat3', 'lat2', 'lat4', 'lat5', 'lat0', 'lat1'];
  const hexArea = (s) => 6 * (s * s / 4) * Math.sqrt(3);        // six equilateral triangles of side s
  const lateralArea = (s) => 6 * s * s;
  const totalArea = (s) => lateralArea(s) + 2 * hexArea(s);    // 6s² + 3√3 s²
  const totalPerS2 = totalArea(1);                             // ≈ 11.196

  // ---------------------------------------------------------------- your turn: the triangular prism and the four triangles
  const YT = { side: 2.5, h: 3, gap: 5 };
  YT.r = YT.side / Math.sqrt(3);
  // the triangles turn at 75° and the view looks down from pitch 32, so all three lateral edges and both triangles show
  YT.rot = 75; YT.pitch = 32;
  YT.prism = { base: ngon(3, YT.r, YT.rot, [-YT.gap / 2, 0, 0]), vec: [0, 0, YT.h] };
  YT.pyramid = { base: ngon(3, YT.r, YT.rot, [YT.gap / 2, 0, 0]), apex: [YT.gap / 2, 0, YT.h] };

  // ---------------------------------------------------------------- the teaser: the telephone booth, 3 by 3 by 7 feet
  const BOOTH = { corner: [-1.5, -1.5, 0], dims: [3, 3, 7], people: 22 };

  const FIG = { K, ngon, ngonArea, COL, COLUMNS, count, COL_EDGES, RC, areaR, vecOf, insidePoly, TRACE_PTS, RO, CUBE, BOX, labelStrip,
    PAT, hexArea, lateralArea, totalArea, totalPerS2, YT, BOOTH };
  if (typeof module !== 'undefined' && module.exports) { module.exports = FIG; return; }
  root.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
