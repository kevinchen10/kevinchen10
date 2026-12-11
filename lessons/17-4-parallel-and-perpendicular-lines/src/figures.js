// Line art and numbers for "Parallel and Perpendicular Lines" (window.FIG): our stand-in stick figure of a runner, built so that
// its upper arm and thigh have slope 4/5 and its shin −5/4, and every coordinate the lesson uses. All new drawings: white
// strokes for what the geometry uses, gray for the rest of the figure and notes; the quantity colors are passed in by the lesson.
// World units are plane units, y up (the plane's point (x, y) is [x, y]); in the runner 1 unit is one grid square.
(function (root) {
  const E = root.E || {};
  const { Poly, Line, Create, FadeIn, AnimGroup, LaggedStart, Succession } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', teal: '#5CD0B3', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the world: every coordinate the lesson uses
  F.W = {
    // the runner: shoulder A, elbow B, hip C, knee D, foot E (AB and CD slope 4/5, DE slope −5/4)
    A: [8, 12], B: [3, 8], C: [5, 4], D: [0, 0], E: [-4, 5],
    // the gray rest of the figure: the back forearm, the front leg, the front arm, the head and the ground
    forearm: [[3, 8], [4.5, 5.5]], frontLeg: [[5, 4], [10, 2], [10, -4]], frontArm: [[8, 12], [12, 10], [14, 13]],
    head: [9.5, 15], headR: 1.6, ground: [[-5, -4], [15, -4]],
    runPlane: { x: [-6, 16], y: [-5, 17] }, runBox: [-5.4, -5, 15.6, 17.2], runBoxN: [-5, -4.8, 14.6, 17],
    // two parallel lines that turn together: ℓ₁ through (−2, 1) with its dot on a circle of radius 3, ℓ₂ through (2, −1)
    parPlane: { x: [-6, 6], y: [-5, 5] }, parBox: [-6.6, -5.6, 6.6, 5.6], c1: [-2, 1], c2: [2, -1], parR: 3, parFrom: -80, parTo: 80, par0: 40,
    // the parallel proof: ℓ₁ through Q and P, ℓ₂ through T and S (both slope 3/2), on the x-axis R and U below P and S
    Q: [-4, 0], P: [-2, 3], R: [-2, 0], T: [1, 0], S: [3, 3], U: [3, 0], proofBox: [-6, -1.5, 6.2, 5.5], proofBoxN: [-5.6, -1.2, 5, 5.2],
    // perpendicular lines through O: ℓ₁'s dot on grid points with x from 1 to 5, ℓ₂ turned a quarter turn from it
    perpPlane: { x: [-6, 6], y: [-6, 6] }, perpBox: [-6.6, -6.6, 6.6, 6.6], H0: [5, 4], hBounds: [1, -5, 5, 5],
    // the perpendicular proof: ℓ₁ = GF (slope 2), ℓ₂ = GH (slope −1/2), the vertical cut FH, the altitude GK
    G: [-3, 2], F: [-1, 6], H: [-1, 1], Kp: [-1, 2], perpAxes: { x: [-5.5, 3], y: [-1, 7.5] }, perpProofBox: [-5.6, -1.6, 3.6, 7.6],
    // a vertical and a horizontal line
    nvBox: [-5, -4, 5, 4],
    // your turn: J(0, 1), K(5, 4), L(3, −2) and N(18, y)
    J: [0, 1], Kj: [5, 4], L: [3, -2], Nx: 18, N: [18, -27], N23: [18, 23],
    ytSmall: { x: [-2, 19], y: [-5, 6] }, ytSmallBox: [-2.6, -5.6, 19.6, 6.6],
    ytPlane: { x: [-2, 19], y: [-28, 6] }, ytBox: [-2.6, -28.6, 19.6, 6.6],
    // the teaser: a wire from (0, 0) to (54, 45)
    wireA: [0, 0], wireB: [54, 45], teaserBox: [-4, -4, 58, 49],
  };
  // where the line through L with slope m meets JK (y = 1 + 3x/5)
  F.meetJK = (m) => { const x = (F.W.L[1] - m * F.W.L[0] - 1) / (0.6 - m); return [x, 1 + 0.6 * x]; };
  // the point of ℓ₁'s circle at an angle (degrees), and the angle of a point on it
  F.onPar = (deg) => [F.W.c1[0] + F.W.parR * Math.cos(deg * Math.PI / 180), F.W.c1[1] + F.W.parR * Math.sin(deg * Math.PI / 180)];
  F.degOf = (p) => Math.atan2(p[1] - F.W.c1[1], p[0] - F.W.c1[0]) * 180 / Math.PI;

  // ---------------------------------------------------------------- the runner: our stick figure. The named limbs (upper arm
  // AB, torso CA, thigh CD, shin DE) are white, the rest gray; a gray note names the originals. show() draws it limb by limb.
  F.runner = (ctx) => {
    const W = F.W, u = ctx.uiScale;
    const limb = (pts, color = K.text) => Poly(pts, { stroke: color, width: 3, z: 8, cap: 'round', join: 'round' });
    const named = { CA: limb([W.C, W.A]), AB: limb([W.A, W.B]), CD: limb([W.C, W.D]), DE: limb([W.D, W.E]) };
    const gray = { forearm: limb(W.forearm, K.muted), frontArm: limb(W.frontArm, K.muted), frontLeg: limb(W.frontLeg, K.muted) };
    const head = new E.Arc(W.head, W.headR, -90, 270, { stroke: K.muted, width: 3, z: 8 });
    const ground = Line(W.ground[0], W.ground[1], { stroke: K.muted, width: 1.5, z: 6 });
    const n = ctx.narrow;
    const note = E.Text('our stick figure; the originals were computer drawings made from high-speed photos of runners',
      Object.assign({ at: [W.ground[0][0], W.ground[0][1]], align: 'left', size: n ? 12 : 14, color: K.muted, dy: 18 * u, z: 22 }, n ? { width: 210, valign: 'top', dy: 8 * u } : {}));
    const R = { named, gray, head, ground, note };
    R.limbs = [named.CA, head, gray.frontArm, named.AB, gray.forearm, named.CD, named.DE, gray.frontLeg];
    R.mobs = [...R.limbs, ground, note];
    R.show = () => Succession([Create(ground, { runTime: 0.5 }),
      LaggedStart(R.limbs.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.45 }),
      FadeIn(note, { runTime: 0.6 })]);
    // everything but the three limbs the lesson studies goes dim (or comes back with dim(1))
    R.dim = (to = 0.35, runTime = 0.6) => AnimGroup([named.CA, head, ground, ...Object.values(gray)].filter((m) => m.scene).map((m) => E.Transform(m, { opacity: to }, { runTime })));
    return R;
  };

  // ---------------------------------------------------------------- a gray arrow beside a line, from p to q (shifted `off` px
  // to its left, so it never covers it): a stroke and a chevron at q
  F.arrow = (ctx, p, q, o = {}) => {
    const color = o.color || K.muted, off = o.off ?? 14, width = o.width ?? 2;
    const shift = (pt) => () => {
      const s = ctx.scene.cam.s, k = (off * ctx.uiScale) / s;
      const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1;
      return [pt[0] - (dy / L) * k, pt[1] + (dx / L) * k];
    };
    const a = shift(p), b = shift(q);
    const line = Line(a(), b(), { stroke: color, width, z: 7 });
    line.addUpdater(() => { line.pts = [a(), b()]; });
    const head = root.W.chevron(b, [q[0] - p[0], q[1] - p[1]], { stroke: color, width, z: 7, len: 10 });
    const R = { line, head, mobs: [line, head] };
    R.show = () => Succession([Create(line, { runTime: 0.7 }), FadeIn(head, { runTime: 0.25 })]);
    return R;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
