// Chapter 10 figures: window.CH10. Loaded after ch5.js (it uses CH5.seg, CH5.ticks, AN.arc, W.measure, W.draggable, KEY).
// The pure helpers (frac, ratioTex, num, split, foot, sim, motion, onSegment, onRay, onCircle) also load in Node (module.exports).
//
// FINAL API
//   World units, y up. Headings are degrees counterclockwise from +x. Sizes in px are CSS px x scene.uiScale.
//   A point argument is [x, y] or a function returning [x, y]; mobs built from function points re-read them every frame.
//   Every method that animates returns an engine Anim whose finish() sets the exact final state, even on an Anim that was never
//   played (instant replay, rebuilds). A hide() made before its mobs are on stage still removes them when it runs (hide, remove
//   and clear look at what is on stage when they begin).
//   Default colors are white #FFFFFF and gray #888888; the lesson passes every quantity color. CH10 never picks yellow, blue,
//   green or red itself; the one exception is readout.mark(id), a truth-blue #58C4DD frame. Every object has mobs (an array)
//   and region(pad) -> [x0, y0, x1, y1] in world units; HUD objects (readout, eqs, card) also have inset() -> { right } |
//   { top } | { bottom } in px, for ctx.frame(region, { insets }). Only CH10.handle takes pointer events and emits events.
//
//   Pure helpers
//   CH10.frac(n, d) -> { n, d, tex }    lowest terms, sign on n, d > 0; tex '\tfrac{3}{4}', '−\tfrac{2}{3}', or 'n' when d is 1
//                                       (thousands grouped with {,}); throws when d is 0 or either is not an integer
//   CH10.ratioTex(v, { maxDen 12, dp 2 }) -> frac(n, d).tex for the smallest d <= maxDen with |v − n/d| <= 1e-6, else num(v, { dp, tex })
//   CH10.num(v, { dp 2, tex false }) -> '2,486' | '3.1416' | '8{,}100' (tex) | '−1' | '28'   (trailing zeros dropped, true minus)
//   CH10.split(A, B, C, t) -> { D, E }  D = A + t(B − A), E = A + t(C − A)  (DE parallel to BC)
//   CH10.foot(p, a, b) -> { p, t, inside, d }  foot of the perpendicular from p to line ab, its fraction t along a->b,
//                                       inside when 0 <= t <= 1 (1e-9), d the distance from p to the line
//   CH10.sim(p1, p2, q1, q2, { flip false }) -> { k, deg, flip, map(p), inv(p) }  the similarity sending p1 -> q1, p2 -> q2
//                                       (deg in (−180, 180]); with flip it first reflects across line p1p2. Throws when p1 = p2 or q1 = q2.
//   CH10.motion(from, to) -> f(t), t in [0, 1] -> points. `to` a sim: scale k^t, turn t*deg, centroid on a straight line, so every
//                                       frame is similar to `from`; with flip the coordinate across the flip line (through the centroid)
//                                       is multiplied by cos(pi t) (flat at t = 1/2). `to` a points array: straight lines.
//                                       f(0) is `from` and f(1) the target exactly.
//   Projections (a, b, o, dir, c and r may be function points / functions, re-read on every call):
//   CH10.onSegment(a, b, { t0 0, t1 1, snapT }) -> proj(p); proj.t(p) -> t
//   CH10.onRay(o, dir, { min 0, max Infinity, snap }) -> proj(p); proj.s(p) -> s (distance from o)
//   CH10.onCircle(c, r, { from −180, to 180, snapDeg }) -> proj(p); proj.deg(p) -> degrees (clamped to the nearer end when outside)
//     every proj also has param(p) (its t, s or deg), at(param) -> point, tangent(p) (unit, toward a larger param),
//     away(p) (a heading for a label: the upward normal of a segment or ray, outward on a circle), snapWorld() (the snap in world units)
//
//   CH10.poly(scene, [{ id, p, name = id, dot = false }], { color '#FFFFFF', width 2, fill null, fillOpacity 0.2, names true,
//             nameSize 20, sides: { AB: { color, label (KaTeX | 'length' | fn, as CH5.seg), ticks, dash } }, z 5 })
//     -> { mobs, pts(), pt(id) (function point), centroid(), side(id) -> CH5.seg (either letter order), show({ runTime 1, lag 0.15 }),
//          hide(), flash(), fill(color | null, { opacity, runTime 0.6 }), setSide(id, { color, label, ticks, dash }) (instant),
//          mark(vid, { color, label, right 'auto', radius (px, 34) }) -> AN.arc (made once, later calls restyle it),
//          moveTo(sim | points, { runTime 1.2 }) (vertices fixed at the target afterwards), follow() (read each p again),
//          copy({ color, fill, names false }) -> CH10.poly at the current points, region(pad = 0.6), destroy() }
//     Names sit outside the polygon (along the outer bisector of each corner, away from the centroid). Two vertices make one side.
//
//   CH10.handle(scene, p0, { id 'h', label '' (KaTeX name drawn beside it), labelDir 'auto' | deg | () => deg, project null,
//               bounds null [x0, y0, x1, y1] (before project), snap null (world units, unprojected), keyStep (projection's snap or 0.1),
//               value (p) => p, valueText (p) => string, onChange, onRelease, z 20 })
//     A white dot with a dark ring (8 px), a 22 px hit area; grab and release in the key style (KEY.down / KEY.up, 80 ms spring).
//     DOM: the hit circle has data-handle="<id>", role="slider", tabindex 0, aria-label ("Drag <label>"), aria-valuetext.
//     Arrow keys move it keyStep along the track (Shift x5), projected and snapped; letting go of the key is a release.
//     It is on stage as soon as it is made (like W.dragPoint); show() pops it in from nothing.
//     -> { p() (also a function point), value(), draft() -> { p, value }, setDraft(p) (instant, projected; one 'change', no 'release'),
//          on('change' | 'release', fn) (fn({ p, value })), on(fn) = on('change', fn), releases [{ p, value, moved }],
//          lock(), unlock(), locked, show(), hide(), flash(), region(pad = 0.4), destroy(), mobs }
//     With a projection that has param/at (the three above), the handle keeps its param, so it rides on a side that moves.
//
//   CH10.readout(scene, [{ id, tex, value, color '#FFFFFF', dp 2, frac false, unit '' }], { place 'auto' | 'right' | 'top' | 'bottom',
//                size 20, title '' })      'auto': right on stages >= 700 px wide, else top. A row shows `tex = value`; value is a
//                number (num, or ratioTex with frac) or a KaTeX string, re-read every frame. Slot widths only grow (no jitter).
//     -> { show({ runTime 0.6 }), hide(), flash(id), mark(id) / unmark(id) (truth-blue frame, instant), set(id, { tex, color, value, dp,
//          frac, unit }) (instant), value(id) -> the value text now shown (KaTeX, with its unit), rect(id) -> { x, y, w, h } stage px,
//          inset(), region(pad = 0), destroy(), mobs }
//
//   CH10.eqs(scene, { place 'auto' | 'right' | 'top' | 'bottom', size 26, gap 10, maxNarrow 4, align 'left' | 'center' | 'right',
//                     width 300 (px, the column beside the figure) })
//     'auto': a column beside the figure (right) on stages >= 700 px wide, above it (top) otherwise. Off the 'right' column only
//     the last maxNarrow rows stay; older ones fade and collapse (rows() still lists them). A line wider than the column shrinks.
//     -> { add(tex, { id, color '#FFFFFF', runTime 0.8 }) -> { label, anim }, note(tex, { id, near }) -> { label, anim } (gray,
//          size x 0.7, its own row under line `near`), line(id) -> E.Label, replace(id, tex, { extra [labels | ids], key, color,
//          runTime 1.2 }) -> TMT Anim (line(id) is the new label once it begins), merge(ids, tex, { id = ids[0], color, runTime 1.2 })
//          -> Anim (TMT from the first line, the others fly in and collapse), remove(id) Anim, clear() Anim, rows() -> ids,
//          inset(), region(pad = 0), mobs }
//
//   CH10.card(scene, { name, text }, { place 'auto' | 'bottom' | 'top', width 520 })   'auto': bottom (above the caption) on
//                stages >= 700 px wide, top otherwise. `text` may hold $KaTeX$ between dollar signs. Gray frame, white words.
//     -> { show({ runTime 0.8 }) (frame draws on, then the name, then the text), hide(), flash(), shrink({ to: 'corner' })
//          (small and gray in the top-left corner), inset(), region(pad = 0), rect() -> { x, y, w, h }, mobs }
(function (root) {
  const CH10 = {};
  const RAD = Math.PI / 180;
  const WHITE = '#FFFFFF', GRAY = '#888888', TRUTH = '#58C4DD';
  const MINUS = '−';
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const cleanPt = (p) => [clean(p[0]), clean(p[1])];
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const num0 = (x) => (typeof x === 'function' ? x() : x);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const len = (v) => Math.hypot(v[0], v[1]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const unitv = (v) => { const L = len(v); return L < 1e-15 ? [1, 0] : [v[0] / L, v[1] / L]; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const wrap180 = (d) => { const x = ((d % 360) + 540) % 360 - 180; return x === -180 ? 180 : x; }; // (−180, 180]
  const centroidOf = (ps) => { let x = 0, y = 0; for (const p of ps) { x += p[0]; y += p[1]; } return [x / ps.length, y / ps.length]; };
  // the nearest multiple of step, kept inside [lo, hi]
  const snapIn = (v, step, lo, hi) => {
    let r = Math.round(v / step) * step;
    if (r > hi + 1e-9) r -= step;
    if (r < lo - 1e-9) r += step;
    r = Math.round(clamp(r, lo, hi) * 1e15) / 1e15; // 0.7 for 7 x 0.1, yet 8/14 keeps its digits
    return Object.is(r, -0) ? 0 : r;
  };

  // ------------------------------------------------------------ pure helpers
  const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  CH10.num = (v, o = {}) => {
    const dp = o.dp ?? 2, tex = !!o.tex;
    if (!Number.isFinite(v)) return String(v);
    const k = 10 ** dp;
    let s = (Math.sign(v) * Math.round(Math.abs(v) * k) / k).toFixed(dp);
    if (s.includes('.')) s = s.replace(/0+$/, '').replace(/\.$/, '');
    let neg = s[0] === '-';
    if (neg) s = s.slice(1);
    if (/^0(\.0*)?$/.test(s)) neg = false;
    const [i, f] = s.split('.');
    const grouped = i.replace(/\B(?=(\d{3})+(?!\d))/g, tex ? '{,}' : ',');
    return (neg ? MINUS : '') + grouped + (f ? '.' + f : '');
  };
  CH10.frac = (n, d) => {
    if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error(`CH10.frac: ${n}/${d} is not a fraction of integers`);
    if (d === 0) throw new Error('CH10.frac: the denominator is 0');
    const g = gcd(n, d) || 1;
    n /= g; d /= g;
    if (d < 0) { n = -n; d = -d; }
    if (Object.is(n, -0)) n = 0;
    const sign = n < 0 ? MINUS : '', a = CH10.num(Math.abs(n), { dp: 0, tex: true });
    return { n, d, tex: d === 1 ? sign + a : `${sign}\\tfrac{${a}}{${CH10.num(d, { dp: 0, tex: true })}}` };
  };
  CH10.ratioTex = (v, o = {}) => {
    const maxDen = o.maxDen ?? 12, dp = o.dp ?? 2;
    if (Number.isFinite(v)) {
      for (let d = 1; d <= maxDen; d++) {
        const n = Math.round(v * d);
        if (Math.abs(v - n / d) <= 1e-6) return CH10.frac(n, d).tex;
      }
    }
    return CH10.num(v, { dp, tex: true });
  };
  CH10.split = (A, B, C, t) => {
    A = pt(A); B = pt(B); C = pt(C);
    return { D: cleanPt([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]), E: cleanPt([A[0] + t * (C[0] - A[0]), A[1] + t * (C[1] - A[1])]) };
  };
  CH10.foot = (p, a, b) => {
    p = pt(p); a = pt(a); b = pt(b);
    const ab = sub(b, a), L2 = dot(ab, ab);
    const t = L2 < 1e-24 ? 0 : dot(sub(p, a), ab) / L2;
    const f = [a[0] + t * ab[0], a[1] + t * ab[1]];
    return { p: cleanPt(f), t: clean(t), inside: t >= -1e-9 && t <= 1 + 1e-9, d: clean(dist(p, f)) };
  };
  // reflect q across the line through a with unit direction u
  const reflect = (q, a, u) => { const w = sub(q, a), s = dot(w, u); return [a[0] + 2 * s * u[0] - w[0], a[1] + 2 * s * u[1] - w[1]]; };
  CH10.sim = (p1, p2, q1, q2, o = {}) => {
    p1 = pt(p1).slice(); p2 = pt(p2).slice(); q1 = pt(q1).slice(); q2 = pt(q2).slice();
    if (dist(p1, p2) < 1e-12) throw new Error('CH10.sim: p1 and p2 are the same point');
    if (dist(q1, q2) < 1e-12) throw new Error('CH10.sim: q1 and q2 are the same point');
    const flip = !!o.flip, u = sub(p2, p1), v = sub(q2, q1);
    const k = len(v) / len(u);
    const deg = wrap180((Math.atan2(v[1], v[0]) - Math.atan2(u[1], u[0])) / RAD);
    const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), uu = unitv(u);
    const F = (q) => (flip ? reflect(q, p1, uu) : q);
    const map = (q) => { const w = sub(F(pt(q)), p1); return cleanPt([q1[0] + k * (c * w[0] - s * w[1]), q1[1] + k * (s * w[0] + c * w[1])]); };
    const inv = (q) => { const w = sub(pt(q), q1); return cleanPt(F([p1[0] + (c * w[0] + s * w[1]) / k, p1[1] + (-s * w[0] + c * w[1]) / k])); };
    return { k, deg, flip, map, inv, axis: uu };
  };
  CH10.motion = (from, to) => {
    const A = from.map((p) => pt(p).slice());
    if (Array.isArray(to)) {
      if (to.length !== A.length) throw new Error(`CH10.motion: ${A.length} points move to ${to.length}`);
      const B = to.map((p) => pt(p).slice());
      return (t) => (t <= 0 ? A.map((p) => p.slice()) : t >= 1 ? B.map((p) => p.slice())
        : A.map((p, i) => [lerp(p[0], B[i][0], t), lerp(p[1], B[i][1], t)]));
    }
    if (!to || typeof to.map !== 'function' || typeof to.k !== 'number') throw new Error('CH10.motion: `to` is a CH10.sim result or a points array');
    const B = A.map((p) => to.map(p));
    const c0 = centroidOf(A), c1 = to.map(c0), u = to.axis || [1, 0], n = [-u[1], u[0]];
    return (t) => {
      if (t <= 0) return A.map((p) => p.slice());
      if (t >= 1) return B.map((p) => p.slice());
      const s = to.k ** t, a = t * to.deg * RAD, cs = Math.cos(a), sn = Math.sin(a), fold = to.flip ? Math.cos(Math.PI * t) : 1;
      const c = [lerp(c0[0], c1[0], t), lerp(c0[1], c1[1], t)];
      return A.map((p) => {
        const w = sub(p, c0), al = dot(w, u), ac = dot(w, n) * fold;
        const x = al * u[0] + ac * n[0], y = al * u[1] + ac * n[1];
        return [c[0] + s * (cs * x - sn * y), c[1] + s * (sn * x + cs * y)];
      });
    };
  };

  // ------------------------------------------------------------ projections
  const upNormal = (d) => { let nn = [-d[1], d[0]]; if (nn[1] < -1e-9 || (Math.abs(nn[1]) <= 1e-9 && nn[0] < 0)) nn = [-nn[0], -nn[1]]; return Math.atan2(nn[1], nn[0]) / RAD; };
  CH10.onSegment = (a, b, o = {}) => {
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
  CH10.onRay = (o0, dir, o = {}) => {
    const min = o.min ?? 0, max = o.max ?? Infinity, snap = o.snap || null;
    const U = () => unitv(pt(dir));
    const at = (s) => { const O = pt(o0), u = U(); return cleanPt([O[0] + s * u[0], O[1] + s * u[1]]); };
    const param = (p) => {
      let s = clamp(dot(sub(pt(p), pt(o0)), U()), min, max);
      return snap ? snapIn(s, snap, min, max) : clean(s);
    };
    const proj = (p) => at(param(p));
    Object.assign(proj, { kind: 'ray', s: param, param, at, tangent: U, away: () => upNormal(U()), snapWorld: () => snap || 0 });
    return proj;
  };
  CH10.onCircle = (c, r, o = {}) => {
    const from = o.from ?? -180, to = o.to ?? 180, snapDeg = o.snapDeg || null;
    const R = () => num0(r);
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

  // ------------------------------------------------------------ browser parts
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
      sizeCache.set(key, W.measure(content, { tex: true, size }));
    }
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const tex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const plain = (s) => String(s).replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}$^_]/g, '').replace(/\s+/g, ' ').trim();
  const boxOf = (pts, pad) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  // a HUD rect (stage px) as a world box
  const hudRegion = (scene, r, pad = 0) => {
    const a = scene.cam.toWorld([r.x, r.y + r.h]), b = scene.cam.toWorld([r.x + r.w, r.y]);
    return [Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad];
  };
  const rectPts = (r) => [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
  const area = (scene) => { const b = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 }, S = scene.size; return { b, S, left: b.left, right: S.w - b.right, top: b.top, bottom: S.h - b.bottom, w: S.w - b.left - b.right }; };

  let classes = null;
  const cls = () => classes || (classes = {
    // plain words with $KaTeX$ between dollar signs, wrapped to a width; Write reveals word by word
    Mixed: class extends E.Label {
      constructor(c, o) { super(c, Object.assign({}, o, { text: true })); }
      createEl() { const el = super.createEl(); el.style.lineHeight = '1.3'; return el; }
      render(el) { el = el || this.el; renderMixed(el, this.content); this.leaves = null; }
    },
  });
  function renderMixed(el, s) {
    el.innerHTML = '';
    for (const part of String(s).split(/(\$[^$]+\$)/)) {
      if (!part) continue;
      if (part.length > 2 && part[0] === '$' && part[part.length - 1] === '$') {
        const sp = document.createElement('span');
        try { katex.render(part.slice(1, -1), sp, { throwOnError: false, output: 'html' }); } catch (e) { sp.textContent = part; }
        el.appendChild(sp);
      } else {
        for (const w of part.split(/(\s+)/)) { if (!w) continue; const sp = document.createElement('span'); sp.textContent = w; el.appendChild(sp); }
      }
    }
  }
  function measureMixed(s, width, px) {
    const el = document.createElement('div');
    el.className = 'lbl text';
    el.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;white-space:normal;line-height:1.3;width:${width}px;font-size:${px}px`;
    renderMixed(el, s);
    (document.getElementById('labels') || document.body).appendChild(el);
    const r = el.getBoundingClientRect();
    el.remove();
    return { w: Math.ceil(r.width), h: Math.ceil(r.height) };
  }

  // ------------------------------------------------------------ CH10.poly
  function poly(scene, verts, o = {}) {
    if (!Array.isArray(verts) || verts.length < 2) throw new Error('CH10.poly: at least two vertices');
    const st = Object.assign({ color: WHITE, width: 2, fill: null, fillOpacity: 0.2, names: true, nameSize: 20, sides: {}, z: 5 }, o);
    const ids = verts.map((v) => v.id), n = ids.length;
    if (new Set(ids).size !== n) throw new Error(`CH10.poly: repeated vertex id in ${ids.join(', ')}`);
    const given = verts.map((v) => v.p);
    let fixed = null;                          // the points while moved by moveTo, until follow()
    const cur = (i) => (fixed ? fixed[i] : pt(given[i]));
    const idx = (id) => { const i = ids.indexOf(id); if (i < 0) throw new Error(`CH10.poly: no vertex "${id}"`); return i; };
    const T = {};
    T.pts = () => ids.map((_, i) => cur(i).slice());
    T.pt = (id) => { const i = idx(id); return () => cur(i); };
    T.centroid = () => centroidOf(ids.map((_, i) => cur(i)));

    // sides: consecutive vertices, closed when there are three or more
    const pairs = [];
    for (let i = 0; i < (n >= 3 ? n : 1); i++) pairs.push([i, (i + 1) % n]);
    const sideIndex = (key) => {
      for (let k = 0; k < pairs.length; k++) { const [i, j] = pairs[k]; if (key === ids[i] + ids[j] || key === ids[j] + ids[i]) return k; }
      return -1;
    };
    for (const key in st.sides) if (sideIndex(key) < 0) throw new Error(`CH10.poly: no side "${key}"`);
    const sideOpts = pairs.map(([i, j]) => st.sides[ids[i] + ids[j]] || st.sides[ids[j] + ids[i]] || {});
    const sides = pairs.map(([i, j], k) => {
      const so = sideOpts[k], P = () => cur(i), Q = () => cur(j);
      const S = CH5.seg(scene, P, Q, { id: ids[i] + ids[j], color: so.color || st.color, width: st.width, dash: so.dash || null, z: st.z, label: so.label || '', side: 'auto', away: T.centroid, size: 17 });
      if (so.ticks) S.ticks = CH5.ticks(scene, P, Q, so.ticks, { color: so.color || st.color });
      S._P = P; S._Q = Q;
      return S;
    });
    T.side = (key) => { const k = sideIndex(key); if (k < 0) throw new Error(`CH10.poly: no side "${key}"`); return sides[k]; };

    // the outward direction at a corner: the outer bisector, turned to point away from the centroid
    const outward = (i) => {
      const V = cur(i), c = T.centroid();
      let d = sub(V, c);
      if (n >= 3) {
        const a = unitv(sub(cur((i + n - 1) % n), V)), b = unitv(sub(cur((i + 1) % n), V)), m = [-(a[0] + b[0]), -(a[1] + b[1])];
        if (len(m) > 1e-6) d = dot(m, d) < 0 ? [-m[0], -m[1]] : m;
      } else {
        const other = cur(1 - i), u = unitv(sub(V, other));
        d = u;
      }
      return Math.atan2(d[1], d[0]);
    };
    const names = [], dots = [];
    verts.forEach((v, i) => {
      const name = v.name === undefined ? v.id : v.name;
      if (st.names && name !== false && name !== '' && name !== null) {
        const lab = new E.Label(tex(String(name)), { at: () => cur(i), size: st.nameSize, color: st.color, z: st.z + 3 });
        lab.addUpdater(() => {
          const h = outward(i), ux = Math.cos(h), uy = Math.sin(h);
          const m = measureTex(lab.content, lab.size * ui(scene)), off = 12 * ui(scene) + half(m, ux, uy);
          lab.dx = ux * off; lab.dy = -uy * off;
        });
        names.push(lab);
      }
      if (v.dot) {
        const d = new E.Dot(cur(i).slice(), { r: 4, style: { fill: st.color, stroke: 'none', width: 0 }, z: st.z + 2 });
        d.addUpdater((m) => { m.p = cur(i); });
        dots.push(d);
      }
    });
    let fillState = { color: st.fill, opacity: st.fillOpacity };
    const fillMob = new E.PathMob(T.pts(), { closed: true, stroke: 'none', width: 0, z: st.z - 1, style: { fill: st.fill || st.color, fillOpacity: st.fillOpacity } });
    fillMob.addUpdater(() => { fillMob.pts = T.pts(); });
    const marks = new Map();

    Object.defineProperty(T, 'mobs', { get: () => [...new Set([fillMob, ...sides.flatMap((S) => S.mobs), ...names, ...dots, ...marks.values()])] });
    T.show = (so = {}) => {
      const rt = so.runTime ?? 1;
      const draw = sides.map((S) => E.AnimGroup([E.Create(S.line, { runTime: rt }), S.ticks && S.ticks.show()]));
      const words = [...dots.map((d) => E.FadeIn(d, { runTime: 0.4 })), ...names.map((l) => E.Write(l, { runTime: 0.6 })),
        ...sides.map((S) => S.label.content && E.Write(S.label, { runTime: 0.6 }))].filter(Boolean);
      const steps = [E.LaggedStart(draw, { lagRatio: so.lag ?? 0.15 })];
      if (words.length) steps.push(E.AnimGroup(words));
      if (fillState.color) {
        steps.push(new E.Anim({ runTime: 0.6 }, {
          begin: (sc) => { fillMob.style.fill = fillState.color; fillMob.style.fillOpacity = fillState.opacity; fillMob.style.opacity = 0; if (!fillMob.scene) sc.add(fillMob); },
          update: (a) => { fillMob.style.opacity = a; },
          finish: () => { fillMob.style.opacity = 1; },
        }));
      }
      return own(scene, E.Succession(steps));
    };
    T.hide = () => fadeOnStage(scene, () => T.mobs);
    T.flash = () => {
      let base = null;
      return own(scene, new E.Anim({ runTime: 0.9, rateFunc: E.rate.thereAndBack }, {
        begin: () => { base = { fo: fillMob.style.fillOpacity, lines: sides.map((S) => ({ stroke: S.line.style.stroke, width: S.line.style.width })) }; },
        update: (a) => {
          fillMob.style.fillOpacity = Math.min(1, base.fo * (1 + a));
          sides.forEach((S, k) => { const b = base.lines[k]; S.line.style.stroke = E.lerpColor(b.stroke, '#ffffff', 0.6 * a); S.line.style.width = b.width + 1.5 * a; });
        },
        finish: () => {
          fillMob.style.fillOpacity = base.fo;
          sides.forEach((S, k) => { S.line.style.stroke = base.lines[k].stroke; S.line.style.width = base.lines[k].width; });
        },
      }));
    };
    T.fill = (color, fo = {}) => {
      let from = null, to = null;
      return own(scene, new E.Anim({ runTime: fo.runTime ?? 0.6 }, {
        begin: (sc) => {
          const on = !!fillMob.scene;
          from = { color: on ? fillMob.style.fill : (color || fillState.color || st.color), op: on ? fillMob.style.fillOpacity : 0 };
          to = { color: color || from.color, op: color ? (fo.opacity ?? fillState.opacity) : 0 };
          fillState = { color: color || null, opacity: color ? to.op : fillState.opacity };
          if (!on && color) { fillMob.style.fill = from.color; fillMob.style.fillOpacity = 0; fillMob.style.opacity = 1; (sc || scene).add(fillMob); }
        },
        update: (a) => { fillMob.style.fill = E.lerpColor(from.color, to.color, a); fillMob.style.fillOpacity = lerp(from.op, to.op, a); },
        finish: () => {
          fillMob.style.fill = to.color; fillMob.style.fillOpacity = to.op; fillMob.style.opacity = 1;
          if (!color && fillMob.scene) { fillMob.scene.remove(fillMob); fillMob.style.fillOpacity = fillState.opacity; }
        },
      }));
    };
    T.setSide = (key, so = {}) => {
      const S = T.side(key);
      const set = {};
      for (const k of ['color', 'label', 'dash']) if (so[k] !== undefined) set[k] = so[k];
      if (so.dash === null) set.dash = null;
      S.set(set);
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
    T.mark = (vid, mo = {}) => {
      const i = idx(vid);
      const set = {};
      if (mo.color !== undefined) set.color = mo.color;
      if (mo.label !== undefined) set.label = mo.label;
      if (mo.right !== undefined) set.right = mo.right;
      if (mo.radius !== undefined) set.rpx = mo.radius;
      if (marks.has(vid)) return marks.get(vid).set(set);
      if (n < 3) throw new Error('CH10.poly: a corner needs three or more vertices');
      const m = AN.arc(scene, () => cur(i), () => cur((i + n - 1) % n), () => cur((i + 1) % n), Object.assign({ dir: 'short', color: st.color, right: 'auto', rpx: 34, label: '' }, set));
      for (const k of ['show', 'hide', 'flash']) { const f = m[k]; m[k] = (...a) => own(scene, f(...a)); }
      marks.set(vid, m);
      return m;
    };
    T.moveTo = (target, mo = {}) => {
      let f = null;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1.2 }, {
        begin: () => { f = CH10.motion(T.pts(), target); },
        update: (a) => { fixed = f(a); },
        finish: () => { fixed = f(1); scene.requestRender(); },
      }));
    };
    T.follow = () => { fixed = null; scene.requestRender(); return T; };
    T.copy = (co = {}) => {
      const now = T.pts();
      return poly(scene, verts.map((v, i) => ({ id: v.id, p: now[i], name: v.name, dot: v.dot })), {
        color: co.color || st.color, width: st.width, fill: co.fill !== undefined ? co.fill : fillState.color, fillOpacity: fillState.opacity,
        names: co.names ?? false, nameSize: st.nameSize, z: st.z,
      });
    };
    T.region = (pad = 0.6) => boxOf(T.pts(), pad);
    T.destroy = () => { scene.remove(...T.mobs); };
    return T;
  }
  CH10.poly = poly;

  // ------------------------------------------------------------ CH10.handle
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
    const vtext = (p) => (st.valueText ? st.valueText(p) : `${CH10.num(p[0])}, ${CH10.num(p[1])}`);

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
        const d = st.labelDir === 'auto' ? (proj && proj.away ? proj.away(H.p()) : 45) : num0(st.labelDir);
        const h = d * RAD, ux = Math.cos(h), uy = Math.sin(h);
        const m = measureTex(label.content, label.size * ui(scene)), off = 16 * ui(scene) + half(m, ux, uy);
        label.dx = ux * off; label.dy = -uy * off;
      });
    }
    H.mobs = [ring, dotM, hit, label].filter(Boolean);
    scene.add(...H.mobs);
    hit.el.style.cursor = 'grab';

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
      const rec = Object.assign(H.draft(), { moved: movedSinceGrab });
      H.releases.push(rec);
      movedSinceGrab = false;
      emit('release');
    };
    H.on = (kind, fn) => {
      if (typeof kind === 'function') { fn = kind; kind = 'change'; }
      if (!listeners[kind]) throw new Error(`CH10.handle: no event "${kind}"`);
      listeners[kind].push(fn);
      return H;
    };
    H.setDraft = (q) => {
      if (q === undefined || q === null) return H;
      const next = fit(q);
      state = next;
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
    focusRing(hit, ring);
    const KEYS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    let keyHeld = false;
    hit.el.addEventListener('keydown', (e) => {
      if (H.locked || !KEYS[e.key]) return;
      e.preventDefault(); e.stopPropagation();
      const v = KEYS[e.key], plus = e.key === 'ArrowRight' || e.key === 'ArrowUp';
      const stepW = (st.keyStep ?? (proj && proj.snapWorld && proj.snapWorld() > 0 ? proj.snapWorld() : (!proj && st.snap) || 0.1)) * (e.shiftKey ? 5 : 1);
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
  function focusRing(hitMob, ringMob) {
    hitMob.el.addEventListener('focus', () => { if (!hitMob.el.matches(':focus-visible')) return; ringMob.set({ opacity: 1 }); });
    hitMob.el.addEventListener('blur', () => ringMob.set({ opacity: 0 }));
  }
  CH10.handle = handle;

  // ------------------------------------------------------------ CH10.readout
  function readout(scene, rows, o = {}) {
    const st = Object.assign({ place: 'auto', size: 20, title: '' }, o);
    const R = {};
    const recs = rows.map((r) => ({ id: r.id, tex: r.tex ?? '', value: r.value, color: r.color || WHITE, dp: r.dp ?? 2, frac: !!r.frac, unit: r.unit || '', w: 0, h: 0, label: null, frame: null }));
    const get = (id) => { const r = recs.find((x) => x.id === id); if (!r) throw new Error(`CH10.readout: no row "${id}"`); return r; };
    const valueTex = (r) => {
      const v = typeof r.value === 'function' ? r.value() : r.value;
      let s = typeof v === 'number' ? (r.frac ? CH10.ratioTex(v, { dp: r.dp }) : CH10.num(v, { dp: r.dp, tex: true })) : v == null ? '' : String(v);
      if (r.unit) s += `\\text{ ${r.unit}}`;
      return s;
    };
    const rowTex = (r) => (r.tex ? `${r.tex} = ${valueTex(r)}` : valueTex(r));
    const where = () => (st.place === 'auto' ? (scene.size.w >= 700 ? 'right' : 'top') : st.place);
    const title = st.title ? E.Text(st.title, { space: 'hud', at: () => layout().title, align: 'left', valign: 'top', size: st.size * 0.75, color: GRAY, z: 40 }) : null;
    // slot sizes only grow, so a changing value never shakes its neighbors
    const grow = (r) => { const m = measureTex(rowTex(r), st.size * ui(scene)); r.w = Math.max(r.w, m.w); r.h = Math.max(r.h, m.h); };
    const layout = () => {
      const u = ui(scene), A = area(scene), w = where(), gx = 22 * u, gy = 8 * u;
      for (const r of recs) grow(r);
      const tm = title ? W.measure(st.title, { size: st.size * 0.75 * u }) : { w: 0, h: 0 }, th = tm.h, tw = tm.w;
      const pos = new Map();
      let box;
      if (w === 'right') {
        const colW = Math.max(tw, ...recs.map((r) => r.w));
        const x = A.right - colW;
        let y = A.top + 8 * u + (title ? th + gy : 0);
        for (const r of recs) { pos.set(r.id, [x, y]); y += r.h + gy; }
        box = { x, y: A.top + 8 * u, w: colW, h: y - gy - (A.top + 8 * u) };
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
          const width = l.reduce((s, r) => s + r.w, 0) + gx * (l.length - 1);
          maxW = Math.max(maxW, width);
          let x = A.left + (A.w - width) / 2;
          for (const r of l) { pos.set(r.id, [x, y + (lineH[k] - r.h) / 2]); x += r.w + gx; }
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
      f.addUpdater(() => { const q = rectOf(r), p = 5 * ui(scene); f.pts = rectPts({ x: q.x - p, y: q.y - p, w: q.w + 2 * p, h: q.h + 2 * p }); });
      return f;
    };
    Object.defineProperty(R, 'mobs', { get: () => [title, ...recs.map((r) => r.label), ...recs.map((r) => r.frame)].filter(Boolean) });
    R.show = (so = {}) => {
      const rt = so.runTime ?? 0.6;
      const parts = [title, ...recs.map((r) => r.label)].filter(Boolean).map((m) => E.FadeIn(m, { runTime: rt }));
      const frames = recs.filter((r) => r.frame).map((r) => E.FadeIn(r.frame, { runTime: rt }));
      return own(scene, E.AnimGroup([E.LaggedStart(parts, { lagRatio: 0.15 }), ...frames]));
    };
    R.hide = () => fadeOnStage(scene, () => R.mobs, 0.5);
    R.flash = (id) => own(scene, E.Indicate(get(id).label, { scale: 1.15, runTime: 0.8 }));
    R.mark = (id) => {
      const r = get(id);
      if (!r.frame) r.frame = frameFor(r);
      if (r.label.scene && !r.frame.scene) scene.add(r.frame);
      return R;
    };
    R.unmark = (id) => { const r = get(id); if (r.frame) { if (r.frame.scene) scene.remove(r.frame); r.frame = null; } return R; };
    R.set = (id, so = {}) => {
      const r = get(id);
      for (const k of ['tex', 'color', 'value', 'dp', 'frac', 'unit']) if (so[k] !== undefined) r[k] = so[k];
      if (so.tex !== undefined || so.unit !== undefined || so.dp !== undefined || so.frac !== undefined) { r.w = 0; r.h = 0; }
      scene.requestRender();
      return R;
    };
    R.value = (id) => valueTex(get(id));
    R.rect = (id) => rectOf(get(id));
    R.inset = () => {
      const L = layout(), u = ui(scene), A = area(scene);
      if (L.where === 'right') return { right: L.box.w + 16 * u };
      if (L.where === 'bottom') return { bottom: A.bottom - L.box.y + 10 * u };
      return { top: L.box.y + L.box.h - A.top + 10 * u };
    };
    R.region = (pad = 0) => hudRegion(scene, layout().box, pad);
    R.destroy = () => { scene.remove(...R.mobs); };
    return R;
  }
  CH10.readout = readout;

  // ------------------------------------------------------------ CH10.eqs
  function eqs(scene, o = {}) {
    const st = Object.assign({ place: 'auto', size: 26, gap: 10, maxNarrow: 4, align: 'left', width: 300 }, o);
    const Q = {};
    const slots = [];                         // { id, label, note, live, gone, k (row height factor), x, y, h }
    let count = 0;
    const where = () => (st.place === 'auto' ? (scene.size.w >= 700 ? 'right' : 'top') : st.place);
    const get = (id) => { const s = slots.find((x) => x.id === id); if (!s) throw new Error(`CH10.eqs: no line "${id}"`); return s; };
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
      if (id !== undefined && slots.some((s) => s.id === id)) throw new Error(`CH10.eqs: line "${id}" exists`);
      return { id: id ?? `l${++count}`, label: null, note, live: false, gone: false, k: 1, x: 0, y: 0, h: 0, px: 0 };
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
      const s = get(id);
      const rt = ro.runTime ?? 1.2;
      let nl = null;
      const make = () => {
        const from = s.label;
        nl = makeLabel(s, content, ro.color || from.color, from.size);
        freeze(from);
        s.label = nl; s.live = true;
        const extra = (ro.extra || []).map((e) => (typeof e === 'string' ? get(e).label : e));
        return E.TransformMatchingTex(from, nl, { extra, key: ro.key || [], runTime: rt });
      };
      return lazy(scene, rt, make);
    };
    Q.merge = (ids, content, mo = {}) => {
      if (!ids || !ids.length) throw new Error('CH10.merge: no lines');
      const rt = mo.runTime ?? 1.2, nid = mo.id ?? ids[0];
      ids.forEach(get);
      if (nid !== ids[0] && slots.some((s) => s.id === nid)) throw new Error(`CH10.eqs: line "${nid}" exists`);
      return lazy(scene, rt, () => {
        const ss = ids.map(get), first = ss[0], others = ss.slice(1);
        const from = first.label;
        const nl = makeLabel(first, content, mo.color || from.color, from.size);
        freeze(from);
        first.label = nl; first.id = nid; first.live = true;
        const extra = others.map((s) => s.label).filter((l) => l.scene);
        return E.AnimGroup([E.TransformMatchingTex(from, nl, { extra, runTime: rt }), ...leave(others, rt, true)]);
      });
    };
    Q.remove = (id) => lazy(scene, 0.6, () => E.AnimGroup(leave([get(id)], 0.6, true)));
    Q.clear = () => lazy(scene, 0.6, () => (slots.length ? E.AnimGroup(leave(slots.slice(), 0.6, true)) : null));
    Q.rows = () => slots.map((s) => s.id);
    Q.inset = () => {
      const L = layout(), u = ui(scene);
      if (L.where === 'right') return { right: L.colW + 16 * u };
      const sample = measureTex('\\tfrac{AB}{CD} = 1', st.size * u).h;
      const reserve = Math.max(L.h, Math.min(st.maxNarrow, 4) * sample + (Math.min(st.maxNarrow, 4) - 1) * st.gap * u);
      if (L.where === 'bottom') return { bottom: reserve + 16 * u };
      return { top: reserve + 16 * u };
    };
    Q.region = (pad = 0) => { const L = layout(); return hudRegion(scene, { x: L.x0, y: L.y0, w: L.colW, h: Math.max(1, L.h) }, pad); };
    Object.defineProperty(Q, 'mobs', { get: () => slots.map((s) => s.label).filter(Boolean) });
    return Q;
  }
  CH10.eqs = eqs;

  // ------------------------------------------------------------ CH10.card
  function card(scene, content = {}, o = {}) {
    const st = Object.assign({ place: 'auto', width: 520 }, o);
    const name = content.name || '', text = content.text || '';
    const C = {};
    const u = ui(scene), A0 = area(scene);
    const where = () => (st.place === 'auto' ? (scene.size.w >= 700 ? 'bottom' : 'top') : st.place);
    const padX = 14 * u, padY = 10 * u, nameSize = 15, textSize = 18;
    const w = Math.max(120 * u, Math.min(st.width * u, A0.w - 16 * u));
    const tw = w - 2 * padX;
    const nm = name ? W.measure(name, { size: nameSize * u }) : { w: 0, h: 0 };
    const tm = text ? measureMixed(text, tw, textSize * u) : { w: 0, h: 0 };
    const h = padY + nm.h + (name && text ? 6 * u : 0) + tm.h + padY;
    const SMALL = 0.5;
    const state = { corner: 0 };
    const rect = () => {
      const A = area(scene), uu = ui(scene);
      const home = { x: A.left + (A.w - w) / 2, y: where() === 'bottom' ? A.bottom - 8 * uu - h : A.top + 8 * uu };
      const k = lerp(1, SMALL, state.corner);
      const corner = { x: A.left + 8 * uu, y: A.top + 8 * uu };
      return { x: lerp(home.x, corner.x, state.corner), y: lerp(home.y, corner.y, state.corner), w: w * k, h: h * k, k };
    };
    const frame = W.rectMob([0, 0, 1, 1], { stroke: GRAY, width: 1.5, fill: '#000000', z: 44 });
    frame.addUpdater(() => { frame.pts = rectPts(rect()); });
    const fade = (c) => E.lerpColor(c, GRAY, state.corner);
    const nameLab = name ? E.Text(name, { space: 'hud', at: () => { const r = rect(); return [r.x + padX * r.k, r.y + padY * r.k]; }, align: 'left', valign: 'top', size: nameSize, color: WHITE, z: 45 }) : null;
    const textLab = text ? new (cls().Mixed)(text, { space: 'hud', at: () => { const r = rect(); return [r.x + padX * r.k, r.y + (padY + nm.h + (name ? 6 * u : 0)) * r.k]; }, align: 'left', valign: 'top', size: textSize, width: tw, color: WHITE, z: 45 }) : null;
    for (const lab of [nameLab, textLab].filter(Boolean)) {
      const make = lab.createEl.bind(lab);
      lab.createEl = () => { const el = make(); el.style.transformOrigin = '0 0'; if (lab === nameLab) el.style.letterSpacing = '0.04em'; return el; };
      lab.addUpdater(() => { lab.scale = rect().k; lab.color = fade(WHITE); });
    }
    C.mobs = [frame, nameLab, textLab].filter(Boolean);
    C.show = (so = {}) => {
      const rt = so.runTime ?? 0.8;
      return own(scene, E.Succession([E.Create(frame, { runTime: rt }), nameLab && E.Write(nameLab, { runTime: 0.5 }), textLab && E.Write(textLab, { runTime: 1.2 })].filter(Boolean)));
    };
    C.hide = () => fadeOnStage(scene, () => C.mobs, 0.5);
    C.flash = () => own(scene, E.AnimGroup([E.ShowPassingFlash(frame, { color: '#ffffff', runTime: 1 }), nameLab && E.Indicate(nameLab, { scale: 1.08, runTime: 1 })]));
    C.shrink = (so = {}) => {
      if (so.to && so.to !== 'corner') throw new Error(`CH10.card: shrink to "${so.to}"`);
      let from = 0;
      return own(scene, new E.Anim({ runTime: so.runTime ?? 1 }, {
        begin: () => { from = state.corner; },
        update: (a) => { state.corner = lerp(from, 1, a); frame.style.stroke = GRAY; },
        finish: () => { state.corner = 1; scene.requestRender(); },
      }));
    };
    C.rect = () => { const r = rect(); return { x: r.x, y: r.y, w: r.w, h: r.h }; };
    C.inset = () => {
      const r = rect(), A = area(scene), uu = ui(scene);
      if (state.corner === 0 && where() === 'bottom') return { bottom: A.bottom - r.y + 8 * uu };
      return { top: r.y + r.h - A.top + 8 * uu };
    };
    C.region = (pad = 0) => hudRegion(scene, rect(), pad);
    C.destroy = () => { scene.remove(...C.mobs); };
    return C;
  }
  CH10.card = card;

  root.CH10 = CH10;
  if (typeof module !== 'undefined' && module.exports) module.exports = CH10;
})(typeof window !== 'undefined' ? window : globalThis);
