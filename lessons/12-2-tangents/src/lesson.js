// "Tangents": the opening quote, then the beats, written for someone meeting tangents for the first time: every figure
// and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal, and before each
// proof trick (the perpendicular OC and the mirrored point D; the second point B) a beat on what we need and a question on
// how to get it. Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (whirl) resets it, so replaying the beats up to any step always
// rebuilds the same picture. The hook's guess is held in S.fly and judged at the end (fly-resolve).
// Colors, one per quantity: gold the radius to the point of contact (the rope OP, OA, OD, DN) and its length r; teal a
// tangent line and the flight along it (BD in the your turn). Circles, points, OC, BN and the marks are white; the
// candidate paths, the "suppose" labels and the ghost point B gray. The learner's guess yellow, the truth blue; green and
// red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { polar, mid, dist, degOf, gap, tc } = FIG;
  const RAD = Math.PI / 180;
  const O = [0, 0];
  const S = {};
  const beats = [];
  // Every beat lasts at least MIN_BEAT seconds of animation time: on a phone, a tap on Continue that comes too soon
  // after the one that started the beat reads as a double tap and is ignored.
  const MIN_BEAT = 1.5;
  const beat = (id, guide, run) => beats.push({ id, guide, run: async (ctx) => {
    const t0 = performance.now();
    await run(ctx);
    if (ctx.rebuilding) return;
    const spent = (performance.now() - t0) / 1000 / (ctx.scene.timeScale || 1);
    if (spent < MIN_BEAT) await ctx.wait(MIN_BEAT - spent);
  } });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);
  const merge = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const at0 = (p) => (typeof p === 'function' ? p() : p);
  const fn = (p) => (typeof p === 'function' ? p : () => p);
  const lw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const fadeAnim = (mobs, runTime = 0.6) => { const list = live(mobs); return list.length ? FadeOut(list, { runTime }) : null; };
  const group = (anims) => AnimGroup(anims.filter(Boolean));
  const kill = (...ms) => { const l = live(ms); if (l.length) l[0].scene.remove(...l); };
  const instant = (f) => new Anim({ runTime: 0.01 }, { finish: f });
  // tween a number held in S
  const tweenS = (key, to, runTime = 1, rateFunc) => {
    let from = null;
    return new Anim(Object.assign({ runTime }, rateFunc ? { rateFunc } : {}), { begin: () => { from = S[key]; }, update: (a) => { S[key] = from + (to - from) * a; }, finish: () => { S[key] = to; } });
  };
  // a passing flash along a world segment
  const segFlash = (p, q, color = K.text, runTime = 0.8, width = 6) => ShowPassingFlash(new PathMob([at0(p), at0(q)], { stroke: color, width: 3 }), { color, strokeWidth: width, runTime, width: 0.4 });

  // the camera: a world box framed with the given HUD insets
  const camOpts = (ctx, ins, extra) => Object.assign({ insets: ins || {}, pad: ctx.narrow ? 10 : 20 }, extra);
  const cam = (ctx, box, ins, runTime = 0.8) => ctx.frame(box, camOpts(ctx, ins, { runTime }));
  const camNow = (ctx, box, ins) => ctx.frameNow(box, camOpts(ctx, ins));

  // a named point: a white dot and its name, pushed `dir` (a heading, or a function returning one) away from the point
  // by 12 px plus half the name's size; with no dir the name sits outward from O
  function ptMob(ctx, p, name, o = {}) {
    const P = fn(p), ui = ctx.uiScale, size = ctx.narrow ? 17 : 19, st = { dir: o.dir };
    const dot = new Dot(P(), { r: o.r ?? 4.5, style: { fill: o.color || K.text, stroke: 'none' }, z: o.z ?? 16 });
    dot.addUpdater((m) => { m.p = P(); });
    let lab = null;
    if (name) {
      lab = new Label(/^[A-Za-z]+$/.test(name) ? `\\mathrm{${name}}` : name, { at: P, size, color: o.labColor || o.color || K.text, z: 17 });
      lab.addUpdater(() => {
        const q = P(), c = o.from || O;
        const d = st.dir != null ? at0(st.dir) : (Math.hypot(q[0] - c[0], q[1] - c[1]) < 1e-6 ? -135 : Math.atan2(q[1] - c[1], q[0] - c[0]) / RAD);
        const ux = Math.cos(d * RAD), uy = Math.sin(d * RAD), off = (12 + 0.42 * size) * ui;
        lab.dx = ux * off; lab.dy = -uy * off;
      });
    }
    const mobs = [dot, lab].filter(Boolean);
    return {
      dot, lab, mobs, p: P,
      setDir: (d) => { st.dir = d; },
      show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt * 0.8 }), lab && Write(lab, { runTime: rt })].filter(Boolean)),
      hide: () => fadeAnim(mobs, 0.4) || instant(() => {}),
      flash: () => Indicate(mobs, { scale: 1.5, runTime: 0.8 }),
    };
  }
  // a live segment between two (function) points
  function segMob(p, q, color, width = 2, z = 9, dash = null) {
    const m = new PathMob([at0(p), at0(q)], { stroke: color, width, z, dash });
    m.addUpdater(() => { m.pts = [at0(p), at0(q)]; });
    return m;
  }
  // a live line through point p at heading h (a number or a function), clipped to box
  function lineMob(p, h, box, color, width = 2, z = 8, dash = null) {
    const ends = () => { const P = at0(p), d = at0(h) * RAD; return G.clipLine(P, [P[0] + Math.cos(d), P[1] + Math.sin(d)], box) || [P, P]; };
    const m = new PathMob(ends(), { stroke: color, width, z, dash });
    m.addUpdater(() => { m.pts = ends(); });
    return m;
  }
  const rightMark = (ctx, v, p, q, color = K.text, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ right: true, rpx: ctx.narrow ? 13 : 15, color, width: 2, label: '', z: 13 }, o));
  const ticks = (ctx, p, q, n = 1, color = K.text) => CH5.ticks(ctx.scene, p, q, n, { color, len: 11, z: 14 });
  const glabel = (ctx, tex, at, o = {}) => new Label(tex, Object.assign({ at, size: ctx.narrow ? 17 : 19, color: K.text, z: 18 }, o));
  const gnote = (ctx, s, at, o = {}) => Text(s, Object.assign({ at, size: ctx.narrow ? 14 : 15, color: K.muted, z: 18 }, o));
  const fill = (pts, opacity = 0.14) => new PathMob(pts.map(at0), { closed: true, stroke: 'none', width: 0, z: 3, style: { fill: K.text, fillOpacity: opacity } });

  // A card sizes its box from a measurement of its text: measured before the bold face has loaded, the box comes out a
  // line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['500', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Converse of the Tangent Radius Theorem'))), wait]); } catch (e) { /* measure anyway */ }
  }
  async function showCard(ctx, spec, box, extra) {
    await cardFonts();
    const C = CH6.card(ctx, spec, { place: 'top' });
    await ctx.play(cam(ctx, box, merge(C.inset(), extra), 0.7));
    await ctx.play(C.show());
    return C;
  }
  const hideCard = () => { const c = S.card; S.card = null; return c ? c.hide() : null; };

  // explores: Continue stays locked until done(); on a rebuild the explored state comes back and the handle is locked;
  // leaving an explore moves straight on to the next beat
  async function runExplore(ctx, h, done) {
    if (ctx.rebuilding) { if (ctx.store.p) h.setDraft(ctx.store.p); h.lock(); return; }
    await ctx.explore({ done });
    h.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---- KaTeX bits
  const rm = (s) => `\\mathrm{${s}}`;
  const gd = (s) => tc(K.gold, s);
  const tl = (s) => tc(K.teal, s);

  // ---- cards (our wording)
  const CARDS = {
    tangent: { name: 'Tangent', text: 'A tangent is a line in a circle’s plane that meets the circle at exactly one point, its point of contact.' },
    tr: { name: 'Tangent Radius Theorem', text: 'A tangent line meets the radius at its point of contact at a right angle.' },
    conv: { name: 'Converse of the Tangent Radius Theorem', text: 'A line perpendicular to a radius where the radius meets the circle touches the circle only there: it is a tangent.' },
  };

  // ---- tints: each quantity in the color it is drawn in, from the beat where it is first drawn so
  const TINT_TANGENT = [['tangent', K.teal, 'text']];
  const TINT_RADIUS = [['radius', K.gold, 'text'], ['radii', K.gold, 'text']];

  // ================================================================== the hook: a weight whirled on a rope
  const HK = WD.HOOK;
  const hookBox = (ctx) => (ctx.narrow ? HK.BOX_N : HK.BOX);
  // O, the weight with its rope and trail, and the name P (shown once the weight stops there)
  function hookFigure(ctx) {
    S.wAng = S.wAng ?? 0;
    S.wh = FIG.whirl(ctx, S);
    S.O = ptMob(ctx, O, 'O', { dir: -135 });
    S.Pname = glabel(ctx, rm('P'), polar(HK.P, 0.5, 35));
  }
  // the three candidate paths, gray dashed, numbered
  function pathsFigure(ctx) {
    const w = lw(ctx), dash = '7 6';
    const P1 = HK.PATH1;
    S.paths = [
      new PathMob(S.wh.arcPts(P1.from, P1.to, P1.r), { stroke: K.muted, width: w, z: 7, dash }),
      new PathMob(HK.PATH2, { stroke: K.muted, width: w, z: 7, dash }),
      new PathMob(HK.PATH3, { stroke: K.muted, width: w, z: 7, dash }),
    ];
    const size = ctx.narrow ? 17 : 19;
    S.pathLabs = [
      glabel(ctx, '1', polar(O, P1.r + 0.45, P1.to + 1), { color: K.muted, size }),
      glabel(ctx, '2', [0.4, HK.PATH2[1][1] - 0.05], { color: K.muted, size }),
      glabel(ctx, '3', [HK.PATH3[1][0] + 0.1, 3.45], { color: K.muted, size }),
    ];
  }
  const FLY_ITEMS = [{ id: 'curve', text: 'Path 1: keeps curving' }, { id: 'out', text: 'Path 2: straight out' }, { id: 'ahead', text: 'Path 3: straight ahead' }];
  const flyOptions = (ctx) => options(ctx, FLY_ITEMS, { layout: ctx.narrow ? 'column' : 'row' });

  beat('whirl', {
    learn: 'One way to throw something hard: tie it to a rope, whirl it around and around in a circle, then let go.',
    teach: 'Watch the weight circle on its rope.',
    ask: 'How can a rope help you throw something hard?',
    answer: 'Tie the object to one end of the rope and whirl it around in a circle several times before letting go.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, hookBox(ctx));
    hookFigure(ctx);
    await ctx.play(AnimGroup([S.O.show(), Create(S.wh.rope, { runTime: 0.5 }), FadeIn(S.wh.weight, { runTime: 0.5 })]));
    ctx.scene.add(S.wh.trail);
    await ctx.play(S.wh.firstTurn());
    S.wh.spin();
  });

  beat('release', {
    learn: 'The rope runs from the center O to the weight, so it’s a radius of the weight’s circle. Say you let go just as the weight reaches P.',
    teach: 'Look at the rope OP.',
    ask: 'What is the rope, in terms of the weight’s circle, and where is the weight let go?',
    answer: 'A radius: it runs from the center O to the weight on the circle. The weight is let go at P, the top of the circle.',
  }, async (ctx) => {
    ctx.tint([...TINT_RADIUS, ['OP', K.gold]]);
    ctx.say();
    await ctx.play(S.wh.stopAtTop());
    await ctx.play(Write(S.Pname, { runTime: 0.5 }));
    S.rLab = glabel(ctx, gd('r'), [0.4, 1.5]);
    await ctx.play(AnimGroup([segFlash(O, HK.P, K.gold, 1), Write(S.rLab, { runTime: 0.6 })]));
  });

  beat('paths', {
    learn: 'Here are three ways it might fly off: still curving, straight out along the rope’s line, or straight ahead the way it was moving.',
    teach: 'Look at the three dashed paths.',
    ask: 'Which ways might the weight fly off once it is let go?',
    answer: 'Three candidates: path 1 keeps curving, path 2 goes straight out along the rope’s line, path 3 goes straight ahead the way the weight was moving.',
  }, async (ctx) => {
    ctx.say();
    pathsFigure(ctx);
    await ctx.play(LaggedStart(S.paths.map((m, k) => AnimGroup([Create(m, { runTime: 0.8 }), Write(S.pathLabs[k], { runTime: 0.5 })])), { lagRatio: 0.6 }));
  });

  beat('fly-guess', {
    learn: 'Which path does the weight take once you let go at P? Tap a box below; we’ll check at the end.',
    teach: 'Tap path 1, 2 or 3 below.',
    ask: 'Let go at P: which path does the weight take, 1 (keeps curving), 2 (straight out) or 3 (straight ahead)?',
    answer: 'Held until the end of the lesson: path 3, straight ahead along the tangent at P.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.flyW = flyOptions(ctx));
    await ctx.play(cam(ctx, hookBox(ctx), w.inset(), 0.7));
    await ctx.play(w.show());
    S.fly = await ctx.ask(w, { default: 'ahead' });
    say(ctx, 'Saved. Your guess waits in its box while we study lines that touch a circle.', 'Your guess is saved for later.');
    await ctx.wait(2); // a moment on the saved guess (a quick second tap on Continue reads as a double tap)
  });

  // ================================================================== how a line can meet a circle
  const MT = WD.MEET;
  beat('meet-count', {
    learn: 'A line can miss a circle, cut through it at two points, or just touch it at one point. Count the dots on each line.',
    teach: 'Count the dots on each line.',
    ask: 'In how many points can a line meet a circle?',
    answer: 'None (it misses), two (it cuts through) or exactly one (it just touches).',
  }, async (ctx) => {
    ctx.tint([['OP', null]]);
    ctx.say();
    const w = S.flyW; S.flyW = null;
    await ctx.play(group([w && w.hide(), fadeAnim([S.paths, S.pathLabs, S.rLab, S.Pname, S.wh.rope, S.wh.weight], 0.6), cam(ctx, MT.BOX, {}, 0.8)]));
    S.paths = S.pathLabs = S.rLab = S.Pname = null;
    // the weight's trail stays: it is circle O
    const box = MT.BOX, size = ctx.narrow ? 17 : 19;
    S.lines = MT.YS.map((y) => new PathMob([[box[0], y], [box[2], y]], { stroke: K.text, width: lw(ctx), z: 8 }));
    const xs = (y) => (Math.abs(y) > 3 + 1e-9 ? [] : Math.abs(Math.abs(y) - 3) < 1e-9 ? [0] : [-Math.sqrt(9 - y * y), Math.sqrt(9 - y * y)]);
    S.hits = MT.YS.map((y) => xs(y).map((x) => new Dot([x, y], { r: 5, style: { fill: K.text, stroke: 'none' }, z: 12 })));
    S.counts = MT.YS.map((y, k) => glabel(ctx, String(S.hits[k].length), [box[2] - 0.3, y + 0.38], { color: K.muted, size }));
    for (let k = 0; k < 3; k++) {
      await ctx.play(Create(S.lines[k], { runTime: 0.8 }));
      await ctx.play(AnimGroup([...S.hits[k].map((d) => FadeIn(d, { runTime: 0.4 })), Write(S.counts[k], { runTime: 0.4 })]));
    }
  });

  beat('tangent-card', {
    learn: 'A line in the circle’s plane that meets it at exactly one point is a *tangent*. That one point is its *point of contact*.',
    teach: 'Read the card: Tangent.',
    ask: 'What is a tangent, and what is its point of contact?',
    answer: 'A line in the plane of a circle that meets the circle at exactly one point; that point is the point of contact.',
  }, async (ctx) => {
    ctx.tint(TINT_TANGENT);
    ctx.say();
    await ctx.play(fadeAnim([S.lines[0], S.lines[1], S.hits[0], S.hits[1], S.counts], 0.6));
    S.tan = S.lines[2]; S.contact = S.hits[2][0];
    S.lines = S.hits = S.counts = null;
    await ctx.play(Transform(S.tan, { stroke: K.teal }, { runTime: 0.7 }));
    S.pocLab = gnote(ctx, 'point of contact', [0, 3.5]);
    await ctx.play(AnimGroup([Indicate(S.contact, { scale: 1.8, runTime: 0.8 }), Write(S.pocLab, { runTime: 0.7 })]));
    S.card = await showCard(ctx, CARDS.tangent, MT.BOX);
  });

  beat('two-words', {
    learn: 'Careful: this tangent is a line. The tangent ratio (opposite leg ÷ adjacent leg) is a number. Same word, two meanings; a later lesson links them.',
    teach: 'Keep the two meanings apart.',
    ask: 'How is this tangent different from the tangent ratio met with right triangles?',
    answer: 'This tangent is a line that touches a circle once; the tangent ratio is a number, opposite leg ÷ adjacent leg, for an acute angle of a right triangle. Same word, two meanings, linked in a later lesson.',
  }, async (ctx) => {
    ctx.tint([['tangent', null]]);
    ctx.say();
    const box = ctx.narrow ? WD.WORDS.NARROW : WD.WORDS.WIDE;
    await ctx.play(group([hideCard(), cam(ctx, box, {}, 0.8)]));
    // a small gray right triangle, with the tangent ratio of its acute angle written under it
    const T = ctx.narrow ? [[-1.6, -6.2], [1.6, -6.2], [1.6, -4.3]] : [[5.6, -1.4], [9.2, -1.4], [9.2, 0.8]];
    S.tri = new PathMob(T, { closed: true, stroke: K.muted, width: 2, z: 6 });
    S.triArc = AN.arc(ctx.scene, T[0], T[1], T[2], { color: K.muted, rpx: ctx.narrow ? 24 : 28, width: 2, label: '', right: false, z: 7 });
    S.triRight = rightMark(ctx, T[1], T[0], T[2], K.muted);
    const under = ctx.narrow ? [0, -6.95] : [7.4, -2.15];
    S.triLab = gnote(ctx, 'tangent ratio = opposite ÷ adjacent', under);
    await ctx.play(Create(S.tri, { runTime: 0.9 }));
    await ctx.play(AnimGroup([S.triArc.show(), S.triRight.show(), Write(S.triLab, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Indicate(S.tan, { scale: 1.05, runTime: 0.8 })]));
  });

  // ================================================================== the angle between a tangent and its radius
  const TU = WD.TURN, A = TU.A;
  beat('angle-guess', {
    learn: 'Here is a tangent at A, and the radius OA to its point of contact. What angle do they make? Tap a box below.',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'A tangent touches circle O at A. What angle does it make with the radius OA?',
    answer: 'It seems to be exactly 90°; the next steps check it by turning a line and then prove it.',
  }, async (ctx) => {
    ctx.tint([...TINT_TANGENT, ['OA', K.gold]]);
    ctx.say();
    await ctx.play(group([fadeAnim([S.tan, S.contact, S.pocLab, S.tri, S.triArc, S.triRight, S.triLab], 0.6), cam(ctx, TU.BOX, {}, 0.8)]));
    S.tan = S.contact = S.pocLab = S.tri = S.triArc = S.triRight = S.triLab = null;
    S.A = ptMob(ctx, A, 'A', { dir: 250 });
    S.OA = segMob(O, A, K.gold, 3, 10);
    S.th = 0;
    S.tan = lineMob(A, () => at0(S.th), TU.BOX, K.teal, 2.5, 8);
    await ctx.play(AnimGroup([S.A.show(), Create(S.OA, { runTime: 0.7 })]));
    await ctx.play(Create(S.tan, { runTime: 0.8 }));
    S.qArc = AN.arc(ctx.scene, A, [1, -3], O, { color: K.muted, rpx: ctx.narrow ? 26 : 30, width: 2, label: '?', right: false, size: ctx.narrow ? 16 : 18, z: 13 });
    await ctx.play(S.qArc.show());
    const w = (S.opts = options(ctx, [{ id: 'a90', text: 'Exactly 90°' }, { id: 'depends', text: 'It depends on the circle' }, { id: 'less', text: 'Less than 90°' }]));
    await ctx.play(cam(ctx, TU.BOX, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a90' });
    const AFTER = {
      a90: '90°, it seems. Turn a line about A and watch when it touches the circle only once.',
      depends: 'It doesn’t seem to depend on the circle: here it looks like exactly 90°. Turn a line about A and test other angles.',
      less: 'It looks like exactly 90°. Turn a line about A and watch when it touches the circle only once.',
    };
    say(ctx, AFTER[g] || AFTER.a90, 'It looks like 90°.');
    await ctx.play(w.reveal('a90'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  const TURN_N = 3;
  beat('turn-line', {
    learn: 'Drag the big white dot on the line to turn it about A. The readout gives its angle with OA and its number of points on the circle.',
    teach: 'Drag the big white dot to 3 angles.',
    ask: 'As the line turns about A, when does it meet the circle at only one point?',
    answer: 'Only when its angle with OA is 90°. At any other angle it cuts the circle a second time.',
  }, async (ctx) => {
    ctx.say();
    const st = ctx.store;
    if (!st.ts) st.ts = [];
    const w = S.opts; S.opts = null;
    await ctx.play(group([w && w.hide(), fadeAnim(S.qArc, 0.4)]));
    S.qArc = null;
    const proj = CH12.onCircle(A, TU.HR, { from: TU.FROM, to: TU.TO, snapDeg: TU.SNAP });
    const h = (S.hT = CH12.handle(ctx.scene, polar(A, TU.HR, 0), { id: 'turn', project: proj, valueText: (p) => `${Math.round(90 - proj.deg(p))} degrees with OA` }));
    const t = () => proj.deg(h.p());
    S.th = t;
    S.tAt = t;
    await ctx.play(AnimGroup([Transform(S.tan, { stroke: K.text, width: lw(ctx) }, { runTime: 0.6 }), h.show()]));
    await ctx.play(h.moveTo(polar(A, TU.HR, TU.START), { runTime: 0.9 }));
    S.second = new Dot(FIG.second(t()), { r: 5, style: { fill: K.text, stroke: 'none' }, z: 12 });
    S.second.addUpdater((m) => { m.p = FIG.second(t()); m.style.opacity = FIG.pointsOn(t()) === 2 ? 1 : 0; });
    S.ang = AN.arc(ctx.scene, A, () => h.p(), O, { color: K.text, rpx: ctx.narrow ? 30 : 36, width: 2, label: 'measure', size: ctx.narrow ? 15 : 17, right: 'auto', z: 13 });
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'ang', text: () => `angle with OA: ${Math.round(FIG.angleWithOA(t()))}°`, color: K.text },
      { id: 'pts', text: () => `points on the circle: ${FIG.pointsOn(t())}`, color: K.text },
      { id: 'n', text: () => `angles: ${Math.min(TURN_N, st.ts.length)} of ${TURN_N}`, color: K.muted },
    ]));
    ctx.scene.add(S.second);
    await ctx.play(AnimGroup([S.ang.show(), R.show(), cam(ctx, TU.BOX, R.inset(), 0.7)]));
    const done = () => st.ts.length >= TURN_N && st.ts.includes(0);
    let told = done(), hinted = false;
    h.on('release', (ev) => {
      const d = Math.round(proj.deg(ev.p));
      if (!st.ts.includes(d)) st.ts.push(d);
      st.p = ev.p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && done()) { told = true; say(ctx, 'Only at 90° does the line meet the circle just once. Tilt it any other way and it cuts the circle a second time.', 'Only 90° gives one point.'); }
      else if (!told && !hinted && st.ts.length >= TURN_N) { hinted = true; say(ctx, 'Now find the angle where the line shares only one point with the circle.', 'Find the one-point angle.'); }
    });
    await runExplore(ctx, h, done);
  });

  // ================================================================== the Tangent Radius Theorem, by an indirect proof
  const PF = WD.PROOF, PB = PF.BOX, C = PF.C, D = PF.D, CA = dist(C, A);
  beat('indirect', {
    learn: 'Why exactly 90°? Use an indirect proof: suppose a tangent at A is not perpendicular to OA, and look for a contradiction.',
    teach: 'Look at the supposed tangent, dashed.',
    ask: 'How can we prove that a tangent is perpendicular to the radius at its point of contact?',
    answer: 'Indirectly: suppose a tangent at A is not perpendicular to OA, and follow that until it contradicts something we know.',
  }, async (ctx) => {
    ctx.tint(TINT_TANGENT);
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), fadeAnim([S.hT.mobs, S.ang, S.second], 0.5), cam(ctx, PB, {}, 0.7)]));
    S.hT.lock();
    // the turned line settles back to the tangent, then tilts to 30°: the impossible "suppose" picture, teal dashed
    const th0 = S.tAt();
    S.hT = S.ang = S.second = null;
    S.th = th0;
    await ctx.play(tweenS('th', 0, 0.6));
    const dashed = lineMob(A, () => S.th, PB, K.teal, 2.5, 8, '9 6');
    await ctx.play(AnimGroup([FadeOut(S.tan, { runTime: 0.4 }), FadeIn(dashed, { runTime: 0.4 })]));
    S.tan = dashed;
    await ctx.play(tweenS('th', PF.H, 1.2));
    S.supLab = gnote(ctx, 'suppose: a tangent, not ⊥ OA', PF.NOTE);
    await ctx.play(Write(S.supLab, { runTime: 0.7 }));
  });

  beat('need-point', {
    learn: 'A tangent meets the circle only once. A second point of this line at distance $r$ from O would be on the circle too: a contradiction.',
    teach: 'Look for a second point.',
    ask: 'What would we need to find to reach a contradiction?',
    answer: 'A second point of the line at distance r from O: it would lie on the circle, and a tangent meets the circle only once.',
  }, async (ctx) => {
    ctx.tint([['r', K.gold, 'tex']]);
    ctx.say();
    S.rA = glabel(ctx, gd('r'), [-0.38, -1.5]);
    await ctx.play(AnimGroup([segFlash(O, A, K.gold, 1), Write(S.rA, { runTime: 0.6 }), S.A.flash()]));
    await ctx.play(ShowPassingFlash(new PathMob([A, polar(A, 4.1, PF.H)], { stroke: K.teal, width: 3 }), { color: K.teal, strokeWidth: 6, runTime: 1.2, width: 0.3 }));
  });

  beat('foot', {
    learn: 'To look for one, draw the perpendicular from O to the line. There’s exactly one (Perpendicular Through a Point off a Line).',
    teach: 'Watch the ⊥ from O drop to the line.',
    ask: 'What can we draw from O to the supposed tangent, and how many such lines are there?',
    answer: 'The perpendicular from O to the line: from a point off a line, exactly one line can be drawn perpendicular to it (Perpendicular Through a Point off a Line).',
  }, async (ctx) => {
    ctx.say();
    S.OC = segMob(O, C, K.text, 2, 9);
    S.rmC = rightMark(ctx, C, O, D);
    await ctx.play(Create(S.OC, { runTime: 0.9 }));
    await ctx.play(S.rmC.show());
  });

  beat('foot-c', {
    learn: 'It meets the line at a point C. C isn’t A, since we supposed OA isn’t ⊥ the line.',
    teach: 'Look at C, beside A.',
    ask: 'Where does the perpendicular from O meet the line, and why is that point not A?',
    answer: 'At a point C. It cannot be A, because we supposed that OA is not perpendicular to the line.',
  }, async (ctx) => {
    ctx.say();
    S.C = ptMob(ctx, C, 'C', { dir: PF.H - 90 });
    await ctx.play(S.C.show());
    await ctx.play(AnimGroup([S.C.flash(), S.A.flash(), S.rmC.flash()]));
  });

  beat('mirror', {
    learn: 'Where could such a point be? C is where OC meets the line, and A is on one side of C. Think for a moment.',
    teach: 'Ask: where else could a point be r from O?',
    ask: 'Where on the line could a second point at distance r from O be, and how do we mark it?',
    answer: 'On the other side of C, just as far from C as A is: mark D with CD = CA, and draw OD.',
  }, async (ctx) => {
    ctx.tint([['OD', K.gold]]);
    ctx.say();
    await ctx.wait(2);
    say(ctx, 'Copy CA to the other side of C: mark D with CD = CA. Then draw OD.', 'Watch CA copy to the other side of C.');
    // CA turns over C (through the side away from O) and lands on CD
    S.sw = degOf(A, C);
    const copy = segMob(C, () => polar(C, CA, S.sw), K.text, 3.5, 11);
    await ctx.play(segFlash(C, A, K.text, 0.8));
    ctx.scene.add(copy);
    await ctx.play(tweenS('sw', degOf(A, C) + 180, 1.2));
    await ctx.play(FadeOut(copy, { runTime: 0.4 }));
    S.D = ptMob(ctx, D, 'D', { dir: -40 });
    S.tCA = ticks(ctx, C, A);
    S.tCD = ticks(ctx, C, D);
    S.ODd = segMob(O, D, K.gold, 2.5, 9, '7 6');
    await ctx.play(AnimGroup([S.D.show(), S.tCA.show(), S.tCD.show()]));
    await ctx.play(Create(S.ODd, { runTime: 0.8 }));
  });

  const SAS_SAY = {
    eq: 'Equal: by S.A.S. the two triangles are congruent, so OD = OA.',
    long: 'By S.A.S. the two triangles are congruent, so OD = OA exactly.',
    short: 'By S.A.S. the two triangles are congruent, so OD = OA exactly.',
  };
  beat('sas-guess', {
    learn: '△OCA and △OCD share OC, both have a right angle at C, and CA = CD. How does OD compare with OA? Tap a box.',
    teach: 'Tap one of the three answer boxes below.',
    ask: '△OCA and △OCD share OC, have right angles at C, and CA = CD. How does OD compare with OA?',
    answer: 'OD = OA: the triangles are congruent by S.A.S. (side CA = CD, the right angles at C, the shared side OC), so their third sides match.',
  }, async (ctx) => {
    ctx.tint([['OA', K.gold], ['OD', K.gold], ['r', null]]);
    ctx.say();
    S.fills = [fill([O, C, A]), fill([O, C, D])];
    await ctx.play(LaggedStart(S.fills.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.6 }));
    const w = (S.opts = options(ctx, [{ id: 'eq', text: 'OD = OA' }, { id: 'long', text: 'OD is longer' }, { id: 'short', text: 'OD is shorter' }]));
    await ctx.play(cam(ctx, PB, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    say(ctx, SAS_SAY[g] || SAS_SAY.eq, 'OD = OA, by S.A.S.');
    await ctx.play(w.reveal('eq'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('two-points', {
    learn: 'So OD = OA = $r$, and D is on the circle too. The line meets the circle at A and at D: two points. A tangent can’t do that.',
    teach: 'Watch A and D flash.',
    ask: 'Why does OD = OA put D on the circle, and why is that a contradiction?',
    answer: 'Every point at distance r from O is on the circle, so D is. Then the line meets the circle at A and at D, two points, but a tangent meets it at exactly one.',
  }, async (ctx) => {
    ctx.tint([['OD', K.gold], ['r', K.gold, 'tex'], ['tangent', null]]); // at most three tinted symbols: OD, OA, r
    ctx.say();
    const w = S.opts; S.opts = null;
    await ctx.play(group([w && w.hide(), fadeAnim(S.fills, 0.5), cam(ctx, PB, {}, 0.7)]));
    S.fills = null;
    S.OD = segMob(O, D, K.gold, 3, 10);
    S.rD = glabel(ctx, gd('r'), polar(mid(O, D), 0.4, degOf(D) + 90));
    await ctx.play(AnimGroup([FadeOut(S.ODd, { runTime: 0.5 }), Create(S.OD, { runTime: 0.7 }), Write(S.rD, { runTime: 0.6 })]));
    S.ODd = null;
    await ctx.play(S.D.flash());
    S.two = gnote(ctx, '2 points!', [2.95, -2.6]);
    await ctx.play(AnimGroup([S.A.flash(), S.D.flash(), Write(S.two, { runTime: 0.6 })]));
  });

  beat('tr-card', {
    learn: 'So the supposition was false: a tangent is perpendicular to the radius at its point of contact. That’s the Tangent Radius Theorem.',
    teach: 'Read the theorem card.',
    ask: 'What does the Tangent Radius Theorem say, and why is it true?',
    answer: 'A tangent is perpendicular to the radius that ends at its point of contact. Supposing otherwise gave a second point D on the circle, which a tangent cannot have.',
  }, async (ctx) => {
    ctx.tint([['OD', null], ['r', null], ...TINT_RADIUS, ...TINT_TANGENT]);
    ctx.say();
    await ctx.play(fadeAnim([S.OC, S.C.mobs, S.rmC, S.D.mobs, S.tCA.mobs, S.tCD.mobs, S.OD, S.rD, S.rA, S.two, S.supLab], 0.6));
    S.OC = S.C = S.rmC = S.D = S.tCA = S.tCD = S.OD = S.rD = S.rA = S.two = S.supLab = null;
    await ctx.play(tweenS('th', 0, 1.1));
    const solid = lineMob(A, 0, PB, K.teal, 2.5, 8);
    await ctx.play(AnimGroup([FadeOut(S.tan, { runTime: 0.5 }), FadeIn(solid, { runTime: 0.5 })]));
    S.tan = solid;
    S.rmA = rightMark(ctx, A, O, [1, -3]);
    await ctx.play(S.rmA.show());
    S.card = await showCard(ctx, CARDS.tr, PB);
  });

  const CT = WD.CONTACT;
  beat('drag-contact', {
    learn: 'The tangent follows its point of contact A, now a white dot. Drag A to three spots far apart around the circle and watch its angle with OA.',
    teach: 'Drag dot A to 3 spots far apart.',
    ask: 'Wherever the point of contact is, what angle does the tangent make with the radius?',
    answer: 'Always 90°, at every point of the circle: the Tangent Radius Theorem holds for every tangent.',
  }, async (ctx) => {
    ctx.tint([['radius', null], ['radii', null]]);
    ctx.say();
    const st = ctx.store;
    if (!st.spots) st.spots = [];
    await ctx.play(hideCard());
    const h = (S.hA = CH12.handle(ctx.scene, A, { id: 'A', label: 'A', project: CH12.onCircle(O, 3, { snapDeg: 5 }), valueText: (p) => `${Math.round(degOf(p))} degrees` }));
    kill(S.A.mobs, S.OA, S.tan, S.rmA);
    S.aAt = h.p;
    S.O.setDir(() => degOf(h.p()) + 180); // keep O's name off the moving radius
    S.OA = segMob(O, h.p, K.gold, 3, 10);
    S.tan = lineMob(h.p, () => degOf(h.p()) + 90, TU.BOX, K.teal, 2.5, 8);
    S.rmA = rightMark(ctx, h.p, O, () => polar(h.p(), 1, degOf(h.p()) + 90));
    ctx.scene.add(S.OA, S.tan);
    await ctx.play(S.rmA.show());
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'ang', text: () => { const p = h.p(), u = [O[0] - p[0], O[1] - p[1]], d = (degOf(p) + 90) * RAD; return `angle with OA: ${Math.round(Math.acos((u[0] * Math.cos(d) + u[1] * Math.sin(d)) / 3) / RAD)}°`; }, color: K.text },
      { id: 'spots', text: () => `spots: ${Math.min(3, st.spots.length)} of 3`, color: K.muted },
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, TU.BOX, R.inset(), 0.7)]));
    let told = st.spots.length >= 3;
    h.on('release', (ev) => {
      const d = degOf(ev.p);
      if (st.spots.length < 3 && [CT.START, ...st.spots].every((s) => gap(s, d) >= CT.GAP)) st.spots.push(d);
      st.p = ev.p;
      ctx.poke(); ctx.scene.requestRender(); // the readout's counter row redraws now
      if (!told && st.spots.length >= 3) { told = true; say(ctx, 'Always 90°, wherever the point of contact is.', 'Always 90°.'); }
    });
    await runExplore(ctx, h, () => st.spots.length >= 3);
  });

  // ================================================================== the converse, by an indirect proof
  const CV = WD.CONV;
  beat('converse-q', {
    learn: 'Now the converse. This line is perpendicular to the radius OA at A. Must it be a tangent, touching the circle only at A?',
    teach: 'Look at the line through A.',
    ask: 'Must a line be a tangent when it is perpendicular to a radius where that radius meets the circle?',
    answer: 'The next steps prove that it must: it touches the circle only at A.',
  }, async (ctx) => {
    ctx.tint([...TINT_RADIUS, ['tangent', null]]); // the line is white: not known to be a tangent until converse-card
    ctx.say();
    const R = S.read; S.read = null;
    await ctx.play(group([R && R.hide(), S.hA.moveTo(A, { runTime: 0.8 }), cam(ctx, PB, {}, 0.7)]));
    kill(S.hA.mobs, S.OA, S.tan, S.rmA);
    S.hA = null;
    S.O.setDir(-135);
    S.A = ptMob(ctx, A, 'A', { dir: 250 });
    S.OA = segMob(O, A, K.gold, 3, 10);
    S.tan = lineMob(A, 0, PB, K.teal, 2.5, 8);
    S.rmA = rightMark(ctx, A, O, [1, -3]);
    ctx.scene.add(...S.A.mobs, S.OA, S.tan);
    await ctx.play(AnimGroup([S.rmA.show(), Transform(S.tan, { stroke: K.text, width: lw(ctx) }, { runTime: 0.7 })]));
    S.q = glabel(ctx, '?', [3.1, -2.45], { color: K.muted, size: ctx.narrow ? 20 : 24 });
    await ctx.play(FadeIn(S.q, { runTime: 0.5 }));
  });

  beat('converse-suppose', {
    learn: 'Suppose it met the circle again, at a point B. Draw OB. Then OA and OB are both radii, so △OAB is isosceles.',
    teach: 'Look at the triangle OAB.',
    ask: 'Suppose the line met the circle again at B. What kind of triangle is OAB, and why?',
    answer: 'Isosceles: OA and OB are both radii of the circle, so they are equal.',
  }, async (ctx) => {
    ctx.tint([['OA', K.gold], ['radii', null]]); // OB is drawn gray dashed, so "radii" stays white
    ctx.say();
    const dashed = lineMob(A, 0, PB, K.text, lw(ctx), 8, '9 6');
    await ctx.play(AnimGroup([FadeOut(S.tan, { runTime: 0.5 }), FadeIn(dashed, { runTime: 0.5 }), fadeAnim(S.q, 0.4)]));
    S.tan = dashed; S.q = null;
    S.supLab = gnote(ctx, 'suppose (B can’t truly be drawn)', PF.NOTE);
    S.B = ptMob(ctx, CV.B, 'B', { dir: -60, color: K.muted });
    S.OB = segMob(O, CV.B, K.muted, 2.5, 9, '7 6');
    await ctx.play(AnimGroup([Write(S.supLab, { runTime: 0.5 }), S.B.show()]));
    await ctx.play(Create(S.OB, { runTime: 0.7 }));
    S.tOA = ticks(ctx, O, A);
    S.tOB = ticks(ctx, O, CV.B);
    await ctx.play(AnimGroup([S.tOA.show(), S.tOB.show()]));
  });

  const ISO_SAY = {
    b90: '90°: by the Isosceles Triangle Theorem the angles across from OA and OB are equal.',
    b45: '45° would fit if the 90° were between the equal sides. Here the angles facing OA and OB match, so ∡OBA = 90° too.',
    bany: 'It can: the Isosceles Triangle Theorem says the angles facing OA and OB are equal. So ∡OBA = 90° too.',
  };
  beat('iso-guess', {
    learn: 'In △OAB, OA = OB, and ∡OAB = 90° since the line is ⊥ OA. What must ∡OBA be? Tap a box.',
    teach: 'Tap one of the three answer boxes below.',
    ask: 'In △OAB, OA = OB and ∡OAB = 90°. What must ∡OBA be?',
    answer: '90°: by the Isosceles Triangle Theorem the angles across from the equal sides OA and OB are equal, so ∡OBA = ∡OAB = 90°.',
  }, async (ctx) => {
    ctx.say();
    S.qB = AN.arc(ctx.scene, CV.B, O, A, { color: K.muted, rpx: ctx.narrow ? 24 : 28, width: 2, label: '?', labelGap: 4, right: false, size: ctx.narrow ? 15 : 17, z: 13 });
    await ctx.play(AnimGroup([S.rmA.flash(), S.qB.show()]));
    const w = (S.opts = options(ctx, [{ id: 'b90', text: '90°' }, { id: 'b45', text: '45°' }, { id: 'bany', text: 'It can’t be told' }]));
    await ctx.play(cam(ctx, PB, w.inset(), 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'b90' });
    say(ctx, ISO_SAY[g] || ISO_SAY.b90, '∡OBA = 90° too.');
    await ctx.play(w.reveal('b90'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('converse-do', {
    learn: 'Then OA and OB are both perpendicular to the line, from O. But through O there’s only one perpendicular to a line. So B can’t exist.',
    teach: 'Watch the two right-angle marks flash.',
    ask: 'Why can’t the second point B exist?',
    answer: 'Both OA and OB would be perpendicular to the line from O, but from a point off a line only one perpendicular to it can be drawn (Perpendicular Through a Point off a Line). So B cannot exist.',
  }, async (ctx) => {
    ctx.say();
    const w = S.opts; S.opts = null;
    await ctx.play(group([w && w.hide(), fadeAnim(S.qB, 0.4), cam(ctx, PB, {}, 0.7)]));
    S.qB = null;
    S.rmB = rightMark(ctx, CV.B, O, A, K.muted);
    await ctx.play(S.rmB.show());
    await ctx.play(AnimGroup([S.rmA.flash(), S.rmB.flash(), segFlash(O, A, K.text, 0.9), segFlash(O, CV.B, K.text, 0.9)]));
    S.one = gnote(ctx, 'only one!', ctx.narrow ? [0, 1.1] : [1.75, -0.6]);
    await ctx.play(Write(S.one, { runTime: 0.6 }));
    await ctx.wait(0.6);
    await ctx.play(fadeAnim([S.B.mobs, S.OB, S.tOB.mobs, S.rmB], 0.8));
    S.B = S.OB = S.tOB = S.rmB = null;
  });

  beat('converse-card', {
    learn: 'So the line touches the circle only at A: it’s a tangent. That’s the Converse of the Tangent Radius Theorem.',
    teach: 'Read the card: the converse.',
    ask: 'What does the Converse of the Tangent Radius Theorem say?',
    answer: 'A line perpendicular to a radius where the radius meets the circle touches the circle only there, so it is a tangent.',
  }, async (ctx) => {
    ctx.tint([['OA', null], ...TINT_TANGENT]);
    ctx.say();
    await ctx.play(fadeAnim([S.one, S.supLab, S.tOA.mobs], 0.5));
    S.one = S.supLab = S.tOA = null;
    const solid = lineMob(A, 0, PB, K.teal, 2.5, 8);
    await ctx.play(AnimGroup([FadeOut(S.tan, { runTime: 0.6 }), FadeIn(solid, { runTime: 0.6 })]));
    S.tan = solid;
    S.card = await showCard(ctx, CARDS.conv, PB);
  });

  beat('both', {
    learn: 'Together: a line through a point of the circle is a tangent exactly when it’s perpendicular to the radius there.',
    teach: 'Compare the two cards.',
    ask: 'How do the theorem and its converse fit together?',
    answer: 'A line through a point of a circle is a tangent exactly when it is perpendicular to the radius ending at that point.',
  }, async (ctx) => {
    ctx.tint(TINT_RADIUS);
    ctx.say();
    await ctx.play(hideCard());
    await cardFonts();
    const c1 = CH6.card(ctx, CARDS.tr, { place: 'top' });
    const c2 = CH6.card(ctx, CARDS.conv, { place: 'top', insets: c1.inset() });
    S.cards = [c1, c2];
    await ctx.play(cam(ctx, [-4.2, -3.8, 4.2, 3.4], c2.inset(), 0.8));
    await ctx.play(LaggedStart([c1.show(), c2.show()], { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([S.rmA.flash(), segFlash(O, A, K.gold, 0.9)]));
  });

  // ================================================================== your turn: circle N
  const YT = WD.YT;
  const YT_SAY = {
    d8: 'Yes, 8. The right angle at D makes BN the hypotenuse. Next, why.',
    d22: 'That treats 17 as a leg. The tangent meets the radius at D at 90°, so BN is the hypotenuse. Here’s the fix.',
    d2: '2 is 17 − 15, but lengths don’t subtract like that here. Use the right angle at D. Here’s how.',
  };
  beat('your-turn', {
    learn: 'Your turn. BD is tangent to circle N at D. BD = 15 and BN = 17. How long is the radius DN? Tap 8, about 22.7, or 2.',
    teach: 'Tap 8, about 22.7, or 2 below.',
    ask: 'BD is tangent to circle N at D; BD = 15 and BN = 17. How long is the radius DN?',
    answer: 'DN = 8. By the Tangent Radius Theorem ∠D is a right angle, so BN is the hypotenuse: DN² = 17² − 15² = 289 − 225 = 64, and DN = 8.',
  }, async (ctx) => {
    ctx.tint([['radius', null], ['radii', null], ['tangent', K.teal, 'text'], ['BD', K.teal], ['DN', K.gold], ['BD²', K.teal, 'text'], ['DN²', K.gold, 'text']]);
    ctx.say();
    const cards = S.cards || [];
    await ctx.play(group(cards.map((c) => c.hide())));
    await wipe(ctx);
    for (const k of Object.keys(S)) if (k !== 'fly') delete S[k];
    const w = (S.opts = options(ctx, [{ id: 'd8', text: '8' }, { id: 'd22', text: 'about 22.7' }, { id: 'd2', text: '2' }], { layout: 'row', markWrong: true }));
    camNow(ctx, YT.BOX, w.inset());
    S.circ = CH12.circle(ctx.scene, { c: YT.N, r: YT.R, center: false, width: lw(ctx) });
    const P = (S.yt = { N: ptMob(ctx, YT.N, 'N', { dir: 135 }), D: ptMob(ctx, YT.D, 'D', { dir: 235 }), B: ptMob(ctx, YT.B, 'B', { dir: -45 }) });
    S.BDline = new PathMob([[YT.D[0] - 0.8, YT.D[1]], [YT.B[0] + 0.8, YT.B[1]]], { stroke: K.teal, width: 2.5, z: 8 });
    S.BN = segMob(YT.B, YT.N, K.text, 2, 9);
    S.DN = segMob(YT.D, YT.N, K.gold, 3, 10);
    S.lab15 = glabel(ctx, tl('15'), [1.5, -1.98]);
    S.lab17 = glabel(ctx, '17', [2.12, -0.74]);
    S.labQ = glabel(ctx, gd('?'), [-0.35, -0.8]);
    await ctx.play(S.circ.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([P.N.show(), P.D.show(), P.B.show(), Create(S.BDline, { runTime: 0.8 })]));
    await ctx.play(AnimGroup([Create(S.BN, { runTime: 0.6 }), Create(S.DN, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([Write(S.lab15, { runTime: 0.5 }), Write(S.lab17, { runTime: 0.5 }), Write(S.labQ, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd8' });
    say(ctx, YT_SAY[g] || YT_SAY.d8, 'DN = 8.');
    await ctx.play(w.reveal('d8'));
    await ctx.wait(1.5); // time to read the verdict (a quick second tap on Continue reads as a double tap)
  });

  beat('your-turn-why', {
    learn: 'By the Tangent Radius Theorem, ∠D is right, so BN, across from it, is the hypotenuse. By the Pythagorean Theorem, DN² + BD² = BN².',
    teach: 'Watch 15 and 17 fly into the equation.',
    ask: 'Why is △BND a right triangle, and which side is its hypotenuse?',
    answer: 'BD is tangent at D and DN is the radius to D, so they are perpendicular (Tangent Radius Theorem): ∠D is right, and BN, across from it, is the hypotenuse. By the Pythagorean Theorem DN² + BD² = BN², that is DN² + 15² = 17².',
  }, async (ctx) => {
    ctx.tint([['tangent', null]]);
    ctx.say();
    const w = S.opts; S.opts = null;
    const Q = (S.eqs = CH12.eqs(ctx.scene));
    await ctx.play(group([w && w.hide(), cam(ctx, YT.BOX, Q.inset(), 0.7)]));
    S.rmD = rightMark(ctx, YT.D, YT.B, YT.N);
    S.fill = fill([YT.N, YT.D, YT.B]);
    await ctx.play(S.rmD.show());
    await ctx.play(FadeIn(S.fill, { runTime: 0.6 }));
    await ctx.play(Q.add(`${rm('DN')}^2 + ${rm('BD')}^2 = ${rm('BN')}^2`, { id: 'py' }).anim);
    await ctx.wait(0.3);
    await ctx.play(Q.replace('py', `${rm('DN')}^2 + ${tl('15')}^2 = 17^2`, { extra: [S.lab15, S.lab17], key: [[rm('BD'), null], [rm('BN'), null]], runTime: 1.3 }));
  });

  beat('your-turn-solve', {
    learn: 'Take 15² from both sides: DN² = 64, so DN = 8. Adding the squares (about 22.7) treats BN as a leg, but BN faces the right angle.',
    teach: 'Watch 15² cross the = sign.',
    ask: 'How long is DN, and why is “about 22.7” wrong?',
    answer: 'Taking 15² from both sides, DN² = 17² − 15² = 289 − 225 = 64, so DN = 8. About 22.7 comes from 15² + 17², which treats BN as a leg; but BN is across from the right angle, so it is the hypotenuse, the longest side.',
  }, async (ctx) => {
    ctx.say();
    const Q = S.eqs;
    // 15² crosses the equals sign: the plus fades and a minus comes in on the right
    await ctx.play(Q.replace('py', `${rm('DN')}^2 = 17^2 - ${tl('15')}^2`, { runTime: 1.2 }));
    await ctx.play(Q.note(`= 289 - 225 = 64`, { id: 'sq', near: 'py' }).anim);
    await ctx.play(Q.add(`${rm('DN')} = 8`, { id: 'dn' }).anim);
    S.lab8 = glabel(ctx, gd('8'), [-0.35, -0.8]);
    await ctx.play(AnimGroup([FadeOut(S.labQ, { runTime: 0.5 }), FadeIn(S.lab8, { runTime: 0.5 })]));
    S.labQ = null;
    await ctx.play(AnimGroup([segFlash(YT.B, YT.N, K.text, 1), S.rmD.flash()]));
  });

  // ================================================================== the hook resolved
  const FLY_SAY = {
    ahead: 'Right: it leaves along the tangent at P, straight ahead the way it was moving.',
    out: 'It doesn’t fly outward along the rope’s line. It keeps going the way it was moving: along the tangent at P.',
    curve: 'Nothing keeps it curving once the rope is let go. It flies straight, along the tangent at P.',
  };
  beat('fly-resolve', {
    learn: 'Back to the weight. Let go at P, and it flies straight ahead along path 3: a line that meets its circle only at P, a tangent.',
    teach: 'Compare your guess with the flight.',
    ask: 'Let go at P, which path does the weight take? (The guess from the start is judged here.)',
    answer: 'Path 3, straight ahead: a line that meets the weight’s circle only at P, the tangent at P.',
  }, async (ctx) => {
    ctx.tint([['BD', null], ['DN', null], ['BD²', null], ['DN²', null], ['tangent', K.teal, 'text']]);
    ctx.say();
    await wipe(ctx);
    for (const k of Object.keys(S)) if (k !== 'fly') delete S[k];
    const w = (S.flyW = flyOptions(ctx));
    w.setDraft(S.fly || 'ahead');
    w.lock();
    camNow(ctx, hookBox(ctx), w.inset());
    S.wAng = 450;
    hookFigure(ctx);
    pathsFigure(ctx);
    await ctx.play(AnimGroup([S.O.show(), Create(S.wh.trail, { runTime: 0.8 }), Create(S.wh.rope, { runTime: 0.6 }), FadeIn(S.wh.weight, { runTime: 0.5 }), Write(S.Pname, { runTime: 0.5 })]));
    await ctx.play(LaggedStart(S.paths.map((m, k) => AnimGroup([Create(m, { runTime: 0.6 }), Write(S.pathLabs[k], { runTime: 0.4 })])), { lagRatio: 0.3 }));
    await ctx.play(w.show());
    say(ctx, FLY_SAY[S.fly] || FLY_SAY.ahead, 'Path 3: the tangent at P.');
    await ctx.play(w.reveal('ahead'));
    // the weight is let go: the rope goes slack and fades, the weight flies along path 3 and leaves the picture,
    // drawing its path in teal behind it
    S.flying = true;
    S.flyAt = HK.P.slice();
    S.flyPath = new PathMob([HK.P, HK.P], { stroke: K.teal, width: 3, z: 10 });
    S.flyPath.addUpdater((m) => { m.pts = [HK.P, [Math.max(S.flyAt[0], HK.PATH3[1][0]), 3]]; });
    ctx.scene.add(S.flyPath);
    const fly = new Anim({ runTime: 1.4, rateFunc: E.rate.linear }, {
      update: (a) => { S.flyAt = [HK.AWAY[0] * a, 3]; },
      finish: () => { S.flyAt = HK.AWAY.slice(); },
    });
    await ctx.play(AnimGroup([FadeOut(S.wh.rope, { runTime: 0.4 }), fly]));
    kill(S.wh.weight);
    await ctx.play(FadeOut(S.paths[2], { runTime: 0.4 }));
  });

  beat('fly-why', {
    learn: 'And by the Tangent Radius Theorem, that path is perpendicular to the radius OP: the weight leaves at right angles to the rope.',
    teach: 'Look at the right angle at P.',
    ask: 'What angle does the weight’s flight make with the rope at P, and why?',
    answer: 'A right angle: the flight runs along the tangent at P, and the tangent is perpendicular to the radius OP (Tangent Radius Theorem).',
  }, async (ctx) => {
    ctx.tint([...TINT_RADIUS, ['OP', K.gold]]);
    ctx.say();
    const w = S.flyW; S.flyW = null;
    await ctx.play(group([w && w.hide(), fadeAnim([S.paths[0], S.paths[1], S.pathLabs], 0.5), cam(ctx, hookBox(ctx), {}, 0.7)]));
    S.ghost = new PathMob([O, HK.P], { stroke: K.gold, width: 3, z: 9 });
    await ctx.play(Create(S.ghost, { runTime: 0.7 }));
    S.rmP = rightMark(ctx, HK.P, O, [-1, 3]);
    await ctx.play(S.rmP.show());
    await ctx.play(S.rmP.flash());
  });

  beat('phrase', {
    learn: 'That’s where “going off on a tangent” comes from: someone suddenly leaves one subject for another, like the weight leaving its circle.',
    teach: 'Read the phrase above the teal path.',
    ask: 'Where does the everyday phrase “going off on a tangent” come from?',
    answer: 'From this picture: someone who suddenly changes from one subject or course to another is like the whirled weight leaving its circle along a tangent.',
  }, async (ctx) => {
    ctx.tint([['radius', null], ['radii', null], ['OP', null]]);
    ctx.say();
    S.phrase = gnote(ctx, '“going off on a tangent”', ctx.narrow ? [-2.6, 4.5] : [-3.3, 3.55], { size: ctx.narrow ? 14 : 17 });
    await ctx.play(AnimGroup([Write(S.phrase, { runTime: 0.8 }), ShowPassingFlash(new PathMob([HK.P, HK.PATH3[1]], { stroke: K.teal, width: 3 }), { color: K.teal, strokeWidth: 7, runTime: 1.2, width: 0.35 })]));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A tangent meets its circle at exactly one point, its point of contact.',
    'A tangent is ⊥ the radius at its point of contact (Tangent Radius Theorem).',
    'A line ⊥ a radius where the radius meets the circle is a tangent (its converse).',
  ];
  beat('takeaway', {
    learn: 'What to keep: a tangent touches a circle once, and it always meets the radius to its point of contact at a right angle.',
    teach: 'Read the three rows.',
    ask: 'What are the three things to keep from this lesson?',
    answer: 'A tangent meets a circle at exactly one point; it is perpendicular to the radius at that point (Tangent Radius Theorem); and a line perpendicular to a radius where the radius meets the circle is a tangent (the converse).',
  }, async (ctx) => {
    ctx.tint([['tangent', null]]);
    ctx.say();
    await wipe(ctx, 0.7);
    S.keep = CH6.keep(ctx, KEEP);
    await ctx.play(S.keep.show());
  });

  const TZ = WD.TEASE;
  beat('teaser', {
    learn: 'Next: a rainbow is part of a circle. How much of that circle do we see, and how can an angle at its hidden center measure it?',
    teach: 'Next: Central Angles and Arcs',
    ask: 'How much of a rainbow’s circle do we see above the horizon?',
    answer: 'Less than half when the sun is up; the next lesson measures arcs with angles at a circle’s center.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.6);
    camNow(ctx, TZ.BOX);
    const hz = new PathMob([[TZ.BOX[0], 0], [TZ.BOX[2], 0]], { stroke: K.muted, width: 2, z: 6 });
    const a0 = Math.asin(-TZ.C[1] / TZ.R) / RAD;
    const pts = Array.from({ length: 61 }, (_, i) => polar(TZ.C, TZ.R, a0 + (180 - 2 * a0) * i / 60));
    const bow = new PathMob(pts, { stroke: K.text, width: 4, z: 7, style: { opacity: 0.6 } });
    bow.style.opacity = 0.6;
    const q = glabel(ctx, '?', TZ.C, { color: K.muted, size: ctx.narrow ? 20 : 24 });
    await ctx.play(Create(hz, { runTime: 0.7 }));
    await ctx.play(Create(bow, { runTime: 1.4 }));
    await ctx.play(FadeIn(q, { runTime: 0.6 }));
  });

  root.LESSON = { title: 'Tangents', beats };
})(window);
