// "Parallelograms": the opening quote, then the beats, written for someone meeting the topic for the first time: every side,
// angle and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (octopus) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the sides AB and DC (SL and ED in SLED), pink AD and BC, teal ∠1 = ∠2 and ∠A = ∠C (∠C = ∠R in
// CART), lavender ∠3 = ∠4, ∠5 = ∠6 and ∠B = ∠D (∠A = ∠T in CART), violet the diagonal AC (SA in STAG); DB and GT are white.
// The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, MoveAlong, Anim } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { tc, lerp, add } = FIG;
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

  // A caption (the learning-mode subtitle) must not wrap inside an equation ("AD =" at a line's end, "BC" on the next). The player splits a caption
  // into word spans at every space (non-breaking ones too), so here each =, +, − or ≅ that stands as a word is tied,
  // with the words on both sides of it, into one span that does not wrap. The word spans themselves are kept, so they
  // still fade in one by one.
  const OPS = new Set(['=', '+', '−', '≅']);
  function tieEquations(cap) {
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
    for (const id of ['caption']) {
      const el = document.getElementById(id);
      if (el) new MutationObserver(() => { for (const c of el.querySelectorAll('.cap:not([data-tied])')) { c.dataset.tied = '1'; tieEquations(c); } }).observe(el, { childList: true });
    }
  }
  if (typeof MutationObserver !== 'undefined' && root.document) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', watchCaptions); else watchCaptions();
  }
  const lw = (ctx) => (ctx.narrow ? 1.8 : 2);

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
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
  // A column of KaTeX lines (the working of a computation): at the right of a wide stage, at the top of a narrow one.
  function stack(ctx, texs) {
    const ui = ctx.uiScale, n = ctx.narrow;
    if (n) return { rows: texs.map((t, k) => topLine(ctx, k, t)), inset: topIns(ctx, texs.length) };
    const size = 20, w = Math.max(...texs.map((t) => W.measure(t, { tex: true, size: size * ui }).w));
    const right = ctx.size.w - ctx.insets.right - 16 * ui, x = right - w, h = lineH(ctx);
    const y0 = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2 - (texs.length * h) / 2;
    const rows = texs.map((t, k) => new Label(t, { space: 'hud', at: [x, y0 + (k + 0.5) * h], align: 'left', size, color: K.text, z: 30 }));
    return { rows, inset: { right: Math.ceil(w + 40 * ui) } };
  }
  // A card sizes its box from a measurement of its text that is kept for good: measured before the bold face has
  // loaded, the box comes out a line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['700', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Parallelogram Sides Angles Diagonals Property'))), wait]); } catch (e) { /* measure anyway */ }
  }

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const rm = (s) => `\\mathrm{${s}}`;
  const gd = (s) => tc(K.gold, s), pk = (s) => tc(K.pink, s), tl = (s) => tc(K.teal, s), lv = (s) => tc(K.lav, s), vi = (s) => tc(K.violet, s);
  const deg = (s) => `${s}^{\\circ}`;

  // a figure group: its points are c + k * rel, so the whole group can move and shrink together
  const grp = (c, k = 1) => ({ c: c.slice(), k });
  const at = (g, rel) => () => [g.c[0] + g.k * rel[0], g.c[1] + g.k * rel[1]];
  const polyOpts = (ctx, o = {}) => Object.assign({ width: lw(ctx), size: ctx.narrow ? 16 : 19, nameGap: ctx.narrow ? 10 : 14 }, o);
  const polyOf = (ctx, map, o = {}) => CH7.poly(ctx.scene, Object.keys(map).map((id) => ({ id, p: map[id], name: o.names === false ? '' : id })), polyOpts(ctx, o.poly));
  // an angle mark (one arc, or two for the second pair) at a vertex of P: `v` is a vertex (its interior angle) or [v, a, b]
  function amark(ctx, P, v, color, n = 1, label = '', o = {}) {
    const r = o.rpx || (ctx.narrow ? 20 : 26);
    const opt = (rpx, lab) => Object.assign({ color, rpx, width: 2.5, label: lab, labelColor: o.labelColor || color, size: ctx.narrow ? 14 : 16, labelGap: o.labelGap ?? 4, fill: o.fill ?? 0 }, o.arc || {});
    const mk = (rpx, lab) => (Array.isArray(v) ? P.markAt(v[0], v[1], v[2], opt(rpx, lab)) : P.mark(v, opt(rpx, lab)));
    const arcs = n === 2 ? [mk(r - 3, ''), mk(r + 3, label)] : [mk(r, label)];
    return {
      arcs, mobs: arcs,
      show: () => AnimGroup(arcs.map((a) => a.show())),
      hide: () => AnimGroup(arcs.map((a) => a.hide())),
      flash: () => AnimGroup(arcs.map((a) => a.flash())),
      set: (s) => { for (const a of arcs) a.set(s); },
      setLabel: (lab) => arcs[arcs.length - 1].set({ label: lab }),
    };
  }
  // a gray dashed line along p→q, clipped to a box (a side stretched into a whole line)
  const dashed = (p, q, box, o = {}) => { const s = G.clipLine(p, q, box); return s ? Line(s[0], s[1], { stroke: o.color || K.muted, width: 1.5, dash: '6 5', z: 4 }) : null; };

  // ---- a numbered list on a clear stage (the takeaway)
  function list(ctx, items, head) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 760 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * ui;
    const availH = ctx.size.h - i.top - i.bottom - 16 * ui;
    let size = n ? 15 : 18, hs, gap, total, hh;
    for (;;) {
      hh = head ? W.measure(head, { size: (size + 1) * ui, width }).h + 10 * ui : 0;
      hs = items.map((s) => W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25);
      gap = (n ? 8 : 11) * ui;
      total = hh + hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
      if (total <= availH || size <= 12) break;
      size -= 0.5;
    }
    let y = Math.max(i.top + 8 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const out = [];
    if (head) { out.push([Text(head, { space: 'hud', at: [left, y], align: 'left', valign: 'top', width, size: size + 1, color: K.muted, z: 30 })]); y += hh; }
    items.forEach((s, k) => {
      out.push([
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 1, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: width - numW, size, color: K.text, z: 30 }),
      ]);
      y += hs[k] + gap;
    });
    return out;
  }

  // ================================================================== the octopus and its three cards
  const OCT = (ctx) => WD.OCT[ctx.narrow ? 'narrow' : 'wide'];
  const IDS3 = ['A', 'B', 'C'];
  // three cards, each a group: a gray frame, its shape (white) and its letter below
  function makeCards(ctx, centers, k = 1) {
    const out = {}, ui = ctx.uiScale, [cw, chh] = WD.CARD;
    IDS3.forEach((id, i) => {
      const g = grp(centers[i], k);
      const st = { t: 0, to: null };
      const rect = [[-cw / 2, -chh / 2], [cw / 2, -chh / 2], [cw / 2, chh / 2], [-cw / 2, chh / 2]];
      const frame = FIG.live(() => rect.map((p) => at(g, p)()), { stroke: K.muted, width: 1.5, z: 4 });
      const base = () => WD.OCTO[id].map((p) => at(g, p)());
      const shape = FIG.live(() => (st.to ? base().map((p, j) => FIG.lerpPt(p, st.to[j], st.t)) : base()), { stroke: K.text, width: lw(ctx), z: 6 });
      const letter = new Label(rm(id), { at: () => [g.c[0], g.c[1] - (chh / 2) * g.k], valign: 'top', dy: 8 * ui, size: ctx.narrow ? 16 : 18, color: K.text, z: 20 });
      out[id] = { id, g, st, rect, frame, shape, letter, mobs: [frame, shape, letter] };
    });
    return out;
  }
  const showCards = (cards) => LaggedStart(IDS3.map((id) => { const c = cards[id]; return Succession([AnimGroup([Create(c.frame, { runTime: 0.6 }), Write(c.letter, { runTime: 0.5 })]), Create(c.shape, { runTime: 0.8 })]); }), { lagRatio: 0.35 });
  const octSpec = (ctx, ins, low) => { const b = OCT(ctx).box; return spec([b[0], low ? -4.6 : b[1], b[2], b[3]], { botPx: low ? 30 : 12, ins, maxS: 60 }); };

  beat('octopus', {
    learn: 'Scientists have tested which shapes an octopus can tell apart. Some pairs of shapes it treats as alike, others as different. Here are three shapes.',
    teach: 'An octopus and three shapes, A, B and C.',
    ask: 'What did the experiments with octopuses test?',
    answer: 'Which shapes an octopus can tell apart: some shapes it treats as alike, others as different.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    const L = OCT(ctx);
    camNow(ctx, octSpec(ctx));
    const o = (S.oct = FIG.octopus(ctx, L.oct, L.k));
    await ctx.play(o.show());
    S.cards = makeCards(ctx, L.cards);
    await ctx.play(showCards(S.cards));
  });

  const OCTO_ITEMS = IDS3.map((id) => ({ id: id.toLowerCase(), text: id }));
  const OCTO_SAY = {
    b: 'Yes, B. In the experiments the octopus treated A and C alike and B as different: an octopus’s eyes sort shapes in their own way.',
    c: 'Counting sides, C is the odd one: six sides and a dent. But the octopus’s eyes work differently: to it, A and C looked alike, B different.',
    a: 'In the experiments the octopus treated A and C alike, and B as the odd one out. Its eyes sort shapes differently from ours.',
  };
  beat('octo-guess', {
    learn: 'To the octopus, two of these look alike and one looks different. Which one looks different to it? Tap A, B or C in the boxes below.',
    teach: 'Tap A, B or C in the boxes below.',
    ask: 'Two of the three shapes look alike to an octopus and one looks different. Which one looks different?',
    answer: 'B. In the experiments the octopus treated A and C alike and B as different: its eyes sort shapes in their own way. Counting sides would single out C, the only six-sided shape.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, OCTO_ITEMS, { layout: 'row' }));
    await ctx.play(cam(ctx, octSpec(ctx, { bottom: w.inset().bottom }), { runTime: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'b' });
    say(ctx, OCTO_SAY[g] || OCTO_SAY.b, 'To the octopus, B is the odd one.');
    await ctx.play(w.reveal('b'));
    // B steps aside to the end of the row and C moves next to A; B gets a blue frame, A and C a bracket
    const L = OCT(ctx), cd = S.cards;
    await ctx.play(AnimGroup([tweenTo(cd.B.g, { c: L.cards[2] }, 1), tweenTo(cd.C.g, { c: L.cards[1] }, 1), cam(ctx, octSpec(ctx, { bottom: w.inset().bottom }, true), { runTime: 1 })]));
    const m = 0.16, [cw, chh] = WD.CARD;
    S.bFrame = FIG.live(() => [[-cw / 2 - m, -chh / 2 - m], [cw / 2 + m, -chh / 2 - m], [cw / 2 + m, chh / 2 + m], [-cw / 2 - m, chh / 2 + m]].map((p) => at(cd.B.g, p)()), { stroke: K.truth, width: 2.5, z: 5 });
    const y = L.cards[0][1] - chh / 2 - 1.05, x0 = L.cards[0][0] - cw / 2, x1 = L.cards[1][0] + cw / 2;
    const br = new PathMob([[x0, y + 0.2], [x0, y], [x1, y], [x1, y + 0.2]], { stroke: K.muted, width: 1.5, z: 6 });
    const word = Text('alike to the octopus', { at: [(x0 + x1) / 2, y], valign: 'top', dy: 6 * ctx.uiScale, size: ctx.narrow ? 13 : 16, color: K.muted, z: 20 });
    S.bracket = [br, word];
    await ctx.play(AnimGroup([Create(S.bFrame, { runTime: 0.7 }), Create(br, { runTime: 0.7 }), Write(word, { runTime: 0.7 })]));
  });

  beat('surprise', {
    learn: 'A surprise: in geometry, A and B are the most alike. Give B a quarter turn and it fits on A: both are parallelograms. C is a dented hexagon.',
    teach: 'A and B: the same parallelogram, turned.',
    ask: 'Why is the octopus’s answer surprising?',
    answer: 'A and B are the most alike: B is A turned a quarter turn, and both are parallelograms. C is a concave (dented) hexagon.',
  }, async (ctx) => {
    ctx.say();
    const L = OCT(ctx), cd = S.cards;
    await ctx.play(group([S.opts.hide(), fadeAnim([S.bFrame, S.bracket], 0.5)]));
    S.opts = null;
    await ctx.play(AnimGroup([tweenTo(cd.B.g, { c: L.cards[1] }, 1), tweenTo(cd.C.g, { c: L.cards[2] }, 1), cam(ctx, octSpec(ctx), { runTime: 1 })]));
    // a copy of B turns a quarter turn clockwise, then slides onto A and fits it exactly
    const cp = { deg: 0, c: L.cards[1].slice() };
    const copy = FIG.live(() => WD.OCTO.B.map((p) => add(FIG.rot(p, cp.deg), cp.c)), { stroke: K.text, width: lw(ctx) + 1, z: 8 });
    ctx.scene.add(copy);
    await ctx.play(tweenTo(cp, { deg: -90 }, 1));
    await ctx.play(tweenTo(cp, { c: L.cards[0] }, 1.1));
    await ctx.play(pathFlash(cd.A.shape.pts, K.text, true, 1));
    await ctx.play(FadeOut(copy, { runTime: 0.5 }));
    // C is the odd one in geometry: it dims
    await ctx.play(AnimGroup([Transform([cd.C.frame, cd.C.shape], { stroke: '#555555' }, { runTime: 0.7 }), Transform(cd.C.letter, { color: '#777777' }, { runTime: 0.7 })]));
  });

  // ================================================================== ▱ABCD
  // the drag beats frame the whole box a corner may reach; every other beat frames ▱ABCD itself, larger
  const ABCD_SPEC = (ctx, ins, roomy = false) => spec(roomy ? WD.ABCD_BOX : WD.ABCD_TIGHT, { topPx: 26, botPx: 26, ins, maxS: 70 });
  const E0 = [0.2, 0.1]; // where the grown shape A is centered: ▱ABCD's center
  beat('what-share', {
    learn: 'By definition, a parallelogram has both pairs of opposite sides parallel. What else must every parallelogram have? Let’s find out.',
    teach: 'What else must every parallelogram have?',
    ask: 'What does every parallelogram have by definition, and what is the lesson’s question?',
    answer: 'By definition both pairs of opposite sides are parallel. The question: what else must every parallelogram have?',
  }, async (ctx) => {
    ctx.say();
    const cd = S.cards;
    await ctx.play(FadeOut(live(S.oct.mobs, cd.B.mobs, cd.C.mobs, cd.A.frame, cd.A.letter), { runTime: 0.7 }));
    await ctx.play(AnimGroup([tweenTo(cd.A.g, { c: E0, k: 2.6 }, 1.3), cam(ctx, ABCD_SPEC(ctx), { runTime: 1.3 })]));
  });

  const PAR = (ctx, P) => [P.par('AB', 1, { color: K.gold }), P.par('DC', 1, { color: K.gold }), P.par('AD', 2, { color: K.pink }), P.par('BC', 2, { color: K.pink })];
  const newShape = (ctx) => CH7.shape(ctx.scene, WD.ABCD, { mode: 'parallelogram', bounds: WD.BOUNDS, minSide: 1.5, minAngle: 25, poly: polyOpts(ctx) });
  beat('abcd', {
    learn: 'Here is parallelogram ABCD. Matching arrowheads show that AB ∥ DC and AD ∥ BC; the symbol “∥” means “is parallel to.”',
    teach: 'Parallelogram ABCD: AB ∥ DC, AD ∥ BC.',
    ask: 'Which sides of parallelogram ABCD are parallel, and how does the figure show it?',
    answer: 'AB ∥ DC (one arrowhead each) and AD ∥ BC (two arrowheads each). “∥” means “is parallel to.”',
  }, async (ctx) => {
    ctx.say();
    camNow(ctx, ABCD_SPEC(ctx));
    const A = S.cards.A;
    const sh = (S.sh = newShape(ctx));
    // the grown shape A bends into ▱ABCD, then the polygon takes its place
    A.st.to = ['A', 'B', 'C', 'D'].map((v) => WD.ABCD[v]);
    await ctx.play(tweenTo(A.st, { t: 1 }, 1.1));
    ctx.scene.remove(A.shape);
    const P = sh.poly;
    ctx.scene.add(...['AB', 'BC', 'CD', 'DA'].map((k) => P.side(k).line));
    await ctx.play(LaggedStart(['A', 'B', 'C', 'D'].map((v) => Write(P._vertex(v).nameMob, { runTime: 0.5 })), { lagRatio: 0.4 }));
    S.par = PAR(ctx, P);
    await ctx.play(AnimGroup([S.par[0].show(), S.par[1].show()]));
    await ctx.play(AnimGroup([S.par[2].show(), S.par[3].show()]));
  });

  beat('symbol', {
    learn: 'To save writing, “▱ABCD” means “parallelogram ABCD.” The little symbol ▱ is itself a parallelogram.',
    teach: '▱ABCD means parallelogram ABCD.',
    ask: 'What does ▱ABCD mean?',
    answer: 'Parallelogram ABCD; the symbol ▱ is a small parallelogram.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale;
    S.sym = Text('▱ABCD', { space: 'hud', at: [centerX(ctx), ctx.insets.top + 6 + 0.5 * lineH(ctx)], size: ctx.narrow ? 22 : 26, color: K.text, z: 30 });
    await ctx.play(AnimGroup([cam(ctx, ABCD_SPEC(ctx, topIns(ctx, 1)), { runTime: 0.7 }), Write(S.sym, { runTime: 0.8 })]));
    await ctx.play(Indicate(S.sym, { scale: 1.2, runTime: 0.8 }));
    void ui;
  });

  // ---- sides-guess
  const SIDES_ITEMS = [{ id: 'always', text: 'Always' }, { id: 'some', text: 'Sometimes' }, { id: 'never', text: 'Never' }];
  const SIDES_SAY = {
    always: 'Yes, always: AB = DC, and AD = BC too. Next, reshape the parallelogram and watch the four lengths.',
    some: 'It’s always, in every parallelogram: AB = DC, and AD = BC too. Next, reshape it and watch the lengths stay matched.',
    never: 'They are equal, in every parallelogram: AB = DC, and AD = BC too. Next, reshape it and watch the lengths stay matched.',
  };
  const TICKS = (ctx, P) => [P.ticks('AB', 1, { color: K.gold, at: 0.28 }), P.ticks('DC', 1, { color: K.gold, at: 0.28 }), P.ticks('AD', 2, { color: K.pink, at: 0.28 }), P.ticks('BC', 2, { color: K.pink, at: 0.28 })];
  beat('sides-guess', {
    learn: 'Opposite sides AB and DC are parallel. Are they also equal in length? Tap Always, Sometimes or Never in the boxes below.',
    teach: 'Tap Always, Sometimes or Never.',
    ask: 'In a parallelogram, are the opposite sides AB and DC equal in length always, sometimes or never?',
    answer: 'Always: AB = DC, and AD = BC as well.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, SIDES_ITEMS, ctx.narrow ? {} : { layout: 'row' }));
    await ctx.play(AnimGroup([FadeOut(S.sym, { runTime: 0.5 }), cam(ctx, ABCD_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 })]));
    const glow = [P.side('AB').line, P.side('CD').line];
    await ctx.play(Transform(glow, { stroke: K.gold, width: 3.5 }, { runTime: 0.6 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'always' });
    say(ctx, SIDES_SAY[g] || SIDES_SAY.always, 'Opposite sides: equal.');
    await ctx.play(w.reveal('always'));
    S.ticks = TICKS(ctx, P);
    await ctx.play(AnimGroup([Transform(glow, { stroke: K.text, width: lw(ctx) }, { runTime: 0.5 }), S.ticks[0].show(), S.ticks[1].show()]));
    await ctx.play(AnimGroup([S.ticks[2].show(), S.ticks[3].show()]));
  });

  // ---- sides-drag: the first explore
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const lenRow = (sh, a, b, color) => ({ id: a + b, label: rm(a + b), value: () => sh.poly.length(a, b), color });
  function explore(ctx, sh, after, afterTeach) {
    const count = () => `corners moved: ${Math.min(2, sh.moved())} of 2`;
    S.counter = T(count(), counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    S.counter.addUpdater((m) => { m.setContent(count()); });
    let told = false;
    sh.on(() => {
      ctx.store.state = sh.draft;
      if (!told && sh.moved() >= 2) { told = true; say(ctx, after, afterTeach); }
      ctx.poke();
    });
  }
  async function runExplore(ctx, sh) {
    for (const Hd of sh.handles) ctx.scene.add(Hd.hit, Hd.ring);
    await ctx.play(AnimGroup([FadeIn(S.counter, { runTime: 0.5 }), ...sh.handles.map((Hd) => FadeIn(Hd.dot, { runTime: 0.5 }))]));
    if (ctx.rebuilding) { if (ctx.store.state) sh.setDraft(ctx.store.state); sh.lock(); return; }
    await ctx.explore({ done: () => sh.moved() >= 2, progress: () => sh.moved() });
    sh.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  beat('sides-drag', {
    learn: 'Drag the white dots at B and D to reshape ▱ABCD; C follows, so both pairs of sides stay parallel. Watch the four lengths in the readout.',
    teach: 'Drag the white dots at B and D.',
    ask: 'What happens to the four side lengths as the parallelogram changes shape?',
    answer: 'They change, but AB and DC always read the same, and so do AD and BC.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const R = (S.read = CH7.readout(ctx.scene, [lenRow(sh, 'A', 'B', K.gold), lenRow(sh, 'D', 'C', K.gold), lenRow(sh, 'A', 'D', K.pink), lenRow(sh, 'B', 'C', K.pink)]));
    explore(ctx, sh, 'Every shape you made kept AB = DC and AD = BC.', 'Opposite sides stay equal.');
    await ctx.play(AnimGroup([R.show(), cam(ctx, ABCD_SPEC(ctx, merge(R.inset(), counterIns(ctx)), true), { runTime: 0.7 })]));
    await runExplore(ctx, sh);
  });

  // ---- confess
  beat('confess', {
    learn: 'I have to confess: dragging only checks the shapes we happen to make, with rounded readings. It suggests the rule; it doesn’t prove it.',
    teach: 'Measuring is not proving.',
    ask: 'Does dragging and measuring prove that opposite sides are equal?',
    answer: 'No. It only checks the shapes we happened to make, with rounded readings. It suggests the rule; a proof must cover every parallelogram.',
  }, async (ctx) => {
    ctx.say();
    const A = WD.ABCD.A;
    S.ghosts = WD.GHOSTS.map((gh) => new PathMob([A, gh.B, add(gh.B, [gh.D[0] - A[0], gh.D[1] - A[1]]), gh.D], { closed: true, stroke: K.muted, width: 1.5, z: 3, join: 'miter', style: { opacity: 0.55 } }));
    S.ghostQ = new Label('?', { at: [-4.1, 2.35], size: ctx.narrow ? 30 : 38, color: K.muted, z: 20 });
    await ctx.play(FadeOut(live(S.counter), { runTime: 0.4 }));
    await ctx.play(LaggedStart(S.ghosts.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.3 }));
    await ctx.play(Write(S.ghostQ, { runTime: 0.6 }));
  });

  // ================================================================== the proof of the Sides Property
  // the sides stretched into lines run to the edge of the picture (a phone's picture is narrower); the steep sides AD and
  // BC need height to read as long lines, so the beats that stretch them frame the whole box (LINES_SPEC)
  const LINE_BOX = (ctx) => (ctx.narrow ? [-3.9, -3.3, 4.3, 3.3] : [-4.9, -3.3, 5.1, 3.3]);
  const LINES_SPEC = (ctx, ins) => spec(ctx.narrow ? [-3.9, -3.3, 4.3, 3.3] : [-3.8, -3.3, 4.1, 3.3], { topPx: 4, botPx: 4, ins, maxS: 70 });
  beat('diagonal-db', {
    learn: 'A proof covers every parallelogram at once. Start by drawing diagonal DB: it cuts ▱ABCD into two triangles, △DCB and △BAD.',
    teach: 'DB makes △DCB and △BAD.',
    ask: 'Which two triangles does diagonal DB make?',
    answer: '△DCB (above DB) and △BAD (below it).',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    // the side ticks go too: the proof must not start from what it sets out to show
    await ctx.play(AnimGroup([S.read.hide(), FadeOut(live(S.ghosts, S.ghostQ), { runTime: 0.5 }), ...S.ticks.map((t) => t.hide())]));
    await ctx.play(AnimGroup([sh.reset({ runTime: 1 }), cam(ctx, ABCD_SPEC(ctx, topIns(ctx, 2)), { runTime: 1 })]));
    S.db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(Create(S.db.line, { runTime: 0.9 }));
    const s1 = P.shade('DCB', { color: K.text, opacity: 0.13 }), s2 = P.shade('BAD', { color: K.text, opacity: 0.13 });
    await ctx.play(s1.show());
    await ctx.play(AnimGroup([s1.hide(), s2.show()]));
    await ctx.play(s2.hide());
  });

  beat('alt-lines', {
    learn: 'Stretch DC and AB into long lines: they’re parallel. Diagonal DB cuts across both, so it is a *transversal*, a line crossing two others.',
    teach: 'DB crosses parallels DC and AB.',
    ask: 'What is a transversal? Which lines does DB cross?',
    answer: 'A line that crosses two other lines. DB crosses the parallel lines DC and AB.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    S.lines = [dashed(P.pt('D'), P.pt('C'), LINE_BOX(ctx)), dashed(P.pt('A'), P.pt('B'), LINE_BOX(ctx))];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.9 }))));
    S.db.set({ width: 3.5 });
    await ctx.play(segFlash(P.pt('D'), P.pt('B'), K.text, 0.9));
  });

  const ANG = { 1: ['D', 'C', 'B'], 2: ['B', 'A', 'D'], 3: ['D', 'A', 'B'], 4: ['B', 'C', 'D'], 5: ['C', 'D', 'A'], 6: ['A', 'B', 'C'] };
  beat('alt-1', {
    learn: '∠1 and ∠2 are *alternate interior angles*: between the parallels, one on each side of DB. Alternate Interior Angles Property: ∡1 = ∡2.',
    teach: '∡1 = ∡2: alternate interior angles.',
    ask: 'Why is ∡1 = ∡2?',
    answer: 'DB crosses the parallel lines DC and AB; ∠1 and ∠2 are alternate interior angles, so they are equal (Alternate Interior Angles Property).',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    S.ang = {};
    S.ang[1] = amark(ctx, P, ANG[1], K.teal, 1, '1');
    S.ang[2] = amark(ctx, P, ANG[2], K.teal, 1, '2');
    await ctx.play(LaggedStart([S.ang[1].show(), S.ang[2].show()], { lagRatio: 0.5 }));
    await ctx.play(pathFlash([P.pt('C'), P.pt('D'), P.pt('B'), P.pt('A')], K.teal, false, 1.4));
    S.rows = [topLine(ctx, 0, `${tl(mA('1'))} = ${tl(mA('2'))}`)];
    await ctx.play(Write(S.rows[0], { runTime: 0.7 }));
  });

  beat('alt-2', {
    learn: 'DB also crosses the other pair of parallel sides, AD and BC. That makes a second pair of alternate interior angles, so ∡3 = ∡4.',
    teach: '∡3 = ∡4: alternate interior angles.',
    ask: 'Why is ∡3 = ∡4?',
    answer: 'DB also crosses the parallel lines AD and BC; ∠3 and ∠4 are alternate interior angles, so they are equal.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([fadeAnim(S.lines, 0.5), cam(ctx, LINES_SPEC(ctx, topIns(ctx, 2)), { runTime: 0.8 })]));
    S.lines = [dashed(P.pt('A'), P.pt('D'), LINE_BOX(ctx)), dashed(P.pt('B'), P.pt('C'), LINE_BOX(ctx))];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.9 }))));
    S.ang[3] = amark(ctx, P, ANG[3], K.lav, 2, '3', { rpx: ctx.narrow ? 24 : 30 });
    S.ang[4] = amark(ctx, P, ANG[4], K.lav, 2, '4', { rpx: ctx.narrow ? 24 : 30 });
    await ctx.play(LaggedStart([S.ang[3].show(), S.ang[4].show()], { lagRatio: 0.5 }));
    await ctx.play(pathFlash([P.pt('A'), P.pt('D'), P.pt('B'), P.pt('C')], K.lav, false, 1.4));
    const r = topLine(ctx, 0, `${tl(mA('1'))} = ${tl(mA('2'))},\\quad ${lv(mA('3'))} = ${lv(mA('4'))}`);
    await ctx.play(AnimGroup([FadeOut(S.rows, { runTime: 0.4 }), Write(r, { runTime: 0.8 })]));
    S.rows = [r];
  });

  const ASA_ROW = `${tl(mA('1'))} = ${tl(mA('2'))},\\quad \\mathrm{DB} = \\mathrm{DB},\\quad ${lv(mA('4'))} = ${lv(mA('3'))}`;
  beat('asa-parts', {
    learn: 'Compare △DCB and △BAD: ∡1 = ∡2 and ∡4 = ∡3. And side DB, which lies between those angles, belongs to both triangles.',
    teach: 'Two angles and the side between them.',
    ask: 'Which parts of △DCB and △BAD are known to be equal?',
    answer: '∡1 = ∡2, ∡4 = ∡3, and DB = DB: the side between those angles is shared by both triangles.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([fadeAnim(S.lines, 0.5), cam(ctx, ABCD_SPEC(ctx, topIns(ctx, 2)), { runTime: 0.8 })]));
    S.lines = null;
    const r = topLine(ctx, 0, ASA_ROW);
    await ctx.play(AnimGroup([FadeOut(S.rows, { runTime: 0.4 }), Write(r, { runTime: 1 })]));
    S.rows = [r];
    const s1 = P.shade('DCB', { color: K.text, opacity: 0.13 }), s2 = P.shade('BAD', { color: K.text, opacity: 0.13 });
    await ctx.play(AnimGroup([s1.show(), S.ang[1].flash(), S.ang[4].flash()]));
    await ctx.play(AnimGroup([s1.hide(), s2.show(), S.ang[2].flash(), S.ang[3].flash()]));
    await ctx.play(s2.hide());
    await ctx.play(segFlash(P.pt('D'), P.pt('B'), K.text, 0.9));
  });

  // a filled copy of a triangle turns half a turn about a point and lands on the other triangle, then turns back and fades
  async function halfTurn(ctx, pts, about) {
    const st = { deg: 0 };
    const tri = FIG.live(() => pts.map((p) => FIG.rot(p, st.deg, about)), { stroke: K.text, width: 2.5, z: 9, style: { fill: K.text, fillOpacity: 0.2 } });
    await ctx.play(FadeIn(tri, { runTime: 0.4 }));
    await ctx.play(tweenTo(st, { deg: 180 }, 1.4));
    await ctx.wait(0.5);
    await ctx.play(tweenTo(st, { deg: 0 }, 1.0));
    await ctx.play(FadeOut(tri, { runTime: 0.4 }));
  }
  beat('asa', {
    learn: 'By A.S.A., two angles and the side between them make the triangles *congruent* (≅): exact copies. Half a turn puts △BAD on △DCB.',
    teach: '△DCB ≅ △BAD by A.S.A.',
    ask: 'Why are △DCB and △BAD congruent?',
    answer: 'By A.S.A.: two angles (∡1 = ∡2, ∡4 = ∡3) and the side between them (DB, shared) match. Turned half a turn about the middle of DB, △BAD lands exactly on △DCB.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    S.rows.push(topLine(ctx, 1, '\\triangle \\mathrm{DCB} \\cong \\triangle \\mathrm{BAD}'));
    await ctx.play(Write(S.rows[1], { runTime: 0.8 }));
    const mid = FIG.lerpPt(P.pt('D'), P.pt('B'), 0.5);
    await halfTurn(ctx, [P.pt('B'), P.pt('A'), P.pt('D')], mid);
  });

  const CARD_SIDES = { name: 'Parallelogram Sides Property', text: 'The opposite sides of a parallelogram are equal.' };
  const CARD_ANGLES = { name: 'Parallelogram Angles Property', text: 'The opposite angles of a parallelogram are equal, and its consecutive angles are supplementary.' };
  const CARD_DIAG = { name: 'Parallelogram Diagonals Property', text: 'The diagonals of a parallelogram bisect each other.' };
  async function showCard(ctx, c, specFn) {
    await cardFonts();
    const C = (S.card = CH7.card(ctx.scene, c));
    await ctx.play(cam(ctx, specFn(C.inset()), { runTime: 0.8 }));
    await ctx.play(C.show());
    return C;
  }
  beat('sides-thm', {
    learn: 'Corresponding parts of congruent triangles are equal, so DC = AB and AD = BC. This is the *Parallelogram Sides Property*.',
    teach: 'Parallelogram Sides Property.',
    ask: 'What does the Parallelogram Sides Property say, and why is it true?',
    answer: 'The opposite sides of a parallelogram are equal. △DCB ≅ △BAD, and corresponding parts of congruent triangles are equal, so DC = AB and AD = BC.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(AnimGroup([FadeOut(live(S.rows), { runTime: 0.5 }), ...[1, 2, 3, 4].map((k) => S.ang[k].hide())]));
    S.rows = null;
    await ctx.play(AnimGroup([segFlash(P.pt('D'), P.pt('C'), K.gold, 0.8), segFlash(P.pt('A'), P.pt('B'), K.gold, 0.8), S.ticks[0].show(), S.ticks[1].show()]));
    await ctx.play(AnimGroup([segFlash(P.pt('A'), P.pt('D'), K.pink, 0.8), segFlash(P.pt('B'), P.pt('C'), K.pink, 0.8), S.ticks[2].show(), S.ticks[3].show()]));
    await showCard(ctx, CARD_SIDES, (ins) => ABCD_SPEC(ctx, ins));
  });

  // ================================================================== the angles
  const CONSEC_ITEMS = [{ id: 'd90', text: '90°' }, { id: 'd180', text: '180°' }, { id: 'd360', text: '360°' }];
  const CONSEC_SAY = {
    d180: 'Yes, 180°. AB and DC are parallel, and AD crosses them: ∠A and ∠D are interior angles on the same side of AD.',
    d360: '360° is the total of all four angles. ∠A and ∠D are just two of them: interior angles on the same side of AD, adding up to 180°.',
    d90: '90° is one right angle. ∠A and ∠D are interior angles on the same side of AD, between parallel lines: together they make 180°.',
  };
  const plainArc = (ctx, P, v, label = '') => amark(ctx, P, v, K.muted, 1, label, { rpx: ctx.narrow ? 22 : 28, labelColor: K.muted });
  beat('consec-guess', {
    learn: 'Now the angles. ∠A and ∠D sit at the two ends of side AD. What must ∡A + ∡D be? Tap 90°, 180° or 360° in the boxes below.',
    teach: 'Tap 90°, 180° or 360° below.',
    ask: 'In ▱ABCD, what is ∡A + ∡D?',
    answer: '180°: AB ∥ DC and AD crosses them, so ∠A and ∠D are interior angles on the same side of the transversal AD.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, CONSEC_ITEMS, { layout: 'row' }));
    await ctx.play(AnimGroup([S.card.hide(), FadeOut(live(S.db.line), { runTime: 0.5 }), cam(ctx, ABCD_SPEC(ctx, merge(topIns(ctx, 1), { bottom: w.inset().bottom })), { runTime: 0.8 })]));
    S.card = null;
    const ad = P.side('AD').line;
    await ctx.play(Transform(ad, { width: 3.5 }, { runTime: 0.5 }));
    S.arc = { A: plainArc(ctx, P, 'A', '?'), D: plainArc(ctx, P, 'D', '?') };
    await ctx.play(AnimGroup([S.arc.A.show(), S.arc.D.show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd180' });
    say(ctx, CONSEC_SAY[g] || CONSEC_SAY.d180, '∡A + ∡D = 180°.');
    await ctx.play(w.reveal('d180'));
    for (const v of ['A', 'D']) { S.arc[v].set({ color: K.text, labelColor: K.text }); S.arc[v].setLabel(''); }
    S.lines = [dashed(P.pt('A'), P.pt('B'), LINE_BOX(ctx)), dashed(P.pt('D'), P.pt('C'), LINE_BOX(ctx)), dashed(P.pt('A'), P.pt('D'), LINE_BOX(ctx))];
    S.rows = [topLine(ctx, 0, `${mA('A')} + ${mA('D')} = ${deg('180')}`)];
    await ctx.play(AnimGroup([Transform(ad, { width: lw(ctx) }, { runTime: 0.5 }), cam(ctx, LINES_SPEC(ctx, merge(topIns(ctx, 1), { bottom: w.inset().bottom })), { runTime: 0.8 }), ...S.lines.map((m) => Create(m, { runTime: 0.9 }))]));
    await ctx.play(Write(S.rows[0], { runTime: 0.8 }));
  });

  beat('consec-why', {
    learn: 'Same-Side Interior Angles Property: when a line crosses two parallels, the interior angles on one side are *supplementary*: they add to 180°.',
    teach: 'Same-side interior: supplementary.',
    ask: 'Which property gives ∡A + ∡D = 180°, and what does supplementary mean?',
    answer: 'The Same-Side Interior Angles Property: between parallel lines, interior angles on the same side of a transversal are supplementary (their measures add up to 180°).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(cam(ctx, LINES_SPEC(ctx, topIns(ctx, 2)), { runTime: 0.6 }));
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.D.flash()]));
    await ctx.play(Indicate(S.rows[0], { scale: 1.12 }));
  });

  const CONSEC_STEPS = [['A', 'B', ['A', 'D'], ['B', 'C']], ['B', 'C', ['A', 'B'], ['D', 'C']], ['C', 'D', ['A', 'D'], ['B', 'C']]];
  beat('consec-all', {
    learn: 'Each side of ▱ABCD is a transversal of the other two, parallel, sides. So all around, every two consecutive angles are supplementary.',
    teach: 'Consecutive angles: supplementary.',
    ask: 'Which pairs of angles of ▱ABCD are supplementary?',
    answer: 'Every pair of consecutive angles: ∠A and ∠B, ∠B and ∠C, ∠C and ∠D, ∠D and ∠A. Each side is a transversal of the other two, parallel, sides.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    S.arc.B = amark(ctx, P, 'B', K.text, 1, '', { rpx: ctx.narrow ? 22 : 28 });
    S.arc.C = amark(ctx, P, 'C', K.text, 1, '', { rpx: ctx.narrow ? 22 : 28 });
    await ctx.play(AnimGroup([S.arc.B.show(), S.arc.C.show()]));
    for (const [u, v, l1, l2] of CONSEC_STEPS) {
      const ls = [dashed(P.pt(l1[0]), P.pt(l1[1]), LINE_BOX(ctx)), dashed(P.pt(l2[0]), P.pt(l2[1]), LINE_BOX(ctx)), dashed(P.pt(u), P.pt(v), LINE_BOX(ctx))];
      const row = topLine(ctx, 1, `${mA(u)} + ${mA(v)} = ${deg('180')}`);
      await ctx.play(group([fadeAnim(S.lines, 0.4), fadeAnim(S.rows.slice(1), 0.4)]));
      S.lines = ls;
      S.rows = [S.rows[0], row];
      await ctx.play(AnimGroup(ls.map((m) => Create(m, { runTime: 0.7 }))));
      await ctx.play(AnimGroup([S.arc[u].flash(), S.arc[v].flash(), Write(row, { runTime: 0.6 })]));
    }
  });

  const OPP_ITEMS = [{ id: 'eq', text: '\\measuredangle A = \\measuredangle C', tex: true }, { id: 'sum', text: '\\measuredangle A + \\measuredangle C = 180^{\\circ}', tex: true }, { id: 'none', text: 'We can’t tell' }];
  const OPP_SAY = {
    eq: 'Yes: each is 180° − ∡D, so ∡A = ∡C. Supplements of the same angle are equal: the Supplement Theorem.',
    sum: 'That’s true of consecutive angles. ∠A and ∠C each add with ∠D to 180°, so each is 180° − ∡D: they’re equal.',
    none: 'We can: each adds with ∠D to make 180°, so each is 180° − ∡D. They’re equal, by the Supplement Theorem.',
  };
  beat('opp-guess', {
    learn: 'So ∠A and ∠C are each supplementary to ∠D. What does that tell us about ∠A and ∠C? Tap one of the three statements below.',
    teach: 'Tap one of the three statements below.',
    ask: '∠A and ∠C are both supplementary to ∠D. What follows?',
    answer: '∡A = ∡C: each is 180° − ∡D. Supplements of the same angle are equal (the Supplement Theorem).',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, OPP_ITEMS));
    await ctx.play(group([fadeAnim(S.lines, 0.5), S.arc.B.hide(), cam(ctx, ABCD_SPEC(ctx, merge(topIns(ctx, 2), { bottom: w.inset().bottom })), { runTime: 0.8 })]));
    S.lines = null;
    for (const v of ['A', 'C']) { S.arc[v].set({ color: K.muted, labelColor: K.muted }); S.arc[v].setLabel('?'); }
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.C.flash()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    say(ctx, OPP_SAY[g] || OPP_SAY.eq, '∡A = ∡C.');
    await ctx.play(w.reveal('eq'));
    for (const v of ['A', 'C']) { S.arc[v].set({ color: K.teal, labelColor: K.teal }); S.arc[v].setLabel(''); }
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.C.flash()]));
    void P;
  });

  beat('angles-thm', {
    learn: 'In the same way ∡B = ∡D. The *Parallelogram Angles Property*: opposite angles are equal, and consecutive angles are supplementary.',
    teach: 'Parallelogram Angles Property.',
    ask: 'What does the Parallelogram Angles Property say?',
    answer: 'The opposite angles of a parallelogram are equal (∡A = ∡C, ∡B = ∡D), and its consecutive angles are supplementary.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.opts.hide(), fadeAnim(S.rows, 0.5), S.arc.D.hide()]));
    S.opts = null; S.rows = null;
    S.arc.B = amark(ctx, P, 'B', K.lav, 2, '', { rpx: ctx.narrow ? 22 : 28 });
    S.arc.D = amark(ctx, P, 'D', K.lav, 2, '', { rpx: ctx.narrow ? 22 : 28 });
    await ctx.play(AnimGroup([S.arc.B.show(), S.arc.D.show()]));
    await showCard(ctx, CARD_ANGLES, (ins) => ABCD_SPEC(ctx, ins));
  });

  // ================================================================== the diagonals
  beat('diagonals', {
    learn: 'Now draw both diagonals, AC and DB. They cross inside the parallelogram, at a point we’ll call E.',
    teach: 'Diagonals AC and DB cross at E.',
    ask: 'Where do the diagonals of ▱ABCD meet?',
    answer: 'At a point inside the parallelogram, called E.',
  }, async (ctx) => {
    ctx.say();
    const old = S.sh;
    await ctx.play(group([S.card.hide(), ...['A', 'B', 'C', 'D'].map((v) => S.arc[v].hide()), fadeAnim(S.ticks.flatMap((t) => t.mobs), 0.5), cam(ctx, ABCD_SPEC(ctx), { runTime: 0.8 })]));
    S.card = null; S.arc = null;
    // a fresh copy of the same ▱ABCD takes the old one's place (the next explore counts its own moves)
    for (const m of old.poly.mobs) if (m && m.scene) ctx.scene.remove(m);
    const sh = (S.sh = newShape(ctx)), P = sh.poly;
    ctx.scene.add(...['AB', 'BC', 'CD', 'DA'].map((k) => P.side(k).line), ...['A', 'B', 'C', 'D'].map((v) => P._vertex(v).nameMob));
    S.par = PAR(ctx, P);
    for (const m of S.par) ctx.scene.add(...m.mobs);
    S.ac = P.seg('A', 'C', { color: K.violet, width: 2.5 });
    S.db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(LaggedStart([Create(S.ac.line, { runTime: 0.8 }), Create(S.db.line, { runTime: 0.8 })], { lagRatio: 0.5 }));
    S.E = P.point('E', P.meet('A', 'C', 'B', 'D'), { nameDeg: -90 });
    await ctx.play(S.E.show());
  });

  const DIAG_ITEMS = [{ id: 'eq', text: 'AE = EC' }, { id: 'gt', text: 'AE > EC' }, { id: 'dep', text: 'It depends on the shape' }];
  const DIAG_SAY = {
    eq: 'Yes, AE = EC: E is the midpoint of AC. It’s the midpoint of DB too: DE = EB. Next, reshape it and see.',
    dep: 'It doesn’t depend on the shape: in every parallelogram AE = EC, and DE = EB too. Next, reshape it and watch.',
    gt: 'They’re equal, and they stay equal however the parallelogram is shaped: AE = EC, and DE = EB too.',
  };
  const DTICKS = (ctx, P) => [P.ticks('AE', 1, { color: K.violet }), P.ticks('EC', 1, { color: K.violet }), P.ticks('DE', 2, { color: K.text }), P.ticks('EB', 2, { color: K.text })];
  beat('diag-guess', {
    learn: 'E splits diagonal AC into two pieces, AE and EC. How do their lengths compare? Tap one of the three boxes below.',
    teach: 'Tap one of the three boxes below.',
    ask: 'The diagonals of ▱ABCD cross at E. How do AE and EC compare?',
    answer: 'AE = EC: E is the midpoint of AC. Likewise DE = EB.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, DIAG_ITEMS));
    await ctx.play(cam(ctx, ABCD_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 }));
    await ctx.play(segFlash(P.pt('A'), S.E.p(), K.violet, 0.7));
    await ctx.play(segFlash(S.E.p(), P.pt('C'), K.violet, 0.7));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    say(ctx, DIAG_SAY[g] || DIAG_SAY.eq, 'AE = EC and DE = EB.');
    await ctx.play(w.reveal('eq'));
    S.dt = DTICKS(ctx, P);
    await ctx.play(AnimGroup([S.dt[0].show(), S.dt[1].show()]));
    await ctx.play(AnimGroup([S.dt[2].show(), S.dt[3].show()]));
  });

  beat('diag-drag', {
    learn: 'Drag the white dots at B and D again. Watch the four pieces of the diagonals in the readout.',
    teach: 'Drag the white dots at B and D.',
    ask: 'What happens to AE, EC, DE and EB as the parallelogram changes shape?',
    answer: 'They change, but AE and EC always read the same, and so do DE and EB.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const R = (S.read = CH7.readout(ctx.scene, [lenRow(sh, 'A', 'E', K.violet), lenRow(sh, 'E', 'C', K.violet), lenRow(sh, 'D', 'E', K.text), lenRow(sh, 'E', 'B', K.text)]));
    explore(ctx, sh, 'In every shape you made, each diagonal was cut into two equal pieces.', 'Equal halves, every time.');
    await ctx.play(AnimGroup([R.show(), cam(ctx, ABCD_SPEC(ctx, merge(R.inset(), counterIns(ctx)), true), { runTime: 0.7 })]));
    await runExplore(ctx, sh);
  });

  beat('bisect', {
    learn: 'Each diagonal cuts the other into two equal halves. We say the diagonals *bisect* each other: “bi-” means two, and “sect” means cut.',
    teach: 'The diagonals bisect each other.',
    ask: 'What does it mean for the diagonals to bisect each other?',
    answer: 'Each one cuts the other into two equal halves: E is the midpoint of both AC and DB.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, Ep = S.E.p();
    await ctx.play(FadeOut(live(S.counter), { runTime: 0.4 }));
    await ctx.play(AnimGroup([segFlash(P.pt('A'), Ep, K.violet, 0.8), segFlash(Ep, P.pt('C'), K.violet, 0.8), S.read.flash('AE'), S.read.flash('EC')]));
    await ctx.play(AnimGroup([segFlash(P.pt('D'), Ep, K.text, 0.8), segFlash(Ep, P.pt('B'), K.text, 0.8), S.read.flash('DE'), S.read.flash('EB')]));
  });

  const DIAG_ROW1 = `${tl(mA('1'))} = ${tl(mA('2'))},\\quad ${lv(mA('5'))} = ${lv(mA('6'))}`;
  const DIAG_ROW2 = `${tl(mA('1'))} = ${tl(mA('2'))},\\quad ${gd('\\mathrm{DC}')} = ${gd('\\mathrm{AB}')},\\quad ${lv(mA('5'))} = ${lv(mA('6'))}`;
  beat('diag-angles', {
    learn: 'Why? Look at △DEC and △BEA. DB crosses the parallels DC and AB, so ∡1 = ∡2; AC crosses them too, so ∡5 = ∡6.',
    teach: '∡1 = ∡2 and ∡5 = ∡6: alternate angles.',
    ask: 'In △DEC and △BEA, which angles are equal, and why?',
    answer: '∡1 = ∡2 (DB crosses the parallels DC and AB) and ∡5 = ∡6 (AC crosses them too): alternate interior angles.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    // the diagonal ticks go with the readout: the proof must not start from what it sets out to show
    await ctx.play(AnimGroup([S.read.hide(), ...S.dt.map((t) => t.hide()), sh.reset({ runTime: 1 }), cam(ctx, ABCD_SPEC(ctx, topIns(ctx, 2)), { runTime: 1 })]));
    S.shades = [P.shade('DEC', { color: K.text, opacity: 0.13 }), P.shade('BEA', { color: K.text, opacity: 0.13 })];
    await ctx.play(AnimGroup(S.shades.map((s) => s.show())));
    S.ang = {
      1: amark(ctx, P, ANG[1], K.teal, 1, '1'), 2: amark(ctx, P, ANG[2], K.teal, 1, '2'),
      5: amark(ctx, P, ANG[5], K.lav, 2, '5'), 6: amark(ctx, P, ANG[6], K.lav, 2, '6'),
    };
    await ctx.play(AnimGroup([S.ang[1].show(), S.ang[2].show()]));
    await ctx.play(AnimGroup([S.ang[5].show(), S.ang[6].show()]));
    S.rows = [topLine(ctx, 0, DIAG_ROW1)];
    await ctx.play(Write(S.rows[0], { runTime: 0.8 }));
  });

  beat('diag-proof', {
    learn: 'DC = AB too, by the Parallelogram Sides Property, and DC lies between ∠1 and ∠5. So by A.S.A. again, △DEC ≅ △BEA.',
    teach: '△DEC ≅ △BEA by A.S.A.',
    ask: 'Why are △DEC and △BEA congruent?',
    answer: 'By A.S.A.: ∡1 = ∡2, ∡5 = ∡6, and the side between them, DC = AB (Parallelogram Sides Property).',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const glow = [P.side('AB').line, P.side('CD').line];
    await ctx.play(Transform(glow, { stroke: K.gold, width: 3.5 }, { runTime: 0.6 }));
    const r = topLine(ctx, 0, DIAG_ROW2);
    await ctx.play(AnimGroup([FadeOut(S.rows, { runTime: 0.4 }), Write(r, { runTime: 0.9 })]));
    S.rows = [r, topLine(ctx, 1, '\\triangle \\mathrm{DEC} \\cong \\triangle \\mathrm{BEA}')];
    await ctx.play(Write(S.rows[1], { runTime: 0.8 }));
    await halfTurn(ctx, [P.pt('B'), S.E.p(), P.pt('A')], S.E.p());
    await ctx.play(Transform(glow, { stroke: K.text, width: lw(ctx) }, { runTime: 0.5 }));
  });

  beat('diag-thm', {
    learn: 'So DE = BE and EC = EA, as corresponding parts. The *Parallelogram Diagonals Property*: the diagonals of a parallelogram bisect each other.',
    teach: 'Parallelogram Diagonals Property.',
    ask: 'What does the Parallelogram Diagonals Property say, and why is it true?',
    answer: 'The diagonals of a parallelogram bisect each other: △DEC ≅ △BEA, so DE = BE and EC = EA (corresponding parts).',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, Ep = S.E.p();
    await ctx.play(group([fadeAnim(S.rows, 0.5), ...S.shades.map((s) => s.hide()), ...[1, 2, 5, 6].map((k) => S.ang[k].hide())]));
    S.rows = null;
    await ctx.play(AnimGroup([segFlash(P.pt('D'), Ep, K.text, 0.8), segFlash(P.pt('B'), Ep, K.text, 0.8), S.dt[2].show(), S.dt[3].show()]));
    await ctx.play(AnimGroup([segFlash(Ep, P.pt('C'), K.violet, 0.8), segFlash(Ep, P.pt('A'), K.violet, 0.8), S.dt[0].show(), S.dt[1].show()]));
    await showCard(ctx, CARD_DIAG, (ins) => ABCD_SPEC(ctx, ins));
  });

  // ================================================================== SLED and STAG: the properties at work
  const SLED_SPEC = (ctx, ins) => spec([-3.6, -1.9, 4.0, 1.9], { topPx: 30, botPx: 30, ins, maxS: 70 });
  beat('sled', {
    learn: 'Putting the properties to work: in ▱SLED, side SL is 2(x + 5) long and side ED is 3(10 − x). They’re opposite sides, so they’re equal.',
    teach: 'SL and ED are opposite: equal.',
    ask: 'In ▱SLED, SL = 2(x + 5) and ED = 3(10 − x). Why are these two expressions equal?',
    answer: 'SL and ED are opposite sides of a parallelogram, so they are equal (Parallelogram Sides Property).',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, SLED_SPEC(ctx));
    const P = (S.sled = polyOf(ctx, WD.SLED, { poly: { sides: { SL: { color: K.gold, label: '2(x + 5)', labelColor: K.gold }, ED: { color: K.gold, label: '3(10 - x)', labelColor: K.gold } } } }));
    await ctx.play(P.show());
    const pm = [P.par('SL', 1, { color: K.gold }), P.par('DE', 1, { color: K.gold }), P.par('SD', 2, { color: K.pink }), P.par('LE', 2, { color: K.pink })];
    await ctx.play(AnimGroup(pm.map((m) => m.show())));
    await ctx.play(AnimGroup([P.side('SL').flash(), P.side('ED').flash()]));
  });

  const SLED_WORK = ['2(x + 5) = 3(10 - x)', '2x + 10 = 30 - 3x', '5x = 20', 'x = 4'];
  beat('sled-solve', {
    learn: 'Set them equal: 2(x + 5) = 3(10 − x), so 2x + 10 = 30 − 3x, 5x = 20 and x = 4. Then SL = 18 and ED = 18.',
    teach: 'x = 4, so SL = ED = 18.',
    ask: 'Find x, SL and ED.',
    answer: '2(x + 5) = 3(10 − x) gives 2x + 10 = 30 − 3x, so 5x = 20 and x = 4. SL = 2(4 + 5) = 18 and ED = 3(10 − 4) = 18.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sled;
    const st = (S.work = stack(ctx, SLED_WORK));
    await ctx.play(cam(ctx, SLED_SPEC(ctx, st.inset), { runTime: 0.8 }));
    for (const r of st.rows) await ctx.play(Write(r, { runTime: 0.7 }));
    await ctx.play(Indicate(st.rows[3], { scale: 1.15 }));
    P.side('SL').set({ label: '18' });
    P.side('ED').set({ label: '18' });
    await ctx.play(AnimGroup([P.side('SL').flash(), P.side('ED').flash()]));
  });

  const STAG_SPEC = (ctx, ins) => spec(ctx.narrow ? [-3.0, -1.5, 3.6, 1.5] : [-3.4, -1.8, 4.0, 1.8], { topPx: 30, botPx: 48, ins, maxS: 70 });
  const STAG_ITEMS = [{ id: 'ge-et', text: 'x + 20 = 2 - x', tex: true }, { id: 'ge-sa', text: 'x + 20 = 2(6 - x)', tex: true }];
  const STAG_SAY = {
    'ge-et': 'Yes. The diagonals bisect each other, so E is the midpoint of GT: GE = ET.',
    'ge-sa': 'SA is the other diagonal, the whole of it; nothing makes it equal to GE. E is the midpoint of GT, so GE = ET.',
  };
  beat('stag-guess', {
    learn: 'In ▱STAG, diagonals SA and GT cross at E: GE = x + 20, ET = 2 − x, SA = 2(6 − x). Which equation finds x? Tap one of the two below.',
    teach: 'Tap one of the two equations below.',
    ask: 'In ▱STAG the diagonals SA and GT cross at E; GE = x + 20, ET = 2 − x, SA = 2(6 − x). Which equation finds x?',
    answer: 'x + 20 = 2 − x: the diagonals bisect each other, so E is the midpoint of GT and GE = ET.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, STAG_ITEMS, ctx.narrow ? {} : { layout: 'row' }));
    camNow(ctx, STAG_SPEC(ctx, { bottom: w.inset().bottom }));
    const P = (S.stag = polyOf(ctx, WD.STAG));
    await ctx.play(P.show());
    const Ept = P.point('E', () => WD.STAG_E, { nameDeg: -90 });
    S.stE = Ept;
    const sz = ctx.narrow ? 15 : 17;
    S.sa = P.seg('S', 'A', { color: K.violet, width: 2.5 });
    // each label sits in its own one of the four triangles the diagonals make: GE's in GSE, ET's in ETA, SA's in SET
    S.ge = P.seg('G', 'E', { color: K.text, label: 'x + 20', size: sz, side: -1, labelAt: ctx.narrow ? 0.35 : 0.55 });
    S.et = P.seg('E', 'T', { color: K.text, label: '2 - x', size: sz, side: 1 });
    // SA's length, named in full under side ST: a bare label beside SA would read as the length of the half SE
    S.saLab = new Label('\\mathrm{SA} = 2(6 - x)', { at: () => FIG.lerpPt(P.pt('S'), P.pt('T'), 0.5), dy: 30 * ctx.uiScale, size: sz, color: K.violet, z: 20 });
    await ctx.play(LaggedStart([Create(S.sa.line, { runTime: 0.8 }), AnimGroup([Create(S.ge.line, { runTime: 0.8 }), Create(S.et.line, { runTime: 0.8 })])], { lagRatio: 0.5 }));
    await ctx.play(Ept.show());
    await ctx.play(AnimGroup([Write(S.ge.label, { runTime: 0.6 }), Write(S.et.label, { runTime: 0.6 }), Write(S.saLab, { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'ge-et' });
    say(ctx, STAG_SAY[g] || STAG_SAY['ge-et'], 'GE = ET.');
    await ctx.play(w.reveal('ge-et'));
    S.stTicks = [P.ticks('GE', 2, { color: K.text, at: 0.3 }), P.ticks('ET', 2, { color: K.text, at: 0.7 })];
    await ctx.play(AnimGroup(S.stTicks.map((t) => t.show())));
  });

  const STAG_WORK = ['x + 20 = 2 - x', '2x = -18', 'x = -9', '\\mathrm{GE} = \\mathrm{ET} = 11,\\ \\mathrm{GT} = 22', `${vi('\\mathrm{SA}')} = 2(6 + 9) = 30`];
  beat('stag-solve', {
    learn: 'x + 20 = 2 − x gives x = −9. That’s fine, since only lengths must be positive: GE = ET = 11, GT = 22; SA = 30, halves 15 and 15.',
    teach: 'x = −9: GT = 22, SA = 30.',
    ask: 'Find x, GE, GT, SA and SE.',
    answer: 'x + 20 = 2 − x gives x = −9. GE = −9 + 20 = 11 and ET = 2 + 9 = 11, so GT = 22. SA = 2(6 + 9) = 30, and SE = EA = 15.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide());
    S.opts = null;
    const st = (S.work = stack(ctx, STAG_WORK));
    await ctx.play(cam(ctx, STAG_SPEC(ctx, st.inset), { runTime: 0.8 }));
    for (const r of st.rows.slice(0, 3)) await ctx.play(Write(r, { runTime: 0.6 }));
    S.ge.set({ label: '11' });
    S.et.set({ label: '11' });
    await ctx.play(AnimGroup([Write(st.rows[3], { runTime: 0.7 }), S.ge.flash(), S.et.flash()]));
    const P = S.stag, sz = ctx.narrow ? 15 : 17;
    // SE's label in the triangle SET, EA's in GEA: clear of GE's (in GSE) and ET's (in ETA); near E on a phone, where those triangles are widest
    const se = P.seg('S', 'E', { color: K.violet, width: 2.5, label: '15', labelColor: K.violet, size: sz, side: -1, labelAt: ctx.narrow ? 0.72 : 0.5 });
    const ea = P.seg('E', 'A', { color: K.violet, width: 2.5, label: '15', labelColor: K.violet, size: sz, side: 1, labelAt: ctx.narrow ? 0.28 : 0.5 });
    ctx.scene.add(se.line, ea.line);
    await ctx.play(AnimGroup([FadeOut(S.saLab, { runTime: 0.4 }), Write(st.rows[4], { runTime: 0.7 })]));
    await ctx.play(AnimGroup([Write(se.label, { runTime: 0.5 }), Write(ea.label, { runTime: 0.5 })]));
  });

  // ================================================================== your turn: CART
  const CART_SPEC = (ctx, ins) => spec(ctx.narrow ? [-3.1, -1.75, 3.1, 1.75] : [-3.4, -1.9, 3.4, 1.9], { topPx: 30, botPx: 30, ins, maxS: 70 });
  const YT_ITEMS = [{ id: 'x20', text: '20' }, { id: 'x35', text: '35' }, { id: 'x40', text: '40' }];
  const YT_SAY = {
    x35: 'Yes. ∠C and ∠A are consecutive, so 3x + (x + 40) = 180: 4x = 140 and x = 35. So ∡C = 105° and ∡A = 75°.',
    x20: 'x = 20 comes from 3x = x + 40, treating the two angles as equal: each would be 60°. Next: why ∠C and ∠A aren’t equal here.',
    x40: 'With x = 40, ∡C = 120° and ∡A = 80°, which add up to 200°. ∠C and ∠A are consecutive: they must add up to 180°.',
  };
  beat('your-turn', {
    learn: 'Your turn. In ▱CART, ∡C = 3x° and ∡A = (x + 40)°. Find x: tap 20, 35 or 40 in the boxes below.',
    teach: 'Tap 20, 35 or 40 below.',
    ask: 'In ▱CART, ∡C = 3x° and ∡A = (x + 40)°. Find x and the four angles.',
    answer: 'x = 35. ∠C and ∠A are consecutive, so 3x + (x + 40) = 180, 4x = 140. Then ∡C = ∡R = 105° and ∡A = ∡T = 75°.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, YT_ITEMS, { layout: 'row', markWrong: true }));
    camNow(ctx, CART_SPEC(ctx, merge(topIns(ctx, 1), { bottom: w.inset().bottom })));
    const P = (S.cart = polyOf(ctx, WD.CART));
    await ctx.play(P.show());
    const pm = [P.par('CA', 1, { color: K.gold }), P.par('TR', 1, { color: K.gold }), P.par('CT', 2, { color: K.pink }), P.par('AR', 2, { color: K.pink })];
    await ctx.play(AnimGroup(pm.map((m) => m.show())));
    const rp = ctx.narrow ? 20 : 30;
    S.carc = { C: amark(ctx, P, 'C', K.teal, 1, '3x^{\\circ}', { rpx: rp }), A: amark(ctx, P, 'A', K.lav, 2, '(x + 40)^{\\circ}', { rpx: rp }) };
    await ctx.play(LaggedStart([S.carc.C.show(), S.carc.A.show()], { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'x35' });
    say(ctx, YT_SAY[g] || YT_SAY.x35, 'x = 35: ∡C = 105°, ∡A = 75°.');
    await ctx.play(w.reveal('x35'));
    S.ytRow = topLine(ctx, 0, `${tl('3x')} + ${lv('(x + 40)')} = 180`);
    await ctx.play(Write(S.ytRow, { runTime: 0.9 }));
  });

  beat('your-turn-why', {
    learn: 'C and A are neighbors in CART, so 3x + (x + 40) = 180: 4x = 140, x = 35. So ∡C = 105° and ∡A = 75°: not equal at all.',
    teach: 'Consecutive angles add to 180°.',
    ask: 'Why are ∠C and ∠A not equal in ▱CART, and what is x?',
    answer: 'In CART the letters go around the figure, so C and A are consecutive: their angles add to 180°. 3x + (x + 40) = 180, 4x = 140, x = 35; ∡C = 105° and ∡A = 75°.',
  }, async (ctx) => {
    ctx.say();
    const P = S.cart;
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, CART_SPEC(ctx, topIns(ctx, 2)), { runTime: 0.8 })]));
    S.opts = null;
    const runner = new Dot(P.pt('C'), { r: 6, style: { fill: K.text, stroke: 'none' }, z: 25 });
    ctx.scene.add(runner);
    await ctx.play(MoveAlong(runner, ['C', 'A', 'R', 'T', 'C'].map((v) => P.pt(v)), { runTime: 2.4, rateFunc: E.rate.smooth }));
    await ctx.play(FadeOut(runner, { runTime: 0.4 }));
    await ctx.play(pathFlash([P.pt('C'), P.pt('A')], K.text, false, 0.9));
    S.ytRow2 = topLine(ctx, 1, '4x = 140,\\ x = 35');
    await ctx.play(Write(S.ytRow2, { runTime: 0.8 }));
    S.carc.C.setLabel(deg('105'));
    S.carc.A.setLabel(deg('75'));
    await ctx.play(AnimGroup([S.carc.C.flash(), S.carc.A.flash()]));
  });

  beat('your-turn-pairs', {
    learn: 'The equal pairs are the opposite angles: ∠C and ∠R, ∠A and ∠T. So ∡R = 105° and ∡T = 75°.',
    teach: 'Opposite angles: ∡R = 105°, ∡T = 75°.',
    ask: 'What are ∡R and ∡T in ▱CART?',
    answer: '∡R = ∡C = 105° and ∡T = ∡A = 75°: the opposite angles of a parallelogram are equal (Parallelogram Angles Property).',
  }, async (ctx) => {
    ctx.say();
    const P = S.cart, rp = ctx.narrow ? 20 : 30;
    S.carc.R = amark(ctx, P, 'R', K.teal, 1, deg('105'), { rpx: rp });
    S.carc.T = amark(ctx, P, 'T', K.lav, 2, deg('75'), { rpx: rp });
    await ctx.play(AnimGroup([S.carc.C.flash(), pathFlash([P.pt('C'), P.pt('R')], K.teal, false, 0.9)]));
    await ctx.play(S.carc.R.show());
    await ctx.play(AnimGroup([S.carc.A.flash(), pathFlash([P.pt('A'), P.pt('T')], K.lav, false, 0.9)]));
    await ctx.play(S.carc.T.show());
  });

  // ================================================================== back to the octopus
  const RES = (ctx) => WD.RESOLVE[ctx.narrow ? 'narrow' : 'wide'];
  beat('resolve', {
    learn: 'Back to the octopus. To us, A and B share all we proved: equal opposite sides and angles, bisecting diagonals. C isn’t a parallelogram.',
    teach: 'A and B have every property; C doesn’t.',
    ask: 'What do shapes A and B share that C does not?',
    answer: 'A and B are parallelograms: opposite sides equal, opposite angles equal, consecutive angles supplementary, diagonals bisecting each other. C, a concave hexagon, is not a parallelogram.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const L = RES(ctx);
    camNow(ctx, spec(L.box, { botPx: ctx.narrow ? 0 : 30, maxS: 70 }));
    const cd = (S.cards = makeCards(ctx, L.cards, L.k));
    if (ctx.narrow) for (const id of IDS3) { const g = cd[id].g; cd[id].letter.at = () => [g.c[0] - (WD.CARD[0] / 2) * g.k, g.c[1]]; cd[id].letter.align = 'right'; cd[id].letter.valign = 'middle'; cd[id].letter.dx = -10 * ctx.uiScale; cd[id].letter.dy = 0; }
    for (const m of [cd.C.frame, cd.C.shape]) m.set({ stroke: '#555555' });
    cd.C.letter.color = '#777777';
    await ctx.play(showCards(cd));
    // on A and B: ticks on the opposite sides, teal single and lavender double arcs on the opposite angles (as on ▱ABCD),
    // both diagonals, and ticks on their halves where they cross: violet single on one, white double on the other
    const marks = ['A', 'B'].map((id) => {
      const c = cd[id], ids = ['p', 'q', 'r', 's'];
      const P = CH7.poly(ctx.scene, ids.map((v, j) => ({ id: v, p: at(c.g, WD.OCTO[id][j]), name: '' })), { width: lw(ctx), z: 7 });
      const sm = { len: 8, gap: 4 }, r = ctx.narrow ? 11 : 12;
      const arc = (v, color, rpx) => P.mark(v, { color, rpx, width: 2, label: '' });
      const [pp, , rr] = WD.OCTO[id], mid = at(c.g, [(pp[0] + rr[0]) / 2, (pp[1] + rr[1]) / 2]);
      const half = (v, n, color) => root.CH5.ticks(ctx.scene, () => P.pt(v), mid, n, Object.assign({ color }, sm));
      return [
        P.ticks('pq', 1, Object.assign({ color: K.gold }, sm)), P.ticks('sr', 1, Object.assign({ color: K.gold }, sm)),
        P.ticks('ps', 2, Object.assign({ color: K.pink }, sm)), P.ticks('qr', 2, Object.assign({ color: K.pink }, sm)),
        arc('p', K.teal, r), arc('r', K.teal, r),
        arc('q', K.lav, r - 2.5), arc('q', K.lav, r + 2.5), arc('s', K.lav, r - 2.5), arc('s', K.lav, r + 2.5),
        P.seg('p', 'r', { color: K.violet, width: 1.8 }), P.seg('q', 's', { color: K.text, width: 1.5 }),
        half('p', 1, K.violet), half('r', 1, K.violet), half('q', 2, K.text), half('s', 2, K.text),
      ];
    });
    const show = (m) => (m.line ? Create(m.line, { runTime: 0.7 }) : m.show());
    await ctx.play(AnimGroup(marks.flat().map(show)));
  });

  // ================================================================== takeaway and teaser
  const KEEP_HEAD = 'In every parallelogram:';
  const KEEP = [
    'Both pairs of opposite sides are parallel: that is the definition. ▱ABCD means parallelogram ABCD.',
    'Parallelogram Sides Property: the opposite sides of a parallelogram are equal.',
    'Parallelogram Angles Property: the opposite angles of a parallelogram are equal, and its consecutive angles are supplementary (they add up to 180°).',
    'Parallelogram Diagonals Property: the diagonals of a parallelogram bisect each other.',
    'Each was proved from the parallel sides alone, with interior angles and congruent triangles (A.S.A.); dragging only suggested it.',
  ];
  beat('takeaway', {
    learn: 'To keep: opposite sides and angles of a parallelogram are equal, consecutive angles add to 180°, and the diagonals bisect each other.',
    teach: 'What to keep from this lesson.',
    ask: 'What are the main ideas of this lesson?',
    answer: 'In every parallelogram: opposite sides are parallel (the definition) and equal; opposite angles are equal and consecutive angles supplementary; the diagonals bisect each other. Each follows from the parallel sides by alternate (or same-side) interior angles and congruent triangles.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const rows = (S.keep = list(ctx, KEEP, KEEP_HEAD));
    await ctx.play(FadeIn(rows[0], { runTime: 0.5 }));
    await ctx.play(LaggedStart(rows.slice(1).map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.4 }), Write(r[1], { runTime: 0.9 })])), { lagRatio: 0.5 }));
  });

  beat('teaser', {
    learn: 'Next: one person, in one room, looks tiny in one photo and huge in another. The trick hides in shapes we take for parallelograms.',
    teach: 'Quadrilaterals That Are Parallelograms.',
    ask: 'How could one person look tiny in one photo of a room and huge in another?',
    answer: 'Open; the next lesson shows a room built to fool the eye, whose walls only look like rectangles, and asks what makes a quadrilateral a parallelogram.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    camNow(ctx, spec(WD.ROOM.box, { maxS: 60 }));
    const R = FIG.room(ctx);
    await ctx.play(Create(R.frame, { runTime: 0.6 }));
    await ctx.play(Create(R.back, { runTime: 0.8 }));
    await ctx.play(LaggedStart(R.corners.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.25 }));
    await ctx.play(AnimGroup(R.windows.map((m) => Create(m, { runTime: 0.6 }))));
    await ctx.play(LaggedStart([R.small.show(), R.big.show()], { lagRatio: 0.6 }));
  });

  void Succession; void pk; void gd; void Text;
  root.LESSON = { title: 'Parallelograms', beats };
})(window);
