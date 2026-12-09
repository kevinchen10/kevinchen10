// "Points, Lines, and Planes": the opening quote, then the beats below. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: the words "point", "line", "plane" and the plane's surface are lavender; the lines the learner draws and their count periwinkle;
// the two ruler numbers at the end teal; the learner's guess is yellow and the truth blue; green and red only mean right and wrong.
// Everything else is white or gray. Each beat wipes (or reuses) the stage itself, so replaying the beats up to any step always rebuilds the same picture.
// The captions use the same colors (tints(), set by every beat): a word drawn lavender, periwinkle or teal on screen is that color
// in the words while its picture is up, never more than three tinted names in one caption.
(function (root) {
  const { Dot, Label, Text, Create, Write, FadeIn, FadeOut, Transform, LaggedStart, AnimGroup, Succession, Indicate, Track, Rotate, ShowPassingFlash, Anim, TransformMatchingTex } = E;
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

  // ---------------------------------------------------------------- caption tints
  // Each list is a name the figure draws in color; tints(ctx, ...lists) turns exactly those on for this beat and the rest off,
  // so a caption is tinted only while its picture is up. Every beat after the quote calls it, so replays always agree.
  const TT = {
    point: [['point', K.lav, 'text']],
    line: [['line', K.lav, 'text']],
    plane: [['plane', K.lav, 'text'], ['planes', K.lav, 'text'], ['M', K.lav, 'tex']],
    drawn: [['line', K.peri, 'text'], ['lines', K.peri, 'text']],
    lips: [['6', K.teal, 'text'], ['9', K.teal, 'text']],
    counts: [['90', K.peri, 'text'], ['45', K.peri, 'text']],
    Point: [['Point', K.lav, 'text']],
  };
  const ALLT = Object.values(TT).flat();
  function tints(ctx, ...lists) {
    const on = lists.flat(), keep = new Set(on.map(([p]) => p));
    ctx.tint([...ALLT.filter(([p]) => !keep.has(p)).map(([p]) => [p, null]), ...on]);
  }
  const REG = {
    posts: [-6.3, -1.5, 2.5, 2.4], back: [-13, -5.5, 13, 5.5], near: [-6.2, -4, 6.2, 4], abc: [-5.6, -2.6, 5.6, 3.4], once: [-7, -3.6, 7, 3.6], plane: [-6.2, -3.2, 6.2, 3.4],
    swing: [-4.4, -2.0, 4.4, 2.6], bent: [-7, -3.6, 7, 3.6], five: P.FIVE_CLIP, six: [-8.2, -8.1, 8.2, 5.1], ten: [-4.9, -4.7, 4.9, 4.7], teaser: [-7.8, -3.0, 5.4, 5.0], teaserN: [-7.9, -1.8, 5.0, 4.0],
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
    tints(ctx);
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
    tints(ctx);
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
    tints(ctx);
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
    tints(ctx);
    ctx.say();
    const T1 = S.T1, str = S.str;
    const E0 = (S.E = tipAt(T1, TH0));
    await ctx.play(AnimGroup([Transform(str, { pts: FIG.straightPts(T1, E0) }, { runTime: 1.0 }), FadeOut(S.postWords, { runTime: 0.5 })]));
    // the string swings once round the post like a clock hand, leaving gray copies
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
    tints(ctx);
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
    learn: 'Each post shrinks to a *point*. We only picture it: an exact place with no size. Points get capital letters, like $A$ and $B$.',
    teach: 'The posts become points.',
    ask: 'If a point has no size, why do we draw it as a dot?',
    answer: 'So we can see where it is. The dot only marks the place; the point itself takes up no room.',
  }, async (ctx) => {
    tints(ctx, TT.point);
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
    S.dB = dB; S.lb = lb;
  });

  beat('endless', {
    learn: 'The string becomes a *line*: perfectly straight, no thickness, and endless in both directions. The arrowheads mean “keeps going”.',
    teach: 'The string becomes a line.',
    ask: 'Why do we draw arrowheads on a line?',
    answer: 'To show that it goes on without end in both directions.',
  }, async (ctx) => {
    tints(ctx, TT.line);
    ctx.say();
    const T1 = S.T1, E0 = S.E, str = S.str;
    // the string runs on past both dots while the camera pulls back
    const d = unit(T1, E0), far = 70;
    await ctx.play(AnimGroup([ctx.frame(ctx.narrow ? REG.near : REG.back, { pad: 10, runTime: 2.4 }), Transform(str, { pts: [[T1[0] - d[0] * far, T1[1] - d[1] * far], [E0[0] + d[0] * far, E0[1] + d[1] * far]] }, { runTime: 2.4 })]));
    const [a, b] = G.clipLine(T1, E0, viewBox(ctx, 14));
    S.ab = [a, b];
    await ctx.play(Transform(str, { pts: [a, b] }, { runTime: 0.5 }));
    // the arrowheads read the line's ends and direction every frame, so the line can turn later (any-two) and they follow
    const dir = (k) => () => { const u = unit(str.pts[0], str.pts[str.pts.length - 1]); return k ? u : [-u[0], -u[1]]; };
    const heads = [W.chevron(() => str.pts[str.pts.length - 1], dir(1), { stroke: K.text, width: 2.5, z: 12 }), W.chevron(() => str.pts[0], dir(0), { stroke: K.text, width: 2.5, z: 12 })];
    await ctx.play(FadeIn(heads, { runTime: 0.5 }));
    await ctx.play(Indicate(heads, { scale: 1.5, runTime: 0.8 }));
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const wl = FIG.word('line', at(0.8), { dy: -26, size: 24, color: K.lav });
    S.words.push(wl);
    await ctx.play(Write(wl, { runTime: 0.8 }));
  });

  beat('many', {
    learn: 'A line holds more than the two points we marked. Between them and beyond them lie endlessly many more.',
    teach: 'A line holds endlessly many points.',
    ask: 'How many points lie on a line?',
    answer: 'Infinitely many. Every line holds at least two points, and in fact endlessly many.',
  }, async (ctx) => {
    tints(ctx, TT.line);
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

  // point, line and plane are the undefined terms of a deductive system: postulates give them their meaning
  beat('undefined', {
    learn: 'Point, line and plane are last lesson’s undefined terms: we never define them. Postulates say how they behave. Here is the first.',
    teach: 'Point, line, plane: the undefined terms.',
    ask: 'If point, line and plane are never defined, how do we know what they mean?',
    answer: 'From the postulates: statements we accept about how points, lines and planes relate. They give the undefined terms their meaning.',
  }, async (ctx) => {
    tints(ctx, TT.Point, TT.line, TT.plane);
    ctx.say();
    const rows = bottomRows(ctx, 1);
    const lav = (w) => `\\textcolor{${K.lav}}{\\text{${w}}}`;
    const row = (S.undef = rowTex(ctx, `\\text{undefined terms: }${lav('point')},\\ ${lav('line')},\\ ${lav('plane')}`, rows, 0, { size: ctx.narrow ? 16 : 21 }));
    await ctx.play(Write(row, { runTime: 1.2 }));
  });

  beat('rule1', {
    learn: 'Rule one: two points *determine* a line, meaning exactly one line goes through them. A rule accepted without proof is a *postulate*.',
    teach: 'Postulate: two points, exactly one line.',
    ask: 'What does “determine” mean in “two points determine a line”?',
    answer: 'There is a line through the two points, and only one. A postulate is a statement we accept without proof and build on, as in a deductive system.',
  }, async (ctx) => {
    tints(ctx, TT.line);
    ctx.say();
    const band = topBand(ctx);
    const r = (S.rule1 = new Label('\\text{Two points determine exactly one line.}', { space: 'hud', at: [band.cx, band.y], size: ctx.narrow ? 16 : 22, z: 30 }));
    await ctx.play(Write(r, { runTime: 1.2 }));
  });

  // ================================================================== 5. any two points: drag B, the line follows
  const PLACES = 3, APART = 2; // three drops of B, each at least 2 units from the earlier ones

  beat('any-two', {
    learn: 'Does rule one hold for any two points? Drag the white dot at $B$ to three different places and watch the line through $A$ and $B$.',
    teach: 'Drag the white dot at B to three places.',
    ask: 'Wherever B goes, how many lines pass through A and B?',
    answer: 'Always exactly one. Wherever the two points are, one line goes through them, and no second line does.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const rows = bottomRows(ctx, 1);
    const A = S.T1, B0 = S.E.slice(), str = S.str;
    await ctx.play(AnimGroup([FadeOut(live(S.words, S.dB, S.lb, S.undef), { runTime: 0.6 }), ctx.frame(ctx.narrow ? REG.near : REG.back, { pad: 10, insets: { bottom: rows.h + 4 }, runTime: 0.8 })]));
    // the line and the handle stay clear of the rule written above and the counter below
    const keep = { top: topBand(ctx).h + 6, bottom: rows.h + 4 };
    const clip = viewBox(ctx, 14, keep), bounds = viewBox(ctx, 34, keep);
    const lb = FIG.tex('B', () => S.Bp, { dy: 22, size: 22 });
    S.Bp = B0;
    str.pts = G.clipLine(A, B0, clip);
    const spots = [B0.slice()];
    let k = 0, told = false, warned = false;
    const count = () => `places tried: ${k} of ${PLACES}`;
    S.counter = T(count(), [rows.cx, rows.y(0)], { size: ctx.narrow ? 15 : 17, color: K.muted });
    const w = (S.drag = W.dragPoint(ctx.scene, B0, {
      bounds, label: 'The white dot at B: drag it anywhere',
      onRelease: (v) => {
        if (k >= PLACES) return;
        // a drop close to a place already tried does not count, and the caption says why
        if (!spots.every((q) => Math.hypot(q[0] - v[0], q[1] - v[1]) >= APART)) {
          try { warned = true; ctx.say('That spot is close to one you tried. Drag $B$ farther away.', 'Drag B farther away.'); } catch (e) { /* the beat changed */ }
          return;
        }
        spots.push(v.slice()); k++;
        S.counter.setContent(count());
        try {
          if (k >= PLACES && !told) { told = true; ctx.say('Wherever $B$ goes, one line runs through $A$ and $B$, and never a second one. Tap the › arrow to go on.', 'One line every time. Continue.'); }
          else if (warned) { warned = false; ctx.say(); }
        } catch (e) { /* the beat changed */ }
        ctx.poke();
      },
    }));
    w.on((v) => {
      // B never sits on A: a drag that comes too close is pushed back out along the same direction
      const d = Math.hypot(v[0] - A[0], v[1] - A[1]);
      if (d < 1.4) { const u = d > 1e-6 ? [(v[0] - A[0]) / d, (v[1] - A[1]) / d] : [1, 0]; w.setDraft([A[0] + 1.45 * u[0], A[1] + 1.45 * u[1]]); return; }
      S.Bp = v.slice();
      str.pts = G.clipLine(A, v, clip);
      ctx.scene.requestRender();
    });
    if (ctx.rebuilding) { ctx.scene.add(lb, S.counter); w.lock(); return; }
    await ctx.play(AnimGroup([Write(lb, { runTime: 0.5 }), FadeIn(S.counter, { runTime: 0.6 }), Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 })]));
    await ctx.explore({ done: () => k >= PLACES, progress: () => k });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  // ================================================================== 6. three points no line can hold, and the words for it
  const ABC = P.ABC;
  const abcLabel = (id, at) => FIG.tex(id, at, { dy: id === 'C' ? -22 : 22, size: 22 });

  beat('abc', {
    learn: 'Three new points: $A$, $B$ and $C$. Can one straight line pass through all three? Tap “Yes, one line can” or “No line can” below.',
    teach: 'Tap yes or no: a line through A, B, C?',
    ask: 'Can one straight line pass through A, B and C?',
    answer: 'No. Rule one gives exactly one line through A and B, and that line misses C. So no line contains all three.',
  }, async (ctx) => {
    const n = ctx.narrow;
    await wipe(ctx, 0.7);
    const w = (S.opts = W.options(ctx.scene, [{ id: 'yes', text: 'Yes, one line can.' }, { id: 'no', text: 'No line can.' }], { size: n ? 15 : 17 }));
    tints(ctx);
    ctx.say();
    ctx.frameNow(REG.abc, { pad: 12, insets: w.inset() });
    const dots = ['A', 'B', 'C'].map((id) => dot(ABC[id], 5.5, K.text, 20));
    const labs = ['A', 'B', 'C'].map((id) => abcLabel(id, ABC[id]));
    S.abc = { dots, labs };
    await ctx.play(LaggedStart(dots.map((d, i) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(labs[i], { runTime: 0.5 })])), { lagRatio: 0.35 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'no' });
    ctx.say(pick === 'no' ? 'No. Rule one gives just one line through $A$ and $B$, and that line misses $C$. So no line holds all three.'
      : 'No line can. Rule one gives just one line through $A$ and $B$, and it misses $C$. Any line through $C$ misses $A$ or $B$.', 'The one line through A and B.');
    await ctx.play(w.reveal('no'));
    // the only line through A and B, then the gap that keeps C off it
    const ab = (S.abLine = fullLine(ABC.A, ABC.B, viewBox(ctx, 14, { bottom: w.inset().bottom }), K.text));
    await ctx.play(AnimGroup([Create(ab.main, { runTime: 1.0 }), FadeIn(ab.mobs.slice(1), { runTime: 1.0 })]));
    const gap = (S.gap = FIG.gapMark(P.footOnLine(ABC.A, ABC.B, ABC.C), ABC.C));
    await ctx.play(Create(gap, { runTime: 0.7 }));
    await ctx.play(Indicate([dots[2], labs[2]], { scale: 1.6, runTime: 0.9 }));
  });

  beat('collinear', {
    learn: 'Points are *collinear* (“co-” means together) when one line holds them all, and *noncollinear* when no line does. Watch $C$ move.',
    teach: 'Collinear and noncollinear.',
    ask: 'When are three points collinear?',
    answer: 'When one line contains all three. A, B and C are noncollinear; with C moved onto line AB, the three are collinear.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const rows = bottomRows(ctx, 1);
    const { dots, labs } = S.abc, C = ABC.C, F = P.footOnLine(ABC.A, ABC.B, C);
    // every version of the row starts at the same left edge, so only "non" comes and goes while the rest stays put
    const fs = ctx.narrow ? 17 : 21, left = rows.cx - 5.6 * fs;
    const word = (w) => rowTex(ctx, `A,\\,B,\\,C\\ \\text{are }\\textit{${w}}`, rows, 0, { at: [left, rows.y(0)], align: 'left', size: fs });
    const non = word('noncollinear');
    await ctx.play(AnimGroup([S.opts.hide(), Write(non, { runTime: 1.0 })]));
    await ctx.wait(0.6);
    // C slides down onto the line: now one line holds all three, and "non" drops out of the word
    const on = word('collinear');
    await ctx.play(AnimGroup([FadeOut(S.gap, { runTime: 0.4 }), Transform(dots[2], { p: F }, { runTime: 1.2 }), Transform(labs[2], { at: F }, { runTime: 1.2 })]));
    await ctx.play(TransformMatchingTex(non, on, { runTime: 1.0 }));
    await ctx.wait(0.8);
    // and back off it: noncollinear again
    const off = (S.colRow = word('noncollinear'));
    await ctx.play(AnimGroup([Transform(dots[2], { p: C }, { runTime: 1.2 }), Transform(labs[2], { at: C }, { runTime: 1.2 })]));
    await ctx.play(AnimGroup([TransformMatchingTex(on, off, { runTime: 1.0 }), FadeIn(S.gap, { runTime: 0.6 })]));
  });

  // ================================================================== 7. a plane through A, B and C
  // the board under A, B, C (oblique view), and plane M's spot on the stage, clear of the three points
  const ABC_BOARD = [[-5.0, -2.1], [4.4, -2.1], [5.6, 3.0], [-3.8, 3.0]];
  const PLANE_LABEL = [-4.0, 2.45];

  beat('plane', {
    learn: 'No line holds $A$, $B$ and $C$, but one flat surface does. An endless flat surface is a *plane*; we name this one $M$.',
    teach: 'Three points and a plane.',
    ask: 'Why does the board spread past the screen?',
    answer: 'A plane has no edges: it is flat and goes on forever. A drawing shows only a piece of it. Planes are named with a letter, here M.',
  }, async (ctx) => {
    tints(ctx, TT.plane);
    ctx.say();
    const rows = bottomRows(ctx, 2);
    // the line through A and B, its gap and the word below make way; A, B and C stay where they are
    await ctx.play(AnimGroup([FadeOut(live(S.abLine && S.abLine.mobs, S.gap, S.colRow), { runTime: 0.6 }), ctx.frame(REG.abc, { pad: 12, insets: { bottom: rows.h + 4 }, runTime: 0.8 })]));
    // a flat board comes down and settles under the three points
    const bd = FIG.board(ABC_BOARD, { fillOpacity: 0.14 });
    await ctx.play(FadeIn(bd, { shift: [0, -60], runTime: 1.4 }));
    await ctx.play(Indicate(S.abc.dots, { scale: 1.5, runTime: 0.8 }));
    await ctx.wait(0.3);
    // the board's edges turn dashed and it spreads past the stage: a drawn piece of an endless plane
    const ctr = [0.3, 0.45], big = ABC_BOARD.map((p) => [ctr[0] + (p[0] - ctr[0]) * 14, ctr[1] + (p[1] - ctr[1]) * 14]);
    await ctx.play(AnimGroup([new Anim({ runTime: 0.05 }, { begin: () => bd.set({ dash: '9 7' }) }), Transform(bd, { pts: big, fillOpacity: 0.17, strokeOpacity: 0 }, { runTime: 2.4 })]));
    const pl = FIG.tex('\\text{plane }M', PLANE_LABEL, { size: 26, color: K.lav });
    await ctx.play(Write(pl, { runTime: 1.1 }));
  });

  beat('rule2', {
    learn: 'Rule two: three points not on one line determine exactly one plane. Points in one plane are called *coplanar*.',
    teach: 'Three points, exactly one plane.',
    ask: 'A, B and C lie in plane M. What word describes them?',
    answer: 'Coplanar: one plane contains them all. Because they are noncollinear, M is the only plane that does.',
  }, async (ctx) => {
    tints(ctx, TT.plane);
    ctx.say();
    const rows = bottomRows(ctx, 2);
    const r0 = rowTex(ctx, `A,\\,B,\\,C\\ \\text{determine }\\textcolor{${K.lav}}{\\text{plane }M}`, rows, 0);
    const r1 = rowTex(ctx, 'A,\\,B,\\,C\\ \\text{are }\\textit{coplanar}', rows, 1);
    await ctx.play(Write(r0, { runTime: 1.0 }));
    await ctx.wait(0.3);
    await ctx.play(Write(r1, { runTime: 1.0 }));
  });

  // ================================================================== 8. why "noncollinear": a plane turns about a line like a door
  const HINGE = [[-3.1, -0.7], [3.1, -0.7]];
  const DZ = [0.8, 0.46], DY = [0, 1], SWING_L = 1.9, PHI0 = 0.35, PHI_C = 2.05;
  const swingU = (phi) => [Math.cos(phi) * DZ[0] + Math.sin(phi) * DY[0], Math.cos(phi) * DZ[1] + Math.sin(phi) * DY[1]];
  const swingPts = (phi) => {
    const u = swingU(phi);
    return [HINGE[0], HINGE[1], ap(HINGE[1], [u[0] * SWING_L, u[1] * SWING_L]), ap(HINGE[0], [u[0] * SWING_L, u[1] * SWING_L])];
  };
  // the point off the hinge line that stops the door: on the board where it stands at angle PHI_C
  const STOP = (() => { const u = swingU(PHI_C); return [0.9 + u[0] * 1.3, HINGE[0][1] + u[1] * 1.3]; })();

  beat('hinge', {
    learn: 'Why must rule two’s points be *noncollinear*? Here are three points on one line. Watch a plane turn around that line like a door.',
    teach: 'A plane turns around a line like a door.',
    ask: 'Why don’t three collinear points determine a plane?',
    answer: 'A plane can turn about their line like a door on its hinges, so endlessly many planes contain them, and none is the only one.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    tints(ctx, TT.plane);
    ctx.say();
    ctx.frameNow(REG.swing, { pad: 10 });
    const hinge = FIG.line(HINGE[0], HINGE[1], { stroke: K.text, width: 2.4, z: 12 });
    const dts = [-2.4, 0, 2.4].map((x) => dot([x, HINGE[0][1]], 5.5, K.text, 20));
    await ctx.play(AnimGroup([Create(hinge, { runTime: 0.7 }), LaggedStart(dts.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.2 })]));
    await ctx.wait(1.2); // a moment to think before the door moves
    const bd = FIG.board(swingPts(PHI0), { z: 4 });
    await ctx.play(FadeIn(bd, { runTime: 0.7 }));
    await ctx.play(new Anim({ runTime: 3.0, rateFunc: E.rate.thereAndBack }, { update: (a) => { bd.pts = swingPts(PHI0 + (Math.PI - 0.7) * a); } }));
    const ghosts = [20, 55, 90, 125, 160].map((deg) => FIG.board(swingPts(deg * Math.PI / 180), { fillOpacity: 0.06, width: 1.4, opacity: 0.55, z: 3 }));
    await ctx.play(LaggedStart(ghosts.map((g) => FadeIn(g, { runTime: 0.5 })), { lagRatio: 0.15 }));
    await ctx.wait(0.6);
    // a point off the line stops the door: then only one plane is left
    ctx.say('Endlessly many planes hold three points in a row, so those points don’t determine a plane. A point off their line stops the door.', 'A point off the line stops the door.');
    const stop = dot(STOP, 5.5, K.text, 20);
    await ctx.play(AnimGroup([FadeOut(ghosts, { runTime: 0.6 }), FadeIn(stop, { runTime: 0.6 })]));
    await ctx.play(new Anim({ runTime: 1.6, rateFunc: E.rate.smooth }, { update: (a) => { bd.pts = swingPts(PHI0 + (PHI_C - PHI0) * a); } }));
    await ctx.play(Indicate(stop, { scale: 1.8, runTime: 0.8 }));
  });

  // ================================================================== 9. a line through two points of a plane stays in it
  const FL = { A: [-3.0, -0.7], B: [3.5, 0.5] };

  beat('flat', {
    learn: 'Rule three: when a plane holds two points, it holds the whole line through them too. A straight line can’t lift off a flat plane.',
    teach: 'A line through two points of a plane.',
    ask: 'Two points lie in a plane. Where is the line through them?',
    answer: 'In the plane too. That is the third postulate: a line through two points of a plane lies in that plane.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    tints(ctx, TT.plane);
    ctx.say();
    // rule three in words at the top, the same words the takeaway keeps (two rows on a phone)
    const band = topBand(ctx), n = ctx.narrow, rowH = (n ? 22 : 34) * ctx.uiScale;
    const ruleRows = n ? ['\\text{A line through two points of a plane}', '\\text{lies in that plane.}'] : ['\\text{A line through two points of a plane lies in that plane.}'];
    const rule = ruleRows.map((t, k) => new Label(t, { space: 'hud', at: [band.cx, ctx.insets.top + 4 + rowH * (k + 0.5)], size: n ? 15 : 22, z: 30 }));
    const topIn = rowH * ruleRows.length + 10;
    ctx.frameNow(REG.plane, { pad: 12, insets: { top: topIn } });
    // plane M again, already spread past the stage, with two points A and B in it
    const ctr = [0.3, 0.45], big = ABC_BOARD.map((p) => [ctr[0] + (p[0] - ctr[0]) * 14, ctr[1] + (p[1] - ctr[1]) * 14]);
    const bd = FIG.board(big, { fillOpacity: 0.17, strokeOpacity: 0 });
    const pl = FIG.tex('\\text{plane }M', PLANE_LABEL, { size: 26, color: K.lav });
    await ctx.play(AnimGroup([FadeIn(bd, { runTime: 1.0 }), Write(pl, { runTime: 1.0 }), Write(rule, { runTime: 1.2 })]));
    const ds = ['A', 'B'].map((id) => dot(FL[id], 5.5, K.text, 20)), ls = ['A', 'B'].map((id) => FIG.tex(id, FL[id], { dy: 20, size: 22 }));
    await ctx.play(LaggedStart(ds.map((d, i) => AnimGroup([FadeIn(d, { runTime: 0.4 }), Write(ls[i], { runTime: 0.5 })])), { lagRatio: 0.4 }));
    // the line draws on from A to B, then runs on in both directions, still inside the plane
    const st = FIG.line(FL.A, FL.B, { stroke: K.text, width: 2.5, z: 12 });
    await ctx.play(Create(st, { runTime: 0.9 }));
    const [a, b] = G.clipLine(FL.A, FL.B, viewBox(ctx, 14, { top: topIn }));
    const d = unit(FL.A, FL.B);
    const heads = [W.chevron(b, d, { stroke: K.text, width: 2.5, z: 12 }), W.chevron(a, [-d[0], -d[1]], { stroke: K.text, width: 2.5, z: 12 })];
    await ctx.play(AnimGroup([Transform(st, { pts: [a, b] }, { runTime: 0.9 }), FadeIn(heads, { runTime: 0.9 })]));
    await ctx.play(ShowPassingFlash(st, { color: '#ffffff', strokeWidth: 5, runTime: 0.9 }));
  });

  // ================================================================== 10. two lines cannot cross twice
  const BENT_XS = [...Array(41)].map((_, k) => -6 + 0.3 * k);
  const bentL = BENT_XS.map((x) => [x, 0.08 * (x * x - 9)]);
  const bentM = BENT_XS.map((x) => [x, -0.08 * (x * x - 9)]);
  const strL = BENT_XS.map((x) => [x, 0.3 * (x + 3)]);
  const strM = BENT_XS.map((x) => [x, -0.3 * (x + 3)]);

  beat('cross', {
    learn: 'Lines get small letters, like $\\ell$ (a curly l) and $m$. Can two different lines cross twice? These two seem to cross at $A$ and at $B$.',
    teach: 'Can two lines cross twice?',
    ask: 'Can two different lines cross at two points?',
    answer: 'Let students vote. The next step shows why not.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    tints(ctx);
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
    learn: 'I have to confess: I drew these “lines” bent. Suppose two straight lines both passed through $A$ and $B$. Which rule would that break?',
    teach: 'Bent lines! Which rule would break?',
    ask: 'Suppose two straight lines both passed through A and B. Which rule would that break?',
    answer: 'Rule one: two points determine exactly one line. The next step straightens the lines.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const { lm, mm } = S;
    // the bent lines pulse, and the question stays up until the learner moves on
    await ctx.play(Indicate([lm, mm], { scale: 1.0, runTime: 0.9 }));
  });

  beat('one-line', {
    learn: 'That breaks rule one: just one line runs through $A$ and $B$. The supposition is false, so by indirect proof two lines cross at most once.',
    teach: 'At most one crossing.',
    ask: 'Can two different lines meet in two points?',
    answer: 'No. Both lines would contain the same two points, but two points determine exactly one line. Supposing the opposite led to a contradiction, so two lines meet in at most one point (an indirect proof).',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const { lm, mm, dB, lb, q } = S;
    // straightened, the two lines meet only at A, and B splits into two points, one on each line
    const dB2 = dot([3, 0], 5.5, K.text, 22);
    ctx.scene.add(dB2);
    await ctx.play(AnimGroup([Transform(lm, { pts: strL }, { runTime: 1.8 }), Transform(mm, { pts: strM }, { runTime: 1.8 }),
      Transform(dB, { p: [3, 1.8] }, { runTime: 1.8 }), Transform(dB2, { p: [3, -1.8] }, { runTime: 1.8 }), Transform(lb, { at: [3, 1.8] }, { runTime: 1.8 }),
      FadeOut(q, { runTime: 0.5 })]));
  });

  // ================================================================== 9b. turn m: still one crossing
  const ON = P.ONCE;
  const onceBox = [-6.6, -3.3, 6.6, 3.3];
  // line m at direction psi through its pivot, as 41 points across the box (so its arrowheads and name keep working)
  const mPts = (psi) => { const [p, q] = G.clipLine(ON.Q, ap(ON.Q, [Math.cos(psi), Math.sin(psi)]), onceBox); return FIG.straightPts(p, q, 41); };

  beat('once', {
    learn: 'Does that hold for every pair of lines? Watch $m$ turn around one of its points, while the ringed dot marks where it meets $\\ell$.',
    teach: 'Line m turns: still one crossing.',
    ask: 'As m turns, how many points does it share with ℓ?',
    answer: 'One every time (two lines can also miss each other entirely). Never two: that would put two lines through two points.',
  }, async (ctx) => {
    tints(ctx);
    ctx.say();
    const rows = bottomRows(ctx, 1);
    const { mm, dB, lb } = S;
    await ctx.play(AnimGroup([FadeOut(live(dB, lb), { runTime: 0.5 }), ctx.frame(REG.once, { pad: 12, insets: { bottom: rows.h + 4 }, runTime: 0.8 }), Transform(mm, { pts: mPts(ON.psi0) }, { runTime: 0.8 })]));
    const X = dot(P.crossAt(ON.psi0), 7, K.text, 24);
    const ring = FIG.ring(P.crossAt(ON.psi0), 13, K.text, 1.6);
    const read = T('points shared by ℓ and m: 1', [rows.cx, rows.y(0)], { size: ctx.narrow ? 15 : 17, color: K.muted });
    await ctx.play(AnimGroup([FadeIn([X, ring], { runTime: 0.5 }), FadeIn(read, { runTime: 0.6 })]));
    // m turns about its pivot; the crossing slides along ℓ, and there is always exactly one
    const turn = (from, to, runTime) => new Anim({ runTime, rateFunc: E.rate.smooth }, { update: (a) => {
      const psi = from + (to - from) * a, c = P.crossAt(psi);
      mm.pts = mPts(psi); X.p = c; ring.p = c;
    } });
    await ctx.play(turn(ON.psi0, ON.psi1, 3.0));
    await ctx.play(turn(ON.psi1, ON.psi2, 1.8));
    await ctx.play(Indicate([X, read], { scale: 1.3, runTime: 0.8 }));
  });

  // ================================================================== 10. five points, every line
  const dotsAndLabels = (list, ids) => list.map(([id, p]) => dot(p, 5.5, K.text, 30));
  // all the lines through every pair of the points, as clipped full lines (no animation)
  function allLines(list, clip, color) {
    return P.pairsOf(list.map((x) => x[0])).map(([a, b]) => fullLine(pt(list, a), pt(list, b), clip, color));
  }
  const counter = (ctx, band, s, color = K.peri) => T(s, [band.cx, band.y], { size: ctx.narrow ? 20 : 24, color, z: 40 });
  // "N points: K lines" as two pieces, the points white and the lines periwinkle, meeting at the middle of the band
  const pointsLines = (ctx, band, np, nl) => {
    const o = { size: ctx.narrow ? 20 : 24, z: 40 }, gap = 5 * ctx.uiScale;
    return [T(`${np} points:`, [band.cx - gap, band.y], Object.assign({ align: 'right', color: K.text }, o)), T(`${nl} lines`, [band.cx + gap, band.y], Object.assign({ align: 'left', color: K.peri }, o))];
  };

  beat('count', {
    learn: 'Now count lines. Rule one gives each pair of points one line. With no three points in a row, 3 points give 3 lines and 4 give 6.',
    teach: '3 points: 3 lines. 4 points: 6 lines.',
    ask: 'Why do four points give 6 lines, not 4?',
    answer: 'Every pair of points gets a line: the four sides and also the two diagonals, 6 pairs in all. If three of the points stood in a row, those three would share one line instead of three, so there would be fewer lines.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    tints(ctx, TT.drawn);
    ctx.say();
    const band = topBand(ctx);
    ctx.frameNow(REG.five, { pad: 12, insets: { top: band.h + 6 } });
    // three points and their 3 lines, then four points and their 6 (which stay)
    const sets = [[P.THREE, 3], [P.FOUR, 6]];
    for (let k = 0; k < sets.length; k++) {
      const [set, count] = sets[k];
      const dots = dotsAndLabels(set);
      const lines = allLines(set, P.FIVE_CLIP, K.peri);
      const c = pointsLines(ctx, band, set.length, count);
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
    tints(ctx, TT.drawn);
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
  // the rows "3 → 3", "4 → 6", "5 → 10" (and "6 → ?"): each row is its points (white), an arrow (gray) and its lines (periwinkle)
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
    tints(ctx, TT.drawn);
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
    learn: 'Your turn: ten points, no three in a row. How many lines? Think it through, then tap 45, 50, 90 or 100 below.',
    teach: 'Your turn: tap 45, 50, 90 or 100 lines.',
    ask: 'How many lines do ten points determine, no three collinear? Explain.',
    answer: '45. Each point joins the other 9 (10 × 9 = 90), but that counts every line twice, once from each end: 90 ÷ 2 = 45.',
  }, async (ctx) => {
    const n = ctx.narrow;
    await wipe(ctx, 0.8);
    const w = (S.opts = W.options(ctx.scene, [{ id: 'n45', text: '45' }, { id: 'n50', text: '50' }, { id: 'n90', text: '90' }, { id: 'n100', text: '100' }], { size: n ? 16 : 18, markWrong: true, layout: 'row', maxBox: 120 }));
    const band = topBand(ctx);
    tints(ctx, TT.drawn);
    ctx.say();
    ctx.frameNow(REG.ten, { pad: 10, insets: { bottom: w.inset().bottom, top: band.h + 6 } });
    const ids = P.TEN.map((x) => x[0]);
    const dots = P.TEN.map(([id, p]) => dot(p, 5.5, K.text, 30));
    await ctx.play(LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.1 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'n45' });
    // the feedback's 90 and 45 are the periwinkle numbers of the equation drawn next
    tints(ctx, TT.drawn, TT.counts);
    ctx.say(pick === 'n45' ? 'Right: 45. Each point joins the other 9: 10 × 9 = 90. But that counts every line twice, once from each end.'
      : pick === 'n90' ? 'Each point sends 9 lines, so 90 is tempting. But every line was counted from both its ends. Half of 90: 45.'
        : 'Each point sends 9 lines: 10 × 9 = 90. Every line got counted from both its ends, so there are 45.', 'Ten points, counted two ways.');
    await ctx.play(w.reveal('n45'));
    // nine lines from one point
    const p0 = P.TEN[0][1];
    const fan = P.TEN.slice(1).map(([, p]) => FIG.line(p0, p, { stroke: K.peri, width: 2.2, z: 15 }));
    // both rows start at the same left edge, so the part they share stays put while the rest changes
    const es = n ? 20 : 24, ex = band.cx - 4.1 * es;
    const e1 = new Label('10 \\times 9 = 90', { space: 'hud', at: [ex, band.y], align: 'left', size: es, color: K.peri, z: 40 });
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
    // counted twice, so halve: "÷ 2" comes in and 90 becomes 45
    const e2 = new Label('10 \\times 9 \\div 2 = 45', { space: 'hud', at: [ex, band.y], align: 'left', size: es, color: K.peri, z: 40 });
    await ctx.play(TransformMatchingTex(e1, e2, { runTime: 1.3 }));
    await ctx.play(Indicate(e2, { scale: 1.15, runTime: 0.8 }));
  });

  // ================================================================== 13. back to the desert
  beat('resolve', {
    learn: 'Back to the desert. Two posts fixed each line (rule one), and each line stays on the flat ground (rule three).',
    teach: 'Back to the desert.',
    ask: 'Which postulates were the desert’s makers relying on?',
    answer: 'Two points determine a line (two posts per line), and a line through two points of a plane lies in that plane (the lines lie on the flat ground).',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tints(ctx, TT.point, TT.line, TT.plane);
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
    tints(ctx);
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
    learn: 'Next: measuring. After a Peanuts strip: a girl holds a ruler under her dog’s mouth, one lip at 6, the other at 9. How wide is it?',
    teach: 'Next: The Ruler Postulate.',
    ask: 'How wide is the dog’s mouth?',
    answer: '3 inches, from 9 − 6. The next lesson asks why subtracting works.',
  }, async (ctx) => {
    await wipe(ctx, 0.8);
    tints(ctx, TT.lips);
    ctx.say();
    const n = ctx.narrow;
    ctx.frameNow(n ? REG.teaserN : REG.teaser, { pad: n ? 6 : 10 });
    const U = 0.8, at0 = -4.8, yL = -0.5;
    const xs = (c) => at0 + U * c;
    const [m1, m2] = P.MOUTH;
    const nl = NL.line(ctx.scene, { y: yL, at: at0, unit: U, span: [0, 12], look: 'ruler', ticks: { every: 1, label: (ctx.narrow ? [0, 12] : [0, 1, 2, 3, 4, 5, 7, 8, 10, 11, 12]).filter((c) => c !== m1 && c !== m2) } });
    const dog = FIG.dog(xs(m1), xs(m2), 0.5);
    // on a phone the hand starts farther left, so its dot stays clear of the ruler's 0
    const girl = FIG.girl([at0 - (n ? 0.75 : 0.35), yL - 0.28]);
    await ctx.play(nl.show({ runTime: 1.2 }));
    await ctx.play(AnimGroup([LaggedStart(girl.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.05 })]));
    await ctx.play(LaggedStart(dog.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.04 }));
    const drops = [m1, m2].map((c) => FIG.line([xs(c), 0.5], [xs(c), yL], { stroke: K.teal, width: 2, style: { dash: '4 4' }, z: 25 }));
    const pts = [m1, m2].map((c, k) => nl.point('lip' + k, { c }, { name: '', color: K.teal, r: 6 }));
    // each number sits in a soft glow under its tick; on a phone the pair drops a little lower (in pixels), clear of the teal dots
    const cam = ctx.scene.cam, upp = Math.abs(cam.toWorld([0, 1])[1] - cam.toWorld([0, 0])[1]);
    const ny = n ? yL - 27 * upp : yL - 0.49;
    const glow = [m1, m2].map((c) => new Dot([xs(c), ny], { r: n ? 12 : 15, style: { fill: K.teal, fillOpacity: 0.22, stroke: 'none' }, z: 9 }));
    const nums = [m1, m2].map((c) => new Label(String(c), { at: [xs(c), ny], size: n ? 17 : 20, color: K.teal, z: 30 }));
    await ctx.play(LaggedStart(drops.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 }));
    await ctx.play(AnimGroup([LaggedStart(pts.map((p) => p.show()), { lagRatio: 0.3 }), LaggedStart([...glow.map((m) => FadeIn(m, { runTime: 0.6 })), ...nums.map((m) => Write(m, { runTime: 0.6 }))], { lagRatio: 0.15 })]));
    await ctx.play(Indicate(nums, { runTime: 0.9, scale: 1.5 }));
  });

  root.LESSON = { title: 'Points, Lines, and Planes', beats };
})(window);
