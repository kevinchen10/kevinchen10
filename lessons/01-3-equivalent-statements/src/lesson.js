// "Equivalent Statements": the opening quote, then 38 beats.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them.
// S holds what later beats reuse; the first real beat (tea-party, step 2) resets it, so replaying the beats up to any step always rebuilds the same picture.
// A beat that starts a new picture wipes the stage; a beat that adds to the picture before it builds on what S holds.
// Colors: "I sleep" (the hypothesis, a) is teal and "I breathe" (the conclusion, b) is gold in every sentence and every circle; "not" is white.
// The captions use the same colors (LESSON.tint): a phrase or letter drawn teal or gold on screen is teal or gold in the words too.
(function (root) {
  const { Line, Poly, Arc, Dot, Glyph, Label, Text, Create, Write, FadeIn, FadeOut, Transform, Indicate, LaggedStart, Succession, AnimGroup, Anim, Track, MoveAlong, ShowPassingFlash, Shift, TransformMatchingTex } = E;
  const { GLY } = root.FIG;
  const K = { text: '#ffffff', muted: '#888888', guess: '#ffff00', truth: '#58c4dd', hyp: '#5cd0b3', con: '#f0ac5f' };
  const S = {};
  const lerp = (a, b, t) => a + (b - a) * t;
  const R = 3; // radius of every Euler diagram, in world units
  const SPEC = { a: 'I sleep', b: 'I breathe', notA: 'I do *not* sleep', notB: 'I do *not* breathe', colors: { a: K.hyp, b: K.con } };
  const BOX = 1.2; // the Euler diagram's box reaches 1.2 R below its center; rows of text sit under it
  const LONGEST = 'If I do not breathe, then I do not sleep.';

  // ---------------------------------------------------------------- helpers
  const midX = (ins, w) => (ins.left + w - ins.right) / 2;
  const sizeOf = (ctx) => (ctx.narrow ? 16 : 20);
  const px = (ctx, size) => size * ctx.uiScale;
  // fade out everything on the stage except `keep`
  async function wipe(ctx, runTime = 0.6, keep = []) {
    const ms = ctx.scene.mobs.filter((m) => !keep.includes(m));
    if (ms.length) await ctx.play(FadeOut(ms, { runTime }));
  }
  const live = (list) => list.flat(Infinity).filter(Boolean);
  const hudText = (ctx, s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: ctx.narrow ? 15 : 17, color: K.text, z: 30 }, o));
  const sp = (ctx, p) => ctx.scene.cam.toScreen(p);
  // run an animation to its end at once (used to put a statement into the state a later step needs)
  function settle(ctx, anim) { anim.begin(ctx.scene); anim.finish(); ctx.scene.render(); }
  // LG.ifThen forgets the position of a word it drops while that word is still fading out, which crashes the next frame in a live run:
  // pin the words that are about to go where they stand
  const pin = (it, words) => { for (const m of it.mobs) if (m.scene && words.includes(String(m.content))) { const p = m.at(); m.at = () => p; } };
  // the library capitalizes the first piece of a line; a bare letter and the word "not" stay small
  function lowerFirst(it) {
    const k = it.state.swapped ? 'b' : 'a';
    it.phrase(k).setContent(it.state.negated ? `*not* ${k}` : k);
  }
  // a quiet instant: make a list of mobs invisible so a FadeIn can bring them in
  const hide = (list) => { for (const m of live(list)) m.style.opacity = 0; };

  // ---------------------------------------------------------------- the tea table
  // the figures and things on and around the long table; world units, the tabletop at y = 1.6
  function teaParts(ctx) {
    const n = ctx.narrow, big = n ? 70 : 118, thin = { stroke: K.text, width: 2, z: 5 }, white = { stroke: K.text, width: 2.5, z: 5 };
    const bust = (d, x, s = big) => new Glyph(d, { at: [x, 1.6], size: s, dy: -0.42 * s, style: thin, z: 5 });
    const onTable = (d, x, s, bottom) => new Glyph(d, { at: [x, 1.6], size: s, dy: -(bottom - 50) / 100 * s, style: thin, z: 6 });
    const table = [Line([0.8, 1.6], [15.2, 1.6], Object.assign({}, white, { width: 3.5 })), Line([1.2, 1.6], [1.2, 0], white), Line([14.8, 1.6], [14.8, 0], white)];
    const folks = [bust(GLY.hatter, 2.8), bust(GLY.hare, 5.8), bust(GLY.dormouse, 10.2, big * 0.9), bust(GLY.alice, 13.3)];
    const things = [onTable(GLY.cup, 4.3, big * 0.42, 86), onTable(GLY.teapot, 8.0, big * 0.55, 78), onTable(GLY.cup, 11.9, big * 0.42, 86)];
    // each guest's name, just under the tabletop (made on demand: only the opening scene writes them)
    // on a phone the names take two staggered rows, so neighbors never touch
    const names = [['Hatter', 2.8], ['March Hare', 5.8], ['Dormouse', 10.2], ['Alice', 13.3]]
      .map(([s, x], k) => Text(s, { at: [x, 1.6], dy: (n ? 13 + (k % 2) * 16 : 18) * ctx.uiScale, size: n ? 12 : 16, color: K.muted, z: 30 }));
    return { table, folks, things, names, all: [...table, ...folks, ...things] };
  }
  const TEA = (ctx) => (ctx.narrow ? [0, -0.3, 16, 5.4] : [0, -0.3, 16, 3.9]);

  // ---------------------------------------------------------------- the pair of Euler diagrams
  // Wide stage: two diagrams side by side. Narrow stage: stacked for the pair, one in the middle when a step looks at one only.
  const PAIR = { WIDE: [-12.4, -6.7, 12.4, 4.1], NSTACK: [-4.6, -12.5, 4.6, 8.7], NONE: [-4.6, -8.2, 4.6, 4.4] };
  function geo(ctx, mode) {
    if (!ctx.narrow) return { cL: [-6.2, 0], cR: [6.2, 0], showL: true, showR: true, dimL: mode === 'right', dimR: mode === 'left', region: PAIR.WIDE };
    if (mode === 'pair') return { cL: [0, 4.7], cR: [0, -6.1], showL: true, showR: true, dimL: false, dimR: false, region: PAIR.NSTACK };
    return { cL: [0, 0], cR: [0, 0], showL: mode === 'left', showR: mode === 'right', dimL: false, dimR: false, region: PAIR.NONE };
  }
  // outerAngle: where the outer circle's name sits on a phone (90 = on top; the outside step moves it inside its box)
  const euler = (ctx, side, center, outerAngle = 90) => {
    const circles = side === 'L'
      ? [{ id: 'b', label: 'I breathe', color: K.con }, { id: 'a', label: 'I sleep', color: K.hyp }]
      : [{ id: 'a', label: 'I sleep', color: K.hyp }, { id: 'b', label: 'I breathe', color: K.con }];
    return LG.euler(ctx.scene, { circles: circles.map((c, i) => Object.assign({}, c, ctx.narrow && i === 0 ? { angle: outerAngle } : {})), layout: 'nested', R, center, labelSize: ctx.narrow ? 14 : 16 });
  };
  // the font size at which the longest statement still fits a column, and the height one row needs in world units
  function rowFont(ctx, colPx) {
    let s = ctx.narrow ? 15 : 18;
    while (s > 11 && W.measure(LONGEST, { size: s * ctx.uiScale }).w > colPx * 0.96) s -= 0.5;
    return s;
  }
  // frame the pair; rows of text sit under each diagram, so the region is grown until the rows fit in the world units they get.
  // lamps: on a phone the rows leave room at their right for a column of truth lamps (a laptop has room to spare)
  const lampRoom = (ctx) => 22 * ctx.uiScale; // the lamp's dot (14 px) sits 14 px after the longest row
  function framePair(ctx, mode, lamps = false) {
    const g = geo(ctx, mode);
    let step = ctx.narrow ? 0.95 : 0.8;
    let font = sizeOf(ctx);
    for (let i = 0; i < 4; i++) {
      const [x0, y0, x1, y1] = g.region;
      const rows = ctx.narrow && mode === 'pair' ? 3 : 4;
      const bottomOf = (c) => c[1] - R * BOX - 0.15 - rows * step - 0.1;
      const region = ctx.narrow && mode === 'pair'
        ? [x0, bottomOf(g.cR), x1, g.cL[1] + R + 1.5]
        : ctx.narrow ? [x0, bottomOf([0, 0]), x1, R + 1.5] : [x0, bottomOf([0, 0]), x1, R + 1.2];
      ctx.scene.frameNow(region, { pad: 8 });
      const s = ctx.scene.cam.s;
      // never so much room that the longest row would have to wrap (in teaching mode the side insets already leave space)
      const base = ctx.size.w - ctx.insets.left - ctx.insets.right - 14;
      const room = lamps && ctx.narrow ? Math.max(0, Math.min(lampRoom(ctx), base - W.measure(LONGEST, { size: 11 * ctx.uiScale }).w / 0.96)) : 0;
      const colPx = ctx.narrow ? base - room : Math.abs(g.cR[0] - g.cL[0]) * s - 20;
      font = rowFont(ctx, colPx);
      step = (px(ctx, font) * 1.5 + 5) / s;
      g.step = step; g.font = font; g.colPx = colPx; g.region = region; g.shift = room / 2 / s;
    }
    return g;
  }
  // rows sit under a diagram's center, moved left by half the lamp room when there is one
  const rowTop = (g, c, i) => [c[0] - (g.shift || 0), c[1] - R * BOX - 0.15 - i * g.step];
  const rowMid = (ctx, g, c, i) => [c[0] - (g.shift || 0), c[1] - R * BOX - 0.15 - i * g.step - (px(ctx, g.font) * 0.75) / ctx.scene.cam.s];

  // a statement under a diagram. ops: what to do to the statement before it shows (instantly), then symbols when sym.
  function statement(ctx, g, c, i, ops = [], sym = false) {
    const at = rowTop(g, c, i);
    const it = LG.ifThen(ctx.scene, Object.assign({ form: 'if-then' }, SPEC), { at, space: 'world', size: g.font, width: g.colPx });
    for (const op of ops) settle(ctx, it[op]());
    if (sym) settle(ctx, it.toSymbols());
    it.at = at;
    return it;
  }
  // build the stage for a step that looks at the diagrams: returns the diagrams and statements, all invisible until faded in
  function buildPair(ctx, mode, spec = {}) {
    const g = framePair(ctx, mode, !!spec.lamps);
    const out = { g, L: [], R: [], rows: {} };
    if (g.showL) {
      out.eL = euler(ctx, 'L', g.cL, spec.outerAngle);
      out.L.push(out.eL.mobs);
      for (const [key, i, ops, sym] of spec.L || []) { out.rows[key] = statement(ctx, g, g.cL, i, ops, sym); out.L.push(out.rows[key].mobs); }
    }
    if (g.showR) {
      out.eR = euler(ctx, 'R', g.cR);
      out.R.push(out.eR.mobs);
      for (const [key, i, ops, sym] of spec.R || []) { out.rows[key] = statement(ctx, g, g.cR, i, ops, sym); out.R.push(out.rows[key].mobs); }
    }
    return out;
  }
  // bring a built pair on stage at once (the diagrams' circles drawn, the statements faded in)
  async function showPair(ctx, st, o = {}) {
    const circles = [st.eL, st.eR].filter(Boolean);
    const rest = live([st.L, st.R]).filter((m) => !circles.some((e) => e.mobs.includes(m)));
    hide(rest);
    const dim = (mobs, on) => (on ? Transform(live(mobs), { opacity: 0.3 }, { runTime: 0.6 }) : null);
    await ctx.play(AnimGroup([...circles.map((e) => e.show()), FadeIn(rest, { runTime: 0.7 })]));
    if (!o.quiet) await ctx.play(dim(st.R, st.g.dimR), dim(st.L, st.g.dimL));
    else { if (st.g.dimR) for (const m of live(st.R)) m.style.opacity = 0.3; if (st.g.dimL) for (const m of live(st.L)) m.style.opacity = 0.3; }
  }
  // a short white word under a diagram's rows
  const rowText = (ctx, g, c, i, s, o = {}) => Text(s, Object.assign({ at: rowMid(ctx, g, c, i), size: g.font, color: K.text, z: 30 }, o));
  // an arrow in the HUD from one screen point to another
  function arrow(from, to, color = K.text) {
    const a = Math.atan2(to[1] - from[1], to[0] - from[0]), h = 9;
    const head = [[to[0] - h * Math.cos(a - 0.45), to[1] - h * Math.sin(a - 0.45)], to, [to[0] - h * Math.cos(a + 0.45), to[1] - h * Math.sin(a + 0.45)]];
    return [Line(from, to, { space: 'hud', stroke: color, width: 2, z: 32 }), Poly(head, { space: 'hud', stroke: color, width: 2, z: 32 })];
  }

  // ---------------------------------------------------------------- statements in the HUD
  // where each phrase of an if-then line sits, measured the way the line lays itself out
  function spans(spec, order, size) {
    const m = (t) => W.measure(String(t).replace(/\*/g, ''), { size }).w;
    const space = size * 0.28;
    const x1 = m('If') + space, w1 = m(spec[order[0]]);
    const x2 = x1 + w1 + m(', then') + space, w2 = m(spec[order[1]]);
    return [{ x: x1, w: w1 }, { x: x2, w: w2 }];
  }
  const curve = (p, q, bend) => {
    const pts = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, u = 1 - t;
      const c1 = [p[0], p[1] + bend], c2 = [q[0], q[1] - bend];
      pts.push([u * u * u * p[0] + 3 * u * u * t * c1[0] + 3 * u * t * t * c2[0] + t * t * t * q[0], u * u * u * p[1] + 3 * u * u * t * c1[1] + 3 * u * t * t * c2[1] + t * t * t * q[1]]);
    }
    return pts;
  };
  // a statement with its truth lamp: wide, the lamp sits at the right of the line; narrow too, when it fits
  function lamp(ctx, it, value, o = {}) {
    const b = it.bounds();
    const at = [b.x + b.w + 26 * ctx.uiScale, b.y + Math.min(b.h, px(ctx, o.size || 16) * 1.5) / 2];
    return LG.truth(ctx.scene, at, value, { space: 'hud', size: 14, label: o.label });
  }

  // a truth lamp just after the end of a statement
  const lampFor = (ctx, it, v) => {
    const b = it.bounds();
    return LG.truth(ctx.scene, [b.x + b.w + 26 * ctx.uiScale, b.y + px(ctx, 16) * 0.75], v, { space: 'hud', size: 14 });
  };
  // a line of HUD text whose words may be colored: "[#5cd0b3|a] → [#f0ac5f|b]"
  class Tinted extends Label {
    constructor(content, o) { super(content, Object.assign({}, o, { text: true })); }
    render(el) {
      el = el || this.el;
      el.innerHTML = '';
      const re = /\[(#[0-9a-fA-F]{3,6})\|([^\]]+)\]/g, s = String(this.content), segs = [];
      let last = 0, m;
      while ((m = re.exec(s))) { if (m.index > last) segs.push({ t: s.slice(last, m.index) }); segs.push({ t: m[2], color: m[1] }); last = re.lastIndex; }
      if (last < s.length) segs.push({ t: s.slice(last) });
      // only ordinary spaces are break points: a formula joined by no-break spaces stays on one line
      for (const seg of segs) for (const word of seg.t.split(/( +)/)) {
        if (!word) continue;
        const sp_ = document.createElement('span');
        sp_.textContent = word;
        if (seg.color) sp_.style.color = seg.color;
        el.appendChild(sp_);
      }
      this.leaves = null;
    }
  }
  const plainOf = (t) => t.replace(/\[#[0-9a-fA-F]+\|([^\]]+)\]/g, '$1');
  // numbered rows of tinted text in the middle of the free area
  async function rowList(ctx, items, o = {}) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 8 : 40) * ui, width = ctx.size.w - i.right - left - 8, indent = (n ? 28 : 40) * ui;
    const size = o.size || (n ? 17 : 21);
    const hs = items.map((t) => W.measure(plainOf(t), { size: size * ui, width: width - indent }).h);
    const gap = (n ? 18 : 16) * ui, total = hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let y = Math.max(i.top + 12 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = items.map((t, k) => {
      const r = [
        Text(`${k + 1}`, { space: 'hud', at: [left, y], valign: 'top', align: 'left', size: n ? 19 : 23, color: K.muted, z: 30 }),
        new Tinted(t, { space: 'hud', at: [left + indent, y], valign: 'top', align: 'left', width: width - indent, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
    return rows;
  }
  const A_ = `[${K.hyp}|a]`, B_ = `[${K.con}|b]`;
  // a formula that must not break across lines: its spaces become no-break spaces
  const nb = (t) => t.replace(/ /g, '\u00a0');

  // ---------------------------------------------------------------- the beats
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ================================================================== the tea party
  beat('tea-party', {
    learn: 'The mad tea party in Lewis Carroll’s Alice in Wonderland: the Hatter, the March Hare, Alice and a sleepy, mouse-like Dormouse.',
    teach: 'The tea party: four guests at one table.',
    ask: 'Who is at the table?',
    answer: 'The Hatter, the March Hare (a hare), the Dormouse (a small, sleepy, mouse-like animal) and Alice, at the mad tea party in Alice in Wonderland, by Lewis Carroll.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    await wipe(ctx);
    ctx.scene.frameNow(TEA(ctx), { pad: 14 });
    const tea = teaParts(ctx);
    S.tea = tea;
    await ctx.play(LaggedStart(tea.all.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.1 }));
    await ctx.play(LaggedStart(tea.names.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
  });

  beat('talk', {
    learn: 'Alice says meaning what you say is the same as saying what you mean. The Hatter says no, and answers with two sentences of his own.',
    teach: 'Alice’s claim and the Hatter’s reply.',
    ask: 'Why does the Hatter laugh at Alice?',
    answer: 'Swapping the two halves of a sentence can change what it says, and he gives an example.',
  }, async (ctx) => {
    ctx.say();
    const ins = ctx.insets, size = ctx.narrow ? 15 : 18, width = Math.min(ctx.size.w - ins.left - ins.right - 24, 760 * ctx.uiScale);
    const say1 = 'Alice: “I mean what I say, and that’s the same as saying what I mean.”';
    const say2 = 'The Hatter: “Not the same at all! By that rule, ‘I see what I eat’ would mean ‘I eat what I see’!”';
    const h1 = W.measure(say1, { size: px(ctx, size), width }).h, h2 = W.measure(say2, { size: px(ctx, size), width }).h;
    const cx = midX(ins, ctx.size.w), gap = 10 * ctx.uiScale;
    const top = ins.top + 12;
    const t1 = Text(say1, { space: 'hud', at: [cx, top], valign: 'top', width, size, z: 30 });
    const t2 = Text(say2, { space: 'hud', at: [cx, top + h1 + gap], valign: 'top', width, size, z: 30 });
    await ctx.play(ctx.frame(TEA(ctx), { pad: 14, insets: { top: Math.ceil(h1 + h2 + gap + 22) }, runTime: 0.8 }));
    await ctx.play(Write(t1));
    await ctx.wait(0.3);
    await ctx.play(Write(t2));
  });

  beat('same-guess', {
    learn: 'Is the Hatter right? Do these two say the same thing? Tap a box below, then the arrow at right (it says “check” once you pick).',
    teach: 'Tap “same” or “different” below.',
    ask: 'Do the two sentences say the same thing?',
    answer: 'No. Everything I eat I see, but I don’t eat everything I see.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w), size = ctx.narrow ? 20 : 26;
    const s1 = 'I see what I eat', s2 = 'I eat what I see';
    const top = ins.top + 16;
    let pos1, pos2;
    if (ctx.narrow) { pos1 = [cx, top]; pos2 = [cx, top + px(ctx, size) * 1.7]; }
    else { const dx = Math.min(ctx.size.w * 0.24, 260 * ui); pos1 = [cx - dx, top]; pos2 = [cx + dx, top]; }
    const a = Text(s1, { space: 'hud', at: pos1, valign: 'top', size, z: 30 }), b = Text(s2, { space: 'hud', at: pos2, valign: 'top', size, z: 30 });
    const topH = Math.ceil(16 + (ctx.narrow ? px(ctx, size) * 3.4 : px(ctx, size) * 1.6) + 8);
    const w = W.options(ctx.scene, [{ id: 'same', text: 'They say the same thing.' }, { id: 'different', text: 'They say different things.' }], { size: ctx.narrow ? 15 : 17 });
    S.pair = { a, b };
    const region = [0, 0, 10, 3.6];
    await ctx.play(ctx.frame(region, { pad: 14, insets: { top: topH, bottom: w.inset().bottom }, runTime: 0.8 }));
    await ctx.play(LaggedStart([Write(a), Write(b)], { lagRatio: 0.4 }));
    await ctx.play(w.show());
    await ctx.ask(w, { default: 'same' });
    ctx.say('They’re different. You see everything you eat, but you don’t eat everything you see, like the teapot.', 'Different statements.');
    await ctx.play(w.reveal('different'));
    // the teapot (seen, never eaten) draws under the sentences
    ctx.scene.frameNow(region, { pad: 14, insets: { top: topH, bottom: w.inset().bottom } });
    const big = ctx.narrow ? 70 : 90, thin = { stroke: K.text, width: 2, z: 5 };
    const p2 = [5, 1.5];
    const pot = new Glyph(GLY.teapot, { at: p2, size: big, style: thin, z: 5 });
    const lab = (s, p) => { const q = sp(ctx, p); return Text(s, { space: 'hud', at: [q[0], q[1] + px(ctx, big) * 0.5 + 12], size: ctx.narrow ? 15 : 17, color: K.truth, z: 30 }); };
    const l2 = lab('seen, never eaten', p2);
    await ctx.play(LaggedStart([Create(pot, { runTime: 1.0 }), Write(l2)], { lagRatio: 0.35 }));
  });

  // ================================================================== the Dormouse's pair and the converse
  beat('dormouse-says', {
    learn: 'The Dormouse, talking in his sleep, adds two sentences of his own: “I breathe when I sleep” and “I sleep when I breathe”.',
    teach: 'The Dormouse’s pair.',
    ask: 'What did the Dormouse swap?',
    answer: 'The words “sleep” and “breathe” trade places around “when”.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w);
    const size = ctx.narrow ? 19 : 26, sz = px(ctx, size);
    const width = Math.min(ctx.size.w - ins.left - ins.right - (ctx.narrow ? 6 : 24), 760 * ui);
    const gapArc = 58 * ui, h = sz * 1.5;
    const total = 2 * h + gapArc + (ctx.narrow ? 40 * ui : 0);
    const free = ctx.size.h - ins.bottom - ins.top;
    const y0 = ins.top + Math.max(46 * ui, (free - total) / 2 - 8);
    const y1 = y0, y2 = y0 + h + gapArc;
    const mk = (y) => LG.ifThen(ctx.scene, Object.assign({ form: 'plain', text: '{b} when {a}.' }, SPEC), { at: [cx, y], size, width });
    const who = Text('The Dormouse, talking in his sleep:', { space: 'hud', at: [cx, y0 - 34 * ui], size: ctx.narrow ? 15 : 18, color: K.muted, z: 30 });
    await ctx.play(Write(who));
    const l1 = mk(y1), l2 = mk(y2);
    await ctx.play(l1.show());
    await ctx.play(l2.converse()); // written on while still unmounted: it shows the swapped sentence at once
    S.dorm = { l1, l2, h, who, cx };
  });

  beat('dormouse', {
    learn: '“When” works like “if”: the part after “when” goes after “if”. So “I breathe when I sleep” becomes “If I sleep, then I breathe”.',
    teach: 'The pair, rewritten as if-thens.',
    ask: 'How do you rewrite “I breathe when I sleep” as an if-then?',
    answer: '“If I sleep, then I breathe.” The part after “when” is the hypothesis, just as the part after “if” is.',
  }, async (ctx) => {
    ctx.say();
    const { l1, l2, who } = S.dorm;
    await ctx.play(FadeOut(who, { runTime: 0.5 }));
    pin(l1, ['.']); pin(l2, ['.']);
    await ctx.play(l1.toForm('if-then'), l2.toForm('if-then'));
  });

  beat('swap', {
    learn: 'Follow the colors: the hypothesis and the conclusion trade places. “I sleep” moves from after “if” to after “then”.',
    teach: 'The two halves trade places.',
    ask: 'What changed between the two statements?',
    answer: 'The hypothesis and conclusion traded places: “I sleep” was the hypothesis and is now the conclusion.',
  }, async (ctx) => {
    ctx.say();
    const { l1, l2, h } = S.dorm, sz = h / 1.5;
    // the two halves trade places: a teal arc and a gold arc between the lines
    const b1 = l1.bounds(), b2 = l2.bounds();
    const s1 = spans(SPEC, ['a', 'b'], sz), s2 = spans(SPEC, ['b', 'a'], sz);
    const from = (s, b) => [b.x + s.x + s.w / 2, b.y + h * 0.78];
    const arcA = Poly(curve(from(s1[0], b1), [b2.x + s2[1].x + s2[1].w / 2, b2.y - 3], 22), { space: 'hud', stroke: K.hyp, width: 2.5, z: 32 });
    const arcB = Poly(curve(from(s1[1], b1), [b2.x + s2[0].x + s2[0].w / 2, b2.y - 3], 22), { space: 'hud', stroke: K.con, width: 2.5, z: 32 });
    await ctx.play(LaggedStart([Create(arcA, { runTime: 0.9 }), Create(arcB, { runTime: 0.9 })], { lagRatio: 0.3 }));
    await ctx.play(Indicate([l2.phrase('a'), l2.phrase('b')], { runTime: 0.9, scale: 1.15 }));
  });

  beat('converse', {
    learn: 'Swapping the hypothesis and the conclusion of an if-then makes its *converse*. The second sentence is the converse of the first.',
    teach: 'Swapped halves: the converse.',
    ask: 'What is the converse of an if-then?',
    answer: 'The if-then you get by swapping its hypothesis and conclusion. The converse of a → b is b → a.',
  }, async (ctx) => {
    ctx.say();
    const { l2, h, cx } = S.dorm, ui = ctx.uiScale;
    const b2 = l2.bounds();
    const word = ctx.narrow ? Text('converse', { space: 'hud', at: [cx, b2.y + b2.h + 18 * ui], size: 20, z: 30 })
      : Text('converse', { space: 'hud', at: [b2.x + b2.w + 22 * ui, b2.y + h / 2], align: 'left', size: 22, z: 30 });
    await ctx.play(Write(word));
  });

  // ================================================================== is the converse true?
  beat('lamps', {
    learn: 'Now let “I” mean you, not the Dormouse. The original, on top, is true for you: asleep, you still breathe. Its white dot says “true”.',
    teach: 'The original is true for you.',
    ask: 'Is “if I sleep, then I breathe” true?',
    answer: 'Yes, for an ordinary person: anyone asleep is still breathing.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w);
    const size = ctx.narrow ? 16 : 22, sz = px(ctx, size), width = ctx.size.w - ins.left - ins.right - 20;
    const mk = (y, left) => LG.ifThen(ctx.scene, Object.assign({ form: 'if-then' }, SPEC), { at: [left, y], size, width, align: 'left' });
    // measure the block first so it sits in the middle: statements at the left, lamps in a column at the right
    const probe = mk(0, 0), wLine = probe.bounds().w;
    const blockW = wLine + 26 * ui + 14 + (ctx.narrow ? 42 : 56) * ui;
    const left = cx - blockW / 2, y0 = ins.top + 14, pitch = sz * 1.5 + 12 * ui;
    const A = mk(y0, left), B = mk(y0 + pitch, left);
    const lampX = left + wLine + 26 * ui;
    const mkLamp = (y, v) => LG.truth(ctx.scene, [lampX, y + sz * 0.75], v, { space: 'hud', size: 14 });
    const lampA = mkLamp(y0, true), lampB = mkLamp(y0 + pitch, null);
    settle(ctx, B.converse());
    S.A = A; S.B = B; S.lampB = lampB;
    S.blockH = Math.ceil(14 + pitch + sz * 1.5 + 8);
    hide([B.mobs]);
    await ctx.play(A.show());
    await ctx.play(FadeIn(lampA, { runTime: 0.6 }));
    await ctx.play(Indicate(lampA, { runTime: 0.8, scale: 1.4 }));
  });

  beat('lamps-converse', {
    learn: 'Under it, its converse. The dashed ring means “not decided yet”: we will find out whether it is true for you.',
    teach: 'The converse: not decided yet.',
    ask: 'What does the dashed ring mean?',
    answer: 'The converse has not been decided yet: true or false is still open.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeIn(S.B.mobs, { runTime: 0.8 }), FadeIn(S.lampB, { runTime: 0.8 }));
    await ctx.play(Indicate(S.lampB, { runTime: 0.8, scale: 1.4 }));
  });

  beat('converse-guess', {
    learn: 'For you, right now, is the converse “if I breathe, then I sleep” true? Tap a box, then the arrow at right (it says “check”).',
    teach: 'Tap “true” or “false” below.',
    ask: 'Is “If I breathe, then I sleep” true for you, right now?',
    answer: 'No, not for an ordinary person: anyone breathing while awake breaks it.',
  }, async (ctx) => {
    ctx.say();
    const w = W.options(ctx.scene, [{ id: 'true', text: 'The converse is true for you.' }, { id: 'false', text: 'The converse is false for you.' }], { size: ctx.narrow ? 15 : 17 });
    S.w = w;
    await ctx.play(w.show());
    await ctx.ask(w, { default: 'true' });
    ctx.say('False for you. You’re breathing right now, and you’re awake. A true statement can have a false converse.', 'The converse fails.');
    await ctx.play(w.reveal('false'), S.lampB.set(false));
    await ctx.play(Indicate(S.lampB, { runTime: 0.8, scale: 1.4 }));
  });

  beat('you-now', {
    learn: 'The original as circles: small “I sleep” inside big “I breathe”. You, now, are the dot in the big circle, outside the small: awake.',
    teach: 'You, now: in the gold ring.',
    ask: 'Where do you stand in the diagram right now?',
    answer: 'Inside “I breathe” and outside “I sleep” (the gold ring). That one point breaks the converse.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.w.hide());
    // the diagram: sleep inside breathe, and you, right now, in the breathe ring but outside sleep
    const eu = euler(ctx, 'L', [0, 0]);
    S.eu1 = eu;
    const region = ctx.narrow ? [-4.6, -3.7, 4.6, 4.2] : [-4.4, -3.6, 4.4, 4.2];
    ctx.scene.frameNow(region, { pad: 8, insets: { top: S.blockH } });
    await ctx.play(eu.show());
    const start = eu.anchor('out'), end = [R * 0.57, -R * 0.07];
    const dot = new Dot(start, { r: 6, z: 50 });
    const you = Text('you, now', { at: () => dot.p, dy: 20, size: ctx.narrow ? 14 : 16, z: 51 });
    ctx.scene.add(dot, you);
    await ctx.play(FadeIn([dot, you], { runTime: 0.5 }));
    await ctx.play(MoveAlong(dot, [start, end], { runTime: 1.6 }));
  });

  beat('two-pictures', {
    learn: 'Now the converse as circles: “I breathe” is its hypothesis, so it gets the small circle, inside the “I sleep” circle.',
    teach: 'The statement and its converse, drawn.',
    ask: 'How do the two diagrams differ?',
    answer: 'The circles swap places: whichever phrase is the hypothesis is the inner circle.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const st = buildPair(ctx, 'pair', { L: [['A', 0, []]], R: [['C', 0, ['converse']]] });
    S.st = st;
    hide(live([st.L, st.R]).filter((m) => ![st.eL, st.eR].some((e) => e.mobs.includes(m))));
    await ctx.play(st.eL.show());
    await ctx.play(FadeIn(st.rows.A.mobs, { runTime: 0.8 }));
    await ctx.play(st.eR.show());
    await ctx.play(FadeIn(st.rows.C.mobs, { runTime: 0.8 }));
  });

  beat('which-real', {
    learn: 'The first picture is true to life for you. The second draws a claim that is false for you: a false claim can still be drawn.',
    teach: 'Which picture matches real life?',
    ask: 'Which of the two pictures matches real life for you?',
    answer: 'The first one: breathing is the big circle and sleep is inside it. The second picture draws the false converse.',
  }, async (ctx) => {
    ctx.say();
    const st = S.st, g = st.g;
    const t1 = rowText(ctx, g, g.cL, 1, 'true for you'), t2 = rowText(ctx, g, g.cR, 1, 'false for you');
    ctx.scene.add(t1, t2);
    await ctx.play(ShowPassingFlash(st.eL.circle('b'), { color: K.text, runTime: 1.2, strokeWidth: 5 }));
    await ctx.play(Write(t1));
    await ctx.play(ShowPassingFlash(st.eR.circle('a'), { color: K.text, runTime: 1.2, strokeWidth: 5 }));
    await ctx.play(Write(t2));
  });

  // ================================================================== the contrapositive
  beat('outside', {
    learn: 'Back to the first picture. Where could someone who isn’t breathing be? Tap a spot in the gray box, then the arrow (check).',
    teach: 'Tap a spot in the gray box.',
    ask: 'Where in this picture could someone who is not breathing be?',
    answer: 'Only outside both circles, so that person is not asleep either.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    // on a phone the big circle's name moves from its top to its upper left, so it sits inside the box drawn below
    const st = buildPair(ctx, 'left', { L: [['A', 0, []]], R: [['C', 0, ['converse']]], outerAngle: 122 });
    S.st = st;
    await showPair(ctx, st);
    const g = st.g, c = g.cL;
    const line = rowText(ctx, g, c, 1, 'Say I am not breathing.');
    // the whole box is the picture: a spot outside both circles counts, so the box is drawn before the tap.
    // It is drawn exactly where the tappable area and the blue shading end (LG.BOX), at every size
    const cs = ctx.scene.cam.toScreen(c), kx = LG.BOX[0] * R * ctx.scene.cam.s, ky = LG.BOX[1] * R * ctx.scene.cam.s;
    const ty = cs[1] - ky;
    const frame = Poly([[cs[0] - kx, ty], [cs[0] + kx, ty], [cs[0] + kx, cs[1] + ky], [cs[0] - kx, cs[1] + ky], [cs[0] - kx, ty]], { space: 'hud', stroke: K.muted, width: 1.5, z: 4 });
    ctx.scene.add(line, frame);
    await ctx.play(Create(frame, { runTime: 0.8 }), Write(line));
    const w = st.eL.regionChoice();
    await ctx.ask(w, { default: 'a' });
    const pick = w.draft;
    // the last line, "not breathing → not sleeping", writes on under the picture, so the caption stops before it
    ctx.say(pick === 'out' ? 'Right: outside both circles. A non-breather is outside “I breathe”, so outside “I sleep” too.'
      : pick === 'a' ? 'Not the small circle: sleepers breathe. The spot is outside “I breathe”, so outside “I sleep” too.'
        : 'Not the big circle: that is where people breathe. The spot is outside it, and so outside the small one too.', 'Outside the big circle, outside the small.');
    await ctx.play(w.reveal('out'));
    const it = new Dot([g.cL[0] - R * 1.15, g.cL[1] - R * 0.8], { r: 6, z: 50 });
    const itLab = Text('me', { at: () => it.p, dx: 10, dy: -10, align: 'left', size: ctx.narrow ? 14 : 16, z: 51 });
    ctx.scene.add(it, itLab);
    await ctx.play(FadeIn([it, itLab], { runTime: 0.6 }));
    const res = rowText(ctx, g, c, 2, 'not breathing → not sleeping');
    ctx.scene.add(res);
    await ctx.play(Write(res));
  });

  beat('deny', {
    learn: 'To *deny* a phrase is to say its opposite, here by adding “not”: “I sleep” becomes “I do not sleep”.',
    teach: 'Deny a phrase: add “not”.',
    ask: 'What is the denial of “I breathe”?',
    answer: '“I do not breathe.”',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w);
    const gap = 22 * ui, head = (ctx.narrow ? 15 : 17);
    const colW = Math.min((ctx.size.w - ins.left - ins.right) / 2, 300 * ui), xs = [cx - colW / 2, cx + colW / 2];
    let size = ctx.narrow ? 19 : 28;
    while (size > 12 && W.measure('I do not breathe', { size: px(ctx, size) }).w > colW - 28 * ui) size -= 0.5;
    const h = px(ctx, size) * 1.5;
    const free = ctx.size.h - ins.bottom - ins.top, total = px(ctx, head) * 2 + 2 * h + gap;
    const y0 = ins.top + Math.max(10, (free - total) / 2);
    const heads = ['phrase', 'denied'].map((t, k) => Text(t, { space: 'hud', at: [xs[k], y0], valign: 'top', size: head, color: K.muted, z: 30 }));
    const yr = (k) => y0 + px(ctx, head) * 2 + k * (h + gap);
    const mk = (k, x, y) => LG.ifThen(ctx.scene, Object.assign({}, SPEC, { form: 'plain', text: `{${k}}` }), { at: [x, y], size });
    const rows = ['a', 'b'].map((k, j) => [mk(k, xs[0], yr(j)), mk(k, xs[1], yr(j))]);
    await ctx.play(FadeIn(heads, { runTime: 0.5 }));
    await ctx.play(...rows.map((r) => r[0].show()));
    await ctx.play(...rows.map((r) => r[1].show()));
    await ctx.wait(0.3);
    await ctx.play(rows[0][1].inverse());
    await ctx.play(rows[1][1].inverse());
  });

  beat('contrapositive', {
    learn: 'Take the original, swap its halves, then deny both. Out comes the sentence we just found. It is called the *contrapositive*.',
    teach: 'Swap, then deny both: the contrapositive.',
    ask: 'How is the contrapositive formed?',
    answer: 'Swap the hypothesis and the conclusion, then deny both. The contrapositive of a → b is not b → not a.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const st = buildPair(ctx, 'left', { L: [['A', 0, []], ['B', 1, []]], R: [['C', 0, ['converse']]], lamps: true });
    S.st = st;
    hide(st.rows.B.mobs);
    await showPair(ctx, st);
    const g = st.g, c = g.cL, B = st.rows.B;
    await ctx.play(Write(B.mobs[0]), AnimGroup(B.mobs.slice(1).map((m) => FadeIn(m, { runTime: 0.4 }))));
    await ctx.wait(0.4);
    await ctx.play(B.converse());
    await ctx.wait(0.3);
    await ctx.play(B.inverse());
    const tag = rowText(ctx, g, c, 2, 'contrapositive');
    ctx.scene.add(tag);
    await ctx.play(Write(tag));
  });

  beat('equivalent', {
    learn: 'Both sentences say the same thing about this one picture: the small circle sits inside the big one. So one picture shows both.',
    teach: 'One picture shows both sentences.',
    ask: 'What do the statement and its contrapositive say about the circles?',
    answer: 'The same thing: the “I sleep” circle sits inside the “I breathe” circle.',
  }, async (ctx) => {
    ctx.say();
    const st = S.st;
    await ctx.play(ShowPassingFlash(st.eL.circle('b'), { color: K.text, runTime: 1.2, strokeWidth: 5 }), ShowPassingFlash(st.eL.circle('a'), { color: K.text, runTime: 1.2, strokeWidth: 5 }));
  });

  // ================================================================== move the picture: the two lamps never split
  // where the small circle may go: its center stays far enough inside the box that the whole circle does
  const SMALL = 0.48; // the inner circle's radius, in units of R (the 'nested' layout)
  const sleepBox = (c) => [c[0] - (1.45 - SMALL) * R, c[1] - (1.2 - SMALL) * R, c[0] + (1.45 - SMALL) * R, c[1] + (1.2 - SMALL) * R];
  const HOME = [-0.28, -0.18]; // the inner circle's center in the 'nested' layout, in units of R
  beat('any-picture', {
    learn: 'Move the small “I sleep” circle by its white dot. Can you make one sentence true and the other false?',
    teach: 'Drag the white dot on the “I sleep” circle.',
    ask: 'Can you move the small circle so that one sentence is true and the other false?',
    answer: 'No. Inside the big circle both are true; poked out, someone sleeps without breathing, and that breaks both at once.',
  }, async (ctx) => {
    ctx.say();
    const st = S.st, g = st.g, eu = st.eL, ui = ctx.uiScale, c = g.cL;
    const A = st.rows.A, B = st.rows.B;
    // a truth lamp after each sentence, in one column
    const right = Math.min(Math.max(A.bounds().x + A.bounds().w, B.bounds().x + B.bounds().w) + (ctx.narrow ? 14 : 24) * ui, ctx.size.w - 12);
    const mkLamp = (it) => { const b = it.bounds(); return LG.truth(ctx.scene, [right, b.y + px(ctx, g.font) * 0.75], true, { space: 'hud', size: 14, label: !ctx.narrow }); };
    const lamps = [mkLamp(A), mkLamp(B)];
    // the gray dot: someone asleep and not breathing, in the part of the small circle that pokes out, with its name beside it
    // on a phone the name keeps one small size in both modes (teaching mode's larger type leaves it no free spot)
    const WR = 6, witSize = ctx.narrow ? 11.5 / ui : 14;
    const wit = new Dot([c[0], c[1]], { r: WR, style: { fill: K.muted, stroke: 'none' }, z: 45 });
    // the name: one line on a laptop, two short lines on a phone, placed by placeWit wherever it crosses nothing
    const witLines = ctx.narrow ? ['asleep,', 'not breathing'] : ['asleep, not breathing'];
    const lh = witSize * ui * 1.35, witW = Math.max(...witLines.map((t) => W.measure(t, { size: witSize * ui }).w)), witH = lh * witLines.length;
    let witBox = [0, 0];
    const witLab = witLines.map((t, k) => Text(t, { space: 'hud', at: () => [witBox[0], witBox[1] - witH / 2 + lh * (k + 0.5)], size: witSize, color: K.muted, z: 46 }));
    // a thin gray line from the name to the dot, for when the nearest free spot is a little way off
    const lead = Line([0, 0], [0, 0], { space: 'hud', stroke: K.muted, width: 1, z: 44 });
    // For each spot the dot may take (the roomiest first), try spots for the name around it (16 directions, near to farther)
    // and keep the dot and name that best stay off the big circle, the small circle's outline, the circles' names, the Back
    // and Continue arrows, the statements below and the screen's edges, with a short line between them that misses the handle
    const placeWit = (u, spots) => {
      const s_ = ctx.scene.cam.s, o = sp(ctx, c), m = sp(ctx, [c[0] + u[0] * R, c[1] + u[1] * R]);
      const small = [m, SMALL * R * s_];
      const rowsTop = sp(ctx, rowTop(g, c, 0))[1] - 6;
      const base = ctx.scene.labels.getBoundingClientRect();
      const rel = (r) => [r.left - base.left - 6, r.top - base.top - 6, r.right - base.left + 6, r.bottom - base.top + 6];
      const avoid = ['a', 'b'].map((id) => rel(eu.label(id).el.getBoundingClientRect()));
      for (const sel of ['#back svg', '#next svg']) { const e = document.querySelector(sel); if (e) avoid.push(rel(e.getBoundingClientRect())); }
      const crosses = (box, [p, r]) => {
        const nx = Math.min(Math.max(p[0], box[0]), box[2]), ny = Math.min(Math.max(p[1], box[1]), box[3]);
        const near = Math.hypot(nx - p[0], ny - p[1]);
        const far = Math.max(...[[box[0], box[1]], [box[2], box[1]], [box[0], box[3]], [box[2], box[3]]].map((v) => Math.hypot(v[0] - p[0], v[1] - p[1])));
        return near < r + 4 && far > r - 4;
      };
      const meets = (A, B) => A[0] < B[2] && B[0] < A[2] && A[1] < B[3] && B[1] < A[3];
      let best = null;
      for (const spot of spots) {
        const q = sp(ctx, [c[0] + R * spot.p[0], c[1] + R * spot.p[1]]);
        for (const gap of [8, 20, 36, 56, 80, 110, 140]) for (let k = 0; k < 16; k++) {
          const ang = k * Math.PI / 8, ex = Math.cos(ang), ey = Math.sin(ang);
          const reach = WR + gap + witW / 2 * Math.abs(ex) + witH / 2 * Math.abs(ey);
          const ctr = [q[0] + ex * reach, q[1] + ey * reach];
          const box = [ctr[0] - witW / 2, ctr[1] - witH / 2, ctr[0] + witW / 2, ctr[1] + witH / 2];
          let bad = 0;
          // the side insets hold only the Back and Continue arrows (avoided above), so the name may use the screen's whole width
          if (box[0] < 8 || box[2] > ctx.size.w - 8 || box[1] < ctx.insets.top + 4 || box[3] > rowsTop) bad += 100;
          // never on the big ("I breathe") circle: the person it names is not breathing
          if (Math.hypot(Math.min(Math.max(o[0], box[0]), box[2]) - o[0], Math.min(Math.max(o[1], box[1]), box[3]) - o[1]) < R * s_ + 4) bad += 20;
          if (crosses(box, small)) bad += 10;
          for (const a_ of avoid) if (meets(box, a_)) bad += 10;
          // the line to a farther name must not run over the white handle at the small circle's center, or over a name
          if (gap > 20) {
            const nx = Math.min(Math.max(q[0], box[0]), box[2]) - q[0], ny = Math.min(Math.max(q[1], box[1]), box[3]) - q[1];
            const t = Math.max(0, Math.min(1, ((m[0] - q[0]) * nx + (m[1] - q[1]) * ny) / (nx * nx + ny * ny || 1)));
            if (Math.hypot(q[0] + t * nx - m[0], q[1] + t * ny - m[1]) < 14) bad += 10;
            for (let i = 1; i < 10; i++) { const x = q[0] + nx * i / 10, y = q[1] + ny * i / 10; if (avoid.some((a_) => x > a_[0] && x < a_[2] && y > a_[1] && y < a_[3])) { bad += 5; break; } }
          }
          // prefer a near name, and a roomy spot for the dot
          const score = bad + gap / 25 - spot.room * R * s_ / 20;
          if (!best || score < best.score) best = { score, ctr, box, gap, q, spot };
        }
      }
      wit.p = [c[0] + R * best.spot.p[0], c[1] + R * best.spot.p[1]];
      const q = best.q;
      witBox = best.ctr;
      // the line runs from the dot's edge to the nearest point of the name's box, only when the name is not right beside the dot
      const b = best.box, nx = Math.min(Math.max(q[0], b[0]), b[2]), ny = Math.min(Math.max(q[1], b[1]), b[3]);
      const d = Math.hypot(nx - q[0], ny - q[1]);
      lead.pts = best.gap > 20 && d > WR + 4 ? [[q[0] + (nx - q[0]) / d * (WR + 2), q[1] + (ny - q[1]) / d * (WR + 2)], [nx - (nx - q[0]) / d * 3, ny - (ny - q[1]) / d * 3]] : [q, q];
    };
    const witAll = [wit, lead, ...witLab];
    for (const m of witAll) m.style.opacity = 0;
    ctx.scene.add(...witAll);
    const home = [c[0] + HOME[0] * R, c[1] + HOME[1] * R];
    const L = (S.live = { lamps, witAll, inside: true, home, eu });
    hide(lamps);
    await ctx.play(LaggedStart(lamps.map((m) => FadeIn(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    const w = W.dragPoint(ctx.scene, home.slice(), { bounds: sleepBox(c), label: 'The white dot on the small I sleep circle: drag it to move the circle' });
    w.mobs[2].el.setAttribute('data-drag', 'sleep');
    S.drag = w;
    let seen = false, told = false;
    w.on((q) => {
      const u = [(q[0] - c[0]) / R, (q[1] - c[1]) / R], d = Math.hypot(u[0], u[1]);
      settle(ctx, eu.morph({ b: { c: [0, 0], r: 1 }, a: { c: u, r: SMALL } }));
      const inside = d + SMALL <= 1.001;
      if (inside !== L.inside) { L.inside = inside; for (const m of lamps) settle(ctx, m.set(inside)); }
      // the gray dot goes to the spot of the part poking out that is farthest from both outlines and from the white handle
      // (at the small circle's center); it shows only once that spot has room around it, i.e. the part poking out is about
      // 3 dot radii wide
      const spots = [];
      if (!inside) {
        // the handle's ring, in units of R: 20 px, or less on a small picture (a phone held sideways with its browser bar), where
        // the small circle is too narrow to fit the gray dot between 20 px and its edge; never inside the ring's 14 px
        const s_ = ctx.scene.cam.s, handle = Math.min(20, 0.4 * SMALL * R * s_) / s_ / R;
        for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) {
          const p = [u[0] + SMALL * (i / 8 - 1), u[1] + SMALL * (j / 8 - 1)];
          const room = Math.min(Math.hypot(p[0], p[1]) - 1, SMALL - Math.hypot(p[0] - u[0], p[1] - u[1]), Math.hypot(p[0] - u[0], p[1] - u[1]) - handle);
          if (room * R * s_ >= 1.4 * WR) spots.push({ p, room });
        }
        spots.sort((x, y) => y.room - x.room);
      }
      const wide = spots.length > 0;
      if (wide) {
        placeWit(u, spots.filter((x, i) => i < 8 || i % 3 === 0).slice(0, 30));
        for (const m of witAll) m.style.opacity = 1;
        seen = true;
      } else for (const m of witAll) m.style.opacity = 0;
      if (seen && !told) {
        told = true;
        try { ctx.say('Poked out, the gray dot is someone asleep but not breathing. That breaks both sentences: both turn false together.', 'Both sentences turn false together.'); } catch (e) { /* the beat changed */ }
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (!ctx.rebuilding) await ctx.play(Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 }));
    if (ctx.rebuilding) { w.lock(); return; }
    await ctx.explore({ done: () => seen, progress: () => (seen ? 1 : 0) });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  beat('equivalent-name', {
    learn: 'Wherever the circle goes, the two sentences agree: both true or both false. Two statements like that are *logically equivalent*.',
    teach: 'They always agree: logically equivalent.',
    ask: 'Can a statement be true while its contrapositive is false?',
    answer: 'No. They draw the same picture, so they are both true or both false. If someone slept without breathing, both would be false together.',
  }, async (ctx) => {
    ctx.say();
    const st = S.st, g = st.g, L = S.live;
    // the small circle goes back inside the big one, true to life again
    if (S.drag) await ctx.play(FadeOut(S.drag.mobs, { runTime: 0.4 }));
    if (!L.inside) {
      L.inside = true;
      await ctx.play(AnimGroup([L.eu.morph('nested'), FadeOut(L.witAll, { runTime: 0.4 }), ...L.lamps.map((m) => m.set(true))]));
    } else await ctx.play(L.eu.morph('nested'));
    const eq = rowText(ctx, g, g.cL, 3, 'logically equivalent');
    ctx.scene.add(eq);
    await ctx.play(Write(eq));
  });

  beat('one-more', {
    learn: 'Swap the halves: the converse. Swap and deny: the contrapositive. What do we get if we only deny, and don’t swap?',
    teach: 'What if we only deny both halves?',
    ask: 'Swap gave the converse; swap and deny gave the contrapositive. What move is left to try?',
    answer: 'Deny both halves without swapping them. The next step does it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.st.rows.A.mobs, { runTime: 1.0, scale: 1.08 }));
    await ctx.wait(1.2);
  });

  // ================================================================== the inverse
  beat('inverse', {
    learn: 'Now deny both halves of the original but don’t swap them: “if I do not sleep, then I do not breathe”. This is the *inverse*.',
    teach: 'Deny both, no swap: the inverse.',
    ask: 'How is the inverse formed?',
    answer: 'Deny both the hypothesis and the conclusion, without swapping. The inverse of a → b is not a → not b.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const st = buildPair(ctx, 'right', { L: [['A', 0, []]], R: [['C', 0, ['converse']], ['E', 1, []]] });
    S.st = st;
    const g = st.g, E_ = st.rows.E;
    hide(E_.mobs);
    await showPair(ctx, st);
    // a fresh copy of the original: it slides under the converse's picture, then both halves are denied
    if (!ctx.narrow) {
      const from = rowTop(g, g.cL, 0), to = E_.at.slice();
      E_.at[0] = from[0]; E_.at[1] = from[1];
      await ctx.play(FadeIn(E_.mobs, { runTime: 0.5 }));
      await ctx.play(Track((a) => { E_.at[0] = lerp(from[0], to[0], a); E_.at[1] = lerp(from[1], to[1], a); }, { runTime: 1.3 }));
    } else await ctx.play(FadeIn(E_.mobs, { runTime: 0.7 }));
    await ctx.wait(0.3);
    await ctx.play(E_.inverse());
    const tag = rowText(ctx, g, g.cR, 2, 'inverse');
    ctx.scene.add(tag);
    await ctx.play(Write(tag));
  });

  beat('inverse-fits', {
    learn: 'The inverse matches the second picture: outside the “I sleep” circle means outside the “I breathe” circle too.',
    teach: 'The inverse matches the second picture.',
    ask: 'Which picture does the inverse match?',
    answer: 'The converse’s (breathe inside sleep): only there does outside “I sleep” force outside “I breathe”.',
  }, async (ctx) => {
    ctx.say();
    const st = S.st;
    await ctx.play(ShowPassingFlash(st.eR.circle('a'), { color: K.text, runTime: 1.2, strokeWidth: 5 }));
  });

  beat('inverse-equiv', {
    learn: 'So the converse and the inverse are logically equivalent: for you both are false. Someone awake and breathing breaks both.',
    teach: 'Converse and inverse: logically equivalent.',
    ask: 'What is true of the converse and the inverse together?',
    answer: 'They are logically equivalent: both true or both false. For an ordinary person both are false.',
  }, async (ctx) => {
    ctx.say();
    const st = S.st, g = st.g;
    const eq = rowText(ctx, g, g.cR, 3, 'logically equivalent');
    ctx.scene.add(eq);
    await ctx.play(Write(eq));
  });

  // ================================================================== four statements, two pictures
  beat('letters', {
    learn: 'Shorten as in the last lesson: “I sleep” is $a$, “I breathe” is $b$, and the arrow means “if … then”. So the original is $a \\to b$.',
    teach: 'In letters: I sleep is a, I breathe is b.',
    ask: 'Write the contrapositive of a → b in letters.',
    answer: 'not b → not a.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const st = buildPair(ctx, 'pair', { L: [['A', 0, []], ['B', 1, ['contrapositive']]], R: [['C', 0, ['converse']], ['E', 1, ['inverse']]] });
    S.st = st;
    // the four statements are shown in words first, then shrink to letters
    await showPair(ctx, st, { quiet: true });
    await ctx.wait(0.6);
    const rows = [st.rows.A, st.rows.B, st.rows.C, st.rows.E];
    for (const r of rows) pin(r, ['If', '.']);
    await ctx.play(AnimGroup(rows.map((r) => r.toSymbols())));
    for (const r of rows) lowerFirst(r);
    // each row's name, in gray at its left. Its left edge must stay clear of the Back arrow at the screen's left edge:
    // when a name would reach it, all four rows slide right together by what that name needs
    const ui = ctx.uiScale, nameSize = ctx.narrow ? 12 : 15, gapPx = 14 * ui;
    const named = [['original', st.rows.A], ['contrapositive', st.rows.B], ['converse', st.rows.C], ['inverse', st.rows.E]];
    const clear = ctx.insets.left + 34 * ui;
    const need = Math.max(0, ...named.map(([t, r]) => clear - (r.bounds().x - gapPx - W.measure(t, { size: nameSize * ui }).w)));
    if (need > 0.5) {
      const dx = need / ctx.scene.cam.s, from = rows.map((r) => r.at[0]);
      await ctx.play(Track((a) => rows.forEach((r, k) => { r.at[0] = from[k] + dx * a; }), { runTime: 0.5 }));
    }
    const names = named.map(([t, r]) => {
      const b = r.bounds();
      return Text(t, { space: 'hud', at: [b.x - gapPx, b.y + b.h * 0.42], align: 'right', size: nameSize, color: K.muted, z: 30 });
    });
    await ctx.play(LaggedStart(names.map((m) => Write(m, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  beat('four', {
    learn: 'Four statements, two diagrams. A statement and its contrapositive share one. The converse and the inverse share the other.',
    teach: 'Four statements, two diagrams.',
    ask: 'Which statement always has the same truth as a → b?',
    answer: 'Its contrapositive, not b → not a.',
  }, async (ctx) => {
    ctx.say();
    const st = S.st, g = st.g;
    // a bracket around each pair of statements, with the words under it
    const brackets = [], words = [];
    const mk = (c, r1, r2) => {
      const b1 = r1.bounds(), b2 = r2.bounds();
      const x = Math.max(b1.x + b1.w, b2.x + b2.w) + 12 * ctx.uiScale, y0 = b1.y + 2, y1 = b2.y + b2.h - 2, t = 6 * ctx.uiScale;
      brackets.push(Poly([[x - t, y0], [x, y0], [x, y1], [x - t, y1]], { space: 'hud', stroke: K.text, width: 2, z: 32 }));
      words.push(rowText(ctx, g, c, 2, 'logically equivalent'));
    };
    mk(g.cL, st.rows.A, st.rows.B); mk(g.cR, st.rows.C, st.rows.E);
    ctx.scene.add(...words);
    await ctx.play(LaggedStart([...brackets.map((b) => Create(b, { runTime: 0.7 })), ...words.map((w) => Write(w))], { lagRatio: 0.25 }));
  });

  // ================================================================== the Dormouse's own circles
  beat('confess', {
    learn: 'The Dormouse is not like you. He is always asleep, so for him the converse is true: whenever he breathes, he is asleep.',
    teach: 'The Dormouse’s own circles.',
    ask: 'Why is “if I breathe, I sleep” true for the Dormouse?',
    answer: 'He sleeps all the time, so whenever he breathes he is asleep.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx);
    const st = buildPair(ctx, 'right', { L: [['A', 0, []]], R: [['C', 0, ['converse']]] });
    S.st = st;
    await showPair(ctx, st);
    const g = st.g;
    // the Dormouse snores beside his diagram. A phone has no room beside it, so there he sleeps, smaller, at the left of the
    // two free rows under the statement (the next step writes in the first row under it), his z's rising in those rows
    const big = ctx.narrow ? 50 : 104, thin = { stroke: K.text, width: 2, z: 5 };
    const at = ctx.narrow ? [g.cR[0] - 2.6, rowMid(ctx, g, g.cR, 3)[1] + 0.25] : [0.2, 1.6];
    const sleeper = new Glyph(GLY.dormouse, { at, size: big, style: thin, z: 5 });
    ctx.scene.add(sleeper);
    await ctx.play(Create(sleeper, { runTime: 1.1 }));
    // the z's rise up and to the right, away from the circle; on a phone they drift more to the right than up
    const zAt = (i) => (ctx.narrow ? [at[0] + 0.75 + 0.55 * i, at[1] + 0.1 + 0.25 * i] : [at[0] + 0.55 + i * 0.32, at[1] + 0.35 + i * 0.5]);
    const zs = [0, 1, 2].map((i) => Text('z', { at: zAt(i), size: (ctx.narrow ? 12 : 14) + i * 4, color: K.muted, z: 30 }));
    ctx.scene.add(...zs);
    hide(zs);
    const drift = ctx.narrow ? [0.25, 0.2] : [0.25, 0.5];
    await ctx.play(LaggedStart(zs.map((m) => AnimGroup([FadeIn(m, { runTime: 0.8, to: 1 }), Shift(m, drift, { runTime: 1.6 })])), { lagRatio: 0.45 }));
    // for him, sleeping and breathing are the same moments: the two circles slide together
    await ctx.play(st.eR.morph({ a: { c: [0, 0], r: 0.93 }, b: { c: [0, 0], r: 1 } }));
    // one circle now: one label for both
    await ctx.play(FadeOut([st.eR.label('a'), st.eR.label('b')], { runTime: 0.4 }));
    const lsize = ctx.narrow ? 15 : 18, top = sp(ctx, [g.cR[0], g.cR[1] + R]);
    const both = LG.ifThen(ctx.scene, Object.assign({}, SPEC, { form: 'plain', text: '{a} and {b} together' }), { at: [top[0], top[1] - px(ctx, lsize) * 1.5 - 8], size: lsize, width: 300 * ctx.uiScale });
    await ctx.play(both.show());
  });

  beat('not-promised', {
    learn: 'So a converse can be true. But here it is true because of a fact about the Dormouse, not because the original promised it.',
    teach: 'True for him, but never promised.',
    ask: 'Does a true statement guarantee a true converse?',
    answer: 'No. The converse may be true or false; it has to be checked on its own. For the Dormouse it is true because of a fact about him.',
  }, async (ctx) => {
    ctx.say();
    const st = S.st, g = st.g;
    const note = rowText(ctx, g, g.cR, 1, 'true for him, not promised');
    ctx.scene.add(note);
    await ctx.play(Indicate(st.rows.C.mobs, { runTime: 0.9, scale: 1.08 }));
    await ctx.play(Write(note));
  });

  // ================================================================== naming the three, in letters
  // the four statements as KaTeX rows: a gray name at the left, the formula starting at one left edge, so a row that is
  // rewritten never re-centers; each new row is made by moving the letters of a row above (TransformMatchingTex)
  const ta = `\\textcolor{${K.hyp}}{a}`, tb = `\\textcolor{${K.con}}{b}`;
  const RTEX = [`${ta} \\to ${tb}`, `${tb} \\to ${ta}`, `\\text{not } ${ta} \\to \\text{not } ${tb}`, `\\text{not } ${tb} \\to \\text{not } ${ta}`];
  const RNAME = ['original', 'converse', 'inverse', 'contrapositive'];
  function recipeLayout(ctx) {
    const ins = ctx.insets, ui = ctx.uiScale, n = ctx.narrow;
    const size = n ? 22 : 28, nameSize = n ? 15 : 18, gap = (n ? 16 : 26) * ui;
    const nameW = W.measure('contrapositive', { size: nameSize * ui }).w, fW = W.measure('not b → not a', { size: size * ui }).w * 1.1;
    const cx = midX(ins, ctx.size.w), x = cx - (nameW + gap + fW) / 2 + nameW + gap;
    const pitch = px(ctx, size) * 2.0, free = ctx.size.h - ins.top - ins.bottom;
    const y0 = ins.top + Math.max(12 * ui, (free - pitch * 4) / 2) + pitch / 2;
    return { x, gap, size, nameSize, y: (k) => y0 + k * pitch };
  }
  const recipeRow = (ctx, L, k) => new Label(RTEX[k], { space: 'hud', at: [L.x, L.y(k)], align: 'left', size: L.size, color: K.text, z: 30 });
  const recipeName = (ctx, L, k) => Text(RNAME[k], { space: 'hud', at: [L.x - L.gap, L.y(k)], align: 'right', size: L.nameSize, color: K.muted, z: 30 });
  // row k appears: its name writes on, then a copy of row `src` (on screen, untouched) turns into it
  async function deriveRow(ctx, k, src, extra = []) {
    const R_ = S.rec, L = R_.L;
    const name = recipeName(ctx, L, k), row = recipeRow(ctx, L, k), copy = recipeRow(ctx, L, src);
    R_.names[k] = name; R_.rows[k] = row;
    ctx.scene.add(name);
    await ctx.play(Write(name, { runTime: 0.6 }));
    ctx.scene.add(copy);
    await ctx.play(TransformMatchingTex(copy, row, { runTime: 1.4, extra: extra.map((j) => R_.rows[j]) }));
  }

  beat('recipes', {
    learn: 'Each move again, in letters. Swap the halves of $a \\to b$ and you get its converse, $b \\to a$: watch $a$ and $b$ trade places.',
    teach: 'The converse: swap the halves.',
    ask: 'What is the converse of a → b?',
    answer: 'b → a: the hypothesis and the conclusion trade places.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const L = recipeLayout(ctx);
    S.rec = { L, rows: [], names: [] };
    const name0 = recipeName(ctx, L, 0), row0 = recipeRow(ctx, L, 0);
    S.rec.names[0] = name0; S.rec.rows[0] = row0;
    ctx.scene.add(name0, row0);
    hide([name0, row0]);
    await ctx.play(AnimGroup([FadeIn(name0, { runTime: 0.6 }), FadeIn(row0, { runTime: 0.8 })]));
    await ctx.wait(0.3);
    await deriveRow(ctx, 1, 0);
  });

  beat('recipes-inverse', {
    learn: 'Deny both halves of $a \\to b$ without swapping: a “not” goes in front of each letter. That is the inverse.',
    teach: 'The inverse in letters: deny both halves.',
    ask: 'What is the inverse of a → b?',
    answer: 'not a → not b: both halves get a “not”, and nothing is swapped.',
  }, async (ctx) => {
    ctx.say();
    await deriveRow(ctx, 2, 0);
  });

  beat('recipes-contra', {
    learn: 'Do both moves: take the converse and deny both halves. That is the contrapositive, the one logically equivalent to $a \\to b$.',
    teach: 'The contrapositive: swap and deny.',
    ask: 'Which of the three is logically equivalent to the original?',
    answer: 'The contrapositive, not b → not a. The converse and the inverse may be false when the original is true.',
  }, async (ctx) => {
    ctx.say();
    // the converse's letters move down, and the two "not"s fly in from the inverse
    await deriveRow(ctx, 3, 1, [2]);
    const R_ = S.rec;
    await ctx.play(Indicate([R_.rows[0], R_.rows[3]], { runTime: 1.0, scale: 1.12 }));
  });

  // ================================================================== your turn: a fever
  beat('fever', {
    learn: '°F means *degrees Fahrenheit*. A fever starts at 100.4 °F, so this is true. The thermometer reads 103 °F, above 102.',
    teach: 'A true if-then about fevers.',
    ask: 'Is the statement true? Why?',
    answer: 'Yes. A fever starts at 100.4 °F, so any temperature above 102 °F is a fever.',
  }, async (ctx) => {
    // the temperature on the thermometer is teal like the hypothesis, the word fever gold like the conclusion
    ctx.tint([['103 °F', K.hyp], ['101 °F', K.hyp], ['fever', K.con]]);
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w);
    const spec = { a: 'your temperature is more than 102 °F', b: 'you have a fever', colors: { a: K.hyp, b: K.con }, form: 'if-then' };
    // on a phone the statement is above the arrows' height, so it may use the whole screen width
    const width = ctx.narrow ? ctx.size.w - 16 : Math.min(ctx.size.w - ins.left - ins.right - 150 * ui, 640 * ui);
    const sx = ctx.narrow ? ctx.size.w / 2 : cx;
    // the largest font at which "If ..., then" stays on one line
    let size = ctx.narrow ? 15 : 19;
    while (size > 11 && W.measure('If your temperature is more than 102 °F, then', { size: size * ctx.uiScale }).w > width) size -= 0.5;
    const it = LG.ifThen(ctx.scene, spec, { at: [sx - (ctx.narrow ? 0 : 36 * ui), ins.top + 12], size, width });
    const b = it.bounds();
    // the lamp sits at the end of the statement's last line
    const lastW = W.measure('you have a fever.', { size: px(ctx, size) }).w;
    const lampAt = ctx.narrow ? [sx + lastW / 2 + 26 * ui, b.y + b.h - px(ctx, size) * 0.75] : [b.x + b.w + 30 * ui, b.y + px(ctx, size) * 0.75];
    const lamp0 = LG.truth(ctx.scene, lampAt, true, { space: 'hud', size: 14 });
    const topH = Math.ceil(12 + b.h + 12 * ui);
    const w = W.options(ctx.scene, [
      { id: 'f1', text: '1. If you have a fever, your temperature is more than 102 °F.' },
      { id: 'f2', text: '2. If your temperature is not more than 102 °F, you have no fever.' },
      { id: 'f3', text: '3. If you have no fever, your temperature is not more than 102 °F.' },
    ], { size: ctx.narrow ? 13 : 16, markWrong: true, layout: 'column', maxBox: ctx.narrow ? 262 : 640 });
    const region = [0, 0, 10, 3.0];
    ctx.scene.frameNow(region, { pad: 8, insets: { top: topH, bottom: w.inset().bottom } });
    await ctx.play(it.show());
    await ctx.play(FadeIn(lamp0, { runTime: 0.6 }));
    // a sideways thermometer: the mercury (teal, the temperature) stands at 103 °F
    const X = (t) => 2.6 + (t - 100) * 1.5, Y = 1.5;
    const thin = { stroke: K.text, width: 2, z: 5 };
    const tube = Poly([[1.41, Y - 0.3], [9.4, Y - 0.3], [9.4, Y + 0.3], [1.41, Y + 0.3]], thin);
    const bulb = new Arc([0.95, Y], 0.55, 33, 327, Object.assign({ n: 48 }, thin));
    const ticks = [100, 101, 102, 103, 104].map((t) => Line([X(t), Y - 0.3], [X(t), Y - (t === 102 ? 0.62 : 0.46)], { stroke: t === 102 ? K.text : K.muted, width: t === 102 ? 3 : 1.6, z: 5 }));
    await ctx.play(LaggedStart([Create(bulb, { runTime: 0.8 }), Create(tube, { runTime: 1.0 }), ...ticks.map((m) => Create(m, { runTime: 0.4 }))], { lagRatio: 0.2 }));
    const tickLab = [100, 102, 104].map((t) => { const q = sp(ctx, [X(t), Y - 0.62]); return Text(String(t), { space: 'hud', at: [q[0], q[1] + 12], size: 14, color: t === 102 ? K.text : K.muted, z: 30 }); });
    const mercury = Line([1.0, Y], [X(103), Y], { stroke: K.hyp, width: 9, z: 6, cap: 'butt' });
    const readout = Text('103 °F', { at: [X(103), Y + 0.75], size: ctx.narrow ? 15 : 18, color: K.hyp, z: 30 });
    await ctx.play(Create(mercury, { runTime: 0.8 }), LaggedStart(tickLab.map((m) => Write(m)), { lagRatio: 0.3 }), Write(readout));
    S.fever = { w, X, Y, mercury, readout };
  });

  beat('your-turn', {
    learn: 'Your turn. Which of the three numbered boxes must also be true? Tap one, then the arrow at right (check).',
    teach: 'Tap the numbered box that must be true.',
    ask: 'Which statement must be true?',
    answer: 'Box 3, the contrapositive. A 101 °F fever breaks both the converse (box 1) and the inverse (box 2).',
  }, async (ctx) => {
    ctx.say();
    const { w, X, Y, mercury, readout } = S.fever, ui = ctx.uiScale;
    await ctx.play(w.show());
    await ctx.ask(w, { default: 'f2' });
    const pick = w.draft;
    const tail = { f3: 'Right: box 3, the contrapositive. No fever means you can’t be above 102 °F. Boxes 1 and 2 fail: 101 °F is still a fever.',
      f2: 'Box 2 is the inverse. It sounds natural, but 101 °F is still a fever and is not above 102 °F: the inverse can fail.',
      f1: 'Box 1 is the converse. A fever of 101 °F breaks it: you can have a fever without being above 102 °F. The converse can fail.' }[pick];
    ctx.say(tail, 'The contrapositive is true.');
    await ctx.play(w.reveal('f3'));
    // the temperature drops to 101 °F: still a fever, so the converse and the inverse both fail
    await ctx.play(Track((a) => {
      const t = lerp(103, 101, a);
      mercury.pts = [[1.0, Y], [X(t), Y]];
      readout.at = [X(t), Y + 0.75];
      readout.setContent(`${t.toFixed(0)} °F`);
    }, { runTime: 1.6 }));
    readout.setContent('101 °F');
    const q = sp(ctx, [X(101), Y + 0.75]);
    const fever = Text('fever', { space: 'hud', at: [q[0] + (ctx.narrow ? 52 : 62) * ui, q[1]], size: ctx.narrow ? 15 : 18, color: K.con, z: 30 });
    ctx.scene.add(fever);
    await ctx.play(Write(fever));
    const lampFor = (id, v) => {
      const r = w.rect(id);
      const at = [r.x + r.w + (ctx.narrow ? 38 : 46) * ui, r.y + r.h / 2];
      const lampMob = LG.truth(ctx.scene, at, v, { space: 'hud', size: 14, label: !ctx.narrow });
      // on a phone the word goes under the dot, so the hollow lamps are not read as part of the cross
      if (!ctx.narrow) return [lampMob];
      const word = Text(v ? 'true' : 'false', { space: 'hud', at: [at[0], at[1] + 20 * ui], size: 12, color: K.muted, z: 30 });
      ctx.scene.add(word);
      return [lampMob, word];
    };
    const lamps = [lampFor('f1', false), lampFor('f2', false), lampFor('f3', true)];
    await ctx.play(LaggedStart(lamps.map((l) => FadeIn(l, { runTime: 0.6 })), { lagRatio: 0.3 }));
  });

  // ================================================================== back at the table
  beat('resolve', {
    learn: 'Back at the table. Like “when”, “what I eat” gives the hypothesis: “I see what I eat” becomes “If I eat it, I see it”.',
    teach: 'The Hatter’s sentence as an if-then.',
    ask: 'How do you rewrite “I see what I eat” as an if-then?',
    answer: '“If I eat it, I see it.” The part about what I eat is the hypothesis, as with “when”.',
  }, async (ctx) => {
    // each phrase keeps its color when the halves swap: eating and saying teal, seeing and meaning gold
    ctx.tint([['103 °F', null], ['101 °F', null], ['fever', null], ['I eat it', K.hyp], ['I see it', K.con], ['I say it', K.hyp], ['I mean it', K.con]]);
    ctx.say();
    await wipe(ctx);
    const ins = ctx.insets, ui = ctx.uiScale, cx = midX(ins, ctx.size.w), W_ = ctx.size.w - ins.left - ins.right;
    const size = ctx.narrow ? 16 : 19, sz = px(ctx, size), pitch = sz * 1.55;
    const pairs = [
      [{ a: 'I eat it', b: 'I see it' }, { a: 'I see it', b: 'I eat it' }],
      [{ a: 'I say it', b: 'I mean it' }, { a: 'I mean it', b: 'I say it' }],
    ];
    const spec = (s, colors = { a: K.hyp, b: K.con }) => Object.assign({ form: 'plain', text: 'If {a}, {b}.', colors }, s);
    const blockH = pitch * 3;
    const cols = ctx.narrow ? [cx, cx] : [cx - W_ * 0.25, cx + W_ * 0.25];
    const y0 = ins.top + 12;
    const yb = (k) => (ctx.narrow ? y0 + k * (blockH + 8 * ui) : y0);
    const width = ctx.narrow ? W_ - 14 : W_ * 0.47;
    const blocks = pairs.map(([o, c], k) => {
      const l1 = LG.ifThen(ctx.scene, spec(o), { at: [cols[k], yb(k)], size, width });
      const l2 = LG.ifThen(ctx.scene, spec(c, { a: K.con, b: K.hyp }), { at: [cols[k], yb(k) + pitch * 2], size, width });
      const word = Text('converse', { space: 'hud', at: [cols[k], yb(k) + pitch * 1.45], size: ctx.narrow ? 15 : 17, color: K.text, z: 30 });
      return { l1, l2, word };
    });
    S.blocks = blocks;
    const topH = Math.ceil(ctx.narrow ? 12 + 2 * blockH + 16 * ui : 12 + blockH + 6);
    ctx.scene.frameNow(TEA(ctx), { pad: 12, insets: { top: topH } });
    const tea = teaParts(ctx);
    await ctx.play(LaggedStart(tea.all.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.06 }));
    const bl = blocks[0];
    await ctx.play(bl.l1.show());
    S.lampH = lampFor(ctx, bl.l1, true);
    await ctx.play(FadeIn(S.lampH, { runTime: 0.6 }));
  });

  beat('resolve-converse', {
    learn: 'The Hatter’s other sentence swaps the halves, so it is the converse. It is false: you don’t eat everything you see.',
    teach: 'His other sentence: the converse.',
    ask: 'How are the Hatter’s two if-thens related?',
    answer: 'They are converses. The first is true; the second is false, so the two do not say the same thing.',
  }, async (ctx) => {
    ctx.say();
    const bl = S.blocks[0];
    await ctx.play(Write(bl.word));
    await ctx.play(bl.l2.show());
    const lp = lampFor(ctx, bl.l2, false);
    await ctx.play(FadeIn(lp, { runTime: 0.6 }));
  });

  beat('alice-pair', {
    learn: 'Alice’s pair is the same kind: “I mean what I say” is “If I say it, I mean it”. Its converse is “If I mean it, I say it”.',
    teach: 'Alice’s pair: converses too.',
    ask: 'How are “I mean what I say” and “I say what I mean” related?',
    answer: 'They are converses: if I say it, I mean it / if I mean it, I say it.',
  }, async (ctx) => {
    ctx.say();
    const bl = S.blocks[1];
    await ctx.play(bl.l1.show());
    await ctx.play(Write(bl.word));
    await ctx.play(bl.l2.show());
  });

  beat('alice-differ', {
    learn: 'A person keeping a secret means something but never says it. So “If I mean it, I say it” can be false: the Hatter is right.',
    teach: 'Alice’s converse can be false.',
    ask: 'Why do Alice’s two sentences differ?',
    answer: 'A person who keeps a secret means it but does not say it, so “if I mean it, I say it” is false. The Hatter is right.',
  }, async (ctx) => {
    ctx.say();
    const bl = S.blocks[1];
    const lp = lampFor(ctx, bl.l2, false);
    await ctx.play(FadeIn(lp, { runTime: 0.6 }));
    await ctx.play(Indicate(lp, { runTime: 0.8, scale: 1.4 }));
  });

  // ================================================================== what to keep
  beat('takeaway', {
    learn: 'What to keep: the three statements made from an if-then, and which one is logically equivalent to it.',
    teach: 'What to keep from this lesson.',
    ask: 'If a statement is true, which of its converse, inverse and contrapositive must be true?',
    answer: 'Only the contrapositive, which is logically equivalent to the original. The converse and the inverse may be false.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    await rowList(ctx, [
      `The converse of ${nb(`${A_} → ${B_}`)} is ${nb(`${B_} → ${A_}`)}: swap the halves. It can be false even when ${nb(`${A_} → ${B_}`)} is true.`,
      `The inverse is ${nb(`not ${A_} → not ${B_}`)}: deny both halves. It can be false too.`,
      `The contrapositive is ${nb(`not ${B_} → not ${A_}`)}: swap and deny. It is logically equivalent to ${nb(`${A_} → ${B_}`)}: both true, or both false.`,
      `Logically equivalent statements draw the same diagram: ${nb(`${A_} → ${B_}`)} goes with its contrapositive, and the converse with the inverse. Each pair is both true or both false.`,
    ], { size: ctx.narrow ? 16 : 20 });
  });

  // ================================================================== the next lesson
  beat('teaser', {
    learn: 'Next: definitions. Someone shouts “Duck!”. One friend crouches; another looks up for a bird. Why two reactions to one word?',
    teach: 'Next: Definitions.',
    ask: 'Why might one word get two different reactions?',
    answer: 'It has two meanings. A definition ties a word to one.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const big = ctx.narrow ? 70 : 110, thin = { stroke: K.text, width: 2.2, z: 5 };
    ctx.scene.frameNow(ctx.narrow ? [0, 0, 14, 6] : [0, 0, 14, 4.6], { pad: 14 });
    const GY = 0.7; // the ground; each glyph is placed by its feet (they sit at 88 of the 100-box)
    const g = (d, x, y, s = big) => new Glyph(d, { at: [x, y], size: s, dy: -0.38 * s, style: thin, z: 5 });
    const shouter = g(GLY.shout, 2.2, GY), ducker = g(GLY.crouch, 6.6, GY), looker = g(GLY.lookUp, 10.8, GY), bird = new Glyph(GLY.bird, { at: ctx.narrow ? [13.0, GY + 4.0] : [12.6, 3.8], size: big * 0.5, style: thin, z: 5 });
    const ground = Line([0.4, GY], [13.6, GY], { stroke: K.muted, width: 1.6, z: 3 });
    await ctx.play(LaggedStart([Create(ground, { runTime: 0.8 }), Create(shouter, { runTime: 1.0 }), Create(ducker, { runTime: 1.0 }), Create(looker, { runTime: 1.0 }), Create(bird, { runTime: 0.8 })], { lagRatio: 0.3 }));
    // just right of the shouter's mouth (the glyph's head is at (46, 22) of its 100-box)
    const f = sp(ctx, [2.2, GY]), q = [f[0] + 0.18 * big + 8, f[1] - 0.66 * big];
    const shout = Text('Duck!', { space: 'hud', at: q, align: 'left', size: ctx.narrow ? 22 : 30, z: 30 });
    await ctx.play(Write(shout));
  });

  // the captions take the colors of the sentences and circles: "I sleep" teal, "I breathe" gold, and in formulas the letters
  // a teal and b gold; plain-word "a" is the article, so the letters are tinted inside TeX only. A denied phrase ("I do not
  // sleep") stays untinted: on screen its "not" is white, and a caption cannot color the phrase around a white word
  const TINT = [['I sleep', K.hyp, 'text'], ['I breathe', K.con, 'text'], ['a', K.hyp, 'tex'], ['b', K.con, 'tex']];
  root.LESSON = { title: 'Equivalent Statements', beats, tint: TINT };
})(window);
