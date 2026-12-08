// "Quadrilaterals That Are Parallelograms": the opening quote, then the beats, written for someone meeting the topic for the
// first time: every side, angle and mark is on screen before it is named or asked about, one idea per beat, a reason after
// each reveal, and before each proof a beat on what we need and a beat that asks how to get it.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (room) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the marks on AB and DC (the back wall's upright edges, BC and UI in BUIC), pink those on AD
// and BC (the wall's floor and ceiling edges, BU and CI in BUIC); the sides themselves are drawn white, so their names stay
// white in the rows and the words; teal ∠1 = ∠2 and ∠A = ∠C, lavender ∠3 = ∠4 and ∠B = ∠D, violet the
// diagonal AC and its halves; DB, the room and the points are white, the people gray.
// The learner's guess yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { tc, lerp, lerpPt } = FIG;
  // Colors in the words: an angle named in a caption has its arc's color, the violet diagonal AC and its halves are violet.
  // Sides are drawn white (their marks carry the color), so side names stay white in the words.
  const TINT = [
    ...['1', '2', 'A', 'C'].flatMap((x) => [[`∡${x}`, K.teal, 'text'], [`∠${x}`, K.teal, 'text']]),
    ...['3', '4', 'B', 'D'].flatMap((x) => [[`∡${x}`, K.lav, 'text'], [`∠${x}`, K.lav, 'text']]),
    ...['AC', 'AE', 'EC', 'CE', 'EA'].map((x) => [x, K.violet, 'text']),
  ];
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

  // A caption must not wrap inside an equation ("∡1 =" at a line's end, "∡2" on the next): each =, +, ∥ or ≅ that stands
  // as a word is tied, with the words on both sides of it, into one span that does not wrap.
  const OPS = new Set(['=', '+', '−', '≅', '∥']);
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
    try { await Promise.race([Promise.all(['700', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'Opposite Sides Parallel Equal Angles Diagonals Test'))), wait]); } catch (e) { /* measure anyway */ }
  }

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const rm = (s) => `\\mathrm{${s}}`;
  const tl = (s) => tc(K.teal, s), lv = (s) => tc(K.lav, s), vi = (s) => tc(K.violet, s);
  const deg = (s) => `${s}^{\\circ}`;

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
  // a gray dashed line from q onward, away from p, to the edge of the box
  function beyond(p, q, box) {
    const s = G.clipLine(p, q, box);
    return Line(q, s ? s[1] : q, { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 });
  }

  // ---- the working of a computation: rows beside the figure on a wide stage (left-aligned), above it on a narrow one
  // (centered); a row rewritten in place with TransformMatchingTex lands where a fresh row would, and the kept symbols move there
  const NOTE_SLOTS = 4;
  function notesFrame(ctx) {
    const ui = ctx.uiScale, lh = lineH(ctx);
    if (ctx.narrow) {
      const top = ctx.insets.top + 4;
      return { ins: { top: NOTE_SLOTS * lh + 8 }, at: (k) => [centerX(ctx), top + (k + 0.5) * lh], align: 'center', width: stageW(ctx), size: 16 };
    }
    const colW = Math.round(Math.min(380 * ui, 0.42 * stageW(ctx)));
    const x = ctx.size.w - ctx.insets.right - colW;
    const top = ctx.insets.top + 20 * ui;
    return { ins: { right: colW + 28 * ui }, at: (k) => [x, top + (k + 0.5) * lh], align: 'left', width: colW - 12 * ui, size: 20 }; // a gap, so C's name never reads as part of a row
  }
  // a row's label, not yet kept in S.notes (a copy of a row starts this way)
  function noteLabel(ctx, k, tex, o = {}) {
    const f = S.nf, ui = ctx.uiScale;
    let size = o.size || f.size;
    const w = W.measure(tex, { tex: true, size: size * ui }).w;
    if (w > f.width) size = size * f.width / w;
    return new Label(tex, { space: 'hud', at: f.at(k), align: f.align, size, color: o.color || K.text, z: 30 });
  }
  function note(ctx, k, tex, o = {}) {
    const m = noteLabel(ctx, k, tex, o);
    S.notes[k] = m;
    return m;
  }
  // the stage between the insets (and `ins` more), in world units, cut down to `b`: dashed lines stop at its edges
  const visBox = (ctx, b, ins = {}) => {
    const c = ctx.scene.cam, i = merge(ctx.insets, ins);
    const [x0, y1] = c.toWorld([i.left, i.top]), [x1, y0] = c.toWorld([ctx.size.w - i.right, ctx.size.h - i.bottom]);
    return [Math.max(b[0], x0), Math.max(b[1], y0), Math.min(b[2], x1), Math.min(b[3], y1)];
  };
  // the dashed extensions stop short of the rows (left of the column on a wide stage, below the rows on a narrow one)
  // and above the captions
  const notesLineBox = (ctx) => {
    const b = visBox(ctx, LINE_BOX(ctx)), c = ctx.scene.cam;
    if (ctx.narrow) b[3] = Math.min(b[3], c.toWorld([0, ctx.insets.top + NOTE_SLOTS * lineH(ctx) + 8])[1]);
    else b[2] = Math.min(b[2], c.toWorld([ctx.size.w - ctx.insets.right - Math.round(Math.min(380 * ctx.uiScale, 0.42 * stageW(ctx))) - 10 * ctx.uiScale, 0])[0]);
    return b;
  };
  async function rewrite(ctx, k, tex, o = {}) {
    const from = o.from || S.notes[k], to = note(ctx, k, tex);
    if (o.from && !o.from.scene) ctx.scene.add(o.from);
    await ctx.play(TransformMatchingTex(from, to, { runTime: o.runTime || 1.3, extra: o.extra, key: o.key }));
    return to;
  }

  // ---- a numbered list on a clear stage (the takeaway); `icons(k, x, y, w)` may draw a small figure in place of each number;
  // `foot` is a muted line under the list, with no number or figure
  function list(ctx, items, head, icons, foot) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 800 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (icons ? (n ? 64 : 84) : (n ? 24 : 34)) * ui;
    const availH = ctx.size.h - i.top - i.bottom - 16 * ui;
    const iconH = icons ? numW * 0.62 : 0;
    let size = n ? 15 : 18, hs, gap, total, hh, fh;
    for (;;) {
      hh = head ? W.measure(head, { size: (size + 1) * ui, width }).h + 10 * ui : 0;
      fh = foot ? W.measure(foot, { size: size * ui, width: width - numW }).h + 12 * ui : 0;
      hs = items.map((s) => Math.max(iconH, W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25));
      gap = (n ? 8 : 10) * ui;
      total = hh + hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1) + fh;
      if (total <= availH || size <= 12) break;
      size -= 0.5;
    }
    let y = Math.max(i.top + 8 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const out = [];
    if (head) { out.push([Text(head, { space: 'hud', at: [left, y], align: 'left', valign: 'top', width, size: size + 1, color: K.muted, z: 30 })]); y += hh; }
    items.forEach((s, k) => {
      const textH = W.measure(s, { size: size * ui, width: width - numW }).h || size * ui * 1.25;
      const ty = y + (hs[k] - textH) / 2;
      const mark = icons ? icons(k, left + numW * 0.45, y + hs[k] / 2, numW * 0.78) : [T(`${k + 1}`, [left, ty], { align: 'left', valign: 'top', size: size + 1, color: K.muted })];
      out.push([...mark, Text(s, { space: 'hud', at: [left + numW, ty], align: 'left', valign: 'top', width: width - numW, size, color: K.text, z: 30 })]);
      y += hs[k] + gap;
    });
    if (foot) out.push([Text(foot, { space: 'hud', at: [left + numW, y - gap + 12 * ui], align: 'left', valign: 'top', width: width - numW, size, color: K.muted, z: 30 })]);
    return out;
  }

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
    sides: { name: 'Opposite Sides Test', text: 'A quadrilateral is a parallelogram if both pairs of opposite sides are equal.' },
    pe: { name: 'Parallel-and-Equal Test', text: 'A quadrilateral is a parallelogram if two opposite sides are both parallel and equal.' },
    angles: { name: 'Opposite Angles Test', text: 'A quadrilateral is a parallelogram if both pairs of opposite angles are equal.' },
    diag: { name: 'Diagonals Test', text: 'A quadrilateral is a parallelogram if its diagonals bisect each other.' },
  };
  async function showCard(ctx, c, specFn, o = {}) {
    await cardFonts();
    const C = CH7.card(ctx.scene, Object.assign({}, c, o));
    await ctx.play(cam(ctx, specFn(C.inset()), { runTime: 0.8 }));
    await ctx.play(C.show());
    return C;
  }

  // ================================================================== the room
  const PH = (ctx) => WD.PHOTOS[ctx.narrow ? 'narrow' : 'wide'];
  const PL = (ctx) => WD.PLANS[ctx.narrow ? 'narrow' : 'wide'];
  beat('room', {
    learn: 'Two photos, one room, one person. In one photo they look tiny; in the other, huge. How can that be?',
    teach: 'The same person, the same room.',
    ask: 'How can the same person look tiny in one photo of a room and huge in another?',
    answer: 'Open for now. The floor plans in the next steps show the trick: the room is not the box it seems to be.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    const L = PH(ctx);
    camNow(ctx, spec(L.box, { maxS: 60 }));
    S.photos = [FIG.photo(ctx, L.c[0], 1, 'small'), FIG.photo(ctx, L.c[1], 1, 'big')];
    await ctx.play(LaggedStart(S.photos.map((p) => p.show()), { lagRatio: 0.5 }));
    await ctx.play(LaggedStart(S.photos.map((p) => p.person.show()), { lagRatio: 0.6 }));
  });

  const planLabel = (ctx, c, s) => Text(s, { at: [c[0], c[1] - 2.0], valign: 'top', dy: 4 * ctx.uiScale, size: ctx.narrow ? 13 : 15, color: K.muted, z: 20 });
  const PLAN_SPEC = (ctx) => spec(PL(ctx).box, { botPx: 24, maxS: 95 });
  beat('plan', {
    learn: 'A floor plan shows a room from above; the small box is the camera. From it, the room looks like a plain box with right-angle corners.',
    teach: 'The room as we think we see it, from above.',
    ask: 'What is a floor plan, and what shape does the room seem to have?',
    answer: 'A floor plan is the room seen from above; the small box is the camera. The room seems to be an ordinary box: a rectangular floor, with the back wall straight across, at right angles to the side walls.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, PLAN_SPEC(ctx));
    const L = PL(ctx);
    const p = (S.seen = FIG.plan(ctx, L.c[0], 'seen'));
    S.seenLab = planLabel(ctx, L.c[0], 'how it looks');
    await ctx.play(Create(p.walls, { runTime: 1 }));
    await ctx.play(AnimGroup([...p.camera.map((m) => FadeIn(m, { runTime: 0.5 })), Write(S.seenLab, { runTime: 0.6 })]));
    await ctx.play(AnimGroup(p.sight.map((m) => Create(m, { runTime: 0.8 }))));
  });

  beat('closer', {
    learn: 'But it’s really built like this. Each back corner sits on the same dashed sight line as before, so the camera can’t tell the difference.',
    teach: 'Same sight lines, different room.',
    ask: 'How is the room really built, and why can’t the camera tell?',
    answer: 'The back wall slants: its left corner is farther from the camera than it seems and its right corner nearer. Each corner still sits on the same sight line as the corner of an ordinary room, so the camera’s picture is the same.',
  }, async (ctx) => {
    ctx.say();
    const L = PL(ctx);
    const b = (S.built = FIG.plan(ctx, L.c[1], 'built'));
    S.builtLab = planLabel(ctx, L.c[1], 'how it is built');
    await ctx.play(AnimGroup([Create(b.ghost, { runTime: 0.6 }), ...b.camera.map((m) => FadeIn(m, { runTime: 0.5 }))]));
    await ctx.play(AnimGroup([Create(b.walls, { runTime: 1 }), Write(S.builtLab, { runTime: 0.6 })]));
    await ctx.play(AnimGroup(b.sight.map((m) => Create(m, { runTime: 0.9 }))));
    // each built corner and the ghost's corner on its sight line
    await ctx.play(AnimGroup(b.sight.map((m) => pathFlash(m.pts.slice(), K.text, false, 1))));
  });

  beat('person', {
    learn: 'The gray dots mark where the person stood in each photo. The real right corner is much nearer the camera, so they look bigger.',
    teach: 'The right corner is closer to the camera.',
    ask: 'Why does the person in the right corner look bigger?',
    answer: 'In the room as built, the right back corner is much nearer the camera than the left one. A nearer person looks bigger, but since the room looks like an ordinary box, we blame the person’s size.',
  }, async (ctx) => {
    ctx.say();
    const b = S.built;
    const r = ctx.narrow ? 5 : 6;
    S.dots = [...S.seen.people, ...b.people].map((q) => new Dot(q, { r, style: { fill: K.muted, stroke: 'none' }, z: 9 }));
    await ctx.play(LaggedStart(S.dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.3 }));
    // the right corner of the built room: the person there is near the camera
    await ctx.play(AnimGroup([Indicate(S.dots[3], { scale: 2, runTime: 1 }), segFlash(b.eye, b.P(WD.BUILT.walls[2]), K.text, 1)]));
  });

  const WALL_SPEC = (ctx) => spec([WD.WALL_BOX[0], WD.WALL_BOX[1], ctx.narrow ? 5.6 : 9.6, WD.WALL_BOX[3]], { maxS: 70 });
  beat('back-wall', {
    learn: 'Seen face-on, the back wall isn’t a rectangle. Its two upright edges run parallel, but the floor and ceiling edges close in toward the right.',
    teach: 'The back wall, face-on: not a rectangle.',
    ask: 'What shape is the back wall, seen face-on?',
    answer: 'Not a rectangle: the two upright edges run parallel, but the floor and ceiling edges close in toward the right, so the wall is a trapezoid.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const box = [WD.WALL_BOX[0], WD.WALL_BOX[1], ctx.narrow ? 5.6 : 9.6, WD.WALL_BOX[3]];
    camNow(ctx, WALL_SPEC(ctx));
    const wl = (S.wall = FIG.wall(ctx));
    await ctx.play(LaggedStart([Create(wl.left, { runTime: 0.6 }), Create(wl.right, { runTime: 0.6 }), Create(wl.floor, { runTime: 0.7 }), Create(wl.ceiling, { runTime: 0.7 })], { lagRatio: 0.3 }));
    await ctx.play(AnimGroup(wl.windows.map((m) => Create(m, { runTime: 0.6 }))));
    S.wallPar = [CH7.par(ctx.scene, wl.p, wl.s, 1, { color: K.gold }), CH7.par(ctx.scene, wl.q, wl.r, 1, { color: K.gold })];
    await ctx.play(AnimGroup(S.wallPar.map((m) => m.show())));
    S.wallExt = [beyond(wl.p, wl.q, box), beyond(wl.s, wl.r, box)];
    await ctx.play(AnimGroup(S.wallExt.map((m) => Create(m, { runTime: 1 }))));
  });

  beat('question', {
    learn: 'We’re fooled because we take every four-sided shape in the room for a parallelogram. What would prove that one really is?',
    teach: 'What proves a parallelogram?',
    ask: 'Why are we fooled, and what is the lesson’s question?',
    answer: 'We assume every quadrilateral in the room (walls, windows) is a parallelogram. The question: what must we know about a quadrilateral to be sure it is a parallelogram?',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, spec([-6.2, -3.8, 6.2, 3.8], { maxS: 60 }));
    const ph = (S.ph = FIG.photo(ctx, [0, 0], 1, 'big'));
    await ctx.play(FadeIn(ph.mobs, { runTime: 0.6 }));
    const shapes = [ph.back.pts, ...ph.windows.map((m) => m.pts)];
    for (const pts of shapes) await ctx.play(pathFlash(pts, K.text, true, 0.9));
  });

  // ================================================================== ABCD and the definition
  const ABCD_SPEC = (ctx, ins, roomy = false) => spec(roomy ? WD.ABCD_BOX : WD.ABCD_TIGHT, { topPx: 26, botPx: 26, ins, maxS: 70 });
  const LINE_BOX = (ctx) => (ctx.narrow ? [-3.9, -3.3, 4.3, 3.3] : [-4.9, -3.3, 5.1, 3.3]);
  const newShape = (ctx) => CH7.shape(ctx.scene, WD.ABCD, { mode: 'hinge', range: { angle: WD.HINGE }, minSide: 1.5, minAngle: 25, poly: polyOpts(ctx) });
  const PARS = (P, which = 'both') => {
    const g = [P.par('AB', 1, { color: K.gold }), P.par('DC', 1, { color: K.gold })], p = [P.par('AD', 2, { color: K.pink }), P.par('BC', 2, { color: K.pink })];
    return which === 'gold' ? g : which === 'pink' ? p : [...g, ...p];
  };
  const TICKS = (P, which = 'both', o = {}) => {
    const at = o.at ?? 0.28;
    const g = [P.ticks('AB', 1, { color: K.gold, at }), P.ticks('DC', 1, { color: K.gold, at })], p = [P.ticks('AD', 2, { color: K.pink, at }), P.ticks('BC', 2, { color: K.pink, at })];
    return which === 'gold' ? g : which === 'pink' ? p : [...g, ...p];
  };
  beat('definition', {
    learn: 'One way is the definition: both pairs of opposite sides parallel. But the room shows that’s hard to see. Is there another way?',
    teach: 'Way 1: the definition.',
    ask: 'What is the definition of a parallelogram, and why look for other ways to recognize one?',
    answer: 'A parallelogram is a quadrilateral with both pairs of opposite sides parallel. Parallel is hard to judge by eye (the room fooled us), so other conditions that guarantee it are useful.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    camNow(ctx, ABCD_SPEC(ctx));
    const sh = (S.sh = newShape(ctx)), P = sh.poly;
    await ctx.play(P.show());
    S.par = PARS(P);
    await ctx.play(AnimGroup([S.par[0].show(), S.par[1].show()]));
    await ctx.play(AnimGroup([S.par[2].show(), S.par[3].show()]));
  });

  // ================================================================== 1. both pairs of opposite sides equal
  const YN = [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }];
  const SIDES_SAY = {
    yes: 'Yes. Equal opposite sides are enough. Next: build a frame from four sticks like these and try to bend it out of shape.',
    cant: 'The angles turn out not to matter. Next: build a frame from four sticks like these and see what the angles can do.',
    no: 'It must be one. Next: build a frame from four sticks like these and try to bend it into something that isn’t.',
  };
  beat('sides-guess', {
    learn: 'Now say all we know is that opposite sides are equal, as the matching ticks show. Must ABCD be a parallelogram? Tap Yes, No or Can’t tell.',
    teach: 'Tap Yes, No or Can’t tell below.',
    ask: 'If all we know is that both pairs of opposite sides of ABCD are equal, must it be a parallelogram?',
    answer: 'Yes. Equal opposite sides are enough; nothing about the angles is needed.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, [...YN, { id: 'cant', text: 'Can’t tell without the angles' }]));
    await ctx.play(AnimGroup([...S.par.map((m) => m.hide()), cam(ctx, ABCD_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 })]));
    S.ticks = TICKS(P);
    await ctx.play(AnimGroup([S.ticks[0].show(), S.ticks[1].show()]));
    await ctx.play(AnimGroup([S.ticks[2].show(), S.ticks[3].show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, SIDES_SAY[g] || SIDES_SAY.yes, 'Next: try to bend the frame.');
    await ctx.play(w.reveal('yes'));
    // the clue once more, pair by pair: the equal opposite sides
    await ctx.play(AnimGroup([segFlash(P.pt('A'), P.pt('B'), K.gold, 0.9), segFlash(P.pt('D'), P.pt('C'), K.gold, 0.9)]));
    await ctx.play(AnimGroup([segFlash(P.pt('A'), P.pt('D'), K.pink, 0.9), segFlash(P.pt('B'), P.pt('C'), K.pink, 0.9)]));
  });

  const lenRow = (P, a, b, color) => ({ id: a + b, label: rm(a + b), value: () => P.length(a, b), color });
  const turnedText = (sh) => `corner A turned: ${Math.min(20, Math.round(sh.turned()))}° of 20°`;
  beat('sides-flex', {
    learn: 'Think of the sides as four sticks hinged at the corners. Drag the white dot at D to bend the frame; watch the dashed lines.',
    teach: 'Drag the white dot at D to bend the frame.',
    ask: 'A frame of four sticks has equal opposite sides. What happens to its sides as it bends?',
    answer: 'The angles change, but the opposite sides stay parallel in pairs: the dashed lines along them never meet.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const R = (S.read = CH7.readout(ctx.scene, [lenRow(P, 'A', 'B', K.gold), lenRow(P, 'D', 'C', K.gold), lenRow(P, 'A', 'D', K.pink), lenRow(P, 'B', 'C', K.pink), { id: 'turn', text: () => turnedText(sh), color: K.muted }]));
    const box = LINE_BOX(ctx);
    S.lines = [['A', 'B'], ['D', 'C'], ['A', 'D'], ['B', 'C']].map(([a, b]) => dashed(P.p(a), P.p(b), box));
    let told = false;
    sh.on(() => {
      ctx.store.state = sh.draft;
      if (!told && sh.turned() >= 20) { told = true; say(ctx, 'The angles change, but the dashed lines stay parallel in pairs. Measuring isn’t proving, though. Next: why they must.', 'Still parallel, however bent.'); }
      ctx.poke();
    });
    await ctx.play(AnimGroup([R.show(), cam(ctx, ABCD_SPEC(ctx, R.inset(), true), { runTime: 0.7 })]));
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.8 }))));
    await runExplore(ctx, sh, () => sh.turned() >= 20, sh.handles);
  });

  // ---- why: what we need, how to get it, then the proof
  beat('sss-need', {
    learn: 'We know only lengths. The Alternate Interior Angles Test needs equal angles to prove sides parallel. Where could they come from?',
    teach: 'Parallel needs angles; we know only lengths.',
    ask: 'What test proves two lines parallel, and why can’t we use it right away?',
    answer: 'The Alternate Interior Angles Test: if a line crossing two lines makes equal alternate interior angles, the two lines are parallel. Here we know only that opposite sides are equal, nothing about angles.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    sh.lock();
    await ctx.play(group([S.read.hide(), fadeAnim(S.lines, 0.5)]));
    S.lines = null;
    await ctx.play(AnimGroup([sh.reset({ runTime: 1 }), cam(ctx, ABCD_SPEC(ctx, topIns(ctx, 3)), { runTime: 1 })]));
    void P;
    await ctx.play(LaggedStart(S.ticks.map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.8 })), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup(S.ticks.map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.8 }))));
  });

  beat('sss-idea', {
    learn: 'What turns equal lengths into equal angles? Congruent triangles: their matching angles are equal. But where are the triangles in ABCD?',
    teach: 'Where are two triangles in ABCD?',
    ask: 'How can equal sides lead to equal angles, and what do we need first?',
    answer: 'Through congruent triangles, whose corresponding parts are equal. First we need two triangles inside ABCD.',
  }, async (ctx) => {
    ctx.say();
    S.rows = [topLine(ctx, 0, '\\triangle \\;\\cong\\; \\triangle\\ \\ ?', { color: K.muted })];
    await ctx.play(Write(S.rows[0], { runTime: 0.8 }));
    await ctx.play(pathFlash(['A', 'B', 'C', 'D'].map((v) => S.sh.poly.pt(v)), K.text, true, 1.2));
  });

  const ANG = { 1: ['D', 'C', 'B'], 2: ['B', 'A', 'D'], 3: ['D', 'A', 'B'], 4: ['B', 'C', 'D'] };
  beat('sss', {
    learn: 'Diagonal DB splits ABCD into △DCB and △BAD. Gold matches gold, pink matches pink, DB is shared: congruent by S.S.S.',
    teach: '△DCB ≅ △BAD by S.S.S.',
    ask: 'Why are △DCB and △BAD congruent?',
    answer: 'DC = AB and CB = AD (given) and DB = DB (shared): three pairs of equal sides, so △DCB ≅ △BAD by the S.S.S. Congruence Theorem.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    await ctx.play(FadeOut(S.rows, { runTime: 0.4 }));
    S.db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(Create(S.db.line, { runTime: 0.9 }));
    const s1 = P.shade('DCB', { color: K.text, opacity: 0.13 }), s2 = P.shade('BAD', { color: K.text, opacity: 0.13 });
    await ctx.play(s1.show());
    await ctx.play(AnimGroup([s1.hide(), s2.show()]));
    await ctx.play(s2.hide());
    S.rows = [topLine(ctx, 0, `${rm('DC')} = ${rm('AB')},\\quad ${rm('CB')} = ${rm('AD')},\\quad ${rm('DB')} = ${rm('DB')}`)];
    await ctx.play(AnimGroup([segFlash(pt('D'), pt('C'), K.gold, 0.8), segFlash(pt('A'), pt('B'), K.gold, 0.8)]));
    await ctx.play(AnimGroup([segFlash(pt('C'), pt('B'), K.pink, 0.8), segFlash(pt('A'), pt('D'), K.pink, 0.8)]));
    await ctx.play(AnimGroup([segFlash(pt('D'), pt('B'), K.text, 0.8), Write(S.rows[0], { runTime: 0.9 })]));
    S.rows.push(topLine(ctx, 1, '\\triangle \\mathrm{DCB} \\cong \\triangle \\mathrm{BAD}'));
    await ctx.play(Write(S.rows[1], { runTime: 0.8 }));
  });

  beat('sss-parallel', {
    learn: 'Matching parts of congruent triangles are equal, so ∡1 = ∡2. They’re alternate interior angles with DB as a transversal, so DC ∥ AB.',
    teach: 'So DC ∥ AB.',
    ask: 'Why is DC ∥ AB?',
    answer: '∠1 and ∠2 are corresponding parts of the congruent triangles, so ∡1 = ∡2. They are alternate interior angles of DC and AB with the transversal DB, so DC ∥ AB (Alternate Interior Angles Test).',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    S.ang = { 1: amark(ctx, P, ANG[1], K.teal, 1, '1'), 2: amark(ctx, P, ANG[2], K.teal, 1, '2') };
    await ctx.play(LaggedStart([S.ang[1].show(), S.ang[2].show()], { lagRatio: 0.5 }));
    S.lines = [dashed(pt('D'), pt('C'), LINE_BOX(ctx)), dashed(pt('A'), pt('B'), LINE_BOX(ctx))];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.8 }))));
    await ctx.play(pathFlash([pt('C'), pt('D'), pt('B'), pt('A')], K.teal, false, 1.3));
    S.rows.push(topLine(ctx, 2, `${tl(mA('1'))} = ${tl(mA('2'))},\\ \\text{so}\\ ${rm('DC')} \\parallel ${rm('AB')}`));
    S.par = PARS(P, 'gold');
    await ctx.play(AnimGroup([Write(S.rows[2], { runTime: 0.8 }), ...S.par.map((m) => m.show())]));
  });

  beat('sides-test', {
    learn: 'In the same way ∡3 = ∡4, so AD ∥ BC: both pairs parallel, a parallelogram. Equal opposite sides are enough: the *Opposite Sides Test*.',
    teach: 'Opposite Sides Test.',
    ask: 'Why is ABCD a parallelogram, and what is the Opposite Sides Test?',
    answer: '∡3 = ∡4 (corresponding parts) are alternate interior angles of AD and BC, so AD ∥ BC; with DC ∥ AB both pairs are parallel. Opposite Sides Test: a quadrilateral is a parallelogram if both pairs of opposite sides are equal.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    await ctx.play(fadeAnim(S.lines, 0.4));
    S.ang[3] = amark(ctx, P, ANG[3], K.lav, 2, '3', { rpx: ctx.narrow ? 24 : 30 });
    S.ang[4] = amark(ctx, P, ANG[4], K.lav, 2, '4', { rpx: ctx.narrow ? 24 : 30 });
    await ctx.play(LaggedStart([S.ang[3].show(), S.ang[4].show()], { lagRatio: 0.5 }));
    await ctx.play(pathFlash([pt('A'), pt('D'), pt('B'), pt('C')], K.lav, false, 1.3));
    const pp = PARS(P, 'pink');
    S.par.push(...pp);
    await ctx.play(AnimGroup(pp.map((m) => m.show())));
    await ctx.play(fadeAnim(S.rows, 0.5));
    S.rows = null;
    S.card = await showCard(ctx, CARDS.sides, (ins) => ABCD_SPEC(ctx, ins));
  });

  // On a narrow stage an if-then sentence takes two lines, "If <a>," and "then <b>.", so the words keep a readable size; the
  // halves trade lines (and the lines re-center) while "If", the comma, "then" and the period stay on theirs.
  function ifThen2(ctx, sp, o) {
    const ui = ctx.uiScale, size = o.size, lh = size * ui * 1.45, sw = size * ui * 0.28, cx = o.at[0], top = o.at[1];
    const wd = (t) => W.measure(t, { size: size * ui }).w;
    const pieces = { If: 'If', a: sp.a, c: ',', then: 'then', b: sp.b, p: '.' };
    const layout = (swapped) => {
      const [x, y] = swapped ? ['b', 'a'] : ['a', 'b'];
      const out = {};
      [[['If', true], [x, true], ['c', false]], [['then', true], [y, true], ['p', false]]].forEach((line, k) => {
        const total = line.reduce((t, [key, gap], j) => t + wd(pieces[key]) + (j && gap ? sw : 0), 0);
        let left = cx - total / 2;
        line.forEach(([key, gap], j) => { if (j && gap) left += sw; out[key] = [left, top + (k + 0.5) * lh]; left += wd(pieces[key]); });
      });
      return out;
    };
    let pos = layout(false);
    const labs = Object.keys(pieces).map((key) => [key, Text(pieces[key], { space: 'hud', at: () => pos[key], align: 'left', size, color: K.text, z: 30 })]);
    const mobs = labs.map((l) => l[1]);
    return {
      mobs,
      show: () => E.Succession(labs.map(([, m]) => Write(m, { runTime: 0.5 }))),
      converse: () => {
        const from = layout(false), to = layout(true);
        return new Anim({ runTime: 1.2 }, {
          update: (a) => {
            const out = {};
            for (const key in to) {
              const side = key === 'a' ? 1 : key === 'b' ? -1 : 0;
              out[key] = [lerp(from[key][0], to[key][0], a) + side * Math.sin(Math.PI * a) * 24 * ui, lerp(from[key][1], to[key][1], a)];
            }
            pos = out;
          },
          finish: () => { pos = to; },
        });
      },
    };
  }

  // the test and the property, as if-then sentences; the property's halves trade places
  beat('converse', {
    learn: 'Compare it with the Parallelogram Sides Property. The two parts trade places: the test is the property’s *converse*. Here both are true.',
    teach: 'The test is the property’s converse.',
    ask: 'How is the Opposite Sides Test related to the Parallelogram Sides Property?',
    answer: 'Each is the converse of the other: the test says “if both pairs of opposite sides are equal, then the quadrilateral is a parallelogram”; the property says “if it is a parallelogram, then both pairs of opposite sides are equal”. Both happen to be true.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.card.hide(), fadeAnim([P.mobs, S.db && S.db.mobs, S.ticks.flatMap((t) => t.mobs), S.par.flatMap((m) => m.mobs), Object.values(S.ang).flatMap((a) => a.mobs)], 0.6)]));
    S.card = null;
    const ui = ctx.uiScale, n = ctx.narrow;
    const midY = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
    const gapY = (n ? 120 : 92) * ui;
    const sp = { a: 'both pairs of opposite sides are equal', b: 'the quadrilateral is a parallelogram', form: 'if-then' };
    // Each half must fit on one line: a half that wraps pushes the comma and the period out to the edge. Better still, "If",
    // the first half and ", then" share a line, so "If" is never left on its own.
    // on a phone the sentences may run over the side zones (their arrows sit level with the gap between the sentences)
    const width = n ? ctx.size.w - 16 * ui : Math.min(stageW(ctx) - 8, 700 * ui);
    const fits = (px, ts) => ts.every((t) => W.measure(t, { size: px * ui }).w <= width - 16 * ui);
    const lines = n ? [`If ${sp.a},`, `then ${sp.b}.`, `If ${sp.b},`, `then ${sp.a}.`] : [`If ${sp.a}, then`, `If ${sp.b}, then`];
    let size = n ? 16 : 20;
    while (size > 12.5 && !fits(size, lines)) size -= 0.5;
    while (!n && size > 11 && !fits(size, [sp.a, sp.b])) size -= 0.5;
    const y1 = midY - gapY, y2 = midY + (n ? 44 : 22) * ui;
    const make = (y) => (n ? ifThen2(ctx, sp, { at: [centerX(ctx), y], size }) : LG.ifThen(ctx.scene, sp, { at: [centerX(ctx), y], size, width }));
    S.nameT = T('Opposite Sides Test', [centerX(ctx), y1 - 14 * ui], { size: n ? 14 : 16, color: K.muted });
    S.ifT = make(y1 + 4 * ui);
    await ctx.play(AnimGroup([Write(S.nameT, { runTime: 0.5 }), S.ifT.show()]));
    S.nameP = T('Parallelogram Sides Property', [centerX(ctx), y2 - 14 * ui], { size: n ? 14 : 16, color: K.muted });
    S.ifP = make(y2 + 4 * ui);
    await ctx.play(S.ifP.show());
    await ctx.wait(0.4);
    await ctx.play(S.ifP.converse());
    await ctx.play(Write(S.nameP, { runTime: 0.5 }));
  });

  // ================================================================== 2. one pair both parallel and equal
  beat('pe-guess', {
    learn: 'New clue: DC and AB are both parallel and equal; AD and BC are unknown. Must ABCD be a parallelogram? Tap Yes or No.',
    teach: 'Tap Yes or No below.',
    ask: 'If DC and AB are both parallel and equal, must ABCD be a parallelogram?',
    answer: 'Yes: one pair of opposite sides that is both parallel and equal forces the other pair into place.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.opts = options(ctx, YN, { layout: 'row' }));
    camNow(ctx, ABCD_SPEC(ctx, { bottom: w.inset().bottom }));
    const P = polyOf(ctx, WD.ABCD);
    S.sh = { poly: P };
    await ctx.play(P.show());
    S.par = PARS(P, 'gold');
    S.ticks = TICKS(P, 'gold', { at: 0.3 });
    await ctx.play(AnimGroup([...S.par.map((m) => m.show()), ...S.ticks.map((t) => t.show())]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, g === 'no' ? 'It must be one: a pair both parallel and equal fixes the other pair. However D slides, AD and BC stay parallel. Next: why.' : 'Yes. One pair both parallel and equal fixes the other pair: however D slides, AD and BC stay parallel. Next: why.', 'One pair parallel and equal is enough.');
    await ctx.play(w.reveal('yes'));
    // slide D, with C kept at D + (B − A) so DC stays parallel and equal to AB; the dashed lines along AD and BC stay parallel
    const box = visBox(ctx, LINE_BOX(ctx), { bottom: w.inset().bottom });
    S.lines = [dashed(P.p('A'), P.p('D'), box), dashed(P.p('B'), P.p('C'), box)];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.6 }))));
    const AB = [WD.ABCD.B[0] - WD.ABCD.A[0], WD.ABCD.B[1] - WD.ABCD.A[1]];
    for (const D of [...WD.PE_SLIDE, WD.ABCD.D]) await ctx.play(P.morph({ D, C: [D[0] + AB[0], D[1] + AB[1]] }, { runTime: 0.7 }));
    await ctx.play(fadeAnim(S.lines, 0.4));
    S.lines = null;
  });

  beat('pe-need', {
    learn: 'The Opposite Sides Test would finish the job, but it needs AD = BC as well. Could the same diagonal, DB, give us that?',
    teach: 'We need AD = BC: try diagonal DB again.',
    ask: 'Which earlier test could finish the proof, and what is missing?',
    answer: 'The Opposite Sides Test, which needs both pairs of opposite sides equal. DC = AB is given; AD = BC is missing.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    await ctx.play(S.opts.hide());
    S.opts = null;
    await ctx.play(cam(ctx, ABCD_SPEC(ctx, topIns(ctx, 3)), { runTime: 0.6 }));
    S.rows = [topLine(ctx, 0, `${rm('AD')} = ${rm('BC')}\\ \\ ?`, { color: K.muted })];
    await ctx.play(AnimGroup([segFlash(pt('A'), pt('D'), K.text, 0.9), segFlash(pt('B'), pt('C'), K.text, 0.9), Write(S.rows[0], { runTime: 0.7 })]));
    S.dbGhost = Line(pt('D'), pt('B'), { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 });
    await ctx.play(Create(S.dbGhost, { runTime: 0.8 }));
  });

  beat('pe-sas', {
    learn: 'Draw DB. Since DC ∥ AB, ∡1 = ∡2, alternate interior angles. With DC = AB and DB shared, S.A.S. makes △DCB ≅ △BAD, so CB = AD.',
    teach: '△DCB ≅ △BAD by S.A.S., so CB = AD.',
    ask: 'Why is CB = AD?',
    answer: 'DC ∥ AB, so ∡1 = ∡2 (Alternate Interior Angles Property). With DC = AB and DB = DB, △DCB ≅ △BAD by S.A.S., so CB = AD (corresponding parts).',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly, pt = (v) => P.pt(v);
    await ctx.play(FadeOut(S.rows, { runTime: 0.4 }));
    S.db = P.seg('D', 'B', { color: K.text, width: lw(ctx) });
    await ctx.play(AnimGroup([FadeOut(S.dbGhost, { runTime: 0.5 }), Create(S.db.line, { runTime: 0.8 })]));
    S.lines = [dashed(pt('D'), pt('C'), LINE_BOX(ctx)), dashed(pt('A'), pt('B'), LINE_BOX(ctx))];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.7 }))));
    S.ang = { 1: amark(ctx, P, ANG[1], K.teal, 1, '1'), 2: amark(ctx, P, ANG[2], K.teal, 1, '2') };
    await ctx.play(LaggedStart([S.ang[1].show(), S.ang[2].show()], { lagRatio: 0.5 }));
    S.rows = [topLine(ctx, 0, `${rm('DC')} = ${rm('AB')},\\quad ${tl(mA('1'))} = ${tl(mA('2'))},\\quad ${rm('DB')} = ${rm('DB')}`)];
    await ctx.play(Write(S.rows[0], { runTime: 0.9 }));
    const s1 = P.shade('DCB', { color: K.text, opacity: 0.13 }), s2 = P.shade('BAD', { color: K.text, opacity: 0.13 });
    await ctx.play(AnimGroup([fadeAnim(S.lines, 0.4), s1.show(), s2.show()].filter(Boolean)));
    S.lines = null;
    S.rows.push(topLine(ctx, 1, '\\triangle \\mathrm{DCB} \\cong \\triangle \\mathrm{BAD}'));
    await ctx.play(Write(S.rows[1], { runTime: 0.8 }));
    await ctx.play(AnimGroup([s1.hide(), s2.hide()]));
    const pt2 = TICKS(P, 'pink');
    S.ticks.push(...pt2);
    S.rows.push(topLine(ctx, 2, `${rm('CB')} = ${rm('AD')}`));
    await ctx.play(AnimGroup([segFlash(pt('C'), pt('B'), K.pink, 0.9), segFlash(pt('A'), pt('D'), K.pink, 0.9), ...pt2.map((t) => t.show()), Write(S.rows[2], { runTime: 0.7 })]));
  });

  // a test recalled at the bottom of the stage, then the new one at the top
  async function recallThenCard(ctx, old, fresh, specFn) {
    await cardFonts();
    const C0 = CH7.card(ctx.scene, Object.assign({ place: 'bottom' }, old));
    await ctx.play(cam(ctx, specFn(C0.inset()), { runTime: 0.6 }));
    await ctx.play(C0.show());
    await ctx.play(C0.flash());
    await ctx.play(C0.hide());
    S.card = await showCard(ctx, fresh, specFn);
  }
  beat('pe-test', {
    learn: 'By the Opposite Sides Test, ABCD is a parallelogram. So one pair both parallel and equal is enough: the *Parallel-and-Equal Test*.',
    teach: 'Parallel-and-Equal Test.',
    ask: 'Why is ABCD a parallelogram, and what does the Parallel-and-Equal Test say?',
    answer: 'DC = AB (given) and CB = AD (just proved): both pairs of opposite sides are equal, so the Opposite Sides Test applies. Parallel-and-Equal Test: a quadrilateral is a parallelogram if two opposite sides are both parallel and equal.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([fadeAnim(S.rows, 0.5), S.ang[1].hide(), S.ang[2].hide()]));
    S.rows = null;
    await recallThenCard(ctx, CARDS.sides, CARDS.pe, (ins) => ABCD_SPEC(ctx, ins));
  });

  // ================================================================== 3. both pairs of opposite angles equal
  const ANG_SAY = {
    yes: 'Yes. Equal opposite angles are enough, whatever the sides: the dashed lines stay parallel. Next: why, from the 360° total.',
    cant: 'The sides don’t matter: as the shape changes, the dashed lines stay parallel in pairs. Next: why, from the 360° total.',
    no: 'It must be one: with opposite angles equal, the dashed lines stay parallel as it changes. Next: why, from the 360° total.',
  };
  beat('angles-guess', {
    learn: 'Now say both pairs of opposite angles are equal, as the matching arcs show. Must ABCD be a parallelogram? Tap Yes, No or Can’t tell.',
    teach: 'Tap Yes, No or Can’t tell below.',
    ask: 'If both pairs of opposite angles of ABCD are equal, must it be a parallelogram?',
    answer: 'Yes: equal opposite angles are enough, with nothing known about the sides.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.opts = options(ctx, [...YN, { id: 'cant', text: 'Can’t tell without the sides' }]));
    camNow(ctx, ABCD_SPEC(ctx, { bottom: w.inset().bottom }));
    const P = (S.P = polyOf(ctx, WD.ABCD));
    await ctx.play(P.show());
    const rp = ctx.narrow ? 22 : 28;
    S.arc = { A: amark(ctx, P, 'A', K.teal, 1, '', { rpx: rp }), C: amark(ctx, P, 'C', K.teal, 1, '', { rpx: rp }), B: amark(ctx, P, 'B', K.lav, 2, '', { rpx: rp }), D: amark(ctx, P, 'D', K.lav, 2, '', { rpx: rp }) };
    await ctx.play(AnimGroup([S.arc.A.show(), S.arc.C.show()]));
    await ctx.play(AnimGroup([S.arc.B.show(), S.arc.D.show()]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, ANG_SAY[g] || ANG_SAY.yes, 'Equal opposite angles are enough.');
    await ctx.play(w.reveal('yes'));
    // the shape changes (∡A from about 55° to 120°, the sides' ratio too) with opposite angles kept equal; the arcs and the
    // dashed lines along the sides follow, and the dashed lines stay parallel in pairs
    const box = visBox(ctx, LINE_BOX(ctx), { bottom: w.inset().bottom });
    S.lines = [['A', 'B'], ['D', 'C'], ['A', 'D'], ['B', 'C']].map(([a, b]) => dashed(P.p(a), P.p(b), box));
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.6 }))));
    for (const to of [...WD.ANG_MORPH, WD.ABCD]) await ctx.play(P.morph(to, { runTime: 0.9 }));
    await ctx.play(fadeAnim(S.lines, 0.4));
    S.lines = null;
  });

  beat('angles-need', {
    learn: 'The Same-Side Interior Angles Test proves sides parallel from two angles that add up to 180°. What angle total do we know?',
    teach: 'We need two angles adding up to 180°.',
    ask: 'What does the Same-Side Interior Angles Test need, and what total do we know?',
    answer: 'A pair of same-side interior angles adding to 180° makes the lines parallel. And we know a quadrilateral’s four angles total 360°.',
  }, async (ctx) => {
    ctx.say();
    const P = S.P, pt = (v) => P.pt(v);
    await ctx.play(S.opts.hide());
    S.opts = null;
    S.nf = notesFrame(ctx);
    S.notes = [];
    await ctx.play(cam(ctx, ABCD_SPEC(ctx, S.nf.ins), { runTime: 0.7 }));
    S.lines = [dashed(pt('A'), pt('B'), notesLineBox(ctx))];
    await ctx.play(Create(S.lines[0], { runTime: 0.8 }));
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.B.flash()]));
    note(ctx, 3, `${tl(mA('A'))} + ${lv(mA('B'))} = ${deg('180')}\\ \\ ?`, { color: K.muted });
    await ctx.play(Write(S.notes[3], { runTime: 0.8 }));
  });

  const SUM4 = `${tl(mA('A'))} + ${lv(mA('B'))} + ${tl(mA('C'))} + ${lv(mA('D'))} = ${deg('360')}`;
  const SUM4B = `${tl(mA('A'))} + ${lv(mA('B'))} + ${tl(mA('A'))} + ${lv(mA('B'))} = ${deg('360')}`;
  beat('angles-sub', {
    learn: 'The four angles add up to 360° (Quadrilateral Angle Sum Theorem). Swap ∡C and ∡D for their equal partners across.',
    teach: 'Swap in the equal partners.',
    ask: 'What do the four angles add up to, and what can replace ∡C and ∡D?',
    answer: '∡A + ∡B + ∡C + ∡D = 360° (Quadrilateral Angle Sum Theorem). Since ∡C = ∡A and ∡D = ∡B, substitution gives ∡A + ∡B + ∡A + ∡B = 360°.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([fadeAnim(S.notes[3], 0.4), fadeAnim(S.lines, 0.4)]));
    S.notes[3] = null; S.lines = null;
    note(ctx, 0, `${tl(mA('C'))} = ${tl(mA('A'))},\\quad ${lv(mA('D'))} = ${lv(mA('B'))}`);
    await ctx.play(Write(S.notes[0], { runTime: 0.8 }));
    note(ctx, 1, SUM4);
    await ctx.play(Write(S.notes[1], { runTime: 1 }));
    await ctx.play(AnimGroup([S.arc.C.flash(), S.arc.D.flash()]));
    await rewrite(ctx, 1, SUM4B, {
      extra: [S.notes[0]], runTime: 1.4,
      key: [['\\measuredangle A', '\\measuredangle A'], ['\\measuredangle B', '\\measuredangle B'], ['\\measuredangle C', null], ['\\measuredangle D', null], [null, '\\measuredangle A'], [null, '\\measuredangle B']],
    });
  });

  beat('angles-half', {
    learn: 'That’s two of each: 2∡A + 2∡B = 360°. Halve both sides, and the angles at A and B add up to 180°.',
    teach: 'Combine, then halve: 180°.',
    ask: 'How does ∡A + ∡B + ∡A + ∡B = 360° give ∡A + ∡B = 180°?',
    answer: 'Collecting like terms gives 2∡A + 2∡B = 360°; halving both sides leaves ∡A + ∡B = 180°.',
  }, async (ctx) => {
    ctx.say();
    await rewrite(ctx, 1, `2${tl(mA('A'))} + 2${lv(mA('B'))} = ${deg('360')}`, { runTime: 1.3 });
    note(ctx, 2, `${tl(mA('A'))} + ${lv(mA('B'))} = ${deg('180')}`);
    await ctx.play(Write(S.notes[2], { runTime: 0.8 }));
    await ctx.play(Indicate(S.notes[2], { scale: 1.12 }));
  });

  beat('angles-parallel', {
    learn: 'With AB as a transversal, ∠A and ∠B are same-side interior angles adding to 180°. By the Same-Side Interior Angles Test, AD ∥ BC.',
    teach: 'Same-side interior angles: AD ∥ BC.',
    ask: 'Why is AD ∥ BC?',
    answer: 'With AB as the transversal, ∠A and ∠B are same-side interior angles, and ∡A + ∡B = 180°, so AD ∥ BC (Same-Side Interior Angles Test).',
  }, async (ctx) => {
    ctx.say();
    const P = S.P, pt = (v) => P.pt(v), box = notesLineBox(ctx);
    S.lines = [dashed(pt('A'), pt('B'), box), dashed(pt('A'), pt('D'), box), dashed(pt('B'), pt('C'), box)];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.8 }))));
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.B.flash(), Indicate(S.notes[2], { scale: 1.08, runTime: 0.9 })]));
    S.par = PARS(P, 'pink');
    await ctx.play(AnimGroup(S.par.map((m) => m.show())));
  });

  beat('angles-swap', {
    learn: '∡D equals ∡B, so it can take the place of ∡B in the sum: the angles at A and D add to 180° as well. So AB ∥ DC too.',
    teach: 'Swap ∡D in for ∡B: AB ∥ DC.',
    ask: 'Why is AB ∥ DC?',
    answer: 'Since ∡D = ∡B, substituting into ∡A + ∡B = 180° gives ∡A + ∡D = 180°. With AD as the transversal, ∠A and ∠D are same-side interior angles adding to 180°, so AB ∥ DC (Same-Side Interior Angles Test).',
  }, async (ctx) => {
    ctx.say();
    const P = S.P, pt = (v) => P.pt(v), box = notesLineBox(ctx);
    await ctx.play(fadeAnim(S.lines, 0.4));
    S.lines = null;
    // a copy of row 2 becomes row 3: ∡B fades out and ∡D flies in from row 0, where ∡D = ∡B
    const copy = noteLabel(ctx, 2, S.notes[2].content);
    await ctx.play(AnimGroup([S.arc.B.flash(), S.arc.D.flash()]));
    await rewrite(ctx, 3, `${tl(mA('A'))} + ${lv(mA('D'))} = ${deg('180')}`, {
      from: copy, extra: [S.notes[0]], runTime: 1.2,
      key: [['\\measuredangle B', null], [null, '\\measuredangle D']],
    });
    S.lines = [dashed(pt('A'), pt('D'), box), dashed(pt('A'), pt('B'), box), dashed(pt('D'), pt('C'), box)];
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.8 }))));
    await ctx.play(AnimGroup([S.arc.A.flash(), S.arc.D.flash()]));
    const g = PARS(P, 'gold');
    S.par.push(...g);
    await ctx.play(AnimGroup(g.map((m) => m.show())));
  });

  beat('angles-test', {
    learn: 'Both pairs of opposite sides are parallel, so ABCD is a parallelogram. Equal opposite angles are enough: the *Opposite Angles Test*.',
    teach: 'Opposite Angles Test.',
    ask: 'What does the Opposite Angles Test say?',
    answer: 'A quadrilateral is a parallelogram if both pairs of opposite angles are equal.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([fadeAnim(S.lines, 0.4), fadeAnim(S.notes, 0.5)]));
    S.lines = null; S.notes = [];
    S.card = await showCard(ctx, CARDS.angles, (ins) => ABCD_SPEC(ctx, ins));
  });

  // ================================================================== 4. diagonals that bisect each other
  const CROSS_SPEC = (ctx, ins, roomy = false) => spec(roomy ? WD.CROSS_BOX : (ctx.narrow ? [-4.4, -2.1, 4.8, 2.3] : WD.ABCD_TIGHT), { topPx: 26, botPx: 26, ins, maxS: 70 }); // on a phone, A and C clear of the Back and Continue zones
  const newCross = (ctx) => CH7.cross(ctx.scene, { at: WD.CROSS.at, locks: { bisect: true }, a: WD.CROSS.a, b: WD.CROSS.b, range: WD.CROSS.range, sides: { width: lw(ctx) }, names: { E: '' } }); // E is named in the empty wedge by diag-guess
  const DIAG_SAY = {
    yes: 'Yes. Diagonals that bisect each other always make a parallelogram, equal or not. Next: try to break that.',
    eq: 'Equal diagonals aren’t needed: these two are unequal. Bisecting is enough for a parallelogram. Next: try to break that.',
    no: 'It must be one: diagonals that bisect each other always make a parallelogram. Next: try to break that.',
  };
  beat('diag-guess', {
    learn: 'Last: AC and DB bisect each other at E, each cutting the other in half. Must ABCD be a parallelogram? Tap one of the three answers.',
    teach: 'Tap one of the three answers below.',
    ask: 'If the diagonals of ABCD bisect each other, must it be a parallelogram?',
    answer: 'Yes: diagonals that bisect each other always make a parallelogram, whether or not they are equal.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes' }, { id: 'eq', text: 'Only if the diagonals are equal' }, { id: 'no', text: 'No' }]));
    camNow(ctx, CROSS_SPEC(ctx, { bottom: w.inset().bottom }));
    const X = (S.X = newCross(ctx));
    const hm = new Set(X.handles.flatMap((H) => H.mobs)), pm = new Set(X.poly.mobs);
    const lines = [X.diagonals.a.line, X.diagonals.b.line];
    const rest = X.mobs.filter((m) => m && !hm.has(m) && !pm.has(m) && !lines.includes(m));
    await ctx.play(LaggedStart(lines.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.5 }));
    const P = X.poly;
    // E's name sits in the wedge between EA and ED, clear of the angle marks at ∡1 and ∡2 (diag-proof sets S.eMarks); while
    // there are no marks and a drag squeezes AED under 45°, it moves to the wedge AEB
    const wedge = () => {
      const e = X.p('E')(), u = (k) => { const q = X.p(k)(), d = Math.hypot(q[0] - e[0], q[1] - e[1]) || 1; return [(q[0] - e[0]) / d, (q[1] - e[1]) / d]; };
      const a = u('A'), d = u('D'), b = u('B');
      const o = !S.eMarks && a[0] * d[0] + a[1] * d[1] > Math.SQRT1_2 ? b : d;
      return Math.atan2(a[1] + o[1], a[0] + o[0]) * 180 / Math.PI;
    };
    S.Ept = P.point('E', X.p('E'), { name: 'E', dot: false, nameDeg: wedge });
    await ctx.play(FadeIn([...rest, ...S.Ept.mobs], { runTime: 0.5 }));
    S.dt = [P.ticks('AE', 1, { color: K.violet }), P.ticks('EC', 1, { color: K.violet }), P.ticks('DE', 2, { color: K.text }), P.ticks('EB', 2, { color: K.text })];
    await ctx.play(AnimGroup([S.dt[0].show(), S.dt[1].show()]));
    await ctx.play(AnimGroup([S.dt[2].show(), S.dt[3].show()]));
    await ctx.play(X.showSides());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    say(ctx, DIAG_SAY[g] || DIAG_SAY.yes, 'Bisecting diagonals: a parallelogram.');
    await ctx.play(w.reveal('yes'));
    const xp = (k) => X.p(k)(); // the cross gives live points
    await ctx.play(AnimGroup([segFlash(xp('A'), xp('E'), K.violet, 0.9), segFlash(xp('E'), xp('C'), K.violet, 0.9)]));
    await ctx.play(AnimGroup([segFlash(xp('D'), xp('E'), K.text, 0.9), segFlash(xp('E'), xp('B'), K.text, 0.9)]));
  });

  const movedText = (X) => `dots moved: ${Math.min(2, X.moved())} of 2`;
  beat('diag-explore', {
    learn: 'Drag the white dots at A and B. C and D follow, so the diagonals keep bisecting each other. Watch the dashed lines along the sides.',
    teach: 'Drag the white dots at A and B.',
    ask: 'What happens to the sides when the diagonals keep bisecting each other but change length and direction?',
    answer: 'The opposite sides stay parallel every time: the dashed lines along them never meet.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X, P = X.poly;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const half = (id, a, b, color) => ({ id, label: rm(id), value: () => P.length(a, b), color });
    const R = (S.read = CH7.readout(ctx.scene, [half('AE', 'A', 'E', K.violet), half('EC', 'E', 'C', K.violet), half('DE', 'D', 'E', K.text), half('EB', 'E', 'B', K.text), { id: 'moved', text: () => movedText(X), color: K.muted }]));
    const box = LINE_BOX(ctx);
    S.lines = [['A', 'B'], ['D', 'C'], ['A', 'D'], ['B', 'C']].map(([a, b]) => dashed(X.p(a), X.p(b), box));
    let told = false;
    X.on(() => {
      ctx.store.state = X.draft;
      if (!told && X.moved() >= 2) { told = true; say(ctx, 'The opposite sides stayed parallel every time, whatever the shape. Next: why.', 'Opposite sides stay parallel.'); }
      ctx.poke();
    });
    await ctx.play(AnimGroup([R.show(), cam(ctx, CROSS_SPEC(ctx, R.inset(), true), { runTime: 0.7 })]));
    await ctx.play(AnimGroup(S.lines.map((m) => Create(m, { runTime: 0.8 }))));
    await runExplore(ctx, X, () => X.moved() >= 2, X.handles);
  });

  beat('diag-need', {
    learn: 'Let’s reach a test we already have. The Parallel-and-Equal Test needs DC and AB parallel and equal. Which triangles contain DC and AB?',
    teach: 'Which triangles contain DC and AB?',
    ask: 'Which test will the proof aim at, and where are DC and AB?',
    answer: 'The Parallel-and-Equal Test: show DC and AB are both parallel and equal. They are sides of △DEC and △BEA, the triangles the diagonals cut off at the top and bottom.',
  }, async (ctx) => {
    ctx.say();
    const X = S.X, P = X.poly;
    X.lock();
    await ctx.play(group([S.read.hide(), fadeAnim(S.lines, 0.5)]));
    S.lines = null;
    await ctx.play(AnimGroup([X.reset({ runTime: 1 }), cam(ctx, CROSS_SPEC(ctx, topIns(ctx, 3)), { runTime: 1 })]));
    const glow = [P.side('AB').line, P.side('CD').line];
    await ctx.play(Transform(glow, { stroke: K.gold, width: 3.5 }, { runTime: 0.6 }));
    S.rows = [topLine(ctx, 0, `${rm('DC')} \\parallel ${rm('AB')},\\quad ${rm('DC')} = ${rm('AB')}\\ \\ ?`, { color: K.muted })];
    await ctx.play(Write(S.rows[0], { runTime: 0.8 }));
    await ctx.play(Transform(glow, { stroke: K.text, width: lw(ctx) }, { runTime: 0.5 }));
  });

  beat('diag-proof', {
    learn: '△DEC and △BEA: ∡1 = ∡2 as vertical angles, and the sides around them are equal halves of the diagonals. By S.A.S., △DEC ≅ △BEA.',
    teach: '△DEC ≅ △BEA by S.A.S.',
    ask: 'Why are △DEC and △BEA congruent?',
    answer: '∡1 = ∡2 (vertical angles), DE = EB and CE = EA (the diagonals bisect each other): two sides and the angle between them, so △DEC ≅ △BEA by S.A.S.',
  }, async (ctx) => {
    ctx.say();
    const P = S.X.poly;
    await ctx.play(FadeOut(S.rows, { runTime: 0.4 }));
    S.shades = [P.shade('DEC', { color: K.text, opacity: 0.13 }), P.shade('BEA', { color: K.text, opacity: 0.13 })];
    await ctx.play(AnimGroup(S.shades.map((s) => s.show())));
    S.ang = { 1: amark(ctx, P, ['E', 'D', 'C'], K.teal, 1, '1'), 2: amark(ctx, P, ['E', 'B', 'A'], K.teal, 1, '2') };
    S.eMarks = true;
    await ctx.play(LaggedStart([S.ang[1].show(), S.ang[2].show()], { lagRatio: 0.5 }));
    S.rows = [topLine(ctx, 0, `${tl(mA('1'))} = ${tl(mA('2'))},\\quad ${rm('DE')} = ${rm('EB')},\\quad ${vi(rm('CE'))} = ${vi(rm('EA'))}`)];
    await ctx.play(AnimGroup([Write(S.rows[0], { runTime: 0.9 }), ...S.dt.map((t) => Indicate(t.mob, { scale: 1.5, runTime: 0.9 }))]));
    S.rows.push(topLine(ctx, 1, '\\triangle \\mathrm{DEC} \\cong \\triangle \\mathrm{BEA}'));
    await ctx.play(Write(S.rows[1], { runTime: 0.8 }));
  });

  beat('diag-parallel', {
    learn: 'So DC = AB, and ∡3 = ∡4. They’re alternate interior angles with AC as a transversal, so DC ∥ AB too: one pair parallel and equal.',
    teach: 'One pair parallel and equal.',
    ask: 'Why are DC and AB both equal and parallel?',
    answer: 'They are corresponding sides of the congruent triangles, so DC = AB; and ∡3 = ∡4 (corresponding angles) are alternate interior angles of DC and AB with the transversal AC, so DC ∥ AB.',
  }, async (ctx) => {
    ctx.say();
    const P = S.X.poly, pt = (v) => P.pt(v);
    await ctx.play(AnimGroup(S.shades.map((s) => s.hide())));
    S.ang[3] = amark(ctx, P, ['C', 'D', 'A'], K.lav, 2, '3', { rpx: ctx.narrow ? 24 : 30 });
    S.ang[4] = amark(ctx, P, ['A', 'B', 'C'], K.lav, 2, '4', { rpx: ctx.narrow ? 24 : 30 });
    await ctx.play(LaggedStart([S.ang[3].show(), S.ang[4].show()], { lagRatio: 0.5 }));
    await ctx.play(pathFlash([pt('D'), pt('C'), pt('A'), pt('B')], K.lav, false, 1.3));
    S.ticks = TICKS(P, 'gold', { at: 0.3 });
    S.par = PARS(P, 'gold');
    S.rows.push(topLine(ctx, 2, `${rm('DC')} = ${rm('AB')},\\quad ${rm('DC')} \\parallel ${rm('AB')}`));
    await ctx.play(AnimGroup([segFlash(pt('D'), pt('C'), K.gold, 0.9), segFlash(pt('A'), pt('B'), K.gold, 0.9), ...S.ticks.map((t) => t.show()), ...S.par.map((m) => m.show()), Write(S.rows[2], { runTime: 0.8 })]));
  });

  beat('diag-test', {
    learn: 'By the Parallel-and-Equal Test, ABCD is a parallelogram. Diagonals that bisect each other are enough: the *Diagonals Test*.',
    teach: 'Diagonals Test.',
    ask: 'What does the Diagonals Test say, and which test finished its proof?',
    answer: 'A quadrilateral is a parallelogram if its diagonals bisect each other. The proof ended with the Parallel-and-Equal Test (DC is both parallel and equal to AB).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([fadeAnim(S.rows, 0.5), ...[1, 2, 3, 4].map((k) => S.ang[k].hide())]));
    S.rows = null;
    await recallThenCard(ctx, CARDS.pe, CARDS.diag, (ins) => CROSS_SPEC(ctx, ins));
  });

  // ================================================================== the five ways
  const FIVE = ['def', 'sides', 'pe', 'angles', 'diag'];
  const FIVE_LAB = ['Both pairs parallel', 'Both pairs equal', 'One pair parallel and equal', 'Opposite angles equal', 'Diagonals bisect each other'];
  function fiveLayout(ctx, ins = {}) {
    const i = merge(ctx.insets, ins), ui = ctx.uiScale, n = ctx.narrow;
    const x0 = i.left + 8, x1 = ctx.size.w - i.right - 8, y0 = i.top + 8, y1 = ctx.size.h - i.bottom - 8;
    // a phone stacks the five in a two-column grid, the rows close together and centered on the stage
    const rows = n ? [[0, 1], [2, 3], [4]] : [[0, 1, 2, 3, 4]];
    const cellW = (x1 - x0) / rows[0].length, labH = (n ? 40 : 44) * ui;
    const cellH = Math.min((y1 - y0) / rows.length, (n ? 170 : 400) * ui), top = y0 + (y1 - y0 - cellH * rows.length) / 2;
    const w = Math.min(cellW * 0.72, (cellH - labH) * 1.3, 150 * ui);
    const out = [];
    rows.forEach((r, ri) => r.forEach((k, j) => {
      const cx = x0 + cellW * (j + 0.5 + (rows[0].length - r.length) / 2), cy = top + cellH * ri + (cellH - labH) / 2 + 4;
      out[k] = { cx, cy, w, labY: cy + w * 0.36 + 8 * ui, labW: cellW - 10 };
    }));
    return out;
  }
  beat('five', {
    learn: 'Five ways: both pairs of opposite sides parallel, or equal; one pair parallel and equal; equal opposite angles; bisecting diagonals.',
    teach: 'Five ways to prove a parallelogram.',
    ask: 'What five facts each show that a quadrilateral is a parallelogram?',
    answer: 'Both pairs of opposite sides parallel (the definition); both pairs of opposite sides equal; one pair of opposite sides both parallel and equal; both pairs of opposite angles equal; diagonals that bisect each other.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const L = fiveLayout(ctx);
    S.five = FIVE.map((k, j) => {
      const mobs = FIG.mini(k, L[j].cx, L[j].cy, L[j].w);
      const lab = Text(FIVE_LAB[j], { space: 'hud', at: [L[j].cx, L[j].labY], valign: 'top', width: L[j].labW, size: ctx.narrow ? 13 : 15, color: K.text, z: 30 });
      return { mobs, lab };
    });
    await ctx.play(LaggedStart(S.five.map((f) => AnimGroup([FIG.showMini(f.mobs), Write(f.lab, { runTime: 0.6 })])), { lagRatio: 0.4 }));
  });

  // ================================================================== true or false
  const TF_CARDS = [
    { id: 'c1', text: 'A quadrilateral is a parallelogram if its diagonals bisect each other.', tag: 'diagonals bisect' },
    { id: 'c2', text: 'A quadrilateral is a parallelogram if at least one pair of opposite sides is parallel.', tag: 'one pair parallel' },
    { id: 'c3', text: 'A quadrilateral is a parallelogram if it is equilateral.', tag: 'if equilateral' },
    { id: 'c4', text: 'If a quadrilateral is a parallelogram, then it is equilateral.', tag: 'if a parallelogram' },
  ];
  const TF_KEY = { c1: 'true', c2: 'false', c3: 'true', c4: 'false' };
  beat('tf-sort', {
    learn: 'Drag each card onto True or False. *Equilateral* means all four sides are equal. Careful: which part follows “if” matters.',
    teach: 'Drag each card onto True or False.',
    ask: 'Which of the four statements are true?',
    answer: 'True: “… a parallelogram if its diagonals bisect each other” (Diagonals Test) and “… a parallelogram if it is equilateral” (Opposite Sides Test). False: one parallel pair (a trapezoid has one), and “if a parallelogram, then equilateral” (most parallelograms have two side lengths).',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.sorter = W.sorter(ctx.scene, TF_CARDS, [{ id: 'true', text: 'True' }, { id: 'false', text: 'False' }], { size: ctx.narrow ? 14 : 16, counter: true }));
    await ctx.play(w.show());
    const d = await ctx.ask(w, { default: Object.assign({}, TF_KEY) });
    const sc = w.score(TF_KEY);
    say(ctx, sc.right === sc.total
      ? 'All four match. Equal sides pass the Opposite Sides Test, but a parallelogram needn’t have equal sides: the “if” and “then” matter.'
      : 'The blue outlines show the answers. Equilateral passes the Opposite Sides Test, but not the reverse; one parallel pair could be a trapezoid.',
    'The blue outlines show the answers.');
    void d;
    await ctx.play(w.reveal(TF_KEY));
    await ctx.wait(1.5); // time to read the outlines before Continue
  });

  const TFW = (ctx) => (ctx.narrow
    ? { trap: [0.3, 3.2], abcd: [0.1, -3.0], box: [-4.4, -6.0, 4.6, 5.0], gapT: 1.9, gapA: 2.6 }
    : { trap: [-4.8, 0], abcd: [4.6, -0.1], box: [-8.2, -3.0, 8.6, 2.4], gapT: 2.5, gapA: 2.5 });
  beat('tf-why', {
    learn: 'Why the two false cards fail: a trapezoid has a parallel pair but isn’t a parallelogram, and ▱ABCD has sides 5 and 3.7, not all equal.',
    teach: 'Two counterexamples.',
    ask: 'Why are “one pair of opposite sides parallel” and “if a parallelogram, then equilateral” false?',
    answer: 'A trapezoid has a pair of parallel opposite sides but is not a parallelogram. ▱ABCD is a parallelogram with sides 5 and 3.7, so it is not equilateral.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const L = TFW(ctx);
    camNow(ctx, spec(L.box, { topPx: 20, botPx: 34, maxS: 60 }));
    const sh = (o, m) => Object.fromEntries(Object.entries(m).map(([k, p]) => [k, [p[0] + o[0], p[1] + o[1]]]));
    const tz = polyOf(ctx, sh(L.trap, WD.TRAP), { names: false });
    const P = (S.P = polyOf(ctx, sh(L.abcd, WD.ABCD), { poly: { sides: { AB: { label: 'length', dp: 1, size: ctx.narrow ? 15 : 17 }, AD: { label: 'length', dp: 1, size: ctx.narrow ? 15 : 17 } } } }));
    await ctx.play(LaggedStart([tz.show(), P.show()], { lagRatio: 0.5 }));
    const tp = [tz.par('PQ', 1, { color: K.gold }), tz.par('SR', 1, { color: K.gold })];
    const lab = (o, s, g = 2.0) => Text(s, { at: [o[0], o[1] - g], valign: 'top', dy: 8 * ctx.uiScale, size: ctx.narrow ? 14 : 16, color: K.muted, z: 20 });
    S.tfLabs = [lab(L.trap, 'a trapezoid: not a parallelogram', L.gapT), lab(L.abcd, '▱ABCD: not equilateral', L.gapA)];
    await ctx.play(AnimGroup([...tp.map((m) => m.show()), Write(S.tfLabs[0], { runTime: 0.6 })]));
    const pm = PARS(P);
    await ctx.play(AnimGroup([...pm.map((m) => m.show()), Write(S.tfLabs[1], { runTime: 0.6 }), P.side('AB').flash(), P.side('AD').flash()]));
  });

  // ================================================================== your turn: BUIC
  const BUIC_SPEC = (ctx, ins, box = WD.BUIC_BOX) => spec(box, { topPx: 20, botPx: 20, ins, maxS: 70 });
  const YT_SAY = {
    eq: 'Yes. With BC = UI, one pair of opposite sides is both parallel and equal: the Parallel-and-Equal Test makes BUIC a parallelogram.',
    other: 'Tempting: then one pair is parallel and the other pair equal. But that isn’t enough. Next: a shape with both that is not a parallelogram.',
    'bu-ui': 'BU and UI meet at U: they’re consecutive sides, and their being equal tells us little. We need BC = UI: one pair parallel and equal.',
  };
  beat('your-turn', {
    learn: 'Your turn. In BUIC, BC ∥ UI. What else would make BUIC surely a parallelogram? Tap one of the three facts.',
    teach: 'Tap one of the three facts below.',
    ask: 'In quadrilateral BUIC, BC ∥ UI. What else would prove it a parallelogram: BC = UI, CI = BU or BU = UI?',
    answer: 'BC = UI: then one pair of opposite sides is both parallel and equal (Parallel-and-Equal Test). CI = BU is not enough: an isosceles trapezoid has one pair parallel and the other pair equal. (BU ∥ CI would also work, by the definition.)',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.opts = options(ctx, [{ id: 'eq', text: 'BC = UI' }, { id: 'other', text: 'CI = BU' }, { id: 'bu-ui', text: 'BU = UI' }], { layout: ctx.narrow ? undefined : 'row', markWrong: true }));
    camNow(ctx, BUIC_SPEC(ctx, merge(topIns(ctx, 1), { bottom: w.inset().bottom })));
    const P = (S.buic = polyOf(ctx, WD.BUIC));
    await ctx.play(P.show());
    S.bpar = [P.par('BC', 1, { color: K.gold }), P.par('UI', 1, { color: K.gold })];
    S.ytRow = topLine(ctx, 0, '\\overline{\\mathrm{BC}} \\parallel \\overline{\\mathrm{UI}}');
    await ctx.play(AnimGroup([...S.bpar.map((m) => m.show()), Write(S.ytRow, { runTime: 0.8 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'eq' });
    say(ctx, YT_SAY[g] || YT_SAY.eq, 'BC = UI: the Parallel-and-Equal Test.');
    await ctx.play(w.reveal('eq'));
    S.bticks = [P.ticks('BC', 1, { color: K.gold, at: 0.3 }), P.ticks('UI', 1, { color: K.gold, at: 0.3 })];
    await ctx.play(AnimGroup(S.bticks.map((t) => t.show())));
    await ctx.play(AnimGroup([segFlash(P.pt('B'), P.pt('C'), K.gold, 1), segFlash(P.pt('U'), P.pt('I'), K.gold, 1)]));
  });

  beat('your-turn-why', {
    learn: 'Here BC ∥ UI and CI = BU, yet BU and CI close in toward each other: BUIC is a trapezoid. The equal pair must be the parallel pair.',
    teach: 'BUIC is a trapezoid.',
    ask: 'Why isn’t “BC ∥ UI and CI = BU” enough?',
    answer: 'Move U and I toward each other: BC ∥ UI still, and BU = CI = 4.9, but BC = 3.6 and UI = 2. BU and CI meet when extended, so BUIC is an isosceles trapezoid, not a parallelogram.',
  }, async (ctx) => {
    ctx.say();
    const P = S.buic;
    const box = [WD.BUIC_BOX[0], WD.BUIC_BOX[1], ctx.narrow ? 4.4 : 8.8, WD.BUIC_BOX[3]];
    await ctx.play(group([S.opts.hide(), ...S.bticks.map((t) => t.hide()), FadeOut(S.ytRow, { runTime: 0.4 }), cam(ctx, BUIC_SPEC(ctx, {}, box), { runTime: 0.8 })]));
    S.opts = null;
    await ctx.play(P.morph({ U: WD.BUIC2.U, I: WD.BUIC2.I }, { runTime: 1.6 }));
    const sz = ctx.narrow ? 15 : 17;
    for (const [id, c] of [['BU', K.pink], ['CI', K.pink], ['BC', K.gold], ['UI', K.gold]]) P.seg(id[0], id[1], { label: 'length', dp: 1, labelColor: c, size: sz });
    S.pt = [P.ticks('BU', 2, { color: K.pink }), P.ticks('CI', 2, { color: K.pink })];
    await ctx.play(AnimGroup([...S.pt.map((t) => t.show()), ...['BU', 'CI'].map((id) => Write(P.side(id).label, { runTime: 0.6 }))]));
    await ctx.play(AnimGroup(['BC', 'UI'].map((id) => Write(P.side(id).label, { runTime: 0.6 }))));
    S.ext = [beyond(P.pt('B'), P.pt('U'), box), beyond(P.pt('C'), P.pt('I'), box)];
    await ctx.play(AnimGroup(S.ext.map((m) => Create(m, { runTime: 1 }))));
  });

  // ================================================================== back to the room
  const RES_SPEC = (ctx, ins) => spec(PH(ctx).box, { ins, maxS: 60 });
  const ONE_SPEC = (ctx, ins) => { const c = PH(ctx).c[0]; return spec([c[0] - 6.2, c[1] - 3.8, c[0] + 6.2, c[1] + 3.8], { ins, maxS: 60 }); };
  const RG_SAY = {
    pe: 'Yes: one pair of opposite sides that looks both parallel and equal. If that were true, the wall would be a parallelogram.',
    sides: 'That test needs both pairs equal. What we notice is one pair, the upright edges, looking parallel and equal: the Parallel-and-Equal Test.',
    angles: 'We aren’t comparing angles here. One pair, the upright edges, looks parallel and equal: the Parallel-and-Equal Test.',
    diag: 'We can’t see the wall’s diagonals. One pair, the upright edges, looks parallel and equal: the Parallel-and-Equal Test.',
  };
  beat('resolve-guess', {
    learn: 'Back to the room. From the camera, the back wall’s left and right edges look parallel and just as tall. Which test uses just that clue?',
    teach: 'Tap one of the four tests below.',
    ask: 'The back wall’s upright edges look parallel and equally tall. Which test uses just that clue?',
    answer: 'The Parallel-and-Equal Test: one pair of opposite sides that look both parallel and equal.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const w = (S.opts = options(ctx, [{ id: 'sides', text: 'Opposite Sides Test' }, { id: 'pe', text: 'Parallel-and-Equal Test' }, { id: 'angles', text: 'Opposite Angles Test' }, { id: 'diag', text: 'Diagonals Test' }]));
    camNow(ctx, ONE_SPEC(ctx, { bottom: w.inset().bottom }));
    const ph = (S.ph = FIG.photo(ctx, PH(ctx).c[0], 1, 'big'));
    await ctx.play(FadeIn(ph.mobs, { runTime: 0.6 }));
    S.edges = ph.edges.map(([p, q]) => Line(p, q, { stroke: K.gold, width: 4, z: 8 }));
    await ctx.play(AnimGroup(S.edges.map((m) => Create(m, { runTime: 0.8 }))));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'pe' });
    say(ctx, RG_SAY[g] || RG_SAY.pe, 'The Parallel-and-Equal Test.');
    await ctx.play(w.reveal('pe'));
    await ctx.play(AnimGroup(ph.edges.map(([p, q]) => segFlash(p, q, K.gold, 1.2))));
  });

  beat('resolve', {
    learn: 'The edges are parallel, but the right one is far shorter; it only looks as tall because it’s closer. The wall is a trapezoid. The person isn’t huge.',
    teach: 'Parallel, not equal: a trapezoid.',
    ask: 'Why does the person in the right corner look huge?',
    answer: 'The back wall is a trapezoid: its upright edges are parallel, but the left one is 5.2 tall and the right one only 2.8. The right corner is closer to the camera, so its short edge looks as tall as the left one, and a person standing under its low ceiling looks huge.',
  }, async (ctx) => {
    ctx.say();
    const L = PH(ctx), c = L.c[1];
    await ctx.play(group([S.opts.hide(), cam(ctx, RES_SPEC(ctx), { runTime: 1 })]));
    S.opts = null;
    const off = [c[0], c[1] + 0.2];
    const wl = (S.wall = FIG.wall(ctx, off, 1));
    await ctx.play(LaggedStart([Create(wl.left, { runTime: 0.6 }), Create(wl.right, { runTime: 0.6 }), Create(wl.floor, { runTime: 0.6 }), Create(wl.ceiling, { runTime: 0.6 }), AnimGroup(wl.windows.map((m) => Create(m, { runTime: 0.5 })))], { lagRatio: 0.3 }));
    const sz = ctx.narrow ? 14 : 16;
    const labL = new Label('5.2', { at: lerpPt(wl.p, wl.s, 0.5), align: 'right', dx: -10 * ctx.uiScale, size: sz, color: K.gold, z: 20 });
    const labR = new Label('2.8', { at: lerpPt(wl.q, wl.r, 0.5), align: 'left', dx: 10 * ctx.uiScale, size: sz, color: K.gold, z: 20 });
    S.wallPar = [CH7.par(ctx.scene, wl.p, wl.s, 1, { color: K.gold }), CH7.par(ctx.scene, wl.q, wl.r, 1, { color: K.gold })];
    await ctx.play(AnimGroup([...S.wallPar.map((m) => m.show()), Write(labL, { runTime: 0.6 }), Write(labR, { runTime: 0.6 }), segFlash(wl.p, wl.s, K.gold, 0.9), segFlash(wl.q, wl.r, K.gold, 0.9)]));
    // the same person, at true size, in each corner of the real wall: tall room at the left, a low ceiling at the right
    const h = WD.ROOM.PERSON, xl = -2.85, xr = 2.85;
    const pl = FIG.person([off[0] + xl, off[1] + FIG.wallY(xl, false)], h), pr = FIG.person([off[0] + xr, off[1] + FIG.wallY(xr, false)], h);
    await ctx.play(LaggedStart([pl.show(), pr.show()], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([Indicate(S.ph.person.mobs, { scale: 1.06, runTime: 0.9 }), Indicate(pr.mobs, { scale: 1.1, runTime: 0.9 })]));
  });

  // ================================================================== takeaway and teaser
  const KEEP_HEAD = 'A quadrilateral is a parallelogram if:';
  const KEEP = [
    'both pairs of opposite sides are parallel (the definition),',
    'both pairs of opposite sides are equal (Opposite Sides Test),',
    'one pair of opposite sides is both parallel and equal (Parallel-and-Equal Test),',
    'both pairs of opposite angles are equal (Opposite Angles Test), or',
    'its diagonals bisect each other (Diagonals Test).',
  ];
  const KEEP_FOOT = 'One parallel pair alone is not enough.';
  beat('takeaway', {
    learn: 'What to keep: five ways to prove a quadrilateral is a parallelogram. One parallel pair is never enough; parallel and equal, together, is.',
    teach: 'What to keep from this lesson.',
    ask: 'What are the main ideas of this lesson?',
    answer: 'A quadrilateral is a parallelogram if both pairs of opposite sides are parallel (definition) or equal, if one pair is both parallel and equal, if both pairs of opposite angles are equal, or if its diagonals bisect each other. One parallel pair, or one pair parallel and the other equal, is not enough.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const rows = (S.keep = list(ctx, KEEP, KEEP_HEAD, (k, x, y, w) => FIG.mini(FIVE[k], x, y, w), KEEP_FOOT));
    await ctx.play(FadeIn(rows[0], { runTime: 0.5 }));
    await ctx.play(LaggedStart(rows.slice(1, -1).map((r) => AnimGroup([FIG.showMini(r.slice(0, -1)), Write(r[r.length - 1], { runTime: 0.9 })])), { lagRatio: 0.5 }));
    await ctx.play(Write(rows[rows.length - 1][0], { runTime: 0.8 }));
  });

  beat('teaser', {
    learn: 'Next: a picture made only of gray squares. Up close it’s a blur; from across the room it’s a face. And a square is many shapes at once.',
    teach: 'Next: Rectangles, Rhombuses, Squares.',
    ask: 'How can a picture made only of gray squares show a face?',
    answer: 'Open; the next lesson looks at squares, rectangles and rhombuses, the special parallelograms, and at why a square is all three at once.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const { cols, rows, cell } = FIG.FACE;
    camNow(ctx, spec([-cols * cell / 2 - 0.3, -rows * cell / 2 - 0.3, cols * cell / 2 + 0.3, rows * cell / 2 + 0.3], { maxS: 40 }));
    const face = FIG.face([0, 0]);
    await ctx.play(LaggedStart(face.map((row) => FadeIn(row, { runTime: 0.4 })), { lagRatio: 0.25 }));
  });

  void Dot; void Label; void PathMob;
  root.LESSON = { title: 'Quadrilaterals That Are Parallelograms', beats, tint: TINT };
})(window);
