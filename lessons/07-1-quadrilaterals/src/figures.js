// Line art and world constants for "Quadrilaterals": the partly open window (frames, clouds, the dark strip), the five
// special quadrilaterals, the mark samples, the triangle, the dented quadrilateral, BOLT and the octopus.
// Everything is stroke-only and white, 2 px, drawn on with Create; the only fills are the faint glass of the panes (so the
// uncovered strip reads as darkness) and the angle wedges that slide in the triangle scene.
// World units, y up. Pure numbers live in FIG.W so the tests can read them.
(function (root) {
  const { PathMob, Line, Create, FadeIn, LaggedStart, AnimGroup, Anim } = E;
  const RAD = Math.PI / 180;
  const K = {
    text: '#ffffff', muted: '#888888', dim: '#444444', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3', lav: '#c08ce8', violet: '#8c93f5',
  };
  const F = { K };
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.tc = tc;
  const lerp = (a, b, t) => a + (b - a) * t;
  F.lerp = lerp;
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  F.add = add;

  // ---------------------------------------------------------------- the world
  const W = {
    // the window: outer frame, the left (closed) pane, the right pane closed and as painted open
    outer: [[-5.4, -4.2], [5.4, -4.2], [5.4, 4.2], [-5.4, 4.2]],
    paneL: [[-5, -3.8], [-0.2, -3.8], [-0.2, 3.8], [-5, 3.8]],
    // the right pane: its free (left) edge at x 0.2 when closed and 2.2 as painted open, half-height 3.8 → 4.3; hinge at x 5
    paneR: { x0: 0.2, x1: 2.2, h0: 3.8, h1: 4.3, hinge: 5, h: 3.8 },
    cloudsL: [[-3.6, 2.0, 2.2], [-1.6, -0.8, 2.0], [-3.2, -2.6, 1.8]],
    cloudR: [3.6, 1.4, 2.0],
    // the two outlines lifted out of the window: offsets of the closed and the open pane
    lift: { wide: { L: [-0.8, 0], R: [0.6, 0] }, narrow: { L: [2.6, 4.4], R: [-3.6, -4.6] } },
    ABCD: { A: [-3.6, -2.2], B: [3.4, -2.6], C: [2.2, 2.6], D: [-1.8, 1.8] },
    // the five special quadrilaterals, relative to their cell centers, in order of appearance
    SHAPES: [
      { id: 'para', name: 'Parallelogram', pts: [[-1.7, -1], [0.9, -1], [1.7, 1], [-0.9, 1]] },
      { id: 'trap', name: 'Trapezoid', pts: [[-1.7, -1], [1.7, -1], [0.9, 1], [-0.7, 1]] },
      { id: 'rhom', name: 'Rhombus', pts: [[-1.73, 0], [0, -1], [1.73, 0], [0, 1]] },
      { id: 'rect', name: 'Rectangle', pts: [[-1.6, -0.95], [1.6, -0.95], [1.6, 0.95], [-1.6, 0.95]] },
      { id: 'square', name: 'Square', pts: [[-1, -1], [1, -1], [1, 1], [-1, 1]] },
    ],
    MARKED: [[-2.6, -1.4], [2.6, -1.4], [1.4, 1.4], [-1.4, 1.4]],
    TRI: [[-2.8, -1.6], [2.8, -1.6], [0.6, 2.2]],
    DENT: { A: [-3.5, -2.5], B: [0, -0.6], C: [3.5, -2.5], D: [0, 3] },
    RECT: { A: [-3, -1.8], B: [3, -1.8], C: [3, 1.8], D: [-3, 1.8] },
    BOLT: { B: [-3.6, -1.2], O: [3.6, -1.2], L: [3.6, 1.2], T: [-3.6, 1.2] },
  };
  F.W = W;

  // the right pane as a map from its closed rectangle to the painted trapezoid: t = 0 closed, 1 open as painted
  const pr = W.paneR;
  F.paneEdge = (t) => ({ x: lerp(pr.x0, pr.x1, t), h: lerp(pr.h0, pr.h1, t) });
  F.paneMap = (t) => {
    const e = F.paneEdge(t);
    return (p) => {
      const u = (p[0] - pr.x0) / (pr.hinge - pr.x0); // 0 at the free edge, 1 at the hinge
      return [lerp(e.x, pr.hinge, u), p[1] * lerp(e.h / pr.h, 1, u)];
    };
  };
  F.paneR = (t) => { const e = F.paneEdge(t); return [[e.x, -e.h], [pr.hinge, -pr.h], [pr.hinge, pr.h], [e.x, e.h]]; };

  // a cloud: the outline of a few overlapping circles, cut flat at the bottom (ray-cast from its middle), `w` wide
  const CLOUD = [[-0.32, -0.02, 0.2], [-0.1, 0.12, 0.27], [0.15, 0.1, 0.24], [0.33, -0.02, 0.18], [0.0, -0.05, 0.22]];
  F.cloudPts = (cx, cy, w, flip = false) => {
    const out = [], n = 96, flat = -0.12 * w;
    for (let i = 0; i < n; i++) {
      const th = 2 * Math.PI * i / n, u = [Math.cos(th), Math.sin(th)];
      let best = 0;
      for (const [x, y, r] of CLOUD) {
        const c = [(flip ? -x : x) * w, y * w], R = r * w, b = u[0] * c[0] + u[1] * c[1];
        const d2 = c[0] * c[0] + c[1] * c[1] - b * b;
        if (d2 <= R * R) best = Math.max(best, b + Math.sqrt(R * R - d2));
      }
      let p = [u[0] * best, u[1] * best];
      if (p[1] < flat && u[1] < 0) p = [u[0] * flat / u[1], flat];
      out.push([cx + p[0], cy + p[1]]);
    }
    return out;
  };

  // a closed outline whose points follow a function
  F.live = (fn, o = {}) => {
    const m = new PathMob(fn(), Object.assign({ closed: true, stroke: K.text, width: 2, z: 6, join: 'round' }, o));
    m.addUpdater(() => { m.pts = fn(); });
    return m;
  };

  // ---------------------------------------------------------------- the window
  // st = { t (0 closed .. 1 open as painted), L: [dx, dy] offset of the closed pane's outline, R: offset of the open one's }
  F.window = (ctx, st) => {
    const w = ctx.narrow ? 1.6 : 2;
    const shift = (pts, o) => pts.map((p) => add(p, o));
    const outer = new PathMob(W.outer, { closed: true, stroke: K.text, width: w, z: 6, join: 'miter' });
    const bar = Line([0, -4.2], [0, 4.2], { stroke: K.text, width: w, z: 6 });
    const glassL = new PathMob(W.paneL, { closed: true, stroke: 'none', width: 0, z: 1, style: { fill: K.text, fillOpacity: 0.07 } });
    const glassR = F.live(() => F.paneR(st.t), { stroke: 'none', width: 0, z: 1, style: { fill: K.text, fillOpacity: 0.07 } });
    // the strip the open pane uncovers: pure black, outlined only while it is pointed at
    const strip = F.live(() => { const e = F.paneEdge(st.t); return [[pr.x0, -pr.h], [e.x, -pr.h], [e.x, pr.h], [pr.x0, pr.h]]; }, { stroke: 'none', width: 0, z: 2, style: { fill: '#000000', fillOpacity: 1 } });
    const cloudsL = W.cloudsL.map(([x, y, cw], i) => new PathMob(F.cloudPts(x, y, cw, i % 2 === 1), { closed: true, stroke: K.muted, width: 1.5, z: 3 }));
    const cr = F.cloudPts(W.cloudR[0], W.cloudR[1], W.cloudR[2], true);
    const cloudR = F.live(() => cr.map(F.paneMap(st.t)), { stroke: K.muted, width: 1.5, z: 3 });
    // the pane frames are CH7.polys (no names) so they can carry marks later
    const vL = ['e', 'f', 'g', 'h'], vR = ['a', 'b', 'c', 'd'];
    const closed = CH7.poly(ctx.scene, vL.map((id, i) => ({ id, p: () => shift(W.paneL, st.L)[i], name: '' })), { width: w, z: 7 });
    const open = CH7.poly(ctx.scene, vR.map((id, i) => ({ id, p: () => shift(F.paneR(st.t), st.R)[i], name: '' })), { width: w, z: 7 });
    const frame = [outer, bar];
    return { outer, bar, glassL, glassR, strip, cloudsL, cloudR, clouds: [...cloudsL, cloudR], closed, open, frame, glass: [glassL, glassR], st };
  };

  // ---------------------------------------------------------------- the octopus (the teaser)
  F.octopus = (ctx, at = [0, 0], k = 1) => {
    const P = (x, y) => [at[0] + k * x, at[1] + k * y];
    const w = ctx.narrow ? 1.6 : 2;
    // the mantle: a rounded dome, a little wider at the top
    const mantle = [];
    for (let i = 0; i <= 48; i++) {
      const th = Math.PI * (-0.12 + 1.24 * i / 48);
      mantle.push(P(1.35 * Math.cos(th) * (1 + 0.06 * Math.sin(th)), 1.0 + 1.7 * Math.sin(th)));
    }
    const head = new PathMob(mantle, { stroke: K.text, width: w, z: 6 });
    const eye = (x) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) { const th = 2 * Math.PI * i / 24; pts.push(P(x + 0.26 * Math.cos(th), 0.75 + 0.2 * Math.sin(th))); }
      return [new PathMob(pts, { stroke: K.text, width: w * 0.8, z: 6 }), Line(P(x - 0.13, 0.75), P(x + 0.13, 0.75), { stroke: K.text, width: w * 1.3, z: 6 })];
    };
    const eyes = [...eye(-0.55), ...eye(0.55)];
    // eight arms, curling at their tips
    const arms = [];
    const n = 8;
    for (let i = 0; i < n; i++) {
      const s = (i - (n - 1) / 2) / ((n - 1) / 2); // -1 .. 1
      const x0 = 1.15 * s, pts = [];
      for (let j = 0; j <= 30; j++) {
        const t = j / 30;
        const x = x0 + s * 1.6 * t + 0.22 * Math.sin(Math.PI * (2.2 * t + i * 0.5)) * t;
        const y = 0.55 - 0.2 * Math.abs(s) - 2.3 * t * (1 - 0.35 * Math.abs(s));
        pts.push(P(x, y));
      }
      // the curl
      const end = pts[pts.length - 1], dir = s >= 0 ? 1 : -1;
      for (let j = 1; j <= 10; j++) { const th = Math.PI * j / 10; pts.push([end[0] + dir * k * 0.18 * Math.sin(th), end[1] + k * 0.18 * (1 - Math.cos(th))]); }
      arms.push(new PathMob(pts, { stroke: K.text, width: w * 0.9, z: 6 }));
    }
    const mobs = [head, ...eyes, ...arms];
    return { head, eyes, arms, mobs, show: () => LaggedStart([Create(head, { runTime: 1 }), AnimGroup(eyes.map((m) => Create(m, { runTime: 0.5 }))), LaggedStart(arms.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.12 })], { lagRatio: 0.45 }) };
  };
  // the three shapes shown to the octopus: A lies down, B is A turned a quarter turn, C is a dented hexagon as wide and low as A
  F.OCTO = {
    A: [[-1.2, -0.45], [0.7, -0.45], [1.2, 0.45], [-0.7, 0.45]],
    C: [[-1.2, -0.45], [0.5, -0.45], [1.2, 0], [0.5, 0.45], [-1.2, 0.45], [-0.6, 0]],
  };
  F.OCTO.B = F.OCTO.A.map(([x, y]) => [-y, x]);

  // ---------------------------------------------------------------- a filled wedge (for the triangle's angles)
  F.wedge = (V, r, h0, sweep, n = 18) => [V, ...Array.from({ length: n + 1 }, (_, i) => { const a = (h0 + sweep * i / n) * RAD; return [V[0] + r * Math.cos(a), V[1] + r * Math.sin(a)]; })];
  F.heading = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD;
  F.angleAt = (v, a, b) => { let d = Math.abs(F.heading(v, a) - F.heading(v, b)) % 360; if (d > 180) d = 360 - d; return d; };
  void Anim; void FadeIn;

  root.FIG = F;
})(window);
