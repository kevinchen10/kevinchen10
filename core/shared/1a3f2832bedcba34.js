/* ../shared/src/ch11.js */
// Chapter 11 figures: window.CH11. Each Chapter 11 lesson loads this file itself, as the second entry of both "scripts" and
// "guide.scripts" in its lesson.config.json ("../shared/src/ch6.js", "../shared/src/ch11.js"); it runs after the shared scripts
// and ch6.js and uses E, W, AN, CH5, G, KEY and CH6.foot. The pure helpers also load in Node (module.exports).
//
// FINAL API
//   World units, y up. Angles are degrees counterclockwise from +x. Sizes in px are CSS px x scene.uiScale; KaTeX through E.Label.
//   A point argument is [x, y] or a function returning [x, y]; mobs built from function points re-read them every frame.
//   Every method that animates returns an engine Anim whose finish() sets the exact final state, even on an Anim that was never
//   played (instant replay, rebuilds). A hide() made before its mobs are on stage still removes them when it runs.
//   Default colors are white #FFFFFF and gray #888888; the lesson passes every quantity color. CH11 never picks yellow, blue,
//   green or red itself; the exceptions are the truth-blue #58C4DD frames of readout.mark(id) and table.highlight(deg).
//   Every object has mobs (an array) and region(pad = 0.5) -> [x0, y0, x1, y1] in world units; HUD objects (readout, eqs, table)
//   also have inset() -> { right } | { top } | { bottom } in px, for ctx.frame(region, { insets }). Two HUD objects on one stage
//   share a place under 'auto': give one of them place 'bottom' (e.g. eqs) and frame with E.mergeInsets(a.inset(), b.inset()).
//   Only CH11.handle takes pointer events and emits events ('change', 'release').
//
//   Pure helpers (Node and browser)
//   CH11.num(v, { dp 2, fixed false, tex false, approx false }) -> '0.268' | '0.700' (fixed) | '8{,}100' (tex) | '−1.5' | '≈ 287'
//        rounded to dp places; trailing zeros and a bare point dropped unless fixed; always a leading zero; thousands grouped;
//        a true minus; approx prefixes '≈ ' ('\approx ' with tex)
//   CH11.surd(coef, radicand, { den 1 }) -> KaTeX for coef * sqrt(radicand) / den in simplest form: '4\sqrt{3}', '\sqrt{2}', '4',
//        '\tfrac{\sqrt{3}}{2}', '\tfrac{1}{2}' (a negative value starts with '-'). Throws on a negative radicand, a non-integer
//        argument or den 0.
//   CH11.trig(kind, deg) -> Math.sin / cos / tan of deg degrees; kind 'sin' | 'cos' | 'tan'; throws for another kind or deg
//        outside (0, 90)
//   CH11.ratio(kind, deg, dp = 3) -> trig rounded to dp places, a number (the table's value)
//   CH11.angleFor(kind, value) -> the whole degree 1..89 whose ratio(kind, d) is nearest value (ties: the smaller angle)
//   CH11.cut(A, B, C) -> { D, x, y, h, a, b, c }: right angle at C; D the foot of the perpendicular from C to AB (CH6.foot),
//        x = BD, y = DA, h = CD, a = BC, b = AC, c = AB (the angle at C is not checked)
//   Projections for CH11.handle (a, b, c and r may be function points / functions, re-read on every call):
//   CH11.onSegment(a, b, { t0 0, t1 1, snapT }) -> proj(p); proj.t(p) -> t (clamped to [t0, t1], snapped to snapT)
//   CH11.onCircle(c, r, { from −180, to 180, snapDeg }) -> proj(p); proj.deg(p) -> degrees (clamped to the nearer end when outside)
//     every proj also has param(p), at(param) -> point, tangent(p) (unit, toward a larger param), away(p) (a heading for a
//     label: the upward normal of a segment, outward on a circle) and snapWorld() (the snap in world units)
//
//   CH11.handle(scene, p0, { id 'h', label '' (KaTeX name beside it), labelDir 'auto' | deg | () => deg, project null,
//               bounds null [x0, y0, x1, y1] (applied before project), snap null (world units, without a projection),
//               keyStep (the projection's snap in world units, or 0.1), value (p) => p, valueText (p) => string, onChange,
//               onRelease, z 20 })
//     A white dot with a dark ring (8 px), a 22 px hit area; grab and release in the key style (KEY.down / KEY.up, 80 ms spring).
//     DOM: the hit circle has data-handle="<id>", role="slider", tabindex 0, aria-label ("Drag <label>"), aria-valuetext
//     (valueText(p), default CH11.num of each coordinate). Arrow keys move it keyStep along the projection (Shift x5);
//     letting go of the key is a release. It is on stage as soon as it is made; show() draws it in from nothing.
//     -> { p() (also a function point), value(), draft() -> { p, value }, setDraft(p) (instant, projected and snapped; one
//          'change', never 'release'), on('change' | 'release', fn) (fn({ p, value })), on(fn) = on('change', fn),
//          releases [{ p, value, moved }], lock(), unlock(), locked, show(), hide(), flash(), region(pad = 0.4), destroy(), mobs }
//     With a projection (onSegment, onCircle) the handle keeps its parameter, so it rides along a track that moves.
//
//   CH11.right(scene, { A, B, C }, { names { A, B, C } | false, sides { BC | CA | AB: { color, label (KaTeX), labelSide 1 | -1,
//              ticks, dash } }, color '#FFFFFF', width 2, size 20 (names, px; side labels 0.85 x size), square true, z 5 })
//     A right triangle with its right angle at C. Names sit outside (away from the centroid), side labels outside beside each
//     side's midpoint (labelSide 1 puts it left of the side's first-to-second letter), a right-angle mark at C (AN.arc, right 'auto').
//     -> { pts() -> { A, B, C }, pt(id) (function point), angle(id) (degrees now), side(id) -> CH5.seg (either letter order),
//          setSide(id, { color, label, ticks, dash }) (instant), show({ runTime 1, lag 0.15 }) (sides draw on staggered, then
//          the mark and names, then the labels), hide(), flash(), fill(color | null, { opacity 0.2, runTime 0.6 }),
//          morphTo({ A, B, C }, { runTime 1.2 }) (straight lines; the vertices stay fixed there afterwards),
//          mark(id 'A' | 'B', { color '#FFFFFF', arcs 1 | 2, label, radius 30 }) -> { arcs, show(), hide(), flash(), deg(), mobs }
//             (made on the first call, restyled by later ones; the second arc sits 5 px inside the first),
//          altitude({ name 'D', h {}, x {}, y {}, mark true, markTo 'A' | 'B' }) -> { D (function point), info() (CH11.cut now),
//             show({ runTime 0.8 }) (CD drops from C, then the mark and D, then BD and DA take their colors, then the labels),
//             hide(), h, x, y (CH5.seg for CD, BD, DA with { color, label, labelSide }), mark (AN.arc at D), name, labels(), mobs }
//             CD's label sits on the side of the longer piece of AB; the labels of BD and DA slide toward B and A until they
//             clear D's name; while the altitude is on stage AB's label drops to a second row under them (when it sits on the
//             far side of AB from C), and hide() (or the triangle's hide()) brings it back,
//          roles(id 'A' | 'B', { size 16 }) -> { show(), hide(), set(other) Anim (the two leg words slide to their new sides;
//             "hypotenuse" stays), id(), words { opposite, adjacent, hypotenuse }, mobs }  (white words outside the sides,
//             beyond the side labels),
//          region(pad = 0.6, { insets, labels true }) -> the corners plus pad, and the box of every label the figure shows or
//             will show: names, side labels, and the labels and role words (in both layouts) of every altitude and roles() made
//             and not hidden since, sized for the scale ctx.frame(region, { insets }) gives; labels false: the corners only.
//             Make the altitude and roles before framing with it; pass the same insets as the frame.
//          destroy(), mobs }
//
//   CH11.readout(scene, [{ id, tex, value, color '#FFFFFF', dp 2, fixed false, unit '' }], { place 'auto' | 'right' | 'top' |
//                'bottom', size 20, title '' })   'auto': right on stages >= 700 px wide, else top. A row shows `tex = value`;
//                value (a function, re-read every frame, or a constant) is a number (CH11.num(v, { dp, fixed }) then the unit:
//                '°' is a degree sign, ' ft' a word) or a KaTeX string. Slot widths only grow, so values never shake.
//     -> { show({ runTime 0.6 }), hide(), flash(id), mark(id) / unmark(id) (a truth-blue frame, instant),
//          set(id, { tex, color, value, dp, fixed, unit }) (instant), value(id) -> the KaTeX now shown (with its unit),
//          rect(id) -> { x, y, w, h } stage px, rows() -> ids, inset(), region(pad = 0), destroy(), mobs }
//
//   CH11.eqs(scene, { place 'auto' | 'right' | 'top' | 'bottom', size 26, gap 10, maxNarrow 4, align 'left' | 'center' | 'right',
//                     width 300 (px, the column beside the figure) })
//     'auto': a column beside the figure on stages >= 700 px wide, above it otherwise. Off the right column only the last
//     maxNarrow rows stay; older ones fade and collapse (rows() still lists them). A line wider than the column shrinks.
//     -> { add(tex, { id, color '#FFFFFF', runTime 0.8 }) -> { label, anim }, note(tex, { id, near, color gray }) -> { label, anim }
//          (size x 0.7, its own row under line `near`), line(id) -> E.Label, replace(id, tex, { extra [labels | line or note ids],
//          key, color, runTime 1.2 }) -> TMT Anim (line(id) is the new label once it begins; the extras are untouched),
//          merge(ids, tex, { id = ids[0], color, runTime 1.2 }) -> Anim (TMT from the first line; the other lines' glyphs fly in
//          and those lines collapse), remove(id) Anim, clear() Anim, rows() -> ids, rect(id) -> { x, y, w, h } stage px,
//          inset(), region(pad = 0), mobs }
//
//   CH11.table(scene, { kinds ['tan'] (any of 'sin', 'cos', 'tan', in order), from 1, to 89, dp 3, place 'auto' | 'right' | 'top'
//                       | 'bottom', size 18, rowsShown 9 })
//     A gray-framed table: a header row ("angle", \sin, \cos, \tan) over a window of rowsShown rows; values are
//     CH11.num(CH11.ratio(kind, d, dp), { dp, fixed: true }), right-aligned. 'auto': right on stages >= 700 px wide, else top;
//     at the top or bottom rowsShown drops to 5. A display only (guesses use W.options). It starts at the first row.
//     -> { show({ runTime 0.6 }), hide(), scrollTo(deg, { runTime 0.8 }) Anim (deg's row lands in the middle of the window,
//          or as near as the ends allow), highlight(deg, { kind }) Anim (a truth-blue frame around the row, or one cell; one at
//          a time), unhighlight() (instant), value(kind, deg) -> text, cell(kind, deg) -> E.Label (an `extra` for eqs.replace;
//          on stage only while its row is in the window), rowRect(deg) -> { x, y, w, h } stage px, top() -> the first row's
//          degree in the window, inset(), region(pad = 0), destroy(), mobs }
//
// NOTES
//   Rebuilds: restore an explored state with handle.setDraft(saved), then lock(); the triangle, altitude, role words and readout
//   rows follow through function points. releases is not restored; keep what an explore's done() needs in ctx.store.
(function (root) {
  const CH11 = {};
  const RAD = Math.PI / 180;
  const WHITE = '#FFFFFF', GRAY = '#888888', TRUTH = '#58C4DD';
  const MINUS = '−';
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const cleanPt = (p) => [clean(p[0]), clean(p[1])];
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const len = (v) => Math.hypot(v[0], v[1]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const unitv = (v) => { const L = len(v); return L < 1e-15 ? [1, 0] : [v[0] / L, v[1] / L]; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const wrap180 = (d) => { const x = ((d % 360) + 540) % 360 - 180; return x === -180 ? 180 : x; }; // (−180, 180]
  // the nearest multiple of step, kept inside [lo, hi]
  const snapIn = (v, step, lo, hi) => {
    let r = Math.round(v / step) * step;
    if (r > hi + 1e-9) r -= step;
    if (r < lo - 1e-9) r += step;
    r = Math.round(clamp(r, lo, hi) * 1e12) / 1e12;
    return Object.is(r, -0) ? 0 : r;
  };
  // round half away from zero at dp places, without 1.005 -> 1.00 style float slips
  const roundAbs = (a, dp) => { const k = 10 ** dp; return Math.round(Number((a * k).toPrecision(12))) / k; };
  const ch6 = () => root.CH6 || (typeof require !== 'undefined' ? require('./ch6.js') : null);

  // ------------------------------------------------------------ pure helpers
  CH11.num = (v, o = {}) => {
    const dp = o.dp ?? 2, tex = !!o.tex;
    if (!Number.isFinite(v)) return String(v);
    const r = roundAbs(Math.abs(v), dp);
    let s = r.toFixed(dp);
    if (!o.fixed && s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    const neg = v < 0 && r !== 0;
    const [i, f] = s.split('.');
    const out = (neg ? MINUS : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, tex ? '{,}' : ',') + (f !== undefined ? '.' + f : '');
    return o.approx ? (tex ? '\\approx ' : '≈ ') + out : out;
  };
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  CH11.surd = (coef, radicand, o = {}) => {
    const den = o.den ?? 1;
    if (![coef, radicand, den].every(Number.isInteger)) throw new Error(`CH11.surd: ${coef}, ${radicand}, ${den} are not all integers`);
    if (radicand < 0) throw new Error(`CH11.surd: the radicand ${radicand} is negative`);
    if (den === 0) throw new Error('CH11.surd: the denominator is 0');
    let c = radicand === 0 ? 0 : coef, r = radicand === 0 ? 1 : radicand;
    for (let s = Math.floor(Math.sqrt(r)); s > 1; s--) if (r % (s * s) === 0) { c *= s; r /= s * s; break; }
    let n = c, d = den;
    if (d < 0) { n = -n; d = -d; }
    const g = gcd(n, d) || 1;
    n /= g; d /= g;
    if (n === 0) return '0';
    const neg = n < 0;
    n = Math.abs(n);
    const top = r === 1 ? String(n) : n === 1 ? `\\sqrt{${r}}` : `${n}\\sqrt{${r}}`;
    return (neg ? '-' : '') + (d === 1 ? top : `\\tfrac{${top}}{${d}}`);
  };
  const TRIG = { sin: Math.sin, cos: Math.cos, tan: Math.tan };
  const isKind = (k) => typeof k === 'string' && Object.prototype.hasOwnProperty.call(TRIG, k);
  CH11.trig = (kind, deg) => {
    if (!isKind(kind)) throw new Error(`CH11.trig: no ratio "${kind}" (sin, cos or tan)`);
    if (!(typeof deg === 'number' && deg > 0 && deg < 90)) throw new Error(`CH11.trig: ${deg} is not between 0 and 90 degrees`);
    return TRIG[kind](deg * RAD);
  };
  CH11.ratio = (kind, deg, dp = 3) => roundAbs(CH11.trig(kind, deg), dp);
  CH11.angleFor = (kind, value) => {
    let best = 1, gap = Infinity;
    for (let d = 1; d <= 89; d++) {
      const e = Math.abs(CH11.ratio(kind, d) - value);
      if (e < gap - 1e-12) { gap = e; best = d; }
    }
    return best;
  };
  CH11.cut = (A, B, C) => {
    A = pt(A); B = pt(B); C = pt(C);
    const D = ch6().foot(C, A, B);
    return { D: cleanPt(D), x: clean(dist(B, D)), y: clean(dist(D, A)), h: clean(dist(C, D)), a: clean(dist(B, C)), b: clean(dist(A, C)), c: clean(dist(A, B)) };
  };

  // ------------------------------------------------------------ projections
  const upNormal = (d) => { let nn = [-d[1], d[0]]; if (nn[1] < -1e-9 || (Math.abs(nn[1]) <= 1e-9 && nn[0] < 0)) nn = [-nn[0], -nn[1]]; return Math.atan2(nn[1], nn[0]) / RAD; };
  CH11.onSegment = (a, b, o = {}) => {
    const t0 = o.t0 ?? 0, t1 = o.t1 ?? 1, snapT = o.snapT || null;
    const at = (t) => { const A = pt(a), B = pt(b); return cleanPt([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]); };
    const param = (p) => {
      const A = pt(a), ab = sub(pt(b), A), L2 = dot(ab, ab);
      let t = L2 < 1e-24 ? t0 : dot(sub(pt(p), A), ab) / L2;
      t = clamp(t, t0, t1);
      return snapT ? snapIn(t, snapT, t0, t1) : clean(t);
    };
    const proj = (p) => at(param(p));
    Object.assign(proj, {
      kind: 'segment', t: param, param, at,
      tangent: () => unitv(sub(pt(b), pt(a))),
      away: () => upNormal(sub(pt(b), pt(a))),
      snapWorld: () => (snapT ? snapT * dist(pt(a), pt(b)) : 0),
    });
    return proj;
  };
  CH11.onCircle = (c, r, o = {}) => {
    const from = o.from ?? -180, to = o.to ?? 180, snapDeg = o.snapDeg || null;
    const R = () => (typeof r === 'function' ? r() : r);
    const at = (deg) => { const C = pt(c), rr = R(); return cleanPt([C[0] + rr * Math.cos(deg * RAD), C[1] + rr * Math.sin(deg * RAD)]); };
    const param = (p) => {
      const C = pt(c), q = pt(p);
      const h = Math.atan2(q[1] - C[1], q[0] - C[0]) / RAD;
      let d = null;
      for (let k = -2; k <= 2 && d === null; k++) { const x = h + 360 * k; if (x >= from - 1e-9 && x <= to + 1e-9) d = x; }
      if (d === null) { const gap = (x) => Math.abs(wrap180(h - x)); d = gap(from) <= gap(to) ? from : to; }
      d = clamp(d, from, to);
      return snapDeg ? snapIn(d, snapDeg, from, to) : clean(d);
    };
    const proj = (p) => at(param(p));
    Object.assign(proj, {
      kind: 'circle', deg: param, param, at,
      tangent: (p) => { const d = param(p) * RAD; return [-Math.sin(d), Math.cos(d)]; },
      away: (p) => param(p),
      snapWorld: () => (snapDeg ? R() * snapDeg * RAD : 0),
    });
    return proj;
  };

  // ------------------------------------------------------------ browser parts (defined in Node, only called in a page)
  const ui = (scene) => scene.uiScale || 1;
  const own = (scene, a) => { a.scene = scene; return a; };
  // an Anim made when it begins: hide / remove / replace look at the stage as it is then
  function lazy(scene, runTime, make) {
    let inner = null;
    return own(scene, new E.Anim({ runTime, rateFunc: E.rate.linear }, {
      begin: (sc) => { inner = make() || null; if (inner) { inner.scene = inner.scene || sc || scene; inner.begin(sc || scene); } },
      update: (t) => { if (inner) inner.update(t); },
      finish: () => { if (inner) inner.finish(); },
    }));
  }
  // fade out whatever of `ms` is on stage when the Anim begins
  const fadeOnStage = (scene, ms, runTime = 0.5) => lazy(scene, runTime, () => {
    const on = [...new Set(ms().filter((m) => m && m.scene))];
    return on.length ? E.AnimGroup(on.map((m) => (m.hide && m.parts ? m.hide() : E.FadeOut(m, { runTime })))) : null;
  });
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) {
      if (sizeCache.size > 800) sizeCache.clear();
      sizeCache.set(key, content ? W.measure(content, { tex: true, size }) : { w: 0, h: 0 });
    }
    return sizeCache.get(key);
  };
  const textCache = new Map();
  const measureText = (content, size) => {
    const key = size + '|' + content;
    if (!textCache.has(key)) { if (textCache.size > 400) textCache.clear(); textCache.set(key, W.measure(content, { size })); }
    return textCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const tex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const plain = (s) => String(s).replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}$^_]/g, '').replace(/\s+/g, ' ').trim();
  const boxOf = (pts, pad) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  const hudRegion = (scene, r, pad = 0) => {
    const a = scene.cam.toWorld([r.x, r.y + r.h]), b = scene.cam.toWorld([r.x + r.w, r.y]);
    return [Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad];
  };
  const rectPts = (r) => [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
  const area = (scene) => { const b = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 }, S = scene.size; return { b, S, left: b.left, right: S.w - b.right, top: b.top, bottom: S.h - b.bottom, w: S.w - b.left - b.right }; };
  // an AN.arc whose show / hide / flash Anims carry their scene (so finish() works on an Anim never played)
  const ownArc = (scene, m) => { for (const k of ['show', 'hide', 'flash']) { const f = m[k]; m[k] = (...a) => own(scene, f(...a)); } return m; };

  // ------------------------------------------------------------ CH11.handle
  function handle(scene, p0, o = {}) {
    const st = Object.assign({ id: 'h', label: '', labelDir: 'auto', project: null, bounds: null, snap: null, keyStep: null, value: (p) => p, valueText: null, onChange: null, onRelease: null, z: 20 }, o);
    const proj = st.project, byParam = !!(proj && proj.param && proj.at);
    const H = { id: st.id, locked: false, releases: [], onChange: null };
    const listeners = { change: [], release: [] };
    const fit = (q) => {
      let p = pt(q).slice();
      if (st.bounds) { const [x0, y0, x1, y1] = st.bounds; p = [clamp(p[0], x0, x1), clamp(p[1], y0, y1)]; }
      if (proj) return byParam ? proj.param(p) : cleanPt(proj(p));
      if (st.snap) {
        const [x0, y0, x1, y1] = st.bounds || [-Infinity, -Infinity, Infinity, Infinity];
        p = [snapIn(p[0], st.snap, x0, x1), snapIn(p[1], st.snap, y0, y1)];
      }
      return cleanPt(p);
    };
    let state = fit(p0);                       // the projection's param, or the point
    H.p = () => (byParam ? proj.at(state) : state.slice());
    H.value = () => st.value(H.p());
    H.draft = () => ({ p: H.p(), value: H.value() });
    const vtext = (p) => (st.valueText ? String(st.valueText(p)) : `${CH11.num(p[0])}, ${CH11.num(p[1])}`);

    const ring = new E.Dot(H.p(), { r: 14, style: { fill: 'none', stroke: '#ffffff', width: 1.5, opacity: 0 }, z: st.z + 1 });
    const dotM = new E.Dot(H.p(), { r: 8, style: { fill: '#ffffff', stroke: '#000000', width: 2.5 }, z: st.z + 2 });
    const aria = st.label ? `Drag ${plain(st.label)}` : 'Drag the point';
    const hit = new E.Dot(H.p(), { r: 22, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: st.z + 3,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': aria, 'data-handle': st.id, 'aria-valuetext': vtext(H.p()) } });
    for (const m of [ring, dotM, hit]) m.addUpdater(() => { m.p = H.p(); });
    let label = null;
    if (st.label) {
      label = new E.Label(tex(String(st.label)), { at: H.p, size: 19, color: WHITE, z: st.z + 4 });
      label.addUpdater(() => {
        const d = st.labelDir === 'auto' ? (proj && proj.away ? proj.away(H.p()) : 45) : (typeof st.labelDir === 'function' ? st.labelDir() : st.labelDir);
        const h = d * RAD, ux = Math.cos(h), uy = Math.sin(h);
        const m = measureTex(label.content, label.size * ui(scene)), off = 16 * ui(scene) + half(m, ux, uy);
        label.dx = ux * off; label.dy = -uy * off;
      });
    }
    H.mobs = [ring, dotM, hit, label].filter(Boolean);
    scene.add(...H.mobs);
    hit.el.style.cursor = 'grab';
    hit.el.style.touchAction = 'none';

    const emit = (kind) => {
      const ev = H.draft();
      for (const f of listeners[kind]) f(ev);
      if (kind === 'change') { if (st.onChange) st.onChange(ev); if (H.onChange) H.onChange(ev); }
      if (kind === 'release' && st.onRelease) st.onRelease(ev);
    };
    const same = (a, b) => (byParam ? Math.abs(a - b) < 1e-12 : Math.abs(a[0] - b[0]) < 1e-12 && Math.abs(a[1] - b[1]) < 1e-12);
    let movedSinceGrab = false;
    const place = (q, fire = true) => {
      const next = fit(q);
      if (same(next, state)) return false;
      state = next;
      movedSinceGrab = true;
      hit.el.setAttribute('aria-valuetext', vtext(H.p()));
      scene.requestRender();
      if (fire) emit('change');
      return true;
    };
    const release = () => {
      H.releases.push(Object.assign(H.draft(), { moved: movedSinceGrab }));
      movedSinceGrab = false;
      emit('release');
    };
    H.on = (kind, fn) => {
      if (typeof kind === 'function') { fn = kind; kind = 'change'; }
      if (!listeners[kind]) throw new Error(`CH11.handle: no event "${kind}"`);
      listeners[kind].push(fn);
      return H;
    };
    H.setDraft = (q) => {
      if (q === undefined || q === null) return H;
      state = fit(q);
      hit.el.setAttribute('aria-valuetext', vtext(H.p()));
      scene.requestRender();
      emit('change');
      return H;
    };
    const pressParts = () => [dotM.el, ring.el];
    const press = () => { if (root.KEY && dotM.el) KEY.down(pressParts(), 3 * ui(scene)); };
    const unpress = () => { if (root.KEY && dotM.el) KEY.up(pressParts()); };
    let grab = null;                           // pointer offset from the handle, in px
    W.draggable(hit.el, {
      start: (e) => {
        if (H.locked) { grab = null; return; }
        const q = scene.cam.toScreen(H.p()), m = W.local(scene, e);
        grab = [q[0] - m[0], q[1] - m[1]];
        movedSinceGrab = false;
        hit.el.style.cursor = 'grabbing';
        press();
      },
      move: (e) => {
        if (!grab || H.locked) return;
        const m = W.local(scene, e);
        place(scene.cam.toWorld([m[0] + grab[0], m[1] + grab[1]]));
      },
      end: () => {
        if (!grab) return;
        grab = null;
        hit.el.style.cursor = H.locked ? '' : 'grab';
        unpress();
        release();
      },
    });
    hit.el.addEventListener('focus', () => { if (hit.el.matches(':focus-visible')) ring.set({ opacity: 1 }); });
    hit.el.addEventListener('blur', () => ring.set({ opacity: 0 }));
    const KEYS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    let keyHeld = false;
    hit.el.addEventListener('keydown', (e) => {
      if (H.locked || !KEYS[e.key]) return;
      e.preventDefault(); e.stopPropagation();
      const v = KEYS[e.key], plus = e.key === 'ArrowRight' || e.key === 'ArrowUp';
      const base = st.keyStep ?? (proj && proj.snapWorld && proj.snapWorld() > 0 ? proj.snapWorld() : (!proj && st.snap) || 0.1);
      const stepW = base * (e.shiftKey ? 5 : 1);
      let d = v;
      if (proj && proj.tangent) {
        const t = proj.tangent(H.p()), c = dot(v, t);
        const sgn = Math.abs(c) >= 0.3 ? Math.sign(c) : plus ? 1 : -1;
        d = [t[0] * sgn, t[1] * sgn];
      }
      if (!keyHeld) { keyHeld = true; movedSinceGrab = false; press(); }
      const p = H.p();
      for (let k = 1; k <= 40; k++) if (place([p[0] + d[0] * stepW * k, p[1] + d[1] * stepW * k])) break;
    });
    hit.el.addEventListener('keyup', (e) => {
      if (!KEYS[e.key] || !keyHeld) return;
      keyHeld = false;
      unpress();
      release();
    });
    H.lock = () => { H.locked = true; hit.set({ hit: false }); hit.el.setAttribute('tabindex', -1); hit.el.style.cursor = ''; ring.set({ opacity: 0 }); if (grab) { grab = null; unpress(); } return H; };
    H.unlock = () => { H.locked = false; hit.set({ hit: 'all' }); hit.el.setAttribute('tabindex', 0); hit.el.style.cursor = 'grab'; return H; };
    H.show = (so = {}) => {
      const rt = so.runTime ?? 0.5;
      return own(scene, E.AnimGroup([E.Create(ring, { runTime: rt }), E.Create(dotM, { runTime: rt }), E.Create(hit, { runTime: rt }), label && E.Write(label, { runTime: 0.5 })]));
    };
    H.hide = () => fadeOnStage(scene, () => H.mobs, 0.4);
    H.flash = () => own(scene, E.AnimGroup([E.Indicate(dotM, { scale: 1.6, runTime: 0.8 }), label && E.Indicate(label, { scale: 1.2, runTime: 0.8 })]));
    H.region = (pad = 0.4) => { const p = H.p(); return [p[0] - pad, p[1] - pad, p[0] + pad, p[1] + pad]; };
    H.destroy = () => { scene.remove(...H.mobs); };
    return H;
  }
  CH11.handle = handle;

  // ------------------------------------------------------------ CH11.right
  const SIDES = { BC: ['B', 'C'], CA: ['C', 'A'], AB: ['A', 'B'] };
  const sideKey = (id) => {
    const s = String(id);
    if (SIDES[s]) return s;
    const r = s.split('').reverse().join('');
    if (SIDES[r]) return r;
    throw new Error(`CH11.right: no side "${id}" (BC, CA or AB)`);
  };
  // the sides opposite and adjacent to the acute angle at A or B
  const ROLE_SIDES = { A: { opposite: 'BC', adjacent: 'CA', hypotenuse: 'AB' }, B: { opposite: 'CA', adjacent: 'BC', hypotenuse: 'AB' } };
  function right(scene, spec = {}, o = {}) {
    for (const k of ['A', 'B', 'C']) if (!spec[k]) throw new Error(`CH11.right: no point ${k}`);
    const st = Object.assign({ names: {}, sides: {}, color: WHITE, width: 2, size: 20, square: true, z: 5 }, o);
    const names = st.names === false ? null : Object.assign({ A: 'A', B: 'B', C: 'C' }, st.names || {});
    const sideOpts = {};
    for (const key in st.sides) sideOpts[sideKey(key)] = st.sides[key] || {};
    let fixed = null;                          // the vertices once morphTo has run
    const cur = (id) => (fixed ? fixed[id] : pt(spec[id]));
    const T = {};
    const vid = (id) => { if (id !== 'A' && id !== 'B' && id !== 'C') throw new Error(`CH11.right: no vertex "${id}"`); return id; };
    T.pts = () => ({ A: cur('A').slice(), B: cur('B').slice(), C: cur('C').slice() });
    T.pt = (id) => { vid(id); return () => cur(id); };
    const centroid = () => { const a = cur('A'), b = cur('B'), c = cur('C'); return [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; };
    const others = (id) => ['A', 'B', 'C'].filter((k) => k !== id);
    T.angle = (id) => {
      const [p, q] = others(vid(id)), V = cur(id), u = sub(cur(p), V), w = sub(cur(q), V);
      return Math.acos(clamp(dot(u, w) / ((len(u) * len(w)) || 1), -1, 1)) / RAD;
    };
    const labelSize = Math.round(st.size * 0.85);
    const segs = {};
    for (const key of Object.keys(SIDES)) {
      const so = sideOpts[key] || {}, [p, q] = SIDES[key], P = () => cur(p), Q = () => cur(q);
      const S = CH5.seg(scene, P, Q, { id: key, color: so.color || st.color, width: st.width, dash: so.dash || null, z: st.z, label: so.label || '', side: so.labelSide ?? 'auto', away: centroid, size: labelSize });
      if (so.ticks) S.ticks = CH5.ticks(scene, P, Q, so.ticks, { color: so.color || st.color });
      S._P = P; S._Q = Q;
      segs[key] = S;
    }
    const sideList = () => Object.values(segs);
    T.side = (id) => segs[sideKey(id)];
    // a direction pointing out of the triangle at a vertex: the outer bisector
    const outward = (id) => {
      const V = cur(id), [p, q] = others(id), a = unitv(sub(cur(p), V)), b = unitv(sub(cur(q), V)), m = [-(a[0] + b[0]), -(a[1] + b[1])];
      const d = len(m) > 1e-6 ? m : sub(V, centroid());
      return Math.atan2(d[1], d[0]);
    };
    const nameLabs = [];
    if (names) {
      for (const id of ['A', 'B', 'C']) {
        if (names[id] === false || names[id] === '' || names[id] == null) continue;
        const lab = new E.Label(tex(String(names[id])), { at: () => cur(id), size: st.size, color: st.color, z: st.z + 3 });
        lab.addUpdater(() => {
          const h = outward(id), ux = Math.cos(h), uy = Math.sin(h);
          const m = measureTex(lab.content, lab.size * ui(scene)), off = 10 * ui(scene) + half(m, ux, uy);
          lab.dx = ux * off; lab.dy = -uy * off;
        });
        nameLabs.push(lab);
      }
    }
    const square = st.square ? ownArc(scene, AN.arc(scene, () => cur('C'), () => cur('A'), () => cur('B'), { dir: 'short', right: 'auto', color: st.color, width: st.width, rpx: 24, z: st.z + 1 })) : null;
    const fillState = { color: null, opacity: 0.2 };
    const fillMob = new E.PathMob([cur('A'), cur('B'), cur('C')], { closed: true, stroke: 'none', width: 0, z: st.z - 1, style: { fill: st.color, fillOpacity: 0.2 } });
    fillMob.addUpdater(() => { fillMob.pts = [cur('A'), cur('B'), cur('C')]; });
    const marks = {};
    const attached = [];                       // altitude and role objects

    Object.defineProperty(T, 'mobs', {
      get: () => [...new Set([fillMob, ...sideList().flatMap((S) => S.mobs), ...nameLabs, square,
        ...Object.values(marks).flatMap((M) => M.mobs), ...attached.flatMap((x) => x.mobs)].filter(Boolean))],
    });
    T.show = (so = {}) => {
      const rt = so.runTime ?? 1;
      const draw = sideList().map((S) => E.AnimGroup([E.Create(S.line, { runTime: rt }), S.ticks && S.ticks.show()]));
      const steps = [E.LaggedStart(draw, { lagRatio: so.lag ?? 0.15 })];
      const second = [square && square.show(), ...nameLabs.map((l) => E.Write(l, { runTime: 0.6 }))].filter(Boolean);
      if (second.length) steps.push(E.AnimGroup(second));
      const third = sideList().filter((S) => S.label.content).map((S) => E.Write(S.label, { runTime: 0.6 }));
      if (third.length) steps.push(E.AnimGroup(third));
      return own(scene, E.Succession(steps));
    };
    // everything fades; AB's label goes back to its own row and the altitudes and role words count as hidden
    T.hide = () => andThen(fadeOnStage(scene, () => T.mobs), () => { setAbGap(GAP); for (const x of attached) x.off = true; });
    T.flash = () => {
      let base = null;
      return own(scene, new E.Anim({ runTime: 0.9, rateFunc: E.rate.thereAndBack }, {
        begin: () => { base = sideList().map((S) => ({ stroke: S.line.style.stroke, width: S.line.style.width })); },
        update: (a) => { sideList().forEach((S, k) => { S.line.style.stroke = E.lerpColor(base[k].stroke, '#ffffff', 0.6 * a); S.line.style.width = base[k].width + 1.5 * a; }); },
        finish: () => { sideList().forEach((S, k) => { S.line.style.stroke = base[k].stroke; S.line.style.width = base[k].width; }); },
      }));
    };
    T.fill = (color, fo = {}) => {
      let from = null, to = null;
      return own(scene, new E.Anim({ runTime: fo.runTime ?? 0.6 }, {
        begin: (sc) => {
          const on = !!fillMob.scene;
          from = { color: on ? fillMob.style.fill : (color || fillState.color || st.color), op: on ? fillMob.style.fillOpacity : 0 };
          to = { color: color || from.color, op: color ? (fo.opacity ?? 0.2) : 0 };
          fillState.color = color || null; if (color) fillState.opacity = to.op;
          if (!on && color) { fillMob.style.fill = from.color; fillMob.style.fillOpacity = 0; fillMob.style.opacity = 1; (sc || scene).add(fillMob); }
        },
        update: (a) => { fillMob.style.fill = E.lerpColor(from.color, to.color, a); fillMob.style.fillOpacity = lerp(from.op, to.op, a); },
        finish: () => {
          fillMob.style.fill = to.color; fillMob.style.fillOpacity = to.op;
          if (!color && fillMob.scene) fillMob.scene.remove(fillMob);
        },
      }));
    };
    T.setSide = (id, so = {}) => {
      const S = T.side(id), set = {};
      for (const k of ['color', 'label', 'dash']) if (so[k] !== undefined) set[k] = so[k];
      if (so.dash === null) set.dash = null;
      S.set(set);
      if (so.label !== undefined && !so.label && S.label.scene) scene.remove(S.label);
      if (so.ticks !== undefined || so.color !== undefined) {
        const color = so.color || S.line.style.stroke;
        if (S.ticks) S.ticks.set(Object.assign({ color }, so.ticks !== undefined ? { n: so.ticks } : {}));
        else if (so.ticks) {
          S.ticks = CH5.ticks(scene, S._P, S._Q, so.ticks, { color });
          if (S.line.scene && S.line.partial[1] >= 1) scene.add(S.ticks.mob);
        }
      }
      scene.requestRender();
      return S;
    };
    T.morphTo = (target, mo = {}) => {
      let from = null;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1.2 }, {
        begin: () => { from = T.pts(); },
        update: (a) => {
          const next = {};
          for (const k of ['A', 'B', 'C']) { const t = target[k] ? pt(target[k]) : from[k]; next[k] = [lerp(from[k][0], t[0], a), lerp(from[k][1], t[1], a)]; }
          fixed = next;
        },
        finish: () => { fixed = {}; for (const k of ['A', 'B', 'C']) fixed[k] = (target[k] ? pt(target[k]) : from[k]).slice(); scene.requestRender(); },
      }));
    };
    T.mark = (id, mo = {}) => {
      if (id !== 'A' && id !== 'B') throw new Error(`CH11.right: mark the angle at A or B, not "${id}"`);
      let M = marks[id];
      const ms = M ? M.st : { color: WHITE, arcs: 1, label: '', radius: 30 };
      for (const k of ['color', 'arcs', 'label', 'radius']) if (mo[k] !== undefined) ms[k] = mo[k];
      const [p, q] = others(id);
      const mk = (rpx, label) => ownArc(scene, AN.arc(scene, () => cur(id), () => cur(p), () => cur(q), { dir: 'short', right: false, color: ms.color, rpx, label, z: st.z + 2 }));
      if (!M) {
        M = marks[id] = { st: ms, arcs: [mk(ms.radius, ms.label || '')] };
        Object.defineProperty(M, 'mobs', { get: () => M.arcs.filter(Boolean) });
        M.show = () => own(scene, E.AnimGroup(M.arcs.filter(Boolean).map((m) => m.show())));
        M.hide = () => fadeOnStage(scene, () => M.mobs);
        M.flash = () => own(scene, E.AnimGroup(M.arcs.filter(Boolean).map((m) => m.flash())));
        M.deg = () => M.arcs[0].deg();
      } else {
        M.arcs[0].set({ color: ms.color, label: ms.label || '', rpx: ms.radius });
      }
      if (ms.arcs >= 2) {
        if (!M.arcs[1]) {
          M.arcs[1] = mk(ms.radius - 5, '');
          const a0 = M.arcs[0];
          if (a0.scene && a0.partial[1] >= 1) scene.add(M.arcs[1]);
        } else M.arcs[1].set({ color: ms.color, rpx: ms.radius - 5 });
      } else if (M.arcs[1]) {
        if (M.arcs[1].scene) scene.remove(M.arcs[1]);
        M.arcs.length = 1;
      }
      scene.requestRender();
      return M;
    };
    // AB's label drops to a second row while an altitude is on stage (under the row of x, y and the foot's name), when it
    // sits on the side away from C; gapRow is the gap in px for that row
    const GAP = 12, gapRow = GAP + Math.round(labelSize * 1.5);
    let abGap = GAP;
    const setAbGap = (g) => { abGap = g; segs.AB.set({ labelGap: g }); };
    const abAwayFromC = () => {
      const so = sideOpts.AB || {}, s = so.labelSide ?? 'auto';
      if (s === 'auto') return true;
      const A = cur('A'), B = cur('B'), u = unitv(sub(B, A)), nn = [-u[1], u[0]], m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      return s * dot(nn, sub(cur('C'), m)) < 0;
    };
    // an Anim that tweens AB's label gap to `to` (read when it begins) alongside the rest
    const abGapAnim = (to, runTime) => {
      let from = GAP, goal = GAP;
      return own(scene, new E.Anim({ runTime }, {
        begin: () => { from = abGap; goal = typeof to === 'function' ? to() : to; },
        update: (a) => setAbGap(lerp(from, goal, a)),
        finish: () => setAbGap(goal),
      }));
    };
    // run `inner` (an Anim) and then `after()` when it finishes, even when finished without being played
    const andThen = (inner, after) => own(scene, new E.Anim({ runTime: inner.runTime, rateFunc: E.rate.linear }, {
      begin: (sc) => { inner.scene = inner.scene || sc || scene; inner.begin(sc || scene); },
      update: (t) => inner.update(t),
      finish: () => { inner.finish(); after(); },
    }));
    T.altitude = (ao = {}) => {
      const so = (k) => ao[k] || {};
      const info = () => CH11.cut(cur('A'), cur('B'), cur('C'));
      const D = () => info().D;
      const C = () => cur('C'), Bp = () => cur('B'), Ap = () => cur('A');
      const seg = (p, q, s, away, extra) => CH5.seg(scene, p, q, Object.assign({ color: s.color || st.color, width: st.width, z: st.z + 1, label: s.label || '', side: s.labelSide ?? 'auto', away, size: labelSize }, extra));
      const nm = ao.name === undefined ? 'D' : ao.name;
      const name = nm ? new E.Label(tex(String(nm)), { at: D, size: st.size, color: st.color, z: st.z + 3 }) : null;
      // the foot's name: on the far side of AB from C, 8 px out (px offsets, y down, and its measured box)
      const nameOff = () => {
        let d = sub(D(), C());
        if (len(d) < 1e-9) { const ab = sub(Ap(), Bp()); d = [-ab[1], ab[0]]; if (dot(d, sub(centroid(), D())) > 0) d = [-d[0], -d[1]]; }
        const hd = Math.atan2(d[1], d[0]), ux = Math.cos(hd), uy = Math.sin(hd);
        const m = measureTex(name.content, name.size * ui(scene)), off = 8 * ui(scene) + half(m, ux, uy);
        return { dx: ux * off, dy: -uy * off, m };
      };
      // the name's box as a closed world polyline (with 2 px to spare), for the x and y labels to keep clear of
      const nameBox = () => {
        if (!name || !name.content) return [];
        const o = nameOff(), k = 1 / scene.cam.s, p = D(), cx = p[0] + o.dx * k, cy = p[1] - o.dy * k;
        const hw = (o.m.w / 2 + 2 * ui(scene)) * k, hh = (o.m.h / 2 + 2 * ui(scene)) * k;
        return [[[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy + hh], [cx - hw, cy + hh], [cx - hw, cy - hh]]];
      };
      // CD's label goes toward the longer piece of AB, the wider side of the altitude
      const wide = () => (dist(D(), Bp()) <= dist(D(), Ap()) ? Bp() : Ap());
      const h = seg(C, D, so('h'), wide);
      const x = seg(Bp, D, so('x'), C, { clear: nameBox, slideTo: 0 });   // BD, its label away from C, sliding toward B
      const y = seg(D, Ap, so('y'), C, { clear: nameBox, slideTo: 1 });   // DA, its label away from C, sliding toward A
      const toward = ao.markTo === 'B' ? Bp : Ap;
      const mark = ao.mark === false ? null : ownArc(scene, AN.arc(scene, D, C, toward, { dir: 'short', right: 'auto', color: st.color, width: st.width, rpx: 20, z: st.z + 2 }));
      if (name) name.addUpdater(() => { const o = nameOff(); name.dx = o.dx; name.dy = o.dy; });
      const Aobj = { D, info, h, x, y, mark, name, off: false };
      Object.defineProperty(Aobj, 'mobs', { get: () => [...h.mobs, ...x.mobs, ...y.mobs, mark, name].filter(Boolean) });
      Aobj.labels = () => [h.label, x.label, y.label, name].filter((l) => l && l.content);
      Aobj.show = (so2 = {}) => {
        const rt = so2.runTime ?? 0.8;
        const steps = [E.AnimGroup([E.Create(h.line, { runTime: rt }), abGapAnim(() => (abAwayFromC() ? gapRow : GAP), rt)])];
        const mid = [mark && mark.show(), name && E.Write(name, { runTime: 0.5 })].filter(Boolean);
        if (mid.length) steps.push(E.AnimGroup(mid));
        steps.push(E.AnimGroup([E.Create(x.line, { runTime: rt }), E.Create(y.line, { runTime: rt })]));
        const words = [h, x, y].filter((S) => S.label.content).map((S) => E.Write(S.label, { runTime: 0.6 }));
        if (words.length) steps.push(E.AnimGroup(words));
        Aobj.off = false;
        return own(scene, E.Succession(steps));
      };
      Aobj.hide = () => own(scene, E.AnimGroup([andThen(fadeOnStage(scene, () => Aobj.mobs), () => { Aobj.off = true; }), abGapAnim(GAP, 0.5)]));
      attached.push(Aobj);
      return Aobj;
    };
    T.roles = (id, ro = {}) => {
      if (!ROLE_SIDES[id]) throw new Error(`CH11.right: roles for the angle at A or B, not "${id}"`);
      const size = ro.size ?? 16;
      const st2 = { from: id, to: id, a: 1 };
      const words = {};
      // where a word sits beside a side: outside, beyond that side's own label
      const placeOn = (word, key, lab) => {
        const S = segs[key], P = S._P(), Q = S._Q(), mid = [(P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2];
        const u = unitv(sub(Q, P));
        let nn = [-u[1], u[0]];
        if (dot(nn, sub(centroid(), mid)) > 0) nn = [-nn[0], -nn[1]];
        const k = ui(scene), m = measureText(word, lab.size * k);
        let off = 12 * k;
        if (S.label.content) off += 2 * half(measureTex(S.label.content, S.label.size * k), nn[0], nn[1]) + 6 * k;
        off += half(m, nn[0], nn[1]);
        return { mid, dx: nn[0] * off, dy: -nn[1] * off };
      };
      for (const word of ['opposite', 'adjacent', 'hypotenuse']) {
        const lab = E.Text(word, { size, color: WHITE, z: st.z + 4 });
        const where = () => {
          const a = placeOn(word, ROLE_SIDES[st2.from][word], lab);
          if (st2.a >= 1 || st2.from === st2.to) return a;
          const b = placeOn(word, ROLE_SIDES[st2.to][word], lab), t = E.rate.smooth(st2.a);
          return { mid: [lerp(a.mid[0], b.mid[0], t), lerp(a.mid[1], b.mid[1], t)], dx: lerp(a.dx, b.dx, t), dy: lerp(a.dy, b.dy, t) };
        };
        lab.at = () => where().mid;
        lab.addUpdater(() => { const w = where(); lab.dx = w.dx; lab.dy = w.dy; });
        words[word] = lab;
      }
      const R = { words };
      Object.defineProperty(R, 'mobs', { get: () => Object.values(words) });
      R.id = () => (st2.a >= 1 ? st2.to : st2.from);
      R.off = false;
      // where each word would sit for the angle at A and at B (anchor in world units, offset and box in px), for region()
      R.boxes = () => {
        const out = [];
        for (const k of ['A', 'B']) {
          for (const word of ['opposite', 'adjacent', 'hypotenuse']) {
            const lab = words[word], w = placeOn(word, ROLE_SIDES[k][word], lab), m = measureText(word, lab.size * ui(scene));
            out.push({ p: w.mid, dx: w.dx, dy: w.dy, w: m.w, h: m.h });
          }
        }
        return out;
      };
      R.show = () => { R.off = false; return own(scene, E.LaggedStart(Object.values(words).map((l) => E.Write(l, { runTime: 0.6 })), { lagRatio: 0.2 })); };
      R.hide = () => andThen(fadeOnStage(scene, () => R.mobs), () => { R.off = true; });
      R.set = (other, so = {}) => {
        if (!ROLE_SIDES[other]) throw new Error(`CH11.right: roles for the angle at A or B, not "${other}"`);
        return own(scene, new E.Anim({ runTime: so.runTime ?? 1, rateFunc: E.rate.linear }, {
          begin: () => { st2.from = st2.a >= 1 ? st2.to : st2.from; st2.to = other; st2.a = 0; },
          update: (a) => { st2.a = a; },
          finish: () => { st2.from = other; st2.to = other; st2.a = 1; scene.requestRender(); },
        }));
      };
      attached.push(R);
      return R;
    };
    // the labels the figure shows or will show, each { p (world anchor), dx, dy (px offset, y down), w, h (px box) }: the names,
    // the side labels, and the labels and role words of each altitude and roles() made and not hidden since (both role layouts)
    const labelItems = () => {
      const live = attached.filter((x) => !x.off);
      const out = [];
      const add = (lab) => {
        for (const u of lab.updaters) u(lab, scene);
        if (!lab.content) return;
        const m = lab.isText ? measureText(lab.content, lab.size * ui(scene)) : measureTex(lab.content, lab.size * ui(scene));
        out.push({ p: (typeof lab.at === 'function' ? lab.at() : lab.at).slice(), dx: lab.dx, dy: lab.dy, w: m.w, h: m.h });
      };
      const keep = abGap, target = live.some((x) => x.labels) && abAwayFromC() ? gapRow : GAP;
      if (target !== keep) segs.AB.set({ labelGap: target });
      try {
        nameLabs.forEach(add);
        sideList().forEach((S) => add(S.label));
        for (const x of live) { if (x.labels) x.labels().forEach(add); if (x.boxes) out.push(...x.boxes()); }
      } finally { if (target !== keep) segs.AB.set({ labelGap: keep }); }
      return out;
    };
    // the corners plus pad, and every label's box plus 4 px, measured at the scale ctx.frame(region, { insets }) will give
    T.region = (pad = 0.6, ro = {}) => {
      const base = boxOf([cur('A'), cur('B'), cur('C')], pad);
      if (ro.labels === false) return base;
      const items = labelItems();
      if (!items.length) return base;
      const opts = scene.fitOpts ? scene.fitOpts({ insets: ro.insets }) : { insets: ro.insets || {} };
      const m = 4 * ui(scene);
      let box = base;
      for (let i = 0; i < 20; i++) {
        const s = scene.cam.fit(box, scene.size, opts).s, pts = [[base[0], base[1]], [base[2], base[3]]];
        for (const it of items) {
          const cx = it.p[0] + it.dx / s, cy = it.p[1] - it.dy / s, hw = (it.w / 2 + m) / s, hh = (it.h / 2 + m) / s;
          pts.push([cx - hw, cy - hh], [cx + hw, cy + hh]);
        }
        const next = boxOf(pts, 0), still = next.every((v, j) => Math.abs(v - box[j]) < 1e-4);
        box = next;
        if (still) break;
      }
      return box;
    };
    T.destroy = () => { scene.remove(...T.mobs); };
    return T;
  }
  CH11.right = right;

  // ------------------------------------------------------------ CH11.readout
  function readout(scene, rows, o = {}) {
    const st = Object.assign({ place: 'auto', size: 20, title: '' }, o);
    const R = {};
    const mkRec = (r) => ({ id: r.id, tex: r.tex ?? '', value: r.value, color: r.color || WHITE, dp: r.dp ?? 2, fixed: !!r.fixed, unit: r.unit || '', w: 0, h: 0, label: null, frame: null });
    const recs = (rows || []).map(mkRec);
    if (new Set(recs.map((r) => r.id)).size !== recs.length) throw new Error('CH11.readout: two rows share an id');
    const get = (id) => { const r = recs.find((x) => x.id === id); if (!r) throw new Error(`CH11.readout: no row "${id}"`); return r; };
    const unitTex = (u) => (u === '°' ? '^{\\circ}' : u && u.trim() ? `\\text{ ${u.trim()}}` : '');
    const valueTex = (r) => {
      const v = typeof r.value === 'function' ? r.value() : r.value;
      const s = typeof v === 'number' ? CH11.num(v, { dp: r.dp, fixed: r.fixed, tex: true }) : v == null ? '' : String(v);
      return s + (typeof v === 'number' ? unitTex(r.unit) : '');
    };
    const rowTex = (r) => (r.tex ? `${r.tex} = ${valueTex(r)}` : valueTex(r));
    const where = () => (st.place === 'auto' ? (scene.size.w >= 700 ? 'right' : 'top') : st.place);
    const title = st.title ? E.Text(st.title, { space: 'hud', at: () => layout().title, align: 'left', valign: 'top', size: st.size * 0.75, color: GRAY, z: 40 }) : null;
    // slot sizes only grow, so a changing value never shakes its neighbors
    const grow = (r) => { const m = measureTex(rowTex(r), st.size * ui(scene)); r.w = Math.max(r.w, m.w); r.h = Math.max(r.h, m.h); };
    const layout = () => {
      const u = ui(scene), A = area(scene), w = where(), gx = 22 * u, gy = 8 * u;
      for (const r of recs) grow(r);
      const tm = title ? measureText(st.title, st.size * 0.75 * u) : { w: 0, h: 0 }, th = tm.h, tw = tm.w;
      const pos = new Map();
      let box;
      if (w === 'right') {
        const colW = Math.max(tw, ...recs.map((r) => r.w));
        const x = A.right - colW, top0 = A.top + 8 * u;
        let y = top0 + (title ? th + gy : 0), bottom = top0 + th;
        for (const r of recs) { pos.set(r.id, [x, y]); bottom = Math.max(bottom, y + r.h); y += r.h + gy; }
        box = { x, y: top0, w: colW, h: bottom - top0 };
      } else {
        // rows side by side, wrapped into lines that fit the stage, centered
        const lines = [[]];
        let lw = 0;
        for (const r of recs) {
          const cur = lines[lines.length - 1];
          if (cur.length && lw + gx + r.w > A.w - 8 * u) { lines.push([r]); lw = r.w; } else { cur.push(r); lw += (cur.length > 1 ? gx : 0) + r.w; }
        }
        const lineH = lines.map((l) => Math.max(0, ...l.map((r) => r.h)));
        const total = (title ? th + gy : 0) + lineH.reduce((s, h) => s + h, 0) + gy * (lines.length - 1);
        const y0 = w === 'bottom' ? A.bottom - 6 * u - total : A.top + 6 * u;
        let y = y0 + (title ? th + gy : 0), maxW = tw;
        lines.forEach((l, k) => {
          const width = l.reduce((s, r, i) => s + (i ? gx : 0) + r.w, 0);
          maxW = Math.max(maxW, width);
          let x = A.left + (A.w - width) / 2;
          l.forEach((r, i) => { if (i) x += gx; pos.set(r.id, [x, y + (lineH[k] - r.h) / 2]); x += r.w; });
          y += lineH[k] + gy;
        });
        box = { x: A.left + (A.w - maxW) / 2, y: y0, w: maxW, h: total };
      }
      return { pos, box, where: w, title: [box.x, box.y] };
    };
    const rectOf = (r, L = layout()) => { const p = L.pos.get(r.id); return { x: p[0], y: p[1], w: r.w, h: r.h }; };
    for (const r of recs) {
      r.label = new E.Label(rowTex(r), { space: 'hud', at: () => layout().pos.get(r.id), align: 'left', valign: 'top', size: st.size, color: r.color, z: 40 });
      r.label.addUpdater(() => { const c = rowTex(r); if (c !== r.label.content) r.label.setContent(c); r.label.color = r.color; });
    }
    const frameFor = (r) => {
      const f = W.rectMob([0, 0, 1, 1], { stroke: TRUTH, width: 2, z: 39 });
      f.addUpdater(() => { const q = rectOf(r), p = 5 * ui(scene); f.pts = rectPts({ x: q.x - p, y: q.y - p, w: q.w + 2 * p, h: q.h + 2 * p }); f.style.opacity = r.label.style.opacity; });
      return f;
    };
    Object.defineProperty(R, 'mobs', { get: () => [title, ...recs.map((r) => r.label), ...recs.map((r) => r.frame)].filter(Boolean) });
    R.show = (so = {}) => {
      const rt = so.runTime ?? 0.6;
      const parts = [title, ...recs.map((r) => r.label)].filter(Boolean).map((m) => E.FadeIn(m, { runTime: rt }));
      return own(scene, E.AnimGroup([E.LaggedStart(parts, { lagRatio: 0.15 }), new E.Anim({ runTime: 0 }, {
        finish: () => { for (const r of recs) if (r.frame && !r.frame.scene) scene.add(r.frame); },
      })]));
    };
    R.hide = () => fadeOnStage(scene, () => R.mobs, 0.5);
    R.flash = (id) => own(scene, E.Indicate(get(id).label, { scale: 1.15, runTime: 0.8 }));
    R.mark = (id) => {
      const r = get(id);
      if (!r.frame) r.frame = frameFor(r);
      if (r.label.scene && !r.frame.scene) scene.add(r.frame);
      return R;
    };
    R.unmark = (id) => {
      const r = get(id);
      if (r.frame && r.frame.scene) scene.remove(r.frame);
      r.frame = null;
      return R;
    };
    R.rows = () => recs.map((r) => r.id);
    R.set = (id, so = {}) => {
      const r = get(id);
      for (const k of ['tex', 'color', 'value', 'dp', 'fixed', 'unit']) if (so[k] !== undefined) r[k] = so[k];
      if (so.tex !== undefined || so.unit !== undefined || so.dp !== undefined || so.fixed !== undefined) { r.w = 0; r.h = 0; }
      scene.requestRender();
      return R;
    };
    R.value = (id) => valueTex(get(id));
    R.rect = (id) => rectOf(get(id));
    R.inset = () => {
      const L = layout(), u = ui(scene), A = area(scene);
      if (L.where === 'right') return { right: A.right - L.box.x + 16 * u };
      if (L.where === 'bottom') return { bottom: A.bottom - L.box.y + 10 * u };
      return { top: L.box.y + L.box.h - A.top + 10 * u };
    };
    R.region = (pad = 0) => hudRegion(scene, layout().box, pad);
    R.destroy = () => { scene.remove(...R.mobs); };
    return R;
  }
  CH11.readout = readout;

  // ------------------------------------------------------------ CH11.eqs
  function eqs(scene, o = {}) {
    const st = Object.assign({ place: 'auto', size: 26, gap: 10, maxNarrow: 4, align: 'left', width: 300 }, o);
    const Q = {};
    const slots = [];                         // { id, label, note, live, gone, leaving, k (row height factor), x, y, h, px }
    let count = 0;
    const where = () => (st.place === 'auto' ? (scene.size.w >= 700 ? 'right' : 'top') : st.place);
    const get = (id) => { const s = slots.find((x) => x.id === id); if (!s) throw new Error(`CH11.eqs: no line "${id}"`); return s; };
    const column = () => {
      const u = ui(scene), A = area(scene), w = where();
      if (w === 'right') { const colW = Math.min(st.width * u, A.w * 0.45); return { x0: A.right - colW, colW, w }; }
      return { x0: A.left + 8 * u, colW: A.w - 16 * u, w };
    };
    const indent = () => 14 * ui(scene);
    const layout = () => {
      const u = ui(scene), A = area(scene), C = column(), gap = st.gap * u;
      const vis = slots.filter((s) => s.live && !s.gone);
      for (const s of vis) {
        const base = (s.note ? 0.7 : 1) * st.size * u, room = C.colW - (s.note ? indent() : 0);
        const m = measureTex(s.label.content, base), f = m.w > room ? room / m.w : 1;
        s.px = base * f; s.h = m.h * f;
      }
      const total = vis.reduce((t, s) => t + (s.h + gap) * s.k, 0) - (vis.length ? gap * vis[vis.length - 1].k : 0);
      let y = C.w === 'bottom' ? A.bottom - 8 * u - total : A.top + 8 * u;
      const y0 = y;
      for (const s of vis) {
        s.y = y; y += (s.h + gap) * s.k;
        const ind = s.note ? indent() : 0;
        s.x = st.align === 'right' ? C.x0 + C.colW : st.align === 'center' ? C.x0 + C.colW / 2 : C.x0 + ind;
      }
      return { x0: C.x0, colW: C.colW, y0, h: Math.max(0, total), where: C.w };
    };
    const align = st.align === 'right' || st.align === 'center' ? st.align : 'left';
    const makeLabel = (s, content, color, size) => {
      const lab = new E.Label(content, { space: 'hud', at: () => { layout(); return [s.x, s.y]; }, align, valign: 'top', size, color, z: 40 });
      lab.addUpdater(() => { if (s.label !== lab) return; layout(); if (s.px) lab.size = s.px / ui(scene); });
      return lab;
    };
    // freeze a label where it is now (it leaves the column's flow)
    const freeze = (lab) => { if (typeof lab.at === 'function') { const p = lab.at(); lab.at = [p[0], p[1]]; } };
    const newSlot = (id, note) => {
      if (id !== undefined && slots.some((s) => s.id === id)) throw new Error(`CH11.eqs: line "${id}" exists`);
      return { id: id ?? `l${++count}`, label: null, note, live: false, gone: false, leaving: false, k: 1, x: 0, y: 0, h: 0, px: 0 };
    };
    // rows leaving the stage off the wide column: only the last maxNarrow stay
    const overflow = () => {
      if (where() === 'right') return [];
      const vis = slots.filter((s) => s.live && !s.gone && !s.leaving);
      return vis.slice(0, Math.max(0, vis.length - st.maxNarrow));
    };
    // fade a set of slots out while their rows collapse; they leave the flow at the end
    const leave = (ss, runTime, drop) => {
      for (const s of ss) { s.leaving = true; freeze(s.label); }
      return [
        ...ss.filter((s) => s.label.scene).map((s) => E.FadeOut(s.label, { runTime })),
        new E.Anim({ runTime }, {
          update: (a) => { for (const s of ss) s.k = 1 - a; },
          finish: () => {
            for (const s of ss) {
              s.k = 0; s.leaving = false;
              if (s.label.scene) s.label.scene.remove(s.label);
              if (drop) { const i = slots.indexOf(s); if (i >= 0) slots.splice(i, 1); } else s.gone = true;
            }
          },
        }),
      ];
    };
    const write = (s, runTime) => lazy(scene, runTime, () => {
      s.live = true;
      const out = overflow();
      return E.AnimGroup([E.Write(s.label, { runTime }), ...leave(out, Math.min(runTime, 0.6), false)]);
    });
    Q.add = (content, ao = {}) => {
      const s = newSlot(ao.id, false);
      s.label = makeLabel(s, content, ao.color || WHITE, st.size);
      slots.push(s);
      return { label: s.label, anim: write(s, ao.runTime ?? 0.8) };
    };
    Q.note = (content, no = {}) => {
      const s = newSlot(no.id, true);
      s.label = makeLabel(s, content, no.color || GRAY, st.size * 0.7);
      let i = slots.length;
      if (no.near !== undefined) { i = slots.indexOf(get(no.near)) + 1; while (i < slots.length && slots[i].note) i++; }
      slots.splice(i, 0, s);
      return { label: s.label, anim: write(s, no.runTime ?? 0.6) };
    };
    Q.line = (id) => get(id).label;
    Q.replace = (id, content, ro = {}) => {
      const s = get(id), rt = ro.runTime ?? 1.2;
      return lazy(scene, rt, () => {
        const from = s.label;
        const nl = makeLabel(s, content, ro.color || from.color, from.size);
        freeze(from);
        s.label = nl; s.live = true;
        const extra = (ro.extra || []).map((e) => (typeof e === 'string' ? get(e).label : e)).filter(Boolean);
        return E.TransformMatchingTex(from, nl, { extra, key: ro.key || [], runTime: rt });
      });
    };
    Q.merge = (ids, content, mo = {}) => {
      if (!ids || !ids.length) throw new Error('CH11.eqs.merge: no lines');
      const rt = mo.runTime ?? 1.2, nid = mo.id ?? ids[0];
      ids.forEach(get);
      if (nid !== ids[0] && slots.some((s) => s.id === nid)) throw new Error(`CH11.eqs: line "${nid}" exists`);
      return lazy(scene, rt, () => {
        const ss = ids.map(get), first = ss[0], rest = ss.slice(1);
        const from = first.label;
        const nl = makeLabel(first, content, mo.color || from.color, from.size);
        freeze(from);
        first.label = nl; first.id = nid; first.live = true;
        const extra = rest.map((s) => s.label).filter((l) => l.scene);
        return E.AnimGroup([E.TransformMatchingTex(from, nl, { extra, runTime: rt }), ...leave(rest, rt, true)]);
      });
    };
    Q.remove = (id) => lazy(scene, 0.6, () => E.AnimGroup(leave([get(id)], 0.6, true)));
    Q.clear = () => lazy(scene, 0.6, () => (slots.length ? E.AnimGroup(leave(slots.slice(), 0.6, true)) : null));
    Q.rows = () => slots.map((s) => s.id);
    Q.rect = (id) => {
      const s = get(id);
      layout();
      const el = s.label.el;
      if (!el || !s.label.scene) return { x: s.x, y: s.y, w: 0, h: s.h };
      const r = el.getBoundingClientRect(), L = scene.labels.getBoundingClientRect();
      return { x: r.left - L.left, y: r.top - L.top, w: r.width, h: r.height };
    };
    Q.inset = () => {
      const L = layout(), u = ui(scene), A = area(scene);
      if (L.where === 'right') return { right: A.right - L.x0 + 16 * u };
      const sample = measureTex('\\tfrac{a}{c} = 1', st.size * u).h;
      const n = Math.min(st.maxNarrow, 4);
      const reserve = Math.max(L.h, n * sample + (n - 1) * st.gap * u);
      if (L.where === 'bottom') return { bottom: reserve + 16 * u };
      return { top: reserve + 16 * u };
    };
    Q.region = (pad = 0) => { const L = layout(); return hudRegion(scene, { x: L.x0, y: L.y0, w: L.colW, h: Math.max(1, L.h) }, pad); };
    Object.defineProperty(Q, 'mobs', { get: () => slots.map((s) => s.label).filter(Boolean) });
    return Q;
  }
  CH11.eqs = eqs;

  // ------------------------------------------------------------ CH11.table
  const KIND_TEX = { sin: '\\sin', cos: '\\cos', tan: '\\tan' };
  function table(scene, o = {}) {
    const st = Object.assign({ kinds: ['tan'], from: 1, to: 89, dp: 3, place: 'auto', size: 18, rowsShown: 9 }, o);
    const kinds = st.kinds;
    if (!Array.isArray(kinds) || !kinds.length || !kinds.every(isKind) || new Set(kinds).size !== kinds.length) throw new Error(`CH11.table: kinds ${JSON.stringify(kinds)} (any of sin, cos, tan)`);
    if (!Number.isInteger(st.from) || !Number.isInteger(st.to) || st.from < 1 || st.to > 89 || st.from > st.to) throw new Error(`CH11.table: rows ${st.from} to ${st.to} (whole degrees from 1 to 89)`);
    const N = st.to - st.from + 1;
    const T = {};
    const where = () => (st.place === 'auto' ? (scene.size.w >= 700 ? 'right' : 'top') : st.place);
    const shown = () => Math.max(1, Math.min(N, where() === 'right' ? st.rowsShown : Math.min(st.rowsShown, 5)));
    const val = (kind, d) => CH11.num(CH11.ratio(kind, d, st.dp), { dp: st.dp, fixed: true });
    const widest = {};
    for (const k of kinds) { let w = ''; for (let d = st.from; d <= st.to; d++) { const s = val(k, d); if (s.length > w.length) w = s; } widest[k] = w; }
    const idxOf = (deg) => {
      if (!Number.isInteger(deg) || deg < st.from || deg > st.to) throw new Error(`CH11.table: no row for ${deg} degrees`);
      return deg - st.from;
    };
    const kindOk = (k) => { if (!kinds.includes(k)) throw new Error(`CH11.table: no column "${k}"`); return k; };
    let top = 0;                               // row index at the top of the window (fractional while it scrolls)
    let live = false;                          // the table is on stage
    let vis = 0;                               // the whole table's visibility (show / hide)
    const layout = () => {
      const u = ui(scene), A = area(scene), px = st.size * u;
      const pad = 10 * u, gapC = 18 * u;
      const wAng = Math.max(measureTex(`${st.to}^{\\circ}`, px).w, measureText('angle', px).w);
      const wK = kinds.map((k) => Math.max(measureTex(KIND_TEX[k], px).w, measureTex(widest[k], px).w));
      const rowH = Math.round(px * 1.5), headH = Math.round(px * 1.7), n = shown();
      const w = pad * 2 + wAng + wK.reduce((s, x) => s + gapC + x, 0), h = headH + n * rowH + pad * 0.6;
      const wh = where();
      const x = wh === 'right' ? A.right - w : A.left + (A.w - w) / 2;
      const y = wh === 'right' ? A.top + 8 * u : wh === 'bottom' ? A.bottom - 6 * u - h : A.top + 6 * u;
      const cols = [x + pad + wAng];
      wK.forEach((cw, i) => cols.push(cols[i] + gapC + cw));
      return { x, y, w, h, rowH, headH, cols, wAng, wK, gapC, pad, y0: y + headH, n, where: wh };
    };
    const rowY = (i, L = layout()) => L.y0 + (i - top + 0.5) * L.rowH;
    // how much of row i shows in the window (1 inside, fading over half a row at either edge)
    const rowVis = (i, L = layout()) => { const rel = i - top; return clamp(Math.min(rel, L.n - 1 - rel) * 2 + 1, 0, 1); };
    const frame = W.rectMob([0, 0, 1, 1], { stroke: GRAY, width: 1.5, z: 38 });
    frame.addUpdater(() => { const L = layout(); frame.pts = rectPts({ x: L.x, y: L.y, w: L.w, h: L.h }); frame.style.opacity = vis; });
    const rule = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: GRAY, width: 1.5, z: 38, cap: 'butt' });
    rule.addUpdater(() => { const L = layout(); rule.pts = [[L.x, L.y0], [L.x + L.w, L.y0]]; rule.style.opacity = vis; });
    const divider = new E.PathMob([[0, 0], [0, 1]], { space: 'hud', stroke: GRAY, width: 1.5, z: 38, cap: 'butt' });
    divider.addUpdater(() => { const L = layout(), xd = L.cols[0] + L.gapC / 2; divider.pts = [[xd, L.y], [xd, L.y + L.h]]; divider.style.opacity = vis; });
    const head = [E.Text('angle', { space: 'hud', align: 'right', size: st.size, color: WHITE, z: 40 }),
      ...kinds.map((k) => new E.Label(KIND_TEX[k], { space: 'hud', align: 'right', size: st.size, color: WHITE, z: 40 }))];
    head.forEach((lab, c) => {
      lab.at = () => { const L = layout(); return [L.cols[c], L.y + L.headH / 2]; };
      lab.addUpdater(() => { lab.style.opacity = vis; });
    });
    const rows = new Map();                    // index -> { ang, cells: { kind: Label } }
    const rowOf = (i) => {
      if (rows.has(i)) return rows.get(i);
      const d = st.from + i;
      // z grows with the row, so the rows sit in order in the page however they came on stage
      const mk = (content, c) => {
        const lab = new E.Label(content, { space: 'hud', align: 'right', size: st.size, color: WHITE, z: 40 + 0.001 * (i + 1) });
        lab.at = () => { const L = layout(); return [L.cols[c], rowY(i, L)]; };
        lab.addUpdater(() => { lab.style.opacity = vis * rowVis(i); });
        return lab;
      };
      const R = { ang: mk(`${d}^{\\circ}`, 0), cells: {} };
      kinds.forEach((k, c) => { R.cells[k] = mk(val(k, d), c + 1); });
      rows.set(i, R);
      return R;
    };
    const rowMobs = (R) => [R.ang, ...Object.values(R.cells)];
    let hl = null;                             // { mob, i, kind }
    const hlRect = (i, kind, L = layout()) => {
      const y = rowY(i, L) - L.rowH / 2;
      if (!kind) return { x: L.x + 3 * ui(scene), y, w: L.w - 6 * ui(scene), h: L.rowH };
      const c = kinds.indexOf(kind) + 1, r = L.cols[c], wc = L.wK[c - 1];
      return { x: r - wc - 6 * ui(scene), y, w: wc + 12 * ui(scene), h: L.rowH };
    };
    // put the rows in the window on stage and take the others off (only from an Anim, never while the scene draws)
    const sync = () => {
      if (!live) return;
      const L = layout();
      const want = new Set();
      for (let i = Math.max(0, Math.floor(top)); i <= Math.min(N - 1, Math.ceil(top + L.n)); i++) if (rowVis(i, L) > 0) want.add(i);
      for (const [i, R] of rows) if (!want.has(i)) for (const m of rowMobs(R)) if (m.scene) scene.remove(m);
      for (const i of want) for (const m of rowMobs(rowOf(i))) if (!m.scene) scene.add(m);
      if (hl && !hl.mob.scene) scene.add(hl.mob);
      scene.requestRender();
    };
    const fixed = () => [frame, rule, divider, ...head];
    Object.defineProperty(T, 'mobs', { get: () => [...fixed(), ...[...rows.values()].flatMap(rowMobs).filter((m) => m.scene), hl && hl.mob].filter(Boolean) });
    T.show = (so = {}) => own(scene, new E.Anim({ runTime: so.runTime ?? 0.6 }, {
      begin: () => {
        live = true; vis = 0;
        for (const m of fixed()) if (!m.scene) scene.add(m);
        sync();
      },
      update: (a) => { vis = a; },
      finish: () => { vis = 1; scene.requestRender(); },
    }));
    T.hide = () => {
      let v0 = 1;
      return own(scene, new E.Anim({ runTime: 0.5 }, {
        begin: () => { v0 = vis; },
        update: (a) => { vis = v0 * (1 - a); },
        finish: () => { vis = 0; live = false; for (const m of T.mobs) if (m.scene) scene.remove(m); },
      }));
    };
    T.scrollTo = (deg, so = {}) => {
      const i = idxOf(deg);
      let from = 0, to = 0;
      return own(scene, new E.Anim({ runTime: so.runTime ?? 0.8 }, {
        begin: () => { const n = layout().n; from = top; to = clamp(Math.round(i - (n - 1) / 2), 0, Math.max(0, N - n)); },
        update: (a) => { top = lerp(from, to, a); sync(); },
        finish: () => { top = to; sync(); },
      }));
    };
    T.highlight = (deg, ho = {}) => {
      const i = idxOf(deg), kind = ho.kind ? kindOk(ho.kind) : null;
      return own(scene, new E.Anim({ runTime: ho.runTime ?? 0.6 }, {
        begin: () => {
          if (hl && hl.mob.scene) scene.remove(hl.mob);
          const mob = W.rectMob([0, 0, 1, 1], { stroke: TRUTH, width: 2.5, z: 39 });
          mob.addUpdater(() => { mob.pts = rectPts(hlRect(i, kind)); mob.style.opacity = vis * rowVis(i); });
          hl = { mob, i, kind };
          mob.partial = [0, 0];
          if (live) scene.add(mob);
        },
        update: (a) => { hl.mob.partial = [0, a]; },
        finish: () => { hl.mob.partial = [0, 1]; scene.requestRender(); },
      }));
    };
    T.unhighlight = () => { if (hl && hl.mob.scene) scene.remove(hl.mob); hl = null; scene.requestRender(); return T; };
    T.value = (kind, deg) => { kindOk(kind); idxOf(deg); return val(kind, deg); };
    T.cell = (kind, deg) => rowOf(idxOf(deg)).cells[kindOk(kind)];
    T.rowRect = (deg) => hlRect(idxOf(deg), null);
    T.top = () => st.from + Math.round(top);
    T.inset = () => {
      const L = layout(), u = ui(scene), A = area(scene);
      if (L.where === 'right') return { right: A.right - L.x + 16 * u };
      if (L.where === 'bottom') return { bottom: A.bottom - L.y + 10 * u };
      return { top: L.y + L.h - A.top + 10 * u };
    };
    T.region = (pad = 0) => { const L = layout(); return hudRegion(scene, { x: L.x, y: L.y, w: L.w, h: L.h }, pad); };
    T.destroy = () => { live = false; scene.remove(...T.mobs); };
    return T;
  }
  CH11.table = table;

  root.CH11 = CH11;
  if (typeof module !== 'undefined' && module.exports) module.exports = CH11;
})(typeof window !== 'undefined' ? window : globalThis);

