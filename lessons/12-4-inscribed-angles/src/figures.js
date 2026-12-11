// "Inscribed Angles": colors, the world coordinates every beat shares, the pure maths of angles on a circle, and the
// drawings of this lesson alone: the theater seen from above (room, booth, rows of seats, the screen LH) and the three
// small pictures of where a circle's center can sit against an inscribed angle. World units, y up; angles in degrees
// counterclockwise from +x.
(function (root) {
  const E_ = root.E || {};
  const { PathMob, Dot, Label } = E_;
  const RAD = Math.PI / 180;
  const F = {};
  const K = F.K = {
    text: '#FFFFFF', muted: '#888888',
    lav: '#C08CE8',      // the inscribed angle in focus (∠A; the screen angle at each seat; ∠D in the your turn)
    teal: '#5CD0B3',     // the arc it intercepts (arc BC; arc LH; arc IT)
    violet: '#8C93F5',   // the arc ∠A is inscribed in (arc BAC, in inscribed-in only); later the diameters; captions say "violet"
    pink: '#EE8FC6',     // the central angle on the same arc (∠BOC; ∠R in the your turn)
    gold: '#F0AC5F',     // the radii of the proof (OA, OB)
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
  // the angle at v between the rays to p and to q, in [0, 180]
  F.angleAt = (v, p, q) => {
    const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]);
    const d = Math.abs(a - b) / RAD;
    return d > 180 ? 360 - d : d;
  };
  // the inscribed angle at the point of a circle (center c, radius r) at angle v, its sides through the points at b and c2
  F.inscribed = (c, r, v, b, c2) => F.angleAt(polar(c, r, v), polar(c, r, b), polar(c, r, c2));
  // is p inside the angle at v between the rays to a and b (the angle under 180°)?
  F.inside = (v, a, b, p) => {
    const cr = (u, w) => u[0] * w[1] - u[1] * w[0];
    const va = [a[0] - v[0], a[1] - v[1]], vb = [b[0] - v[0], b[1] - v[1]], vp = [p[0] - v[0], p[1] - v[1]];
    const s = Math.sign(cr(va, vb));
    return Math.sign(cr(va, vp)) === s && Math.sign(cr(vp, vb)) === s;
  };

  // ------------------------------------------------------------ the world
  F.W = {
    R: 3,
    // the theater from above (not to scale): the screen LH at the front, the back row's center seat P under the booth,
    // seat A to the left, closer to the screen; the front seat F. The hidden circle through L, H and P has center (0, 0)
    // and radius 3.6, so arc LH (the top arc) is 80° and every seat on the rest of it sees the screen at 40°.
    TH: { BOX: [-4.8, -4.9, 4.8, 4.4], ROOM: [-4.2, -4.3, 4.2, 3.0], BOOTH: [-0.5, -4.6, 0.5, -4.3], R: 3.6, L: 130, H: 50,
      P: 270, A: 215, F: [0, 1.0], ROWS: [1.0, -0.533, -2.065, -3.6], SEAT_DX: 0.59, SEAT_N: 6, FROM: 165, TO: 375, S: 320, SNAP: 5 },
    // circle O: B at 320°, C at 60°, so arc BC (through 0°) is 100° and ∡BOC = 100°; A rides the big arc from 70° to 310°
    CIRC: { BOX: [-4.2, -3.8, 4.2, 3.8], A: 190, B: 320, C: 60, FROM: 70, TO: 310, SNAP: 5, SAME: [130, 190, 250] },
    // the first case: the center on side AC (a diameter); arc BC is 80°, so ∡A = 40°. In confess A slides to IN (the center
    // inside ∠A), to OUT (outside) and back.
    SIDE: { A: 180, B: 280, C: 0, IN: 140, OUT: 220 },
    // the three small pictures: the center on a side, inside the angle, outside it (A at these angles; B and C as SIDE)
    CASES: { R: 1.8, A: [180, 140, 220], WIDE: [[-4.4, -12], [0, -12], [4.4, -12]], TALL: [[0, -9.8], [0, -14.6], [0, -19.4]],
      WBOX: [-6.6, -14.6, 6.6, -9.8], TBOX: [-2.6, -21.9, 2.6, -7.6] },
    // a semicircle: B slides to 240°, opposite C; A rides the other half from 70° to 230°
    SEMI: { B: 240, FROM: 70, TO: 230 },
    // your turn: center R, arc IT the top arc (140°), D at the bottom
    YT: { R: 3, I: 20, T: 160, D: 270, BOX: [-4.2, -3.8, 4.2, 3.8], NARROW: [-3.5, -3.7, 3.5, 3.9] },
    // the teaser: a 60° angle at the center of a circle of radius 3, its sides symmetric about the vertical
    TEASE: { BOX: [-4.2, -3.8, 4.2, 3.8], R: 3, HALF: 30 },
  };

  const arcPts = F.arcPts = (c, r, from, to, step = 2) => {
    const n = Math.max(2, Math.ceil(Math.abs(to - from) / step));
    return Array.from({ length: n + 1 }, (_, i) => polar(c, r, from + (to - from) * i / n));
  };

  // where the ray from p along `heading` leaves the circle (center c, radius r); p inside or on the circle
  F.exit = (c, r, p, heading) => {
    const u = [Math.cos(heading * RAD), Math.sin(heading * RAD)], d = [p[0] - c[0], p[1] - c[1]];
    const b = d[0] * u[0] + d[1] * u[1], cc = d[0] * d[0] + d[1] * d[1] - r * r;
    const t = -b + Math.sqrt(Math.max(0, b * b - cc));
    return [p[0] + t * u[0], p[1] + t * u[1]];
  };

  // ------------------------------------------------------------ the theater
  // Everything gray but the screen (white). Returns { room, booth, boothLab, seats (rows of short ticks), screen, note }.
  F.theater = (ctx) => {
    if (!PathMob) return null;
    const T = F.W.TH, st = {};
    const [x0, y0, x1, y1] = T.ROOM;
    st.room = new PathMob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.muted, width: 1.5, z: 4 });
    const [b0, c0, b1, c1] = T.BOOTH;
    st.booth = new PathMob([[b0, c0], [b1, c0], [b1, c1], [b0, c1]], { closed: true, stroke: K.muted, width: 1.5, z: 4 });
    st.boothLab = E_.Text('booth', { at: [b1 + 0.25, (c0 + c1) / 2], align: 'left', size: ctx.narrow ? 12 : 14, color: K.muted, z: 18 });
    // rows of seats: short gray strokes, one per seat, centered on x = 0
    st.rows = T.ROWS.map((y) => {
      const row = [];
      for (let k = -T.SEAT_N; k <= T.SEAT_N; k++) {
        const x = k * T.SEAT_DX;
        row.push(new PathMob([[x - 0.17, y], [x + 0.17, y]], { stroke: K.muted, width: 2, cap: 'round', z: 4, opacity: 0.7 }));
      }
      return row;
    });
    st.seats = st.rows.flat();
    const L = polar([0, 0], T.R, T.L), H = polar([0, 0], T.R, T.H);
    st.L = L; st.H = H;
    st.screen = new PathMob([L, H], { stroke: K.text, width: 4, cap: 'round', z: 8 });
    const size = ctx.narrow ? 17 : 19;
    st.nameL = new Label('\\mathrm{L}', { at: [L[0] - 0.4, L[1]], size, color: K.text, z: 18 });
    st.nameH = new Label('\\mathrm{H}', { at: [H[0] + 0.4, H[1]], size, color: K.text, z: 18 });
    // on a phone it sits a little right of center, clear of a seat's angle number when the seat nears L
    st.screenLab = E_.Text('screen', { at: [ctx.narrow ? 0.4 : 0, L[1] - 0.42], size: ctx.narrow ? 12 : 14, color: K.muted, z: 18 });
    st.note = E_.Text('not to scale', { at: [x0, y0 - 0.35], align: 'left', size: ctx.narrow ? 11 : 13, color: K.muted, z: 18 });
    st.base = [st.room, st.booth, st.boothLab, ...st.seats, st.screen, st.nameL, st.nameH, st.screenLab, st.note];
    return st;
  };
  // a lit seat: a white dot and its name
  F.seat = (ctx, p, name, dir = [0, -0.42]) => {
    const at0 = (q) => (typeof q === 'function' ? q() : q);
    const dot = new Dot(at0(p), { r: 5, style: { fill: K.text, stroke: 'none' }, z: 14 });
    if (typeof p === 'function') dot.addUpdater((m) => { m.p = p(); });
    const lab = name ? new Label(`\\mathrm{${name}}`, { at: () => { const q = at0(p); return [q[0] + dir[0], q[1] + dir[1]]; }, size: ctx.narrow ? 17 : 19, color: K.text, z: 18 }) : null;
    return { dot, lab, mobs: [dot, lab].filter(Boolean) };
  };

  // ------------------------------------------------------------ the three cases, small
  // a gray circle with its center dot and an inscribed angle (white sides), center c, radius r, vertex at a, sides to b and cc
  F.caseFig = (ctx, c, r, a, b, cc, text) => {
    const A = polar(c, r, a), B = polar(c, r, b), C = polar(c, r, cc);
    const ring = new PathMob(arcPts(c, r, 0, 360, 4), { closed: true, stroke: K.muted, width: 1.5, z: 5 });
    const wedge = new PathMob([A, B, ...arcPts(c, r, b, cc + (cc < b ? 360 : 0), 4), C], { closed: true, stroke: 'none', width: 0, z: 4, style: { fill: K.lav, fillOpacity: 0.16 } });
    const sides = [new PathMob([A, B], { stroke: K.lav, width: 2, z: 7 }), new PathMob([A, C], { stroke: K.lav, width: 2, z: 7 })];
    const center = new Dot(c, { r: 4, style: { fill: K.text, stroke: 'none' }, z: 9 });
    const lab = E_.Text(text, { at: [c[0], c[1] - r - 0.45], size: ctx.narrow ? 13 : 14, color: K.muted, z: 18 });
    return { ring, wedge, sides, center, lab, mobs: [ring, wedge, ...sides, center, lab] };
  };

  root.FIG = F;
  if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
