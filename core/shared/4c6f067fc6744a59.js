/* ../shared/src/ch13.js */
// Chapter 13 parts: window.CH13. build.mjs loads this file for every lesson and guide, after ch8.js. It reads G, E, W, CH7 and
// (for CH13.construct only) CH6 when a method is called, never at load: ch6.js is not a shared script, so a Chapter 13 lesson lists
// "../shared/src/ch6.js" (and may list "../shared/src/ch13.js" again: the second copy replaces window.CH13 with an identical object)
// first in both "scripts" and "guide.scripts" of its lesson.config.json. The pure helpers also load in Node (module.exports).
//
// FINAL API (the full description is in LESSON_TEMPLATE.md, section 16)
//   World units, y up; headings in degrees counterclockwise from +x; sizes in CSS px x scene.uiScale. Wherever a point is taken it may be
//   [x, y] or a function returning one, followed live through mob updaters. Every Anim carries its scene, so finish() lands the final
//   state even on an Anim that was never played, and under scene.instant everything ends at once. Colors: CH13.COLORS (= CH6.COLORS);
//   green and red are never used here. Figures have mobs, show(opts) -> Anim, hide() -> Anim, region(pad = 0.5), destroy(); explore
//   widgets follow W.base (draft, setDraft(v), on(fn), onChange, lock(), destroy(), mobs).
//
//   Pure: circumcenter, circumradius, circleThrough, incenter, inradius, centroid, orthocenter, foot, footT, bisectorDir, bisectFoot,
//         cevianFeet, ceva, gap, spread, kind, equilateralApex, onCircle, onSegment, inTriangle, inBox
//   CH13.handle(scene, p0, { id, project, bounds, magnet, label, labelDir, aria, onMove, onRelease })
//   CH13.tri(scene, { A, B, C }, { handles, bounds, minAngle, maxAngle, minSide, valid, snap: { right, equilateral }, names, poly })
//   CH13.circle(scene, { c, r } | { through } | { inscribed }, { color, width, dash, z, startDeg, fill })
//   CH13.family(scene, tri, 'perpBisector' | 'angleBisector' | 'median' | 'altitude' | 'cevian', { color, width, box, reach, feet, marks,
//               extend, meet, gap })
//   CH13.construct(scene, { color, arcColor, z }) -> perpBisector, angleBisector, perpFrom, perpAt, copy, circle, equilateral, line, mark, clear
(function (root) {
  const CH13 = {};
  const RAD = Math.PI / 180;
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const num = (x) => (typeof x === 'function' ? x() : x);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const crs = (a, b) => a[0] * b[1] - a[1] * b[0];
  const len = (v) => Math.hypot(v[0], v[1]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const unit = (v) => { const L = len(v); return L < 1e-12 ? [1, 0] : [v[0] / L, v[1] / L]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpPt = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const mid = (a, b) => lerpPt(a, b, 0.5);
  const dirOf = (deg) => [Math.cos(deg * RAD), Math.sin(deg * RAD)];
  const headingOf = (v, p) => Math.atan2(p[1] - v[1], p[0] - v[0]) / RAD;
  const norm = (d) => { let x = ((d % 360) + 360) % 360; if (x > 360 - 1e-9) x = 0; return x; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const angleAt = (v, p, q) => {
    const a = sub(p, v), b = sub(q, v), L = len(a) * len(b);
    if (L < 1e-18) return 0;
    return Math.acos(clamp(dot(a, b) / L, -1, 1)) / RAD;
  };
  const P3 = (A, B, C) => [pt(A), pt(B), pt(C)];
  // twice the signed area of ABC (positive counterclockwise)
  const area2 = (A, B, C) => crs(sub(B, A), sub(C, A));
  // where line pq meets line rs, or null when they are parallel (or a line has no direction)
  const meet = (p, q, r, s) => {
    const d1 = sub(q, p), d2 = sub(s, r), c = crs(d1, d2), L = len(d1) * len(d2);
    if (L < 1e-18 || Math.abs(c) < 1e-9 * L) return null;
    const t = crs(sub(r, p), d2) / c;
    return [p[0] + t * d1[0], p[1] + t * d1[1]];
  };

  // ------------------------------------------------------------ pure helpers
  CH13.circumcenter = (A, B, C) => {
    [A, B, C] = P3(A, B, C);
    const b = sub(B, A), c = sub(C, A), k = crs(b, c);
    if (Math.abs(k) < 1e-9) return null;
    const bb = dot(b, b), cc = dot(c, c), d = 2 * k;
    return [A[0] + (c[1] * bb - b[1] * cc) / d, A[1] + (b[0] * cc - c[0] * bb) / d];
  };
  CH13.circumradius = (A, B, C) => { const O = CH13.circumcenter(A, B, C); return O ? dist(O, pt(A)) : null; };
  CH13.circleThrough = (A, B, C) => { const O = CH13.circumcenter(A, B, C); return O ? { c: O, r: dist(O, pt(A)) } : null; };
  CH13.incenter = (A, B, C) => {
    [A, B, C] = P3(A, B, C);
    const a = dist(B, C), b = dist(C, A), c = dist(A, B), s = a + b + c;
    if (s < 1e-12) return A.slice();
    return [(a * A[0] + b * B[0] + c * C[0]) / s, (a * A[1] + b * B[1] + c * C[1]) / s];
  };
  CH13.inradius = (A, B, C) => {
    [A, B, C] = P3(A, B, C);
    const s = (dist(B, C) + dist(C, A) + dist(A, B)) / 2;
    return s < 1e-12 ? 0 : Math.abs(area2(A, B, C)) / 2 / s;
  };
  CH13.centroid = (A, B, C) => { [A, B, C] = P3(A, B, C); return [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3]; };
  CH13.orthocenter = (A, B, C) => {
    [A, B, C] = P3(A, B, C);
    const O = CH13.circumcenter(A, B, C);
    return O ? [A[0] + B[0] + C[0] - 2 * O[0], A[1] + B[1] + C[1] - 2 * O[1]] : null;
  };
  CH13.footT = (P, A, B) => { [P, A, B] = P3(P, A, B); const ab = sub(B, A), L = dot(ab, ab); return L < 1e-18 ? 0 : dot(sub(P, A), ab) / L; };
  CH13.foot = (P, A, B) => { const t = CH13.footT(P, A, B); return lerpPt(pt(A), pt(B), t); };
  CH13.bisectorDir = (V, A, B) => {
    [V, A, B] = P3(V, A, B);
    const u = unit(sub(A, V)), v = unit(sub(B, V)), s = add(u, v);
    return len(s) < 1e-9 ? [-u[1], u[0]] : unit(s);
  };
  // the bisector of angle AVB cuts AB in the ratio VA : VB
  CH13.bisectFoot = (V, A, B) => {
    [V, A, B] = P3(V, A, B);
    const a = dist(V, A), b = dist(V, B);
    return a + b < 1e-12 ? A.slice() : lerpPt(A, B, a / (a + b));
  };
  CH13.cevianFeet = (A, B, C, P) => {
    [A, B, C] = P3(A, B, C); P = pt(P);
    return { X: meet(C, P, A, B), Y: meet(A, P, B, C), Z: meet(B, P, C, A) };
  };
  CH13.ceva = (A, B, C, X, Y, Z) => {
    [A, B, C] = P3(A, B, C); [X, Y, Z] = P3(X, Y, Z);
    const r1 = dist(A, X) / dist(X, B), r2 = dist(B, Y) / dist(Y, C), r3 = dist(C, Z) / dist(Z, A);
    return { r1, r2, r3, product: r1 * r2 * r3 };
  };
  const lineOf = (l) => { const L = pt(l); return [pt(L[0]), pt(L[1])]; };
  CH13.gap = (l1, l2, l3) => {
    const [a, b, c] = [lineOf(l1), lineOf(l2), lineOf(l3)];
    const P12 = meet(a[0], a[1], b[0], b[1]), P23 = meet(b[0], b[1], c[0], c[1]), P31 = meet(c[0], c[1], a[0], a[1]);
    return P12 && P23 && P31 ? [P12, P23, P31] : null;
  };
  CH13.spread = (l1, l2, l3) => {
    const g = CH13.gap(l1, l2, l3);
    if (!g) return Infinity;
    return Math.max(dist(g[0], g[1]), dist(g[1], g[2]), dist(g[2], g[0]));
  };
  CH13.angles = (A, B, C) => { [A, B, C] = P3(A, B, C); return [angleAt(A, B, C), angleAt(B, C, A), angleAt(C, A, B)]; };
  CH13.kind = (A, B, C, tol = 0.5) => {
    const m = Math.max(...CH13.angles(A, B, C));
    if (Math.abs(m - 90) <= tol) return 'right';
    return m > 90 ? 'obtuse' : 'acute';
  };
  CH13.equilateralApex = (p, q, side = 1) => {
    p = pt(p); q = pt(q);
    const d = sub(q, p), n = [-d[1], d[0]], k = (side < 0 ? -1 : 1) * Math.sqrt(3) / 2;
    return [(p[0] + q[0]) / 2 + k * n[0], (p[1] + q[1]) / 2 + k * n[1]];
  };
  // projections: f(p) -> a new point
  CH13.onCircle = (c, r, o = {}) => {
    const arc = o.from !== undefined && o.to !== undefined;
    const from = o.from ?? 0, sweep = arc ? (norm(o.to - o.from) || 360) : 360, snap = o.snapDeg || 0;
    const fit = (h) => {
      if (!arc || sweep >= 360) return norm(h);
      const rel = norm(h - from);
      if (rel <= sweep + 1e-9) return norm(from + rel);
      return 360 - rel <= rel - sweep ? norm(from) : norm(from + sweep);   // the nearer end
    };
    const deg = (p) => {
      const C = pt(c), q = pt(p);
      let h = fit(dist(q, C) < 1e-12 ? from : headingOf(C, q));
      if (snap > 0) h = fit(Math.round(h / snap) * snap);
      return clean(h);
    };
    const f = (p) => { const C = pt(c), R = num(r), h = deg(p); return [clean(C[0] + R * Math.cos(h * RAD)), clean(C[1] + R * Math.sin(h * RAD))]; };
    f.deg = deg;
    return f;
  };
  CH13.onSegment = (a, b, o = {}) => {
    const t0 = o.t0 ?? 0, t1 = o.t1 ?? 1, snap = o.snapT || 0;
    const t = (p) => {
      let v = clamp(CH13.footT(p, a, b), t0, t1);
      if (snap > 0) v = clamp(Math.round(v / snap) * snap, t0, t1);
      return clean(v);
    };
    const f = (p) => { const A = pt(a), B = pt(b), v = t(p); return [clean(lerp(A[0], B[0], v)), clean(lerp(A[1], B[1], v))]; };
    f.t = t;
    return f;
  };
  const nearestOnSeg = (p, a, b) => lerpPt(a, b, clamp(CH13.footT(p, a, b), 0, 1));
  CH13.inTriangle = (A, B, C, o = {}) => (p) => {
    let [a, b, c] = P3(A, B, C);
    const q = pt(p).slice(), m = o.margin || 0;
    if (m > 0) {
      const I = CH13.incenter(a, b, c), r = CH13.inradius(a, b, c);
      if (r <= m) return I;
      const k = (r - m) / r;
      [a, b, c] = [a, b, c].map((v) => add(I, mul(sub(v, I), k)));
    }
    const s = Math.sign(area2(a, b, c)) || 1;
    if (s * area2(a, b, q) >= 0 && s * area2(b, c, q) >= 0 && s * area2(c, a, q) >= 0) return q;
    let best = null, bd = Infinity;
    for (const [u, v] of [[a, b], [b, c], [c, a]]) { const f = nearestOnSeg(q, u, v), d = dist(f, q); if (d < bd) { bd = d; best = f; } }
    return best;
  };
  CH13.inBox = (box) => (p) => { const [x0, y0, x1, y1] = pt(box), q = pt(p); return [clamp(q[0], x0, x1), clamp(q[1], y0, y1)]; };
  CH13.meet = meet;

  if (typeof module !== 'undefined' && module.exports) { module.exports = CH13; return; }

  // ------------------------------------------------------------ browser parts
  const WHITE = '#ffffff', MUTED = '#888888', GUESS = '#ffff00', TRUTH = '#58c4dd';
  const LAVENDER = '#c08ce8', GOLD = '#f0ac5f', PINK = '#ee8fc6', PERIWINKLE = '#8c93f5', TEAL = '#5cd0b3';
  // the same values as CH6.COLORS (ch6.js loads after this file, so the object is not shared)
  CH13.COLORS = { WHITE, MUTED, GUESS, TRUTH, LAVENDER, GOLD, PINK, PERIWINKLE, TEAL };
  const uiOf = (scene) => scene.uiScale || 1;
  const pxW = (scene, px) => px * uiOf(scene) / scene.cam.s;
  const own = (scene, a) => { a.scene = scene; return a; };
  const bbox = (ps, pad = 0) => {
    ps = ps.filter((p) => p && Number.isFinite(p[0]) && Number.isFinite(p[1]));
    if (!ps.length) return [-pad, -pad, pad, pad];
    const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  const tex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const f1 = (v) => { const s = (Math.round(v * 10) / 10).toFixed(1); return s === '-0.0' ? '0.0' : s; };
  const sizeCache = new Map();
  const extTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) sizeCache.set(key, content ? W.measure(content, { tex: true, size }) : { w: 0, h: 0 });
    return sizeCache.get(key);
  };
  const half = (e, ux, uy) => Math.abs(ux) * e.w / 2 + Math.abs(uy) * e.h / 2;
  // a KaTeX label pushed off its point along a heading (degrees, or a function returning them), gapPx beyond its own half size
  const pushOff = (lab, degFn, gapPx) => lab.addUpdater((m, sc) => {
    const ui = uiOf(sc), [ux, uy] = dirOf(num(degFn)), e = extTex(m.content, m.size * ui), off = gapPx * ui + half(e, ux, uy);
    m.dx = ux * off; m.dy = -uy * off;
  });
  // the free stage (inside the chrome's insets) in world units, `inPx` px in from each edge
  const stageBox = (scene, inPx = 0) => {
    const ins = scene.baseInsets || {}, k = inPx * uiOf(scene);
    const a = scene.cam.toWorld([(ins.left || 0) + k, (ins.top || 0) + k]);
    const b = scene.cam.toWorld([scene.size.w - (ins.right || 0) - k, scene.size.h - (ins.bottom || 0) - k]);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };
  CH13.stageBox = stageBox;
  const world = (scene, e) => scene.cam.toWorld(W.local(scene, e));
  const arrowKey = (e) => ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] })[e.key] || null;
  const arcPts = (c, r, a, sweep, step = 4) => {
    const n = Math.max(3, Math.ceil(Math.abs(sweep) / step)), out = [];
    for (let i = 0; i <= n; i++) { const h = (a + sweep * i / n) * RAD; out.push([c[0] + r * Math.cos(h), c[1] + r * Math.sin(h)]); }
    return out;
  };
  const shortSweep = (a, b) => { const d = norm(b - a); return d > 180 ? d - 360 : d; };
  const list = (ms) => (typeof ms === 'function' ? ms() : ms).filter(Boolean);
  // fade mobs out and take them off the stage; the list is read when the Anim begins, so a hide made early still works
  const fadeOut = (scene, ms, runTime = 0.5) => {
    let on = [], from = [];
    return own(scene, new E.Anim({ runTime }, {
      begin: () => { on = [...new Set(list(ms))].filter((m) => m.scene); from = on.map((m) => m.style.opacity); },
      update: (a) => { on.forEach((m, i) => { m.style.opacity = from[i] * (1 - a); }); },
      finish: () => { on.forEach((m, i) => { if (m.scene) m.scene.remove(m); m.style.opacity = from[i]; }); },
    }));
  };
  // put mobs on the stage at opacity 0 and bring them to 1
  const fadeIn = (scene, ms, runTime = 0.5) => {
    let on = [];
    return own(scene, new E.Anim({ runTime }, {
      begin: (sc) => { on = [...new Set(list(ms))]; for (const m of on) { m.style.opacity = 0; if (!m.scene) (sc || scene).add(m); } },
      update: (a) => { for (const m of on) m.style.opacity = a; },
      finish: () => { for (const m of on) { m.style.opacity = 1; if (!m.scene) scene.add(m); } },
    }));
  };
  const call = (scene, fn) => own(scene, new E.Anim({ runTime: 0 }, { begin: fn }));
  const group = (scene, anims, opts) => own(scene, E.AnimGroup(anims.filter(Boolean), opts));
  const succession = (scene, anims) => own(scene, E.Succession(anims.filter(Boolean)));
  // a mob whose visibility (0..1) the widget drives, on top of the opacity that fades own
  function gated(mob) {
    mob.vis = 1;
    const d0 = mob.draw.bind(mob);
    mob.draw = (sc) => {
      d0(sc);
      if (mob.vis >= 1 || !mob.el) return;
      if (mob instanceof E.Label) mob.el.style.opacity = mob.style.opacity * mob.vis;
      else mob.el.setAttribute('opacity', mob.style.opacity * mob.vis);
    };
    return mob;
  }
  // a width pulse (there and back) on some paths
  const pulse = (scene, ms, runTime = 0.6) => {
    let on = [], w0 = [];
    return own(scene, new E.Anim({ runTime, rateFunc: E.rate.thereAndBack }, {
      begin: () => { on = list(ms); w0 = on.map((m) => m.style.width); },
      update: (a) => { on.forEach((m, i) => { m.style.width = w0[i] + 2.5 * a; }); },
      finish: () => { on.forEach((m, i) => { m.style.width = w0[i]; }); },
    }));
  };
  const recolorAnim = (scene, ms, c, runTime = 0.5, after) => {
    let on = [], from = [];
    return own(scene, new E.Anim({ runTime }, {
      begin: () => { on = list(ms); from = on.map((m) => (m instanceof E.Label ? m.color : m.style.stroke)); },
      update: (a) => { on.forEach((m, i) => { const k = E.lerpColor(from[i], c, a); if (m instanceof E.Label) m.color = k; else m.style.stroke = k; }); },
      finish: () => { on.forEach((m) => { if (m instanceof E.Label) m.color = c; else m.style.stroke = c; }); if (after) after(); },
    }));
  };
  const destroyer = (getMobs) => () => { for (const m of list(getMobs)) if (m.scene) m.scene.remove(m); };

  // ------------------------------------------------------------ CH13.handle
  CH13.handle = function (scene, p0, o = {}) {
    if (o.id === undefined || o.id === null || o.id === '') throw new Error('CH13.handle: give an id');
    const id = String(o.id);
    const w = W.base();
    w.locked = false;
    w.id = id;
    let cur = pt(p0).slice(), nRel = 0;
    const project = o.project || ((p) => CH13.inBox(o.bounds || stageBox(scene, 14))(p));
    const magnets = o.magnet || [];
    // the nearest magnet target within reach of p, or null
    const magnetOf = (p) => {
      let best = null, bd = Infinity;
      for (const m of magnets) {
        const t = typeof m.onto === 'function' ? m.onto(p) : m.onto;
        if (!t) continue;
        const d = dist(t, p);
        if (d <= (m.within ?? 0) + 1e-12 && d < bd) { bd = d; best = t.slice(); }
      }
      return best;
    };
    const magnetize = (p) => magnetOf(p) || p;
    const ring = new E.Dot(cur, { r: 14, style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z: 41 });
    const knob = new E.Dot(cur, { r: 8, style: { fill: WHITE, stroke: 'none' }, z: 42 });
    const hit = new E.Dot(cur, { r: 26, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 43,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': o.aria || `Drag point ${id}`, 'data-handle': id } });
    for (const m of [ring, knob, hit]) m.addUpdater((mm) => { mm.p = cur; });
    hit.el = hit.createEl();
    for (const k in hit.attrs) hit.el.setAttribute(k, hit.attrs[k]);
    hit.el.style.cursor = 'grab';
    hit.el.style.touchAction = 'none';
    hit.el.addEventListener('focus', () => { let k = true; try { k = hit.el.matches(':focus-visible'); } catch (e) { /* old browser */ } if (k && !w.locked) ring.set({ opacity: 1 }); });
    hit.el.addEventListener('blur', () => ring.set({ opacity: 0 }));
    let label = null;
    if (o.label) {
      label = new E.Label(tex(o.label), { at: () => cur, size: o.labelSize ?? 19, color: WHITE, z: 44 });
      pushOff(label, () => o.labelDir ?? 45, 12);
    }
    const mobs = [ring, knob, hit, label].filter(Boolean);
    const place = (p) => {
      cur = [clean(p[0]), clean(p[1])];
      w.draft = cur.slice();
      hit.el.setAttribute('aria-valuetext', `${f1(cur[0])}, ${f1(cur[1])}`);
      scene.requestRender();
    };
    place(cur);
    const emit = (extra = {}) => {
      const payload = Object.assign({ id, p: cur.slice(), released: false }, extra);
      for (const f of w.listeners) f(payload);
      if (w.onChange) w.onChange(w.draft);
    };
    const moveTo = (q) => {
      if (dist(q, cur) <= 1e-12) return false;
      place(q);
      if (o.onMove) o.onMove(cur.slice());
      emit();
      return true;
    };
    // a release: magnets act (a key step only toward the magnet, so arrows can always leave it), then onRelease, then on()
    const release = (info) => {
      const m = magnetOf(cur);
      if (m && (!info.key || dist(m, cur) < dist(m, info.from) - 1e-12)) place(m);
      nRel++;
      if (o.onRelease) o.onRelease(cur.slice(), info);
      emit({ released: true });
    };
    let grab = [0, 0], downAt = null, travel = 0;
    W.draggable(hit.el, {
      start: (e) => { grab = sub(cur, world(scene, e)); downAt = [e.clientX, e.clientY]; travel = 0; if (!w.locked) hit.el.style.cursor = 'grabbing'; },
      move: (e) => {
        if (w.locked || !downAt) return;
        travel = Math.max(travel, Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]));
        moveTo(magnetize(project(add(world(scene, e), grab))));
      },
      end: () => {
        if (!w.locked) hit.el.style.cursor = 'grab';
        const was = downAt;
        downAt = null;
        if (w.locked || !was || travel < 3) return; // a tap without a drag is not a release
        release({ key: false });
      },
    });
    hit.el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      const d = arrowKey(e);
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      const k = e.shiftKey ? 0.5 : 0.1, from = cur.slice();
      moveTo(project(add(cur, [d[0] * k, d[1] * k])));
      release({ key: true, from });
    });
    w.p = () => cur;
    w.pt = () => cur.slice();
    w.set = (p) => { place(pt(p)); return w; };
    w.setDraft = (p) => { if (p === undefined || p === null) return; place(pt(p)); emit({ restored: true }); };
    w.releases = () => nRel;
    // the state goes into hit.attrs too: the engine re-applies them whenever the hit dot is added to the scene again (show after lock)
    w.lock = () => {
      w.locked = true;
      knob.set({ fill: MUTED }); ring.set({ opacity: 0 }); hit.set({ hit: false });
      hit.attrs.tabindex = -1; hit.attrs['aria-disabled'] = 'true';
      hit.el.setAttribute('tabindex', -1); hit.el.setAttribute('aria-disabled', 'true'); hit.el.style.cursor = '';
    };
    w.unlock = () => {
      w.locked = false;
      knob.set({ fill: WHITE }); hit.set({ hit: 'all' });
      hit.attrs.tabindex = 0; delete hit.attrs['aria-disabled'];
      hit.el.setAttribute('tabindex', 0); hit.el.removeAttribute('aria-disabled'); hit.el.style.cursor = 'grab';
    };
    // the hit area and the ring at once, the dot fades in, the name writes
    w.show = (so = {}) => group(scene, [
      call(scene, (sc) => { for (const m of [hit, ring]) if (!m.scene) (sc || scene).add(m); }),
      fadeIn(scene, [knob], so.runTime ?? 0.4),
      label && own(scene, E.Write(label, { runTime: 0.5 })),
    ]);
    w.hide = () => fadeOut(scene, mobs);
    w.region = (pad = 0.5) => bbox([cur], pad);
    w.mobs = mobs;
    w.label = label;
    w.el = hit.el;
    w.destroy = destroyer(mobs);
    return w;
  };

  // ------------------------------------------------------------ CH13.tri
  CH13.tri = function (scene, pts0, o = {}) {
    const ids = Object.keys(pts0 || {});
    if (ids.length !== 3) throw new Error('CH13.tri: give exactly three corners');
    const st = Object.assign({ minAngle: 15, maxAngle: 165, minSide: 0.8, names: true, poly: {} }, o);
    const snap = st.snap || {};
    const handleIds = o.handles || ids.slice();
    for (const k of handleIds) if (!ids.includes(k)) throw new Error(`CH13.tri: no corner "${k}"`);
    const copyMap = (S) => Object.fromEntries(ids.map((k) => [k, S[k].slice()]));
    let cur = Object.fromEntries(ids.map((k) => [k, pt(pts0[k]).slice()]));
    const start = copyMap(cur);
    const tri = W.base();
    tri.locked = false;
    tri.ids = ids.slice();
    const [a, b, c] = ids;
    const sign0 = Math.sign(area2(cur[a], cur[b], cur[c])) || 1;
    const angOf = (S) => { const m = CH13.angles(S[a], S[b], S[c]); return { [a]: m[0], [b]: m[1], [c]: m[2] }; };
    // is S legal with corner id (a handle) moved? The box (bounds, else the free stage 14 px in, read on each call because the camera
    // changes on a resize) holds the corner being moved only: fixed corners may lie outside it, and a corner left outside by a resize
    // does not freeze the others.
    const valid = (S, id) => {
      const P = ids.map((k) => S[k]);
      if (P.some((p) => !p || !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) return false;
      if (id) {
        const [x0, y0, x1, y1] = st.bounds || stageBox(scene, 14), q = S[id];
        if (q[0] < x0 - 1e-9 || q[0] > x1 + 1e-9 || q[1] < y0 - 1e-9 || q[1] > y1 + 1e-9) return false;
      }
      if (Math.sign(area2(P[0], P[1], P[2])) !== sign0) return false;
      for (let i = 0; i < 3; i++) if (dist(P[i], P[(i + 1) % 3]) < st.minSide - 1e-9) return false;
      const m = CH13.angles(P[0], P[1], P[2]);
      if (m.some((x) => x < st.minAngle - 1e-9 || x > st.maxAngle + 1e-9)) return false;
      if (st.valid && !st.valid(copyMap(S))) return false;
      return true;
    };
    const withPt = (id, p) => Object.assign({}, cur, { [id]: p });
    // as far along the move from the corner's place toward target as the rules allow
    const constrain = (id, target) => {
      target = [clean(target[0]), clean(target[1])];
      if (valid(withPt(id, target), id)) return target;
      const from = cur[id];
      let lo = 0, hi = 1, best = null;
      for (let i = 0; i < 18; i++) {
        const m = (lo + hi) / 2, p = lerpPt(from, target, m);
        if (valid(withPt(id, p), id)) { lo = m; best = p; } else hi = m;
      }
      return best || from.slice();
    };
    const seen = [];
    let nRel = 0;
    const movedSet = new Set();
    const listeners = tri.listeners;
    const refreshDraft = () => { tri.draft = Object.assign(copyMap(cur), { kinds: seen.slice() }); };
    const emit = (id, extra = {}) => {
      refreshDraft();
      const payload = Object.assign({ id, pts: copyMap(cur), released: false }, extra);
      for (const f of listeners) f(payload);
      if (tri.onChange) tri.onChange(tri.draft);
    };
    const latch = () => { for (const k of ids) if (dist(cur[k], start[k]) >= 0.3 - 1e-9) movedSet.add(k); };
    // where a released corner snaps to (null for nowhere): an equilateral apex first, then the nearest right angle
    const snapFor = (id) => {
      const [o1, o2] = ids.filter((k) => k !== id), P = cur[id];
      if (snap.equilateral) {
        const side = area2(cur[o1], cur[o2], P) >= 0 ? 1 : -1, apex = CH13.equilateralApex(cur[o1], cur[o2], side);
        if (dist(apex, P) <= snap.equilateral) return apex;
      }
      if (snap.right) {
        const ang = angOf(cur);
        let best = null, bd = Infinity;
        for (const k of ids) {
          const d = Math.abs(ang[k] - 90);
          if (d > snap.right || d >= bd) continue;
          let q;
          if (k === id) { const M = mid(cur[o1], cur[o2]); q = add(M, mul(unit(sub(P, M)), dist(cur[o1], cur[o2]) / 2)); }
          else {
            const j = ids.find((x) => x !== id && x !== k), u = unit(sub(cur[j], cur[k])), n = [-u[1], u[0]];
            q = add(cur[k], mul(n, dot(sub(P, cur[k]), n)));
          }
          bd = d; best = q;
        }
        return best;
      }
      return null;
    };
    tri.poly = CH7.poly(scene, ids.map((k) => ({ id: k, p: () => cur[k], name: st.names ? k : '' })), Object.assign({}, st.poly));
    const handles = {};
    for (const k of handleIds) {
      handles[k] = CH13.handle(scene, cur[k], {
        id: k, aria: `Drag corner ${k}`,
        project: (p) => constrain(k, p),
        onMove: (p) => { cur = withPt(k, p); latch(); emit(k); },
        onRelease: (p, info) => {
          const s = snapFor(k);
          if (s && valid(withPt(k, s), k) && (!info.key || dist(s, cur[k]) < dist(s, info.from) - 1e-12)) {
            cur = withPt(k, [clean(s[0]), clean(s[1])]); handles[k].set(cur[k]); latch();
          }
          const kd = CH13.kind(cur[a], cur[b], cur[c]);
          if (!seen.includes(kd)) seen.push(kd);
          nRel++;
          emit(k, { released: true });
        },
      });
    }
    tri.handles = handles;
    refreshDraft();
    tri.p = (id) => { if (!ids.includes(id)) throw new Error(`CH13.tri: no corner "${id}"`); return () => cur[id]; };
    tri.pt = (id) => cur[id].slice();
    tri.pts = () => copyMap(cur);
    tri.angles = () => angOf(cur);
    tri.kind = (tol = 0.5) => CH13.kind(cur[a], cur[b], cur[c], tol);
    tri.kinds = () => seen.slice();
    tri.releases = () => nRel;
    tri.moved = () => movedSet.size;
    tri.on = (fn) => { listeners.push(fn); return tri; };
    const setAll = (S) => { cur = copyMap(S); for (const k in handles) handles[k].set(cur[k]); scene.requestRender(); };
    tri.setDraft = (map) => {
      if (map === undefined || map === null) { setAll(start); seen.length = 0; }
      else {
        setAll(Object.fromEntries(ids.map((k) => [k, (map[k] || cur[k]).slice()])));
        seen.length = 0;
        for (const kd of map.kinds || []) if (!seen.includes(kd)) seen.push(kd);
        latch();
      }
      emit(null, { restored: true });
    };
    tri.lock = () => { tri.locked = true; for (const k in handles) handles[k].lock(); };
    tri.unlock = () => { tri.locked = false; for (const k in handles) handles[k].unlock(); };
    tri.morphTo = (map, mo = {}) => {
      let from = null;
      const to = Object.fromEntries(ids.filter((k) => map[k]).map((k) => [k, pt(map[k]).slice()]));
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 2, rateFunc: E.rate.smooth }, {
        begin: () => { from = copyMap(cur); },
        update: (t) => { const S = copyMap(cur); for (const k in to) S[k] = lerpPt(from[k], to[k], t); setAll(S); },
        finish: () => { const S = copyMap(cur); for (const k in to) S[k] = to[k].slice(); setAll(S); refreshDraft(); },
      }));
    };
    const hs = () => Object.values(handles);
    Object.defineProperty(tri, 'mobs', { get: () => [...tri.poly.mobs, ...hs().flatMap((H) => H.mobs)] });
    tri.show = (so = {}) => succession(scene, [tri.poly.show({ lag: so.lag ?? 0.25, runTime: so.runTime }), hs().length && group(scene, hs().map((H) => H.show()))]);
    tri.hide = () => fadeOut(scene, () => tri.mobs);
    tri.region = (pad = 0.5) => tri.poly.region(pad);
    tri.destroy = destroyer(() => tri.mobs);
    return tri;
  };

  // ------------------------------------------------------------ CH13.circle
  CH13.circle = function (scene, o = {}) {
    let src = { c: o.c, r: o.r, through: o.through || null, inscribed: o.inscribed || null };
    const color = o.color || WHITE, width = o.width ?? 2, startDeg = o.startDeg ?? 90, N = 120;
    const geo = () => {
      if (src.through) { const [A, B, C] = src.through; return CH13.circleThrough(A, B, C); }
      if (src.inscribed) {
        const [A, B, C] = P3(...src.inscribed);
        if (Math.abs(area2(A, B, C)) < 1e-9) return null;
        return { c: CH13.incenter(A, B, C), r: CH13.inradius(A, B, C) };
      }
      const c = src.c === undefined ? null : pt(src.c), r = num(src.r);
      return c && Number.isFinite(r) && r > 0 ? { c: c.slice(), r } : null;
    };
    const fill = o.fill && o.fill !== 'none' ? o.fill : 'none';
    const mob = gated(new E.PathMob([[0, 0], [0, 0]], { stroke: color, width, z: o.z ?? 4, cap: 'round', style: { fill, fillOpacity: o.fillOpacity ?? 0.15 } }));
    let last = null, target = 1;
    mob.addUpdater((m, sc) => {
      const g = geo();
      if (g) { last = g; target = 1; } else target = 0;
      if (last) m.pts = arcPts(last.c, last.r, startDeg, 360, 360 / N);
      if (o.dash) m.style.dash = Array.isArray(o.dash) ? o.dash.map((v) => v * uiOf(sc)).join(' ') : o.dash;
      // fade out while there is no circle, and back in when there is one
      if (sc.instant || !m.scene) m.vis = target;
      else if (m.vis !== target) {
        m.vis = Math.abs(target - m.vis) < 0.04 ? target : m.vis + (target - m.vis) * 0.25;
        if (m.vis !== target) sc.requestRender();
      }
    });
    const C = { mob, mobs: [mob] };
    C.show = (so = {}) => own(scene, E.Create(mob, { runTime: so.runTime ?? 1 }));
    C.hide = () => fadeOut(scene, [mob]);
    C.flash = () => pulse(scene, [mob]);
    C.set = (so = {}) => { src = { c: so.c ?? src.c, r: so.r ?? src.r, through: null, inscribed: null }; scene.requestRender(); return C; };
    C.center = () => { const g = geo(); return g ? g.c.slice() : null; };
    C.radius = () => { const g = geo(); return g ? g.r : null; };
    C.region = (pad = 0.5) => { const g = geo() || last; return g ? [g.c[0] - g.r - pad, g.c[1] - g.r - pad, g.c[0] + g.r + pad, g.c[1] + g.r + pad] : [-pad, -pad, pad, pad]; };
    C.destroy = destroyer([mob]);
    return C;
  };

  // ------------------------------------------------------------ CH13.family
  const KIND_COLOR = { perpBisector: LAVENDER, angleBisector: GOLD, median: PINK, altitude: PERIWINKLE, cevian: WHITE };
  CH13.family = function (scene, tri, kind, o = {}) {
    if (!KIND_COLOR[kind]) throw new Error(`CH13.family: no kind "${kind}"`);
    let ids, P;
    if (tri && Array.isArray(tri.ids) && typeof tri.p === 'function') { ids = tri.ids.slice(); const f = {}; for (const k of ids) f[k] = tri.p(k); P = (k) => f[k](); }
    else { ids = Object.keys(tri || {}); P = (k) => pt(tri[k]); }
    if (ids.length !== 3) throw new Error('CH13.family: three corners');
    if (kind === 'cevian' && !o.feet) throw new Error('CH13.family: cevians need feet');
    let color = o.color || KIND_COLOR[kind];
    const width = o.width ?? 2, z = o.z ?? 5;
    const reach = o.reach || (kind === 'perpBisector' ? 'line' : 'segment');
    const box = () => (o.box ? pt(o.box) : stageBox(scene, 6));
    const mo = o.meet ? Object.assign({ color: WHITE, r: 6, tol: 0.02 }, o.meet) : null;
    const tol = mo ? mo.tol : 0.02;
    const doMarks = o.marks !== false;
    const others = (k) => { const i = ids.indexOf(k); return [ids[(i + 1) % 3], ids[(i + 2) % 3]]; };
    // each member as a line through two points (for crossings) and the place it meets the opposite side
    const def = (k) => {
      const [j, l] = others(k), V = P(k), Pj = P(j), Pl = P(l);
      if (kind === 'perpBisector') { const M = mid(Pj, Pl), d = sub(Pl, Pj); return { a: M, b: add(M, [-d[1], d[0]]), foot: M, mid: M }; }
      if (kind === 'angleBisector') return { a: V, b: add(V, CH13.bisectorDir(V, Pj, Pl)), foot: CH13.bisectFoot(V, Pj, Pl) };
      if (kind === 'median') { const M = mid(Pj, Pl); return { a: V, b: M, foot: M, mid: M }; }
      if (kind === 'altitude') { const F = CH13.foot(V, Pj, Pl); return { a: V, b: dist(F, V) < 1e-12 ? add(V, [-(Pl[1] - Pj[1]), Pl[0] - Pj[0]]) : F, foot: F }; }
      const F = pt(o.feet[k]);
      return { a: V, b: F, foot: F };
    };
    const lineOfK = (k) => { const d = def(k); return [d.a, d.b]; };
    const F = {};
    F.meet = () => { const [la, lb] = [lineOfK(ids[0]), lineOfK(ids[1])]; return meet(la[0], la[1], lb[0], lb[1]); };
    F.spread = () => CH13.spread(lineOfK(ids[0]), lineOfK(ids[1]), lineOfK(ids[2]));
    F.foot = (k) => def(k).foot.slice();
    F.mid = (k) => { const d = def(k); return d.mid ? d.mid.slice() : null; };
    const rayEnd = (V, d) => { const c = G.clipLine(V, add(V, d), box()); if (!c) return V; return dot(sub(c[1], c[0]), d) >= 0 ? c[1] : c[0]; };
    // the drawn ends, and where the draw-on grows from ('mid': both ways from the first point)
    const drawn = (k) => {
      const d = def(k);
      if (kind === 'perpBisector') {
        if (reach === 'segment') { const M = F.meet(); return { s: d.a, e: M || d.a }; }
        const cl = G.clipLine(d.a, d.b, box());
        return cl ? { s: d.a, e0: cl[0], e1: cl[1], both: true } : { s: d.a, e: d.a };
      }
      if (kind === 'angleBisector' && reach === 'ray') return { s: d.a, e: rayEnd(d.a, sub(d.b, d.a)) };
      return { s: d.a, e: d.foot };
    };
    const members = {};
    const marks = {};
    const extras = {};
    const tickMob = (k, side, t, i, n) => {
      const m = new E.PathMob([[0, 0], [0, 0]], { stroke: WHITE, width: 2, z: z + 2, cap: 'round' });
      m.addUpdater(() => {
        const [p, q] = side(), u = unit(sub(q, p)), nn = [-u[1], u[0]], s = pxW(scene, (i - (n - 1) / 2) * 5), h = pxW(scene, 5);
        const cc = add(lerpPt(p, q, t), mul(u, s));
        m.pts = [sub(cc, mul(nn, h)), add(cc, mul(nn, h))];
      });
      return m;
    };
    // a small square at foot f, along the side (toward `along`) and along the member (toward `up`)
    const squareMob = (geoFn) => {
      const m = gated(new E.PathMob([[0, 0], [0, 0], [0, 0]], { stroke: WHITE, width: 1.8, z: z + 2, join: 'miter', cap: 'butt' }));
      m.addUpdater(() => {
        const g = geoFn();
        if (!g) { m.vis = 0; return; }
        const k = pxW(scene, 11), u = unit(g.along), wv = unit(g.up);
        m.vis = 1;
        m.pts = [add(g.f, mul(u, k)), add(add(g.f, mul(u, k)), mul(wv, k)), add(g.f, mul(wv, k))];
      });
      return m;
    };
    const arcMob = (fn) => {
      const m = new E.PathMob([[0, 0], [0, 0]], { stroke: WHITE, width: 1.8, z: z + 2, cap: 'butt' });
      m.addUpdater(() => { const g = fn(); m.pts = arcPts(g.c, g.r, g.a, g.sweep, 3); });
      return m;
    };
    ids.forEach((k, idx) => {
      const L = { id: k, grow: 1 };
      L.path = new E.PathMob([[0, 0], [0, 0]], { stroke: color, width, z, cap: 'round' });
      L.path.addUpdater(() => {
        const d = drawn(k), g = L.grow;
        L.path.pts = d.both ? [lerpPt(d.s, d.e0, g), lerpPt(d.s, d.e1, g)] : [d.s, lerpPt(d.s, d.e, g)];
      });
      L.mobs = [L.path];
      L.ends = () => { const d = drawn(k); return d.both ? [d.e0.slice(), d.e1.slice()] : [d.s.slice(), d.e.slice()]; };
      L.show = (so = {}) => own(scene, new E.Anim({ runTime: so.runTime ?? 0.8, rateFunc: E.rate.smooth }, {
        begin: (sc) => { L.grow = 0; L.path.style.opacity = 1; if (!L.path.scene) (sc || scene).add(L.path); },
        update: (t) => { L.grow = t; },
        finish: () => { L.grow = 1; if (!L.path.scene) scene.add(L.path); },
      }));
      L.hide = () => fadeOut(scene, L.mobs);
      L.recolor = (c, ro = {}) => recolorAnim(scene, L.mobs, c, ro.runTime ?? 0.5);
      members[k] = L;
      // marks
      const [j, l] = others(k), side = () => [P(j), P(l)];
      const mk = [];
      if (doMarks && (kind === 'perpBisector' || kind === 'median')) {
        const n = idx + 1;
        for (let i = 0; i < n; i++) mk.push(tickMob(k, side, 0.25, i, n), tickMob(k, side, 0.75, i, n));
      }
      if (doMarks && kind === 'perpBisector') {
        mk.push(squareMob(() => {
          const [Pj, Pl] = side(), M = mid(Pj, Pl), d = sub(Pl, Pj);
          let up = [-d[1], d[0]];
          if (dot(up, sub(P(k), M)) < 0) up = mul(up, -1);
          return len(d) < 1e-9 ? null : { f: M, along: sub(Pl, M), up };
        }));
      }
      if (doMarks && kind === 'altitude') {
        mk.push(squareMob(() => {
          const [Pj, Pl] = side(), V = P(k), f = CH13.foot(V, Pj, Pl), M = mid(Pj, Pl);
          if (dist(f, V) < 1e-6) return null;
          const along = dist(f, M) < 1e-9 ? sub(Pl, f) : sub(M, f);
          return { f, along, up: sub(V, f) };
        }));
      }
      if (doMarks && kind === 'angleBisector') {
        const n = idx + 1;
        for (let i = 0; i < n; i++) {
          const r = () => pxW(scene, 24 + 4 * i);
          const hs = () => { const V = P(k), [Pj, Pl] = side(), d = CH13.bisectorDir(V, Pj, Pl); return { V, h1: headingOf(V, Pj), hb: Math.atan2(d[1], d[0]) / RAD, h2: headingOf(V, Pl) }; };
          mk.push(arcMob(() => { const h = hs(); return { c: h.V, r: r(), a: h.h1, sweep: shortSweep(h.h1, h.hb) }; }));
          mk.push(arcMob(() => { const h = hs(); return { c: h.V, r: r(), a: h.hb, sweep: shortSweep(h.hb, h.h2) }; }));
        }
      }
      marks[k] = mk;
      // altitude extensions: the altitude dashed on toward the meeting point, the side dashed out to a foot beyond it
      const ex = [];
      if (kind === 'altitude' && (o.extend ?? 'auto')) {
        const dash = (m) => m.addUpdater((mm, sc) => { mm.style.dash = `${6 * uiOf(sc)} ${5 * uiOf(sc)}`; });
        const alt = gated(new E.PathMob([[0, 0], [0, 0]], { stroke: color, width: 1.8, z: z - 1, cap: 'butt' }));
        dash(alt);
        alt.addUpdater(() => {
          const V = P(k), f = def(k).foot, H = CH13.orthocenter(P(ids[0]), P(ids[1]), P(ids[2]));
          if (!H || dist(f, V) < 1e-9) { alt.vis = 0; return; }
          const t = dot(sub(H, V), sub(f, V)) / dot(sub(f, V), sub(f, V));
          if (t > 1 + 1e-6) { alt.pts = [f, H]; alt.vis = 1; } else if (t < -1e-6) { alt.pts = [V, H]; alt.vis = 1; } else alt.vis = 0;
          alt.style.stroke = L.path.style.stroke;
        });
        const sd = gated(new E.PathMob([[0, 0], [0, 0]], { stroke: WHITE, width: 1.8, z: z - 1, cap: 'butt' }));
        dash(sd);
        sd.addUpdater(() => {
          const [Pj, Pl] = side(), t = CH13.footT(P(k), Pj, Pl), f = lerpPt(Pj, Pl, t);
          if (t > 1 + 1e-6) { sd.pts = [Pl, f]; sd.vis = 1; } else if (t < -1e-6) { sd.pts = [Pj, f]; sd.vis = 1; } else sd.vis = 0;
        });
        ex.push(alt, sd);
      }
      extras[k] = ex;
    });
    // the meeting point, shown only while the three lines meet
    let meetMobs = [];
    if (mo) {
      // above the triangle's sides (CH7.poly, z 10): in a right triangle the meeting point sits on a side or at a corner
      const zM = mo.z ?? Math.max(z + 3, 12);
      const dotM = gated(new E.Dot([0, 0], { r: mo.r, style: { fill: mo.color, stroke: 'none' }, z: zM }));
      dotM.addUpdater(() => { const M = F.meet(); const on = M && F.spread() < tol; dotM.vis = on ? 1 : 0; if (M) dotM.p = M; });
      meetMobs = [dotM];
      if (mo.name) {
        const nm = gated(new E.Label(tex(mo.name), { at: () => dotM.p, size: 19, color: WHITE, z: zM }));
        pushOff(nm, mo.nameDir ?? 45, 12);
        nm.addUpdater(() => { nm.vis = dotM.vis; });
        meetMobs.push(nm);
      }
    }
    // cevians: a gray triangle between the three lines while they miss
    let gapMob = null;
    if (kind === 'cevian' && o.gap) {
      gapMob = gated(new E.PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: z - 2, style: { fill: MUTED, fillOpacity: 0.45 } }));
      gapMob.addUpdater(() => {
        const g = CH13.gap(lineOfK(ids[0]), lineOfK(ids[1]), lineOfK(ids[2]));
        const s = g ? Math.max(dist(g[0], g[1]), dist(g[1], g[2]), dist(g[2], g[0])) : Infinity;
        if (g && s >= tol && Number.isFinite(s)) { gapMob.pts = g; gapMob.vis = 1; } else gapMob.vis = 0;
      });
    }
    const memberMobs = (k, withMarks = true) => [...members[k].mobs, ...(withMarks ? marks[k] : []), ...extras[k]];
    F.line = (k) => { if (!members[k]) throw new Error(`CH13.family: no member "${k}"`); return members[k]; };
    F.show = (so = {}) => {
      const sel = so.ids || ids, withMarks = so.marks !== false;
      return own(scene, E.AnimGroup([
        E.LaggedStart(sel.map((k) => succession(scene, [
          members[k].show({ runTime: so.runTime }),
          (extras[k].length || (withMarks && marks[k].length)) && group(scene, [
            ...(withMarks ? marks[k].map((m) => own(scene, E.Create(m, { runTime: 0.4 }))) : []),
            ...extras[k].map((m) => fadeIn(scene, [m], 0.4)),
          ]),
        ])), { lagRatio: so.lag ?? 0.4 }),
        gapMob && sel.length === 3 && fadeIn(scene, [gapMob], 0.6),
      ].filter(Boolean)));
    };
    F.hide = (sel) => {
      const all = !sel || ids.every((k) => sel.includes(k));
      sel = sel || ids;
      return fadeOut(scene, () => [...sel.flatMap((k) => memberMobs(k)), ...(all ? [...meetMobs, gapMob] : [])]);
    };
    F.showMeet = () => (meetMobs.length ? fadeIn(scene, meetMobs, 0.5) : group(scene, []));
    F.hideMeet = () => fadeOut(scene, meetMobs);
    F.flash = (sel) => pulse(scene, () => (sel || ids).map((k) => members[k].path));
    F.recolor = (c, ro = {}) => recolorAnim(scene, () => ids.map((k) => members[k].path), c, ro.runTime ?? 0.5, () => { color = c; });
    Object.defineProperty(F, 'mobs', { get: () => [...ids.flatMap((k) => memberMobs(k)), ...meetMobs, gapMob].filter(Boolean) });
    F.region = (pad = 0.5) => { const M = F.meet(); return bbox([...ids.flatMap((k) => members[k].ends()), ...ids.map(P), ...(M ? [M] : [])], pad); };
    F.destroy = destroyer(() => F.mobs);
    F.kind = kind;
    return F;
  };

  // ------------------------------------------------------------ CH13.construct
  CH13.construct = function (scene, o = {}) {
    const C6 = root.CH6;
    if (!C6 || !C6.compass) throw new Error('CH13.construct needs ch6.js: list "../shared/src/ch6.js" first in the lesson\'s scripts');
    const color0 = o.color || WHITE, z = o.z ?? 6;
    const K = C6.compass(scene, { color: o.arcColor || MUTED, z });
    const made = [];          // lines, circles and dots this constructor made (for clear({ all }))
    const T = { compass: K };
    const ARC = 0.6, MOVE = 0.3, EDGE = 0.5;
    // an arc of the compass, quintic, 0.6 s; ±pad degrees around a heading, or a sweep
    const arc = (c, r, from, to) => K.arc(c, r, from, to, { runTime: ARC });
    const around = (c, r, p, pad = 14) => { const h = headingOf(c, p); return arc(c, r, h - pad, h + pad); };
    const opening = (c, r, h) => K.measure(c, add(c, mul(dirOf(h), r)), { runTime: MOVE });
    const scaled = (anim, rt) => E.AnimGroup([anim], { runTime: rt });
    const edge = (p, q, so) => {
      const se = K.straightedge(p, q, Object.assign({ arrows: false }, so));
      made.push(...se.line.mobs);
      return { line: se.line, anim: scaled(se.anim, EDGE) };
    };
    const segment = (p, q, color) => edge(p, q, { span: [0, dist(p, q)], color, arrows: false });
    const done = (anims, extra) => Object.assign({ anim: own(scene, E.Succession(anims.filter(Boolean))) }, extra);
    T.perpBisector = (a, b, so = {}) => {
      a = pt(a).slice(); b = pt(b).slice();
      const L = dist(a, b), r = so.r ?? 0.7 * L;
      const cr = C6.circles(a, r, b, r);
      if (cr.length < 2) throw new Error('CH13.construct.perpBisector: r must be more than half of ab');
      const [p, q] = cr, hab = headingOf(a, b), th = Math.abs(shortSweep(hab, headingOf(a, p)));
      const se = edge(p, q, { box: so.box || stageBox(scene, 6), color: so.color || color0, arrows: true });
      return done([opening(a, r, hab), arc(a, r, hab - th - 14, hab + th + 14), arc(b, r, hab + 180 - th - 14, hab + 180 + th + 14), se.anim],
        { line: se.line, mid: mid(a, b), cross: [p, q] });
    };
    T.angleBisector = (v, a, b, so = {}) => {
      v = pt(v).slice(); a = pt(a).slice(); b = pt(b).slice();
      const r1 = so.r1 ?? 0.4 * Math.min(dist(v, a), dist(v, b));
      const P1 = add(v, mul(unit(sub(a, v)), r1)), P2 = add(v, mul(unit(sub(b, v)), r1));
      const r2 = so.r2 ?? Math.max(0.75 * dist(P1, P2), 0.6 * r1);
      const cr = C6.circles(P1, r2, P2, r2);
      if (!cr.length) throw new Error('CH13.construct.angleBisector: r2 is too small');
      const X = cr.reduce((s, p) => (dist(p, v) > dist(s, v) ? p : s));
      // the first arc runs counterclockwise from the smaller heading to the larger, so it takes the short way whatever the order of a and b
      const ha = headingOf(v, a), sw = shortSweep(ha, headingOf(v, b)), lo = ha + Math.min(0, sw) - 10, hi = ha + Math.max(0, sw) + 10;
      const u = unit(sub(X, v));
      let reachTo;
      if ((so.reach || 'side') === 'ray') { const c = G.clipLine(v, X, stageBox(scene, 6)); reachTo = c ? (dot(sub(c[1], c[0]), u) >= 0 ? c[1] : c[0]) : X; }
      else reachTo = CH13.bisectFoot(v, a, b);
      const se = edge(v, X, { span: [0, Math.max(dist(v, X), dot(sub(reachTo, v), u))], color: so.color || color0, arrows: false });
      return done([opening(v, r1, ha), arc(v, r1, lo, hi), opening(P1, r2, headingOf(P1, X)), around(P1, r2, X), around(P2, r2, X), se.anim],
        { ray: se.line, point: X });
    };
    T.perpFrom = (p, a, b, so = {}) => {
      p = pt(p).slice(); a = pt(a).slice(); b = pt(b).slice();
      const d0 = Math.abs(area2(a, b, p)) / dist(a, b);
      const r = so.r ?? Math.max(1.5 * d0, d0 + 0.6);
      const U = C6.circleLine(p, r, a, b);
      if (U.length < 2) throw new Error('CH13.construct.perpFrom: r must reach past line ab');
      const [U1, U2] = U, r2 = so.r2 ?? r;
      const cr = C6.circles(U1, r2, U2, r2);
      const X = cr.reduce((s, q) => (dist(q, p) > dist(s, p) ? q : s));
      const h1 = headingOf(p, U1), sw = shortSweep(h1, headingOf(p, U2)), lo = h1 + Math.min(0, sw) - 12, hi = h1 + Math.max(0, sw) + 12;
      const ft = CH13.foot(p, a, b);
      const se = edge(p, X, { span: [0, dist(p, X)], color: so.color || color0, arrows: false });
      return done([opening(p, r, h1), arc(p, r, lo, hi), opening(U1, r2, headingOf(U1, X)), around(U1, r2, X), around(U2, r2, X), se.anim],
        { line: se.line, foot: ft });
    };
    T.perpAt = (p, a, b, so = {}) => {
      p = pt(p).slice(); a = pt(a).slice(); b = pt(b).slice();
      const u = unit(sub(b, a)), r1 = so.r1 ?? Math.min(1, 0.25 * dist(a, b)), r2 = so.r2 ?? 1.6 * r1;
      const U1 = sub(p, mul(u, r1)), U2 = add(p, mul(u, r1));
      const cr = C6.circles(U1, r2, U2, r2);
      const X = cr[0];
      const len0 = so.len ?? 1.3 * dist(p, X), hu = Math.atan2(u[1], u[0]) / RAD;
      const se = edge(p, X, { span: [-len0, len0], color: so.color || color0, arrows: false });
      return done([opening(p, r1, hu), arc(p, r1, hu + 180 - 14, hu + 180 + 14), arc(p, r1, hu - 14, hu + 14),
        opening(U1, r2, headingOf(U1, X)), around(U1, r2, X), around(U2, r2, X), se.anim], { line: se.line });
    };
    T.copy = (seg, from, onto, so = {}) => {
      from = pt(from).slice();
      const R = typeof seg === 'number' ? seg : dist(pt(seg[0]), pt(seg[1]));
      let points = [];
      if (onto.line || onto.ray) {
        const [p, q] = (onto.line || onto.ray).map((x) => pt(x).slice());
        points = C6.circleLine(from, R, p, q);
        if (onto.ray) { const d = sub(q, p); points = points.filter((x) => dot(sub(x, p), d) >= -1e-9); }
      } else if (onto.circle) {
        const [cc, rr] = [pt(onto.circle[0]).slice(), num(onto.circle[1])];
        const h0 = headingOf(cc, from);
        points = C6.circles(from, R, cc, rr).sort((x, y) => norm(headingOf(cc, x) - h0) - norm(headingOf(cc, y) - h0));
      }
      // pick: keep only some crossings (an index, 'first', 'last' or an array of indexes into the ordered crossings)
      if (so.pick !== undefined && so.pick !== null) {
        const n = points.length, idx = (k) => (k === 'first' ? 0 : k === 'last' ? n - 1 : k < 0 ? n + k : k);
        const keep = (Array.isArray(so.pick) ? so.pick : [so.pick]).map(idx).filter((i) => Number.isInteger(i) && i >= 0 && i < n);
        points = [...new Set(keep)].sort((x, y) => x - y).map((i) => points[i]);
      }
      // names and colors go to the kept points in order
      const names = Array.isArray(so.name) ? so.name : so.name ? [so.name] : [];
      const colors = Array.isArray(so.colors) ? so.colors : [];
      const anims = [];
      if (typeof seg !== 'number') anims.push(K.measure(pt(seg[0]), pt(seg[1]), { runTime: MOVE * 2 }));
      if (points.length) anims.push(opening(from, R, headingOf(from, points[0])));
      for (const x of points) anims.push(around(from, R, x, 12));
      points.forEach((x, i) => anims.push(T.mark(x, names[i] || '', { color: colors[i] || so.color })));
      return done(anims, { points });
    };
    T.circle = (center, through, so = {}) => {
      center = pt(center).slice(); through = pt(through).slice();
      const r = dist(center, through), h = headingOf(center, through);
      const a = K.arc(center, r, h, h + 360, { runTime: 1.2 });
      const mob = K.marks.pop();               // the drawn circle is a figure, not a construction arc: it keeps its color
      mob.set({ stroke: so.color || color0, width: 2 });
      made.push(mob);
      return done([opening(center, r, h), a], { mob });
    };
    T.equilateral = (a, b, so = {}) => {
      a = pt(a).slice(); b = pt(b).slice();
      const side = so.side ?? 1, apex = CH13.equilateralApex(a, b, side), r = dist(a, b), color = so.color || color0;
      const s1 = segment(a, apex, color), s2 = segment(b, apex, color);
      return done([opening(a, r, headingOf(a, b)), around(a, r, apex, 16), around(b, r, apex, 16), s1.anim, s2.anim], { apex, lines: [s1.line, s2.line] });
    };
    T.line = (p, q, so = {}) => {
      p = pt(p).slice(); q = pt(q).slice();
      const se = so.segment ? segment(p, q, so.color || color0) : edge(p, q, { box: so.box || stageBox(scene, 6), color: so.color || color0, arrows: so.arrows !== false });
      return done([se.anim], { line: se.line });
    };
    T.mark = (p, name, mo = {}) => {
      const n0 = K.mobs.length;
      const a = K.dot(pt(p).slice(), name ? tex(name) : '', { color: mo.color || color0, dir: mo.dir ?? 90 });
      made.push(...K.mobs.slice(n0));
      return own(scene, a);
    };
    T.clear = (co = {}) => {
      const ms = co.all ? K.mobs.concat(made) : K.marks.slice();
      if (co.all) made.length = 0;
      K.marks.length = 0;
      return fadeOut(scene, ms, 0.6);
    };
    Object.defineProperty(T, 'mobs', { get: () => [...new Set([...K.mobs, ...made])] });
    T.region = (pad = 0.5) => K.region(pad);
    T.destroy = destroyer(() => T.mobs);
    return T;
  };

  root.CH13 = CH13;
})(typeof window !== 'undefined' ? window : globalThis);

