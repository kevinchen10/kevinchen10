// World constants and small drawings for "More on Distance": the coast with the ship S, the straight shore ℓ with the
// foot A and the sliding point B, the island of the course's opening lesson, triangle COR, two parallel lines with their
// perpendicular segments, lines ℓ, m and n with a centimeter scale, the takeaway icons and the teaser's survey marker.
// Everything is stroke-only and new: white 2 px line art, muted gray for idle marks and notes.
// Colors: perpendicular segments gold; ∠B of triangle SAB periwinkle; alternate interior pairs pink; the diagonal AD (a
// transversal) lavender; lengths and distances teal.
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
  F.len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.heading = (p, q) => Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD;
  // a number to two decimals at most, without trailing zeros (4.39, 3, 2.5)
  F.num = (v, d = 2) => String(Number(v.toFixed(d)));

  // ---------------------------------------------------------------- the coast and the ship
  // S, the ship (a point at sea). The coast: 12 points from (-7, -1.5) to (7, -0.5), with bays; the piece from
  // (-1.4, -1) to (3.4, -0.4) under the ship is straight (the hook's resolution measures from it).
  F.S = [0.8, 3];
  F.COAST = [[-7, -1.5], [-6.1, -0.7], [-5.2, -1.2], [-4.3, -0.5], [-3.3, -1.1], [-2.4, -0.6], [-1.4, -1.0], [3.4, -0.4], [4.3, -1.0], [5.2, -0.6], [6.1, -1.3], [7, -0.5]];
  F.STRETCH = [F.COAST[6], F.COAST[7]];
  // the three sample points of the shore reached from S (how-far): lengths 6.19, 4.57, 5.69
  F.SAMPLES = [F.COAST[3], F.COAST[6], F.COAST[9]];
  F.coastBox = (narrow) => (narrow ? [-2.9, -2.2, 4.5, 4.3] : [-7, -2.2, 7, 4.3]);
  // the 200-mile line: parallel to the straight stretch, LIMIT units out (between the shore and S, which is 3.70 out)
  F.LIMIT = 2;
  // the hull of a small ship whose keel sits at `at`, s world units per unit
  F.ship = (at, s = 1) => {
    const [x, y] = at;
    const hull = new PathMob([[x - 0.7 * s, y + 0.35 * s], [x + 0.7 * s, y + 0.35 * s], [x + 0.45 * s, y], [x - 0.45 * s, y]], { stroke: K.white, width: 2, z: 6, closed: true, join: 'round' });
    const mast = new PathMob([[x, y + 0.35 * s], [x, y + 1.35 * s]], { stroke: K.white, width: 2, z: 6, cap: 'round' });
    const sail = new PathMob([[x + 0.08 * s, y + 1.3 * s], [x + 0.08 * s, y + 0.5 * s], [x + 0.6 * s, y + 0.5 * s]], { stroke: K.white, width: 2, z: 6, closed: true, join: 'round' });
    return [hull, mast, sail];
  };
  // small gray wave strokes on the sea: each a short "~" of three arcs
  F.WAVES = (narrow) => (narrow ? [[-2.2, 2.6], [2.6, 1.6], [-1.4, 0.9], [3.4, 3.4]] : [[-5.6, 2.6], [-3.4, 1.3], [-1.6, 3.4], [3.0, 1.4], [4.8, 3.0], [-5.8, 0.6], [5.9, 0.9]]);
  F.wave = (at, w = 0.7) => new PathMob(Array.from({ length: 13 }, (_, i) => [at[0] - w / 2 + w * i / 12, at[1] + 0.09 * Math.sin(i / 12 * 3 * Math.PI)]), { stroke: K.muted, width: 1.5, z: 4, cap: 'round' });

  // ---------------------------------------------------------------- the straight shore ℓ
  // ℓ is y = 0; A is the foot of the perpendicular from S; B slides along ℓ (start (4, 0)): SA = 3, SB = 4.39, ∡B = 43.2
  F.A = [0.8, 0];
  F.B0 = [4, 0];
  // on a phone ℓ's arrowheads stand well past B on the right and the guess dot's start on the left
  F.shoreBox = (narrow) => (narrow ? [-3, -1.3, 5.2, 4.1] : [-7, -1.3, 7, 4.1]);
  // where the gray guess dot and the slider can go along ℓ (x range), and where the guess dot starts
  F.track = (narrow) => (narrow ? [-2.3, 4.8] : [-6, 6]);
  F.guessStart = (narrow) => (narrow ? -2 : -3);
  // the triangle and its proof, framed beside the table: S, A, B with room for the names
  F.triBox = [-0.6, -0.9, 5, 3.7];

  // ---------------------------------------------------------------- the island of the opening lesson
  // an equilateral island 12 km on a side; the surfer's house at D; his three straight paths to the beaches
  F.ISLAND = (() => {
    const H = 6 * Math.sqrt(3);
    const A = [0, 0], B = [12, 0], C = [6, H], D = [3.356, 2.845];
    const sides = { AB: [A, B], BC: [B, C], CA: [C, A] };
    const foot = (s) => CH6.foot(D, sides[s][0], sides[s][1]);
    const feet = { AB: foot('AB'), BC: foot('BC'), CA: foot('CA') };
    const km = { AB: F.len(D, feet.AB), BC: F.len(D, feet.BC), CA: F.len(D, feet.CA) };
    return { A, B, C, D, H, sides, feet, km, box: [-1, -1.4, 13, 11.2] };
  })();

  // ---------------------------------------------------------------- triangle COR
  // O at the origin, C straight up 3, R along 4; N on CR with ON ⊥ CR: N = (1.44, 1.92), ON = 2.4
  F.COR = (() => {
    const O = [0, 0], C = [0, 3], R = [4, 0];
    const N = CH6.foot(O, C, R);
    return { O, C, R, N, ON: F.len(O, N), box: [-1.2, -0.9, 5.2, 3.8] };
  })();

  // ---------------------------------------------------------------- two parallel lines
  // ℓ₁ is y = 2.5 and ℓ₂ is y = 0; the proof's points A, B (left) and C, D (right)
  F.GAP = 2.5;
  F.PAR = { A: [-2, 2.5], B: [-2, 0], C: [2.5, 2.5], D: [2.5, 0] };
  F.parBox = (narrow) => (narrow ? [-3.6, -0.9, 3.6, 3.4] : [-6.5, -0.9, 6.5, 3.4]);
  F.slideRange = (narrow) => (narrow ? [-3.1, 3.1] : [-5, 5]);
  F.SLIDE_START = -2;

  // ---------------------------------------------------------------- lines ℓ, m and n
  // m is 2 cm above ℓ and n 3 cm below it (one world unit is one centimeter)
  F.MN = { m: 2, n: -3 };
  F.mnBox = (narrow) => (narrow ? [-3.6, -3.9, 3.6, 2.9] : [-6.5, -3.9, 6.5, 2.9]);
  // where the scale stands, where the two measured perpendiculars stand, and where the your-turn perpendicular stands
  F.mnX = (narrow) => (narrow ? { scale: 2.9, up: -1.9, down: -0.6, all: 1.5 } : { scale: 5.2, up: -3.6, down: -1.6, all: 2.2 });

  // ---------------------------------------------------------------- shared drawing helpers
  // a right-angle square at corner V between directions d1 and d2 (degrees), k world units on a side
  F.square = (V, d1, d2, k, o = {}) => {
    const u = [Math.cos(d1 * RAD), Math.sin(d1 * RAD)], v = [Math.cos(d2 * RAD), Math.sin(d2 * RAD)];
    const A = [V[0] + k * u[0], V[1] + k * u[1]], C = [V[0] + k * v[0], V[1] + k * v[1]];
    return new PathMob([A, [A[0] + k * v[0], A[1] + k * v[1]], C], Object.assign({ stroke: K.white, width: 2, z: 9, join: 'miter' }, o));
  };
  F.dot = (p, o = {}) => new Dot(p, Object.assign({ r: 4.5, z: 13 }, o));

  // ---------------------------------------------------------------- the takeaway icons (hud px, inside box [x, y, w, h])
  F.icon = (box, kind) => {
    const [x, y, w, h] = box, s = { space: 'hud', width: 1.6, z: 31 };
    const L = (a, b, o = {}) => new PathMob([a, b], Object.assign({ stroke: K.white }, s, o));
    const sq = (cx, cy, k, up) => new PathMob([[cx + k, cy], [cx + k, cy + (up ? -k : k)], [cx, cy + (up ? -k : k)]], Object.assign({}, s, { stroke: K.white, width: 1.2 }));
    const by = y + h - 4, ty = y + 4;
    if (kind === 'short' || kind === 'point') {
      // a point above a line, the perpendicular in gold (and a slanted segment in gray for "shortest")
      const px = x + w * 0.38, py = ty + 1;
      const out = [L([x, by], [x + w, by]), L([px, py], [px, by], { stroke: K.gold, width: 2 }), sq(px, by, 5, true),
        new PathMob([[px, py], [px, py]], Object.assign({}, s, { stroke: K.white, width: 4.5, cap: 'round' }))];
      if (kind === 'short') out.push(L([px, py], [x + w - 4, by], { stroke: K.muted }));
      else out.push(E.Text('d', { space: 'hud', at: [px + 8, (py + by) / 2], align: 'left', size: 12, color: K.teal, z: 31 }));
      return out;
    }
    if (kind === 'equal' || kind === 'lines') {
      // two parallel lines and gold perpendiculars between them
      const xs = kind === 'equal' ? [x + w * 0.25, x + w * 0.72] : [x + w * 0.5];
      const out = [L([x, ty], [x + w, ty]), L([x, by], [x + w, by])];
      for (const cx of xs) out.push(L([cx, ty], [cx, by], { stroke: K.gold, width: 2 }), sq(cx, by, 5, true));
      if (kind === 'lines') out.push(E.Text('d', { space: 'hud', at: [x + w * 0.5 + 8, (ty + by) / 2], align: 'left', size: 12, color: K.teal, z: 31 }));
      return out;
    }
    return [];
  };

  // ---------------------------------------------------------------- the teaser: a survey marker in a pasture
  // a concrete block (seen a little from above) with a round disk on top marked with a small cross, and tufts of grass
  F.marker = (at, s = 1) => {
    const [x, y] = at, st = { stroke: K.white, width: 2, z: 6, join: 'round', cap: 'round' };
    const block = new PathMob([[x - 1.2 * s, y], [x + 1.2 * s, y], [x + 1.2 * s, y + 1.1 * s], [x - 1.2 * s, y + 1.1 * s]], Object.assign({ closed: true }, st));
    const top = new PathMob([[x - 1.2 * s, y + 1.1 * s], [x - 0.8 * s, y + 1.6 * s], [x + 1.6 * s, y + 1.6 * s], [x + 1.2 * s, y + 1.1 * s]], st);
    const side = new PathMob([[x + 1.2 * s, y], [x + 1.6 * s, y + 0.5 * s], [x + 1.6 * s, y + 1.6 * s]], st);
    const c = [x + 0.2 * s, y + 1.35 * s];
    const disk = new PathMob(Array.from({ length: 41 }, (_, i) => [c[0] + 0.42 * s * Math.cos(i / 40 * 2 * Math.PI), c[1] + 0.15 * s * Math.sin(i / 40 * 2 * Math.PI)]), Object.assign({}, st, { stroke: K.gold, closed: true }));
    const cross = [new PathMob([[c[0] - 0.14 * s, c[1]], [c[0] + 0.14 * s, c[1]]], Object.assign({}, st, { stroke: K.gold, width: 1.5 })),
      new PathMob([[c[0], c[1] - 0.06 * s], [c[0], c[1] + 0.06 * s]], Object.assign({}, st, { stroke: K.gold, width: 1.5 }))];
    const ground = new PathMob([[x - 4 * s, y], [x + 4.4 * s, y]], Object.assign({}, st, { stroke: K.muted, width: 1.5 }));
    const tufts = [-3.4, -2.2, 2.4, 3.6].map((gx) => new PathMob([[x + (gx - 0.25) * s, y + 0.35 * s], [x + gx * s, y], [x + (gx + 0.05) * s, y + 0.45 * s], [x + gx * s, y], [x + (gx + 0.3) * s, y + 0.3 * s]], Object.assign({}, st, { stroke: K.muted, width: 1.5 })));
    return { block: [ground, block, top, side], disk: [disk, ...cross], tufts };
  };

  root.FIG = F;
})(window);
