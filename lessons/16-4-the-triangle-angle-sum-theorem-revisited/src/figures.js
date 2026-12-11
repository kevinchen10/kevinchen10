// Line art and world constants for "The Triangle Angle Sum Theorem Revisited" (window.FIG): the triangle of three mountain tops
// (hook and resolve) with its light rays, the midsegment figure's numbers, the quadrilateral with its diagonal, the equilateral
// triangle, the triangles whose old facts fail, the triangle EDA with its exterior angle, the triangle on the sphere, the two
// similar triangles with the copy GEH, the semicircle of the your-turn, and the grid of the teaser. All drawings are new: white
// strokes for what the geometry uses, gray for helpers; the quantity colors are passed in by the lesson.
(function (root) {
  const { Line, Dot, Label, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', teal: '#5CD0B3', lav: '#C08CE8', peri: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const pt = (p) => (typeof p === 'function' ? p() : p);
  const RAD = Math.PI / 180;

  // ---------------------------------------------------------------- labels
  // a label with a thin black halo, so it stays readable over lines
  const halo = (lab) => {
    const sh = '0 0 3px #000, 0 0 3px #000, 0 0 2px #000';
    const orig = lab.createEl.bind(lab);
    lab.createEl = () => { const el = orig(); el.style.textShadow = sh; return el; };
    if (lab.el) lab.el.style.textShadow = sh;
    return lab;
  };
  F.halo = halo;
  // a label beside a point, pushed gap px along the heading (degrees, y up; a number or a function), clear of its own box
  F.name = (ctx, p, tex, head, o = {}) => {
    const u = ctx.uiScale, size = o.size || (ctx.narrow ? 17 : 19);
    if (/^[A-Za-z0-9]+$/.test(tex)) tex = `\\mathrm{${tex}}`;
    const lab = halo(new Label(tex, { at: () => pt(p), size, color: o.color || K.text, z: o.z || 22 }));
    lab.addUpdater(() => {
      const h = (typeof head === 'function' ? head() : head) * RAD, ux = Math.cos(h), uy = Math.sin(h);
      const m = W.measure(lab.content, { tex: true, size: lab.size * u });
      const off = (o.gap ?? 7) * u + Math.min(Math.abs(m.w / 2 / (ux || 1e-9)), Math.abs(m.h / 2 / (uy || 1e-9)));
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  };
  // gray words beside a point
  F.word = (ctx, p, text, head, o = {}) => F.name(ctx, p, `\\text{${text}}`, head, Object.assign({ color: o.color || K.muted, size: o.size || (ctx.narrow ? 14 : 16), gap: o.gap ?? 8 }, o));
  // a white dot at a world point (or a function returning one)
  F.dot = (p, o = {}) => {
    const d = new Dot(pt(p), { r: o.r || 4, style: { fill: o.color || K.text, stroke: 'none', width: 0 }, z: o.z || 15 });
    d.addUpdater((m) => { m.p = pt(p); });
    return d;
  };
  // a straight segment between two live points
  F.seg = (p, q, o = {}) => {
    const m = Line(pt(p), pt(q), { stroke: o.color || K.text, width: o.width || 2, z: o.z || 6, dash: o.dash || null });
    m.addUpdater(() => { m.pts = [pt(p), pt(q)]; });
    return m;
  };
  F.mid = (p, q) => () => { const a = pt(p), b = pt(q); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
  const cen3 = (P) => [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
  // the heading (degrees) of the outward normal of side pq of a polygon whose center is c
  F.outward = (p, q, c) => {
    const a = pt(p), b = pt(q), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    let n = [-(b[1] - a[1]), b[0] - a[0]];
    if (n[0] * (m[0] - c[0]) + n[1] * (m[1] - c[1]) < 0) n = [-n[0], -n[1]];
    return Math.atan2(n[1], n[0]) / RAD;
  };
  // one short stroke across an angle arc (AN.arc) at the middle of its sweep: "these angles are equal"
  F.arcTick = (arc, o = {}) => {
    const m = Line(arc.mid(0.72), arc.mid(1.28), { stroke: o.color || K.text, width: 2, z: 13 });
    m.addUpdater(() => { m.pts = [arc.mid(0.72), arc.mid(1.28)]; });
    return m;
  };
  // an angle mark at v from the direction of p to the direction of q, never drawn as a square (Lobachevskian figures are
  // pictures, not measurements), labeled with its number
  F.angle = (scene, v, p, q, o = {}) => AN.arc(scene, v, p, q, Object.assign({ rpx: 30, color: K.text, width: 2.5, right: false, label: '', size: 17, labelGap: 8, z: 12 }, o));

  // ---------------------------------------------------------------- the three mountain tops (hook, resolve, stars)
  // sides 8.4, 6.5 and 4.6 world units, in the ratio of about 110 : 85 : 60 km
  F.PEAKS = [[-4.2, -1.6], [4.2, -1.6], [1.26, 1.93]];
  F.PEAKS_BOX = [-4.8, -2.4, 4.8, 2.6];
  F.STARS = [[-4.5, 2], [4.3, 1.4], [0.5, -2.2]];
  F.STARS_BOX = [-5, -2.7, 4.9, 2.5];
  // st = { k }: the triangle is scaled by k about (0, 0)
  F.peaks = (ctx, st) => {
    const sc = ctx.scene, n = ctx.narrow;
    const P = [0, 1, 2].map((i) => () => [F.PEAKS[i][0] * st.k, F.PEAKS[i][1] * st.k]);
    const C = () => cen3(P.map((f) => f()));
    const rays = [0, 1, 2].map((i) => F.seg(P[i], P[(i + 1) % 3], { color: K.muted, width: 1.5, dash: '6 5', z: 4 }));
    const sides = [0, 1, 2].map((i) => F.seg(P[i], P[(i + 1) % 3], { color: K.text, width: 2, z: 5 }));
    const dots = P.map((p) => F.dot(p, { r: 5 }));
    const sz = n ? 14 : 16;
    const km = [
      F.name(ctx, F.mid(P[0], P[1]), '\\approx 110\\text{ km}', 270, { size: sz, gap: 10, color: K.text }),
      F.name(ctx, F.mid(P[1], P[2]), '\\approx 60\\text{ km}', () => F.outward(P[1], P[2], C()), { size: sz, gap: 10, color: K.text }),
    ];
    // the three angles, white, each between its two sides
    const marks = [0, 1, 2].map((i) => F.angle(sc, P[i], P[(i + 1) % 3], P[(i + 2) % 3], { rpx: n ? 20 : 26 }));
    // on a narrow stage the triangle is too small to hold the note: it goes under the 110 km label
    const note = n
      ? F.name(ctx, F.mid(P[0], P[1]), '\\text{sum: } 180^{\\circ} \\text{ and a few seconds}', 270, { size: 14, gap: 32, color: K.text })
      : halo(new Label('\\text{sum: } 180^{\\circ} \\text{ and a few seconds}', { at: C, size: 18, color: K.text, z: 9 }));
    const lines = [...rays, ...sides];
    return {
      P, rays, sides, dots, km, marks, note, C,
      mobs: [...lines, ...dots, ...km, ...marks, note],
      // the dots appear, the light rays draw from top to top, and turn into white sides
      show: () => Succession([
        AnimGroup(dots.map((d) => FadeIn(d, { runTime: 0.4 }))),
        LaggedStart(rays.map((r) => Create(r, { runTime: 0.8 })), { lagRatio: 0.5 }),
        AnimGroup([...sides.map((s) => Create(s, { runTime: 0.8 })), ...rays.map((r) => FadeOut(r, { runTime: 0.8 }))]),
        AnimGroup(km.map((l) => Write(l, { runTime: 0.5 }))),
      ]),
      // at once (a rebuild, or a later beat bringing it back): the white sides, dots and km labels
      quick: () => AnimGroup([...sides.map((s) => Create(s, { runTime: 0.6 })), ...dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...km.map((l) => Write(l, { runTime: 0.4 }))]),
      showSum: () => Succession([AnimGroup(marks.map((m) => m.show({ runTime: 0.5 }))), Write(note, { runTime: 0.8 })]),
    };
  };
  // a small white four-pointed star at p
  F.star = (p, o = {}) => {
    const r = o.r || 0.22, w = r * 0.28, [x, y] = p;
    const pts = [[x, y + r], [x + w, y + w], [x + r, y], [x + w, y - w], [x, y - r], [x - w, y - w], [x - r, y], [x - w, y + w]];
    return E.Poly(pts, { closed: true, stroke: 'none', width: 0, z: 15, style: { fill: K.text, fillOpacity: 1 } });
  };

  // ---------------------------------------------------------------- the midsegment figure (the same as the previous lesson)
  F.MID = { A: [0, 3], B: [-3.5, -2], C: [2.8, -2], bow: 0.06 };
  F.MID_BOX = [-4.2, -2.5, 3.6, 3.4];
  F.MID_NARROW = { A: [0, 3.3], B: [-2.9, -2.1], C: [2.3, -2.1], bow: 0.06 };
  F.midAt = (ctx) => (ctx.narrow ? F.MID_NARROW : F.MID);
  F.midBox = (ctx) => (ctx.narrow ? [-3.55, -2.5, 2.95, 3.75] : F.MID_BOX);

  // ---------------------------------------------------------------- the quadrilateral and its diagonal
  F.QUAD = { A: [-2.4, 1.6], B: [-3, -1.8], C: [2.8, -1.8], D: [2.0, 1.9] };
  F.QUAD_BOX = [-3.6, -2.4, 3.4, 2.5];

  // ---------------------------------------------------------------- the equilateral triangle
  F.EQUI = [[-2, -1.5], [2, -1.5], [0, 1.96]];
  F.EQUI_BOX = [-2.7, -2.1, 2.7, 2.5];

  // ---------------------------------------------------------------- the old facts that fail
  F.PAIR = [[[-4.6, -1.5], [-2.4, -1.5], [-3.7, 0.4]], [[-1.9, -1.5], [0.6, -1.5], [-0.6, 0.6]]];
  F.RIGHT = [[1.4, -1.5], [4.4, -1.5], [1.4, 1.2]];
  // on a narrow stage the right triangle sits under the pair, so each stays big enough to read
  F.RIGHT_NARROW = [[-3.5, -4.6], [-0.5, -4.6], [-3.5, -1.9]];
  F.rightAt = (ctx) => (ctx.narrow ? F.RIGHT_NARROW : F.RIGHT);
  F.PAIR_BOX = [-5.1, -2.1, 1.1, 1.1];
  F.brokenBox = (ctx, both) => (ctx.narrow ? (both ? [-5.1, -5.5, 1.1, 1.1] : F.PAIR_BOX) : (both ? [-5.1, -2.1, 5.0, 1.8] : [-5.1, -2.1, 5.0, 1.8]));

  // ---------------------------------------------------------------- the triangle EDA and its exterior angle at A
  F.EXT = { E: [-2.8, -1.5], A: [2.2, -1.5], D: [1.2, 2], X: [4, -1.5] };
  F.EXT_BOX = [-3.5, -2.2, 4.4, 2.6];

  // ---------------------------------------------------------------- the triangle on the sphere
  F.R = 3;
  F.VIEW = { yaw: 0, pitch: 20 };
  F.SPHERE_BOX = [-3.4, -3.4, 3.4, 3.4];
  F.SIZE = { c: [20, 0], from: 3, to: 60, start: 30, small: 5, big: 50, low: 8, high: 40 };

  // ---------------------------------------------------------------- the two similar triangles and the copy GEH
  F.SIM = {
    D: [1.5, 2], E: [0, -2], F: [5, -2],
    A: [-4.3, 0.4], B: [-5.2, -2], C: [-2.2, -2],
    G: [0.9, 0.4], H: [3, -2],
  };
  F.SIM_BOX = [-5.8, -2.6, 5.6, 2.6];
  // on a narrow stage △ABC sits above △DEF, so both stay big enough to read
  F.SIM_NARROW = Object.assign({}, F.SIM, { A: [3.9, 6.0], B: [3.0, 3.6], C: [6.0, 3.6] });
  F.SIM_NARROW_BOX = [-0.6, -2.6, 6.5, 6.5];
  F.simAt = (ctx) => (ctx.narrow ? F.SIM_NARROW : F.SIM);
  F.simBox = (ctx) => (ctx.narrow ? F.SIM_NARROW_BOX : F.SIM_BOX);
  F.DEF_BOX = [-0.6, -2.6, 5.6, 2.6]; // △DEF alone (the end of the proof on a narrow stage)

  // ---------------------------------------------------------------- the semicircle of the your-turn
  F.OLLIE = { U: [0, -1.5], r: 3, A: [-3, -1.5], B: [3, -1.5], L: [3 * Math.cos(115 * RAD), -1.5 + 3 * Math.sin(115 * RAD)] };
  F.OLLIE_BOX = [-3.7, -2.2, 3.7, 2.0];
  F.semicircle = (o = {}) => {
    const U = F.OLLIE.U, r = F.OLLIE.r, pts = [];
    for (let d = 0; d <= 180; d += 3) pts.push([U[0] + r * Math.cos(d * RAD), U[1] + r * Math.sin(d * RAD)]);
    return E.Poly(pts, { closed: false, stroke: o.color || K.text, width: 2, z: 5 });
  };

  // ---------------------------------------------------------------- the grid of the teaser
  F.GRID = { x0: -2, x1: 6, y0: -2, y1: 4, P: [3, 2] };
  F.GRID_BOX = [-2.6, -2.5, 6.6, 4.6];
  F.grid = (ctx) => {
    const G = F.GRID, lines = [];
    for (let x = G.x0; x <= G.x1; x++) if (x !== 0) lines.push(Line([x, G.y0], [x, G.y1], { stroke: K.muted, width: 1, z: 2 }));
    for (let y = G.y0; y <= G.y1; y++) if (y !== 0) lines.push(Line([G.x0, y], [G.x1, y], { stroke: K.muted, width: 1, z: 2 }));
    const axes = [Line([G.x0, 0], [G.x1, 0], { stroke: K.text, width: 2, z: 3 }), Line([0, G.y0], [0, G.y1], { stroke: K.text, width: 2, z: 3 })];
    const dot = F.dot(G.P, { r: 5 });
    const lab = F.name(ctx, G.P, '(3,\\,2)', 45, { gap: 6 });
    return {
      mobs: [...lines, ...axes, dot, lab],
      show: () => Succession([LaggedStart(lines.map((l) => Create(l, { runTime: 0.5 })), { lagRatio: 0.05 }), AnimGroup(axes.map((a) => Create(a, { runTime: 0.7 }))), FadeIn(dot, { runTime: 0.4 }), Write(lab, { runTime: 0.5 })]),
    };
  };

  root.FIG = F;
})(window);
