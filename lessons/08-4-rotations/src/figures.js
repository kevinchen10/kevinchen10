// Line art and numbers for "Rotations": the two tortoises (one the half-turn of the other about the pin P), triangle ABC
// with two mirrors crossing at P at 60°, segment NO with perpendicular mirrors (your turn), and the horses and riders of the
// teaser. Everything here is plain data (CH8.figure specs, points and pure maths), so it also loads in Node for the tests;
// the drawings are new, stroke-only line art.
// Colors, one per quantity for the whole lesson: the first mirror ℓ₁ lavender, the second mirror ℓ₂ violet; the first
// image (△DEF, the first tortoise copy) gold; the second image (△GHI, the second tortoise copy) and the turn arcs pink; the
// angle x between the mirrors teal; tracings, helper lines and circles gray; names white.
(function (root) {
  const K = {
    white: '#ffffff', muted: '#888888', lav: '#c08ce8', peri: '#8c93f5', gold: '#f0ac5f', pink: '#ee8fc6', teal: '#5cd0b3',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  const RAD = Math.PI / 180;
  const r3 = (v) => Math.round(v * 1000) / 1000;
  F.r3 = r3;
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  F.add = (p, v) => [r3(p[0] + v[0]), r3(p[1] + v[1])];
  F.polar = (c, r, deg) => [c[0] + r * Math.cos(deg * RAD), c[1] + r * Math.sin(deg * RAD)];
  // the heading of q seen from c, in degrees (−180, 180]
  F.heading = (c, q) => Math.atan2(q[1] - c[1], q[0] - c[0]) / RAD;
  // q turned deg degrees counterclockwise about c
  F.turn = (q, c, deg) => {
    const a = deg * RAD, x = q[0] - c[0], y = q[1] - c[1];
    return [c[0] + x * Math.cos(a) - y * Math.sin(a), c[1] + x * Math.sin(a) + y * Math.cos(a)];
  };
  // the counterclockwise angle from heading a to heading b, in [0, 360)
  F.ccw = (a, b) => ((b - a) % 360 + 360) % 360;
  const shift = (pts, at) => pts.map(([x, y]) => [r3(at[0] + x), r3(at[1] + y)]);
  const flip = (pts) => pts.map(([x, y]) => [-x, -y]);

  // ---------------------------------------------------------------- the tortoises
  // P (0, 0) is the pin. The top tortoise (side view, facing right) is centered (0, 2.4); its head tip sits 3 from P at
  // heading 51°. The bottom tortoise is its half-turn about P: centered (0, −2.4), upside down, facing left.
  F.TORT = {
    P: [0, 0], at: [0, 2.4], headR: 3, headDeg: 51,
    box: [-4.5, -4, 4.5, 4], boxNarrow: [-4, -4.2, 4, 4.2],
    // where a tap counts as "the tortoise's own middle" in the pin guess
    middle: [0, 2.4], middleTol: 1.2, tol: 0.6, bounds: [-4.5, -4.5, 4.5, 4.5],
    // the demonstration pin of the `pinned` beat: the tip of the tail
    demoPin: null,
    // the drag of the tracing's head: headings from 51° (no turn) to 300°; it snaps onto 231° (a half-turn)
    range: [51, 300], target: 231, snapTol: 4,
  };
  F.TORT.head = F.polar(F.TORT.P, F.TORT.headR, F.TORT.headDeg).map(r3); // (1.888, 2.331)
  const HEAD = [r3(F.TORT.head[0] - F.TORT.at[0]), r3(F.TORT.head[1] - F.TORT.at[1])];
  const TORT = [
    { pts: [[-1.6, -0.35], [-1.5, 0.1], [-1.2, 0.5], [-0.7, 0.82], [0, 0.95], [0.7, 0.82], [1.2, 0.5], [1.5, 0.1], [1.6, -0.35]], closed: true }, // shell
    { pts: [[-0.35, -0.05], [0.35, -0.05], [0.55, 0.3], [0.35, 0.62], [-0.35, 0.62], [-0.55, 0.3]], closed: true }, // the middle plate
    { pts: [[0.35, 0.62], [0.5, 0.86]] }, { pts: [[-0.35, 0.62], [-0.5, 0.86]] }, // plate seams
    { pts: [[0.55, 0.3], [1.3, 0.38]] }, { pts: [[-0.55, 0.3], [-1.3, 0.38]] },
    { pts: [[0.35, -0.05], [0.55, -0.35]] }, { pts: [[-0.35, -0.05], [-0.55, -0.35]] },
    { pts: [[1.5, 0.05], [1.62, 0.2], [1.8, 0.17], HEAD, [1.74, -0.22], [1.52, -0.26]] }, // neck and head
    { pts: [[0.95, -0.35], [1.05, -0.75], [1.3, -0.75]] }, { pts: [[0.6, -0.35], [0.65, -0.62]] }, // front legs (near, far)
    { pts: [[-0.95, -0.35], [-1.05, -0.75], [-0.8, -0.75]] }, { pts: [[-0.6, -0.35], [-0.55, -0.62]] }, // back legs
    { pts: [[-1.6, -0.22], [-1.92, -0.4]] }, // tail
  ];
  // three points and their partners, for the pin beat: the head tip (heading 51°), the tip of the tail (about 134°) and the
  // top of the shell (90°), so the three dashed partner segments through P run well apart; P's name sits at 190° in that beat
  F.TORT.marks = { head: F.TORT.head, tail: F.add(F.TORT.at, [-1.92, -0.4]), shell: F.add(F.TORT.at, [0, 0.95]) };
  F.TORT.pinNameDeg = 190;
  F.TORT.demoPin = F.TORT.marks.tail;
  // the top tortoise, and the bottom one (its half-turn about P), as CH8.figure specs; the eye is a dot
  F.tortoiseSpec = (id = 'top', upsideDown = false) => {
    const at = upsideDown ? [-F.TORT.at[0], -F.TORT.at[1]] : F.TORT.at;
    const tr = (pts) => shift(upsideDown ? flip(pts) : pts, at);
    return {
      id, paths: TORT.map((p) => ({ pts: tr(p.pts), closed: !!p.closed })),
      points: { eye: { p: tr([[1.71, 0.02]])[0], name: '', dot: true } },
    };
  };

  // ---------------------------------------------------------------- the triangles
  // ℓ₁ through P at heading 0°, ℓ₂ through P at heading 60° (x = 60°). A (4.5, −1), B (2.4, −2.4), C (4.8, −2.8): B and C are
  // fixed offsets from A, so dragging A moves the triangle without turning it. D, E, F lie between the mirrors; G, H, I
  // beyond ℓ₂: the turn is 120°, twice x.
  F.TRI = {
    P: [0, 0], A: [4.5, -1], dB: [-2.1, -1.4], dC: [0.3, -1.8], h1: 0, h2: 60, m2len: 5.6,
    box: [-5, -3.5, 6.5, 6.2], boxNarrow: [-4.6, -3.4, 6.2, 6.0],
    // the circles about P through A, B and C reach down to y −5.6
    circleBox: [-6, -6, 6.4, 6.2],
    // the drag: A in a box (snapped to tenths), ℓ₂ by headings from 25° to 80° (whole degrees)
    aBox: [3, -1.6, 5, -0.4], range: [25, 80], snap: 0.1,
    dragBox: [-5.2, -3.6, 6.5, 6.5],
    // the reason for 2x: around P, the rays to A, D and G and the two mirrors
    whyBox: [-2.2, -1.8, 5.2, 5], whyBoxNarrow: [-2.2, -1.6, 5.2, 4.9],
    // the mirrors in the other order: A lands at heading −132.5°; in that beat ℓ₂ sweeps from 60° up to 80° and back, so
    // both images stay in the view
    orderBox: [-5.6, -4, 6.5, 6.2], orderSweep: [80, 60],
  };
  F.triPts = (A = F.TRI.A) => ({ A: A.slice(), B: F.add(A, F.TRI.dB), C: F.add(A, F.TRI.dC) });
  F.line = (deg, c = F.TRI.P) => [c.slice(), F.polar(c, 1, deg)];
  // the four pieces of ∡APG, cut by ℓ₁, the ray PD and ℓ₂ (A below ℓ₁, D between the mirrors): ∡1 = ∡2, ∡3 = ∡4
  F.pieces = (A = F.TRI.A, h2 = F.TRI.h2) => {
    const a = F.heading(F.TRI.P, A); // negative: A is below ℓ₁
    const d = -a; // D, the reflection of A through ℓ₁
    const g = 2 * h2 - d; // G, the reflection of D through ℓ₂
    return { a: r3(a), d: r3(d), g: r3(g), one: r3(0 - a), two: r3(d - 0), three: r3(h2 - d), four: r3(g - h2), APG: r3(g - a), x: h2 };
  };

  // ---------------------------------------------------------------- your turn: NO with perpendicular mirrors
  F.YT = {
    P: [0, 0], N: [1.5, 2.8], O: [3.5, 1.2],
    box: [-5, -4, 5, 4], boxNarrow: [-4.4, -3.8, 4.4, 3.8],
  };

  // ---------------------------------------------------------------- the teaser: two horses and two riders
  // a horse of our own (side view, facing right, 3.5 long) centered (0, 1.9), and its half-turn about (0, 0); a card with a
  // rider and the rider's half-turn
  const HORSE = [
    { pts: [[-1.1, 0.35], [-0.6, 0.5], [0.5, 0.5], [0.95, 0.45], [1.05, 0.1], [0.9, -0.25], [0.4, -0.35], [-0.6, -0.35], [-1.05, -0.2]], closed: true }, // body
    { pts: [[0.85, 0.45], [1.25, 1.0], [1.45, 1.15], [1.8, 0.85], [1.75, 0.72], [1.45, 0.8], [1.25, 0.55], [1.05, 0.1]] }, // neck and head
    { pts: [[1.32, 1.08], [1.36, 1.3], [1.45, 1.15]] }, // ear
    { pts: [[0.8, 0.55], [1.0, 0.85], [1.2, 1.1]] }, // mane
    { pts: [[0.8, -0.3], [0.85, -1.15]] }, { pts: [[0.55, -0.35], [0.5, -1.15]] }, // front legs
    { pts: [[-0.5, -0.35], [-0.55, -1.15]] }, { pts: [[-0.85, -0.3], [-0.95, -1.15]] }, // back legs
    { pts: [[-1.1, 0.3], [-1.5, 0.1], [-1.7, -0.5]] }, // tail
  ];
  const RIDER = [
    { pts: [[0, 1.17], [0.16, 1.11], [0.22, 0.95], [0.16, 0.79], [0, 0.73], [-0.16, 0.79], [-0.22, 0.95], [-0.16, 1.11]], closed: true }, // head
    { pts: [[0, 0.73], [0, 0.0]] }, // body
    { pts: [[0, 0.5], [0.42, 0.28]] }, // arm, holding the reins
    { pts: [[0, 0.0], [0.38, -0.22], [0.32, -0.7]] }, { pts: [[0, 0.0], [-0.32, -0.22], [-0.26, -0.7]] }, // legs, apart as if astride
  ];
  F.TEASE = {
    horse: [0, 1.9], card: [3.4, -2.4, 7.4, 2.4], rider: [5.4, 1.1],
    cardNarrow: [-2, -8.5, 2, -3.5], riderNarrow: [0, -4.9],
    box: [-2.6, -3.6, 7.8, 3.6], boxNarrow: [-2.6, -8.8, 2.6, 3.6],
  };
  const art = (parts, at, upside, about) => parts.map((p) => {
    const pts = shift(p.pts, at).map((q) => (upside ? [r3(2 * about[0] - q[0]), r3(2 * about[1] - q[1])] : q));
    return { pts, closed: !!p.closed };
  });
  F.horseSpec = (id, upside = false) => ({ id, paths: art(HORSE, F.TEASE.horse, upside, [0, 0]), points: {} });
  F.riderSpec = (id, at, upside = false) => ({ id, paths: art(RIDER, at, upside, [at[0], at[1] - 1.1]), points: {} });

  if (typeof module !== 'undefined' && module.exports) module.exports = F;
  else root.FIG = F;
})(typeof window !== 'undefined' ? window : globalThis);
