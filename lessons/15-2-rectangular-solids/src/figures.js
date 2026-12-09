// Figures for "Rectangular Solids": the colors, the worlds (3D coordinates, z up, x right, y away from the viewer at yaw 0)
// and the lesson's own numbers: the broom closet and the skis, the brick, the box ABCDEFGH that the learner turns and
// stretches, the cube it becomes, and the cube with edge 5. Pure numbers are also exported for Node (module.exports) so the
// tests can pin them.
(function (root) {
  const K = {
    text: '#FFFFFF', muted: '#888888', light: '#BBBBBB',
    lav: '#C08CE8',    // the length l
    pink: '#EE8FC6',   // the width w
    gold: '#F0AC5F',   // the height h
    teal: '#5CD0B3',   // a face's diagonal: the bottom's diagonal y (AC), CH in the your turn
    peri: '#8C93F5',   // a diagonal of the solid: x, AG, BH, CE, DF, the closet's diagonal (called violet in words)
    guess: '#FFFF00', truth: '#58C4DD',
  };
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const len = (a) => Math.hypot(a[0], a[1], a[2]);
  const unit = (a) => mul(a, 1 / len(a));
  const diag = (l, w, h) => Math.sqrt(l * l + w * w + h * h);

  // ---------------------------------------------------------------- the closet and the skis (feet)
  // the closet: 2 ft wide (x), 3 ft deep (y), 6 ft high (z); its front face (y = 0) is the doorway
  const CLOSET = { corner: [0, 0, 0], dims: [2, 3, 6] };
  const SKI = 6 + 10 / 12;                       // 6 ft 10 in
  const WALL = Math.hypot(3, 6);                 // the side wall's diagonal: √45 ≈ 6.708 ft
  const BACKWALL = Math.hypot(2, 6);             // the back wall's diagonal: √40 = 2√10 ≈ 6.325 ft (guide only)
  const ROOM = diag(2, 3, 6);                    // the closet's diagonal: √49 = 7 ft
  const inches = (ft) => ft * 12;
  const tooLong = inches(SKI - WALL);            // 1.5 in
  const spare = inches(ROOM - SKI);              // 2 in
  // three placements of the skis: [foot, top]
  const SKI_AT = {
    // standing upright just right of the closet
    stand: [[3.1, 1.5, 0], [3.1, 1.5, SKI]],
    // leaning corner to corner across the left wall (x = 0.1), from its bottom front corner toward its top back corner
    wall: [[0.1, 0, 0], add([0.1, 0, 0], mul(unit([0, 3, 6]), SKI))],
    // along the closet's diagonal, from the bottom front left corner toward the top back right corner
    diag: [[0, 0, 0], mul(unit([2, 3, 6]), SKI)],
  };
  // where the left wall's diagonal ends (the top back corner of that wall)
  const WALL_TOP = [0.1, 3, 6];

  // ---------------------------------------------------------------- the brick
  const BRICK = { corner: [-4, -2, -1.25], dims: [8, 4, 2.5] };

  // ---------------------------------------------------------------- the box ABCDEFGH
  // A is the corner; B = A + l x, D = A + w y, E = A + h z. Centered near the origin, so a turning view keeps it in frame.
  const BOX = { corner: [-2, -1.5, -1], dims: [4, 3, 2] };
  // the drag: length 3 to 7, height 2.5 to 5 (the box first grows from height 2 to 2.5), width 3. With the height never below
  // 2.5, no reachable box has the closet's sizes 6, 3 and 2.
  const STRETCH = { l: [3, 7], h: [2.5, 5], h0: 2.5, w: 3, spots: { l6: 6, h4: 4 } };
  const CUBE = 3;
  // the four diagonals' end vertices
  const DIAGS = [['A', 'G'], ['B', 'H'], ['C', 'E'], ['D', 'F']];
  // the box's vertices for corner c and dims [l, w, h], in the order A..H
  const OFF = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
  const boxVerts = (c, d) => OFF.map((m) => [c[0] + m[0] * d[0], c[1] + m[1] * d[1], c[2] + m[2] * d[2]]);
  const NAMES = 'ABCDEFGH'.split('');
  const vert = (c, d, name) => boxVerts(c, d)[NAMES.indexOf(name)];
  // two vertices are opposite when no face holds both: they differ in all three coordinates
  const opposite = (name) => {
    const m = OFF[NAMES.indexOf(name)], o = [1 - m[0], 1 - m[1], 1 - m[2]];
    return NAMES[OFF.findIndex((q) => q[0] === o[0] && q[1] === o[1] && q[2] === o[2])];
  };
  // the faces through a vertex (names of the box's faces)
  const facesAt = (name) => {
    const m = OFF[NAMES.indexOf(name)];
    return [m[2] ? 'top' : 'bottom', m[1] ? 'back' : 'front', m[0] ? 'right' : 'left'];
  };
  // the edges of a box, counted as the lesson counts them: around the bottom, around the top, standing up
  const EDGE_ORDER = ['AB', 'BC', 'CD', 'DA', 'EF', 'FG', 'GH', 'HE', 'AE', 'BF', 'CG', 'DH'];

  // ---------------------------------------------------------------- the cube with edge 5 (your turn)
  const YT = { e: 5, corner: [-2.5, -2.5, -2.5] };
  const ytBH = YT.e * Math.sqrt(3);            // 5√3 ≈ 8.66
  const ytCH = YT.e * Math.sqrt(2);            // 5√2 ≈ 7.07

  // ---------------------------------------------------------------- the teaser: three six-sided columns (our line art)
  const COLUMNS = [{ c: [-2.2, 0.4, 0], r: 0.95, h: 7.2 }, { c: [0, -0.4, 0], r: 1, h: 9 }, { c: [2.2, 0.5, 0], r: 0.9, h: 6.2 }];

  const FIG = { K, diag, CLOSET, SKI, WALL, BACKWALL, ROOM, inches, tooLong, spare, SKI_AT, WALL_TOP, BRICK, BOX, STRETCH, CUBE, DIAGS,
    boxVerts, vert, opposite, facesAt, EDGE_ORDER, NAMES, YT, ytBH, ytCH, COLUMNS };
  if (typeof module !== 'undefined' && module.exports) { module.exports = FIG; return; }
  root.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
