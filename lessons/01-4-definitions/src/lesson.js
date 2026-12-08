// "Definitions": the opening quote, then 38 beats (39 steps in all). Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: quantity a is teal and quantity b gold in every sentence and every circle. In a definition a is the word being defined
// and b its definition. In the birthday pair a is "you get presents" and b "it's your birthday" ("you get presents only if it's
// your birthday" is "a only if b"), so each birthday picture matches its letter picture; in the lodge "member" is teal and
// "crazy about chocolate" gold.
// The captions use the same colors (LESSON.tint, then ctx.tint as each picture comes and goes): a word or letter drawn teal or
// gold on screen is teal or gold in the words too, and never more than three different tinted names in one caption.
// A sentence that is rewritten moves its own words: the word and definition on the duck card move into the if-then (cardInto),
// the converse of the duck sentence and the reworded birthday sentence fly word by word into place (flyWords), and the
// sentences in letters change by moving their symbols (TransformMatchingTex).
// S holds what later beats reuse; the first real beat (duck, step 2) resets it, so replaying the beats up to any step always
// rebuilds the same picture. A beat that starts a new picture wipes the stage; a beat that adds to the picture before it builds on S.
(function (root) {
  const { Text, Label, Dot, PathMob, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Track, Indicate, TransformMatchingTex } = E;
  const FG = root.FIG;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- the words of the lesson
  const DEF = 'an aquatic bird with a flat bill and webbed feet';
  const FWD = { a: 'an animal is a duck', b: 'it is ' + DEF, colors: { a: K.word, b: K.defn } };
  const BACK = { a: 'an animal is ' + DEF, b: 'it is a duck', colors: { a: K.defn, b: K.word } };
  const IFF = { a: 'an animal is a duck', b: 'it is ' + DEF, colors: { a: K.word, b: K.defn } };
  const NY = { a: 'it is New Year’s Day', b: 'it is January 1', colors: { a: K.word, b: K.defn } };
  const NY_BACK = { a: 'it is January 1', b: 'it is New Year’s Day', colors: { a: K.defn, b: K.word } };
  const HOL = { a: 'it is New Year’s Day', b: 'it is a holiday', colors: { a: K.word, b: K.defn } };
  const HOL_BACK = { a: 'it is a holiday', b: 'it is New Year’s Day', colors: { a: K.defn, b: K.word } };

  // ---------------------------------------------------------------- helpers
  const fs = (ctx) => (ctx.narrow ? 15 : 18); // body text, in px before teaching mode scales it
  const hudText = (ctx, s, at, o = {}) => Text(s, Object.assign({ space: 'hud', at, size: fs(ctx), color: K.text, z: 30 }, o));
  // the free part of the stage in px, between the side zones and the caption and top bands
  function area(ctx) {
    const i = ctx.insets, w = ctx.size.w, h = ctx.size.h;
    return { x0: i.left + 8, x1: w - i.right - 8, y0: i.top + 6, y1: h - i.bottom - 6, cx: (i.left + w - i.right) / 2, w: w - i.left - i.right - 16 };
  }
  // fade out everything on the stage (a new scene begins)
  async function wipe(ctx, runTime = 0.6, ...alongside) {
    const list = ctx.scene.mobs.slice();
    if (list.length || alongside.length) await ctx.play(FadeOut(list, { runTime }), ...alongside);
  }
  const live = (list) => list.flat(Infinity).filter(Boolean);
  // a stack of centered text rows. from 'top' starts at y; from 'bottom' ends at y (px). Returns the mobs, the top and bottom edge.
  function stack(ctx, rows, y, from = 'top', gap = 8) {
    const ui = ctx.uiScale, A = area(ctx);
    const hs = rows.map((r) => W.measure(r.s, { size: r.size * ui, width: r.width }).h);
    const total = hs.reduce((a, b) => a + b, 0) + gap * ui * (rows.length - 1);
    let t = from === 'top' ? y : y - total;
    const mobs = rows.map((r, k) => {
      const m = Text(r.s, { space: 'hud', at: [A.cx, t + hs[k] / 2], size: r.size, width: r.width, color: r.color || K.text, z: 30 });
      t += hs[k] + gap * ui;
      return m;
    });
    return { mobs, top: from === 'top' ? y : y - total, bottom: from === 'top' ? y + total : y, h: total };
  }
  const arrow = (from, to, o = {}) => {
    const ang = Math.atan2(to[1] - from[1], to[0] - from[0]), h = (o.head || 8) * (o.ui || 1);
    const w = (o.color || K.text);
    return [new PathMob([from, to], { space: 'hud', stroke: w, width: 2.5, z: 31 }),
      new PathMob([[to[0] - h * Math.cos(ang - 0.5), to[1] - h * Math.sin(ang - 0.5)], to, [to[0] - h * Math.cos(ang + 0.5), to[1] - h * Math.sin(ang + 0.5)]], { space: 'hud', stroke: w, width: 2.5, z: 31 })];
  };
  // A colored sentence of wrapped words, placed with its top edge at at[1] (centered on at[0], or from at[0] when align is 'left').
  // parts: [[text, color], ...]; a part that starts without a space is glued to the word before it ("duck" + ", then").
  // Lines break only at ordinary spaces: a no-break space (\u00a0) keeps its neighbors on one line ("a → b").
  function rich(ctx, parts, at, o = {}) {
    const ui = ctx.uiScale, size = o.size ?? fs(ctx), px = size * ui, width = o.width ?? area(ctx).w, align = o.align || 'center';
    const space = px * 0.3, lh = px * 1.5;
    const units = [];
    let cur = null;
    for (const [txt, color] of parts) {
      for (const piece of txt.match(/[ \t\n]+|[^ \t\n]+/g) || []) {
        if (/^[ \t\n]+$/.test(piece)) { cur = null; continue; }
        const tok = { text: piece, color, w: W.measure(piece, { size: px }).w };
        if (cur) cur.push(tok); else { cur = [tok]; units.push(cur); }
      }
    }
    const lines = [];
    let line = null;
    for (const u of units) {
      const uw = u.reduce((a, t) => a + t.w, 0);
      if (!line || line.w + space + uw > width) { line = { units: [], w: 0 }; lines.push(line); }
      line.w += (line.units.length ? space : 0) + uw;
      line.units.push(u);
    }
    const mobs = [], words = [], tokens = [];
    lines.forEach((ln, i) => {
      let x = align === 'left' ? at[0] : at[0] - ln.w / 2;
      const yc = at[1] + i * lh + lh / 2;
      ln.units.forEach((u, k) => {
        if (k) x += space;
        for (const t of u) {
          const m = Text(t.text, { space: 'hud', at: [x + t.w / 2, yc], size, color: t.color, z: 30 });
          mobs.push(m); tokens.push({ mob: m, text: t.text, x: x + t.w / 2, y: yc, color: t.color });
          x += t.w;
        }
      });
    });
    const it = { mobs, h: lines.length * lh, lines: lines.length, tokens };
    it.show = () => LaggedStart(mobs.map((m) => Write(m, { runTime: 0.45 })), { lagRatio: Math.min(0.3, 1.6 / Math.max(1, mobs.length)) });
    it.dim = (a) => { for (const m of mobs) m.style.opacity = a; };
    return it;
  }
  // ---------------------------------------------------------------- a sentence rewritten by moving its own words
  // Pair the words of two sentences (rich() tokens) the way a diff does: the longest run of equal words first (case and
  // nothing else ignored), then the next longest among what is left, so a phrase that changes places moves as one piece.
  function pairWords(A, B) {
    const eq = (i, j) => A[i].text.toLowerCase() === B[j].text.toLowerCase();
    const usedA = new Set(), usedB = new Set(), pairs = [];
    for (;;) {
      let best = null;
      for (let i = 0; i < A.length; i++) {
        for (let j = 0; j < B.length; j++) {
          let k = 0;
          while (i + k < A.length && j + k < B.length && !usedA.has(i + k) && !usedB.has(j + k) && eq(i + k, j + k)) k++;
          if (k && (!best || k > best.k || (k === best.k && Math.abs(i - j) < Math.abs(best.i - best.j)))) best = { i, j, k };
        }
      }
      if (!best) return pairs;
      for (let m = 0; m < best.k; m++) { pairs.push([best.i + m, best.j + m]); usedA.add(best.i + m); usedB.add(best.j + m); }
    }
  }
  const hex = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16));
  const mix = (c0, c1, a) => { if (c0 === c1) return c1; const p = hex(c0), q = hex(c1); return '#' + p.map((v, k) => Math.round(v + (q[k] - v) * a).toString(16).padStart(2, '0')).join(''); };
  // The words of `dst` fly in from the matching words of `src` (and take their own color on the way); a word of `dst` with no
  // partner fades in where it stands. keep: `src` stays on screen (the new sentence is a moved copy), else its words hand over
  // to the new ones, and a word of `src` with no partner fades out. A word that travels far rises on a low arc, so the words
  // that trade places pass each other instead of overlapping. `opacity` is where the new words end (a dimmed sentence).
  function flyWords(scene, src, dst, o = {}) {
    const keep = o.keep ?? true, op = o.opacity ?? 1;
    const pairs = pairWords(src.tokens, dst.tokens), from = new Map(pairs.map(([i, j]) => [j, i]));
    const lost = src.tokens.filter((_, i) => !pairs.some((p) => p[0] === i));
    let ready = false;
    return Track((a) => {
      if (!ready) {
        ready = true;
        scene.add(...dst.mobs);
        if (!keep) for (const [i] of pairs) src.tokens[i].mob.style.opacity = 0;
      }
      dst.tokens.forEach((t, j) => {
        const i = from.get(j), m = t.mob;
        if (i === undefined) { m.at = [t.x, t.y]; m.style.opacity = op * Math.max(0, 2 * a - 1); return; }
        const s0 = src.tokens[i], dx = t.x - s0.x, lift = Math.min(36, Math.abs(dx) * 0.12) * ctxUi(scene);
        m.at = [s0.x + dx * a, s0.y + (t.y - s0.y) * a - lift * Math.sin(Math.PI * a)];
        m.color = mix(s0.color, t.color, a);
        m.style.opacity = 1 + (op - 1) * a;
      });
      if (!keep) for (const t of lost) t.mob.style.opacity = 1 - Math.min(1, 2 * a);
      if (a >= 1 && !keep) for (const t of src.tokens) scene.remove(t.mob);
      scene.requestRender();
    }, { runTime: o.runTime ?? 1.5 });
  }
  const ctxUi = (scene) => scene.uiScale || 1;
  const W_ = K.text;
  // the parts of "If a, then b."
  const ifThen = (a, b, ca, cb) => [['If ', W_], [a, ca], [', then ', W_], [b, cb], ['.', W_]];
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const hgt = (it) => it.h;
  // one Euler diagram in the world, its labels at the angles that keep them on the stage
  function euler(ctx, circles, layout, center, R) {
    return LG.euler(ctx.scene, { circles, layout, center, R, labelSize: ctx.narrow ? 12 : 16 });
  }

  // keep a token at a chosen spot of a diagram (a point in units of R from its center), clear of the circle lines and labels
  const pinToken = (tok, center, R, rel) => { tok.p = [center[0] + R * rel[0], center[1] + R * rel[1]]; tok.addUpdater((m) => { m.p = [center[0] + R * rel[0], center[1] + R * rel[1]]; }); };

  // ---------------------------------------------------------------- the three friends and the puck
  const FRIENDS = (n) => [-0.3, -0.5, n ? 10.1 : 14.3, 7.2];
  function friends(n) {
    const g = {}, xs = (g.xs = n ? [1.9, 4.9, 7.9] : [2.4, 7.0, 11.6]), Wd = n ? 9.8 : 14;
    g.ground = [FG.line([0.2, 0], [Wd - 0.2, 0], { stroke: K.muted, width: 1.6 })];
    g.left = art(FG.ART.shout, { at: [xs[0], 2.1], h: 4.2 });
    g.mid = art(FG.ART.stand, { at: [xs[1], 2.1], h: 4.2 });
    g.crouch = art(FG.ART.crouch, { at: [xs[1], 1.6], h: 3.2 });
    g.right = art(FG.ART.scan, { at: [xs[2], 2.1], h: 4.2 });
    const by = n ? 6.1 : 6.3, bx = xs[0] + 2.3; // on a phone the camera is small, so the balloon is bigger in world units
    g.balloon = [FG.balloon([bx, by], n ? 1.8 : 1.25, n ? 0.95 : 0.72, [xs[0] + 0.7, 4.4])];
    g.duck = [Text('Duck!', { at: [bx, by], size: n ? 17 : 22, color: K.text, z: 30 })];
    // the hockey puck's flight: in from the left at head height, over the middle friend and away to the right
    const pts = FG.arcPts([0.2, 4.6], [Wd - 0.2, 4.9], 0.25);
    g.trail = [new PathMob(pts, { stroke: K.muted, width: 1.6, dash: '5 6', z: 3 })];
    // a puck is a short, flat disk: seen from the side, its top face is a thin oval over a shallow band
    const ph = n ? 0.5 : 0.36;
    g.puck = art(FG.ART.puck, { at: pts[0], h: ph, w: ph * 2.1, width: 2.2, z: 12 });
    for (const m of g.puck) m.style.fill = K.faint; // a solid dark disk, outlined in white
    g.pts = pts;
    return g;
  }
  // the puck flies along its path (with a little spin of its tilt), for `runTime` seconds; `to` is how far along it ends (0..1)
  function fly(g, from, to, runTime) {
    const g0 = g.puck.map((m) => m.getGeom()), p0 = g.pts[0], n = g.pts.length - 1;
    const at = (u) => { const x = u * n, k = Math.min(n - 1, Math.floor(x)), f = x - k; return [g.pts[k][0] + (g.pts[k + 1][0] - g.pts[k][0]) * f, g.pts[k][1] + (g.pts[k + 1][1] - g.pts[k][1]) * f]; };
    return Track((a) => {
      const p = at(from + (to - from) * a), tilt = -0.25 * Math.sin(2 * Math.PI * (from + (to - from) * a));
      g.puck.forEach((m, i) => m.setGeom((q) => {
        const dx = q[0] - p0[0], dy = q[1] - p0[1];
        return [p[0] + dx * Math.cos(tilt) - dy * Math.sin(tilt), p[1] + dx * Math.sin(tilt) + dy * Math.cos(tilt)];
      }, g0[i]));
    }, { runTime, rateFunc: (t) => t });
  }

  // ================================================================== "Duck!": one word, two meanings
  beat('duck', {
    learn: 'Our own drawing of a gag from the comic strip Broom-Hilda: a hockey puck flies at three friends, and one of them shouts “Duck!”',
    teach: 'A puck flies; a friend shouts “Duck!”',
    ask: 'What does the friend on the left shout, and why?',
    answer: '“Duck!”, because a hockey puck is flying at the group.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const g = (S.g = friends(ctx.narrow));
    ctx.frameNow(FRIENDS(ctx.narrow), { pad: 12 });
    await ctx.play(LaggedStart([Create(g.ground, { runTime: 0.6 }), Create(g.left, { runTime: 1 }), Create(g.mid, { runTime: 1 }), Create(g.right, { runTime: 1 })], { lagRatio: 0.3 }));
    await ctx.play(Create(g.trail, { runTime: 0.8 }), FadeIn(g.puck, { runTime: 0.4 }));
    await ctx.play(fly(g, 0, 0.1, 0.5));
    await ctx.play(LaggedStart([Create(g.balloon, { runTime: 0.6 }), Write(g.duck, { runTime: 0.8 })], { lagRatio: 0.4 }));
  });

  beat('reactions', {
    learn: 'The friend in the middle drops low, and the puck flies over him. The friend on the right shades his eyes and looks up for a bird.',
    teach: 'One crouches; one looks for a bird.',
    ask: 'Which meaning of “duck” did the shouter intend?',
    answer: 'The verb: get down, because a puck is flying at them. The friend who looks up for a bird heard the noun.',
  }, async (ctx) => {
    ctx.say();
    const g = S.g;
    await ctx.play(AnimGroup([FadeOut(g.mid, { runTime: 0.4 }), Create(g.crouch, { runTime: 0.8 })]));
    await ctx.play(fly(g, 0.1, 1, 1.6));
    await ctx.play(Indicate(g.right, { runTime: 0.9, scale: 1.08 }));
  });

  beat('two-meanings', {
    learn: '“Duck” has two meanings: get down fast (a verb), or a kind of bird (a noun). The middle friend heard one, the right friend the other.',
    teach: 'Two meanings: get down, or a bird.',
    ask: 'What are the two meanings of “duck”?',
    answer: 'To get down quickly (the verb), and a water bird (the noun).',
  }, async (ctx) => {
    ctx.say();
    const g = S.g, n = ctx.narrow;
    // over the crouching friend, under the puck's path; over the one looking up, above the path
    const verb = Text('get down', { at: [g.xs[1], 3.4], size: n ? 14 : 17, color: K.text, z: 30 });
    const noun = Text('a bird', { at: [g.xs[2], 5.6], size: n ? 14 : 17, color: K.text, z: 30 });
    S.tags = [verb, noun];
    await ctx.play(LaggedStart([Write(verb, { runTime: 0.8 }), Write(noun, { runTime: 0.8 })], { lagRatio: 0.6 }));
  });

  beat('context', {
    learn: 'Usually the situation shows which meaning is meant. A puck flying at your head means “get down”, not “look for a bird”.',
    teach: 'The situation usually picks the meaning.',
    ask: 'How do we usually know which meaning someone means?',
    answer: 'From the situation around the word: a hockey puck flying at you means get down.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.g.puck, { runTime: 0.9, scale: 1.8 }));
    await ctx.play(Indicate(S.tags[0], { runTime: 0.9, scale: 1.25 }));
  });

  beat('why-define', {
    learn: 'In everyday talk, mix-ups like this get sorted out. In careful reasoning they cause mistakes, so each word needs one exact meaning.',
    teach: 'Careful reasoning needs exact meanings.',
    ask: 'Why do mathematicians define their words?',
    answer: 'So everyone means exactly the same thing. Small differences in meaning do not matter in conversation, but they break careful reasoning.',
  }, async (ctx) => {
    ctx.say();
    // the two meanings, one after the other: one word cannot carry both in careful reasoning
    await ctx.play(Indicate(S.tags[0], { runTime: 0.9, scale: 1.2 }));
    await ctx.play(Indicate(S.tags[1], { runTime: 0.9, scale: 1.2 }));
    await ctx.wait(0.6);
  });

  // ================================================================== the duck, and its definition
  // a duck floating on a line of water, with tags for its bill and its webbed feet
  function duckPicture(n) {
    const h = n ? 3.6 : 4, k = h / 100;
    const P = (x, y) => [(x - 50) * k, -(y - 50) * k];
    const duck = art(FG.ART.duck, { at: [0, 0], h });
    // the water line: gentle waves on both sides of the body (it is drawn in strokes, so the line stops at the body)
    const wave = (x0, x1) => { const pts = []; for (let i = 0; i <= 24; i++) { const x = x0 + (x1 - x0) * i / 24; pts.push([P(x, 72)[0], P(x, 72)[1] + 0.05 * Math.sin(i * 1.3)]); } return new PathMob(pts, { stroke: K.muted, width: 1.6, z: 3 }); };
    const water = [wave(n ? -22 : -34, 15), wave(80, n ? 122 : 134)];
    const size = n ? 14 : 17, ptr = (p, q) => FG.line(p, q, { stroke: K.muted, width: 1.4 });
    const bill = P(100, 36), foot = P(32, 95), wl = P(n ? -22 : -34, 72);
    const tags = [
      { ptr: ptr([bill[0] + 0.1, bill[1]], [bill[0] + 0.6, bill[1] + 0.35]), t: Text('flat bill', { at: [bill[0] + 0.7, bill[1] + 0.35], align: 'left', size, color: K.text, z: 30 }) },
      { ptr: ptr([foot[0] - 0.08, foot[1] - 0.04], [foot[0] - 0.55, foot[1] - 0.3]), t: Text('webbed feet', { at: [foot[0] - 0.65, foot[1] - 0.3], align: 'right', size, color: K.text, z: 30 }) },
      { ptr: null, t: Text('water', { at: [wl[0] - 0.15, wl[1]], align: 'right', size, color: K.muted, z: 30 }) },
    ];
    const box = n ? [-3.9, -2.7, 3.9, 2.1] : [-5.4, -2.6, 5.2, 2.2];
    return { duck, water, tags, box };
  }
  // the definition card: the word, "means exactly the same as", the definition
  const defRows = (ctx) => {
    const A = area(ctx), n = ctx.narrow;
    return [
      { s: 'duck', size: n ? 24 : 28, color: K.word },
      { s: 'means exactly the same as', size: n ? 14 : 15, color: K.muted },
      { s: DEF, size: n ? 17 : 21, width: Math.min(A.w, 640 * ctx.uiScale), color: K.defn },
    ];
  };

  beat('duck-bird', {
    learn: 'Now the bird. A duck lives on water, has a flat bill (its beak), and has *webbed feet*: toes joined by skin, for swimming.',
    teach: 'A duck: water bird, flat bill, webbed feet.',
    ask: 'What three things does every duck have?',
    answer: 'It is a bird that lives on water, it has a flat bill, and it has webbed feet.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const d = (S.bird = duckPicture(ctx.narrow));
    ctx.frameNow(d.box, { pad: 10 });
    await ctx.play(Create(d.water, { runTime: 0.8 }));
    await ctx.play(Create(d.duck, { runTime: 1.4 }));
    await ctx.play(LaggedStart(d.tags.map((t) => AnimGroup(live([t.ptr && Create(t.ptr, { runTime: 0.4 }), Write(t.t, { runTime: 0.7 })]))), { lagRatio: 0.6 }));
  });

  beat('definition', {
    learn: 'A *definition* says exactly what a word means. Here is one for “duck”. *Aquatic* means living on or in water.',
    teach: 'A definition of “duck”.',
    ask: 'What is a definition?',
    answer: 'A statement of exactly what a word means. Here: a duck is an aquatic bird with a flat bill and webbed feet.',
  }, async (ctx) => {
    ctx.tint(TINT.duck); // the word "duck" is teal on the card, so it is teal in the words from here on
    ctx.say();
    const A = area(ctx);
    const card = (S.card = stack(ctx, defRows(ctx), A.y1, 'bottom', 6));
    await ctx.play(ctx.frame(S.bird.box, { insets: { bottom: card.h + 16 }, pad: 8, runTime: 1.0 }));
    await ctx.play(Write(card.mobs[0], { runTime: 0.8 }));
    await ctx.play(Write(card.mobs[2], { runTime: 1.8 }));
  });

  beat('same-meaning', {
    learn: 'In geometry a word and its definition mean exactly the same thing. So wherever one appears, the other can take its place.',
    teach: 'Word and definition mean the same.',
    ask: 'In geometry, how are a word and its definition related?',
    answer: 'They mean exactly the same thing, so either can always replace the other.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.card.mobs[1], { runTime: 1 }));
    await ctx.play(Indicate(S.card.mobs[1], { runTime: 0.9, scale: 1.15 }));
  });

  // ================================================================== both ways
  beat('as-if-then', {
    learn: 'The definition as an if-then, like last lesson. After “if” comes the word, “duck”; after “then” comes its definition.',
    teach: 'The definition as an if-then.',
    ask: 'What are the hypothesis and the conclusion?',
    answer: 'Hypothesis: an animal is a duck. Conclusion: it is an aquatic bird with a flat bill and webbed feet.',
  }, async (ctx) => {
    ctx.tint(TINT.defn); // "its definition" is gold, like the second half of the sentence
    ctx.say();
    const A = area(ctx), ui = ctx.uiScale, card = S.card;
    // the duck picture and "means exactly the same as" fade; the word and its definition stay, to move into the sentence
    const stay = [card.mobs[0], card.mobs[2]];
    const rest = ctx.scene.mobs.filter((m) => !stay.includes(m));
    if (rest.length) await ctx.play(FadeOut(rest, { runTime: 0.7 }));
    const w = W.options(ctx.scene, [{ id: 'must', text: 'Yes, it must be true.' }, { id: 'might-not', text: 'No, it might be false.' }], { size: ctx.narrow ? 15 : 17 });
    const f = rich(ctx, ifThen(FWD.a, FWD.b, K.word, K.defn), [A.cx + 12 * ui, A.y0 + 4], { width: A.w - 30 * ui });
    const y2 = A.y0 + 4 + hgt(f) + 22 * ui;
    const c = rich(ctx, ifThen(BACK.a, BACK.b, K.defn, K.word), [A.cx + 12 * ui, y2], { width: A.w - 30 * ui });
    c.dim(0.55);
    const q = LG.truth(ctx.scene, [c.tokens[0].x - 18 * ui, c.tokens[0].y], null, { space: 'hud', size: 14, label: false });
    S.flip = { w, f, c, q, top: Math.ceil(4 + hgt(f) + 22 * ui + hgt(c) + 14) };
    // "duck" flies from the card to its place after "If", the definition to its place after "then"; the other words fade in
    await ctx.play(cardInto(ctx, card, f));
  });
  // The card's word (row 0) and definition (row 2) move up into the if-then sentence `f` and hand over to its words: the teal
  // "duck" token comes from the card's "duck", each word of the definition from its spot along the card's definition row.
  function cardInto(ctx, card, f) {
    const scene = ctx.scene, [wordMob, defMob] = [card.mobs[0], card.mobs[2]];
    const defWords = DEF.split(' ');
    const toks = f.tokens;
    const duckJ = toks.findIndex((t) => t.text === 'duck' && t.color === K.word);
    // the definition's words are the last gold tokens of the sentence (after "it is")
    const gold = toks.map((t, j) => j).filter((j) => toks[j].color === K.defn);
    const defJ = gold.slice(gold.length - defWords.length);
    const xs = defJ.map((j) => toks[j].x), mid = [(Math.min(...xs) + Math.max(...xs)) / 2, defJ.reduce((a, j) => a + toks[j].y, 0) / defJ.length];
    const w0 = wordMob.at.slice(), d0 = defMob.at.slice();
    // the card's definition row is wider or narrower than the sentence's: its words start spread over the row's own width
    const row = defRows(ctx)[2], rowW = Math.min(row.width, W.measure(DEF, { size: row.size * ctx.uiScale }).w);
    const spread = Math.min(1.5, rowW / Math.max(1, Math.max(...xs) - Math.min(...xs)));
    const from = new Map([[duckJ, w0], ...defJ.map((j) => [j, [d0[0] + (toks[j].x - mid[0]) * spread, d0[1]]])]);
    const lerp = (p, q, a) => [p[0] + (q[0] - p[0]) * a, p[1] + (q[1] - p[1]) * a];
    let ready = false;
    return Track((a) => {
      if (!ready) { ready = true; scene.add(...f.mobs); }
      toks.forEach((t, j) => {
        const p = from.get(j);
        if (!p) { t.mob.style.opacity = Math.max(0, 2 * a - 1); return; }
        t.mob.at = lerp(p, [t.x, t.y], a);
        t.mob.style.opacity = Math.min(1, 2 * a);
      });
      // the card's own text travels the same way and fades as the sentence's words take over
      wordMob.at = lerp(w0, [toks[duckJ].x, toks[duckJ].y], a);
      defMob.at = lerp(d0, mid, a);
      wordMob.style.opacity = defMob.style.opacity = Math.max(0, 1 - 2 * a);
      if (a >= 1) scene.remove(wordMob, defMob);
      scene.requestRender();
    }, { runTime: 1.5 });
  }

  beat('turn-around', {
    learn: 'Swap the two halves and you get its *converse*, as last lesson: watch the halves trade places. The dashed ring means: not decided yet.',
    teach: 'Swap the halves: the converse.',
    ask: 'What is the converse of the duck sentence?',
    answer: 'If an animal is an aquatic bird with a flat bill and webbed feet, then it is a duck.',
  }, async (ctx) => {
    ctx.say();
    const { f, c, q } = S.flip;
    // a copy of the sentence comes down, its two halves trading places on the way
    await ctx.play(flyWords(ctx.scene, f, c, { keep: true, opacity: 0.55, runTime: 1.6 }));
    await ctx.play(FadeIn(q, { runTime: 0.6 }));
    await ctx.play(Indicate(q, { runTime: 0.8, scale: 1.4 }));
  });

  beat('flip-guess', {
    learn: 'Last lesson, a true if-then had a false converse. Must this converse be true? Tap a box below, then the arrow at right (check).',
    teach: 'Tap “Yes” or “No”: must it be true?',
    ask: 'Must the converse of a definition be true?',
    answer: 'Yes. The word and its definition are interchangeable, so either can be the hypothesis.',
  }, async (ctx) => {
    ctx.say();
    const { w, q } = S.flip;
    S.opts = w;
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'must' });
    const ok = pick === 'must';
    ctx.say(ok ? 'Yes, for a definition. The word and its definition mean exactly the same, so it works both ways. The ring fills: true.'
      : 'Usually a converse can fail, but not here: a word and its definition mean the same, so it works both ways. The ring fills: true.', 'Both ways: the converse is true.');
    await ctx.play(w.reveal('must'), q.set(true));
    S.flip.c.dim(1); // true now: the converse is no longer dimmed
    ctx.scene.render();
    await ctx.play(Indicate(q, { runTime: 0.8, scale: 1.4 }));
  });

  beat('one-circle', {
    learn: 'As circles: every duck is inside the definition’s circle, and everything inside that circle is a duck. So the two circles are one.',
    teach: 'Both ways: one circle.',
    ask: 'Why do the two circles become one?',
    answer: 'Every duck fits the definition and everything that fits it is a duck, so the two circles hold exactly the same animals.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.flip.w.hide());
    const R = ctx.narrow ? 2.6 : 2.5;
    const eu = (S.eu = euler(ctx, [{ id: 'def', label: 'aquatic bird, flat bill, webbed feet', color: K.defn, angle: 90 }, { id: 'duck', label: 'duck', color: K.word, angle: 200 }], 'nested', [0, 0], R));
    ctx.frameNow(eu.region(), { insets: { top: S.flip.top }, pad: 6 });
    await ctx.play(eu.show());
    await ctx.wait(0.5);
    await ctx.play(eu.morph('same'));
  });

  // ================================================================== how to test a definition: the idea first
  beat('test-idea', {
    learn: 'So a definition must work both ways. If someone hands you a sentence and calls it a definition, how could you check it? Think first.',
    teach: 'How could we check a definition? Pause.',
    ask: 'How could you check whether a sentence is a good definition?',
    answer: 'Turn it around: write its converse. If the converse is true too, the sentence works both ways, so it can be a definition.',
  }, async (ctx) => {
    ctx.say();
    // both sentences pulse together: the two directions every definition must have
    await ctx.play(Indicate(live([S.flip.f.mobs, S.flip.c.mobs]), { runTime: 1.0, scale: 1.06 }));
    await ctx.wait(1.5);
  });

  // the calendar for the New Year beats, drawn at a spot in the world
  function calendar(at, h, day, color) {
    const g = {};
    g.page = art(FG.ART.calendar, { at, h, w: h * 0.9 });
    g.day = Text(day, { at: [at[0], at[1] - h * 0.14], size: 17, color, z: 30 });
    g.head = Text(day === 'Jan 1' ? 'January' : 'July', { at: [at[0], at[1] + h * 0.22], size: 14, color: K.muted, z: 30 });
    return g;
  }

  // ================================================================== testing a definition by its converse
  beat('new-year', {
    learn: 'The test: check the converse. “If it is New Year’s Day, then it is January 1” turns around into a true sentence: a good definition.',
    teach: 'A good definition: true both ways.',
    ask: 'Is “If it is January 1, then it is New Year’s Day” true?',
    answer: 'Yes. The statement and its converse are both true, so it is a good definition.',
  }, async (ctx) => {
    ctx.tint(TINT.newYear);
    ctx.say();
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    await wipe(ctx, 0.7);
    const colW = n ? A.w : Math.min(A.w * 0.6, 600 * ui);
    const left = A.x0;
    const size = n ? 15 : 19;
    const mk = (sp, y) => rich(ctx, ifThen(sp.a, sp.b, sp.colors.a, sp.colors.b), [left, y], { align: 'left', width: colW, size });
    const gap = 6 * ui, lampH = 30 * ui, blockGap = (n ? 14 : 22) * ui;
    // a dry run measures the four sentences, so the block can be centered
    const hs = [NY, NY_BACK, HOL, HOL_BACK].map((sp) => hgt(mk(sp, 0)));
    const total = hs[0] + gap + hs[1] + lampH + blockGap + hs[2] + gap + hs[3] + lampH;
    let y = n ? A.y0 : A.y0 + Math.max(0, (A.y1 - A.y0 - total) / 2);
    const y00 = y;
    const rows = [];
    for (const [fw, bk, good, k] of [[NY, NY_BACK, true, 0], [HOL, HOL_BACK, false, 2]]) {
      const s1 = mk(fw, y); y += hs[k] + gap;
      const s2 = mk(bk, y);
      const lampY = y + hs[k + 1] + 15 * ui;
      const lamp = LG.truth(ctx.scene, [left + 8, lampY], good, { space: 'hud', size: 13, label: false });
      const tag = hudText(ctx, good ? 'true both ways: a good definition' : 'false: not a definition', [left + 26 * ui, lampY], { align: 'left', size: n ? 14 : 17, color: K.text });
      y = lampY + 15 * ui + blockGap;
      rows.push({ s1, s2, lamp, tag, good });
    }
    y = y00 + total;
    // the calendar: January 1 first, then (next step) a summer date
    const cal = calendar([0, 0], 3.2, 'Jan 1', K.text);
    const rightBox = [-2.4, -2.0, 2.4, 2.0];
    const calJuly = calendar([0, 0], 3.2, 'Jul 4', K.text);
    const halfW = n ? 0 : colW + 24 * ui;
    ctx.frameNow(rightBox, { insets: n ? { top: Math.ceil(y - A.y0 + 14 * ui) } : { left: Math.ceil(halfW) }, pad: 10 });
    S.ny = { rows, cal, calJuly };
    await ctx.play(rows[0].s1.show());
    await ctx.play(rows[0].s2.show());
    await ctx.play(AnimGroup([FadeIn(rows[0].lamp, { runTime: 0.5 }), Write(rows[0].tag, { runTime: 1 }), Create(cal.page, { runTime: 0.9 }), Write(cal.day, { runTime: 0.5 }), Write(cal.head, { runTime: 0.5 })]));
  });

  beat('holiday', {
    learn: 'Now “New Year’s Day is a holiday”. True, but its converse fails: July 4 is a holiday too. The empty ring means false.',
    teach: 'Not a definition: the converse fails.',
    ask: 'Why isn’t “New Year’s Day is a holiday” a definition?',
    answer: 'Its converse is false: there are other holidays, so a holiday is not always New Year’s Day.',
  }, async (ctx) => {
    ctx.say();
    const { rows, cal, calJuly } = S.ny;
    await ctx.play(rows[1].s1.show());
    await ctx.play(rows[1].s2.show());
    await ctx.play(FadeOut([cal.day, cal.head], { runTime: 0.4 }));
    await ctx.play(AnimGroup([FadeIn(rows[1].lamp, { runTime: 0.5 }), Write(rows[1].tag, { runTime: 1 }), Write(calJuly.day, { runTime: 0.5 }), Write(calJuly.head, { runTime: 0.5 })]));
  });

  // two Euler diagrams of the birthday pair: wide stage side by side, narrow stage stacked
  function birthdayPair(ctx) {
    const n = ctx.narrow, R = n ? 2.0 : 2.4;
    const cL = n ? [0, 3.1] : [-3.5, 0], cR = n ? [0, -3.1] : [3.5, 0];
    // presents is a (teal), birthday is b (gold): the first picture is "a if b" (b inside a), the second "a only if b" (a inside b)
    const a = [{ id: 'presents', label: 'presents', color: K.word }, { id: 'birthday', label: 'birthday', color: K.defn }];
    const b = [{ id: 'birthday', label: 'birthday', color: K.defn }, { id: 'presents', label: 'presents', color: K.word }];
    const e1 = euler(ctx, a, 'nested', cL, R), e2 = euler(ctx, b, 'nested', cR, R);
    const c1 = Text('the “if” sentence', { at: [cL[0], cL[1] - R * 1.2 - 0.25], size: n ? 13 : 15, color: K.muted, z: 30 });
    const c2 = Text('the “only if” sentence', { at: [cR[0], cR[1] - R * 1.2 - 0.25], size: n ? 13 : 15, color: K.muted, z: 30 });
    const region = n ? [-3.6, -6.9, 3.6, 5.5] : [-6.2, -3.9, 6.2, 3.0];
    return { e1, e2, c1, c2, region, cL, R };
  }
  const birthdayText = (ctx, y) => {
    const A = area(ctx), ui = ctx.uiScale;
    const s1 = rich(ctx, [['If ', W_], ['it’s your birthday', K.defn], [', then ', W_], ['you get presents', K.word], ['.', W_]], [A.cx, y]);
    const y2 = y + s1.h + 8 * ui;
    const s2 = rich(ctx, [['Only if ', W_], ['it’s your birthday', K.defn], [' do ', W_], ['you get presents', K.word], ['.', W_]], [A.cx, y2]);
    // the second sentence said with presents first, written later in the same spot
    const s2b = rich(ctx, [['You get presents', K.word], [' only if ', W_], ['it’s your birthday', K.defn], ['.', W_]], [A.cx, y2]);
    return { s1, s2, s2b, h: s1.h + 8 * ui + Math.max(s2.h, s2b.h) };
  };

  // ================================================================== "if" and "only if"
  beat('gift', {
    learn: 'A new if-then: “If it’s your birthday, then you get presents.” For most people, that is true.',
    teach: 'An if-then about birthdays.',
    ask: 'Is “If it’s your birthday, then you get presents” true for you?',
    answer: 'For most people, yes.',
  }, async (ctx) => {
    ctx.tint(TINT.birthday);
    ctx.say();
    const A = area(ctx);
    await wipe(ctx, 0.7);
    const w = W.options(ctx.scene, [{ id: 'same', text: 'They mean the same.' }, { id: 'different', text: 'They mean different things.' }], { size: ctx.narrow ? 15 : 17 });
    const t = birthdayText(ctx, A.y0 + 4);
    const top = Math.ceil(t.h + 14);
    const gift = art(FG.ART.box, { at: [0, 0], h: 2.2 });
    ctx.frameNow([-2, -1.6, 2, 1.6], { insets: Object.assign({ top }, w.inset()), pad: 10 });
    S.bd = { w, t, top, gift };
    await ctx.play(t.s1.show(), Create(gift, { runTime: 1.1 }));
  });

  beat('birthday', {
    learn: 'Now one with *only if*: “Only if it’s your birthday do you get presents.” Same meaning? Tap a box below, then the arrow at right (check).',
    teach: 'Tap “same” or “different” below.',
    ask: 'Do the two sentences mean the same thing?',
    answer: 'No. The first allows presents on other days; the second says presents come only on your birthday.',
  }, async (ctx) => {
    ctx.say();
    const { w, t } = S.bd;
    S.opts = w;
    await ctx.play(t.s2.show());
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'different' });
    const ok = pick === 'different';
    ctx.say(ok ? 'Different. The first allows presents on other days too. The second says: no birthday, no presents.'
      : 'They differ. The first allows presents on other days too. The second says: no birthday, no presents.', '“If” and “only if” say different things.');
    await ctx.play(w.reveal('different'));
    await ctx.play(Indicate(live([t.s1.mobs, t.s2.mobs]), { runTime: 0.9, scale: 1.06 }));
  });

  beat('if-picture', {
    learn: 'Draw the first sentence as circles: every birthday brings presents, so the birthday circle sits inside the presents circle.',
    teach: '“If”: birthday inside presents.',
    ask: 'In the first picture, which circle is inside the other?',
    answer: 'Birthday, inside presents: every birthday comes with presents, but presents can come on other days too.',
  }, async (ctx) => {
    ctx.say();
    const { w, gift, top } = S.bd;
    await ctx.play(w.hide(), FadeOut(gift, { runTime: 0.6 }));
    const d = (S.pair = birthdayPair(ctx));
    ctx.frameNow(d.region, { insets: { top }, pad: 6 });
    await ctx.play(d.e1.show());
    await ctx.play(Write(d.c1, { runTime: 0.6 }));
  });

  beat('only-if-picture', {
    learn: 'The second says presents come only on your birthday. So the presents circle sits inside the birthday circle: the other way around.',
    teach: '“Only if”: presents inside birthday.',
    ask: 'What does “only if” do to the diagram?',
    answer: '“a only if b” means a → b, so a goes inside b. “Presents only if birthday” says presents → birthday, the converse of the first sentence.',
  }, async (ctx) => {
    ctx.say();
    const d = S.pair;
    await ctx.play(d.e2.show());
    await ctx.play(Write(d.c2, { runTime: 0.6 }));
  });

  beat('holiday-gift', {
    learn: 'A gift on a holiday fits the first picture: presents, but no birthday. The second picture has no place for it.',
    teach: 'A holiday gift fits only the first picture.',
    ask: 'Which sentence does a holiday gift break?',
    answer: 'The second, which says presents come only on your birthday. The first allows presents on other days.',
  }, async (ctx) => {
    ctx.say();
    const d = S.pair;
    const tok = d.e1.token('holiday', 'presents', { label: 'holiday' });
    pinToken(tok, d.cL, d.R, [0.48, -0.1]);
    tok.set({ opacity: 0 });
    const tl = d.e1.mobs.filter((m) => m && m.content === 'holiday');
    for (const m of tl) m.set({ align: 'center', valign: 'bottom', dx: 0, dy: -12 });
    await ctx.play(FadeIn([tok, ...tl], { runTime: 0.8 }));
    await ctx.play(Indicate(tok, { runTime: 0.8, scale: 1.5 }));
  });

  beat('reword', {
    learn: 'Watch the words move: “You get presents only if it’s your birthday.” Same meaning. The presents circle sits inside birthday.',
    teach: 'Reword it: presents only if birthday.',
    ask: 'Say the second sentence with “you get presents” first.',
    answer: '“You get presents only if it’s your birthday.” Presents comes first, and its circle sits inside the birthday circle.',
  }, async (ctx) => {
    ctx.tint(TINT.reword); // only "presents" and "birthday" stay tinted, so the sentence and the circle names are two colors, not four names
    ctx.say();
    const { t } = S.bd, d = S.pair;
    // the same words move into their new order: "it's your birthday" and "you get presents" trade places, "do" drops out
    await ctx.play(flyWords(ctx.scene, t.s2, t.s2b, { keep: false, runTime: 1.6 }));
    const lab = d.e2.mobs.filter((m) => m && m.content === 'presents');
    await ctx.play(Indicate(live([t.s2b.mobs.slice(0, 3), lab]), { runTime: 0.9, scale: 1.2 }));
  });

  // ================================================================== letters, and "if and only if"
  // The sentences in letters are KaTeX rows (a teal, b gold, as everywhere: presents is a, birthday b). Row 1 holds the
  // sentence, row 2 its arrow form; both start at one left edge, so a row that is rewritten never re-centers. Each change of
  // a row moves its symbols (TransformMatchingTex): words that stay keep their place, words that go fade, new ones fade in.
  const TA = `\\textcolor{${K.word}}{a}`, TB = `\\textcolor{${K.defn}}{b}`;
  const LT = {
    only: `${TA}\\text{ only if }${TB}`, ifb: `${TA}\\text{ if }${TB}`, iff: `${TA}\\text{ if and only if }${TB}`, short: `${TA}\\text{ iff }${TB}`,
    ab: `${TA} \\to ${TB}`, ba: `${TB} \\to ${TA}`, dbl: `${TA} \\leftrightarrow ${TB}`,
    note: `${TA} \\leftrightarrow ${TB}\\text{ means }${TA} \\to ${TB}\\text{ and }${TB} \\to ${TA}`,
  };
  // the duck definition as one iff sentence (duck-iff writes it where the rows were; resolve writes it again)
  const duckIff = (ctx, at, size) => rich(ctx, [[cap(IFF.a), K.word], [' if and only if ', W_], [IFF.b, K.defn], ['.', W_]], at, { size });
  function lettersLayout(ctx) {
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    const size = n ? 22 : 28, px = size * ui;
    const wMax = W.measure('a if and only if b', { size: px }).w * 1.1; // KaTeX's letters run a little wider than the measuring font
    const x = A.cx - wMax / 2, y1 = A.y0 + 4 + px * 0.75, y2 = y1 + px * 1.6;
    const duck = duckIff(ctx, [A.cx, A.y0 + 4], n ? 16 : 20);
    const top = Math.ceil(Math.max(y2 + px * 0.75 - A.y0, duck.h + 4) + 14 * ui);
    const noteSize = n ? 15 : 18, readSize = n ? 14 : 17, lineH = readSize * ui * 1.5;
    const bottomH = Math.max(noteSize * ui * 1.6, 2 * lineH) + 6 * ui;
    return { A, x, y1, y2, size, duck, top, bottom: Math.ceil(bottomH + 8 * ui), noteSize, readSize, lineH, bottomH };
  }
  const row = (L, tex, y) => new Label(tex, { space: 'hud', at: [L.x, y], align: 'left', size: L.size, color: K.text, z: 30 });
  // the inner circle of the 'nested' layout, in units of R (LG.euler's geometry)
  const INNER = { c: [-0.28, -0.18], r: 0.48 };

  beat('letters', {
    learn: 'Now in letters, as last lesson. Circle $a$ sits inside circle $b$, just as presents sat inside birthday. We say “$a$ only if $b$”.',
    teach: 'Letters: “$a$ only if $b$”, circle $a$ inside $b$.',
    ask: 'Which circle sits inside the other in the picture of “a only if b”?',
    answer: 'Circle a sits inside circle b, as presents sits inside birthday in the “only if” picture.',
  }, async (ctx) => {
    ctx.tint(TINT.letters);
    ctx.say();
    await wipe(ctx, 0.7);
    const L = lettersLayout(ctx), n = ctx.narrow;
    const R = n ? 2.8 : 2.7;
    const eu = euler(ctx, [{ id: 'b', label: 'b', color: K.defn, angle: 90 }, { id: 'a', label: 'a', color: K.word, angle: 270 }], 'nested', [0, 0], R);
    ctx.frameNow(eu.region(), { insets: { top: L.top, bottom: L.bottom }, pad: 8 });
    const r1 = row(L, LT.only, L.y1);
    S.ab = { L, eu, R, r1, r2: null };
    ctx.scene.add(r1);
    await ctx.play(eu.show(), Write(r1, { runTime: 1.0 }));
  });

  beat('point-test', {
    learn: 'Drag the white dot around the circles and watch the two yes/no readouts below. Can you put the dot inside $a$ but outside $b$?',
    teach: 'Drag the white dot: inside $a$ but outside $b$?',
    ask: 'Can a point be inside circle a but outside circle b?',
    answer: 'No. Wherever the dot goes, inside a is inside b too: a point is inside a only if it is inside b.',
  }, async (ctx) => {
    ctx.say();
    const sc = ctx.scene, { L, eu, R } = S.ab;
    const home = [INNER.c[0] * R, INNER.c[1] * R];
    const w = (S.drag = W.dragPoint(sc, home.slice(), { bounds: [-1.38 * R, -1.1 * R, 1.38 * R, 1.1 * R], label: 'The white dot: drag it around the circles' }));
    w.mobs[2].el.setAttribute('data-drag', 'pt');
    const yn = (v) => (v ? 'yes' : 'no');
    const yA = L.A.y1 - L.bottomH + L.lineH * 0.5 + 3 * ctx.uiScale;
    const lineA = Text('', { space: 'hud', at: [L.A.cx, yA], size: L.readSize, color: K.word, z: 30 });
    const lineB = Text('', { space: 'hud', at: [L.A.cx, yA + L.lineH], size: L.readSize, color: K.defn, z: 30 });
    // where the dot is: inside a, inside b only (the ring), or outside both
    const show = (p) => {
      const u = [p[0] / R, p[1] / R];
      const inA = Math.hypot(u[0] - INNER.c[0], u[1] - INNER.c[1]) <= INNER.r, inB = Math.hypot(u[0], u[1]) <= 1;
      lineA.setContent(`inside circle a: ${yn(inA)}`);
      lineB.setContent(`inside circle b: ${yn(inB)}`);
      return inA ? 'a' : inB ? 'b' : 'out';
    };
    S.lines = [lineA, lineB];
    const seen = new Set([show(home)]);
    if (ctx.rebuilding) { sc.add(lineA, lineB); w.lock(); return; }
    await ctx.play(AnimGroup([FadeIn(lineA, { runTime: 0.6 }), FadeIn(lineB, { runTime: 0.6 }), Indicate(w.mobs[1], { scale: 1.6, runTime: 0.8 })]));
    let told = false;
    w.on((v) => {
      seen.add(show(v));
      if (!told && seen.size >= 3) {
        told = true;
        try { ctx.say('Never. Inside circle $a$ is always inside $b$, wherever the dot goes. That is just what “only if” says.', 'Inside $a$ is always inside $b$.'); } catch (e) { /* the beat changed */ }
      }
      sc.requestRender();
      ctx.poke();
    });
    await ctx.explore({ done: () => seen.size >= 3 });
    w.lock();
    // one press does it all: leaving the explore moves straight on to the next beat
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  });

  beat('only-arrow', {
    learn: '“Only if” points one way: if a point is in $a$, then it is in $b$. As last lesson’s arrow, $a \\to b$. Watch “only if” become the arrow.',
    teach: '“$a$ only if $b$” is $a \\to b$.',
    ask: 'What does “a only if b” mean, as an if-then?',
    answer: 'If a, then b: a → b. The “only if” points from a to b.',
  }, async (ctx) => {
    ctx.say();
    const { L, r1 } = S.ab;
    await ctx.play(FadeOut(live([S.drag && S.drag.mobs, S.lines]), { runTime: 0.5 }));
    // a copy of row 1 moves down and turns into the arrow: a and b keep their order, "only if" gives way to →
    const copy = row(L, LT.only, L.y1), r2 = row(L, LT.ab, L.y2);
    ctx.scene.add(copy);
    S.ab.r2 = r2;
    await ctx.play(TransformMatchingTex(copy, r2, { runTime: 1.3 }));
    await ctx.play(Indicate(r2, { runTime: 0.8, scale: 1.15 }));
  });

  beat('a-if-b', {
    learn: 'Drop “only”: “$a$ if $b$”. The “if” goes with $b$: if a point is in $b$, it is in $a$. So $b$ sits inside $a$, like birthday in presents.',
    teach: 'Drop “only”: “$a$ if $b$”, circle $b$ inside $a$.',
    ask: 'In the picture of “a if b”, which circle is inside the other?',
    answer: 'Circle b is inside circle a: a point is inside a if it is inside b, as birthday sits inside presents in the “if” picture.',
  }, async (ctx) => {
    ctx.say();
    const { L, r1, r2, eu } = S.ab;
    const r1b = row(L, LT.ifb, L.y1);
    S.ab.r1 = r1b;
    await ctx.play(FadeOut(r2, { runTime: 0.4 }));
    await ctx.play(TransformMatchingTex(r1, r1b, { runTime: 1.2 }), eu.morph({ a: { c: [0, 0], r: 1 }, b: { c: INNER.c.slice(), r: INNER.r } }));
    await ctx.play(Indicate(eu.circle('b'), { runTime: 0.8, scale: 1.08 }));
  });

  beat('if-arrow', {
    learn: 'So “$a$ if $b$” is “if $b$, then $a$”: as an arrow, $b \\to a$, the converse of $a \\to b$. Watch the letters trade places.',
    teach: '“$a$ if $b$” is $b \\to a$: the letters swap.',
    ask: 'What does “a if b” mean, as an if-then?',
    answer: 'If b, then a: b → a, the converse of a → b. Like “you get presents if it’s your birthday”.',
  }, async (ctx) => {
    ctx.say();
    const { L } = S.ab;
    const copy = row(L, LT.ifb, L.y1), r2 = row(L, LT.ba, L.y2);
    ctx.scene.add(copy);
    S.ab.r2 = r2;
    await ctx.play(TransformMatchingTex(copy, r2, { runTime: 1.4 }));
    await ctx.play(Indicate(r2, { runTime: 0.8, scale: 1.15 }));
  });

  beat('iff', {
    learn: 'If $a \\to b$ and $b \\to a$ both hold, each circle is inside the other, so they are one circle. We say “$a$ *if and only if* $b$”.',
    teach: 'Both at once: “$a$ if and only if $b$”.',
    ask: 'When can we say “a if and only if b”?',
    answer: 'When a → b and b → a are both true: the two circles are one.',
  }, async (ctx) => {
    ctx.say();
    const { L, r1, eu } = S.ab;
    const r1c = row(L, LT.iff, L.y1);
    S.ab.r1 = r1c;
    await ctx.play(eu.morph('same'));
    // "and only if" slides in after the first "if", and b moves along to make room
    await ctx.play(TransformMatchingTex(r1, r1c, { runTime: 1.3, key: [[null, '\\text{and only if}']] }));
    await ctx.play(Indicate(r1c, { runTime: 0.8, scale: 1.08 }));
  });

  beat('iff-short', {
    learn: 'A short form: the four words “if and only if” fold into one, *iff*. So “$a$ iff $b$” is read “$a$ if and only if $b$”.',
    teach: 'Short form: “$a$ iff $b$”.',
    ask: 'What does “iff” stand for?',
    answer: '“If and only if.”',
  }, async (ctx) => {
    ctx.say();
    const { L, r1 } = S.ab;
    const r1d = row(L, LT.short, L.y1);
    S.ab.r1 = r1d;
    await ctx.play(TransformMatchingTex(r1, r1d, { runTime: 1.3 }));
    await ctx.play(Indicate(r1d, { runTime: 0.8, scale: 1.12 }));
  });

  beat('double-arrow', {
    learn: 'As an arrow: $a \\leftrightarrow b$, with a head at each end, because it points both ways at once. The note below says what it means.',
    teach: 'The double arrow: $a \\leftrightarrow b$.',
    ask: 'What does a ↔ b mean?',
    answer: 'Both a → b and b → a.',
  }, async (ctx) => {
    ctx.say();
    const { L, r2 } = S.ab;
    const r2b = row(L, LT.dbl, L.y2);
    const note = new Label(LT.note, { space: 'hud', at: [L.A.cx, L.A.y1 - L.bottomH / 2], size: L.noteSize, color: K.muted, z: 30 });
    S.ab.r2 = r2b; S.ab.note = note;
    await ctx.play(TransformMatchingTex(r2, r2b, { runTime: 1.3 }));
    ctx.scene.add(note);
    await ctx.play(Write(note, { runTime: 1.0 }));
  });

  beat('duck-iff', {
    learn: 'A definition’s converse is always true, so definitions are written with “if and only if”. Here is the duck’s, written out.',
    teach: 'A definition, written with iff.',
    ask: 'Why are definitions written as iff statements?',
    answer: 'Because a definition and its converse are always both true, so it holds in both directions.',
  }, async (ctx) => {
    ctx.tint(TINT.duck);
    ctx.say();
    const { L, r1, r2 } = S.ab;
    await ctx.play(FadeOut([r1, r2], { runTime: 0.5 }));
    await ctx.play(L.duck.show());
  });

  // ================================================================== the goose
  // the duck circle, one circle for the word and its definition, in the world
  function duckCircle(ctx, c, R) {
    return euler(ctx, [{ id: 'def', label: 'aquatic bird, flat bill, webbed feet', color: K.defn, angle: 90 }, { id: 'duck', label: 'duck', color: K.word, angle: 270 }], 'same', c, R);
  }

  beat('goose', {
    learn: 'Here is a goose, beside our duck circle. Is it an aquatic bird? Yes. Does it have a flat bill? Yes. Webbed feet? Yes.',
    teach: 'A goose, checked against the definition.',
    ask: 'Does a goose fit our definition of a duck?',
    answer: 'Yes: a goose is an aquatic bird with a flat bill and webbed feet.',
  }, async (ctx) => {
    ctx.tint(TINT.goose);
    ctx.say();
    const n = ctx.narrow;
    await wipe(ctx, 0.7);
    const R = n ? 2.45 : 2.2;
    const cc = n ? [0, 3.1] : [-3.6, 0.2], gooseAt = n ? [2.9, -2.3] : [6.4, -0.3], gh = n ? 1.9 : 2.0;
    // where the goose lands in the circle (confess): on a phone the circle is bigger and the goose sits higher, so its name clears the line
    const land = n ? [cc[0] + 0.8, cc[1] + 0.25] : [cc[0] + 0.95, cc[1] - 0.1];
    const eu = duckCircle(ctx, cc, R);
    const duckArt = art(FG.ART.duck, { at: [cc[0] - (n ? 1.05 : 0.95), cc[1] - 0.1], h: n ? 1.5 : 1.7 }); // the duck sits in its circle first, so the two birds can be compared
    const goose = art(FG.ART.goose, { at: gooseAt, h: gh, flip: false });
    const name = Text('goose', { at: [gooseAt[0], gooseAt[1] - gh * 0.5 - 0.4], size: n ? 14 : 16, color: K.text, z: 30 });
    const box = n ? [-4.6, -4.8, 4.6, 6.5] : [-7.4, -2.6, 9.0, 3.0];
    ctx.frameNow(box, { pad: 6 });
    const ws = [['aquatic bird', 1.5], ['flat bill', 0.75], ['webbed feet', 0]];
    const wx = n ? -3.9 : 0.8, wy = n ? -2.6 : 0.2; // on a phone the words sit well under the circle's "duck" label
    // each "yes" stands a gap to the right of the longest word, measured at the size it is drawn (teaching mode makes text bigger)
    const size = n ? 15 : 18, cam = ctx.scene.cam;
    const longest = Math.max(...ws.map(([s]) => W.measure(s, { size: size * ctx.uiScale }).w));
    const yesX = wx + (longest + 14 * ctx.uiScale) / cam.s;
    const words = ws.map(([s, dy]) => Text(s, { at: [wx, wy + dy], size, color: K.text, align: 'left', z: 30 }));
    const yes = ws.map(([s, dy]) => Text('yes', { at: [yesX, wy + dy], size, color: K.text, align: 'left', z: 30 }));
    S.goose = { goose, name, words, yes, land, gooseAt };
    await ctx.play(eu.show());
    await ctx.play(Create(duckArt, { runTime: 1 }));
    await ctx.play(AnimGroup([Create(goose, { runTime: 1.2 }), Write(name, { runTime: 0.6 })]));
    await ctx.play(LaggedStart(live(words.map((w, i) => [Write(w, { runTime: 0.6 }), Write(yes[i], { runTime: 0.4 })])), { lagRatio: 0.45 }));
  });

  beat('confess', {
    learn: 'I have to confess: by my definition a goose counts as a duck. For real birds its converse fails, so my definition is too loose.',
    teach: 'A goose fits: too loose a definition.',
    ask: 'Which sentence does the goose break: the definition or its converse?',
    answer: 'The converse. “If an animal is an aquatic bird with a flat bill and webbed feet, then it is a duck” fails for a goose, so the definition is too loose for real birds.',
  }, async (ctx) => {
    ctx.say();
    const { goose, name, words, yes, land, gooseAt } = S.goose;
    const dx = land[0] - gooseAt[0], dy = land[1] - gooseAt[1];
    await ctx.play(FadeOut([...words, ...yes], { runTime: 0.5 }), E.Shift(goose, [dx, dy], { runTime: 1.8 }), E.Shift(name, [dx, dy], { runTime: 1.8 }));
  });

  beat('exactly', {
    learn: 'In geometry a word means its definition, no more, no less, so a loose one lets in a goose. Test a definition before you use it.',
    teach: 'A word means its definition: test it first.',
    ask: 'What does the goose teach us about writing definitions?',
    answer: 'A word means exactly its definition, so a loose definition lets in things it should not. Test it by its converse before using it.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(live([S.goose.goose, S.goose.name]), { runTime: 0.9, scale: 1.1 }));
    await ctx.wait(0.8);
  });

  // ================================================================== your turn: the lodge
  beat('lodge', {
    learn: 'A *lodge* is a club. The Chocolate Moose Lodge has one rule about who can join. It is written at the top.',
    teach: 'The lodge and its joining rule.',
    ask: 'What does the lodge rule say?',
    answer: 'Someone becomes a member only if they are crazy about chocolate.',
  }, async (ctx) => {
    ctx.tint(TINT.lodge);
    ctx.say();
    const A = area(ctx), n = ctx.narrow;
    await wipe(ctx, 0.7);
    const w = W.options(ctx.scene, [{ id: 'must', text: 'They must let him in.' }, { id: 'may-refuse', text: 'They may say no.' }], { size: n ? 15 : 17, markWrong: true });
    const plaque = rich(ctx, [['Someone becomes ', W_], ['a member', K.word], [' only if they are ', W_], ['crazy about chocolate', K.defn], ['.', W_]], [A.cx, A.y0 + 4], { size: n ? 15 : 18 });
    const top = Math.ceil(hgt(plaque) + 18);
    ctx.frameNow([-4.4, -0.8, 4.4, 6.1], { insets: Object.assign({ top }, w.inset()), pad: 8 });
    // the sign is wider than the door: on a narrow stage the door, moose and sign move right until the sign keeps 44 px from the edge
    // (clear of the Back zone)
    const SIGN = 'Lodge of the Chocolate Moose', ssz = n ? 13 : 15, cam = ctx.scene.cam;
    const signLeft = (x) => cam.toScreen([x, 5.7])[0] - W.measure(SIGN, { size: ssz * ctx.uiScale }).w / 2;
    const lx = -2.4 + Math.max(0, (44 - signLeft(-2.4)) / cam.s);
    const door = art(FG.ART.door, { at: [lx, 1.8], h: 3.6, w: 2.6 });
    const moose = art(FG.ART.moose, { at: [lx, 4.4], h: 1.9 });
    const sign = Text(SIGN, { at: [lx, 5.7], size: ssz, color: K.muted, z: 30 });
    S.lodge = { w, top, door, moose, sign };
    await ctx.play(LaggedStart([Create(door, { runTime: 0.9 }), Create(moose, { runTime: 0.9 }), Write(sign, { runTime: 0.8 })], { lagRatio: 0.3 }));
    await ctx.play(plaque.show());
  });

  beat('your-turn', {
    learn: 'Your turn. Kermit is crazy about chocolate. Must the lodge let him in? Tap a box below, then the arrow at right (check).',
    teach: 'Your turn: tap “must” or “may say no”.',
    ask: 'Must the lodge accept Kermit?',
    answer: 'No. The lodge rule says member → crazy about chocolate. Kermit meets the conclusion, not the hypothesis; “must admit him” reads the rule backwards.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow;
    const { w, top, door, moose, sign } = S.lodge;
    S.opts = w;
    const kermit = art(FG.ART.holder, { at: [2.4, 1.5], h: 3.0 });
    const bar = art(FG.ART.bar, { at: [3.05, 3.15], h: 0.95, w: 0.55 });
    const kname = Text('Kermit', { at: [2.4, -0.4], size: n ? 14 : 16, color: K.text, z: 30 });
    await ctx.play(LaggedStart([Create(kermit, { runTime: 0.9 }), Create(bar, { runTime: 0.5 }), Write(kname, { runTime: 0.5 })], { lagRatio: 0.3 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'may-refuse' });
    const ok = pick === 'may-refuse';
    ctx.say(ok ? 'Right. “Only if” puts members inside chocolate lovers. Kermit loves chocolate, but that alone doesn’t make him a member.'
      : 'Tempting, but “only if” is one-way: every member loves chocolate, not every chocolate lover is a member. They may say no.', 'Members sit inside chocolate lovers.');
    await ctx.play(w.reveal('may-refuse'));
    await ctx.play(FadeOut(live([door, moose, sign, kermit, bar, kname]), { runTime: 0.6 }));
    const R = n ? 2.5 : 2.6;
    const eu = euler(ctx, [{ id: 'choc', label: 'crazy about chocolate', color: K.defn, angle: n ? 90 : 130 }, { id: 'member', label: 'member', color: K.word, angle: 90 }], 'nested', [0, 0], R);
    ctx.frameNow(eu.region(), { insets: Object.assign({ top }, w.inset()), pad: 6 });
    await ctx.play(eu.show());
    const tok = eu.token('kermit', 'choc', { label: 'Kermit' });
    pinToken(tok, [0, 0], R, [0.5, -0.15]);
    tok.set({ opacity: 0 });
    const kl = eu.mobs.filter((m) => m && m.content === 'Kermit');
    for (const m of kl) m.set({ align: 'center', valign: 'top', dx: 0, dy: 12 });
    await ctx.play(FadeIn([tok, ...kl], { runTime: 0.8 }));
    const maybe = eu.ghost('maybe', ['member'], { label: 'member?' });
    for (const m of eu.mobs.filter((m) => m && m.content === 'member?')) m.set({ align: 'center', valign: 'top', dx: 0, dy: 10 });
    await ctx.play(maybe);
  });

  // ================================================================== back to "Duck!", and what to keep
  beat('resolve', {
    learn: 'Back to “Duck!”: one word, two meanings, two reactions. Geometry won’t allow that. Each word gets one meaning, written as an iff.',
    teach: 'The two meanings, labeled.',
    ask: 'Why does geometry write definitions as iff statements?',
    answer: 'The word and its definition must be interchangeable, so a proof can use either direction.',
  }, async (ctx) => {
    ctx.tint(TINT.resolve);
    ctx.say();
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    await wipe(ctx, 0.7);
    const g = friends(n);
    const card = duckIff(ctx, [A.cx, A.y0 + 4], n ? 15 : 18);
    const top = Math.ceil(hgt(card) + 56 * ui);
    const base = live([g.ground, g.left, g.right, g.crouch]);
    ctx.frameNow(FRIENDS(n), { insets: { top }, pad: 8 });
    if (n) { // a tall phone: keep the scene close under the card instead of centered in the free space
      const box = FRIENDS(n), s0 = ctx.scene.cam.s, free = ctx.size.h - ctx.insets.top - ctx.insets.bottom - top - 16;
      const extra = Math.max(0, free / s0 - (box[3] - box[1]));
      ctx.frameNow([box[0], box[1] - extra, box[2], box[3]], { insets: { top }, pad: 8 });
    }
    const tw = (n ? 112 : 150) * ui;
    const NOUN_AT = [g.xs[2], 5.6];
    const verb = Text('duck (verb): get\u00a0down', { at: [g.xs[1], 4.3], size: n ? 14 : 16, width: tw, color: K.text, z: 30 });
    const noun = Text('duck (noun): a bird', { at: NOUN_AT, size: n ? 14 : 16, width: tw, color: K.word, z: 30 });
    await ctx.play(LaggedStart([Create(g.ground, { runTime: 0.4 }), Create(g.left, { runTime: 0.6 }), Create(g.crouch, { runTime: 0.6 }), Create(g.right, { runTime: 0.6 })], { lagRatio: 0.2 }));
    await ctx.play(Write(verb, { runTime: 0.9 }), Write(noun, { runTime: 0.9 }));
    const p = ctx.scene.cam.toScreen(NOUN_AT), xs = card.tokens.map((t) => t.x), q = [Math.max(Math.min(...xs) + 10, Math.min(Math.max(...xs) - 10, p[0])), A.y0 + 4 + hgt(card) + 6];
    const link = arrow([p[0], p[1] - 24 * ui], q, { ui, color: K.word });
    await ctx.play(card.show(), Create(link, { runTime: 0.9 }));
    S.base = base;
  });

  // numbered rows of colored sentences, centered in the free area
  async function keepList(ctx, items) {
    const A = area(ctx), ui = ctx.uiScale, n = ctx.narrow;
    const size = n ? 15 : 19, indent = (n ? 24 : 36) * ui;
    const full = n ? A.w - 4 : Math.min(A.w, 780 * ui);
    const left = n ? A.x0 + 2 : A.cx - full / 2, width = full - indent;
    const gap = (n ? 12 : 14) * ui;
    const hs = items.map((p) => rich(ctx, p, [0, 0], { align: 'left', width, size }).h);
    const total = hs.reduce((a, b) => a + b, 0) + gap * (items.length - 1);
    let y = Math.max(A.y0 + 4, (A.y0 + A.y1) / 2 - total / 2);
    const rows = items.map((p, k) => {
      const r = rich(ctx, p, [left + indent, y], { align: 'left', width, size });
      const num = Text(String(k + 1), { space: 'hud', at: [left, y + size * ui * 0.75], align: 'left', size: size + 2, color: K.muted, z: 30 });
      y += hs[k] + gap;
      return { r, num };
    });
    await ctx.play(LaggedStart(rows.map((x) => AnimGroup([FadeIn(x.num, { runTime: 0.5 }), x.r.show()])), { lagRatio: 0.7 }));
    return rows;
  }

  beat('takeaway', {
    learn: 'What to keep from this lesson: what a definition is, how to test one, and what “only if”, “if” and “iff” mean.',
    teach: 'What to keep from this lesson.',
    ask: 'How do you test whether a statement is a good definition?',
    answer: 'Check its converse. A definition works both ways, so its converse must be true too.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.8);
    const a = ['a', K.word], b = ['b', K.defn];
    // an arrow statement never breaks across lines: the arrow and its spaces are one no-break piece glued between the letters
    const to = ['\u00a0→\u00a0', W_], both = ['\u00a0↔\u00a0', W_];
    await keepList(ctx, [
      [['In geometry a ', W_], ['word', K.word], [' and its ', W_], ['definition', K.defn], [' mean exactly the same thing.', W_]],
      [['So a definition works both ways: its converse is true too. If the converse can be false, it is not a definition.', W_]],
      [['“', W_], a, [' only if ', W_], b, ['” means ', W_], a, to, b, ['. “', W_], a, [' if ', W_], b, ['” means ', W_], b, to, a, ['.', W_]],
      [['Both at once: “', W_], a, [' if and only if ', W_], b, ['”, or “', W_], a, [' iff ', W_], b, ['”, or ', W_], a, both, b, ['. Definitions are written this way.', W_]],
    ]);
  });

  // ================================================================== the next lesson
  beat('teaser', {
    learn: 'Next: a trial. The *culprit*, whoever did the crime, is color-blind. Mr. Black is color-blind too. Does that prove he did it?',
    teach: 'Next: Valid and Invalid Deductions.',
    ask: 'Does it follow that a color-blind suspect is the culprit?',
    answer: 'No. The next lesson shows which deductions hold and which only seem to.',
  }, async (ctx) => {
    ctx.say();
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    await wipe(ctx, 0.7);
    const size = n ? 17 : 22;
    const board = stack(ctx, [{ s: 'The culprit is color-blind.', size, width: Math.min(A.w - 24, 520 * ui) }], A.y0 + 10, 'top');
    const bw = Math.min(A.w, (n ? A.w : 440 * ui)), bx = A.cx - bw / 2;
    const frame = W.rectMob([bx, board.top - 8, bw, board.h + 16], { z: 50, stroke: K.text });
    const by = n ? 1.3 : 0.9, jy = n ? 2.4 : 2.0;
    const bench = [FG.line([-2.4, by], [2.4, by], { width: 2.5 }), FG.line([-2.4, by], [-2.4, by - 1.3], { width: 2.5 }), FG.line([2.4, by], [2.4, by - 1.3], { width: 2.5 }), FG.line([-2.4, by - 1.3], [2.4, by - 1.3], { width: 2.5 })];
    const judge = art(FG.ART.bust, { at: [0, jy + 0.4], h: 2.2 });
    const gavel = art(FG.ART.gavel, { at: [1.5, by + 0.6], h: 0.8, stroke: K.muted });
    const cx = n ? 1.6 : 4.6, cyy = n ? -2.2 : 0;
    const card = (x, name) => ({
      frame: [FG.rect(x - 1.4, cyy - 1.6, x + 1.4, cyy + 1.8, { stroke: K.text, width: 2, z: 5 })],
      bust: art(FG.ART.bust, { at: [x, cyy + 0.5], h: 2.2 }),
      name: Text(name, { at: [x, cyy - 1.1], size: n ? 14 : 16, color: K.text, z: 30 }),
    });
    const c1 = card(-cx, 'Mr. Black'), c2 = card(cx, 'Miss White');
    ctx.frameNow(n ? [-3.2, -4.0, 3.2, jy + 1.8] : [-(cx + 1.8), -2.0, cx + 1.8, 3.3], { insets: { top: Math.ceil(board.h + 36) }, pad: 8 });
    await ctx.play(Create(frame, { runTime: 0.6 }), Write(board.mobs[0], { runTime: 1.4 }));
    await ctx.play(LaggedStart([Create(bench, { runTime: 0.9 }), Create(judge, { runTime: 0.9 }), Create(gavel, { runTime: 0.5 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Create(c1.frame, { runTime: 0.6 }), Create(c1.bust, { runTime: 0.7 }), Write(c1.name, { runTime: 0.5 }), Create(c2.frame, { runTime: 0.6 }), Create(c2.bust, { runTime: 0.7 }), Write(c2.name, { runTime: 0.5 })], { lagRatio: 0.25 }));
  });

  // ---------------------------------------------------------------- caption colors, picture by picture
  // Each list is added (ctx.tint) by the beat that first draws its words in color, and takes away the words of the picture
  // before it, so a word is tinted only while its colored twin is on screen. Letters a and b are tinted inside formulas
  // only: a plain-word "a" is the article.
  const off = (list) => list.map(([p]) => [p, null]);
  const T = {
    duck: [['duck', K.word, 'text']],
    defn: [['its definition', K.defn, 'text'], ['definition’s circle', K.defn, 'text']],
    newYear: [['New Year’s Day', K.word, 'text'], ['January 1', K.defn, 'text'], ['a holiday', K.defn, 'text']],
    birthday: [['you get presents', K.word, 'text'], ['You get presents', K.word, 'text'], ['presents', K.word, 'text'], ['it’s your birthday', K.defn, 'text'], ['birthday', K.defn, 'text']],
    letters: [['a', K.word, 'tex'], ['b', K.defn, 'tex']],
    lodge: [['a member', K.word, 'text'], ['member', K.word, 'text'], ['members', K.word, 'text'], ['Members', K.word, 'text'], ['crazy about chocolate', K.defn, 'text'],
      ['chocolate lovers', K.defn, 'text'], ['chocolate lover', K.defn, 'text']],
  };
  const TINT = {
    duck: T.duck,
    defn: T.defn,
    newYear: [...off(T.duck), ...off(T.defn), ...T.newYear],
    birthday: [...off(T.newYear), ...T.birthday],
    reword: off(T.birthday.filter(([p]) => p !== 'presents' && p !== 'birthday')),
    letters: [...off(T.birthday), ...T.letters],
    goose: [...off(T.letters), ...T.duck],
    lodge: [...off(T.duck), ...T.lodge],
    resolve: off(T.lodge),
  };

  root.LESSON = { title: 'Definitions', beats };
})(window);
