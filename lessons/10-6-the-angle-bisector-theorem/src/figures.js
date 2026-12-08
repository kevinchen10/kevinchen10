// Line art for "The Angle Bisector Theorem" (window.FIG): small gliding paper airplanes, a paper fill, live segments and labels
// that follow moving points, side labels pushed off their side, chevrons for parallel lines, the gray Side-Splitter sketch, the
// gray note about the earlier angle-halving theorem, and the teaser's ball diamonds. All new drawings: white strokes for what the
// geometry uses, gray for scenery; the quantity colors are passed in by the lesson.
(function (root) {
  const { Line, Poly, Label, Dot, Create, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', dim: '#555555', gold: '#F0AC5F', pink: '#EE8FC6', vio: '#8C93F5', teal: '#5CD0B3', lav: '#C08CE8',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const ui = (ctx) => ctx.uiScale;
  const pt = (p) => (typeof p === 'function' ? p() : p);
  F.pt = pt;
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const unit = (v) => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  F.lerp = lerp;
  const onStage = (list) => list.filter((m) => m && m.scene);
  const fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };
  F.fade = fade;
  // a polyline whose points are re-read every frame (points or functions)
  const live = (pts, o) => { const m = Poly(pts.map(pt), o); m.addUpdater(() => { m.pts = pts.map(pt); }); return m; };
  F.live = live;
  // a segment whose ends are re-read every frame
  F.seg = (p, q, o = {}) => live([p, q], Object.assign({ stroke: K.text, width: 2, z: 8 }, o));

  // a label with a thin black halo, so it stays readable over lines
  const halo = (lab) => {
    const orig = lab.createEl.bind(lab);
    lab.createEl = () => { const el = orig(); el.style.textShadow = '0 0 3px #000, 0 0 3px #000, 0 0 2px #000'; return el; };
    return lab;
  };
  F.halo = halo;
  // a world label with a halo
  F.wlab = (tex, at, o = {}) => halo(new Label(tex, Object.assign({ at, size: 17, color: K.text, z: 22 }, o)));

  // a name beside a point, pushed gap px along the heading head (degrees, y up; a number or a function), clear of its own box
  F.name = (ctx, p, tex, head, o = {}) => {
    const u = ui(ctx), size = o.size || (ctx.narrow ? 17 : 19);
    const lab = halo(new Label(tex, { at: () => pt(p), size, color: o.color || K.text, z: o.z || 22 }));
    lab.addUpdater(() => {
      const h = (typeof head === 'function' ? head() : head) * Math.PI / 180, ux = Math.cos(h), uy = Math.sin(h);
      const m = W.measure(lab.content, { tex: true, size: lab.size * u });
      const off = (o.gap ?? 7) * u + Math.min(Math.abs(m.w / 2 / (ux || 1e-9)), Math.abs(m.h / 2 / (uy || 1e-9)));
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  };
  // a label beside segment pq at fraction `at`, pushed gap px off it on the side away from the point `away`
  F.sideLabel = (ctx, p, q, tex, away, o = {}) => {
    const u = ui(ctx);
    const lab = halo(new Label(tex, { at: () => lerp(pt(p), pt(q), o.at ?? 0.5), size: o.size || (ctx.narrow ? 15 : 17), color: o.color || K.text, z: o.z || 22 }));
    lab.addUpdater(() => {
      const a = pt(p), b = pt(q), d = unit(sub(b, a)), m = lerp(a, b, o.at ?? 0.5), w = pt(away);
      let nn = [-d[1], d[0]];
      if ((w[0] - m[0]) * nn[0] + (w[1] - m[1]) * nn[1] > 0) nn = [-nn[0], -nn[1]];
      const ext = W.measure(lab.content, { tex: true, size: lab.size * u });
      const off = (o.gap ?? 8) * u + Math.min(Math.abs(ext.w / 2 / (nn[0] || 1e-9)), Math.abs(ext.h / 2 / (nn[1] || 1e-9)));
      lab.dx = nn[0] * off; lab.dy = -nn[1] * off;
    });
    return lab;
  };
  // a small white dot at a point
  F.dot = (p, o = {}) => {
    const d = new Dot(pt(p), { r: o.r || 3.5, style: { fill: o.color || K.text, stroke: 'none', width: 0 }, z: o.z || 15 });
    d.addUpdater((m) => { m.p = pt(p); });
    return d;
  };
  // a filled region (no outline), its corners re-read every frame
  F.region = (pts, color, opacity, z = 3) => {
    const m = Poly(pts.map(pt), { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: opacity, z });
    m.addUpdater(() => { m.pts = pts.map(pt); });
    return m;
  };
  // chevrons pointing p->q at fraction `at` of pq, n of them, size px (they read the same at every zoom)
  F.chevrons = (ctx, p, q, n = 1, o = {}) => {
    const u = ui(ctx), s = (o.size || 7) * u, gap = 6 * u;
    const mobs = [];
    for (let k = 0; k < n; k++) {
      const m = Poly([[0, 0], [0, 0], [0, 0]], { stroke: o.color || K.muted, width: o.width || 2, z: o.z || 14 });
      m.addUpdater(() => {
        const a = pt(p), b = pt(q), d = unit(sub(b, a)), nn = [-d[1], d[0]], k1 = 1 / (m.scene ? m.scene.cam.s : 40);
        const mid = lerp(a, b, o.at ?? 0.5), off = (k - (n - 1) / 2) * gap * k1;
        const tip = [mid[0] + d[0] * (off + s * 0.5 * k1), mid[1] + d[1] * (off + s * 0.5 * k1)];
        const back = [tip[0] - d[0] * s * k1, tip[1] - d[1] * s * k1];
        m.pts = [[back[0] + nn[0] * s * 0.7 * k1, back[1] + nn[1] * s * 0.7 * k1], tip, [back[0] - nn[0] * s * 0.7 * k1, back[1] - nn[1] * s * 0.7 * k1]];
      });
      mobs.push(m);
    }
    return { mobs, show: (runTime = 0.5) => AnimGroup(mobs.map((m) => Create(m, { runTime }))), hide: () => fade(mobs) };
  };

  // a short tick across the middle of an angle mark (AN.arc), so two halves of a bisected angle drawn at one radius read as two
  // equal marks instead of one arc over the whole angle
  F.arcTick = (arc, o = {}) => live([() => arc.mid(1 - (o.half ?? 0.27)), () => arc.mid(1 + (o.half ?? 0.27))],
    { stroke: o.color || K.lav, width: o.width || 2, z: o.z || 12 });
  F.arcTicks = (arcs, o = {}) => arcs.map((a) => F.arcTick(a, o));

  // ---------------------------------------------------------------- a small paper airplane seen from above, nose at `at()` pointing
  // along heading `deg()` (degrees); its two wings, a faint paper fill and the fold down the middle
  const DART = { nose: [0.55, 0], left: [-0.45, 0.42], right: [-0.45, -0.42], tail: [-0.3, 0] };
  F.dart = (at, deg, o = {}) => {
    const s = o.scale || 1;
    const place = (q) => () => {
      const a = pt(at), h = pt(deg) * Math.PI / 180, c = Math.cos(h), n = Math.sin(h);
      return [a[0] + s * (q[0] * c - q[1] * n), a[1] + s * (q[0] * n + q[1] * c)];
    };
    const P = { nose: place(DART.nose), left: place(DART.left), right: place(DART.right), tail: place(DART.tail) };
    const paper = F.region([P.nose, P.left, P.tail, P.right], K.muted, 0.15, 6);
    const edge = live([P.nose, P.left, P.tail, P.right, P.nose], { stroke: K.text, width: 1.8, z: 7 });
    const fold = live([P.nose, P.tail], { stroke: K.text, width: 1.2, z: 7 });
    return { mobs: [paper, edge, fold], show: (runTime = 0.4) => AnimGroup([FadeIn(paper, { runTime }), Create(edge, { runTime }), Create(fold, { runTime })]) };
  };

  // ---------------------------------------------------------------- the gray Side-Splitter sketch: a triangle P, Q, T with a line
  // parallel to PQ cutting its other two sides at fraction t from T; chevrons mark the parallel pair. `map` turns model points to world.
  F.splitSketch = (ctx, S, map) => {
    const look = { stroke: K.muted, width: 1.6, z: 4 };
    const P = map(S.P), Q = map(S.Q), T = map(S.T), a = map(lerp(S.T, S.P, S.t)), b = map(lerp(S.T, S.Q, S.t));
    const tri = Poly([P, Q, T], Object.assign({ closed: true }, look));
    const cut = Line(a, b, Object.assign({}, look, { width: 2 }));
    const ch = [F.chevrons(ctx, P, Q, 1, { color: K.muted }), F.chevrons(ctx, a, b, 1, { color: K.muted })];
    const mobs = [tri, cut, ...ch.flatMap((c) => c.mobs)];
    return {
      mobs, tri, cut,
      show: () => Succession([Create(tri, { runTime: 0.8 }), Create(cut, { runTime: 0.5 }), AnimGroup(ch.map((c) => c.show(0.4)))]),
    };
  };

  // ---------------------------------------------------------------- the gray note: an angle at O with its bisector and two equal
  // halves, the words "each half is half the whole" under it
  F.halvesNote = (ctx, N, map, words) => {
    const look = { stroke: K.muted, width: 1.6, z: 4 }, RAD = Math.PI / 180;
    const ray = (deg) => map([N.O[0] + N.len * Math.cos(deg * RAD), N.O[1] + N.len * Math.sin(deg * RAD)]);
    const O = map(N.O), pa = ray(N.a), pb = ray(N.b), pm = ray((N.a + N.b) / 2);
    const rays = [Line(O, pa, look), Line(O, pb, look)];
    const mid = Line(O, pm, Object.assign({}, look, { dash: '5 4' }));
    const arcs = [AN.arc(ctx.scene, O, pa, pm, { color: K.muted, rpx: 26, width: 1.6, label: '', z: 5 }),
      AN.arc(ctx.scene, O, pm, pb, { color: K.muted, rpx: 32, width: 1.6, label: '', z: 5 })];
    const xs = [O, pa, pb].map((p) => p[0]), ys = [O, pa, pb].map((p) => p[1]);
    const text = F.wlab(words, [(Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...ys)], { valign: 'top', dy: 10 * ui(ctx), size: ctx.narrow ? 13 : 15, color: K.muted });
    const mobs = [...rays, mid, ...arcs, text];
    return {
      mobs, text,
      show: () => Succession([AnimGroup(rays.map((m) => Create(m, { runTime: 0.5 }))), Create(mid, { runTime: 0.4 }),
        AnimGroup([...arcs.map((m) => m.show()), E.Write(text, { runTime: 0.6 })])]),
    };
  };

  // ---------------------------------------------------------------- the teaser: a ball diamond, a square turned 45 degrees with
  // small gray squares for the bases, centered at c with side s
  F.diamond = (ctx, c, s, o = {}) => {
    const h = s / Math.SQRT2;
    const corners = [[c[0], c[1] - h], [c[0] + h, c[1]], [c[0], c[1] + h], [c[0] - h, c[1]]];
    const edge = Poly(corners, { closed: true, stroke: o.color || K.text, width: 2, z: 6 });
    const b = 0.16;
    const bases = corners.slice(1).map((p) => Poly([[p[0], p[1] - b], [p[0] + b, p[1]], [p[0], p[1] + b], [p[0] - b, p[1]]], { closed: true, stroke: K.muted, width: 1.4, fill: K.muted, fillOpacity: 0.4, z: 7 }));
    const mobs = [edge, ...bases];
    return { mobs, show: () => Succession([Create(edge, { runTime: 1 }), LaggedStart(bases.map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.4 })]) };
  };

  root.FIG = F;
})(window);
