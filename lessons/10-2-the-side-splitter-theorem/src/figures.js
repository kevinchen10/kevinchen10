// Line art for "The Side-Splitter Theorem" (window.FIG): the valley with its dam and town, the dam seen whole with the water
// pressing on it, a triangle cut by a line parallel to its base (every figure of the lesson: the dam's cross section, the
// midsegment triangle, the general triangle of the proof, the your-turn triangle), parallel chevrons, arrows, right-angle
// squares, the two triangles of the area idea, and the photo that grows into a poster. All new drawings: white strokes,
// gray for the scenery and the water (never blue); the quantity colors are passed in by the lesson.
(function (root) {
  const { Line, Poly, Arc, Dot, Label, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession } = E;
  const SP = root.SPLIT;
  const K = {
    text: '#FFFFFF', muted: '#888888', dim: '#555555', gold: '#F0AC5F', pink: '#EE8FC6', vio: '#8C93F5', teal: '#5CD0B3', lav: '#C08CE8',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const ui = (ctx) => ctx.uiScale;
  const pt = (p) => (typeof p === 'function' ? p() : p);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const unit = (v) => { const L = Math.hypot(v[0], v[1]) || 1; return [v[0] / L, v[1] / L]; };
  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const onStage = (list) => list.filter((m) => m && m.scene);
  const fade = (list, runTime = 0.5) => { const l = onStage([...new Set(list.flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };
  F.fade = fade;

  // a label with a thin black halo, so it stays readable over the water's hatching and the figure's lines
  const halo = (lab) => {
    const orig = lab.createEl.bind(lab);
    lab.createEl = () => { const el = orig(); el.style.textShadow = '0 0 3px #000, 0 0 3px #000, 0 0 2px #000'; return el; };
    return lab;
  };
  F.halo = halo;
  // a world label's box [x0, y0, x1, y1] in world units, grown by pad px on every side
  F.labelBox = (ctx, lab, pad = 0) => {
    const u = ui(ctx), k = 1 / ctx.scene.cam.s, p = pt(lab.at);
    const m = W.measure(lab.content, { tex: true, size: lab.size * u });
    const cx = p[0] + lab.dx * k, cy = p[1] - lab.dy * k, hw = (m.w / 2 + pad * u) * k, hh = (m.h / 2 + pad * u) * k;
    return [cx - hw, cy - hh, cx + hw, cy + hh];
  };

  // a name beside a point, pushed `gap` px along the heading head() (radians, y up), clear of the label's own box
  F.name = (ctx, p, tex, head, o = {}) => {
    const u = ui(ctx), size = o.size || (ctx.narrow ? 17 : 19);
    const lab = halo(new Label(tex, { at: () => pt(p), size, color: o.color || K.text, z: o.z || 22 }));
    lab.addUpdater(() => {
      const h = head(), ux = Math.cos(h), uy = Math.sin(h);
      const m = W.measure(lab.content, { tex: true, size: lab.size * u });
      const off = (o.gap ?? 9) * u + Math.min(Math.abs(m.w / 2 / (ux || 1e-9)), Math.abs(m.h / 2 / (uy || 1e-9)));
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  };
  const heading = (from, to) => () => { const a = pt(from), b = pt(to); return Math.atan2(b[1] - a[1], b[0] - a[0]); };

  // ---------------------------------------------------------------- small marks
  // chevrons pointing p->q at the middle of pq, n of them, size px (they read the same at every zoom)
  F.chevrons = (ctx, p, q, n = 1, o = {}) => {
    const u = ui(ctx), s = (o.size || 7) * u, gap = 6 * u;
    const mobs = [];
    for (let k = 0; k < n; k++) {
      const m = Poly([[0, 0], [0, 0], [0, 0]], { stroke: o.color || K.muted, width: 2, z: o.z || 14 });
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

  // an arrow from a to b (world points or functions) with a head of `head` px
  F.arrow = (ctx, a, b, o = {}) => {
    const u = ui(ctx), hp = (o.head || 9) * u;
    const shaft = Line(pt(a), pt(b), { stroke: o.color || K.muted, width: o.width || 2, z: o.z || 12 });
    shaft.addUpdater(() => { shaft.pts = [pt(a), pt(b)]; });
    const head = Poly([[0, 0], [0, 0], [0, 0]], { stroke: o.color || K.muted, width: o.width || 2, z: o.z || 12 });
    head.addUpdater(() => {
      const p = pt(a), q = pt(b), d = unit(sub(q, p)), nn = [-d[1], d[0]], k1 = hp / (head.scene ? head.scene.cam.s : 40);
      head.pts = [[q[0] - d[0] * k1 + nn[0] * k1 * 0.6, q[1] - d[1] * k1 + nn[1] * k1 * 0.6], q, [q[0] - d[0] * k1 - nn[0] * k1 * 0.6, q[1] - d[1] * k1 - nn[1] * k1 * 0.6]];
    });
    const mobs = [shaft, head];
    return { mobs, show: (runTime = 0.6) => Succession([Create(shaft, { runTime }), Create(head, { runTime: 0.2 })]) };
  };

  // a right-angle square at v between the directions of p and q
  F.square = (ctx, v, p, q, o = {}) => {
    const m = AN.arc(ctx.scene, v, p, q, { right: true, rpx: o.rpx || 11, color: o.color || K.text, width: 1.5, z: o.z || 13, label: '' });
    m.mobs = [m, m.parts.wedge, m.parts.label];
    return m;
  };

  // ---------------------------------------------------------------- a triangle cut by a line parallel to its base
  // spec { top, b1, b2, c1, c2 (points or functions; c1 on top->b1, c2 on top->b2), names: { top, b1, b2, c1, c2 } (KaTeX; '' none),
  //        labels: { t1, d1, t2, d2, cut, base } (KaTeX on the pieces), colors: { t1, d1, t2, d2, cut, base }, width, size }
  // pieces: t1 = top-c1, d1 = c1-b1, t2 = top-c2, d2 = c2-b2, cut = c1-c2, base = b1-b2
  F.cutTri = (ctx, spec) => {
    const sc = ctx.scene, n = ctx.narrow;
    const P = { top: spec.top, b1: spec.b1, b2: spec.b2, c1: spec.c1, c2: spec.c2 };
    const cen = () => { const a = pt(P.top), b = pt(P.b1), c = pt(P.b2); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; };
    const col = Object.assign({ t1: K.gold, d1: K.pink, t2: K.vio, d2: K.teal, cut: K.lav, base: K.text }, spec.colors || {});
    const labels = spec.labels || {};
    const ends = { t1: ['top', 'c1'], d1: ['c1', 'b1'], t2: ['top', 'c2'], d2: ['c2', 'b2'], cut: ['c1', 'c2'], base: ['b1', 'b2'] };
    const seg = {};
    for (const k of Object.keys(ends)) {
      const [a, b] = ends[k];
      seg[k] = CH5.seg(sc, P[a], P[b], { color: col[k], width: spec.width || 2.5, label: labels[k] || '', side: 'auto', away: cen, size: spec.size || (n ? 16 : 18), labelGap: 9, z: k === 'cut' ? 11 : 10 });
      halo(seg[k].label);
    }
    // vertex names point away from the centroid; a cut point's name points straight out of its side
    const nm = spec.names || {};
    const out = (k, a, b) => () => {
      const p = pt(P[k]), d = unit(sub(pt(P[b]), pt(P[a]))), c = cen();
      let nn = [-d[1], d[0]];
      if ((p[0] - c[0]) * nn[0] + (p[1] - c[1]) * nn[1] < 0) nn = [-nn[0], -nn[1]];
      return Math.atan2(nn[1], nn[0]);
    };
    const names = {};
    for (const k of ['top', 'b1', 'b2']) if (nm[k]) names[k] = F.name(ctx, P[k], nm[k], heading(cen, P[k]));
    if (nm.c1) names.c1 = F.name(ctx, P.c1, nm.c1, out('c1', 'top', 'b1'));
    if (nm.c2) names.c2 = F.name(ctx, P.c2, nm.c2, out('c2', 'top', 'b2'));
    const dots = {};
    for (const k of ['c1', 'c2']) {
      const d = new Dot(pt(P[k]), { r: 3.5, style: { fill: K.text, stroke: 'none', width: 0 }, z: 15 });
      d.addUpdater((m) => { m.p = pt(P[k]); });
      dots[k] = d;
    }
    const T = { P, seg, names, dots, cen };
    T.sideMobs = (k) => seg[k].mobs;
    T.mobs = () => [...Object.values(seg).flatMap((s) => s.mobs), ...Object.values(names), ...Object.values(dots)];
    // draw the outline (the two sides in their pieces, then the base), the names of the corners
    T.showOutline = (runTime = 0.9) => AnimGroup([
      LaggedStart([Succession([Create(seg.t1.line, { runTime: runTime * 0.5 }), Create(seg.d1.line, { runTime: runTime * 0.5 })]),
        Succession([Create(seg.t2.line, { runTime: runTime * 0.5 }), Create(seg.d2.line, { runTime: runTime * 0.5 })]),
        Create(seg.base.line, { runTime })], { lagRatio: 0.2 }),
      AnimGroup(['top', 'b1', 'b2'].filter((k) => names[k]).map((k) => Write(names[k], { runTime: 0.5 }))),
    ]);
    // the cut points and their names
    T.showPoints = (runTime = 0.5) => AnimGroup(['c1', 'c2'].flatMap((k) => [FadeIn(dots[k], { runTime }), names[k] && Write(names[k], { runTime })].filter(Boolean)));
    T.showCut = (runTime = 0.8) => Create(seg.cut.line, { runTime });
    T.showLabels = (keys, runTime = 0.5) => AnimGroup(keys.filter((k) => seg[k].label.content).map((k) => Write(seg[k].label, { runTime })));
    T.label = (k, tex, color) => { seg[k].set({ label: tex }); if (color) seg[k].set({ labelColor: color }); return seg[k].label; };
    T.region = (pad = 0.5) => {
      const ps = ['top', 'b1', 'b2'].map((k) => pt(P[k]));
      return [Math.min(...ps.map((p) => p[0])) - pad, Math.min(...ps.map((p) => p[1])) - pad, Math.max(...ps.map((p) => p[0])) + pad, Math.max(...ps.map((p) => p[1])) + pad];
    };
    return T;
  };

  // a filled triangle region (no outline)
  F.region = (pts, color, opacity, z = 3) => {
    const m = Poly(pts.map(pt), { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: opacity, z });
    m.addUpdater(() => { m.pts = pts.map(pt); });
    return m;
  };
  // a dashed white segment (an altitude or a helper line)
  F.dashed = (p, q, o = {}) => {
    const m = Line(pt(p), pt(q), { stroke: o.color || K.text, width: o.width || 1.6, dash: o.dash || '6 5', z: o.z || 9 });
    m.addUpdater(() => { m.pts = [pt(p), pt(q)]; });
    return m;
  };

  // ---------------------------------------------------------------- the valley above the town
  F.valley = (ctx) => {
    const V = SP.VALLEY, u = ui(ctx);
    const gray = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.muted, width: 1.6, z: 4 }, o));
    const hills = [gray(V.ridgeL), gray(V.ridgeR), gray(V.floorL), gray(V.floorR)];
    const dam = Poly(V.dam, { closed: true, stroke: K.text, width: 2, fill: K.black, fillOpacity: 1, z: 8 });
    const lake = [gray([[-1.0, 1.75], [1.0, 1.75]], { width: 1, dash: '5 5' }), gray([[-0.7, 1.95], [0.7, 1.95]], { width: 1, dash: '5 5' })];
    const river = gray(V.river, { width: 2.5, z: 5 });
    const houses = V.houses.map(([x, y], i) => {
      const w = 0.62, h = 0.42, r = 0.32;
      return Poly([[x - w / 2, y], [x + w / 2, y], [x + w / 2, y + h], [x, y + h + r], [x - w / 2, y + h], [x - w / 2, y]], { stroke: K.text, width: 1.6, z: 6 + (i % 2) });
    });
    const town = new Label('\\text{Johnstown}', { at: V.town, size: ctx.narrow ? 14 : 16, color: K.muted, z: 20 });
    const year = new Label('\\text{1889}', { at: [V.box[0] + 0.3, V.box[3] - 0.3], align: 'left', valign: 'top', size: ctx.narrow ? 15 : 17, color: K.muted, z: 20 });
    const crack = Poly(V.crack, { stroke: K.text, width: 2, z: 9 });
    const flood = Poly(V.river, { stroke: K.muted, width: 26 * u, strokeOpacity: 0.45, z: 3 });
    const floodSide = [Poly(V.floorL.slice(0, 3), { stroke: K.muted, width: 14 * u, strokeOpacity: 0.3, z: 3 }), Poly(V.floorR.slice(0, 3), { stroke: K.muted, width: 14 * u, strokeOpacity: 0.3, z: 3 })];
    const T = { mobs: [...hills, dam, ...lake, river, ...houses, town, year, crack, flood, ...floodSide] };
    T.draw = () => Succession([
      AnimGroup([LaggedStart(hills.map((m) => Create(m, { runTime: 1 })), { lagRatio: 0.15 }), Write(year, { runTime: 0.6 })]),
      AnimGroup([Create(dam, { runTime: 0.8 }), ...lake.map((m) => Create(m, { runTime: 0.8 })), Create(river, { runTime: 1.2 })]),
      AnimGroup([LaggedStart(houses.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 }), Write(town, { runTime: 0.6 })]),
    ]);
    T.burst = () => Succession([Create(crack, { runTime: 0.5 }), AnimGroup([Create(flood, { runTime: 2.2 }), ...floodSide.map((m) => Create(m, { runTime: 2.2 }))])]);
    return T;
  };

  // ---------------------------------------------------------------- the dam seen whole, with the water pressing on it
  // water: gray fill and dashed hatching left of the face DM up to the water's height, the surface line out to the left
  // o.clear: () => a Label (or null) the hatching keeps clear of: a dashed line that would pass through the label's box
  // stops short of it, so the label on the wet face (its "?", later "200 m") never sits on a line
  F.water = (ctx, o = {}) => {
    const d = SP.DAM, x0 = d.box[0], h = d.water;
    const face = (y) => d.M[0] + (d.D[0] - d.M[0]) * y / d.D[1];
    const body = Poly([[x0, 0], d.M, d.Y, [x0, h]], { closed: true, stroke: 'none', width: 0, fill: K.muted, fillOpacity: 0.22, z: 2 });
    const hatch = [1.4, 2.8, 4.2, 5.6].map((y) => {
      const m = Line([x0 + 0.3, y], [face(y) - 0.35, y], { stroke: K.muted, width: 1, dash: '6 6', z: 3 });
      if (o.clear) {
        m.addUpdater(() => {
          let end = face(y) - 0.35;
          const lab = o.clear(), b = lab && m.scene ? F.labelBox(ctx, lab, 8) : null;
          if (b && y >= b[1] && y <= b[3] && end > b[0]) end = Math.max(x0 + 0.3, b[0]);
          m.pts = [[x0 + 0.3, y], [end, y]];
        });
      }
      return m;
    });
    const surface = Line([x0, h], d.Y, { stroke: K.muted, width: 2, z: 4 });
    const ground = Line([x0, 0], [d.box[2], 0], { stroke: K.muted, width: 1.5, z: 3 });
    const T = { body, hatch, surface, ground, mobs: [body, ...hatch, surface, ground] };
    T.show = (runTime = 0.8) => AnimGroup([Create(ground, { runTime }), FadeIn(body, { runTime }), Create(surface, { runTime }), LaggedStart(hatch.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 })]);
    return T;
  };

  // the dam as a long wall: its front face is the triangle DAM, its back face the same triangle pushed back
  F.prism = (ctx) => {
    const d = SP.DAM, k = d.depth, back = (p) => [p[0] + k[0], p[1] + k[1]];
    const front = Poly([d.D, d.A, d.M], { closed: true, stroke: K.text, width: 2.5, fill: K.black, fillOpacity: 1, z: 8 });
    const rear = Poly([back(d.D), back(d.A)], { stroke: K.muted, width: 1.6, z: 6 });
    const edges = [Line(d.D, back(d.D), { stroke: K.muted, width: 1.6, z: 6 }), Line(d.A, back(d.A), { stroke: K.muted, width: 1.6, z: 6 })];
    const T = { front, rear, edges, mobs: [front, rear, ...edges] };
    T.show = (runTime = 1) => AnimGroup([Create(front, { runTime }), LaggedStart([...edges, rear].map((m) => Create(m, { runTime: runTime * 0.6 })), { lagRatio: 0.3 })]);
    T.flatten = () => fade([rear, ...edges], 0.8);
    return T;
  };

  // the push of the water: arrows square to the face, longer the deeper they are
  F.push = (ctx) => {
    const d = SP.DAM, along = unit(sub(d.D, d.M)), into = [along[1], -along[0]]; // the face's normal, pointing into the dam
    const ys = [0.9, 2.3, 3.7, 5.1, 6.3];
    const arrows = ys.map((y) => {
      const p = lerp(d.M, d.D, y / d.D[1]), L = 0.35 + (d.water - y) * 0.32;
      return F.arrow(ctx, [p[0] - into[0] * (L + 0.15), p[1] - into[1] * (L + 0.15)], [p[0] - into[0] * 0.15, p[1] - into[1] * 0.15], { color: K.text, width: 2 });
    });
    return { arrows, mobs: arrows.flatMap((a) => a.mobs), show: () => LaggedStart(arrows.slice().reverse().map((a) => a.show(0.5)), { lagRatio: 0.25 }) };
  };

  // ---------------------------------------------------------------- the two triangles of the area idea
  F.idea = (ctx) => {
    const I = SP.IDEA, n = ctx.narrow, sz = n ? 17 : 19;
    const left = Poly([I.b0, I.b1, I.apex], { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.12, z: 6 });
    const right = Poly([I.b1, I.b2, I.apex], { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.06, z: 6 });
    const base2 = Line(I.b0, I.b1, { stroke: K.gold, width: 4, z: 8 }), base3 = Line(I.b1, I.b2, { stroke: K.pink, width: 4, z: 8 });
    const l2 = new Label('2', { at: lerp(I.b0, I.b1, 0.5), valign: 'top', dy: 8 * ui(ctx), size: sz, color: K.gold, z: 20 });
    const l3 = new Label('3', { at: lerp(I.b1, I.b2, 0.5), valign: 'top', dy: 8 * ui(ctx), size: sz, color: K.pink, z: 20 });
    const alt = Line(I.apex, I.foot, { stroke: K.text, width: 1.6, dash: '6 5', z: 9 });
    const h = halo(new Label('h', { at: lerp(I.apex, I.foot, 0.45), align: 'left', dx: 7 * ui(ctx), size: sz, color: K.text, z: 20 }));
    const sq = F.square(ctx, I.foot, I.b2, I.apex);
    const T = { left, right, base2, base3, alt, mobs: [left, right, base2, base3, l2, l3, alt, h, ...sq.mobs] };
    // the two triangles and their bases, then the shared altitude
    T.showBases = () => Succession([
      AnimGroup([Create(left, { runTime: 0.9 }), Create(right, { runTime: 0.9 })]),
      AnimGroup([Create(base2, { runTime: 0.5 }), Create(base3, { runTime: 0.5 }), Write(l2, { runTime: 0.5 }), Write(l3, { runTime: 0.5 })]),
    ]);
    T.showAlt = () => AnimGroup([Create(alt, { runTime: 0.7 }), sq.show(), Write(h, { runTime: 0.5 })]);
    return T;
  };

  // ---------------------------------------------------------------- the teaser: a photo that grows into a poster
  F.poster = (ctx) => {
    const st = { s: 1 };
    const o = [-1.9, -0.4], w0 = 1.1, h0 = 0.8;
    const at = (u, v) => () => [o[0] + u * w0 * st.s, o[1] + v * h0 * st.s];
    const live = (pts, opts) => { const m = Poly(pts.map(pt), opts); m.addUpdater(() => { m.pts = pts.map(pt); }); return m; };
    const frame = live([at(0, 0), at(1, 0), at(1, 1), at(0, 1)], { closed: true, stroke: K.text, width: 2, z: 8 });
    const house = live([at(0.15, 0.12), at(0.45, 0.12), at(0.45, 0.42), at(0.3, 0.6), at(0.15, 0.42), at(0.15, 0.12)], { stroke: K.muted, width: 1.5, z: 9 });
    const trunk = live([at(0.72, 0.12), at(0.72, 0.4)], { stroke: K.muted, width: 1.5, z: 9 });
    const crown = new Arc([0, 0], 0.1, 0, 360, { stroke: K.muted, width: 1.5, z: 9 });
    crown.addUpdater(() => { crown.c = at(0.72, 0.58)(); crown.r = 0.17 * h0 * st.s; });
    // a cartoon man holding the photo by its lower left corner
    const man = [
      new Arc([-3.2, 1.75], 0.32, 0, 360, { stroke: K.text, width: 2, z: 8 }),
      Line([-3.2, 1.43], [-3.2, 0.2], { stroke: K.text, width: 2, z: 8 }),
      Line([-3.2, 0.2], [-3.55, -1.1], { stroke: K.text, width: 2, z: 8 }),
      Line([-3.2, 0.2], [-2.85, -1.1], { stroke: K.text, width: 2, z: 8 }),
      Line([-3.2, 1.05], [-3.75, 0.25], { stroke: K.text, width: 2, z: 8 }),
    ];
    const arm = live([() => [-3.2, 1.05], at(0, 0.3)], { stroke: K.text, width: 2, z: 8 });
    const T = { st, mobs: [frame, house, trunk, crown, ...man, arm] };
    T.box = [-4.2, -1.5, 3.4, 3.6];
    T.show = () => Succession([LaggedStart(man.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.2 }),
      AnimGroup([Create(frame, { runTime: 0.6 }), Create(arm, { runTime: 0.5 })]), AnimGroup([Create(house, { runTime: 0.6 }), Create(trunk, { runTime: 0.4 }), Create(crown, { runTime: 0.6 })])]);
    T.grow = (to = 4.2, runTime = 2.4) => E.tween(st, { s: to }, { runTime });
    return T;
  };

  root.FIG = F;
})(window);
