/* src/ch17.js */
// Chapter 17 figures: window.CH17. Loaded after ch10.js; it uses E, W, CH5.seg, CH8.mirror, CH10.num and CH10.frac only.
// The pure helpers (pairTex, dist2, dist, slope, mid, quadrant) also load in Node (module.exports).
//
// FINAL API
//   World units are plane units, y up: the plane's point (x, y) is the world point [x, y], so CH10.handle, CH8.pointGuess and
//   h.tapWorld work in coordinates directly. A point argument is [x, y] or a function returning one; mobs built from function
//   points re-read them every frame.
//   Every method that animates returns an engine Anim whose finish() sets the exact final state, even on an Anim that was never
//   played (instant replay, rebuilds). A hide() made before its mobs are on stage still removes them when it runs.
//   Default colors are white #FFFFFF and gray #888888; the lesson passes every quantity color. CH17 never picks yellow, blue,
//   green or red. Every object has mobs (an array) and region(pad) -> [x0, y0, x1, y1] in world units. Sizes in px are
//   CSS px x scene.uiScale; KaTeX labels go through E.Label. No CH17 object takes pointer events or emits events.
//
//   Pure helpers (Node and browser)
//   CH17.pairTex(p, { dp 2 }) -> '(3,\ 4)'   numbers through CH10.num(v, { dp, tex: true }) (true minus, no trailing zeros),
//                                            strings (KaTeX) as given: pairTex(['x_1', 'y_1']) -> '(x_1,\ y_1)'
//   CH17.dist2(p, q) -> (q0 − p0)² + (q1 − p1)²      CH17.dist(p, q) -> its square root
//   CH17.slope(p, q, { ltr false }) -> { rise, run, m, tex, raw }   rise = q1 − p1, run = q0 − p0 (ltr: the points left to right
//                                            first, so run >= 0); m = rise / run or null when run is 0; tex: CH10.frac(rise, run).tex
//                                            for integers, else CH10.num(m, { dp: 2, tex: true }), or '\text{undefined}' when run is 0;
//                                            raw: '\tfrac{rise}{run}' unreduced, true minus signs. Throws when p and q coincide.
//   CH17.mid(p, q) -> [(p0 + q0) / 2, (p1 + q1) / 2]
//   CH17.quadrant(p) -> 1 | 2 | 3 | 4 | 'x-axis' | 'y-axis' | 'origin'   (a coordinate within 1e-9 of 0 counts as 0)
//
//   CH17.plane(scene, { x: [x0, x1], y: [y0, y1] (required: the drawn span of each axis), ticks { every 1, label 1 } (label: a step,
//              an array of values, or 0 for none), numbers true, numColor '#888888', size 15 (13 on stages narrower than 700 px),
//              grid false | true | { every 1, color '#888888', opacity 0.25, width 1 }, axisNames true (x above the right end, y beside
//              the top end, white), origin 'O' (KaTeX name below-left of the crossing, or false), quadrants false (true: gray I, II,
//              III, IV at the centers of the four visible regions), color '#FFFFFF', width 2, arrows true, z 2 })
//     The axes cross at O = (0, 0) (clamped into the spans). 0 is never written. x numbers sit below the x-axis, y numbers left of
//     the y-axis. Ticks and step numbers stop short of an end that carries an arrowhead; an end at O gets no half-axis and no arrow.
//     Numbers that would touch each other or the origin's name are thinned for that frame: every k-th step number (the smallest k
//     that fits), or for a list of values each one that touches one nearer O (a small plane on a phone thins instead of crowding).
//     -> { show({ parts, runTime 1.2, lag 0.15 }) Anim   parts default ['grid', 'x', 'y', 'ticks', 'numbers', 'names', 'origin']
//              (+ 'quadrants' when on; 'grid' only when the grid is on). Grid fades in, the x-axis draws from O outward both ways,
//              then the y-axis, then ticks and numbers stagger (lag = their lagRatio), then names. 'ticks' and 'numbers' draw for
//              the axes in `parts` or already on stage when the Anim begins. Given parts, only those draw.
//          hide({ parts }) Anim (fades whatever of those parts is on stage when it begins; all parts by default; not the points)
//          swingY({ runTime 1.4 }) Anim: the y-axis with its arrows, ticks and numbers appears on the x-axis and turns 90°
//              counterclockwise about O; numbers stay upright and swing from below the axis to its left; finish() leaves exactly the
//              y-axis that show({ parts: ['y', 'ticks', 'numbers'] }) draws.
//          part(name) -> the mobs of one part: 'grid', 'x', 'y' (each half-axis with its arrowheads), 'ticks', 'numbers', 'names',
//              'origin', 'quadrants', or 'arrows' (the arrowheads alone; a name for part() only, not for show/hide)
//          box(pad = 0) -> the axes' span; region(pad = 0.6) -> the span plus every name and number (estimated at the scale that
//              fits the span to the stage)
//          point(id, c, { name = id (KaTeX; capitals upright, P₁ -> P_{1}; '' for none), nameDeg 'auto' (the quadrant's diagonal away
//              from O) | deg | () => deg, dot true, r 5, color '#FFFFFF' (dot and label), coords false (true: the label is the name
//              followed by CH17.pairTex(c()), live; a KaTeX string: the name followed by that text; a function (p) => KaTeX: the name
//              followed by what it returns), xColor, yColor (with coords: true, the two numbers in these colors), dp 2, size 19, z 10 })
//            -> pt { id, c(), moveTo(c, { runTime 1 }) Anim (a function target is followed afterwards), set(c) (instant),
//                    show({ runTime 0.5 }) Anim (the dot pops, then the label writes), hide() Anim, setLabel(tex | true | false)
//                    (instant; the coords option), label (the E.Label, or null when it has no text), mobs, region(pad = 0.3)
//                    (with the label, measured before show() too, so ctx.frame(region) can come first) }
//          drops(pt | c, { to 'both' | 'x' | 'y', colorX '#888888', colorY '#888888', dash [6, 5], width 1.5, feet true (dots r 3.5),
//                footNames {} ({ x: KaTeX, y: KaTeX }), mark true (right-angle marks at the feet, in the drop's color),
//                values false (true: the foot's coordinate in the drop's color, on a black chip right over the axis number) })
//            -> { show({ runTime 0.8, lag 0.2 }) Anim (each dashed line grows from the point to its axis, then the feet, marks and
//                 words), hide() Anim, feet() -> { x: [px, 0], y: [0, py] }, values { x, y } (the value-chip labels or null),
//                 names { x, y } (the foot-name labels or null), mobs, region(pad = 0.3) }
//               Live: follows a moving point; a drop of length 0 hides its line, foot dot and mark (its words stay).
//               Foot names sit on the side of the axis away from the point, beyond the value chip, or beyond the gray axis number
//               at the foot when there is no chip and that number shows.
//          line(p, q, { color '#FFFFFF', width 2, dash, name '', nameColor, arrows true, z 4 }) -> the CH8.mirror object for the line
//               through p and q (points or function points), clipped to box(0.3). While p and q coincide it keeps the last line.
//          mobs }
//
//   CH17.legs(scene, p, q, { corner 'h' ('h': across first, corner [q0, p1]; 'v': up first, corner [p0, q1]), colorRun '#FFFFFF',
//              colorRise '#FFFFFF', width 3, labels { run: false, rise: false } (each false, 'value' (signed, CH10.num), 'abs',
//              a KaTeX string, or (values) => KaTeX), labelColor (default each leg's color), size 18, arrows false (an arrowhead at
//              the end of each leg in its direction of travel), mark true (a right-angle mark at the corner), z 6 })
//     The run's label sits on the side away from the rise, the rise's on the side away from the run (outside triangle p, corner, q).
//     -> { run, rise (CH5.seg objects), corner() -> point, values() -> { run: q0 − p0, rise: q1 − p1 },
//          show({ runTime 0.9, lag 0.3 }) Anim (the leg leaving p draws, then the other (lag = lagRatio), then the mark and labels),
//          hide() Anim, set({ colorRun, colorRise, labels }) (instant), flash(which 'both' | 'run' | 'rise') Anim, mobs,
//          region(pad = 0.5) }
//     Live: p and q may be function points; a leg of length 0, with its label, arrow and the corner mark, is hidden for that frame
//     (show() puts every leg's label on stage that has a label option, so a label empty at first appears once its leg is nonzero).
(function (root) {
  const CH17 = {};
  const C10 = root.CH10 || (typeof require !== 'undefined' ? require('./ch10.js') : null);
  const RAD = Math.PI / 180;
  const WHITE = '#FFFFFF', GRAY = '#888888';
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const P = (x) => (typeof x === 'function' ? x() : x);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const dst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const unitv = (a, b) => { const d = dst(a, b); return d < 1e-15 ? [1, 0] : [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };

  // ------------------------------------------------------------ pure helpers
  const numTex = (v, dp) => (typeof v === 'number' ? C10.num(v, { dp, tex: true }) : String(v));
  CH17.pairTex = (p, o = {}) => {
    const dp = o.dp ?? 2, q = P(p);
    return '(' + numTex(q[0], dp) + ',\\ ' + numTex(q[1], dp) + ')';
  };
  CH17.dist2 = (p, q) => { p = P(p); q = P(q); const dx = q[0] - p[0], dy = q[1] - p[1]; return dx * dx + dy * dy; };
  CH17.dist = (p, q) => Math.sqrt(CH17.dist2(p, q));
  CH17.slope = (p, q, o = {}) => {
    p = P(p); q = P(q);
    if (o.ltr && q[0] < p[0]) [p, q] = [q, p];
    const rise = clean(q[1] - p[1]), run = clean(q[0] - p[0]);
    if (rise === 0 && run === 0) throw new Error(`CH17.slope: the two points coincide (${p.join(', ')})`);
    const m = run === 0 ? null : clean(rise / run);
    let tex;
    if (run === 0) tex = '\\text{undefined}';
    else if (Number.isInteger(rise) && Number.isInteger(run)) tex = C10.frac(rise, run).tex;
    else tex = C10.num(m, { dp: 2, tex: true });
    const raw = `\\tfrac{${C10.num(rise, { dp: 2, tex: true })}}{${C10.num(run, { dp: 2, tex: true })}}`;
    return { rise, run, m, tex, raw };
  };
  CH17.mid = (p, q) => { p = P(p); q = P(q); return [clean((p[0] + q[0]) / 2), clean((p[1] + q[1]) / 2)]; };
  CH17.quadrant = (p) => {
    p = P(p);
    const zx = Math.abs(p[0]) <= 1e-9, zy = Math.abs(p[1]) <= 1e-9;
    if (zx && zy) return 'origin';
    if (zy) return 'x-axis';
    if (zx) return 'y-axis';
    if (p[0] > 0) return p[1] > 0 ? 1 : 4;
    return p[1] > 0 ? 2 : 3;
  };

  // ------------------------------------------------------------ browser parts (called only in the browser)
  const ui = (scene) => scene.uiScale || 1;
  const own = (scene, a) => { a.scene = scene; return a; };
  const pxW = (scene, v) => v * ui(scene) / scene.cam.s;             // CSS px (x uiScale) in world units
  // an Anim made when it begins (it looks at the stage as it is then); its runTime is fixed when it is made
  function lazy(scene, runTime, make) {
    let inner = null;
    return own(scene, new E.Anim({ runTime, rateFunc: E.rate.linear }, {
      begin: (sc) => { inner = make() || null; if (inner) { inner.scene = inner.scene || sc || scene; inner.begin(sc || scene); } },
      update: (t) => { if (inner) inner.update(t); },
      finish: () => { if (inner) inner.finish(); },
    }));
  }
  const fadeOnStage = (scene, ms, runTime = 0.5) => lazy(scene, runTime, () => {
    const on = [...new Set(ms().filter((m) => m && m.scene))];
    return on.length ? E.AnimGroup(on.map((m) => E.FadeOut(m, { runTime }))) : null;
  });
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) {
      if (sizeCache.size > 600) sizeCache.clear();
      const m = W.measure(content, { tex: true, size });
      if (!document.fonts || document.fonts.status === 'loaded') sizeCache.set(key, m);
      return m;
    }
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const boxOf = (pts, pad) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  const union = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  const dashOf = (d) => (d == null || d === false ? null : Array.isArray(d) ? d.join(' ') : String(d));
  // a name as KaTeX: letters and digits upright, P₁ -> P_{1}, primes as TeX; anything with a backslash, _ or ^ passes through
  const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9' };
  function nameTex(name) {
    const s = String(name);
    if (/[\\_^{]/.test(s)) return s;
    let out = '', sub = '', word = '';
    const flushWord = () => { if (word) { out += `\\mathrm{${word}}`; word = ''; } };
    const flushSub = () => { if (sub) { out += `_{${sub}}`; sub = ''; } };
    for (const ch of s) {
      if (SUB[ch]) { flushWord(); sub += SUB[ch]; continue; }
      flushSub();
      if (/[A-Za-z0-9]/.test(ch)) { word += ch; continue; }
      flushWord();
      if (ch === '′' || ch === "'") out += "'";
      else if (ch === '″') out += "''";
      else out += ch;
    }
    flushWord(); flushSub();
    return out;
  }
  const colored = (t, c) => (c ? `\\textcolor{${c}}{${t}}` : t);

  let classes = null;
  const cls = () => classes || (classes = {
    // several separate strokes in one path; a draw-on reveals them in order
    Segs: class extends E.PathMob {
      constructor(o) { super([[0, 0], [0, 0]], o); this.segs = []; }
      center() { let x = 0, y = 0, n = 0; for (const s of this.segs) for (const p of s) { const q = this.toScreen(p); x += q[0]; y += q[1]; n++; } return n ? [x / n, y / n] : [0, 0]; }
      draw() {
        const el = this.el, n = this.segs.length, [t0, t1] = this.partial, r2 = (v) => Math.round(v * 100) / 100;
        let d = '';
        for (let i = 0; i < n; i++) {
          const a = i / n, b = (i + 1) / n, lo = Math.max(a, t0), hi = Math.min(b, t1);
          if (hi <= lo) continue;
          const p = this.toScreen(this.segs[i][0]), q = this.toScreen(this.segs[i][1]);
          const u = (lo - a) / (b - a), v = (hi - a) / (b - a);
          d += `M${r2(p[0] + (q[0] - p[0]) * u)} ${r2(p[1] + (q[1] - p[1]) * u)}L${r2(p[0] + (q[0] - p[0]) * v)} ${r2(p[1] + (q[1] - p[1]) * v)}`;
        }
        el.setAttribute('d', d || 'M0 0');
        this.applyStyle(el);
        if (!d) el.setAttribute('opacity', 0);
      }
    },
    // a label that can be hidden for a frame (vis 0) without touching the opacity that fades use; optionally on a black chip
    VLabel: class extends E.Label {
      constructor(c, o) { super(c, o); this.vis = 1; this.chip = !!(o && o.chip); }
      createEl() { const el = super.createEl(); if (this.chip) { el.style.background = '#000000'; el.style.padding = '0 2px'; } return el; }
      draw(sc) { super.draw(sc); this.el.style.opacity = this.style.opacity * this.vis; }
    },
  });
  // A right-angle mark at corner c between the directions toward a and b (function points): a square corner of side
  // min(px, 0.45 x each leg). Hidden (strokeOpacity 0) while either leg has length 0.
  function rightMark(scene, c, a, b, o = {}) {
    const m = new E.PathMob([[0, 0], [0, 0], [0, 0]], { stroke: o.color || WHITE, width: o.width ?? 1.5, z: o.z ?? 8, cap: 'butt', join: 'miter' });
    m.addUpdater(() => {
      const C = P(c), A = P(a), B = P(b), da = dst(C, A), db = dst(C, B);
      if (da < 1e-9 || db < 1e-9 || (o.hidden && o.hidden())) { m.style.strokeOpacity = 0; m.pts = [C, C, C]; return; }
      const k = Math.min(pxW(scene, o.px ?? 10), 0.45 * da, 0.45 * db), ua = unitv(C, A), ub = unitv(C, B);
      m.pts = [[C[0] + k * ua[0], C[1] + k * ua[1]], [C[0] + k * (ua[0] + ub[0]), C[1] + k * (ua[1] + ub[1])], [C[0] + k * ub[0], C[1] + k * ub[1]]];
      m.style.strokeOpacity = 1;
    });
    return m;
  }

  // ------------------------------------------------------------ CH17.plane
  function plane(scene, o = {}) {
    if (!o || !Array.isArray(o.x) || !Array.isArray(o.y)) throw new Error('CH17.plane: the spans x: [x0, x1] and y: [y0, y1] are required');
    const st = Object.assign({ numbers: true, numColor: GRAY, size: null, grid: false, axisNames: true, origin: 'O', quadrants: false, color: WHITE, width: 2, arrows: true, z: 2 }, o);
    const tk = Object.assign({ every: 1, label: 1 }, o.ticks || {});
    const [x0, x1] = o.x, [y0, y1] = o.y;
    if (!(x1 > x0) || !(y1 > y0)) throw new Error('CH17.plane: each span runs from a smaller to a larger number');
    const O = [clamp(0, x0, x1), clamp(0, y0, y1)];
    const gridSt = st.grid ? Object.assign({ every: 1, color: GRAY, opacity: 0.25, width: 1 }, st.grid === true ? {} : st.grid) : null;
    const numSize = () => st.size ?? (scene.size.w < 700 ? 13 : 15);
    const T = {};
    const state = { theta: 90 };              // the y-axis heading (swingY turns it from 0)

    // the axes as signed distances from O: x along +x, y along heading theta
    const xs = { neg: x0 - O[0], pos: x1 - O[0] }, ys = { neg: y0 - O[1], pos: y1 - O[1] };
    const arrowAt = (s) => st.arrows && Math.abs(s) > 1e-9;
    const yDir = () => [clean(Math.cos(state.theta * RAD)), clean(Math.sin(state.theta * RAD))];
    const yExt = () => { const a = state.theta / 90; return { neg: lerp(xs.neg, ys.neg, a), pos: lerp(xs.pos, ys.pos, a) }; };
    const yAt = (s) => { const d = yDir(); return [O[0] + s * d[0], O[1] + s * d[1]]; };
    const multiples = (lo, hi, step, loOpen, hiOpen) => {
      const out = [];
      if (!(step > 0)) return out;
      for (let k = Math.ceil((lo - 1e-9) / step); k * step <= hi + 1e-9; k++) {
        const v = clean(k * step);
        if ((loOpen && v <= lo + 1e-9) || (hiOpen && v >= hi - 1e-9) || v === 0) continue;
        out.push(v);
      }
      return out;
    };
    // values (coordinates) of the ticks and numbers of one axis
    const tickVals = (lo, hi, sNeg, sPos) => multiples(lo, hi, tk.every, arrowAt(sNeg), arrowAt(sPos));
    const numVals = (lo, hi, sNeg, sPos) => {
      const L = tk.label;
      if (!st.numbers || !L) return [];
      if (Array.isArray(L)) return L.filter((v) => v >= lo - 1e-9 && v <= hi + 1e-9 && Math.abs(v) > 1e-9);
      return multiples(lo, hi, L, arrowAt(sNeg), arrowAt(sPos));
    };
    const xTicks = tickVals(x0, x1, xs.neg, xs.pos), yTicks = tickVals(y0, y1, ys.neg, ys.pos);
    const xNumV = numVals(x0, x1, xs.neg, xs.pos), yNumV = numVals(y0, y1, ys.neg, ys.pos);

    // grid
    let grid = null;
    if (gridSt) {
      grid = new (cls().Segs)({ stroke: gridSt.color, width: gridSt.width, strokeOpacity: gridSt.opacity, z: st.z - 1, cap: 'butt' });
      const segs = [];
      for (const v of multiples(x0, x1, gridSt.every, false, false).concat(O[0] === 0 && x0 <= 0 && x1 >= 0 ? [0] : []).sort((a, b) => a - b)) segs.push([[v, y0], [v, y1]]);
      for (const v of multiples(y0, y1, gridSt.every, false, false).concat(O[1] === 0 && y0 <= 0 && y1 >= 0 ? [0] : []).sort((a, b) => a - b)) segs.push([[x0, v], [x1, v]]);
      grid.segs = segs;
    }
    // axis halves from O outward, and their arrowheads
    const half0 = (end) => new E.PathMob([O.slice(), end], { stroke: st.color, width: st.width, z: st.z, cap: 'butt' });
    const xHalves = [], xArrows = [], yHalves = [], yArrows = [];
    for (const s of [xs.pos, xs.neg]) {
      if (Math.abs(s) <= 1e-9) continue;
      const end = [O[0] + s, O[1]];
      xHalves.push(half0(end));
      if (arrowAt(s)) xArrows.push(W.chevron(end, [Math.sign(s), 0], { stroke: st.color, width: st.width, z: st.z, len: 10 }));
    }
    for (const which of ['pos', 'neg']) {
      if (Math.abs(ys[which]) <= 1e-9) continue;
      const end = () => yAt(yExt()[which]);
      const m = half0(end());
      m.addUpdater(() => { m.pts = [O.slice(), end()]; });
      yHalves.push(m);
      if (arrowAt(ys[which])) {
        const sg = Math.sign(ys[which]);
        yArrows.push(W.chevron(end, () => { const d = yDir(); return [d[0] * sg, d[1] * sg]; }, { stroke: st.color, width: st.width, z: st.z, len: 10 }));
      }
    }
    // ticks
    const tickMob = () => new (cls().Segs)({ stroke: st.color, width: st.width, z: st.z, cap: 'butt' });
    const xTickM = xTicks.length ? tickMob() : null, yTickM = yTicks.length ? tickMob() : null;
    if (xTickM) xTickM.addUpdater(() => { const h = pxW(scene, 5); xTickM.segs = xTicks.map((v) => [[v, O[1] - h], [v, O[1] + h]]); });
    if (yTickM) {
      yTickM.addUpdater(() => {
        const h = pxW(scene, 5), d = yDir(), n = [-d[1], d[0]], e = yExt();
        yTickM.segs = yTicks.map((v) => v - O[1]).filter((s) => s > e.neg - 1e-9 && s < e.pos + 1e-9)
          .map((s) => { const c = yAt(s); return [[c[0] - h * n[0], c[1] - h * n[1]], [c[0] + h * n[0], c[1] + h * n[1]]]; });
      });
    }
    // numbers: x below its axis; y on the side at heading −90° − theta (left of the axis once it stands up)
    const numOff = (lab) => {
      const h = lab.heading() * RAD, ux = Math.cos(h), uy = Math.sin(h);
      const m = measureTex(lab.content, lab.size * ui(scene)), off = 6 * ui(scene) + half(m, ux, uy);
      return { dx: ux * off, dy: -uy * off, m };
    };
    // Numbers that would touch each other or the origin's name are thinned, so a small plane never crowds its axes: step numbers
    // keep every k-th one (the smallest k that fits), listed values keep each one that touches nothing nearer O. While the y-axis
    // swings, its numbers are only checked against each other.
    let thinKey = null, thinned = new Set();
    // a label's box, 4 px shorter top and bottom (a measured KaTeX box is taller than its ink)
    const rectAt = (anchor, dx, dy, m, u) => { const q = scene.cam.toScreen(anchor), px = 0, py = -4 * u; return { x: q[0] + dx - m.w / 2 - px, y: q[1] + dy - m.h / 2 - py, w: m.w + 2 * px, h: m.h + 2 * py }; };
    const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const thin = () => {
      // the font status is in the key: widths measured with the fallback font are redone once the web fonts load
      const c = scene.cam, u = ui(scene), key = [c.cx, c.cy, c.s, c.ox, c.oy, u, numSize(), state.theta, scene.size.w, document.fonts ? document.fonts.status : ''].join('|');
      if (key === thinKey) return thinned;
      thinKey = key; thinned = new Set();
      const kept = { x: [], y: [] }, shared = [];
      if (originLab) { const m = measureTex(originLab.content, (numSize() + 3) * u); shared.push(rectAt(O, -(5 * u + m.w / 2), 5 * u + m.h / 2, m, u)); }
      const order = (a, b) => Math.abs(a.v) - Math.abs(b.v) || b.v - a.v;
      const step = !Array.isArray(tk.label) && tk.label > 0 ? tk.label : 0;
      for (const [axis, labs] of [['x', xNums], ['y', yNums]]) {
        const others = () => (axis === 'y' && state.theta !== 90 ? [] : [...shared, ...kept.x]);
        const rects = new Map(labs.map((lab) => { lab.size = numSize(); const { dx, dy, m } = numOff(lab); return [lab, rectAt(P(lab.at), dx, dy, m, u)]; }));
        // step numbers: every k-th one (the smallest k that fits), so the gaps stay even; a list of values: nearest O first
        let pick = null;
        if (step) {
          for (let k = 1; k <= 12 && !pick; k++) {
            const cand = labs.filter((l) => Math.abs(Math.round(l.v / step)) % k === 0), rs = cand.map((l) => rects.get(l)), os = others();
            if (rs.every((r, i) => !os.some((o) => hits(o, r)) && rs.every((q, j) => j <= i || !hits(r, q)))) pick = cand;
          }
        }
        for (const lab of [...labs].sort(order)) {
          const r = rects.get(lab);
          const ok = pick ? pick.includes(lab) && !others().some((o) => hits(o, r)) : ![...others(), ...kept[axis]].some((o) => hits(o, r));
          if (ok) kept[axis].push(r); else thinned.add(lab);
        }
      }
      return thinned;
    };
    const numLabel = (v, anchor, heading, inside) => {
      const lab = new (cls().VLabel)(C10.num(v, { dp: 2, tex: true }), { at: anchor, size: numSize(), color: st.numColor, z: st.z + 1 });
      lab.v = v; lab.heading = heading;
      lab.addUpdater(() => {
        lab.size = numSize();
        const { dx, dy } = numOff(lab);
        lab.dx = dx; lab.dy = dy;
        lab.vis = inside() && !thin().has(lab) ? 1 : 0;
      });
      return lab;
    };
    let originLab = null;
    const xNums = xNumV.map((v) => numLabel(v, [v, O[1]], () => -90, () => true));
    const yNums = yNumV.map((v) => numLabel(v, () => yAt(v - O[1]), () => -90 - state.theta, () => { const e = yExt(), s = v - O[1]; return s > e.neg - 1e-9 && s < e.pos + 1e-9; }));
    // names
    const placed = (content, anchor, size, color, place, z) => {
      const lab = new E.Label(content, { at: anchor, size: size(), color, z });
      lab.addUpdater(() => {
        lab.size = size();
        const m = measureTex(lab.content, lab.size * ui(scene)), [dx, dy] = place(m, ui(scene));
        lab.dx = dx; lab.dy = dy;
      });
      return lab;
    };
    const names = [];
    if (st.axisNames) {
      names.push(placed('x', [x1, O[1]], () => numSize() + 5, WHITE, (m, u) => [-m.w / 2, -(7 * u + m.h / 2)], st.z + 2));
      names.push(placed('y', [O[0], y1], () => numSize() + 5, WHITE, (m, u) => [7 * u + m.w / 2, m.h / 2], st.z + 2));
    }
    originLab = st.origin ? placed(nameTex(st.origin), O.slice(), () => numSize() + 3, st.color, (m, u) => [-(5 * u + m.w / 2), 5 * u + m.h / 2], st.z + 2) : null;
    const quads = [];
    if (st.quadrants) {
      const Q = [['I', [O[0], x1], [O[1], y1]], ['II', [x0, O[0]], [O[1], y1]], ['III', [x0, O[0]], [y0, O[1]]], ['IV', [O[0], x1], [y0, O[1]]]];
      for (const [n, [a, b], [c, d]] of Q) {
        if (b - a <= 1e-9 || d - c <= 1e-9) continue;
        quads.push(new E.Label(`\\mathrm{${n}}`, { at: [(a + b) / 2, (c + d) / 2], size: numSize() + 9, color: GRAY, z: st.z + 1 }));
        quads[quads.length - 1].addUpdater((l) => { l.size = numSize() + 9; });
      }
    }
    const PARTS = {
      grid: () => (grid ? [grid] : []),
      x: () => [...xHalves, ...xArrows],
      y: () => [...yHalves, ...yArrows],
      ticks: () => [xTickM, yTickM].filter(Boolean),
      numbers: () => [...xNums, ...yNums],
      names: () => names,
      origin: () => (originLab ? [originLab] : []),
      quadrants: () => quads,
    };
    const partsOf = (list) => {
      for (const p of list) if (!PARTS[p]) throw new Error(`CH17.plane: no part "${p}"`);
      return list;
    };
    const defaultParts = () => [...(grid ? ['grid'] : []), 'x', 'y', 'ticks', 'numbers', 'names', 'origin', ...(st.quadrants ? ['quadrants'] : [])];
    Object.defineProperty(T, 'mobs', { get: () => Object.values(PARTS).flatMap((f) => f()) });
    // the mobs of one part, by name; 'arrows' (the arrowheads, also in 'x' and 'y') is a name here only, not a show/hide part
    T.part = (name) => {
      if (name === 'arrows') return [...xArrows, ...yArrows];
      if (!PARTS[name]) throw new Error(`CH17.plane.part: no part "${name}"`);
      return PARTS[name]();
    };

    T.show = (so = {}) => {
      const parts = partsOf(so.parts || defaultParts()), rt = so.runTime ?? 1.2, lag = so.lag ?? 0.15;
      const has = (p) => parts.includes(p);
      const total = (has('grid') && grid ? 0.6 : 0) + (has('x') ? rt / 2 + 0.25 : 0) + (has('y') ? rt / 2 + 0.25 : 0)
        + (has('ticks') || has('numbers') ? 0.9 : 0) + (has('names') || has('origin') || has('quadrants') ? 0.5 : 0);
      return lazy(scene, Math.max(0.01, total), () => {
        const steps = [];
        if (has('grid') && grid) steps.push(E.FadeIn(grid, { runTime: 0.6 }));
        const axis = (halves, arrows) => E.Succession([E.AnimGroup(halves.map((m) => E.Create(m, { runTime: rt / 2 }))),
          E.AnimGroup(arrows.map((m) => E.FadeIn(m, { runTime: 0.25 })))]);
        if (has('x')) steps.push(axis(xHalves, xArrows));
        if (has('y')) { state.theta = 90; steps.push(axis(yHalves, yArrows)); }
        const xOn = has('x') || xHalves.some((m) => m.scene), yOn = has('y') || yHalves.some((m) => m.scene);
        const marks = [];
        if (has('ticks')) { if (xOn && xTickM) marks.push(E.Create(xTickM, { runTime: 0.5 })); if (yOn && yTickM) marks.push(E.Create(yTickM, { runTime: 0.5 })); }
        if (has('numbers')) { if (xOn) marks.push(...xNums.map((l) => E.Write(l, { runTime: 0.4 }))); if (yOn) marks.push(...yNums.map((l) => E.Write(l, { runTime: 0.4 }))); }
        if (marks.length) steps.push(E.LaggedStart(marks, { lagRatio: lag }));
        const words = [...(has('names') ? names : []), ...(has('origin') && originLab ? [originLab] : []), ...(has('quadrants') ? quads : [])];
        if (words.length) steps.push(E.AnimGroup(words.map((l) => E.Write(l, { runTime: 0.5 }))));
        return steps.length ? E.Succession(steps, { runTime: Math.max(0.01, total) }) : null;
      });
    };
    T.hide = (so = {}) => { const parts = partsOf(so.parts || Object.keys(PARTS)); return fadeOnStage(scene, () => parts.flatMap((p) => PARTS[p]())); };
    T.swingY = (so = {}) => {
      const ms = [...yHalves, ...yArrows, ...(yTickM ? [yTickM] : []), ...yNums];
      return own(scene, new E.Anim({ runTime: so.runTime ?? 1.4 }, {
        begin: (sc) => {
          state.theta = 0;
          for (const m of ms) {
            m.partial = [0, 1]; m.offset = [0, 0];
            if (m instanceof E.Label) m.reveal = 1;
            if (!m.scene) (sc || scene).add(m);
          }
        },
        update: (a) => { state.theta = 90 * a; },
        finish: () => { state.theta = 90; scene.requestRender(); },
      }));
    };
    T.box = (pad = 0) => [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
    // label boxes in world units at scale s (px per unit), from the same offsets the updaters use
    const labelBox = (lab, s) => {
      const u = ui(scene), m = measureTex(lab.content, lab.size * u);
      for (const f of lab.updaters) f(lab, scene);
      const a = typeof lab.at === 'function' ? lab.at() : lab.at, cx = a[0] + lab.dx / s, cy = a[1] - lab.dy / s;
      return [cx - m.w / 2 / s, cy - m.h / 2 / s, cx + m.w / 2 / s, cy + m.h / 2 / s];
    };
    T.region = (pad = 0.6) => {
      let r = T.box(pad);
      try {
        const s = scene.cam.fit(T.box(pad), scene.size, scene.fitOpts ? scene.fitOpts({}) : {}).s;
        for (const l of [...xNums, ...yNums, ...names, ...(originLab ? [originLab] : [])]) r = union(r, labelBox(l, s));
      } catch (e) { /* no layout yet (no fonts or DOM): the span alone */ }
      return r;
    };

    // ---------------------------------------------------------- points
    T.point = (id, c, po = {}) => {
      const ps = Object.assign({ name: id, nameDeg: 'auto', dot: true, r: 5, color: WHITE, coords: false, xColor: null, yColor: null, dp: 2, size: 19, z: 10 }, po);
      let src = c, fixed = null, coords = ps.coords;
      const cur = () => (fixed ? fixed : P(src).slice());
      const pt = { id };
      pt.c = () => cur().slice();
      const dotM = new E.Dot(cur(), { r: ps.r, style: { fill: ps.color, stroke: 'none', width: 0 }, z: ps.z });
      dotM.addUpdater((m) => { m.p = cur(); });
      const text = () => {
        const nm = ps.name ? nameTex(ps.name) : '';
        let tail = '';
        if (coords === true) {
          const q = cur(), f = (v) => C10.num(v, { dp: ps.dp, tex: true });
          tail = `(${colored(f(q[0]), ps.xColor)},\\ ${colored(f(q[1]), ps.yColor)})`;
        } else if (typeof coords === 'function') tail = String(coords(cur()) ?? '');
        else if (typeof coords === 'string') tail = coords;
        return nm + tail;
      };
      const lab = new E.Label(text(), { at: cur, size: ps.size, color: ps.color, z: ps.z + 1 });
      lab.addUpdater(() => {
        const t = text();
        if (t !== lab.content) lab.setContent(t);
        let deg = ps.nameDeg;
        if (deg === 'auto') { const q = cur(); deg = (q[0] - O[0] >= -1e-9 ? (q[1] - O[1] >= -1e-9 ? 45 : -45) : (q[1] - O[1] >= -1e-9 ? 135 : -135)); } else deg = P(deg);
        const h = deg * RAD, ux = Math.cos(h), uy = Math.sin(h);
        const m = t ? measureTex(t, lab.size * ui(scene)) : { w: 0, h: 0 }, off = ((ps.dot ? ps.r : 0) + 6) * ui(scene) + half(m, ux, uy);
        lab.dx = ux * off; lab.dy = -uy * off;
      });
      Object.defineProperty(pt, 'label', { get: () => (text() ? lab : null) });
      Object.defineProperty(pt, 'mobs', { get: () => [...(ps.dot ? [dotM] : []), lab] });
      pt.show = (so = {}) => {
        const steps = [];
        if (ps.dot) steps.push(E.Create(dotM, { runTime: so.runTime ?? 0.5 }));
        if (text()) steps.push(E.Write(lab, { runTime: 0.6 }));
        return own(scene, E.Succession(steps.length ? steps : [E.Wait(0)]));
      };
      pt.hide = () => fadeOnStage(scene, () => pt.mobs, 0.4);
      pt.moveTo = (to, mo = {}) => {
        let from = null;
        return own(scene, new E.Anim({ runTime: mo.runTime ?? 1 }, {
          begin: () => { from = cur(); },
          update: (a) => { const q = P(to); fixed = [lerp(from[0], q[0], a), lerp(from[1], q[1], a)]; },
          finish: () => { src = typeof to === 'function' ? to : P(to).slice(); fixed = null; scene.requestRender(); },
        }));
      };
      pt.set = (to) => { src = typeof to === 'function' ? to : P(to).slice(); fixed = null; scene.requestRender(); return pt; };
      pt.setLabel = (v) => {
        coords = v;
        if (text() && !lab.scene && (!ps.dot || (dotM.scene && dotM.partial[1] >= 1))) { lab.reveal = 1; scene.add(lab); }
        scene.requestRender();
        return pt;
      };
      pt.region = (pad = 0.3) => {
        const q = cur();
        let r = [q[0] - pad, q[1] - pad, q[0] + pad, q[1] + pad];
        if (text() && scene.cam.s > 0) {   // no element needed: the updater and measureTex work without one
          for (const f of lab.updaters) f(lab, scene);
          const m = measureTex(lab.content, lab.size * ui(scene)), s = scene.cam.s, cx = q[0] + lab.dx / s, cy = q[1] - lab.dy / s;
          r = union(r, [cx - m.w / 2 / s, cy - m.h / 2 / s, cx + m.w / 2 / s, cy + m.h / 2 / s]);
        }
        return r;
      };
      return pt;
    };

    // ---------------------------------------------------------- drops to the axes
    T.drops = (src, dopts = {}) => {
      const ds = Object.assign({ to: 'both', colorX: GRAY, colorY: GRAY, dash: [6, 5], width: 1.5, feet: true, footNames: {}, mark: true, values: false }, dopts);
      if (!['both', 'x', 'y'].includes(ds.to)) throw new Error(`CH17.plane.drops: to "${ds.to}"`);
      const at = () => (src && typeof src.c === 'function' ? src.c() : P(src));
      const D = {};
      const footX = () => { const p = at(); return [p[0], O[1]]; }, footY = () => { const p = at(); return [O[0], p[1]]; };
      D.feet = () => { const p = at(); return { x: [p[0], O[1]], y: [O[0], p[1]] }; };
      const parts = { x: null, y: null };
      const make = (which) => {
        const color = which === 'x' ? ds.colorX : ds.colorY, foot = which === 'x' ? footX : footY;
        const zero = () => dst(at(), foot()) < 1e-9;
        const line = new E.PathMob([at(), foot()], { stroke: color, width: ds.width, dash: dashOf(ds.dash), z: st.z + 5, cap: 'butt' });
        line.addUpdater(() => { line.pts = [at(), foot()]; line.style.strokeOpacity = zero() ? 0 : 1; });
        let dot = null;
        if (ds.feet) {
          dot = new E.Dot(foot(), { r: 3.5, style: { fill: color, stroke: 'none', width: 0 }, z: st.z + 6 });
          dot.addUpdater((m) => { m.p = foot(); m.style.fillOpacity = zero() ? 0 : 1; });
        }
        const mark = ds.mark ? rightMark(scene, foot, at, () => O, { color, width: 1.5, z: st.z + 5, px: 9 }) : null;
        // value chip: exactly where the axis number would be; foot name: the side away from the point, beyond the chip there
        const away = () => { const p = at(); return which === 'x' ? (p[1] - O[1] >= 0 ? -90 : 90) : (p[0] - O[0] >= 0 ? 180 : 0); };
        const numSide = which === 'x' ? -90 : 180;
        const words = [];
        let valueLab = null;
        if (ds.values) {
          const v = () => { const p = at(); return C10.num(which === 'x' ? p[0] : p[1], { dp: 2, tex: true }); };
          valueLab = new (cls().VLabel)(v(), { at: foot, size: numSize(), color, z: st.z + 8, chip: true });
          valueLab.addUpdater(() => {
            const t = v();
            if (t !== valueLab.content) valueLab.setContent(t);
            valueLab.size = numSize();
            const h = numSide * RAD, ux = Math.cos(h), uy = Math.sin(h), m = measureTex(t, valueLab.size * ui(scene)), off = 6 * ui(scene) + half(m, ux, uy);
            valueLab.dx = ux * off; valueLab.dy = -uy * off;
          });
          words.push(valueLab);
        }
        // the gray axis number at the foot, while it is on stage and not thinned (a foot name on that side goes past it)
        const axisNum = () => {
          const p = at(), v = which === 'x' ? p[0] : p[1];
          return (which === 'x' ? xNums : yNums).find((l) => Math.abs(l.v - v) < 1e-9 && l.scene && l.vis > 0 && !thin().has(l)) || null;
        };
        let nameLab = null;
        const nm = ds.footNames && ds.footNames[which];
        if (nm) {
          const lab = new (cls().VLabel)(nameTex(nm), { at: foot, size: numSize() + 4, color, z: st.z + 8, chip: true });
          lab.addUpdater(() => {
            lab.size = numSize() + 4;
            const side = away(), h = side * RAD, ux = Math.cos(h), uy = Math.sin(h), u = ui(scene);
            const m = measureTex(lab.content, lab.size * u);
            let off = 6 * u + half(m, ux, uy);
            const under = side === numSide ? valueLab || axisNum() : null;
            if (under) { const mv = measureTex(under.content, under.size * u); off += 2 * half(mv, ux, uy) + 6 * u; }
            lab.dx = ux * off; lab.dy = -uy * off;
          });
          words.push(lab);
          nameLab = lab;
        }
        parts[which] = { line, dot, mark, words, value: valueLab, name: nameLab };
      };
      if (ds.to !== 'y') make('x');
      if (ds.to !== 'x') make('y');
      const list = [parts.x, parts.y].filter(Boolean);
      D.values = { x: parts.x ? parts.x.value : null, y: parts.y ? parts.y.value : null };
      D.names = { x: parts.x ? parts.x.name : null, y: parts.y ? parts.y.name : null };
      Object.defineProperty(D, 'mobs', { get: () => list.flatMap((q) => [q.line, q.dot, q.mark, ...q.words].filter(Boolean)) });
      D.show = (so = {}) => {
        const rt = so.runTime ?? 0.8;
        const grow = E.LaggedStart(list.map((q) => E.Create(q.line, { runTime: rt })), { lagRatio: so.lag ?? 0.2 });
        const rest = list.flatMap((q) => [q.dot && E.Create(q.dot, { runTime: 0.3 }), q.mark && E.Create(q.mark, { runTime: 0.3 }), ...q.words.map((l) => E.Write(l, { runTime: 0.5 }))]).filter(Boolean);
        return own(scene, E.Succession([grow, ...(rest.length ? [E.AnimGroup(rest)] : [])]));
      };
      D.hide = () => fadeOnStage(scene, () => D.mobs, 0.4);
      D.region = (pad = 0.3) => { const f = D.feet(); return boxOf([at(), f.x, f.y], pad); };
      return D;
    };

    // ---------------------------------------------------------- a line through two points, clipped to the plane
    T.line = (p, q, lo = {}) => {
      let last = null;
      const pair = () => {
        const a = P(p), b = P(q);
        if (dst(a, b) > 1e-12) last = [a.slice(), b.slice()];
        return last || [a.slice(), [a[0] + 1, a[1]]];
      };
      return CH8.mirror(scene, pair, { name: lo.name || '', nameColor: lo.nameColor || null, color: lo.color || WHITE, width: lo.width ?? 2, dash: dashOf(lo.dash),
        arrows: lo.arrows ?? true, clip: T.box(0.3), z: lo.z ?? st.z + 2 });
    };
    return T;
  }
  CH17.plane = plane;

  // ------------------------------------------------------------ CH17.legs
  function legs(scene, p, q, o = {}) {
    const st = Object.assign({ corner: 'h', colorRun: WHITE, colorRise: WHITE, width: 3, labels: {}, labelColor: null, size: 18, arrows: false, mark: true, z: 6 }, o);
    if (st.corner !== 'h' && st.corner !== 'v') throw new Error(`CH17.legs: corner "${st.corner}"`);
    const labels = Object.assign({ run: false, rise: false }, st.labels || {});
    const A = () => P(p), B = () => P(q);
    const L = {};
    L.corner = () => (st.corner === 'h' ? [B()[0], A()[1]] : [A()[0], B()[1]]);
    L.values = () => ({ run: clean(B()[0] - A()[0]), rise: clean(B()[1] - A()[1]) });
    // each leg as [from, to] in the order of travel, and the vertex of the triangle that is not on it
    const ends = { run: st.corner === 'h' ? [A, L.corner] : [L.corner, B], rise: st.corner === 'h' ? [L.corner, B] : [A, L.corner] };
    const other = { run: st.corner === 'h' ? B : A, rise: st.corner === 'h' ? A : B };
    const zero = (which) => Math.abs(L.values()[which]) < 1e-9;
    const textOf = (which) => {
      const lab = labels[which];
      if (!lab || zero(which)) return '';
      const v = L.values()[which];
      if (lab === 'value') return C10.num(v, { dp: 2, tex: true });
      if (lab === 'abs') return C10.num(Math.abs(v), { dp: 2, tex: true });
      if (typeof lab === 'function') return String(lab(L.values()) ?? '');
      return String(lab);
    };
    const colorOf = (which) => (which === 'run' ? st.colorRun : st.colorRise);
    const segs = {}, arrows = {};
    for (const which of ['run', 'rise']) {
      const [f, t] = ends[which];
      const S = CH5.seg(scene, f, t, { id: which, color: colorOf(which), width: st.width, z: st.z, label: () => textOf(which), labelColor: st.labelColor || colorOf(which), side: 'auto', away: other[which], size: st.size });
      S.line.addUpdater(() => { S.line.style.strokeOpacity = zero(which) ? 0 : 1; });
      segs[which] = S;
      if (st.arrows) {
        const a = W.chevron(t, () => { const F = P(f), T2 = P(t); return [T2[0] - F[0], T2[1] - F[1]]; }, { stroke: colorOf(which), width: st.width, z: st.z + 1, len: 11 });
        a.addUpdater(() => { a.style.strokeOpacity = zero(which) ? 0 : 1; });
        arrows[which] = a;
      }
    }
    L.run = segs.run; L.rise = segs.rise;
    const mark = st.mark ? rightMark(scene, L.corner, A, B, { color: WHITE, width: 1.5, z: st.z - 1, px: 11 }) : null;
    Object.defineProperty(L, 'mobs', { get: () => [segs.run.line, segs.run.label, segs.rise.line, segs.rise.label, mark, arrows.run, arrows.rise].filter(Boolean) });
    L.show = (so = {}) => {
      const rt = so.runTime ?? 0.9;
      const order = st.corner === 'h' ? ['run', 'rise'] : ['rise', 'run'];
      const draw = (w) => E.Succession([E.Create(segs[w].line, { runTime: rt }), ...(arrows[w] ? [E.FadeIn(arrows[w], { runTime: 0.2 })] : [])]);
      // every leg with a label option: a label empty now (a leg of length 0) fills in once its leg is nonzero
      const words = ['run', 'rise'].filter((w) => labels[w]).map((w) => E.Write(segs[w].label, { runTime: 0.6 }));
      const last = [...(mark ? [E.Create(mark, { runTime: 0.4 })] : []), ...words];
      return own(scene, E.Succession([E.LaggedStart(order.map(draw), { lagRatio: so.lag ?? 0.3 }), ...(last.length ? [E.AnimGroup(last)] : [])]));
    };
    L.hide = () => fadeOnStage(scene, () => L.mobs, 0.4);
    L.set = (so = {}) => {
      if (so.colorRun !== undefined) st.colorRun = so.colorRun;
      if (so.colorRise !== undefined) st.colorRise = so.colorRise;
      if (so.labels) Object.assign(labels, so.labels);
      for (const w of ['run', 'rise']) {
        const S = segs[w];
        S.set({ color: colorOf(w), labelColor: st.labelColor || colorOf(w) });
        if (arrows[w]) arrows[w].style.stroke = colorOf(w);
        if (labels[w] && !S.label.scene && S.line.scene && S.line.partial[1] >= 1) { S.label.reveal = 1; scene.add(S.label); }
      }
      scene.requestRender();
      return L;
    };
    L.flash = (which = 'both') => {
      if (!['both', 'run', 'rise'].includes(which)) throw new Error(`CH17.legs.flash: "${which}"`);
      const ws = which === 'both' ? ['run', 'rise'] : [which];
      return own(scene, E.AnimGroup(ws.flatMap((w) => [E.ShowPassingFlash(segs[w].line, { color: WHITE, runTime: 0.9 }), segs[w].label.scene && E.Indicate(segs[w].label, { scale: 1.25, runTime: 0.9 })]).filter(Boolean)));
    };
    L.region = (pad = 0.5) => boxOf([A(), B(), L.corner()], pad);
    return L;
  }
  CH17.legs = legs;

  root.CH17 = CH17;
  if (typeof module !== 'undefined' && module.exports) module.exports = CH17;
})(typeof window !== 'undefined' ? window : globalThis);

