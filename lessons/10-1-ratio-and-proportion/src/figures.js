// Line art for "Ratio and Proportion" (window.FIG): the street photo with its band and two cars, a car seen from the side
// that can slide and change size, the car and its model seen from above (the model is the same drawing scaled about the
// car's center, by a scale read every frame), dimension lines whose offsets are in screen pixels (so they read the same at
// every zoom), the rolling circle and the dam. All new drawings: white and gray strokes, the lesson's colors passed in.
(function (root) {
  const { Line, Poly, Arc, Label, Text, Create, Write, FadeIn, AnimGroup, LaggedStart, Anim } = E;
  const R = root.RATIO;
  const K = { text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', teal: '#5CD0B3', lav: '#C08CE8', truth: '#58C4DD', black: '#000000' };
  const F = { K };
  const lerp = (a, b, t) => a + (b - a) * t;
  // a label with a thin black halo, so a dimension stays readable where it crosses the car's lines
  class HaloLabel extends Label {
    createEl() { const el = super.createEl(); el.style.textShadow = '0 0 3px #000, 0 0 2px #000, 0 0 1px #000'; return el; }
  }
  const ui = (ctx) => ctx.uiScale;

  // On a phone the top view stands upright (the car's length runs up the screen): points are reflected across y = x.
  F.M = (ctx) => (ctx.narrow ? (p) => [p[1], p[0]] : (p) => p);
  F.box = (ctx, b) => (ctx.narrow ? [b[1], b[0], b[3], b[2]] : b);

  // ---------------------------------------------------------------- a car from the side, sliding and resizing
  // st = { x, y, w } is read every frame; moveTo(to) slides it there, its length changing at an even rate of growth.
  F.sideCar = (ctx, spec, o = {}) => {
    const st = { x: spec.x, y: spec.y, w: spec.w };
    const geo = () => R.carSide(st);
    const stroke = o.stroke || K.text, width = o.width || 2, z = o.z || 10, fill = o.fill || K.black;
    const body = Poly(geo().body, { closed: true, stroke, width, fill, fillOpacity: 1, z });
    body.addUpdater(() => { body.pts = geo().body; });
    const windows = [0, 1].map((i) => {
      const m = Poly(geo().windows[i], { closed: true, stroke, width: width * 0.7, z: z + 1 });
      m.addUpdater(() => { m.pts = geo().windows[i]; });
      return m;
    });
    const wheels = [0, 1].map((i) => {
      const g = geo().wheels[i];
      const m = new Arc(g.c, g.r, 0, 360, { stroke, width, fill: K.black, fillOpacity: 1, z: z + 2 });
      m.addUpdater(() => { const q = geo().wheels[i]; m.c = q.c; m.r = q.r; });
      return m;
    });
    const car = { st, body, windows, wheels, mobs: [body, ...windows, ...wheels] };
    car.draw = (runTime = 1) => LaggedStart([Create(body, { runTime }), ...windows.map((m) => Create(m, { runTime: runTime * 0.6 })),
      ...wheels.map((m) => Create(m, { runTime: runTime * 0.6 }))], { lagRatio: 0.15 });
    car.set = (to) => Object.assign(st, to);
    car.moveTo = (to, runTime = 1.6) => {
      let from = null;
      return new Anim({ runTime }, {
        begin: () => { from = Object.assign({}, st); },
        update: (a) => { st.x = lerp(from.x, to.x, a); st.y = lerp(from.y, to.y, a); st.w = Math.exp(lerp(Math.log(from.w), Math.log(to.w), a)); },
        finish: () => { Object.assign(st, to); },
      });
    };
    car.style = (s) => { for (const m of car.mobs) m.set(s); };
    return car;
  };

  // ---------------------------------------------------------------- the street photo
  F.photo = (ctx, o = {}) => {
    const P = R.PHOTO, [x0, y0, x1, y1] = P.box;
    const frame = Poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], { closed: true, stroke: K.muted, width: 1.5, z: 2 });
    const curbs = P.curbs.map((y) => Line([x0, y], [x1, y], { stroke: K.muted, width: 1.5, z: 3 }));
    const band = Poly(P.band, { closed: true, stroke: K.muted, width: 1.5, fill: K.muted, fillOpacity: 0.28, z: 4 });
    const stripes = P.stripes.map((y) => { const [a, b] = R.bandEdges(y); return Line(a, b, { stroke: K.muted, width: 1, z: 5 }); });
    const near = F.sideCar(ctx, P.nearCar, { stroke: K.text, width: 2, z: 10 });
    const far = F.sideCar(ctx, P.farCar, { stroke: '#BBBBBB', fill: '#555555', width: 2, z: 10 });
    const scene = [frame, ...curbs, band, ...stripes];
    return { frame, curbs, band, stripes, near, far, scene, mobs: [...scene, ...near.mobs, ...far.mobs] };
  };
  F.drawPhoto = (ph) => LaggedStart([
    AnimGroup([Create(ph.frame, { runTime: 0.8 }), ...ph.curbs.map((m) => Create(m, { runTime: 0.8 }))]),
    AnimGroup([Create(ph.band, { runTime: 1 }), LaggedStart(ph.stripes.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 })]),
    ph.near.draw(1), ph.far.draw(1),
  ], { lagRatio: 0.55 });

  // a double arrow across the band at height y (gray), its ends at the band's edges
  F.bandArrow = (ctx, y) => {
    const [a, b] = R.bandEdges(y), u = ui(ctx);
    const line = Line(a, b, { stroke: K.text, width: 2, z: 20 });
    const head = (p, dir) => {
      const m = Poly([[0, 0], [0, 0], [0, 0]], { stroke: K.text, width: 2, z: 20 });
      m.addUpdater(() => {
        const s = ctx.scene.cam.s, L = 7 * u / s, W2 = 4 * u / s;
        m.pts = [[p[0] - dir * L, p[1] + W2], [p[0], p[1]], [p[0] - dir * L, p[1] - W2]];
      });
      return m;
    };
    const heads = [head(a, -1), head(b, 1)];
    return { mobs: [line, ...heads], show: (rt = 0.7) => AnimGroup([Create(line, { runTime: rt }), ...heads.map((m) => FadeIn(m, { runTime: rt }))]) };
  };

  // ---------------------------------------------------------------- dimension lines with offsets in screen pixels
  // a, b: world points or functions; n: the unit normal (world) toward the side the line sits on; off: px from the edge.
  F.dim = (ctx, a, b, n, o = {}) => {
    const u = ui(ctx), pt = (q) => (typeof q === 'function' ? q() : q);
    const off = (o.off ?? 18) * u, tick = (o.tick ?? 5) * u, gap = (o.gap ?? 6) * u, color = o.color || K.text;
    const line = Poly([[0, 0], [0, 0]], { stroke: color, width: o.width || 1.5, z: o.z || 18 });
    const ends = () => {
      const s = ctx.scene.cam.s, k = off / s, t = tick / s, A = pt(a), B = pt(b);
      const A1 = [A[0] + n[0] * k, A[1] + n[1] * k], B1 = [B[0] + n[0] * k, B[1] + n[1] * k];
      return { A1, B1, t };
    };
    line.addUpdater(() => {
      const { A1, B1, t } = ends();
      line.pts = [[A1[0] + n[0] * t, A1[1] + n[1] * t], [A1[0] - n[0] * t, A1[1] - n[1] * t], A1, B1, [B1[0] + n[0] * t, B1[1] + n[1] * t], [B1[0] - n[0] * t, B1[1] - n[1] * t]];
    });
    const lop = { size: o.size || (ctx.narrow ? 15 : 17), color: o.labelColor || color, z: (o.z || 18) + 2 };
    if (n[1] > 0.5) Object.assign(lop, { valign: 'bottom' });
    else if (n[1] < -0.5) Object.assign(lop, { valign: 'top' });
    else if (n[0] > 0.5) Object.assign(lop, { align: 'left' });
    else Object.assign(lop, { align: 'right' });
    const label = new HaloLabel(o.tex || '', Object.assign(lop, {
      at: () => { const A = pt(a), B = pt(b); return [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2]; },
      dx: n[0] * (off + gap), dy: -n[1] * (off + gap),
    }));
    const d = { line, label, mobs: [line, label] };
    // o.tuck = { at: () => world point, dx, dy (px) }: d.tuck(true) moves the label there (right-aligned) and draws a gray
    // leader from the dimension line to it; d.tuck(false) puts it back. Used on phones, where the model is too small for
    // its labels to sit beside it without running over the car's lines.
    if (o.tuck) {
      const home = { at: label.at, dx: label.dx, dy: label.dy, align: label.align, valign: label.valign };
      const tk = o.tuck;
      d.tucked = false;
      d.leader = Poly([[0, 0], [0, 0]], { stroke: K.muted, width: 1, z: (o.z || 18) - 1 });
      d.leader.addUpdater(() => {
        const { A1, B1 } = ends(), mid = [(A1[0] + B1[0]) / 2, (A1[1] + B1[1]) / 2];
        if (!d.tucked) { d.leader.pts = [mid, mid]; return; }
        const s = ctx.scene.cam.s, q = tk.at();
        d.leader.pts = [mid, [q[0] + (tk.dx + 3 * u) / s, q[1] - tk.dy / s]];
      });
      d.mobs.push(d.leader);
      d.tuck = (on) => {
        d.tucked = !!on;
        Object.assign(label, on ? { at: tk.at, dx: tk.dx, dy: tk.dy, align: 'right', valign: 'middle' } : home);
      };
    }
    d.show = (rt = 0.7) => AnimGroup([Create(line, { runTime: rt }), Write(label, { runTime: rt }), ...(d.leader ? [Create(d.leader, { runTime: rt })] : [])]);
    d.lineOnly = (rt = 0.7) => Create(line, { runTime: rt });
    return d;
  };

  // ---------------------------------------------------------------- the car and its model seen from above
  // st.s is the model's scale (1/20 at the start); every model point is read through it every frame.
  F.plan = (ctx) => {
    const M = F.M(ctx), st = { s: R.MODEL_S };
    const poly = (get, o) => { const m = Poly(get(), o); m.addUpdater(() => { m.pts = get(); }); return m; };
    const parts = (s, look) => {
      const g = () => R.carTop(typeof s === 'function' ? s() : s);
      const ln = { stroke: look.stroke, width: look.inner, z: look.z + 1 };
      return {
        wheels: [0, 1, 2, 3].map((i) => poly(() => g().wheels[i].map(M), { closed: true, stroke: look.stroke, width: look.inner, fill: look.wheel, fillOpacity: 1, z: look.z - 1 })),
        body: poly(() => g().body.map(M), { closed: true, stroke: look.stroke, width: look.width, fill: K.black, fillOpacity: look.fillBody ? 1 : 0, z: look.z }),
        inner: [poly(() => g().windshield.map(M), Object.assign({ closed: true }, ln)), poly(() => g().roof.map(M), Object.assign({ closed: true }, ln)),
          poly(() => g().rear.map(M), Object.assign({ closed: true }, ln))],
      };
    };
    const car = parts(1, { stroke: K.text, width: 2.5, inner: 1.5, wheel: '#555555', z: 6, fillBody: true });
    const model = parts(() => st.s, { stroke: K.pink, width: 2, inner: 1.2, wheel: K.black, z: 12, fillBody: false });
    const all = (p) => [...p.wheels, p.body, ...p.inner];
    const P = { st, M, car, model, carMobs: all(car), modelMobs: all(model) };
    const F0 = R.FEATURES;
    const seg = (id, s) => () => R.feature(id, typeof s === 'function' ? s() : s).map(M);
    const nn = (v) => M(v);
    // where a tucked label goes: left of the car's outline, level with the model's middle, dy px lower (phone only)
    const tuckAt = (dy) => (ctx.narrow ? { at: () => [0, M(R.CENTER)[1]], dx: -8 * ui(ctx), dy: dy * ui(ctx) } : null);
    // the car's two gold lengths (above and right on a laptop), the model's two pink ones (below and left of it)
    P.dims = {
      length: F.dim(ctx, () => seg('length', 1)()[0], () => seg('length', 1)()[1], nn(F0.length.n), { color: K.gold, tex: '560\\text{ cm}', off: 16 }),
      width: F.dim(ctx, () => seg('width', 1)()[0], () => seg('width', 1)()[1], nn(F0.width.n), { color: K.gold, tex: '200\\text{ cm}', off: 16 }),
      mlength: F.dim(ctx, () => seg('mlength', () => st.s)()[0], () => seg('mlength', () => st.s)()[1], nn(F0.mlength.n), { color: K.pink, tex: '28\\text{ cm}', off: 9, tick: 4, tuck: tuckAt(-12) }),
      mwidth: F.dim(ctx, () => seg('mwidth', () => st.s)()[0], () => seg('mwidth', () => st.s)()[1], nn(F0.mwidth.n), { color: K.pink, tex: '10\\text{ cm}', off: 9, tick: 4, tuck: tuckAt(12) }),
    };
    // on a phone, zoomed out: the model's two labels stand just outside the car's left side, one above the other, with
    // gray leaders (P.tuck(true)); zoomed in on the model they sit beside it (P.tuck(false))
    P.tuck = (on) => { if (ctx.narrow) for (const k of ['mlength', 'mwidth']) P.dims[k].tuck(on); };
    P.seg = seg;
    P.draw = (rt = 1.2) => LaggedStart([AnimGroup([Create(car.body, { runTime: rt }), ...car.wheels.map((m) => FadeIn(m, { runTime: rt * 0.6 }))]),
      LaggedStart(car.inner.map((m) => Create(m, { runTime: rt * 0.6 })), { lagRatio: 0.2 })], { lagRatio: 0.5 });
    P.drawModel = (rt = 0.8) => AnimGroup([Create(model.body, { runTime: rt }), ...model.inner.map((m) => Create(m, { runTime: rt })),
      ...model.wheels.map((m) => FadeIn(m, { runTime: rt }))]);
    // the model's scale, animated (an even rate of growth)
    P.scaleTo = (s, runTime = 2) => {
      let from = 0;
      return new Anim({ runTime }, {
        begin: () => { from = st.s; },
        update: (a) => { st.s = Math.exp(lerp(Math.log(from), Math.log(s), a)); },
        finish: () => { st.s = s; },
      });
    };
    // the whole picture's box in world units, before the label room is added
    P.box = () => F.box(ctx, [0, 0, R.TOP.L, R.TOP.W]);
    // px of label room on each side, so the gold and pink labels always fit
    P.room = () => {
      const u = ui(ctx);
      return ctx.narrow ? { top: 40 * u, right: 82 * u, bottom: 12 * u, left: 66 * u } : { top: 42 * u, right: 92 * u, bottom: 14 * u, left: 14 * u }; // left: room for the model's tucked labels
    };
    return P;
  };

  // a gold length written beside one of the car's features (R.FEATURES[id].lab: where along it, and on which side)
  F.featLabel = (ctx, P, id, tex) => {
    const u = ui(ctx), f = R.FEATURES[id], n = P.M(f.lab.n), gap = 7 * u;
    const at = () => { const [a, b] = P.seg(id, 1)(); return [a[0] + (b[0] - a[0]) * f.lab.t, a[1] + (b[1] - a[1]) * f.lab.t]; };
    const o = { at, size: ctx.narrow ? 13 : 15, color: K.gold, z: 22, dx: n[0] * gap, dy: -n[1] * gap };
    if (n[1] > 0.5) o.valign = 'bottom'; else if (n[1] < -0.5) o.valign = 'top'; else if (n[0] > 0.5) o.align = 'left'; else o.align = 'right';
    return new HaloLabel(tex, o);
  };

  // one copy of the model's width (pink, with end ticks), flying from the model to its place beside the car
  F.widthCopy = (ctx, P, i) => {
    const M = P.M, u = ui(ctx), st = { a: 0 };
    const src = () => R.feature('mwidth', R.MODEL_S).map(M);
    const dst = () => [[R.TOP.L, i * 0.1], [R.TOP.L, (i + 1) * 0.1]].map(M);
    const n = M([1, 0]);
    const m = Poly([[0, 0], [0, 0]], { stroke: K.pink, width: 2, z: 16 });
    m.addUpdater(() => {
      const s = ctx.scene.cam.s, k = lerp(-9, 7, st.a) * u / s, t = 3 * u / s, S = src(), D = dst();
      const A = [lerp(S[0][0], D[0][0], st.a) + n[0] * k, lerp(S[0][1], D[0][1], st.a) + n[1] * k];
      const B = [lerp(S[1][0], D[1][0], st.a) + n[0] * k, lerp(S[1][1], D[1][1], st.a) + n[1] * k];
      m.pts = [[A[0] + n[0] * t, A[1] + n[1] * t], [A[0] - n[0] * t, A[1] - n[1] * t], A, B, [B[0] + n[0] * t, B[1] + n[1] * t], [B[0] - n[0] * t, B[1] - n[1] * t]];
    });
    const fly = (runTime = 0.9) => new Anim({ runTime }, {
      begin: (sc) => { st.a = 0; sc.add(m); },
      update: (x) => { st.a = x; },
      finish: () => { st.a = 1; },
    });
    return { m, st, fly };
  };

  // ---------------------------------------------------------------- the rolling circle
  F.circle = (ctx) => {
    const st = { d: 0 }, r = R.PI_ROLL.r;
    const at = () => R.roll(st.d);
    const ring = new Arc(R.PI_ROLL.c0, r, 0, 360, { stroke: K.text, width: 2.5, z: 10 });
    ring.addUpdater(() => { ring.c = at().c; });
    const spoke = Line(R.PI_ROLL.c0, R.roll(0).mark, { stroke: K.text, width: 1.5, z: 11 });
    spoke.addUpdater(() => { const q = at(); spoke.pts = [q.c, q.mark]; });
    const mark = new E.Dot(R.roll(0).mark, { r: 4, z: 12 });
    mark.addUpdater(() => { mark.p = at().mark; });
    const track = Line([R.PI_ROLL.c0[0], 0], [R.PI_ROLL.c0[0], 0], { stroke: K.muted, width: 5, z: 6 });
    track.addUpdater(() => { track.pts = [[R.PI_ROLL.c0[0], 0], [R.PI_ROLL.c0[0] + st.d, 0]]; });
    const roll = (d, runTime = 3) => new Anim({ runTime, rateFunc: E.rate.smooth }, {
      begin: (sc) => { if (!track.scene) sc.add(track); },
      update: (a) => { st.d = d * a; },
      finish: () => { st.d = d; },
    });
    return { st, ring, spoke, mark, track, mobs: [track, ring, spoke, mark], roll };
  };

  root.FIG = F;
})(window);
