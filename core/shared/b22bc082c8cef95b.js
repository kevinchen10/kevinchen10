/* src/ch4.js */
// Chapter 4 widgets (congruent triangles): window.CH4. Loaded after angles.js; uses E, G, W and AN.
// The pure helpers (circleX, rayX, reflect, corr, match, isometry, fourBar) also load in Node (module.exports).
//
// FINAL API (the full text is in LESSON_TEMPLATE.md, section 11b)
//   Pure:   CH4.circleX(c1, r1, c2, r2) | CH4.rayX(p, deg1, q, deg2) | CH4.reflect(pts, a, b) | CH4.corr(src, dst)
//           CH4.match(src, dst, part) | CH4.isometry(from, to) | CH4.fourBar(p1, p2, l2, l3, l4, theta, prev)
//   Figures: CH4.poly(scene, verts, opts) | CH4.ticks(scene, p, q, n, opts) | CH4.arcs(scene, v, p, q, n, opts)
//   Guess:  CH4.pick(scene, items, opts)
//   Tools:  CH4.compass(scene, opts) | CH4.straightedge(scene, opts)
//   Explore: CH4.frame(scene, opts)
//   Proofs: CH4.proof(scene, rows, opts)
// Sizes are CSS px x scene.uiScale; world units are y up. Every Anim ends in a state that depends only on the widget's stored
// state, so the player's instant replay lands every figure, mark and tool where the live run left it.
(function (root) {
  const CH4 = {};
  const RAD = Math.PI / 180;
  const GUESS = '#ffff00', TRUTH = '#58c4dd', GHOST = '#888888', WHITE = '#ffffff';

  // ------------------------------------------------------------ small vector helpers (no globals, so Node can load them)
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const dot = (p, q) => p[0] * q[0] + p[1] * q[1];
  const cross = (p, q) => p[0] * q[1] - p[1] * q[0];
  const len = (v) => Math.hypot(v[0], v[1]);
  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  const unit = (v) => { const l = len(v); return l < 1e-12 ? [0, 0] : [v[0] / l, v[1] / l]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpPt = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const dirOf = (deg) => [Math.cos(deg * RAD), Math.sin(deg * RAD)];
  const headingOf = (v, p) => Math.atan2(p[1] - v[1], p[0] - v[0]) / RAD;
  const rotV = (v, deg) => { const c = Math.cos(deg * RAD), s = Math.sin(deg * RAD); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const rotAbout = (p, c, deg) => add(c, rotV(sub(p, c), deg));
  const wrap180 = (d) => { const x = ((d % 360) + 540) % 360 - 180; return x === -180 ? 180 : x; };
  const norm360 = (d) => ((d % 360) + 360) % 360;
  const snapInt = (v) => { const r = Math.round(v); const x = Math.abs(v - r) < 1e-12 ? r : v; return Object.is(x, -0) ? 0 : x; };
  const cleanPt = (p) => [snapInt(p[0]), snapInt(p[1])];
  const centroid = (pts) => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; };
  const area2 = (pts) => { let s = 0; for (let i = 0; i < pts.length; i++) s += cross(pts[i], pts[(i + 1) % pts.length]); return s; };
  const reflectPt = (p, a, b) => {
    const ab = sub(b, a), t = dot(sub(p, a), ab) / dot(ab, ab);
    const foot = add(a, mul(ab, t));
    return sub(mul(foot, 2), p);
  };
  const smooth = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * t * (10 - 15 * t + 6 * t * t); };

  // ------------------------------------------------------------ pure helpers
  // Where two circles cross: [] | [p] | [p, q]; with two points the first lies to the left of the direction c1 -> c2.
  CH4.circleX = (c1, r1, c2, r2) => {
    const d = dist(c1, c2), eps = 1e-9;
    if (d < 1e-12) return [];
    if (d > r1 + r2 + eps || d < Math.abs(r1 - r2) - eps) return [];
    const a = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
    const u = [(c2[0] - c1[0]) / d, (c2[1] - c1[1]) / d];
    const m = [c1[0] + a * u[0], c1[1] + a * u[1]];
    if (Math.abs(d - (r1 + r2)) <= eps || Math.abs(d - Math.abs(r1 - r2)) <= eps) return [cleanPt(m)];
    const h = Math.sqrt(Math.max(0, r1 * r1 - a * a)), n = [-u[1], u[0]];
    return [cleanPt([m[0] + h * n[0], m[1] + h * n[1]]), cleanPt([m[0] - h * n[0], m[1] - h * n[1]])];
  };
  // Where the ray from p at heading deg1 meets the ray from q at heading deg2; null when parallel or behind either start.
  CH4.rayX = (p, deg1, q, deg2) => {
    const u = dirOf(deg1), v = dirOf(deg2), den = cross(u, v);
    if (Math.abs(den) < 1e-12) return null;
    const w = sub(q, p), t = cross(w, v) / den, s = cross(w, u) / den;
    if (t < -1e-9 || s < -1e-9) return null;
    return cleanPt([p[0] + t * u[0], p[1] + t * u[1]]);
  };
  CH4.reflect = (pts, a, b) => pts.map((p) => cleanPt(reflectPt(p, a, b)));
  // Letters paired by position: corr('ABC', 'FED') -> { A: 'F', B: 'E', C: 'D' }.
  CH4.corr = (src, dst) => {
    const s = Array.from(String(src)), d = Array.from(String(dst));
    if (s.length !== d.length) throw new Error(`CH4.corr: "${src}" and "${dst}" have different lengths`);
    if (new Set(s).size !== s.length) throw new Error(`CH4.corr: "${src}" repeats a letter`);
    if (new Set(d).size !== d.length) throw new Error(`CH4.corr: "${dst}" repeats a letter`);
    const out = {};
    s.forEach((c, i) => { out[c] = d[i]; });
    return out;
  };
  CH4.match = (src, dst, part) => {
    const m = CH4.corr(src, dst);
    return Array.from(String(part)).map((c) => { if (!(c in m)) throw new Error(`CH4.match: "${c}" is not in "${src}"`); return m[c]; }).join('');
  };
  // The rigid motion taking from[i] to to[i]: { mirror, angle, shift, map(p) }; throws when the point sets are not congruent.
  CH4.isometry = (from, to) => {
    const n = from.length;
    if (n < 2 || !to || to.length !== n) throw new Error('CH4.isometry: needs two or more points in each set, the same number');
    let size = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) size = Math.max(size, dist(from[i], from[j]), dist(to[i], to[j]));
    const tol = 1e-6 * Math.max(size, 1e-9);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      if (Math.abs(dist(from[i], from[j]) - dist(to[i], to[j])) > tol) throw new Error('CH4.isometry: the two figures are not congruent');
    }
    let k = -1;
    for (let i = 1; i < n; i++) if (dist(from[0], from[i]) > tol) { k = i; break; }
    const make = (mirror) => {
      const M = mirror ? (p) => [p[0], -p[1]] : (p) => p;
      let angle = 0;
      if (k > 0) angle = wrap180(headingOf(to[0], to[k]) - headingOf(M(from[0]), M(from[k])));
      const shift = sub(to[0], rotV(M(from[0]), angle));
      const map = (p) => add(rotV(M(p), angle), shift);
      return { mirror, angle: snapInt(angle), shift: cleanPt(shift), map };
    };
    for (const mirror of [false, true]) {
      const m = make(mirror);
      if (from.every((p, i) => dist(m.map(p), to[i]) <= 10 * tol)) return m;
    }
    throw new Error('CH4.isometry: the two figures are not congruent');
  };
  // A four-sided frame p1-p2-p3-p4 running counterclockwise (sgn -1: clockwise), p1 and p2 pinned.
  // Of the two closings: prev.branch (0 or 1, the index in circleX(p1, l4, p3, l3)) when given, else the one nearer prev.p4.
  function fourBarS(p1, p2, l2, l3, l4, theta, prev, sgn) {
    const h = headingOf(p2, p1) - sgn * theta;
    const p3 = [p2[0] + l2 * Math.cos(h * RAD), p2[1] + l2 * Math.sin(h * RAD)];
    const xs = CH4.circleX(p1, l4, p3, l3);
    if (!xs.length) return null;
    let p4;
    if (xs.length === 1) p4 = xs[0];
    else if (prev && (prev.branch === 0 || prev.branch === 1)) p4 = xs[prev.branch];
    else if (prev && prev.p4) p4 = dist(xs[0], prev.p4) <= dist(xs[1], prev.p4) ? xs[0] : xs[1];
    else p4 = sgn > 0 ? xs[0] : xs[1];
    return { p3: cleanPt(p3), p4 };
  }
  CH4.fourBar = (p1, p2, l2, l3, l4, theta, prev) => fourBarS(p1, p2, l2, l3, l4, theta, prev, 1);

  // ------------------------------------------------------------ browser parts
  const ui = (scene) => scene.uiScale || 1;
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) sizeCache.set(key, W.measure(content, { tex: true, size }));
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const fmtNum = (v, digits) => { const s = Number(v.toFixed(digits)); return String(Object.is(s, -0) ? 0 : s); };
  const dashPx = (d, k) => (d ? (Array.isArray(d) ? d.map((x) => x * k).join(' ') : d) : null);
  const arcPts = (c, r, a, sweep, step = 3) => {
    const n = Math.max(4, Math.ceil(Math.abs(sweep) / step)), pts = [];
    for (let i = 0; i <= n; i++) pts.push([c[0] + r * Math.cos((a + sweep * i / n) * RAD), c[1] + r * Math.sin((a + sweep * i / n) * RAD)]);
    return pts;
  };
  const inScene = (ms) => ms.filter((m) => m && m.scene);
  // an Anim that changes a color from its value at begin
  const colorAnim = (get, set, to, opts = {}) => {
    let from = null;
    return new E.Anim(Object.assign({ runTime: 0.6 }, opts), {
      begin: () => { from = get(); },
      update: (a) => set(E.lerpColor(from, to, a)),
      finish: () => set(to),
    });
  };
  // a clickable or focusable hit element: role, tabindex, label, data attribute; Enter or Space acts like a tap
  function wireButton(m, label, attrs, act, isLocked, ring = true) {
    const el = m.el;
    el.setAttribute('role', 'button'); el.setAttribute('tabindex', 0); el.setAttribute('aria-label', label);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    el.style.cursor = 'pointer';
    el.addEventListener('click', (e) => { if (!isLocked()) { e.stopPropagation(); act(); } });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); if (!isLocked()) act(); } });
    if (ring) {
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) m.set({ strokeOpacity: 0.75 }); });
      el.addEventListener('blur', () => m.set({ strokeOpacity: 0 }));
    }
  }

  // ------------------------------------------------------------ CH4.ticks
  // n short strokes across the middle of pq (points or functions returning points).
  function ticks(scene, p, q, n, o = {}) {
    const st = Object.assign({ color: WHITE, len: 10, gap: 4, width: 2, z: 13 }, o);
    const k0 = ui(scene);
    let P = p, Q = q;
    const mobs = [];
    for (let i = 0; i < n; i++) {
      const m = new E.PathMob([[0, 0], [0, 0]], { stroke: st.color, width: st.width * k0, z: st.z, cap: 'butt' });
      m.addUpdater(() => {
        const a = pt(P), b = pt(Q), k = ui(scene) / scene.cam.s, L = dist(a, b);
        if (L < 1e-12) { m.pts = [a.slice(), a.slice()]; return; }
        const u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], nr = [-u[1], u[0]];
        const c = add(lerpPt(a, b, 0.5), mul(u, (i - (n - 1) / 2) * st.gap * k)), h = st.len / 2 * k;
        m.pts = [sub(c, mul(nr, h)), add(c, mul(nr, h))];
      });
      mobs.push(m);
    }
    return {
      mobs, kind: 'tick',
      show: (so = {}) => E.LaggedStart(mobs.map((m) => E.Create(m, { runTime: so.runTime ?? 0.35 })), { lagRatio: 0.4 }),
      hide: () => E.AnimGroup(inScene(mobs).map((m) => E.FadeOut(m, { runTime: 0.4 }))),
      setEnds: (a, b) => { P = a; Q = b; scene.requestRender(); },
      color: (c) => { st.color = c; for (const m of mobs) m.set({ stroke: c }); },
    };
  }
  CH4.ticks = ticks;

  // ------------------------------------------------------------ CH4.arcs
  // n concentric arcs (or a right-angle square) at vertex v between rays vp and vq, the short way round.
  function arcs(scene, v, p, q, n, o = {}) {
    const st = Object.assign({ color: WHITE, rpx: 26, step: 5, width: 2, right: false, z: 13 }, o);
    const k0 = ui(scene);
    const count = st.right ? 1 : n;
    const mobs = [];
    for (let i = 0; i < count; i++) {
      const m = new E.PathMob([[0, 0], [0, 0]], { stroke: st.color, width: st.width * k0, z: st.z, cap: 'butt' });
      m.addUpdater(() => {
        const V = pt(v), a = headingOf(V, pt(p)), b = headingOf(V, pt(q)), sweep = wrap180(b - a), k = ui(scene) / scene.cam.s;
        if (st.right) {
          const s = 0.7 * st.rpx * k, u1 = dirOf(a), u2 = dirOf(b);
          const A = add(V, mul(u1, s));
          m.pts = [A, add(A, mul(u2, s)), add(V, mul(u2, s))];
        } else m.pts = arcPts(V, (st.rpx + i * st.step) * k, a, sweep, 3);
      });
      mobs.push(m);
    }
    return {
      mobs, kind: st.right ? 'right' : 'arc',
      show: (so = {}) => E.LaggedStart(mobs.map((m) => E.Create(m, { runTime: so.runTime ?? 0.4 })), { lagRatio: 0.4 }),
      hide: () => E.AnimGroup(inScene(mobs).map((m) => E.FadeOut(m, { runTime: 0.4 }))),
      setEnds: (vv, pp, qq) => { v = vv; p = pp; q = qq; scene.requestRender(); },
      color: (c) => { st.color = c; for (const m of mobs) m.set({ stroke: c }); },
    };
  }
  CH4.arcs = arcs;

  // ------------------------------------------------------------ CH4.poly
  function poly(scene, verts, o = {}) {
    const st = Object.assign({ color: WHITE, width: 2, fill: null, fillOpacity: 0.12, dash: null, labels: true, labelGap: 16, labelSize: 20, labelColor: WHITE, dots: false, z: 10 }, o);
    const isArr = Array.isArray(verts);
    const names = isArr ? verts.map((_, i) => String(i)) : Object.keys(verts);
    if (names.length < 3 || names.length > 50) throw new Error(`CH4.poly: 3 to 50 vertices (got ${names.length})`);
    const N = names.length, k0 = ui(scene);
    const P = {};
    names.forEach((nm, i) => { P[nm] = (isArr ? verts[i] : verts[nm]).slice(); });
    const idx = (nm) => { const i = names.indexOf(nm); if (i < 0) throw new Error(`CH4.poly: no vertex "${nm}"`); return i; };
    const prevOf = (nm) => names[(idx(nm) + N - 1) % N], nextOf = (nm) => names[(idx(nm) + 1) % N];
    const orient = () => (area2(names.map((nm) => P[nm])) >= 0 ? 1 : -1);
    // split a key into vertex names: an array, or a string of names written together
    const splitKey = (key, count) => {
      if (Array.isArray(key)) return key.length === count && key.every((k) => names.includes(k)) ? key.map(String) : null;
      key = String(key);
      const go = (s, c) => {
        if (c === 1) return names.includes(s) ? [s] : null;
        for (let i = 1; i < s.length; i++) { const a = s.slice(0, i); if (!names.includes(a)) continue; const r = go(s.slice(i), c - 1); if (r) return [a, ...r]; }
        return null;
      };
      return go(key, count);
    };
    const sideNames = (key) => {
      const s = splitKey(key, 2);
      if (!s) return null;
      if (nextOf(s[0]) === s[1]) return s;
      if (nextOf(s[1]) === s[0]) return [s[1], s[0]];
      return null;
    };
    // an angle key: 'B' (between its neighbors) or three names 'CAB' (vertex in the middle)
    const angleNames = (key) => {
      const one = splitKey(key, 1);
      if (one) return [prevOf(one[0]), one[0], nextOf(one[0])];
      const t = splitKey(key, 3);
      if (!t || t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) return null;
      return t;
    };
    const angleKey = (a) => a[1] + '|' + [a[0], a[2]].sort().join(',');
    const partOf = (key) => {
      const s = sideNames(key);
      if (s) return { kind: 'side', key: s[0] + s[1], names: s };
      const a = angleNames(key);
      if (a) return { kind: 'angle', key: angleKey(a), names: a };
      throw new Error(`CH4.poly: "${key}" is not a side or an angle of the figure`);
    };
    // outward unit normal of side a->b (a before b in drawing order)
    const sideOut = (a, b) => { const e = unit(sub(P[b], P[a])); return orient() > 0 ? [e[1], -e[0]] : [-e[1], e[0]]; };
    // the direction that points out of the figure at a vertex (for its label)
    const vertexOut = (nm) => {
      const v = P[nm], a = P[prevOf(nm)], b = P[nextOf(nm)];
      const u1 = unit(sub(a, v)), u2 = unit(sub(b, v)), bis = add(u1, u2);
      if (len(bis) < 1e-6) return sideOut(prevOf(nm), nm);
      const convex = cross(sub(v, a), sub(b, v)) * orient() >= 0;
      const ub = unit(bis);
      return convex ? mul(ub, -1) : ub;
    };

    // sides, fill, dots, labels; an omitted side (one another figure draws) keeps its geometry but never goes on stage
    const omitted = new Set((st.omit || []).map((key) => {
      const s = sideNames(key);
      if (!s) throw new Error(`CH4.poly: omit "${key}" is not a side of the figure`);
      return s[0] + s[1];
    }));
    const sides = {}, sideKeyOf = new Map();
    const sideList = names.map((nm, i) => {
      const a = nm, b = names[(i + 1) % N];
      const m = new E.PathMob([P[a], P[b]], { stroke: st.color, width: st.width * k0, z: st.z, cap: 'round' });
      if (st.dash) m.style.dash = dashPx(st.dash, k0);
      m.addUpdater(() => { m.pts = [P[a], P[b]]; });
      sides[a + b] = m;
      sideKeyOf.set(m, a + b);
      return m;
    });
    const fillMob = st.fill ? new E.PathMob(names.map((nm) => P[nm]), { closed: true, stroke: 'none', width: 0, z: st.z - 1, style: { fill: st.fill, fillOpacity: st.fillOpacity } }) : null;
    if (fillMob) fillMob.addUpdater(() => { fillMob.pts = names.map((nm) => P[nm]); });
    const dots = st.dots ? names.map((nm) => { const d = new E.Dot(P[nm], { r: 4, style: { fill: st.color, stroke: 'none', width: 0 }, z: st.z + 1 }); d.addUpdater(() => { d.p = P[nm]; }); return d; }) : [];
    const labels = {};
    // KaTeX writes a prime from ' (a typed ′ works too, but KaTeX warns about it)
    const labelText = (nm) => String(st.labels && typeof st.labels === 'object' && st.labels[nm] !== undefined ? st.labels[nm] : nm).replace(/″/g, "''").replace(/′/g, "'");
    if (st.labels) {
      for (const nm of names) {
        const txt = labelText(nm);
        const L = new E.Label(txt, { at: () => P[nm], size: st.labelSize, color: st.labelColor, z: st.z + 2 });
        L.addUpdater(() => {
          const u = vertexOut(nm), k = ui(scene), m = measureTex(L.content, st.labelSize * k);
          const off = st.labelGap * k + half(m, u[0], u[1]);
          L.dx = u[0] * off; L.dy = -u[1] * off;
        });
        labels[nm] = L;
      }
    }
    const angles = {};   // AN.arc marks, by normalized key
    const marks = {};    // tick / arc marks, by normalized key
    const measures = [];

    const fig = { names: () => names.slice() };
    fig.p = (nm) => P[String(nm)].slice();
    fig.verts = () => { const out = {}; for (const nm of names) out[nm] = P[nm].slice(); return out; };
    fig.side = (key) => { const s = sideNames(key); if (!s) throw new Error(`CH4.poly: no side "${key}"`); return sides[s[0] + s[1]]; };
    fig.label = (nm) => labels[String(nm)] || null;
    fig.angle = (key, ao = {}) => {
      const a = angleNames(key);
      if (!a) throw new Error(`CH4.poly: no angle "${key}"`);
      const ak = angleKey(a);
      if (!angles[ak]) {
        const opts = Object.assign({ color: st.color }, ao);
        const arc = AN.arc(scene, () => P[a[1]], () => P[a[0]], () => P[a[2]], opts);
        arc.rpx = opts.rpx ?? 34;
        angles[ak] = arc;
      }
      return angles[ak];
    };
    // geometry of a part, for CH4.pick: { kind, names, mob (side) | arc (angle), ends() | vertex() ... }
    fig.part = (key) => {
      const pr = partOf(key);
      if (pr.kind === 'side') {
        const [a, b] = pr.names;
        return { kind: 'side', key: pr.key, names: pr.names, mob: sides[a + b], omitted: omitted.has(a + b), ends: () => [P[a], P[b]], out: () => sideOut(a, b) };
      }
      const [p, v, q] = pr.names;
      return { kind: 'angle', key: pr.key, names: pr.names, arc: () => fig.angle(pr.names), vertex: () => P[v], from: () => P[p], to: () => P[q] };
    };
    fig.show = (so = {}) => {
      const rt = so.runTime ?? 1.2, lag = 0.5, each = rt / (1 + (N - 1) * lag);
      const drawn = sideList.filter((m) => !omitted.has(sideKeyOf.get(m)));
      const draw = [E.LaggedStart(drawn.map((m) => E.Create(m, { runTime: each })), { lagRatio: lag })];
      if (fillMob) draw.push(E.FadeIn(fillMob, { runTime: rt }));
      if (dots.length) draw.push(E.LaggedStart(dots.map((d) => E.FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
      const seq = [E.AnimGroup(draw)];
      const labs = Object.values(labels);
      if (labs.length && so.labels !== false) seq.push(E.LaggedStart(labs.map((L) => E.Write(L, { runTime: 0.5 })), { lagRatio: 0.3 }));
      return E.Succession(seq);
    };
    const allMobs = () => [
      ...(fillMob ? [fillMob] : []), ...sideList.filter((m) => !omitted.has(sideKeyOf.get(m))), ...dots, ...Object.values(labels),
      ...Object.values(angles), ...Object.values(marks).flatMap((m) => m.mobs), ...measures,
    ];
    fig.hide = () => E.AnimGroup(inScene(allMobs()).map((m) => E.FadeOut(m, { runTime: 0.6 })));
    fig.mark = (key, mo = {}) => {
      const pr = partOf(key);
      const n = mo.n ?? 1, color = mo.color ?? WHITE, recolor = mo.recolor !== false;
      const old = marks[pr.key];
      if (old) for (const m of old.mobs) if (m.scene) scene.remove(m);
      let mk;
      if (pr.kind === 'side') {
        const [a, b] = pr.names;
        mk = ticks(scene, () => P[a], () => P[b], n, { color, z: st.z + 3 });
      } else {
        const [p, v, q] = pr.names;
        mk = arcs(scene, () => P[v], () => P[p], () => P[q], n, { color, right: mo.kind === 'right', z: st.z + 3 });
      }
      marks[pr.key] = mk;
      const list = [mk.show()];
      if (recolor) list.push(fig.color(key, color));
      return E.AnimGroup(list);
    };
    fig.unmark = (key) => {
      const pr = partOf(key), mk = marks[pr.key];
      if (!mk) return E.Wait(0);
      delete marks[pr.key];
      return mk.hide();
    };
    fig.color = (key, c, co = {}) => {
      const pr = partOf(key);
      if (pr.kind === 'side') { const m = sides[pr.key]; return colorAnim(() => m.style.stroke, (x) => m.set({ stroke: x }), c, co); }
      const arc = fig.angle(pr.names);
      return colorAnim(() => arc.style.stroke, (x) => arc.set({ color: x }), c, co);
    };
    fig.glow = (key) => {
      const pr = partOf(key);
      return E.Indicate(pr.kind === 'side' ? sides[pr.key] : fig.angle(pr.names), { scale: 1.12 });
    };
    // a live readout of a side's length or an angle's measure (a Label, not yet in the scene: play Write(label))
    fig.measure = (key, mo = {}) => {
      const pr = partOf(key);
      const digits = mo.digits ?? 1, unitS = mo.unit ?? (pr.kind === 'angle' ? '°' : ''), size = mo.size ?? 18;
      const value = () => (pr.kind === 'side' ? dist(P[pr.names[0]], P[pr.names[1]]) : G.angleAt(P[pr.names[1]], P[pr.names[0]], P[pr.names[2]]));
      const tex = () => { const s = fmtNum(value(), digits); return unitS === '°' ? `${s}^{\\circ}` : unitS ? `${s}\\,\\text{${unitS}}` : s; };
      const at = () => (pr.kind === 'side' ? lerpPt(P[pr.names[0]], P[pr.names[1]], 0.5) : P[pr.names[1]]);
      const L = new E.Label(tex(), { at, size, color: mo.color ?? WHITE, z: st.z + 4 });
      L.addUpdater(() => {
        L.setContent(tex());
        const k = ui(scene), m = measureTex(L.content, size * k);
        let u, off;
        if (pr.kind === 'side') { u = sideOut(pr.names[0], pr.names[1]); off = (mo.gap ?? 12) * k + half(m, u[0], u[1]); }
        else {
          const V = P[pr.names[1]], b = add(unit(sub(P[pr.names[0]], V)), unit(sub(P[pr.names[2]], V)));
          u = len(b) < 1e-6 ? mul(vertexOut(pr.names[1]), -1) : unit(b);
          off = (mo.gap ?? 48) * k + half(m, u[0], u[1]);
        }
        L.dx = u[0] * off; L.dy = -u[1] * off;
      });
      measures.push(L);
      return L;
    };
    fig.copy = (co = {}) => {
      const v = isArr ? names.map((nm) => P[nm].slice()) : fig.verts();
      return poly(scene, v, Object.assign({ dash: [6, 4], color: GHOST, fill: GHOST, fillOpacity: 0.12, labels: false, z: st.z }, co));
    };
    const resolve = (vv) => {
      const out = {};
      for (const nm of names) out[nm] = P[nm].slice();
      if (Array.isArray(vv)) names.forEach((nm, i) => { if (vv[i]) out[nm] = vv[i].slice(); });
      else for (const k in vv) { if (!(k in P)) throw new Error(`CH4.poly: no vertex "${k}"`); out[k] = vv[k].slice(); }
      return out;
    };
    fig.setVerts = (vv) => { const r = resolve(vv); for (const nm of names) P[nm] = r[nm]; scene.requestRender(); };
    fig.moveTo = (vv, mo = {}) => {
      let from = null, to = null;
      return new E.Anim(Object.assign({ runTime: 1 }, mo), {
        begin: () => { from = fig.verts(); to = resolve(vv); },
        update: (a) => { for (const nm of names) P[nm] = lerpPt(from[nm], to[nm], a); },
        finish: () => { for (const nm of names) P[nm] = to[nm].slice(); },
      });
    };
    // the rigid motion that puts vertex order[i] on the i-th vertex of `target`; a turned-over fit slides, turns, then flips
    fig.moveOnto = (target, order, mo = {}) => {
      const ord = Array.isArray(order) ? order.map(String) : splitKey(order, N);
      if (!ord || ord.length !== N || new Set(ord).size !== N) throw new Error(`CH4.poly.moveOnto: "${order}" must name each vertex once`);
      const tNames = target.names();
      if (tNames.length !== N) throw new Error('CH4.poly.moveOnto: the target has a different number of vertices');
      const plan = () => {
        const src = ord.map((nm) => P[nm]), dst = tNames.map((nm) => target.p(nm));
        const iso = CH4.isometry(src, dst);
        const P0 = fig.verts(), final = {};
        ord.forEach((nm, i) => { final[nm] = dst[i].slice(); });
        if (!iso.mirror) return { P0, final, mid: final, iso, axis: null };
        // turn over across an axis through the target's center, along its longest side
        const ct = centroid(dst);
        let best = 0, e = [1, 0];
        for (let i = 0; i < N; i++) { const a = dst[i], b = dst[(i + 1) % N], d = dist(a, b); if (d > best) { best = d; e = unit(sub(b, a)); } }
        const A = ct, B = add(ct, e);
        const mid = {};
        for (const nm of names) mid[nm] = reflectPt(final[nm], A, B);
        const iso2 = CH4.isometry(ord.map((nm) => P0[nm]), ord.map((nm) => mid[nm]));
        return { P0, final, mid, iso: iso2, axis: [A, B] };
      };
      plan(); // throws now when the figures are not congruent
      let pl = null;
      const rigid = (a) => {
        const c0 = centroid(names.map((nm) => pl.P0[nm])), c1 = pl.iso.map(c0);
        const c = lerpPt(c0, c1, a);
        for (const nm of names) P[nm] = add(c, rotV(sub(pl.P0[nm], c0), pl.iso.angle * a));
      };
      return new E.Anim(Object.assign({ runTime: 1.6 }, mo, { rateFunc: E.rate.linear }), {
        begin: () => { pl = plan(); },
        update: (t) => {
          if (!pl.axis) { rigid(smooth(t)); return; }
          if (t < 0.55) { rigid(smooth(t / 0.55)); return; }
          const s = smooth(Math.min(1, (t - 0.55) / 0.35));
          const [A, B] = pl.axis, e = unit(sub(B, A));
          for (const nm of names) {
            const q = pl.mid[nm], foot = add(A, mul(e, dot(sub(q, A), e)));
            P[nm] = add(foot, mul(sub(q, foot), 1 - 2 * s));
          }
        },
        finish: () => { for (const nm of names) P[nm] = pl.final[nm].slice(); },
      });
    };
    fig.region = (pad = 0.6) => {
      const k = ui(scene), s = scene.cam.s;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      const grow = (x, y, rx = 0, ry = 0) => { x0 = Math.min(x0, x - rx); x1 = Math.max(x1, x + rx); y0 = Math.min(y0, y - ry); y1 = Math.max(y1, y + ry); };
      for (const nm of names) {
        grow(P[nm][0], P[nm][1], 8 * k / s, 8 * k / s);
        const L = labels[nm];
        if (L) {
          const u = vertexOut(nm), m = measureTex(L.content, st.labelSize * k), off = st.labelGap * k + half(m, u[0], u[1]);
          grow(P[nm][0] + u[0] * off / s, P[nm][1] + u[1] * off / s, (m.w / 2 + 4 * k) / s, (m.h / 2 + 4 * k) / s);
        }
      }
      for (const L of measures) {
        if (!L.scene) continue;
        const c = L.point(), w = L.el ? L.el.offsetWidth : 30, h = L.el ? L.el.offsetHeight : 20;
        const q = scene.cam.toWorld([c[0] + L.dx, c[1] + L.dy]);
        grow(q[0], q[1], w / 2 / s, h / 2 / s);
      }
      const r = [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
      Object.assign(r, { x0: r[0], y0: r[1], x1: r[2], y1: r[3] });
      return r;
    };
    Object.defineProperty(fig, 'mobs', { get: allMobs });
    return fig;
  }
  CH4.poly = poly;

  // ------------------------------------------------------------ CH4.pick
  function pick(scene, items, o = {}) {
    const need = o.need ?? 1, max = Math.max(need, o.max ?? need), markWrong = !!o.markWrong;
    const w = W.base();
    const k0 = ui(scene);
    let picks = [], judged;
    const BAND = 14, TRIM = 18, WEDGE = 44;
    const recs = items.map((it) => makeRec(it));
    function makeRec(it) {
      const id = String(it.id);
      if (!it.fig) {
        const rec = { id, item: it, kind: 'mob', mob: it.mob, hit: it.hit || it.mob, label: it.label || id };
        rec.orig = { stroke: it.mob.style.stroke, width: it.mob.style.width };
        return rec;
      }
      const pa = it.fig.part(it.part);
      if (pa.omitted) throw new Error(`CH4.pick: side "${it.part}" is omitted from this figure; pick it through the figure that draws it`);
      const rec = Object.assign({ id }, pa);
      const hitOpts = { closed: true, stroke: WHITE, strokeOpacity: 0, width: 1.5 * k0, dash: `${4 * k0} ${3 * k0}`, hit: 'all', style: { fill: '#000000', fillOpacity: 0 } };
      if (pa.kind === 'side') {
        rec.hit = new E.PathMob([[0, 0], [0, 0], [0, 0], [0, 0]], Object.assign({ z: 61 }, hitOpts));
        rec.band = () => {
          const [a, b] = rec.ends(), k = ui(scene) / scene.cam.s, L = dist(a, b);
          const u = unit(sub(b, a)), n = [-u[1], u[0]], hw = BAND * k, tr = Math.min(TRIM * k, L / 4);
          return { a, b, u, n, hw, tr, L };
        };
        rec.hit.addUpdater(() => {
          const g = rec.band(), s0 = add(g.a, mul(g.u, g.tr)), s1 = sub(g.b, mul(g.u, g.tr));
          rec.hit.pts = [add(s0, mul(g.n, g.hw)), add(s1, mul(g.n, g.hw)), sub(s1, mul(g.n, g.hw)), sub(s0, mul(g.n, g.hw))];
        });
        rec.label = it.label || `side ${pa.names.join(' ')}`;
        rec.orig = { stroke: pa.mob.style.stroke, width: pa.mob.style.width };
      } else {
        rec.hit = new E.PathMob([[0, 0], [0, 0], [0, 0]], Object.assign({ z: 60 }, hitOpts));
        // the wedge's radius in world units: 44 px, or less than half the shorter side at the angle, so neighbors never overlap
        rec.wr = () => { const V = rec.vertex(); return Math.min(WEDGE * ui(scene) / scene.cam.s, 0.48 * Math.min(dist(V, rec.from()), dist(V, rec.to()))); };
        rec.hit.addUpdater(() => {
          const V = rec.vertex(), a = headingOf(V, rec.from()), sw = wrap180(headingOf(V, rec.to()) - a);
          rec.hit.pts = [V, ...arcPts(V, rec.wr(), a, sw, 4)];
        });
        const vName = pa.names[1];
        let single = false;
        try { single = it.fig.part(vName).key === pa.key; } catch (e) { single = false; }
        rec.label = it.label || (single ? `angle ${vName}` : `angle ${pa.names.join(' ')}`);
        rec.arcMob = pa.arc();
        rec.orig = { stroke: rec.arcMob.style.stroke, width: rec.arcMob.style.width, shown: !!rec.arcMob.scene };
      }
      return rec;
    }
    const byId = (id) => { const r = recs.find((x) => x.id === String(id)); if (!r) throw new Error(`CH4.pick: no item "${id}"`); return r; };

    const paint = (r, on) => {
      if (r.kind === 'side') r.mob.set(on ? { stroke: GUESS, width: 3.5 * ui(scene) } : { stroke: r.orig.stroke, width: r.orig.width });
      else if (r.kind === 'angle') {
        const arc = r.arcMob;
        if (on) { if (!arc.scene) { arc.partial = [0, 1]; scene.add(arc); } arc.set({ color: GUESS, width: 3.5 * ui(scene) }); }
        else { arc.set({ color: r.orig.stroke, width: r.orig.width }); if (!r.orig.shown && arc.scene) scene.remove(arc); }
      } else r.mob.set(on ? { stroke: GUESS, width: 3.5 * ui(scene) } : { stroke: r.orig.stroke, width: r.orig.width });
      if (r.hit.el) r.hit.el.setAttribute('aria-pressed', on ? 'true' : 'false');
    };
    const apply = () => {
      for (const r of recs) paint(r, picks.includes(r.id));
      if (need === 1 && max === 1) w.draft = picks.length === 1 ? picks[0] : undefined;
      else w.draft = picks.length === need ? [...picks].sort() : undefined;
      scene.requestRender();
      w.emit();
    };
    const toggle = (id) => {
      if (w.locked) return;
      const i = picks.indexOf(id);
      if (i >= 0) picks.splice(i, 1);
      else if (max === 1) picks = [id];
      else { picks.push(id); while (picks.length > max) picks.shift(); }
      apply();
    };
    for (const r of recs) {
      if (!r.hit.scene) scene.add(r.hit);
      if (r.kind === 'mob') r.hit.set({ hit: r.item && r.item.hitMode ? r.item.hitMode : 'all' });
      wireButton(r.hit, r.label, { 'data-part': r.id, 'aria-pressed': 'false' }, () => toggle(r.id), () => w.locked, r.kind !== 'mob');
    }
    w.mobs = recs.filter((r) => r.kind !== 'mob' || r.hit !== r.mob).map((r) => r.hit);

    w.setDraft = (v) => {
      picks = v === undefined || v === null ? [] : (Array.isArray(v) ? v.map(String) : [String(v)]).filter((id) => recs.some((r) => r.id === id));
      while (picks.length > max) picks.shift();
      apply();
    };
    w.picked = () => picks.slice();
    w.lock = () => {
      w.locked = true;
      for (const r of recs) { r.hit.set(r.kind === 'mob' ? { hit: false } : { hit: false, strokeOpacity: 0 }); if (r.hit.el) { r.hit.el.setAttribute('tabindex', -1); r.hit.el.style.cursor = ''; } }
    };
    // a point inside the part (its middle for a side; inside the angle, clear of any side band, for an angle)
    const inBand = (p) => recs.some((r) => {
      if (r.kind !== 'side') return false;
      const g = r.band(), d = sub(p, g.a), along = dot(d, g.u), across = Math.abs(dot(d, g.n));
      return across < g.hw + 2 * ui(scene) / scene.cam.s && along > g.tr && along < g.L - g.tr;
    });
    const bisector = (r) => { const V = r.vertex(), b = add(unit(sub(r.from(), V)), unit(sub(r.to(), V))); return len(b) < 1e-9 ? rotV(unit(sub(r.from(), V)), -90) : unit(b); };
    w.pointOf = (id) => {
      const r = byId(id);
      if (r.kind === 'side') { const [a, b] = r.ends(); return lerpPt(a, b, 0.5); }
      if (r.kind === 'angle') {
        const V = r.vertex(), u = bisector(r), R = r.wr();
        for (const f of [0.72, 0.8, 0.64, 0.9, 0.55, 0.45, 0.36, 0.27, 0.2]) { const p = add(V, mul(u, f * R)); if (!inBand(p)) return p; }
        return add(V, mul(u, 0.2 * R));
      }
      const c = r.hit.center ? r.hit.center() : [0, 0];
      return scene.cam.toWorld(c);
    };
    w.judge = () => judged;
    w.reveal = (right, ro = {}) => {
      const rightIds = (Array.isArray(right) ? right : [right]).map(String);
      const set = new Set(picks);
      judged = picks.length === rightIds.length && rightIds.every((id) => set.has(id)) ? 'right' : 'wrong';
      const over = [], marksM = [];
      for (const id of rightIds) {
        const r = byId(id), on = set.has(id);
        if (r.kind === 'side') {
          const m = new E.PathMob([[0, 0], [0, 0]], { stroke: TRUTH, width: 4 * ui(scene), z: 16, cap: 'round' });
          m.addUpdater(() => {
            const [a, b] = r.ends(), sh = on ? mul(r.out(), 7 * ui(scene) / scene.cam.s) : [0, 0];
            m.pts = [add(a, sh), add(b, sh)];
          });
          over.push(m);
        } else if (r.kind === 'angle') {
          const m = new E.PathMob([[0, 0], [0, 0]], { stroke: TRUTH, width: 3 * ui(scene), z: 16, cap: 'butt' });
          const rpx = (r.arcMob.rpx ?? 34) + (on ? 8 : 0);
          m.addUpdater(() => {
            const V = r.vertex(), a = headingOf(V, r.from()), sw = wrap180(headingOf(V, r.to()) - a);
            m.pts = arcPts(V, rpx * ui(scene) / scene.cam.s, a, sw, 3);
          });
          over.push(m);
        } else if (r.mob.worldPts) {
          const m = new E.PathMob([[0, 0], [0, 0]], { stroke: TRUTH, width: on ? (r.orig.width || 2) + 6 * ui(scene) : 4 * ui(scene), z: on ? (r.mob.z || 0) - 1 : (r.mob.z || 0) + 1, cap: 'round' });
          m.addUpdater(() => { m.pts = r.mob.worldPts(); });
          over.push(m);
        }
      }
      for (const id of picks) {
        const r = byId(id), ok = rightIds.includes(id);
        if (!ok && !markWrong) continue;
        const g = W.mark([0, 0], ok, {});
        g.addUpdater(() => {
          const k = ui(scene);
          if (r.kind === 'side') {
            const [a, b] = r.ends(), u = r.out(), off = (ok ? 30 : 24) * k;
            g.at = lerpPt(a, b, 0.5); g.dx = u[0] * off; g.dy = -u[1] * off;
          } else if (r.kind === 'angle') {
            const u = bisector(r), off = ((r.arcMob.rpx ?? 34) + (ok ? 26 : 18)) * k;
            g.at = r.vertex(); g.dx = u[0] * off; g.dy = -u[1] * off;
          } else {
            g.at = scene.cam.toWorld(r.hit.center ? r.hit.center() : [0, 0]); g.dx = 0; g.dy = -26 * k;
          }
        });
        marksM.push(g);
      }
      w.mobs.push(...over, ...marksM);
      const anims = [];
      if (over.length) anims.push(E.LaggedStart(over.map((m) => E.Create(m, { runTime: 0.7 })), { lagRatio: 0.3 }));
      if (marksM.length) anims.push(E.AnimGroup(marksM.map((m) => E.FadeIn(m, { runTime: 0.5 }))));
      return E.Succession(anims.length ? anims : [E.Wait(0)]);
    };
    w.destroy = () => { for (const m of w.mobs) if (m.scene) m.scene.remove(m); };
    return w;
  }
  CH4.pick = pick;

  // ------------------------------------------------------------ CH4.compass
  function compass(scene, o = {}) {
    const st = Object.assign({ at: [0, 0], r: 2, heading: 60, leg: 4, rust: false, color: WHITE, z: 25 }, o);
    const k0 = ui(scene);
    const s = { at: st.at.slice(), r: st.r, heading: st.heading, lift: 0, jit: 0 };
    const geo = () => {
      const h = s.heading + s.jit, u = dirOf(h), T = s.at.slice(), Pn = add(T, mul(u, s.r));
      const nrm = [-u[1], u[0]], hgt = Math.sqrt(Math.max(0, st.leg * st.leg - s.r * s.r / 4));
      const H = add(lerpPt(T, Pn, 0.5), mul(nrm, hgt));
      return { T, Pn, H, u, nrm };
    };
    const lifted = (m) => m.addUpdater(() => { m.offset = [0, -s.lift * ui(scene)]; });
    const line = (z, w) => { const m = new E.PathMob([[0, 0], [0, 0]], { stroke: st.color, width: w * k0, z, cap: 'round', join: 'round' }); lifted(m); return m; };
    const legA = line(st.z, 2.5), needle = line(st.z, 1.2), legB = line(st.z, 2.5), handle = line(st.z + 1, 4);
    const pencil = new E.PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: st.color, width: 1.6 * k0, z: st.z, join: 'round', style: { fill: '#000000', fillOpacity: 1 } });
    lifted(pencil);
    const knob = new E.Dot([0, 0], { r: 5, style: { fill: '#000000', stroke: st.color, width: 2 * k0 }, z: st.z + 2 });
    lifted(knob);
    legA.addUpdater(() => { const g = geo(), a = add(g.T, mul(unit(sub(g.H, g.T)), 0.32)); legA.pts = [g.H, a]; needle.pts = [a, g.T]; });
    legB.addUpdater(() => {
      const g = geo(), e = unit(sub(g.H, g.Pn)), base = add(g.Pn, mul(e, 0.55)), cone = add(g.Pn, mul(e, 0.2));
      const n = [-e[1], e[0]], hw = 3.2 * ui(scene) / scene.cam.s;
      legB.pts = [g.H, base];
      pencil.pts = [add(base, mul(n, hw)), add(cone, mul(n, hw)), g.Pn, sub(cone, mul(n, hw)), sub(base, mul(n, hw))];
    });
    handle.addUpdater(() => { const g = geo(), up = unit(sub(g.H, lerpPt(g.T, g.Pn, 0.5))), dirU = len(up) < 1e-9 ? g.nrm : up; handle.pts = [g.H, add(g.H, mul(dirU, 0.45))]; });
    knob.addUpdater(() => { knob.p = geo().H; });
    // rust: gray speckles along both legs, fixed by a seed so every rebuild draws the same ones
    const specks = [];
    if (st.rust) {
      const rnd = G.mulberry32(41);
      for (let i = 0; i < 24; i++) {
        const leg = i % 2, t = 0.1 + 0.75 * rnd(), side = (rnd() - 0.5) * 5, r = 1.5 + 1.2 * rnd();
        const d = new E.Dot([0, 0], { r, style: { fill: GHOST, stroke: 'none', width: 0 }, z: st.z + 1 });
        lifted(d);
        d.addUpdater(() => {
          const g = geo(), end = leg ? g.Pn : g.T, e = unit(sub(end, g.H)), n = [-e[1], e[0]];
          d.p = add(add(g.H, mul(sub(end, g.H), t)), mul(n, side * ui(scene) / scene.cam.s));
        });
        specks.push(d);
      }
    }
    const glowLine = new E.PathMob([[0, 0], [0, 0]], { stroke: GUESS, width: 3 * k0, z: st.z - 1, cap: 'round' });
    lifted(glowLine);
    glowLine.addUpdater(() => { const g = geo(); glowLine.pts = [g.T, g.Pn]; });
    const body = [legA, legB, needle, pencil, handle, knob];
    const tool = {};
    Object.defineProperty(tool, 'mobs', { get: () => [...body, ...specks, glowLine] });
    tool.show = () => E.Succession([
      E.LaggedStart([E.Create(legA, { runTime: 0.6 }), E.Create(legB, { runTime: 0.6 })], { lagRatio: 0.3 }),
      E.AnimGroup([needle, pencil, handle, knob, ...specks].map((m) => E.FadeIn(m, { runTime: 0.4 }))),
    ]);
    tool.hide = () => E.AnimGroup(inScene(tool.mobs).map((m) => E.FadeOut(m, { runTime: 0.5 })));
    const motion = (getTo, mo, def) => {
      let from = null, to = null;
      return new E.Anim(Object.assign({ runTime: def }, mo), {
        begin: () => { from = { at: s.at.slice(), r: s.r, heading: s.heading }; to = getTo(from); },
        update: (a) => {
          s.at = lerpPt(from.at, to.at, a); s.r = lerp(from.r, to.r, a); s.heading = lerp(from.heading, to.heading, a);
          s.lift = dist(from.at, to.at) > 1e-9 ? 12 * Math.sin(Math.PI * a) : 0;
        },
        finish: () => { s.at = to.at.slice(); s.r = to.r; s.heading = to.heading; s.lift = 0; s.jit = 0; },
      });
    };
    const shudder = (mo = {}) => new E.Anim(Object.assign({ runTime: 0.6 }, mo, { rateFunc: E.rate.linear }), {
      update: (a) => { s.jit = 2.5 * Math.sin(a * Math.PI * 8) * (1 - a); },
      finish: () => { s.jit = 0; },
    });
    tool.moveTo = (p, mo = {}) => motion((f) => ({ at: p.slice(), r: f.r, heading: f.heading }), mo, 0.8);
    tool.open = (r, mo = {}) => {
      if (st.rust && Math.abs(r - s.r) > 1e-9) return shudder(mo);
      return motion((f) => ({ at: f.at, r: st.rust ? f.r : r, heading: f.heading }), mo, 0.6);
    };
    tool.setTo = (p, q, mo = {}) => {
      const m = motion((f) => ({ at: p.slice(), r: st.rust ? f.r : dist(p, q), heading: f.heading + wrap180(headingOf(p, q) - f.heading) }), mo, 0.9);
      return st.rust && Math.abs(dist(p, q) - s.r) > 1e-9 ? E.Succession([m, shudder()]) : m;
    };
    // the pencil sweeps from heading `fromDeg` to `toDeg` while an arc draws on in step (degrees may be functions, read at begin)
    const sweep = (fromF, toF, ao = {}) => {
      const mob = new E.PathMob([[0, 0], [0, 0]], { stroke: ao.color ?? GHOST, width: (ao.width ?? 1.5) * k0, z: st.z - 2, cap: 'round' });
      if (ao.dash) mob.style.dash = dashPx(ao.dash, k0);
      let a0 = 0, a1 = 0, h0 = 0;
      const turn = new E.Anim({ runTime: 0.35 }, {
        begin: () => { a0 = pt(fromF); h0 = s.heading; },
        update: (a) => { s.heading = h0 + wrap180(a0 - h0) * a; },
        finish: () => { s.heading = h0 + wrap180(a0 - h0); },
      });
      const draw = new E.Anim({ runTime: ao.runTime ?? 1 }, {
        begin: (sc) => {
          a0 = s.heading; a1 = a0 + (pt(toF) - pt(fromF));
          mob.pts = arcPts(s.at, s.r, a0, a1 - a0, 2);
          mob.partial = [0, 0];
          if (!mob.scene) sc.add(mob);
        },
        update: (a) => { s.heading = lerp(a0, a1, a); mob.partial = [0, a]; },
        finish: () => { s.heading = a1; mob.partial = [0, 1]; },
      });
      return { mob, anim: E.Succession([turn, draw]) };
    };
    tool.arc = (fromDeg, toDeg, ao = {}) => sweep(fromDeg, toDeg, ao);
    tool.circle = (ao = {}) => { let h = null; return sweep(() => (h === null ? (h = s.heading) : h), () => (h === null ? (h = s.heading) : h) + 360, Object.assign({ runTime: 1.6 }, ao)); };
    tool.glow = (color) => {
      if (!color) return glowLine.scene ? E.FadeOut(glowLine, { runTime: 0.4 }) : E.Wait(0);
      if (glowLine.scene) return colorAnim(() => glowLine.style.stroke, (x) => glowLine.set({ stroke: x }), color, { runTime: 0.4 });
      glowLine.style.stroke = color;
      return E.Create(glowLine, { runTime: 0.6 });
    };
    tool.state = () => ({ at: s.at.slice(), r: s.r, heading: s.heading });
    tool.setState = (v = {}) => {
      if (v.at) s.at = v.at.slice();
      if (v.r !== undefined) s.r = v.r;
      if (v.heading !== undefined) s.heading = v.heading;
      s.lift = 0; s.jit = 0;
      scene.requestRender();
    };
    tool.region = (pad = 0.4) => {
      const g = geo(), top = add(g.H, mul(g.nrm, 0.5));
      const xs = [g.T[0], g.Pn[0], g.H[0], top[0]], ys = [g.T[1], g.Pn[1], g.H[1], top[1]];
      const r = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad];
      return Object.assign(r, { x0: r[0], y0: r[1], x1: r[2], y1: r[3] });
    };
    return tool;
  }
  CH4.compass = compass;

  // ------------------------------------------------------------ CH4.straightedge
  function straightedge(scene, o = {}) {
    const st = Object.assign({ color: WHITE, z: 24, at: [0, 0], len: 8, deg: 0, thick: 0.4 }, o);
    const k0 = ui(scene);
    const rest = () => { const u = dirOf(st.deg); return { a: sub(st.at, add(mul(u, st.len / 2), mul([-u[1], u[0]], st.thick / 2))), deg: st.deg, len: st.len, side: 1 }; };
    let pose = rest();
    const body = new E.PathMob([[0, 0], [0, 0], [0, 0], [0, 0]], { closed: true, stroke: st.color, width: 2 * k0, z: st.z, join: 'miter', style: { fill: '#000000', fillOpacity: 0.8 } });
    body.addUpdater(() => {
      const u = dirOf(pose.deg), n = mul([-u[1], u[0]], pose.side);
      const gap = pose.gap ? mul(n, pose.gap * ui(scene) / scene.cam.s) : [0, 0];
      const a = add(pose.a, gap), b = add(a, mul(u, pose.len));
      body.pts = [a, b, add(b, mul(n, st.thick)), add(a, mul(n, st.thick))];
    });
    const se = {};
    Object.defineProperty(se, 'mobs', { get: () => [body] });
    se.show = () => { pose = rest(); return E.Create(body, { runTime: 0.8 }); };
    se.hide = () => (body.scene ? E.FadeOut(body, { runTime: 0.5 }) : E.Wait(0));
    // slide in along pq, draw the line, fade out; the line stays
    se.draw = (p, q, d = {}) => {
      const ext = d.extend ?? 0, u = unit(sub(q, p));
      const e0 = d.ray ? p.slice() : sub(p, mul(u, ext)), e1 = add(q, mul(u, ext));
      const line = new E.PathMob([e0, e1], { stroke: d.color ?? WHITE, width: (d.width ?? 2) * k0, z: st.z - 1, cap: 'round' });
      if (d.dash) line.style.dash = dashPx(d.dash, k0);
      const side = d.side ?? 1, deg = headingOf(p, q);
      const target = { a: sub(e0, mul(u, 0.4)), deg, len: dist(e0, e1) + 0.8, side, gap: 3 };
      let from = null, fresh = false;
      const slide = new E.Anim({ runTime: 0.6 }, {
        begin: (sc) => {
          fresh = !body.scene;
          if (fresh) {
            const n = mul([-u[1], u[0]], side);
            pose = Object.assign({}, target, { a: add(target.a, mul(n, 0.8)) });
            body.style.opacity = 0; sc.add(body);
          }
          from = Object.assign({}, pose);
        },
        update: (a) => {
          if (fresh) body.style.opacity = a;
          pose = { a: lerpPt(from.a, target.a, a), deg: from.deg + wrap180(target.deg - from.deg) * a, len: lerp(from.len, target.len, a), side, gap: lerp(from.gap || 0, target.gap, a) };
        },
        finish: () => { pose = Object.assign({}, target); body.style.opacity = 1; },
      });
      const anim = E.Succession([slide, E.Create(line, { runTime: d.runTime ?? 1 }), E.FadeOut(body, { runTime: 0.4 })]);
      return { mob: line, anim };
    };
    return se;
  }
  CH4.straightedge = straightedge;

  // ------------------------------------------------------------ CH4.frame
  function frame(scene, o = {}) {
    const pts = o.pts.map((p) => p.slice()), n = pts.length;
    if (n !== 3 && n !== 4) throw new Error('CH4.frame: 3 or 4 points');
    const pins = (o.pins || []).slice(), di = o.drag;
    if (pins.includes(di) || di === undefined || di < 0 || di >= n) throw new Error('CH4.frame: drag must be an unpinned vertex');
    const k0 = ui(scene), z = o.z ?? 20;
    const nb = (i, d) => (i + d + n) % n;
    let mode;
    if (n === 3 && pins.length === 2) mode = 'rigid';
    else if (n === 3 && pins.length === 1) mode = 'turn';
    else if (n === 4 && pins.length === 2 && (nb(pins[0], 1) === pins[1] || nb(pins[0], -1) === pins[1])) mode = 'linkage';
    else throw new Error('CH4.frame: 3 points with 1 or 2 pins, or 4 points with 2 adjacent pins');
    const X = mode === 'turn' ? pins[0] : (pins.includes(nb(di, -1)) ? nb(di, -1) : nb(di, 1));   // the handle's pinned neighbor
    const range = o.range || (mode === 'linkage' ? [15, 165] : null);
    const f = { draft: undefined, locked: false };
    const listeners = [], releasers = [];
    let LK = null, theta = 0, rot = 0;
    const pts0 = pts.map((p) => p.slice());
    const home = pts[di].slice();
    if (mode === 'linkage') {
      const Y = pins[0] === X ? pins[1] : pins[0], H = di, F = [0, 1, 2, 3].find((i) => i !== X && i !== Y && i !== H);
      const sgn = area2([pts[Y], pts[X], pts[H], pts[F]]) >= 0 ? 1 : -1;
      LK = { Y, H, F, sgn, l2: dist(pts[X], pts[H]), l3: dist(pts[H], pts[F]), l4: dist(pts[F], pts[Y]) };
      // lock the closing at construction: the side of Y -> H that F is on. Nearest-to-last fails where the two closings meet,
      // at the angle where the frame stops, and stepping back from there could cross the frame.
      const xs0 = CH4.circleX(pts[Y], LK.l4, pts[H], LK.l3);
      LK.bi = xs0.length === 2 && dist(xs0[1], pts[F]) < dist(xs0[0], pts[F]) ? 1 : 0;
      theta = norm360(sgn * (headingOf(pts[X], pts[Y]) - headingOf(pts[X], pts[H])));
    } else if (mode === 'turn') theta = headingOf(pts[X], pts[di]);
    else theta = G.angleAt(pts[X], pts[nb(X, -1)], pts[nb(X, 1)]);
    const theta0 = theta;
    // move the linkage to angle t in steps of at most 2 degrees, on the closing locked at construction; returns the angle reached
    const solveTo = (t) => {
      const steps = Math.max(1, Math.ceil(Math.abs(t - theta) / 2));
      let cur = theta;
      for (let i = 1; i <= steps; i++) {
        const want = lerp(theta, t, i / steps);
        let r = fourBarS(pts[LK.Y], pts[X], LK.l2, LK.l3, LK.l4, want, { branch: LK.bi }, LK.sgn);
        if (!r) {
          // stop at the last angle that still closes
          let lo = cur, hi = want;
          for (let j = 0; j < 30; j++) { const mid = (lo + hi) / 2; if (fourBarS(pts[LK.Y], pts[X], LK.l2, LK.l3, LK.l4, mid, { branch: LK.bi }, LK.sgn)) lo = mid; else hi = mid; }
          r = fourBarS(pts[LK.Y], pts[X], LK.l2, LK.l3, LK.l4, lo, { branch: LK.bi }, LK.sgn);
          if (r) { pts[LK.H] = r.p3; pts[LK.F] = r.p4; cur = lo; }
          break;
        }
        pts[LK.H] = r.p3; pts[LK.F] = r.p4; cur = want;
      }
      theta = cur;
      return cur;
    };
    const setTheta = (t) => {
      if (mode === 'linkage') solveTo(t);
      else if (mode === 'turn') {
        rot = t - theta0;
        for (let i = 0; i < n; i++) pts[i] = rotAbout(pts0[i], pts0[X], rot);
        theta = t;
      }
    };

    // drawing: sides, joints, pins, the handle
    const colors = o.colors || [];
    const sideM = pts.map((_, i) => {
      const m = new E.PathMob([pts[i], pts[nb(i, 1)]], { stroke: colors[i] || WHITE, width: (o.width ?? 3) * k0, z, cap: 'round' });
      m.addUpdater(() => { m.pts = [pts[i], pts[nb(i, 1)]]; });
      return m;
    });
    const joints = (o.joint ?? 'dot') === 'dot' ? pts.map((_, i) => {
      if (pins.includes(i) || i === di) return null;
      const d = new E.Dot(pts[i], { r: 4.5, style: { fill: WHITE, stroke: 'none', width: 0 }, z: z + 1 });
      d.addUpdater(() => { d.p = pts[i]; });
      return d;
    }).filter(Boolean) : [];
    const pinM = pins.flatMap((i) => {
      const base = new E.PathMob([[0, 0], [0, 0], [0, 0]], { closed: true, stroke: GHOST, width: 1.5 * k0, z: z - 1, style: { fill: GHOST, fillOpacity: 0.35 } });
      base.addUpdater(() => {
        const k = ui(scene) / scene.cam.s, p = pts[i];
        base.pts = [p, [p[0] - 8 * k, p[1] - 13 * k], [p[0] + 8 * k, p[1] - 13 * k]];
      });
      const ground = new E.PathMob([[0, 0], [0, 0]], { stroke: GHOST, width: 1.5 * k0, z: z - 1 });
      ground.addUpdater(() => { const k = ui(scene) / scene.cam.s, p = pts[i]; ground.pts = [[p[0] - 12 * k, p[1] - 13 * k], [p[0] + 12 * k, p[1] - 13 * k]]; });
      const dot = new E.Dot(pts[i], { r: 5, style: { fill: GHOST, stroke: 'none', width: 0 }, z: z + 1 });
      dot.addUpdater(() => { dot.p = pts[i]; });
      return [base, ground, dot];
    });
    const ring = new E.Dot(pts[di], { r: 14, style: { fill: 'none', stroke: WHITE, width: 1.5, opacity: 0 }, z: z + 2 });
    const hand = new E.Dot(pts[di], { r: 8, style: { fill: WHITE, stroke: 'none', width: 0 }, z: z + 3 });
    const hit = new E.Dot(pts[di], { r: 26, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: z + 4,
      attrs: { tabindex: 0, role: 'slider', 'aria-label': o.label || 'Drag the white dot', 'data-pin': String(di), 'aria-valuenow': Math.round(theta) } });
    for (const m of [ring, hand, hit]) m.addUpdater(() => { m.p = pts[di]; });
    const all = [...pinM, ...sideM, ...joints, ring, hand, hit];
    // only the invisible hit dot goes on stage now (its element carries the listeners); show() draws the rest
    scene.add(hit);
    hit.el.style.cursor = 'grab';
    hit.el.addEventListener('focus', () => ring.set({ opacity: 1 }));
    hit.el.addEventListener('blur', () => ring.set({ opacity: 0 }));

    const angles = () => pts.map((p, i) => G.angleAt(p, pts[nb(i, -1)], pts[nb(i, 1)]));
    const emit = () => {
      if (hit.el) hit.el.setAttribute('aria-valuenow', Math.round(mode === 'turn' ? norm360(theta) : theta));
      scene.requestRender();
      const v = { pts: pts.map((p) => p.slice()), angles: angles() };
      for (const fn of listeners) fn(v);
    };
    const clampR = (t) => (range ? Math.max(range[0], Math.min(range[1], t)) : t);
    const release = (moved, extra) => { for (const fn of releasers) fn(Object.assign({ moved }, extra || {})); };
    let spring = null;
    const stopSpring = () => { if (spring) { spring.dead = true; spring = null; } };
    const springBack = () => {
      stopSpring();
      if (len(sub(pts[di], home)) < 1e-12) return;
      let a0 = null;
      const sp = new E.Anim({ runTime: 0.3, rateFunc: E.rate.linear }, {
        begin: () => { a0 = sub(pts[di], home); },
        update: (a) => { if (sp.dead) return; pts[di] = add(home, mul(a0, (1 - a) * Math.cos(a * Math.PI * 6))); emit(); },
        finish: () => { if (sp.dead) return; pts[di] = home.slice(); spring = null; emit(); },
      });
      spring = sp;
      scene.play(sp);
    };
    let startSpot = null, lastWorld = null;
    const world = (e) => scene.cam.toWorld(W.local(scene, e));
    W.draggable(hit.el, {
      start: (e) => { if (f.locked) return; stopSpring(); startSpot = pts[di].slice(); lastWorld = null; hit.el.style.cursor = 'grabbing'; },
      move: (e) => {
        if (f.locked || !startSpot) return;
        const p = world(e);
        lastWorld = p;
        if (mode === 'rigid') {
          const off = sub(p, home), l = len(off), cap = 0.15;
          pts[di] = l > cap ? add(home, mul(off, cap / l)) : p;
        } else if (mode === 'turn') {
          if (dist(p, pts[X]) * scene.cam.s < 6) return;
          setTheta(theta + wrap180(headingOf(pts[X], p) - theta));
        } else {
          if (dist(p, pts[X]) * scene.cam.s < 6) return;
          const t = LK.sgn * (headingOf(pts[X], pts[LK.Y]) - headingOf(pts[X], p));
          solveTo(clampR(theta + wrap180(t - theta)));
        }
        emit();
      },
      end: () => {
        hit.el.style.cursor = 'grab';
        if (f.locked || !startSpot) return;
        const moved = lastWorld ? dist(startSpot, lastWorld) : 0;
        startSpot = null;
        if (mode === 'rigid') springBack();
        release(moved);
      },
    });
    let keyStart = null;
    hit.el.addEventListener('focus', () => { keyStart = pts[di].slice(); });
    hit.el.addEventListener('keydown', (e) => {
      if (f.locked) return;
      const s = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
      if (!s) return;
      e.preventDefault(); e.stopPropagation();
      if (!keyStart) keyStart = pts[di].slice();
      if (mode === 'rigid') {
        const side = unit(sub(pts[nb(di, 1)], pts[nb(di, -1)]));
        pts[di] = add(home, mul(side, 0.15 * s));
        emit(); springBack();
        release(0.5, { key: true });
        return;
      }
      if (mode === 'turn') setTheta(theta + 2 * s); else solveTo(clampR(theta + 2 * s));
      emit();
      release(dist(keyStart, pts[di]), { key: true });
    });

    f.mode = mode;
    f.on = (fn) => { listeners.push(fn); return f; };
    f.onRelease = (fn) => { releasers.push(fn); return f; };
    f.lock = () => {
      f.locked = true;
      hit.set({ hit: false }); ring.set({ opacity: 0 });
      hit.el.setAttribute('tabindex', -1); hit.el.removeAttribute('role'); hit.el.style.cursor = '';
    };
    f.pts = () => pts.map((p) => p.slice());
    f.angles = angles;
    f.angle = () => theta;
    f.setAngle = (deg) => { stopSpring(); if (mode === 'rigid') pts[di] = home.slice(); else setTheta(deg); emit(); };
    f.setDraft = f.setAngle;
    f.bendTo = (deg, bo = {}) => {
      let t0 = 0;
      return new E.Anim(Object.assign({ runTime: 1 }, bo), {
        begin: () => { t0 = theta; },
        update: (a) => { if (mode !== 'rigid') setTheta(lerp(t0, deg, a)); emit(); },
        finish: () => { if (mode !== 'rigid') setTheta(deg); emit(); },
      });
    };
    f.region = (pad = 0.6) => {
      const k = 20 * ui(scene) / scene.cam.s;
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      const r = [Math.min(...xs) - pad - k, Math.min(...ys) - pad - k, Math.max(...xs) + pad + k, Math.max(...ys) + pad + k];
      return Object.assign(r, { x0: r[0], y0: r[1], x1: r[2], y1: r[3] });
    };
    // the focus ring (hidden until keyboard focus) goes on stage with the handle
    const addRing = () => new E.Anim({ runTime: 0.4 }, { begin: () => { if (!ring.scene) scene.add(ring); } });
    f.show = () => E.Succession([
      E.LaggedStart(sideM.map((m) => E.Create(m, { runTime: 0.5 })), { lagRatio: 0.4 }),
      E.AnimGroup([...[...pinM, ...joints, hand].map((m) => E.FadeIn(m, { runTime: 0.4 })), addRing()]),
    ]);
    f.hide = () => E.AnimGroup(inScene(all.filter((m) => m !== hit)).map((m) => E.FadeOut(m, { runTime: 0.5 })));
    f.destroy = () => { for (const m of all) if (m.scene) m.scene.remove(m); };
    f.mobs = all;
    return f;
  }
  CH4.frame = frame;

  // ------------------------------------------------------------ CH4.proof
  // W.proof with its row numbers written into each statement, counted from `start`, so a long proof keeps its numbers across pages.
  function proof(scene, rows, opts = {}) {
    const start = opts.start ?? 1;
    const num = {};
    const pre = (id) => `\\textcolor{#888888}{${num[id]}.}\\;`;
    const rows2 = rows.map((r, i) => { num[r.id] = start + i; return Object.assign({}, r, { s: pre(r.id) + r.s }); });
    const o2 = Object.assign({}, opts, { numbered: false });
    delete o2.start;
    const w = W.proof(scene, rows2, o2);
    const fill0 = w.fill, set0 = w.set;
    w.fill = (id, part, text, fo) => fill0(id, part, part === 's' && num[id] !== undefined ? pre(id) + text : text, fo);
    w.set = (id, part, text, fo) => set0(id, part, part === 's' && num[id] !== undefined ? pre(id) + text : text, fo);
    w.number = (id) => num[id];
    return w;
  }
  CH4.proof = proof;

  if (typeof module !== 'undefined' && module.exports) module.exports = CH4;
  else root.CH4 = CH4;
})(typeof window !== 'undefined' ? window : globalThis);

