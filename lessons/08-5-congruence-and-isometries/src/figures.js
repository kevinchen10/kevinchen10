// Line art and numbers for "Congruence and Isometries": the old puzzle's two horses (one the half-turn of the other about
// O) and two riders, a small triangle and its mirror image, three flags for the three isometries known so far, four
// pentagons, the two triangles matched by three reflections, two angles reflected twice, the your-turn figures (points,
// segments, lines) and the teaser's face. Everything here is plain data and pure maths (CH8 helpers), so it also loads in
// Node for the tests; the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: the first mirror ℓ₁ lavender, the second ℓ₂ violet, the third ℓ₃ teal;
// the first image (△DB′C′, ∠B, a reflected flag or pentagon) gold; the second image (△DEC″, ∠C), what a composite does
// and the half-turn arc pink; tracings, helper lines and card frames gray; names white.
(function (root) {
  const CH8 = root.CH8 || (typeof require !== 'undefined' ? require('../../shared/src/ch8.js') : null);
  const K = {
    white: '#ffffff', muted: '#888888', lav: '#c08ce8', peri: '#8c93f5', gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r3 = (v) => { const r = Math.round(v * 1000) / 1000; return Object.is(r, -0) ? 0 : r; };
  F.r3 = r3;
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.add = (p, v) => [p[0] + v[0], p[1] + v[1]];
  F.sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.heading = (c, q) => Math.atan2(q[1] - c[1], q[0] - c[0]) / RAD;
  // the signed turn (counterclockwise positive) that carries heading a onto heading b, in (−180, 180]
  F.turnFrom = (a, b) => { let d = ((b - a) % 360 + 360) % 360; if (d > 180) d -= 360; return d; };
  // twice the signed area: positive when p, q, r run counterclockwise
  F.orient = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  const shift = (pts, at) => pts.map(([x, y]) => [r3(at[0] + x), r3(at[1] + y)]);
  const box = (pts, pad = 0) => {
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  F.box = box;

  // ---------------------------------------------------------------- the puzzle: two horses and two riders
  // Our own horse (side view, facing right, 3.5 long) centered (0, 1.9), and its half-turn about O (0, 0); a rider seated
  // with legs apart, and the rider's half-turn about the middle of drawing B. The same line art as the teaser of the lesson
  // on rotations, so the horses the learner saw there come back here unchanged.
  const HORSE = [
    { pts: [[-1.1, 0.35], [-0.6, 0.5], [0.5, 0.5], [0.95, 0.45], [1.05, 0.1], [0.9, -0.25], [0.4, -0.35], [-0.6, -0.35], [-1.05, -0.2]], closed: true }, // body
    { pts: [[0.85, 0.45], [1.25, 1.0], [1.45, 1.15], [1.8, 0.85], [1.75, 0.72], [1.45, 0.8], [1.25, 0.55], [1.05, 0.1]] }, // neck and head
    { pts: [[1.32, 1.08], [1.36, 1.3], [1.45, 1.15]] }, // ear
    { pts: [[0.8, 0.55], [1.0, 0.85], [1.2, 1.1]] }, // mane
    { pts: [[0.8, -0.3], [0.85, -1.15]] }, { pts: [[0.55, -0.35], [0.5, -1.15]] }, // front legs
    { pts: [[-0.5, -0.35], [-0.55, -1.15]] }, { pts: [[-0.85, -0.3], [-0.95, -1.15]] }, // back legs
    { pts: [[-1.1, 0.3], [-1.5, 0.1], [-1.7, -0.5]] }, // tail
  ];
  const RIDER = [
    { pts: [[0, 1.17], [0.16, 1.11], [0.22, 0.95], [0.16, 0.79], [0, 0.73], [-0.16, 0.79], [-0.22, 0.95], [-0.16, 1.11]], closed: true }, // head
    { pts: [[0, 0.73], [0, 0.0]] }, // body
    { pts: [[0, 0.5], [0.42, 0.28]] }, // arm, holding the reins
    { pts: [[0, 0.0], [0.38, -0.22], [0.32, -0.7]] }, { pts: [[0, 0.0], [-0.32, -0.22], [-0.26, -0.7]] }, // legs, apart as if astride
  ];
  F.PUZ = {
    O: [0, 0], horse: [0, 1.9],
    cardA: [-4.5, -4.2, 4.5, 4.2],
    // drawing B: its riders sit 3.5 above and below its middle, farther apart than the horses' backs (2.4 from O)
    cardB: [5.6, -5, 10.4, 5], midB: [8, 0], riderUp: 3.5,
    cardBNarrow: [-2.4, -16.4, 2.4, -6.4], midBNarrow: [0, -11.4],
    box: [-4.9, -5.3, 10.8, 5.3], boxNarrow: [-4.8, -16.7, 4.8, 4.5],
    boxA: [-4.8, -4.5, 4.8, 4.5],
    // seat one rider: slide drawing B (already on A) down by 1.1, so the top rider's legs straddle the top horse's back
    seat: 1.1,
    // the tracing's try in which-move: a slide down, a fold over the horizontal line through O
    slide: [0, -3.8],
    // matching distances on the horses: the nose to the tip of the tail, the ear to a front hoof
    pairs: [[[1.8, 0.85], [-1.7, -0.5]], [[1.36, 1.3], [0.85, -1.15]]],
  };
  const art = (parts, at, upside, about) => parts.map((p) => {
    const pts = shift(p.pts, at).map((q) => (upside ? [r3(2 * about[0] - q[0]), r3(2 * about[1] - q[1])] : q));
    return { pts, closed: !!p.closed };
  });
  F.horseSpec = (id, upside = false) => ({ id, paths: art(HORSE, F.PUZ.horse, upside, F.PUZ.O), points: {} });
  F.riderSpec = (id, mid, upside = false) => ({ id, paths: art(RIDER, [mid[0], mid[1] + F.PUZ.riderUp], upside, mid), points: {} });
  // a point of the top horse's own drawing (relative to its center) in the world
  F.horsePt = (rel, upside = false) => { const p = F.add(F.PUZ.horse, rel); return upside ? [-p[0], -p[1]] : p; };
  F.rect = (b) => [[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]];

  // ---------------------------------------------------------------- a triangle and its mirror image (confess, agrees)
  // the triangle left of a vertical mirror x = m, the image right of it; centered on c (y)
  const SMALL = [[-2.2, -0.9], [-0.5, -1.0], [-1.25, 1.1]];
  F.SMALL = {
    // where the pair sits beside the horses: in drawing B's place (wide), or below drawing A (narrow)
    // (k: the pair is drawn k times as large on a phone, where the space below drawing A is wide open)
    wide: { m: 8, c: 0, k: 1 }, narrow: { m: 0, c: -11.4, k: 1.6 },
    pts: (at) => SMALL.map(([x, y]) => [r3(at.m + at.k * x), r3(at.c + at.k * y)]),
    img: (at) => SMALL.map(([x, y]) => [r3(at.m - at.k * x), r3(at.c + at.k * y)]),
    zoom: (at) => [at.m - 2.8 * at.k, at.c - 1.9 * at.k, at.m + 2.8 * at.k, at.c + 2.1 * at.k],
  };

  // ---------------------------------------------------------------- three flags: reflection, translation, rotation
  // a flag on a pole, 0.9 wide, 2 tall, its foot at the given point
  const FLAG = [{ pts: [[0, 0], [0, 2]] }, { pts: [[0, 2], [0.95, 1.65], [0, 1.3]], closed: true }];
  // each icon: the flag's foot at `at`; the reflection's mirror 1.6 to its right; the slide 2.4 to the right; the quarter
  // turn clockwise about the point 1.4 to the right of the foot; the icon's name 0.75 below the middle of the icon
  F.KINDS = {
    // wide: three icons in a row; narrow: in a column
    at: { refl: [-6.6, -1], trans: [-2.0, -1], rot: [2.6, -1] },
    atNarrow: { refl: [-2.2, 3.4], trans: [-2.2, -0.4], rot: [-2.2, -4.4] },
    mirrorDx: 1.6, slide: [2.4, 0], turnDeg: -90, turnAt: [1.4, 0],
    box: [-7.2, -2.1, 6.6, 1.5], boxNarrow: [-3.0, -5.6, 2.0, 5.8], labelDy: -0.6,
  };
  F.flagSpec = (id, foot) => ({ id, paths: FLAG.map((p) => ({ pts: shift(p.pts, foot), closed: !!p.closed })), points: {} });

  // ---------------------------------------------------------------- four pentagons
  // An irregular pentagon (a tall right wall, a short left wall, the roof's peak left of center), so a flipped copy looks
  // flipped. B is A's reflection through a vertical line, C is B slid, D is C turned a quarter turn clockwise.
  const PENT = [[-1, -1], [1, -1], [1, 0.6], [-0.2, 1.1], [-1, 0]];
  const pentAt = (c) => shift(PENT, c);
  function pentagons(narrow) {
    const A = pentAt([-9.6, 0]);
    const mirror = [[-6.2, 0], [-6.2, 1]];
    const B = CH8.reflect(A, mirror).map((p) => p.map(r3));
    const slide = narrow ? [0, -3.6] : [4.6, 0];
    const C = CH8.slide(B, slide).map((p) => p.map(r3));
    const center = narrow ? [-6.2, -1.4] : [4.6, 0.2];
    const D = CH8.turn(C, center, -90).map((p) => p.map(r3));
    const mid = (ps) => [r3(ps.reduce((s, p) => s + p[0], 0) / 5), r3(ps.reduce((s, p) => s + p[1], 0) / 5)];
    const all = [...A, ...B, ...C, ...D];
    // the composites beat: the slide as two reflections through parallel lines half the slide apart, and the quarter turn
    // as two reflections through lines crossing at the center, 45° apart (clockwise); on a phone the turn's mirrors fan out
    // between the level and upright mirrors already drawn there (at 67.5° and 22.5°)
    const five = narrow ? {
      lines: [mirror, [[0, -1.7], [1, -1.7]], [[0, -3.5], [1, -3.5]], [center, F.polar(center, 1, 67.5)], [center, F.polar(center, 1, 22.5)]],
    } : {
      lines: [mirror, [[-1.0, 0], [-1.0, 1]], [[1.3, 0], [1.3, 1]], [center, F.polar(center, 1, 90)], [center, F.polar(center, 1, 45)]],
    };
    return { A, B, C, D, mirror, slide, center, mids: { A: mid(A), B: mid(B), C: mid(C), D: mid(D) }, box: box(all, 0.5), five };
  }
  F.PENT = { shape: PENT, wide: pentagons(false), narrow: pentagons(true) };

  // ---------------------------------------------------------------- the triangles, matched by three reflections
  // △ABC; △DEF is △ABC turned over (reflected through the x-axis), turned 25° and slid so A lands at (1.885, −3.598):
  // matching sides AB = DE, BC = EF, AC = DF, and D, E, F run the other way round from A, B, C.
  const A0 = [-5.6, 1.8], B0 = [-1.6, 0.6], C0 = [-4.8, -1.0];
  const D0 = [1.885, -3.598];
  const flipped = CH8.reflect([A0, B0, C0], [[0, 0], [1, 0]]);
  const turned = CH8.turn(flipped, flipped[0], 25);
  const DEF0 = CH8.slide(turned, F.sub(D0, turned[0]));
  F.TRI = {
    A: A0, B: B0, C: C0, D: DEF0[0], E: DEF0[1], F: DEF0[2],
    box: [-7, -5.1, 6.6, 3], boxNarrow: [-6.9, -5.3, 6.6, 3.1],
    // the explore: D slides in a box (whole tenths), F turns △DEF about D by at most 25° each way (whole degrees)
    dBox: [1, -4, 3, -2.6], range: [-25, 25], snap: 0.1,
    dragBox: [-7, -6.3, 7.4, 3],
  };
  // △DEF for a given place of D and turn (degrees, counterclockwise about D) from the start
  F.defAt = (D = F.TRI.D, turn = 0) => {
    const off = F.sub(D, F.TRI.D);
    const moved = [F.TRI.D, F.TRI.E, F.TRI.F].map((p) => F.add(p, off));
    return CH8.turn(moved, D, turn);
  };
  // the three-mirror recipe (CH8.perpBisector and CH8.reflect): each step's mirror is the perpendicular bisector of the
  // point still to be moved and its target; a step whose point already sits on its target (within tol) uses no mirror
  F.recipe = (abc, def, tol = 0.05) => {
    const [A, B, C] = abc, [D, E, Fp] = def;
    const step = (pts, from, to) => {
      if (F.dist(from, to) <= tol) return { line: null, pts };
      const line = CH8.perpBisector(from, to);
      return { line, pts: CH8.reflect(pts, line) };
    };
    const s1 = step([A, B, C], A, D);
    const s2 = step(s1.pts, s1.pts[1], E);
    const s3 = step(s2.pts, s2.pts[2], Fp);
    return {
      l1: s1.line, l2: s2.line, l3: s3.line, first: s1.pts, second: s2.pts, last: s3.pts,
      used: [s1, s2, s3].filter((s) => s.line).length,
    };
  };
  // the try with a slide and a turn only: the tracing slid so A meets D, then turned about D so B meets E; C lands at C*
  F.direct = (() => {
    const { A, B, C, D, E } = F.TRI;
    const slide = F.sub(D, A);
    const turn = F.turnFrom(F.heading(A, B), F.heading(D, E));
    const Cstar = CH8.turn(F.add(C, slide), D, turn);
    return { slide, turn: r3(turn), Cstar };
  })();
  // two mirrors are enough: △DEF only turned, not turned over (70° clockwise about (−1, −5))
  F.FEW = (() => {
    const O = [-1, -5], deg = -70;
    const def = CH8.turn([A0, B0, C0], O, deg);
    return { O, deg, D: def[0], E: def[1], F: def[2], box: [-7, -5.8, 6.2, 3], boxNarrow: [-6.9, -5.9, 6.2, 3.1] };
  })();

  // ---------------------------------------------------------------- the angles, reflected twice
  // ∠A at V opens 50° (sides at headings 5° and 55°); ℓ₁ is the vertical line x = −1.6; ℓ₂ runs through (−1.6, 2.8) at
  // heading −35°, so the mirrors cross there at 55°. ∠B is ∠A's reflection through ℓ₁, ∠C is ∠B's through ℓ₂.
  F.ANG = (() => {
    const V = [-4.5, -1.2], len = 2.4, h = [5, 55];
    const A = [V, F.polar(V, len, h[0]), F.polar(V, len, h[1])];
    const l1 = [[-1.6, 0], [-1.6, 1]], X = [-1.6, 2.8], l2 = [X, F.polar(X, 1, -35)];
    const B = CH8.reflect(A, l1), C = CH8.reflect(B, l2);
    return { V, len, h, open: h[1] - h[0], A, B, C, l1, l2, X, box: [-6.1, -2.4, 4.9, 4.3], boxNarrow: [-5.6, -2.2, 4.4, 4.2] };
  })();

  // ---------------------------------------------------------------- your turn: points, segments, lines
  // wide: points, segments and lines side by side; narrow (a phone): the same three stacked in a column
  function ytLayout(narrow) {
    const Y = narrow ? {
      box: [-2.6, -7.4, 2.6, 6.0],
      P: [-0.65, 5.3], Q: [0.65, 3.9],
      s1: [[-1.7, 1.15], [0.3, 1.15]], s2: [[-1.7, -0.35], [1.7, -0.35]],
      X: [0, -4.4], clip: [-1.9, -6.3, 1.9, -2.5],
      labels: { pts: [0, 2.85], segs: [0, -1.75], lines: [0, -6.9] },
    } : {
      box: [-6.6, -2.4, 6.6, 2.1],
      P: [-5.5, 0.6], Q: [-4.2, -0.8],
      // segments 2 and 3.4 long
      s1: [[-1.9, 0.8], [0.1, 0.8]], s2: [[-1.9, -0.7], [1.5, -0.7]],
      // lines through X: m at 25°, n at 115°; p parallel to m, 1.4 below it (why-2)
      X: [4.4, 0], clip: [2.6, -1.9, 6.4, 1.9],
      labels: { pts: [-4.85, -1.85], segs: [-0.2, -1.85], lines: [4.5, -2.1] },
    };
    Y.hm = 25; Y.hn = 115; Y.pGap = 1.4;
    Y.m = [Y.X, F.polar(Y.X, 1, Y.hm)];
    Y.n = [Y.X, F.polar(Y.X, 1, Y.hn)];
    // the line midway between parallel lines is a mirror that swaps them; the bisector of the angle from m to n swaps m and n
    const off = (k) => F.polar([0, 0], k, Y.hm - 90);
    Y.p = Y.m.map((q) => F.add(q, off(Y.pGap)));
    Y.mid = Y.m.map((q) => F.add(q, off(Y.pGap / 2)));
    Y.bis = [Y.X, F.polar(Y.X, 1, (Y.hm + Y.hn) / 2)];
    return Y;
  }
  F.YT = ytLayout(false);
  F.YT.narrow = ytLayout(true);

  // ---------------------------------------------------------------- the teaser: a face and a line down its middle
  F.FACE = {
    box: [-3.6, -3.7, 3.6, 3.8],
    paths: [
      // the head: an oval
      { pts: Array.from({ length: 41 }, (_, k) => { const a = k * 9 * RAD; return [r3(2.2 * Math.cos(a)), r3(0.15 + 3 * Math.sin(a))]; }), closed: true },
      // hair, parted left of center
      { pts: [[-2.05, 1.4], [-1.6, 2.5], [-0.5, 3.1], [-0.35, 2.4]] }, { pts: [[-0.35, 2.4], [0.6, 2.9], [1.6, 2.55], [2.05, 1.4]] },
      // eyebrows (the left one a little higher)
      { pts: [[-1.45, 1.25], [-1.0, 1.42], [-0.5, 1.3]] }, { pts: [[0.5, 1.15], [1.0, 1.27], [1.45, 1.12]] },
      // eyes
      { pts: [[-1.35, 0.75], [-1.0, 0.92], [-0.65, 0.75], [-1.0, 0.6]], closed: true }, { pts: [[0.65, 0.72], [1.0, 0.88], [1.35, 0.72], [1.0, 0.57]], closed: true },
      // nose (its tip a little right of center)
      { pts: [[-0.05, 0.6], [-0.15, -0.35], [0.15, -0.5], [0.4, -0.35]] },
      // mouth (the right corner a little higher)
      { pts: [[-0.85, -1.35], [-0.3, -1.6], [0.35, -1.58], [0.85, -1.15]] },
      // ears (the left one a little larger)
      { pts: [[-2.15, 0.9], [-2.6, 0.75], [-2.65, -0.2], [-2.15, -0.45]] }, { pts: [[2.15, 0.8], [2.5, 0.65], [2.52, -0.1], [2.15, -0.3]] },
    ],
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
