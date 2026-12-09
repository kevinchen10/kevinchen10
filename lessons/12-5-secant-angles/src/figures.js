// "Secant Angles": colors, the world coordinates every beat shares, the pure maths of lines through a point and a circle,
// and the drawings of this lesson alone: our own stand-in for a circular woodcut (six triangles at the center, rows of
// smaller gray triangles toward the rim), the small icons of the takeaway, and the sun, moon and earth of the teaser.
// World units, y up; angles in degrees counterclockwise from +x.
(function (root) {
  const E_ = root.E || {};
  const { PathMob, Dot } = E_;
  const RAD = Math.PI / 180;
  const F = {};
  const K = F.K = {
    text: '#FFFFFF', muted: '#888888',
    lav: '#C08CE8',      // the angle in focus (the 60° angle of the hook, ∠APB; ∠FXL in the your turn)
    teal: '#5CD0B3',     // the angle's own arc (the front arc; arc AB, the far arc outside; arc FL)
    pink: '#EE8FC6',     // the second arc (the back arc; arc CD, the vertical angle's arc inside, the near arc outside; arc SA)
  };
  const polar = F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  F.dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
  F.norm = (d) => ((d % 360) + 360) % 360;
  F.degOf = (p, c = [0, 0]) => F.norm(Math.atan2(p[1] - c[1], p[0] - c[0]) / RAD);
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // the arc swept counterclockwise from the direction of p to that of q, about c, in [0, 360)
  F.ccw = (p, q, c = [0, 0]) => F.norm(F.degOf(q, c) - F.degOf(p, c));
  // the angle at v between the rays to p and to q, in [0, 180]
  F.angleAt = (v, p, q) => {
    const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]);
    const d = Math.abs(a - b) / RAD;
    return d > 180 ? 360 - d : d;
  };
  // where the line through p along `heading` crosses the circle (center c, radius r): [] when it misses, else the
  // crossings sorted by t (signed distance from p along the heading)
  F.hits = (c, r, p, heading) => {
    const u = [Math.cos(heading * RAD), Math.sin(heading * RAD)], d = [p[0] - c[0], p[1] - c[1]];
    const b = d[0] * u[0] + d[1] * u[1], cc = d[0] * d[0] + d[1] * d[1] - r * r, disc = b * b - cc;
    if (disc < 0) return [];
    const s = Math.sqrt(disc);
    return [-b - s, -b + s].map((t) => ({ t, p: [p[0] + t * u[0], p[1] + t * u[1]] }));
  };
  // the farther crossing along the heading (the ray from p leaves the circle there; p inside, on or outside the circle)
  F.exit = (c, r, p, heading) => { const h = F.hits(c, r, p, heading); return h.length ? h[1].p : p.slice(); };
  // a secant angle's two arcs, for the vertex v, the side through A at heading hA and the side through B at heading hB
  // (the angle opens counterclockwise from hB to hA) and the circle (c, r): { own, other, inside }. own: the arc inside the
  // angle, from the far crossing B to the far crossing A. other: inside the circle, the vertical angle's arc, from C (behind
  // v on B's line) to D (behind v on A's line); outside, the near arc, from C (near on A's line) to D (near on B's line).
  F.arcs = (c, r, v, hA, hB) => {
    const a = F.hits(c, r, v, hA), b = F.hits(c, r, v, hB), inside = F.dist(v, c) < r;
    const own = F.ccw(b[1].p, a[1].p, c);
    const other = inside ? F.ccw(b[0].p, a[0].p, c) : F.ccw(a[0].p, b[0].p, c);
    return { own, other, inside };
  };

  // ------------------------------------------------------------ the world
  F.W = {
    // the stand-in: circle O (0, 0), radius 3.4; six wing tips on a hexagon of radius 1.6; rows of gray triangles
    // (count, side, radius); the hook's angle has its sides at headings 60° and 120°; its vertex slides down the y-axis
    HOOK: { BOX: [-4.4, -4.2, 4.4, 4.2], R: 3.4, TIP: 1.6, ROWS: [[12, 0.75, 2.15], [24, 0.45, 2.75], [48, 0.25, 3.1], [96, 0.12, 3.3]],
      H1: 60, H2: 120, HALF: 0.5 },
    // inside: circle O, r = 3; two secants through P at headings 120° (line 1: A ahead, D behind) and 60° (line 2: B ahead,
    // C behind), so ∡APB = 60°; P is dragged in the disk 0.5 inside the circle
    IN: { BOX: [-4.2, -3.8, 4.2, 3.8], R: 3, P: [0.8, -0.5], H1: 120, H2: 60, MARGIN: 0.5, SNAP: 0.05, GAP: 0.8,
      // the reminder of an inscribed angle in inside-need: its vertex on the circle at 215°
      GHOST: 215 },
    // outside: the same headings; line 1 crosses at A (far) and C (near), line 2 at B (far) and D (near); P is dragged in a
    // small box below the circle where both lines always cross it twice
    OUT: { BOX: [-4.2, -5.0, 4.2, 3.6], P: [0, -4.2], MARGIN: 0.3, DRAG: [-0.6, -4.6, 0.6, -3.35], SNAP: 0.05, GAP: 0.4 },
    // your turn: circle (center not marked), r = 3; chords FA (heading 20°) and LS (heading 110°) through X
    YT: { BOX: [-4.2, -3.8, 4.2, 3.8], R: 3, X: [0.6, 0.4], FA: 20, LS: 110 },
    // the teaser (not to scale): the sun, the moon and the earth's surface, as the next lesson draws them
    TEASE: { BOX: [-7.6, -3.6, 5, 3.6], SUN: [-5.2, 0], SR: 2, MOON: [0.8, 0], MR: 0.55, EARTH: [10.076, 0], ER: 7 },
  };
  // the hook's vertex at t (0 the center, 1 the bottom of the circle)
  F.hookV = (t) => [0, -F.W.HOOK.R * t];
  // your turn: the chords' ends; F (lower left, behind X) and A on the chord at 20°, S (lower right, behind X) and L on
  // the one at 110°
  F.yt = () => {
    const Y = F.W.YT, c = [0, 0];
    const fa = F.hits(c, Y.R, Y.X, Y.FA), ls = F.hits(c, Y.R, Y.X, Y.LS);
    return { F: fa[0].p, A: fa[1].p, S: ls[0].p, L: ls[1].p };
  };

  const arcPts = F.arcPts = (c, r, from, to, step = 2) => {
    const n = Math.max(2, Math.ceil(Math.abs(to - from) / step));
    return Array.from({ length: n + 1 }, (_, i) => polar(c, r, from + (to - from) * i / n));
  };

  // ------------------------------------------------------------ the stand-in for the woodcut
  // Six white triangles join the center to neighboring wing tips; rows of gray triangles, each row smaller and more
  // numerous, fill in toward the rim, alternately pointing out and in. Returns { ring, center: [6 triangles], rows: [[...]] }.
  F.standIn = (ctx) => {
    if (!PathMob) return null;
    const H = F.W.HOOK, O = [0, 0], st = {};
    const w = ctx.narrow ? 1.8 : 2;
    st.ring = new PathMob(arcPts(O, H.R, 0, 360, 3), { closed: true, stroke: K.text, width: w, z: 5 });
    st.center = [0, 60, 120, 180, 240, 300].map((d) => new PathMob([O, polar(O, H.TIP, d), polar(O, H.TIP, d + 60)], { closed: true, stroke: K.text, width: w, z: 6 }));
    st.rows = H.ROWS.map(([n, side, rad], k) => {
      const row = [];
      const R0 = side / Math.sqrt(3);                 // an equilateral triangle's center to its corners
      for (let i = 0; i < n; i++) {
        const d = (i + (k % 2 ? 0.5 : 0)) * 360 / n, out = i % 2 === 0, c = polar(O, rad, d);
        const tip = out ? d : d + 180;
        const pts = [0, 120, 240].map((a) => polar(c, R0, tip + a));
        row.push(new PathMob(pts, { closed: true, stroke: K.muted, width: n > 40 ? 1 : 1.4, z: 4 }));
      }
      return row;
    });
    st.mobs = [st.ring, ...st.center, ...st.rows.flat()];
    return st;
  };

  // ------------------------------------------------------------ the takeaway's icons
  // a small circle (hud px) with an angle of 60° opening upward, its vertex at the center, on the circle, inside or outside
  F.icon = (box, kind) => {
    const [x, y, w, h] = box, cx = x + w / 2, r = Math.min(w, h) / 2 - 1, cy = y + h / 2 + (kind === 'outside' ? -3 : 0);
    const s = { space: 'hud', width: 1.4, z: 31 };
    const ring = new PathMob(Array.from({ length: 41 }, (_, i) => [cx + r * Math.cos(i * 9 * RAD), cy - r * Math.sin(i * 9 * RAD)]), Object.assign({ stroke: K.text, closed: true }, s));
    const vy = { center: cy, on: cy + r, inside: cy + r * 0.5, outside: cy + r * 1.45 }[kind];
    const V = [cx, vy];
    // each side runs from the vertex until it leaves the circle (screen y down: up is -y)
    const side = (deg) => {
      const u = [Math.cos(deg * RAD), -Math.sin(deg * RAD)], d = [V[0] - cx, V[1] - cy];
      const b = d[0] * u[0] + d[1] * u[1], cc = d[0] * d[0] + d[1] * d[1] - r * r, t = -b + Math.sqrt(Math.max(0, b * b - cc));
      return [V[0] + t * u[0], V[1] + t * u[1]];
    };
    const out = [ring, new PathMob([V, side(60)], Object.assign({}, s, { stroke: K.lav, width: 1.8 })), new PathMob([V, side(120)], Object.assign({}, s, { stroke: K.lav, width: 1.8 }))];
    if (Dot) out.push(new Dot(V, { space: 'hud', r: 2.2, z: 32, style: { fill: K.text, stroke: 'none' } }));
    return out;
  };

  // ------------------------------------------------------------ the teaser: sun, moon, earth and the two shadow lines
  // The lines touching both circles on the same side meet at E beyond the moon; returns the drawing in gray.
  F.tangentFrom = (E, c, r) => {
    const d = F.dist(E, c), th = Math.acos(r / d) / RAD, h = F.degOf(E, c);
    return [polar(c, r, h + th), polar(c, r, h - th)];
  };
  F.teaser = (ctx) => {
    if (!PathMob) return null;
    const T = F.W.TEASE, st = {};
    // the point the two outer shadow lines meet: the circles' outer center of similarity
    const E = [(T.MOON[0] * T.SR - T.SUN[0] * T.MR) / (T.SR - T.MR), 0];
    st.E = E;
    st.sun = new PathMob(arcPts(T.SUN, T.SR, 0, 360, 4), { closed: true, stroke: K.muted, width: 1.5, z: 5 });
    st.moon = new PathMob(arcPts(T.MOON, T.MR, 0, 360, 8), { closed: true, stroke: K.muted, width: 1.5, z: 5 });
    st.earth = new PathMob(arcPts(T.EARTH, T.ER, 150, 210, 2), { stroke: K.muted, width: 1.5, z: 5 });
    const [sa, sc] = F.tangentFrom(E, T.SUN, T.SR), [mb, md] = F.tangentFrom(E, T.MOON, T.MR);
    st.lines = [new PathMob([sa, E], { stroke: K.muted, width: 1.5, z: 6 }), new PathMob([sc, E], { stroke: K.muted, width: 1.5, z: 6 })];
    st.moonPts = [mb, md];
    return st;
  };

  root.FIG = F;
  if (typeof module !== 'undefined') module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
