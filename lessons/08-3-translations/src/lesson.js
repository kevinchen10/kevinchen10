// "Translations": the opening quote, then the beats, written for someone meeting the topic for the first time: every
// figure is on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (barber) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors (figures.js): the first mirror ℓ₁ lavender, the second ℓ₂ violet; the first image (△DEF, the odd barber images)
// gold; the second image (△GHI, the even barber images), the tracks and the slide pink; the gap d teal; tracings and
// helper lines gray. The learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// Captions take the colors of what they name (tint), never more than three tinted symbols in a caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, ShowPassingFlash } = E;
  const FIG = root.FIG, K = FIG.K;
  const { SHOP, TRI, DOG, TORT } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (m) => m && m.scene;
  const flat = (ms) => [ms].flat(Infinity).filter(live);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
    reset();
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = [...new Set(flat(ms))]; return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  // everything on stage except the listed mobs (for widgets that do not list all their parts)
  const others = (ctx, keep) => { const k = new Set(flat(keep)); return ctx.scene.mobs.filter((m) => !k.has(m)); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, i) => { S.view = region; return ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) }); };
  const frame = (ctx, region, i, runTime = 0.8) => { S.view = region; return ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime }); };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  // a mirror stays inside its figure's box and inside the visible stage
  const within = (ctx, box) => () => {
    const v = CH8.viewBox(ctx.scene, 6 * (ctx.uiScale || 1)), f = S.view || box;
    return [Math.max(box[0], v[0], f[0]), Math.max(box[1], v[1], f[1]), Math.min(box[2], v[2], f[2]), Math.min(box[3], v[3], f[3])];
  };
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const nm = (ctx) => (ctx.narrow ? 15 : 19);
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  // an arrow: a stroke with an open head at q (both ends may be live)
  const arrow = (p, q, color, o = {}) => {
    const line = seg(p, q, Object.assign({ stroke: color, width: 2.5, z: 8 }, o));
    const head = W.chevron(() => pt(q), () => { const a = pt(p), b = pt(q); return [b[0] - a[0], b[1] - a[1]]; }, { stroke: color, width: 2.5, z: 8, len: 11 });
    return { line, head, mobs: [line, head], show: (rt = 0.8) => Succession([Create(line, { runTime: rt }), FadeIn(head, { runTime: 0.25 })]) };
  };
  // a curved arrow from p over to q, peaking at height h (gray, dashed), for "this image comes from that one"
  const arcArrow = (p, q, h, o = {}) => {
    const n = 24, pts = [];
    for (let k = 0; k <= n; k++) {
      const t = k / n, x = p[0] + (q[0] - p[0]) * t, y = p[1] + (q[1] - p[1]) * t + 4 * (h - Math.max(p[1], q[1])) * t * (1 - t);
      pts.push([x, y]);
    }
    const line = new PathMob(pts, Object.assign({ stroke: K.muted, width: 1.5, dash: '6 5', z: 3, cap: 'butt' }, o));
    const end = pts[n], before = pts[n - 2];
    const head = W.chevron(end, [end[0] - before[0], end[1] - before[1]], { stroke: o.stroke || K.muted, width: 1.5, z: 3, len: 9 });
    return { line, head, mobs: [line, head], show: (rt = 0.8) => Succession([Create(line, { runTime: rt }), FadeIn(head, { runTime: 0.2 })]) };
  };
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || nm(ctx), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a few words in the hud, left-aligned at the top left of the free stage (row k)
  const tagAt = (ctx, k = 0) => [ctx.insets.left + (ctx.narrow ? 16 : 14) * ctx.uiScale, ctx.insets.top + (16 + 22 * k) * ctx.uiScale];
  const tagIns = (ctx, rows = 1) => ({ top: Math.ceil((10 + 22 * rows) * ctx.uiScale) });
  const tag = (ctx, s, color = K.muted, k = 0) => Text(s, { space: 'hud', at: tagAt(ctx, k), align: 'left', size: ctx.narrow ? 14 : 16, color, z: 30 });
  // a tween of numbers kept in S[key] (an object of named numbers or points)
  const tween = (obj, to, runTime = 1) => {
    let from = null;
    const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
    return new Anim({ runTime }, {
      begin: () => { from = Object.fromEntries(Object.keys(to).map((k) => [k, Array.isArray(obj[k]) ? obj[k].slice() : obj[k]])); },
      update: (a) => { for (const k of Object.keys(to)) obj[k] = mix(from[k], to[k], a); },
      finish: () => { for (const k of Object.keys(to)) obj[k] = Array.isArray(to[k]) ? to[k].slice() : to[k]; },
    });
  };
  // a blue frame around a world box, for the truth of a tap-on-the-figure guess
  const truthBox = (b) => new PathMob([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], { closed: true, stroke: K.truth, width: 2.5, z: 15, join: 'miter' });

  // ---------------------------------------------------------------- caption colors
  // The local tints in force are exactly those of the last call (the lesson's own list always stays).
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...rm, ...list]);
  }
  // 2d where it means the slide is pink, like AG; the gap's own d stays teal (written out where it stands next to a number)
  const SLIDE = [['2d', K.pink, 'tex']];
  const tl = (s) => s.replace(/d/g, `\\textcolor{${K.teal}}{d}`);

  // ================================================================== the barber shop
  const OP = [1, 0.9, 0.78, 0.66, 0.55];
  const shopBox = (ctx) => (ctx.narrow ? SHOP.boxNarrow : SHOP.box);
  const R1 = CH8.reflector(SHOP.l1), L2 = CH8.reflector(SHOP.l2);
  // the center of image n (n = 0 is the man) and which way it faces
  const MAN_CX = 0.25;
  const cx = (n) => { const t = FIG.imageX(n); return t.a * MAN_CX + t.b; };
  const imgColor = (n) => (n === 0 ? K.white : n % 2 ? K.gold : K.pink);
  // the floor, the two mirrors (each stops at its own wall's ends), the man and his first n images
  function shop(ctx, n = 3, colored = false) {
    const wall = [-40, SHOP.floor, 40, SHOP.top];
    const floor = seg([-40, SHOP.floor], [40, SHOP.floor], { stroke: K.muted, width: 1.5, z: 1 });
    const l1 = CH8.mirror(ctx.scene, SHOP.l1, { name: '', color: K.lav, arrows: false, clip: wall, z: 2 });
    const l2 = CH8.mirror(ctx.scene, SHOP.l2, { name: '', color: K.peri, arrows: false, clip: wall, z: 2 });
    const man = CH8.figure(ctx.scene, FIG.manSpec(), { width: ctx.narrow ? 1.6 : 2, z: 4 });
    const ims = [];
    let prev = man;
    for (let k = 1; k <= n; k++) {
      const im = prev.image(k % 2 ? R1 : L2, { color: colored ? imgColor(k) : K.white, names: false, id: `im${k}` });
      im.set({ opacity: OP[k] });
      ims.push(im);
      prev = im;
    }
    return { floor, l1, l2, man, ims };
  }
  // on phones the figures are small, so the numbers and the flip counts sit a little further from them
  const numY = (ctx) => (ctx.narrow ? 2.75 : SHOP.numY), flipY = (ctx) => (ctx.narrow ? -4.0 : SHOP.flipY);
  const numbers = (ctx, n = 3) => Array.from({ length: n }, (_, k) => label(ctx, String(k + 1), [cx(k + 1), numY(ctx)], K.white, { size: ctx.narrow ? 14 : 18 }));
  // a small arrow under a figure, pointing the way it faces
  const facing = (n) => {
    const c = cx(n), f = FIG.facing(n), y = SHOP.faceY;
    return arrow([c - 0.5 * f, y], [c + 0.5 * f, y], K.white, { width: 2, z: 9 });
  };
  // the mirrors' names at their top ends and the parallel arrow marks
  // the mirrors' names: beside the tops; on phones just above them, clear of the image numbers
  const mirrorNames = (ctx) => (ctx.narrow
    ? [label(ctx, '\\ell_1', [SHOP.l1[0][0], SHOP.top + 0.6], K.lav), label(ctx, '\\ell_2', [SHOP.l2[0][0], SHOP.top + 0.6], K.peri)]
    : [label(ctx, '\\ell_1', [SHOP.l1[0][0] + 0.45, SHOP.top - 0.1], K.lav), label(ctx, '\\ell_2', [SHOP.l2[0][0] - 0.45, SHOP.top - 0.1], K.peri)]);
  const parMarks = (xs, y, colors) => xs.map((x, i) => W.chevron([x, y], [0, 1], { stroke: colors[i], width: 2.5, z: 9, len: 11 }));
  // the tracing of the man, slid by S.tx: an image of a sheet of see-through paper with the man copied on it
  function tracing(ctx, id = 'tracing') {
    const src = CH8.figure(ctx.scene, FIG.tracingSpec(id + '-src'), { look: 'tracing' });
    return src.image(CH8.slider(() => [S.tx, 0]), { color: K.muted, look: 'tracing', names: false, id, z: 6 });
  }

  beat('barber', {
    learn: 'A barber shop with mirrors on facing walls. The man in the chair shows up again and again, deeper and deeper into the mirrors.',
    teach: 'Facing mirrors in a barber shop.',
    ask: 'What happens when a barber shop has mirrors on two facing walls?',
    answer: 'Each mirror also shows what the other mirror shows, so the man in the chair appears again and again, each copy farther away.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    ctx.say();
    frameNow(ctx, shopBox(ctx));
    const sh = (S.sh = shop(ctx, 3));
    await ctx.play(AnimGroup([Create(sh.floor, { runTime: 0.8 }), sh.l1.show(), sh.l2.show()]));
    await ctx.play(sh.man.show({ runTime: 1.2 }));
    for (const im of sh.ims) await ctx.play(im.arrive({ runTime: 1.2 }));
  });

  // ================================================================== images: each from the one before
  beat('images', {
    learn: 'Image 1 is the man seen in the right mirror. Image 2 is image 1 seen in the left mirror. Image 3 is image 2, back in the right mirror.',
    teach: 'Each image comes from the one before.',
    ask: 'Where does each of the three images come from?',
    answer: 'Image 1 is the man reflected in the right mirror; image 2 is image 1 reflected in the left mirror; image 3 is image 2 reflected in the right mirror again.',
  }, async (ctx) => {
    ctx.say();
    S.nums = numbers(ctx, 3);
    await ctx.play(LaggedStart(S.nums.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.3 }));
    const y0 = numY(ctx) + 0.35;
    S.srcArcs = [arcArrow([cx(0), y0], [cx(1) - 0.2, y0], 2.95), arcArrow([cx(1), y0], [cx(2) + 0.2, y0], 3.35), arcArrow([cx(2), y0], [cx(3) - 0.2, y0], 3.75)];
    for (const a of S.srcArcs) await ctx.play(a.show(0.9));
  });

  // ================================================================== same-way: which image faces like the man?
  const SW_SAY = {
    im2: 'Yes: image 2 faces right, like the man. Images 1 and 3 face left, toward him.',
    im1: 'Image 1 faces left, toward him: one reflection reverses the facing. Image 2, reflected twice, faces right again.',
    im3: 'Image 3 was reflected three times, so it faces left. Image 2, reflected twice, faces right, like the man.',
  };
  beat('same-way', {
    learn: 'The man faces right: his nose, his knees and his shoe point right. Tap the image that faces the same way he does.',
    teach: 'Tap the image that faces right.',
    ask: 'The man faces right. Which of the three images faces the same way?',
    answer: 'Image 2. Image 1 and image 3 face left; image 2, reflected twice, faces right like the man.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh;
    await ctx.play(fadeAll(S.srcArcs.flatMap((a) => a.mobs), 0.4));
    S.srcArcs = null;
    await ctx.play(LaggedStart(sh.ims.map((im) => im.flash()), { lagRatio: 0.5 }));
    const items = sh.ims.map((im, i) => {
      const c = cx(i + 1);
      const hit = new PathMob([[c - 1.3, SHOP.floor], [c + 1.3, SHOP.floor], [c + 1.3, 2.1], [c - 1.3, 2.1]], { closed: true, stroke: 'none', width: 0, z: 40, style: { fill: '#000000', fillOpacity: 0 }, attrs: { 'data-image': `im${i + 1}` } });
      return { id: `im${i + 1}`, mob: im.pickable().mob, hit, label: `image ${i + 1}` };
    });
    const w = (S.pick = W.choice(ctx.scene, items));
    S.hits = items.map((it) => it.hit);
    const g = await ctx.ask(w, { default: 'im2' });
    say(ctx, SW_SAY[g] || SW_SAY.im2, 'Image 2 faces the same way.');
    S.faces = [0, 1, 2, 3].map(facing);
    await ctx.play(LaggedStart(S.faces.map((f) => f.show(0.4)), { lagRatio: 0.3 }));
    const c = cx(2);
    S.truth = truthBox([c - 1.35, SHOP.floor - 0.15, c + 1.35, 2.1]);
    await ctx.play(Create(S.truth, { runTime: 0.8 }));
    if (g === 'im2') {
      S.check = W.mark([c + 1.35, 2.1], true, { dx: 14 * ctx.uiScale, dy: -12 * ctx.uiScale });
      await ctx.play(Create(S.check, { runTime: 0.5 }));
    }
  });

  // ================================================================== flips: each reflection reverses the facing
  beat('flips', {
    learn: 'Each reflection flips the figure over and reverses its facing. One flip: left. A second flip: right again. A third: left again.',
    teach: 'Each reflection reverses the facing.',
    ask: 'Why do the images take turns facing left and right?',
    answer: 'Each reflection flips the figure over, which reverses its facing. Image 1 has one flip (left), image 2 two (right), image 3 three (left).',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh;
    const old = [S.truth, S.check, ...(S.hits || [])];
    S.truth = null; S.check = null; S.hits = null;
    await ctx.play(fadeAll(old, 0.4));
    for (const m of old) if (m && m.scene) ctx.scene.remove(m);
    S.flipWords = sh.ims.map((im, i) => words(ctx, i ? `${i + 1} flips` : '1 flip', [cx(i + 1), flipY(ctx)], imgColor(i + 1), { size: ctx.narrow ? 12 : 15 }));
    for (let i = 0; i < 3; i++) {
      const im = sh.ims[i];
      im.set({ color: imgColor(i + 1), width: ctx.narrow ? 1.6 : 2 });
      await ctx.play(AnimGroup([im.flash(), Write(S.flipWords[i], { runTime: 0.5 })]));
    }
  });

  // ================================================================== tracing: see-through paper
  beat('tracing', {
    learn: 'Copy the man onto see-through paper: that copy is a *tracing*. We can slide it around without turning it, or turn the paper over.',
    teach: 'A tracing: a copy on see-through paper.',
    ask: 'What is a tracing, and what can we do with it?',
    answer: 'A copy of the figure on see-through paper. It can be slid anywhere without turning, or the paper can be turned over.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([...S.faces.flatMap((f) => f.mobs), ...S.flipWords], 0.4));
    S.faces = null; S.flipWords = null;
    S.tx = 0;
    S.tr = tracing(ctx);
    await ctx.play(S.tr.arrive({ how: 'fade', runTime: 0.9 }));
    await ctx.play(S.tr.flash());
  });

  // ================================================================== slide-2: drag the tracing onto image 2 (habit d)
  const SL_DONE = 'It fits exactly: sliding the tracing, without turning it, carries the man onto image 2.';
  beat('slide-2', {
    learn: 'Drag the white dot on the tracing to the left, onto image 2. Does the tracing fit there without turning the paper over?',
    teach: 'Drag the tracing’s dot onto image 2.',
    ask: 'Slide the tracing of the man onto image 2. Does it fit without turning the paper over?',
    answer: 'Yes: a plain slide to the left, without turning, lays the tracing exactly on image 2.',
  }, async (ctx) => {
    ctx.say();
    const target = cx(2) - cx(0); // −8
    if (ctx.rebuilding) { S.tx = target; say(ctx, SL_DONE, 'A slide fits image 2.'); return; }
    S.tx = 0;
    const h = SHOP.handle;
    const w = W.dragPoint(ctx.scene, [h[0], h[1]], { bounds: [h[0] + target - 1, h[1], h[0] + 1, h[1]], label: 'The white dot on the tracing: drag it left onto image 2' });
    S.drags = [w];
    let done = false;
    w.on((v) => {
      let x = Math.round((v[0] - h[0]) * 10) / 10;
      if (Math.abs(x - target) < 0.35) x = target;
      if (Math.abs(x + h[0] - v[0]) > 1e-9) { w.setDraft([x + h[0], h[1]]); return; }
      S.tx = x;
      if (!done && x === target) { done = true; say(ctx, SL_DONE, 'A slide fits image 2.'); }
      ctx.poke();
    });
    await ctx.explore({ done: () => done });
    w.lock();
    await leave(ctx);
  });

  // ================================================================== slide-1: image 1 needs the paper turned over
  beat('slide-1', {
    learn: 'Now the tracing slides onto image 1. It faces the wrong way, so it won’t fit until the paper is turned over.',
    teach: 'Image 1 needs a flip; image 2 only a slide.',
    ask: 'Why does the tracing fit image 1 only after the paper is turned over?',
    answer: 'Image 1 faces left and the slid tracing still faces right: sliding never changes the facing. Turning the paper over (a flip) makes it face left and fit.',
  }, async (ctx) => {
    ctx.say();
    for (const w of S.drags || []) for (const m of w.mobs || []) if (m.scene) ctx.scene.remove(m);
    S.drags = null;
    const sh = S.sh, tr = S.tr;
    await ctx.play(tween(S, { tx: cx(1) - cx(0) }, 1.4));
    // the nose and the shoe point the wrong way: they pulse, the tracing's and image 1's
    const nose = (f, k) => [f.paths[k], f.paths[k === 7 ? 4 : 3]];
    await ctx.play(Indicate([...nose(tr, 7), ...nose(sh.ims[0], 6)], { scale: 1.4, runTime: 1 }));
    // image 1 is x -> 4 - x and the slid tracing x -> x + tx, so the fold that lays one on the other is the line x = (4 + tx) / 2
    const m = (FIG.imageX(1).b + S.tx) / 2;
    await ctx.play(tr.moveBy(CH8.reflector([[m, -3], [m, 3]]), { runTime: 1.4 }));
    await ctx.play(tr.flash());
  });

  // ================================================================== translation: a slide without turning
  const slideArrow = (from, to) => arrow([cx(from), SHOP.arrowY], [cx(to), SHOP.arrowY], K.pink, { z: 9 });
  beat('translation', {
    learn: 'Think of a *translation* as sliding a figure without turning it. Image 2 is a *translation image* of the man.',
    teach: 'A slide without turning: a translation.',
    ask: 'What is a translation? Which image is a translation image of the man?',
    answer: 'Sliding a figure from one place to another without turning it. Image 2 is a translation image of the man: the slid tracing fits it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.tr.hide({ runTime: 0.4 }));
    S.tx = 0;
    S.tr = tracing(ctx, 'tracing2');
    await ctx.play(S.tr.arrive({ how: 'fade', runTime: 0.5 }));
    S.arrow2 = slideArrow(0, 2);
    await ctx.play(AnimGroup([tween(S, { tx: cx(2) - cx(0) }, 1.6), S.arrow2.show(1.6)]));
    await ctx.play(S.tr.hide({ runTime: 0.6 }));
    S.tr = null;
  });

  // ================================================================== two-mirrors: two reflections in parallel mirrors
  beat('two-mirrors', {
    learn: 'Image 2 came from two reflections in a row: in the right mirror ℓ₁, then in the left one, ℓ₂. Matching arrow marks say they are parallel.',
    teach: 'Two reflections: in ℓ₁, then in ℓ₂.',
    ask: 'How was image 2 made from the man?',
    answer: 'By two reflections in a row: first in the right mirror ℓ₁ (giving image 1), then in the left mirror ℓ₂. The two mirrors are parallel.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh;
    S.mnames = mirrorNames(ctx);
    S.marks = parMarks([SHOP.l1[0][0], SHOP.l2[0][0]], -1.0, [K.lav, K.peri]);
    await ctx.play(AnimGroup([...S.mnames.map((l) => Write(l, { runTime: 0.5 })), ...S.marks.map((m) => FadeIn(m, { runTime: 0.5 }))]));
    // the two folds replay as white copies: the man into image 1, then image 1 into image 2
    const f1 = sh.man.image(R1, { color: K.white, names: false, id: 'f1', z: 7 });
    const f2 = f1.image(L2, { color: K.white, names: false, id: 'f2', z: 7 });
    await ctx.play(f1.arrive({ runTime: 1.2 }));
    await ctx.play(f2.arrive({ runTime: 1.4 }));
    await ctx.play(AnimGroup([f1.hide({ runTime: 0.6 }), f2.hide({ runTime: 0.6 })]));
  });

  // ================================================================== composite (card)
  beat('composite', {
    learn: 'Doing one transformation and then another makes a single new transformation, called their *composite*.',
    teach: 'Composite: one move, then another.',
    ask: 'What is the composite of two transformations?',
    answer: 'The single transformation you get by doing the first one and then the second. Reflecting in ℓ₁ and then in ℓ₂ is one composite: it carries the man straight to image 2.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = CH8.card(ctx.scene, { title: 'Composite', text: 'One transformation followed by another. Here: reflect in ℓ₁, then reflect in ℓ₂.' }));
    await ctx.play(frame(ctx, shopBox(ctx), card.inset(), 0.7));
    await ctx.play(card.show());
    await ctx.play(ShowPassingFlash(S.arrow2.line, { color: K.white, runTime: 1 }));
  });

  // ================================================================== definition (card)
  beat('definition', {
    learn: 'To make that exact, a *translation* is defined as the composite of two reflections through parallel lines.',
    teach: 'Definition of a translation.',
    ask: 'How is a translation defined?',
    answer: 'A transformation is a translation if and only if it is the composite of two reflections, one after the other, through parallel lines.',
  }, async (ctx) => {
    ctx.say();
    const old = S.card;
    const card = (S.card = CH8.card(ctx.scene, { title: 'Translation', text: 'The composite of two reflections through parallel lines.' }));
    await ctx.play(old.hide());
    await ctx.play(card.show());
    await ctx.play(AnimGroup([S.sh.l1.flash(), S.sh.l2.flash(), ...S.marks.map((m) => Indicate(m, { scale: 1.6, runTime: 0.8 }))]));
  });

  // ================================================================== the triangles
  const triBox = (ctx) => (ctx.narrow ? TRI.boxNarrow : TRI.box);
  // the gap's dimension line; higher on phones, where the names of D and G reach well above the points
  const dimY = (ctx) => (ctx.narrow ? 4.4 : TRI.dimY);
  // the triangle moves with S.t.off; ℓ₂ sits at S.t.l2
  const A_ = () => FIG.add(TRI.A, S.t.off), B_ = () => FIG.add(A_(), TRI.dB), C_ = () => FIG.add(A_(), TRI.dC);
  const L1 = () => FIG.l1(), L2line = () => FIG.l2(S.t.l2);
  const T1 = CH8.reflector(L1), T2 = CH8.reflector(L2line);
  function triangles(ctx, box, o = {}) {
    const clip = within(ctx, box);
    const nAt = ctx.narrow ? 1.23 : 0.94; // on phones the names sit above the tips, over the gap's dimension line
    const l1 = CH8.mirror(ctx.scene, L1, { name: 'ℓ₁', clip, nameAt: nAt, nameSide: 1, size: nm(ctx), z: 2 });
    const l2 = CH8.mirror(ctx.scene, L2line, { name: 'ℓ₂', color: K.peri, clip, nameAt: nAt, nameSide: -1, size: nm(ctx), z: 2 });
    const marks = [W.chevron(() => [TRI.l1x, TRI.markY], [0, 1], { stroke: K.lav, width: 2.5, z: 3, len: 11 }), W.chevron(() => [S.t.l2, TRI.markY], [0, 1], { stroke: K.peri, width: 2.5, z: 3, len: 11 })];
    const names = o.names ?? true;
    const abc = CH8.figure(ctx.scene, { id: 'abc', paths: [{ pts: ['A', 'B', 'C'], closed: true }], points: {
      A: { p: A_, nameDeg: 60 }, B: { p: B_, nameDeg: 60 }, C: { p: C_, nameDeg: -125 },
    } }, { size: nm(ctx), z: 6, names });
    const def = abc.image(T1, { color: K.gold, prime: '', rename: { A: 'D', B: 'E', C: 'F' }, id: 'def', names });
    const ghi = def.image(T2, { color: K.pink, prime: '', rename: { D: 'G', E: 'H', F: 'I' }, id: 'ghi', names });
    return { l1, l2, marks, abc, def, ghi };
  }
  const showMirrors = (t) => AnimGroup([t.l1.show(), t.l2.show(), ...t.marks.map((m) => FadeIn(m, { runTime: 0.6 }))]);
  // On phones the triangle scene is small. In the drag and the count only A, D and G keep their names, and the count frames
  // the track AG alone: △GHI (all but G) and the other two tracks step aside until the isometry beat brings them back.
  const sideNames = (t) => [t.abc, t.def, t.ghi].flatMap((f) => f.names.slice(1));
  const offTrack = (t) => [...t.ghi.paths, ...t.ghi.dots.slice(1), ...(S.tracks || []).slice(1)];
  const countBox = (ctx) => (ctx.narrow ? TRI.countBoxNarrow : TRI.box);
  beat('triangles', {
    learn: '△ABC through ℓ₁ gives △DEF; △DEF through ℓ₂ gives △GHI. The mirrors are parallel, so △GHI is a translation image of △ABC.',
    teach: '△ABC to △DEF (in ℓ₁) to △GHI (in ℓ₂).',
    ask: 'How is △GHI made from △ABC, and why is it a translation image?',
    answer: '△ABC is reflected through ℓ₁ to △DEF, and △DEF through ℓ₂ to △GHI. Since ℓ₁ ∥ ℓ₂, the composite is a translation, so △GHI is a translation image of △ABC.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.t = { off: [0, 0], l2: TRI.l2x };
    frameNow(ctx, triBox(ctx));
    const t = (S.tri = triangles(ctx, TRI.dragBox));
    await ctx.play(showMirrors(t));
    await ctx.play(t.abc.show({ runTime: 0.9 }));
    await ctx.play(t.def.arrive({ runTime: 1.3 }));
    await ctx.play(t.ghi.arrive({ runTime: 1.3 }));
  });

  // ================================================================== tracks: how are AG, BH and CI related?
  const TK_SAY = {
    'par-eq': 'Yes: parallel and equally long, 12 each. And each track crosses both mirrors at right angles.',
    'par-diff': 'Parallel, yes, but all three are 12 long: the tracing doesn’t stretch, so every corner slides the same distance.',
    meet: 'They never meet: all three are parallel and 12 long, and each one crosses both mirrors at right angles.',
  };
  const trackOf = (k) => seg(() => S.tri.abc.p(k), () => S.tri.ghi.p(k), { stroke: K.pink, width: 2, dash: '7 5', cap: 'butt', z: 5 });
  beat('tracks', {
    learn: 'A tracing of △ABC slides onto △GHI along the tracks AG, BH and CI. How are the tracks related? Tap a box below.',
    teach: 'Tap the box that relates the tracks.',
    ask: 'A tracing of △ABC slides onto △GHI along the tracks AG, BH and CI. How are the tracks related?',
    answer: 'They are parallel and equally long (12 each here), and each crosses both mirrors at right angles.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    t.def.set({ opacity: 0.35 });
    const ghost = t.abc.copy({ id: 'abc-tracing', look: 'tracing', names: false });
    S.ghost = ghost;
    await ctx.play(ghost.show({ runTime: 0 }));
    S.tracks = ['A', 'B', 'C'].map(trackOf);
    const v = [t.ghi.p('A')[0] - t.abc.p('A')[0], 0];
    for (const m of S.tracks) { m.partial = [0, 0]; ctx.scene.add(m); }
    const grow = new Anim({ runTime: 1.8 }, { update: (a) => { for (const m of S.tracks) m.partial = [0, a]; }, finish: () => { for (const m of S.tracks) m.partial = [0, 1]; } });
    await ctx.play(AnimGroup([ghost.moveBy(CH8.slider(v), { runTime: 1.8 }), grow]));
    await ctx.play(ghost.hide({ runTime: 0.4 }));
    S.ghost = null;
    const w = (S.opts = options(ctx, [
      { id: 'par-eq', text: 'Parallel and equally long' }, { id: 'meet', text: 'They meet at one point' }, { id: 'par-diff', text: 'Parallel, of different lengths' },
    ]));
    await ctx.play(frame(ctx, triBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'par-eq' });
    say(ctx, TK_SAY[g] || TK_SAY['par-eq'], 'Tracks: parallel, equal, ⊥ to mirrors.');
    await ctx.play(w.reveal('par-eq'));
    // the same length on all three, and a right angle wherever a track crosses a mirror
    S.trackLen = tag(ctx, 'AG = BH = CI = 12', K.pink, 0);
    await ctx.play(frame(ctx, triBox(ctx), Object.assign({ bottom: w.inset().bottom }, tagIns(ctx, 1)), 0.5));
    await ctx.play(Write(S.trackLen, { runTime: 0.7 }));
    S.squares = [];
    for (const k of ['A', 'B', 'C']) for (const xf of [() => TRI.l1x, () => S.t.l2]) {
      const y = () => t.abc.p(k)[1];
      S.squares.push(AN.arc(ctx.scene, () => [xf(), y()], () => [xf() - 1, y()], () => [xf(), y() + 1], { right: true, rpx: ctx.narrow ? 7 : 9, color: K.white, width: 1.5, fill: 0, label: '', z: 9 }));
    }
    await ctx.play(LaggedStart(S.squares.map((s) => s.show()), { lagRatio: 0.15 }));
  });

  // ================================================================== magnitude
  beat('magnitude', {
    learn: 'Every point slides the same distance: 12 here, the length of AG. That distance is the *magnitude* of the translation.',
    teach: 'AG is the magnitude of the translation.',
    ask: 'What is the magnitude of a translation?',
    answer: 'The distance every point slides, the same for all of them: here AG = BH = CI = 12.',
  }, async (ctx) => {
    ctx.say();
    const old = S.opts ? others(ctx, [...S.tri.l1.mobs, ...S.tri.l2.mobs, ...S.tri.marks, ...S.tri.abc.mobs, ...S.tri.def.mobs, ...S.tri.ghi.mobs, ...S.tracks, ...S.squares, S.trackLen]) : [];
    S.opts = null;
    await ctx.play(AnimGroup([fadeAll([...old, ...S.squares], 0.4), frame(ctx, triBox(ctx), tagIns(ctx, 1), 0.6)]));
    S.squares = null;
    await ctx.play(AnimGroup([ShowPassingFlash(S.tracks[0], { color: K.white, runTime: 1 }), Indicate(S.trackLen, { scale: 1.15, runTime: 1 })]));
    // on phones the readout at the top already says 12, and A's name leaves no room for a label on the track
    if (ctx.narrow) return;
    S.agLen = label(ctx, '12', () => [S.tri.abc.p('A')[0] + 1.3, S.tri.abc.p('A')[1]], K.pink, { dy: -14 * ctx.uiScale, size: 17 });
    await ctx.play(Write(S.agLen, { runTime: 0.5 }));
  });

  // ================================================================== guess-2d: the slide against the gap
  // a teal dimension line from x0 to x1 at height y, with end ticks and a label
  function dim(ctx, x0, x1, y, color, tex, o = {}) {
    const X0 = () => pt(x0), X1 = () => pt(x1), Y = () => pt(y);
    const k = 0.22;
    const line = seg(() => [X0(), Y()], () => [X1(), Y()], { stroke: color, width: 2.5, z: 9, cap: 'butt' });
    const t0 = seg(() => [X0(), Y() - k], () => [X0(), Y() + k], { stroke: color, width: 2.5, z: 9, cap: 'butt' });
    const t1 = seg(() => [X1(), Y() - k], () => [X1(), Y() + k], { stroke: color, width: 2.5, z: 9, cap: 'butt' });
    const lab = tex ? label(ctx, tex, () => [(X0() + X1()) / 2, Y()], color, { dy: (o.below ? 14 : -14) * ctx.uiScale, size: ctx.narrow ? 15 : 18 }) : null;
    const mobs = [line, t0, t1, ...(lab ? [lab] : [])];
    return { mobs, show: (rt = 0.7) => AnimGroup([Create(line, { runTime: rt }), Create(t0, { runTime: rt * 0.6 }), Create(t1, { runTime: rt * 0.6 }), ...(lab ? [Write(lab, { runTime: 0.5 })] : [])]) };
  }
  const G2_SAY = {
    '2d': 'Yes: the slide is twice the gap. Here $d$ is 6 and AG is 12. Next, drag things around to test other places.',
    dep: 'A fair worry. Here $d$ is 6 and AG is 12, twice the gap. Next, drag the triangle and the mirror to test other places.',
    d: 'Look at the brackets: it takes two copies of the gap to fill AG. Here $d$ is 6 and AG is 12.',
  };
  beat('guess-2d', {
    learn: 'Call the gap between the parallel mirrors $d$. How long is the slide AG, compared with $d$? Tap a box below.',
    teach: 'Tap the box that compares AG with $d$.',
    ask: 'The mirrors are d apart. How long is the slide AG, compared with d?',
    answer: 'AG = 2d: the slide is twice the gap between the mirrors (here d = 6 and AG = 12).',
  }, async (ctx) => {
    ctx.say();
    S.gap = dim(ctx, () => TRI.l1x, () => S.t.l2, dimY(ctx), K.teal, 'd');
    await ctx.play(S.gap.show());
    const w = (S.opts = options(ctx, [{ id: 'd', text: 'AG = d' }, { id: '2d', text: 'AG = 2d' }, { id: 'dep', text: 'It depends where △ABC is' }]));
    await ctx.play(frame(ctx, triBox(ctx), Object.assign({ bottom: w.inset().bottom }, tagIns(ctx, 1)), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: '2d' });
    tints(ctx, SLIDE);
    say(ctx, G2_SAY[g] || G2_SAY['2d'], 'Here AG = 12 = $2d$.');
    await ctx.play(w.reveal('2d'));
    // two copies of the gap drop onto AG and fill it exactly
    const A = S.tri.abc.p('A'), yA = A[1] - 0.32;
    S.cp = { x: [TRI.l1x, TRI.l1x], y: dimY(ctx) };
    // each copy keeps its own d, so "d + d = AG" reads on screen
    const c1 = dim(ctx, () => S.cp.x[0], () => S.cp.x[0] + (S.t.l2 - TRI.l1x), () => S.cp.y, K.teal, 'd', { below: true });
    const c2 = dim(ctx, () => S.cp.x[1], () => S.cp.x[1] + (S.t.l2 - TRI.l1x), () => S.cp.y, K.teal, 'd', { below: true });
    S.copies = [c1, c2];
    for (const c of S.copies) for (const m of c.mobs) ctx.scene.add(m);
    const d = S.t.l2 - TRI.l1x;
    await ctx.play(tween(S.cp, { x: [A[0], A[0] + d], y: yA }, 1.4));
    await ctx.play(AnimGroup(S.copies.flatMap((c) => c.mobs.map((m) => Indicate(m, { scale: 1.05, runTime: 0.8 })))));
  });

  // ================================================================== drag: move the triangle and ℓ₂ (habit d)
  const fmt = (v) => CH5.len(v, { dp: 1 });
  const DR_DONE = 'Wherever they go, AG stays exactly twice $d$.';
  beat('drag', {
    learn: 'Drag the triangle by the white dot at A, and the violet mirror by the white dot at its foot. Watch the teal $d$ and the pink AG.',
    teach: 'Drag the white dots at A and on ℓ₂.',
    ask: 'As the triangle and the second mirror move, how do AG and d change?',
    answer: 'Both change, but AG is always exactly 2d: for example d = 5 gives AG = 10.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    const old = others(ctx, [...t.l1.mobs, ...t.l2.mobs, ...t.marks, ...t.abc.mobs, ...t.def.mobs, ...t.ghi.mobs, ...S.tracks, ...S.gap.mobs]);
    S.opts = null; S.copies = null; S.trackLen = null; S.agLen = null;
    S.tri.def.set({ opacity: 1 });
    await ctx.play(fadeAll([...old, ...(ctx.narrow ? sideNames(t) : [])], 0.4));
    S.rd = tag(ctx, '', K.teal, 0);
    S.ra = tag(ctx, '', K.pink, 1);
    const upd = () => {
      const d = S.t.l2 - TRI.l1x, ag = S.tri.ghi.p('A')[0] - S.tri.abc.p('A')[0];
      S.rd.setContent(`d = ${fmt(d)}`);
      S.ra.setContent(`AG = ${fmt(ag)}`);
    };
    upd();
    S.rd.addUpdater(upd);
    const st = ctx.store;
    st.moved = st.moved || { A: false, M: false };
    const count = () => (st.moved.A ? 1 : 0) + (st.moved.M ? 1 : 0);
    S.counter = tag(ctx, `moved: ${count()} of 2`, K.muted, 2);
    await ctx.play(AnimGroup([frame(ctx, ctx.narrow ? TRI.dragBoxNarrow : TRI.dragBox, tagIns(ctx, 3), 0.7), Write(S.rd, { runTime: 0.5 }), Write(S.ra, { runTime: 0.5 }), Write(S.counter, { runTime: 0.4 })]));
    if (ctx.rebuilding) { S.counter.setContent('moved: 2 of 2'); say(ctx, DR_DONE, 'AG stays $2d$.'); return; }
    const done = () => { S.counter.setContent(`moved: ${count()} of 2`); if (count() === 2) say(ctx, DR_DONE, 'AG stays $2d$.'); };
    const snap = (v) => Math.round(v / TRI.snap) * TRI.snap;
    const wa = W.dragPoint(ctx.scene, A_(), { bounds: TRI.aBox, label: 'The white dot at A: drag it to move the triangle' });
    wa.on((v) => {
      const q = [snap(v[0]), snap(v[1])];
      if (Math.abs(q[0] - v[0]) > 1e-9 || Math.abs(q[1] - v[1]) > 1e-9) { wa.setDraft(q); return; }
      S.t.off = [FIG.r3(q[0] - TRI.A[0]), FIG.r3(q[1] - TRI.A[1])];
      if (!st.moved.A && FIG.dist(q, TRI.A) > 0.25) { st.moved.A = true; done(); }
      ctx.poke();
    });
    const wm = W.dragPoint(ctx.scene, [S.t.l2, TRI.handleY], { bounds: [TRI.l2Range[0], TRI.handleY, TRI.l2Range[1], TRI.handleY], label: 'The white dot at the foot of the violet mirror: drag it sideways' });
    wm.on((v) => {
      const x = snap(v[0]);
      if (Math.abs(x - v[0]) > 1e-9) { wm.setDraft([x, TRI.handleY]); return; }
      S.t.l2 = FIG.r3(x);
      if (!st.moved.M && Math.abs(x - TRI.l2x) > 0.25) { st.moved.M = true; done(); }
      ctx.poke();
    });
    S.drags = [wa, wm];
    await ctx.explore({ done: () => count() === 2 });
    for (const w of S.drags) w.lock();
    await leave(ctx);
  });

  // ================================================================== why-need: examples are not a reason
  beat('why-need', {
    learn: 'Every place we tried gave AG = $2d$. But trying places only gives examples. Why must the slide be exactly twice the gap?',
    teach: 'Why is AG always $2d$?',
    ask: 'Why doesn’t the drag settle the question?',
    answer: 'It shows many examples, not a reason: we want to see why the slide must be twice the gap, wherever the triangle starts.',
  }, async (ctx) => {
    ctx.say();
    for (const w of S.drags || []) for (const m of w.mobs || []) if (m.scene) ctx.scene.remove(m);
    S.drags = null;
    await ctx.play(AnimGroup([tween(S.t, { off: [0, 0], l2: TRI.l2x }, 1), fadeAll([S.rd, S.ra, S.counter], 0.5)]));
    S.rd = null; S.ra = null; S.counter = null;
    const t = S.tri;
    await ctx.play(AnimGroup([frame(ctx, countBox(ctx), {}, 0.6), ...(ctx.narrow ? [fadeAll(offTrack(t), 0.5)] : [])]));
    for (const f of [t.abc, t.ghi]) f.set({ opacity: 0.35 });
    t.def.set({ opacity: 0.35 });
    for (const m of S.tracks.slice(1)) m.set({ opacity: 0.25 });
    await ctx.play(ShowPassingFlash(S.tracks[0], { color: K.white, runTime: 1 }));
    S.qm = label(ctx, '?', ctx.narrow ? [-2.6, 4.7] : [-1.8, 2.5], K.muted, { size: ctx.narrow ? 22 : 28 });
    await ctx.play(Write(S.qm, { runTime: 0.5 }));
  });

  // ================================================================== why-idea: what does a reflection tell us? (habit a)
  const yA = () => TRI.A[1];
  const cut = (x) => seg([x, yA() - 0.25], [x, yA() + 0.25], { stroke: K.white, width: 2.5, z: 10, cap: 'butt' });
  beat('why-idea', {
    learn: 'What does a reflection tell us? How far a point and its image are from the mirror. So cut AG where it meets each mirror.',
    teach: 'Cut AG where it meets each mirror.',
    ask: 'What does a reflection tell us, and where should the track AG be cut to use it?',
    answer: 'How far a point and its image are from the mirror: just as far on both sides. So cut AG where it crosses ℓ₁ and ℓ₂; each piece then runs between a point and a mirror.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll([S.qm], 0.3));
    S.qm = null;
    await ctx.wait(1.2); // the question stands for a moment before the cuts answer it
    const t = S.tri;
    await ctx.play(AnimGroup([t.l1.flash(), t.l2.flash()]));
    S.cuts = [TRI.l1x, TRI.l2x].map(cut);
    await ctx.play(LaggedStart(S.cuts.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.5 }));
  });

  // ================================================================== through-d: why D is on AG
  beat('through-d', {
    learn: 'D is on AG too: AD and DG both cross the parallel mirrors at right angles, so they run in one straight line through D. Cut there as well.',
    teach: 'D is on AG: cut there too.',
    ask: 'Why does the track AG pass through D?',
    answer: 'AD crosses ℓ₁ at right angles (ℓ₁ is the perpendicular bisector of AD), and DG crosses ℓ₂ at right angles. The mirrors are parallel, so AD and DG run the same way across them, in one line through D.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri, P0 = FIG.pieces();
    t.def.set({ opacity: 1 });
    await ctx.play(Indicate([...t.def.dots.slice(0, 1), ...t.def.names.slice(0, 1)], { scale: 1.6, runTime: 0.8 }));
    // A to D, then D to G, each square to its mirror
    const legs = [seg(TRI.A, P0.D, { stroke: K.white, width: 3, z: 8 }), seg(P0.D, P0.G, { stroke: K.white, width: 3, z: 8 })];
    const sq = [TRI.l1x, TRI.l2x].map((x) => AN.arc(ctx.scene, [x, yA()], [x - 1, yA()], [x, yA() + 1], { right: true, rpx: ctx.narrow ? 7 : 9, color: K.white, width: 1.5, fill: 0, label: '', z: 9 }));
    for (let i = 0; i < 2; i++) await ctx.play(AnimGroup([Create(legs[i], { runTime: 0.7 }), sq[i].show()]));
    const cd = cut(P0.D[0]);
    S.cuts.push(cd);
    await ctx.play(Create(cd, { runTime: 0.4 }));
    await ctx.play(fadeAll([...legs, ...sq], 0.5));
  });

  // ================================================================== pieces: s and s
  const P = FIG.pieces();
  const piece = (x0, x1) => seg([x0, yA()], [x1, yA()], { stroke: K.white, width: 4, z: 8, cap: 'butt' });
  const pieceLab = (ctx, tex, x0, x1) => label(ctx, tex, [(x0 + x1) / 2, yA()], K.white, { dy: -15 * ctx.uiScale, size: ctx.narrow ? 14 : 17 });
  beat('pieces', {
    learn: 'A reflection puts each image just as far past the mirror. A is $s$ from ℓ₁, so D is $s$ past it. Both pieces are $s$ long.',
    teach: 'A to ℓ₁: $s$. ℓ₁ to D: $s$.',
    ask: 'Why are the first two pieces of AG both s long?',
    answer: 'A is s from ℓ₁, and its reflection D is just as far from ℓ₁ on the other side (ℓ₁ is the perpendicular bisector of AD). So A to ℓ₁ and ℓ₁ to D are both s.',
  }, async (ctx) => {
    ctx.say();
    const A = TRI.A[0], D = P.D[0];
    S.pc = [piece(A, TRI.l1x), piece(TRI.l1x, D)];
    S.pl = [pieceLab(ctx, 's', A, TRI.l1x), pieceLab(ctx, 's', TRI.l1x, D)];
    for (let i = 0; i < 2; i++) await ctx.play(AnimGroup([Create(S.pc[i], { runTime: 0.6 }), Write(S.pl[i], { runTime: 0.5 })]));
    await ctx.play(AnimGroup(S.pc.map((m) => Indicate(m, { scale: 1.05, runTime: 0.8 }))));
  });

  // ================================================================== pieces-2: d − s and d − s; AG = 2s + 2(d − s)
  const E0 = '\\mathrm{AG} = s + s + (d - s) + (d - s)', E1 = '\\mathrm{AG} = 2s + 2(d - s)';
  const E2 = `\\mathrm{AG} = 2s + ${tl('2d')} - 2s`, E3 = '\\mathrm{AG} = 2d';
  const eqPlace = (ctx) => (ctx.narrow ? 'bottom' : 'right');
  beat('pieces-2', {
    learn: 'D is $s$ past the first mirror, so $d - s$ short of the second, and G lands $d - s$ beyond it. Add the four pieces, then pair up the equal ones.',
    teach: '$\\mathrm{AG} = 2s + 2(d - s)$.',
    ask: 'Why are the last two pieces of AG both d − s long, and what does that make AG?',
    answer: 'The mirrors are d apart and D is s past ℓ₁, so D is d − s from ℓ₂; its reflection G is d − s beyond ℓ₂. Adding the four pieces: AG = s + s + (d − s) + (d − s) = 2s + 2(d − s).',
  }, async (ctx) => {
    tints(ctx, []); // here 2d is two copies of the gap, so its d stays teal
    ctx.say();
    const D = P.D[0], G = P.G[0];
    S.pc.push(piece(D, TRI.l2x), piece(TRI.l2x, G));
    S.pl.push(pieceLab(ctx, tl('d - s'), D, TRI.l2x), pieceLab(ctx, tl('d - s'), TRI.l2x, G));
    // the two short pieces: labels below the track (G's name sits above), pushed apart sideways; on phones, where each
    // piece is shorter than its label, the second label sits a row lower so the two never touch
    S.pl[2].dy = (ctx.narrow ? 16 : 15) * ctx.uiScale; S.pl[3].dy = (ctx.narrow ? 36 : 15) * ctx.uiScale;
    S.pl[2].dx = (ctx.narrow ? -2 : -4) * ctx.uiScale; S.pl[3].dx = (ctx.narrow ? 8 : 4) * ctx.uiScale;
    for (let i = 2; i < 4; i++) await ctx.play(AnimGroup([Create(S.pc[i], { runTime: 0.6 }), Write(S.pl[i], { runTime: 0.5 })]));
    const q = (S.eq = CH8.eqs(ctx.scene, { place: eqPlace(ctx), width: ctx.narrow ? (ctx.size.w - 120) / ctx.uiScale : 300 }));
    q.add('e1', E0);
    await ctx.play(frame(ctx, countBox(ctx), q.inset(), 0.7));
    // the sum writes itself from the pieces: each term flies in from its piece's label
    await ctx.play(E.TransformMatchingTex(new Label('\\mathrm{AG} =', { space: 'hud', at: [0, 0] }), q.line('e1'), { extra: S.pl, runTime: 1.5 }));
    await ctx.wait(0.4);
    // equal pieces pair up: s + s is 2s, and the two (d − s) are 2(d − s)
    await ctx.play(q.morph('e1', E1, { key: [['s + s', '2s']], runTime: 1.2 }));
  });

  // ================================================================== cancel: open the bracket (habit c)
  beat('cancel', {
    learn: `Multiply out the bracket, as the distributive property allows: 2 times $(d - s)$ is $${tl('2d')} - 2s$.`,
    teach: `$${E2}$.`,
    ask: 'What does multiplying out the bracket give?',
    answer: '2(d − s) = 2d − 2s, so AG = 2s + 2d − 2s.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eq.morph('e1', E2, { runTime: 1.3 }));
  });

  // ================================================================== two-d: the s terms cancel (habit c)
  beat('two-d', {
    learn: 'The $2s$ and $-2s$ cancel: $\\mathrm{AG} = 2d$, and $s$, set by where A starts, is gone. Other starting places split AG differently but give $2d$ too.',
    teach: '$\\mathrm{AG} = 2d$.',
    ask: 'Why does AG = 2d not depend on where A starts?',
    answer: 'The terms 2s and −2s cancel, so s, which depends on where A is, drops out: AG = 2d.',
  }, async (ctx) => {
    tints(ctx, SLIDE);
    ctx.say();
    await ctx.play(S.eq.morph('e1', E3, { runTime: 1.3 }));
    await ctx.play(AnimGroup([Indicate(S.eq.line('e1'), { scale: 1.15, runTime: 0.9 }), ShowPassingFlash(S.tracks[0], { color: K.pink, runTime: 1 })]));
  });

  // ================================================================== isometry: every translation is one
  beat('isometry', {
    learn: 'Each reflection keeps every distance, so two in a row do too: every translation is an isometry. So it keeps lines, betweenness and angles.',
    teach: 'Every translation is an isometry.',
    ask: 'Why is every translation an isometry, and what does that give us?',
    answer: 'A translation is two reflections; each keeps every distance (Reflection Distance Theorem), so the composite does too. As an isometry it also keeps collinearity, betweenness and angle measure.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    const old = [...S.eq.mobs, ...S.pc, ...S.pl, ...S.cuts, ...S.tracks, ...S.gap.mobs];
    S.eq = null; S.pc = null; S.pl = null; S.cuts = null; S.tracks = null; S.gap = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.5), frame(ctx, triBox(ctx), {}, 0.7)]));
    for (const f of [t.abc, t.def, t.ghi]) f.set({ opacity: 1 });
    if (ctx.narrow) await ctx.play(FadeIn([...t.ghi.paths, ...t.ghi.dots.slice(1), ...sideNames(t)].filter((m) => !m.scene), { runTime: 0.5 }));
    const pairs = [['A', 'B', 1], ['B', 'C', 2], ['C', 'A', 3]];
    S.ticks = pairs.flatMap(([a, b, n]) => [t.abc, t.ghi].map((f) => CH5.ticks(ctx.scene, f.p(a), f.p(b), n, { len: ctx.narrow ? 9 : 11, z: 12 })));
    await ctx.play(LaggedStart(S.ticks.map((k) => k.show()), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup([t.abc.flash(), t.ghi.flash()]));
  });

  // ================================================================== bulldogs: find the two mirrors
  const BD_SAY = {
    half: 'Yes. The slide is twice the gap, so the gap is half the slide. And the tracks cross both mirrors at right angles.',
    full: 'That gap would slide the dog twice too far. The slide is twice the gap, so the gap must be half the slide.',
    along: 'Mirrors along the slide would slide the dog sideways, across the arrow. Tracks cross mirrors at right angles, so the mirrors are ⊥ to the slide.',
  };
  beat('bulldogs', {
    learn: 'In a tiled picture of dogs, this one slides onto its copy. Where must two parallel mirrors go to make that slide? Tap a box below.',
    teach: 'Tap the box that places the mirrors.',
    ask: 'A dog slides diagonally onto its copy. Where would two parallel mirrors have to be to make that slide?',
    answer: 'Perpendicular to the slide (across it), half the slide’s length apart: the slide is twice the gap, and the tracks cross both mirrors at right angles.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, DOG.box);
    const dog = CH8.figure(ctx.scene, FIG.dogSpec('dog'), { width: ctx.narrow ? 1.8 : 2, z: 5 });
    const copy = CH8.figure(ctx.scene, FIG.dogSpec('dog2', DOG.end), { color: K.pink, width: ctx.narrow ? 1.8 : 2, z: 5 });
    const ar = arrow(FIG.add(DOG.start, [0.35, 0.8]), FIG.add(DOG.end, [0.35, 0.8]), K.pink, { width: 2, dash: '7 5', cap: 'butt', z: 3 });
    S.dg = { dog, copy, ar };
    await ctx.play(dog.show({ runTime: 1 }));
    await ctx.play(AnimGroup([copy.show({ runTime: 1 }), ar.show(1)]));
    const w = (S.opts = options(ctx, [
      { id: 'along', text: '∥ to the slide, half its length apart' }, { id: 'half', text: '⊥ to the slide, half its length apart' }, { id: 'full', text: '⊥ to the slide, its full length apart' },
    ]));
    await ctx.play(frame(ctx, DOG.box, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'half' });
    say(ctx, BD_SAY[g] || BD_SAY.half, '⊥ mirrors, half the slide apart.');
    await ctx.play(w.reveal('half'));
    const clip = within(ctx, DOG.box);
    S.dg.m1 = CH8.mirror(ctx.scene, DOG.l1, { name: 'ℓ₁', clip, nameAt: 0.9, nameSide: -1, size: nm(ctx), z: 2 });
    S.dg.m2 = CH8.mirror(ctx.scene, DOG.l2, { name: 'ℓ₂', color: K.peri, clip, nameAt: 0.1, nameSide: 1, size: nm(ctx), z: 2 });
    await ctx.play(AnimGroup([S.dg.m1.show(), S.dg.m2.show()]));
    S.dg.i1 = dog.image(CH8.reflector(DOG.l1), { color: K.gold, names: false, id: 'dog-1', z: 6 });
    S.dg.i2 = S.dg.i1.image(CH8.reflector(DOG.l2), { color: K.pink, names: false, id: 'dog-2', z: 6 });
    await ctx.play(S.dg.i1.arrive({ runTime: 1.2 }));
    await ctx.play(S.dg.i2.arrive({ runTime: 1.2 }));
    await ctx.play(AnimGroup([S.dg.i2.flash(), copy.flash()]));
  });

  // ================================================================== order: ℓ₂ first, then ℓ₁ (your turn)
  const OR_SAY = {
    left: 'Yes. The same two mirrors and the same gap give the same distance, $2d$. But this time the slide points left.',
    same: 'Tempting, with the same two mirrors. But order matters: through ℓ₂ first, the triangle lands $2d$ to the left, not on △GHI.',
    back: 'It would come back only if both reflections used the same mirror. With two parallel mirrors it slides $2d$, to the left.',
  };
  const orderA = (ctx) => (ctx.narrow ? TRI.orderBoxA : TRI.orderBox);
  const orderB = (ctx) => (ctx.narrow ? TRI.orderBoxB : TRI.orderBox);
  beat('order', {
    learn: 'Your turn. Reflect △ABC through ℓ₂ first, and then through ℓ₁. Where does it land? Tap a box below.',
    teach: 'Your turn: where does it land? Tap a box.',
    ask: 'Reflect △ABC through ℓ₂ first, then through ℓ₁. Where does it land?',
    answer: '2d to the left of △ABC (here 12 to the left, with A at (−16.5, 1.6)): the same distance as before, but the other way.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, SLIDE);
    ctx.say();
    S.t = { off: [0, 0], l2: TRI.l2x };
    frameNow(ctx, triBox(ctx), tagIns(ctx, 1));
    const t = (S.tri = triangles(ctx, TRI.orderBox, { names: !ctx.narrow }));
    await ctx.play(showMirrors(t));
    await ctx.play(t.abc.show({ runTime: 0.8 }));
    const fw = `\\textcolor{${K.peri}}{\\ell_2}\\text{ first, then }\\textcolor{${K.lav}}{\\ell_1}`;
    // the words sit at the top left, clear of the mirrors' names when the view widens
    S.firstWords = label(ctx, fw, tagAt(ctx, 0), K.white, { space: 'hud', align: 'left', size: ctx.narrow ? 15 : 17, z: 30 });
    const top = tagIns(ctx, 1);
    await ctx.play(Write(S.firstWords, { runTime: 0.8 }));
    const w = (S.opts = options(ctx, [
      { id: 'same', text: 'On △GHI again' }, { id: 'left', text: '2d to the left of △ABC' }, { id: 'back', text: 'Back where it started' },
    ], { markWrong: true }));
    await ctx.play(frame(ctx, triBox(ctx), Object.assign({ bottom: w.inset().bottom }, top), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'left' });
    say(ctx, OR_SAY[g] || OR_SAY.left, 'It slides $2d$ to the left.');
    await ctx.play(w.reveal('left'));
    const ins = Object.assign({ bottom: w.inset().bottom }, top);
    t.j1 = t.abc.image(T2, { color: K.gold, names: false, id: 'jkl' });
    t.j2 = t.j1.image(T1, { color: K.pink, names: false, id: 'mno' });
    await ctx.play(frame(ctx, orderA(ctx), ins, 0.9));
    await ctx.play(t.j1.arrive({ runTime: 1.4 }));
    await ctx.play(frame(ctx, orderB(ctx), ins, 0.9));
    await ctx.play(t.j2.arrive({ runTime: 1.4 }));
    const y = TRI.A[1];
    S.leftArrow = arrow([TRI.A[0], y], [TRI.A[0] - 12, y], K.pink);
    S.leftLab = label(ctx, '12', [TRI.A[0] - 6, y], K.pink, { dy: 14 * ctx.uiScale, size: ctx.narrow ? 14 : 17 });
    await ctx.play(AnimGroup([S.leftArrow.show(1), Write(S.leftLab, { runTime: 0.6 })]));
  });

  // ================================================================== order-why: the slide runs from the first mirror to the second
  beat('order-why', {
    learn: 'The count measured the gap from the first mirror to the second, so the slide points that way. Swap the order to reverse it.',
    teach: 'Slide: first mirror toward second.',
    ask: 'Why does swapping the order of the mirrors reverse the slide?',
    answer: 'The count measured the gap from the first mirror to the second, so the slide points from the first mirror toward the second: ℓ₁ then ℓ₂ slides right by 2d, ℓ₂ then ℓ₁ slides left by 2d.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    const old = [...(S.opts ? others(ctx, [...t.l1.mobs, ...t.l2.mobs, ...t.marks, ...t.abc.mobs, ...t.j2.mobs, ...S.leftArrow.mobs, S.leftLab]) : []), ...t.j1.mobs];
    S.opts = null; S.firstWords = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.5), frame(ctx, TRI.bothBox, ctx.narrow ? tagIns(ctx, 2) : {}, 0.9)]));
    await ctx.play(t.ghi.arrive({ how: 'fade', runTime: 0.7 }));
    const y = TRI.A[1];
    S.rightArrow = arrow([TRI.A[0], y], [TRI.A[0] + 12, y], K.pink);
    await ctx.play(S.rightArrow.show(1));
    const tex = (a, b) => `\\textcolor{${a[1]}}{\\ell_${a[0]}} \\to \\textcolor{${b[1]}}{\\ell_${b[0]}}`;
    // on a phone the mirrors stand close together, so a two-row key at the top left says which arrow is which order
    const key = (arr, a, b) => `\\textcolor{${K.pink}}{${arr}}\\;\\;\\textcolor{${a[1]}}{\\ell_${a[0]}}\\text{ then }\\textcolor{${b[1]}}{\\ell_${b[0]}}`;
    const hud = { space: 'hud', align: 'left', size: 15, z: 30 };
    S.orderLabs = ctx.narrow ? [
      label(ctx, key('\\longrightarrow', [1, K.lav], [2, K.peri]), tagAt(ctx, 0), K.white, hud),
      label(ctx, key('\\longleftarrow', [2, K.peri], [1, K.lav]), tagAt(ctx, 1), K.white, hud),
    ] : [
      label(ctx, tex([1, K.lav], [2, K.peri]), [TRI.A[0] + 7.5, y], K.white, { dy: 16 * ctx.uiScale, size: 17 }),
      label(ctx, tex([2, K.peri], [1, K.lav]), [TRI.A[0] - 6, y], K.white, { dy: 16 * ctx.uiScale, size: 17 }),
    ];
    await ctx.play(fadeAll([S.leftLab], 0.3));
    S.leftLab = null;
    await ctx.play(LaggedStart(S.orderLabs.map((l) => Write(l, { runTime: 0.6 })), { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([ShowPassingFlash(S.rightArrow.line, { color: K.white, runTime: 1 }), ShowPassingFlash(S.leftArrow.line, { color: K.white, runTime: 1 })]));
  });

  // ================================================================== three: what is image 3?
  const TH_SAY = {
    refl: 'Yes. It faces left, so it was flipped an odd number of times. One mirror, halfway between them, carries the man onto it.',
    trans: 'A slide would keep him facing right, but image 3 faces left. One mirror, halfway between them, carries him onto it.',
    neither: 'It is a plain reflection image: one mirror, halfway between the man and image 3, carries him straight onto it.',
  };
  function shopAgain(ctx, n) {
    const sh = (S.sh = shop(ctx, n, true));
    S.nums = numbers(ctx, n);
    S.mnames = mirrorNames(ctx);
    S.marks = parMarks([SHOP.l1[0][0], SHOP.l2[0][0]], -1.0, [K.lav, K.peri]);
    return sh;
  }
  const showShop = (sh, n) => AnimGroup([Create(sh.floor, { runTime: 0.5 }), sh.l1.show({ runTime: 0.5 }), sh.l2.show({ runTime: 0.5 }), sh.man.show({ runTime: 0.6 }),
    ...sh.ims.slice(0, n).map((im) => im.arrive({ how: 'fade', runTime: 0.6 })), ...S.nums.slice(0, n).map((l) => Write(l, { runTime: 0.4 })),
    ...S.mnames.map((l) => Write(l, { runTime: 0.4 })), ...S.marks.map((m) => FadeIn(m, { runTime: 0.4 }))]);
  beat('three', {
    learn: 'Back in the barber shop, image 3 is the man reflected three times. What kind of image of the man is it? Tap a box below.',
    teach: 'Tap the box that names image 3.',
    ask: 'Image 3 is the man reflected three times, through parallel mirrors. What kind of image of the man is it?',
    answer: 'A reflection image: it faces left, and a single mirror halfway between the man and image 3 (at x = 6 here) carries the man onto it.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, shopBox(ctx));
    const sh = shopAgain(ctx, 4);
    await ctx.play(showShop(sh, 3));
    await ctx.play(sh.ims[2].flash());
    const w = (S.opts = options(ctx, [
      { id: 'refl', text: 'A reflection image of the man' }, { id: 'trans', text: 'A translation image of the man' }, { id: 'neither', text: 'Neither one' },
    ]));
    await ctx.play(frame(ctx, shopBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'refl' });
    say(ctx, TH_SAY[g] || TH_SAY.refl, 'Image 3: a reflection image.');
    await ctx.play(w.reveal('refl'));
    // image 3 is x -> 12 - x: one reflection, through the line x = 6, halfway between the man and image 3
    const m = FIG.imageX(3).b / 2, half = [[m, SHOP.floor], [m, SHOP.top]];
    S.half = CH8.mirror(ctx.scene, half, { name: '', color: K.lav, dash: '7 6', arrows: false, clip: [-40, SHOP.floor, 40, SHOP.top], width: 2, z: 2 });
    await ctx.play(S.half.show());
    S.fold3 = sh.man.image(CH8.reflector(half), { color: K.white, names: false, id: 'fold3', z: 7 });
    await ctx.play(S.fold3.arrive({ runTime: 1.6 }));
    await ctx.play(AnimGroup([S.fold3.flash(), sh.ims[2].flash()]));
  });

  // ================================================================== four: image 4 is a translation image again
  const wideBox = () => SHOP.wide;
  beat('four', {
    learn: 'Image 4 comes from four reflections: two slides in a row. So it is a translation image again, twice as far away as image 2.',
    teach: 'Image 4: a translation image.',
    ask: 'Image 4 is the man reflected four times. What kind of image is it?',
    answer: 'A translation image: the first two reflections slide the man to image 2, and the next two slide image 2 the same distance again, to image 4.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh;
    const old = [...(S.opts ? others(ctx, [sh.floor, ...sh.l1.mobs, ...sh.l2.mobs, ...sh.man.mobs, ...sh.ims.flatMap((i) => i.mobs), ...S.nums, ...S.mnames, ...S.marks]) : []), ...S.half.mobs, ...S.fold3.mobs];
    S.opts = null; S.half = null; S.fold3 = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.5), frame(ctx, wideBox(), {}, 1)]));
    await ctx.play(sh.ims[3].arrive({ runTime: 1.6 }));
    await ctx.play(Write(S.nums[3], { runTime: 0.4 }));
    S.tx = 0;
    S.tr = tracing(ctx, 'tracing4');
    await ctx.play(S.tr.arrive({ how: 'fade', runTime: 0.5 }));
    S.arrows = [slideArrow(0, 2), slideArrow(2, 4)];
    await ctx.play(AnimGroup([tween(S, { tx: cx(2) - cx(0) }, 1.3), S.arrows[0].show(1.3)]));
    await ctx.play(AnimGroup([tween(S, { tx: cx(4) - cx(0) }, 1.3), S.arrows[1].show(1.3)]));
    await ctx.play(S.tr.hide({ runTime: 0.5 }));
    S.tr = null;
  });

  // ================================================================== resolve: even images slid, odd images flipped
  beat('resolve', {
    learn: 'The mirrors are 4 apart, so each even image is slid 8 farther: translation images. The odd images face him: reflection images.',
    teach: 'Even images slid; odd images flipped.',
    ask: 'Which barber-shop images face the same way as the man, and why?',
    answer: 'The even ones (2, 4, …): each pair of reflections is a translation of magnitude 8, twice the 4 between the mirrors. The odd ones face him: an odd number of reflections makes a reflection image.',
  }, async (ctx) => {
    tints(ctx, [['4', K.teal], ['8', K.pink]]);
    ctx.say();
    S.eights = S.arrows.map((a, i) => label(ctx, '8', [(cx(2 * i) + cx(2 * i + 2)) / 2, SHOP.arrowY], K.pink, { dy: 14 * ctx.uiScale, size: ctx.narrow ? 13 : 16 }));
    await ctx.play(LaggedStart(S.eights.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.4 }));
    S.gap4 = dim(ctx, SHOP.l2[0][0], SHOP.l1[0][0], ctx.narrow ? 4.7 : SHOP.gapY, K.teal, '4');
    await ctx.play(S.gap4.show());
    // which kind each image is: words under the images, below the floor and the 8s, on a wide stage; a two-line key at the
    // top left on a phone
    const kinds = [[1, 'reflection'], [2, 'translation'], [3, 'reflection'], [4, 'translation']];
    if (ctx.narrow) {
      S.kinds = [tag(ctx, 'gold: reflection images', K.gold, 0), tag(ctx, 'pink: translation images', K.pink, 1)];
      await ctx.play(frame(ctx, wideBox(), tagIns(ctx, 2), 0.6));
    } else {
      S.kinds = kinds.map(([n, s]) => words(ctx, s, [cx(n), SHOP.arrowY], imgColor(n), { size: 14, dy: 36 * ctx.uiScale }));
      await ctx.play(frame(ctx, SHOP.wideLow, {}, 0.6));
    }
    await ctx.play(LaggedStart(S.kinds.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([S.sh.ims[1].flash(), S.sh.ims[3].flash()], { lagRatio: 0.5 }));
  });

  // ================================================================== takeaway
  const KEEP = [
    'A *composite* is one transformation followed by another.',
    'A *translation* is the composite of two reflections through parallel lines: a slide, without turning.',
    'Its *magnitude*, the distance every point slides, is twice the gap between the mirrors: $\\mathrm{AG} = 2d$.',
    'Every translation is an isometry. The slide runs from the first mirror toward the second.',
  ];
  beat('takeaway', {
    learn: 'Keep these: a translation is two reflections in parallel mirrors, it slides twice their gap, and it keeps every distance.',
    teach: 'Takeaway: translation, magnitude $2d$.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A composite is one transformation after another; a translation is the composite of two reflections through parallel lines; its magnitude is twice the gap, AG = 2d; every translation is an isometry, and the slide runs from the first mirror toward the second.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, SLIDE);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: two tortoises
  beat('teaser', {
    learn: 'Next: two tortoises, one upside down. No slide carries one onto the other. What kind of move does?',
    teach: 'Next: Rotations.',
    ask: 'Two tortoises, one upside down: no slide carries one onto the other. What kind of move could?',
    answer: 'A turn about a point: the next lesson shows that two reflections through crossing lines make one, a rotation.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, TORT.box);
    const t1 = CH8.figure(ctx.scene, FIG.tortoiseSpec(), { z: 4 });
    const t2 = t1.image(CH8.turner(TORT.turnAbout, 180), { color: K.gold, names: false, id: 'tortoise2' });
    await ctx.play(t1.show({ runTime: 1.2 }));
    await ctx.play(t2.arrive({ how: 'fade', runTime: 1 }));
  });

  root.LESSON = {
    title: 'Translations', beats,
    tint: [['ℓ₁', K.lav, 'text'], ['\\ell_1', K.lav, 'tex'], ['ℓ₂', K.peri, 'text'], ['\\ell_2', K.peri, 'tex'],
      ['d', K.teal, 'tex'], ['AG', K.pink], ['BH', K.pink], ['CI', K.pink]],
  };
})(window);
