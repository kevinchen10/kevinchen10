// "Rectangles, Rhombuses, and Squares": the opening quote, then the beats, written for someone meeting the topic for the
// first time: every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each
// reveal, and before each proof a beat on what we need and a question on how to get it.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (portrait) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the marks on AB and DC (JE and AM in JAME), pink those on AD and BC (JA and ME); the sides
// themselves are drawn white, so their names stay white in the words. Teal the equal angles A and C of the rectangle, and
// the rhombus's and square's four equal sides (no angle arcs share their stage); lavender the angles B and D; violet the
// diagonal AC (JM in JAME) and its halves. DB (AE in JAME), the right-angle squares, the points and the family diagram are
// white; the portrait uses six neutral grays. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim, TransformMatchingTex, Shift } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { tc, lerp, lerpPt } = FIG;
  // Colors in the words: the violet diagonal (AC, JM) is violet; side names and points stay white.
  const TINT = [['AC', K.violet, 'text'], ['CA', K.violet, 'text'], ['JM', K.violet, 'text']];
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

  // A caption must not wrap inside an equation ("SE =" at a line's end, "13" on the next): each =, +, ⊥ or ≅ that stands
  // as a word is tied, with the words on both sides of it, into one span that does not wrap.
  const OPS = new Set(['=', '+', '−', '≅', '∥', '⊥']);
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
    try { await Promise.race([Promise.all(['700', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Rectangle Rhombus Diagonals Theorem Opposite Test'))), wait]); } catch (e) { /* measure anyway */ }
  }

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const rm = (s) => `\\mathrm{${s}}`;
  const vi = (s) => tc(K.violet, s);
  const deg = (s) => `${s}^{\\circ}`;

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
  const rightMark = (ctx, P, v) => P.right(v, { color: K.text, rpx: ctx.narrow ? 13 : 16, width: 2, label: '' });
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
  // dashed lines along the four sides of P, on the visible stage
  const sideLines = (ctx, P, box, ins) => [['A', 'B'], ['D', 'C'], ['A', 'D'], ['B', 'C']].map(([a, b]) => dashed(P.p(a), P.p(b), visBox(ctx, box, ins)));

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
    angles: { name: 'Opposite Angles Test', text: 'A quadrilateral is a parallelogram if both pairs of opposite angles are equal.' },
    sides: { name: 'Opposite Sides Test', text: 'A quadrilateral is a parallelogram if both pairs of opposite sides are equal.' },
    rect: { name: 'Rectangle Theorem', text: 'All rectangles are parallelograms.' },
    rectDiag: { name: 'Rectangle Diagonals Theorem', text: 'The diagonals of a rectangle are equal.' },
    rhom: { name: 'Rhombus Theorem', text: 'All rhombuses are parallelograms.' },
    rhomDiag: { name: 'Rhombus Diagonals Theorem', text: 'The diagonals of a rhombus are perpendicular.' },
    equi: { name: 'Equidistant Points Theorem', text: 'Two points, each the same distance from both ends of a segment, fix its perpendicular bisector.' },
  };
  async function showCard(ctx, c, specFn, o = {}) {
    await cardFonts();
    const C = CH7.card(ctx.scene, Object.assign({}, c, o));
    await ctx.play(cam(ctx, specFn(C.inset()), { runTime: 0.8 }));
    await ctx.play(C.show());
    return C;
  }
  // a test recalled at the bottom of the stage, then the new theorem at the top
  async function recallThenCard(ctx, old, fresh, specFn, between) {
    await cardFonts();
    const C0 = CH7.card(ctx.scene, Object.assign({ place: 'bottom' }, old));
    await ctx.play(cam(ctx, specFn(C0.inset()), { runTime: 0.6 }));
    await ctx.play(C0.show());
    await ctx.play(C0.flash());
    if (between) await between();
    await ctx.play(C0.hide());
    return showCard(ctx, fresh, specFn);
  }

  // ---- a numbered list on a clear stage (the takeaway); `icons(k, x, y, w)` draws a small figure in place of each number
  function list(ctx, items, head, icons) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 800 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 64 : 84) * ui;
    const availH = ctx.size.h - i.top - i.bottom - 16 * ui;
    const iconH = numW * 0.62;
    let size = n ? 15 : 18, hs, gap, total, hh;
    for (;;) {
      hh = head ? W.measure(head, { size: (size + 1) * ui, width }).h + 10 * ui : 0;
      hs = items.map((s) => Math.max(iconH, W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25));
      gap = (n ? 8 : 10) * ui;
      total = hh + hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
      if (total <= availH || size <= 12) break;
      size -= 0.5;
    }
    let y = Math.max(i.top + 8 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const out = [];
    if (head) { out.push([Text(head, { space: 'hud', at: [left, y], align: 'left', valign: 'top', width, size: size + 1, color: K.muted, z: 30 })]); y += hh; }
    items.forEach((s, k) => {
      const textH = W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25;
      const ty = y + (hs[k] - textH) / 2;
      const mark = icons(k, left + numW * 0.45, y + hs[k] / 2, numW * 0.78);
      out.push([...mark, Text(s, { space: 'hud', at: [left + numW, ty], align: 'left', valign: 'top', width: width - numW, size, color: K.text, z: 30 })]);
      y += hs[k] + gap;
    });
    return out;
  }

  // ================================================================== the portrait
  const PT = WD.PORTRAIT;
  const CLOSE = [-2.2, -4.0, 1.8, 0.0];                // up close: the lower blocks, the picture's edge just above the subtitle
  const CLOSE_N = [-1.2, -4.0, 1.2, -1.0];            // on a phone: narrower, so the blocks stay too big to read as a face
  const PORT_BOX = FIG.portraitBox();
  const FAR = PORT_BOX.map((v) => v / 0.3);            // from across the room: a third of the size
  const TL = (ctx) => WD.TILE[ctx.narrow ? 'narrow' : 'wide'];
  const GAP = 0.035;
  // the portrait at c, its seams following S.gap; the lifted square's corners
  const makePortrait = (c = [0, 0]) => FIG.portrait(c, () => S.gap);
  const cellPts = (c, j, i) => { const m = S.gap / 2, x = c[0] + (i - PT.cols / 2) * PT.cell, y = c[1] + (PT.rows / 2 - j - 1) * PT.cell; return [[x + m, y + m], [x + PT.cell - m, y + m], [x + PT.cell - m, y + PT.cell - m], [x + m, y + PT.cell - m]]; };
  const liftGray = () => PT.grays[Number(PT.table[PT.lift[0]][PT.lift[1]])];
  const tileMob = (pts, o = {}) => new PathMob(pts, { closed: true, stroke: K.text, width: o.width || 2, z: 8, join: 'miter', style: { fill: liftGray(), fillOpacity: 1 } });
  const frameMob = (c = [0, 0]) => { const b = FIG.portraitBox(c); return new PathMob([[b[0], b[1]], [b[2], b[1]], [b[2], b[3]], [b[0], b[3]]], { closed: true, stroke: K.text, width: 2, z: 7, join: 'miter' }); };

  beat('portrait', {
    learn: 'This picture is made of nothing but gray squares, each a single shade. This close up, it’s hard to tell what it shows.',
    teach: 'A picture made only of gray squares.',
    ask: 'Seen close up, what does this picture of gray squares show?',
    answer: 'Close up, only blocks of gray: the eye cannot put them together into a picture yet.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    S.gap = GAP;
    camNow(ctx, spec(ctx.narrow ? CLOSE_N : CLOSE));
    S.port = makePortrait();
    await ctx.play(LaggedStart(S.port.map((row) => FadeIn(row, { runTime: 0.4 })), { lagRatio: 0.15 }));
  });

  beat('step-back', {
    learn: 'Step back, and it’s a face. Pictures like this were made at Bell Laboratories, to test how little detail a picture needs to be recognized.',
    teach: 'From far away: a face.',
    ask: 'What does the picture show from far away, and why was it made?',
    answer: 'A face. Pictures like it were made at Bell Laboratories, to find out how little detail a picture needs before people recognize it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([cam(ctx, spec(FAR), { runTime: 2.6 }), tweenTo(S, { gap: 0 }, 2.6)]));
  });

  beat('tile', {
    learn: 'Every piece of the picture is a square, and the whole picture is a rectangle, the most common four-sided shape of all.',
    teach: 'Squares inside a rectangle.',
    ask: 'What shapes is the picture made of?',
    answer: 'Each piece is a square, and the whole picture is a rectangle, the most widely used quadrilateral.',
  }, async (ctx) => {
    ctx.say();
    const L = TL(ctx);
    await ctx.play(AnimGroup([cam(ctx, spec(L.box), { runTime: 1.6 }), tweenTo(S, { gap: GAP }, 1.6)]));
    S.tile = tileMob(cellPts([0, 0], PT.lift[0], PT.lift[1]), { width: 1.5 });
    ctx.scene.add(S.tile);
    await ctx.play(Indicate(S.tile, { scale: 1.3, runTime: 0.6 }));
    await ctx.play(Transform(S.tile, { pts: FIG.squarePts(L.c, L.side) }, { runTime: 1.2 }));
    S.frame = frameMob();
    await ctx.play(Create(S.frame, { runTime: 1.2 }));
  });

  // ================================================================== the names, and the held sort
  const NAMES = [
    { kind: 'para', name: 'Parallelogram', need: 'both pairs of opposite sides parallel' },
    { kind: 'trap', name: 'Trapezoid', need: 'exactly one pair of opposite sides parallel' },
    { kind: 'rhom', name: 'Rhombus', need: 'all four sides equal' },
    { kind: 'rect', name: 'Rectangle', need: 'all four angles equal' },
  ];
  function namesLayout(ctx) {
    const i = ctx.insets, ui = ctx.uiScale, n = ctx.narrow;
    const x0 = i.left + 8, x1 = ctx.size.w - i.right - 8, y0 = i.top + 8, y1 = ctx.size.h - i.bottom - 8;
    const rows = n ? [[0, 1], [2, 3]] : [[0, 1, 2, 3]];
    const cellW = (x1 - x0) / rows[0].length, labH = (n ? 64 : 70) * ui;
    const cellH = Math.min((y1 - y0) / rows.length, (n ? 210 : 330) * ui), top = y0 + (y1 - y0 - cellH * rows.length) / 2;
    const w = Math.min(cellW * 0.62, (cellH - labH) * 1.3, 150 * ui);
    const out = [];
    rows.forEach((r, ri) => r.forEach((k, j) => {
      const cx = x0 + cellW * (j + 0.5), cy = top + cellH * ri + (cellH - labH) / 2;
      out[k] = { cx, cy, w, labY: cy + w * 0.36 + 10 * ui, labW: cellW - 14 };
    }));
    return out;
  }
  beat('recall-names', {
    learn: 'First, recall four special names from earlier. Each one says what a quadrilateral must have: parallel sides, equal sides or equal angles.',
    teach: 'Four special names, and what each needs.',
    ask: 'What does each of the four special names require?',
    answer: 'Parallelogram: both pairs of opposite sides parallel. Trapezoid: exactly one pair of opposite sides parallel. Rhombus: all four sides equal. Rectangle: all four angles equal.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const L = namesLayout(ctx), ui = ctx.uiScale;
    S.names = NAMES.map((d, k) => {
      const mobs = FIG.mini(d.kind, L[k].cx, L[k].cy, L[k].w);
      const nm = T(d.name, [L[k].cx, L[k].labY], { valign: 'top', size: ctx.narrow ? 15 : 17 });
      const nd = T(d.need, [L[k].cx, L[k].labY + 24 * ui], { valign: 'top', width: L[k].labW, size: ctx.narrow ? 13 : 15, color: K.muted });
      return { mobs, nm, nd };
    });
    await ctx.play(LaggedStart(S.names.map((f) => AnimGroup([FIG.showMini(f.mobs), Write(f.nm, { runTime: 0.5 }), FadeIn(f.nd, { runTime: 0.8 })])), { lagRatio: 0.45 }));
  });

  const SORT_CARDS = [{ id: 'quad', text: 'Quadrilateral' }, { id: 'para', text: 'Parallelogram' }, { id: 'rhom', text: 'Rhombus' }, { id: 'rect', text: 'Rectangle' }, { id: 'trap', text: 'Trapezoid' }];
  const SORT_BINS = [{ id: 'fits', text: 'Fits a square' }, { id: 'not', text: 'Doesn’t fit' }];
  const SORT_KEY = { quad: 'fits', para: 'fits', rhom: 'fits', rect: 'fits', trap: 'not' };
  const sorter = (ctx, counter) => W.sorter(ctx.scene, SORT_CARDS, SORT_BINS, { size: ctx.narrow ? 14 : 16, counter });
  beat('hook-sort', {
    learn: 'Which names fit one little square of the picture? Drag each name card into “Fits a square” or “Doesn’t fit.” We’ll check at the end.',
    teach: 'Drag each name card to Fits or Doesn’t fit.',
    ask: 'Which of the names quadrilateral, parallelogram, rhombus, rectangle and trapezoid fit a square?',
    answer: 'Held until the end of the lesson: every name but trapezoid fits.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.sorter = sorter(ctx, false));
    camNow(ctx, spec([-1.6, -1.6, 1.6, 1.6], { ins: { bottom: w.inset().bottom }, maxS: 60 }));
    S.tile = tileMob(FIG.squarePts([0, 0], 2.6));
    await ctx.play(AnimGroup([FadeIn(S.tile, { runTime: 0.6 }), w.show()]));
    S.sort = await ctx.ask(w, { default: Object.assign({}, SORT_KEY) });
    say(ctx, 'Saved: we’ll check your sort at the end. First, a closer look at rectangles and rhombuses, starting with the rectangle.', 'Your sort is saved for the end.');
    // the little square's outline runs once around: the sort is held for it
    await ctx.play(pathFlash(FIG.squarePts([0, 0], 2.6), K.text, true, 2.4));
  });

  // ================================================================== the rectangle
  const RECT_SPEC = (ctx, ins, roomy = false) => spec(roomy ? WD.RECT_BOX : WD.RECT_TIGHT, { topPx: 26, botPx: 26, ins, maxS: 70 });
  const newRect = (ctx) => CH7.shape(ctx.scene, WD.RECT, { mode: 'rectangle', range: WD.RECT_RANGE, minSide: 1, minAngle: 20, poly: polyOpts(ctx) });
  const PARS = (P) => [P.par('AB', 1, { color: K.gold }), P.par('DC', 1, { color: K.gold }), P.par('AD', 2, { color: K.pink }), P.par('BC', 2, { color: K.pink })];
  const TICKS = (P, o = {}) => {
    const at = o.at ?? 0.28;
    return [P.ticks('AB', 1, { color: K.gold, at }), P.ticks('DC', 1, { color: K.gold, at }), P.ticks('AD', 2, { color: K.pink, at }), P.ticks('BC', 2, { color: K.pink, at })];
  };
  beat('rect-recall', {
    learn: 'Start with rectangle ABCD: all four angles equal. By the Rectangle Corollary, each one is a right angle, 90°, marked by a small square.',
    teach: 'A rectangle: four right angles.',
    ask: 'What is a rectangle, and what does the Rectangle Corollary say about its angles?',
    answer: 'A rectangle is a quadrilateral whose four angles are all equal. By the Rectangle Corollary, each of them is a right angle, 90°.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, RECT_SPEC(ctx));
    const sh = (S.sh = newRect(ctx)), P = sh.poly;
    await ctx.play(P.show());
    S.rights = ['A', 'B', 'C', 'D'].map((v) => rightMark(ctx, P, v));
    await ctx.play(LaggedStart(S.rights.map((m) => m.show()), { lagRatio: 0.4 }));
  });

  const RP_SAY = {
    yes: 'Yes, every one: however it stretches, the dashed lines stay parallel in pairs. Its equal angles pass one of our tests. Next: which.',
    some: 'Every rectangle, long or nearly square, is one: the dashed lines stay parallel in pairs. Its equal angles pass a test. Next: which.',
    no: 'Every rectangle is one: however it stretches, the dashed lines stay parallel in pairs. Its equal angles pass a test. Next: which.',
  };
  beat('rect-para-guess', {
    learn: 'Is every rectangle a parallelogram, with both pairs of opposite sides parallel? Tap Yes, No or Only some in the boxes below.',
    teach: 'Tap Yes, No or Only some below.',
    ask: 'Is every rectangle a parallelogram?',
    answer: 'Yes. However a rectangle is stretched, its opposite sides stay parallel; its equal angles pass the Opposite Angles Test.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }, { id: 'some', text: 'Only some rectangles' }]));
    await ctx.play(cam(ctx, RECT_SPEC(ctx, { bottom: w.inset().bottom }, true), { runTime: 0.7 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, RP_SAY[g] || RP_SAY.yes, 'Every rectangle is a parallelogram.');
    await ctx.play(w.reveal('yes'));
    // the rectangle stretches through two shapes and back; dashed lines along its sides stay parallel in pairs
    S.lines = sideLines(ctx, P, WD.RECT_BOX, { bottom: w.inset().bottom });
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.6 }))));
    for (const to of [...WD.RECT_MORPH, WD.RECT]) await ctx.play(P.morph(to, { runTime: 1 }));
    await ctx.play(unmorph(P));
    await ctx.play(fadeAnim(S.lines, 0.4));
    S.lines = null;
  });

  const RECT_CARD_SPEC = (ctx) => (ins) => RECT_SPEC(ctx, ins);
  beat('rect-para-arcs', {
    learn: 'All four angles are equal, so both pairs of opposite angles are equal too: ∡A = ∡C and ∡B = ∡D. The arcs mark the two pairs.',
    teach: 'Opposite angles equal, in two pairs.',
    ask: 'Why are the opposite angles of a rectangle equal?',
    answer: 'All four angles of a rectangle are equal, so in particular ∡A = ∡C and ∡B = ∡D: both pairs of opposite angles are equal.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.opts.hide(), ...S.rights.map((m) => m.hide())]));
    S.opts = null;
    S.arc = { A: amark(ctx, P, 'A', K.teal), C: amark(ctx, P, 'C', K.teal), B: amark(ctx, P, 'B', K.lav, 2), D: amark(ctx, P, 'D', K.lav, 2) };
    await ctx.play(AnimGroup([S.arc.A.show(), S.arc.C.show()]));
    await ctx.play(AnimGroup([S.arc.B.show(), S.arc.D.show()]));
  });

  beat('rect-para', {
    learn: 'Both pairs of opposite angles are equal, so the Opposite Angles Test makes it a parallelogram: the *Rectangle Theorem*.',
    teach: 'Rectangle Theorem.',
    ask: 'Why is every rectangle a parallelogram, and what is the Rectangle Theorem?',
    answer: 'Both pairs of opposite angles of a rectangle are equal, so by the Opposite Angles Test it is a parallelogram. Rectangle Theorem: all rectangles are parallelograms.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.C.flash(), S.arc.B.flash(), S.arc.D.flash()]));
    S.card = await recallThenCard(ctx, CARDS.angles, CARDS.rect, RECT_CARD_SPEC(ctx), async () => {
      S.par = PARS(P);
      await ctx.play(AnimGroup([S.par[0].show(), S.par[1].show()]));
      await ctx.play(AnimGroup([S.par[2].show(), S.par[3].show()]));
    });
  });

  beat('rect-inherits', {
    learn: 'So a rectangle has every parallelogram property: its opposite sides are equal, and its diagonals bisect each other.',
    teach: 'Every parallelogram property holds.',
    ask: 'Which properties does a rectangle get from being a parallelogram?',
    answer: 'All of them: its opposite sides are equal, its opposite angles are equal, its consecutive angles are supplementary, and its diagonals bisect each other.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.card.hide(), ...Object.values(S.arc).map((a) => a.hide()), ...S.par.map((m) => m.hide()), cam(ctx, RECT_SPEC(ctx), { runTime: 0.7 })]));
    S.card = null; S.arc = null; S.par = null;
    S.ticks = TICKS(P);
    await ctx.play(AnimGroup([S.ticks[0].show(), S.ticks[1].show()]));
    await ctx.play(AnimGroup([S.ticks[2].show(), S.ticks[3].show()]));
    S.E = P.point('E', P.meet('A', 'C', 'B', 'D'), { dot: false, name: '' });
    S.ac = P.seg('A', 'C', { color: K.violet, width: lw(ctx) });
    S.db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(LaggedStart([Create(S.ac.line, { runTime: 0.8 }), Create(S.db.line, { runTime: 0.8 })], { lagRatio: 0.5 }));
    S.halves = [P.ticks('AE', 1, { color: K.violet }), P.ticks('EC', 1, { color: K.violet }), P.ticks('DE', 2, { color: K.text }), P.ticks('EB', 2, { color: K.text })];
    await ctx.play(AnimGroup([S.halves[0].show(), S.halves[1].show()]));
    await ctx.play(AnimGroup([S.halves[2].show(), S.halves[3].show()]));
  });

  const RD_SAY = {
    eq: 'Yes, AC = DB. Next, reshape the rectangle yourself and watch them stay equal.',
    dep: 'They’re equal in every rectangle, long or short. Next, reshape it yourself and watch.',
    ac: 'They’re equal. Flip the rectangle left to right, and AC lands exactly on DB. Next, reshape it and watch.',
    db: 'They’re equal. Flip the rectangle left to right, and DB lands exactly on AC. Next, reshape it and watch.',
  };
  beat('rect-diag-guess', {
    learn: 'Now compare the diagonals themselves: violet AC and white DB. How do their lengths compare? Tap one of the four choices below.',
    teach: 'Tap one of the four choices below.',
    ask: 'How do the lengths of the rectangle’s diagonals AC and DB compare?',
    answer: 'They are equal, AC = DB, in every rectangle.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'ac', text: 'AC is longer' }, { id: 'eq', text: 'AC = DB' }, { id: 'db', text: 'DB is longer' }, { id: 'dep', text: 'It depends on the rectangle' }]));
    await ctx.play(group([...S.halves.map((t) => t.hide()), ...S.ticks.map((t) => t.hide()), cam(ctx, RECT_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 })]));
    S.halves = null; S.ticks = null;
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    say(ctx, RD_SAY[g] || RD_SAY.eq, 'AC = DB.');
    await ctx.play(w.reveal('eq'));
    const P = S.sh.poly;
    await ctx.play(AnimGroup([segFlash(P.pt('A'), P.pt('C'), K.violet, 1), segFlash(P.pt('D'), P.pt('B'), K.text, 1)]));
  });

  const lenRow = (P, a, b, color) => ({ id: a + b, label: rm(a + b), value: () => P.length(a, b), color });
  const movedText = (sh) => `dots moved: ${Math.min(2, sh.moved())} of 2`;
  beat('rect-diag-drag', {
    learn: 'Drag the white dot at B along the bottom, then the one at D up and down; it stays a rectangle. Watch AC and DB above.',
    teach: 'Drag the white dots at B and D.',
    ask: 'As the rectangle changes shape, what happens to its diagonals?',
    answer: 'They change length, but always together: AC = DB every time.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const R = (S.read = CH7.readout(ctx.scene, [lenRow(P, 'A', 'C', K.violet), lenRow(P, 'D', 'B', K.text), { id: 'moved', text: () => movedText(sh), color: K.muted }]));
    let told = false;
    sh.on(() => {
      ctx.store.state = sh.draft;
      if (!told && sh.moved() >= 2) { told = true; say(ctx, 'AC and DB matched every time. But a few tries aren’t every rectangle: measuring isn’t proving. Next: why they must.', 'Equal every time, so far.'); }
      ctx.poke();
    });
    await ctx.play(AnimGroup([R.show(), cam(ctx, RECT_SPEC(ctx, R.inset(), true), { runTime: 0.7 })]));
    await runExplore(ctx, sh, () => sh.moved() >= 2, sh.handles);
  });

  // ---- why: what we need, where to look, then the proof
  beat('rect-diag-need', {
    learn: 'One way to prove two lengths equal: make them matching sides of congruent triangles. Which triangles have DB and AC as sides?',
    teach: 'Which triangles have DB and AC as sides?',
    ask: 'How can we prove DB = AC, and what do we need first?',
    answer: 'One way is through congruent triangles, whose corresponding sides are equal. First we need a triangle with side DB and one with side AC.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    sh.lock();
    await ctx.play(S.read.hide());
    S.read = null;
    // room for the proof's rows: on a phone the S.A.S. line is split into three, so five rows in all
    await ctx.play(AnimGroup([sh.reset({ runTime: 1 }), cam(ctx, RECT_SPEC(ctx, topIns(ctx, ctx.narrow ? 5 : 2)), { runTime: 1 })]));
    S.rows = [topLine(ctx, 0, `${rm('DB')} = ${vi(rm('AC'))}\\ \\ ?`, { color: K.muted })];
    await ctx.play(AnimGroup([Write(S.rows[0], { runTime: 0.8 }), segFlash(P.pt('D'), P.pt('B'), K.text, 1), segFlash(P.pt('A'), P.pt('C'), K.violet, 1)]));
  });

  beat('rect-diag-tri', {
    learn: 'Take △DAB, with side DB, and △CBA, with side CA. They overlap and share side AB: a free pair of equal sides.',
    teach: '△DAB and △CBA share side AB.',
    ask: 'Which two triangles contain the diagonals, and what do they share?',
    answer: '△DAB contains DB and △CBA contains CA. They overlap, and AB is a side of both: AB = AB, a free pair.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    S.sh1 = P.shade('DAB', { color: K.text, opacity: 0.15 });
    S.sh2 = P.shade('CBA', { color: K.violet, opacity: 0.18 });
    await ctx.play(AnimGroup([S.sh1.show(), pathFlash([P.pt('D'), P.pt('A'), P.pt('B'), P.pt('D')], K.text, false, 1.2)]));
    await ctx.play(AnimGroup([S.sh2.show(), pathFlash([P.pt('C'), P.pt('B'), P.pt('A'), P.pt('C')], K.violet, false, 1.2)]));
    await ctx.play(segFlash(P.pt('A'), P.pt('B'), K.text, 1));
  });

  beat('rect-diag-sas', {
    learn: 'DA = CB (opposite sides of a parallelogram), the angles at A and B are both right angles, and AB is shared. So △DAB ≅ △CBA by S.A.S.',
    teach: '△DAB ≅ △CBA by S.A.S.',
    ask: 'Why are △DAB and △CBA congruent?',
    answer: 'DA = CB (opposite sides of a parallelogram are equal), ∠DAB and ∠CBA are right angles, so equal, and AB = AB. Two sides and the angle between them: △DAB ≅ △CBA by S.A.S.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    await ctx.play(FadeOut(S.rows, { runTime: 0.4 }));
    S.ticks = [P.ticks('AD', 2, { color: K.pink, at: 0.3 }), P.ticks('BC', 2, { color: K.pink, at: 0.3 })];
    await ctx.play(AnimGroup([segFlash(pt('D'), pt('A'), K.pink, 0.9), segFlash(pt('C'), pt('B'), K.pink, 0.9), ...S.ticks.map((t) => t.show())]));
    S.rights = ['A', 'B'].map((v) => rightMark(ctx, P, v));
    await ctx.play(AnimGroup(S.rights.map((m) => m.show())));
    await ctx.play(segFlash(pt('A'), pt('B'), K.text, 0.9));
    // the three equal pairs: one row on a laptop; on a phone one row each, so they stay large enough to read
    const facts = [`${rm('DA')} = ${rm('CB')}`, `${mA(rm('DAB'))} = ${mA(rm('CBA'))} = ${deg('90')}`, `${rm('AB')} = ${rm('AB')}`];
    S.rows = ctx.narrow ? facts.map((f, k) => topLine(ctx, k, f)) : [topLine(ctx, 0, facts.join(',\\quad '))];
    await ctx.play(LaggedStart(S.rows.map((r) => Write(r, { runTime: 0.8 })), { lagRatio: 0.6 }));
    S.rows.push(topLine(ctx, S.rows.length, '\\triangle \\mathrm{DAB} \\cong \\triangle \\mathrm{CBA}'));
    await ctx.play(Write(S.rows[S.rows.length - 1], { runTime: 0.8 }));
  });

  beat('rect-diag-thm', {
    learn: 'So DB = CA, as matching parts of congruent triangles. A rectangle’s diagonals are equal: the *Rectangle Diagonals Theorem*.',
    teach: 'Rectangle Diagonals Theorem.',
    ask: 'Why is DB = CA, and what does the Rectangle Diagonals Theorem say?',
    answer: 'DB and CA are corresponding sides of the congruent triangles △DAB and △CBA, so DB = CA. Rectangle Diagonals Theorem: the diagonals of a rectangle are equal.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.sh1.hide(), S.sh2.hide()]));
    S.rows.push(topLine(ctx, S.rows.length, `${rm('DB')} = ${vi(rm('CA'))}`));
    await ctx.play(AnimGroup([segFlash(P.pt('D'), P.pt('B'), K.text, 1), segFlash(P.pt('C'), P.pt('A'), K.violet, 1), Write(S.rows[S.rows.length - 1], { runTime: 0.7 })]));
    await ctx.play(group([fadeAnim(S.rows, 0.5), ...S.ticks.map((t) => t.hide()), ...S.rights.map((m) => m.hide())]));
    S.rows = null; S.ticks = null; S.rights = null;
    S.card = await showCard(ctx, CARDS.rectDiag, RECT_CARD_SPEC(ctx));
  });

  beat('rect-diag-slant', {
    learn: 'The right angles were the key. This slanted parallelogram has none, and its diagonals differ: AC is 7.2 long, DB only 5.0.',
    teach: 'No right angles: unequal diagonals.',
    ask: 'Do the diagonals of every parallelogram have to be equal?',
    answer: 'No. The proof needed the right angles at A and B. A slanted parallelogram has none, and its diagonals here are 7.2 and 5.0.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const P = (S.slant = polyOf(ctx, WD.SLANT));
    const R = (S.read = CH7.readout(ctx.scene, [lenRow(P, 'A', 'C', K.violet), lenRow(P, 'D', 'B', K.text)]));
    camNow(ctx, spec(WD.SLANT_BOX, { topPx: 26, botPx: 26, ins: R.inset(), maxS: 70 }));
    await ctx.play(P.show());
    await ctx.play(AnimGroup(PARS(P).map((m) => m.show())));
    const ac = P.seg('A', 'C', { color: K.violet, width: lw(ctx) }), db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(LaggedStart([Create(ac.line, { runTime: 0.8 }), Create(db.line, { runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(R.show());
    await ctx.play(AnimGroup([R.flash('AC'), R.flash('DB')]));
  });

  // ================================================================== the rhombus
  const RHOM_SPEC = (ctx, ins, roomy = false) => spec(roomy ? WD.RHOM_BOX : WD.RHOM_TIGHT, { topPx: 26, botPx: 26, ins, maxS: 70 });
  const newRhom = (ctx) => CH7.shape(ctx.scene, WD.RHOM, { mode: 'hinge', range: { angle: WD.HINGE }, minSide: 1, minAngle: 20, poly: polyOpts(ctx) });
  // the rhombus swings about A from its own angle to `deg`, its sides keeping their length (the shape's vertices overridden)
  const swing = (P, d0, d1, runTime = 1) => new Anim({ runTime, rateFunc: E.rate.smooth }, {
    update: (a) => { const r = FIG.rhomAt(lerp(d0, d1, a)); for (const id of P.ids) P._vertex(id).over = r[id]; },
    finish: () => { const r = FIG.rhomAt(d1); for (const id of P.ids) P._vertex(id).over = r[id]; },
  });
  // the rhombus's ticks sit off center (at 0.3), so the parallel arrowheads at the side midpoints never cover them
  const RHOM_TICKS = (P, at = 0.5) => ['AB', 'BC', 'CD', 'DA'].map((id) => P.ticks(id, 1, { color: K.teal, at }));
  beat('rhombus', {
    learn: 'Next, a rhombus: all four sides equal, as the matching ticks show. Is a rhombus a parallelogram too? One of our tests may tell.',
    teach: 'A rhombus: four equal sides.',
    ask: 'What is a rhombus?',
    answer: 'A quadrilateral whose four sides are all equal.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, RHOM_SPEC(ctx));
    const sh = (S.rh = newRhom(ctx)), P = sh.poly;
    await ctx.play(P.show());
    S.rt = RHOM_TICKS(P, 0.3);
    await ctx.play(LaggedStart(S.rt.map((t) => t.show()), { lagRatio: 0.5 }));
  });

  const RHP_SAY = {
    sides: 'Yes. All we know is its sides: all four equal, so both pairs of opposite sides are equal. However it leans, it stays a parallelogram.',
    angles: 'That worked for the rectangle, whose angles we knew. For a rhombus we know only the sides: opposite sides equal, the Opposite Sides Test.',
    diag: 'We know nothing yet about its diagonals. We know its sides: both pairs of opposite sides equal, the Opposite Sides Test.',
  };
  beat('rhom-para-guess', {
    learn: 'Which of our tests proves a rhombus is a parallelogram, using only what we know about it? Tap one of the three tests below.',
    teach: 'Tap one of the three tests below.',
    ask: 'Which test proves directly that a rhombus is a parallelogram?',
    answer: 'The Opposite Sides Test: all four sides are equal, so both pairs of opposite sides are equal. Nothing is known yet about its angles or diagonals.',
  }, async (ctx) => {
    ctx.say();
    const P = S.rh.poly;
    const w = (S.opts = options(ctx, [{ id: 'sides', text: 'Opposite Sides Test' }, { id: 'angles', text: 'Opposite Angles Test' }, { id: 'diag', text: 'Diagonals Test' }]));
    await ctx.play(cam(ctx, RHOM_SPEC(ctx, { bottom: w.inset().bottom }, true), { runTime: 0.7 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sides' });
    say(ctx, RHP_SAY[g] || RHP_SAY.sides, 'The Opposite Sides Test.');
    await ctx.play(w.reveal('sides'));
    // the rhombus leans through two shapes and back, its sides equal; dashed lines along them stay parallel in pairs
    S.lines = sideLines(ctx, P, WD.RHOM_BOX, { bottom: w.inset().bottom });
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.6 }))));
    let d = 55;
    for (const to of [...WD.RHOM_MORPH, 55]) { await ctx.play(swing(P, d, to, 1.1)); d = to; }
    await ctx.play(unmorph(P));
    await ctx.play(fadeAnim(S.lines, 0.4));
    S.lines = null;
  });

  beat('rhom-para', {
    learn: 'AB = DC and AD = BC, so the Opposite Sides Test makes it a parallelogram: the *Rhombus Theorem*. So its diagonals bisect each other.',
    teach: 'Rhombus Theorem.',
    ask: 'Why is every rhombus a parallelogram, and what is the Rhombus Theorem?',
    answer: 'All four sides are equal, so AB = DC and AD = BC; by the Opposite Sides Test it is a parallelogram. Rhombus Theorem: all rhombuses are parallelograms. So it has every parallelogram property, including diagonals that bisect each other.',
  }, async (ctx) => {
    ctx.say();
    const P = S.rh.poly, pt = (v) => P.pt(v);
    await ctx.play(S.opts.hide());
    S.opts = null;
    S.card = await recallThenCard(ctx, CARDS.sides, CARDS.rhom, (ins) => RHOM_SPEC(ctx, ins), async () => {
      await ctx.play(AnimGroup([segFlash(pt('A'), pt('B'), K.teal, 0.9), segFlash(pt('D'), pt('C'), K.teal, 0.9)]));
      await ctx.play(AnimGroup([segFlash(pt('A'), pt('D'), K.teal, 0.9), segFlash(pt('B'), pt('C'), K.teal, 0.9)]));
      S.par = PARS(P);
      await ctx.play(AnimGroup(S.par.map((m) => m.show())));
    });
  });

  // E, the crossing of the diagonals, named in the wedge between EA and ED
  const eName = (P) => () => {
    const e = P.pt('E'), u = (k) => { const q = P.pt(k), d = Math.hypot(q[0] - e[0], q[1] - e[1]) || 1; return [(q[0] - e[0]) / d, (q[1] - e[1]) / d]; };
    const a = u('A'), d = u('D');
    return Math.atan2(a[1] + d[1], a[0] + d[0]) * 180 / Math.PI;
  };
  const RHD_SAY = {
    d90: 'Yes, 90°. Next, squash the rhombus yourself and watch the crossing stay square.',
    dep: 'It’s 90° in every rhombus, fat or thin. Next, squash it yourself and watch the crossing stay square.',
    d45: 'It’s 90°, in every rhombus; the small square marks it. Next, squash it and watch the crossing stay square.',
    d60: 'It’s 90°, a right angle, in every rhombus. Next, squash it and watch the crossing stay square.',
  };
  const crossAngle = (P) => {
    const e = P.pt('E'), a = P.pt('A'), b = P.pt('B');
    const h = (q) => Math.atan2(q[1] - e[1], q[0] - e[0]);
    let d = Math.abs(h(a) - h(b)) * 180 / Math.PI;
    if (d > 180) d = 360 - d;
    return d;
  };
  beat('rhom-diag-guess', {
    learn: 'Here are its diagonals, violet AC and white DB, crossing at E. What angle do they make there? Tap 45°, 60°, 90° or It depends below.',
    teach: 'Tap 45°, 60°, 90° or It depends below.',
    ask: 'At what angle do the diagonals of a rhombus cross?',
    answer: 'At 90°, in every rhombus: the diagonals are perpendicular.',
  }, async (ctx) => {
    ctx.say();
    const P = S.rh.poly;
    const w = (S.opts = options(ctx, [{ id: 'd45', text: '45°' }, { id: 'd60', text: '60°' }, { id: 'd90', text: '90°' }, { id: 'dep', text: 'It depends on the rhombus' }]));
    await ctx.play(group([S.card.hide(), ...S.par.map((m) => m.hide()), cam(ctx, RHOM_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 })]));
    S.card = null; S.par = null;
    S.E = P.point('E', () => lerpPt(P.pt('A'), P.pt('C'), 0.5), { dot: true, name: 'E', nameDeg: eName(P) });
    S.ac = P.seg('A', 'C', { color: K.violet, width: lw(ctx) });
    S.db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(LaggedStart([Create(S.ac.line, { runTime: 0.8 }), Create(S.db.line, { runTime: 0.8 })], { lagRatio: 0.5 }));
    await ctx.play(S.E.show());
    S.q = P.markAt('E', 'A', 'B', { color: K.muted, rpx: ctx.narrow ? 18 : 22, width: 2, label: '?', labelColor: K.muted, size: ctx.narrow ? 15 : 17, labelGap: 6 });
    await ctx.play(S.q.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'd90' });
    say(ctx, RHD_SAY[g] || RHD_SAY.d90, 'The diagonals cross at 90°.');
    await ctx.play(w.reveal('d90'));
    S.sq = P.markAt('E', 'A', 'B', { color: K.text, rpx: ctx.narrow ? 13 : 16, width: 2, right: 'auto', label: '' });
    await ctx.play(AnimGroup([S.q.hide(), S.sq.show()]));
  });

  const turnedText = (sh) => `∡A turned: ${Math.min(20, Math.round(sh.turned()))}° of 20°`;
  beat('rhom-diag-drag', {
    learn: 'Drag the white dot at D to squash or stretch the rhombus; its sides keep their length. Watch the angle where the diagonals cross.',
    teach: 'Drag the white dot at D.',
    ask: 'As the rhombus is squashed, what happens to the angle where its diagonals cross?',
    answer: '∡A changes, but the diagonals always cross at 90°.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.rh, P = sh.poly;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'A', label: mA(rm('A')), value: () => P.angle('A'), unit: '°', dp: 0 },
      { id: 'AEB', label: mA(rm('AEB')), value: () => crossAngle(P), unit: '°', dp: 0 },
      { id: 'turn', text: () => turnedText(sh), color: K.muted },
    ]));
    let told = false;
    sh.on(() => {
      ctx.store.state = sh.draft;
      if (!told && sh.turned() >= 20) { told = true; say(ctx, '∡A changed, but the diagonals kept crossing at 90°. Measuring isn’t proving, though. Next: why it must be so.', 'Always 90°, so far.'); }
      ctx.poke();
    });
    await ctx.play(AnimGroup([R.show(), cam(ctx, RHOM_SPEC(ctx, R.inset(), true), { runTime: 0.7 })]));
    await runExplore(ctx, sh, () => sh.turned() >= 20, sh.handles);
  });

  beat('rhom-diag-need', {
    learn: 'To prove BD ⊥ AC, we need a right angle at E. But all we know about a rhombus is lengths. What turns equal lengths into a right angle?',
    teach: 'Equal lengths to a right angle: how?',
    ask: 'What do we need to prove the diagonals perpendicular, and what do we know?',
    answer: 'A right angle where they cross. All we know is lengths: the four sides are equal. We need a fact that turns equal lengths into a right angle.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.rh;
    sh.lock();
    await ctx.play(S.read.hide());
    S.read = null;
    await ctx.play(AnimGroup([sh.reset({ runTime: 1 }), cam(ctx, RHOM_SPEC(ctx, topIns(ctx, 1)), { runTime: 1 })]));
    S.rows = [topLine(ctx, 0, `${rm('BD')} \\perp ${vi(rm('AC'))}\\ \\ ?`, { color: K.muted })];
    await ctx.play(AnimGroup([Write(S.rows[0], { runTime: 0.8 }), ...S.rt.map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.9 }))]));
  });

  // two sample points, each as far from A as from C (equal ticks), then the line through them: AC's perpendicular bisector
  beat('rhom-diag-idea', {
    learn: 'Recall: two points, each as far from A as from C, fix AC’s *perpendicular bisector*, the line through its middle at 90°.',
    teach: 'Equidistant Points Theorem.',
    ask: 'Which fact turns equal distances into a right angle?',
    answer: 'The Equidistant Points Theorem: two points, each the same distance from both ends of a segment, determine its perpendicular bisector, the line through the segment’s midpoint at right angles to it.',
  }, async (ctx) => {
    ctx.say();
    const P = S.rh.poly;
    await ctx.play(FadeOut(S.rows, { runTime: 0.4 }));
    S.rows = null;
    // everything but the diagonal AC, its ends and E steps back
    S.hidden = live(['AB', 'BC', 'CD', 'DA'].map((id) => P.side(id).line), S.rt.flatMap((t) => t.mobs), S.db.mobs, S.sq, ['B', 'D'].map((v) => P._vertex(v).nameMob));
    await ctx.play(FadeOut(S.hidden, { runTime: 0.6 }));
    S.card = await showCard(ctx, CARDS.equi, (ins) => RHOM_SPEC(ctx, ins));
    const e = WD.RHOM_E, a = WD.RHOM.A, c = WD.RHOM.C;
    const u = [(c[0] - a[0]), (c[1] - a[1])], L = Math.hypot(u[0], u[1]), n = [-u[1] / L, u[0] / L];
    const along = (k) => [e[0] + n[0] * k, e[1] + n[1] * k];
    S.demo = [];
    // each point's two dashed segments carry the same ticks (one for the first point, two for the second)
    for (const [k, nt] of [[0.75, 1], [-2.1, 2]]) {
      const q = along(k);
      const dot = new Dot(q, { r: 4, style: { fill: K.muted, stroke: 'none' }, z: 12 });
      const qa = Line(q, a, { stroke: K.muted, width: 1.5, dash: '4 4', z: 5 }), qc = Line(q, c, { stroke: K.muted, width: 1.5, dash: '4 4', z: 5 });
      const tk = [CH5.ticks(ctx.scene, q, a, nt, { color: K.muted, width: 1.5, len: 10 }), CH5.ticks(ctx.scene, q, c, nt, { color: K.muted, width: 1.5, len: 10 })];
      await ctx.play(AnimGroup([FadeIn(dot, { runTime: 0.3 }), Create(qa, { runTime: 0.7 }), Create(qc, { runTime: 0.7 })]));
      await ctx.play(AnimGroup(tk.map((t) => t.show())));
      S.demo.push(dot, qa, qc, ...tk.map((t) => t.mob));
    }
    // the two points fix a line: dashed, through both
    S.bis = dashed(along(-1), along(1), visBox(ctx, [-6, -4, 6, 4], S.card.inset()));
    await ctx.play(Create(S.bis, { runTime: 0.8 }));
    S.demoSq = P.markAt('E', 'C', 'D', { color: K.muted, rpx: ctx.narrow ? 12 : 15, width: 1.5, right: 'auto', label: '' });
    S.demo.push(S.demoSq);
    await ctx.play(S.demoSq.show());
  });

  beat('rhom-diag-proof', {
    learn: 'BA = BC, so B is as far from A as from C. DA = DC, so D is too. So line BD is the perpendicular bisector of AC: BD ⊥ AC.',
    teach: 'B and D are each as far from A as from C.',
    ask: 'Why is BD perpendicular to AC?',
    answer: 'The sides of a rhombus are equal, so BA = BC and DA = DC: B and D are each equidistant from A and C. By the Equidistant Points Theorem they determine the perpendicular bisector of AC, so BD ⊥ AC.',
  }, async (ctx) => {
    ctx.say();
    const P = S.rh.poly, pt = (v) => P.pt(v);
    await ctx.play(group([S.card.hide(), fadeAnim([S.demo, S.bis], 0.5)]));
    S.card = null; S.demo = null; S.bis = null;
    await ctx.play(AnimGroup([cam(ctx, RHOM_SPEC(ctx), { runTime: 0.6 }), FadeIn(S.hidden.filter((m) => m !== S.sq && !S.db.mobs.includes(m)), { runTime: 0.6 })]));
    // short gray dashed compass arcs about B (then D), of radius one side, crossing at A and at C: the same distance
    const B = pt('B'), D = pt('D'), r = WD.RHOM_SIDE;
    const hd = (from, to) => Math.atan2(to[1] - from[1], to[0] - from[0]) * 180 / Math.PI;
    const arcs = (ctr) => [pt('A'), pt('C')].map((q) => { const h = hd(ctr, q); return new E.Arc(ctr, r, h - 16, h + 16, { stroke: K.muted, width: 1.5, dash: '6 5', z: 3, n: 32 }); });
    S.circ = [...arcs(B), ...arcs(D)];
    await ctx.play(AnimGroup([segFlash(B, pt('A'), K.teal, 0.9), segFlash(B, pt('C'), K.teal, 0.9)]));
    await ctx.play(AnimGroup(S.circ.slice(0, 2).map((m) => Create(m, { runTime: 0.9 }))));
    await ctx.play(AnimGroup([segFlash(D, pt('A'), K.teal, 0.9), segFlash(D, pt('C'), K.teal, 0.9)]));
    await ctx.play(AnimGroup(S.circ.slice(2).map((m) => Create(m, { runTime: 0.9 }))));
    await ctx.play(AnimGroup([FadeIn(S.db.mobs.filter((m) => S.hidden.includes(m)), { runTime: 0.6 }), segFlash(D, B, K.text, 1)]));
    await ctx.play(FadeIn(S.sq, { runTime: 0.5 }));
  });

  beat('rhom-diag-thm', {
    learn: 'So the diagonals of every rhombus cross at right angles: they are perpendicular. That’s the *Rhombus Diagonals Theorem*.',
    teach: 'Rhombus Diagonals Theorem.',
    ask: 'What does the Rhombus Diagonals Theorem say?',
    answer: 'The diagonals of a rhombus are perpendicular.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAnim(S.circ, 0.5));
    S.circ = null;
    await ctx.play(Indicate(S.sq, { scale: 1.6, runTime: 0.9 }));
    S.card = await showCard(ctx, CARDS.rhomDiag, (ins) => RHOM_SPEC(ctx, ins));
  });

  // ================================================================== the square, and the family of names
  const SQ_SPEC = (ctx, ins) => spec(WD.SQUARE_BOX, { topPx: 10, botPx: 10, ins, maxS: 70 });
  beat('square', {
    learn: 'A square has all four sides equal and all four angles equal. So it’s a rhombus and a rectangle, and so a parallelogram too.',
    teach: 'A square: a rhombus and a rectangle.',
    ask: 'Why is a square a rhombus, a rectangle and a parallelogram?',
    answer: 'Its four sides are equal, so it is a rhombus; its four angles are equal, so it is a rectangle; and every rectangle (or rhombus) is a parallelogram.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const n = ctx.narrow, ui = ctx.uiScale;
    const ins = n ? { bottom: 70 * ui } : { right: 300 * ui };
    camNow(ctx, SQ_SPEC(ctx, ins));
    const P = (S.sqP = polyOf(ctx, WD.SQUARE, { names: false }));
    await ctx.play(P.show());
    const ticks = RHOM_TICKS(P), rights = ['A', 'B', 'C', 'D'].map((v) => rightMark(ctx, P, v));
    const cx = n ? centerX(ctx) : ctx.size.w - ctx.insets.right - 280 * ui, y0 = n ? ctx.size.h - ctx.insets.bottom - 62 * ui : (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2 - 34 * ui;
    const opt = { align: n ? 'center' : 'left', size: n ? 14 : 17 };
    S.sqLabs = [T('all sides equal: a rhombus', [cx, y0], opt), T('all angles equal: a rectangle', [cx, y0 + 30 * ui], opt), T('so, a parallelogram', [cx, y0 + 60 * ui], Object.assign({ color: K.muted }, opt))];
    await ctx.play(AnimGroup([LaggedStart(ticks.map((t) => t.show()), { lagRatio: 0.3 }), Write(S.sqLabs[0], { runTime: 0.7 })]));
    await ctx.play(AnimGroup([LaggedStart(rights.map((m) => m.show()), { lagRatio: 0.3 }), Write(S.sqLabs[1], { runTime: 0.7 })]));
    await ctx.play(Write(S.sqLabs[2], { runTime: 0.6 }));
  });

  // the family diagram; the small square waits outside the box (above it on a phone) until it is placed
  const FAM = ['quad', 'para', 'rect', 'rhom'];
  const famSq = (F) => (F.layout === 'tall' ? { c: [0, 6.0], s: 1.2, box: [-3.6, -8.05, 3.6, 6.8], dest: [0, 0.52], ds: 0.4 } : { c: [7.8, 1.6], s: 1.2, box: [-6.4, -3.6, 8.6, 3.6], dest: [-2.4, -1.35], ds: 0.36 });
  beat('family', {
    learn: 'Here each kind of quadrilateral is a region, as in an Euler diagram. Every rectangle and every rhombus lies inside the parallelograms.',
    teach: 'The families as regions.',
    ask: 'How do the families of quadrilaterals fit inside one another?',
    answer: 'The parallelograms are a region inside the quadrilaterals, and the rectangles and the rhombuses are regions inside the parallelograms (Rectangle Theorem, Rhombus Theorem). The two overlap.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const F = (S.fam = CH7.family(ctx.scene, { show: FAM }));
    const L = famSq(F);
    camNow(ctx, spec(L.box, { maxS: 60 }));
    await ctx.play(F.show(FAM));
  });

  const SQG_SAY = {
    square: 'Yes: in the overlap. A square is inside the rectangles and inside the rhombuses at once, so it has every property of both.',
    rect: 'Squares are rectangles, but they’re also rhombuses: all four sides are equal. They belong where the two circles overlap.',
    rhom: 'Squares are rhombuses, but they’re also rectangles: all four angles are equal. They belong where the two circles overlap.',
    para: 'Squares are parallelograms, but more: they’re rectangles and rhombuses both. They belong where those two circles overlap.',
    quad: 'Squares are quadrilaterals, but far more: rectangles and rhombuses both. They belong where those two circles overlap.',
  };
  beat('square-guess', {
    learn: 'Where in the diagram do the squares belong? Tap that spot inside the diagram, then the › arrow.',
    teach: 'Tap where squares belong.',
    ask: 'Where in the diagram of families do the squares belong?',
    answer: 'In the overlap of the rectangles and the rhombuses: a square is both at once, so it has every property of both.',
  }, async (ctx) => {
    ctx.say();
    const F = S.fam, L = famSq(F);
    const sq = (S.famSq = new PathMob(FIG.squarePts(L.c, L.s), { closed: true, stroke: K.text, width: 2, z: 8, join: 'miter' }));
    const q = (S.famQ = new Label('?', { at: [L.c[0], L.c[1]], size: 22, color: K.muted, z: 9 }));
    await ctx.play(AnimGroup([Create(sq, { runTime: 0.7 }), FadeIn(q, { runTime: 0.6 })]));
    const w = (S.famW = F.choice({ ids: ['quad', 'para', 'rect', 'rhom', 'square'] }));
    const g = await ctx.ask(w, { default: 'square' });
    say(ctx, SQG_SAY[g] || SQG_SAY.square, 'Squares: rectangle and rhombus at once.');
    await ctx.play(w.reveal('square'));
    await ctx.play(F.add('square'));
    await ctx.play(AnimGroup([FadeOut(q, { runTime: 0.4 }), Transform(sq, { pts: FIG.squarePts(L.dest, L.ds) }, { runTime: 1.2 })]));
  });

  beat('square-diag', {
    learn: 'So a square needs no new theorems. Its diagonals are equal (a rectangle), perpendicular (a rhombus), and bisect each other.',
    teach: 'A square’s diagonals: all three at once.',
    ask: 'What can we say about the diagonals of a square?',
    answer: 'They are equal (a square is a rectangle), perpendicular (it is a rhombus) and bisect each other (it is a parallelogram).',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, SQ_SPEC(ctx));
    const P = (S.sqP = polyOf(ctx, WD.SQUARE));
    await ctx.play(P.show());
    const ticks = RHOM_TICKS(P);
    await ctx.play(AnimGroup(ticks.map((t) => t.show())));
    P.point('E', [0, 0], { dot: false, name: '' });
    const ac = P.seg('A', 'C', { color: K.violet, width: lw(ctx) }), db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(LaggedStart([Create(ac.line, { runTime: 0.8 }), Create(db.line, { runTime: 0.8 })], { lagRatio: 0.5 }));
    const halves = [P.ticks('AE', 1, { color: K.violet, at: 0.4 }), P.ticks('EC', 1, { color: K.violet, at: 0.6 }), P.ticks('DE', 1, { color: K.text, at: 0.4 }), P.ticks('EB', 1, { color: K.text, at: 0.6 })];
    await ctx.play(AnimGroup([segFlash(P.pt('A'), P.pt('C'), K.violet, 0.9), segFlash(P.pt('D'), P.pt('B'), K.text, 0.9)]));
    await ctx.play(AnimGroup(halves.map((t) => t.show())));
    const sq = P.markAt('E', 'C', 'D', { color: K.text, rpx: ctx.narrow ? 13 : 16, width: 2, right: 'auto', label: '' });
    await ctx.play(sq.show());
  });

  // ================================================================== the converse: perpendicular diagonals
  const CROSS_SPEC = (ctx, ins) => spec(WD.CROSS_BOX, { topPx: 10, botPx: 10, ins, maxS: 70 });
  const newCross = (ctx) => CH7.cross(ctx.scene, { at: WD.CROSS.at, locks: { perp: true }, a: WD.CROSS.a, b: WD.CROSS.b, range: WD.CROSS.range, sides: { width: lw(ctx) } });
  const KG_SAY = {
    no: 'Right: it needn’t be. Perpendicular diagonals that don’t bisect each other give other shapes. Next: make one.',
    yes: 'Tempting, but no. A rhombus’s diagonals are perpendicular, but the converse fails. Next: build a shape that shows why.',
  };
  beat('kite-guess', {
    learn: 'A rhombus has perpendicular diagonals. The converse: if a quadrilateral does, must it be a rhombus? Tap Yes or No below.',
    teach: 'Tap Yes or No below.',
    ask: 'If the diagonals of a quadrilateral are perpendicular, must it be a rhombus?',
    answer: 'No. Perpendicular diagonals that do not bisect each other make other shapes, such as a kite.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }], { layout: 'row' }));
    camNow(ctx, CROSS_SPEC(ctx, { bottom: w.inset().bottom }));
    const X = (S.X = newCross(ctx));
    const hm = new Set(X.handles.flatMap((H) => H.mobs)), pm = new Set(X.poly.mobs);
    const lines = [X.diagonals.a.line, X.diagonals.b.line];
    const rest = X.mobs.filter((m) => m && !hm.has(m) && !pm.has(m) && !lines.includes(m));
    await ctx.play(LaggedStart(lines.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.5 }));
    await ctx.play(FadeIn(rest, { runTime: 0.5 }));
    X.poly.point('E', X.p('E'), { dot: false, name: '' });
    S.xsq = X.poly.markAt('E', 'A', 'B', { color: K.text, rpx: ctx.narrow ? 13 : 16, width: 2, right: 'auto', label: '' });
    await ctx.play(S.xsq.show());
    await ctx.play(X.showSides());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    say(ctx, KG_SAY[g] || KG_SAY.no, 'No: perpendicular isn’t enough.');
    await ctx.play(w.reveal('no'));
    // the perpendicular crossing, the one thing these diagonals promise, pulses
    await ctx.play(AnimGroup([segFlash(X.poly.pt('A'), X.poly.pt('C'), K.violet, 1.6), segFlash(X.poly.pt('B'), X.poly.pt('D'), K.text, 1.6)]));
  });

  const diffText = (X) => { const h = X.halves(); return `EA and EC differ by ${Math.min(0.5, Math.abs(h.EA - h.EC)).toFixed(1)} of 0.5`; };
  beat('kite-explore', {
    learn: 'Drag the white dot at A or C along its diagonal; the diagonals stay perpendicular. Make EA and EC clearly different, then look at the sides.',
    teach: 'Drag the white dot at A or C.',
    ask: 'Can a quadrilateral with perpendicular diagonals fail to be a rhombus?',
    answer: 'Yes. With EA and EC unequal, the diagonals are still perpendicular, but the sides are no longer all equal.',
  }, async (ctx) => {
    ctx.tint([['EA', K.violet, 'text'], ['EC', K.violet, 'text']]);
    ctx.say();
    const X = S.X, P = X.poly;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const half = (id, a, b, color) => ({ id, label: rm(id), value: () => P.length(a, b), color });
    const R = (S.read = CH7.readout(ctx.scene, [half('EA', 'E', 'A', K.violet), half('EC', 'E', 'C', K.violet), half('EB', 'E', 'B', K.text), half('ED', 'E', 'D', K.text),
      { id: 'AEB', label: mA(rm('AEB')), value: () => X.angle(), unit: '°', dp: 0 }, { id: 'diff', text: () => diffText(X), color: K.muted }]));
    const done = () => { const h = X.halves(); return Math.abs(h.EA - h.EC) >= 0.5 - 1e-9; };
    let told = false;
    X.on(() => {
      ctx.store.state = X.draft;
      if (!told && done()) { told = true; say(ctx, 'The diagonals are still perpendicular, but the sides aren’t all equal: not a rhombus. Perpendicular diagonals alone aren’t enough.', 'Not a rhombus.'); }
      ctx.poke();
    });
    await ctx.play(cam(ctx, CROSS_SPEC(ctx, R.inset()), { runTime: 0.7 }));
    await ctx.play(R.show());
    await runExplore(ctx, X, done, X.handles);
  });

  // ================================================================== your turn: rectangle JAME
  const JAME_SPEC = (ctx, ins) => spec(WD.JAME_BOX, { topPx: 20, botPx: 20, ins, maxS: 70 });
  const YT_SAY = {
    p50: 'Yes. SE is half of AE, which equals JM, so SE = JS = 13. The perimeter is 13 + 13 + 24 = 50.',
    cant: 'Tempting: SE isn’t given. But the rectangle’s diagonals settle it. Next: how.',
    p37: '37 = 13 + 24 adds only two sides. △JSE has a third side, SE, and it is 13 too: 13 + 13 + 24 = 50.',
    p68: '68 is the perimeter of the whole rectangle, 2 · (10 + 24). △JSE’s sides are JS, SE and JE: 13 + 13 + 24 = 50.',
  };
  beat('your-turn', {
    learn: 'Your turn. In rectangle JAME, JA = 10, JE = 24, JS = 13. What is the perimeter of △JSE? Tap 37, 50, 68 or Can’t tell.',
    teach: 'Tap 37, 50, 68 or Can’t tell below.',
    ask: 'In rectangle JAME, the diagonals JM and AE meet at S; JA = 10, JE = 24, JS = 13. What is the perimeter of △JSE?',
    answer: '50. The diagonals of a rectangle are equal and bisect each other, so SE = JS = 13, and 13 + 13 + 24 = 50.',
  }, async (ctx) => {
    // JS is drawn violet (the segment, its 13 and the rows), so its name is violet in the words too
    ctx.tint([['EA', null], ['EC', null], ['JS', K.violet, 'text']]);
    ctx.say();
    await wipe(ctx);
    const w = (S.opts = options(ctx, [{ id: 'p37', text: '37' }, { id: 'p50', text: '50' }, { id: 'p68', text: '68' }, { id: 'cant', text: 'Can’t tell' }], { layout: ctx.narrow ? undefined : 'row', markWrong: true }));
    camNow(ctx, JAME_SPEC(ctx, merge(topIns(ctx, 1), { bottom: w.inset().bottom })));
    const P = (S.jame = polyOf(ctx, WD.JAME));
    await ctx.play(P.show());
    const sPt = P.point('S', WD.JAME_S, { dot: true, name: 'S', nameDeg: 270 });
    const sz = ctx.narrow ? 15 : 17;
    S.jh = {
      JS: P.seg('J', 'S', { color: K.violet, width: lw(ctx), label: '13', labelColor: K.violet, side: -1, size: sz }),
      SM: P.seg('S', 'M', { color: K.violet, width: lw(ctx) }),
      AS: P.seg('A', 'S', { color: K.text, width: lw(ctx) }),
      SE: P.seg('S', 'E', { color: K.text, width: lw(ctx) }),
    };
    await ctx.play(LaggedStart([AnimGroup([Create(S.jh.JS.line, { runTime: 0.5 }), Create(S.jh.SM.line, { runTime: 0.5 })]), AnimGroup([Create(S.jh.AS.line, { runTime: 0.5 }), Create(S.jh.SE.line, { runTime: 0.5 })])], { lagRatio: 0.6 }));
    await ctx.play(sPt.show());
    P.seg('J', 'A', { label: '10', size: sz });
    P.seg('E', 'J', { label: '24', size: sz });
    await ctx.play(AnimGroup([Write(P.side('JA').label, { runTime: 0.5 }), Write(P.side('EJ').label, { runTime: 0.5 }), Write(S.jh.JS.label, { runTime: 0.5 })]));
    S.jsh = P.shade('JSE', { color: K.text, opacity: 0.15 });
    await ctx.play(S.jsh.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p50' });
    say(ctx, YT_SAY[g] || YT_SAY.p50, '13 + 13 + 24 = 50.');
    await ctx.play(w.reveal('p50'));
    await ctx.play(pathFlash([P.pt('J'), WD.JAME_S, P.pt('E'), P.pt('J')], K.text, false, 1.4));
  });

  beat('your-turn-why', {
    learn: 'A rectangle’s diagonals are equal, and they bisect each other. So all four halves match: SE = JS = 13, and 13 + 13 + 24 = 50.',
    teach: 'Equal diagonals that bisect: SE = 13.',
    ask: 'How do we know SE, which isn’t given?',
    answer: 'AE = JM (Rectangle Diagonals Theorem), and each diagonal is cut in half at S (the diagonals of a parallelogram bisect each other). So all four halves are equal: SE = JS = 13, and the perimeter of △JSE is 13 + 13 + 24 = 50.',
  }, async (ctx) => {
    ctx.say();
    const P = S.jame, pt = (v) => P.pt(v), s0 = WD.JAME_S;
    await ctx.play(group([S.opts.hide(), cam(ctx, JAME_SPEC(ctx, topIns(ctx, 3)), { runTime: 0.7 })]));
    S.opts = null;
    S.rows = [topLine(ctx, 0, `${rm('AE')} = ${vi(rm('JM'))}`)];
    await ctx.play(AnimGroup([segFlash(pt('A'), pt('E'), K.text, 1.1), segFlash(pt('J'), pt('M'), K.violet, 1.1), Write(S.rows[0], { runTime: 0.7 })]));
    const ticks = [P.ticks('JS', 1, { color: K.violet, at: 0.3 }), P.ticks('SM', 1, { color: K.violet }), P.ticks('AS', 1, { color: K.text }), P.ticks('SE', 1, { color: K.text, at: 0.7 })];
    await ctx.play(LaggedStart(ticks.map((t) => t.show()), { lagRatio: 0.3 }));
    S.rows.push(topLine(ctx, 1, `${rm('SE')} = ${vi(rm('JS'))}`));
    await ctx.play(Write(S.rows[1], { runTime: 0.6 }));
    // the 13 written on JS flies down into the row: SE = 13
    const to = topLine(ctx, 1, `${rm('SE')} = 13`);
    await ctx.play(TransformMatchingTex(S.rows[1], to, { extra: [S.jh.JS.label], key: [[vi(rm('JS')), null]], runTime: 1.3 }));
    S.rows[1] = to;
    S.jh.SE.set({ label: '13', labelColor: K.text, side: -1, size: ctx.narrow ? 15 : 17 });
    await ctx.play(Write(S.jh.SE.label, { runTime: 0.5 }));
    S.rows.push(topLine(ctx, 2, `${vi(rm('JS'))} + ${rm('SE')} + ${rm('JE')} = 13 + 13 + 24 = 50`));
    await ctx.play(AnimGroup([Write(S.rows[2], { runTime: 1 }), pathFlash([pt('J'), s0, pt('E'), pt('J')], K.text, false, 1.4)]));
  });

  // ================================================================== back to the picture
  const RES_BOX = WD.TILE.wide.box;
  const RES_SAY = {
    all: 'All five match: a square is a parallelogram, a rhombus and a rectangle at once. Not a trapezoid: it has two parallel pairs, not one.',
    some: 'The blue names show where your misplaced cards belong. A square is all four other names at once; not a trapezoid: it has two parallel pairs.',
  };
  beat('resolve', {
    learn: RES_SAY.all,
    teach: 'Every name fits but trapezoid.',
    ask: 'Which names fit one little square of the picture?',
    answer: 'Quadrilateral, parallelogram, rhombus and rectangle all fit: a square has four equal sides and four equal angles, so it is a rhombus and a rectangle, and so a parallelogram. Trapezoid does not: a trapezoid has exactly one pair of parallel sides, a square two.',
  }, async (ctx) => {
    ctx.tint([['JS', null]]);
    await wipe(ctx);
    const pick = S.sort || SORT_KEY;
    const w = (S.sorter = sorter(ctx, true));
    const right = Object.keys(SORT_KEY).every((k) => pick[k] === SORT_KEY[k]);
    say(ctx, right ? RES_SAY.all : RES_SAY.some, 'Every name fits but trapezoid.');
    S.gap = GAP;
    camNow(ctx, spec(RES_BOX, { ins: { bottom: w.inset().bottom }, maxS: 60 }));
    S.port = makePortrait();
    const L = WD.TILE.wide;
    S.tile = tileMob(FIG.squarePts(L.c, L.side));
    await ctx.play(AnimGroup([FadeIn(S.port.flat(), { runTime: 0.6 }), FadeIn(S.tile, { runTime: 0.6 })]));
    w.setDraft(pick);
    w.lock();
    await ctx.play(w.show());
    await ctx.play(w.reveal(SORT_KEY));
  });

  beat('resolve-picture', {
    learn: 'Each little square’s diagonals are equal, perpendicular and bisecting. The whole picture’s are equal but not perpendicular.',
    teach: 'Each square has every property.',
    ask: 'What do the theorems say about the diagonals of one little square, and of the whole picture?',
    answer: 'A little square’s diagonals are equal, perpendicular and bisect each other. The whole picture is a rectangle, not a square: its diagonals are equal and bisect each other, but are not perpendicular.',
  }, async (ctx) => {
    ctx.say();
    const keep = new Set([...S.port.flat(), S.tile]);
    await ctx.play(FadeOut(ctx.scene.mobs.filter((m) => !keep.has(m)), { runTime: 0.6 }));
    await ctx.play(cam(ctx, spec(RES_BOX, { maxS: 60 }), { runTime: 0.8 }));
    const L = WD.TILE.wide, q = FIG.squarePts(L.c, L.side), c = L.c, w = lw(ctx);
    // the light square dims, so white marks on it can be seen
    const dim = new PathMob(q, { closed: true, stroke: K.text, width: 2, z: 11, join: 'miter', style: { fill: '#000000', fillOpacity: 0.6 } });
    await ctx.play(FadeIn(dim, { runTime: 0.5 }));
    const P = (S.tq = CH7.poly(ctx.scene, ['A', 'B', 'C', 'D'].map((id, k) => ({ id, p: q[k], name: '' })), polyOpts(ctx, { z: 12 })));
    P.point('E', c, { dot: false, name: '' });
    const ac = P.seg('A', 'C', { color: K.violet, width: w, z: 12 }), db = P.seg('D', 'B', { color: K.text, width: w, z: 12 });
    await ctx.play(LaggedStart([Create(ac.line, { runTime: 0.7 }), Create(db.line, { runTime: 0.7 })], { lagRatio: 0.5 }));
    const ht = [P.ticks('AE', 1, { color: K.violet, at: 0.4 }), P.ticks('EC', 1, { color: K.violet, at: 0.6 }), P.ticks('DE', 1, { color: K.text, at: 0.4 }), P.ticks('EB', 1, { color: K.text, at: 0.6 })];
    const sq = P.markAt('E', 'C', 'D', { color: K.text, rpx: ctx.narrow ? 10 : 13, width: 2, right: 'auto', label: '' });
    await ctx.play(AnimGroup([...ht.map((t) => t.show()), sq.show()]));
    // the whole picture: a rectangle; its diagonals are equal and bisect each other, but cross at a slant
    const b = PORT_BOX;
    const R = (S.fr = CH7.poly(ctx.scene, [['A', [b[0], b[1]]], ['B', [b[2], b[1]]], ['C', [b[2], b[3]]], ['D', [b[0], b[3]]]].map(([id, p]) => ({ id, p, name: '' })), polyOpts(ctx, { z: 12 })));
    await ctx.play(R.show({ runTime: 0.6 }));
    R.point('E', [0, 0], { dot: false, name: '' });
    const rac = R.seg('A', 'C', { color: K.violet, width: w, z: 12 }), rdb = R.seg('D', 'B', { color: K.text, width: w, z: 12 });
    await ctx.play(LaggedStart([Create(rac.line, { runTime: 0.8 }), Create(rdb.line, { runTime: 0.8 })], { lagRatio: 0.5 }));
    const rt = [R.ticks('AE', 1, { color: K.violet, at: 0.4 }), R.ticks('EC', 1, { color: K.violet, at: 0.6 }), R.ticks('DE', 1, { color: K.text, at: 0.4 }), R.ticks('EB', 1, { color: K.text, at: 0.6 })];
    await ctx.play(AnimGroup(rt.map((t) => t.show())));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Every rectangle and every rhombus is a parallelogram (Rectangle Theorem, Rhombus Theorem).',
    'The diagonals of a rectangle are equal (Rectangle Diagonals Theorem).',
    'The diagonals of a rhombus are perpendicular (Rhombus Diagonals Theorem).',
    'A square is a rectangle and a rhombus, so it has every one of these properties.',
    'Perpendicular diagonals alone don’t make a rhombus.',
  ];
  const KEEP_ICONS = ['rect-para', 'rect-diag', 'rhom-diag', 'square', 'kite'];
  beat('takeaway', {
    learn: 'To keep: rectangles and rhombuses are parallelograms. Diagonals: equal in a rectangle, perpendicular in a rhombus, both in a square.',
    teach: 'What to keep from this lesson.',
    ask: 'What are the main ideas of this lesson?',
    answer: 'Every rectangle and every rhombus is a parallelogram, so each has all the parallelogram properties. A rectangle’s diagonals are also equal; a rhombus’s are also perpendicular. A square is both, so it has every one of these properties. The converse fails: perpendicular diagonals alone do not make a rhombus.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const rows = (S.keep = list(ctx, KEEP, null, (k, x, y, w) => FIG.mini(KEEP_ICONS[k], x, y, w)));
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FIG.showMini(r.slice(0, -1)), Write(r[r.length - 1], { runTime: 0.9 })])), { lagRatio: 0.5 }));
  });

  beat('teaser', {
    learn: 'Next: what’s left here is a trapezoid made of three triangles. Can it be cut into four pieces exactly alike? A puzzle with a neat answer.',
    teach: 'Next: Trapezoids.',
    ask: 'Can a trapezoid made of three equal triangles be cut into four identical pieces?',
    answer: 'Open; the next lesson, on trapezoids, ends with this puzzle.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, spec(WD.TRI_BOX, { maxS: 60 }));
    const t = FIG.triangle(ctx);
    await ctx.play(Create(t.outline, { runTime: 1 }));
    await ctx.play(LaggedStart(t.cuts.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    // the outline and the top cut give way to the trapezoid and the small top triangle, drawn the same
    await ctx.play(new Anim({ runTime: 0.01 }, {
      finish: () => { for (const m of [t.outline, t.cuts[0]]) if (m.scene) ctx.scene.remove(m); for (const m of [t.trap, t.top]) if (!m.scene) ctx.scene.add(m); },
    }));
    await ctx.play(AnimGroup([Shift(t.top, [0, 1.6], { runTime: 1.2 }), FadeOut(t.top, { runTime: 1.2 })]));
    await ctx.play(pathFlash(t.trap.pts, K.text, true, 1.3));
  });

  void Dot; void Label; void PathMob; void lerpPt; void tc;
  root.LESSON = { title: 'Rectangles, Rhombuses, and Squares', beats, tint: TINT };
})(window);
