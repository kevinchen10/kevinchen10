/* src/angles.js */
// Angles, rays and protractors: window.AN. Loaded after numberline.js (it uses NL.fmt and NL.snap).
// The pure helpers (AN.polar, AN.norm, AN.gap, AN.coord, AN.heading, AN.between, AN.halfRotation, AN.dms) also load in Node (module.exports).
//
// FINAL API
//   Angles are degrees. A heading is counterclockwise from +x in world units (y up). A numbering is { base, dir }: coordinate c
//   lies at heading base + dir * c. Sizes are CSS px x scene.uiScale. Idle grey #888888, the learner's guess #FFFF00, revealed
//   truth #58C4DD, check mark via W.mark; a cross only when markWrong is true. Every other color is the lesson's.
//
//   AN.polar(at, r, deg) -> [x, y]      AN.norm(deg) -> [0, 360)      AN.gap(h1, h2) -> angle in [0, 180] between two headings
//   AN.coord({ base, dir }, heading) -> coordinate in [0, 360)        AN.heading({ base, dir }, c) -> base + dir * c
//   AN.between(a, b, c) -> a < b < c or a > b > c
//   AN.halfRotation(headings) -> { base, coords } (the half-rotation that holds every heading) or null when none does
//   AN.dms(deg, { seconds = false }) -> "9°30′" (rounded to the minute, or the second, carrying 60 upward)
//
//   AN.arc(scene, v, p, q, opts) -> mob      an angle mark at v from the direction of p to the direction of q (points or functions)
//     opts { dir: 'short' | 'ccw' | 'cw', rpx (34), color (#fff), width (2.5), fill (0..1 wedge opacity), z (12),
//            right: 'auto' | true | false (a right-angle mark replaces the arc), label (KaTeX | 'measure' | (m) => KaTeX | ''),
//            labelColor, labelGap (14), size (18) }
//     mob.deg() | show(opts) Anim | hide() Anim | flash() Anim | set(opts) | mid(t = 1) -> world point | region(pad)
//
//   AN.fan(scene, opts) -> fan               rays from one vertex
//     opts { at, name, nameDeg, len (4), numbering { base, dir } (live object, shared with a protractor), z (10),
//            rays: [{ id, deg | coord, len, name, at, dot, color, width, arrow, dash, opposite }] }
//     fan.ray(id) -> { id, deg(), coord(), tip(), point(t), mobs } | show({ ids, lag }) | hide() | add(ray) | remove(id) Anims
//     fan.turn(id, deg, { by, runTime }) | turnTo(id, { coord }, opts) Anims | set(id, deg) instant
//     fan.angle(a, b) | coordOf(id) | arc(a, b, opts) | sector(a, b, { r, dir }) -> hit mob | sectorPoint(a, b, t = 0.5)
//     fan.drag(id, { range | coords, snap (1), onRelease, label }) -> explore widget; on(fn) fires { id, deg, coord }; lock()
//     fan.region(pad = 0.6) | fan.mobs | fan.numbering | fan.at
//
//   AN.protractor(scene, opts) -> prot       a numbered half or full rotation of rays
//     opts { at | fan, r (4), kind: 'half' | 'full', base, dir, ticks { every 5, minor 1, label 10 }, spokes, color, numColor,
//            size, id ('prot'), z (8) }
//     prot.state() | set({ at, base, dir }) | coord(heading) | heading(c) | point(c, t) | show() | hide() | turn(dDeg) | flip()
//     prot.moveTo({ at, base, dir }) | readout(fan, ids, { color }) -> group (values(), show(), hide()) | rotate({ snap, bounds,
//     onRelease }) -> explore widget | marker(opts) -> AN.rayGuess | region(pad) | on(fn)
//
//   AN.rayGuess(scene, opts) -> guess widget  the learner sets a direction by tapping or dragging
//     opts { at, base, dir, range [0, 180], snap 1, start, r 4, hit [0.25, 1.15], readout true, fmt, arc false, id 'g', label }
//     draft = the snapped value; reveal(truth | [lo, hi], { tol, markWrong, open, label }) Anim; judge() -> 'right' | 'wrong' | undefined
//     DOM: the sector's hit path data-track="<id>"; the tip handle data-marker="<id>" (role slider, aria-valuenow).
(function (root) {
  const AN = {};
  const RAD = Math.PI / 180;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };

  // ------------------------------------------------------------ pure helpers
  AN.polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  AN.norm = (deg) => { let d = ((deg % 360) + 360) % 360; if (d > 360 - 1e-9) d = 0; return clean(d); };
  AN.gap = (h1, h2) => { const d = AN.norm(h1 - h2); return clean(d > 180 ? 360 - d : d); };
  AN.coord = (num, heading) => AN.norm((num.dir || 1) * (heading - (num.base || 0)));
  AN.heading = (num, c) => clean((num.base || 0) + (num.dir || 1) * c);
  AN.between = (a, b, c) => (a < b && b < c) || (a > b && b > c);
  AN.halfRotation = (headings) => {
    const n = headings.length;
    if (!n) return null;
    const sorted = headings.map((h) => AN.norm(h)).sort((a, b) => a - b);
    let best = -1, bestAt = 0;
    for (let i = 0; i < n; i++) {
      const next = i + 1 < n ? sorted[i + 1] : sorted[0] + 360;
      const g = next - sorted[i];
      if (g > best + 1e-9) { best = g; bestAt = (i + 1) % n; }
    }
    if (best < 180 - 1e-9) return null;
    const base = sorted[bestAt];
    return { base, coords: headings.map((h) => AN.norm(h - base)) };
  };
  AN.dms = (deg, o = {}) => {
    const neg = deg < 0, unit = o.seconds ? 3600 : 60;
    let t = Math.round(Math.abs(deg) * unit + 1e-9);
    const d = Math.floor(t / unit); t -= d * unit;
    const sign = neg && (d || t) ? '−' : '';
    if (!o.seconds) return `${sign}${d}°${t}′`;
    const m = Math.floor(t / 60), s = t - m * 60;
    return `${sign}${d}°${m}′${s}″`;
  };
  const wrapSigned = (d) => { const x = ((d % 360) + 540) % 360 - 180; return x === -180 ? 180 : x; }; // (-180, 180]

  // ------------------------------------------------------------ shared browser parts
  let classes = null;
  const cls = () => classes || (classes = {
    // a label whose visibility (0..1) is driven by the figure, on top of its own opacity; it may sit on a black box
    VLabel: class extends E.Label {
      constructor(c, o) { super(c, o); this.vis = 1; this.box = !!(o && o.box); }
      createEl() { const el = super.createEl(); if (this.box) { el.style.background = '#000000'; el.style.padding = '0 3px'; } return el; }
      draw(sc) { super.draw(sc); this.el.style.opacity = this.style.opacity * this.vis; }
    },
    // several separate segments in one path; a draw-on reveals them in order
    Segs: class extends E.PathMob {
      constructor(o) { super([[0, 0], [0, 0]], o); this.segs = []; }
      center() { let x = 0, y = 0, n = 0; for (const s of this.segs) for (const p of s) { const q = this.toScreen(p); x += q[0]; y += q[1]; n++; } return n ? [x / n, y / n] : [0, 0]; }
      draw() {
        const el = this.el, n = this.segs.length, [t0, t1] = this.partial;
        let d = '';
        for (let i = 0; i < n; i++) {
          const a = i / n, b = (i + 1) / n;
          const lo = Math.max(a, t0), hi = Math.min(b, t1);
          if (hi <= lo) continue;
          const p = this.toScreen(this.segs[i][0]), q = this.toScreen(this.segs[i][1]);
          const u = (lo - a) / (b - a), v = (hi - a) / (b - a);
          d += `M${r2(lerp(p[0], q[0], u))} ${r2(lerp(p[1], q[1], u))}L${r2(lerp(p[0], q[0], v))} ${r2(lerp(p[1], q[1], v))}`;
        }
        el.setAttribute('d', d || 'M0 0');
        this.applyStyle(el);
        if (!d) el.setAttribute('opacity', 0);
      }
    },
  });
  const r2 = (v) => Math.round(v * 100) / 100;
  const texNum = (s) => String(s).replace(/,/g, '{,}');
  const texDeg = (s) => texNum(s).replace(/°/g, '^{\\circ}');
  const fmt = (c) => (typeof NL !== 'undefined' ? NL : require('./numberline.js')).fmt(c);
  const snapTo = (v, step, range) => (typeof NL !== 'undefined' ? NL : require('./numberline.js')).snap(v, step, range);
  const sizeCache = new Map();
  // size of a KaTeX label in px, cached by content and size
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) sizeCache.set(key, W.measure(content, { tex: true, size }));
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2; // how far a box reaches along a direction
  const world = (scene, e) => scene.cam.toWorld(W.local(scene, e));
  const headingFrom = (at, p) => Math.atan2(p[1] - at[1], p[0] - at[0]) / RAD;
  // arc points at world radius r from heading a through a signed sweep
  const arcPts = (c, r, a, sweep, step = 3) => {
    const n = Math.max(4, Math.ceil(Math.abs(sweep) / step)), pts = [];
    for (let i = 0; i <= n; i++) pts.push(AN.polar(c, r, a + sweep * i / n));
    return pts;
  };
  // the signed sweep from heading a to heading b under a direction rule
  const sweepOf = (a, b, dir) => {
    let d = AN.norm(b - a);
    if (dir === 'ccw') return d;
    if (dir === 'cw') return d === 0 ? 0 : d - 360;
    return d > 180 ? d - 360 : d;
  };
  const keyboard = (el, w, handler) => {
    el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      if (handler(e)) { e.preventDefault(); e.stopPropagation(); }
    });
  };
  const slider = (el, label, extra = {}) => {
    el.setAttribute('role', 'slider'); el.setAttribute('tabindex', 0); el.setAttribute('aria-label', label);
    for (const k in extra) el.setAttribute(k, extra[k]);
    el.style.cursor = 'grab';
  };
  const unslider = (el) => { el.setAttribute('tabindex', -1); el.removeAttribute('role'); el.style.cursor = ''; };
  const focusRing = (el, ring) => { el.addEventListener('focus', () => ring.set({ opacity: 1 })); el.addEventListener('blur', () => ring.set({ opacity: 0 })); };
  // a mob owns other mobs: they join and leave the scene with it
  function adopt(mob, kids) {
    const m0 = mob.mount.bind(mob), u0 = mob.unmount.bind(mob);
    mob.mount = (sc) => { m0(sc); for (const k of kids()) if (k && !k.scene) sc.add(k); };
    mob.unmount = () => { for (const k of kids()) if (k && k.scene) k.scene.remove(k); u0(); };
  }

  // ------------------------------------------------------------ AN.arc
  function arc(scene, v, p, q, o = {}) {
    const { PathMob, Create, Write, FadeIn, FadeOut, Indicate, AnimGroup, Succession } = E;
    const { VLabel } = cls();
    const ui = scene.uiScale || 1;
    const st = Object.assign({ dir: 'short', rpx: 34, color: '#ffffff', width: 2.5, fill: 0, z: 12, right: 'auto', label: '', labelColor: null, labelGap: 14, size: 18 }, o);
    const pt = (x) => (typeof x === 'function' ? x() : x);
    const geo = () => { const V = pt(v), a = headingFrom(V, pt(p)), b = headingFrom(V, pt(q)); return { V, a, b, sweep: sweepOf(a, b, st.dir) }; };
    const isRight = (m) => st.right === true || (st.right === 'auto' && Math.abs(m - 90) < 0.25);
    const rWorld = () => st.rpx * ui / scene.cam.s;
    const shape = () => {
      const g = geo(), r = rWorld(), m = Math.abs(g.sweep);
      if (isRight(m)) {
        const k = 0.7 * r, u1 = [Math.cos(g.a * RAD), Math.sin(g.a * RAD)], u2 = [Math.cos(g.b * RAD), Math.sin(g.b * RAD)];
        const A = [g.V[0] + k * u1[0], g.V[1] + k * u1[1]], B = [A[0] + k * u2[0], A[1] + k * u2[1]], C = [g.V[0] + k * u2[0], g.V[1] + k * u2[1]];
        return { line: [A, B, C], wedge: [g.V, A, B, C], g, m };
      }
      const line = arcPts(g.V, r, g.a, g.sweep);
      return { line, wedge: [g.V, ...line], g, m };
    };
    const mob = new PathMob([[0, 0], [0, 0]], { stroke: st.color, width: st.width, z: st.z, cap: 'butt' });
    const wedge = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: st.z - 1, style: { fill: st.color, fillOpacity: st.fill } });
    const lab = new VLabel('', { at: () => geo().V, size: st.size, color: st.labelColor || st.color, z: st.z + 1 });
    let lastLabel = null, lastExt = null;
    mob.addUpdater(() => { const s = shape(); mob.pts = s.line; wedge.pts = s.wedge; });
    lab.addUpdater(() => {
      const s = shape(), L = st.label;
      const content = L === 'measure' ? texNum(fmt(Math.round(s.m * 1000) / 1000)) + '^{\\circ}' : typeof L === 'function' ? L(s.m) : (L || '');
      if (content !== lastLabel) { lastLabel = content; lab.setContent(content); lastExt = content ? measureTex(content, st.size * ui) : { w: 0, h: 0 }; }
      const hm = (s.g.a + s.g.sweep / 2) * RAD, ux = Math.cos(hm), uy = Math.sin(hm);
      const dist = st.rpx * ui + st.labelGap * ui + half(lastExt, ux, uy);
      lab.dx = ux * dist; lab.dy = -uy * dist;
      lab.color = st.labelColor || st.color;
      lab.vis = content && mob.partial[1] > 0.999 ? 1 : 0;
    });
    adopt(mob, () => [wedge, lab]);
    mob.parts = { wedge, label: lab };
    mob.deg = () => Math.abs(geo().sweep);
    mob.show = (so = {}) => new Succession([new AnimGroup([Create(mob, { runTime: so.runTime ?? 0.7 }), ...(st.fill > 0 ? [FadeIn(wedge, { runTime: 0.7 })] : [])]), Write(lab, { runTime: 0.6 })]);
    mob.hide = () => new AnimGroup([FadeOut(mob, { runTime: 0.5 }), FadeOut(wedge, { runTime: 0.5 }), FadeOut(lab, { runTime: 0.5 })]);
    mob.flash = () => Indicate([mob, lab], { scale: 1.25 });
    // set({ ... }) changes any option of the mark; keys that belong to the mob itself (stroke, opacity, hit ...) pass straight
    // through, so W.choice can color the mark when it is picked
    const OWN = ['dir', 'rpx', 'fill', 'right', 'label', 'labelColor', 'labelGap', 'size', 'color', 'width'];
    const baseSet = E.Mob.prototype.set;
    mob.set = (so = {}) => {
      const rest = {};
      for (const k in so) { if (OWN.includes(k)) st[k] = so[k]; else rest[k] = so[k]; }
      if (so.color !== undefined) rest.stroke = so.color;
      if (so.width !== undefined) rest.width = so.width;
      wedge.style.fill = st.color; wedge.style.fillOpacity = st.fill;
      baseSet.call(mob, rest);
      scene.requestRender();
      return mob;
    };
    mob.mid = (t = 1) => { const g = geo(); return AN.polar(g.V, rWorld() * t, g.a + g.sweep / 2); };
    mob.region = (pad = 0.5) => { const g = geo(), r = rWorld() * 2.2; return [g.V[0] - r - pad, g.V[1] - r - pad, g.V[0] + r + pad, g.V[1] + r + pad]; };
    return mob;
  }
  AN.arc = arc;

  // ------------------------------------------------------------ AN.fan
  function fan(scene, o = {}) {
    const { PathMob, Dot, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession, Anim } = E;
    const { VLabel } = cls();
    const ui = scene.uiScale || 1;
    const at = (o.at || [0, 0]).slice(), z = o.z ?? 10, lenD = o.len ?? 4;
    const num = o.numbering || { base: 0, dir: 1 };
    const rays = new Map(), order = [];
    const F = {};
    const get = (id) => { const R = rays.get(id); if (!R) throw new Error(`AN.fan: no ray "${id}"`); return R; };
    const tipOf = (R) => AN.polar(at, R.len, R.deg);
    const partnerOf = (R) => (R.opposite && rays.get(R.opposite)) || [...rays.values()].find((Q) => Q.opposite === R.id) || null;
    const setDeg = (R, h) => { R.deg = h; const P = partnerOf(R); if (P) P.deg = h + 180; };
    const payload = (R) => ({ id: R.id, deg: R.deg, coord: AN.coord(num, R.deg) });

    function mkRay(spec) {
      if (rays.has(spec.id)) throw new Error(`AN.fan: ray "${spec.id}" exists`);
      const len = spec.len ?? lenD;
      const R = {
        id: spec.id, len, name: spec.name || '', color: spec.color || '#ffffff', width: spec.width ?? 2, arrow: spec.arrow !== false,
        dash: spec.dash ? (typeof spec.dash === 'string' ? spec.dash : '7 6') : null, opposite: spec.opposite,
        atDist: spec.at ?? 0.82 * len, shown: false, mobs: [],
        deg: spec.deg !== undefined ? spec.deg : AN.heading(num, spec.coord ?? 0),
      };
      R.dot = spec.dot !== undefined ? !!spec.dot : (!!R.name && R.atDist <= len + 1e-9);
      if (R.opposite && rays.get(R.opposite)) R.deg = rays.get(R.opposite).deg + 180;
      rays.set(R.id, R); order.push(R);
      R.line = new PathMob([at, tipOf(R)], { stroke: R.color, width: R.width, z, cap: 'round' });
      if (R.dash) R.line.style.dash = R.dash;
      R.line.addUpdater((m) => { m.pts = [at, tipOf(R)]; });
      R.mobs.push(R.line);
      if (R.arrow) {
        R.head = W.chevron(() => tipOf(R), () => [Math.cos(R.deg * RAD), Math.sin(R.deg * RAD)], { stroke: R.color, width: R.width, z });
        R.mobs.push(R.head);
      }
      if (R.dot) {
        R.dotMob = new Dot(AN.polar(at, R.atDist, R.deg), { r: 4, style: { fill: R.color, stroke: 'none', width: 0 }, z: z + 1 });
        R.dotMob.addUpdater((m) => { m.p = AN.polar(at, R.atDist, R.deg); });
        R.mobs.push(R.dotMob);
      }
      if (R.name) {
        R.lab = new VLabel(R.name, { at: () => AN.polar(at, R.atDist, R.deg), size: 18, color: R.color, z: z + 2 });
        R.lab.addUpdater(() => {
          const m = measureTex(R.name, 18 * ui), ux0 = Math.cos(R.deg * RAD), uy0 = Math.sin(R.deg * RAD);
          let ux, uy, off;
          if (R.atDist > R.len + 1e-9) { ux = ux0; uy = uy0; off = 8 * ui + half(m, ux, uy); }       // beyond the tip: out along the ray
          else {
            let gc = 360, gw = 360;
            for (const Q of rays.values()) { if (Q === R) continue; gc = Math.min(gc, AN.norm(Q.deg - R.deg) || 360); gw = Math.min(gw, AN.norm(R.deg - Q.deg) || 360); }
            const s = gc >= gw ? 1 : -1, hn = (R.deg + 90 * s) * RAD;
            ux = Math.cos(hn); uy = Math.sin(hn); off = 12 * ui + half(m, ux, uy);
          }
          R.lab.dx = ux * off; R.lab.dy = -uy * off;
        });
        R.mobs.push(R.lab);
      }
      return R;
    }
    for (const spec of (o.rays || [])) mkRay(spec);
    for (const R of order) if (R.opposite && rays.get(R.opposite)) R.deg = rays.get(R.opposite).deg + 180;

    // the vertex name sits in the middle of the widest gap between rays
    let vlab = null;
    if (o.name) {
      vlab = new VLabel(o.name, { at, size: 18, z: z + 2 });
      vlab.addUpdater(() => {
        let dir = o.nameDeg;
        const hs = order.map((R) => AN.norm(R.deg)).sort((a, b) => a - b);
        if (dir === undefined) {
          if (!hs.length) dir = 270;
          else {
            let best = -1; dir = hs[0] + 180;
            hs.forEach((h, i) => { const nx = i + 1 < hs.length ? hs[i + 1] : hs[0] + 360, g = nx - h; if (g > best) { best = g; dir = h + g / 2; } });
          }
        }
        const m = measureTex(o.name, 18 * ui), ux = Math.cos(dir * RAD), uy = Math.sin(dir * RAD), off = 8 * ui + half(m, ux, uy);
        vlab.dx = ux * off; vlab.dy = -uy * off;
      });
    }

    F.at = at; F.numbering = num;
    Object.defineProperty(F, 'mobs', { get: () => [...order.flatMap((R) => R.mobs), ...(vlab ? [vlab] : [])] });
    F.ray = (id) => { const R = get(id); return { id, deg: () => R.deg, coord: () => AN.coord(num, R.deg), tip: () => tipOf(R), point: (t) => AN.polar(at, t, R.deg), mobs: R.mobs }; };
    F.angle = (a, b) => AN.gap(get(a).deg, get(b).deg);
    F.coordOf = (id) => AN.coord(num, get(id).deg);

    const rayIn = (R, runTime = 0.8) => {
      R.shown = true;
      const tail = [R.head && FadeIn(R.head, { runTime: 0.4 }), R.dotMob && FadeIn(R.dotMob, { runTime: 0.4 }), R.lab && Write(R.lab, { runTime: 0.5 })].filter(Boolean);
      return new Succession([Create(R.line, { runTime }), ...(tail.length ? [new AnimGroup(tail)] : [])]);
    };
    F.show = (so = {}) => {
      const ids = so.ids || order.map((R) => R.id);
      const list = ids.map((id) => rayIn(get(id)));
      if (vlab && !vlab.scene && !so.ids) list.push(Write(vlab, { runTime: 0.6 }));
      return new LaggedStart(list, { lagRatio: so.lag ?? 0.15 });
    };
    F.hide = () => new AnimGroup(F.mobs.filter((m) => m.scene).map((m) => FadeOut(m, { runTime: 0.6 })));
    F.add = (spec) => { const R = mkRay(spec); return rayIn(R); };
    F.remove = (id) => {
      const R = get(id);
      return new AnimGroup([...R.mobs.filter((m) => m.scene).map((m) => FadeOut(m, { runTime: 0.5 })), new Anim({ runTime: 0.5 }, { finish: () => { rays.delete(id); const i = order.indexOf(R); if (i >= 0) order.splice(i, 1); } })]);
    };
    F.set = (id, deg) => { setDeg(get(id), deg); scene.requestRender(); };
    F.turn = (id, deg, to = {}) => {
      const R = get(id); let from = 0, by = 0;
      return new Anim(Object.assign({ runTime: 1.2 }, to), {
        begin: () => { from = R.deg; by = to.by !== undefined ? to.by : wrapSigned(deg - from); },
        update: (a) => { setDeg(R, from + by * a); },
        finish: () => { setDeg(R, to.by !== undefined ? from + to.by : deg); },
      });
    };
    F.turnTo = (id, spec, to = {}) => F.turn(id, AN.heading(num, spec.coord), to);
    F.arc = (a, b, ao = {}) => { const A = get(a), B = get(b); return arc(scene, at, () => AN.polar(at, 1, A.deg), () => AN.polar(at, 1, B.deg), ao); };

    const sectorGeo = (A, B, dir) => sweepOf(A.deg, B.deg, dir || 'short');
    F.sector = (a, b, so = {}) => {
      const A = get(a), B = get(b);
      const rOf = () => so.r ?? 0.6 * Math.min(A.len, B.len);
      const m = new PathMob([at, at, at], { closed: true, stroke: 'none', width: 0, z: z - 1, hit: 'all', attrs: { 'data-sector': `${a}-${b}` }, style: { fill: '#000000', fillOpacity: 0 } });
      m.addUpdater(() => { m.pts = [at, ...arcPts(at, rOf(), A.deg, sectorGeo(A, B, so.dir), 4)]; });
      return m;
    };
    F.sectorPoint = (a, b, t = 0.5, so = {}) => { const A = get(a), B = get(b); return AN.polar(at, t * Math.min(A.len, B.len), A.deg + sectorGeo(A, B, so.dir) / 2); };

    F.drag = (id, d = {}) => {
      const R = get(id), w = W.base();
      const snap = d.snap ?? 1;
      let range = null;
      if (d.range) range = [d.range[0], d.range[1]];
      else if (d.coords) { const a = AN.heading(num, d.coords[0]), b = AN.heading(num, d.coords[1]); range = [Math.min(a, b), Math.max(a, b)]; }
      const label = d.label || `Ray ${R.name || id}: drag to turn it`;
      const band = new PathMob([at, tipOf(R)], { stroke: '#000000', strokeOpacity: 0, width: 30 * ui, hit: 'stroke', z: z + 3, cap: 'butt', attrs: { 'data-ray': id } });
      band.addUpdater((m) => { m.pts = [at, tipOf(R)]; });
      const handle = new Dot(tipOf(R), { r: 13, style: { fill: '#000000', fillOpacity: 0, stroke: '#888888', width: 1.5 }, hit: 'all', z: z + 4, attrs: { 'data-ray': id } });
      handle.addUpdater((m) => { m.p = tipOf(R); });
      const ring = new Dot(tipOf(R), { r: 17, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: z + 3 });
      ring.addUpdater((m) => { m.p = tipOf(R); });
      scene.add(band, handle, ring);
      for (const m of [band, handle]) slider(m.el, label, { 'aria-valuenow': r2(AN.coord(num, R.deg)) });
      const aria = () => { const c = String(r2(AN.coord(num, R.deg))); band.el.setAttribute('aria-valuenow', c); handle.el.setAttribute('aria-valuenow', c); };
      const fit = (h) => {
        let hh;
        if (range) {
          const m = (range[0] + range[1]) / 2;
          hh = m + wrapSigned(h - m);
          if (hh < range[0] || hh > range[1]) hh = AN.gap(h, range[0]) <= AN.gap(h, range[1]) ? range[0] : range[1];
        } else hh = h;
        hh = num.base + Math.round((hh - num.base) / snap) * snap;
        if (range) hh = Math.min(range[1], Math.max(range[0], hh));
        return range ? clean(hh) : AN.norm(hh);
      };
      const apply = (h) => { setDeg(R, h); aria(); w.draft = payload(R); scene.requestRender(); w.emit(); };
      const move = (e) => {
        if (w.locked) return;
        const p = world(scene, e);
        if (Math.hypot(p[0] - at[0], p[1] - at[1]) * scene.cam.s < 6) return;
        apply(fit(headingFrom(at, p)));
      };
      const end = () => { if (!w.locked && d.onRelease) d.onRelease(payload(R)); };
      W.draggable(band.el, { move, end });
      W.draggable(handle.el, { move, end });
      for (const m of [band, handle]) {
        keyboard(m.el, w, (e) => {
          const k = (e.shiftKey ? 5 : 1) * snap;
          let s = 0;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') s = 1; else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') s = -1; else return false;
          apply(fit(R.deg + s * num.dir * k));
          if (d.onRelease) d.onRelease(payload(R));
          return true;
        });
        focusRing(m.el, ring);
      }
      w.mobs = [band, handle, ring];
      w.lock = () => { w.locked = true; band.set({ hit: false }); handle.set({ hit: false }); unslider(band.el); unslider(handle.el); ring.set({ opacity: 0 }); };
      w.setDraft = (v) => { if (v && v.deg !== undefined) apply(v.deg); };
      return w;
    };

    F.region = (pad = 0.6) => {
      const xs = [at[0]], ys = [at[1]];
      for (const R of order) {
        for (const t of [R.len, R.name ? R.atDist : 0]) { const p = AN.polar(at, t, R.deg); xs.push(p[0]); ys.push(p[1]); }
      }
      const k = ui / scene.cam.s, ext = 26 * k;
      return [Math.min(...xs) - pad - ext, Math.min(...ys) - pad - ext, Math.max(...xs) + pad + ext, Math.max(...ys) + pad + ext];
    };
    return F;
  }
  AN.fan = fan;

  // ------------------------------------------------------------ AN.protractor
  function protractor(scene, o = {}) {
    const { PathMob, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Anim } = E;
    const { VLabel, Segs } = cls();
    const ui = scene.uiScale || 1, narrow = scene.size.w < 700;
    const f = o.fan || null;
    const st = { at: (f ? f.at : (o.at || [0, 0])).slice() };
    const num = f ? f.numbering : { base: o.base ?? 0, dir: o.dir ?? 1 };
    if (f && o.base !== undefined) num.base = o.base;
    if (f && o.dir !== undefined) num.dir = o.dir;
    const r = o.r ?? 4, kind = o.kind === 'full' ? 'full' : 'half', span = kind === 'full' ? 360 : 180;
    const tk = Object.assign({ every: 5, minor: 1, label: narrow ? 30 : 10 }, o.ticks);
    const color = o.color ?? '#888888', numColor = o.numColor ?? '#888888', id = o.id || 'prot', z = o.z ?? 8;
    const numPx = o.size ?? (narrow ? 12 : 14);
    const P = {}, listeners = [];
    const state = () => ({ at: st.at.slice(), base: num.base, dir: num.dir });
    const fire = () => { const s = state(); for (const fn of listeners) fn(s); scene.requestRender(); };
    const hd = (c) => AN.heading(num, c);
    const outerPts = () => arcPts(st.at, r, hd(0), num.dir * span, 3);

    const outline = () => {
      if (kind === 'full') return outerPts();
      return [...outerPts(), ...arcPts(st.at, 0.8 * r, hd(span), -num.dir * span, 3)];
    };
    const band = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: color, width: 1.5, z, join: 'round' });
    band.addUpdater(() => { band.pts = outline(); });
    const inner = kind === 'full' ? new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: color, width: 1.5, z }) : null;
    if (inner) inner.addUpdater(() => { inner.pts = arcPts(st.at, 0.8 * r, hd(0), num.dir * 360, 3); });
    const baseline = kind === 'half' ? new PathMob([[0, 0], [0, 0]], { stroke: color, width: 1.5, z, cap: 'butt' }) : null;
    if (baseline) baseline.addUpdater(() => { baseline.pts = [AN.polar(st.at, r, hd(0)), AN.polar(st.at, r, hd(180))]; });
    const cross = new Segs({ stroke: color, width: 1.5, z, cap: 'butt' });
    cross.addUpdater(() => { const k = 7 * ui / scene.cam.s, c = st.at; cross.segs = [[[c[0] - k, c[1]], [c[0] + k, c[1]]], [[c[0], c[1] - k], [c[0], c[1] + k]]]; });
    const ticks = new Segs({ stroke: color, width: 1.2, z, cap: 'butt' });
    ticks.addUpdater(() => {
      const pxPerDeg = r * scene.cam.s * RAD, minorOn = tk.minor > 0 && tk.minor * pxPerDeg >= 4;
      const step = minorOn ? tk.minor : tk.every, segs = [];
      for (let i = 0; i * step <= span + 1e-9; i++) {
        const c = clean(i * step);
        if (kind === 'full' && c >= 360 - 1e-9) break;
        const len = (Math.abs(c / 10 - Math.round(c / 10)) < 1e-9 ? 0.1 : Math.abs(c / 5 - Math.round(c / 5)) < 1e-9 ? 0.07 : 0.045) * r;
        const h = hd(c);
        segs.push([AN.polar(st.at, r, h), AN.polar(st.at, r - len, h)]);
      }
      ticks.segs = segs;
    });
    let spokes = null;
    if (o.spokes > 0) {
      spokes = new Segs({ stroke: '#888888', width: 1, z: z - 1, cap: 'butt', style: { opacity: 0.45 } });
      spokes.addUpdater(() => { const segs = []; for (let c = 0; c <= span + 1e-9; c += o.spokes) { if (kind === 'full' && c >= 360 - 1e-9) break; segs.push([st.at, AN.polar(st.at, 0.8 * r, hd(c))]); } spokes.segs = segs; });
    }
    const numCoords = [];
    if (Array.isArray(tk.label)) numCoords.push(...tk.label);
    else if (tk.label > 0) for (let c = 0; c <= span + 1e-9; c += tk.label) { if (kind === 'full' && c >= 360 - 1e-9) break; numCoords.push(clean(c)); }
    const nums = numCoords.map((c) => {
      const lab = new VLabel(texNum(fmt(c)), { at: () => {
        const p = AN.polar(st.at, 0.845 * r, hd(c));
        if (kind !== 'half' || (c > 1e-9 && c < span - 1e-9)) return p;
        // the end numbers sit on the base line: lift them off it, toward the inside of the half-disk
        const q = AN.polar(st.at, 1, hd(span / 2)), dx = q[0] - st.at[0], dy = q[1] - st.at[1], n = Math.hypot(dx, dy) || 1;
        const off = (0.6 * numPx + 3) * ui / scene.cam.s;
        return [p[0] + dx / n * off, p[1] + dy / n * off];
      }, size: numPx, color: numColor, z: z + 1 });
      lab.coordNum = c;
      return lab;
    });
    let numVis = 1;
    for (const lab of nums) lab.addUpdater(() => { lab.vis = numVis; });
    const made = [band, inner, baseline, cross, ticks, spokes, ...nums].filter(Boolean);
    const hitMob = () => { const h = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: z + 1, hit: 'all', attrs: { 'data-prot': id }, style: { fill: '#000000', fillOpacity: 0 } }); h.addUpdater(() => { h.pts = kind === 'full' ? [...outerPts(), ...arcPts(st.at, 0.8 * r, hd(360), -num.dir * 360, 3)] : outline(); }); return h; };

    P.mobs = made;
    P.id = id; P.numbering = num;
    P.state = state;
    P.on = (fn) => { listeners.push(fn); return P; };
    P.set = (s = {}) => { if (s.at) st.at = s.at.slice(); if (s.base !== undefined) num.base = s.base; if (s.dir !== undefined) num.dir = s.dir; fire(); };
    P.coord = (h) => AN.coord(num, h);
    P.heading = (c) => hd(c);
    P.point = (c, t = 1) => AN.polar(st.at, t * r, hd(c));
    P.show = (so = {}) => {
      const rt = so.runTime ?? 1.6;
      const list = [Create(band, { runTime: rt }), ...(inner ? [Create(inner, { runTime: rt })] : []), ...(baseline ? [Create(baseline, { runTime: rt * 0.7 })] : []), Create(cross, { runTime: 0.5 }), Create(ticks, { runTime: rt })];
      if (spokes) list.push(Create(spokes, { runTime: rt }));
      if (nums.length) list.push(new LaggedStart(nums.map((n) => Write(n, { runTime: 0.5 })), { lagRatio: 0.06 }));
      return new AnimGroup(list);
    };
    P.hide = () => new AnimGroup(made.filter((m) => m.scene).map((m) => FadeOut(m, { runTime: 0.6 })));
    P.turn = (dDeg, to = {}) => {
      let b0 = 0;
      return new Anim(Object.assign({ runTime: 1.4 }, to), {
        begin: () => { b0 = num.base; },
        update: (a) => { num.base = b0 + dDeg * a; fire(); },
        finish: () => { num.base = b0 + dDeg; fire(); },
      });
    };
    // the numbers fade, the numbering runs the other way (c becomes 180 - c), the numbers write back in
    P.flip = (to = {}) => {
      let done = false;
      const apply = () => { if (done) return; done = true; if (kind === 'half') num.base = num.base + num.dir * 180; num.dir = -num.dir; fire(); };
      return new Anim(Object.assign({ runTime: 1.2 }, to), {
        begin: () => { done = false; },
        update: (a) => { if (a < 0.5) numVis = 1 - 2 * a; else { apply(); numVis = 2 * a - 1; } scene.requestRender(); },
        finish: () => { apply(); numVis = 1; scene.requestRender(); },
      });
    };
    P.moveTo = (target = {}, to = {}) => {
      let a0 = null, b0 = 0, byB = 0, flipDir = false, tb = 0;
      return new Anim(Object.assign({ runTime: 1.6 }, to), {
        begin: () => {
          a0 = st.at.slice(); b0 = num.base; flipDir = target.dir !== undefined && target.dir !== num.dir;
          tb = target.base !== undefined ? target.base : num.base; byB = wrapSigned(tb - b0);
        },
        update: (a) => { if (target.at) st.at = [lerp(a0[0], target.at[0], a), lerp(a0[1], target.at[1], a)]; num.base = b0 + byB * a; fire(); },
        finish: () => { if (target.at) st.at = target.at.slice(); num.base = tb; if (flipDir) num.dir = target.dir; fire(); },
      });
    };
    P.readout = (fanObj, ids, ro = {}) => {
      const col = ro.color || '#5cd0b3';
      const labs = ids.map((rid) => {
        const R = fanObj.ray(rid);
        const lab = new VLabel('', { at: () => AN.polar(st.at, 0.9 * r, R.deg()), size: numPx + 2, color: col, z: z + 3, box: true });
        lab.addUpdater(() => {
          const c = AN.coord(num, R.deg()), inside = kind === 'full' || c <= 180 + 1e-6;
          lab.setContent(inside ? texNum(fmt(Math.round(c * 1000) / 1000)) : '');
          lab.vis = inside ? 1 : 0;
          if (lab.el) lab.el.style.background = inside ? '#000000' : 'transparent';
        });
        return lab;
      });
      const g = E.VGroup(labs);
      g.values = () => { const out = {}; ids.forEach((rid) => { out[rid] = Math.round(AN.coord(num, fanObj.ray(rid).deg()) * 1000) / 1000; }); return out; };
      g.show = () => new AnimGroup(labs.map((l) => FadeIn(l, { runTime: 0.5 })));
      g.hide = () => new AnimGroup(labs.filter((l) => l.scene).map((l) => FadeOut(l, { runTime: 0.4 })));
      return g;
    };
    P.rotate = (ro = {}) => {
      const w = W.base(), snap = ro.snap ?? 5;
      const hit = hitMob();
      scene.add(hit);
      const ring = new E.Dot(st.at, { r: 18, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: z + 4 });
      ring.addUpdater(() => { ring.p = AN.polar(st.at, 0.9 * r, hd(span / 2)); });
      scene.add(ring);
      slider(hit.el, ro.label || 'Protractor: drag it round', { 'aria-valuenow': String(num.base) });
      const clampB = (b) => { b = clean(Math.round(b / snap) * snap); if (ro.bounds) b = Math.max(ro.bounds[0], Math.min(ro.bounds[1], b)); return b; };
      const apply = (b) => { if (b === num.base) return; num.base = b; hit.el.setAttribute('aria-valuenow', String(b)); fire(); const s = state(); for (const fn of w.listeners) fn(s); if (w.onChange) w.onChange(w.draft); };
      let h0 = 0, hPrev = 0, cum = 0, b0 = 0;
      W.draggable(hit.el, {
        start: (e) => { const h = headingFrom(st.at, world(scene, e)); h0 = hPrev = h; cum = 0; b0 = num.base; },
        move: (e) => {
          if (w.locked) return;
          const p = world(scene, e);
          if (Math.hypot(p[0] - st.at[0], p[1] - st.at[1]) * scene.cam.s < 6) return;
          const h = headingFrom(st.at, p);
          cum += wrapSigned(h - hPrev); hPrev = h;
          apply(clampB(b0 + cum));
        },
        end: () => { if (!w.locked && ro.onRelease) ro.onRelease(state()); },
      });
      keyboard(hit.el, w, (e) => {
        const k = (e.shiftKey ? 5 : 1) * snap;
        let s = 0;
        if (e.key === 'ArrowRight') s = 1; else if (e.key === 'ArrowLeft') s = -1; else return false;
        apply(clampB(num.base + s * k));
        if (ro.onRelease) ro.onRelease(state());
        return true;
      });
      focusRing(hit.el, ring);
      w.mobs = [hit, ring];
      w.state = state;
      w.lock = () => { w.locked = true; hit.set({ hit: false }); unslider(hit.el); ring.set({ opacity: 0 }); };
      w.setDraft = (s) => { if (s && s.base !== undefined) apply(s.base); };
      return w;
    };
    P.marker = (mo = {}) => rayGuess(scene, Object.assign({ at: () => st.at, numbering: num, r, range: [0, span], id: id + '-marker', plain: true }, mo));
    P.region = (pad = 0.4) => {
      const pts = [st.at];
      for (let c = 0; c <= span; c += 15) pts.push(AN.polar(st.at, r, hd(c)));
      const k = 10 * ui / scene.cam.s;
      return [Math.min(...pts.map((p) => p[0])) - pad - k, Math.min(...pts.map((p) => p[1])) - pad - k, Math.max(...pts.map((p) => p[0])) + pad + k, Math.max(...pts.map((p) => p[1])) + pad + k];
    };
    return P;
  }
  AN.protractor = protractor;

  // ------------------------------------------------------------ AN.rayGuess
  function rayGuess(scene, o = {}) {
    const { PathMob, Dot, Create, Write, FadeIn, AnimGroup } = E;
    const { VLabel } = cls();
    const TRUTH = '#58c4dd';
    const ui = scene.uiScale || 1;
    const w = W.base();
    const num = o.numbering || { base: o.base ?? 0, dir: o.dir ?? 1 };
    const atF = typeof o.at === 'function' ? o.at : () => o.at || [0, 0];
    const range = o.range || [0, 180], snap = o.snap ?? 1, r = o.r ?? 4, hitB = o.hit || [0.25, 1.15], id = o.id || 'g', z = o.z ?? 11;
    const start = o.start ?? snapTo((range[0] + range[1]) / 2, snap, range);
    const fmtV = o.fmt || (o.plain ? (v) => fmt(v) : (v) => fmt(v) + '°');
    const label = o.label || 'Your guess: drag to set the direction';
    const cur = () => (w.draft === undefined ? start : w.draft);
    const hdg = (v) => num.base + num.dir * v;
    const tip = (v) => AN.polar(atF(), r, hdg(v));
    const GREY = '#888888', YEL = '#ffff00';

    const track = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, hit: 'all', z: z - 2, attrs: { 'data-track': id, 'aria-hidden': 'true' }, style: { fill: '#000000', fillOpacity: 0 } });
    track.addUpdater(() => {
      const c = atF(), a = hdg(range[0]), sweep = num.dir * (range[1] - range[0]);
      track.pts = [...arcPts(c, hitB[1] * r, a, sweep, 4), ...arcPts(c, hitB[0] * r, a + sweep, -sweep, 4)];
    });
    const ray = new PathMob([[0, 0], [0, 0]], { stroke: GREY, width: 2.5, z, cap: 'round' });
    ray.addUpdater(() => { ray.pts = [atF(), tip(cur())]; });
    const arcM = o.arc ? new PathMob([[0, 0], [0, 0]], { stroke: YEL, width: 2.5, z, cap: 'butt' }) : null;
    if (arcM) arcM.addUpdater(() => { arcM.pts = arcPts(atF(), 40 * ui / scene.cam.s, hdg(0), num.dir * cur(), 3); arcM.style.opacity = w.draft === undefined ? 0 : 1; });
    const ring = new Dot([0, 0], { r: 14, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: z + 1 });
    const dot = new Dot([0, 0], { r: 7, style: { fill: GREY, stroke: 'none' }, z: z + 2 });
    const hit = new Dot([0, 0], { r: 24, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: z + 3,
      attrs: { 'data-marker': id, tabindex: 0, role: 'slider', 'aria-label': label, 'aria-valuemin': range[0], 'aria-valuemax': range[1], 'aria-valuenow': start } });
    for (const m of [ring, dot, hit]) m.addUpdater(() => { m.p = tip(cur()); });
    const read = new VLabel('', { at: () => tip(cur()), size: 18, color: YEL, z: z + 2 });
    let readExt = { w: 0, h: 0 }, readTxt = null;
    read.addUpdater(() => {
      if (w.draft === undefined || o.readout === false) { read.vis = 0; return; }
      const txt = texDeg(fmtV(w.draft));
      if (txt !== readTxt) { readTxt = txt; read.setContent(txt); readExt = measureTex(txt, 18 * ui); }
      const h = hdg(w.draft) * RAD, ux = Math.cos(h), uy = Math.sin(h), off = 14 * ui + half(readExt, ux, uy);
      read.dx = ux * off; read.dy = -uy * off; read.vis = 1;
    });
    scene.add(track, ray, ...(arcM ? [arcM] : []), ring, dot, hit, read);
    w.mobs = [track, ray, ...(arcM ? [arcM] : []), ring, dot, hit, read];
    let judged = null;

    w.setDraft = (v) => {
      if (v === undefined) { w.draft = undefined; ray.set({ stroke: GREY }); dot.set({ fill: GREY }); hit.el.setAttribute('aria-valuenow', start); scene.requestRender(); w.emit(); return; }
      w.draft = snapTo(v, snap, range);
      ray.set({ stroke: YEL }); dot.set({ fill: YEL });
      hit.el.setAttribute('aria-valuenow', w.draft);
      scene.requestRender();
      w.emit();
    };
    const valueAt = (e) => {
      const c = atF(), p = world(scene, e);
      if (Math.hypot(p[0] - c[0], p[1] - c[1]) * scene.cam.s < 6) return null;
      const raw = num.dir * (headingFrom(c, p) - num.base), m = (range[0] + range[1]) / 2;
      let vv = m + wrapSigned(raw - m);
      if (vv < range[0] || vv > range[1]) vv = AN.gap(raw, range[0]) <= AN.gap(raw, range[1]) ? range[0] : range[1];
      return snapTo(vv, snap, range);
    };
    const moveTo = (e) => { if (w.locked) return; const v = valueAt(e); if (v !== null) w.setDraft(v); };
    W.draggable(track.el, { move: moveTo });
    W.draggable(hit.el, { move: moveTo });
    focusRing(hit.el, ring);
    keyboard(hit.el, w, (e) => {
      const k = (e.shiftKey ? 5 : 1) * snap;
      let v = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = w.draft === undefined ? start : w.draft + k;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = w.draft === undefined ? start : w.draft - k;
      else if (e.key === 'Home') v = range[0]; else if (e.key === 'End') v = range[1];
      if (v === null) return false;
      w.setDraft(v);
      return true;
    });
    w.lock = () => { w.locked = true; track.set({ hit: false }); hit.set({ hit: false }); unslider(hit.el); ring.set({ opacity: 0 }); };
    w.judge = () => judged || undefined;
    w.reveal = (truth, ro = {}) => {
      const tol = ro.tol ?? 0, isRange = Array.isArray(truth), made = [];
      let ok;
      if (w.draft === undefined) ok = null;
      else if (isRange) ok = ro.open ? (w.draft > Math.min(...truth) && w.draft < Math.max(...truth)) : (w.draft >= Math.min(...truth) - 1e-9 && w.draft <= Math.max(...truth) + 1e-9);
      else ok = Math.abs(w.draft - truth) <= tol + 1e-9;
      judged = ok === null ? null : (ok ? 'right' : 'wrong');
      const anims = [];
      const cLab = (v, txt, extra) => {
        const lab = new VLabel(txt, { at: () => tip(v), size: 18, color: TRUTH, z: z + 2 });
        lab.addUpdater(() => {
          const t = txt, m = measureTex(t, 18 * ui), h = hdg(v) * RAD, ux = Math.cos(h), uy = Math.sin(h);
          const off = 14 * ui + half(m, ux, uy) + extra();
          lab.dx = ux * off; lab.dy = -uy * off;
        });
        return lab;
      };
      const crowd = (v) => (w.draft !== undefined && Math.abs(w.draft - v) < 14 && !ro.noShift ? 26 * ui : 0);
      if (!isRange) {
        const t = new PathMob([[0, 0], [0, 0]], { stroke: TRUTH, width: 2.5, z: z - 1, cap: 'round' });
        t.addUpdater(() => { t.pts = [atF(), tip(truth)]; });
        const txt = ro.label !== undefined ? ro.label : texDeg(fmtV(truth));
        const lab = cLab(truth, txt, () => crowd(truth));
        made.push(t, lab);
        anims.push(Create(t, { runTime: 0.8 }), Write(lab, { runTime: 0.8 }));
      } else {
        const lo = Math.min(...truth), hi = Math.max(...truth);
        const wedge = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: TRUTH, width: 2, z: z - 1, style: { fill: TRUTH, fillOpacity: 0.18 } });
        wedge.addUpdater(() => { wedge.pts = [atF(), ...arcPts(atF(), 0.9 * r, hdg(lo), num.dir * (hi - lo), 3)]; });
        made.push(wedge);
        anims.push(Create(wedge, { runTime: 0.9 }));
        if (ro.label) {
          const lab = new VLabel(ro.label, { at: () => AN.polar(atF(), 0.55 * r, hdg((lo + hi) / 2)), size: 18, color: TRUTH, z: z + 2 });
          made.push(lab); anims.push(Write(lab, { runTime: 0.8 }));
        }
      }
      if (ok !== null && (ok || ro.markWrong)) {
        const m = W.mark(tip(w.draft), ok, { dx: 0, dy: 0 });
        m.addUpdater(() => {
          m.at = tip(w.draft);
          const hh = hdg(w.draft) * RAD, ux = Math.cos(hh), uy = Math.sin(hh), ext = measureTex(readTxt || '0', 18 * ui);
          const off = 14 * ui + 2 * half(ext, ux, uy) + 20 * ui;
          m.dx = ux * off; m.dy = -uy * off;
        });
        made.push(m); anims.push(FadeIn(m, { runTime: 0.5 }));
      }
      w.mobs.push(...made);
      return new AnimGroup(anims);
    };
    w.region = (pad = 0.5) => {
      const c = atF(), pts = [c], a = hdg(range[0]), sweep = num.dir * (range[1] - range[0]);
      for (let i = 0; i <= 12; i++) pts.push(AN.polar(c, r, a + sweep * i / 12));
      const k = 40 * ui / scene.cam.s;
      return [Math.min(...pts.map((p) => p[0])) - pad - k, Math.min(...pts.map((p) => p[1])) - pad - k, Math.max(...pts.map((p) => p[0])) + pad + k, Math.max(...pts.map((p) => p[1])) + pad + k];
    };
    return w;
  }
  AN.rayGuess = rayGuess;

  if (typeof module !== 'undefined' && module.exports) module.exports = AN;
  else root.AN = AN;
})(typeof window !== 'undefined' ? window : globalThis);

