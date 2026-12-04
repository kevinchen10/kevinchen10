// Line art and live rays for "Rays and Angles". Everything here builds mobs; the beats add and animate them.
(function (root) {
  const { Line, Poly, Arc, Dot, Label, Text } = E;
  const { EARTH, MOON } = RAYS;
  const RAD = Math.PI / 180;
  // one color per quantity, for the whole lesson
  const K = {
    text: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd',
    ab: '#f0ac5f',      // ray AB, the beam that misses
    ba: '#ee8fc6',      // ray BA
    cat: '#5cd0b3',     // angle CAT and its vertical partner EAR
    tae: '#8c93f5',     // angle TAE and its vertical partner RAC
    word: '#c08ce8',    // the new words
  };
  const FIG = { K };

  // the world box the camera shows right now, minus a margin in px (what a ray is drawn out to)
  FIG.visBox = (scene, margin = 22) => {
    const i = scene.baseInsets, c = scene.cam;
    const a = c.toWorld([i.left + margin, i.top + margin]), b = c.toWorld([scene.size.w - i.right - margin, scene.size.h - i.bottom - margin]);
    return [a[0], b[1], b[0], a[1]];
  };
  // how far along a heading from a point before leaving a box
  FIG.exit = (from, deg, box) => {
    const dx = Math.cos(deg * RAD), dy = Math.sin(deg * RAD);
    let t = Infinity;
    if (dx > 1e-9) t = Math.min(t, (box[2] - from[0]) / dx); else if (dx < -1e-9) t = Math.min(t, (box[0] - from[0]) / dx);
    if (dy > 1e-9) t = Math.min(t, (box[3] - from[1]) / dy); else if (dy < -1e-9) t = Math.min(t, (box[1] - from[1]) / dy);
    return Math.max(0, t);
  };

  // A ray from a point along a heading (a number or a function), drawn out to the edge of whatever the camera shows,
  // so it always runs off the stage. `off()` shifts it sideways by that many screen px; `reach()` stops it short of the edge.
  FIG.ray = (scene, from, deg, o = {}) => {
    const hd = typeof deg === 'function' ? deg : () => deg;
    const off = o.off || (() => 0);
    const f = typeof from === 'function' ? from : () => from;
    const shifted = () => { const h = hd(), k = off() / scene.cam.s, p = f(); return [p[0] - Math.sin(h * RAD) * k, p[1] + Math.cos(h * RAD) * k]; };
    const tip = () => { const p = shifted(), h = hd(), t = Math.min(FIG.exit(p, h, FIG.visBox(scene, o.margin ?? 24)), o.reach ? o.reach() : Infinity); return [p[0] + t * Math.cos(h * RAD), p[1] + t * Math.sin(h * RAD)]; };
    const line = Line(from, from, { stroke: o.color || K.text, width: o.width ?? 2, z: o.z ?? 8, cap: 'round' });
    if (o.dash) line.style.dash = o.dash;
    line.addUpdater((m) => { m.pts = [shifted(), tip()]; });
    const head = W.chevron(tip, () => [Math.cos(hd() * RAD), Math.sin(hd() * RAD)], { stroke: o.color || K.text, width: o.width ?? 2, z: o.z ?? 8 });
    return { line, head, tip, deg: hd };
  };

  // A whole line, level at height y, with arrowheads at both ends of what the camera shows.
  FIG.line = (scene, y, o = {}) => {
    const ends = () => { const b = FIG.visBox(scene, o.margin ?? 24); return [[b[0], y], [b[2], y]]; };
    const line = Line([0, y], [0, y], { stroke: o.color || K.text, width: o.width ?? 2, z: o.z ?? 6 });
    line.addUpdater((m) => { m.pts = ends(); });
    const heads = [W.chevron(() => ends()[1], [1, 0], { stroke: o.color || K.text, width: o.width ?? 2, z: o.z ?? 6 }), W.chevron(() => ends()[0], [-1, 0], { stroke: o.color || K.text, width: o.width ?? 2, z: o.z ?? 6 })];
    return { line, heads };
  };

  const dot = (p, o = {}) => new Dot(p, { r: o.r ?? 5, style: { fill: o.color || K.text, stroke: 'none' }, z: o.z ?? 15 });
  FIG.dot = dot;
  // a letter beside a dot: dy px up is negative
  FIG.tag = (ctx, p, tex, o = {}) => new Label(tex, { at: p, dx: (o.dx || 0) * ctx.uiScale, dy: (o.dy ?? -22) * ctx.uiScale, size: o.size ?? (ctx.narrow ? 17 : 19), color: o.color || K.text, z: o.z ?? 25 });

  // The Earth, the Moon, the mirror and the laser. Returns the mobs by group; nothing is added to the scene.
  const STARS = [[-9.1, 3.8], [-6.5, 3.5], [-3.6, 3.9], [-1.2, 2.9], [0.6, 4.1], [4.6, 3.8], [7.0, 4.1], [9.7, 1.5], [8.4, -0.9], [9.9, -2.2], [6.7, -2.5], [1.8, -2.3], [-2.4, -2.6], [-5.1, -2.7], [-8.7, -2.5], [-9.3, 2.5], [4.3, 3.1]];
  const COAST = [
    [[-8.1, 0.9], [-7.7, 1.25], [-7.2, 0.85], [-7.35, 0.3], [-7.9, 0.2]],
    [[-6.5, -0.4], [-6.1, -0.9], [-6.4, -1.4], [-7.0, -1.25], [-7.1, -0.7]],
    [[-6.7, 1.15], [-6.25, 1.4], [-6.05, 0.95]],
  ];
  // a closed smooth curve through the control points (Catmull-Rom), so the continents look like land, not polygons
  const smooth = (pts, k = 8) => {
    const n = pts.length, out = [];
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      for (let j = 0; j < k; j++) {
        const t = j / k, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map((a) => 0.5 * ((2 * p1[a]) + (-p0[a] + p2[a]) * t + (2 * p0[a] - 5 * p1[a] + 4 * p2[a] - p3[a]) * t2 + (-p0[a] + 3 * p1[a] - 3 * p2[a] + p3[a]) * t3)));
      }
    }
    return out;
  };
  const CRATERS = [[[3.7, 0.9], 0.35], [[2.2, -0.8], 0.45], [[3.9, -0.95], 0.25], [[2.7, 0.55], 0.2]];
  FIG.moonArt = () => {
    const circle = (c, r, o) => new Arc(c, r, 0, 360, Object.assign({ stroke: K.text, width: 2, n: 96, z: 4 }, o));
    return {
      stars: STARS.map((p) => new Dot(p, { r: 1.8, style: { fill: K.muted, stroke: 'none' }, z: 1 })),
      earth: circle(EARTH.c, EARTH.r),
      coast: COAST.map((pts) => Poly(smooth(pts), { closed: true, stroke: K.muted, width: 1.5, z: 3 })),
      moon: circle(MOON.c, MOON.r),
      craters: CRATERS.map(([c, r]) => circle(c, r, { stroke: K.muted, width: 1.5, n: 40, z: 3 })),
      mirror: Poly([[0.9, -0.15], [1.17, -0.15], [1.17, 0.15], [0.9, 0.15]], { closed: true, stroke: K.text, width: 2, z: 5 }),
      tube: Line([RAYS.A[0] - 0.5, 0], RAYS.A, { stroke: K.text, width: 6, z: 5, cap: 'butt' }),
    };
  };
  FIG.moonList = (a) => [a.stars, a.earth, a.coast, a.moon, a.craters, a.mirror, a.tube].flat();

  // Two lines crossing at A: four rays named C, E, T, R. Rays are fan rays (arrowheads, dots, names).
  FIG.crossing = (scene) => AN.fan(scene, {
    at: [0, 0], name: 'A', nameDeg: 317, len: 4.4,
    rays: ['C', 'E', 'T', 'R'].map((id) => ({ id: id.toLowerCase(), deg: RAYS.CROSS[id], name: id, at: 3.6 })),
  });

  root.FIG = FIG;
})(window);
