// Line art and numbers for "Coordinate Proofs" (window.FIG): our stand-in for the first page of a book printed in 1637 (no
// portrait is drawn), the rectangle of the earlier congruent-triangles proof, the closing circle, and every coordinate the lesson
// uses. All new drawings: white strokes for what the geometry uses, gray for scenery and notes; the quantity colors are passed in by
// the lesson. World units are plane units, y up (the plane's point (x, y) is [x, y]).
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', teal: '#5CD0B3', lavender: '#C08CE8',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  F.add = (p, d) => [p[0] + d[0], p[1] + d[1]];
  F.dist = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);

  // ---------------------------------------------------------------- the world: every coordinate the lesson uses
  F.W = {
    // the stand-in page, centered on the origin; its box leaves room for the gray note under it
    pageBox: [-4, -5.4, 4, 5],
    // the earlier rectangle (the congruent-triangles proof), drawn beside the page: shifted right on a laptop, down on a phone
    old: { A: [-2.5, -1.5], B: [2.5, -1.5], C: [2.5, 1.5], D: [-2.5, 1.5] }, shiftWide: [8, 0], shiftNarrow: [0, -9],
    // the rectangle of the first coordinate proof: 5 wide, 3 tall, with A at the origin
    A: [0, 0], B: [5, 0], C: [5, 3], D: [0, 3],
    rectPlane: { x: [-1, 7], y: [-1, 5] }, rectBox: [-1.6, -1.6, 8.4, 5.6], rectBounds: [1, 1, 6.5, 4.5],
    // the triangle of the second proof: a = 6, b = 2, c = 4; M and N the midpoints of AC and BC
    tA: [0, 0], tB: [6, 0], tC: [2, 4], triPlane: { x: [-1, 7], y: [-1, 5] }, triBox: [-1.6, -1.6, 7.8, 5.6], triBounds: [-1, 1, 7, 4.8],
    // the parallelogram of the your turn: a = 5, b = 2, c = 3 (D slides from (0, 3) to (3.5, 3) in your-turn-why, so C reaches
    // (8.5, 3): the x-axis runs to 9)
    pA: [0, 0], pB: [5, 0], pD: [2, 3], pC: [7, 3], pgPlane: { x: [-1, 9], y: [-1, 4.5] }, pgBox: [-1.6, -1.6, 10, 5],
    pgSlide: [0, 2, 3.5],
    // the closing circle: radius 4 about O; A and C the ends of a diameter, B(a, b) on the circle
    R: 4, cA: [-4, 0], cC: [4, 0], cB: [2.4, 3.2], circleBox: [-5, -4.6, 5, 4.8],
  };
  // where the beside-the-page figure sits on this stage
  F.shift = (ctx) => (ctx.narrow ? F.W.shiftNarrow : F.W.shiftWide);
  // the box framing the page and the figure beside it
  F.pairBox = (ctx) => (ctx.narrow ? [-4.2, -12.8, 4.2, 5] : [-4.2, -5.4, 11.8, 5]);

  // ---------------------------------------------------------------- the stand-in page: a frame with a gray margin line, the title in
  // our own type, the year, and ten gray lines standing for text, with a gray note naming the original.
  F.page = (ctx) => {
    const n = ctx.narrow;
    const frame = E.Poly([[-3, -4], [3, -4], [3, 4], [-3, 4]], { closed: true, stroke: K.text, width: 2, z: 5 });
    const margin = E.Line([-2.3, -3.6], [-2.3, 3.6], { stroke: K.muted, width: 1, z: 5 });
    const title = E.Text('La Géométrie', { at: [0.15, 3.1], size: n ? 15 : 20, color: K.text, z: 8 });
    const year = E.Text('1637', { at: [0.15, 2.4], size: n ? 12 : 14, color: K.muted, z: 8 });
    // the title stays inside the page however far the camera pulls back (text keeps its pixel size otherwise)
    const tb = title.size;
    title.addUpdater((m, sc) => { if (sc.cam.s > 0) m.size = Math.min(tb, (0.6 * sc.cam.s) / (sc.uiScale || 1)); });
    const rows = [];
    for (let i = 0; i < 10; i++) {
      const y = 1.6 - (i * 5) / 9, x1 = i === 9 ? 0.4 : 2.5 - (i % 3) * 0.3;
      rows.push(E.Line([-1.9, y], [x1, y], { stroke: K.muted, width: 2, z: 6 }));
    }
    const note = E.Text('our stand-in for the first page of Descartes\'s 1637 work',
      Object.assign({ at: [0, -4.35], valign: 'top', size: n ? 12 : 14, color: K.muted, z: 22 }, n ? { width: 210 } : {}));
    const R = { frame, margin, title, year, rows, note, mobs: [frame, margin, title, year, ...rows, note] };
    R.show = () => E.Succession([
      E.AnimGroup([E.Create(frame, { runTime: 0.8 }), E.Create(margin, { runTime: 0.8 })]),
      E.AnimGroup([E.FadeIn(title, { runTime: 0.6 }), E.FadeIn(year, { runTime: 0.6 })]),
      E.LaggedStart(rows.map((m) => E.Create(m, { runTime: 0.35 })), { lagRatio: 0.3 }),
      E.FadeIn(note, { runTime: 0.5 }),
    ]);
    R.hide = (runTime = 0.5) => F.fade(R.mobs, runTime);
    return R;
  };

  // ---------------------------------------------------------------- the earlier proof: rectangle ABCD with its diagonals and the
  // overlapping triangles DAB and CBA filled gray, shifted beside the page, with a gray line naming the congruence it used.
  F.oldRect = (ctx, shift) => {
    const W = F.W, n = ctx.narrow, u = ctx.uiScale;
    const P = {}; for (const k of 'ABCD') P[k] = F.add(W.old[k], shift);
    const sides = [['A', 'B'], ['B', 'C'], ['C', 'D'], ['D', 'A']].map(([p, q]) => E.Line(P[p], P[q], { stroke: K.text, width: 2, z: 6 }));
    const diags = [E.Line(P.A, P.C, { stroke: K.text, width: 2, z: 6 }), E.Line(P.D, P.B, { stroke: K.text, width: 2, z: 6 })];
    const t1 = E.Poly([P.D, P.A, P.B], { closed: true, stroke: 'none', fill: K.muted, fillOpacity: 0.2, z: 3 });
    const t2 = E.Poly([P.C, P.B, P.A], { closed: true, stroke: 'none', fill: K.muted, fillOpacity: 0.2, z: 3 });
    const off = { A: [-1, -1], B: [1, -1], C: [1, 1], D: [-1, 1] };
    const names = 'ABCD'.split('').map((k) => new E.Label(`\\mathrm{${k}}`, { at: P[k], dx: off[k][0] * 14 * u, dy: -off[k][1] * 14 * u, size: n ? 15 : 18, color: K.text, z: 8 }));
    const tag = new E.Label('\\triangle \\mathrm{DAB} \\cong \\triangle \\mathrm{CBA}', { at: F.add([0, -1.5], shift), dy: 34 * u, size: n ? 14 : 17, color: K.muted, z: 8 });
    // the outline of each triangle, traced once by a passing white flash as its fill appears (never on stage itself), so the two
    // overlapping triangles read one at a time
    const edge = (a, b, c) => E.Poly([a, b, c, a], { closed: false, stroke: K.text, width: 2, z: 7 });
    const o1 = edge(P.D, P.A, P.B), o2 = edge(P.C, P.B, P.A);
    const one = (t, o) => E.AnimGroup([E.FadeIn(t, { runTime: 0.6 }), E.ShowPassingFlash(o, { color: '#ffffff', strokeWidth: 4, runTime: 0.9 })]);
    const R = { P, sides, diags, t1, t2, names, tag, mobs: [...sides, ...diags, t1, t2, ...names, tag] };
    R.show = () => E.Succession([
      E.LaggedStart(sides.map((m) => E.Create(m, { runTime: 0.4 })), { lagRatio: 0.3 }),
      E.AnimGroup([...diags.map((m) => E.Create(m, { runTime: 0.6 })), ...names.map((m) => E.FadeIn(m, { runTime: 0.4 }))]),
      one(t1, o1),
      one(t2, o2),
      E.FadeIn(tag, { runTime: 0.6 }),
    ]);
    R.hide = (runTime = 0.5) => F.fade(R.mobs, runTime);
    return R;
  };

  // ---------------------------------------------------------------- the closing picture: a circle about O, the diameter AC, B on
  // the circle, triangle ABC with a right-angle mark at B (drawn by the lesson).
  F.circle = (ctx) => {
    const W = F.W;
    const circ = new E.Arc([0, 0], W.R, 0, 360, { stroke: K.text, width: 2, z: 4 });
    const tri = E.Poly([W.cA, W.cB, W.cC], { closed: true, stroke: K.text, width: 2, z: 6 });
    return { circ, tri, mobs: [circ, tri] };
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
