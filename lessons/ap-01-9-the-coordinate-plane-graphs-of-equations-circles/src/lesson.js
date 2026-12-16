// "The Coordinate Plane; Graphs of Equations; Circles": the opening quote, then the beats, written for someone meeting the ideas
// for the first time: a city's street corners become points (x, y), the Pythagorean Theorem measures across a grid, a graph is
// every point that makes its equation true, and a circle, every point at one distance from a center, is the Distance Formula
// squared. One idea per beat, a reason after each reveal. Every beat carries its own guide {learn, teach, ask, answer}; the
// teacher's guide is built from them. S holds what later beats reuse; the first real beat (city) resets it, so replaying the
// beats up to any step always rebuilds the same picture.
// Colors, for the whole lesson: white the café, Mia's home, the first point, curves before their reveal and settled results;
// lavender the second point (Leo's home, (−3, 2), Q); gold across (x-gaps, the across leg, the x-average, h); pink up (y-gaps, the
// up leg, the y-average, k); violet (periwinkle) every exponent; gray the street grid, notes, mirror arrows and struck options.
// The radius is white: a length in every direction. The learner's guess yellow, the truth blue; green and red only mean right
// and wrong. In the teaser (no plane on stage) gold is the clock's time and pink the water's depth.
(function (root) {
  const { Label, Text, Create, Write, FadeIn, AnimGroup, LaggedStart, Succession, Indicate, Transform } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W, CITY = FIG.city;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const begin = (ctx) => { S.nw = ctx.narrow; };
  // two short boxes sit in one row on a phone too, so the figure keeps the height; more stack there when they don't fit.
  // On a phone held upright the boxes take the lower part of the stage, where the plane would run on under them (its axis
  // through the boxes, its numbers between them): there a guess on the plane (o.floor) gets a black floor from the top of the
  // band the boxes take down to the bottom of the stage, so the plane stops above the boxes. The floor comes and goes with them.
  const options = (ctx, items, o = {}) => {
    const { floor: wantFloor, ...rest } = o;
    const w = W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17, layout: items.length <= 2 ? 'row' : 'auto' }, rest));
    if (!wantFloor || !ctx.narrow) return w;
    const f = floorOf(ctx, w), show0 = w.show, hide0 = w.hide;
    w.floor = f;
    w.show = () => AnimGroup([FadeIn(f, { runTime: 0.3 }), show0()]);
    w.hide = () => AnimGroup([hide0(), FIG.fade(f, 0.5)]);
    return w;
  };
  // the floor: a black HUD rect over the band the boxes take (from the band's top to the stage's bottom, the whole width), under
  // every other HUD shape (the boxes, their marks) and over the whole world layer (the plane, its numbers, the curves); drawn
  // after the plane's numbers each frame, it also hides any number that would reach into it, so none shows cut in half
  let FL = null;
  function floorOf(ctx, w) {
    if (!FL) {
      FL = class extends E.PathMob {
        draw(scene) {
          super.draw(scene);
          if (!(+this.style.opacity > 0.01)) return;
          const top = this.pts[0][1];
          for (const t of document.querySelectorAll('[data-ap="num"]')) {
            if (t.style.display === 'none') continue;
            if (t.getBoundingClientRect().bottom > top - 1) t.style.display = 'none';
          }
        }
      };
    }
    const sc = ctx.scene, band = w.inset().bottom;
    const f = new FL([[0, 0], [1, 0], [1, 1], [0, 1]], { space: 'hud', closed: true, stroke: 'none', width: 0, fill: K.black, fillOpacity: 1, z: -1, attrs: { 'data-fig': 'floor' } });
    f.addUpdater((m) => { const top = sc.size.h - sc.baseInsets.bottom - band, W0 = sc.size.w, H0 = sc.size.h; m.pts = [[0, top], [W0, top], [W0, H0], [0, H0]]; });
    return f;
  }
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  // on a phone the figure keeps a little clear of the Back and Continue zones, so no label sits under an arrow
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra || {});
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  // a beat's world box: on a phone held upright the narrower one where FIG.WN has it (the figure fills the column there)
  const boxOf = (ctx, k) => (ctx.narrow && FIG.WN[k]) || WD[k];
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(E.FadeOut(list, { runTime }));
    ctx.scene.clear();
  }
  // fade out everything on stage except `keep` (the plane, a curve that stays)
  async function wipeBut(ctx, keep = [], runTime = 0.5) {
    const k = new Set([keep].flat(Infinity).filter(Boolean));
    const list = ctx.scene.mobs.filter((m) => !k.has(m));
    if (list.length) await ctx.play(E.FadeOut(list, { runTime }));
    for (const m of list) if (m.scene) ctx.scene.remove(m);
  }
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const gold = (s) => col(K.gold, s), pink = (s) => col(K.pink, s), lav = (s) => col(K.lav, s), blue = (s) => col(K.truth, s), vio = (s) => col(K.violet, s), gray = (s) => col(K.muted, s);
  // every exponent violet: ^{…} and ^n become ^{\textcolor{violet}{…}}
  const ex = (t) => t.replace(/\^\{([^{}]*)\}|\^([0-9a-z])/g, (m, a, b) => `^{${vio(a ?? b)}}`);
  const sz = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  const wl = (tex, at, size, color = K.text, o = {}) => new Label(tex, Object.assign({ at, size, color, z: 20 }, o));
  const wt = (text, at, size, color = K.text, o = {}) => Text(text, Object.assign({ at, size, color, z: 20 }, o));
  // the caption tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['Leo', 'across', 'up', '(6, 6)', 'h', 'k', '16', '12'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const TG = (p) => [p, K.gold], TL = (p) => [p, K.lav], TP = (p) => [p, K.pink], TB = (p) => [p, K.truth];
  // the column beside a figure (right on a laptop, above it on a phone), and the lines of a beat with no figure
  // equation lines; every line (a replace's new one too) goes on a black ground (class ap-eq), so the plane's grid lines and
  // numbers never run through it. CH10.eqs takes no class, so a hidden HUD mob gives each line the class as it comes on stage.
  const eqsOf = (ctx, o = {}) => {
    const q = CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300, maxNarrow: 3 }, o));
    const g = E.Poly([[0, 0], [0, 0]], { space: 'hud', stroke: 'none', opacity: 0 });
    g.addUpdater(() => {
      for (const id of q.rows()) {
        const l = q.line(id);
        if (!l || l.cls) continue;
        l.cls = 'ap-eq';
        if (l.el) l.el.classList.add('ap-eq');
      }
    });
    ctx.scene.add(g);
    return q;
  };
  const readoutOf = (ctx, rows) => CH10.readout(ctx.scene, rows, { size: ctx.narrow ? 16 : 19, place: ctx.narrow ? 'top' : 'right' });
  // a card sits at the bottom on a laptop; on a phone at the top, or at the bottom when equation lines hold the top
  const cardOf = (ctx, c, eqsAbove = false) => tagCard(CH10.card(ctx.scene, c, { place: ctx.narrow && !eqsAbove ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 }));
  // A card's frame and words carry data-card: the tests hold the card's place clear of the Back and Continue zones, while how its
  // words fit inside it (a long name, a formula wider than the card) is the kit's to settle
  const tagCard = (card) => { for (const m of card.mobs) m.attrs = Object.assign({}, m.attrs, { 'data-card': m === card.mobs[0] ? 'frame' : 'text' }); return card; };
  // beside a figure: on a wide stage the card sits bottom right, under the equation column and as wide as it, so the figure keeps
  // its size; on a phone it goes under the figure (the equation lines hold the top). cardIns is what the figure must keep clear.
  const sideCard = (ctx, c) => (ctx.narrow ? cardOf(ctx, c, true)
    : tagCard(CH10.card(ctx.scene, c, { place: 'bottom', width: 300, offset: { x: () => (ctx.size.w - ctx.insets.left - ctx.insets.right - 300 * ctx.uiScale) / 2 - 8 * ctx.uiScale } })));
  const cardIns = (ctx, card) => (ctx.narrow ? card.inset() : {});
  // the explore counter, just above the caption band
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const counter = (ctx, text) => Text(text, { space: 'hud', at: counterAt(ctx), size: ctx.narrow ? 14 : 17, color: K.muted, z: 30 });
  const anim = (runTime, update, rateFunc = E.rate.linear) => new E.Anim({ runTime, rateFunc }, { update, finish: () => update(1) });
  // a guess's boxes
  async function ask(ctx, items, def, o) {
    const w = options(ctx, items, o);
    await ctx.play(w.show());
    return { w, g: await ctx.ask(w, { default: def }) };
  }
  // an equation written top left of the plane, on a black ground (class ap-eq), for a beat whose figure needs the width
  const eqSize = (ctx) => (ctx.narrow ? 20 : 26);
  const eqTopIns = (ctx) => ({ top: Math.round(eqSize(ctx) * 1.9 * ctx.uiScale) });
  const eqTop = (ctx, tex) => new Label(tex, { space: 'hud', at: [ctx.insets.left + 14, ctx.insets.top + 6], align: 'left', valign: 'top', size: eqSize(ctx), color: K.text, z: 30, cls: 'ap-eq' });
  // the world rectangle the stage shows now
  const view = (ctx) => {
    const c = ctx.scene.cam, a = c.toWorld([0, 0]), b = c.toWorld([ctx.size.w, ctx.size.h]);
    return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  };

  // ---------------------------------------------------------------- figure parts
  const dot = (p, color = K.text, r = 5, o = {}) => { const d = FIG.dot(p, color, r, o.z ?? 12); if (o.fig) d.attrs = { 'data-fig': o.fig }; return d; };
  const seg = (p, q, color = K.text, o = {}) => E.Line(p, q, Object.assign({ stroke: color, width: 2.5, z: 8 }, o));
  const dashed = (p, q, color, o = {}) => seg(p, q, color, Object.assign({ dash: '6 5', width: 2 }, o));
  const circleOf = (c, r, color = K.truth, o = {}) => new E.Arc(c, r, 0, 360, Object.assign({ stroke: color, width: 2.5, z: 7, n: 180, attrs: { 'data-fig': 'circle' } }, o));
  const toColor = (mobs, color, runTime = 0.6) => AnimGroup([mobs].flat().map((m) => Transform(m, m instanceof Label ? { color } : { stroke: color }, { runTime })));
  // the plane stays from beat to beat; made (and faded in) only when it is not on stage
  const planeOn = () => !!(S.pl && S.pl.mobs[0].scene);
  const planeKeep = () => (planeOn() ? S.pl.mobs : []);
  const plane = (ctx) => { if (planeOn()) return E.Wait(0.01); S.pl = AP.plane(ctx.scene); return S.pl.show({ runTime: 0.6 }); };
  // the across leg (gold) and the up leg (pink) from p to q, with their lengths
  function legs(ctx, p, q, o = {}) {
    const m = [q[0], p[1]], ls = sz(ctx, 18, 15), u = ctx.uiScale;
    const a = seg(p, m, K.gold, { width: 3 }), b = seg(m, q, K.pink, { width: 3 });
    const la = wl(`${Math.abs(q[0] - p[0])}`, [(p[0] + q[0]) / 2, p[1]], ls, K.gold, { dy: (q[1] >= p[1] ? 13 : -13) * u });
    const lb = wl(`${Math.abs(q[1] - p[1])}`, [q[0], (p[1] + q[1]) / 2], ls, K.pink, { dx: (q[0] >= p[0] ? 12 : -12) * u });
    const R = { a, b, la, lb, mobs: [a, b, la, lb] };
    R.show = (runTime = 0.6) => Succession([Create(a, { runTime }), Create(b, { runTime }), ...(o.labels === false ? [] : [AnimGroup([Write(la, { runTime: 0.4 }), Write(lb, { runTime: 0.4 })])])]);
    return R;
  }
  // a copy of a glyph of an equation line flies onto a world label (the result lands on the figure)
  function flyOut(ctx, eq, id, frag, target, runTime = 1) {
    const r = eq.glyph(id, frag)();
    const tmp = new Label(target.content, { space: 'hud', at: [r.x + r.w / 2, r.y + r.h / 2], size: target.size, color: target.color, z: 40 });
    ctx.scene.add(tmp);
    return E.TransformMatchingTex(tmp, target, { runTime });
  }

  // ---------------------------------------------------------------- the city: streets x = 1…11 across, avenues y = 1…11 up
  // a line of text turned a quarter turn (the avenues' title, read bottom to top)
  let VT = null;
  const vtext = (s, at, size, color) => {
    if (!VT) {
      VT = class extends E.Mob {
        constructor(t, p, px, o) { super(o); this.t = t; this.at = p; this.px = px; }
        createEl() { const e = E.svgEl('text', { 'text-anchor': 'middle', 'dominant-baseline': 'central' }); e.textContent = this.t; e.style.fontFamily = 'var(--text-serif)'; return e; }
        draw(scene) {
          const [x, y] = this.toScreen(this.at), e = this.el;
          e.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(-90)`);
          e.setAttribute('font-size', (this.px * ((scene && scene.uiScale) || 1)).toFixed(2));
          e.setAttribute('fill', this.style.stroke);
          e.setAttribute('opacity', this.style.opacity);
          e.setAttribute('pointer-events', 'none');
        }
      };
    }
    return new VT(s, at, size, { stroke: color, z: 2 });
  };
  function cityGrid(ctx) {
    const ns = sz(ctx, 14, 12), lines = [], nums = [];
    for (let v = CITY.lo; v <= CITY.hi; v++) {
      lines.push(E.Line([v, 0.5], [v, 11.5], { stroke: K.muted, width: 1, strokeOpacity: 0.5, z: 1 }));
      lines.push(E.Line([0.5, v], [11.5, v], { stroke: K.muted, width: 1, strokeOpacity: 0.5, z: 1 }));
      // under 700 px only the odd numbers, so they never touch
      if (!ctx.narrow || v % 2) nums.push(wl(`${v}`, [v, -0.1], ns, K.muted, { z: 2 }), wl(`${v}`, [0.1, v], ns, K.muted, { z: 2 }));
    }
    const titles = [wt('Street', [6, -0.8], ns, K.muted, { z: 2 }), vtext('Avenue', [-0.6, 6], ns, K.muted)];
    const G = { lines, nums, titles, mobs: [...lines, ...nums, ...titles] };
    G.show = () => Succession([LaggedStart(lines.map((l) => Create(l, { runTime: 0.5 })), { lagRatio: 0.05 }), FadeIn([...nums, ...titles], { runTime: 0.5 })]);
    return G;
  }
  function cafeOf(ctx, color = K.text) {
    const c = FIG.cup(CITY.cafe), u = ctx.uiScale;
    const body = E.Poly(c.body, { stroke: color, width: 2, fill: K.black, fillOpacity: 1, z: 12 });
    const handle = new E.Arc(c.handle.c, c.handle.r, -80, 80, { stroke: color, width: 2, z: 12, n: 24 });
    const name = wt('café', [CITY.cafe[0] + 0.45, CITY.cafe[1] + 0.5], sz(ctx, 16, 13), K.muted, { align: 'left' });
    const R = { mobs: [body, handle, name] };
    R.show = (runTime = 0.5) => AnimGroup([Create(body, { runTime }), Create(handle, { runTime }), Write(name, { runTime: 0.4 })]);
    return R;
  }
  function homeOf(ctx, p, name, color, below) {
    const u = ctx.uiScale;
    const house = E.Poly(FIG.house(p), { closed: true, stroke: color, width: 2, fill: K.black, fillOpacity: 1, z: 12 });
    const lab = wt(name, p, sz(ctx, 16, 13), color, { dy: (below ? 22 : -24) * u });
    const R = { house, lab, mobs: [house, lab] };
    R.show = (runTime = 0.5) => AnimGroup([Create(house, { runTime }), Write(lab, { runTime: 0.4 })]);
    return R;
  }

  // ================================================================== the hook: a café on a street grid
  beat('city', {
    learn: 'Streets and avenues form a grid one block apart. Mia lives at 2nd Street and 3rd Avenue, exactly 5 blocks from the café in a straight line.',
    teach: 'Find the two homes and the café.',
    ask: 'Where are the café and the two homes?',
    answer: 'The café is at 6th St & 6th Ave; Mia\'s home at 2nd St & 3rd Ave, 5 blocks from the café in a straight line; Leo\'s at 10th St & 9th Ave.',
  }, async (ctx) => {
    reset();
    begin(ctx);
    await wipe(ctx, 0.4);
    paint(ctx, [TL('Leo')]);
    ctx.say();
    camNow(ctx, WD.city);
    S.grid = cityGrid(ctx);
    await ctx.play(S.grid.show());
    S.cafe = cafeOf(ctx);
    await ctx.play(S.cafe.show());
    S.mia = homeOf(ctx, CITY.mia, 'Mia', K.text, true);
    S.leo = homeOf(ctx, CITY.leo, 'Leo', K.lav, false);
    await ctx.play(LaggedStart([S.mia.show(), S.leo.show()], { lagRatio: 0.5 }));
    // the straight line from Mia's home to the café, 5 blocks
    S.miaSeg = seg(CITY.mia, CITY.cafe, K.text, { z: 6 });
    S.miaSegL = wt('5 blocks', [3.55, 5.05], sz(ctx, 15, 12), K.muted, { align: 'right' });
    await ctx.play(Succession([Create(S.miaSeg, { runTime: 0.8 }), Write(S.miaSegL, { runTime: 0.4 })]));
  });

  const CORNERS = [{ id: 'c4', text: '4 corners' }, { id: 'c8', text: '8 corners' }, { id: 'c12', text: '12 corners' }];
  beat('corners-guess', {
    learn: 'How many street corners in the city are exactly 5 blocks from the café in a straight line?',
    teach: 'Tap one of the three boxes below.',
    ask: 'How many corners are exactly 5 blocks from the café, measured in a straight line?',
    answer: 'Held until the end: 12. Four lie straight along the streets; eight more lie 3 across and 4 up, or 4 across and 3 up, in each direction, like Mia\'s home.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('Leo')]);
    ctx.say();
    const w = (S.cW = options(ctx, CORNERS));
    await ctx.play(cam(ctx, WD.city, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.cGuess = await ctx.ask(w, { default: 'c12' });
    ctx.say('Saved. We\'ll find a way to list them all, and check at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== the coordinate plane
  const ROMAN = [['I', [4, 5]], ['II', [-4, 5]], ['III', [-4, -4]], ['IV', [4, -4]]];
  beat('plane', {
    learn: 'Number streets across and avenues up from 0: each corner gets an address (x, y). Run the lines on past 0: the coordinate plane.',
    teach: 'Watch the streets become axes.',
    ask: 'What do the two numbers of (2, 3) tell you?',
    answer: 'x = 2 is how far across from the y-axis, y = 3 how far up from the x-axis. The axes split the plane into four quadrants, I to IV.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    S.p23 = dot(CITY.mia, K.text, 5);
    const gone = [S.grid.mobs, S.cafe.mobs, S.leo.mobs, S.mia.mobs, S.miaSeg, S.miaSegL];
    S.pl = AP.plane(ctx.scene);
    await ctx.play(AnimGroup([S.cW.hide(), FIG.fade(gone, 0.8), S.pl.show({ runTime: 1.2 }), cam(ctx, boxOf(ctx, 'plane'), undefined, 1.6), FadeIn(S.p23, { runTime: 0.6 })]));
    // Mia's home is now the point (2, 3): across 2 from the y-axis, up 3 from the x-axis
    S.g23 = [dashed([0, 3], [2, 3], K.gold), dashed([2, 0], [2, 3], K.pink)];
    await ctx.play(LaggedStart(S.g23.map((g) => Create(g, { runTime: 0.6 })), { lagRatio: 0.6 }));
    S.l23 = wl('(2, 3)', CITY.mia, sz(ctx, 20, 16), K.text, { align: 'left', dx: 9 * ctx.uiScale, dy: -14 * ctx.uiScale });
    await ctx.play(Write(S.l23, { runTime: 0.5 }));
    S.quads = ROMAN.map(([t, p]) => wt(t, p, sz(ctx, 24, 18), K.muted));
    await ctx.play(LaggedStart(S.quads.map((q) => FadeIn(q, { runTime: 0.4 })), { lagRatio: 0.3 }));
  });

  const ADDR = [{ id: 'r', text: '(-3,\\ 2)', tex: true }, { id: 'w1', text: '(2,\\ -3)', tex: true }, { id: 'w2', text: '(3,\\ -2)', tex: true }];
  const ADDR_SAY = {
    r: 'Right: 3 to the left, so x = −3, then 2 up, so y = 2. It\'s in quadrant II.',
    w1: 'Across comes first: 3 left is x = −3. Then up 2 is y = 2. The point is (−3, 2).',
    w2: 'Left of the y-axis is negative x and above the x-axis positive y: (−3, 2).',
  };
  beat('address-guess', {
    learn: 'What are the coordinates of the lavender point?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are the coordinates of the point 3 left of the y-axis and 2 above the x-axis?',
    answer: '(−3, 2): x first, across (negative to the left), then y, up.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    const w = options(ctx, ADDR, { floor: true });
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, boxOf(ctx, 'addr'), { bottom: w.inset().bottom }, 0.8)]));
    const pt = dot([-3, 2], K.lav, 6);
    await ctx.play(FadeIn(pt, { runTime: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(ADDR_SAY[g] || ADDR_SAY.r, 'Across first, then up: (−3, 2).');
    await ctx.play(w.reveal('r'));
    const gd = [dashed([0, 2], [-3, 2], K.gold), dashed([-3, 0], [-3, 2], K.pink)];
    await ctx.play(LaggedStart(gd.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.6 }));
    await ctx.play(Write(wl('(-3, 2)', [-3, 2], sz(ctx, 20, 16), K.truth, { align: 'right', dx: -10 * ctx.uiScale, dy: -14 * ctx.uiScale }), { runTime: 0.5 }));
  });

  // a filled part of the plane re-measured from the view every frame: x ≥ x0 (side 'right'), or the band y0 < y < y1
  const halfPlane = (ctx, x0, o = {}) => {
    const m = E.Poly([[0, 0], [0, 0], [0, 0], [0, 0]], Object.assign({ closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.15, z: 2 }, o));
    m.addUpdater(() => { const v = view(ctx); m.pts = [[x0, v[1] - 1], [v[2] + 1, v[1] - 1], [v[2] + 1, v[3] + 1], [x0, v[3] + 1]]; });
    return m;
  };
  const band = (ctx, y0, y1, o = {}) => {
    const m = E.Poly([[0, 0], [0, 0], [0, 0], [0, 0]], Object.assign({ closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.15, z: 2 }, o));
    m.addUpdater(() => { const v = view(ctx); m.pts = [[v[0] - 1, y0], [v[2] + 1, y0], [v[2] + 1, y1], [v[0] - 1, y1]]; });
    return m;
  };
  // a line across (or up) the whole view
  const hLine = (ctx, y, color, o = {}) => { const m = seg([0, y], [1, y], color, Object.assign({ width: 2.5, z: 4 }, o)); m.addUpdater(() => { const v = view(ctx); m.pts = [[v[0] - 1, y], [v[2] + 1, y]]; }); return m; };
  const vLine = (ctx, x, color, o = {}) => { const m = seg([x, 0], [x, 1], color, Object.assign({ width: 2.5, z: 4 }, o)); m.addUpdater(() => { const v = view(ctx); m.pts = [[x, v[1] - 1], [x, v[3] + 1]]; }); return m; };

  beat('regions', {
    learn: 'A condition picks out points. x ≥ 2 is everything on or right of the line x = 2. y = −1 is one horizontal line.',
    teach: 'Watch each condition pick out its points.',
    ask: 'What sets do x ≥ 2 and y = −1 describe?',
    answer: 'x ≥ 2: the half-plane on and to the right of the vertical line x = 2. y = −1: the horizontal line one unit below the x-axis.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.regions, undefined, 0.8)]));
    const ls = sz(ctx, 22, 18);
    const edge = vLine(ctx, 2, K.text), fill = halfPlane(ctx, 2);
    const lab = wl('x \\ge 2', [3.5, 3], ls, K.text, { cls: 'ap-eq' });
    await ctx.play(Create(edge, { runTime: 0.8 }));
    await ctx.play(AnimGroup([FadeIn(fill, { runTime: 0.7 }), Write(lab, { runTime: 0.5 })]));
    await ctx.wait(ctx.rebuilding ? 0 : 1.2);
    await ctx.play(FIG.fade([edge, fill, lab], 0.6));
    const ln = hLine(ctx, -1, K.text), lab2 = wl('y = -1', [-4.5, -1], ls, K.text, { align: 'left', dy: 20 * ctx.uiScale, cls: 'ap-eq' });
    await ctx.play(Create(ln, { runTime: 0.8 }));
    await ctx.play(Write(lab2, { runTime: 0.5 }));
  });

  const STRIP = [{ id: 'r', text: 'The band between y = −2 and y = 2' }, { id: 'w1', text: 'The band between x = −2 and x = 2' }, { id: 'w2', text: 'Everything above y = 2' }];
  const STRIP_SAY = {
    r: 'Right: |y| < 2 means −2 < y < 2, so every point whose height is between −2 and 2. The dashed edges are left out.',
    w1: 'That limits x. This limits y, the height: a horizontal band from y = −2 up to y = 2.',
    w2: '|y| < 2 keeps y within 2 of 0, above and below: the band from y = −2 to y = 2.',
  };
  beat('strip-guess', {
    learn: 'A condition can use absolute value too. Which region of the plane is |y| < 2?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which points satisfy |y| < 2?',
    answer: 'All points with −2 < y < 2: the horizontal band between the lines y = −2 and y = 2, not including those lines (drawn dashed).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    const w = options(ctx, STRIP, { layout: 'auto', floor: true });
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.regions, ins(eqTopIns(ctx), { bottom: w.inset().bottom }), 0.6)]));
    await ctx.play(Write(eqTop(ctx, '\\lvert y \\rvert < 2'), { runTime: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(STRIP_SAY[g] || STRIP_SAY.r, 'The band −2 < y < 2, edges left out.');
    await ctx.play(w.reveal('r'));
    const edges = [hLine(ctx, 2, K.truth, { dash: '8 6', width: 2 }), hLine(ctx, -2, K.truth, { dash: '8 6', width: 2 })];
    const fill = band(ctx, -2, 2, { fill: K.truth, fillOpacity: 0.2 });
    await ctx.play(AnimGroup([...edges.map((m) => Create(m, { runTime: 0.8 })), Succession([E.Wait(0.4), FadeIn(fill, { runTime: 0.6 })])]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
    await ctx.play(AnimGroup([toColor(edges, K.text), Transform(fill, { fill: K.text, fillOpacity: 0.15 }, { runTime: 0.6 })]));
  });

  // ================================================================== distance and midpoint
  const CARD_DIST = { name: 'Distance Formula', text: 'The distance between ${(x_1, y_1)}$ and ${(x_2, y_2)}$ is ${\\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}\\text{:}}$ the Pythagorean Theorem on the across and up gaps.' };
  beat('distance', {
    learn: 'Across 4, up 3: a right triangle. So the straight distance is √(4² + 3²) = 5. That\'s why Mia is 5 blocks away.',
    teach: 'Watch the two legs, then the straight line.',
    ask: 'How far is (2, 3) from (6, 6)?',
    answer: '5: the across gap is 6 − 2 = 4 and the up gap 6 − 3 = 3, so by the Pythagorean Theorem d = √(4² + 3²) = √25 = 5.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('across'), TP('up')]);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.dist, S.eq.inset(), 0.8)]));
    const ls = sz(ctx, 16, 13), u = ctx.uiScale;
    const pM = dot(CITY.mia), pC = dot(CITY.cafe);
    const nM = wt('Mia', CITY.mia, ls, K.text, { dx: -8 * u, dy: 14 * u, align: 'right' }), nC = wt('café', CITY.cafe, ls, K.muted, { dx: 9 * u, dy: -14 * u, align: 'left' });
    await ctx.play(AnimGroup([FadeIn([pM, pC], { runTime: 0.4 }), Write(nM, { runTime: 0.4 }), Write(nC, { runTime: 0.4 })]));
    const L = legs(ctx, CITY.mia, CITY.cafe);
    await ctx.play(L.show());
    const s = seg(CITY.mia, CITY.cafe, K.text, { z: 7 });
    await ctx.play(Create(s, { runTime: 0.7 }));
    await ctx.play(S.eq.add(ex('d^2'), { id: 'd' }).anim);
    await ctx.play(S.eq.replace('d', ex(`d^2 = ${gold('4')}^2 + ${pink('3')}^2`), { key: [['d^2', 'd^2']], extra: [L.la, L.lb], runTime: 1.2 }));
    await ctx.play(S.eq.replace('d', ex('d^2 = 25'), { runTime: 1 }));
    await ctx.play(S.eq.replace('d', blue('d = 5'), { runTime: 1 }));
    // the 5 lands on the straight line, which turns blue
    const five = wl('5', [3.55, 4.95], sz(ctx, 20, 16), K.truth);
    await ctx.play(AnimGroup([flyOut(ctx, S.eq, 'd', '5', five), toColor(s, K.truth, 0.8)]));
    await ctx.play(S.eq.note('\\text{on the streets: } 4 + 3 = 7 \\text{ blocks}', { id: 'n', near: 'd' }).anim);
    const card = sideCard(ctx, CARD_DIST);
    await ctx.play(AnimGroup([cam(ctx, WD.dist, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  const CLOSER = [{ id: 'P', text: 'P is closer' }, { id: 'Q', text: 'Q is closer' }, { id: 'same', text: 'They\'re equally far' }];
  const CLOSER_SAY = {
    P: 'Right: P is √(5² + 2²) = √29 away, Q is √(3² + 5²) = √34. √29 is smaller.',
    Q: 'Q is 3 across and 5 up: √34. P is 5 across and 2 up: √29, smaller. P is closer.',
    same: 'Both have a 5 in them, but the other legs differ: √(25 + 4) = √29 and √(9 + 25) = √34. P is closer.',
  };
  beat('closer-guess', {
    learn: 'Which point is closer to A(4, 3): P(−1, 1) or Q(7, 8)?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Is P(−1, 1) or Q(7, 8) closer to A(4, 3)?',
    answer: 'P: d(P, A) = √(5² + 2²) = √29 ≈ 5.39 and d(Q, A) = √(3² + 5²) = √34 ≈ 5.83.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('across'), TP('up')]);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    const w = options(ctx, CLOSER, { floor: true });
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, boxOf(ctx, 'closer'), ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.8)]));
    const { A, P, Q } = FIG.closer, ls = sz(ctx, 16, 13), u = ctx.uiScale;
    const pts = [dot(A), dot(P), dot(Q, K.lav)];
    // P sits one unit from each axis: its name goes where neither axis nor an axis number runs. On a phone (one unit is under
    // 20 px) above P, ending just left of the y-axis; on a wide stage to the left of P, level with it.
    const nP = ctx.narrow ? wl('P(-1, 1)', [0, P[1]], ls, K.text, { align: 'right', dx: -6 * u, dy: -18 * u })
      : wl('P(-1, 1)', P, ls, K.text, { align: 'right', dx: -10 * u });
    const names = [wl('A(4, 3)', A, ls, K.text, { align: 'right', dx: -8 * u, dy: -13 * u }), nP, wl('Q(7, 8)', Q, ls, K.lav, { dy: -16 * u })];
    await ctx.play(AnimGroup([FadeIn(pts, { runTime: 0.4 }), LaggedStart(names.map((n) => Write(n, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'P' });
    ctx.say(CLOSER_SAY[g] || CLOSER_SAY.P, 'P is closer: √29 < √34.');
    await ctx.play(w.reveal('P'));
    // each point's legs to A and its straight line
    const LP = legs(ctx, P, A), LQ = legs(ctx, A, Q);
    const sP = seg(P, A, K.text, { z: 7 }), sQ = seg(Q, A, K.text, { z: 7 });
    await ctx.play(AnimGroup([LP.show(0.5), Create(sP, { runTime: 0.8 })]));
    await ctx.play(S.eq.add('d(P, A)', { id: 'p' }).anim);
    await ctx.play(S.eq.replace('p', ex(`d(P, A) = \\sqrt{${gold('5')}^2 + ${pink('2')}^2} = \\sqrt{29}`), { key: [['d(P, A)', 'd(P, A)']], extra: [LP.la, LP.lb], runTime: 1.2 }));
    await ctx.play(AnimGroup([LQ.show(0.5), Create(sQ, { runTime: 0.8 })]));
    await ctx.play(S.eq.add('d(Q, A)', { id: 'q' }).anim);
    await ctx.play(S.eq.replace('q', ex(`d(Q, A) = \\sqrt{${gold('3')}^2 + ${pink('5')}^2} = \\sqrt{34}`), { key: [['d(Q, A)', 'd(Q, A)']], extra: [LQ.la, LQ.lb], runTime: 1.2 }));
    await ctx.play(AnimGroup([S.eq.add(blue('\\sqrt{29} < \\sqrt{34}'), { id: 'c' }).anim, toColor(sP, K.truth, 0.8)]));
  });

  const MID = [{ id: 'r', text: '(6,\\ 6)', tex: true }, { id: 'w1', text: '(4,\\ 3)', tex: true }, { id: 'w2', text: '(8,\\ 6)', tex: true }];
  const MID_SAY = {
    r: 'Right: halfway across from 2 to 10 is 6, halfway up from 3 to 9 is 6. The café!',
    w1: '(4, 3) is half the gaps, measured from 0. Start at Mia: 2 + 4 = 6 across, 3 + 3 = 6 up: (6, 6).',
    w2: '(8, 6) are the whole gaps. Halfway is the average: ((2 + 10)/2, (3 + 9)/2) = (6, 6).',
  };
  beat('midpoint-guess', {
    learn: 'Mia lives at (2, 3) and Leo at (10, 9). Which point is exactly halfway between them?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is the midpoint of (2, 3) and (10, 9)?',
    answer: '(6, 6): average the x\'s, (2 + 10)/2 = 6, and the y\'s, (3 + 9)/2 = 6.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('Leo')]);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    const w = (S.mW = options(ctx, MID, { floor: true }));
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.mid, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.8)]));
    const ls = sz(ctx, 16, 13), u = ctx.uiScale;
    S.ml = seg(CITY.mia, CITY.leo, K.text, { z: 6 });
    const pts = [dot(CITY.mia), dot(CITY.leo, K.lav)];
    const names = [wl('\\text{Mia } (2, 3)', CITY.mia, ls, K.text, { dy: 16 * u }), wl('\\text{Leo } (10, 9)', CITY.leo, ls, K.lav, { dy: -16 * u })];
    await ctx.play(AnimGroup([FadeIn(pts, { runTime: 0.4 }), Create(S.ml, { runTime: 0.8 }), LaggedStart(names.map((n) => Write(n, { runTime: 0.4 })), { lagRatio: 0.3 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(MID_SAY[g] || MID_SAY.r, 'Average the x\'s and the y\'s: (6, 6).');
    await ctx.play(w.reveal('r'));
  });

  const CARD_MID = { name: 'Midpoint Formula', text: 'The midpoint of the segment from ${(x_1, y_1)}$ to ${(x_2, y_2)}$ is ${\\Big(\\dfrac{x_1 + x_2}{2}, \\dfrac{y_1 + y_2}{2}\\Big)\\text{:}}$ average the x\'s and average the y\'s.' };
  beat('midpoint', {
    learn: 'The midpoint averages the x\'s and averages the y\'s. Here it\'s (6, 6): the café is halfway between Mia and Leo.',
    teach: 'Read the card.',
    ask: 'Why does averaging give the halfway point?',
    answer: 'Halfway across is the average of the two x\'s and halfway up the average of the two y\'s; that point is equally far from both ends along the segment.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TL('Leo'), TB('(6, 6)')]);
    ctx.say();
    await ctx.play(AnimGroup([S.mW.hide(), cam(ctx, WD.mid, S.eq.inset(), 0.6)]));
    // gold ticks on the x-axis at 2, 6, 10 and pink ticks on the y-axis at 3, 6, 9, numbered inside the quadrant
    const ls = sz(ctx, 17, 14), u = ctx.uiScale, tk = 0.22;
    const xt = [2, 6, 10].map((x) => seg([x, -tk], [x, tk], K.gold, { width: 3, z: 9 })), yt = [3, 6, 9].map((y) => seg([-tk, y], [tk, y], K.pink, { width: 3, z: 9 }));
    const xl = [2, 6, 10].map((x) => wl(`${x}`, [x, 0], ls, K.gold, { dy: -16 * u, cls: 'ap-eq' })), yl = [3, 6, 9].map((y) => wl(`${y}`, [0, y], ls, K.pink, { dx: 16 * u, align: 'left', cls: 'ap-eq' }));
    await ctx.play(AnimGroup([LaggedStart([...xt, ...yt].map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.15 }), Succession([E.Wait(0.3), LaggedStart([xl[0], xl[2], yl[0], yl[2]].map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.2 })])]));
    await ctx.play(S.eq.add('M', { id: 'm' }).anim);
    await ctx.play(S.eq.replace('m', `M = \\Big(\\dfrac{${gold('2')} + ${gold('10')}}{2},\\ \\dfrac{${pink('3')} + ${pink('9')}}{2}\\Big)`, { key: [['M', 'M']], extra: [xl[0], xl[2], yl[0], yl[2]], runTime: 1.3 }));
    await ctx.play(S.eq.replace('m', blue('M = (6,\\ 6)'), { runTime: 1.1 }));
    await ctx.play(LaggedStart([xl[1], yl[1]].map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.4 }));
    // the midpoint lands on the café
    const cafe = cafeOf(ctx, K.truth), m6 = wl('(6, 6)', CITY.cafe, sz(ctx, 18, 15), K.truth, { align: 'right', dx: -12 * u, dy: -14 * u });
    await ctx.play(AnimGroup([flyOut(ctx, S.eq, 'm', '(6, 6)', m6), cafe.show(0.6)]));
    const card = sideCard(ctx, CARD_MID);
    await ctx.play(AnimGroup([cam(ctx, WD.mid, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  // ================================================================== graphs of equations
  const ONG = [{ id: 'r', text: '(2,\\ 1)', tex: true }, { id: 'w1', text: '(1,\\ 2)', tex: true }, { id: 'w2', text: '(-2,\\ -7)', tex: true }];
  const ONG_SAY = {
    r: 'Right: x = 2 gives 2² − 3 = 1, and y is 1. True, so (2, 1) is on the graph.',
    w1: 'x = 1 gives 1² − 3 = −2, not 2. The x comes first: (2, 1) works, since 2² − 3 = 1.',
    w2: '(−2)² is +4, so x = −2 gives 4 − 3 = 1, not −7. (2, 1) is on it (and so is (−2, 1)).',
  };
  beat('on-graph-guess', {
    learn: 'A point is on the graph of y = x² − 3 when its numbers make the equation true. Which point is on it?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Which of (2, 1), (1, 2), (−2, −7) satisfies y = x² − 3?',
    answer: '(2, 1), because 1 = 2² − 3. The graph of an equation is the set of all points whose coordinates make it true.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    const w = options(ctx, ONG, { floor: true });
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.par, ins(eqTopIns(ctx), { bottom: w.inset().bottom }), 0.8)]));
    await ctx.play(Write(eqTop(ctx, ex('y = x^2 - 3')), { runTime: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(ONG_SAY[g] || ONG_SAY.r, '2² − 3 = 1: (2, 1) is on the graph.');
    await ctx.play(w.reveal('r'));
    // (2, 1) lights blue; (1, 2) stays gray ((−2, −7) is below this part of the plane)
    const u = ctx.uiScale, ls = sz(ctx, 18, 15);
    await ctx.play(AnimGroup([FadeIn(dot([1, 2], K.muted, 5), { runTime: 0.4 }), Write(wl('(1, 2)', [1, 2], ls, K.muted, { align: 'left', dx: 9 * u, dy: -12 * u }), { runTime: 0.4 })]));
    await ctx.play(AnimGroup([FadeIn(dot([2, 1], K.truth, 6), { runTime: 0.4 }), Write(wl('(2, 1)', [2, 1], ls, K.truth, { align: 'left', dx: 10 * u, dy: 4 * u }), { runTime: 0.5 })]));
  });

  // a table on its side, as one equation line: x on top, y below, the y's filled in one at a time (phantoms keep the width)
  const tableTex = (rows, n) => `\\begin{array}{c|${'c'.repeat(rows.length)}} x & ${rows.map((r) => r[0]).join(' & ')} \\\\ \\hline y & ${rows.map((r, i) => (i < n ? `${r[1]}` : `\\phantom{${r[1]}}`)).join(' & ')} \\end{array}`;
  async function plotRows(ctx, rows, dots) {
    for (let i = 0; i < rows.length; i++) {
      const d = dot(rows[i], K.text, 5);
      dots.push(d);
      await ctx.play(AnimGroup([S.eq.replace('t', tableTex(rows, i + 1), { runTime: 0.4 }), FadeIn(d, { runTime: 0.4, shift: [0, -14 * ctx.uiScale] })]));
    }
  }
  beat('plot-line', {
    learn: 'To graph 3x − y = 2, solve for y and make a table: y = 3x − 2. The points fall on a line, so join them.',
    teach: 'Watch each row become a point.',
    ask: 'How do you sketch the graph of 3x − y = 2?',
    answer: 'Solve for y = 3x − 2, compute points such as (−1, −5), (0, −2), (1, 1), (2, 4), (3, 7), plot them and join them; they lie on a line.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.line, S.eq.inset(), 0.8)]));
    await ctx.play(S.eq.add('3x - y = 2', { id: 'a' }).anim);
    await ctx.play(S.eq.add('3x - y = 2', { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('b', '-y = 2 - 3x', { key: [['-y', '-y'], ['3x', '3x']], runTime: 1.2 }));
    // the minus on y reaches both terms
    const arcs = [AP.sym.arrow(S.eq, { id: 'b', frag: '-', nth: 0 }, { id: 'b', frag: '2', nth: 0 }, { bend: 0.35 }), AP.sym.arrow(S.eq, { id: 'b', frag: '-', nth: 0 }, { id: 'b', frag: '3x', nth: 0 }, { bend: 0.4 })];
    await ctx.play(LaggedStart(arcs.map((a) => a.show()), { lagRatio: 0.4 }));
    await ctx.play(S.eq.add('-y = 2 - 3x', { id: 'c', runTime: 0.4 }).anim);
    await ctx.play(AnimGroup([...arcs.map((a) => a.hide()), S.eq.replace('c', 'y = 3x - 2', { key: [['3x', '3x']], runTime: 1.2 })]));
    // the table takes the place of the first two lines
    await ctx.play(AnimGroup([S.eq.remove('a'), S.eq.remove('b')]));
    await ctx.play(S.eq.add(tableTex(FIG.lineRows, 0), { id: 't' }).anim);
    S.dots = [];
    await plotRows(ctx, FIG.lineRows, S.dots);
    const line = AP.curve(ctx.scene, FIG.lin, { params: { a: 3, k: -2 }, color: K.text });
    await ctx.play(line.show({ runTime: 1 }));
  });

  beat('parabola', {
    learn: 'Plot points for y = x² − 3 and join them smoothly: a U-shaped curve called a parabola, lowest at (0, −3).',
    teach: 'Watch the points, then the curve.',
    ask: 'What does the graph of y = x² − 3 look like?',
    answer: 'A parabola opening up with its lowest point (0, −3), through (±1, −2), (±2, 1) and (±3, 6).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.par, S.eq.inset(), 0.8)]));
    await ctx.play(S.eq.add(ex('y = x^2 - 3'), { id: 'e' }).anim);
    await ctx.play(S.eq.add(tableTex(FIG.parRows, 0), { id: 't' }).anim);
    S.dots = [];
    await plotRows(ctx, FIG.parRows, S.dots);
    S.par = AP.curve(ctx.scene, FIG.sq, { params: { k: -3 }, color: K.text });
    await ctx.play(S.par.show({ runTime: 1.2 }));
  });

  const INT = [{ id: 'r', text: 'x = \\sqrt{3} \\text{ and } x = -\\sqrt{3}', tex: true }, { id: 'w1', text: 'x = 3 \\text{ and } x = -3', tex: true }, { id: 'w2', text: 'x = -3 \\text{ only}', tex: true }];
  const INT_SAY = {
    r: 'Right: on the x-axis y = 0, so x² = 3 and x = ±√3, about ±1.73.',
    w1: '3² − 3 is 6, not 0. On the x-axis y = 0: x² = 3, so x = ±√3.',
    w2: '−3 is where it crosses the y-axis (y at x = 0). The x-axis needs y = 0: x = ±√3.',
  };
  beat('intercept-guess', {
    learn: 'Where does y = x² − 3 cross the x-axis?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What are the x-intercepts of y = x² − 3?',
    answer: '±√3 ≈ ±1.73: set y = 0, so x² − 3 = 0 and x² = 3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    // the table and its dots go; the curve and its equation stay
    await ctx.play(AnimGroup([S.eq.remove('t'), FIG.fade(S.dots, 0.5)]));
    const w = (S.iW = options(ctx, INT, { layout: 'auto', floor: true }));
    await ctx.play(cam(ctx, WD.par, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.6));
    await ctx.play(E.ShowPassingFlash(E.Line([WD.par[0] - 1, 0], [WD.par[2] + 1, 0]), { color: K.text, strokeWidth: 5, runTime: 1, width: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(INT_SAY[g] || INT_SAY.r, 'y = 0 on the x-axis: x = ±√3.');
    await ctx.play(w.reveal('r'));
  });

  const CARD_INT = { name: 'Intercepts', text: 'x-intercepts: where a graph meets the x-axis; set $y = 0$ and solve for x. y-intercepts: where it meets the y-axis; set $x = 0$ and solve for y.' };
  beat('intercepts', {
    learn: 'x-intercepts: set y = 0 and solve, here ±√3. The y-intercept: set x = 0, here −3.',
    teach: 'Read the card.',
    ask: 'How do you find a graph\'s intercepts?',
    answer: 'Set y = 0 and solve for x to get the x-intercepts; set x = 0 and solve for y to get the y-intercepts. For y = x² − 3 they are ±√3 and −3.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.iW.hide(), cam(ctx, WD.par, S.eq.inset(), 0.6)]));
    await ctx.play(S.eq.add(ex('0 = x^2 - 3'), { id: 'a' }).anim);
    await ctx.play(S.eq.replace('a', ex('x^2 = 3'), { key: [['x^2', 'x^2']], runTime: 1 }));
    await ctx.play(S.eq.replace('a', blue('x = \\pm\\sqrt{3}'), { runTime: 1 }));
    const r3 = Math.sqrt(3), u = ctx.uiScale, ls = sz(ctx, 16, 13);
    const xd = [dot([-r3, 0], K.truth, 6), dot([r3, 0], K.truth, 6)];
    // a gold bracket over the two x-intercepts, named above it
    const br = E.Poly([[-r3, 0.25], [-r3, 0.5], [r3, 0.5], [r3, 0.25]], { stroke: K.gold, width: 2, z: 9 });
    const xl = wt('x-intercepts', [0, 0.5], ls, K.gold, { dy: -13 * u, cls: 'ap-eq' });
    await ctx.play(AnimGroup([FadeIn(xd, { runTime: 0.4 }), Create(br, { runTime: 0.6 }), Write(xl, { runTime: 0.5 })]));
    await ctx.play(S.eq.add(ex(`y = 0^2 - 3 = ${blue('-3')}`), { id: 'b' }).anim);
    const yd = dot([0, -3], K.truth, 6), yl = wt('y-intercept', [0, -3], ls, K.pink, { dy: 18 * u, cls: 'ap-eq' });
    await ctx.play(AnimGroup([FadeIn(yd, { runTime: 0.4 }), Write(yl, { runTime: 0.5 })]));
    const card = sideCard(ctx, CARD_INT);
    await ctx.play(AnimGroup([cam(ctx, WD.par, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  // ================================================================== circles: every corner 5 from the café
  const FOUND = 3;
  const foundText = () => `corners 5 away:  ${[0, 1, 2].map((i) => (i < S.found.length ? '●' : '○')).join(' ')}`;
  const FIVE_DONE = 'Five blocks straight along a street works, and so does 3 across with 4 up, like Mia\'s home. Every one is 5 away.';
  beat('find-five', {
    learn: 'Drag the point from corner to corner. Find three corners exactly 5 blocks from the café in a straight line.',
    teach: 'Drag the white dot to a street corner.',
    ask: 'Which corners are exactly 5 blocks from the café?',
    answer: 'Those whose across and up gaps a and b have a² + b² = 25: 5 and 0, or 3 and 4, in any direction, such as (11, 6), (9, 10) and (2, 3).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('across'), TP('up')]);
    await wipe(ctx, 0.5);
    ctx.say();
    S.p = [8, 7];
    S.found = [];
    S.foundDots = [];
    const gap = () => [Math.abs(S.p[0] - CITY.cafe[0]), Math.abs(S.p[1] - CITY.cafe[1])];
    S.ro = readoutOf(ctx, [
      { id: 'across', tex: '\\text{across}', value: () => gap()[0], color: K.gold, dp: 0 },
      { id: 'up', tex: '\\text{up}', value: () => gap()[1], color: K.pink, dp: 0 },
      { id: 'dist', tex: '\\text{distance}', value: () => FIG.distTex(...gap()), color: K.text },
    ]);
    S.count = counter(ctx, foundText());
    camNow(ctx, WD.city, ins(S.ro.inset(), counterIns(ctx)));
    S.grid = cityGrid(ctx);
    S.cafe = cafeOf(ctx);
    await ctx.play(AnimGroup([S.grid.show(), Succession([E.Wait(0.6), S.cafe.show()])]));
    // the gold across leg and the pink up leg from the café, and the straight line, follow the point
    const corner = () => [S.p[0], CITY.cafe[1]];
    S.legA = seg(CITY.cafe, CITY.cafe, K.gold, { width: 3, z: 8 });
    S.legB = seg(CITY.cafe, CITY.cafe, K.pink, { width: 3, z: 8 });
    S.legS = seg(CITY.cafe, CITY.cafe, K.text, { z: 7 });
    S.legA.addUpdater((m) => { m.pts = [CITY.cafe, corner()]; });
    S.legB.addUpdater((m) => { m.pts = [corner(), S.p]; });
    S.legS.addUpdater((m) => { m.pts = [CITY.cafe, S.p]; });
    S.h = CH10.handle(ctx.scene, S.p, { id: 'p', snap: 1, bounds: [CITY.lo, CITY.lo, CITY.hi, CITY.hi], valueText: (p) => `corner (${p[0]}, ${p[1]})` });
    S.h.on('change', (ev) => { S.p = [Math.round(ev.p[0]), Math.round(ev.p[1])]; });
    const keep = (p) => {
      if (FIG.dist2(p, CITY.cafe) !== 25 || S.found.some((q) => q[0] === p[0] && q[1] === p[1])) return false;
      S.found.push(p.slice());
      const d = dot(p, K.text, 5, { z: 11 });
      S.foundDots.push(d);
      ctx.scene.add(d);
      return true;
    };
    S.h.on('release', () => {
      const p = S.h.p();
      S.p = [Math.round(p[0]), Math.round(p[1])];
      keep(S.p);
      S.count.setContent(foundText());
      Object.assign(ctx.store, { p: S.p.slice(), found: S.found.map((q) => q.slice()) });
      if (S.found.length >= FOUND) { try { ctx.say(FIVE_DONE, 'Each found corner is 5 blocks away.'); } catch (e) { /* moved on */ } }
      ctx.poke();
    });
    await ctx.play(AnimGroup([S.ro.show(), FadeIn(S.count, { runTime: 0.4 }), S.h.show(), Create([S.legA, S.legB, S.legS], { runTime: 0.6 })]));
    const done = () => S.found.length >= FOUND;
    if (ctx.rebuilding) {
      if (ctx.store.found) for (const q of ctx.store.found) keep(q);
      if (ctx.store.p) { S.p = ctx.store.p.slice(); S.h.setDraft(S.p); }
      S.count.setContent(foundText());
      if (done()) ctx.say(FIVE_DONE, 'Each found corner is 5 blocks away.');
      S.h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => S.found.length });
    S.h.lock();
    await moveOn(ctx);
  });

  // the circle's equation with its center's numbers gold (across) and pink (up): (x − h)² + (y − k)² = rhs
  const sgn = (v) => (v < 0 ? '+' : '-');
  const circTex = (h, k, rhs) => ex(`(x ${sgn(h)} ${gold(Math.abs(h))})^2 + (y ${sgn(k)} ${pink(Math.abs(k))})^2 = ${rhs}`);
  const CARD_CIRC = { name: 'Equation of a Circle', text: 'The circle with center ${(h, k)}$ and radius $r$ is ${(x - h)^2 + (y - k)^2 = r^2\\text{:}}$ every point at distance r from the center. Centered at the origin: ${x^2 + y^2 = r^2}$.' };
  beat('circle', {
    learn: 'All points 5 from the café form a circle. Squaring the Distance Formula gives its equation: (x − 6)² + (y − 6)² = 25.',
    teach: 'Watch the circle pass through your corners.',
    ask: 'Why is (x − h)² + (y − k)² = r² the equation of a circle?',
    answer: 'A point (x, y) is on the circle when its distance to the center (h, k) is r: √((x − h)² + (y − k)²) = r. Squaring both sides gives the equation.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.ro.hide(), FIG.fade([S.count, S.legA, S.legB, S.legS, S.h.mobs], 0.5)]));
    S.eq = eqsOf(ctx);
    await ctx.play(cam(ctx, WD.city, S.eq.inset(), 0.6));
    const C0 = FIG.circles.city;
    S.circ = circleOf(C0.c, C0.r, K.truth);
    await ctx.play(Create(S.circ, { runTime: 1.6 }));
    await ctx.play(AnimGroup([toColor(S.circ, K.text, 0.6), ...S.foundDots.map((d) => Indicate(d, { scale: 1.6, runTime: 0.6 }))]));
    await ctx.play(S.eq.add(ex(`\\sqrt{(x - ${gold('6')})^2 + (y - ${pink('6')})^2} = 5`), { id: 'c' }).anim);
    await ctx.play(S.eq.replace('c', circTex(6, 6, '25'), { runTime: 1.3 }));
    const card = sideCard(ctx, { name: CARD_CIRC.name, text: ex(CARD_CIRC.text) });
    await ctx.play(AnimGroup([cam(ctx, WD.city, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  const CG = [{ id: 'r', text: '\\text{center } (3,\\ -2),\\ \\text{radius } 4', tex: true }, { id: 'w1', text: '\\text{center } (-3,\\ 2),\\ \\text{radius } 4', tex: true },
    { id: 'w2', text: '\\text{center } (3,\\ -2),\\ \\text{radius } 16', tex: true }];
  const CG_PLAIN = [{ id: 'r', text: 'center (3, −2), radius 4' }, { id: 'w1', text: 'center (−3, 2), radius 4' }, { id: 'w2', text: 'center (3, −2), radius 16' }];
  const CG_SAY = {
    r: 'Right: y + 2 is y − (−2), so k = −2. And r² = 16, so r = 4.',
    w1: 'The form has minus signs: x − 3 means h = 3, and y + 2 = y − (−2) means k = −2. Center (3, −2).',
    w2: '16 is r², the radius squared. The radius is √16 = 4.',
  };
  beat('circle-guess', {
    learn: 'What are the center and radius of (x − 3)² + (y + 2)² = 16?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Find the center and radius of (x − 3)² + (y + 2)² = 16.',
    answer: 'Center (3, −2), radius 4: compare with (x − h)² + (y − k)² = r², where y + 2 = y − (−2) and 16 = 4².',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('h'), TP('k')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    // (on a phone in plain words, which a box wraps to its width; KaTeX would run on under the Continue zone)
    const w = (S.gW = options(ctx, ctx.narrow ? CG_PLAIN : CG, { layout: 'auto', floor: true }));
    camNow(ctx, WD.circ, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    await ctx.play(plane(ctx));
    await ctx.play(S.eq.add(circTex(3, -2, '16'), { id: 'c' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'r' });
    ctx.say(CG_SAY[g] || CG_SAY.r, 'Center (3, −2), radius √16 = 4.');
    await ctx.play(w.reveal('r'));
  });

  beat('circle-graph', {
    learn: 'Center (3, −2), radius 4: go 4 left, right, up and down from the center, then draw the circle through those four points.',
    teach: 'Watch the center, then the four radii.',
    ask: 'How do you graph (x − 3)² + (y + 2)² = 16?',
    answer: 'Plot the center (3, −2), mark the points 4 away in four directions ((7, −2), (−1, −2), (3, 2), (3, −6)), and draw the circle through them.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TG('h'), TP('k')]);
    ctx.say();
    await ctx.play(AnimGroup([S.gW.hide(), cam(ctx, WD.circ, S.eq.inset(), 0.6)]));
    const c = FIG.circles.graph.c, u = ctx.uiScale;
    const aG = FIG.arrow([0, c[1]], c, { color: K.gold, width: 3 }), aP = FIG.arrow([c[0], 0], c, { color: K.pink, width: 3 });
    await ctx.play(Succession([aG.show(0.6), aP.show(0.6)]));
    S.cDot = dot(c, K.truth, 6);
    const cl = wl('(3, -2)', c, sz(ctx, 17, 14), K.truth, { align: 'left', dx: 9 * u, dy: 13 * u });
    await ctx.play(AnimGroup([FadeIn(S.cDot, { runTime: 0.4 }), Write(cl, { runTime: 0.5 })]));
    await ctx.play(FIG.fade([aG.mobs, aP.mobs], 0.5));
    const ends = [[7, -2], [-1, -2], [3, 2], [3, -6]];
    const radii = ends.map((p) => seg(c, p, K.text, { width: 2, z: 6 }));
    const ed = ends.map((p) => dot(p, K.text, 4));
    await ctx.play(LaggedStart(radii.map((r, i) => AnimGroup([Create(r, { runTime: 0.5 }), FadeIn(ed[i], { runTime: 0.3 })])), { lagRatio: 0.4 }));
    S.circ = circleOf(c, FIG.circles.graph.r, K.truth);
    await ctx.play(Create(S.circ, { runTime: 1.4 }));
    await ctx.play(AnimGroup([toColor(S.circ, K.text, 0.6), FIG.fade(radii, 0.6)]));
  });

  beat('diameter', {
    learn: 'P(1, 7) and Q(5, −1) end a diameter. The center is their midpoint (3, 3); r² = 2² + 4² = 20. So (x − 3)² + (y − 3)² = 20.',
    teach: 'Find the center first, then the radius.',
    ask: 'Find the circle with diameter from (1, 7) to (5, −1).',
    answer: '(x − 3)² + (y − 3)² = 20: the center is the midpoint (3, 3), and r² is the squared distance to an end, 2² + 4² = 20 (r = √20 ≈ 4.47).',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.diam, S.eq.inset(), 0.8)]));
    const { P, Q } = FIG.diam, c = FIG.circles.diam.c, u = ctx.uiScale, ls = sz(ctx, 16, 13);
    const pq = seg(P, Q, K.text, { z: 6 });
    await ctx.play(AnimGroup([FadeIn([dot(P), dot(Q, K.lav)], { runTime: 0.4 }), Create(pq, { runTime: 0.8 }),
      Write(wl('P(1, 7)', P, ls, K.text, { align: 'left', dx: 10 * u }), { runTime: 0.4 }), Write(wl('Q(5, -1)', Q, ls, K.lav, { align: 'left', dx: 10 * u }), { runTime: 0.4 })]));
    await ctx.play(S.eq.add(`\\Big(\\dfrac{1 + 5}{2},\\ \\dfrac{7 + (-1)}{2}\\Big) = ${blue('(3,\\ 3)')}`, { id: 'm' }).anim);
    await ctx.play(FadeIn(dot(c, K.truth, 6), { runTime: 0.5 }));
    const L = legs(ctx, c, P);
    const rad = seg(c, P, K.text, { z: 7 });
    await ctx.play(AnimGroup([L.show(0.5), Create(rad, { runTime: 0.8 })]));
    await ctx.play(S.eq.add(ex('r^2'), { id: 'r' }).anim);
    await ctx.play(S.eq.replace('r', ex(`r^2 = (${gold('3 - 1')})^2 + (${pink('3 - 7')})^2 = 20`), { key: [['r^2', 'r^2']], extra: [L.la, L.lb], runTime: 1.2 }));
    await ctx.play(S.eq.add(circTex(3, 3, '20'), { id: 'e' }).anim);
    const circ = circleOf(c, FIG.circles.diam.r, K.truth);
    await ctx.play(Create(circ, { runTime: 1.4 }));
    await ctx.play(toColor(circ, K.text, 0.6));
  });

  beat('expanded', {
    learn: 'Multiply out the squares and gather everything on one side: x² + y² − 6x + 4y − 3 = 0. Same circle, but the center is hidden.',
    teach: 'Watch the center\'s numbers disappear.',
    ask: 'What happens to (x − 3)² + (y + 2)² = 16 when expanded?',
    answer: 'It becomes x² + y² − 6x + 4y − 3 = 0. It\'s the same circle, but the center (3, −2) and radius 4 no longer show.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.circ, S.eq.inset(), 0.8)]));
    const G0 = FIG.circles.graph;
    await ctx.play(AnimGroup([Create(circleOf(G0.c, G0.r, K.text), { runTime: 1 }), FadeIn(dot(G0.c, K.text, 5), { runTime: 0.4 })]));
    await ctx.play(S.eq.add(circTex(3, -2, '16'), { id: 'c' }).anim);
    await ctx.play(S.eq.add(circTex(3, -2, '16'), { id: 'x', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('x', ex(`x^2 ${gold('- 6x')} + 9 + y^2 ${pink('+ 4y')} + 4 = 16`), { key: [['x^2', 'x^2'], ['y^2', 'y^2']], runTime: 1.4 }));
    await ctx.play(S.eq.replace('x', ex(`x^2 + y^2 ${gold('- 6x')} ${pink('+ 4y')} - 3 = 0`), { key: [['x^2', 'x^2'], ['y^2', 'y^2'], ['6x', '6x'], ['4y', '4y']], runTime: 1.4 }));
  });

  // ================================================================== completing the square
  const COMP = [{ id: '16', text: '16' }, { id: '64', text: '64' }, { id: '4', text: '4' }];
  const COMP_SAY = {
    16: 'Right: the 8x splits into two 4x strips, and the missing corner is 4 by 4 = 16. (x + 4)² = x² + 8x + 16.',
    64: '64 is 8², but each strip is only 4 wide: the corner is 4 · 4 = 16. Half of 8, squared.',
    4: '4 is the corner\'s side, half of 8. Its area is 4² = 16.',
  };
  beat('complete-guess', {
    learn: 'What number completes x² + 8x to a perfect square? The picture has a corner missing.',
    teach: 'Tap one of the three boxes below.',
    ask: 'What completes x² + 8x to a perfect square?',
    answer: '16 = (8/2)², since x² + 8x + 16 = (x + 4)²: half the coefficient of x, squared.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx, [TB('16')]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx);
    const w = options(ctx, COMP);
    camNow(ctx, WD.area, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    // x drawn as 5: an x² square, two 4x strips and an empty dashed corner
    const tex = [[ex('x^2'), '4x'], ['4x', '']];
    S.A = AP.area(ctx.scene, { at: [0, 0], across: [{ tex: 'x', len: 5 }, { tex: '4', len: 4 }], up: [{ tex: 'x', len: 5 }, { tex: '4', len: 4 }], tile: (i, j) => tex[i][j] });
    const corner = S.A.tile(1, 1);
    for (const m of Object.values(corner.sides)) m.set({ dash: '5 5' });
    corner.rect.set({ fillOpacity: 0 });
    await ctx.play(S.A.show({ runTime: 1.4 }));
    await ctx.play(S.eq.add(ex('x^2 + 8x + \\square'), { id: 's' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: '16' });
    ctx.say(COMP_SAY[g] || COMP_SAY[16], 'Half of 8 is 4; the corner is 4² = 16.');
    await ctx.play(w.reveal('16'));
    const b = corner.region(), lab = wl('16', [(b[0] + b[2]) / 2, (b[1] + b[3]) / 2], sz(ctx, 22, 17), K.truth);
    await ctx.play(AnimGroup([Transform(corner.rect, { fill: K.truth, fillOpacity: 0.3 }, { runTime: 0.6 }), Write(lab, { runTime: 0.5 })]));
    await ctx.play(S.eq.replace('s', ex(`x^2 + 8x + ${blue('16')} = (x + 4)^2`), { key: [['x^2 + 8x', 'x^2 + 8x']], runTime: 1.2 }));
  });

  beat('complete', {
    learn: 'Group the x\'s and y\'s, complete both squares, and add the same numbers to the right: (x + 4)² + (y − 1)² = 9. Center (−4, 1), radius 3.',
    teach: 'Watch 16 and 1 land on both sides.',
    ask: 'Find the center and radius of x² + y² + 8x − 2y + 8 = 0.',
    answer: 'Center (−4, 1), radius 3: (x² + 8x + 16) + (y² − 2y + 1) = −8 + 16 + 1 gives (x + 4)² + (y − 1)² = 9.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.eq = eqsOf(ctx, { width: 440 });
    camNow(ctx, WD.comp, S.eq.inset());
    await ctx.play(plane(ctx));
    await ctx.play(S.eq.add(ex('x^2 + y^2 + 8x - 2y + 8 = 0'), { id: 'a' }).anim);
    await ctx.play(S.eq.add(ex('x^2 + y^2 + 8x - 2y + 8 = 0'), { id: 'b', runTime: 0.4 }).anim);
    if (!ctx.narrow) {
      await ctx.play(S.eq.replace('b', ex('(x^2 + 8x) + (y^2 - 2y) = -8'), { key: [['x^2', 'x^2'], ['8x', '8x'], ['y^2', 'y^2'], ['2y', '2y']], runTime: 1.4 }));
      await ctx.play(S.eq.note('\\text{half of 8 is 4, squared 16; half of } {-2} \\text{ is } {-1} \\text{, squared 1}', { id: 'n', near: 'b' }).anim);
      // 16 and 1 land on both sides at once, blue, then settle white
      const done = (c) => ex(`(x^2 + 8x + ${c('16')}) + (y^2 - 2y + ${c('1')}) = -8 + ${c('16')} + ${c('1')}`);
      await ctx.play(S.eq.replace('b', done(blue), { key: [['(x^2 + 8x', '(x^2 + 8x'], ['(y^2 - 2y', '(y^2 - 2y'], ['= -8', '= -8']], runTime: 1.4 }));
      await ctx.wait(ctx.rebuilding ? 0 : 0.5);
      await ctx.play(S.eq.replace('b', done((s) => s), { runTime: 0.6 }));
    } else {
      // a phone's column is narrow: the grouped equation takes two lines, its left side and then its right side
      await ctx.play(S.eq.remove('a'));
      await ctx.play(AnimGroup([S.eq.replace('b', ex('(x^2 + 8x) + (y^2 - 2y)'), { key: [['x^2', 'x^2'], ['8x', '8x'], ['y^2', 'y^2'], ['2y', '2y']], runTime: 1.4 }),
        S.eq.add(ex('= -8'), { id: 'r', runTime: 0.6 }).anim]));
      await ctx.play(S.eq.note('\\tfrac{8}{2} = 4,\\ 4^2 = 16;\\ \\tfrac{-2}{2} = -1,\\ (-1)^2 = 1', { id: 'n', near: 'r' }).anim);
      const left = (c) => ex(`(x^2 + 8x + ${c('16')}) + (y^2 - 2y + ${c('1')})`), right = (c) => ex(`= -8 + ${c('16')} + ${c('1')}`);
      await ctx.play(AnimGroup([S.eq.replace('b', left(blue), { key: [['(x^2 + 8x', '(x^2 + 8x'], ['(y^2 - 2y', '(y^2 - 2y']], runTime: 1.4 }),
        S.eq.replace('r', right(blue), { key: [['= -8', '= -8']], runTime: 1.4 })]));
      await ctx.wait(ctx.rebuilding ? 0 : 0.5);
      await ctx.play(AnimGroup([S.eq.replace('b', left((s) => s), { runTime: 0.6 }), S.eq.replace('r', right((s) => s), { runTime: 0.6 })]));
      await ctx.play(S.eq.remove('n'));
    }
    await ctx.play(S.eq.add(circTex(-4, 1, '9'), { id: 'c' }).anim);
    const C0 = FIG.circles.comp;
    const circ = circleOf(C0.c, C0.r, K.truth);
    await ctx.play(AnimGroup([FadeIn(dot(C0.c, K.truth, 6), { runTime: 0.4 }), Create(circ, { runTime: 1.4 })]));
    await ctx.play(toColor(circ, K.text, 0.6));
  });

  // ================================================================== symmetry
  const CARD_SYM = { name: 'Symmetry', text: 'About the y-axis: replacing x by −x gives the same equation. About the x-axis: replacing y by −y does. About the origin: replacing both does.' };
  const same = (t) => `${t} \\quad ${gray('\\text{same}')}`;
  beat('symmetry', {
    learn: 'Swap x for −x in y = x² − 3 and nothing changes. So (−x, y) is on the graph whenever (x, y) is: a mirror image in the y-axis.',
    teach: 'Read the card.',
    ask: 'How can you tell a graph is symmetric about the y-axis without drawing it?',
    answer: 'Replace x by −x: if the equation stays the same, then (−x, y) is on the graph whenever (x, y) is, so the y-axis is a mirror.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.par, S.eq.inset(), 0.8)]));
    S.par = AP.curve(ctx.scene, FIG.sq, { params: { k: -3 }, color: K.text });
    await ctx.play(AnimGroup([S.par.show({ runTime: 1 }), S.eq.add(ex('y = x^2 - 3'), { id: 'e' }).anim]));
    // the pairs light, with gray mirror arrows across the y-axis
    const pairs = [[[2, 1], [-2, 1]], [[1, -2], [-1, -2]]];
    for (const [p, q] of pairs) {
      const d = [dot(p, K.text, 5), dot(q, K.text, 5)];
      const a = FIG.arrow([p[0] - 0.2, p[1] + 0.35], [q[0] + 0.2, q[1] + 0.35], { color: K.muted, width: 2 });
      await ctx.play(AnimGroup([FadeIn(d, { runTime: 0.4 }), a.show(0.6)]));
      await ctx.play(AnimGroup(d.map((m) => Indicate(m, { scale: 1.6, runTime: 0.5 }))));
    }
    await ctx.play(S.eq.add(ex('y = (-x)^2 - 3'), { id: 's' }).anim);
    await ctx.play(S.eq.replace('s', same(ex('y = x^2 - 3')), { runTime: 1.2 }));
    const card = sideCard(ctx, CARD_SYM);
    await ctx.play(AnimGroup([cam(ctx, WD.par, ins(S.eq.inset(), cardIns(ctx, card)), 0.6), card.show()]));
  });

  const SYM = [{ id: 'xaxis', text: 'The x-axis' }, { id: 'yaxis', text: 'The y-axis' }, { id: 'origin', text: 'The origin' }];
  const SYM_SAY = {
    xaxis: 'Right: (−y)² = y², so the equation stays the same with −y. The lower half mirrors the upper one.',
    yaxis: 'Replacing x by −x gives −x = y² − 2, a new equation. Replacing y by −y changes nothing: the x-axis.',
    origin: 'With both swapped, −x = y² − 2 is a new equation. Only y → −y keeps it: the x-axis.',
  };
  beat('sym-guess', {
    learn: 'Here is x = y² − 2 for y ≥ 0. Its graph is symmetric about what? Try replacing x or y by its opposite.',
    teach: 'Tap one of the three boxes below.',
    ask: 'Test x = y² − 2 for symmetry.',
    answer: 'It is symmetric about the x-axis: replacing y by −y gives x = (−y)² − 2 = y² − 2, the same. Replacing x by −x does not, so not about the y-axis or the origin.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    const w = options(ctx, SYM, { floor: true });
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.sym, ins(S.eq.inset(), { bottom: w.inset().bottom }), 0.8)]));
    await ctx.play(S.eq.add(ex('x = y^2 - 2'), { id: 'e' }).anim);
    const up = AP.curve(ctx.scene, FIG.rt, { params: { h: -2 }, color: K.text });
    const pts = FIG.symPts.map((p) => dot(p, K.text, 5));
    await ctx.play(AnimGroup([up.show({ runTime: 1 }), LaggedStart(pts.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'xaxis' });
    ctx.say(SYM_SAY[g] || SYM_SAY.xaxis, 'y → −y keeps it: the x-axis.');
    await ctx.play(w.reveal('xaxis'));
    await ctx.play(S.eq.add(ex('x = (-y)^2 - 2'), { id: 's' }).anim);
    await ctx.play(S.eq.replace('s', same(ex('x = y^2 - 2')), { runTime: 1.2 }));
    // the upper half and its points fold down across the x-axis
    const low = AP.curve(ctx.scene, FIG.rt, { params: { h: -2 }, color: K.truth });
    const md = FIG.symPts.slice(1).map((p) => dot(p, K.truth, 5));
    ctx.scene.add(...md);
    await ctx.play(AnimGroup([low.to({ a: -1 }, { runTime: 1.4 }), ...md.map((d, i) => anim(1.4, (t) => { const p = FIG.symPts[i + 1]; d.p = [p[0], p[1] * (1 - 2 * E.rate.smooth(t))]; }))]));
    await ctx.play(AnimGroup([toColor(low.mobs, K.text, 0.6), ...md.map((d) => Transform(d, { fill: K.text }, { runTime: 0.6 }))]));
  });

  beat('origin', {
    learn: 'Swap both: −y = (−x)³ − 4(−x) simplifies back to y = x³ − 4x. So a half turn about the origin leaves the graph the same.',
    teach: 'Watch the half turn about the origin.',
    ask: 'Why is y = x³ − 4x symmetric about the origin?',
    answer: 'Replacing x by −x and y by −y gives −y = −x³ + 4x, which is y = x³ − 4x again; so (−x, −y) is on the graph whenever (x, y) is, as (1, −3) and (−1, 3) are.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    ctx.say();
    await wipeBut(ctx, planeKeep());
    S.eq = eqsOf(ctx);
    await ctx.play(AnimGroup([plane(ctx), cam(ctx, WD.origin, S.eq.inset(), 0.8)]));
    await ctx.play(S.eq.add(ex('y = x^3 - 4x'), { id: 'e' }).anim);
    // the right half first, with (1, −3) and (2, 0)
    const right = E.Poly(FIG.cubicHalf(), { stroke: K.text, width: 3, z: 5 });
    await ctx.play(Create(right, { runTime: 1 }));
    const u = ctx.uiScale, ls = sz(ctx, 16, 13);
    const p1 = dot([1, -3], K.text, 5), l1 = wl('(1, -3)', [1, -3], ls, K.text, { align: 'left', dx: 9 * u, dy: 6 * u });
    await ctx.play(AnimGroup([FadeIn([p1, dot([2, 0], K.text, 5)], { runTime: 0.4 }), Write(l1, { runTime: 0.4 })]));
    // a copy turns 180° about the origin onto the left half
    const turn = E.Poly(FIG.cubicHalf(), { stroke: K.truth, width: 3, z: 6 }), q1 = dot([1, -3], K.truth, 6), q2 = dot([2, 0], K.truth, 5);
    ctx.scene.add(turn, q1, q2);
    await ctx.play(E.Rotate([turn, q1, q2], 180, [0, 0], { runTime: 1.6 }));
    const l2 = wl('(-1, 3)', [-1, 3], ls, K.truth, { align: 'right', dx: -9 * u, dy: -6 * u });
    await ctx.play(Write(l2, { runTime: 0.4 }));
    await ctx.play(S.eq.add(ex('-y = (-x)^3 - 4(-x)'), { id: 's' }).anim);
    await ctx.play(S.eq.replace('s', ex('-y = -x^3 + 4x'), { key: [['-y', '-y']], runTime: 1.2 }));
    await ctx.play(S.eq.replace('s', same(ex('y = x^3 - 4x')), { runTime: 1.2 }));
    await ctx.play(AnimGroup([toColor([turn], K.text, 0.6), toColor([l2], K.text, 0.6), Transform(q1, { fill: K.text }, { runTime: 0.6 }), Transform(q2, { fill: K.text }, { runTime: 0.6 })]));
  });

  // ================================================================== your turn
  beat('your-turn', {
    learn: 'Your turn. Complete the squares to find the radius of this circle.',
    teach: 'Type the answer, then press Check.',
    ask: 'What is the radius of x² + y² + 4x − 10y = 7?',
    answer: '6: (x² + 4x + 4) + (y² − 10y + 25) = 7 + 4 + 25 gives (x + 2)² + (y − 5)² = 36, so the center is (−2, 5) and r = √36 = 6.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    // the ledger records 'right' or 'tried' (the summary's two options)
    const ans = (S.ans = AP.answer(ctx, {
      prompt: 'x² + y² + 4x − 10y = 7 is a circle. What is its radius?', answer: '6', vars: [], form: ['exact'],
      keys: { drop: ['x', 'π', '±', '^'] },
      hints: [
        ['√7', '7 isn’t r² yet: completing the squares adds 4 and 25 on the left, so add them on the right too.'],
        ['36', 'That’s r². The radius is its square root.'],
        ['√11', 'Close: you added 4 to the right side. The y-square adds 25 too.'],
      ],
      fallback: 'Complete the square for x and for y, adding the same numbers to both sides. Then r² is the right side.',
    }));
    // the equation asked about, large, in the middle of the part of the stage the keypad leaves free
    const i = ins(ctx.scene.baseInsets, ans.insets), w = ctx.size.w, h = ctx.size.h;
    // (on a phone, smaller when the room between the Back and Continue zones is narrower than it: in teaching mode)
    const ytTex = ex('x^2 + y^2 + 4x - 10y = 7'), ytRoom = w - i.left - i.right - 16, ytNat = ctx.narrow ? 26 : 38;
    const ytW = W.measure(ytTex, { tex: true, size: ytNat * ctx.uiScale }).w;
    S.ytL = new Label(ytTex, { space: 'hud', at: [i.left + (w - i.left - i.right) / 2, i.top + (h - i.top - i.bottom) / 2], size: ytW > ytRoom ? Math.floor(ytNat * ytRoom / ytW) : ytNat, color: K.text, z: 20 });
    await ctx.play(Write(S.ytL, { runTime: 0.8 }));
    S.ytRight = false;
    ans.then(() => { S.ytRight = true; ctx.poke(); });
    if (ctx.rebuilding) return;
    await ctx.explore({ done: () => S.ytRight });
    await moveOn(ctx);
  });

  beat('your-turn-why', {
    learn: '√7 is tempting: 7 sits where r² goes. But completing the squares added 4 and 25 on the left, so the right is 36: r = 6.',
    teach: 'Watch 4 and 25 land on both sides.',
    ask: 'Why isn\'t the radius √7?',
    answer: 'Before completing the squares, 7 is not r². Adding 4 and 25 to make (x + 2)² and (y − 5)² must be done on both sides, so r² = 7 + 4 + 25 = 36 and r = 6.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.5);
    ctx.say();
    S.eq = eqsOf(ctx, { width: 440 });
    camNow(ctx, boxOf(ctx, 'yt'), S.eq.inset());
    await ctx.play(plane(ctx));
    await ctx.play(S.eq.add(ex('x^2 + y^2 + 4x - 10y = 7'), { id: 'a' }).anim);
    await ctx.play(S.eq.add(ex('x^2 + y^2 + 4x - 10y = 7'), { id: 'b', runTime: 0.4 }).anim);
    await ctx.play(S.eq.replace('b', ex(`(x^2 + 4x + ${blue('4')}) + (y^2 - 10y + ${blue('25')}) = 7 + ${blue('4')} + ${blue('25')}`), { key: [['x^2', 'x^2'], ['4x', '4x'], ['y^2', 'y^2'], ['10y', '10y'], ['= 7', '= 7']], runTime: 1.4 }));
    await ctx.play(S.eq.add(`${circTex(-2, 5, blue('36'))} \\quad ${gray(ex('= 6^2'))}`, { id: 'c' }).anim);
    const C0 = FIG.circles.yt, u = ctx.uiScale;
    const circ = circleOf(C0.c, C0.r, K.truth);
    await ctx.play(AnimGroup([FadeIn(dot(C0.c, K.truth, 6), { runTime: 0.4 }), Create(circ, { runTime: 1.4 })]));
    // beside it the tempting radius √7: dashed gray, too small
    const small = circleOf(C0.c, Math.sqrt(7), K.muted, { dash: '6 5', width: 2 });
    const sl = wl('\\sqrt{7}\\text{: too small}', [C0.c[0], C0.c[1] - Math.sqrt(7)], sz(ctx, 16, 13), K.muted, { dy: 14 * u, cls: 'ap-eq' });
    await ctx.play(AnimGroup([Create(small, { runTime: 1 }), Write(sl, { runTime: 0.5 })]));
  });

  // ================================================================== the hook resolved: twelve corners on a circle
  const RESOLVE_SAY = {
    c12: 'You picked 12 corners: right. 4 lie straight along the streets and 8 more have gaps 3 and 4, like Mia\'s home.',
    c4: 'You picked 4 corners: the ones straight along the streets. Gaps of 3 and 4 also make 5, like Mia\'s home: 8 more, 12 in all.',
    c8: 'You picked 8 corners: the ones with gaps 3 and 4. The 4 straight along the streets count too: 12 in all.',
  };
  beat('resolve', {
    learn: 'A corner is on the circle when its gaps square to 25: 0 and 25 give 4 corners; 9 and 16 give 8 more. 12 in all.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'Which corners are exactly 5 blocks from the café, and how many are there?',
    answer: '12: (11, 6), (1, 6), (6, 11), (6, 1), and (6 ± 3, 6 ± 4), (6 ± 4, 6 ± 3): the whole-number points on (x − 6)² + (y − 6)² = 25, Mia\'s (2, 3) among them.',
  }, async (ctx) => {
    begin(ctx);
    await wipe(ctx, 0.5);
    paint(ctx, [TB('12')]);
    ctx.say();
    S.eq = eqsOf(ctx);
    const w = (S.cW = options(ctx, CORNERS));
    w.setDraft(S.cGuess); w.lock();
    camNow(ctx, WD.city, ins(S.eq.inset(), { bottom: w.inset().bottom }));
    S.grid = cityGrid(ctx);
    S.cafe = cafeOf(ctx);
    const C0 = FIG.circles.city, circ = circleOf(C0.c, C0.r, K.text);
    await ctx.play(AnimGroup([S.grid.show(), Succession([E.Wait(0.5), S.cafe.show()]), Succession([E.Wait(0.8), Create(circ, { runTime: 1 })])]));
    await ctx.play(S.eq.add(circTex(6, 6, '25'), { id: 'c' }).anim);
    await ctx.play(S.eq.add(gray('0 + 25,\\ 25 + 0,\\ 9 + 16,\\ 16 + 9'), { id: 's' }).anim);
    // the four straight corners, then the eight, each with its legs for a moment
    const all = FIG.corners5();
    const dotOf = (p) => dot(p, K.truth, 6, { fig: 'corner' });
    await ctx.play(LaggedStart(all.slice(0, 4).map((p) => FadeIn(dotOf(p), { runTime: 0.4 })), { lagRatio: 0.4 }));
    for (const p of all.slice(4)) {
      const L = legs(ctx, CITY.cafe, p, { labels: false });
      await ctx.play(AnimGroup([L.show(ctx.rebuilding ? 0.01 : 0.2), FadeIn(dotOf(p), { runTime: 0.3 })]));
      await ctx.play(FIG.fade(L.mobs, 0.25));
    }
    await ctx.play(S.eq.add(blue('4 + 8 = 12'), { id: 't' }).anim);
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    ctx.say(RESOLVE_SAY[S.cGuess] || RESOLVE_SAY.c12, '12 corners: 4 straight, 8 with gaps 3 and 4.');
    await ctx.play(w.reveal('c12'));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Points are pairs (x, y). Distance: √((x₂ − x₁)² + (y₂ − y₁)²). Midpoint: the average of the x\'s and of the y\'s.',
    'A graph is every point that makes its equation true. Intercepts: set y = 0 for x, x = 0 for y. Symmetry: swap signs and compare.',
    'A circle is every point at distance r from (h, k): (x − h)² + (y − k)² = r². Complete the squares to find a hidden center.',
  ];
  beat('takeaway', {
    learn: 'Three things to keep from this lesson.',
    teach: 'Read the three points to keep.',
    ask: 'What are the three main ideas of this lesson?',
    answer: 'Distance and midpoint from coordinates; a graph as the set of points satisfying an equation, with intercepts and symmetry; the circle\'s equation from the Distance Formula, found by completing squares.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 20, width: ctx.narrow ? undefined : 680, top: 0.14 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: a pool fills at a steady rate, 3 feet deep 2 hours after the hose went on and 6 feet at 6 hours. How deep was it at the start?',
    teach: 'Next: Lines',
    ask: 'What question does the next lesson start from?',
    answer: 'How deep the pool was when the hose was turned on: a steady rate draws a straight line through the two readings, and the next lesson reads a line from two of its points.',
  }, async (ctx) => {
    begin(ctx);
    paint(ctx);
    await wipe(ctx);
    ctx.say();
    const PL = Object.assign({}, FIG.pool, { w: sz(ctx, FIG.pool.w, FIG.pool.wNarrow) }), u = ctx.uiScale, ns = sz(ctx, 14, 12);
    S.t = PL.t0;
    S.ro = CH10.readout(ctx.scene, [{ id: 't', tex: 't', value: () => `${Math.round(S.t * 10) / 10}\\ \\text{h}`, color: K.gold }], { size: ctx.narrow ? 18 : 22, place: 'auto' });
    camNow(ctx, boxOf(ctx, 'pool'), S.ro.inset());
    const d = () => FIG.depth(S.t);
    const walls = E.Poly([[0, PL.h], [0, 0], [PL.w, 0], [PL.w, PL.h]], { stroke: K.text, width: 2, z: 6 });
    const water = E.Poly([[0, 0], [PL.w, 0], [PL.w, 1], [0, 1]], { closed: true, stroke: 'none', width: 0, fill: K.text, fillOpacity: 0.15, z: 3 });
    water.addUpdater((m) => { m.pts = [[0, 0], [PL.w, 0], [PL.w, d()], [0, d()]]; });
    const surf = seg([0, 1], [PL.w, 1], K.text, { width: 2, z: 4 });
    surf.addUpdater((m) => { m.pts = [[0, d()], [PL.w, d()]]; });
    // our hose: over the left wall, its nozzle pointing down
    const hose = E.Poly([[-1.6, 1], [-1.6, 8.9], [-0.3, 9.4], [0.5, 9.2], [0.5, 8.6]], { stroke: K.text, width: 2.5, z: 6 });
    // the gauge on the right wall: gray ticks every foot with numbers, the water level pink
    const ticks = [], tl = [];
    for (let y = 0; y <= PL.h; y++) { ticks.push(seg([PL.w, y], [PL.w + 0.35, y], K.muted, { width: 1.5, z: 5 })); if (!ctx.narrow || y % 2 === 0) tl.push(wl(`${y}`, [PL.w + 0.55, y], ns, K.muted, { align: 'left' })); }
    const lvl = seg([PL.w - 0.5, 1], [PL.w + 0.5, 1], K.pink, { width: 3, z: 8 });
    lvl.addUpdater((m) => { m.pts = [[PL.w - 0.6, d()], [PL.w + 0.45, d()]]; });
    const lvlL = wl('3\\text{ ft}', [PL.w - 0.8, 1], sz(ctx, 17, 14), K.pink, { align: 'right', cls: 'ap-eq' });
    lvlL.addUpdater((m) => { m.at = [PL.w - 0.8, d()]; m.setContent(`${Math.round(d() * 10) / 10}\\text{ ft}`); });
    await ctx.play(AnimGroup([Create(walls, { runTime: 0.8 }), Create(hose, { runTime: 0.8 }), LaggedStart(ticks.map((t) => Create(t, { runTime: 0.2 })), { lagRatio: 0.1 }), FadeIn(tl, { runTime: 0.6 })]));
    await ctx.play(AnimGroup([FadeIn(water, { runTime: 0.6 }), Create(surf, { runTime: 0.6 }), Create(lvl, { runTime: 0.4 }), Write(lvlL, { runTime: 0.4 }), S.ro.show()]));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
    await ctx.play(anim(3, (t) => { S.t = PL.t0 + (PL.t1 - PL.t0) * t; }));
    await ctx.play(Write(wl('t = 0\\text{: } ?', [PL.w + 0.6, 0], sz(ctx, 17, 14), K.muted, { align: 'center', dy: 24 * u }), { runTime: 0.6 }));
  });

  root.LESSON = { title: 'The Coordinate Plane; Graphs of Equations; Circles', beats, tint: [] };
})(window);
