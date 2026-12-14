// Shapes and numbers for "Lines" (window.FIG): the colors, the pool of the hook (a basin filled by a hose at a steady rate),
// the points, slopes and lines of every example, the turning line of the perpendicular beats, the triangle PRQ, the teaser's
// two curves, and every world box the lesson frames. World units are plane units (in the pool: hours across, feet up), y up.
// The quantity colors: white the first line, its points and settled results; gold the run and everything across (x − x₁, an
// x-intercept, a in x = a, the time t); pink the rise and everything up (y − y₁, the y-intercept b, b in y = b, the depth);
// lavender a second line on the same plane; gray copies, the tempting wrong line, notes and the grid; blue the truth at its reveal.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- slopes and lines
  F.slope = (p, q) => (q[1] - p[1]) / (q[0] - p[0]);
  // the line through p with slope m, as y at x (point-slope form, solved for y)
  F.lineAt = (p, m) => (x) => m * (x - p[0]) + p[1];
  // its y-intercept b of y = mx + b
  F.icpt = (p, m) => p[1] - m * p[0];
  // the base AP.curve builds every line from: y = a·base(b(x − h)) + k with a = m, h = x₁, k = y₁ is y − y₁ = m(x − x₁)
  F.lin = (x) => x;
  F.linParams = (p, m) => ({ a: m, h: p[0], k: p[1] });
  // where two lines y = m1 x + b1 and y = m2 x + b2 meet
  F.meet = (m1, b1, m2, b2) => { const x = (b2 - b1) / (m1 - m2); return [x, m1 * x + b1]; };
  // Ax + By + C = 0: its intercepts
  F.xIcpt = (A, B, C) => -C / A;
  F.yIcpt = (A, B, C) => -C / B;

  // ---------------------------------------------------------------- the hook: the pool (feet), filled steadily
  F.pool = { w: 16, h: 8, t0: 2, t1: 6, P: [2, 3], Q: [6, 6] };
  F.depth = (t) => 0.75 * t + 1.5; // 3 ft at 2 h, 6 ft at 6 h; 1.5 ft when the hose went on
  // the two tempting starts: empty (0 ft, which would rise 1.5 ft an hour and reach 9 ft at 6 h), and 1 ft (from 6 ft ÷ 6 h)
  F.emptyRate = 3 / 2;
  F.oneFootRate = 6 / 6;

  // ---------------------------------------------------------------- the examples
  F.ex = {
    AB: { A: [-2, 4], B: [4, 1], slides: [[0, 3], [2, 2]] },
    four: [{ m: 1, b: 1, tex: 'm = 1' }, { m: -2, b: 1, tex: 'm = -2' }, { m: 0, b: 1, tex: 'm = 0' }, { x: -3, tex: '\\text{no slope}' }],
    ps: { P1: [1, 1], m: 1 / 2, xs: [5, 7, -3] },
    sketch: { P: [2, -3], m: -1 / 3, Q: [5, -4] },
    two: { P: [-1, 1], Q: [2, 7] },
    si: { m: -2, b: 5, Q: [1, 3] },
    read: { m: -3 / 4, b: 2, Q: [4, -1] }, // 4y + 3x = 8
    vert: { P: [4, -1] },
    gen: { A: 2, B: -5, C: -10 }, // 2x − 5y − 10 = 0
    fam: { m: 1 / 3, b0: 1, lo: -3, hi: 4, snap: 0.5 },
    par: { m: 1 / 3, b: [1, -2], from: [[-3, 0], [0, -2]] },
    parG: { m: 2, b: -5 / 2, P: [-3, 1] }, // 4x − 2y = 5 and the point (−3, 1)
    perp: { m: 2 / 3, tri: [[0, 0], [3, 0], [3, 2]], turned: [[0, 0], [0, 3], [-2, 3]] },
    corner: { P: [2, 1], R: [8, 3], Q: [6, 9] },
    yt: { m: 3 / 2, b: -4, P: [3, 1], wrong: { m: 2 / 3, b: -1 } }, // 3x − 2y = 8, the point (3, 1)
  };
  // a point turned a quarter turn counterclockwise about the origin
  F.quarter = (p) => [-p[1], p[0]];
  // the line through the origin at heading deg (degrees), as two far points (the stage clips it)
  F.turnLine = (deg, R = 60) => { const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a); return [[-R * c, -R * s], [R * c, R * s]]; };
  F.perpDeg = (Math.atan(2 / 3) * 180) / Math.PI; // ≈ 33.69°

  // ---------------------------------------------------------------- the teaser (the next lesson's hook): x³ − 8x² + 16x = 3√x
  F.cubic = (x) => x * x * x - 8 * x * x + 16 * x;
  F.root3 = (x) => 3 * Math.sqrt(x);
  // where the two graphs meet for x > 0.5 (the two near 0 sit on top of each other at this scale), by bisection
  F.teaserMeets = () => {
    const g = (x) => F.cubic(x) - F.root3(x), out = [0];
    for (let x = 0.5; x < 6.5; x += 0.01) {
      if (Math.sign(g(x)) !== Math.sign(g(x + 0.01))) {
        let a = x, b = x + 0.01;
        for (let k = 0; k < 50; k++) { const c = (a + b) / 2; if (Math.sign(g(c)) === Math.sign(g(a))) a = c; else b = c; }
        out.push((a + b) / 2);
      }
    }
    return out;
  };

  // ---------------------------------------------------------------- world boxes [x0, y0, x1, y1]
  F.W = {
    pool: [-2, -1.5, 20, 10],
    plane: [-1, -1, 8.5, 8],
    resolve: [-1, -1, 8.5, 10],
    ab: [-4, -2, 6, 6],
    four: [-5, -4, 5, 5],
    ps: [-5, -3, 8, 5],
    sketch: [-3, -6, 7, 2],
    two: [-4, -2, 4, 9],
    si: [-2, -2, 5, 7],
    read: [-3, -3, 6, 5],
    vert: [-3, -4, 7, 4],
    icpt: [-3, -4, 8, 3],
    fam: [-6, -4, 6, 5],
    parG: [-6, -4, 3, 6],
    perp: [-4, -2, 5, 5],
    perpNarrow: [-3, -1, 4, 4.5],
    corner: [0, -0.5, 10, 10],
    why: [-1, -4, 7, 6],
    teaser: [-1, -1.5, 6.5, 11],
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
