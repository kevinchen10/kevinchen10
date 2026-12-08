// Line art for "Perimeters and Areas of Similar Polygons" (window.FIG): live polygons and labels that follow moving points, names
// pushed off their corner, side labels pushed off their side, the ball diamonds with their bases, and the gray tiling copies.
// All new drawings: white strokes for what the geometry uses, gray for scenery; the quantity colors are passed in by the lesson.
(function (root) {
  const { Poly, Label, Dot, Create, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession } = E;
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
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };

  // a polyline (or, with closed, a polygon) whose points are re-read every frame: an array of points or functions, or one
  // function returning the whole list
  F.live = (pts, o = {}) => {
    const read = () => (typeof pts === 'function' ? pts() : pts.map(pt));
    const m = Poly(read(), Object.assign({ stroke: K.text, width: 2, z: 8 }, o));
    m.addUpdater(() => { m.pts = read(); });
    return m;
  };
  // a filled region (no outline)
  F.region = (pts, color, opacity, z = 3) => F.live(pts, { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: opacity, z });

  // a label with a thin black halo, so it stays readable over lines and fills
  const halo = (lab) => {
    const orig = lab.createEl.bind(lab);
    lab.createEl = () => { const el = orig(); el.style.textShadow = '0 0 3px #000, 0 0 3px #000, 0 0 2px #000'; return el; };
    return lab;
  };
  F.halo = halo;
  F.wlab = (tex, at, o = {}) => halo(new Label(tex, Object.assign({ at, size: 17, color: K.text, z: 22 }, o)));

  // a name beside a point, pushed gap px along the heading head (degrees, y up), clear of its own box
  F.name = (ctx, p, tex, head, o = {}) => {
    const u = ui(ctx), size = o.size || (ctx.narrow ? 16 : 19);
    const lab = halo(new Label(tex, { at: () => pt(p), size, color: o.color || K.text, z: o.z || 22 }));
    lab.addUpdater(() => {
      const h = (typeof head === 'function' ? head() : head) * Math.PI / 180, ux = Math.cos(h), uy = Math.sin(h);
      const m = W.measure(lab.content, { tex: true, size: lab.size * u });
      const off = (o.gap ?? 6) * u + Math.min(Math.abs(m.w / 2 / (ux || 1e-9)), Math.abs(m.h / 2 / (uy || 1e-9)));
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
      const off = (o.gap ?? 7) * u + Math.min(Math.abs(ext.w / 2 / (nn[0] || 1e-9)), Math.abs(ext.h / 2 / (nn[1] || 1e-9)));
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

  // ---------------------------------------------------------------- a ball diamond: a square turned 45° (corners from PA.diamond,
  // home plate first), small gray squares at the three bases and a gray home plate, a faint fill (hidden until fill()), the game's
  // name in gray at its center
  F.diamond = (ctx, corners, color, word, o = {}) => {
    const u = ui(ctx), b = o.base || 0.22;
    const edge = Poly(corners, { closed: true, stroke: color, width: 2.5, z: 6 });
    const fill = Poly(corners, { closed: true, stroke: 'none', width: 0, fill: o.fillColor || K.teal, fillOpacity: 0.22, z: 2 });
    const bases = corners.slice(1).map((p) => Poly([[p[0], p[1] - b], [p[0] + b, p[1]], [p[0], p[1] + b], [p[0] - b, p[1]]], { closed: true, stroke: K.muted, width: 1.4, fill: K.muted, fillOpacity: 0.5, z: 7 }));
    const h = corners[0];
    const home = Poly([[h[0], h[1] - b * 0.9], [h[0] + b, h[1] - b * 0.1], [h[0] + b, h[1] + b * 0.6], [h[0] - b, h[1] + b * 0.6], [h[0] - b, h[1] - b * 0.1]], { closed: true, stroke: K.muted, width: 1.4, fill: K.muted, fillOpacity: 0.5, z: 7 });
    const c = [(corners[1][0] + corners[3][0]) / 2, (corners[0][1] + corners[2][1]) / 2];
    const name = F.wlab(`\\text{${word}}`, [c[0], c[1]], { size: ctx.narrow ? 13 : 15, color: K.muted, dy: -14 * u });
    const mobs = [edge, ...bases, home, name];
    return {
      edge, fill, bases, home, name, c, corners, mobs,
      show: (runTime = 1) => Succession([Create(edge, { runTime }), AnimGroup([LaggedStart([home, ...bases].map((m) => FadeIn(m, { runTime: 0.3 })), { lagRatio: 0.4 }), E.Write(name, { runTime: 0.5 })])]),
      showFill: (runTime = 0.6) => FadeIn(fill, { runTime }),
      all: () => [fill, ...mobs],
    };
  };

  // ---------------------------------------------------------------- gray copies of a triangle that tile it when grown a whole
  // number of times: n slots whose corners come from tri() (a list of triangles, or null to hide them all)
  F.tiling = (n, tris, o = {}) => {
    const mobs = [];
    for (let i = 0; i < n; i++) {
      const m = Poly([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: o.color || K.muted, width: o.width || 1.4, fill: K.muted, fillOpacity: 0.12, z: o.z || 4 });
      m.addUpdater(() => {
        const list = tris() || [];
        if (i < list.length) { m.pts = list[i]; m.style.opacity = 1; } else { m.pts = [[0, 0], [0, 0], [0, 0]]; m.style.opacity = 0; }
      });
      mobs.push(m);
    }
    return { mobs, show: () => AnimGroup(mobs.map((m) => FadeIn(m, { runTime: 0.3 }))) };
  };

  root.FIG = F;
})(window);
