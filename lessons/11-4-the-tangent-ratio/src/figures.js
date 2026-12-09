// World constants and pure geometry for "The Tangent Ratio": the two trains of 1895 (one rides over the other on rails laid
// over the roofs), the end car drawn to scale, the two 35° triangles, the 15° ramp that is stretched, the triangle whose angle
// turns, the two special triangles, the person and the sun, the palm tree and its shadow, the street and the kite of the teaser.
// Everything here also loads in Node: require('./figures.js').
// Colors (one per quantity, for the whole lesson): the leg across from the angle in focus at A, BC, gold (the car's height,
// EF, the person, the palm tree, the street's rise); the leg beside it, AC, lavender (the car's length, DF, the shadows, the
// street's 120 m); the hypotenuse violet; the angle in focus at A (and D) teal; the angle at B pink when it is the focus; corner
// letters, right-angle marks and the words opposite, adjacent and hypotenuse white; trains, wheels, the sun, the palm tree, the
// stick figures and notes gray. Yellow is only the learner's guess and blue only the truth; green and red only mean right and wrong.
(function (root) {
  const RAD = Math.PI / 180;
  const K = {
    white: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd',
    gold: '#f0ac5f', lav: '#c08ce8', peri: '#8c93f5', teal: '#5cd0b3', pink: '#ee8fc6',
  };
  const F = { K, RAD };
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpP = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const tan = (deg) => Math.tan(deg * RAD);
  Object.assign(F, { add, sub, mul, len, lerp, lerpP, tan });
  F.union = (...bs) => [Math.min(...bs.map((b) => b[0])), Math.min(...bs.map((b) => b[1])), Math.max(...bs.map((b) => b[2])), Math.max(...bs.map((b) => b[3]))];
  // the interior angle at V of the triangle V, P, Q, in degrees
  F.angle = (V, P, Q) => {
    const u = sub(P, V), w = sub(Q, V);
    return Math.acos(Math.max(-1, Math.min(1, (u[0] * w[0] + u[1] * w[1]) / (Math.hypot(...u) * Math.hypot(...w))))) / RAD;
  };
  // the table's value: a tangent rounded to three places (the same rounding as CH11.ratio)
  F.tan3 = (deg) => Math.round(tan(deg) * 1000) / 1000;

  // ---------------------------------------------------------------- the lesson's numbers
  // the end car: 14 ft high, 15°, so 14 ÷ 0.268 ≈ 52 ft long (14 ft at 45°, 14√3 ≈ 24 ft at 30°);
  // the person: 70 in, sun at 40°, shadow 70 ÷ 0.839 ≈ 83 in; the palm tree: 21 ft, shadow 30 ft, tan = 0.700, about 35°;
  // the street: 15° over 120 m, rise 120 · 0.268 ≈ 32 m (not 40 m, not 448 m)
  F.N = {
    car: { h: 14, deg: 15, len: 14 / 0.268, at45: 14, at30: 14 * Math.sqrt(3) },
    shadow: { h: 70, deg: 40, x: 70 / 0.839 },
    palm: { h: 21, s: 30, t: 21 / 30 },
    street: { run: 120, deg: 15, rise: 120 * 0.268, third: 40, divided: 120 / 0.268 },
  };

  // ---------------------------------------------------------------- the two trains (not to scale)
  // A gray track along y = −2. A car is 2.4 long; its floor rides 0.25 above the rail it runs on and its roof is 1.2 higher.
  // The right train faces left and stands still at the end: a ramp car (top rising to the right, to the roofs), boxcars, and a
  // ramp car at its far end (top falling to the right). On a phone each train has one boxcar fewer.
  // The left train (engine in front, facing right) runs along PATH: the track, up the first ramp's top, along the roofs, down
  // the last ramp's top and on along the track.
  const TR = { rail: -2, floor: 0.25, roof: 1.2, L: 2.4, gap: 0.1 };
  TR.box = [-9.9, -3.1, 9.9, 1.9];
  TR.narrowBox = [-7.4, -3.1, 6.7, 1.9];
  TR.engine = [[0, 0], [2.4, 0], [2.4, 0.75], [2.25, 0.75], [2.25, 1.1], [2.0, 1.1], [2.0, 0.75], [1.5, 0.75], [1.5, 1.45], [0, 1.45]];
  TR.boxcar = [[0, 0], [2.4, 0], [2.4, 1.2], [0, 1.2]];
  TR.rampUp = [[0, 0], [2.4, 0], [2.4, 1.2]];      // the first end car: its top rises toward the roofs
  TR.rampDown = [[0, 0], [2.4, 0], [0, 1.2]];      // the far end car: its top falls back to the track
  const floorY = TR.rail + TR.floor, roofY = floorY + TR.roof;
  // the right train's cars: [kind, x of the car's left end]
  F.rightTrain = (narrow) => {
    const kinds = narrow ? ['rampUp', 'boxcar', 'rampDown'] : ['rampUp', 'boxcar', 'boxcar', 'rampDown'];
    return kinds.map((k, i) => ({ kind: k, x0: -1.2 + i * (TR.L + TR.gap) }));
  };
  // the right train's cars as world polygons, shifted dx
  F.rightCars = (narrow, dx = 0) => F.rightTrain(narrow).map((c) => TR[c.kind].map((p) => [c.x0 + p[0] + dx, floorY + p[1]]));
  F.rightWheels = (narrow, dx = 0) => F.rightTrain(narrow).flatMap((c) => [[c.x0 + 0.5 + dx, TR.rail + 0.12], [c.x0 + 1.9 + dx, TR.rail + 0.12]]);
  // the path the left train's wheels ride: a polyline with arc length
  F.trainPath = (narrow) => {
    const cars = F.rightTrain(narrow), up = cars[0].x0, down = cars[cars.length - 1].x0;
    const k = TR.roof / TR.L;                       // the ramps' slope
    const foot = up - TR.floor / k;                 // where the first ramp's top, extended, meets the rail
    const out = down + TR.L + TR.floor / k;         // where the last ramp's top meets the rail again
    return [[-40, TR.rail], [foot, TR.rail], [up + TR.L, roofY], [down, roofY], [out, TR.rail], [40, TR.rail]];
  };
  F.pathLen = (P) => { let s = 0; for (let i = 1; i < P.length; i++) s += len(P[i - 1], P[i]); return s; };
  F.pathAt = (P, s) => {
    let acc = 0;
    for (let i = 1; i < P.length; i++) {
      const d = len(P[i - 1], P[i]);
      if (s <= acc + d || i === P.length - 1) return lerpP(P[i - 1], P[i], Math.max(0, Math.min(1, (s - acc) / d)));
      acc += d;
    }
    return P[P.length - 1].slice();
  };
  // the arc length at which the path passes x on the track before the ramps (x < foot)
  F.arcAtX = (P, x) => x - P[0][0];
  // the left train's cars, front first, at arc s of the front: each car rides its chord back→front, floor 0.25 above the rail
  F.leftKinds = (narrow) => (narrow ? ['engine', 'boxcar'] : ['engine', 'boxcar', 'boxcar']);
  F.leftCars = (narrow, P, s) => F.leftKinds(narrow).map((kind, i) => {
    const front = s - i * (TR.L + TR.gap), back = front - TR.L;
    const f = F.pathAt(P, front), b = F.pathAt(P, back), c = len(b, f) || 1;
    const u = [(f[0] - b[0]) / c, (f[1] - b[1]) / c], n = [-u[1], u[0]], k = c / TR.L;
    const at = (lx, ly) => [b[0] + u[0] * lx * k + n[0] * (TR.floor + ly), b[1] + u[1] * lx * k + n[1] * (TR.floor + ly)];
    return { poly: TR[kind].map((p) => at(p[0], p[1])), wheels: [at(0.5, -0.13), at(1.9, -0.13)] };
  });
  // the left train stops with its front at x = −1.9, just short of the first ramp; it starts 6 farther back
  TR.stopX = -1.9;
  TR.start = 6;
  // the arc of the front when the whole left train has come down past the far ramp and 0.4 beyond it
  F.overArc = (narrow) => {
    const P = F.trainPath(narrow), n = F.leftKinds(narrow).length;
    const sOut = F.pathLen(P.slice(0, 5)) + 0.4;     // arc at the point where the far ramp meets the rail, plus 0.4
    return sOut + n * TR.L + (n - 1) * TR.gap;
  };
  // the first end car's triangle on the train (its low end, its right-angle corner, its high end)
  F.rampTri = () => { const x0 = -1.2; return { A: [x0, floorY], C: [x0 + TR.L, floorY], B: [x0 + TR.L, roofY] }; };
  F.TR = TR;

  // ---------------------------------------------------------------- the end car, to scale (1 unit = 4 ft)
  // A the low end, C the right angle, B the top of the ramp; ∡A = 15°, BC = 3.5 (14 ft), AC = 3.5 ÷ tan 15° ≈ 13.06 (52.2 ft).
  // Ghost ramps: 45° from (9.56, 0) (car 14 ft) and 30° from (7.0, 0) (car 14√3 ≈ 24 ft), both to B.
  const CAR = { ft: 4, h: 3.5 };
  CAR.w = CAR.h / tan(15);
  CAR.A = [0, 0]; CAR.C = [CAR.w, 0]; CAR.B = [CAR.w, CAR.h];
  CAR.ghost45 = [CAR.w - CAR.h, 0];
  CAR.ghost30 = [CAR.w - CAR.h * Math.sqrt(3), 0];
  CAR.wheels = [[1.6, -0.32], [CAR.w - 1.6, -0.32]];
  CAR.box = [-1, -1.2, 14.2, 4.8];
  // the stretchable ramp: A fixed, C rides [4, 0]–[14, 0] in steps of 1 unit (4 ft), B straight above C on the 15° line
  CAR.track = [[4, 0], [14, 0]];
  CAR.snapT = 0.1;
  CAR.dragStart = 8;                                 // AC 32 ft (the drag starts away from the hook's answer)
  CAR.dragBox = [-1, -1, 15, 4.8];
  CAR.at = (cx) => ({ A: [0, 0], C: [cx, 0], B: [cx, cx * tan(15)] });
  F.CAR = CAR;

  // ---------------------------------------------------------------- two 35° right triangles (similar)
  // wide: side by side; narrow: △ABC above △DEF. ∡A = ∡D = 35°, so BC = 4 tan 35° ≈ 2.801 and EF = 6 tan 35° ≈ 4.201.
  F.TWO = (narrow) => (narrow
    ? { A: [-3, 3], C: [1, 3], B: [1, 3 + 4 * tan(35)], D: [-3, -2.5], F: [3, -2.5], E: [3, -2.5 + 6 * tan(35)], box: [-3.6, -3.2, 3.8, 6.4] }
    : { A: [-7, -1.5], C: [-3, -1.5], B: [-3, -1.5 + 4 * tan(35)], D: [0, -1.5], F: [6, -1.5], E: [6, -1.5 + 6 * tan(35)], box: [-7.6, -2.2, 6.8, 3.4] });

  // ---------------------------------------------------------------- the 35° triangle for the side roles
  F.ROLE = { A: [-4, -1.5], C: [2, -1.5], B: [2, -1.5 + 6 * tan(35)], box: [-4.8, -2.4, 3.6, 3.4] };

  // ---------------------------------------------------------------- the turning hypotenuse: A fixed, AB = 5, B on a circle
  F.TURN = { A: [-3, -2], r: 5, from: 5, to: 75, start: 35, box: [-3.6, -2.8, 3.2, 3.4] };
  F.turnAt = (deg) => { const A = F.TURN.A, B = [A[0] + 5 * Math.cos(deg * RAD), A[1] + 5 * Math.sin(deg * RAD)]; return { A, B, C: [B[0], A[1]] }; };

  // ---------------------------------------------------------------- the two special triangles
  // the isosceles right triangle: legs 2 (a), hypotenuse 2√2; the 30°-60° one: BC = 2 (a), AC = 2√3 (a√3), AB = 4 (2a)
  F.S45 = { A: [-1, -1], C: [1, -1], B: [1, 1], box: [-1.8, -1.7, 2.1, 1.7] };
  F.S30 = { A: [-1.732, -1], C: [1.732, -1], B: [1.732, 1], box: [-2.6, -1.7, 2.7, 1.7] };

  // ---------------------------------------------------------------- the person and the sun (1 unit = 20 in)
  // feet C (0, 0), head B (0, 3.5) (70 in); the shadow's tip A at 3.5 ÷ tan 40° ≈ 4.17 to the left (about 83 in); the sun on
  // the line from A through B, beyond B
  const SH = { A: [-3.5 / tan(40), 0], C: [0, 0], B: [0, 3.5] };
  SH.sun = add(SH.B, mul(sub(SH.B, SH.A), 0.55));
  SH.box = [-5, -0.8, 3.4, 6.2];
  F.SH = SH;

  // ---------------------------------------------------------------- the palm tree and its shadow (1 unit = 5 ft), to scale
  // the tree C (0, 0)–B (0, 4.2) (21 ft); its shadow to A (−6, 0) (30 ft); the sun on the line from A through the treetop B
  const PALM = { A: [-6, 0], C: [0, 0], B: [0, 4.2] };
  PALM.sun = add(PALM.B, mul(sub(PALM.B, PALM.A), 0.4));
  PALM.box = [-6.7, -0.8, 3.6, 6.6];
  F.PALM = PALM;
  // the tree's outline: a trunk that narrows a little toward the top, and five drooping fronds from the treetop
  F.palm = (foot, h) => {
    const [x, y] = foot, top = [x, y + h];
    const trunk = [[x - 0.05 * h, y], [x - 0.03 * h, y + 0.5 * h], [x - 0.02 * h, y + h], [x + 0.02 * h, y + h], [x + 0.035 * h, y + 0.5 * h], [x + 0.05 * h, y]];
    const fronds = [[-1, 0.15], [-0.6, 0.45], [0.15, 0.55], [0.65, 0.4], [1, 0.1]].map(([dx, dy]) => {
      const pts = [];
      for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push([top[0] + dx * 0.32 * h * t, top[1] + dy * 0.32 * h * t - 0.16 * h * t * t]); }
      return pts;
    });
    return { trunk, fronds };
  };

  // ---------------------------------------------------------------- your turn: the street (1 unit = 10 m)
  F.ST = { A: [0, 0], C: [12, 0], B: [12, 12 * tan(15)], box: [-0.8, -0.8, 13, 4] };

  // ---------------------------------------------------------------- stick figures (gray): feet at `foot`, `h` tall
  F.stick = (foot, h) => {
    const [x, y] = foot, r = 0.09 * h, neck = y + h - 2 * r, hip = y + 0.48 * h, sh = y + 0.8 * h;
    const head = [];
    for (let i = 0; i <= 24; i++) { const f = (i / 24) * 2 * Math.PI; head.push([x + r * Math.cos(f), y + h - r + r * Math.sin(f)]); }
    return {
      head,
      body: [[x, neck], [x, hip]],
      arms: [[x - 0.18 * h, y + 0.66 * h], [x, sh], [x + 0.18 * h, y + 0.66 * h]],
      legs: [[x - 0.14 * h, y], [x, hip], [x + 0.14 * h, y]],
    };
  };
  // a circle as a polyline (the sun)
  F.circle = (c, r, n = 40) => { const pts = []; for (let i = 0; i < n; i++) { const f = (i / n) * 2 * Math.PI; pts.push([c[0] + r * Math.cos(f), c[1] + r * Math.sin(f)]); } return pts; };

  // ---------------------------------------------------------------- the teaser: a kite on 500 ft of string
  // the flier stands on the ground (y = −2), 1.7 tall; the string leaves the right hand at 35° and runs 8.6 units to the kite
  const KITE = { ground: -2, foot: [-4.3, -2], hand: [-4.3 + 0.18 * 1.7, -2 + 0.66 * 1.7], box: [-5.4, -2.6, 4.6, 5.2] };
  KITE.kite = add(KITE.hand, [8.6 * Math.cos(35 * RAD), 8.6 * Math.sin(35 * RAD)]);
  KITE.tail = [[0, -0.75], [0.18, -1.05], [-0.06, -1.35], [0.14, -1.65]].map((d) => add(KITE.kite, d));
  F.KITE = KITE;
  F.kiteShape = (at) => { const [x, y] = at; return [[x, y + 0.55], [x + 0.38, y], [x, y - 0.75], [x - 0.38, y]]; };

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
