// "Heron's Theorem": the opening quote, then the beats, written for someone meeting the formula for the first time:
// every figure is on screen before it is named or asked about, one idea per beat, a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (bermuda) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors, one per quantity: side a gold, side b lavender, side c violet, the altitude h pink, the semiperimeter s and its
// bar teal; areas, x, the maps, outlines and letters white; coasts, construction and extensions gray. The learner's guess
// yellow, the truth blue; green and red only mean right and wrong.
(function (root) {
  const { Dot, Label, Text, Line, Poly, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, ShowPassingFlash, tween } = E;
  const HT = root.HT;
  const K = { text: '#FFFFFF', muted: '#888888', teal: '#5CD0B3', gold: '#F0AC5F', lav: '#C08CE8', violet: '#8C93F5', pink: '#EE8FC6' };
  const CL = { a: K.gold, b: K.lav, c: K.violet, h: K.pink, s: K.teal };
  // Colors in the words (inside $...$ only): a gold, b lavender, c violet, h pink, s teal.
  const TINT = [['a', K.gold, 'tex'], ['b', K.lav, 'tex'], ['c', K.violet, 'tex'], ['h', K.pink, 'tex'], ['s', K.teal, 'tex']];
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const hasKid = (m) => m && m.scene;
  const pt = (p) => (typeof p === 'function' ? p() : p);
  const ins = (...is) => E.mergeInsets(...is.map((x) => x || {}));
  const T = (s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: 16, color: K.text, z: 30 }, o));
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const centerX = (ctx) => ctx.insets.left + (ctx.size.w - ctx.insets.left - ctx.insets.right) / 2;
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: extra, pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: extra, pad: pad(ctx) });
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const fadeOf = (mobs, runTime = 0.5) => { const list = [...new Set(mobs.flat(Infinity).filter(hasKid))]; return list.length ? FadeOut(list, { runTime }) : E.Wait(0.01); };
  const seg = (p, q, color, o = {}) => { const m = Line(pt(p), pt(q), Object.assign({ stroke: color, width: 4, z: 14 }, o)); if (typeof p === 'function' || typeof q === 'function') m.addUpdater(() => { m.pts = [pt(p), pt(q)]; }); return m; };
  const livePoly = (fn, o = {}) => { const m = Poly(fn(), Object.assign({ closed: true, stroke: K.text, width: 2, z: 6, join: 'round' }, o)); m.addUpdater(() => { m.pts = fn(); }); return m; };
  // the rough px size of a number label, so a side label can clear its side
  const numExt = (sz, t) => [sz * 0.55 * t.length, sz * 0.9];
  const labSize = (ctx) => (ctx.narrow ? 16 : 18);
  // a label beside a world point (or a function giving one): below, above, left or right of it, or at a heading in degrees
  const lab = (ctx, tex, at, where, o = {}) => {
    const g = (o.gap ?? 10) * ctx.uiScale;
    const op = { at, size: o.size || labSize(ctx), color: o.color || K.text, z: o.z || 26 };
    if (where === 'below') Object.assign(op, { valign: 'top', dy: g });
    else if (where === 'above') Object.assign(op, { valign: 'bottom', dy: -g });
    else if (where === 'left') Object.assign(op, { align: 'right', dx: -g });
    else if (where === 'right') Object.assign(op, { align: 'left', dx: g });
    else if (typeof where === 'number') { const a = where * Math.PI / 180, k = g * 1.6; Object.assign(op, { dx: Math.cos(a) * k, dy: -Math.sin(a) * k }); }
    return new Label(tex, op);
  };
  // a label beside side pq of a triangle with third corner r: inside the triangle (default) or outside it, `gap` px from the side
  // (plus half its size across the side, when `ext` gives the label's rough [width, height] in px)
  const sideLab = (ctx, tex, p, q, r, o = {}) => new Label(tex, {
    at: () => {
      const P = pt(p), Q = pt(q), R = pt(r), t = o.t ?? 0.5, d = HT.sub(Q, P), m = [P[0] + d[0] * t, P[1] + d[1] * t], L = Math.hypot(...d) || 1;
      let n = [-d[1] / L, d[0] / L];
      if ((R[0] - m[0]) * n[0] + (R[1] - m[1]) * n[1] < 0) n = [-n[0], -n[1]];
      if (o.out) n = [-n[0], -n[1]];
      const ext = o.ext ? Math.abs(n[0]) * o.ext[0] / 2 + Math.abs(n[1]) * o.ext[1] / 2 : 0;
      const g = ((o.gap ?? 15) + ext) * ctx.uiScale / ctx.scene.cam.s;
      return [m[0] + n[0] * g, m[1] + n[1] * g];
    },
    size: o.size || labSize(ctx) + 1, color: o.color || K.text, z: 26,
  });
  const rightMark = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ rpx: ctx.narrow ? 10 : 13, color: K.text, width: 2, right: true, fill: 0, label: '', z: 15 }, o));
  // color the side letters, h and s in a formula (never a letter inside a command name)
  const cx = (t) => t.replace(/\\[a-zA-Z]+|[abchs]/g, (m) => (m.length === 1 ? `\\textcolor{${CL[m]}}{${m}}` : m));
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const HERON = '\\sqrt{s(s - a)(s - b)(s - c)}';
  const eqsOf = (ctx, o = {}) => CH9.eqs(ctx.scene, Object.assign({ reserve: ctx.narrow ? 3 : undefined }, o));
  const cardOf = (ctx, content, place) => CH9.card(ctx.scene, content, Object.assign({ place, size: ctx.narrow ? 15 : 17 }, ctx.narrow ? { width: ctx.size.w - ctx.insets.left - ctx.insets.right - 8 } : {}));
  const counterAt = (ctx) => [centerX(ctx), ctx.size.h - ctx.insets.bottom - 14 * ctx.uiScale];
  const counterIns = (ctx) => ({ bottom: Math.round(30 * ctx.uiScale) });
  const tell = (ctx, learn, teach) => ctx.say(learn, teach);
  // one press does it all: leaving an explore moves straight on to the next beat
  async function moveOn(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  const fillOnly = (ctx, pts, color, opacity, z = 5) => CH9.region(ctx.scene, pts, { color, width: 0, fill: color, fillOpacity: opacity, z });
  // move a world point (or a list of them) held in an object field
  const slide = (obj, key, to, runTime = 1.2) => {
    let from = null;
    const many = Array.isArray(to[0]);
    return new E.Anim({ runTime }, {
      begin: () => { from = many ? obj[key].map((p) => p.slice()) : obj[key].slice(); },
      update: (a) => { obj[key] = many ? from.map((p, i) => [p[0] + (to[i][0] - p[0]) * a, p[1] + (to[i][1] - p[1]) * a]) : [from[0] + (to[0] - from[0]) * a, from[1] + (to[1] - from[1]) * a]; },
      finish: () => { obj[key] = many ? to.map((p) => p.slice()) : to.slice(); },
    });
  };
  // a segment [p, q] held in obj[key] carried rigidly onto [p2, q2] (same length): its middle slides, it turns the short way
  const carry = (obj, key, to, runTime = 1.4) => {
    let from = null;
    return new E.Anim({ runTime }, {
      begin: () => { from = obj[key].map((p) => p.slice()); },
      update: (a) => {
        const [p, q] = from, [p2, q2] = to;
        const m0 = HT.mid(p, q), m1 = HT.mid(p2, q2), L = HT.hyp(p, q) / 2;
        const t0 = Math.atan2(q[1] - p[1], q[0] - p[0]), t1 = Math.atan2(q2[1] - p2[1], q2[0] - p2[0]);
        let dt = t1 - t0; while (dt > Math.PI) dt -= 2 * Math.PI; while (dt < -Math.PI) dt += 2 * Math.PI;
        const t = t0 + dt * a, m = [m0[0] + (m1[0] - m0[0]) * a, m0[1] + (m1[1] - m0[1]) * a];
        obj[key] = [[m[0] - Math.cos(t) * L, m[1] - Math.sin(t) * L], [m[0] + Math.cos(t) * L, m[1] + Math.sin(t) * L]];
      },
      finish: () => { obj[key] = to.map((p) => p.slice()); },
    });
  };
  // the takeaway list: numbered lines, measured and stacked in the middle of the stage
  function listLines(ctx, lines) {
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const avail = ctx.size.w - i.left - i.right, width = n ? avail - 16 * ui : Math.min(avail - 80 * ui, 720 * ui);
    const left = n ? i.left + 8 * ui : i.left + (avail - width) / 2;
    const numW = (n ? 26 : 36) * ui, size = n ? 15 : 18, lh = size * ui * 1.25;
    const textW = width - numW;
    const hs = lines.map((s) => W.measure(s, { size: size * ui, width: textW }).h || lh);
    const gap = (n ? 12 : 14) * ui;
    const total = hs.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
    let y = Math.max(i.top + 10 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    return lines.map((s, k) => {
      const r = [
        T(`${k + 1}`, [left, y], { align: 'left', valign: 'top', size: size + 2, color: K.muted }),
        Text(s, { space: 'hud', at: [left + numW, y], align: 'left', valign: 'top', width: textW, size, color: K.text, z: 30 }),
      ];
      y += hs[k] + gap;
      return r;
    });
  }

  // ================================================================== the Bermuda Triangle (hook)
  const MP = HT.MAP;
  // on a phone the map gets room on both sides, so the names and lengths clear the Back and Continue zones
  const mapBox = (ctx) => (ctx.narrow ? [MP.box[0] - 1.4, MP.box[1], MP.box[2] + 1, MP.box[3]] : MP.box);
  function buildMap(ctx) {
    const m = (S.map = {});
    m.coast = ['florida', 'cuba', 'hispaniola', 'puertoRico', 'bermuda'].map((k) => Poly(HT.COAST[k], { closed: k !== 'florida', stroke: K.muted, width: 1.5, fill: k === 'florida' ? 'none' : K.muted, fillOpacity: 0.15, z: 8 }));
    m.dots = [MP.F, MP.B, MP.P].map((p) => new Dot(p, { r: 5, z: 16 }));
    const sz = ctx.narrow ? 14 : 16;
    m.names = [
      Text('Florida', { at: MP.F, align: 'right', dx: -14, dy: 16, size: sz, color: K.muted, z: 18 }),
      Text('Bermuda', { at: MP.B, align: 'right', dx: -10, dy: -4, size: sz, color: K.muted, z: 18 }),
      Text('Puerto Rico', { at: MP.P, valign: 'top', dy: 14, size: sz, color: K.muted, z: 18 }),
    ];
    m.tri = Poly([MP.F, MP.B, MP.P], { closed: true, stroke: K.text, width: 2.5, z: 12, join: 'round' });
    m.side = { a: seg(MP.P, MP.B, K.gold, { width: 4 }), b: seg(MP.F, MP.P, K.lav, { width: 4 }), c: seg(MP.F, MP.B, K.violet, { width: 4 }) };
    const ls = ctx.narrow ? 14 : 17, ext = [ls * 4, ls * 1.1];
    m.lab = {
      a: sideLab(ctx, '1{,}000\\text{ mi}', MP.P, MP.B, MP.F, { out: true, gap: 6, ext, size: ls, t: 0.42 }),
      // inside the triangle: outside, it would sit on the islands
      b: sideLab(ctx, '1{,}000\\text{ mi}', MP.F, MP.P, MP.B, { gap: 6, ext, size: ls, t: 0.55 }),
      c: sideLab(ctx, '1{,}100\\text{ mi}', MP.F, MP.B, MP.P, { out: true, gap: 6, ext, size: ls, t: 0.45 }),
    };
    return m;
  }
  const mapMobs = (m) => [m.coast, m.dots, m.names, m.tri];

  beat('bermuda', {
    learn: 'The Bermuda Triangle is a stretch of the Atlantic Ocean with its corners at Bermuda, southern Florida and Puerto Rico.',
    teach: 'Watch the triangle draw across the ocean.',
    ask: 'Where is the Bermuda Triangle?',
    answer: 'In the Atlantic Ocean, with its corners at Bermuda, southern Florida and Puerto Rico.',
  }, async (ctx) => {
    reset();
    ctx.say();
    const m = buildMap(ctx);
    camNow(ctx, mapBox(ctx));
    await ctx.play(LaggedStart(m.coast.map((c) => Create(c, { runTime: 1 })), { lagRatio: 0.25 }));
    await ctx.play(LaggedStart(m.dots.map((d) => FadeIn(d, { runTime: 0.4 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(m.names.map((n) => FadeIn(n, { runTime: 0.5 }))));
    await ctx.play(Create(m.tri, { runTime: 1.4 }));
  });

  // a ship or a plane that crosses into the triangle and fades out partway
  function crosser(parts, path, scale = 1) {
    const o = { at: path[0].slice() };
    const mobs = parts.map(([pts, closed]) => { const m = Poly(pts.map((p) => [p[0] * scale + o.at[0], p[1] * scale + o.at[1]]), { closed, stroke: K.text, width: 1.8, z: 20, join: 'round' }); m.addUpdater(() => { m.pts = pts.map((p) => [p[0] * scale + o.at[0], p[1] * scale + o.at[1]]); }); return m; });
    return { o, mobs };
  }
  beat('legend', {
    learn: 'Over 50 ships and some 20 planes are said to have vanished inside it, though many of the tales fall apart when they are checked.',
    teach: 'Watch a ship and a plane fade away.',
    ask: 'What is the Bermuda Triangle known for?',
    answer: 'Stories of vanished ships and planes, over 50 ships and some 20 planes, though many of the stories have little to back them up.',
  }, async (ctx) => {
    ctx.say();
    const sh = HT.SHIP, pl = HT.PLANE;
    const ship = crosser([[sh.hull, true], [sh.mast, false], [sh.sail, true]], sh.path);
    const plane = crosser([[pl.body, true], [pl.wings, true], [pl.tail, true]], pl.path);
    await ctx.play(AnimGroup([FadeIn(ship.mobs, { runTime: 0.4 }), FadeIn(plane.mobs, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([slide(ship.o, 'at', sh.path[1], 2.4), slide(plane.o, 'at', pl.path[1], 2.4),
      Succession([E.Wait(1.2), FadeOut([...ship.mobs, ...plane.mobs], { runTime: 1.2 })])]));
  });

  beat('sides', {
    learn: 'On this map its sides measure 1,000 miles, 1,000 miles and 1,100 miles. But nothing on the map marks an altitude.',
    teach: 'Watch the three side lengths appear.',
    ask: 'What do we know about the Bermuda Triangle\'s size?',
    answer: 'Only its three sides: about 1,100 miles, and two of about 1,000 miles. No altitude is given.',
  }, async (ctx) => {
    ctx.say();
    const m = S.map;
    for (const k of ['c', 'b', 'a']) await ctx.play(AnimGroup([Create(m.side[k], { runTime: 0.6 }), Write(m.lab[k], { runTime: 0.5 })]));
  });

  // worded alike, so no option stands out; a no-break space keeps "sq mi" together
  const SIZE_OPTS = [{ id: 'n3100', text: 'About 3,100 sq\u00a0mi' }, { id: 'n460k', text: 'About 460,000 sq\u00a0mi' }, { id: 'n1100k', text: 'About 1,100,000 sq\u00a0mi' }];
  beat('size-guess', {
    learn: 'How many square miles does the Bermuda Triangle cover? Make a guess now; we\'ll check it at the end.',
    teach: 'Tap one of the three areas below.',
    ask: 'About how many square miles does the Bermuda Triangle cover?',
    answer: 'Held until the end of the lesson. (About 460,000 square miles, by Heron\'s Theorem.)',
  }, async (ctx) => {
    ctx.say();
    const w = (S.opts = options(ctx, SIZE_OPTS));
    await ctx.play(cam(ctx, mapBox(ctx), { bottom: w.inset().bottom }, 0.8));
    await ctx.play(w.show());
    S.size = await ctx.ask(w, { default: 'n460k' });
    tell(ctx, 'Your guess is kept. To check it, we need a way to find an area from three sides alone.', 'Your guess is kept for the end.');
    await ctx.wait(1.5);
  });

  // ================================================================== do three sides settle the area?
  function buildSSS(ctx) {
    const q = (S.sss = {});
    const copy = HT.sssCopy(ctx.narrow);
    q.r1 = CH9.region(ctx.scene, HT.SSS.t1, { color: K.text, width: 0, fill: K.text, fillOpacity: 0.08, z: 6 });
    q.r2 = CH9.region(ctx.scene, copy, { color: K.text, width: 0, fill: K.text, fillOpacity: 0.08, z: 6 });
    const mk = (r) => {
      const P = (i) => () => r.pts()[i];
      return {
        side: [seg(P(0), P(1), K.gold, { width: 3.5 }), seg(P(1), P(2), K.lav, { width: 3.5 }), seg(P(2), P(0), K.violet, { width: 3.5 })],
        lab: [sideLab(ctx, col(K.gold, 'a'), P(0), P(1), P(2), { out: true, gap: 13 }), sideLab(ctx, col(K.lav, 'b'), P(1), P(2), P(0), { out: true, gap: 13 }), sideLab(ctx, col(K.violet, 'c'), P(2), P(0), P(1), { out: true, gap: 13 })],
      };
    };
    q.f1 = mk(q.r1); q.f2 = mk(q.r2);
    return q;
  }
  const SSS_OPTS = [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }];
  const SSS_SAY = {
    no: 'Right. The same three sides make them congruent, by S.S.S., and the Area Postulate gives congruent triangles equal areas.',
    yes: 'They can\'t: the same three sides make them congruent, by S.S.S., and the Area Postulate gives congruent triangles equal areas.',
  };
  beat('sss-guess', {
    learn: 'Our triangle area formulas need an altitude, and here we know only sides. Can two triangles with the same three sides have different areas?',
    teach: 'Tap Yes or No below.',
    ask: 'Can two triangles with the same three sides have different areas?',
    answer: 'No. Three pairs of equal sides make the triangles congruent (S.S.S.), and congruent triangles have equal areas (the Area Postulate). So the three sides settle the area.',
  }, async (ctx) => {
    await ctx.play(S.opts.hide());
    await wipe(ctx);
    ctx.say();
    const q = buildSSS(ctx);
    const w = (S.opts = options(ctx, SSS_OPTS));
    camNow(ctx, HT.sssBox(ctx.narrow), { bottom: w.inset().bottom });
    for (const f of [q.f1, q.f2]) {
      await ctx.play(LaggedStart(f.side.map((s) => Create(s, { runTime: 0.6 })), { lagRatio: 0.4 }));
      await ctx.play(LaggedStart(f.lab.map((l) => Write(l, { runTime: 0.4 })), { lagRatio: 0.3 }));
    }
    ctx.scene.add(q.r1.fillMob, q.r2.fillMob);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    tell(ctx, SSS_SAY[g] || SSS_SAY.no, 'Same three sides, same area.');
    await ctx.play(w.reveal('no'));
    // the copy turns back and lands exactly on the first triangle
    const d = HT.sssShift(ctx.narrow);
    await ctx.play(FadeOut(q.f2.lab, { runTime: 0.4 }));
    await ctx.play(q.r2.isometry({ turn: -HT.SSS.turn, shift: [-d[0], -d[1]] }, { runTime: 2 }));
    await ctx.play(AnimGroup([q.r1.flash(), q.r2.flash()]));
    await ctx.wait(1);
  });

  beat('heron', {
    learn: 'In the first century AD, Heron of Alexandria proved a formula for the area from the sides alone. Archimedes likely found it first.',
    teach: 'Read the name and the date.',
    ask: 'Who proved a formula for a triangle\'s area from its sides, and when?',
    answer: 'Heron of Alexandria, in the first century AD. Archimedes is thought to have found it earlier, but Heron\'s proof is the one that has survived.',
  }, async (ctx) => {
    await ctx.play(S.opts.hide());
    await wipe(ctx);
    ctx.say();
    const cxp = centerX(ctx), mid = (ctx.insets.top + ctx.size.h - ctx.insets.bottom) / 2;
    const big = ctx.narrow ? 24 : 32, small = ctx.narrow ? 16 : 20;
    S.heronText = [T('Heron of Alexandria', [cxp, mid - big * 0.9], { size: big }), T('first century AD', [cxp, mid + small * 0.6], { size: small, color: K.muted })];
    await ctx.play(Write(S.heronText[0], { runTime: 1.2 }));
    await ctx.play(FadeIn(S.heronText[1], { runTime: 0.8 }));
  });

  // ================================================================== the semiperimeter, on the 17, 10, 9 triangle
  const EX = HT.EX, BA = HT.BAR;
  function buildExample(ctx) {
    const e = (S.ex = {});
    e.seg = { a: [EX.L, EX.R], b: [EX.R, EX.T], c: [EX.T, EX.L] };
    const end = (k, i) => () => e.seg[k][i];
    e.side = { a: seg(end('a', 0), end('a', 1), K.gold, { width: 4 }), b: seg(end('b', 0), end('b', 1), K.lav, { width: 4 }), c: seg(end('c', 0), end('c', 1), K.violet, { width: 4 }) };
    const sz = labSize(ctx) + 1;
    // each side's letter beside its length, so a, b, c are 17, 10, 9 from here on
    const nl = (k, n) => `${col(CL[k], k)} = ${n}`;
    e.num = { a: sideLab(ctx, nl('a', 17), EX.L, EX.R, EX.T, { out: true, gap: 7, ext: numExt(sz, 'a = 17'), size: sz }), b: sideLab(ctx, nl('b', 10), EX.R, EX.T, EX.L, { out: true, gap: 7, ext: numExt(sz, 'b = 10'), size: sz }), c: sideLab(ctx, nl('c', 9), EX.T, EX.L, EX.R, { out: true, gap: 7, ext: numExt(sz, 'c = 9'), size: sz }) };
    e.ghost = Poly([EX.L, EX.R, EX.T], { closed: true, stroke: K.muted, width: 1.5, dash: '6 5', z: 8, join: 'round' });
    return e;
  }
  const barOf = (p, q, color, o = {}) => seg(p, q, color, Object.assign({ width: 8, cap: 'butt', z: 14 }, o));

  beat('perimeter', {
    learn: 'Take a triangle with sides $a = 17$, $b = 10$ and $c = 9$. Laid end to end they make its perimeter, ${17 + 10 + 9 = 36}$.',
    teach: 'Watch the sides form one line.',
    ask: 'What is the perimeter of a triangle with sides 17, 10 and 9?',
    answer: '36: the three sides laid end to end, 17 + 10 + 9.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const e = buildExample(ctx);
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, EX.barBox, eq.inset());
    await ctx.play(LaggedStart(['a', 'b', 'c'].map((k) => Create(e.side[k], { runTime: 0.7 })), { lagRatio: 0.4 }));
    await ctx.play(LaggedStart(['a', 'b', 'c'].map((k) => Write(e.num[k], { runTime: 0.4 })), { lagRatio: 0.3 }));
    // the sides come down and lie end to end; a dashed ghost keeps the triangle's place
    ctx.scene.add(e.ghost);
    await ctx.play(AnimGroup([FadeOut([e.num.a, e.num.b, e.num.c], { runTime: 0.4 }), FadeIn(e.ghost, { runTime: 0.4 })]));
    const E36 = BA.ends, y = BA.y36;
    const target = { a: [[E36.a[0], y], [E36.a[1], y]], b: [[E36.b[0], y], [E36.b[1], y]], c: [[E36.c[0], y], [E36.c[1], y]] };
    await ctx.play(LaggedStart(['a', 'b', 'c'].map((k) => carry(e.seg, k, target[k], 1.4)), { lagRatio: 0.3 }));
    // on a phone the bar sits close under the triangle, so the ghost goes before the numbers come
    if (ctx.narrow) { await ctx.play(FadeOut(e.ghost, { runTime: 0.4 })); e.ghost = null; }
    for (const k of ['a', 'b', 'c']) e.side[k].style.width = 8;
    const sz = labSize(ctx);
    e.barNum = { a: lab(ctx, '17', [(E36.a[0] + E36.a[1]) / 2, y], 'above', { gap: 9, size: sz }), b: lab(ctx, '10', [(E36.b[0] + E36.b[1]) / 2, y], 'above', { gap: 9, size: sz }), c: lab(ctx, '9', [(E36.c[0] + E36.c[1]) / 2, y], 'above', { gap: 9, size: sz }) };
    await ctx.play(LaggedStart(['a', 'b', 'c'].map((k) => Write(e.barNum[k], { runTime: 0.4 })), { lagRatio: 0.3 }));
    await ctx.play(eq.add('\\rho = 17 + 10 + 9 = 36', { id: 'rho' }).anim);
  });

  beat('semiperimeter', {
    learn: 'Fold that line in half: $36 / 2 = 18$. Half the perimeter is called the *semiperimeter*, $s$ ("semi" means half). Here $s = 18$.',
    teach: 'Watch the line fold in half.',
    ask: 'What is the semiperimeter, and what is it for the 17, 10, 9 triangle?',
    answer: 'Half the perimeter, s = (a + b + c)/2. Here s = 36/2 = 18.',
  }, async (ctx) => {
    ctx.say();
    const e = S.ex, E36 = BA.ends, y = BA.y36;
    // a white copy of the whole line; its right half folds over onto its left half
    const fold = (S.fold = { k: 1 });
    const x0 = E36.a[0], xm = E36.s[1], x1 = E36.c[1];
    const left = barOf([x0, y], [xm, y], K.text, { width: 8, z: 16 });
    const right = barOf(() => [xm, y], () => [xm + (x1 - xm) * fold.k, y], K.text, { width: 8, z: 17 });
    S.foldMobs = [left, right];
    await ctx.play(AnimGroup([FadeIn(left, { runTime: 0.5 }), FadeIn(right, { runTime: 0.5 })]));
    await ctx.play(tween(fold, { k: -1 }, { runTime: 1.6 }));
    // the folded half drops a row and turns teal: s
    const sb = (S.sBar = { p: [[x0, y], [xm, y]] });
    e.sBar = barOf(() => sb.p[0], () => sb.p[1], K.teal, { width: 8, z: 16 });
    ctx.scene.remove(left); ctx.scene.remove(right);
    ctx.scene.add(e.sBar);
    await ctx.play(slide(sb, 'p', [[x0, BA.ys], [xm, BA.ys]], 0.9));
    e.sLab = lab(ctx, cx('s = 18'), [xm, BA.ys], 'right', { gap: 10, size: labSize(ctx) + 1 });
    await ctx.play(Write(e.sLab, { runTime: 0.5 }));
    await ctx.play(S.eqs.add(cx('s = \\frac{a + b + c}{2} = \\frac{36}{2} = 18'), { id: 's' }).anim);
  });

  beat('s-minus', {
    learn: 'How far does $s$ reach past each side? ${18 - 17 = 1}$, ${18 - 10 = 8}$ and ${18 - 9 = 9}$. Call these three numbers the *gaps*.',
    teach: 'Watch each side laid against s.',
    ask: 'How far does s reach past each side of the 17, 10, 9 triangle?',
    answer: 's − a = 18 − 17 = 1, s − b = 18 − 10 = 8 and s − c = 18 − 9 = 9: the three gaps.',
  }, async (ctx) => {
    ctx.say();
    const e = S.ex, x0 = BA.x0, xs = BA.ends.s[1];
    await ctx.play(AnimGroup([FadeOut([e.barNum.a, e.barNum.b, e.barNum.c], { runTime: 0.4 }), fadeOf([e.ghost], 0.4)]));
    const len = { a: 17 * EX.k, b: 10 * EX.k, c: 9 * EX.k };
    const rows = { a: BA.rows[0], b: BA.rows[1], c: BA.rows[2] };
    e.guide = Line([xs, BA.ys + 0.25], [xs, BA.rows[2] - 0.3], { stroke: K.teal, width: 1.5, dash: '5 5', z: 12 });
    await ctx.play(Create(e.guide, { runTime: 0.5 }));
    const sz = labSize(ctx);
    e.rowNum = { s: lab(ctx, '18', [x0, BA.ys], 'left', { gap: 10, size: sz }) };
    await ctx.play(Write(e.rowNum.s, { runTime: 0.3 }));
    e.left = {}; e.gapLab = {};
    const value = { a: 1, b: 8, c: 9 }, num = { a: '17', b: '10', c: '9' };
    for (const k of ['a', 'b', 'c']) {
      const y = rows[k];
      await ctx.play(carry(e.seg, k, [[x0, y], [x0 + len[k], y]], 0.9));
      e.rowNum[k] = lab(ctx, num[k], [x0, y], 'left', { gap: 10, size: sz });
      e.left[k] = barOf([x0 + len[k], y], [xs, y], K.text, { width: 8, z: 13 });
      e.gapLab[k] = lab(ctx, cx(`s - ${k} = ${value[k]}`), [xs, y], 'right', { gap: 10, size: sz });
      await ctx.play(AnimGroup([Write(e.rowNum[k], { runTime: 0.3 }), Create(e.left[k], { runTime: 0.5 })]));
      await ctx.play(AnimGroup([Indicate(e.left[k], { scale: 1.05, runTime: 0.6 }), Write(e.gapLab[k], { runTime: 0.5 })]));
    }
    await ctx.play(cam(ctx, EX.rowBox(ctx.narrow), S.eqs.inset(), 0.8));
  });

  const HERON_ROOT = '√(s(s − a)(s − b)(s − c))';
  const HERON_WORDS = `if the sides of a triangle measure a, b and c, and s is its semiperimeter, its area is ${HERON_ROOT}`;
  const HERON_CARD = { name: 'Heron\'s Theorem', text: 'If the sides of a triangle measure $a$, $b$ and $c$, and $s$ is its semiperimeter, its area is $\\sqrt{s(s-a)(s-b)(s-c)}$.' };
  beat('theorem', {
    learn: '*Heron\'s Theorem*: multiply $s$ by its three gaps, then take the square root; that is the area. The card says it in symbols.',
    teach: 'Read the theorem on the card.',
    ask: 'What does Heron\'s Theorem say?',
    answer: `${HERON_WORDS[0].toUpperCase()}${HERON_WORDS.slice(1)}. In words: multiply s by its three gaps, then take the square root.`,
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardOf(ctx, HERON_CARD, 'bottom'));
    await ctx.play(cam(ctx, EX.rowBox(ctx.narrow), ins(S.eqs.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  const EX_OPTS = [{ id: 'n18', text: '18' }, { id: 'n36', text: '36' }, { id: 'n1296', text: '1,296' }];
  const EX_SAY = {
    n36: 'Right: $\\sqrt{18 \\cdot 1 \\cdot 8 \\cdot 9} = \\sqrt{1{,}296} = 36$ square units, since $36 \\cdot 36 = 1{,}296$.',
    n1296: '1,296 is the product under the root. The area is its square root: $\\sqrt{1{,}296} = 36$, since $36 \\cdot 36 = 1{,}296$.',
    n18: '18 is the semiperimeter itself. Multiply it by the gaps, $18 \\cdot 1 \\cdot 8 \\cdot 9 = 1{,}296$, then take the square root: 36.',
  };
  beat('example-guess', {
    learn: 'Use the theorem on the 17, 10, 9 triangle. What is its area?',
    teach: 'Tap 18, 36 or 1,296 below.',
    ask: 'What is the area of the triangle with sides 17, 10 and 9?',
    answer: '36 square units: √(18 · 1 · 8 · 9) = √1,296 = 36. 1,296 forgets the square root; 18 is only s.',
  }, async (ctx) => {
    ctx.say();
    const e = S.ex, eq = S.eqs;
    await ctx.play(AnimGroup([S.card.hide(), fadeOf([eq.mobs], 0.4)]));
    const eq2 = (S.eqs = eqsOf(ctx));
    const w = (S.opts = options(ctx, EX_OPTS));
    await ctx.play(cam(ctx, EX.rowBox(ctx.narrow), ins(eq2.inset(), { bottom: w.inset().bottom }), 0.8));
    await ctx.play(eq2.add(cx(`\\alpha = ${HERON}`), { id: 'h' }).anim);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'n36' });
    tell(ctx, EX_SAY[g] || EX_SAY.n36, 'The area is 36.');
    await ctx.play(w.reveal('n36'));
    // the numbers fly in from the bars' labels
    await ctx.play(eq2.replace('h', '\\alpha = \\sqrt{18 \\cdot 1 \\cdot 8 \\cdot 9}', { extra: [e.sLab, e.gapLab.a, e.gapLab.b, e.gapLab.c], runTime: 1.4 }));
    await ctx.play(eq2.add('= \\sqrt{1{,}296} = 36', { id: 'v' }).anim);
    await ctx.wait(1.5);
  });

  // ================================================================== a check on a right triangle
  const RT = HT.RT;
  beat('check-right', {
    learn: 'Check it on the right triangle 9, 12, 15: $s = 18$, the gaps are 9, 6 and 3, and Heron gives ${\\sqrt{2{,}916} = 54}$, the same as $\\tfrac12 \\cdot 9 \\cdot 12$.',
    teach: 'Watch both formulas give 54.',
    ask: 'Does Heron\'s formula agree with the right triangle formula for the triangle 9, 12, 15?',
    answer: 'Yes: s = 18, the gaps are 9, 6 and 3, and √(18 · 9 · 6 · 3) = √2,916 = 54; the legs give ½ · 9 · 12 = 54 (the Right Triangle Area Theorem).',
  }, async (ctx) => {
    await ctx.play(S.opts.hide());
    await wipe(ctx);
    ctx.say();
    const r = (S.rt = {});
    r.side = { a: seg(RT.C, RT.B, K.gold), b: seg(RT.C, RT.A, K.lav), c: seg(RT.A, RT.B, K.violet) };
    r.right = rightMark(ctx, RT.C, RT.B, RT.A);
    const sz = labSize(ctx) + 1;
    r.num = [sideLab(ctx, '9', RT.C, RT.B, RT.A, { out: true, gap: 7, ext: numExt(sz, '9'), size: sz }), sideLab(ctx, '12', RT.C, RT.A, RT.B, { out: true, gap: 7, ext: numExt(sz, '12'), size: sz }), sideLab(ctx, '15', RT.A, RT.B, RT.C, { out: true, gap: 7, ext: numExt(sz, '15'), size: sz })];
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, RT.box, eq.inset());
    await ctx.play(LaggedStart(['a', 'b', 'c'].map((k) => Create(r.side[k], { runTime: 0.6 })), { lagRatio: 0.35 }));
    await ctx.play(AnimGroup([r.right.show(), ...r.num.map((l) => Write(l, { runTime: 0.5 }))]));
    await ctx.play(eq.add(cx('s = \\frac{9 + 12 + 15}{2} = 18'), { id: 's' }).anim);
    await ctx.play(eq.add('\\alpha = \\sqrt{18 \\cdot 9 \\cdot 6 \\cdot 3} = \\sqrt{2{,}916}', { id: 'h' }).anim);
    await ctx.play(eq.replace('h', '\\alpha = \\sqrt{18 \\cdot 9 \\cdot 6 \\cdot 3} = 54', { key: [['\\sqrt{2{,}916}', null]], runTime: 1.2 }));
    await ctx.play(eq.add('\\tfrac12 \\cdot 9 \\cdot 12 = 54', { id: 'r' }).anim);
  });

  // ================================================================== move it and watch: Heron's value against ½ · c · h
  const LV = HT.LIVE;
  function buildLive(ctx, C) {
    const v = (S.lv = { C: C.slice() });
    const B = LV.B, A = LV.A, Cf = () => v.C;
    v.side = { a: seg(B, Cf, K.gold), b: seg(Cf, A, K.lav), c: seg(B, A, K.violet) };
    v.lab = { a: sideLab(ctx, col(K.gold, 'a'), B, Cf, A, { out: true, gap: 13 }), b: sideLab(ctx, col(K.lav, 'b'), Cf, A, B, { out: true, gap: 13 }), c: sideLab(ctx, col(K.violet, 'c'), B, A, Cf, { out: true, gap: 14 }) };
    const ns = ctx.narrow ? 16 : 18;
    v.names = [lab(ctx, '\\mathrm{B}', B, 215, { size: ns }), lab(ctx, '\\mathrm{A}', A, -35, { size: ns }), lab(ctx, '\\mathrm{C}', Cf, 90, { size: ns })];
    v.alt = CH9.altitude(ctx.scene, Cf, B, A, { color: K.pink, width: 3, label: col(K.pink, 'h'), labelColor: K.pink, size: ns });
    return v;
  }
  const liveMobs = (v) => [Object.values(v.side), Object.values(v.lab), v.names];
  const vals = () => HT.liveVals(S.lv.C);
  function liveReadout(ctx) {
    return CH9.readout(ctx.scene, [
      { id: 'a', tex: 'a', color: K.gold, dp: 2, value: () => vals().a, max: 99.99 },
      { id: 'b', tex: 'b', color: K.lav, dp: 2, value: () => vals().b, max: 99.99 },
      { id: 'c', tex: 'c', color: K.violet, dp: 2, value: () => vals().c, max: 99.99 },
      { id: 's', tex: 's', color: K.teal, dp: 2, value: () => vals().s, max: 99.99 },
      { id: 'heron', tex: cx(HERON), color: K.text, dp: 2, value: () => vals().heron, max: 99.99 },
      { id: 'half', tex: cx('\\tfrac12 \\cdot c \\cdot h'), color: K.text, dp: 2, value: () => vals().half, max: 99.99 },
    ], ctx.narrow ? { place: 'top', size: 15 } : { place: 'right' });
  }
  const SPOTS = 3;
  beat('live', {
    learn: 'Does Heron\'s value always match $\\tfrac12 \\cdot c \\cdot h$? Drag the white dot at C to 3 spots above the base and compare the two numbers.',
    teach: 'Drag the white dot at C; try 3 spots.',
    ask: 'Does Heron\'s value match ½ · c · h for every triangle?',
    answer: 'Yes, at every spot: the two readout lines always agree, because both give the triangle\'s area.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const v = buildLive(ctx, LV.C0);
    const ro = (S.ro = liveReadout(ctx));
    S.counter = T(`spots: 0 of ${SPOTS}`, counterAt(ctx), { size: ctx.narrow ? 15 : 17, color: K.muted });
    camNow(ctx, LV.box, ins(ro.inset(), counterIns(ctx)));
    await ctx.play(LaggedStart(['c', 'a', 'b'].map((k) => Create(v.side[k], { runTime: 0.6 })), { lagRatio: 0.35 }));
    await ctx.play(AnimGroup([...Object.values(v.lab).map((l) => Write(l, { runTime: 0.4 })), ...v.names.map((n) => FadeIn(n, { runTime: 0.4 }))]));
    await ctx.play(v.alt.show({ runTime: 0.8 }));
    await ctx.play(AnimGroup([ro.show(), FadeIn(S.counter, { runTime: 0.5 })]));
    const spots = [];
    const far = (p) => spots.every((q) => HT.hyp(p, q) >= LV.spread) && HT.hyp(p, LV.C0) >= LV.spread;
    const done = () => spots.length >= SPOTS;
    const release = (p) => {
      if (!done() && far(p)) spots.push(p.slice());
      ctx.store.C = p.slice(); ctx.store.n = spots.length;
      S.counter.setContent(`spots: ${Math.min(spots.length, SPOTS)} of ${SPOTS}`);
      try {
        if (done()) tell(ctx, 'At every spot the two numbers agree. Heron\'s formula finds the area with no altitude at all.', 'The two values agree at every spot.');
      } catch (e) { /* the beat has moved on */ }
      ctx.poke();
    };
    const h = (S.handle = CH9.handle(ctx.scene, v.C, {
      id: 'C', label: 'The white dot at C: drag it anywhere above the base', bounds: LV.bounds, snap: 0.1, keyStep: 0.25, onRelease: release,
    }));
    h.on((p) => { v.C = p.slice(); ctx.scene.requestRender(); ctx.poke(); });
    if (ctx.rebuilding) {
      if (ctx.store.C) h.setDraft(ctx.store.C);
      S.counter.setContent(`spots: ${Math.min(ctx.store.n || 0, SPOTS)} of ${SPOTS}`);
      h.lock();
      return;
    }
    await ctx.explore({ done, progress: () => spots.length });
    h.lock();
    await moveOn(ctx);
  });

  beat('flat', {
    learn: 'Now C slides onto the base. Then the two slanted sides add up to exactly $c$, so $s = c$ and the last gap, $s - c$, is 0.',
    teach: 'Watch C slide down onto the base.',
    ask: 'What happens to the gap s − c when C slides onto the base?',
    answer: 'The two slanted sides together become exactly as long as the base c, so s = (a + b + c)/2 = c and s − c = 0.',
  }, async (ctx) => {
    ctx.say();
    const v = S.lv;
    await ctx.play(AnimGroup([S.handle.hide(), FadeOut(S.counter, { runTime: 0.4 }), S.ro.hide()]));
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 's', tex: 's', color: K.teal, dp: 2, value: () => vals().s, max: 99.99 },
      { id: 'sc', tex: cx('s - c'), color: K.text, dp: 2, value: () => vals().gaps[2], max: 99.99 },
      { id: 'heron', tex: cx(HERON), color: K.text, dp: 2, value: () => vals().heron, max: 99.99 },
      { id: 'half', tex: cx('\\tfrac12 \\cdot c \\cdot h'), color: K.text, dp: 2, value: () => vals().half, max: 99.99 },
    ], ctx.narrow ? { place: 'top', size: 15 } : { place: 'right' }));
    await ctx.play(cam(ctx, LV.box, ro.inset(), 0.6));
    await ctx.play(ro.show());
    // first back above the middle of the base, then straight down onto it
    await ctx.play(slide(v, 'C', LV.C0, 0.8));
    await ctx.play(AnimGroup([v.alt.hide(), FadeOut(v.lab.c, { runTime: 0.3 })]));
    await ctx.play(slide(v, 'C', HT.PROOF.D, 2));
    await ctx.play(ro.flash('sc'));
  });

  beat('flat-zero', {
    learn: 'A gap of 0 makes the whole product 0, so the area is 0 too, like the flat 5, 5, 10 "triangle" of the triangle-area lesson.',
    teach: 'Watch both area values sit at 0.',
    ask: 'Why is Heron\'s value 0 when C lies on the base?',
    answer: 'One factor, s − c, is 0, so the product s(s − a)(s − b)(s − c) and its square root are 0: a flat "triangle" has no area, like the 5, 5, 10 "triangle" of the triangle-area lesson.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([S.ro.flash('heron'), S.ro.flash('half')]));
    await ctx.wait(0.8);
  });

  // ================================================================== why it works: the proof's outline
  beat('proof-need', {
    learn: 'Why does it work? Drop the altitude $h$ from $C$ to the base. The area is $\\tfrac12 \\cdot c \\cdot h$, but $h$ isn\'t one of the sides.',
    teach: 'Watch the altitude drop onto the base.',
    ask: 'What does the proof need to find, and why?',
    answer: 'The altitude h: the area is ½ · c · h, but h is not one of the given sides, so the proof must express h through a, b and c.',
  }, async (ctx) => {
    ctx.say();
    const v = S.lv;
    await ctx.play(S.ro.hide());
    await ctx.play(slide(v, 'C', LV.C0, 1));
    v.alt = CH9.altitude(ctx.scene, () => v.C, LV.B, LV.A, { color: K.pink, width: 3, label: col(K.pink, 'h'), labelColor: K.pink, size: ctx.narrow ? 16 : 18, foot: { name: '\\mathrm{D}', nameDeg: -90 } });
    const eq = (S.eqs = eqsOf(ctx));
    await ctx.play(AnimGroup([cam(ctx, LV.box, eq.inset(), 0.8), Write(v.lab.c, { runTime: 0.4 })]));
    await ctx.play(v.alt.show({ runTime: 1 }));
    await ctx.play(eq.add(cx('\\alpha = \\tfrac12 \\cdot c \\cdot h'), { id: 'area' }).anim);
  });

  beat('proof-idea', {
    learn: 'Call the part of the base from B to D $x$; the rest is $c - x$. The altitude cuts two right triangles. Which theorem ties their sides together?',
    teach: 'Watch the two right triangles light up.',
    ask: 'The altitude cuts the triangle into two right triangles. Which theorem ties the sides of a right triangle together?',
    answer: 'The Pythagorean Theorem, used once in each right triangle.',
  }, async (ctx) => {
    ctx.say();
    const v = S.lv, B = LV.B, A = LV.A, D = HT.PROOF.D, C = LV.C0;
    await ctx.play(FadeOut(v.lab.c, { runTime: 0.4 }));
    v.x = lab(ctx, 'x', HT.mid(B, D), 'below', { gap: 10 });
    v.cx = lab(ctx, cx('c - x'), HT.mid(D, A), 'below', { gap: 10 });
    await ctx.play(AnimGroup([Write(v.x, { runTime: 0.5 }), Write(v.cx, { runTime: 0.5 })]));
    v.left = fillOnly(ctx, [B, D, C], K.text, 0, 4);
    v.rightT = fillOnly(ctx, [D, A, C], K.text, 0, 4);
    ctx.scene.add(v.left.fillMob, v.rightT.fillMob);
    await ctx.play(v.left.fill(K.text, { opacity: 0.18, runTime: 0.6 }));
    await ctx.play(v.left.fill(K.text, { opacity: 0, runTime: 0.4 }));
    await ctx.play(v.rightT.fill(K.text, { opacity: 0.18, runTime: 0.6 }));
    await ctx.play(v.rightT.fill(K.text, { opacity: 0, runTime: 0.4 }));
    await ctx.wait(1.5);
  });

  beat('proof-pyth', {
    learn: 'The Pythagorean Theorem in each right triangle: the gold one gives ${h^2 + x^2 = a^2}$, the lavender one the $b^2$ line, with the same $h^2$.',
    teach: 'Watch one equation for each right triangle.',
    ask: 'What does the Pythagorean Theorem say in each of the two right triangles?',
    answer: 'In △CBD: h² + x² = a². In △CAD: h² + (c − x)² = b².',
  }, async (ctx) => {
    ctx.say();
    const v = S.lv, eq = S.eqs;
    await ctx.play(AnimGroup([v.left.fill(K.gold, { opacity: 0.22, runTime: 0.5 }), ShowPassingFlash(v.side.a, { color: K.gold, strokeWidth: 8, runTime: 1 })]));
    await ctx.play(eq.add(cx('h^2 + x^2 = a^2'), { id: 'p1' }).anim);
    await ctx.play(AnimGroup([v.left.fill(K.gold, { opacity: 0, runTime: 0.4 }), v.rightT.fill(K.lav, { opacity: 0.22, runTime: 0.5 }), ShowPassingFlash(v.side.b, { color: K.lav, strokeWidth: 8, runTime: 1 })]));
    await ctx.play(eq.add(cx('h^2 + (c - x)^2 = b^2'), { id: 'p2' }).anim);
    await ctx.play(v.rightT.fill(K.lav, { opacity: 0, runTime: 0.4 }));
  });

  beat('proof-x', {
    learn: 'Subtract the $b^2$ line from the $a^2$ line: $h^2$ drops out. A few lines of algebra then solve for $x$.',
    teach: 'Watch h² drop out and x appear.',
    ask: 'How does the proof find x from the sides?',
    answer: 'Subtracting the two equations cancels h², leaving x² − (c − x)² = a² − b²; a few lines of algebra solve that for x: x = (a² − b² + c²)/2c, from the sides alone.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup([Indicate(eq.line('p1'), { scale: 1.06, runTime: 0.8 }), Indicate(eq.line('p2'), { scale: 1.06, runTime: 0.8 })]));
    // the a² line minus the b² line, then the two h² terms flash with the altitude and drop out
    await ctx.play(eq.add(cx('(h^2 + x^2) - (h^2 + (c - x)^2) = a^2 - b^2'), { id: 'd' }).anim);
    const alt = S.lv.alt.seg && S.lv.alt.seg.line;
    await ctx.play(AnimGroup([Indicate(eq.line('d'), { scale: 1.04, runTime: 0.8 }), alt ? ShowPassingFlash(alt, { color: K.pink, strokeWidth: 8, runTime: 0.8 }) : E.Wait(0.8)]));
    await ctx.play(eq.replace('d', cx('x^2 - (c - x)^2 = a^2 - b^2'), { key: [['h^2', null], ['h^2', null]], runTime: 1.3 }));
    await ctx.wait(0.4);
    await ctx.play(eq.add(cx('x = \\dfrac{a^2 - b^2 + c^2}{2c}'), { id: 'x' }).anim);
    await ctx.play(cam(ctx, LV.box, eq.inset(), 0.6));
    await ctx.play(ShowPassingFlash(Line(LV.B, HT.PROOF.D, { stroke: K.text, width: 4, z: 15 }), { color: K.text, strokeWidth: 8, runTime: 1 }));
  });

  beat('proof-sq', {
    learn: 'Take $x^2$ from both sides of ${h^2 + x^2 = a^2}$: ${h^2 = a^2 - x^2}$. Heron\'s formula is a product, so we want $h^2$ as a product too.',
    teach: 'Watch x² move across the equals sign.',
    ask: 'What is h² in terms of a and x?',
    answer: 'h² = a² − x², from h² + x² = a² by the subtraction property of equality.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('p1', cx('h^2 = a^2 - x^2'), { runTime: 1.3 }));
  });

  const DF = HT.DIFF;
  beat('proof-diff', {
    learn: 'A square of side $a$ minus a square of side $x$ rearranges into a rectangle, $a + x$ wide and $a - x$ tall. So ${a^2 - x^2} = (a - x)(a + x)$.',
    teach: 'Watch the L-shape slide into a rectangle.',
    ask: 'Why is a² − x² equal to (a − x)(a + x)?',
    answer: 'Cut a square of side x from the corner of a square of side a. The L-shaped rest, a² − x², is two strips; turning the smaller strip onto the end of the other makes one rectangle a + x wide and a − x tall.',
  }, async (ctx) => {
    ctx.say();
    const o = HT.diffAt(ctx.narrow), P = HT.diffPieces(o);
    const d = (S.diff = { top: P.top.map((p) => p.slice()) });
    d.square = Poly(P.square, { closed: true, stroke: K.gold, width: 2.5, fill: K.gold, fillOpacity: 0.25, z: 8, join: 'miter' });
    d.corner = Poly(P.corner, { closed: true, stroke: K.text, width: 2, dash: '5 4', z: 9, join: 'miter' });
    const sz = labSize(ctx);
    d.la = lab(ctx, cx('a'), HT.mid(P.square[0], P.square[1]), 'below', { gap: 8, size: sz });
    d.lx = lab(ctx, 'x', HT.mid(P.corner[2], P.corner[3]), 'above', { gap: 7, size: sz });
    await ctx.play(cam(ctx, HT.diffBox(ctx.narrow), S.eqs.inset(), 0.8));
    await ctx.play(AnimGroup([Create(d.square, { runTime: 0.8 }), Write(d.la, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(d.corner, { runTime: 0.6 }), Write(d.lx, { runTime: 0.5 })]));
    // the corner square is taken away: the L-shape is left, as two strips
    d.bottom = Poly(P.bottom, { closed: true, stroke: K.gold, width: 2.5, fill: K.gold, fillOpacity: 0.25, z: 8, join: 'miter' });
    d.topM = livePoly(() => d.top, { stroke: K.gold, width: 2.5, fill: K.gold, fillOpacity: 0.25, z: 9, join: 'miter' });
    ctx.scene.add(d.bottom, d.topM);
    ctx.scene.remove(d.square);
    await ctx.play(AnimGroup([FadeOut([d.corner, d.lx], { runTime: 0.6 })]));
    // the top strip turns a quarter turn onto the right end of the bottom strip
    const piv = HT.diffPivot(o), from = P.top.map((p) => p.slice());
    const turn = { t: 0 };
    d.topM.addUpdater(() => { d.top = from.map((p) => HT.rot(p, piv, -90 * turn.t)); });
    await ctx.play(AnimGroup([FadeOut(d.la, { runTime: 0.4 }), tween(turn, { t: 1 }, { runTime: 1.6 })]));
    const W0 = P.bottom[0], Wx = [o[0] + DF.a + DF.x, o[1]], H = [o[0], o[1] + DF.a - DF.x];
    d.lw = lab(ctx, cx('a + x'), HT.mid(W0, Wx), 'below', { gap: 8, size: sz });
    d.lh = lab(ctx, cx('a - x'), HT.mid(W0, H), 'left', { gap: 8, size: sz });
    await ctx.play(AnimGroup([Write(d.lw, { runTime: 0.5 }), Write(d.lh, { runTime: 0.5 })]));
    await ctx.play(S.eqs.replace('p1', cx('h^2 = (a - x)(a + x)'), { runTime: 1.3 }));
  });
  const diffMobs = () => { const d = S.diff; return [d.bottom, d.topM, d.lw, d.lh]; };

  beat('proof-four', {
    learn: 'Put the $x$ we found into $h^2 = (a - x)(a + x)$, and use the same trick twice more. The algebra ends with four factors multiplied together.',
    teach: 'Watch the four factors appear.',
    ask: 'What does the algebra give once x is put in and the trick is used twice more?',
    answer: '4c²h² = (b + c − a)(a + b − c)(a + c − b)(a + b + c): four factors, each made of sides only.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeOf(diffMobs(), 0.5), fadeOf([S.eqs.mobs], 0.5), cam(ctx, LV.box, null, 0.8)]));
    const eq = (S.eqs = eqsOf(ctx, { maxNarrow: 5, reserve: ctx.narrow ? 5 : undefined }));
    await ctx.play(cam(ctx, LV.box, eq.inset(), 0.6));
    // on a phone the long product takes two lines, so it keeps a readable size
    const four = ctx.narrow
      ? `\\begin{aligned} ${cx('4c^2h^2')} &= ${cx('(b + c - a)(a + b - c)')} \\\\ &\\quad \\cdot ${cx('(a + c - b)(a + b + c)')} \\end{aligned}`
      : cx('4c^2h^2 = (b + c - a)(a + b - c)(a + c - b)(a + b + c)');
    await ctx.play(eq.add(four, { id: 'four' }).anim);
  });

  const TABLE = [['t0', 'a + b + c = 2s'], ['t1', 'b + c - a = 2(s - a)'], ['t2', 'a + b - c = 2(s - c)'], ['t3', 'a + c - b = 2(s - b)']];
  beat('proof-s', {
    learn: 'Each factor is twice a gap. The perimeter is $2s$; the first factor is the perimeter minus $2a$, which is ${2s - 2a} = 2(s - a)$.',
    teach: 'Watch each factor become twice a gap.',
    ask: 'Why is b + c − a equal to 2(s − a)?',
    answer: 'a + b + c = 2s, so b + c − a = (a + b + c) − 2a = 2s − 2a = 2(s − a). Likewise a + b − c = 2(s − c) and a + c − b = 2(s − b).',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    for (const [id, t] of TABLE) await ctx.play(eq.add(cx(t), { id }).anim);
    await ctx.play(eq.replace('four', cx('4c^2h^2 = 2(s - a) \\cdot 2(s - c) \\cdot 2(s - b) \\cdot 2s'), {
      extra: TABLE.map(([id]) => eq.line(id)),
      key: [['(b + c - a)', null], ['(a + b - c)', null], ['(a + c - b)', null], ['(a + b + c)', null], [null, '2(s - a)'], [null, '2(s - c)'], [null, '2(s - b)'], [null, '2s']],
      runTime: 1.6,
    }));
  });

  beat('proof-16', {
    learn: 'The four 2s multiply to $2 \\cdot 2 \\cdot 2 \\cdot 2 = 16$. Gather them in front, and put the gaps in order.',
    teach: 'Watch the four 2s gather into 16.',
    ask: 'What do the four 2s make together?',
    answer: '2 · 2 · 2 · 2 = 16, so 4c²h² = 16 · s(s − a)(s − b)(s − c).',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(AnimGroup(TABLE.map(([id]) => eq.remove(id))));
    await ctx.play(eq.replace('four', cx('4c^2h^2 = 16 \\cdot s(s - a)(s - b)(s - c)'), { runTime: 1.4 }));
  });

  beat('proof-end', {
    learn: 'Divide both sides by 16: $4 c^2 h^2 / 16$ is $\\tfrac14 c^2 h^2$, which is ${(\\tfrac12 \\cdot c \\cdot h)^2}$, the area squared. Take square roots: Heron\'s Theorem.',
    teach: 'Watch 16 divide away.',
    ask: 'How does the last line become Heron\'s Theorem?',
    answer: 'Dividing by 16 gives c²h²/4 = (½ · c · h)² = s(s − a)(s − b)(s − c). The area ½ · c · h is the square root of that (lengths and areas are positive).',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(eq.replace('four', cx('(\\tfrac12 \\cdot c \\cdot h)^2 = s(s - a)(s - b)(s - c)'), { key: [['4', null], ['16 \\cdot', null]], runTime: 1.4 }));
    await ctx.play(eq.add(cx(`\\alpha = \\tfrac12 \\cdot c \\cdot h = ${HERON}`), { id: 'end' }).anim);
    await ctx.play(S.lv.alt.seg ? ShowPassingFlash(S.lv.alt.seg.line, { color: K.pink, strokeWidth: 8, runTime: 1 }) : E.Wait(0.5));
  });

  beat('confess', {
    learn: 'I have to confess: I skipped algebra twice, in solving for $x$ and between $x$ and the four factors. Each skipped step holds.',
    teach: 'Look over the outline of the proof.',
    ask: 'What did the proof on screen leave out?',
    answer: 'Two stretches of algebra: solving x² − (c − x)² = a² − b² for x, and the page between x and the four factors (putting x into (a − x)(a + x), clearing the fractions and factoring twice more). Every line is in the background section of this guide.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeOf([S.eqs.mobs], 0.4)]));
    await wipe(ctx, 0.5);
    const eq = (S.eqs = CH9.eqs(ctx.scene, { place: 'top', align: 'center', size: ctx.narrow ? 14 : 17, gap: ctx.narrow ? 6 : 8, maxNarrow: 10 }));
    const lines = [
      ['h^2 + x^2 = a^2', 1], ['h^2 + (c - x)^2 = b^2', 1],
      ['\\cdots\\ \\text{a few lines of algebra}\\ \\cdots', 0],
      ['x = \\dfrac{a^2 - b^2 + c^2}{2c}', 1], ['h^2 = (a - x)(a + x)', 1],
      ['\\cdots\\ \\text{about a page of algebra}\\ \\cdots', 0],
      // on a phone the long product takes two lines, as in the proof itself
      // (colored piece by piece: cx must not touch the environment's name)
      ctx.narrow ? [`\\begin{aligned} ${cx('4c^2h^2')} &= ${cx('(b + c - a)(a + b - c)')} \\\\ &\\quad \\cdot ${cx('(a + c - b)(a + b + c)')} \\end{aligned}`, 2] : ['4c^2h^2 = (b + c - a)(a + b - c)(a + c - b)(a + b + c)', 1],
      ['4c^2h^2 = 16 \\cdot s(s - a)(s - b)(s - c)', 1], [`\\alpha = \\tfrac12 \\cdot c \\cdot h = ${HERON}`, 1],
    ];
    // 1: a proof line, colored here; 2: a proof line colored already; 0: a gray marker for skipped algebra
    for (const [t, on] of lines) await ctx.play(eq.add(on === 1 ? cx(t) : t, { color: on ? K.text : K.muted }).anim);
  });

  beat('triangle-ineq', {
    learn: 'Can a gap be negative? Twice the first gap is $b + c - a$, and the Triangle Inequality Theorem says $b + c$ is more than $a$. So it can\'t.',
    teach: 'Watch b + c outlast a as C moves.',
    ask: 'Why is s − a never negative for a real triangle?',
    answer: '2(s − a) = b + c − a, and by the Triangle Inequality Theorem b + c > a, so s − a > 0. The same holds for the other two gaps, so the formula never takes the root of a negative number.',
  }, async (ctx) => {
    await wipe(ctx, 0.5);
    ctx.say();
    const v = buildLive(ctx, LV.C0);
    const ro = (S.ro = CH9.readout(ctx.scene, [
      { id: 'bc', tex: 'b', color: K.lav, dp: 2, value: () => vals().b, bar: { max: 13 }, max: 99.99 },
      { id: 'c', stack: 'bc', tex: 'c', color: K.violet, value: () => vals().c },
      { id: 'a', tex: 'a', color: K.gold, dp: 2, value: () => vals().a, bar: { max: 13 }, max: 99.99 },
    ], ctx.narrow ? { place: 'top', size: 15 } : { place: 'right' }));
    const eq = (S.eqs = null);
    void eq;
    camNow(ctx, LV.box, ro.inset());
    await ctx.play(AnimGroup([...Object.values(v.side).map((s) => Create(s, { runTime: 0.7 })), ...Object.values(v.lab).map((l) => Write(l, { runTime: 0.5 })), ...v.names.map((n) => FadeIn(n, { runTime: 0.5 }))]));
    await ctx.play(ro.show());
    await ctx.play(AnimGroup([ro.flash('bc'), ro.flash('a')]));
    // C wanders, once close to the base: the bars change, and b + c stays the longer
    for (const p of HT.LIVE.ineqPath) await ctx.play(slide(v, 'C', p, 1.3));
  });

  // ================================================================== your turn: an isosceles triangle with sides 4 and 10
  const YK = HT.YT.k;
  const YT_OPTS = [{ id: 't4410', text: '4, 4, 10' }, { id: 't41010', text: '4, 10, 10' }, { id: 'either', text: 'Either one' }];
  const YT_SAY = {
    t41010: '4, 10, 10. Its area is $\\sqrt{12 \\cdot 8 \\cdot 2 \\cdot 2} = \\sqrt{384}$, about 19.6 square units.',
    t4410: '4, 4, 10 is tempting: it just uses the 4 twice. But watch what happens when we try to build it.',
    either: 'Not either one: 4, 4, 10 can\'t be built, since $4 + 4$ is less than 10. Only 4, 10, 10 works, with area $\\sqrt{384}$.',
  };
  beat('your-turn', {
    learn: 'Your turn. An isosceles triangle, with two equal sides, has sides of lengths 4 and 10. What are its three sides?',
    teach: 'Tap one of the side lists below.',
    ask: 'An isosceles triangle has two sides with lengths 4 and 10. What are its three sides, and its area?',
    answer: '4, 10, 10, with area √(12 · 8 · 2 · 2) = √384, about 19.6. The tempting 4, 4, 10 can\'t be built: 4 + 4 < 10.',
  }, async (ctx) => {
    await ctx.play(S.ro.hide());
    await wipe(ctx);
    ctx.say();
    const at = HT.ytAt(ctx.narrow);
    const y = (S.yt = {});
    const b0 = at.bars, sz = labSize(ctx) + 1;
    y.bar4 = barOf([b0[0], b0[1]], [b0[0] + 4 * YK, b0[1]], K.text, { width: 6 });
    y.bar10 = barOf([b0[0], b0[1] - 0.7], [b0[0] + 10 * YK, b0[1] - 0.7], K.text, { width: 6 });
    y.l4 = lab(ctx, '4', [b0[0] + 4 * YK, b0[1]], 'right', { gap: 10, size: sz });
    y.l10 = lab(ctx, '10', [b0[0] + 10 * YK, b0[1] - 0.7], 'right', { gap: 10, size: sz });
    const w = (S.opts = options(ctx, YT_OPTS, { markWrong: true }));
    camNow(ctx, HT.ytBox(ctx.narrow), { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([Create(y.bar4, { runTime: 0.6 }), Write(y.l4, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(y.bar10, { runTime: 0.8 }), Write(y.l10, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 't41010' });
    tell(ctx, YT_SAY[g] || YT_SAY.t41010, 'The sides are 4, 10 and 10.');
    await ctx.play(w.reveal('t41010'));
    await ctx.wait(2);
  });

  beat('your-turn-why', {
    learn: 'On a base of 10, two sides of 4 can\'t meet, since $4 + 4 < 10$. Heron\'s formula agrees: the gap $s - 10$ is $-1$, so it asks for $\\sqrt{-225}$.',
    teach: 'Watch the short sides fail to meet.',
    ask: 'Why can\'t the triangle be 4, 4, 10?',
    answer: '4 + 4 = 8 is less than 10, so two sides of 4 standing on the ends of a base of 10 can never meet (the Triangle Inequality Theorem). Heron\'s formula agrees: s = 9, the gaps are 5, 5 and −1, and it asks for √(9 · 5 · 5 · (−1)) = √(−225).',
  }, async (ctx) => {
    ctx.say();
    const y = S.yt, at = HT.ytAt(ctx.narrow), o = at.fail;
    const eq = (S.eqs = eqsOf(ctx, ctx.narrow ? { place: 'top', align: 'center', reserve: 2 } : {}));
    await ctx.play(AnimGroup([S.opts.hide(), cam(ctx, HT.ytBox(ctx.narrow), eq.inset(), 0.8)]));
    const L = 10 * YK, r = 4 * YK;
    const P = o, Q = [o[0] + L, o[1]];
    const sw = (S.swing = { t: 0 });
    y.base = barOf(P, Q, K.text, { width: 3, cap: 'round' });
    y.l10b = lab(ctx, '10', HT.mid(P, Q), 'below', { gap: 8, size: labSize(ctx) });
    const ang = () => 10 + 70 * sw.t;
    y.s1 = seg(P, () => [P[0] + r * Math.cos(ang() * Math.PI / 180), P[1] + r * Math.sin(ang() * Math.PI / 180)], K.text, { width: 3 });
    y.s2 = seg(Q, () => [Q[0] - r * Math.cos(ang() * Math.PI / 180), Q[1] + r * Math.sin(ang() * Math.PI / 180)], K.text, { width: 3 });
    y.arc1 = new E.Arc(P, r, 0, 90, { stroke: K.muted, width: 1.5, dash: '5 4', z: 9 });
    y.arc2 = new E.Arc(Q, r, 90, 180, { stroke: K.muted, width: 1.5, dash: '5 4', z: 9 });
    await ctx.play(AnimGroup([FadeOut([y.bar4, y.bar10, y.l4, y.l10], { runTime: 0.5 }), Create(y.base, { runTime: 0.6 }), Write(y.l10b, { runTime: 0.5 })]));
    await ctx.play(AnimGroup([Create(y.s1, { runTime: 0.4 }), Create(y.s2, { runTime: 0.4 })]));
    await ctx.play(AnimGroup([tween(sw, { t: 1 }, { runTime: 1.8 }), Create(y.arc1, { runTime: 1.8 }), Create(y.arc2, { runTime: 1.8 })]));
    await ctx.play(eq.add(cx('s = \\frac{4 + 4 + 10}{2} = 9'), { id: 's' }).anim);
    await ctx.play(eq.add('\\sqrt{9 \\cdot 5 \\cdot 5 \\cdot (-1)} = \\sqrt{-225}', { id: 'r' }).anim);
  });

  beat('your-turn-fix', {
    learn: 'No number times itself is negative, so $\\sqrt{-225}$ is no length at all. The triangle 4, 10, 10 does build: $s = 12$, and its area is $\\sqrt{384}$, about 19.6.',
    teach: 'Watch 4, 10, 10 build and get its area.',
    ask: 'Why is √(−225) a sign that the triangle doesn\'t exist, and what is the area of 4, 10, 10?',
    answer: 'A number times itself is never negative, so no length squares to −225. For 4, 10, 10: s = 12, the gaps are 8, 2 and 2, and the area is √(12 · 8 · 2 · 2) = √384, about 19.6.',
  }, async (ctx) => {
    ctx.say();
    const at = HT.ytAt(ctx.narrow), o = at.good, eq = S.eqs;
    const b = 4 * YK, s10 = 10 * YK;
    const P = o, Q = [o[0] + b, o[1]], R = HT.apex(P, Q, s10, s10);
    const y = S.yt;
    y.good = [seg(P, Q, K.text, { width: 3 }), seg(Q, R, K.text, { width: 3 }), seg(R, P, K.text, { width: 3 })];
    const sz = labSize(ctx);
    y.goodLab = [lab(ctx, '4', HT.mid(P, Q), 'below', { gap: 8, size: sz }), sideLab(ctx, '10', Q, R, P, { out: true, gap: 7, ext: numExt(sz, '10'), size: sz }), sideLab(ctx, '10', R, P, Q, { out: true, gap: 7, ext: numExt(sz, '10'), size: sz })];
    await ctx.play(LaggedStart(y.good.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.4 }));
    await ctx.play(AnimGroup(y.goodLab.map((l) => Write(l, { runTime: 0.4 }))));
    await ctx.play(eq.add(cx('s = 12'), { id: 's2' }).anim);
    await ctx.play(eq.add('\\sqrt{12 \\cdot 8 \\cdot 2 \\cdot 2} = \\sqrt{384} \\approx 19.6', { id: 'r2' }).anim);
  });

  // ================================================================== the equilateral triangle
  const EQ = HT.EQ;
  function buildEqui(ctx) {
    const q = (S.eq = {});
    const [P, Q, R] = EQ.pts;
    q.side = [seg(P, Q, K.gold), seg(Q, R, K.gold), seg(R, P, K.gold)];
    const sz = labSize(ctx) + 1;
    q.lab = [sideLab(ctx, col(K.gold, 'a'), P, Q, R, { out: true, gap: 13, size: sz }), sideLab(ctx, col(K.gold, 'a'), Q, R, P, { out: true, gap: 13, size: sz }), sideLab(ctx, col(K.gold, 'a'), R, P, Q, { out: true, gap: 13, size: sz })];
    return q;
  }
  beat('equilateral', {
    learn: 'An equilateral triangle has all three sides $a$, so its perimeter is $3a$ and ${s = \\tfrac{3a}{2}}$. Each gap is ${s - a = \\tfrac{a}{2}}$. Into the formula they go.',
    teach: 'Watch the gaps fly into the formula.',
    ask: 'What are s and the gaps for an equilateral triangle with side a?',
    answer: 's = 3a/2, and each gap is s − a = a/2, so the area is √(3a/2 · a/2 · a/2 · a/2).',
  }, async (ctx) => {
    await ctx.play(S.opts.hide());
    await wipe(ctx, 0.5);
    ctx.say();
    const q = buildEqui(ctx);
    const eq = (S.eqs = eqsOf(ctx));
    camNow(ctx, EQ.box, eq.inset());
    await ctx.play(LaggedStart(q.side.map((s) => Create(s, { runTime: 0.6 })), { lagRatio: 0.35 }));
    await ctx.play(AnimGroup(q.lab.map((l) => Write(l, { runTime: 0.4 }))));
    await ctx.play(eq.add(cx('s = \\tfrac{3a}{2}'), { id: 's' }).anim);
    await ctx.play(eq.add(cx('s - a = \\tfrac{a}{2}'), { id: 'g' }).anim);
    await ctx.play(eq.add(cx('\\alpha = \\sqrt{s(s - a)(s - a)(s - a)}'), { id: 'h' }).anim);
    await ctx.play(eq.replace('h', cx('\\alpha = \\sqrt{\\tfrac{3a}{2} \\cdot \\tfrac{a}{2} \\cdot \\tfrac{a}{2} \\cdot \\tfrac{a}{2}}'), {
      extra: [eq.line('s'), eq.line('g')], key: [['s(s - a)(s - a)(s - a)', null]], runTime: 1.5,
    }));
  });

  beat('equi-multiply', {
    learn: 'Multiply: the tops give ${3 \\cdot a \\cdot a \\cdot a \\cdot a}$, written $3a^4$ ("$a$ to the fourth"), and the bottoms give ${2 \\cdot 2 \\cdot 2 \\cdot 2 = 16}$.',
    teach: 'Watch the four fractions become one.',
    ask: 'What is 3a/2 · a/2 · a/2 · a/2?',
    answer: '3a⁴/16: the numerators multiply to 3 · a · a · a · a = 3a⁴ (a⁴ means a · a · a · a) and the denominators to 2 · 2 · 2 · 2 = 16.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.eqs.replace('h', cx('\\alpha = \\sqrt{\\tfrac{3a^4}{16}}'), { runTime: 1.4 }));
  });

  // the product rule for roots, where it is needed: first the need (a question and a pause), then the rule, shown inside
  // the worked example √(18 · 1 · 8 · 9) = 36 (18 · 8 = 144 and 1 · 9 = 9); the triangle and its lines step aside meanwhile
  beat('root-need', {
    learn: 'To simplify $\\sqrt{3a^4/16}$, we\'d like the root of $a^4/16$ on its own. Can a square root be split over a product?',
    teach: 'Read the gray question.',
    ask: 'To simplify √(3a⁴/16), we would like the root of a⁴/16 alone. Can a square root be split over a product?',
    answer: 'Yes: the root of a product is the product of the roots, so √(3 · a⁴/16) = √3 · √(a⁴/16). The next screen checks it on numbers.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs;
    await ctx.play(Indicate(eq.line('h'), { scale: 1.06, runTime: 0.8 }));
    await ctx.play(eq.add(cx('\\sqrt{3 \\cdot \\tfrac{a^4}{16}} \\overset{?}{=} \\sqrt{3} \\cdot \\sqrt{\\tfrac{a^4}{16}}'), { id: 'q', color: K.muted }).anim);
    await ctx.play(cam(ctx, EQ.box, eq.inset(), 0.6));
    await ctx.wait(1.5);
  });

  const equiMobs = () => { const q = S.eq; return [q.side, q.lab]; };
  beat('root-rule', {
    learn: 'Yes: the root of a product is the product of the roots. In our example, ${\\sqrt{18 \\cdot 8} \\cdot \\sqrt{1 \\cdot 9} = 12 \\cdot 3 = 36}$.',
    teach: 'Watch both lines come to 36.',
    ask: 'Why is √(18 · 1 · 8 · 9) equal to √(18 · 8) · √(1 · 9)?',
    answer: 'Both are 36, the area of the 17, 10, 9 triangle: √1,296 = 36, and √144 · √9 = 12 · 3 = 36. In general √x · √y, times itself, gives x · y, so it is the square root of x · y.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(AnimGroup([fadeOf(equiMobs(), 0.5), fadeOf([S.eqs.mobs], 0.5)]));
    const rr = (S.rr = CH9.eqs(ctx.scene, { place: 'top', align: 'center', size: ctx.narrow ? 18 : 24, gap: 14, offset: ctx.narrow ? 40 : 60 }));
    await ctx.play(rr.add('\\sqrt{18 \\cdot 1 \\cdot 8 \\cdot 9} = \\sqrt{1{,}296} = 36', { id: 'r1' }).anim);
    await ctx.play(rr.add('\\sqrt{18 \\cdot 8} \\cdot \\sqrt{1 \\cdot 9} = 12 \\cdot 3 = 36', { id: 'r2' }).anim);
    await ctx.play(rr.add('(12 \\cdot 3) \\cdot (12 \\cdot 3) = 144 \\cdot 9 = 1{,}296', { id: 'r3', color: K.muted }).anim);
  });

  beat('equi-corollary', {
    learn: 'So split the root: $\\sqrt{3a^4/16} = \\sqrt{a^4/16} \\cdot \\sqrt3$, and $\\sqrt{a^4/16} = a^2/4$, since $a^2/4$ times itself is $a^4/16$.',
    teach: 'Watch a⁴/16 leave the root as a²/4.',
    ask: 'Why is √(3a⁴/16) equal to (a²/4)√3?',
    answer: 'By the product rule, √(3a⁴/16) = √(a⁴/16) · √3, and √(a⁴/16) = a²/4 because (a²/4) · (a²/4) = a⁴/16.',
  }, async (ctx) => {
    ctx.say();
    const eq = S.eqs, back = [...equiMobs().flat(), ...eq.mobs.filter((m) => m !== eq.line('q'))];
    await ctx.play(AnimGroup([fadeOf([S.rr.mobs], 0.5), eq.remove('q'), FadeIn(back, { runTime: 0.6 })]));
    await ctx.play(cam(ctx, EQ.box, eq.inset(), 0.5));
    await ctx.play(eq.replace('h', cx('\\alpha = \\tfrac{a^2}{4}\\sqrt{3}'), { runTime: 1.4 }));
  });

  const EQ_CARD = { name: 'Equilateral Triangle Area Corollary', text: 'If each side of an equilateral triangle has length $a$, its area is $\\tfrac{a^2}{4}\\sqrt{3}$.' };
  beat('equi-card', {
    learn: 'That is the *Equilateral Triangle Area Corollary*. A corollary follows quickly from a theorem, here from Heron\'s Theorem.',
    teach: 'Read the corollary on the card.',
    ask: 'What does the Equilateral Triangle Area Corollary say?',
    answer: 'If each side of an equilateral triangle has length a, its area is (a²/4)√3. It follows from Heron\'s Theorem with s = 3a/2 and every gap a/2.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = cardOf(ctx, EQ_CARD, 'bottom'));
    await ctx.play(cam(ctx, EQ.box, ins(S.eqs.inset(), card.inset()), 0.8));
    await ctx.play(card.show());
    await ctx.play(card.flash());
  });

  beat('equi-example', {
    learn: 'An equilateral triangle with perimeter 36 has sides of 12, so its area is $\\tfrac{144}{4}\\sqrt3 = 36\\sqrt3$, about 62.4 square units.',
    teach: 'Watch 12 take the place of a.',
    ask: 'How much area does an equilateral triangle of perimeter 36 have?',
    answer: 'Its sides are 36/3 = 12, so its area is (12²/4)√3 = (144/4)√3 = 36√3, about 62.4 square units.',
  }, async (ctx) => {
    ctx.say();
    const q = S.eq, eq = S.eqs, [P, Q, R] = EQ.pts, sz = labSize(ctx) + 1;
    await ctx.play(S.card.hide());
    await ctx.play(cam(ctx, EQ.box, eq.inset(), 0.6));
    q.n12 = [sideLab(ctx, '12', P, Q, R, { out: true, gap: 7, ext: numExt(sz, '12'), size: sz }), sideLab(ctx, '12', Q, R, P, { out: true, gap: 7, ext: numExt(sz, '12'), size: sz }), sideLab(ctx, '12', R, P, Q, { out: true, gap: 7, ext: numExt(sz, '12'), size: sz })];
    await ctx.play(AnimGroup([FadeOut(q.lab, { runTime: 0.4 }), ...q.n12.map((l) => Write(l, { runTime: 0.5 }))]));
    await ctx.play(AnimGroup([eq.remove('s'), eq.remove('g')]));
    await ctx.play(eq.replace('h', '\\alpha = \\tfrac{12^2}{4}\\sqrt{3}', { extra: [q.n12[0]], key: [['a', null]], runTime: 1.4 }));
    await ctx.play(eq.add('= 36\\sqrt{3} \\approx 62.4', { id: 'v' }).anim);
  });

  // ================================================================== four sides? the hinged frame
  const FR = HT.FRAME;
  function buildFrame(ctx) {
    const f = (S.fr = { phi: FR.phi0 });
    const P = () => HT.framePts(f.phi);
    f.line = livePoly(() => { const p = P(); return [p.A, p.B, p.C, p.D]; }, { width: 3, z: 12 });
    f.fill = CH9.region(ctx.scene, () => { const p = P(); return [p.A, p.B, p.C, p.D]; }, { width: 0, fill: K.text, fillOpacity: 0.1, z: 8 });
    f.hinges = ['A', 'B', 'C', 'D'].map((k) => { const d = new Dot(P()[k], { r: 5.5, style: { fill: '#000000', stroke: K.muted, width: 2 }, z: 16 }); d.addUpdater(() => { d.p = P()[k]; }); return d; });
    const sz = ctx.narrow ? 16 : 18;
    f.l6 = lab(ctx, '6', HT.mid(FR.A, FR.D), 'below', { gap: 12, size: sz });
    f.l4 = lab(ctx, '4', () => HT.mid(P().A, P().B), 'left', { gap: 12, size: sz });
    return f;
  }
  const FOUR_OPTS = [{ id: 'yes', text: 'Yes' }, { id: 'no', text: 'No' }];
  const FOUR_SAY = {
    no: 'No. A four-sided frame flexes: the same four sides enclose a rectangle or a thin parallelogram, so the sides can\'t settle the area.',
    yes: 'Watch the frame: the same four sides lean from a rectangle to a thin parallelogram, so four sides alone can\'t settle the area.',
  };
  beat('four-sides', {
    learn: 'This 6-by-4 frame is hinged at its corners, as in the parallelograms lesson. Could a formula like Heron\'s give its area from its four sides alone?',
    teach: 'Tap Yes or No below.',
    ask: 'Could a formula find the area of a quadrilateral from its four sides alone?',
    answer: 'No: a hinged frame with sides 6, 4, 6, 4 can be a rectangle of area 24 or lean into a thin parallelogram of area 12 (at 30°), so four sides don\'t fix the area. Three sides do fix a triangle (S.S.S.). The opening quote\'s rule works only when all four corners lie on one circle; of these shapes only the rectangle\'s do.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const f = buildFrame(ctx);
    const w = (S.opts = options(ctx, FOUR_OPTS));
    camNow(ctx, FR.box, { bottom: w.inset().bottom });
    await ctx.play(Create(f.line, { runTime: 1.1 }));
    ctx.scene.add(f.fill.fillMob);
    await ctx.play(AnimGroup([LaggedStart(f.hinges.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.3 }), Write(f.l6, { runTime: 0.5 }), Write(f.l4, { runTime: 0.5 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'no' });
    tell(ctx, FOUR_SAY[g] || FOUR_SAY.no, 'Four sides don\'t settle the area.');
    await ctx.play(w.reveal('no'));
    const areaTex = () => `\\alpha = ${CH9.num(HT.frameArea(f.phi), { dp: 1 })}`;
    S.frameArea = lab(ctx, areaTex(), [FR.D[0] + 0.4, FR.A[1] + 2], 'right', { size: ctx.narrow ? 16 : 18 });
    S.frameArea.addUpdater(() => { const t = areaTex(); if (t !== S.frameArea.content) S.frameArea.setContent(t); });
    await ctx.play(FadeIn(S.frameArea, { runTime: 0.4 }));
    await ctx.play(tween(f, { phi: FR.phi1 }, { runTime: 2.2 }));
    await ctx.play(tween(f, { phi: FR.phi0 }, { runTime: 1.6 }));
    // the opening quote gave a quadrilateral's area from its sides: its rule needs one more thing
    if (!ctx.rebuilding) { await ctx.wait(1); tell(ctx, 'And the opening quote\'s rule? It needs all four corners on one circle. Of all these shapes, only the rectangle has that.', 'The quote\'s rule needs a circle.'); }
    await ctx.wait(1);
  });

  // ================================================================== back to the Bermuda Triangle (hook resolved)
  const RESOLVE_SAY = {
    n460k: 'Your guess was right: about 460,000 square miles, found from three sides and nothing else.',
    n3100: '3,100 miles is the perimeter, a length, not an area. The area is about 460,000 square miles.',
    n1100k: '$1{,}000 \\cdot 1{,}100$ multiplies two sides, but a side isn\'t an altitude, and the ½ is missing. It\'s about 460,000.',
  };
  const BM = HT.BERMUDA;
  beat('resolve', {
    learn: 'Back to the Bermuda Triangle: $s = 3{,}100 / 2 = 1{,}550$, and $\\sqrt{1{,}550 \\cdot 550 \\cdot 550 \\cdot 450}$ is about 460,000 square miles.',
    teach: 'Watch the sides go into Heron\'s formula.',
    ask: 'About how many square miles does the Bermuda Triangle cover?',
    answer: 'About 460,000: s = 1,550, the gaps are 550, 550 and 450, and √(1,550 · 550 · 550 · 450) ≈ 459,341.',
  }, async (ctx) => {
    await ctx.play(S.opts.hide());
    await wipe(ctx);
    ctx.say();
    const m = buildMap(ctx);
    const w = (S.opts = options(ctx, SIZE_OPTS));
    w.setDraft(S.size || 'n460k');
    w.lock();
    const eq = (S.eqs = eqsOf(ctx, { reserve: ctx.narrow ? 4 : undefined }));
    camNow(ctx, mapBox(ctx), ins(eq.inset(), { bottom: w.inset().bottom }));
    await ctx.play(AnimGroup([...m.coast.map((c) => Create(c, { runTime: 0.8 })), ...m.dots.map((d) => FadeIn(d, { runTime: 0.5 })), ...m.names.map((n) => FadeIn(n, { runTime: 0.5 }))]));
    ctx.scene.add(m.tri);
    await ctx.play(AnimGroup([...['a', 'b', 'c'].map((k) => Create(m.side[k], { runTime: 0.7 })), ...['a', 'b', 'c'].map((k) => Write(m.lab[k], { runTime: 0.5 })), w.show()]));
    await ctx.play(eq.add(cx('s = 3{,}100 / 2 = 1{,}550'), { id: 's' }).anim);
    await ctx.play(eq.add(cx('s - a = 550,\\; s - b = 550,\\; s - c = 450'), { id: 'g' }).anim);
    await ctx.play(eq.add(cx(`\\alpha = ${HERON}`), { id: 'h' }).anim);
    await ctx.play(eq.replace('h', '\\alpha = \\sqrt{1{,}550 \\cdot 550 \\cdot 550 \\cdot 450}', { extra: [eq.line('s'), eq.line('g')], key: [['s(s - a)(s - b)(s - c)', null]], runTime: 1.5 }));
    await ctx.play(eq.add(`\\approx ${CH9.num(BM.h.area, { dp: 0, tex: true })} \\approx 460{,}000`, { id: 'v' }).anim);
    await ctx.play(w.reveal('n460k'));
    const g = S.size || 'n460k';
    if (!ctx.rebuilding) { await ctx.wait(1.2); tell(ctx, RESOLVE_SAY[g] || RESOLVE_SAY.n460k, 'About 460,000 square miles.'); }
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Three sides settle a triangle\'s area. The semiperimeter is half the perimeter: s\u00a0=\u00a0(a\u00a0+\u00a0b\u00a0+\u00a0c)/2.',
    // no-break spaces inside the formula, so a phone never breaks it
    `Heron's Theorem: ${HERON_WORDS.replace(HERON_ROOT, HERON_ROOT.replace(/ /g, '\u00a0'))}.`,
    'Equilateral Triangle Area Corollary: an equilateral triangle with side a has area (a²/4)√3.',
  ];
  beat('takeaway', {
    learn: 'Keep these: three sides settle a triangle\'s area, Heron\'s formula finds it, and an equilateral triangle\'s area is $\\tfrac{a^2}{4}\\sqrt3$.',
    teach: 'Read the three lines on screen.',
    ask: 'What are the things to keep from this lesson?',
    answer: `Three sides settle a triangle's area; Heron's Theorem: ${HERON_WORDS}; and the Equilateral Triangle Area Corollary, (a²/4)√3.`,
  }, async (ctx) => {
    await ctx.play(S.opts.hide());
    await wipe(ctx, 0.8);
    ctx.say();
    const rows = listLines(ctx, KEEP);
    S.keep = rows.flat();
    await ctx.play(LaggedStart(rows.map((r) => AnimGroup([FadeIn(r[0], { runTime: 0.5 }), Write(r[1], { runTime: 1.0 })])), { lagRatio: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next chapter: a car is 200 cm wide and 560 cm long, and a model of it is 10 cm wide. How long must the model be to look right?',
    teach: 'Next: Ratio and Proportion',
    ask: 'How long must a 10 cm wide model of a car 200 cm wide and 560 cm long be?',
    answer: '28 cm: the car is 20 times as wide as the model, so it is 20 times as long too, and 560/20 = 28. The next chapter is about such ratios.',
  }, async (ctx) => {
    await wipe(ctx);
    ctx.say();
    const at = HT.carAt(ctx.narrow), k = at.k;
    camNow(ctx, HT.carBox(ctx.narrow));
    const car = (c, s) => [
      Poly(HT.CAR.map((p) => [c[0] + p[0] * s, c[1] + p[1] * s]), { closed: true, stroke: K.text, width: 2.5, z: 10, join: 'round' }),
      Poly(HT.CAR_GLASS.front.map((p) => [c[0] + p[0] * s, c[1] + p[1] * s]), { closed: true, stroke: K.muted, width: 1.5, z: 10 }),
      Poly(HT.CAR_GLASS.back.map((p) => [c[0] + p[0] * s, c[1] + p[1] * s]), { closed: true, stroke: K.muted, width: 1.5, z: 10 }),
    ];
    const big = car(at.big, 1), small = car(at.small, k);
    await ctx.play(LaggedStart(big.map((m) => Create(m, { runTime: 0.9 })), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(small.map((m) => Create(m, { runTime: 0.7 })), { lagRatio: 0.3 }));
    const sz = ctx.narrow ? 14 : 16;
    const L = [
      lab(ctx, '560\\text{ cm}', [at.big[0], at.big[1] - 1], 'below', { gap: 8, size: sz }),
      lab(ctx, '200\\text{ cm}', [at.big[0] + 2.8, at.big[1]], 'right', { gap: 8, size: sz }),
      lab(ctx, '?', [at.small[0], at.small[1] - k], 'below', { gap: 8, size: sz + 2, color: K.muted }),
      lab(ctx, '10\\text{ cm}', [at.small[0] + 2.8 * k, at.small[1]], 'right', { gap: 8, size: sz }),
    ];
    await ctx.play(LaggedStart(L.map((l) => Write(l, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  root.LESSON = { title: 'Heron\'s Theorem', beats, tint: TINT };
})(window);
