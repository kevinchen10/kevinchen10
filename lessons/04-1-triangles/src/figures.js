// Line art for "Triangles": the turning star-shaped solid, the three triangle shapes beside it, small triangles drawn in
// screen pixels for rows of definitions, and the lizard of the next lesson's teaser. Everything is stroke-only, white,
// 2 px, and new. Colors (one per quantity): the angle(s) in focus teal, the side(s) in focus violet, the part related to
// them pink, equal sides (and their ticks) gold, the 95° angle of the recipes lavender; the learner's guess yellow,
// the truth blue; green and red only mean right and wrong.
(function (root) {
  const { PathMob, Line, Poly, Label, Create, LaggedStart } = E;
  const TRI = root.TRI;
  const K = {
    text: '#ffffff', muted: '#888888', teal: '#5cd0b3', violet: '#8c93f5', pink: '#ee8fc6', gold: '#f0ac5f',
    lav: '#c08ce8', guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.tc = tc;
  F.teal = (s) => tc(K.teal, s);
  F.violet = (s) => tc(K.violet, s);
  F.pink = (s) => tc(K.pink, s);
  F.gold = (s) => tc(K.gold, s);
  F.lav = (s) => tc(K.lav, s);

  // ---------------------------------------------------------------- the star-shaped solid
  // 30 edges, projected straight onto the page; edges farther back are dimmer. It turns while it is on stage
  // (not when the learner asked for reduced motion).
  F.star = (ctx, center, r) => {
    const st = { turn0: 18, t0: null, raf: null };
    const turn = () => (st.t0 == null ? st.turn0 : st.turn0 + TRI.STAR_SPEED * (performance.now() - st.t0) / 1000);
    let cache = { t: null, pts: null };
    const points = () => { const t = turn(); if (cache.t !== t) cache = { t, pts: TRI.starPoints(t, r) }; return cache.pts; };
    const w = ctx.narrow ? 1.6 : 2;
    const edges = TRI.STAR_EDGES.map(([i, j]) => {
      const m = new PathMob([[0, 0], [0, 0]], { stroke: K.text, width: w, z: 6, cap: 'round' });
      m.addUpdater(() => {
        const P = points(), a = P[i], b = P[j];
        m.pts = [[center[0] + a[0], center[1] + a[1]], [center[0] + b[0], center[1] + b[1]]];
        m.style.strokeOpacity = 0.35 + 0.65 * ((a[2] + b[2]) / 2 + r) / (2 * r);
      });
      return m;
    });
    st.mobs = edges;
    st.show = (runTime = 2) => LaggedStart(edges.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: (runTime - 0.5) / 0.5 / (edges.length - 1) });
    // start turning: a frame loop that runs while the edges are on stage
    st.spin = () => {
      if (ctx.reduced || st.raf != null) return;
      if (st.t0 == null) st.t0 = performance.now();
      const loop = () => {
        if (!edges[0].scene) { st.raf = null; return; }
        ctx.scene.requestRender();
        st.raf = requestAnimationFrame(loop);
      };
      st.raf = requestAnimationFrame(loop);
    };
    return st;
  };

  // ---------------------------------------------------------------- a small triangle in screen pixels (for rows of text)
  // pts: three points (y up, any units); drawn h px tall, centered at (cx, cy). ticks: indices of sides (0 = p0p1, ...)
  // that get one tick each, in `tickColor`.
  F.hudTri = (ctx, pts, cx, cy, h, o = {}) => {
    const ys = pts.map((p) => p[1]), xs = pts.map((p) => p[0]);
    const k = h / (Math.max(...ys) - Math.min(...ys)), mx = (Math.max(...xs) + Math.min(...xs)) / 2, my = (Math.max(...ys) + Math.min(...ys)) / 2;
    const P = pts.map((p) => [cx + (p[0] - mx) * k, cy - (p[1] - my) * k]);
    const ui = ctx.uiScale, color = o.color || K.text;
    const tri = Poly(P, { space: 'hud', closed: true, stroke: color, width: 2 * ui, z: 20, join: 'round' });
    const ticks = (o.ticks || []).map((i) => {
      const a = P[i], b = P[(i + 1) % 3], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const n = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L], d = 5 * ui;
      return Line([m[0] - n[0] * d, m[1] - n[1] * d], [m[0] + n[0] * d, m[1] + n[1] * d], { space: 'hud', stroke: o.tickColor || K.gold, width: 2 * ui, z: 21 });
    });
    const sides = (o.colorSides || []).map((i) => Line(P[i], P[(i + 1) % 3], { space: 'hud', stroke: o.tickColor || K.gold, width: 2 * ui, z: 20.5 }));
    return { tri, ticks, sides, P, mobs: [tri, ...sides, ...ticks], w: Math.max(...P.map((p) => p[0])) - Math.min(...P.map((p) => p[0])) };
  };

  // ---------------------------------------------------------------- a lizard (seen from above), about 2.3 long, nose to the right
  const LZ_X = [1.0, 0.95, 0.86, 0.73, 0.62, 0.5, 0.22, -0.1, -0.4, -0.7, -1.0, -1.3];
  const LZ_W = [0.0, 0.08, 0.13, 0.12, 0.08, 0.13, 0.16, 0.15, 0.1, 0.06, 0.03, 0.0];
  const spine = (x) => 0.1 * Math.sin(2.2 * x);
  F.lizard = (ctx, at, k = 1, o = {}) => {
    const T = (p) => [at[0] + p[0] * k, at[1] + p[1] * k];
    const top = LZ_X.map((x, i) => [x, spine(x) + LZ_W[i]]);
    const bot = LZ_X.map((x, i) => [x, spine(x) - LZ_W[i]]).reverse();
    const body = [...top, ...bot.slice(1, -1)].map(T);
    const w = ctx.narrow ? 1.4 : 1.8, col = o.color || K.text;
    const leg = (x, up, dx1, dy1, dx2, dy2) => {
      const i = LZ_X.findIndex((v) => v <= x), y = spine(x) + (up ? 1 : -1) * LZ_W[i];
      return Poly([[x, y], [x + dx1, y + dy1], [x + dx2, y + dy2]].map(T), { stroke: col, width: w, z: 8, join: 'round' });
    };
    const legs = [
      leg(0.42, true, 0.14, 0.28, 0.3, 0.3), leg(0.42, false, -0.15, -0.28, -0.28, -0.34),
      leg(-0.25, true, -0.17, 0.26, -0.3, 0.22), leg(-0.25, false, 0.15, -0.28, 0.27, -0.36),
    ];
    const outline = Poly(body, { closed: true, stroke: col, width: w, z: 8, join: 'round' });
    const eye = Poly([T([0.86, spine(0.86) + 0.05]), T([0.84, spine(0.84) + 0.03])], { stroke: col, width: w, z: 8 });
    return { mobs: [outline, ...legs, eye] };
  };

  // a label in the world placed beside a point, offset in px (already scaled by the caller's uiScale)
  F.tag = (ctx, s, at, dx, dy, o = {}) => new Label(s, Object.assign({ at, dx: dx * ctx.uiScale, dy: dy * ctx.uiScale, size: ctx.narrow ? 16 : 18, color: K.text, z: 26 }, o));

  root.FIG = F;
})(window);
