/* src/ch5.js */
// Chapter 5 figures: window.CH5. Loaded after angles.js (it uses AN.arc and AN.polar).
// The pure helpers (CH5.kind, CH5.apex, CH5.gap, CH5.opposite, CH5.len) also load in Node (module.exports).
//
// FINAL API
//   World units, y up. Headings are degrees counterclockwise from +x. Sizes in px are CSS px x scene.uiScale.
//   A point argument is [x, y] or a function returning [x, y]; mobs built from function points re-read them every frame.
//   Every method that animates returns an engine Anim whose finish() sets the final state exactly (instant replay). A hide()
//   made before its mobs are on stage still removes them when it runs.
//   Lines default to white #FFFFFF, construction to grey #888888; the lesson passes quantity colors. Names are upright
//   KaTeX capitals. Nothing here takes pointer events: guesses use W.options / W.sorter / W.choice, explores W.dragPoint
//   or fan.drag with function points. Every object has mobs (an array) and region(pad) -> [x0, y0, x1, y1].
//
//   CH5.kind(a, b, c, eps = 1e-9) -> 'triangle' | 'flat' | 'none'
//   CH5.apex(P, Q, rP, rQ, side = 1) -> { kind, p }   (p on the left of P->Q for side 1, the right for -1; null for 'none')
//   CH5.gap(P, Q, rP, rQ) -> how far the two circles miss each other (0 when they meet)
//   CH5.opposite(names, x) -> vertex letter -> the side without it; two-letter side (either order) -> the vertex it misses
//   CH5.len(v, { dp = 1, unit = '' }) -> KaTeX: v rounded, a trailing ".0" dropped, then \text{ unit}
//
//   CH5.ticks(scene, p, q, n = 1, { at 0.5, len 12, gap 5, color, width 2, z 14 })
//     -> { mobs, mob, show() Anim, hide() Anim, set({ n, color }), region(pad = 0.2) }
//   CH5.seg(scene, p, q, { id, color, width 2, dash, z 10, ticks 0, label '' | KaTeX | 'length' | (len) => KaTeX, labelColor,
//                           dp 1, unit '', side 1 | -1 | 'auto', away, labelGap 12, labelAt 0.5 (fraction along p->q), size 17,
//                           clear: () => [polyline], slideTo (the label slides from labelAt toward slideTo until it clears them) })
//     -> { id, line, label, ticks, mobs, len(), mid(), ends(), show({ runTime 0.8 }) Anim, hide() Anim, flash() Anim, set({ color, width,
//          dash, label, labelColor, dp, unit, side, away, labelGap, labelAt, size }), region(pad = 0.3) }
//   CH5.tri(scene, [{ id, p, name = id, dot = false } x3], { color, width 2, size 19, nameGap 16, sides: { AB: segOpts }, z 10 })
//     -> { mobs, p(id), pt(id), seg(a, b[, opts]) (opts on an existing side go to its set(); other keys throw), length(a, b), angle(v), angleAt(v, a, b), opposite(x), centroid(),
//          point(id, p, { name, nameDeg, dot true, color }) -> { id, mobs, p(), show() Anim, hide() Anim },
//          extend(at, from, len, { id, name, dash '6 5', color, nameDeg }) -> CH5.seg (with .point when named),
//          mark(v, opts) -> AN.arc, markAt(v, a, b, opts) -> AN.arc, show({ lag 0.25, runTime 0.8 }) Anim, hide() Anim, region(pad = 0.6) }
//   CH5.compass(scene, center, r, { from, to, dir 'short', trail true, arm true, armColor, armWidth 2, keepArm true, mark true, z 9 })
//     -> { mobs, tip(), at(t), swing({ runTime 1.4 }) Anim, trailArc({ sweep 30 }) -> mob (show(), hide()), hide() Anim,
//          armMob, trailMob, region(pad = 0.4) }
//   CH5.build(scene, P, Q, rP, rQ, { names { P, Q, X }, side 1, unit 'cm', labels true, sweep, color, arcColor, size 19, z 10,
//                                    colors [base, rP, rQ], baseAt (base label fraction), xDeg (flat: heading of X's name) })
//     -> { kind, apex, gap, base(), arcs(), show() Anim, finish() Anim, tri, hide() Anim, mobs, region(pad = 0.6) }
(function (root) {
  const CH5 = {};
  const RAD = Math.PI / 180;
  const WHITE = '#FFFFFF', GREY = '#888888';
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const unit = (a, b) => { const d = dist(a, b); return d < 1e-12 ? [1, 0] : [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const headingFrom = (at, p) => Math.atan2(p[1] - at[1], p[0] - at[0]) / RAD;
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  const norm = (deg) => { const d = ((deg % 360) + 360) % 360; return d > 360 - 1e-9 ? 0 : d; };

  // ------------------------------------------------------------ pure helpers
  CH5.kind = (a, b, c, eps = 1e-9) => {
    const L = Math.max(a, b, c), S = a + b + c - L;
    if (S - L > eps) return 'triangle';
    if (Math.abs(S - L) <= eps) return 'flat';
    return 'none';
  };
  CH5.apex = (P, Q, rP, rQ, side = 1) => {
    const d = dist(P, Q), kind = CH5.kind(d, rP, rQ);
    if (kind === 'none' || d < 1e-12) return { kind, p: null };
    const u = unit(P, Q), n = [-u[1], u[0]];
    const a = (d * d + rP * rP - rQ * rQ) / (2 * d);
    const h = kind === 'flat' ? 0 : Math.sqrt(Math.max(0, rP * rP - a * a)) * (side < 0 ? -1 : 1);
    return { kind, p: [clean(P[0] + a * u[0] + h * n[0]), clean(P[1] + a * u[1] + h * n[1])] };
  };
  CH5.gap = (P, Q, rP, rQ) => {
    const d = dist(P, Q);
    if (d - rP - rQ > 0) return clean(d - rP - rQ);
    if (Math.abs(rP - rQ) - d > 0) return clean(Math.abs(rP - rQ) - d);
    return 0;
  };
  CH5.opposite = (names, x) => {
    const s = String(names), v = String(x);
    if (s.length !== 3) throw new Error(`CH5.opposite: "${s}" is not a three-letter triangle name`);
    if (v.length === 1) {
      if (!s.includes(v)) throw new Error(`CH5.opposite: no vertex "${v}" in ${s}`);
      return s.split('').filter((c) => c !== v).join('');
    }
    if (v.length === 2 && v[0] !== v[1] && s.includes(v[0]) && s.includes(v[1])) return s.split('').find((c) => c !== v[0] && c !== v[1]);
    throw new Error(`CH5.opposite: no side "${v}" in ${s}`);
  };
  CH5.len = (v, o = {}) => {
    const dp = o.dp ?? 1, unitName = o.unit || '';
    let s = (Math.round(v * 10 ** dp) / 10 ** dp).toFixed(dp);
    if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
    s = s.replace(/\.0+$/, '');
    return unitName ? `${s}\\text{ ${unitName}}` : s;
  };

  // ------------------------------------------------------------ browser parts
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) sizeCache.set(key, W.measure(content, { tex: true, size }));
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2; // how far a box reaches along a direction
  const ui = (scene) => scene.uiScale || 1;
  const px = (scene, v) => v * ui(scene) / scene.cam.s;                         // CSS px (x uiScale) in world units
  const tex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const r2 = (v) => Math.round(v * 100) / 100;
  // an Anim knows its scene, so finish() works even on an Anim that was never played
  const own = (scene, a) => { a.scene = scene; return a; };
  // a fade of every mob, made whether or not the mob is on stage yet: FadeOut removes only what is on stage when it runs
  const fadeAll = (scene, ms, runTime = 0.5) => own(scene, E.AnimGroup([...new Set(ms.filter(Boolean))].map((m) => (m.hide && m.parts ? m.hide() : E.FadeOut(m, { runTime })))));
  const boxOf = (pts, pad) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  const arcPts = (c, r, a, sweep, step = 3) => {
    const n = Math.max(4, Math.ceil(Math.abs(sweep) / step)), pts = [];
    for (let i = 0; i <= n; i++) pts.push(polar(c, r, a + sweep * i / n));
    return pts;
  };
  const sweepOf = (a, b, dir) => {
    const d = norm(b - a);
    if (dir === 'ccw') return d;
    if (dir === 'cw') return d === 0 ? 0 : d - 360;
    return d > 180 ? d - 360 : d;
  };

  let classes = null;
  const cls = () => classes || (classes = {
    // several separate strokes in one path; a draw-on reveals them in order
    Strokes: class extends E.PathMob {
      constructor(o) { super([[0, 0], [0, 0]], o); this.segs = []; }
      center() { let x = 0, y = 0, n = 0; for (const s of this.segs) for (const p of s) { const q = this.toScreen(p); x += q[0]; y += q[1]; n++; } return n ? [x / n, y / n] : [0, 0]; }
      draw() {
        const el = this.el, n = this.segs.length, [t0, t1] = this.partial;
        let d = '';
        for (let i = 0; i < n; i++) {
          const a = i / n, b = (i + 1) / n, lo = Math.max(a, t0), hi = Math.min(b, t1);
          if (hi <= lo) continue;
          const p = this.toScreen(this.segs[i][0]), q = this.toScreen(this.segs[i][1]);
          const u = (lo - a) / (b - a), v = (hi - a) / (b - a);
          d += `M${r2(p[0] + (q[0] - p[0]) * u)} ${r2(p[1] + (q[1] - p[1]) * u)}L${r2(p[0] + (q[0] - p[0]) * v)} ${r2(p[1] + (q[1] - p[1]) * v)}`;
        }
        el.setAttribute('d', d || 'M0 0');
        this.applyStyle(el);
        if (!d) el.setAttribute('opacity', 0);
      }
    },
  });

  // does segment ab cross the box [x0, y0, x1, y1]? (Liang-Barsky clip)
  const segHitsBox = (a, b, x0, y0, x1, y1) => {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    let t0 = 0, t1 = 1;
    for (const [pp, qq] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) {
      if (Math.abs(pp) < 1e-15) { if (qq < 0) return false; continue; }
      const r = qq / pp;
      if (pp < 0) { if (r > t1) return false; if (r > t0) t0 = r; } else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
    return true;
  };
  const lineHitsBox = (pts, box) => { for (let i = 1; i < pts.length; i++) if (segHitsBox(pts[i - 1], pts[i], ...box)) return true; return false; };

  // A name (or any KaTeX) that sits `gap` px from a point, on a heading (degrees, or a function returning one).
  // With clear: () => [polyline, ...] (world points), it moves further out along the heading, 2 px at a time, until its box
  // (plus 4 px) crosses none of them.
  function nameMob(scene, p, content, o = {}) {
    const size = o.size ?? 19, gap = o.gap ?? 16;
    const lab = new E.Label(content, { at: () => pt(p), size, color: o.color || WHITE, z: o.z ?? 12 });
    lab.addUpdater(() => {
      const h = (typeof o.deg === 'function' ? o.deg() : o.deg ?? 90) * RAD, ux = Math.cos(h), uy = Math.sin(h);
      const m = measureTex(lab.content, size * ui(scene));
      let off = gap * ui(scene) + half(m, ux, uy);
      if (o.clear) {
        const lines = o.clear(), at = pt(p), k = 1 / scene.cam.s, hw = m.w / 2 * k + px(scene, 4), hh = m.h / 2 * k + px(scene, 4);
        const boxAt = (d) => { const c = [at[0] + ux * d * k, at[1] + uy * d * k]; return [c[0] - hw, c[1] - hh, c[0] + hw, c[1] + hh]; };
        for (let i = 0; i < 60 && lines.some((l) => lineHitsBox(l, boxAt(off))); i++) off += 2 * ui(scene);
      }
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  }

  // ------------------------------------------------------------ CH5.ticks
  function ticks(scene, p, q, n = 1, o = {}) {
    const st = Object.assign({ at: 0.5, len: 12, gap: 5, color: WHITE, width: 2, z: 14 }, o, { n });
    const mob = new (cls().Strokes)({ stroke: st.color, width: st.width, z: st.z, cap: 'butt' });
    const geo = () => {
      const P = pt(p), Q = pt(q), u = unit(P, Q), nn = [-u[1], u[0]];
      const c = [P[0] + (Q[0] - P[0]) * st.at, P[1] + (Q[1] - P[1]) * st.at];
      const k = px(scene, 1), hl = st.len / 2 * k, segs = [];
      for (let i = 0; i < st.n; i++) {
        const s = (i - (st.n - 1) / 2) * st.gap * k, m = [c[0] + u[0] * s, c[1] + u[1] * s];
        segs.push([[m[0] - nn[0] * hl, m[1] - nn[1] * hl], [m[0] + nn[0] * hl, m[1] + nn[1] * hl]]);
      }
      return segs;
    };
    mob.addUpdater(() => { mob.segs = geo(); });
    const T = { mob, mobs: [mob] };
    T.show = (so = {}) => own(scene, E.Create(mob, { runTime: so.runTime ?? 0.4 }));
    T.hide = () => fadeAll(scene, [mob], 0.4);
    T.set = (so = {}) => {
      if (so.n !== undefined) st.n = so.n;
      if (so.color !== undefined) { st.color = so.color; mob.style.stroke = so.color; }
      scene.requestRender();
      return T;
    };
    T.region = (pad = 0.2) => { const s = geo().flat(); return boxOf(s.length ? s : [pt(p), pt(q)], pad); };
    return T;
  }
  CH5.ticks = ticks;

  // ------------------------------------------------------------ CH5.seg
  // what seg.set restyles; the label updater reads them every frame, so the label follows
  const SET_KEYS = ['color', 'width', 'dash', 'label', 'labelColor', 'dp', 'unit', 'side', 'away', 'labelGap', 'labelAt', 'size'];
  function seg(scene, p, q, o = {}) {
    const st = Object.assign({ id: undefined, color: WHITE, width: 2, dash: null, z: 10, ticks: 0, label: '', labelColor: null, dp: 1, unit: '', side: 1, away: null, labelGap: 12, labelAt: 0.5, size: 17 }, o);
    const P = () => pt(p), Q = () => pt(q);
    const line = new E.PathMob([P(), Q()], { stroke: st.color, width: st.width, z: st.z, cap: 'round' });
    if (st.dash) line.style.dash = st.dash;
    line.addUpdater(() => { line.pts = [P(), Q()]; });
    const S = { id: st.id, line };
    S.len = () => dist(P(), Q());
    S.ends = () => [P(), Q()];
    S.mid = () => { const a = P(), b = Q(); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; };
    // where the label sits along p->q: labelAt, or with clear: () => [polyline, ...], the first fraction from labelAt toward
    // slideTo (in steps of 0.02) where the label's box (plus 4 px) crosses none of those lines
    let at = st.labelAt;
    const along = (t) => { const a = P(), b = Q(); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
    const anchor = () => along(at);
    const content = () => {
      const L = st.label;
      if (L === 'length') return CH5.len(S.len(), { dp: st.dp, unit: st.unit });
      if (typeof L === 'function') return L(S.len());
      return L || '';
    };
    const label = new E.Label(content(), { at: anchor, size: st.size, color: st.labelColor || st.color, z: st.z + 2 });
    label.addUpdater(() => {
      const c = content();
      if (c !== label.content) label.setContent(c);
      const a = P(), b = Q(), u = unit(a, b), nn = [-u[1], u[0]];
      let s = st.side;
      if (s === 'auto') {
        const w = st.away ? pt(st.away) : null, m = anchor();
        s = w && (w[0] - m[0]) * nn[0] + (w[1] - m[1]) * nn[1] > 0 ? -1 : 1;
      }
      const ux = nn[0] * s, uy = nn[1] * s;
      const ext = c ? measureTex(c, st.size * ui(scene)) : { w: 0, h: 0 }, off = st.labelGap * ui(scene) + half(ext, ux, uy);
      at = st.labelAt;
      if (st.clear && c) {
        const lines = st.clear(), k = 1 / scene.cam.s, hw = ext.w / 2 * k + px(scene, 4), hh = ext.h / 2 * k + px(scene, 4);
        const to = st.slideTo ?? st.labelAt, step = to > at ? 0.02 : -0.02;
        const hits = (t) => { const m = along(t), cx = m[0] + ux * off * k, cy = m[1] + uy * off * k; return lines.some((l) => lineHitsBox(l, [cx - hw, cy - hh, cx + hw, cy + hh])); };
        while (hits(at) && Math.abs(to - at) > 1e-9) at = Math.abs(to - at) < 0.02 ? to : at + step;
      }
      label.dx = ux * off; label.dy = -uy * off;
      label.color = st.labelColor || st.color;
    });
    S.label = label;
    S.ticks = st.ticks ? ticks(scene, P, Q, st.ticks) : null;
    Object.defineProperty(S, 'mobs', { get: () => [line, label, ...(S.ticks ? S.ticks.mobs : []), ...(S.point ? S.point.mobs : [])] });
    S.show = (so = {}) => {
      const rt = so.runTime ?? 0.8;
      const first = [E.Create(line, { runTime: rt }), S.ticks && S.ticks.show()];
      const then = [content() && E.Write(label, { runTime: 0.6 }), S.point && S.point.show()].filter(Boolean);
      return own(scene, E.Succession([E.AnimGroup(first), ...(then.length ? [E.AnimGroup(then)] : [])]));
    };
    S.hide = () => fadeAll(scene, S.mobs);
    S.flash = () => own(scene, E.AnimGroup([E.ShowPassingFlash(line, { color: st.color, runTime: 1 }), E.Indicate(label, { scale: 1.2, runTime: 1 })]));
    S.set = (so = {}) => {
      for (const k of SET_KEYS) if (so[k] !== undefined) st[k] = so[k];
      line.style.stroke = st.color; line.style.width = st.width; line.style.dash = st.dash || null;
      label.size = st.size;
      if (so.label !== undefined && st.label && !label.scene && line.scene && line.partial[1] >= 1) scene.add(label);
      scene.requestRender();
      return S;
    };
    S.region = (pad = 0.3) => boxOf([P(), Q()], pad);
    return S;
  }
  CH5.seg = seg;

  // ------------------------------------------------------------ CH5.tri
  function tri(scene, verts, o = {}) {
    if (!Array.isArray(verts) || verts.length !== 3) throw new Error('CH5.tri: three vertices');
    const st = Object.assign({ color: WHITE, width: 2, size: 19, nameGap: 16, sides: {}, z: 10 }, o);
    const T = {};
    const pts = new Map();          // id -> { id, given, name, dot, nameMob, dotMob, vertex }
    const ids = verts.map((v) => v.id);
    const segs = new Map();         // 'a|b' (sorted) -> CH5.seg
    const extras = [];              // extensions and marks, for mobs and hide
    const marks = [];
    const get = (id) => { const R = pts.get(id); if (!R) throw new Error(`CH5.tri: no point "${id}"`); return R; };
    T.pt = (id) => get(id).given;
    T.p = (id) => pt(get(id).given);
    const fn = (id) => () => T.p(id);
    T.centroid = () => { const a = T.p(ids[0]), b = T.p(ids[1]), c = T.p(ids[2]); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; };
    const away = (id) => () => headingFrom(T.centroid(), T.p(id));
    const key = (a, b) => [a, b].sort().join('|');
    // split a side key such as 'AB' (or 'BA') into two known point ids
    const splitKey = (k) => {
      for (let i = 1; i < k.length; i++) { const a = k.slice(0, i), b = k.slice(i); if (pts.has(a) && pts.has(b)) return [a, b]; }
      throw new Error(`CH5.tri: no side "${k}"`);
    };
    const addPoint = (id, p, po = {}) => {
      if (pts.has(id)) throw new Error(`CH5.tri: point "${id}" exists`);
      const R = { id, given: p, name: po.name ?? id, dot: !!po.dot, vertex: !!po.vertex };
      const color = po.color || st.color;
      if (R.dot) {
        R.dotMob = new E.Dot(pt(p).slice(), { r: 4, style: { fill: color, stroke: 'none', width: 0 }, z: st.z + 1 });
        R.dotMob.addUpdater((m) => { m.p = pt(p); });
      }
      if (R.name) R.nameMob = nameMob(scene, p, tex(R.name), { size: st.size, gap: st.nameGap, color: po.nameColor || st.color, z: st.z + 2, deg: po.nameDeg !== undefined ? po.nameDeg : away(id) });
      R.mobs = [R.dotMob, R.nameMob].filter(Boolean);
      pts.set(id, R);
      return R;
    };
    for (const v of verts) addPoint(v.id, v.p, { name: v.name ?? v.id, dot: !!v.dot, vertex: true });
    const sideOpts = {};
    for (const k in st.sides) { const [a, b] = splitKey(k); sideOpts[key(a, b)] = st.sides[k]; }
    const mkSeg = (a, b, so = {}) => {
      const S = seg(scene, fn(a), fn(b), Object.assign({ color: st.color, width: st.width, z: st.z, side: 'auto', away: T.centroid, size: 17, id: a + b }, so));
      segs.set(key(a, b), S);
      return S;
    };
    const sides = [[ids[0], ids[1]], [ids[1], ids[2]], [ids[2], ids[0]]].map(([a, b]) => mkSeg(a, b, sideOpts[key(a, b)] || {}));

    T.seg = (a, b, so) => {
      const S = segs.get(key(a, b));
      if (S && so) {
        const bad = Object.keys(so).filter((k) => !SET_KEYS.includes(k));
        if (bad.length) throw new Error(`CH5.tri: seg(${a}, ${b}) exists; set() cannot change ${bad.join(', ')}`);
        return S.set(so);
      }
      if (S) return S;
      get(a); get(b);
      return mkSeg(a, b, so || {});
    };
    T.length = (a, b) => dist(T.p(a), T.p(b));
    T.angleAt = (v, a, b) => { const V = T.p(v), d = Math.abs(norm(headingFrom(V, T.p(a)) - headingFrom(V, T.p(b)))); return d > 180 ? 360 - d : d; };
    T.angle = (v) => { if (!ids.includes(v)) throw new Error(`CH5.tri: no vertex "${v}"`); const [a, b] = ids.filter((x) => x !== v); return T.angleAt(v, a, b); };
    T.opposite = (x) => CH5.opposite(ids.join(''), x);
    T.point = (id, p, po = {}) => {
      const R = addPoint(id, p, { name: po.name ?? id, nameDeg: po.nameDeg, dot: po.dot ?? true, color: po.color, nameColor: po.color });
      return {
        id, mobs: R.mobs, p: () => pt(p),
        show: () => own(scene, E.Succession([R.dotMob && E.Create(R.dotMob, { runTime: 0.4 }), R.nameMob && E.Write(R.nameMob, { runTime: 0.5 })].filter(Boolean))),
        hide: () => fadeAll(scene, R.mobs),
      };
    };
    T.extend = (at, from, len, eo = {}) => {
      const end = () => { const A = T.p(at), u = unit(T.p(from), A); return [A[0] + u[0] * len, A[1] + u[1] * len]; };
      const id = eo.id || eo.name || null;
      let point = null;
      if (id) point = T.point(id, end, { name: eo.name ?? id, nameDeg: eo.nameDeg, color: eo.color });
      const S = seg(scene, fn(at), end, { color: eo.color || st.color, width: st.width, dash: eo.dash === undefined ? '6 5' : eo.dash, z: st.z - 1, id: eo.id || (id ? at + id : `${at}+`) });
      if (point) { S.point = point; segs.set(key(at, id), S); }
      extras.push(S);
      return S;
    };
    // the mark's Anims know their scene, like every CH5 Anim, so finish() works on one that was never played
    const keepMark = (m) => {
      for (const k of ['show', 'hide', 'flash']) { const f = m[k]; m[k] = (...a) => own(scene, f(...a)); }
      marks.push(m);
      return m;
    };
    T.markAt = (v, a, b, mo = {}) => keepMark(AN.arc(scene, fn(v), fn(a), fn(b), Object.assign({ dir: 'short' }, mo)));
    T.mark = (v, mo = {}) => { const [a, b] = ids.filter((x) => x !== v); if (a === undefined || !ids.includes(v)) throw new Error(`CH5.tri: no vertex "${v}"`); return T.markAt(v, a, b, mo); };

    Object.defineProperty(T, 'mobs', { get: () => [...new Set([...segs.values()].flatMap((S) => S.mobs).concat(extras.flatMap((S) => S.mobs), [...pts.values()].flatMap((R) => R.mobs), marks))] });
    T.show = (so = {}) => {
      const rt = so.runTime ?? 0.8;
      const draw = sides.map((S) => E.AnimGroup([E.Create(S.line, { runTime: rt }), S.ticks && S.ticks.show()]));
      const names = [
        ...ids.map((id) => get(id)).flatMap((R) => [R.dotMob && E.FadeIn(R.dotMob, { runTime: 0.4 }), R.nameMob && E.Write(R.nameMob, { runTime: 0.6 })]),
        ...sides.map((S) => S.label.content && E.Write(S.label, { runTime: 0.6 })),
      ].filter(Boolean);
      return own(scene, E.Succession([E.LaggedStart(draw, { lagRatio: so.lag ?? 0.25 }), ...(names.length ? [E.AnimGroup(names)] : [])]));
    };
    T.hide = () => fadeAll(scene, T.mobs);
    T.region = (pad = 0.6) => boxOf([...[...pts.keys()].map((id) => T.p(id)), ...extras.flatMap((S) => S.ends())], pad);
    T._vertex = (id) => get(id);   // the dot and name mobs of a point (used by CH5.build)
    return T;
  }
  CH5.tri = tri;

  // ------------------------------------------------------------ CH5.compass
  function compass(scene, center, r, o = {}) {
    const st = Object.assign({ from: 0, to: 0, dir: 'short', trail: true, arm: true, armColor: WHITE, armWidth: 2, keepArm: true, mark: true, z: 9 }, o);
    const C = () => pt(center), R = () => pt(r);
    const hOf = (x) => (typeof x === 'number' ? x : headingFrom(C(), pt(x)));
    const geo = () => { const h0 = hOf(st.from), h1 = hOf(st.to); return { h0, sweep: sweepOf(h0, h1, st.dir) }; };
    let t = 0;
    const K = {};
    K.at = (tt) => { const g = geo(); return polar(C(), R(), g.h0 + g.sweep * tt); };
    K.tip = () => K.at(t);
    const arm = new E.PathMob([C(), K.at(0)], { stroke: st.armColor, width: st.armWidth, z: st.z + 1, cap: 'round' });
    arm.addUpdater(() => { arm.pts = [C(), K.tip()]; });
    const trail = new E.PathMob([C(), C()], { stroke: GREY, width: 1.5, dash: '6 5', z: st.z, cap: 'butt' });
    trail.addUpdater(() => { const g = geo(); trail.pts = arcPts(C(), R(), g.h0, g.sweep * t, 2); });
    const tick = new (cls().Strokes)({ stroke: GREY, width: 1.5, z: st.z, cap: 'butt' });
    tick.addUpdater(() => {
      const g = geo(), h = g.h0 + g.sweep, k = px(scene, 7);
      tick.segs = [[polar(C(), R() - k, h), polar(C(), R() + k, h)]];
    });
    const statics = [];
    K.armMob = arm; K.trailMob = trail; K.markMob = tick;
    Object.defineProperty(K, 'mobs', { get: () => [...(st.arm ? [arm] : []), ...(st.trail ? [trail] : []), ...(st.mark ? [tick] : []), ...statics] });
    K.swing = (so = {}) => {
      const rt = so.runTime ?? 1.4;
      const steps = [];
      steps.push(new E.Anim({ runTime: 0 }, { begin: () => { t = 0; } }));
      if (st.arm) steps.push(E.Create(arm, { runTime: 0.3 * rt }));
      steps.push(new E.Anim({ runTime: 0.55 * rt }, {
        begin: () => { t = 0; if (st.trail && !trail.scene) scene.add(trail); },
        update: (a) => { t = a; },
        finish: () => { t = 1; },
      }));
      if (st.mark) steps.push(E.Create(tick, { runTime: 0.15 * rt }));
      if (st.arm && !st.keepArm) steps.push(E.FadeOut(arm, { runTime: 0.3 }));
      return own(scene, E.Succession(steps));
    };
    K.trailArc = (so = {}) => {
      const sw = so.sweep ?? 30;
      const m = new E.PathMob([C(), C()], { stroke: GREY, width: 1.5, z: st.z, cap: 'round' });
      m.addUpdater(() => { const g = geo(); m.pts = arcPts(C(), R(), g.h0 + g.sweep - sw, 2 * sw, 2); });
      m.show = (ao = {}) => own(scene, E.Create(m, { runTime: ao.runTime ?? 0.6 }));
      m.hide = () => fadeAll(scene, [m]);
      statics.push(m);
      return m;
    };
    K.hide = () => fadeAll(scene, K.mobs);
    K.region = (pad = 0.4) => { const c = C(), rr = R(); return [c[0] - rr - pad, c[1] - rr - pad, c[0] + rr + pad, c[1] + rr + pad]; };
    return K;
  }
  CH5.compass = compass;

  // ------------------------------------------------------------ CH5.build
  function build(scene, P, Q, rP, rQ, o = {}) {
    const names = Object.assign({ P: 'P', Q: 'Q', X: 'X' }, o.names || {});
    const st = Object.assign({ side: 1, unit: 'cm', labels: true, color: WHITE, arcColor: GREY, size: 19, z: 10 }, o);
    const colors = [0, 1, 2].map((i) => (st.colors && st.colors[i]) || st.color);
    const Pp = pt(P).slice(), Qp = pt(Q).slice(), d = dist(Pp, Qp);
    const kind = CH5.kind(d, rP, rQ), apex = CH5.apex(Pp, Qp, rP, rQ, st.side).p, gap = kind === 'none' ? CH5.gap(Pp, Qp, rP, rQ) : 0;
    const sweep = st.sweep ?? (kind === 'triangle' ? 30 : 60);
    const u = unit(Pp, Qp), nrm = [-u[1] * (st.side < 0 ? -1 : 1), u[0] * (st.side < 0 ? -1 : 1)]; // toward the apex side
    const along = (a, s) => [a[0] + u[0] * s, a[1] + u[1] * s];
    // where each arc aims: the apex, the meeting point, or the end of the gap it bounds
    let aimP, aimQ, braceEnds = null;
    if (kind !== 'none') { aimP = apex; aimQ = apex; }
    else if (d - rP - rQ > 0) { braceEnds = [along(Pp, rP), along(Qp, -rQ)]; aimP = braceEnds[0]; aimQ = braceEnds[1]; }
    else if (rP > rQ) { braceEnds = [along(Qp, rQ), along(Pp, rP)]; aimP = braceEnds[1]; aimQ = braceEnds[0]; }
    else { braceEnds = [along(Pp, -rP), along(Qp, -rQ)]; aimP = braceEnds[0]; aimQ = braceEnds[1]; }
    const lab = st.labels ? 'length' : '';
    // the base label sits in the middle of the longest stretch of base that no arc crosses (each arc crosses where it aims)
    const baseAt = st.baseAt ?? (() => {
      const cuts = [0, d, ...[aimP, aimQ].map((a) => (a[0] - Pp[0]) * u[0] + (a[1] - Pp[1]) * u[1]).filter((s) => s > 1e-9 && s < d - 1e-9)].sort((x, y) => x - y);
      let best = [0, 0];
      for (let i = 1; i < cuts.length; i++) if (cuts[i] - cuts[i - 1] > best[1] - best[0] + 1e-9) best = [cuts[i - 1], cuts[i]];
      return d > 1e-12 ? (best[0] + best[1]) / 2 / d : 0.5;
    })();
    const B = { kind, apex, gap, tri: null };
    const made = [];

    const mkArc = (c, r, aim) => {
      const h = headingFrom(c, aim);
      const m = new E.PathMob(arcPts(c, r, h - sweep, 2 * sweep, 2), { stroke: st.arcColor, width: 1.5, z: st.z - 1, cap: 'round' });
      return m;
    };
    const arcP = mkArc(Pp, rP, aimP), arcQ = mkArc(Qp, rQ, aimQ);
    let base, nameP, nameQ, finishParts;
    if (kind === 'triangle') {
      const T = tri(scene, [{ id: names.P, p: Pp }, { id: names.Q, p: Qp }, { id: names.X, p: apex, dot: true }], {
        color: st.color, size: st.size, z: st.z,
        sides: { [names.P + names.Q]: { label: lab, unit: st.unit, color: colors[0], labelAt: st.baseAt ?? 0.5 }, [names.P + names.X]: { label: lab, unit: st.unit, color: colors[1] }, [names.Q + names.X]: { label: lab, unit: st.unit, color: colors[2] } },
      });
      B.tri = T;
      base = T.seg(names.P, names.Q);
      nameP = T._vertex(names.P).nameMob; nameQ = T._vertex(names.Q).nameMob;
      const X = T._vertex(names.X), sPX = T.seg(names.P, names.X), sQX = T.seg(names.Q, names.X);
      finishParts = () => [
        E.AnimGroup([E.Create(X.dotMob, { runTime: 0.4 }), E.Write(X.nameMob, { runTime: 0.5 })]),
        E.AnimGroup([sPX.show(), sQX.show()]),
      ];
    } else {
      base = seg(scene, Pp, Qp, { color: colors[0], label: lab, unit: st.unit, side: -st.side, z: st.z, labelAt: baseAt });
      nameP = nameMob(scene, Pp, tex(names.P), { size: st.size, color: st.color, z: st.z + 2, deg: headingFrom(Qp, Pp) });
      nameQ = nameMob(scene, Qp, tex(names.Q), { size: st.size, color: st.color, z: st.z + 2, deg: headingFrom(Pp, Qp) });
      made.push(...base.mobs, nameP, nameQ);
      if (kind === 'flat') {
        const dot = new E.Dot(apex, { r: 4, style: { fill: st.color, stroke: 'none', width: 0 }, z: st.z + 1 });
        // below the base, turned 45 degrees toward the longer bar, where neither arc passes (both leave the base straight across)
        const toward = rQ >= rP ? 1 : -1;
        const xDeg = st.xDeg ?? headingFrom([0, 0], [-nrm[0] + toward * u[0], -nrm[1] + toward * u[1]]);
        const nameX = nameMob(scene, apex, tex(names.X), { size: st.size, color: st.color, z: st.z + 2, gap: 10, deg: xDeg, clear: () => [arcP.pts, arcQ.pts, [Pp, Qp]] });
        // two bars end to end, 4 px above the base, from P to the meeting point and on to Q
        const lift = () => { const k = px(scene, 4); return [nrm[0] * k, nrm[1] * k]; };
        const up = (p) => () => { const l = lift(); return [p[0] + l[0], p[1] + l[1]]; };
        // each bar's label slides toward the bar's outer end (inside its own circle) until it clears both arcs
        const bar = (a, b, color, slideTo) => {
          const S = seg(scene, up(a), up(b), { color, width: 4, label: lab, unit: st.unit, side: st.side, z: st.z + 1, clear: () => [arcP.pts, arcQ.pts], slideTo });
          S.line.style.cap = 'butt';
          return S;
        };
        const b1 = bar(Pp, apex, colors[1], 0.2), b2 = bar(apex, Qp, colors[2], 0.8);
        B.bars = [b1, b2];
        made.push(dot, nameX, ...b1.mobs, ...b2.mobs);
        finishParts = () => [
          E.AnimGroup([E.FadeIn(dot, { runTime: 0.3 }), E.Write(nameX, { runTime: 0.5 })]),
          E.Indicate(dot, { scale: 2, runTime: 0.6 }),
          E.Succession([b1.show({ runTime: 0.6 }), b2.show({ runTime: 0.6 })]),
        ];
      } else {
        // a grey brace over the stretch of base between the two arcs
        const [a, b] = braceEnds;
        const v = unit(a, b), L = dist(a, b);
        const brace = new E.PathMob([a, b], { stroke: st.arcColor, width: 1.5, z: st.z, cap: 'round', join: 'round' });
        const depth = () => px(scene, 8), lift = () => px(scene, 5);
        brace.addUpdater(() => {
          const h = depth(), l0 = lift(), q = Math.min(h, L / 4);
          const at = (s, y) => [a[0] + v[0] * s + nrm[0] * (l0 + y), a[1] + v[1] * s + nrm[1] * (l0 + y)];
          const quad = (p0, p1, p2) => { const out = []; for (let i = 0; i <= 6; i++) { const tt = i / 6, w = 1 - tt; out.push([w * w * p0[0] + 2 * w * tt * p1[0] + tt * tt * p2[0], w * w * p0[1] + 2 * w * tt * p1[1] + tt * tt * p2[1]]); } return out; };
          const half1 = L / 2;
          brace.pts = [
            ...quad(at(0, 0), at(0, h / 2), at(q, h / 2)),
            ...quad(at(half1 - q, h / 2), at(half1, h / 2), at(half1, h)),
            ...quad(at(half1, h), at(half1, h / 2), at(half1 + q, h / 2)).slice(1),
            ...quad(at(L - q, h / 2), at(L, h / 2), at(L, 0)),
          ];
        });
        const tipPt = () => { const k = depth() + lift(); return [(a[0] + b[0]) / 2 + nrm[0] * k, (a[1] + b[1]) / 2 + nrm[1] * k]; };
        // above the brace tip, then further up until it clears both arcs, which spread apart above the gap
        const gapLab = nameMob(scene, tipPt, CH5.len(gap, { unit: st.unit }), { size: 17, gap: 8, color: st.color, z: st.z + 2, deg: headingFrom([0, 0], nrm), clear: () => [arcP.pts, arcQ.pts] });
        B.brace = brace; B.gapLabel = gapLab;
        made.push(brace, gapLab);
        finishParts = () => [E.Create(brace, { runTime: 0.6 }), E.Write(gapLab, { runTime: 0.6 })];
      }
    }
    made.push(arcP, arcQ);
    B.base = () => base;
    B.arcs = () => [arcP, arcQ];
    B.finish = () => own(scene, E.Succession(finishParts()));
    B.show = () => own(scene, E.Succession([
      E.AnimGroup([base.show(), E.Write(nameP, { runTime: 0.6 }), E.Write(nameQ, { runTime: 0.6 })]),
      E.Create(arcP, { runTime: 0.8 }),
      E.Create(arcQ, { runTime: 0.8 }),
      B.finish(),
    ]));
    Object.defineProperty(B, 'mobs', { get: () => [...new Set(B.tri ? [...B.tri.mobs, arcP, arcQ] : made)] });
    B.hide = () => fadeAll(scene, B.mobs);
    B.region = (pad = 0.6) => boxOf([Pp, Qp, ...(apex ? [apex] : []), ...arcP.pts, ...arcQ.pts], pad);
    return B;
  }
  CH5.build = build;

  root.CH5 = CH5;
  if (typeof module !== 'undefined' && module.exports) module.exports = CH5;
})(typeof window !== 'undefined' ? window : globalThis);

