// Line art for "The Exterior Angle Theorem": the ground, the two watchers, the flying object and its path, the night
// stars, and the stretched portrait of the teaser. Everything is stroke-only and new; shapes that move read their
// position from a small state object every frame, so a beat can move them with a plain Anim.
// Colors, one per quantity for the whole lesson: gold ∠1 = ∠A (and ∠U), pink every exterior angle, periwinkle the
// interior angle beside it, teal ∠C (and its copy ∠CBP, and ∠J), lavender ∠PBD. Line art white, muted gray.
(function (root) {
  const { PathMob, Dot, Line, Create, FadeIn, AnimGroup, LaggedStart } = E;
  const K = {
    text: '#ffffff', muted: '#888888', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5', teal: '#5cd0b3', lav: '#c08ce8',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.tc = tc;
  const lerp = (a, b, t) => a + (b - a) * t;
  F.lerp = lerp;
  // a small deterministic "random" number in [0, 1) for star k
  const rnd = (k) => { const s = Math.sin(k * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

  // ---------------------------------------------------------------- the night sky
  F.stars = (ctx, box, n) => Array.from({ length: n }, (_, k) => new Dot([lerp(box[0] + 0.3, box[2] - 0.3, rnd(k)), lerp(box[1], box[3], rnd(k + 50))],
    { r: 1.4 + rnd(k + 9) * 1.1, style: { fill: K.muted, stroke: 'none' }, z: 1 }));

  // the ground: a white line, short gray hatching under it, left open around the points named below it
  F.ground = (ctx, x0, x1, gaps = []) => {
    const line = Line([x0, 0], [x1, 0], { stroke: K.text, width: ctx.narrow ? 1.6 : 2, z: 6 });
    const hatch = [];
    for (let x = x0 + 0.3; x < x1; x += 0.8) {
      if (gaps.some((g) => Math.abs(x - g) < 0.75)) continue;
      hatch.push(Line([x, 0], [x - 0.3, -0.35], { stroke: K.muted, width: 1, z: 2 }));
    }
    return { line, hatch, mobs: [line, ...hatch] };
  };
  F.drawGround = (g) => AnimGroup([Create(g.line, { runTime: 1 }), LaggedStart(g.hatch.map((h) => Create(h, { runTime: 0.3 })), { lagRatio: 0.04 })]);

  // ---------------------------------------------------------------- a standing watcher: one closed outline, head and body together
  const HR = 0.55;
  const personPts = (x, y0, h) => {
    const hc = y0 + h - HR, sh = y0 + h - 2 * HR - 0.15, nh = 0.17;
    const a0 = Math.atan2(-Math.sqrt(HR * HR - nh * nh), -nh) * 180 / Math.PI + 360;
    const a1 = Math.atan2(-Math.sqrt(HR * HR - nh * nh), nh) * 180 / Math.PI;
    const head = [];
    for (let i = 0; i <= 24; i++) { const d = (a0 + (a1 - a0) * i / 24) * Math.PI / 180; head.push([x + HR * Math.cos(d), hc + HR * Math.sin(d)]); }
    const crotch = y0 + 0.42 * (sh - y0);
    return [
      [x - 0.62, y0], [x - 0.72, sh - 0.55], [x - 0.62, sh - 0.1], [x - 0.42, sh], [x - nh, sh + 0.03],
      ...head,
      [x + nh, sh + 0.03], [x + 0.42, sh], [x + 0.62, sh - 0.1], [x + 0.72, sh - 0.55], [x + 0.62, y0],
      [x + 0.1, y0], [x, crotch], [x - 0.1, y0],
    ];
  };
  // a watcher whose feet are at x, s times the size of a 3.6-unit man
  F.watcher = (ctx, x, s = 0.5) => new PathMob(personPts(0, 0, 3.6).map((p) => [x + p[0] * s, p[1] * s]),
    { closed: true, stroke: K.text, width: ctx.narrow ? 1.5 : 1.8, z: 8 });

  // ---------------------------------------------------------------- the flying object: a flat disc with a dome, centered at (st.x, st.y)
  const discPts = (cx, cy, k) => Array.from({ length: 33 }, (_, i) => { const t = Math.PI * 2 * i / 32; return [cx + 1.3 * k * Math.cos(t), cy + 0.32 * k * Math.sin(t)]; });
  const domePts = (cx, cy, k) => Array.from({ length: 17 }, (_, i) => { const t = Math.PI * i / 16; return [cx + 0.62 * k * Math.cos(t), cy + 0.2 * k + 0.5 * k * Math.sin(t)]; });
  F.saucer = (ctx, st, k = 0.8) => {
    const w = ctx.narrow ? 1.6 : 2;
    const disc = new PathMob(discPts(st.x, st.y, k), { closed: true, stroke: K.text, width: w, z: 9, style: { fill: '#000000', fillOpacity: 1 } });
    disc.addUpdater((m) => { m.pts = discPts(st.x, st.y, k); });
    const dome = new PathMob(domePts(st.x, st.y, k), { stroke: K.text, width: w, z: 9, style: { fill: '#000000', fillOpacity: 1 } });
    dome.addUpdater((m) => { m.pts = domePts(st.x, st.y, k); });
    return { disc, dome, mobs: [dome, disc], show: () => LaggedStart([Create(disc, { runTime: 0.7 }), Create(dome, { runTime: 0.5 })], { lagRatio: 0.5 }) };
  };
  // the object's path: a gray dotted line at its height
  F.path = (ctx, x0, x1, y) => Line([x0, y], [x1, y], { stroke: K.muted, width: 1.5, dash: '2 7', z: 3 });

  // ---------------------------------------------------------------- the teaser: a portrait seen from the front, then from near its edge
  // The face is drawn as it should look, then stretched sideways by `sx`; the view from near the edge squeezes it back.
  const oval = (cx, cy, rx, ry, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * 2 * i / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
  F.portraitParts = () => [
    { pts: [[-0.75, -1.15], [0.75, -1.15], [0.75, 1.15], [-0.75, 1.15]], closed: true, frame: true },
    { pts: oval(0, 0.05, 0.42, 0.62), closed: true },                               // the face
    { pts: [[-0.46, 0.5], [-0.3, 0.78], [0.3, 0.78], [0.46, 0.5]] },                  // the cap
    { pts: oval(-0.16, 0.18, 0.08, 0.05, 16), closed: true },                         // eyes
    { pts: oval(0.16, 0.18, 0.08, 0.05, 16), closed: true },
    { pts: [[0, 0.12], [-0.04, -0.12], [0.04, -0.14]] },                               // nose
    { pts: [[-0.14, -0.3], [0, -0.34], [0.14, -0.3]] },                                // mouth
    { pts: [[-0.5, -0.92], [-0.2, -0.62], [0.2, -0.62], [0.5, -0.92]] },               // collar
  ];
  // t = 0: the front view (stretched sideways by sx); t = 1: seen from near the right edge, foreshortened in perspective
  F.portraitView = (p, t, sx) => {
    const x = p[0] * sx, k = lerp(1, 1 / sx, t);
    // the near (left) edge looks taller, the far (right) edge shorter: a hint of perspective
    const across = (p[0] + 0.75) / 1.5, shrink = lerp(1, lerp(1.15, 0.7, across), t);
    return [x * k, p[1] * shrink];
  };

  root.FIG = F;
})(window);
