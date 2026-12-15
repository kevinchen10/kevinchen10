// AP graph kit (the live plane, curves and pan/zoom): adds to window.AP. Inlined only into lessons whose lesson.config.json says "course": "ap".
// Uses E (engine.js) and AP.plot (ap-plot.js). AP.formTex is pure and also loads in Node (module.exports is AP).
//
// FINAL API
//   World units are plane units, y up (the plane's point (x, y) is the world point [x, y]), as in CH17. Every method that animates
//   returns an engine Anim whose finish() sets the exact final state. Colors: white #FFFFFF and gray #888888 by default; the lesson
//   passes every other color (the kit never picks yellow, blue, green or red).
//
//   AP.formTex(baseTex, params, { colors: { h: gold, k: pink, a: pink, b: gold } }) -> KaTeX for y = a·f(b(x − h)) + k
//     baseTex(inner, bare) writes f of inner (bare: inner is just x, so x² needs no brackets). The simplest form: a = 1 hides a,
//     a = −1 writes −; b = 1 hides b; h = 0 writes x, h = 2 writes x − 2, h = −2 writes x + 2; k = 0 hides k, a negative k
//     writes − |k|. Each number sits in \textcolor of what it controls; halves, thirds and quarters are \tfrac.
//     formTex(sq, { a: -2, h: 1, k: 3 }) -> −2(x − 1)^2 + 3 (colored); formTex(sq, {}) -> x^2.
//
//   AP.plane(scene, { grid true, numbers true, z 1 }) -> { mobs, show({ runTime 0.8 }) Anim, hide() Anim, step() }
//     The axes (white, 2 px), the grid (gray at opacity 0.25; while the step is below 1, the integer lines at 0.45) and the
//     numbers (gray, 13 px, 15 px from 700 px wide, x below the x-axis, y left of the y-axis, 0 never written) cover the visible
//     world rectangle and re-space every frame: the step is AP.plot.niceStep(cam.s), so lines stay 48 to 120 px apart. They are on
//     stage at once; show() fades them in. step() -> the grid step now.
//     A y number in the top or bottom inset band (the mode label, the subtitle, the direction line) is not written.
//     DOM: [data-ap="grid"] (one path, every line "M x y V y2" or "M x y H x2"), [data-ap="grid-int"], [data-ap="axes"],
//     [data-ap="num"] (one SVG text per number, in the stage SVG with the grid: boxes, cards and panels drawn later cover them).
//
//   AP.curve(scene, base, { params { a 1, b 1, h 0, k 0 }, color '#FFFFFF', width 3, z 5, domain [x0, x1] | null, dash })
//     -> C { mobs, set(params) (now), to(params, { runTime 1.2, rateFunc }) Anim (each param tweened from its value when the Anim
//            begins; finish() sets the exact values), at(x), params(), f (x) => y now, show({ runTime 1 }) Anim (draws on),
//            hide() Anim, setColor(c) }
//     Draws y = a·base(b·(x − h)) + k through AP.plot.sample over the visible x range (inside domain), sampled again whenever
//     the camera, the stage or the params change, with x = h always a point of the line (the base's x = 0: a vertex, a start, a
//     corner). Broken at asymptotes and domain edges, never bridged. DOM: [data-ap="curve"].
//
//   AP.pan(scene, { home [x0, y0, x1, y1], minUnit 8, maxUnit 400, insets, pad }) -> { el, reset() Anim, off() }
//     The stage pans and zooms: drag (mouse or one finger) pans; the wheel anywhere on the stage SVG (over a handle or a box too)
//     zooms about the cursor (deltaY 100 = ×1.2); a pinch zooms about the fingers' midpoint. el is a transparent rect under everything on the plane, with tabindex 0, data-pan and
//     aria-label "Plane: drag to move, wheel or pinch to zoom"; while it has the focus (Tab, never a click), ← → ↑ ↓ pan 10% of
//     the view, + (or =) and - zoom ×1.25 about the view's center and 0 resets. Those keys, wheel and touch events are
//     preventDefault'ed: no page scroll, no browser zoom, and the player (which skips prevented keys) never changes the beat.
//     One unit stays between minUnit and maxUnit px. reset() animates back to home's fit (with insets and pad, as the lesson
//     framed it). A beat rebuild (scene.clear()) removes the rect and every listener with it. off() stops listening.
//
//   AP.keepKeys(el) -> el: keys typed in el (a text box) stay there: the player never sees them, except PageUp and PageDown
//     (a clicker's), so ←/→ move the caret, Space types a space, Enter is the box's own and t types a t.
(function (root) {
  const AP = root.AP || (root.AP = {});
  const GOLD = '#F0AC5F', PINK = '#EE8FC6', WHITE = '#FFFFFF', GRAY = '#888888';
  const MINUS = '−';
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // ------------------------------------------------------------ formTex (pure)
  function magTex(v) {
    v = Math.abs(v);
    if (near(v, Math.round(v))) return String(Math.round(v));
    for (const d of [2, 3, 4]) { const n = v * d; if (near(n, Math.round(n))) return `\\tfrac{${Math.round(n)}}{${d}}`; }
    return String(Math.round(v * 100) / 100);
  }
  const coefTex = (v) => (near(v, -1) ? MINUS : (v < 0 ? MINUS : '') + magTex(v));
  function formTex(baseTex, params = {}, o = {}) {
    const col = Object.assign({ h: GOLD, k: PINK, a: PINK, b: GOLD }, o.colors || {});
    const { a = 1, b = 1, h = 0, k = 0 } = params;
    const c = (key, s) => `\\textcolor{${col[key]}}{${s}}`;
    let inner = 'x', bare = true;
    if (!near(h, 0)) { inner = `x ${h > 0 ? MINUS : '+'} ${c('h', magTex(h))}`; bare = false; }
    if (!near(b, 1)) { inner = bare ? `${c('b', coefTex(b))}x` : `${c('b', coefTex(b))}(${inner})`; bare = false; }
    let s = baseTex(inner, bare);
    if (!near(a, 1)) s = c('a', coefTex(a)) + s;
    if (!near(k, 0)) s += ` ${k > 0 ? '+' : MINUS} ${c('k', magTex(k))}`;
    return s;
  }
  AP.formTex = formTex;

  // ------------------------------------------------------------ keys a text box keeps
  AP.keepKeys = (el) => {
    el.addEventListener('keydown', (e) => { if (e.key !== 'PageUp' && e.key !== 'PageDown') e.stopPropagation(); });
    return el;
  };

  // ------------------------------------------------------------ browser parts (called only in the browser)
  const f2 = (v) => (Math.round(v * 100) / 100).toString();
  const own = (scene, a) => { a.scene = scene; return a; };
  // the world rectangle on screen now: [x0, y0, x1, y1]
  const view = (scene) => {
    const c = scene.cam, a = c.toWorld([0, 0]), b = c.toWorld([scene.size.w, scene.size.h]);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };
  const fadeOnStage = (scene, ms, runTime = 0.5) => {
    let inner = null;
    return own(scene, new E.Anim({ runTime, rateFunc: E.rate.linear }, {
      begin: (sc) => { const on = ms.filter((m) => m && m.scene); inner = on.length ? E.FadeOut(on, { runTime }) : null; if (inner) { inner.scene = sc || scene; inner.begin(sc || scene); } },
      update: (t) => { if (inner) inner.update(t); },
      finish: () => { if (inner) inner.finish(); },
    }));
  };
  // values k·step inside [lo, hi], cleaned of floating noise
  const ticks = (lo, hi, step) => {
    const out = [], dp = Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
    for (let i = Math.ceil(lo / step - 1e-9); i * step <= hi + 1e-9; i++) out.push(+(i * step).toFixed(dp));
    return out;
  };
  const numText = (v) => String(v).replace('-', MINUS);

  let classes = null;
  const cls = () => classes || (classes = {
    // a path whose d is rebuilt from the camera every frame
    Live: class extends E.Mob {
      constructor(o, make, tag) { super(o); this.make = make; this.tag = tag; }
      createEl() { return E.svgEl('path', { 'data-ap': this.tag, 'stroke-linecap': 'butt', fill: 'none' }); }
      draw(scene) { this.el.setAttribute('d', this.make(scene) || 'M0 0'); this.applyStyle(this.el); this.el.setAttribute('fill', 'none'); }
    },
    // the plane's numbers: one SVG text each, in the stage SVG with the grid, so option boxes, cards and the answer's panel
    // (all drawn later) cover them, as they cover the grid and the curves
    Nums: class extends E.Mob {
      constructor(o) { super(o); this.pool = []; }
      createEl() { return E.svgEl('g', { 'data-ap': 'nums', 'pointer-events': 'none' }); }
      draw(scene) {
        const c = scene.cam, [x0, y0, x1, y1] = view(scene), step = AP.plot.niceStep(c.s);
        const ins = scene.baseInsets || {}, ui = scene.uiScale || 1;
        const size = (scene.size.w >= 700 ? 15 : 13) * ui;
        const top = ins.top || 0, bottom = scene.size.h - (ins.bottom || 0);
        const O = c.toScreen([0, 0]);
        // the x numbers ride under the x-axis, the y numbers left of the y-axis, both kept on the stage; a y number in the
        // top or bottom band (the mode label, the subtitle or the direction line) is not written
        const xRow = clamp(O[1] + 4 * ui, top + 2, bottom - size * 1.3);
        const yCol = clamp(O[0] - 6 * ui, (ins.left || 0) + size * 2.5, scene.size.w - (ins.right || 0) - 4);
        const want = [];
        for (const v of ticks(x0, x1, step)) if (v !== 0) want.push({ t: numText(v), x: c.toScreen([v, 0])[0], y: xRow + size / 2, anchor: 'middle' });
        for (const v of ticks(y0, y1, step)) {
          const y = c.toScreen([0, v])[1];
          if (v !== 0 && y - size / 2 >= top && y + size / 2 <= bottom) want.push({ t: numText(v), x: yCol, y, anchor: 'end' });
        }
        while (this.pool.length < want.length) {
          const t = E.svgEl('text', { 'data-ap': 'num', 'dominant-baseline': 'central' });
          t.style.fontFamily = 'var(--serif)';
          this.el.appendChild(t); this.pool.push(t);
        }
        this.pool.forEach((t, i) => {
          const w = want[i];
          if (!w) { t.style.display = 'none'; return; }
          t.style.display = '';
          if (t.textContent !== w.t) t.textContent = w.t;
          t.style.color = this.style.stroke;
          t.setAttribute('fill', this.style.stroke);
          t.setAttribute('font-size', f2(size));
          t.setAttribute('text-anchor', w.anchor);
          t.setAttribute('x', f2(w.x)); t.setAttribute('y', f2(w.y));
        });
        this.el.setAttribute('opacity', this.style.opacity);
      }
    },
    // a curve: several pieces in one path; a draw-on reveals them left to right
    Curve: class extends E.Mob {
      constructor(o, pieces) { super(o); this.pieces = pieces; }
      createEl() { return E.svgEl('path', { 'data-ap': 'curve', 'stroke-linejoin': 'round', 'stroke-linecap': 'round', fill: 'none' }); }
      draw(scene) {
        const pcs = this.pieces(scene).map((pc) => pc.map((p) => scene.cam.toScreen(p)));
        const [t0, t1] = this.partial, full = t0 <= 0 && t1 >= 1;
        let d = '';
        if (full) {
          for (const pc of pcs) pc.forEach((p, i) => { d += (i ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1]); });
        } else if (t1 > t0) {
          const lens = pcs.map((pc) => G.pathLength(pc)), L = lens.reduce((s, v) => s + v, 0);
          let at = 0;
          pcs.forEach((pc, k) => {
            const a = Math.max(t0 * L, at), b = Math.min(t1 * L, at + lens[k]);
            if (b > a) G.slicePath(pc, a - at, b - at).forEach((p, i) => { d += (i ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1]); });
            at += lens[k];
          });
        }
        this.el.setAttribute('d', d || 'M0 0');
        this.applyStyle(this.el);
        this.el.setAttribute('fill', 'none');
        if (!d) this.el.setAttribute('opacity', 0);
      }
    },
    // the pan rect: the whole stage, under everything on the plane
    PanRect: class extends E.Mob {
      createEl() { return E.svgEl('rect', { 'data-pan': '', tabindex: 0, focusable: 'true', role: 'application', 'aria-label': 'Plane: drag to move, wheel or pinch to zoom' }); }
      draw(scene) {
        const el = this.el;
        el.setAttribute('x', 1); el.setAttribute('y', 1);
        el.setAttribute('width', Math.max(0, scene.size.w - 2)); el.setAttribute('height', Math.max(0, scene.size.h - 2));
        this.applyStyle(el);
      }
    },
  });

  // ------------------------------------------------------------ AP.plane
  AP.plane = (scene, o = {}) => {
    const st = Object.assign({ grid: true, numbers: true, z: 1 }, o);
    const C = cls();
    const lines = (scene2, pick) => {
      const c = scene2.cam, [x0, y0, x1, y1] = view(scene2), step = AP.plot.niceStep(c.s);
      const sx0 = 0, sx1 = scene2.size.w, sy0 = 0, sy1 = scene2.size.h;
      let d = '';
      for (const v of ticks(x0, x1, step)) if (pick(v, step)) { const x = c.toScreen([v, 0])[0]; d += `M${f2(x)} ${f2(sy0)}V${f2(sy1)}`; }
      for (const v of ticks(y0, y1, step)) if (pick(v, step)) { const y = c.toScreen([0, v])[1]; d += `M${f2(sx0)} ${f2(y)}H${f2(sx1)}`; }
      return d;
    };
    const mobs = [];
    if (st.grid) {
      mobs.push(new C.Live({ stroke: GRAY, width: 1, strokeOpacity: 0.25, z: st.z }, (s) => lines(s, () => true), 'grid'));
      mobs.push(new C.Live({ stroke: GRAY, width: 1, strokeOpacity: 0.45, z: st.z }, (s) => lines(s, (v, step) => step < 1 && near(v, Math.round(v))), 'grid-int'));
    }
    mobs.push(new C.Live({ stroke: WHITE, width: 2, z: st.z + 1 }, (s) => {
      const c = s.cam, [x0, y0, x1, y1] = view(s), O = c.toScreen([0, 0]);
      let d = '';
      if (y0 <= 0 && 0 <= y1) d += `M0 ${f2(O[1])}H${f2(s.size.w)}`;
      if (x0 <= 0 && 0 <= x1) d += `M${f2(O[0])} 0V${f2(s.size.h)}`;
      return d;
    }, 'axes'));
    if (st.numbers) mobs.push(new C.Nums({ stroke: GRAY, z: st.z }));
    scene.add(...mobs);
    const P = { mobs };
    P.show = (so = {}) => own(scene, E.FadeIn(mobs, { runTime: so.runTime ?? 0.8 }));
    P.hide = () => fadeOnStage(scene, mobs);
    P.step = () => AP.plot.niceStep(scene.cam.s);
    return P;
  };

  // ------------------------------------------------------------ AP.curve
  AP.curve = (scene, base, o = {}) => {
    const st = Object.assign({ color: WHITE, width: 3, z: 5, domain: null, dash: null }, o);
    const cur = Object.assign({ a: 1, b: 1, h: 0, k: 0 }, o.params || {});
    const f = (x) => cur.a * base(cur.b * (x - cur.h)) + cur.k;
    let key = '', cache = [];
    const pieces = (s) => {
      const c = s.cam, k2 = [c.cx, c.cy, c.s, s.size.w, s.size.h, cur.a, cur.b, cur.h, cur.k].join(',');
      if (k2 !== key) {
        key = k2;
        let [x0, y0, x1, y1] = view(s);
        const mx = 0.05 * (x1 - x0);
        x0 -= mx; x1 += mx;
        if (st.domain) { x0 = Math.max(x0, st.domain[0]); x1 = Math.min(x1, st.domain[1]); }
        // x = h is where the base's own x = 0 lands (the vertex of x², the start of √x, the corner of |x|): always a point
        cache = x1 > x0 ? AP.plot.sample(f, x0, x1, { yLo: y0, yHi: y1, pxPerUnit: c.s, maxPts: 1500, at: [cur.h] }) : [];
      }
      return cache;
    };
    const mob = new (cls().Curve)({ stroke: st.color, width: st.width, z: st.z, dash: st.dash }, pieces);
    scene.add(mob);
    const C = { mobs: [mob], f };
    C.params = () => Object.assign({}, cur);
    C.at = (x) => f(x);
    C.set = (p) => { Object.assign(cur, p); scene.requestRender(); return C; };
    C.to = (p, to = {}) => {
      let from = null;
      return own(scene, new E.Anim(Object.assign({ runTime: 1.2 }, to), {
        begin: () => { from = Object.assign({}, cur); },
        update: (t) => { for (const k in p) cur[k] = lerp(from[k], p[k], t); },
        finish: () => { Object.assign(cur, p); },
      }));
    };
    C.show = (so = {}) => own(scene, E.Create(mob, { runTime: so.runTime ?? 1 }));
    C.hide = () => fadeOnStage(scene, [mob]);
    C.setColor = (col) => { mob.set({ stroke: col }); return C; };
    return C;
  };

  // ------------------------------------------------------------ AP.pan
  AP.pan = (scene, o = {}) => {
    const st = Object.assign({ home: null, minUnit: 8, maxUnit: 400, insets: null, pad: undefined }, o);
    const cam = scene.cam;
    const homeCam = { cx: cam.cx, cy: cam.cy, s: cam.s };
    const mob = new (cls().PanRect)({ z: -1000, hit: 'all', style: { stroke: 'none', fill: '#000000', fillOpacity: 0, width: 0 } });
    scene.add(mob);
    const el = mob.el;
    let on = true;
    const local = (e) => { const r = scene.svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    const sOk = (s) => clamp(s, st.minUnit, st.maxUnit);
    // put world point w at screen point q, with scale s
    const pin = (w, q, s) => { cam.s = s; cam.cx = w[0] - (q[0] - cam.ox) / s; cam.cy = w[1] + (q[1] - cam.oy) / s; scene.requestRender(); };
    const zoomAbout = (q, f) => pin(cam.toWorld(q), q, sOk(cam.s * f));
    const panBy = (dx, dy) => { cam.cx -= dx / cam.s; cam.cy += dy / cam.s; scene.requestRender(); };

    const pts = new Map();
    const two = () => [...pts.values()].slice(0, 2);
    const listen = (type, fn, opts) => el.addEventListener(type, (e) => { if (on) fn(e); }, opts);
    listen('pointerdown', (e) => {
      if (e.button !== undefined && e.button > 0) return;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      pts.set(e.pointerId, local(e));
    });
    listen('pointermove', (e) => {
      if (!pts.has(e.pointerId)) return;
      const q = local(e);
      if (pts.size === 1) { const p = pts.get(e.pointerId); pts.set(e.pointerId, q); panBy(q[0] - p[0], q[1] - p[1]); return; }
      const [a0, b0] = two();
      const m0 = [(a0[0] + b0[0]) / 2, (a0[1] + b0[1]) / 2], d0 = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]);
      pts.set(e.pointerId, q);
      const [a1, b1] = two();
      const m1 = [(a1[0] + b1[0]) / 2, (a1[1] + b1[1]) / 2], d1 = Math.hypot(b1[0] - a1[0], b1[1] - a1[1]);
      if (d0 > 1e-6 && d1 > 1e-6) pin(cam.toWorld(m0), m1, sOk(cam.s * d1 / d0));
    });
    const up = (e) => { pts.delete(e.pointerId); };
    listen('pointerup', up); listen('pointercancel', up); listen('lostpointercapture', up);
    // a click never takes the focus (Space and → keep moving the lesson on); Tab does
    listen('mousedown', (e) => e.preventDefault());
    // the wheel is caught on the whole stage, so a wheel (or a touchpad pinch, which is ctrl+wheel) over a drag handle, a curve
    // or a box on the plane zooms the plane, never the browser's page; the listener drops itself once a rebuild took the rect
    const wheel = (e) => {
      if (!el.isConnected) { scene.svg.removeEventListener('wheel', wheel); return; }
      if (!on) return;
      e.preventDefault();
      const k = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      zoomAbout(local(e), Math.pow(1.2, -e.deltaY * k / 100));
    };
    scene.svg.addEventListener('wheel', wheel, { passive: false });
    listen('touchstart', (e) => e.preventDefault(), { passive: false });
    listen('touchmove', (e) => e.preventDefault(), { passive: false });
    const P = { el };
    P.reset = () => {
      if (st.home) return own(scene, scene.frame(st.home, { insets: st.insets || undefined, pad: st.pad, runTime: 0.8 }));
      return own(scene, E.tween(cam, homeCam, { runTime: 0.8 }));
    };
    listen('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const w = scene.size.w / cam.s, h = scene.size.h / cam.s;
      const k = e.key;
      const moves = { ArrowRight: [0.1 * w, 0], ArrowLeft: [-0.1 * w, 0], ArrowUp: [0, 0.1 * h], ArrowDown: [0, -0.1 * h] };
      if (moves[k]) { cam.cx += moves[k][0]; cam.cy += moves[k][1]; scene.requestRender(); }
      else if (k === '+' || k === '=') zoomAbout([cam.ox, cam.oy], 1.25);
      else if (k === '-' || k === '_') zoomAbout([cam.ox, cam.oy], 1 / 1.25);
      else if (k === '0') scene.play(P.reset());
      else if (k !== ' ' && k !== 'Enter') return;
      e.preventDefault(); // the player skips a prevented key: the beat stays
    });
    listen('focus', () => { if (el.matches(':focus-visible')) mob.set({ stroke: GRAY, width: 2 }); });
    el.addEventListener('blur', () => mob.set({ stroke: 'none', width: 0 }));
    P.off = () => { on = false; pts.clear(); scene.svg.removeEventListener('wheel', wheel); mob.set({ hit: false }); el.setAttribute('tabindex', -1); };
    return P;
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = AP;
})(typeof window !== 'undefined' ? window : globalThis);
