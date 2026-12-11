// Line art and numbers for "The Midpoint Formula" (window.FIG): our stand-in sketch of a tightrope walker on a rising wire (a white
// dot with a gray balance pole; no person's likeness), the stand-in page of the teaser, and every coordinate the lesson uses. All
// new drawings: white strokes for what the geometry uses, gray for scenery and notes; the quantity colors are passed in by the
// lesson. World units are plane units, y up (the plane's point (x, y) is [x, y]); on the wire 1 unit is one foot.
(function (root) {
  const E = root.E || {};
  const { Line, Create, FadeIn, AnimGroup, Succession } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', teal: '#5CD0B3', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };
  F.mid = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  F.lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

  // ---------------------------------------------------------------- the world: every coordinate the lesson uses
  F.W = {
    // the wire, in feet: from its bottom end A (the origin) to its top B, 54 feet across and 45 feet up
    A: [0, 0], B: [54, 45], half: [27, 22.5], pole: [[54, 0], [54, 47]], ground: [[-3, 0], [60, 0]],
    wirePlane: { x: [-3, 58], y: [-3, 48] }, wireBox: [-4, -7, 60, 50],
    // a segment with neither end at the origin (the need beat), under the wire
    free: [[32, 6], [50, 16]],
    // one dimension: P₁, M and P₂ on a line numbered from −6 to 8
    x1: -3, xm: 1, x2: 5, oneBox: [-6.6, -1.8, 8.6, 1.4], ghost: -5,
    // two dimensions: P₁, M, P₂; the corners U and V; the feet R, S, T on the x-axis
    P1: [2, 1], M: [6, 4], P2: [10, 7], U: [2, 4], V: [6, 7], R: [2, 0], S: [6, 0], T: [10, 0],
    twoPlane: { x: [-1, 12], y: [-1, 8.5] }, twoBox: [-1.6, -2.6, 12.6, 8.8],
    // any segment: the plane widens
    anyPlane: { x: [-6, 9], y: [-5, 7] }, anyBox: [-6.6, -5.6, 9.6, 7.6], anyBounds: [-5.5, -4.5, 8.5, 6.5],
    // halving one end: the segment from (3, −6) to (4, −7)
    H1: [3, -6], H2: [4, -7], Hhalf: [2, -3.5], Hmid: [3.5, -6.5], halfPlane: { x: [-1, 6], y: [-8, 1] }, halfBox: [-1.6, -8.6, 6.6, 1.6],
    // your turn: the circle with center C(1, −2) through E(5, −4); F the other end of the diameter; (3, −3) the tempting answer
    C: [1, -2], E: [5, -4], F: [-3, 0], Y: [3, -3], R2: 20, ytPlane: { x: [-5, 7], y: [-7, 3] }, ytBox: [-5.6, -7.6, 7.6, 3.6],
    // on a phone the plane and its box hug the circle (x from −3.5 to 5.5, y from −6.5 to 2.5), with room on the left for F's name
    // and on the right for E's
    ytPlaneNarrow: { x: [-5, 7], y: [-6.8, 2.9] }, ytBoxNarrow: [-5.4, -7.1, 7.4, 3.2],
    // the teaser page
    pageBox: [-6, -8, 6, 8],
  };

  // ---------------------------------------------------------------- the wire: gray ground, gray pole at the top end, a gray stake at
  // the bottom end, the white wire, and the walker (a white dot with a short gray balance pole across it) at a fraction t of the way
  // up. walkTo(t) slides the walker along the wire. A gray note names the original photograph.
  F.wire = (ctx, o = {}) => {
    const W = F.W, u = ctx.uiScale, n = ctx.narrow;
    const ground = Line(W.ground[0], W.ground[1], { stroke: K.muted, width: 1.5, z: 4 });
    const pole = Line(W.pole[0], W.pole[1], { stroke: K.muted, width: 3, z: 4 });
    const stake = Line([-2.4, -2.2], [0, 0], { stroke: K.muted, width: 2, z: 4 });
    const wire = Line(W.A, W.B, { stroke: K.text, width: 2.5, z: 5 });
    const st = { t: o.t ?? 0 };
    const at = () => F.lerp(W.A, W.B, st.t);
    const walker = new E.Dot(at(), { r: 7, style: { fill: K.text, stroke: 'none', width: 0 }, z: 12 });
    walker.addUpdater((m) => { const p = at(); m.p = [p[0], p[1] + 1.6]; });
    // the balance pole: a short gray bar across the walker, level with the ground, drawn in px so it keeps its size
    const bar = Line([0, 0], [0, 0], { stroke: K.muted, width: 2.5, z: 11 });
    bar.addUpdater((m, sc) => { const p = at(), k = (30 * u) / sc.cam.s; m.pts = [[p[0] - k, p[1] + 1.6 + 0.2 * k], [p[0] + k, p[1] + 1.6 - 0.2 * k]]; });
    const note = E.Text('our sketch; the original is a photograph of Steve McPeak on the wire',
      Object.assign({ at: [W.ground[0][0], -3.2], align: 'left', size: n ? 12 : 14, color: K.muted, z: 22 }, n ? { width: 200, valign: 'top' } : { valign: 'top' }));
    const R = { ground, pole, stake, wire, walker, bar, note, st, at };
    R.scenery = [ground, pole, stake];
    R.mobs = [ground, pole, stake, wire, walker, bar, note];
    R.show = () => Succession([
      AnimGroup([Create(ground, { runTime: 0.6 }), Create(stake, { runTime: 0.4 }), Create(pole, { runTime: 0.8 })]),
      Create(wire, { runTime: 1 }),
      AnimGroup([FadeIn(walker, { runTime: 0.4 }), FadeIn(bar, { runTime: 0.4 }), FadeIn(note, { runTime: 0.6 })]),
    ]);
    R.walkTo = (t, runTime = 1.6) => E.tween(st, { t }, { runTime });
    return R;
  };

  // ---------------------------------------------------------------- the teaser: our stand-in for the first page of a book printed in
  // 1637 (a frame, a title in our own type, the year, and gray lines standing for text), with a gray note naming the original.
  F.page = (ctx) => {
    const n = ctx.narrow;
    const frame = E.Poly([[-4, -6], [4, -6], [4, 6], [-4, 6]], { closed: true, stroke: K.text, width: 2, z: 5 });
    const title = E.Text('La Géométrie', { at: [0, 4.4], size: n ? 18 : 24, color: K.text, z: 8 });
    const year = E.Text('1637', { at: [0, 3.2], size: n ? 13 : 16, color: K.muted, z: 8 });
    const rows = [];
    for (let i = 0; i < 9; i++) {
      const y = 2 - i * 0.82, x1 = i === 8 ? 0.6 : 3.2 - (i % 3) * 0.25;
      rows.push(Line([-3.2, y], [x1, y], { stroke: K.muted, width: 2, z: 6 }));
    }
    const note = E.Text('our stand-in for the first page of Descartes\'s 1637 work', Object.assign({ at: [0, -6.9], valign: 'top', size: n ? 12 : 14, color: K.muted, z: 22 }, n ? { width: 220 } : {}));
    const R = { frame, title, year, rows, note, mobs: [frame, title, year, ...rows, note] };
    R.show = () => Succession([Create(frame, { runTime: 0.8 }), AnimGroup([FadeIn(title, { runTime: 0.6 }), FadeIn(year, { runTime: 0.6 })]),
      E.LaggedStart(rows.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 }), FadeIn(note, { runTime: 0.5 })]);
    return R;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
