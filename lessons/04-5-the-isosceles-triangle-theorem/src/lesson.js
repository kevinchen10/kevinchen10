// "The Isosceles Triangle Theorem": the opening quote, then 39 beats, written for someone meeting the topic for the first
// time: every object is shown before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (glass) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors (one per quantity): the equal sides gold (1 tick); the angles opposite them teal (1 arc); ∠E matched with itself
// lavender (2 arcs); the base DF matched with FD pink (2 ticks); the mirror white, a mirror image or copy dashed gray with a
// light fill. △PEA: PE = EA gold, ∠P and ∠A teal, ∠1 and ∠2 white, the added ∡PER = ∡AER pink (2 arcs), ER violet (3 ticks).
// The learner's guess yellow, the truth blue; green and red only mean right and wrong.
// A caption names a part in its on-screen color from the beat where the figure first draws it in that color (ctx.tint),
// at most three tinted symbols in a caption; white points, sides and labels stay white in the words.
(function (root) {
  const { Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, TransformMatchingTex } = E;
  const FIG = root.FIG;
  const K = {
    text: '#ffffff', muted: '#888888', teal: '#5cd0b3', pink: '#ee8fc6', gold: '#f0ac5f', lav: '#c08ce8', violet: '#8c93f5',
    guess: '#ffff00', truth: '#58c4dd',
  };
  // caption colors (ctx.tint): a side's name in words and in TeX alike; an angle as ∠X / ∡X in words and \angle X /
  // \measuredangle X in TeX
  const angT = (v, c) => [[`∠${v}`, c, 'text'], [`∡${v}`, c, 'text'], [`\\angle ${v}`, c, 'tex'], [`\\measuredangle ${v}`, c, 'tex']];
  const sidesT = (ks, c) => ks.map((k) => [k, c]);
  const tc = (color, s) => `\\textcolor{${color}}{${s}}`;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (...ms) => ms.flat(Infinity).filter((m) => m && m.scene);
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const sw = (ctx) => (ctx.narrow ? 1.8 : 2);
  const LBL = (ctx) => (ctx.narrow ? 18 : 20);
  const tri = (ctx, verts, o = {}) => CH4.poly(ctx.scene, verts, Object.assign({ width: sw(ctx), labelSize: LBL(ctx), z: 10 }, o));
  // the look of a mirror image or a copy: dashed gray with a light fill (its letters stay white)
  const IMG = { dash: [6, 4], color: K.muted, fill: K.muted, fillOpacity: 0.12 };
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
  const sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const mul = (p, k) => [p[0] * k, p[1] * k];
  const unit = (v) => { const l = Math.hypot(v[0], v[1]) || 1; return [v[0] / l, v[1] / l]; };
  const rotV = (v, deg) => { const c = Math.cos(deg * Math.PI / 180), s = Math.sin(deg * Math.PI / 180); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const lerpP = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const fmt1 = (v) => (Math.round(v * 10) / 10).toFixed(1);

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of ctx.scene.mobs.slice()) ctx.scene.remove(m);
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    for (const m of list) if (m.scene) m.scene.remove(m);
  }

  // The camera region for a picture whose extent is x0..x1, y0..y1 in world units plus px margins for labels
  // (lp, rp, tp, bp), so the labels always have room whatever the zoom. `ins` are extra insets (options, panels, tables).
  // fitScale: the px per world unit that region gets
  function fitScale(ctx, o) {
    const i = ctx.insets, ui = ctx.uiScale, pad = ctx.narrow ? 10 : 20, ex = o.ins || {};
    const bw = ctx.size.w - i.left - i.right - 2 * pad - (ex.left || 0) - (ex.right || 0);
    const bh = ctx.size.h - i.top - i.bottom - 2 * pad - (ex.top || 0) - (ex.bottom || 0);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    return Math.max(4, Math.min((bw - lp - rp) / (o.x1 - o.x0), (bh - tp - bp) / Math.max(1e-6, o.y1 - o.y0), (o.maxS ?? 200) * ui));
  }
  function fitBox(ctx, o) {
    const ui = ctx.uiScale, s = fitScale(ctx, o);
    const lp = (o.lp ?? 24) * ui, rp = (o.rp ?? 24) * ui, tp = (o.tp ?? 24) * ui, bp = (o.bp ?? 24) * ui;
    return [o.x0 - lp / s, o.y0 - bp / s, o.x1 + rp / s, o.y1 + tp / s];
  }
  const camOpts = (ctx, o, extra) => Object.assign({ insets: o.ins, pad: ctx.narrow ? 10 : 20 }, extra);
  const camNow = (ctx, o) => ctx.frameNow(fitBox(ctx, o), camOpts(ctx, o));
  const cam = (ctx, o, extra) => ctx.frame(fitBox(ctx, o), camOpts(ctx, o, extra));
  const merge = (...ins) => { const o = {}; for (const x of ins) if (x) for (const k in x) o[k] = (o[k] || 0) + x[k]; return o; };

  const topY = (ctx) => ctx.insets.top + Math.round(6 * ctx.uiScale);
  const topIns = (ctx, h) => ({ top: Math.ceil(h + 10 * ctx.uiScale) });
  // a block of centered lines at the top of the stage: items [{ text | tex, size, color, gap }] (plain text wraps)
  function topBlock(ctx, items, o = {}) {
    const ui = ctx.uiScale, width = Math.min(stageW(ctx), (o.maxW ?? 760) * ui);
    let y = topY(ctx) + (o.y ?? 0);
    const y0 = y;
    const mobs = items.map((it, k) => {
      if (k) y += (it.gap ?? 6) * ui;
      const m = it.tex ? W.measure(it.tex, { tex: true, size: it.size * ui }) : W.measure(it.text, { size: it.size * ui, width });
      const at = [centerX(ctx), y + m.h / 2];
      y += m.h;
      return it.tex ? new Label(it.tex, { space: 'hud', at, size: it.size, color: it.color || K.text, z: 30 })
        : T(it.text, at, { size: it.size, width, color: it.color || K.text });
    });
    return { mobs, h: y - y0 + (o.y ?? 0) };
  }
  // a label at a world point, pushed `px` along a heading (degrees, y up)
  const atHeading = (ctx, s, p, deg, px, o = {}) => new Label(s, Object.assign({ at: typeof p === 'function' ? p : p.slice(), dx: Math.cos(deg * Math.PI / 180) * px * ctx.uiScale, dy: -Math.sin(deg * Math.PI / 180) * px * ctx.uiScale, size: LBL(ctx), color: K.text, z: 26 }, o));
  // angle marks with handles: n arcs at v between the rays to p and q
  const arcMark = (ctx, v, p, q, n, color, o = {}) => CH4.arcs(ctx.scene, v, p, q, n, Object.assign({ color, width: 2.5, rpx: ctx.narrow ? 22 : 26 }, o));
  // a point on the ray from v toward p, turned `deg` about v (to keep two marks that share a ray apart)
  const turnedFrom = (v, p, deg) => () => add(v(), rotV(sub(p(), v()), deg));

  // A block of lines beside the figure: on the right of a wide stage, on top of a narrow one. lines [{ tex, color } | { gap }].
  // Returns the line mobs (null for gaps; none are in the scene yet) and the insets the camera must keep free.
  function panel(ctx, lines, o = {}) {
    const n = ctx.narrow, ui = ctx.uiScale, i = ctx.insets;
    const avail = n ? stageW(ctx) - 8 * ui : Math.min(0.42 * ctx.size.w, (o.maxW ?? 440) * ui);
    let size = o.size || (n ? 15 : 18);
    const meas = (sz) => lines.map((l) => (l.tex === undefined ? { w: 0, h: (l.gap ?? 8) * ui } : W.measure(l.tex, { tex: true, size: sz * ui })));
    let ms = meas(size);
    while (size > 11 && Math.max(...ms.map((m) => m.w)) > avail) { size -= 0.5; ms = meas(size); }
    const gap = 6 * ui, wMax = Math.max(...ms.map((m) => m.w));
    const x0 = n ? centerX(ctx) - wMax / 2 : ctx.size.w - i.right - 16 * ui - wMax;
    let y = i.top + (o.top ?? (n ? 6 : 22) * ui);
    const mobs = lines.map((l, k) => {
      const m = l.tex === undefined ? null : new Label(l.tex, { space: 'hud', at: [x0, y], align: 'left', valign: 'top', size, color: l.color || K.text, z: 30 });
      y += ms[k].h + gap;
      return m;
    });
    return { mobs, ins: n ? { top: Math.ceil(y - i.top + 4 * ui) } : { right: Math.ceil(wMax + 32 * ui) } };
  }
  const GIVEN = (s) => `${tc(K.muted, '\\text{Given: }')}${s}`;
  const PROVE = (s) => `${tc(K.muted, '\\text{Prove: }')}${s}`;

  // the proof table: right of the figure on a wide stage (narrow enough that the two triangles keep their labels apart), on top of a narrow one
  function table(ctx, rows) {
    const p = CH4.proof(ctx.scene, rows, Object.assign({ start: 1 }, ctx.narrow ? { place: 'top', size: 14 } : { place: 'right', width: Math.round(0.42 * ctx.size.w), size: 16 }));
    return { p, ins: p.inset() };
  }
  // the statement ('s') or reason ('r') label of a row of a proof table
  const cellOf = (t, id, part) => t.p.mobs.find((m) => m.attrs && m.attrs['data-row'] === id && m.attrs['data-cell'] === part);
  // an object's own Anim: begin / update(a) / finish, with `a` eased (quintic) unless `linear`
  const tweenAnim = (runTime, update, o = {}) => new E.Anim({ runTime, rateFunc: o.linear ? E.rate.linear : undefined }, {
    begin: () => { if (o.begin) o.begin(); }, update, finish: () => { update(1); if (o.finish) o.finish(); },
  });
  // HUD text mobs slide to new centers
  const slideTo = (mobs, ats, runTime = 0.8) => {
    let from = null;
    return new E.Anim({ runTime }, {
      begin: () => { from = mobs.map((m) => m.at.slice()); },
      update: (a) => mobs.forEach((m, i) => { m.at = [from[i][0] + (ats[i][0] - from[i][0]) * a, from[i][1] + (ats[i][1] - from[i][1]) * a]; }),
      finish: () => mobs.forEach((m, i) => { m.at = ats[i].slice(); }),
    });
  };
  // a theorem's name (blue) and its statement, centered in the middle of the stage
  function named(ctx, title, body, o = {}) {
    const ui = ctx.uiScale, n = ctx.narrow, i = ctx.insets, width = Math.min(stageW(ctx), (o.maxW ?? 620) * ui);
    const hs = n ? 18 : 22, ts = n ? 16 : 20;
    const h1 = W.measure(title, { size: hs * ui }).h, h2 = W.measure(body, { size: ts * ui, width }).h;
    const y = i.top + Math.max(8 * ui, (ctx.size.h - i.top - i.bottom - h1 - h2 - 14 * ui) / 2);
    return [T(title, [centerX(ctx), y + h1 / 2], { size: hs, color: K.truth }), T(body, [centerX(ctx), y + h1 + 14 * ui + h2 / 2], { size: ts, width })];
  }
  // numbered lines in the middle of the stage (the takeaway)
  function numbered(ctx, lines, o = {}) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, (o.maxW ?? 760) * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 36) * ui, size = o.size || (n ? 15 : 19), lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = lines.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 12 : 16) * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    return lines.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: (o.colors && o.colors[k]) || K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
  }

  // ================================================================== the looking glass (the hook)
  const Mi = FIG.MIRROR;
  // On a phone the two-triangle scenes are small, and the two F's face each other across a narrow gap (or the glass's
  // foot): there the base corners' letters (D and F) go straight under their corners instead.
  const underF = (ctx, f) => {
    if (!ctx.narrow) return;
    for (const nm of ['D', 'F']) {
      const L = f.label(nm);
      if (L) L.addUpdater(() => { L.dx = 0; L.dy = (16 + LBL(ctx) * 0.6) * ctx.uiScale; });
    }
  };
  const GLASS_SPEC = (ins) => ({ x0: -6, x1: 6, y0: Mi.y0 - Mi.footDrop, y1: Mi.y1, lp: 24, rp: 24, tp: 18, bp: 18, ins });
  // the frame of the looking glass on its two feet (none in the scene yet)
  function glass(ctx) {
    const ui = ctx.uiScale, o = { stroke: K.text, width: sw(ctx) * ui, z: 8, join: 'round', cap: 'round' };
    const x0 = Mi.x - Mi.w / 2, x1 = Mi.x + Mi.w / 2;
    const frame = new PathMob([[x0, Mi.y0], [x1, Mi.y0], [x1, Mi.y1], [x0, Mi.y1]], Object.assign({ closed: true, fill: K.text, fillOpacity: 0.06 }, o));
    const feet = [Line([Mi.x - Mi.foot, Mi.y0 - Mi.footDrop], [Mi.x, Mi.y0], o), Line([Mi.x + Mi.foot, Mi.y0 - Mi.footDrop], [Mi.x, Mi.y0], o)];
    return { frame, feet, mobs: [frame, ...feet] };
  }
  const showGlass = (g) => AnimGroup([Create(g.frame, { runTime: 1 }), LaggedStart(g.feet.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 })]);
  // a soft streak of light that runs up the glass
  function shimmer(ctx) {
    const ui = ctx.uiScale, x0 = Mi.x - Mi.w / 2 + 0.04, x1 = Mi.x + Mi.w / 2 - 0.04;
    const m = new PathMob([[x0, Mi.y0], [x1, Mi.y0 + 0.3]], { stroke: K.text, width: 3 * ui, z: 9, cap: 'round' });
    return tweenAnim(1.4, (a) => {
      const y = Mi.y0 + 0.2 + a * (Mi.y1 - Mi.y0 - 0.7);
      m.pts = [[x0, y], [x1, y + 0.3]];
      m.set({ opacity: Math.sin(Math.PI * a) * 0.7 });
    }, { linear: true, begin: () => { if (!m.scene) ctx.scene.add(m); }, finish: () => { if (m.scene) ctx.scene.remove(m); } });
  }

  beat('glass', {
    learn: 'In a story by Lewis Carroll, Alice climbs through a looking glass (a mirror) into a world where everything is reversed.',
    teach: 'Look at the looking glass',
    ask: 'What is special about the room behind Alice\'s looking glass?',
    answer: 'Everything in it is reversed, as in a mirror: left and right trade places.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, GLASS_SPEC());
    const g = (S.glass = glass(ctx));
    await ctx.play(showGlass(g));
    await ctx.play(shimmer(ctx));
  });

  beat('scalene-mirror', {
    learn: 'Hold up a scalene triangle, one with no two sides equal. Its image is the same size and shape, yet a copy slid across doesn\'t fit it.',
    teach: 'Compare the triangle with its image',
    ask: 'How does the mirror image of a scalene triangle differ from the triangle?',
    answer: 'It is the same size and shape, but reversed: it points the other way, so a copy slid straight across does not fit on it.',
  }, async (ctx) => {
    ctx.say();
    const s = (S.scal = tri(ctx, FIG.SCALENE, { labels: false }));
    const img = (S.scalImg = tri(ctx, FIG.mirrorAll(FIG.SCALENE), Object.assign({ labels: false }, IMG)));
    await ctx.play(s.show({ runTime: 1 }));
    await ctx.play(img.show({ runTime: 1 }));
    // a white copy slides straight across onto the image: same shape, but it doesn't fit
    const c = s.copy({ dash: null, color: K.text, fill: K.text, fillOpacity: 0.08 });
    await ctx.play(c.show({ runTime: 0.4 }));
    await ctx.play(c.moveTo(FIG.shift(FIG.SCALENE, [8.5, 0]), { runTime: 1.6 }));
    await ctx.wait(0.6);
    await ctx.play(c.hide());
    for (const m of c.mobs) if (m.scene) ctx.scene.remove(m);
  });

  const SAY_ISO = {
    same: 'Yes: a copy slid across fits the image exactly. The two equal sides just trade places in the mirror.',
    other: 'Its two equal sides just trade places in the mirror, so the outline comes out the same: a copy slid across fits.',
  };
  beat('iso-mirror', {
    learn: 'Now an isosceles triangle, with two equal sides (gold). Will its image look different, or the same? Tap one of the two boxes below, then ›.',
    teach: 'Tap one of the two boxes, then ›',
    ask: 'Will the mirror image of an isosceles triangle look different from the triangle?',
    answer: 'No, it looks just the same: the two equal sides trade places, and a copy slid across fits the image exactly.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, [S.scal.mobs, S.scalImg.mobs], 0.6);
    S.scal = S.scalImg = null;
    const f = (S.iso = tri(ctx, FIG.ISO));
    underF(ctx, f);
    await ctx.play(f.show({ runTime: 1, labels: false }));
    await ctx.play(LaggedStart([f.mark('DE', { n: 1, color: K.gold }), f.mark('EF', { n: 1, color: K.gold })], { lagRatio: 0.5 }));
    const w = (S.opts = options(ctx, [{ id: 'same', text: 'It looks just the same' }, { id: 'other', text: 'It points the other way' }]));
    await ctx.play(cam(ctx, GLASS_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'same' });
    ctx.say(SAY_ISO[g], 'The image looks just the same');
    await ctx.play(w.reveal('same'));
    // the image draws behind the glass, and a white copy slides straight across onto it and fits
    const img = (S.isoImg = tri(ctx, FIG.mirrorAll(FIG.ISO), IMG));
    underF(ctx, img);
    await ctx.play(img.show({ runTime: 1, labels: false }));
    const c = f.copy({ dash: null, color: K.text, fill: K.text, fillOpacity: 0.08 });
    await ctx.play(c.show({ runTime: 0.4 }));
    await ctx.play(c.moveTo(FIG.shift(FIG.ISO, [FIG.ISO_SLIDE, 0]), { runTime: 1.6 }));
    await ctx.play(Indicate(img.mobs.filter((m) => m.scene), { scale: 1.05 }));
    await ctx.play(c.hide());
    for (const m of c.mobs) if (m.scene) ctx.scene.remove(m);
  });

  beat('fed', {
    learn: 'Name the corners D, E and F. In the image the letters come out reversed: from left to right, they run F, E, D.',
    teach: 'Read the image\'s letters, left to right',
    ask: 'Reading from left to right, how do the letters of the image run?',
    answer: 'F, E, D: the mirror reverses the order, so the image is △DEF read backward.',
  }, async (ctx) => {
    ctx.tint(sidesT(['DE', 'ED', 'EF', 'FE'], K.gold)); // the gold sides get their letters here
    ctx.say();
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, GLASS_SPEC(), { runTime: 0.8 })]));
    S.opts = null;
    const f = S.iso, img = S.isoImg;
    await ctx.play(LaggedStart(['D', 'E', 'F'].map((k) => Write(f.label(k), { runTime: 0.4 })), { lagRatio: 0.6 }));
    await ctx.play(LaggedStart(['F', 'E', 'D'].map((k) => Write(img.label(k), { runTime: 0.4 })), { lagRatio: 0.6 }));
    // the reading order of each, written under it
    const size = ctx.narrow ? 18 : 22, dy = (ctx.narrow ? 58 : 50) * ctx.uiScale; // on a phone, below the F under its corner
    S.reads = [
      new Label('D\\;E\\;F', { at: [FIG.ISO.E[0], -1.5], dy, size, color: K.text, z: 26 }),
      new Label('F\\;E\\;D', { at: [-FIG.ISO.E[0], -1.5], dy, size, color: K.text, z: 26 }),
    ];
    await ctx.play(Write(S.reads[0], { runTime: 0.6 }));
    await ctx.play(Write(S.reads[1], { runTime: 0.6 }));
    await ctx.play(Indicate(S.reads[1], { scale: 1.2 }));
  });

  const SAY_ANG = {
    df: 'Yes: slid back across, the image\'s ∠F lands on ∠D and fits it. Angles that fit on each other are equal.',
    de: '∠E stays at the top in the mirror. It\'s ∠D and ∠F that trade places, so those are the two that must be equal.',
    nothing: 'The image fits the triangle, with its ∠F where ∠D was, and corners that fit on each other are equal.',
  };
  beat('ask-angles', {
    learn: 'A copy of △DEF fits its image, letters reversed. What must be true of △DEF\'s angles? Tap one of the three boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'If △DEF fits its own reversed image, what must be true about its angles?',
    answer: '∡D = ∡F: in the image, ∠F sits where ∠D was, and corners that fit on each other are equal.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.reads, 0.4);
    S.reads = null;
    const w = (S.opts = options(ctx, [
      { id: 'df', tex: true, text: '\\measuredangle D = \\measuredangle F' }, { id: 'de', tex: true, text: '\\measuredangle D = \\measuredangle E' },
      { id: 'nothing', text: 'Nothing in particular' },
    ]));
    await ctx.play(cam(ctx, GLASS_SPEC({ bottom: w.inset().bottom }), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'df' });
    ctx.tint([...angT('D', K.teal), ...angT('F', K.teal)]); // their arcs draw teal right after
    ctx.say(SAY_ANG[g], '∡D = ∡F: the corners trade places');
    await ctx.play(w.reveal('df'));
    const f = S.iso, img = S.isoImg;
    await ctx.play(AnimGroup([f.mark('D', { n: 1, color: K.teal, recolor: false }), f.mark('F', { n: 1, color: K.teal, recolor: false }), img.mark('F', { n: 1, color: K.teal, recolor: false })]));
    // a copy of the image, with its teal ∠F, slides back across: its ∠F lands on ∠D
    const c = img.copy({ labels: false });
    await ctx.play(AnimGroup([c.show({ runTime: 0.4 }), c.mark('F', { n: 1, color: K.teal, recolor: false })]));
    await ctx.play(c.moveTo(FIG.shift(FIG.mirrorAll(FIG.ISO), [-FIG.ISO_SLIDE, 0]), { runTime: 1.6 }));
    await ctx.play(Indicate(live(c.mobs), { scale: 1.05 }));
    await ctx.play(c.hide());
    for (const m of c.mobs) if (m.scene) ctx.scene.remove(m);
  });

  // a dashed arrow inside a triangle from near vertex v toward the middle of the side pq (world units)
  function across(ctx, v, p, q) {
    const ui = ctx.uiScale, mid = lerpP(p, q, 0.5), d = unit(sub(mid, v)), L = Math.hypot(...sub(mid, v));
    const a = add(v, mul(d, 0.2 * L)), b = add(v, mul(d, 0.9 * L));
    const head = 0.22, wing = (deg) => sub(b, mul(rotV(d, deg), head));
    const o = { stroke: K.text, width: 1.6 * ui, z: 14, cap: 'round' };
    return [new PathMob([a, b], Object.assign({ dash: `${5 * ui} ${4 * ui}` }, o)), new PathMob([wing(30), b, wing(-30)], o)];
  }
  const RECALL_SPEC = { x0: FIG.ISO.D[0] - 0.5, x1: FIG.ISO.F[0] + 0.5, y0: FIG.ISO.D[1], y1: FIG.ISO.E[1], lp: 16, rp: 16, tp: 34, bp: 50 };
  beat('opposite-recall', {
    learn: 'Recall: a side is *opposite* the angle whose corner it misses. ∠F is opposite $\\overline{DE}$, and in the same way ∠D is opposite the other gold side.',
    teach: 'Look across from each gold side',
    ask: 'Which angle is opposite DE, and which is opposite EF?',
    answer: '∠F is opposite DE (DE misses F), and ∠D is opposite EF. So the two equal angles face the two equal sides.',
  }, async (ctx) => {
    ctx.say();
    // on a phone the camera comes in on △DEF alone, so its arrows and arcs are big enough to read (the claim widens it again)
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, ctx.narrow ? RECALL_SPEC : GLASS_SPEC(), { runTime: 0.8 })]));
    S.opts = null;
    const P = FIG.ISO;
    S.arrows = [across(ctx, P.F, P.D, P.E), across(ctx, P.D, P.E, P.F)];
    for (const [k, side] of [[0, 'DE'], [1, 'EF']]) {
      await ctx.play(LaggedStart(S.arrows[k].map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.7 }));
      await ctx.play(S.iso.glow(side));
    }
  });

  const CLAIM = 'If two sides of a triangle are equal, the angles opposite them are equal.';
  beat('claim', {
    learn: 'So equal sides seem to face equal angles. Here is that claim in words. The mirror suggests it, but a picture isn\'t a proof.',
    teach: 'Read the claim',
    ask: 'What does the claim say, in your own words?',
    answer: 'In a triangle, if two sides have the same length, then the two angles facing them (opposite them) have the same measure.',
  }, async (ctx) => {
    ctx.say();
    const b = topBlock(ctx, [{ text: CLAIM, size: ctx.narrow ? 16 : 20 }]);
    S.claim = b.mobs;
    await ctx.play(cam(ctx, GLASS_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }));
    await ctx.play(Write(S.claim[0], { runTime: 1.6 }));
  });

  // ================================================================== every isosceles triangle: drag E up and down
  const PR = FIG.PROOF;
  const PROOF_SPEC = (both, ins, extra) => Object.assign({ x0: PR.D[0], x1: both ? FIG.FED.D[0] : PR.F[0], y0: PR.D[1], y1: PR.E[1], lp: both ? 24 : 34, rp: both ? 24 : 34, tp: 34, bp: both ? 66 : 40, ins }, extra);
  // room for E at its highest, and for the side readings beside ED and EF
  const ANY_SPEC = (ctx) => ({ x0: PR.D[0], x1: PR.F[0], y0: PR.D[1], y1: FIG.E_RANGE[1], lp: ctx.narrow ? 46 : 60, rp: ctx.narrow ? 46 : 60, tp: 34, bp: 40 });
  const ANY_SPAN = 1.5; // how far (world units, top to bottom) E must have been dragged before Continue opens
  const ANY_DONE = 'However you drag it, $\\measuredangle D = \\measuredangle F$. But trying shapes isn\'t proving: nobody can try them all. So let\'s prove it.';
  beat('any-iso', {
    learn: 'Is that true for every isosceles triangle, tall or flat? Drag the white dot at E up and down, and compare ∠D with ∠F.',
    teach: 'Drag the white dot at E up and down',
    ask: 'As E moves up and down, ED and EF stay equal. What happens to ∡D and ∡F?',
    answer: 'They change, but always together: whatever the shape, ∡D = ∡F. Trying shapes is not a proof, though, since nobody can try them all.',
  }, async (ctx) => {
    await wipe(ctx);
    S.glass = S.iso = S.isoImg = S.arrows = S.claim = null;
    ctx.say();
    camNow(ctx, ANY_SPEC(ctx));
    const f = (S.def = tri(ctx, PR));
    underF(ctx, f);
    await ctx.play(f.show({ runTime: 1 }));
    await ctx.play(LaggedStart([f.mark('ED', { n: 1, color: K.gold }), f.mark('EF', { n: 1, color: K.gold })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([f.mark('D', { n: 1, color: K.teal, recolor: false }), f.mark('F', { n: 1, color: K.teal, recolor: false })]));
    // live readings: the two gold sides beside them, the two teal angles inside them
    const ms = ctx.narrow ? 15 : 17;
    S.anyReads = [
      f.measure('ED', { digits: 1, size: ms, color: K.gold }), f.measure('EF', { digits: 1, size: ms, color: K.gold }),
      f.measure('D', { digits: 0, size: ms, color: K.teal }), f.measure('F', { digits: 0, size: ms, color: K.teal }),
    ];
    await ctx.play(LaggedStart(S.anyReads.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    let lo = PR.E[1], hi = PR.E[1], told = false;
    const [y0, y1] = FIG.E_RANGE;
    const w = (S.drag = W.dragPoint(ctx.scene, PR.E.slice(), { bounds: [0, y0, 0, y1], label: 'The white dot at E: drag it up or down' }));
    w.on((v) => {
      if (!v) return;
      f.setVerts({ E: [0, v[1]] });
      lo = Math.min(lo, v[1]); hi = Math.max(hi, v[1]);
      if (!told && hi - lo >= ANY_SPAN) {
        told = true;
        try { ctx.say(ANY_DONE, 'Equal every time. Now let\'s prove it'); } catch (e) { /* the beat changed */ }
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.play(Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 }));
    await ctx.explore({ done: () => hi - lo >= ANY_SPAN, progress: () => Math.min(1, (hi - lo) / ANY_SPAN) });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== the proof: △DEF and △FED
  const PANEL = () => [
    { tex: GIVEN(`\\text{In }\\triangle DEF,\\ ${tc(K.gold, 'ED = EF')}.`) },
    { tex: PROVE(`${tc(K.teal, '\\measuredangle D = \\measuredangle F')}.`) },
    { gap: 12 },
    { tex: `${tc(K.gold, 'ED = EF')}\\quad${tc(K.muted, '\\text{given}')}` },
    { tex: `${tc(K.lav, '\\measuredangle E = \\measuredangle E')}\\quad${tc(K.muted, '\\text{the same angle}')}` },
    { tex: `${tc(K.gold, 'EF = ED')}\\quad${tc(K.muted, '\\text{the given, backward}')}` },
  ];
  beat('given-prove', {
    learn: 'To prove it, start from what is *given*: in △DEF, ED = EF. What we must *prove*: the angles opposite those sides are equal.',
    teach: 'Read the given and the prove',
    ask: 'What are we given, and what must we prove?',
    answer: 'Given: in △DEF, ED = EF. Prove: ∡D = ∡F.',
  }, async (ctx) => {
    ctx.say();
    const f = S.def;
    // the readings and the dot step away, E goes back to where it started, and the arcs come off: they are what we must prove
    await ctx.play(AnimGroup([FadeOut(live(S.anyReads, S.drag.mobs), { runTime: 0.5 }), f.moveTo({ E: PR.E }, { runTime: 0.9 }), f.unmark('D'), f.unmark('F')]));
    for (const m of live(S.anyReads, S.drag.mobs)) ctx.scene.remove(m);
    S.anyReads = S.drag = null;
    S.panel = panel(ctx, PANEL());
    await ctx.play(cam(ctx, PROOF_SPEC(false, S.panel.ins), { runTime: 0.8 }));
    await ctx.play(LaggedStart(S.panel.mobs.slice(0, 2).map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.7 }));
  });

  // what the proof is short of: last lesson's method needs two triangles, and there is only one
  const UNDER_BP = (ctx) => (ctx.narrow ? 84 : 76);
  beat('need-two', {
    learn: 'Last lesson\'s way to prove parts equal: show that two triangles holding them are congruent. But ∠D and ∠F sit in one triangle.',
    teach: 'Look for a second triangle',
    ask: 'How did the last lesson prove two parts equal, and why can\'t we do that here yet?',
    answer: 'It proved two triangles that hold the parts congruent (by S.A.S. or A.S.A.), then used corresponding parts. Here ∠D and ∠F are both in △DEF, and there is no second triangle to compare it with.',
  }, async (ctx) => {
    ctx.say();
    const f = S.def;
    await ctx.play(cam(ctx, PROOF_SPEC(false, S.panel.ins, { bp: UNDER_BP(ctx) }), { runTime: 0.7 }));
    await ctx.play(Indicate([f.label('D'), f.label('F')], { scale: 1.4 }));
    // the congruence we would like to write, with a gap where the second triangle's name should go
    S.want = new Label(`\\triangle DEF \\cong ${tc(K.muted, '\\triangle\\,?')}`, { at: [0, PR.D[1]], dy: (ctx.narrow ? 56 : 46) * ctx.uiScale, size: ctx.narrow ? 17 : 20, color: K.text, z: 26 });
    await ctx.play(Write(S.want, { runTime: 0.9 }));
    await ctx.play(Indicate(S.want, { scale: 1.15 }));
  });

  // the idea, as a question: a second triangle just like △DEF, with ∠F where ∠D is
  beat('idea', {
    learn: 'So we want a second triangle just like △DEF, but with ∠F sitting where ∠D is. Where have we already seen one?',
    teach: 'Where have we seen a triangle like that?',
    ask: 'Where have we already seen a triangle just like △DEF, with ∠F where ∠D was?',
    answer: 'Behind the looking glass: the mirror image of △DEF has the same shape, and the corners at D and F trade places.',
  }, async (ctx) => {
    ctx.say();
    // the stage makes room on the right for the missing triangle, marked with a question mark
    await ctx.play(cam(ctx, PROOF_SPEC(true, S.panel.ins, { bp: UNDER_BP(ctx) }), { runTime: 0.9 }));
    S.qmark = new Label('?', { at: [FIG.SHIFT, (PR.D[1] + PR.E[1]) / 2], size: ctx.narrow ? 44 : 56, color: K.muted, z: 20 });
    await ctx.play(FadeIn(S.qmark, { runTime: 0.6 }));
    await ctx.play(Indicate(S.qmark, { scale: 1.25 }));
    await ctx.wait(0.8); // a moment to think
  });

  const nameUnder = (ctx, s, x) => new Label(s, { at: [x, PR.D[1]], dy: (ctx.narrow ? 56 : 46) * ctx.uiScale, size: ctx.narrow ? 17 : 20, color: K.text, z: 26 });
  // the mirror line halfway between △DEF and the place of its image
  const MIRROR_X = FIG.SHIFT / 2;
  beat('two-names', {
    learn: 'In the looking glass! Flip △DEF over a mirror line. The image has the same shape, and read from left to right, it\'s △FED.',
    teach: 'Flip △DEF over the mirror line',
    ask: 'How do we get the second triangle, and what is it called?',
    answer: 'Flip △DEF over a mirror line: its mirror image. Read from left to right, its letters run F, E, D, so it is △FED.',
  }, async (ctx) => {
    ctx.say();
    const f = S.def, ui = ctx.uiScale;
    await ctx.play(FadeOut(live(S.qmark), { runTime: 0.4 }));
    for (const m of live(S.qmark)) ctx.scene.remove(m);
    S.qmark = null;
    // the mirror line draws, a copy of △DEF folds over it (each corner straight across, through the line), and the image stays
    const ml = new PathMob([[MIRROR_X, PR.D[1] - 0.4], [MIRROR_X, PR.E[1] + 0.4]], { stroke: K.text, width: 1.6 * ui, z: 9, dash: `${6 * ui} ${5 * ui}`, cap: 'round' });
    await ctx.play(Create(ml, { runTime: 0.7 }));
    const c = f.copy();
    await ctx.play(c.show({ runTime: 0.4 }));
    await ctx.play(c.moveTo({ D: FIG.FED.D, E: FIG.FED.E, F: FIG.FED.F }, { runTime: 1.8 }));
    const g = (S.fed = tri(ctx, FIG.FED, IMG));
    underF(ctx, g);
    await ctx.play(AnimGroup([c.hide(), g.show({ runTime: 0.8 }), FadeOut(ml, { runTime: 0.8 })]));
    for (const m of [...c.mobs, ml]) if (m.scene) ctx.scene.remove(m);
    // the wished-for congruence gives way to the two names, one under each triangle
    S.names = [nameUnder(ctx, '\\triangle DEF', 0), nameUnder(ctx, '\\triangle FED', FIG.SHIFT)];
    await ctx.play(AnimGroup([FadeOut(live(S.want), { runTime: 0.4 }), cam(ctx, PROOF_SPEC(true, S.panel.ins), { runTime: 0.8 })]));
    for (const m of live(S.want)) ctx.scene.remove(m);
    S.want = null;
    await ctx.play(LaggedStart(S.names.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.7 }));
  });

  // A copy of the equation at the start of panel line `from` (its TeX `tex`) moves down onto line `to`, read backward: its
  // glyphs trade places (a TransformMatchingTex); the words after it on line `to` fade in.
  function swapDown(ctx, from, tex, to) {
    const ghost = new Label(tex, { space: 'hud', at: from.at.slice(), align: 'left', valign: 'top', size: from.size, color: from.color, z: 30 });
    ctx.scene.add(ghost);
    return TransformMatchingTex(ghost, to, { runTime: 1.3 });
  }
  beat('pairs', {
    learn: 'Match the letters in order: D with F, E with E, F with D. So $\\overline{ED}$ goes with $\\overline{EF}$, ∠E with ∠E, and $\\overline{EF}$ with $\\overline{ED}$.',
    teach: 'Watch the matching parts light up',
    ask: 'Matching △DEF with △FED letter by letter, which parts pair up?',
    answer: 'D ↔ F, E ↔ E, F ↔ D: so side ED goes with EF, ∠E with ∠E, and side EF with ED.',
  }, async (ctx) => {
    ctx.tint(angT('E', K.lav)); // its arcs draw lavender here
    ctx.say();
    const f = S.def, g = S.fed;
    await ctx.play(AnimGroup([f.glow('ED'), g.mark('EF', { n: 1, color: K.gold })]));
    await ctx.play(AnimGroup([f.mark('E', { n: 2, color: K.lav, recolor: false }), g.mark('E', { n: 2, color: K.lav, recolor: false })]));
    await ctx.play(AnimGroup([f.glow('EF'), g.mark('ED', { n: 1, color: K.gold })]));
  });

  beat('pairs-equal', {
    learn: 'Each pair is equal: $ED = EF$ is given, $\\measuredangle E = \\measuredangle E$ is one angle matched with itself, and $EF = ED$ is the given, backward.',
    teach: 'Read why each pair is equal',
    ask: 'Why is each of the three pairs equal?',
    answer: 'ED = EF is given; ∡E = ∡E because anything equals itself (the reflexive property); EF = ED is the given read backward (the symmetric property).',
  }, async (ctx) => {
    ctx.say();
    const f = S.def, g = S.fed, m = S.panel.mobs;
    await ctx.play(AnimGroup([Write(m[3], { runTime: 0.7 }), f.glow('ED'), g.glow('EF')]));
    await ctx.play(AnimGroup([Write(m[4], { runTime: 0.7 }), Indicate([f.label('E'), g.label('E')], { scale: 1.4 })]));
    // the given, read backward: a copy of ED = EF drops down a line and its two sides trade places
    await ctx.play(AnimGroup([swapDown(ctx, m[3], tc(K.gold, 'ED = EF'), m[5]), f.glow('EF'), g.glow('ED')]));
  });

  const SAY_POST = {
    sas: 'Yes: two pairs of sides, with ∠E between them in each triangle. Two sides and the included angle: S.A.S.',
    asa: 'We have two pairs of sides with ∠E between them, but just one pair of angles. That\'s S.A.S.; A.S.A. needs two angles.',
  };
  beat('pairs-guess', {
    learn: 'Which postulate makes △DEF ≅ △FED: S.A.S. (side-angle-side) or A.S.A. (angle-side-angle)? Tap one of the two boxes below, then ›.',
    teach: 'Tap S.A.S. or A.S.A., then ›',
    ask: 'ED = EF, ∡E = ∡E and EF = ED. Which postulate shows △DEF ≅ △FED?',
    answer: 'S.A.S.: two pairs of sides, ED with EF and EF with ED, and the angle between them, ∠E with ∠E.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'sas', text: 'S.A.S.' }, { id: 'asa', text: 'A.S.A.' }]));
    await ctx.play(cam(ctx, PROOF_SPEC(true, merge(S.panel.ins, { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'sas' });
    ctx.say(SAY_POST[g], 'S.A.S.: ∠E lies between the sides');
    await ctx.play(w.reveal('sas'));
    // a tail after the reveal: the included angle, between the two pairs of sides, in both triangles
    await ctx.play(AnimGroup([S.def.glow('E'), S.fed.glow('E')]));
  });

  const CPCT = 'Corresponding parts of congruent triangles are equal';
  const ROWS = (lit) => [
    { id: 'r1', s: tc(K.gold, 'ED = EF'), r: 'Given' },
    { id: 'r2', s: tc(K.lav, '\\measuredangle E = \\measuredangle E'), r: 'Reflexive property' },
    { id: 'r3', s: tc(K.gold, 'EF = ED'), r: 'Symmetric property' },
    { id: 'r4', s: lit ? `\\triangle ${tc(K.teal, 'D')}EF \\cong \\triangle ${tc(K.teal, 'F')}ED` : '\\triangle DEF \\cong \\triangle FED', r: 'S.A.S. Postulate' },
    { id: 'r5', s: tc(K.teal, '\\measuredangle D = \\measuredangle F'), r: CPCT },
  ];
  beat('proof', {
    learn: 'The proof in five rows. Row 2 uses the reflexive property (anything equals itself); row 3, the symmetric property (a = b gives b = a).',
    teach: 'Read the proof row by row',
    ask: 'Give the reason for each of the five rows.',
    answer: '1 Given; 2 Reflexive property; 3 Symmetric property; 4 S.A.S. Postulate; 5 Corresponding parts of congruent triangles are equal.',
  }, async (ctx) => {
    ctx.say();
    const f = S.def, g = S.fed;
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(live(S.panel.mobs), { runTime: 0.5 })]));
    for (const m of live(S.panel.mobs)) ctx.scene.remove(m);
    S.opts = S.panel = null;
    const t = (S.t = table(ctx, ROWS(false)));
    await ctx.play(cam(ctx, PROOF_SPEC(true, t.ins), { runTime: 0.8 }));
    const glow = {
      r1: [f.glow('ED'), f.glow('EF')], r2: [f.glow('E'), g.glow('E')], r3: [f.glow('EF'), g.glow('ED')],
      r4: [Indicate(live(f.mobs, g.mobs), { scale: 1.04 })], r5: [Indicate([f.label('D'), f.label('F')], { scale: 1.4 })],
    };
    for (const r of ROWS(false)) await ctx.play(AnimGroup([t.p.show({ from: r.id, upTo: r.id }), Succession([E.Wait(0.4), AnimGroup(glow[r.id])])]));
  });

  beat('proof-end', {
    learn: 'Why row 5? In row 4, D is first in △DEF and F is first in △FED. So ∠D and ∠F correspond, and so they\'re equal.',
    teach: 'Match D with F in row 4',
    ask: 'Why does row 4 give ∡D = ∡F?',
    answer: 'In △DEF ≅ △FED, D and F are both in first place, so ∠D and ∠F are corresponding angles; corresponding parts of congruent triangles are equal.',
  }, async (ctx) => {
    ctx.say();
    const f = S.def, g = S.fed, t = S.t;
    t.p.set('r4', 's', ROWS(true)[3].s, { color: K.text });
    await ctx.play(t.p.flash('r4'));
    await ctx.play(AnimGroup([f.mark('D', { n: 1, color: K.teal, recolor: false }), g.mark('F', { n: 1, color: K.teal, recolor: false })]));
    await ctx.play(AnimGroup([Indicate([f.label('D'), g.label('F')], { scale: 1.4 }), t.p.flash('r5')]));
    await ctx.play(f.mark('F', { n: 1, color: K.teal, recolor: false }));
  });

  beat('confess', {
    learn: 'I have to confess: I drew a second triangle, but there\'s only one. △FED is △DEF itself, with its letters read backward.',
    teach: 'Watch the copy land on △DEF',
    ask: 'Why didn\'t the proof really need a second triangle?',
    answer: '△FED is the same triangle as △DEF, named in a different order. The proof matched the triangle with itself, so no mirror and no second copy was needed.',
  }, async (ctx) => {
    ctx.say();
    const g = S.fed;
    await ctx.play(FadeOut(['F', 'E', 'D'].map((k) => g.label(k)).filter((m) => m.scene), { runTime: 0.4 }));
    // the copy slides onto △DEF and fits; its name joins the other, under the one triangle
    const nm = S.names, dyStep = (ctx.narrow ? 24 : 28) * ctx.uiScale;
    await ctx.play(AnimGroup([
      g.moveTo({ F: PR.D, E: PR.E, D: PR.F }, { runTime: 1.8 }),
      tweenAnim(1.8, (a) => { nm[1].at = [FIG.SHIFT * (1 - a), PR.D[1]]; nm[1].dy = nm[0].dy + dyStep * a; }),
    ]));
    await ctx.play(Indicate(live(g.mobs), { scale: 1.04 }));
    await ctx.play(cam(ctx, PROOF_SPEC(false, S.t.ins, { bp: ctx.narrow ? 96 : 92 }), { runTime: 0.9 }));
  });

  const ITT = 'If two sides of a triangle are equal, the angles opposite them are equal.';
  beat('name', {
    learn: 'Proved: the *Isosceles Triangle Theorem*. If two sides of a triangle are equal, the angles opposite them are equal.',
    teach: 'Read the Isosceles Triangle Theorem',
    ask: 'State the Isosceles Triangle Theorem.',
    answer: 'If two sides of a triangle are equal, the angles opposite them are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    S.def = S.fed = S.names = S.t = null;
    ctx.say();
    S.thm = named(ctx, 'Isosceles Triangle Theorem', ITT);
    await ctx.play(Write(S.thm[0], { runTime: 0.7 }));
    await ctx.play(Write(S.thm[1], { runTime: 1.8 }));
  });

  beat('corollary-word', {
    learn: 'A theorem that follows easily from another theorem is called a *corollary*. Here comes one, about equilateral triangles.',
    teach: 'Read what a corollary is',
    ask: 'What is a corollary?',
    answer: 'A theorem that follows easily from another theorem.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow;
    // the theorem moves up; an arrow leads down from it to the new word and its meaning
    const r0 = S.thm[0].at.slice(), r1 = S.thm[1].at.slice();
    const up = topY(ctx) + 14 * ui - r0[1];
    await ctx.play(slideTo(S.thm, [[r0[0], r0[1] + up], [r1[0], r1[1] + up]], 0.8));
    const yb = r1[1] + up + W.measure(ITT, { size: (n ? 16 : 20) * ui, width: Math.min(stageW(ctx), 620 * ui) }).h / 2 + 16 * ui;
    const cx = centerX(ctx), len = 44 * ui;
    const o = { space: 'hud', stroke: K.text, width: 2 * ui, z: 30 };
    S.cArrow = [new PathMob([[cx, yb], [cx, yb + len]], o), new PathMob([[cx - 7 * ui, yb + len - 9 * ui], [cx, yb + len], [cx + 7 * ui, yb + len - 9 * ui]], o)];
    const wy = yb + len + 26 * ui, ws = n ? 24 : 28;
    S.cWord = T('corollary', [cx, wy], { size: ws });
    const def = 'a theorem that follows easily from another theorem', width = Math.min(stageW(ctx), 560 * ui);
    const dh = W.measure(def, { size: (n ? 15 : 18) * ui, width }).h;
    S.cDef = T(def, [cx, wy + 26 * ui + dh / 2], { size: n ? 15 : 18, width, color: K.muted });
    await ctx.play(Succession(S.cArrow.map((m) => Create(m, { runTime: 0.4 }))));
    await ctx.play(Write(S.cWord, { runTime: 0.8 }));
    await ctx.play(Write(S.cDef, { runTime: 1.2 }));
  });

  // ================================================================== equilateral means equiangular
  const GH = FIG.GHI;
  const GHI_SPEC = (ins) => ({ x0: GH.G[0], x1: GH.H[0], y0: GH.G[1], y1: GH.I[1], lp: 34, rp: 34, tp: 34, bp: 34, ins });
  const SAY_EQ = {
    yes: 'Yes: any two of its sides are equal, so the angles opposite them are equal. Do that twice and all three angles match.',
    no: 'It must be: any two sides are equal, so by the theorem the angles opposite them are equal. Twice over, all three match.',
    sometimes: 'Not just sometimes: in every equilateral triangle, each pair of equal sides faces a pair of equal angles. All three match.',
  };
  beat('equi-guess', {
    learn: '△GHI is equilateral: all three sides equal. Must it also be equiangular, with all three angles equal? Tap one of the boxes below, then ›.',
    teach: 'Tap one of the three boxes, then ›',
    ask: '△GHI is equilateral. Must it be equiangular?',
    answer: 'Yes, always: each pair of equal sides makes the angles opposite them equal, so all three angles are equal.',
  }, async (ctx) => {
    await wipe(ctx);
    S.thm = S.cArrow = S.cWord = S.cDef = null;
    ctx.say();
    const w = (S.opts = options(ctx, [{ id: 'yes', text: 'Yes, always' }, { id: 'no', text: 'No' }, { id: 'sometimes', text: 'Only sometimes' }]));
    camNow(ctx, GHI_SPEC({ bottom: w.inset().bottom }));
    const f = (S.ghi = tri(ctx, GH));
    await ctx.play(f.show({ runTime: 1 }));
    await ctx.play(LaggedStart(['GH', 'HI', 'IG'].map((k) => f.mark(k, { n: 1, color: K.gold })), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'yes' });
    ctx.say(SAY_EQ[g], 'Equilateral triangles are equiangular');
    await ctx.play(w.reveal('yes'));
    await ctx.play(LaggedStart(['G', 'H', 'I'].map((v) => f.mark(v, { n: 1, color: K.teal, recolor: false })), { lagRatio: 0.4 }));
  });

  const EQ_ROWS = () => [
    { id: 'e1', s: '\\triangle GHI\\text{ is equilateral}', r: 'Given' },
    { id: 'e2', s: tc(K.gold, 'GH = HI\\text{ and }HI = GI'), r: 'Definition of equilateral' },
    { id: 'e3', s: tc(K.teal, '\\measuredangle I = \\measuredangle G\\text{ and }\\measuredangle G = \\measuredangle H'), r: 'Isosceles Triangle Theorem' },
    { id: 'e4', s: tc(K.teal, '\\measuredangle I = \\measuredangle H'), r: 'Transitive property' },
    { id: 'e5', s: '\\triangle GHI\\text{ is equiangular}', r: 'Definition of equiangular' },
  ];
  beat('equi-why', {
    learn: 'The proof: the theorem, used twice, gives two pairs of equal angles. The transitive property (a = b and b = c give a = c) joins them.',
    teach: 'Read the proof row by row',
    ask: 'How does the proof get all three angles equal?',
    answer: 'GH = HI gives ∡I = ∡G and HI = GI gives ∡G = ∡H (the Isosceles Triangle Theorem twice); then ∡I = ∡H by the transitive property.',
  }, async (ctx) => {
    ctx.say();
    const f = S.ghi;
    await ctx.play(S.opts.hide());
    S.opts = null;
    const t = (S.t = table(ctx, EQ_ROWS()));
    await ctx.play(cam(ctx, GHI_SPEC(t.ins), { runTime: 0.8 }));
    const glow = {
      e1: [Indicate(live(f.mobs), { scale: 1.04 })], e2: [f.glow('GH'), f.glow('HI'), f.glow('IG')],
      e3: [Succession([AnimGroup([f.glow('I'), f.glow('G')]), AnimGroup([f.glow('G'), f.glow('H')])])],
      e4: [f.glow('I'), f.glow('H')], e5: [Indicate([f.label('G'), f.label('H'), f.label('I')], { scale: 1.3 })],
    };
    for (const r of EQ_ROWS()) {
      // row 4 chains row 3's two equations: ∡I, = and ∡H fly down from row 3, and the rest of row 3 stays where it is
      const show = r.id === 'e4' ? AnimGroup([
        TransformMatchingTex(new Label('', { space: 'hud', at: cellOf(t, 'e4', 's').at.slice(), size: 16 }), cellOf(t, 'e4', 's'), { extra: [cellOf(t, 'e3', 's')], runTime: 1.4 }),
        Write(cellOf(t, 'e4', 'r'), { runTime: 0.8 }),
      ]) : t.p.show({ from: r.id, upTo: r.id });
      await ctx.play(AnimGroup([show, Succession([E.Wait(0.4), AnimGroup(glow[r.id])])]));
    }
  });

  const COR1 = 'If a triangle is equilateral, it is also equiangular.';
  const COR2 = 'If a triangle is equiangular, it is also equilateral.';
  beat('corollary1', {
    learn: 'So, as a corollary of the Isosceles Triangle Theorem: if a triangle is equilateral, it is also equiangular.',
    teach: 'Read the corollary',
    ask: 'State the corollary about equilateral triangles.',
    answer: 'If a triangle is equilateral, it is also equiangular.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.t.p.hide());
    S.t = null;
    const b = topBlock(ctx, [{ text: 'Corollary', size: ctx.narrow ? 16 : 18, color: K.truth }, { text: COR1, size: ctx.narrow ? 16 : 20, gap: 2 }]);
    S.cor = b.mobs;
    await ctx.play(cam(ctx, GHI_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }));
    await ctx.play(Succession([Write(S.cor[0], { runTime: 0.5 }), Write(S.cor[1], { runTime: 1.4 })]));
  });

  // ================================================================== the converse
  const CONV = 'If two angles of a triangle are equal, the sides opposite them are equal.';
  beat('converse', {
    learn: 'The theorem\'s *converse* swaps its two parts: if two angles of a triangle are equal, the sides opposite them are equal.',
    teach: 'Watch the theorem\'s two parts swap',
    ask: 'What is the converse of the Isosceles Triangle Theorem?',
    answer: 'If two angles of a triangle are equal, the sides opposite them are equal. (The hypothesis and the conclusion trade places.)',
  }, async (ctx) => {
    await wipe(ctx);
    S.ghi = S.cor = null;
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow, cx = centerX(ctx);
    // the longest of the four lines fits between the side arrows
    const longest = Math.max(...['If two sides of a triangle are equal,', 'If two angles of a triangle are equal,'].map((t) => W.measure(t, { size: 21 * ui }).w));
    const size = Math.min(n ? 17 : 21, Math.floor(42 * (stageW(ctx) - 8 * ui) / longest) / 2);
    const lh = (n ? 34 : 42) * ui, mid = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
    const y0 = mid - lh * 1.2, y1 = mid, y2 = mid + lh;
    const head = T('Isosceles Triangle Theorem', [cx, y0], { size: n ? 16 : 18, color: K.truth });
    const a = T('If two sides of a triangle are equal,', [cx, y1], { size, color: K.gold });
    const b = T('the angles opposite them are equal.', [cx, y2], { size, color: K.teal });
    await ctx.play(Write(head, { runTime: 0.6 }));
    await ctx.play(Write(a, { runTime: 1 }));
    await ctx.play(Write(b, { runTime: 1 }));
    // the two parts trade places, then each is reworded for its new place
    const sx = Math.min(140 * ui, stageW(ctx) * 0.22);
    await ctx.play(tweenAnim(1.2, (t) => {
      const s = Math.sin(Math.PI * t) * sx;
      a.at = [cx + s, y1 + (y2 - y1) * t]; b.at = [cx - s, y2 + (y1 - y2) * t];
    }));
    const head2 = T('The converse', [cx, y0], { size: n ? 16 : 18, color: K.truth });
    const a2 = T('the sides opposite them are equal.', [cx, y2], { size, color: K.gold });
    const b2 = T('If two angles of a triangle are equal,', [cx, y1], { size, color: K.teal });
    await ctx.play(AnimGroup([FadeOut([head, a, b], { runTime: 0.5 }), Succession([E.Wait(0.3), AnimGroup([Write(head2, { runTime: 0.6 }), Write(b2, { runTime: 1 }), Write(a2, { runTime: 1 })])])]));
    for (const m of [head, a, b]) if (m.scene) ctx.scene.remove(m);
    S.conv = [head2, b2, a2];
  });

  // The converse's proof: △DEF and its image △FED again, with a panel of reasons as in the first proof. On a phone the image
  // goes under △DEF (side by side each triangle would be too small to read its arcs and ticks), and each name goes beside
  // its triangle, so the gap between the two only has to hold their corner letters.
  const LOW = -6.6;
  const FED_LOW = FIG.shift(FIG.mirrorAll(PR), [0, LOW]);
  const fedAt = (ctx) => (ctx.narrow ? { F: FED_LOW.F, E: FED_LOW.E, D: FED_LOW.D } : FIG.FED);
  const CONV_SPEC = (ctx, ins) => (ctx.narrow
    ? { x0: PR.D[0], x1: PR.F[0], y0: FED_LOW.D[1], y1: PR.E[1], lp: 24, rp: 72, tp: 30, bp: 30, ins }
    : PROOF_SPEC(true, ins));
  // a triangle's name to the right of its right-hand side (on a phone)
  const nameBeside = (ctx, s, dy) => new Label(s, { at: [(PR.E[0] + PR.F[0]) / 2, (PR.E[1] + PR.F[1]) / 2 + dy], dx: 50 * ctx.uiScale, size: 17, color: K.text, z: 26 });
  const CPANEL = () => [
    { tex: GIVEN(`\\text{In }\\triangle DEF,\\ ${tc(K.teal, '\\measuredangle D = \\measuredangle F')}.`) },
    { tex: PROVE(`${tc(K.gold, 'ED = EF')}.`) },
    { gap: 12 },
    { tex: `${tc(K.teal, '\\measuredangle D = \\measuredangle F')}\\quad${tc(K.muted, '\\text{given}')}` },
    { tex: `${tc(K.pink, 'DF = FD')}\\quad${tc(K.muted, '\\text{the same side}')}` },
    { tex: `${tc(K.teal, '\\measuredangle F = \\measuredangle D')}\\quad${tc(K.muted, '\\text{the given, backward}')}` },
    { tex: `\\triangle DEF \\cong \\triangle FED\\quad${tc(K.muted, '\\text{A.S.A.}')}` },
    { tex: `${tc(K.gold, 'ED = EF')}\\quad${tc(K.muted, '\\text{corresponding sides}')}` },
  ];
  beat('converse-why', {
    learn: 'Converses aren\'t always true, but this one is. Given $\\measuredangle D = \\measuredangle F$ in △DEF, prove $ED = EF$: match △DEF with its image △FED again.',
    teach: 'Read the given and the prove',
    ask: 'What are we given, and what must we prove?',
    answer: 'Given: in △DEF, ∡D = ∡F. Prove: ED = EF. As before, △DEF is matched with its mirror image, named △FED.',
  }, async (ctx) => {
    await wipe(ctx);
    S.conv = null;
    ctx.say();
    S.cpanel = panel(ctx, CPANEL());
    camNow(ctx, CONV_SPEC(ctx, S.cpanel.ins));
    // stacked on a phone, no F faces another F across a gap, so the corner letters keep their usual places
    const f = (S.def = tri(ctx, PR)), g = (S.fed = tri(ctx, fedAt(ctx), IMG));
    await ctx.play(f.show({ runTime: 1 }));
    await ctx.play(AnimGroup([f.mark('D', { n: 1, color: K.teal, recolor: false }), f.mark('F', { n: 1, color: K.teal, recolor: false })]));
    await ctx.play(LaggedStart(S.cpanel.mobs.slice(0, 2).map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.7 }));
    await ctx.play(g.show({ runTime: 1 }));
    S.names = ctx.narrow ? [nameBeside(ctx, '\\triangle DEF', 0), nameBeside(ctx, '\\triangle FED', LOW)]
      : [nameUnder(ctx, '\\triangle DEF', 0), nameUnder(ctx, '\\triangle FED', FIG.SHIFT)];
    await ctx.play(LaggedStart(S.names.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.7 }));
  });

  beat('converse-pairs', {
    learn: 'Match the letters in order: $\\measuredangle D = \\measuredangle F$ is given, $DF = FD$ is the same side, and $\\measuredangle F = \\measuredangle D$ is the given, backward.',
    teach: 'Watch each pair light up with its reason',
    ask: 'Matching △DEF with △FED letter by letter, which pairs are equal, and why?',
    answer: '∡D = ∡F (given); DF = FD (the same side, read both ways); ∡F = ∡D (the given, read backward).',
  }, async (ctx) => {
    ctx.tint(sidesT(['DF', 'FD'], K.pink)); // its ticks draw pink here
    ctx.say();
    const f = S.def, g = S.fed, m = S.cpanel.mobs;
    await ctx.play(AnimGroup([Write(m[3], { runTime: 0.7 }), f.glow('D'), g.mark('F', { n: 1, color: K.teal, recolor: false })]));
    await ctx.play(AnimGroup([Write(m[4], { runTime: 0.7 }), f.mark('DF', { n: 2, color: K.pink }), g.mark('FD', { n: 2, color: K.pink })]));
    await ctx.play(AnimGroup([swapDown(ctx, m[3], tc(K.teal, '\\measuredangle D = \\measuredangle F'), m[5]), f.glow('F'), g.mark('D', { n: 1, color: K.teal, recolor: false })]));
  });

  beat('converse-asa', {
    learn: 'Angle, side, angle: A.S.A. gives △DEF ≅ △FED. And ED goes with EF, so ED = EF, as corresponding sides.',
    teach: 'Watch A.S.A. match △DEF with △FED',
    ask: 'Why is the converse true?',
    answer: 'A.S.A. gives △DEF ≅ △FED (∡D = ∡F, DF = FD, ∡F = ∡D). Side ED of △DEF corresponds to side EF of △FED, so ED = EF.',
  }, async (ctx) => {
    ctx.say();
    const f = S.def, g = S.fed, m = S.cpanel.mobs;
    await ctx.play(AnimGroup([Write(m[6], { runTime: 0.8 }), Indicate(live(f.mobs, g.mobs), { scale: 1.04 })]));
    await ctx.play(AnimGroup([f.glow('ED'), g.glow('EF')]));
    await ctx.play(AnimGroup([Write(m[7], { runTime: 0.8 }), f.mark('ED', { n: 1, color: K.gold }), f.mark('EF', { n: 1, color: K.gold }), g.mark('ED', { n: 1, color: K.gold }), g.mark('EF', { n: 1, color: K.gold })]));
  });

  // ================================================================== the converse named, and watched: the base angles turn together
  const CONV_BLOCK = (ctx) => [{ text: 'Isosceles Triangle Converse', size: ctx.narrow ? 16 : 18, color: K.truth }, { text: CONV, size: ctx.narrow ? 15 : 19, gap: 2 }];
  const CONV_TOP = FIG.convE(FIG.CONV_SWEEP[1]);
  const CNAME_SPEC = (ctx, ins) => ({ x0: PR.D[0], x1: PR.F[0], y0: PR.D[1], y1: CONV_TOP[1], lp: ctx.narrow ? 46 : 60, rp: ctx.narrow ? 46 : 60, tp: 30, bp: 34, ins });
  beat('converse-name', {
    learn: 'We\'ll call it the *Isosceles Triangle Converse*. Watch the two teal angles change together: the sides opposite them always come out equal.',
    teach: 'Watch both angles turn together',
    ask: 'As the two equal angles grow and shrink together, what happens to the sides opposite them?',
    answer: 'They change too, but they stay equal to each other: whenever ∡D = ∡F, ED = EF. That is the Isosceles Triangle Converse.',
  }, async (ctx) => {
    await wipe(ctx);
    S.cpanel = S.def = S.fed = S.names = null;
    ctx.say();
    const b = topBlock(ctx, CONV_BLOCK(ctx));
    S.convTop = b.mobs;
    camNow(ctx, CNAME_SPEC(ctx, topIns(ctx, b.h)));
    await ctx.play(Succession([Write(S.convTop[0], { runTime: 0.5 }), Write(S.convTop[1], { runTime: 1.4 })]));
    const f = (S.conv2 = tri(ctx, PR));
    underF(ctx, f);
    await ctx.play(f.show({ runTime: 1 }));
    await ctx.play(AnimGroup([f.mark('D', { n: 1, color: K.teal, recolor: false }), f.mark('F', { n: 1, color: K.teal, recolor: false })]));
    // the angles inside them, the sides beside them, all live
    const ms = ctx.narrow ? 15 : 17;
    S.convReads = [
      f.measure('D', { digits: 0, size: ms, color: K.teal }), f.measure('F', { digits: 0, size: ms, color: K.teal }),
      f.measure('ED', { digits: 1, size: ms, color: K.gold }), f.measure('EF', { digits: 1, size: ms, color: K.gold }),
    ];
    await ctx.play(LaggedStart(S.convReads.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.4 }));
    // both base angles turn together, from where they are down to 40°, up to 70° and back; E is where their sides meet
    const start = FIG.angleAt(PR.D, PR.E, PR.F);
    const turn = (d0, d1, rt) => tweenAnim(rt, (a) => f.setVerts({ E: FIG.convE(d0 + (d1 - d0) * a) }));
    await ctx.play(turn(start, FIG.CONV_SWEEP[0], 1.4));
    await ctx.play(turn(FIG.CONV_SWEEP[0], FIG.CONV_SWEEP[1], 2.4));
    await ctx.play(turn(FIG.CONV_SWEEP[1], start, 1.4));
    // and the sides opposite them get their gold ticks
    await ctx.play(LaggedStart([f.mark('ED', { n: 1, color: K.gold }), f.mark('EF', { n: 1, color: K.gold })], { lagRatio: 0.5 }));
  });

  beat('corollary2', {
    learn: 'The converse has a corollary too: if a triangle is equiangular, it is also equilateral. Each pair of equal angles faces a pair of equal sides.',
    teach: 'Read the second corollary',
    ask: 'State the corollary about equiangular triangles, and say why it holds.',
    answer: 'If a triangle is equiangular, it is also equilateral: each pair of equal angles makes the sides opposite them equal, by the Isosceles Triangle Converse.',
  }, async (ctx) => {
    await wipe(ctx);
    S.convTop = S.conv2 = S.convReads = null;
    ctx.say();
    const ui = ctx.uiScale, n = ctx.narrow, width = Math.min(stageW(ctx), 620 * ui), hs = n ? 15 : 17, ts = n ? 16 : 20;
    const parts = [['Corollary of the theorem', COR1], ['Corollary of the converse', COR2]];
    const hh = W.measure(parts[0][0], { size: hs * ui }).h, th = parts.map((p) => W.measure(p[1], { size: ts * ui, width }).h);
    const gap = 26 * ui, total = 2 * hh + th[0] + th[1] + 2 * 6 * ui + gap;
    let y = ctx.insets.top + Math.max(8 * ui, (ctx.size.h - ctx.insets.top - ctx.insets.bottom - total) / 2);
    S.cors = parts.map(([h, s], k) => {
      const r = [T(h, [centerX(ctx), y + hh / 2], { size: hs, color: K.truth }), T(s, [centerX(ctx), y + hh + 6 * ui + th[k] / 2], { size: ts, width, color: k ? K.text : K.muted })];
      y += hh + 6 * ui + th[k] + gap;
      return r;
    });
    await ctx.play(AnimGroup(S.cors[0].map((m) => FadeIn(m, { runTime: 0.6 }))));
    await ctx.play(Succession([Write(S.cors[1][0], { runTime: 0.5 }), Write(S.cors[1][1], { runTime: 1.4 })]));
  });

  // ================================================================== △PLM and U: must be, or only may be?
  const PL = FIG.PLM;
  const PLM_SPEC = (ins, extra) => Object.assign({ x0: PL.L[0], x1: PL.M[0], y0: PL.L[1], y1: PL.P[1], lp: 40, rp: 40, tp: 34, bp: 44, ins }, extra);
  beat('plm-fig', {
    learn: '△PLM is equilateral (gold ticks). U is a point between L and M, joined to P by the dashed segment.',
    teach: 'Look at △PLM and point U',
    ask: 'What do we know about △PLM and U, and what only looks true?',
    answer: 'We know △PLM is equilateral and U lies between L and M. That U is the midpoint only looks true: nothing says so.',
  }, async (ctx) => {
    await wipe(ctx);
    S.cors = null;
    ctx.tint(sidesT(['PL', 'LP', 'LM', 'ML', 'MP', 'PM'], K.gold)); // its sides turn gold here
    ctx.say();
    camNow(ctx, PLM_SPEC());
    const f = (S.plm = tri(ctx, { P: PL.P, L: PL.L, M: PL.M }));
    S.U = PL.U.slice();
    const ui = ctx.uiScale;
    S.uDot = new E.Dot(S.U.slice(), { r: 4, z: 14 });
    S.uDot.addUpdater(() => { S.uDot.p = S.U.slice(); });
    S.uLab = atHeading(ctx, 'U', () => S.U, -90, 20);
    S.pu = new PathMob([PL.P, S.U], { stroke: K.text, width: 1.6 * ui, z: 9, dash: `${6 * ui} ${5 * ui}` });
    S.pu.addUpdater(() => { S.pu.pts = [PL.P, S.U.slice()]; });
    await ctx.play(f.show({ runTime: 1 }));
    await ctx.play(LaggedStart(['PL', 'LM', 'MP'].map((k) => f.mark(k, { n: 1, color: K.gold })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup([FadeIn(S.uDot, { runTime: 0.4 }), Write(S.uLab, { runTime: 0.4 })]));
    await ctx.play(Create(S.pu, { runTime: 0.8 }));
  });

  const CARDS = [
    { id: 'iso', tex: true, text: '\\triangle PLM\\text{ is isosceles}' },
    { id: 'lmpm', tex: true, text: 'LM = PM' },
    { id: 'ang', tex: true, text: '\\measuredangle LPM = \\measuredangle M' },
    { id: 'lu', tex: true, text: 'LU = UM' },
    { id: 'pu', tex: true, text: '\\measuredangle PUL = \\measuredangle PUM' },
    { id: 'cong', tex: true, text: '\\triangle PUL \\cong \\triangle PUM' },
  ];
  const SORT_KEY = { iso: 'must', lmpm: 'must', ang: 'must', lu: 'may', pu: 'may', cong: 'may' };
  const SAY_SORT = {
    right: 'All six right. The facts about △PLM itself must hold; the three about U depend on where U happens to sit.',
    u: 'LU = UM and the other facts about U look true, but nothing says U is the midpoint. U could sit anywhere between L and M.',
    plm: '△PLM is equilateral, so it\'s isosceles, its sides are equal, and its angles are too, since equilateral triangles are equiangular.',
  };
  beat('plm-sort', {
    learn: 'Is each statement sure to be true, or only maybe true? Drag each card into one of the two boxes below, then the › arrow.',
    teach: 'Drag each card into a box, then ›',
    ask: 'Which of the six statements must be true, and which only may be true?',
    answer: 'Must: △PLM is isosceles, LM = PM, ∡LPM = ∡M. Only may: LU = UM, ∡PUL = ∡PUM, △PUL ≅ △PUM (they hold only if U is the midpoint).',
  }, async (ctx) => {
    ctx.say();
    // on a phone the first card's tag is plain text, so it can wrap inside its narrow box (a KaTeX \\text{} can't)
    const cards = CARDS.map((c) => Object.assign({}, c, ctx.narrow && c.id === 'iso' ? { tag: '△PLM is isosceles' } : {}));
    // On a wide stage the boxes are built as if the stage began further right (the sorter centers itself in the stage the
    // scene's insets leave), so they keep their full width and a column on the left stays free for the triangle.
    const b0 = ctx.scene.baseInsets;
    if (!ctx.narrow) {
      const ui = ctx.uiScale, aw = ctx.size.w - b0.left - b0.right - 24;
      const reserve = Math.max(0, Math.min(aw - (2 * 260 + 10 + 8) * ui, 0.36 * ctx.size.w));
      ctx.scene.baseInsets = Object.assign({}, b0, { left: b0.left + reserve });
    }
    let w;
    try {
      w = S.sorter = W.sorter(ctx.scene, cards, [{ id: 'must', text: 'Must be true' }, { id: 'may', text: 'Only may be true' }], { size: ctx.narrow ? 14 : 16, counter: true });
    } finally { ctx.scene.baseInsets = b0; }
    // the triangle goes above the boxes, or (on a wide stage, when that is bigger) into the free column left of them
    const bin = ctx.scene.mobs.find((m) => m.attrs && m.attrs['data-bin'] === 'must');
    const binX0 = bin ? Math.min(...bin.pts.map((p) => p[0])) : null;
    const above = PLM_SPEC({ bottom: Math.ceil(w.inset().bottom + 8 * ctx.uiScale) }, { lp: 28, rp: 28, tp: 26, bp: 30 });
    const left = binX0 === null ? null : PLM_SPEC({ right: Math.ceil(ctx.size.w - ctx.insets.right - binX0) }, { lp: 28, rp: 28 });
    const spec = !ctx.narrow && left && fitScale(ctx, left) > fitScale(ctx, above) ? left : above;
    // with no real room left (a phone in teaching mode), the triangle steps away while the cards are sorted and comes back next
    S.plmAway = fitScale(ctx, spec) < 14 * ctx.uiScale ? live(S.plm.mobs, S.uDot, S.uLab, S.pu) : null;
    if (S.plmAway) await ctx.play(FadeOut(S.plmAway, { runTime: 0.5 }));
    else await ctx.play(cam(ctx, spec, { runTime: 0.8 }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: Object.assign({}, SORT_KEY) });
    const uWrong = ['lu', 'pu', 'cong'].some((k) => g[k] !== 'may'), pWrong = ['iso', 'lmpm', 'ang'].some((k) => g[k] !== 'must');
    ctx.say(uWrong ? SAY_SORT.u : pWrong ? SAY_SORT.plm : SAY_SORT.right, 'Facts about U only may be true');
    await ctx.play(w.reveal(SORT_KEY));
    // a tail after the reveal: U, the point the "only may" cards are about
    if (S.plmAway) await ctx.wait(0.8);
    else await ctx.play(Indicate([S.uDot, S.uLab], { scale: 1.6 }));
  });

  beat('plm-why', {
    learn: 'Watch U slide along LM: LU = UM and the other facts about U break, while the facts about △PLM itself stay true.',
    teach: 'Watch U slide along LM',
    ask: 'Why can\'t we say LU = UM?',
    answer: 'Nothing given puts U at the midpoint; slid along LM, U makes LU and UM (and ∡PUL and ∡PUM) unequal, while △PLM stays equilateral.',
  }, async (ctx) => {
    ctx.say();
    // the sorted cards step away, so the triangle has the whole stage while U slides
    const keep = new Set(live(S.plm.mobs, S.uDot, S.uLab, S.pu));
    const gone = ctx.scene.mobs.filter((m) => !keep.has(m) && m.space === 'hud');
    const back = S.plmAway || [];
    S.plmAway = null;
    const moves = [cam(ctx, PLM_SPEC(), { runTime: 0.8 })];
    if (gone.length) moves.push(FadeOut(gone, { runTime: 0.5 }));
    if (back.length) moves.push(FadeIn(back, { runTime: 0.6 }));
    if (gone.length || back.length) await ctx.play(AnimGroup(moves));
    for (const m of gone) if (m.scene) m.scene.remove(m);
    if (S.sorter) S.sorter.locked = true;
    S.sorter = null;
    const ui = ctx.uiScale, ms = ctx.narrow ? 14 : 16;
    const fx = () => FIG.plmFacts(S.U[0]);
    const lab = (txt, at, dx, dy, o = {}) => {
      const L = new Label(txt(), Object.assign({ at, dx: dx * ui, dy: dy * ui, size: ms, color: K.text, z: 26 }, o));
      L.addUpdater(() => L.setContent(txt()));
      return L;
    };
    S.reads = [
      lab(() => fmt1(fx().LU), () => lerpP(PL.L, S.U, 0.5), 0, 22),
      lab(() => fmt1(fx().UM), () => lerpP(S.U, PL.M, 0.5), 0, 22),
      lab(() => `${Math.round(fx().PUL)}^{\\circ}`, () => S.U, ctx.narrow ? -22 : -30, ctx.narrow ? -26 : -34),
      lab(() => `${Math.round(fx().PUM)}^{\\circ}`, () => S.U, ctx.narrow ? 22 : 30, ctx.narrow ? -26 : -34),
    ];
    // U's own label steps aside below, out of the readouts' way
    await ctx.play(AnimGroup(S.reads.map((m) => Write(m, { runTime: 0.5 }))));
    const [lo, hi] = FIG.U_RANGE;
    const to = (x, rt) => { let x0; return tweenAnim(rt, (a) => { S.U = [x0 + (x - x0) * a, 0]; }, { begin: () => { x0 = S.U[0]; } }); };
    await ctx.play(to(hi, 1.6));
    await ctx.play(to(lo, 2.4));
    await ctx.play(to(0, 1.4));
    await ctx.play(Indicate(live(S.plm.mobs), { scale: 1.04 }));
  });

  // ================================================================== your turn: △PEA and the friend's claim
  const PE = FIG.PEA;
  const PEA_SPEC = (ins) => ({ x0: PE.P[0], x1: PE.A[0], y0: PE.P[1], y1: PE.E[1], lp: 34, rp: 34, tp: 34, bp: 40, ins });
  const Rp = () => S.R;
  beat('pea-fig', {
    learn: 'Your turn. In △PEA, PE = EA (gold). R is a point on $\\overline{PA}$, joined to E. ∠1 and ∠2 are the two angles at R.',
    teach: 'Look at ∠1 and ∠2 at R',
    ask: 'What is given about △PEA, and where are ∠1 and ∠2?',
    answer: 'PE = EA; R lies on PA and is joined to E. ∠1 is ∠PRE (on P\'s side) and ∠2 is ∠ARE (on A\'s side).',
  }, async (ctx) => {
    await wipe(ctx);
    S.plm = S.uDot = S.uLab = S.pu = S.sorter = S.reads = S.plmAway = null;
    ctx.tint(sidesT(['PE', 'EP', 'EA', 'AE'], K.gold)); // the equal sides draw gold here
    ctx.say();
    camNow(ctx, PEA_SPEC());
    const ui = ctx.uiScale;
    const f = (S.pea = tri(ctx, { P: PE.P, E: PE.E, A: PE.A }));
    S.R = PE.R.slice();
    S.rDot = new E.Dot(S.R.slice(), { r: 4, z: 14 });
    S.rDot.addUpdater(() => { S.rDot.p = S.R.slice(); });
    S.rLab = atHeading(ctx, 'R', Rp, -90, 20);
    S.er = new PathMob([PE.E, S.R], { stroke: K.text, width: sw(ctx) * ui, z: 9 });
    S.er.addUpdater(() => { S.er.pts = [PE.E, S.R.slice()]; });
    const r = ctx.narrow ? 18 : 22;
    S.a12 = [arcMark(ctx, Rp, () => PE.P, () => PE.E, 1, K.text, { rpx: r }), arcMark(ctx, Rp, () => PE.E, () => PE.A, 1, K.text, { rpx: r })];
    const nPx = ctx.narrow ? 32 : 38, nSize = ctx.narrow ? 15 : 17;
    S.n12 = [atHeading(ctx, '1', Rp, 140, nPx, { size: nSize }), atHeading(ctx, '2', Rp, 40, nPx, { size: nSize })];
    await ctx.play(f.show({ runTime: 1 }));
    await ctx.play(LaggedStart([f.mark('PE', { n: 1, color: K.gold }), f.mark('EA', { n: 1, color: K.gold })], { lagRatio: 0.5 }));
    await ctx.play(AnimGroup([FadeIn(S.rDot, { runTime: 0.4 }), Write(S.rLab, { runTime: 0.4 })]));
    await ctx.play(Create(S.er, { runTime: 0.8 }));
    await ctx.play(AnimGroup([...S.a12.map((a) => a.show()), ...S.n12.map((m) => Write(m, { runTime: 0.4 }))]));
    await ctx.play(Indicate(S.n12, { scale: 1.4 }));
  });

  const SAY_YT = {
    yes: 'Tempting, since PE = EA. But check which angles the theorem talks about: the next step shows it.',
    notopp: 'Right: the theorem gives ∡P = ∡A, the angles opposite EA and PE. ∠1 and ∠2 sit at R, opposite neither.',
    noteq: 'PE = EA is given (the gold ticks). The trouble is which angles: the theorem speaks of ∠P and ∠A, not the angles at R.',
  };
  const YT_OPTS = [
    { id: 'yes', text: 'Yes' },
    { id: 'notopp', text: 'No: ∠1 and ∠2 aren\'t opposite the equal sides' },
    { id: 'noteq', text: 'No: PE and EA aren\'t equal' },
  ];
  // the friend's claim in a frame at the top of the stage
  function claimCard(ctx) {
    const ui = ctx.uiScale, n = ctx.narrow, size = n ? 15 : 18;
    const q = '“∡1 = ∡2, by the Isosceles Triangle Theorem.”', who = '— a friend';
    const width = Math.min(stageW(ctx) - 24 * ui, 560 * ui);
    const qm = W.measure(q, { size: size * ui, width }), wm = W.measure(who, { size: (size - 2) * ui });
    const pad = 10 * ui, w = Math.max(qm.w, wm.w) + 2 * pad, h = qm.h + wm.h + 4 * ui + 2 * pad;
    const x = centerX(ctx) - w / 2, y = topY(ctx);
    const mobs = [
      W.rectMob([x, y, w, h], { stroke: K.muted, width: 1.5 * ui, z: 29 }),
      T(q, [centerX(ctx), y + pad + qm.h / 2], { size, width }),
      T(who, [x + w - pad - wm.w / 2, y + pad + qm.h + 4 * ui + wm.h / 2], { size: size - 2, color: K.muted }),
    ];
    return { mobs, h };
  }
  beat('your-turn', {
    learn: 'A friend says: “∡1 = ∡2, by the Isosceles Triangle Theorem.” Is the friend right? Tap one of the three boxes below, then the › arrow.',
    teach: 'Tap one of the three boxes, then ›',
    ask: 'In △PEA, PE = EA. Does the Isosceles Triangle Theorem give ∡1 = ∡2?',
    answer: 'No: the theorem gives ∡P = ∡A, the angles opposite the equal sides. ∠1 and ∠2 are at R, opposite neither, and need not be equal.',
  }, async (ctx) => {
    ctx.say();
    const c = (S.card = claimCard(ctx));
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true, layout: ctx.narrow ? 'column' : 'auto' }));
    await ctx.play(cam(ctx, PEA_SPEC(merge(topIns(ctx, c.h), { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(AnimGroup([Create(c.mobs[0], { runTime: 0.6 }), Write(c.mobs[1], { runTime: 1 }), Write(c.mobs[2], { runTime: 0.6 })]));
    await ctx.play(w.show());
    const g = (S.ytPick = await ctx.ask(w, { default: 'notopp' }));
    ctx.say(SAY_YT[g], '∠1 and ∠2 aren\'t opposite PE and EA');
    await ctx.play(w.reveal('notopp'));
    await ctx.play(Indicate(S.n12, { scale: 1.4 })); // a tail after the reveal: the two angles the claim is about
  });

  const WHY_YES = 'The theorem gives only ∡P = ∡A, the angles opposite the equal sides. ∠1 and ∠2 are at R: as R slides, they change.';
  beat('your-turn-why', {
    learn: 'The theorem gives ∡P = ∡A (teal). But ∠1 and ∠2 depend on where R sits: as R slides they change, equal at only one spot.',
    teach: 'Watch ∠1 and ∠2 as R slides',
    ask: 'Why can\'t the theorem tell us ∡1 = ∡2?',
    answer: 'It speaks only of ∠P and ∠A, opposite the equal sides. ∠1 and ∠2 change as R moves along PA: here they are about 96.5° and 83.5°, equal only when R is at one spot.',
  }, async (ctx) => {
    ctx.tint([...angT('P', K.teal), ...angT('A', K.teal)]); // their arcs draw teal here
    if (S.ytPick === 'yes') ctx.say(WHY_YES, 'Watch ∠1 and ∠2 as R slides');
    else ctx.say();
    const f = S.pea;
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(live(S.card.mobs), { runTime: 0.5 })]));
    for (const m of live(S.card.mobs)) ctx.scene.remove(m);
    S.opts = S.card = null;
    // the two measures, live, at the top
    const size = ctx.narrow ? 17 : 20;
    const txt = (k) => () => { const a = FIG.angles12(S.R[0]); return `\\measuredangle ${k} = ${fmt1(k === 1 ? a.one : a.two)}^{\\circ}`; };
    const h = Math.ceil(W.measure('\\measuredangle 1 = 96.5^{\\circ}', { tex: true, size: size * ctx.uiScale }).h);
    const gapX = (ctx.narrow ? 70 : 110) * ctx.uiScale, y = topY(ctx) + h / 2;
    S.live12 = [1, 2].map((k) => {
      const L = new Label(txt(k)(), { space: 'hud', at: [centerX(ctx) + (k === 1 ? -gapX : gapX), y], size, color: K.text, z: 30 });
      L.addUpdater(() => L.setContent(txt(k)()));
      return L;
    });
    S.liveH = h;
    await ctx.play(cam(ctx, PEA_SPEC(topIns(ctx, h)), { runTime: 0.8 }));
    await ctx.play(AnimGroup([f.mark('P', { n: 1, color: K.teal, recolor: false }), f.mark('A', { n: 1, color: K.teal, recolor: false })]));
    await ctx.play(AnimGroup(S.live12.map((m) => Write(m, { runTime: 0.6 }))));
    const [lo, hi] = FIG.R_RANGE;
    const to = (x, rt) => { let x0; return tweenAnim(rt, (a) => { S.R = [x0 + (x - x0) * a, PE.P[1]]; }, { begin: () => { x0 = S.R[0]; } }); };
    await ctx.play(to(lo, 1.4));
    await ctx.play(to(hi, 2.6));
    await ctx.play(to(PE.R[0], 1.6));
  });

  beat('fix', {
    learn: 'Add $\\measuredangle PER = \\measuredangle AER$, and then $\\measuredangle 1 = \\measuredangle 2$ does follow: S.A.S. gives △PER ≅ △AER, and ∠1 and ∠2 correspond.',
    teach: 'Watch one more fact make ∡1 = ∡2 true',
    ask: 'What extra fact would make ∡1 = ∡2 true, and why?',
    answer: '∡PER = ∡AER: then PE = AE, ∡PER = ∡AER and ER = ER give △PER ≅ △AER by S.A.S., and ∠1 and ∠2 are corresponding angles, so they are equal.',
  }, async (ctx) => {
    ctx.tint([...angT('PER', K.pink), ...angT('AER', K.pink), ['ER', K.violet]]); // the halves draw pink, ER violet, in this beat
    ctx.say();
    const ui = ctx.uiScale;
    const lines = [
      { tex: `\\text{Add: }${tc(K.pink, '\\measuredangle PER = \\measuredangle AER')}`, size: ctx.narrow ? 15 : 18 },
      { tex: '\\triangle PER \\cong \\triangle AER\\ \\ (\\text{S.A.S.})', size: ctx.narrow ? 15 : 18 },
      { tex: '\\measuredangle 1 = \\measuredangle 2\\ \\ (\\text{corresponding angles})', size: ctx.narrow ? 15 : 18 },
    ];
    const b = topBlock(ctx, lines, { y: S.liveH + 8 * ui });
    S.fixTop = b.mobs;
    await ctx.play(cam(ctx, PEA_SPEC(topIns(ctx, b.h)), { runTime: 0.8 }));
    await ctx.play(Write(S.fixTop[0], { runTime: 0.8 }));
    // R moves to where ∡PER = ∡AER, the two halves of ∠PEA marked pink, ER violet
    let x0;
    await ctx.play(tweenAnim(1.2, (a) => { S.R = [x0 + (FIG.R_FIX[0] - x0) * a, PE.P[1]]; }, { begin: () => { x0 = S.R[0]; } }));
    const Ep = () => PE.E, r = ctx.narrow ? 30 : 36;
    S.halves = [arcMark(ctx, Ep, () => PE.P, turnedFrom(Ep, Rp, -5), 2, K.pink, { rpx: r }), arcMark(ctx, Ep, turnedFrom(Ep, Rp, 5), () => PE.A, 2, K.pink, { rpx: r })];
    await ctx.play(LaggedStart(S.halves.map((a) => a.show()), { lagRatio: 0.5 }));
    S.erTicks = CH4.ticks(ctx.scene, Ep, Rp, 3, { color: K.violet, width: 2 * ui });
    await ctx.play(AnimGroup([E.Transform(S.er, { stroke: K.violet }, { runTime: 0.6 }), S.erTicks.show()]));
    await ctx.play(Write(S.fixTop[1], { runTime: 0.9 }));
    await ctx.play(AnimGroup([Write(S.fixTop[2], { runTime: 0.7 }), Indicate(S.n12, { scale: 1.4 })]));
  });

  // ================================================================== back at the glass
  beat('resolve', {
    learn: 'Back at the glass: an isosceles triangle looks the same in a mirror because the angles opposite its equal sides are equal.',
    teach: 'Watch the triangle and its image match',
    ask: 'Why does an isosceles triangle look the same in a mirror?',
    answer: 'The mirror makes ∠D and ∠F, the angles opposite the equal sides, trade places; by the Isosceles Triangle Theorem they are equal, so the outline is unchanged.',
  }, async (ctx) => {
    await wipe(ctx);
    S.pea = S.R = S.rDot = S.rLab = S.er = S.a12 = S.n12 = S.live12 = S.fixTop = S.halves = S.erTicks = null;
    ctx.say();
    camNow(ctx, GLASS_SPEC());
    const g = (S.glass = glass(ctx));
    const f = (S.iso = tri(ctx, FIG.ISO)), img = (S.isoImg = tri(ctx, FIG.mirrorAll(FIG.ISO), IMG));
    underF(ctx, f); underF(ctx, img);
    await ctx.play(AnimGroup([showGlass(g), f.show({ runTime: 1 })]));
    await ctx.play(img.show({ runTime: 1 }));
    await ctx.play(AnimGroup([f.mark('DE', { n: 1, color: K.gold }), f.mark('EF', { n: 1, color: K.gold }), img.mark('DE', { n: 1, color: K.gold }), img.mark('EF', { n: 1, color: K.gold })]));
    await ctx.play(AnimGroup(['D', 'F'].flatMap((v) => [f.mark(v, { n: 1, color: K.teal, recolor: false }), img.mark(v, { n: 1, color: K.teal, recolor: false })])));
    // a copy of the image, its teal corners with it, slides back across and fits
    const c = img.copy({ labels: false });
    await ctx.play(AnimGroup([c.show({ runTime: 0.4 }), c.mark('D', { n: 1, color: K.teal, recolor: false }), c.mark('F', { n: 1, color: K.teal, recolor: false })]));
    await ctx.play(c.moveTo(FIG.shift(FIG.mirrorAll(FIG.ISO), [-FIG.ISO_SLIDE, 0]), { runTime: 1.8 }));
    await ctx.play(Indicate(live(f.mobs), { scale: 1.05 }));
    await ctx.play(c.hide());
    for (const m of c.mobs) if (m.scene) ctx.scene.remove(m);
  });

  const KEEP = [
    'Isosceles Triangle Theorem: if two sides of a triangle are equal, the angles opposite them are equal.',
    'Isosceles Triangle Converse: if two angles of a triangle are equal, the sides opposite them are equal.',
    'So a triangle is equilateral exactly when it is equiangular (the two corollaries).',
    'The theorems speak only of the angles opposite the equal sides, not of other angles in the figure.',
  ];
  beat('takeaway', {
    learn: 'What to keep: in a triangle, equal sides face equal angles, and equal angles face equal sides. So equilateral and equiangular go together.',
    teach: 'What to keep from this lesson',
    ask: 'What do the Isosceles Triangle Theorem and its converse say together?',
    answer: 'In a triangle, two sides are equal exactly when the angles opposite them are equal; so a triangle is equilateral exactly when it is equiangular.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    S.glass = S.iso = S.isoImg = null;
    ctx.say();
    const rows = numbered(ctx, KEEP, { size: ctx.narrow ? 14 : 18 });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== teaser: a kite of triangle cells
  const TEASE = {
    learn: 'Next: an inventor built kites big enough to lift a person, out of hundreds of small triangles. Why triangles?',
    teach: 'Next: The S.S.S. Congruence Theorem',
    ask: 'Why might a kite builder choose triangles for every cell?',
    answer: 'The next lesson answers it: a triangle\'s three sides fix its shape (the S.S.S. Congruence Theorem), so a frame of triangles cannot fold.',
  };
  beat('teaser', TEASE, async (ctx) => {
    await wipe(ctx);
    S.keep = null;
    // a phone's direction line is short: the next lesson's name goes on the stage instead
    ctx.say(TEASE.learn, ctx.narrow ? 'Next: a kite of triangles' : TEASE.teach);
    const ui = ctx.uiScale, n = ctx.narrow;
    const name = 'Next: The S.S.S. Congruence Theorem', size = n ? 17 : 20, width = Math.min(stageW(ctx), 640 * ui);
    const titled = n || ui === 1;
    const th = titled ? W.measure(name, { size: size * ui, width }).h : 0;
    S.next = titled ? T(name, [centerX(ctx), topY(ctx) + th / 2], { size, width }) : null;
    const kt = FIG.kite();
    const spec = { x0: kt.left[0], x1: kt.string[1][0], y0: kt.string[1][1], y1: kt.top[1], lp: 10, rp: 10, tp: 16, bp: 10, ins: topIns(ctx, th + 8 * ui) };
    camNow(ctx, spec);
    if (S.next) await ctx.play(Write(S.next, { runTime: 1 }));
    const o = { stroke: K.text, width: 1.6 * ui, z: 10, join: 'round', cap: 'round' };
    const cells = kt.cells.map((c) => [
      new PathMob(c.tri, Object.assign({ closed: true, fill: K.text, fillOpacity: 0.05 }, o)),
      ...c.tri.map((p) => new PathMob([p, c.c], Object.assign({}, o, { width: 1 * ui, stroke: K.muted }))),
    ]);
    const string = new PathMob(kt.string, Object.assign({}, o, { width: 1.2 * ui, stroke: K.muted }));
    S.kite = [...cells.flat(), string];
    await ctx.play(LaggedStart(cells.map((cm) => AnimGroup(cm.map((m) => Create(m, { runTime: 0.5 })))), { lagRatio: 0.25 }));
    await ctx.play(Create(string, { runTime: 0.6 }));
    // the kite drifts up a little
    await ctx.play(cam(ctx, Object.assign({}, spec, { y0: spec.y0 - 0.5, y1: spec.y1 - 0.5 }), { runTime: 2 }));
  });

  root.LESSON = { title: 'The Isosceles Triangle Theorem', beats };
})(window);
