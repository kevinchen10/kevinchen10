// Line art for "The S.A.S. Similarity Theorem" (window.FIG): a closed box camera with a pinhole and a candle outside it, a candle
// flame and its upside-down image (teardrops), a card with a pinhole, a wall, light rays, right-angle squares, parallel chevrons,
// tick marks' helpers and the teaser's lopsided paper airplane. All new drawings: white strokes for what the geometry uses, gray for
// scenery; the quantity colors are passed in by the lesson.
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
  // a small white dot at a point
  F.dot = (p, o = {}) => {
    const d = new Dot(pt(p), { r: o.r || 3.5, style: { fill: o.color || K.text, stroke: 'none', width: 0 }, z: o.z || 15 });
    d.addUpdater((m) => { m.p = pt(p); });
    return d;
  };

  // ---------------------------------------------------------------- small marks
  // a right-angle square at v between the directions of p and q
  F.square = (ctx, v, p, q, o = {}) => {
    const m = AN.arc(ctx.scene, v, p, q, { right: true, rpx: o.rpx || 10, color: o.color || K.text, width: 1.5, z: o.z || 13, label: '' });
    m.mobs = [m, m.parts.wedge, m.parts.label].filter(Boolean);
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
  // a filled region (no outline), its corners re-read every frame
  F.region = (pts, color, opacity, z = 3) => {
    const m = Poly(pts.map(pt), { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: opacity, z });
    m.addUpdater(() => { m.pts = pts.map(pt); });
    return m;
  };

  // ---------------------------------------------------------------- a flame: a teardrop whose round end sits on `base` and whose
  // point is `tip` (both may be functions); its width is a fixed share of its length
  const dropPts = (b, t, wk = 0.32, n = 32) => {
    const ax = sub(t, b), h = Math.hypot(ax[0], ax[1]) || 1e-9, d = [ax[0] / h, ax[1] / h], nn = [-d[1], d[0]];
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const a = i / n * 2 * Math.PI, yy = (1 - Math.cos(a)) / 2;
      const w = Math.sin(a) * (Math.sin(Math.PI * yy) * 0.55 + (1 - yy) * 0.25) * wk * h;
      pts.push([b[0] + d[0] * yy * h + nn[0] * w, b[1] + d[1] * yy * h + nn[1] * w]);
    }
    return pts;
  };
  F.drop = (base, tip, o = {}) => {
    const m = Poly(dropPts(pt(base), pt(tip), o.wk), { closed: true, stroke: o.color || K.muted, width: o.width || 1.6, fill: o.fill || 'none',
      fillOpacity: o.fillOpacity ?? 0.15, dash: o.dash || null, z: o.z || 6 });
    m.addUpdater(() => { m.pts = dropPts(pt(base), pt(tip), o.wk); });
    return m;
  };

  // a candle body (gray outline) with a wick, the flame above it
  F.candle = (ctx, box, wickTop) => {
    const [x0, y0, x1, y1] = box, look = { stroke: K.muted, width: 1.6, z: 5 };
    const body = Poly([[x0, y0], [x0, y1], [x1, y1], [x1, y0]], Object.assign({ closed: true }, look));
    const cx = (x0 + x1) / 2;
    const wick = Line([cx, y1], [cx, wickTop], look);
    const mobs = [body, wick];
    return { mobs, show: (runTime = 0.6) => Succession([Create(body, { runTime }), Create(wick, { runTime: 0.25 })]) };
  };

  // ---------------------------------------------------------------- the box camera of the hook: a closed box (spec from SAS.BOX)
  // with a pinhole in the middle of its left wall, a candle outside, rays through the hole, and the flame upside down on the back wall
  F.boxCamera = (ctx, B, land) => {
    const look = { stroke: K.text, width: 2, z: 6 }, hole = 0.09;
    const [hx, hy] = B.hole;
    const box = Poly([[hx, hy + hole], [B.x0, B.y1], [B.x1, B.y1], [B.x1, B.y0], [B.x0, B.y0], [hx, hy - hole]], look);
    // the hole: two short white ticks across the wall's ends at the gap
    const lip = [Line([hx - 0.12, hy + hole], [hx + 0.12, hy + hole], { stroke: K.text, width: 2, z: 7 }),
      Line([hx - 0.12, hy - hole], [hx + 0.12, hy - hole], { stroke: K.text, width: 2, z: 7 })];
    const fl = B.flame, cx = B.candleX;
    const candle = F.candle(ctx, [cx - 0.3, B.candleBase, cx + 0.3, fl[0] - 0.12], fl[0]);
    const flame = F.drop([cx, fl[0]], [cx, fl[1]], { color: K.text, width: 2, fill: K.text, fillOpacity: 0.12, z: 7 });
    // on the back wall: the image, upside down and twice as tall, its point at the bottom
    const iTop = land(fl[0]), iBot = land(fl[1]), ix = B.x1 - 0.22;
    const image = F.drop([ix, iTop], [ix, iBot], { color: K.text, width: 1.8, fill: K.text, fillOpacity: 0.12, z: 7, wk: 0.16 });
    const rayLook = { stroke: K.muted, width: 1.4, dash: '6 4', z: 4 };
    const rays = [Line([cx, fl[1]], [B.x1, land(fl[1])], rayLook), Line([cx, fl[0]], [B.x1, land(fl[0])], rayLook)];
    const word = halo(new Label('\\text{pinhole}', { at: [hx, hy], align: 'right', dx: -10 * ui(ctx), dy: -18 * ui(ctx), size: ctx.narrow ? 12 : 14, color: K.muted, z: 20 }));
    return {
      box, lip, candle, flame, image, rays, word, mobs: [box, ...lip, ...candle.mobs, flame, image, ...rays, word],
      showBox: () => Succession([Create(box, { runTime: 1.2 }), AnimGroup(lip.map((m) => Create(m, { runTime: 0.3 }))), FadeIn(word, { runTime: 0.4 })]),
      showCandle: () => Succession([candle.show(), Create(flame, { runTime: 0.6 })]),
    };
  };

  // a wall: a gray vertical line with short hatching on its far side
  F.wall = (ctx, x, y0, y1) => {
    const look = { stroke: K.muted, width: 1.6, z: 4 };
    const line = Line([x, y0], [x, y1], Object.assign({}, look, { width: 2.2 }));
    const hatch = [];
    for (let y = y0 + 0.25; y < y1; y += 0.4) hatch.push(Line([x, y], [x + 0.25, y + 0.25], Object.assign({}, look, { width: 1.2 })));
    const mobs = [line, ...hatch];
    return { mobs, show: (runTime = 0.6) => Succession([Create(line, { runTime }), LaggedStart(hatch.map((m) => Create(m, { runTime: 0.15 })), { lagRatio: 0.2 })]) };
  };

  // the card: a thick gray segment at x = p() from y0 to y1 with a pinhole gap at height hy
  F.card = (ctx, px, y0, y1, hy) => {
    const g = 0.07, look = { stroke: K.muted, width: 3.5, z: 9 };
    const top = live([() => [pt(px), hy + g], () => [pt(px), y1]], look);
    const bot = live([() => [pt(px), y0], () => [pt(px), hy - g]], look);
    const mobs = [top, bot];
    return { mobs, show: (runTime = 0.6) => AnimGroup([Create(top, { runTime }), Create(bot, { runTime })]) };
  };

  // a gray arrow along the floor from p to q (where the card will slide)
  F.arrow = (ctx, p, q, o = {}) => {
    const line = Line(p, q, { stroke: o.color || K.muted, width: 1.6, dash: '6 4', z: 4 });
    const head = F.chevrons(ctx, p, q, 1, { color: o.color || K.muted, at: 1, size: 9 });
    return { mobs: [line, ...head.mobs], show: () => Succession([Create(line, { runTime: 0.6 }), head.show(0.3)]) };
  };

  // ---------------------------------------------------------------- the teaser: a lopsided paper airplane seen from above
  F.plane = (ctx, P) => {
    const paper = F.region([P.B, P.A, P.C], K.text, 0.08, 2);
    const edge = Poly([P.B, P.A, P.C], { closed: true, stroke: K.text, width: 2, z: 6 });
    const fold = Line(P.B, P.D, { stroke: K.muted, width: 1.6, dash: '6 4', z: 5 });
    const mobs = [paper, edge, fold];
    return { mobs, show: () => Succession([Create(edge, { runTime: 1.2 }), AnimGroup([FadeIn(paper, { runTime: 0.5 }), Create(fold, { runTime: 0.7 })])]) };
  };

  root.FIG = F;
})(window);
