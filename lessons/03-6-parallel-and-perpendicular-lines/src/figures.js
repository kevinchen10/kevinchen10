// Line art for "Parallel and Perpendicular Lines": the cube (and the same cube built as a wooden crate), two hands, a
// star-shaped solid, and small helpers. Everything is stroke-only and drawn on; all pictures here are new drawings.
(function (root) {
  const { Line, Poly, Label, Anim, AnimGroup, LaggedStart, Create, FadeIn, FadeOut, Transform } = E;
  const C = root.CUBE;
  const K = { text: '#ffffff', muted: '#888888', par: '#8c93f5', perp: '#f0ac5f', neither: '#ee8fc6', lav: '#c08ce8', guess: '#ffff00', truth: '#58c4dd' };
  const HID = '7 6';

  // a smooth curve through the points (Catmull-Rom), as a list of points
  function smooth(pts, closed = false, n = 8) {
    const out = [], m = pts.length, at = (i) => (closed ? pts[((i % m) + m) % m] : pts[Math.max(0, Math.min(m - 1, i))]);
    const segs = closed ? m : m - 1;
    for (let i = 0; i < segs; i++) {
      const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
      for (let k = 0; k < n; k++) {
        const t = k / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((d) => 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3)));
      }
    }
    if (!closed) out.push(pts[m - 1].slice());
    return out;
  }
  // a rounded bar (stadium) from p to q, radius r, as a closed outline
  function capsule(p, q, r, n = 8) {
    const a = Math.atan2(q[1] - p[1], q[0] - p[0]), out = [];
    for (let i = 0; i <= n; i++) { const t = a - Math.PI / 2 + Math.PI * i / n; out.push([q[0] + r * Math.cos(t), q[1] + r * Math.sin(t)]); }
    for (let i = 0; i <= n; i++) { const t = a + Math.PI / 2 + Math.PI * i / n; out.push([p[0] + r * Math.cos(t), p[1] + r * Math.sin(t)]); }
    return out;
  }
  const rotY = (p, a) => [p[0] * Math.cos(a) + p[2] * Math.sin(a), p[1], -p[0] * Math.sin(a) + p[2] * Math.cos(a)];
  const rotX = (p, a) => [p[0], p[1] * Math.cos(a) - p[2] * Math.sin(a), p[1] * Math.sin(a) + p[2] * Math.cos(a)];

  // ---------------------------------------------------------------- the cube
  // o: { at (world point for the middle of the cube's box), scale, passes (null: a plain cube with its hidden edges dashed;
  //      'F'/'B' per crossing: every edge solid, cut where another passes in front), gap, color, width, labels (false | true),
  //      z, labelSize }
  const LABEL_AT = { D: [-14, 14], K: [14, 14], T: [14, 13], L: [-16, -8], B: [15, 14], R: [17, 0], S: [14, -12], E: [0, -17] };
  function cube(scene, o = {}) {
    const ui = scene.uiScale || 1, at = o.at || C.CENTER, s = o.scale ?? 1, z = o.z ?? 5;
    const map = (p) => [at[0] + s * (p[0] - C.CENTER[0]), at[1] + s * (p[1] - C.CENTER[1])];
    const passes = o.passes || null, color = o.color || K.text, width = o.width ?? 2;
    const edges = {}, faces = {};
    for (const name of C.EDGES) {
      const dashed = !passes && C.HIDDEN.includes(name);
      edges[name] = C.pieces(name, passes, o.gap ?? 0.2).map(([p, q]) => Line(map(p), map(q), { stroke: dashed ? K.muted : color, width, dash: dashed ? HID : null, z }));
    }
    const labels = {};
    if (o.labels) {
      for (const v of Object.keys(C.V)) {
        const [dx, dy] = LABEL_AT[v];
        labels[v] = new Label(`\\mathit{${v}}`, { at: map(C.V[v]), dx: dx * ui, dy: dy * ui, size: o.labelSize ?? 18, color: K.text, z: 20 });
      }
    }
    const c = { edges, faces, labels, map, passes };
    c.all = () => [...Object.values(edges).flat(), ...Object.values(labels)];
    c.pieces = (name) => edges[name];
    // an edge takes on a color and weight (instant)
    c.paint = (name, stroke, w) => { for (const m of edges[name]) m.set(w === undefined ? { stroke, dash: null } : { stroke, width: w, dash: null }); };
    c.paintAnim = (name, stroke, w, runTime = 0.7) => Transform(edges[name], w === undefined ? { stroke } : { stroke, width: w }, { runTime });
    // a face (a name, or a list of corner letters) as a faint filled shape
    c.face = (key) => {
      const id = Array.isArray(key) ? key.join('') : key;
      if (!faces[id]) faces[id] = Poly((Array.isArray(key) ? key : C.FACES[key]).map((v) => map(C.V[v])), { closed: true, stroke: 'none', width: 0, fill: '#ffffff', fillOpacity: 0, z: 1 });
      return faces[id];
    };
    c.fill = (key, color, opacity, runTime = 0.8) => {
      const f = c.face(key);
      let from = 0;
      return new Anim({ runTime }, {
        begin: (sc) => { if (!f.scene) sc.add(f); f.set({ fill: color }); from = f.style.fillOpacity; },
        update: (a) => f.set({ fillOpacity: from + (opacity - from) * a }),
      });
    };
    // draw the edges on, hidden ones last
    c.show = (opts = {}) => {
      const vis = C.EDGES.filter((e) => passes || !C.HIDDEN.includes(e)), hid = passes ? [] : C.HIDDEN;
      const mk = (names) => names.map((n) => Create(edges[n], { runTime: opts.runTime ?? 0.8 }));
      const anims = [new E.LaggedStart(mk(vis), { lagRatio: opts.lag ?? 0.18 })];
      if (hid.length) anims.push(new E.LaggedStart(mk(hid), { lagRatio: 0.3 }));
      return new E.Succession(anims);
    };
    c.showLabels = () => new E.LaggedStart(Object.values(labels).map((l) => E.Write(l, { runTime: 0.5 })), { lagRatio: 0.2 });
    // a right-angle mark at a corner between two edges, along axes a and b (0 x, 1 y, 2 z)
    c.square = (v, a, b, size = 0.1, stroke = K.text) => Poly(C.square3(v, a, b, size).map(map), { stroke, width: 2, z: 12, cap: 'butt', join: 'miter' });
    return c;
  }

  // ---------------------------------------------------------------- the crate (planks, black-filled so one passes over another)
  // The plank KT is the trick: past the crossing its piece stands `deep` edge lengths farther back, on the line of sight, so
  // from the camera's spot it lines up with the rest. `k` turns the view: a point at depth z slides sideways by k * z.
  const DEEP = 2.2;
  function crate(scene, o = {}) {
    const at = o.at || C.CENTER, s = o.scale ?? 1, hw = (o.plank ?? 0.1) * s, passes = o.passes || C.MODES.impossible;
    const map = (p) => [at[0] + s * (p[0] - C.CENTER[0]), at[1] + s * (p[1] - C.CENTER[1])];
    const order = ['DB', 'BR', 'EB', 'DL', 'DK', 'KR', 'RS', 'SE', 'LE', 'KT', 'TL', 'TS'];
    // each plank piece: its two ends as picture points with a depth
    const specs = {};
    for (const name of order) {
      const [a, b] = C.ends(name), za = C.V3[a][2], zb = C.V3[b][2], P = C.V[a], Q = C.V[b], L = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
      specs[name] = C.pieces(name, passes, o.gap ?? 0.26).map(([p, q], i) => {
        const zt = (u) => za + (zb - za) * (Math.hypot(u[0] - P[0], u[1] - P[1]) / L);
        const extra = name === 'KT' && i === 1 ? DEEP : 0;
        return [[p, zt(p) + extra], [q, zt(q) + extra]];
      });
    }
    const outline = (spec, k) => {
      const a = map([spec[0][0][0] + k * spec[0][1], spec[0][0][1]]), b = map([spec[1][0][0] + k * spec[1][1], spec[1][0][1]]);
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [-(b[1] - a[1]) / L * hw, (b[0] - a[0]) / L * hw];
      return [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]];
    };
    const planks = {};
    for (const name of order) planks[name] = specs[name].map((sp) => Poly(outline(sp, o.k ?? 0), { closed: true, stroke: K.text, width: 1.8, fill: '#000000', join: 'miter', cap: 'butt', z: 5 }));
    const c = { planks, map, specs };
    c.all = () => order.flatMap((n) => planks[n]);
    c.show = () => new E.LaggedStart(order.flatMap((n) => planks[n]).map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.12 });
    // turn the view to shear k (an animation)
    c.swing = (k, runTime = 2) => new E.AnimGroup(order.flatMap((n) => planks[n].map((m, i) => Transform(m, { pts: outline(specs[n][i], k) }, { runTime }))));
    return c;
  }

  // ---------------------------------------------------------------- a hand holding something at `at`; side 1 = from the left, -1 = from the right
  function hand(at, side = 1, s = 1) {
    const P = (x, y) => [at[0] + side * x * s, at[1] + y * s];
    const outline = smooth([P(-0.1, 1.0), P(-1.0, 1.1), P(-1.9, 0.75), P(-2.3, -0.1), P(-1.9, -0.95), P(-1.0, -1.3), P(-0.1, -1.2)], false, 8);
    const mk = (pts, closed) => Poly(pts, { closed, stroke: K.text, width: 2, fill: closed ? '#000000' : 'none', z: 14 });
    const fingers = [0.7, 0.22, -0.26, -0.74].map((y) => mk(capsule(P(-1.0, y), P(-0.2, y - 0.03), 0.19), true));
    const thumb = mk(capsule(P(-1.5, 0.95), P(-0.4, 1.45), 0.19), true);
    const arm = [Line(P(-2.0, 0.55), P(-3.6, 0.8), { stroke: K.text, width: 2, z: 14 }), Line(P(-2.0, -0.7), P(-3.6, -0.95), { stroke: K.text, width: 2, z: 14 })];
    return [mk(outline, false), ...arm, thumb, ...fingers];
  }

  // ---------------------------------------------------------------- a star-shaped solid: the great icosahedron, as wire and faint faces
  const PHI = (1 + Math.sqrt(5)) / 2;
  const ICO = [];
  for (const a of [-1, 1]) for (const b of [-PHI, PHI]) { ICO.push([0, a, b], [a, b, 0], [b, 0, a]); }
  const d3 = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
  const STAR_EDGES = [], STAR_FACES = [];
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) if (Math.abs(d3(ICO[i], ICO[j]) - 2 * PHI) < 1e-6) STAR_EDGES.push([i, j]);
  for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) {
    if ([[i, j], [j, k], [i, k]].every(([x, y]) => Math.abs(d3(ICO[x], ICO[y]) - 2 * PHI) < 1e-6)) STAR_FACES.push([i, j, k]);
  }
  function star(scene, o = {}) {
    const at = o.at || [0, 0], r = o.scale ?? 1.9, st = { turn: o.turn ?? 0.5, tilt: o.tilt ?? 0.45 };
    const proj = (p) => { const q = rotX(rotY(p, st.turn), st.tilt); return [at[0] + r * q[0], at[1] + r * q[1]]; };
    const edges = STAR_EDGES.map(([i, j]) => { const m = Line([0, 0], [0, 0], { stroke: K.text, width: 1.8, z: 6 }); m.addUpdater(() => { m.pts = [proj(ICO[i]), proj(ICO[j])]; }); return m; });
    const faces = STAR_FACES.map((f) => { const m = Poly([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, fill: K.truth, fillOpacity: 0, z: 3 }); m.addUpdater(() => { m.pts = f.map((i) => proj(ICO[i])); }); return m; });
    return { edges, faces, state: st, proj,
      show: () => new E.LaggedStart(edges.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.05 }),
      spin: (deg, runTime) => { const t0 = st.turn; return E.Track((a) => { st.turn = t0 + deg * Math.PI / 180 * a; }, { runTime, rateFunc: E.rate.linear }); },
      flash: (m, peak = 0.45, runTime = 0.7) => new Anim({ runTime, rateFunc: E.rate.thereAndBack }, { begin: (sc) => { if (!m.scene) sc.add(m); }, update: (a) => m.set({ fillOpacity: peak * a }) }),
    };
  }

  const API = { K, smooth, capsule, cube, crate, hand, star, STAR_EDGES, STAR_FACES, ICO };
  root.FIG = API;
})(window);
