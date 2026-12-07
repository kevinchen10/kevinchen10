// Line art for "The Triangle Inequality Theorem": the frog contest seen from the side (a wooden stage, a start mark, a tape
// measure, a frog that crouches and leaps), the frog seen from above, and the teaser's railway. Everything is stroke-only and
// new; shapes that move read their position from a small state object every frame, so a beat can move them with a plain Anim.
// Colors, one per quantity for the whole lesson: gold the first jump (4 ft) and side AB; pink the second jump (6 ft), side BC
// and BD = BC; periwinkle ∡ACD; teal the distance d and side AC; lavender ∡1 = ∡2. Line art white, construction gray.
(function (root) {
  const { PathMob, Line, Label, Create, Write, AnimGroup, LaggedStart } = E;
  const K = {
    text: '#ffffff', muted: '#888888', gold: '#f0ac5f', pink: '#ee8fc6', peri: '#8c93f5', teal: '#5cd0b3', lav: '#c08ce8',
    guess: '#ffff00', truth: '#58c4dd',
  };
  const F = { K };
  F.tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const lerp = (a, b, t) => a + (b - a) * t;
  F.lerp = lerp;
  const oval = (cx, cy, rx, ry, n = 36) => Array.from({ length: n + 1 }, (_, i) => { const t = Math.PI * 2 * i / n; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
  const RAD = Math.PI / 180;

  // ---------------------------------------------------------------- the contest from the side (1 unit = 1 ft, the stage top at y = 0)
  // a phone frames only the first 6 ft (the leap goes 0 to 4), so the frog and the numbers are big enough to read
  F.SIDE = { box: [-1.8, -1.5, 11.6, 3.4], tape: [0, 10], stage: [-1.6, 11.4], narrow: { box: [-1.4, -1.5, 6.6, 3.4], tape: [0, 6], stage: [-1.3, 6.5] } };
  F.side = (ctx) => (ctx.narrow ? Object.assign({}, F.SIDE, F.SIDE.narrow) : F.SIDE);
  // the stage: its top edge, its front face and the boards of the face
  F.stage = (ctx) => {
    const [x0, x1] = F.side(ctx).stage;
    const top = Line([x0, 0], [x1, 0], { stroke: K.text, width: 2, z: 6 });
    const face = Line([x0, -1.2], [x1, -1.2], { stroke: K.muted, width: 1.5, z: 4 });
    const boards = [];
    for (let x = x0; x <= x1 + 0.01; x += 1.3) boards.push(Line([x, -0.02], [x, -1.2], { stroke: K.muted, width: 1.2, z: 4 }));
    return { top, face, boards, mobs: [top, face, ...boards] };
  };
  F.drawStage = (s) => AnimGroup([Create(s.top, { runTime: 0.9 }), Create(s.face, { runTime: 0.9 }), LaggedStart(s.boards.map((b) => Create(b, { runTime: 0.3 })), { lagRatio: 0.08 })]);
  // a tape measure on the stage, seen edge-on: a thin band with a tick every foot and a number every two
  F.tape = (ctx) => {
    const [x0, x1] = F.side(ctx).tape, y0 = -0.5, y1 = -0.12;
    const band = new PathMob([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.muted, width: 1.3, z: 5 });
    const ticks = [];
    for (let x = x0; x <= x1 + 1e-9; x += 1) ticks.push(Line([x, y1], [x, y1 - (x % 2 === 0 ? 0.2 : 0.12)], { stroke: K.muted, width: 1.1, z: 5 }));
    const nums = [];
    for (let x = x0 + 2; x <= x1 + 1e-9; x += 2) nums.push(new Label(`${x}`, { at: [x, (y0 + y1) / 2 - 0.42], size: ctx.narrow ? 11 : 13, color: K.muted, z: 6 }));
    const start = Line([0, 0], [0, 0.42], { stroke: K.text, width: 3, z: 7, cap: 'butt' });
    return { band, ticks, nums, start, mobs: [band, ...ticks, ...nums, start] };
  };
  F.drawTape = (t) => AnimGroup([Create(t.band, { runTime: 0.8 }), LaggedStart(t.ticks.map((m) => Create(m, { runTime: 0.2 })), { lagRatio: 0.15 }), LaggedStart(t.nums.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }), Create(t.start, { runTime: 0.5 })]);

  // the frog from the side, its feet at the origin, facing +x; `pose` 0 crouched, 1 stretched out in flight
  const SIDE_FROG = [
    { pts: [[-0.55, 0.1], [-0.48, 0.42], [-0.12, 0.62], [0.3, 0.6], [0.55, 0.47], [0.66, 0.3], [0.52, 0.16], [0.12, 0.07]], closed: true, fill: true }, // body and head
    { pts: oval(0.36, 0.63, 0.08, 0.08, 14), closed: true, fill: true },                                                     // eye
    { pts: [[0.64, 0.29], [0.46, 0.27]] },                                                                                   // mouth
    { pts: [[-0.38, 0.26], [-0.16, 0.07], [-0.56, 0.02], [-0.26, 0]], stretch: [[-0.38, 0.26], [-0.76, 0.14], [-1.1, 0.04], [-1.36, 0]] }, // hind leg
    { pts: [[0.34, 0.15], [0.4, 0], [0.54, 0]], stretch: [[0.34, 0.15], [0.56, 0.06], [0.74, 0.02]] },                       // front leg
  ];
  F.sideFrog = (ctx, st) => SIDE_FROG.map((pa) => {
    const place = (p) => { const c = Math.cos(st.rot * RAD), s = Math.sin(st.rot * RAD), k = st.k || 1; return [st.x + k * (p[0] * c - p[1] * s), st.y + k * (p[0] * s + p[1] * c)]; };
    const shape = () => (pa.stretch ? pa.pts.map((p, i) => [lerp(p[0], pa.stretch[i][0], st.pose), lerp(p[1], pa.stretch[i][1], st.pose)]) : pa.pts);
    const m = new PathMob(shape().map(place), { closed: !!pa.closed, stroke: K.text, width: ctx.narrow ? 1.6 : 2, z: 12, join: 'round', style: pa.fill ? { fill: '#000000', fillOpacity: 1 } : {} });
    m.addUpdater(() => { m.pts = shape().map(place); });
    return m;
  });
  // the leap's path: a parabola from p to q, `h` high
  F.leapAt = (p, q, h, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t) + 4 * h * t * (1 - t)];
  F.leapPath = (p, q, h, o = {}) => new PathMob(Array.from({ length: 33 }, (_, i) => F.leapAt(p, q, h, i / 32)), Object.assign({ stroke: K.text, width: 1.6, dash: '3 6', z: 8 }, o));

  // ---------------------------------------------------------------- the frog from above, its nose along +x (heading deg), centered on st.p
  F.frogParts = () => [
    oval(0, 0, 0.55, 0.42, 30),                                                     // body
    oval(0.62, 0, 0.3, 0.26, 20),                                                   // head
    oval(0.72, 0.2, 0.09, 0.09, 12), oval(0.72, -0.2, 0.09, 0.09, 12),              // eyes
    [[-0.3, 0.36], [-0.75, 0.62], [-0.45, 0.78], [-0.95, 0.85]],                    // back legs
    [[-0.3, -0.36], [-0.75, -0.62], [-0.45, -0.78], [-0.95, -0.85]],
    [[0.3, 0.32], [0.5, 0.58], [0.7, 0.6]], [[0.3, -0.32], [0.5, -0.58], [0.7, -0.6]], // front legs
  ];
  F.topFrog = (ctx, st) => F.frogParts().map((pts, i) => {
    const place = (p) => { const a = st.deg * RAD, k = st.k; return [st.p[0] + k * (p[0] * Math.cos(a) - p[1] * Math.sin(a)), st.p[1] + k * (p[0] * Math.sin(a) + p[1] * Math.cos(a))]; };
    const m = new PathMob(pts.map(place), { closed: i < 4, stroke: K.text, width: ctx.narrow ? 1.3 : 1.6, z: 16, join: 'round', style: i < 2 ? { fill: '#000000', fillOpacity: 1 } : {} });
    m.addUpdater(() => { m.pts = pts.map(place); });
    return m;
  });

  // ---------------------------------------------------------------- the teaser: two rails running to the horizon
  F.TEASER = { box: [-5, -0.4, 5, 5.2], vp: [0, 4.4] };
  F.rails = (ctx) => {
    const vp = F.TEASER.vp, n = ctx.narrow;
    // each rail from the bottom of the picture toward the vanishing point, stopping a little short of it
    const rail = (x) => Line([x, 0], [lerp(x, vp[0], 0.94), lerp(0, vp[1], 0.94)], { stroke: K.text, width: 2, z: 8 });
    const rails = [rail(-3.2), rail(3.2)];
    // ties: closer together as they recede
    const ties = [];
    for (let k = 0; k < 12; k++) {
      const t = 1 - Math.pow(0.8, k + 0.4), y = vp[1] * t, half = 3.2 * (1 - t) + 0.7 * (1 - t);
      ties.push(Line([-half, y], [half, y], { stroke: K.muted, width: n ? 1.2 : 1.5, z: 6 }));
    }
    const horizon = Line([-5, vp[1]], [5, vp[1]], { stroke: K.muted, width: 1.2, z: 4 });
    return { rails, ties, horizon, mobs: [horizon, ...ties, ...rails] };
  };

  root.FIG = F;
})(window);
