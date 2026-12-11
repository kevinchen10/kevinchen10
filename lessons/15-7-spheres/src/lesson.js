// "Spheres": the opening quote, then the beats, written for someone meeting spheres for the first time: every object is on screen
// before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat (ball)
// resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity: lavender the radius r; gold the distance d from the center to a slice; teal every cross section, its radius x
// and the ring; pink the volume V; violet the surface, its area alpha and the tiny cells B1, B2, ... Edges, points and O white;
// planes, hidden arcs and the mesh gray. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { FadeIn, FadeOut, LaggedStart, AnimGroup } = E;
  const FIG = root.FIG, K = FIG.K, v3 = CH15.v3;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const T = (s, at, o = {}) => E.Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  const hasKid = (m) => m && m.scene;
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set([mobs].flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    if (S.sp) { S.sp.destroy(); S.sp = null; }
    S.eq = null; S.opts = null; S.card = null; S.ro = null;
  }
  const newSpace = (ctx, o = {}) => { if (S.sp) S.sp.destroy(); S.sp = CH15.space(ctx.scene, o); return S.sp; };
  const P3 = (p) => (typeof p === 'function' ? p() : p);
  // the box of some 3D points as the space's view projects them
  const boxOf = (sp, pts, p = 0.5) => {
    const v = sp.view();
    const q = pts.map((x) => v.project(P3(x)));
    return [Math.min(...q.map((a) => a[0])) - p, Math.min(...q.map((a) => a[1])) - p, Math.max(...q.map((a) => a[0])) + p, Math.max(...q.map((a) => a[1])) + p];
  };
  const joinBox = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
  const ring = (c, r, n = 16) => [...Array(n).keys()].map((i) => [c[0] + r * Math.cos(2 * Math.PI * i / n), c[1] + r * Math.sin(2 * Math.PI * i / n), c[2]]);
  // the 6 points where a sphere meets its axes: its projection is the circle through them, so their box holds the sphere
  const ballPts = (c, r) => [[c[0] - r, c[1], c[2]], [c[0] + r, c[1], c[2]], [c[0], c[1] - r, c[2]], [c[0], c[1] + r, c[2]], [c[0], c[1], c[2] - r], [c[0], c[1], c[2] + r]];
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const cV = col(K.pink, 'V'), cR = col(K.lav, 'r'), cD = col(K.gold, 'd'), cX = col(K.teal, 'x'), cA = col(K.peri, '\\alpha');
  const cB = (i) => col(K.peri, `B_${i}`);
  const V43 = `\\tfrac43 \\pi ${cR}^3`;
  // the card's name does not wrap: where it would stick out of a narrow card, it leads the text instead
  const cardOf = (ctx, name, text, o = {}) => {
    const u = ctx.uiScale, width = ctx.narrow ? 360 : 560;
    const w = Math.min(width * u, ctx.size.w - ctx.insets.left - ctx.insets.right - 16 * u);
    if (W.measure(name, { size: 15 * u }).w > w - 36 * u) { text = `${name}. ${text}`; name = ''; }
    return CH10.card(ctx.scene, { name, text }, Object.assign({ place: 'bottom', width }, o));
  };
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 18 : 23, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o));
  // a gray counter just above the caption band, and lines at the top of the stage
  const counterAt = (ctx, above = 0) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale - above];
  const counterIns = (ctx, above = 0) => ({ bottom: Math.round(30 * ctx.uiScale + above) });
  const topAt = (ctx, k = 0) => [centerX(ctx), ctx.insets.top + (16 + 24 * k) * ctx.uiScale];
  const topIns = (ctx, rows = 1) => ({ top: Math.round((8 + 24 * rows) * ctx.uiScale) });
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const sayNow = (ctx, l, t) => { try { ctx.say(l, t); } catch (e) { /* moved on */ } };
  // a value that eases from its current number to `to` (S[key]), redrawing as it goes
  const ease = (ctx, key, to, runTime = 1) => {
    let a0 = null;
    const an = new E.Anim({ runTime }, {
      begin: () => { a0 = S[key]; },
      update: (t) => { S[key] = a0 + (to - a0) * t; ctx.scene.requestRender(); },
      finish: () => { S[key] = to; ctx.scene.requestRender(); },
    });
    an.scene = ctx.scene;
    return an;
  };
  // a gray line at the top of the stage, its font made smaller until it fits the stage's width
  const noteAt = (ctx, s, k = 0, color = K.muted) => {
    const u = ctx.uiScale, room = ctx.size.w - 16 * u;
    let size = ctx.narrow ? 12 : 14;
    while (size > 9 && W.measure(s, { size: size * u }).w > room) size -= 0.5;
    return T(s, topAt(ctx, k), { size, color });
  };
  const num = (v) => CH10.num(v, { dp: 2 });
  // a dark halo around a label's text, so an edge or a fill behind it does not cross it
  const halo = (lab) => {
    const L = lab.label, set = (el) => { el.style.textShadow = '0 0 5px #000, 0 0 3px #000, 0 0 1px #000'; return el; };
    if (L.el) set(L.el);
    const make = L.createEl.bind(L);
    L.createEl = () => set(make());
    return lab;
  };
  // several closed pieces in one SVG path (world units), filled even-odd: the ring between two circles
  class Multi extends E.PathMob {
    constructor(opts = {}) { super([], opts); this.subs = []; }
    worldPts() { return this.subs.flat(); }
    draw() {
      let d = '';
      for (const s of this.subs) { s.forEach((p, i) => { const q = this.toScreen(p); d += (i ? 'L' : 'M') + q[0].toFixed(2) + ' ' + q[1].toFixed(2); }); if (s.length) d += 'Z'; }
      this.el.setAttribute('d', d || 'M0 0');
      this.applyStyle(this.el);
      this.el.setAttribute('fill-rule', 'evenodd');
    }
  }
  const circ2 = (c, r, n = 72) => [...Array(n).keys()].map((i) => [c[0] + r * Math.cos(2 * Math.PI * i / n), c[1] + r * Math.sin(2 * Math.PI * i / n)]);
  const lab2 = (tex, at, color, size = 20) => new E.Label(tex, { at, size, color, z: 12 });

  // ================================================================== the ball of string (a stand-in), the hook
  const BL = FIG.BALL;
  const standIn = (ctx) => noteAt(ctx, ctx.narrow ? 'Standing in for a photo of Luke Roberts and his ball' : 'Standing in for a photograph of Luke Roberts and his ball of string');
  const ballBox = (sp) => boxOf(sp, ballPts([0, 0, 0], BL.r), 1.2);
  // the ball, a white diameter labeled 3 ft and the stand-in line
  function ballOf(ctx) {
    const sp = newSpace(ctx, { pitch: 16 });
    S.ball = sp.sphere({ c: [0, 0, 0], r: BL.r });
    S.diam = sp.seg([-BL.r, 0, 0], [BL.r, 0, 0], { color: K.text, width: 2 });
    S.diamLab = halo(sp.label([0, 0, 0], '3\\text{ ft}', { color: K.text, size: 19, dir: 90, gap: 20 }));
    return sp;
  }

  beat('ball', {
    learn: 'At 81, Luke Roberts began collecting string. He wound all of it into one ball, 3 feet across.',
    teach: 'A ball of string, after a photograph.',
    ask: 'What did Luke Roberts make with the string he collected?',
    answer: 'One big ball of string, 3 feet across (its diameter).',
  }, async (ctx) => {
    reset();
    ctx.say();
    const sp = ballOf(ctx);
    S.note = standIn(ctx);
    camNow(ctx, ballBox(sp), topIns(ctx, 2));
    await ctx.play(S.ball.show({ runTime: 1.1 }));
    await ctx.play(AnimGroup([S.diam.show({ runTime: 0.5 }), S.diamLab.show({ runTime: 0.5 }), FadeIn(S.note, { runTime: 0.5 })]));
  });

  const WEIGHT_OPTS = [{ id: 'l70', text: 'About 70 pounds' }, { id: 'l730', text: 'About 730 pounds' }, { id: 'l7300', text: 'About 7,300 pounds' }];
  const PER_INCH = '1 cubic inch of string weighs 0.03 lb';
  beat('weight-q', {
    learn: 'Each cubic inch of string weighs 0.03 pound. About how heavy is the whole ball? Tap one of the three boxes below.',
    teach: 'Tap one of the three weight boxes below.',
    ask: 'Each cubic inch of string weighs 0.03 pound. About how heavy is a ball of string 3 feet across: about 70, 730 or 7,300 pounds?',
    answer: 'Held until the end: about 730 pounds (733). The ball holds 4.5π ≈ 14.1 cubic feet, about 24,429 cubic inches, at 0.03 pound each.',
  }, async (ctx) => {
    ctx.say();
    S.per = noteAt(ctx, PER_INCH, 1, K.light);
    const w = (S.opts = options(ctx, WEIGHT_OPTS));
    await ctx.play(AnimGroup([FadeIn(S.per, { runTime: 0.5 }), cam(ctx, ballBox(S.sp), ins(topIns(ctx, 2), { bottom: w.inset().bottom }), 0.6)]));
    await ctx.play(w.show());
    S.weightGuess = await ctx.ask(w, { default: 'l730' });
    ctx.say('Your guess is saved; we’ll return to it at the end. To weigh the ball we need its volume, the space it takes up.', 'Guess saved; we return to it at the end.');
    await ctx.play(AnimGroup([w.hide(), cam(ctx, ballBox(S.sp), topIns(ctx, 2), 0.8)]));
    S.opts = null;
    await ctx.play(S.ball.flash());
  });

  // ================================================================== the sphere: every point one distance from O
  const SP = FIG.SPH;
  // the cutting plane's patch: a smaller one on a phone, so the sphere it cuts can fill the narrow stage's width
  const PATCH_N = { x: [-2, 2], y: [-2, 2] };
  const patchOf = (ctx) => (ctx.narrow ? PATCH_N : SP.patch);
  const sphBox = (sp) => boxOf(sp, ballPts([0, 0, 0], SP.r), 0.6);
  // the sphere and its cutting plane (the patch's corners at the slice's height)
  const sliceBox = (ctx, sp) => {
    const P = patchOf(ctx);
    return boxOf(sp, [...ballPts([0, 0, 0], SP.r), ...P.x.flatMap((a) => P.y.map((b) => [a, b, SP.d]))], ctx.narrow ? 0.2 : 0.6);
  };
  beat('sphere-pts', {
    learn: 'Pick a point O and one length. Mark every point in space that far from O: together they make a round surface.',
    teach: 'Every point one fixed distance from O.',
    ask: 'What shape do all the points in space at one fixed distance from a point O make?',
    answer: 'A round surface around O, like the skin of a ball: a sphere. (In a plane the same rule gives a circle.)',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.O = sp.point([0, 0, 0], { name: 'O', dir: 200, size: 4 });
    S.k = 0;
    const at = () => SP.pts[Math.max(0, Math.min(SP.n - 1, Math.round(S.k)))];
    S.sweep = sp.seg([0, 0, 0], at, { color: K.lav, width: 2.5 });
    // the points, white in front and gray behind, each put down as the sweeping radius reaches it
    const w = sp.view().toViewer();
    S.dots = SP.pts.map((p) => {
      const d = new E.Dot([0, 0], { r: 2.6, style: { fill: v3.dot(p, w) >= 0 ? K.text : K.muted, stroke: 'none', width: 0 }, z: 8 });
      d.addUpdater((m) => { m.p = sp.view().project(p); });
      return d;
    });
    camNow(ctx, sphBox(sp));
    await ctx.play(S.O.show({ runTime: 0.4 }));
    await ctx.play(S.sweep.show({ runTime: 0.5 }));
    const drop = new E.Anim({ runTime: 3.2, rateFunc: E.rate.linear }, {
      update: (t) => { S.k = t * (SP.n - 1); S.dots.forEach((d, i) => { if (i <= S.k && !d.scene) ctx.scene.add(d); }); ctx.scene.requestRender(); },
      finish: () => { S.k = SP.n - 1; for (const d of S.dots) if (!d.scene) ctx.scene.add(d); ctx.scene.requestRender(); },
    });
    drop.scene = ctx.scene;
    await ctx.play(drop);
    S.sph = sp.sphere({ c: [0, 0, 0], r: SP.r, fill: K.pink, fillOpacity: 0 });
    await ctx.play(AnimGroup([S.sph.show({ runTime: 1.2 }), S.sweep.hide({ runTime: 0.6 })]));
  });

  const SPHERE_TEXT = `A sphere is the set of every point in space whose distance from one point, its center, is one fixed length, its radius $${cR}$.`;
  beat('sphere-def', {
    learn: 'That surface is a sphere: O is its center and the fixed length is its radius $r$. Its volume is the space inside it.',
    teach: 'Sphere: center O, radius $r$.',
    ask: 'What is a sphere, and what are its center and radius?',
    answer: 'All the points in space at one fixed distance from one point. That point is the center, the distance is the radius r. The volume of a sphere means the space inside it.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.rad = sp.seg([0, 0, 0], SP.r0, { color: K.lav, width: 2.5 });
    S.radLab = halo(sp.label(v3.scale(SP.r0, 0.55), 'r', { color: K.lav, size: 20, dir: 120, gap: 8 }));
    await ctx.play(AnimGroup([fadeOf(S.dots, 0.8), S.rad.show({ runTime: 0.6 }), S.radLab.show({ runTime: 0.5 })]));
    const c = (S.card = cardOf(ctx, 'Sphere (definition)', SPHERE_TEXT));
    await ctx.play(cam(ctx, sphBox(sp), c.inset(), 0.8));
    await ctx.play(c.show());
  });

  beat('vol-need', {
    learn: 'How much does a sphere hold? It has no flat base, so ${V = B h}$ can’t help. Like a circle’s area, its volume depends only on $r$.',
    teach: 'Goal: the sphere’s volume.',
    ask: 'Why can’t V = Bh give the volume of a sphere, and what does the volume depend on?',
    answer: 'A sphere has no flat base and no height in the sense of a prism. Its size is set by its radius alone, as a circle’s area is, so its volume must be some formula in r.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.card) { await ctx.play(S.card.hide()); S.card = null; }
    S.vq = halo(sp.label([SP.r * SP.u[0], SP.r * SP.u[1], 0], `${cV} = \\,?`, { color: K.muted, size: 22, dir: 0, gap: 24 }));
    await ctx.play(cam(ctx, boxOf(sp, [...ballPts([0, 0, 0], SP.r), v3.scale(SP.u, SP.r + 2.6)], 0.6), null, 0.8));
    await ctx.play(S.vq.show({ runTime: 0.5 }));
    await ctx.play(E.Transform(S.sph.fills[0], { fillOpacity: 0.12 }, { runTime: 0.6 }));
  });

  beat('cav-idea', {
    learn: 'Cavalieri’s Principle: equal cross sections at every height, equal volumes. Can a solid we can measure match the sphere slice for slice?',
    teach: 'Idea: match its cross sections.',
    ask: 'How could Cavalieri’s Principle help find the volume of a sphere?',
    answer: 'If we find a solid whose volume we know and whose cross sections have the same areas as the sphere’s at every height, the two have equal volumes.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(AnimGroup([S.vq.hide({ runTime: 0.4 }), S.rad.hide({ runTime: 0.4 }), S.radLab.hide({ runTime: 0.4 }), E.Transform(S.sph.fills[0], { fillOpacity: 0 }, { runTime: 0.4 })]));
    S.sl = sp.slicer({ solids: [S.sph], z: 1.6, patch: patchOf(ctx) });
    await ctx.play(cam(ctx, sliceBox(ctx, sp), null, 0.8));
    await ctx.play(S.sl.show({ runTime: 0.8 }));
    await ctx.play(S.sl.toZ(-1.4, { runTime: 1.6 }));
    await ctx.play(S.sl.toZ(SP.d, { runTime: 1.2 }));
  });

  // ================================================================== one slice: its radius x and its area
  const M3 = [0, 0, SP.d];
  beat('slice', {
    learn: 'So first look at one slice. A plane a distance $d$ above O cuts the sphere in a circle. Call that circle’s radius $x$.',
    teach: 'A slice $d$ above O: a circle of radius $x$.',
    ask: 'A plane a distance d above the center O cuts the sphere. What is the cross section, and what do we call its radius?',
    answer: 'A circle, whose center lies straight above O; its radius is called x. Together with d and the radius r it makes a right triangle.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.dSeg = sp.seg([0, 0, 0], M3, { color: K.gold, width: 3 });
    S.xSeg = sp.seg(M3, SP.rim, { color: K.teal, width: 3 });
    S.rSeg = sp.seg(SP.rim, [0, 0, 0], { color: K.lav, width: 3 });
    S.mark = sp.right(M3, [0, 0, -1], SP.u, { size: 0.26, color: K.text });
    S.dLab = halo(sp.label([0, 0, SP.d / 2], 'd', { color: K.gold, size: 20, dir: 180, gap: 8 }));
    // x sits just above the slice, clear of its teal fill: lifted over the circle's far edge
    S.xLab = halo(sp.label(v3.add(v3.lerp(M3, SP.rim, 0.55), [0, 0, 0.5]), 'x', { color: K.teal, size: 20, dir: 90, gap: 4 }));
    S.rLab = halo(sp.label(v3.lerp(SP.rim, [0, 0, 0], 0.5), 'r', { color: K.lav, size: 20, dir: -40, gap: 8 }));
    S.Mdot = sp.point(M3, { size: 3.5 });
    await ctx.play(AnimGroup([S.dSeg.show({ runTime: 0.7 }), S.dLab.show({ runTime: 0.5 }), S.Mdot.show({ runTime: 0.3 })]));
    await ctx.play(AnimGroup([S.xSeg.show({ runTime: 0.7 }), S.xLab.show({ runTime: 0.5 }), S.mark.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.rSeg.show({ runTime: 0.7 }), S.rLab.show({ runTime: 0.5 })]));
  });

  const X_OPTS = [{ id: 'root', text: '\\sqrt{r^2 - d^2}', tex: true }, { id: 'diff', text: 'r - d', tex: true }, { id: 'sum', text: '\\sqrt{r^2 + d^2}', tex: true }];
  const X_SAY = {
    root: 'Yes. $d$, $x$ and $r$ make a right triangle with hypotenuse $r$, so ${x^2 + d^2 = r^2}$ and ${x^2 = r^2 - d^2}$.',
    diff: 'Sides of a right triangle don’t subtract like that. The Pythagorean Theorem gives ${x^2 + d^2 = r^2}$, so ${x = \\sqrt{r^2 - d^2}}$.',
    sum: '$r$ is the hypotenuse, the longest side, so $x$ is shorter than $r$. ${x^2 + d^2 = r^2}$, so ${x = \\sqrt{r^2 - d^2}}$.',
  };
  const eqsHere = (ctx, o = {}) => eqsOf(ctx, Object.assign({}, o));
  beat('x-q', {
    learn: '$d$ runs straight up and $x$ lies flat in the slice, so they meet at a right angle. How long is $x$? Tap one of the three boxes below.',
    teach: 'Tap one of the three length boxes below.',
    ask: 'In the right triangle with legs d and x and hypotenuse r, how long is x?',
    answer: 'x = √(r² − d²): by the Pythagorean Theorem x² + d² = r², so x² = r² − d². (r − d is a common slip: sides of a right triangle do not subtract.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, X_OPTS));
    await ctx.play(cam(ctx, sliceBox(ctx, sp), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'root' });
    ctx.say(X_SAY[g] || X_SAY.root, '${x^2 = r^2 - d^2}$.');
    await ctx.play(w.reveal('root'));
    const q = (S.eq = eqsHere(ctx));
    await ctx.play(cam(ctx, sliceBox(ctx, sp), ins(q.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(q.add(`${cX}^2 + ${cD}^2 = ${cR}^2`, { id: 'x' }).anim);
    // d squared crosses the equals sign
    await ctx.play(q.replace('x', `${cX}^2 = ${cR}^2 - ${cD}^2`, { runTime: 1.2 }));
  });

  const XSEC = col(K.teal, '\\text{cross section}');
  beat('slice-area', {
    learn: 'The cross section is a circle with radius $x$, so its area is ${\\pi x^2}$. Put ${r^2 - d^2}$ in place of ${x^2}$: ${\\pi (r^2 - d^2)}$.',
    teach: 'Cross section: ${\\pi (r^2 - d^2)}$.',
    ask: 'What is the area of the cross section, in terms of r and d?',
    answer: 'It is a circle of radius x, so its area is πx². Since x² = r² − d², the area is π(r² − d²).',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await ctx.play(cam(ctx, sliceBox(ctx, sp), q.inset(), 0.6));
    await ctx.play(AnimGroup([E.Indicate(S.sl.section(0), { scale: 1.06, runTime: 0.8 }), q.add(`${XSEC} = \\pi ${cX}^2`, { id: 'a' }).anim]));
    // r^2 - d^2 flies down from the line above into the place of x^2
    await ctx.play(q.replace('a', `${XSEC} = \\pi (${cR}^2 - ${cD}^2)`, { extra: [q.line('x')], key: [[`${cX}^2`, null]], runTime: 1.3 }));
  });

  // the ring, drawn flat beside the sphere (to its left on a wide stage, under it on a phone)
  const ringAt = (ctx) => (ctx.narrow ? [0, -5] : [-6.6, 0.4]);
  function ringOf(ctx) {
    const c = ringAt(ctx), R = SP.r, d = SP.d;
    const g = {};
    g.fill = new Multi({ stroke: 'none', width: 0, fill: K.teal, fillOpacity: 0.4, z: 4 });
    g.fill.subs = [circ2(c, R), circ2(c, d)];
    g.outer = E.Poly(circ2(c, R), { closed: true, stroke: K.text, width: 2, z: 6 });
    g.inner = E.Poly(circ2(c, d), { closed: true, stroke: K.text, width: 1.5, z: 6 });
    const a = 40 * FIG.RAD, b = 220 * FIG.RAD;
    g.r = E.Line(c, [c[0] + R * Math.cos(a), c[1] + R * Math.sin(a)], { stroke: K.lav, width: 2.5, z: 7 });
    g.d = E.Line(c, [c[0] + d * Math.cos(b), c[1] + d * Math.sin(b)], { stroke: K.gold, width: 2.5, z: 7 });
    g.rLab = lab2('r', [c[0] + 0.6 * R * Math.cos(a) - 0.25, c[1] + 0.6 * R * Math.sin(a) + 0.3], K.lav);
    g.dLab = lab2('d', [c[0] + 0.55 * d * Math.cos(b) - 0.3, c[1] + 0.55 * d * Math.sin(b) + 0.25], K.gold);
    g.c = new E.Dot(c, { r: 3, z: 8 });
    g.box = [c[0] - R - 0.4, c[1] - R - 0.4, c[0] + R + 0.4, c[1] + R + 0.4];
    g.all = [g.fill, g.outer, g.inner, g.r, g.d, g.rLab, g.dLab, g.c];
    return g;
  }
  beat('ring', {
    learn: 'Multiplied out, it is ${\\pi r^2 - \\pi d^2}$: a circle of radius $r$ with a circle of radius $d$ cut out of its middle. That is a ring’s area.',
    teach: 'The slice’s area is a ring’s area.',
    ask: 'What flat shape has the area πr² − πd²?',
    answer: 'A ring: the part of a circle of radius r left when a circle of radius d with the same center is cut out of it.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq;
    const g = (S.ringG = ringOf(ctx));
    const box = joinBox(sliceBox(ctx, sp), g.box);
    await ctx.play(AnimGroup([q.replace('a', `${XSEC} = \\pi ${cR}^2 - \\pi ${cD}^2`, { runTime: 1.2 }), cam(ctx, box, q.inset(), 1)]));
    await ctx.play(AnimGroup([E.Create(g.outer, { runTime: 0.7 }), E.Create(g.r, { runTime: 0.6 }), FadeIn(g.c, { runTime: 0.3 }), E.Write(g.rLab, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([E.Create(g.inner, { runTime: 0.6 }), E.Create(g.d, { runTime: 0.5 }), E.Write(g.dLab, { runTime: 0.4 })]));
    await ctx.play(FadeIn(g.fill, { runTime: 0.6 }));
    await ctx.play(AnimGroup([E.Indicate(g.fill, { scale: 1.05, runTime: 0.8 }), E.Indicate(S.sl.section(0), { scale: 1.06, runTime: 0.8 })]));
  });

  // ================================================================== the twin: the sphere and a cylinder with two cones carved out
  const TW = FIG.TWIN;
  const twinPts = () => [...[TW.patch.x[0], TW.patch.x[1]].flatMap((a) => [TW.patch.y[0], TW.patch.y[1]].flatMap((b) => [[a, b, 0], [a, b, TW.h]])), [TW.sc[0], 0, TW.h + 0.3]];
  const twinBox = (sp) => boxOf(sp, twinPts(), 0.3);
  const TWIN_OPTS = [{ id: 'carved', text: 'A cylinder with two cones carved out' }, { id: 'cone', text: 'A single cone' }, { id: 'cyl', text: 'A plain cylinder' }];
  const TWIN_SAY = {
    carved: 'Yes, as in the hourglass. The cylinder has the sphere’s radius $r$ and its height $2r$, so one plane cuts both at one level.',
    cone: 'A cone’s slices are whole circles, with no hole. Carve two cones out of a cylinder of radius $r$ and height $2r$: its slices are rings.',
    cyl: 'A plain cylinder’s slices are whole circles of radius $r$. Carve two cones out of it, meeting at its center, and its slices become rings.',
  };
  // the twin world: the floor, the sphere resting on it and the carved cylinder beside it
  function twinOf(ctx) {
    const sp = newSpace(ctx);
    S.c = TW.c0;
    S.floor = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: TW.patch.x, b: TW.patch.y }, { fillOpacity: 0.05 });
    S.tsph = sp.sphere({ c: TW.sc, r: TW.r, fill: K.pink, fillOpacity: 0 });
    S.cv = sp.carve({ c: TW.cc, r: TW.r, h: TW.h, solidOpacity: 0.12 });
    S.tsl = sp.slicer({ solids: [S.tsph, S.cv], z: S.c, patch: TW.patch });
    // the sizes: each solid's radius r (lavender), a gray dashed line level with both tops, and the shared height 2r beside the cylinder
    const top = (c) => [c[0], c[1], TW.h];
    S.tR1 = sp.seg(TW.sc, v3.add(TW.sc, v3.scale(SP.u, TW.r)), { color: K.lav, width: 2.5 });
    S.tR1Lab = halo(sp.label(v3.add(TW.sc, v3.scale(SP.u, TW.r * 0.5)), 'r', { color: K.lav, size: 19, dir: 90, gap: 6 }));
    S.tR2 = sp.seg(top(TW.cc), v3.add(top(TW.cc), v3.scale(SP.u, TW.r)), { color: K.lav, width: 2.5 });
    // its label lifted over the top's far rim, so the rim does not cross it
    S.tR2Lab = halo(sp.label(v3.add(top(TW.cc), v3.add(v3.scale(SP.u, TW.r * 0.5), [0, 0, 0.6])), 'r', { color: K.lav, size: 19, dir: 90, gap: 2 }));
    S.tTop = sp.seg(top(TW.sc), v3.add(top(TW.cc), v3.scale(SP.u, -TW.r)), { color: K.muted, width: 1.5, dash: '6 5' });
    const hx = v3.add(TW.cc, v3.scale(SP.u, TW.r + 0.5));
    S.tH = sp.seg(hx, v3.add(hx, [0, 0, TW.h]), { color: K.muted, width: 1.5 });
    S.tHLab = halo(sp.label(v3.add(hx, [0, 0, TW.h / 2]), `2${cR}`, { color: K.text, size: 19, dir: 0, gap: 8 }));
    return sp;
  }
  beat('twin-q', {
    learn: 'Which solid, cut at a distance $d$ from its middle, has a slice like this ring, between radii $r$ and $d$? Tap one of the three boxes below.',
    teach: 'Tap one of the three solid boxes below.',
    ask: 'Which solid, cut at a distance d from its middle, has a cross section shaped like a ring between radii r and d?',
    answer: 'A cylinder of radius r and height 2r with two cones carved out, each with one of its bases for a base and both vertices at its center. (A plain cylinder or a cone has whole circles for slices.)',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, q = S.eq, g = S.ringG;
    const w = (S.opts = options(ctx, TWIN_OPTS));
    S.ringQ = lab2('?', [g.box[2] + 0.3, g.box[3] - 0.3], K.muted, 26);
    await ctx.play(AnimGroup([q.clear(), fadeOf([S.dSeg.mobs, S.xSeg.mobs, S.rSeg.mobs, S.mark.mobs, S.dLab.mobs, S.xLab.mobs, S.rLab.mobs, S.Mdot.mobs], 0.5),
      cam(ctx, joinBox(sliceBox(ctx, sp), g.box), { bottom: w.inset().bottom }, 0.6)]));
    S.eq = null;
    const old = ctx.scene.mobs.slice();
    await ctx.play(AnimGroup([w.show(), E.Write(S.ringQ, { runTime: 0.5 })]));
    const pick = await ctx.ask(w, { default: 'carved' });
    ctx.say(TWIN_SAY[pick] || TWIN_SAY.carved, 'A cylinder with two cones carved out.');
    await ctx.play(w.reveal('carved'));
    // the new picture: the sphere and the carved cylinder side by side on one floor
    await ctx.play(fadeOf([old, S.ringQ], 0.6));
    const tw = twinOf(ctx);
    await ctx.play(cam(ctx, twinBox(tw), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(S.floor.show({ runTime: 0.5 }));
    await ctx.play(AnimGroup([S.tsph.show({ runTime: 1 }), S.cv.show({ runTime: 1.2 })]));
    await ctx.play(AnimGroup([S.tR1.show({ runTime: 0.5 }), S.tR1Lab.show({ runTime: 0.5 }), S.tR2.show({ runTime: 0.5 }), S.tR2Lab.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.tTop.show({ runTime: 0.7 }), S.tH.show({ runTime: 0.6 }), S.tHLab.show({ runTime: 0.5 })]));
  });

  // ================================================================== one plane through both: drag it
  const LOW = 1, HIGH = 3;
  const cutText = (s) => `near the bottom: ${s.lo ? 'seen' : 'not yet'}  ·  near the top: ${s.hi ? 'seen' : 'not yet'}`;
  const twinRows = () => [
    { id: 's', tex: col(K.teal, '\\text{sphere’s slice}'), value: () => TW.sphereArea(S.c), dp: 2 },
    { id: 'c', tex: col(K.teal, '\\text{ring}'), value: () => TW.carvedArea(S.c), dp: 2 },
    { id: 'd', tex: cD, value: () => TW.d(S.c), dp: 2 },
  ];
  const X1 = TW.patch.x[1];
  beat('twin', {
    learn: 'Drag the white dot on the plane’s right edge to move the plane near the bottom, then near the top. Compare the two slices.',
    teach: 'Drag the white dot on the plane’s edge.',
    ask: 'One plane cuts the sphere and the carved cylinder at the same height. How do the areas of the two cross sections compare as the plane moves?',
    answer: 'They are always equal: both are π(r² − d²), where d is the plane’s distance from the middle (9.42 at d = 1, 12.57 in the middle, 6.41 at d = 1.4).',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp, n = ctx.narrow;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    S.ro = CH10.readout(ctx.scene, twinRows(), { place: 'top', size: n ? 14 : 18 });
    const st = { lo: !!ctx.store.lo, hi: !!ctx.store.hi };
    S.counter = T(cutText(st), counterAt(ctx), { size: n ? 13 : 15, color: K.muted });
    camNow(ctx, twinBox(sp), ins(S.ro.inset(), counterIns(ctx)));
    // one plane through both solids, with their two cross sections
    await ctx.play(S.tsl.show({ runTime: 0.8 }));
    const tr = sp.track.segment([X1, 0, TW.lo], [X1, 0, TW.hi]);
    for (const [id, c] of Object.entries(TW.spots)) sp.spot(id, [X1, 0, c]);
    const cOf = (p) => TW.lo + (TW.hi - TW.lo) * tr.param(p);
    const h = (S.handle = CH10.handle(ctx.scene, sp.view().project([X1, 0, S.c]), { id: 'cut', label: '', project: tr, valueText: () => `plane at height ${num(S.c)}` }));
    h.on('change', (v) => { S.c = cOf(v.p); S.tsl.setZ(S.c); ctx.scene.requestRender(); });
    const DONE_SAY = ['At every height the two slices have equal areas. As the sphere’s slice shrinks toward its top or bottom, the ring’s hole grows.', 'Equal slices at every height.'];
    const done = () => !!(ctx.store.lo && ctx.store.hi);
    h.on('release', () => {
      if (S.c <= LOW + 1e-6) ctx.store.lo = true;
      if (S.c >= HIGH - 1e-6) ctx.store.hi = true;
      ctx.store.c = S.c;
      S.counter.setContent(cutText(ctx.store));
      if (done()) sayNow(ctx, ...DONE_SAY);
      ctx.poke();
    });
    if (ctx.rebuilding) {
      S.c = ctx.store.c != null ? ctx.store.c : TW.spots.high;
      h.setDraft(sp.view().project([X1, 0, S.c]));
      S.c = ctx.store.c != null ? ctx.store.c : TW.spots.high; // setDraft fires 'change' with the projected point; keep the stored height exact
      S.tsl.setZ(S.c);
      S.counter.setContent(cutText({ lo: true, hi: true }));
      S.ro.show().finish();
      h.lock();
      ctx.say(...DONE_SAY);
      return;
    }
    await ctx.play(AnimGroup([S.ro.show(), h.show(), FadeIn(S.counter, { runTime: 0.4 })]));
    await ctx.explore({ done });
    h.lock();
    await moveOn(ctx);
  });

  // ================================================================== why the hole's radius is d; Cavalieri's Principle
  const MID = [TW.cc[0], 0, TW.h / 2];
  // the carved cylinder alone (its 8 extreme points, with room for its height mark on the right and the cone's r on the left)
  const cylBox = (sp) => boxOf(sp, [...[0, TW.h].flatMap((z) => ballPts([TW.cc[0], 0, z], TW.r).filter((p) => p[2] === z)),
    v3.add(TW.cc, v3.scale(SP.u, TW.r + 1.3)), v3.add(TW.cc, v3.scale(SP.u, -(TW.r + 1.3)))], 0.4);
  beat('hole-d', {
    learn: 'Why is the hole’s radius $d$? Each carved cone is as tall as its radius: $r$ and $r$. So a level $d$ from its vertex, its radius is $d$.',
    teach: 'Each cone: height $r$, radius $r$.',
    ask: 'Why does the ring in the carved cylinder have inner radius d, at a distance d from the center?',
    answer: 'Each carved cone has radius r and height r (half of 2r), so its side climbs at 45°: at a distance d from the center, its radius is d.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.handle) { await ctx.play(AnimGroup([S.handle.hide(), fadeOf(S.counter, 0.4)])); }
    // the sphere and its slice step back while the camera closes in on the carved cylinder
    await ctx.play(AnimGroup([S.tsph.hide({ runTime: 0.5 }), fadeOf([S.tsl.section(0), S.tR1.mobs, S.tR1Lab.mobs, S.tTop.mobs], 0.5),
      cam(ctx, cylBox(sp), S.ro ? S.ro.inset() : null, 0.8)]));
    await ctx.play(AnimGroup([ease(ctx, 'c', TW.cHole, 0.8), S.tsl.toZ(TW.cHole, { runTime: 0.8 })]));
    const d = TW.cHole - TW.h / 2, lvl = v3.add(MID, [0, 0, d]);
    // the cone's side, thick white dashes over its edge: it climbs one across for one up
    S.slant = sp.seg(MID, v3.add([TW.cc[0], 0, TW.h], v3.scale(SP.u, TW.r)), { color: K.text, width: 3.5, dash: '9 6' });
    // the top cone's height r, marked up the cylinder's left wall (from the middle to the top) so the axis is free for d
    const wall = v3.add(TW.cc, v3.scale(SP.u, -TW.r));
    S.coneH = sp.seg(v3.add(wall, [0, 0, TW.h / 2]), v3.add(wall, [0, 0, TW.h]), { color: K.lav, width: 3 });
    S.coneHLab = halo(sp.label(v3.add(wall, [0, 0, TW.h * 0.75]), 'r', { color: K.lav, size: 19, dir: 180, gap: 10 }));
    S.hUp = sp.seg(MID, lvl, { color: K.gold, width: 3 });
    S.hAcross = sp.seg(lvl, v3.add(lvl, v3.scale(SP.u, d)), { color: K.gold, width: 3 });
    // the up d left of the axis, below the ring; the across d just under its segment, in the hole: both off the teal ring
    S.hUpLab = halo(sp.label(v3.add(MID, [0, 0, 0.25]), 'd', { color: K.gold, size: 19, dir: 180, gap: 10 }));
    S.hAcLab = halo(sp.label(v3.add(lvl, v3.scale(SP.u, d / 2)), 'd', { color: K.gold, size: 19, dir: -90, gap: 3 }));
    await ctx.play(AnimGroup([S.coneH.show({ runTime: 0.6 }), S.coneHLab.show({ runTime: 0.5 }), E.Indicate(S.tR2Lab.label, { scale: 1.3, runTime: 0.8 })]));
    await ctx.play(S.slant.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([S.hUp.show({ runTime: 0.5 }), S.hUpLab.show({ runTime: 0.4 })]));
    await ctx.play(AnimGroup([S.hAcross.show({ runTime: 0.5 }), S.hAcLab.show({ runTime: 0.4 })]));
    await ctx.play(E.Indicate(S.tsl.section(1), { scale: 1.05, runTime: 0.8 }));
  });

  beat('cav-apply', {
    learn: 'Every level plane cuts the two solids in equal areas. By Cavalieri’s Principle, the sphere and the carved solid have equal volumes.',
    teach: 'Equal slices, so equal volumes.',
    ask: 'What does Cavalieri’s Principle let us conclude about the sphere and the carved cylinder?',
    answer: 'Every plane parallel to the floor cuts them in cross sections of equal area, π(r² − d²), so the two solids have equal volumes.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    // the marks leave; the camera steps back to both solids, and the sphere and its slice return
    await ctx.play(AnimGroup([fadeOf([S.slant.mobs, S.coneH.mobs, S.coneHLab.mobs, S.hUp.mobs, S.hAcross.mobs, S.hUpLab.mobs, S.hAcLab.mobs], 0.4),
      cam(ctx, twinBox(sp), S.ro ? S.ro.inset() : null, 0.8)]));
    await ctx.play(AnimGroup([S.tsph.show({ runTime: 0.7 }), FadeIn(S.tsl.section(0), { runTime: 0.5 }), S.tR1.show({ runTime: 0.5 }), S.tR1Lab.show({ runTime: 0.5 }), S.tTop.show({ runTime: 0.5 })]));
    for (const z of [0.7, 3.4]) await ctx.play(AnimGroup([ease(ctx, 'c', z, 0.8), S.tsl.toZ(z, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([S.tsph.flash(), S.cv.flash()]));
    if (S.ro) { await ctx.play(S.ro.hide()); S.ro = null; }
    await ctx.play(cam(ctx, twinBox(sp), null, 0.6));
  });

  // ================================================================== the carved solid's volume, so the sphere's
  const CARVED_V = `${cV} = \\pi ${cR}^2 \\cdot 2${cR} - 2 \\cdot \\tfrac13 \\pi ${cR}^2 \\cdot ${cR}`;
  beat('carved-vol', {
    learn: 'By the Cylinder and Cone Volume Theorems, the carved solid holds a cylinder, ${\\pi r^2 \\cdot 2r = 2\\pi r^3}$, minus two cones.',
    teach: 'Cylinder minus two cones.',
    ask: 'What is the volume of the cylinder of radius r and height 2r with two cones carved out, each of radius r and height r?',
    answer: 'The cylinder holds πr² · 2r = 2πr³ (V = πr²h); each cone holds ⅓πr² · r = ⅓πr³ (V = ⅓πr²h). So V = 2πr³ − ⅔πr³ = ⁴⁄₃πr³.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    await ctx.play(S.tsl.hide({ runTime: 0.4 }));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, twinBox(sp), q.inset(), 0.7));
    await ctx.play(AnimGroup([E.Indicate(S.cv.cylinder().lateral(), { scale: 1.04, runTime: 0.8 }), E.Indicate(S.tHLab.label, { scale: 1.3, runTime: 0.8 })]));
    await ctx.play(AnimGroup(S.cv.cones().map((c) => E.Transform(c.lateral(), { fill: K.muted, fillOpacity: 0.35 }, { runTime: 0.8 }))));
    await ctx.play(q.add(CARVED_V, { id: 'v' }).anim);
    // the cylinder's part: r squared times r is r cubed, and its 2 moves to the front
    await ctx.play(q.replace('v', `${cV} = 2\\pi ${cR}^3 - 2 \\cdot \\tfrac13 \\pi ${cR}^2 \\cdot ${cR}`, { runTime: 1.2 }));
  });

  beat('carved-cones', {
    learn: 'Each cone holds ${\\tfrac13 \\pi r^2 \\cdot r = \\tfrac13 \\pi r^3}$, so the two together hold ${\\tfrac23 \\pi r^3}$.',
    teach: 'The two cones: ${\\tfrac23 \\pi r^3}$.',
    ask: 'How much do the two carved cones hold together?',
    answer: 'Each has radius r and height r, so it holds ⅓πr² · r = ⅓πr³ (V = ⅓πr²h); the two hold ⅔πr³. So V = 2πr³ − ⅔πr³.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup(S.cv.cones().map((c) => E.Indicate(c.lateral(), { scale: 1.05, runTime: 0.8 }))));
    await ctx.play(q.replace('v', `${cV} = 2\\pi ${cR}^3 - \\tfrac23 \\pi ${cR}^3`, { runTime: 1.3 }));
  });

  beat('six-thirds', {
    learn: 'To take thirds away from ${2\\pi r^3}$, write it in thirds too: 2 is ${\\tfrac63}$, so ${2\\pi r^3 = \\tfrac63 \\pi r^3}$.',
    teach: 'In thirds: ${2\\pi r^3 = \\tfrac63 \\pi r^3}$.',
    ask: 'How can 2πr³ − ⅔πr³ be worked out?',
    answer: 'Write 2πr³ in thirds: 2 = ⁶⁄₃, so 2πr³ = ⁶⁄₃πr³, and the line reads V = ⁶⁄₃πr³ − ⅔πr³.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('v', `${cV} = \\tfrac63 \\pi ${cR}^3 - \\tfrac23 \\pi ${cR}^3`, { runTime: 1.2 }));
  });

  beat('four-thirds', {
    learn: '${\\tfrac63 - \\tfrac23 = \\tfrac43}$, so the carved solid holds ${\\tfrac43 \\pi r^3}$. By Cavalieri’s Principle, the sphere holds the same.',
    teach: 'So the sphere holds ${\\tfrac43 \\pi r^3}$.',
    ask: 'What is ⁶⁄₃πr³ − ⅔πr³, and why is it the sphere’s volume?',
    answer: '⁶⁄₃πr³ − ⅔πr³ = ⁴⁄₃πr³. By Cavalieri’s Principle the sphere has the carved solid’s volume, so it holds ⁴⁄₃πr³.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('v', `${cV} = ${V43}`, { runTime: 1.3 }));
    await ctx.play(AnimGroup([E.Transform(S.tsph.fills[0], { fillOpacity: 0.3 }, { runTime: 0.9 }), S.tsph.flash()]));
  });

  const VOL_TEXT = `A sphere with radius $${cR}$ has volume \${${cV} = ${V43}}$.`;
  beat('vol-thm', {
    learn: 'This is the Sphere Volume Theorem: a sphere with radius $r$ has volume ${V = \\tfrac43 \\pi r^3}$.',
    teach: 'Sphere Volume Theorem: ${V = \\tfrac43 \\pi r^3}$.',
    ask: 'What does the Sphere Volume Theorem say?',
    answer: 'A sphere with radius r has volume V = ⁴⁄₃πr³. It was found with Cavalieri’s Principle: the sphere has the same cross sections as a cylinder of radius r and height 2r with two cones carved out.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    const c = (S.card = cardOf(ctx, 'Sphere Volume Theorem', VOL_TEXT));
    await ctx.play(cam(ctx, twinBox(S.sp), ins(q.inset(), c.inset()), 0.7));
    await ctx.play(c.show());
  });

  // ================================================================== the surface: tiny "pyramids" to the center
  const TN = FIG.TINY;
  const tinyBox = (sp) => boxOf(sp, ballPts([0, 0, 0], TN.r), 0.6);
  beat('surface-need', {
    learn: 'Now the sphere’s surface area, $\\alpha$: how much material covers it. A curved surface has no flat pieces to measure and add up.',
    teach: 'Goal: the sphere’s surface area $\\alpha$.',
    ask: 'Why is the surface area of a sphere hard to find directly?',
    answer: 'Our area formulas are for flat pieces (polygons, circles). A sphere’s surface is curved everywhere and cannot be cut into flat pieces or flattened without stretching.',
  }, async (ctx) => {
    if (S.card) { await ctx.play(S.card.hide()); S.card = null; }
    await wipe(ctx);
    ctx.say();
    const sp = newSpace(ctx);
    S.ts = sp.sphere({ c: [0, 0, 0], r: TN.r, fill: K.peri, fillOpacity: 0.18 });
    S.aq = halo(sp.label([TN.r * SP.u[0], TN.r * SP.u[1], 0.6], `${cA} = \\,?`, { color: K.muted, size: 22, dir: 0, gap: 24 }));
    camNow(ctx, boxOf(sp, [...ballPts([0, 0, 0], TN.r), v3.scale(SP.u, TN.r + 2.6)], 0.6));
    await ctx.play(S.ts.show({ runTime: 1 }));
    await ctx.play(S.aq.show({ runTime: 0.5 }));
  });

  beat('surface-idea', {
    learn: 'A regular polygon’s area came from triangles meeting at its center. What solids could meet at O, so their volumes use pieces of the surface?',
    teach: 'Idea: pieces that meet at the center O.',
    ask: 'The area of a regular polygon came from triangles that meet at its center. What could play their part for a sphere?',
    answer: 'Solids that meet at the center O: pyramids, each with its vertex at O and its base on the surface. Their volumes would link the volume we know to the area we want.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.tO = sp.point([0, 0, 0], { name: 'O', dir: 200, size: 4 });
    await ctx.play(AnimGroup([S.aq.hide({ runTime: 0.4 }), cam(ctx, tinyBox(sp), null, 0.7)]));
    await ctx.play(S.tO.show({ runTime: 0.4 }));
    await ctx.play(S.tO.flash());
  });

  // the mesh: 6 great circles through the poles (12 meridians) and 5 parallels; their far halves hidden
  function meshOf(sp) {
    const out = [];
    const sph = { c: [0, 0, 0], r: TN.r };
    for (let i = 0; i < 6; i++) { const a = i * 30 * FIG.RAD; out.push(sp.circle3([0, 0, 0], [-Math.sin(a), Math.cos(a), 0], TN.r, { color: K.muted, width: 1, back: 'hide', sphere: sph })); }
    for (const lat of TN.lats) out.push(sp.circle3([0, 0, TN.r * Math.sin(lat * FIG.RAD)], [0, 0, 1], TN.r * Math.cos(lat * FIG.RAD), { color: K.muted, width: 1, back: 'hide', sphere: sph }));
    return out;
  }
  const cellOf = (sp, cell, o = {}) => sp.poly(TN.border(cell), Object.assign({ color: K.peri, width: 1.5, fill: K.peri, fillOpacity: 0.55 }, o));
  const pyrOf = (sp, cell, o = {}) => sp.pyramid(TN.corners(cell), [0, 0, 0], Object.assign({ fill: K.pink, fillOpacity: 0.25, width: 1.5 }, o));
  beat('tiny', {
    learn: 'Split the surface into tiny, nearly flat ‘polygons’; join each one’s corners to O. Each makes a ‘pyramid’ with altitude $r$.',
    teach: 'Tiny ‘pyramids’ with their vertex at O.',
    ask: 'How is the sphere cut into tiny “pyramids”?',
    answer: 'The surface is split into tiny pieces that are nearly polygons; joining the corners of each to the center O makes a “pyramid” with vertex O, whose altitude is (very nearly) the radius r.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    S.mesh = meshOf(sp);
    await ctx.play(LaggedStart(S.mesh.map((m) => m.show({ runTime: 0.6 })), { lagRatio: 0.12 }));
    S.cell = cellOf(sp, TN.main);
    await ctx.play(S.cell.show({ runTime: 0.6 }));
    S.pyr = pyrOf(sp, TN.main);
    await ctx.play(S.pyr.show({ runTime: 0.9 }));
    S.tr = sp.seg([0, 0, 0], TN.center(TN.main), { color: K.lav, width: 2.5 });
    // r at the radius's outer end, just past the cell, where no edge or fill crosses it
    S.trLab = halo(sp.label(TN.center(TN.main), 'r', { color: K.lav, size: 20, dir: 25, gap: 22 }));
    await ctx.play(AnimGroup([S.tr.show({ runTime: 0.6 }), S.trLab.show({ runTime: 0.5 })]));
    S.more = TN.more.map((c) => ({ cell: cellOf(sp, c, { fillOpacity: 0.4, width: 1 }), pyr: pyrOf(sp, c, { hidden: 'hide', fillOpacity: 0.15, width: 1 }) }));
    await ctx.play(LaggedStart(S.more.map((m) => AnimGroup([m.cell.show({ runTime: 0.4 }), m.pyr.show({ runTime: 0.5 })])), { lagRatio: 0.45 }));
  });

  // the box of the main pyramid (O and its cell), to look at it closely
  const mainBox = (sp, p = 0.5) => boxOf(sp, [[0, 0, 0], ...TN.border(TN.main)], p);
  const TINY_OPTS = [{ id: 'third', text: '\\tfrac13 B_1 r', tex: true }, { id: 'whole', text: 'B_1 r', tex: true }, { id: 'half', text: '\\tfrac12 B_1 r', tex: true }];
  const TINY_SAY = {
    third: 'Yes. By the Pyramid Volume Theorem, a pyramid holds a third of its base times its height: ${\\tfrac13 B_1 r}$.',
    whole: '${B_1 r}$ is the prism with that base and height. A pyramid holds a third of it: ${\\tfrac13 B_1 r}$.',
    half: 'A pyramid holds a third, not a half, of the prism with its base and height: ${\\tfrac13 B_1 r}$.',
  };
  beat('tiny-q', {
    learn: 'Look closely at one ‘pyramid’. Its base has area $B_1$ and its altitude is $r$. What is its volume? Tap one of the three boxes below.',
    teach: 'Tap one of the three volume boxes below.',
    ask: 'A tiny “pyramid” has base area B₁ and altitude r. What is its volume?',
    answer: '⅓B₁r, by the Pyramid Volume Theorem (V = ⅓Bh). B₁r would be the prism with the same base and height.',
  }, async (ctx) => {
    ctx.tint([['B', K.peri, 'tex']]);
    ctx.say();
    const sp = S.sp;
    const w = (S.opts = options(ctx, TINY_OPTS));
    await ctx.play(fadeOf(S.more.map((m) => [m.cell.mobs, m.pyr.mobs]), 0.5));
    S.bLab = halo(sp.label(TN.center(TN.main), 'B_1', { color: K.peri, size: 20, dir: -30, gap: 22 }));
    await ctx.play(cam(ctx, mainBox(sp, 0.9), { bottom: w.inset().bottom }, 1));
    await ctx.play(AnimGroup([S.bLab.show({ runTime: 0.5 }), S.cell.flash()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'third' });
    ctx.say(TINY_SAY[g] || TINY_SAY.third, 'Each holds ${\\tfrac13 B r}$.');
    await ctx.play(w.reveal('third'));
    await ctx.play(S.pyr.flash());
  });

  const SUM = `\\tfrac13 ${cB(1)} ${cR} + \\tfrac13 ${cB(2)} ${cR} + \\tfrac13 ${cB(3)} ${cR} + \\cdots`;
  beat('sum', {
    learn: 'Pyramids like it, all the way around, fill the whole sphere. Add up all their volumes: ${\\tfrac13 B_1 r + \\tfrac13 B_2 r + \\tfrac13 B_3 r + \\cdots}$.',
    teach: 'Add up all the pyramids’ volumes.',
    ask: 'The tiny pyramids fill the whole sphere. How do we write the sum of their volumes?',
    answer: '⅓B₁r + ⅓B₂r + ⅓B₃r + ⋯, one term for each pyramid, B₁, B₂, B₃, … being the areas of their bases.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    await ctx.play(S.bLab.hide({ runTime: 0.3 }));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, tinyBox(sp), q.inset(), 1));
    // every cell on the near side fills violet, then the pink of the pyramids' volume fills the ball
    const w = sp.view().toViewer(), used = [TN.main];
    S.cells = TN.all.filter((c) => !used.some((u) => u.join() === c.join()) && v3.dot(TN.center(c), w) > 0.15).map((c) => cellOf(sp, c, { fillOpacity: 0.35, width: 1 }));
    S.vfill = sp.sphere({ c: [0, 0, 0], r: TN.r, fill: K.pink, fillOpacity: 0.22, equator: false, width: 0 });
    await ctx.play(LaggedStart(S.cells.map((c) => c.show({ runTime: 0.3 })), { lagRatio: 0.15 }));
    await ctx.play(S.vfill.show({ runTime: 0.8 }));
    await ctx.play(q.add(SUM, { id: 's' }).anim);
  });

  const SUM_F = `\\tfrac13 (${cB(1)} + ${cB(2)} + ${cB(3)} + \\cdots) ${cR}`;
  beat('sum-factor', {
    learn: 'Every term has ⅓ and $r$ in it, so take them out once and add up the bases: ${\\tfrac13 (B_1 + B_2 + B_3 + \\cdots) r}$.',
    teach: 'Take ⅓ and $r$ out once.',
    ask: 'Every term of the sum has ⅓ and r. How can the sum be written more simply?',
    answer: 'Take the common ⅓ and r out once (the distributive property): ⅓B₁r + ⅓B₂r + ⅓B₃r + ⋯ = ⅓(B₁ + B₂ + B₃ + ⋯)r.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('s', SUM_F, { runTime: 1.4 }));
  });

  beat('sum-alpha', {
    learn: 'The bases cover the whole surface, so they add up to its area: ${B_1 + B_2 + B_3 + \\cdots = \\alpha}$. The sum is ${\\tfrac13 \\alpha r}$.',
    teach: 'The bases make up $\\alpha$: the sum is ${\\tfrac13 \\alpha r}$.',
    ask: 'Why do the pyramids’ volumes add up to ⅓αr?',
    answer: 'The sum is ⅓(B₁ + B₂ + B₃ + ⋯)r, and the bases B₁, B₂, B₃, … together cover the sphere’s surface, whose area is α. So the sum is ⅓αr.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(AnimGroup([S.ts.flash(), ...S.cells.slice(0, 6).map((c) => c.flash())]));
    await ctx.play(q.note(`${cB(1)} + ${cB(2)} + ${cB(3)} + \\cdots = ${cA}`, { id: 'n', near: 's' }).anim);
    // the bases in their brackets fade; alpha flies up from the note
    await ctx.play(q.replace('s', `\\tfrac13 ${cA} ${cR}`, { extra: [q.line('n')], runTime: 1.4 }));
  });

  beat('solve', {
    learn: 'That sum is the volume of the whole sphere, which we know: ${\\tfrac43 \\pi r^3}$. So ${\\tfrac13 \\alpha r = \\tfrac43 \\pi r^3}$.',
    teach: '${\\tfrac13 \\alpha r = \\tfrac43 \\pi r^3}$.',
    ask: 'What equation links the sphere’s surface area α to its volume?',
    answer: '⅓αr = ⁴⁄₃πr³: the pyramids fill the sphere, so the sum of their volumes, ⅓αr, is the sphere’s volume.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.note(`\\text{sphere: } ${cV} = ${V43}`, { id: 'vn', near: 'n' }).anim);
    // the sphere's volume flies in from the note below
    await ctx.play(q.replace('s', `\\tfrac13 ${cA} ${cR} = ${V43}`, { extra: [q.line('vn')], runTime: 1.3 }));
    await ctx.play(S.vfill.flash());
  });

  beat('solve-times3', {
    learn: 'Multiply both sides by 3; equal things times 3 stay equal. The thirds are gone: ${\\alpha r = 4\\pi r^3}$.',
    teach: 'Times 3: ${\\alpha r = 4\\pi r^3}$.',
    ask: 'How do we get rid of the thirds in ⅓αr = ⁴⁄₃πr³?',
    answer: 'Multiply both sides by 3 (the multiplication property of equality): αr = 4πr³.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('s', `${cA} ${cR} = 4\\pi ${cR}^3`, { runTime: 1.2 }));
  });

  beat('solve-alpha', {
    learn: 'Divide both sides by $r$; they stay equal. One $r$ leaves each side: ${\\alpha = 4\\pi r^2}$.',
    teach: 'Divide by $r$: ${\\alpha = 4\\pi r^2}$.',
    ask: 'How do we get α by itself from αr = 4πr³?',
    answer: 'Divide both sides by r (the division property of equality): α = 4πr².',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('s', `${cA} = 4\\pi ${cR}^2`, { runTime: 1.2 }));
    await ctx.play(S.ts.flash());
  });

  beat('confess', {
    learn: 'I have to confess: no straight segment lies on a sphere, so those ‘pyramids’ aren’t really pyramids. This is not a proof.',
    teach: 'Confession: this is not a proof.',
    ask: 'Why is the tiny-pyramid argument not a proof?',
    answer: 'The pieces of the surface are curved: no straight segment lies on a sphere, so they are not polygons, and the solids on them are not pyramids. Each step only approximates, so the argument makes the result believable without proving it.',
  }, async (ctx) => {
    ctx.tint([['B', null]]);
    ctx.say();
    const sp = S.sp;
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await ctx.play(AnimGroup([fadeOf([S.cells.map((c) => c.mobs), S.vfill.mobs], 0.5), S.trLab.hide({ runTime: 0.4 })]));
    // up close: the cell's curved border bulges past the pyramid's straight base edges
    const cb = boxOf(sp, TN.border(TN.main), 0.25);
    await ctx.play(cam(ctx, cb, null, 1.4));
    await ctx.play(S.cell.flash());
    await ctx.play(S.pyr.flash());
  });

  const AREA_TEXT = `A sphere with radius $${cR}$ has surface area \${${cA} = 4\\pi ${cR}^2}$.`;
  beat('area-thm', {
    learn: 'Calculus, a later subject, reaches the same result with no pretend pieces, so it stands: the Sphere Area Theorem, ${\\alpha = 4\\pi r^2}$.',
    teach: 'Sphere Area Theorem: ${\\alpha = 4\\pi r^2}$.',
    ask: 'What does the Sphere Area Theorem say, and how do we know it is true?',
    answer: 'A sphere with radius r has surface area α = 4πr². The tiny-pyramid argument only makes it believable; calculus proves it without approximations.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    const c = (S.card = cardOf(ctx, 'Sphere Area Theorem', AREA_TEXT));
    await ctx.play(AnimGroup([cam(ctx, tinyBox(sp), c.inset(), 1.2), S.trLab.show({ runTime: 0.5 })]));
    await ctx.play(c.show());
  });

  // ================================================================== an example: the sphere of radius 5
  const R5 = FIG.R5;
  const R5_OPTS = [{ id: 'a100', text: '100\\pi', tex: true }, { id: 'a20', text: '20\\pi', tex: true }, { id: 'a500', text: '\\tfrac{500}{3}\\pi', tex: true }];
  const R5_SAY = {
    a100: 'Yes. ${4\\pi \\cdot 5^2 = 4\\pi \\cdot 25 = 100\\pi}$. Its volume is ${\\tfrac43 \\pi \\cdot 5^3 = \\tfrac{500}{3}\\pi}$.',
    a20: '${4\\pi \\cdot 5}$ forgets to square the radius. The surface area is ${4\\pi \\cdot 5^2 = 100\\pi}$.',
    a500: '${\\tfrac{500}{3}\\pi}$ is its volume, ${\\tfrac43 \\pi \\cdot 5^3}$. Its surface area is ${4\\pi \\cdot 5^2 = 100\\pi}$.',
  };
  const R5_U = [Math.cos(35 * FIG.RAD) * SP.u[0], Math.cos(35 * FIG.RAD) * SP.u[1], Math.sin(35 * FIG.RAD)];
  beat('r5-q', {
    learn: 'An example: a sphere with radius $5$. What is its surface area? Tap one of the three boxes below.',
    teach: 'Tap one of the three area boxes below.',
    ask: 'A sphere has radius 5. What is its surface area?',
    answer: '100π: α = 4π · 5² = 4π · 25 = 100π (about 314). Its volume is ⁴⁄₃π · 5³ = ⁵⁰⁰⁄₃π.',
  }, async (ctx) => {
    if (S.card) { await ctx.play(S.card.hide()); S.card = null; }
    await wipe(ctx);
    ctx.tint([['5', K.lav, 'tex']]); // the radius 5 is lavender, like its segment
    ctx.say();
    const sp = newSpace(ctx);
    S.s5 = sp.sphere({ c: [0, 0, 0], r: R5.r });
    S.c5 = sp.point([0, 0, 0], { size: 4 });
    S.r5 = sp.seg([0, 0, 0], v3.scale(R5_U, R5.r), { color: K.lav, width: 2.5 });
    S.r5Lab = halo(sp.label(v3.scale(R5_U, R5.r * 0.55), '5', { color: K.lav, size: 20, dir: 120, gap: 8 }));
    const w = (S.opts = options(ctx, R5_OPTS));
    camNow(ctx, boxOf(sp, ballPts([0, 0, 0], R5.r), 1), { bottom: w.inset().bottom });
    await ctx.play(S.s5.show({ runTime: 1 }));
    await ctx.play(AnimGroup([S.c5.show({ runTime: 0.3 }), S.r5.show({ runTime: 0.6 }), S.r5Lab.show({ runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a100' });
    ctx.say(R5_SAY[g] || R5_SAY.a100, '${4\\pi \\cdot 25 = 100\\pi}$.');
    await ctx.play(w.reveal('a100'));
    const q = (S.eq = eqsOf(ctx));
    await ctx.play(cam(ctx, boxOf(sp, ballPts([0, 0, 0], R5.r), 1), ins(q.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(q.add(`${cA} = 4\\pi \\cdot ${col(K.lav, '5')}^2`, { id: 'a' }).anim);
    await ctx.play(q.replace('a', `${cA} = 100\\pi`, { runTime: 1.2 }));
    await ctx.play(q.note(`${cV} = \\tfrac43 \\pi \\cdot ${col(K.lav, '5')}^3 = \\tfrac{500}{3}\\pi`, { id: 'v', near: 'a' }).anim);
  });

  // ================================================================== your turn: the cone with the sphere's radius and height
  const YT = FIG.YT;
  const ytSc = [YT.sx, 0, YT.r], ytCc = [YT.cx, 0, 0];
  const ytPts = () => [...[YT.patch.x[0], YT.patch.x[1]].flatMap((a) => [YT.patch.y[0], YT.patch.y[1]].flatMap((b) => [[a, b, 0], [a, b, YT.h]])), [YT.cx + YT.r + 1.4, 0, YT.h / 2]];
  const ytBox = (sp) => boxOf(sp, ytPts(), 0.4);
  const YT_OPTS = [{ id: 'half', text: 'The cone holds half as much' }, { id: 'third', text: 'The cone holds a third as much' }, { id: 'same', text: 'They hold the same' }];
  const YT_SAY = {
    half: 'Yes. The cone holds ${\\tfrac13 \\pi r^2 \\cdot 2r = \\tfrac23 \\pi r^3}$ and the sphere ${\\tfrac43 \\pi r^3}$, twice as much.',
    third: 'A third is a cone’s share of a cylinder. This cone holds ${\\tfrac23 \\pi r^3}$ and the sphere ${\\tfrac43 \\pi r^3}$: the cone holds half.',
    same: 'The cone holds ${\\tfrac13 \\pi r^2 \\cdot 2r = \\tfrac23 \\pi r^3}$, the sphere ${\\tfrac43 \\pi r^3}$: twice as much. The cone holds half.',
  };
  beat('your-turn', {
    learn: 'Your turn. This cone has the sphere’s radius $r$ and its height $2r$. How do their volumes compare? Tap one of the three boxes below.',
    teach: 'Tap one of the three comparison boxes.',
    ask: 'A right cone has the same base radius r as a sphere and the same height, 2r. How does the cone’s volume compare with the sphere’s?',
    answer: 'The cone holds half as much: ⅓πr² · 2r = ⅔πr³, and the sphere holds ⁴⁄₃πr³. (“A third” is the cone’s share of the cylinder around it.)',
  }, async (ctx) => {
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    ctx.tint([['5', null]]);
    ctx.say();
    const sp = newSpace(ctx);
    S.yFloor = sp.plane({ origin: [0, 0, 0], u: [1, 0, 0], v: [0, 1, 0], a: YT.patch.x, b: YT.patch.y }, { fillOpacity: 0.05 });
    S.ySph = sp.sphere({ c: ytSc, r: YT.r });
    S.yCone = sp.cone({ c: ytCc, r: YT.r, apex: [YT.cx, 0, YT.h] });
    S.yR1 = sp.seg(ytSc, v3.add(ytSc, v3.scale(SP.u, YT.r)), { color: K.lav, width: 2.5 });
    S.yR1Lab = halo(sp.label(v3.add(ytSc, v3.scale(SP.u, YT.r / 2)), 'r', { color: K.lav, size: 19, dir: 90, gap: 6 }));
    S.yR2 = sp.seg(ytCc, v3.add(ytCc, v3.scale(SP.u, YT.r)), { color: K.lav, width: 2.5 });
    S.yR2Lab = halo(sp.label(v3.add(ytCc, v3.scale(SP.u, YT.r / 2)), 'r', { color: K.lav, size: 19, dir: -90, gap: 8 }));
    // a gray line level with both tops, and the shared height 2r beside the cone
    S.yTop = sp.seg([YT.sx, 0, YT.h], [YT.cx + YT.r + 0.9, 0, YT.h], { color: K.muted, width: 1.5, dash: '6 5' });
    const hx = v3.add(ytCc, v3.scale(SP.u, YT.r + 0.9));
    S.yH = sp.seg(hx, v3.add(hx, [0, 0, YT.h]), { color: K.muted, width: 1.5 });
    S.yHLab = halo(sp.label(v3.add(hx, [0, 0, YT.h / 2]), `2${cR}`, { color: K.text, size: 19, dir: 0, gap: 8 }));
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, ytBox(sp), { bottom: w.inset().bottom });
    await ctx.play(S.yFloor.show({ runTime: 0.5 }));
    await ctx.play(AnimGroup([S.ySph.show({ runTime: 1 }), S.yCone.show({ runTime: 1 })]));
    await ctx.play(AnimGroup([S.yR1.show({ runTime: 0.5 }), S.yR1Lab.show({ runTime: 0.5 }), S.yR2.show({ runTime: 0.5 }), S.yR2Lab.show({ runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.yTop.show({ runTime: 0.7 }), S.yH.show({ runTime: 0.6 }), S.yHLab.show({ runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'half' });
    ctx.say(YT_SAY[g] || YT_SAY.half, 'The cone holds half as much as the sphere.');
    await ctx.play(w.reveal('half'));
    // the same r and the same height 2r, pointed out once more
    await ctx.play(AnimGroup([E.Indicate(S.yR1Lab.label, { scale: 1.3, runTime: 1.5 }), E.Indicate(S.yR2Lab.label, { scale: 1.3, runTime: 1.5 }), E.Indicate(S.yHLab.label, { scale: 1.3, runTime: 1.5 })]));
  });

  beat('your-turn-why', {
    learn: 'The trap: a cone holds a third of the cylinder around it, ${2\\pi r^3}$, not a third of the sphere. Cylinder, sphere and cone stand 3 to 2 to 1.',
    teach: 'Cylinder : sphere : cone = 3 : 2 : 1.',
    ask: 'Why is “a third” a tempting answer, and how do the cylinder, sphere and cone around the same radius and height compare?',
    answer: 'A cone holds a third of the cylinder with its base and height, and that cylinder (radius r, height 2r) holds 2πr³. The cone holds ⅔πr³ and the sphere ⁴⁄₃πr³: cylinder, sphere and cone stand 3 : 2 : 1.',
  }, async (ctx) => {
    ctx.say();
    const sp = S.sp;
    if (S.opts) { await ctx.play(S.opts.hide()); S.opts = null; }
    S.yCyl1 = sp.cylinder({ c: [YT.sx, 0, 0], r: YT.r, h: YT.h, color: K.muted, width: 1.5 });
    S.yCyl2 = sp.cylinder({ c: ytCc, r: YT.r, h: YT.h, color: K.muted, width: 1.5 });
    const q = (S.eq = eqsOf(ctx, { maxNarrow: 4 })); // all three volumes and the ratio stay on a phone too
    await ctx.play(AnimGroup([fadeOf([S.yTop.mobs], 0.4), cam(ctx, ytBox(sp), q.inset(), 0.7)]));
    await ctx.play(AnimGroup([S.yCyl1.show({ runTime: 1 }), S.yCyl2.show({ runTime: 1 })]));
    await ctx.play(q.add(`\\text{cone: } \\tfrac13 \\pi ${cR}^2 \\cdot 2${cR}`, { id: 'c' }).anim);
    await ctx.play(q.replace('c', `\\text{cone: } \\tfrac23 \\pi ${cR}^3`, { runTime: 1.2 }));
    await ctx.play(q.add(`\\text{sphere: } ${V43}`, { id: 's' }).anim);
    await ctx.play(q.add(`\\text{cylinder: } \\pi ${cR}^2 \\cdot 2${cR} = 2\\pi ${cR}^3`, { id: 'y' }).anim);
    await ctx.play(q.note('\\text{cylinder : sphere : cone} = 3 : 2 : 1', { id: 'n', near: 'y' }).anim);
  });

  // ================================================================== back to the ball (hook resolved)
  const BALL_R = [BL.r * Math.cos(35 * FIG.RAD) * SP.u[0], BL.r * Math.cos(35 * FIG.RAD) * SP.u[1], BL.r * Math.sin(35 * FIG.RAD)];
  const FT3 = '\\text{ ft}^3';
  beat('resolve', {
    learn: 'Back to the ball of string. Its radius is $1.5$ feet, so ${V = \\tfrac43 \\pi (1.5)^3}$. First, ${(1.5)^3 = 1.5 \\cdot 1.5 \\cdot 1.5 = 3.375}$.',
    teach: '${(1.5)^3 = 3.375}$.',
    ask: 'The ball of string is 3 feet across. What is its radius, and what is the radius cubed?',
    answer: 'Its radius is half of 3 feet, 1.5 feet, so V = ⁴⁄₃π(1.5)³, and (1.5)³ = 1.5 · 1.5 · 1.5 = 3.375.',
  }, async (ctx) => {
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx);
    ctx.tint([['1.5', K.lav, 'tex']]); // the radius 1.5 is lavender, like its segment
    ctx.say();
    const sp = ballOf(ctx);
    const w = (S.opts = options(ctx, WEIGHT_OPTS));
    w.setDraft(S.weightGuess || 'l730'); w.lock();
    S.bR = sp.seg([0, 0, 0], BALL_R, { color: K.lav, width: 2.5 });
    S.bRLab = halo(sp.label(BALL_R, '1.5\\text{ ft}', { color: K.lav, size: 18, dir: 30, gap: 10 }));
    const q = (S.eq = eqsOf(ctx));
    camNow(ctx, ballBox(sp), ins(q.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([S.ball.show({ runTime: 1 }), S.diam.show({ runTime: 0.6 }), S.diamLab.show({ runTime: 0.5 }), w.show()]));
    await ctx.play(AnimGroup([S.bR.show({ runTime: 0.6 }), S.bRLab.show({ runTime: 0.5 })]));
    await ctx.play(q.add(`${cV} = \\tfrac43 \\pi (${col(K.lav, '1.5')})^3 ${FT3}`, { id: 'v' }).anim);
    await ctx.play(q.replace('v', `${cV} = \\tfrac43 \\pi \\cdot 3.375 ${FT3}`, { runTime: 1.2 }));
  });

  beat('resolve-vol', {
    learn: '${\\tfrac43 \\cdot 3.375 = 4.5}$, so the ball holds ${4.5\\pi}$ cubic feet, about 14.1 cubic feet of string.',
    teach: '${V = 4.5\\pi \\approx 14.1}$ cubic feet.',
    ask: 'The ball of string is 3 feet across. What is its volume?',
    answer: 'Its radius is 1.5 feet, so V = ⁴⁄₃π(1.5)³ = ⁴⁄₃π · 3.375 = 4.5π, about 14.1 cubic feet.',
  }, async (ctx) => {
    ctx.tint([['1.5', null]]);
    ctx.say();
    const q = S.eq;
    await ctx.play(q.replace('v', `${cV} = 4.5\\pi \\approx 14.1 ${FT3}`, { runTime: 1.3 }));
  });

  beat('resolve-inches', {
    learn: 'A cubic foot is 12 by 12 by 12 inches, 1,728 cubic inches. So the ball holds about ${4.5\\pi \\cdot 1{,}728 \\approx 24{,}429}$ cubic inches.',
    teach: 'About 24,429 cubic inches.',
    ask: 'How many cubic inches does the ball of string hold?',
    answer: 'A cubic foot is 12 · 12 · 12 = 1,728 cubic inches, so 4.5π · 1,728 ≈ 24,429 cubic inches.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq;
    await ctx.play(q.add('4.5\\pi \\cdot 1{,}728', { id: 'i' }).anim);
    await ctx.play(q.replace('i', '4.5\\pi \\cdot 1{,}728 \\approx 24{,}429 \\text{ in}^3', { runTime: 1.2 }));
  });

  const WEIGHT_SAY = {
    l730: 'Each cubic inch weighs 0.03 pound: ${24{,}429 \\cdot 0.03 \\approx 733}$. About 733 pounds of string, as you guessed.',
    other: 'Each cubic inch weighs 0.03 pound: ${24{,}429 \\cdot 0.03 \\approx 733}$. About 733 pounds of string in all.',
  };
  beat('resolve-weight', {
    learn: WEIGHT_SAY.other,
    teach: 'About 733 pounds.',
    ask: 'How much does the ball of string weigh?',
    answer: 'About 733 pounds: 24,429 cubic inches at 0.03 pound each.',
  }, async (ctx) => {
    const g = S.weightGuess;
    ctx.say(g === 'l730' ? WEIGHT_SAY.l730 : WEIGHT_SAY.other, 'About 733 pounds.');
    const q = S.eq;
    // 24,429 comes down from the line above
    await ctx.play(q.add('\\phantom{0}', { id: 'w', runTime: 0.2 }).anim);
    await ctx.play(q.replace('w', '24{,}429 \\cdot 0.03 \\approx 733 \\text{ lb}', { extra: [q.line('i')], runTime: 1.3 }));
    await ctx.play(S.opts.reveal('l730'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `A sphere is every point in space at one distance, its radius $${cR}$, from its center.`,
    `Sphere Volume Theorem: \${${cV} = ${V43}}$, found by matching its cross sections with a carved cylinder’s (Cavalieri’s Principle).`,
    `Sphere Area Theorem: \${${cA} = 4\\pi ${cR}^2}$, made believable by tiny ‘pyramids’, though that is not a proof.`,
  ];
  beat('takeaway', {
    learn: 'Keep these: what a sphere is, its volume ${\\tfrac43 \\pi r^3}$ from matching slices, and its surface area ${4\\pi r^2}$.',
    teach: 'Takeaway: ${V = \\tfrac43 \\pi r^3}$ and ${\\alpha = 4\\pi r^2}$.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A sphere is all the points in space at one distance (the radius r) from its center. It holds V = ⁴⁄₃πr³ (by Cavalieri’s Principle, matching it with a cylinder with two cones carved out), and its surface area is α = 4πr² (made believable by tiny pyramids; not a proof).',
  }, async (ctx) => {
    if (S.eq) { await ctx.play(S.eq.clear()); S.eq = null; }
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.9 }));
  });

  const GL = FIG.GUL;
  beat('teaser', {
    learn: 'Next: in a famous story, Gulliver is 12 times as tall as the people of Lilliput. How much food did their emperor give him?',
    teach: 'Next: similar solids.',
    ask: 'In a famous story, Gulliver is 12 times as tall as a Lilliputian. How many Lilliputians’ worth of food did their emperor give him?',
    answer: 'The next lesson answers it: for solids of the same shape, volumes grow with the cube of the ratio of their sizes (12³ = 1,728).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const big = GL.blocks(0, GL.H), small = GL.blocks(2.6, GL.H / GL.k);
    const rect = (b) => E.Poly([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], { closed: true, stroke: K.text, width: 2, z: 6 });
    S.big = big.map(rect); S.small = small.map(rect);
    S.ground = E.Line([-2.2, 0], [4, 0], { stroke: K.muted, width: 1.5, z: 4 });
    camNow(ctx, [-2.6, -0.6, 4.4, GL.H + 0.4]);
    await ctx.play(E.Create(S.ground, { runTime: 0.5 }));
    await ctx.play(LaggedStart([...S.big, ...S.small].map((m) => E.Create(m, { runTime: 0.6 })), { lagRatio: 0.15 }));
  });

  root.LESSON = {
    title: 'Spheres', beats,
    tint: [['r', K.lav, 'tex'], ['d', K.gold, 'tex'], ['x', K.teal, 'tex'], ['V', K.pink, 'tex'], ['\\alpha', K.peri, 'tex'],
      ['cross section', K.teal, 'text'], ['cross sections', K.teal, 'text'], ['surface area', K.peri, 'text']],
  };
})(window);
