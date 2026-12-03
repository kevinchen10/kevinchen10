// Line art for "Polygons": the Earth with a small dish, the Moon with a tiny mirror, and the beam between them.
// Everything is stroke-only, drawn in world units (y up); the shapes are new drawings.
(function (root) {
  const { Poly, Line, Dot } = E;
  const K = { text: '#ffffff', muted: '#888888', faint: '#444444' };
  const circle = (c, r, n = 56) => Array.from({ length: n }, (_, k) => [c[0] + r * Math.cos(2 * Math.PI * k / n), c[1] + r * Math.sin(2 * Math.PI * k / n)]);
  const ap = (c, v) => [c[0] + v[0], c[1] + v[1]];

  // the Earth: a circle with two loose coastlines
  function earth(c, r) {
    const body = Poly(circle(c, r), { closed: true, stroke: K.text, width: 2, z: 6 });
    const coast1 = Poly([[-0.62, 0.52], [-0.42, 0.7], [-0.2, 0.55], [-0.28, 0.3], [-0.05, 0.12], [-0.12, -0.2]].map((v) => ap(c, [v[0] * r, v[1] * r])), { stroke: K.muted, width: 1.4, z: 5 });
    const coast2 = Poly([[0.3, 0.68], [0.5, 0.45], [0.42, 0.2], [0.62, -0.05], [0.4, -0.35], [0.2, -0.5]].map((v) => ap(c, [v[0] * r, v[1] * r])), { stroke: K.muted, width: 1.4, z: 5 });
    return { body, coasts: [coast1, coast2], mobs: [body, coast1, coast2] };
  }
  // a small reflector dish on a post, sitting on the Earth's surface at `p`, opening toward the direction `deg`
  function dish(p, deg, s = 0.55) {
    const a = deg * Math.PI / 180, ux = [Math.cos(a), Math.sin(a)], nx = [-Math.sin(a), Math.cos(a)];
    const pt = (u, v) => [p[0] + s * (u * ux[0] + v * nx[0]), p[1] + s * (u * ux[1] + v * nx[1])];
    const bowl = Poly([pt(0.55, -0.9), pt(0.15, -0.55), pt(0, 0), pt(0.15, 0.55), pt(0.55, 0.9)], { stroke: K.text, width: 2, z: 9 });
    const post = Line(pt(0, 0), pt(-0.7, 0), { stroke: K.text, width: 2, z: 9 });
    return { bowl, post, mobs: [bowl, post], tip: pt(0.55, 0) };
  }
  // the Moon: a smaller circle with two craters
  function moon(c, r) {
    const body = Poly(circle(c, r, 40), { closed: true, stroke: K.text, width: 2, z: 6 });
    const c1 = Poly(circle(ap(c, [r * 0.25, r * 0.3]), r * 0.2, 16), { closed: true, stroke: K.muted, width: 1.2, z: 5 });
    const c2 = Poly(circle(ap(c, [r * 0.3, -r * 0.35]), r * 0.12, 14), { closed: true, stroke: K.muted, width: 1.2, z: 5 });
    return { body, craters: [c1, c2], mobs: [body, c1, c2] };
  }
  // a tiny mirror on the Moon's near edge at `p`, a short bar turned to face the Earth
  const mirror = (p, h = 0.32) => Line([p[0] + 0.05, p[1] - h], [p[0] - 0.02, p[1] + h], { stroke: K.text, width: 3, z: 9 });

  root.FIG = { earth, dish, moon, mirror, circle, K };
})(window);
