// Line art for "The Protractor Postulate": an airliner in side view and a pocket calculator (window.FIG).
// Both are drawn from plain data, so a picture can be moved or rebuilt at will.
(function (root) {
  const { PathMob, Dot } = E;
  const RAD = Math.PI / 180;
  const FIG = {};

  const PLANE = {
    body: [[1.0, 0], [0.86, 0.17], [0.4, 0.23], [-0.7, 0.21], [-1.0, 0.15], [-1.0, 0.0], [-0.5, -0.17], [0.5, -0.19], [0.86, -0.1]],
    fin: [[-0.62, 0.21], [-1.02, 0.66], [-0.86, 0.66], [-0.4, 0.22]],
    wing: [[0.2, -0.02], [-0.35, -0.52], [-0.18, -0.52], [0.42, -0.05]],
    windows: [0.62, 0.44, 0.26, 0.08, -0.1, -0.28, -0.46].map((x) => [x, 0.09]),
  };
  // st = { x, y, tilt (degrees, negative = nose down), sc (half the plane's length, world units) }: change it and the plane follows.
  FIG.plane = (st, o = {}) => {
    const z = o.z ?? 14;
    const place = (p) => {
      const t = st.tilt * RAD, c = Math.cos(t), s = Math.sin(t);
      return [st.x + st.sc * (p[0] * c - p[1] * s), st.y + st.sc * (p[0] * s + p[1] * c)];
    };
    const shape = (pts) => {
      const m = new PathMob(pts.map(place), { closed: true, stroke: '#ffffff', width: 2, z, fill: '#000000', join: 'round' });
      m.addUpdater(() => { m.pts = pts.map(place); });
      return m;
    };
    const mobs = [shape(PLANE.wing), shape(PLANE.fin), shape(PLANE.body)];
    for (const w of PLANE.windows) {
      const d = new Dot(place(w), { r: 1.7, style: { fill: '#ffffff', stroke: 'none' }, z: z + 1 });
      d.addUpdater(() => { d.p = place(w); });
      mobs.push(d);
    }
    return mobs;
  };

  // A calculator centered at `at`: body 4.2 wide and 6 high, a display 3.6 x 1.2, four rows of keys. World units.
  FIG.calculator = (at, o = {}) => {
    const z = o.z ?? 6, [cx, cy] = at;
    const rect = (x0, y0, x1, y1, w = 2, extra = {}) => new PathMob([[cx + x0, cy + y0], [cx + x1, cy + y0], [cx + x1, cy + y1], [cx + x0, cy + y1]],
      Object.assign({ closed: true, stroke: '#ffffff', width: w, z, join: 'round' }, extra));
    const body = rect(-2.1, -3, 2.1, 3, 2.5);
    const display = rect(-1.8, 1.25, 1.8, 2.5, 2);
    const keys = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) {
      const x = -1.5 + c * 1.0, y = 0.55 - r * 0.9;
      keys.push(rect(x - 0.3, y - 0.25, x + 0.3, y + 0.25, 1.5, { stroke: '#888888' }));
    }
    return { body, display, keys, mobs: [body, display, ...keys], displayAt: [cx, cy + 1.875], displayW: 3.6 };
  };

  root.FIG = FIG;
})(window);
