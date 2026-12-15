/* src/ch12.js */
// Chapter 12 widgets (circles): window.CH12. Loaded with the shared scripts after ch7.js (build.mjs); a Chapter 12 lesson also
// loads "../shared/src/ch6.js" itself, as the first entry of "scripts" and "guide.scripts". The figure builders read E, W, KEY,
// CH5 and P (the player's tint) when they are called; the pure helpers depend on nothing and also load in Node (module.exports).
//
// FINAL API
//   World units, y up; angles in degrees, counterclockwise from +x. A point argument is [x, y] or a function returning one; mobs
//   built from function points re-read them every frame. Every method that animates returns an engine Anim whose finish() sets the
//   exact final state, even on an Anim that was never played (instant replay, rebuilds, Back). A hide() made before its mobs are
//   on stage still removes them when it runs (it looks at the stage when it begins).
//   Default colors are white #FFFFFF and gray #888888; the lesson passes every quantity color. CH12 never picks yellow #FFFF00,
//   blue #58C4DD, green #83C167 or red #FC6255 itself. Sizes in px are CSS px x scene.uiScale. Every object has mobs (an array),
//   region(pad = 0.5) -> [x0, y0, x1, y1] in world units, and destroy(). Only CH12.handle takes pointer events and emits events.
//
//   Pure helpers (Node and browser)
//   CH12.norm(deg) -> the same direction in [0, 360)
//   CH12.arcDeg(c, p, q) -> degrees swept counterclockwise about c from the direction of p to that of q, in [0, 360); equal -> 0
//   CH12.minorArc(c, p, q) -> min(arcDeg(c, p, q), arcDeg(c, q, p)), in [0, 180]
//   CH12.hits(c, r, P, heading, { eps = 1e-9 }) -> [{ p: [x, y], t }] sorted by t (signed distance from P along the heading):
//     [] when the line misses, one entry when it touches (discriminant <= eps r^2), else two. P on the circle gives t = 0 exactly.
//   Projections for CH12.handle: each returns proj(p) -> point; c, a, b (and r) may be function points, re-read on every call.
//     Each also has param(p), at(param), tangent(p), away(p) (a heading for a label) and snapWorld() (its step in world units).
//   CH12.onCircle(c, r, { from = 0, to = 360 (up to from + 360), snapDeg }) -> proj; proj.deg(p) -> the angle, in [from, to]
//     (outside the range: the nearer end, measured around the circle; snapped to a multiple of snapDeg inside the range)
//   CH12.onSegment(a, b, { t0 = 0, t1 = 1, snapT }) -> proj; proj.t(p) -> t (clamped, then snapped to a multiple of snapT)
//   CH12.inDisk(c, r, { margin = 0, snap }) -> proj: p itself within r - margin of c, else the point at that distance toward p
//   CH12.outDisk(c, r, { margin = 0, box, snap }) -> proj: p clamped to box, pushed out to r + margin along its direction from c
//     (p at c goes straight down), clamped to box again. `snap` (world units) rounds x and y first, in both disk projections.
//
//   CH12.handle(scene, p0, { id = 'h', label = '' (KaTeX), labelDir = 'auto' | heading | () => heading, project = null,
//               bounds = null [x0, y0, x1, y1] (applied before project), snap = null (world units, with no projection),
//               keyStep = null (in the projection's own units: degrees along a circle, t along a segment, else world units;
//               default the projection's snap, snapDeg or snapT, else 1 degree or 0.1 units),
//               value = (p) => p, valueText = null (default: "x.xx, y.yy"), onChange, onRelease, z = 20 })
//     A white dot with a dark ring, a 22 px hit area; grab and release in the shared key style (KEY.down / KEY.up, 80 ms spring).
//     It is on stage as soon as it is made (like W.dragPoint); show() pops it in. 'auto' puts the label away from the figure's
//     center (outward on a circle or disk, the upward normal of a segment). DOM: the hit circle has data-handle="<id>",
//     role="slider", tabindex 0, aria-label (the label as plain text, or the id) and aria-valuetext (valueText(p)).
//     Arrow keys move it keyStep (Shift x5) along the projection (left/down back, right/up forward), else in x and y; letting go
//     of the key is a release. With onCircle / onSegment the handle keeps its angle or t, so it rides a circle that moves.
//     Its label counts as a point name: arc labels and a circle's center name keep off it, so the handle can carry a name.
//     -> { p() (also a function point), value() -> opts.value(p()), draft() -> { p, value }, setDraft(p) (instant, bounded,
//          projected and snapped; one 'change', never 'release'), on('change' | 'release', fn) (fn({ p, value })),
//          on(fn) = on('change', fn), releases [{ p, value }], lock(), unlock(), locked, show() Anim, hide() Anim, flash() Anim,
//          moveTo(p, { runTime = 0.8, dir = 'short' | 'ccw' | 'cw' }) Anim (scripted and projected: along the circle or segment;
//          on a full circle the short way round unless dir says; 'change' each frame, never 'release'), region(pad = 0.5),
//          destroy(), mobs }
//
//   CH12.circle(scene, { c = [0, 0], r = 3 (number or function), color = '#FFFFFF', width = 2, center = 'O' (KaTeX name; false
//               hides the center dot and name), centerDir = 'auto' | heading, points = {}, nameSize = 18, z = 5 })
//     points: { id: deg | function point | { deg | at, name = id (KaTeX, or false), nameDir = 'out' | heading, dot = true } }.
//     A degree puts the point on the circle; a function point is used as given (not pushed onto the circle). Names sit outside,
//     0.35 units beyond the point, away from the center ('out'); the center's name sits in the widest gap between its points
//     and the lines that pass near it (or at centerDir). A secant crossing's name turns off its own line (up to 60 degrees).
//     -> { c(), r(), pt(id) -> function point (the center's name, and 'O' unless center is false, give the center; with
//          center: false, 'O' gives the center until a point takes that id; it looks the id up on every call, so it follows a
//          rename), deg(id) -> direction from the center now, in [0, 360), has(id), visible(id),
//          add(id, degOrFn, { name, nameDir, dot }) (instant: shown at the next show(), or at once when the circle is shown),
//          remove(id), setDeg(id, deg) (instant), moveTo(id, deg, { runTime = 1, dir = 'short' | 'ccw' | 'cw' }) Anim (the point
//          travels along the circle), follow(id, fn) (follow a function point, e.g. a handle's p; null freezes it where it is),
//          to({ c, r }, { runTime = 1.2 }) Anim (center slides and radius changes together; degree points keep their degrees),
//          show({ runTime = 1, lag = 0.1 }) Anim (the circle draws on from its rightmost point counterclockwise, then the center
//          and the points stagger in), hide() Anim, flash() Anim,
//          seg(a, b, opts) -> a live CH5.seg from pt(a) to pt(b) (opts: color, width, label, labelSide (CH5's side; default 'auto',
//          away from the center), ticks, dash, ...); hidden with the circle,
//          arc(a, b, { dir = 'ccw' | 'cw', via = null (a point id: the arc through it), color = '#FFFFFF', width = 5,
//              label = '' | 'measure' | KaTeX | (m) => KaTeX, labelColor = color, labelGap = 0.45, size = 18, z = 6 })
//            -> { measure() (degrees now, unrounded), mid() (world point at the middle of the arc), show({ runTime = 0.8 }) Anim
//                 (draws on from a to b, then the label), hide() Anim, recolor(color) Anim, flash() Anim,
//                 set({ color, label, width, labelColor }) (instant), mobs }
//            'measure' is the degrees rounded to a whole number with a degree sign. The stroke lies over the circle and follows both
//            ends every frame. Its label sits labelGap units outside the circle at the arc's middle and slides along the circle
//            off any point name (a handle's label too) and off the labels of arcs made before it.
//          region(pad = 0.5) (circle, names and arc labels), destroy(), mobs }
//     A point a CH12.secants line no longer meets is hidden, and so are the segs and arcs that use it.
//
//   CH12.secants(scene, circle, { P (point or function point), pName = 'P' (KaTeX or false), lines = [], box = null,
//                colors = {}, width = 2, z = 7 })
//     lines: [{ h (heading, or a function returning one), names: [ahead, other], color = '#FFFFFF', dash = null }]. Each line runs
//     through P; `ahead` names its crossing with the larger t (farther along the heading), `other` the remaining one. Both are
//     added to the circle (circle.arc / circle.seg use them live). A line that misses hides both; one that touches shows only
//     `ahead`. box clips each full line; without it a line runs 1 unit past P and past its farther crossing at both ends.
//     -> { pt(name) (pName or a crossing), len(name) (P to that crossing now; NaN when hidden), count(i) (0, 1 or 2), inside(),
//          angle() (at P, between the rays to line 0's and line 1's ahead points, in [0, 180]; NaN when one is hidden),
//          piece(name) -> a live CH5.seg from P to that crossing in colors[name], over the white line (made on first call),
//          setP(p) (instant; a function point is followed), moveTo(p, { runTime = 1.2 }) Anim (straight), setHeading(i, h),
//          turnTo(i, h, { runTime = 1 }) Anim, rename(i, [ahead, other]) (instant: line i's crossings take the names; a name
//          another of these lines holds moves over, and that crossing takes the name line i gives up, so inside [A, D] and
//          [B, C] become [A, C] and [B, D] with rename(0, ['A', 'C']); every name is checked before anything changes),
//          show({ lag = 0.2 }) Anim (lines draw on from P outward, then P, then the crossings, then any pieces), hide() Anim,
//          region(pad = 0.5), destroy(), mobs }
//
//   CH12.eqs(scene, { place = 'auto' | 'right' | 'top', size = 26, gap = 10, maxNarrow = 4, align = 'left', width = 300 })
//     A HUD column: beside the figure (right) on stages >= 700 px wide, above it (top) otherwise; on 'top' only the last maxNarrow
//     lines stay (older ones fade and collapse; rows() still lists them). A line wider than the column shrinks. The lesson's tint
//     (ctx.tint) colors every line and note when it is made, so a colored symbol keeps its color as it flies.
//     -> { add(tex, { id, color = '#FFFFFF', runTime = 0.8 }) -> { label, anim } (Write at the bottom),
//          note(tex, { id, near }) -> { label, anim } (gray, size x 0.7, on its own row under line `near`),
//          line(id) -> the current E.Label of a line or note,
//          replace(id, tex, { extra = [labels | ids], key = [], runTime = 1.2 }) -> TransformMatchingTex Anim (extras untouched),
//          append(id, tex, { runTime = 0.8 }) -> Anim (Write of tex at the end of the line; then line(id) is the whole line),
//          merge(ids, tex, { id = ids[0], runTime = 1.2 }) -> Anim (TMT from the first line, the others fly in; they are removed),
//          remove(id) Anim, clear() Anim, rows() -> ids, inset() -> { right } | { top } px, region() -> null (it lives on the
//          HUD), destroy(), mobs }
(function (root) {
  const CH12 = {};
  const RAD = Math.PI / 180;
  const WHITE = '#FFFFFF', GRAY = '#888888';
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const cleanPt = (p) => [clean(p[0]), clean(p[1])];
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const num = (x) => (typeof x === 'function' ? x() : x);
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1];
  const len = (v) => Math.hypot(v[0], v[1]);
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const unitv = (v) => { const L = len(v); return L < 1e-15 ? [1, 0] : [v[0] / L, v[1] / L]; };
  const wrap180 = (d) => { const x = ((d % 360) + 540) % 360 - 180; return x === -180 ? 180 : x; };
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  const headingOf = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) / RAD;
  // the nearest multiple of step, kept inside [lo, hi]
  const snapIn = (v, step, lo, hi) => {
    let r = Math.round(v / step) * step;
    if (r > hi + 1e-9) r -= step;
    if (r < lo - 1e-9) r += step;
    r = Math.round(clamp(r, lo, hi) * 1e12) / 1e12;
    return Object.is(r, -0) ? 0 : r;
  };

  // ------------------------------------------------------------ pure helpers
  CH12.norm = (deg) => { let x = ((deg % 360) + 360) % 360; if (x >= 360 - 1e-12) x = 0; return clean(x); };
  CH12.arcDeg = (c, p, q) => {
    const C = pt(c), a = headingOf(C, pt(p)), b = headingOf(C, pt(q));
    return CH12.norm(b - a);
  };
  CH12.minorArc = (c, p, q) => Math.min(CH12.arcDeg(c, p, q), CH12.arcDeg(c, q, p));
  CH12.hits = (c, r, P, heading, o = {}) => {
    const eps = o.eps ?? 1e-9, C = pt(c), R = num(r), Q = pt(P), h = num(heading) * RAD;
    const d = [Math.cos(h), Math.sin(h)], f = sub(Q, C);
    const b = dot(f, d), cc = dot(f, f) - R * R, disc = b * b - cc;
    const at = (t) => ({ p: cleanPt([Q[0] + t * d[0], Q[1] + t * d[1]]), t: clean(t) });
    if (Math.abs(disc) <= eps * R * R) return [at(cc === 0 ? 0 : -b)];
    if (disc < 0) return [];
    // the stable pair of roots: q and cc / q (so a P on the circle gives exactly t = 0)
    const q = -b - (b >= 0 ? 1 : -1) * Math.sqrt(disc);
    const t1 = q, t2 = q === 0 ? 0 : cc / q;
    return [at(Math.min(t1, t2)), at(Math.max(t1, t2))];
  };

  // ------------------------------------------------------------ projections
  const upNormal = (d) => { let nn = [-d[1], d[0]]; if (nn[1] < -1e-9 || (Math.abs(nn[1]) <= 1e-9 && nn[0] < 0)) nn = [-nn[0], -nn[1]]; return Math.atan2(nn[1], nn[0]) / RAD; };
  CH12.onCircle = (c, r, o = {}) => {
    const from = o.from ?? 0, to = o.to ?? 360, snapDeg = o.snapDeg || null;
    const at = (deg) => { const C = pt(c), R = num(r); return cleanPt([C[0] + R * Math.cos(deg * RAD), C[1] + R * Math.sin(deg * RAD)]); };
    const param = (p) => {
      const C = pt(c), q = pt(p);
      const h = dist(q, C) < 1e-12 ? from : headingOf(C, q);
      let d = null;
      for (let k = -2; k <= 2 && d === null; k++) { const x = h + 360 * k; if (x >= from - 1e-9 && x <= to + 1e-9) d = x; }
      if (d === null) { const gap = (x) => Math.abs(wrap180(h - x)); d = gap(from) <= gap(to) ? from : to; }
      d = clamp(d, from, to);
      return snapDeg ? snapIn(d, snapDeg, from, to) : clean(d);
    };
    const proj = (p) => at(param(p));
    return Object.assign(proj, {
      kind: 'circle', step: snapDeg, deg: param, param, at, range: [from, to],
      tangent: (p) => { const d = param(p) * RAD; return [-Math.sin(d), Math.cos(d)]; },
      away: (p) => param(p),
      snapWorld: () => (snapDeg ? num(r) * snapDeg * RAD : 0),
    });
  };
  CH12.onSegment = (a, b, o = {}) => {
    const t0 = o.t0 ?? 0, t1 = o.t1 ?? 1, snapT = o.snapT || null;
    const at = (t) => { const A = pt(a), B = pt(b); return cleanPt([A[0] + t * (B[0] - A[0]), A[1] + t * (B[1] - A[1])]); };
    const param = (p) => {
      const A = pt(a), ab = sub(pt(b), A), L2 = dot(ab, ab);
      let t = L2 < 1e-24 ? t0 : dot(sub(pt(p), A), ab) / L2;
      t = clamp(t, t0, t1);
      return snapT ? snapIn(t, snapT, t0, t1) : clean(t);
    };
    const proj = (p) => at(param(p));
    return Object.assign(proj, {
      kind: 'segment', step: snapT, t: param, param, at,
      tangent: () => unitv(sub(pt(b), pt(a))),
      away: () => upNormal(sub(pt(b), pt(a))),
      snapWorld: () => (snapT ? snapT * dist(pt(a), pt(b)) : 0),
    });
  };
  const snapXY = (p, snap) => (snap ? [Math.round(p[0] / snap) * snap, Math.round(p[1] / snap) * snap] : p.slice());
  CH12.inDisk = (c, r, o = {}) => {
    const margin = o.margin ?? 0, snap = o.snap || null;
    const proj = (p) => {
      const C = pt(c), q = snapXY(pt(p), snap), R = num(r) - margin, d = dist(q, C);
      if (d <= R + 1e-12) return cleanPt(q);
      const u = unitv(sub(q, C));
      return cleanPt([C[0] + R * u[0], C[1] + R * u[1]]);
    };
    return Object.assign(proj, { kind: 'disk', away: (p) => headingOf(pt(c), pt(p)), snapWorld: () => snap || 0 });
  };
  CH12.outDisk = (c, r, o = {}) => {
    const margin = o.margin ?? 0, box = o.box || null, snap = o.snap || null;
    const inBox = (q) => (box ? [clamp(q[0], box[0], box[2]), clamp(q[1], box[1], box[3])] : q);
    const proj = (p) => {
      const C = pt(c), R = num(r) + margin;
      let q = inBox(snapXY(pt(p), snap));
      const d = dist(q, C);
      if (d < R) {
        const u = d < 1e-12 ? [0, -1] : unitv(sub(q, C));
        q = inBox([C[0] + R * u[0], C[1] + R * u[1]]);
      }
      return cleanPt(q);
    };
    return Object.assign(proj, { kind: 'outdisk', away: (p) => headingOf(pt(c), pt(p)), snapWorld: () => snap || 0 });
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
  // an Anim that runs fn once when it begins (an instant step inside a Succession)
  const call = (scene, fn) => own(scene, new E.Anim({ runTime: 0 }, { begin: fn }));
  // fade out whatever of ms() is on stage when the Anim begins
  const fadeOnStage = (scene, ms, runTime = 0.5) => lazy(scene, runTime, () => {
    const on = [...new Set(ms().filter((m) => m && m.scene))];
    return on.length ? E.AnimGroup(on.map((m) => E.FadeOut(m, { runTime }))) : null;
  });
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) {
      if (sizeCache.size > 800) sizeCache.clear();
      const m = content ? W.measure(content, { tex: true, size }) : { w: 0, h: 0 };
      if (!document.fonts || document.fonts.status === 'loaded') sizeCache.set(key, m);
      return m;
    }
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const tex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const plain = (s) => String(s).replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}$^_]/g, '').replace(/\s+/g, ' ').trim();
  const boxOf = (pts, pad) => [Math.min(...pts.map((p) => p[0])) - pad, Math.min(...pts.map((p) => p[1])) - pad, Math.max(...pts.map((p) => p[0])) + pad, Math.max(...pts.map((p) => p[1])) + pad];
  const area = (scene) => { const b = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 }, S = scene.size; return { b, S, left: b.left, right: S.w - b.right, top: b.top, bottom: S.h - b.bottom, w: S.w - b.left - b.right }; };
  const dashOf = (d) => (Array.isArray(d) ? d.join(' ') : d || null);
  // a mob shown only while vis() is true (on top of its own opacity, which FadeIn and FadeOut own)
  function gate(mob, vis) {
    const d0 = mob.draw.bind(mob);
    mob.draw = (sc) => {
      d0(sc);
      if (!mob.el || vis()) return;
      if (mob instanceof E.Label) mob.el.style.opacity = 0; else mob.el.setAttribute('opacity', 0);
    };
    return mob;
  }
  // the heading in the middle of the widest gap between the given headings (for a name that keeps clear of its lines)
  const widestGap = (hs, fallback = -135) => {
    if (!hs.length) return fallback;
    const s = hs.map(CH12.norm).sort((a, b) => a - b);
    let best = -1, at = fallback;
    for (let i = 0; i < s.length; i++) {
      const a = s[i], b = i + 1 < s.length ? s[i + 1] : s[0] + 360, g = b - a;
      if (g > best + 1e-9) { best = g; at = a + g / 2; }
    }
    return at;
  };
  // a screen box [x0, y0, x1, y1] for a label of size m centered at (x, y)
  const boxAt = (x, y, m, padPx = 0) => [x - m.w / 2 - padPx, y - m.h / 2 - padPx, x + m.w / 2 + padPx, y + m.h / 2 + padPx];
  // does screen segment pq cross box [x0, y0, x1, y1]? (Liang-Barsky)
  const segHitsBox = (p, q, b) => {
    const dx = q[0] - p[0], dy = q[1] - p[1];
    let t0 = 0, t1 = 1;
    for (const [pp, qq] of [[-dx, p[0] - b[0]], [dx, b[2] - p[0]], [-dy, p[1] - b[1]], [dy, b[3] - p[1]]]) {
      if (Math.abs(pp) < 1e-12) { if (qq < 0) return false; continue; }
      const r = qq / pp;
      if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
      if (t0 > t1) return false;
    }
    return true;
  };
  const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  // where a world label is drawn now (screen px box), or null
  const labelBox = (lab, scene) => {
    if (!lab || !lab.scene || !lab.content) return null;
    const p = lab.point(), m = measureTex(lab.content, lab.size * ui(scene));
    return boxAt(p[0] + lab.dx, p[1] + lab.dy, m);
  };

  // the screen boxes of the CH12.handle labels on stage (a name a handle carries is an obstacle like a point's name)
  const handleLabelBoxes = (scene) => {
    const out = [];
    for (const m of scene.mobs) { if (!m.ch12HandleLabel || !m.el) continue; const bx = labelBox(m, scene); if (bx) out.push(bx); }
    return out;
  };

  // ------------------------------------------------------------ CH12.handle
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
    let state = fit(p0);                       // the projection's param (angle or t), or the point
    H.p = () => (byParam ? proj.at(state) : state.slice());
    H.value = () => st.value(H.p());
    H.draft = () => ({ p: H.p(), value: H.value() });
    const f2 = (v) => { const s = v.toFixed(2); return s === '-0.00' ? '0.00' : s; };
    const vtext = (p) => (st.valueText ? String(st.valueText(p)) : `${f2(p[0])}, ${f2(p[1])}`);

    const ring = new E.Dot(H.p(), { r: 14, style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z: st.z + 1 });
    const dotM = new E.Dot(H.p(), { r: 8, style: { fill: WHITE, stroke: '#000000', width: 2.5 }, z: st.z + 2 });
    const hit = new E.Dot(H.p(), { r: 22, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: st.z + 3,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': plain(st.label) || st.id, 'data-handle': st.id, 'aria-valuetext': vtext(H.p()) } });
    for (const m of [ring, dotM, hit]) m.addUpdater(() => { m.p = H.p(); });
    let label = null;
    if (st.label) {
      label = new E.Label(tex(String(st.label)), { at: H.p, size: 19, color: WHITE, z: st.z + 4 });
      label.ch12HandleLabel = true;            // arc labels and a circle's center name keep off it
      label.addUpdater(() => {
        const d = st.labelDir === 'auto' ? (proj && proj.away ? proj.away(H.p()) : 45) : num(st.labelDir);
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
    const sync = () => { if (hit.el) hit.el.setAttribute('aria-valuetext', vtext(H.p())); scene.requestRender(); };
    const place = (q) => {
      const next = fit(q);
      if (same(next, state)) return false;
      state = next;
      sync();
      emit('change');
      return true;
    };
    const release = () => { H.releases.push(H.draft()); emit('release'); };
    H.on = (kind, fn) => {
      if (typeof kind === 'function') { fn = kind; kind = 'change'; }
      if (!listeners[kind]) throw new Error(`CH12.handle: no event "${kind}"`);
      listeners[kind].push(fn);
      return H;
    };
    H.setDraft = (q) => {
      if (q === undefined || q === null) return H;
      state = fit(q);
      sync();
      emit('change');
      return H;
    };
    const pressParts = () => [dotM.el, ring.el];
    const press = () => { if (root.KEY && dotM.el) KEY.down(pressParts(), 3 * ui(scene)); };
    const unpress = () => { if (root.KEY && dotM.el) KEY.up(pressParts()); };
    let grab = null;                           // pointer offset from the handle's center, in px
    W.draggable(hit.el, {
      start: (e) => {
        if (H.locked) { grab = null; return; }
        const q = scene.cam.toScreen(H.p()), m = W.local(scene, e);
        grab = [q[0] - m[0], q[1] - m[1]];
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
      const plus = e.key === 'ArrowRight' || e.key === 'ArrowUp';
      if (!keyHeld) { keyHeld = true; press(); }
      if (byParam) {
        // along the circle or segment: step the angle (degrees) or t itself
        const k = (e.shiftKey ? 5 : 1) * keyParamStep();
        for (let i = 1; i <= 40; i++) if (place(proj.at(state + (plus ? k : -k) * i))) break;
        return;
      }
      const v = KEYS[e.key];
      const stepW = (st.keyStep ?? ((proj && proj.snapWorld && proj.snapWorld()) || (!proj && st.snap) || 0.1)) * (e.shiftKey ? 5 : 1);
      const p = H.p();
      for (let i = 1; i <= 40; i++) if (place([p[0] + v[0] * stepW * i, p[1] + v[1] * stepW * i])) break;
    });
    // one key step in the projection's own parameter (degrees along a circle, t along a segment): keyStep, else the
    // projection's snap (snapDeg, snapT), else 1 degree or 0.1 units
    const keyParamStep = () => {
      if (st.keyStep != null) return st.keyStep;
      if (proj.step) return proj.step;
      return proj.kind === 'circle' ? 1 : 0.1 / (dist(proj.at(0), proj.at(1)) || 1);
    };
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
      return own(scene, E.AnimGroup([E.Create(dotM, { runTime: rt }), E.Create(hit, { runTime: rt }), label && E.Write(label, { runTime: 0.5 }),
        call(scene, () => { if (!ring.scene) scene.add(ring); })]));
    };
    H.hide = () => fadeOnStage(scene, () => H.mobs, 0.4);
    H.flash = () => own(scene, E.AnimGroup([E.Indicate(dotM, { scale: 1.6, runTime: 0.8 }), label && E.Indicate(label, { scale: 1.2, runTime: 0.8 })]));
    // on a full circle (onCircle with a 360-degree range) the handle goes the short way round unless dir says 'ccw' or 'cw'
    const fullCircle = byParam && proj.kind === 'circle' && proj.range && proj.range[1] - proj.range[0] >= 360 - 1e-9;
    H.moveTo = (target, mo = {}) => {
      const dir = mo.dir || 'short';
      let from = null, to = null, end = null;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 0.8 }, {
        begin: () => {
          from = byParam ? state : H.p(); end = fit(target); to = end;
          if (fullCircle) {
            const d = CH12.norm(end - from);
            to = from + (dir === 'ccw' ? d : dir === 'cw' ? (d === 0 ? 0 : d - 360) : wrap180(end - from));
          }
        },
        update: (a) => {
          const next = byParam ? lerp(from, to, a) : (proj ? fit([lerp(from[0], to[0], a), lerp(from[1], to[1], a)]) : [lerp(from[0], to[0], a), lerp(from[1], to[1], a)]);
          if (same(next, state)) return;
          state = next; sync(); emit('change');
        },
        finish: () => {
          if (end === null) end = fit(target);
          const moved = !(byParam ? Math.abs(proj.at(end)[0] - H.p()[0]) < 1e-12 && Math.abs(proj.at(end)[1] - H.p()[1]) < 1e-12 : same(end, state));
          state = end; sync();
          if (moved) emit('change');
        },
      }));
    };
    H.region = (pad = 0.5) => { const p = H.p(); return [p[0] - pad, p[1] - pad, p[0] + pad, p[1] + pad]; };
    H.destroy = () => { scene.remove(...H.mobs); };
    return H;
  }
  CH12.handle = handle;

  // ------------------------------------------------------------ CH12.circle
  function circle(scene, o = {}) {
    const st = Object.assign({ c: [0, 0], r: 3, color: WHITE, width: 2, center: 'O', centerDir: 'auto', points: {}, nameSize: 18, z: 5 }, o);
    let cSrc = st.c, rSrc = st.r;
    const K = {};
    K.c = () => pt(cSrc).slice();
    K.r = () => num(rSrc);
    // ids reserved for the center: its own name, and 'O' while the center is marked. With center: false nothing is reserved
    // ('O' still gives the center until a point takes that id, e.g. an outside point named O).
    const centerIds = new Set();
    if (st.center !== false) centerIds.add('O');
    if (typeof st.center === 'string' && st.center) centerIds.add(st.center);
    const points = new Map();                  // id -> entry
    const isCenter = (id) => centerIds.has(id) || (id === 'O' && st.center === false && !points.has('O'));
    const segs = [], arcs = [];
    let shown = false;

    // the circle itself: drawn from its rightmost point counterclockwise
    const ring = new E.PathMob([[0, 0], [1, 0]], { stroke: st.color, width: st.width, z: st.z });
    ring.addUpdater(() => { const C = K.c(), R = K.r(), pts = []; for (let i = 0; i <= 120; i++) pts.push(polar(C, R, i * 3)); ring.pts = pts; });
    let cDot = null, cName = null;
    if (st.center !== false) {
      cDot = new E.Dot(K.c(), { r: 4, style: { fill: st.color, stroke: 'none', width: 0 }, z: st.z + 2 });
      cDot.addUpdater(() => { cDot.p = K.c(); });
      if (st.center) {
        cName = new E.Label(tex(String(st.center)), { at: K.c, size: st.nameSize, color: st.color, z: st.z + 3 });
        cName.addUpdater(() => {
          const C = K.c(), hs = [];
          for (const e of points.values()) { if (!vis(e)) continue; const p = posOf(e); if (dist(p, C) > 1e-9) hs.push(headingOf(C, p)); }
          for (const S of segs) {
            if (!S.line.scene) continue;
            const [a, b] = S.ends();
            if (dist(a, C) < 1e-6 && dist(b, C) > 1e-6) hs.push(headingOf(C, b));
            if (dist(b, C) < 1e-6 && dist(a, C) > 1e-6) hs.push(headingOf(C, a));
          }
          const m = measureTex(cName.content, cName.size * ui(scene)), u = ui(scene), q = scene.cam.toScreen(C);
          // the name's box at a heading, and the straight lines of the figure (chords, secant lines) it must not touch
          const at = (deg) => { const ux = Math.cos(deg * RAD), uy = Math.sin(deg * RAD), off = 10 * u + half(m, ux, uy); return { ux, uy, off, box: boxAt(q[0] + ux * off, q[1] - uy * off, m, 2 * u) }; };
          const lines = [];
          for (const mob of scene.mobs) {
            if (!(mob instanceof E.PathMob) || mob === ring || !mob.el || mob.space !== 'world' || mob.pts.length !== 2) continue;
            lines.push(mob.pts.map((p) => scene.cam.toScreen(p)));
          }
          const names = handleLabelBoxes(scene);
          const want = st.centerDir === 'auto' ? widestGap(hs) : num(st.centerDir);
          let best = at(want);
          if (st.centerDir === 'auto') {
            for (let k = 0; k < 36; k++) {
              const c = at(want + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 10);
              if (!lines.some((l) => segHitsBox(l[0], l[1], c.box)) && !names.some((b) => overlap(b, c.box))) { best = c; break; }
            }
          }
          const ux = best.ux, uy = best.uy, off = best.off;
          cName.dx = ux * off; cName.dy = -uy * off;
        });
      }
    }

    const posOf = (e) => {
      if (e.mode === 'fn') { const p = pt(e.fn); if (p && Number.isFinite(p[0]) && Number.isFinite(p[1])) e.last = p.slice(); return e.last || K.c(); }
      return polar(K.c(), e.k * K.r(), e.deg);
    };
    const vis = (e) => (e.vis ? !!e.vis() : true);
    const entry = (id) => { const e = points.get(id); if (!e) throw new Error(`CH12.circle: no point "${id}"`); return e; };
    const makeEntry = (id, spec, ao = {}) => {
      const e = { id, mode: 'deg', deg: 0, k: 1, fn: null, last: null, vis: ao.vis || null, quiet: !!ao.quiet, nameDir: 'out' };
      let name = id, nameDir = 'out', useDot = true;
      if (typeof spec === 'number') { e.deg = spec; }
      else if (typeof spec === 'function') { e.mode = 'fn'; e.fn = spec; }
      else if (Array.isArray(spec)) { e.mode = 'fn'; e.fn = spec.slice(); }
      else if (spec && typeof spec === 'object') {
        if (spec.at !== undefined) { e.mode = 'fn'; e.fn = typeof spec.at === 'function' ? spec.at : spec.at.slice(); } else e.deg = spec.deg ?? 0;
        if (spec.name !== undefined) name = spec.name;
        if (spec.nameDir !== undefined) nameDir = spec.nameDir;
        if (spec.dot === false) useDot = false;
      }
      if (ao.name !== undefined) name = ao.name;
      if (ao.nameDir !== undefined) nameDir = ao.nameDir;
      if (ao.dot === false) useDot = false;
      e.nameDir = nameDir;
      if (useDot) {
        e.dot = gate(new E.Dot(posOf(e), { r: 4, style: { fill: st.color, stroke: 'none', width: 0 }, z: st.z + 2 }), () => vis(e));
        e.dot.addUpdater(() => { e.dot.p = posOf(e); });
      }
      if (name !== false && name !== null && name !== '') {
        e.label = gate(new E.Label(tex(String(name)), { at: () => posOf(e), size: st.nameSize, color: st.color, z: st.z + 3 }), () => vis(e));
        e.label.addUpdater(() => {
          const P = posOf(e), C = K.c();
          let h;
          if (e.nameDir === 'out' || e.nameDir === undefined) h = dist(P, C) < 1e-9 ? 90 : headingOf(C, P);
          else h = num(e.nameDir);
          const ux = Math.cos(h * RAD), uy = Math.sin(h * RAD);
          const m = measureTex(e.label.content, e.label.size * ui(scene)), off = 0.35 * scene.cam.s + half(m, ux, uy);
          e.label.dx = ux * off; e.label.dy = -uy * off;
        });
      }
      e.mobs = () => [e.dot, e.label].filter(Boolean);
      return e;
    };
    K._entry = (id) => entry(id);
    K._reserved = (id) => centerIds.has(id);
    K.has = (id) => isCenter(id) || points.has(id);
    K.visible = (id) => isCenter(id) || (points.has(id) && vis(points.get(id)));
    K.pt = (id) => {
      if (isCenter(id)) return K.c;
      entry(id);
      let last = null;
      return () => { const e = points.get(id); if (e) last = posOf(e); return last || K.c(); };
    };
    K.deg = (id) => {
      if (isCenter(id)) return 0;
      const e = entry(id), C = K.c(), P = posOf(e);
      return CH12.norm(Math.round(headingOf(C, P) * 1e9) / 1e9); // 120, not 120.000000000003
    };
    K.add = (id, spec, ao = {}) => {
      if (centerIds.has(id)) throw new Error(`CH12.circle: "${id}" names the center`);
      if (points.has(id)) K.remove(id);
      const e = makeEntry(id, spec, ao);
      points.set(id, e);
      if (shown && !e.quiet) scene.add(...e.mobs());
      return K;
    };
    K.remove = (id) => {
      const e = points.get(id);
      if (!e) return K;
      scene.remove(...e.mobs());
      points.delete(id);
      return K;
    };
    // a new id for an entry (secants rename): same mobs, new key and name
    K._rename = (oldId, newId) => {
      const e = entry(oldId);
      if (oldId === newId) return;
      if (points.has(newId)) throw new Error(`CH12.circle: point "${newId}" exists`);
      if (centerIds.has(newId)) throw new Error(`CH12.circle: "${newId}" names the center`);
      points.delete(oldId);
      e.id = newId;
      if (e.label) e.label.setContent(tex(String(newId)));
      points.set(newId, e);
    };
    K.setDeg = (id, deg) => { const e = entry(id); e.mode = 'deg'; e.deg = deg; e.k = 1; e.fn = null; scene.requestRender(); return K; };
    K.follow = (id, fn) => {
      const e = entry(id);
      if (fn) { e.mode = 'fn'; e.fn = fn; }
      else {
        const C = K.c(), P = posOf(e), R = K.r();
        e.mode = 'deg'; e.deg = dist(P, C) < 1e-12 ? 0 : headingOf(C, P); e.k = R > 0 ? dist(P, C) / R : 1; e.fn = null;
      }
      scene.requestRender();
      return K;
    };
    K.moveTo = (id, deg, mo = {}) => {
      const dir = mo.dir || 'short';
      let e = null, d0 = 0, k0 = 1, sweep = 0;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1 }, {
        begin: () => {
          e = entry(id);
          const C = K.c(), P = posOf(e), R = K.r();
          d0 = e.mode === 'deg' ? e.deg : (dist(P, C) < 1e-12 ? deg : headingOf(C, P));
          k0 = e.mode === 'deg' ? e.k : (R > 0 ? dist(P, C) / R : 1);
          const d = CH12.norm(deg - d0);
          sweep = dir === 'ccw' ? d : dir === 'cw' ? (d === 0 ? 0 : d - 360) : (d > 180 ? d - 360 : d);
          e.mode = 'deg'; e.fn = null;
        },
        update: (a) => { e.deg = d0 + sweep * a; e.k = lerp(k0, 1, a); },
        finish: () => { e = e || entry(id); e.mode = 'deg'; e.fn = null; e.deg = deg; e.k = 1; scene.requestRender(); },
      }));
    };
    K.to = (target = {}, mo = {}) => {
      let c0 = null, r0 = 0, c1 = null, r1 = 0;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1.2 }, {
        begin: () => { c0 = K.c(); r0 = K.r(); c1 = target.c !== undefined ? pt(target.c).slice() : null; r1 = target.r !== undefined ? num(target.r) : r0; },
        update: (a) => {
          if (c1) cSrc = [lerp(c0[0], c1[0], a), lerp(c0[1], c1[1], a)];
          rSrc = lerp(r0, r1, a);
        },
        finish: () => {
          if (target.c !== undefined) cSrc = typeof target.c === 'function' ? target.c : target.c.slice();
          if (target.r !== undefined) rSrc = target.r;
          scene.requestRender();
        },
      }));
    };
    const centerMobs = () => [cDot, cName].filter(Boolean);
    K.show = (so = {}) => {
      const rt = so.runTime ?? 1, lag = so.lag ?? 0.1;
      const items = [];
      if (cDot) items.push(E.FadeIn(cDot, { runTime: 0.4 }));
      if (cName) items.push(E.Write(cName, { runTime: 0.5 }));
      for (const e of points.values()) {
        if (e.quiet) continue;
        if (e.dot) items.push(E.FadeIn(e.dot, { runTime: 0.4 }));
        if (e.label) items.push(E.Write(e.label, { runTime: 0.5 }));
      }
      const steps = [call(scene, () => { shown = true; }), E.Create(ring, { runTime: rt })];
      if (items.length) steps.push(E.LaggedStart(items, { lagRatio: lag }));
      return own(scene, E.Succession(steps));
    };
    K.hide = () => lazy(scene, 0.5, () => {
      shown = false;
      const on = [...new Set(K.mobs.filter((m) => m && m.scene))];
      return on.length ? E.AnimGroup(on.map((m) => E.FadeOut(m, { runTime: 0.5 }))) : null;
    });
    K.flash = () => own(scene, E.AnimGroup([E.ShowPassingFlash(ring, { color: st.color, runTime: 1 }), ...[...points.values()].filter((e) => e.label && !e.quiet).map((e) => E.Indicate(e.label, { scale: 1.2, runTime: 1 }))]));

    // ---------------- live segments
    const idVis = (id) => () => K.visible(id);
    K.seg = (a, b, so = {}) => {
      const opts = Object.assign({ side: 'auto', away: K.c }, so);
      if (so.labelSide !== undefined) { opts.side = so.labelSide; delete opts.labelSide; }
      const S = CH5.seg(scene, K.pt(a), K.pt(b), opts);
      const va = idVis(a), vb = idVis(b), v = () => va() && vb();
      for (const m of S.mobs) gate(m, v);
      segs.push(S);
      return S;
    };

    // ---------------- measured arcs
    K.arc = (a, b, ao = {}) => {
      const so = Object.assign({ dir: 'ccw', via: null, color: WHITE, width: 5, label: '', labelColor: null, labelGap: 0.45, size: 18, z: st.z + 1 }, ao);
      const A = K.pt(a), B = K.pt(b), V = so.via ? K.pt(so.via) : null;
      const sweep = () => {
        const C = K.c(), ccw = CH12.arcDeg(C, A(), B());
        if (V) return CH12.arcDeg(C, A(), V()) <= ccw + 1e-9 ? ccw : -CH12.arcDeg(C, B(), A());
        return so.dir === 'cw' ? -CH12.arcDeg(C, B(), A()) : ccw;
      };
      const start = () => headingOf(K.c(), A());
      const T = {};
      T.measure = () => Math.abs(sweep());
      T.mid = () => polar(K.c(), K.r(), start() + sweep() / 2);
      const path = new E.PathMob([[0, 0], [1, 0]], { stroke: so.color, width: so.width, z: so.z, cap: 'round' });
      path.addUpdater(() => {
        const C = K.c(), R = K.r(), a0 = start(), s = sweep(), n = Math.max(2, Math.ceil(Math.abs(s) / 2)), pts = [];
        for (let i = 0; i <= n; i++) pts.push(polar(C, R, a0 + s * i / n));
        path.pts = pts;
      });
      const content = () => {
        const L = so.label, m = T.measure();
        if (L === 'measure') return `${Math.round(m)}^\\circ`;
        if (typeof L === 'function') return L(m);
        return L || '';
      };
      const lab = new E.Label(content() || '\\,', { at: () => polar(K.c(), K.r(), start() + sweep() / 2), size: so.size, color: so.labelColor || so.color, z: so.z + 2 });
      T.box = null;
      lab.addUpdater(() => {
        const c = content();
        if (c && c !== lab.content) lab.setContent(c);
        lab.color = so.labelColor || so.color;
        lab.size = so.size;
        const C = K.c(), R = K.r(), u = ui(scene), s = sweep(), a0 = start(), mid = a0 + s / 2, k = scene.cam.s;
        const m = measureTex(lab.content, lab.size * u);
        const obstacles = [];
        for (const e of points.values()) { if (!vis(e) || !e.label || !e.label.scene) continue; const bx = labelBox(e.label, scene); if (bx) obstacles.push(bx); }
        if (cName && cName.scene) { const bx = labelBox(cName, scene); if (bx) obstacles.push(bx); }
        obstacles.push(...handleLabelBoxes(scene));
        for (const other of arcs) { if (other === T) break; if (other.box && other.lab.scene) obstacles.push(other.box); }
        // slide along the circle (within the arc when it can), then further out, until the label is clear of the obstacles
        const place = (deg, extra) => {
          const h = deg * RAD, ux = Math.cos(h), uy = Math.sin(h);
          const off = Math.max(so.labelGap * k, half(m, ux, uy) + 6 * u) + extra;
          const q = scene.cam.toScreen(polar(C, R, deg));
          return { deg, ux, uy, off, box: boxAt(q[0] + ux * off, q[1] - uy * off, m, 2 * u) };
        };
        let best = place(mid, 0);
        const clear = (c) => !obstacles.some((b) => overlap(b, c.box));
        if (!clear(best)) {
          let found = null;
          const span = Math.max(8, Math.abs(s) / 2 + 12);
          // within the arc (and a little past its ends) first, then further round the circle
          for (const [d0, d1] of [[3, span], [span + 3, Math.max(span + 3, 60)]]) {
            for (let push = 0; push <= 3 && !found; push++) {
              for (let d = d0; d <= d1 && !found; d += 3) {
                for (const sg of [1, -1]) { const c = place(mid + sg * d, push * 6 * u); if (clear(c)) { found = c; break; } }
              }
            }
          }
          if (found) best = found;
        }
        lab.at = () => polar(K.c(), K.r(), best.deg);
        lab.dx = best.ux * best.off; lab.dy = -best.uy * best.off;
        T.box = best.box;
      });
      const v = () => K.visible(a) && K.visible(b);
      gate(path, v); gate(lab, () => v() && !!content());
      T.path = path; T.lab = lab; T.label = lab;
      T.mobs = [path, lab];
      T.show = (sh = {}) => {
        const rt = sh.runTime ?? 0.8;
        const steps = [E.Create(path, { runTime: rt })];
        if (content()) steps.push(E.Write(lab, { runTime: 0.5 }));
        return own(scene, E.Succession(steps));
      };
      T.hide = () => fadeOnStage(scene, () => T.mobs, 0.4);
      T.recolor = (color, ro = {}) => {
        let c0 = null, l0 = null;
        const labelFollows = !so.labelColor;
        return own(scene, new E.Anim({ runTime: ro.runTime ?? 0.6 }, {
          begin: () => { c0 = so.color; l0 = so.labelColor || so.color; },
          update: (t) => { path.style.stroke = E.lerpColor(c0, color, t); if (labelFollows) lab.color = E.lerpColor(l0, color, t); },
          finish: () => { so.color = color; path.style.stroke = color; if (labelFollows) so.labelColor = null; scene.requestRender(); },
        }));
      };
      T.flash = () => own(scene, E.AnimGroup([E.ShowPassingFlash(path, { color: so.color, runTime: 1, strokeWidth: so.width + 3 }), content() && E.Indicate(lab, { scale: 1.25, runTime: 1 })]));
      T.set = (sv = {}) => {
        if (sv.color !== undefined) { so.color = sv.color; path.style.stroke = sv.color; }
        if (sv.width !== undefined) { so.width = sv.width; path.style.width = sv.width; }
        if (sv.labelColor !== undefined) so.labelColor = sv.labelColor;
        if (sv.label !== undefined) {
          so.label = sv.label;
          const c = content();
          if (c) { lab.setContent(c); if (path.scene && path.partial[1] >= 1 && !lab.scene) scene.add(lab); }
        }
        scene.requestRender();
        return T;
      };
      arcs.push(T);
      return T;
    };

    Object.defineProperty(K, 'mobs', { get: () => [...new Set([ring, ...centerMobs(), ...[...points.values()].flatMap((e) => e.mobs()), ...segs.flatMap((S) => S.mobs), ...arcs.flatMap((T) => T.mobs)].filter(Boolean))] });
    K.region = (pad = 0.5) => {
      const C = K.c(), R = K.r(), pts = [[C[0] - R, C[1] - R], [C[0] + R, C[1] + R]];
      const nameReach = 0.35 + 0.45;
      for (const e of points.values()) {
        if (!vis(e)) continue;
        const P = posOf(e);
        pts.push(P);
        if (e.label) { const h = e.nameDir === 'out' ? (dist(P, C) < 1e-9 ? 90 : headingOf(C, P)) : num(e.nameDir); pts.push(polar(P, nameReach, h)); }
      }
      for (const T of arcs) { if (!T.lab.scene && !T.path.scene) continue; const m = T.mid(); const h = headingOf(C, m); pts.push(polar(m, 0.45 + 0.4, h)); }
      return boxOf(pts, pad);
    };
    K.destroy = () => { scene.remove(...K.mobs); };
    // the points given at the start
    for (const id in st.points) K.add(id, st.points[id]);
    return K;
  }
  CH12.circle = circle;

  // ------------------------------------------------------------ CH12.secants
  let secantsMade = 0;                         // a number per secants, for its temporary keys in rename
  function secants(scene, circ, o = {}) {
    const st = Object.assign({ P: [0, 0], pName: 'P', lines: [], box: null, colors: {}, width: 2, z: 7 }, o);
    let pSrc = st.P;
    const S = {};
    const Pn = () => pt(pSrc).slice();
    const L = st.lines.map((l) => ({ h: l.h ?? 0, names: (l.names || []).slice(0, 2), color: l.color || WHITE, dash: dashOf(l.dash) }));
    const H = (i) => num(L[i].h);
    const crossings = (i) => CH12.hits(circ.c(), circ.r(), Pn(), H(i));
    S.count = (i) => crossings(i).length;
    S.inside = () => dist(Pn(), circ.c()) < circ.r() - 1e-9;

    // two slots per line: ahead (larger t) and other; each is a function point and a visibility test
    const slots = L.map((l, i) => {
      const last = { ahead: null, other: null };
      const ahead = () => { const hs = crossings(i); const h = hs.length ? hs[hs.length - 1] : null; if (h) last.ahead = h.p; return last.ahead || Pn(); };
      const other = () => { const hs = crossings(i); if (hs.length === 2) last.other = hs[0].p; return last.other || last.ahead || Pn(); };
      return { ahead, other, aheadVis: () => crossings(i).length >= 1, otherVis: () => crossings(i).length === 2 };
    });
    // a crossing's name: outward from the center, turned up to 60 degrees off its own line
    const clearOf = (i, fn) => () => {
      const X = fn(), out = headingOf(circ.c(), X), h = H(i);
      const off = (d) => Math.min(...[h, h + 180].map((x) => Math.abs(wrap180(d - x))));
      let best = out, score = -1;
      for (let k = 0; k <= 12; k++) {
        const d = out + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 10, sc = Math.min(off(d), 50) - Math.abs(d - out) / 100;
        if (sc > score + 1e-9) { score = sc; best = d; }
      }
      return best;
    };
    L.forEach((l, i) => {
      const [na, no] = l.names;
      if (na) circ.add(na, slots[i].ahead, { quiet: true, vis: slots[i].aheadVis, nameDir: clearOf(i, slots[i].ahead) });
      if (no) circ.add(no, slots[i].other, { quiet: true, vis: slots[i].otherVis, nameDir: clearOf(i, slots[i].other) });
    });
    const crossingEntries = () => L.flatMap((l) => l.names.filter((n) => n && circ.has(n)).map((n) => circ._entry(n)));

    // the full lines, as two halves from P (so they draw on from P outward)
    const clipT = (P, d, box) => {
      let t0 = -1e4, t1 = 1e4;
      const [x0, y0, x1, y1] = box;
      for (const [pp, qq] of [[-d[0], P[0] - x0], [d[0], x1 - P[0]], [-d[1], P[1] - y0], [d[1], y1 - P[1]]]) {
        if (Math.abs(pp) < 1e-15) { if (qq < 0) return [0, 0]; continue; }
        const r = qq / pp;
        if (pp < 0) t0 = Math.max(t0, r); else t1 = Math.min(t1, r);
      }
      return t0 > t1 ? [0, 0] : [t0, t1];
    };
    const span = (i) => {
      const P = Pn(), h = H(i) * RAD, d = [Math.cos(h), Math.sin(h)];
      let t0, t1;
      if (st.box) [t0, t1] = clipT(P, d, st.box);
      else {
        const hs = crossings(i);
        let ts = hs.map((x) => x.t);
        if (!ts.length) { const tc = dot(sub(circ.c(), P), d); ts = [tc - circ.r(), tc + circ.r()]; }
        t0 = Math.min(0, ...ts) - 1; t1 = Math.max(0, ...ts) + 1;
      }
      return { P, d, t0, t1 };
    };
    const halves = L.map((l, i) => {
      const mk = (sgn) => {
        const m = new E.PathMob([[0, 0], [0, 0]], { stroke: l.color, width: st.width, z: st.z, cap: 'round' });
        if (l.dash) m.style.dash = l.dash;
        m.addUpdater(() => { const s = span(i), t = sgn > 0 ? Math.max(0, s.t1) : Math.min(0, s.t0); m.pts = [s.P, [s.P[0] + t * s.d[0], s.P[1] + t * s.d[1]]]; });
        return m;
      };
      return [mk(1), mk(-1)];
    });
    const pDot = new E.Dot(Pn(), { r: 4, style: { fill: WHITE, stroke: 'none', width: 0 }, z: st.z + 3 });
    pDot.addUpdater(() => { pDot.p = Pn(); });
    let pLab = null;
    if (st.pName) {
      pLab = new E.Label(tex(String(st.pName)), { at: Pn, size: 18, color: WHITE, z: st.z + 4 });
      pLab.addUpdater(() => {
        const hs = L.flatMap((l, i) => [H(i), H(i) + 180]);
        const h = widestGap(hs) * RAD, ux = Math.cos(h), uy = Math.sin(h);
        const m = measureTex(pLab.content, pLab.size * ui(scene)), off = 10 * ui(scene) + half(m, ux, uy);
        pLab.dx = ux * off; pLab.dy = -uy * off;
      });
    }
    const pieces = new Map();
    S.pt = (name) => (name === st.pName ? Pn : circ.pt(name));
    S.len = (name) => (circ.visible(name) ? dist(Pn(), S.pt(name)()) : NaN);
    S.angle = () => {
      if (L.length < 2) return NaN;
      const n0 = L[0].names[0], n1 = L[1].names[0];
      if (!n0 || !n1 || !circ.visible(n0) || !circ.visible(n1)) return NaN;
      const P = Pn(), a = sub(circ.pt(n0)(), P), b = sub(circ.pt(n1)(), P);
      if (len(a) < 1e-12 || len(b) < 1e-12) return NaN;
      return Math.acos(clamp(dot(a, b) / (len(a) * len(b)), -1, 1)) / RAD;
    };
    S.piece = (name) => {
      if (pieces.has(name)) return pieces.get(name);
      const seg = CH5.seg(scene, Pn, circ.pt(name), { color: st.colors[name] || WHITE, width: st.width + 1.5, z: st.z + 1 });
      for (const m of seg.mobs) gate(m, () => circ.visible(name));
      pieces.set(name, seg);
      return seg;
    };
    S.setP = (p) => { pSrc = typeof p === 'function' ? p : pt(p).slice(); scene.requestRender(); return S; };
    S.moveTo = (p, mo = {}) => {
      let a0 = null, a1 = null;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1.2 }, {
        begin: () => { a0 = Pn(); a1 = pt(p).slice(); },
        update: (t) => { pSrc = [lerp(a0[0], a1[0], t), lerp(a0[1], a1[1], t)]; },
        finish: () => { pSrc = typeof p === 'function' ? p : pt(p).slice(); scene.requestRender(); },
      }));
    };
    S.setHeading = (i, h) => { L[i].h = h; scene.requestRender(); return S; };
    S.turnTo = (i, h, mo = {}) => {
      let h0 = 0;
      return own(scene, new E.Anim({ runTime: mo.runTime ?? 1 }, {
        begin: () => { h0 = H(i); },
        update: (t) => { L[i].h = lerp(h0, h, t); },
        finish: () => { L[i].h = h; scene.requestRender(); },
      }));
    };
    // rename(i, [ahead, other]): the crossings of line i take new names. A name another line of these secants holds moves over:
    // that crossing takes the name line i gives up (inside [A, D] and [B, C] become [A, C] and [B, D] outside). Every name is
    // checked before anything changes, so a refusal leaves the figure as it was.
    const secId = ++secantsMade;
    const slotFn = (j, k) => (k === 0 ? slots[j].ahead : slots[j].other);
    const slotVis = (j, k) => (k === 0 ? slots[j].aheadVis : slots[j].otherVis);
    S.rename = (i, names) => {
      if (!L[i]) throw new Error(`CH12.secants: no line ${i}`);
      const want = [names[0] || null, names[1] || null];
      const [oa, oo] = L[i].names, [na, no] = want;
      if (na && na === no) throw new Error(`CH12.secants: line ${i} cannot name both crossings "${na}"`);
      if (na === oa && no === oo) return S;
      if (na === oo && no === oa && na && no) {
        // the two names change places: each keeps its dot and label, and takes the other slot
        const sl = slots[i], ea = circ._entry(oa), eo = circ._entry(oo);
        ea.fn = sl.other; ea.vis = sl.otherVis; ea.last = null;
        eo.fn = sl.ahead; eo.vis = sl.aheadVis; eo.last = null;
        [ea.nameDir, eo.nameDir] = [eo.nameDir, ea.nameDir];
        L[i].names = [na, no];
        scene.requestRender();
        return S;
      }
      // every slot's name now and after: line i takes its new names; a slot of another line that held one of them takes a
      // name line i gives up (the one from the same end when it is free)
      const cur = L.map((l) => [l.names[0] || null, l.names[1] || null]);
      const next = cur.map((x) => x.slice());
      next[i] = want.slice();
      const freed = cur[i].filter((n) => n && !want.includes(n));
      for (let k = 0; k < 2; k++) {
        const n = want[k];
        if (!n || cur[i][k] === n) continue;
        L.forEach((l, j) => {
          if (j === i) return;
          for (let kk = 0; kk < 2; kk++) {
            if (cur[j][kk] !== n) continue;
            const pref = cur[i][k], give = pref && freed.includes(pref) ? pref : freed[0] || null;
            if (give) freed.splice(freed.indexOf(give), 1);
            next[j][kk] = give;
          }
        });
      }
      // check everything first
      const mine = new Set(cur.flat().filter(Boolean)), seen = new Set();
      for (const n of next.flat()) {
        if (!n) continue;
        if (seen.has(n)) throw new Error(`CH12.secants: two crossings would be named "${n}"`);
        seen.add(n);
        if (n === st.pName) throw new Error(`CH12.secants: "${n}" names P`);
        if (circ._reserved(n)) throw new Error(`CH12.secants: "${n}" names the center`);
        if (!mine.has(n) && circ.has(n)) throw new Error(`CH12.secants: "${n}" names another point of the circle`);
      }
      // then move every changed entry to a temporary key, and from there to its new name (so no step collides)
      const changed = [];
      L.forEach((l, j) => { for (let k = 0; k < 2; k++) if (cur[j][k] !== next[j][k]) changed.push([j, k]); });
      const tmp = (j, k) => `__sec${secId}_${j}_${k}`;
      for (const [j, k] of changed) if (cur[j][k] && circ.has(cur[j][k])) circ._rename(cur[j][k], tmp(j, k));
      for (const [j, k] of changed) {
        const had = circ.has(tmp(j, k)), n = next[j][k];
        if (had && n) circ._rename(tmp(j, k), n);
        else if (had) circ.remove(tmp(j, k));
        else if (n) {
          circ.add(n, slotFn(j, k), { quiet: true, vis: slotVis(j, k), nameDir: clearOf(j, slotFn(j, k)) });
          if (pDot.scene) scene.add(...circ._entry(n).mobs());
        }
      }
      L.forEach((l, j) => { l.names = next[j]; });
      scene.requestRender();
      return S;
    };
    S.show = (so = {}) => {
      const lag = so.lag ?? 0.2;
      const steps = [E.LaggedStart(halves.map((hv) => E.AnimGroup(hv.map((m) => E.Create(m, { runTime: 0.8 })))), { lagRatio: lag })];
      steps.push(E.AnimGroup([E.FadeIn(pDot, { runTime: 0.4 }), pLab && E.Write(pLab, { runTime: 0.5 })]));
      const cross = crossingEntries().flatMap((e) => [e.dot && E.FadeIn(e.dot, { runTime: 0.4 }), e.label && E.Write(e.label, { runTime: 0.5 })]).filter(Boolean);
      if (cross.length) steps.push(E.LaggedStart(cross, { lagRatio: lag }));
      if (pieces.size) steps.push(E.LaggedStart([...pieces.values()].map((p) => p.show()), { lagRatio: lag }));
      return own(scene, E.Succession(steps));
    };
    Object.defineProperty(S, 'mobs', { get: () => [...new Set([...halves.flat(), pDot, pLab, ...[...pieces.values()].flatMap((p) => p.mobs), ...crossingEntries().flatMap((e) => e.mobs())].filter(Boolean))] });
    S.hide = () => fadeOnStage(scene, () => S.mobs, 0.5);
    S.region = (pad = 0.5) => {
      const pts = [Pn()];
      L.forEach((l, i) => { const s = span(i); pts.push([s.P[0] + s.t0 * s.d[0], s.P[1] + s.t0 * s.d[1]], [s.P[0] + s.t1 * s.d[0], s.P[1] + s.t1 * s.d[1]]); });
      return boxOf(pts, pad);
    };
    S.destroy = () => {
      scene.remove(...S.mobs);
      for (const l of L) for (const n of l.names) if (n && circ.has(n)) circ.remove(n);
    };
    return S;
  }
  CH12.secants = secants;

  // ------------------------------------------------------------ CH12.eqs
  // the lesson's tint (ctx.tint) on a line of TeX; a tint that would break the formula is left out
  const tintTex = (s) => {
    try {
      const pl = root.player, PP = root.P;
      if (!pl || !PP || !PP.tint || typeof pl.tintList !== 'function') return s;
      const list = pl.tintList();
      if (!list || !list.length) return s;
      const out = PP.tint.tex(String(s), list);
      if (out !== s && root.katex) katex.renderToString(out, { throwOnError: true });
      return out;
    } catch (e) { return s; }
  };
  function eqs(scene, o = {}) {
    const st = Object.assign({ place: 'auto', size: 26, gap: 10, maxNarrow: 4, align: 'left', width: 300 }, o);
    const Q = {};
    const slots = [];                         // { id, label, note, live, gone, leaving, k (row height factor), x, y, h, px }
    let count = 0;
    const where = () => (st.place === 'auto' ? (scene.size.w >= 700 ? 'right' : 'top') : st.place);
    const get = (id) => { const s = slots.find((x) => x.id === id); if (!s) throw new Error(`CH12.eqs: no line "${id}"`); return s; };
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
      let y = A.top + 8 * u;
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
      if (id !== undefined && slots.some((s) => s.id === id)) throw new Error(`CH12.eqs: line "${id}" exists`);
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
      s.label = makeLabel(s, tintTex(content), ao.color || WHITE, st.size);
      slots.push(s);
      return { label: s.label, anim: write(s, ao.runTime ?? 0.8) };
    };
    Q.note = (content, no = {}) => {
      const s = newSlot(no.id, true);
      s.label = makeLabel(s, tintTex(content), no.color || GRAY, st.size * 0.7);
      let i = slots.length;
      if (no.near !== undefined) { i = slots.indexOf(get(no.near)) + 1; while (i < slots.length && slots[i].note) i++; }
      slots.splice(i, 0, s);
      return { label: s.label, anim: write(s, no.runTime ?? 0.6) };
    };
    Q.line = (id) => get(id).label;
    Q.replace = (id, content, ro = {}) => {
      const s = get(id);
      const rt = ro.runTime ?? 1.2;
      return lazy(scene, rt, () => {
        const from = s.label;
        const nl = makeLabel(s, tintTex(content), ro.color || from.color, from.size);
        freeze(from);
        s.label = nl; s.live = true;
        const extra = (ro.extra || []).map((e) => (typeof e === 'string' ? get(e).label : e));
        return E.TransformMatchingTex(from, nl, { extra, key: ro.key || [], runTime: rt });
      });
    };
    // how many glyph leaves a label shows (as E.Label's Write counts them)
    const leafCount = (lab) => {
      if (lab.el) return lab.getLeaves().length;
      const div = document.createElement('div');
      try { katex.render(String(lab.content), div, { throwOnError: false, output: 'html' }); } catch (e) { div.textContent = String(lab.content); }
      return [...div.querySelectorAll('.katex-html *')].filter((e) => !e.children.length && e.textContent.trim().length).length;
    };
    Q.append = (id, content, ao = {}) => {
      const s = get(id);
      const rt = ao.runTime ?? 0.8;
      return lazy(scene, rt, () => {
        const from = s.label, n0 = leafCount(from);
        const nl = makeLabel(s, `${from.content} ${tintTex(content)}`, from.color, from.size);
        // Write reveals only the new glyphs; the old ones stay as they were
        const d0 = nl.draw.bind(nl);
        nl.draw = (sc) => {
          const r = nl.reveal;
          if (r >= 1 || !nl.el) { d0(sc); return; }
          nl.reveal = 1; d0(sc); nl.reveal = r;
          const leaves = nl.getLeaves(), m = Math.max(1, leaves.length - n0), lag = E.writeLag(m);
          leaves.forEach((lf, i) => {
            if (i < n0) { lf.style.opacity = ''; lf.style.filter = ''; return; }
            const a = E.rate.smooth(E.subAlpha(r, i - n0, m, lag));
            lf.style.opacity = a; lf.style.filter = a < 1 ? `blur(${((1 - a) * 3).toFixed(2)}px)` : '';
          });
        };
        if (from.scene) from.scene.remove(from);
        s.label = nl; s.live = true;
        return E.Write(nl, { runTime: rt });
      });
    };
    Q.merge = (ids, content, mo = {}) => {
      if (!ids || !ids.length) throw new Error('CH12.eqs.merge: no lines');
      const rt = mo.runTime ?? 1.2, nid = mo.id ?? ids[0];
      ids.forEach(get);
      if (nid !== ids[0] && slots.some((s) => s.id === nid)) throw new Error(`CH12.eqs: line "${nid}" exists`);
      return lazy(scene, rt, () => {
        const ss = ids.map(get), first = ss[0], others = ss.slice(1);
        const from = first.label;
        const nl = makeLabel(first, tintTex(content), mo.color || from.color, from.size);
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
      const L = layout(), u = ui(scene), A = area(scene);
      if (L.where === 'right') return { right: A.right - L.x0 + 16 * u };
      const sample = measureTex('\\tfrac{AB}{CD} = 1', st.size * u).h;
      const n = Math.min(st.maxNarrow, 4);
      const reserve = Math.max(L.h, n * sample + (n - 1) * st.gap * u);
      return { top: reserve + 16 * u };
    };
    Q.region = () => null;
    Object.defineProperty(Q, 'mobs', { get: () => slots.map((s) => s.label).filter(Boolean) });
    Q.destroy = () => { scene.remove(...Q.mobs); slots.length = 0; };
    return Q;
  }
  CH12.eqs = eqs;

  root.CH12 = CH12;
  if (typeof module !== 'undefined' && module.exports) module.exports = CH12;
})(typeof window !== 'undefined' ? window : globalThis);

