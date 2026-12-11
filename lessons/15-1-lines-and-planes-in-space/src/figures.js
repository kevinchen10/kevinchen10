// Figures for "Lines and Planes in Space": the colors, the worlds (3D coordinates, z up) and the two lesson-local drawings:
// the stand-in for the impossible staircase (flat 2D line art, since a real solid cannot be impossible) and the real loop of
// 16 steps (drawn in a CH15 space). Pure numbers are also exported for Node (module.exports) so the tests can pin them.
(function (root) {
  const RAD = Math.PI / 180;
  const K = {
    text: '#FFFFFF', muted: '#888888', dim: '#555555',
    gold: '#F0AC5F',   // a line perpendicular to a plane: ℓ, the block's vertical edges, q
    pink: '#EE8FC6',   // the leaning line m
    lav: '#C08CE8',    // lines lying in a plane through the foot of a perpendicular: n, o, the wall's line through T
    peri: '#8C93F5',   // walls: plane B, plane C, plane D
    guess: '#FFFF00', truth: '#58C4DD',
  };

  // ---------------------------------------------------------------- the impossible staircase (2D stand-in)
  // Four flights of four treads around a loop. Every tread is drawn parallel to one of the two "level" directions of the
  // drawing (the sides of a diamond), every riser goes straight up by RISE, and at each corner the last tread of a flight
  // turns into the first tread of the next at the same height. Going clockwise every step climbs; the loop still closes,
  // because the two flights that run down the screen have longer treads. The numbers below are ours.
  const STAIRS = (() => {
    const RISE = 0.24, S0 = 1.25;                        // riser height; tread length on the two short flights
    const dl = Math.hypot(5, 2.8), d = [[5 / dl, 2.8 / dl], [5 / dl, -2.8 / dl], [-5 / dl, -2.8 / dl], [-5 / dl, 2.8 / dl]];
    // closing the loop: 4(a0 d0 + a1 d1 + a2 d2 + a3 d3) + 12 risers = 0 with a0 = a3 = S0, a1 = a2 = S0 + delta
    const delta = (12 * RISE) / (8 * 2.8 / dl);
    const len = [S0, S0 + delta, S0 + delta, S0];
    // the outer edge: tread starts, tread ends; risers between the treads of one flight, none at the corners
    const pts = [];      // closed polyline: start, end of tread 0, top of riser, ...
    const treads = [];   // [[a, b], ...] 16 treads, clockwise
    let p = [0, 0];
    for (let f = 0; f < 4; f++) {
      for (let k = 0; k < 4; k++) {
        const q = [p[0] + len[f] * d[f][0], p[1] + len[f] * d[f][1]];
        treads.push([p, q]);
        pts.push(p, q);
        p = k < 3 ? [q[0], q[1] + RISE] : q;
      }
    }
    // center the drawing on the origin (by the outer edge's box)
    const xs = pts.map((v) => v[0]), ys = pts.map((v) => v[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
    const mv = (v) => [v[0] - cx, v[1] - cy];
    const outer = treads.map(([a, b]) => [mv(a), mv(b)]);
    const IN = 0.7, MID = 0.85;                          // the inner edge is the outer edge scaled toward the center
    const sc = (v, k) => [v[0] * k, v[1] * k];
    const inner = outer.map(([a, b]) => [sc(a, IN), sc(b, IN)]);
    const mid = outer.map(([a, b]) => [sc(a, MID), sc(b, MID)]);
    // corners of the four flights (the first point of each flight's first tread); the roof is their diamond, scaled out by
    // ROOF.k and lowered by ROOF.dz, so that its outline runs around the whole staircase and crosses none of its lines
    const corners = [0, 4, 8, 12].map((i) => outer[i][0]);
    const ROOF = { k: 1.22, dz: 0.25 };
    const roof = corners.map((c) => [c[0] * ROOF.k, c[1] * ROOF.k - ROOF.dz]);
    const all = [...outer.flat(), ...inner.flat(), ...roof];
    const box = [Math.min(...all.map((v) => v[0])) - 0.6, Math.min(...all.map((v) => v[1])) - 1.4, Math.max(...all.map((v) => v[0])) + 0.6, Math.max(...all.map((v) => v[1])) + 0.6];
    return { RISE, len, outer, inner, mid, corners, roof, box, d };
  })();

  // the walker's path: along the middle of every tread, up every riser, back to the start
  const walkPath = () => {
    const out = [];
    STAIRS.mid.forEach(([a, b], i) => { out.push([(a[0] * 0.75 + b[0] * 0.25), (a[1] * 0.75 + b[1] * 0.25)]); out.push([(a[0] * 0.25 + b[0] * 0.75), (a[1] * 0.25 + b[1] * 0.75)]); if (i === 15) out.push(STAIRS.mid[0][0].map((v, k) => (v * 0.75 + STAIRS.mid[0][1][k] * 0.25))); });
    return out;
  };

  // ---------------------------------------------------------------- the worlds (3D, z up; CH15 view yaw -30, pitch 20 unless given)
  const BLOCK = {
    scale: 0.55, at: [0, -1.2],
    ground: { a: [-7, 7], b: [-5, 5] },
    box: { corner: [-4, -2.5, 0], dims: [8, 5, 4] },
    rail: { a: [-6.5, -4, 1.2], b: [-1, -4, 1.2], posts: [-6.5, -3.75, -1] },
    // the walls: plane B the front wall's plane (y = -2.5), plane C the back wall's (y = 2.5), D the right wall's (x = 4)
    wallB: { origin: [0, -2.5, 0], u: [1, 0, 0], v: [0, 0, 1], a: [-5.5, 5.5], b: [-1.5, 5.5] },
    wallC: { origin: [0, 2.5, 0], u: [1, 0, 0], v: [0, 0, 1], a: [-5.5, 5.5], b: [-1.5, 5.5] },
    wallD: { origin: [4, 0, 0], u: [0, 1, 0], v: [0, 0, 1], a: [-4, 4], b: [-1.5, 5.5] },
    roof: { origin: [0, 0, 4], u: [1, 0, 0], v: [0, 1, 0], a: [-5.5, 5.5], b: [-4, 4] },
    T: [1.5, -2.5, 0],
  };
  // three lines over plane A (meet-q): seen from the front (yaw 0, pitch 18), so a level line is level on screen. On screen
  // every drawn line sits above the patch's back edge, no two cross, and the steep line's meeting point is well below the
  // level line's extension (so the level line never seems to touch the plane)
  const LINES = {
    view: { yaw: 0, pitch: 18, scale: 0.62, at: [0, -0.4] },
    patch: { a: [-6, 6], b: [-4, 4] },
    x0: -5, x1: 0,
    level: { y: -2.5, z: (x) => 2.5 },
    gentle: { y: 0, z: (x) => 2 - 0.2 * x },             // drops 0.2 per unit; meets plane A at x = 10
    steep: { y: 2.5, z: (x) => 1.5 - 0.5 * x },          // drops 0.5 per unit; meets plane A at x = 3
  };
  const meetX = (line) => { const z0 = line.z(0), z1 = line.z(1), s = z1 - z0; return Math.abs(s) < 1e-12 ? null : -z0 / s; };
  // one tilting line (tilt): through L, and through the handle R at x = 1 on a vertical track
  const TILT = { L: [-5, 0, 1.5], Rx: 1, z: [0.3, 2.7], level: 1.5, snapTol: 0.08 };
  // where the tilting line meets plane A (x), or null when level
  const tiltMeet = (zR) => (Math.abs(zR - TILT.level) < 1e-9 ? null : TILT.L[0] + (TILT.Rx - TILT.L[0]) * TILT.level / (TILT.level - zR));
  // the foot world: ℓ, m, n, o through P
  const FOOT = {
    scale: 0.6, at: [0, -0.6], patch: { a: [-4, 4], b: [-3, 3] }, P: [0, 0, 0],
    ell: 4, below: 1.2, n: 3, mLean: 35, mLen: 4,
  };
  const nDir = (deg) => [Math.cos(deg * RAD), Math.sin(deg * RAD), 0];
  const mDir = () => [Math.sin(FOOT.mLean * RAD), 0, Math.cos(FOOT.mLean * RAD)];
  // the angle between m and n (degrees) when n points along nDir(theta): arccos(sin 35° cos theta)
  const angleMN = (theta) => Math.acos(Math.sin(FOOT.mLean * RAD) * Math.cos(theta * RAD)) / RAD;
  // the hinged wall: plane B turns about k; its up-direction u(phi) = (0, -cos phi, sin phi), upright at 90°
  const HINGE = { from: 30, to: 150, snap: 90, snapTol: 3, r: 3, lean: 125 };
  const wallUp = (phi) => [0, -Math.cos(phi * RAD), Math.sin(phi * RAD)];
  // the angle at T between q (along +y) and the wall's line through T perpendicular to k: 180° - phi
  const angleQ = (phi) => 180 - phi;
  // the real loop of 16 steps (resolve-climb): along the sides of the square [-3, 3]², each step rising 0.25
  const LOOP = { half: 3, inner: 2.1, steps: 16, rise: 0.25, tread: 1.5, patch: 4, scale: 0.5, at: [0, -1.3], view: { yaw: -30, pitch: 24 } };
  // a point at distance s along the square's perimeter (counterclockwise seen from above, starting at the front-left corner)
  const onSquare = (s, h) => {
    const side = 2 * h, t = ((s % (4 * side)) + 4 * side) % (4 * side), k = Math.floor(t / side), r = t - k * side;
    return [[-h + r, -h], [h, -h + r], [h - r, h], [-h, h - r]][k];
  };
  // tread k: its four corners at height k * rise (outer edge from s to s + tread, inner edge the same arc of the smaller square)
  const loopTread = (k) => {
    const s0 = k * LOOP.tread, s1 = s0 + LOOP.tread, z = k * LOOP.rise, f = LOOP.inner / LOOP.half;
    const o0 = onSquare(s0, LOOP.half), o1 = onSquare(s1, LOOP.half);
    return [[o0[0], o0[1], z], [o1[0], o1[1], z], [o1[0] * f, o1[1] * f, z], [o0[0] * f, o0[1] * f, z]];
  };
  // the riser after tread k: the tread's far edge, from its height up to the next one's
  const loopRiser = (k) => {
    const t = loopTread(k), z1 = (k + 1) * LOOP.rise;
    return [t[1], [t[1][0], t[1][1], z1], [t[2][0], t[2][1], z1], t[2]];
  };
  // the walker's path in 3D: the middle of each tread, then up the riser
  const loopWalk = () => {
    const out = [];
    for (let k = 0; k <= LOOP.steps; k++) {
      const t = loopTread(k), c = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, a[2]];
      const e0 = c(t[0], t[3]), e1 = c(t[1], t[2]);
      out.push([e0[0] * 0.5 + e1[0] * 0.5, e0[1] * 0.5 + e1[1] * 0.5, e0[2]]);
      if (k === LOOP.steps) break;
      out.push([e1[0] * 0.92 + e0[0] * 0.08, e1[1] * 0.92 + e0[1] * 0.08, e0[2]]);
      out.push([e1[0] * 0.92 + e0[0] * 0.08, e1[1] * 0.92 + e0[1] * 0.08, e0[2] + LOOP.rise]);
    }
    return out;
  };
  // the teaser: a closet 2 by 3 by 6 feet and skis 6 feet 10 inches long
  const TEASER = { closet: [2, 3, 6], ski: 6 + 10 / 12, scale: 0.55 };

  const FIG = { K, STAIRS, walkPath, BLOCK, LINES, meetX, TILT, tiltMeet, FOOT, nDir, mDir, angleMN, HINGE, wallUp, angleQ, LOOP, onSquare, loopTread, loopRiser, loopWalk, TEASER };
  if (typeof module !== 'undefined' && module.exports) { module.exports = FIG; return; }

  // ---------------------------------------------------------------- browser drawings
  const { Line, Poly, Dot, Create, LaggedStart, AnimGroup } = root.E;
  // the staircase stand-in: one group per flight (outer and inner edges, the step lines between them), plus the roof
  FIG.stairs = (ctx, o = {}) => {
    const W2 = o.width || 2;
    const flights = [0, 1, 2, 3].map((f) => {
      const ids = [4 * f, 4 * f + 1, 4 * f + 2, 4 * f + 3];
      // the outer and inner edges of this flight (treads and the risers between them)
      const outerPts = [], innerPts = [];
      ids.forEach((i, j) => {
        outerPts.push(STAIRS.outer[i][0], STAIRS.outer[i][1]);
        innerPts.push(STAIRS.inner[i][0], STAIRS.inner[i][1]);
        if (j < 3) { outerPts.push(STAIRS.outer[i + 1][0]); innerPts.push(STAIRS.inner[i + 1][0]); }
      });
      const edges = [Poly(outerPts, { stroke: K.text, width: W2, z: 6 }), Poly(innerPts, { stroke: K.text, width: W2, z: 6 })];
      // a line across the stair at the front of every tread and at the top and bottom of every riser
      const rungs = [];
      ids.forEach((i) => {
        rungs.push(Line(STAIRS.outer[i][0], STAIRS.inner[i][0], { stroke: K.text, width: 1.5, z: 5 }));
        rungs.push(Line(STAIRS.outer[i][1], STAIRS.inner[i][1], { stroke: K.text, width: 1.5, z: 5 }));
      });
      return { edges, rungs, mobs: [...edges, ...rungs] };
    });
    const roof = Poly(STAIRS.roof, { closed: true, stroke: K.muted, width: 1.5, z: 2 });
    const mobs = [roof, ...flights.flatMap((f) => f.mobs)];
    return {
      mobs, roof, flights,
      show: (rt = 2.4) => LaggedStart([Create(roof, { runTime: 0.6 }), ...flights.map((f) => AnimGroup([...f.edges.map((m) => Create(m, { runTime: rt / 4 })), LaggedStart(f.rungs.map((m) => Create(m, { runTime: 0.25 })), { lagRatio: 0.3 })]))], { lagRatio: 0.85 }),
    };
  };
  // a short gray level stroke through the middle of each tread, standing for its plane
  FIG.treadMarks = () => STAIRS.mid.map(([a, b], i) => {
    const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], dd = STAIRS.d[Math.floor(i / 4)], L = STAIRS.len[Math.floor(i / 4)] * 0.75;
    return Line([m[0] - dd[0] * L, m[1] - dd[1] * L], [m[0] + dd[0] * L, m[1] + dd[1] * L], { stroke: K.muted, width: 1.5, dash: '5 4', z: 7 });
  });
  // the real loop in a CH15 space: 17 treads (the last one directly above the first) and 16 risers, drawn back to front
  FIG.loop = (sp) => {
    const parts = [];
    for (let k = 0; k <= LOOP.steps; k++) {
      parts.push({ pts: loopTread(k), kind: 'tread', k });
      if (k < LOOP.steps) parts.push({ pts: loopRiser(k), kind: 'riser', k });
    }
    const mean = (P) => P.reduce((s, p) => [s[0] + p[0] / P.length, s[1] + p[1] / P.length, s[2] + p[2] / P.length], [0, 0, 0]);
    parts.sort((a, b) => sp.depth(mean(a.pts)) - sp.depth(mean(b.pts)));
    const objs = parts.map((p) => sp.poly(p.pts, { color: K.text, width: 1.5, fill: '#000000', fillOpacity: p.kind === 'tread' ? 0.82 : 0.9 }));
    return { objs, parts };
  };
  root.FIG = FIG;
})(typeof window !== 'undefined' ? window : globalThis);
