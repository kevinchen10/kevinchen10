// Line art for "Triangle Side and Angle Inequalities": the stretched portrait (from the front and from near its right
// edge), the wall seen from above, the viewer's eye, and the frog of the teaser. Everything is stroke-only and new;
// shapes that move read their position from a small state object every frame, so a beat can move them with a plain Anim.
// Colors, one per quantity for the whole lesson: gold the longer side, periwinkle the shorter side, teal the angle
// opposite the longer side, pink the angle opposite the shorter side, lavender equal angles. Line art white, muted gray.
(function (root) {
  const { PathMob, Dot, Line, Create, AnimGroup, LaggedStart } = E;
  const K = {
    text: '#ffffff', muted: '#888888', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5', teal: '#5cd0b3', lav: '#c08ce8',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const lerp = (a, b, t) => a + (b - a) * t;
  F.lerp = lerp;
  const oval = (cx, cy, rx, ry, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * 2 * i / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });

  // ---------------------------------------------------------------- the portrait
  // The parts are drawn as the face should look, in a frame 1.44 wide and 2.8 tall; the front view stretches them sideways.
  const FW = 0.72, FH = 1.4;
  F.PORTRAIT = { FW, FH, SX: 6 / FW, KE: 0.85, NEAR: 1, FAR: 0.62 };
  F.portraitParts = () => [
    { pts: [[-FW, -FH], [FW, -FH], [FW, FH], [-FW, FH]], closed: true, frame: true },
    { pts: oval(0, 0.02, 0.48, 0.7), closed: true },                                          // the face
    { pts: [[-0.58, 0.5], [-0.5, 0.8], [-0.2, 0.96], [0.25, 0.97], [0.52, 0.82], [0.6, 0.5], [-0.58, 0.5]], closed: true }, // the cap
    { pts: oval(-0.18, 0.18, 0.09, 0.05, 16), closed: true },                                 // eyes
    { pts: oval(0.18, 0.18, 0.09, 0.05, 16), closed: true },
    { pts: [[0, 0.12], [-0.05, -0.14], [0.05, -0.16]] },                                       // nose
    { pts: [[-0.16, -0.36], [0, -0.41], [0.16, -0.36]] },                                      // mouth
    { pts: [[-0.66, -1.3], [-0.34, -0.82], [0.34, -0.82], [0.66, -1.3]] },                    // collar
  ];
  // t = 0: from the front, stretched sideways; t = 1: from near the right edge, where the near edge looks taller
  F.portraitView = (p, t) => {
    const P = F.PORTRAIT, across = (p[0] + FW) / (2 * FW);
    const x = p[0] * lerp(P.SX, P.KE, t), k = lerp(1, lerp(P.FAR, P.NEAR, across), t);
    return [x, p[1] * k];
  };
  F.portrait = (ctx, st) => F.portraitParts().map((pa) => {
    const m = new PathMob(pa.pts.map((p) => F.portraitView(p, st.t)), { closed: !!pa.closed, stroke: K.text, width: pa.frame ? 2.5 : (ctx.narrow ? 1.6 : 2), z: 10, join: 'round' });
    m.addUpdater(() => { m.pts = pa.pts.map((p) => F.portraitView(p, st.t)); });
    return m;
  });

  // ---------------------------------------------------------------- the wall, from above: a gray line with short hatching behind it
  // (y > 0 is the wall), left open around the points named above it
  F.wall = (ctx, x0, x1, gaps = []) => {
    const line = Line([x0, 0], [x1, 0], { stroke: K.muted, width: 1.5, z: 4 });
    const hatch = [];
    for (let x = x0 + 0.3; x < x1; x += 0.7) {
      if (gaps.some((g) => Math.abs(x - g) < 1.1)) continue;
      hatch.push(Line([x, 0], [x + 0.3, 0.35], { stroke: K.muted, width: 1, z: 2 }));
    }
    return { line, hatch, mobs: [line, ...hatch] };
  };
  F.drawWall = (w) => AnimGroup([Create(w.line, { runTime: 0.9 }), LaggedStart(w.hatch.map((h) => Create(h, { runTime: 0.3 })), { lagRatio: 0.05 })]);

  // ---------------------------------------------------------------- the eye: an almond with a pupil, a fixed size on screen
  F.eye = (ctx, at) => {
    const ui = ctx.uiScale, wpx = (ctx.narrow ? 13 : 15) * ui, hpx = (ctx.narrow ? 6.5 : 7.5) * ui;
    const P = () => (typeof at === 'function' ? at() : at);
    const lid = new PathMob([[0, 0], [0, 0]], { closed: true, stroke: K.text, width: ctx.narrow ? 1.6 : 2, z: 18, style: { fill: '#000000', fillOpacity: 1 } });
    lid.addUpdater((m, sc) => {
      const c = P(), k = 1 / sc.cam.s, pts = [];
      for (let i = 0; i <= 16; i++) { const x = -wpx + 2 * wpx * i / 16; pts.push([c[0] + x * k, c[1] + hpx * (1 - (x / wpx) ** 2) * k]); }
      for (let i = 1; i < 16; i++) { const x = wpx - 2 * wpx * i / 16; pts.push([c[0] + x * k, c[1] - hpx * (1 - (x / wpx) ** 2) * k]); }
      m.pts = pts;
    });
    const pupil = new Dot(P(), { r: 3.2 * ui, style: { fill: K.text, stroke: 'none' }, z: 19 });
    pupil.addUpdater((m) => { m.p = P(); });
    return { lid, pupil, mobs: [lid, pupil], show: () => AnimGroup([Create(lid, { runTime: 0.6 }), E.FadeIn(pupil, { runTime: 0.6 })]) };
  };

  // ---------------------------------------------------------------- the teaser's frog, seen from above, its nose along +x
  F.frogParts = () => [
    oval(0, 0, 0.55, 0.42, 30),                                                     // body
    oval(0.62, 0, 0.3, 0.26, 20),                                                   // head
    oval(0.72, 0.2, 0.09, 0.09, 12), oval(0.72, -0.2, 0.09, 0.09, 12),              // eyes
    [[-0.3, 0.36], [-0.75, 0.62], [-0.45, 0.78], [-0.95, 0.85]],                    // back legs
    [[-0.3, -0.36], [-0.75, -0.62], [-0.45, -0.78], [-0.95, -0.85]],
    [[0.3, 0.32], [0.5, 0.58], [0.7, 0.6]], [[0.3, -0.32], [0.5, -0.58], [0.7, -0.6]], // front legs
  ];
  F.frog = (ctx, at, k = 1, deg = 0) => {
    const a = deg * Math.PI / 180;
    const place = (p) => [at[0] + k * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), at[1] + k * (p[0] * Math.sin(a) + p[1] * Math.cos(a))];
    return F.frogParts().map((pts, i) => new PathMob(pts.map(place), { closed: i < 4, stroke: K.text, width: ctx.narrow ? 1.5 : 1.8, z: 12, join: 'round', style: i < 2 ? { fill: '#000000', fillOpacity: 1 } : {} }));
  };
  // a hop from p to q: a dashed arch on the ground, `h` high at its middle
  F.hop = (p, q, h, o = {}) => {
    const n = 24, d = [q[0] - p[0], q[1] - p[1]], L = Math.hypot(d[0], d[1]), nn = [-d[1] / L, d[0] / L];
    const pts = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, y = 4 * h * t * (1 - t); return [p[0] + d[0] * t + nn[0] * y, p[1] + d[1] * t + nn[1] * y]; });
    return new PathMob(pts, Object.assign({ stroke: K.text, width: 1.8, dash: '5 5', z: 8 }, o));
  };

  root.FIG = F;
})(window);
