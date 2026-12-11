// Line art and world constants for "The Geometries of Lobachevsky and Riemann" (window.FIG): the stand-in house on four slanted
// posts (the hook), the Saccheri quadrilateral's world numbers, the three small cases (right, acute, obtuse), the midsegment
// figure's numbers (narrower on a phone), the triangle BRI with sides 8, 10 and 12 (the your-turn), the sphere's Saccheri quadrilateral, and the three
// mountain tops of the teaser. All drawings are new: white strokes for what the geometry uses, gray for helpers; the quantity
// colors are passed in by the lesson.
(function (root) {
  const { Line, Dot, Label, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const pt = (p) => (typeof p === 'function' ? p() : p);
  const RAD = Math.PI / 180;
  const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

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
  // a gray word beside a point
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

  // ---------------------------------------------------------------- marks
  // one short stroke across an angle arc (AN.arc) at the middle of its sweep: "these two angles are equal"
  F.arcTick = (arc, o = {}) => {
    const m = Line(arc.mid(0.72), arc.mid(1.28), { stroke: o.color || K.text, width: 2, z: 13 });
    m.addUpdater(() => { m.pts = [arc.mid(0.72), arc.mid(1.28)]; });
    return m;
  };
  // a gray dashed curve from p to q with an open arrowhead at q (an angle and the side opposite it)
  F.link = (scene, p, q, o = {}) => {
    const b = CH16.bow(scene, p, q, { bow: o.bow ?? 0.12, color: K.muted, width: 1.5, dash: '6 5', z: 4 });
    const head = W.chevron(q, () => { const t = b.tangent('q'); return [-t[0], -t[1]]; }, { stroke: K.muted, width: 1.5, z: 4, len: 9 });
    const mobs = [b.line, head];
    return { mobs, show: () => Succession([Create(b.line, { runTime: 0.8 }), FadeIn(head, { runTime: 0.2 })]) };
  };
  // gray strokes across a card's words from `first` to `last`: one stroke for each line of the card's text the words run on
  // (a phrase can wrap), so two mobs; the second has no length when the words sit on one line
  F.strikeWords = (ctx, card, first, last) => {
    const scene = ctx.scene;
    const textLab = card.mobs[card.mobs.length - 1];
    const runs = () => {
      const el = textLab && textLab.el;
      if (!el) return [];
      const spans = [...el.querySelectorAll('span')].filter((s) => s.parentNode === el);
      const i = spans.findIndex((s) => s.textContent.trim() === first);
      if (i < 0) return [];
      let j = i;
      while (j < spans.length && spans[j].textContent.trim().replace(/[.,]$/, '') !== last) j++;
      if (j >= spans.length) return [];
      const L = scene.labels.getBoundingClientRect(), out = [];
      for (let k = i; k <= j; k++) {
        const r = spans[k].getBoundingClientRect(), y = (r.top + r.bottom) / 2 - L.top;
        const run = out[out.length - 1];
        if (run && Math.abs(run.y - y) < r.height / 2) run.x1 = r.right - L.left;
        else out.push({ x0: r.left - L.left, x1: r.right - L.left, y });
      }
      return out;
    };
    const mobs = [0, 1].map((k) => {
      const m = new E.PathMob([[0, 0], [0, 0]], { space: 'hud', stroke: K.muted, width: 2.5, z: 48 });
      m.addUpdater(() => {
        const r = runs()[k];
        m.pts = r ? [[r.x0 - 3, r.y + 1], [r.x1 + 3, r.y - 1]] : [[0, 0], [0, 0]];
      });
      return m;
    });
    return mobs;
  };

  // ---------------------------------------------------------------- the house on slanted posts (hook)
  // floor AB under the house; the front posts AD and BC lean in, so the ground DC is wider than the floor AB.
  // S.t = 0: slanted (AD = BC ≈ 3.11, AB = 3.2, DC = 4.8); S.t = 1: upright, DC bowed 0.1 toward the floor.
  F.POSTS = {
    A: [-1.6, 1.2], B: [1.6, 1.2], D: [-2.4, -1.8], C: [2.4, -1.8], Dup: [-1.6, -1.8], Cup: [1.6, -1.8],
    house: [[-1.9, 1.2], [1.9, 2.6]], roof: 3.4, back: [0.42, 0.3], bow: 0.1,
  };
  F.POSTS_BOX = [-3, -2.3, 3, 3.6];
  F.posts = (ctx, state) => {
    const P = F.POSTS, sc = ctx.scene, n = ctx.narrow;
    const t = () => state.t;
    const pD = () => lerp2(P.D, P.Dup, t()), pC = () => lerp2(P.C, P.Cup, t());
    const pA = () => P.A, pB = () => P.B;
    const [h0, h1] = P.house;
    const wall = E.Poly([[h0[0], h0[1]], [h1[0], h0[1]], [h1[0], h1[1]], [h0[0], h1[1]]], { closed: true, stroke: K.text, width: 2, z: 5 });
    const roof = E.Poly([[h0[0] - 0.2, h1[1]], [0, P.roof], [h1[0] + 0.2, h1[1]]], { closed: false, stroke: K.text, width: 2, z: 5 });
    const door = E.Poly([[-0.35, h0[1]], [-0.35, h0[1] + 0.85], [0.35, h0[1] + 0.85], [0.35, h0[1]]], { closed: false, stroke: K.text, width: 1.5, z: 5 });
    // the two back posts, gray, a little up and to the right of the front ones
    const bk = P.back, sh = (f) => () => { const p = f(); return [p[0] + bk[0], p[1] + bk[1]]; };
    const backPosts = [F.seg(sh(pA), sh(pD), { color: K.muted, width: 1.5, z: 4 }), F.seg(sh(pB), sh(pC), { color: K.muted, width: 1.5, z: 4 })];
    const ad = F.seg(pA, pD, { z: 6 }), bc = F.seg(pB, pC, { z: 6 });
    const floor = F.seg(pA, pB, { z: 7 });
    const ground = CH16.bow(sc, pD, pC, { bow: () => P.bow * t(), color: K.text, z: 6 });
    const tickAD = CH5.ticks(sc, pA, pD, 1, { color: K.text });
    const tickBC = CH5.ticks(sc, pB, pC, 1, { color: K.text });
    const dots = [pA, pB, pD, pC].map((p) => F.dot(p, { r: 4 }));
    const sz = n ? 17 : 19;
    const names = {
      A: F.name(ctx, pA, 'A', 205, { size: sz, gap: 12 }), B: F.name(ctx, pB, 'B', -25, { size: sz, gap: 12 }),
      D: F.name(ctx, pD, 'D', 225, { size: sz }), C: F.name(ctx, pC, 'C', -45, { size: sz }),
    };
    // the right angles at A (between AB and AD) and at B (between BC and BA), shown once the posts stand upright
    const rights = [AN.arc(sc, pA, pB, pD, { right: true, rpx: 18, color: K.text, width: 2 }), AN.arc(sc, pB, pC, pA, { right: true, rpx: 18, color: K.text, width: 2 })];
    const houseMobs = [wall, roof, door];
    const mobs = [...houseMobs, ...backPosts, ad, bc, floor, ...ground.mobs, ...dots, ...Object.values(names)];
    return {
      houseMobs, backPosts, ad, bc, floor, ground, dots, names, rights, tickAD, tickBC, pA, pB, pC, pD,
      mobs,
      show: () => Succession([
        LaggedStart([Create(wall, { runTime: 0.8 }), Create(roof, { runTime: 0.6 }), Create(door, { runTime: 0.4 })], { lagRatio: 0.4 }),
        LaggedStart([Create(ad, { runTime: 0.7 }), Create(bc, { runTime: 0.7 }), ...backPosts.map((m) => Create(m, { runTime: 0.6 }))], { lagRatio: 0.3 }),
        AnimGroup([Create(floor, { runTime: 0.6 }), ground.show({ runTime: 0.8 })]),
        AnimGroup([...dots.map((d) => FadeIn(d, { runTime: 0.3 })), ...Object.values(names).map((l) => Write(l, { runTime: 0.4 }))]),
      ]),
    };
  };

  // ---------------------------------------------------------------- the Saccheri quadrilateral (world units)
  F.A = [-3, -1.5];
  F.B = [3, -1.5];
  F.LEG = 3;
  F.BOW = 0.08;                              // the summit's middle 0.48 nearer the base; summit angles ≈ 71.8°
  F.BOX = [-4, -2.3, 4, 2.6];
  // on a narrow stage the base is 4.4 instead of 6, so the quadrilateral fills more of a phone's width
  F.quadAt = (ctx) => (ctx.narrow ? { A: [-2.2, -1.5], B: [2.2, -1.5] } : { A: F.A, B: F.B });
  F.box = (ctx) => (ctx.narrow ? [-2.9, -2.3, 2.9, 2.6] : F.BOX);

  // ---------------------------------------------------------------- the three cases: right, acute, obtuse
  F.CASES = { xs: [-3.2, 0, 3.2], y: -0.6, base: 2.4, leg: 1.6, bows: [0, 0.08, -0.08], words: ['right', 'acute', 'obtuse'] };
  F.CASES_BOX = [-4.7, -2.2, 4.7, 1.7];
  // on a narrow stage the three cases stack in a column, each word to its right, so each stays big enough to read
  F.NARROW_CASES = { x: -0.7, ys: [1.6, -0.9, -3.4] };
  F.casesBox = (ctx) => (ctx.narrow ? [-2.1, -3.9, 3.1, 3.5] : F.CASES_BOX);
  // where case i sits: the base's left end A, its right end B, the word's anchor and heading, and where a note under it goes
  F.caseAt = (ctx, i) => {
    const C = F.CASES, N = F.NARROW_CASES, h = C.base / 2;
    if (ctx.narrow) {
      const x = N.x, y = N.ys[i];
      return { x, y, A: [x - h, y], B: [x + h, y], word: [x + h, y + C.leg / 2], head: 0, note: [x + h, y + C.leg * 0.15], noteHead: 0 };
    }
    const x = C.xs[i], y = C.y;
    return { x, y, A: [x - h, y], B: [x + h, y], word: [x, y], head: 270, note: [x, y - 0.55], noteHead: 270 };
  };
  F.cases = (ctx) => {
    const C = F.CASES, at = [0, 1, 2].map((i) => F.caseAt(ctx, i));
    const quads = at.map((c, i) => CH16.quad(ctx.scene, {
      A: c.A, B: c.B, hA: C.leg, hB: C.leg, bow: C.bows[i],
      names: { A: '', B: '', C: '', D: '' }, colors: { base: K.gold, summit: K.pink, angleD: K.lav, angleC: K.lav }, legTicks: 0, z: 5,
    }));
    const marks = quads.map((q) => [q.mark('D', { color: K.lav, radius: 18, right: false }), q.mark('C', { color: K.lav, radius: 18, right: false })]);
    const words = at.map((c, i) => F.word(ctx, c.word, C.words[i], c.head, { gap: 10, color: K.text, size: ctx.narrow ? 15 : 17 }));
    const mobs = [...quads.flatMap((q) => q.mobs), ...words];
    // a gray stroke through case i
    const strike = (i) => {
      const c = at[i];
      return Line([c.x - 1.4, c.y - 0.2], [c.x + 1.4, c.y + C.leg + 0.3], { stroke: K.muted, width: 3, z: 12 });
    };
    // a gray note under case i (beside it on a narrow stage)
    const note = (i, text) => F.word(ctx, at[i].note, text, at[i].noteHead, { gap: ctx.narrow ? 10 : 22, size: ctx.narrow ? 13 : 15 });
    return {
      quads, words, marks, mobs, at, strike, note,
      show: () => LaggedStart(quads.map((q, i) => Succession([q.show({ runTime: 0.7 }), AnimGroup([...marks[i].map((m) => m.show()), Write(words[i], { runTime: 0.4 })])])), { lagRatio: 0.35 }),
    };
  };

  // ---------------------------------------------------------------- the midsegment figure
  F.MID = { A: [0, 3], B: [-3.5, -2], C: [2.8, -2], bow: 0.06 };
  F.MID_BOX = [-4.2, -2.5, 3.6, 3.4];
  // on a narrow stage the triangle is narrower and taller, and its box hugs it, so it fills more of a phone's screen
  F.MID_NARROW = { A: [0, 3.3], B: [-2.9, -2.1], C: [2.3, -2.1], bow: 0.06 };
  F.midAt = (ctx) => (ctx.narrow ? F.MID_NARROW : F.MID);
  F.midBox = (ctx) => (ctx.narrow ? [-3.55, -2.5, 2.95, 3.75] : F.MID_BOX);

  // ---------------------------------------------------------------- the sphere
  F.R = 3;
  F.VIEW = { yaw: 0, pitch: 20 };
  F.VIEW_TRI = { yaw: 0, pitch: 35 };
  F.SPHERE_BOX = [-3.4, -3.4, 3.4, 3.4];
  F.P = [40, 20];                            // the point off ℓ (latitude, longitude)
  F.CROSS = [0, -50];                        // where the line through P crosses ℓ
  F.TRI = { A: -30, B: 30, X: 60 };          // the triangle ABP of sphere geometry: A, B on ℓ, P at the top; X on ℓ past B
  F.SQ = { lon: 30, from: 10, to: 70, start: 30, low: 15, high: 60, need: 20 }; // the Saccheri quadrilateral: base from −30 to 30, legs up to latitude h

  // ---------------------------------------------------------------- the triangle BRI (your turn), drawn at half scale
  F.BRI = { B: [-3, -2], I: [3, -2], R: [-0.75, 1.31] };
  F.BRI.L = F.mid(F.BRI.B, F.BRI.R)();       // (−1.875, −0.345)
  F.BRI.N = F.mid(F.BRI.R, F.BRI.I)();       // (1.125, −0.345)
  F.BRI.E = F.mid(F.BRI.B, F.BRI.I)();       // (0, −2)
  F.BRI_BOX = [-3.8, -2.7, 3.8, 2.0];

  // ---------------------------------------------------------------- the three mountain tops (teaser)
  F.PEAKS = [[-4.2, -1.6], [4.2, -1.6], [1.26, 1.93]];
  F.PEAKS_BOX = [-4.8, -2.4, 4.8, 2.6];
  F.peaks = (ctx) => {
    const P = F.PEAKS;
    const sides = [0, 1, 2].map((i) => Line(P[i], P[(i + 1) % 3], { stroke: K.text, width: 2, z: 5 }));
    const dots = P.map((p) => F.dot(p, { r: 5 }));
    const c = [(P[0][0] + P[1][0] + P[2][0]) / 3, (P[0][1] + P[1][1] + P[2][1]) / 3];
    const sum = new Label('\\text{sum} = {?}', { at: c, size: ctx.narrow ? 17 : 20, color: K.muted, z: 9 });
    const mobs = [...sides, ...dots, sum];
    return {
      mobs,
      show: () => Succession([AnimGroup(dots.map((d) => FadeIn(d, { runTime: 0.4 }))), LaggedStart(sides.map((s) => Create(s, { runTime: 0.7 })), { lagRatio: 0.4 }), Write(sum, { runTime: 0.6 })]),
    };
  };

  root.FIG = F;
})(window);
