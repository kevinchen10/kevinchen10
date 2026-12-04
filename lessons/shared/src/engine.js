// A small Manim-like engine: rate functions, animations, groups, a scene with a camera,
// and SVG/HTML "mobjects". World units are meters with y up; hud units are CSS pixels.
(function (root) {
  const clamp01 = (t) => (t < 0 ? 0 : t > 1 ? 1 : t);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => { t = clamp01(t); return t * t * t * (10 - 15 * t + 6 * t * t); };
  const rate = {
    linear: (t) => clamp01(t),
    smooth,
    doubleSmooth: (t) => (t < 0.5 ? 0.5 * smooth(2 * t) : 0.5 * (1 + smooth(2 * t - 1))),
    thereAndBack: (t) => { t = clamp01(t); return smooth(t < 0.5 ? 2 * t : 2 * (1 - t)); },
    rushFrom: (t) => 2 * smooth(clamp01(t) / 2 + 0.5) - 1,
    rushInto: (t) => 2 * smooth(clamp01(t) / 2),
  };
  // Alpha for item i of n in a staggered reveal with lag ratio r (Manim's lagged alpha).
  const subAlpha = (a, i, n, r) => clamp01(a * ((n - 1) * r + 1) - i * r);
  const writeLag = (n) => Math.min(4 / (n + 1), 0.2);

  function hexToRgb(h) {
    h = h.replace('#', '');
    if (h.length === 3) h = h.split('').map((c) => c + c).join('');
    const v = parseInt(h, 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }
  const toHex = (rgb) => '#' + rgb.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');
  function lerpColor(a, b, t) {
    if (a === b || typeof a !== 'string' || typeof b !== 'string' || a[0] !== '#' || b[0] !== '#') return t < 1 ? a : b;
    const x = hexToRgb(a), y = hexToRgb(b);
    return toHex([0, 1, 2].map((i) => lerp(x[i], y[i], t)));
  }

  // ---------------------------------------------------------------- animations
  class Anim {
    constructor(opts = {}, hooks = {}) {
      this.runTime = opts.runTime ?? 1;
      this.rateFunc = opts.rateFunc ?? smooth;
      this.lagRatio = opts.lagRatio ?? 0;
      this.hooks = hooks;
      this.begun = false;
      this.done = false;
    }
    begin(scene) { this.scene = scene; this.begun = true; if (this.hooks.begin) this.hooks.begin(scene); }
    update(t) { this.interpolate(this.rateFunc(clamp01(t))); }
    interpolate(a) { if (this.hooks.update) this.hooks.update(a); }
    finish() {
      if (this.done) return;
      if (!this.begun) this.begin(this.scene);
      this.update(1);
      this.done = true;
      if (this.hooks.finish) this.hooks.finish();
    }
  }

  class AnimGroup extends Anim {
    constructor(anims, opts = {}) {
      super({ rateFunc: rate.linear, lagRatio: opts.lagRatio ?? 0 });
      this.anims = anims.flat(Infinity).filter(Boolean);
      this.lazy = opts.lazy ?? false;
      if (opts.rateFunc) for (const a of this.anims) a.rateFunc = opts.rateFunc;
      let cur = 0, end = 0;
      this.timings = this.anims.map((a) => {
        const start = cur, stop = start + a.runTime;
        cur = lerp(start, stop, this.lagRatio);
        end = Math.max(end, stop);
        return { a, start, stop };
      });
      this.natural = end;
      this.runTime = opts.runTime ?? end;
    }
    begin(scene) {
      super.begin(scene);
      if (!this.lazy) for (const t of this.timings) t.a.begin(scene);
    }
    interpolate(a) {
      const k = this.runTime > 0 ? this.natural / this.runTime : 1;
      const time = a * this.runTime * k;
      for (const t of this.timings) {
        if (this.lazy && time < t.start) continue;
        if (!t.a.begun) t.a.begin(this.scene);
        const span = t.stop - t.start;
        t.a.update(span > 0 ? (time - t.start) / span : 1);
      }
    }
    finish() {
      if (this.done) return;
      if (!this.begun) this.begin(this.scene);
      for (const t of this.timings) { t.a.scene = t.a.scene || this.scene; t.a.finish(); }
      this.done = true;
      if (this.hooks.finish) this.hooks.finish();
    }
  }
  class LaggedStart extends AnimGroup { constructor(anims, opts = {}) { super(anims, { lagRatio: 0.1, ...opts }); } }
  class Succession extends AnimGroup { constructor(anims, opts = {}) { super(anims, { lagRatio: 1, lazy: true, ...opts }); } }
  const Wait = (s = 1) => new Anim({ runTime: s, rateFunc: rate.linear });
  const Track = (fn, opts = {}) => new Anim(opts, { update: fn });
  // Tween numeric fields of a plain object from their values at begin to `to`.
  function tween(obj, to, opts = {}) {
    let from = null;
    return new Anim(opts, {
      begin: () => { from = {}; for (const k in to) from[k] = obj[k]; },
      update: (a) => { for (const k in to) obj[k] = lerp(from[k], to[k], a); },
    });
  }

  // ---------------------------------------------------------------- DOM helpers
  const SVGNS = 'http://www.w3.org/2000/svg';
  const svgEl = (tag, attrs = {}) => {
    const e = document.createElementNS(SVGNS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };
  const f2 = (v) => (Math.round(v * 100) / 100).toString();

  // ---------------------------------------------------------------- mobjects
  const STYLE_KEYS = new Set(['stroke', 'width', 'fill', 'fillOpacity', 'opacity', 'dash', 'strokeOpacity']);
  let uid = 0;
  class Mob {
    constructor(opts = {}) {
      this.id = ++uid;
      this.space = opts.space || 'world';
      this.style = Object.assign({ stroke: '#ffffff', width: 2, fill: 'none', fillOpacity: 1, opacity: 1, strokeOpacity: 1, dash: null }, opts.style || {});
      for (const k of STYLE_KEYS) if (opts[k] !== undefined) this.style[k] = opts[k];
      this.partial = [0, 1];
      this.offset = [0, 0];
      this.scale = 1;
      this.updaters = [];
      this.attrs = opts.attrs || null;
      this.cls = opts.cls || null;
      this.z = opts.z || 0;
      this.hit = opts.hit || false;
      this.scene = null;
      this.el = null;
    }
    get(k) { return STYLE_KEYS.has(k) ? this.style[k] : this[k]; }
    set(props) {
      for (const k in props) {
        if (STYLE_KEYS.has(k)) this.style[k] = props[k];
        else if (k === 'style') Object.assign(this.style, props.style);
        else this[k] = props[k];
      }
      if (this.scene) this.scene.requestRender();
      return this;
    }
    addUpdater(fn) { this.updaters.push(fn); return this; }
    clearUpdaters() { this.updaters = []; return this; }
    mount(scene) {
      this.scene = scene;
      if (!this.el) this.el = this.createEl();
      if (this.attrs) for (const k in this.attrs) this.el.setAttribute(k, this.attrs[k]);
      if (this.cls) this.el.classList.add(...this.cls.split(' '));
      const parent = this.parentEl(scene);
      const kids = [...parent.children];
      const before = kids.find((c) => (c.__mob ? c.__mob.z : 0) > this.z);
      this.el.__mob = this;
      parent.insertBefore(this.el, before || null);
    }
    parentEl(scene) { return this.space === 'hud' ? scene.hud : scene.world; }
    unmount() { if (this.el && this.el.parentNode) this.el.parentNode.removeChild(this.el); this.scene = null; }
    toScreen(p) { return this.space === 'hud' ? p : this.scene.cam.toScreen(p); }
    center() { return [0, 0]; } // screen-space center for scaling
    transformAttr() {
      const [ox, oy] = this.offset;
      if (this.scale === 1) return ox || oy ? `translate(${f2(ox)} ${f2(oy)})` : '';
      const [cx, cy] = this.center();
      return `translate(${f2(ox + cx)} ${f2(oy + cy)}) scale(${this.scale}) translate(${f2(-cx)} ${f2(-cy)})`;
    }
    applyStyle(el) {
      const s = this.style;
      el.setAttribute('stroke', s.stroke || 'none');
      el.setAttribute('stroke-width', s.width);
      el.setAttribute('stroke-opacity', s.strokeOpacity);
      el.setAttribute('fill', s.fill || 'none');
      el.setAttribute('fill-opacity', s.fillOpacity);
      el.setAttribute('opacity', s.opacity);
      if (s.dash) el.setAttribute('stroke-dasharray', s.dash); else el.removeAttribute('stroke-dasharray');
      const t = this.transformAttr();
      if (t) el.setAttribute('transform', t); else el.removeAttribute('transform');
      if (this.hit) el.setAttribute('pointer-events', this.hit === true ? 'all' : this.hit);
      else el.setAttribute('pointer-events', 'none');
    }
    draw() {}
    // Points that Rotate/MoveTo transform. Subclasses expose their geometry here.
    getGeom() { return null; }
    setGeom() {}
  }

  // Polyline/polygon in world or hud coordinates. Partial drawing is geometric so dashes keep their size.
  class PathMob extends Mob {
    constructor(pts, opts = {}) {
      super(opts);
      this.pts = pts.map((p) => p.slice());
      this.closed = !!opts.closed;
      this.style.join = opts.join || 'round';
      this.style.cap = opts.cap || 'round';
    }
    createEl() { return svgEl('path', { 'stroke-linejoin': this.style.join, 'stroke-linecap': this.style.cap }); }
    worldPts() { return this.closed ? [...this.pts, this.pts[0]] : this.pts; }
    screenPts() { return this.worldPts().map((p) => this.toScreen(p)); }
    center() {
      const sp = this.screenPts();
      let x = 0, y = 0;
      for (const p of sp) { x += p[0]; y += p[1]; }
      return [x / sp.length, y / sp.length];
    }
    draw() {
      const el = this.el;
      let sp = this.screenPts();
      const [t0, t1] = this.partial;
      const full = t0 <= 0 && t1 >= 1;
      if (!full) {
        const L = G.pathLength(sp);
        sp = t1 <= t0 ? [] : G.slicePath(sp, t0 * L, t1 * L);
      }
      let d = '';
      sp.forEach((p, i) => { d += (i ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1]); });
      if (this.closed && full && sp.length) d += 'Z';
      el.setAttribute('d', d || 'M0 0');
      this.applyStyle(el);
      if (!d) el.setAttribute('opacity', 0);
      // Fill fades in with the second half of a draw-on, like DrawBorderThenFill.
      if (this.style.fill && this.style.fill !== 'none' && !full) {
        el.setAttribute('fill-opacity', this.style.fillOpacity * clamp01(2 * (t1 - t0) - 1));
      }
    }
    getGeom() { return { pts: this.pts.map((p) => p.slice()) }; }
    setGeom(fn, g) { this.pts = g.pts.map(fn); }
  }
  const Line = (p, q, opts) => new PathMob([p, q], opts);
  const Poly = (pts, opts) => new PathMob(pts, opts);

  // Circular arc. Radius `r` is in world units, or `rpx` in screen pixels (for angle marks).
  class Arc extends PathMob {
    constructor(center, r, deg0, deg1, opts = {}) {
      super([], opts);
      this.c = center.slice(); this.r = r; this.rpx = opts.rpx ?? null; this.deg0 = deg0; this.deg1 = deg1;
      this.n = opts.n || 64;
    }
    worldPts() {
      const r = this.rpx != null && this.space === 'world' && this.scene ? this.rpx / this.scene.cam.s : (this.rpx ?? this.r);
      const pts = [];
      const sgn = this.space === 'hud' ? -1 : 1;
      for (let i = 0; i <= this.n; i++) {
        const a = lerp(this.deg0, this.deg1, i / this.n) * Math.PI / 180;
        pts.push([this.c[0] + r * Math.cos(a), this.c[1] + sgn * r * Math.sin(a)]);
      }
      return pts;
    }
    getGeom() { return { c: this.c.slice(), deg0: this.deg0, deg1: this.deg1 }; }
    setGeom(fn, g, deg) { this.c = fn(g.c); this.deg0 = g.deg0 + (deg || 0); this.deg1 = g.deg1 + (deg || 0); }
  }

  // Dot with a radius in screen pixels.
  class Dot extends Mob {
    constructor(p, opts = {}) {
      super(Object.assign({ style: { stroke: 'none', fill: '#ffffff', width: 0 } }, opts));
      this.p = p.slice(); this.r = opts.r ?? 4;
    }
    createEl() { return svgEl('circle'); }
    center() { return this.toScreen(this.p); }
    draw(scene) {
      const [x, y] = this.toScreen(this.p);
      const r = this.r * ((scene && scene.uiScale) || 1) * clamp01((this.partial[1] - this.partial[0]));
      this.el.setAttribute('cx', f2(x)); this.el.setAttribute('cy', f2(y)); this.el.setAttribute('r', f2(Math.max(0, r)));
      this.applyStyle(this.el);
    }
    getGeom() { return { p: this.p.slice() }; }
    setGeom(fn, g) { this.p = fn(g.p); }
  }

  // Line-art glyph: an SVG path `d` in its own units (y down), placed at `at` and scaled to `size` px tall.
  class Glyph extends Mob {
    constructor(d, opts = {}) {
      super(Object.assign({ style: { width: 1.6 } }, opts));
      this.d = d; this.at = (opts.at || [0, 0]).slice(); this.size = opts.size || 60; this.box = opts.box || 100; this.flip = opts.flip || false;
      this.dx = opts.dx || 0; this.dy = opts.dy || 0;
    }
    createEl() {
      const g = svgEl('g');
      this.path = svgEl('path', { d: this.d, 'stroke-linejoin': 'round', 'stroke-linecap': 'round', pathLength: 1 });
      g.appendChild(this.path);
      return g;
    }
    center() { return this.toScreen(this.at); }
    draw(scene) {
      const [x, y] = this.toScreen(this.at);
      const k = this.size * ((scene && scene.uiScale) || 1) / this.box; // glyphs grow with teaching mode, like labels and dots
      const [ox, oy] = this.offset;
      this.el.setAttribute('transform', `translate(${f2(x + ox + this.dx)} ${f2(y + oy + this.dy)}) scale(${f2(k * this.scale) * (this.flip ? -1 : 1)} ${f2(k * this.scale)}) translate(${-this.box / 2} ${-this.box / 2})`);
      const s = this.style, p = this.path;
      p.setAttribute('stroke', s.stroke); p.setAttribute('stroke-width', s.width / k); p.setAttribute('fill', s.fill || 'none');
      p.setAttribute('fill-opacity', s.fillOpacity);
      this.el.setAttribute('opacity', s.opacity);
      this.el.setAttribute('pointer-events', 'none');
      const [t0, t1] = this.partial;
      if (t0 <= 0 && t1 >= 1) { p.removeAttribute('stroke-dasharray'); p.removeAttribute('stroke-dashoffset'); }
      else { p.setAttribute('stroke-dasharray', `${f2(Math.max(0, t1 - t0))} 2`); p.setAttribute('stroke-dashoffset', f2(-t0)); }
    }
    getGeom() { return { at: this.at.slice() }; }
    setGeom(fn, g) { this.at = fn(g.at); }
  }

  // KaTeX or plain-text label in the HTML layer. `at` is a point or a function returning one.
  class Label extends Mob {
    constructor(content, opts = {}) {
      super(opts);
      this.content = content; this.isText = !!opts.text;
      this.at = typeof opts.at === 'function' ? opts.at : (opts.at || [0, 0]).slice();
      this.dx = opts.dx || 0; this.dy = opts.dy || 0;
      this.align = opts.align || 'center'; this.valign = opts.valign || 'middle';
      this.color = opts.color || '#ffffff'; this.size = opts.size || 20; this.width = opts.width || null;
      this.reveal = 1; // per-glyph Write progress
      this.leaves = null;
    }
    parentEl(scene) { return scene.labels; }
    createEl() {
      const el = document.createElement('div');
      el.className = 'lbl' + (this.isText ? ' text' : '');
      if (this.width) { el.style.width = this.width + 'px'; el.style.whiteSpace = 'normal'; el.style.textAlign = this.align === 'left' ? 'left' : 'center'; el.style.lineHeight = '1.25'; }
      this.render(el);
      return el;
    }
    render(el) {
      el = el || this.el;
      if (this.isText) {
        el.innerHTML = '';
        for (const w of String(this.content).split(/(\s+)/)) {
          const s = document.createElement('span'); s.textContent = w; el.appendChild(s);
        }
      } else {
        try { katex.render(this.content, el, { throwOnError: false, output: 'html' }); }
        catch (e) { el.textContent = this.content; }
      }
      this.leaves = null;
    }
    setContent(c) { if (c !== this.content) { this.content = c; if (this.el) this.render(); } return this; }
    getLeaves() {
      if (this.leaves) return this.leaves;
      const all = this.isText ? [...this.el.querySelectorAll('span')] : [...this.el.querySelectorAll('.katex-html *')];
      this.leaves = all.filter((e) => !e.children.length && e.textContent.trim().length);
      return this.leaves;
    }
    point() { const p = typeof this.at === 'function' ? this.at() : this.at; return this.toScreen(p); }
    center() { return this.point(); }
    draw(scene) {
      const [x, y] = this.point();
      const ax = this.align === 'left' ? 0 : this.align === 'right' ? -100 : -50;
      const ay = this.valign === 'top' ? 0 : this.valign === 'bottom' ? -100 : -50;
      const el = this.el;
      el.style.transform = `translate(${f2(x + this.dx + this.offset[0])}px, ${f2(y + this.dy + this.offset[1])}px) translate(${ax}%, ${ay}%) scale(${this.scale})`;
      el.style.opacity = this.style.opacity;
      el.style.color = this.color;
      el.style.fontSize = f2(this.size * ((scene && scene.uiScale) || 1)) + 'px';
      if (this.reveal < 1) {
        const leaves = this.getLeaves(), n = leaves.length, r = writeLag(n);
        leaves.forEach((lf, i) => {
          const a = smooth(subAlpha(this.reveal, i, n, r));
          lf.style.opacity = a; lf.style.display = lf.style.display || '';
          lf.style.filter = a < 1 ? `blur(${f2((1 - a) * 3)}px)` : '';
        });
      } else if (this.leaves) {
        for (const lf of this.leaves) { lf.style.opacity = ''; lf.style.filter = ''; }
      }
    }
    getGeom() { return typeof this.at === 'function' ? null : { at: this.at.slice() }; }
    setGeom(fn, g) { if (g) this.at = fn(g.at); }
  }
  const Text = (s, opts = {}) => new Label(s, Object.assign({}, opts, { text: true }));

  // A plain collection of mobjects; animations on it apply to every member.
  class VGroup { constructor(mobs) { this.mobs = mobs.flat(Infinity).filter(Boolean); } }
  const members = (m) => (!m ? [] : Array.isArray(m) ? m.flatMap(members) : m instanceof VGroup ? m.mobs.flatMap(members) : [m]);

  // ---------------------------------------------------------------- mobject animations
  const each = (target, fn, opts = {}) => {
    const ms = members(target);
    if (ms.length === 1) return fn(ms[0]);
    return new AnimGroup(ms.map(fn), { lagRatio: opts.lagRatio ?? 0, runTime: opts.groupRunTime });
  };
  function Create(target, opts = {}) {
    return each(target, (m) => {
      if (m instanceof Label) return Write(m, opts);
      return new Anim(Object.assign({ runTime: 1 }, opts), {
        begin: (sc) => { m.partial = [0, 0]; sc.add(m); },
        update: (a) => { m.partial = [0, a]; },
        finish: () => { m.partial = [0, 1]; },
      });
    }, opts);
  }
  function Uncreate(target, opts = {}) {
    return each(target, (m) => new Anim(opts, {
      update: (a) => { m.partial = [0, 1 - a]; },
      finish: () => { m.scene && m.scene.remove(m); m.partial = [0, 1]; },
    }), opts);
  }
  function Write(label, opts = {}) {
    return each(label, (m) => {
      if (!(m instanceof Label)) return Create(m, opts);
      const n = Math.max(1, String(m.content).length);
      return new Anim(Object.assign({ runTime: n < 15 ? 1 : 2 }, opts, { rateFunc: rate.linear }), {
        begin: (sc) => { m.reveal = 0; sc.add(m); },
        update: (a) => { m.reveal = a; },
        finish: () => { m.reveal = 1; },
      });
    }, opts);
  }
  function FadeIn(target, opts = {}) {
    return each(target, (m) => {
      let to = 1; const shift = opts.shift || [0, 0];
      return new Anim(opts, {
        begin: (sc) => { to = opts.to ?? (m.style.opacity || 1); m.style.opacity = 0; if (!m.scene) sc.add(m); },
        update: (a) => { m.style.opacity = to * a; m.offset = [shift[0] * (1 - a), shift[1] * (1 - a)]; },
        finish: () => { m.offset = [0, 0]; },
      });
    }, opts);
  }
  function FadeOut(target, opts = {}) {
    return each(target, (m) => {
      let from = 1; const shift = opts.shift || [0, 0];
      return new Anim(opts, {
        begin: () => { from = m.style.opacity; },
        update: (a) => { m.style.opacity = from * (1 - a); m.offset = [shift[0] * a, shift[1] * a]; },
        finish: () => { m.scene && m.scene.remove(m); m.style.opacity = from; m.offset = [0, 0]; },
      });
    }, opts);
  }
  // Interpolate any numeric, point, point-list or color property to the given values.
  function interp(a, b, t) {
    if (typeof a === 'number') return lerp(a, b, t);
    if (typeof a === 'string') return lerpColor(a, b, t);
    if (Array.isArray(a) && typeof a[0] === 'number') return [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
    if (Array.isArray(a)) {
      const n = Math.max(a.length, b.length);
      const ra = resample(a, n), rb = resample(b, n);
      return ra.map((p, i) => [lerp(p[0], rb[i][0], t), lerp(p[1], rb[i][1], t)]);
    }
    return t < 1 ? a : b;
  }
  function resample(pts, n) {
    if (pts.length === n) return pts;
    const L = G.pathLength(pts), out = [];
    for (let i = 0; i < n; i++) out.push(G.alongPath(pts, L * i / (n - 1)));
    return out;
  }
  function Transform(target, props, opts = {}) {
    return each(target, (m) => {
      let from = null;
      return new Anim(opts, {
        begin: () => { from = {}; for (const k in props) { const v = m.get(k); from[k] = Array.isArray(v) ? JSON.parse(JSON.stringify(v)) : v; } },
        update: (a) => { const o = {}; for (const k in props) o[k] = interp(from[k], props[k], a); m.set(o); },
      });
    }, opts);
  }
  function Rotate(target, deg, about, opts = {}) {
    return each(target, (m) => {
      let g0 = null;
      return new Anim(opts, {
        begin: () => { g0 = m.getGeom(); },
        update: (a) => { if (g0) m.setGeom((p) => G.rotate(p, about, deg * a), g0, deg * a); },
      });
    }, opts);
  }
  function Shift(target, v, opts = {}) {
    return each(target, (m) => {
      let g0 = null;
      return new Anim(opts, {
        begin: () => { g0 = m.getGeom(); },
        update: (a) => { if (g0) m.setGeom((p) => [p[0] + v[0] * a, p[1] + v[1] * a], g0, 0); },
      });
    }, opts);
  }
  function MoveAlong(m, pts, opts = {}) {
    const L = G.pathLength(pts);
    return new Anim(Object.assign({ rateFunc: rate.linear }, opts), {
      begin: (sc) => { if (!m.scene) sc.add(m); },
      update: (a) => { const p = G.alongPath(pts, L * a); if (m.p) m.p = p; else if (m.at) m.at = p; },
    });
  }
  function ShowPassingFlash(pathMob, opts = {}) {
    const w = opts.width ?? 0.2;
    let copy = null;
    return new Anim(Object.assign({ runTime: 1, rateFunc: rate.linear }, opts), {
      begin: (sc) => {
        copy = new PathMob(pathMob.worldPts ? pathMob.worldPts() : pathMob.pts, { space: pathMob.space, stroke: opts.color || '#ffffff', width: (opts.strokeWidth || pathMob.style.width + 2), z: (pathMob.z || 0) + 1 });
        sc.add(copy);
      },
      update: (a) => { const t = lerp(0, 1 + w, a); copy.partial = [Math.max(0, t - w), Math.min(1, t)]; },
      finish: () => { copy && copy.scene && copy.scene.remove(copy); },
    });
  }
  function Indicate(target, opts = {}) {
    const k = opts.scale ?? 1.2;
    return each(target, (m) => new Anim(Object.assign({ rateFunc: rate.thereAndBack }, opts), {
      update: (a) => { m.scale = 1 + (k - 1) * a; },
      finish: () => { m.scale = 1; },
    }), opts);
  }

  // ---------------------------------------------------------------- scene and camera
  class Camera {
    constructor() { this.cx = 0; this.cy = 0; this.s = 10; this.ox = 0; this.oy = 0; this.spec = null; }
    toScreen(p) { return [this.ox + (p[0] - this.cx) * this.s, this.oy - (p[1] - this.cy) * this.s]; }
    toWorld(q) { return [this.cx + (q[0] - this.ox) / this.s, this.cy - (q[1] - this.oy) / this.s]; }
    // Camera values that fit a world region into the stage minus insets.
    fit(region, size, opts = {}) {
      const ins = Object.assign({ top: 0, bottom: 0, left: 0, right: 0 }, opts.insets || {});
      const pad = opts.pad ?? 24;
      const bw = Math.max(40, size.w - ins.left - ins.right - 2 * pad);
      const bh = Math.max(40, size.h - ins.top - ins.bottom - 2 * pad);
      const [x0, y0, x1, y1] = region;
      const s = Math.min(bw / Math.max(1e-6, x1 - x0), bh / Math.max(1e-6, y1 - y0), opts.maxScale ?? Infinity);
      return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, s, ox: ins.left + pad + bw / 2, oy: ins.top + pad + bh / 2 };
    }
  }

  // Add the chrome's insets (zones, subtitle band, direction line) to a beat's own insets.
  function mergeInsets(a, b) {
    const o = { top: 0, right: 0, bottom: 0, left: 0 };
    for (const k in o) o[k] = ((a && a[k]) || 0) + ((b && b[k]) || 0);
    return o;
  }

  class Scene {
    constructor({ svg, world, hud, labels }) {
      this.svg = svg; this.world = world; this.hud = hud; this.labels = labels;
      this.cam = new Camera();
      this.mobs = [];
      this.running = new Set();
      this.instant = false;
      this.timeScale = 1;
      this.size = { w: 800, h: 500 };
      this.baseInsets = { top: 0, right: 0, bottom: 0, left: 0 }; // set by the player from its chrome
      this.uiScale = 1;                                           // 1.25 in teaching mode
      this.raf = null;
      this.measure();
    }
    measure() {
      if (this.svg && this.svg.getBoundingClientRect) {
        const r = this.svg.getBoundingClientRect();
        this.size = { w: r.width, h: r.height };
      }
      return this.size;
    }
    add(...ms) {
      for (const m of ms.flatMap(members)) {
        if (this.mobs.includes(m)) continue;
        this.mobs.push(m); m.mount(this);
        // draw at once, so a new shape never spends a frame without geometry (or a hit area)
        try { for (const u of m.updaters) u(m, this); m.draw(this); } catch (e) { /* drawn on the next frame */ }
      }
      this.requestRender();
    }
    remove(...ms) {
      for (const m of ms.flatMap(members)) {
        const i = this.mobs.indexOf(m);
        if (i >= 0) this.mobs.splice(i, 1);
        m.unmount();
      }
      this.requestRender();
    }
    has(m) { return this.mobs.includes(m); }
    clear() {
      for (const r of this.running) r.resolve();
      this.running.clear();
      for (const m of [...this.mobs]) m.unmount();
      this.mobs = [];
      this.world.innerHTML = ''; this.hud.innerHTML = ''; this.labels.innerHTML = '';
    }
    // Camera: fit a region now, or return an animation that moves there.
    fitOpts(opts) { return Object.assign({}, opts, { insets: mergeInsets(this.baseInsets, opts && opts.insets) }); }
    frameNow(region, opts = {}) {
      this.cam.spec = { region, opts };
      Object.assign(this.cam, this.cam.fit(region, this.size, this.fitOpts(opts)));
      this.requestRender();
    }
    // The animation reads `target` (the camera values it will end at) as soon as it is made. While the scene is replaying
    // instantly (a rebuild, a resize, Back) the camera also moves at once, so code between ctx.frame() and ctx.play()
    // that converts pixels to world units already sees the new camera.
    frame(region, opts = {}) {
      let from = null, to = null;
      const aim = () => { this.cam.spec = { region, opts }; to = this.cam.fit(region, this.size, this.fitOpts(opts)); return to; };
      const a = new Anim(Object.assign({ runTime: 1.2 }, opts), {
        begin: () => {
          from = { cx: this.cam.cx, cy: this.cam.cy, s: this.cam.s, ox: this.cam.ox, oy: this.cam.oy };
          aim();
        },
        update: (t) => {
          for (const k in to) this.cam[k] = k === 's' ? Math.exp(lerp(Math.log(from.s), Math.log(to.s), t)) : lerp(from[k], to[k], t);
        },
      });
      Object.defineProperty(a, 'target', { get: () => to || this.cam.fit(region, this.size, this.fitOpts(opts)) });
      if (this.instant) this.frameNow(region, opts);
      return a;
    }
    refit() { if (this.cam.spec) Object.assign(this.cam, this.cam.fit(this.cam.spec.region, this.size, this.fitOpts(this.cam.spec.opts))); }
    play(...args) {
      let opts = {};
      const last = args[args.length - 1];
      if (args.length && last && !(last instanceof Anim) && !Array.isArray(last) && typeof last === 'object' && !(last instanceof VGroup)) opts = args.pop();
      const anims = args.flat(Infinity).filter(Boolean);
      if (!anims.length) return Promise.resolve();
      const anim = anims.length === 1 ? anims[0] : new AnimGroup(anims, { lagRatio: opts.lagRatio ?? 0 });
      if (opts.runTime != null && anims.length === 1) anim.runTime = opts.runTime;
      if (opts.rateFunc && anims.length === 1) anim.rateFunc = opts.rateFunc;
      anim.begin(this);
      if (this.instant || anim.runTime <= 0) { anim.finish(); this.render(); return Promise.resolve(); }
      return new Promise((resolve) => {
        const r = { anim, t0: null, resolve };
        this.running.add(r);
        this.kick();
      });
    }
    wait(s = 1) { return this.play(Wait(s)); }
    fastForward() {
      for (const r of [...this.running]) { r.anim.finish(); this.running.delete(r); r.resolve(); }
      this.render();
    }
    kick() { if (this.raf == null) this.raf = requestAnimationFrame((t) => this.tick(t)); }
    requestRender() { if (this.running.size === 0) this.kick(); }
    tick(now) {
      this.raf = null;
      for (const r of [...this.running]) {
        if (r.t0 == null) r.t0 = now;
        const dur = Math.max(1e-3, r.anim.runTime * this.timeScale) * 1000;
        const t = (now - r.t0) / dur;
        if (t >= 1) { r.anim.finish(); this.running.delete(r); r.resolve(); }
        else r.anim.update(t);
      }
      this.render();
      if (this.running.size) this.kick();
    }
    render() {
      for (const m of this.mobs) for (const u of m.updaters) u(m, this);
      for (const m of this.mobs) if (m.el) m.draw(this);
    }
  }

  const E = {
    clamp01, lerp, rate, subAlpha, writeLag, lerpColor, hexToRgb,
    Anim,
    // factories: callable with or without `new`, like Manim's LaggedStart(...)
    AnimGroup: function (anims, opts) { return new AnimGroup(anims, opts); },
    LaggedStart: function (anims, opts) { return new LaggedStart(anims, opts); },
    Succession: function (anims, opts) { return new Succession(anims, opts); },
    Wait, Track, tween,
    Mob, PathMob, Line, Poly, Arc, Dot, Glyph, Label, Text, members,
    VGroup: function (mobs) { return new VGroup(mobs); },
    Create, Uncreate, Write, FadeIn, FadeOut, Transform, Rotate, Shift, MoveAlong, ShowPassingFlash, Indicate,
    Camera, Scene, svgEl, mergeInsets,
  };
  const G = root.G || (typeof require !== 'undefined' ? require('./geom.js') : null);
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
  else root.E = E;
})(typeof window !== 'undefined' ? window : globalThis);
