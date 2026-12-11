// Line art and world constants for "Geometry on a Sphere" (window.FIG): the sphere's points by latitude and longitude, a small
// flat sketch of a line with one parallel through a point, an arc of a small circle drawn as a live polyline, a gray bracket that
// joins two points, a strike line across words of a card, and the teaser's closed book. All drawings are new: white strokes for
// what the geometry uses, gray for helpers; the quantity colors are passed in by the lesson.
(function (root) {
  const { Line, Poly, Dot, Label, Create, Write, FadeIn, AnimGroup, LaggedStart } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', teal: '#5CD0B3', peri: '#8C93F5', lav: '#C08CE8',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const pt = (p) => (typeof p === 'function' ? p() : p);
  const RAD = Math.PI / 180;

  // ---------------------------------------------------------------- the world (sphere radius 3, centered at the origin)
  const ll = (lat, lon) => CH16.ll(lat, lon);
  F.R = 3;
  F.VIEW = { yaw: 0, pitch: 20 };
  F.VIEW_TRI = { yaw: 0, pitch: 35 };
  F.BOX = [-3.4, -3.4, 3.4, 3.4];          // the sphere and a little room
  F.BOX_PLANE = [-3.9, -3.5, 3.9, 3.5];    // with a plane through it (the plane's far corners may run past the edge)
  F.NORTH = [0, 0, 1];                     // the pole of ℓ, the equator
  F.P = ll(52, 20);                        // the point off ℓ, clear above ℓ's back half in the view
  F.WALK0 = ll(0, 0);                      // where the walker starts
  F.ROUTE = { A: ll(40, -60), B: ll(40, 60), lat: 40, lon: [-60, 60] };
  F.TWO = { A: ll(10, -50), B: ll(30, 40) };
  // the polar pair: A at the left rim, B on the great circle through A with pole POLAR_N, A' at the right rim
  F.POLAR_N = [0, 0.5, Math.sqrt(3) / 2];
  F.POLAR = { A: ll(0, -90), A2: ll(0, 90), start: 50, mid: 100, end: 180, from: 20 };
  F.FAN = [0, 60, 90, 120, 150].map((t) => [0, Math.sin(t * RAD), Math.cos(t * RAD)]); // with POLAR_N (30°): six lines
  F.SPIN = { rad: 45, start: 50, from: -90, to: 90, left: -60, right: 60, need: 20 };
  F.K_LAT = 52;                            // the small circle k through P (P's latitude)
  F.BETWEEN = { A: ll(0, -50), B: ll(0, 0), C: ll(0, 50) };
  F.ANGLE_AT = ll(0, 35);                  // where m crosses ℓ in `angle`: off the line of sight, so m shows as a curve
F.ANGLE_POLE = CH16.pole(F.ANGLE_AT, [0, 0, 1]); // m: the line through that point and the top
  F.TOP = [0, 0, 1];
  F.TRI = { A: -30, B: 30, X: 60, bFrom: -20, bTo: 50, near: 0, far: 45, wide: 45 };
  F.SWING = { from: -55, to: 75, end: 40 }; // the longitudes where the swung line through the pole meets ℓ (never edge-on at the end)
  F.RESOLVE = { through: [ll(40, 20), ll(0, -50)], cross: ll(0, -50) };

  // the route along latitude 40 from A to B, and the great circle's route (world units, radius 3)
  F.smallRouteLen = () => F.R * Math.cos(F.ROUTE.lat * RAD) * (F.ROUTE.lon[1] - F.ROUTE.lon[0]) * RAD;
  F.greatRouteLen = () => F.R * CH16.arc(F.ROUTE.A, F.ROUTE.B);

  // ---------------------------------------------------------------- labels
  // a label with a thin black halo, so it stays readable over lines
  const halo = (lab) => {
    const orig = lab.createEl.bind(lab);
    lab.createEl = () => { const el = orig(); el.style.textShadow = '0 0 3px #000, 0 0 3px #000, 0 0 2px #000'; return el; };
    if (lab.el) lab.el.style.textShadow = '0 0 3px #000, 0 0 3px #000, 0 0 2px #000';
    return lab;
  };
  F.halo = halo;
  // a name beside a point, pushed gap px along the heading (degrees, y up), clear of its own box
  F.name = (ctx, p, tex, head, o = {}) => {
    const u = ctx.uiScale, size = o.size || (ctx.narrow ? 17 : 19);
    if (/^[A-Za-z0-9]+$/.test(tex)) tex = `\\mathrm{${tex}}`; // point names upright, as the sphere's own points
    const lab = halo(new Label(tex, { at: () => pt(p), size, color: o.color || K.text, z: o.z || 22 }));
    lab.addUpdater(() => {
      const h = (typeof head === 'function' ? head() : head) * RAD, ux = Math.cos(h), uy = Math.sin(h);
      const m = W.measure(lab.content, { tex: true, size: lab.size * u });
      const off = (o.gap ?? 7) * u + Math.min(Math.abs(m.w / 2 / (ux || 1e-9)), Math.abs(m.h / 2 / (uy || 1e-9)));
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  };
  // a white dot at a world point (or a function returning one)
  F.dot = (p, o = {}) => {
    const d = new Dot(pt(p), { r: o.r || 4, style: { fill: o.color || K.text, stroke: 'none', width: 0 }, z: o.z || 15 });
    d.addUpdater((m) => { m.p = pt(p); });
    return d;
  };

  // ---------------------------------------------------------------- the flat sketch: a line, a point P, one parallel
  F.SKETCH = { y0: -1.1, y1: 0.9, x0: 5.2, x1: 11.6, P: [8.4, 0.9] };
  F.SKETCH_BOX = [4.8, -1.9, 12, 2];
  F.SKETCH_BOX_NARROW = [4.9, -1.9, 11.9, 2];
  F.sketch = (ctx) => {
    const S = F.SKETCH;
    const base = Line([S.x0, S.y0], [S.x1, S.y0], { stroke: K.text, width: 2, z: 6 });
    const par = Line([S.x0, S.y1], [S.x1, S.y1], { stroke: K.text, width: 2, z: 6 });
    const P = F.dot(S.P, { r: 4.5 });
    const name = F.name(ctx, S.P, 'P', 90, { gap: 8 });
    const word = halo(new Label('\\text{a flat plane}', { at: [S.x1, S.y0 - 0.45], align: 'right', size: ctx.narrow ? 13 : 15, color: K.muted, z: 9 }));
    const mobs = [base, P, name, par, word];
    return {
      mobs,
      show: () => E.Succession([
        AnimGroup([Create(base, { runTime: 0.7 }), FadeIn(word, { runTime: 0.6 })]),
        AnimGroup([FadeIn(P, { runTime: 0.4 }), Write(name, { runTime: 0.4 })]),
        Create(par, { runTime: 0.9 }),
      ]),
    };
  };

  // ---------------------------------------------------------------- live curves on the sphere
  // an arc of the small circle at latitude `lat` from longitude lon0 to lon1, as a live polyline (every point on the near half)
  F.latArc = (sp, lat, lon0, lon1, o = {}) => {
    const n = 60, pts = () => { const out = []; for (let i = 0; i <= n; i++) out.push(sp.at(ll(lat, lon0 + (lon1 - lon0) * i / n))()); return out; };
    const m = Poly(pts(), { stroke: o.color || K.text, width: o.width || 2, z: o.z || 6 });
    m.addUpdater(() => { m.pts = pts(); });
    return m;
  };
  // a gray bracket that joins two points on the sphere's rim (world points or functions) around the outside of the sphere,
  // under it, so it never crosses the center: short hooks at each point and an arc `gap` world units outside the rim
  F.cradle = (o, a, b, gap = 0.3) => {
    const pts = () => {
      const c = pt(o), p = pt(a), q = pt(b), R = Math.hypot(p[0] - c[0], p[1] - c[1]);
      const ta = Math.atan2(p[1] - c[1], p[0] - c[0]);
      let tb = Math.atan2(q[1] - c[1], q[0] - c[0]);
      while (tb <= ta) tb += 2 * Math.PI;
      const at = (r, t) => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)];
      const out = [at(R + 0.1, ta + 0.04)], t0 = ta + 0.14, t1 = tb - 0.14;
      for (let i = 0; i <= 48; i++) out.push(at(R + gap, t0 + (t1 - t0) * i / 48));
      out.push(at(R + 0.1, tb - 0.04));
      return out;
    };
    const m = Poly(pts(), { stroke: K.muted, width: 1.5, z: 7 });
    m.addUpdater(() => { m.pts = pts(); });
    return m;
  };

  // ---------------------------------------------------------------- a strike across words of a card
  // a gray HUD line drawn across the words `first` … `last` of a CH10.card's statement (found among its word spans); it follows
  // the card every frame (a shrink, a resize)
  F.strikeWords = (ctx, card, first, last) => {
    const scene = ctx.scene;
    const textLab = card.mobs[card.mobs.length - 1];
    const rect = () => {
      const el = textLab && textLab.el;
      if (!el) return null;
      const spans = [...el.querySelectorAll('span')].filter((s) => s.parentNode === el);
      const i = spans.findIndex((s) => s.textContent.trim() === first);
      if (i < 0) return null;
      let j = i;
      while (j < spans.length && spans[j].textContent.trim() !== last) j++;
      if (j >= spans.length) return null;
      const L = scene.labels.getBoundingClientRect(), a = spans[i].getBoundingClientRect(), b = spans[j].getBoundingClientRect();
      return { x0: a.left - L.left, x1: b.right - L.left, y: (a.top + a.bottom) / 2 - L.top };
    };
    const m = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: K.muted, width: 2.5, z: 48 });
    m.addUpdater(() => { const r = rect(); if (r) m.pts = [[r.x0 - 3, r.y + 1], [r.x1 + 3, r.y - 1]]; });
    return m;
  };

  // ---------------------------------------------------------------- the teaser: a closed book and its year
  F.BOOK = { at: [-0.9, 0], w: 2.4, h: 3.2 };
  F.BOOK_BOX = [-2.6, -2.2, 3.4, 2.2];
  F.book = (ctx) => {
    const B = F.BOOK, x0 = B.at[0] - B.w / 2, x1 = B.at[0] + B.w / 2, y0 = B.at[1] - B.h / 2, y1 = B.at[1] + B.h / 2;
    const cover = Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.text, width: 2, z: 6 });
    const spine = Line([x0 + 0.32, y0], [x0 + 0.32, y1], { stroke: K.text, width: 2, z: 6 });
    const pages = Line([x1 - 0.12, y0 + 0.12], [x1 - 0.12, y1 - 0.12], { stroke: K.muted, width: 1.2, z: 6 });
    const year = new Label('1733', { at: [x1 + 1.3, B.at[1]], size: ctx.narrow ? 26 : 32, color: K.text, z: 9 });
    const mobs = [cover, spine, pages, year];
    return {
      mobs,
      show: () => E.Succession([LaggedStart([Create(cover, { runTime: 1 }), Create(spine, { runTime: 0.5 }), Create(pages, { runTime: 0.5 })], { lagRatio: 0.4 }), Write(year, { runTime: 0.8 })]),
    };
  };

  root.FIG = F;
})(window);
