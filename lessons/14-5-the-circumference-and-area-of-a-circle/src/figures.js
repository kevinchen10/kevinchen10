// Line art and numbers for "The Circumference and Area of a Circle": the sun and the earth's path, the four inscribed
// polygons, the circle with its table of N and M, the round pool, the circle with radius 3, the two circles of the your turn
// and the pizza of the teaser. Everything here is plain data and pure maths, so it also loads in Node for the tests; the
// drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: circles, polygons, points, N, M and π white (circles that only frame a
// polygon gray); a radius r, a diameter d and every length given as a radius gold; a perimeter ρ and a circumference c pink;
// an area α violet (periwinkle). Notes, counters and "not to scale" gray.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', dark: '#4a4a4a', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r4 = (v) => { const r = Math.round(v * 1e4) / 1e4; return Object.is(r, -0) ? 0 : r; };
  F.r4 = r4;

  // ---------------------------------------------------------------- the numbers of the lesson
  // N = n sin(180°/n) and M = n sin(180°/n) cos(180°/n), as in the perimeter and area theorems
  F.N = (n) => n * Math.sin(180 / n * RAD);
  F.M = (n) => n * Math.sin(180 / n * RAD) * Math.cos(180 / n * RAD);
  // dp places, cut (not rounded) after rounding to 10 places, with "…" when nonzero digits were dropped: N(3) → "2.59807…"
  F.cut = (x, dp) => {
    const s = (Math.round(x * 1e10) / 1e10).toFixed(10);
    const [a, b] = s.split('.');
    const kept = b.slice(0, dp), rest = b.slice(dp);
    return `${a}.${kept}${/[1-9]/.test(rest) ? '…' : ''}`;
  };
  // a number to dp places, as a string
  F.fix = (x, dp) => (Math.round(x * 10 ** dp) / 10 ** dp).toFixed(dp);
  // the polygons of the tables: 3, 6, 12 and 24 sides, then 100, 1000 and 10000
  F.STOPS = [3, 6, 12, 24, 100, 1000, 10000];
  F.NROW = (n) => ({ n, N: F.N(n) });
  F.MROW = (n) => ({ n, M: F.M(n) });
  // π to ten places, and more of its digits for the stream
  F.PI10 = '3.1415926536';
  F.PI_DIGITS = '3.14159265358979323846264338327950288419716939937510582097494459230781640628620899862803482534211706798214808651';
  // the earth: 93 million miles from the sun, its path taken as a circle
  F.EARTH = { r: 93 };
  F.EARTH.year = 2 * Math.PI * F.EARTH.r;          // ≈ 584.3 million miles
  F.EARTH.day = F.EARTH.year / 365;                // ≈ 1.6 million miles
  // the pool: 10 cubits across, a line of 30 cubits around it
  F.POOL = { d: 10, c: 30 };
  // the your turn: radii 6 and 8
  F.YT = { a: 6, b: 8 };
  F.gcd = (a, b) => (b ? F.gcd(b, a % b) : a);
  F.ratio = (a, b) => { const g = F.gcd(a, b); return [a / g, b / g]; };

  // ---------------------------------------------------------------- the sun and the earth's path (not to scale)
  // the sun at the origin, a white circle with 12 short rays; the path a white dashed circle; the earth starts at angle 0.
  // The number line of the held guess (0 to 1000 million miles) lies under the path.
  F.ORBIT = {
    wide: { R: 4, sun: 0.8, ray: [1.0, 1.35], box: [-6, -5, 6, 5], note: [4.6, -4.55],
      line: { y: -5.7, at: -5, unit: 0.01 }, boxLine: [-6, -6.75, 6, 4.6] },
    narrow: { R: 3.6, sun: 0.75, ray: [0.95, 1.25], box: [-4.6, -5.5, 4.6, 5.5], note: [2.6, 4.3],
      line: { y: -5.1, at: -4, unit: 0.008 }, boxLine: [-4.6, -6.75, 4.6, 4.1] },
  };
  F.ORBIT.span = [0, 1000];
  F.ORBIT.truth = 584;
  F.ORBIT.tol = 40;
  F.ORBIT.x = (L, v) => [L.line.at + L.line.unit * v, L.line.y];

  // ---------------------------------------------------------------- the four inscribed polygons (3, 6, 12 and 24 sides)
  // in a row on a wide stage, in a 2-by-2 grid on a narrow one; a vertex up; the label "n = …" under each circle
  F.POLYS = {
    ns: [3, 6, 12, 24],
    wide: { R: 1.7, c: [[-6, 0.2], [-2, 0.2], [2, 0.2], [6, 0.2]], labDy: -2.15, box: [-8, -2.6, 8, 2.4] },
    narrow: { R: 1.6, c: [[-2, 2.15], [2, 2.15], [-2, -1.95], [2, -1.95]], labDy: -2.0, box: [-3.9, -4.25, 3.9, 3.95] },
  };

  // ---------------------------------------------------------------- the circle of the tables, and of c = 2πr
  F.TC = { r: 3.4, box: [-4.1, -4.1, 4.1, 4.1], rLab: [0.42, 1.7] };
  // the radius scales between these while c ÷ d stays π
  F.TC.grow = [3.4, 1.5, 3.4];

  // ---------------------------------------------------------------- the round pool, seen from above
  F.POOL.fig = { rOut: 2.8, rIn: 2.55, box: [-3.7, -3.6, 3.7, 3.6], dLab: [0, 0.42], cDeg: 52, cGap: 0.95 };

  // ---------------------------------------------------------------- the circle with radius 3
  F.R3 = { r: 3, O: [0, 0], A: [3, 0], box: [-3.9, -3.8, 3.9, 3.8], rLab: [1.5, 0.38] };

  // ---------------------------------------------------------------- the your turn: radii 6 and 8 (drawn 1.8 and 2.4)
  F.YTFIG = {
    wide: { a: { c: [-3, 0], R: 1.8 }, b: { c: [2.6, 0], R: 2.4 }, box: [-5.2, -2.8, 5.4, 2.8] },
    narrow: { a: { c: [0, 2.75], R: 1.8 }, b: { c: [0, -2.15], R: 2.4 }, box: [-2.9, -4.9, 2.9, 4.9] },
  };

  // ---------------------------------------------------------------- the pizza of the teaser: a crust ring and one slice
  F.PIZZA = { R: 3, crust: 2.6, box: [-4.2, -4, 4.2, 4], slice: [60, 120], pull: 0.7 };

  // points on a circle, counterclockwise from deg0 to deg1
  F.arcPts = (c, r, deg0, deg1, k = 96) => Array.from({ length: k + 1 }, (_, i) => {
    const a = (deg0 + (deg1 - deg0) * i / k) * RAD;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });
  // a regular polygon's vertices, vertex 0 straight up, then counterclockwise
  F.verts = (c, r, n) => Array.from({ length: n }, (_, i) => {
    const a = (90 + 360 * i / n) * RAD;
    return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  });

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
