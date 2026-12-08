// "Trapezoids": the opening quote, then the beats, written for someone meeting the topic for the first time: every figure
// and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal, and before the
// proof's construction a beat on what we need and a question on how to get it.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (puzzle) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the marks on the bases (arrowheads), pink the marks on the legs (ticks, and the arrowheads
// of the parallelogram in the proof); the sides themselves are drawn white, so their names stay white in the words. Teal the
// base angles at the long base (∠A, ∠B, and ∠CEB in the proof), lavender those at the short base (∠D, ∠C); violet the
// diagonal AC. DB, the points, NICE's and BEST's arcs and the family diagram are white. The puzzle's four pieces, on a stage
// with no bases, legs or angle pairs, take gold, pink, teal and lavender, one each. The learner's guess yellow, the truth
// blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim, TransformMatchingTex, Shift } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { tc, lerp, lerpPt } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);
  const merge = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };

  // A caption must not wrap inside an equation ("CE =" at a line's end, "CB" on the next): each =, +, ⊥ or ≅ that stands
  // as a word is tied, with the words on both sides of it, into one span that does not wrap.
  const OPS = new Set(['=', '+', '−', '≅', '∥', '⊥', '≠']);
  // a control's mark stays with its name: "the › arrow" never breaks after the ›
  const tieNext = (cap, a, b) => {
    const box = document.createElement('span');
    box.style.whiteSpace = 'nowrap';
    cap.insertBefore(box, a);
    for (let n = a; n;) { const next = n.nextSibling; box.appendChild(n); if (n === b) break; n = next; }
  };
  function tieEquations(cap) {
    const ws0 = [...cap.children].filter((e) => e.classList.contains('w'));
    for (let k = 0; k + 1 < ws0.length; k++) if (ws0[k].textContent === '›') tieNext(cap, ws0[k], ws0[k + 1]);
    const ws = [...cap.children].filter((e) => e.classList.contains('w'));
    for (let k = 0; k < ws.length;) {
      if (!(k + 2 < ws.length && OPS.has(ws[k + 1].textContent))) { k++; continue; }
      let j = k + 2;
      while (j + 2 < ws.length && OPS.has(ws[j + 1].textContent)) j += 2;
      const box = document.createElement('span');
      box.className = 'eq';
      box.style.whiteSpace = 'nowrap';
      cap.insertBefore(box, ws[k]);
      for (let n = ws[k]; n;) { const next = n.nextSibling; box.appendChild(n); if (n === ws[j]) break; n = next; }
      k = j + 1;
    }
  }
  function watchCaptions() {
    const el = document.getElementById('caption');
    if (el) new MutationObserver(() => { for (const c of el.querySelectorAll('.cap:not([data-tied])')) { c.dataset.tied = '1'; tieEquations(c); } }).observe(el, { childList: true });
  }
  if (typeof MutationObserver !== 'undefined' && root.document) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchCaptions); else watchCaptions();
  }
  const lw = (ctx) => (ctx.narrow ? 1.8 : 2);

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const fadeAnim = (mobs, runTime = 0.6) => { const list = live(mobs); return list.length ? FadeOut(list, { runTime }) : null; };
  const group = (anims) => AnimGroup(anims.filter(Boolean));
  // a passing flash along a world polyline
  const pathFlash = (pts, color = K.text, closed = false, runTime = 1) => ShowPassingFlash(new PathMob(closed ? [...pts, pts[0]] : pts, { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime, width: 0.4 });
  const segFlash = (p, q, color = K.text, runTime = 0.6) => pathFlash([p, q], color, false, runTime);
  // tween the fields of a plain object (points too)
  const tweenTo = (obj, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, {
      begin: () => { from = {}; for (const k in to) from[k] = Array.isArray(obj[k]) ? obj[k].slice() : obj[k]; },
      update: (a) => { for (const k in to) obj[k] = Array.isArray(to[k]) ? [lerp(from[k][0], to[k][0], a), lerp(from[k][1], to[k][1], a)] : lerp(from[k], to[k], a); },
      finish: () => { for (const k in to) obj[k] = Array.isArray(to[k]) ? to[k].slice() : to[k]; },
    });
  };

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus `topPx`/`botPx` screen pixels of
  // labels, so the labels always have room whatever the zoom. `ins` are extra insets (an options band, rows of text).
  function fitBox(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const tp = (o.topPx || 0) * ui, bp = (o.botPx || 0) * ui;
    let s = Math.max(4, Math.min(bw / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0)));
    if (o.maxS) s = Math.min(s, o.maxS * ui);
    return [o.x0, o.y0 - bp / s, o.x1, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  const spec = (box, o = {}) => Object.assign({ x0: box[0], y0: box[1], x1: box[2], y1: box[3] }, o);
  const lineH = (ctx) => Math.round((ctx.narrow ? 30 : 36) * ctx.uiScale);
  // a KaTeX line at the top of the stage, in row k, shrunk to fit the stage's width
  function topLine(ctx, k, tex, o = {}) {
    const ui = ctx.uiScale;
    let s = o.size || (ctx.narrow ? 17 : 21);
    const wd = W.measure(tex, { tex: true, size: s * ui }).w, max = o.width || stageW(ctx);
    if (wd > max) s = s * max / wd;
    return new Label(tex, { space: 'hud', at: [centerX(ctx), ctx.insets.top + 6 + (k + 0.5) * lineH(ctx)], size: s, color: o.color || K.text, z: 30 });
  }
  const topIns = (ctx, rows) => ({ top: rows * lineH(ctx) + 10 });
  // A card sizes its box from a measurement of its text that is kept for good: measured before the bold face has
  // loaded, the box comes out a line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['700', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Isosceles Trapezoid Angles Diagonals Theorem Test'))), wait]); } catch (e) { /* measure anyway */ }
  }

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const rm = (s) => `\\mathrm{${s}}`;
  const vi = (s) => tc(K.violet, s);
  const tl = (s) => tc(K.teal, s);
  const lv = (s) => tc(K.lav, s);
  const deg = (s) => `${s}^{\\circ}`;
  const mAr = (v) => mA(rm(v));

  const polyOpts = (ctx, o = {}) => Object.assign({ width: lw(ctx), size: ctx.narrow ? 16 : 19, nameGap: ctx.narrow ? 10 : 14 }, o);
  const polyOf = (ctx, map, o = {}) => CH7.poly(ctx.scene, Object.keys(map).map((id) => ({ id, p: map[id], name: o.names === false ? '' : id })), polyOpts(ctx, o.poly));
  // an angle mark (one arc, or two for the second pair) at a vertex of P
  function amark(ctx, P, v, color, n = 1, o = {}) {
    const r = o.rpx || (ctx.narrow ? 20 : 26);
    const opt = (rpx) => ({ color, rpx, width: 2.5, label: '', fill: 0 });
    const arcs = n === 2 ? [P.mark(v, opt(r - 3)), P.mark(v, opt(r + 3))] : [P.mark(v, opt(r))];
    return {
      arcs, mobs: arcs,
      show: () => AnimGroup(arcs.map((a) => a.show())),
      hide: () => AnimGroup(arcs.map((a) => a.hide())),
      flash: () => AnimGroup(arcs.map((a) => a.flash())),
    };
  }
  // a gray dashed line through p and q, clipped to a box; with function points it follows them every frame
  const at0 = (p) => (typeof p === 'function' ? p() : p);
  function dashed(p, q, box, o = {}) {
    const clip = () => G.clipLine(at0(p), at0(q), box) || [at0(p), at0(p)];
    const m = new PathMob(clip(), { stroke: o.color || K.muted, width: 1.5, dash: '6 5', z: 4 });
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater(() => { m.pts = clip(); });
    return m;
  }
  // the stage between the insets (and `ins` more), in world units, cut down to `b`: dashed lines stop at its edges
  const visBox = (ctx, b, ins = {}) => {
    const c = ctx.scene.cam, i = merge(ctx.insets, ins);
    const [x0, y1] = c.toWorld([i.left, i.top]), [x1, y0] = c.toWorld([ctx.size.w - i.right, ctx.size.h - i.bottom]);
    return [Math.max(b[0], x0), Math.max(b[1], y0), Math.min(b[2], x1), Math.min(b[3], y1)];
  };
  // a poly that P.morph moved keeps its vertices where the morph left them: this hands them back to the shape driving it
  const unmorph = (P) => new Anim({ runTime: 0.01 }, { finish: () => { for (const id of P.ids) P._vertex(id).over = null; } });

  // ---- explores: Continue stays locked until done(); on a rebuild the explored state comes back and the widget is locked
  async function runExplore(ctx, w, done, handles) {
    for (const Hd of handles) ctx.scene.add(Hd.hit, Hd.ring);
    await ctx.play(AnimGroup(handles.map((Hd) => FadeIn(Hd.dot, { runTime: 0.5 }))));
    if (ctx.rebuilding) { if (ctx.store.state) w.setDraft(ctx.store.state); w.lock(); return; }
    await ctx.explore({ done });
    w.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }

  // ---- theorem cards
  const CARDS = {
    angles: { name: 'Isosceles Trapezoid Angles Theorem', text: 'The base angles of an isosceles trapezoid are equal.' },
    diag: { name: 'Isosceles Trapezoid Diagonals Theorem', text: 'The diagonals of an isosceles trapezoid are equal.' },
    test: { name: 'Diagonals Test', text: 'A quadrilateral is a parallelogram if its diagonals bisect each other.' },
  };
  async function showCard(ctx, c, specFn, o = {}) {
    await cardFonts();
    const C = CH7.card(ctx.scene, Object.assign({}, c, o));
    if (specFn) await ctx.play(cam(ctx, specFn(C.inset()), { runTime: 0.8 }));
    await ctx.play(C.show());
    return C;
  }

  // ---- a numbered list on a clear stage (the takeaway); `icons(k, x, y, w)` draws a small figure in place of each number
  function list(ctx, items, icons) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 800 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 64 : 84) * ui;
    const availH = ctx.size.h - i.top - i.bottom - 16 * ui;
    const iconH = numW * 0.62;
    let size = n ? 15 : 18, hs, gap, total;
    for (;;) {
      hs = items.map((s) => Math.max(iconH, W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25));
      gap = (n ? 8 : 10) * ui;
      total = hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
      if (total <= availH || size <= 12) break;
      size -= 0.5;
    }
    let y = Math.max(i.top + 8 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const out = [];
    items.forEach((s, k) => {
      const textH = W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25;
      const ty = y + (hs[k] - textH) / 2;
      const mark = icons(k, left + numW * 0.45, y + hs[k] / 2, numW * 0.78);
      out.push([...mark, Text(s, { space: 'hud', at: [left + numW, ty], align: 'left', valign: 'top', width: width - numW, size, color: K.text, z: 30 })]);
      y += hs[k] + gap;
    });
    return out;
  }

  // ---- tints: the angle pairs and the violet diagonal of ABCD, from the beat where each is first drawn in its color
  const TINT_AB = [['∡A', K.teal], ['∡B', K.teal], ['∠A', K.teal], ['∠B', K.teal]];
  const TINT_DC = [['∡D', K.lav], ['∡C', K.lav], ['∠D', K.lav], ['∠C', K.lav]];
  const TINT_E = [['∠CEB', K.teal], ['∡CEB', K.teal]];
  const TINT_DIAG = [['AC', K.violet, 'text'], ['CA', K.violet, 'text'], ['∡DAB', K.teal], ['∡CBA', K.teal]];
  const untint = (...ls) => ls.flat().map(([p]) => [p, null]);

  // ================================================================== the puzzle
  const PUZ_SPEC = (ctx, ins) => spec(WD.TRI_BOX, { ins, maxS: 60 });
  const TRAP_SPEC = (ctx, ins, o = {}) => spec(WD.TRAP_BOX, Object.assign({ ins, maxS: 60, topPx: 10, botPx: 10 }, o));
  beat('puzzle', {
    learn: 'From a Russian puzzle book: join the midpoints of an equilateral triangle’s sides. It falls into four identical triangles.',
    teach: 'Four identical triangles.',
    ask: 'What happens when the midpoints of an equilateral triangle’s sides are joined?',
    answer: 'The three joining segments cut it into four identical small triangles, each with sides half as long as the big one’s.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, PUZ_SPEC(ctx));
    const t = (S.puz = FIG.puzzle(ctx));
    await ctx.play(Create(t.outline, { runTime: 1 }));
    await ctx.play(LaggedStart(t.cuts.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(t.smalls.map((p) => pathFlash(p, K.text, true, 0.9)), { lagRatio: 0.5 }));
  });

  beat('remove-top', {
    learn: 'Take away the top triangle. The other three make a trapezoid. The puzzle: cut this trapezoid into four pieces, all exactly alike.',
    teach: 'Cut it into four identical pieces.',
    ask: 'What is left when the top triangle is taken away, and what does the puzzle ask?',
    answer: 'A trapezoid made of three of the small triangles. The puzzle asks for a way to cut it into four pieces that are exactly alike.',
  }, async (ctx) => {
    ctx.say();
    const t = S.puz;
    // the outline and the cuts give way to the trapezoid, its inner cuts in gray, and the small top triangle, drawn the same
    S.trap = polyOf(ctx, WD.TRAP, { names: false });
    const sides = ['AB', 'BC', 'CD', 'DA'].map((id) => S.trap.side(id).line);
    await ctx.play(new Anim({ runTime: 0.01 }, {
      finish: () => {
        for (const m of [t.outline, ...t.cuts]) if (m.scene) ctx.scene.remove(m);
        for (const m of [...sides, t.top, ...t.inner]) if (!m.scene) ctx.scene.add(m);
      },
    }));
    await ctx.play(AnimGroup([Shift(t.top, [0, 1.6], { runTime: 1.2 }), FadeOut(t.top, { runTime: 1.2 })]));
    await ctx.play(cam(ctx, TRAP_SPEC(ctx), { runTime: 0.8 }));
    await ctx.play(pathFlash(S.trap.pts(), K.text, true, 1.3));
  });

  // the three choices, each with a small sketch above its box (beside it on a phone)
  const HOOK_ITEMS = [{ id: 'a', text: 'A triangle', kind: 'tri' }, { id: 'b', text: 'A smaller trapezoid', kind: 'trap' }, { id: 'c', text: 'A rhombus', kind: 'rhom' }];
  const SKETCH_ROOM = 64;
  function hookOptions(ctx) {
    const w = options(ctx, HOOK_ITEMS.map(({ id, text }) => ({ id, text })), { layout: ctx.narrow ? 'column' : 'row' });
    const ui = ctx.uiScale;
    const sketches = HOOK_ITEMS.map(({ id, kind }) => {
      const r = w.rect(id);
      if (ctx.narrow) { const sw = 40 * ui; return FIG.mini(kind, Math.max(ctx.insets.left + sw * 0.6, r.x - sw * 0.8), r.y + r.h / 2, sw); }
      const sw = 54 * ui;
      return FIG.mini(kind, r.x + r.w / 2, r.y - SKETCH_ROOM * ui / 2, sw);
    });
    const ins = { bottom: w.inset().bottom + (ctx.narrow ? 0 : SKETCH_ROOM * ui) };
    return { w, sketches, ins };
  }
  beat('hook-guess', {
    learn: 'What shape could the four identical pieces be? Tap a shape in the boxes below. We’ll find out at the end of the lesson.',
    teach: 'Tap a shape in the boxes below.',
    ask: 'What shape could the four identical pieces of the trapezoid be?',
    answer: 'Held until the end of the lesson: four smaller trapezoids, each a half-size copy of the whole.',
  }, async (ctx) => {
    ctx.say();
    const H = (S.hookW = hookOptions(ctx));
    await ctx.play(cam(ctx, TRAP_SPEC(ctx, H.ins), { runTime: 0.7 }));
    await ctx.play(AnimGroup([H.w.show(), LaggedStart(H.sketches.map((m) => FIG.showMini(m)), { lagRatio: 0.3 })]));
    S.hook = await ctx.ask(H.w, { default: 'b' });
    say(ctx, 'Saved: we’ll check your pick at the end. First, the words for the parts of a trapezoid.', 'Your pick is saved for the end.');
    await ctx.play(pathFlash(S.trap.pts(), K.text, true, 2));
  });

  // ================================================================== bases and legs
  beat('bases', {
    learn: 'Recall: a trapezoid has exactly one pair of parallel sides. Those two parallel sides are called its *bases*, here the bottom and the top.',
    teach: 'The parallel sides: the bases.',
    ask: 'What are the bases of a trapezoid?',
    answer: 'Its two parallel sides. A trapezoid has exactly one pair of parallel sides, and those two are its bases.',
  }, async (ctx) => {
    ctx.say();
    const P = S.trap, H = S.hookW;
    await ctx.play(group([H.w.hide(), fadeAnim(H.sketches), fadeAnim(S.puz.inner, 0.6), cam(ctx, TRAP_SPEC(ctx, {}, { topPx: 30, botPx: 30 }), { runTime: 0.7 })]));
    S.hookW = null;
    const pt = (v) => P.pt(v);
    S.basePar = [P.par('AB', 1, { color: K.gold }), P.par('DC', 1, { color: K.gold })];
    const sz = ctx.narrow ? 14 : 16;
    S.baseLab = [new Label('\\text{base}', { at: () => lerpPt(pt('A'), pt('B'), 0.5), dy: 20 * ctx.uiScale, size: sz, color: K.gold, z: 20 }),
      new Label('\\text{base}', { at: () => lerpPt(pt('D'), pt('C'), 0.5), dy: -20 * ctx.uiScale, size: sz, color: K.gold, z: 20 })];
    await ctx.play(AnimGroup([segFlash(pt('A'), pt('B'), K.gold, 1), segFlash(pt('D'), pt('C'), K.gold, 1), ...S.basePar.map((m) => m.show())]));
    await ctx.play(LaggedStart(S.baseLab.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.5 }));
  });

  beat('legs', {
    learn: 'The other two sides, the ones that aren’t parallel, are its *legs*. Here they slope toward each other.',
    teach: 'The other two sides: the legs.',
    ask: 'What are the legs of a trapezoid?',
    answer: 'The two sides that are not parallel. In this trapezoid they slope toward each other; extended, they would meet.',
  }, async (ctx) => {
    ctx.say();
    const P = S.trap, pt = (v) => P.pt(v), ui = ctx.uiScale, sz = ctx.narrow ? 14 : 16;
    // each label sits just outside its leg, on the outward side
    const out = (a, b, k) => () => { const m = lerpPt(pt(a), pt(b), 0.5), c = P.centroid(); const d = Math.hypot(m[0] - c[0], m[1] - c[1]) || 1; const s = ctx.scene.cam.s || 40; return [m[0] + (m[0] - c[0]) / d * k / s * ui, m[1] + (m[1] - c[1]) / d * k / s * ui]; };
    S.legLab = [new Label('\\text{leg}', { at: out('A', 'D', 26), size: sz, color: K.pink, z: 20 }), new Label('\\text{leg}', { at: out('B', 'C', 26), size: sz, color: K.pink, z: 20 })];
    await ctx.play(AnimGroup([segFlash(pt('A'), pt('D'), K.pink, 1), segFlash(pt('B'), pt('C'), K.pink, 1)]));
    await ctx.play(LaggedStart(S.legLab.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.5 }));
  });

  // ================================================================== OKAY
  const OKAY_SPEC = (ctx, ins) => spec(WD.OKAY_BOX, { ins, maxS: 70, topPx: 10, botPx: 10 });
  const OK_SAY = {
    right: 'Yes: KA and YO. OK and YA are parallel, so they are the bases, even tilted; the other two sides are the legs.',
    bases: 'OK and YA are the parallel pair, so they’re the bases, even tilted. The legs are the other two sides: KA and YO.',
    one: 'One of those is a leg. The legs are both sides that aren’t marked parallel: KA and YO.',
  };
  const okSay = (g) => {
    const s = new Set(Array.isArray(g) ? g : []);
    if (s.has('KA') && s.has('YO')) return OK_SAY.right;
    if (s.has('OK') && s.has('AY')) return OK_SAY.bases;
    return OK_SAY.one;
  };
  beat('okay-guess', {
    learn: 'OKAY is a trapezoid with OK ∥ YA (the gold arrowheads). Which two sides are its legs? Tap two white sides, then the › arrow.',
    teach: 'Tap OKAY’s two legs, then ›.',
    ask: 'In trapezoid OKAY with OK ∥ YA, which sides are the bases and which are the legs?',
    answer: 'The bases are the parallel sides, OK and YA; the legs are the other two, KA and YO.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, OKAY_SPEC(ctx, topIns(ctx, 1)));
    const P = (S.okay = polyOf(ctx, WD.OKAY));
    await ctx.play(P.show());
    S.okPar = [P.par('OK', 1, { color: K.gold }), P.par('YA', 1, { color: K.gold })];
    S.okRow = topLine(ctx, 0, `\\overline{${rm('OK')}} \\parallel \\overline{${rm('YA')}}`);
    await ctx.play(AnimGroup([...S.okPar.map((m) => m.show()), Write(S.okRow, { runTime: 0.7 })]));
    const w = (S.okPick = CH7.pick(ctx.scene, P.items({ sides: ['OK', 'KA', 'AY', 'YO'] }), { need: 2 }));
    const g = await ctx.ask(w, { default: ['KA', 'YO'] });
    say(ctx, okSay(g), 'KA and YO are the legs.');
    await ctx.play(w.reveal(['KA', 'YO']));
    const pt = (v) => P.pt(v);
    await ctx.play(AnimGroup([segFlash(pt('K'), pt('A'), K.pink, 1), segFlash(pt('Y'), pt('O'), K.pink, 1)]));
  });

  beat('okay-legs', {
    learn: 'The readout measures OKAY’s legs: KA is 3.8, YO only 3.3. So a trapezoid’s legs don’t have to be equal.',
    teach: 'OKAY’s legs: 3.8 and 3.3.',
    ask: 'Are OKAY’s legs equal?',
    answer: 'No: KA is about 3.8 and YO about 3.3. Nothing in the definition of a trapezoid makes its legs equal.',
  }, async (ctx) => {
    ctx.say();
    const P = S.okay;
    await ctx.play(group([S.okPick.hide(), fadeAnim(S.okRow, 0.4)]));
    S.okPick = null; S.okRow = null;
    const row = (a, b) => ({ id: a + b, label: rm(a + b), value: () => P.length(a, b), dp: 1 });
    const R = (S.read = CH7.readout(ctx.scene, [row('K', 'A'), row('Y', 'O')]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, OKAY_SPEC(ctx, R.inset()), { runTime: 0.7 })]));
    const pt = (v) => P.pt(v);
    await ctx.play(AnimGroup([segFlash(pt('K'), pt('A'), K.pink, 1), R.flash('KA')]));
    await ctx.play(AnimGroup([segFlash(pt('Y'), pt('O'), K.pink, 1), R.flash('YO')]));
  });

  beat('isosceles', {
    learn: 'The puzzle’s legs are equal: each is half a side of the big triangle. A trapezoid with equal legs is *isosceles*, like a triangle with two equal sides.',
    teach: 'Equal legs: an isosceles trapezoid.',
    ask: 'What is an isosceles trapezoid, and is the puzzle’s trapezoid one?',
    answer: 'A trapezoid whose two legs are equal. The puzzle’s trapezoid is one: each leg is half of a side of the big equilateral triangle, so they match.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, PUZ_SPEC(ctx));
    const P = (S.trap = polyOf(ctx, WD.TRAP, { names: false }));
    await ctx.play(P.show({ runTime: 0.6 }));
    // the missing top triangle, dashed: each leg is the lower half of a side of the big triangle
    const { R } = WD.TRI, pt = (v) => P.pt(v);
    S.ghost = [Line(pt('D'), R, { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 }), Line(pt('C'), R, { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 })];
    await ctx.play(AnimGroup(S.ghost.map((m) => Create(m, { runTime: 0.7 }))));
    S.legTicks = [P.ticks('AD', 2, { color: K.pink, at: 0.5 }), P.ticks('BC', 2, { color: K.pink, at: 0.5 })];
    await ctx.play(AnimGroup([segFlash(pt('A'), pt('D'), K.pink, 1), segFlash(pt('B'), pt('C'), K.pink, 1), ...S.legTicks.map((t) => t.show())]));
    await ctx.play(AnimGroup([segFlash(pt('A'), R, K.muted, 1.2), segFlash(pt('B'), R, K.muted, 1.2)]));
  });

  // ================================================================== where trapezoids belong
  const FAM = ['quad', 'para', 'rect', 'rhom', 'square'];
  const famTrap = (F) => (F.layout === 'tall' ? { c: [0, 6.0], s: 1.6, box: [-3.6, -8.05, 3.6, 6.8], dest: () => F.anchor('trap'), ds: 0.9 } : { c: [7.9, 1.6], s: 1.6, box: [-6.4, -3.6, 8.8, 3.6], dest: () => F.anchor('trap'), ds: 0.9 });
  const trapPts = (c, s) => FIG.SHAPES.trap.map((p) => [c[0] + s * p[0], c[1] + s * p[1]]);
  const FG_SAY = {
    quad: 'Yes: inside the box, outside the parallelograms. A trapezoid has exactly one parallel pair, so it is never a parallelogram.',
    para: 'A parallelogram needs two parallel pairs; a trapezoid has exactly one. So trapezoids sit outside the parallelogram circle.',
    other: 'Those are all parallelograms, with two parallel pairs. A trapezoid has exactly one, so it sits outside the parallelogram circle.',
  };
  beat('family-guess', {
    learn: 'Here is the diagram of the families from the last lesson. Where do trapezoids belong in it? Tap that spot in the diagram, then the › arrow.',
    teach: 'Tap where trapezoids belong, then ›.',
    ask: 'Where do trapezoids belong in the diagram of quadrilateral families?',
    answer: 'Inside the quadrilaterals’ box but outside the parallelograms’ circle: a trapezoid has exactly one pair of parallel sides, so it is never a parallelogram. The isosceles trapezoids are a region inside the trapezoids.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const F = (S.fam = CH7.family(ctx.scene, { show: FAM }));
    const L = famTrap(F);
    camNow(ctx, spec(L.box, { maxS: 60 }));
    await ctx.play(F.show(FAM));
    const tm = (S.famTrap = new PathMob(trapPts(L.c, L.s), { closed: true, stroke: K.text, width: 2, z: 8, join: 'miter' }));
    const q = (S.famQ = new Label('?', { at: [L.c[0], L.c[1] - 0.05], size: 20, color: K.muted, z: 9 }));
    await ctx.play(AnimGroup([Create(tm, { runTime: 0.7 }), FadeIn(q, { runTime: 0.6 })]));
    const w = (S.famW = F.choice({ ids: FAM }));
    const g = await ctx.ask(w, { default: 'quad' });
    say(ctx, FG_SAY[g] || FG_SAY.other, 'Trapezoids: outside the parallelograms.');
    await ctx.play(w.reveal('quad'));
    await ctx.play(F.add('trap'));
    await ctx.play(F.add('iso'));
    const d = L.dest();
    await ctx.play(AnimGroup([FadeOut(q, { runTime: 0.4 }), Transform(tm, { pts: trapPts([d[0], d[1] + (F.layout === 'tall' ? 0.05 : 0.1)], L.ds) }, { runTime: 1.2 })]));
  });

  // ================================================================== ABCD and its base angles
  const ISO_SPEC = (ctx, ins, roomy = false) => spec(roomy ? WD.ISO_BOX : WD.ISO_TIGHT, { topPx: 26, botPx: 26, ins, maxS: 70 });
  const newIso = (ctx) => CH7.shape(ctx.scene, WD.ISO, { mode: 'isoTrapezoid', range: WD.ISO_RANGE, minSide: 0.8, minAngle: 20, poly: polyOpts(ctx) });
  const LEG_TICKS = (P) => [P.ticks('AD', 2, { color: K.pink, at: 0.7 }), P.ticks('BC', 2, { color: K.pink, at: 0.7 })];
  // the gold arrowheads on ABCD's bases, a little left of the middle so they stay clear of E in the proof
  const ISO_PAR = (P) => [P.par('AB', 1, { color: K.gold, at: 0.4 }), P.par('DC', 1, { color: K.gold, at: 0.4 })];
  beat('base-angles', {
    learn: 'Here’s another isosceles trapezoid, ABCD. The angles at the two ends of a base are its *base angles*: ∠A and ∠B at AB, ∠D and ∠C at DC.',
    teach: 'Base angles: at the two ends of a base.',
    ask: 'What are the base angles of a trapezoid?',
    answer: 'The two angles at the ends of one base: ∠A and ∠B are the base angles at AB, and ∠D and ∠C are the base angles at DC.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    S.trap = null; S.ghost = null;
    camNow(ctx, ISO_SPEC(ctx));
    // the reshapable isosceles trapezoid ABCD: its sides, its legs ticked equal, its bases marked parallel
    const sh = (S.sh = newIso(ctx)), P = sh.poly;
    const sides = ['AB', 'BC', 'CD', 'DA'].map((id) => P.side(id).line);
    await ctx.play(LaggedStart(sides.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
    S.legTicks = LEG_TICKS(P);
    S.isoPar = ISO_PAR(P);
    await ctx.play(AnimGroup([...S.legTicks.map((t) => t.show()), ...S.isoPar.map((m) => m.show())]));
    const names = P.ids.map((v) => P._vertex(v).nameMob).filter(Boolean);
    await ctx.play(LaggedStart(names.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.4 }));
    S.gray = { A: amark(ctx, P, 'A', K.muted), B: amark(ctx, P, 'B', K.muted), D: amark(ctx, P, 'D', K.muted), C: amark(ctx, P, 'C', K.muted) };
    await ctx.play(AnimGroup([S.gray.A.show(), S.gray.B.show(), segFlash(P.pt('A'), P.pt('B'), K.gold, 1)]));
    await ctx.play(AnimGroup([S.gray.D.show(), S.gray.C.show(), segFlash(P.pt('D'), P.pt('C'), K.gold, 1)]));
  });

  const BG_SAY = {
    eq: 'Yes, ∡A = ∡B. Next, reshape the trapezoid yourself and watch all four angles.',
    dep: 'In every isosceles trapezoid, ∡A = ∡B. Next, reshape it yourself and watch them stay equal.',
    gt: 'They’re equal: flip the figure left to right, and ∠A lands on ∠B. Next, reshape it and watch.',
  };
  beat('base-guess', {
    learn: 'In an isosceles trapezoid, how do the two base angles at the bottom, ∠A and ∠B, compare? Tap one of the three choices below.',
    teach: 'Tap one of the three choices below.',
    ask: 'In an isosceles trapezoid ABCD with bases AB and DC, how do ∠A and ∠B compare?',
    answer: 'They are equal, ∡A = ∡B, in every isosceles trapezoid.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, [{ id: 'eq', text: '\\measuredangle \\mathrm{A} = \\measuredangle \\mathrm{B}', tex: true }, { id: 'gt', text: '\\measuredangle \\mathrm{A} > \\measuredangle \\mathrm{B}', tex: true }, { id: 'dep', text: 'It depends on the trapezoid' }]));
    await ctx.play(cam(ctx, ISO_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 }));
    const q = (v) => P.mark(v, { color: K.muted, rpx: ctx.narrow ? 20 : 26, width: 2.5, label: '?', labelColor: K.muted, size: ctx.narrow ? 15 : 17, labelGap: 6 });
    S.q = [q('A'), q('B')];
    await ctx.play(AnimGroup([S.gray.A.hide(), S.gray.B.hide(), ...S.q.map((m) => m.show())]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    ctx.tint(TINT_AB);
    say(ctx, BG_SAY[g] || BG_SAY.eq, '∡A = ∡B.');
    await ctx.play(w.reveal('eq'));
    S.arc = { A: amark(ctx, P, 'A', K.teal), B: amark(ctx, P, 'B', K.teal) };
    await ctx.play(AnimGroup([...S.q.map((m) => m.hide()), S.arc.A.show(), S.arc.B.show()]));
    S.q = null;
  });

  const movedText = (sh) => `D moved: ${Math.min(1, sh.travel()).toFixed(1)} of 1.0`;
  beat('base-drag', {
    learn: 'Drag the white dot at D; C moves to match, so the legs stay equal. Watch both pairs of base angles in the readout.',
    teach: 'Drag the white dot at D.',
    ask: 'As the isosceles trapezoid changes shape, what happens to its base angles?',
    answer: 'They change, but in pairs: ∡A = ∡B and ∡D = ∡C every time.',
  }, async (ctx) => {
    ctx.tint(TINT_DC);
    ctx.say();
    const sh = S.sh, P = sh.poly;
    await ctx.play(S.opts.hide());
    S.opts = null;
    S.arc.D = amark(ctx, P, 'D', K.lav, 2);
    S.arc.C = amark(ctx, P, 'C', K.lav, 2);
    await ctx.play(AnimGroup([S.gray.D.hide(), S.gray.C.hide(), S.arc.D.show(), S.arc.C.show()]));
    S.gray = null;
    const ang = (v, color) => ({ id: v, label: mAr(v), value: () => P.angle(v), unit: '°', dp: 0, color });
    const R = (S.read = CH7.readout(ctx.scene, [ang('A', K.teal), ang('B', K.teal), ang('D', K.lav), ang('C', K.lav), { id: 'moved', text: () => movedText(sh), color: K.muted }]));
    let told = false;
    sh.on(() => {
      ctx.store.state = sh.draft;
      if (!told && sh.travel() >= 1) { told = true; say(ctx, 'Each pair of base angles stayed equal. But a few shapes aren’t every shape: measuring isn’t proving. Next: why it must be so.', 'Each pair stayed equal.'); }
      ctx.poke();
    });
    await ctx.play(AnimGroup([R.show(), cam(ctx, ISO_SPEC(ctx, R.inset(), true), { runTime: 0.7 })]));
    await runExplore(ctx, sh, () => sh.travel() >= 1, sh.handles);
  });

  // ---- why: what we need, an idea, then the construction and the proof
  beat('proof-need', {
    learn: 'Why? The Isosceles Triangle Theorem gives equal angles, but only two angles in one triangle. ∠A and ∠B aren’t in one.',
    teach: 'Put ∠A and ∠B in one isosceles triangle.',
    ask: 'Which fact could prove two angles equal, and why can’t we use it on ∠A and ∠B right away?',
    answer: 'The Isosceles Triangle Theorem: in a triangle with two equal sides, the angles opposite them are equal. But ∠A and ∠B are at opposite ends of AB, not in one triangle.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    sh.lock();
    await ctx.play(S.read.hide());
    S.read = null;
    await ctx.play(AnimGroup([sh.reset({ runTime: 1 }), cam(ctx, ISO_SPEC(ctx, topIns(ctx, 1)), { runTime: 1 })]));
    S.goal = topLine(ctx, 0, `${tl(mAr('A'))} = ${tl(mAr('B'))}\\ \\ ?`, { color: K.muted });
    await ctx.play(AnimGroup([Write(S.goal, { runTime: 0.8 }), S.arc.A.flash(), S.arc.B.flash()]));
    await ctx.play(segFlash(P.pt('A'), P.pt('B'), K.text, 1.2));
  });

  // a gray dashed copy of leg DA, slid S.slide.t to the right along AB; a teal arc at its foot keeps the angle it makes with AB
  function slideCopy(ctx, P) {
    const A0 = WD.ISO.A, D0 = WD.ISO.D;
    const foot = () => [A0[0] + S.slide.t, A0[1]], top = () => [D0[0] + S.slide.t, D0[1]];
    const copy = new PathMob([foot(), top()], { stroke: K.muted, width: 2, dash: '6 5', z: 9 });
    copy.addUpdater((m) => { m.pts = [foot(), top()]; });
    const arc = AN.arc(ctx.scene, foot, () => [foot()[0] + 1, foot()[1]], top, { color: K.teal, rpx: ctx.narrow ? 20 : 26, width: 2.5, label: '', dir: 'short' });
    void P;
    return { copy, arc, foot, top };
  }
  beat('proof-idea', {
    learn: 'An idea: slide leg DA to the right, keeping it parallel, so its angle with AB stays ∡A. Where should it stop to make a triangle with leg CB?',
    teach: 'Slide leg DA right: where should it stop?',
    ask: 'How could ∠A be moved next to ∠B without changing its size?',
    answer: 'Slide the leg DA to the right, keeping it parallel to itself: its angle with AB stays the same. If it stops where it passes through C, it makes a triangle with the leg CB and the base.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    S.slide = { t: 0 };
    const c = (S.copy = slideCopy(ctx, P));
    await ctx.play(AnimGroup([Create(c.copy, { runTime: 0.6 }), segFlash(P.pt('D'), P.pt('A'), K.pink, 0.8)]));
    await ctx.play(c.arc.show());
    await ctx.play(tweenTo(S.slide, { t: 1.7 }, 1.8));
    S.qMark = new Label('?', { at: () => c.top(), dy: -22 * ctx.uiScale, size: ctx.narrow ? 18 : 22, color: K.muted, z: 20 });
    await ctx.play(FadeIn(S.qMark, { runTime: 0.5 }));
  });

  beat('proof-ce', {
    learn: 'Stop where it passes through C, meeting AB at a point E. By the Parallel Postulate, it is the only line through C parallel to DA.',
    teach: 'Through C, draw CE ∥ DA.',
    ask: 'Where does the slid leg stop, and why is there only one such line?',
    answer: 'Where it passes through C; it meets AB at E. By the Parallel Postulate, through C there is exactly one line parallel to DA, so CE is that line.',
  }, async (ctx) => {
    ctx.tint(TINT_E);
    ctx.say();
    const P = S.sh.poly, c = S.copy;
    await ctx.play(group([fadeAnim(S.qMark, 0.3), fadeAnim(S.goal, 0.4)]));
    S.qMark = null; S.goal = null;
    await ctx.play(tweenTo(S.slide, { t: WD.ISO_E[0] - WD.ISO.A[0] }, 1.4));
    S.E = P.point('E', WD.ISO_E, { dot: true, name: 'E', nameDeg: 270 });
    S.ce = P.seg('C', 'E', { width: lw(ctx) });
    await ctx.play(Create(S.ce.line, { runTime: 0.7 }));
    ctx.scene.remove(c.copy);
    await ctx.play(S.E.show());
    S.arc.E = c.arc;
  });

  // AECD's second pair of parallel sides, DA and CE: pink double arrowheads (its first pair lies along the gold-marked bases)
  const PAR_AECD = (P) => [P.par('AD', 2, { color: K.pink, at: 0.4 }), P.par('EC', 2, { color: K.pink, at: 0.4 })];
  beat('proof-pgram', {
    learn: 'AE lies along base AB, so AE ∥ DC; and we drew CE ∥ DA. So AECD is a parallelogram, and CE = DA (Parallelogram Sides Property).',
    teach: 'Parallelogram AECD: CE = DA.',
    ask: 'Why is CE = DA?',
    answer: 'AE ∥ DC (both lie along the parallel bases) and CE ∥ DA (by construction), so AECD is a parallelogram; its opposite sides are equal (Parallelogram Sides Property).',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(cam(ctx, ISO_SPEC(ctx, topIns(ctx, 2)), { runTime: 0.6 }));
    S.shade = P.shade(['A', 'E', 'C', 'D'], { color: K.text, opacity: 0.15 });
    await ctx.play(S.shade.show());
    S.par = PAR_AECD(P);
    // AE lies along the base AB, so the bases' gold arrowheads already mark AE ∥ DC; then CE ∥ DA, as drawn
    await ctx.play(AnimGroup([segFlash(P.pt('A'), WD.ISO_E, K.gold, 1), segFlash(P.pt('D'), P.pt('C'), K.gold, 1), ...S.isoPar.map((m) => Indicate(m.mob, { scale: 1.5, runTime: 0.9 }))]));
    await ctx.play(AnimGroup(S.par.map((m) => m.show())));
    S.ceTicks = P.ticks('EC', 2, { color: K.pink, at: 0.7 });
    await ctx.play(AnimGroup([S.ceTicks.show(), ...S.legTicks.slice(0, 1).map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.8 }))]));
    S.rows = [topLine(ctx, 0, `${rm('CE')} = ${rm('DA')}`)];
    await ctx.play(Write(S.rows[0], { runTime: 0.7 }));
  });

  beat('proof-iso', {
    learn: 'The legs are equal, DA = CB, so CE = CB too. Then △CEB has two equal sides, so by the Isosceles Triangle Theorem, ∡CEB = ∡B.',
    teach: 'CE = CB, so ∡CEB = ∡B.',
    ask: 'Why is ∡CEB = ∡B?',
    answer: 'CE = DA and DA = CB (the legs of an isosceles trapezoid are equal), so CE = CB. In △CEB the angles opposite those equal sides are equal (Isosceles Triangle Theorem): ∡CEB = ∡B.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.shade.hide(), ...S.par.map((m) => m.hide())]));
    S.par = null;
    S.shade = P.shade(['C', 'E', 'B'], { color: K.text, opacity: 0.15 });
    await ctx.play(S.shade.show());
    S.rows.push(topLine(ctx, 1, `${rm('DA')} = ${rm('CB')}`));
    await ctx.play(AnimGroup([Write(S.rows[1], { runTime: 0.6 }), ...S.legTicks.map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.8 }))]));
    // DA = CB carries CB up into the first row: CE = CB
    const to = topLine(ctx, 0, `${rm('CE')} = ${rm('CB')}`);
    await ctx.play(TransformMatchingTex(S.rows[0], to, { extra: [S.rows[1]], key: [[rm('DA'), null]], runTime: 1.3 }));
    S.rows[0] = to;
    await ctx.play(AnimGroup([Indicate(S.ceTicks.mob, { scale: 1.5, runTime: 0.8 }), Indicate(S.legTicks[1].mob, { scale: 1.5, runTime: 0.8 })]));
    await ctx.play(FadeOut(S.rows[1], { runTime: 0.4 }));
    S.rows[1] = topLine(ctx, 1, `${tl(mAr('CEB'))} = ${tl(mAr('B'))}`);
    await ctx.play(AnimGroup([Write(S.rows[1], { runTime: 0.7 }), S.arc.E.flash(), S.arc.B.flash()]));
  });

  beat('proof-corr', {
    learn: 'CE ∥ DA, so the corresponding angles at E and A are equal (Corresponding Angles Property). Put ∡A in place of ∡CEB above.',
    teach: 'Put ∡A in place of ∡CEB above.',
    ask: 'Why is ∡CEB = ∡A, and what follows?',
    answer: 'AB crosses the parallel lines DA and CE, and ∠CEB and ∠A are corresponding angles, so they are equal (Corresponding Angles Property). Substituting ∡A for ∡CEB in ∡CEB = ∡B gives ∡A = ∡B.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(S.shade.hide());
    S.shade = null;
    // the two parallel lines and the line crossing them, gray and dashed across the stage
    const vb = visBox(ctx, [-8, -6, 8, 6], topIns(ctx, 2));
    S.lines = [dashed(P.p('D'), P.p('A'), vb), dashed(P.p('C'), () => WD.ISO_E, vb), dashed(P.p('A'), P.p('B'), vb)];
    await ctx.play(LaggedStart(S.lines.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([S.arc.E.flash(), S.arc.A.flash()]));
    await ctx.play(FadeOut(S.rows[0], { runTime: 0.4 }));
    S.rows[0] = topLine(ctx, 0, `${tl(mAr('CEB'))} = ${tl(mAr('A'))}`);
    await ctx.play(Write(S.rows[0], { runTime: 0.7 }));
    // ∡A, from the line above, takes the place of ∡CEB: ∡A = ∡B
    const to = topLine(ctx, 1, `${tl(mAr('A'))} = ${tl(mAr('B'))}`);
    await ctx.play(TransformMatchingTex(S.rows[1], to, { extra: [S.rows[0]], key: [[tl(mAr('CEB')), null]], runTime: 1.3 }));
    S.rows[1] = to;
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.B.flash()]));
  });

  beat('proof-top', {
    learn: 'Now the top. Along each leg, between the parallel bases, the two angles add to 180°: the Same-Side Interior Angles Property.',
    teach: 'Along each leg, the angles add to 180°.',
    ask: 'How are the angles at the ends of each leg related?',
    answer: 'Each leg is a transversal of the parallel bases, so its two angles are same-side interior angles and add up to 180° (Same-Side Interior Angles Property): ∡D + ∡A = 180° and ∡C + ∡B = 180°.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    await ctx.play(group([fadeAnim([S.lines, S.ce.line, S.E.mobs, S.ceTicks.mob, S.arc.E, S.rows[0]], 0.5)]));
    S.lines = null; delete S.arc.E;
    const keep = S.rows[1];
    S.rows = [topLine(ctx, 0, `${tl(mAr('A'))} = ${tl(mAr('B'))}`)];
    await ctx.play(new Anim({ runTime: 0.01 }, { finish: () => { if (keep.scene) ctx.scene.remove(keep); if (!S.rows[0].scene) ctx.scene.add(S.rows[0]); } }));
    await ctx.play(cam(ctx, ISO_SPEC(ctx, topIns(ctx, 3)), { runTime: 0.6 }));
    S.rows.push(topLine(ctx, 1, `${lv(mAr('D'))} + ${tl(mAr('A'))} = ${deg('180')}`));
    await ctx.play(AnimGroup([segFlash(pt('D'), pt('A'), K.pink, 1), S.arc.D.flash(), S.arc.A.flash(), Write(S.rows[1], { runTime: 0.8 })]));
    S.rows.push(topLine(ctx, 2, `${lv(mAr('C'))} + ${tl(mAr('B'))} = ${deg('180')}`));
    await ctx.play(AnimGroup([segFlash(pt('C'), pt('B'), K.pink, 1), S.arc.C.flash(), S.arc.B.flash(), Write(S.rows[2], { runTime: 0.8 })]));
  });

  beat('proof-top-eq', {
    learn: 'So the top angles are supplements of equal angles. By the Supplement Theorem, they are equal too: ∡D = ∡C.',
    teach: 'Supplements of equal angles: ∡D = ∡C.',
    ask: 'Why is ∡D = ∡C?',
    answer: '∠D and ∠C are supplements of ∠A and ∠B, which are equal. Supplements of equal angles are equal (Supplement Theorem), so ∡D = ∡C.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.rows.slice(0, 1), { runTime: 0.4 }));
    S.rows[0] = topLine(ctx, 0, `${lv(mAr('D'))} = ${lv(mAr('C'))}`);
    await ctx.play(AnimGroup([Write(S.rows[0], { runTime: 0.8 }), S.arc.D.flash(), S.arc.C.flash()]));
  });

  const ISO_CARD_SPEC = (ctx) => (ins) => ISO_SPEC(ctx, ins);
  beat('angles-thm', {
    learn: 'Both pairs of base angles are equal, in every isosceles trapezoid. That’s the *Isosceles Trapezoid Angles Theorem*.',
    teach: 'Isosceles Trapezoid Angles Theorem.',
    ask: 'What does the Isosceles Trapezoid Angles Theorem say?',
    answer: 'The base angles of an isosceles trapezoid are equal: ∡A = ∡B and ∡D = ∡C.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim(S.rows, 0.5));
    S.rows = null;
    await ctx.play(AnimGroup(Object.values(S.arc).filter((a) => a.flash && a.arcs).map((a) => a.flash())));
    S.card = await showCard(ctx, CARDS.angles, ISO_CARD_SPEC(ctx));
  });

  // ================================================================== the diagonals
  const DG_SAY = {
    eq: 'Yes, AC = DB, just like a rectangle’s diagonals. Watch the trapezoid change shape: they stay equal.',
    dep: 'In every isosceles trapezoid, AC = DB, as in a rectangle. Watch the trapezoid change shape: they stay equal.',
    gt: 'They’re equal: flip the figure left to right, and AC lands on DB. Watch the trapezoid change shape.',
  };
  beat('diag-guess', {
    learn: 'Now draw the diagonals: violet AC and white DB. How do their lengths compare? Tap one of the three choices below.',
    teach: 'Tap one of the three choices below.',
    ask: 'How do the diagonals AC and DB of an isosceles trapezoid compare?',
    answer: 'They are equal, AC = DB, in every isosceles trapezoid.',
  }, async (ctx) => {
    ctx.tint(TINT_DIAG);
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, [{ id: 'eq', text: 'AC = DB' }, { id: 'gt', text: 'AC is longer' }, { id: 'dep', text: 'It depends on the trapezoid' }]));
    await ctx.play(group([S.card.hide(), cam(ctx, ISO_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 })]));
    S.card = null;
    S.ac = P.seg('A', 'C', { color: K.violet, width: lw(ctx) });
    S.db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(LaggedStart([Create(S.ac.line, { runTime: 0.8 }), Create(S.db.line, { runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    say(ctx, DG_SAY[g] || DG_SAY.eq, 'AC = DB.');
    await ctx.play(w.reveal('eq'));
    // the trapezoid changes shape through two others and back, its legs equal; the readout keeps AC and DB equal
    const row = (a, b, color) => ({ id: a + b, label: rm(a + b), value: () => P.length(a, b), dp: 1, color });
    const R = (S.read = CH7.readout(ctx.scene, [row('A', 'C', K.violet), row('D', 'B', K.text)]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, ISO_SPEC(ctx, merge(R.inset(), { bottom: w.inset().bottom }), true), { runTime: 0.7 })]));
    for (const to of [...WD.ISO_MORPH, { D: WD.ISO.D, C: WD.ISO.C }]) await ctx.play(P.morph(to, { runTime: 1.1 }));
    await ctx.play(unmorph(P));
  });

  beat('diag-need', {
    learn: 'Why? For the rectangle, we made its diagonals matching sides of two congruent triangles. Which triangles here have DB and AC as sides?',
    teach: 'Which triangles have DB and AC as sides?',
    ask: 'How can we prove DB = AC, and what do we need first?',
    answer: 'As for the rectangle: make them corresponding sides of congruent triangles. First we need a triangle with side DB and one with side AC.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.opts.hide(), S.read.hide()]));
    S.opts = null; S.read = null;
    // room for the proof's rows: on a phone the S.A.S. line is split into three, so five rows in all
    await ctx.play(cam(ctx, ISO_SPEC(ctx, topIns(ctx, ctx.narrow ? 5 : 2)), { runTime: 0.8 }));
    S.rows = [topLine(ctx, 0, `${rm('DB')} = ${vi(rm('AC'))}\\ \\ ?`, { color: K.muted })];
    await ctx.play(AnimGroup([Write(S.rows[0], { runTime: 0.8 }), segFlash(P.pt('D'), P.pt('B'), K.text, 1), segFlash(P.pt('A'), P.pt('C'), K.violet, 1)]));
  });

  beat('diag-proof', {
    learn: '△DAB has side DB, △CBA has side CA. DA = CB (legs), ∡DAB = ∡CBA (base angles), AB is shared: △DAB ≅ △CBA by S.A.S.',
    teach: '△DAB ≅ △CBA by S.A.S.',
    ask: 'Why are △DAB and △CBA congruent?',
    answer: 'DA = CB (the legs of an isosceles trapezoid), ∡DAB = ∡CBA (the Isosceles Trapezoid Angles Theorem), and AB = AB. Two sides and the angle between them: △DAB ≅ △CBA by S.A.S.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    await ctx.play(FadeOut(S.rows, { runTime: 0.4 }));
    S.sh1 = P.shade('DAB', { color: K.text, opacity: 0.15 });
    S.sh2 = P.shade('CBA', { color: K.violet, opacity: 0.18 });
    await ctx.play(AnimGroup([S.sh1.show(), pathFlash([pt('D'), pt('A'), pt('B'), pt('D')], K.text, false, 1.2)]));
    await ctx.play(AnimGroup([S.sh2.show(), pathFlash([pt('C'), pt('B'), pt('A'), pt('C')], K.violet, false, 1.2)]));
    await ctx.play(AnimGroup([segFlash(pt('D'), pt('A'), K.pink, 0.9), segFlash(pt('C'), pt('B'), K.pink, 0.9), ...S.legTicks.map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.9 }))]));
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.B.flash()]));
    await ctx.play(segFlash(pt('A'), pt('B'), K.text, 0.9));
    // the three equal pairs: one row on a laptop; on a phone one row each, so they stay large enough to read
    const facts = [`${rm('DA')} = ${rm('CB')}`, `${tl(mAr('DAB'))} = ${tl(mAr('CBA'))}`, `${rm('AB')} = ${rm('AB')}`];
    S.rows = ctx.narrow ? facts.map((f, k) => topLine(ctx, k, f)) : [topLine(ctx, 0, facts.join(',\\quad '))];
    await ctx.play(LaggedStart(S.rows.map((r) => Write(r, { runTime: 0.8 })), { lagRatio: 0.6 }));
    S.rows.push(topLine(ctx, S.rows.length, '\\triangle \\mathrm{DAB} \\cong \\triangle \\mathrm{CBA}'));
    await ctx.play(Write(S.rows[S.rows.length - 1], { runTime: 0.8 }));
  });

  beat('diag-thm', {
    learn: 'So DB = CA, as matching parts of congruent triangles. The diagonals are equal: the *Isosceles Trapezoid Diagonals Theorem*.',
    teach: 'Isosceles Trapezoid Diagonals Theorem.',
    ask: 'Why is DB = CA, and what does the Isosceles Trapezoid Diagonals Theorem say?',
    answer: 'DB and CA are corresponding sides of the congruent triangles △DAB and △CBA, so DB = CA. Isosceles Trapezoid Diagonals Theorem: the diagonals of an isosceles trapezoid are equal.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.sh1.hide(), S.sh2.hide()]));
    S.rows.push(topLine(ctx, S.rows.length, `${rm('DB')} = ${vi(rm('CA'))}`));
    await ctx.play(AnimGroup([segFlash(P.pt('D'), P.pt('B'), K.text, 1), segFlash(P.pt('C'), P.pt('A'), K.violet, 1), Write(S.rows[S.rows.length - 1], { runTime: 0.7 })]));
    await ctx.play(fadeAnim(S.rows, 0.5));
    S.rows = null;
    S.card = await showCard(ctx, CARDS.diag, ISO_CARD_SPEC(ctx));
  });

  const BI_SAY = {
    no: 'Right. Bisecting diagonals would make it a parallelogram (Diagonals Test), and a trapezoid never is one. Watch the four pieces.',
    some: 'Never: by the Diagonals Test it would then be a parallelogram, and we placed trapezoids outside the parallelograms. Watch.',
    yes: 'They can’t: by the Diagonals Test it would then be a parallelogram, and a trapezoid, with one parallel pair, never is. Watch.',
  };
  beat('bisect-guess', {
    learn: 'Equal, yes. Do they also bisect each other (cut each other in half at X), as a rectangle’s do? Tap Yes, No or Only in some.',
    teach: 'Tap Yes, No or Only in some below.',
    ask: 'Can the diagonals of a trapezoid bisect each other?',
    answer: 'No, never. Diagonals that bisect each other make a quadrilateral a parallelogram (Diagonals Test), with two pairs of parallel sides; a trapezoid has exactly one, so it is never a parallelogram (as placed in the diagram of families).',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }, { id: 'some', text: 'Only in some trapezoids' }]));
    await ctx.play(group([S.card.hide(), cam(ctx, ISO_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 })]));
    S.card = null;
    // X, where the diagonals cross, follows the trapezoid when it changes shape below
    S.x = P.point('X', () => CH7.meet(pt('A'), pt('C'), pt('B'), pt('D')), { name: 'X', nameDeg: 90 });
    await ctx.play(S.x.show());
    const X = S.x.p();
    // the four pieces of the diagonals light up, the two lower ones first
    await ctx.play(AnimGroup([segFlash(pt('A'), X, K.violet, 0.9), segFlash(pt('B'), X, K.text, 0.9)]));
    await ctx.play(AnimGroup([segFlash(X, pt('C'), K.violet, 0.9), segFlash(X, pt('D'), K.text, 0.9)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    say(ctx, BI_SAY[g] || BI_SAY.no, 'They never bisect each other.');
    await ctx.play(w.reveal('no'));
    // every trapezoid, not just this one: the equal legs and equal angles give way, and the shape changes, bases kept
    // parallel (neither shape is isosceles), while a readout shows the four pieces never pair up
    await ctx.play(group([...S.legTicks.map((t) => t.hide()), ...['A', 'B', 'D', 'C'].map((v) => S.arc[v].hide())]));
    const row = (a, b, color) => ({ id: a + b, label: rm(a + b), value: () => P.length(a, b), dp: 1, color });
    const R = (S.read = CH7.readout(ctx.scene, [row('A', 'X', K.violet), row('X', 'C', K.violet), row('B', 'X', K.text), row('X', 'D', K.text)]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, ISO_SPEC(ctx, merge(R.inset(), { bottom: w.inset().bottom }), true), { runTime: 0.7 })]));
    for (const to of [...WD.BISECT_MORPH, { D: WD.ISO.D, C: WD.ISO.C }]) await ctx.play(P.morph(to, { runTime: 1.2 }));
    await ctx.play(unmorph(P));
    await ctx.play(R.hide());
    S.read = null;
    S.card = await showCard(ctx, CARDS.test, (ins) => ISO_SPEC(ctx, merge(ins, { bottom: w.inset().bottom })));
    await ctx.play(S.card.flash());
  });

  // ================================================================== NICE
  const NICE_SPEC = (ctx, ins) => spec(WD.NICE_BOX, { topPx: 30, botPx: 30, ins, maxS: 70 });
  const niceArc = (ctx, P, v, label, color = K.text) => P.mark(v, { color, rpx: ctx.narrow ? 18 : 22, width: 2, label, labelColor: color, size: ctx.narrow ? 14 : 16, labelGap: 8 });
  beat('nice', {
    learn: 'In NICE, ∡N = 93°, ∡I = 84° and ∡C = 96°. What is ∡E? The four angles add up to 360°: the Quadrilateral Angle Sum Theorem.',
    teach: 'The four angles add to 360°.',
    ask: 'In quadrilateral NICE, ∡N = 93°, ∡I = 84° and ∡C = 96°. How can we find ∡E?',
    answer: 'The angles of a quadrilateral add up to 360° (Quadrilateral Angle Sum Theorem): 93° + 84° + 96° + ∡E = 360°, so 273° + ∡E = 360°.',
  }, async (ctx) => {
    // NICE's arcs are white: the angle names go back to white in the words
    ctx.tint(untint(TINT_AB, TINT_DC, TINT_E, TINT_DIAG));
    ctx.say();
    await wipe(ctx);
    camNow(ctx, NICE_SPEC(ctx, topIns(ctx, 1)));
    const P = (S.nice = polyOf(ctx, WD.NICE));
    await ctx.play(P.show());
    S.niceArc = { N: niceArc(ctx, P, 'N', deg('93')), I: niceArc(ctx, P, 'I', deg('84')), C: niceArc(ctx, P, 'C', deg('96')), E: niceArc(ctx, P, 'E', '?', K.muted) };
    await ctx.play(LaggedStart(['N', 'I', 'C', 'E'].map((v) => S.niceArc[v].show()), { lagRatio: 0.4 }));
    S.rows = [topLine(ctx, 0, `${deg('93')} + ${deg('84')} + ${deg('96')} + ${mAr('E')} = ${deg('360')}`)];
    await ctx.play(Write(S.rows[0], { runTime: 1 }));
    // the three known angles combine into one number
    const to = topLine(ctx, 0, `${deg('273')} + ${mAr('E')} = ${deg('360')}`);
    await ctx.play(TransformMatchingTex(S.rows[0], to, { key: [[`${deg('93')} + ${deg('84')} + ${deg('96')}`, null]], runTime: 1.3 }));
    S.rows[0] = to;
  });

  beat('nice-e', {
    learn: 'Subtract 273° from both sides, which keeps them equal: ∡E = 360° − 273° = 87°.',
    teach: '∡E = 87°.',
    ask: 'What is ∡E?',
    answer: '87°: subtracting 273° from both sides of 273° + ∡E = 360° gives ∡E = 360° − 273° = 87°.',
  }, async (ctx) => {
    ctx.say();
    const P = S.nice;
    // 273° crosses to the other side and becomes a subtraction
    const to = topLine(ctx, 0, `${mAr('E')} = ${deg('360')} - ${deg('273')} = ${deg('87')}`);
    await ctx.play(TransformMatchingTex(S.rows[0], to, { runTime: 1.4 }));
    S.rows[0] = to;
    const old = S.niceArc.E;
    S.niceArc.E = niceArc(ctx, P, 'E', deg('87'));
    await ctx.play(AnimGroup([old.hide(), S.niceArc.E.show()]));
  });

  const NG_SAY = {
    'ni-ce': 'Yes. Along IC, ∡I + ∡C = 180°, so NI ∥ CE; along CE, ∡C + ∡E = 183°, so IC and EN aren’t parallel. NICE is a trapezoid.',
    both: 'Only one pair. ∡I + ∡C = 180°, so NI ∥ CE; but ∡C + ∡E = 183°, so IC and EN aren’t parallel. NICE is a trapezoid.',
    'ic-en': 'Along CE, ∡C + ∡E = 183°, not 180°, so IC and EN aren’t parallel. Along IC, ∡I + ∡C = 180°, so NI ∥ CE.',
    neither: 'Along IC, ∡I + ∡C = 84° + 96° = 180°, so NI ∥ CE, by the Same-Side Interior Angles Test. NICE is a trapezoid.',
  };
  beat('nice-guess', {
    learn: 'Which sides of NICE are parallel? Look for two angles along one side that add up to 180°. Tap one of the four choices below.',
    teach: 'Tap one of the four choices below.',
    ask: 'Which sides of NICE are parallel, and why? What kind of quadrilateral is it?',
    answer: 'NI ∥ CE: along side IC, ∡I + ∡C = 84° + 96° = 180°, so by the Same-Side Interior Angles Test NI ∥ CE. Along CE, ∡C + ∡E = 183°, so IC and EN are not parallel. NICE is a trapezoid (not an isosceles one: its base angles 93° and 84° differ).',
  }, async (ctx) => {
    ctx.say();
    const P = S.nice, pt = (v) => P.pt(v);
    const w = (S.opts = options(ctx, [{ id: 'ni-ce', text: '\\overline{\\mathrm{NI}} \\parallel \\overline{\\mathrm{CE}}', tex: true }, { id: 'ic-en', text: '\\overline{\\mathrm{IC}} \\parallel \\overline{\\mathrm{EN}}', tex: true },
      { id: 'both', text: 'Both pairs' }, { id: 'neither', text: 'Neither pair' }], { layout: ctx.narrow ? undefined : 'row' }));
    await ctx.play(group([fadeAnim(S.rows, 0.4), cam(ctx, NICE_SPEC(ctx, merge(topIns(ctx, 2), { bottom: w.inset().bottom })), { runTime: 0.7 })]));
    S.rows = null;
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ni-ce' });
    say(ctx, NG_SAY[g] || NG_SAY['ni-ce'], 'NI ∥ CE: NICE is a trapezoid.');
    await ctx.play(w.reveal('ni-ce'));
    S.rows = [topLine(ctx, 0, `${mAr('I')} + ${mAr('C')} = ${deg('84')} + ${deg('96')} = ${deg('180')}`)];
    await ctx.play(AnimGroup([Write(S.rows[0], { runTime: 0.8 }), segFlash(pt('I'), pt('C'), K.text, 1), S.niceArc.I.flash(), S.niceArc.C.flash()]));
    S.rows.push(topLine(ctx, 1, `${mAr('C')} + ${mAr('E')} = ${deg('96')} + ${deg('87')} = ${deg('183')}`, { color: K.muted }));
    await ctx.play(AnimGroup([Write(S.rows[1], { runTime: 0.8 }), segFlash(pt('C'), pt('E'), K.muted, 1)]));
    S.nicePar = [P.par('NI', 1, { color: K.gold }), P.par('EC', 1, { color: K.gold })];
    await ctx.play(AnimGroup(S.nicePar.map((m) => m.show())));
  });

  // ================================================================== your turn: trapezoid BEST
  const BEST_SPEC = (ctx, ins) => spec(WD.BEST_BOX, { topPx: 34, botPx: 34, ins, maxS: 70 });
  const EXPR = { B: '5(x - 4)', E: '4(x + 13)', S: '7(x - 10)' };
  // a label inside the angle at v, on its bisector, `px` screen pixels from the vertex but never more than 0.45 of the
  // shorter side there (a figure squeezed by a narrow stage keeps its labels inside their own corners); `dx` px to the right
  function angleLabel(ctx, P, v, tex, px, o = {}) {
    const at = () => {
      const ids = P.ids, i = ids.indexOf(v), V = P.pt(v), a = P.pt(ids[(i + 1) % ids.length]), b = P.pt(ids[(i + ids.length - 1) % ids.length]);
      const len = (q) => Math.hypot(q[0] - V[0], q[1] - V[1]) || 1;
      const u = (q) => { const d = len(q); return [(q[0] - V[0]) / d, (q[1] - V[1]) / d]; };
      const ua = u(a), ub = u(b), m = [ua[0] + ub[0], ua[1] + ub[1]], L = Math.hypot(m[0], m[1]) || 1;
      const s = ctx.scene.cam.s || 40, r = Math.min(px * ctx.uiScale / s, 0.45 * Math.min(len(a), len(b)));
      return [V[0] + m[0] / L * r + (o.dx || 0) * ctx.uiScale / s, V[1] + m[1] / L * r];
    };
    return new Label(tex, { at, size: ctx.narrow ? 14 : 16, color: K.text, z: 20 });
  }
  // On a phone the figure is too small to hold three expressions inside its corners: they go in a key, one row each,
  // above the figure (∡B = 5(x − 4)°, …), and the figure keeps only the arcs. KEY_ROWS is how many rows the key takes.
  const KEY_ROWS = (ctx) => (ctx.narrow ? 3 : 0);
  const exprLabels = (ctx, P) => {
    if (ctx.narrow) return { B: topLine(ctx, 0, `${mAr('B')} = ${deg(EXPR.B)}`), E: topLine(ctx, 1, `${mAr('E')} = ${deg(EXPR.E)}`), S: topLine(ctx, 2, `${mAr('S')} = ${deg(EXPR.S)}`) };
    return { B: angleLabel(ctx, P, 'B', deg(EXPR.B), 64, { dx: 8 }), E: angleLabel(ctx, P, 'E', deg(EXPR.E), 46), S: angleLabel(ctx, P, 'S', deg(EXPR.S), 70) };
  };
  const YT_SAY = {
    x18: 'Yes, x = 18. ∠E and ∠S lie along the leg ES, between the parallel bases, so they add up to 180°. Next: the algebra.',
    x25: 'x = 25 makes ∡B = ∡S, as if opposite angles were equal. That holds in a parallelogram, not a trapezoid. Next: why.',
    x72: 'x = 72 sets ∡B = ∡E, as if BEST were isosceles, and makes each 340°. ∠E and ∠S, along the leg ES, add to 180°: x = 18.',
  };
  beat('your-turn', {
    learn: 'Your turn. In trapezoid BEST, the bases are BE and TS; ∡B = 5(x − 4)°, ∡E = 4(x + 13)° and ∡S = 7(x − 10)°. Find x: tap a value below.',
    teach: 'Tap 18, 25 or 72 below.',
    ask: 'In trapezoid BEST the bases are BE and TS; ∡B = 5(x − 4)°, ∡E = 4(x + 13)°, ∡S = 7(x − 10)°. What is x?',
    answer: 'x = 18. ∠E and ∠S lie along the leg ES between the parallel bases, so 4(x + 13) + 7(x − 10) = 180; 4x + 52 + 7x − 70 = 180, 11x − 18 = 180, 11x = 198, x = 18.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.opts = options(ctx, [{ id: 'x18', text: '18' }, { id: 'x25', text: '25' }, { id: 'x72', text: '72' }], { layout: 'row', markWrong: true }));
    camNow(ctx, BEST_SPEC(ctx, merge(topIns(ctx, Math.max(1, KEY_ROWS(ctx))), { bottom: w.inset().bottom })));
    const P = (S.best = polyOf(ctx, WD.BEST));
    await ctx.play(P.show());
    S.bestPar = [P.par('BE', 1, { color: K.gold }), P.par('TS', 1, { color: K.gold })];
    await ctx.play(AnimGroup(S.bestPar.map((m) => m.show())));
    const ar = (v) => P.mark(v, { color: K.text, rpx: ctx.narrow ? 16 : 20, width: 2, label: '' });
    S.bestArc = { B: ar('B'), E: ar('E'), S: ar('S') };
    S.bestLab = exprLabels(ctx, P);
    await ctx.play(LaggedStart(['B', 'E', 'S'].map((v) => AnimGroup([S.bestArc[v].show(), Write(S.bestLab[v], { runTime: 0.6 })])), { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x18' });
    say(ctx, YT_SAY[g] || YT_SAY.x18, 'x = 18: ∡E + ∡S = 180°.');
    await ctx.play(w.reveal('x18'));
    const pt = (v) => P.pt(v);
    await ctx.play(AnimGroup([segFlash(pt('E'), pt('S'), K.text, 1.2), S.bestArc.E.flash(), S.bestArc.S.flash()]));
  });

  beat('your-turn-solve', {
    learn: 'Along leg ES, ∡E + ∡S = 180°. Put in the two expressions, multiply out the brackets, and combine like terms: 11x − 18 = 180.',
    teach: 'Substitute, multiply out, combine.',
    ask: 'How do we turn ∡E + ∡S = 180° into an equation in x?',
    answer: 'Substitute the expressions: 4(x + 13) + 7(x − 10) = 180. Multiply out: 4x + 52 + 7x − 70 = 180. Combine like terms: 11x − 18 = 180.',
  }, async (ctx) => {
    ctx.say();
    const k0 = KEY_ROWS(ctx);
    await ctx.play(group([S.opts.hide(), cam(ctx, BEST_SPEC(ctx, topIns(ctx, k0 + 1)), { runTime: 0.7 })]));
    S.opts = null;
    S.rows = [topLine(ctx, k0, `${mAr('E')} + ${mAr('S')} = 180`)];
    await ctx.play(Write(S.rows[0], { runTime: 0.7 }));
    // the two expressions fly in from the figure (from the key, on a phone) into their places
    const to = topLine(ctx, k0, `${EXPR.E} + ${EXPR.S} = 180`);
    await ctx.play(TransformMatchingTex(S.rows[0], to, { extra: [S.bestLab.E, S.bestLab.S], key: [[mAr('E'), null], [mAr('S'), null]], runTime: 1.5 }));
    S.rows[0] = to;
    // the working needs rows, so the figure shrinks: on a laptop its corner expressions, now in the equation, give way
    // first (a smaller figure has no room for them); on a phone the key above stays
    if (!ctx.narrow) await ctx.play(fadeAnim(Object.values(S.bestLab), 0.5));
    await ctx.play(cam(ctx, BEST_SPEC(ctx, topIns(ctx, k0 + 4)), { runTime: 0.7 }));
    S.rows.push(topLine(ctx, k0 + 1, '4x + 52 + 7x - 70 = 180'));
    await ctx.play(Write(S.rows[1], { runTime: 0.8 }));
    S.rows.push(topLine(ctx, k0 + 2, '11x - 18 = 180'));
    await ctx.play(Write(S.rows[2], { runTime: 0.7 }));
  });

  beat('your-turn-x', {
    learn: 'Add 18 to both sides, which keeps them equal: 11x = 198. Then divide both sides by 11: x = 18.',
    teach: 'Add 18, then divide by 11: x = 18.',
    ask: 'How do we finish solving 11x − 18 = 180?',
    answer: 'Add 18 to both sides: 11x = 198. Divide both sides by 11: x = 18.',
  }, async (ctx) => {
    ctx.say();
    const k0 = KEY_ROWS(ctx);
    // −18 leaves and 198 takes the place of 180
    const to = topLine(ctx, k0 + 2, '11x = 198');
    await ctx.play(TransformMatchingTex(S.rows[2], to, { key: [['- 18', null], ['180', null], [null, '198']], runTime: 1.3 }));
    S.rows[2] = to;
    S.rows.push(topLine(ctx, k0 + 3, 'x = 18'));
    await ctx.play(Write(S.rows[3], { runTime: 0.6 }));
  });

  beat('your-turn-angles', {
    learn: 'Put x = 18 into each expression: ∡B = 70°, ∡E = 124°, ∡S = 56°. And along leg TB, ∡T = 180° − 70° = 110°.',
    teach: '∡B = 70°, ∡E = 124°, ∡S = 56°, ∡T = 110°.',
    ask: 'With x = 18, what are the four angles of BEST?',
    answer: '∡B = 5(18 − 4) = 70°, ∡E = 4(18 + 13) = 124°, ∡S = 7(18 − 10) = 56°, and ∡T = 180° − 70° = 110°, since ∠T and ∠B lie along the leg TB. They add up to 360°.',
  }, async (ctx) => {
    ctx.say();
    const P = S.best, k0 = KEY_ROWS(ctx);
    // the working gives way (on a phone the key too: the figure's corners get their numbers below)
    await ctx.play(fadeAnim([S.rows.slice(0, 3), ctx.narrow ? Object.values(S.bestLab) : []], 0.4));
    S.rows = [S.rows[3]];
    // the new line sits just above x = 18, with no gap between them
    const r0 = topLine(ctx, k0 + 2, `${mAr('B')} = ${deg(EXPR.B)}`);
    await ctx.play(Write(r0, { runTime: 0.6 }));
    // 18 flies in from x = 18, in place of x
    const to = topLine(ctx, k0 + 2, `${mAr('B')} = ${deg('5(18 - 4)')} = ${deg('70')}`);
    await ctx.play(TransformMatchingTex(r0, to, { extra: [S.rows[0]], key: [['x', null]], runTime: 1.4 }));
    S.rows.unshift(to);
    // every corner gets its number; ∠T gets its arc
    const nums = { B: '70', E: '124', S: '56' };
    const anims = [];
    for (const v of ['B', 'E', 'S']) {
      const old = S.bestLab[v];
      S.bestLab[v] = angleLabel(ctx, P, v, deg(nums[v]), ctx.narrow ? 36 : 42);
      if (old.scene) anims.push(FadeOut(old, { runTime: 0.5 }));
      anims.push(Write(S.bestLab[v], { runTime: 0.6 }));
    }
    await ctx.play(AnimGroup(anims));
    S.bestArc.T = P.mark('T', { color: K.text, rpx: ctx.narrow ? 16 : 20, width: 2, label: '' });
    S.bestLab.T = angleLabel(ctx, P, 'T', deg('110'), ctx.narrow ? 36 : 42);
    await ctx.play(AnimGroup([segFlash(P.pt('T'), P.pt('B'), K.text, 1), S.bestArc.T.show(), Write(S.bestLab.T, { runTime: 0.6 })]));
  });

  // a gray dashed ray on line pq beyond q, starting `gapPx` past q so it clears the corner's name, and stopping at the box
  function rayBeyond(ctx, p, q, box, gapPx = 34) {
    const P0 = at0(p), Q0 = at0(q), L = Math.hypot(Q0[0] - P0[0], Q0[1] - P0[1]) || 1, u = [(Q0[0] - P0[0]) / L, (Q0[1] - P0[1]) / L];
    const g = gapPx * ctx.uiScale / (ctx.scene.cam.s || 40), start = [Q0[0] + u[0] * g, Q0[1] + u[1] * g];
    const ends = G.clipLine(P0, Q0, box) || [start, start];
    // the end of the clipped line that lies beyond q
    const far = ends.reduce((a, e) => ((e[0] - Q0[0]) * u[0] + (e[1] - Q0[1]) * u[1] > (a[0] - Q0[0]) * u[0] + (a[1] - Q0[1]) * u[1] ? e : a), start);
    return new PathMob([start, far], { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 });
  }
  beat('your-turn-why', {
    learn: 'x = 25 used a parallelogram’s rule, ∡B = ∡S. BEST isn’t a parallelogram, so the rule doesn’t apply: really ∡B = 70°, ∡S = 56°.',
    teach: 'Not a parallelogram: ∡B ≠ ∡S.',
    ask: 'Why is it wrong to set the opposite angles ∠B and ∠S equal?',
    answer: 'x = 25 assumes ∡B = ∡S, a rule of parallelograms (their opposite angles are equal). BEST is a trapezoid, never a parallelogram, so the rule does not apply: here ∡B = 70° and ∡S = 56°. Only the angles along a leg are tied: they add to 180°.',
  }, async (ctx) => {
    ctx.say();
    const P = S.best;
    await ctx.play(fadeAnim(S.rows, 0.4));
    S.rows = null;
    // the legs, extended beyond their corners (with a gap, so the names stay clear), stop below the line of text at the top:
    // they are not parallel, so BEST is not a parallelogram
    const vb = visBox(ctx, [-8, -6, 8, 6], topIns(ctx, 1));
    S.lines = [rayBeyond(ctx, P.pt('B'), P.pt('T'), vb), rayBeyond(ctx, P.pt('T'), P.pt('B'), vb), rayBeyond(ctx, P.pt('E'), P.pt('S'), vb), rayBeyond(ctx, P.pt('S'), P.pt('E'), vb)];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.8 }))));
    await ctx.play(AnimGroup([S.bestArc.B.flash(), S.bestArc.S.flash(), Indicate(S.bestLab.B, { scale: 1.3, runTime: 0.8 }), Indicate(S.bestLab.S, { scale: 1.3, runTime: 0.8 })]));
    S.rows = [topLine(ctx, 0, `${mAr('B')} = ${deg('70')} \\ne ${deg('56')} = ${mAr('S')}`)];
    await ctx.play(Write(S.rows[0], { runTime: 0.8 }));
  });

  // ================================================================== back to the puzzle
  const PIECE_ORDER = ['M', 'T', 'L', 'R'];
  const PIECE_COLOR = { M: K.gold, T: K.pink, L: K.teal, R: K.lav };
  // where each piece slides in from: below, above, the left, the right
  const PIECE_FROM = { M: [0, -1.4], T: [0, 1.4], L: [-1.6, 0], R: [1.6, 0] };
  const RES_SAY = {
    b: 'Yes: four smaller trapezoids, each a half-size copy of the whole: one upright, one upside down, two along the legs.',
    other: 'The answer: four smaller trapezoids, each a half-size copy of the whole: one upright, one upside down, two along the legs.',
  };
  beat('resolve', {
    learn: RES_SAY.b,
    teach: 'Four half-size copies of the trapezoid.',
    ask: 'How can the trapezoid be cut into four identical pieces?',
    answer: 'Into four smaller trapezoids, each a half-size copy of the whole (bases 4 and 2, legs 2): one upright in the middle, one upside down on top, and one along each leg.',
  }, async (ctx) => {
    await wipe(ctx);
    const pick = S.hook || 'b';
    say(ctx, pick === 'b' ? RES_SAY.b : RES_SAY.other, 'Four half-size copies of the trapezoid.');
    const H = (S.hookW = hookOptions(ctx));
    camNow(ctx, TRAP_SPEC(ctx, H.ins));
    S.trap = polyOf(ctx, WD.TRAP, { names: false });
    await ctx.play(S.trap.show({ runTime: 0.6 }));
    H.w.setDraft(pick);
    H.w.lock();
    await ctx.play(AnimGroup([H.w.show(), ...H.sketches.map((m) => FIG.showMini(m))]));
    await ctx.play(H.w.reveal('b'));
    S.pieces = {};
    for (const id of PIECE_ORDER) {
      const pts = WD.PIECES[id], d = PIECE_FROM[id];
      const m = (S.pieces[id] = FIG.piece(pts.map((p) => [p[0] + d[0], p[1] + d[1]]), PIECE_COLOR[id]));
      await ctx.play(AnimGroup([FadeIn(m, { runTime: 0.5 }), Transform(m, { pts }, { runTime: 0.9 })]));
    }
  });

  beat('resolve-why', {
    learn: 'Why a copy? The trapezoid is isosceles, with base angles 60° and 120°. Each piece has the same angles, with sides half as long.',
    teach: 'Same angles, half the size.',
    ask: 'Why is each piece an exact smaller copy of the trapezoid?',
    answer: 'The big trapezoid is isosceles with base angles 60° and 120° (bases 8 and 4, legs 4). Each piece has the same angles and sides half as long (bases 4 and 2, legs 2), so it is a half-size copy.',
  }, async (ctx) => {
    ctx.tint([['60°', K.teal], ['120°', K.lav]]);
    ctx.say();
    const H = S.hookW;
    await ctx.play(group([H.w.hide(), fadeAnim(H.sketches), cam(ctx, TRAP_SPEC(ctx, {}, { topPx: 30, botPx: 30 }), { runTime: 0.7 })]));
    S.hookW = null;
    // the middle piece lifts, doubles about the middle of the bottom edge, lands on the whole, and shrinks back
    const base = WD.PIECES.M, c = [0, WD.TRAP.A[1]];
    const ghost = new PathMob(base, { closed: true, stroke: K.gold, width: 3, z: 12, join: 'miter' });
    ctx.scene.add(ghost);
    await ctx.play(Transform(ghost, { pts: FIG.scalePts(base, c, 2) }, { runTime: 1.4 }));
    await ctx.play(pathFlash(S.trap.pts(), K.gold, true, 1));
    await ctx.play(Transform(ghost, { pts: base }, { runTime: 1.1 }));
    await ctx.play(FadeOut(ghost, { runTime: 0.4 }));
    // the angles: 60° at the long base's ends, 120° at the short base's, on the whole and on the middle piece
    const P = S.trap, sz = ctx.narrow ? 14 : 16, r = ctx.narrow ? 20 : 26;
    const big = (v, color, label) => P.mark(v, { color, rpx: r, width: 2.5, label, labelColor: color, size: sz, labelGap: 8 });
    const M = (S.mPoly = CH7.poly(ctx.scene, base.map((p, k) => ({ id: 'WXYZ'[k], p, name: '' })), polyOpts(ctx, { z: 6 })));
    const small = (v, color) => M.mark(v, { color, rpx: ctx.narrow ? 13 : 16, width: 2.5, label: '' });
    S.resArcs = [big('A', K.teal, deg('60')), big('B', K.teal, deg('60')), small('W', K.teal), small('X', K.teal)];
    await ctx.play(AnimGroup(S.resArcs.map((a) => a.show())));
    const more = [big('D', K.lav, ''), big('C', K.lav, ''), small('Z', K.lav), small('Y', K.lav)];
    S.resArcs.push(...more);
    // at D and C the bisector runs along a cut, so each 120° label sits outside the figure, above its corner and outward
    // (up and to the left of D, up and to the right of C), clear of the pieces and of the 60° labels
    const lab120 = (v) => new Label(deg('120'), { at: () => { const p = P.pt(v), k = (ctx.narrow ? 20 : 24) * ctx.uiScale / (ctx.scene.cam.s || 40), sx = v === 'D' ? -1 : 1; return [p[0] + sx * 0.8 * k, p[1] + 0.75 * k]; }, size: sz, color: K.lav, z: 20 });
    S.resLabs = [lab120('D'), lab120('C')];
    await ctx.play(AnimGroup([...more.map((a) => a.show()), ...S.resLabs.map((l) => Write(l, { runTime: 0.6 }))]));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A trapezoid’s two parallel sides are its bases; the other two are its legs.',
    'A trapezoid whose legs are equal is isosceles.',
    'The base angles of an isosceles trapezoid are equal (Isosceles Trapezoid Angles Theorem).',
    'Its diagonals are equal (Isosceles Trapezoid Diagonals Theorem).',
    'A trapezoid’s diagonals never bisect each other: a trapezoid is never a parallelogram.',
  ];
  const KEEP_ICONS = ['bases', 'legs', 'angles', 'diag', 'nobisect'];
  beat('takeaway', {
    learn: 'To keep: bases and legs; equal base angles and equal diagonals in an isosceles trapezoid; never a parallelogram.',
    teach: 'What to keep from this lesson.',
    ask: 'What are the main ideas of this lesson?',
    answer: 'A trapezoid’s parallel sides are its bases and the other two its legs; with equal legs it is isosceles. An isosceles trapezoid has equal base angles and equal diagonals, like a rectangle. A trapezoid’s diagonals never bisect each other, since it is never a parallelogram.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const rows = (S.keep = list(ctx, KEEP, (k, x, y, w) => FIG.mini(KEEP_ICONS[k], x, y, w)));
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FIG.showMini(r.slice(0, -1)), Write(r[r.length - 1], { runTime: 0.9 })])), { lagRatio: 0.5 }));
  });

  beat('teaser', {
    learn: 'Next: you want to see all of yourself in a wall mirror, head to feet. How tall must the mirror be? Does it matter how far back you stand?',
    teach: 'Next: midsegments.',
    ask: 'How tall must a wall mirror be for you to see all of yourself, and does your distance from it matter?',
    answer: 'Open; the next lesson, on the Midsegment Theorem, answers it.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, spec(WD.MIRROR_BOX, { maxS: 50 }));
    const m = (S.mirror = FIG.mirror(ctx));
    await ctx.play(AnimGroup([Create(m.floor, { runTime: 0.8 }), Create(m.wall, { runTime: 0.8 })]));
    await ctx.play(LaggedStart(m.you.map((x) => Create(x, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(Create(m.mirror, { runTime: 0.7 }));
    await ctx.play(LaggedStart(m.ghost.map((x) => FadeIn(x, { runTime: 0.5 })), { lagRatio: 0.2 }));
  });

  void Dot; void T; void Line; void tc;
  root.LESSON = { title: 'Trapezoids', beats };
})(window);
