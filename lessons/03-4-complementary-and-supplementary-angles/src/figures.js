// Line art and small helpers for "Complementary and Supplementary Angles": the 1902 car, the house and the ramp,
// the points on the ground, and angles drawn from rays. Everything is stroke-only, white, 2 px, and new.
// Colors: the given angle gold, its complement periwinkle, its supplement pink, protractor coordinates teal.
(function (root) {
  const { PathMob, Dot, Label, Text, Line, Poly, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Anim } = E;
  const RAD = Math.PI / 180;
  const K = { text: '#ffffff', muted: '#888888', coord: '#5cd0b3', given: '#f0ac5f', comp: '#8c93f5', supp: '#ee8fc6', guess: '#ffff00', truth: '#58c4dd' };
  const F = { K };

  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  F.tc = tc;
  F.gd = (s) => tc(K.given, s);
  F.cp = (s) => tc(K.comp, s);
  F.sp = (s) => tc(K.supp, s);

  // ---------------------------------------------------------------- the ground, the house, the ramp
  const R = root.RAMP;
  F.ground = (ctx) => {
    const w = ctx.narrow ? 1.6 : 2;
    const line = Line([-12.4, 0], [5.8, 0], { stroke: K.text, width: w, z: 6 });
    const hatch = [];
    for (let x = -12.1; x <= 5.7; x += 0.9) hatch.push(Line([x, 0], [x - 0.3, -0.34], { stroke: K.muted, width: 1, z: 2 }));
    return { line, hatch, mobs: [line, ...hatch] };
  };
  F.house = (ctx) => {
    const w = ctx.narrow ? 1.6 : 2;
    const wall = Poly([[0, 0], [0, 4], [5, 4], [5, 0]], { stroke: K.text, width: w, z: 6, join: 'miter' });
    const roof = Poly([[0, 4], [2.5, 6.3], [5.4, 4], [5, 4]], { stroke: K.text, width: w, z: 6, join: 'miter' });
    const win = Poly([[2.1, 1.4], [3.7, 1.4], [3.7, 3], [2.1, 3]], { stroke: K.text, width: w, z: 6, closed: true, join: 'miter' });
    const bars = [Line([2.9, 1.4], [2.9, 3], { stroke: K.text, width: 1.2, z: 6 }), Line([2.1, 2.2], [3.7, 2.2], { stroke: K.text, width: 1.2, z: 6 })];
    return { mobs: [wall, roof, win, ...bars] };
  };
  // the plank: one thick stroke from the foot B up to the top C
  F.plank = (ctx) => ({ mobs: [Line(R.B, R.C, { stroke: K.text, width: ctx.narrow ? 2.6 : 3.2, z: 6, cap: 'butt' })] });
  // a labeled point on the figure: a dot and an italic letter, the letter offset in px
  F.point = (ctx, p, name, dx, dy, o = {}) => {
    const ui = ctx.uiScale;
    const dot = new Dot(p, { r: o.r ?? 4.5, style: { fill: o.color || K.text, stroke: 'none' }, z: 15 });
    const lab = new Label(`\\mathit{${name}}`, { at: p, dx: dx * ui, dy: dy * ui, size: ctx.narrow ? 18 : 21, color: o.color || K.text, z: 25 });
    return { dot, lab, mobs: [dot, lab] };
  };

  // ---------------------------------------------------------------- the 1902 car
  // Local frame: u runs along the ramp, v up from it. The car's rear wheel touches the ramp at distance s from B.
  const WHEEL = 0.42, HUBS = [0.55, 2.0];
  const circle = (cu, cv, r, n = 20) => Array.from({ length: n }, (_, i) => [cu + r * Math.cos(2 * Math.PI * i / n), cv + r * Math.sin(2 * Math.PI * i / n)]);
  F.CAR_LENGTH = 2.6;
  F.car = (ctx, opts = {}) => {
    const car = { s: opts.s ?? 0.4 };
    const d = [Math.cos(R.ANGLE * RAD), Math.sin(R.ANGLE * RAD)], n = [-d[1], d[0]];
    const w = ctx.narrow ? 1.5 : 1.9;
    const at = (u, v) => [R.B[0] + car.s * d[0] + u * d[0] + v * n[0], car.s * d[1] + u * d[1] + v * n[1]];
    const mk = (fn, o = {}) => { const m = new PathMob([[0, 0], [0, 0]], Object.assign({ stroke: K.text, width: w, z: 9, join: 'round', closed: false }, o)); m.addUpdater(() => { m.pts = fn().map((p) => at(p[0], p[1])); }); return m; };
    const spokes = (cu) => () => {
      const a0 = -car.s / WHEEL, pts = [];
      for (let i = 0; i < 6; i++) { const a = a0 + i * Math.PI / 3; pts.push([cu, WHEEL], [cu + WHEEL * Math.cos(a), WHEEL + WHEEL * Math.sin(a)]); }
      return pts;
    };
    const parts = [
      mk(() => circle(HUBS[0], WHEEL, WHEEL), { closed: true }),
      mk(() => circle(HUBS[1], WHEEL, WHEEL), { closed: true }),
      mk(spokes(HUBS[0]), { width: 1.1 }),
      mk(spokes(HUBS[1]), { width: 1.1 }),
      mk(() => [[-0.1, 0.78], [2.62, 0.78]]),
      mk(() => [[0.12, 0.78], [0.12, 1.5], [1.2, 1.5], [1.2, 0.78]]),                       // the tall seat box
      mk(() => [[0.12, 1.02], [1.2, 1.02]], { width: 1.1 }),                                // the bench
      mk(() => [[1.2, 0.78], [1.2, 1.16], [2.5, 1.16], [2.62, 0.78]]),                      // the bonnet
      mk(() => [[1.45, 1.16], [1.15, 1.95]]),                                                // the steering stick
      mk(() => circle(1.12, 2.0, 0.07, 8), { width: 1.2, closed: true }),
    ];
    car.mobs = parts;
    car.setS = (s) => { car.s = s; if (parts[0].scene) ctx.scene.requestRender(); };
    // roll along the ramp from s0 to s1 (the wheels turn as the car moves)
    car.roll = (s0, s1, o = {}) => new Anim(Object.assign({ runTime: 4 }, o), { begin: () => { car.s = s0; }, update: (a) => { car.s = s0 + (s1 - s0) * a; }, finish: () => { car.s = s1; } });
    car.show = () => new LaggedStart(parts.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.08 });
    car.grey = (a = 0.3) => AnimGroup(parts.map((m) => new Anim({ runTime: 0.8 }, { update: (t) => { m.style.opacity = 1 + (a - 1) * t; } })));
    car.white = () => AnimGroup(parts.map((m) => new Anim({ runTime: 0.8 }, { update: (t) => { m.style.opacity = m.style.opacity + (1 - m.style.opacity) * t; } })));
    car.setOpacity = (a) => parts.forEach((m) => { m.style.opacity = a; });
    return car;
  };

  // ---------------------------------------------------------------- angles drawn from rays
  // an angle at V: a ray at heading h0 and one at h1, with its arc (label: a KaTeX string, 'measure' or '')
  F.angleAt = (ctx, V, h0, h1, o = {}) => {
    const fan = AN.fan(ctx.scene, { at: V.slice(), name: o.name, nameDeg: o.nameDeg, len: o.len ?? 2.6, rays: [
      { id: 'a', deg: h0, color: o.color0 || K.text, width: ctx.narrow ? 1.8 : 2, dot: false, arrow: ctx.narrow ? false : undefined },
      { id: 'b', deg: h1, color: o.color1 || K.text, width: ctx.narrow ? 1.8 : 2, dot: false, arrow: ctx.narrow ? false : undefined },
    ] });
    const arc = fan.arc('a', 'b', Object.assign({ rpx: o.rpx ?? (ctx.narrow ? 30 : 36), width: 2.5, size: ctx.narrow ? 16 : 18, fill: 0.14, dir: o.dir || 'short' }, o.arc || {}));
    return { fan, arc, at: fan.at, mobs: [...fan.mobs, arc] };
  };

  // positions for k angles that sit side by side: a row on a wide stage, a column on a narrow one
  F.lineup = (ctx, k, o = {}) => {
    const L = o.len ?? 2.6, narrow = ctx.narrow;
    if (!narrow) {
      const gap = o.gap ?? 6.6, x0 = -gap * (k - 1) / 2;
      return { vertices: Array.from({ length: k }, (_, i) => [x0 + i * gap, 0]), narrow, gap,
        spec: { x0: x0 - 1.0, x1: x0 + gap * (k - 1) + L + 0.6, y0: -(o.below ?? 0.5), y1: o.above ?? 2.9, topPx: 14, botPx: 14 } };
    }
    const gap = o.gapV ?? 4.4, y0 = gap * (k - 1) / 2;
    return { vertices: Array.from({ length: k }, (_, i) => [0, y0 - i * gap]), narrow, gap,
      spec: { x0: -1.0, x1: L + (o.side ?? 3.8), y0: -y0 - (o.below ?? 0.5), y1: y0 + (o.above ?? 2.9), topPx: 14, botPx: 14 } };
  };

  root.FIG = F;
})(window);
