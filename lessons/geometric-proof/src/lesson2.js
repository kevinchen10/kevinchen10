// The lesson, part 2: steps 12–20 (the chain, axioms, the street grid confession, the hook
// resolved, Heron's river, and the teaser). Uses the shared kit and stage objects from part 1.
(function (root) {
  const { Line, Poly, Arc, Dot, Glyph, Label, Text, VGroup, Create, Uncreate, Write, FadeIn, FadeOut,
    Transform, Rotate, MoveAlong, ShowPassingFlash, Indicate, LaggedStart, Succession, AnimGroup, Track, rate } = E;
  const { K, S, T, REG, fs, fmt, ptLabel, hudText, arcAt, arcMid, toHud, col, scoreLine } = root.LESSON_KIT;
  const { A, C, B, D } = G.LAWN;
  const beats = root.LESSON;
  const beat = (id, run, extra = {}) => beats.push(Object.assign({ id, run }, extra));
  const rect = (x, y, w, h, o = {}) => Poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], Object.assign({ space: 'hud', closed: true, stroke: K.muted, width: 1.5, join: 'round' }, o));
  const safeCaption = (ctx, s) => { try { ctx.caption(s); } catch (e) { /* the beat has moved on */ } };

  // ------------------------------------------------------------------ the four supports (chips)
  const CHIP_TEXT = ['① swinging keeps the length', '② equal sides, equal angles', '③ a whole beats its part', '④ bigger angle, bigger side'];
  const CHIP_POINT = [[55, 0], D, B, [35, 0]];
  function chipBoxes(ctx) {
    const w = ctx.size.w, narrow = ctx.narrow, cols = narrow ? 2 : 4, gap = 10;
    const cw = Math.min(220, (w - 32 - (cols - 1) * gap) / cols), ch = narrow ? 44 : 48;
    const x0 = (w - (cols * cw + (cols - 1) * gap)) / 2;
    const boxes = [0, 1, 2, 3].map((i) => ({ x: x0 + (i % cols) * (cw + gap), y: 10 + Math.floor(i / cols) * (ch + gap), w: cw, h: ch }));
    return { boxes, height: 10 + (narrow ? 2 * ch + gap : ch) + 14 };
  }
  function makeChips(ctx, withLinks) {
    const { boxes, height } = chipBoxes(ctx);
    const chips = boxes.map((b, i) => {
      const box = rect(b.x, b.y, b.w, b.h, { z: 20 });
      const txt = Text(CHIP_TEXT[i], { space: 'hud', at: [b.x + b.w / 2, b.y + b.h / 2], width: b.w - 12, size: ctx.narrow ? 13.5 : 15, z: 21 });
      let link = null;
      if (withLinks) {
        link = Poly([[0, 0], [0, 0]], { space: 'hud', stroke: K.muted, width: 1, opacity: 0.6, dash: '2 4', z: 19 });
        link.addUpdater((m) => { m.pts = [[b.x + b.w / 2, b.y + b.h], toHud(CHIP_POINT[i])]; });
      }
      return { id: String(i + 1), box, txt, link, b };
    });
    return { chips, height };
  }
  beat('supports', async (ctx) => {
    ctx.caption('Every step leaned on something that came before it. That’s all a proof is: a chain where each link hangs on an earlier one.');
    const { chips, height } = makeChips(ctx, true);
    S.chips = chips; S.chipsH = height;
    await ctx.play(FadeOut([S.result, S.i20, S.sum, S.sumBr].filter(Boolean), { runTime: 0.5 }), ctx.frame(REG.abd, { pad: 20, insets: { top: height } }));
    await ctx.play(LaggedStart(chips.map((c) => new AnimGroup([Create(c.box, { runTime: 0.8 }), FadeIn(c.txt), Create(c.link, { runTime: 0.8 })])), { lagRatio: 0.3 }));
  });

  // ------------------------------------------------------------------ 13. keep asking why (guess)
  const REGRESS = [
    { id: 'forever', title: 'it goes on forever', why: 'Then nothing ever finishes being proved.' },
    { id: 'loop', title: 'it comes back round to where it started', why: 'That’s circular: “straight is shortest because straight is shortest.”' },
    { id: 'stops', title: 'it stops somewhere', why: 'Mathematics stops on purpose, at a short written list everyone agrees to accept.' },
  ];
  function optionBoxes(ctx, n) {
    const w = ctx.size.w, h = ctx.size.h;
    if (ctx.narrow) {
      const bh = 64, gap = 8, top = h - n * bh - (n - 1) * gap - 10;
      return { boxes: [...Array(n)].map((_, i) => ({ x: 16, y: top + i * (bh + gap), w: w - 32, h: bh })), height: h - top + 10 };
    }
    const gap = 12, bw = Math.min(300, (w - 32 - (n - 1) * gap) / n), bh = 78;
    const x0 = (w - (n * bw + (n - 1) * gap)) / 2, y = h - bh - 12;
    return { boxes: [...Array(n)].map((_, i) => ({ x: x0 + i * (bw + gap), y, w: bw, h: bh })), height: bh + 24 };
  }
  beat('regress', async (ctx) => {
    ctx.caption('But each of those facts needs its own reason, and each reason needs another. Keep asking why. What happens? Pick one.');
    const { boxes, height } = optionBoxes(ctx, 3);
    await ctx.play(ctx.frame(REG.abd, { pad: 16, insets: { top: S.chipsH, bottom: height } }));
    const opts = REGRESS.map((o, i) => {
      const b = boxes[i];
      const box = rect(b.x, b.y, b.w, b.h, { z: 20 });
      const title = Text(o.title, { space: 'hud', at: [b.x + b.w / 2, b.y + 8], valign: 'top', width: b.w - 16, size: ctx.narrow ? 14.5 : 16, z: 21 });
      const why = Text(o.why, { space: 'hud', at: [b.x + b.w / 2, b.y + b.h - 6], valign: 'bottom', width: b.w - 16, size: ctx.narrow ? 12.5 : 13.5, color: K.muted, z: 21 });
      return { o, b, box, title, why };
    });
    S.regress = opts;
    await ctx.play(LaggedStart(opts.map((p) => new AnimGroup([Create(p.box, { runTime: 0.6 }), FadeIn(p.title)])), { lagRatio: 0.25 }));
    const w = W.choice(ctx.scene, opts.map((p) => ({ id: p.o.id, mob: p.box, label: p.o.title })));
    const pick = await ctx.ask(w, { default: 'forever' });
    const t = opts.find((p) => p.o.id === 'stops');
    const blue = rect(t.b.x - 4, t.b.y - 4, t.b.w + 8, t.b.h + 8, { stroke: K.truth, width: 2.5, z: 22 });
    const pk = opts.find((p) => p.o.id === pick);
    const mk = W.mark([pk.b.x + pk.b.w - 14, pk.b.y + 14], pick === 'stops', { space: 'hud', size: 20 });
    await ctx.play(Create(blue, { runTime: 0.6 }), LaggedStart(opts.map((p) => FadeIn(p.why)), { lagRatio: 0.2 }), Create(mk, { runTime: 0.5 }));
    S.regressExtra = [blue, mk];
    ctx.caption('It has to stop, and mathematics chooses where, on purpose. It writes the stopping points down where everyone can see them.');
  }, { testDraft: 'loop' });

  // ------------------------------------------------------------------ 14. the tree of whys
  const NODES = {
    R: { label: `${T.a}+${T.b}>${T.c}`, tex: true, say: 'Elements I.20: in any triangle, two sides together are longer than the third.' },
    1: { label: '①', say: '① Elements I.3: you can cut off a copy of a given length. That’s why the swing keeps the length.' },
    2: { label: '②', say: '② Elements I.5: if a triangle has two equal sides, the angles across from them are equal.' },
    3: { label: '③', say: '③ Common Notion 5: the whole is greater than the part. This one is a starting fact already.' },
    4: { label: '④', say: '④ Elements I.19: in any triangle, the bigger angle faces the bigger side.' },
    I18: { label: 'I.18', say: 'Elements I.18: in any triangle, the bigger side faces the bigger angle.' },
    I16: { label: 'I.16', say: 'Elements I.16: an outside angle of a triangle beats either far inside angle.' },
    I15: { label: 'I.15', say: 'Elements I.15: when two lines cross, the opposite angles are equal.' },
    P1: { label: 'P1', ax: true, say: 'Postulate 1: you can draw a straight line between any two points.' },
    P2: { label: 'P2', ax: true, say: 'Postulate 2: you can extend a straight line as far as you like.' },
    P3: { label: 'P3', ax: true, say: 'Postulate 3: you can draw a circle with any center and any radius.' },
    P4: { label: 'P4', ax: true, say: 'Postulate 4: all right angles are equal.' },
    SAS: { label: 'SAS', ax: true, say: 'SAS: two sides and the angle between them fix a triangle. Euclid’s I.4, stated as an axiom today.' },
    CN5: { label: 'CN5', ax: true, say: 'Common Notion 5: the whole is greater than the part.' },
    P5: { label: 'P5', ax: true, dim: true, say: 'Postulate 5, the parallel postulate. Nothing in this tree uses it.' },
  };
  // Each fact points to what its proof uses (verified against Joyce and Heath; I.2, I.10, I.13 folded in).
  const EDGES = [['R', '1'], ['R', '2'], ['R', '3'], ['R', '4'], ['R', 'P1'], ['R', 'P2'], ['1', 'P1'], ['1', 'P2'], ['1', 'P3'],
    ['2', '1'], ['2', 'SAS'], ['3', 'CN5'], ['4', '2'], ['4', 'I18'], ['I18', '1'], ['I18', '2'], ['I18', 'I16'], ['I18', 'P1'],
    ['I16', '1'], ['I16', 'SAS'], ['I16', 'I15'], ['I16', 'P1'], ['I16', 'P2'], ['I15', 'P4']];
  const AXIOMS = ['P1', 'P2', 'P3', 'P4', 'SAS', 'CN5', 'P5'];
  function treeLayout(ctx) {
    const w = ctx.size.w, h = ctx.size.h, narrow = ctx.narrow;
    const top = 10, bottom = narrow ? 52 : 44, rows = 6, rowH = (h - top - bottom) / rows;
    const bh = Math.max(24, Math.min(32, rowH * 0.62)), bw = narrow ? 42 : 54;
    const y = (r) => top + rowH * (r + 0.5);
    const pos = { R: [w / 2, y(0), narrow ? 110 : 130] };
    ['1', '2', '3', '4'].forEach((k, i) => { pos[k] = [w * (0.14 + 0.22 * i), y(1), bw]; });
    pos.I18 = [w * 0.8, y(2), bw]; pos.I16 = [w * 0.8, y(3), bw]; pos.I15 = [w * 0.8, y(4), bw];
    const span = Math.min(w - 24, 7 * (bw + (narrow ? 8 : 26)));
    AXIOMS.forEach((k, i) => { pos[k] = [(w - span) / 2 + span * (i + 0.5) / 7, y(5), bw]; });
    return { pos, bh, rowH, h, w };
  }
  function buildTree(ctx, { interactive }) {
    const tl = treeLayout(ctx), { pos, bh, h, w } = tl;
    const nodes = {}, edges = [];
    for (const k in NODES) {
      const [x, y, bw] = pos[k], n = NODES[k];
      const box = rect(x - bw / 2, y - bh / 2, bw, bh, { stroke: n.ax ? K.text : K.muted, width: n.ax ? 1.8 : 1.4, z: 20, opacity: n.dim ? 0.3 : 1 });
      const lbl = n.tex ? new Label(n.label, { space: 'hud', at: [x, y], size: ctx.narrow ? 15 : 17, z: 21, opacity: n.dim ? 0.3 : 1 })
        : Text(n.label, { space: 'hud', at: [x, y], size: ctx.narrow ? 14 : 16, z: 21, opacity: n.dim ? 0.3 : 1 });
      nodes[k] = { box, lbl, x, y, bw };
    }
    for (const [a, b] of EDGES) {
      const p = nodes[a], q = nodes[b];
      let from, to;
      let pts;
      if (Math.abs(p.y - q.y) < 2 && Math.abs(q.x - p.x) > w * 0.3) {
        // same row, skipping a node: bow below the row
        from = [p.x, p.y + bh / 2]; to = [q.x, q.y + bh / 2];
        const c = [(p.x + q.x) / 2, p.y + bh / 2 + tl.rowH * 0.55];
        pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20, u = 1 - t; pts.push([u * u * from[0] + 2 * u * t * c[0] + t * t * to[0], u * u * from[1] + 2 * u * t * c[1] + t * t * to[1]]); }
      } else if (Math.abs(p.y - q.y) < 2) { const s = Math.sign(q.x - p.x); pts = [[p.x + s * p.bw / 2, p.y], [q.x - s * q.bw / 2, q.y]]; }
      else if (q.y > p.y) pts = [[p.x, p.y + bh / 2], [q.x, q.y - bh / 2]];
      else pts = [[p.x, p.y - bh / 2], [q.x, q.y + bh / 2]];
      edges.push({ a, b, line: Poly(pts, { space: 'hud', stroke: K.muted, width: 1.2, opacity: 0.8, z: 18 }) });
    }
    const axLabel = Text('axioms', { space: 'hud', at: [w / 2, nodes.P1.y + bh / 2 + 14], size: 15, color: K.text, z: 21 });
    const foot = Text(ctx.narrow ? 'tap a box to read it · simplified: I.2, I.10, I.13 folded in' : 'tap any box to read it · simplified: Euclid’s I.2, I.10 and I.13 are folded into the facts that use them',
      { space: 'hud', at: [w / 2, h - 10], valign: 'bottom', size: 12.5, color: K.muted, z: 21 });
    const tree = { nodes, edges, axLabel, foot };
    if (interactive) {
      for (const k in nodes) {
        const nd = nodes[k];
        nd.box.set({ hit: 'all' });
        const go = () => {
          safeCaption(ctx, NODES[k].say);
          const seen = new Set(), out = [];
          (function walk(x) { for (const e of edges) if (e.a === x && !seen.has(e)) { seen.add(e); out.push(e); walk(e.b); } })(k);
          ctx.scene.play(...out.map((e) => ShowPassingFlash(e.line, { runTime: 0.9, color: K.text, strokeWidth: 2.5, width: 0.5 })), Indicate(nd.box, { scale: 1.08, runTime: 0.5 })).catch(() => {});
        };
        tree.ready = () => {
          for (const kk in nodes) {
            const el = nodes[kk].box.el; if (!el || el.__wired) continue; el.__wired = true;
            el.setAttribute('tabindex', 0); el.setAttribute('role', 'button'); el.setAttribute('aria-label', NODES[kk].say); el.style.cursor = 'pointer';
          }
        };
        nd.go = go;
      }
    }
    return tree;
  }
  function wireTree(tree) {
    tree.ready && tree.ready();
    for (const k in tree.nodes) {
      const nd = tree.nodes[k], el = nd.box.el;
      if (!el || !nd.go || el.__clicks) continue; el.__clicks = true;
      el.addEventListener('click', nd.go);
      el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); nd.go(); } });
    }
  }
  const worldMobs = (ctx) => ctx.scene.mobs.filter((m) => m.space === 'world' && m.style.opacity > 0);
  beat('tree', async (ctx) => {
    ctx.caption('Follow every why down and they all end at the same short row: facts we agree to accept without proof. Those are **axioms**.');
    S.hiddenWorld = worldMobs(ctx);
    const chipStuff = S.chips.flatMap((c) => [c.box, c.txt, c.link]).concat((S.regress || []).flatMap((p) => [p.box, p.title, p.why]), S.regressExtra || []);
    await ctx.play(
      ...S.hiddenWorld.map((m) => Transform(m, { opacity: 0 }, { runTime: 0.6 })),
      FadeOut(chipStuff.filter((m) => m && !S.chips.some((c) => c.box === m || c.txt === m)), { runTime: 0.5 }),
    );
    const tree = buildTree(ctx, { interactive: true });
    S.tree = tree;
    // chips shrink into the four level-one nodes
    await ctx.play(...S.chips.map((c) => {
      const nd = tree.nodes[c.id];
      return new AnimGroup([Transform(c.box, { pts: nd.box.pts }), FadeOut(c.txt, { runTime: 0.4 })]);
    }), FadeIn(tree.nodes.R.box), FadeIn(tree.nodes.R.lbl));
    ctx.scene.remove(...S.chips.map((c) => c.box));
    ctx.scene.add(...['1', '2', '3', '4'].flatMap((k) => [tree.nodes[k].box, tree.nodes[k].lbl]));
    const order = ['I18', 'I16', 'I15', ...AXIOMS];
    await ctx.play(
      LaggedStart(tree.edges.map((e) => Create(e.line, { runTime: 0.7 })), { lagRatio: 0.12 }),
      LaggedStart(order.map((k) => new AnimGroup([Create(tree.nodes[k].box, { runTime: 0.6 }), FadeIn(tree.nodes[k].lbl)])), { lagRatio: 0.15 }),
    );
    await ctx.play(Write(tree.axLabel), FadeIn(tree.foot));
    wireTree(tree);
  });
  beat('tree-tap', async (ctx) => {
    ctx.caption('Tap any box to read it and see every path from it down to the axioms. Continue when you’re ready.');
    wireTree(S.tree);
    await ctx.play(ShowPassingFlash(S.tree.edges[0].line, { runTime: 0.8, color: K.text, strokeWidth: 2.5 }));
  });
  beat('archimedes', async (ctx) => {
    ctx.caption('Archimedes simply assumed straight is shortest; Euclid proved it for triangles. Either is fine, if you name your starting facts.');
    wireTree(S.tree);
    await ctx.play(Indicate(S.tree.nodes.R.box, { scale: 1.06 }));
  });

  // ------------------------------------------------------------------ 15. the street grid (guess)
  beat('grid', async (ctx) => {
    ctx.caption('Now a city where you can only walk along streets. Drag to where a rope as long as the shortest street route from A to B would run out.');
    const tr = S.tree;
    const treeMobs = [...Object.values(tr.nodes).flatMap((n) => [n.box, n.lbl]), ...tr.edges.map((e) => e.line), tr.axLabel, tr.foot];
    await ctx.play(FadeOut(treeMobs, { runTime: 0.6 }));
    const keep = [S.legA, S.legB, S.short, S.pA, S.pC, S.pB];
    ctx.frameNow([-12, -12, 82, 42], { pad: 20, insets: { top: 40 } });
    await ctx.play(...keep.map((m) => Transform(m, { opacity: 1 }, { runTime: 0.6 })));
    S.grid = [];
    for (let x = -10; x <= 80; x += 10) S.grid.push(Line([x, -10], [x, 40], { stroke: K.faint, width: 1.4, z: -1 }));
    for (let y = -10; y <= 40; y += 10) S.grid.push(Line([-10, y], [80, y], { stroke: K.faint, width: 1.4, z: -1 }));
    await ctx.play(LaggedStart(S.grid.map((g) => Create(g, { runTime: 0.8 })), { lagRatio: 0.05 }));
    S.blk = [new Label('4\\text{ blocks}', { at: [20, 0], dy: 22, color: K.a, size: fs(ctx) - 1 }), new Label('3\\text{ blocks}', { at: [40, 15], dx: 50, color: K.b, size: fs(ctx) - 1 })];
    await ctx.play(LaggedStart(S.blk.map((l) => Write(l)), { lagRatio: 0.3 }));
    const path = [A, C, B];
    const w = W.pathMarker(ctx.scene, path, { start: 18, label: 'Your guess: where the rope runs out, in meters along the path' });
    const score = scoreLine(ctx);
    w.on((v) => { if (v !== undefined) score.you(`${fmt(v / 10, 1)} blocks along`); });
    const v = await ctx.ask(w, { default: 50 });
    S.gridW = w; S.gridYou = score;
    const routes = [[A, [10, 0], [10, 10], [20, 10], [20, 20], [30, 20], [30, 30], B], [A, [0, 30], B], [A, [20, 0], [20, 30], B], [A, [30, 0], [30, 10], [40, 10], B]];
    S.routes = routes.map((r, i) => Poly(r, { stroke: K.c, width: 2.2, opacity: 0.85, z: 6 + i }));
    await ctx.play(LaggedStart(S.routes.map((r) => Create(r, { runTime: 1.2 })), { lagRatio: 0.3 }));
    const truth = new Dot(B, { r: 7, style: { fill: K.truth, stroke: 'none' }, z: 31 });
    await ctx.play(Create(truth, { runTime: 0.4 }), score.both(`${fmt(v / 10, 1)} blocks`, '7 blocks, all the way to B', Math.abs(v - 70) <= 7 ? true : null));
    S.gridTruth = [truth];
    ctx.caption(`You said ${fmt(v / 10, 1)} blocks. Any street route from A to B that never doubles back is 7 blocks, the same as going round the corner. The shortcut ties.`);
  }, { testDraft: 50 });

  // ------------------------------------------------------------------ 16. I have to confess (guess)
  beat('confess', async (ctx) => {
    ctx.caption('I have to confess: here the shortcut ties, yet the proof had no mistakes. So one of its four supports must fail on the grid. Which?');
    const gone = [...(S.routes || []), ...(S.gridTruth || []), ...(S.gridYou ? S.gridYou.mobs() : []), ...(S.gridW ? S.gridW.mobs : []), ...(S.blk || [])].filter(Boolean);
    const back = [S.cd, S.bd, S.pD].filter(Boolean);
    const { chips, height } = makeChips(ctx, false);
    S.chips2 = chips; S.chipsH = height;
    await ctx.play(FadeOut(gone, { runTime: 0.5 }), ...back.map((m) => Transform(m, { opacity: 1 })), ctx.frame([-12, -12, 82, 42], { pad: 16, insets: { top: height } }));
    await ctx.play(LaggedStart(chips.map((c) => new AnimGroup([Create(c.box, { runTime: 0.6 }), FadeIn(c.txt)])), { lagRatio: 0.2 }));
    const w = W.choice(ctx.scene, chips.map((c) => ({ id: c.id, mob: c.box, hit: c.box, label: CHIP_TEXT[c.id - 1] })));
    const pick = await ctx.ask(w, { default: '2' });
    S.confessPick = pick;
    ctx.caption('Let’s test each support on the grid, one at a time.');
  }, { testDraft: '2' });
  const chipMark = (ctx, id, ok) => { const c = S.chips2[+id - 1].b; return W.mark([c.x + c.w - 12, c.y + 12], ok, { space: 'hud', size: 18 }); };
  beat('check-1', async (ctx) => {
    ctx.caption('① holds. On the grid, everything 3 blocks from C forms a diamond, not a circle. Swing along it, and the end lands on D, still 3 blocks away.');
    const dia = Poly([D, B, [10, 0], [40, -30]], { closed: true, stroke: K.muted, width: 1.6, dash: '5 6', z: 3 });
    const end = new Dot(B, { r: 5, style: { fill: K.b, stroke: 'none' }, z: 9 });
    const arm = Line(C, B, { stroke: K.b, width: 3, z: 8 });
    arm.addUpdater(() => { arm.pts = [C, end.p]; });
    const rd = new Label('', { at: () => end.p, dx: -48, dy: -16, size: 15, color: K.b });
    rd.addUpdater(() => rd.setContent(`${fmt(G.taxi(C, end.p) / 10, 1)}\\text{ blocks}`));
    await ctx.play(Create(dia, { runTime: 1 }), ctx.frame([-12, -34, 82, 42], { pad: 14, insets: { top: S.chipsH } }));
    ctx.scene.add(arm, end, rd);
    await ctx.play(MoveAlong(end, [B, D], { runTime: 1.8, rateFunc: rate.smooth }));
    S.c1 = [dia, arm, end, rd];
    S.m1 = chipMark(ctx, 1, true);
    await ctx.play(Create(S.m1, { runTime: 0.5 }));
  });
  beat('check-23', async (ctx) => {
    ctx.caption('② holds: 45° and 45°. ③ holds: the whole angle at B, about 98°, is bigger than its 45° part.');
    await ctx.play(FadeOut(S.c1, { runTime: 0.4 }), ctx.frame([-12, -12, 82, 42], { pad: 16, insets: { top: S.chipsH } }));
    const aB = arcAt(B, C, D, { z: 8 }), aD = arcAt(D, C, B, { z: 8 });
    const lB = new Label(col('x', '45^\\circ'), { at: arcMid(B, C, D, 58), size: 15 }), lD = new Label(col('x', '45^\\circ'), { at: arcMid(D, C, B, 58), size: 15 });
    await ctx.play(Create(aB), Create(aD), FadeIn([lB, lD]));
    S.m2 = chipMark(ctx, 2, true);
    await ctx.play(Create(S.m2, { runTime: 0.5 }));
    const whole = arcAt(B, A, D, { rpx: 24, stroke: K.text, width: 2, z: 8 });
    const lW = new Label('98^\\circ', { at: arcMid(B, A, D, 40), size: 15 });
    await ctx.play(Create(whole), FadeIn(lW));
    S.m3 = chipMark(ctx, 3, true);
    await ctx.play(Create(S.m3, { runTime: 0.5 }));
    S.c23 = [aB, aD, lB, lD, whole, lW];
  });
  beat('check-4', async (ctx) => {
    ctx.caption('④ fails. The 98° angle and the 45° angle face sides of the same length: 7 blocks each. A bigger angle, but not a bigger side.');
    const lAD = new Label(`AD = 7\\text{ blocks}`, { at: [25, 0], dy: 42, size: 15 });
    const lAB = new Label(`AB = 7\\text{ blocks}`, { at: [20, 15], dx: -40, dy: -12, size: 15, color: K.c });
    await ctx.play(ShowPassingFlash(Line(A, D, { width: 4 }), { color: K.text, width: 0.4 }), ShowPassingFlash(Line(A, B, { width: 4 }), { color: K.text, width: 0.4 }), FadeIn([lAD, lAB]));
    S.m4 = chipMark(ctx, 4, false);
    const c4 = S.chips2[3].b;
    S.blue4 = rect(c4.x - 4, c4.y - 4, c4.w + 8, c4.h + 8, { stroke: K.truth, width: 2.5, z: 22 });
    await ctx.play(Create(S.m4, { runTime: 0.5 }), Create(S.blue4, { runTime: 0.6 }));
    S.c4 = [lAD, lAB];
    const sym = ['①', '②', '③', '④'][+S.confessPick - 1] || '?';
    S.score16 = scoreLine(ctx, S.chipsH + 2);
    await ctx.play(ctx.frame([-12, -12, 82, 42], { pad: 16, insets: { top: S.chipsH + 30 } }), S.score16.both(sym, '④', S.confessPick === '4'));
    if (S.confessPick === '4') safeCaption(ctx, 'You picked ④, and it’s the one that fails: the 98° and 45° angles face sides of the same length, 7 blocks each.');
    else safeCaption(ctx, `④ fails: the 98° and 45° angles face sides of 7 blocks each. ${sym}, your pick, holds here; the green check is for the support, not your guess.`);
  });

  // ------------------------------------------------------------------ 17. why ④ broke; the refined rule
  beat('why-4', async (ctx) => {
    ctx.caption('Ask why again. ④ rests on ②, and ② rests on SAS: shapes move without stretching. ② only passed because our triangle is square.');
    await ctx.play(Indicate(S.chips2[1].box, { scale: 1.06 }), Indicate(S.chips2[3].box, { scale: 1.06 }));
  });
  beat('tilt', async (ctx) => {
    ctx.caption('Tilt it and ② breaks: both sides here are 6 blocks, yet the angles at their ends are 45° and 90°. ④’s proof uses a tilted one.');
    const figure = [S.legA, S.legB, S.short, S.cd, S.bd, S.pA, S.pB, S.pC, S.pD, ...(S.c23 || []), ...(S.c4 || [])].filter((m) => m && m.scene);
    S.tiltDim = figure;
    const V = [5, 4], P = [65, 4], Q = [35, 34]; // both sides 6 blocks along the streets
    const vp = Line(V, P, { stroke: K.text, width: 3, z: 12 }), vq = Line(V, Q, { stroke: K.text, width: 3, z: 12 }), pq = Line(P, Q, { stroke: K.muted, width: 2, dash: '5 5', z: 12 });
    const l1 = new Label('6\\text{ blocks}', { at: G.lerpPt(V, P, 0.5), dy: 20, size: 15 }), l2 = new Label('6\\text{ blocks}', { at: G.lerpPt(V, Q, 0.5), dx: -44, dy: -8, size: 15 });
    const aP = arcAt(P, V, Q, { stroke: K.text, z: 13 }), aQ = arcAt(Q, V, P, { stroke: K.text, z: 13 });
    const tP = new Label('45^\\circ', { at: arcMid(P, V, Q, 52), size: 15 }), tQ = new Label('90^\\circ', { at: arcMid(Q, V, P, 52), size: 15 });
    S.tiltMobs = [vp, vq, pq, l1, l2, aP, aQ, tP, tQ];
    await ctx.play(...figure.map((m) => Transform(m, { opacity: 0.12 }, { runTime: 0.5 })));
    await ctx.play(Create(VGroup([vp, vq]), { runTime: 0.8 }), Create(pq, { runTime: 0.8 }), FadeIn([l1, l2]));
    await ctx.play(Create(aP), Create(aQ), FadeIn([tP, tQ]));
  });
  beat('stretch', async (ctx) => {
    ctx.caption('On the grid, turning stretches. Turn AB down onto a street and it shrinks from 7 blocks to 5. SAS is false here, and everything built on it wobbles.');
    await ctx.play(FadeOut([...(S.c23 || []), ...(S.c4 || []), ...(S.tiltMobs || [])], { runTime: 0.4 }),
      ...(S.tiltDim || []).filter((m) => m.scene).map((m) => Transform(m, { opacity: 1 }, { runTime: 0.5 })));
    S.tiltMobs = [];
    const ab = Line(A, B, { stroke: K.c, width: 4, z: 10 });
    const rd = new Label('', { at: () => ab.pts[1], dx: 46, dy: -14, size: 16, color: K.c });
    rd.addUpdater(() => rd.setContent(`${fmt(G.taxi(A, ab.pts[1]) / 10, 2)}\\text{ blocks}`));
    ctx.scene.add(ab, rd);
    await ctx.wait(0.4);
    await ctx.play(Rotate(ab, -Math.atan2(30, 40) * 180 / Math.PI, A, { runTime: 2.6 }));
    S.stretch = [ab, rd];
  });
  beat('refined', async (ctx) => {
    ctx.caption('So the rule gets refined. A bent path is never shorter. It’s strictly longer when the corner is off the line *and* shapes turn without stretching.');
    await ctx.play(FadeOut([...(S.stretch || []), ...S.chips2.flatMap((c) => [c.box, c.txt]), S.m1, S.m2, S.m3, S.m4, S.blue4, ...(S.score16 ? S.score16.mobs() : []), ...(S.tiltMobs || [])].filter(Boolean), { runTime: 0.5 }));
    const w = ctx.size.w;
    S.rule = [
      new Label(`${T.a}+${T.b} \\ge ${T.c}`, { space: 'hud', at: [w / 2, 34], size: ctx.narrow ? 22 : 26 }),
      new Label(`${T.a}+${T.b} > ${T.c}\\quad\\text{when } C \\notin AB \\text{ and SAS holds}`, { space: 'hud', at: [w / 2, 78], size: ctx.narrow ? 15 : 19 }),
    ];
    await ctx.play(ctx.frame([-12, -12, 82, 42], { pad: 16, insets: { top: 104 } }), LaggedStart(S.rule.map((l) => Write(l)), { lagRatio: 0.6 }));
  });

  // ------------------------------------------------------------------ 18. back to the lawn
  beat('resolve', async (ctx) => {
    ctx.caption('So why the bare line in the grass? On open ground, shapes turn without stretching. SAS holds, the swing works, and every bent path loses.');
    const off = [...(S.grid || []), ...(S.rule || []), S.cd, S.bd, S.pD].filter(Boolean);
    await ctx.play(FadeOut(off, { runTime: 0.6 }));
    await ctx.play(ctx.frame(REG.lawn, { pad: 28 }), ...S.grass.map((g) => Transform(g, { opacity: 1 }, { runTime: 0.8 })), Transform(S.worn, { opacity: 0.22 }));
    const walkers = [0, 1, 2, 3].map(() => new Dot(A, { r: 4, z: 8 }));
    await ctx.play(LaggedStart(walkers.map((d) => MoveAlong(d, [A, B], { runTime: 1.5 })), { lagRatio: 0.3 }));
    await ctx.play(FadeOut(walkers, { runTime: 0.3 }));
  });
  beat('feet', async (ctx) => {
    ctx.caption('People cutting that corner act out Proposition 20 with their feet. The donkey knew it was shorter, but not what that rests on, or where it fails.');
    S.donkey2 = new Glyph(GLYPH.donkey, { at: G.lerpPt(A, B, 0.35), size: 64, dy: -28, style: { stroke: K.text, width: 1.6 } });
    await ctx.play(Create(S.donkey2, { runTime: 1.2 }));
    await ctx.play(MoveAlong(S.donkey2, [G.lerpPt(A, B, 0.35), G.lerpPt(A, B, 0.9)], { runTime: 1.8, rateFunc: rate.smooth }));
  });

  // ------------------------------------------------------------------ 19. your turn: Heron's river
  const H = G.HERON, house = H.house, barn = H.barn, best = G.heronPoint(house, barn, 0);
  beat('heron', async (ctx) => {
    ctx.caption('Your turn. Walk from the house to the river, fill a bucket, then carry it to the barn. Where on the bank should you touch to walk the least?');
    const lawnStuff = ctx.scene.mobs.filter((m) => m.style.opacity > 0);
    await ctx.play(FadeOut(lawnStuff, { runTime: 0.5 }));
    await ctx.play(ctx.frame([104, -46, 236, 58], { pad: 16, runTime: 1.2, insets: { top: 40 } }));
    const bank = Line([H.bankX0 - 4, 0], [H.bankX1 + 4, 0], { stroke: K.text, width: 2 });
    const water = []; for (let i = 0; i < 14; i++) { const x = 108 + i * 9, y = -4 - (i % 3) * 4; water.push(Poly([[x, y], [x + 2, y + 0.8], [x + 4, y], [x + 6, y - 0.8]], { stroke: K.faint, width: 1.4 })); }
    const hG = new Glyph(GLYPH.house, { at: house, size: 52, dy: -28, style: { stroke: K.text, width: 1.6 } });
    const bG = new Glyph(GLYPH.barn, { at: barn, size: 58, dy: -31, style: { stroke: K.text, width: 1.6 } });
    const hD = new Dot(house, { r: 4 }), bD = new Dot(barn, { r: 4 });
    const dh = Line(house, [house[0], 0], { stroke: K.muted, width: 1.2, dash: '3 5' }), db = Line(barn, [barn[0], 0], { stroke: K.muted, width: 1.2, dash: '3 5' });
    const lh = new Label('20\\text{ m}', { at: [house[0], 10], dx: -26, size: 15, color: K.muted }), lb = new Label('40\\text{ m}', { at: [barn[0], 20], dx: 28, size: 15, color: K.muted });
    const lw = new Label('90\\text{ m}', { at: [165, 0], dy: 60, size: 15, color: K.muted });
    S.heron = [bank, ...water, hG, bG, hD, bD, dh, db, lh, lb, lw];
    await ctx.play(Create(bank, { runTime: 0.8 }), LaggedStart(water.map((m) => FadeIn(m)), { lagRatio: 0.05 }), Create(hG), Create(bG), FadeIn([hD, bD]));
    await ctx.play(Create(VGroup([dh, db]), { runTime: 0.6 }), FadeIn([lh, lb, lw]));
    const w = W.pathMarker(ctx.scene, [[H.bankX0, 0], [H.bankX1, 0]], { start: 100, label: 'Your guess: where to touch the bank' });
    const route = Poly([house, [210, 0], barn], { stroke: K.guess, width: 2, opacity: 0, z: 5 });
    const score = scoreLine(ctx);
    ctx.scene.add(route);
    const walk = (P) => G.dist(house, P) + G.dist(P, barn);
    w.on((v) => {
      if (v === undefined) return;
      const P = w.pointAt(v); route.pts = [house, P, barn]; route.set({ opacity: 0.9 });
      score.you(ctx.narrow ? `${fmt(P[0] - house[0])} m, ${fmt(walk(P), 1)} m walk` : `${fmt(P[0] - house[0])} m along, a ${fmt(walk(P), 1)} m walk`);
    });
    const hb = { x: 16, y: ctx.size.h - 50, w: 72, h: 36 };
    const hintBox = Poly([[hb.x, hb.y], [hb.x + hb.w, hb.y], [hb.x + hb.w, hb.y + hb.h], [hb.x, hb.y + hb.h]], { space: 'hud', closed: true, stroke: K.muted, width: 1.4, hit: 'all', z: 30,
      attrs: { tabindex: 0, role: 'button', 'aria-label': 'Show a hint' } });
    const hintTxt = Text('hint', { space: 'hud', at: [hb.x + hb.w / 2, hb.y + hb.h / 2], size: 15, color: K.muted, z: 31 });
    ctx.scene.add(hintBox, hintTxt);
    const showHint = () => safeCaption(ctx, 'Hint: treat the river as a mirror. Where would the barn’s reflection be? Walking to it is just as far as walking to the barn.');
    hintBox.el.style.cursor = 'pointer';
    hintBox.el.addEventListener('click', showHint);
    hintBox.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); showHint(); } });
    const v = await ctx.ask(w, { default: 55 });
    ctx.scene.remove(hintBox, hintTxt);
    const P = w.pointAt(v);
    S.heronYou = { w, route, score, P };
    const ref = G.reflectAcrossY(barn, 0);
    const rD = new Dot(ref, { r: 4, style: { fill: K.muted, stroke: 'none' } });
    const rL = Text('the barn’s reflection', { at: ref, dx: -12, align: 'right', size: 14, color: K.muted });
    const rLine = Line(barn, ref, { stroke: K.muted, width: 1.2, dash: '3 5' });
    const straight = Line(house, ref, { stroke: K.muted, width: 1.5, dash: '6 6' });
    await ctx.play(Create(rLine, { runTime: 0.8 }), FadeIn([rD, rL]));
    await ctx.play(Create(straight, { runTime: 1.2 }));
    const bestRoute = Poly([house, best, barn], { stroke: K.truth, width: 2.5, z: 6 });
    const bestDot = new Dot(best, { r: 7, style: { fill: K.truth, stroke: 'none' }, z: 31 });
    const ok = Math.abs(P[0] - best[0]) <= 4;
    await ctx.play(Create(bestRoute, { runTime: 1 }), Create(bestDot, { runTime: 0.4 }),
      ctx.narrow ? score.both(`${fmt(P[0] - house[0])} m`, '30 m', ok) : score.both(`${fmt(P[0] - house[0])} m, ${fmt(walk(P), 1)} m walk`, `30 m, ${fmt(walk(best), 1)} m walk`, ok));
    S.heronTruth = [rD, rL, rLine, straight, bestRoute, bestDot];
    ctx.caption('Reflect the barn in the river. A route to the barn is as long as the same route to its reflection, and the straight one is shortest: 30 m along.');
  }, { testDraft: 55 });
  beat('tempting', async (ctx) => {
    const P = S.heronYou ? S.heronYou.P : [165, 0];
    const half = Math.abs(P[0] - 165) <= 4;
    ctx.caption(half
      ? 'You picked halfway. That only works when house and barn are equally far from the river. The barn is twice as far, so the best spot splits the gap 1 : 2.'
      : 'Most people pick halfway, 45 m along. That only works when house and barn are equally far from the river. The barn is twice as far, so it splits 1 : 2.');
    const g = new Dot([165, 0], { r: 6, style: { fill: 'none', stroke: K.muted, width: 2 } });
    const gl = Text('halfway', { at: [165, 0], dx: 10, dy: -22, align: 'left', size: 14, color: K.muted });
    const s1 = new Label(col('truth', '30\\text{ m}'), { at: [135, 0], dy: 20, size: 15 }), s2 = new Label(col('truth', '60\\text{ m}'), { at: [180, 0], dy: 20, size: 15 });
    const fl = [S.heron[S.heron.length - 1]];
    await ctx.play(FadeOut(fl, { runTime: 0.3 }), Create(g, { runTime: 0.4 }), FadeIn(gl), LaggedStart([FadeIn(s1), FadeIn(s2)], { lagRatio: 0.4 }));
    S.tempt = [g, gl, s1, s2];
  });

  // ------------------------------------------------------------------ 20. teaser
  beat('teaser', async (ctx) => {
    ctx.caption('One more thing. Euclid wrote five postulates. The fifth, about parallel lines, never came up. Look at the tree: the shortcut doesn’t need it.');
    const all = ctx.scene.mobs.filter((m) => m.style.opacity > 0);
    await ctx.play(FadeOut(all, { runTime: 0.7 }));
    const tree = buildTree(ctx, { interactive: false });
    S.tree2 = tree;
    const mobs = [...Object.values(tree.nodes).flatMap((n) => [n.box, n.lbl]), ...tree.edges.map((e) => e.line), tree.axLabel];
    await ctx.play(LaggedStart(mobs.map((m) => FadeIn(m, { runTime: 0.5, to: m.style.opacity })), { lagRatio: 0.03 }));
    const p5 = tree.nodes.P5;
    await ctx.play(Transform(p5.box, { opacity: 1, stroke: K.text, width: 2.4 }), Transform(p5.lbl, { opacity: 1 }));
    await ctx.play(Indicate(p5.box, { scale: 1.25 }), Indicate(p5.lbl, { scale: 1.25 }));
  });
  beat('teaser-2', async (ctx) => {
    ctx.caption('For about 2,000 years, people tried to prove it from the other four. Next: why they never could, and what geometry looks like where it’s false.');
    const tree = S.tree2;
    const mobs = [...Object.values(tree.nodes).flatMap((n) => [n.box, n.lbl]), ...tree.edges.map((e) => e.line), tree.axLabel];
    await ctx.play(FadeOut(mobs, { runTime: 0.6 }));
    const w = ctx.size.w, h = ctx.size.h, y0 = h * 0.62, y1 = h * 0.36, x0 = w * 0.12, x1 = w * 0.88;
    const base = Poly([[x0, y0], [x1, y0]], { space: 'hud', stroke: K.text, width: 2.5 });
    const pt = new Dot([w / 2, y1], { space: 'hud', r: 5 });
    const par = Poly([[x0, y1], [x1, y1]], { space: 'hud', stroke: K.muted, width: 2, dash: '8 8' });
    const q = Text('through this point, exactly one line that never meets the first?', { space: 'hud', at: [w / 2, y1 - 30], width: Math.min(w - 32, 520), size: ctx.narrow ? 14 : 16, color: K.muted });
    await ctx.play(Create(base, { runTime: 1 }), FadeIn(pt));
    await ctx.play(Create(par, { runTime: 1.4 }), FadeIn(q));
    await ctx.wait(1.2);
    await ctx.play(FadeOut([base, pt, par, q], { runTime: 2 }));
  });
})(window);
