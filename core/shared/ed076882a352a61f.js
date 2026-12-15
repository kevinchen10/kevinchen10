/* src/ch7.js */
// Chapter 7 figures and widgets: window.CH7. Loaded after ch5.js; it reads E, W, AN, CH5 and G when a method is called.
// The pure helpers (meet, parallel, angles, convex, classify, round, FAMILY, familyRegion) also load in Node (module.exports).
//
// FINAL API (the full description is in LESSON_TEMPLATE.md, section 12c)
//   World units, y up. Headings in degrees counterclockwise from +x. Sizes in px are CSS px x scene.uiScale.
//   A point argument is [x, y] or a function returning [x, y]; mobs built from function points re-read them every frame.
//   Every method that animates returns an engine Anim that carries its scene, so finish() sets the final state exactly even on
//   an Anim that was never played. A hide() made before its mobs are on stage still removes them when it runs.
//   Lines default to white #FFFFFF, construction to gray #888888. Only CH7.pick and family.choice use the guess yellow #FFFF00
//   (the learner's pick) and the truth blue #58C4DD (reveal), with check and cross marks from W.mark.
//
//   CH7.meet(p, q, r, s) | parallel(p, q, r, s, tol) | angles(pts) | convex(pts) | classify(pts, { tol, ltol }) | round(values, total)
//   CH7.FAMILY { wide, tall } | familyRegion(layout, p, shown)
//   CH7.poly(scene, verts, opts) | par(scene, p, q, n, opts) | card(scene, opts) | readout(scene, rows, opts)
//   CH7.pick(scene, items, opts) | shape(scene, init, opts) | cross(scene, opts) | family(scene, opts) -> .choice(opts)
(function (root) {
  const CH7 = {};
  const RAD = Math.PI / 180;
  const WHITE = '#FFFFFF', GRAY = '#888888', GUESS = '#FFFF00', TRUTH = '#58C4DD';
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const dot2 = (a, b) => a[0] * b[0] + a[1] * b[1];
  const cross2 = (a, b) => a[0] * b[1] - a[1] * b[0];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const unit = (a, b) => { const d = dist(a, b); return d < 1e-12 ? [1, 0] : [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const dirOf = (deg) => [Math.cos(deg * RAD), Math.sin(deg * RAD)];
  const headingFrom = (at, p) => Math.atan2(p[1] - at[1], p[0] - at[0]) / RAD;
  const norm = (deg) => { const d = ((deg % 360) + 360) % 360; return d > 360 - 1e-9 ? 0 : d; };
  const gapDeg = (a, b) => { const d = norm(a - b); return d > 180 ? 360 - d : d; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpPt = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  // twice the signed area: positive for a counterclockwise polygon
  const area2 = (P) => { let s = 0; for (let i = 0; i < P.length; i++) s += cross2(P[i], P[(i + 1) % P.length]); return s; };

  // ------------------------------------------------------------ pure helpers
  CH7.meet = (p, q, r, s) => {
    const d1 = sub(q, p), d2 = sub(s, r), c = cross2(d1, d2);
    if (Math.abs(c) < 1e-9) return null;
    const t = cross2(sub(r, p), d2) / c;
    return [clean(p[0] + t * d1[0]), clean(p[1] + t * d1[1])];
  };
  CH7.parallel = (p, q, r, s, tol = 0.5) => {
    let d = Math.abs(headingFrom(p, q) - headingFrom(r, s)) % 180;
    if (d > 90) d = 180 - d;
    return d <= tol + 1e-9;
  };
  CH7.angles = (pts) => {
    const n = pts.length, ccw = area2(pts) >= 0;
    return pts.map((v, i) => {
      const hp = headingFrom(v, pts[(i + n - 1) % n]), hn = headingFrom(v, pts[(i + 1) % n]);
      return Math.round((ccw ? norm(hp - hn) : norm(hn - hp)) * 1e9) / 1e9;
    });
  };
  CH7.convex = (pts) => {
    const n = pts.length;
    if (n < 3) return false;
    let sign = 0, turn = 0;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n], c = pts[(i + 2) % n], e1 = sub(b, a), e2 = sub(c, b);
      const L = Math.hypot(e1[0], e1[1]) * Math.hypot(e2[0], e2[1]);
      if (L < 1e-18) return false;
      const cr = cross2(e1, e2);
      if (Math.abs(cr) <= 1e-9 * L) return false;          // three consecutive points in a line
      const s = Math.sign(cr);
      if (sign && s !== sign) return false;
      sign = s;
      turn += Math.atan2(cr, dot2(e1, e2));
    }
    return Math.abs(Math.abs(turn) - 2 * Math.PI) < 1e-6;   // a star turns twice
  };
  CH7.classify = (pts, o = {}) => {
    if (!Array.isArray(pts) || pts.length !== 4) throw new Error('CH7.classify: four points');
    const tol = o.tol ?? 0.5, ltol = o.ltol ?? 0.02;
    const [A, B, C, D] = pts;
    const convex = CH7.convex(pts);
    const L = [dist(A, B), dist(B, C), dist(C, D), dist(D, A)];
    const eq = (x, y) => Math.abs(x - y) <= ltol * Math.max(x, y);
    const pAB = CH7.parallel(A, B, D, C, tol), pBC = CH7.parallel(B, C, A, D, tol);
    const parallelPairs = (pAB ? 1 : 0) + (pBC ? 1 : 0);
    const equalOpposite = (eq(L[0], L[2]) ? 1 : 0) + (eq(L[1], L[3]) ? 1 : 0);
    const mx = Math.max(...L), mn = Math.min(...L);
    const equalAll = mx - mn <= ltol * mx;
    const ang = CH7.angles(pts);
    const anglesEqual = Math.max(...ang) - Math.min(...ang) <= tol;
    const rect = convex && anglesEqual, rhom = convex && equalAll;
    const para = convex && (parallelPairs === 2 || rect || rhom);
    const names = [];
    if (para) names.push('parallelogram');
    if (rhom) names.push('rhombus');
    if (rect) names.push('rectangle');
    if (rect && rhom) names.push('square');
    if (convex && !para && parallelPairs === 1) {
      names.push('trapezoid');
      const legs = pAB ? [L[1], L[3]] : [L[0], L[2]];
      if (eq(legs[0], legs[1])) names.push('isoTrapezoid');
    }
    const best = !convex ? 'concave' : ['square', 'rhombus', 'rectangle', 'parallelogram', 'isoTrapezoid', 'trapezoid'].find((k) => names.includes(k)) || 'quadrilateral';
    return { convex, parallelPairs, equalOpposite, equalAll, anglesEqual, names, best };
  };
  // whole numbers that add up to total exactly: floors, then the largest remainders get one more (ties: the earlier index)
  CH7.round = (values, total) => {
    const fl = values.map((v) => Math.floor(v + 1e-9));
    const out = fl.slice();
    let rem = Math.round(total - fl.reduce((a, b) => a + b, 0));
    const fr = values.map((v, i) => ({ i, f: v - fl[i] }));
    if (rem > 0) { const ord = fr.slice().sort((a, b) => b.f - a.f || a.i - b.i); for (let k = 0; k < rem; k++) out[ord[k % ord.length].i] += 1; }
    else if (rem < 0) { const ord = fr.slice().sort((a, b) => a.f - b.f || a.i - b.i); for (let k = 0; k < -rem; k++) out[ord[k % ord.length].i] -= 1; rem = 0; }
    return out;
  };

  // the family diagram: circles are [cx, cy, r]; labels are where each region's name sits (maxW: the room it has, in world units)
  const NAMES = { quad: 'Quadrilaterals', para: 'Parallelograms', rect: 'Rectangles', rhom: 'Rhombuses', square: 'Squares', trap: 'Trapezoids', iso: 'Isosceles' };
  // Every label fits inside its own region with a few px to spare at 13 px on a 360 px phone (tall) and at 15 px on a laptop (wide).
  // The rect-only and rhom-only crescents are as wide as the distance between those two circles' centers, so the centers sit 1.7 apart.
  CH7.FAMILY = {
    wide: {
      box: [-6.4, -3.6, 6.4, 3.6],
      circles: { para: [-2.4, 0, 3.2], rect: [-3.45, -0.3, 1.85], rhom: [-1.35, -0.3, 1.85], trap: [3.6, 0, 2.2], iso: [3.9, -0.5, 1.2] },
      anchors: { quad: [5.4, 3.0], para: [-2.4, 1.85], rect: [-4.17, -0.85], rhom: [-0.63, -0.85], square: [-2.4, -0.85], trap: [2.6, 1.0], iso: [3.9, -0.5] },
      labels: {
        quad: { text: NAMES.quad, at: [-6.4, 3.6], align: 'left', valign: 'top', dx: 8, dy: 6, maxW: 2.9 },
        para: { text: NAMES.para, at: [-2.4, 2.45], maxW: 3.0 },
        rect: { text: NAMES.rect, at: [-4.23, -0.05], maxW: 1.95 },
        rhom: { text: NAMES.rhom, at: [-0.57, -0.05], maxW: 1.95 },
        square: { text: NAMES.square, at: [-2.4, -0.05], maxW: 1.4 },
        trap: { text: NAMES.trap, at: [3.7, 1.5], maxW: 2.8 },
        iso: { text: NAMES.iso, at: [3.9, -0.05], maxW: 1.9 },
      },
      size: 15,
    },
    // tall: the rect circle stacked over the rhom circle, so "Parallelograms", "Rectangles", "Squares" and "Rhombuses" each get a row
    // of their own; the trapezoid circles sit below the parallelogram circle
    tall: {
      box: [-3.6, -8.05, 3.6, 5.0],
      circles: { para: [0, 0.55, 3.4], rect: [0, 0.85, 1.7], rhom: [0, -0.85, 1.7], trap: [0, -5.45, 2.2], iso: [0, -6.2, 1.2] },
      anchors: { quad: [-3.0, -3.1], para: [-2.4, 0.55], rect: [0, 2.1], rhom: [0, -2.1], square: [0, -0.6], trap: [-1.5, -5.15], iso: [0, -6.85] },
      labels: {
        quad: { text: NAMES.quad, at: [-3.6, 5.0], align: 'left', valign: 'top', dx: 6, dy: 5, maxW: 3.2 },
        para: { text: NAMES.para, at: [0, 3.03], maxW: 3.3 },
        rect: { text: NAMES.rect, at: [0, 1.35], maxW: 2.6 },
        rhom: { text: NAMES.rhom, at: [0, -1.33], maxW: 2.65 },
        square: { text: NAMES.square, at: [0, 0], maxW: 1.9 },
        trap: { text: NAMES.trap, at: [0, -4.4], maxW: 2.8 },
        iso: { text: NAMES.iso, at: [0, -6.07], maxW: 1.85 },
      },
      size: 13,
    },
  };
  const FAMILY_IDS = ['quad', 'para', 'rect', 'rhom', 'square', 'trap', 'iso'];
  CH7.familyRegion = (layout, p, shown) => {
    const L = typeof layout === 'string' ? CH7.FAMILY[layout] : layout;
    if (!L) throw new Error(`CH7.familyRegion: no layout "${layout}"`);
    const on = (id) => !shown || shown.includes(id);
    const [x0, y0, x1, y1] = L.box;
    if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) return null;
    const inC = (id) => { const c = L.circles[id]; return on(id) && Math.hypot(p[0] - c[0], p[1] - c[1]) <= c[2]; };
    if (inC('rect') && inC('rhom')) return 'square';
    for (const id of ['rect', 'rhom', 'para', 'iso', 'trap']) if (inC(id)) return id;
    return 'quad';
  };

  // ------------------------------------------------------------ browser parts
  const ui = (scene) => scene.uiScale || 1;
  const px = (scene, v) => v * ui(scene) / scene.cam.s;   // CSS px (x uiScale) in world units
  const tex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const own = (scene, a) => { a.scene = scene; return a; };
  const fadeAll = (scene, ms, runTime = 0.5) => own(scene, E.AnimGroup([...new Set(ms.filter(Boolean))].map((m) => (m.hide && m.parts ? m.hide() : E.FadeOut(m, { runTime })))));
  const boxOf = (pts, pad) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) sizeCache.set(key, W.measure(content, { tex: true, size }));
    return sizeCache.get(key);
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  // text with $KaTeX$ runs, as HTML: every word is its own span, so a Write reveals it word by word
  const richHTML = (s) => String(s).split(/(\$[^$]+\$)/).map((part) => {
    if (!part) return '';
    if (part[0] === '$' && part.length > 1 && part[part.length - 1] === '$') {
      try { return `<span class="m">${katex.renderToString(part.slice(1, -1), { throwOnError: false, output: 'html' })}</span>`; } catch (e) { return `<span>${esc(part)}</span>`; }
    }
    return part.split(/(\s+)/).map((t) => (!t ? '' : /^\s+$/.test(t) ? ' ' : `<span>${esc(t)}</span>`)).join('');
  }).join('');
  // the size of some HTML as the labels layer lays it out
  const htmlCache = new Map();
  const measureHTML = (html, fontPx, width) => {
    const key = `${fontPx}|${width}|${html}`;
    if (htmlCache.has(key)) return htmlCache.get(key);
    const el = document.createElement('div');
    el.className = 'lbl text';
    el.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;font-size:${fontPx}px;line-height:1.3;` + (width ? `width:${width}px;white-space:normal;` : 'white-space:nowrap;');
    el.innerHTML = html;
    (document.getElementById('labels') || document.body).appendChild(el);
    const r = { w: el.offsetWidth, h: el.offsetHeight };
    el.remove();
    if (r.w && r.h) htmlCache.set(key, r);
    return r;
  };
  const world = (scene, e) => scene.cam.toWorld(W.local(scene, e));
  const fmtNum = (v, dp) => { let s = (Math.round(v * 10 ** dp) / 10 ** dp).toFixed(dp); if (/^-0(\.0*)?$/.test(s)) s = s.slice(1); return s; };
  const unitTex = (u) => (!u ? '' : u === '°' ? '^{\\circ}' : `\\text{ ${u}}`);
  // focus visuals only for keyboard focus (a click focuses SVG elements too)
  const onFocus = (el, show, hide) => {
    el.addEventListener('focus', () => { let k = true; try { k = el.matches(':focus-visible'); } catch (e) { /* old browser */ } if (k) show(); });
    el.addEventListener('blur', hide);
  };
  const button = (el, id, label) => {
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', 0); el.setAttribute('aria-label', label); el.style.cursor = 'pointer';
  };

  let classes = null;
  const cls = () => classes || (classes = {
    // several separate polylines in one path; a draw-on reveals them in order
    Lines: class extends E.PathMob {
      constructor(o) { super([[0, 0], [0, 0]], o); this.lines = []; }
      center() { let x = 0, y = 0, n = 0; for (const l of this.lines) for (const p of l) { const q = this.toScreen(p); x += q[0]; y += q[1]; n++; } return n ? [x / n, y / n] : [0, 0]; }
      draw() {
        const el = this.el, n = this.lines.length, [t0, t1] = this.partial;
        let d = '';
        const r2 = (v) => Math.round(v * 100) / 100;
        for (let i = 0; i < n; i++) {
          const a = i / n, b = (i + 1) / n, lo = Math.max(a, t0), hi = Math.min(b, t1);
          if (hi <= lo) continue;
          let sp = this.lines[i].map((p) => this.toScreen(p));
          if (lo > a || hi < b) { const L = G.pathLength(sp); sp = G.slicePath(sp, (lo - a) / (b - a) * L, (hi - a) / (b - a) * L); }
          sp.forEach((p, k) => { d += (k ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1]); });
        }
        el.setAttribute('d', d || 'M0 0');
        this.applyStyle(el);
        if (!d) el.setAttribute('opacity', 0);
      }
    },
    // a region of the family diagram filled through a mask: spec() -> { base: circle | box, keep: [circles], cut: [circles] }
    RegionFill: class extends E.Mob {
      constructor(spec, o) { super(Object.assign({ style: { stroke: 'none', width: 0, fill: TRUTH, fillOpacity: 0.25 } }, o)); this.spec = spec; }
      createEl() {
        const g = E.svgEl('g');
        this.maskId = `ch7-mask-${this.id}`;
        this.mask = E.svgEl('mask', { id: this.maskId, maskUnits: 'userSpaceOnUse', maskContentUnits: 'userSpaceOnUse', x: -20000, y: -20000, width: 40000, height: 40000 });
        const defs = E.svgEl('defs');
        defs.appendChild(this.mask);
        this.shape = E.svgEl('path', { mask: `url(#${this.maskId})` });
        g.appendChild(defs); g.appendChild(this.shape);
        return g;
      }
      draw() {
        const s = this.spec(), cam = this.scene.cam, sc = cam.s;
        const circ = (c) => { const q = cam.toScreen([c[0], c[1]]), r = c[2] * sc; return `M${q[0] - r} ${q[1]}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; };
        const boxD = (b) => { const p = cam.toScreen([b[0], b[3]]), q = cam.toScreen([b[2], b[1]]); return `M${p[0]} ${p[1]}H${q[0]}V${q[1]}H${p[0]}Z`; };
        const baseD = s.base.length === 4 ? boxD(s.base) : circ(s.base);
        const keep = s.keep || [], cut = s.cut || [];
        let m = `<rect x="-20000" y="-20000" width="40000" height="40000" fill="${keep.length ? 'black' : 'white'}"/>`;
        for (const c of keep) m += `<path d="${circ(c)}" fill="white"/>`;
        for (const c of cut) m += `<path d="${circ(c)}" fill="black"/>`;
        if (m !== this.lastMask) { this.mask.innerHTML = m; this.lastMask = m; }
        this.shape.setAttribute('d', baseD);
        this.shape.setAttribute('fill', this.style.fill);
        this.shape.setAttribute('fill-opacity', this.style.fillOpacity);
        this.el.setAttribute('opacity', this.style.opacity);
        this.el.setAttribute('pointer-events', 'none');
      }
    },
    // HUD text that wraps to a width and scales from its top-left corner (cards and readouts)
    HudText: class extends E.Label {
      constructor(htmlFn, o) { super('', Object.assign({ space: 'hud', text: true, align: 'left', valign: 'top' }, o)); this.htmlFn = htmlFn; this.boxW = o.boxW || null; }
      createEl() { const el = document.createElement('div'); el.className = 'lbl text'; this.render(el); return el; }
      render(el) {
        el = el || this.el;
        const html = this.htmlFn();
        el.style.lineHeight = '1.3';
        el.style.transformOrigin = '0 0';
        if (this.boxW) { el.style.width = this.boxW() + 'px'; el.style.whiteSpace = 'normal'; }
        if (html !== this.lastHTML) { el.innerHTML = html; this.lastHTML = html; this.leaves = null; }
      }
      draw(scene) { this.render(); super.draw(scene); }
    },
  });

  // a name (KaTeX) `gap` px from a point, on a heading (degrees, or a function returning one)
  function nameMob(scene, p, content, o = {}) {
    const size = o.size ?? 19, gap = o.gap ?? 16;
    const lab = new E.Label(content, { at: () => pt(p), size, color: o.color || WHITE, z: o.z ?? 12 });
    lab.addUpdater(() => {
      const h = (typeof o.deg === 'function' ? o.deg() : o.deg ?? 90) * RAD, ux = Math.cos(h), uy = Math.sin(h);
      const m = measureTex(lab.content, size * ui(scene)), off = gap * ui(scene) + half(m, ux, uy);
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  }

  // a draggable white handle, as W.dragPoint: an 8 px dot, a focus ring, a 26 px hit (a slider for the keyboard)
  function handleMobs(scene, P, label, dataId) {
    const ring = new E.Dot(P(), { r: 14, style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z: 41 });
    const dotM = new E.Dot(P(), { r: 8, style: { fill: WHITE, stroke: 'none' }, z: 42 });
    const hit = new E.Dot(P(), { r: 26, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 43,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': label, 'data-handle': dataId } });
    for (const m of [ring, dotM, hit]) m.addUpdater(() => { m.p = P(); });
    hit.el = hit.createEl();
    for (const k in hit.attrs) hit.el.setAttribute(k, hit.attrs[k]);
    hit.el.style.cursor = 'grab';
    onFocus(hit.el, () => ring.set({ opacity: 1 }), () => ring.set({ opacity: 0 }));
    return { ring, dot: dotM, hit, mobs: [ring, dotM, hit] };
  }
  // the handles appear: the hit and the ring at once, the dot fades in
  const showHandles = (scene, hs, isLocked) => own(scene, E.AnimGroup(hs.map((H) => E.AnimGroup([
    new E.Anim({ runTime: 0 }, { begin: (sc) => { if (!isLocked()) { if (!H.hit.scene) sc.add(H.hit); if (!H.ring.scene) sc.add(H.ring); } } }),
    new E.Anim({ runTime: 0.4 }, {
      begin: (sc) => { if (!isLocked() && !H.dot.scene) { H.dot.style.opacity = 0; sc.add(H.dot); } },
      update: (a) => { if (H.dot.scene) H.dot.style.opacity = a; },
      finish: () => { H.dot.style.opacity = 1; },
    }),
  ]))));

  // ------------------------------------------------------------ CH7.par
  function par(scene, p, q, n = 1, o = {}) {
    const st = Object.assign({ at: 0.5, len: 10, spacing: 8, color: WHITE, width: 2, z: 14, angle: 30 }, o, { n });
    const mob = new (cls().Lines)({ stroke: st.color, width: st.width, z: st.z, cap: 'round', join: 'round' });
    const geo = () => {
      const P = pt(p), Q = pt(q), u = unit(P, Q), c = lerpPt(P, Q, st.at), k = px(scene, 1);
      const a = st.angle * RAD, back = st.len * Math.cos(a) * k, side = st.len * Math.sin(a) * k, nn = [-u[1], u[0]];
      const lines = [];
      for (let i = 0; i < st.n; i++) {
        const s = (i - (st.n - 1) / 2) * st.spacing * k + back / 2;
        const tip = add(c, mul(u, s)), b = sub(tip, mul(u, back));
        lines.push([add(b, mul(nn, side)), tip, sub(b, mul(nn, side))]);
      }
      return lines;
    };
    mob.addUpdater(() => { mob.lines = geo(); });
    const M = { mob, mobs: [mob] };
    M.show = (so = {}) => own(scene, E.Create(mob, { runTime: so.runTime ?? 0.5 }));
    M.hide = () => fadeAll(scene, [mob], 0.4);
    M.set = (so = {}) => {
      if (so.n !== undefined) st.n = so.n;
      if (so.color !== undefined) { st.color = so.color; mob.style.stroke = so.color; }
      scene.requestRender();
      return M;
    };
    M.region = (pad = 0.2) => { const l = geo().flat(); return boxOf(l.length ? l : [pt(p), pt(q)], pad); };
    return M;
  }
  CH7.par = par;

  // ------------------------------------------------------------ CH7.poly
  const SEG_SET_KEYS = ['color', 'width', 'dash', 'label', 'labelColor', 'dp', 'unit', 'side', 'away', 'labelGap', 'labelAt', 'size'];
  function poly(scene, verts, o = {}) {
    if (!Array.isArray(verts) || verts.length < 3) throw new Error('CH7.poly: three or more vertices');
    const st = Object.assign({ color: WHITE, width: 2, size: 19, nameGap: 16, sides: {}, z: 10, dots: false }, o);
    const T = {};
    const pts = new Map();          // id -> { id, given, over, name, dotMob, nameMob, mobs }
    const ids = verts.map((v) => v.id);
    const segs = new Map();         // 'a|b' (sorted) -> CH5.seg
    const extras = [];              // ticks, parallel marks, shades
    const marks = [];
    const interior = new Map();     // vertex -> its first interior mark
    T.ids = ids.slice();
    const get = (id) => { const R = pts.get(id); if (!R) throw new Error(`CH7.poly: no point "${id}"`); return R; };
    const now = (id) => { const R = get(id); return (R.over || pt(R.given)).slice(); };
    const fnp = (id) => { get(id); return () => now(id); };
    T.p = fnp;
    T.pt = now;
    T.pts = () => ids.map(now);
    T.centroid = () => { const P = T.pts(); return [P.reduce((s, q) => s + q[0], 0) / P.length, P.reduce((s, q) => s + q[1], 0) / P.length]; };
    T.angle = (v) => { const i = ids.indexOf(v); if (i < 0) throw new Error(`CH7.poly: no vertex "${v}"`); return CH7.angles(T.pts())[i]; };
    T.length = (a, b) => dist(now(a), now(b));
    T.kind = () => (ids.length === 4 ? CH7.classify(T.pts()).best : ids.length === 3 ? 'triangle' : 'polygon');
    T.meet = (a, b, c, d) => { let last = now(a); return () => { const m = CH7.meet(now(a), now(b), now(c), now(d)); if (m) last = m; return last; }; };
    // heading straight out of the polygon at a vertex (the outside bisector, also at a dent)
    const outDeg = (id) => () => {
      const i = ids.indexOf(id), P = T.pts(), n = P.length, v = P[i];
      const ccw = area2(P) >= 0, ang = CH7.angles(P)[i];
      const start = headingFrom(v, ccw ? P[(i + 1) % n] : P[(i + n - 1) % n]);
      return start + ang / 2 + 180;
    };
    const awayDeg = (id) => () => headingFrom(T.centroid(), now(id));
    const addPoint = (id, p, po = {}) => {
      if (pts.has(id)) throw new Error(`CH7.poly: point "${id}" exists`);
      const R = { id, given: p, over: null, name: po.name ?? id };
      pts.set(id, R);
      const color = po.color || st.color;
      if (po.dot) {
        R.dotMob = new E.Dot(pt(p).slice(), { r: 4, style: { fill: color, stroke: 'none', width: 0 }, z: st.z + 1 });
        R.dotMob.addUpdater((m) => { m.p = now(id); });
      }
      if (R.name) R.nameMob = nameMob(scene, () => now(id), tex(R.name), { size: st.size, gap: st.nameGap, color: po.nameColor || color, z: st.z + 2, deg: po.nameDeg !== undefined ? po.nameDeg : (po.vertex ? outDeg(id) : awayDeg(id)) });
      R.mobs = [R.dotMob, R.nameMob].filter(Boolean);
      return R;
    };
    for (const v of verts) addPoint(v.id, v.p, { name: v.name ?? v.id, nameDeg: v.nameDeg, dot: !!st.dots, vertex: true });
    // split 'AB' (or a longer pair such as 'AE2') into two known point ids
    const splitKey = (k) => {
      for (let i = 1; i < k.length; i++) { const a = k.slice(0, i), b = k.slice(i); if (pts.has(a) && pts.has(b)) return [a, b]; }
      throw new Error(`CH7.poly: no segment "${k}"`);
    };
    // 'ABE' -> ['A', 'B', 'E'] (longest known id first)
    const tokens = (s) => {
      const out = [];
      let i = 0;
      while (i < s.length) {
        let j = s.length;
        while (j > i && !pts.has(s.slice(i, j))) j--;
        if (j === i) throw new Error(`CH7.poly: no point in "${s.slice(i)}"`);
        out.push(s.slice(i, j)); i = j;
      }
      return out;
    };
    const key = (a, b) => [a, b].sort().join('|');
    const mkSeg = (a, b, so = {}) => {
      const S = CH5.seg(scene, fnp(a), fnp(b), Object.assign({ color: st.color, width: st.width, z: st.z, side: 'auto', away: T.centroid, size: 17, id: a + b }, so));
      segs.set(key(a, b), S);
      return S;
    };
    const sideOpts = {};
    for (const k in st.sides) { const [a, b] = splitKey(k); sideOpts[key(a, b)] = st.sides[k]; }
    const sidePairs = ids.map((a, i) => [a, ids[(i + 1) % ids.length]]);
    const sides = sidePairs.map(([a, b]) => mkSeg(a, b, sideOpts[key(a, b)] || {}));
    T.side = (id) => {
      const [a, b] = splitKey(id);
      if (!sidePairs.some(([x, y]) => key(x, y) === key(a, b))) throw new Error(`CH7.poly: "${id}" is not a side`);
      return segs.get(key(a, b));
    };
    T.seg = (a, b, so) => {
      const S = segs.get(key(a, b));
      if (S && so) {
        const bad = Object.keys(so).filter((k) => !SEG_SET_KEYS.includes(k));
        if (bad.length) throw new Error(`CH7.poly: seg(${a}, ${b}) exists; set() cannot change ${bad.join(', ')}`);
        return S.set(so);
      }
      if (S) return S;
      get(a); get(b);
      return mkSeg(a, b, Object.assign({ z: st.z - 1 }, so || {}));
    };
    T.point = (id, p, po = {}) => {
      const R = addPoint(id, p, { name: po.name ?? id, nameDeg: po.nameDeg, dot: po.dot ?? true, color: po.color, nameColor: po.color });
      return {
        id, mobs: R.mobs, p: () => now(id),
        show: () => own(scene, E.Succession([R.dotMob && E.Create(R.dotMob, { runTime: 0.4 }), R.nameMob && E.Write(R.nameMob, { runTime: 0.5 })].filter(Boolean))),
        hide: () => fadeAll(scene, R.mobs),
      };
    };
    const ends = (id) => { const [a, b] = splitKey(id); return [fnp(a), fnp(b)]; };
    T.ticks = (id, n = 1, to = {}) => { const [a, b] = ends(id); const t = CH5.ticks(scene, a, b, n, to); extras.push(t); return t; };
    T.par = (id, n = 1, po = {}) => { const [a, b] = ends(id); const m = par(scene, a, b, n, po); extras.push(m); return m; };
    const keepMark = (m) => {
      for (const k of ['show', 'hide', 'flash']) { const f = m[k]; m[k] = (...a) => own(scene, f(...a)); }
      marks.push(m);
      return m;
    };
    // the two neighbors of a vertex, in the order whose counterclockwise sweep is the interior angle
    const interiorEnds = (v) => {
      const i = ids.indexOf(v);
      const nb = () => { const P = T.pts(), n = P.length, ccw = area2(P) >= 0, prev = P[(i + n - 1) % n], next = P[(i + 1) % n]; return ccw ? [next, prev] : [prev, next]; };
      return [() => nb()[0], () => nb()[1]];
    };
    T.mark = (v, mo = {}) => {
      if (!ids.includes(v)) throw new Error(`CH7.poly: no vertex "${v}"`);
      const [a, b] = interiorEnds(v);
      const m = keepMark(AN.arc(scene, fnp(v), a, b, Object.assign({ dir: 'ccw', right: false }, mo)));
      if (!interior.has(v)) interior.set(v, m);
      return m;
    };
    T.markAt = (v, a, b, mo = {}) => keepMark(AN.arc(scene, fnp(v), fnp(a), fnp(b), Object.assign({ dir: 'short', right: false }, mo)));
    T.right = (v, mo = {}) => T.mark(v, Object.assign({}, mo, { right: 'auto' }));
    T.shade = (list, so = {}) => {
      const L = Array.isArray(list) ? list.slice() : tokens(String(list));
      L.forEach(get);
      const m = new E.PathMob(L.map(now), { closed: true, stroke: 'none', width: 0, z: st.z - 3, style: { fill: so.color || WHITE, fillOpacity: so.opacity ?? 0.15 } });
      m.addUpdater(() => { m.pts = L.map(now); });
      const S = {
        mob: m, mobs: [m],
        show: (oo = {}) => own(scene, E.FadeIn(m, { runTime: oo.runTime ?? 0.6 })),
        hide: () => fadeAll(scene, [m]),
        set: (s2 = {}) => { if (s2.color !== undefined) m.style.fill = s2.color; if (s2.opacity !== undefined) m.style.fillOpacity = s2.opacity; scene.requestRender(); return S; },
        region: (pad = 0.2) => boxOf(L.map(now), pad),
      };
      extras.push(S);
      return S;
    };

    // pick items for CH7.pick: sides (30 px bands), angles (the wedge to 45% of the shorter side), points (24 px circles)
    T.items = (spec = {}) => {
      const out = [];
      const sideIds = spec.sides === true ? sidePairs.map(([a, b]) => a + b) : (spec.sides || []);
      const angleIds = spec.angles === true ? ids.slice() : (spec.angles || []);
      const pointIds = spec.points || [];
      const outward = (P, Q) => { const u = unit(P, Q), c = T.centroid(), m = lerpPt(P, Q, 0.5); let nn = [-u[1], u[0]]; if (dot2(nn, sub(c, m)) > 0) nn = mul(nn, -1); return nn; };
      for (const id of sideIds) {
        const [a, b] = splitKey(id), S = segs.get(key(a, b)) || T.seg(a, b);
        const P = fnp(a), Q = fnp(b);
        const band = new E.PathMob([P(), Q()], { stroke: '#000000', strokeOpacity: 0, width: 30 * ui(scene), z: 32, cap: 'butt' });
        band.addUpdater(() => { band.pts = [P(), Q()]; });
        out.push({
          id, kind: 'side', label: `side ${id}`, mob: S.line, hit: band, hitMode: 'stroke',
          focus: (on) => band.set({ stroke: on ? WHITE : '#000000', strokeOpacity: on ? 0.15 : 0 }),
          copy: (color) => {
            const c = new E.PathMob([P(), Q()], { stroke: color, width: 3.5, z: st.z + 3 });
            c.addUpdater(() => { const nn = mul(outward(P(), Q()), px(scene, 7)); c.pts = [add(P(), nn), add(Q(), nn)]; });
            return c;
          },
          markAt: () => add(lerpPt(P(), Q(), 0.5), mul(outward(P(), Q()), px(scene, 30))),
        });
      }
      for (const v of angleIds) {
        if (!ids.includes(v)) throw new Error(`CH7.poly: no vertex "${v}"`);
        const arcMob = interior.get(v) || T.mark(v);
        const [na, nb] = interiorEnds(v), V = fnp(v);
        const geo = () => {
          const c = V(), a = na(), b = nb(), k = 0.45 * Math.min(dist(c, a), dist(c, b));
          const h0 = headingFrom(c, a), sw = norm(headingFrom(c, b) - h0), steps = Math.max(4, Math.ceil(sw / 6)), out2 = [c];
          for (let i = 0; i <= steps; i++) out2.push(add(c, mul(dirOf(h0 + sw * i / steps), k)));
          return { pts: out2, mid: h0 + sw / 2 };
        };
        const wedge = new E.PathMob(geo().pts, { closed: true, stroke: 'none', width: 0, z: 31, style: { fill: '#000000', fillOpacity: 0 } });
        wedge.addUpdater(() => { wedge.pts = geo().pts; });
        out.push({
          id: v, kind: 'angle', label: `angle ${v}`, mob: arcMob, hit: wedge, hitMode: 'all',
          focus: (on) => wedge.set({ fill: on ? WHITE : '#000000', fillOpacity: on ? 0.15 : 0 }),
          copy: (color) => keepMark(AN.arc(scene, V, na, nb, { dir: 'ccw', right: false, rpx: 46, color, width: 3 })),
          markAt: () => add(V(), mul(dirOf(geo().mid), px(scene, 72))),
        });
      }
      for (const id of pointIds) {
        const R = get(id), P = fnp(id);
        let m = R.dotMob;
        if (!m) { m = new E.Dot(P(), { r: 4, style: { fill: st.color, stroke: 'none', width: 0 }, z: st.z + 1 }); m.addUpdater(() => { m.p = P(); }); }
        const hit = new E.Dot(P(), { r: 24, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, z: 33 });
        hit.addUpdater(() => { hit.p = P(); });
        out.push({
          id, kind: 'point', label: `point ${R.name || id}`, mob: m, hit, hitMode: 'all',
          focus: (on) => hit.set({ fill: on ? WHITE : '#000000', fillOpacity: on ? 0.15 : 0 }),
          copy: (color) => { const c = new E.Dot(P(), { r: 11, style: { fill: 'none', stroke: color, width: 2.5 }, z: st.z + 3 }); c.addUpdater(() => { c.p = P(); }); return c; },
          markAt: () => add(P(), [px(scene, 24), px(scene, 20)]),
        });
      }
      return out;
    };

    Object.defineProperty(T, 'mobs', { get: () => [...new Set([...segs.values()].flatMap((S) => S.mobs).concat(extras.flatMap((S) => S.mobs), [...pts.values()].flatMap((R) => R.mobs), marks))] });
    T.show = (so = {}) => {
      const rt = so.runTime ?? 0.8;
      const draw = sides.map((S) => E.AnimGroup([E.Create(S.line, { runTime: rt }), S.ticks && S.ticks.show()]));
      const names = [
        ...ids.map(get).flatMap((R) => [R.dotMob && E.FadeIn(R.dotMob, { runTime: 0.4 }), R.nameMob && E.Write(R.nameMob, { runTime: 0.6 })]),
        ...sides.map((S) => S.label.content && E.Write(S.label, { runTime: 0.6 })),
      ].filter(Boolean);
      return own(scene, E.Succession([E.LaggedStart(draw, { lagRatio: so.lag ?? 0.25 }), ...(names.length ? [E.AnimGroup(names)] : [])]));
    };
    T.hide = () => fadeAll(scene, T.mobs);
    // every vertex moves at once, along a straight line, with quintic easing
    T.morph = (to, mo = {}) => {
      const target = Array.isArray(to) ? Object.fromEntries(ids.map((id, i) => [id, to[i]])) : Object.assign({}, to);
      for (const id in target) get(id);
      let from = null;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1, rateFunc: E.rate.smooth }, {
        begin: () => { from = {}; for (const id in target) from[id] = now(id); },
        update: (a) => { for (const id in target) get(id).over = lerpPt(from[id], target[id], a); },
        finish: () => { for (const id in target) get(id).over = target[id].slice(); },
      }));
    };
    T.region = (pad = 0.6) => boxOf([...[...pts.keys()].map(now), ...[...segs.values()].flatMap((S) => S.ends())], pad);
    T._vertex = (id) => get(id);
    return T;
  }
  CH7.poly = poly;

  // ------------------------------------------------------------ CH7.card
  // a rounded rectangle as a closed hud path
  const roundRect = (x, y, w, h, r) => {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    const out = [], arc = (cx, cy, a0) => { for (let i = 0; i <= 6; i++) { const a = (a0 + 90 * i / 6) * RAD; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
    arc(x + r, y + r, 180); arc(x + w - r, y + r, 270); arc(x + w - r, y + h - r, 0); arc(x + r, y + h - r, 90);
    return out;
  };
  function card(scene, o = {}) {
    const st = Object.assign({ name: '', text: '', place: 'top' }, o);
    const narrow = () => scene.size.w < 700;
    const fs = () => st.size ?? (narrow() ? 14 : 17);
    const width = () => st.width ?? Math.min(scene.size.w - 64, 760);
    const pad = () => ({ x: 14 * ui(scene), y: 10 * ui(scene) });
    const cardHTML = (st.name ? `<div style="font-weight:700;margin-bottom:.15em">${richHTML(st.name)}</div>` : '') + `<div>${richHTML(st.text)}</div>`;
    const html = () => cardHTML;
    let pulse = 1;
    const textW = () => width() - 2 * pad().x;
    let dk = 0; // 0: in place, 1: docked
    const geo = () => {
      const w = width(), h = measureHTML(html(), fs() * ui(scene), textW()).h + 2 * pad().y, b = scene.baseInsets;
      const y0 = st.place === 'bottom' ? scene.size.h - b.bottom - 8 - h : b.top + 8;
      const s = 1 - 0.3 * dk, yd = b.top + 4;
      return { x: (scene.size.w - w * s) / 2, y: lerp(y0, yd, dk), w: w * s, h: h * s, s };
    };
    const frame = new E.PathMob([[0, 0], [1, 0], [1, 1]], { space: 'hud', closed: true, stroke: GRAY, width: 1.5, z: 50, style: { fill: '#000000', fillOpacity: 1 } });
    frame.addUpdater(() => { const g = geo(); frame.pts = roundRect(g.x, g.y, g.w, g.h, 10 * g.s); });
    const text = new (cls().HudText)(html, { size: fs(), color: WHITE, boxW: textW, at: () => { const g = geo(); return [g.x + pad().x * g.s, g.y + pad().y * g.s]; } });
    text.addUpdater(() => { text.scale = geo().s * pulse; text.size = fs(); });
    const C = { frame, text, mobs: [frame, text] };
    C.show = () => own(scene, E.Succession([E.Create(frame, { runTime: 0.6 }), E.Write(text, { runTime: 1 })]));
    C.hide = () => fadeAll(scene, C.mobs);
    C.flash = () => own(scene, E.AnimGroup([E.ShowPassingFlash(frame, { color: WHITE, runTime: 1 }), new E.Anim({ runTime: 1, rateFunc: E.rate.thereAndBack }, { update: (a) => { pulse = 1 + 0.04 * a; }, finish: () => { pulse = 1; } })]));
    C.dock = (so = {}) => own(scene, new E.Anim({ runTime: so.runTime ?? 0.8 }, { update: (a) => { dk = a; }, finish: () => { dk = 1; } }));
    C.rect = () => { const g = geo(); return [g.x, g.y, g.w, g.h]; };
    C.inset = () => {
      const g = geo(), b = scene.baseInsets;
      if (st.place === 'bottom' && dk < 1) return { bottom: Math.ceil(scene.size.h - b.bottom - g.y + 8) };
      return { top: Math.ceil(g.y + g.h + 8 - b.top) };
    };
    C.region = () => C.rect();
    return C;
  }
  CH7.card = card;

  // ------------------------------------------------------------ CH7.readout
  function readout(scene, rows, o = {}) {
    const st = Object.assign({ place: null, size: null, offset: 0 }, o);
    rows = rows.map((r) => Object.assign({}, r));
    const narrow = () => scene.size.w < 700;
    const place = () => st.place || (narrow() ? 'top' : 'top-right');
    const fs = () => st.size ?? (narrow() ? 14 : 17);
    const flashK = {};
    const byId = (id) => { const r = rows.find((x) => x.id === id); if (!r) throw new Error(`CH7.readout: no row "${id}"`); return r; };
    const dpOf = (r) => r.dp ?? (r.unit === '°' ? 0 : 1);
    const roundTo = (v, dp) => Number(fmtNum(v, dp));
    // what each row shows: { v (the number shown), dp, unit }
    const display = () => {
      const raw = {}, out = {};
      for (const r of rows) if (r.value) { const v = +r.value(), dp = dpOf(r); raw[r.id] = v; out[r.id] = { v: roundTo(v, dp), dp, unit: r.unit || '' }; }
      for (const r of rows) {
        if (!r.sum) continue;
        const first = byId(r.sum[0]), unitName = r.unit ?? (first.unit || ''), vals = r.sum.map((id) => raw[id]), s = vals.reduce((x, y) => x + y, 0);
        if (r.total !== undefined && Number.isFinite(s) && Math.abs(s - r.total) <= 0.5) {
          const whole = CH7.round(vals, r.total);
          r.sum.forEach((id, i) => { out[id] = Object.assign({}, out[id], { v: whole[i], dp: 0 }); });
          out[r.id] = { v: r.total, dp: 0, unit: unitName };
        } else { const dp = r.dp ?? dpOf(first); out[r.id] = { v: roundTo(s, dp), dp, unit: unitName }; }
      }
      return out;
    };
    const shown = () => { const d = display(), out = {}; for (const k in d) out[k] = d[k].v; return out; };
    const valueTex = (d) => (!d || !Number.isFinite(d.v) ? '\\text{–}' : fmtNum(d.v, d.dp).replace('-', '−') + unitTex(d.unit));
    const html = () => {
      const vals = display();
      let h = '<table style="border-collapse:collapse;font-size:1em">';
      for (const r of rows) {
        const k = flashK[r.id] || 1, cell = (s) => `<span style="display:inline-block;transform:scale(${k.toFixed(3)});transform-origin:50% 50%">${s}</span>`;
        const color = r.color || WHITE, rule = r.sum ? 'border-top:1px solid #888888;' : '';
        if (r.text) { h += `<tr data-row="${esc(r.id)}" style="color:${color}"><td colspan="3" style="${rule}padding:.15em 0 0 0;text-align:right">${cell(richHTML(r.text()))}</td></tr>`; continue; }
        const lab = katex.renderToString(r.label || '', { throwOnError: false, output: 'html' });
        const val = katex.renderToString(valueTex(vals[r.id]), { throwOnError: false, output: 'html' });
        h += `<tr data-row="${esc(r.id)}" style="color:${color}"><td style="${rule}text-align:right;white-space:nowrap;padding:.1em .25em 0 0">${cell(lab)}</td><td style="${rule}padding:.1em .25em 0 .25em">${cell(katex.renderToString('=', { output: 'html' }))}</td><td style="${rule}text-align:right;white-space:nowrap;padding:.1em 0 0 0">${cell(val)}</td></tr>`;
      }
      return h + '</table>';
    };
    const pos = () => {
      const b = scene.baseInsets, y = b.top + 8 + st.offset;
      return place() === 'top' ? [scene.size.w / 2, y] : [scene.size.w - b.right - 8, y];
    };
    const mob = new (cls().HudText)(html, { size: fs(), color: WHITE, at: pos });
    mob.addUpdater(() => { mob.align = place() === 'top' ? 'center' : 'right'; mob.size = fs(); });
    mob.align = place() === 'top' ? 'center' : 'right';
    const R = { mob, mobs: [mob] };
    R.show = () => own(scene, E.Write(mob, { runTime: 0.8 }));
    R.hide = () => fadeAll(scene, [mob]);
    R.flash = (id) => { byId(id); return own(scene, new E.Anim({ runTime: 0.8, rateFunc: E.rate.thereAndBack }, { update: (a) => { flashK[id] = 1 + 0.25 * a; }, finish: () => { delete flashK[id]; } })); };
    R.set = (id, fields = {}) => { Object.assign(byId(id), fields); scene.requestRender(); return R; };
    R.values = shown;
    const size = () => (mob.el && mob.scene ? { w: mob.el.offsetWidth, h: mob.el.offsetHeight } : measureHTML(html(), fs() * ui(scene)));
    R.rect = () => { const s = size(), p = pos(); return [place() === 'top' ? p[0] - s.w / 2 : p[0] - s.w, p[1], s.w, s.h]; };
    R.rowRect = (id) => {
      byId(id);
      const tr = mob.el && mob.el.querySelector(`tr[data-row="${CSS.escape(id)}"]`), sv = scene.svg.getBoundingClientRect();
      if (!tr) return null;
      const r = tr.getBoundingClientRect();
      return [r.left - sv.left, r.top - sv.top, r.width, r.height];
    };
    R.inset = () => { const s = size(); return place() === 'top' ? { top: Math.ceil(8 + st.offset + s.h + 8) } : { right: Math.ceil(8 + s.w + 8) }; };
    return R;
  }
  CH7.readout = readout;

  // ------------------------------------------------------------ CH7.pick
  function pick(scene, items, o = {}) {
    const st = Object.assign({ need: 1, markWrong: false, pickWidth: 3.5 }, o);
    const w = W.base();
    let order = [];
    const made = [];
    const info = new Map();
    const hits = [];
    for (const it of items) {
      const m = it.mob, isArc = !!(m && m.parts), isDot = m instanceof E.Dot;
      info.set(it.id, { color: isDot ? m.style.fill : m.style.stroke, width: m.style.width, added: false, isArc, isDot });
      const hm = it.hit || m;
      if (!hm.scene) scene.add(hm);
      hm.set({ hit: it.hitMode || 'all' });
      const el = hm.el;
      el.setAttribute('data-pick', it.id);
      button(el, it.id, it.label || it.id);
      el.setAttribute('aria-pressed', 'false');
      el.addEventListener('click', () => { if (!w.locked) toggle(it.id); });
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!w.locked) toggle(it.id); } });
      if (it.focus) onFocus(el, () => it.focus(true), () => it.focus(false));
      hits.push(hm);
    }
    Object.defineProperty(w, 'mobs', { get: () => [...hits, ...made] });
    const style = (it, on) => {
      const I = info.get(it.id), m = it.mob;
      if (on && !m.scene) { scene.add(m); I.added = true; }
      if (I.isArc) m.set(on ? { color: GUESS, width: st.pickWidth } : { color: I.color, width: I.width });
      else if (I.isDot) m.set({ fill: on ? GUESS : I.color });
      else m.set(on ? { stroke: GUESS, width: st.pickWidth } : { stroke: I.color, width: I.width });
      if (!on && I.added) { if (m.scene) scene.remove(m); I.added = false; }
    };
    const apply = () => {
      for (const it of items) {
        const on = order.includes(it.id);
        style(it, on);
        (it.hit || it.mob).el.setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      scene.requestRender();
    };
    const draftOf = () => (order.length === st.need ? (st.need === 1 ? order[0] : items.map((i) => i.id).filter((id) => order.includes(id))) : undefined);
    const toggle = (id) => {
      if (order.includes(id)) order = order.filter((x) => x !== id);
      else { order.push(id); while (order.length > st.need) order.shift(); }
      w.draft = draftOf();
      apply(); w.emit();
    };
    w.picked = () => order.slice();
    w.setDraft = (v) => {
      const known = new Set(items.map((i) => i.id));
      order = v === undefined || v === null ? [] : [].concat(v).filter((id) => known.has(id));
      while (order.length > st.need) order.shift();
      w.draft = draftOf();
      apply(); w.emit();
    };
    const same = (a, b) => { const x = [].concat(a ?? []).slice().sort(), y = [].concat(b ?? []).slice().sort(); return x.length === y.length && x.every((v, i) => v === y[i]); };
    w.judge = (right) => w.draft !== undefined && same(w.draft, right);
    w.reveal = (right) => {
      const R = [].concat(right ?? []), anims = [], marks = [];
      for (const it of items) {
        if (!R.includes(it.id)) continue;
        let c;
        if (it.copy) c = it.copy(TRUTH);
        else if (it.mob instanceof E.Dot) { const src = it.mob; c = new E.Dot(src.p, { r: 11, style: { fill: 'none', stroke: TRUTH, width: 2.5 }, z: (src.z || 0) + 3 }); c.addUpdater(() => { c.p = src.p; }); }
        else { const src = it.mob; c = new E.PathMob(src.pts, { stroke: TRUTH, width: st.pickWidth, z: (src.z || 0) + 3 }); c.addUpdater(() => { c.pts = src.pts; }); }
        made.push(c);
        anims.push(c.parts ? c.show() : E.Create(c, { runTime: 0.6 }));
      }
      const ok = same(order, R) && order.length > 0;
      for (const id of order) {
        const it = items.find((i) => i.id === id), good = ok;
        if (!good && !(st.markWrong && !R.includes(id))) continue;
        const at = it.markAt ? it.markAt() : (it.mob.p || it.mob.pts[0]);
        const mk = W.mark(at, good, { size: 22 });
        mk.z = 46;
        made.push(mk);
        marks.push(E.FadeIn(mk, { runTime: 0.4 }));
      }
      return own(scene, E.Succession([E.AnimGroup(anims), ...(marks.length ? [E.AnimGroup(marks)] : [])]));
    };
    // fades the reveal and the yellow, and takes the hits away (the draft stays)
    w.hide = () => {
      const a = fadeAll(scene, made.slice());
      const f = a.hooks.finish;
      a.hooks.finish = () => { if (f) f(); for (const it of items) style(it, false); w.lock(); };
      return a;
    };
    w.lock = () => {
      w.locked = true;
      for (const h of hits) { h.set({ hit: false }); if (h.el) { h.el.setAttribute('tabindex', -1); h.el.style.cursor = ''; } }
    };
    w.destroy = () => { for (const m of w.mobs) if (m.scene) m.scene.remove(m); for (const it of items) if (info.get(it.id).added && it.mob.scene) scene.remove(it.mob); };
    return w;
  }
  CH7.pick = pick;

  // ------------------------------------------------------------ explore helpers
  // move a handle toward a target: the whole step when it is allowed, else as far along it as the rule allows
  function stepper(candidate, valid) {
    return (id, from, target) => {
      const c = candidate(id, target);
      if (c && valid(c)) return c;
      let lo = 0, hi = 1, best = null;
      for (let i = 0; i < 14; i++) {
        const mid = (lo + hi) / 2, cc = candidate(id, lerpPt(from, target, mid));
        if (cc && valid(cc)) { lo = mid; best = cc; } else hi = mid;
      }
      return best;
    };
  }
  const snapPt = (p, s) => (s > 0 ? [Math.round(p[0] / s) * s, Math.round(p[1] / s) * s].map(clean) : p.slice());
  const arrowKey = (e) => ({ ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] })[e.key] || null;

  // ------------------------------------------------------------ CH7.shape
  function shape(scene, init, o = {}) {
    const order = Object.keys(init);
    if (order.length < 3 || order.length > 4) throw new Error('CH7.shape: three or four vertices');
    const st = Object.assign({ mode: 'free', bounds: null, minSide: 0.8, minAngle: 15, range: {}, snap: 0.1, poly: {} }, o);
    const mode = st.mode;
    if (mode !== 'free' && order.length !== 4) throw new Error(`CH7.shape: mode "${mode}" needs four vertices`);
    const [A, B, C, D] = order;
    const defaults = { free: order, parallelogram: [B, D], rectangle: [B, D], hinge: [D], isoTrapezoid: [D] };
    if (!defaults[mode]) throw new Error(`CH7.shape: no mode "${mode}"`);
    const handles = st.handles || defaults[mode];
    const start = {};
    for (const id of order) start[id] = init[id].slice();
    const derive = (S) => {
      if (mode === 'parallelogram' || mode === 'rectangle' || mode === 'hinge') S[C] = add(S[B], sub(S[D], S[A]));
      if (mode === 'isoTrapezoid') { const M = lerpPt(S[A], S[B], 0.5), u = unit(S[A], S[B]); S[C] = sub(S[D], mul(u, 2 * dot2(sub(S[D], M), u))); }
      return S;
    };
    derive(start);
    let cur = {};
    for (const id of order) cur[id] = start[id].slice();
    const w = W.base();
    w.locked = false;
    const P = (id) => () => cur[id];
    const sign0 = Math.sign(area2(order.map((id) => start[id]))) || 1;
    const idxA = 0;
    const angA = (S) => CH7.angles(order.map((id) => S[id]))[idxA];
    const angA0 = angA(start);
    // the rectangle's two directions and the hinge's circle, fixed at the start
    const uAB = unit(start[A], start[B]);
    const side0 = order.length === 4 ? (Math.sign(cross2(uAB, sub(start[D], start[A]))) || 1) : 1;
    const nAB = mul([-uAB[1], uAB[0]], side0);
    const rAD = order.length === 4 ? dist(start[A], start[D]) : 0;
    const range = st.range || {};
    const valid = (S) => {
      const Pp = order.map((id) => S[id]);
      if (Pp.some((p) => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) return false;
      if (st.bounds) { const [x0, y0, x1, y1] = st.bounds; if (Pp.some((p) => p[0] < x0 - 1e-9 || p[0] > x1 + 1e-9 || p[1] < y0 - 1e-9 || p[1] > y1 + 1e-9)) return false; }
      if (!CH7.convex(Pp) || Math.sign(area2(Pp)) !== sign0) return false;
      for (let i = 0; i < Pp.length; i++) if (dist(Pp[i], Pp[(i + 1) % Pp.length]) < st.minSide - 1e-9) return false;
      if (CH7.angles(Pp).some((a) => a < st.minAngle - 1e-9)) return false;
      if (mode === 'isoTrapezoid' && Math.abs(dist(S[A], S[B]) - dist(S[D], S[C])) < 0.3) return false;
      return true;
    };
    // the shape a handle at `target` would give (null when the mode cannot place it there)
    const hingeAt = (S, deg) => add(S[A], mul(dirOf(headingFrom(S[A], S[B]) + side0 * deg), rAD));
    const hingeDeg = (S, target) => {
      const [lo, hi] = range.angle || [15, 165];
      let d = norm(side0 * (headingFrom(S[A], target) - headingFrom(S[A], S[B])));
      if (d < lo || d > hi) d = gapDeg(d, lo) <= gapDeg(d, hi) ? lo : hi;
      return d;
    };
    const tRange = (rg, a0, u0) => { if (!rg) return null; const t = rg.map((v) => (v - a0) / u0); return [Math.min(...t), Math.max(...t)]; };
    const candidate = (id, target, snapDeg) => {
      const S = {};
      for (const k of order) S[k] = cur[k].slice();
      if (mode === 'rectangle' && id === B) {
        let t = dot2(sub(target, S[A]), uAB);
        const tr = Math.abs(uAB[0]) > 1e-9 ? tRange(range.B, S[A][0], uAB[0]) : tRange(range.B, S[A][1], uAB[1]);
        if (tr) t = clamp(t, tr[0], tr[1]);
        S[B] = add(S[A], mul(uAB, t));
      } else if (mode === 'rectangle' && id === D) {
        let s = dot2(sub(target, S[A]), nAB);
        const sr = Math.abs(nAB[1]) > 1e-9 ? tRange(range.D, S[A][1], nAB[1]) : tRange(range.D, S[A][0], nAB[0]);
        if (sr) s = clamp(s, sr[0], sr[1]);
        S[D] = add(S[A], mul(nAB, s));
      } else if (mode === 'hinge' && id === D) {
        let d = hingeDeg(S, target);
        if (snapDeg) d = Math.round(d * 2) / 2;
        S[D] = hingeAt(S, d);
      } else if (mode === 'isoTrapezoid' && id === D) {
        const q = target.slice();
        if (range.x) q[0] = clamp(q[0], Math.min(...range.x), Math.max(...range.x));
        if (range.y) q[1] = clamp(q[1], Math.min(...range.y), Math.max(...range.y));
        S[D] = q;
      } else S[id] = target.slice();
      return derive(S);
    };
    let travel = 0, maxTurn = 0;
    const movedSet = new Set();
    const latch = () => {
      for (const h of handles) if (dist(cur[h], start[h]) >= 0.3 - 1e-9) movedSet.add(h);
      maxTurn = Math.max(maxTurn, Math.abs(angA(cur) - angA0));
    };
    const listeners = [];
    const emit = (id) => {
      const payload = { pts: order.map((k) => cur[k].slice()), id, kind: S7.kind() };
      for (const f of listeners) f(payload);
      if (w.onChange) w.onChange(w.draft);
    };
    const accept = (S, id) => {
      travel += dist(S[id], cur[id]);
      cur = S;
      w.draft = {};
      for (const k of order) w.draft[k] = cur[k].slice();
      latch();
      scene.requestRender();
      emit(id);
    };
    const step = stepper((id, t) => candidate(id, t, false), valid);
    const moveTo = (id, target, { snap = true } = {}) => {
      const tgt = snap && mode !== 'hinge' ? snapPt(target, st.snap) : target;
      const c = candidate(id, tgt, snap && mode === 'hinge');
      const S = c && valid(c) ? c : step(id, cur[id], target);
      if (S && order.some((k) => dist(S[k], cur[k]) > 1e-12)) accept(S, id);
    };
    const S7 = w;
    S7.poly = poly(scene, order.map((id) => ({ id, p: P(id) })), Object.assign({}, st.poly));
    S7.p = (id) => { if (!order.includes(id)) throw new Error(`CH7.shape: no vertex "${id}"`); return P(id); };
    S7.pt = (id) => cur[id].slice();
    S7.pts = () => order.map((k) => cur[k].slice());
    S7.kind = () => (order.length === 3 ? 'triangle' : CH7.classify(S7.pts()).best);
    S7.moved = () => movedSet.size;
    S7.turned = () => maxTurn;
    S7.travel = () => travel;
    S7.on = (fn) => { listeners.push(fn); return S7; };
    S7.setDraft = (map) => {
      if (map === undefined || map === null) { for (const k of order) cur[k] = start[k].slice(); w.draft = undefined; }
      else { const S = {}; for (const k of order) S[k] = (map[k] || cur[k]).slice(); cur = S; w.draft = {}; for (const k of order) w.draft[k] = cur[k].slice(); latch(); }
      scene.requestRender();
      emit(null);
    };
    // handles
    const hs = handles.map((id) => {
      const H = handleMobs(scene, P(id), `Drag corner ${id}`, id);
      let grab = [0, 0];
      W.draggable(H.hit.el, {
        start: (e) => { grab = sub(cur[id], world(scene, e)); H.hit.el.style.cursor = 'grabbing'; },
        move: (e) => { if (!w.locked) moveTo(id, add(world(scene, e), grab)); },
        end: () => { H.hit.el.style.cursor = 'grab'; },
      });
      H.hit.el.addEventListener('keydown', (e) => {
        if (w.locked) return;
        const d = arrowKey(e);
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        const k = e.shiftKey ? 5 : 1;
        if (mode === 'hinge' && id === D) {
          const deg = norm(side0 * (headingFrom(cur[A], cur[D]) - headingFrom(cur[A], cur[B]))) + (d[0] || d[1]) * k;
          const [lo, hi] = range.angle || [15, 165];
          moveTo(id, hingeAt(cur, clamp(deg, lo, hi)), { snap: false });
        } else moveTo(id, add(cur[id], [d[0] * st.snap * k, d[1] * st.snap * k]));
      });
      return H;
    });
    S7.handles = hs;
    Object.defineProperty(w, 'mobs', { get: () => [...S7.poly.mobs, ...hs.flatMap((H) => H.mobs)] });
    const handleMobsAll = () => hs.flatMap((H) => H.mobs);
    S7.show = (so = {}) => own(scene, E.Succession([S7.poly.show(so), showHandles(scene, hs, () => w.locked)]));
    S7.hide = () => fadeAll(scene, w.mobs);
    S7.reset = (so = {}) => {
      let from = null;
      return own(scene, new E.Anim({ runTime: so.runTime ?? 0.8, rateFunc: E.rate.smooth }, {
        begin: () => { from = {}; for (const k of order) from[k] = cur[k].slice(); },
        update: (a) => { const S = {}; for (const k of order) S[k] = lerpPt(from[k], start[k], a); cur = S; },
        finish: () => { const S = {}; for (const k of order) S[k] = start[k].slice(); cur = S; if (w.draft !== undefined) { w.draft = {}; for (const k of order) w.draft[k] = cur[k].slice(); } },
      }));
    };
    S7.lock = () => {
      w.locked = true;
      for (const m of handleMobsAll()) if (m.scene) scene.remove(m);
      for (const H of hs) H.hit.el.setAttribute('tabindex', -1);
    };
    S7.destroy = () => { for (const m of w.mobs) if (m.scene) scene.remove(m); };
    S7.region = (pad = 0.6) => S7.poly.region(pad);
    return S7;
  }
  CH7.shape = shape;

  // ------------------------------------------------------------ CH7.cross
  function cross(scene, o = {}) {
    const locks = Object.assign({ bisect: false, perp: false, equal: false }, o.locks || {});
    const range = Object.assign({ a: [0.3, 8], b: [0.3, 8], between: [5, 175] }, o.range || {});
    const names = Object.assign({ A: 'A', B: 'B', C: 'C', D: 'D', E: 'E' }, o.names || {});
    const colors = Object.assign({ a: '#8C93F5', b: WHITE }, o.colors || {});
    const snap = o.snap ?? 0.1;
    const a0 = Object.assign({ deg: 0, ea: 3, ec: 3 }, o.a || {}), b0 = Object.assign({ deg: 90, eb: 2, ed: 2 }, o.b || {});
    const fix = (S) => {
      if (locks.bisect) { S.ec = S.ea; S.ed = S.eb; }
      if (locks.perp) S.deg.b = S.deg.a + 90;
      return S;
    };
    const start = fix({ E: (o.at || [0, 0]).slice(), deg: { a: a0.deg, b: b0.deg }, ea: a0.ea, ec: a0.ec, eb: b0.eb, ed: b0.ed });
    if (locks.equal) { const k = (start.ea + start.ec) / (start.eb + start.ed); start.eb *= k; start.ed *= k; }
    const copy = (S) => ({ E: S.E.slice(), deg: { a: S.deg.a, b: S.deg.b }, ea: S.ea, ec: S.ec, eb: S.eb, ed: S.ed });
    let cur = copy(start);
    const ptsOf = (S) => ({
      A: add(S.E, mul(dirOf(S.deg.a), S.ea)), C: sub(S.E, mul(dirOf(S.deg.a), S.ec)),
      B: add(S.E, mul(dirOf(S.deg.b), S.eb)), D: sub(S.E, mul(dirOf(S.deg.b), S.ed)),
    });
    const P = (k) => () => (k === 'E' ? cur.E.slice() : ptsOf(cur)[k]);
    const w = W.base();
    w.locked = false;
    const X = w;
    const inR = (v, r) => v >= Math.min(...r) - 1e-9 && v <= Math.max(...r) + 1e-9;
    const valid = (S) => inR(S.ea, range.a) && inR(S.ec, range.a) && inR(S.eb, range.b) && inR(S.ed, range.b) && inR(gapDeg(S.deg.a, S.deg.b), range.between);
    const DIAG = { A: ['a', 'ea', 1], C: ['a', 'ec', -1], B: ['b', 'eb', 1], D: ['b', 'ed', -1] };
    const MIRROR = { ea: 'ec', ec: 'ea', eb: 'ed', ed: 'eb' };
    const candidate = (id, target) => {
      const S = copy(cur), [d, h, sgn] = DIAG[id], v = sub(target, S.E);
      let len;
      if (locks.perp) len = dot2(v, mul(dirOf(S.deg[d]), sgn));
      else { len = Math.hypot(v[0], v[1]); if (len > 1e-9) S.deg[d] = headingFrom([0, 0], v) + (sgn < 0 ? 180 : 0); }
      const r = range[d];
      S[h] = clamp(len, Math.min(...r), Math.max(...r));
      if (locks.bisect) S[MIRROR[h]] = S[h];
      if (locks.equal) {
        const sum = d === 'a' ? S.ea + S.ec : S.eb + S.ed;
        const [o1, o2] = d === 'a' ? ['eb', 'ed'] : ['ea', 'ec'];
        if (locks.bisect) { S[o1] = sum / 2; S[o2] = sum / 2; }
        else { const k = sum / (S[o1] + S[o2]); S[o1] *= k; S[o2] *= k; }
      }
      return S;
    };
    const step = stepper(candidate, valid);
    const handles = o.handles || (locks.bisect ? ['A', 'B'] : ['A', 'B', 'C', 'D']);
    const startPts = ptsOf(start);
    const movedSet = new Set();
    const listeners = [];
    const accept = (S) => {
      cur = S;
      w.draft = copy(cur);
      const Pp = ptsOf(cur);
      for (const k of handles) if (dist(Pp[k], startPts[k]) >= 0.3 - 1e-9) movedSet.add(k);
      scene.requestRender();
      for (const f of listeners) f(copy(cur));
      if (w.onChange) w.onChange(w.draft);
    };
    const moveTo = (id, target) => {
      const tgt = snapPt(target, snap), c = candidate(id, tgt);
      const S = c && valid(c) ? c : step(id, ptsOf(cur)[id], target);
      if (S) accept(S);
    };
    X.state = () => copy(cur);
    X.halves = () => ({ EA: cur.ea, EC: cur.ec, EB: cur.eb, ED: cur.ed });
    X.angle = () => gapDeg(cur.deg.a, cur.deg.b);
    X.quad = () => { const Q = ptsOf(cur); return [Q.A, Q.B, Q.C, Q.D]; };
    X.kind = () => CH7.classify(X.quad()).best;
    X.moved = () => movedSet.size;
    X.p = (k) => P(k);
    X.on = (fn) => { listeners.push(fn); return X; };
    X.setDraft = (S) => {
      if (S === undefined || S === null) { cur = copy(start); w.draft = undefined; }
      else { cur = copy(S); w.draft = copy(S); const Pp = ptsOf(cur); for (const k of handles) if (dist(Pp[k], startPts[k]) >= 0.3 - 1e-9) movedSet.add(k); }
      scene.requestRender();
      for (const f of listeners) f(copy(cur));
      if (w.onChange) w.onChange(w.draft);
    };
    // figure
    const diagA = CH5.seg(scene, P('A'), P('C'), { color: colors.a, z: 10, id: 'AC' });
    const diagB = CH5.seg(scene, P('B'), P('D'), { color: colors.b, z: 10, id: 'BD' });
    X.diagonals = { a: diagA, b: diagB };
    const eDot = new E.Dot(cur.E, { r: 3.5, style: { fill: WHITE, stroke: 'none', width: 0 }, z: 12 });
    eDot.addUpdater((m) => { m.p = cur.E.slice(); });
    // E's name sits in the widest gap between the four half-diagonals
    const eDeg = () => {
      const hs = [cur.deg.a, cur.deg.a + 180, cur.deg.b, cur.deg.b + 180].map(norm).sort((x, y) => x - y);
      let best = 0, at = 0;
      for (let i = 0; i < 4; i++) { const g = (i < 3 ? hs[i + 1] : hs[0] + 360) - hs[i]; if (g > best) { best = g; at = hs[i] + g / 2; } }
      return at;
    };
    const nameMobs = {};
    for (const k of ['A', 'B', 'C', 'D']) if (names[k]) nameMobs[k] = nameMob(scene, P(k), tex(names[k]), { deg: () => headingFrom(cur.E, P(k)()) });
    if (names.E) nameMobs.E = nameMob(scene, P('E'), tex(names.E), { deg: eDeg, gap: 12 });
    X.poly = o.sides ? poly(scene, ['A', 'B', 'C', 'D'].map((k) => ({ id: k, p: P(k), name: '' })), Object.assign({ color: WHITE }, o.sides === true ? {} : o.sides)) : null;
    const hs = handles.map((id) => {
      const H = handleMobs(scene, P(id), `Drag corner ${names[id] || id}`, `cross-${id}`);
      let grab = [0, 0];
      W.draggable(H.hit.el, {
        start: (e) => { grab = sub(P(id)(), world(scene, e)); },
        move: (e) => { if (!w.locked) moveTo(id, add(world(scene, e), grab)); },
      });
      H.hit.el.addEventListener('keydown', (e) => {
        if (w.locked) return;
        const d = arrowKey(e);
        if (!d) return;
        e.preventDefault(); e.stopPropagation();
        const k = e.shiftKey ? 5 : 1;
        moveTo(id, add(P(id)(), [d[0] * snap * k, d[1] * snap * k]));
      });
      return H;
    });
    X.handles = hs;
    const figMobs = () => [...diagA.mobs, ...diagB.mobs, eDot, ...Object.values(nameMobs), ...(X.poly ? X.poly.mobs : [])];
    Object.defineProperty(w, 'mobs', { get: () => [...figMobs(), ...hs.flatMap((H) => H.mobs)] });
    X.show = () => own(scene, E.Succession([
      E.LaggedStart([diagA.show(), diagB.show()], { lagRatio: 0.4 }),
      E.AnimGroup([E.FadeIn(eDot, { runTime: 0.3 }), ...Object.values(nameMobs).map((m) => E.Write(m, { runTime: 0.5 }))]),
      showHandles(scene, hs, () => w.locked),
    ]));
    X.showSides = (so = {}) => (X.poly ? X.poly.show(so) : own(scene, E.Wait(0)));
    X.hide = () => fadeAll(scene, w.mobs);
    X.reset = (so = {}) => {
      let from = null;
      return own(scene, new E.Anim({ runTime: so.runTime ?? 0.8, rateFunc: E.rate.smooth }, {
        begin: () => { from = copy(cur); },
        update: (t) => {
          const turn = (x, y) => x + (((y - x) % 360) + 540) % 360 - 180;
          cur = { E: lerpPt(from.E, start.E, t), deg: { a: lerp(from.deg.a, turn(from.deg.a, start.deg.a), t), b: lerp(from.deg.b, turn(from.deg.b, start.deg.b), t) },
            ea: lerp(from.ea, start.ea, t), ec: lerp(from.ec, start.ec, t), eb: lerp(from.eb, start.eb, t), ed: lerp(from.ed, start.ed, t) };
        },
        finish: () => { cur = copy(start); if (w.draft !== undefined) w.draft = copy(cur); },
      }));
    };
    X.lock = () => {
      w.locked = true;
      for (const H of hs) { for (const m of H.mobs) if (m.scene) scene.remove(m); H.hit.el.setAttribute('tabindex', -1); }
    };
    X.destroy = () => { for (const m of w.mobs) if (m.scene) scene.remove(m); };
    X.region = (pad = 0.6) => boxOf([cur.E, ...X.quad()], pad);
    return X;
  }
  CH7.cross = cross;

  // ------------------------------------------------------------ CH7.family
  function family(scene, o = {}) {
    const lay = o.layout && o.layout !== 'auto' ? o.layout : (scene.size.w < 700 ? 'tall' : 'wide');
    const L = CH7.FAMILY[lay];
    if (!L) throw new Error(`CH7.family: no layout "${lay}"`);
    const showList = o.show || FAMILY_IDS.slice();
    const withLabels = o.labels !== false;
    const shown = new Set();
    const F = { layout: lay };
    const [bx0, by0, bx1, by1] = L.box;
    const outline = {};
    outline.quad = new E.PathMob([[bx0, by1], [bx1, by1], [bx1, by0], [bx0, by0]], { closed: true, stroke: WHITE, width: 2, z: 8, join: 'miter' });
    for (const id of ['para', 'rect', 'rhom', 'trap', 'iso']) { const c = L.circles[id]; outline[id] = new E.Arc([c[0], c[1]], c[2], 90, 450, { stroke: WHITE, width: 2, z: 8, n: 96 }); }
    const labels = {};
    for (const id of FAMILY_IDS) {
      const spec = L.labels[id];
      const base = L.size;
      const lab = new E.Label(`\\text{${spec.text}}`, { at: spec.at.slice(), size: base, color: WHITE, z: 9, align: spec.align || 'center', valign: spec.valign || 'middle' });
      lab.addUpdater(() => {
        const u = ui(scene);
        lab.dx = (spec.dx || 0) * u; lab.dy = (spec.dy || 0) * u;
        const m = measureTex(lab.content, base * u), room = spec.maxW * scene.cam.s;
        lab.size = m.w > room ? Math.max(12 / u, base * room / m.w) : base;   // drawn at size x uiScale: never below 12 px on screen
      });
      labels[id] = lab;
    }
    const regionMobs = (id) => [outline[id], withLabels ? labels[id] : null].filter(Boolean);
    const shades = new Map();
    const made = [];
    Object.defineProperty(F, 'mobs', { get: () => [...Object.values(outline), ...Object.values(labels), ...shades.values(), ...made].filter((m) => m) });
    F.shown = () => [...shown];
    F.anchor = (id) => { if (!L.anchors[id]) throw new Error(`CH7.family: no region "${id}"`); return L.anchors[id].slice(); };
    F.region = (pad = 0.4) => [bx0 - pad, by0 - pad, bx1 + pad, by1 + pad];
    const drawOn = (id) => {
      if (!FAMILY_IDS.includes(id)) throw new Error(`CH7.family: no region "${id}"`);
      const parts = [];
      if (outline[id]) parts.push(E.Create(outline[id], { runTime: id === 'quad' ? 0.9 : 0.8 }));
      if (withLabels) parts.push(E.Write(labels[id], { runTime: 0.6 }));
      return E.Succession([new E.Anim({ runTime: 0 }, { begin: () => shown.add(id) }), ...parts]);
    };
    F.show = (ids) => own(scene, E.Succession((ids || showList).map(drawOn)));
    F.add = (id) => own(scene, drawOn(id));
    F.hide = () => {
      const a = fadeAll(scene, F.mobs);
      const f = a.hooks.finish;
      a.hooks.finish = () => { if (f) f(); shown.clear(); shades.clear(); };
      return a;
    };
    F.label = (id, text) => {
      const lab = labels[id];
      if (!lab) throw new Error(`CH7.family: no region "${id}"`);
      const content = /\\/.test(text) ? text : `\\text{${text}}`;
      return own(scene, E.Succession([new E.Anim({ runTime: 0 }, { begin: () => { lab.setContent(content); } }), E.Write(lab, { runTime: 0.6 })]));
    };
    // the exact region (as familyRegion draws it): its circle, minus the shown circles inside or across it
    const regionSpec = (id) => () => {
      const c = L.circles, on = (k) => shown.has(k);
      if (id === 'quad') return { base: L.box, cut: ['para', 'rect', 'rhom', 'trap', 'iso'].filter(on).map((k) => c[k]) };
      if (id === 'square') return { base: c.rect, keep: [c.rhom] };
      if (id === 'para') return { base: c.para, cut: ['rect', 'rhom'].filter(on).map((k) => c[k]) };
      if (id === 'rect') return { base: c.rect, cut: on('rhom') ? [c.rhom] : [] };
      if (id === 'rhom') return { base: c.rhom, cut: on('rect') ? [c.rect] : [] };
      if (id === 'trap') return { base: c.trap, cut: on('iso') ? [c.iso] : [] };
      return { base: c.iso };
    };
    F.shade = (id, so = {}) => {
      if (!FAMILY_IDS.includes(id)) throw new Error(`CH7.family: no region "${id}"`);
      let m = shades.get(id);
      if (!m) { m = new (cls().RegionFill)(regionSpec(id), { z: 6 }); shades.set(id, m); }
      m.style.fill = so.color || WHITE; m.style.fillOpacity = so.opacity ?? 0.2;
      return own(scene, E.FadeIn(m, { runTime: 0.6 }));
    };
    F.unshade = (id) => {
      const m = shades.get(id);
      if (!m) return own(scene, E.Wait(0));
      const a = E.FadeOut(m, { runTime: 0.5 });
      const f = a.hooks.finish;
      a.hooks.finish = () => { if (f) f(); shades.delete(id); };
      return own(scene, a);
    };
    F.choice = (co = {}) => {
      const ids = co.ids || (shown.size ? [...shown] : FAMILY_IDS.slice());
      const w = W.base();
      const hitBox = new E.PathMob([[bx0, by1], [bx1, by1], [bx1, by0], [bx0, by0]], { closed: true, stroke: 'none', width: 0, z: 30, hit: 'all', style: { fill: '#000000', fillOpacity: 0 }, attrs: { 'data-family': lay } });
      const dotM = new E.Dot([0, 0], { r: 8, style: { fill: GUESS, stroke: 'none' }, z: 45 });
      const hits = [hitBox];
      let dotAt = null;
      const place = (p) => { dotAt = p.slice(); dotM.p = p.slice(); if (!dotM.scene) scene.add(dotM); scene.requestRender(); };
      scene.add(hitBox);
      hitBox.el.style.cursor = 'pointer';
      hitBox.el.addEventListener('click', (e) => {
        if (w.locked) return;
        const p = world(scene, e), r = CH7.familyRegion(L, p, [...shown]);
        if (!r) return;
        place(p);
        if (ids.includes(r)) { w.draft = r; w.emit(); }
      });
      for (const id of ids) {
        const ring = new E.Dot(L.anchors[id], { r: 14, style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z: 46 });
        const a = new E.Dot(L.anchors[id], { r: 12, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, z: 47, hit: 'all', attrs: { 'data-region-anchor': id } });
        scene.add(a);
        button(a.el, id, id === 'iso' ? 'Isosceles trapezoids' : NAMES[id]);
        const go = () => { if (w.locked) return; place(L.anchors[id]); w.draft = id; w.emit(); };
        a.el.addEventListener('click', (e) => { e.stopPropagation(); go(); });
        a.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); go(); } });
        onFocus(a.el, () => { if (!ring.scene) scene.add(ring); ring.set({ opacity: 1 }); }, () => ring.set({ opacity: 0 }));
        hits.push(a, ring);
      }
      Object.defineProperty(w, 'mobs', { get: () => [...hits, dotM, ...made] });
      w.dot = () => (dotAt ? dotAt.slice() : null);
      w.setDraft = (id) => {
        if (id === undefined || id === null) { w.draft = undefined; dotAt = null; if (dotM.scene) scene.remove(dotM); }
        else { w.draft = id; place(F.anchor(id)); }
        scene.requestRender();
        w.emit();
      };
      w.judge = (right) => w.draft !== undefined && w.draft === right;
      w.reveal = (right) => {
        const anims = [F.shade(right, { color: TRUTH, opacity: 0.25 })];
        const ok = w.judge(right);
        if (dotAt && (ok || co.markWrong)) {
          const mk = W.mark(dotAt.slice(), ok, { size: 22, dx: 20 * ui(scene), dy: -16 * ui(scene) });
          mk.z = 46;
          made.push(mk);
          anims.push(E.FadeIn(mk, { runTime: 0.4 }));
        }
        return own(scene, E.Succession(anims));
      };
      w.lock = () => {
        w.locked = true;
        for (const h of hits) { h.set({ hit: false }); if (h.el) { h.el.setAttribute('tabindex', -1); h.el.style.cursor = ''; } }
      };
      w.hide = () => fadeAll(scene, [dotM, ...made]);
      return w;
    };
    return F;
  }
  CH7.family = family;

  root.CH7 = CH7;
  if (typeof module !== 'undefined' && module.exports) module.exports = CH7;
})(typeof window !== 'undefined' ? window : globalThis);

