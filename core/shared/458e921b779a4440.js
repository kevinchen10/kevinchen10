/* src/numberline.js */
// Number lines and rulers: points, bars, braces, a draggable ruler and a guess marker. window.NL.
// Loaded after widgets.js. The pure helpers (NL.map, NL.snap, NL.fmt) also load in Node (module.exports).
//
// FINAL API
//   Numbering: coordinate c sits at world point [at + dir * unit * c, y].  NL.map({ at, unit, dir }) -> { x(c), c(wx) }.
//   NL.snap(v, step, [lo, hi]) nearest multiple of step, clamped.  NL.fmt(c) integers plain, up to 3 decimals without
//   trailing zeros, true minus "−", thousands comma (1,164).
//
//   NL.line(scene, opts)
//     opts  { y (0), at (0), unit (1), dir (1 numbers grow right, -1 left), span: [c0, c1] (required),
//             look: 'line' (default) | 'ruler', arrows (true; 'line' only), band (world units, 0.9 * unit; 'ruler'),
//             ticks: { every = 1, label = 1 (step | array of coordinates | 0), minor = 0 },
//             color, numColor ('#888888'), size (16; 13 narrow; x uiScale), z (10), id ('nl') }
//     'line': white 2 px line over the span plus 0.6 unit at each end, arrowheads, 8 px ticks, numbers under the ticks.
//     'ruler': the white line stays fixed; a hollow grey band hangs under it (y down to y - band) carrying ticks (whole
//             units 40% of the band, minor 25%) and numbers. slide, flip, extend and ruler() move the band, never the line.
//     returns line:
//       mobs | x(c) -> world point | c(p) -> coordinate of the foot of p | state() -> { at, unit, dir } | set({ at, dir }) instant
//       show({ runTime }) Anim | hide() Anim | slide(dAt, opts) Anim | flip(pivotC, opts) Anim | extend(span, opts) Anim
//       point(id, where, opts) -> pt   where: { c } (rides the numbering) or { x } (fixed in the world)
//            opts { name (KaTeX, default id, '' none), nameSide ('above'|'below'), color ('#fff'), r (5), coord (false),
//                   coordColor ('#5CD0B3') }   pt: c(), x(), moveTo(c, opts) Anim, show(), hide() Anims, mobs
//       bar(a, b, opts) -> mob   a, b coordinates or pts (followed live); opts { color (required), width (6), lift (0),
//            label (KaTeX | (ca, cb) => KaTeX), labelColor }  bar.grow(opts) Anim, bar.set({ a, b, lift }), bar.moveTo({ a, b, lift }, opts) Anim
//       brace(a, b, opts) -> mob  opts { side ('above'|'below'), color ('#F0AC5F'), label (KaTeX | fn of the two coordinates), gap (px from the line, 32) }
//            brace.show() Anim, brace.set({ a, b })
//       ruler(opts) -> explore widget ('ruler' look): drag the band sideways. opts { snap (unit), bounds: [atMin, atMax], onRelease(state) }
//            on(fn) fires with state() on every move; lock(); arrow keys move by snap (Shift: 5 x). DOM: band hit path data-ruler="<id>".
//       marker(opts) -> guess widget: opts { id ('m'), range (span), snap (1), start (middle of range; grey until the learner acts),
//            readout (true), fmt (NL.fmt), label (aria-label) }. A tap on the line inside range puts the marker there, dragging moves it,
//            arrows step by snap (Shift 5 x), Home/End jump. draft = the snapped coordinate.
//            reveal(truth, { tol = 0, markWrong = false, label }) Anim: a blue dot at truth with its value in blue; a check mark beside
//            the yellow marker when |draft - truth| <= tol; a cross only with markWrong.  judge() -> 'right'|'wrong'|undefined.
//            DOM: hit band data-track="<id>", handle data-marker="<id>" (role slider, aria-valuenow).
//       region(pad = 0.5) -> world box [x0, y0, x1, y1] | on(fn) fires with state() whenever the numbering moves
(function (root) {
  const NL = {};
  const lerp = (a, b, t) => a + (b - a) * t;

  NL.map = ({ at = 0, unit = 1, dir = 1 } = {}) => ({ x: (c) => at + dir * unit * c, c: (wx) => (wx - at) / (dir * unit) });
  NL.snap = (v, step, range) => {
    let r = Math.round(v / step) * step;
    r = Math.round(r * 1e9) / 1e9;
    if (range) r = Math.max(range[0], Math.min(range[1], r));
    return r;
  };
  NL.fmt = (c) => {
    let r = Math.round(c * 1000) / 1000;
    if (Object.is(r, -0) || r === 0) r = 0;
    const t = Math.abs(r).toFixed(3).replace(/\.?0+$/, '');
    const [i, f] = t.split('.');
    return (r < 0 ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : '');
  };
  const tex = (s) => String(s).replace(/,/g, '{,}');

  let classes = null;
  const cls = () => classes || (classes = {
    // a tick or number whose visibility (0..1) is driven by the numbering, on top of its own opacity
    TickMob: class extends E.PathMob { constructor(p, o) { super(p, o); this.vis = 1; } draw(sc) { super.draw(sc); this.el.setAttribute('opacity', this.style.opacity * this.vis); } },
    VLabel: class extends E.Label { constructor(c, o) { super(c, o); this.vis = 1; } draw(sc) { super.draw(sc); this.el.style.opacity = this.style.opacity * this.vis; } },
  });
  // let a mob own extra mobs: they join and leave the scene with it
  function adopt(mob, kids) {
    const m0 = mob.mount.bind(mob), u0 = mob.unmount.bind(mob);
    mob.mount = (sc) => { m0(sc); for (const k of kids()) if (k && !k.scene) sc.add(k); };
    mob.unmount = () => { for (const k of kids()) if (k && k.scene) k.scene.remove(k); u0(); };
  }
  const near = (a, b) => Math.abs(a - b) < 1e-9;

  function line(scene, o = {}) {
    if (!o.span) throw new Error('NL.line: span is required');
    const { PathMob, Dot, Label, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Anim, Line, Poly, Glyph } = E;
    const { TickMob, VLabel } = cls();
    const ui = scene.uiScale || 1, narrow = scene.size.w < 700;
    const look = o.look || 'line', isRuler = look === 'ruler';
    const y = o.y ?? 0, unit = o.unit ?? 1, id = o.id || 'nl', z = o.z ?? 10;
    const band = o.band ?? 0.9 * unit;
    const tk = Object.assign({ every: 1, label: 1, minor: 0 }, o.ticks);
    const color = o.color ?? (isRuler ? '#888888' : '#ffffff'), numColor = o.numColor ?? '#888888';
    const numPx = o.size ?? (narrow ? 13 : 16);
    const dir0 = o.dir ?? 1;
    const v = { at: o.at ?? 0, dirF: dir0, c0: o.span[0], c1: o.span[1], lx0: 0, lx1: 0 };
    const X = (c) => v.at + v.dirF * unit * c;
    v.lx0 = X(v.c0 - 0.6); v.lx1 = X(v.c1 + 0.6);
    const listeners = [], made = [];
    const L = {};
    const state = () => ({ at: v.at, unit, dir: v.dirF });
    const fireMove = () => { const s = state(); for (const f of listeners) f(s); };
    const upx = () => ui / scene.cam.s; // one screen px in world units
    const wx = (c) => [X(c), y];
    const reg = (...ms) => { for (const m of ms) if (m) made.push(m); return ms[0]; };

    // ---- the line, the band, the arrowheads
    const main = reg(new PathMob([[v.lx0, y], [v.lx1, y]], { stroke: '#ffffff', width: 2, z, cap: 'butt' }));
    main.addUpdater((m) => { m.pts = [[v.lx0, y], [v.lx1, y]]; });
    let bandMob = null;
    if (isRuler) {
      bandMob = reg(Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: color, width: 1.5, z: z - 1, join: 'miter' }));
      bandMob.addUpdater((m) => {
        const a = X(v.c0 - 0.3), b = X(v.c1 + 0.3);
        m.pts = [[a, y], [b, y], [b, y - band], [a, y - band]];
      });
    }
    const heads = [];
    if (!isRuler && o.arrows !== false) {
      // the heads sit at the line's two ends and point outward, whichever way the numbers run (dir: -1 puts c0 on the right)
      heads.push(reg(W.chevron(() => [Math.max(v.lx0, v.lx1), y], [1, 0], { stroke: '#ffffff', width: 2, z })), reg(W.chevron(() => [Math.min(v.lx0, v.lx1), y], [-1, 0], { stroke: '#ffffff', width: 2, z })));
    }

    // ---- ticks and numbers
    const recs = new Map();
    const labelled = (c) => {
      if (Array.isArray(tk.label)) return tk.label.some((x) => near(x, c));
      if (!tk.label) return false;
      return near(c / tk.label, Math.round(c / tk.label));
    };
    function ensure(c0, c1) {
      const grid = (step, minor) => {
        if (!(step > 0)) return;
        for (let i = Math.ceil(c0 / step - 1e-9); i * step <= c1 + 1e-9; i++) {
          const c = Math.round(i * step * 1e9) / 1e9;
          if (minor && near(c / tk.every, Math.round(c / tk.every))) continue;
          const key = c.toFixed(6);
          if (recs.has(key)) continue;
          const rec = { c, minor, mob: null, lab: null };
          rec.mob = reg(new TickMob([[0, 0], [0, 0]], { stroke: color, width: isRuler ? 1.5 : 2, z, cap: 'butt' }));
          rec.mob.addUpdater((m, sc) => {
            const x = X(c), k = ui / sc.cam.s;
            if (isRuler) { const len = (minor ? 0.25 : 0.4) * band; m.pts = [[x, y], [x, y - len]]; }
            else { m.pts = [[x, y - 4 * k], [x, y + 4 * k]]; m.vis = x >= Math.min(v.lx0, v.lx1) - 1e-6 && x <= Math.max(v.lx0, v.lx1) + 1e-6 ? 1 : 0; }
          });
          if (!minor && labelled(c)) {
            rec.lab = reg(new VLabel(tex(NL.fmt(c)), { at: () => [X(c), isRuler ? y - 0.68 * band : y], dy: isRuler ? 0 : 18 * ui, size: numPx, color: numColor, z: z + 1 }));
            rec.lab.addUpdater((m) => {
              const f = Math.min(1, Math.pow(Math.abs(v.dirF), 0.7));
              const x = X(c);
              m.vis = isRuler ? f : (f * (x >= Math.min(v.lx0, v.lx1) - 1e-6 && x <= Math.max(v.lx0, v.lx1) + 1e-6 ? 1 : 0));
            });
          }
          recs.set(key, rec);
        }
      };
      grid(tk.every, false);
      if (tk.minor) grid(tk.minor, true);
    }
    ensure(v.c0, v.c1);
    const within = (c) => c >= v.c0 - 1e-9 && c <= v.c1 + 1e-9;

    L.x = (c) => wx(c);
    L.c = (p) => { const c = (p[0] - v.at) / (v.dirF * unit); return c === 0 ? 0 : c; };
    L.state = state;
    L.on = (fn) => { listeners.push(fn); return L; };
    L.set = (s = {}) => {
      if (s.at !== undefined) v.at = s.at;
      if (s.dir !== undefined) v.dirF = s.dir;
      fireMove(); scene.requestRender();
    };
    Object.defineProperty(L, 'mobs', { get: () => made.slice() });
    L.id = id;

    const recList = () => [...recs.values()].sort((a, b) => a.c - b.c);
    L.show = (opts = {}) => {
      const rl = recList().filter((r) => within(r.c));
      const list = [Create(main, { runTime: opts.runTime ?? 1.2 })];
      if (bandMob) list.push(Create(bandMob, { runTime: opts.runTime ?? 1.2 }));
      for (const h of heads) list.push(FadeIn(h, { runTime: 0.6 }));
      list.push(new LaggedStart(rl.map((r) => Create(r.mob, { runTime: 0.5 })), { lagRatio: 0.05 }));
      const nums = rl.filter((r) => r.lab).map((r) => Write(r.lab, { runTime: 0.7 }));
      if (nums.length) list.push(new LaggedStart(nums, { lagRatio: 0.05 }));
      return new AnimGroup(list);
    };
    L.hide = () => new AnimGroup([FadeOut(made.filter((m) => m.scene), { runTime: 0.6 })]);
    L.slide = (dAt, opts = {}) => {
      let a0 = 0;
      return new Anim(Object.assign({ runTime: 1.4 }, opts), { begin: () => { a0 = v.at; }, update: (a) => { v.at = a0 + dAt * a; fireMove(); } });
    };
    L.flip = (pivotC, opts = {}) => {
      let d0 = 1, xp = 0;
      return new Anim(Object.assign({ runTime: 1.6 }, opts), {
        begin: () => { d0 = v.dirF; xp = X(pivotC); },
        update: (a) => { v.dirF = lerp(d0, -d0, a); v.at = xp - v.dirF * unit * pivotC; fireMove(); },
        finish: () => { v.dirF = -d0; v.at = xp - v.dirF * unit * pivotC; fireMove(); },
      });
    };
    L.extend = (span, opts = {}) => {
      const [n0, n1] = span;
      let from = null, to = null, grow = [], shrink = [];
      return new Anim(Object.assign({ runTime: 1.2 }, opts), {
        begin: (sc) => {
          from = { c0: v.c0, c1: v.c1, lx0: v.lx0, lx1: v.lx1 };
          to = { c0: n0, c1: n1, lx0: isRuler ? v.lx0 : X(n0 - 0.6), lx1: isRuler ? v.lx1 : X(n1 + 0.6) };
          ensure(n0, n1);
          grow = recList().filter((r) => r.c >= n0 - 1e-9 && r.c <= n1 + 1e-9 && !r.mob.scene);
          shrink = recList().filter((r) => r.mob.scene && (r.c < n0 - 1e-9 || r.c > n1 + 1e-9));
          for (const r of grow) { r.mob.partial = [0, 0]; sc.add(r.mob); if (r.lab) { r.lab.reveal = 0; sc.add(r.lab); } }
        },
        update: (a) => {
          for (const k of ['c0', 'c1', 'lx0', 'lx1']) v[k] = lerp(from[k], to[k], a);
          grow.forEach((r, i) => { const t = Math.max(0, Math.min(1, a * (grow.length * 0.3 + 1) - i * 0.3)); r.mob.partial = [0, t]; if (r.lab) r.lab.reveal = t; });
          for (const r of shrink) { r.mob.style.opacity = 1 - a; if (r.lab) r.lab.style.opacity = 1 - a; }
        },
        finish: () => {
          for (const k of ['c0', 'c1', 'lx0', 'lx1']) v[k] = to[k];
          for (const r of grow) { r.mob.partial = [0, 1]; if (r.lab) r.lab.reveal = 1; }
          for (const r of shrink) { scene.remove(r.mob); r.mob.style.opacity = 1; if (r.lab) { scene.remove(r.lab); r.lab.style.opacity = 1; } }
        },
      });
    };

    // ---- points
    L.point = (pid, where, popts = {}) => {
      const loc = Object.assign({}, where);
      const xw = () => (loc.c !== undefined ? X(loc.c) : loc.x);
      const cOf = () => { const c = loc.c !== undefined ? loc.c : (Math.abs(v.dirF) > 1e-6 ? (loc.x - v.at) / (v.dirF * unit) : NaN); return c === 0 ? 0 : c; };
      const pt = { id: pid, mobs: [], c: cOf, x: xw };
      const dot = reg(new Dot([xw(), y], { r: popts.r ?? 5, style: { fill: popts.color || '#ffffff', stroke: 'none', width: 0 }, z: z + 3 }));
      dot.addUpdater((m) => { m.p = [xw(), y]; });
      pt.mobs.push(dot);
      const above = popts.nameSide !== 'below';
      const slots = { above: [-18 * ui, -38 * ui], below: [36 * ui, 56 * ui] };
      const fixBelow = (lab, idx) => { if (isRuler) lab.addUpdater((m, sc) => { m.dy = band * sc.cam.s + (14 + 20 * idx) * ui; }); };
      let used = 0;
      const name = popts.name === undefined ? pid : popts.name;
      if (name !== '') {
        const lab = reg(new Label(name, { at: () => [xw(), y], dy: slots[above ? 'above' : 'below'][used], size: 18, z: z + 4 }));
        if (!above) fixBelow(lab, 0);
        pt.mobs.push(lab); used++;
      }
      if (popts.coord) {
        const side = isRuler ? 'above' : (above ? 'below' : 'above');
        const lab = reg(new Label('', { at: () => [xw(), y], dy: slots[side][side === (above ? 'above' : 'below') ? used : 0], size: 15, color: popts.coordColor || '#5cd0b3', z: z + 4 }));
        lab.addUpdater((m) => { const c = cOf(); if (Number.isFinite(c)) m.setContent(tex(NL.fmt(c))); });
        if (side === 'below') fixBelow(lab, side === (above ? 'above' : 'below') ? used : 0);
        pt.mobs.push(lab);
      }
      pt.show = () => new AnimGroup([Create(dot, { runTime: 0.5 }), ...pt.mobs.slice(1).map((m) => Write(m, { runTime: 0.7 }))]);
      pt.hide = () => new AnimGroup(pt.mobs.filter((m) => m.scene).map((m) => FadeOut(m, { runTime: 0.5 })));
      pt.moveTo = (c, opts = {}) => {
        let a0 = 0;
        const key = loc.c !== undefined ? 'c' : 'x';
        const target = key === 'c' ? c : X(c);
        return new Anim(Object.assign({ runTime: 1.2 }, opts), { begin: () => { a0 = loc[key]; }, update: (a) => { loc[key] = lerp(a0, target, a); } });
      };
      return pt;
    };

    // ---- bars and braces
    const endC = (e) => (typeof e === 'number' ? e : e.c());
    const endX = (e) => (typeof e === 'number' ? X(e) : e.x());
    L.bar = (a, b, bo = {}) => {
      if (!bo.color) throw new Error('NL.line.bar: color is required');
      const bs = { a, b, lift: bo.lift ?? 0 };
      const bar = reg(new PathMob([[0, 0], [0, 0]], { stroke: bo.color, width: bo.width ?? 6, z: z + 2, cap: 'butt' }));
      bar.addUpdater((m, sc) => { const yy = y + bs.lift * ui / sc.cam.s; m.pts = [[endX(bs.a), yy], [endX(bs.b), yy]]; });
      let lab = null;
      if (bo.label !== undefined) {
        lab = reg(new Label('', { at: [0, 0], size: 18, color: bo.labelColor || bo.color, z: z + 4 }));
        lab.addUpdater((m, sc) => {
          const xa = endX(bs.a), xb = endX(bs.b);
          m.at = [(xa + xb) / 2, y + bs.lift * ui / sc.cam.s]; m.dy = -16 * ui;
          m.setContent(typeof bo.label === 'function' ? bo.label(endC(bs.a), endC(bs.b)) : bo.label);
        });
        adopt(bar, () => [lab]);
      }
      bar.grow = (opts = {}) => new AnimGroup([Create(bar, { runTime: opts.runTime ?? 0.9 }), ...(lab ? [Write(lab, { runTime: 0.7 })] : [])]);
      bar.set = (s) => { if (s.a !== undefined) bs.a = s.a; if (s.b !== undefined) bs.b = s.b; if (s.lift !== undefined) bs.lift = s.lift; scene.requestRender(); };
      bar.moveTo = (s, opts = {}) => {
        let f = null, t = null;
        return new Anim(Object.assign({ runTime: 1.2 }, opts), {
          begin: () => { f = { a: endC(bs.a), b: endC(bs.b), lift: bs.lift }; t = { a: s.a !== undefined ? endC(s.a) : f.a, b: s.b !== undefined ? endC(s.b) : f.b, lift: s.lift ?? f.lift }; },
          update: (k) => { bs.a = lerp(f.a, t.a, k); bs.b = lerp(f.b, t.b, k); bs.lift = lerp(f.lift, t.lift, k); },
        });
      };
      bar.bs = bs;
      return bar;
    };
    // a curly brace opening toward the line: tips at (0,0) and (w,0), cusp at (w/2, h + r), in px with y up
    const bracePx = (wpx) => {
      const r = 5, h = 8, pts = [], n = 6;
      const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } };
      const half = Math.max(wpx / 2, 2 * r + 2);
      pts.push([0, 0]);
      arc(r, h - r, Math.PI, Math.PI / 2);          // up the left leg, bending to the right
      arc(half - r, h + r, -Math.PI / 2, 0);        // bending up into the cusp
      pts.push([half, h + r]);
      const left = pts.slice(1).map((p) => [2 * half - p[0], p[1]]).reverse();
      return [...pts, ...left.slice(1), [2 * half, 0]];
    };
    L.brace = (a, b, bo = {}) => {
      const bs = { a, b };
      const below = bo.side === 'below';
      const bm = reg(new PathMob([[0, 0], [0, 0]], { stroke: bo.color || '#f0ac5f', width: 2, z: z + 2 }));
      const cuspPx = 8 + 10;
      // clear of the point names, coordinates and tick numbers (all within 30 px of the line); gap (px) moves it
      const gapPx = bo.gap ?? 32;
      bm.addUpdater((m, sc) => {
        const k = ui / sc.cam.s, xa = endX(bs.a), xb = endX(bs.b);
        const x0 = Math.min(xa, xb), wpx = Math.abs(xb - xa) / k;
        const base = below ? y - (isRuler ? band : 0) - gapPx * k : y + gapPx * k;
        const sgn = below ? -1 : 1;
        m.pts = bracePx(wpx).map((p) => [x0 + p[0] * k, base + sgn * p[1] * k]);
      });
      const lab = reg(new Label('', { at: [0, 0], size: 18, color: bo.color || '#f0ac5f', z: z + 4 }));
      lab.addUpdater((m, sc) => {
        const k = ui / sc.cam.s, xa = endX(bs.a), xb = endX(bs.b);
        const base = below ? y - (isRuler ? band : 0) - gapPx * k : y + gapPx * k;
        m.at = [(xa + xb) / 2, base]; m.dy = (below ? 1 : -1) * (cuspPx + 12) * ui;
        if (bo.label !== undefined) m.setContent(typeof bo.label === 'function' ? bo.label(endC(bs.a), endC(bs.b)) : bo.label);
      });
      adopt(bm, () => [lab]);
      bm.show = (opts = {}) => new AnimGroup([Create(bm, { runTime: opts.runTime ?? 0.8 }), Write(lab, { runTime: 0.7 })]);
      bm.set = (s) => { if (s.a !== undefined) bs.a = s.a; if (s.b !== undefined) bs.b = s.b; scene.requestRender(); };
      return bm;
    };

    // ---- region (world box holding everything the line shows), label heights at the current camera scale
    L.region = (pad = 0.5) => {
      const k = ui / scene.cam.s, xs = [v.lx0, v.lx1];
      const x0 = Math.min(...xs, X(v.c0 - 0.3), X(v.c1 + 0.3)) - pad, x1 = Math.max(...xs, X(v.c0 - 0.3), X(v.c1 + 0.3)) + pad;
      const top = y + 52 * k + pad, bot = (isRuler ? y - band - 56 * k : y - 62 * k) - pad;
      return [x0, bot, x1, top];
    };

    // ---- a ruler the learner slides
    L.ruler = (ro = {}) => {
      if (!isRuler) throw new Error("NL.line.ruler: needs look 'ruler'");
      const w = W.base();
      const snap = ro.snap ?? unit, at0 = v.at;
      const label = ro.label || 'Ruler: drag it sideways';
      bandMob.set({ hit: 'all' });
      bandMob.el.setAttribute('data-ruler', id); bandMob.el.setAttribute('tabindex', 0); bandMob.el.setAttribute('role', 'slider');
      bandMob.el.setAttribute('aria-label', label); bandMob.el.style.cursor = 'grab';
      const clampAt = (a) => {
        let r = at0 + snap * Math.round((a - at0) / snap);
        r = Math.round(r * 1e9) / 1e9;
        if (ro.bounds) r = Math.max(ro.bounds[0], Math.min(ro.bounds[1], r));
        return r;
      };
      const aria = () => { bandMob.el.setAttribute('aria-valuenow', NL.fmt(v.at)); };
      const moved = () => { aria(); fireMove(); const s = state(); for (const f of w.listeners) f(s); if (w.onChange) w.onChange(w.draft); scene.requestRender(); };
      let p0 = 0, a0 = 0;
      W.draggable(bandMob.el, {
        start: (e) => { p0 = scene.cam.toWorld(W.local(scene, e))[0]; a0 = v.at; },
        move: (e) => { if (w.locked) return; v.at = clampAt(a0 + scene.cam.toWorld(W.local(scene, e))[0] - p0); moved(); },
        end: () => { if (!w.locked && ro.onRelease) ro.onRelease(state()); },
      });
      bandMob.el.addEventListener('keydown', (e) => {
        if (w.locked) return;
        const k = e.shiftKey ? 5 : 1;
        let d = 0;
        if (e.key === 'ArrowRight') d = k * snap; else if (e.key === 'ArrowLeft') d = -k * snap; else return;
        e.preventDefault(); e.stopPropagation();
        v.at = clampAt(v.at + d); moved();
        if (ro.onRelease) ro.onRelease(state());
      });
      aria();
      w.mobs = [bandMob];
      w.state = state;
      w.lock = () => { w.locked = true; bandMob.set({ hit: false }); bandMob.el.setAttribute('tabindex', -1); bandMob.el.style.cursor = ''; };
      w.setDraft = (s) => { if (s && s.at !== undefined) { v.at = s.at; moved(); } };
      return w;
    };

    // ---- a guess marker riding the line
    L.marker = (mo = {}) => {
      const w = W.base();
      const mid = mo.id || 'm', range = mo.range || [v.c0, v.c1], snap = mo.snap ?? 1, fmt = mo.fmt || NL.fmt;
      const start = mo.start ?? NL.snap((range[0] + range[1]) / 2, snap, range);
      const label = mo.label || 'Your guess: slide along the line';
      const cur = () => (w.draft === undefined ? start : w.draft);
      const track = reg(Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: 'none', width: 0, hit: 'all', z: z + 6, attrs: { 'data-track': mid, 'aria-hidden': 'true' } }));
      track.style.fill = '#000000'; track.style.fillOpacity = 0;
      track.addUpdater((m, sc) => {
        const h = 20 * ui / sc.cam.s, a = X(range[0]) - 0.3 * unit, b = X(range[1]) + 0.3 * unit;
        m.pts = [[a, y + h], [b, y + h], [b, y - h], [a, y - h]];
      });
      const ring = reg(new Dot([0, 0], { r: 14, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: z + 7 }));
      const dot = reg(new Dot([0, 0], { r: 7, style: { fill: '#888888', stroke: 'none' }, z: z + 8 }));
      const hit = reg(new Dot([0, 0], { r: 24, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: z + 9,
        attrs: { 'data-marker': mid, tabindex: 0, role: 'slider', 'aria-label': label, 'aria-valuemin': range[0], 'aria-valuemax': range[1], 'aria-valuenow': start } }));
      for (const m of [ring, dot, hit]) m.addUpdater(() => { m.p = [X(cur()), y]; });
      const read = reg(new Label('', { at: [0, 0], size: 18, color: '#ffff00', z: z + 8 }));
      read.addUpdater((m) => { m.at = [X(cur()), y]; m.dy = -26 * ui; m.style.opacity = w.draft === undefined || mo.readout === false ? 0 : 1; if (w.draft !== undefined) m.setContent(tex(fmt(w.draft))); });
      scene.add(track, ring, dot, hit, read);
      w.mobs = [track, ring, dot, hit, read];
      let judged = null, revealMobs = [];
      w.setDraft = (c) => {
        if (c === undefined) { w.draft = undefined; dot.set({ fill: '#888888' }); w.emit(); return; }
        w.draft = NL.snap(c, snap, range);
        dot.set({ fill: '#ffff00' });
        hit.el.setAttribute('aria-valuenow', w.draft);
        scene.requestRender();
        w.emit();
      };
      const moveTo = (e) => { if (!w.locked) w.setDraft(L.c(scene.cam.toWorld(W.local(scene, e)))); };
      W.draggable(track.el, { move: moveTo });
      W.draggable(hit.el, { move: moveTo });
      hit.el.addEventListener('focus', () => ring.set({ opacity: 1 }));
      hit.el.addEventListener('blur', () => ring.set({ opacity: 0 }));
      hit.el.addEventListener('keydown', (e) => {
        if (w.locked) return;
        const k = (e.shiftKey ? 5 : 1) * snap;
        let c = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowUp') c = w.draft === undefined ? start : w.draft + k;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') c = w.draft === undefined ? start : w.draft - k;
        else if (e.key === 'Home') c = range[0]; else if (e.key === 'End') c = range[1];
        if (c === null) return;
        e.preventDefault(); e.stopPropagation();
        w.setDraft(c);
      });
      w.lock = () => { w.locked = true; track.set({ hit: false }); hit.set({ hit: false }); hit.el.setAttribute('tabindex', -1); ring.set({ opacity: 0 }); };
      w.judge = () => judged || undefined;
      w.reveal = (truth, ro = {}) => {
        const tol = ro.tol ?? 0;
        judged = w.draft === undefined ? null : (Math.abs(w.draft - truth) <= tol + 1e-9 ? 'right' : 'wrong');
        const td = reg(new Dot([X(truth), y], { r: 7, style: { fill: '#58c4dd', stroke: 'none' }, z: z + 7 }));
        td.addUpdater((m) => { m.p = [X(truth), y]; });
        const tl = reg(new Label(ro.label !== undefined ? ro.label : tex(fmt(truth)), { at: [X(truth), y], dy: (isRuler ? -42 : 36) * ui, size: 18, color: '#58c4dd', z: z + 8 }));
        tl.addUpdater((m) => { m.at = [X(truth), y]; });
        revealMobs = [td, tl];
        const anims = [Create(td, { runTime: 0.6 }), Write(tl, { runTime: 0.8 })];
        if (w.draft !== undefined && (judged === 'right' || ro.markWrong)) {
          const m = W.mark([X(w.draft), y], judged === 'right', { dx: 28 * ui, dy: -26 * ui });
          m.addUpdater((mm) => { mm.at = [X(cur()), y]; });
          revealMobs.push(m); made.push(m);
          anims.push(FadeIn(m, { runTime: 0.5 }));
        }
        return new AnimGroup(anims);
      };
      return w;
    };

    L.parts = { main, band: bandMob };
    void Line; void Glyph;
    return L;
  }
  NL.line = line;

  if (typeof module !== 'undefined' && module.exports) module.exports = NL;
  else root.NL = NL;
})(typeof window !== 'undefined' ? window : globalThis);

