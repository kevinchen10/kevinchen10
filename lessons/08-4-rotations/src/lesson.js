// "Rotations": the opening quote, then the beats, written for someone meeting the topic for the first time: every figure is
// on screen before it is named or asked about, one idea per beat, and a reason after each reveal.
// Every beat carries its own guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later
// beats reuse; the first real beat (tortoises) resets it, so replaying the beats up to any step rebuilds the same picture.
// Colors (figures.js): the first mirror ℓ₁ lavender, the second ℓ₂ violet; the first image (△DEF, the first tortoise copy)
// gold; the second image (△GHI, the second tortoise copy) and the turn arcs pink; the angle x between the mirrors teal;
// tracings, helper lines and circles gray. The learner's guess is yellow and the truth blue; green and red only mean right
// and wrong. Captions take the colors of what they name (tint), never more than three tinted symbols in a caption.
(function (root) {
  const { Label, Text, PathMob, Dot, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Anim, Wait, ShowPassingFlash } = E;
  const FIG = root.FIG, K = FIG.K;
  const { TORT, TRI, YT, TEASE } = FIG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const live = (m) => m && m.scene;
  const flat = (ms) => [ms].flat(Infinity).filter(live);
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    ctx.scene.clear();
    reset();
  }
  const fadeAll = (ms, runTime = 0.5) => { const l = [...new Set(flat(ms))]; return l.length ? FadeOut(l, { runTime }) : Wait(0); };
  // everything on stage except the listed mobs (for widgets that do not list all their parts)
  const others = (ctx, keep) => { const k = new Set(flat(keep)); return ctx.scene.mobs.filter((m) => !k.has(m)); };
  const pad = (ctx) => (ctx.narrow ? 10 : 20);
  const frameNow = (ctx, region, i) => { S.view = region; return ctx.frameNow(region, { insets: i || {}, pad: pad(ctx) }); };
  const frame = (ctx, region, i, runTime = 0.8) => { S.view = region; return ctx.frame(region, { insets: i || {}, pad: pad(ctx), runTime }); };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  // a mirror stays inside its figure's box and inside the visible stage
  const within = (ctx, box) => () => {
    const v = CH8.viewBox(ctx.scene, 6 * (ctx.uiScale || 1)), f = S.view || box;
    return [Math.max(box[0], v[0], f[0]), Math.max(box[1], v[1], f[1]), Math.min(box[2], v[2], f[2]), Math.min(box[3], v[3], f[3])];
  };
  const pt = (x) => (typeof x === 'function' ? x() : x);
  const nm = (ctx) => (ctx.narrow ? 15 : 19);
  const small = (ctx) => (ctx.narrow ? 12 : 15);
  const seg = (p, q, o = {}) => {
    const m = new PathMob([pt(p), pt(q)], Object.assign({ stroke: K.white, width: 2, z: 7, cap: 'round' }, o));
    if (typeof p === 'function' || typeof q === 'function') m.addUpdater((mm) => { mm.pts = [pt(p), pt(q)]; });
    return m;
  };
  const label = (ctx, s, at, color = K.white, o = {}) => new Label(s, Object.assign({ at, size: o.size || nm(ctx), color, z: 16 }, o));
  const words = (ctx, s, at, color = K.muted, o = {}) => Text(s, Object.assign({ at, size: o.size || small(ctx), color, z: 16 }, o));
  const say = (ctx, learn, teach) => { try { ctx.say(learn, teach); } catch (e) { /* the beat changed */ } };
  // leave an explore: once Continue resolves it, move straight on to the next beat
  async function leave(ctx) {
    await ctx.wait(0.01);
    if (root.player && ctx.index + 1 < root.LESSON.beats.length) root.player.goTo(ctx.index + 1);
  }
  // a few words in the hud, left-aligned at the top left of the free stage (row k)
  const tagAt = (ctx, k = 0) => [ctx.insets.left + (ctx.narrow ? 16 : 14) * ctx.uiScale, ctx.insets.top + (16 + 22 * k) * ctx.uiScale];
  const tagIns = (ctx, rows = 1) => ({ top: Math.ceil((10 + 22 * rows) * ctx.uiScale) });
  const tag = (ctx, s, color = K.muted, k = 0) => Text(s, { space: 'hud', at: tagAt(ctx, k), align: 'left', size: ctx.narrow ? 14 : 16, color, z: 30 });
  // a tween of numbers kept in obj (named numbers or points)
  const tween = (obj, to, runTime = 1) => {
    let from = null;
    const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => v + (b[i] - v) * t) : a + (b - a) * t);
    return new Anim({ runTime }, {
      begin: () => { from = Object.fromEntries(Object.keys(to).map((k) => [k, Array.isArray(obj[k]) ? obj[k].slice() : obj[k]])); },
      update: (a) => { for (const k of Object.keys(to)) obj[k] = mix(from[k], to[k], a); },
      finish: () => { for (const k of Object.keys(to)) obj[k] = Array.isArray(to[k]) ? to[k].slice() : to[k]; },
    });
  };
  // a point drawn as a white dot with its white name, heading nameDeg from it
  const point = (ctx, p, name, nameDeg = 225, o = {}) => {
    const dot = new Dot(pt(p), { r: o.r || 4.5, style: { fill: o.color || K.white, stroke: 'none' }, z: o.z || 20 });
    if (typeof p === 'function') dot.addUpdater((m) => { m.p = pt(p); });
    const off = (o.gap || 15) * ctx.uiScale, a = nameDeg * Math.PI / 180;
    const lab = name ? label(ctx, name, p, K.white, { dx: Math.cos(a) * off, dy: -Math.sin(a) * off, z: 21 }) : null;
    return { dot, lab, mobs: [dot, ...(lab ? [lab] : [])], show: (rt = 0.5) => AnimGroup([FadeIn(dot, { runTime: rt }), ...(lab ? [Write(lab, { runTime: rt })] : [])]) };
  };
  // an angle mark at P (AN.arc), live
  const arcAt = (ctx, v, p, q, o = {}) => AN.arc(ctx.scene, v, p, q, Object.assign({ dir: 'ccw', width: 2.5, z: 12, size: ctx.narrow ? 15 : 17, label: '' }, o));
  const deg = (m) => `${Math.round(m)}^{\\circ}`;
  // an AN.arc owns its wedge and label: they are scene mobs of their own
  const arcMobs = (a) => (a ? [a, a.parts.wedge, a.parts.label] : []);

  // ---------------------------------------------------------------- caption colors
  // The local tints in force are exactly those of the last call (the lesson's own list always stays).
  let TINTED = new Set();
  function tints(ctx, list) {
    const keep = new Set(list.map(([p]) => p));
    const rm = [...TINTED].filter((p) => !keep.has(p)).map((p) => [p, null]);
    TINTED = keep;
    ctx.tint([...rm, ...list]);
  }

  // ================================================================== the tortoises
  const P0 = TORT.P;
  const tortBox = (ctx) => (ctx.narrow ? TORT.boxNarrow : TORT.box);
  const tortWidth = (ctx) => (ctx.narrow ? 1.7 : 2);
  function tortoises(ctx) {
    const top = CH8.figure(ctx.scene, FIG.tortoiseSpec('top'), { width: tortWidth(ctx), z: 4 });
    const bottom = CH8.figure(ctx.scene, FIG.tortoiseSpec('bottom', true), { width: tortWidth(ctx), z: 4 });
    return { top, bottom };
  }
  // paths of a tortoise figure: 8 is the head, 9 to 12 the legs
  const HEAD = 8, LEGS = [9, 10, 11, 12];
  const parts = (f, ks) => ks.map((k) => f.paths[k]);
  const tracingOf = (ctx, f, id, o = {}) => f.copy(Object.assign({ id, look: 'tracing', names: false, z: 6 }, o));
  // the pin P: a white dot and its name (down-left of P, clear of crossing mirrors; at TORT.pinNameDeg while the partner
  // segments and the turning ray are shown)
  const pinP = (ctx, nameDeg = 225, gap) => point(ctx, P0, 'P', nameDeg, { r: 5, gap });
  // move P's name to another heading: the old name fades as the new one writes
  function moveName(ctx, nameDeg) {
    const np = pinP(ctx, nameDeg), old = S.P.lab;
    S.P = { dot: S.P.dot, lab: np.lab, mobs: [S.P.dot, np.lab], show: np.show };
    return AnimGroup([FadeOut(old, { runTime: 0.4 }), Write(np.lab, { runTime: 0.5 })]);
  }

  beat('tortoises', {
    learn: 'Two drawings of a tortoise: one right side up, one upside down. Every point of the top tortoise has a partner point in the bottom one.',
    teach: 'Two tortoises, one upside down.',
    ask: 'What do you notice about the two tortoises?',
    answer: 'They are the same tortoise, one right side up and one upside down; each point of one has a partner in the other.',
  }, async (ctx) => {
    reset();
    TINTED = new Set();
    ctx.say();
    frameNow(ctx, tortBox(ctx));
    const t = (S.tt = tortoises(ctx));
    await ctx.play(t.top.show({ runTime: 1.4, lag: 0.06 }));
    await ctx.play(t.bottom.show({ runTime: 1.4, lag: 0.06 }));
    // the partners: the two eyes, the two heads
    await ctx.play(Indicate([...t.top.dots, ...t.bottom.dots], { scale: 2, runTime: 0.9 }));
  });

  // ================================================================== which-move: fold, slide or turn?
  const WM_SAY = {
    turn: 'Yes. Folded over the horizontal line, it still faces right; slid, it stays right side up. Only a turn makes it upside down and facing left.',
    fold: 'Folded over the horizontal line between them, it turns upside down but still faces right; the bottom one faces left. Only a turn fits.',
    slide: 'A slide keeps it right side up. Only a turn makes it fit: upside down and facing left.',
  };
  beat('which-move', {
    learn: 'A fold over a line, a slide, or a turn: which move could carry the top tortoise onto the bottom one? Tap a box below.',
    teach: 'Tap the box with the move that fits.',
    ask: 'Which move could carry the top tortoise onto the bottom one: a fold over a line, a slide, or a turn?',
    answer: 'A turn. A fold over a horizontal line turns it upside down but leaves it facing right; a slide keeps it right side up. Only a half-turn makes it upside down and facing left.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tt;
    const w = (S.opts = options(ctx, [{ id: 'fold', text: 'A fold over a line' }, { id: 'slide', text: 'A slide' }, { id: 'turn', text: 'A turn' }]));
    await ctx.play(frame(ctx, tortBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'turn' });
    say(ctx, WM_SAY[g] || WM_SAY.turn, 'It takes a turn.');
    await ctx.play(w.reveal('turn'));
    // a tracing tries each move: folded over the line between them, slid down, turned in place and then slid down
    const tryIt = async (id, T, bad) => {
      const c = tracingOf(ctx, t.top, id);
      await ctx.play(c.show({ runTime: 0 }));
      await ctx.play(c.moveBy(T, { runTime: 1.3 }));
      if (bad) {
        await ctx.play(Indicate([...parts(c, bad), ...parts(t.bottom, bad)], { scale: 1.35, runTime: 0.9 }));
        await ctx.play(c.hide({ runTime: 0.4 }));
        return null;
      }
      return c;
    };
    await tryIt('try-fold', CH8.reflector([[0, 0], [1, 0]]), [HEAD]);
    await tryIt('try-slide', CH8.slider([0, -2 * TORT.at[1]]), LEGS);
    S.tryTurn = await tryIt('try-turn', CH8.then(CH8.turner(TORT.at, 180), CH8.slider([0, -2 * TORT.at[1]])), null);
    await ctx.play(AnimGroup([S.tryTurn.flash(), t.bottom.flash()]));
  });

  // ================================================================== pinned: what a pin does
  beat('pinned', {
    learn: 'Can a turn alone do it, with no slide? Stick a pin through the tracing: now it can only turn about the pin, and the pin stays put.',
    teach: 'A pinned tracing turns about its pin.',
    ask: 'What can a tracing do once a pin is stuck through it?',
    answer: 'Only turn about the pin. The pinned point stays where it is; every other point swings around it.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tt;
    const old = [...(S.opts ? others(ctx, [...t.top.mobs, ...t.bottom.mobs]) : [])];
    S.opts = null; S.tryTurn = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.4), frame(ctx, tortBox(ctx), {}, 0.6)]));
    const tr = (S.tr = tracingOf(ctx, t.top, 'tracing'));
    await ctx.play(tr.show({ runTime: 0.6 }));
    // a pin through the tip of the tail: a white dot with a gray ring
    const at = TORT.demoPin;
    S.demo = [new Dot(at, { r: 5, style: { fill: K.white, stroke: 'none' }, z: 22 }), new Dot(at, { r: 10, style: { fill: 'none', stroke: K.muted, width: 1.5 }, z: 22 })];
    await ctx.play(AnimGroup(S.demo.map((d) => FadeIn(d, { runTime: 0.4 }))));
    await ctx.play(tr.moveBy(CH8.turner(at, 30), { runTime: 1.1 }));
    await ctx.play(tr.moveBy(CH8.turner(at, -60), { runTime: 1.6 }));
    await ctx.play(tr.moveBy(CH8.turner(at, 30), { runTime: 1.1 }));
  });

  // ================================================================== pin-guess: where must the pin go?
  const pgKind = (p) => (!p ? 'right' : FIG.dist(p, P0) <= TORT.tol ? 'right' : FIG.dist(p, TORT.middle) <= TORT.middleTol ? 'middle' : 'other');
  const PG_SAY = {
    right: 'Yes, halfway between the tortoises. Turned about that pin, the tracing lands right on the bottom tortoise.',
    middle: 'Turned about its own middle, the tortoise only spins in place up top. The pin must be halfway between the two tortoises.',
    other: 'Turned about that pin, the tracing misses. The pin must be halfway between the two tortoises: there it lands exactly.',
  };
  beat('pin-guess', {
    learn: 'Where should the pin go, so that turning the tracing about it lands it on the bottom tortoise? Tap that spot on the picture.',
    teach: 'Tap the picture where the pin should go.',
    ask: 'Where should the pin go, so that turning the tracing about it lands it on the bottom tortoise?',
    answer: 'Halfway between the two tortoises. Turned half a turn about that point, the tracing lands exactly on the bottom tortoise.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.demo || [], 0.3));
    S.demo = null;
    const g = (S.guess = CH8.pointGuess(ctx.scene, { id: 'pin', bounds: TORT.bounds, label: 'The picture: tap where the pin should go' }));
    const pick = await ctx.ask(g, { default: P0 });
    const kind = pgKind(pick);
    say(ctx, PG_SAY[kind], 'The pin goes halfway between.');
    const tr = S.tr;
    // the learner's pin first (a yellow tracing), unless it is right; then the true pin
    if (kind !== 'right' && pick) {
      const y = tracingOf(ctx, S.tt.top, 'tracing-guess', { color: K.guess });
      await ctx.play(y.show({ runTime: 0 }));
      await ctx.play(y.moveBy(CH8.turner(pick, 180), { runTime: 1.2 }));
      await ctx.play(y.hide({ runTime: 0.5 }));
    }
    await ctx.play(g.reveal(P0, { tol: TORT.tol }));
    await ctx.play(tr.moveBy(CH8.turner(P0, 180), { runTime: 1.8 }));
    await ctx.play(AnimGroup([tr.flash(), S.tt.bottom.flash()]));
  });

  // ================================================================== pin: call it P; each pair is halved by P
  const PAIRS = ['head', 'tail', 'shell'];
  beat('pin', {
    learn: 'Call the pin P. Each point of the top tortoise and its partner below sit on opposite sides of P, just as far from it.',
    teach: 'The pin P halves each pair.',
    ask: 'Where are a point of the top tortoise and its partner, compared with P?',
    answer: 'On opposite sides of P, in a straight line through P and just as far from it: P is the midpoint of the segment joining them.',
  }, async (ctx) => {
    ctx.say();
    const g = S.guess;
    if (g) g.lock();
    await ctx.play(fadeAll([...(g ? g.mobs : []), ...S.tr.mobs], 0.5));
    S.guess = null; S.tr = null;
    S.P = pinP(ctx, TORT.pinNameDeg, 18);
    await ctx.play(S.P.show());
    S.halves = [];
    for (let i = 0; i < PAIRS.length; i++) {
      const p = TORT.marks[PAIRS[i]], q = [-p[0], -p[1]];
      const line = seg(p, q, { stroke: K.muted, width: 1.5, dash: '6 5', cap: 'butt', z: 3 });
      const ends = [new Dot(p, { r: 3.5, style: { fill: K.white, stroke: 'none' }, z: 9 }), new Dot(q, { r: 3.5, style: { fill: K.white, stroke: 'none' }, z: 9 })];
      const ticks = [CH5.ticks(ctx.scene, p, P0, i + 1, { len: ctx.narrow ? 8 : 10, z: 9 }), CH5.ticks(ctx.scene, P0, q, i + 1, { len: ctx.narrow ? 8 : 10, z: 9 })];
      S.halves.push(line, ...ends, ...ticks.flatMap((k) => k.mobs));
      await ctx.play(AnimGroup([FadeIn(ends, { runTime: 0.3 }), Create(line, { runTime: 0.7 })]));
      await ctx.play(AnimGroup(ticks.map((k) => k.show())));
    }
  });

  // ================================================================== turn-tracing: drag the tracing about P (habit d)
  const TT_DONE = 'It lands: half a full turn, 180°, about P carries the top tortoise exactly onto the bottom one.';
  const turnArc = (ctx) => arcAt(ctx, P0, TORT.head, () => FIG.polar(P0, 1, TORT.headDeg + S.turn), { rpx: ctx.narrow ? 30 : 36, color: K.pink, label: (m) => (m < 2 ? '' : deg(m)) });
  beat('turn-tracing', {
    learn: 'Drag the white dot on the tracing’s head to turn it about P, onto the bottom tortoise. The pink arc shows the turn so far.',
    teach: 'Drag the white dot to turn the tracing.',
    ask: 'Turn the tracing of the top tortoise about P until it lands on the bottom tortoise. How far does it turn?',
    answer: 'Half a full turn: 180°. Every point of the tracing swings about P, and at 180° it lies exactly on the bottom tortoise.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(fadeAll(S.halves || [], 0.4));
    S.halves = null;
    S.turn = 0;
    const t = S.tt;
    S.tr = t.top.image(CH8.turner(P0, () => S.turn), { color: K.muted, look: 'tracing', names: false, id: 'tracing', z: 6 });
    await ctx.play(S.tr.arrive({ how: 'fade', runTime: 0.6 }));
    // a thin ray from P to the head, with the drag dot at its end
    const fan = (S.fan = AN.fan(ctx.scene, { at: P0, len: TORT.headR, z: 8, rays: [{ id: 'h', deg: TORT.headDeg, color: K.muted, width: 1.5, arrow: false }] }));
    S.hdot = new Dot(fan.ray('h').tip(), { r: 8, style: { fill: K.white, stroke: 'none' }, z: 30 });
    S.hdot.addUpdater((m) => { m.p = fan.ray('h').tip(); });
    S.arc = turnArc(ctx);
    await ctx.play(AnimGroup([fan.show(), FadeIn(S.hdot, { runTime: 0.4 })]));
    ctx.scene.add(S.arc);
    if (ctx.rebuilding) { S.turn = 180; fan.set('h', TORT.target); say(ctx, TT_DONE, 'A half-turn: 180°.'); return; }
    let done = false;
    const w = (S.drag = fan.drag('h', { range: TORT.range, snap: 1, label: 'The white dot on the tracing’s head: drag it to turn the tracing about P' }));
    w.on((d) => {
      let turn = d.deg - TORT.headDeg;
      if (Math.abs(turn - 180) <= TORT.snapTol && turn !== 180) { turn = 180; fan.set('h', TORT.target); }
      S.turn = turn;
      if (!done && turn === 180) { done = true; say(ctx, TT_DONE, 'A half-turn: 180°.'); }
      ctx.poke();
    });
    await ctx.explore({ done: () => done });
    w.lock();
    await leave(ctx);
  });

  // ================================================================== rotation-image: the name
  beat('rotation-image', {
    learn: 'Think of turning a figure about a fixed point like P as a *rotation*. The bottom tortoise is a *rotation image* of the top one.',
    teach: 'A turn about a point: a rotation.',
    ask: 'What is a rotation, and what is the bottom tortoise called?',
    answer: 'Turning a figure about a fixed point. The bottom tortoise is a rotation image of the top one: a turn of 180° about P carries one onto the other.',
  }, async (ctx) => {
    ctx.say();
    if (S.drag) { for (const m of S.drag.mobs || []) if (m.scene) ctx.scene.remove(m); S.drag = null; }
    S.turn = 180;
    S.fan.set('h', TORT.target);
    await ctx.play(fadeAll([S.hdot], 0.3));
    S.hdot = null;
    S.tr.set({ color: K.pink });
    await ctx.play(AnimGroup([S.tr.flash(), S.arc.flash()]));
  });

  // ================================================================== crossing: two reflections through crossing mirrors
  const L1t = [[0, 0], [1, 0]], L2t = [[0, 0], [0, 1]];
  const CR_SAY = {
    turn: 'Yes. Call the mirrors ℓ₁ and ℓ₂. Reflected through ℓ₁, then through ℓ₂, the tortoise lands right where the turn about P put it.',
    slide: 'Parallel mirrors make a slide, but these cross. Reflected through ℓ₁, then through ℓ₂, the tortoise turns about P instead.',
    one: 'One reflection would leave it flipped over, and a second flip undoes that. Through ℓ₁, then ℓ₂, it turns about P.',
  };
  function tortMirrors(ctx, named) {
    const clip = within(ctx, tortBox(ctx));
    const o = (name, color, side, at) => ({ name: named ? name : '', color: named ? color : K.muted, clip, nameAt: at, nameSide: side, size: nm(ctx), z: 2, width: named ? 2.5 : 2 });
    // ℓ₂'s name sits between P and the top tortoise's feet, where the shell cannot cover it
    return { l1: CH8.mirror(ctx.scene, L1t, o('ℓ₁', K.lav, 1, 0.93)), l2: CH8.mirror(ctx.scene, L2t, o('ℓ₂', K.peri, -1, 0.62)) };
  }
  beat('crossing', {
    learn: 'Two reflections through parallel mirrors make a slide. What do two reflections through mirrors that cross at P make? Tap a box below.',
    teach: 'Tap the box with what they make.',
    ask: 'Two reflections through parallel mirrors make a slide. What do two reflections through mirrors that cross at P make?',
    answer: 'A turn about P. Reflecting the top tortoise through ℓ₁ and then through ℓ₂ lands it exactly on the bottom tortoise, as the turn about P did.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    await ctx.play(fadeAll([...S.tr.mobs, ...S.fan.mobs, ...arcMobs(S.arc)], 0.5));
    S.tr = null; S.fan = null; S.arc = null;
    S.grey = tortMirrors(ctx, false);
    // P's name moves back down-left, between the mirrors
    await ctx.play(AnimGroup([S.grey.l1.show(), S.grey.l2.show(), moveName(ctx, 225)]));
    const w = (S.opts = options(ctx, [{ id: 'slide', text: 'A slide' }, { id: 'turn', text: 'A turn about P' }, { id: 'one', text: 'A single reflection' }]));
    await ctx.play(frame(ctx, tortBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'turn' });
    say(ctx, CR_SAY[g] || CR_SAY.turn, 'Two crossing mirrors make a turn.');
    await ctx.play(w.reveal('turn'));
    const m = (S.mir = tortMirrors(ctx, true));
    await ctx.play(AnimGroup([m.l1.show(), m.l2.show(), fadeAll([...S.grey.l1.mobs, ...S.grey.l2.mobs], 0.6)]));
    S.grey = null;
    const t = S.tt;
    S.f1 = t.top.image(CH8.reflector(L1t), { color: K.gold, names: false, id: 'fold-1', z: 5 });
    S.f2 = S.f1.image(CH8.reflector(L2t), { color: K.pink, names: false, id: 'fold-2', z: 5 });
    await ctx.play(S.f1.arrive({ runTime: 1.4 }));
    await ctx.play(S.f2.arrive({ runTime: 1.4 }));
    await ctx.play(AnimGroup([S.f2.flash(), t.bottom.flash()]));
  });

  // ================================================================== two-folds: P is on both mirrors
  beat('two-folds', {
    learn: 'Why about P? P lies on both mirrors, and a reflection never moves a point of its own mirror. So P stays put: it is the pin of the turn.',
    teach: 'P is on both mirrors, so it stays put.',
    ask: 'Why is the turn about P, the point where the mirrors cross?',
    answer: 'A reflection leaves every point of its mirror where it is. P lies on both mirrors, so neither reflection moves it: P is the one point that stays put, the center of the turn.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tt;
    const old = [...(S.opts ? others(ctx, [...t.top.mobs, ...t.bottom.mobs, ...S.mir.l1.mobs, ...S.mir.l2.mobs, ...S.f1.mobs, ...S.f2.mobs, ...S.P.mobs]) : [])];
    S.opts = null;
    await ctx.play(AnimGroup([fadeAll([...old, ...S.f1.mobs, ...S.f2.mobs], 0.5), frame(ctx, tortBox(ctx), {}, 0.6)]));
    // the two folds again, slowly, while P pulses: it never moves
    S.f1 = t.top.image(CH8.reflector(L1t), { color: K.gold, names: false, id: 'fold-1b', z: 5 });
    S.f2 = S.f1.image(CH8.reflector(L2t), { color: K.pink, names: false, id: 'fold-2b', z: 5 });
    await ctx.play(AnimGroup([S.f1.arrive({ runTime: 2 }), Indicate(S.P.mobs, { scale: 1.8, runTime: 2 })]));
    await ctx.play(AnimGroup([S.f2.arrive({ runTime: 2 }), Indicate(S.P.mobs, { scale: 1.8, runTime: 2 })]));
  });

  // ================================================================== definition (card)
  beat('definition', {
    learn: 'To make it exact: a *rotation* is the composite of two reflections through *intersecting* lines, a translation’s recipe with crossing mirrors.',
    teach: 'Definition of a rotation.',
    ask: 'How is a rotation defined?',
    answer: 'A transformation is a rotation if and only if it is the composite of two reflections, one after the other, through intersecting lines.',
  }, async (ctx) => {
    ctx.say();
    const card = (S.card = CH8.card(ctx.scene, { title: 'Rotation', text: 'The composite of two reflections through intersecting lines.' }));
    await ctx.play(frame(ctx, tortBox(ctx), card.inset(), 0.7));
    await ctx.play(card.show());
    await ctx.play(AnimGroup([S.mir.l1.flash(), S.mir.l2.flash()]));
  });

  // ================================================================== the triangles
  const triBox = (ctx) => (ctx.narrow ? TRI.boxNarrow : TRI.box);
  // the triangle moves with S.t.off; ℓ₂ sits at heading S.t.h2
  const A_ = () => FIG.add(TRI.A, S.t.off), B_ = () => FIG.add(A_(), TRI.dB), C_ = () => FIG.add(A_(), TRI.dC);
  const L1 = () => FIG.line(TRI.h1), L2 = () => FIG.line(S.t.h2);
  const T1 = CH8.reflector(L1), T2 = CH8.reflector(L2);
  function triangles(ctx, box) {
    const clip = within(ctx, box);
    const l1 = CH8.mirror(ctx.scene, L1, { name: 'ℓ₁', clip, nameAt: 0.06, nameSide: 1, size: nm(ctx), z: 2 });
    const l2 = CH8.mirror(ctx.scene, L2, { name: 'ℓ₂', color: K.peri, clip, nameAt: 0.94, nameSide: 1, size: nm(ctx), z: 2 });
    const abc = CH8.figure(ctx.scene, { id: 'abc', paths: [{ pts: ['A', 'B', 'C'], closed: true }], points: {
      A: { p: A_, nameDeg: 0 }, B: { p: B_, nameDeg: 290 }, C: { p: C_, nameDeg: -45 },
    } }, { size: nm(ctx), z: 6 });
    const def = abc.image(T1, { color: K.gold, prime: '', rename: { A: 'D', B: 'E', C: 'F' }, id: 'def' });
    const ghi = def.image(T2, { color: K.pink, prime: '', rename: { D: 'G', E: 'H', F: 'I' }, id: 'ghi' });
    const P = point(ctx, P0, 'P', 210, { r: 5 });
    return { l1, l2, abc, def, ghi, P };
  }
  const triMobs = (t) => [...t.l1.mobs, ...t.l2.mobs, ...t.abc.mobs, ...t.def.mobs, ...t.ghi.mobs, ...t.P.mobs];
  beat('triangles', {
    learn: '△ABC through ℓ₁ gives △DEF; △DEF through ℓ₂ gives △GHI. The mirrors intersect at P, so △GHI is a rotation image of △ABC.',
    teach: '△ABC to △DEF (in ℓ₁) to △GHI (in ℓ₂).',
    ask: 'How is △GHI made from △ABC, and why is it a rotation image?',
    answer: '△ABC is reflected through ℓ₁ to △DEF, and △DEF through ℓ₂ to △GHI. Since ℓ₁ and ℓ₂ intersect (at P), the composite is a rotation, so △GHI is a rotation image of △ABC.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.t = { off: [0, 0], h2: TRI.h2 };
    frameNow(ctx, triBox(ctx));
    const t = (S.tri = triangles(ctx, TRI.dragBox));
    await ctx.play(AnimGroup([t.l1.show(), t.l2.show(), t.P.show()]));
    await ctx.play(t.abc.show({ runTime: 0.9 }));
    await ctx.play(t.def.arrive({ runTime: 1.3 }));
    await ctx.play(t.ghi.arrive({ runTime: 1.3 }));
  });

  // ================================================================== same-angle: a tracing turns about P onto △GHI
  const RAYS = ['A', 'B', 'C'];
  const rayTo = (p, o = {}) => seg(P0, p, Object.assign({ stroke: K.muted, width: 1.5, dash: '5 5', cap: 'butt', z: 3 }, o));
  // A's turn is the outermost arc: it stays on as ∡APG, well outside the small teal arc x between the mirrors
  const turnRpx = (ctx, i) => (ctx.narrow ? [46, 26, 36] : [54, 30, 42])[i];
  beat('same-angle', {
    learn: 'A tracing of △ABC turns about P onto △GHI. ∡APG, ∡BPH and ∡CPI grow together: every point turns through the same angle.',
    teach: 'All points turn through one angle.',
    ask: 'A tracing of △ABC is turned about P until it lands on △GHI. How do the angles A, B and C turn through compare?',
    answer: 'They are equal: ∡APG = ∡BPH = ∡CPI. The tracing turns as one piece, so every point turns through the same angle about P.',
  }, async (ctx) => {
    tints(ctx, [['∡BPH', K.pink, 'text'], ['∡CPI', K.pink, 'text']]);
    ctx.say();
    const t = S.tri;
    t.def.set({ opacity: 0.35 });
    S.turn = 0;
    const tr = (S.tr = t.abc.image(CH8.turner(P0, () => S.turn), { color: K.muted, look: 'tracing', names: false, id: 'abc-tracing', z: 5 }));
    S.fixed = RAYS.map((k) => rayTo(t.abc.p(k)));
    S.moving = RAYS.map((k) => rayTo(() => tr.p(k), { stroke: K.white, width: 1.2 }));
    S.turns = RAYS.map((k, i) => arcAt(ctx, P0, () => t.abc.p(k), () => tr.p(k), { rpx: turnRpx(ctx, i), color: K.pink, width: 2.2 }));
    await ctx.play(AnimGroup([tr.arrive({ how: 'fade', runTime: 0.5 }), ...S.fixed.map((m) => Create(m, { runTime: 0.6 }))]));
    for (const m of [...S.moving, ...S.turns]) ctx.scene.add(m);
    await ctx.play(tween(S, { turn: 120 }, 2.6));
    // the moving rays now end on G, H and I: dashed rays PG, PH and PI take their place
    S.toImg = RAYS.map((k) => rayTo(t.ghi.p(k)));
    ctx.scene.add(...S.toImg);
    await ctx.play(AnimGroup([tr.hide({ runTime: 0.5 }), fadeAll(S.moving, 0.5)]));
    S.tr = null; S.moving = null;
    // the three turns, laid on top of each other: they match
    await ctx.play(LaggedStart(S.turns.map((a) => a.flash()), { lagRatio: 0.4 }));
  });

  // ================================================================== center and magnitude
  beat('center-magnitude', {
    learn: 'We call P the *center* of the rotation. Its *magnitude* is the size of the angle every point turns through, such as ∡APG.',
    teach: 'Center P; magnitude ∡APG.',
    ask: 'What are the center and the magnitude of a rotation?',
    answer: 'The center is the point everything turns about (P). The magnitude is the measure of the angle every point turns through, such as ∡APG.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const t = S.tri;
    // keep the turn of A (rays PA and PG); the other two step back
    await ctx.play(fadeAll([...S.turns.slice(1).flatMap(arcMobs), ...S.fixed.slice(1), ...S.toImg.slice(1)], 0.5));
    // the turn of A stays, now measured to G itself (the same arc, so nothing moves)
    for (const m of arcMobs(S.turns[0])) ctx.scene.remove(m);
    S.apg = apgArc(ctx, turnRpx(ctx, 0));
    ctx.scene.add(S.apg);
    S.turns = null;
    S.pa = S.fixed[0]; S.fixed = null;
    S.pg = S.toImg[0]; S.toImg = null;
    S.words = [
      words(ctx, 'center', P0, K.white, { dx: -46 * ctx.uiScale, dy: 30 * ctx.uiScale, size: small(ctx) }),
      // the empty corner left of PG, clear of the triangles, the arc and ℓ₁
      words(ctx, 'magnitude', ctx.narrow ? FIG.polar(P0, 2.9, 145) : FIG.polar(P0, 2.3, 148), K.pink, { size: small(ctx) }),
    ];
    await ctx.play(AnimGroup([Indicate(t.P.mobs, { scale: 1.6, runTime: 0.8 }), Write(S.words[0], { runTime: 0.6 })]));
    await ctx.play(AnimGroup([S.apg.flash(), Write(S.words[1], { runTime: 0.6 })]));
  });

  // ================================================================== circles: each point moves on a circle about P
  const circle = (r, from) => {
    const pts = [];
    for (let k = 0; k <= 96; k++) pts.push(FIG.polar(P0, r, from + 360 * k / 96));
    return new PathMob(pts, { stroke: K.muted, width: 1.5, z: 2, cap: 'butt' });
  };
  beat('circles', {
    learn: 'As the tracing turns, each point keeps its distance from P, so it moves on a circle about P: through A and G, B and H, C and I.',
    teach: 'Each point moves on a circle about P.',
    ask: 'Draw circles about P through A, B and C. What do you notice?',
    answer: 'The circle through A passes through G, the one through B through H, and the one through C through I: turning about P keeps each point’s distance from P.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    await ctx.play(AnimGroup([fadeAll(S.words, 0.4), frame(ctx, TRI.circleBox, {}, 0.8)]));
    S.words = null;
    S.circles = RAYS.map((k) => circle(FIG.dist(P0, t.abc.p(k)), FIG.heading(P0, t.abc.p(k))));
    for (let i = 0; i < 3; i++) {
      const k = RAYS[i], dot = t.ghi.dots.find((d) => d.ptId === k);
      // the circle draws from the original point round; a third of the way it reaches the image
      await ctx.play(AnimGroup([Create(S.circles[i], { runTime: 1.5 }), Succession([Wait(0.45), Indicate([dot], { scale: 2.2, runTime: 0.7 })])]));
    }
  });

  // ================================================================== guess-angle: the turn against the mirror angle
  // small: inside the numbered pieces around P (the why beats), so its name clears their arcs
  const xArc = (ctx, small) => arcAt(ctx, P0, () => FIG.polar(P0, 1, TRI.h1), () => FIG.polar(P0, 1, S.t.h2), { rpx: small ? 18 : ctx.narrow ? 22 : 26, color: K.teal, label: 'x', size: ctx.narrow ? 14 : 16, labelGap: small ? 3 : 5 });
  const apgArc = (ctx, rpx) => arcAt(ctx, P0, () => S.tri.abc.p('A'), () => S.tri.ghi.p('A'), { rpx: rpx || turnRpx(ctx, 0), color: K.pink, width: 2.2, label: '' });
  const GA_SAY = {
    a120: 'Yes, 120°: twice x, the angle between the mirrors. Next, drag things around to test other places.',
    a60: 'Tempting, but two copies of the 60° angle x fit inside ∡APG. The turn is 120°, twice x.',
    dep: 'A fair worry. Here ∡APG is 120°, twice 60°. Next, drag the triangle and ℓ₂ to test other places.',
  };
  beat('guess-angle', {
    learn: 'Call the 60° angle from ℓ₁ to ℓ₂ x (the teal arc). Through what angle does each point turn: what is ∡APG? Tap a box below.',
    teach: 'Tap the box with the size of ∡APG.',
    ask: 'The mirrors cross at an angle x = 60°. Through what angle does the rotation turn each point: what is ∡APG?',
    answer: '120°: twice x, the acute angle between the mirrors. Two copies of the 60° angle x fill ∡APG exactly.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri;
    await ctx.play(AnimGroup([fadeAll(S.circles, 0.5), frame(ctx, triBox(ctx), tagIns(ctx, 1), 0.7)]));
    S.circles = null;
    // the angle x between the mirrors: a small teal arc inside the pink ∡APG
    S.x = xArc(ctx);
    S.xTag = tag(ctx, 'x = 60°', K.teal, 0);
    await ctx.play(AnimGroup([S.x.show(), Write(S.xTag, { runTime: 0.5 })]));
    const w = (S.opts = options(ctx, [{ id: 'a60', text: '60°' }, { id: 'a120', text: '120°' }, { id: 'dep', text: 'It depends where △ABC is' }]));
    await ctx.play(frame(ctx, triBox(ctx), Object.assign({ bottom: w.inset().bottom }, tagIns(ctx, 2)), 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a120' });
    tints(ctx, []);
    say(ctx, GA_SAY[g] || GA_SAY.a120, 'Here ∡APG = 120° = 2x.');
    await ctx.play(w.reveal('a120'));
    // two copies of the teal angle x swing into ∡APG and fill it exactly
    const a = FIG.heading(P0, TRI.A);
    S.cp = { a: [TRI.h1, TRI.h1] };
    const rc = ctx.narrow ? 54 : 64;
    S.copies = [0, 1].map((i) => arcAt(ctx, P0, () => FIG.polar(P0, 1, S.cp.a[i]), () => FIG.polar(P0, 1, S.cp.a[i] + TRI.h2), { rpx: rc + 5 * i, color: K.teal, width: 2.5 }));
    await ctx.play(AnimGroup(S.copies.map((c) => c.show({ runTime: 0.5 }))));
    await ctx.play(tween(S.cp, { a: [a, a + TRI.h2] }, 1.4));
    S.apgTag = tag(ctx, '∡APG = 120°', K.pink, 1);
    await ctx.play(AnimGroup([Indicate(S.apg, { scale: 1.1, runTime: 0.8 }), Write(S.apgTag, { runTime: 0.6 })]));
  });

  // ================================================================== turn-mirror: drag ℓ₂ and the triangle (habit d)
  const TM_DONE = 'Wherever they go, ∡APG stays exactly twice x.';
  beat('turn-mirror', {
    learn: 'Drag the white dot on ℓ₂ to turn it, and the white dot at A to move the triangle. Watch x and ∡APG.',
    teach: 'Drag the white dots on ℓ₂ and at A.',
    ask: 'As the second mirror turns and the triangle moves, how do x and ∡APG change?',
    answer: 'Both can change, but ∡APG is always exactly 2x: for example x = 40° gives ∡APG = 80°.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const t = S.tri;
    const old = [...(S.opts ? others(ctx, [...triMobs(t), ...arcMobs(S.apg), S.pa, S.pg, ...arcMobs(S.x), S.xTag, S.apgTag, ...S.copies.flatMap(arcMobs)]) : []), ...S.copies.flatMap(arcMobs)];
    S.opts = null; S.copies = null;
    t.def.set({ opacity: 1 });
    // only A, D and G matter here: the other names step back, so they cannot pile up as the mirror turns
    for (const f of [t.abc, t.def, t.ghi]) for (const m of f.names) if (m.ptId !== 'A') m.set({ opacity: 0 });
    await ctx.play(AnimGroup([fadeAll([...old, S.pa, S.pg], 0.4), frame(ctx, TRI.dragBox, tagIns(ctx, 3), 0.7)]));
    S.pa = null; S.pg = null;
    // the pink turn of A follows the drags; its readout and x's too
    const upd = () => {
      const x = Math.round(S.t.h2), turn = Math.round(FIG.ccw(FIG.heading(P0, t.abc.p('A')), FIG.heading(P0, t.ghi.p('A'))));
      S.xTag.setContent(`x = ${x}°`);
      S.apgTag.setContent(`∡APG = ${turn}°`);
    };
    upd();
    S.xTag.addUpdater(upd);
    const st = ctx.store;
    st.moved = st.moved || { A: false, M: false };
    const count = () => (st.moved.A ? 1 : 0) + (st.moved.M ? 1 : 0);
    S.counter = tag(ctx, `moved: ${count()} of 2`, K.muted, 2);
    await ctx.play(Write(S.counter, { runTime: 0.4 }));
    if (ctx.rebuilding) { S.counter.setContent('moved: 2 of 2'); say(ctx, TM_DONE, '∡APG stays 2x.'); return; }
    const done = () => { S.counter.setContent(`moved: ${count()} of 2`); if (count() === 2) say(ctx, TM_DONE, '∡APG stays 2x.'); };
    // ℓ₂: a ray along the mirror from P, turned by the white dot at its end
    const fan = (S.fan = AN.fan(ctx.scene, { at: P0, len: TRI.m2len, z: 3, rays: [{ id: 'm', deg: S.t.h2, color: K.peri, width: 2.5, arrow: false }] }));
    ctx.scene.add(...fan.mobs);
    S.mdot = new Dot(fan.ray('m').tip(), { r: 8, style: { fill: K.white, stroke: 'none' }, z: 30 });
    S.mdot.addUpdater((m) => { m.p = fan.ray('m').tip(); });
    ctx.scene.add(S.mdot);
    const wm = fan.drag('m', { range: TRI.range, snap: 1, label: 'The white dot on ℓ₂: drag it to turn the mirror about P' });
    wm.on((d) => {
      S.t.h2 = d.deg;
      if (!st.moved.M && Math.abs(d.deg - TRI.h2) >= 3) { st.moved.M = true; done(); }
      ctx.poke();
    });
    const snap = (v) => Math.round(v / TRI.snap) * TRI.snap;
    const wa = W.dragPoint(ctx.scene, A_(), { bounds: TRI.aBox, label: 'The white dot at A: drag it to move the triangle' });
    wa.on((v) => {
      const q = [snap(v[0]), snap(v[1])];
      if (Math.abs(q[0] - v[0]) > 1e-9 || Math.abs(q[1] - v[1]) > 1e-9) { wa.setDraft(q); return; }
      S.t.off = [FIG.r3(q[0] - TRI.A[0]), FIG.r3(q[1] - TRI.A[1])];
      if (!st.moved.A && FIG.dist(q, TRI.A) > 0.25) { st.moved.A = true; done(); }
      ctx.poke();
    });
    S.drags = [wm, wa];
    await ctx.explore({ done: () => count() === 2 });
    for (const w of S.drags) w.lock();
    await leave(ctx);
  });

  // ================================================================== why-need: examples are not a reason
  beat('why-need', {
    learn: 'Every place we tried gave ∡APG = 2x, but examples are not a reason. Why must the turn be exactly twice the mirror angle?',
    teach: 'Why is ∡APG always 2x?',
    ask: 'Why doesn’t the drag settle the question?',
    answer: 'It shows many examples, not a reason: we want to see why the turn must be twice the mirror angle, wherever the triangle is.',
  }, async (ctx) => {
    ctx.say();
    for (const w of S.drags || []) for (const m of w.mobs || []) if (m.scene) ctx.scene.remove(m);
    S.drags = null;
    await ctx.play(AnimGroup([tween(S.t, { off: [0, 0], h2: TRI.h2 }, 1), fadeAll([S.xTag, S.apgTag, S.counter, S.mdot, ...(S.fan ? S.fan.mobs : [])], 0.5)]));
    S.xTag = null; S.apgTag = null; S.counter = null; S.mdot = null; S.fan = null;
    const t = S.tri;
    await ctx.play(frame(ctx, ctx.narrow ? TRI.whyBoxNarrow : TRI.whyBox, {}, 0.8));
    for (const f of [t.abc, t.def, t.ghi]) f.set({ opacity: 0.3 });
    // only A, D and G matter from here: the other names step back so the angles around P stand clear
    for (const f of [t.abc, t.def, t.ghi]) for (const m of f.names) if (m.ptId !== 'A') m.set({ opacity: 0 });
    await ctx.play(S.apg.flash());
    S.qm = label(ctx, '?', FIG.polar(P0, 2.6, 150), K.muted, { size: ctx.narrow ? 24 : 30 });
    await ctx.play(Write(S.qm, { runTime: 0.5 }));
  });

  // ================================================================== why-idea: what does a reflection keep? (habit a)
  const PC = FIG.pieces();
  const pieceArcs = (ctx) => {
    const r1 = ctx.narrow ? 70 : 86, r3 = ctx.narrow ? 40 : 46, gap = 5;
    const h = (d) => () => FIG.polar(P0, 1, d);
    const one = (a, b, rpx, lab) => arcAt(ctx, P0, h(a), h(b), { rpx, color: K.white, width: 2, label: lab, size: ctx.narrow ? 13 : 15, labelGap: 6 });
    const dbl = (a, b, lab) => [one(a, b, r3, lab), one(a, b, r3 + gap, '')];
    return {
      1: [one(PC.a, 0, r1, '1')], 2: [one(0, PC.d, r1, '2')],
      3: dbl(PC.d, TRI.h2, '3'), 4: dbl(TRI.h2, PC.g, '4'),
    };
  };
  const WI_ASK = 'What does a reflection keep that could help?';
  beat('why-idea', {
    learn: 'A reflection keeps angle measures. ℓ₁ flips ray PA onto PD, and ℓ₂ flips PD onto PG. So cut ∡APG at ℓ₁, PD and ℓ₂: angles 1 to 4.',
    teach: 'Cut ∡APG along the mirrors and PD.',
    ask: 'What does a reflection keep, and where should ∡APG be cut to use it?',
    answer: 'Angle measures. Cut ∡APG along ℓ₁, along the ray PD and along ℓ₂: ℓ₁ carries PA to PD, and ℓ₂ carries PD to PG, so the pieces come in matching pairs.',
  }, async (ctx) => {
    // the question first, on its own; it stands for a moment before the answer and the cuts
    say(ctx, WI_ASK, 'What does a reflection keep?');
    await ctx.play(fadeAll([S.qm], 0.3));
    S.qm = null;
    await ctx.wait(1.2);
    ctx.say();
    const t = S.tri;
    // the rays PA, PD, PG in white, over the dimmed triangles; A, D and G themselves stay bright
    const ends = [[t.abc, TRI.A], [t.def, t.def.p('A')], [t.ghi, t.ghi.p('A')]];
    for (const [f] of ends) for (const m of [...f.dots, ...f.names]) if (m.ptId === 'A') m.set({ opacity: 1 });
    S.rays = ends.map(([, q]) => seg(P0, q, { stroke: K.white, width: 2, z: 8 }));
    await ctx.play(AnimGroup([fadeAll([...arcMobs(S.apg), ...(S.x ? arcMobs(S.x) : [])], 0.4), AnimGroup([t.l1.flash(), t.l2.flash()]), LaggedStart(S.rays.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.3 })]));
    S.apg = null; S.x = null;
    S.pieces = pieceArcs(ctx);
    await ctx.play(LaggedStart([1, 2, 3, 4].map((n) => AnimGroup(S.pieces[n].map((a) => a.show({ runTime: 0.5 })))), { lagRatio: 0.5 }));
  });

  // ================================================================== halves: ∡1 = ∡2, then ∡3 = ∡4
  const eqPlace = (ctx) => (ctx.narrow ? 'bottom' : 'right');
  const eqWidth = (ctx) => (ctx.narrow ? (ctx.size.w - 120) / ctx.uiScale : 300); // clear of the Back and Continue zones
  const ma = (s) => `\\measuredangle ${s}`;
  const EQ = {
    eq12: `${ma(1)} = ${ma(2)}`, eq34: `${ma(3)} = ${ma(4)}`,
    sum: `${ma('APG')} = ${ma(1)} + ${ma(2)} + ${ma(3)} + ${ma(4)}`,
    swap: `${ma('APG')} = ${ma(2)} + ${ma(2)} + ${ma(3)} + ${ma(3)}`,
    dbl: `${ma('APG')} = 2(${ma(2)} + ${ma(3)})`,
    eqx: `${ma(2)} + ${ma(3)} = x`, done: `${ma('APG')} = 2x`,
  };
  // a white copy of one piece folds over a mirror onto its partner: the copy's free side follows the fold of one point
  async function foldPiece(ctx, src, mirrorDeg, rpx, n) {
    const q = FIG.polar(P0, 1, src), R = CH8.reflector(FIG.line(mirrorDeg));
    const st = { t: 0 };
    const copies = [0, ...(n === 2 ? [5] : [])].map((k) => arcAt(ctx, P0, () => R.path(q, st.t), () => FIG.polar(P0, 1, mirrorDeg), { dir: 'short', rpx: rpx + k, color: K.white, width: 3 }));
    for (const c of copies) ctx.scene.add(c);
    await ctx.play(tween(st, { t: 1 }, 1.4));
    return copies;
  }
  function ensureEqs(ctx) {
    if (S.eq) return S.eq;
    const q = (S.eq = CH8.eqs(ctx.scene, { place: eqPlace(ctx), width: eqWidth(ctx) }));
    for (const id of ['eq12', 'eq34', 'sum', 'eqx']) q.add(id, EQ[id]);
    return q;
  }
  beat('halves', {
    learn: 'Reflecting through ℓ₁ carries A to D and leaves P and ℓ₁ in place. It keeps angle measures (Isometry Angle Theorem), so ∡1 = ∡2.',
    teach: '∡1 = ∡2.',
    ask: 'Why is ∡1 = ∡2?',
    answer: 'The reflection through ℓ₁ carries A to D and leaves P and ℓ₁ in place, so it carries ∠1 onto ∠2. A reflection is an isometry, and by the Isometry Angle Theorem it keeps angle measures: ∡1 = ∡2.',
  }, async (ctx) => {
    ctx.say();
    const q = ensureEqs(ctx);
    await ctx.play(frame(ctx, ctx.narrow ? TRI.whyBoxNarrow : TRI.whyBox, q.inset(), 0.7));
    await ctx.play(S.tri.l1.flash());
    const c = await foldPiece(ctx, PC.a, TRI.h1, ctx.narrow ? 70 : 86, 1);
    await ctx.play(AnimGroup([Indicate([...S.pieces[1], ...S.pieces[2], ...c], { scale: 1.08, runTime: 0.8 }), q.show('eq12')]));
    await ctx.play(fadeAll(c, 0.4));
  });

  beat('halves-2', {
    learn: 'In the same way, reflecting through ℓ₂ carries D to G and leaves P and ℓ₂ in place, so ∠3 folds onto ∠4: ∡3 = ∡4.',
    teach: '∡3 = ∡4.',
    ask: 'Why is ∡3 = ∡4?',
    answer: 'The reflection through ℓ₂ carries D to G and leaves P and ℓ₂ in place, so it carries ∠3 onto ∠4; reflections keep angle measures, so ∡3 = ∡4.',
  }, async (ctx) => {
    ctx.say();
    const q = ensureEqs(ctx);
    await ctx.play(S.tri.l2.flash());
    const c = await foldPiece(ctx, PC.d, TRI.h2, ctx.narrow ? 40 : 46, 2);
    await ctx.play(AnimGroup([Indicate([...S.pieces[3], ...S.pieces[4], ...c], { scale: 1.08, runTime: 0.8 }), q.show('eq34')]));
    await ctx.play(fadeAll(c, 0.4));
  });

  // ================================================================== sum: the four pieces fill ∡APG
  beat('sum', {
    learn: 'The four angles sit side by side and fill ∡APG, so by the Betweenness of Rays Theorem they add up to it.',
    teach: '∡APG = ∡1 + ∡2 + ∡3 + ∡4.',
    ask: 'How is ∡APG related to the four angles?',
    answer: 'They sit side by side and fill it, so by the Betweenness of Rays Theorem ∡APG = ∡1 + ∡2 + ∡3 + ∡4.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const q = ensureEqs(ctx);
    S.apg = apgArc(ctx, ctx.narrow ? 112 : 132);
    await ctx.play(AnimGroup([S.apg.show(), q.show('sum')]));
    await ctx.play(LaggedStart([1, 2, 3, 4].map((n) => Indicate(S.pieces[n], { scale: 1.12, runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  // ================================================================== swap: substitute (habit c)
  beat('swap', {
    learn: 'Now substitute the equal angles: ∡2 takes the place of ∡1, and ∡3 takes the place of ∡4.',
    teach: 'Substitute: ∡1 = ∡2 and ∡3 = ∡4.',
    ask: 'What does substituting ∡1 = ∡2 and ∡3 = ∡4 give?',
    answer: '∡APG = ∡2 + ∡2 + ∡3 + ∡3.',
  }, async (ctx) => {
    ctx.say();
    const q = ensureEqs(ctx);
    await ctx.play(q.morph('sum', EQ.swap, { extra: ['eq12', 'eq34'], runTime: 1.4 }));
    await ctx.play(LaggedStart([2, 3].map((n) => Indicate(S.pieces[n], { scale: 1.12, runTime: 0.6 })), { lagRatio: 0.5 }));
  });

  // ================================================================== double: two copies of ∡2 + ∡3 (habit c)
  beat('double', {
    learn: 'Pair them up: two ∡2’s and two ∡3’s make two copies of ∡2 + ∡3. So ∡APG = 2(∡2 + ∡3).',
    teach: '∡APG = 2(∡2 + ∡3).',
    ask: 'How can ∡2 + ∡2 + ∡3 + ∡3 be written more simply?',
    answer: 'As 2(∡2 + ∡3): two copies of ∡2 + ∡3.',
  }, async (ctx) => {
    ctx.say();
    const q = ensureEqs(ctx);
    await ctx.play(q.morph('sum', EQ.dbl, { runTime: 1.3 }));
  });

  // ================================================================== two-x: ∡2 + ∡3 is the angle between the mirrors (habit c)
  beat('two-x', {
    learn: '∡2 and ∡3 fill x, the angle between the mirrors. So ∡APG = 2x. Other placements split ∡APG differently but give 2x too.',
    teach: '∡APG = 2x.',
    ask: 'Why is ∡APG = 2x?',
    answer: '∡2 and ∡3 sit side by side and fill the angle x between ℓ₁ and ℓ₂, so ∡2 + ∡3 = x. Substituting into ∡APG = 2(∡2 + ∡3) gives ∡APG = 2x.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const q = ensureEqs(ctx);
    S.x = xArc(ctx, true);
    await ctx.play(AnimGroup([S.x.show(), Indicate([...S.pieces[2], ...S.pieces[3]], { scale: 1.12, runTime: 0.8 })]));
    await ctx.play(q.show('eqx'));
    await ctx.play(q.morph('sum', EQ.done, { extra: ['eqx'], runTime: 1.3 }));
    await ctx.play(AnimGroup([Indicate(q.line('sum'), { scale: 1.15, runTime: 0.9 }), S.apg.flash()]));
  });

  // ================================================================== isometry: every rotation is one
  beat('isometry', {
    learn: 'Each reflection keeps every distance, so two in a row do too: every rotation is an isometry. So it keeps lines, betweenness and angles.',
    teach: 'Every rotation is an isometry.',
    ask: 'Why is every rotation an isometry, and what does that give us?',
    answer: 'A rotation is two reflections; each keeps every distance (Reflection Distance Theorem), so the composite does too. As an isometry it also keeps collinearity, betweenness and angle measure.',
  }, async (ctx) => {
    tints(ctx, []);
    ctx.say();
    const t = S.tri;
    const old = [...S.eq.mobs, ...S.rays, ...[1, 2, 3, 4].flatMap((n) => S.pieces[n].flatMap(arcMobs)), ...arcMobs(S.x), ...arcMobs(S.apg)];
    S.eq = null; S.rays = null; S.pieces = null; S.x = null; S.apg = null;
    await ctx.play(AnimGroup([fadeAll(old, 0.5), frame(ctx, triBox(ctx), {}, 0.7)]));
    for (const f of [t.abc, t.def, t.ghi]) f.set({ opacity: 1 });
    const pairs = [['A', 'B', 1], ['B', 'C', 2], ['C', 'A', 3]];
    S.ticks = pairs.flatMap(([a, b, n]) => [t.abc, t.ghi].map((f) => CH5.ticks(ctx.scene, f.p(a), f.p(b), n, { len: ctx.narrow ? 9 : 11, z: 12 })));
    await ctx.play(LaggedStart(S.ticks.map((k) => k.show()), { lagRatio: 0.2 }));
    await ctx.play(AnimGroup([t.abc.flash(), t.ghi.flash()]));
  });

  // ================================================================== order: ℓ₂ first, then ℓ₁
  // the pink turn A to G (counterclockwise, inside) and A to the new image (clockwise, outside); the inner arc's number sits
  // between ℓ₂ and the ray PG, where neither line runs through it
  const ORD = (ctx) => (ctx.narrow ? { ccw: 34, cw: 50, lab: 58 } : { ccw: 42, cw: 58, lab: 72 });
  const pxWorld = (ctx, px) => px * (ctx.scene.uiScale || 1) / ctx.scene.cam.s;
  beat('order', {
    learn: 'Through ℓ₂ first and then ℓ₁, △ABC still turns 120°, but the other way round: the turn runs from the first mirror toward the second.',
    teach: 'Swap the mirrors: the turn reverses.',
    ask: 'What happens if △ABC is reflected through ℓ₂ first and then through ℓ₁?',
    answer: 'It turns about P by the same 120°, but clockwise instead of counterclockwise: the turn runs from the first mirror toward the second, wherever ℓ₂ points.',
  }, async (ctx) => {
    ctx.say();
    const t = S.tri, o = ORD(ctx);
    await ctx.play(AnimGroup([fadeAll([...S.ticks.flatMap((k) => k.mobs), ...t.def.mobs], 0.5), frame(ctx, TRI.orderBox, {}, 0.8)]));
    S.ticks = null;
    const hA = () => FIG.heading(P0, t.abc.p('A')), hG = () => FIG.heading(P0, t.ghi.p('A'));
    const turnNow = () => Math.round(FIG.ccw(hA(), hG()));
    // the first way round, for comparison: A to G, counterclockwise, with the rays PA and PG
    S.ordRays = [rayTo(() => t.abc.p('A')), rayTo(() => t.ghi.p('A'))];
    S.apg = arcAt(ctx, P0, () => t.abc.p('A'), () => t.ghi.p('A'), { rpx: o.ccw, color: K.pink, label: '' });
    const midDeg = () => S.t.h2 + FIG.ccw(S.t.h2, hG()) / 2;
    S.apgNum = label(ctx, deg(120), () => FIG.polar(P0, pxWorld(ctx, o.lab), midDeg()), K.pink, { size: ctx.narrow ? 15 : 17 });
    S.apgNum.addUpdater((m) => m.setContent(deg(turnNow())));
    await ctx.play(AnimGroup(S.ordRays.map((m) => Create(m, { runTime: 0.6 }))));
    await ctx.play(AnimGroup([S.apg.show(), Write(S.apgNum, { runTime: 0.6 })]));
    t.j1 = t.abc.image(T2, { color: K.gold, names: false, id: 'abc-2' });
    t.j2 = t.j1.image(T1, { color: K.pink, names: false, id: 'abc-21' });
    await ctx.play(t.j1.arrive({ runTime: 1.4 }));
    await ctx.play(t.j2.arrive({ runTime: 1.4 }));
    // the new image of A: its ray from P and the clockwise turn, on a wider arc so the two turns stay apart
    S.ordRays.push(rayTo(() => t.j2.p('A')));
    S.back = arcAt(ctx, P0, () => t.abc.p('A'), () => t.j2.p('A'), { dir: 'cw', rpx: o.cw, color: K.pink, label: deg });
    await ctx.play(AnimGroup([Create(S.ordRays[2], { runTime: 0.6 }), t.j1.hide({ runTime: 0.6 })]));
    await ctx.play(S.back.show());
    await ctx.play(AnimGroup([Indicate([...t.j2.dots.filter((d) => d.ptId === 'A'), ...t.ghi.dots.filter((d) => d.ptId === 'A')], { scale: 2, runTime: 0.8 }), S.apg.flash(), S.back.flash()]));
    // turn ℓ₂ (habit d): both images and both turns follow, always the same size and opposite ways
    const [hi, home] = TRI.orderSweep;
    await ctx.play(tween(S.t, { h2: hi }, 1.6));
    await ctx.play(tween(S.t, { h2: home }, 1.6));
  });

  // ================================================================== your turn: perpendicular mirrors
  const ytBox = (ctx) => (ctx.narrow ? YT.boxNarrow : YT.box);
  const YT_SAY = {
    a180: 'Yes, 180°. The mirrors meet at 90°, and the turn is twice that: N′ is straight across P from N.',
    a90: '90° is the angle between the mirrors, not the turn. The turn is twice that, 180°: N′ is straight across P from N.',
    a45: 'The turn is not half the angle between the mirrors but twice it: 2 × 90° = 180°.',
  };
  beat('your-turn', {
    learn: 'Your turn. Here ℓ₁ ⊥ ℓ₂. Segment NO is reflected through ℓ₁, then ℓ₂, to N′O′. What is this rotation’s magnitude? Tap a box below.',
    teach: 'Your turn: tap the box with the magnitude.',
    ask: 'ℓ₁ ⊥ ℓ₂ at P. Segment NO is reflected through ℓ₁ and its image through ℓ₂, giving N′O′. What is the magnitude of this rotation?',
    answer: '180°: twice the 90° between the mirrors. N′ lies straight across P from N, and O′ straight across from O.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, ytBox(ctx));
    const clip = within(ctx, ytBox(ctx));
    const l1 = CH8.mirror(ctx.scene, L1t, { name: 'ℓ₁', clip, nameAt: 0.05, nameSide: 1, size: nm(ctx), z: 2 });
    const l2 = CH8.mirror(ctx.scene, L2t, { name: 'ℓ₂', color: K.peri, clip, nameAt: 0.95, nameSide: 1, size: nm(ctx), z: 2 });
    const sq = AN.arc(ctx.scene, P0, [1, 0], [0, 1], { right: true, rpx: ctx.narrow ? 12 : 14, color: K.white, width: 1.5, label: '', z: 9 });
    const P = point(ctx, P0, 'P', 225, { r: 5 });
    const no = CH8.figure(ctx.scene, { id: 'no', paths: [{ pts: ['N', 'O'] }], points: { N: { p: YT.N }, O: { p: YT.O } } }, { size: nm(ctx), z: 6 });
    const n1 = no.image(CH8.reflector(L1t), { color: K.gold, names: false, id: 'no-1' });
    const n2 = n1.image(CH8.reflector(L2t), { color: K.pink, prime: '′', id: 'no-2', names: true });
    S.yt = { l1, l2, sq, P, no, n1, n2 };
    await ctx.play(AnimGroup([l1.show(), l2.show(), P.show()]));
    await ctx.play(sq.show());
    await ctx.play(no.show({ runTime: 0.8 }));
    await ctx.play(n1.arrive({ runTime: 1.3 }));
    await ctx.play(n2.arrive({ runTime: 1.3 }));
    const w = (S.opts = options(ctx, [{ id: 'a90', text: '90°' }, { id: 'a180', text: '180°' }, { id: 'a45', text: '45°' }], { markWrong: true }));
    await ctx.play(frame(ctx, ytBox(ctx), { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'a180' });
    say(ctx, YT_SAY[g] || YT_SAY.a180, 'Magnitude 180°: a half-turn.');
    await ctx.play(w.reveal('a180'));
    S.ytRays = [rayTo(YT.N), rayTo(() => n2.p('N'))];
    S.ytArc = arcAt(ctx, P0, YT.N, () => n2.p('N'), { rpx: ctx.narrow ? 30 : 36, color: K.pink, label: deg });
    await ctx.play(AnimGroup(S.ytRays.map((m) => Create(m, { runTime: 0.6 }))));
    await ctx.play(S.ytArc.show());
  });

  // ================================================================== your-turn-why: a half-turn
  beat('your-turn-why', {
    learn: 'A 180° rotation is a *half-turn*: each point lands straight across the center from where it started, just as far away.',
    teach: 'Half-turn: each point straight across P.',
    ask: 'Where does a half-turn about P put each point?',
    answer: 'Straight across P, just as far from it on the other side: P is the midpoint of each point and its image, as with N and N′, O and O′.',
  }, async (ctx) => {
    ctx.say();
    const y = S.yt;
    const old = S.opts ? others(ctx, [...y.l1.mobs, ...y.l2.mobs, ...arcMobs(y.sq), ...y.P.mobs, ...y.no.mobs, ...y.n1.mobs, ...y.n2.mobs, ...S.ytRays, ...arcMobs(S.ytArc)]) : [];
    S.opts = null;
    await ctx.play(AnimGroup([fadeAll([...old, ...y.n1.mobs, ...S.ytRays], 0.5), frame(ctx, ytBox(ctx), {}, 0.6)]));
    S.ytRays = null;
    S.across = [['N', 1], ['O', 2]].map(([k, n]) => {
      const p = y.no.p(k), q = y.n2.p(k);
      return { line: seg(p, q, { stroke: K.white, width: 2, z: 5 }), ticks: [CH5.ticks(ctx.scene, p, P0, n, { len: ctx.narrow ? 8 : 10, z: 9 }), CH5.ticks(ctx.scene, P0, q, n, { len: ctx.narrow ? 8 : 10, z: 9 })] };
    });
    for (const a of S.across) {
      await ctx.play(Create(a.line, { runTime: 0.8 }));
      await ctx.play(AnimGroup(a.ticks.map((k) => k.show())));
    }
  });

  // ================================================================== resolve: the tortoises, a half-turn about P
  beat('resolve', {
    learn: 'Back to the tortoises: perpendicular mirrors through P turn the top one 2 × 90° = 180°, onto the bottom one: a half-turn.',
    teach: 'Tortoises: a half-turn about P.',
    ask: 'What carries the top tortoise onto the bottom one, and why is it 180°?',
    answer: 'A half-turn about P: the composite of reflections through two perpendicular lines through P, a rotation of magnitude 2 × 90° = 180°.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    frameNow(ctx, tortBox(ctx), tagIns(ctx, 1));
    const t = (S.tt = tortoises(ctx));
    const m = (S.mir = tortMirrors(ctx, true));
    S.P = pinP(ctx);
    S.sq = AN.arc(ctx.scene, P0, [1, 0], [0, 1], { right: true, rpx: ctx.narrow ? 12 : 14, color: K.white, width: 1.5, label: '', z: 9 });
    await ctx.play(AnimGroup([t.top.show({ runTime: 0.8 }), t.bottom.show({ runTime: 0.8 }), m.l1.show(), m.l2.show(), S.P.show()]));
    await ctx.play(S.sq.show());
    S.f1 = t.top.image(CH8.reflector(L1t), { color: K.gold, names: false, id: 'fold-1', z: 5 });
    S.f2 = S.f1.image(CH8.reflector(L2t), { color: K.pink, names: false, id: 'fold-2', z: 5 });
    await ctx.play(S.f1.arrive({ runTime: 1.3 }));
    await ctx.play(S.f2.arrive({ runTime: 1.3 }));
    S.sum = label(ctx, `2 \\times 90^{\\circ} = \\textcolor{${K.pink}}{180^{\\circ}}`, tagAt(ctx, 0), K.white, { space: 'hud', align: 'left', size: ctx.narrow ? 16 : 18, z: 30 });
    await ctx.play(AnimGroup([Write(S.sum, { runTime: 0.8 }), S.f2.flash(), t.bottom.flash()]));
  });

  // ================================================================== takeaway
  const KEEP = [
    'A *rotation* is the composite of two reflections through intersecting lines: a turn about the point where they cross, its *center*.',
    'Its *magnitude*, the angle every point turns through, is twice x, the acute (or right) angle between the mirrors: ∡APG = 2x.',
    'Every rotation is an isometry. The turn runs from the first mirror toward the second.',
  ];
  beat('takeaway', {
    learn: 'Keep these: a rotation is two reflections through crossing mirrors; it turns twice their angle x and keeps every distance.',
    teach: 'Takeaway: rotation, center, magnitude 2x.',
    ask: 'What are the things to keep from this lesson?',
    answer: 'A rotation is the composite of two reflections through intersecting lines, a turn about their crossing point (the center); its magnitude is twice x, the acute (or right) angle between the mirrors, ∡APG = 2x; every rotation is an isometry, and the turn runs from the first mirror toward the second.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  // ================================================================== teaser: two horses and two riders
  beat('teaser', {
    learn: 'Next: an old puzzle with two horses and two riders. One horse looks like a turned copy of the other. Are the two horses congruent?',
    teach: 'Next: Congruence and Isometries.',
    ask: 'One horse looks like a turned copy of the other. Are the two horses congruent?',
    answer: 'The next lesson extends the word congruent beyond polygons: two figures are congruent when an isometry carries one onto the other, as a half-turn does here.',
  }, async (ctx) => {
    await wipe(ctx);
    tints(ctx, []);
    ctx.say();
    const n = ctx.narrow;
    frameNow(ctx, n ? TEASE.boxNarrow : TEASE.box);
    const h1 = CH8.figure(ctx.scene, FIG.horseSpec('horse-1'), { width: n ? 1.6 : 2, z: 4 });
    const h2 = CH8.figure(ctx.scene, FIG.horseSpec('horse-2', true), { width: n ? 1.6 : 2, z: 4 });
    const c = n ? TEASE.cardNarrow : TEASE.card, at = n ? TEASE.riderNarrow : TEASE.rider;
    const card = new PathMob([[c[0], c[1]], [c[2], c[1]], [c[2], c[3]], [c[0], c[3]]], { closed: true, stroke: K.muted, width: 1.5, z: 2, join: 'miter' });
    const r1 = CH8.figure(ctx.scene, FIG.riderSpec('rider-1', at), { width: n ? 1.6 : 2, z: 4 });
    const r2 = CH8.figure(ctx.scene, FIG.riderSpec('rider-2', at, true), { width: n ? 1.6 : 2, z: 4 });
    await ctx.play(h1.show({ runTime: 1 }));
    await ctx.play(h2.show({ runTime: 1 }));
    await ctx.play(AnimGroup([Create(card, { runTime: 0.8 }), r1.show({ runTime: 0.9 }), r2.show({ runTime: 0.9 })]));
  });

  root.LESSON = {
    title: 'Rotations', beats,
    tint: [['ℓ₁', K.lav, 'text'], ['\\ell_1', K.lav, 'tex'], ['ℓ₂', K.peri, 'text'], ['\\ell_2', K.peri, 'tex'],
      ['x', K.teal], ['2x', K.pink], ['∡APG', K.pink, 'text'], ['\\measuredangle APG', K.pink, 'tex']],
  };
})(window);
