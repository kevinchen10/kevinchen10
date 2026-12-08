// Line art and world constants for "The Midsegment Theorem": the wall mirror (a person, the reflection, the sight lines),
// the triangles PQR, TUA and TYE, the trapezoid puzzle's triangle, the quadrilateral WXYZ, the small marked figures of
// the takeaway (HUD) and the teaser's mirrored village. Line art is stroke-only and white, 2 px, drawn on with Create.
// World units, y up. Pure numbers live in FIG.W so the tests can read them.
(function (root) {
  const { PathMob, Line, Create, FadeIn, LaggedStart, AnimGroup } = E;
  const K = {
    text: '#ffffff', muted: '#888888', dim: '#555555', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3', lav: '#c08ce8', violet: '#8c93f5',
  };
  const F = { K };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.lerp = (a, b, t) => a + (b - a) * t;
  F.lerpPt = (a, b, t) => [F.lerp(a[0], b[0], t), F.lerp(a[1], b[1], t)];
  F.mid = (a, b) => F.lerpPt(a, b, 0.5);
  const dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.dist = dist;
  const s3 = Math.sqrt(3);

  // ---------------------------------------------------------------- the world
  const W = {
    // the mirror: floor y = 0, wall x = 0; a person 5.4 tall stands at x = −4, eyes at height 5.0; the reflection stands
    // as far behind the wall, at x = 4. The sight lines from the eyes E to the top C and the foot D of the reflection
    // cross the wall at A and B, the midpoints of EC and ED.
    MIRROR_BOX: [-7.4, -0.8, 7.4, 6.4],
    HEIGHT: 5.4, EYE: 5.0, STAND: -4,
    WALK: [-6.4, -1.5],          // how far the person may walk (x of the feet)
    WALK_NEED: 1.5,              // total distance walked before Continue opens
    MIRROR0: [[0, 1.9], [0, 5.6]], // the mirror as first drawn, before it shrinks to AB
    // △PQR and its midsegment MN; F on ray MN with NF = MN
    TRI: { P: [-1.2, 3.2], Q: [-3.6, -1.8], R: [3.6, -1.8] },
    TRI_BOX: [-4.6, -2.6, 4.6, 3.8],
    PROOF_BOX: [-4.6, -2.6, 5.8, 3.8],
    // △TUA: ∡T = 40°, ∡U = ∡A = 70°; TU = TA = 5 (stands for 50), UA = 3.42 (34); R, N, M the midpoints of TU, TA, UA
    TUA: { T: [0, 3.2], U: [-1.710, -1.498], A: [1.710, -1.498] },
    TUA_BOX: [-3.2, -2.4, 3.2, 3.8],
    // △TYE with midsegment RL (R the midpoint of TE, L of YE)
    TYE: { T: [-3.4, -1.6], Y: [3.4, -1.6], E: [0.6, 3.0] },
    TYE_BOX: [-4.4, -2.4, 4.4, 3.6],
    // the trapezoid puzzle's equilateral triangle, side 8, cut at its midpoints
    PUZ: { P: [-4, -s3], Q: [4, -s3], R: [0, 3 * s3] },
    PUZ_BOX: [-5, -2.6, 5, 6],
    // any quadrilateral WXYZ; G, H, J, K the midpoints of WX, XY, YZ, ZW. Its diagonals differ (5.28 and 6.79) and
    // cross far from 90°, so GHJK starts as a plain parallelogram (sides 3.39 and 2.64, angles 70° and 110°), not a
    // rectangle, rhombus or square
    QUAD: { W: [-3.2, -2.2], X: [2.6, -1.0], Y: [1.6, 2.6], Z: [-2.2, 1.2] },
    QUAD_BOX: [-4.4, -2.9, 3.8, 3.2],
    QUAD_BOUNDS: [-4.2, -2.7, 3.6, 3.0],
    // the teaser
    TEASE_BOX: [-7.4, -2.6, 7.4, 4.2],
  };
  F.W = W;
  W.M = F.mid(W.TRI.P, W.TRI.Q);
  W.N = F.mid(W.TRI.P, W.TRI.R);
  W.F = [2 * W.N[0] - W.M[0], 2 * W.N[1] - W.M[1]];
  W.MN = dist(W.M, W.N);
  W.QR = dist(W.TRI.Q, W.TRI.R);
  // the your-turn: TY = x + 40 and LR = 3x + 35, with TY = 2·LR
  W.YT = { TY: (x) => x + 40, LR: (x) => 3 * x + 35 };
  W.YT_X = -6;
  // the mirror at a standing place x: the eyes, the reflection's top and foot, and where the sight lines cross the wall
  F.mirrorAt = (x) => {
    const E0 = [x, W.EYE], C = [-x, W.HEIGHT], D = [-x, 0];
    return { E: E0, C, D, A: F.mid(E0, C), B: F.mid(E0, D) };
  };

  // ---------------------------------------------------------------- the mirror scene
  // st.x is where the person stands (the x of the feet); every part follows it. Returns the mobs and live points.
  F.mirror = (ctx, st) => {
    const w = ctx.narrow ? 1.8 : 2;
    const at = () => F.mirrorAt(st.x);
    const floor = Line([-7.2, 0], [7.2, 0], { stroke: K.muted, width: 1.5, z: 4 });
    const wall = Line([0, 0], [0, 6.1], { stroke: K.muted, width: 1.5, z: 4 });
    const live = (fn, o) => { const m = new PathMob(fn(), o); m.addUpdater(() => { m.pts = fn(); }); return m; };
    const circle = (c, r) => { const out = []; for (let i = 0; i <= 40; i++) { const a = i * Math.PI / 20; out.push([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]); } return out; };
    // a person standing at sx() (1 the person, −1 the mirror image): head, body, two legs, two arms
    const person = (sx, o) => {
      const s = Object.assign({ stroke: K.text, width: w, z: 6 }, o);
      const X = () => sx * st.x;
      return [
        live(() => circle([X(), W.EYE], 0.4), s),
        live(() => [[X(), W.EYE - 0.4], [X(), 2.5]], s),
        live(() => [[X(), 2.5], [X() - 0.5, 0]], s), live(() => [[X(), 2.5], [X() + 0.5, 0]], s),
        live(() => [[X(), 4.2], [X() - 0.6, 3.0]], s), live(() => [[X(), 4.2], [X() + 0.6, 3.0]], s),
      ];
    };
    const you = person(1);
    const ghost = person(-1, { stroke: K.muted, width: 1.5, dash: '6 5' });
    const mirror = Line(W.MIRROR0[0], W.MIRROR0[1], { stroke: K.gold, width: 5, z: 7 });
    const sightC = live(() => [at().E, at().C], { stroke: K.muted, width: 1.5, dash: '6 5', z: 5 });
    const sightD = live(() => [at().E, at().D], { stroke: K.muted, width: 1.5, dash: '6 5', z: 5 });
    const cd = live(() => [at().D, at().C], { stroke: K.pink, width: 3, z: 6 });
    const tri = live(() => [at().E, at().C, at().D], { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.text, fillOpacity: 0.12 } });
    return { floor, wall, you, ghost, mirror, sightC, sightD, cd, tri, at, mobs: [floor, wall, mirror, ...you, ...ghost] };
  };

  // ---------------------------------------------------------------- small marked figures (HUD px)
  // kind: 'mid' (a triangle with its three midpoints and one gold midsegment), 'thm' (the gold midsegment and the pink
  // third side, each with one arrowhead), 'quad' (a quadrilateral and its midpoint parallelogram), 'mirror' (a person, a
  // wall and a gold mirror half the person's height). (cx, cy) its center in px, w its width in px; HUD stroke mobs.
  const TRI_S = [[-0.5, -0.38], [0.5, -0.38], [-0.1, 0.42]];
  F.mini = (kind, cx, cy, w) => {
    const H = (p) => [cx + w * p[0], cy - w * p[1]];
    const sw = 1.8, out = [];
    const line = (pts, color, o = {}) => { const m = new PathMob(pts, Object.assign({ space: 'hud', stroke: color, width: sw, z: 32, join: 'round' }, o)); out.push(m); return m; };
    const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const s = Math.max(5, w * 0.07);
    const arrow = (p, q, color) => {
      const L = dist(p, q), u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], nn = [-u[1], u[0]], m = mid(p, q);
      const t = [m[0] + u[0] * s * 0.5, m[1] + u[1] * s * 0.5];
      line([[t[0] - u[0] * s + nn[0] * s * 0.6, t[1] - u[1] * s + nn[1] * s * 0.6], t, [t[0] - u[0] * s - nn[0] * s * 0.6, t[1] - u[1] * s - nn[1] * s * 0.6]], color);
    };
    const dot = (p) => { const r = 2.2, pts = []; for (let i = 0; i <= 12; i++) { const a = i * Math.PI / 6; pts.push([p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)]); } line(pts, K.text, { closed: true, width: 1.5, style: { fill: K.text, fillOpacity: 1 } }); };
    if (kind === 'mid' || kind === 'thm') {
      const [A, B, C] = TRI_S.map(H);
      const mAC = mid(A, C), mBC = mid(B, C), mAB = mid(A, B);
      line([A, B, C], K.text, { closed: true, join: 'miter' });
      if (kind === 'thm') {
        line([A, B], K.pink, { width: 2.2 });
        line([mAC, mBC], K.gold, { width: 2.2 });
        arrow(mAC, mBC, K.gold); arrow(A, B, K.pink);
      } else {
        line([mAC, mBC], K.gold, { width: 2.2 });
        line([mAC, mAB], K.muted, { width: 1.4 }); line([mBC, mAB], K.muted, { width: 1.4 });
        for (const p of [mAC, mBC, mAB]) dot(p);
      }
    } else if (kind === 'quad') {
      const V = [[-0.5, -0.36], [0.46, -0.44], [0.34, 0.3], [-0.24, 0.4]].map(H);
      line(V, K.text, { closed: true, join: 'miter' });
      const M = V.map((p, i) => mid(p, V[(i + 1) % 4]));
      line([M[3], M[0]], K.gold, { width: 2.2 }); line([M[1], M[2]], K.gold, { width: 2.2 });
      line([M[0], M[1]], K.text, { width: 1.6 }); line([M[2], M[3]], K.text, { width: 1.6 });
    } else if (kind === 'mirror') {
      // a wall at the right, a person at the left, the mirror on the wall from half the eye height to near the top
      const wx = 0.3, top = 0.44, foot = -0.44, h = top - foot, px0 = -0.3;
      line([H([wx, foot - 0.02]), H([wx, top + 0.04])], K.muted, { width: 1.4 });
      line([H([px0 - 0.25, foot]), H([wx + 0.15, foot])], K.muted, { width: 1.4 });
      const head = H([px0, top - 0.07]), r = 0.07 * w, ring = [];
      for (let i = 0; i <= 20; i++) { const a = i * Math.PI / 10; ring.push([head[0] + r * Math.cos(a), head[1] + r * Math.sin(a)]); }
      line(ring, K.text, { closed: true });
      line([H([px0, top - 0.14]), H([px0, foot + 0.4 * h])], K.text);
      line([H([px0, foot + 0.4 * h]), H([px0 - 0.08, foot])], K.text); line([H([px0, foot + 0.4 * h]), H([px0 + 0.08, foot])], K.text);
      line([H([wx, foot + 0.5 * h - 0.04]), H([wx, top - 0.02])], K.gold, { width: 3.2 });
    }
    return out;
  };
  F.showMini = (mobs) => LaggedStart([Create(mobs[0], { runTime: 0.6 }), AnimGroup(mobs.slice(1).map((m) => FadeIn(m, { runTime: 0.4 })))], { lagRatio: 0.7 });

  // ---------------------------------------------------------------- the teaser: one village and its mirror image
  // a river, two houses, a church with a steeple and a windmill on the left; the same flipped on the right of a dashed
  // mirror line; a few birds above. Returns { left, right, line, birds }.
  F.village = (ctx) => {
    const w = ctx.narrow ? 1.6 : 2;
    const side = (sx, color) => {
      const o = { stroke: color, width: w, z: 6, join: 'round' };
      const X = (p) => [sx * p[0], p[1]];
      const P = (pts, more = {}) => new PathMob(pts.map(X), Object.assign({}, o, more));
      const river = [];
      for (let i = 0; i <= 24; i++) { const t = i / 24, x = -7 + 6.4 * t; river.push([x, -1.6 + 0.5 * t + 0.25 * Math.sin(t * 7)]); }
      const river2 = river.map((p, i) => [p[0], p[1] - 0.55 + 0.12 * (i / 24)]);
      const house = (x, y, s) => [P([[x, y], [x + s, y], [x + s, y + 0.8 * s], [x + s / 2, y + 1.35 * s], [x, y + 0.8 * s]], { closed: true, join: 'miter' })];
      const church = [P([[-3.0, 0.1], [-1.8, 0.1], [-1.8, 1.0], [-3.0, 1.0]], { closed: true, join: 'miter' }),
        P([[-2.2, 1.0], [-2.2, 1.7], [-1.95, 3.0], [-1.7, 1.7], [-1.7, 1.0]], { join: 'miter' })];
      const mill = [P([[-6.4, -0.2], [-6.1, 1.4], [-5.8, -0.2]], { join: 'miter' }), P([[-6.8, 1.0], [-5.4, 1.8]]), P([[-6.8, 1.8], [-5.4, 1.0]])];
      return [P(river), P(river2), ...house(-4.9, 0.0, 0.9), ...house(-3.9, 0.3, 0.7), ...church, ...mill];
    };
    const left = side(1, K.text), right = side(-1, K.text);
    const line = Line([0, -2.4], [0, 3.6], { stroke: K.muted, width: 1.5, dash: '6 5', z: 5 });
    const bird = (x, y, s) => new PathMob([[x - s, y + 0.35 * s], [x, y], [x + s, y + 0.35 * s]], { stroke: K.text, width: w, z: 6, join: 'round' });
    const birds = [[-4.6, 3.3, 0.35], [-3.2, 3.7, 0.3], [-1.6, 3.4, 0.32]].flatMap(([x, y, s]) => [bird(x, y, s), bird(-x, y, s)]);
    return { left, right, line, birds };
  };

  root.FIG = F;
})(window);
