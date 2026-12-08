// Line art and world constants for "Rectangles, Rhombuses, and Squares": the portrait of gray squares, the rectangle,
// the slanted parallelogram, the rhombus, the square, the crossing perpendicular diagonals, rectangle JAME, the small
// marked figures (HUD, for the names and the takeaway) and the teaser's triangle.
// Line art is stroke-only and white, 2 px, drawn on with Create; the only filled art is the portrait, in six neutral grays.
// World units, y up. Pure numbers live in FIG.W so the tests can read them.
(function (root) {
  const { PathMob, Line, Create, FadeIn, LaggedStart, AnimGroup } = E;
  const K = {
    text: '#ffffff', muted: '#888888', dim: '#555555', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3', lav: '#c08ce8', violet: '#8c93f5',
  };
  const F = { K };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.lerp = (a, b, t) => a + (b - a) * t;
  F.lerpPt = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.dist = dist;

  // ---------------------------------------------------------------- the world
  const W = {
    // the portrait: 12 columns by 16 rows of cells 0.5 wide, centered at the origin (6 by 8); one digit per cell, 0 darkest
    PORTRAIT: {
      cols: 12, rows: 16, cell: 0.5,
      grays: ['#2a2a2a', '#4d4d4d', '#707070', '#929292', '#b5b5b5', '#d8d8d8'],
      table: [
        '222200002222',
        '222000000222',
        '220000000022',
        '220034430022',
        '203455554302',
        '203244442302',
        '203414414302',
        '223455554322',
        '223455354322',
        '222454344222',
        '222445443222',
        '222341143222',
        '222244442222',
        '222223322222',
        '221112211122',
        '211111111112',
      ],
      // the cell that lifts out: on the cheek, row 9 from the top, column 4 from the left
      lift: [9, 4],
    },
    // the lifted square, enlarged: where it sits beside the picture (below it on a phone), and its side
    TILE: { wide: { c: [6.4, 0.6], side: 2.6, box: [-3.4, -4.4, 8.0, 4.4] }, narrow: { c: [0, -6.4], side: 2.4, box: [-3.4, -7.9, 3.4, 4.4] } },
    // rectangle ABCD: AB = 6, AD = 3.6, AC = DB = 7.0; B slides along AB's line (x 0 to 4.2), D straight up from A (y −0.4 to 2.6)
    RECT: { A: [-3, -1.8], B: [3, -1.8], C: [3, 1.8], D: [-3, 1.8] },
    RECT_RANGE: { B: [0, 4.2], D: [-0.4, 2.6] },
    RECT_BOX: [-3.8, -2.6, 4.6, 3.0],
    RECT_TIGHT: [-3.5, -2.2, 3.5, 2.2],
    // shapes a rectangle passes through while its sides stay parallel in pairs (the guess's reveal)
    RECT_MORPH: [{ B: [1.2, -1.8], C: [1.2, 2.4], D: [-3, 2.4] }, { B: [4.0, -1.8], C: [4.0, -0.2], D: [-3, -0.2] }],
    // the slanted parallelogram of the last two lessons: AC = 7.2, DB = 5.0
    SLANT: { A: [-3, -1.6], B: [2, -1.6], C: [3.4, 1.8], D: [-1.6, 1.8] },
    SLANT_BOX: [-3.6, -2.2, 4.0, 2.4],
    // rhombus ABCD: every side 3.5, ∡A = 55°; the diagonals cross at E (0.154, 0.034); D swings about A, ∡A from 35° to 125°
    RHOM: { A: [-2.6, -1.4], B: [0.9, -1.4], C: [2.908, 1.467], D: [-0.592, 1.467] },
    RHOM_E: [0.154, 0.034],
    RHOM_SIDE: 3.5,
    HINGE: [35, 125],
    RHOM_BOX: [-5.0, -2.0, 4.0, 2.4],
    RHOM_TIGHT: [-3.2, -2.0, 3.5, 2.0],
    // ∡A of the shapes the rhombus passes through while its sides stay equal (the guess's reveal)
    RHOM_MORPH: [90, 40],
    // the square: side 3.6, centered at the origin
    SQUARE: { A: [-1.8, -1.8], B: [1.8, -1.8], C: [1.8, 1.8], D: [-1.8, 1.8] },
    SQUARE_BOX: [-2.6, -2.6, 2.6, 2.6],
    // two perpendicular diagonals crossing at E (0, 0): AC across (A on the left), BD upright (B below); a rhombus to start
    CROSS: { at: [0, 0], a: { deg: 180, ea: 3, ec: 3 }, b: { deg: 270, eb: 1.8, ed: 1.8 }, range: { a: [0.8, 4.0], b: [0.8, 2.6] } },
    CROSS_BOX: [-4.4, -3, 4.4, 3],
    // rectangle JAME, on the scale 0.3 to 1: JA = 10, JE = 24, JS = 13 (so JM = AE = 26); its diagonals meet at S
    JAME: { J: [-3.6, 1.5], A: [-3.6, -1.5], M: [3.6, -1.5], E: [3.6, 1.5] },
    JAME_S: [0, 0],
    JAME_SCALE: 0.3,
    JAME_BOX: [-4.6, -2.4, 4.6, 2.4],
    // the teaser: an equilateral triangle, side 6; its midsegments cut it into four small triangles
    TRI: { P: [-3, -2.6], Q: [3, -2.6], R: [0, 2.596] },
    TRI_BOX: [-3.6, -3.2, 3.6, 5.2],
  };
  F.W = W;
  W.RECT_DIAG = dist(W.RECT.A, W.RECT.C);
  W.SLANT_DIAG = { AC: dist(W.SLANT.A, W.SLANT.C), DB: dist(W.SLANT.D, W.SLANT.B) };

  // a rhombus with ∡A = deg (A and B fixed, sides 3.5)
  F.rhomAt = (deg) => {
    const { A, B } = W.RHOM, r = W.RHOM_SIDE, t = deg * Math.PI / 180;
    const D = [A[0] + r * Math.cos(t), A[1] + r * Math.sin(t)];
    return { A: A.slice(), B: B.slice(), C: [B[0] + D[0] - A[0], B[1] + D[1] - A[1]], D };
  };

  // ---------------------------------------------------------------- the portrait
  // one filled square per cell; `gap` (a getter, world units) is the dark seam left between neighbors, so it can close
  F.portrait = (c = [0, 0], gap = () => 0.035) => {
    const P = W.PORTRAIT, out = [];
    for (let j = 0; j < P.rows; j++) {
      const row = [];
      for (let i = 0; i < P.cols; i++) {
        const g = P.grays[Number(P.table[j][i])];
        const x = c[0] + (i - P.cols / 2) * P.cell, y = c[1] + (P.rows / 2 - j - 1) * P.cell;
        const pts = () => { const m = gap() / 2; return [[x + m, y + m], [x + P.cell - m, y + m], [x + P.cell - m, y + P.cell - m], [x + m, y + P.cell - m]]; };
        const sq = new PathMob(pts(), { closed: true, stroke: 'none', width: 0, z: 5, style: { fill: g, fillOpacity: 1 } });
        sq.addUpdater((m) => { m.pts = pts(); });
        sq.gray = g;
        sq.corner = [x, y];
        row.push(sq);
      }
      out.push(row);
    }
    return out;
  };
  F.portraitBox = (c = [0, 0]) => {
    const P = W.PORTRAIT, w = P.cols * P.cell / 2, h = P.rows * P.cell / 2;
    return [c[0] - w, c[1] - h, c[0] + w, c[1] + h];
  };
  // a square's corners, from its center and side
  F.squarePts = (c, s) => [[c[0] - s / 2, c[1] - s / 2], [c[0] + s / 2, c[1] - s / 2], [c[0] + s / 2, c[1] + s / 2], [c[0] - s / 2, c[1] + s / 2]];

  // ---------------------------------------------------------------- small marked figures (HUD px)
  // kind: 'para' (arrowheads on both pairs), 'trap' (one pair), 'rhom' (four teal ticks), 'rect' (four right-angle squares),
  // 'rect-para' (a rectangle with arrowheads on both pairs), 'rect-diag' (a rectangle, its two diagonals ticked equal),
  // 'rhom-diag' (a rhombus, its diagonals crossing square), 'square' (both diagonals: equal halves, a square at the center),
  // 'kite' (perpendicular diagonals that don't bisect each other).
  // (cx, cy) its center in px, w its width in px. Returns stroke mobs in HUD space; the first is the outline.
  const SHAPES = {
    para: [[-0.5, -0.28], [0.26, -0.28], [0.5, 0.28], [-0.26, 0.28]],
    trap: [[-0.5, -0.28], [0.5, -0.28], [0.24, 0.28], [-0.3, 0.28]],
    rhom: [[-0.5, -0.26], [0.12, -0.26], [0.5, 0.26], [-0.12, 0.26]],
    rect: [[-0.46, -0.28], [0.46, -0.28], [0.46, 0.28], [-0.46, 0.28]],
    square: [[-0.3, -0.3], [0.3, -0.3], [0.3, 0.3], [-0.3, 0.3]],
    kite: [[-0.24, 0], [0, -0.3], [0.52, 0], [0, 0.3]],
  };
  SHAPES['rect-para'] = SHAPES.rect; SHAPES['rect-diag'] = SHAPES.rect; SHAPES['rhom-diag'] = SHAPES.rhom;
  F.SHAPES = SHAPES;
  F.mini = (kind, cx, cy, w) => {
    const H = (p) => [cx + w * p[0], cy - w * p[1]];
    const [A, B, C, D] = SHAPES[kind].map(H);
    const sw = 1.8, out = [];
    const line = (pts, color, o = {}) => { const m = new PathMob(pts, Object.assign({ space: 'hud', stroke: color, width: sw, z: 32, join: 'round' }, o)); out.push(m); return m; };
    line([A, B, C, D], K.text, { closed: true, join: 'miter' });
    const s = Math.max(5, w * 0.07);
    const dir = (p, q) => { const L = dist(p, q); return [(q[0] - p[0]) / L, (q[1] - p[1]) / L]; };
    const arrow = (p, q, n, color) => {
      const u = dir(p, q), nn = [-u[1], u[0]], m = F.lerpPt(p, q, 0.5);
      for (let i = 0; i < n; i++) {
        const t = [m[0] + u[0] * (s * 0.5 + (i - (n - 1) / 2) * s * 0.8), m[1] + u[1] * (s * 0.5 + (i - (n - 1) / 2) * s * 0.8)];
        line([[t[0] - u[0] * s + nn[0] * s * 0.6, t[1] - u[1] * s + nn[1] * s * 0.6], t, [t[0] - u[0] * s - nn[0] * s * 0.6, t[1] - u[1] * s - nn[1] * s * 0.6]], color);
      }
    };
    const tick = (p, q, n, color, at = 0.5) => {
      const u = dir(p, q), nn = [-u[1], u[0]], m = F.lerpPt(p, q, at);
      for (let i = 0; i < n; i++) {
        const o = (i - (n - 1) / 2) * s * 0.7, c = [m[0] + u[0] * o, m[1] + u[1] * o];
        line([[c[0] - nn[0] * s * 0.8, c[1] - nn[1] * s * 0.8], [c[0] + nn[0] * s * 0.8, c[1] + nn[1] * s * 0.8]], color);
      }
    };
    // a small right-angle square at v, along the directions to a and b
    const corner = (v, a, b, color = K.text, k = 1) => {
      const u1 = dir(v, a), u2 = dir(v, b), r = s * 1.3 * k;
      line([[v[0] + u1[0] * r, v[1] + u1[1] * r], [v[0] + (u1[0] + u2[0]) * r, v[1] + (u1[1] + u2[1]) * r], [v[0] + u2[0] * r, v[1] + u2[1] * r]], color, { width: 1.5 });
    };
    const diags = (o = {}) => {
      line([A, C], K.violet); line([B, D], K.text, { width: 1.5 });
      const X = o.at || F.lerpPt(A, C, 0.5);
      return X;
    };
    if (kind === 'para') { arrow(A, B, 1, K.gold); arrow(D, C, 1, K.gold); arrow(A, D, 2, K.pink); arrow(B, C, 2, K.pink); }
    if (kind === 'trap') { arrow(A, B, 1, K.gold); arrow(D, C, 1, K.gold); }
    if (kind === 'rhom') for (const [p, q] of [[A, B], [B, C], [C, D], [D, A]]) tick(p, q, 1, K.teal);
    if (kind === 'rect') { corner(A, B, D); corner(B, C, A); corner(C, D, B); corner(D, A, C); }
    if (kind === 'rect-para') { arrow(A, B, 1, K.gold); arrow(D, C, 1, K.gold); arrow(A, D, 2, K.pink); arrow(B, C, 2, K.pink); }
    if (kind === 'rect-diag') { diags(); tick(A, C, 1, K.violet, 0.25); tick(B, D, 1, K.text, 0.25); }
    if (kind === 'rhom-diag') { for (const [p, q] of [[A, B], [B, C], [C, D], [D, A]]) tick(p, q, 1, K.teal); const X = diags(); corner(X, C, D, K.text, 0.8); }
    if (kind === 'square') {
      for (const [p, q] of [[A, B], [B, C], [C, D], [D, A]]) tick(p, q, 1, K.teal);
      const X = diags();
      for (const v of [A, B, C, D]) tick(v, X, 1, v === A || v === C ? K.violet : K.text);
      corner(X, C, D, K.text, 0.8);
    }
    if (kind === 'kite') { const X = diags({ at: [cx, cy] }); corner(X, C, D, K.text, 0.8); }
    return out;
  };
  F.showMini = (mobs) => LaggedStart([Create(mobs[0], { runTime: 0.6 }), AnimGroup(mobs.slice(1).map((m) => FadeIn(m, { runTime: 0.4 })))], { lagRatio: 0.7 });

  // ---------------------------------------------------------------- the teaser's triangle
  F.triangle = (ctx) => {
    const { P, Q, R } = W.TRI, w = ctx.narrow ? 1.8 : 2;
    const mid = (a, b) => F.lerpPt(a, b, 0.5);
    const mPQ = mid(P, Q), mQR = mid(Q, R), mRP = mid(R, P);
    const outline = new PathMob([P, Q, R], { closed: true, stroke: K.text, width: w, z: 6, join: 'miter' });
    const cuts = [Line(mRP, mQR, { stroke: K.text, width: w, z: 6 }), Line(mPQ, mQR, { stroke: K.text, width: w, z: 6 }), Line(mPQ, mRP, { stroke: K.text, width: w, z: 6 })];
    // the top small triangle, drawn on its own so it can lift away; the trapezoid left behind
    const top = new PathMob([mRP, mQR, R], { closed: true, stroke: K.text, width: w, z: 7, join: 'miter' });
    const trap = new PathMob([P, Q, mQR, mRP], { closed: true, stroke: K.text, width: w, z: 6, join: 'miter' });
    return { outline, cuts, top, trap, mids: [mPQ, mQR, mRP], mobs: [outline, ...cuts, top, trap] };
  };

  root.FIG = F;
})(window);
