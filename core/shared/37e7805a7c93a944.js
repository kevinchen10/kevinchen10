/* src/engine.js */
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
      // glyphs a TransformMatchingTex is carrying stay hidden in the label itself
      if (this.hold) for (const e of this.hold) e.style.opacity = 0;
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
    // Transform(label, otherLabel) morphs one formula into the other (props that are a Label are not a list of values)
    if (target instanceof Label && props instanceof Label) return TransformMatchingTex(target, props, opts);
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

  // ---------------------------------------------------------------- moving equations
  // Pair two lists of glyph texts: a longest common subsequence (same text, same order); among the equally long ones,
  // the pairing whose glyphs travel least (cost(i, j) in px), so repeated symbols pair with their nearest partner.
  // Returns [[i, j], ...] in order.
  function matchGlyphs(a, b, cost) {
    const n = a.length, m = b.length, BIG = 1e6;
    const cap = Math.min(1e4, BIG / (Math.min(n, m) + 2)); // so the trips of all matches never outweigh one more match
    const c = (i, j) => (cost ? Math.min(cap, Math.max(0, cost(i, j))) : 0);
    const S = [];
    for (let i = 0; i <= n; i++) S.push(new Float64Array(m + 1));
    const take = (i, j) => BIG - c(i, j) + S[i + 1][j + 1];
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        let v = Math.max(S[i + 1][j], S[i][j + 1]);
        if (a[i] === b[j]) v = Math.max(v, take(i, j));
        S[i][j] = v;
      }
    }
    const pairs = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j] && S[i][j] === take(i, j)) { pairs.push([i, j]); i++; j++; }
      else if (S[i + 1][j] >= S[i][j + 1]) i++;
      else j++;
    }
    return pairs;
  }
  const INK = /[^\s​-‍﻿]/;
  // The glyphs of a label, in reading order: one per character of KaTeX text, one per word of a Text label.
  // { text, node, s, e, host } where node/s/e is the stretch of a text node and host the element holding it.
  function glyphUnits(label) {
    const el = label && label.el;
    if (!el) return [];
    const out = [];
    const rootEl = el.querySelector('.katex-html') || el;
    const walk = document.createTreeWalker(rootEl, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const t = n.data;
      if (label.isText) {
        const re = /\S+/g;
        let w;
        while ((w = re.exec(t))) out.push({ text: w[0], node: n, s: w.index, e: w.index + w[0].length, host: n.parentElement });
      } else {
        let k = 0;
        for (const ch of t) { if (INK.test(ch)) out.push({ text: ch, node: n, s: k, e: k + ch.length, host: n.parentElement }); k += ch.length; }
      }
    }
    return out;
  }
  // The glyph texts of a fragment as the label would show them (TeX through KaTeX, words for a Text label).
  function fragTexts(label, frag) {
    if (label.isText) return String(frag).split(/\s+/).filter(Boolean);
    const div = document.createElement('div');
    try { katex.render(String(frag), div, { throwOnError: false, output: 'html' }); } catch (e) { div.textContent = String(frag); }
    const out = [];
    for (const ch of div.textContent) if (INK.test(ch)) out.push(ch);
    return out;
  }
  // Where a fragment sits among a label's glyphs: the first free occurrence that is a whole token (no letter or digit
  // glued on either side), else the first free occurrence. Returns its glyph indices, or null.
  function findFrag(units, seq, used) {
    if (!seq.length) return null;
    const alnum = (u) => !!u && /^[\p{L}\p{N}]$/u.test(u.text);
    let first = null;
    for (let i = 0; i + seq.length <= units.length; i++) {
      let hit = true;
      for (let k = 0; k < seq.length && hit; k++) if (used.has(i + k) || units[i + k].text !== seq[k]) hit = false;
      if (!hit) continue;
      const idx = seq.map((_, k) => i + k);
      const whole = !(alnum(units[i]) && alnum(units[i - 1])) && !(alnum(units[i + seq.length - 1]) && alnum(units[i + seq.length]));
      if (whole) return idx;
      if (!first) first = idx;
    }
    return first;
  }
  const rgbOf = (s) => { const m = String(s).match(/[\d.]+/g); return m && m.length >= 3 ? m.slice(0, 3).map(Number) : [255, 255, 255]; };

  // The layer that carries the moving glyphs. It is drawn after the labels, so it reads where they are in this frame
  // (a camera move, an updater) and the glyphs follow.
  class MorphLayer extends Mob {
    constructor(anim, z) { super({ z }); this.anim = anim; }
    parentEl(scene) { return scene.labels; }
    createEl() {
      const d = document.createElement('div');
      d.className = 'morph';
      d.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none';
      return d;
    }
    draw() { this.anim.place(); }
  }

  // TransformMatchingTex(from, to, { runTime | run_time, extra: [label, ...], key: [[fromFrag, toFrag], ...], rateFunc })
  // Glyphs with the same text move from their place in `from` to their place in `to`; glyphs only in `from` fade out
  // and shrink a little where they are; glyphs only in `to` fade in, or fly in from an `extra` label that has them (the
  // extra labels stay as they are). `key` pairs fragments by hand; a null side leaves the other fragment unpaired
  // ([fromFrag, null] fades it out, [null, toFrag] lets it come from an extra label). At the end `from` is off the stage
  // and `to` is on it as usual. While the scene replays instantly it jumps straight there.
  class MorphTex extends Anim {
    constructor(from, to, opts = {}) {
      super(Object.assign({}, opts, { runTime: opts.runTime ?? opts.run_time ?? 1.2 }));
      this.from = from; this.to = to;
      this.extra = members(opts.extra || []).filter((m) => m instanceof Label);
      this.key = opts.key || [];
      this.toOpacity = opts.to ?? null;
      this.alpha = 0; this.layer = null; this.glyphs = [];
    }
    begin(scene) {
      scene = scene || this.scene || this.from.scene || this.to.scene;
      this.scene = scene; this.begun = true;
      const { from, to } = this;
      this.fromOp = from.style.opacity;
      this.toOp = this.toOpacity ?? (to.style.opacity || 1);
      if (!scene || scene.instant || typeof document === 'undefined') { this.skip = true; return; }
      to.reveal = 1;
      to.style.opacity = 0;
      if (!to.scene) scene.add(to); else to.draw(scene);
      if (from.scene && from.reveal < 1) { from.reveal = 1; from.draw(scene); }
      const A = from.scene ? glyphUnits(from) : [], B = glyphUnits(to);
      const range = document.createRange();
      const rectOf = (u) => { range.setStart(u.node, u.s); range.setEnd(u.node, u.e); return range.getBoundingClientRect(); };
      const ctr = (u) => { const r = rectOf(u); return [r.left + r.width / 2, r.top + r.height / 2]; };
      const pa = A.map(ctr), pb = B.map(ctr);
      const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
      const pairs = [], usedA = new Set(), usedB = new Set();
      // pairings by hand first
      for (const kv of this.key) {
        const [fa, fb] = kv || [];
        const ia = fa != null && fa !== '' ? findFrag(A, fragTexts(from, fa), usedA) : null;
        const ib = fb != null && fb !== '' ? findFrag(B, fragTexts(to, fb), usedB) : null;
        if ((fa != null && fa !== '' && !ia) || (fb != null && fb !== '' && !ib)) {
          console.warn(`TransformMatchingTex: key ${JSON.stringify(kv)} names a fragment that is not there`);
          continue;
        }
        if (ia) ia.forEach((i) => usedA.add(i));
        if (ib) ib.forEach((j) => usedB.add(j));
        if (ia && ib) for (let k = 0; k < Math.min(ia.length, ib.length); k++) pairs.push([ia[k], ib[k]]);
      }
      const keyedB = new Set(pairs.map((p) => p[1]));
      // then the longest common subsequence of the rest
      const nKeyed = pairs.length;
      const ra = A.map((_, i) => i).filter((i) => !usedA.has(i)), rb = B.map((_, j) => j).filter((j) => !usedB.has(j));
      for (const [i, j] of matchGlyphs(ra.map((i) => A[i].text), rb.map((j) => B[j].text), (i, j) => dist(pa[ra[i]], pb[rb[j]]))) pairs.push([ra[i], rb[j]]);
      const inOrder = pairs.slice(nKeyed);
      // and once more among what is left, so a term that changes sides ("+ 25" becomes "- 25") moves across
      const left = (n, used, k) => [...Array(n).keys()].filter((i) => !used.has(i) && !pairs.some((p) => p[k] === i));
      const la = left(A.length, usedA, 0), lb = left(B.length, usedB, 1);
      for (const [i, j] of matchGlyphs(la.map((i) => A[i].text), lb.map((j) => B[j].text), (i, j) => dist(pa[la[i]], pb[lb[j]]))) pairs.push([la[i], lb[j]]);
      const matchedA = new Set(pairs.map((p) => p[0])), matchedB = new Set(pairs.map((p) => p[1]));
      // glyphs of `to` still unpaired may come from an extra label
      const donors = new Map();
      for (const ex of this.extra) {
        if (!ex.scene || !ex.el) continue;
        const X = glyphUnits(ex), px = X.map(ctr);
        const open = B.map((_, j) => j).filter((j) => !matchedB.has(j) && !donors.has(j));
        for (const [i, j] of matchGlyphs(X.map((u) => u.text), open.map((j) => B[j].text), (i, j) => dist(px[i], pb[open[j]]))) donors.set(open[j], { label: ex, unit: X[i] });
      }
      // one moving glyph for every glyph of `from` and `to`
      const G = [];
      // a glyph that changes places with others (it crosses a glyph that keeps its order) hops over them on an arc
      const crosses = (i, j) => inOrder.some(([i2, j2]) => (i - i2) * (j - j2) < 0);
      for (const [i, j] of pairs) G.push({ kind: 'move', src: A[i], dst: B[j], srcLabel: from, keyed: keyedB.has(j), arc: crosses(i, j) });
      // glyphs that fade out (or in) side by side shrink (or grow) together, about the middle of their run
      let run = null;
      A.forEach((u, i) => {
        if (matchedA.has(i)) { run = null; return; }
        if (!run) run = [];
        const g = { kind: 'out', src: u, srcLabel: from, run };
        run.push(g); G.push(g);
      });
      run = null;
      B.forEach((u, j) => {
        if (matchedB.has(j)) { run = null; return; }
        const d = donors.get(j);
        if (d) { run = null; G.push({ kind: 'fly', src: d.unit, dst: u, srcLabel: d.label }); return; }
        if (!run) run = [];
        const g = { kind: 'in', dst: u, run };
        run.push(g); G.push(g);
      });
      // hide the real glyphs (the labels keep drawing their bars and lines, which cross-fade)
      from.hold = new Set(A.map((u) => u.host));
      to.hold = new Set(B.map((u) => u.host));
      for (const e of from.hold) e.style.opacity = 0;
      for (const e of to.hold) e.style.opacity = 0;
      const z = Math.max(from.z || 0, to.z || 0, ...this.extra.map((m) => m.z || 0)) + 1;
      this.layer = new MorphLayer(this, z);
      this.layer.mount(scene); // not in scene.mobs yet: the glyphs need measuring first
      const L = scene.labels.getBoundingClientRect();
      const FONT = ['fontFamily', 'fontSize', 'fontStyle', 'fontWeight', 'fontVariant', 'letterSpacing', 'lineHeight'];
      // a copy of one glyph in its own font, measured where it sits untransformed
      const copy = (u) => {
        const cs = getComputedStyle(u.host);
        const d = document.createElement('div');
        d.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;white-space:pre;pointer-events:none';
        const sp = document.createElement('span');
        sp.textContent = u.text;
        for (const k of FONT) sp.style[k] = cs[k];
        d.appendChild(sp);
        this.layer.el.appendChild(d);
        const r = sp.getBoundingClientRect();
        return { el: d, font: [cs.fontFamily, cs.fontStyle, cs.fontWeight, cs.fontVariant].join('|'), bx: r.left - L.left, by: r.top - L.top, w0: Math.max(1e-3, r.width), h0: Math.max(1e-3, r.height), rgb: rgbOf(cs.color) };
      };
      for (const g of G) {
        g.e0 = copy(g.src || g.dst);
        // a glyph that changes font on the way (upright to italic, say) cross-fades between its two looks
        // (and so does one that changes size, so it lands exactly as the target draws it, or one a key pairs with another symbol)
        if (g.src && g.dst) { const e1 = copy(g.dst); if (e1.font !== g.e0.font || g.src.text !== g.dst.text || Math.abs(e1.h0 / g.e0.h0 - 1) > 0.02) g.e1 = e1; else e1.el.remove(); g.rgb1 = e1.rgb; }
        g.o0 = g.kind === 'fly' ? (g.srcLabel.style.opacity ?? 1) : this.fromOp;
      }
      this.glyphs = G;
      this.range = range;
      this.rectOf = rectOf;
      scene.mobs.push(this.layer); // drawn after every label that is already on stage
      this.place();
      scene.requestRender();
    }
    interpolate(a) {
      this.alpha = a;
      if (this.skip || !this.layer) return;
      this.from.style.opacity = this.fromOp * (1 - a);
      this.to.style.opacity = this.toOp * a;
    }
    // put every moving glyph where it belongs at this alpha, from where the labels are now
    place() {
      if (!this.layer || !this.scene) return;
      const a = this.alpha, L = this.scene.labels.getBoundingClientRect();
      const box = (u, last) => {
        const r = this.rectOf(u);
        if (!r.width && !r.height) return last || null;
        return { x: r.left - L.left, y: r.top - L.top, w: r.width, h: r.height };
      };
      const put = (e, x, y, h, op, rgb) => {
        const k = h / e.h0;
        e.el.style.transform = `translate(${(x - e.bx * k).toFixed(3)}px, ${(y - e.by * k).toFixed(3)}px) scale(${k.toFixed(5)})`;
        e.el.style.opacity = op;
        e.el.style.color = `rgb(${rgb.map((v) => Math.round(v)).join(', ')})`;
      };
      for (const g of this.glyphs) {
        g.r0 = g.src ? box(g.src, g.r0) : null;
        g.r1 = g.dst ? box(g.dst, g.r1) : null;
      }
      for (const g of this.glyphs) {
        const r0 = g.r0, r1 = g.r1;
        if (r0 && r1) {
          let op = lerp(g.o0, this.toOp, a);
          // a copy leaving an extra label starts on top of its original: it comes in as it lifts off, so the original
          // does not look bolder for a moment
          if (g.kind === 'fly') op *= smooth(a / 0.2);
          const x = lerp(r0.x, r1.x, a), h = lerp(r0.h, r1.h, a), y = lerp(r0.y, r1.y, a) - (g.arc ? 0.9 * h * Math.sin(Math.PI * a) : 0);
          const rgb = g.e0.rgb.map((v, i) => lerp(v, g.rgb1[i], a));
          if (g.e1) { put(g.e0, x, y, h, op * (1 - a), rgb); put(g.e1, x, y, h, op * a, rgb); }
          else put(g.e0, x, y, h, op, rgb);
        } else {
          // fading out shrinks a little about the middle of its run; fading in grows back to full size
          const r = r0 || r1, s = r0 ? 1 - 0.25 * a : 0.75 + 0.25 * a;
          if (!r) continue;
          let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
          for (const q of g.run) { const b = q.r0 || q.r1; if (!b) continue; x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y); x1 = Math.max(x1, b.x + b.w); y1 = Math.max(y1, b.y + b.h); }
          const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          put(g.e0, cx + (r.x - cx) * s, cy + (r.y - cy) * s, r.h * s, r0 ? this.fromOp * (1 - a) : this.toOp * a, g.e0.rgb);
        }
      }
    }
    finish() {
      if (this.done) return;
      if (!this.begun) this.begin(this.scene);
      this.update(1);
      const { from, to } = this, scene = this.scene || from.scene || to.scene;
      if (this.layer) { if (this.layer.scene) this.layer.scene.remove(this.layer); else this.layer.unmount(); this.layer = null; }
      this.glyphs = [];
      for (const m of [from, to]) {
        if (m.hold) { for (const e of m.hold) e.style.opacity = ''; m.hold = null; }
      }
      if (from.scene) from.scene.remove(from);
      from.style.opacity = this.fromOp;
      to.style.opacity = this.toOp;
      to.reveal = 1;
      if (scene && !to.scene) scene.add(to);
      else if (scene) to.draw(scene);
      this.done = true;
      if (this.hooks.finish) this.hooks.finish();
    }
  }
  const TransformMatchingTex = (from, to, opts = {}) => new MorphTex(from, to, opts);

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
    Create, Uncreate, Write, FadeIn, FadeOut, Transform, TransformMatchingTex, matchGlyphs, Rotate, Shift, MoveAlong, ShowPassingFlash, Indicate,
    Camera, Scene, svgEl, mergeInsets,
  };
  const G = root.G || (typeof require !== 'undefined' ? require('./geom.js') : null);
  if (typeof module !== 'undefined' && module.exports) module.exports = E;
  else root.E = E;
})(typeof window !== 'undefined' ? window : globalThis);

