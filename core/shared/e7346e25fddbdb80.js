/* ../shared/src/ch6.js */
// Chapter 6 widgets: window.CH6. Each Chapter 6 lesson loads this file itself, as the first entry of both "scripts" and
// "guide.scripts" in its lesson.config.json ("../shared/src/ch6.js"); it runs after the shared scripts and uses E, W, AN and G.
// The pure helpers also load in Node (module.exports).
//
// FINAL API
//   World units, y up; headings in degrees counterclockwise from +x; sizes in CSS px x scene.uiScale. Points may be [x, y] or
//   functions returning one (followed live). Every Anim ends in its final state at once when scene.instant is set. Figure objects
//   have mobs, show(opts) -> Anim, hide() -> Anim, region(pad = 0.5) -> [x0, y0, x1, y1]. Guess and explore widgets follow the base
//   contract (draft, setDraft(v), on(fn), onChange, lock(), destroy(), mobs). Colors default to white #FFFFFF; idle marks are muted
//   #888888; guess #FFFF00, truth #58C4DD; check and cross through W.mark (a cross only with markWrong).
//
//   Pure: CH6.meet(p, q, r, s) -> [x, y] | null      CH6.foot(p, a, b) -> [x, y]      CH6.dist(p, a, b) -> number
//         CH6.circleLine(c, r, p, q) -> [] | [pt] | [pt, pt] (ordered along p->q)   CH6.circles(c1, r1, c2, r2) -> points, left of c1->c2 first
//         CH6.angles3(A, B, C) -> { A, B, C } degrees    CH6.crossAngles(t, h1, h2) -> { 1: ..., 8: ... }    CH6.fmt(x) -> "1,146.2"
//
//   CH6.line(scene, p, q, { box | span: [s0, s1], color, width (2), dash (px array), arrows (true), name (KaTeX), nameAt ('end' |
//            'start' | 0..1), nameSide (1 left of p->q, -1 right), nameSize (18), z (5) })
//     -> { show({ runTime = 0.8 }), hide(), set(p, q), ends(), heading(), recolor(c) Anim, dash(pxArray | null), region(pad), mobs, path,
//          heads, label }   (the arrowheads follow path's stroke and width, so path.set({ stroke }) recolors the whole line)
//   CH6.parallelMarks(scene, p, q, n = 1, { color, at (0.5), dash }) -> { show(), hide(), set({ dash, color }), region(pad), mobs }
//   CH6.ticks(scene, p, q, n = 1, { color, at (0.5), len (10), gap (5) }) -> { show(), hide(), color(c) Anim, region(pad), mobs }
//   CH6.cross(scene, { A, B, t, h1, h2, box, names, labels, colors, rpx, size, spans, nameAt, nameSide, dash ({ l1, l2, t } for CH6.line),
//          nameSectors ({ A: 1|2, B: 7|8}: where a point's name sits; default the wider outer angle) })
//     -> { show({ ids, lag }), hide(), angle(n), angles({ ids, color, label, lag }), color(n, c), deg(n), sector(n),
//          pick({ ids, markWrong }) guess widget (reveal(right), judge()), turn('l1' | 'l2', { range, snap, handleAt, onRelease, label })
//          explore widget, setHeading(line, h), turnTo(line, h, { runTime }), meet(), meetMark({ name, from, color, text }), state(),
//          region(pad), mobs, lines }   angle(n).deg() is the angle itself (the drawn arc stops short of the lines)
//     meetMark text: (units, unrounded) -> KaTeX | [row, row, ...]; default [C: 18 units, from B]. The rows join on one line when
//          there is room, and stack under (or over) the edge arrow when the words would reach the crossing; on a phone keep each row
//          to about 80 px (12 characters), or the words shrink.
//     DOM: sectors data-angle="n" (role button, aria-label "angle n"); turn handle data-turn="l1|l2" (role slider, aria-valuenow).
//   CH6.compass(scene, { color (muted), z (6) }) -> { arc(center, r, from, to, { dir, runTime }), measure(p, q, { runTime }),
//          straightedge(p, q, { box | span, color, arrows }) -> { anim, line }, dot(p, name, { color, dir }), clear(), marks, mobs, region(pad),
//          glyph(at, r, heading) and ruler(p, q) -> { mobs, show(), hide() }: a standing compass (needle at `at`, pencil r units toward
//          heading) and a plain ruler with no marks, which stay until hidden }
//   CH6.slider(scene, a, b, { snap (0.1), start, id, name, nameSide, label, onRelease }) explore widget: draft = the point,
//          on(fn) fires { t, p }, set(p), point(), lock(). DOM data-slider="<id>" (role slider, aria-valuenow = x to 0.1).
//   CH6.triangle(scene, { pts: { id: [x, y] x 3 }, labels, color, width (2), size (18), z (6) })
//     -> { show({ lag }), hide(), pts(), set(map), morphTo(map, { runTime }), side('AB'), angle(id, opts), ticks('AB', n, opts),
//          measures(), region(pad), mobs }
//   CH6.card(ctx, { name, text }, { place ('top' | 'bottom'), insets, z (30) }) -> { show(), hide(), flash(), inset(), box(), mobs }
//   CH6.keep(ctx, items, { insets, size }) -> { show({ lag }), hide(), inset(), rows, mobs }
//     items: up to 5 of: a string ($KaTeX$ inline) | [[text, color], ...] | { row: string | parts, icon: (box) => mobs }
//
// NARROW STAGES (< 700 px wide, phones)
//   A 13-unit cross box such as [-6.5, -3.4, 6.5, 3.4] gives about 16 px per unit at 360x740: the arcs and numbers of the two crossings
//   run together, "t" sits on "A", the cross for a wrong pick lands on the other crossing, and the tap wedges are about 27x25 px. On a
//   narrow stage give CH6.cross a box about 7.2 units wide, e.g. [-3.6, -3.4, 3.6, 3.4] (about 28 px per unit, A-B about 100 px, 48 px
//   wedges), and nameSide: { t: -1 } to move "t" off "A"; in teaching mode also move l1's name (nameAt or nameSide), which meets angle 2's
//   number. In that box the turn handle stops about 3.5 units out, not handleAt: walkthrough drags start from the handle's live position.
//   The meeting point C stays outside that box for |h2| <= 30, so only the edge arrow and "never meet" appear. Triangles: pass a smaller
//   rpx or labelGap to tri.angle, or the measures of a 61 / 78.8 corner pair overlap.
(function (root) {
  const CH6 = {};
  const RAD = Math.PI / 180;
  const clean = (v) => { const r = Math.round(v * 1e9) / 1e9; return Object.is(r, -0) ? 0 : r; };
  const norm = (d) => { let x = ((d % 360) + 360) % 360; if (x > 360 - 1e-9) x = 0; return clean(x); };
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const crs = (a, b) => a[0] * b[1] - a[1] * b[0];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const len = (v) => Math.hypot(v[0], v[1]);
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  const angleAt = (v, p, q) => {
    const a = sub(p, v), b = sub(q, v), c = Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b))));
    return Math.acos(c) / RAD;
  };

  // ------------------------------------------------------------ pure helpers
  CH6.meet = (p, q, r, s) => {
    const d1 = sub(q, p), d2 = sub(s, r), c = crs(d1, d2);
    if (Math.abs(c) < 1e-9 * len(d1) * len(d2)) return null;
    const t = crs(sub(r, p), d2) / c;
    return [p[0] + t * d1[0], p[1] + t * d1[1]];
  };
  CH6.foot = (p, a, b) => {
    const ab = sub(b, a), t = dot(sub(p, a), ab) / dot(ab, ab);
    return [a[0] + t * ab[0], a[1] + t * ab[1]];
  };
  CH6.dist = (p, a, b) => Math.abs(crs(sub(b, a), sub(p, a))) / len(sub(b, a));
  CH6.circleLine = (c, r, p, q) => {
    const d = sub(q, p), L = len(d), u = [d[0] / L, d[1] / L], f = CH6.foot(c, p, q), e = len(sub(c, f));
    if (e > r + 1e-9) return [];
    if (Math.abs(e - r) <= 1e-9) return [f];
    const h = Math.sqrt(r * r - e * e);
    return [[f[0] - h * u[0], f[1] - h * u[1]], [f[0] + h * u[0], f[1] + h * u[1]]];
  };
  CH6.circles = (c1, r1, c2, r2) => {
    const v = sub(c2, c1), d = len(v);
    if (d < 1e-12 || d > r1 + r2 + 1e-9 || d < Math.abs(r1 - r2) - 1e-9) return [];
    const u = [v[0] / d, v[1] / d], a = (r1 * r1 - r2 * r2 + d * d) / (2 * d), h2 = r1 * r1 - a * a;
    const m = [c1[0] + a * u[0], c1[1] + a * u[1]];
    if (h2 <= 1e-9 * Math.max(1, r1 * r1)) return [m];
    const h = Math.sqrt(h2), n = [-u[1], u[0]];
    return [[m[0] + h * n[0], m[1] + h * n[1]], [m[0] - h * n[0], m[1] - h * n[1]]];
  };
  CH6.angles3 = (A, B, C) => ({ A: angleAt(A, B, C), B: angleAt(B, C, A), C: angleAt(C, A, B) });
  // the "up" direction of a transversal of heading t at a line of heading h: the one of t and t + 180 that points to the line's left
  const upOf = (t, h) => (norm(t - h) < 180 ? t : t + 180);
  CH6.crossAngles = (t, h1, h2) => {
    const a = norm(upOf(t, h1) - h1), b = norm(upOf(t, h2) - h2);
    return { 1: clean(180 - a), 2: a, 3: a, 4: clean(180 - a), 5: clean(180 - b), 6: b, 7: b, 8: clean(180 - b) };
  };
  // the sweep of angle k (1..4) at a crossing, counterclockwise: [from heading, to heading]
  const cornerOf = (k, t, h) => {
    const u = upOf(t, h);
    if (k === 2) return [h, u];
    if (k === 1) return [u, h + 180];
    if (k === 3) return [h + 180, u + 180];
    return [u + 180, h + 360];
  };
  CH6.fmt = (c) => {
    let r = Math.round(c * 1000) / 1000;
    if (Object.is(r, -0) || r === 0) r = 0;
    const t = Math.abs(r).toFixed(3).replace(/\.?0+$/, '');
    const [i, f] = t.split('.');
    return (r < 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : '');
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = CH6; return; }

  // ------------------------------------------------------------ browser parts
  const WHITE = '#ffffff', MUTED = '#888888', GUESS = '#ffff00', TRUTH = '#58c4dd';
  const LAVENDER = '#c08ce8';
  CH6.COLORS = { WHITE, MUTED, GUESS, TRUTH, LAVENDER, GOLD: '#f0ac5f', PINK: '#ee8fc6', PERIWINKLE: '#8c93f5', TEAL: '#5cd0b3' };
  const { Anim, AnimGroup, LaggedStart, Succession, Wait, PathMob, Dot, Label, Create, Write, FadeIn, FadeOut } = E;
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const unit = (v) => { const L = len(v) || 1; return [v[0] / L, v[1] / L]; };
  const uiOf = (scene) => scene.uiScale || 1;
  const pxW = (scene, px) => px * uiOf(scene) / scene.cam.s; // px (x uiScale) in world units
  const texNum = (s) => String(s).replace(/,/g, '{,}');
  const sizeCache = new Map();
  const extTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) sizeCache.set(key, content ? W.measure(content, { tex: true, size }) : { w: 0, h: 0 });
    return sizeCache.get(key);
  };
  const textCache = new Map();
  const extText = (content, size) => {
    const key = size + '|' + content;
    if (!textCache.has(key)) textCache.set(key, W.measure(content, { size }));
    return textCache.get(key);
  };
  const half = (e, ux, uy) => Math.abs(ux) * e.w / 2 + Math.abs(uy) * e.h / 2;
  const arcPts = (c, r, a, sweep, step = 3) => {
    const n = Math.max(4, Math.ceil(Math.abs(sweep) / step)), out = [];
    for (let i = 0; i <= n; i++) out.push(polar(c, r, a + sweep * i / n));
    return out;
  };
  const bbox = (ps, pad = 0) => {
    const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
    return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
  };
  const fadeAll = (ms, runTime = 0.5) => new AnimGroup(ms.filter((m) => m && m.scene).map((m) => (m.hide && m.parts ? m.hide() : FadeOut(m, { runTime }))));
  const call = (fn) => new Anim({ runTime: 0 }, { begin: fn });
  // a mob whose visibility (0..1) the figure drives, on top of its own opacity (which FadeIn and FadeOut own)
  function gated(mob) {
    mob.vis = 1;
    const d0 = mob.draw.bind(mob);
    mob.draw = (sc) => {
      d0(sc);
      if (mob.vis >= 1 || !mob.el) return;
      if (mob instanceof Label) mob.el.style.opacity = mob.style.opacity * mob.vis;
      else mob.el.setAttribute('opacity', mob.style.opacity * mob.vis);
    };
    return mob;
  }
  // a KaTeX label pushed off its point along a world direction (a unit vector or a function returning one), gapPx beyond its own half size
  function pushOff(lab, dirFn, gapPx) {
    lab.addUpdater((m, sc) => {
      const ui = uiOf(sc), [ux, uy] = typeof dirFn === 'function' ? dirFn() : dirFn;
      const e = extTex(m.content, m.size * ui), off = gapPx * ui + half(e, ux, uy);
      m.dx = ux * off; m.dy = -uy * off;
    });
    return lab;
  }
  const focusRing = (el, ring) => { el.addEventListener('focus', () => ring.set({ opacity: 1 })); el.addEventListener('blur', () => ring.set({ opacity: 0 })); };
  const keyboard = (el, w, fn) => el.addEventListener('keydown', (e) => { if (w.locked) return; if (fn(e)) { e.preventDefault(); e.stopPropagation(); } });
  const unslider = (el) => { el.setAttribute('tabindex', -1); el.removeAttribute('role'); el.style.cursor = ''; };
  // an explore widget's emit: listeners get a payload, the player's onChange gets the draft
  const emitWith = (w, payload) => () => { const p = payload(); for (const f of w.listeners) f(p); if (w.onChange) w.onChange(w.draft); };
  const handleMobs = (z, attrs) => {
    const ring = new Dot([0, 0], { r: 14, style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z });
    const knob = new Dot([0, 0], { r: 8, style: { fill: WHITE, stroke: 'none' }, z: z + 1 });
    const hit = new Dot([0, 0], { r: 26, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: z + 2, attrs: Object.assign({ tabindex: 0, role: 'slider' }, attrs) });
    return { ring, knob, hit };
  };

  // ------------------------------------------------------------ CH6.line
  CH6.line = function (scene, p, q, o = {}) {
    const st = { p, q, box: o.box || null, span: o.span || null, dash: o.dash || null };
    if (!st.box && !st.span) throw new Error('CH6.line: give a box or a span');
    const color = o.color || WHITE, width = o.width ?? 2, z = o.z ?? 5, arrows = o.arrows !== false;
    const dir = () => unit(sub(pt(st.q), pt(st.p)));
    const ends = () => {
      const P = pt(st.p), u = dir();
      if (st.span) return [polar(P, st.span[0], Math.atan2(u[1], u[0]) / RAD), polar(P, st.span[1], Math.atan2(u[1], u[0]) / RAD)];
      const c = G.clipLine(P, pt(st.q), st.box);
      return c || [P, P];
    };
    const path = new PathMob([[0, 0], [0, 0]], { stroke: color, width, z, cap: 'round' });
    path.addUpdater((m, sc) => { m.pts = ends(); m.style.dash = st.dash ? st.dash.map((v) => v * uiOf(sc)).join(' ') : null; });
    const heads = arrows ? [
      W.chevron(() => ends()[0], () => { const u = dir(); return [-u[0], -u[1]]; }, { stroke: color, width, z }),
      W.chevron(() => ends()[1], dir, { stroke: color, width, z }),
    ] : [];
    // the arrowheads follow the path's stroke and width, so path.set({ stroke }) (as W.choice does) recolors the whole line
    for (const hd of heads) hd.addUpdater((m) => { m.style.stroke = path.style.stroke; m.style.width = path.style.width; });
    let label = null;
    if (o.name) {
      const side = o.nameSide ?? 1;
      label = new Label(o.name, { at: () => {
        const [e0, e1] = ends(), u = dir(), at = o.nameAt ?? 'end';
        if (typeof at === 'number') return [lerp(e0[0], e1[0], at), lerp(e0[1], e1[1], at)];
        const e = extTex(o.name, (o.nameSize ?? 18) * uiOf(scene)), back = pxW(scene, 16) + half(e, u[0], u[1]) / scene.cam.s;
        return at === 'start' ? [e0[0] + back * u[0], e0[1] + back * u[1]] : [e1[0] - back * u[0], e1[1] - back * u[1]];
      }, size: o.nameSize ?? 18, color, z: z + 1 });
      pushOff(label, () => { const u = dir(); return [-u[1] * side, u[0] * side]; }, 10);
    }
    const mobs = [path, ...heads, ...(label ? [label] : [])];
    const L = { path, heads, label, mobs };
    L.show = (so = {}) => {
      const rt = so.runTime ?? 0.8;
      const draw = new AnimGroup([
        Create(path, { runTime: rt }),
        ...(heads.length ? [FadeIn(heads[0], { runTime: 0.25 }), new Succession([Wait(rt * 0.85), FadeIn(heads[1], { runTime: 0.25 })])] : []),
      ]);
      return label ? new Succession([draw, Write(label, { runTime: 0.5 })]) : draw;
    };
    L.hide = () => fadeAll(mobs);
    L.set = (p2, q2) => { st.p = p2; st.q = q2; scene.requestRender(); return L; };
    L.ends = ends;
    L.dash = (d) => { st.dash = d || null; scene.requestRender(); return L; };
    L.heading = () => G.heading(pt(st.p), pt(st.q));
    L.recolor = (c, ro = {}) => {
      let from = null;
      return new Anim({ runTime: ro.runTime ?? 0.5 }, {
        begin: () => { from = path.style.stroke; },
        update: (a) => { const k = E.lerpColor(from, c, a); for (const m of [path, ...heads]) m.set({ stroke: k }); if (label) label.color = k; },
      });
    };
    L.region = (pad = 0.5) => bbox(ends(), pad);
    return L;
  };

  // ------------------------------------------------------------ CH6.parallelMarks
  CH6.parallelMarks = function (scene, p, q, n = 1, o = {}) {
    let color = o.color || WHITE, dashed = !!o.dash;
    const at = o.at ?? 0.5, z = o.z ?? 7;
    const geo = () => { const P = pt(p), Q = pt(q), u = unit(sub(Q, P)); return { u, c: [lerp(P[0], Q[0], at), lerp(P[1], Q[1], at)] }; };
    // 10 px chevrons reach back about 8.8 px from their tips; the group is centered on the point
    const tip = (i) => { const g = geo(), s = pxW(scene, (i - (n - 1) / 2) * 7 + 4.4); return [g.c[0] + s * g.u[0], g.c[1] + s * g.u[1]]; };
    const mobs = [];
    for (let i = 0; i < n; i++) {
      const m = W.chevron(() => tip(i), () => geo().u, { stroke: color, width: 2, z });
      m.addUpdater((mm, sc) => { mm.style.dash = dashed ? `${2.5 * uiOf(sc)} ${2 * uiOf(sc)}` : null; mm.style.stroke = color; });
      mobs.push(m);
    }
    return {
      mobs,
      show: () => new AnimGroup(mobs.map((m) => FadeIn(m, { runTime: 0.4 }))),
      hide: () => fadeAll(mobs),
      set(so = {}) { if (so.dash !== undefined) dashed = !!so.dash; if (so.color) color = so.color; scene.requestRender(); return this; },
      region: (pad = 0.5) => bbox(mobs.map((_, i) => tip(i)), pad),
    };
  };

  // ------------------------------------------------------------ CH6.ticks
  CH6.ticks = function (scene, p, q, n = 1, o = {}) {
    const at = o.at ?? 0.5, tl = o.len ?? 10, gap = o.gap ?? 5, z = o.z ?? 7;
    const mobs = [];
    for (let i = 0; i < n; i++) {
      const m = new PathMob([[0, 0], [0, 0]], { stroke: o.color || WHITE, width: 2, z, cap: 'round' });
      m.addUpdater(() => {
        const P = pt(p), Q = pt(q), u = unit(sub(Q, P)), nn = [-u[1], u[0]];
        const s = pxW(scene, (i - (n - 1) / 2) * gap), h = pxW(scene, tl / 2);
        const c = [lerp(P[0], Q[0], at) + s * u[0], lerp(P[1], Q[1], at) + s * u[1]];
        m.pts = [[c[0] - h * nn[0], c[1] - h * nn[1]], [c[0] + h * nn[0], c[1] + h * nn[1]]];
      });
      mobs.push(m);
    }
    return {
      mobs,
      show: () => new AnimGroup(mobs.map((m) => Create(m, { runTime: 0.4 }))),
      hide: () => fadeAll(mobs),
      color: (c, co = {}) => E.Transform(mobs, { stroke: c }, { runTime: co.runTime ?? 0.5 }),
      region: (pad = 0.5) => { const P = pt(p), Q = pt(q); return bbox([P, Q], pad); },
    };
  };

  // ------------------------------------------------------------ CH6.cross
  CH6.cross = function (scene, o = {}) {
    const narrow = scene.size.w < 700;
    const st = { A: pt(o.A).slice(), B: pt(o.B).slice(), t: o.t, h1: o.h1 ?? 0, h2: o.h2 ?? 0 };
    const box = o.box;
    const names = Object.assign({ l1: '\\ell_1', l2: '\\ell_2', t: 't', A: 'A', B: 'B' }, o.names || {});
    const labels = o.labels || { 1: '1', 2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8' };
    const colors = Object.assign({ l1: WHITE, l2: WHITE, t: WHITE }, o.colors || {});
    const rpx = o.rpx ?? (narrow ? 26 : 30), size = o.size ?? (narrow ? 14 : 16);
    const spans = o.spans || {};
    const X = { st };
    const hOf = (id) => (id === 'l1' ? st.h1 : id === 'l2' ? st.h2 : st.t);
    const lineOpts = (id) => ({ box, span: spans[id], color: colors[id], name: names[id], nameAt: (o.nameAt || {})[id] ?? 'end', nameSide: (o.nameSide || {})[id] ?? 1,
      dash: (o.dash || {})[id] || null });
    const lines = {
      l1: CH6.line(scene, () => st.A, () => polar(st.A, 1, st.h1), lineOpts('l1')),
      l2: CH6.line(scene, () => st.B, () => polar(st.B, 1, st.h2), lineOpts('l2')),
      t: CH6.line(scene, () => st.B, () => polar(st.B, 1, st.t), lineOpts('t')),
    };
    X.lines = lines;
    X.deg = (n) => CH6.crossAngles(st.t, st.h1, st.h2)[n];
    const vertex = (n) => (n <= 4 ? st.A : st.B);
    const corner = (n) => cornerOf(((n - 1) % 4) + 1, st.t, n <= 4 ? st.h1 : st.h2);

    // point names sit close to the crossing, inside the wider of its two outer angles (1 or 2 at A, 7 or 8 at B)
    const ptNames = [];
    const sectorsFor = o.nameSectors || {};
    for (const [id, inner] of [['A', [1, 2]], ['B', [8, 7]]]) {
      if (!names[id]) continue;
      const pick = () => sectorsFor[id] || (X.deg(inner[0]) >= X.deg(inner[1]) ? inner[0] : inner[1]);
      const lab = new Label(names[id], { at: () => st[id], size: 18, z: 14 });
      pushOff(lab, () => { const [a, b] = corner(pick()), m = (a + b) / 2; return [Math.cos(m * RAD), Math.sin(m * RAD)]; }, 5);
      ptNames.push(lab);
    }

    // ---- angle marks
    const arcs = {};
    const fmtDeg = (n) => `${texNum(CH6.fmt(Math.round(X.deg(n) * 10) / 10))}^{\\circ}`;
    const labelFor = (n, mode) => {
      const lab = labels[n];
      if (mode === 'number') return lab || '';
      if (mode === 'measure') return () => fmtDeg(n);
      if (mode === 'both') return lab ? () => `\\measuredangle ${lab} = ${fmtDeg(n)}` : () => fmtDeg(n);
      return '';
    };
    // the arcs stop a few degrees short of the lines, so the four marks at a crossing never close into a ring; a right angle keeps
    // its full sweep (its square is drawn along the lines), and the gap never makes another angle's arc read as 90 degrees
    const gapOf = (n) => {
      const d = X.deg(n);
      if (Math.abs(d - 90) < 0.25) return 0;
      let g = Math.min(11, d / 4);
      if (Math.abs(d - 2 * g - 90) < 0.3) g -= 0.3;
      return g;
    };
    const arcFor = (n, o2) => AN.arc(scene, () => vertex(n), () => polar(vertex(n), 1, corner(n)[0] + gapOf(n)), () => polar(vertex(n), 1, corner(n)[1] - gapOf(n)),
      Object.assign({ dir: 'ccw', rpx, size, z: 12 }, o2));
    X.angle = (n) => {
      if (!arcs[n]) {
        arcs[n] = arcFor(n, { color: MUTED, label: labelFor(n, 'number') });
        // the drawn sweep stops short of the lines; deg() reads the angle itself
        arcs[n].deg = () => X.deg(n);
      }
      return arcs[n];
    };
    const setLabel = (arc, v) => arc.set({ label: typeof v === 'function' ? () => v() : v });
    X.color = (n, c, co = {}) => {
      const arc = X.angle(n);
      let from = null;
      return new Anim({ runTime: co.runTime ?? 0.5 }, {
        begin: () => { from = arc.style.stroke; },
        update: (a) => { arc.set({ color: E.lerpColor(from, c, a) }); },
      });
    };
    X.angles = (ao = {}) => {
      const ids = ao.ids || [1, 2, 3, 4, 5, 6, 7, 8], color = ao.color || MUTED, mode = ao.label ?? 'number';
      return new LaggedStart(ids.map((n) => {
        const arc = X.angle(n);
        if (arc.scene) return new AnimGroup([call(() => setLabel(arc, labelFor(n, mode))), X.color(n, color)]);
        return new Succession([call(() => { arc.set({ color }); setLabel(arc, labelFor(n, mode)); }), arc.show()]);
      }), { lagRatio: ao.lag ?? 0.2 });
    };

    // ---- tap targets: a wedge per angle, never reaching the other crossing
    const sectors = {};
    const sectorR = () => {
      const ab = len(sub(st.A, st.B)) * scene.cam.s;
      return Math.max(4, Math.min(64 * uiOf(scene), 0.48 * ab)) / scene.cam.s;
    };
    X.sector = (n) => {
      if (!sectors[n]) {
        const m = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, z: 20, hit: 'all',
          attrs: { 'data-angle': String(n), role: 'button', 'aria-label': `angle ${n}` }, style: { fill: '#000000', fillOpacity: 0 } });
        m.addUpdater(() => { const [a, b] = corner(n), V = vertex(n); m.pts = [V, ...arcPts(V, sectorR(), a, norm(b - a) || 360, 4)]; });
        sectors[n] = m;
      }
      return sectors[n];
    };

    // ---- the learner picks one angle
    X.pick = (po = {}) => {
      const ids = po.ids || [1, 2, 3, 4, 5, 6, 7, 8];
      const w = W.base(), orig = {}, made = [];
      let judged;
      for (const n of ids) {
        const arc = X.angle(n);
        if (!arc.scene) scene.add(arc);
        orig[n] = arc.style.stroke;
        const s = X.sector(n);
        if (!s.scene) scene.add(s);
        s.set({ hit: 'all' });
        s.el.setAttribute('tabindex', 0);
        s.el.style.cursor = 'pointer';
        const choose = () => { if (!w.locked) w.setDraft(n); };
        if (!s.__ch6) {
          s.__ch6 = true;
          s.el.addEventListener('click', () => s.__pick && s.__pick());
          s.el.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && s.__pick) { e.preventDefault(); e.stopPropagation(); s.__pick(); } });
        }
        s.__pick = choose;
      }
      w.mobs = ids.map((n) => sectors[n]);
      w.setDraft = (v) => {
        w.draft = v;
        for (const n of ids) {
          arcs[n].set({ color: n === v ? GUESS : orig[n] });
          sectors[n].el.setAttribute('aria-pressed', n === v ? 'true' : 'false');
        }
        scene.requestRender();
        w.emit();
      };
      w.lock = () => {
        w.locked = true;
        for (const n of ids) { const s = sectors[n]; s.set({ hit: false }); s.el.setAttribute('tabindex', -1); s.el.style.cursor = ''; s.__pick = null; }
      };
      w.judge = () => judged;
      w.reveal = (right) => {
        judged = w.draft === undefined ? undefined : (w.draft === right ? 'right' : 'wrong');
        if (!X.angle(right).scene) scene.add(X.angle(right));
        const anims = [X.color(right, TRUTH, { runTime: 0.6 })];
        if (judged === 'right') {
          // the guess stays on screen: a yellow arc just outside the blue one
          const ring = arcFor(right, { rpx: rpx + 6, color: GUESS, label: '' });
          made.push(ring); anims.push(ring.show({ runTime: 0.6 }));
        }
        if (judged && (judged === 'right' || po.markWrong)) {
          const k = w.draft, m = W.mark(vertex(k), judged === 'right');
          m.addUpdater((mm, sc) => {
            const [a, b] = corner(k), mid = (a + b) / 2, ui = uiOf(sc), lab = arcs[k].parts.label;
            const e = extTex(lab.content, size * ui), off = rpx * ui + 14 * ui + 2 * half(e, Math.cos(mid * RAD), Math.sin(mid * RAD)) + 16 * ui;
            mm.at = vertex(k); mm.dx = Math.cos(mid * RAD) * off; mm.dy = -Math.sin(mid * RAD) * off;
          });
          made.push(m); anims.push(FadeIn(m, { runTime: 0.5 }));
        }
        w.mobs.push(...made);
        return new AnimGroup(anims);
      };
      return w;
    };

    // ---- turning a line about its crossing
    const fitH = (h, range, snap) => {
      let x = norm(h + 90) % 180 - 90;
      if (x < range[0] || x > range[1]) x = Math.abs(x - range[0]) <= Math.abs(x - range[1]) ? range[0] : range[1];
      x = Math.round(x / snap) * snap;
      return clean(Math.min(range[1], Math.max(range[0], x)));
    };
    const slideT = (h, M) => {
      M = M || [(st.A[0] + st.B[0]) / 2, (st.A[1] + st.B[1]) / 2];
      const M2 = polar(M, 1, h);
      const A = CH6.meet(M, M2, st.A, polar(st.A, 1, st.h1)), B = CH6.meet(M, M2, st.B, polar(st.B, 1, st.h2));
      if (A && B) { st.A = A; st.B = B; }
      st.t = h;
    };
    X.setHeading = (line, h) => {
      if (line === 't') slideT(h); else if (line === 'l1') st.h1 = h; else st.h2 = h;
      scene.requestRender();
    };
    X.turnTo = (line, h, to = {}) => {
      let from = 0, M = null;
      const set = (v) => { if (line === 't') slideT(v, M); else if (line === 'l1') st.h1 = v; else st.h2 = v; };
      return new Anim({ runTime: to.runTime ?? 1 }, {
        begin: () => { from = hOf(line); M = [(st.A[0] + st.B[0]) / 2, (st.A[1] + st.B[1]) / 2]; },
        update: (a) => set(lerp(from, h, a)),
        finish: () => set(h),
      });
    };
    X.meet = () => {
      const d = Math.abs(norm(st.h1 - st.h2 + 90) % 180 - 90);
      if (d < 0.05) return null;
      return CH6.meet(st.A, polar(st.A, 1, st.h1), st.B, polar(st.B, 1, st.h2));
    };
    X.state = () => ({ A: st.A.slice(), B: st.B.slice(), t: st.t, h1: st.h1, h2: st.h2 });

    const turns = [];
    X.turn = (line, to = {}) => {
      if (line !== 'l1' && line !== 'l2') throw new Error('CH6.cross.turn: line is l1 or l2');
      const range = to.range || [-30, 30], snap = to.snap ?? 1, handleAt = to.handleAt ?? 5;
      const V = () => (line === 'l1' ? st.A : st.B), key = line === 'l1' ? 'h1' : 'h2';
      const w = W.base();
      const lab = to.label || `Line ${line === 'l1' ? 'ell one' : 'ell two'}: drag the white handle to turn it`;
      const { ring, knob, hit } = handleMobs(41, { 'data-turn': line, 'aria-label': lab, 'aria-valuemin': range[0], 'aria-valuemax': range[1], 'aria-valuenow': st[key] });
      // the handle rides the line's right half, handleAt units out, but never past the drawn end of the line
      const at = () => {
        const v = V(), u = [Math.cos(st[key] * RAD), Math.sin(st[key] * RAD)], e = lines[line].ends();
        const reach = Math.max(dot(sub(e[0], v), u), dot(sub(e[1], v), u)) - pxW(scene, 22);
        return polar(v, Math.max(pxW(scene, 30), Math.min(handleAt, reach)), st[key]);
      };
      for (const m of [ring, knob, hit]) m.addUpdater((mm) => { mm.p = at(); });
      scene.add(ring, knob, hit);
      hit.el.style.cursor = 'grab';
      w.mobs = [ring, knob, hit];
      w.draft = st[key];
      const payload = () => ({ h: st[key], deg: CH6.crossAngles(st.t, st.h1, st.h2), meet: X.meet() });
      w.emit = emitWith(w, payload);
      const apply = (h) => { st[key] = h; w.draft = h; hit.el.setAttribute('aria-valuenow', h); scene.requestRender(); w.emit(); };
      w.setDraft = (h) => { if (h !== undefined) apply(fitH(h, range, snap)); };
      W.draggable(hit.el, {
        move: (e) => {
          if (w.locked) return;
          const p = scene.cam.toWorld(W.local(scene, e)), v = V();
          if (len(sub(p, v)) * scene.cam.s < 6) return;
          apply(fitH(G.heading(v, p), range, snap));
        },
        end: () => { if (!w.locked && to.onRelease) to.onRelease(payload()); },
      });
      keyboard(hit.el, w, (e) => {
        const k = (e.shiftKey ? 5 : 1) * snap;
        let s = 0;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') s = 1; else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') s = -1; else return false;
        apply(fitH(st[key] + s * k, range, snap));
        if (to.onRelease) to.onRelease(payload());
        return true;
      });
      focusRing(hit.el, ring);
      w.lock = () => { w.locked = true; hit.set({ hit: false }); unslider(hit.el); ring.set({ opacity: 0 }); };
      turns.push(w);
      return w;
    };

    // ---- where the two lines meet: a dot on screen, an arrow at the edge, or "never meet"
    const marks = [];
    X.meetMark = (mo = {}) => {
      const name = mo.name ?? 'C', from = mo.from === 'A' ? 'A' : 'B', color = mo.color || WHITE;
      const fromName = names[from] || from, fromKey = from === 'A' ? 'h1' : 'h2';
      // the words: text(units) -> KaTeX, or an array of rows ([first row, second row]) so they can stack on a narrow stage (units unrounded)
      const textOf = mo.text || ((u) => [`${name}\\text{: ${CH6.fmt(Math.round(u))} units}`, `\\text{from }${fromName}`]);
      const rowsOf = (u) => { const r = textOf(u); return Array.isArray(r) ? r : [r]; };
      const oneLine = (r) => r.join('\\text{ }');
      const twoLines = (r, right) => (r.length > 1 ? `\\begin{aligned}${r.map((x) => (right ? '' : '&') + x).join('\\\\')}\\end{aligned}` : r[0]);
      const inBox = (p) => !box || (p[0] >= box[0] && p[0] <= box[2] && p[1] >= box[1] && p[1] <= box[3]);
      const state = () => {
        const C = X.meet();
        if (!C) return { kind: 'never' };
        if (inBox(C)) return { kind: 'dot', C };
        const V = st[from], d = unit(sub(C, V)), ends = from === 'A' ? lines.l1.ends() : lines.l2.ends();
        const E0 = dot(sub(ends[1], V), d) > 0 ? ends[1] : ends[0];
        // the arrow and its words go on the side of the line away from the line's own name
        const h = st[fromKey] * RAD, side = ((o.nameSide || {})[from === 'A' ? 'l1' : 'l2'] ?? 1), n = [Math.sin(h) * side, -Math.cos(h) * side];
        return { kind: 'edge', C, d, n, E: E0, units: len(sub(C, V)) };
      };
      const sz = narrow ? 15 : 16;
      const dotM = gated(new Dot([0, 0], { r: 5, style: { fill: color, stroke: 'none' }, z: 16 }));
      const nameM = gated(new Label(name, { at: () => dotM.p, size: 18, color, z: 16 }));
      pushOff(nameM, [Math.SQRT1_2, Math.SQRT1_2], 6);
      const tipAt = (s) => { const k = pxW(scene, 1); return [s.E[0] - 6 * k * s.d[0] + 18 * k * s.n[0], s.E[1] - 6 * k * s.d[1] + 18 * k * s.n[1]]; };
      const tailAt = (s) => { const T = tipAt(s), k = pxW(scene, 30); return [T[0] - k * s.d[0], T[1] - k * s.d[1]]; };
      const shaft = gated(new PathMob([[0, 0], [0, 0]], { stroke: color, width: 2, z: 16, cap: 'round' }));
      let cur = state();
      const head = gated(W.chevron(() => (cur.kind === 'edge' ? tipAt(cur) : [0, 0]), () => (cur.kind === 'edge' ? cur.d : [1, 0]), { stroke: color, width: 2, z: 16 }));
      const text = gated(new Label('', { at: () => [0, 0], size: sz, color, z: 16 }));
      const never = gated(E.Text('never meet', { at: () => [0, 0], size: sz, color: MUTED, z: 16 }));
      // the words beside an edge arrow. They run back along the line from the arrow's tail, clear of the line over their whole width.
      // When that would reach the crossing (within rpx + 16 px of its x: a narrow stage) or cross a line or a name, they break in two
      // rows under (or over) the arrow, aligned to its tip. Only when neither fits do the arrow and its words move to the line's other
      // side, and only then do the words shrink (to 12 px). Everything is checked in screen px.
      const screenBox = (lab) => {
        if (!lab || !lab.scene || !lab.content) return null;
        const c = scene.cam.toScreen(pt(lab.at)), e = extTex(lab.content, lab.size * uiOf(scene)), x = c[0] + lab.dx, y = c[1] + lab.dy;
        return [x - e.w / 2, y - e.h / 2, x + e.w / 2, y + e.h / 2];
      };
      const hitsSeg = ([p, q], b) => {
        let t0 = 0, t1 = 1;
        const dx = q[0] - p[0], dy = q[1] - p[1];
        for (const [pp, qq] of [[-dx, p[0] - b[0]], [dx, b[2] - p[0]], [-dy, p[1] - b[1]], [dy, b[3] - p[1]]]) {
          if (pp === 0) { if (qq < 0) return false; continue; }
          const r = qq / pp;
          if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
          if (t0 > t1) return false;
        }
        return true;
      };
      const layoutEdge = (rows, one, ui) => {
        const right = cur.d[0] > 0, back = right ? -1 : 1, base = cur.n;
        const V = scene.cam.toScreen(st[from]), Q = scene.cam.toScreen(polar(st[from], 1, st[fromKey]));
        const yAt = (x) => V[1] + (Q[1] - V[1]) * ((x - V[0]) / ((Q[0] - V[0]) || 1e-9));
        const segs = ['l1', 'l2', 't'].map((id) => lines[id].ends().map((p) => scene.cam.toScreen(p)));
        const rects = [...ptNames, lines.l1.label, lines.l2.label, lines.t.label].map(screenBox).filter(Boolean);
        const W0 = scene.size.w, H0 = scene.size.h;
        const fromIdx = from === 'A' ? 0 : 1;
        const clear = (b, pad, skip) => {
          const pb = [b[0] - pad, b[1] - pad, b[2] + pad, b[3] + pad];
          return !segs.some((sg, i) => i !== skip && hitsSeg(sg, pb)) && !rects.some((r) => pb[0] < r[2] && r[0] < pb[2] && pb[1] < r[3] && r[1] < pb[3]);
        };
        const fits = (c, m) => {
          const b = c.b;
          if (!(b[2] < V[0] - m || b[0] > V[0] + m)) return false;
          if (b[0] < 0 || b[2] > W0 || b[1] < 0 || b[3] > H0) return false;
          return clear(b, 3 * ui, -1) && clear(c.arrow, 0, fromIdx);
        };
        // one placement: words (one line or two rows) at a font size, on the base side (sg = 1) or the other (sg = -1)
        const place = (two, size, sg) => {
          const c = { ...cur, n: [base[0] * sg, base[1] * sg] };
          const Ts = scene.cam.toScreen(tipAt(c)), T = scene.cam.toScreen(tailAt(c)), below = -c.n[1] > 0, gap = 8 * ui;
          const content = two ? twoLines(rows, right) : one, e = extTex(content, size * ui);
          const xa = two ? Ts[0] : T[0] + back * 6 * ui, xb = xa + back * e.w;
          let y = below ? Math.max(yAt(xa), yAt(xb)) + gap : Math.min(yAt(xa), yAt(xb)) - gap;
          if (two) y = below ? Math.max(y, Math.max(Ts[1], T[1]) + 9 * ui) : Math.min(y, Math.min(Ts[1], T[1]) - 9 * ui);
          const b = [Math.min(xa, xb), below ? y : y - e.h, Math.max(xa, xb), below ? y + e.h : y];
          const arrow = [Math.min(Ts[0], T[0]) - 5 * ui, Math.min(Ts[1], T[1]) - 5 * ui, Math.max(Ts[0], T[0]) + 5 * ui, Math.max(Ts[1], T[1]) + 5 * ui];
          return { n: c.n, content, size, xa, y, below, b, arrow };
        };
        const tries = [[false, sz, 1], [true, sz, 1], [false, sz, -1], [true, sz, -1]];
        for (let s2 = sz - 1; s2 >= 12; s2--) tries.push([true, s2, 1], [true, s2, -1]);
        let pick = null;
        for (const m of [(rpx + 16) * ui, 12 * ui]) {
          for (const [two, size, sg] of tries) {
            const c = place(two, size, sg);
            if (fits(c, m)) { pick = c; break; }
          }
          if (pick) break;
        }
        pick = pick || place(true, 12, 1);
        cur.n = pick.n;
        text.setContent(pick.content); text.size = pick.size;
        text.at = scene.cam.toWorld([pick.xa, pick.y]);
        text.align = right ? 'right' : 'left';
        text.valign = pick.below ? 'top' : 'bottom';
      };
      dotM.addUpdater(() => {
        cur = state();
        dotM.vis = cur.kind === 'dot' ? 1 : 0; nameM.vis = dotM.vis;
        if (cur.kind === 'dot') dotM.p = cur.C;
        shaft.vis = head.vis = text.vis = cur.kind === 'edge' ? 1 : 0;
        never.vis = cur.kind === 'never' ? 1 : 0;
        if (cur.kind === 'edge') {
          const rows = rowsOf(cur.units), one = oneLine(rows), ui = uiOf(scene), k = pxW(scene, 6);
          if (Math.abs(cur.d[0]) > 0.3) layoutEdge(rows, one, ui);
          else {
            const tail = tailAt(cur);
            text.setContent(one); text.size = sz;
            text.at = [tail[0] - k * cur.d[0], tail[1] - k * cur.d[1]];
            text.align = 'center';
            text.valign = cur.d[1] > 0 ? 'top' : 'bottom';
          }
          shaft.pts = [tailAt(cur), tipAt(cur)];
        }
        if (cur.kind === 'never') {
          // between the two lines, right of both crossings' marks and left of the line names; below the lower line when that gap is too small
          const e1 = lines.l1.ends(), e2 = lines.l2.ends();
          const r1 = e1[0][0] >= e1[1][0] ? e1[0] : e1[1], r2 = e2[0][0] >= e2[1][0] ? e2[0] : e2[1];
          const ui = uiOf(scene), k = 1 / scene.cam.s, tw = extText('never meet', sz * ui).w * k;
          const xL = Math.max(st.A[0], st.B[0]) + (rpx + 44) * ui * k, xR = Math.min(r1[0], r2[0]) - 44 * ui * k;
          const gapPx = Math.abs(r1[1] - r2[1]) * scene.cam.s;
          if (xR - xL >= tw && gapPx >= 2.4 * sz * ui) {
            const x = (xL + xR) / 2, f = (p, q) => p[1] + (q[1] - p[1]) * ((x - p[0]) / ((q[0] - p[0]) || 1));
            never.at = [x, (f(...e1) + f(...e2)) / 2]; never.align = 'center'; never.valign = 'middle';
          } else {
            const lo = r1[1] <= r2[1] ? r1 : r2;
            never.at = [lo[0] - 8 * ui * k, lo[1] - 14 * ui * k]; never.align = 'right'; never.valign = 'top';
          }
        }
      });
      const mobs = [dotM, nameM, shaft, head, text, never];
      marks.push(...mobs);
      return {
        mobs, state,
        show: () => new AnimGroup(mobs.map((m) => FadeIn(m, { runTime: 0.5 }))),
        hide: () => fadeAll(mobs),
      };
    };

    Object.defineProperty(X, 'mobs', { get: () => [
      ...lines.l1.mobs, ...lines.l2.mobs, ...lines.t.mobs, ...ptNames, ...Object.values(arcs), ...Object.values(sectors),
      ...turns.flatMap((w) => w.mobs), ...marks,
    ] });
    X.show = (so = {}) => {
      const ids = so.ids || ['l1', 'l2', 't', 'names'];
      return new LaggedStart(ids.map((id) => (id === 'names' ? new AnimGroup(ptNames.map((m) => Write(m, { runTime: 0.5 }))) : lines[id].show())), { lagRatio: so.lag ?? 0.25 });
    };
    X.hide = () => fadeAll(X.mobs);
    X.region = (pad = 0.5) => (box ? [box[0] - pad, box[1] - pad, box[2] + pad, box[3] + pad] : bbox([...lines.l1.ends(), ...lines.l2.ends(), ...lines.t.ends()], pad));
    return X;
  };

  // ------------------------------------------------------------ CH6.compass
  CH6.compass = function (scene, o = {}) {
    const color = o.color || MUTED, z = o.z ?? 6;
    const K = { marks: [] };
    const all = [];
    // the compass glyph: a needle leg and a pencil leg meeting at a hinge, with a grip on top
    function glyph() {
      const legs = new PathMob([[0, 0], [0, 0], [0, 0]], { stroke: WHITE, width: 1.6, z: z + 3, cap: 'round', join: 'round' });
      const grip = new PathMob([[0, 0], [0, 0]], { stroke: WHITE, width: 2.2, z: z + 3, cap: 'round' });
      const hinge = new Dot([0, 0], { r: 3.5, style: { fill: '#000000', stroke: WHITE, width: 1.5 }, z: z + 4 });
      const mobs = [legs, grip, hinge];
      return {
        mobs,
        place(c, r, heading, L, sgn) {
          const u = [Math.cos(heading * RAD), Math.sin(heading * RAD)], n = [-u[1] * sgn, u[0] * sgn];
          const P = [c[0] + r * u[0], c[1] + r * u[1]], h = Math.sqrt(Math.max(0, L * L - r * r / 4));
          const H = [c[0] + r / 2 * u[0] + h * n[0], c[1] + r / 2 * u[1] + h * n[1]], g = pxW(scene, 12);
          legs.pts = [c.slice(), H, P]; hinge.p = H; grip.pts = [H, [H[0] + g * n[0], H[1] + g * n[1]]];
        },
        alpha(a) { for (const m of mobs) m.style.opacity = a; },
      };
    }
    const sweepFor = (from, to, dir) => {
      const d = to - from;
      if (dir === 'cw') { const s = norm(-d); return s === 0 && d !== 0 ? -360 : -s; }
      const s = norm(d); return s === 0 && d !== 0 ? 360 : s;
    };
    const glyphAnim = (rt, setup, step) => {
      const gl = glyph();
      let ctx = null;
      return new Anim({ runTime: rt, rateFunc: E.rate.linear }, {
        begin: (sc) => { ctx = setup(); for (const m of gl.mobs) { m.style.opacity = 0; sc.add(m); } },
        update: (a) => step(gl, ctx, a),
        finish: () => { for (const m of gl.mobs) if (m.scene) m.scene.remove(m); },
      });
    };
    K.arc = (center, r, from, to, ao = {}) => {
      const sweep = sweepFor(from, to, ao.dir || 'ccw');
      const mark = new PathMob(arcPts(center, r, from, sweep), { stroke: color, width: 1.5, z, cap: 'round' });
      K.marks.push(mark); all.push(mark);
      const hm = from + sweep / 2, sgn = Math.cos(hm * RAD) >= 0 ? 1 : -1;
      const T1 = 0.3, T2 = 0.85, sm = E.rate.smooth;
      return glyphAnim(ao.runTime ?? 1, () => {
        mark.partial = [0, 0]; scene.add(mark);
        return { L: Math.max(0.62 * r, pxW(scene, 60)) };
      }, (gl, c, a) => {
        if (a < T1) { gl.place(center, r * sm(a / T1), from, c.L, sgn); gl.alpha(Math.min(1, 2 * a / T1)); mark.partial = [0, 0]; }
        else if (a < T2) { const k = sm((a - T1) / (T2 - T1)); gl.place(center, r, from + sweep * k, c.L, sgn); gl.alpha(1); mark.partial = [0, k]; }
        else { gl.place(center, r, from + sweep, c.L, sgn); gl.alpha(1 - (a - T2) / (1 - T2)); mark.partial = [0, 1]; }
      });
    };
    K.measure = (p, q, mo = {}) => {
      const r = len(sub(q, p)), hd = G.heading(p, q), sgn = Math.cos(hd * RAD) >= 0 ? 1 : -1, T1 = 0.7;
      return glyphAnim(mo.runTime ?? 0.6, () => ({ L: Math.max(0.62 * r, pxW(scene, 60)) }), (gl, c, a) => {
        if (a < T1) { gl.place(p, r * E.rate.smooth(a / T1), hd, c.L, sgn); gl.alpha(Math.min(1, 2 * a / T1)); }
        else { gl.place(p, r, hd, c.L, sgn); gl.alpha(1 - (a - T1) / (1 - T1)); }
      });
    };
    // a plain ruler (no marks) along a segment, 12 px past each end, 16 px thick, on the right of e0 -> e1
    const rulerMob = (endsFn) => {
      const ruler = new PathMob([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: WHITE, width: 1.5, z: z + 2, join: 'miter' });
      ruler.addUpdater(() => {
        const [e0, e1] = endsFn(), u = unit(sub(e1, e0)), n = [u[1], -u[0]], k = pxW(scene, 12), th = pxW(scene, 16);
        const a = [e0[0] - k * u[0], e0[1] - k * u[1]], b = [e1[0] + k * u[0], e1[1] + k * u[1]];
        ruler.pts = [a, b, [b[0] + th * n[0], b[1] + th * n[1]], [a[0] + th * n[0], a[1] + th * n[1]]];
      });
      return ruler;
    };
    // standing tools that stay until hidden: the compass glyph (needle at `at`, pencil r units away toward heading) and the ruler
    const standing = (mobs) => ({
      mobs,
      show: (so = {}) => new AnimGroup(mobs.map((m) => FadeIn(m, { runTime: so.runTime ?? 0.5 }))),
      hide: () => fadeAll(mobs),
    });
    K.glyph = (at, r, heading) => {
      const gl = glyph();
      const place = () => { const c = pt(at), rr = pt(r), hd = pt(heading); gl.place(c, rr, hd, Math.max(0.62 * rr, pxW(scene, 60)), Math.cos(hd * RAD) >= 0 ? 1 : -1); };
      for (const m of gl.mobs) m.addUpdater(place);
      all.push(...gl.mobs);
      return standing(gl.mobs);
    };
    K.ruler = (p, q) => {
      const m = rulerMob(() => [pt(p), pt(q)]);
      all.push(m);
      return standing([m]);
    };
    K.straightedge = (p, q, so = {}) => {
      const line = CH6.line(scene, p, q, { box: so.box, span: so.span, color: so.color || WHITE, arrows: so.arrows !== false, z: z + 1 });
      const ruler = rulerMob(line.ends);
      all.push(...line.mobs);
      return { line, anim: new Succession([FadeIn(ruler, { runTime: 0.35 }), line.show({ runTime: 0.8 }), FadeOut(ruler, { runTime: 0.4 })]) };
    };
    K.dot = (p, name, dd = {}) => {
      const c = dd.color || WHITE, d = dd.dir ?? 90;
      const m = new Dot(p, { r: 5, style: { fill: c, stroke: 'none' }, z: z + 2 });
      all.push(m);
      const anims = [FadeIn(m, { runTime: 0.4 })];
      if (name) {
        const lab = pushOff(new Label(name, { at: p, size: 18, color: c, z: z + 2 }), [Math.cos(d * RAD), Math.sin(d * RAD)], 9);
        all.push(lab); anims.push(Write(lab, { runTime: 0.5 }));
      }
      return new AnimGroup(anims);
    };
    K.clear = () => { const ms = K.marks.slice(); K.marks.length = 0; return fadeAll(ms, 0.6); };
    Object.defineProperty(K, 'mobs', { get: () => all.slice() });
    K.region = (pad = 0.5) => {
      const ps = all.flatMap((m) => (m.pts ? m.pts : m.p ? [m.p] : []));
      return ps.length ? bbox(ps, pad) : [-pad, -pad, pad, pad];
    };
    return K;
  };

  // ------------------------------------------------------------ CH6.slider
  CH6.slider = function (scene, a, b, o = {}) {
    const snap = o.snap ?? 0.1, id = o.id || 's', L = len(sub(b, a)), u = unit(sub(b, a));
    const w = W.base();
    const at = (s) => [clean(a[0] + s * u[0]), clean(a[1] + s * u[1])];
    const sOf = (p) => Math.max(0, Math.min(L, dot(sub(p, a), u)));
    const snapS = (s) => Math.max(0, Math.min(L, Math.round(s / snap) * snap));
    let s = o.start ? sOf(o.start) : 0;
    const { ring, knob, hit } = handleMobs(41, { 'data-slider': id, 'aria-label': o.label || `Point ${id}: drag it along the line`,
      'aria-valuemin': Math.round(Math.min(a[0], b[0]) * 10) / 10, 'aria-valuemax': Math.round(Math.max(a[0], b[0]) * 10) / 10 });
    for (const m of [ring, knob, hit]) m.addUpdater((mm) => { mm.p = at(s); });
    w.mobs = [ring, knob, hit];
    const nm = o.name ?? id;
    if (nm) {
      const side = o.nameSide ?? -1, lab = new Label(nm, { at: () => at(s), size: 18, z: 43 });
      pushOff(lab, [-u[1] * side, u[0] * side], 14);
      w.mobs.push(lab); w.label = lab;
    }
    scene.add(...w.mobs);
    hit.el.style.cursor = 'grab';
    const payload = () => ({ t: L ? s / L : 0, p: at(s) });
    w.emit = emitWith(w, payload);
    const apply = (v) => { s = v; w.draft = at(s); hit.el.setAttribute('aria-valuenow', Math.round(w.draft[0] * 10) / 10); scene.requestRender(); w.emit(); };
    apply(s); // draft = the start point
    w.point = () => at(s);
    w.set = (p) => { apply(sOf(p)); return w; };
    w.setDraft = (p) => { if (p) apply(sOf(p)); };
    W.draggable(hit.el, {
      move: (e) => { if (!w.locked) apply(snapS(sOf(scene.cam.toWorld(W.local(scene, e))))); },
      end: () => { if (!w.locked && o.onRelease) o.onRelease(payload()); },
    });
    keyboard(hit.el, w, (e) => {
      const k = (e.shiftKey ? 10 : 1) * snap;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') apply(snapS(s + k)); else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') apply(snapS(s - k)); else return false;
      if (o.onRelease) o.onRelease(payload());
      return true;
    });
    focusRing(hit.el, ring);
    w.lock = () => { w.locked = true; hit.set({ hit: false }); unslider(hit.el); ring.set({ opacity: 0 }); };
    w.show = () => new AnimGroup(w.mobs.filter((m) => m !== ring).map((m) => FadeIn(m, { runTime: 0.4 })));
    w.hide = () => fadeAll(w.mobs);
    w.region = (pad = 0.5) => bbox([a, b], pad);
    return w;
  };

  // ------------------------------------------------------------ CH6.triangle
  CH6.triangle = function (scene, o = {}) {
    const ids = Object.keys(o.pts || {});
    if (ids.length !== 3) throw new Error('CH6.triangle: pts needs exactly three corners');
    const P = {};
    for (const k of ids) P[k] = pt(o.pts[k]).slice();
    const labels = Object.assign(Object.fromEntries(ids.map((k) => [k, k])), o.labels || {});
    const color = o.color || WHITE, width = o.width ?? 2, z = o.z ?? 6, size = o.size ?? 18;
    const T = {};
    const pairs = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => [ids[i], ids[j]]);
    const sides = pairs.map(([p, q]) => {
      const m = new PathMob([P[p], P[q]], { stroke: color, width, z, cap: 'round' });
      m.addUpdater((mm) => { mm.pts = [P[p], P[q]]; });
      return m;
    });
    const others = (k) => ids.filter((x) => x !== k);
    const names = ids.filter((k) => labels[k]).map((k) => {
      const lab = new Label(labels[k], { at: () => P[k], size, color, z: z + 2 });
      pushOff(lab, () => {
        const [b, c] = others(k), u1 = unit(sub(P[b], P[k])), u2 = unit(sub(P[c], P[k])), s = [u1[0] + u2[0], u1[1] + u2[1]];
        return len(s) < 1e-6 ? [-u1[1], u1[0]] : unit([-s[0], -s[1]]);
      }, 8);
      return lab;
    });
    const attached = [];
    T.pts = () => Object.fromEntries(ids.map((k) => [k, P[k].slice()]));
    T.set = (map) => { for (const k in map) if (P[k]) { const v = pt(map[k]); P[k][0] = v[0]; P[k][1] = v[1]; } scene.requestRender(); return T; };
    T.morphTo = (map, mo = {}) => {
      let from = null;
      return new Anim({ runTime: mo.runTime ?? 1 }, {
        begin: () => { from = T.pts(); },
        update: (a) => { for (const k in map) if (P[k]) { P[k][0] = lerp(from[k][0], map[k][0], a); P[k][1] = lerp(from[k][1], map[k][1], a); } },
      });
    };
    T.measures = () => { const [a, b, c] = ids, m = CH6.angles3(P[a], P[b], P[c]); return { [a]: m.A, [b]: m.B, [c]: m.C }; };
    T.side = (name) => {
      const i = pairs.findIndex(([p, q]) => p + q === name || q + p === name);
      if (i < 0) throw new Error(`CH6.triangle: no side "${name}"`);
      return sides[i];
    };
    const sidePts = (name) => { const i = pairs.findIndex(([p, q]) => p + q === name || q + p === name); if (i < 0) throw new Error(`CH6.triangle: no side "${name}"`); const [p, q] = pairs[i]; return p + q === name ? [p, q] : [q, p]; };
    T.angle = (k, ao = {}) => {
      if (!P[k]) throw new Error(`CH6.triangle: no corner "${k}"`);
      const [b, c] = others(k), digits = ao.digits ?? 0, L = ao.label ?? 'measure';
      const label = L === 'measure' ? (m) => `${texNum(CH6.fmt(Number(m.toFixed(digits))))}^{\\circ}` : L;
      const opts = { dir: 'short', color: ao.color || WHITE, label, z: z + 4 };
      for (const key of ['rpx', 'fill', 'right', 'size', 'width', 'labelColor', 'labelGap']) if (ao[key] !== undefined) opts[key] = ao[key];
      const arc = AN.arc(scene, () => P[k], () => P[b], () => P[c], opts);
      attached.push(arc);
      return arc;
    };
    T.ticks = (name, n = 1, to = {}) => {
      const [p, q] = sidePts(name);
      const tk = CH6.ticks(scene, () => P[p], () => P[q], n, to);
      attached.push(tk);
      return tk;
    };
    Object.defineProperty(T, 'mobs', { get: () => [...sides, ...names, ...attached.flatMap((x) => (x.mobs ? x.mobs : [x]))] });
    T.sides = sides; T.names = names;
    T.show = (so = {}) => new Succession([
      new LaggedStart(sides.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: so.lag ?? 0.2 }),
      ...(names.length ? [new LaggedStart(names.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: so.lag ?? 0.2 })] : []),
    ]);
    T.hide = () => new AnimGroup([fadeAll([...sides, ...names]), ...attached.map((x) => (x.parts ? (x.scene ? x.hide() : null) : x.hide()))]);
    T.region = (pad = 0.5) => bbox(ids.map((k) => P[k]), pad);
    return T;
  };

  // ------------------------------------------------------------ HUD text: plain words with inline $KaTeX$, in colored parts
  const toParts = (x) => (Array.isArray(x) ? x.map((p) => (Array.isArray(p) ? { text: p[0], color: p[1] } : { text: p.text, color: p.color })) : [{ text: String(x) }]);
  function richInto(el, parts) {
    el.innerHTML = '';
    for (const part of parts) {
      for (const seg of String(part.text).split(/(\$[^$]+\$)/)) {
        if (!seg) continue;
        if (seg.length > 2 && seg[0] === '$' && seg[seg.length - 1] === '$') {
          const s = document.createElement('span');
          s.style.whiteSpace = 'nowrap';
          if (part.color) s.style.color = part.color;
          try { katex.render(seg.slice(1, -1), s, { throwOnError: false, output: 'html' }); } catch (e) { s.textContent = seg; }
          el.appendChild(s);
        } else {
          for (const wd of seg.split(/(\s+)/)) {
            if (!wd) continue;
            const s = document.createElement('span'); s.textContent = wd;
            if (part.color) s.style.color = part.color;
            el.appendChild(s);
          }
        }
      }
    }
  }
  let Rich = null;
  const richClass = () => Rich || (Rich = class extends E.Label {
    constructor(parts, opts) { super(parts.map((p) => p.text).join(''), Object.assign({}, opts, { text: true })); this.parts = parts; this.weight = opts.weight || null; }
    createEl() { const el = super.createEl(); if (this.weight) el.style.fontWeight = this.weight; return el; }
    render(el) { richInto(el || this.el, this.parts || []); this.leaves = null; }
    getLeaves() {
      if (!this.leaves) this.leaves = [...this.el.querySelectorAll('span')].filter((e) => !e.children.length && e.textContent.trim().length);
      return this.leaves;
    }
  });
  // size in px of rich text at `size` px, wrapped to `width` px
  function measureRich(parts, size, width, weight) {
    const el = document.createElement('div');
    el.className = 'lbl text';
    el.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;line-height:1.25;font-size:${size}px;` +
      (width ? `width:${width}px;white-space:normal;` : 'white-space:nowrap;') + (weight ? `font-weight:${weight};` : '');
    richInto(el, parts);
    (document.getElementById('labels') || document.body).appendChild(el);
    const r = el.getBoundingClientRect();
    el.remove();
    return { w: Math.ceil(r.width), h: Math.ceil(r.height) };
  }
  CH6.measureRich = (x, o = {}) => measureRich(toParts(x), o.size || 16, o.width, o.weight);

  // ------------------------------------------------------------ CH6.card
  CH6.card = function (ctx, spec = {}, o = {}) {
    const scene = ctx.scene, ui = uiOf(scene), narrow = scene.size.w < 700;
    const R = richClass();
    const ins = E.mergeInsets(scene.baseInsets, o.insets);
    const ns = narrow ? 18 : 21, ts = narrow ? 15 : 17, z = o.z ?? 30;
    const Wd = Math.min(scene.size.w - 32, 640 * ui), padX = 14 * ui, padY = 10 * ui, gap = 6 * ui, tw = Wd - 2 * padX;
    const nameParts = spec.name ? toParts(spec.name) : null, textParts = toParts(spec.text || '');
    const nh = nameParts ? measureRich(nameParts, ns * ui, tw, 500).h : 0, th = measureRich(textParts, ts * ui, tw).h;
    const H = padY + (nameParts ? nh + gap : 0) + th + padY;
    const place = o.place === 'bottom' ? 'bottom' : 'top';
    const x = scene.size.w / 2 - Wd / 2, y = place === 'top' ? ins.top + 6 * ui : scene.size.h - ins.bottom - 6 * ui - H;
    const frame = W.rectMob([x, y, Wd, H], { stroke: MUTED, width: 1.5, z, fill: '#000000' });
    const cx = scene.size.w / 2;
    const name = nameParts ? new R(nameParts, { space: 'hud', at: [cx, y + padY + nh / 2], size: ns, width: tw, color: WHITE, z: z + 1, weight: 500 }) : null;
    const text = new R(textParts, { space: 'hud', at: [cx, y + padY + (nameParts ? nh + gap : 0) + th / 2], size: ts, width: tw, color: WHITE, z: z + 1 });
    const mobs = [frame, ...(name ? [name] : []), text];
    return {
      mobs, frame, name, text,
      show: () => new LaggedStart([Create(frame, { runTime: 0.6 }), ...(name ? [Write(name, { runTime: 0.7 })] : []), Write(text, { runTime: 1.2 })], { lagRatio: 0.5 }),
      hide: () => fadeAll(mobs),
      flash: () => new Anim({ runTime: 0.6, rateFunc: E.rate.thereAndBack }, {
        update: (a) => frame.set({ stroke: E.lerpColor(MUTED, WHITE, a), width: 1.5 + a }),
        finish: () => frame.set({ stroke: MUTED, width: 1.5 }),
      }),
      inset: () => (place === 'top' ? { top: Math.ceil(y + H + 10 * ui - scene.baseInsets.top) } : { bottom: Math.ceil(scene.size.h - y + 10 * ui - scene.baseInsets.bottom) }),
      box: () => [x, y, Wd, H],
    };
  };

  // ------------------------------------------------------------ CH6.keep
  CH6.keep = function (ctx, items, o = {}) {
    if (!items || !items.length || items.length > 5) throw new Error('CH6.keep: 1 to 5 items');
    const scene = ctx.scene, ui = uiOf(scene), narrow = scene.size.w < 700, R = richClass();
    const ins = E.mergeInsets(scene.baseInsets, o.insets);
    const rows0 = items.map((it) => (it && !Array.isArray(it) && typeof it === 'object' ? { parts: toParts(it.row), icon: it.icon || null } : { parts: toParts(it), icon: null }));
    const anyIcon = rows0.some((r) => r.icon);
    const left = ins.left, right = scene.size.w - ins.right, top = ins.top, bottom = scene.size.h - ins.bottom;
    const area = right - left - 16 * ui, width = Math.min(area, 780 * ui);
    let size = o.size ?? (narrow ? 15 : 19), hs, numW, iconW, textW, gap, total;
    const lay = () => {
      numW = (narrow ? 24 : 34) * ui * size / (narrow ? 15 : 19); iconW = anyIcon ? 50 * ui : 0; textW = width - numW - iconW;
      gap = (narrow ? 10 : 14) * ui;
      hs = rows0.map((r) => Math.max(measureRich(r.parts, size * ui, textW).h, r.icon ? 28 * ui : 0));
      total = hs.reduce((s, h) => s + h, 0) + gap * (hs.length - 1);
    };
    lay();
    while (total > bottom - top - 16 * ui && size > 12) { size -= 1; lay(); }
    const x0 = left + (right - left - width) / 2;
    let y = Math.max(top + 8 * ui, (top + bottom) / 2 - total / 2);
    const rows = rows0.map((r, k) => {
      const th = measureRich(r.parts, size * ui, textW).h, ty = y + (hs[k] - th) / 2;
      const num = E.Text(String(k + 1), { space: 'hud', at: [x0, ty], align: 'left', valign: 'top', size, color: MUTED, z: 30 });
      const text = new R(r.parts, { space: 'hud', at: [x0 + numW + iconW, ty], align: 'left', valign: 'top', width: textW, size, color: WHITE, z: 30 });
      const icon = r.icon ? [].concat(r.icon([x0 + numW, y + (hs[k] - 28 * ui) / 2, 40 * ui, 28 * ui]) || []).flat().filter(Boolean) : [];
      const row = { num, text, icon, y, h: hs[k] };
      y += hs[k] + gap;
      return row;
    });
    const end = y - gap;
    const mobs = rows.flatMap((r) => [r.num, ...r.icon, r.text]);
    return {
      mobs, rows,
      show: (so = {}) => new LaggedStart(rows.map((r) => new AnimGroup([
        FadeIn(r.num, { runTime: 0.5 }), ...r.icon.map((m) => (m instanceof Label ? Write(m, { runTime: 0.8 }) : Create(m, { runTime: 0.8 }))), Write(r.text, { runTime: 1 }),
      ])), { lagRatio: so.lag ?? 0.7 }),
      hide: () => fadeAll(mobs),
      inset: () => ({ top: Math.ceil(end + 10 * ui - scene.baseInsets.top) }),
      box: () => [x0, rows[0].y, width, end - rows[0].y],
    };
  };

  root.CH6 = CH6;
})(typeof window !== 'undefined' ? window : globalThis);

