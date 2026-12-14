// Line art and numbers for "The Production Function" (window.FIG): our sketches of the wheat farm (a field, workers, wheat, tags),
// the inputs diagram, the short-run and long-run timeline, the ice maker and the Malthus scene, and every number the lesson shows.
// All new drawings: white strokes for what is counted, gray for scenery and notes; the quantity colors come from MICRO.COLORS
// (the fixed input periwinkle, the variable input lavender, marginal product gold). World units, y up; every sketch sits in the
// world box (0, 0)-(10, 6).
(function (root) {
  const E = root.E || {};
  const { Poly, Line, Arc, Create, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession, Write } = E;
  const MICRO = root.MICRO;
  const C = MICRO.COLORS;
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: C.mp, peri: C.fc, lav: C.vc, guess: C.guess, truth: C.truth, black: '#000000',
  };
  const F = { K };

  // ---------------------------------------------------------------- the numbers
  F.L = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  F.Q10 = [0, 19, 36, 51, 64, 75, 84, 91, 96];
  F.Q20 = [0, 30, 57, 81, 102, 120, 135, 147, 156];
  F.P10 = MICRO.production({ L: F.L, Q: F.Q10 });
  F.P20 = MICRO.production({ L: F.L, Q: F.Q20 });
  // the ice maker of the your turn
  F.KW = [0, 1, 2, 3, 4];
  F.ICE = [0, 1000, 1800, 2400, 2800];
  // the world box of every sketch, and the part of it a phone frames
  F.BOX = [0, 0, 10, 6];
  F.MACHINE_BOX = [0, 0, 6.4, 5.4];
  // the flow diagram and the Malthus sketch have a narrow layout (stacked, in a tall box) so a phone draws them big
  F.NARROW_BOX = [0, 0, 6, 10];
  F.boxOf = (ctx) => (ctx.narrow ? F.NARROW_BOX : F.BOX);

  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };
  const px = (ctx) => ctx.uiScale;
  const size = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const grp = (mobs, o = {}) => {
    const list = mobs.flat(Infinity).filter(Boolean);
    const G = { mobs: list };
    G.show = (rt = 0.6) => LaggedStart(list.map((m) => (m instanceof E.Label ? Write(m, { runTime: rt }) : Create(m, { runTime: rt }))), { lagRatio: o.lag ?? 0.12 });
    G.fadeIn = (rt = 0.5) => FadeIn(list, { runTime: rt });
    G.hide = (rt = 0.5) => F.fade(list, rt);
    return G;
  };
  const text = (ctx, s, at, o = {}) => E.Text(s, Object.assign({ at, size: size(ctx, 20, 16), color: K.text, z: 22 }, o));
  const rect = (x0, y0, x1, y1, o = {}) => Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], Object.assign({ closed: true, stroke: K.text, width: 2, z: 5 }, o));
  // an arrow from p to q (a shaft and two short strokes at the head), as one path
  const arrow = (p, q, o = {}) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = o.head ?? 0.22;
    const a = [q[0] - h * (ux * 0.9 - uy * 0.5), q[1] - h * (uy * 0.9 + ux * 0.5)], b = [q[0] - h * (ux * 0.9 + uy * 0.5), q[1] - h * (uy * 0.9 - ux * 0.5)];
    return Poly([p, q, a, q, b], Object.assign({ stroke: K.muted, width: 2, z: 5 }, o));
  };
  F.arrow = arrow;

  // ---------------------------------------------------------------- a worker (head, body, arms, legs: no face) and a sheaf of wheat
  // x is the center, yb the feet; dashed workers are the ones the farm might hire
  F.worker = (x, yb, o = {}) => {
    const s = o.scale ?? 1, st = Object.assign({ stroke: K.text, width: 2, z: 6 }, o.style || {});
    const body = Poly([[x - 0.2 * s, yb], [x, yb + 0.5 * s], [x + 0.2 * s, yb], [x, yb + 0.5 * s], [x, yb + 1.05 * s], [x - 0.3 * s, yb + 0.8 * s], [x, yb + 1.0 * s], [x + 0.3 * s, yb + 0.8 * s]], st);
    const head = new Arc([x, yb + 1.3 * s], 0.22 * s, 0, 360, st);
    return { mobs: [body, head] };
  };
  F.sheaf = (x, yb, o = {}) => {
    const s = o.scale ?? 1, st = Object.assign({ stroke: K.text, width: 1.6, z: 6 }, o.style || {});
    const pts = [[x, yb], [x, yb + 0.7 * s]];
    for (const dy of [0.3, 0.45, 0.6]) pts.push([x - 0.14 * s, yb + (dy + 0.1) * s], [x, yb + dy * s], [x + 0.14 * s, yb + (dy + 0.1) * s], [x, yb + dy * s]);
    return { mobs: [Poly(pts, st)] };
  };

  // ---------------------------------------------------------------- the farm: a field, eight places for workers, the land tag
  // first four workers stand there at once; the other four are dashed shapes (hook-guess)
  F.FIELD = { x0: 1, x1: 9, y0: 0.7, y1: 4.1 };
  F.field = (ctx, o = {}) => {
    const f = F.FIELD, u = px(ctx);
    const outline = rect(f.x0, f.y0, f.x1, f.y1, { fill: K.text, fillOpacity: 0.05 });
    const furrows = [1.45, 2.2, 2.95].map((y) => Line([f.x0, y], [f.x1, y], { stroke: K.muted, width: 1, strokeOpacity: 0.5, z: 4 }));
    const slot = (i) => 1.6 + i * (6.8 / 7);
    const workers = [], wheat = [], dashed = [];
    for (let i = 0; i < 4; i++) { workers.push(F.worker(slot(i), 1.15)); wheat.push(F.sheaf(slot(i) + 0.42, 1.15)); }
    for (let i = 4; i < 8; i++) dashed.push(F.worker(slot(i), 1.15, { style: { stroke: K.muted, dash: '5 4' } }));
    const tag = text(ctx, o.land || '10 acres', [o.landX ?? 3.4, f.y1], { color: K.peri, size: size(ctx, 22, 18), dy: -20 * u });
    const eight = text(ctx, '8 workers?', [7.2, f.y1], { color: K.muted, size: size(ctx, 20, 16), dy: -20 * u });
    const FD = { outline, furrows, workers, wheat, dashed, tag, eight, slot };
    FD.base = [outline, ...furrows];
    FD.mobs = [outline, ...furrows, ...workers.flatMap((w) => w.mobs), ...wheat.flatMap((w) => w.mobs), tag];
    FD.allMobs = [...FD.mobs, ...dashed.flatMap((w) => w.mobs), eight];
    // the field, its workers and wheat draw on; the tag writes
    FD.show = () => Succession([AnimGroup([Create(outline, { runTime: 0.9 }), ...furrows.map((l) => Create(l, { runTime: 0.9 })), Write(tag, { runTime: 0.7 })]),
      LaggedStart(workers.map((w) => AnimGroup(w.mobs.map((m) => Create(m, { runTime: 0.5 })))), { lagRatio: 0.3 }),
      LaggedStart(wheat.map((w) => Create(w.mobs[0], { runTime: 0.4 })), { lagRatio: 0.2 })]);
    FD.showDashed = () => AnimGroup([FadeIn(dashed.flatMap((w) => w.mobs), { runTime: 0.8 }), Write(eight, { runTime: 0.6 })]);
    FD.hideDashed = () => F.fade([...dashed.flatMap((w) => w.mobs), eight], 0.4);
    return FD;
  };

  // ---------------------------------------------------------------- the 10 acres divided among 1, 2 and 3 workers (acres-share)
  // each division is a group: workers at the middle of their plots, gray dividers, and one label under every plot
  F.acres = (ctx) => {
    const f = F.FIELD, u = px(ctx), W = f.x1 - f.x0;
    const outline = rect(f.x0, f.y0, f.x1, f.y1, { fill: K.text, fillOpacity: 0.05 });
    const mk = (n, label) => {
      const mobs = [], labels = [];
      for (let i = 0; i < n; i++) {
        const cx = f.x0 + (i + 0.5) * W / n;
        mobs.push(...F.worker(cx, 1.45, { scale: 1.2 }).mobs);
        if (!(ctx.narrow && n >= 3)) labels.push(text(ctx, label, [cx, f.y0], { color: K.peri, size: size(ctx, 20, 16), dy: 18 * u }));
        if (i) mobs.push(Line([f.x0 + i * W / n, f.y0], [f.x0 + i * W / n, f.y1], { stroke: K.muted, width: 1.6, dash: '6 5', z: 5 }));
      }
      // on a narrow screen three plots share one label under the field (three side by side would run together)
      if (ctx.narrow && n >= 3) labels.push(text(ctx, label, [(f.x0 + f.x1) / 2, f.y0], { color: K.peri, size: 16, dy: 18 * u }));
      return { mobs, labels, all: [...mobs, ...labels] };
    };
    const g = [mk(1, '10 acres'), mk(2, '5 acres each'), mk(3, `3⅓ acres each`)];
    const A = { outline, g, mobs: [outline, ...g.flatMap((x) => x.all)] };
    const showG = (x) => AnimGroup([LaggedStart(x.mobs.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.1 }), LaggedStart(x.labels.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.15 })]);
    // played one step at a time so each fade is built after its group is on stage
    A.run = async (ctx) => {
      await ctx.play(Create(outline, { runTime: 0.7 }));
      await ctx.play(showG(g[0]));
      await ctx.wait(0.5);
      await ctx.play(AnimGroup([F.fade(g[0].all, 0.4), showG(g[1])]));
      await ctx.wait(0.5);
      await ctx.play(AnimGroup([F.fade(g[1].all, 0.4), showG(g[2])]));
    };
    return A;
  };

  // ---------------------------------------------------------------- the inputs diagram: land and labor into the farm, wheat out
  F.flow = (ctx) => {
    const u = px(ctx), N = !!ctx.narrow;
    // wide: land and labor tags left, the farm middle, wheat right. narrow: tags side by side on top, the farm below them, wheat under it
    const tagBox = (x0, y) => rect(x0, y - 0.4, x0 + 2.3, y + 0.4, { width: 2 });
    const landBox = N ? tagBox(0.3, 7.4) : rect(0.55, 3.7, 2.85, 4.5, { width: 2 }), laborBox = N ? tagBox(3.4, 7.4) : rect(0.55, 1.5, 2.85, 2.3, { width: 2 });
    const landT = text(ctx, 'land', N ? [1.45, 7.4] : [1.7, 4.1], { size: size(ctx, 22, 18) }), laborT = text(ctx, 'labor', N ? [4.55, 7.4] : [1.7, 1.9], { size: size(ctx, 22, 18) });
    const farm = N ? rect(1.7, 4.2, 4.3, 5.4, { stroke: K.text }) : rect(4.6, 2.2, 6.8, 3.8, { stroke: K.text });
    const farmT = text(ctx, 'the farm', N ? [3.0, 4.8] : [5.7, 3.0], { size: size(ctx, 20, 16) });
    const a1 = N ? arrow([1.9, 6.95], [2.6, 5.5]) : arrow([3.95, 3.9], [4.5, 3.5]), a2 = N ? arrow([4.1, 6.95], [3.4, 5.5]) : arrow([3.95, 2.1], [4.5, 2.5]);
    const a3 = N ? arrow([3.0, 4.1], [3.0, 3.2]) : arrow([6.9, 3.0], [8.1, 3.0]);
    const wheat = text(ctx, 'wheat', N ? [3.0, 2.7] : [9.0, 3.0], { size: size(ctx, 22, 18) });
    // the lock beside the land tag (closed, then open) and the plus and minus keys beside the labor tag (narrow: under them)
    const lockBody = N ? rect(0.55, 6.3, 1.0, 6.62, { width: 2, stroke: K.muted }) : rect(3.1, 3.88, 3.55, 4.2, { width: 2, stroke: K.muted });
    const shackle = N ? new Arc([0.775, 6.62], 0.13, 0, 180, { stroke: K.muted, width: 2, z: 5 }) : new Arc([3.325, 4.2], 0.13, 0, 180, { stroke: K.muted, width: 2, z: 5 });
    const openShackle = N ? new Arc([0.95, 6.67], 0.13, 0, 180, { stroke: K.muted, width: 2, z: 5 }) : new Arc([3.5, 4.25], 0.13, 0, 180, { stroke: K.muted, width: 2, z: 5 });
    const kx = N ? 4.55 : 3.05, ky = N ? 6.15 : 1.65, kg = N ? 0.65 : 0.65;
    const keyBox = (x) => rect(x, ky, x + 0.5, ky + 0.5, { stroke: K.muted, width: 1.8 });
    const plusB = keyBox(kx), minusB = keyBox(kx + kg);
    const plus = Poly([[kx + 0.1, ky + 0.25], [kx + 0.4, ky + 0.25], [kx + 0.25, ky + 0.25], [kx + 0.25, ky + 0.1], [kx + 0.25, ky + 0.4]], { stroke: K.muted, width: 2, z: 6 });
    const minus = Line([kx + kg + 0.1, ky + 0.25], [kx + kg + 0.4, ky + 0.25], { stroke: K.muted, width: 2, z: 6 });
    // later: more land (a second field outline, dashed) and a timeline arrow
    const more = N ? rect(0.3, 8.5, 2.6, 9.3, { stroke: K.muted, dash: '6 5', width: 1.8 }) : rect(0.3, 5.0, 3.1, 5.7, { stroke: K.muted, dash: '6 5', width: 1.8 });
    const moreT = text(ctx, 'more land', N ? [1.45, 8.9] : [1.7, 5.35], { color: K.muted, size: size(ctx, 18, 15) });
    const line = N ? arrow([1.5, 0.8], [4.5, 0.8], { stroke: K.muted, width: 2 }) : arrow([2.0, 0.6], [8.2, 0.6], { stroke: K.muted, width: 2 });
    const now = text(ctx, 'now', N ? [0.7, 0.8] : [1.0, 0.6], { color: K.muted, size: size(ctx, 18, 15) });
    const later = text(ctx, 'later', N ? [5.3, 0.8] : [9.0, 0.6], { color: K.muted, size: size(ctx, 18, 15) });
    const FL = { landBox, laborBox, landT, laborT, farm, farmT, a1, a2, a3, wheat, lockBody, shackle, openShackle, plusB, minusB, plus, minus, more, moreT, line, now, later };
    FL.tags = [landBox, landT, laborBox, laborT];
    FL.base = [...FL.tags, farm, farmT, a1, a2, a3, wheat];
    FL.fixedMobs = [lockBody, shackle, plusB, minusB, plus, minus];
    FL.laterMobs = [line, now, later, more, moreT, openShackle];
    FL.mobs = [...FL.base, ...FL.fixedMobs, ...FL.laterMobs];
    FL.show = () => Succession([LaggedStart([AnimGroup([Create(landBox, { runTime: 0.6 }), Write(landT, { runTime: 0.5 })]), AnimGroup([Create(laborBox, { runTime: 0.6 }), Write(laborT, { runTime: 0.5 })])], { lagRatio: 0.4 }),
      AnimGroup([Create(farm, { runTime: 0.7 }), Write(farmT, { runTime: 0.6 })]), LaggedStart([Create(a1, { runTime: 0.5 }), Create(a2, { runTime: 0.5 })], { lagRatio: 0.3 }),
      Create(a3, { runTime: 0.5 }), Write(wheat, { runTime: 0.6 })]);
    // land turns periwinkle with a lock, labor lavender with plus and minus keys
    FL.showFixed = () => AnimGroup([E.Transform(landBox, { stroke: K.peri }, { runTime: 0.8 }), E.Transform(landT, { color: K.peri }, { runTime: 0.8 }),
      E.Transform(laborBox, { stroke: K.lav }, { runTime: 0.8 }), E.Transform(laborT, { color: K.lav }, { runTime: 0.8 }),
      LaggedStart([lockBody, shackle, plusB, minusB, plus, minus].map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.12 })]);
    // the lock opens and a second field outline appears dashed
    FL.showLater = () => Succession([Create(line, { runTime: 0.9 }), AnimGroup([Write(now, { runTime: 0.4 }), Write(later, { runTime: 0.4 })]),
      F.fade([lockBody, shackle], 0.5), AnimGroup([Create(openShackle, { runTime: 0.4 }), Create(lockBody, { runTime: 0.4 })]),
      AnimGroup([Create(more, { runTime: 0.7 }), Write(moreT, { runTime: 0.5 })])]);
    return FL;
  };

  // ---------------------------------------------------------------- the ice maker (your turn): a box-shaped machine with a chute
  // and cubes; the periwinkle tag names it as the fixed input, the lavender tag electricity as the variable input
  F.machine = (ctx) => {
    const u = px(ctx);
    const body = rect(1.4, 1.5, 4.6, 3.7, { fill: K.text, fillOpacity: 0.05 });
    const chute = Poly([[4.6, 2.2], [5.3, 2.2], [5.3, 1.7], [5.0, 1.5]], { stroke: K.text, width: 2, z: 5 });
    const cubes = [[5.5, 1.1], [5.85, 1.1], [5.67, 1.45]].map(([x, y]) => rect(x - 0.15, y - 0.15, x + 0.15, y + 0.15, { stroke: K.text, width: 1.6, z: 6 }));
    const dial = new Arc([2.3, 2.6], 0.32, 0, 360, { stroke: K.text, width: 2, z: 6 });
    const needle = Line([2.3, 2.6], [2.5, 2.8], { stroke: K.text, width: 2, z: 6 });
    const plug = Poly([[1.4, 1.9], [0.8, 1.9], [0.8, 1.35]], { stroke: K.lav, width: 2.2, z: 6 });
    const bolt = Poly([[0.95, 1.35], [0.8, 1.05], [0.95, 1.05], [0.8, 0.7]], { stroke: K.lav, width: 2.2, z: 6 });
    const fixedT = text(ctx, '10-ton machine (fixed)', [3.0, 3.7], { color: K.peri, size: size(ctx, 19, 15), dy: -20 * u });
    const varT = text(ctx, 'electricity (variable)', [2.4, 0.7], { color: K.lav, size: size(ctx, 19, 15), dx: 0.4 * 0, dy: 10 * u });
    const M = { body, chute, cubes, dial, needle, plug, bolt, fixedT, varT };
    M.mobs = [body, chute, ...cubes, dial, needle, plug, bolt, fixedT, varT];
    M.show = () => Succession([AnimGroup([Create(body, { runTime: 0.8 }), Create(chute, { runTime: 0.8 }), Create(dial, { runTime: 0.8 }), Create(needle, { runTime: 0.8 })]),
      LaggedStart(cubes.map((c) => Create(c, { runTime: 0.4 })), { lagRatio: 0.25 }), AnimGroup([Create(plug, { runTime: 0.6 }), Create(bolt, { runTime: 0.6 })]),
      LaggedStart([Write(fixedT, { runTime: 0.7 }), Write(varT, { runTime: 0.7 })], { lagRatio: 0.4 })]);
    return M;
  };

  // ---------------------------------------------------------------- Malthus: fixed land, more and more people; then better farming
  // methods lift the curve (a small TP icon)
  F.malthus = (ctx) => {
    const u = px(ctx), N = !!ctx.narrow;
    // wide: the field and the people side by side, the TP icon above the row. narrow: stacked, the field on top, the people, then the icon
    const field = N ? rect(0.4, 6.4, 5.6, 8.4, { fill: K.text, fillOpacity: 0.05 }) : rect(0.6, 1.2, 4.2, 3.6, { fill: K.text, fillOpacity: 0.05 });
    const fT = text(ctx, 'land: fixed', N ? [3.0, 8.4] : [2.4, 3.6], { color: K.peri, size: size(ctx, 19, 15), dy: -20 * u });
    const year = text(ctx, '1798', N ? [0.9, 9.5] : [1.2, 5.2], { color: K.muted, size: size(ctx, 20, 16) });
    // people: 3 standing in the field, a longer row growing beside it
    const inField = (N ? [1.2, 3.0, 4.8] : [1.4, 2.4, 3.4]).map((x) => F.worker(x, N ? 6.6 : 1.5, { scale: 0.8 }));
    const row = [];
    for (let i = 0; i < 6; i++) row.push(F.worker(N ? 0.9 + i * 0.84 : 5.0 + i * 0.78, N ? 4.5 : 1.5, { scale: 0.8 }));
    const rowT = text(ctx, 'more and more people', N ? [3.0, 3.95] : [7.3, 0.95], { color: K.muted, size: size(ctx, 18, 15), dy: 6 * u });
    // the TP icon and its lifted copy
    const X0 = N ? 1.2 : 5.2, YB = N ? -2.3 : 0, base = MICRO.smooth([[X0, 3.4 + YB], [X0 + 1, 4.3 + YB], [X0 + 2, 4.8 + YB], [X0 + 3, 5.0 + YB], [X0 + 4, 5.05 + YB]]);
    const trace = (lift) => { const out = []; for (let i = 0; i <= 24; i++) { const x = X0 + 4 * i / 24; out.push([x, base(x) + lift]); } return out; };
    const icon = Poly(trace(0), { stroke: K.text, width: 2.5, z: 5, strokeOpacity: 0.5 });
    const lifted = Poly(trace(0.55), { stroke: K.text, width: 2.5, z: 5 });
    const up = N ? arrow([0.65, 1.15], [0.65, 2.05], { stroke: K.muted }) : arrow([4.6, 3.55], [4.6, 4.5], { stroke: K.muted });
    const upT = text(ctx, 'better methods', N ? [3.2, 0.5] : [6.7, 3.0], { color: K.muted, size: size(ctx, 18, 14) });
    const M = { field, fT, year, inField, row, rowT, icon, lifted, up, upT };
    M.scene1 = [field, fT, ...inField.flatMap((w) => w.mobs)];
    M.people = [...row.flatMap((w) => w.mobs), rowT, year];
    M.scene2 = [icon, lifted, up, upT];
    M.mobs = [...M.scene1, ...M.people, ...M.scene2];
    M.show = () => Succession([AnimGroup([Create(field, { runTime: 0.8 }), Write(fT, { runTime: 0.6 })]), LaggedStart(inField.map((w) => AnimGroup(w.mobs.map((m) => Create(m, { runTime: 0.4 })))), { lagRatio: 0.3 }),
      Write(year, { runTime: 0.5 }), LaggedStart(row.map((w) => AnimGroup(w.mobs.map((m) => Create(m, { runTime: 0.35 })))), { lagRatio: 0.35 }), Write(rowT, { runTime: 0.6 })]);
    M.showLift = () => Succession([Create(icon, { runTime: 0.8 }), AnimGroup([Create(up, { runTime: 0.6 }), Write(upT, { runTime: 0.6 })]), Create(lifted, { runTime: 0.9 })]);
    return M;
  };

  // ---------------------------------------------------------------- the teaser: the field with its two prices
  F.teaser = (ctx) => {
    const u = px(ctx);
    const FD = F.field(ctx, { land: 'land: $400', landX: 2.5 });
    const lab = text(ctx, '$200 a worker', [7.4, FD.outline.pts[2][1]], { color: K.lav, size: size(ctx, 22, 16), dy: -20 * u });
    const per = text(ctx, '$ per bushel?', [5.0, 0.2], { color: K.muted, size: size(ctx, 22, 18) });
    FD.tagLabor = lab; FD.per = per;
    FD.teaserMobs = [...FD.mobs, lab, per];
    FD.showAll = () => Succession([FD.show(), Write(lab, { runTime: 0.7 }), Write(per, { runTime: 0.7 })]);
    return FD;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
