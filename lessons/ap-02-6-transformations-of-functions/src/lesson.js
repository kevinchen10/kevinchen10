// "Transformations of Functions": the opening quote, then the beats, written for someone meeting the idea for the first time:
// every curve is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries
// its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first
// real beat (plane) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: in y = a·f(x − h) + k, gold is what acts on x (h, and the shifts and stretches across it) and
// pink what acts on heights (a and k, and the moves up, down and the flips of heights). White the parent curve, the axes and the
// words; gray the grid, numbers and notes; lavender the moved copy; periwinkle the mystery curve. The learner's guess yellow,
// the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, FadeOut, AnimGroup, Succession, LaggedStart } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const num = (v) => CH10.num(v, { dp: 2 });
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s);
  // (a formula made in an earlier beat that never reached the stage no longer counts: see eqOf)
  const begin = (ctx) => { S.nw = ctx.narrow; for (const l of S.eqLabs || []) l.eqSoon = false; };
  // two short boxes sit in one row on a phone too, so the figure keeps the height; three stack there when they don't fit.
  // A row the kit would set wider than the room between the Back and Continue zones (an upright phone, most of all in teaching
  // mode, where the text is a quarter larger) caps each box at its share of that room, so the words wrap instead of running
  // under a zone; a frame up to 4 px under a zone (its text still 12 px inside it) is left as it is. As the kit sizes a box:
  // its text plus 12 px a side, at most min(300, the stage minus the zones, 24 and 68); 10 px between boxes; all × uiScale.
  const options = (ctx, items, o = {}) => {
    const opts = Object.assign({ size: ctx.narrow ? 15 : 17, layout: items.length <= 2 ? 'row' : 'auto' }, o);
    if (opts.layout === 'row' && opts.maxBox == null) {
      const ui = ctx.scene.uiScale || 1, b = ctx.scene.baseInsets, between = ctx.size.w - b.left - b.right;
      const kitMax = Math.min(300 * ui, between - 24 - 68 * ui), gaps = 10 * ui * (items.length - 1);
      const rowW = items.reduce((sum, it) => sum + Math.min(W.measure(it.text, { tex: it.tex, size: opts.size * ui }).w + 24 * ui, kitMax), 0) + gaps;
      if (rowW > between + 8) opts.maxBox = Math.floor((between - gaps) / items.length / ui);
    }
    return W.options(ctx.scene, items, opts);
  };
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no number sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra || {});
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  const fadeOf = (mobs, runTime = 0.5) => FIG.fade(mobs, runTime);
  // a world box, or its upright-phone variant (the names beside the curves need more room between the Back and Continue zones)
  const boxOf = (ctx, box, narrowBox) => (ctx.narrow ? narrowBox : box);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---------------------------------------------------------------- the equation, top left of the figure
  const eqSize = (ctx) => (ctx.narrow ? 20 : 26);
  const eqIns = (ctx) => ({ top: Math.round(eqSize(ctx) * 1.9 * ctx.uiScale) });
  // (on a black ground, class ap-eq in ap.css, so the plane's lines never run through it.)
  // On an upright phone the figure is framed by its width, so an upward curve runs on up to the top of the screen, through the
  // formula. While a formula is on stage (or about to be), the top of the stage down to the formula's lower edge is a black
  // band (it fades with the formula) and every curve stops at that edge (ceilY): the figure starts below the formula. A
  // formula counts from the moment eqOf makes it until it leaves the stage.
  const bandPx = (scene) => scene.baseInsets.top + Math.round(20 * 1.9 * (scene.uiScale || 1)); // = insets.top + eqIns.top
  const formulaUp = () => (S.eqLabs || []).some((l) => l.scene || l.eqSoon);
  // (right: top right instead, for a picture whose y-axis runs where the formula would start)
  const eqOf = (ctx, tex, color = K.text, right = false) => {
    const x = right ? ctx.size.w - ctx.insets.right - 14 : ctx.insets.left + 14;
    const lab = new Label(`y = ${tex}`, { space: 'hud', at: [x, ctx.insets.top + 6], align: right ? 'right' : 'left', valign: 'top', size: eqSize(ctx), color, z: 30, cls: 'ap-eq' });
    if (ctx.narrow) {
      lab.eqSoon = true;
      lab.addUpdater(() => { lab.eqSoon = false; });
      (S.eqLabs = S.eqLabs || []).push(lab);
      if (!S.band || !S.band.scene) {
        const w = ctx.size.w, h = bandPx(ctx.scene);
        const band = (S.band = new E.PathMob([[0, 0], [w, 0], [w, h], [0, h]], { space: 'hud', closed: true, fill: K.black, stroke: 'none', width: 0, z: 25, opacity: 0 }));
        band.addUpdater(() => { const on = S.eqLabs.filter((l) => l.scene); band.style.opacity = on.length ? Math.max(...on.map((l) => l.style.opacity)) : 0; });
        ctx.scene.add(band);
      }
      // a curve keeps its points until the camera or its params change: a shift of h far below a pixel (back and forth, so it
      // never adds up) redraws the curves already up, stopped at the band
      for (const C of S.curves || []) if (C.mobs[0].scene) C.set({ h: C.params().h + (C.nudge = -(C.nudge || 1e-12)) });
    }
    return lab;
  };
  // On an upright phone the figure is also framed between the player's own words: the direction line, the mode label and the
  // summary button above, the caption below. Black bands cover the stage's top and bottom insets (frameBands, made with the
  // plane), so no axis, grid line or curve runs through those words; what runs into a band is hidden there.
  // the world height of the formula band's lower edge, or Infinity when no formula is up (or on a wide stage)
  const ceilY = (scene) => {
    if (scene.size.w >= 700 || !formulaUp()) return Infinity;
    return scene.cam.toWorld([0, bandPx(scene)])[1];
  };
  const frameBands = (ctx) => {
    const sc = ctx.scene;
    if (!ctx.narrow || (S.frame && S.frame[0].scene)) return;
    const strip = (rect) => {
      const m = new E.PathMob([[0, 0], [1, 0], [1, 1], [0, 1]], { space: 'hud', closed: true, fill: K.black, stroke: 'none', width: 0, z: 25 });
      m.addUpdater(() => { const [y0, y1] = rect(); const w = sc.size.w; m.pts = [[0, y0], [w, y0], [w, y1], [0, y1]]; });
      return m;
    };
    S.frame = [strip(() => [0, sc.baseInsets.top]), strip(() => [sc.size.h - sc.baseInsets.bottom, sc.size.h])];
    sc.add(...S.frame);
  };
  const form = (base, params) => AP.formTex(FIG.tex[base], params);
  // x² + k with k always written (pink), so the learner sees the number they set
  const eqK = (k) => (k < 0 ? `x^2 - ${pink(num(-k).replace('-', ''))}` : `x^2 + ${pink(num(k))}`);
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const dotMark = (on) => (on ? '●' : '○');
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });

  // ---------------------------------------------------------------- the plane and curves
  // The plane's numbers are drawn over the curves and arrows, each on a black halo: a curve that crosses a number is cut round
  // it, so the number stays readable (g crosses the x-axis right at its −2 and 2). A number that an answer box, the formula's
  // band or plate, or a label would touch (2 px) is not written, rather than shown cut or crowded.
  const NUM_Z = 9, NUM_HALO = 4, NUM_GAP = 2;
  const blackFill = (el) => { const cs = getComputedStyle(el); return /^(#000000|#000|rgb\(0, 0, 0\)|black)$/.test(cs.fill) && +cs.fillOpacity >= 0.9; };
  const seen = (el, stop) => { for (let e = el; e && e !== stop; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) return false; const a = e.getAttribute('opacity'); if (a !== null && +a < 0.05) return false; } return true; };
  const covers = (scene) => {
    const out = [];
    for (const el of scene.hud.querySelectorAll('path')) {
      if (!blackFill(el) || !seen(el, scene.svg)) continue;
      const r = el.getBoundingClientRect();
      if (r.width > 8 && r.height > 8) out.push(r);
    }
    for (const el of scene.labels.querySelectorAll('.lbl')) {
      if (!el.textContent.trim() || !seen(el, scene.labels)) continue;
      const bg = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (bg && (bg.length < 4 || +bg[3] >= 0.9)) { out.push(el.getBoundingClientRect()); continue; }
      const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) {
        if (!n.textContent.trim()) continue;
        const rg = document.createRange(); rg.selectNodeContents(n);
        out.push(...rg.getClientRects());
      }
    }
    return out;
  };
  const planeOf = (ctx) => {
    const sc = ctx.scene, P = AP.plane(sc);
    frameBands(ctx);
    const nums = P.mobs.find((m) => m.el && m.el.getAttribute('data-ap') === 'nums');
    if (!nums) return P;
    sc.remove(nums); nums.z = NUM_Z; sc.add(nums);
    Object.assign(nums.el.style, { paintOrder: 'stroke', stroke: K.black, strokeWidth: `${NUM_HALO}px`, strokeLinejoin: 'round' });
    const draw = nums.draw.bind(nums);
    nums.draw = (scene) => {
      draw(scene);
      const shown = [...nums.el.children].filter((t) => t.style.display !== 'none');
      if (!shown.length) return;
      const cv = covers(scene);
      for (const t of shown) {
        const r = t.getBoundingClientRect();
        if (cv.some((q) => q.width && q.height && Math.min(r.right, q.right) - Math.max(r.left, q.left) > -NUM_GAP && Math.min(r.bottom, q.bottom) - Math.max(r.top, q.top) > -NUM_GAP)) t.style.display = 'none';
      }
    };
    return P;
  };
  // (a height above ceilY is left out, as outside the domain: the curve ends cleanly at the formula's band)
  const curveOf = (ctx, base, params, color, o = {}) => {
    const f = typeof base === 'string' ? FIG[base] : base, scene = ctx.scene;
    const p0 = Object.assign({ a: 1, k: 0 }, params); // the params until AP.curve returns (it draws once on the way)
    let C = null;
    const capped = (u) => { const v = f(u), p = C ? C.params() : p0; return p.a * v + p.k > ceilY(scene) ? NaN : v; };
    C = AP.curve(scene, capped, Object.assign({ params: params || {}, color }, o));
    (S.curves = S.curves || []).push(C);
    return C;
  };
  const wlab = (tex, at, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size: 20, color, z: 20, align: 'left' }, o));
  // the curve x² that every early beat starts from, in white, with its name
  // (its name sits left of the left branch, low enough to stay clear of the Back zone on a phone)
  const parentSq = (ctx, at = [-1.95, 2.9], align = 'right') => {
    S.par = curveOf(ctx, 'sq', {}, K.text);
    S.parLab = wlab('y = x^2', at, K.text, { align });
    return S.par;
  };

  // ================================================================== the hook: one shape, moved
  beat('plane', {
    learn: 'Here is the graph of $y = x^2$. Each point sits at height x², making a U shape with its lowest point at (0, 0).',
    teach: 'Watch the curve y = x² draw on.',
    ask: 'What does the graph of y = x² look like?',
    answer: 'A U-shaped curve, a parabola, with its lowest point (its vertex) at (0, 0). Each point (x, x²) sits at height x².',
  }, async (ctx) => {
    reset();
    begin(ctx);
    ctx.say();
    S.pl = planeOf(ctx);
    camNow(ctx, WD.home);
    await ctx.play(S.pl.show({ runTime: 0.8 }));
    parentSq(ctx);
    await ctx.play(S.par.show({ runTime: 1.2 }));
    await ctx.play(Write(S.parLab, { runTime: 0.5 }));
  });

  beat('mystery', {
    learn: 'This new curve is the same shape as $x^2$, but moved, flipped and stretched. Its top point is (1, 3).',
    teach: 'Look at the new curve and its top point.',
    ask: 'How is the new curve related to y = x²?',
    answer: 'It is the same shape, flipped upside down, stretched taller, and moved so that its top point (its vertex) is at (1, 3).',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    S.mys = curveOf(ctx, 'sq', WD.mystery, K.peri);
    await ctx.play(S.mys.show({ runTime: 1.2 }));
    S.mysDot = FIG.dot([WD.mystery.h, WD.mystery.k], K.peri, 5);
    // (on a phone a little higher, where x² has moved further right: the name stays clear of it)
    S.mysLab = wlab('(1, 3)', [1, ctx.narrow ? 4.2 : 3.7], K.peri, { size: 18, align: 'center' });
    await ctx.play(AnimGroup([FadeIn(S.mysDot, { runTime: 0.4 }), Write(S.mysLab, { runTime: 0.5 })]));
  });

  const MYS = [
    { id: 'm1', text: 'y = -2(x - 1)^2 + 3', tex: true },
    { id: 'm2', text: 'y = -2(x + 1)^2 + 3', tex: true },
    { id: 'm3', text: 'y = -\\tfrac{1}{2}(x - 1)^2 + 3', tex: true },
  ];
  beat('mystery-guess', {
    learn: 'Which formula draws this curve? Pick one. We\'ll learn what each number does, then check your pick at the end.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which formula draws the curve: −2(x − 1)² + 3, −2(x + 1)² + 3, or −½(x − 1)² + 3?',
    answer: 'Held until the end of the lesson: y = −2(x − 1)² + 3. The 1 inside moves it right, the −2 flips and stretches it, the 3 lifts it.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    const w = (S.mW = options(ctx, MYS));
    await ctx.play(cam(ctx, WD.home, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.mGuess = await ctx.ask(w, { default: 'm1' });
    ctx.say('Saved. Each number in the formula does one job; we\'ll find all three, then check your pick.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== outside: a number added to the heights
  const upText = () => `${dotMark(S.hits.up)} up 2\u2003\u2003${dotMark(S.hits.down)} down 1`;
  beat('up', {
    learn: 'Drag the copy\'s lowest point. Moving it adds a number k to every height: $y = x^2 + k$. Move it up 2, then down 1.',
    teach: 'Drag the vertex up 2, then down 1.',
    ask: 'What does adding a number k to x² do to the graph?',
    answer: 'It moves the whole curve up k units (down when k is negative): y = x² + 2 sits 2 above y = x², and y = x² − 1 sits 1 below.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.mys.mobs, S.mysDot, S.mysLab]), S.mW.hide()]));
    S.hits = { up: false, down: false };
    S.cp = curveOf(ctx, 'sq', {}, K.lav);
    S.eq = eqOf(ctx, eqK(0));
    S.eq.addUpdater(() => { S.eq.setContent(`y = ${eqK(S.cp.params().k)}`); });
    S.count = counter(ctx, upText());
    const extra = ins(eqIns(ctx), counterIns(ctx));
    await ctx.play(cam(ctx, WD.home, extra, 0.6));
    S.pan = AP.pan(ctx.scene, { home: WD.home, insets: side(ctx, extra), pad: pad(ctx) });
    S.hk = CH10.handle(ctx.scene, [0, 0], { id: 'vertex', project: CH10.onSegment([0, -2], [0, 6], { snapT: 0.5 / 8 }), valueText: (p) => `k is ${num(p[1])}` });
    S.hk.on('change', (ev) => { S.cp.set({ k: ev.p[1] }); });
    S.hk.on('release', () => {
      const k = S.hk.p()[1];
      if (near(k, 2)) S.hits.up = true;
      if (near(k, -1)) S.hits.down = true;
      S.count.setContent(upText());
      Object.assign(ctx.store, { k, hits: Object.assign({}, S.hits) });
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.cp.show({ runTime: 0.6 }), FadeIn(S.eq, { runTime: 0.5 }), FadeIn(S.count, { runTime: 0.4 }), S.hk.show()]));
    const done = () => S.hits.up && S.hits.down;
    if (ctx.rebuilding) {
      if (ctx.store.hits) Object.assign(S.hits, ctx.store.hits);
      if (ctx.store.k !== undefined) { S.hk.setDraft([0, ctx.store.k]); S.cp.set({ k: ctx.store.k }); }
      S.count.setContent(upText());
      S.hk.lock();
      return;
    }
    await ctx.explore({ done, progress: () => (S.hits.up ? 1 : 0) + (S.hits.down ? 1 : 0) });
    S.hk.lock();
    await moveOn(ctx);
  });

  beat('why-up', {
    learn: 'Why? At every x the height of $x^2 + 2$ is 2 more than the height of $x^2$, so every point rises 2 and the whole curve rises 2.',
    teach: 'Follow the pink arrows up.',
    ask: 'Why does y = x² + 2 sit exactly 2 above y = x²?',
    answer: 'At every x its height is x² + 2, exactly 2 more than the height x² of the parent curve. Every point rises 2, so the whole curve rises 2.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    if (S.pan) S.pan.off();
    await ctx.play(AnimGroup([fadeOf([S.hk.mobs, S.count]), cam(ctx, WD.home, eqIns(ctx), 0.6), S.cp.to({ k: 2 }, { runTime: 0.6 })]));
    S.upPts = WD.pts.map((x) => FIG.dot([x, x * x], K.text, 4.5));
    S.upTo = WD.pts.map((x) => FIG.dot([x, x * x + 2], K.lav, 4.5));
    S.upArr = WD.pts.map((x) => FIG.arrow([x, x * x], [x, x * x + 2], { color: K.pink }));
    await ctx.play(LaggedStart(S.upPts.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.upArr.map((a) => a.show(0.5)), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(S.upTo.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
  });

  // ================================================================== inside: a number taken from x
  const RIGHT = [{ id: 'r2', text: '2 units to the right' }, { id: 'l2', text: '2 units to the left' }];
  beat('right-guess', {
    learn: 'Now the number goes inside, with x: $y = (x - 2)^2$. Where does this curve sit, compared with $x^2$?',
    teach: 'Tap one of the two boxes below.',
    ask: 'Where does y = (x − 2)² sit compared with y = x²?',
    answer: '2 units to the right: its vertex is at (2, 0), where the inside, x − 2, is 0. The minus sign inside moves it right, not left.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    await ctx.play(fadeOf([S.upPts, S.upTo, S.upArr.map((a) => a.mobs), S.cp.mobs, S.eq]));
    S.eq2 = eqOf(ctx, form('sq', { h: 2 }));
    const w = (S.rW = options(ctx, RIGHT));
    await ctx.play(cam(ctx, boxOf(ctx, WD.rightBox, WD.rightBoxN), ins(eqIns(ctx), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(AnimGroup([FadeIn(S.eq2, { runTime: 0.5 }), w.show()]));
    S.rGuess = await ctx.ask(w, { default: 'r2' });
    ctx.say('Let\'s see where it lands.', 'Watch where it lands.');
    await ctx.wait(0.6);
  });

  const RIGHT_SAY = {
    r2: 'Right: it moves 2 to the right. The inside, $x - 2$, is 0 at $x = 2$, so the lowest point is at (2, 0).',
    l2: 'It moves 2 to the right, not left: the inside, $x - 2$, is 0 at $x = 2$, so the lowest point is at (2, 0).',
  };
  beat('right-reveal', {
    learn: 'It moves 2 to the right. The inside, $x - 2$, is 0 at $x = 2$, so the lowest point is at (2, 0).',
    teach: 'Watch the copy slide to x = 2.',
    ask: 'Where is the lowest point of y = (x − 2)², and why?',
    answer: 'At (2, 0): (x − 2)² is never negative, and it is 0 only when x − 2 = 0, at x = 2. The whole curve sits 2 to the right of x².',
  }, async (ctx) => {
    begin(ctx);
    ctx.say(RIGHT_SAY[S.rGuess] || RIGHT_SAY.r2, 'The curve moves 2 to the right.');
    await ctx.play(S.rW.reveal('r2'));
    S.rc = curveOf(ctx, 'sq', {}, K.truth);
    await ctx.play(S.rc.show({ runTime: 0.5 }));
    await ctx.play(S.rc.to({ h: 2 }, { runTime: 1.2 }));
    S.rDot = FIG.dot([2, 0], K.truth, 5);
    S.rLab = wlab('(2, 0)', [2.3, -0.45], K.truth, { size: 18 });
    await ctx.play(AnimGroup([FadeIn(S.rDot, { runTime: 0.3 }), Write(S.rLab, { runTime: 0.5 })]));
  });

  beat('why-right', {
    learn: 'Inside changes act on x, and backwards: the new curve reaches each height 2 later, so $x - 2$ moves it 2 to the right.',
    teach: 'Read the table, row by row.',
    ask: 'Why does y = (x − 2)² move right, not left?',
    answer: 'At each x the new curve has the height x² had at x − 2: at x = 4 it is (4 − 2)² = 4, the height x² had at 2. Every height comes 2 later, so the curve is 2 to the right.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    await ctx.play(S.rW.hide());
    const tb = (S.tb = CH14.table(ctx.scene, {
      cols: [{ id: 'x', head: 'x', color: K.text }, { id: 'in', head: 'x - 2', color: K.gold }, { id: 'y', head: '(x - 2)^2', color: K.text }],
      place: ctx.narrow ? 'top' : 'right', maxRows: 3, reserve: 3, insets: eqIns(ctx),
    }));
    await ctx.play(cam(ctx, boxOf(ctx, WD.rightBox, WD.rightBoxN), ins(eqIns(ctx), tb.inset()), 0.6));
    await ctx.play(tb.show());
    const old = [[0, 0], [1, 1], [2, 4]], nw = old.map(([x, y]) => [x + 2, y]);
    S.wrOld = old.map((p) => FIG.dot(p, K.text, 4.5));
    S.wrNew = nw.map((p) => FIG.dot(p, K.truth, 4.5));
    S.wrArr = old.map((p, i) => FIG.arrow(p, nw[i], { color: K.gold }));
    for (let i = 0; i < 3; i++) {
      const x = nw[i][0];
      await ctx.play(tb.addRow({ x, in: x - 2, y: (x - 2) ** 2 }));
      await ctx.play(AnimGroup([FadeIn(S.wrOld[i], { runTime: 0.3 }), S.wrArr[i].show(0.6)]));
      await ctx.play(FadeIn(S.wrNew[i], { runTime: 0.3 }));
    }
  });

  // ================================================================== both at once: a drag guess
  const BOTH_SAY = {
    right: 'Right: it starts at (−2, 1). The $+2$ inside moves $\\sqrt{x}$ 2 to the left; the $+1$ outside lifts it 1.',
    wrong: 'Not quite: it starts at (−2, 1). The $+2$ inside moves $\\sqrt{x}$ 2 to the left; the $+1$ outside lifts it 1.',
  };
  beat('both', {
    learn: 'Here is $y = \\sqrt{x}$, starting at (0, 0). Drag the yellow point to where $y = \\sqrt{x + 2} + 1$ starts.',
    teach: 'Drag the yellow point to the new start.',
    ask: 'Where does y = √(x + 2) + 1 start?',
    answer: 'At (−2, 1): the + 2 inside moves √x 2 to the left (inside acts backwards), and the + 1 outside moves it 1 up.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.eq = eqOf(ctx, form('rt', { h: -2, k: 1 }));
    camNow(ctx, WD.rtBox, eqIns(ctx));
    S.rt = curveOf(ctx, 'rt', {}, K.text);
    // (on an upright phone under its own curve, clear of Continue and of the yellow point)
    S.rtLab = wlab('y = \\sqrt{x}', ctx.narrow ? [1.9, 0.68] : [3, 2.25]);
    S.rt0 = FIG.dot([0, 0], K.text, 5);
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.rt.show({ runTime: 1 }), FadeIn(S.rt0, { runTime: 0.4 }), Write(S.rtLab, { runTime: 0.6 }), FadeIn(S.eq, { runTime: 0.5 })]));
    const hy = (S.hy = CH10.handle(ctx.scene, WD.startFrom, { id: 'start', label: '', snap: 0.5, bounds: [-4, -1.5, 5, 4.5], valueText: (p) => `at ${num(p[0])}, ${num(p[1])}` }));
    hy.mobs[1].set({ fill: K.guess });
    const w = { draft: undefined, onChange: null, setDraft(p) { hy.setDraft(p); w.draft = hy.p(); }, lock() { hy.lock(); } };
    hy.on('release', () => { w.draft = hy.p(); if (w.onChange) w.onChange(w.draft); });
    await ctx.play(hy.show());
    const g = await ctx.ask(w, { default: WD.start });
    const ok = Math.hypot(g[0] - WD.start[0], g[1] - WD.start[1]) <= WD.startTol;
    ctx.say(ok ? BOTH_SAY.right : BOTH_SAY.wrong, 'It starts at (−2, 1).');
    S.bMark = W.mark(g, ok, { dx: 22, dy: -18 });
    ctx.scene.add(S.bMark);
    // the truth: 2 to the left (gold), then 1 up (pink), then the curve
    S.bL = FIG.arrow([0, 0], [-2, 0], { color: K.gold });
    S.bU = FIG.arrow([-2, 0], [-2, 1], { color: K.pink });
    await ctx.play(S.bL.show(0.7));
    await ctx.play(S.bU.show(0.5));
    S.bc = curveOf(ctx, 'rt', { h: -2, k: 1 }, K.truth);
    S.bDot = FIG.dot(WD.start, K.truth, 5);
    S.bLab = wlab('(-2, 1)', [-3.6, 1.45], K.truth, { size: 18 });
    await ctx.play(AnimGroup([S.bc.show({ runTime: 1 }), FadeIn(S.bDot, { runTime: 0.3 }), Write(S.bLab, { runTime: 0.5 })]));
  });

  // ================================================================== flips
  beat('flip-x', {
    learn: 'A minus sign outside: $y = -x^2$. Every height becomes its opposite, so the curve flips across the x-axis.',
    teach: 'Watch each point flip across the x-axis.',
    ask: 'What does the graph of y = −x² look like, compared with y = x²?',
    answer: 'It is x² flipped across the x-axis: each height is replaced by its opposite, so the U opens downward, with its top at (0, 0).',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.eq = eqOf(ctx, form('sq', { a: -1 }));
    camNow(ctx, boxOf(ctx, WD.flipBox, WD.flipBoxN), eqIns(ctx));
    parentSq(ctx, [2.45, 5.3], 'left');
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.par.show({ runTime: 0.9 }), Write(S.parLab, { runTime: 0.5 }), FadeIn(S.eq, { runTime: 0.5 })]));
    S.fc = curveOf(ctx, 'sq', {}, K.lav);
    const xs = WD.pts.filter((x) => x !== 0);
    S.fArr = xs.map((x) => FIG.arrow([x, x * x], [x, -x * x], { color: K.pink, width: 1.8 }));
    await ctx.play(S.fc.show({ runTime: 0.4 }));
    await ctx.play(AnimGroup([LaggedStart(S.fArr.map((a) => a.show(0.7)), { lagRatio: 0.25 }), S.fc.to({ a: -1 }, { runTime: 1.4 })]));
    S.fLab = wlab('y = -x^2', [2.35, -4.2], K.lav);
    await ctx.play(Write(S.fLab, { runTime: 0.5 }));
  });

  const FLIPY = [{ id: 'left', text: 'To the left' }, { id: 'right', text: 'To the right' }];
  const FLIPY_SAY = {
    left: 'Right: to the left. $\\sqrt{-x}$ needs $-x \\ge 0$, so $x \\le 0$. A minus inside flips across the y-axis.',
    right: 'It opens to the left: $\\sqrt{-x}$ needs $-x \\ge 0$, so $x \\le 0$. A minus inside flips across the y-axis.',
  };
  beat('flip-y-guess', {
    learn: 'Now the minus goes inside: $y = \\sqrt{-x}$. Which way does this curve open?',
    teach: 'Tap one of the two boxes below.',
    ask: 'Which way does the graph of y = √(−x) open?',
    answer: 'To the left: √(−x) is defined only when −x ≥ 0, that is x ≤ 0. A minus inside flips the graph across the y-axis.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.eq = eqOf(ctx, form('rt', { b: -1 }));
    const w = (S.yW = options(ctx, FLIPY));
    camNow(ctx, WD.flipYBox, ins(eqIns(ctx), { bottom: w.inset().bottom }));
    S.rt = curveOf(ctx, 'rt', {}, K.text);
    // (on an upright phone above its own curve and the gold arrows to come, clear of Continue)
    S.rtLab = wlab('y = \\sqrt{x}', ctx.narrow ? [0.5, 2.85] : [3.2, 2.35]);
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.rt.show({ runTime: 0.9 }), Write(S.rtLab, { runTime: 0.5 }), FadeIn(S.eq, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'left' });
    ctx.say(FLIPY_SAY[g] || FLIPY_SAY.left, 'It opens to the left.');
    await ctx.play(w.reveal('left'));
    S.yArr = [[1, 1], [4, 2]].map(([x, y]) => FIG.arrow([x, y], [-x, y], { color: K.gold, width: 1.8 }));
    await ctx.play(LaggedStart(S.yArr.map((a) => a.show(0.8)), { lagRatio: 0.3 }));
    S.yc = curveOf(ctx, 'rt', { b: -1 }, K.truth);
    S.yDom = E.Line([-5, 0], [0, 0], { stroke: K.truth, width: 5, z: 4 });
    S.yDomLab = wlab('x \\le 0', [-2.5, -0.55], K.truth, { size: 18, align: 'center' });
    await ctx.play(S.yc.show({ runTime: 1 }));
    await ctx.play(AnimGroup([Create(S.yDom, { runTime: 0.6 }), Write(S.yDomLab, { runTime: 0.5 })]));
  });

  // ================================================================== even and odd
  const EO = [
    { id: 'g', text: 'g(x) = 2 - x^2', tex: true },
    { id: 'f', text: 'f(x) = x^3 + x', tex: true },
    { id: 'h', text: 'h(x) = x^2 + 2x', tex: true },
  ];
  const EO_SAY = {
    g: 'Right: only g lands on itself, because $g(-x) = 2 - (-x)^2 = 2 - x^2$. The flipped f and h are new curves.',
    f: 'f changes: flipped, it becomes $-x^3 - x$. Only g lands on itself, because $(-x)^2 = x^2$.',
    h: 'h changes: flipped, it becomes $x^2 - 2x$. Only g lands on itself, because $(-x)^2 = x^2$.',
  };
  beat('even-odd-guess', {
    learn: 'Three curves: f, g and h. Imagine flipping each one across the y-axis. Which one lands exactly on itself?',
    teach: 'Tap one of the three boxes below.',
    ask: 'f(x) = x³ + x, g(x) = 2 − x², h(x) = x² + 2x. Which graph does not change when flipped across the y-axis?',
    answer: 'g: g(−x) = 2 − (−x)² = 2 − x² = g(x). Flipped, f becomes −x³ − x and h becomes x² − 2x, so their graphs change.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    const w = (S.eW = options(ctx, EO));
    camNow(ctx, WD.eoBox, { bottom: w.inset().bottom });
    S.ef = curveOf(ctx, FIG.odd, {}, K.lav);
    S.eg = curveOf(ctx, FIG.even, {}, K.peri);
    S.eh = curveOf(ctx, FIG.neither, {}, K.text);
    S.eLabs = [wlab('f', [1.65, 4], K.lav), wlab('g', [2.3, -2.3], K.peri), wlab('h', [-3.1, 2.4], K.text, { align: 'right' })];
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(LaggedStart([S.ef.show({ runTime: 0.8 }), S.eg.show({ runTime: 0.8 }), S.eh.show({ runTime: 0.8 })], { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.eLabs.map((l) => Write(l, { runTime: 0.4 }))));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'g' });
    ctx.say(EO_SAY[g] || EO_SAY.g, 'Only g lands on itself.');
    await ctx.play(w.reveal('g'));
    // dashed copies flip across the y-axis: g's lands on g
    S.eCopies = [[FIG.odd, K.lav], [FIG.even, K.peri], [FIG.neither, K.text]].map(([f, c]) => curveOf(ctx, f, {}, c, { dash: '7 6', width: 2.5 }));
    await ctx.play(AnimGroup(S.eCopies.map((c) => c.show({ runTime: 0.3 }))));
    await ctx.play(AnimGroup(S.eCopies.map((c) => c.to({ b: -1 }, { runTime: 1.4 }))));
  });

  beat('even-odd', {
    learn: 'g is even: $g(-x) = g(x)$. f is odd: $f(-x) = -f(x)$, so a half turn about the origin lands it on itself. h is neither.',
    teach: 'Read the card.',
    ask: 'What are even and odd functions?',
    answer: 'Even: f(−x) = f(x), and the graph is its own mirror image in the y-axis. Odd: f(−x) = −f(x), and a half turn about the origin lands the graph on itself. Most functions, like h, are neither.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say();
    await ctx.play(S.eW.hide());
    const card = (S.eoCard = CH10.card(ctx.scene, {
      name: 'Even and odd',
      text: 'Even: $f(-x) = f(x)$, a mirror image in the y-axis. Odd: $f(-x) = -f(x)$, the same after a half turn about the origin.',
    }, { place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 }));
    await ctx.play(cam(ctx, WD.eoBox, card.inset(), 0.6));
    // f's flipped copy flips across the x-axis too, and lands back on f: f is odd
    await ctx.play(S.eCopies[0].to({ a: -1 }, { runTime: 1.2 }));
    await ctx.play(card.show());
  });

  // ================================================================== outside, times a number: stretches
  // a written with halves as fractions (½, 3/2), so the learner reads the number they set
  const aTex = (a) => {
    const m = Math.abs(a), sg = a < 0 ? '-' : '';
    return Number.isInteger(m) ? `${sg}${m}` : Number.isInteger(m * 2) ? `${sg}\\tfrac{${m * 2}}{2}` : `${sg}${num(m)}`;
  };
  const eqA = (a) => `${pink(aTex(a))}x^2`;
  const stretchText = () => `${dotMark(S.aHits.two)} a = 2  ${dotMark(S.aHits.half)} a = ½`;
  beat('stretch', {
    learn: 'Now a number times the heights: $y = a x^2$. Drag the point above x = 1 to set a. Make a = 2, then a = ½.',
    teach: 'Drag the point to a = 2, then to a = ½.',
    ask: 'What does multiplying x² by a number a do to the graph?',
    answer: 'It multiplies every height by a: a = 2 stretches the curve to twice as tall (it looks narrower), a = ½ squeezes it to half as tall (it looks wider).',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.aHits = { two: false, half: false };
    S.cp = curveOf(ctx, 'sq', {}, K.lav);
    S.eq = eqOf(ctx, eqA(1));
    S.eq.addUpdater(() => { S.eq.setContent(`y = ${eqA(S.cp.params().a)}`); });
    S.count = counter(ctx, stretchText());
    const extra = ins(eqIns(ctx), counterIns(ctx));
    camNow(ctx, WD.stretchBox, side(ctx, extra));
    parentSq(ctx, [-1.95, 2.9], 'right');
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.par.show({ runTime: 0.8 }), Write(S.parLab, { runTime: 0.5 })]));
    S.pan = AP.pan(ctx.scene, { home: WD.stretchBox, insets: side(ctx, extra), pad: pad(ctx) });
    S.ha = CH10.handle(ctx.scene, [1, 1], { id: 'a', project: CH10.onSegment([1, -1], [1, 5], { snapT: 0.5 / 6 }), valueText: (p) => `a is ${num(p[1])}` });
    S.ha.on('change', (ev) => { S.cp.set({ a: ev.p[1] }); });
    S.ha.on('release', () => {
      const a = S.ha.p()[1];
      if (near(a, 2)) S.aHits.two = true;
      if (near(a, 0.5)) S.aHits.half = true;
      S.count.setContent(stretchText());
      Object.assign(ctx.store, { a, hits: Object.assign({}, S.aHits) });
      ctx.poke();
    });
    S.aGuide = E.Line([1, -1], [1, 5], { stroke: K.muted, width: 1.2, dash: '4 5', z: 3 });
    await ctx.play(AnimGroup([S.cp.show({ runTime: 0.6 }), Create(S.aGuide, { runTime: 0.5 }), FadeIn(S.eq, { runTime: 0.5 }), FadeIn(S.count, { runTime: 0.4 }), S.ha.show()]));
    const done = () => S.aHits.two && S.aHits.half;
    if (ctx.rebuilding) {
      if (ctx.store.hits) Object.assign(S.aHits, ctx.store.hits);
      if (ctx.store.a !== undefined) { S.ha.setDraft([1, ctx.store.a]); S.cp.set({ a: ctx.store.a }); }
      S.count.setContent(stretchText());
      S.ha.lock();
      return;
    }
    await ctx.explore({ done, progress: () => (S.aHits.two ? 1 : 0) + (S.aHits.half ? 1 : 0) });
    S.ha.lock();
    await moveOn(ctx);
  });

  // ================================================================== inside, times a number: squeezes across
  const SQZ = [{ id: 'half', text: 'At −1, 0 and 1' }, { id: 'double', text: 'At −4, 0 and 4' }];
  beat('squeeze-guess', {
    learn: 'A new curve, $y = g(x)$, crosses the x-axis at −2, 0 and 2. Where does $y = g(2x)$ cross it?',
    teach: 'Tap one of the two boxes below.',
    ask: 'g(x) crosses the x-axis at −2, 0 and 2. Where does y = g(2x) cross it?',
    answer: 'At −1, 0 and 1: g(2x) is 0 when 2x is −2, 0 or 2, that is when x is −1, 0 or 1. The curve is squeezed to half its width.',
  }, async (ctx) => {
    begin(ctx);
    if (S.pan) S.pan.off();
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.eq = eqOf(ctx, form('cub', { b: 2 }));
    const w = (S.qW = options(ctx, SQZ));
    camNow(ctx, WD.cubBox, ins(eqIns(ctx), { bottom: w.inset().bottom }));
    S.g = curveOf(ctx, 'cub', {}, K.text);
    // (the name goes above the curve's hump on the left, where neither g(x) nor g(2x) passes: on the right, g's steep rise
    // runs through it in teaching mode's larger text, and on an upright phone that side lies under Continue)
    S.gLab = wlab('y = g(x)', [-0.7, 2.7], K.text, { align: 'right' });
    S.gZeros = [-2, 0, 2].map((x) => FIG.dot([x, 0], K.text, 4.5));
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.g.show({ runTime: 1 }), Write(S.gLab, { runTime: 0.5 }), FadeIn(S.eq, { runTime: 0.5 })]));
    await ctx.play(LaggedStart(S.gZeros.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }));
    await ctx.play(w.show());
    S.qGuess = await ctx.ask(w, { default: 'half' });
    ctx.say('Let\'s see.', 'Watch the curve change.');
    await ctx.wait(0.5);
  });

  const SQZ_SAY = {
    half: 'Right: −1, 0 and 1. With 2x inside, the curve gets to each height twice as fast, so it is half as wide. Inside acts backwards again.',
    double: 'It crosses at −1, 0 and 1: with 2x inside, the curve gets to each height twice as fast, so it is half as wide, not twice.',
  };
  beat('squeeze-reveal', {
    learn: 'With $2x$ inside, the curve reaches every height twice as fast, so it is half as wide. Inside acts backwards again: ×2 squeezes.',
    teach: 'Watch the curve squeeze toward the y-axis.',
    ask: 'Why is y = g(2x) narrower than y = g(x), not wider?',
    answer: 'At x = 1, g(2x) is g(2): it reaches the height g had at 2 already at 1. Every height arrives at half the x, so the curve is squeezed to half its width.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say(SQZ_SAY[S.qGuess] || SQZ_SAY.half, 'It crosses at −1, 0 and 1.');
    await ctx.play(S.qW.reveal('half'));
    S.qc = curveOf(ctx, 'cub', {}, K.truth);
    S.qArr = [[-2, -1], [2, 1]].map(([a, b]) => FIG.arrow([a, 0], [b, 0], { color: K.gold }));
    await ctx.play(S.qc.show({ runTime: 0.4 }));
    await ctx.play(AnimGroup([S.qc.to({ b: 2 }, { runTime: 1.4 }), ...S.qArr.map((a) => a.show(1))]));
    S.qZeros = [-1, 1].map((x) => FIG.dot([x, 0], K.truth, 4.5));
    await ctx.play(AnimGroup(S.qZeros.map((d) => FadeIn(d, { runTime: 0.3 }))));
  });

  // ================================================================== order matters
  const ORD = [{ id: 'diff', text: 'Different curves' }, { id: 'same', text: 'The same curve' }];
  beat('order-guess', {
    learn: 'Start from $y = (x - 1)^2$. Lift it 3, then stretch ×2 and flip; or stretch ×2 and flip, then lift it 3. Same curve?',
    teach: 'Tap one of the two boxes below.',
    ask: 'From y = (x − 1)²: shift up 3, then stretch by 2 and flip; or stretch by 2 and flip, then shift up 3. Do the two orders give the same curve?',
    answer: 'No. Stretching after the lift stretches the lift too: up 3 then ×(−2) gives −2(x − 1)² − 6, with its top at (1, −6). ×(−2) then up 3 gives −2(x − 1)² + 3, with its top at (1, 3).',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    const w = (S.oW = options(ctx, ORD));
    // on an upright phone no side of the curve has room for its name clear of the Back and Continue zones: the formula goes
    // top left instead, where the reveal's legend then takes its place
    camNow(ctx, WD.orderBox, ins(ctx.narrow ? eqIns(ctx) : {}, { bottom: w.inset().bottom }));
    S.o0 = curveOf(ctx, 'sq', { h: 1 }, K.text);
    S.o0Lab = ctx.narrow ? eqOf(ctx, '(x - 1)^2') : wlab('y = (x - 1)^2', [-1.2, 3], K.text, { align: 'right' });
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.o0.show({ runTime: 0.9 }), Write(S.o0Lab, { runTime: 0.5 })]));
    await ctx.play(w.show());
    S.oGuess = await ctx.ask(w, { default: 'diff' });
    ctx.say('Let\'s build both.', 'Watch both orders.');
    await ctx.wait(0.5);
  });

  const ORD_SAY = {
    diff: 'Right: different. Stretch first, then lift: top at (1, 3). Lift first, and the stretch doubles and flips the lift too: top at (1, −6).',
    same: 'They differ. Stretch first, then lift: top at (1, 3). Lift first, and the stretch doubles and flips the lift too: top at (1, −6).',
  };
  beat('order-reveal', {
    learn: 'Stretch first, then lift: top at (1, 3). Lift first, and the stretch doubles and flips the lift too: top at (1, −6).',
    teach: 'Watch both orders, one after the other.',
    ask: 'Why does lifting first put the top at (1, −6)?',
    answer: 'After the lift the heights are (x − 1)² + 3. Multiplying them by −2 also turns the + 3 into − 6, so the top lands at (1, −6). In y = −2(x − 1)² + 3 the stretch comes first and the lift last.',
  }, async (ctx) => {
    begin(ctx);
    ctx.say(ORD_SAY[S.oGuess] || ORD_SAY.diff, 'Stretch first, then lift: top at (1, 3).');
    await ctx.play(S.oW.reveal('diff'));
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    // the start curve has done its job; the options make room for the whole picture
    const legend = (row, tex) => new Label(`\\text{${tex}}`, { space: 'hud', at: [ctx.insets.left + 14, ctx.insets.top + 6 + row * 26 * ctx.uiScale * (ctx.narrow ? 0.85 : 1)], align: 'left', valign: 'top', size: ctx.narrow ? 15 : 18, color: K.lav, z: 30, cls: 'ap-eq' });
    const legIns = { top: Math.round(60 * ctx.uiScale) };
    await ctx.play(AnimGroup([S.oW.hide(), fadeOf([S.o0Lab, S.o0.mobs]), cam(ctx, WD.orderBox, legIns, 0.6)]));
    // the right order (solid): stretch and flip, then up 3; the wrong order (dashed): up 3, then stretch and flip
    S.oR = curveOf(ctx, 'sq', { h: 1 }, K.lav);
    S.oW2 = curveOf(ctx, 'sq', { h: 1 }, K.lav, { dash: '8 6' });
    S.oR.mobs[0].el.dataset.order = 'right';
    S.oW2.mobs[0].el.dataset.order = 'wrong';
    await ctx.play(AnimGroup([S.oR.show({ runTime: 0.3 }), S.oW2.show({ runTime: 0.3 })]));
    await ctx.play(S.oR.to({ a: -2 }, { runTime: 1 }));
    await ctx.play(S.oR.to({ k: 3 }, { runTime: 0.8 }));
    S.oRLab = legend(0, 'solid: stretch, then up 3');
    S.oRDot = FIG.dot([1, 3], K.lav, 5);
    await ctx.play(AnimGroup([FadeIn(S.oRDot, { runTime: 0.3 }), Write(S.oRLab, { runTime: 0.5 })]));
    await ctx.play(S.oW2.to({ k: 3 }, { runTime: 0.8 }));
    await ctx.play(S.oW2.to({ a: -2, k: -6 }, { runTime: 1.2 }));
    S.oWLab = legend(1, 'dashed: up 3, then stretch');
    S.oWDot = FIG.dot([1, -6], K.lav, 5);
    await ctx.play(AnimGroup([FadeIn(S.oWDot, { runTime: 0.3 }), Write(S.oWLab, { runTime: 0.5 })]));
  });

  // ================================================================== back to the mystery curve
  const RESOLVE_SAY = {
    m1: 'You picked $y = -2(x - 1)^2 + 3$: right. Right 1, stretch ×2 and flip, then up 3: it lands exactly on the mystery curve.',
    m2: 'You picked $y = -2(x + 1)^2 + 3$, which moves left 1. Inside acts backwards: $x - 1$ moves right 1. The answer is $-2(x - 1)^2 + 3$.',
    m3: 'You picked $y = -\\tfrac{1}{2}(x - 1)^2 + 3$, which is wider. This curve is narrower: ×2, not ×½. The answer is $-2(x - 1)^2 + 3$.',
  };
  beat('resolve', {
    learn: 'The mystery curve is $y = -2(x - 1)^2 + 3$: right 1, stretched ×2 and flipped, then lifted 3. Check your pick.',
    teach: 'Check your guess.',
    ask: 'Which formula draws the mystery curve, and what does each number do?',
    answer: 'y = −2(x − 1)² + 3. The 1 inside moves x² right 1, the −2 stretches it ×2 and flips it, and the 3 lifts it 3. −2(x + 1)² + 3 moves left; −½(x − 1)² + 3 is too wide.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.eq = eqOf(ctx, form('sq', WD.mystery));
    const w = (S.mW = options(ctx, MYS, { markWrong: true }));
    w.setDraft(S.mGuess); w.lock();
    camNow(ctx, WD.home, ins(eqIns(ctx), { bottom: w.inset().bottom }));
    S.mys = curveOf(ctx, 'sq', WD.mystery, K.peri, { width: 5 });
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(S.mys.show({ runTime: 0.9 }));
    S.fit = curveOf(ctx, 'sq', {}, K.lav);
    await ctx.play(S.fit.show({ runTime: 0.4 }));
    await ctx.play(S.fit.to({ h: 1 }, { runTime: 0.7 }));
    await ctx.play(S.fit.to({ a: -2 }, { runTime: 0.8 }));
    await ctx.play(S.fit.to({ k: 3 }, { runTime: 0.7 }));
    S.fit.setColor(K.truth);
    await ctx.play(AnimGroup([FadeIn(S.eq, { runTime: 0.5 }), E.Indicate(S.fit.mobs, { runTime: 0.8 })]));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    ctx.say(RESOLVE_SAY[S.mGuess] || RESOLVE_SAY.m1, 'It is y = −2(x − 1)² + 3.');
    await ctx.play(w.reveal('m1'));
  });

  // ================================================================== your turn
  // (an upright phone frames a little less around the curve, so it is not drawn at 20 px to a unit)
  const ytHome = (ctx) => (ctx.narrow ? WD.ytHomeN : WD.ytHome);
  beat('your-turn', {
    learn: 'Your turn. The periwinkle curve is √x, moved and flipped. Type its formula, or build it with the keys.',
    teach: 'Type the formula, then press Check.',
    ask: 'The curve starts at (−3, 2) and falls to the right, the shape of √x. What is its formula?',
    answer: 'y = 2 − √(x + 3): √x moved 3 left (+ 3 inside), flipped (a minus outside), then lifted 2. The tempting slip is √(x − 3), which would start at x = 3.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'Type a formula for this curve.', answer: '2-√(x+3)', lo: -3, hi: 10,
      hints: [['2-√(x-3)', 'It starts at x = −3. What number inside makes √( ) zero there?'], ['2+√(x+3)', 'That one rises. This curve falls: what flips heights?']],
      fallback: 'Find where it starts, (−3, 2), then ask which way it goes.',
    }));
    camNow(ctx, ytHome(ctx), ans.insets);
    S.yt = curveOf(ctx, 'rt', { a: -1, h: -3, k: 2 }, K.peri);
    S.ytDot = FIG.dot([-3, 2], K.peri, 5);
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.yt.show({ runTime: 1 }), FadeIn(S.ytDot, { runTime: 0.4 })]));
    S.pan = AP.pan(ctx.scene, { home: ytHome(ctx), insets: side(ctx, ans.insets), pad: pad(ctx) });
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: 'Build it from $\\sqrt{x}$: 3 to the left (+3 inside), flip the heights (a minus outside), then 2 up: $y = 2 - \\sqrt{x + 3}$.',
    teach: 'Watch √x move, flip and rise.',
    ask: 'How is y = 2 − √(x + 3) built from y = √x?',
    answer: 'Move √x 3 to the left (+ 3 inside acts backwards), flip it across the x-axis (a minus outside flips heights), then lift it 2: it starts at (−3, 2) and falls to the right.',
  }, async (ctx) => {
    begin(ctx);
    if (S.pan) S.pan.off();
    await wipe(ctx, 0.5);
    ctx.say();
    S.pl = planeOf(ctx);
    S.yb = curveOf(ctx, 'rt', {}, K.lav);
    S.eq = eqOf(ctx, form('rt', {}));
    S.eq.addUpdater(() => { S.eq.setContent(`y = ${form('rt', S.yb.params())}`); });
    camNow(ctx, ytHome(ctx), eqIns(ctx));
    S.ytw = curveOf(ctx, 'rt', {}, K.text);
    S.ytp = curveOf(ctx, 'rt', { a: -1, h: -3, k: 2 }, K.peri, { dash: '6 6', width: 2 });
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.ytw.show({ runTime: 0.8 }), S.ytp.show({ runTime: 0.8 }), FadeIn(S.eq, { runTime: 0.5 })]));
    await ctx.play(S.yb.show({ runTime: 0.3 }));
    // 3 left (gold)
    S.w1 = FIG.arrow([0, 0], [-3, 0], { color: K.gold });
    await ctx.play(AnimGroup([S.w1.show(0.9), S.yb.to({ h: -3 }, { runTime: 1 })]));
    // flip (pink): two points to their mirror images
    S.w2 = [[1, 2], [6, 3]].map(([x, y]) => FIG.arrow([x, y], [x, -y], { color: K.pink, width: 1.8 }));
    await ctx.play(AnimGroup([...S.w2.map((a) => a.show(0.9)), S.yb.to({ a: -1 }, { runTime: 1 })]));
    // 2 up (pink)
    S.w3 = FIG.arrow([-3, 0], [-3, 2], { color: K.pink });
    await ctx.play(AnimGroup([S.w3.show(0.7), S.yb.to({ k: 2 }, { runTime: 0.8 })]));
    S.yb.setColor(K.truth);
    S.ybDot = FIG.dot([-3, 2], K.truth, 5);
    await ctx.play(FadeIn(S.ybDot, { runTime: 0.3 }));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    `Outside the function (${pink('a')} and ${pink('k')}): it changes heights, and does what it says.`,
    `Inside (${gold('h')}, and a number times x): it changes x, and does the opposite.`,
  ];
  beat('takeaway', {
    learn: 'Two things to keep: outside the function changes heights and does what it says; inside changes x and does the opposite.',
    teach: 'Read the two points to keep.',
    ask: 'What does each part of y = a·f(x − h) + k do to the graph of f?',
    answer: 'Outside the function, a stretches (and with a minus flips) the heights and k lifts them: they do what they say. Inside, h moves the graph h to the right, and a number times x squeezes it: they do the opposite.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    // (on an upright phone 30 px in both modes: teaching mode's larger labels would run it under the Back and Continue zones)
    const big = (S.big = new Label(`y = ${pink('a')}\\,f(x - ${gold('h')}) + ${pink('k')}`, { space: 'hud', at: [centerX(ctx), ctx.insets.top + (ctx.narrow ? 40 : 60)], size: ctx.narrow ? 30 / ctx.uiScale : 40, color: K.text, z: 30 }));
    await ctx.play(Write(big, { runTime: 0.8 }));
    S.keep = CH8.list(ctx.scene, KEEP.map((t) => t.replace(/\\textcolor\{[^}]+\}\{([^}]+)\}/g, (m) => `$${m}$`)), { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 640, top: (ctx.insets.top + (ctx.narrow ? 84 : 116)) / ctx.size.h });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: here are $x^2$ and $\\sqrt{x}$, and a curve that rises out of both. What does adding two curves do?',
    teach: 'Next: Combining Functions',
    ask: 'What could it mean to add two curves, like x² and √x, instead of adding a number to one curve?',
    answer: 'The next lesson adds, subtracts, multiplies and divides functions: at each x, the new height is built from the two heights. x² + √x adds the heights of x² and √x at every x ≥ 0.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx);
    ctx.say();
    S.pl = planeOf(ctx);
    camNow(ctx, [-1.5, -1, 3, 5], ctx.narrow ? eqIns(ctx) : {});
    S.t1 = curveOf(ctx, 'sq', {}, K.text);
    S.t2 = curveOf(ctx, 'rt', {}, K.text);
    S.t3 = curveOf(ctx, (x) => x * x + Math.sqrt(x), {}, K.lav);
    // (on an upright phone the left of x² lies under the Back zone, and √x's name ran under Continue in teaching mode: there x²
    // is named right of its right branch, and √x under its own curve)
    S.tLabs = [
      ctx.narrow ? wlab('y = x^2', [1.9, 2.9]) : wlab('y = x^2', [-1.7, 2], K.text, { align: 'right' }),
      wlab('y = \\sqrt{x}', ctx.narrow ? [1.55, 0.65] : [2.05, 1.9]),
      // the new curve's formula at the top left, as the lesson writes every new curve (beside it, it crossed the y-axis); on an
      // upright phone at the top right, right of the y-axis and its numbers
      eqOf(ctx, 'x^2 + \\sqrt{x}', K.lav, ctx.narrow),
    ];
    await ctx.play(S.pl.show({ runTime: 0.6 }));
    await ctx.play(AnimGroup([S.t1.show({ runTime: 0.8 }), S.t2.show({ runTime: 0.8 }), Write(S.tLabs[0], { runTime: 0.5 }), Write(S.tLabs[1], { runTime: 0.5 })]));
    await ctx.play(AnimGroup([S.t3.show({ runTime: 1.2 }), Write(S.tLabs[2], { runTime: 0.6 })]));
  });

  root.LESSON = { title: 'Transformations of Functions', beats, tint: [] };
})(window);
