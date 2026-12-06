// Drawings and widgets for this lesson: the spotter and surfer line-art, the sea contours,
// the heat map, a "tap anywhere" guess, and the draggable house.
(function (root) {
  const { Mob, PathMob, Dot, Glyph, svgEl, clamp01, lerpColor } = E;
  const SM = (t) => { t = clamp01(t); return t * t * t * (10 - 15 * t + 6 * t * t); };
  const f2 = (v) => (Math.round(v * 100) / 100).toString();

  // ---- line-art, 100 x 100 box, y down. All new drawings.
  const FIG = {
    // an open book: two pages, lines of writing on the left, a small triangle on the right
    book: [
      'M50 28 C38 20 20 20 6 24 V80 C20 76 38 76 50 84 C62 76 80 76 94 80 V24 C80 20 62 20 50 28 Z',
      'M50 28 V84',
      'M14 36 H42 M14 45 H42 M14 54 H42 M14 63 H36',
      'M58 36 H86',
      'M60 68 L72 46 L84 68 Z',
    ].join(' '),
    // a lookout holding a spyglass up to one eye
    spotter: [
      'M50 17 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0',           // head
      'M50 26 L50 58',                                             // body
      'M50 58 L40 86 M50 58 L60 86',                               // legs
      'M50 34 L38 50',                                             // resting arm
      'M50 34 L62 28 L70 24',                                      // raised arm
      'M64 25 L88 12 L92 19 L68 32 Z',                             // spyglass
    ].join(' '),
    // a surfer riding a board, arms out
    surfer: [
      'M48 17 m-8 0 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0',           // head
      'M48 26 L46 56',                                             // body
      'M46 36 L24 46 M46 36 L72 28',                               // arms out
      'M46 56 L34 76 M46 56 L62 76',                               // legs, wide stance
      'M8 84 C28 92 72 92 92 80 C74 82 28 80 8 84 Z',              // board
      'M2 94 C10 90 16 98 24 94 M76 96 C84 92 90 100 98 96',      // two small waves
    ].join(' '),
  };

  // A wobbly closed line `d` km outside the island, like a depth contour on a chart.
  function contour(d, phase, wobble = 0.1) {
    const { A, B, C } = ISLAND, pts = [];
    const corners = [[A, 150, 270], [B, -90, 30], [C, 30, 150]];
    const norm = (deg) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
    const raw = [];
    for (const [V, a0, a1] of corners) {
      for (let k = 0; k <= 40; k++) {
        const a = a0 + (a1 - a0) * k / 40, n = norm(a);
        raw.push([V[0] + n[0] * d, V[1] + n[1] * d, n]);
      }
    }
    raw.forEach(([x, y, n], i) => {
      const w = wobble * Math.sin(i / raw.length * Math.PI * 2 * 6 + phase) + wobble * 0.6 * Math.sin(i / raw.length * Math.PI * 2 * 11 + phase * 2);
      pts.push([x + n[0] * w, y + n[1] * w]);
    });
    return pts;
  }

  // A right-angle mark at `foot`, on the inside of the corner between the side and the path to p.
  function rightMark(foot, side, p, s = 0.5) {
    const [u, v] = ISLAND.sideEnds(side);
    const mid = [(u[0] + v[0]) / 2, (u[1] + v[1]) / 2];
    let a = [mid[0] - foot[0], mid[1] - foot[1]], la = Math.hypot(a[0], a[1]) || 1; a = [a[0] / la, a[1] / la];
    // when the foot is at the very middle, point along the side toward the far end
    if (la < 1e-6) { a = [v[0] - u[0], v[1] - u[1]]; const l = Math.hypot(a[0], a[1]); a = [a[0] / l, a[1] / l]; }
    let b = [p[0] - foot[0], p[1] - foot[1]]; const lb = Math.hypot(b[0], b[1]) || 1; b = [b[0] / lb, b[1] / lb];
    const q1 = [foot[0] + a[0] * s, foot[1] + a[1] * s], q3 = [foot[0] + b[0] * s, foot[1] + b[1] * s];
    return [q1, [q1[0] + b[0] * s, q1[1] + b[1] * s], q3];
  }

  // ---- heat map: one rect per sample, drawn once, faded in with a lagged sweep.
  let hid = 0;
  class HeatMob extends Mob {
    constructor(samples, opts = {}) {
      super(opts);
      this.samples = samples; this.h = samples.h || 0.18;
      this.dark = opts.dark; this.vivid = opts.vivid;
      const vs = samples.map((s) => s.v);
      this.lo = opts.lo ?? Math.min(...vs); this.hi = opts.hi ?? Math.max(...vs);
      this.reveal = 1; this.top = opts.alpha ?? 0.9;
      this.rects = null; this.key = ''; this.alphaKey = null;
      this.cid = 'heat-clip-' + (++hid);
    }
    color(v) {
      const span = this.hi - this.lo;
      const t = span < 1e-6 ? 0.5 : clamp01((v - this.lo) / span);
      return lerpColor(this.dark, this.vivid, t);
    }
    createEl() {
      const g = svgEl('g', { 'pointer-events': 'none' });
      const cp = svgEl('clipPath', { id: this.cid });
      this.clip = svgEl('polygon');
      cp.appendChild(this.clip); g.appendChild(cp);
      const inner = svgEl('g', { 'clip-path': `url(#${this.cid})` });
      this.inner = inner;
      g.appendChild(inner);
      // sweep coordinate: left to right, a little upward
      this.rects = this.samples.map((s) => {
        const r = svgEl('rect', { fill: this.color(s.v), 'shape-rendering': 'crispEdges', opacity: 0 });
        inner.appendChild(r);
        return { r, u: (s.p[0] / 12) * 0.85 + (s.p[1] / ISLAND.H) * 0.15 };
      });
      return g;
    }
    draw(scene) {
      const cam = scene.cam, key = `${f2(cam.cx)}|${f2(cam.cy)}|${f2(cam.s)}|${f2(cam.ox)}|${f2(cam.oy)}`;
      if (key !== this.key) {
        this.key = key;
        const w = this.h * cam.s + 0.8;
        this.samples.forEach((s, i) => {
          const [x, y] = cam.toScreen(s.p), r = this.rects[i].r;
          r.setAttribute('x', f2(x - w / 2)); r.setAttribute('y', f2(y - w / 2)); r.setAttribute('width', f2(w)); r.setAttribute('height', f2(w));
        });
        this.clip.setAttribute('points', [ISLAND.A, ISLAND.B, ISLAND.C].map((q) => cam.toScreen(q).map(f2).join(',')).join(' '));
        this.alphaKey = null;
      }
      // one group opacity for the whole map (no seams where squares meet); the sweep fades the squares one by one
      this.inner.setAttribute('opacity', f2(this.top * this.style.opacity));
      if (this.reveal !== this.alphaKey) {
        this.alphaKey = this.reveal;
        const lag = 0.4;
        for (const { r, u } of this.rects) {
          const a = this.reveal >= 1 ? 1 : SM((this.reveal * (1 + lag) - u) / lag);
          r.setAttribute('opacity', f2(a));
        }
      }
    }
  }
  // A lagged left-to-right sweep that fades the heat map in.
  const SweepIn = (heat, opts = {}) => new E.Anim(Object.assign({ runTime: 2.2, rateFunc: E.rate.linear }, opts), {
    begin: (sc) => { heat.reveal = 0; if (!heat.scene) sc.add(heat); },
    update: (a) => { heat.reveal = a; heat.scene && heat.scene.requestRender(); },
    finish: () => { heat.reveal = 1; },
  });

  // ---- a guess made by tapping anywhere on the stage (value: a world point)
  function tapPoint(scene, opts = {}) {
    const w = {
      draft: undefined, onChange: null, listeners: [], locked: false, mobs: [],
      on(fn) { this.listeners.push(fn); return this; },
      emit() { for (const f of this.listeners) f(this.draft); if (this.onChange) this.onChange(this.draft); },
      destroy() { for (const m of this.mobs) if (m.scene) m.scene.remove(m); },
    };
    const [x0, y0, x1, y1] = opts.bounds || [-Infinity, -Infinity, Infinity, Infinity];
    const start = opts.start || [(x0 + x1) / 2, (y0 + y1) / 2];
    const pane = new PathMob([[0, 0], [1, 0], [1, 1], [0, 1]], { space: 'hud', closed: true, stroke: '#000000', strokeOpacity: 0, hit: 'all', z: 1,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': opts.label || 'Tap your guess on the picture' } });
    pane.addUpdater((m) => { const s = scene.size; m.pts = [[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]]; });
    const ring = new Dot(start, { r: 15, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: 41 });
    const dot = new Dot(start, { r: 8, style: { fill: '#ffff00', stroke: 'none', opacity: 0 }, z: 42 });
    w.mobs = [pane, ring, dot];
    scene.add(...w.mobs);
    w.setDraft = (v) => {
      if (v === undefined) { w.draft = undefined; dot.set({ opacity: 0 }); w.emit(); return; }
      let p = [Math.max(x0, Math.min(x1, v[0])), Math.max(y0, Math.min(y1, v[1]))];
      if (opts.clamp) p = opts.clamp(p);
      w.draft = p; dot.p = p; ring.p = p; dot.set({ opacity: 1 });
      scene.requestRender(); w.emit();
    };
    const move = (e) => { if (!w.locked) w.setDraft(scene.cam.toWorld(W.local(scene, e))); };
    W.draggable(pane.el, { move });
    pane.el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      const k = (e.shiftKey ? 60 : 12) / scene.cam.s, v = (w.draft || start).slice();
      if (e.key === 'ArrowRight') v[0] += k; else if (e.key === 'ArrowLeft') v[0] -= k;
      else if (e.key === 'ArrowUp') v[1] += k; else if (e.key === 'ArrowDown') v[1] -= k; else return;
      e.preventDefault(); e.stopPropagation(); w.setDraft(v);
    });
    pane.el.addEventListener('focus', () => { if (w.draft) ring.set({ opacity: 1 }); });
    pane.el.addEventListener('blur', () => ring.set({ opacity: 0 }));
    w.lock = () => { w.locked = true; pane.set({ hit: false }); pane.el.setAttribute('tabindex', -1); ring.set({ opacity: 0 }); };
    return w;
  }

  // ---- the draggable house: stays on the island, reports every move and every release
  function housePoint(scene, p0, opts = {}) {
    const w = { value: p0.slice(), locked: false, listeners: [], mobs: [], on(fn) { this.listeners.push(fn); return this; } };
    const color = opts.color || '#ffffff';
    const glyph = new Glyph(GLYPH.house, { at: p0, size: 34, dy: -20, style: { stroke: color, width: 2.2 }, z: 44 });
    const dot = new Dot(p0, { r: 5, style: { fill: color, stroke: 'none' }, z: 45 });
    const ring = new Dot(p0, { r: 24, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: 43 });
    const hit = new Dot(p0, { r: 28, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 46,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': opts.label || 'Drag the house' } });
    w.mobs = [glyph, dot, ring, hit];
    scene.add(...w.mobs);
    w.set = (q) => {
      q = ISLAND.clampInside(q);
      w.value = q; glyph.at = q; dot.p = q; ring.p = q; hit.p = q;
      scene.requestRender();
      for (const f of w.listeners) f(q);
    };
    const release = () => { if (opts.onRelease) opts.onRelease(w.value.slice()); };
    W.draggable(hit.el, { move: (e) => { if (!w.locked) w.set(scene.cam.toWorld(W.local(scene, e))); }, end: () => { if (!w.locked) release(); } });
    hit.el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      const k = e.shiftKey ? 0.8 : 0.2, v = w.value.slice();
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); release(); return; }
      if (e.key === 'ArrowRight') v[0] += k; else if (e.key === 'ArrowLeft') v[0] -= k;
      else if (e.key === 'ArrowUp') v[1] += k; else if (e.key === 'ArrowDown') v[1] -= k; else return;
      e.preventDefault(); e.stopPropagation(); w.set(v);
    });
    hit.el.addEventListener('focus', () => ring.set({ opacity: 1 }));
    hit.el.addEventListener('blur', () => ring.set({ opacity: 0 }));
    w.lock = () => { w.locked = true; hit.set({ hit: false }); hit.el.setAttribute('tabindex', -1); ring.set({ opacity: 0 }); };
    return w;
  }

  root.FIG = { FIG, contour, rightMark, HeatMob, SweepIn, tapPoint, housePoint };
})(window);
