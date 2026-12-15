/* src/ch9.js */
// Chapter 9 figures: window.CH9. Loaded after ch5.js (it uses CH5.seg, CH5.kind, AN.arc, W and E).
// The pure helpers (CH9.area, CH9.foot, CH9.heron, CH9.num, CH9.onLine, CH9.onCircle) also load in Node (module.exports).
//
// FINAL API
//   World units, y up. A point argument is [x, y] or a function returning [x, y]; mobs built from function points re-read
//   them every frame. Sizes in px are CSS px x scene.uiScale. KaTeX labels go through E.Label.
//   Every method that animates returns an engine Anim whose finish() sets the exact final state, so instant mode and
//   rebuilds land on the same picture. A hide() made before its mobs are on stage still removes them when it runs.
//   Default colors are white #FFFFFF and gray #888888; the lesson passes every quantity color. The one exception is
//   readout.mark(id), whose frame is the truth blue #58C4DD. Only CH9.handle takes input.
//   Every object has mobs (an array) and region(pad) -> [x0, y0, x1, y1]. HUD objects (readout, eqs, card) also have
//   inset() -> { right } | { top } | { bottom } in px, for ctx.frame(region, { insets }). A HUD object's `offset` (px) moves
//   it further from its edge, so two HUD objects on one edge can stack (eqs(scene, { offset: card.inset().top })).
//
//   CH9.area(pts) -> shoelace area, >= 0
//   CH9.foot(p, a, b) -> { p, t, inside, d }      the foot of the perpendicular from p to line ab
//   CH9.heron(a, b, c) -> { s, f: [s, s-a, s-b, s-c], area2, area (NaN when area2 < -1e-9), kind: CH5.kind(a, b, c) }
//   CH9.num(v, { dp = 1, tex = false }) -> '1,296' | '56.25' | '−1' | '3{,}780' (tex)
//   CH9.onLine(a, b, { t0 = 0, t1 = 1 }) -> project fn      CH9.onCircle(c, r, { from, to }) -> project fn (headings, degrees)
//
//   CH9.region(scene, pts, { id, color, fill = color, fillOpacity 0.25, width 2, dash, z 5, label '' | KaTeX | 'area' | (area) => KaTeX,
//                            labelColor = color, labelAt, size 18, dp 1 })
//     -> { pts(), area(), centroid(), show({ runTime 1 }), hide(), fill(color, { opacity, runTime 0.6 }), flash(),
//          set({ color, fill, fillOpacity, width, dash, label, labelColor }), moveTo(pts2, { runTime 1 }),
//          isometry({ shift [0, 0], turn 0, about = centroid, flip null | [p, q] }, { runTime 1.2 }), copy(opts), region(pad 0.3),
//          mobs, line, fillMob, label }      (moveTo and isometry replace a function `pts` with their end vertices)
//   CH9.grid(scene, origin, u, v, nu, nv, { color #888888, width 1, fill '#5CD0B3', fillOpacity 0.3, z 3, order 'row' | 'cell',
//                                           counter: null | { at, size 20, color #FFFFFF, place 'hud' | 'world', tex: (n) => KaTeX } })
//     -> { cells() [{ i, j, pts, frac }], showLines({ runTime 1 }), fill({ only: (cell { i, j, frac }) => bool, upTo = all (cells, in row order, after `only`), by = order, lag 0.08, runTime }),
//          unfill(), count(), set({ nu, nv, upTo ('all' | n) }), morph({ u, v, origin }, { runTime 1.5 }), at(s, t),
//          highlight(i, j, { color #FFFFFF }), hide(), region(pad 0.2), mobs, lines, counter }
//   CH9.altitude(scene, from, a, b, { color, width 2.5, ext true, extColor #888888, extDash '6 5', right true, markColor = color,
//                                     foot: null | { name, dot false, nameDeg }, label '' | KaTeX | 'length', labelColor, dp 1, unit '',
//                                     size 17, side 'auto', away (default: the base end nearer the foot), z 10 })
//     -> { foot(), len(), inside(), seg (CH5.seg), ext (getter: { line, mobs } while the foot is off segment ab, else null),
//          mark, show({ runTime 1 }), hide(), set({ color, label }), region(pad 0.3), mobs }
//     The right-angle mark is a square of side min(11.2 px x uiScale, 0.45 x the altitude), so a short altitude keeps it small.
//   CH9.handle(scene, p0, { id (required), label (required), project, bounds, snap 0 | n | fn, snapOrigin, keyStep 0.25, onRelease, valueText })
//     A numeric snap rounds x and y to snapOrigin + k x snap (snapOrigin: the low corner of bounds, else [0, 0]). A snap along a
//     slanted line or by angle must be a function. An arrow key moves by keyStep (Shift x4), doubling the step (up to 64 x)
//     until the snapped point moves; every press is a release.
//     -> W.base widget: draft, value, p(), setDraft(q), on(fn), onChange, lock(), destroy(), releases, lastRelease(), hide(),
//        region(pad 0.3), mobs. DOM: the hit circle is data-handle="<id>", role slider, aria-valuetext.
//   CH9.readout(scene, rows, { place 'right' (>= 700 px) | 'top' | 'bottom', size 17, title '', width, offset 0 })
//     rows [{ id, tex, value: () => n, color #FFFFFF, dp 1, unit '', text true, bar false | { max }, stack null | rowId, max, name }]
//     A stacked row has no line of its own: its bar continues the host's bar on the host's line (scaled by the host's bar.max),
//     its name joins the host's ("a^2 + b^2"; rows with an empty tex are left out), and the line's number is the line's total.
//     A host's `name` (KaTeX) replaces the line's name, in white when rows stack ("\alpha ABCD" over two bars). `max` sizes
//     the number column.
//     -> { show(), hide(), flash(id), mark(id), unmark(id), value(id), rect(id) -> { x, y, w, h }, inset(), region(), mobs }
//   CH9.eqs(scene, { place 'right' (>= 700 px) | 'top', width, size 20 (17 below 700 px), gap 10, align 'left' | 'center',
//                    maxNarrow 4, reserve (lines the top inset holds; maxNarrow), offset 0 })
//     -> { add(tex, { id, color }) -> { label, anim }, line(id), replace(id, tex, { extra [], key [], runTime 1.2, color }),
//          remove(id), clear(), rows(), inset(), region(), mobs }
//   CH9.card(scene, { name (<= 48 chars), text (<= 240 chars, plain text with $...$ KaTeX) }, { place 'top' | 'bottom' | 'right',
//                    width (min(560, stage - 32); right: min(360, 40 %)), size 17, frame #888888, offset 0 })
//     -> { show(), hide(), flash(), highlight(phrase, color), inset(), region(), mobs }
(function (root) {
  const CH9 = {};
  const RAD = Math.PI / 180;
  const WHITE = '#FFFFFF', GREY = '#888888', TRUTH = '#58C4DD';
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpPt = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const norm = (deg) => { const d = ((deg % 360) + 360) % 360; return d > 360 - 1e-9 ? 0 : d; };
  const smooth = (t) => { t = clamp(t, 0, 1); return t * t * t * (10 - 15 * t + 6 * t * t); };
  const ch5 = () => (typeof root.CH5 !== 'undefined' ? root.CH5 : require('./ch5.js'));

  // ------------------------------------------------------------ pure helpers
  CH9.area = (pts) => {
    const P = pts.map(pt);
    let s = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; s += p[0] * q[1] - q[0] * p[1]; }
    return Math.abs(s) / 2;
  };
  CH9.foot = (p, a, b) => {
    p = pt(p); a = pt(a); b = pt(b);
    const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy;
    if (L2 < 1e-24) return { p: a.slice(), t: 0, inside: true, d: dist(p, a) };
    const t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2;
    const f = [clean(a[0] + t * dx), clean(a[1] + t * dy)];
    return { p: f, t, inside: t >= -1e-9 && t <= 1 + 1e-9, d: dist(p, f) };
  };
  CH9.heron = (a, b, c) => {
    const s = (a + b + c) / 2, f = [s, s - a, s - b, s - c];
    const area2 = f[0] * f[1] * f[2] * f[3];
    const area = area2 >= -1e-9 ? Math.sqrt(Math.max(0, area2)) : NaN;
    return { s, f, area2, area, kind: ch5().kind(a, b, c) };
  };
  CH9.num = (v, o = {}) => {
    const dp = o.dp ?? 1, tex = !!o.tex;
    if (!Number.isFinite(v)) return String(v);
    const k = 10 ** dp, r = Math.round(Math.abs(v) * k) / k;
    let s = r.toFixed(dp);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    const [ip, fp] = s.split('.');
    const grouped = ip.replace(/\B(?=(\d{3})+(?!\d))/g, tex ? '{,}' : ',');
    return (v < 0 && r !== 0 ? '−' : '') + grouped + (fp ? '.' + fp : '');
  };
  CH9.onLine = (a, b, o = {}) => {
    const t0 = o.t0 ?? 0, t1 = o.t1 ?? 1;
    return (q) => { const A = pt(a), B = pt(b), f = CH9.foot(q, A, B), t = clamp(f.t, Math.min(t0, t1), Math.max(t0, t1)); return [clean(lerp(A[0], B[0], t)), clean(lerp(A[1], B[1], t))]; };
  };
  CH9.onCircle = (c, r, o = {}) => (q) => {
    const C = pt(c), R = pt(r);
    let h = Math.atan2(q[1] - C[1], q[0] - C[0]) / RAD;
    if (o.from !== undefined && o.to !== undefined) {
      const span = o.to - o.from >= 360 ? 360 : norm(o.to - o.from), d = norm(h - o.from);
      if (d <= span + 1e-9) h = o.from + d;
      else h = d - span <= 360 - d ? o.from + span : o.from; // outside: the nearer end of the range
    }
    return [clean(C[0] + R * Math.cos(h * RAD)), clean(C[1] + R * Math.sin(h * RAD))];
  };

  // ------------------------------------------------------------ browser parts
  const ui = (scene) => scene.uiScale || 1;
  const own = (scene, a) => { a.scene = scene; return a; };
  const uniq = (ms) => [...new Set(ms.filter(Boolean))];
  // a fade of every mob, made whether or not the mob is on stage yet: FadeOut removes only what is on stage when it runs
  const fadeAll = (scene, ms, runTime = 0.5) => own(scene, E.AnimGroup(uniq(ms).map((m) => (m.hide && m.parts ? m.hide() : E.FadeOut(m, { runTime })))));
  const boxOf = (pts, pad) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  const call = (fn) => new E.Anim({ runTime: 0 }, { begin: fn });
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) sizeCache.set(key, W.measure(content, { tex: true, size }));
    return sizeCache.get(key);
  };
  const tex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const r2 = (v) => Math.round(v * 100) / 100;
  // the stage edges a HUD object keeps clear of: the player's chrome insets
  const chrome = (scene) => Object.assign({ top: 0, right: 0, bottom: 0, left: 0 }, scene.baseInsets || {});
  // move a label's fixed `at` to a point
  const moveAt = (lab, to, runTime = 0.5) => {
    let from = null;
    return new E.Anim({ runTime }, {
      begin: () => { from = (typeof lab.at === 'function' ? lab.at() : lab.at).slice(); },
      update: (a) => { lab.at = lerpPt(from, to, a); },
      finish: () => { lab.at = to.slice(); },
    });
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
          d += `M${r2(lerp(p[0], q[0], u))} ${r2(lerp(p[1], q[1], u))}L${r2(lerp(p[0], q[0], v))} ${r2(lerp(p[1], q[1], v))}`;
        }
        el.setAttribute('d', d || 'M0 0');
        this.applyStyle(el);
        if (!d) el.setAttribute('opacity', 0);
      }
    },
    // a path the figure can switch off (vis false) without touching its own opacity, which fades use
    VisPath: class extends E.PathMob {
      constructor(pts, o) { super(pts, o); this.vis = true; }
      draw(sc) { super.draw(sc); if (!this.vis) this.el.setAttribute('opacity', 0); }
    },
    // plain text with $...$ KaTeX inside, wrapped to its width; every token is a span with data-src (its source)
    Mixed: class extends E.Label {
      constructor(c, o) { super(c, Object.assign({}, o, { text: true })); this.tints = new Map(); }
      render(el) { el = el || this.el; renderMixed(el, this.content); this.leaves = null; for (const [i, c] of this.tints) { const s = el.querySelector(`[data-tok="${i}"]`); if (s) s.style.color = c; } }
    },
  });

  // ------------------------------------------------------------ mixed text and KaTeX (the card)
  const tokenize = (s) => {
    const out = [], re = /\$([^$]+)\$|(\s+)|([^\s$]+)/g;
    let m;
    while ((m = re.exec(String(s)))) {
      if (m[1] !== undefined) out.push({ kind: 'math', src: m[0], tex: m[1] });
      else if (m[2] !== undefined) out.push({ kind: 'space', src: m[2] });
      else out.push({ kind: 'word', src: m[3] });
    }
    return out;
  };
  function renderMixed(el, content) {
    el.innerHTML = '';
    let k = 0;
    for (const t of tokenize(content)) {
      const s = document.createElement('span');
      if (t.kind === 'space') { s.textContent = ' '; el.appendChild(s); continue; }
      s.dataset.src = t.src; s.dataset.tok = String(k++);
      if (t.kind === 'math') {
        try { katex.render(t.tex, s, { throwOnError: false, output: 'html' }); } catch (e) { s.textContent = t.tex; }
      } else s.textContent = t.src;
      el.appendChild(s);
    }
  }
  // the token indices (spaces skipped) that a phrase covers, or null
  const findPhrase = (content, phrase) => {
    const toks = tokenize(content).filter((t) => t.kind !== 'space').map((t) => t.src);
    const want = tokenize(phrase).filter((t) => t.kind !== 'space').map((t) => t.src);
    if (!want.length) return null;
    const bare = (s) => s.replace(/^[^\p{L}\p{N}$(]+|[^\p{L}\p{N}$)]+$/gu, '');
    for (let i = 0; i + want.length <= toks.length; i++) {
      let ok = true;
      for (let k = 0; k < want.length && ok; k++) if (toks[i + k] !== want[k] && bare(toks[i + k]) !== bare(want[k])) ok = false;
      if (ok) return want.map((_, k) => i + k);
    }
    return null;
  };
  // height of a mixed block of this width and size (px), as the page will lay it out
  function mixedHeight(content, width, size, bold) {
    const el = document.createElement('div');
    el.className = 'lbl text';
    el.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;white-space:normal;line-height:1.25;text-align:left;width:${width}px;font-size:${size}px;${bold ? 'font-weight:600;' : ''}`;
    renderMixed(el, content);
    (document.getElementById('labels') || document.body).appendChild(el);
    const h = el.getBoundingClientRect().height;
    el.remove();
    return h;
  }

  // ------------------------------------------------------------ CH9.region
  function region(scene, pts, o = {}) {
    const st = Object.assign({ id: undefined, color: WHITE, fill: undefined, fillOpacity: 0.25, width: 2, dash: null, z: 5, label: '', labelColor: null, labelAt: null, size: 18, dp: 1 }, o);
    if (st.fill === undefined || st.fill === null) st.fill = st.color;
    let src = pts, over = null;
    const read = () => (over || (typeof src === 'function' ? src() : src)).map((p) => pt(p).slice());
    const R = { id: st.id };
    R.pts = read;
    R.area = () => CH9.area(read());
    R.centroid = () => centroidOf(read());
    const fillMob = new E.PathMob(read(), { closed: true, stroke: 'none', width: 0, fill: st.fill, fillOpacity: st.fillOpacity, z: st.z });
    const line = new E.PathMob(read(), { closed: true, stroke: st.color, width: st.width, fill: 'none', z: st.z + 1, join: 'round' });
    if (st.dash) line.style.dash = st.dash;
    fillMob.addUpdater(() => { fillMob.pts = read(); });
    line.addUpdater(() => { line.pts = read(); });
    const content = () => {
      const L = st.label;
      if (L === 'area') return CH9.num(R.area(), { dp: st.dp, tex: true });
      if (typeof L === 'function') return L(R.area());
      return L || '';
    };
    const label = new E.Label(content(), { at: () => (st.labelAt ? pt(st.labelAt) : R.centroid()), size: st.size, color: st.labelColor || st.color, z: st.z + 2 });
    label.addUpdater(() => { const c = content(); if (c !== label.content) label.setContent(c); label.color = st.labelColor || st.color; });
    Object.assign(R, { line, fillMob, label, mobs: [fillMob, line, label] });
    R.show = (so = {}) => {
      const rt = so.runTime ?? 1;
      const then = [E.FadeIn(fillMob, { runTime: 0.45 * rt }), content() && E.Write(label, { runTime: 0.6 })].filter(Boolean);
      return own(scene, E.Succession([E.Create(line, { runTime: 0.6 * rt }), E.AnimGroup(then)]));
    };
    R.hide = () => fadeAll(scene, R.mobs);
    R.fill = (color, fo = {}) => {
      let c0, o0;
      const op = fo.opacity;
      return own(scene, new E.Anim({ runTime: fo.runTime ?? 0.6 }, {
        begin: () => { c0 = fillMob.style.fill; o0 = fillMob.style.fillOpacity; },
        update: (a) => { if (color) fillMob.style.fill = E.lerpColor(c0, color, a); if (op != null) fillMob.style.fillOpacity = lerp(o0, op, a); },
        finish: () => { if (color) { st.fill = color; fillMob.style.fill = color; } if (op != null) { st.fillOpacity = op; fillMob.style.fillOpacity = op; } },
      }));
    };
    R.flash = (fo = {}) => {
      let o0;
      return own(scene, new E.Anim({ runTime: fo.runTime ?? 0.8, rateFunc: E.rate.thereAndBack }, {
        begin: () => { o0 = fillMob.style.fillOpacity; },
        update: (a) => { fillMob.style.fillOpacity = Math.min(1, o0 * (1 + a)); },
        finish: () => { fillMob.style.fillOpacity = o0; },
      }));
    };
    R.set = (so = {}) => {
      for (const k of ['color', 'fill', 'fillOpacity', 'width', 'dash', 'label', 'labelColor']) if (so[k] !== undefined) st[k] = so[k];
      line.style.stroke = st.color; line.style.width = st.width; line.style.dash = st.dash || null;
      fillMob.style.fill = st.fill; fillMob.style.fillOpacity = st.fillOpacity;
      if (so.label !== undefined) { label.setContent(content()); if (content() && !label.scene && line.scene && line.partial[1] >= 1) scene.add(label); }
      scene.requestRender();
      return R;
    };
    R.moveTo = (pts2, mo = {}) => {
      if (!Array.isArray(pts2) || pts2.length !== read().length) throw new Error(`CH9.region.moveTo: ${read().length} vertices needed`);
      let from = null;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1 }, {
        begin: () => { from = read(); },
        update: (a) => { over = from.map((p, i) => lerpPt(p, pt(pts2[i]), a)); },
        finish: () => { over = null; src = pts2.slice(); },
      }));
    };
    R.isometry = (io = {}, ao = {}) => {
      const shift = io.shift || [0, 0], turn = io.turn || 0, flip = io.flip || null;
      let P0 = null, flipped = null, about = null, fin = null;
      const moved = (t) => flipped.map((p) => { const q = G.rotate(p, about, turn * t); return [q[0] + shift[0] * t, q[1] + shift[1] * t]; });
      const hasMove = !!(turn || shift[0] || shift[1]);
      const split = flip && hasMove ? 0.5 : flip ? 1 : 0;
      return own(scene, new E.Anim({ runTime: ao.runTime ?? 1.2, rateFunc: E.rate.linear }, {
        begin: () => {
          P0 = read();
          flipped = flip ? P0.map((p) => G.reflectAcrossLine(p, pt(flip[0]), pt(flip[1]))) : P0;
          about = io.about ? pt(io.about).slice() : centroidOf(flipped);
          fin = moved(1);
        },
        update: (a) => {
          // the flip: every point moves straight across line pq to its mirror image (the figure folds over)
          if (a < split) { const t = smooth(a / split); over = P0.map((p, i) => lerpPt(p, flipped[i], t)); }
          else over = moved(split < 1 ? smooth((a - split) / (1 - split)) : 1);
        },
        finish: () => { over = null; src = fin.map((p) => p.slice()); },
      }));
    };
    R.copy = (co = {}) => region(scene, read(), Object.assign({ color: st.color, fill: st.fill, fillOpacity: st.fillOpacity, width: st.width, dash: st.dash, z: st.z, label: st.label, labelColor: st.labelColor, size: st.size, dp: st.dp }, co));
    R.region = (pad = 0.3) => boxOf(read(), pad);
    return R;
  }
  // the area centroid of a polygon (the vertex average when it has no area)
  function centroidOf(P) {
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], q = P[(i + 1) % P.length], c = p[0] * q[1] - q[0] * p[1];
      a += c; cx += (p[0] + q[0]) * c; cy += (p[1] + q[1]) * c;
    }
    if (Math.abs(a) < 1e-12) return [P.reduce((s, p) => s + p[0], 0) / P.length, P.reduce((s, p) => s + p[1], 0) / P.length];
    return [cx / (3 * a), cy / (3 * a)];
  }
  CH9.region = region;

  // ------------------------------------------------------------ CH9.grid
  function grid(scene, origin, u, v, nu, nv, o = {}) {
    const st = Object.assign({ color: GREY, width: 1, fill: '#5CD0B3', fillOpacity: 0.3, z: 3, counter: null, order: 'row' }, o);
    const geo = { origin, u, v };
    let NU = nu, NV = nv;
    const Gd = {};
    Gd.at = (s, t) => { const O = pt(geo.origin), U = pt(geo.u), V = pt(geo.v); return [O[0] + s * U[0] + t * V[0], O[1] + s * U[1] + t * V[1]]; };
    const span = (n, i) => Math.min(1, n - i);
    const cellPts = (i, j) => { const wu = span(NU, i), wv = span(NV, j); return [Gd.at(i, j), Gd.at(i + wu, j), Gd.at(i + wu, j + wv), Gd.at(i, j + wv)]; };
    const recs = new Map(); // 'i,j' -> { i, j, mob, filled }
    const ordered = () => {
      const out = [];
      for (let j = 0; NV - j > 1e-9; j++) for (let i = 0; NU - i > 1e-9; i++) {
        const k = i + ',' + j;
        if (!recs.has(k)) {
          const mob = new E.PathMob(cellPts(i, j), { closed: true, stroke: 'none', width: 0, fill: st.fill, fillOpacity: st.fillOpacity, z: st.z });
          mob.addUpdater(() => { mob.pts = cellPts(i, j); });
          recs.set(k, { i, j, mob, filled: false });
        }
        out.push(recs.get(k));
      }
      return out;
    };
    const fracOf = (r) => span(NU, r.i) * span(NV, r.j);
    Gd.cells = () => ordered().map((r) => ({ i: r.i, j: r.j, pts: cellPts(r.i, r.j), frac: clean(fracOf(r)) }));
    Gd.count = () => clean(ordered().reduce((s, r) => s + (r.filled ? fracOf(r) : 0), 0));
    const lines = new (cls().Strokes)({ stroke: st.color, width: st.width, z: st.z + 1, cap: 'butt' });
    const marks = (n) => { const out = []; for (let s = 0; s <= n + 1e-9; s++) out.push(s); if (n - Math.floor(n + 1e-9) > 1e-9) out.push(n); return out; };
    lines.addUpdater(() => { lines.segs = [...marks(NU).map((s) => [Gd.at(s, 0), Gd.at(s, NV)]), ...marks(NV).map((t) => [Gd.at(0, t), Gd.at(NU, t)])]; });
    Gd.lines = lines;
    let counter = null;
    if (st.counter) {
      const c = Object.assign({ size: 20, color: WHITE, place: 'hud', at: null, tex: (n) => CH9.num(n, { dp: 2, tex: true }) }, st.counter);
      const hud = c.place === 'hud';
      const at = c.at ? c.at : hud ? () => { const ins = chrome(scene); return [ins.left + 12, ins.top + 12]; } : () => Gd.at(NU / 2, NV);
      counter = new E.Label(c.tex(0), { space: hud ? 'hud' : 'world', at, size: c.size, color: c.color, z: st.z + 20, align: hud && !c.at ? 'left' : 'center', valign: hud && !c.at ? 'top' : c.at ? 'middle' : 'bottom' });
      if (!hud && !c.at) counter.dy = -10;
      counter.addUpdater(() => { const s = c.tex(Gd.count()); if (s !== counter.content) counter.setContent(s); if (!hud && !c.at) counter.dy = -10 * ui(scene); });
    }
    Gd.counter = counter;
    Object.defineProperty(Gd, 'mobs', { get: () => [lines, ...ordered().map((r) => r.mob), ...(counter ? [counter] : [])] });
    Gd.showLines = (so = {}) => own(scene, E.Create(lines, { runTime: so.runTime ?? 1 }));
    const fillAnim = (r, d) => new E.Anim({ runTime: d }, {
      begin: () => { r.filled = true; r.mob.style.opacity = 0; if (!r.mob.scene) scene.add(r.mob); },
      update: (a) => { r.mob.style.opacity = a; },
      finish: () => { r.filled = true; r.mob.style.opacity = 1; if (!r.mob.scene) scene.add(r.mob); },
    });
    const counterIn = () => counter && new E.Anim({ runTime: 0.3 }, {
      begin: () => { if (!counter.scene) { counter.style.opacity = 0; scene.add(counter); } },
      update: (a) => { counter.style.opacity = Math.max(counter.style.opacity, a); },
      finish: () => { counter.style.opacity = 1; if (!counter.scene) scene.add(counter); },
    });
    Gd.fill = (fo = {}) => {
      const by = fo.by ?? st.order, lag = fo.lag ?? 0.08;
      const n = fo.upTo === undefined || fo.upTo === 'all' ? Infinity : fo.upTo;
      const pool = fo.only ? ordered().filter((r) => fo.only({ i: r.i, j: r.j, frac: clean(fracOf(r)) })) : ordered();
      const todo = pool.slice(0, n).filter((r) => !r.filled);
      let parts, step, d;
      if (by === 'row') {
        const rows = [];
        for (const r of todo) { if (!rows.length || rows[rows.length - 1][0].j !== r.j) rows.push([]); rows[rows.length - 1].push(r); }
        d = 0.35; step = Math.max(0.3, lag * Math.ceil(NU));
        parts = rows.map((row) => E.AnimGroup(row.map((r) => fillAnim(r, d))));
      } else {
        d = 0.3; step = lag;
        parts = todo.map((r) => fillAnim(r, d));
      }
      const cells = E.AnimGroup(parts, { lagRatio: step / d, lazy: true });
      const all = E.AnimGroup([counterIn(), cells].filter(Boolean));
      if (fo.runTime != null) return own(scene, E.AnimGroup([all], { runTime: fo.runTime }));
      return own(scene, all);
    };
    Gd.unfill = (uo = {}) => {
      let list = [];
      return own(scene, new E.Anim({ runTime: uo.runTime ?? 0.5 }, {
        begin: () => { list = ordered().filter((r) => r.filled); },
        update: (a) => { for (const r of list) r.mob.style.opacity = 1 - a; if (counter) counter.style.opacity = Math.min(counter.style.opacity, 1 - a); },
        finish: () => { for (const r of list) { r.filled = false; if (r.mob.scene) scene.remove(r.mob); r.mob.style.opacity = 1; } if (counter) { if (counter.scene) scene.remove(counter); counter.style.opacity = 1; } },
      }));
    };
    Gd.set = (so = {}) => {
      if (so.nu !== undefined) NU = so.nu;
      if (so.nv !== undefined) NV = so.nv;
      const keep = new Set(ordered());
      for (const [k, r] of recs) if (!keep.has(r)) { if (r.mob.scene) scene.remove(r.mob); recs.delete(k); }
      if (so.upTo !== undefined) {
        const n = so.upTo === 'all' ? Infinity : so.upTo;
        ordered().forEach((r, k) => {
          r.filled = k < n;
          r.mob.style.opacity = 1;
          if (r.filled && !r.mob.scene) scene.add(r.mob);
          if (!r.filled && r.mob.scene) scene.remove(r.mob);
        });
        if (counter && Gd.count() > 0 && !counter.scene) { counter.style.opacity = 1; scene.add(counter); }
      }
      scene.requestRender();
      return Gd;
    };
    Gd.morph = (mo = {}, ao = {}) => {
      let from = null;
      const to = { origin: mo.origin, u: mo.u, v: mo.v };
      return own(scene, new E.Anim({ runTime: ao.runTime ?? 1.5 }, {
        begin: () => { from = { origin: pt(geo.origin).slice(), u: pt(geo.u).slice(), v: pt(geo.v).slice() }; },
        update: (a) => { for (const k in to) if (to[k]) geo[k] = lerpPt(from[k], pt(to[k]), a); },
        finish: () => { for (const k in to) if (to[k]) geo[k] = to[k]; },
      }));
    };
    Gd.highlight = (i, j, ho = {}) => {
      const color = ho.color || WHITE;
      const m = new E.PathMob(cellPts(i, j), { closed: true, stroke: color, width: 2.5, fill: color, fillOpacity: 0.45, z: st.z + 2 });
      m.addUpdater(() => { m.pts = cellPts(i, j); });
      return own(scene, new E.Anim({ runTime: ho.runTime ?? 0.9, rateFunc: E.rate.thereAndBack }, {
        begin: () => { m.style.opacity = 0; scene.add(m); },
        update: (a) => { m.style.opacity = a; },
        finish: () => { if (m.scene) scene.remove(m); },
      }));
    };
    Gd.hide = () => fadeAll(scene, Gd.mobs);
    Gd.region = (pad = 0.2) => boxOf([Gd.at(0, 0), Gd.at(NU, 0), Gd.at(NU, NV), Gd.at(0, NV)], pad);
    return Gd;
  }
  CH9.grid = grid;

  // ------------------------------------------------------------ CH9.altitude
  function altitude(scene, from, a, b, o = {}) {
    const st = Object.assign({ color: WHITE, width: 2.5, ext: true, extColor: GREY, extDash: '6 5', right: true, markColor: null, foot: null, label: '', labelColor: null, dp: 1, unit: '', size: 17, side: 'auto', away: null, z: 10 }, o);
    const F = () => CH9.foot(pt(from), pt(a), pt(b));
    const footP = () => F().p;
    const near = () => (F().t < 0.5 ? pt(a) : pt(b));
    const far = () => (F().t <= 0.5 ? pt(b) : pt(a));
    const A = {};
    A.foot = F; A.len = () => F().d; A.inside = () => F().inside;
    const seg = ch5().seg(scene, from, footP, { color: st.color, width: st.width, label: st.label, labelColor: st.labelColor, dp: st.dp, unit: st.unit, size: st.size, z: st.z, side: st.side, away: st.away || near });
    A.seg = seg;
    // the dashed extension of the base, from its nearer end to the foot, while the foot is off the segment
    const need = () => { const f = F(); return st.ext && !f.inside; };
    const extLine = new (cls().VisPath)([pt(a), pt(b)], { stroke: st.extColor, width: 1.5, dash: st.extDash, z: st.z - 1, cap: 'butt' });
    extLine.addUpdater(() => { const f = F(); extLine.vis = need(); extLine.pts = [f.t < 0 ? pt(a) : pt(b), f.p]; });
    const extObj = { line: extLine, mobs: [extLine] };
    Object.defineProperty(A, 'ext', { get: () => (need() ? extObj : null) });
    A.extLine = extLine;
    const mark = st.right ? AN.arc(scene, footP, from, far, { right: true, rpx: 16, color: st.markColor || st.color, width: 2, z: st.z + 1 }) : null;
    // runs after AN.arc's own updater: the square shrinks with a short altitude (side at most 0.45 of its length)
    if (mark) mark.addUpdater(() => {
      const f = F(), V = f.p, P = pt(from), Q = far(), dq = dist(V, Q);
      const k = Math.min(0.7 * 16 * ui(scene) / scene.cam.s, 0.45 * f.d);
      if (f.d < 1e-9 || dq < 1e-9 || k <= 0) { mark.pts = [V, V, V]; mark.parts.wedge.pts = [V, V, V, V]; return; }
      const u1 = [(P[0] - V[0]) / f.d, (P[1] - V[1]) / f.d], u2 = [(Q[0] - V[0]) / dq, (Q[1] - V[1]) / dq];
      const A1 = [V[0] + k * u1[0], V[1] + k * u1[1]], B1 = [A1[0] + k * u2[0], A1[1] + k * u2[1]], C1 = [V[0] + k * u2[0], V[1] + k * u2[1]];
      mark.pts = [A1, B1, C1]; mark.parts.wedge.pts = [V, A1, B1, C1];
    });
    A.mark = mark;
    let nameLab = null, dot = null;
    if (st.foot && (st.foot.name || st.foot.dot)) {
      const fo = st.foot;
      const deg = () => (fo.nameDeg !== undefined ? fo.nameDeg : (() => { const f = F(), p = pt(from); return f.d < 1e-9 ? -90 : Math.atan2(f.p[1] - p[1], f.p[0] - p[0]) / RAD; })());
      if (fo.name) {
        nameLab = new E.Label(tex(fo.name), { at: footP, size: fo.size ?? 19, color: fo.color || WHITE, z: st.z + 2 });
        nameLab.addUpdater(() => {
          const h = deg() * RAD, ux = Math.cos(h), uy = Math.sin(h), m = measureTex(nameLab.content, nameLab.size * ui(scene));
          const off = 14 * ui(scene) + Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
          nameLab.dx = ux * off; nameLab.dy = -uy * off;
        });
      }
      if (fo.dot) { dot = new E.Dot(footP(), { r: 4, style: { fill: fo.color || WHITE, stroke: 'none', width: 0 }, z: st.z + 1 }); dot.addUpdater(() => { dot.p = footP(); }); }
    }
    A.name = nameLab; A.dot = dot;
    Object.defineProperty(A, 'mobs', { get: () => uniq([extLine, ...seg.mobs, mark, nameLab, dot]) });
    A.show = (so = {}) => {
      const rt = so.runTime ?? 1;
      const first = need() ? E.Create(extLine, { runTime: 0.5 * rt }) : call(() => { if (!extLine.scene) scene.add(extLine); });
      const last = [mark && mark.show({ runTime: 0.4 }), nameLab && E.Write(nameLab, { runTime: 0.5 }), dot && E.FadeIn(dot, { runTime: 0.3 }), seg.label.content && E.Write(seg.label, { runTime: 0.5 })].filter(Boolean);
      return own(scene, E.Succession([first, E.Create(seg.line, { runTime: 0.7 * rt }), ...(last.length ? [E.AnimGroup(last)] : [])]));
    };
    A.hide = () => fadeAll(scene, A.mobs);
    A.set = (so = {}) => {
      const s = {};
      if (so.color !== undefined) { st.color = so.color; s.color = so.color; if (mark && !st.markColor) mark.set({ color: so.color }); }
      if (so.label !== undefined) s.label = so.label;
      seg.set(s);
      return A;
    };
    A.region = (pad = 0.3) => boxOf([pt(from), pt(a), pt(b), footP()], pad);
    return A;
  }
  CH9.altitude = altitude;

  // ------------------------------------------------------------ CH9.handle
  const KEY_DIRS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
  function handle(scene, p0, o = {}) {
    if (!o.id) throw new Error('CH9.handle: an id is required');
    if (!o.label) throw new Error('CH9.handle: a label (the aria-label) is required');
    const st = Object.assign({ project: (q) => q, bounds: null, snap: 0, snapOrigin: null, keyStep: 0.25, onRelease: null, valueText: (q) => `${CH9.num(q[0], { dp: 2 })}, ${CH9.num(q[1], { dp: 2 })}` }, o);
    const w = W.base();
    const box = (q) => (st.bounds ? [clamp(q[0], st.bounds[0], st.bounds[2]), clamp(q[1], st.bounds[1], st.bounds[3])] : q);
    // a numeric snap counts its multiples from snapOrigin (default: the low corner of bounds, else the origin)
    const so0 = st.snapOrigin || (st.bounds ? [st.bounds[0], st.bounds[1]] : [0, 0]);
    const snapAxis = (v, o0) => clean(o0 + Math.round((v - o0) / st.snap) * st.snap);
    const snap = typeof st.snap === 'function' ? st.snap : st.snap > 0 ? (q) => [snapAxis(q[0], so0[0]), snapAxis(q[1], so0[1])] : (q) => q;
    const process = (q) => box(snap(st.project(box(pt(q).slice())))).slice();
    w.value = process(p0);
    w.releases = [];
    const P = w.value.slice();
    const ring = new E.Dot(P, { r: 14, style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z: 41 });
    const dot = new E.Dot(P, { r: 8, style: { fill: WHITE, stroke: 'none' }, z: 42 });
    const hit = new E.Dot(P, { r: 26, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: 43,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': st.label, 'data-handle': st.id, 'aria-valuetext': st.valueText(w.value) } });
    w.mobs = [ring, dot, hit];
    scene.add(...w.mobs);
    hit.el.style.cursor = 'grab';
    const place = (q) => { dot.p = q.slice(); ring.p = q.slice(); hit.p = q.slice(); };
    w.p = () => w.value.slice();
    w.setDraft = (q) => {
      q = process(q);
      w.value = q; w.draft = q.slice();
      place(q);
      hit.el.setAttribute('aria-valuetext', st.valueText(q));
      scene.requestRender();
      w.emit();
    };
    const release = () => { const v = w.value.slice(); w.releases.push(v); if (st.onRelease) st.onRelease(v.slice()); };
    w.lastRelease = () => (w.releases.length ? w.releases[w.releases.length - 1].slice() : undefined);
    W.draggable(hit.el, {
      move: (e) => { if (!w.locked) w.setDraft(scene.cam.toWorld(W.local(scene, e))); },
      end: () => { if (!w.locked) release(); },
    });
    hit.el.addEventListener('keydown', (e) => {
      if (w.locked) return;
      const d = KEY_DIRS[e.key];
      if (!d) return;
      e.preventDefault(); e.stopPropagation();
      ring.set({ opacity: 1 });
      // a snap can round one step straight back, so the step doubles (up to 64 times) until the point moves
      const k = st.keyStep * (e.shiftKey ? 4 : 1), v0 = w.value.slice();
      for (let m = 1; m <= 64; m *= 2) {
        const q = process([v0[0] + d[0] * k * m, v0[1] + d[1] * k * m]);
        if (dist(q, v0) > 1e-9) { w.setDraft(q); break; }
      }
      release();
    });
    hit.el.addEventListener('focus', () => { let fv = true; try { fv = hit.el.matches(':focus-visible'); } catch (err) { /* old browser */ } if (fv) ring.set({ opacity: 1 }); });
    hit.el.addEventListener('blur', () => ring.set({ opacity: 0 }));
    w.lock = () => { w.locked = true; hit.set({ hit: false }); hit.el.setAttribute('tabindex', -1); hit.el.style.cursor = ''; ring.set({ opacity: 0 }); };
    w.hide = () => fadeAll(scene, w.mobs, 0.3);
    w.region = (pad = 0.3) => boxOf([w.value], pad);
    return w;
  }
  CH9.handle = handle;

  // ------------------------------------------------------------ CH9.readout
  function readout(scene, rowsIn, o = {}) {
    const size = scene.size, ins = chrome(scene), u = ui(scene), narrow = size.w < 700;
    const st = Object.assign({ place: narrow ? 'top' : 'right', size: 17, title: '', width: null, offset: 0 }, o);
    const rows = rowsIn.map((r) => Object.assign({ color: WHITE, dp: 1, unit: '', text: true, bar: false, stack: null }, r));
    const byId = new Map(rows.map((r) => [r.id, r]));
    for (const r of rows) if (r.stack && (!byId.has(r.stack) || byId.get(r.stack).stack)) throw new Error(`CH9.readout: row "${r.id}" stacks on "${r.stack}", which is not a line`);
    const fs = st.size * u, gap = 10 * u, pad = 8 * u, barH = 10 * u;
    const lines = rows.filter((r) => !r.stack).map((h) => ({ host: h, rows: [h, ...rows.filter((r) => r.stack === h.id)] }));
    const total = (L) => L.rows.reduce((s, r) => s + r.value(), 0);
    const numTex = (L, v) => CH9.num(v, { dp: L.host.dp, tex: true }) + (L.host.unit ? `\\text{ ${L.host.unit}}` : '');
    for (const L of lines) {
      L.name = L.host.name != null ? L.host.name : L.rows.length === 1 ? L.host.tex : L.rows.filter((r) => r.tex).map((r) => `\\textcolor{${r.color}}{${r.tex}}`).join(' + ');
      L.m = measureTex(L.name, fs);
      L.showNum = L.host.text !== false;
      L.bars = L.rows.some((r) => r.bar);
      const big = L.host.max != null ? L.host.max : L.host.bar && L.host.bar.max != null ? L.host.bar.max : 9999;
      L.numW = L.showNum ? measureTex(numTex(L, big).replace(/\d/g, '0') + '0', fs).w : 0;
    }
    const nameW = Math.max(0, ...lines.map((L) => L.m.w)), numW = Math.max(0, ...lines.map((L) => L.numW));
    const width = st.width ?? (st.place === 'right' ? Math.round(Math.min(Math.max(220 * u, nameW + numW + 140 * u), 0.4 * size.w)) : Math.round(size.w - ins.left - ins.right - 16));
    const titleH = st.title ? Math.ceil(fs * 1.3) : 0;
    const rowH = lines.map((L) => Math.max(L.m.h, Math.ceil(fs * 1.45)));
    const height = Math.ceil(2 * pad + titleH + rowH.reduce((s, h) => s + h, 0) + Math.max(0, lines.length - 1) * 4 * u);
    const x0 = st.place === 'right' ? size.w - ins.right - 8 - width : ins.left + 8;
    const y0 = st.place === 'bottom' ? size.h - ins.bottom - 4 - st.offset - height : ins.top + (st.place === 'right' ? 8 : 4) + st.offset;
    const numRight = x0 + pad + nameW + gap + numW;
    const barX = (numW ? numRight : x0 + pad + nameW) + gap;
    const barW = Math.max(30 * u, x0 + width - pad - barX);
    const bg = new E.PathMob([[x0, y0], [x0 + width, y0], [x0 + width, y0 + height], [x0, y0 + height]], { space: 'hud', closed: true, stroke: 'none', width: 0, fill: '#000000', fillOpacity: 0.8, z: 29 });
    const mobs = [bg];
    let title = null;
    if (st.title) { title = E.Text(st.title, { space: 'hud', at: [x0 + pad, y0 + pad], align: 'left', valign: 'top', size: st.size * 0.9, color: GREY, z: 31 }); mobs.push(title); }
    let y = y0 + pad + titleH;
    lines.forEach((L, i) => {
      const h = rowH[i], cy = y + h / 2;
      L.box = { x: x0, y, w: width, h };
      L.nameLab = new E.Label(L.name, { space: 'hud', at: [x0 + pad, cy], align: 'left', valign: 'middle', size: st.size, color: L.rows.length === 1 ? L.host.color : WHITE, z: 31 });
      mobs.push(L.nameLab);
      if (L.showNum) {
        L.numLab = new E.Label(numTex(L, total(L)), { space: 'hud', at: [numRight, cy], align: 'right', valign: 'middle', size: st.size, color: L.rows.length === 1 ? L.host.color : WHITE, z: 31 });
        L.numLab.addUpdater(() => { const s = numTex(L, total(L)); if (s !== L.numLab.content) L.numLab.setContent(s); });
        mobs.push(L.numLab);
      }
      if (L.bars) {
        const max = (L.host.bar && L.host.bar.max) || L.host.max || 1;
        L.track = new E.PathMob([[barX, cy - barH / 2], [barX + barW, cy - barH / 2], [barX + barW, cy + barH / 2], [barX, cy + barH / 2]], { space: 'hud', closed: true, stroke: GREY, strokeOpacity: 0.6, width: 1, fill: 'none', z: 30, join: 'miter' });
        mobs.push(L.track);
        L.barMobs = L.rows.map((r, k) => {
          const m = new E.PathMob([[barX, cy], [barX, cy]], { space: 'hud', closed: true, stroke: 'none', width: 0, fill: r.color, fillOpacity: 1, z: 31 });
          m.addUpdater(() => {
            const len = (v) => clamp(v / max, 0, 1) * barW;
            let s0 = 0;
            for (let q = 0; q < k; q++) s0 += Math.max(0, L.rows[q].value());
            const a = barX + len(s0), b = barX + len(s0 + Math.max(0, r.value()));
            m.pts = [[a, cy - barH / 2], [b, cy - barH / 2], [b, cy + barH / 2], [a, cy + barH / 2]];
          });
          r.barMob = m;
          return m;
        });
        mobs.push(...L.barMobs);
      }
      for (const r of L.rows) r.line = L;
      y += h + 4 * u;
    });
    const marks = new Map();
    const Ro = { mobs };
    Ro.show = () => own(scene, E.AnimGroup([E.FadeIn(bg, { runTime: 0.3 }), title && E.Write(title, { runTime: 0.5 }), E.LaggedStart(lines.map((L) => E.AnimGroup([
      E.Write(L.nameLab, { runTime: 0.6 }), L.numLab && E.FadeIn(L.numLab, { runTime: 0.5 }), L.track && E.Create(L.track, { runTime: 0.6 }), ...(L.barMobs || []).map((m) => E.FadeIn(m, { runTime: 0.5 })),
    ].filter(Boolean))), { lagRatio: 0.3 })].filter(Boolean)));
    Ro.hide = () => fadeAll(scene, [...mobs, ...marks.values()]);
    const lineOf = (id) => { const r = byId.get(id); if (!r) throw new Error(`CH9.readout: no row "${id}"`); return r.line; };
    Ro.flash = (id) => { const L = lineOf(id), r = byId.get(id); return own(scene, E.AnimGroup([E.Indicate([L.nameLab, L.numLab].filter(Boolean), { scale: 1.15, runTime: 0.8 }), r.barMob && E.Indicate(r.barMob, { scale: 1.1, runTime: 0.8 })].filter(Boolean))); };
    Ro.mark = (id) => {
      const L = lineOf(id);
      if (!marks.has(L)) { const m = W.rectMob([L.box.x + 1, L.box.y - 2 * u, L.box.w - 2, L.box.h + 4 * u], { stroke: TRUTH, width: 2, z: 32 }); marks.set(L, m); scene.add(m); }
      return Ro;
    };
    Ro.unmark = (id) => { const L = lineOf(id), m = marks.get(L); if (m) { if (m.scene) scene.remove(m); marks.delete(L); } return Ro; };
    Ro.value = (id) => { const r = byId.get(id); if (!r) throw new Error(`CH9.readout: no row "${id}"`); return r.value(); };
    Ro.rect = (id) => Object.assign({}, lineOf(id).box);
    Ro.inset = () => (st.place === 'right' ? { right: width + 16 } : st.place === 'bottom' ? { bottom: height + 8 + st.offset } : { top: height + 8 + st.offset });
    Ro.box = () => ({ x: x0, y: y0, w: width, h: height });
    Ro.region = (pad2 = 0) => { const a = scene.cam.toWorld([x0, y0 + height]), b = scene.cam.toWorld([x0 + width, y0]); return [a[0] - pad2, a[1] - pad2, b[0] + pad2, b[1] + pad2]; };
    return Ro;
  }
  CH9.readout = readout;

  // ------------------------------------------------------------ CH9.eqs
  function eqs(scene, o = {}) {
    const size = scene.size, ins = chrome(scene), u = ui(scene), narrow = size.w < 700;
    const st = Object.assign({ place: narrow ? 'top' : 'right', width: null, size: narrow ? 17 : 20, gap: 10, align: 'left', maxNarrow: 4, reserve: null, offset: 0 }, o);
    const width = st.width ?? (st.place === 'right' ? Math.round(0.42 * size.w) : Math.round(size.w - ins.left - ins.right - 16));
    const x0 = st.place === 'right' ? size.w - ins.right - 8 - width : ins.left + 8;
    const y0 = ins.top + 8 + st.offset;
    const ax = st.align === 'center' ? x0 + width / 2 : x0;
    const gap = st.gap * u;
    let kept = [], n = 0;
    const all = new Map();
    const fit = (t) => { const m = measureTex(t, st.size * u), k = m.w > width ? width / m.w : 1; return { size: st.size * k, h: m.h * k }; };
    const layout = () => { const out = new Map(); let y = y0; for (const r of kept) { out.set(r, y); y += r.h + gap; } return out; };
    const mkLabel = (t, s, color, y) => new E.Label(t, { space: 'hud', at: [ax, y], align: st.align === 'center' ? 'center' : 'left', valign: 'top', size: s, color, z: 30 });
    const shifts = (pos, skip) => kept.filter((r) => r !== skip && Math.abs((typeof r.label.at === 'function' ? r.label.at() : r.label.at)[1] - pos.get(r)) > 0.5).map((r) => moveAt(r.label, [ax, pos.get(r)], 0.5));
    const Q = {};
    Q.add = (t, ao = {}) => {
      const id = ao.id ?? `line${++n}`;
      if (all.has(id) && kept.includes(all.get(id))) throw new Error(`CH9.eqs: line "${id}" exists`);
      const f = fit(t), rec = { id, tex: t, color: ao.color || WHITE, size: f.size, h: f.h };
      const drop = narrow && kept.length + 1 > st.maxNarrow ? kept.splice(0, kept.length + 1 - st.maxNarrow) : [];
      kept.push(rec); all.set(id, rec);
      const pos = layout();
      rec.label = mkLabel(t, f.size, rec.color, pos.get(rec));
      const before = [...drop.map((r) => E.FadeOut(r.label, { runTime: 0.4 })), ...shifts(pos, rec)];
      const write = E.Write(rec.label);
      const anim = own(scene, before.length ? E.Succession([E.AnimGroup(before), write]) : write);
      return { label: rec.label, anim };
    };
    const get = (id) => { const r = all.get(id); if (!r) throw new Error(`CH9.eqs: no line "${id}"`); return r; };
    Q.line = (id) => get(id).label;
    Q.replace = (id, t, ro = {}) => {
      const rec = get(id), from = rec.label, f = fit(t);
      rec.tex = t; rec.size = f.size; rec.h = f.h; if (ro.color) rec.color = ro.color;
      const pos = layout(), y = pos.has(rec) ? pos.get(rec) : (typeof from.at === 'function' ? from.at() : from.at)[1];
      const to = mkLabel(t, f.size, rec.color, y);
      rec.label = to;
      const morph = E.TransformMatchingTex(from, to, { extra: ro.extra || [], key: ro.key || [], runTime: ro.runTime ?? 1.2 });
      return own(scene, E.AnimGroup([morph, ...shifts(pos, rec)]));
    };
    Q.remove = (id) => {
      const rec = get(id);
      kept = kept.filter((r) => r !== rec);
      all.delete(id);
      const pos = layout();
      return own(scene, E.AnimGroup([E.FadeOut(rec.label, { runTime: 0.4 }), ...shifts(pos, null)]));
    };
    Q.clear = () => { const gone = kept.map((r) => r.label); kept = []; all.clear(); return fadeAll(scene, gone, 0.4); };
    Q.rows = () => kept.map((r) => r.id);
    const height = () => kept.reduce((s, r) => s + r.h, 0) + Math.max(0, kept.length - 1) * gap;
    Q.inset = () => {
      if (st.place === 'right') return { right: width + 16 };
      const lines = st.reserve ?? st.maxNarrow, est = lines * Math.ceil(st.size * u * 1.3) + Math.max(0, lines - 1) * gap;
      return { top: Math.ceil(Math.max(height(), est)) + 16 + st.offset };
    };
    Q.box = () => ({ x: x0, y: y0, w: width, h: height() });
    Object.defineProperty(Q, 'mobs', { get: () => kept.map((r) => r.label) });
    Q.region = (pad = 0) => { const a = scene.cam.toWorld([x0, y0 + height()]), b = scene.cam.toWorld([x0 + width, y0]); return [a[0] - pad, a[1] - pad, b[0] + pad, b[1] + pad]; };
    return Q;
  }
  CH9.eqs = eqs;

  // ------------------------------------------------------------ CH9.card
  function card(scene, content, o = {}) {
    const name = String((content && content.name) ?? ''), text = String((content && content.text) ?? '');
    if (name.length > 48) throw new Error(`CH9.card: the name has ${name.length} characters (at most 48)`);
    if (text.length > 240) throw new Error(`CH9.card: the text has ${text.length} characters (at most 240)`);
    const size = scene.size, ins = chrome(scene), u = ui(scene);
    const st = Object.assign({ place: 'top', width: null, size: 17, frame: GREY, offset: 0 }, o);
    const width = Math.round(st.width ?? (st.place === 'right' ? Math.min(360, 0.4 * size.w) : Math.min(560, size.w - 32)));
    const pad = 12 * u, inner = width - 2 * pad, fs = st.size * u, sep = 6 * u;
    const nameH0 = name ? mixedHeight(name, inner, fs, true) : 0, textH0 = text ? mixedHeight(text, inner, fs, false) : 0;
    const h0 = Math.ceil(2 * pad + nameH0 + (name && text ? sep : 0) + textH0);
    const x0 = st.place === 'right' ? size.w - ins.right - 8 - width : Math.round((size.w - width) / 2);
    const y0 = st.place === 'bottom' ? size.h - ins.bottom - 8 - st.offset - h0 : ins.top + 8 + st.offset;
    const { Mixed } = cls();
    const nameLab = name ? new Mixed(name, { space: 'hud', at: [x0 + pad, y0 + pad], align: 'left', valign: 'top', width: inner, size: st.size, color: WHITE, z: 31 }) : null;
    if (nameLab) { const mk = nameLab.createEl.bind(nameLab); nameLab.createEl = () => { const el = mk(); el.style.fontWeight = '600'; return el; }; }
    const textLab = text ? new Mixed(text, { space: 'hud', at: [x0 + pad, y0 + pad + nameH0 + (name ? sep : 0)], align: 'left', valign: 'top', width: inner, size: st.size, color: WHITE, z: 31 }) : null;
    // the frame follows the text as the page lays it out (fonts that load late change the height a little)
    const hNow = () => {
      const nh = nameLab && nameLab.el && nameLab.el.isConnected ? nameLab.el.offsetHeight : nameH0;
      const th = textLab && textLab.el && textLab.el.isConnected ? textLab.el.offsetHeight : textH0;
      return Math.ceil(2 * pad + nh + (name && text ? sep : 0) + th);
    };
    const frame = W.rectMob([x0, y0, width, h0], { stroke: st.frame, width: 1.5, fill: '#000000', fillOpacity: 1, z: 28 });
    frame.addUpdater(() => {
      const h = hNow(), top = st.place === 'bottom' ? y0 + h0 - h : y0;
      frame.pts = [[x0, top], [x0 + width, top], [x0 + width, top + h], [x0, top + h]];
      if (textLab && nameLab && st.place !== 'bottom') textLab.at = [x0 + pad, top + pad + (nameLab.el && nameLab.el.isConnected ? nameLab.el.offsetHeight : nameH0) + sep];
    });
    const C = { mobs: [frame, nameLab, textLab].filter(Boolean), frame, nameLabel: nameLab, textLabel: textLab };
    C.show = () => own(scene, E.Succession([E.Create(frame, { runTime: 0.6 }), ...[nameLab && E.Write(nameLab, { runTime: 0.6 }), textLab && E.Write(textLab)].filter(Boolean)]));
    C.hide = () => fadeAll(scene, C.mobs);
    C.flash = () => own(scene, E.AnimGroup([E.ShowPassingFlash(frame, { color: WHITE, runTime: 1 }), nameLab && E.Indicate(nameLab, { scale: 1.06, runTime: 1 })].filter(Boolean)));
    C.highlight = (phrase, color) => {
      const idx = textLab ? findPhrase(text, phrase) : null;
      if (!idx) throw new Error(`CH9.card.highlight: "${phrase}" is not in the text`);
      let from = null;
      const spans = () => { if (!textLab.el) textLab.el = textLab.createEl(); return idx.map((i) => textLab.el.querySelector(`[data-tok="${i}"]`)).filter(Boolean); };
      return own(scene, new E.Anim({ runTime: 0.6 }, {
        begin: () => { from = idx.map((i) => textLab.tints.get(i) || WHITE); },
        update: (a) => { spans().forEach((s, k) => { s.style.color = E.lerpColor(from[k].toLowerCase(), String(color).toLowerCase(), a); }); },
        finish: () => { for (const i of idx) textLab.tints.set(i, color); spans().forEach((s) => { s.style.color = color; }); },
      }));
    };
    C.inset = () => (st.place === 'right' ? { right: width + 16 } : st.place === 'bottom' ? { bottom: h0 + 16 + st.offset } : { top: h0 + 16 + st.offset });
    C.box = () => ({ x: x0, y: y0, w: width, h: hNow() });
    C.region = (pad2 = 0) => { const a = scene.cam.toWorld([x0, y0 + h0]), b = scene.cam.toWorld([x0 + width, y0]); return [a[0] - pad2, a[1] - pad2, b[0] + pad2, b[1] + pad2]; };
    return C;
  }
  CH9.card = card;

  root.CH9 = CH9;
  if (typeof module !== 'undefined' && module.exports) module.exports = CH9;
})(typeof window !== 'undefined' ? window : globalThis);

