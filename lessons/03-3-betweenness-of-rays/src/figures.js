// Line art for this lesson, as pure point lists (y up, world units): the Earth seen from above the pole, the sun,
// and the early car on its ramp. The lesson turns them into mobs.
(function (root) {
  const RAD = Math.PI / 180;
  const rot = (p, deg, c = [0, 0]) => {
    const a = deg * RAD, x = p[0] - c[0], y = p[1] - c[1];
    return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
  };
  const circle = (c, r, n = 72) => Array.from({ length: n }, (_, i) => [c[0] + r * Math.cos(2 * Math.PI * i / n), c[1] + r * Math.sin(2 * Math.PI * i / n)]);

  // three loose coastlines inside an Earth disk of radius 2.4 (closed outlines)
  const LAND = [
    { c: [0.95, 0.75], R: 0.62, ph: 0.4 },
    { c: [-1.0, 0.15], R: 0.78, ph: 2.1 },
    { c: [0.25, -1.2], R: 0.55, ph: 4.0 },
  ];
  const land = () => LAND.map(({ c, R, ph }) => Array.from({ length: 22 }, (_, i) => {
    const t = 2 * Math.PI * i / 22, r = R * (1 + 0.32 * Math.sin(3 * t + ph) + 0.18 * Math.cos(5 * t + 2 * ph));
    return [Math.round((c[0] + r * Math.cos(t)) * 1000) / 1000, Math.round((c[1] + r * Math.sin(t)) * 1000) / 1000];
  }));

  // a small sun: a disk outline and eight short rays, `r` world units across
  const sun = (c, r) => ({
    disk: circle(c, r, 28),
    rays: Array.from({ length: 8 }, (_, i) => { const a = i * 45; return [[c[0] + 1.45 * r * Math.cos(a * RAD), c[1] + 1.45 * r * Math.sin(a * RAD)], [c[0] + 1.95 * r * Math.cos(a * RAD), c[1] + 1.95 * r * Math.sin(a * RAD)]]; }),
  });

  // the early car: a boxy open body on two tall spoked wheels. State { p, ang, roll } puts the point under the car's middle
  // on the ramp at p, tilted by ang degrees; s is the size of one car unit in world units. Returns { body, wheels, spokes } as point lists.
  function car({ p, ang, roll = 0 }, s) {
    const T = (q) => { const r = rot([q[0] * s, q[1] * s], ang); return [p[0] + r[0], p[1] + r[1]]; };
    const L = (pts) => pts.map(T);
    const wheel = (cx) => ({ ring: L(circle([cx, 0.5], 0.5, 24)), spokes: [0, 60, 120].map((d) => L([[cx + 0.5 * Math.cos((d + roll) * RAD), 0.5 + 0.5 * Math.sin((d + roll) * RAD)], [cx - 0.5 * Math.cos((d + roll) * RAD), 0.5 - 0.5 * Math.sin((d + roll) * RAD)]])) });
    return {
      body: [
        L([[-1, 0.62], [1, 0.62], [1, 0.95], [-1, 0.95]]),                  // chassis, closed
        L([[0.25, 0.95], [1, 0.95], [1, 1.35], [0.25, 1.35]]),              // bonnet, closed
        L([[-0.95, 0.95], [-0.95, 1.55], [-0.35, 1.55]]),                   // seat back, open
        L([[-0.95, 1.2], [0.1, 1.2]]),                                      // seat
        L([[0.1, 1.35], [0.1, 1.75]]),                                      // windscreen
        L([[0.18, 1.35], [0.02, 1.62]]),                                    // steering column
      ],
      closed: [true, true, false, false, false, false],
      wheels: [wheel(-0.6), wheel(0.6)],
    };
  }

  root.FIG = { rot, circle, land, sun, car };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.FIG;
})(typeof window !== 'undefined' ? window : globalThis);
