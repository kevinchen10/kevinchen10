// "Central Angles and Arcs": colors, the world coordinates every beat shares, the pure maths of the sinking rainbow, and
// the drawings of this lesson alone: the rainbow over its horizon (three white and gray bands, the gray sun, the hidden
// parts of the circles) and the theater outline of the teaser. World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const E_ = root.E || {};
  const { PathMob, Dot } = E_;
  const RAD = Math.PI / 180;
  const F = {};
  const K = F.K = {
    text: '#FFFFFF', muted: '#888888', light: '#BBBBBB',
    lav: '#C08CE8',      // the central angle in focus (∠AOB, ∠COD, the angle at B in the your turn, the rainbow's angle)
    teal: '#5CD0B3',     // the minor arc it cuts off (arc AB, arcs UL and RE, the rainbow we can see; arc AC in drag-c)
    violet: '#8C93F5',   // the major arc (arc ACB; the hidden part of the rainbow's circle); captions say "violet"
    pink: '#EE8FC6',     // the chords (AB, CD; UL, RE); arc CB in drag-c, while no chord is on screen
    gold: '#F0AC5F',     // the radii of the proofs (OA, OB, OC, OD)
  };
  const polar = F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.P3 = (deg) => polar([0, 0], 3, deg);                     // the point of circle O (r = 3) in that direction
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.norm = (d) => ((d % 360) + 360) % 360;
  F.degOf = (p, c = [0, 0]) => F.norm(Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD);
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // the arc swept counterclockwise from angle a to angle b, in [0, 360)
  F.ccw = (a, b) => F.norm(b - a);
  // a chord of a circle of radius r whose minor arc measures m degrees: 2r sin(m / 2)
  F.chord = (r, m) => 2 * r * Math.sin(m / 2 * RAD);

  // ------------------------------------------------------------ the rainbow's circle, its center `depth` below the horizon
  // A circle of radius r with its center at (0, -depth) meets the horizon y = 0 where sin(a) = depth / r: the part above
  // runs from a to 180 - a, so we see 180 - 2a degrees of it. Since cos(visible / 2) = depth / r, the visible arc is
  // 2 arccos(depth / r) and the hidden arc 360 minus that. At depth 0 it is a semicircle, 180°.
  F.rise = (depth, r) => (depth >= r ? 90 : Math.asin(Math.max(-1, Math.min(1, depth / r))) / RAD);
  F.visible = (depth, r) => (depth >= r ? 0 : 2 * Math.acos(Math.max(-1, Math.min(1, depth / r))) / RAD);
  F.hidden = (depth, r) => 360 - F.visible(depth, r);

  // ------------------------------------------------------------ the world
  F.W = {
    R: 3,
    // the rainbow: three bands with one center, outer first; the sun on the horizon, then higher (not to scale)
    BOW: { BOX: [-6, -4.2, 6, 4.2], LOW: [-6, -7.6, 6, 4.4], RADII: [3.6, 3.3, 3.0], COLORS: [K.text, K.light, K.muted],
      SUN: -5.3, SUN_UP: 1.6, DEEP: 1.8, MAX: 3.2, SNAP: 1 / 32, SUN_R: 0.26 },
    // circle O: A at 30°, B at 150°, so ∡AOB = 120° and arc AB is the top arc; C at 240° on the major arc (off the middle,
    // where the major arc's label goes); O's name below the center (O_DIR)
    CIRC: { BOX: [-4.2, -3.8, 4.2, 3.8], A: 30, B: 150, C: 240, O_DIR: 270, FROM: 40, TO: 200, SNAP: 5, SEMI: 210, SMALL: 70, BIG: 175 },
    // C on arc AB: it rides from 35° to 145°, starting at 70°
    ADD: { C: 70, FROM: 35, TO: 145 },
    // two chords of length 3: arcs of 60° each. C is not opposite A (nor D opposite B), so ∠AOB and ∠COD are not vertical
    // angles; O's name sits in the widest gap between the four radii (290° round to 100°). In chords-slide C rides to SLIDE
    // and back, D 60° ahead of it, clear of A and B.
    CH: { A: 100, B: 160, C: 230, D: 290, O_DIR: 15, SLIDE: 10 },
    // your turn, 1 unit = 2 of the problem's units: BU = 4 is 2 units, UR = 2 is 1, BR = 6 is 3
    YT: { B: [0, 0], R1: 2, R2: 3, U: 60, L: 120, SCALE: 2, BOX: [-3.6, -3.4, 3.6, 3.6] },
    // the teaser: a theater seen from above (not to scale)
    TEASE: { BOX: [-4.8, -4.8, 4.8, 3.6], ROOM: [-4.2, -4.3, 4.2, 3.0], L: [-2.314, 2.758], H: [2.314, 2.758], P: [0, -3.6] },
  };

  const at0 = (p) => (typeof p === 'function' ? p() : p);
  const arcPts = F.arcPts = (c, r, from, to, step = 2) => {
    const n = Math.max(2, Math.ceil(Math.abs(to - from) / step));
    return Array.from({ length: n + 1 }, (_, i) => polar(c, r, from + (to - from) * i / n));
  };

  // ------------------------------------------------------------ the rainbow
  // S.depth (a number or a function) is how far the circles' common center sits below the horizon; S.sunY the sun's
  // height. Every piece re-reads them each frame, so a tween or a handle moves the whole picture.
  F.bow = (ctx, S) => {
    if (!PathMob) return null;
    const B = F.W.BOW, st = {};
    const depth = () => Math.max(0, at0(S.depth) || 0);
    const C = () => [0, -depth()];
    const w = ctx.narrow ? 3 : 4;
    st.horizon = new PathMob([[B.BOX[0], 0], [B.BOX[2], 0]], { stroke: K.muted, width: 2, z: 6 });
    st.bands = B.RADII.map((r, i) => {
      const m = new PathMob(arcPts([0, 0], r, 0, 180), { stroke: B.COLORS[i], width: w, cap: 'round', z: 8 + i });
      m.addUpdater(() => { const a = F.rise(depth(), r); m.pts = a >= 90 ? [[0, 0], [0, 0]] : arcPts(C(), r, a, 180 - a); });
      return m;
    });
    st.hidden = B.RADII.map((r) => {
      const m = new PathMob(arcPts([0, 0], r, 180, 360), { stroke: K.muted, width: 1.5, dash: '6 6', z: 5 });
      m.addUpdater(() => { const a = F.rise(depth(), r); m.pts = arcPts(C(), r, 180 - a, 360 + a); });
      return m;
    });
    st.center = new Dot([0, 0], { r: 4, style: { fill: K.muted, stroke: 'none' }, z: 12 });
    st.center.addUpdater((m) => { m.p = C(); });
    // the sun: a gray disk with eight short rays, all in world units so it keeps its size beside the rainbow
    const sunAt = () => [B.SUN, at0(S.sunY) || 0];
    st.sunDisk = new PathMob(arcPts([0, 0], B.SUN_R, 0, 360, 15), { closed: true, stroke: K.muted, width: 1.5, z: 6, style: { fill: K.muted, fillOpacity: 0.9 } });
    st.sunDisk.addUpdater((m) => { m.pts = arcPts(sunAt(), B.SUN_R, 0, 360, 15); });
    st.rays = Array.from({ length: 8 }, (_, k) => {
      const m = new PathMob([[0, 0], [0, 0]], { stroke: K.muted, width: 1.5, cap: 'round', z: 6 });
      m.addUpdater(() => { const s = sunAt(); m.pts = [polar(s, B.SUN_R + 0.12, 45 * k), polar(s, B.SUN_R + 0.34, 45 * k)]; });
      return m;
    });
    st.sun = [st.sunDisk, ...st.rays];
    // the outer band's two arcs, highlighted (the visible minor arc teal, the hidden major arc violet dashed), the two
    // radii from the center to where the outer band meets the horizon, and their crossing points
    const R0 = B.RADII[0];
    const ends = () => { const a = F.rise(depth(), R0); return [polar(C(), R0, a), polar(C(), R0, 180 - a)]; };
    st.ends = ends;
    st.vis = new PathMob(arcPts([0, 0], R0, 0, 180), { stroke: K.teal, width: w + 1.5, cap: 'round', z: 13 });
    st.vis.addUpdater((m) => { const a = F.rise(depth(), R0); m.pts = arcPts(C(), R0, a, 180 - a); });
    st.hid = new PathMob(arcPts([0, 0], R0, 180, 360), { stroke: K.violet, width: 3, dash: '9 6', z: 13 });
    st.hid.addUpdater((m) => { const a = F.rise(depth(), R0); m.pts = arcPts(C(), R0, 180 - a, 360 + a); });
    st.radii = [0, 1].map((k) => {
      const m = new PathMob([[0, 0], [1, 0]], { stroke: K.muted, width: 1.5, z: 11 });
      m.addUpdater(() => { m.pts = [C(), ends()[k]]; });
      return m;
    });
    st.visDeg = () => F.visible(depth(), R0);
    st.hidDeg = () => F.hidden(depth(), R0);
    st.C = C;
    st.depth = depth;
    st.R0 = R0;
    return st;
  };

  root.FIG = F;
  if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
