// "Direct Proof: Arguments with Several Premises": the opening quote, then 13 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: the first hypothesis of a proof (quantity a) is teal and its last conclusion (quantity g) gold, in every sentence and letter;
// middle links are white. In the driver puzzle "front-wheel drive" is teal and "expensive" gold. Green and red only mean right and wrong.
// Each beat clears the stage itself (or says what it keeps), so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Text, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, PathMob } = E;
  const FG = root.FIG;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote
  const W_ = K.text;
  const TEAL = K.a, GOLD = K.g;
  const tc = (s) => `[${TEAL}|${s}]`, gc = (s) => `[${GOLD}|${s}]`; // colored words inside a chain node

  // ---------------------------------------------------------------- the words of the lesson
  // the six links of the machine: the conclusion of each is the hypothesis of the next
  const EVENTS = ['the man pushes the wheelbarrow', 'the pulley turns the kicking wheel', 'the bear eats the doll', 'the string is pulled',
    'the toy bird asks “Do you love me?”', 'the love-bird nods', 'the fan blows a breeze on his face'];
  const LINKS = EVENTS.slice(0, 6).map((e, i) => {
    const hyp = i === 0 ? tc(e) : e, con = i === 5 ? gc(EVENTS[6]) : EVENTS[i + 1];
    return { id: 'l' + (i + 1), text: `If ${hyp}, ${con}.` };
  });
  const THEOREM_WORDS = `If ${tc(EVENTS[0])}, ${gc(EVENTS[6])}.`;
  // the eclipse proof (one link is missing)
  const ECLIPSE = [
    { id: 'e1', text: `If ${tc('there is a total eclipse')}, the sky becomes dark.` },
    { id: 'gap', text: '?' },
    { id: 'e3', text: 'If crickets think it is night, they start chirping.' },
    { id: 'e4', text: 'If crickets start chirping, the chirps give the temperature.' },
    { id: 'e5', text: `If the chirps give the temperature, ${gc('no thermometer is needed')}.` },
  ];
  // on a phone only the gap and its two neighbors are boxed (all a guess needs); a short line stands for the rest of the proof
  const ECLIPSE_NARROW = [ECLIPSE[0], ECLIPSE[1], ECLIPSE[2]];
  const GAP_FILL = 'If the sky becomes dark, crickets think it is night.';
  const MISSING_OPTS = [
    { id: 'm1', text: GAP_FILL },
    { id: 'm2', text: 'If the sky becomes dark, the temperature drops.' },
    { id: 'm3', text: 'If crickets chirp, the sun comes back.' },
  ];
  // the Dallas statements, in the right order
  const DALLAS = [
    { id: 'q2', text: `If you go to ${tc('Dallas')}, you take a plane.` },
    { id: 'q1', text: 'If you take a plane, you go to the airport.' },
    { id: 'q4', text: 'If you go to the airport, you see the cabs lined up.' },
    { id: 'q3', text: `If you see the cabs lined up, you see ${gc('rows of yellow taxis')}.` },
  ];
  // while the learner orders them the statements are plain white: the colors would give away which one is first and which last
  const DALLAS_PLAIN = DALLAS.map((d) => ({ id: d.id, text: d.text.replace(/\[#[0-9a-f]+\|([^\]]*)\]/gi, '$1') }));
  const DALLAS_RIGHT = ['q2', 'q1', 'q4', 'q3'];
  const DALLAS_SCRAMBLE = ['q3', 'q1', 'q4', 'q2'];
  const DALLAS_THEOREM = `If you go to ${tc('Dallas')}, you see ${gc('rows of yellow taxis')}.`;
  // the babies puzzle: the three sentences as written, then as if-thens, then in chain order
  const CROC_RAW = ['Babies are illogical.', 'Nobody is despised who can manage a crocodile.', 'Illogical persons are despised.'];
  const CROC_IF = [`If you are ${tc('a baby')}, you are illogical.`, 'If you can manage a crocodile, you are not despised.', 'If you are illogical, you are despised.'];
  const CROC_FLIP = `If you are despised, ${gc('you cannot manage a crocodile')}.`;
  const CROC_THEOREM = `If you are ${tc('a baby')}, ${gc('you cannot manage a crocodile')}.`;
  // the driver's five beliefs
  const BELIEFS = [
    [['A ', W_], ['front-wheel drive', TEAL], [' grips the road well.', W_]],
    [['A heavy car must have good brakes.', W_]],
    [['A powerful car is always ', W_], ['expensive', GOLD], ['.', W_]],
    [['Light cars don’t grip the road well.', W_]],
    [['A low-powered car can’t have good brakes.', W_]],
  ];
  const CAR = [
    { id: 'b1', text: `If a car is ${tc('front-wheel drive')}, it grips the road well.` },
    { id: 'b4', text: 'If a car is light, it does not grip the road well.' },
    { id: 'b2', text: 'If a car is heavy, it has good brakes.' },
    { id: 'b5', text: 'If a car is low-powered, it has no good brakes.' },
    { id: 'b3', text: `If a car is powerful, it is ${gc('expensive')}.` },
  ];
  const CAR_FLIP4 = 'If a car grips the road well, it is not light, so it is heavy.';
  const CAR_FLIP5 = 'If a car has good brakes, it is not low-powered, so it is powerful.';

  // ---------------------------------------------------------------- helpers
  const fs = (ctx) => (ctx.narrow ? 15 : 18); // body text, in px before teaching mode scales it
  // the free part of the stage in px, between the side zones and the caption and top bands
  function area(ctx) {
    const i = ctx.insets, w = ctx.size.w, h = ctx.size.h;
    return { x0: i.left + 8, x1: w - i.right - 8, y0: i.top + 6, y1: h - i.bottom - 6, cx: (i.left + w - i.right) / 2, w: w - i.left - i.right - 16 };
  }
  // fade out everything on the stage (a new scene begins), except `keep`
  async function wipe(ctx, runTime = 0.6, keep = []) {
    const kept = new Set(keep.flat(Infinity));
    const list = ctx.scene.mobs.filter((m) => !kept.has(m));
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  // A colored sentence of wrapped words, placed with its top edge at at[1] (centered on at[0], or from at[0] when align is 'left').
  // parts: [[text, color], ...]; a part that starts without a space is glued to the word before it.
  function rich(ctx, parts, at, o = {}) {
    const ui = ctx.uiScale, size = o.size ?? fs(ctx), px = size * ui, width = o.width ?? area(ctx).w, align = o.align || 'center';
    const space = px * 0.3, lh = px * 1.5;
    const units = [];
    let cur = null;
    for (const [txt, color] of parts) {
      for (const piece of txt.match(/\s+|\S+/g) || []) {
        if (/^\s+$/.test(piece)) { cur = null; continue; }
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
    const mobs = [];
    let minX = Infinity, maxX = -Infinity;
    lines.forEach((ln, i) => {
      let x = align === 'left' ? at[0] : at[0] - ln.w / 2;
      const yc = at[1] + i * lh + lh / 2;
      ln.units.forEach((u, k) => {
        if (k) x += space;
        for (const t of u) {
          const m = Text(t.text, { space: 'hud', at: [x + t.w / 2, yc], size, color: t.color, z: 30 });
          mobs.push(m);
          minX = Math.min(minX, x); maxX = Math.max(maxX, x + t.w);
          x += t.w;
        }
      });
    });
    const it = { mobs, h: lines.length * lh, lines: lines.length, x0: minX, x1: maxX };
    it.show = () => LaggedStart(mobs.map((m) => Write(m, { runTime: 0.4 })), { lagRatio: Math.min(0.3, 1.6 / Math.max(1, mobs.length)) });
    return it;
  }
  // a plain text row, centered, with its top edge at y (px)
  const row = (ctx, s, y, o = {}) => {
    const px = (o.size ?? fs(ctx)) * ctx.uiScale, h = W.measure(s, { size: px }).h;
    const m = Text(s, { space: 'hud', at: [o.x ?? area(ctx).cx, y + h / 2], size: o.size ?? fs(ctx), color: o.color || W_, z: 30 });
    return { m, h };
  };
  // build a widget (a chain) whose free area starts `px` lower: the area is read when the widget is made
  function lowered(ctx, px, make) {
    const sc = ctx.scene, saved = sc.baseInsets;
    sc.baseInsets = Object.assign({}, saved, { top: saved.top + px });
    try { return make(); } finally { sc.baseInsets = saved; }
  }
  // an arrow between two chain boxes (hud rects), drawn like the chain's own arrows
  function arrowBetween(ctx, ra, rb) {
    const ui = ctx.uiScale, k = 7 * ui;
    const dx = (rb.x + rb.w / 2) - (ra.x + ra.w / 2), dy = (rb.y + rb.h / 2) - (ra.y + ra.h / 2);
    let p, q, d;
    if (Math.abs(dy) > Math.abs(dx) * 0.6 && Math.abs(dy) > 8) {
      const s = dy > 0 ? 1 : -1;
      p = [ra.x + ra.w / 2, s > 0 ? ra.y + ra.h + 4 : ra.y - 4]; q = [rb.x + rb.w / 2, s > 0 ? rb.y - 4 : rb.y + rb.h + 4]; d = [0, s];
    } else {
      const s = dx > 0 ? 1 : -1;
      p = [s > 0 ? ra.x + ra.w + 4 : ra.x - 4, ra.y + ra.h / 2]; q = [s > 0 ? rb.x - 4 : rb.x + rb.w + 4, rb.y + rb.h / 2]; d = [s, 0];
    }
    const h = (da) => { const a = Math.atan2(d[1], d[0]) + da; return [q[0] - k * Math.cos(a), q[1] - k * Math.sin(a)]; };
    return new PathMob([p, q, h(0.5), q, h(-0.5)], { space: 'hud', stroke: '#aaaaaa', width: 1.5, z: 28 });
  }
  // a flip mark at the top right of a chain box (follows the box)
  const flipMark = (ctx, ch, id) => Text('↺', { space: 'hud', at: () => { const r = ch.box(id); return [r.x + r.w - 10 * ctx.uiScale, r.y + 4 * ctx.uiScale]; }, size: (ctx.narrow ? 14 : 17) * 0.9, color: W_, z: 33 });
  // frame the world region: animated while playing, at once while a beat is rebuilt
  const reframe = (ctx, region, o) => { if (ctx.instant) { ctx.frameNow(region, o); return null; } return ctx.frame(region, o); };
  // chain.collapse leaves the arrows between the collapsed boxes on the stage: fade them out with the collapse
  const collapse = (ctx, ch, a, b, text) => {
    const arrows = ch.mobs.filter((m) => m instanceof PathMob && m.space === 'hud' && m.scene && (m.style.stroke === '#aaaaaa' || m.style.stroke === '#ffffff'));
    return AnimGroup([FadeOut(arrows, { runTime: 0.6 }), ch.collapse(a, b, text)]);
  };
  // the lowest edge (hud px) that the boxes `ids` of a chain reach
  const chainBottom = (ch, ids) => Math.max(...ids.map((id) => { const r = ch.box(id); return r.y + r.h; }));
  // take a widget's mobs off the stage again (a size that did not fit)
  const dropWidget = (ctx, w) => { const list = (w.mobs || []).filter((m) => m.scene); if (list.length) ctx.scene.remove(...list); };
  const CROC_BOX = (ctx) => (ctx.narrow ? [-3.6, -1.3, 3.6, 1.3] : [-5, -1.3, 5, 1.3]);
  const chainSize = (ctx) => (ctx.narrow ? 14 : 16);

  // 2 ------------------------------------------------------------------
  beat('machine', {
    learn: 'A machine for keeping cool. Push the wheelbarrow, and a pulley, a kicking wheel, a bear, two birds and a fan do the rest.',
    teach: 'A machine for keeping cool.',
    ask: 'What does the man have to do to get a breeze?',
    answer: 'Push the wheelbarrow; the machine does the rest.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const M = (S.M = FG.machine(ctx));
    ctx.frameNow(M.box, { pad: 10 });
    await ctx.play(M.drawOn());
  });

  // 3 ------------------------------------------------------------------
  beat('run', {
    learn: 'Watch it run. Each part sets off the next: wheel, bear, string, toy bird, love-bird, fan. The breeze reaches the man’s face.',
    teach: 'The machine runs.',
    ask: 'How many steps are there between the push and the breeze?',
    answer: 'Six cause-and-effect steps.',
  }, async (ctx) => {
    ctx.say();
    await S.M.run(ctx);
  });

  // 4 ------------------------------------------------------------------
  beat('sure-guess', {
    learn: 'Without trying it, can you be sure a push will always bring a breeze? Tap your answer.',
    teach: 'Tap: can you be sure?',
    ask: 'What would make the result certain?',
    answer: 'Every step being certain: if each event always causes the next, the push always causes the breeze.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'links', text: 'Yes, if every step always works.' }, { id: 'tests', text: 'Only by testing it many times.' }], { size: n ? 15 : 17 }));
    const M = (S.M = FG.machine(ctx));
    ctx.frameNow(M.box, { insets: w.inset(), pad: 10 });
    await ctx.play(M.drawOn({ lag: 0.2 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'links' });
    const ok = pick === 'links';
    ctx.say(ok ? 'Yes. If every step is certain, the first event forces the last, every time. That’s what a proof does.'
      : 'Testing many times makes the breeze likely, not sure. If every step is certain, the push forces the breeze.', 'Certain steps make a sure result.');
    const ticks = (S.ticks = M.ticks());
    await ctx.play(w.reveal('links'));
    await ctx.play(LaggedStart(ticks.map((t) => Write(t, { runTime: 0.4 })), { lagRatio: 0.45 }));
  });

  // 5 ------------------------------------------------------------------
  beat('links', {
    learn: 'Write it as if-thens. Each conclusion is the next hypothesis, so six statements link into one chain.',
    teach: 'Six linked if-thens.',
    ask: 'What do neighboring statements have in common?',
    answer: 'The conclusion of each is the hypothesis of the next.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, M = S.M;
    await wipe(ctx, 0.7, n ? [] : [M.all]);
    // on a phone the six-box column shrinks until its last box ends inside the screen
    const ui = ctx.uiScale, limit = ctx.size.h - ctx.insets.bottom - 4 * ui;
    const sizes = n ? [14, 13, 12, 11, 10] : [chainSize(ctx)];
    let ch;
    for (const sz of sizes) {
      ch = LG.chain(ctx.scene, LINKS, { place: n ? 'top' : 'bottom', size: sz });
      if (chainBottom(ch, LINKS.map((l) => l.id)) <= limit) break;
    }
    S.chain = ch;
    if (!n) await ctx.play(reframe(ctx, M.box, { insets: ch.inset(), pad: 8, runTime: 0.9 }));
    for (let i = 0; i < LINKS.length; i++) {
      await ctx.play(ch.show({ upTo: i }));
      if (i > 0) await ctx.play(ch.flash(LINKS[i].id));
    }
  });

  // 6 ------------------------------------------------------------------
  beat('letters', {
    learn: 'Name each event with a letter: a → b, b → c, on to f → g. The middle letters drop out, leaving a → g: push, and get a breeze.',
    teach: 'Six links collapse to a → g.',
    ask: 'What is the conclusion in words?',
    answer: 'If the man pushes the wheelbarrow, the fan blows a breeze on his face.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ch = S.chain, M = S.M;
    const L = 'abcdefg';
    const map = {};
    LINKS.forEach((l, i) => {
      const a = i === 0 ? `\\textcolor{${TEAL}}{a}` : L[i], b = i === 5 ? `\\textcolor{${GOLD}}{g}` : L[i + 1];
      map[l.id] = { text: `${a}\\to ${b}`, tex: true };
    });
    await ctx.play(ch.relabel(map));
    if (!n) await ctx.play(reframe(ctx, M.box, { insets: ch.inset(), pad: 8, runTime: 0.7 }));
    await ctx.wait(0.5);
    await ctx.play(collapse(ctx, ch, 'l1', 'l6', `[${TEAL}|a] → [${GOLD}|g]`));
    if (!n) await ctx.play(reframe(ctx, M.box, { insets: ch.inset(), pad: 8, runTime: 0.7 }));
    await ctx.wait(0.7);
    await ctx.play(ch.relabel({ 'l1+l6': { text: THEOREM_WORDS, tex: false } }));
    if (!n) await ctx.play(reframe(ctx, M.box, { insets: ch.inset(), pad: 8, runTime: 0.7 }));
  });

  // a square bracket under (or over) a span, in hud px
  const bracket = (x0, x1, y, down = true) => new PathMob([[x0, y], [x0, y + (down ? 7 : -7)], [x1, y + (down ? 7 : -7)], [x1, y]], { space: 'hud', stroke: K.muted, width: 1.5, z: 28 });

  // 7 ------------------------------------------------------------------
  beat('theorem', {
    learn: 'Six premises; a → g is the conclusion. A statement proved by deduction from accepted ones is a theorem. This is a direct proof.',
    teach: 'Premises, theorem, direct proof.',
    ask: 'What is a theorem?',
    answer: 'A statement proved by reasoning deductively from statements already accepted.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale, gap = 10 * ui;
    const size = n ? 17 : 22;
    let y = A.y0 + (n ? 4 : 10) * ui;
    const top = row(ctx, 'direct proof', y, { size: n ? 19 : 25 });
    y += top.h + gap * 1.6;
    let prem;
    if (n) { // two rows of three pairs, so no pair is cut in the middle
      const r1 = rich(ctx, [['a', TEAL], [' → b,  b → c,  c → d,', W_]], [A.cx, y], { size, width: A.w });
      const r2 = rich(ctx, [['d → e,  e → f,  f → ', W_], ['g', GOLD]], [A.cx, y + r1.h], { size, width: A.w });
      prem = { h: r1.h + r2.h, x0: Math.min(r1.x0, r2.x0), x1: Math.max(r1.x1, r2.x1), show: () => LaggedStart([r1.show(), r2.show()], { lagRatio: 0.7 }) };
    } else prem = rich(ctx, [['a', TEAL], [' → b,  b → c,  c → d,  d → e,  e → f,  f → ', W_], ['g', GOLD]], [A.cx, y], { size, width: Math.min(A.w, 640 * ui) });
    y += prem.h + 2;
    const b1 = bracket(prem.x0, prem.x1, y);
    y += 12 * ui;
    const l1 = row(ctx, 'six premises', y, { size: n ? 15 : 18, color: K.muted });
    y += l1.h + gap * 2;
    const conc = rich(ctx, [['a', TEAL], [' → ', W_], ['g', GOLD]], [A.cx, y], { size: n ? 24 : 30 });
    y += conc.h + 2;
    const b2 = bracket(conc.x0, conc.x1, y);
    y += 12 * ui;
    const l2 = row(ctx, 'the conclusion', y, { size: n ? 15 : 18, color: K.muted });
    y += l2.h + gap;
    const thm = row(ctx, 'a theorem', y, { size: n ? 19 : 24 });
    await ctx.play(prem.show());
    await ctx.play(Create(b1, { runTime: 0.5 }), Write(l1.m, { runTime: 0.7 }));
    await ctx.wait(0.3);
    await ctx.play(conc.show());
    await ctx.play(Create(b2, { runTime: 0.5 }), Write(l2.m, { runTime: 0.7 }));
    await ctx.wait(0.3);
    await ctx.play(Write(thm.m, { runTime: 0.8 }));
    await ctx.wait(0.3);
    await ctx.play(Write(top.m, { runTime: 0.9 }));
  });

  // 8 ------------------------------------------------------------------
  beat('missing', {
    learn: 'A proof with a link missing. Which statement fills the gap? Tap it.',
    teach: 'Tap the missing link.',
    ask: 'How do you know what the missing statement must say?',
    answer: 'Its hypothesis must be the conclusion before it, and its conclusion must be the hypothesis after it.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const nodes = n ? ECLIPSE_NARROW : ECLIPSE, ids = nodes.map((x) => x.id);
    const solved = nodes.map((x) => (x.id === 'gap' ? { id: 'gap', text: GAP_FILL } : x)); // what the chain looks like after the reveal
    // type sizes [theorem, chain, answers]: the first set that keeps the whole proof above the answers is used
    const tiers = n ? [[15, 13, 14], [13, 11, 12], [12, 10, 11], [11, 9, 10]] : [[18, 15, 15], [16, 13, 14]];
    let thm, w, ch, tailY = 0, cs = 0;
    for (let i = 0; i < tiers.length; i++) {
      const [ts, c, os] = tiers[i];
      thm = rich(ctx, [['If ', W_], ['there is a total eclipse', TEAL], [', ', W_], ['the temperature can be found without a thermometer', GOLD], ['.', W_]], [A.cx, A.y0 + 2], { size: ts, width: Math.min(A.w, 760 * ui) });
      const T = Math.ceil(thm.h + 12 * ui);
      w = W.options(ctx.scene, MISSING_OPTS, n ? { size: os, maxBox: 290 } : { size: os, layout: 'row', maxBox: 270 });
      ch = lowered(ctx, T, () => LG.chain(ctx.scene, nodes, { place: 'top', size: c }));
      const probe = lowered(ctx, T, () => LG.chain(ctx.scene, solved, { place: 'top', size: c }));
      cs = c;
      tailY = chainBottom(probe, ids) + 10 * ui;
      const need = tailY + (n ? c * 1.5 * ui : 0);
      const limit = Math.min(...MISSING_OPTS.map((o) => w.rect(o.id).y)) - 8 * ui;
      if (need <= limit || i === tiers.length - 1) break;
      dropWidget(ctx, w);
    }
    // on a phone a short line stands for the links after the gap
    const tail = n ? rich(ctx, [['… so ', K.muted], ['no thermometer is needed', GOLD], ['.', K.muted]], [A.cx, tailY], { size: cs }) : null;
    const gapFrame = ch.mobs.find((m) => m.attrs && m.attrs['data-link'] === 'gap');
    gapFrame.set({ stroke: K.muted, dash: '5 4' });
    // a small eclipse and a cricket beside the theorem (on a phone there is no room for them)
    const pic = n ? [] : [art(FG.ART.eclipse, { at: [thm.x0 - 50 * ui, A.y0 + 2 + thm.h / 2], h: 38 * ui, hud: true }), art(FG.ART.cricket, { at: [thm.x1 + 50 * ui, A.y0 + 2 + thm.h / 2], h: 38 * ui, hud: true })];
    await ctx.play(thm.show());
    await ctx.play(ch.show());
    if (tail) await ctx.play(tail.show());
    if (pic.length) await ctx.play(AnimGroup(pic.map((p) => Create(p, { runTime: 0.9 }))));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'm1' });
    const ok = pick === 'm1';
    ctx.say(ok ? 'Yes. It must start with “sky dark” and end with “crickets think it’s night”, so it hooks onto both neighbors.'
      : 'True or not, it doesn’t connect. The gap needs a statement that starts with “sky dark” and ends with “crickets think it’s night”.', 'The link must hook both neighbors.');
    await ctx.play(w.reveal('m1'));
    gapFrame.set({ stroke: K.truth, dash: null, width: 2.5 });
    await ctx.play(ch.relabel({ gap: { text: GAP_FILL } }));
    await ctx.play(ch.flash('gap'), ch.flash('e3'));
  });

  // 9 ------------------------------------------------------------------
  beat('order', {
    learn: 'These four belong in one chain. Tap them in order, first link first.',
    teach: 'Tap the four statements in order.',
    ask: 'What theorem do the four statements prove?',
    answer: 'If you go to Dallas, you see rows of yellow taxis.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    // smaller type on a phone in teaching mode: the four slots and the four loose statements must both fit under each other
    const ch = (S.chain = LG.chain(ctx.scene, DALLAS_PLAIN, { place: 'top', size: ctx.narrow ? (ctx.uiScale > 1 ? 12 : 14) : chainSize(ctx) }));
    const w = (S.order = ch.order({ scramble: DALLAS_SCRAMBLE }));
    // the chain's ordering game starts a new slide on every tap and crashes when two slides overlap (a quick second tap):
    // finish any slide that is still running before each tap is handled
    for (const f of ch.mobs.filter((m) => m.attrs && m.attrs['data-link'] && m.el)) {
      for (const ev of ['click', 'keydown']) f.el.addEventListener(ev, () => ctx.scene.fastForward(), true);
    }
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: DALLAS_RIGHT.slice() });
    const ok = pick.join() === DALLAS_RIGHT.join();
    ctx.say(ok ? 'Yes: Dallas, plane, airport, cabs, taxis. The chain proves that if you go to Dallas, you see rows of yellow taxis.'
      : 'Start with the link whose hypothesis appears nowhere else: Dallas. Then plane, airport, cabs, taxis.', 'Dallas, plane, airport, cabs, taxis.');
    if (ok) await ctx.play(w.reveal(DALLAS_RIGHT));
    else w.reveal(DALLAS_RIGHT); // records the verdict; the widget's own long line is replaced by a short readable one below
    if (ok) {
      await ctx.wait(0.4);
      await ctx.play(ch.relabel({ q2: { text: DALLAS[0].text }, q3: { text: DALLAS[3].text } })); // the colors arrive with the answer
      await ctx.play(collapse(ctx, ch, 'q2', 'q3', DALLAS_THEOREM));
    } else {
      const A = area(ctx), ui = ctx.uiScale;
      const bottom = chainBottom(ch, DALLAS_RIGHT);
      const right = rich(ctx, [['Dallas → plane → airport → cabs → taxis', K.truth]], [A.cx, bottom + 14 * ui], { size: fs(ctx) });
      const t = rich(ctx, [['So: if you go to ', W_], ['Dallas', TEAL], [', you see ', W_], ['rows of yellow taxis', GOLD], ['.', W_]], [A.cx, bottom + 14 * ui + right.h + 6 * ui], { size: fs(ctx) });
      await ctx.play(right.show());
      await ctx.play(t.show());
    }
  });

  // 10 -----------------------------------------------------------------
  beat('confess', {
    learn: 'I have to confess: proofs rarely come this tidy. Remember the opening quote? Lewis Carroll scrambled it on purpose.',
    teach: 'A scrambled proof.',
    ask: 'Why is this proof hard to follow?',
    answer: 'Its sentences are not in if-then form and not in order.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale, size = n ? 16 : 19, gap = 6 * ui;
    const thm = rich(ctx, [['Theorem: ', K.muted], ['Babies cannot manage crocodiles.', W_]], [A.cx, A.y0 + 4], { size: n ? 16 : 20 });
    let y = A.y0 + 4 + thm.h + 12 * ui;
    const sent = CROC_RAW.map((s) => { const r = rich(ctx, [[s, W_]], [A.cx, y], { size, width: Math.min(A.w, 700 * ui) }); y += r.h + gap; return r; });
    const T = Math.ceil(y - A.y0 + 4 * ui);
    const baby = art(FG.ART.baby, { at: [-2.0, 0], h: 2.4 }), croc = art(FG.ART.croc, { at: [2.0, 0], h: 2.4, w: 3.2 });
    ctx.frameNow(CROC_BOX(ctx), { insets: { top: T }, pad: 6 });
    await ctx.play(thm.show());
    await ctx.play(LaggedStart(sent.map((r) => r.show()), { lagRatio: 0.6 }));
    await ctx.play(LaggedStart([Create(baby, { runTime: 1 }), Create(croc, { runTime: 1.1 })], { lagRatio: 0.3 }));
  });

  // 11 -----------------------------------------------------------------
  beat('crocodiles', {
    learn: 'Rewrite each as an if-then, flip the crocodile one to its contrapositive, and reorder: baby, illogical, despised, no crocodiles.',
    teach: 'Rewrite, flip one, reorder.',
    ask: 'Why may we replace the crocodile sentence with its contrapositive?',
    answer: 'A statement and its contrapositive are equivalent.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow;
    const ch = (S.chain = LG.chain(ctx.scene, CROC_RAW.map((t, i) => ({ id: 'p' + (i + 1), text: t })), { place: 'top', size: chainSize(ctx), arrows: false }));
    const baby = art(FG.ART.baby, { at: [-2.0, 0], h: 2.4 }), croc = art(FG.ART.croc, { at: [2.0, 0], h: 2.4, w: 3.2 });
    const fit = () => ({ insets: { top: ch.inset().top + (n ? 60 : 30) }, pad: 6 });
    ctx.frameNow(CROC_BOX(ctx), fit());
    await ctx.play(ch.show(), AnimGroup([Create(baby, { runTime: 0.8 }), Create(croc, { runTime: 0.8 })]));
    await ctx.wait(0.4);
    await ctx.play(ch.relabel({ p1: { text: CROC_IF[0] }, p2: { text: CROC_IF[1] }, p3: { text: CROC_IF[2] } }));
    await ctx.play(reframe(ctx, CROC_BOX(ctx), Object.assign(fit(), { runTime: 0.5 })));
    await ctx.wait(0.4);
    const mA = flipMark(ctx, ch, 'p2');
    await ctx.play(ch.relabel({ p2: { text: CROC_FLIP } }), Write(mA, { runTime: 0.6 }));
    await ctx.wait(0.5);
    // reorder: the second and third boxes trade statements, and the flip mark follows its statement
    const mB = flipMark(ctx, ch, 'p3');
    await ctx.play(AnimGroup([ch.relabel({ p2: { text: CROC_IF[2] }, p3: { text: CROC_FLIP } }), FadeOut(mA, { runTime: 0.4 }), Write(mB, { runTime: 0.8 })]));
    await ctx.wait(0.3);
    const ids = ['p1', 'p2', 'p3'];
    const arrows = [0, 1].map((k) => arrowBetween(ctx, ch.box(ids[k]), ch.box(ids[k + 1])));
    await ctx.play(LaggedStart(arrows.map((a) => Create(a, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.wait(0.5);
    await ctx.play(FadeOut(arrows, { runTime: 0.4 }), FadeOut(mB, { runTime: 0.4 }));
    await ctx.play(collapse(ctx, ch, 'p1', 'p3', CROC_THEOREM));
  });

  // 12 -----------------------------------------------------------------
  beat('your-turn', {
    learn: 'Your turn. A driver believes these five things. Does it make sense for this driver to buy a cheap front-wheel drive?',
    teach: 'Your turn: a cheap front-wheel drive?',
    ask: 'Is it logical for the driver to buy a cheap front-wheel drive?',
    answer: 'No. Front-wheel drive → grips well → not light (contrapositive), so heavy → good brakes → not low-powered (contrapositive), so powerful → expensive.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale, size = n ? 14 : 17, gap = 3 * ui;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'yes', text: 'Yes, it makes sense.' }, { id: 'no', text: 'No, it contradicts the beliefs.' }], { size: n ? 15 : 17, markWrong: true }));
    let y = A.y0 + 2;
    const lines = BELIEFS.map((p) => { const r = rich(ctx, p, [A.cx, y], { size, width: Math.min(A.w, 700 * ui) }); y += r.h + gap; return r; });
    const T = Math.ceil(y - A.y0 + 6 * ui);
    const car = art(FG.ART.car, { at: [0, 0], h: 2.0, w: 2.4 });
    ctx.frameNow([-2.6, -1.1, 2.6, 1.1], { insets: { top: T, bottom: w.inset().bottom }, pad: 6 });
    await ctx.play(LaggedStart(lines.map((r) => r.show()), { lagRatio: 0.5 }));
    await ctx.play(Create(car, { runTime: 0.9 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'no' });
    const ok = pick === 'no';
    ctx.say(ok ? 'Right. Chain them, flipping two: front-wheel drive, grips, heavy, good brakes, powerful, expensive. A cheap one makes no sense.'
      : 'Tempting: no belief joins drive to price. But chain them, flipping two, and front-wheel drive ends at expensive.', 'Front-wheel drive → expensive.');
    await ctx.play(w.reveal('no'));
    await ctx.play(FadeOut([lines.map((r) => r.mobs), car], { runTime: 0.6 }));
    // the reveal chain shrinks until its last box (with the two flipped, longer statements) ends above the answers
    const flipped = CAR.map((c) => (c.id === 'b4' ? { id: 'b4', text: CAR_FLIP4 } : c.id === 'b5' ? { id: 'b5', text: CAR_FLIP5 } : c));
    const carIds = CAR.map((c) => c.id), optTop = Math.min(w.rect('yes').y, w.rect('no').y) - 8 * ui;
    let ch;
    for (const sz of (n ? [14, 13, 12, 11, 10] : [chainSize(ctx)])) {
      ch = LG.chain(ctx.scene, CAR, { place: 'top', size: sz });
      if (chainBottom(LG.chain(ctx.scene, flipped, { place: 'top', size: sz }), carIds) <= optTop) break;
    }
    S.chain = ch;
    await ctx.play(reframe(ctx, [-2.6, -1.1, 2.6, 1.1], { insets: { top: ch.inset().top, bottom: w.inset().bottom }, pad: 6, runTime: 0.8 }));
    await ctx.play(ch.show());
    await ctx.wait(0.3);
    await ctx.play(ch.flip('b4', CAR_FLIP4));
    await ctx.play(ch.flip('b5', CAR_FLIP5));
  });

  // 13 -----------------------------------------------------------------
  beat('resolve', {
    learn: 'Back to the machine. A direct proof is the same kind of thing: a chain of certain links, so the first statement always brings the last.',
    teach: 'The machine as a proof.',
    ask: 'What happens to a proof if one link is false?',
    answer: 'The conclusion is no longer guaranteed.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const chainParts = [['a', TEAL], [' → b → c → d → e → f → ', W_], ['g', GOLD]];
    // the proof's row shrinks until it stays on one line; everything under the machine is placed from measured heights
    let cs = n ? 17 : 22;
    for (const sz of (n ? [17, 16, 15, 14, 13, 12] : [22])) { cs = sz; if (rich(ctx, chainParts, [0, 0], { size: sz, width: A.w }).lines === 1) break; }
    const labSize = n ? 14 : 16, concSize = n ? 22 : 30, stSize = n ? 15 : 18;
    const labH = W.measure('the proof', { size: labSize * ui }).h;
    const rowH0 = rich(ctx, chainParts, [0, 0], { size: cs, width: A.w }).h;
    const conc0 = rich(ctx, [['a', TEAL], [' → ', W_], ['g', GOLD]], [0, 0], { size: concSize });
    const stText = W.measure('theorem', { size: stSize * ui });
    const stW = stText.w + 22 * ui, stH = stText.h + 8 * ui, pairGap = 18 * ui;
    const lastH = Math.max(conc0.h, stH);
    const blockH = labH + 4 * ui + rowH0 + 12 * ui + lastH;
    let y = A.y1 - blockH - 2 * ui;
    const lab = row(ctx, 'the proof', y, { size: labSize, color: K.muted });
    y += labH + 4 * ui;
    const chainRow = rich(ctx, chainParts, [A.cx, y], { size: cs, width: A.w });
    y += rowH0 + 12 * ui;
    const cw = conc0.x1 - conc0.x0, x0 = A.cx - (cw + pairGap + stW) / 2;
    const conc = rich(ctx, [['a', TEAL], [' → ', W_], ['g', GOLD]], [x0 + cw / 2, y + (lastH - conc0.h) / 2], { size: concSize });
    const fx = x0 + cw + pairGap, fy = y + (lastH - stH) / 2;
    const stamp = row(ctx, 'theorem', fy + 4 * ui, { size: stSize, x: fx + stW / 2 });
    const frame = W.rectMob([fx, fy, stW, stH], { z: 50, stroke: K.text });
    const T = Math.ceil(blockH + 16 * ui);
    const M = (S.M = FG.machine(ctx));
    ctx.frameNow(M.box, { insets: { bottom: T }, pad: 8 });
    await ctx.play(M.drawOn({ lag: 0.2 }));
    await M.run(ctx);
    await ctx.wait(0.3);
    await ctx.play(Write(lab.m, { runTime: 0.5 }));
    await ctx.play(chainRow.show());
    await ctx.play(conc.show());
    await ctx.play(Create(frame, { runTime: 0.5 }), Write(stamp.m, { runTime: 0.7 }));
  });

  // 14 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'Next: two doors. A lady waits behind one, a tiger behind the other, and one of the two signs lies. Which door?',
    teach: 'Next: Indirect Proof.',
    ask: 'How could two signs, one lying, tell you anything?',
    answer: 'By testing each door against the rule; the next lesson does it.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow;
    const dx = n ? 1.9 : 2.8, dh = n ? 3.4 : 3.8;
    const doors = [-dx, dx].map((x) => art(FG.ART.door, { at: [x, 0], h: dh, w: dh * 0.62 }));
    const wall = [FG.line([-dx * 2 - 1, -dh / 2], [dx * 2 + 1, -dh / 2], { stroke: K.muted, width: 1.6 })];
    const signs = [-dx, dx].map((x) => {
      const y = dh / 2 + 0.95, w = n ? 2.2 : 2.6, h = 1.2;
      const frame = FG.rect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, { stroke: K.text, width: 2, z: 5 });
      const squig = [0.28, -0.28].map((dy) => {
        const pts = []; for (let k = 0; k <= 16; k++) pts.push([x - w * 0.38 + (w * 0.76) * k / 16, y + dy + 0.07 * Math.sin(k * 1.4)]);
        return new PathMob(pts, { stroke: K.muted, width: 1.5, z: 5 });
      });
      return [frame, squig];
    });
    const man = art(FG.ART.young, { at: [0, -dh / 2 + 1.05], h: 2.1 });
    ctx.frameNow([-dx * 2 - 1, -dh / 2 - 0.2, dx * 2 + 1, dh / 2 + 1.7], { pad: 10 });
    await ctx.play(LaggedStart([Create(wall, { runTime: 0.5 }), ...doors.map((d) => Create(d, { runTime: 0.9 })), ...signs.map((s) => Create(s, { runTime: 0.7 }))], { lagRatio: 0.3 }));
    await ctx.play(Create(man, { runTime: 0.9 }));
  });

  root.LESSON = { title: 'Direct Proof: Arguments with Several Premises', beats };
})(window);
