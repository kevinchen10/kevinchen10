// "Properties of Inequality": the opening quote, then 34 beats, written for someone meeting the topic for the first time:
// every object is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (bar) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by letter, for the whole lesson: a gold, b pink, c periwinkle, d lavender; the learner's guess yellow, the truth
// blue; green and red only mean right and wrong. The captions use the same colors (LESSON.tint): a letter a, b, c or d
// written $a$ takes its color, and so does each angle named by its arcs; points and rays are white on screen and in words.
(function (root) {
  const { Label, Text, Line, PathMob, Create, Write, FadeIn, FadeOut, Transform, TransformMatchingTex, LaggedStart, AnimGroup, Indicate, ShowPassingFlash, Anim } = E;
  const FIG = root.FIG, K = FIG.K, ORD = root.ORD;
  const { tc, A, B, C, D } = FIG;
  const lerp = FIG.lerp;
  const TINT = [
    ['a', K.a, 'tex'], ['b', K.b, 'tex'], ['c', K.c, 'tex'], ['d', K.d, 'tex'],
    ['\\angle APB', K.a], ['\\measuredangle APB', K.a], ['\\angle BPC', K.b], ['\\measuredangle BPC', K.b],
    ['\\angle APC', K.c], ['\\measuredangle APC', K.c],
  ];
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const live = (...ms) => ms.flat(Infinity).filter(hasKid);
  const merge = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const stageW = (ctx) => ctx.size.w - ctx.insets.left - ctx.insets.right - 16;
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;

  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  async function fadeAway(ctx, mobs, runTime = 0.6) {
    const list = live(mobs);
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }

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

  // ---- rows of text at the top of the stage. lines: [[item, ...], ...]; item { tex | text, color, size, key }.
  // A line that is too wide for the stage puts each of its items on a line of its own; an item marked `split` (an
  // "If ..., then ..." rule) breaks after its comma; an item still too wide shrinks. A split item's two lines share its key.
  const lineH = (ctx) => Math.round((ctx.narrow ? 30 : 36) * ctx.uiScale);
  function rowsPlan(ctx, lines, o = {}) {
    const ui = ctx.uiScale, base = o.size || (ctx.narrow ? 18 : 23), gap = 30 * ui, maxW = stageW(ctx);
    const phys = [];
    const SPLIT = ',\\text{ then }';
    // one item on a line of its own: a split item that is too wide breaks after its comma, anything else too wide shrinks
    const alone = (it) => {
      const size = it.size || base;
      if (it.split && it.tex && it.tex.includes(SPLIT) && W.measure(it.tex, { tex: true, size: size * ui }).w > maxW) {
        const k = it.tex.indexOf(SPLIT);
        for (const part of [it.tex.slice(0, k + 1), '\\text{then }' + it.tex.slice(k + SPLIT.length)]) {
          let w = W.measure(part, { tex: true, size: size * ui }).w, sz = size;
          if (w > maxW) { sz = size * maxW / w; w = maxW; }
          phys.push({ items: [{ it: Object.assign({}, it, { tex: part }), w, size: sz }], total: w });
        }
        return;
      }
      let w = W.measure(it.tex || it.text, { tex: !!it.tex, size: size * ui }).w, sz = size;
      if (w > maxW) { sz = size * maxW / w; w = maxW; }
      phys.push({ items: [{ it, w, size: sz }], total: w });
    };
    for (const line of lines) {
      if (line.length === 1) { alone(line[0]); continue; }
      const ms = line.map((it) => {
        let size = it.size || base;
        let w = W.measure(it.tex || it.text, { tex: !!it.tex, size: size * ui }).w;
        if (w > maxW) { size = size * maxW / w; w = maxW; }
        return { it, w, size };
      });
      const total = ms.reduce((s, m) => s + m.w, 0) + gap * (ms.length - 1);
      if (total <= maxW) phys.push({ items: ms, total });
      else for (const it of line) alone(it);
    }
    return { phys, gap, height: phys.length * lineH(ctx) + 8 };
  }
  const rowsTop = (ctx) => ctx.insets.top + 4;
  function rowsMake(ctx, plan, yTop = rowsTop(ctx)) {
    const lh = lineH(ctx), cx = centerX(ctx), out = [];
    plan.phys.forEach((pl, k) => {
      let x = cx - pl.total / 2;
      const y = yTop + (k + 0.5) * lh;
      for (const m of pl.items) {
        const at = [x + m.w / 2, y];
        x += m.w + plan.gap;
        const op = { space: 'hud', at, size: m.size, color: m.it.color || K.text, z: 30 };
        const mob = m.it.tex ? new Label(m.it.tex, op) : Text(m.it.text, op);
        mob.key = m.it.key; mob.w = m.w;
        out.push(mob);
      }
    });
    out.by = (key) => { const f = out.filter((m) => m.key === key); return f.length > 1 ? f : f[0]; };
    return out;
  }
  // ---- a line of words with $math$ in it, like a caption: each word a span, each $...$ run KaTeX that never breaks
  function richFill(el, s) {
    el.innerHTML = '';
    for (const part of String(s).split(/(\$[^$]+\$)/)) {
      if (!part) continue;
      if (part[0] === '$' && part.length > 1 && part[part.length - 1] === '$') {
        const sp = document.createElement('span');
        sp.style.whiteSpace = 'nowrap';
        try { katex.render(part.slice(1, -1), sp, { throwOnError: false, output: 'html' }); } catch (e) { sp.textContent = part; }
        el.appendChild(sp);
      } else {
        for (const wd of part.split(/(\s+)/)) { if (!wd) continue; const sp = document.createElement('span'); sp.textContent = wd; el.appendChild(sp); }
      }
    }
  }
  function Rich(s, o) {
    const m = Text(s, o);
    m.render = function (el) { el = el || this.el; richFill(el, this.content); this.leaves = null; };
    return m;
  }
  function richMeasure(s, sizePx, width) {
    const el = document.createElement('div');
    el.className = 'lbl text';
    el.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;line-height:1.25;font-size:${sizePx}px;width:${width}px;white-space:normal;text-align:left;`;
    richFill(el, s);
    (document.getElementById('labels') || document.body).appendChild(el);
    const r = el.getBoundingClientRect();
    el.remove();
    return { w: Math.ceil(r.width), h: Math.ceil(r.height) };
  }
  const writeRows = (ms, lag = 0.5) => LaggedStart(ms.map((m) => Write(m, { runTime: 0.9 })), { lagRatio: lag });

  // ================================================================== the bar picture
  const BAR_Y1 = 7.3;
  const barSpec = (ctx, ins, o = {}) => { const [x0, y0, x1] = ORD.box(ctx.narrow); return Object.assign({ x0, x1, y0, y1: BAR_Y1, topPx: 6, botPx: 6, ins }, o); };
  const hookRowsH = (ctx) => lineH(ctx) + 8;
  function buildBar(ctx) {
    const scene = FIG.barScene(ctx);
    const men = FIG.customers(ctx);
    S.bar = scene; S.men = men;
    return { scene, men };
  }
  const drawMen = (men, runTime = 0.9) => LaggedStart(men.map((p) => Create(p.body, { runTime })), { lagRatio: 0.35 });

  // ================================================================== 2. bar: the hook
  beat('bar', {
    learn: 'In a New Yorker cartoon, a bartender likes everything in order, even his customers: tallest at the left, each one shorter to the right.',
    teach: 'A bartender who likes order.',
    ask: 'What order does the bartender want?',
    answer: 'Tallest on the left, each man shorter than the one to his left.',
  }, async (ctx) => {
    reset();
    ctx.say();
    camNow(ctx, barSpec(ctx, { top: hookRowsH(ctx) }));
    const { scene, men } = buildBar(ctx);
    await ctx.play(FIG.drawBar(scene));
    await ctx.play(drawMen(men));
  });

  // ================================================================== 3. out-of-place: the guess
  const OOP_SAY = {
    k4: 'Yes, the little man. He is shorter than the man on his right, so the row goes up there instead of down.',
    k5: 'Close: the order breaks between him and the little man. The little man is the shortest of all, so he is the one who belongs at the right end.',
    k3: 'He is taller than both men on his right, so he is in order. The little man breaks it: he is shorter than the man on his right.',
    k1: 'That man is taller than everyone to his right, so he is in order. The little man breaks it: he is shorter than the man on his right.',
  };
  OOP_SAY.k2 = OOP_SAY.k1;
  const LM = ORD.LITTLE; // the little man's place in the row; c stands on his right, a on his left
  beat('out-of-place', {
    learn: 'But one man stands in the wrong place. Tap the customer who breaks the tallest-to-shortest order.',
    teach: 'Tap the customer who is in the wrong place.',
    ask: 'Which customer is out of place, and why?',
    answer: 'The little man (fourth from the left): he is shorter than the man on his right.',
  }, async (ctx) => {
    ctx.say();
    const men = S.men;
    await ctx.play(LaggedStart(men.map((p) => Indicate(p.body, { scale: 1.06, runTime: 0.5 })), { lagRatio: 0.5 }));
    const w = W.choice(ctx.scene, men.map((p, i) => ({ id: ORD.IDS[i], mob: p.body, hit: p.hit, label: `customer ${i + 1} from the left` })));
    S.oopChoice = w;
    const g = (S.oopPick = await ctx.ask(w, { default: 'k4' }));
    ctx.say(OOP_SAY[g], 'The little man is out of place.');
    // dashed lines from head to head: each one slopes down, except the one from the little man to his neighbor
    const dl = (S.slopes = men.slice(0, -1).map((p, i) => Line(p.head(), men[i + 1].head(), { stroke: K.text, width: 1.4, dash: '5 5', z: 14 })));
    await ctx.play(LaggedStart(dl.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(ShowPassingFlash(dl[LM], { color: K.text, strokeWidth: ctx.narrow ? 4 : 5, runTime: 0.9 }));
    const lm = men[LM].st;
    S.oopFrame = new PathMob([[lm.x - 0.95, -0.15], [lm.x + 0.95, -0.15], [lm.x + 0.95, lm.h + 0.2], [lm.x - 0.95, lm.h + 0.2]], { closed: true, stroke: K.truth, width: 2.5, z: 15, join: 'miter' });
    await ctx.play(Create(S.oopFrame, { runTime: 0.8 }));
    if (g === ORD.IDS[LM]) {
      S.oopMark = W.mark([lm.x + 0.95, lm.h + 0.2], true, { dx: 14 * ctx.uiScale, dy: -12 * ctx.uiScale });
      await ctx.play(FadeIn(S.oopMark, { runTime: 0.4 }));
    }
  });

  // ================================================================== 4. heights: a, b, c
  beat('heights', {
    learn: 'Call the heights of the little man and his two neighbors $a$, $b$ and $c$, left to right. Each letter stands for a number, like $x$ in an equation.',
    teach: 'Their heights: $a$, $b$ and $c$.',
    ask: 'What do $a$, $b$ and $c$ stand for?',
    answer: 'The heights of the man on the little man\'s left ($a$), the little man ($b$), and the man on his right ($c$).',
  }, async (ctx) => {
    ctx.say();
    const men = S.men;
    const dx = ctx.narrow ? 1.18 : 1.15;
    // the question is settled: the tapped customer's yellow outline goes back to white as the slopes and the frame fade
    const width = ctx.narrow ? 1.7 : 2;
    const back = men.slice(2).filter((p) => p.body.style.stroke !== K.text).map((p) => Transform(p.body, { stroke: K.text, width }, { runTime: 0.5 }));
    const live0 = live(S.slopes, S.oopFrame, S.oopMark);
    await ctx.play(AnimGroup([live0.length ? FadeOut(live0, { runTime: 0.5 }) : null, ...back]));
    if (ctx.narrow) {
      // on a phone the view zooms in on the three at the right: the first two customers would be cut at the edge, or
      // crowd the marks, so they fade out instead of staying half on screen
      await fadeAway(ctx, [men[0].body, men[1].body], 0.5);
      await ctx.play(cam(ctx, barSpec(ctx, { top: hookRowsH(ctx) }, { x0: -1.4, x1: 6.2 }), { runTime: 1 }));
    } else {
      await ctx.play(AnimGroup([0, 1].map((i) => Transform(men[i].body, { stroke: K.muted, width }, { runTime: 0.7 }))));
    }
    S.marks = [['a', K.a], ['b', K.b], ['c', K.c]].map(([l, col], i) => FIG.hmark(ctx, men[LM - 1 + i].st, l, col, dx));
    await ctx.play(LaggedStart(S.marks.map((m) => m.show()), { lagRatio: 0.6 }));
  });

  // ---- the row of three statements above the bar: a > b, b < c, and c > b (built from three pieces so it can turn around)
  function hookRow(ctx) {
    const items = [{ tex: `${A()}>${B()}`, key: 'ab' }, { tex: `${B()}<${C()}`, key: 'bc' }, { tex: `${C()}>${B()}`, key: 'cb' }];
    const plan = rowsPlan(ctx, [items]);
    // just above the picture, not at the far top of a tall phone screen
    const yPic = ctx.scene.cam.toScreen([0, BAR_Y1])[1];
    return rowsMake(ctx, plan, Math.max(rowsTop(ctx), yPic - plan.height));
  }

  // ================================================================== 5. greater
  beat('greater', {
    learn: '$a$ is greater than $b$. We write $a > b$: the symbol opens wide toward the bigger number and points at the smaller one.',
    teach: '$a > b$: $a$ is greater than $b$.',
    ask: 'How do you read $a > b$?',
    answer: '$a$ is greater than $b$.',
  }, async (ctx) => {
    ctx.say();
    const row = (S.hookRow = hookRow(ctx));
    await ctx.play(Write(row.by('ab'), { runTime: 0.9 }));
    await ctx.play(AnimGroup([Indicate(row.by('ab'), { scale: 1.25, runTime: 0.8 }), Indicate(S.marks[0].lab, { scale: 1.4, runTime: 0.8 }), Indicate(S.marks[1].lab, { scale: 1.4, runTime: 0.8 })]));
  });

  // ================================================================== 6. less
  beat('less', {
    learn: '$b$ is less than $c$, written $b < c$. It is the same symbol turned around, and it still points at the smaller number, $b$.',
    teach: '$b < c$: $b$ is less than $c$.',
    ask: 'How do you read $b < c$? Which number does the symbol point at?',
    answer: '$b$ is less than $c$; it points at $b$, the smaller.',
  }, async (ctx) => {
    ctx.say();
    const row = S.hookRow;
    await ctx.play(Write(row.by('bc'), { runTime: 0.9 }));
    await ctx.play(AnimGroup([Indicate(row.by('bc'), { scale: 1.25, runTime: 0.8 }), Indicate(S.marks[1].lab, { scale: 1.4, runTime: 0.8 })]));
  });

  // ================================================================== 7. both-ways: b < c is c > b
  beat('both-ways', {
    learn: '$b < c$ and $c > b$ say the same thing. $c > b$ names the taller man first: the order the bartender wants them to stand in.',
    teach: '$b < c$ is the same as $c > b$.',
    ask: 'Write $b < c$ another way.',
    answer: '$c > b$.',
  }, async (ctx) => {
    ctx.say();
    const row = S.hookRow, from = row.by('bc'), to = row.by('cb');
    // a copy of "b < c" turns end for end into "c > b": b and c trade places as the symbol flips
    const copy = new Label(`${B()}<${C()}`, { space: 'hud', at: from.at.slice(), size: from.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(TransformMatchingTex(copy, to, { key: [['<', '>']], runTime: 1.4 }));
    // the swap the bartender wants: c to the left of b
    const a3 = S.men[LM], a4 = S.men[LM + 1];
    const p0 = [a3.st.x, a3.st.h + 0.45], p1 = [a4.st.x, a4.st.h + 0.45], apex = Math.max(p0[1], p1[1]) + 1.1;
    const pts = Array.from({ length: 21 }, (_, i) => { const t = i / 20; return [lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t) + 4 * (apex - (p0[1] + p1[1]) / 2) * t * (1 - t)]; });
    const curve = new PathMob(pts, { stroke: K.text, width: 2, z: 16 });
    const h0 = W.chevron(p0, [p0[0] - pts[1][0], p0[1] - pts[1][1]], { stroke: K.text, width: 2, z: 16, len: 10 });
    const h1 = W.chevron(p1, [p1[0] - pts[19][0], p1[1] - pts[19][1]], { stroke: K.text, width: 2, z: 16, len: 10 });
    S.swap = [curve, h0, h1];
    await ctx.play(Create(curve, { runTime: 0.9 }));
    await ctx.play(AnimGroup([Create(h0, { runTime: 0.3 }), Create(h1, { runTime: 0.3 })]));
  });

  // ================================================================== 8. inequality: the word
  beat('inequality', {
    learn: 'Statements built with $>$ or $<$ are called *inequalities*. Equations follow the properties of equality; inequalities have rules of their own.',
    teach: 'Inequalities use $>$ or $<$.',
    ask: 'What is an inequality?',
    answer: 'A statement that one number is greater than (or less than) another, written with $>$ or $<$.',
  }, async (ctx) => {
    ctx.say();
    const row = S.hookRow, keep = new Set(row);
    await ctx.play(FadeOut(ctx.scene.mobs.filter((m) => !keep.has(m)), { runTime: 0.8 }));
    const ui = ctx.uiScale, cy = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2, gap = 52 * ui, cx = centerX(ctx);
    await ctx.play(AnimGroup(row.map((m, i) => Transform(m, { at: [cx, cy + (i - 0.5) * gap], size: ctx.narrow ? 23 : 28 }, { runTime: 1.2 }))));
    S.word = T('inequalities', [cx, cy - 1.6 * gap], { size: ctx.narrow ? 22 : 27 });
    await ctx.play(Write(S.word, { runTime: 1 }));
  });

  // ================================================================== three men: pictures of a, b, c
  // group: three men side by side around (cx, cy), feet on y = cy; `solid` says which are drawn, the rest are gray ghosts
  const GX = 2.5;
  function group(ctx, cx, cy, hs, solid = { a: true, b: true, c: true }, ghostH = {}) {
    const g = { men: {}, ghosts: {}, letters: [], mobs: [] };
    ['a', 'b', 'c'].forEach((k, i) => {
      const st = { x: cx + (i - 1) * GX, y0: cy, h: hs[k] };
      if (solid[k]) g.men[k] = FIG.person(ctx, st, { color: K.text });
      else g.ghosts[k] = FIG.ghost(ctx, Object.assign({}, st, { h: ghostH[k] ?? hs[k] }));
      const lt = FIG.footLetter(ctx, st, k, K[k]);
      g.letters.push(lt);
      (g.men[k] || g.ghosts[k]).letter = lt;
      (g.men[k] || g.ghosts[k]).st0 = st;
    });
    g.all = () => [...Object.values(g.men).flatMap((p) => p.mobs), ...Object.values(g.ghosts).flatMap((p) => p.mobs), ...g.letters];
    g.st = (k) => (g.men[k] || g.ghosts[k]).st;
    return g;
  }
  const showGroup = (g) => LaggedStart([
    ...Object.values(g.men).map((p) => Create(p.body, { runTime: 0.8 })),
    ...Object.values(g.ghosts).map((p) => AnimGroup([Create(p.body, { runTime: 0.8 }), Write(p.q, { runTime: 0.4 })])),
    LaggedStart(g.letters.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: 0.3 }),
  ], { lagRatio: 0.3 });
  // move every man and ghost of a group by (dx, dy)
  const moveGroup = (g, dx, dy, runTime = 1.2) => {
    const sts = [...Object.values(g.men), ...Object.values(g.ghosts)].map((p) => p.st);
    const from = sts.map((s) => [s.x, s.y0]);
    return new Anim({ runTime }, {
      update: (a) => sts.forEach((s, i) => { s.x = from[i][0] + dx * a; s.y0 = from[i][1] + dy * a; }),
      finish: () => sts.forEach((s, i) => { s.x = from[i][0] + dx; s.y0 = from[i][1] + dy; }),
    });
  };
  // ghosts become solid men of the same place and the given heights
  async function fillIn(ctx, g, hs) {
    const made = [];
    for (const k of Object.keys(g.ghosts)) {
      const gh = g.ghosts[k];
      const p = FIG.person(ctx, { x: gh.st.x, y0: gh.st.y0, h: hs[k] }, { color: K.text });
      g.men[k] = p; made.push(p);
      gh.letter.at = () => [p.st.x, p.st.y0];
    }
    const old = Object.values(g.ghosts).flatMap((p) => p.mobs);
    g.ghosts = {};
    await ctx.play(AnimGroup([FadeOut(old.filter(hasKid), { runTime: 0.6 }), ...made.map((p) => Create(p.body, { runTime: 0.9 }))]));
  }
  const ONE = { x0: -3.8, x1: 3.8, y0: 0, y1: 6.0, topPx: 8, botPx: 34 };

  // ================================================================== 9. two-taller: a > b and c > b
  const AC_ITEMS = [{ id: 'gt', text: 'a>c', tex: true }, { id: 'lt', text: 'a<c', tex: true }, { id: 'cant', text: 'Can’t tell' }];
  const TT_SAY = {
    cant: 'Right. Both pictures fit $a > b$ and $c > b$, yet in one $a$ is taller and in the other $c$ is. The facts don’t decide.',
    gt: 'It can be, as in the picture marked $a > c$. But the other picture fits the facts too, and there $c$ is taller.',
    lt: 'It can be, as in the picture marked $a < c$. But the other picture fits the facts too, and there $a$ is taller.',
  };
  beat('two-taller', {
    learn: 'Three new men: the dashed $a$ and $c$ are unknown heights. If $a > b$ and $c > b$, what follows? Tap $a > c$, $a < c$ or Can’t tell below.',
    teach: 'Tap $a > c$, $a < c$ or Can’t tell below.',
    ask: 'If $a > b$ and $c > b$, what can you conclude about $a$ and $c$?',
    answer: 'Nothing: either can be the taller.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, AC_ITEMS));
    const plan = rowsPlan(ctx, [[{ tex: `${A()}>${B()}` }, { tex: `${C()}>${B()}` }]]);
    S.ttIns = { top: plan.height, bottom: w.inset().bottom };
    camNow(ctx, Object.assign({}, ONE, { ins: S.ttIns }));
    const [L] = ORD.TWO_TALLER;
    const g = (S.g1 = group(ctx, 0, 0, L, { b: true }, { a: 5.0, c: 5.0 }));
    const rows = (S.rows = rowsMake(ctx, plan));
    await ctx.play(showGroup(g));
    await ctx.play(writeRows(rows));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'cant' });
    ctx.say(TT_SAY[pick], 'Two pictures, both with $a > b$ and $c > b$.');
    await ctx.play(w.reveal('cant'));
    // the picture splits in two: on a laptop side by side, on a phone one above the other
    const n = ctx.narrow, d = n ? [0, -9.2] : [5.6, 0];
    const both = n ? { x0: -3.8, x1: 3.8, y0: -9.2, y1: 6.0, topPx: 8, botPx: 58 } : { x0: -9.4, x1: 9.4, y0: 0, y1: 6.0, topPx: 8, botPx: 58 };
    await ctx.play(AnimGroup([cam(ctx, Object.assign({}, both, { ins: S.ttIns }), { runTime: 1.2 }), moveGroup(g, -d[0], 0)]));
    await fillIn(ctx, g, L);
    const [, R] = ORD.TWO_TALLER;
    const g2 = (S.g2 = group(ctx, d[0], d[1], R));
    await ctx.play(showGroup(g2));
    const ui = ctx.uiScale, dy = 50 * ui;
    S.ttTruth = [
      new Label('a>c', { at: [-d[0], 0], dy, size: n ? 19 : 22, color: K.truth, z: 22 }),
      new Label('a<c', { at: [d[0], d[1]], dy, size: n ? 19 : 22, color: K.truth, z: 22 }),
    ];
    await ctx.play(LaggedStart(S.ttTruth.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.6 }));
  });

  // ================================================================== 10. chain: a > b and b > c
  const CH_SAY = {
    gt: 'Yes. $a$ is taller than $b$, and $b$ is taller than $c$, so $a$ is taller than $c$. $b$ stands between them and links the two.',
    cant: 'This time $b$ stands between them: $a$ is taller than $b$, which is taller than $c$. So $a$ must be taller than $c$: $a > c$.',
    lt: '$c$ is the shortest here: $b$ is taller than $c$, and $a$ is taller than $b$. So $a > c$.',
  };
  beat('chain', {
    learn: 'A different pair of facts: $a > b$ and $b > c$. What follows about $a$ and $c$ this time? Tap $a > c$, $a < c$ or Can’t tell below.',
    teach: 'Tap $a > c$, $a < c$ or Can’t tell below.',
    ask: 'If $a > b$ and $b > c$, what can you conclude?',
    answer: '$a > c$.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const w = (S.opts = options(ctx, AC_ITEMS));
    // two lines of text above: the facts now, the name of the property in the next steps
    const plan = rowsPlan(ctx, [[{ tex: `${A()}>${B()}` }, { tex: `${B()}>${C()}` }]]);
    const top2 = rowsPlan(ctx, [[{ text: 'transitive property', key: 'name' }, { text: 'a postulate', key: 'post', color: K.muted }], [{ tex: '\\text{If }a>b\\text{ and }b>c,\\text{ then }a>c.' }]]);
    S.chIns = { top: Math.max(plan.height, top2.height), bottom: w.inset().bottom };
    const spec = (S.chSpec = Object.assign({}, ONE, { y1: 6.4, botPx: 60, ins: S.chIns }));
    camNow(ctx, spec);
    const g = (S.g1 = group(ctx, 0, 0, ORD.CHAIN, { b: true }, {}));
    const rows = (S.rows = rowsMake(ctx, plan));
    await ctx.play(showGroup(g));
    await ctx.play(writeRows(rows));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'gt' });
    ctx.say(CH_SAY[pick], '$a > b$ and $b > c$ give $a > c$.');
    await ctx.play(w.reveal('gt'));
    await fillIn(ctx, g, ORD.CHAIN);
    const bs = g.st('b');
    S.chLevel = FIG.level(ctx, () => g.st('a').x - 0.9, () => g.st('c').x + 0.9, () => bs.h);
    await ctx.play(Create(S.chLevel, { runTime: 0.8 }));
    S.chTruth = new Label('\\mathit{a}>\\mathit{c}', { at: [0, 0], dy: 54 * ctx.uiScale, size: ctx.narrow ? 19 : 22, color: K.truth, z: 22 });
    await ctx.play(Write(S.chTruth, { runTime: 0.6 }));
  });

  // ================================================================== 11. transitive: the name
  beat('transitive', {
    learn: 'This is the *transitive property* of inequality. Like the transitive property of equality, it lets $b$ carry the comparison from $a$ to $c$.',
    teach: 'The transitive property.',
    ask: 'State the transitive property of inequality.',
    answer: 'If $a > b$ and $b > c$, then $a > c$.',
  }, async (ctx) => {
    ctx.say();
    const plan = rowsPlan(ctx, [[{ text: 'transitive property', key: 'name' }, { text: 'a postulate', key: 'post', color: K.muted }],
      [{ tex: `\\text{If }${A()}>${B()}\\text{ and }${B()}>${C()},\\text{ then }${A()}>${C()}.`, key: 'stmt', split: true }]]);
    if (S.opts) await ctx.play(S.opts.hide());
    S.opts = null;
    await fadeAway(ctx, S.rows, 0.5);
    const spec = Object.assign({}, S.chSpec, { ins: { top: plan.height } });
    await ctx.play(cam(ctx, spec, { runTime: 1 }));
    S.chSpec = spec;
    const rows = (S.rows = rowsMake(ctx, plan));
    await ctx.play(Write(rows.by('name'), { runTime: 0.8 }));
    await ctx.play(Write(rows.by('stmt'), { runTime: 1.2 }));
  });

  // ================================================================== 12. confess: a picture is not a proof
  beat('confess', {
    learn: 'I have to confess: these pictures only suggest $a > c$; they can’t try every case. So we agree to it as a *postulate*, a rule we start from.',
    teach: 'A postulate: agreed, not proved.',
    ask: 'Did the pictures prove the transitive property?',
    answer: 'No; they only suggest it. It is taken as a postulate of algebra, as are the other properties in this lesson.',
  }, async (ctx) => {
    ctx.say();
    const g = S.g1;
    for (const m of ORD.CHAIN_MOVES) {
      await ctx.play(AnimGroup(['a', 'b', 'c'].map((k) => FIG.tweenSt(g.st(k), { h: m[k] }, { runTime: 0.9 }))));
      await ctx.play(Indicate(S.chTruth, { scale: 1.35, runTime: 0.5 }));
    }
    await ctx.play(Write(S.rows.by('post'), { runTime: 0.8 }));
  });

  // ================================================================== the bars
  const BX = { a: -1.6, b: 1.6 }, BW = 1.4, SIDE = 3.9;
  const barsSpec = (ctx, ins, o = {}) => Object.assign({ x0: -4.8, x1: 4.8, y0: 0, y1: 6.6, topPx: 26, botPx: 10, ins, maxS: 85 }, o);
  // on a phone, beats with only the two bars (no blocks beside them) frame a narrower strip, so the bars draw larger
  const NARROW_X = 3.4;
  const slim = (ctx, o = {}) => (ctx.narrow ? Object.assign({ x0: -NARROW_X, x1: NARROW_X }, o) : o);
  // a and b bars, the floor, the dashed level line at the lower top and the gap bracket between the two tops.
  // o: { la, lb (the bars' labels), va, vb (their heights for the gap), fx (the floor's half-length) }
  function buildBars(ctx, o = {}) {
    const fl = (S.floorSt = { x: o.fx ?? 4.8 });
    const floor = new PathMob([[-1, 0], [1, 0]], { stroke: K.muted, width: ctx.narrow ? 1.4 : 1.6, z: 3 });
    floor.addUpdater((m) => { m.pts = [[-fl.x, 0], [fl.x, 0]]; });
    const a = FIG.bar(ctx, { x: BX.a, y0: 0, h: 0, w: BW }, K.a, o.la || A());
    const b = FIG.bar(ctx, { x: BX.b, y0: 0, h: 0, w: BW }, K.b, o.lb || B());
    const gap = (S.gapSt = { lo: o.vb ?? ORD.BARS.b, hi: o.va ?? ORD.BARS.a, x0: -2.3, x1: 2.3 });
    const level = FIG.level(ctx, () => gap.x0, () => gap.x1, () => gap.lo);
    const mark = FIG.gapMark(ctx, () => -0.5, () => gap.lo, () => gap.hi);
    S.bars = { floor, a, b, level, mark };
    return S.bars;
  }
  // a bar's letter moves inside it (a little below the middle, clear of the level line), so a block or a copy can sit on top
  const inside = (bar) => { bar.lab.at = () => [bar.st.x, (bar.st.y0 || 0) + bar.st.h * 0.4]; bar.lab.dy = 0; };
  const grow = (bar, h, runTime = 1) => FIG.tweenSt(bar.st, { h }, { runTime });
  const gapTo = (lo, hi, runTime = 1) => FIG.tweenSt(S.gapSt, { lo, hi }, { runTime });
  // the bars pictured with rows of text above: plan the rows, move the camera, then make the rows
  async function barsRows(ctx, lines, o = {}) {
    const plan = rowsPlan(ctx, lines);
    const ins = { top: plan.height, bottom: o.bottom || 0 };
    S.barsIns = ins;
    const spec = barsSpec(ctx, ins, o.spec);
    S.barsSpecNow = spec;
    if (o.now) camNow(ctx, spec); else await ctx.play(AnimGroup([cam(ctx, spec, { runTime: 0.9 }), ...(o.with || [])]));
    return rowsMake(ctx, plan);
  }

  // ================================================================== 13. bars
  beat('bars', {
    learn: 'The next rules work for any numbers. As with equations, draw each number as a bar that tall. Here $a > b$.',
    teach: 'Numbers as bars: $a > b$.',
    ask: 'In the bar picture, what shows that $a > b$?',
    answer: 'The top of bar $a$ is above the top of bar $b$; the gap between them is how much greater $a$ is.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const rows = (S.rows = await barsRows(ctx, [[{ tex: `${A()}>${B()}` }]], { now: true }));
    const bs = buildBars(ctx);
    await ctx.play(Create(bs.floor, { runTime: 0.6 }));
    ctx.scene.add(bs.a.rect, bs.b.rect);
    await ctx.play(AnimGroup([grow(bs.a, ORD.BARS.a, 1.2), grow(bs.b, ORD.BARS.b, 1.2)]));
    await ctx.play(AnimGroup([Write(bs.a.lab, { runTime: 0.5 }), Write(bs.b.lab, { runTime: 0.5 })]));
    await ctx.play(Create(bs.level, { runTime: 0.7 }));
    await ctx.play(bs.mark.show());
    await ctx.play(Write(rows[0], { runTime: 0.8 }));
  });

  // ================================================================== 14. three possibilities
  beat('three', {
    learn: 'Watch bar $a$ sink below $b$, come level, then rise above it. Exactly one of $a < b$, $a = b$, $a > b$ is true: the *three possibilities property*.',
    teach: 'The three possibilities property.',
    ask: 'State the three possibilities property.',
    answer: 'For any two numbers $a$ and $b$, either $a > b$, $a = b$ or $a < b$ (exactly one).',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.rows, 0.4);
    const rows = (S.rows = await barsRows(ctx, [[{ text: 'three possibilities property', key: 'name' }],
      [{ tex: `${A()}<${B()}`, key: 'lt' }, { tex: `${A()}=${B()}`, key: 'eq' }, { tex: `${A()}>${B()}`, key: 'gt' }]]));
    const three = [rows.by('lt'), rows.by('eq'), rows.by('gt')];
    for (const m of three) m.style.opacity = 0.3;
    await ctx.play(LaggedStart(three.map((m) => Write(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    const a = S.bars.a, bH = ORD.BARS.b;
    const light = () => { const h = a.st.h, k = h < bH - 0.04 ? 0 : h > bH + 0.04 ? 2 : 1; three.forEach((m, i) => { m.style.opacity = i === k ? 1 : 0.3; }); };
    const slide = (to, runTime) => {
      let from = 0;
      return new Anim({ runTime }, { begin: () => { from = a.st.h; }, update: (t) => { a.st.h = lerp(from, to, t); S.gapSt.hi = a.st.h; light(); }, finish: () => { a.st.h = to; S.gapSt.hi = to; light(); } });
    };
    await ctx.play(slide(2.0, 1.6));
    await ctx.wait(0.4);
    await ctx.play(slide(bH, 1.0));
    await ctx.wait(0.4);
    await ctx.play(slide(ORD.BARS.a, 1.0));
    await ctx.play(Write(rows.by('name'), { runTime: 0.9 }));
  });

  // ================================================================== 15. substitution
  beat('substitution', {
    learn: 'If $b = c$, they are one number, so $c$ can take the place of $b$ in any inequality: $a > b$ becomes $a > c$. This is the *substitution property*.',
    teach: 'Substitution: $a > b$, $b = c$ give $a > c$.',
    ask: 'State the substitution property.',
    answer: 'If two numbers are equal, either can be put in place of the other in any inequality.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.rows, 0.4);
    const rows = (S.rows = await barsRows(ctx, [[{ tex: `${A()}>${B()}`, key: 'ab' }, { tex: `${B()}=${C()}`, key: 'bc' }, { tex: `${A()}>${C()}`, key: 'ac' }], [{ text: 'substitution property', key: 'name' }]]));
    await ctx.play(Write(rows.by('ab'), { runTime: 0.6 }));
    const c = (S.bars.c = FIG.bar(ctx, { x: 3.7, y0: 0, h: 0, w: 1.1 }, K.c, C()));
    ctx.scene.add(c.rect);
    await ctx.play(grow(c, ORD.BARS.b, 1));
    await ctx.play(Write(c.lab, { runTime: 0.4 }));
    await ctx.play(FIG.tweenSt(S.gapSt, { x1: 4.4 }, { runTime: 0.6 }));
    await ctx.play(Write(rows.by('bc'), { runTime: 0.6 }));
    // c slides into b's place
    await ctx.play(FadeOut(S.bars.b.mobs.filter(hasKid), { runTime: 0.5 }));
    await ctx.play(AnimGroup([FIG.tweenSt(c.st, { x: BX.b, w: BW }, { runTime: 1.1 }), FIG.tweenSt(S.gapSt, { x1: 2.3 }, { runTime: 1.1 })]));
    // a copy of "a > b" becomes "a > c": b fades where it was and c comes over from "b = c"
    const ab = rows.by('ab'), copy = new Label(`${A()}>${B()}`, { space: 'hud', at: ab.at.slice(), size: ab.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(TransformMatchingTex(copy, rows.by('ac'), { extra: [rows.by('bc')], runTime: 1.3 }));
    await ctx.play(Write(rows.by('name'), { runTime: 0.8 }));
  });

  // ================================================================== 16. add: the same block on each bar
  const ADD_ITEMS = [{ id: 'ac', text: `${A()}+${C()}`, tex: true }, { id: 'bc', text: `${B()}+${C()}`, tex: true }, { id: 'same', text: 'Same height' }];
  const ADD_SAY = {
    ac: '$a + c$. Both grew by the same $c$, so the gap between the tops is exactly what it was: $a + c > b + c$.',
    same: 'Both grew by $c$, but $a$ was ahead before, and it stays ahead by the same gap: $a + c > b + c$.',
    bc: 'Both grew by the same $c$, so $a$ keeps its lead over $b$, by the same gap as before: $a + c > b + c$.',
  };
  beat('add', {
    learn: 'Stack the same block, $c$, on top of each bar. Which stack is taller then? Tap $a + c$, $b + c$ or Same height below.',
    teach: 'Tap $a + c$, $b + c$ or Same height below.',
    ask: 'If $a > b$, how do $a + c$ and $b + c$ compare?',
    answer: '$a + c > b + c$.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, ADD_ITEMS));
    await fadeAway(ctx, [S.rows, S.bars.c.mobs], 0.5);
    const rows = (S.rows = await barsRows(ctx, [[{ tex: `${A()}>${B()}`, key: 'ab' }, { tex: `${A()}+${C()}>${B()}+${C()}`, key: 'sum' }]], { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([FadeIn(S.bars.b.mobs, { runTime: 0.6 }), Write(rows.by('ab'), { runTime: 0.6 })]));
    const c = ORD.BARS.c;
    S.blocks = [FIG.bar(ctx, { x: -SIDE, y0: 0, h: c, w: BW }, K.c, C(), { side: 'mid' }), FIG.bar(ctx, { x: SIDE, y0: 0, h: c, w: BW }, K.c, C(), { side: 'mid' })];
    await ctx.play(LaggedStart(S.blocks.map((b) => b.show(0.7)), { lagRatio: 0.4 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'ac' });
    ctx.say(ADD_SAY[pick], '$a > b$ gives $a + c > b + c$.');
    await ctx.play(w.reveal('ac'));
    const [ba, bb] = S.blocks;
    // the letters a and b slip inside their bars, so the blocks can sit on top
    const labs = [S.bars.a.lab, S.bars.b.lab], tops = labs.map((l) => l.point()[1] + l.dy);
    inside(S.bars.a); inside(S.bars.b);
    labs.forEach((l, i) => { l.dy = tops[i] - l.point()[1]; });
    await ctx.play(AnimGroup(labs.map((l) => Transform(l, { dy: 0 }, { runTime: 0.6 }))));
    await ctx.play(AnimGroup([
      FIG.tweenSt(ba.st, { x: BX.a, y0: ORD.BARS.a }, { runTime: 1.2 }),
      FIG.tweenSt(bb.st, { x: BX.b, y0: ORD.BARS.b }, { runTime: 1.2 }),
      gapTo(ORD.BARS.b + c, ORD.BARS.a + c, 1.2),
    ]));
    await ctx.play(ShowPassingFlash(S.bars.mark.stem, { color: K.text, strokeWidth: 6, runTime: 0.8 }));
    // a copy of "a > b" grows into "a + c > b + c", each c flying up from its block (left block first, as they land)
    const ab = rows.by('ab'), copy = new Label(`${A()}>${B()}`, { space: 'hud', at: ab.at.slice(), size: ab.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(TransformMatchingTex(copy, rows.by('sum'), { extra: [ba.lab, bb.lab], runTime: 1.4 }));
    // any block will do: c shrinks and grows on both bars at once, and the gap between the tops keeps its length
    const cTo = (h, runTime) => {
      let from = 0;
      const set = (v) => { ba.st.h = bb.st.h = v; S.gapSt.lo = ORD.BARS.b + v; S.gapSt.hi = ORD.BARS.a + v; };
      return new Anim({ runTime }, { begin: () => { from = ba.st.h; }, update: (t) => set(lerp(from, h, t)), finish: () => set(h) });
    };
    for (const [h, t] of [[0.5, 1.1], [1.6, 1.3], [c, 0.8]]) await ctx.play(cTo(h, t));
    await ctx.play(ShowPassingFlash(S.bars.mark.stem, { color: K.text, strokeWidth: 6, runTime: 0.8 }));
  });

  // ================================================================== 17. add-two: a taller block on the taller bar
  beat('add-two', {
    learn: 'Now the taller bar gets the taller block: $c > d$. Bar $a$ was ahead and gains more, so it stays ahead. These are the *addition properties*.',
    teach: 'The addition properties.',
    ask: 'State the two addition properties.',
    answer: 'If $a > b$, then $a + c > b + c$. If $a > b$ and $c > d$, then $a + c > b + d$.',
  }, async (ctx) => {
    ctx.say();
    if (S.opts) await ctx.play(S.opts.hide());
    S.opts = null;
    await fadeAway(ctx, S.rows, 0.4);
    const rows = (S.rows = await barsRows(ctx, [
      ctx.narrow
        ? [{ tex: `\\text{If }${A()}>${B()},\\text{ then }${A()}+${C()}>${B()}+${C()}.`, key: 's1' }]
        : [{ tex: `\\text{If }${A()}>${B()},\\text{ then }${A()}+${C()}>${B()}+${C()}.`, key: 's1' }, { tex: `\\text{If }${A()}>${B()}\\text{ and }${C()}>${D()},\\text{ then }${A()}+${C()}>${B()}+${D()}.`, key: 's2' }],
      ...(ctx.narrow ? [[{ tex: `\\text{If }${A()}>${B()}\\text{ and }${C()}>${D()},`, key: 's2' }], [{ tex: `\\text{then }${A()}+${C()}>${B()}+${D()}.`, key: 's2b' }]] : []),
      [{ text: 'addition properties', key: 'name' }],
    ], { spec: { botPx: 40 } }));
    const [ba, bb] = S.blocks, c = ORD.BARS.c, d = ORD.BARS.d;
    // the blocks lift off; the right one is swapped for a shorter block, d
    await ctx.play(AnimGroup([
      FIG.tweenSt(ba.st, { x: -SIDE, y0: 0 }, { runTime: 1 }), FIG.tweenSt(bb.st, { x: SIDE, y0: 0 }, { runTime: 1 }),
      gapTo(ORD.BARS.b, ORD.BARS.a, 1),
    ]));
    await ctx.play(Write(rows.by('s1'), { runTime: 1 }));
    const bd = (S.blockD = FIG.bar(ctx, { x: SIDE, y0: 0, h: d, w: BW }, K.d, D(), { side: 'mid' }));
    await ctx.play(AnimGroup([FadeOut(bb.mobs.filter(hasKid), { runTime: 0.5 }), bd.show(0.7)]));
    S.blocks = [ba, bd];
    S.cd = new Label(`${C()}>${D()}`, { at: [0, 0], dy: 24 * ctx.uiScale, size: ctx.narrow ? 18 : 21, z: 22 });
    await ctx.play(Write(S.cd, { runTime: 0.6 }));
    await ctx.play(AnimGroup([
      FIG.tweenSt(ba.st, { x: BX.a, y0: ORD.BARS.a }, { runTime: 1.2 }),
      FIG.tweenSt(bd.st, { x: BX.b, y0: ORD.BARS.b }, { runTime: 1.2 }),
      gapTo(ORD.BARS.b + d, ORD.BARS.a + c, 1.2),
    ]));
    await ctx.play(LaggedStart(rows.filter((m) => m.key === 's2' || m.key === 's2b').map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
    await ctx.play(Write(rows.by('name'), { runTime: 0.8 }));
  });

  // ================================================================== 18. subtract
  beat('subtract', {
    learn: 'Now cut the same piece, $c$, off the top of each bar. The gap stays the same, so $a - c > b - c$. This is the *subtraction property*.',
    teach: 'Subtraction: $a - c > b - c$.',
    ask: 'State the subtraction property.',
    answer: 'If $a > b$, then $a - c > b - c$.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, [S.rows, S.blocks.map((b) => b.mobs), S.cd], 0.5);
    S.blocks = null;
    await ctx.play(gapTo(ORD.BARS.b, ORD.BARS.a, 0.6));
    // no blocks beside the bars any more: on a phone the floor shortens as the view closes in on the two bars
    const rows = (S.rows = await barsRows(ctx, [
      [{ tex: `${A()}>${B()}`, key: 'ab' }, { tex: `${A()}-${C()}>${B()}-${C()}`, key: 'diff' }],
      [{ tex: `\\text{If }${A()}>${B()},\\text{ then }${A()}-${C()}>${B()}-${C()}.`, key: 'stmt', split: true }],
      [{ text: 'subtraction property', key: 'name' }],
    ], { spec: slim(ctx), with: ctx.narrow ? [FIG.tweenSt(S.floorSt, { x: NARROW_X }, { runTime: 0.9 })] : [] }));
    await ctx.play(Write(rows.by('ab'), { runTime: 0.6 }));
    const c = ORD.BARS.c, { a, b } = S.bars;
    const band = (bar, side) => FIG.bar(ctx, { x: bar.st.x, y0: bar.st.h - c, h: c, w: BW + 0.3 }, K.c, C(), { side, fill: 0.18, dash: '6 4', z: 9 });
    const bands = (S.bands = [band(a, 'left'), band(b, 'right')]);
    await ctx.play(LaggedStart(bands.map((x) => x.show(0.7)), { lagRatio: 0.4 }));
    await ctx.wait(0.3);
    // both bars lose their piece c, and a copy of "a > b" becomes "a − c > b − c", each c flying up from its piece
    const ab = rows.by('ab'), copy = new Label(`${A()}>${B()}`, { space: 'hud', at: ab.at.slice(), size: ab.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(AnimGroup([
      grow(a, ORD.BARS.a - c, 1.3), grow(b, ORD.BARS.b - c, 1.3), gapTo(ORD.BARS.b - c, ORD.BARS.a - c, 1.3),
      TransformMatchingTex(copy, rows.by('diff'), { extra: bands.map((x) => x.lab), runTime: 1.3 }),
    ]));
    await ctx.play(FadeOut(bands.flatMap((x) => x.mobs), { runTime: 0.6 }));
    await ctx.play(ShowPassingFlash(S.bars.mark.stem, { color: K.text, strokeWidth: 6, runTime: 0.8 }));
    await ctx.play(LaggedStart(rows.filter((m) => m.key === 'stmt').map((m) => Write(m, { runTime: 1 })), { lagRatio: 0.6 }));
    await ctx.play(Write(rows.by('name'), { runTime: 0.8 }));
  });

  // ================================================================== 19. times-two: x > 4, both sides doubled
  const T2 = { x: 3.6, four: 2.6 }; // the bars x and 4 (world units); doubled they stand 7.2 and 5.2
  const T2_ITEMS = [{ id: 'gt', text: '2x>8', tex: true }, { id: 'lt', text: '2x<8', tex: true }, { id: 'cant', text: 'Can’t tell' }];
  const T2_SAY = {
    gt: 'Yes. $x$ is more than $4$, so two of $x$ make more than two 4s, which make $8$: $2{x} > 8$.',
    lt: 'Doubling can’t turn the order around. $x$ is more than $4$, so two of $x$ make more than two 4s, which make $8$: $2{x} > 8$.',
    cant: 'We can tell, whatever $x$ is. It is more than $4$, so two of $x$ make more than two 4s, which make $8$: $2{x} > 8$.',
  };
  beat('times-two', {
    learn: 'Now a number: bar $x$ is taller than bar $4$, so $x > 4$. What follows about $2{x}$, twice $x$? Tap $2{x} > 8$, $2{x} < 8$ or Can’t tell below.',
    teach: 'Tap $2{x} > 8$, $2{x} < 8$ or Can’t tell below.',
    ask: 'If $x > 4$, how does $2x$ compare with 8?',
    answer: '$2x > 8$: doubling both sides keeps the order.',
  }, async (ctx) => {
    await wipe(ctx);
    // x and 4 play the parts of a and b: x the taller bar (gold), 4 the shorter (pink), and 8 is two 4s
    ctx.tint([['x', K.a, 'tex'], ['4', K.b, 'tex'], ['8', K.b, 'tex']]);
    ctx.say();
    const w = (S.opts = options(ctx, T2_ITEMS));
    const rows = (S.rows = await barsRows(ctx, [[{ tex: `${A('x')}>${B('4')}`, key: 'x4' }, { tex: '\\times 2', key: 'times', color: K.muted }], [{ tex: `2${A('x')}>${B('8')}`, key: 'res' }]],
      { now: true, bottom: w.inset().bottom, spec: slim(ctx, { y1: 2 * T2.x + 0.4 }) }));
    const bs = buildBars(ctx, { la: A('x'), lb: B('4'), va: T2.x, vb: T2.four, fx: ctx.narrow ? NARROW_X : 4.8 });
    await ctx.play(Create(bs.floor, { runTime: 0.6 }));
    ctx.scene.add(bs.a.rect, bs.b.rect);
    await ctx.play(AnimGroup([grow(bs.a, T2.x, 1.1), grow(bs.b, T2.four, 1.1)]));
    await ctx.play(AnimGroup([Write(bs.a.lab, { runTime: 0.5 }), Write(bs.b.lab, { runTime: 0.5 }), Create(bs.level, { runTime: 0.6 }), bs.mark.show()]));
    await ctx.play(Write(rows.by('x4'), { runTime: 0.7 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'gt' });
    ctx.say(T2_SAY[pick], '$x > 4$ gives $2{x} > 8$.');
    await ctx.play(w.reveal('gt'));
    // twice x: a copy of each bar slides up onto itself; the gap doubles, and the old gap stays behind in gray
    const { a, b } = bs;
    inside(a); inside(b);
    const ca = FIG.bar(ctx, { x: BX.a, y0: 0, h: T2.x, w: BW }, K.a, A('x'), { side: 'mid' });
    const cb = FIG.bar(ctx, { x: BX.b, y0: 0, h: T2.four, w: BW }, K.b, B('4'), { side: 'mid' });
    S.copies = [ca, cb];
    const old = FIG.gapMark(ctx, () => -0.5, () => T2.four, () => T2.x, { color: K.muted });
    ctx.scene.add(...old.mobs);
    await ctx.play(AnimGroup([FadeIn(ca.mobs, { runTime: 0.4 }), FadeIn(cb.mobs, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([
      FIG.tweenSt(ca.st, { y0: T2.x }, { runTime: 1.3 }), FIG.tweenSt(cb.st, { y0: T2.four }, { runTime: 1.3 }),
      gapTo(2 * T2.four, 2 * T2.x, 1.3),
    ]));
    // both sides times 2: a copy of "x > 4" becomes "2x > 8", the 2 coming over from "× 2" and the 4 turning into 8
    await ctx.play(Write(rows.by('times'), { runTime: 0.6 }));
    const x4 = rows.by('x4'), copy = new Label(`${A('x')}>${B('4')}`, { space: 'hud', at: x4.at.slice(), size: x4.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(TransformMatchingTex(copy, rows.by('res'), { extra: [rows.by('times')], key: [['4', '8']], runTime: 1.3 }));
    await ctx.play(Indicate(rows.by('res'), { scale: 1.2, runTime: 0.8 }));
  });

  // ================================================================== 20. multiply: any positive multiplier, live
  const MUL = { a: 2.2, b: 1.5, top: 3 }; // the bars at c = 1; c runs up to 3
  const MUL_RUN = [[2, 1.2], [3, 1.1], [0.5, 1.6], [1.5, 1.1]]; // c and how long it takes to get there: never down to 0
  const cText = (v) => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));
  beat('multiply', {
    learn: 'Back to letters. Multiply both bars by the same positive number $c$; ${a}{c}$ means $a$ times $c$. As $c$ changes, ${a}{c}$ stays ahead of ${b}{c}$.',
    teach: 'Multiply both bars by a positive $c$.',
    ask: 'If $a > b$ and $c$ is positive, how do $ac$ and $bc$ compare? What happens to the gap?',
    answer: '$ac > bc$ for every positive $c$; the gap is multiplied by $c$ too, so it shrinks when $c$ is below 1 but never closes.',
  }, async (ctx) => {
    if (S.opts) await ctx.play(S.opts.hide());
    S.opts = null;
    await wipe(ctx);
    ctx.tint([['x', null], ['4', null], ['8', null]]);
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    const rows = (S.rows = await barsRows(ctx, [[{ tex: `${A()}>${B()}`, key: 'ab' }, { tex: `${A()}${C()}>${B()}${C()}`, key: 'prod' }]],
      { now: true, spec: slim(ctx, { y1: MUL.a * MUL.top + 0.3, botPx: 46 }) }));
    const bs = buildBars(ctx, { va: MUL.a, vb: MUL.b, fx: n ? NARROW_X : 4.8 });
    await ctx.play(Create(bs.floor, { runTime: 0.6 }));
    ctx.scene.add(bs.a.rect, bs.b.rect);
    await ctx.play(AnimGroup([grow(bs.a, MUL.a, 1), grow(bs.b, MUL.b, 1)]));
    await ctx.play(AnimGroup([Write(bs.a.lab, { runTime: 0.4 }), Write(bs.b.lab, { runTime: 0.4 }), Create(bs.level, { runTime: 0.6 }), bs.mark.show()]));
    await ctx.play(Write(rows.by('ab'), { runTime: 0.6 }));
    // the multiplier, under the floor; the bars become a times c and b times c (c = 1 leaves them as they are)
    const cv = (S.cVal = new Label(`${C()}=1`, { at: [0, 0], dy: 28 * ui, size: n ? 19 : 22, z: 22 }));
    await ctx.play(Write(cv, { runTime: 0.6 }));
    const relabel = (bar, tex) => new Label(tex, { at: bar.lab.at, dy: bar.lab.dy, size: bar.lab.size, z: 20 });
    const la = relabel(bs.a, `${A()}${C()}`), lb = relabel(bs.b, `${B()}${C()}`);
    await ctx.play(AnimGroup([FadeOut([bs.a.lab, bs.b.lab], { runTime: 0.5 }), FadeIn([la, lb], { runTime: 0.5 })]));
    bs.a.lab = la; bs.b.lab = lb;
    // a copy of "a > b" becomes "ac > bc", each c coming over from its bar's new label
    const ab = rows.by('ab'), copy = new Label(`${A()}>${B()}`, { space: 'hud', at: ab.at.slice(), size: ab.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(TransformMatchingTex(copy, rows.by('prod'), { extra: [la, lb], runTime: 1.3 }));
    // c changes: 2, 3, then a half, then 1.5. Both bars and the gap between them stretch or shrink together
    const st = (S.cSt = { v: 1 });
    const set = (v) => {
      st.v = v;
      bs.a.st.h = MUL.a * v; bs.b.st.h = MUL.b * v;
      S.gapSt.lo = MUL.b * v; S.gapSt.hi = MUL.a * v;
      cv.setContent(`${C()}=${cText(v)}`);
    };
    const cTo = (to, runTime) => {
      let from = 1;
      return new Anim({ runTime }, { begin: () => { from = st.v; }, update: (t) => set(lerp(from, to, t)), finish: () => set(to) });
    };
    for (const [v, t] of MUL_RUN) {
      await ctx.play(cTo(v, t));
      await ctx.play(ShowPassingFlash(bs.mark.stem, { color: K.text, strokeWidth: 6, runTime: 0.6 }));
    }
  });

  // ================================================================== 21. multiply-rule: the statement
  beat('multiply-rule', {
    learn: 'So if $a > b$ and $c > 0$, then ${a}{c} > {b}{c}$: the *multiplication property*. It is stated only for a positive $c$.',
    teach: 'Multiplication: ${a}{c} > {b}{c}$, when $c > 0$.',
    ask: 'State the multiplication property. What does $ac$ mean?',
    answer: 'If $a > b$ and $c > 0$, then $ac > bc$; $ac$ means $a$ times $c$. It is stated only for a positive $c$.',
  }, async (ctx) => {
    ctx.say();
    await fadeAway(ctx, S.rows, 0.4);
    const rows = (S.rows = await barsRows(ctx, [[{ tex: `\\text{If }${A()}>${B()}\\text{ and }\\underline{${C()}>0},\\text{ then }${A()}${C()}>${B()}${C()}.`, key: 'stmt', split: true }], [{ text: 'multiplication property', key: 'name' }]],
      { spec: slim(ctx, { y1: MUL.a * MUL.top + 0.3, botPx: 46 }) }));
    await ctx.play(LaggedStart(rows.filter((m) => m.key === 'stmt').map((m) => Write(m, { runTime: 1.1 })), { lagRatio: 0.6 }));
    await ctx.play(Indicate(S.cVal, { scale: 1.3, runTime: 0.7 }));
    await ctx.play(Write(rows.by('name'), { runTime: 0.8 }));
  });

  // ================================================================== 22. divide: halve both bars
  beat('divide', {
    learn: 'Dividing works the same way, again only by a positive $c$. Halve both bars: half of $a$ still beats half of $b$. This is the *division property*.',
    teach: 'Division: $a/c > b/c$, when $c > 0$.',
    ask: 'State the division property.',
    answer: 'If $a > b$ and $c > 0$, then $a/c > b/c$.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const rows = (S.rows = await barsRows(ctx, [[{ tex: `\\text{If }${A()}>${B()}\\text{ and }${C()}>0,\\text{ then }${A()}/${C()}>${B()}/${C()}.`, key: 'stmt', split: true }], [{ text: 'division property', key: 'name' }]], { now: true, spec: slim(ctx) }));
    const bs = buildBars(ctx, { fx: ctx.narrow ? NARROW_X : 4.8 }), va = ORD.BARS.a, vb = ORD.BARS.b;
    ctx.scene.add(bs.floor, bs.a.rect, bs.b.rect);
    await ctx.play(AnimGroup([grow(bs.a, va, 1), grow(bs.b, vb, 1)]));
    await ctx.play(AnimGroup([Write(bs.a.lab, { runTime: 0.4 }), Write(bs.b.lab, { runTime: 0.4 }), Create(bs.level, { runTime: 0.6 }), bs.mark.show()]));
    // a dashed line across the middle of each bar, then the top halves fade away
    const halfLine = (x, y) => Line([x - BW / 2 - 0.2, y], [x + BW / 2 + 0.2, y], { stroke: K.text, width: 1.6, dash: '5 4', z: 12 });
    const cuts = (S.cuts = [halfLine(BX.a, va / 2), halfLine(BX.b, vb / 2)]);
    await ctx.play(LaggedStart(cuts.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    const tops = [FIG.bar(ctx, { x: BX.a, y0: va / 2, h: va / 2, w: BW }, K.a, '', { fill: 0.25 }), FIG.bar(ctx, { x: BX.b, y0: vb / 2, h: vb / 2, w: BW }, K.b, '', { fill: 0.25 })];
    ctx.scene.add(...tops.flatMap((t) => t.mobs));
    await ctx.play(AnimGroup([
      FadeOut([...tops.flatMap((t) => t.mobs), ...cuts], { runTime: 1.1, shift: [0, 0] }),
      grow(bs.a, va / 2, 1.1), grow(bs.b, vb / 2, 1.1), gapTo(vb / 2, va / 2, 1.1),
    ]));
    await ctx.play(ShowPassingFlash(bs.mark.stem, { color: K.text, strokeWidth: 6, runTime: 0.8 }));
    await ctx.play(LaggedStart(rows.filter((m) => m.key === 'stmt').map((m) => Write(m, { runTime: 1.1 })), { lagRatio: 0.6 }));
    await ctx.play(Write(rows.by('name'), { runTime: 0.8 }));
  });

  // ================================================================== 23. less-too: the rules with <
  const PAIRS = [
    [`\\text{If }${A()}>${B()}\\text{ and }${B()}>${C()},\\text{ then }${A()}>${C()}.`, `\\text{If }${A()}<${B()}\\text{ and }${B()}<${C()},\\text{ then }${A()}<${C()}.`],
    [`\\text{If }${A()}>${B()},\\text{ then }${A()}+${C()}>${B()}+${C()}.`, `\\text{If }${A()}<${B()},\\text{ then }${A()}+${C()}<${B()}+${C()}.`],
    [`\\text{If }${A()}>${B()}\\text{ and }${C()}>${D()},\\text{ then }${A()}+${C()}>${B()}+${D()}.`, `\\text{If }${A()}<${B()}\\text{ and }${C()}<${D()},\\text{ then }${A()}+${C()}<${B()}+${D()}.`],
    [`\\text{If }${A()}>${B()},\\text{ then }${A()}-${C()}>${B()}-${C()}.`, `\\text{If }${A()}<${B()},\\text{ then }${A()}-${C()}<${B()}-${C()}.`],
  ];
  beat('less-too', {
    learn: 'The transitive, addition and subtraction properties work with $<$ too: read each $<$ from the right, as $a < b$ says $b > a$.',
    teach: 'They work with $<$ too.',
    ask: 'Does the transitive property work with $<$? Why?',
    answer: 'Yes: if $a < b$ and $b < c$, then $a < c$. Read from the right it says: if $c > b$ and $b > a$, then $c > a$.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    // each > rule beside its < rule when the pairs fit side by side (the font steps down a little to make them fit); on a
    // phone each < rule goes under its > rule, a long one broken after its comma
    const lines = PAIRS.map(([g, l], i) => [{ tex: g, key: `g${i}`, split: true }, { tex: l, key: `l${i}`, split: true }]);
    let size = ctx.narrow ? 16 : 22, plan = rowsPlan(ctx, lines, { size });
    while (!ctx.narrow && plan.phys.length !== PAIRS.length && size > 17) { size -= 1; plan = rowsPlan(ctx, lines, { size }); }
    const lh = Math.round(lineH(ctx) * 1.25);
    // above the rules, one line that shows how to read a < from the right: "a < b" turns around into "b > a"
    const demo = rowsPlan(ctx, [[{ tex: `${A()}<${B()}`, key: 'lt' }, { text: 'says', key: 'says', color: K.muted }, { tex: `${B()}>${A()}`, key: 'gt' }]], { size: ctx.narrow ? 18 : 22 });
    const y0 = Math.max(rowsTop(ctx), (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2 - (plan.phys.length + 1) * lh / 2);
    const yTop = y0 + lh;
    S.demo = rowsMake(ctx, demo, y0);
    const rows = (S.rows = rowsMake(ctx, plan, yTop));
    // spread the lines a little, and when each > rule sits beside its < rule, line them up in two left-aligned columns
    rows.forEach((m) => { m.at = [m.at[0], yTop + (m.at[1] - yTop) * 1.25]; });
    const n = PAIRS.length, ks = [...Array(n).keys()];
    if (plan.phys.length === n) {
      const g = ks.map((i) => rows.by(`g${i}`)), l = ks.map((i) => rows.by(`l${i}`));
      const wg = Math.max(...g.map((m) => m.w)), wl = Math.max(...l.map((m) => m.w)), x0 = centerX(ctx) - (wg + plan.gap + wl) / 2;
      g.forEach((m) => { m.at = [x0 + m.w / 2, m.at[1]]; });
      l.forEach((m) => { m.at = [x0 + wg + plan.gap + m.w / 2, m.at[1]]; });
    }
    // a rule broken over two lines is two mobs with one key
    const all = (k) => rows.filter((m) => m.key === k);
    const write = (k) => LaggedStart(all(k).map((m) => Write(m, { runTime: 0.9 })), { lagRatio: 0.6 });
    for (const i of ks) await ctx.play(write(`g${i}`));
    // a copy of "a < b" turns end for end into "b > a": the letters trade places as the symbol flips
    const lt = S.demo.by('lt');
    await ctx.play(Write(lt, { runTime: 0.6 }));
    const copy = new Label(`${A()}<${B()}`, { space: 'hud', at: lt.at.slice(), size: lt.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(AnimGroup([FadeIn(S.demo.by('says'), { runTime: 0.6 }), TransformMatchingTex(copy, S.demo.by('gt'), { key: [['<', '>']], runTime: 1.3 })]));
    for (const i of ks) {
      await ctx.play(write(`l${i}`));
      await ctx.play(AnimGroup([...all(`g${i}`), ...all(`l${i}`)].map((m) => Indicate(m, { scale: 1.06, runTime: 0.6 }))));
    }
  });

  // ================================================================== the angles
  const FAN = { A: 10, B: 60, C: 125, len: 4 };
  // on a phone the box runs further right, so the label A stays clear of the Continue arrow at the stage's edge
  const fanBox = (ctx) => ({ x0: -3.0, x1: ctx && ctx.narrow ? 5.4 : 4.6, y0: -0.5, y1: 4.0 });
  function buildFan(ctx) {
    const fan = AN.fan(ctx.scene, { at: [0, 0], name: '\\mathit{P}', nameDeg: -90, len: FAN.len, rays: [
      { id: 'A', deg: FAN.A, name: '\\mathit{A}', at: FAN.len + 0.45, dot: false, width: 2 },
      { id: 'B', deg: FAN.B, name: '\\mathit{B}', at: FAN.len + 0.45, dot: false, width: 2 },
      { id: 'C', deg: FAN.C, name: '\\mathit{C}', at: FAN.len + 0.45, dot: false, width: 2 },
    ] });
    const n = ctx.narrow;
    const apb = fan.arc('A', 'B', { color: K.a, rpx: n ? 34 : 44, fill: 0.18, label: '' });
    const bpc = fan.arc('B', 'C', { color: K.b, rpx: n ? 34 : 44, fill: 0.18, label: '' });
    const apc = fan.arc('A', 'C', { color: K.c, rpx: n ? 52 : 68, fill: 0, label: '', width: 2.5 });
    S.fan = { fan, apb, bpc, apc, mobs: [...fan.mobs, apb, bpc, apc] };
    return S.fan;
  }
  const mA = (s, color) => tc(color, `\\measuredangle ${s}`);
  const SPLIT = `${mA('APC', K.c)}=${mA('APB', K.a)}+${mA('BPC', K.b)}`;

  // the rows above the rays: the theorem's equation, the measures (live while ray PB turns), and what follows
  const NUMS = (p, q) => `${C(`${p + q}^\\circ`)}=${A(`${p}^\\circ`)}+${B(`${q}^\\circ`)}`;
  const RES = `${mA('APC', K.c)}>${mA('APB', K.a)}`;
  const angPlan = (ctx) => rowsPlan(ctx, [[{ tex: SPLIT, key: 'eq' }], [{ tex: NUMS(FAN.B - FAN.A, FAN.C - FAN.B), key: 'nums' }],
    [{ tex: tc(K.truth, '\\measuredangle BPC>0'), key: 'pos' }, { tex: RES, key: 'res' }]]);
  const fanSpec = (ctx, ins) => Object.assign(fanBox(ctx), { topPx: 14, botPx: 22, ins, maxS: 70 });

  // ================================================================== 24. angles
  beat('angles', {
    learn: 'Now angles. Three rays from $P$, with ray $PB$ between $PA$ and $PC$. The whole angle, $\\angle APC$, is made of two parts: $\\angle APB$ and $\\angle BPC$.',
    teach: '$\\angle APC$, split by ray $PB$.',
    ask: 'Which angle is the whole, and which are its parts?',
    answer: '$\\angle APC$ is the whole; $\\angle APB$ and $\\angle BPC$ are its parts.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const plan = angPlan(ctx);
    S.angIns = { top: plan.height };
    camNow(ctx, fanSpec(ctx, S.angIns));
    S.rows = rowsMake(ctx, plan);
    const f = buildFan(ctx);
    await ctx.play(f.fan.show({ lag: 0.3 }));
    await ctx.play(LaggedStart([f.apb.show(), f.bpc.show(), f.apc.show()], { lagRatio: 0.5 }));
  });

  // ================================================================== need: a look is not a reason
  beat('need', {
    learn: '$\\angle APC$ looks bigger than $\\angle APB$, but a look is not a reason. Which earlier result ties a whole angle to its parts?',
    teach: 'What ties $\\angle APC$ to its parts?',
    ask: 'Why isn’t "it looks bigger" enough? Which earlier result connects a whole angle with its parts?',
    answer: 'Looks can mislead, so we need a reason. The Betweenness of Rays Theorem: the two parts add up to the whole.',
  }, async (ctx) => {
    ctx.say();
    const f = S.fan, res = S.rows.by('res');
    await ctx.play(f.apc.flash());
    await ctx.play(f.apb.flash());
    // the claim, still with a question mark: it is what we want a reason for
    S.angQ = new Label(`${RES}\\;\\textcolor{${K.muted}}{?}`, { space: 'hud', at: res.at.slice(), size: res.size, z: 30 });
    await ctx.play(Write(S.angQ, { runTime: 0.9 }));
    await ctx.wait(1.2);
  });

  // ================================================================== 25. split: the Betweenness of Rays Theorem
  beat('split', {
    learn: 'The Betweenness of Rays Theorem says the parts add up to the whole: $\\measuredangle APC = \\measuredangle APB + \\measuredangle BPC$. The measures above agree.',
    teach: '$\\measuredangle APC = \\measuredangle APB + \\measuredangle BPC$.',
    ask: 'What equation does the Betweenness of Rays Theorem give here?',
    answer: '$\\measuredangle APC = \\measuredangle APB + \\measuredangle BPC$; here $115^\\circ = 50^\\circ + 65^\\circ$.',
  }, async (ctx) => {
    ctx.say();
    const rows = S.rows;
    await ctx.play(Write(rows.by('eq'), { runTime: 1.2 }));
    const f = S.fan;
    for (const arc of [f.apc, f.apb, f.bpc]) await ctx.play(arc.flash());
    await ctx.play(Write(rows.by('nums'), { runTime: 0.9 }));
  });

  // ================================================================== 26. which-part
  const WP_ITEMS = [{ id: 'bpc', text: '\\measuredangle BPC>0', tex: true }, { id: 'apb', text: '\\measuredangle APB>0', tex: true }, { id: 'small', text: '\\measuredangle APC<180^\\circ', tex: true }];
  const WHICH_SAY = {
    bpc: 'Yes. The whole is $\\measuredangle APB$ plus a piece, $\\measuredangle BPC$, above 0: an angle’s two rays always open some amount, so it measures more than $0^\\circ$.',
    apb: 'True, but that proves $\\measuredangle APC > \\measuredangle BPC$. To beat $\\measuredangle APB$, the other part, $\\measuredangle BPC$, must be more than 0.',
    small: 'True, but it doesn’t help. $\\measuredangle APC$ is $\\measuredangle APB$ plus $\\measuredangle BPC$, and $\\measuredangle BPC > 0$, so $\\measuredangle APC > \\measuredangle APB$.',
  };
  beat('which-part', {
    learn: 'So why must $\\measuredangle APC$ be greater than $\\measuredangle APB$? Tap the fact below that settles it: $\\measuredangle BPC > 0$, $\\measuredangle APB > 0$ or $\\measuredangle APC < 180^\\circ$.',
    teach: 'Tap the fact below that settles it.',
    ask: 'Why is $\\measuredangle APC > \\measuredangle APB$?',
    answer: '$\\measuredangle APC = \\measuredangle APB + \\measuredangle BPC$ and $\\measuredangle BPC > 0$.',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, WP_ITEMS));
    await ctx.play(cam(ctx, fanSpec(ctx, Object.assign({}, S.angIns, { bottom: w.inset().bottom })), { runTime: 0.8 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'bpc' });
    ctx.say(WHICH_SAY[pick], '$\\measuredangle BPC > 0$, so $\\measuredangle APC > \\measuredangle APB$.');
    await ctx.play(w.reveal('bpc'));
    const rows = S.rows;
    await ctx.play(AnimGroup([S.fan.bpc.flash(), Write(rows.by('pos'), { runTime: 0.9 })]));
    // drop the piece that is more than 0: a copy of the equation loses "+ ∡BPC" and its = turns into >
    await fadeAway(ctx, [S.angQ], 0.4);
    S.angQ = null;
    const eq = rows.by('eq'), copy = new Label(SPLIT, { space: 'hud', at: eq.at.slice(), size: eq.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(TransformMatchingTex(copy, rows.by('res'), { key: [['=', '>']], runTime: 1.4 }));
    await ctx.play(Indicate(rows.by('res'), { scale: 1.2, runTime: 0.8 }));
  });

  // ================================================================== sweep: turn ray PB, the whole still wins
  const SWEEP = { range: [FAN.A + 12, FAN.C - 12], near: 18, need: 2 }; // 12° short of each side keeps the labels apart
  beat('sweep', {
    learn: 'Turn ray $PB$ yourself: drag the gray circle at its tip close to $PA$, then close to $PC$. Watch the measures above.',
    teach: 'Drag ray $PB$ close to $PA$, then close to $PC$.',
    ask: 'Wherever ray PB points between PA and PC, which is bigger, ∡APC or ∡APB? Why?',
    answer: '∡APC, always: ∡BPC stays above 0°, however small, so the whole beats the part. In the same way ∡APB > 0 gives ∡APC > ∡BPC.',
  }, async (ctx) => {
    ctx.say();
    if (S.opts) await ctx.play(S.opts.hide());
    S.opts = null;
    const ui = ctx.uiScale, f = S.fan, nums = S.rows.by('nums');
    await ctx.play(cam(ctx, fanSpec(ctx, Object.assign({}, S.angIns, { bottom: Math.round(30 * ui) })), { runTime: 0.7 }));
    const seen = new Set();
    const count = () => `places tried: ${seen.size} of ${SWEEP.need}`;
    S.counter = T(count(), [centerX(ctx), ctx.size.h - ctx.insets.bottom - 16 * ui], { size: ctx.narrow ? 15 : 17, color: K.muted });
    const w = (S.drag = f.fan.drag('B', { range: SWEEP.range, label: 'Ray PB: drag its tip to turn it between PA and PC' }));
    let told = false;
    w.on(() => {
      // the parts are rounded so that they always add up to the whole, 115°
      const p = Math.round(f.fan.angle('A', 'B')), q = (FAN.C - FAN.A) - p;
      nums.setContent(NUMS(p, q));
      if (p <= SWEEP.near) seen.add('A');
      if (q <= SWEEP.near) seen.add('C');
      S.counter.setContent(count());
      if (!told && seen.size >= SWEEP.need) {
        told = true;
        ctx.say('Wherever $PB$ is, $\\measuredangle BPC > 0$, so $\\measuredangle APC > \\measuredangle APB$. In the same way, $\\measuredangle APB > 0$ gives $\\measuredangle APC > \\measuredangle BPC$.', 'Wherever $PB$ is, the whole wins.');
      }
      ctx.scene.requestRender();
      ctx.poke();
    });
    if (ctx.rebuilding) { ctx.scene.add(S.counter); w.lock(); return; }
    await ctx.play(AnimGroup([FadeIn(S.counter, { runTime: 0.6 }), Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 })]));
    await ctx.explore({ done: () => seen.size >= SWEEP.need, progress: () => seen.size });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 27. whole-part: the property
  const WP_BAR = { a: 2.0, b: 1.5 };
  beat('whole-part', {
    learn: 'This is the *whole greater than its part* property: if $c = a + b$ and $b > 0$, then $c > a$. The whole is $a$ plus a piece more than 0.',
    teach: 'Whole greater than its part.',
    ask: 'State the whole greater than its part property.',
    answer: 'If $c = a + b$ and $b > 0$, then $c > a$.',
  }, async (ctx) => {
    ctx.say();
    if (S.opts) await ctx.play(S.opts.hide());
    S.opts = null;
    await fadeAway(ctx, [S.rows, S.drag && S.drag.mobs, S.counter], 0.5);
    S.drag = S.counter = null;
    const plan = rowsPlan(ctx, [[{ text: 'whole greater than its part', key: 'name' }], [{ tex: `\\text{If }${C()}=${A()}+${B()}\\text{ and }${B()}>0,\\text{ then }${C()}>${A()}.`, key: 'stmt', split: true }]]);
    const n = ctx.narrow, bx = n ? 1.2 : 7.0, by = n ? -5.2 : 0;
    const box = n ? { x0: -3.0, x1: 5.4, y0: -5.4, y1: 4.0 } : { x0: -3.0, x1: 8.6, y0: -0.5, y1: 4.0 };
    await ctx.play(cam(ctx, Object.assign(box, { topPx: 14, botPx: 22, ins: { top: plan.height }, maxS: 70 }), { runTime: 1 }));
    const rows = (S.rows = rowsMake(ctx, plan));
    await ctx.play(Write(rows.by('name'), { runTime: 0.9 }));
    await ctx.play(Write(rows.by('stmt'), { runTime: 1.2 }));
    // a bar c built of a piece a with a piece b on top
    const pa = FIG.bar(ctx, { x: bx, y0: by, h: WP_BAR.a, w: 1.2 }, K.a, A(), { side: 'mid' });
    const pb = FIG.bar(ctx, { x: bx, y0: by + WP_BAR.a, h: WP_BAR.b, w: 1.2 }, K.b, B(), { side: 'mid' });
    const whole = FIG.bar(ctx, { x: bx, y0: by, h: WP_BAR.a + WP_BAR.b, w: 1.2 }, K.c, C(), { side: 'left', fill: 0 });
    whole.rect.style.width = 3; whole.rect.z = 10;
    S.wpBar = [pa, pb, whole];
    await ctx.play(LaggedStart([pa.show(0.6), pb.show(0.6), whole.show(0.8)], { lagRatio: 0.6 }));
    await ctx.play(AnimGroup([Indicate(pb.lab, { scale: 1.5 }), ShowPassingFlash(pb.rect, { color: K.b, strokeWidth: 6, runTime: 0.9 })]));
  });

  // ================================================================== 32. example: 12 = 3 + 9
  const U = 0.4; // world units per 1 in the number bars
  const numSpec = (ins) => ({ x0: -2.6, x1: 2.8, y0: 0, y1: 12 * U, topPx: 12, botPx: 12, ins, maxS: 80 });
  function wholeBar(ctx, whole, p, q, o = {}) {
    // the whole (periwinkle outline) made of the first part p (gold) with the second part q (pink) on top
    const x = 0;
    const pa = FIG.bar(ctx, { x, y0: 0, h: p * U, w: 1.2 }, K.a, A(String(p)), { side: 'right' });
    const pb = FIG.bar(ctx, { x, y0: p * U, h: q * U, w: 1.2 }, K.b, B(String(q)), { side: 'right' });
    const wh = FIG.bar(ctx, { x, y0: 0, h: whole * U, w: 1.2 }, K.c, C(String(whole)), { side: 'left', fill: 0 });
    wh.rect.style.width = 3; wh.rect.z = 10;
    void o;
    return [pa, pb, wh];
  }
  beat('example', {
    learn: 'Try it on numbers: $12 = 3 + 9$. Both parts are more than 0, so $12$ beats each: $12 > 3$ because $9 > 0$, and $12 > 9$ because $3 > 0$.',
    teach: '$12 = 3 + 9$ gives two inequalities.',
    ask: 'Which inequalities follow from $12 = 3 + 9$?',
    answer: '$12 > 3$ (because $9 > 0$) and $12 > 9$ (because $3 > 0$).',
  }, async (ctx) => {
    await wipe(ctx);
    // the numbers take their pieces' colors in the words: 12 the whole, 3 and 9 the parts
    ctx.tint([['12', K.c, 'tex'], ['3', K.a, 'tex'], ['9', K.b, 'tex']]);
    ctx.say();
    const plan = rowsPlan(ctx, [[{ tex: `${C('12')}=${A('3')}+${B('9')}`, key: 'eq' }], [{ tex: `${C('12')}>${A('3')},\\text{ because }${B('9')}>0`, key: 'r1' }, { tex: `${C('12')}>${B('9')},\\text{ because }${A('3')}>0`, key: 'r2' }]]);
    camNow(ctx, numSpec({ top: plan.height }));
    const rows = (S.rows = rowsMake(ctx, plan));
    await ctx.play(Write(rows.by('eq'), { runTime: 0.8 }));
    const [pa, pb, wh] = (S.numBar = wholeBar(ctx, 12, 3, 9));
    await ctx.play(LaggedStart([pa.show(0.6), pb.show(0.6), wh.show(0.8)], { lagRatio: 0.6 }));
    // a copy of the equation drops its "+ 9" and its = turns into >: the 9 moves over to become the reason
    const eq = rows.by('eq'), copy = new Label(`${C('12')}=${A('3')}+${B('9')}`, { space: 'hud', at: eq.at.slice(), size: eq.size, z: 31 });
    ctx.scene.add(copy);
    await ctx.play(AnimGroup([ShowPassingFlash(pb.rect, { color: K.b, strokeWidth: 6, runTime: 0.8 }), TransformMatchingTex(copy, rows.by('r1'), { key: [['=', '>']], runTime: 1.4 })]));
    await ctx.play(AnimGroup([ShowPassingFlash(pa.rect, { color: K.a, strokeWidth: 6, runTime: 0.8 }), Write(rows.by('r2'), { runTime: 0.9 })]));
  });

  // ================================================================== 33. your turn: 7 = -4 + 11
  const YT_ITEMS = [{ id: 'neg', text: '7 > −4 only' }, { id: 'eleven', text: '7 > 11 only' }, { id: 'both', text: 'Both' }];
  const YT_SAY = {
    neg: 'Right. $11 > 0$, so $7 > -4$. But $-4$ is not more than 0, so the rule says nothing about $7$ and $11$; in fact $7 < 11$.',
    both: 'Not both: $7 > 11$ is false! The rule needs the other part above 0, and $-4$ isn’t. Adding $-4$ to $11$ makes it smaller: $7$.',
    eleven: '$7 > 11$ is false. The rule needs the other part above 0: $11 > 0$ gives $7 > -4$, but $-4 < 0$ gives nothing about 11.',
  };
  const ytPlan = (ctx) => rowsPlan(ctx, [[{ tex: `${C('7')}=${A('-4')}+${B('11')}`, key: 'eq' }], [{ tex: `${tc(K.truth, '11>0')},\\text{ so }${tc(K.truth, '7>-4')}`, key: 'res' }], [{ tex: `${B('11')}+(${A('-4')})=${C('7')}<${B('11')}`, key: 'why' }]]);
  beat('your-turn', {
    learn: 'Your turn: $7 = -4 + 11$. What does the whole greater than its part property give? Tap $7 > -4$ only, $7 > 11$ only or Both.',
    teach: 'Tap $7 > -4$ only, $7 > 11$ only or Both.',
    ask: 'Which inequality follows from $7 = -4 + 11$, and why not the other?',
    answer: '$7 > -4$, because $11 > 0$. Not $7 > 11$: that would need $-4 > 0$.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.tint([['12', null], ['3', null], ['9', null], ['7', K.c, 'tex'], ['-4', K.a, 'tex'], ['11', K.b, 'tex']]);
    ctx.say();
    const w = (S.opts = options(ctx, YT_ITEMS, { markWrong: true }));
    const plan = ytPlan(ctx);
    S.ytTop = plan.height;
    const free0 = ctx.insets.top, free1 = ctx.size.h - ctx.insets.bottom - w.inset().bottom;
    const yMid = Math.max(rowsTop(ctx), (free0 + free1) / 2 - plan.height / 2);
    S.ytShift = rowsTop(ctx) - yMid;
    const rows = (S.rows = rowsMake(ctx, plan, yMid));
    camNow(ctx, numSpec({ top: plan.height, bottom: w.inset().bottom }));
    await ctx.play(Write(rows.by('eq'), { runTime: 0.9 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'neg' });
    ctx.say(YT_SAY[pick], 'Only $7 > -4$.');
    await ctx.play(w.reveal('neg'));
    await ctx.play(Write(rows.by('res'), { runTime: 0.9 }));
  });

  // ================================================================== 34. your-turn-why: adding -4 goes down
  beat('your-turn-why', {
    learn: 'Start at $11$ and add $-4$, which means go down 4, to $7$, below $11$. A part below 0 pulls the sum down: the whole, $7$, is less than its part $11$.',
    teach: '$11 + (-4) = 7$, less than 11.',
    ask: 'Why is the "whole" 7 smaller than its "part" 11?',
    answer: 'The other part, $-4$, is negative, so adding it makes the sum smaller.',
  }, async (ctx) => {
    ctx.say();
    if (S.opts) await ctx.play(S.opts.hide());
    S.opts = null;
    // the rows rise to the top, making room for the picture
    const up = S.rows.filter(hasKid), dy = S.ytShift || 0;
    for (const m of S.rows) if (!hasKid(m)) m.at = [m.at[0], m.at[1] + dy];
    await ctx.play(AnimGroup([cam(ctx, numSpec({ top: S.ytTop }), { runTime: 0.8 }), ...up.map((m) => Transform(m, { at: [m.at[0], m.at[1] + dy] }, { runTime: 0.8 }))]));
    const ui = ctx.uiScale, n = ctx.narrow;
    // a vertical scale from 0 to 12
    const ax = -1.3;
    const axis = Line([ax, 0], [ax, 12 * U + 0.2], { stroke: K.muted, width: 1.5, z: 4 });
    const ticks = Array.from({ length: 13 }, (_, i) => Line([ax - 0.12, i * U], [ax + 0.12, i * U], { stroke: K.muted, width: 1.2, z: 4 }));
    const num = (v, color) => new Label(String(v), { at: [ax, v * U], dx: -16 * ui, size: n ? 14 : 16, color, z: 20, align: 'right' });
    const nums = [num(0, K.muted), num(11, K.b)];
    S.scale = [axis, ...ticks, ...nums];
    await ctx.play(AnimGroup([Create(axis, { runTime: 0.8 }), LaggedStart(ticks.map((t) => Create(t, { runTime: 0.2 })), { lagRatio: 0.3 })]));
    const bar = FIG.bar(ctx, { x: 0, y0: 0, h: 0, w: 1.1 }, K.b, '');
    ctx.scene.add(bar.rect);
    await ctx.play(AnimGroup([grow(bar, 11 * U, 1.1), Write(nums[0], { runTime: 0.3 })]));
    await ctx.play(Write(nums[1], { runTime: 0.4 }));
    // -4 runs down from the top of 11 and stops at 7
    const st = { t: 0 }, x = 0.95;
    const arrow = new PathMob([[x, 11 * U], [x, 11 * U]], { stroke: K.a, width: 3, z: 14 });
    arrow.addUpdater((m) => { m.pts = [[x, 11 * U], [x, (11 - 4 * st.t) * U]]; });
    const head = W.chevron(() => [x, (11 - 4 * st.t) * U], [0, -1], { stroke: K.a, width: 3, z: 14, len: 11 });
    const lab = new Label(A('-4'), { at: [x, 9 * U], dx: 22 * ui, size: n ? 17 : 19, z: 20, align: 'left' });
    ctx.scene.add(arrow, head);
    await ctx.play(new Anim({ runTime: 1.4 }, { update: (a) => { st.t = a; }, finish: () => { st.t = 1; } }));
    await ctx.play(Write(lab, { runTime: 0.4 }));
    const mark = Line([ax - 0.25, 7 * U], [0.7, 7 * U], { stroke: K.c, width: 3, z: 15 });
    const seven = num(7, K.c);
    S.ytWhy = [bar.rect, arrow, head, lab, mark, seven];
    await ctx.play(AnimGroup([Create(mark, { runTime: 0.6 }), Write(seven, { runTime: 0.5 })]));
    await ctx.play(Write(S.rows.by('why'), { runTime: 1 }));
  });

  // ================================================================== 35. resolve: back at the bar
  beat('resolve', {
    learn: 'Back at the bar, the little man and $c$ trade places. Now they stand as $c > b$ reads: the taller fellow on the left, as the bartender wants.',
    teach: 'Back to the bar: $c > b$, the taller on the left.',
    ask: 'What does the bartender want the little man and his right-hand neighbor to do, and why?',
    answer: 'Trade places, so that they stand as c > b reads: the taller man, c, on the left. Then every man is taller than the man on his right.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.tint([['7', null], ['-4', null], ['11', null]]);
    ctx.say();
    // the whole bar again, the bartender included; the letters under the feet need room below the floor
    const n = ctx.narrow;
    camNow(ctx, barSpec(ctx, {}, { y1: 8.0, botPx: 34 }));
    const { scene, men } = buildBar(ctx);
    await ctx.play(AnimGroup([FIG.drawBar(scene), drawMen(men, 0.7)]));
    const lb = FIG.footLetter(ctx, men[LM].st, 'b', K.b), lc = FIG.footLetter(ctx, men[LM + 1].st, 'c', K.c);
    S.resLetters = [lb, lc];
    await ctx.play(AnimGroup([Write(lb, { runTime: 0.5 }), Write(lc, { runTime: 0.5 })]));
    // the little man and c trade places: c steps left, the little man steps right
    const xs = ORD.xs(n), slots = ORD.fixedSlots(ORD.HEIGHTS);
    men[LM].body.z = 9;
    await ctx.play(AnimGroup(slots.map((who, place) => FIG.tweenSt(men[who].st, { x: xs[place] }, { runTime: 1.8 }))));
    // "c > b" above the pair, in the order they now stand
    const y = Math.max(ORD.HEIGHTS[LM], ORD.HEIGHTS[LM + 1]) + 0.9;
    S.cb = new Label(`${C()}>${B()}`, { at: [(xs[LM] + xs[LM + 1]) / 2, y], size: n ? 21 : 25, z: 22 });
    await ctx.play(Write(S.cb, { runTime: 0.8 }));
    // the head-to-head lines of the guess again: now every one slopes down
    const order = slots.map((who) => men[who]);
    S.slopes = order.slice(0, -1).map((p, i) => Line(p.head(), order[i + 1].head(), { stroke: K.text, width: 1.4, dash: '5 5', z: 14 }));
    await ctx.play(LaggedStart(S.slopes.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(Indicate(S.cb, { scale: 1.3, runTime: 0.8 }));
  });

  // ================================================================== 36. takeaway
  const KEEP = [
    'Three possibilities: exactly one of $a < b$, $a = b$, $a > b$ is true.',
    'Transitive: if $a > b$ and $b > c$, then $a > c$.',
    'Substitution: an equal number can take another’s place.',
    'Adding or subtracting the same number keeps the order, and so does adding the bigger number to the bigger side.',
    'Multiplying or dividing by a positive number keeps the order.',
    'Whole greater than its part: if $c = a + b$ and $b > 0$, then $c > a$.',
    'Transitive, addition and subtraction work with $<$ too: read each $<$ from the right.',
  ];
  beat('takeaway', {
    learn: 'Each rule turns a true inequality into another true one, given a positive multiplier or divisor and the other part above 0.',
    teach: 'What to keep from this lesson.',
    ask: 'List the properties of inequality from this lesson.',
    answer: 'Three possibilities; transitive; substitution; addition and subtraction; multiplication and division by a positive number; whole greater than its part (the other part must be above 0); transitive, addition and subtraction with $<$ as well.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 720 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 24 : 34) * ui;
    const availH = ctx.size.h - i.top - i.bottom - 16 * ui;
    // the list shrinks until it fits the stage; each line is words with $math$ in it, and the math never breaks
    const keep = KEEP;
    let size = n ? 15 : 18, hs, gap, total;
    for (;;) {
      hs = keep.map((s) => richMeasure(s, size * ui, width - numW).h || size * ui * 1.25);
      gap = (n ? 8 : 10) * ui;
      total = hs.reduce((a, b) => a + b, 0) + gap * (KEEP.length - 1);
      if (total <= availH || size <= 12) break;
      size -= 0.5;
    }
    let y = Math.max(i.top + 8 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = keep.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 1, color: K.muted }),
        Rich(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: width - numW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.4 }), Write(r[1], { runTime: 0.9 })])), { lagRatio: 0.55 }));
  });

  // ================================================================== 37. teaser
  beat('teaser', {
    learn: 'Next: a strange object flies over two watchers, each following it with a line of sight. Whose line makes the bigger angle with the ground?',
    teach: 'Next: The Exterior Angle Theorem.',
    ask: 'Which watcher\'s line of sight might make the bigger angle with the ground?',
    answer: 'Open; the next lesson shows it is always the watcher nearer the object, on the right (B there): an exterior angle of a triangle.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const n = ctx.narrow;
    const box = n ? { x0: -6.5, x1: 6.5, y0: -0.6, y1: 6.4 } : { x0: -11, x1: 11, y0: -0.6, y1: 6.4 };
    camNow(ctx, Object.assign({}, box, { topPx: 6, botPx: 6 }));
    // the ground, two small watchers
    const ground = Line([box.x0, 0], [box.x1, 0], { stroke: K.text, width: 2, z: 5 });
    const hatch = [];
    for (let x = box.x0 + 0.3; x < box.x1; x += 0.8) hatch.push(Line([x, 0], [x - 0.3, -0.35], { stroke: K.muted, width: 1, z: 2 }));
    const wA = FIG.watcher(ctx, -3), wB = FIG.watcher(ctx, 3);
    await ctx.play(AnimGroup([Create(ground, { runTime: 1 }), LaggedStart(hatch.map((h) => Create(h, { runTime: 0.3 })), { lagRatio: 0.05 })]));
    await ctx.play(LaggedStart([Create(wA, { runTime: 0.7 }), Create(wB, { runTime: 0.7 })], { lagRatio: 0.5 }));
    // the saucer glides over from left to right and out of sight
    const st = { x: box.x0 - 2 };
    const disc = new PathMob(FIG.saucerPts(st.x, 5), { closed: true, stroke: K.text, width: 2, z: 10, style: { fill: '#000000', fillOpacity: 1 } });
    disc.addUpdater((m) => { m.pts = FIG.saucerPts(st.x, 5); });
    const dome = new PathMob(FIG.domePts(st.x, 5), { stroke: K.text, width: 2, z: 11 });
    dome.addUpdater((m) => { m.pts = FIG.domePts(st.x, 5); });
    ctx.scene.add(disc, dome);
    const stop = n ? 4.4 : 7;
    await ctx.play(new Anim({ runTime: 3.2 }, { update: (a) => { st.x = lerp(box.x0 - 2, stop, a); }, finish: () => { st.x = stop; } }));
    // each watcher follows it with a line of sight
    const sight = [-3, 3].map((x) => Line([x, 1.5], [stop, 5], { stroke: K.muted, width: 1.6, dash: '6 5', z: 6 }));
    await ctx.play(LaggedStart(sight.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.5 }));
  });

  root.LESSON = { title: 'Properties of Inequality', beats, tint: TINT };
})(window);
