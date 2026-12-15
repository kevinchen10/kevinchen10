/* ../shared/src/ch15.js */
// Chapter 15 figures: window.CH15, a 3D drawing space in a parallel (orthographic) view. Loaded per lesson: a Chapter 15
// lesson lists "../shared/src/ch15.js" first in scripts and guide.scripts. It uses E, W, G and KEY (and reads nothing else
// at load). The pure helpers also load in Node (module.exports).
//
// FINAL API
//   A 3D point is [x, y, z], z up; at yaw 0, x points right and y away from the viewer. A world point is [x, y], y up.
//   Angles are degrees. A 3D point argument may be an array or a function returning one (re-read every frame).
//   Every method that animates returns an engine Anim whose finish() sets the exact final state, even when never played.
//   Every object has mobs, show({ runTime 1, lag 0.08 }) (strokes drawn on, staggered; fills fade in after their outline),
//   place() (on stage at once), hide({ runTime 0.5 }), set(style) (instant), flash() (Indicate), region(pad) -> [x0, y0, x1, y1]
//   (world, as projected now), destroy(). Defaults: lines and points white #FFFFFF; planes, hidden edges and construction gray
//   #888888 (hidden edges width 1.5, dash '6 5'); slicer sections teal #5CD0B3; cubes / stack / carve fills pink #EE8FC6.
//   CH15 never picks yellow, blue, green or red itself. Labels and HUD text accept KaTeX and go through the lesson's tint list.
//   Drawing order (mob z): plane patches 1; back fills 2; hidden edges 3; front fills 4; sections 5; front edges 6; added
//   segments 7; points 8; labels 9 (HTML). Separate solids of one space are re-sorted by the depth of their centroids on every
//   frame (nearer drawn later).
//
//   Pure (Node and browser)
//   CH15.v3.{add, sub, scale, dot, cross, len, norm, lerp, mid, dist}
//   CH15.view({ yaw -30, pitch 20, scale 1, at [0, 0] }) -> { yaw, pitch, scale, at, project(p3), depth(p3), toViewer(),
//                     unproject(xy, origin3, u3, v3) (throws when the plane is seen edge-on) }
//   CH15.faceNormal(pts3)  CH15.facing(view, pts3)  CH15.hiddenEdges(V, F, view) -> [[i, j], ...]  CH15.edgesOf(F) -> [[i, j], ...]
//   CH15.ngon(n, r, rot = 90, c = [0, 0, 0])  CH15.polyArea(pts3)  CH15.ngonArea(n, r)  CH15.cutZ(V, edges, z)  CH15.cutArea(V, edges, z)
//   CH15.diag(l, w, h)  CH15.vol.{box, prism, pyramid, cylinder, cone, sphere}  CH15.area.{box, cylinderLateral, cylinderTotal, sphere}
//
//   CH15.space(scene, { yaw -30, pitch 20, scale 1, at [0, 0] }) -> sp
//     view: sp.view(), sp.setView({ yaw, pitch, scale, at }) (instant), sp.turnTo({ yaw, pitch, scale, at }, { runTime 1.2 }) -> Anim,
//           sp.at(p3) -> () => [x, y], sp.depth(p3), sp.region(pad 0.5, { anyView false }), sp.destroy()
//           anyView: the box around the view's `at` that holds the projection of every drawn 3D point at every yaw and pitch
//           (the sphere about the origin, which every turn keeps), so a beat that turns frames once and the camera never moves.
//     primitives: point(p3, { name, color, dir 'auto', size 5 }) -> { dot, label, p() }
//                 seg(a3, b3, { color, width 2, dash, behind false, label, labelSide 'auto' | deg }) -> { mob, label, setEnds(a3, b3) }
//                 line(a3, b3, { from -10, to 10, ...seg })
//                 plane({ origin, u, v, a: [a0, a1], b: [b0, b1] }, { name, fill gray, fillOpacity 0.1, stroke gray, width 1 })
//                       -> { mob, setPatch({ a, b }), toPatch({ a, b }, { runTime 0.8 }) }
//                 poly(pts3, { color, width 2, fill, fillOpacity 0.2, dash }) -> { mob, setPts(pts3) }
//                 right(vertex3, dir1, dir2, { size 0.3, color })     arc(vertex3, dir1, dir2, { r 0.5, color, label }) -> { setDirs }
//                 label(p3, tex, { color, size 20, dir 0, gap 10 }) -> { label, setTex(tex) }
//                 dim(a3, b3, tex, { color, side 'auto' | 1 | -1, gap 12 }) -> { label, setTex(tex) }
//                 circle3(c3, normal3, r, { color, width 2, fill, fillOpacity 0.2, back 'dash' | 'hide', sphere { c, r }, segments 96 })
//                       -> { front, back, fillMob, set({ c, r, normal }) }
//     solids:     polyhedron({ V, F, names, faceNames, color, width 2, fill, fillOpacity 0.2, faceFill {}, hidden 'dash' | 'hide' | 'show' }) -> ph
//                 ph: vertex(i | name) (function point), vertex3(i | name), edge(i, j) | edge('AB'), face(k | name), setV(V),
//                     moveBy(v3, { runTime 0.8 }) / placeBy(v3), fillFace(k, color | null, { opacity 0.25, runTime 0.6 }),
//                     flashFace(k), flashEdge(i, j), countEdges(order, { runTime 2 }) / uncount(), items({ vertices, edges }) (CH7.pick),
//                     cut(z), V3(), F, edges
//                 box(corner3, [l, w, h], opts) (A..H, faces bottom, top, front, back, left, right; names: true) + setDims / toDims
//                 prism(base3, vec3, opts) (faces base, top, lat0..) + setVec(v3), sweep({ runTime 1.4 })
//                 pyramid(base3, apex3, opts) (faces base, lat0..) + setApex(p3), sweep({ runTime 1.4 })
//                 cylinder({ c, r 1, h 1, top, sides 0, color, width 2, baseFill, lateralFill, fillOpacity 0.2 }) -> cy: setSides(n) / placeSides(n),
//                     set({ r, h, top, c }), sweep(), bases(), lateral(), axis({ color }), inner() (the inscribed prism or null)
//                 cone({ c, r 1, apex [0, 0, 1], sides 0, color, width 2, baseFill, lateralFill, fillOpacity 0.2 }) -> co: setApex(p3),
//                     set({ r, c }), setSides(n) / placeSides(n), sweep(), axis(), altitude({ color }), base(), lateral(), inner()
//                 sphere({ c, r 1, color, width 2, fill, fillOpacity 0.2, equator true }) -> sh: set({ c, r }), outline(), equator()
//     machines:   slicer({ solids, z, patch: { x, y }, color teal, fillOpacity 0.35, plane true }) -> sl: setZ(z), toZ(z, { runTime 0.8 }),
//                     z(), areas() (true areas in solids order), section(i), plane(), slabs(n, { runTime 1 }), unslab({ runTime 0.8 })
//                 cubes({ origin, cell [1, 1, 1], n [1, 1, 1], color pink, fillOpacity 0.25, grid white, gridOpacity 0.5, partial false })
//                     -> cb: fill({ by 'layer' | 'row' | 'cell', runTime 1.6 }), count(), total(), setFilled(k), setN(n), toN(n, { runTime 0.8 }), box()
//                 stack({ base (3D points | { circle: r, c }), h, count, shear [0, 0, 0], color pink, fillOpacity 0.2 }) -> st:
//                     setShear(v3), toShear(v3, { runTime 1 }), slab(i) -> mobs, outline(bool)
//                 carve({ c, r 1, h 2, solidFill pink, solidOpacity 0.25, coneFill null, coneOpacity 0.35 }) -> cv: cylinder(), cones()
//                     (coneFill null leaves the cones empty: they are painted in the black of the stage)
//                 net(ph, { faces 'all' | [k | name], root, hinges { face: [parentFace, i, j] } (default: a spanning tree from root),
//                     view { yaw: 0, pitch: 90 }, at null }) -> nt: setT(t), t(), unfold({ runTime 2.4, turnView true }),
//                     fold({ runTime 2.4, turnView true, view }), face(k) (fill mob), outline(k), rule(k, nu, nv) -> Anim,
//                     pts3() (every face's points), pts3k(k), pts3s(name) (one face's points)
//                     The net draws its own faces: setT / unfold / fold take ph's mobs off the stage and put the net's on.
//     interaction (projections for CH10.handle):
//                 track.segment(a3, b3, { t0 0, t1 1, snaps [], snapTol 0.03 }), track.arc(c3, u3, v3, r, { from 0, to 360, snaps [],
//                 snapTol 3 }), track.circle(c3, u3, v3, r, opts) -> proj with param, at, point3, tangent, away, snapWorld, turned (arc/circle)
//                 onPlane(origin3, u3, v3, { disk, rect [a0, b0, a1, b1], snaps [[a, b]], snapTol 0.15 }) -> proj with ab(xy), point3(xy)
//                 spot(id, p3) (an invisible 2 x 2 px HUD mark, data-spot="<id>"), spots() -> ids
//                 orbit({ id, yaw [-180, 180], pitch [5, 60], degPerUnit 15, region }) -> ob: draft(), setDraft({ yaw, pitch }),
//                     turned(), on('change' | 'release', fn), lock(), unlock(), destroy()   DOM data-orbit, role slider, arrows 5 deg (Shift 15)
//
//   CH15.stepper(scene, { id, values, start, label 'n', fmt String, place 'bottom' | 'top', size 22 }) -> { value(), index(), on(fn),
//          visited(), setDraft(v), lock(), unlock(), show({ runTime 0.5 }), place(), hide(), inset(), destroy(), mobs }
//     DOM: data-stepper="<id>" on the row, buttons data-step="-1" | "1" (role button, Fewer | More), key style (80 ms spring).
(function (root) {
  const RAD = Math.PI / 180;

  // ------------------------------------------------------------ pure helpers
  const v3 = {
    add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
    sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
    scale: (a, k) => [a[0] * k, a[1] * k, a[2] * k],
    dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
    len: (a) => Math.hypot(a[0], a[1], a[2]),
    norm: (a) => { const L = Math.hypot(a[0], a[1], a[2]); return L < 1e-15 ? [0, 0, 0] : [a[0] / L, a[1] / L, a[2] / L]; },
    lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
    mid: (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2],
    dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  };
  const { add, sub, scale: mul, dot, cross, len, norm } = v3;

  function view(o = {}) {
    const yaw = o.yaw ?? -30, pitch = o.pitch ?? 20, k = o.scale ?? 1, at = (o.at || [0, 0]).slice();
    const cy = Math.cos(yaw * RAD), sy = Math.sin(yaw * RAD), cp = Math.cos(pitch * RAD), spn = Math.sin(pitch * RAD);
    const lin = (p) => { const x = p[0] * cy - p[1] * sy, y = p[0] * sy + p[1] * cy; return [x, p[2] * cp + y * spn]; };
    const V = {
      yaw, pitch, scale: k, at,
      project: (p) => { const q = lin(p); return [at[0] + k * q[0], at[1] + k * q[1]]; },
      depth: (p) => p[2] * spn - (p[0] * sy + p[1] * cy) * cp,
      toViewer: () => [-sy * cp, -cy * cp, spn],
      unproject: (xy, o3, u3, w3) => {
        const a = lin(u3), b = lin(w3), q0 = lin(o3);
        const det = a[0] * b[1] - a[1] * b[0];
        if (Math.abs(det) < 1e-6) throw new Error('CH15.view.unproject: the plane is seen edge-on');
        const rx = (xy[0] - at[0]) / k - q0[0], ry = (xy[1] - at[1]) / k - q0[1];
        const s = (rx * b[1] - ry * b[0]) / det, t = (a[0] * ry - a[1] * rx) / det;
        return add(o3, add(mul(u3, s), mul(w3, t)));
      },
    };
    return V;
  }
  // Newell's method: the (unnormalized) area vector of a planar polygon
  const newell = (P) => {
    let x = 0, y = 0, z = 0;
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]);
    }
    return [x, y, z];
  };
  const faceNormal = (P) => norm(newell(P));
  const facing = (vw, P) => dot(faceNormal(P), vw.toViewer()) > 1e-9;
  const edgesOf = (F) => {
    const seen = new Set(), out = [];
    for (const f of F) for (let k = 0; k < f.length; k++) {
      const a = f[k], b = f[(k + 1) % f.length], i = Math.min(a, b), j = Math.max(a, b), key = i + ',' + j;
      if (!seen.has(key)) { seen.add(key); out.push([i, j]); }
    }
    return out;
  };
  const hiddenEdges = (V, F, vw) => {
    const fac = F.map((f) => facing(vw, f.map((i) => V[i])));
    const faces = new Map();
    F.forEach((f, k) => { for (let m = 0; m < f.length; m++) { const a = f[m], b = f[(m + 1) % f.length], key = Math.min(a, b) + ',' + Math.max(a, b); if (!faces.has(key)) faces.set(key, []); faces.get(key).push(k); } });
    const out = [];
    for (const [key, fs] of faces) if (fs.every((k) => !fac[k])) out.push(key.split(',').map(Number));
    return out.sort((p, q) => p[0] - q[0] || p[1] - q[1]);
  };
  const ngon = (n, r, rot = 90, c = [0, 0, 0]) => {
    const out = [];
    for (let i = 0; i < n; i++) { const a = (rot + 360 * i / n) * RAD; out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), c[2]]); }
    return out;
  };
  const polyArea = (P) => (P.length < 3 ? 0 : len(newell(P)) / 2);
  const ngonArea = (n, r) => (n / 2) * r * r * Math.sin(2 * Math.PI / n);
  const cutZ = (V, edges, z) => {
    const pts = [];
    const push = (p) => { if (!pts.some((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) < 1e-9)) pts.push([p[0], p[1], z]); };
    for (const [i, j] of edges) {
      const a = V[i], b = V[j], da = a[2] - z, db = b[2] - z;
      if (Math.abs(da) < 1e-12) push(a);
      if (Math.abs(db) < 1e-12) push(b);
      if ((da < -1e-12 && db > 1e-12) || (da > 1e-12 && db < -1e-12)) { const t = da / (da - db); push(v3.lerp(a, b, t)); }
    }
    if (!pts.length) return [];
    const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
    return pts.sort((p, q) => Math.atan2(p[1] - cy, p[0] - cx) - Math.atan2(q[1] - cy, q[0] - cx));
  };
  const cutArea = (V, edges, z) => polyArea(cutZ(V, edges, z));
  const diag = (l, w, h) => Math.sqrt(l * l + w * w + h * h);
  const vol = {
    box: (l, w, h) => l * w * h, prism: (B, h) => B * h, pyramid: (B, h) => B * h / 3,
    cylinder: (r, h) => Math.PI * r * r * h, cone: (r, h) => Math.PI * r * r * h / 3, sphere: (r) => 4 / 3 * Math.PI * r ** 3,
  };
  const area = {
    box: (l, w, h) => 2 * (l * w + w * h + l * h), cylinderLateral: (r, h) => 2 * Math.PI * r * h,
    cylinderTotal: (r, h) => 2 * Math.PI * r * h + 2 * Math.PI * r * r, sphere: (r) => 4 * Math.PI * r * r,
  };
  const CH15 = { v3, view, faceNormal, facing, hiddenEdges, edgesOf, ngon, polyArea, ngonArea, cutZ, cutArea, diag, vol, area };
  if (typeof module !== 'undefined' && module.exports) { module.exports = CH15; return; }

  // ------------------------------------------------------------ browser parts
  const WHITE = '#FFFFFF', GRAY = '#888888', TEAL = '#5CD0B3', PINK = '#EE8FC6', BLACK = '#000000', DASH = '6 5';
  const Z = { plane: 1, backFill: 2, cut: 2.5, hidden: 3, behind: 3.5, frontFill: 4, poly: 4.5, section: 5, grid: 5.5, front: 6, seg: 7, point: 8, label: 9 };
  const P3 = (p) => (typeof p === 'function' ? p() : p);
  const num = (x) => (typeof x === 'function' ? x() : x);
  const ui = (scene) => scene.uiScale || 1;
  const own = (scene, a) => { a.scene = scene; return a; };
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const TAU = 2 * Math.PI;
  const tex = (name) => (/^[A-Za-z0-9'′]+$/.test(name) ? `\\mathrm{${name.replace(/′/g, "'")}}` : name);
  const tints = () => { try { return (root.player && root.player.tintList && root.player.tintList()) || []; } catch (e) { return []; } };
  const tintTex = (t) => {
    const list = tints();
    if (!list.length || !root.P || !root.P.tint) return t;
    const out = root.P.tint.tex(t, list);
    if (out === t) return t;
    try { katex.renderToString(out, { throwOnError: true }); return out; } catch (e) { return t; }
  };
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) { if (sizeCache.size > 800) sizeCache.clear(); sizeCache.set(key, W.measure(content, { tex: true, size })); }
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const boxOf = (pts, pad) => {
    if (!pts.length) return [-pad, -pad, pad, pad];
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const p of pts) { x0 = Math.min(x0, p[0]); y0 = Math.min(y0, p[1]); x1 = Math.max(x1, p[0]); y1 = Math.max(y1, p[1]); }
    return [x0 - pad, y0 - pad, x1 + pad, y1 + pad];
  };
  const mean2 = (pts) => { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return pts.length ? [x / pts.length, y / pts.length] : [0, 0]; };
  const mean3 = (pts) => { let x = 0, y = 0, z = 0; for (const p of pts) { x += p[0]; y += p[1]; z += p[2]; } const n = pts.length || 1; return [x / n, y / n, z / n]; };
  // convex hull of 2D points (monotone chain), counterclockwise
  const hull = (pts) => {
    const P = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    if (P.length < 3) return P;
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = [], hi = [];
    for (const p of P) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 1e-12) lo.pop(); lo.push(p); }
    for (let i = P.length - 1; i >= 0; i--) { const p = P[i]; while (hi.length >= 2 && cr(hi[hi.length - 2], hi[hi.length - 1], p) <= 1e-12) hi.pop(); hi.push(p); }
    return lo.slice(0, -1).concat(hi.slice(0, -1));
  };
  // a plane's basis: u, v with u x v = n (for n = +z: u = +x, v = +y)
  const basis = (n) => {
    n = norm(n);
    const u = Math.abs(n[2]) > 0.999999 ? [1, 0, 0] : norm(cross([0, 0, 1], n));
    return [u, cross(n, u), n];
  };
  const onCircle = (c, e1, e2, r, th) => add(c, add(mul(e1, r * Math.cos(th)), mul(e2, r * Math.sin(th))));
  // where alpha cos(t) + beta sin(t) >= gamma: 'front' | 'back' everywhere, or the front interval [a, b] (b > a; back is [b, a + 2 pi])
  const splitArc = (al, be, ga) => {
    const R = Math.hypot(al, be);
    if (R < 1e-12) return { all: ga <= 1e-12 ? 'front' : 'back' };
    if (ga >= R) return { all: 'back' };
    if (ga <= -R) return { all: 'front' };
    const ph = Math.atan2(be, al), d = Math.acos(ga / R);
    return { all: null, a: ph - d, b: ph + d };
  };
  const arcPts = (c, e1, e2, r, a, b, N) => {
    const n = Math.max(2, Math.ceil(N * Math.abs(b - a) / TAU));
    const out = [];
    for (let i = 0; i <= n; i++) out.push(onCircle(c, e1, e2, r, lerp(a, b, i / n)));
    return out;
  };
  const rotAbout = (p, o, axis, ang) => {
    // Rodrigues: p rotated about the line through o with unit direction axis
    const v = sub(p, o), c = Math.cos(ang), s = Math.sin(ang);
    const r = add(add(mul(v, c), mul(cross(axis, v), s)), mul(axis, dot(axis, v) * (1 - c)));
    return add(o, r);
  };

  // mobs with several subpaths (rings, grids); Create draws every subpath on together
  let MultiCls = null;
  const Multi = () => MultiCls || (MultiCls = class extends E.PathMob {
    constructor(opts = {}) { super([], opts); this.subs = []; this.closedSubs = !!opts.closedSubs; this.evenodd = !!opts.evenodd; }
    worldPts() { return this.subs.flat(); }
    draw() {
      const el = this.el, [t0, t1] = this.partial, full = t0 <= 0 && t1 >= 1;
      let d = '';
      const f = (v) => (Math.round(v * 100) / 100).toString();
      for (const s of this.subs) {
        let sp = (this.closedSubs ? [...s, s[0]] : s).map((p) => this.toScreen(p));
        if (sp.length < 2) continue;
        if (!full) { const L = G.pathLength(sp); sp = t1 <= t0 ? [] : G.slicePath(sp, t0 * L, t1 * L); }
        sp.forEach((p, i) => { d += (i ? 'L' : 'M') + f(p[0]) + ' ' + f(p[1]); });
        if (this.closedSubs && full && sp.length) d += 'Z';
      }
      el.setAttribute('d', d || 'M0 0');
      this.applyStyle(el);
      if (this.evenodd) el.setAttribute('fill-rule', 'evenodd');
      if (!d) el.setAttribute('opacity', 0);
      if (this.style.fill && this.style.fill !== 'none' && !full) el.setAttribute('fill-opacity', this.style.fillOpacity * E.clamp01(2 * (t1 - t0) - 1));
    }
  });
  // the space's driver: keeps the world layer sorted by z (the solids' layers change as the view turns)
  let DriverCls = null;
  const Driver = () => DriverCls || (DriverCls = class extends E.Mob {
    constructor() { super({ z: -1e6 }); }
    createEl() { return E.svgEl('g', { 'data-ch15': 'driver' }); }
    draw(scene) {
      const W0 = scene.world, kids = W0.children, zs = [];
      let sorted = true;
      for (let i = 0; i < kids.length; i++) { zs.push(kids[i].__mob ? kids[i].__mob.z || 0 : 0); if (i && zs[i] < zs[i - 1]) sorted = false; }
      if (sorted) return;
      const order = [...kids].map((k, i) => [k, zs[i], i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map((x) => x[0]);
      for (let i = 0; i < order.length; i++) if (W0.children[i] !== order[i]) W0.insertBefore(order[i], W0.children[i]);
    }
  });

  // ------------------------------------------------------------ CH15.space
  function space(scene, opts = {}) {
    const sp = { scene };
    const VS = { yaw: opts.yaw ?? -30, pitch: opts.pitch ?? 20, scale: opts.scale ?? 1, at: (opts.at || [0, 0]).slice() };
    let cur = view(VS);
    const objs = [];     // every live object
    const solids = [];   // objects sorted by depth
    const spotMobs = new Map();
    const driver = new (Driver())();
    const ensure = () => { if (!driver.scene) scene.add(driver); };
    ensure();

    // ---- view
    sp.view = () => cur;
    const apply = () => { cur = view(VS); scene.requestRender(); };
    sp.setView = (o = {}) => {
      for (const k of ['yaw', 'pitch', 'scale']) if (o[k] != null) VS[k] = o[k];
      if (o.at) VS.at = o.at.slice();
      apply();
      return sp;
    };
    sp.turnTo = (o = {}, ao = {}) => {
      let from = null;
      const to = () => ({ yaw: o.yaw ?? from.yaw, pitch: o.pitch ?? from.pitch, scale: o.scale ?? from.scale, at: (o.at || from.at).slice() });
      return own(scene, new E.Anim({ runTime: ao.runTime ?? 1.2, rateFunc: ao.rateFunc }, {
        begin: () => { from = { yaw: VS.yaw, pitch: VS.pitch, scale: VS.scale, at: VS.at.slice() }; },
        update: (a) => {
          const T = to();
          VS.yaw = lerp(from.yaw, T.yaw, a); VS.pitch = lerp(from.pitch, T.pitch, a);
          VS.scale = Math.exp(lerp(Math.log(from.scale), Math.log(T.scale), a));
          VS.at = [lerp(from.at[0], T.at[0], a), lerp(from.at[1], T.at[1], a)];
          apply();
        },
        finish: () => { const T = to(); Object.assign(VS, T); apply(); },
      }));
    };
    sp.at = (p) => () => cur.project(P3(p));
    sp.depth = (p) => cur.depth(P3(p));
    const proj = (p) => cur.project(P3(p));
    sp.region = (pad = 0.5, o = {}) => {
      const live = objs.filter((x) => !x.dead);
      if (o.anyView) {
        let R = 0;
        for (const x of live) for (const p of x.pts3()) R = Math.max(R, len(p));
        const k = VS.scale * R + pad;
        return [VS.at[0] - k, VS.at[1] - k, VS.at[0] + k, VS.at[1] + k];
      }
      const pts = [];
      for (const x of live) for (const p of x.pts3()) pts.push(cur.project(p));
      return boxOf(pts, pad);
    };
    // centroid (world, projected now) of the solids drawn, else of every object
    const centroid2 = (only) => {
      const live = objs.filter((x) => !x.dead), sol = live.filter((x) => x.isSolid);
      const use = only ? only.filter((x) => !x.dead) : sol.length ? sol : live;
      const pts = [];
      for (const x of use) for (const p of x.pts3()) pts.push(cur.project(p));
      return mean2(pts);
    };
    const allPointsCentroid = () => {
      const pts = [];
      for (const x of objs) if (!x.dead) for (const p of x.pts3()) pts.push(cur.project(p));
      return mean2(pts);
    };
    // rank offset of a solid: nearer solids draw later
    const rankOff = (o) => {
      if (!o || !o.isSolid || o.parent) return o && o.parent ? rankOff(o.parent) : 0;
      const live = solids.filter((x) => !x.dead);
      const d = (x) => cur.depth(x.center3());
      const sorted = live.slice().sort((a, b) => d(a) - d(b));
      return sorted.indexOf(o) * 0.001;
    };

    // ---- objects
    // label placement: an E.Label at a world point, pushed `gap` px (x uiScale) toward heading dir() (degrees)
    const offsetLabel = (lab, dirFn, gap) => {
      lab.addUpdater(() => {
        const d = dirFn();
        if (d == null) { lab.dx = 0; lab.dy = 0; return; }
        const h = d * RAD, ux = Math.cos(h), uy = Math.sin(h);
        const m = measureTex(lab.content, lab.size * ui(scene)), off = gap * ui(scene) + half(m, ux, uy);
        lab.dx = ux * off; lab.dy = -uy * off;
      });
      return lab;
    };
    const mkLabel = (content, at, o = {}) => new E.Label(tintTex(content), { at, size: o.size ?? 20, color: o.color ?? WHITE, z: Z.label });
    const heading = (from, to) => { const dx = to[0] - from[0], dy = to[1] - from[1]; return Math.hypot(dx, dy) < 1e-9 ? null : Math.atan2(dy, dx) / RAD; };

    function obj(kind, o = {}) {
      const ob = { kind, isSolid: !!o.solid, parent: o.parent || null, strokes: [], fills: [], dots: [], labels: [], extra: [], dead: false };
      ob.pts3 = () => [];
      ob.center3 = () => mean3(ob.pts3());
      ob.center2 = () => mean2(ob.pts3().map((p) => cur.project(p)));
      Object.defineProperty(ob, 'mobs', { get: () => [...ob.fills, ...ob.strokes, ...ob.dots, ...ob.labels, ...ob.extra, ...(ob.more ? ob.more() : [])], configurable: true });
      ob.zOff = () => rankOff(ob.isSolid ? ob : ob.parent);
      // a world PathMob whose points and z are re-read every frame
      ob.path = (ptsFn, style, layer, list = 'strokes', Cls = null) => {
        const m = Cls ? new Cls(style) : new E.PathMob([], style);
        // E.PathMob.draw cannot slice an empty path while it is drawn on (Create): a path with nothing to show draws nothing
        if (!Cls) m.draw = function (sc) { if (this.pts.length < 2) { this.el.setAttribute('d', 'M0 0'); this.el.setAttribute('opacity', 0); return; } E.PathMob.prototype.draw.call(this, sc); };
        m.addUpdater(() => {
          if (Cls) m.subs = ptsFn(); else m.pts = ptsFn();
          m.z = (typeof layer === 'function' ? layer() : layer) + ob.zOff();
        });
        m.center = () => scene.cam.toScreen(ob.center2());
        if (list) ob[list].push(m);
        return m;
      };
      ob.show = (so = {}) => {
        ensure();
        const rt = so.runTime ?? 1, lag = so.lag ?? 0.08;
        const strokes = [...ob.strokes, ...(ob.moreStrokes ? ob.moreStrokes() : [])];
        const fills = [...ob.fills, ...(ob.moreFills ? ob.moreFills() : [])];
        const first = [...strokes.map((m) => E.Create(m, { runTime: rt })), ...ob.dots.map((m) => E.Create(m, { runTime: Math.min(rt, 0.5) })), ...ob.labels.map((m) => E.Write(m, { runTime: Math.min(rt, 0.8) }))];
        const seq = [E.LaggedStart(first, { lagRatio: lag })];
        if (fills.length) seq.push(E.AnimGroup(fills.map((m) => E.FadeIn(m, { runTime: Math.max(0.3, rt * 0.6) }))));
        return own(scene, E.Succession(seq));
      };
      ob.place = () => {
        ensure();
        for (const m of ob.mobs) { m.partial = [0, 1]; if (m.reveal !== undefined) m.reveal = 1; m.offset = [0, 0]; if (!m.scene) scene.add(m); }
        scene.requestRender();
        return ob;
      };
      ob.hide = (ho = {}) => {
        const rt = ho.runTime ?? 0.5;
        let inner = null;
        return own(scene, new E.Anim({ runTime: rt, rateFunc: E.rate.linear }, {
          begin: (sc) => { const on = [...new Set(ob.mobs.filter((m) => m.scene))]; inner = on.length ? E.FadeOut(on, { runTime: rt }) : null; if (inner) { inner.scene = sc || scene; inner.begin(sc || scene); } },
          update: (t) => { if (inner) inner.update(t); },
          finish: () => { if (inner) inner.finish(); },
        }));
      };
      ob.flash = () => {
        const on = ob.mobs.filter((m) => m.scene && m.el);
        return own(scene, on.length ? E.Indicate(on, { scale: 1.12, runTime: 0.8 }) : E.Wait(0.01));
      };
      ob.region = (pad = 0.5) => boxOf(ob.pts3().map((p) => cur.project(p)), pad);
      ob.destroy = () => { ob.dead = true; scene.remove(...ob.mobs.filter((m) => m.scene)); const i = solids.indexOf(ob); if (i >= 0) solids.splice(i, 1); };
      ob.set = () => ob;
      if (!o.internal) objs.push(ob);
      if (ob.isSolid && !ob.parent) solids.push(ob);
      return ob;
    }
    sp.objects = () => objs.filter((x) => !x.dead);

    // ---------------------------------------------------------------- primitives
    sp.point = (p, o = {}) => {
      const st = Object.assign({ name: null, color: WHITE, dir: 'auto', size: 5 }, o);
      const ob = obj('point');
      ob.p = () => proj(p);
      ob.pts3 = () => [P3(p)];
      ob.dot = new E.Dot([0, 0], { r: st.size, style: { fill: st.color, stroke: 'none', width: 0 }, z: Z.point });
      ob.dot.addUpdater(() => { ob.dot.p = ob.p(); });
      ob.dot.center = () => scene.cam.toScreen(ob.p());
      ob.dots.push(ob.dot);
      ob.label = null;
      if (st.name) {
        ob.label = offsetLabel(mkLabel(tex(String(st.name)), ob.p, { color: WHITE }), () => {
          if (st.dir !== 'auto') return num(st.dir);
          const h = heading(allPointsCentroid(), ob.p());
          return h == null ? 45 : h;
        }, 10);
        ob.labels.push(ob.label);
      }
      ob.set = (s = {}) => { if (s.color) { st.color = s.color; ob.dot.set({ fill: s.color }); } return ob; };
      return ob;
    };

    function segLike(kind, A, B, o) {
      const st = Object.assign({ color: WHITE, width: 2, dash: null, behind: false, label: null, labelSide: 'auto' }, o);
      const ob = obj(kind);
      let a = A, b = B;
      const ends3 = () => {
        const p = P3(a), q = P3(b);
        if (kind !== 'line') return [p, q];
        const d = sub(q, p);
        return [add(p, mul(d, st.from ?? -10)), add(p, mul(d, st.to ?? 10))];
      };
      ob.pts3 = () => (kind === 'line' ? [P3(a), P3(b)] : ends3());
      ob.ends3 = ends3;
      const style = () => ({ stroke: st.color, width: st.width, dash: st.behind ? DASH : st.dash });
      ob.mob = ob.path(() => ends3().map((p) => cur.project(p)), style(), () => (st.behind ? Z.behind : Z.seg));
      ob.label = null;
      if (st.label) {
        const mid = () => { const [p, q] = ends3(); return cur.project(v3.mid(p, q)); };
        ob.label = offsetLabel(mkLabel(st.label, mid, { color: st.color }), () => {
          if (st.labelSide !== 'auto') return num(st.labelSide);
          const [p, q] = ends3().map((x) => cur.project(x)), d = [q[0] - p[0], q[1] - p[1]];
          let nn = [-d[1], d[0]];
          const m = mid(), c = centroid2(), away = [m[0] - c[0], m[1] - c[1]];
          if (Math.hypot(away[0], away[1]) < 1e-9) { if (nn[1] < 0) nn = [-nn[0], -nn[1]]; }
          else if (nn[0] * away[0] + nn[1] * away[1] < 0) nn = [-nn[0], -nn[1]];
          return Math.hypot(nn[0], nn[1]) < 1e-12 ? 90 : Math.atan2(nn[1], nn[0]) / RAD;
        }, 8);
        ob.labels.push(ob.label);
      }
      ob.setEnds = (p, q) => { a = p; b = q; scene.requestRender(); return ob; };
      ob.set = (s = {}) => { Object.assign(st, s); ob.mob.set(style()); if (s.color && ob.label) ob.label.color = s.color; return ob; };
      return ob;
    }
    sp.seg = (a, b, o = {}) => segLike('seg', a, b, o);
    sp.line = (a, b, o = {}) => segLike('line', a, b, o);

    sp.plane = (pl, o = {}) => {
      const st = Object.assign({ name: null, fill: GRAY, fillOpacity: 0.1, stroke: GRAY, width: 1 }, o);
      const ob = obj('plane');
      const P = { a: pl.a.slice(), b: pl.b.slice() };
      const at3 = (s, t) => add(P3(pl.origin), add(mul(P3(pl.u), s), mul(P3(pl.v), t)));
      ob.corners3 = () => [at3(P.a[0], P.b[0]), at3(P.a[1], P.b[0]), at3(P.a[1], P.b[1]), at3(P.a[0], P.b[1])];
      ob.pts3 = ob.corners3;
      ob.mob = ob.path(() => ob.corners3().map((p) => cur.project(p)), { closed: true, stroke: st.stroke, width: st.width, fill: st.fill, fillOpacity: st.fillOpacity, join: 'miter' }, Z.plane);
      ob.mob.closed = true;
      if (st.name) {
        const lab = mkLabel(tex(String(st.name)), () => cur.project(at3(lerp(P.a[0], P.a[1], 0.1), lerp(P.b[0], P.b[1], 0.12))), { size: 18 });
        const mk = lab.createEl;
        lab.createEl = function () { const el = mk.call(this); el.style.border = `1px solid ${GRAY}`; el.style.padding = '1px 5px'; return el; };
        ob.labels.push(lab);
      }
      ob.setPatch = (q = {}) => { if (q.a) P.a = q.a.slice(); if (q.b) P.b = q.b.slice(); scene.requestRender(); return ob; };
      ob.toPatch = (q = {}, ao = {}) => {
        let from = null;
        const T = () => ({ a: (q.a || from.a).slice(), b: (q.b || from.b).slice() });
        return own(scene, new E.Anim({ runTime: ao.runTime ?? 0.8 }, {
          begin: () => { from = { a: P.a.slice(), b: P.b.slice() }; },
          update: (t) => { const to = T(); P.a = [lerp(from.a[0], to.a[0], t), lerp(from.a[1], to.a[1], t)]; P.b = [lerp(from.b[0], to.b[0], t), lerp(from.b[1], to.b[1], t)]; scene.requestRender(); },
          finish: () => { const to = T(); P.a = to.a; P.b = to.b; scene.requestRender(); },
        }));
      };
      ob.set = (s = {}) => { Object.assign(st, s); ob.mob.set({ stroke: st.stroke, width: st.width, fill: st.fill, fillOpacity: st.fillOpacity }); return ob; };
      return ob;
    };

    sp.poly = (pts, o = {}) => {
      const st = Object.assign({ color: WHITE, width: 2, fill: null, fillOpacity: 0.2, dash: null }, o);
      const ob = obj('poly');
      let P = pts;
      ob.pts3 = () => P.map(P3);
      ob.mob = ob.path(() => ob.pts3().map((p) => cur.project(p)), { stroke: st.color, width: st.width, fill: st.fill || 'none', fillOpacity: st.fillOpacity, dash: st.dash }, Z.poly);
      ob.mob.closed = true;
      ob.setPts = (q) => { P = q; scene.requestRender(); return ob; };
      ob.set = (s = {}) => { Object.assign(st, s); ob.mob.set({ stroke: st.color, width: st.width, fill: st.fill || 'none', fillOpacity: st.fillOpacity, dash: st.dash }); return ob; };
      return ob;
    };

    sp.right = (vx, d1, d2, o = {}) => {
      const st = Object.assign({ size: 0.3, color: WHITE }, o);
      const ob = obj('right');
      const pts3 = () => {
        const v = P3(vx), a = mul(norm(P3(d1)), st.size), b = mul(norm(P3(d2)), st.size);
        return [add(v, a), add(add(v, a), b), add(v, b)];
      };
      ob.pts3 = () => [P3(vx), ...pts3()];
      ob.mob = ob.path(() => pts3().map((p) => cur.project(p)), { stroke: st.color, width: 1.5, join: 'miter' }, Z.seg);
      ob.set = (s = {}) => { Object.assign(st, s); ob.mob.set({ stroke: st.color }); return ob; };
      return ob;
    };

    sp.arc = (vx, d1, d2, o = {}) => {
      const st = Object.assign({ r: 0.5, color: WHITE, label: null }, o);
      const ob = obj('arc');
      let D1 = d1, D2 = d2;
      const frame = () => {
        const e1 = norm(P3(D1)), w = P3(D2), e2 = norm(sub(w, mul(e1, dot(w, e1))));
        const ang = Math.acos(clamp(dot(e1, norm(w)), -1, 1));
        return { e1, e2, ang };
      };
      const pts3 = () => { const { e1, e2, ang } = frame(); return arcPts(P3(vx), e1, e2, st.r, 0, ang, 64); };
      ob.pts3 = pts3;
      ob.mob = ob.path(() => pts3().map((p) => cur.project(p)), { stroke: st.color, width: 2 }, Z.seg);
      ob.deg = () => frame().ang / RAD;
      if (st.label) {
        const at = () => { const { e1, e2, ang } = frame(); return cur.project(onCircle(P3(vx), e1, e2, st.r, ang / 2)); };
        ob.labels.push(offsetLabel(mkLabel(st.label, at, { color: st.color, size: 18 }), () => heading(cur.project(P3(vx)), at()), 6));
      }
      ob.setDirs = (a, b) => { D1 = a; D2 = b; scene.requestRender(); return ob; };
      ob.set = (s = {}) => { Object.assign(st, s); ob.mob.set({ stroke: st.color }); return ob; };
      return ob;
    };

    sp.label = (p, t, o = {}) => {
      const st = Object.assign({ color: WHITE, size: 20, dir: 0, gap: 10 }, o);
      const ob = obj('label');
      ob.pts3 = () => [P3(p)];
      ob.label = offsetLabel(mkLabel(t, () => proj(p), st), () => num(st.dir), st.gap);
      ob.labels.push(ob.label);
      ob.setTex = (x) => { ob.label.setContent(tintTex(x)); return ob; };
      ob.set = (s = {}) => { Object.assign(st, s); ob.label.color = st.color; return ob; };
      return ob;
    };

    sp.dim = (a, b, t, o = {}) => {
      const st = Object.assign({ color: WHITE, side: 'auto', gap: 12 }, o);
      const ob = obj('dim');
      ob.pts3 = () => [P3(a), P3(b)];
      const mid = () => cur.project(v3.mid(P3(a), P3(b)));
      ob.label = offsetLabel(mkLabel(t, mid, st), () => {
        const p = proj(a), q = proj(b), d = [q[0] - p[0], q[1] - p[1]];
        let nn = [-d[1], d[0]];
        if (st.side === 1 || st.side === -1) nn = [nn[0] * st.side, nn[1] * st.side];
        else {
          const m = mid(), c = centroid2(), aw = [m[0] - c[0], m[1] - c[1]];
          if (nn[0] * aw[0] + nn[1] * aw[1] < 0) nn = [-nn[0], -nn[1]];
        }
        return Math.hypot(nn[0], nn[1]) < 1e-12 ? 90 : Math.atan2(nn[1], nn[0]) / RAD;
      }, st.gap);
      ob.labels.push(ob.label);
      ob.setTex = (x) => { ob.label.setContent(tintTex(x)); return ob; };
      ob.set = (s = {}) => { Object.assign(st, s); ob.label.color = st.color; return ob; };
      return ob;
    };

    // a circle as front (solid) and back (dashed gray or hidden) arcs plus a fill; split(c, e1, e2, r) -> splitArc result
    function circleParts(ob, getC, getE, getR, st, split) {
      const N = st.segments || 96;
      const parts = () => {
        const c = P3(getC()), [e1, e2] = getE(), r = num(getR());
        const s = split ? split(c, e1, e2, r) : { all: 'front' };
        if (s.all === 'front') return { front: arcPts(c, e1, e2, r, 0, TAU, N), back: [] };
        if (s.all === 'back') return { front: [], back: arcPts(c, e1, e2, r, 0, TAU, N) };
        return { front: arcPts(c, e1, e2, r, s.a, s.b, N), back: arcPts(c, e1, e2, r, s.b, s.a + TAU, N) };
      };
      const fillM = ob.path(() => { const c = P3(getC()), [e1, e2] = getE(), r = num(getR()); return arcPts(c, e1, e2, r, 0, TAU, N).map((p) => cur.project(p)); },
        { stroke: 'none', width: 0, fill: st.fill || 'none', fillOpacity: st.fillOpacity ?? 0.2 }, st.fillLayer || Z.frontFill, 'fills');
      fillM.closed = true;
      const front = ob.path(() => parts().front.map((p) => cur.project(p)), { stroke: st.color, width: st.width ?? 2 }, st.frontLayer || Z.front);
      const back = ob.path(() => parts().back.map((p) => cur.project(p)), { stroke: GRAY, width: 1.5, dash: DASH, strokeOpacity: st.back === 'hide' ? 0 : 1 }, Z.hidden);
      return { front, back, fill: fillM };
    }

    sp.circle3 = (c, n, r, o = {}) => {
      const st = Object.assign({ color: WHITE, width: 2, fill: null, fillOpacity: 0.2, back: 'dash', sphere: null, segments: 96 }, o);
      const ob = obj('circle3');
      const S = { c, n, r };
      const E2 = () => basis(P3(S.n));
      ob.pts3 = () => { const [e1, e2] = E2(); return arcPts(P3(S.c), e1, e2, num(S.r), 0, TAU, 24); };
      ob.center3 = () => P3(S.c);
      const split = st.sphere ? (c0, e1, e2, rr) => {
        const w = cur.toViewer(), sc = P3(st.sphere.c);
        return splitArc(rr * dot(e1, w), rr * dot(e2, w), -dot(sub(c0, sc), w));
      } : null;
      const P = circleParts(ob, () => S.c, E2, () => S.r, Object.assign({}, st, { frontLayer: Z.seg }), split);
      ob.front = P.front; ob.back = P.back; ob.fillMob = P.fill;
      ob.set = (s = {}) => {
        if (s.c) S.c = s.c; if (s.r != null) S.r = s.r; if (s.normal) S.n = s.normal;
        if (s.color) { st.color = s.color; P.front.set({ stroke: s.color }); }
        if (s.fill !== undefined || s.fillOpacity != null) { if (s.fill !== undefined) st.fill = s.fill; if (s.fillOpacity != null) st.fillOpacity = s.fillOpacity; P.fill.set({ fill: st.fill || 'none', fillOpacity: st.fillOpacity }); }
        scene.requestRender();
        return ob;
      };
      return ob;
    };

    // ---------------------------------------------------------------- polyhedra
    sp.polyhedron = (o = {}) => polyhedron(o, {});
    function polyhedron(o, x) {
      const st = Object.assign({ names: null, nameDir: {}, faceNames: null, color: WHITE, width: 2, fill: null, fillOpacity: 0.2, faceFill: {}, hidden: 'dash' }, o);
      const ob = obj(x.kind || 'polyhedron', { solid: true, parent: x.parent, internal: x.internal });
      let Vsrc = o.V.slice(), off = [0, 0, 0];
      const F = o.F.map((f) => f.slice());
      const names = st.names === true ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.slice(0, Vsrc.length).split('') : (st.names || null);
      const faceNames = st.faceNames || null;
      const edges = edgesOf(F);
      const edgeFaces = edges.map(([i, j]) => F.map((f, k) => k).filter((k) => { const f = F[k]; for (let m = 0; m < f.length; m++) { const a = f[m], b = f[(m + 1) % f.length]; if ((a === i && b === j) || (a === j && b === i)) return true; } return false; }));
      ob.F = F; ob.edges = edges; ob.names = names; ob.faceNames = faceNames;
      ob.V3 = () => Vsrc.map((p) => add(P3(p), off));
      ob.pts3 = ob.V3;
      ob.visible = x.visible || (() => true);
      const vIdx = (i) => {
        if (typeof i === 'number') { if (i < 0 || i >= Vsrc.length) throw new Error(`CH15.polyhedron: no vertex ${i}`); return i; }
        const k = names ? names.indexOf(i) : -1;
        if (k < 0) throw new Error(`CH15.polyhedron: no vertex "${i}"`);
        return k;
      };
      const fIdx = (k) => {
        if (typeof k === 'number') { if (k < 0 || k >= F.length) throw new Error(`CH15.polyhedron: no face ${k}`); return k; }
        const i = faceNames ? faceNames.indexOf(k) : -1;
        if (i < 0) throw new Error(`CH15.polyhedron: no face "${k}"`);
        return i;
      };
      ob.vIdx = vIdx; ob.fIdx = fIdx;
      const facings = () => { const V = ob.V3(), w = cur.toViewer(); return F.map((f) => dot(faceNormal(f.map((i) => V[i])), w) > 1e-9); };
      ob.facings = facings;
      const isHidden = (e) => { if (st.hidden === 'show') return false; const fc = facings(); return edgeFaces[e].every((k) => !fc[k]); };
      const vHidden = (i) => { const fc = facings(); return F.every((f, k) => !f.includes(i) || !fc[k]); };
      // faces
      const faceSt = F.map((f, k) => {
        const ff = st.faceFill[k] || (faceNames && st.faceFill[faceNames[k]]) || null;
        return { color: ff ? ff.color : st.fill, opacity: ff ? (ff.opacity ?? st.fillOpacity) : st.fillOpacity, a: 1 };
      });
      const faceMobs = F.map((f, k) => {
        const m = ob.path(() => { const V = ob.V3(); return f.map((i) => cur.project(V[i])); }, { stroke: 'none', width: 0, fill: 'none', fillOpacity: 0 }, () => (facings()[k] ? Z.frontFill : Z.backFill), 'fills');
        m.closed = true;
        m.addUpdater(() => {
          const s = faceSt[k], fc = facings()[k];
          m.style.fill = s.color || 'none';
          m.style.fillOpacity = ob.visible() ? s.opacity * s.a * (fc ? 1 : 0.5) : 0;
        });
        return m;
      });
      // edges
      const edgeMobs = edges.map(([i, j], e) => {
        let last = null;
        const m = ob.path(() => { const V = ob.V3(); return [cur.project(V[i]), cur.project(V[j])]; }, { stroke: st.color, width: st.width }, () => (isHidden(e) ? Z.hidden : Z.front));
        m.restyle = () => { last = null; };
        m.addUpdater(() => {
          const h = isHidden(e), key = h + '|' + st.color + '|' + st.width + '|' + st.hidden;
          if (key !== last) {
            last = key;
            if (h) m.set({ stroke: GRAY, width: 1.5, dash: DASH }); else m.set({ stroke: st.color, width: st.width, dash: null });
          }
          m.style.strokeOpacity = ob.visible() && !(h && st.hidden === 'hide') ? 1 : 0;
        });
        return m;
      });
      // vertex dots and names
      const dotMobs = Vsrc.map((_, i) => {
        let last = null;
        const d = new E.Dot([0, 0], { r: 4, style: { fill: st.color, stroke: 'none', width: 0 }, z: Z.point });
        d.addUpdater(() => {
          d.p = cur.project(ob.V3()[i]);
          const h = vHidden(i) && st.hidden !== 'show', key = h + '|' + st.color;
          if (key !== last) { last = key; d.set({ fill: h ? GRAY : st.color }); }
        });
        d.center = () => scene.cam.toScreen(ob.center2());
        return d;
      });
      if (names) {
        names.forEach((nm, i) => {
          if (!nm) return;
          ob.dots.push(dotMobs[i]);
          const lab = offsetLabel(mkLabel(tex(String(nm)), () => cur.project(ob.V3()[i])), () => (st.nameDir[nm] != null ? num(st.nameDir[nm]) : heading(ob.center2(), cur.project(ob.V3()[i])) ?? 45), 10);
          ob.labels.push(lab);
        });
      }
      ob.vertex = (i) => { const k = vIdx(i); return () => cur.project(ob.V3()[k]); };
      ob.vertex3 = (i) => ob.V3()[vIdx(i)];
      ob.dot = (i) => dotMobs[vIdx(i)];
      const eIdx = (i, j) => {
        if (typeof i === 'string' && j === undefined) {
          if (!names) throw new Error(`CH15.polyhedron: edge "${i}" needs vertex names`);
          const ids = [...i];
          let a = -1, b = -1;
          for (let s = 1; s < ids.length && a < 0; s++) { const p = names.indexOf(ids.slice(0, s).join('')), q = names.indexOf(ids.slice(s).join('')); if (p >= 0 && q >= 0) { a = p; b = q; } }
          if (a < 0) throw new Error(`CH15.polyhedron: no edge "${i}"`);
          i = a; j = b;
        } else { i = vIdx(i); j = vIdx(j); }
        const e = edges.findIndex(([p, q]) => (p === i && q === j) || (p === j && q === i));
        if (e < 0) throw new Error(`CH15.polyhedron: no edge ${i}-${j}`);
        return e;
      };
      ob.edge = (i, j) => edgeMobs[eIdx(i, j)];
      ob.face = (k) => faceMobs[fIdx(k)];
      ob.edgeId = (e) => (names ? names[edges[e][0]] + names[edges[e][1]] : edges[e].join('-'));
      ob.isHiddenEdge = (i, j) => isHidden(eIdx(i, j));
      ob.cut = (z) => cutZ(ob.V3(), edges, z);
      ob.setV = (V) => { Vsrc = V.slice(); scene.requestRender(); return ob; };
      ob.placeBy = (v) => { off = add(off, P3(v)); scene.requestRender(); return ob; };
      ob.moveBy = (v, ao = {}) => {
        let from = null, to = null;
        return own(scene, new E.Anim({ runTime: ao.runTime ?? 0.8 }, {
          begin: () => { from = off.slice(); to = add(off, P3(v)); },
          update: (t) => { off = v3.lerp(from, to, t); scene.requestRender(); },
          finish: () => { off = to.slice(); scene.requestRender(); },
        }));
      };
      ob.fillFace = (k, color, fo = {}) => {
        const i = fIdx(k), s = faceSt[i], rt = fo.runTime ?? 0.6;
        let a0 = 1;
        return own(scene, new E.Anim({ runTime: rt }, {
          begin: (sc) => {
            if (color) { a0 = s.color ? s.a : 0; s.color = color; s.opacity = fo.opacity ?? 0.25; if (!faceMobs[i].scene) (sc || scene).add(faceMobs[i]); faceMobs[i].style.opacity = 1; }
            else a0 = s.a;
          },
          update: (t) => { s.a = color ? lerp(a0, 1, t) : lerp(a0, 0, t); scene.requestRender(); },
          finish: () => { if (color) s.a = 1; else { s.a = 1; s.color = null; } scene.requestRender(); },
        }));
      };
      const pulse = (ptsFn, closed, width) => {
        let m = null;
        return own(scene, new E.Anim({ runTime: 0.9, rateFunc: E.rate.thereAndBack }, {
          begin: (sc) => {
            m = new E.PathMob(ptsFn(), { stroke: WHITE, width, closed, strokeOpacity: 0, z: Z.seg + 0.5 });
            m.addUpdater(() => { m.pts = ptsFn(); });
            (sc || scene).add(m);
          },
          update: (a) => { if (m) m.style.strokeOpacity = a; },
          finish: () => { if (m && m.scene) m.scene.remove(m); },
        }));
      };
      ob.flashFace = (k) => { const f = F[fIdx(k)]; return pulse(() => { const V = ob.V3(); return f.map((i) => cur.project(V[i])); }, true, 4); };
      ob.flashEdge = (i, j) => { const [a, b] = edges[eIdx(i, j)]; return pulse(() => { const V = ob.V3(); return [cur.project(V[a]), cur.project(V[b])]; }, false, 5); };
      let counted = [];
      ob.countEdges = (order, co = {}) => {
        const list = (order || edges.map((_, e) => e)).map((x) => (typeof x === 'number' ? x : Array.isArray(x) ? eIdx(x[0], x[1]) : eIdx(x)));
        const rt = co.runTime ?? 2, each = rt / Math.max(1, list.length);
        const anims = list.map((e, n) => {
          const [a, b] = edges[e];
          const seg = () => { const V = ob.V3(); return [cur.project(V[a]), cur.project(V[b])]; };
          const lit = new E.PathMob(seg(), { stroke: WHITE, width: 3.5, z: Z.seg });
          lit.addUpdater(() => { lit.pts = seg(); lit.z = Z.seg + ob.zOff(); });
          const mid = () => { const [p, q] = seg(); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
          const lab = offsetLabel(mkLabel(String(n + 1), mid, { color: GRAY, size: 14 }), () => heading(ob.center2(), mid()) ?? 90, 6);
          counted.push(lit, lab);
          ob.extra.push(lit, lab);
          return E.AnimGroup([E.Create(lit, { runTime: each }), E.FadeIn(lab, { runTime: each })]);
        });
        return own(scene, E.Succession(anims));
      };
      ob.uncount = (uo = {}) => {
        const gone = counted;
        counted = [];
        ob.extra = ob.extra.filter((m) => !gone.includes(m));
        const on = gone.filter((m) => m.scene);
        return own(scene, on.length ? E.FadeOut(on, { runTime: uo.runTime ?? 0.5 }) : E.Wait(0.01));
      };
      ob.items = (io = {}) => {
        const out = [];
        for (const v of io.vertices || []) {
          const i = vIdx(v), d = dotMobs[i], id = names ? names[i] : String(i);
          const hit = new E.Dot([0, 0], { r: 22, style: { fill: BLACK, fillOpacity: 0, stroke: 'none' }, z: Z.point + 0.5 });
          hit.addUpdater(() => { hit.p = cur.project(ob.V3()[i]); });
          ob.extra.push(hit);
          out.push({
            id, mob: d, hit, label: `point ${id}`,
            copy: (color) => { const c = new E.Dot([0, 0], { r: 11, style: { fill: 'none', stroke: color, width: 2.5 }, z: Z.point + 0.6 }); c.addUpdater(() => { c.p = cur.project(ob.V3()[i]); }); ob.extra.push(c); return c; },
            markAt: () => { const p = cur.project(ob.V3()[i]), c = ob.center2(), h = heading(c, p) ?? 45, k = 34 / scene.cam.s * ui(scene); return [p[0] + k * Math.cos(h * RAD), p[1] + k * Math.sin(h * RAD)]; },
          });
        }
        for (const ed of io.edges || []) {
          const e = Array.isArray(ed) ? eIdx(ed[0], ed[1]) : eIdx(ed), [a, b] = edges[e];
          const seg = () => { const V = ob.V3(); return [cur.project(V[a]), cur.project(V[b])]; };
          const hit = new E.PathMob(seg(), { stroke: BLACK, strokeOpacity: 0, width: 18 * ui(scene), cap: 'butt', z: Z.seg + 0.5 });
          hit.addUpdater(() => { hit.pts = seg(); });
          ob.extra.push(hit);
          const id = typeof ed === 'string' ? ed : ob.edgeId(e);
          out.push({
            id, mob: edgeMobs[e], hit, hitMode: 'stroke', label: `edge ${id}`,
            copy: (color) => { const c = new E.PathMob(seg(), { stroke: color, width: 3.5, z: Z.seg + 0.6 }); c.addUpdater(() => { c.pts = seg(); }); ob.extra.push(c); return c; },
            markAt: () => {
              const [p, q] = seg(), m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], c = ob.center2(), h = heading(c, m) ?? 90, k = 30 / scene.cam.s * ui(scene);
              return [m[0] + k * Math.cos(h * RAD), m[1] + k * Math.sin(h * RAD)];
            },
          });
        }
        return out;
      };
      ob.set = (s = {}) => {
        for (const k of ['color', 'width', 'hidden']) if (s[k] !== undefined) st[k] = s[k];
        if (s.fill !== undefined || s.fillOpacity != null) {
          if (s.fill !== undefined) st.fill = s.fill;
          if (s.fillOpacity != null) st.fillOpacity = s.fillOpacity;
          faceSt.forEach((f) => { f.color = st.fill; f.opacity = st.fillOpacity; });
        }
        scene.requestRender();
        return ob;
      };
      ob.edgeMobs = edgeMobs; ob.faceMobs = faceMobs; ob.dotMobs = dotMobs; ob.faceSt = faceSt; ob.st = st;
      return ob;
    }

    // a rectangular solid: A (corner), B (+l x), C, D (+w y), E..H above; faces bottom, top, front, back, left, right
    sp.box = (corner, dims, o = {}) => {
      let D = dims.slice();
      const off = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
      const V = off.map((m) => () => { const c = P3(corner); return [c[0] + m[0] * D[0], c[1] + m[1] * D[1], c[2] + m[2] * D[2]]; });
      const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]];
      const ob = polyhedron(Object.assign({}, o, { V, F, names: o.names === true ? 'ABCDEFGH'.split('') : o.names || null, faceNames: ['bottom', 'top', 'front', 'back', 'left', 'right'] }), { kind: 'box' });
      ob.dims = () => D.slice();
      ob.setDims = (d) => { D = d.slice(); scene.requestRender(); return ob; };
      ob.toDims = (d, ao = {}) => {
        let from = null;
        return own(scene, new E.Anim({ runTime: ao.runTime ?? 0.8 }, {
          begin: () => { from = D.slice(); },
          update: (t) => { D = [0, 1, 2].map((i) => lerp(from[i], d[i], t)); scene.requestRender(); },
          finish: () => { D = d.slice(); scene.requestRender(); },
        }));
      };
      return ob;
    };

    // a prism: base (counterclockwise seen from above), the top = base + k vec; faces base, top, lat0..
    function prismOf(base, vec, o, x = {}) {
      let B = base.slice(), vecN = vec, k = 1;
      const n = B.length;
      const V = [];
      for (let i = 0; i < n; i++) V.push(() => P3(B[i]));
      for (let i = 0; i < n; i++) V.push(() => add(P3(B[i]), mul(P3(vecN), k)));
      const up = dot(newell(B.map(P3)), P3(vecN)) > 0;
      const rev = (f) => (up ? f : f.slice().reverse());
      const F = [rev([...Array(n).keys()].reverse()), rev([...Array(n).keys()].map((i) => n + i))];
      for (let i = 0; i < n; i++) F.push(rev([i, (i + 1) % n, n + (i + 1) % n, n + i]));
      const ob = polyhedron(Object.assign({}, o, { V, F, faceNames: ['base', 'top', ...[...Array(n).keys()].map((i) => 'lat' + i)] }), Object.assign({ kind: 'prism' }, x));
      ob.vec = () => P3(vecN).slice();
      ob.setVec = (v) => { vecN = v; k = 1; scene.requestRender(); return ob; };
      ob.setBase = (b) => { B = b.slice(); scene.requestRender(); return ob; };
      ob.sweep = (so = {}) => own(scene, new E.Anim({ runTime: so.runTime ?? 1.4 }, {
        begin: () => { k = 0; ob.place(); },
        update: (t) => { k = t; scene.requestRender(); },
        finish: () => { k = 1; scene.requestRender(); },
      }));
      return ob;
    }
    sp.prism = (base, vec, o = {}) => prismOf(base, vec, o);

    function pyramidOf(base, apex, o, x = {}) {
      let B = base.slice(), A = apex;
      const n = B.length;
      const V = [];
      for (let i = 0; i < n; i++) V.push(() => P3(B[i]));
      V.push(() => P3(A));
      const bn = newell(B.map(P3)), up = dot(bn, sub(P3(A), B.map(P3)[0])) > 0;
      const F = [up ? [...Array(n).keys()].reverse() : [...Array(n).keys()]];
      for (let i = 0; i < n; i++) F.push(up ? [i, (i + 1) % n, n] : [(i + 1) % n, i, n]);
      const ob = polyhedron(Object.assign({}, o, { V, F, faceNames: ['base', ...[...Array(n).keys()].map((i) => 'lat' + i)] }), Object.assign({ kind: 'pyramid' }, x));
      ob.apex3 = () => P3(A).slice();
      ob.setApex = (p) => { A = p; scene.requestRender(); return ob; };
      ob.sweep = (so = {}) => sweepFromApex(ob, () => P3(A), () => B.map(P3), so, () => {
        const fill = ob.st.fill || ob.st.color;
        for (let i = 1; i <= n; i++) { ob.faceSt[i].color = fill; ob.faceSt[i].opacity = ob.st.fill ? ob.st.fillOpacity : 0.2; }
      }, [...Array(n).keys()].map((i) => ob.faceMobs[i + 1]));
      return ob;
    }
    sp.pyramid = (base, apex, o = {}) => pyramidOf(base, apex, o);

    // 24 segments from the apex to points spread over the base draw in, then the lateral fills fade in and the segments go
    function sweepFromApex(ob, apexFn, ringFn, so, setFills, fillMobs) {
      const rt = so.runTime ?? 1.4;
      const segs = [];
      const spread = () => {
        const R = ringFn(), c = mean3(R), out = [];
        const along = (P, cnt) => {
          const L = P.map((p, i) => v3.dist(p, P[(i + 1) % P.length])), tot = L.reduce((s, x) => s + x, 0);
          for (let k = 0; k < cnt; k++) {
            let s = tot * k / cnt, i = 0;
            while (s > L[i] && i < L.length - 1) { s -= L[i]; i++; }
            out.push(v3.lerp(P[i], P[(i + 1) % P.length], L[i] ? s / L[i] : 0));
          }
        };
        along(R, 12); along(R.map((p) => v3.lerp(c, p, 0.6)), 8); along(R.map((p) => v3.lerp(c, p, 0.25)), 4);
        return out;
      };
      for (let k = 0; k < 24; k++) {
        const m = new E.PathMob([[0, 0], [0, 0]], { stroke: ob.st.color || WHITE, width: 1, strokeOpacity: 0.6, z: Z.seg });
        m.addUpdater(() => { const P = spread()[k]; m.pts = [cur.project(apexFn()), cur.project(P)]; });
        segs.push(m);
      }
      const inner = E.Succession([
        new E.Anim({ runTime: 0.01 }, { begin: () => { ob.place(); for (const f of fillMobs) f.style.opacity = 0; } }),
        E.LaggedStart(segs.map((m) => E.Create(m, { runTime: rt * 0.5 })), { lagRatio: 0.05 }),
        new E.Anim({ runTime: 0.01 }, { begin: () => setFills() }),
        E.AnimGroup([...fillMobs.map((m) => E.Transform(m, { opacity: 1 }, { runTime: rt * 0.3 })), ...segs.map((m) => E.FadeOut(m, { runTime: rt * 0.3 }))]),
      ]);
      const wrap = new E.Anim({ runTime: inner.runTime, rateFunc: E.rate.linear }, {
        begin: (sc) => { inner.scene = sc || scene; inner.begin(sc || scene); },
        update: (t) => inner.update(t),
        finish: () => { inner.finish(); for (const f of fillMobs) f.style.opacity = 1; for (const m of segs) if (m.scene) m.scene.remove(m); scene.requestRender(); },
      });
      return own(scene, wrap);
    }

    // ---------------------------------------------------------------- round solids
    const Zup = [0, 0, 1];
    sp.cylinder = (o = {}) => cylinderOf(o, {});
    function cylinderOf(o, x) {
      const st = Object.assign({ c: [0, 0, 0], r: 1, h: 1, top: null, sides: 0, color: WHITE, width: 2, baseFill: null, lateralFill: null, fillOpacity: 0.2, drawBases: true }, o);
      const ob = obj('cylinder', { solid: true, parent: x.parent, internal: x.internal });
      const S = { c: st.c, r: st.r, h: st.h, top: st.top };
      let k = 1;
      const C0 = () => P3(S.c);
      const T = () => (S.top ? P3(S.top) : [0, 0, num(S.h)]);
      const C1 = () => add(C0(), mul(T(), k));
      const R = () => num(S.r);
      const [e1, e2] = basis(Zup);
      ob.pts3 = () => [...arcPts(C0(), e1, e2, R(), 0, TAU, 24), ...arcPts(C1(), e1, e2, R(), 0, TAU, 24)];
      ob.center3 = () => v3.mid(C0(), C1());
      // the lateral surface faces the viewer where alpha cos t + beta sin t >= 0
      const sgn = () => (T()[2] >= 0 ? 1 : -1);
      const lat = () => { const w = cur.toViewer(), t = T(), g = sgn(); return splitArc(g * dot(cross(e2, t), w), -g * dot(cross(e1, t), w), 0); };
      const baseSplit = (top) => () => {
        const w = cur.toViewer(), outward = mul(Zup, (top ? 1 : -1) * sgn());
        if (dot(outward, w) > 1e-9) return { all: 'front' };
        return lat();
      };
      const fillOf = (c) => c ? c : 'none';
      const bot = circleParts(ob, C0, () => [e1, e2], R, { color: st.color, width: st.width, fill: fillOf(st.baseFill), fillOpacity: st.fillOpacity, fillLayer: () => (dot(mul(Zup, -sgn()), cur.toViewer()) > 1e-9 ? Z.frontFill : Z.backFill) }, () => baseSplit(false)());
      const topP = circleParts(ob, C1, () => [e1, e2], R, { color: st.color, width: st.width, fill: fillOf(st.baseFill), fillOpacity: st.fillOpacity, fillLayer: () => (dot(mul(Zup, sgn()), cur.toViewer()) > 1e-9 ? Z.frontFill : Z.backFill) }, () => baseSplit(true)());
      if (!st.drawBases) for (const m of [bot.front, bot.back, topP.front, topP.back]) m.style.strokeOpacity = 0;
      // silhouettes: the generators where the lateral surface turns away
      const sil = (which) => () => {
        const s = lat();
        if (s.all) return [];
        const th = which ? s.a : s.b, p = onCircle(C0(), e1, e2, R(), th);
        return [cur.project(p), cur.project(add(p, mul(T(), k)))];
      };
      const s0 = ob.path(sil(0), { stroke: st.color, width: st.width }, Z.front), s1 = ob.path(sil(1), { stroke: st.color, width: st.width }, Z.front);
      const latFill = ob.path(() => hull([...arcPts(C0(), e1, e2, R(), 0, TAU, 72), ...arcPts(C1(), e1, e2, R(), 0, TAU, 72)].map((p) => cur.project(p))),
        { stroke: 'none', width: 0, fill: fillOf(st.lateralFill), fillOpacity: st.fillOpacity }, Z.backFill, 'fills');
      latFill.closed = true;
      ob.parts = { bot, top: topP, s0, s1, latFill };
      // the inscribed regular prism
      let inner = null;
      const makeInner = (n) => (n > 0 ? prismOf([...Array(n).keys()].map((i) => () => ngon(n, R(), 90, C0())[i]), () => mul(T(), k), { color: WHITE, width: 1.5 }, { parent: ob, internal: true }) : null);
      inner = makeInner(st.sides);
      ob.more = () => (inner ? inner.mobs : []);
      ob.moreStrokes = () => (inner ? inner.strokes : []);
      ob.inner = () => inner;
      ob.placeSides = (n) => { if (inner) { scene.remove(...inner.mobs.filter((m) => m.scene)); inner.dead = true; } inner = makeInner(n); if (inner && ob.strokes.some((m) => m.scene)) inner.place(); scene.requestRender(); return ob; };
      ob.setSides = (n, so = {}) => {
        const rt = so.runTime ?? 0.6;
        let old = null, nu = null, g = null, on = false;
        return own(scene, new E.Anim({ runTime: rt, rateFunc: E.rate.linear }, {
          begin: (sc) => {
            old = inner; nu = makeInner(n); inner = nu;
            const parts = [];
            if (old) { old.dead = true; const on = old.mobs.filter((m) => m.scene); if (on.length) parts.push(E.FadeOut(on, { runTime: rt })); }
            on = ob.strokes.some((m) => m.scene);
            if (nu && on) parts.push(...nu.strokes.map((m) => E.Create(m, { runTime: rt })));
            g = E.AnimGroup(parts); g.scene = sc || scene; g.begin(sc || scene);
          },
          update: (t) => g && g.update(t),
          finish: () => { if (g) g.finish(); if (nu && on) nu.place(); scene.requestRender(); },
        }));
      };
      ob.set = (s = {}) => {
        for (const kk of ['r', 'h', 'top', 'c']) if (s[kk] !== undefined) S[kk] = s[kk];
        if (s.color) { st.color = s.color; for (const m of [bot.front, topP.front, s0, s1]) m.set({ stroke: s.color }); }
        scene.requestRender();
        return ob;
      };
      ob.sweep = (so = {}) => own(scene, new E.Anim({ runTime: so.runTime ?? 1.4 }, {
        begin: () => { k = 0; ob.place(); },
        update: (t) => { k = t; scene.requestRender(); },
        finish: () => { k = 1; scene.requestRender(); },
      }));
      ob.bases = () => [bot.fill, topP.fill];
      ob.lateral = () => latFill;
      ob.axis = (ao = {}) => sp.seg(C0, C1, { color: ao.color ?? WHITE, width: ao.width ?? 2, dash: ao.dash ?? null });
      ob.radius = () => R(); ob.c0 = C0; ob.c1 = C1; ob.topVec = T;
      return ob;
    }

    sp.cone = (o = {}) => coneOf(o, {});
    function coneOf(o, x) {
      const st = Object.assign({ c: [0, 0, 0], r: 1, apex: [0, 0, 1], sides: 0, color: WHITE, width: 2, baseFill: null, lateralFill: null, fillOpacity: 0.2, drawBase: true }, o);
      const ob = obj('cone', { solid: true, parent: x.parent, internal: x.internal });
      const S = { c: st.c, r: st.r, apex: st.apex };
      const C = () => P3(S.c), A = () => P3(S.apex), R = () => num(S.r);
      const [e1, e2] = basis(Zup);
      ob.pts3 = () => [A(), ...arcPts(C(), e1, e2, R(), 0, TAU, 24)];
      ob.center3 = () => v3.lerp(C(), A(), 0.25);
      // the lateral surface faces the viewer where alpha cos t + beta sin t >= gamma (n = +z)
      const lat = () => {
        const w = cur.toViewer(), d = sub(C(), A()), wd = cross(w, d), up = dot(sub(A(), C()), Zup) >= 0 ? 1 : -1;
        // with the apex below the base the outward normal flips
        return splitArc(up * dot(e2, wd), -up * dot(e1, wd), -up * R() * dot(Zup, w));
      };
      const baseOut = () => (dot(sub(A(), C()), Zup) >= 0 ? mul(Zup, -1) : Zup);
      const split = () => {
        if (dot(baseOut(), cur.toViewer()) > 1e-9) return { all: 'front' };
        const s = lat();
        return s.all ? { all: 'front' } : s;
      };
      const fillOf = (cc) => cc ? cc : 'none';
      const base = circleParts(ob, C, () => [e1, e2], R, { color: st.color, width: st.width, fill: fillOf(st.baseFill), fillOpacity: st.fillOpacity, fillLayer: () => (dot(baseOut(), cur.toViewer()) > 1e-9 ? Z.frontFill : Z.backFill) }, split);
      if (!st.drawBase) for (const m of [base.front, base.back]) m.style.strokeOpacity = 0;
      const tan = (which) => () => {
        const s = lat();
        if (s.all) return [];
        const p = onCircle(C(), e1, e2, R(), which ? s.a : s.b);
        return [cur.project(A()), cur.project(p)];
      };
      const t0 = ob.path(tan(0), { stroke: st.color, width: st.width }, Z.front), t1 = ob.path(tan(1), { stroke: st.color, width: st.width }, Z.front);
      const latFill = ob.path(() => hull([A(), ...arcPts(C(), e1, e2, R(), 0, TAU, 72)].map((p) => cur.project(p))), { stroke: 'none', width: 0, fill: fillOf(st.lateralFill), fillOpacity: st.fillOpacity }, Z.backFill, 'fills');
      latFill.closed = true;
      ob.parts = { base, t0, t1, latFill };
      let inner = null;
      const makeInner = (n) => (n > 0 ? pyramidOf([...Array(n).keys()].map((i) => () => ngon(n, R(), 90, C())[i]), A, { color: WHITE, width: 1.5 }, { parent: ob, internal: true }) : null);
      inner = makeInner(st.sides);
      ob.more = () => (inner ? inner.mobs : []);
      ob.moreStrokes = () => (inner ? inner.strokes : []);
      ob.inner = () => inner;
      ob.placeSides = (n) => { if (inner) { scene.remove(...inner.mobs.filter((m) => m.scene)); inner.dead = true; } inner = makeInner(n); if (inner && ob.strokes.some((m) => m.scene)) inner.place(); scene.requestRender(); return ob; };
      ob.setSides = (n, so = {}) => {
        const rt = so.runTime ?? 0.6;
        let old = null, nu = null, g = null, on = false;
        return own(scene, new E.Anim({ runTime: rt, rateFunc: E.rate.linear }, {
          begin: (sc) => {
            old = inner; nu = makeInner(n); inner = nu;
            const parts = [];
            if (old) { old.dead = true; const on = old.mobs.filter((m) => m.scene); if (on.length) parts.push(E.FadeOut(on, { runTime: rt })); }
            on = ob.strokes.some((m) => m.scene);
            if (nu && on) parts.push(...nu.strokes.map((m) => E.Create(m, { runTime: rt })));
            g = E.AnimGroup(parts); g.scene = sc || scene; g.begin(sc || scene);
          },
          update: (t) => g && g.update(t),
          finish: () => { if (g) g.finish(); if (nu && on) nu.place(); scene.requestRender(); },
        }));
      };
      ob.setApex = (p) => { S.apex = p; scene.requestRender(); return ob; };
      ob.set = (s = {}) => {
        for (const kk of ['r', 'c', 'apex']) if (s[kk] !== undefined) S[kk] = s[kk];
        if (s.color) { st.color = s.color; for (const m of [base.front, t0, t1]) m.set({ stroke: s.color }); }
        scene.requestRender();
        return ob;
      };
      ob.sweep = (so = {}) => sweepFromApex(ob, A, () => arcPts(C(), e1, e2, R(), 0, TAU, 48).slice(0, 48), so, () => {
        latFill.style.fill = st.lateralFill || st.color; if (!st.lateralFill) latFill.style.fillOpacity = 0.2;
      }, [latFill]);
      ob.st = st;
      ob.base = () => base.fill;
      ob.lateral = () => latFill;
      ob.axis = (ao = {}) => sp.seg(A, C, { color: ao.color ?? WHITE, width: ao.width ?? 2, dash: ao.dash ?? null });
      ob.altitude = (ao = {}) => sp.seg(A, () => [A()[0], A()[1], C()[2]], { color: ao.color ?? WHITE, width: ao.width ?? 2, dash: ao.dash ?? null });
      ob.radius = () => R(); ob.c0 = C; ob.apex3 = A;
      return ob;
    }

    sp.sphere = (o = {}) => {
      const st = Object.assign({ c: [0, 0, 0], r: 1, color: WHITE, width: 2, fill: null, fillOpacity: 0.2, equator: true }, o);
      const ob = obj('sphere', { solid: true });
      const S = { c: st.c, r: st.r };
      const C = () => P3(S.c), R = () => num(S.r);
      ob.pts3 = () => { const out = []; for (const ax of [[1, 0, 0], [0, 1, 0], [0, 0, 1]]) { out.push(add(C(), mul(ax, R())), sub(C(), mul(ax, R()))); } return out; };
      ob.center3 = C;
      const outlinePts = () => { const c = cur.project(C()), rr = R() * cur.scale, out = []; for (let i = 0; i < 128; i++) { const a = TAU * i / 128; out.push([c[0] + rr * Math.cos(a), c[1] + rr * Math.sin(a)]); } return out; };
      const outline = ob.path(outlinePts, { stroke: st.color, width: st.width }, Z.front);
      outline.closed = true;
      const fillM = ob.path(outlinePts, { stroke: 'none', width: 0, fill: st.fill || 'none', fillOpacity: st.fillOpacity }, Z.backFill, 'fills');
      fillM.closed = true;
      let eq = null;
      if (st.equator) {
        const [e1, e2] = basis(Zup);
        eq = circleParts(ob, C, () => [e1, e2], R, { color: st.color, width: 1.5, fill: 'none', fillOpacity: 0 }, (c0, a, b, rr) => { const w = cur.toViewer(); return splitArc(rr * dot(a, w), rr * dot(b, w), 0); });
        ob.fills.splice(ob.fills.indexOf(eq.fill), 1);
      }
      ob.outline = () => outline;
      ob.equator = () => eq;
      ob.radius = R; ob.c0 = C;
      ob.set = (s = {}) => {
        if (s.c) S.c = s.c; if (s.r != null) S.r = s.r;
        if (s.color) { st.color = s.color; outline.set({ stroke: s.color }); if (eq) eq.front.set({ stroke: s.color }); }
        if (s.fill !== undefined) fillM.set({ fill: s.fill || 'none' });
        scene.requestRender();
        return ob;
      };
      return ob;
    };

    // ---------------------------------------------------------------- machines
    // the cross section of a solid at height z: { pts3, inner } (inner for a carved cylinder) or null
    const sectionOf = (s, z, N = 72) => {
      const [e1, e2] = basis(Zup);
      if (s.kind === 'box' || s.kind === 'prism' || s.kind === 'pyramid' || s.kind === 'polyhedron') {
        const P = s.cut(z);
        return P.length >= 3 ? { pts3: P, area: polyArea(P) } : null;
      }
      if (s.kind === 'cylinder') {
        const c0 = s.c0(), t = s.topVec();
        if (Math.abs(t[2]) < 1e-12) return null;
        const u = (z - c0[2]) / t[2];
        if (u < -1e-9 || u > 1 + 1e-9) return null;
        const c = add(c0, mul(t, u)), r = s.radius();
        return { pts3: arcPts(c, e1, e2, r, 0, TAU, N).slice(0, -1), area: Math.PI * r * r };
      }
      if (s.kind === 'cone') {
        const c0 = s.c0(), a = s.apex3(), H = a[2] - c0[2];
        if (Math.abs(H) < 1e-12) return null;
        const u = (z - c0[2]) / H;
        if (u < -1e-9 || u > 1 + 1e-9) return null;
        const r = s.radius() * (1 - clamp(u, 0, 1)), c = v3.lerp(c0, a, u);
        return r > 1e-9 ? { pts3: arcPts(c, e1, e2, r, 0, TAU, N).slice(0, -1), area: Math.PI * r * r } : null;
      }
      if (s.kind === 'sphere') {
        const c0 = s.c0(), d = z - c0[2], R = s.radius();
        if (Math.abs(d) > R + 1e-12) return null;
        const r = Math.sqrt(Math.max(0, R * R - d * d));
        return r > 1e-9 ? { pts3: arcPts([c0[0], c0[1], z], e1, e2, r, 0, TAU, N).slice(0, -1), area: Math.PI * r * r } : null;
      }
      if (s.kind === 'carve') {
        const c0 = s.c0(), H = s.height(), R = s.radius(), u = z - c0[2];
        if (u < -1e-9 || u > H + 1e-9) return null;
        const rho = R * Math.abs(H / 2 - u) / (H / 2), c = [c0[0], c0[1], z];
        return { pts3: arcPts(c, e1, e2, R, 0, TAU, N).slice(0, -1), inner: rho > 1e-9 ? arcPts(c, e1, e2, rho, 0, TAU, N).slice(0, -1) : null, area: Math.PI * (R * R - rho * rho) };
      }
      throw new Error(`CH15.slicer: cannot cut a ${s.kind}`);
    };
    const zRange = (s) => {
      const P = s.kind === 'carve' ? [s.c0(), add(s.c0(), [0, 0, s.height()])] : s.pts3();
      return [Math.min(...P.map((p) => p[2])), Math.max(...P.map((p) => p[2]))];
    };

    sp.slicer = (o = {}) => {
      const st = Object.assign({ solids: [], z: 0, patch: { x: [-3, 3], y: [-3, 3] }, color: TEAL, fillOpacity: 0.35, plane: true }, o);
      const ob = obj('slicer');
      let Zh = st.z;
      ob.z = () => Zh;
      const pl = st.plane ? sp.plane({ origin: () => [0, 0, Zh], u: [1, 0, 0], v: [0, 1, 0], a: st.patch.x, b: st.patch.y }) : null;
      if (pl) { objs.splice(objs.indexOf(pl), 1); }
      ob.pts3 = () => (pl ? pl.corners3() : []);
      const M = Multi();
      const secs = st.solids.map((s) => {
        const m = ob.path(() => { const sec = sectionOf(s, Zh); if (!sec) return []; const out = [sec.pts3.map((p) => cur.project(p))]; if (sec.inner) out.push(sec.inner.map((p) => cur.project(p))); return out; },
          { stroke: st.color, width: 2, fill: st.color, fillOpacity: st.fillOpacity, closedSubs: true, evenodd: true }, Z.section, 'strokes', M);
        return m;
      });
      ob.more = () => (pl ? pl.mobs : []);
      ob.moreFills = () => (pl ? [pl.mob] : []);
      ob.plane = () => pl;
      ob.section = (i) => secs[i];
      ob.areas = () => st.solids.map((s) => { const sec = sectionOf(s, Zh, 8); return sec ? sec.area : 0; });
      ob.setZ = (z) => { Zh = z; scene.requestRender(); return ob; };
      ob.toZ = (z, ao = {}) => {
        let from = null;
        return own(scene, new E.Anim({ runTime: ao.runTime ?? 0.8 }, {
          begin: () => { from = Zh; },
          update: (t) => { Zh = lerp(from, z, t); scene.requestRender(); },
          finish: () => { Zh = z; scene.requestRender(); },
        }));
      };
      ob.set = (s = {}) => { if (s.color) { st.color = s.color; for (const m of secs) m.set({ stroke: s.color, fill: s.color }); } return ob; };
      // thin slabs: every solid as n slabs that part slightly, then flash in matching pairs
      let slabSet = null;
      ob.slabs = (n, so = {}) => {
        const rt = so.runTime ?? 1;
        let z0 = Infinity, z1 = -Infinity;
        for (const s of st.solids) { const [a, b] = zRange(s); z0 = Math.min(z0, a); z1 = Math.max(z1, b); }
        const H = z1 - z0, th = H / n, S = { part: 0 }, gap = 0.6 * th;
        const mobsOf = [];
        st.solids.forEach((s, si) => {
          const row = [];
          for (let i = 0; i < n; i++) {
            const lo = z0 + i * th, hi = lo + th, mz = (lo + hi) / 2;
            const lift = () => (i - (n - 1) / 2) * gap * S.part;
            const shape = (zz) => { const sec = sectionOf(s, mz, 48); if (!sec) return null; return { o: sec.pts3.map((p) => [p[0], p[1], zz + lift()]), i: sec.inner ? sec.inner.map((p) => [p[0], p[1], zz + lift()]) : null }; };
            const body = new (M)({ stroke: st.color, width: 1, fill: st.color, fillOpacity: st.fillOpacity, closedSubs: true, z: Z.section });
            body.addUpdater(() => {
              const a = shape(lo + 0.04 * th), b = shape(hi - 0.04 * th);
              if (!a || !b) { body.subs = []; return; }
              body.subs = [hull([...a.o, ...b.o].map((p) => cur.project(p))), b.o.map((p) => cur.project(p))];
              if (b.i) body.subs.push(b.i.map((p) => cur.project(p)));
              body.z = Z.section + i * 1e-4;
            });
            body.center = () => { const sec = shape(mz); return scene.cam.toScreen(sec ? mean2(sec.o.map((p) => cur.project(p))) : [0, 0]); };
            row.push(body);
          }
          mobsOf.push(row);
        });
        const solidMobs = st.solids.flatMap((s) => s.mobs.filter((m) => m.scene));
        const all = mobsOf.flat();
        slabSet = { all, solidMobs, S };
        ob.extra.push(...all);
        const parts = [
          E.AnimGroup([...solidMobs.map((m) => E.Transform(m, { opacity: 0.2 }, { runTime: rt * 0.5 })), ...all.map((m) => E.FadeIn(m, { runTime: rt * 0.5 }))]),
          new E.Anim({ runTime: rt * 0.5 }, { update: (t) => { S.part = t; scene.requestRender(); }, finish: () => { S.part = 1; } }),
        ];
        for (let i = 0; i < n; i++) parts.push(E.AnimGroup(mobsOf.map((row) => E.Indicate(row[i], { scale: 1.06, runTime: 0.35 }))));
        return own(scene, E.Succession(parts));
      };
      ob.unslab = (uo = {}) => {
        const s = slabSet;
        if (!s) return own(scene, E.Wait(0.01));
        slabSet = null;
        const rt = uo.runTime ?? 0.8;
        ob.extra = ob.extra.filter((m) => !s.all.includes(m));
        return own(scene, E.Succession([
          new E.Anim({ runTime: rt * 0.5 }, { update: (t) => { s.S.part = 1 - t; scene.requestRender(); }, finish: () => { s.S.part = 0; } }),
          E.AnimGroup([...s.solidMobs.map((m) => E.Transform(m, { opacity: 1 }, { runTime: rt * 0.5 })), ...s.all.map((m) => E.FadeOut(m, { runTime: rt * 0.5 }))]),
        ]));
      };
      return ob;
    };

    // a box origin + n cell, its visible faces ruled into cells, filled a layer (row, cell) at a time
    sp.cubes = (o = {}) => {
      const st = Object.assign({ origin: [0, 0, 0], cell: [1, 1, 1], n: [1, 1, 1], color: PINK, fillOpacity: 0.25, grid: WHITE, gridOpacity: 0.5, partial: false }, o);
      const ob = obj('cubes', { solid: true });
      let N = st.n.slice(), k = 0, full = false;
      const O = () => P3(st.origin), Cl = st.cell;
      const whole = () => N.map((x) => Math.floor(x + 1e-9));
      const total = () => { const w = whole(); return w[0] * w[1] * w[2]; };
      const corner = (a) => add(O(), [a[0] * Cl[0], a[1] * Cl[1], a[2] * Cl[2]]);
      ob.pts3 = () => [corner([0, 0, 0]), corner([N[0], 0, 0]), corner([N[0], N[1], 0]), corner([0, N[1], 0]), corner([0, 0, N[2]]), corner([N[0], 0, N[2]]), corner(N), corner([0, N[1], N[2]])];
      ob.center3 = () => mean3(ob.pts3());
      // a box (in cells) as a polyhedron whose corners are read from lo() / hi()
      const cellBox = (lo, hi, oo, vis) => {
        const off = [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]];
        const V = off.map((m) => () => { const a = lo(), b = hi(); return corner([m[0] ? b[0] : a[0], m[1] ? b[1] : a[1], m[2] ? b[2] : a[2]]); });
        const F = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [0, 4, 7, 3], [1, 2, 6, 5]];
        return polyhedron(Object.assign({ V, F, faceNames: ['bottom', 'top', 'front', 'back', 'left', 'right'] }, oo), { parent: ob, internal: true, visible: vis });
      };
      const outer = cellBox(() => [0, 0, 0], () => N, { color: WHITE, width: 2 });
      // the filled part: full layers, then rows of the next layer, then cells of the next row
      const parts = () => {
        const w = whole();
        if (full) return [[[0, 0, 0], N.slice()], null, null];
        const per = w[0] * w[1], L = per ? Math.floor(k / per) : 0, rem = k - L * per, Rr = w[0] ? Math.floor(rem / w[0]) : 0, Cc = rem - Rr * w[0];
        return [L > 0 ? [[0, 0, 0], [w[0], w[1], L]] : null, Rr > 0 ? [[0, 0, L], [w[0], Rr, L + 1]] : null, Cc > 0 ? [[0, Rr, L], [Cc, Rr + 1, L + 1]] : null];
      };
      const fillBoxes = [0, 1, 2].map((i) => cellBox(() => (parts()[i] || [[0, 0, 0], [0, 0, 0]])[0], () => (parts()[i] || [[0, 0, 0], [0, 0, 0]])[1],
        { color: st.color, width: 1.5, fill: st.color, fillOpacity: st.fillOpacity, hidden: 'hide' }, () => !!parts()[i]));
      // the cells cut by the far faces (n fractional), drawn lighter once the whole cells are filled
      const rest = () => {
        const w = whole();
        if (!st.partial || (!full && k < total())) return [null, null, null];
        return [N[0] - w[0] > 1e-9 ? [[w[0], 0, 0], N.slice()] : null, N[1] - w[1] > 1e-9 ? [[0, w[1], 0], [w[0], N[1], N[2]]] : null, N[2] - w[2] > 1e-9 ? [[0, 0, w[2]], [w[0], w[1], N[2]]] : null];
      };
      const restBoxes = [0, 1, 2].map((i) => cellBox(() => (rest()[i] || [[0, 0, 0], [0, 0, 0]])[0], () => (rest()[i] || [[0, 0, 0], [0, 0, 0]])[1],
        { color: st.color, width: 1, fill: st.color, fillOpacity: st.fillOpacity * 0.4, hidden: 'hide' }, () => !!rest()[i]));
      // grid lines on the outer box's faces that face the viewer, and on the filled part's top faces
      const M = Multi();
      const ruled = (box, faceK, lo, hi, vis) => {
        const m = new M({ stroke: st.grid, width: 1, strokeOpacity: st.gridOpacity, z: Z.grid });
        m.addUpdater(() => {
          m.z = Z.grid + ob.zOff();
          if (!vis() || !box.facings()[faceK]) { m.subs = []; return; }
          const a = lo(), b = hi(), out = [];
          const fixed = [2, 2, 1, 1, 0, 0][faceK], fixAt = faceK % 2 ? b[fixed] : a[fixed];
          const [p0, q0] = [0, 1, 2].filter((x) => x !== fixed);
          for (const [p, q] of [[p0, q0], [q0, p0]]) {
            for (let g = Math.floor(a[p] + 1e-9) + 1; g < b[p] - 1e-9; g++) {
              const s0 = [0, 0, 0], t0 = [0, 0, 0];
              s0[fixed] = fixAt; t0[fixed] = fixAt; s0[p] = g; t0[p] = g; s0[q] = a[q]; t0[q] = b[q];
              out.push([cur.project(corner(s0)), cur.project(corner(t0))]);
            }
          }
          m.subs = out;
        });
        return m;
      };
      const grids = [0, 1, 2, 3, 4, 5].map((f) => ruled(outer, f, () => [0, 0, 0], () => N, () => true));
      const topGrids = [0, 1, 2].map((i) => ruled(fillBoxes[i], 1, () => (parts()[i] || [[0, 0, 0], [0, 0, 0]])[0], () => (parts()[i] || [[0, 0, 0], [0, 0, 0]])[1], () => !!parts()[i]));
      ob.extra.push(...grids, ...topGrids);
      ob.more = () => [...outer.mobs, ...fillBoxes.flatMap((b) => b.mobs), ...restBoxes.flatMap((b) => b.mobs)];
      ob.moreStrokes = () => [...outer.strokes, ...grids];
      ob.moreFills = () => [...fillBoxes.flatMap((b) => [...b.fills, ...b.strokes]), ...restBoxes.flatMap((b) => [...b.fills, ...b.strokes]), ...topGrids];
      ob.box = () => outer;
      ob.count = () => (full ? total() : k);
      ob.total = total;
      ob.setFilled = (kk) => { k = clamp(Math.round(kk), 0, total()); full = k >= total() && total() > 0; scene.requestRender(); return ob; };
      ob.fill = (fo = {}) => {
        const by = fo.by || 'layer', w0 = whole();
        if (by === 'cell' && total() > 30) throw new Error(`CH15.cubes: fill({ by: 'cell' }) needs at most 30 cells, not ${total()}`);
        const step = by === 'cell' ? 1 : by === 'row' ? w0[0] : w0[0] * w0[1];
        let from = 0;
        return own(scene, new E.Anim({ runTime: fo.runTime ?? 1.6, rateFunc: E.rate.linear }, {
          begin: () => { from = ob.count(); full = false; k = from; ob.place(); },
          update: (t) => { const T = total(); k = Math.min(T, from + Math.floor((T - from) * t / step + 1e-9) * step); full = false; scene.requestRender(); },
          finish: () => { k = total(); full = k > 0; scene.requestRender(); },
        }));
      };
      ob.setN = (n) => { const wasFull = full; N = n.slice(); if (wasFull) { full = true; k = total(); } else k = Math.min(k, total()); scene.requestRender(); return ob; };
      ob.toN = (n, ao = {}) => {
        let from = null, wasFull = false;
        return own(scene, new E.Anim({ runTime: ao.runTime ?? 0.8 }, {
          begin: () => { from = N.slice(); wasFull = full; },
          update: (t) => { N = [0, 1, 2].map((i) => lerp(from[i], n[i], t)); if (!wasFull) k = Math.min(k, total()); scene.requestRender(); },
          finish: () => { ob.setN(n); if (wasFull) { full = true; k = total(); } },
        }));
      };
      ob.set = (s = {}) => { if (s.color) { st.color = s.color; for (const b of fillBoxes) b.set({ color: s.color, fill: s.color }); } return ob; };
      return ob;
    };

    // count thin slabs over a base (3D points, or { circle: r, c }), slab i moved by shear i / (count - 1)
    sp.stack = (o = {}) => {
      const st = Object.assign({ base: [], h: 1, count: 10, shear: [0, 0, 0], color: PINK, fillOpacity: 0.2, outline: true }, o);
      const ob = obj('stack', { solid: true });
      let SH = st.shear.slice();
      const [e1, e2] = basis(Zup);
      const ring = () => (Array.isArray(st.base) ? st.base.map(P3) : arcPts(P3(st.base.c || [0, 0, 0]), e1, e2, st.base.circle, 0, TAU, 48).slice(0, -1));
      const n = Math.max(1, st.count), th = st.h / n;
      const shiftOf = (i) => mul(SH, n > 1 ? i / (n - 1) : 0);
      ob.pts3 = () => { const R = ring(); return [...R, ...R.map((p) => add(add(p, SH), [0, 0, st.h]))]; };
      ob.center3 = () => add(mean3(ring()), [SH[0] / 2, SH[1] / 2, st.h / 2]);
      const slabs = [];
      for (let i = 0; i < n; i++) {
        const lo = (zz) => ring().map((p) => add(add(p, shiftOf(i)), [0, 0, zz]));
        const body = ob.path(() => { const a = lo(i * th), b = lo((i + 1) * th); return hull([...a, ...b].map((p) => cur.project(p))); },
          { stroke: st.color, width: 1, fill: st.color, fillOpacity: st.fillOpacity }, () => Z.frontFill + i * 1e-6, 'fills');
        body.closed = true;
        const topM = ob.path(() => lo((i + 1) * th).map((p) => cur.project(p)), { stroke: st.color, width: 1 }, () => Z.frontFill + i * 1e-6 + 5e-7, 'fills');
        topM.closed = true;
        slabs.push([body, topM]);
      }
      // the envelope: base to base + h + shear
      let env;
      if (Array.isArray(st.base)) env = prismOf(st.base, () => add([0, 0, st.h], SH), { color: WHITE, width: 2 }, { parent: ob, internal: true });
      else env = cylinderOf({ c: st.base.c || [0, 0, 0], r: st.base.circle, top: () => add([0, 0, st.h], SH), color: WHITE, width: 2 }, { parent: ob, internal: true });
      let showEnv = st.outline;
      ob.more = () => (showEnv ? env.mobs : []);
      ob.moreStrokes = () => (showEnv ? env.strokes : []);
      ob.slab = (i) => slabs[i].slice();
      ob.outline = (on) => {
        showEnv = !!on;
        if (!showEnv) scene.remove(...env.mobs.filter((m) => m.scene));
        else if (ob.fills.some((m) => m.scene)) env.place();
        return ob;
      };
      ob.shear = () => SH.slice();
      ob.setShear = (v) => { SH = P3(v).slice(); scene.requestRender(); return ob; };
      ob.toShear = (v, ao = {}) => {
        let from = null;
        return own(scene, new E.Anim({ runTime: ao.runTime ?? 1 }, {
          begin: () => { from = SH.slice(); },
          update: (t) => { SH = v3.lerp(from, P3(v), t); scene.requestRender(); },
          finish: () => { SH = P3(v).slice(); scene.requestRender(); },
        }));
      };
      ob.set = (s = {}) => { if (s.color) { st.color = s.color; for (const [b, t] of slabs) { b.set({ stroke: s.color, fill: s.color }); t.set({ stroke: s.color }); } } return ob; };
      return ob;
    };

    // a right cylinder with two cones carved out (bases on its bases, vertices at its center)
    sp.carve = (o = {}) => {
      const st = Object.assign({ c: [0, 0, 0], r: 1, h: 2, solidFill: PINK, solidOpacity: 0.25, coneFill: null, coneOpacity: 0.35, color: WHITE }, o);
      const ob = obj('carve', { solid: true });
      const C = () => P3(st.c), mid = () => add(C(), [0, 0, st.h / 2]);
      ob.c0 = C; ob.height = () => st.h; ob.radius = () => st.r;
      const cy = cylinderOf({ c: st.c, r: st.r, h: st.h, color: st.color, lateralFill: st.solidFill, fillOpacity: st.solidOpacity }, { parent: ob, internal: true });
      const cf = st.coneFill || BLACK, co = st.coneFill ? st.coneOpacity : 1;
      const c1 = coneOf({ c: st.c, r: st.r, apex: mid, color: st.color, lateralFill: cf, fillOpacity: co, drawBase: false }, { parent: ob, internal: true });
      const c2 = coneOf({ c: () => add(C(), [0, 0, st.h]), r: st.r, apex: mid, color: st.color, lateralFill: cf, fillOpacity: co, drawBase: false }, { parent: ob, internal: true });
      for (const c of [c1, c2]) c.lateral().addUpdater((m) => { m.z = Z.cut + ob.zOff(); });
      ob.pts3 = () => cy.pts3();
      ob.center3 = mid;
      ob.more = () => [...cy.mobs, ...c1.mobs, ...c2.mobs];
      ob.moreStrokes = () => [...cy.strokes, ...c1.strokes, ...c2.strokes];
      ob.moreFills = () => [...cy.fills, ...c1.fills, ...c2.fills];
      ob.cylinder = () => cy;
      ob.cones = () => [c1, c2];
      return ob;
    };

    // fold and unfold the faces of a polyhedron about hinge edges
    sp.net = (ph, o = {}) => {
      const st = Object.assign({ faces: 'all', root: 0, hinges: null, view: { yaw: 0, pitch: 90 }, at: null }, o);
      const ob = obj('net', { solid: true });
      const list = st.faces === 'all' ? ph.F.map((_, k) => k) : st.faces.map((k) => ph.fIdx(k));
      const rootK = ph.fIdx(st.root);
      if (!list.includes(rootK)) throw new Error('CH15.net: the root face is not among the faces');
      // hinges: face -> { parent, i, j }
      const hinge = new Map();
      const shared = (a, b) => { const A = ph.F[a], B = ph.F[b]; for (let m = 0; m < A.length; m++) { const p = A[m], q = A[(m + 1) % A.length]; for (let s = 0; s < B.length; s++) { const u = B[s], w = B[(s + 1) % B.length]; if ((p === u && q === w) || (p === w && q === u)) return [p, q]; } } return null; };
      if (st.hinges) {
        for (const key of Object.keys(st.hinges)) {
          const [par, i, j] = st.hinges[key], f = ph.fIdx(isNaN(+key) ? key : +key);
          hinge.set(f, { parent: ph.fIdx(par), i: ph.vIdx(i), j: ph.vIdx(j) });
        }
      } else {
        const seen = new Set([rootK]), queue = [rootK];
        while (queue.length) {
          const a = queue.shift();
          for (const b of list) { if (seen.has(b)) continue; const e = shared(a, b); if (e) { seen.add(b); queue.push(b); hinge.set(b, { parent: a, i: e[0], j: e[1] }); } }
        }
      }
      for (const f of list) if (f !== rootK && !hinge.has(f)) throw new Error(`CH15.net: face ${f} has no hinge`);
      let T = 0;
      // the transform of face f at T: rotate about its hinge, then apply the parent's
      const xf = (f, V) => {
        if (f === rootK || !hinge.has(f)) return (p) => p;
        const { parent, i, j } = hinge.get(f);
        const nf = faceNormal(ph.F[f].map((q) => V[q])), np = faceNormal(ph.F[parent].map((q) => V[q])), ax = norm(sub(V[j], V[i]));
        const ang = Math.atan2(dot(cross(nf, np), ax), dot(nf, np)) * T;
        const up = xf(parent, V);
        return (p) => up(rotAbout(p, V[i], ax, ang));
      };
      ob.pts3k = (k) => { const V = ph.V3(), f = xf(k, V); return ph.F[k].map((i) => f(V[i])); };
      ob.pts3 = () => list.flatMap((k) => ob.pts3k(k));
      ob.pts3s = (k) => ob.pts3k(ph.fIdx(k));
      const fac = (k) => T > 0.02 || dot(faceNormal(ob.pts3k(k)), cur.toViewer()) > 1e-9;
      const fills = new Map(), outs = new Map();
      for (const k of list) {
        const fs = ph.faceSt[k];
        const fm = ob.path(() => ob.pts3k(k).map((p) => cur.project(p)), { stroke: 'none', width: 0, fill: fs.color || 'none', fillOpacity: fs.opacity }, () => (fac(k) ? Z.frontFill : Z.backFill), 'fills');
        fm.closed = true;
        let last = null;
        const om = ob.path(() => ob.pts3k(k).map((p) => cur.project(p)), { stroke: ph.st.color, width: ph.st.width }, () => (fac(k) ? Z.front : Z.hidden));
        om.closed = true;
        om.addUpdater(() => { const f = fac(k); if (f !== last) { last = f; om.set(f ? { stroke: ph.st.color, width: ph.st.width, dash: null } : { stroke: GRAY, width: 1.5, dash: DASH }); } });
        fills.set(k, fm); outs.set(k, om);
      }
      ob.face = (k) => fills.get(ph.fIdx(k));
      ob.outline = (k) => outs.get(ph.fIdx(k));
      ob.t = () => T;
      const swap = () => {
        ensure();
        const on = ph.mobs.filter((m) => m.scene);
        if (on.length) scene.remove(...on);
        ob.place();
      };
      ob.setT = (t) => { T = t; swap(); scene.requestRender(); return ob; };
      let before = null;
      const run = (to, ro = {}) => {
        const rt = ro.runTime ?? 2.4, turn = ro.turnView ?? true;
        let from = 0, tv = null;
        const tw = new E.Anim({ runTime: rt }, {
          begin: () => { from = T; swap(); },
          update: (a) => { T = lerp(from, to, a); scene.requestRender(); },
          finish: () => { T = to; scene.requestRender(); },
        });
        if (!turn) return own(scene, tw);
        if (to === 1) { before = { yaw: VS.yaw, pitch: VS.pitch, scale: VS.scale, at: VS.at.slice() }; tv = sp.turnTo(Object.assign({}, st.view, st.at ? { at: st.at } : {}), { runTime: rt }); }
        else tv = sp.turnTo(ro.view || before || { yaw: -30, pitch: 20 }, { runTime: rt });
        return own(scene, E.AnimGroup([tw, tv]));
      };
      ob.unfold = (ro = {}) => run(1, ro);
      ob.fold = (ro = {}) => run(0, ro);
      ob.rule = (k, nu, nv, ro = {}) => {
        const f = ph.fIdx(k);
        const m = new (Multi())({ stroke: GRAY, width: 1, z: Z.grid });
        m.addUpdater(() => {
          const P = ob.pts3k(f), out = [];
          if (P.length < 4) { m.subs = []; return; }
          for (let i = 1; i < nu; i++) out.push([v3.lerp(P[0], P[1], i / nu), v3.lerp(P[3], P[2], i / nu)]);
          for (let j = 1; j < nv; j++) out.push([v3.lerp(P[0], P[3], j / nv), v3.lerp(P[1], P[2], j / nv)]);
          m.subs = out.map((s) => s.map((p) => cur.project(p)));
          m.z = (fac(f) ? Z.grid : Z.hidden) + ob.zOff();
        });
        ob.extra.push(m);
        return own(scene, E.Create(m, { runTime: ro.runTime ?? 0.8 }));
      };
      return ob;
    };

    // ---------------------------------------------------------------- interaction
    const golden = (f, a, b, it = 40) => {
      const g = (Math.sqrt(5) - 1) / 2;
      let c = b - g * (b - a), d = a + g * (b - a), fc = f(c), fd = f(d);
      for (let i = 0; i < it; i++) {
        if (fc < fd) { b = d; d = c; fd = fc; c = b - g * (b - a); fc = f(c); } else { a = c; c = d; fc = fd; d = a + g * (b - a); fd = f(d); }
      }
      return (a + b) / 2;
    };
    const d2 = (p, q) => (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2;
    const upNormal = (d) => { let nn = [-d[1], d[0]]; if (nn[1] < -1e-9 || (Math.abs(nn[1]) <= 1e-9 && nn[0] < 0)) nn = [-nn[0], -nn[1]]; return Math.atan2(nn[1], nn[0]) / RAD; };
    const unit2 = (v) => { const L = Math.hypot(v[0], v[1]); return L < 1e-15 ? [1, 0] : [v[0] / L, v[1] / L]; };
    sp.track = {
      segment(a, b, o = {}) {
        const t0 = o.t0 ?? 0, t1 = o.t1 ?? 1, snaps = o.snaps || [], tol = o.snapTol ?? 0.03;
        const point3 = (t) => v3.lerp(P3(a), P3(b), t);
        const at = (t) => cur.project(point3(t));
        const param = (xy) => {
          const A = cur.project(P3(a)), B = cur.project(P3(b)), d = [B[0] - A[0], B[1] - A[1]], L2 = d[0] * d[0] + d[1] * d[1];
          let t = L2 < 1e-24 ? t0 : ((xy[0] - A[0]) * d[0] + (xy[1] - A[1]) * d[1]) / L2;
          t = clamp(t, t0, t1);
          let best = null;
          for (const s of snaps) if (Math.abs(s - t) <= tol && (best === null || Math.abs(s - t) < Math.abs(best - t))) best = s;
          return best !== null ? best : t;
        };
        const pr = (xy) => at(param(xy));
        return Object.assign(pr, {
          kind: 'segment3', param, at, point3,
          tangent: () => { const A = cur.project(P3(a)), B = cur.project(P3(b)); return unit2([B[0] - A[0], B[1] - A[1]]); },
          away: () => { const A = cur.project(P3(a)), B = cur.project(P3(b)); return upNormal([B[0] - A[0], B[1] - A[1]]); },
          snapWorld: () => { const A = cur.project(P3(a)), B = cur.project(P3(b)); return tol * Math.hypot(B[0] - A[0], B[1] - A[1]); },
        });
      },
      arc(c, u, w, r, o = {}) { return arcTrack(c, u, w, r, o, false); },
      circle(c, u, w, r, o = {}) { return arcTrack(c, u, w, r, o, true); },
    };
    function arcTrack(c, u, w, r, o, wrap) {
      const from = wrap ? 0 : (o.from ?? 0), to = wrap ? 360 : (o.to ?? 360), snaps = o.snaps || [], tol = o.snapTol ?? 3;
      const point3 = (deg) => add(P3(c), add(mul(P3(u), num(r) * Math.cos(deg * RAD)), mul(P3(w), num(r) * Math.sin(deg * RAD))));
      const at = (deg) => cur.project(point3(deg));
      const norm360 = (d) => ((d % 360) + 360) % 360;
      const nearest = (xy) => {
        const n = 720;
        let bi = 0, bd = Infinity;
        for (let i = 0; i <= n; i++) { const d = d2(at(lerp(from, to, i / n)), xy); if (d < bd) { bd = d; bi = i; } }
        const step = (to - from) / n;
        let t = golden((x) => d2(at(x), xy), Math.max(from, lerp(from, to, bi / n) - step), Math.min(to, lerp(from, to, bi / n) + step));
        t = clamp(t, from, to);
        if (wrap) t = norm360(t);
        let best = null;
        const gap = (s) => (wrap ? Math.abs(((s - t) % 360 + 540) % 360 - 180) : Math.abs(s - t));
        for (const s of snaps) if (gap(s) <= tol && (best === null || gap(s) < gap(best))) best = s;
        return best !== null ? (wrap ? norm360(best) : best) : t;
      };
      let last = null, total = 0;
      const param = (xy) => {
        const t = nearest(xy);
        if (last !== null) { let d = t - last; if (wrap) d = ((d % 360) + 540) % 360 - 180; total += Math.abs(d); }
        last = t;
        return t;
      };
      const pr = (xy) => at(nearest(xy));
      return Object.assign(pr, {
        kind: wrap ? 'circle3' : 'arc3', param, at, point3,
        tangent: (xy) => { const t = nearest(xy), h = 0.01, p = at(t - h), q = at(t + h); return unit2([q[0] - p[0], q[1] - p[1]]); },
        away: (xy) => { const t = nearest(xy), p = at(t), cc = cur.project(P3(c)); const hd = Math.atan2(p[1] - cc[1], p[0] - cc[0]) / RAD; return Math.hypot(p[0] - cc[0], p[1] - cc[1]) < 1e-9 ? 90 : hd; },
        snapWorld: () => num(r) * cur.scale * tol * RAD,
        turned: () => total,
      });
    }

    sp.onPlane = (o3, u, w, o = {}) => {
      const st = Object.assign({ disk: null, rect: null, snaps: [], snapTol: 0.15 }, o);
      const ab = (xy) => {
        const O = P3(o3), U = P3(u), Wv = P3(w);
        const p = cur.unproject(xy, O, U, Wv), d = sub(p, O);
        // coordinates along u and v (they need not be unit or perpendicular)
        const uu = dot(U, U), uv = dot(U, Wv), vv = dot(Wv, Wv), du = dot(d, U), dv = dot(d, Wv), det = uu * vv - uv * uv;
        let a = (du * vv - dv * uv) / det, b = (dv * uu - du * uv) / det;
        if (st.disk != null) { const L = Math.hypot(a, b); if (L > st.disk) { a *= st.disk / L; b *= st.disk / L; } }
        if (st.rect) { a = clamp(a, st.rect[0], st.rect[2]); b = clamp(b, st.rect[1], st.rect[3]); }
        let best = null, bd = Infinity;
        for (const s of st.snaps) { const dd = Math.hypot(s[0] - a, s[1] - b); if (dd <= st.snapTol && dd < bd) { bd = dd; best = s; } }
        return best ? best.slice() : [a, b];
      };
      const point3 = (xy) => { const [a, b] = ab(xy); return add(P3(o3), add(mul(P3(u), a), mul(P3(w), b))); };
      const pr = (xy) => cur.project(point3(xy));
      return Object.assign(pr, { kind: 'plane3', ab, point3 });
    };

    sp.spot = (id, p) => {
      const m = new E.PathMob([[0, 0], [2, 0], [2, 2], [0, 2]], { space: 'hud', closed: true, stroke: 'none', width: 0, fill: BLACK, fillOpacity: 0, z: 0, attrs: { 'data-spot': id } });
      m.addUpdater(() => { const q = scene.cam.toScreen(proj(p)); m.pts = [[q[0] - 1, q[1] - 1], [q[0] + 1, q[1] - 1], [q[0] + 1, q[1] + 1], [q[0] - 1, q[1] + 1]]; });
      if (spotMobs.has(id)) scene.remove(spotMobs.get(id));
      spotMobs.set(id, m);
      scene.add(m);
      return m;
    };
    sp.spots = () => [...spotMobs.keys()].filter((id) => spotMobs.get(id).scene);

    const orbits = [];   // orbits are not in objs; sp.destroy() removes them too
    sp.orbit = (o = {}) => {
      const st = Object.assign({ id: 'orbit', yaw: [-180, 180], pitch: [5, 60], degPerUnit: 15, region: null }, o);
      const reg = st.region || sp.region(0.4, { anyView: true });
      const ob = { locked: false };
      const ls = { change: [], release: [] };
      let turned = 0;
      const m = new E.PathMob([[reg[0], reg[1]], [reg[2], reg[1]], [reg[2], reg[3]], [reg[0], reg[3]]], { closed: true, stroke: 'none', width: 0, fill: BLACK, fillOpacity: 0, hit: 'all', z: 0.5,
        attrs: { 'data-orbit': st.id, role: 'slider', tabindex: 0, 'aria-label': 'Drag to turn the picture' } });
      ensure();
      scene.add(m);
      m.el.style.cursor = 'grab';
      m.el.style.outline = 'none';
      const vt = () => `yaw ${Math.round(VS.yaw)} degrees, pitch ${Math.round(VS.pitch)} degrees`;
      m.el.setAttribute('aria-valuetext', vt());
      const emit = (k) => { const ev = ob.draft(); for (const f of ls[k]) f(ev); };
      const go = (y, p) => {
        y = clamp(y, st.yaw[0], st.yaw[1]); p = clamp(p, st.pitch[0], st.pitch[1]);
        if (Math.abs(y - VS.yaw) < 1e-12 && Math.abs(p - VS.pitch) < 1e-12) return false;
        turned += Math.abs(y - VS.yaw) + Math.abs(p - VS.pitch);
        sp.setView({ yaw: y, pitch: p });
        m.el.setAttribute('aria-valuetext', vt());
        emit('change');
        return true;
      };
      let g = null;
      W.draggable(m.el, {
        start: (e) => { if (ob.locked) { g = null; return; } g = { m: W.local(scene, e), yaw: VS.yaw, pitch: VS.pitch }; m.el.style.cursor = 'grabbing'; },
        move: (e) => {
          if (!g || ob.locked) return;
          const q = W.local(scene, e), dx = (q[0] - g.m[0]) / scene.cam.s, dy = -(q[1] - g.m[1]) / scene.cam.s;
          go(g.yaw - st.degPerUnit * dx, g.pitch + st.degPerUnit * dy);
        },
        end: () => { if (!g) return; g = null; m.el.style.cursor = ob.locked ? '' : 'grab'; emit('release'); },
      });
      let keyHeld = false;
      m.el.addEventListener('keydown', (e) => {
        const K = { ArrowLeft: [5, 0], ArrowRight: [-5, 0], ArrowUp: [0, 5], ArrowDown: [0, -5] }[e.key];
        if (ob.locked || !K) return;
        e.preventDefault(); e.stopPropagation();
        const k = e.shiftKey ? 3 : 1;
        keyHeld = true;
        go(VS.yaw + K[0] * k, VS.pitch + K[1] * k);
      });
      m.el.addEventListener('keyup', (e) => { if (!keyHeld || !['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return; keyHeld = false; emit('release'); });
      ob.mob = m;
      ob.mobs = [m];
      ob.draft = () => ({ yaw: VS.yaw, pitch: VS.pitch });
      ob.setDraft = (d) => { if (!d) return ob; sp.setView({ yaw: clamp(d.yaw ?? VS.yaw, st.yaw[0], st.yaw[1]), pitch: clamp(d.pitch ?? VS.pitch, st.pitch[0], st.pitch[1]) }); m.el.setAttribute('aria-valuetext', vt()); return ob; };
      ob.turned = () => turned;
      ob.on = (k, fn) => { if (typeof k === 'function') { fn = k; k = 'change'; } if (!ls[k]) throw new Error(`CH15.orbit: no event "${k}"`); ls[k].push(fn); return ob; };
      ob.lock = () => { ob.locked = true; m.set({ hit: false }); m.el.setAttribute('tabindex', -1); m.el.style.cursor = ''; g = null; return ob; };
      ob.unlock = () => { ob.locked = false; m.set({ hit: 'all' }); m.el.setAttribute('tabindex', 0); m.el.style.cursor = 'grab'; return ob; };
      ob.region = () => reg.slice();
      ob.destroy = () => { if (m.scene) scene.remove(m); };
      orbits.push(ob);
      return ob;
    };

    sp.destroy = () => {
      for (const x of objs) if (!x.dead) x.destroy();
      for (const ob of orbits) ob.destroy();
      orbits.length = 0;
      for (const m of spotMobs.values()) if (m.scene) scene.remove(m);
      spotMobs.clear();
      if (driver.scene) scene.remove(driver);
    };
    return sp;
  }

  // ------------------------------------------------------------ CH15.stepper
  function stepper(scene, o = {}) {
    if (!o.id) throw new Error('CH15.stepper: an id is required');
    if (!Array.isArray(o.values) || !o.values.length) throw new Error('CH15.stepper: values must be a non-empty array');
    const st = Object.assign({ start: o.values[0], label: 'n', fmt: (v) => String(v), place: 'bottom', size: 22 }, o);
    const vals = st.values.slice();
    let idx = Math.max(0, vals.indexOf(st.start));
    const seen = new Set([vals[idx]]);
    const ls = [];
    const S = { locked: false };
    const u = ui(scene), fontPx = st.size, d = 5 * u;
    const texOf = (v) => tintTex(`${st.label} = ${st.fmt(v)}`);
    const labW = Math.max(...vals.map((v) => W.measure(texOf(v), { tex: true, size: fontPx * u }).w));
    const bw = 46 * u, bh = 40 * u, gap = 16 * u, rowW = bw + gap + labW + gap + bw;
    const b = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 };
    const cx = (b.left + scene.size.w - b.right) / 2;
    const y = st.place === 'top' ? b.top + 8 * u : scene.size.h - b.bottom - 8 * u - bh - d;
    const x0 = cx - rowW / 2;
    const rects = [[x0, y, bw, bh], [x0 + rowW - bw, y, bw, bh]];
    const row = new E.PathMob([[x0, y], [x0 + rowW, y], [x0 + rowW, y + bh + d], [x0, y + bh + d]], { space: 'hud', closed: true, stroke: 'none', width: 0, fill: 'none', z: 48, attrs: { 'data-stepper': st.id } });
    const frames = rects.map((r, i) => W.rectMob(r, { stroke: WHITE, width: 1.5, fill: BLACK, z: 50, attrs: { 'data-step': i ? '1' : '-1', role: 'button', tabindex: 0, 'aria-label': i ? 'More' : 'Fewer' } }));
    const bases = rects.map((r) => new E.PathMob([[r[0], r[1] + r[3]], [r[0], r[1] + r[3] + d], [r[0] + r[2], r[1] + r[3] + d], [r[0] + r[2], r[1] + r[3]]], { space: 'hud', stroke: WHITE, width: 1.5, join: 'miter', cap: 'butt', z: 49 }));
    const tris = rects.map((r, i) => {
      const c = [r[0] + r[2] / 2, r[1] + r[3] / 2], s = 8 * u, dir = i ? 1 : -1;
      return new E.PathMob([[c[0] + dir * s, c[1]], [c[0] - dir * s * 0.7, c[1] - s], [c[0] - dir * s * 0.7, c[1] + s]], { space: 'hud', closed: true, stroke: 'none', width: 0, fill: WHITE, z: 51 });
    });
    const label = new E.Label(texOf(vals[idx]), { space: 'hud', at: [cx, y + bh / 2], size: fontPx, color: WHITE, z: 51 });
    const mobs = [row, ...bases, ...frames, ...tris, label];
    const enabled = (i) => !S.locked && (i ? idx < vals.length - 1 : idx > 0);
    const paint = () => {
      frames.forEach((f, i) => {
        const on = i ? idx < vals.length - 1 : idx > 0, col = on ? WHITE : GRAY;
        f.set({ stroke: col, hit: !S.locked && on && f.scene ? 'all' : false });
        bases[i].set({ stroke: col }); tris[i].set({ fill: col });
        if (f.el) { f.el.style.cursor = !S.locked && on ? 'pointer' : ''; f.el.setAttribute('aria-disabled', on && !S.locked ? 'false' : 'true'); f.el.setAttribute('tabindex', S.locked ? -1 : 0); }
      });
      label.setContent(texOf(vals[idx]));
      scene.requestRender();
    };
    const step = (dir) => {
      const i = dir > 0 ? 1 : 0;
      if (!enabled(i)) return false;
      idx += dir > 0 ? 1 : -1;
      seen.add(vals[idx]);
      paint();
      for (const f of ls) f({ value: vals[idx], index: idx });
      return true;
    };
    let held = null;
    const press = (i) => { if (!enabled(i) || !root.KEY || !frames[i].el) return; held = i; KEY.down([frames[i].el, tris[i].el], d); };
    const release = () => { if (held === null) return; KEY.up([frames[held].el, tris[held].el]); held = null; };
    let wired = false;
    const wire = () => {
      if (wired || !frames[0].el) return;
      wired = true;
      frames.forEach((f, i) => {
        f.el.addEventListener('pointerdown', (e) => { if (e.button === undefined || e.button === 0) press(i); });
        f.el.addEventListener('click', () => step(i ? 1 : -1));
        f.el.addEventListener('keydown', (e) => {
          let dir = 0;
          if (e.key === 'Enter' || e.key === ' ') dir = i ? 1 : -1;
          else if (e.key === 'ArrowRight') dir = 1;
          else if (e.key === 'ArrowLeft') dir = -1;
          if (!dir) return;
          e.preventDefault(); e.stopPropagation();
          if (e.repeat && (e.key === 'Enter' || e.key === ' ')) return;
          const k = dir > 0 ? 1 : 0;
          press(k); step(dir);
        });
        f.el.addEventListener('keyup', (e) => { if (['Enter', ' ', 'ArrowRight', 'ArrowLeft'].includes(e.key)) release(); });
      });
      for (const t of ['pointerup', 'pointercancel', 'blur']) root.addEventListener(t, release);
    };
    const SP = {
      id: st.id, mobs,
      value: () => vals[idx], index: () => idx, visited: () => new Set(seen),
      on: (fn) => { ls.push(fn); return SP; },
      setDraft: (v) => { const i = vals.indexOf(v); if (i < 0) throw new Error(`CH15.stepper: ${v} is not one of the values`); idx = i; seen.add(v); paint(); return SP; },
      lock: () => { S.locked = true; release(); paint(); return SP; },
      unlock: () => { S.locked = false; paint(); return SP; },
      place: () => { scene.add(...mobs); for (const m of mobs) { m.partial = [0, 1]; if (m.reveal !== undefined) m.reveal = 1; } wire(); paint(); return SP; },
      show: (so = {}) => {
        const rt = so.runTime ?? 0.5;
        return own(scene, E.Succession([
          new E.Anim({ runTime: 0.01 }, { begin: (sc) => { (sc || scene).add(row); } }),
          E.AnimGroup([...bases.map((m) => E.Create(m, { runTime: rt })), ...frames.map((m) => E.Create(m, { runTime: rt })), ...tris.map((m) => E.FadeIn(m, { runTime: rt })), E.Write(label, { runTime: rt })]),
          new E.Anim({ runTime: 0.01 }, { begin: () => { wire(); paint(); } }),
        ]));
      },
      hide: (ho = {}) => {
        const rt = ho.runTime ?? 0.5;
        let inner = null;
        return own(scene, new E.Anim({ runTime: rt, rateFunc: E.rate.linear }, {
          begin: (sc) => { const on = mobs.filter((m) => m.scene); for (const f of frames) f.set({ hit: false }); inner = on.length ? E.FadeOut(on, { runTime: rt }) : null; if (inner) { inner.scene = sc || scene; inner.begin(sc || scene); } },
          update: (t) => { if (inner) inner.update(t); },
          finish: () => { if (inner) inner.finish(); },
        }));
      },
      inset: () => (st.place === 'top' ? { top: Math.ceil(bh + d + 16 * u) } : { bottom: Math.ceil(bh + d + 16 * u) }),
      rect: () => ({ x: x0, y, w: rowW, h: bh + d }),
      destroy: () => { release(); if (wired) for (const t of ['pointerup', 'pointercancel', 'blur']) root.removeEventListener(t, release); scene.remove(...mobs.filter((m) => m.scene)); },
    };
    return SP;
  }

  CH15.space = space;
  CH15.stepper = stepper;
  root.CH15 = CH15;
})(typeof window !== 'undefined' ? window : globalThis);

