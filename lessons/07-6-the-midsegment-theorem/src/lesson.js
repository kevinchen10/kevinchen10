// "The Midsegment Theorem": the opening quote, then the beats, written for someone meeting the topic for the first time:
// every figure and mark is on screen before it is named or asked about, one idea per beat, a reason after each reveal,
// and before each construction (the point F, the diagonal XZ) a beat on what we need and a question on how to get it.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (mirror) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: gold the midsegment (the mirror AB, MN and NF, RN, LR, and GK and HJ once they are shown to be
// midsegments); pink the third side, twice as long (CD, QR, UA, TY, the diagonal XZ). Teal the vertical angles ∠1 and ∠2,
// lavender ∠3 and ∠4. Points, the other sides and the sight lines are white or gray. The learner's guess yellow, the truth
// blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim, TransformMatchingTex } = E;
  const FIG = root.FIG, K = FIG.K, WD = FIG.W;
  const { tc, lerp, lerpPt, mid } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);
  const merge = (...is) => is.reduce((a, b) => E.mergeInsets(a, b || {}), {});
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };

  // A caption must not wrap inside an equation ("MN =" at a line's end, "½ QR" on the next): each =, ∥ or ≅ that stands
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
  const at0 = (p) => (typeof p === 'function' ? p() : p);
  // a passing flash along a world polyline
  const pathFlash = (pts, color = K.text, closed = false, runTime = 1) => ShowPassingFlash(new PathMob(closed ? [...pts, pts[0]] : pts, { stroke: color, width: 3 }), { color, strokeWidth: 6, runTime, width: 0.4 });
  const segFlash = (p, q, color = K.text, runTime = 0.6) => pathFlash([at0(p), at0(q)], color, false, runTime);
  // tween the fields of a plain object (points too)
  const tweenTo = (obj, to, runTime = 1) => {
    let from = null;
    return new Anim({ runTime }, {
      begin: () => { from = {}; for (const k in to) from[k] = Array.isArray(obj[k]) ? obj[k].slice() : obj[k]; },
      update: (a) => { for (const k in to) obj[k] = Array.isArray(to[k]) ? [lerp(from[k][0], to[k][0], a), lerp(from[k][1], to[k][1], a)] : lerp(from[k], to[k], a); },
      finish: () => { for (const k in to) obj[k] = Array.isArray(to[k]) ? to[k].slice() : to[k]; },
    });
  };
  const instant = (fn) => new Anim({ runTime: 0.01 }, { finish: fn });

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
  // On a wide, short stage (a laptop) the equation rows stand in a column on the left and the figure keeps the full
  // height on the right; on a phone they stack across the top, above the figure.
  const sideRows = (ctx) => !ctx.narrow && ctx.size.w >= 900 && ctx.size.w / ctx.size.h > 1.6;
  const colW = (ctx) => Math.round(stageW(ctx) * 0.4);
  // a KaTeX line in row k of the equation rows, shrunk to fit their width
  function topLine(ctx, k, tex, o = {}) {
    const ui = ctx.uiScale, side = sideRows(ctx);
    let s = o.size || (ctx.narrow ? 17 : 21);
    const wd = W.measure(tex, { tex: true, size: s * ui }).w, max = o.width || (side ? colW(ctx) : stageW(ctx));
    if (wd > max) s = s * max / wd;
    const at = side ? [ctx.insets.left + 16 + colW(ctx) / 2, ctx.insets.top + 40 * ui + (k + 0.5) * lineH(ctx)] : [centerX(ctx), ctx.insets.top + 6 + (k + 0.5) * lineH(ctx)];
    return new Label(tex, { space: 'hud', at, size: s, color: o.color || K.text, z: 30 });
  }
  const topIns = (ctx, rows) => (sideRows(ctx) ? { left: colW(ctx) + 24 } : { top: rows * lineH(ctx) + 10 });
  // A card sizes its box from a measurement of its text that is kept for good: measured before the bold face has
  // loaded, the box comes out a line short. So the faces are loaded first (at most 1.5 s).
  async function cardFonts() {
    if (!document.fonts || !document.fonts.load) return;
    const wait = new Promise((r) => setTimeout(r, 1500));
    try { await Promise.race([Promise.all(['700', '400'].map((w) => document.fonts.load(`${w} 17px Newsreader`, 'The Midsegment Theorem Parallel Equal Test'))), wait]); } catch (e) { /* measure anyway */ }
  }

  // ---- KaTeX bits
  const mA = (s) => `\\measuredangle ${s}`;
  const rm = (s) => `\\mathrm{${s}}`;
  const gd = (s) => tc(K.gold, s);
  const pk = (s) => tc(K.pink, s);
  const tl = (s) => tc(K.teal, s);
  const lv = (s) => tc(K.lav, s);
  const deg = (s) => `${s}^{\\circ}`;
  const half = '\\tfrac{1}{2}';
  const seg = (s, f = (x) => x) => `\\overline{${f(rm(s))}}`;

  const polyOpts = (ctx, o = {}) => Object.assign({ width: lw(ctx), size: ctx.narrow ? 16 : 19, nameGap: ctx.narrow ? 10 : 14 }, o);
  const polyOf = (ctx, map, o = {}) => CH7.poly(ctx.scene, Object.keys(map).map((id) => ({ id, p: map[id], name: o.names === false ? '' : id })), polyOpts(ctx, o.poly));
  const sides = (P) => P.ids.map((a, i) => P.side(a + P.ids[(i + 1) % P.ids.length]).line);
  const names = (P) => P.ids.map((v) => P._vertex(v).nameMob).filter(Boolean);
  // draw a polygon's sides one after another, then write its names
  async function drawPoly(ctx, P, runTime = 0.6) {
    await ctx.play(LaggedStart(sides(P).map((m) => Create(m, { runTime })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(names(P).map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }));
  }
  // heading (degrees) of the outward normal of side ab, away from the vertex `opp`: where a midpoint's name goes
  const outward = (P, a, b, opp) => () => {
    const A = P.pt(a), B = P.pt(b), O = P.pt(opp), m = mid(A, B);
    let n = [-(B[1] - A[1]), B[0] - A[0]];
    if (n[0] * (O[0] - m[0]) + n[1] * (O[1] - m[1]) > 0) n = [-n[0], -n[1]];
    return Math.atan2(n[1], n[0]) * 180 / Math.PI;
  };
  // the midpoint of side ab as a named point of P (dot and name), following the corners
  const midPoint = (P, id, a, b, opp) => P.point(id, () => mid(P.pt(a), P.pt(b)), { name: id, nameDeg: outward(P, a, b, opp) });
  // a gray dashed line through p and q, clipped to a box; with function points it follows them every frame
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
  // a segment as its own mob (a copy that can slide), in a color
  const bar = (p, q, color, width = 3.5, z = 12) => new PathMob([at0(p), at0(q)], { stroke: color, width, z });
  // two copies of segment pq slide down and lie end to end on rs (rs twice as long and parallel)
  async function twoCopies(ctx, p, q, r, s, color, runTime = 1.1) {
    const P0 = at0(p), Q0 = at0(q), R0 = at0(r), S0 = at0(s), M0 = mid(R0, S0);
    const a = bar(P0, Q0, color), b = bar(P0, Q0, color);
    ctx.scene.add(a, b);
    await ctx.play(Transform(a, { pts: [R0, M0] }, { runTime }));
    await ctx.play(Transform(b, { pts: [M0, S0] }, { runTime }));
    return [a, b];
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
    test: { name: 'Parallel-and-Equal Test', text: 'A quadrilateral is a parallelogram if two opposite sides are both parallel and equal.' },
    mid: { name: 'The Midsegment Theorem', text: 'A midsegment of a triangle is parallel to the third side and half as long.' },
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

  // ---- tints: each quantity in the color it is drawn in, from the beat where it is first drawn so
  const TINT_AB = [['AB', K.gold, 'text']];
  const TINT_CD = [['CD', K.pink, 'text']];
  const TINT_MN = [['MN', K.gold, 'text']];
  const TINT_QR = [['QR', K.pink, 'text']];
  const TINT_NF = [['NF', K.gold, 'text']];
  const TINT_12 = [['∡1', K.teal], ['∡2', K.teal], ['∠1', K.teal], ['∠2', K.teal]];
  const TINT_34 = [['∡3', K.lav], ['∡4', K.lav], ['∠3', K.lav], ['∠4', K.lav]];
  const TINT_TUA = [['RN', K.gold, 'text'], ['UA', K.pink, 'text'], ['UM', K.pink, 'text']];
  const TINT_TYE = [['RL', K.gold, 'text'], ['LR', K.gold, 'text'], ['TY', K.pink, 'text']];
  const TINT_XZ = [['XZ', K.pink, 'text'], ['GK', K.gold, 'text'], ['HJ', K.gold, 'text']];

  // ================================================================== the mirror
  // on a phone the standing scene is cropped to the person, the wall and the reflection; the walk needs the whole floor
  const MIR_SPEC = (ctx, ins, walk = false) => spec(ctx.narrow && !walk ? [-5.8, WD.MIRROR_BOX[1], 5.8, WD.MIRROR_BOX[3]] : WD.MIRROR_BOX, { ins, maxS: 50, topPx: 10, botPx: 6 });
  // a name beside a live point, dx px right and dy px down (screen)
  const nameAt = (ctx, tex, p, dxPx, dyPx, color = K.text) => new Label(rm(tex), {
    at: () => { const q = at0(p), s = ctx.scene.cam.s || 40, u = ctx.uiScale; return [q[0] + dxPx * u / s, q[1] - dyPx * u / s]; },
    size: ctx.narrow ? 16 : 19, color, z: 20,
  });
  const dotAt = (p, color = K.text) => { const d = new Dot(at0(p), { r: 4, style: { fill: color, stroke: 'none', width: 0 }, z: 12 }); d.addUpdater((m) => { m.p = at0(p); }); return d; };
  // the mirror scene with everything named so far: opts.upTo = 'scene' | 'lines' | 'ab' | 'ticks' | 'tri'
  function mirrorScene(ctx, x = WD.STAND) {
    const st = { x };
    const m = FIG.mirror(ctx, st), at = m.at, ui = ctx.uiScale;
    const lab = (s, p, dy, dx = 0) => Text(s, { at: p, dy: dy * ui, dx: dx * ui, size: ctx.narrow ? 13 : 14, color: K.muted, z: 8 });
    m.wallLab = lab('wall', [0, 6.1], -12);
    m.floorLab = lab('floor', [ctx.narrow ? -5.3 : -6.6, 0], 13);
    m.pts = {
      E: { dot: dotAt(() => at().E), name: nameAt(ctx, 'E', () => [at().E[0] - 0.4, at().E[1]], -14, 0) },
      C: { dot: dotAt(() => at().C), name: nameAt(ctx, 'C', () => at().C, 16, -6) },
      D: { dot: dotAt(() => at().D), name: nameAt(ctx, 'D', () => at().D, 14, 14) },
      A: { dot: dotAt(() => at().A), name: nameAt(ctx, 'A', () => at().A, -14, -14) },
      B: { dot: dotAt(() => at().B), name: nameAt(ctx, 'B', () => at().B, 16, -12) },
    };
    m.ticks = [CH5.ticks(ctx.scene, () => at().E, () => at().A, 1), CH5.ticks(ctx.scene, () => at().A, () => at().C, 1),
      CH5.ticks(ctx.scene, () => at().E, () => at().B, 2), CH5.ticks(ctx.scene, () => at().B, () => at().D, 2)];
    return { st, m };
  }
  const showPts = (m, ids) => LaggedStart(ids.map((k) => AnimGroup([FadeIn(m.pts[k].dot, { runTime: 0.4 }), Write(m.pts[k].name, { runTime: 0.5 })])), { lagRatio: 0.4 });
  // everything the mirror beats drew, at once (the resolve)
  function mirrorAll(ctx, m) {
    const mobs = [m.floor, m.wall, m.wallLab, m.floorLab, ...m.you, ...m.ghost, m.mirror, m.sightC, m.sightD, m.cd, m.tri,
      ...['E', 'C', 'D', 'A', 'B'].flatMap((k) => [m.pts[k].dot, m.pts[k].name]), ...m.ticks.flatMap((t) => t.mobs)];
    m.mirror.pts = [m.at().B, m.at().A];
    ctx.scene.add(...mobs.filter((x) => !x.scene));
    return mobs;
  }

  beat('mirror', {
    learn: 'You stand facing a mirror on a wall. How tall must it be to show you all of yourself, head to toe, at once?',
    teach: 'How tall must the mirror be?',
    ask: 'How tall must a wall mirror be to show your whole body, head to feet?',
    answer: 'Held until the end of the lesson: half your height, wherever you stand.',
  }, async (ctx) => {
    reset();
    await wipe(ctx, 0.3);
    ctx.say();
    camNow(ctx, MIR_SPEC(ctx));
    const { st, m } = mirrorScene(ctx);
    S.st = st; S.mir = m;
    await ctx.play(AnimGroup([Create(m.floor, { runTime: 0.8 }), Create(m.wall, { runTime: 0.8 }), FadeIn(m.wallLab, { runTime: 0.6 }), FadeIn(m.floorLab, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(m.you.map((x) => Create(x, { runTime: 0.5 })), { lagRatio: 0.3 }));
    await ctx.play(Create(m.mirror, { runTime: 0.7 }));
    await ctx.play(LaggedStart(m.ghost.map((x) => FadeIn(x, { runTime: 0.5 })), { lagRatio: 0.2 }));
  });

  const HOOK_ITEMS = [{ id: 'tall', text: 'As tall as you are' }, { id: 'half', text: 'Half your height' }, { id: 'dep', text: 'It depends on how far away you stand' }];
  const hookOptions = (ctx) => options(ctx, HOOK_ITEMS, { layout: ctx.narrow ? 'column' : 'row' });
  beat('hook-guess', {
    learn: 'Make a guess: tap one of the three answers in the boxes below. We’ll find out at the end of the lesson.',
    teach: 'Tap one of the three answers below.',
    ask: 'How tall must the mirror be: as tall as you, half your height, or does it depend on how far away you stand?',
    answer: 'Held until the end of the lesson: half your height, at any distance.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.hookW = hookOptions(ctx));
    await ctx.play(cam(ctx, MIR_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 }));
    await ctx.play(w.show());
    S.hook = await ctx.ask(w, { default: 'half' });
    say(ctx, 'Saved: we’ll check your pick at the end. First, where the mirror has to be.', 'Your pick is saved for the end.');
    await ctx.play(segFlash(WD.MIRROR0[0], WD.MIRROR0[1], K.gold, 1.2));
  });

  beat('sight', {
    learn: 'In a mirror, your reflection seems to stand as far behind the wall as you stand in front of it, and it’s exactly as tall as you are.',
    teach: 'Your reflection: as far back, as tall.',
    ask: 'Where does your reflection seem to stand, and how tall is it?',
    answer: 'As far behind the mirror as you stand in front of it, and exactly as tall as you are.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(group([S.hookW.hide(), cam(ctx, MIR_SPEC(ctx), { runTime: 0.7 })]));
    S.hookW = null;
    // equal distances: gray dimension lines under the floor, one tick each; then a dashed level line over both heads
    const y = -0.45, x = WD.STAND, g = { stroke: K.muted, width: 1.5, z: 4 };
    const end = (xx) => Line([xx, y - 0.15], [xx, y + 0.15], g);
    S.dims = [Line([x, y], [0, y], g), Line([0, y], [-x, y], g), end(x), end(0), end(-x)];
    S.dimTicks = [CH5.ticks(ctx.scene, [x, y], [0, y], 1, { color: K.muted }), CH5.ticks(ctx.scene, [0, y], [-x, y], 1, { color: K.muted })];
    await ctx.play(LaggedStart(S.dims.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup(S.dimTicks.map((t) => t.show())));
    S.level = Line([x - 0.6, WD.HEIGHT], [-x + 0.6, WD.HEIGHT], { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 });
    await ctx.play(Create(S.level, { runTime: 1 }));
    await ctx.play(AnimGroup(S.mir.ghost.map((m) => Indicate(m, { scale: 1.03, runTime: 0.8 }))));
  });

  beat('sight-lines', {
    learn: 'Call your eyes E, and the top and the bottom of your reflection C and D. To see C, you look along EC; to see D, along ED.',
    teach: 'You see C along EC, and D along ED.',
    ask: 'Along which lines do you look to see the top and the bottom of your reflection?',
    answer: 'From your eyes E straight to the top C, along EC, and straight to the bottom D, along ED.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mir;
    await ctx.play(fadeAnim([S.dims, S.dimTicks.map((t) => t.mobs), S.level], 0.5));
    S.dims = S.dimTicks = S.level = null;
    await ctx.play(showPts(m, ['E', 'C', 'D']));
    await ctx.play(Create(m.sightC, { runTime: 0.9 }));
    await ctx.play(Create(m.sightD, { runTime: 0.9 }));
  });

  beat('need-ab', {
    learn: 'The lines you look along cross the wall at A and B. You see your whole reflection between them, so the mirror needs only AB.',
    teach: 'The mirror only needs to span AB.',
    ask: 'Which part of the wall must be covered by mirror?',
    answer: 'Only the stretch between A and B, where the lines you look along, EC and ED, cross the wall: all the light from your reflection reaches your eyes through that stretch.',
  }, async (ctx) => {
    ctx.tint(TINT_AB);
    ctx.say();
    const m = S.mir, A = m.at().A, B = m.at().B;
    await ctx.play(showPts(m, ['A', 'B']));
    await ctx.play(Transform(m.mirror, { pts: [B, A] }, { runTime: 1.2 }));
    await ctx.play(segFlash(B, A, K.gold, 0.9));
  });

  beat('midpoints', {
    learn: 'From how mirrors reflect light, one can prove that A and B are the midpoints of EC and ED. We take that as given.',
    teach: 'A and B are midpoints.',
    ask: 'Where do A and B sit on the lines EC and ED?',
    answer: 'A and B are the midpoints of EC and ED; this follows from how a mirror reflects light, and we take it as given.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mir, at = m.at();
    await ctx.play(AnimGroup([segFlash(at.E, at.A, K.text, 0.8), segFlash(at.A, at.C, K.text, 0.8), m.ticks[0].show(), m.ticks[1].show()]));
    await ctx.play(AnimGroup([segFlash(at.E, at.B, K.text, 0.8), segFlash(at.B, at.D, K.text, 0.8), m.ticks[2].show(), m.ticks[3].show()]));
  });

  beat('triangle-ecd', {
    learn: 'So the mirror AB joins the midpoints of two sides of △ECD. How long is a segment like that, compared with the third side, CD?',
    teach: 'AB joins midpoints of two sides of △ECD.',
    ask: 'What does the mirror AB have to do with △ECD?',
    answer: 'A and B are the midpoints of the sides EC and ED, so AB joins the midpoints of two sides of △ECD. The question is how it compares with the third side, CD.',
  }, async (ctx) => {
    ctx.tint(TINT_CD);
    ctx.say();
    const m = S.mir, at = m.at();
    await ctx.play(AnimGroup([FadeIn(m.tri, { runTime: 0.8 }), Create(m.cd, { runTime: 0.8 })]));
    await ctx.play(pathFlash([at.E, at.C, at.D, at.E], K.text, false, 1.4));
    await ctx.play(AnimGroup([segFlash(at.B, at.A, K.gold, 1), segFlash(at.D, at.C, K.pink, 1)]));
  });

  // ================================================================== △PQR: midsegments
  const TRI_SPEC = (ctx, ins) => spec(WD.TRI_BOX, { ins, maxS: 60, topPx: 14, botPx: 14 });
  const PROOF_SPEC = (ctx, ins) => spec(WD.PROOF_BOX, { ins, maxS: 60, topPx: 14, botPx: 14 });
  const newTri = (ctx) => CH7.shape(ctx.scene, WD.TRI, { mode: 'free', bounds: WD.TRI_BOX, minSide: 1.5, minAngle: 20, poly: polyOpts(ctx) });
  beat('define', {
    learn: 'Call a segment like AB, joining the midpoints of two sides of a triangle, a *midsegment*. In △PQR, M and N are midpoints, so MN is one.',
    teach: 'A midsegment joins two midpoints.',
    ask: 'What is a midsegment of a triangle?',
    answer: 'A segment whose two ends are the midpoints of two of the triangle’s sides. In △PQR, M is the midpoint of PQ and N of PR, so MN is a midsegment.',
  }, async (ctx) => {
    ctx.tint(TINT_MN);
    ctx.say();
    await wipe(ctx);
    S.mir = null;
    camNow(ctx, TRI_SPEC(ctx));
    const sh = (S.sh = newTri(ctx)), P = sh.poly;
    await drawPoly(ctx, P);
    S.M = midPoint(P, 'M', 'P', 'Q', 'R');
    S.N = midPoint(P, 'N', 'P', 'R', 'Q');
    S.triTicks = [P.ticks('PM', 1), P.ticks('MQ', 1), P.ticks('PN', 2), P.ticks('NR', 2)];
    await ctx.play(AnimGroup([S.M.show(), S.triTicks[0].show(), S.triTicks[1].show()]));
    await ctx.play(AnimGroup([S.N.show(), S.triTicks[2].show(), S.triTicks[3].show()]));
    S.mn = P.seg('M', 'N', { color: K.gold, width: lw(ctx) + 1 });
    await ctx.play(Create(S.mn.line, { runTime: 0.8 }));
  });

  const HM_SAY = {
    n3: 'Yes, 3. A triangle has three sides, so three midpoints, and each pair of midpoints gives one midsegment.',
    n1: 'There’s one for each pair of sides. Three sides give three midpoints, and three pairs of them: 3 midsegments.',
    n2: 'Three sides give three midpoints. Join them in pairs and you get three segments, not two.',
    n6: 'Each midsegment joins two of the three midpoints, and MN is the same segment as NM. That makes 3, not 6.',
  };
  beat('how-many', {
    learn: 'How many different midsegments does one triangle have? Tap a number in the boxes below.',
    teach: 'Tap 1, 2, 3 or 6 below.',
    ask: 'How many different midsegments does one triangle have?',
    answer: 'Three: a triangle has three sides, so three midpoints, and each of the three pairs of midpoints is joined by one midsegment.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    const w = (S.opts = options(ctx, [{ id: 'n1', text: '1' }, { id: 'n2', text: '2' }, { id: 'n3', text: '3' }, { id: 'n6', text: '6' }], { layout: 'row' }));
    await ctx.play(cam(ctx, TRI_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n3' });
    say(ctx, HM_SAY[g] || HM_SAY.n3, 'Three midsegments.');
    await ctx.play(w.reveal('n3'));
    // the midpoint of QR, and the other two midsegments, in gray
    const q = () => mid(P.pt('Q'), P.pt('R'));
    S.third = dotAt(q, K.muted);
    S.others = [new PathMob([S.M.p(), q()], { stroke: K.muted, width: 2, z: 9 }), new PathMob([S.N.p(), q()], { stroke: K.muted, width: 2, z: 9 })];
    await ctx.play(FadeIn(S.third, { runTime: 0.5 }));
    await ctx.play(LaggedStart(S.others.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.5 }));
  });

  const MG_SAY = {
    half: 'Yes: two copies of MN fill QR exactly, and MN looks parallel to it. Next, reshape the triangle and see if that lasts.',
    none: 'There is one: two copies of MN fill QR exactly, and MN looks parallel to it. Next, reshape the triangle and watch.',
    eq: 'Two copies of MN fill QR, so MN is only half as long. It looks parallel too. Next, reshape the triangle and watch.',
  };
  beat('mid-guess', {
    learn: 'How does the midsegment MN compare with the third side, QR, in length? Tap one of the three choices in the boxes below.',
    teach: 'Tap one of the three choices below.',
    ask: 'How does the length of the midsegment MN compare with the length of the third side, QR?',
    answer: 'MN = ½ QR: two copies of MN, laid end to end, fill QR exactly. MN also looks parallel to QR.',
  }, async (ctx) => {
    ctx.tint(TINT_QR);
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.opts.hide(), fadeAnim([S.third, S.others], 0.5)]));
    S.opts = null; S.third = null; S.others = null;
    P.side('QR').set({ color: K.pink });
    await ctx.play(segFlash(P.pt('Q'), P.pt('R'), K.pink, 1));
    const w = (S.opts = options(ctx, [{ id: 'eq', text: `${rm('MN')} = ${rm('QR')}`, tex: true }, { id: 'half', text: `${rm('MN')} = ${half}\\,${rm('QR')}`, tex: true }, { id: 'none', text: 'No fixed relation' }]));
    await ctx.play(cam(ctx, TRI_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'half' });
    say(ctx, MG_SAY[g] || MG_SAY.half, 'MN = ½ QR, it seems.');
    await ctx.play(w.reveal('half'));
    S.copies = await twoCopies(ctx, S.M.p(), S.N.p(), P.pt('Q'), P.pt('R'), K.gold);
  });

  const movedText = (sh) => `corners moved: ${Math.min(2, sh.moved())} of 2`;
  beat('mid-drag', {
    learn: 'Drag the white dots at the corners of △PQR. M and N stay midpoints. Watch the lengths, and the dashed lines beyond MN and QR.',
    teach: 'Drag the white dots at the corners.',
    ask: 'As the triangle changes shape, what happens to MN compared with QR?',
    answer: 'QR ÷ MN stays exactly 2, and the dashed lines through MN and QR never meet: MN stays parallel to QR and half as long.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    await ctx.play(group([S.opts.hide(), fadeAnim(S.copies, 0.5)]));
    S.opts = null; S.copies = null;
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'MN', label: rm('MN'), value: () => P.length('M', 'N'), dp: 1, color: K.gold },
      { id: 'QR', label: rm('QR'), value: () => P.length('Q', 'R'), dp: 1, color: K.pink },
      { id: 'ratio', label: `${pk(rm('QR'))} \\div ${gd(rm('MN'))}`, value: () => P.length('Q', 'R') / P.length('M', 'N'), dp: 2 },
      { id: 'moved', text: () => movedText(sh), color: K.muted },
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, TRI_SPEC(ctx, R.inset()), { runTime: 0.7 })]));
    const vb = visBox(ctx, [-12, -8, 12, 8], R.inset());
    S.ext = [dashed(S.M.p, S.N.p, vb), dashed(P.p('Q'), P.p('R'), vb)];
    await ctx.play(AnimGroup(S.ext.map((m) => Create(m, { runTime: 0.8 }))));
    let told = false;
    sh.on(() => {
      ctx.store.state = sh.draft;
      if (!told && sh.moved() >= 2) { told = true; say(ctx, 'QR ÷ MN stayed 2, and the dashed lines never met: parallel. But a few triangles aren’t every triangle. Next: why.', 'Always half, always parallel.'); }
      ctx.poke();
    });
    await runExplore(ctx, sh, () => sh.moved() >= 2, sh.handles);
  });

  // ================================================================== why: what we need, an idea, the construction
  beat('proof-need', {
    learn: 'Why? Opposite sides of a parallelogram are parallel and equal. Could MN and QR be opposite sides of one? No: MN is too short.',
    teach: 'A parallelogram? MN is too short.',
    ask: 'Which shape could give us parallel and equal sides, and why can’t MN and QR be its opposite sides as they are?',
    answer: 'A parallelogram: its opposite sides are parallel (definition) and equal (Parallelogram Sides Property). But MN is shorter than QR, so as they are, MN and QR cannot be opposite sides of one.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.sh, P = sh.poly;
    sh.lock();
    await ctx.play(group([S.read.hide(), fadeAnim(S.ext, 0.5)]));
    S.read = null; S.ext = null;
    await ctx.play(AnimGroup([sh.reset({ runTime: 1 }), cam(ctx, PROOF_SPEC(ctx, topIns(ctx, 1)), { runTime: 1 })]));
    S.goal = topLine(ctx, 0, `${seg('MN', gd)} \\parallel ${seg('QR', pk)},\\ \\ ${gd(rm('MN'))} = ${half}\\,${pk(rm('QR'))}\\ \\ ?`, { color: K.muted });
    await ctx.play(Write(S.goal, { runTime: 0.9 }));
    // QR slides up to MN's level, centered on it: it overhangs MN at both ends
    const Q = P.pt('Q'), R = P.pt('R'), m = mid(S.M.p(), S.N.p()), hw = (R[0] - Q[0]) / 2;
    // below MN's segment (z 9): where they overlap, the gold MN stays on top and only the pink overhang shows
    S.ghostQR = new PathMob([Q, R], { stroke: K.pink, width: 2, dash: '6 5', z: 8 });
    ctx.scene.add(S.ghostQR);
    await ctx.play(Transform(S.ghostQR, { pts: [[m[0] - hw, m[1]], [m[0] + hw, m[1]]] }, { runTime: 1.3 }));
    await ctx.play(segFlash(S.M.p(), S.N.p(), K.gold, 0.9));
  });

  beat('proof-idea', {
    learn: 'What if MN were twice as long? Stretch it past N by its own length. Could that longer segment be the side opposite QR in a parallelogram?',
    teach: 'Double MN past N: opposite QR?',
    ask: 'How could MN become as long as QR, and what would we hope to find?',
    answer: 'Extend it past N by its own length, to twice MN. We hope that longer segment and QR are opposite sides of a parallelogram, which would make them parallel and equal.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(fadeAnim(S.ghostQR, 0.5));
    S.ghostQR = null;
    const M0 = S.M.p(), N0 = S.N.p(), F0 = WD.F;
    S.ghostMN = new PathMob([M0, N0], { stroke: K.gold, width: 2.5, dash: '6 5', z: 9 });
    ctx.scene.add(S.ghostMN);
    await ctx.play(Transform(S.ghostMN, { pts: [N0, F0] }, { runTime: 1.3 }));
    // the parallelogram it would make, in gray: up from R
    S.ghostRF = new PathMob([P.pt('R'), F0], { stroke: K.muted, width: 1.5, dash: '6 5', z: 4 });
    await ctx.play(Create(S.ghostRF, { runTime: 0.7 }));
    S.qMark = new Label('?', { at: F0, dx: 16 * ctx.uiScale, size: ctx.narrow ? 18 : 22, color: K.muted, z: 20 });
    await ctx.play(FadeIn(S.qMark, { runTime: 0.5 }));
  });

  beat('extend', {
    learn: 'Extend MN past N to F with NF = MN (Ruler Postulate); draw RF. A parallelogram QRFM would need RF ∥ MQ and RF = MQ.',
    teach: 'Extend MN to F, NF = MN; draw RF.',
    ask: 'How is F chosen, what do we draw next, and what would make QRFM a parallelogram?',
    answer: 'F is on line MN beyond N with NF = MN (the Ruler Postulate gives a point at any distance along a line). Then RF is drawn. If RF ∥ MQ and RF = MQ, the Parallel-and-Equal Test makes QRFM a parallelogram.',
  }, async (ctx) => {
    ctx.tint(TINT_NF);
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(fadeAnim(S.qMark, 0.3));
    S.qMark = null;
    S.F = P.point('F', WD.F, { name: 'F', nameDeg: 20 });
    S.nf = P.seg('N', 'F', { color: K.gold, width: lw(ctx) + 1 });
    await ctx.play(Create(S.nf.line, { runTime: 0.7 }));
    ctx.scene.remove(S.ghostMN);
    S.ghostMN = null;
    await ctx.play(S.F.show());
    S.rf = P.seg('R', 'F', { width: lw(ctx) });
    await ctx.play(Create(S.rf.line, { runTime: 0.7 }));
    ctx.scene.remove(S.ghostRF);
    S.ghostRF = null;
    await ctx.play(AnimGroup([segFlash(S.M.p(), S.N.p(), K.gold, 1), segFlash(S.N.p(), WD.F, K.gold, 1), fadeAnim(S.goal, 0.6)]));
    S.goal = null;
    // what we'd want: RF and MQ, the two sides that would be opposite in QRFM
    await ctx.play(AnimGroup([segFlash(P.pt('R'), WD.F, K.text, 1.1), segFlash(P.pt('Q'), S.M.p(), K.text, 1.1)]));
  });

  // the proof's rows at the top; on a phone a pair that would be too small is split over two rows
  beat('cong-sides', {
    learn: 'RF sits in △RFN, and PM, which equals MQ, sits in △PMN. Congruent? MN = NF, as built, and PN = NR, since N is the midpoint of PR.',
    teach: '△PMN ≅ △RFN? MN = NF, PN = NR.',
    ask: 'Why look at △PMN and △RFN, and which of their sides are equal?',
    answer: 'RF is a side of △RFN, and PM, which equals MQ, is a side of △PMN: if the triangles are congruent, RF = PM = MQ. MN = NF, because F was chosen that way, and PN = NR, because N is the midpoint of PR.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(cam(ctx, PROOF_SPEC(ctx, topIns(ctx, 3)), { runTime: 0.6 }));
    S.sh1 = P.shade(['P', 'M', 'N'], { color: K.text, opacity: 0.15 });
    S.sh2 = P.shade(['R', 'F', 'N'], { color: K.text, opacity: 0.15 });
    // RF in its triangle, PM in its own
    await ctx.play(AnimGroup([S.sh2.show(), segFlash(P.pt('R'), WD.F, K.text, 1)]));
    await ctx.play(AnimGroup([S.sh1.show(), segFlash(P.pt('P'), S.M.p(), K.text, 1)]));
    S.rows = [topLine(ctx, 0, `${gd(rm('MN'))} = ${gd(rm('NF'))},\\quad ${rm('PN')} = ${rm('NR')}`)];
    await ctx.play(AnimGroup([segFlash(S.M.p(), S.N.p(), K.gold, 1), segFlash(S.N.p(), WD.F, K.gold, 1)]));
    await ctx.play(AnimGroup([segFlash(P.pt('P'), S.N.p(), K.text, 1), segFlash(S.N.p(), P.pt('R'), K.text, 1), Indicate(S.triTicks[2].mob, { scale: 1.5, runTime: 0.9 }), Indicate(S.triTicks[3].mob, { scale: 1.5, runTime: 0.9 })]));
    await ctx.play(Write(S.rows[0], { runTime: 0.8 }));
  });

  const ang = (ctx, P, v, a, b, color, label) => P.markAt(v, a, b, { color, rpx: ctx.narrow ? 20 : 24, width: 2.5, label, labelColor: color, size: ctx.narrow ? 14 : 15, labelGap: 7 });
  beat('cong', {
    learn: 'And ∡1 = ∡2, since they are vertical angles. Two sides and the angle between them match, so △PMN ≅ △RFN, by S.A.S.',
    teach: '∡1 = ∡2, so △PMN ≅ △RFN by S.A.S.',
    ask: 'Why are △PMN and △RFN congruent?',
    answer: 'MN = NF and PN = NR, and the angles between them, ∠1 and ∠2, are vertical angles, so they are equal (Vertical Angle Theorem). Two sides and the included angle: S.A.S.',
  }, async (ctx) => {
    ctx.tint(TINT_12);
    ctx.say();
    const P = S.sh.poly;
    S.a1 = ang(ctx, P, 'N', 'P', 'M', K.teal, '1');
    S.a2 = ang(ctx, P, 'N', 'R', 'F', K.teal, '2');
    await ctx.play(AnimGroup([S.a1.show(), S.a2.show()]));
    await ctx.play(AnimGroup([S.a1.flash(), S.a2.flash()]));
    S.rows.push(topLine(ctx, 1, `${tl(mA('1'))} = ${tl(mA('2'))}`));
    await ctx.play(Write(S.rows[1], { runTime: 0.6 }));
    S.rows.push(topLine(ctx, 2, `\\triangle ${rm('PMN')} \\cong \\triangle ${rm('RFN')}`));
    await ctx.play(Write(S.rows[2], { runTime: 0.8 }));
  });

  beat('equal-rf', {
    learn: 'So RF = PM, as matching parts of congruent triangles. And PM = MQ, since M is a midpoint. Put MQ in place of PM: RF = MQ.',
    teach: 'RF = PM and PM = MQ, so RF = MQ.',
    ask: 'Why is RF = MQ?',
    answer: 'RF and PM are corresponding sides of the congruent triangles, so RF = PM; PM = MQ because M is the midpoint of PQ. Substituting MQ for PM gives RF = MQ.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([fadeAnim(S.rows, 0.4), S.sh1.hide(), S.sh2.hide()]));
    S.sh1 = S.sh2 = null;
    S.rows = [topLine(ctx, 0, `${rm('RF')} = ${rm('PM')}`)];
    await ctx.play(AnimGroup([segFlash(P.pt('R'), WD.F, K.text, 1), segFlash(P.pt('P'), S.M.p(), K.text, 1), Write(S.rows[0], { runTime: 0.6 })]));
    S.rows.push(topLine(ctx, 1, `${rm('PM')} = ${rm('MQ')}`));
    await ctx.play(AnimGroup([Indicate(S.triTicks[0].mob, { scale: 1.5, runTime: 0.8 }), Indicate(S.triTicks[1].mob, { scale: 1.5, runTime: 0.8 }), Write(S.rows[1], { runTime: 0.6 })]));
    // MQ, from the line below, takes the place of PM: RF = MQ
    const to = topLine(ctx, 0, `${rm('RF')} = ${rm('MQ')}`);
    await ctx.play(TransformMatchingTex(S.rows[0], to, { extra: [S.rows[1]], key: [[rm('PM'), null]], runTime: 1.3 }));
    S.rows[0] = to;
    S.rfTick = P.ticks('RF', 1);
    await ctx.play(S.rfTick.show());
  });

  beat('parallel-rf', {
    learn: 'Also ∡3 = ∡4, matching parts again. They are alternate interior angles, so PQ ∥ RF (Alternate Interior Angles Test), and so MQ ∥ RF.',
    teach: '∡3 = ∡4, so MQ ∥ RF.',
    ask: 'Why is MQ parallel to RF?',
    answer: '∠3 and ∠4 are corresponding angles of the congruent triangles, so they are equal. With PR as the transversal they are alternate interior angles, so PQ ∥ RF (Alternate Interior Angles Test); MQ lies along PQ.',
  }, async (ctx) => {
    ctx.tint(TINT_34);
    ctx.say();
    const P = S.sh.poly;
    S.a3 = ang(ctx, P, 'P', 'M', 'N', K.lav, '3');
    S.a4 = ang(ctx, P, 'R', 'F', 'N', K.lav, '4');
    await ctx.play(AnimGroup([S.a3.show(), S.a4.show()]));
    const vb = visBox(ctx, [-12, -8, 12, 8], topIns(ctx, 3));
    S.lines = [dashed(P.p('P'), P.p('Q'), vb), dashed(P.p('R'), () => WD.F, vb)];
    await ctx.play(AnimGroup([...S.lines.map((m) => Create(m, { runTime: 0.7 })), segFlash(P.pt('P'), P.pt('R'), K.text, 1.1)]));
    await ctx.play(AnimGroup([S.a3.flash(), S.a4.flash(), fadeAnim(S.rows[1], 0.4)]));
    S.rows = [S.rows[0], topLine(ctx, 1, `${lv(mA('3'))} = ${lv(mA('4'))}`)];
    await ctx.play(Write(S.rows[1], { runTime: 0.6 }));
    // both point up (Q to M, R to F), and sit below the single ticks at the middle of MQ and RF
    S.par1 = [P.par('QM', 1, { at: 0.3 }), P.par('RF', 1, { at: 0.3 })];
    await ctx.play(AnimGroup(S.par1.map((m) => m.show())));
    S.rows.push(topLine(ctx, 2, `${seg('MQ')} \\parallel ${seg('RF')}`));
    await ctx.play(Write(S.rows[2], { runTime: 0.6 }));
  });

  const PG_SPEC = (ctx) => (ins) => PROOF_SPEC(ctx, ins);
  beat('pgram', {
    learn: 'So MQ and RF are both parallel and equal. By the Parallel-and-Equal Test, that makes QRFM a parallelogram.',
    teach: 'QRFM is a parallelogram.',
    ask: 'Why is QRFM a parallelogram?',
    answer: 'Two of its opposite sides, MQ and RF, are both parallel and equal, so it is a parallelogram by the Parallel-and-Equal Test.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(fadeAnim([S.rows, S.lines], 0.5));
    S.rows = null; S.lines = null;
    S.shade = P.shade(['Q', 'R', 'F', 'M'], { color: K.text, opacity: 0.15 });
    await ctx.play(S.shade.show());
    await ctx.play(AnimGroup([segFlash(S.M.p(), P.pt('Q'), K.text, 1), segFlash(P.pt('R'), WD.F, K.text, 1), ...S.par1.map((m) => Indicate(m.mob, { scale: 1.5, runTime: 0.9 })),
      Indicate(S.triTicks[1].mob, { scale: 1.5, runTime: 0.9 }), Indicate(S.rfTick.mob, { scale: 1.5, runTime: 0.9 })]));
    S.card = await showCard(ctx, CARDS.test, PG_SPEC(ctx));
    await ctx.play(S.card.flash());
  });

  beat('parallel-mn', {
    learn: 'A parallelogram’s opposite sides are parallel and equal: MF ∥ QR and MF = QR. MN lies on MF, so it is parallel too.',
    teach: 'So MN ∥ QR, and MF = QR.',
    ask: 'What does the parallelogram QRFM tell us about MF, and so about MN?',
    answer: 'Its opposite sides MF and QR are parallel (definition of a parallelogram) and equal (Parallelogram Sides Property). MN is part of MF, so MN ∥ QR: the first half of the theorem.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(group([S.card.hide(), cam(ctx, PROOF_SPEC(ctx, topIns(ctx, 4)), { runTime: 0.7 })]));
    S.card = null;
    await ctx.play(AnimGroup([pathFlash([S.M.p(), WD.F], K.gold, false, 1.1), segFlash(P.pt('Q'), P.pt('R'), K.pink, 1.1)]));
    S.par2 = [P.par('MF', 2, { at: 0.75 }), P.par('QR', 2, { at: 0.6 })];
    await ctx.play(AnimGroup(S.par2.map((m) => m.show())));
    S.rows = [topLine(ctx, 0, `${seg('MF')} \\parallel ${seg('QR', pk)}`), topLine(ctx, 1, `${rm('MF')} = ${pk(rm('QR'))}`)];
    await ctx.play(LaggedStart(S.rows.map((r) => Write(r, { runTime: 0.6 })), { lagRatio: 0.6 }));
    await ctx.play(S.shade.hide());
    S.shade = null;
    await ctx.play(segFlash(S.M.p(), S.N.p(), K.gold, 1));
    S.rows.push(topLine(ctx, 2, `${seg('MN', gd)} \\parallel ${seg('QR', pk)}`));
    await ctx.play(Write(S.rows[2], { runTime: 0.6 }));
  });

  beat('half', {
    learn: 'N is the midpoint of MF, so MN is half of MF. And MF is as long as QR, so the midsegment is half the third side. Both parts are proved.',
    teach: 'MN = ½ MF = ½ QR.',
    ask: 'Why is MN half of QR?',
    answer: 'NF = MN, so N is the midpoint of MF and MN = ½ MF (Midpoint Theorem). Substituting QR for MF, since MF = QR, gives MN = ½ QR.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([segFlash(S.M.p(), S.N.p(), K.gold, 1), segFlash(S.N.p(), WD.F, K.gold, 1)]));
    S.rows.push(topLine(ctx, 3, `${gd(rm('MN'))} = ${half}\\,${rm('MF')}`));
    await ctx.play(Write(S.rows[3], { runTime: 0.7 }));
    // QR, from the line MF = QR, takes the place of MF
    const to = topLine(ctx, 3, `${gd(rm('MN'))} = ${half}\\,${pk(rm('QR'))}`);
    await ctx.play(TransformMatchingTex(S.rows[3], to, { extra: [S.rows[1]], key: [[rm('MF'), null]], runTime: 1.3 }));
    S.rows[3] = to;
  });

  beat('theorem', {
    learn: 'Nothing in the proof used this triangle’s particular shape, so it works for every triangle. That’s *the Midsegment Theorem*.',
    teach: 'The Midsegment Theorem.',
    ask: 'What does the Midsegment Theorem say, and why does it hold for every triangle?',
    answer: 'A midsegment of a triangle is parallel to the third side and half as long. The proof used only that M and N are midpoints, so it covers every triangle.',
  }, async (ctx) => {
    ctx.say();
    const P = S.sh.poly;
    await ctx.play(fadeAnim([S.rows, S.nf.mobs, S.rf.mobs, S.F.mobs, S.a1, S.a2, S.a3, S.a4, S.rfTick.mobs, S.par1.map((m) => m.mobs), S.par2.map((m) => m.mobs)], 0.6));
    S.rows = null;
    await ctx.play(AnimGroup([segFlash(S.M.p(), S.N.p(), K.gold, 1.1), segFlash(P.pt('Q'), P.pt('R'), K.pink, 1.1)]));
    S.card = await showCard(ctx, CARDS.mid, (ins) => TRI_SPEC(ctx, ins));
  });

  // ================================================================== △TUA
  const TUA_SPEC = (ctx, ins) => spec(WD.TUA_BOX, { ins, maxS: 85, topPx: 16, botPx: 22 });
  const TG_SAY = {
    para: 'Yes. By the theorem, RN ∥ UA and NM ∥ TU, so both pairs of RUMN’s opposite sides are parallel: a parallelogram.',
    trap: 'Both midsegments give a parallel pair: RN ∥ UM and NM ∥ RU. Two parallel pairs make RUMN a parallelogram, not a trapezoid.',
    rhom: 'A rhombus needs four equal sides, and nothing makes RN equal NM. Both pairs of sides are parallel: a parallelogram.',
  };
  beat('tua-guess', {
    learn: '△TUA has midpoints R, N and M, so RN and NM are midsegments. What is RUMN? Tap Parallelogram, Trapezoid or Rhombus below.',
    teach: 'Tap a shape name below.',
    ask: 'In △TUA, RN and NM are midsegments. What kind of quadrilateral is RUMN?',
    answer: 'A parallelogram: by the Midsegment Theorem RN ∥ UA (so RN ∥ UM) and NM ∥ TU (so NM ∥ RU). Both pairs of opposite sides are parallel.',
  }, async (ctx) => {
    ctx.tint(TINT_TUA);
    ctx.say();
    S.card = null;
    await wipe(ctx);
    S.sh = null;
    const w = (S.opts = options(ctx, [{ id: 'para', text: 'Parallelogram' }, { id: 'trap', text: 'Trapezoid' }, { id: 'rhom', text: 'Rhombus' }], { layout: 'auto' }));
    camNow(ctx, TUA_SPEC(ctx, { bottom: w.inset().bottom }));
    const P = (S.tua = polyOf(ctx, WD.TUA));
    P.side('UA').set({ color: K.pink });
    await drawPoly(ctx, P);
    S.tR = midPoint(P, 'R', 'T', 'U', 'A');
    S.tN = midPoint(P, 'N', 'T', 'A', 'U');
    S.tM = P.point('M', () => mid(P.pt('U'), P.pt('A')), { name: 'M', nameDeg: 270 });
    S.tTicks = [P.ticks('TR', 1), P.ticks('RU', 1), P.ticks('TN', 2), P.ticks('NA', 2), P.ticks('UM', 3, { color: K.pink }), P.ticks('MA', 3, { color: K.pink })];
    await ctx.play(LaggedStart([S.tR, S.tN, S.tM].map((x) => x.show()), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(S.tTicks.map((t) => t.show())));
    S.rn = P.seg('R', 'N', { color: K.gold, width: lw(ctx) + 1 });
    S.nm = P.seg('N', 'M', { width: lw(ctx) });
    await ctx.play(LaggedStart([Create(S.rn.line, { runTime: 0.7 }), Create(S.nm.line, { runTime: 0.7 })], { lagRatio: 0.6 }));
    // the quadrilateral asked about, RUMN, outlined once
    await ctx.play(pathFlash([S.tR.p(), P.pt('U'), S.tM.p(), S.tN.p()], K.text, true, 1.3));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'para' });
    say(ctx, TG_SAY[g] || TG_SAY.para, 'RUMN is a parallelogram.');
    await ctx.play(w.reveal('para'));
    // M is known to be a midpoint by now: UM's triple ticks give way to its arrowhead, so U's corner stays clear
    S.tPar = [P.par('RN', 1, { color: K.gold }), P.par('UM', 1, { color: K.gold }), P.par('NM', 2), P.par('RU', 2, { at: 0.3 })];
    S.tShade = P.shade(['R', 'U', 'M', 'N'], { color: K.text, opacity: 0.12 });
    await ctx.play(AnimGroup([S.tShade.show(), fadeAnim(S.tTicks.slice(4).map((t) => t.mobs), 0.4), ...S.tPar.map((m) => m.show())]));
    S.tTicks = S.tTicks.slice(0, 4);
  });

  // a number beside a segment, on the side away from `away`, `px` screen pixels off
  const segLab = (ctx, tex, p, q, away, px, color = K.text) => new Label(tex, {
    at: () => {
      const A = at0(p), B = at0(q), O = at0(away), m = mid(A, B), L = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1;
      let n = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L];
      if (n[0] * (O[0] - m[0]) + n[1] * (O[1] - m[1]) > 0) n = [-n[0], -n[1]];
      const k = px * ctx.uiScale / (ctx.scene.cam.s || 40);
      return [m[0] + n[0] * k, m[1] + n[1] * k];
    },
    size: ctx.narrow ? 14 : 16, color, z: 20,
  });
  const arcLab = (ctx, P, v, label, color = K.text) => P.mark(v, { color, rpx: ctx.narrow ? 18 : 22, width: 2, label, labelColor: color, size: ctx.narrow ? 14 : 15, labelGap: 7 });
  beat('tua-sides', {
    learn: 'Say ∡T = 40°, ∡U = 70°, TR = 25 and RN = 17. R is the midpoint of TU, so TU = 50; by the theorem, UA = 2 · 17 = 34.',
    teach: 'TU = 2 · 25 = 50; UA = 2 · 17 = 34.',
    ask: 'Given TR = 25 and RN = 17, how long are TU and UA?',
    answer: 'TU = 2 · TR = 50, since R is the midpoint of TU. RN = ½ UA by the Midsegment Theorem, so UA = 2 · RN = 34.',
  }, async (ctx) => {
    ctx.say();
    const P = S.tua, pt = (v) => P.pt(v);
    await ctx.play(group([S.opts.hide(), S.tShade.hide(), cam(ctx, TUA_SPEC(ctx, topIns(ctx, 2)), { runTime: 0.7 })]));
    S.opts = null; S.tShade = null;
    S.tArc = { T: arcLab(ctx, P, 'T', deg('40')), U: arcLab(ctx, P, 'U', deg('70')) };
    S.tLab = {
      TR: segLab(ctx, '25', () => pt('T'), S.tR.p, () => pt('A'), 16),
      RN: segLab(ctx, '17', S.tR.p, S.tN.p, S.tM.p, 14, K.gold),
    };
    await ctx.play(LaggedStart([S.tArc.T.show(), S.tArc.U.show(), Write(S.tLab.TR, { runTime: 0.5 }), Write(S.tLab.RN, { runTime: 0.5 })], { lagRatio: 0.4 }));
    S.rows = [topLine(ctx, 0, `${rm('TU')} = 2 \\cdot 25 = 50`)];
    await ctx.play(AnimGroup([Write(S.rows[0], { runTime: 0.7 }), segFlash(pt('T'), pt('U'), K.text, 1)]));
    S.rows.push(topLine(ctx, 1, `${pk(rm('UA'))} = 2 \\cdot ${gd(rm('RN'))}`));
    await ctx.play(Write(S.rows[1], { runTime: 0.6 }));
    // 17 flies in from the label on RN, in place of RN
    const to = topLine(ctx, 1, `${pk(rm('UA'))} = 2 \\cdot ${gd('17')} = 34`);
    await ctx.play(TransformMatchingTex(S.rows[1], to, { extra: [S.tLab.RN], key: [[gd(rm('RN')), null]], runTime: 1.3 }));
    S.rows[1] = to;
    S.tLab.TU = segLab(ctx, `${rm('TU')} = 50`, () => pt('T'), () => pt('U'), () => pt('A'), 78);
    S.tLab.UA = segLab(ctx, `${pk(rm('UA'))} = 34`, () => pt('U'), () => pt('A'), () => pt('T'), 46);
    await ctx.play(AnimGroup([Write(S.tLab.TU, { runTime: 0.5 }), Write(S.tLab.UA, { runTime: 0.5 })]));
  });

  beat('tua-angle', {
    learn: 'RUMN is a parallelogram, so its opposite sides and angles are equal: UM = RN = 17, and ∡RNM = ∡U = 70°.',
    teach: 'UM = RN = 17; ∡RNM = ∡U = 70°.',
    ask: 'How long is UM, and what is ∡RNM?',
    answer: 'RUMN is a parallelogram, so UM = RN = 17 (Parallelogram Sides Property) and ∡RNM = ∡U = 70° (Parallelogram Angles Property).',
  }, async (ctx) => {
    ctx.say();
    const P = S.tua, pt = (v) => P.pt(v);
    await ctx.play(fadeAnim(S.rows, 0.4));
    S.rows = [topLine(ctx, 0, `${pk(rm('UM'))} = ${gd(rm('RN'))} = 17`)];
    await ctx.play(AnimGroup([segFlash(pt('U'), S.tM.p(), K.pink, 1), segFlash(S.tR.p(), S.tN.p(), K.gold, 1), Write(S.rows[0], { runTime: 0.7 })]));
    S.tLab.UM = segLab(ctx, '17', () => pt('U'), S.tM.p, () => pt('T'), 14, K.pink);
    await ctx.play(Write(S.tLab.UM, { runTime: 0.5 }));
    S.tArc.N = P.markAt('N', 'R', 'M', { color: K.text, rpx: ctx.narrow ? 18 : 22, width: 2, label: deg('70'), size: ctx.narrow ? 14 : 15, labelGap: 7 });
    await ctx.play(AnimGroup([S.tArc.N.show(), S.tArc.U.flash()]));
    S.rows.push(topLine(ctx, 1, `${mA(rm('RNM'))} = ${mA(rm('U'))} = ${deg('70')}`));
    await ctx.play(Write(S.rows[1], { runTime: 0.7 }));
  });

  // ================================================================== the trapezoid puzzle, again
  const PUZ_SPEC = (ctx) => spec(WD.PUZ_BOX, { maxS: 60 });
  beat('callback', {
    learn: 'Recall the trapezoid lesson’s puzzle? Its cuts were midsegments, so each small triangle has sides half the big one’s: all four match.',
    teach: 'The puzzle’s cuts were midsegments.',
    ask: 'Why did joining the midpoints of the equilateral triangle cut it into four identical triangles?',
    answer: 'The three cuts are midsegments, so each is half as long as the side it is parallel to: every small triangle has sides 4, 4 and 4, half of the big triangle’s 8.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    S.tua = null;
    camNow(ctx, PUZ_SPEC(ctx));
    const { P, Q, R } = WD.PUZ, w = lw(ctx);
    const mPQ = mid(P, Q), mQR = mid(Q, R), mRP = mid(R, P);
    S.puz = new PathMob([P, Q, R], { closed: true, stroke: K.text, width: w, z: 6, join: 'miter' });
    await ctx.play(Create(S.puz, { runTime: 0.9 }));
    // each cut, then the side it is parallel to: the cut gold, the side pink
    const cuts = [[mRP, mQR, P, Q], [mPQ, mQR, P, R], [mPQ, mRP, Q, R]];
    S.cuts = cuts.map(([a, b]) => Line(a, b, { stroke: K.gold, width: w + 1, z: 7 }));
    await ctx.play(LaggedStart(S.cuts.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    for (const [a, b, c, d] of cuts) await ctx.play(AnimGroup([segFlash(a, b, K.gold, 0.9), segFlash(c, d, K.pink, 0.9)]));
  });

  // ================================================================== your turn: △TYE
  const TYE_SPEC = (ctx, ins) => spec(WD.TYE_BOX, { ins, maxS: 60, topPx: 30, botPx: 34 });
  const YT_SAY = {
    m6: 'Yes, x = −6. The midsegment LR is half the third side, TY. Next, the algebra.',
    p45: 'x = 45 makes LR twice TY: the side doubled instead of the midsegment. The midsegment is the short one. Next, the algebra.',
    p25: 'x = 2.5 makes LR equal to TY. But a midsegment is half the third side, not the same length. Next, the algebra.',
  };
  beat('your-turn', {
    learn: 'Your turn. In △TYE, RL is a midsegment; TY = x + 40 and LR = 3x + 35. Find x: tap a value in the boxes below.',
    teach: 'Tap −6, 2.5 or 45 below.',
    ask: 'In △TYE, RL is a midsegment, TY = x + 40 and LR = 3x + 35. What is x?',
    answer: 'x = −6. The midsegment is half the third side, so TY = 2 · LR: x + 40 = 2(3x + 35) = 6x + 70, so 5x = −30 and x = −6. Then TY = 34 and LR = 17.',
  }, async (ctx) => {
    ctx.tint(TINT_TYE);
    ctx.say();
    await wipe(ctx);
    S.puz = null; S.cuts = null;
    const w = (S.opts = options(ctx, [{ id: 'm6', text: '−6' }, { id: 'p25', text: '2.5' }, { id: 'p45', text: '45' }], { layout: 'row', markWrong: true }));
    camNow(ctx, TYE_SPEC(ctx, { bottom: w.inset().bottom }));
    const P = (S.tye = polyOf(ctx, WD.TYE));
    P.side('TY').set({ color: K.pink });
    await drawPoly(ctx, P);
    S.yR = midPoint(P, 'R', 'T', 'E', 'Y');
    S.yL = midPoint(P, 'L', 'Y', 'E', 'T');
    S.yTicks = [P.ticks('TR', 1), P.ticks('RE', 1), P.ticks('EL', 2), P.ticks('LY', 2)];
    await ctx.play(AnimGroup([S.yR.show(), S.yL.show(), ...S.yTicks.map((t) => t.show())]));
    S.rl = P.seg('R', 'L', { color: K.gold, width: lw(ctx) + 1 });
    await ctx.play(Create(S.rl.line, { runTime: 0.7 }));
    S.yLab = {
      TY: new Label(`${pk(rm('TY'))} = x + 40`, { at: () => mid(P.pt('T'), P.pt('Y')), dy: 22 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.text, z: 20 }),
      LR: new Label(`${gd(rm('LR'))} = 3x + 35`, { at: () => mid(S.yR.p(), S.yL.p()), dy: 20 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.text, z: 20 }),
    };
    await ctx.play(LaggedStart([Write(S.yLab.TY, { runTime: 0.6 }), Write(S.yLab.LR, { runTime: 0.6 })], { lagRatio: 0.5 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'm6' });
    say(ctx, YT_SAY[g] || YT_SAY.m6, 'x = −6.');
    await ctx.play(w.reveal('m6'));
    // the half and the whole, once more (also keeps a quick second tap on a phone from landing as a double tap)
    await ctx.play(AnimGroup([segFlash(S.yR.p(), S.yL.p(), K.gold, 1.2), segFlash(P.pt('T'), P.pt('Y'), K.pink, 1.2)]));
  });

  beat('your-turn-solve', {
    learn: 'TY is twice LR. Put in the two expressions, then multiply out the brackets: x + 40 = 6x + 70.',
    teach: 'TY = 2 · LR: x + 40 = 6x + 70.',
    ask: 'Which equation does the Midsegment Theorem give, and what is it with the brackets multiplied out?',
    answer: 'TY = 2 · LR, so x + 40 = 2(3x + 35); multiplied out, x + 40 = 6x + 70.',
  }, async (ctx) => {
    ctx.say();
    // a phone keeps a fifth row free: LR's working goes there, too wide to sit between R and L
    await ctx.play(group([S.opts.hide(), cam(ctx, TYE_SPEC(ctx, topIns(ctx, ctx.narrow ? 5 : 4)), { runTime: 0.7 })]));
    S.opts = null;
    S.rows = [topLine(ctx, 0, `${pk(rm('TY'))} = 2 \\cdot ${gd(rm('LR'))}`)];
    await ctx.play(Write(S.rows[0], { runTime: 0.7 }));
    // the two expressions fly in from the figure's labels, in place of TY and LR
    const to = topLine(ctx, 0, 'x + 40 = 2(3x + 35)');
    await ctx.play(TransformMatchingTex(S.rows[0], to, { extra: [S.yLab.TY, S.yLab.LR], key: [[pk(rm('TY')), null], [gd(rm('LR')), null], ['\\cdot', null]], runTime: 1.5 }));
    S.rows[0] = to;
    S.rows.push(topLine(ctx, 1, 'x + 40 = 6x + 70'));
    await ctx.play(Write(S.rows[1], { runTime: 0.8 }));
  });

  beat('your-turn-x', {
    learn: 'Take x and 70 from both sides: −30 = 5x, so x = −6. A negative x is fine: TY = −6 + 40 = 34 and LR = 3(−6) + 35 = 17, half of it.',
    teach: 'x = −6: TY = 34, LR = 17.',
    ask: 'What is x, and how long are TY and LR?',
    answer: 'Subtracting x and 70 from both sides gives −30 = 5x, so x = −6. Then TY = −6 + 40 = 34 and LR = 3(−6) + 35 = 17, half of TY.',
  }, async (ctx) => {
    ctx.say();
    const P = S.tye;
    S.rows.push(topLine(ctx, 2, '-30 = 5x'));
    await ctx.play(Write(S.rows[2], { runTime: 0.7 }));
    S.rows.push(topLine(ctx, 3, 'x = -6'));
    await ctx.play(Write(S.rows[3], { runTime: 0.6 }));
    // −6 flies down from x = −6 into the label on TY, in place of x
    const ty = new Label(`${pk(rm('TY'))} = -6 + 40 = 34`, { at: () => mid(P.pt('T'), P.pt('Y')), dy: 22 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.text, z: 20 });
    await ctx.play(TransformMatchingTex(S.yLab.TY, ty, { extra: [S.rows[3]], key: [['x', null]], runTime: 1.4 }));
    S.yLab.TY = ty;
    // LR worked out from its own expression: in its label on a laptop; on a phone, too wide for the gap between R and
    // L, in a row under x = −6, and the label shows the result
    const lrWork = `${gd(rm('LR'))} = 3(-6) + 35 = 17`;
    const lr = new Label(ctx.narrow ? `${gd(rm('LR'))} = 17` : lrWork, { at: () => mid(S.yR.p(), S.yL.p()), dy: 20 * ctx.uiScale, size: ctx.narrow ? 15 : 17, color: K.text, z: 20 });
    if (ctx.narrow) {
      S.rows.push(topLine(ctx, 4, lrWork));
      await ctx.play(Write(S.rows[4], { runTime: 0.7 }));
    }
    await ctx.play(AnimGroup([FadeOut(S.yLab.LR, { runTime: 0.4 }), Write(lr, { runTime: 0.6 })]));
    S.yLab.LR = lr;
  });

  beat('your-turn-why', {
    learn: 'Why not 45? It came from 3x + 35 = 2(x + 40), which doubles the side TY. The midsegment is what gets doubled.',
    teach: 'Double LR to get TY, not the reverse.',
    ask: 'Why is x = 45 wrong?',
    answer: 'x = 45 solves 3x + 35 = 2(x + 40), which says the midsegment is twice the side. It is the other way round: two copies of the midsegment LR fill the side TY, so TY = 2 · LR.',
  }, async (ctx) => {
    ctx.say();
    const P = S.tye;
    await ctx.play(fadeAnim(S.rows, 0.4));
    S.rows = [topLine(ctx, 0, `3x + 35 = 2(x + 40)`, { color: K.muted })];
    await ctx.play(Write(S.rows[0], { runTime: 0.7 }));
    S.strike = new PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: K.muted, width: 2, z: 31 });
    const r = S.rows[0], ww = W.measure(r.content, { tex: true, size: r.size * ctx.uiScale }).w, c = r.at;
    S.strike.pts = [[c[0] - ww / 2 - 6, c[1]], [c[0] + ww / 2 + 6, c[1]]];
    await ctx.play(Create(S.strike, { runTime: 0.5 }));
    S.copies = await twoCopies(ctx, S.yR.p(), S.yL.p(), P.pt('T'), P.pt('Y'), K.gold);
    S.rows.push(topLine(ctx, 1, `${pk(rm('TY'))} = 2 \\cdot ${gd(rm('LR'))}`));
    await ctx.play(Write(S.rows[1], { runTime: 0.7 }));
  });

  // ================================================================== any quadrilateral
  const QUAD_SPEC = (ctx, ins) => spec(WD.QUAD_BOX, { ins, maxS: 60, topPx: 10, botPx: 10 });
  const newQuad = (ctx) => CH7.shape(ctx.scene, WD.QUAD, { mode: 'free', bounds: WD.QUAD_BOUNDS, minSide: 1.5, minAngle: 20, poly: polyOpts(ctx) });
  const VAR_IDS = [['G', 'W', 'X', 'Y'], ['H', 'X', 'Y', 'W'], ['J', 'Y', 'Z', 'W'], ['K', 'Z', 'W', 'X']];
  beat('any-quad', {
    learn: 'Now take any quadrilateral, WXYZ. Mark the midpoints G, H, J and K of its four sides, and join them in order to make GHJK.',
    teach: 'Join the midpoints of WXYZ in order.',
    ask: 'What is GHJK?',
    answer: 'The quadrilateral made by joining the midpoints G, H, J, K of the sides WX, XY, YZ, ZW of WXYZ, in order.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    S.tye = null; S.copies = null; S.strike = null; S.rows = null;
    camNow(ctx, QUAD_SPEC(ctx));
    const sh = (S.q = newQuad(ctx)), P = sh.poly;
    await drawPoly(ctx, P);
    S.qm = {};
    for (const [id, a, b, opp] of VAR_IDS) S.qm[id] = midPoint(P, id, a, b, opp);
    await ctx.play(LaggedStart(VAR_IDS.map(([id]) => S.qm[id].show()), { lagRatio: 0.5 }));
    S.v = { GH: P.seg('G', 'H', { width: lw(ctx) }), HJ: P.seg('H', 'J', { width: lw(ctx) }), JK: P.seg('J', 'K', { width: lw(ctx) }), KG: P.seg('K', 'G', { width: lw(ctx) }) };
    await ctx.play(LaggedStart(Object.values(S.v).map((s) => Create(s.line, { runTime: 0.6 })), { lagRatio: 0.7 }));
  });

  const VG_SAY = {
    para: 'Yes, always a parallelogram, however lopsided WXYZ is. Reshape it next and see.',
    dep: 'Surprisingly, it doesn’t depend: for every WXYZ, GHJK is a parallelogram. Reshape it next and see.',
    rect: 'Its angles change with WXYZ, so it isn’t always a rectangle. But it is always a parallelogram. Reshape it next and see.',
  };
  beat('varignon-guess', {
    learn: 'What kind of quadrilateral is GHJK? Tap one of the three choices in the boxes below.',
    teach: 'Tap one of the three choices below.',
    ask: 'What kind of quadrilateral is GHJK, made by joining the midpoints of any quadrilateral’s sides?',
    answer: 'Always a parallelogram, whatever the shape of WXYZ.',
  }, async (ctx) => {
    ctx.say();
    const P = S.q.poly;
    const w = (S.opts = options(ctx, [{ id: 'para', text: 'Always a parallelogram' }, { id: 'rect', text: 'Always a rectangle' }, { id: 'dep', text: 'It depends on WXYZ' }]));
    await ctx.play(cam(ctx, QUAD_SPEC(ctx, { bottom: w.inset().bottom }), { runTime: 0.7 }));
    S.qMark = new Label('?', { at: () => { const ps = ['G', 'H', 'J', 'K'].map((k) => P.pt(k)); return [ps.reduce((s, p) => s + p[0], 0) / 4, ps.reduce((s, p) => s + p[1], 0) / 4]; }, size: ctx.narrow ? 20 : 24, color: K.muted, z: 20 });
    await ctx.play(AnimGroup([FadeIn(S.qMark, { runTime: 0.5 }), pathFlash(['G', 'H', 'J', 'K'].map((k) => P.pt(k)), K.text, true, 1.3)]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'para' });
    say(ctx, VG_SAY[g] || VG_SAY.para, 'Always a parallelogram.');
    await ctx.play(w.reveal('para'));
    await ctx.play(pathFlash(['G', 'H', 'J', 'K'].map((k) => P.pt(k)), K.text, true, 1.2));
  });

  const qMovedText = (sh) => `corners moved: ${Math.min(2, sh.moved())} of 2`;
  beat('varignon-drag', {
    learn: 'Drag the white dots at the corners of WXYZ. Watch the lengths, and the dashed lines beyond the sides of GHJK.',
    teach: 'Drag the white corner dots of WXYZ.',
    ask: 'As WXYZ changes shape, what stays true of GHJK?',
    answer: 'Its opposite sides stay parallel (the dashed lines never meet) and equal (the readout pairs them): it stays a parallelogram.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.q, P = sh.poly;
    await ctx.play(group([S.opts.hide(), fadeAnim(S.qMark, 0.4)]));
    S.opts = null; S.qMark = null;
    const row = (a, b) => ({ id: a + b, label: rm(a + b), value: () => P.length(a, b), dp: 1 });
    const R = (S.read = CH7.readout(ctx.scene, [row('G', 'K'), row('H', 'J'), row('G', 'H'), row('J', 'K'), { id: 'moved', text: () => qMovedText(sh), color: K.muted }]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, QUAD_SPEC(ctx, R.inset()), { runTime: 0.7 })]));
    const vb = visBox(ctx, [-12, -8, 12, 8], R.inset());
    S.ext = [['G', 'H'], ['H', 'J'], ['J', 'K'], ['K', 'G']].map(([a, b]) => dashed(P.p(a), P.p(b), vb));
    await ctx.play(AnimGroup(S.ext.map((m) => Create(m, { runTime: 0.8 }))));
    let told = false;
    sh.on(() => {
      ctx.store.state = sh.draft;
      if (!told && sh.moved() >= 2) { told = true; say(ctx, 'GHJK’s opposite sides stayed parallel and equal every time: still a parallelogram. Next: why.', 'Still a parallelogram.'); }
      ctx.poke();
    });
    await runExplore(ctx, sh, () => sh.moved() >= 2, sh.handles);
  });

  beat('varignon-need', {
    learn: 'Why? The Midsegment Theorem is about triangles, and none is drawn here. What one segment would cut WXYZ into two triangles?',
    teach: 'What segment would make two triangles?',
    ask: 'The Midsegment Theorem needs a triangle. How can we get triangles inside WXYZ?',
    answer: 'Draw a diagonal: it cuts WXYZ into two triangles, and sides of GHJK become their midsegments.',
  }, async (ctx) => {
    ctx.say();
    const sh = S.q, P = sh.poly;
    sh.lock();
    await ctx.play(group([S.read.hide(), fadeAnim(S.ext, 0.5)]));
    S.read = null; S.ext = null;
    await ctx.play(AnimGroup([sh.reset({ runTime: 1 }), cam(ctx, QUAD_SPEC(ctx), { runTime: 1 })]));
    await ctx.play(pathFlash(['W', 'X', 'Y', 'Z'].map((k) => P.pt(k)), K.text, true, 1.4));
    S.qMark = new Label('?', { at: [-0.2, 0.1], size: ctx.narrow ? 20 : 24, color: K.muted, z: 20 });
    await ctx.play(FadeIn(S.qMark, { runTime: 0.5 }));
  });

  beat('varignon-why', {
    learn: 'Draw the diagonal XZ. GK is a midsegment of △WXZ and HJ one of △YXZ, so both are parallel to it and half as long.',
    teach: 'GK and HJ: each ∥ XZ and half of it.',
    ask: 'Why are GK and HJ each parallel to XZ and half as long?',
    answer: 'GK joins the midpoints of two sides of △WXZ, and HJ of △YXZ; the third side of both is XZ. By the Midsegment Theorem each is parallel to XZ and half as long.',
  }, async (ctx) => {
    ctx.tint(TINT_XZ);
    ctx.say();
    const P = S.q.poly;
    await ctx.play(group([fadeAnim(S.qMark, 0.3), cam(ctx, QUAD_SPEC(ctx, topIns(ctx, 2)), { runTime: 0.6 })]));
    S.qMark = null;
    S.xz = P.seg('X', 'Z', { color: K.pink, width: lw(ctx) });
    await ctx.play(Create(S.xz.line, { runTime: 0.8 }));
    const sd = (ids) => P.shade(ids, { color: K.text, opacity: 0.13 });
    S.qShade = sd(['W', 'X', 'Z']);
    await ctx.play(S.qShade.show());
    S.v.KG.set({ color: K.gold, width: lw(ctx) + 1 });
    await ctx.play(AnimGroup([segFlash(S.qm.G.p(), S.qm.K.p(), K.gold, 1), segFlash(P.pt('X'), P.pt('Z'), K.pink, 1)]));
    const row = (a, k) => topLine(ctx, k, `${gd(rm(a))} = ${half}\\,${pk(rm('XZ'))}`);
    S.rows = [row('GK', 0)];
    await ctx.play(Write(S.rows[0], { runTime: 0.6 }));
    await ctx.play(S.qShade.hide());
    S.qShade = sd(['Y', 'X', 'Z']);
    await ctx.play(S.qShade.show());
    S.v.HJ.set({ color: K.gold, width: lw(ctx) + 1 });
    await ctx.play(AnimGroup([segFlash(S.qm.H.p(), S.qm.J.p(), K.gold, 1), segFlash(P.pt('X'), P.pt('Z'), K.pink, 1)]));
    S.rows.push(topLine(ctx, 1, `${gd(rm('HJ'))} = ${half}\\,${pk(rm('XZ'))}`));
    await ctx.play(Write(S.rows[1], { runTime: 0.6 }));
    await ctx.play(S.qShade.hide());
    S.qShade = null;
    // all three point up-left: G to K, H to J, X to Z
    S.qPar = [P.par('GK', 1, { color: K.gold }), P.par('HJ', 1, { color: K.gold }), P.par('XZ', 1, { color: K.pink, at: 0.4 })];
    await ctx.play(AnimGroup(S.qPar.map((m) => m.show())));
  });

  beat('varignon-equal', {
    learn: 'Both are half of XZ, so they are equal: GK = HJ.',
    teach: 'Both half of XZ: GK = HJ.',
    ask: 'Why is GK = HJ?',
    answer: 'GK = ½ XZ and HJ = ½ XZ: both are half of the same segment XZ, so GK = HJ.',
  }, async (ctx) => {
    ctx.say();
    // the two halves of XZ meet: GK = ½ XZ and HJ = ½ XZ give GK = HJ, the HJ flying up from the second row
    const to = topLine(ctx, 0, `${gd(rm('GK'))} = ${gd(rm('HJ'))}`);
    await ctx.play(TransformMatchingTex(S.rows[0], to, { extra: [S.rows[1]], key: [[`${half}\\,${pk(rm('XZ'))}`, null]], runTime: 1.3 }));
    S.rows[0] = to;
    await ctx.play(AnimGroup([FadeOut(S.rows[1], { runTime: 0.4 }), segFlash(S.qm.G.p(), S.qm.K.p(), K.gold, 1), segFlash(S.qm.H.p(), S.qm.J.p(), K.gold, 1)]));
    S.rows[1] = null;
  });

  beat('varignon-end', {
    learn: 'Both are also parallel to XZ, so GK ∥ HJ (Parallel to a Third Line Theorem). Parallel-and-Equal Test: GHJK is a parallelogram.',
    teach: 'GK ∥ HJ too: a parallelogram.',
    ask: 'Why is GK ∥ HJ, and why is GHJK a parallelogram?',
    answer: 'GK and HJ are both parallel to XZ, so GK ∥ HJ by the Parallel to a Third Line Theorem. With GK = HJ, two opposite sides are parallel and equal: a parallelogram by the Parallel-and-Equal Test.',
  }, async (ctx) => {
    ctx.say();
    const P = S.q.poly;
    // both parallel to XZ, so parallel to each other: the three arrowheads pulse
    S.rows[1] = topLine(ctx, 1, `${seg('GK', gd)} \\parallel ${seg('HJ', gd)}`);
    await ctx.play(AnimGroup([...S.qPar.map((m) => Indicate(m.mob, { scale: 1.5, runTime: 0.9 })), segFlash(P.pt('X'), P.pt('Z'), K.pink, 1), Write(S.rows[1], { runTime: 0.6 })]));
    await ctx.play(fadeAnim(S.rows, 0.4));
    S.rows = null;
    S.card = await showCard(ctx, CARDS.test, (ins) => QUAD_SPEC(ctx, ins));
    await ctx.play(S.card.flash());
    S.qShade = P.shade(['G', 'H', 'J', 'K'], { color: K.text, opacity: 0.15 });
    await ctx.play(S.qShade.show());
  });

  // ================================================================== back to the mirror
  const RES_SAY = {
    half: 'Yes, half. The mirror is a midsegment of △ECD, so AB = ½ CD, and CD is exactly your height.',
    other: 'Half your height. The mirror is a midsegment of △ECD, so AB = ½ CD, and CD is exactly your height.',
  };
  beat('resolve', {
    learn: RES_SAY.half,
    teach: 'Half your height: AB = ½ CD.',
    ask: 'How tall must the mirror be?',
    answer: 'Half your height: AB is a midsegment of △ECD, so AB = ½ CD, and CD, your reflection, is as tall as you are.',
  }, async (ctx) => {
    await wipe(ctx);
    S.q = null; S.qm = null; S.v = null; S.card = null; S.rows = null;
    const pick = S.hook || 'half';
    say(ctx, pick === 'half' ? RES_SAY.half : RES_SAY.other, 'Half your height: AB = ½ CD.');
    const w = (S.hookW = hookOptions(ctx));
    camNow(ctx, MIR_SPEC(ctx, { bottom: w.inset().bottom }));
    const { st, m } = mirrorScene(ctx);
    S.st = st; S.mir = m;
    const mobs = mirrorAll(ctx, m);
    await ctx.play(AnimGroup(mobs.map((x) => FadeIn(x, { runTime: 0.6 }))));
    w.setDraft(pick);
    w.lock();
    await ctx.play(w.show());
    await ctx.play(w.reveal('half'));
    const at = m.at();
    await ctx.play(AnimGroup([segFlash(at.B, at.A, K.gold, 1), segFlash(at.D, at.C, K.pink, 1)]));
    S.copies = await twoCopies(ctx, at.B, at.A, at.D, at.C, K.gold);
  });

  const walked = () => `walked: ${Math.min(WD.WALK_NEED, S.walk || 0).toFixed(1)} of ${WD.WALK_NEED.toFixed(1)}`;
  beat('resolve-drag', {
    learn: 'Does it depend on how far away you stand? Drag the white dot at your feet to walk toward or away from the mirror. Watch A and B.',
    teach: 'Drag the white dot at the feet.',
    ask: 'Does the size of the mirror you need depend on how far from the wall you stand?',
    answer: 'No. As you walk, your reflection walks too, and A and B stay where they are: AB is always half your height.',
  }, async (ctx) => {
    ctx.say();
    const m = S.mir, st = S.st;
    await ctx.play(group([S.hookW.hide(), fadeAnim(S.copies, 0.5)]));
    S.hookW = null; S.copies = null;
    S.walk = 0;
    const R = (S.read = CH7.readout(ctx.scene, [
      { id: 'dist', label: '\\text{to the wall}', value: () => -st.x, dp: 1 },
      { id: 'AB', label: rm('AB'), value: () => { const a = m.at(); return Math.hypot(a.A[0] - a.B[0], a.A[1] - a.B[1]); }, dp: 1, color: K.gold },
      { id: 'walked', text: walked, color: K.muted },
    ]));
    await ctx.play(AnimGroup([R.show(), cam(ctx, MIR_SPEC(ctx, R.inset(), true), { runTime: 0.7 })]));
    const w = (S.feet = W.dragPoint(ctx.scene, [st.x, 0], { bounds: [WD.WALK[0], 0, WD.WALK[1], 0], label: 'Drag your feet along the floor' }));
    for (const x of w.mobs) if (x.scene) ctx.scene.remove(x);
    const [ring, dot, hit] = w.mobs;
    let last = st.x, told = false;
    w.on((p) => {
      const q = Array.isArray(p) ? p : w.value;
      st.x = q[0];
      S.walk += Math.abs(st.x - last);
      last = st.x;
      ctx.store.state = st.x;
      if (!told && S.walk >= WD.WALK_NEED) { told = true; say(ctx, 'A and B never moved: AB stayed half your height, near or far. Distance doesn’t matter.', 'Distance doesn’t matter.'); }
      ctx.poke();
    });
    const handle = { hit, ring, dot };
    const restore = {
      setDraft: (x) => { st.x = x; S.walk = WD.WALK_NEED; w.setDraft([x, 0]); },
      lock: () => { w.lock(); for (const x of [ring, dot, hit]) if (x.scene) ctx.scene.remove(x); },
    };
    await runExplore(ctx, restore, () => S.walk >= WD.WALK_NEED, [handle]);
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'A midsegment joins the midpoints of two sides of a triangle; every triangle has three.',
    'The Midsegment Theorem: a midsegment is parallel to the third side and half as long.',
    'Join the midpoints of any quadrilateral’s sides in order: you always get a parallelogram.',
    'For your whole body, a mirror half your height is enough, at any distance.',
  ];
  const KEEP_ICONS = ['mid', 'thm', 'quad', 'mirror'];
  beat('takeaway', {
    learn: 'To keep: a midsegment is parallel to the third side and half as long. That sizes your mirror and finds parallelograms.',
    teach: 'What to keep from this lesson.',
    ask: 'What are the main ideas of this lesson?',
    answer: 'A midsegment joins the midpoints of two sides of a triangle (every triangle has three). The Midsegment Theorem: it is parallel to the third side and half as long. So the midpoints of any quadrilateral’s sides make a parallelogram, and a mirror half your height shows all of you.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    S.mir = null; S.read = null; S.feet = null;
    const rows = (S.keep = list(ctx, KEEP, (k, x, y, w) => FIG.mini(KEEP_ICONS[k], x, y, w)));
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FIG.showMini(r.slice(0, -1)), Write(r[r.length - 1], { runTime: 0.9 })])), { lagRatio: 0.5 }));
  });

  beat('teaser', {
    learn: 'Next chapter: a famous woodcut shows a village by day and by night, each the other’s mirror image. We begin with reflections.',
    teach: 'Next chapter: reflections.',
    ask: 'How is the right half of the picture related to the left half?',
    answer: 'Open; the next chapter, on transformations, starts with reflections: each point on one side has a mirror image on the other.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    S.keep = null;
    camNow(ctx, spec(WD.TEASE_BOX, { maxS: 50 }));
    const v = (S.village = FIG.village(ctx));
    await ctx.play(LaggedStart(v.left.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.15 }));
    await ctx.play(Create(v.line, { runTime: 0.8 }));
    await ctx.play(LaggedStart(v.right.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.15 }));
    await ctx.play(LaggedStart(v.birds.map((m) => Create(m, { runTime: 0.4 })), { lagRatio: 0.2 }));
  });

  void Dot; void Text; void tc; void instant; void tweenTo; void lerpPt; void ShowPassingFlash;
  root.LESSON = { title: 'The Midsegment Theorem', beats };
})(window);
