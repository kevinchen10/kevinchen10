// Line art for "Similar Polygons" (window.FIG): the cartoon man at the photo shop, the photo with its gray sketch of a house
// and a tree (it can grow, and stretch for a wrong guess), right-angle squares, the gray reminder of the car and its model,
// gray arcs that pair the letters of a similarity on the HUD, the hatched frame around a photo, and the teaser's redwood with a
// mirror on the ground. All new drawings: white strokes, gray scenery; the quantity colors are passed in by the lesson.
(function (root) {
  const { Line, Poly, Arc, Dot, Label, Text, Create, Write, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession } = E;
  const K = {
    text: '#FFFFFF', muted: '#888888', dim: '#555555', gold: '#F0AC5F', pink: '#EE8FC6', vio: '#8C93F5', teal: '#5CD0B3',
    guess: '#FFFF00', truth: '#58C4DD', black: '#000000',
  };
  const F = { K };
  const ui = (ctx) => ctx.uiScale;
  const pt = (p) => (typeof p === 'function' ? p() : p);
  const live = (get, opts) => { const m = Poly(get(), opts); m.addUpdater(() => { m.pts = get(); }); return m; };
  F.live = live;
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? FadeOut(l, { runTime }) : E.Wait(0.01); };

  // a label with a thin black halo, so it stays readable over lines and hatching
  const halo = (lab) => {
    const orig = lab.createEl.bind(lab);
    lab.createEl = () => { const el = orig(); el.style.textShadow = '0 0 3px #000, 0 0 3px #000, 0 0 2px #000'; return el; };
    return lab;
  };
  F.halo = halo;

  // a right-angle square at v between the directions of p and q (points or functions)
  F.square = (ctx, v, p, q, o = {}) => {
    const m = AN.arc(ctx.scene, v, p, q, { right: true, rpx: o.rpx || 11, color: o.color || K.text, width: 1.5, z: o.z || 13, label: '' });
    m.mobs = [m, m.parts.wedge, m.parts.label].filter(Boolean);
    return m;
  };
  // right-angle squares at the four corners of a rectangle given as a function returning [x0, y0, x1, y1]
  F.rectSquares = (ctx, rect, o = {}) => {
    const c = (i) => () => { const [x0, y0, x1, y1] = rect(); return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]][i]; };
    return [0, 1, 2, 3].map((i) => F.square(ctx, c(i), c((i + 3) % 4), c((i + 1) % 4), o));
  };

  // ---------------------------------------------------------------- a rectangle (live) and the photo's sketch inside it
  // rect: () => [x0, y0, x1, y1]
  F.rect = (rect, o = {}) => live(() => { const [x0, y0, x1, y1] = rect(); return [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; },
    Object.assign({ closed: true, stroke: K.text, width: 2, z: 6 }, o));
  // a house and a tree in gray, drawn in the rectangle's own coordinates (u, v from 0 to 1), so they stretch with it
  F.sketch = (rect, o = {}) => {
    const at = (u, v) => () => { const [x0, y0, x1, y1] = rect(); return [x0 + u * (x1 - x0), y0 + v * (y1 - y0)]; };
    const look = { stroke: o.color || K.muted, width: o.width || 1.5, z: o.z || 7 };
    const house = live(() => [at(0.12, 0.1), at(0.5, 0.1), at(0.5, 0.36), at(0.31, 0.52), at(0.12, 0.36), at(0.12, 0.1)].map(pt), look);
    const door = live(() => [at(0.27, 0.1), at(0.27, 0.24), at(0.35, 0.24), at(0.35, 0.1)].map(pt), look);
    const trunk = live(() => [at(0.75, 0.1), at(0.75, 0.42)].map(pt), look);
    // the tree's crown: a closed loop of 24 points on an ellipse in (u, v)
    const crown = live(() => Array.from({ length: 25 }, (_, i) => { const a = i / 24 * 2 * Math.PI; return at(0.75 + 0.13 * Math.cos(a), 0.56 + 0.12 * Math.sin(a))(); }), look);
    const ground = live(() => [at(0.04, 0.1), at(0.96, 0.1)].map(pt), Object.assign({}, look, { width: 1 }));
    const mobs = [ground, house, door, trunk, crown];
    return { mobs, show: (runTime = 0.8) => LaggedStart(mobs.map((m) => Create(m, { runTime })), { lagRatio: 0.15 }) };
  };

  // ---------------------------------------------------------------- the cartoon man (a stick figure), feet at `foot`, h tall
  // returns the hand that holds things (a world point)
  F.man = (ctx, foot, h, o = {}) => {
    const [x, y] = foot, k = h / 6.5, s = (dx, dy) => [x + dx * k, y + dy * k];
    const look = { stroke: K.text, width: o.width || 2.2, z: 8 };
    const head = new Arc(s(0, 5.85), 0.6 * k, 0, 360, look);
    const hair = Poly([s(-0.55, 6.1), s(-0.25, 6.45), s(0.1, 6.48), s(0.45, 6.3), s(0.6, 5.95)], look);
    const body = Line(s(0, 5.25), s(0, 2.4), look);
    const legs = [Line(s(0, 2.4), s(-0.55, 0), look), Line(s(0, 2.4), s(0.55, 0), look)];
    const back = Poly([s(0, 4.7), s(-0.7, 3.6), s(-0.85, 2.6)], look);
    const hand = s(1.3, 3.75);
    const arm = Poly([s(0, 4.7), s(0.75, 3.85), hand], look);
    const eye = new Dot(s(0.22, 5.95), { r: 1.6, style: { fill: K.text, stroke: 'none', width: 0 }, z: 9 });
    const smile = new Arc(s(0.12, 5.75), 0.28 * k, 200, 320, Object.assign({}, look, { width: 1.6 }));
    const mobs = [head, hair, body, ...legs, back, arm, eye, smile];
    return {
      mobs, hand,
      show: () => Succession([AnimGroup([Create(head, { runTime: 0.5 }), Create(hair, { runTime: 0.5 })]), AnimGroup([FadeIn(eye, { runTime: 0.3 }), Create(smile, { runTime: 0.4 })]),
        LaggedStart([body, ...legs, back, arm].map((m) => Create(m, { runTime: 0.45 })), { lagRatio: 0.3 })]),
    };
  };

  // the shop: a counter with a sign
  F.shop = (ctx, box) => {
    const [x0, y0, x1, y1] = box;
    const counter = Poly([[x0, y0], [x0, y1], [x1, y1], [x1, y0]], { stroke: K.muted, width: 2, z: 5 });
    const top = Line([x0 - 0.3, y1], [x1 + 0.3, y1], { stroke: K.muted, width: 2.5, z: 5 });
    const floor = Line([-7, y0], [7, y0], { stroke: K.dim, width: 1.5, z: 4 });
    const sz = ctx.narrow ? 14 : 17, cx = (x0 + x1) / 2;
    const sign = new Label('\\text{Enlargements}', { at: [cx, y1 + 2.4], size: sz, color: K.muted, z: 20 });
    // the sign's board is at least as wide as its word (teaching mode's larger type included), in world units on this camera
    const cam = ctx.scene.cam, ppu = Math.abs(cam.toScreen([1, 0])[0] - cam.toScreen([0, 0])[0]) || 1;
    const half = Math.max((x1 - x0) / 2 + 0.2, (root.W.measure('Enlargements', { size: sz * ui(ctx) }).w + 18 * ui(ctx)) / ppu / 2);
    const signBox = Poly([[cx - half, y1 + 1.8], [cx + half, y1 + 1.8], [cx + half, y1 + 3.0], [cx - half, y1 + 3.0]], { closed: true, stroke: K.muted, width: 1.5, z: 5 });
    const mobs = [floor, counter, top, signBox, sign];
    return { mobs, show: () => AnimGroup([Create(floor, { runTime: 0.6 }), Create(counter, { runTime: 0.8 }), Create(top, { runTime: 0.6 }), Create(signBox, { runTime: 0.8 }), Write(sign, { runTime: 0.8 })]) };
  };

  // ---------------------------------------------------------------- the gray reminder of the car and its model, seen from above
  // a body with a windshield, a roof and four wheels; at is the lower left corner, w the length
  F.carTop = (at, w, o = {}) => {
    const k = w / 5.6, s = (x, y) => [at[0] + x * k, at[1] + y * k];
    const look = { stroke: o.color || K.muted, width: o.width || 1.6, z: 6 };
    const body = Poly([s(0.2, 0.15), s(5.2, 0.15), s(5.6, 0.5), s(5.6, 1.5), s(5.2, 1.85), s(0.2, 1.85), s(0, 1.5), s(0, 0.5)], Object.assign({ closed: true }, look));
    const glass = Poly([s(3.6, 0.4), s(4.2, 0.4), s(4.2, 1.6), s(3.6, 1.6)], Object.assign({ closed: true }, look));
    const roof = Poly([s(1.6, 0.4), s(3.6, 0.4), s(3.6, 1.6), s(1.6, 1.6)], Object.assign({ closed: true }, look));
    const wheels = [[1.1, 0], [4.5, 0], [1.1, 1.75], [4.5, 1.75]].map(([cx, cy]) => Poly([s(cx - 0.36, cy), s(cx + 0.36, cy), s(cx + 0.36, cy + 0.25), s(cx - 0.36, cy + 0.25)], Object.assign({ closed: true }, look)));
    return [body, glass, roof, ...wheels];
  };

  // ---------------------------------------------------------------- gray arcs on the HUD that pair the letters of a line
  // eqs: a CH10.eqs; id: the line; pairs: [[frag, nth, frag, nth], ...]; below: true for arcs under the line (else over it)
  F.pairArc = (ctx, eqs, id, a, na, b, nb, o = {}) => {
    const ga = eqs.glyph(id, a, { nth: na }), gb = eqs.glyph(id, b, { nth: nb });
    const u = ui(ctx), dir = o.above ? -1 : 1, depth = (o.depth || 12) * u;
    const curve = () => {
      const r1 = ga(), r2 = gb();
      if (!r1 || !r2) return [[0, 0], [0, 0]];
      const y = o.above ? Math.min(r1.y, r2.y) - 3 * u : Math.max(r1.y + r1.h, r2.y + r2.h) + 3 * u;
      const p = [r1.x + r1.w / 2, y], q = [r2.x + r2.w / 2, y], c = [(p[0] + q[0]) / 2, y + dir * depth * 2];
      return Array.from({ length: 21 }, (_, i) => { const t = i / 20, s = 1 - t; return [s * s * p[0] + 2 * s * t * c[0] + t * t * q[0], s * s * p[1] + 2 * s * t * c[1] + t * t * q[1]]; });
    };
    const m = Poly(curve(), { space: 'hud', stroke: o.color || K.muted, width: 1.6, z: 32 });
    m.addUpdater(() => { m.pts = curve(); });
    return m;
  };

  // ---------------------------------------------------------------- the framed photo
  // a length beside the frame; on a phone, where width is short, the unit goes under the number
  F.side = (num, narrow) => (narrow ? `\\begin{matrix}${num}\\\\ \\text{mm}\\end{matrix}` : `${num}\\text{ mm}`);
  F.frame = (ctx, SIM) => {
    const Fr = SIM.FRAME, [px0, py0, px1, py1] = Fr.photo, [ox0, oy0, ox1, oy1] = Fr.outside;
    const n = ctx.narrow, u = ui(ctx), sz = n ? 15 : 17;
    const outside = Poly([[ox0, oy0], [ox1, oy0], [ox1, oy1], [ox0, oy1]], { closed: true, stroke: K.gold, width: 2.5, z: 8 });
    const photo = Poly([[px0, py0], [px1, py0], [px1, py1], [px0, py1]], { closed: true, stroke: K.pink, width: 2.5, z: 8 });
    const hatch = SIM.hatch(Fr.outside, Fr.photo, 0.6).map(([a, b]) => Line(a, b, { stroke: K.muted, width: 1, z: 4 }));
    const sk = F.sketch(() => Fr.photo, { width: 1.5 });
    const L = (tex, at, o) => halo(new Label(tex, Object.assign({ at, size: sz, z: 22 }, o)));
    const labels = {
      // the photo's own labels sit inside it, in the sky above the house and tree, clear of the drawing
      // (on a phone the photo is small, so the width label moves left of center to clear the height label)
      pw: L('36\\text{ mm}', [px0 + (n ? 0.33 : 0.5) * (px1 - px0), py1], { valign: 'top', dy: 6 * u, color: K.pink }),
      ph: L('28\\text{ mm}', [px1, py0 + 0.84 * (py1 - py0)], { align: 'right', dx: -7 * u, color: K.pink }),
      ow: L('48\\text{ mm}', [(ox0 + ox1) / 2, oy0], { valign: 'top', dy: 6 * u, color: K.gold }),
      oh: L(F.side('40', n), [ox1, (oy0 + oy1) / 2], { align: 'left', dx: (n ? 5 : 7) * u, color: K.gold, size: n ? 13 : sz }),
      bw: L(F.side('6', n), [ox0, (oy0 + oy1) / 2], { align: 'right', dx: -(n ? 5 : 7) * u, color: K.text, size: n ? 13 : 15 }),
    };
    // the border's width: a short white bar across the left border, with ticks
    const bar = Poly([[ox0, (oy0 + oy1) / 2], [px0, (oy0 + oy1) / 2]], { stroke: K.text, width: 2, z: 9 });
    const T = { outside, photo, hatch, sketch: sk, labels, bar };
    T.mobs = [outside, photo, ...hatch, ...sk.mobs, ...Object.values(labels), bar];
    T.showPhoto = () => Succession([Create(photo, { runTime: 0.8 }), sk.show(0.5), AnimGroup([Write(labels.pw, { runTime: 0.5 }), Write(labels.ph, { runTime: 0.5 })])]);
    T.showFrame = () => Succession([LaggedStart(hatch.map((m) => Create(m, { runTime: 0.3 })), { lagRatio: 0.03 }), AnimGroup([Create(bar, { runTime: 0.4 }), Write(labels.bw, { runTime: 0.5 })])]);
    T.showOutside = () => Succession([Create(outside, { runTime: 0.9 }), AnimGroup([Write(labels.ow, { runTime: 0.5 }), Write(labels.oh, { runTime: 0.5 })])]);
    return T;
  };

  // ---------------------------------------------------------------- the teaser: a redwood, and far from it a mirror on the ground
  F.redwood = (ctx) => {
    const look = { stroke: K.text, width: 2, z: 6 };
    const ground = Line([-9, 0], [9, 0], { stroke: K.muted, width: 1.5, z: 4 });
    const trunk = [Poly([[-5.6, 0], [-5.35, 7], [-5.2, 13]], look), Poly([[-4.4, 0], [-4.65, 7], [-4.8, 13]], look)];
    // the crown: layered gray boughs, narrowing to the top
    const boughs = [];
    for (let i = 0; i < 7; i++) {
      const y = 4 + i * 1.6, w = 2.3 - i * 0.25;
      boughs.push(Poly([[-5 - w, y - 0.2], [-5, y + 1.3], [-5 + w, y - 0.2]], { stroke: K.muted, width: 1.6, z: 5 }));
    }
    const tip = Poly([[-5.5, 14.6], [-5, 16], [-4.5, 14.6]], { stroke: K.muted, width: 1.6, z: 5 });
    const mirror = Line([2.6, 0.06], [3.4, 0.06], { stroke: K.text, width: 4, z: 7 });
    const person = F.man(ctx, [6.2, 0], 1.8, { width: 1.8 });
    const mobs = [ground, ...trunk, ...boughs, tip, mirror, ...person.mobs];
    return {
      mobs, box: [-9, -0.8, 8, 16.6],
      show: () => Succession([AnimGroup([Create(ground, { runTime: 0.6 }), ...trunk.map((m) => Create(m, { runTime: 1 }))]),
        LaggedStart([...boughs, tip].map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.3 }),
        AnimGroup([Create(mirror, { runTime: 0.5 }), person.show()])]),
    };
  };

  root.FIG = F;
})(window);
