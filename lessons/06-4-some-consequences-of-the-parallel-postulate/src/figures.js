// World constants and small drawings for "Some Consequences of the Parallel Postulate": the Earth with two lines of sunlight
// (Alexandria and Syene), the two pictures of the converse (vertical angles, and two separate equal angles), the crossing of the
// proof and of the corollaries, the four-sided figure CHIN, the takeaway icons and the teaser's coast and ship.
// Everything is stroke-only and new: white 2 px line art, muted gray for idle marks and notes.
// Colors: transversals lavender, ∠1, ∠2 (and the proof's ∠3) gold, alternate interior pairs pink, same-side interior pairs
// periwinkle, miles teal.
(function (root) {
  const { PathMob, Dot } = E;
  const RAD = Math.PI / 180;
  const K = {
    white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd',
    lav: '#c08ce8', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5', teal: '#5cd0b3',
  };
  const F = { K, RAD };
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  F.polar = polar;

  // ---------------------------------------------------------------- the Earth
  // The center O is the origin and the radius 4. Syene sits at the top (heading 90). Alexandria is drawn 20 degrees from it
  // (heading 110) so the angles can be seen and labeled; the real angle, 7.5 degrees, stays in the numbers, and a gray
  // "not to scale" note is on screen. The scale drawing (heading 97.5) comes back at the end.
  F.EARTH = {
    O: [0, 0], R: 4, S: 90, A: 110, A_TRUE: 97.5,
    // the top of the two lines of sunlight: higher on a phone, where the frame is narrow and the labels are large next to it,
    // so the lines' names keep clear of the city names and the miles below them
    top: (narrow) => (narrow ? 7.0 : 6.5),
    // the cities and lines (the top of the Earth): the lower half of the Earth leaves the frame
    cityBox: (narrow) => (narrow ? [-3.4, -0.9, 3.4, 8.3] : [-4.6, -0.9, 4.6, 7.8]),
    // the whole Earth, with room under it for a row of words
    wholeBox: (narrow) => (narrow ? [-4.4, -4.6, 4.4, 4.9] : [-5.5, -4.6, 5.5, 4.9]),
    resolveBox: (narrow) => (narrow ? [-4.4, -6.4, 4.4, 4.9] : [-6, -6.2, 6, 4.9]),
    sun: (narrow) => [-0.684, narrow ? 7.7 : 7.2],
  };
  F.city = (deg) => polar(F.EARTH.O, F.EARTH.R, deg);
  F.circle = (c, r, o = {}) => new PathMob(Array.from({ length: 121 }, (_, i) => polar(c, r, 90 + i * 3)), Object.assign({ stroke: K.white, width: 2, z: 6, closed: true }, o));
  // an arc of the circle from heading a to heading b (counterclockwise)
  F.arc = (c, r, a, b, o = {}) => {
    const n = Math.max(2, Math.ceil(Math.abs(b - a) / 2));
    return new PathMob(Array.from({ length: n + 1 }, (_, i) => polar(c, r, a + (b - a) * i / n)), Object.assign({ stroke: K.teal, width: 3.5, z: 7, cap: 'round' }, o));
  };
  // the sun: a small circle with eight short rays
  F.sun = (at, r = 0.28) => {
    const disc = F.circle(at, r, { width: 2, z: 6 });
    const rays = Array.from({ length: 8 }, (_, i) => new PathMob([polar(at, r + 0.1, i * 45 + 22.5), polar(at, r + 0.3, i * 45 + 22.5)], { stroke: K.white, width: 2, z: 6, cap: 'round' }));
    return { disc, rays, mobs: [disc, ...rays] };
  };
  // the miles from Syene to Alexandria are 1/48 of the way around: 7.5 degrees of 360
  F.PARTS = 360 / 7.5;              // 48
  F.MILES = 500;
  F.AROUND = F.PARTS * F.MILES;     // 24,000

  // ---------------------------------------------------------------- the converse pictures
  // two lines crossing at the origin, 40 degrees apart: the vertical angles are the two 40-degree angles
  F.VERT = { h1: 20, h2: -20, box: [-6, -2.6, 6, 2.6], narrowBox: [-3.6, -2.6, 3.6, 2.6] };
  // two separate 40-degree angles: one opens to the right, one opens toward heading 120
  F.TRAP = (narrow) => (narrow
    ? [{ V: [-2.7, -1.0], a: 0, r: 2.4 }, { V: [1.9, -0.6], a: 100, r: 2.2 }]
    : [{ V: [-3.5, -0.6], a: 0, r: 3 }, { V: [3, -0.8], a: 100, r: 2.6 }]);

  // ---------------------------------------------------------------- the crossing (the proof and the corollaries)
  // P (the proof) or the crossing with a on l1 (y = 1.6); Q or the crossing with r on l2 (y = -1.6); the transversal heads 65 degrees
  F.A = [0.746, 1.6];
  F.B = [-0.746, -1.6];
  F.T = 65;
  // the proof's line l3 through P: on a laptop it heads -8 degrees (passing under l1's name, which is at the right end),
  // on a phone 8 degrees (l1's name is at the left end there)
  F.l3 = (narrow) => (narrow ? 8 : -8);
  F.crossBox = (narrow) => (narrow ? [-3.6, -4.0, 3.6, 3.4] : [-6.5, -3.4, 6.5, 3.4]);

  // ---------------------------------------------------------------- CHIN
  // H at the origin, HI along the x axis; CN ∥ HI. ∡C = 73, ∡H = 107, ∡I = 75, ∡N = 105 (x = 12)
  F.CHIN = (() => {
    const H = [0, 0], I = [6, 0];
    const C = polar(H, 3 / Math.sin(107 * RAD), 107);           // (-0.917, 3)
    const N = polar(I, 3 / Math.sin(105 * RAD), 105);           // (5.196, 3)
    const far = CH6.meet(C, H, N, I);                           // where lines CH and NI meet, far below
    return { C, H, I, N, far, box: [-2.4, -1.5, 7.6, 4.4], narrowBox: [-2, -1.6, 7, 4.6] };
  })();
  F.chinX = 12;
  F.chinAngles = (x) => ({ C: 6 * x + 1, H: 9 * x - 1, I: 5 * (x + 3) });

  // ---------------------------------------------------------------- the teaser: a coast and a ship
  F.COAST = { box: [-6, -3, 6, 3], narrowBox: [-3.6, -3, 3.6, 3] };
  // point i (0..40, top to bottom) of the coastline
  F.coastPt = (narrow, i) => [(narrow ? -2.2 : -3.6) + 0.45 * Math.sin(i * 0.7) + 0.25 * Math.sin(i * 1.9 + 1), 3 - i * 0.15];
  F.coast = (narrow) => new PathMob(Array.from({ length: 41 }, (_, i) => F.coastPt(narrow, i)), { stroke: K.white, width: 2, z: 6, cap: 'round', join: 'round' });
  F.ship = (at, s = 1) => {
    const [x, y] = at;
    const hull = new PathMob([[x - 0.7 * s, y], [x + 0.7 * s, y], [x + 0.45 * s, y - 0.35 * s], [x - 0.45 * s, y - 0.35 * s]], { stroke: K.white, width: 2, z: 6, closed: true, join: 'round' });
    const mast = new PathMob([[x, y], [x, y + 1.1 * s]], { stroke: K.white, width: 2, z: 6, cap: 'round' });
    const sail = new PathMob([[x + 0.08 * s, y + 1.05 * s], [x + 0.08 * s, y + 0.2 * s], [x + 0.6 * s, y + 0.2 * s]], { stroke: K.white, width: 2, z: 6, closed: true, join: 'round' });
    return [hull, mast, sail];
  };

  // ---------------------------------------------------------------- the takeaway icons (hud px, inside box [x, y, w, h])
  F.icon = (box, kind) => {
    const [x, y, w, h] = box, s = { space: 'hud', width: 1.6, z: 31 };
    const L = (a, b, o = {}) => new PathMob([a, b], Object.assign({ stroke: K.white }, s, o));
    const arcPx = (c, r, a0, a1, color) => new PathMob(Array.from({ length: 9 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 8) * RAD; return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]; }), Object.assign({}, s, { stroke: color, width: 2 }));
    const ty = y + 6, by = y + h - 6;
    // the transversal runs from (x + 12, by + 5) to (x + w - 12, ty - 5); it crosses the two lines at P1 (top) and P2 (bottom)
    const t0 = [x + 12, by + 5], t1 = [x + w - 12, ty - 5];
    const at = (yy) => [t0[0] + (t1[0] - t0[0]) * (t0[1] - yy) / (t0[1] - t1[1]), yy];
    const P1 = at(ty), P2 = at(by);
    const th = Math.atan2(t0[1] - t1[1], t1[0] - t0[0]) / RAD;   // the transversal's heading on screen (y up)
    const two = () => [L([x, ty], [x + w, ty]), L([x, by], [x + w, by]), L([t0[0], t0[1]], [t1[0], t1[1]], { stroke: K.lav })];
    if (kind === 'conv') {
      // two arrows, one each way
      const a1 = [L([x + 4, y + 9], [x + w - 4, y + 9]), L([x + w - 10, y + 4], [x + w - 4, y + 9]), L([x + w - 10, y + 14], [x + w - 4, y + 9])];
      const a2 = [L([x + w - 4, y + h - 9], [x + 4, y + h - 9]), L([x + 10, y + h - 14], [x + 4, y + h - 9]), L([x + 10, y + h - 4], [x + 4, y + h - 9])];
      return [...a1, ...a2];
    }
    if (kind === 'corr') return [...two(), arcPx(P1, 8, 0, th, K.gold), arcPx(P2, 8, 0, th, K.gold)];
    if (kind === 'alt') return [...two(), arcPx(P1, 8, 180 + th, 360, K.pink), arcPx(P2, 8, th, 180, K.pink)];
    if (kind === 'same') return [...two(), arcPx(P1, 8, 180 + th, 360, K.peri), arcPx(P2, 8, 0, th, K.peri)];
    if (kind === 'perp') {
      const cx = x + w / 2, k = 6;
      return [L([x, ty], [x + w, ty]), L([x, by], [x + w, by]), L([cx, y - 2], [cx, y + h + 2], { stroke: K.lav }),
        new PathMob([[cx + k, ty], [cx + k, ty + k], [cx, ty + k]], Object.assign({}, s, { stroke: K.white })),
        new PathMob([[cx + k, by], [cx + k, by - k], [cx, by - k]], Object.assign({}, s, { stroke: K.white }))];
    }
    return [];
  };

  // a right-angle square at corner V between directions d1 and d2 (degrees), k world units on a side
  F.square = (V, d1, d2, k, o = {}) => {
    const u = [Math.cos(d1 * RAD), Math.sin(d1 * RAD)], v = [Math.cos(d2 * RAD), Math.sin(d2 * RAD)];
    const A = [V[0] + k * u[0], V[1] + k * u[1]], C = [V[0] + k * v[0], V[1] + k * v[1]];
    return new PathMob([A, [A[0] + k * v[0], A[1] + k * v[1]], C], Object.assign({ stroke: K.white, width: 2, z: 9, join: 'miter' }, o));
  };
  F.dot = (p, o = {}) => new Dot(p, Object.assign({ r: 4.5, z: 13 }, o));

  root.FIG = F;
})(window);
