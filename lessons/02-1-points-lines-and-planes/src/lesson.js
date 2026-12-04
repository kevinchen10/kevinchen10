// "Points, Lines, and Planes": the opening quote, then 13 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: the words "point", "line", "plane" and the plane's surface are lavender; the lines the learner draws and their count periwinkle;
// the two ruler numbers at the end teal; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// Everything else is white or grey. Each beat wipes (or reuses) the stage itself, so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Dot, Label, Text, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, Track, Rotate, ShowPassingFlash, Anim } = E;
  const { K, ap } = root.FIG;
  const FIG = root.FIG, P = root.PTS;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const live = (...a) => a.flat(Infinity).filter(Boolean);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 17, color: K.text, z: 30 }, o));
  const hline = (a, b, o = {}) => FIG.line(a, b, Object.assign({ space: 'hud' }, o));
  const unit = (a, b) => { const d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(d[0], d[1]); return [d[0] / L, d[1] / L]; };
  // the world box the learner can see (between the side zones and the caption and top bands), shrunk by pad px
  function viewBox(ctx, pad = 4, ex = {}) {
    const i = ctx.insets, w = ctx.size.w, h = ctx.size.h, cam = ctx.scene.cam;
    const a = cam.toWorld([i.left + pad, i.top + pad + (ex.top || 0)]), b = cam.toWorld([w - i.right - pad, h - i.bottom - pad - (ex.bottom || 0)]);
    return [a[0], b[1], b[0], a[1]];
  }
  // rows of words at the bottom of the free area (HUD px): { h: band height, y(k), cx }
  function bottomRows(ctx, count) {
    const i = ctx.insets, rh = (ctx.narrow ? 25 : 30) * ctx.uiScale, h = count * rh + 6;
    const y0 = ctx.size.h - i.bottom - h;
    return { h, rh, y: (k) => y0 + rh * (k + 0.5), cx: (i.left + ctx.size.w - i.right) / 2 };
  }
  const topBand = (ctx) => { const i = ctx.insets, h = (ctx.narrow ? 30 : 34) * ctx.uiScale; return { h, y: i.top + 4 + h / 2, cx: (i.left + ctx.size.w - i.right) / 2 }; };
  const rowTex = (ctx, tex, band, k, o = {}) => new Label(tex, Object.assign({ space: 'hud', at: [band.cx, band.y(k)], size: ctx.narrow ? 17 : 21, z: 30 }, o));
  const dot = (p, r = 5, color = K.text, z = 20) => new Dot(p, { r, style: { fill: color, stroke: 'none' }, z });
  // a full line through two points, clipped to a world box, with arrowheads at both ends
  function fullLine(a, b, clip, color, width = 2.2) {
    const [p, q] = G.clipLine(a, b, clip) || [a, b];
    const d = unit(p, q);
    const main = FIG.line(p, q, { stroke: color, width, z: 15 });
    const c1 = W.chevron(q, d, { stroke: color, width, z: 15 }), c2 = W.chevron(p, [-d[0], -d[1]], { stroke: color, width, z: 15 });
    return { mobs: [main, c1, c2], main };
  }
  const pt = (list, id) => list.find((x) => x[0] === id)[1];
  const REG = {
    posts: [-6.3, -1.5, 2.5, 2.4], back: [-13, -5.5, 13, 5.5], odd: [-8.8, -3.5, 8.8, 3.7], stands: [-8, -2.5, 8, 3.2], plane: [-6.2, -3.2, 6.2, 3.4],
    swing: [-4.4, -2.0, 4.4, 2.6], bent: [-7, -3.6, 7, 3.6], five: P.FIVE_CLIP, six: [-8.2, -8.1, 8.2, 5.1], ten: [-4.9, -4.7, 4.9, 4.7], teaser: [-7.8, -3.0, 5.4, 5.0],
  };

  // ================================================================== 2. the desert
  const desertMobs = () => ({ dunes: FIG.dunes(), lines: P.desertLines().map(([a, b]) => FIG.line(a, b, { width: 2.2, z: 3 })), bird: FIG.bird([3.6, -1.7], 7.4, { style: { fill: '#000000', fillOpacity: 1 } }) });

  beat('nazca', {
    learn: 'More than 1,500 years ago, people in southern Peru drew long, straight lines and a giant bird across the desert floor.',
    teach: 'Lines in the Peruvian desert.',
    ask: 'What do you notice about these lines?',
    answer: 'They are very long and very straight, and they were made without machines.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    ctx.frameNow(P.DESERT, { pad: 14 });
    const d = (S.desert = desertMobs());
    await ctx.play(LaggedStart(d.dunes.map((m) => Create(m, { runTime: 1.2 })), { lagRatio: 0.12 }));
    await ctx.play(LaggedStart(d.lines.map((m) => Create(m, { runTime: 1.0 })), { lagRatio: 0.3 }));
    await ctx.play(Create(d.bird, { runTime: 3 }));
  });

  beat('how', {
    learn: 'Some of these lines run dead straight for kilometers. With no machines, how could anyone keep a line that straight for so long?',
    teach: 'How were the lines kept straight?',
    ask: 'How would you mark out a straight line a kilometer long, with no machines?',
    answer: 'Let students suggest ideas. The lesson tries one likely way: a string pulled tight between posts.',
  }, async (ctx) => {
    ctx.say();
    const lines = S.desert.lines;
    await ctx.play(LaggedStart(lines.map((m) => ShowPassingFlash(m, { color: '#ffffff', strokeWidth: 5, runTime: 1.1 })), { lagRatio: 0.25 }));
  });

  // ================================================================== 3. a post, a string, and how many posts
  const TH0 = 15 * Math.PI / 180, EL = { a: 3.8, b: 1.25 }; // the string's first direction, and the ellipse its free end swings around
  const tipAt = (T1, th) => [T1[0] + EL.a * Math.cos(th), T1[1] + EL.b * Math.sin(th)];

  beat('post', {
    learn: 'One likely way uses a *post*, a wooden stake hammered into the ground, and a long string tied to the top of it.',
    teach: 'A post with a string tied to it.',
    ask: 'What is a post, and why tie a string to it?',
    answer: 'A wooden stake fixed in the ground. Tied to it, one end of the string stays in one place.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    ctx.frameNow(REG.posts, { pad: 12 });
    const T1 = (S.T1 = [-1.9, 0.6]);
    const p1 = (S.p1 = FIG.post(T1));
    const str = (S.str = FIG.path(FIG.slackPts(T1), { width: 2.5, z: 12 }));
    await ctx.play(LaggedStart([Create(p1.foot, { runTime: 0.5 }), Create(p1.body, { runTime: 0.9 }), Create(str, { runTime: 1.3 })], { lagRatio: 0.35 }));
    const wPost = FIG.word('post', [T1[0] - 0.85, T1[1] - 0.45], { size: 18, color: K.muted });
    const wStr = FIG.word('string', [1.3, -1.15], { size: 18, color: K.muted });
    S.postWords = [wPost, wStr];
    await ctx.play(LaggedStart([Write(wPost, { runTime: 0.6 }), Write(wStr, { runTime: 0.6 })], { lagRatio: 0.5 }));
  });

  beat('swing', {
    learn: 'Pull the string tight and it goes straight. But it can still swing around the post and point any way you like.',
    teach: 'One post: the string swings around.',
    ask: 'With only one post, which way can the tight string point?',
    answer: 'Any way at all: it swings all the way around the post.',
  }, async (ctx) => {
    ctx.say();
    const T1 = S.T1, str = S.str;
    const E0 = (S.E = tipAt(T1, TH0));
    await ctx.play(AnimGroup([Transform(str, { pts: FIG.straightPts(T1, E0) }, { runTime: 1.0 }), FadeOut(S.postWords, { runTime: 0.5 })]));
    // the string swings once round the post like a clock hand, leaving grey copies
    S.ghosts = [];
    let made = 0;
    await ctx.play(new Anim({ runTime: 3.4, rateFunc: E.rate.smooth }, {
      update: (a) => {
        str.pts = [T1, tipAt(T1, TH0 + 2 * Math.PI * a)];
        while (made < 7 && a >= (made + 1) / 8) {
          made++;
          const g = FIG.line(T1, tipAt(T1, TH0 + made * Math.PI / 4), { stroke: '#555555', width: 1.6, z: 5 });
          S.ghosts.push(g); ctx.scene.add(g);
        }
      },
    }));
  });

  beat('posts', {
    learn: 'How many posts must the tight string touch before it can’t swing at all? Tap 1, 2 or 3 posts below.',
    teach: 'Tap how many posts fix the string.',
    ask: 'How many posts fix the direction of a tight string?',
    answer: 'Two. One post lets the string turn; a second post leaves exactly one way to stretch it.',
  }, async (ctx) => {
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'one', text: '1 post' }, { id: 'two', text: '2 posts' }, { id: 'three', text: '3 posts' }], { size: n ? 15 : 17 }));
    ctx.say();
    await ctx.play(ctx.frame(REG.posts, { insets: w.inset(), pad: 12, runTime: 1.0 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'two' });
    const said = {
      two: 'Two. A second post at the far end pins the string: now it can’t swing at all.',
      one: 'One post leaves the string free to swing, as you just saw. A second post pins it: only one way is left.',
      three: 'Two already do it. Once two posts pin the string, a third can only stand where the string already runs.',
    };
    ctx.say(said[pick], 'One post, then two.');
    await ctx.play(w.reveal('two'));
    const T1 = S.T1, E0 = S.E, str = S.str;
    const p2 = (S.p2 = FIG.post(E0));
    await ctx.play(FadeIn(p2.mobs, { shift: [0, -90], runTime: 0.8 }));
    await ctx.play(ShowPassingFlash(str, { color: '#ffffff', strokeWidth: 5, runTime: 0.7 }));
    if (pick === 'three') {
      const mid = [(T1[0] + E0[0]) / 2, (T1[1] + E0[1]) / 2];
      const p3 = (S.p3 = FIG.post(mid));
      await ctx.play(FadeIn(p3.mobs, { shift: [0, -90], runTime: 0.8 }));
    }
  });

  // ================================================================== 4. posts become points, the string a line
  beat('point', {
    learn: 'Each post shrinks to a *point*: an exact place with no size. We name points with capital letters, like $A$ and $B$.',
    teach: 'The posts become points.',
    ask: 'If a point has no size, why do we draw it as a dot?',
    answer: 'So we can see where it is. The dot only marks the place; the point itself takes up no room.',
  }, async (ctx) => {
    ctx.say();
    const T1 = S.T1, E0 = S.E;
    const gone = live(S.p1.mobs, S.p2.mobs, S.p3 && S.p3.mobs, S.ghosts);
    const dA = dot(T1, 5.5), dB = dot(E0, 5.5);
    const la = FIG.tex('A', T1, { dy: 20, size: 22 }), lb = FIG.tex('B', E0, { dy: 20, size: 22 });
    await ctx.play(AnimGroup([S.opts.hide(), FadeOut(gone, { runTime: 0.9 }), FadeIn([dA, dB], { runTime: 0.9 })]));
    await ctx.play(ctx.frame(REG.posts, { pad: 12, runTime: 0.8 }));
    const wp = FIG.word('point', T1, { dy: -30, size: 24, color: K.lav });
    await ctx.play(AnimGroup([Write([la, lb], { runTime: 0.9 }), Write(wp, { runTime: 0.8 })]));
    await ctx.play(Indicate([dA, dB], { scale: 1.6, runTime: 0.8 }));
    S.words = [wp];
  });

  beat('endless', {
    learn: 'The string becomes a *line*: perfectly straight, no thickness, and endless in both directions. The arrowheads mean “keeps going”.',
    teach: 'The string becomes a line.',
    ask: 'Why do we draw arrowheads on a line?',
    answer: 'To show that it goes on without end in both directions.',
  }, async (ctx) => {
    ctx.say();
    const T1 = S.T1, E0 = S.E, str = S.str;
    // the string runs on past both dots while the camera pulls back
    const d = unit(T1, E0), far = 70;
    await ctx.play(AnimGroup([ctx.frame(REG.back, { pad: 10, runTime: 2.4 }), Transform(str, { pts: [[T1[0] - d[0] * far, T1[1] - d[1] * far], [E0[0] + d[0] * far, E0[1] + d[1] * far]] }, { runTime: 2.4 })]));
    const [a, b] = G.clipLine(T1, E0, viewBox(ctx, 14));
    S.ab = [a, b];
    await ctx.play(Transform(str, { pts: [a, b] }, { runTime: 0.5 }));
    const heads = [W.chevron(() => str.pts[1], d, { stroke: K.text, width: 2.5, z: 12 }), W.chevron(() => str.pts[0], [-d[0], -d[1]], { stroke: K.text, width: 2.5, z: 12 })];
    await ctx.play(FadeIn(heads, { runTime: 0.5 }));
    await ctx.play(Indicate(heads, { scale: 1.5, runTime: 0.8 }));
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const wl = FIG.word('line', at(0.8), { dy: -26, size: 24, color: K.lav });
    S.words.push(wl);
    await ctx.play(Write(wl, { runTime: 0.8 }));
  });

  beat('many', {
    learn: 'A line holds more than the two points we marked. Between and beyond them lie endlessly many points, with no gaps.',
    teach: 'A line holds endlessly many points.',
    ask: 'How many points lie on a line?',
    answer: 'Infinitely many. Every line holds at least two points, and in fact no end of them, with no gaps between.',
  }, async (ctx) => {
    ctx.say();
    const [a, b] = S.ab;
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    // more and more points along the line, until they merge into it
    const dots = [];
    for (const [cnt, r] of [[6, 5], [12, 4], [24, 3.2], [48, 2.6]]) {
      const wave = [...Array(cnt)].map((_, j) => dot(at((j + 0.5) / cnt), r, K.text, 13));
      dots.push(...wave);
      await ctx.play(LaggedStart(wave.map((m) => FadeIn(m, { runTime: 0.4 })), { lagRatio: 0.06, runTime: cnt > 20 ? 0.9 : 0.8 }));
    }
    await ctx.wait(0.4);
    await ctx.play(FadeOut(dots, { runTime: 0.7 }));
  });

  beat('rule1', {
    learn: 'Rule one: two points *determine* a line, meaning exactly one line goes through them. A starting rule like this is a *postulate*.',
    teach: 'Postulate: two points, exactly one line.',
    ask: 'What does “determine” mean in “two points determine a line”?',
    answer: 'There is a line through the two points, and only one. A postulate is a statement we accept without proof and build on.',
  }, async (ctx) => {
    ctx.say();
    const band = topBand(ctx);
    const r = (S.rule1 = new Label('\\text{Two points determine exactly one line.}', { space: 'hud', at: [band.cx, band.y], size: ctx.narrow ? 16 : 22, z: 30 }));
    await ctx.play(Write(r, { runTime: 1.2 }));
  });

  // ================================================================== 5. the post the string misses
  const postLabel = (id, tie) => FIG.tex(`P_${id.slice(1)}`, FIG.footOf(tie), { dy: 20, size: 20 });

  beat('odd-post', {
    learn: 'Four posts, $P_1$ to $P_4$ (say “P-one” to “P-four”). A tight string from $P_1$ to $P_4$ will miss one of them. Tap it.',
    teach: 'Tap the post the string will miss.',
    ask: 'A string is pulled tight from P1 to P4. Which post does it miss?',
    answer: 'P3. The tight string passes P1, P2 and P4, but not P3.',
  }, async (ctx) => {
    const ui = ctx.uiScale;
    await wipe(ctx, 0.7);
    ctx.say();
    const rows = bottomRows(ctx, 2);
    ctx.frameNow(REG.odd, { pad: 12, insets: { bottom: rows.h + 4 } });
    const ties = P.POSTS.map((x) => x[1]);
    const posts = P.POSTS.map(([id, t]) => FIG.post(t));
    const labels = P.POSTS.map(([id, t]) => postLabel(id, t));
    const coil = FIG.coil([ties[0][0] - 1.35, FIG.footOf(ties[0])[1] + 0.12], ties[0]);
    await ctx.play(LaggedStart(posts.map((p) => AnimGroup([Create(p.foot, { runTime: 0.4 }), Create(p.body, { runTime: 0.8 })])), { lagRatio: 0.25 }));
    await ctx.play(AnimGroup([LaggedStart(labels.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.15 }), Create(coil, { runTime: 1.2 })]));
    const rings = P.POSTS.map(([id, t]) => new Dot(t, { r: 13, style: { fill: 'none', stroke: 'none', width: 2.5 }, z: 40 }));
    const hits = P.POSTS.map(([id, t]) => new Dot(t, { r: 22, style: { fill: '#000000', fillOpacity: 0, stroke: 'none', width: 0 }, z: 41 }));
    ctx.scene.add(...rings);
    const w = (S.pick = W.choice(ctx.scene, P.POSTS.map(([id], i) => ({ id, mob: rings[i], hit: hits[i], label: `post ${id.slice(1)}` })), { pickWidth: 2.5 }));
    const g = await ctx.ask(w, { default: P.ODD });
    ctx.say(g === P.ODD ? 'Right: the tight string runs past $P_1$, $P_2$ and $P_4$, and misses $P_3$.'
      : 'The tight string runs past $P_1$, $P_2$ and $P_4$. It misses $P_3$ (blue ring), not your pick (yellow ring).', 'The string and the four posts.');
    const [P1, , P3, P4] = ties;
    const taut = FIG.string(P1, P4);
    await ctx.play(AnimGroup([FadeOut(coil, { runTime: 0.6 }), Create(taut, { runTime: 1.6 })]));
    const gap = FIG.gapMark(P.footOnLine(P1, P4, P3), P3);
    const truth = FIG.ring(P3, 20, K.truth, 2.5);
    const anims = [Create(gap, { runTime: 0.7 }), Create(truth, { runTime: 0.8 })];
    if (g === P.ODD) { const m = W.mark(P3, true, { dx: 30 * ui, dy: -26 * ui }); anims.push(FadeIn(m, { runTime: 0.5 })); }
    await ctx.play(AnimGroup(anims));
  });

  beat('collinear', {
    learn: '$P_1$, $P_2$, $P_4$ lie on one line: they are *collinear* (“co-” means together). No line passes all four: they are *noncollinear*.',
    teach: 'Collinear and noncollinear.',
    ask: 'Which posts are collinear?',
    answer: 'P1, P2 and P4: one line contains all of them. No line contains all four posts, so the four are noncollinear.',
  }, async (ctx) => {
    ctx.say();
    const rows = bottomRows(ctx, 2);
    const [P1, P2, P3, P4] = P.POSTS.map((x) => x[1]);
    const three = [P1, P2, P4].map((t) => FIG.ring(t, 8, K.text, 1.6));
    const l1 = rowTex(ctx, 'P_1,\\,P_2,\\,P_4\\ \\text{are }\\textit{collinear}', rows, 0);
    await ctx.play(AnimGroup([LaggedStart(three.map((r) => Create(r, { runTime: 0.5 })), { lagRatio: 0.2 }), Write(l1, { runTime: 1.0 })]));
    await ctx.wait(0.3);
    const odd = FIG.ring(P3, 8, K.text, 1.6);
    const l2 = rowTex(ctx, 'P_1,\\,P_2,\\,P_3,\\,P_4\\ \\text{are }\\textit{noncollinear}', rows, 1);
    await ctx.play(AnimGroup([Create(odd, { runTime: 0.5 }), Write(l2, { runTime: 1.2 })]));
  });

  // ================================================================== 6. why three legs
  beat('tripod', {
    learn: 'A camera stand usually has three legs. Picture one with four legs on a slightly uneven floor. What happens? Tap an answer.',
    teach: 'Tap what a four-legged stand does.',
    ask: 'Why do camera stands have three legs?',
    answer: 'Three feet that are not in a line always fit one flat surface. Four feet need not lie in one plane, so the stand can rock.',
  }, async (ctx) => {
    const n = ctx.narrow;
    await wipe(ctx, 0.7);
    const w = (S.opts = W.options(ctx.scene, [{ id: 'steady', text: 'It stands just as firm.' }, { id: 'wobble', text: 'It can rock.' }], { size: n ? 15 : 17 }));
    ctx.say();
    // wide: the two stands side by side; narrow: one above the other, so each can be drawn larger
    const gy = n ? 0 : -1.0, c3 = n ? [0, 4.0] : [-4.3, gy], c4 = n ? [0, -1.1] : [4.3, gy];
    ctx.frameNow(n ? [-3.5, -2.3, 3.5, 7.3] : REG.stands, { pad: 12, insets: w.inset() });
    const s3 = (S.s3 = FIG.stand(c3, 3)), s4 = (S.s4 = FIG.stand(c4, 4));
    const t3 = FIG.word('3 legs', [c3[0], c3[1] - 0.95], { dy: 14, size: 17, color: K.muted }), t4 = FIG.word('4 legs', [c4[0], c4[1] - 0.95], { dy: 14, size: 17, color: K.muted });
    await ctx.play(AnimGroup([LaggedStart([...s3.ground, ...s3.rock].map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.05 }), Write(t3, { runTime: 0.7 })]));
    await ctx.play(AnimGroup([LaggedStart([...s4.ground, ...s4.rock].map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.05 }), Write(t4, { runTime: 0.7 })]));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'wobble' });
    ctx.say(pick === 'wobble' ? 'Yes. Three feet always rest flat. A fourth foot can miss the floor, and the stand rocks.'
      : 'It can rock. Three feet always rest flat, but a fourth can miss the floor, and the stand teeters.', 'Three legs and four legs.');
    await ctx.play(w.reveal('wobble'));
    // the four-legged stand rocks first one way and then the other; the three-legged one stays still
    const rock = (deg) => Rotate(s4.rock, deg, s4.pivot, { rateFunc: E.rate.thereAndBack, runTime: 0.55 });
    await ctx.play(Succession([rock(5), rock(-5), rock(5), rock(-5)]));
    const bd = (S.board = FIG.board(FIG.boardPts(c3)));
    await ctx.play(FadeIn(bd, { shift: [-170, 0], runTime: 1.1 }));
  });

  // ================================================================== 7. a plane
  const PLANE_BOARD = [[-4.2, -2.0], [3.4, -2.0], [5.4, 2.2], [-2.2, 2.2]];
  const PL = { A: [-1.8, -0.9], B: [2.2, -1.1], C: [0.9, 1.1], D: [-3.3, 0.1], E: [3.9, 0.5] };

  beat('plane', {
    learn: 'Shrink the three feet to points $A$, $B$, $C$. One flat surface holds them. An endless flat surface is called a *plane*.',
    teach: 'Three points and a plane.',
    ask: 'Why are the plane’s edges drawn dashed?',
    answer: 'A plane has no edges: it is flat and goes on forever. The drawing shows only a piece of it. Planes are named with a letter, here M.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const rows = bottomRows(ctx, 2);
    ctx.frameNow(REG.plane, { pad: 12, insets: { bottom: rows.h + 4 } });
    const bd = FIG.board(PLANE_BOARD, { fillOpacity: 0.14 });
    await ctx.play(Create(bd, { runTime: 1.4 }));
    const names = [['A', [-0.4, -0.5]], ['B', [0.35, -0.5]], ['C', [0.45, 0.2]]];
    const dots = names.map(([id]) => dot(PL[id], 5.5, K.text, 20));
    const labs = names.map(([id, off]) => FIG.tex(id, PL[id], { dx: off[0] * 40, dy: -off[1] * 40 + (id === 'C' ? -6 : 0), size: 22 }));
    await ctx.play(LaggedStart([...dots.map((d) => FadeIn(d, { runTime: 0.5 })), ...labs.map((l) => Write(l, { runTime: 0.6 }))], { lagRatio: 0.12 }));
    await ctx.wait(0.4);
    // the board's edges turn dashed and it spreads past the stage: a drawn piece of an endless plane
    const ctr = [0.6, 0.1], big = PLANE_BOARD.map((p) => [ctr[0] + (p[0] - ctr[0]) * 14, ctr[1] + (p[1] - ctr[1]) * 14]);
    await ctx.play(AnimGroup([new Anim({ runTime: 0.05 }, { begin: () => bd.set({ dash: '9 7' }) }), Transform(bd, { pts: big, fillOpacity: 0.17, strokeOpacity: 0 }, { runTime: 2.4 })]));
    const pl = FIG.tex('\\text{plane }M', [-4.1, 2.3], { size: 26, color: K.lav });
    await ctx.play(Write(pl, { runTime: 1.1 }));
  });

  beat('rule2', {
    learn: 'Rule two: three points not on one line determine exactly one plane. Points in one plane are called *coplanar*.',
    teach: 'Three points, exactly one plane.',
    ask: 'A, B and C lie in plane M. What word describes them?',
    answer: 'Coplanar: one plane contains them all. Because they are noncollinear, M is the only plane that does.',
  }, async (ctx) => {
    ctx.say();
    const rows = bottomRows(ctx, 2);
    const r0 = rowTex(ctx, 'A,\\,B,\\,C\\ \\text{determine plane }M', rows, 0);
    const r1 = rowTex(ctx, 'A,\\,B,\\,C\\ \\text{are }\\textit{coplanar}', rows, 1);
    await ctx.play(Write(r0, { runTime: 1.0 }));
    await ctx.wait(0.3);
    await ctx.play(Write(r1, { runTime: 1.0 }));
  });

  beat('flat', {
    learn: 'Rule three: pin two points of a plane, $D$ and $E$, and stretch a string between them. The whole line stays in the plane.',
    teach: 'A line through two points of a plane.',
    ask: 'Two points lie in a plane. Where is the line through them?',
    answer: 'In the plane too. That is the third postulate: a line through two points of a plane lies in that plane.',
  }, async (ctx) => {
    ctx.say();
    const rows = bottomRows(ctx, 2);
    const pinD = FIG.pin(PL.D), pinE = FIG.pin(PL.E);
    const ld = FIG.tex('D', PL.D, { dy: 18, size: 20 }), le = FIG.tex('E', PL.E, { dy: 18, size: 20 });
    await ctx.play(AnimGroup([FadeIn(pinD.mobs, { shift: [0, -60], runTime: 0.7 }), FadeIn(pinE.mobs, { shift: [0, -60], runTime: 0.7 }), Write([ld, le], { runTime: 0.6 })]));
    const up = (p) => [p[0], p[1] + 0.66];
    const st = FIG.line(up(PL.D), up(PL.E), { stroke: K.text, width: 2.5, z: 12 });
    await ctx.play(Create(st, { runTime: 0.9 }));
    const dD = dot(PL.D, 5.5, K.text, 20), dE = dot(PL.E, 5.5, K.text, 20);
    await ctx.play(AnimGroup([Transform(st, { pts: [PL.D, PL.E] }, { runTime: 0.7 }), FadeOut(pinD.mobs, { runTime: 0.5 }), FadeOut(pinE.mobs, { runTime: 0.5 }), FadeIn([dD, dE], { runTime: 0.5 })]));
    const [a, b] = G.clipLine(PL.D, PL.E, viewBox(ctx, 14, { bottom: rows.h + 4 }));
    const d = unit(PL.D, PL.E);
    const heads = [W.chevron(b, d, { stroke: K.text, width: 2.5, z: 12 }), W.chevron(a, [-d[0], -d[1]], { stroke: K.text, width: 2.5, z: 12 })];
    await ctx.play(AnimGroup([Transform(st, { pts: [a, b] }, { runTime: 0.9 }), FadeIn(heads, { runTime: 0.9 })]));
  });
  // ================================================================== 8. true or false
  const TF_CARDS = [
    { id: 'c1', tag: 'any two: collinear', text: 'Any two points are collinear.' },
    { id: 'c2', tag: 'any two: one plane', text: 'Any two points determine a plane.' },
    { id: 'c3', tag: 'any three: coplanar', text: 'Any three points are coplanar.' },
    { id: 'c4', tag: 'any three: one plane', text: 'Any three points determine a plane.' },
  ];
  const TF_KEY = { c1: 'true', c2: 'false', c3: 'true', c4: 'false' };
  const HINGE = [[-3.1, -0.7], [3.1, -0.7]];
  const DZ = [0.8, 0.46], DY = [0, 1], SWING_L = 1.9;
  const swingPts = (phi) => {
    const u = [Math.cos(phi) * DZ[0] + Math.sin(phi) * DY[0], Math.cos(phi) * DZ[1] + Math.sin(phi) * DY[1]];
    return [HINGE[0], HINGE[1], ap(HINGE[1], [u[0] * SWING_L, u[1] * SWING_L]), ap(HINGE[0], [u[0] * SWING_L, u[1] * SWING_L])];
  };
  // a board swings around a line like a door on its hinge; `dots` are the points on the line
  async function swingDemo(ctx, dotsAt) {
    const hinge = FIG.line(HINGE[0], HINGE[1], { stroke: K.text, width: 2.4, z: 12 });
    const dts = dotsAt.map((x) => dot([x, HINGE[0][1]], 5.5, K.text, 20));
    const ghosts = [20, 55, 90, 125, 160].map((deg) => FIG.board(swingPts(deg * Math.PI / 180), { fillOpacity: 0.06, width: 1.4, opacity: 0.55, z: 3 }));
    const bd = FIG.board(swingPts(0.35), { z: 4 });
    await ctx.play(AnimGroup([Create(hinge, { runTime: 0.7 }), LaggedStart(dts.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.2 }), FadeIn(bd, { runTime: 0.7 })]));
    await ctx.play(new Anim({ runTime: 3.0, rateFunc: E.rate.thereAndBack }, { update: (a) => { bd.pts = swingPts(0.35 + (Math.PI - 0.7) * a); } }));
    await ctx.play(LaggedStart(ghosts.map((g) => FadeIn(g, { runTime: 0.5 })), { lagRatio: 0.15 }));
    await ctx.wait(0.5);
    return live(hinge, dts, ghosts, bd);
  }

  beat('true-false', {
    learn: 'Remember, *determine* means exactly one. “Any” means for every choice of points. Drag each card onto true or false.',
    teach: 'Drag each card onto true or false.',
    ask: 'Which of the four claims are true?',
    answer: 'Any two points are collinear, and any three points are coplanar. The other two are false.',
  }, async (ctx) => {
    const n = ctx.narrow;
    await wipe(ctx, 0.7);
    const w = (S.sort = W.sorter(ctx.scene, TF_CARDS, [{ id: 'true', text: 'true' }, { id: 'false', text: 'false' }], { size: n ? 14 : 16 }));
    ctx.say();
    ctx.frameNow(REG.swing, { pad: 10, insets: w.inset() });
    const bd = FIG.board(swingPts(0.5));
    const small = [[-2.4, -0.5], [0.4, 0.45], [2.3, -0.45]].map((p) => dot(p, 5.5));
    await ctx.play(AnimGroup([FadeIn(bd, { runTime: 0.8, shift: [0, -50] }), LaggedStart(small.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.2 })]));
    await ctx.play(w.show());
    const draft = await ctx.ask(w, { default: TF_KEY });
    ctx.say('Any two points lie on a line, and any three lie in a plane. But some choices lie in many planes, so they don’t determine one.', 'Each card in its bin.');
    await ctx.play(w.reveal(TF_KEY));
    S.tfSmall = [bd, ...small];
    void draft;
  });

  beat('hinge', {
    learn: 'Two points always lie on one line, and three can. A plane can swing around that line like a door on its hinges: many planes hold them.',
    teach: 'A plane swings around a line like a door.',
    ask: 'Why don’t any three points determine a plane?',
    answer: 'If the three are collinear, a plane can turn about their line like a door on its hinge: endlessly many planes contain them.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(FadeOut(S.tfSmall, { runTime: 0.6 }));
    const one = await swingDemo(ctx, [-2.4, 2.4]);
    await ctx.play(FadeOut(one, { runTime: 0.6 }));
    const two = await swingDemo(ctx, [-2.4, 0, 2.4]);
    S.swung = two;
  });

  // ================================================================== 9. two lines cannot cross twice
  const BENT_XS = [...Array(41)].map((_, k) => -6 + 0.3 * k);
  const bentL = BENT_XS.map((x) => [x, 0.08 * (x * x - 9)]);
  const bentM = BENT_XS.map((x) => [x, -0.08 * (x * x - 9)]);
  const strL = BENT_XS.map((x) => [x, 0.3 * (x + 3)]);
  const strM = BENT_XS.map((x) => [x, -0.3 * (x + 3)]);

  beat('cross', {
    learn: 'Lines are named with small letters. Can two different lines cross twice? These two, $\\ell$ and $m$, seem to cross at $A$ and at $B$.',
    teach: 'Can two lines cross twice?',
    ask: 'Can two different lines cross at two points?',
    answer: 'Let students vote. The next step shows why not.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    ctx.frameNow(REG.bent, { pad: 12 });
    const lm = FIG.path(bentL.map((p) => p.slice()), { width: 2.5, z: 12 }), mm = FIG.path(bentM.map((p) => p.slice()), { width: 2.5, z: 12 });
    const end = (m, i) => () => m.pts[i < 0 ? m.pts.length + i : i];
    const dirAt = (m, last) => () => { const k = m.pts.length; const a = last ? m.pts[k - 2] : m.pts[1], b = last ? m.pts[k - 1] : m.pts[0]; return [b[0] - a[0], b[1] - a[1]]; };
    const heads = [W.chevron(end(lm, -1), dirAt(lm, true), { width: 2.5, z: 12 }), W.chevron(end(lm, 0), dirAt(lm, false), { width: 2.5, z: 12 }),
      W.chevron(end(mm, -1), dirAt(mm, true), { width: 2.5, z: 12 }), W.chevron(end(mm, 0), dirAt(mm, false), { width: 2.5, z: 12 })];
    const nl = new Label('\\ell', { at: () => lm.pts[lm.pts.length - 1], dx: 4, dy: -20, size: 24, z: 30 }), nm = new Label('m', { at: () => mm.pts[mm.pts.length - 1], dx: 4, dy: 20, size: 24, z: 30 });
    const dA = dot([-3, 0], 5.5, K.text, 22), dB = dot([3, 0], 5.5, K.text, 22);
    const la = FIG.tex('A', [-3, 0], { dy: -20, size: 22 }), lb = FIG.tex('B', [3, 0], { dy: -20, size: 22 });
    const q = FIG.word('?', [3, 0], { dx: 24, dy: -30, size: 28, color: K.muted });
    await ctx.play(AnimGroup([Create(lm, { runTime: 1.4 }), Create(mm, { runTime: 1.4 })]));
    await ctx.play(AnimGroup([FadeIn(heads, { runTime: 0.5 }), Write([nl, nm], { runTime: 0.6 })]));
    await ctx.play(LaggedStart([FadeIn(dA, { runTime: 0.4 }), Write(la, { runTime: 0.5 }), FadeIn(dB, { runTime: 0.4 }), Write(lb, { runTime: 0.5 }), Write(q, { runTime: 0.6 })], { lagRatio: 0.3 }));
    Object.assign(S, { lm, mm, dB, lb, q });
  });

  beat('bent', {
    learn: 'I have to confess: I drew these “lines” bent. Two straight lines through both $A$ and $B$ would be two lines through two points.',
    teach: 'The lines were bent.',
    ask: 'Can two different lines meet in two points?',
    answer: 'No. Both lines would contain the same two points, but two points determine exactly one line. So two lines meet in at most one point.',
  }, async (ctx) => {
    ctx.say();
    const { lm, mm, dB, lb, q } = S;
    await ctx.play(Indicate([lm, mm], { scale: 1.0, runTime: 0.9 }));
    await ctx.wait(3.5);
    // straightened, the two lines meet only at A, and B splits into two points, one on each line
    ctx.say('Rule one allows only one line through two points. So two different lines cross at most once.', 'At most one crossing.');
    const dB2 = dot([3, 0], 5.5, K.text, 22);
    ctx.scene.add(dB2);
    await ctx.play(AnimGroup([Transform(lm, { pts: strL }, { runTime: 1.8 }), Transform(mm, { pts: strM }, { runTime: 1.8 }),
      Transform(dB, { p: [3, 1.8] }, { runTime: 1.8 }), Transform(dB2, { p: [3, -1.8] }, { runTime: 1.8 }), Transform(lb, { at: [3, 1.8] }, { runTime: 1.8 }),
      FadeOut(q, { runTime: 0.5 })]));
  });

  // ================================================================== 10. five points, every line
  const dotsAndLabels = (list, ids) => list.map(([id, p]) => dot(p, 5.5, K.text, 30));
  // all the lines through every pair of the points, as clipped full lines (no animation)
  function allLines(list, clip, color) {
    return P.pairsOf(list.map((x) => x[0])).map(([a, b]) => fullLine(pt(list, a), pt(list, b), clip, color));
  }
  const counter = (ctx, band, s, color = K.peri) => T(s, [band.cx, band.y], { size: ctx.narrow ? 20 : 24, color, z: 40 });

  beat('count', {
    learn: 'Now count. By rule one, each pair of points gets exactly one line. 3 points (not in a row) give 3 lines; 4 points give 6.',
    teach: '3 points: 3 lines. 4 points: 6 lines.',
    ask: 'Why do four points give 6 lines, not 4?',
    answer: 'Every pair of points gets a line: the four sides and also the two diagonals, 6 pairs in all.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const band = topBand(ctx);
    ctx.frameNow(REG.five, { pad: 12, insets: { top: band.h + 6 } });
    // three points and their 3 lines, then four points and their 6 (which stay)
    const sets = [[P.THREE, 3], [P.FOUR, 6]];
    for (let k = 0; k < sets.length; k++) {
      const [set, count] = sets[k];
      const dots = dotsAndLabels(set);
      const lines = allLines(set, P.FIVE_CLIP, K.peri);
      const c = counter(ctx, band, `${set.length} points: ${count} lines`);
      await ctx.play(LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.15 }));
      await ctx.play(AnimGroup([LaggedStart(lines.map((l) => AnimGroup([Create(l.main, { runTime: 0.6 }), FadeIn(l.mobs.slice(1), { runTime: 0.6 })])), { lagRatio: 0.45 }), Write(c, { runTime: 0.8 })]));
      if (k === 0) { await ctx.wait(1.2); await ctx.play(FadeOut(live(dots, lines.map((l) => l.mobs), c), { runTime: 0.5 })); }
    }
  });

  beat('five-lines', {
    learn: 'Now five points. Tap one point, then another, to draw the line through them. Keep going until every pair is joined.',
    teach: 'Tap pairs of points. Draw every line.',
    ask: 'How many lines do five points determine, no three collinear?',
    answer: '10 lines: 4 from each point to the other four, counting each line twice, gives 20; halved, that is 10.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const band = topBand(ctx);
    ctx.frameNow(REG.five, { pad: 12, insets: { top: band.h + 6 } });
    const st = ctx.store;
    // five fresh points: the learner draws their lines
    const pts = P.FIVE.map(([id, p]) => ({ id, p, label: '', aria: `point ${id.slice(1)}` }));
    const w = W.connect(ctx.scene, pts, { draw: 'line', clip: P.FIVE_CLIP, color: K.peri, width: 2.2 });
    const c = counter(ctx, band, 'lines 0');
    ctx.scene.add(c);
    const left = (k) => 10 - k;
    const tell = (k, kind) => {
      c.setContent(`lines ${k}`);
      try {
        if (k >= 10) ctx.say('Ten lines: every pair is joined. Tap the › arrow to go on.', 'All ten. Continue.');
        else if (kind === 'repeat') ctx.say('You drew that one already. Join a pair you have not joined yet.', 'Try a new pair.');
        else if (k > 0) ctx.say(`That’s ${k}. Keep going: some pairs aren’t joined yet.`, `Draw ${left(k)} more ${left(k) === 1 ? 'line' : 'lines'}.`);
      } catch (e) { /* the beat changed */ }
    };
    if (ctx.rebuilding) { w.setDraft(w.allPairs()); c.setContent('lines 10'); w.lock(); return; }
    w.on((evt) => { if (evt && evt.kind) { st.joins = w.joins(); tell(w.count(), evt.kind); ctx.poke(); } });
    await ctx.explore({ done: () => w.count() === 10 });
    w.lock();
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 11. six points
  // the small picture of five points and the column of counts beside (wide) or above (narrow) the six points
  function panelLayout(ctx) {
    const i = ctx.insets, ui = ctx.uiScale, narrow = ctx.narrow;
    if (narrow) {
      const h = 112 * ui, side = 92 * ui, x0 = i.left + 4, y0 = i.top + 4;
      return { narrow, ui, insets: { top: Math.ceil(h + 8) }, mini: [x0, y0 + 4, side, side], colX: x0 + side + 18 * ui, y0, rowH: 21 * ui, fs: 16, hdrY: y0 + 8 * ui, first: 1.75 };
    }
    const wdt = 210 * ui, side = 130 * ui, x0 = i.left + 10, y0 = i.top + 8;
    return { narrow, ui, insets: { left: Math.ceil(wdt + 6) }, mini: [x0 + 8, y0, side, side], colX: x0 + 12, y0: y0 + side + 14 * ui, rowH: 28 * ui, fs: 19, hdrY: y0 + side + 14 * ui, first: 1.1 };
  }
  // map a world point of the five-point box into the small picture
  const miniMap = (L, p) => {
    const [x, y, s] = L.mini, c = P.FIVE_CLIP;
    return [x + (p[0] - c[0]) / (c[2] - c[0]) * s, y + (c[3] - p[1]) / (c[3] - c[1]) * s];
  };
  function miniFive(L) {
    const [x, y, s] = L.mini, mobs = [];
    mobs.push(FIG.closedPath([[x, y], [x + s, y], [x + s, y + s], [x, y + s]], { space: 'hud', stroke: K.faint, width: 1.2, z: 5 }));
    for (const [a, b] of P.pairsOf(P.FIVE.map((q) => q[0]))) {
      const [p, q] = G.clipLine(pt(P.FIVE, a), pt(P.FIVE, b), P.FIVE_CLIP);
      mobs.push(FIG.line(miniMap(L, p), miniMap(L, q), { space: 'hud', stroke: K.peri, width: 1.3, z: 6 }));
    }
    for (const [, p] of P.FIVE) mobs.push(new Dot(miniMap(L, p), { space: 'hud', r: 3, style: { fill: K.text, stroke: 'none' }, z: 7 }));
    return mobs;
  }
  // the rows "3 → 3", "4 → 6", "5 → 10" (and "6 → ?"): each row is its points (white), an arrow (grey) and its lines (periwinkle)
  function countRows(ctx, L) {
    const rows = [];
    const y = (k) => L.y0 + L.rowH * (k + L.first);
    const fs = L.fs;
    const hdr = T('points → lines', [L.colX, L.hdrY], { align: 'left', size: fs - 3, color: K.muted });
    const mk = (k, pts, lines, color = K.peri) => {
      const a = T(String(pts), [L.colX + 6, y(k)], { align: 'left', size: fs, color: K.text }), b = T('→', [L.colX + 36 * L.ui, y(k)], { align: 'left', size: fs, color: K.muted });
      const c = T(String(lines), [L.colX + 66 * L.ui, y(k)], { align: 'left', size: fs, color });
      return { a, b, c, mobs: [a, b, c], y: y(k) };
    };
    return { hdr, mk, y };
  }

  beat('six', {
    learn: '3 points: 3 lines. 4: 6. 5: 10. How many lines for 6 points? Slide the marker along the scale below to your guess.',
    teach: 'Slide the marker to your guess.',
    ask: 'How many lines do six points determine, no three collinear?',
    answer: '15: the sixth point joins each of the other five, adding 5 lines to the 10.',
  }, async (ctx) => {
    const old = ctx.scene.mobs.slice();
    const L = panelLayout(ctx);
    ctx.say();
    // the five-point picture shrinks into the panel; six fresh points and a count line take its place
    const mini = miniFive(L), cr = countRows(ctx, L);
    const r3 = cr.mk(0, 3, 3), r4 = cr.mk(1, 4, 6), r5 = cr.mk(2, 5, 10), r6 = cr.mk(3, 6, '?', K.muted);
    const cl = P.COUNT_LINE;
    const nl = NL.line(ctx.scene, { y: cl.y, at: cl.at, unit: cl.unit, span: cl.span, ticks: { every: 1, label: 5 } });
    const m = nl.marker({ range: [0, 30], snap: 1, start: 8, label: 'Your guess: the number of lines' });
    await ctx.play(AnimGroup([FadeOut(old, { runTime: 0.8 }), ctx.frame(REG.six, { pad: 10, insets: L.insets, runTime: 1.2 })]));
    const six = P.SIX.map(([id, p]) => dot(p, 5.5, K.text, 30));
    await ctx.play(AnimGroup([LaggedStart(mini.map((q) => FadeIn(q, { runTime: 0.5 })), { lagRatio: 0.03 }), Write(cr.hdr, { runTime: 0.6 }),
      LaggedStart([r3, r4, r5, r6].map((r) => FadeIn(r.mobs, { runTime: 0.5 })), { lagRatio: 0.3 })]));
    await ctx.play(AnimGroup([LaggedStart(six.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.12 }), nl.show()]));
    const g = await ctx.ask(m, { default: 15 });
    ctx.say(g === 15 ? '15. A new point gets a line to each old one: the 4th point adds 3, the 5th adds 4, the 6th adds 5.'
      : `It’s 15. A new point gets a line to each old one: the 4th adds 3, the 5th adds 4, the 6th adds 5. You guessed ${g}.`, 'Six points, all their lines.');
    // the 15 lines draw on while the count climbs
    const lines = allLines(P.SIX, P.SIX_CLIP, K.peri);
    const climb = new Anim({ runTime: 3.0, rateFunc: E.rate.linear }, { update: (a) => { r6.c.setContent(String(Math.round(15 * a))); } });
    r6.c.set({ color: K.peri });
    await ctx.play(AnimGroup([LaggedStart(lines.map((l) => AnimGroup([Create(l.main, { runTime: 0.5 }), FadeIn(l.mobs.slice(1), { runTime: 0.5 })])), { lagRatio: 0.2 }), climb]));
    await ctx.play(m.reveal(15, { tol: 0 }));
    // the jumps between the rows
    const jx = L.colX + 102 * L.ui;
    const jumps = [['+3', 0], ['+4', 1], ['+5', 2]].map(([s, k]) => T(s, [jx, cr.y(k) + L.rowH / 2], { align: 'left', size: L.fs - 3, color: K.muted }));
    await ctx.play(LaggedStart(jumps.map((j) => Write(j, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  // ================================================================== 12. your turn: ten points
  beat('your-turn', {
    learn: 'Your turn. Ten points, none three in a row. How many lines? Hint: each point joins the other 9. Tap one of the four answers.',
    teach: 'Your turn: how many lines for ten points?',
    ask: 'How many lines do ten points determine, no three collinear? Explain.',
    answer: '45. Each point joins the other 9 (10 × 9 = 90), but that counts every line twice, once from each end: 90 ÷ 2 = 45.',
  }, async (ctx) => {
    const n = ctx.narrow;
    await wipe(ctx, 0.8);
    const w = (S.opts = W.options(ctx.scene, [{ id: 'n45', text: '45' }, { id: 'n50', text: '50' }, { id: 'n90', text: '90' }, { id: 'n100', text: '100' }], { size: n ? 16 : 18, markWrong: true, layout: 'row', maxBox: 120 }));
    const band = topBand(ctx);
    ctx.say();
    ctx.frameNow(REG.ten, { pad: 10, insets: { bottom: w.inset().bottom, top: band.h + 6 } });
    const ids = P.TEN.map((x) => x[0]);
    const dots = P.TEN.map(([id, p]) => dot(p, 5.5, K.text, 30));
    await ctx.play(LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.1 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n45' });
    ctx.say(pick === 'n45' ? 'Right: 45. Each point joins the other 9: 10 × 9 = 90. But that counts every line twice, once from each end.'
      : pick === 'n90' ? 'Each point sends 9 lines, so 90 is tempting. But every line was counted from both its ends. Half of 90: 45.'
        : 'Each point sends 9 lines: 10 × 9 = 90. Every line got counted from both its ends, so there are 45.', 'Ten points, counted two ways.');
    await ctx.play(w.reveal('n45'));
    // nine lines from one point
    const p0 = P.TEN[0][1];
    const fan = P.TEN.slice(1).map(([, p]) => FIG.line(p0, p, { stroke: K.peri, width: 2.2, z: 15 }));
    const e1 = T('10 × 9 = 90', [band.cx, band.y], { size: n ? 20 : 24, color: K.peri, z: 40 });
    await ctx.play(LaggedStart(fan.map((l) => Create(l, { runTime: 0.5 })), { lagRatio: 0.2 }));
    await ctx.play(Write(e1, { runTime: 0.9 }));
    // every point does the same: the other lines come in, and each line is met from both of its ends
    const rest = P.pairsOf(ids).filter(([a]) => a !== ids[0]).map(([a, b]) => FIG.line(pt(P.TEN, a), pt(P.TEN, b), { stroke: K.peri, width: 1.8, z: 14 }));
    await ctx.play(LaggedStart(rest.map((l) => Create(l, { runTime: 0.4 })), { lagRatio: 0.08, runTime: 2.6 }));
    const flashes = P.pairsOf(ids).flatMap(([a, b]) => {
      const pa = pt(P.TEN, a), pb = pt(P.TEN, b);
      return [ShowPassingFlash(FIG.line(pa, pb), { color: '#ffffff', strokeWidth: 3.6, runTime: 1.4, width: 0.3 }), ShowPassingFlash(FIG.line(pb, pa), { color: '#ffffff', strokeWidth: 3.6, runTime: 1.4, width: 0.3 })];
    });
    await ctx.play(AnimGroup(flashes));
    const e2 = T('90 ÷ 2 = 45', [band.cx, band.y], { size: n ? 20 : 24, color: K.peri, z: 40 });
    await ctx.play(AnimGroup([FadeOut(e1, { runTime: 0.4 }), Write(e2, { runTime: 0.9 })]));
  });

  // ================================================================== 13. back to the desert
  beat('resolve', {
    learn: 'Back to the desert. Two posts fixed each line (rule one), and each line stays on the flat ground (rule three).',
    teach: 'Back to the desert.',
    ask: 'Which postulates were the desert’s makers relying on?',
    answer: 'Two points determine a line (two posts per line), and a line through two points of a plane lies in that plane (the lines lie on the flat ground).',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const rows = bottomRows(ctx, 1);
    ctx.frameNow(P.DESERT, { pad: 14, insets: { bottom: rows.h + 4 } });
    const d = desertMobs();
    const floor = FIG.closedPath([[P.DESERT[0], P.DESERT[1]], [P.DESERT[2], P.DESERT[1]], [P.DESERT[2], P.DESERT[3]], [P.DESERT[0], P.DESERT[3]]], { stroke: 'none', width: 0, fill: K.lav, fillOpacity: 0.1, z: 0 });
    await ctx.play(AnimGroup([FadeIn([...d.dunes, ...d.lines, d.bird], { runTime: 1.0 })]));
    const posts = P.desertLines().flatMap(([a, b]) => [FIG.smallPost(a), FIG.smallPost(b)]);
    await ctx.play(LaggedStart(posts.map((p) => FadeIn(p, { runTime: 0.4, shift: [0, -18] })), { lagRatio: 0.06 }));
    await ctx.wait(0.3);
    await ctx.play(FadeIn(floor, { runTime: 1.4 }));
    const sp = Math.min(130 * ctx.uiScale, (ctx.size.w - ctx.insets.left - ctx.insets.right) / 3.4);
    const words = ['point', 'line', 'plane'].map((s, k) => T(s, [rows.cx + (k - 1) * sp, rows.y(0)], { size: ctx.narrow ? 22 : 26, color: K.lav, z: 40 }));
    await ctx.play(LaggedStart(words.map((m) => Write(m, { runTime: 0.8 })), { lagRatio: 0.45 }));
  });

  // ================================================================== 13b. what to take away
  beat('takeaway', {
    learn: 'Three postulates to keep: rules we accept without proof and build on. The counting and the bent lines both came from rule one.',
    teach: 'The three postulates.',
    ask: 'State the three postulates from this lesson.',
    answer: 'Two points determine exactly one line. Three noncollinear points determine exactly one plane. A line through two points of a plane lies in that plane.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const left = i.left + (n ? 8 : 40) * ui, width = ctx.size.w - i.right - left - 8;
    const gap = (n ? 86 : 64) * ui, top = Math.max(i.top + 18 * ui, (i.top + ctx.size.h - i.bottom) / 2 - gap);
    const items = ['Two points determine exactly one line.', 'Three noncollinear points determine exactly one plane.', 'A line through two points of a plane lies in that plane.'];
    const rows = items.map((s, k) => [
      T(`${k + 1}`, [left, top + k * gap], { align: 'left', size: n ? 22 : 26, color: K.lav }),
      Text(s, { space: 'hud', at: [left + (n ? 30 : 40) * ui, top + k * gap], align: 'left', width: width - (n ? 30 : 40) * ui, size: n ? 18 : 22, color: K.text, z: 30 }),
    ]);
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  // ================================================================== 14. the next lesson
  beat('teaser', {
    learn: 'Next: measuring. A girl holds a ruler under her dog’s open mouth: one lip at 6, the other at 9. How wide is it?',
    teach: 'Next: The Ruler Postulate.',
    ask: 'How wide is the dog’s mouth?',
    answer: '3 inches, from 9 − 6. The next lesson asks why subtracting works.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    ctx.say();
    ctx.frameNow(REG.teaser, { pad: 10 });
    const U = 0.8, at0 = -4.8, yL = -0.5;
    const xs = (c) => at0 + U * c;
    const [m1, m2] = P.MOUTH;
    const nl = NL.line(ctx.scene, { y: yL, at: at0, unit: U, span: [0, 12], look: 'ruler', ticks: { every: 1, label: (ctx.narrow ? [0, 12] : [0, 1, 2, 3, 4, 5, 7, 8, 10, 11, 12]).filter((c) => c !== m1 && c !== m2) } });
    const dog = FIG.dog(xs(m1), xs(m2), 0.5);
    const girl = FIG.girl([at0 - 0.35, yL - 0.28]);
    await ctx.play(nl.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([LaggedStart(girl.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.05 })]));
    await ctx.play(LaggedStart(dog.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.04 }));
    const drops = [m1, m2].map((c) => FIG.line([xs(c), 0.5], [xs(c), yL], { stroke: K.teal, width: 2, style: { dash: '4 4' }, z: 25 }));
    const pts = [m1, m2].map((c, k) => nl.point('lip' + k, { c }, { name: '', color: K.teal, r: 6 }));
    const glow = [m1, m2].map((c) => new Dot([xs(c), yL - 0.49], { r: 15, style: { fill: K.teal, fillOpacity: 0.22, stroke: 'none' }, z: 9 }));
    const nums = [m1, m2].map((c) => new Label(String(c), { at: [xs(c), yL - 0.49], size: ctx.narrow ? 16 : 20, color: K.teal, z: 30 }));
    await ctx.play(LaggedStart(drops.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([LaggedStart(pts.map((p) => p.show()), { lagRatio: 0.3 }), LaggedStart([...glow.map((m) => FadeIn(m, { runTime: 0.6 })), ...nums.map((m) => Write(m, { runTime: 0.6 }))], { lagRatio: 0.15 })]));
    await ctx.play(Indicate(nums, { runTime: 0.9, scale: 1.5 }));
  });

  root.LESSON = { title: 'Points, Lines, and Planes', beats };
})(window);
