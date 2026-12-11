// Line art and world constants for "Perpendicular Lines": the leaning bell tower on its sandy ground, the car with its rope and
// bumper, the wheel on its axle (drawn at a slant), the proof and construction points, and the takeaway icons.
// Everything is stroke-only and new: white 2 px line art, muted gray for idle marks, sand and compass marks.
// Colors: the tower's angle with the ground gold (and the copied angle PAB), protractor numbers teal, the linear pair at D
// (angles ADP and ADQ) pink, right-angle squares white.
(function (root) {
  const { PathMob, Dot } = E;
  const RAD = Math.PI / 180;
  const K = { white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd', gold: '#f0ac5f', teal: '#5cd0b3', pink: '#ee8fc6' };
  const F = { K, RAD };
  const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
  F.polar = polar;
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  // a small deterministic random sequence (the sand looks the same on every visit)
  const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // ---------------------------------------------------------------- the tower in Pisa
  // P is the foot of the tower; the ground is y = 0. The tower's axis heads 95 degrees (it leans 5 degrees to the left).
  F.P = [0, 0];
  F.LEAN = 95;
  F.TOWER_LEN = 4.4;  // the white segment (and the ray of the explore) that stands for the tower
  F.POSITIONS = [60, 75, 90, 105, 120];
  F.POS_LEN = 4.2;
  F.pisaBox = (narrow) => (narrow ? [-3.8, -1, 3.8, 5.6] : [-6.5, -1, 6.5, 5.6]);
  // the figure once the car has gone: the ground, P and the positions
  F.fanBox = (narrow) => (narrow ? [-3.4, -0.7, 3.4, 4.9] : [-4.6, -0.7, 4.6, 4.9]);
  F.carX = (narrow) => (narrow ? 2.75 : 4.3);

  // sand: small gray specks under the ground line
  F.sand = (x0, x1) => {
    const r = rng(7), out = [];
    for (let x = x0 + 0.1; x < x1 - 0.05; x += 0.22) {
      const n = 1 + Math.floor(r() * 2);
      for (let j = 0; j < n; j++) out.push(new Dot([x + (r() - 0.5) * 0.18, -0.12 - r() * 0.7], { r: 0.9 + r() * 0.7, style: { fill: K.muted, stroke: 'none' }, z: 2 }));
    }
    return out;
  };

  // The tower, in local units: u across (the shaft is 1.1 wide), v up its axis. A tall ground story, six galleries of arches,
  // and a narrower belfry, 4.6 in all. Rings are drawn as shallow arcs bulging upward (a round shaft seen from below).
  // tower.floors[k] lists the mobs of floor k, bottom first, for a floor-by-floor drawing.
  F.tower = (ctx, at, heading) => {
    const w = ctx.narrow ? 1.5 : 1.8, thin = ctx.narrow ? 0.9 : 1.1;
    const R = 0.55, H0 = 0.78, G = 0.5, NG = 6, RB = 0.38, HB = 0.55, CAP = 0.17;
    const top = H0 + NG * G; // 3.78
    const floors = [];
    const ring = (v, r, bulge = 0.05) => Array.from({ length: 13 }, (_, i) => { const u = -r + 2 * r * i / 12; return [u, v + bulge * Math.sqrt(Math.max(0, 1 - (u / r) ** 2))]; });
    const arch = (cx, y0, y1, r) => [[cx - r, y0], [cx - r, y1 - r], ...Array.from({ length: 7 }, (_, i) => { const a = (180 - 180 * i / 6) * RAD; return [cx + r * Math.cos(a), y1 - r + r * Math.sin(a)]; }), [cx + r, y0]];
    // floor 0: the ground story with three tall blind arches
    floors.push([
      { pts: [[-R, 0], [-R, H0]], width: w }, { pts: [[R, 0], [R, H0]], width: w }, { pts: ring(H0, R), width: thin },
      ...[-0.34, 0, 0.34].map((cx) => ({ pts: arch(cx, 0.06, H0 - 0.08, 0.12), width: thin })),
    ]);
    // the galleries: four arches each
    for (let k = 0; k < NG; k++) {
      const y0 = H0 + k * G, y1 = y0 + G;
      floors.push([
        { pts: [[-R, y0], [-R, y1]], width: w }, { pts: [[R, y0], [R, y1]], width: w }, { pts: ring(y1, R), width: thin },
        ...[-0.39, -0.13, 0.13, 0.39].map((cx) => ({ pts: arch(cx, y0 + 0.05, y1 - 0.07, 0.085), width: thin * 0.9 })),
      ]);
    }
    // the belfry and its cap
    floors.push([
      { pts: [[-RB, top], [-RB, top + HB]], width: w }, { pts: [[RB, top], [RB, top + HB]], width: w }, { pts: ring(top + HB, RB, 0.04), width: thin },
      ...[-0.2, 0, 0.2].map((cx) => ({ pts: arch(cx, top + 0.06, top + HB - 0.07, 0.065), width: thin * 0.9 })),
      { pts: [[-RB * 0.8, top + HB + 0.02], [-RB * 0.5, top + HB + CAP], [RB * 0.5, top + HB + CAP], [RB * 0.8, top + HB + 0.02]], width: thin },
    ]);
    const T = { at: at.slice(), heading, height: top + HB + CAP };
    const place = ([u, v]) => {
      const a = (T.heading - 90) * RAD, c = Math.cos(a), s = Math.sin(a);
      return [T.at[0] + u * c - v * s, T.at[1] + u * s + v * c];
    };
    T.place = place;
    T.floors = floors.map((list) => list.map((p) => {
      const m = new PathMob(p.pts.map(place), { stroke: K.white, width: p.width, z: 6, cap: 'round', join: 'round' });
      m.local = p.pts;
      return m;
    }));
    T.mobs = T.floors.flat();
    T.update = () => { for (const m of T.mobs) m.pts = m.local.map(place); };
    // where the rope is tied: the right side of the fifth gallery
    T.ropeAt = () => place([R, H0 + 4 * G + 0.25]);
    return T;
  };

  // A small sedan facing right; `x` is the middle of its body; the rear bumper is a separate piece that can stay behind.
  F.car = (ctx, x) => {
    const w = ctx.narrow ? 1.4 : 1.7;
    const shapes = [
      { pts: [[-0.85, 0.16], [-0.85, 0.42], [-0.55, 0.47], [-0.32, 0.76], [0.3, 0.76], [0.55, 0.47], [0.88, 0.42], [0.88, 0.16]], closed: false },
      { pts: [[-0.27, 0.47], [-0.27, 0.7], [0.0, 0.7], [0.0, 0.47]], closed: true, width: 1 },
      { pts: [[0.06, 0.47], [0.06, 0.7], [0.27, 0.7], [0.45, 0.47]], closed: true, width: 1 },
    ];
    const circle = (cx, cy, r) => Array.from({ length: 20 }, (_, i) => [cx + r * Math.cos(2 * Math.PI * i / 20), cy + r * Math.sin(2 * Math.PI * i / 20)]);
    shapes.push({ pts: circle(-0.5, 0.17, 0.17), closed: true }, { pts: circle(0.52, 0.17, 0.17), closed: true });
    // the body's bottom edge between the wheels
    shapes.push({ pts: [[-0.33, 0.16], [0.35, 0.16]] });
    const C = { x, bx: x, by: 0 };
    const body = shapes.map((s) => { const m = new PathMob(s.pts, { stroke: K.white, width: s.width || w, closed: !!s.closed, z: 7, cap: 'round', join: 'round' }); m.local = s.pts; return m; });
    // the bumper: a short bar across the rear
    const bumper = new PathMob([[0, 0], [0, 0], [0, 0], [0, 0]], { stroke: K.white, width: w, closed: true, z: 7, join: 'round' });
    bumper.local = [[-0.97, 0.15], [-0.85, 0.15], [-0.85, 0.36], [-0.97, 0.36]];
    C.update = () => {
      for (const m of body) m.pts = m.local.map(([u, v]) => [C.x + u, v]);
      bumper.pts = bumper.local.map(([u, v]) => [C.bx + u, C.by + v]);
    };
    C.update();
    C.body = body; C.bumper = bumper;
    C.mobs = [...body, bumper];
    C.hook = () => [C.bx - 0.97, C.by + 0.26];
    return C;
  };

  // the rope: a curve from the tower to the bumper that sags by `sag` world units in the middle
  F.rope = (from, to) => {
    const R = { sag: 0.5 };
    const m = new PathMob([[0, 0], [0, 0]], { stroke: K.white, width: 1.3, z: 5, cap: 'round' });
    m.addUpdater(() => {
      const a = from(), b = to(), pts = [];
      for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - R.sag * 4 * t * (1 - t)]); }
      m.pts = pts;
    });
    R.mob = m;
    return R;
  };

  // ---------------------------------------------------------------- the wheel on its axle
  // The axle is the x axis. The wheel stands in the plane across it, drawn at a slant: depth runs along DEPTH on the page,
  // so a point of the rim at angle a is H + R (cos a * DEPTH + sin a * up).
  F.WHEEL = { H: [0, 0], R: 2.6, DEPTH: [0.36, 0.24], span: [-5.5, 5.5], box: [-6, -3.2, 6, 3.2], narrowBox: [-3.4, -3.3, 3.4, 3.3] };
  F.wheelDir = (a) => { const D = F.WHEEL.DEPTH; return [Math.cos(a * RAD) * D[0], Math.cos(a * RAD) * D[1] + Math.sin(a * RAD)]; };
  F.wheelAt = (a, r = F.WHEEL.R) => { const d = F.wheelDir(a), H = F.WHEEL.H; return [H[0] + r * d[0], H[1] + r * d[1]]; };
  // the wheel: rim, hub and 8 spokes; spin(deg) turns it about the axle
  F.wheel = (ctx) => {
    const w = ctx.narrow ? 1.6 : 2, Wh = F.WHEEL;
    const Wl = { turn: 0 };
    const ell = (r) => Array.from({ length: 49 }, (_, i) => F.wheelAt(i * 7.5, r));
    const rim = new PathMob(ell(Wh.R), { stroke: K.white, width: w, closed: true, z: 6 });
    const rim2 = new PathMob(ell(Wh.R * 0.92), { stroke: K.white, width: 1, closed: true, z: 6 });
    const hub = new PathMob(ell(0.28), { stroke: K.white, width: 1.4, closed: true, z: 7 });
    const ANG = Array.from({ length: 8 }, (_, i) => 22.5 + 45 * i);
    const spokes = ANG.map(() => new PathMob([[0, 0], [0, 0]], { stroke: K.white, width: 1.4, z: 6, cap: 'round' }));
    Wl.spokeAngle = (i) => ANG[i] + Wl.turn;
    Wl.update = () => spokes.forEach((m, i) => { m.pts = [F.wheelAt(Wl.spokeAngle(i), 0.28), F.wheelAt(Wl.spokeAngle(i), Wh.R * 0.92)]; });
    Wl.update();
    Wl.rim = rim; Wl.hub = hub; Wl.spokes = spokes; Wl.rims = [rim, rim2];
    Wl.mobs = [rim, rim2, hub, ...spokes];
    return Wl;
  };
  // a right-angle mark at the hub between the axle (toward +x or -x) and the spoke at angle a, drawn in the slanted view
  F.wheelMark = (a, k = 0.42, o = {}) => {
    const s = F.wheelDir(a), H = F.WHEEL.H, sx = s[0] >= 0 ? -1 : 1;
    const A = [H[0] + sx * k, H[1]], S = [H[0] + k * s[0], H[1] + k * s[1]];
    return new PathMob([A, [A[0] + k * s[0], A[1] + k * s[1]], S], Object.assign({ stroke: K.white, width: 1.6, z: 8, join: 'miter' }, o));
  };
  // the plane that holds every spoke, as a dashed outline seen at a slant
  F.wheelPlane = () => {
    const Wh = F.WHEEL, D = Wh.DEPTH, a = 3.4, b = 2.8;
    const c = (sa, sb) => [Wh.H[0] + sa * a * D[0], Wh.H[1] + sa * a * D[1] + sb * b];
    return new PathMob([c(-1, -1), c(1, -1), c(1, 1), c(-1, 1)], { stroke: K.muted, width: 1.5, closed: true, z: 4, dash: '7 6' });
  };

  // ---------------------------------------------------------------- the point off the line, and the proof
  F.OFF = { P: [0.6, 3], start: -3, box: [-6.5, -1.2, 6.5, 4.2], narrowBox: [-3.9, -1.2, 3.9, 4.2], range: (narrow) => (narrow ? [-3.2, 3.2] : [-5, 5]) };
  // the angle at F between F->P and the right half of the line, in degrees
  F.angleAtF = (x) => Math.atan2(F.OFF.P[1], F.OFF.P[0] - x) / RAD;
  F.PROOF = (() => {
    const P = [0.6, 3], A = [-3, 0], B = [4, 0];
    const ang = Math.atan2(P[1] - A[1], P[0] - A[0]) / RAD;          // 39.8 degrees
    const AP = Math.hypot(P[0] - A[0], P[1] - A[1]);
    const Q = polar(A, AP, -ang);                                     // (0.6, -3)
    return { P, A, B, Q, D: [0.6, 0], ang, AP, box: [-6.5, -3.8, 6.5, 4], narrowBox: [-4.1, -3.8, 4.7, 4] };
  })();
  // the two supposed perpendiculars of "no more than one": through P, meeting the line at D1 and D2
  F.D1 = [-0.6, 0];
  F.D2 = [1.8, 0];

  // ---------------------------------------------------------------- the two constructions
  F.ON = { P: [0, 0], r1: 2, A: [-2, 0], B: [2, 0], r2: 3.2, C: [0, Math.sqrt(3.2 * 3.2 - 4)], box: [-5, -1.2, 5, 3.6], narrowBox: [-3.4, -1.2, 3.4, 3.6] };
  F.OFFC = (() => {
    const P = [0.5, 2.5], r1 = 3.2, h = Math.sqrt(r1 * r1 - 2.5 * 2.5), r2 = 2.8;
    const A = [0.5 - h, 0], B = [0.5 + h, 0], C = [0.5, -Math.sqrt(r2 * r2 - h * h)];
    return { P, r1, A, B, r2, C, box: [-5, -2.8, 5, 3.6], narrowBox: [-2.9, -2.8, 3.9, 3.6] };
  })();
  F.YT = (() => {
    const B = [-3, 0], Y = [4, 0], A = [2, 2.2];
    // through B (on the line): an arc of 1.2 around B, then equal arcs of 2 from where it crosses
    const b1 = [-4.2, 0], b2 = [-1.8, 0], bC = [-3, Math.sqrt(4 - 1.44)];
    // through A (off the line): an arc of 2.8 around A, then equal arcs of 2.4 below the line
    const h = Math.sqrt(2.8 * 2.8 - 2.2 * 2.2), a1 = [2 - h, 0], a2 = [2 + h, 0], aC = [2, -Math.sqrt(2.4 * 2.4 - h * h)];
    return { B, Y, A, b1, b2, bC, a1, a2, aC, box: [-6, -2, 6, 3.6], narrowBox: [-4.5, -2, 5, 3.6] };
  })();

  // a right-angle square at corner V between directions d1 and d2 (degrees), k world units on a side
  F.square = (V, d1, d2, k, o = {}) => {
    const u = [Math.cos(d1 * RAD), Math.sin(d1 * RAD)], v = [Math.cos(d2 * RAD), Math.sin(d2 * RAD)];
    const A = [V[0] + k * u[0], V[1] + k * u[1]], C = [V[0] + k * v[0], V[1] + k * v[1]];
    return new PathMob([A, [A[0] + k * v[0], A[1] + k * v[1]], C], Object.assign({ stroke: K.white, width: 2, z: 9, join: 'miter' }, o));
  };

  // ---------------------------------------------------------------- the takeaway icons (hud px, inside box [x, y, w, h])
  F.icon = (box, kind) => {
    const [x, y, w, h] = box, s = { space: 'hud', width: 1.6, z: 31 }, cx = x + w / 2, gy = y + h - 5;
    const L = (a, b, o = {}) => new PathMob([a, b], Object.assign({ stroke: K.white }, s, o));
    const sq = (px, py) => new PathMob([[px + 6, py], [px + 6, py - 6], [px, py - 6]], Object.assign({ stroke: K.white }, s, { width: 1.3 }));
    const dot = (px, py) => new Dot([px, py], { space: 'hud', r: 2.6, z: 32 });
    if (kind === 'on') return [L([x, gy], [x + w, gy]), L([cx, y + 1], [cx, gy]), sq(cx, gy), dot(cx, gy)];
    if (kind === 'off') return [L([x, gy], [x + w, gy]), L([cx, y + 1], [cx, gy]), sq(cx, gy), dot(cx, y + 6)];
    if (kind === 'space') {
      const out = [L([x, y + h / 2], [x + w, y + h / 2])];
      for (let i = 0; i < 6; i++) { const a = (30 + 60 * i) * RAD; out.push(L([cx, y + h / 2], [cx + 5 * Math.cos(a), y + h / 2 - 13 * Math.sin(a)], { width: 1.2 })); }
      out.push(new PathMob(Array.from({ length: 25 }, (_, i) => [cx + 5 * Math.cos(i * 15 * RAD), y + h / 2 - 13 * Math.sin(i * 15 * RAD)]), Object.assign({}, s, { stroke: K.white, width: 1.2 })));
      return out;
    }
    if (kind === 'arcs') {
      const P = [cx, gy], arc = (c, r, a0, a1) => new PathMob(Array.from({ length: 13 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 12) * RAD; return [c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)]; }), Object.assign({}, s, { stroke: K.muted, width: 1.3 }));
      return [L([x, gy], [x + w, gy]), arc(P, 9, 0, 180), arc([cx - 9, gy], 16, 40, 80), arc([cx + 9, gy], 16, 100, 140), L([cx, y], [cx, gy]), dot(cx, gy)];
    }
    return [];
  };

  root.FIG = F;
})(window);
