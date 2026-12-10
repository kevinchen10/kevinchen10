// Line art for "Coordinate Systems" (window.FIG): the plain map sheet with its one marked spot, the bracket over a stretch of the
// number line, the sign pairs written in the quadrants, and the small free-throw sketch of the teaser.
// All new drawings: white strokes for what the geometry uses, gray for scenery; the quantity colors are passed in by the lesson.
// World units are plane units, y up (the plane's point (x, y) is the world point [x, y]).
(function (root) {
  const { Poly, Line, Dot, Label, Create, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession, Write } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', teal: '#5CD0B3',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const pt = (p) => (typeof p === 'function' ? p() : p);
  F.pt = pt;
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the world: every coordinate the lesson uses
  F.W = {
    spot: [3, 4],                   // the map's spot, later A(3, 4)
    B: [-5, 2],
    swapped: [4, 3],                // the point (4, 3) of the order question
    line: [-2, 3],                  // the two points on the number line, 5 apart
    sheet: [-6, -5, 6, 5],          // the map sheet
    span: [-6, 6],                  // both axes
    mapBox: [-6.6, -5.6, 6.6, 5.6], // the map, the number line and the sliding spot
    lineBox: [-6.4, -1.8, 6.4, 4.8],  // the number line alone (with the faint spot): wide enough to number every step
    lineDimBox: [-6.4, -2.4, 6.4, 4.8], // the same, with the gray words under the line
    planeBox: [-6.8, -6.6, 6.8, 6.6],
    signP: [2, 3],                  // where the drag point P starts
    signBounds: [-5.5, -5.5, 5.5, 5.5],
    onAxis: [3, -2],                // slides to (0, −2)
    drop: [[-5, 3], [-2, -2], [3, 2]], // drop to height 0: their labels clear the y-axis, the letter x and each other on a phone
    // the free throw, in feet: the ball leaves the hands 7 ft up; the basket is 10 ft up and 15 ft ahead
    ball: [0, 7], hoop: [15, 10], teaseBox: [-5.4, -3, 21.2, 13.2], teaseBoxNarrow: [-7, -5.2, 23.4, 13.2],
  };

  // ---------------------------------------------------------------- the map sheet: a gray rectangle with one fold line across
  // the middle, and the spot: a white dot inside a white ring
  F.map = (ctx) => {
    const [x0, y0, x1, y1] = F.W.sheet, s = F.W.spot;
    const sheet = Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.muted, width: 2, fill: K.muted, fillOpacity: 0.08, z: 0 });
    const fold = Line([x0, 0], [x1, 0], { stroke: K.muted, width: 1, dash: '6 6', z: 0 });
    const ring = new Dot(s, { r: 12, style: { fill: 'none', stroke: K.text, width: 2 }, z: 11 });
    const dot = new Dot(s, { r: 6, style: { fill: K.text, stroke: 'none', width: 0 }, z: 11 });
    const M = { sheet, fold, ring, dot, mobs: [sheet, fold, ring, dot] };
    M.show = () => Succession([Create(sheet, { runTime: 1.1 }), Create(fold, { runTime: 0.6 }), AnimGroup([FadeIn(dot, { runTime: 0.4 }), Create(ring, { runTime: 0.6 })])]);
    // the sheet and fold at a given opacity (the spot too, unless keepSpot)
    M.dim = (o, keepSpot, runTime = 0.8) => AnimGroup((keepSpot ? [sheet, fold] : M.mobs).map((m) => E.Transform(m, { opacity: o }, { runTime })));
    return M;
  };

  // ---------------------------------------------------------------- a bracket over the stretch a..b of the x-axis, with a label
  F.bracket = (ctx, a, b, tex, color) => {
    const u = ctx.uiScale, y = 0.55, h = 0.22;
    const line = Poly([[a, y - h], [a, y], [b, y], [b, y - h]], { stroke: color, width: 2.5, z: 9 });
    const label = new Label(tex, { at: [(a + b) / 2, y], size: ctx.narrow ? 19 : 22, color, dy: -16 * u, z: 22 });
    return { line, label, mobs: [line, label], show: () => Succession([Create(line, { runTime: 0.7 }), Write(label, { runTime: 0.4 })]) };
  };

  // ---------------------------------------------------------------- a two-headed gray arrow along the line, with words under it
  F.oneWay = (ctx, words) => {
    const u = ctx.uiScale, y = -1.35;
    const shaft = Line([-5.2, y], [5.2, y], { stroke: K.muted, width: 1.5, z: 4 });
    const heads = [W.chevron([5.4, y], [1, 0], { stroke: K.muted, width: 1.5, z: 4, len: 9 }), W.chevron([-5.4, y], [-1, 0], { stroke: K.muted, width: 1.5, z: 4, len: 9 })];
    const label = E.Text(words, { at: [0, y], size: ctx.narrow ? 14 : 16, color: K.muted, dy: 16 * u, z: 22 });
    return { mobs: [shaft, ...heads, label], show: () => Succession([AnimGroup([Create(shaft, { runTime: 0.7 }), ...heads.map((m) => FadeIn(m, { runTime: 0.7 }))]), Write(label, { runTime: 0.6 })]) };
  };

  // ---------------------------------------------------------------- the signs of each quadrant: (+, +) and so on, under its
  // numeral, the x sign gold and the y sign pink
  F.signs = (ctx) => {
    const u = ctx.uiScale, size = ctx.narrow ? 16 : 19;
    const sg = (s, c) => `\\textcolor{${c}}{${s === '+' ? '+' : '-'}}`;
    const rows = [['+', '+', [3, 3]], ['-', '+', [-3, 3]], ['-', '-', [-3, -3]], ['+', '-', [3, -3]]];
    const labels = rows.map(([a, b, p]) => new Label(`(${sg(a, K.gold)},\\ ${sg(b, K.pink)})`, { at: p, size, color: K.text, dy: 28 * u, z: 22 }));
    return { labels, mobs: labels, show: () => LaggedStart(labels.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.5 }) };
  };

  // ---------------------------------------------------------------- the free throw (the next lesson's scene), in feet: the floor,
  // a stick-figure player with the ball over the head (the arms bend out around the head, which stays clear of the ball), a
  // pole holding the backboard and the rim, gray dimension marks for 7, 10 and 15 ft, a gray dashed line from the ball to the
  // basket with a question mark, and a small gray note at the bottom left naming the sketch as a stand-in
  F.freeThrow = (ctx) => {
    const u = ctx.uiScale, sz = ctx.narrow ? 13 : 15, b = F.W.ball, h = F.W.hoop;
    const st = (o = {}) => Object.assign({ stroke: K.text, width: 2, z: 6 }, o);
    const floor = Line([-3, 0], [18.6, 0], st({ stroke: K.muted }));
    const legs = Poly([[-0.9, 0], [-0.25, 3], [0.35, 0]], st());
    const body = Line([-0.25, 3], [-0.25, 5], st());
    const head = new E.Arc([-0.25, 5.45], 0.45, 0, 360, st());
    const arms = Poly([[-0.55, 6.6], [-0.95, 5.3], [-0.25, 4.75], [0.45, 5.3], [0.35, 6.6]], st());
    const ball = new E.Arc(b, 0.45, 0, 360, st({ stroke: K.text }));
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
    const gap = Line(b, h, { stroke: K.muted, width: 2, dash: '7 6', z: 7 });
    const ask = new Label('?', { at: [(b[0] + h[0]) / 2, (b[1] + h[1]) / 2], size: ctx.narrow ? 22 : 26, color: K.text, dy: -20 * u, z: 22 });
    const note = E.Text('a stand-in sketch of a free throw', { at: [-3, -1.1], align: 'left', size: ctx.narrow ? 12 : 14, color: K.muted, dy: 38 * u, z: 22 });
    dims.push(note);
    return {
      mobs: [...art, ...dims, gap, ask],
      show: () => Succession([LaggedStart(art.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.25 }),
        AnimGroup(dims.map((m) => FadeIn(m, { runTime: 0.6 }))), Create(gap, { runTime: 0.8 }), Write(ask, { runTime: 0.4 })]),
    };
  };

  root.FIG = F;
})(window);
