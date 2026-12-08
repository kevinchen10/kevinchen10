// Line art and numbers for "Congruence and Isometries": the old puzzle's two horses (one the half-turn of the other about
// O) and two riders, a small triangle and its mirror image, the barber's man and the tortoise for the three isometries known so far, four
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

  // ---------------------------------------------------------------- three isometries, with figures the learner has met
  // The man in the barber's chair (the lesson on translations: his mirror image, and his image slid along) and the
  // tortoise turned halfway around a pin (the lesson on rotations), the same line art, drawn smaller (scale k).
  const MAN = [
    { pts: [[-0.75, -2.4], [-0.75, -0.6], [0.55, -0.6], [0.55, -2.4]] }, // the chair: back legs, seat, front legs
    { pts: [[-0.75, -0.6], [-0.75, 1.0]] }, // the chair's back
    { pts: [[-0.32, 0.9], [-0.32, -0.45], [0.7, -0.45], [0.95, -1.6]] }, // body, thighs and shins, facing right
    { pts: [[0.95, -1.6], [1.25, -1.6]] }, // the shoe, pointing right
    { pts: [[-0.32, 0.6], [0.35, 0.1]] }, // the arm, reaching forward to the knee
    { pts: [[0.16, 1.62], [0.36, 1.38], [0.4, 1.12], [0.24, 0.92], [-0.12, 0.88], [-0.44, 1.1], [-0.5, 1.46], [-0.3, 1.74], [0.0, 1.8], [0.16, 1.62]], closed: true }, // the head
    { pts: [[0.36, 1.38], [0.56, 1.32], [0.4, 1.2]] }, // the nose, so the facing shows
  ];
  // the tortoise in side view, facing right, its middle at (0, 0); the pin sits 2.4 below its middle, its head tip 3 from
  // the pin at heading 51°
  const TORTOISE = [
    { pts: [[-1.6, -0.35], [-1.5, 0.1], [-1.2, 0.5], [-0.7, 0.82], [0, 0.95], [0.7, 0.82], [1.2, 0.5], [1.5, 0.1], [1.6, -0.35]], closed: true }, // shell
    { pts: [[-0.35, -0.05], [0.35, -0.05], [0.55, 0.3], [0.35, 0.62], [-0.35, 0.62], [-0.55, 0.3]], closed: true }, // the middle plate
    { pts: [[0.35, 0.62], [0.5, 0.86]] }, { pts: [[-0.35, 0.62], [-0.5, 0.86]] }, // plate seams
    { pts: [[0.55, 0.3], [1.3, 0.38]] }, { pts: [[-0.55, 0.3], [-1.3, 0.38]] },
    { pts: [[0.35, -0.05], [0.55, -0.35]] }, { pts: [[-0.35, -0.05], [-0.55, -0.35]] },
    { pts: [[1.5, 0.05], [1.62, 0.2], [1.8, 0.17], [1.888, -0.069], [1.74, -0.22], [1.52, -0.26]] }, // neck and head
    { pts: [[0.95, -0.35], [1.05, -0.75], [1.3, -0.75]] }, { pts: [[0.6, -0.35], [0.65, -0.62]] }, // front legs (near, far)
    { pts: [[-0.95, -0.35], [-1.05, -0.75], [-0.8, -0.75]] }, { pts: [[-0.6, -0.35], [-0.55, -0.62]] }, // back legs
    { pts: [[-1.6, -0.22], [-1.92, -0.4]] }, // tail
  ];
  const scaled = (parts, k, at) => parts.map((p) => ({ pts: p.pts.map(([x, y]) => [r3(at[0] + k * x), r3(at[1] + k * y)]), closed: !!p.closed }));
  // each icon: the man (scale k) with his middle at `refl` and `trans`; the mirror 0.35 right of his shoe; his image slid
  // `slide`; the tortoise (scale kt) 2.4·kt above the pin at `rot`, turned halfway around it; the icon's name at `label`
  function kindsLayout(narrow) {
    const k = 0.7, kt = 0.5;
    const at = narrow ? { refl: [-1.225, 5.0], trans: [-1.275, 0.4], rot: [-0.25, -4.1] } : { refl: [-5.4, 0.2], trans: [-1.1, 0.2], rot: [4.2, -0.05] };
    const mirrorX = r3(at.refl[0] + 1.25 * k + 0.35);
    const slide = [2.2, 0];
    const head = F.polar(at.rot, 3 * kt, 51);
    const labelY = (y) => r3(y - 2.4 * k - 0.55);
    const label = narrow
      ? { refl: [mirrorX, labelY(at.refl[1])], trans: [r3(at.trans[0] + 1.275), labelY(at.trans[1])], rot: [at.rot[0], r3(at.rot[1] - 3.35 * kt - 0.5)] }
      : { refl: [mirrorX, -2.25], trans: [r3(at.trans[0] + 1.275), -2.25], rot: [at.rot[0], -2.25] };
    return {
      k, kt, at, mirrorX: r3(mirrorX), slide, head, label, turnR: 3 * kt,
      arrowY: r3(at.trans[1] + 1.8 * k + 0.35),
      box: narrow ? [-2.4, -6.8, 2.4, 6.8] : [-6.4, -2.7, 6.2, 2.2],
    };
  }
  F.KINDS = kindsLayout(false);
  F.KINDS.narrow = kindsLayout(true);
  F.manArt = (id, L) => ({ id, paths: scaled(MAN, L.k, L.at.refl), points: {} });
  F.manArtAt = (id, L, at) => ({ id, paths: scaled(MAN, L.k, at), points: {} });
  F.tortoiseArt = (id, L) => ({ id, paths: scaled(TORTOISE, L.kt, F.add(L.at.rot, [0, 2.4 * L.kt])), points: {} });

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
  // △ABC; △DEF is △ABC turned over (reflected through the x-axis), turned 25° and slid so A lands at D: matching sides
  // AB = DE, BC = EF, AC = DF, and D, E, F run the other way round from A, B, C. Wide: △DEF lower right, D (1.885, −3.598).
  // Narrow (a phone): the same two triangles stacked, △ABC on top and △DEF below it, D (−2.2, −3.6), the same turn.
  function triLayout(abc, D0, o) {
    const flipped = CH8.reflect(abc, [[0, 0], [1, 0]]);
    const turned = CH8.turn(flipped, flipped[0], 25);
    const DEF = CH8.slide(turned, F.sub(D0, turned[0]));
    // the explore: D slides in dBox (whole tenths), F turns △DEF about D by at most 25° each way (whole degrees)
    return Object.assign({ A: abc[0], B: abc[1], C: abc[2], D: DEF[0], E: DEF[1], F: DEF[2], range: [-25, 25], snap: 0.1 }, o);
  }
  const A0 = [-5.6, 1.8], B0 = [-1.6, 0.6], C0 = [-4.8, -1.0];
  F.TRI = triLayout([A0, B0, C0], [1.885, -3.598], { box: [-7, -5.1, 6.6, 3], dBox: [1, -4, 3, -2.6], dragBox: [-7, -6.3, 7.4, 3] });
  // the phone's △ABC: the wide one slid 4.6 right and 2.6 up. Its D slides only leftward and up (x −3 to −2.2), so the
  // segment AD stays well off upright: one mirror alone never does the job, and ℓ₂ never swings wildly
  const NS = [4.6, 2.6];
  F.TRI.narrow = triLayout([A0, B0, C0].map((p) => F.add(p, NS).map(r3)), [-2.2, -3.6], {
    box: [-3.1, -5.0, 3.2, 5.1], dBox: [-3, -4, -2.2, -2.6], dragBox: [-5.1, -6.3, 3.7, 5.1],
  });
  // △DEF for a given place of D and turn (degrees, counterclockwise about D) from the start
  F.defAt = (D, turn = 0, T = F.TRI) => {
    const off = F.sub(D || T.D, T.D);
    const moved = [T.D, T.E, T.F].map((p) => F.add(p, off));
    return CH8.turn(moved, D || T.D, turn);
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
  F.directOf = (T) => {
    const { A, B, C, D, E } = T;
    const slide = F.sub(D, A);
    const turn = F.turnFrom(F.heading(A, B), F.heading(D, E));
    const Cstar = CH8.turn(F.add(C, slide), D, turn);
    return { slide, turn: r3(turn), Cstar };
  };
  F.direct = F.directOf(F.TRI);
  F.TRI.narrow.direct = F.directOf(F.TRI.narrow);
  F.TRI.direct = F.direct;
  // ---------------------------------------------------------------- two mirrors are enough: ABCD and EFGH
  // EFGH is ABCD only turned (90° about O), not turned over. The recipe: ℓ₁, the perpendicular bisector of AE,
  // carries ABCD to EB′C′D′; ℓ₂, the perpendicular bisector of B′F, carries EB′C′D′ onto EFGH, so two mirrors do it.
  // Both mirrors pass through O (O is as far from A as from E, and as far from B′ as from F), so they cross at the
  // center of the turn. Wide: ABCD at the lower left, EFGH at the right (turned counterclockwise), O above, and ℓ₁ the
  // upright line x = −1; narrow (a phone): ABCD at the bottom, EFGH above it (turned clockwise), O between them.
  function quadLayout(abcd, O, deg, box) {
    const efgh = CH8.turn(abcd, O, deg).map((p) => p.map(r3));
    const l1 = CH8.perpBisector(abcd[0], efgh[0]);
    const first = CH8.reflect(abcd, l1);
    const l2 = CH8.perpBisector(first[1], efgh[1]);
    const second = CH8.reflect(first, l2);
    const [A, B, C, D] = abcd, [E, F_, G, H] = efgh;
    return { A, B, C, D, E, F: F_, G, H, O, deg, box, l1, l2, first, second };
  }
  const QD = [[-5.6, 1.6], [-2.6, 2.2], [-2.2, -0.2], [-5.2, -1.0]];
  F.QUAD = quadLayout(QD, [-1, 6.2], 90, [-6.4, -1.8, 7, 8.2]);
  F.QUAD.narrow = quadLayout(QD.map((p) => F.add(p, [4, 2.6]).map(r3)), [1, 6.4], -90, [-4.6, 0.8, 3.3, 12.2]);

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
