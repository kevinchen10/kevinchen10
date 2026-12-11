// Line art and world constants for "The Saccheri Quadrilateral" (window.FIG): the timeline with Saccheri's book of 1733, the
// quadrilateral's world numbers, gray words and connectors that label its parts, small marks on angle arcs, the figure of two
// lines with perpendiculars between them (the your-turn), and the three small cases. All drawings are new: white strokes for
// what the geometry uses, gray for helpers; the quantity colors are passed in by the lesson.
(function (root) {
  const { Line, Dot, Label, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', teal: '#5CD0B3', peri: '#8C93F5', lav: '#C08CE8', pink: '#EE8FC6',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const pt = (p) => (typeof p === 'function' ? p() : p);
  const RAD = Math.PI / 180;

  // ---------------------------------------------------------------- the quadrilateral (world units)
  F.A = [-3, -1.5];
  F.B = [3, -1.5];
  F.LEGS0 = { hA: 2.4, hB: 3.4 };          // the first biperpendicular quadrilateral
  F.LEG = 3;                               // the Saccheri quadrilateral's legs
  F.LONG = 4.5;                            // BC once the legs are unequal: ∡D ≈ 104.0°, ∡C ≈ 76.0° in this (flat) drawing
  F.TRACK = [[3, 0], [3, 3.5]];            // where C may ride: BC from 1.5 to 5
  F.SPOTS = { long: [3, 2.6], short: [3, 0.5] };       // BC = 4.1 and BC = 2
  F.E = [3, 1.5];                          // E on BC with BE = AD = 3
  F.BOX = [-4, -2.3, 4, 2.6];
  F.BOX_TALL = [-4, -2.3, 4, 4.0];
  // the angle at D and at C of a biperpendicular quadrilateral on base AB = 6 with legs a (at A) and b (at B), drawn flat
  F.summitAngles = (a, b) => { const t = Math.atan2(b - a, 6) / RAD; return { D: 90 + t, C: 90 - t }; };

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
  // a gray word beside a point (the parts of the quadrilateral, the cases)
  F.word = (ctx, p, text, head, o = {}) => F.name(ctx, p, `\\text{${text}}`, head, Object.assign({ color: o.color || K.muted, size: o.size || (ctx.narrow ? 14 : 16), gap: o.gap ?? 8 }, o));
  // a white dot at a world point (or a function returning one)
  F.dot = (p, o = {}) => {
    const d = new Dot(pt(p), { r: o.r || 4, style: { fill: o.color || K.text, stroke: 'none', width: 0 }, z: o.z || 15 });
    d.addUpdater((m) => { m.p = pt(p); });
    return d;
  };
  // an invisible marker at a world point, for the checker's drags (data-spot)
  F.spot = (scene, id, p) => {
    const m = new Dot(p, { r: 4, style: { fill: K.black, fillOpacity: 0, stroke: 'none', width: 0 }, z: 30, attrs: { 'data-spot': id, 'aria-hidden': 'true' } });
    scene.add(m);
    return m;
  };
  // the midpoint of two points (functions)
  F.mid = (p, q) => () => { const a = pt(p), b = pt(q); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };

  // ---------------------------------------------------------------- marks
  // one short stroke across an angle arc (AN.arc) at the middle of its sweep: "these two angles are equal"
  F.arcTick = (arc, o = {}) => {
    const m = Line(arc.mid(0.72), arc.mid(1.28), { stroke: o.color || K.text, width: 2, z: 13 });
    m.addUpdater(() => { m.pts = [arc.mid(0.72), arc.mid(1.28)]; });
    return m;
  };
  // a gray dashed curve from p to q with an open arrowhead at q (a summit angle and the leg opposite it)
  F.link = (scene, p, q, o = {}) => {
    const b = CH16.bow(scene, p, q, { bow: o.bow ?? 0.12, color: K.muted, width: 1.5, dash: '6 5', z: 4 });
    const head = W.chevron(q, () => { const t = b.tangent('q'); return [-t[0], -t[1]]; }, { stroke: K.muted, width: 1.5, z: 4, len: 9 });
    const mobs = [b.line, head];
    return { mobs, show: () => Succession([Create(b.line, { runTime: 0.8 }), FadeIn(head, { runTime: 0.2 })]) };
  };

  // ---------------------------------------------------------------- the timeline and Saccheri's book
  F.TL = { y: -2.2, x0: -5, x1: 3.6, euclid: -4.4, year: 2.4 };
  F.BOOK = { at: [2.4, 0.95], w: 2.7, h: 3.3 };
  F.BOOK_BOX = [-6, -3.1, 4.1, 2.8];
  F.timeline = (ctx) => {
    const T = F.TL, n = ctx.narrow, tk = 0.18;
    const line = Line([T.x0, T.y], [T.x1, T.y], { stroke: K.muted, width: 2, z: 5 });
    const ticks = [T.euclid, T.year].map((x) => Line([x, T.y - tk], [x, T.y + tk], { stroke: K.muted, width: 2, z: 5 }));
    const sz = n ? 13 : 15;
    const left = halo(new Label("\\text{Euclid's Elements}", { at: [T.euclid, T.y], dy: 18 * ctx.uiScale, valign: 'top', size: sz, color: K.text, z: 9 }));
    const right = halo(new Label('\\text{1733}', { at: [T.year, T.y], dy: 18 * ctx.uiScale, valign: 'top', size: sz, color: K.text, z: 9 }));
    const span = halo(new Label('\\text{about 2,000 years}', { at: [(T.euclid + T.year) / 2 - 0.6, T.y], dy: -16 * ctx.uiScale, valign: 'bottom', size: n ? 12 : 14, color: K.muted, z: 9 }));
    const mobs = [line, ...ticks, left, right, span];
    return {
      mobs, left, right,
      show: () => Succession([Create(line, { runTime: 1 }), AnimGroup([...ticks.map((t) => Create(t, { runTime: 0.3 })), Write(left, { runTime: 0.5 }), Write(right, { runTime: 0.5 })]), FadeIn(span, { runTime: 0.5 })]),
    };
  };
  // a plain closed book standing on the 1733 end of the timeline, its English title written on the cover
  F.book = (ctx) => {
    const B = F.BOOK, x0 = B.at[0] - B.w / 2, x1 = B.at[0] + B.w / 2, y0 = B.at[1] - B.h / 2, y1 = B.at[1] + B.h / 2;
    const cover = E.Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.text, width: 2, z: 6 });
    const spine = Line([x0 + 0.32, y0], [x0 + 0.32, y1], { stroke: K.muted, width: 1.5, z: 6 });
    const sz = ctx.narrow ? 12 : 15, cx = B.at[0] + 0.16;
    const rows = ['Euclid', 'Freed of', 'Every Flaw'].map((s, i) => new Label(`\\textit{${s}}`, { at: [cx, y1 - 0.85 - i * 0.62], size: sz, color: K.text, z: 9 }));
    const mobs = [cover, spine, ...rows];
    return {
      mobs,
      show: () => Succession([LaggedStart([Create(cover, { runTime: 0.9 }), Create(spine, { runTime: 0.4 })], { lagRatio: 0.5 }), LaggedStart(rows.map((r) => Write(r, { runTime: 0.5 })), { lagRatio: 0.4 })]),
    };
  };

  // ---------------------------------------------------------------- two lines and two perpendiculars (the your-turn)
  // ℓ through A and C; m the line y = −2; AB and CD perpendicular to m. ∠1 and ∠2 at A, ∠3 and ∠4 at C (∠1 and ∠4 inside).
  F.NE = { A: [-3, 1.5], C: [3, 0.8], B: [-3, -2], D: [3, -2], x0: -4.2, x1: 4.2 };
  F.NE.AB = F.NE.A[1] - F.NE.B[1];        // 3.5
  F.NE.CD = F.NE.C[1] - F.NE.D[1];        // 2.8
  F.NE_BOX = [-4.4, -2.6, 4.4, 2.3];
  F.nasirAngles = () => {
    const N = F.NE, u = [N.C[0] - N.A[0], N.C[1] - N.A[1]], L = Math.hypot(u[0], u[1]);
    const a1 = Math.acos(-(-u[1]) / L) / RAD; // between A→B (straight down) and A→C
    return { 1: a1, 2: 180 - a1, 3: a1, 4: 180 - a1 };
  };
  F.nasir = (ctx) => {
    const N = F.NE, sc = ctx.scene, n = ctx.narrow;
    const ellAt = (x) => [x, N.A[1] + (N.C[1] - N.A[1]) * (x - N.A[0]) / (N.C[0] - N.A[0])];
    const ell = CH6.line(sc, ellAt(N.x0), ellAt(N.x1), { span: [0, Math.hypot(N.x1 - N.x0, ellAt(N.x1)[1] - ellAt(N.x0)[1])], name: '\\ell', nameAt: 0.5, nameSide: 1, nameSize: n ? 17 : 19, z: 5 });
    const m = CH6.line(sc, [N.x0, N.B[1]], [N.x1, N.B[1]], { span: [0, N.x1 - N.x0], name: 'm', nameAt: 0.5, nameSide: -1, nameSize: n ? 17 : 19, z: 5 });
    const ab = Line(N.A, N.B, { stroke: K.text, width: 2, z: 6 });
    const cd = Line(N.C, N.D, { stroke: K.text, width: 2, z: 6 });
    const dots = ['A', 'B', 'C', 'D'].map((k) => F.dot(N[k], { r: 4 }));
    const names = { A: F.name(ctx, N.A, 'A', 112), C: F.name(ctx, N.C, 'C', 68), B: F.name(ctx, N.B, 'B', 245), D: F.name(ctx, N.D, 'D', 295) };
    const rights = [AN.arc(sc, N.B, N.A, N.D, { right: true, rpx: 22, color: K.text, width: 2 }), AN.arc(sc, N.D, N.C, N.B, { right: true, rpx: 22, color: K.text, width: 2 })];
    const sz = n ? 15 : 17, r = n ? 26 : 30;
    const arc = (v, p, q, lab) => AN.arc(sc, v, p, q, { rpx: r, color: K.text, width: 2, right: false, label: lab, size: sz, labelGap: 8 });
    const ang = {
      1: arc(N.A, N.B, N.C, '1'), 2: arc(N.A, ellAt(N.x0), N.B, '2'),
      3: arc(N.C, ellAt(N.x1), N.D, '3'), 4: arc(N.C, N.D, N.A, '4'),
    };
    for (const k in ang) halo(ang[k].parts.label);
    const mobs = [...ell.mobs, ...m.mobs, ab, cd, ...dots, ...Object.values(names), ...rights, ...Object.values(ang)];
    return {
      mobs, ell, m, ab, cd, ang, rights, names,
      showLines: () => LaggedStart([ell.show({ runTime: 0.9 }), m.show({ runTime: 0.9 })], { lagRatio: 0.5 }),
      showPerps: () => Succession([
        AnimGroup([FadeIn(dots[0], { runTime: 0.3 }), FadeIn(dots[2], { runTime: 0.3 }), Write(names.A, { runTime: 0.4 }), Write(names.C, { runTime: 0.4 })]),
        LaggedStart([Create(ab, { runTime: 0.8 }), Create(cd, { runTime: 0.8 })], { lagRatio: 0.4 }),
        AnimGroup([FadeIn(dots[1], { runTime: 0.3 }), FadeIn(dots[3], { runTime: 0.3 }), Write(names.B, { runTime: 0.4 }), Write(names.D, { runTime: 0.4 }), ...rights.map((x) => x.show({ runTime: 0.4 }))]),
        LaggedStart([1, 2, 3, 4].map((k) => ang[k].show({ runTime: 0.4 })), { lagRatio: 0.4 }),
      ]),
    };
  };

  // ---------------------------------------------------------------- the three cases: right, acute, obtuse
  F.CASES = { xs: [-3.2, 0, 3.2], y: -0.6, base: 2.4, leg: 1.6, bows: [0, 0.08, -0.08], words: ['right', 'acute', 'obtuse'] };
  F.CASES_BOX = [-4.7, -1.8, 4.7, 1.7];
  // on a narrow stage the three cases stack in a column, each word to its right, so each stays big enough to read
  F.NARROW_CASES = { x: -0.7, ys: [1.6, -0.9, -3.4] };
  F.casesBox = (ctx) => (ctx.narrow ? [-2.1, -3.8, 2.9, 3.5] : F.CASES_BOX);
  // where case i sits: the base's left end A, its right end B, and the word's anchor and heading
  F.caseAt = (ctx, i) => {
    const C = F.CASES, N = F.NARROW_CASES, h = C.base / 2;
    if (ctx.narrow) {
      const x = N.x, y = N.ys[i];
      return { x, y, A: [x - h, y], B: [x + h, y], word: [x + h, y + C.leg / 2], head: 0 };
    }
    const x = C.xs[i], y = C.y;
    return { x, y, A: [x - h, y], B: [x + h, y], word: [x, y], head: 270 };
  };
  F.cases = (ctx) => {
    const C = F.CASES, at = [0, 1, 2].map((i) => F.caseAt(ctx, i));
    const quads = at.map((c, i) => CH16.quad(ctx.scene, {
      A: c.A, B: c.B, hA: C.leg, hB: C.leg, bow: C.bows[i],
      names: { A: '', B: '', C: '', D: '' }, colors: { angleD: K.lav, angleC: K.peri }, legTicks: 0, z: 5,
    }));
    const marks = quads.map((q) => [q.mark('D', { color: K.lav, radius: 18 }), q.mark('C', { color: K.peri, radius: 18 })]);
    const words = at.map((c, i) => F.word(ctx, c.word, C.words[i], c.head, { gap: 10, color: K.text, size: ctx.narrow ? 15 : 17 }));
    const mobs = [...quads.flatMap((q) => q.mobs), ...words];
    return {
      quads, words, marks, mobs, at,
      show: () => LaggedStart(quads.map((q, i) => Succession([q.show({ runTime: 0.7 }), AnimGroup([...marks[i].map((m) => m.show()), Write(words[i], { runTime: 0.4 })])])), { lagRatio: 0.35 }),
    };
  };

  root.FIG = F;
})(window);
