// Line art for "The A.A. Similarity Theorem" (window.FIG): a redwood (a white trunk line and gray boughs), a stick-figure person
// whose eye is a point of the figure, the coast, a mirror on the ground, a light ray with direction marks, the sun, right-angle
// squares, parallel chevrons, a gray reminder of a triangle cut by a parallel, and the teaser's box camera with its pinhole.
// All new drawings: white strokes for what the geometry uses, gray for scenery; the quantity colors are passed in by the lesson.
(function (root) {
  const { Line, Poly, Arc, Dot, Label, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession } = E;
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
  F.lerp = lerp;
  const onStage = (list) => list.filter((m) => m && m.scene);
  const fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };
  F.fade = fade;
  // a polyline whose points are re-read every frame (points or functions)
  const live = (pts, o) => { const m = Poly(pts.map(pt), o); m.addUpdater(() => { m.pts = pts.map(pt); }); return m; };
  F.live = live;

  // a label with a thin black halo, so it stays readable over lines and boughs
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
    const m = AN.arc(ctx.scene, v, p, q, { right: true, rpx: o.rpx || 11, color: o.color || K.text, width: 1.5, z: o.z || 13, label: '' });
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
  // a filled region (no outline)
  F.region = (pts, color, opacity, z = 3) => {
    const m = Poly(pts.map(pt), { closed: true, stroke: 'none', width: 0, fill: color, fillOpacity: opacity, z });
    m.addUpdater(() => { m.pts = pts.map(pt); });
    return m;
  };

  // ---------------------------------------------------------------- a redwood: the trunk is a white line from foot to top,
  // gray drooping boughs narrow toward the top (the top bough's peak is the treetop)
  F.tree = (ctx, foot, top, o = {}) => {
    const [x, y0] = foot, y1 = top[1], h = y1 - y0, n = o.boughs || 8;
    const trunk = Line(foot, top, { stroke: o.trunk || K.text, width: o.width || 2.5, z: 8 });
    const boughs = [];
    for (let i = 0; i < n; i++) {
      const f = i / (n - 1), y = y0 + h * (0.4 + 0.6 * f), w = h * (o.spread || 0.12) * (1 - 0.7 * f), dy = h * 0.09;
      boughs.push(Poly([[x - w, y - dy], [x - w * 0.45, y - dy * 0.35], [x, y], [x + w * 0.45, y - dy * 0.35], [x + w, y - dy]], { stroke: K.muted, width: 1.6, z: 6 }));
    }
    const mobs = [trunk, ...boughs];
    return {
      trunk, boughs, mobs,
      show: (runTime = 1.2) => Succession([Create(trunk, { runTime }), LaggedStart(boughs.map((m) => Create(m, { runTime: 0.35 })), { lagRatio: 0.25 })]),
    };
  };

  // ---------------------------------------------------------------- a person seen from the side, facing left, feet at foot()
  // (a function, so the person can walk) and the eye exactly eyeH above the feet; gray strokes, a white eye
  F.person = (ctx, foot, eyeH, o = {}) => {
    const H = eyeH, at = (dx, dy) => () => { const f = pt(foot); return [f[0] + dx * H, f[1] + dy * H]; };
    const look = { stroke: o.color || K.muted, width: o.width || 2, z: 7 };
    const r = 0.12 * H;
    const head = new Arc(at(0.05, 1.03)(), r, 0, 360, look);
    head.addUpdater((m) => { m.c = at(0.05, 1.03)(); });
    const body = live([at(0.05, 0.91), at(0.05, 0.46)], look);
    const legs = live([at(-0.1, 0), at(0.05, 0.46), at(0.2, 0)], look);
    const arms = live([at(-0.12, 0.5), at(0.05, 0.8), at(0.22, 0.5)], look);
    const eye = new Dot(at(0, 1)(), { r: o.eyeR || 2.2, style: { fill: K.text, stroke: 'none', width: 0 }, z: 9 });
    eye.addUpdater((m) => { m.p = at(0, 1)(); });
    const mobs = [head, body, legs, arms, eye];
    return {
      mobs, eye: at(0, 1),
      show: (runTime = 0.5) => Succession([AnimGroup([Create(head, { runTime }), FadeIn(eye, { runTime })]),
        LaggedStart([body, arms, legs].map((m) => Create(m, { runTime: runTime * 0.8 })), { lagRatio: 0.3 })]),
    };
  };

  // ---------------------------------------------------------------- the ground and the coast
  F.coast = (ctx, y, x0, xc, x1) => {
    const look = { stroke: K.muted, width: 1.6, z: 4 };
    const land = Poly([[x0, y], [xc, y], [xc + 0.5, y - 0.35]], look);
    const waves = [];
    for (let k = 0; k < 4; k++) {
      const cx = xc + 0.9 + k * 0.6;
      if (cx + 0.3 > x1) break;
      waves.push(new Arc([cx, y - 0.48], 0.3, 20, 160, Object.assign({}, look, { width: 1.3 })));
    }
    const mobs = [land, ...waves];
    return { mobs, show: (runTime = 0.8) => AnimGroup([Create(land, { runTime }), LaggedStart(waves.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 })]) };
  };
  F.ground = (x0, x1, y, o = {}) => Line([x0, y], [x1, y], { stroke: o.color || K.muted, width: o.width || 1.6, z: 4 });

  // a small mirror lying faceup at m: a thick white strip with a gray word under it
  F.mirror = (ctx, m, o = {}) => {
    const w = o.w || 0.55, sz = ctx.narrow ? 12 : 13;
    const strip = Line([m[0] - w / 2, m[1] + 0.03], [m[0] + w / 2, m[1] + 0.03], { stroke: K.text, width: 5, z: 9 });
    const word = halo(new Label('\\text{mirror}', { at: m, valign: 'top', dy: 8 * ui(ctx), size: sz, color: K.muted, z: 20 }));
    return { strip, word, mobs: [strip, word], show: () => AnimGroup([Create(strip, { runTime: 0.4 }), FadeIn(word, { runTime: 0.4 })]) };
  };

  // a ray of light through the points pts: gray dashed, with a chevron along each piece showing which way the light goes
  F.ray = (ctx, pts, o = {}) => {
    const line = Poly(pts.map(pt), { stroke: o.color || K.muted, width: o.width || 1.8, dash: '7 5', z: o.z || 11 });
    line.addUpdater(() => { line.pts = pts.map(pt); });
    const chev = [];
    for (let i = 0; i + 1 < pts.length; i++) chev.push(F.chevrons(ctx, pts[i], pts[i + 1], 1, { color: o.color || K.muted, at: 0.5, size: 8, z: 12 }));
    const mobs = [line, ...chev.flatMap((c) => c.mobs)];
    return { line, chev, mobs, show: (runTime = 1.2) => Succession([Create(line, { runTime }), AnimGroup(chev.map((c) => c.show(0.3)))]) };
  };

  // the sun: a gray circle with short rays
  F.sun = (ctx, c, r = 0.28) => {
    const look = { stroke: K.muted, width: 1.6, z: 5 };
    const disc = new Arc(c, r, 0, 360, look);
    const rays = [];
    for (let k = 0; k < 8; k++) {
      const a = k * Math.PI / 4, d = [Math.cos(a), Math.sin(a)];
      rays.push(Line([c[0] + d[0] * r * 1.35, c[1] + d[1] * r * 1.35], [c[0] + d[0] * r * 1.85, c[1] + d[1] * r * 1.85], look));
    }
    const mobs = [disc, ...rays];
    return { mobs, show: () => Succession([Create(disc, { runTime: 0.5 }), LaggedStart(rays.map((m) => Create(m, { runTime: 0.2 })), { lagRatio: 0.3 })]) };
  };

  // ---------------------------------------------------------------- the gray reminder of the Side-Splitter Corollary
  // spec { top, left, right, t }: a triangle and a cut parallel to its base at fraction t down the sides, with chevrons
  F.sketch = (ctx, spec) => {
    const look = { stroke: K.muted, width: 1.6, z: 6 };
    const { top, left, right, t } = spec;
    const tri = Poly([top, left, right], Object.assign({ closed: true }, look));
    const a = lerp(top, left, t), b = lerp(top, right, t);
    const cut = Line(a, b, Object.assign({}, look, { width: 2 }));
    const ch = [F.chevrons(ctx, a, b, 1, { color: K.muted }), F.chevrons(ctx, left, right, 1, { color: K.muted })];
    const mobs = [tri, cut, ...ch.flatMap((c) => c.mobs)];
    return { mobs, tri, cut, show: () => Succession([Create(tri, { runTime: 0.7 }), Create(cut, { runTime: 0.4 }), AnimGroup(ch.map((c) => c.show(0.3)))]) };
  };

  // ---------------------------------------------------------------- the teaser: a closed box with a pinhole, a candle outside,
  // and the candle's flame upside down on the far wall inside
  F.camera = (ctx) => {
    const look = { stroke: K.text, width: 2, z: 6 };
    const gray = { stroke: K.muted, width: 1.6, z: 5 };
    const [x0, y0, x1, y1] = [-0.6, -1.6, 2.6, 1.6], hole = 0.08;
    // the box, open only at the pinhole in its left wall
    const box = Poly([[x0, hole], [x0, y1], [x1, y1], [x1, y0], [x0, y0], [x0, -hole]], look);
    // the candle at the left: a body, a wick and a flame
    const cx = -3.8, base = -1.6, top = -0.1;
    const candle = Poly([[cx - 0.25, base], [cx - 0.25, top], [cx + 0.25, top], [cx + 0.25, base]], Object.assign({ closed: true }, gray));
    const wick = Line([cx, top], [cx, top + 0.2], gray);
    // a teardrop 0.9 tall: round at the bottom and pointed at the top (s = 1), or the other way up (s = −1)
    const drop = (fx, fy, s) => {
      const pts = [];
      for (let i = 0; i <= 28; i++) {
        const a = i / 28 * 2 * Math.PI, yy = (1 - Math.cos(a)) / 2;
        pts.push([fx + Math.sin(a) * (Math.sin(Math.PI * yy) * 0.55 + (1 - yy) * 0.25) * 0.32, fy + s * yy * 0.9]);
      }
      return pts;
    };
    const fy = top + 0.2;
    const flame = Poly(drop(cx, fy, 1), { stroke: K.gold, width: 2, closed: true, z: 7 });
    // through the pinhole (x0, 0) the flame lands upside down on the far wall, as large as itself (the wall is as far in as the
    // candle is out)
    const k = (x1 - x0) / (x0 - cx);
    const image = Poly(drop(x1 - 0.14, -fy * k, -1), { stroke: K.gold, width: 1.8, closed: true, z: 7, dash: '4 3' });
    const ray = (p) => Line(p, [x1, -p[1] * k], { stroke: K.muted, width: 1.3, dash: '5 4', z: 4 });
    const rays = [ray([cx, fy + 0.9]), ray([cx, fy])];
    const mobs = [box, candle, wick, flame, ...rays, image];
    return {
      mobs,
      show: () => Succession([Create(box, { runTime: 0.9 }), AnimGroup([Create(candle, { runTime: 0.5 }), Create(wick, { runTime: 0.3 })]),
        Create(flame, { runTime: 0.5 }), AnimGroup(rays.map((m) => Create(m, { runTime: 0.8 }))), Create(image, { runTime: 0.6 })]),
    };
  };

  root.FIG = F;
})(window);
