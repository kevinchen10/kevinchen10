// Line art and numbers for "The Distance Formula" (window.FIG): the free-throw stand-in sketch (the same drawing the previous
// lesson's teaser showed), the airplane of the teaser, and a helper that
// writes a square root in simple radical form. All new drawings: white strokes for what the geometry uses, gray for scenery;
// the quantity colors are passed in by the lesson. World units are plane units, y up (the plane's point (x, y) is [x, y]).
(function (root) {
  const { Poly, Line, Label, Create, FadeIn, AnimGroup, LaggedStart, Succession, Write } = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', teal: '#5CD0B3',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? root.E.FadeOut(l, { runTime }) : root.E.Wait(0.01); };

  // ---------------------------------------------------------------- the world: every coordinate the lesson uses
  F.W = {
    // the free throw, in feet: the ball leaves the hands 7 ft up; the basket is 10 ft up and 15 ft ahead
    A: [0, 7], B: [15, 10], corner: [15, 7],
    courtBox: [-4.4, -1.8, 20.6, 13.6],          // the sketch with its gray measurements
    guessBox: [-4.4, -5.8, 20.6, 13.6],          // the same with the number line of the guess below the floor
    guessBoxN: [-4.4, -9.8, 20.6, 13.6],         // the same on a phone, where the line sits lower
    planeCourtBox: [-4.2, -1.6, 19.6, 13.6],       // the court with its axes
    nlY: -4.6,                                   // the guess line: 10 at x = 0, 25 at x = 18
    nlYn: -8.6,                                  // on a phone: lower, as the readout over the marker is taller in world units
    // the general figure
    P1: [2, 6], P2: [7, 2], Q: [2, 2], E: [2, 0], F: [7, 0], G: [0, 6], H: [0, 2],
    genBox: [-3.0, -1.9, 10.4, 7.9],
    // any two points: the plane widens
    anyBox: [-6.6, -5.6, 9.6, 7.9], anyBounds: [-5.5, -4.5, 8.5, 7],
    // your turn
    J: [-2, 5], Kp: [1, 3], L: [7, -1], ytBox: [-5.6, -3.6, 9.6, 7.6],
    // the teaser
    teaseBox: [-9, -2.2, 13, 10.5],
  };

  // ---------------------------------------------------------------- the free throw, in feet: the floor, a stick-figure player
  // with the ball over the head (the arms bend out around the head), a pole holding the backboard and the rim, a gray net, gray
  // dimension marks for 7, 10 and 15 ft, and a small gray note at the top left naming the sketch as a stand-in. gap() is the gray
  // dashed line from the ball to the basket with a question mark.
  F.court = (ctx) => {
    const E = root.E, u = ctx.uiScale, sz = ctx.narrow ? 13 : 15, b = F.W.A, h = F.W.B;
    const st = (o = {}) => Object.assign({ stroke: K.text, width: 2, z: 6 }, o);
    const floor = Line([-3, 0], [18.6, 0], st({ stroke: K.muted }));
    const legs = Poly([[-0.9, 0], [-0.25, 3], [0.35, 0]], st());
    const body = Line([-0.25, 3], [-0.25, 5], st());
    const head = new E.Arc([-0.25, 5.45], 0.45, 0, 360, st());
    const arms = Poly([[-0.55, 6.6], [-0.95, 5.3], [-0.25, 4.75], [0.45, 5.3], [0.35, 6.6]], st());
    const ball = new E.Arc(b, 0.45, 0, 360, st());
    const pole = Poly([[17.4, 0], [17.4, 11.2], [16.3, 11.2]], st({ stroke: K.muted }));
    const board = Line([16.3, 9.4], [16.3, 12.6], st({ width: 3 }));
    const rim = Line([h[0] - 0.75, h[1]], [16.3, h[1]], st({ width: 2.5 }));
    const net = Poly([[h[0] - 0.7, h[1]], [h[0] - 0.4, h[1] - 1.1], [h[0] + 0.4, h[1] - 1.1], [h[0] + 0.7, h[1]]], st({ stroke: K.muted, width: 1.2 }));
    const art = [floor, legs, body, head, arms, ball, pole, board, rim, net];
    const dim = (p, q, tex, dx, dy) => {
      const line = Line(p, q, { stroke: K.muted, width: 1.2, dash: '4 4', z: 5 });
      const lab = E.Text(tex, { at: [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], size: sz, color: K.muted, dx: dx * u, dy: dy * u, z: 22 });
      return [line, lab];
    };
    const dims = [...dim([-2.2, 0], [-2.2, 7], '7 ft', -24, 0), ...dim([18.4, 0], [18.4, 10], '10 ft', 26, 0), ...dim([0, -1.1], [15, -1.1], '15 ft', 0, 15)];
    const note = E.Text('a stand-in sketch of a free throw', { at: [-3, 13], align: 'left', size: ctx.narrow ? 12 : 14, color: K.muted, z: 22 });
    const gapLine = Line(b, h, { stroke: K.muted, width: 2, dash: '7 6', z: 7 });
    const ask = new Label('?', { at: [(b[0] + h[0]) / 2, (b[1] + h[1]) / 2], size: ctx.narrow ? 22 : 26, color: K.text, dy: -20 * u, z: 22 });
    const C = { art, dims, note, gapLine, ask, mobs: [...art, ...dims, note, gapLine, ask] };
    C.show = () => Succession([LaggedStart(art.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.25 }),
      AnimGroup([...dims, note].map((m) => FadeIn(m, { runTime: 0.6 })))]);
    C.gap = () => Succession([Create(gapLine, { runTime: 0.8 }), Write(ask, { runTime: 0.4 })]);
    // the drawing (not the measurements) at a given opacity
    C.dim = (o, runTime = 0.8) => AnimGroup(art.map((m) => E.Transform(m, { opacity: o }, { runTime })));
    return C;
  };

  // ---------------------------------------------------------------- the teaser: a short gray runway, a white outline of an
  // airplane (body, one wing, tail fin) climbing along a dashed path, and a gray note naming it as a stand-in
  F.airplane = (ctx) => {
    const E = root.E, u = ctx.uiScale;
    const ang = Math.atan(0.8), ca = Math.cos(ang), sa = Math.sin(ang);
    const body = [[1.6, 0], [1.2, 0.22], [-1.2, 0.22], [-1.6, 0.9], [-1.85, 0.9], [-1.6, 0.05], [-1.5, -0.18], [1.2, -0.18]];
    const wing = [[0.35, 0], [-0.25, -0.95], [-0.6, -0.95], [-0.25, 0]];
    const S = { t: 0 };
    const place = (pts) => () => {
      const cx = 11 * S.t, cy = 8.8 * S.t + 0.35;
      return pts.map(([x, y]) => [cx + x * ca - y * sa, cy + x * sa + y * ca]);
    };
    const mk = (pts) => {
      const m = Poly(place(pts)(), { closed: true, stroke: K.text, width: 2, z: 8 });
      const at = place(pts);
      m.addUpdater(() => { m.pts = at(); });
      return m;
    };
    const runway = Poly([[-8, 0], [1, 0], [1, -0.35], [-8, -0.35]], { closed: true, stroke: K.muted, width: 1.5, fill: K.muted, fillOpacity: 0.15, z: 4 });
    const path = Line([0, 0.35], [11, 9.15], { stroke: K.text, width: 1.5, dash: '6 6', z: 5 });
    const plane = [mk(body), mk(wing)];
    const note = E.Text('a stand-in sketch of a steep-climbing airplane', { at: [-8, -0.35], align: 'left', size: ctx.narrow ? 12 : 14, color: K.muted, dy: 22 * u, z: 22 });
    return {
      S, mobs: [runway, path, ...plane, note],
      show: () => Succession([AnimGroup([Create(runway, { runTime: 0.8 }), FadeIn(note, { runTime: 0.8 })]), AnimGroup(plane.map((m) => Create(m, { runTime: 0.8 }))),
        AnimGroup([Create(path, { runTime: 2.2 }), E.tween(S, { t: 0.8 }, { runTime: 2.2 })])]),
    };
  };

  // ---------------------------------------------------------------- simple radical form: n = k²·m with m as small as possible
  F.surd = (n) => {
    let k = 1, m = n;
    for (let f = Math.floor(Math.sqrt(n)); f >= 2; f--) if (n % (f * f) === 0) { k = f; m = n / (f * f); break; }
    return { k, m, tex: m === 1 ? String(k) : k === 1 ? `\\sqrt{${m}}` : `${k}\\sqrt{${m}}` };
  };
  // a distance from its square: the exact value, and "≈ decimal" when it is not a whole number
  F.distTex = (n) => {
    const s = F.surd(n);
    if (s.m === 1) return s.tex;
    return `${s.tex} \\approx ${root.CH10.num(Math.round(Math.sqrt(n) * 100) / 100, { dp: 2, tex: true })}`;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
