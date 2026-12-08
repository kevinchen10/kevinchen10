// Chapter 8 parts: window.CH8. Loaded after ch5.js; it uses G, E, W, AN and CH5 only.
// The pure helpers and motions also load in Node (module.exports), for unit tests.
//
// FINAL API
//   World units, y up. A point is [x, y] or a function returning one; a line is [p, q] (two distinct points, either may be a
//   function) or a function returning such a pair. Mobs built from live points and lines re-read them every frame.
//   Every method that animates returns an engine Anim that knows its scene, so finish() (instant replay) lands exactly where
//   playing does. Sizes in px are CSS px x scene.uiScale. Colors default to white #FFFFFF or grey #888888; only pointGuess
//   uses the guess yellow and truth blue, and only for the guess and its answer. Point names are always white.
//
//   Pure helpers (Node and browser):
//     CH8.reflect(x, line)  CH8.turn(x, c, deg)  CH8.slide(x, v)  (x a point or an array of points)
//     CH8.foot(p, line)  CH8.perpBisector(p, q) -> [m, m + rot90(q - p)] (throws when p = q)  CH8.meet(l1, l2) -> point | null
//     CH8.lineAngle(l1, l2) -> [0, 90]  CH8.dist(p, line)  CH8.side(p, line) -> 1 left | -1 right | 0 on it
//   Motions: T(x) maps a point (or an array of points); T.kind; T.path(p, t) for t in [0, 1]; T.inverse(); T.lines.
//     CH8.reflector(line) 'reflect' (a fold seen edge-on)  CH8.slider(v) 'slide'  CH8.turner(c, deg) 'turn'
//     CH8.then(T1, T2, ...) 'composite' (T1 first; each part runs in an equal slice of t)
//
//   Browser:
//     CH8.figure(scene, { id, paths: [{ pts: [ref, ...], closed, dash, width }], points: { A: { p, name, nameDeg, dot } } },
//                { color, dotColor, width 2, z 0, names true, size 19, nameGap 16, look 'line' | 'tracing', prime '', rename })
//       -> { id, mobs, paths, dots, names, p(id), pts(), pos(ref), name(id), show({ lag, runTime }), hide({ runTime }),
//            image(T, { color, dotColor, prime '′', rename, look, names }), arrive({ how 'move' | 'fade', runTime }),
//            moveBy(T, { runTime }), copy(opts), pickable({ pad }) -> { mob, hit }, set({ color, width, dash, opacity }),
//            flash(), region(pad = 0.5) }
//     CH8.mirror(scene, line, { name 'ℓ', color '#C08CE8', nameColor, clip, width 2.5, dash, arrows true, nameAt 0.92,
//                               nameSide 1, size 19, z 1 })
//       -> { mobs, line(), ends(), show({ runTime }), hide(), flash(), set({ color, width, dash, opacity }), region(pad = 0.5) }
//     CH8.pointGuess(scene, { id 'pg', bounds, start, snap, r 8, label, z 40 })
//       -> W.base() widget: draft (undefined until the first placement, then [x, y]: what ctx.ask reads), pos(), setDraft(p),
//          committed(), onDraft(fn), onCommit(fn), lock(), value(), judge(truth, tol = 0.6), reveal(truth, opts), region(pad)
//     CH8.card(scene, { title, text, place, width, size, titleColor, frame })
//       -> { el, mob, mobs, show({ runTime }), hide(), flash(), highlight(phrase, color), inset(), box() }
//     CH8.eqs(scene, { place, width, size, numbered })
//       -> { add(id, tex, { num, color }), show(ids, { lag }), hide(ids), morph(id, tex, { extra, key, runTime }), tex(id),
//            label(id), line(id), rowBox(id), inset(), mobs }
//     CH8.list(scene, items, { size, width, top, numbered }) -> { els, mobs, lines(), show({ lag }), hide(), inset() }
(function (root) {
  const CH8 = {};
  const RAD = Math.PI / 180, EPS = 1e-9;
  const WHITE = '#FFFFFF', GREY = '#888888', GUESS = '#FFFF00', TRUTH = '#58C4DD';
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const isPt = (x) => Array.isArray(x) && x.length === 2 && typeof x[0] === 'number' && typeof x[1] === 'number';
  const P2 = (x) => { const p = pt(x); if (!isPt(p)) throw new Error(`CH8: ${JSON.stringify(p)} is not a point [x, y]`); return p; };
  const num = (x) => (typeof x === 'function' ? x() : x);
  // a line as two plain points; throws on a line whose two points coincide
  const lineOf = (l) => {
    const L = pt(l);
    if (!Array.isArray(L) || L.length !== 2) throw new Error('CH8: a line is [p, q]');
    const p = P2(L[0]), q = P2(L[1]);
    if (Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-12) throw new Error('CH8: the two points of a line coincide');
    return [p, q];
  };
  // apply f to a point, or to every point of an array of points
  const mapPts = (x, f) => {
    const v = pt(x);
    if (isPt(v)) return f(v);
    if (Array.isArray(v)) return v.map((q) => f(P2(q)));
    throw new Error(`CH8: ${JSON.stringify(v)} is not a point or a list of points`);
  };

  // ------------------------------------------------------------ pure helpers
  const foot1 = (p, line) => {
    const [a, b] = lineOf(line), d = [b[0] - a[0], b[1] - a[1]];
    const t = ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]);
    return [a[0] + t * d[0], a[1] + t * d[1]];
  };
  CH8.foot = (p, line) => { const f = foot1(P2(p), line); return [clean(f[0]), clean(f[1])]; };
  CH8.reflect = (x, line) => mapPts(x, (p) => { const f = foot1(p, line); return [clean(2 * f[0] - p[0]), clean(2 * f[1] - p[1])]; });
  const turn1 = (p, c, deg) => {
    const a = deg * RAD, cs = Math.cos(a), sn = Math.sin(a), dx = p[0] - c[0], dy = p[1] - c[1];
    return [c[0] + dx * cs - dy * sn, c[1] + dx * sn + dy * cs];
  };
  CH8.turn = (x, c, deg) => { const C = P2(c), d = num(deg); return mapPts(x, (p) => turn1(p, C, d).map(clean)); };
  CH8.slide = (x, v) => { const V = P2(v); return mapPts(x, (p) => [clean(p[0] + V[0]), clean(p[1] + V[1])]); };
  CH8.perpBisector = (p, q) => {
    const a = P2(p), b = P2(q);
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) < EPS) throw new Error('CH8.perpBisector: the two points coincide');
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    return [m, [m[0] - (b[1] - a[1]), m[1] + (b[0] - a[0])]];
  };
  const dirOf = (line) => { const [a, b] = lineOf(line), L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, u: [(b[0] - a[0]) / L, (b[1] - a[1]) / L] }; };
  CH8.meet = (l1, l2) => {
    const A = dirOf(l1), B = dirOf(l2), cr = A.u[0] * B.u[1] - A.u[1] * B.u[0];
    if (Math.abs(cr) < EPS) return null;
    const w = [B.a[0] - A.a[0], B.a[1] - A.a[1]], t = (w[0] * B.u[1] - w[1] * B.u[0]) / cr;
    return [clean(A.a[0] + t * A.u[0]), clean(A.a[1] + t * A.u[1])];
  };
  CH8.lineAngle = (l1, l2) => {
    const A = dirOf(l1).u, B = dirOf(l2).u;
    return clean(Math.atan2(Math.abs(A[0] * B[1] - A[1] * B[0]), Math.abs(A[0] * B[0] + A[1] * B[1])) / RAD);
  };
  const signed = (p, line) => { const { a, u } = dirOf(line), P = P2(p); return u[0] * (P[1] - a[1]) - u[1] * (P[0] - a[0]); };
  CH8.dist = (p, line) => clean(Math.abs(signed(p, line)));
  CH8.side = (p, line) => { const s = signed(p, line); return Math.abs(s) < EPS ? 0 : s > 0 ? 1 : -1; };

  // ------------------------------------------------------------ motions
  const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
  function motion(kind, apply, path, inverse, lines) {
    const T = (x) => mapPts(x, apply);
    T.kind = kind;
    T.path = (x, t) => mapPts(x, (p) => path(p, clamp01(t)));
    T.inverse = inverse;
    T.lines = lines;
    return T;
  }
  CH8.reflector = (line) => motion('reflect',
    (p) => CH8.reflect(p, line),
    (p, t) => {
      if (t >= 1) return CH8.reflect(p, line);
      const f = foot1(p, line), k = Math.cos(Math.PI * t);
      return [clean(f[0] + (p[0] - f[0]) * k), clean(f[1] + (p[1] - f[1]) * k)];
    },
    () => CH8.reflector(line), [line]);
  CH8.slider = (v) => motion('slide',
    (p) => CH8.slide(p, v),
    (p, t) => { const V = P2(v); return [p[0] + t * V[0], p[1] + t * V[1]]; },
    () => CH8.slider(() => { const V = P2(v); return [-V[0], -V[1]]; }), []);
  CH8.turner = (c, deg) => motion('turn',
    (p) => CH8.turn(p, c, deg),
    (p, t) => turn1(p, P2(c), t * num(deg)),
    () => CH8.turner(c, () => -num(deg)), []);
  CH8.then = (...parts) => {
    const Ts = parts.flat();
    if (!Ts.length || Ts.some((T) => typeof T !== 'function' || !T.path)) throw new Error('CH8.then: give one or more motions');
    const n = Ts.length;
    const all = (p) => Ts.reduce((q, T) => T(q), p);
    return motion('composite', all,
      (p, t) => {
        if (t >= 1) return all(p);
        const i = Math.min(n - 1, Math.floor(t * n));
        let q = p;
        for (let k = 0; k < i; k++) q = Ts[k](q);
        return Ts[i].path(q, t * n - i);
      },
      () => CH8.then(...Ts.map((T) => T.inverse()).reverse()), Ts.flatMap((T) => T.lines));
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = CH8; return; }
  if (!root.E || !root.W || typeof document === 'undefined') { root.CH8 = CH8; return; }

  // ------------------------------------------------------------ browser parts
  const { Anim, AnimGroup, LaggedStart, Succession, Create, Write, FadeIn, FadeOut, Indicate, ShowPassingFlash, Label, PathMob, Dot } = E;
  const ui = (scene) => scene.uiScale || 1;
  const own = (scene, a) => { a.scene = scene; return a; };
  const fadeAll = (scene, ms, runTime = 0.5) => own(scene, AnimGroup([...new Set(ms.filter(Boolean))].map((m) => FadeOut(m, { runTime }))));
  const boxOf = (pts, pad) => (pts.length
    ? [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad]
    : [-pad, -pad, pad, pad]);
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) sizeCache.set(key, W.measure(content, { tex: true, size }));
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  // a name as KaTeX: capitals upright, ℓ italic, primes and subscript digits as TeX; TeX passes through
  const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  function nameTex(name) {
    const s = String(name);
    if (s.includes('\\')) return s;
    let out = '', sub = '';
    const flush = () => { if (sub) { out += `_{${sub}}`; sub = ''; } };
    for (const ch of s) {
      if (SUB[ch]) { sub += SUB[ch]; continue; }
      flush();
      if (ch === '′' || ch === "'") out += "'";
      else if (ch === '″') out += "''";
      else if (ch === 'ℓ') out += '\\ell ';
      else if (/[A-Za-z0-9]/.test(ch)) out += `\\mathrm{${ch}}`;
      else out += ch;
    }
    flush();
    return out.trim();
  }
  CH8.nameTex = nameTex;

  // the tint list of the lesson (empty outside a lesson page)
  const tints = () => { try { return (root.player && root.player.tintList && root.player.tintList()) || []; } catch (e) { return []; } };
  const tintTex = (tex, list = tints()) => {
    if (!list.length || !root.P || !root.P.tint) return tex;
    const t = root.P.tint.tex(tex, list);
    if (t === tex) return t;
    try { katex.renderToString(t, { throwOnError: true }); return t; } catch (e) { return tex; }
  };
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // text with $…$ KaTeX, *italic* and **bold**, through the tint list
  function richHTML(text, list = tints()) {
    if (list.length && root.P && root.P.tint) return root.P.tint.captionHTML(text, list);
    let html = '';
    for (const part of String(text).split(/(\$[^$]+\$)/)) {
      if (!part) continue;
      if (part[0] === '$' && part.length > 1 && part[part.length - 1] === '$') {
        try { html += katex.renderToString(part.slice(1, -1), { throwOnError: false }); } catch (e) { html += esc(part); }
      } else {
        html += esc(part).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>');
      }
    }
    return html;
  }
  CH8.html = richHTML;

  // the page style of the HUD parts (one style element, added once)
  function addStyle() {
    if (document.getElementById('ch8-style')) return;
    const s = document.createElement('style');
    s.id = 'ch8-style';
    s.textContent = [
      '#labels .ch8-hud { position: absolute; left: 0; top: 0; box-sizing: border-box; color: #fff; font-family: var(--text-serif); white-space: normal;',
      '  overflow-wrap: break-word; will-change: transform, opacity; transform-origin: 50% 50%; pointer-events: none; }',
      '#labels .ch8-hud .katex { font-size: 1.08em; }',
      '#labels .ch8-card { background: #000; line-height: 1.35; }',
      '#labels .ch8-card .ch8-title { font-size: 0.82em; letter-spacing: 0.04em; margin-bottom: 0.3em; }',
      '#labels .ch8-item { display: flex; align-items: baseline; line-height: 1.3; }',
      '#labels .ch8-item .ch8-bullet { flex: 0 0 auto; color: #fff; }',
      '#labels .ch8-item .ch8-text { flex: 1 1 auto; min-width: 0; }',
      '#labels .ch8-hud .ch8-pulse { display: inline-block; }',
    ].join('\n');
    document.head.appendChild(s);
  }

  // the free stage (minus the chrome's edge zones and bands), in px
  const area = (scene) => {
    const b = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 };
    return { left: b.left, right: scene.size.w - b.right, top: b.top, bottom: scene.size.h - b.bottom };
  };
  // where a HUD block of w x h px goes, and the band it takes (for ctx.frame insets)
  function placeBlock(scene, place, w, h) {
    const A = area(scene), k = ui(scene), m = 12 * k, narrow = scene.size.w < 700;
    const cx = narrow ? scene.size.w / 2 : (A.left + A.right) / 2;
    const x = Math.max(0, Math.round(cx - w / 2));
    if (place === 'right') return { x: Math.round(A.right - m - w), y: Math.round(A.top + m), inset: { right: Math.ceil(w + 2 * m) } };
    if (place === 'left') return { x: Math.round(A.left + m), y: Math.round(A.top + m), inset: { left: Math.ceil(w + 2 * m) } };
    if (place === 'top') return { x, y: Math.round(A.top + m / 2), inset: { top: Math.ceil(h + 1.5 * m) } };
    return { x, y: Math.round(A.bottom - m / 2 - h), inset: { bottom: Math.ceil(h + 1.5 * m) } };
  }
  const PLACES = ['right', 'left', 'top', 'bottom'];

  let classes = null;
  const cls = () => classes || (classes = {
    // an HTML block in the label layer, at a px position; FadeIn's shift and Indicate's scale move it
    HudBox: class extends E.Mob {
      constructor(el, o = {}) { super(Object.assign({ space: 'hud' }, o)); this.el = el; this.x = o.x || 0; this.y = o.y || 0; }
      parentEl(scene) { return scene.labels; }
      createEl() { return this.el; }
      center() { const r = this.el.getBoundingClientRect(); return [this.x + r.width / 2, this.y + r.height / 2]; }
      draw() {
        const [ox, oy] = this.offset;
        this.el.style.transform = `translate(${(this.x + ox).toFixed(2)}px, ${(this.y + oy).toFixed(2)}px) scale(${this.scale})`;
        this.el.style.opacity = this.style.opacity;
      }
    },
    // a segment drawn from its middle outward (partial is the fraction shown)
    CenterLine: class extends E.PathMob {
      draw(scene) {
        const f = Math.max(0, Math.min(1, this.partial[1] - this.partial[0]));
        if (f >= 1) return super.draw(scene);
        const keep = [this.pts, this.partial], [a, b] = this.pts, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
        this.pts = [[m[0] + (a[0] - m[0]) * f, m[1] + (a[1] - m[1]) * f], [m[0] + (b[0] - m[0]) * f, m[1] + (b[1] - m[1]) * f]];
        this.partial = [0, 1];
        super.draw(scene);
        [this.pts, this.partial] = keep;
        if (f <= 0) this.el.setAttribute('opacity', 0);
      }
    },
  });
  const hudDiv = (className, css, html) => { addStyle(); const d = document.createElement('div'); d.className = 'ch8-hud ' + className; d.style.cssText = css; d.innerHTML = html; return d; };
  // the size of an HTML block as the label layer lays it out
  const measureEl = (scene, el) => {
    const keep = el.style.visibility;
    el.style.visibility = 'hidden';
    (scene.labels || document.body).appendChild(el);
    const r = el.getBoundingClientRect();
    el.remove();
    el.style.visibility = keep;
    return { w: Math.ceil(r.width), h: Math.ceil(r.height) };
  };

  // a name `gap` px from a point, on a heading given as a unit vector (a function)
  function nameLabel(scene, at, content, dir, o = {}) {
    const size = o.size ?? 19, gap = o.gap ?? 16;
    const lab = new Label(content, { at, size, color: o.color || WHITE, z: o.z ?? 12 });
    lab.addUpdater(() => {
      const [ux, uy] = dir(), m = measureTex(lab.content, size * ui(scene)), off = gap * ui(scene) + half(m, ux, uy);
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  }

  // a convex hull (Andrew's monotone chain)
  function hull(pts) {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (P.length < 3) return P;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 0) hi.pop(); hi.push(p); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  }
  const padHull = (pts, pad) => hull(pts.flatMap((p) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [p[0] + pad * Math.cos(k * Math.PI / 4), p[1] + pad * Math.sin(k * Math.PI / 4)])));
  CH8.hull = hull;

  // ------------------------------------------------------------ CH8.figure
  // `from` (internal): { src, T } for an image, whose points are T(src point), live.
  function figure(scene, spec = {}, o = {}, from = null) {
    const st = Object.assign({ color: WHITE, width: 2, z: 0, names: true, size: 19, nameGap: 16, look: 'line', prime: '', rename: null }, o);
    const tracing = st.look === 'tracing';
    const stroke = o.color ?? (tracing ? GREY : WHITE);
    const dotColor = o.dotColor ?? stroke;
    const PT = spec.points || {};
    const ids = Object.keys(PT);
    const F = { id: spec.id || 'fig', spec, opts: st };
    for (const pa of spec.paths || []) for (const r of pa.pts || []) if (typeof r === 'string' && !(r in PT)) throw new Error(`CH8.figure: no point "${r}" in ${F.id}`);
    const raw = from ? (ref) => from.src.pos(ref) : (ref) => (typeof ref === 'string' ? P2(PT[ref].p) : P2(ref));
    let map = from ? (q) => from.T(q) : (q) => q;
    F.pos = (ref) => map(raw(ref));
    F.p = (id) => { if (!(id in PT)) throw new Error(`CH8.figure: no point "${id}" in ${F.id}`); return F.pos(id); };
    F.pts = () => Object.fromEntries(ids.map((id) => [id, F.p(id)]));
    // names: the base name (renamed), then the prime
    F.baseName = (id) => {
      const n = from ? from.src.baseName(id) : (PT[id].name ?? id);
      return st.rename && n in st.rename ? st.rename[n] : n;
    };
    F.name = (id) => { const n = F.baseName(id); return n ? n + (st.prime || '') : ''; };
    // a name heading given by nameDeg travels with the figure; otherwise names point away from the figure's center
    F._explicit = (id) => (from ? from.src._explicit(id) : PT[id].nameDeg != null);
    const centroid = () => { const ps = ids.map(F.p); return [ps.reduce((s, p) => s + p[0], 0) / ps.length, ps.reduce((s, p) => s + p[1], 0) / ps.length]; };
    F.nameDir = (id) => {
      const at = F.p(id);
      if (F._explicit(id)) {
        const R = from ? from.src.nameDir(id) : [Math.cos(PT[id].nameDeg * RAD), Math.sin(PT[id].nameDeg * RAD)];
        const b = raw(id), d = 1e-3, q = map([b[0] + R[0] * d, b[1] + R[1] * d]), v = [q[0] - at[0], q[1] - at[1]], L = Math.hypot(v[0], v[1]);
        return L > 1e-9 ? [v[0] / L, v[1] / L] : R;
      }
      const c = centroid(), v = [at[0] - c[0], at[1] - c[1]], L = Math.hypot(v[0], v[1]);
      return L > 1e-9 ? [v[0] / L, v[1] / L] : [0, 1];
    };

    const paths = (spec.paths || []).map((pa) => {
      const m = new PathMob(pa.pts.map(F.pos), { closed: !!pa.closed, stroke, width: pa.width ?? st.width, z: st.z, cap: 'round', join: 'round' });
      if (pa.dash) m.style.dash = pa.dash;
      if (tracing && pa.closed) { m.style.fill = WHITE; m.style.fillOpacity = 0.08; }
      m.addUpdater(() => { m.pts = pa.pts.map(F.pos); });
      return m;
    });
    const hasDot = (id) => (from ? from.src._hasDot(id) : PT[id].dot !== false);
    F._hasDot = hasDot;
    const dots = ids.filter(hasDot).map((id) => {
      const d = new Dot(F.p(id), { r: 4, style: { fill: dotColor, stroke: 'none', width: 0 }, z: st.z + 1, attrs: { 'data-fig-pt': `${F.id}:${id}` } });
      d.addUpdater(() => { d.p = F.p(id); });
      d.ptId = id;
      return d;
    });
    const names = st.names ? ids.filter((id) => F.name(id)).map((id) => {
      const l = nameLabel(scene, () => F.p(id), nameTex(F.name(id)), () => F.nameDir(id), { size: st.size, gap: st.nameGap, color: WHITE, z: st.z + 2 });
      l.ptId = id;
      return l;
    }) : [];
    F.paths = paths; F.dots = dots; F.names = names;
    Object.defineProperty(F, 'mobs', { get: () => [...paths, ...dots, ...names] });
    const shapes = () => [...paths, ...dots];
    const placeNow = () => own(scene, new Anim({ runTime: 0 }, {
      begin: () => { for (const m of F.mobs) { m.partial = [0, 1]; if (m instanceof Label) m.reveal = 1; scene.add(m); } },
    }));

    F.show = (so = {}) => {
      const rt = so.runTime ?? 1.2;
      if (rt <= 0) return placeNow();
      return own(scene, Succession([
        LaggedStart(paths.map((m) => Create(m, { runTime: rt })), { lagRatio: so.lag ?? 0.08 }),
        AnimGroup([...dots.map((d) => FadeIn(d, { runTime: 0.4 })), ...names.map((n) => Write(n, { runTime: 0.6 }))]),
      ]));
    };
    F.hide = (so = {}) => fadeAll(scene, F.mobs, so.runTime ?? 0.5);

    F.image = (T, io = {}) => {
      if (typeof T !== 'function' || !T.path) throw new Error('CH8.figure: image() needs a motion (CH8.reflector, slider, turner or then)');
      const img = figure(scene, spec, {
        color: io.color ?? stroke, dotColor: io.dotColor ?? io.color ?? dotColor, width: st.width, z: io.z ?? st.z,
        names: io.names ?? st.names, size: st.size, nameGap: st.nameGap, look: io.look ?? st.look, prime: io.prime ?? '′', rename: io.rename ?? null,
      }, { src: F, T });
      img.id = io.id || `${F.id}-image`;
      return img;
    };
    F.motion = from ? from.T : null;
    F.source = from ? from.src : null;

    F.arrive = (ao = {}) => {
      if (!from) throw new Error('CH8.figure: arrive() is for a figure made by image()');
      const rt = ao.runTime ?? 1.4, T = from.T;
      const write = AnimGroup(names.map((n) => Write(n, { runTime: 0.6 })));
      if ((ao.how || 'move') === 'fade') {
        return own(scene, Succession([
          new Anim({ runTime: 0 }, { begin: () => { map = (q) => T(q); } }),
          AnimGroup(shapes().map((m) => FadeIn(m, { runTime: Math.max(0.3, rt * 0.6) }))), write,
        ]));
      }
      const move = new Anim({ runTime: rt }, {
        begin: () => {
          map = (q) => T.path(q, 0);
          for (const m of shapes()) { m.partial = [0, 1]; scene.add(m); }
        },
        update: (a) => { map = (q) => T.path(q, a); },
        finish: () => { map = (q) => T(q); },
      });
      return own(scene, Succession([move, write]));
    };

    F.moveBy = (T, mo = {}) => {
      if (typeof T !== 'function' || !T.path) throw new Error('CH8.figure: moveBy() needs a motion');
      let m0 = null;
      return own(scene, new Anim({ runTime: mo.runTime ?? 1.2 }, {
        begin: () => { m0 = map; },
        update: (a) => { const b = m0; map = (q) => T.path(b(q), a); },
        finish: () => { const b = m0; map = (q) => T(b(q)); },
      }));
    };

    F.copy = (co = {}) => {
      const pts = {};
      for (const id of ids) {
        const d = F.nameDir(id);
        pts[id] = { p: F.p(id).slice(), name: F.name(id), dot: hasDot(id), nameDeg: F._explicit(id) ? Math.atan2(d[1], d[0]) / RAD : undefined };
      }
      const pathsNow = (spec.paths || []).map((pa) => Object.assign({}, pa, { pts: pa.pts.map((r) => (typeof r === 'string' ? r : F.pos(r).slice())) }));
      // a tracing copy is grey unless a color is given
      const look = co.look ?? st.look, plain = look === 'tracing' && co.color === undefined;
      const c = figure(scene, { id: co.id || `${F.id}-copy`, paths: pathsNow, points: pts }, Object.assign({
        color: plain ? undefined : stroke, dotColor: plain ? undefined : dotColor, width: st.width, z: st.z, names: st.names, size: st.size, nameGap: st.nameGap, look: st.look,
      }, co, { prime: '', rename: null }));
      return c;
    };

    F.pickable = (po = {}) => {
      const pad = po.pad ?? 0.25;
      const mob = {
        style: { stroke, width: st.width },
        set(props) {
          for (const m of paths) m.set(Object.fromEntries(Object.entries(props).filter(([k]) => ['stroke', 'width', 'dash', 'opacity'].includes(k))));
          for (const k of ['stroke', 'width']) if (props[k] !== undefined) mob.style[k] = props[k];
          scene.requestRender();
          return mob;
        },
      };
      const hit = new PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, fill: '#000000', fillOpacity: 0, z: st.z + 30, attrs: { 'data-fig': F.id } });
      hit.addUpdater(() => { const h = padHull(F.allPts(), pad); if (h.length >= 3) hit.pts = h; });
      return { mob, hit };
    };
    F.allPts = () => [...(spec.paths || []).flatMap((pa) => pa.pts.map(F.pos)), ...ids.map(F.p)];
    F.set = (so = {}) => {
      const ps = {};
      if (so.color !== undefined) ps.stroke = so.color;
      for (const k of ['width', 'dash', 'opacity']) if (so[k] !== undefined) ps[k] = so[k];
      for (const m of paths) m.set(ps);
      for (const d of dots) { if (so.color !== undefined) d.set({ fill: so.color }); if (so.opacity !== undefined) d.set({ opacity: so.opacity }); }
      if (so.opacity !== undefined) for (const n of names) n.set({ opacity: so.opacity });
      scene.requestRender();
      return F;
    };
    F.flash = () => own(scene, AnimGroup(paths.map((m) => Indicate(m, { scale: 1.12, runTime: 1 }))));
    F.region = (pad = 0.5) => boxOf(F.allPts(), pad);
    return F;
  }
  CH8.figure = (scene, spec, opts) => figure(scene, spec, opts || {}, null);

  // ------------------------------------------------------------ CH8.mirror
  // the visible free stage in world units, `m` px in from its edges
  const viewBox = (scene, m) => {
    const A = area(scene), a = scene.cam.toWorld([A.left + m, A.bottom - m]), b = scene.cam.toWorld([A.right - m, A.top + m]);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };
  CH8.viewBox = (scene, m = 0) => viewBox(scene, m);
  CH8.mirror = (scene, line, o = {}) => {
    const st = Object.assign({ name: 'ℓ', color: '#C08CE8', nameColor: null, clip: null, width: 2.5, dash: null, arrows: true, nameAt: 0.92, nameSide: 1, size: 19, z: 1 }, o);
    const M = {};
    M.line = () => lineOf(line);
    M.ends = () => {
      const [p, q] = M.line(), c = G.clipLine(p, q, st.clip ? pt(st.clip) : viewBox(scene, 6 * ui(scene)));
      return c || [p, q];
    };
    const ln = new (cls().CenterLine)(M.ends(), { stroke: st.color, width: st.width, z: st.z, cap: 'round' });
    if (st.dash) ln.style.dash = st.dash;
    ln.addUpdater(() => { ln.pts = M.ends(); });
    const dirv = () => { const [p, q] = M.ends(); return [q[0] - p[0], q[1] - p[1]]; };
    const heads = st.arrows ? [
      W.chevron(() => M.ends()[1], dirv, { stroke: st.color, width: st.width, z: st.z }),
      W.chevron(() => M.ends()[0], () => { const d = dirv(); return [-d[0], -d[1]]; }, { stroke: st.color, width: st.width, z: st.z }),
    ] : [];
    const anchor = () => { const [p, q] = M.ends(), t = st.nameAt; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; };
    const ndir = () => { const d = dirv(), L = Math.hypot(d[0], d[1]) || 1, s = st.nameSide < 0 ? -1 : 1; return [-d[1] / L * s, d[0] / L * s]; };
    const name = st.name ? nameLabel(scene, anchor, nameTex(st.name), ndir, { size: st.size, gap: 10, color: st.nameColor || st.color, z: st.z + 2 }) : null;
    M.lineMob = ln; M.heads = heads; M.nameMob = name;
    Object.defineProperty(M, 'mobs', { get: () => [ln, ...heads, ...(name ? [name] : [])] });
    M.show = (so = {}) => own(scene, Succession([
      Create(ln, { runTime: so.runTime ?? 0.9 }),
      AnimGroup([...heads.map((h) => FadeIn(h, { runTime: 0.3 })), ...(name ? [Write(name, { runTime: 0.5 })] : [])]),
    ]));
    M.hide = () => fadeAll(scene, M.mobs);
    M.flash = () => own(scene, AnimGroup([ShowPassingFlash(ln, { color: WHITE, runTime: 1 }), ...(name ? [Indicate(name, { scale: 1.25, runTime: 1 })] : [])]));
    // chevrons never take a dash
    const k0 = (ps, isLine) => (isLine ? ps : Object.fromEntries(Object.entries(ps).filter(([k]) => k !== 'dash')));
    M.set = (so = {}) => {
      const ps = {};
      if (so.color !== undefined) { ps.stroke = so.color; st.color = so.color; if (name && !st.nameColor) name.color = so.color; }
      for (const k of ['width', 'dash', 'opacity']) if (so[k] !== undefined) ps[k] = so[k];
      for (const m of [ln, ...heads]) m.set(k0(ps, m === ln));
      if (so.opacity !== undefined && name) name.set({ opacity: so.opacity });
      scene.requestRender();
      return M;
    };
    M.region = (pad = 0.5) => boxOf(M.line(), pad);
    return M;
  };

  // ------------------------------------------------------------ CH8.pointGuess
  CH8.pointGuess = (scene, o = {}) => {
    const st = Object.assign({ id: 'pg', bounds: [-5, -5, 5, 5], start: null, snap: 0, r: 8, label: 'Tap to place your guess', z: 40 }, o);
    const k = ui(scene);
    const w = W.base();
    const [x0, y0, x1, y1] = st.bounds;
    let spot = null, committed = false;
    const drafts = [], commits = [];
    const fit = (p) => {
      let x = Math.max(x0, Math.min(x1, p[0])), y = Math.max(y0, Math.min(y1, p[1]));
      if (st.snap > 0) {
        const s = st.snap, g = (v, lo, hi) => { let r = Math.round(v / s) * s; if (r < lo - 1e-9) r += s; if (r > hi + 1e-9) r -= s; return r; };
        x = g(x, x0, x1); y = g(y, y0, y1);
      }
      return [clean(x), clean(y)];
    };
    const overlay = new PathMob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: WHITE, strokeOpacity: 0, width: 1.5, dash: '5 5', fill: '#000000', fillOpacity: 0, hit: 'all', z: st.z,
      attrs: { 'data-track': st.id, tabindex: 0, role: 'button', 'aria-label': st.label } });
    const at = () => spot || [0, 0];
    const arm = (dx, dy) => {
      const m = new PathMob([[0, 0], [0, 0]], { stroke: GUESS, width: 1.5, strokeOpacity: 0.85, z: st.z + 1, cap: 'butt' });
      m.addUpdater(() => {
        const s = at(), u = 1 / scene.cam.s * k, a = (st.r + 4) * u, b = (st.r + 14) * u;
        m.pts = [[s[0] + dx * a, s[1] + dy * a], [s[0] + dx * b, s[1] + dy * b]];
        m.style.opacity = spot ? 1 : 0;
      });
      return m;
    };
    const arms = [arm(1, 0), arm(-1, 0), arm(0, 1), arm(0, -1)];
    const ring = new Dot([0, 0], { r: st.r + 7, style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z: st.z + 1 });
    const dot = new Dot([0, 0], { r: st.r, style: { fill: GUESS, stroke: 'none' }, z: st.z + 2 });
    const hit = new Dot([0, 0], { r: Math.max(22, st.r + 14), style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: st.z + 3, attrs: { 'data-marker': st.id, 'aria-hidden': 'true' } });
    for (const m of [ring, dot, hit]) m.addUpdater(() => { m.p = at(); });
    dot.addUpdater(() => { dot.style.opacity = spot ? 1 : 0; });
    hit.addUpdater(() => { hit.hit = spot && !w.locked ? 'all' : false; });
    w.mobs = [overlay, ...arms, ring, dot, hit];
    scene.add(...w.mobs);
    let focused = false;
    const showRing = () => { ring.style.opacity = focused && spot && !w.locked ? 1 : 0; overlay.style.strokeOpacity = focused && !spot && !w.locked ? 0.5 : 0; scene.requestRender(); };

    const put = (p, commit) => {
      spot = fit(p);
      const first = commit && !committed;
      if (commit) committed = true;
      if (committed) w.draft = spot.slice();
      for (const f of drafts) f(spot.slice());
      if (first) for (const f of commits) f(spot.slice());
      overlay.el.setAttribute('aria-label', `${st.label}: (${spot[0]}, ${spot[1]})`);
      showRing();
      scene.requestRender();
      if (committed) w.emit();
    };
    w.pos = () => (spot ? spot.slice() : null);
    w.committed = () => committed;
    w.onDraft = (fn) => { drafts.push(fn); return w; };
    w.onCommit = (fn) => { commits.push(fn); return w; };
    w.value = () => w.draft;
    w.setDraft = (p) => {
      if (p === undefined || p === null) { spot = null; committed = false; w.draft = undefined; showRing(); w.emit(); return; }
      put(P2(p), true);
    };
    const worldAt = (e) => scene.cam.toWorld(W.local(scene, e));
    W.draggable(overlay.el, { move: (e) => { if (!w.locked) put(worldAt(e), true); } });
    let grab = [0, 0];
    W.draggable(hit.el, {
      // a grab area that has not caught up with a new spot yet acts like a tap on the overlay
      start: (e) => { const q = worldAt(e), s = at(); grab = Math.hypot(q[0] - s[0], q[1] - s[1]) * scene.cam.s > Math.max(22, st.r + 14) ? [0, 0] : [s[0] - q[0], s[1] - q[1]]; },
      move: (e) => { if (w.locked) return; const q = worldAt(e); put([q[0] + grab[0], q[1] + grab[1]], true); },
    });
    overlay.el.addEventListener('focus', () => { focused = true; showRing(); });
    overlay.el.addEventListener('blur', () => { focused = false; showRing(); });
    overlay.el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      const home = () => (st.start ? P2(st.start) : [(x0 + x1) / 2, (y0 + y1) / 2]);
      const step = Math.max(st.snap || 0, e.shiftKey ? 0.5 : 0.1);
      const mv = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
      if (mv) {
        e.preventDefault(); e.stopPropagation();
        put(spot ? [spot[0] + mv[0] * step, spot[1] + mv[1] * step] : home(), false);
        return;
      }
      if ((e.key === 'Enter' || e.key === ' ') && !committed) {
        e.preventDefault(); e.stopPropagation();
        put(spot || home(), true);
      }
    });
    w.lock = () => {
      w.locked = true;
      overlay.set({ hit: false }); overlay.el.setAttribute('tabindex', -1);
      hit.hit = false;
      showRing();
    };
    if (st.start) { spot = fit(P2(st.start)); showRing(); }
    w.judge = (truth, tol = 0.6) => {
      if (!w.draft) return 'wrong';
      const T = P2(truth);
      return Math.hypot(w.draft[0] - T[0], w.draft[1] - T[1]) <= tol + 1e-9 ? 'right' : 'wrong';
    };
    let judged;
    w.judged = () => judged;
    w.reveal = (truth, ro = {}) => {
      const tol = ro.tol ?? 0.6, rt = ro.runTime ?? 1;
      const T = () => P2(truth);
      judged = w.draft ? w.judge(T(), tol) : undefined;
      const pick = w.draft ? w.draft.slice() : null;
      // the answer sits on top of the guess, smaller, so a close guess still shows both
      const tdot = new Dot(T(), { r: Math.max(4, st.r - 3), style: { fill: TRUTH, stroke: 'none' }, z: st.z + 3 });
      tdot.addUpdater(() => { tdot.p = T(); });
      const made = [tdot];
      // the name heads along nameDeg, unless the pick is close by or lies that way: then it heads away from the pick
      const d0 = (ro.nameDeg ?? 45) * RAD, given = [Math.cos(d0), Math.sin(d0)];
      const apart = () => { if (!pick) return null; const t = T(), v = [t[0] - pick[0], t[1] - pick[1]], L = Math.hypot(v[0], v[1]); return L * scene.cam.s > 3 ? { v: [v[0] / L, v[1] / L], px: L * scene.cam.s } : null; };
      const nameDir = () => { const a = apart(); if (a && (a.px < 40 * k || -a.v[0] * given[0] - a.v[1] * given[1] > Math.cos(40 * RAD))) return a.v; return given; };
      const markDir = () => { const a = apart(); if (a) return [-a.v[0], -a.v[1]]; return ro.name ? [-given[0], -given[1]] : [Math.SQRT1_2, Math.SQRT1_2]; };
      const first = [Create(tdot, { runTime: 0.5 * rt })];
      if (ro.name) {
        const lab = nameLabel(scene, T, nameTex(ro.name), nameDir, { size: ro.size ?? 19, gap: 12, color: WHITE, z: st.z + 4 });
        made.push(lab);
        first.push(Write(lab, { runTime: 0.6 * rt }));
      }
      const then = [];
      if (pick) {
        // the mark sits beside the pick, on the side away from the answer and its name
        const u = markDir(), off = { dx: u[0] * 22 * k, dy: -u[1] * 22 * k };
        if (judged === 'right') {
          const m = W.mark(pick, true, off);
          m.z = st.z + 4;
          made.push(m); then.push(FadeIn(m, { runTime: 0.5 * rt }));
        } else {
          const seg = new PathMob([pick, T()], { stroke: GREY, width: 1.5, dash: '6 5', z: st.z, cap: 'butt' });
          seg.addUpdater(() => { seg.pts = [pick, T()]; });
          made.push(seg); then.push(Create(seg, { runTime: 0.6 * rt }));
          if (ro.markWrong) {
            const m = W.mark(pick, false, off);
            m.z = st.z + 4;
            made.push(m); then.push(FadeIn(m, { runTime: 0.5 * rt }));
          }
        }
      }
      w.mobs.push(...made);
      w.revealMobs = made;
      return own(scene, Succession([AnimGroup(first), ...(then.length ? [AnimGroup(then)] : [])]));
    };
    w.region = (pad = 0) => [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
    return w;
  };

  // ------------------------------------------------------------ HUD parts
  const pickPlace = (scene, p) => (PLACES.includes(p) ? p : scene.size.w < 700 ? 'bottom' : 'right');
  const hexRgb = (c) => { const v = E.hexToRgb(c); return `rgb(${v[0]}, ${v[1]}, ${v[2]})`; };

  // ------------------------------------------------------------ CH8.card
  CH8.card = (scene, o = {}) => {
    const k = ui(scene), narrow = scene.size.w < 700;
    const place = pickPlace(scene, o.place);
    const size = (o.size ?? (narrow ? 15 : 17)) * k;
    const width = Math.min(o.width != null ? o.width * k : narrow ? scene.size.w - 32 : 360 * k, scene.size.w - 32);
    const titleColor = o.titleColor || GREY, frame = o.frame !== false;
    let list = tints();
    const body = () => `${o.title ? `<div class="ch8-title" style="color:${titleColor}">${richHTML(o.title, list)}</div>` : ''}<div class="ch8-body">${richHTML(o.text || '', list)}</div>`;
    const el = hudDiv('ch8-card', `width:${width}px;font-size:${size.toFixed(2)}px;padding:${(9 * k).toFixed(1)}px ${(13 * k).toFixed(1)}px;` +
      `border:${frame ? `1.5px solid ${GREY}` : 'none'};`, body());
    const dim = measureEl(scene, el);
    const at = placeBlock(scene, place, width, dim.h);
    const mob = new (cls().HudBox)(el, { x: at.x, y: at.y, z: 60 });
    const C = { el, mob, mobs: [mob], place };
    C.show = (so = {}) => own(scene, FadeIn(mob, { runTime: so.runTime ?? 0.6, shift: [0, 8 * k] }));
    C.hide = () => fadeAll(scene, [mob], 0.5);
    C.flash = () => own(scene, AnimGroup([
      Indicate(mob, { scale: 1.04, runTime: 0.9 }),
      new Anim({ runTime: 0.9, rateFunc: E.rate.thereAndBack }, {
        update: (a) => { if (frame) el.style.borderColor = E.lerpColor(GREY, WHITE, a); },
        finish: () => { if (frame) el.style.borderColor = GREY; },
      }),
    ]));
    C.highlight = (phrase, color) => {
      let hits = [];
      return own(scene, new Anim({ runTime: 1, rateFunc: E.rate.linear }, {
        begin: () => {
          if (root.P && root.P.tint) {
            const add = root.P.tint.compile([[phrase, color]]);
            list = [...tints(), ...add].sort((a, b) => b.pattern.length - a.pattern.length || (a.pattern < b.pattern ? -1 : 1));
            el.innerHTML = body();
          }
          const want = hexRgb(color);
          hits = [...el.querySelectorAll('.ch8-body *')].filter((e) => e.style.color && getComputedStyle(e).color === want)
            .map((e) => (e.closest('.katex-html') || e));
          hits = [...new Set(hits)];
          for (const h of hits) h.classList.add('ch8-pulse');
        },
        update: (a) => { const s = 1 + 0.18 * E.rate.thereAndBack(a); for (const h of hits) h.style.transform = `scale(${s.toFixed(4)})`; },
        finish: () => { for (const h of hits) h.style.transform = ''; },
      }));
    };
    C.inset = () => Object.assign({}, at.inset);
    C.box = () => el.getBoundingClientRect();
    return C;
  };

  // ------------------------------------------------------------ CH8.eqs
  CH8.eqs = (scene, o = {}) => {
    const k = ui(scene), narrow = scene.size.w < 700;
    const place = pickPlace(scene, o.place);
    const fontPx = o.size ?? (narrow ? 16 : 19);
    const width = Math.min(o.width != null ? o.width * k : narrow ? scene.size.w - 32 : 340 * k, scene.size.w - 32);
    const gap = 8 * k;
    const rows = [], byId = new Map();
    const numW = () => (rows.some((r) => r.num) ? Math.max(...rows.filter((r) => r.num).map((r) => measureTex(r.num, fontPx * k).w)) + 8 * k : 0);
    // a line's font size: the given size, smaller when the line would not fit the width
    const fitSize = (tex) => { const m = measureTex(tex, fontPx * k), room = width - numW(); return m.w > room ? Math.max(fontPx * 0.6, fontPx * room / m.w) : fontPx; };
    let at = { x: 0, y: 0, inset: {} };
    const layout = () => {
      const hs = rows.map((r) => Math.max(measureTex(r.shown, r.label.size * k).h, fontPx * k * 1.2));
      const H = hs.reduce((s, h) => s + h, 0) + gap * Math.max(0, rows.length - 1);
      at = placeBlock(scene, place, width, H);
      let y = at.y;
      rows.forEach((r, i) => { r.y = y + hs[i] / 2; r.h = hs[i]; y += hs[i] + gap; });
      const nw = numW();
      for (const r of rows) r.x = at.x + nw;
      for (const r of rows) r.nx = at.x;
    };
    const mkLabel = (r, tex) => {
      const shown = tintTex(tex);
      const lab = new Label(shown, { space: 'hud', at: () => [r.x, r.y], align: 'left', size: fitSize(shown), color: r.color, z: 60 });
      lab.texSrc = tex;
      return lab;
    };
    const Q = { mobs: [] };
    Object.defineProperty(Q, 'mobs', { get: () => rows.flatMap((r) => [r.label, ...(r.numLab ? [r.numLab] : [])]) });
    const get = (id) => { const r = byId.get(id); if (!r) throw new Error(`CH8.eqs: no line "${id}"`); return r; };
    Q.add = (id, tex, ao = {}) => {
      if (byId.has(id)) throw new Error(`CH8.eqs: line "${id}" exists`);
      const r = { id, tex, color: ao.color || WHITE, num: ao.num || (o.numbered ? `(${rows.length + 1})` : null), x: 0, y: 0, nx: 0 };
      r.label = mkLabel(r, tex);
      r.shown = r.label.content;
      if (r.num) r.numLab = new Label(r.num, { space: 'hud', at: () => [r.nx, r.y], align: 'left', size: fontPx, color: GREY, z: 60 });
      rows.push(r); byId.set(id, r);
      layout();
      for (const q of rows) { const s = fitSize(q.shown); if (q.label.size !== s) q.label.size = s; }
      return Q;
    };
    const idsOf = (ids) => (ids == null ? rows.map((r) => r.id) : [].concat(ids));
    Q.show = (ids, so = {}) => own(scene, LaggedStart(idsOf(ids).map((id) => {
      const r = get(id);
      return AnimGroup([Write(r.label, { runTime: 0.9 }), ...(r.numLab ? [FadeIn(r.numLab, { runTime: 0.5 })] : [])]);
    }), { lagRatio: so.lag ?? 0.3 }));
    Q.hide = (ids) => fadeAll(scene, idsOf(ids).flatMap((id) => { const r = get(id); return [r.label, r.numLab]; }));
    Q.morph = (id, tex, mo = {}) => {
      const r = get(id), from = r.label, to = mkLabel(r, tex);
      const extra = [].concat(mo.extra || []).map((x) => get(x).label);
      r.label = to; r.tex = tex; r.shown = to.content;
      layout();
      return own(scene, E.TransformMatchingTex(from, to, { extra, key: mo.key || [], runTime: mo.runTime ?? 1.2 }));
    };
    Q.tex = (id) => get(id).tex;
    Q.label = (id) => get(id).numLab || null;
    Q.line = (id) => get(id).label;
    Q.rowBox = (id) => { const r = get(id); return r.label.el && r.label.scene ? r.label.el.getBoundingClientRect() : null; };
    Q.inset = () => Object.assign({}, rows.length ? at.inset : {});
    Q.place = place;
    return Q;
  };

  // ------------------------------------------------------------ CH8.list
  CH8.list = (scene, items, o = {}) => {
    if (!Array.isArray(items) || !items.length) throw new Error('CH8.list: no items');
    const k = ui(scene), narrow = scene.size.w < 700, A = area(scene);
    const width = Math.min(o.width != null ? o.width * k : narrow ? scene.size.w - 32 : 520 * k, scene.size.w - 32);
    const x = narrow ? Math.round((scene.size.w - width) / 2) : Math.round((A.left + A.right) / 2 - width / 2);
    const top = Math.max(A.top + 8 * k, Math.round(scene.size.h * (o.top ?? 0.12)));
    const list = tints();
    let size = (o.size ?? (narrow ? 15 : 17)) * k;
    const gap = 10 * k;
    const make = (s) => items.map((t, i) => hudDiv('ch8-item', `width:${width}px;font-size:${s.toFixed(2)}px;`,
      `<span class="ch8-bullet" style="width:${(o.numbered ? 1.6 : 1.1).toFixed(1)}em">${o.numbered ? `${i + 1}.` : '•'}</span><span class="ch8-text">${richHTML(t, list)}</span>`));
    let els, dims;
    for (;;) {
      els = make(size);
      dims = els.map((e) => measureEl(scene, e));
      const total = dims.reduce((s, d) => s + d.h, 0) + gap * (items.length - 1);
      if (top + total <= A.bottom - 8 * k || size <= 12 * k) break;
      size -= 0.5 * k;
    }
    const line = size * 1.3;
    let y = top;
    const mobs = els.map((el, i) => { const m = new (cls().HudBox)(el, { x, y, z: 60 }); y += dims[i].h + gap; return m; });
    const bottom = y - gap;
    const L = { els, mobs, size };
    L.lines = () => dims.map((d) => Math.round(d.h / line));
    if (narrow && L.lines().some((n) => n > 3)) console.warn(`CH8.list: an item takes more than 3 lines at ${scene.size.w} px`);
    L.show = (so = {}) => own(scene, LaggedStart(mobs.map((m) => FadeIn(m, { runTime: 0.6, shift: [0, 6 * k] })), { lagRatio: so.lag ?? 0.35 }));
    L.hide = () => fadeAll(scene, mobs, 0.5);
    L.inset = () => ({ top: Math.ceil(bottom - A.top + 12 * k) });
    L.box = () => [x, top, width, bottom - top];
    return L;
  };

  root.CH8 = CH8;
})(typeof window !== 'undefined' ? window : globalThis);
