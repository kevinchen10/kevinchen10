// "Direct Proof: Arguments with Several Premises": the opening quote, then 40 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them.
// Colors: the first if-part of a proof (quantity a) is teal and its last then-part (quantity g) gold, in every sentence and letter;
// middle links are white. In the driver puzzle "front-wheel drive" is teal and "expensive" gold. Green and red only mean right and wrong.
// The captions use the same colors (LESSON.tint, then ctx.tint as each proof comes and goes): a letter or phrase drawn teal or gold on
// screen is that color in the words too, never more than two tinted quantities in one caption.
// The conclusion a → g is built from the premises: a and the arrow leave the first premise, g the last (TransformMatchingTex).
// Before the crocodile statement is flipped, the learner is asked which of its three relatives (converse, inverse, contrapositive)
// says the same thing, so the flip arrives as the answer to a need, not as a rule.
// Each beat clears the stage itself (or says what it keeps), so replaying the beats up to any step always rebuilds the same picture.
(function (root) {
  const { Text, Label, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Indicate, PathMob, TransformMatchingTex } = E;
  const FG = root.FIG;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote
  const W_ = K.text;
  const TEAL = K.a, GOLD = K.g;
  const tc = (s) => `[${TEAL}|${s}]`, gc = (s) => `[${GOLD}|${s}]`; // colored words inside a chain node
  const TA = `\\textcolor{${TEAL}}{a}`, TG = `\\textcolor{${GOLD}}{g}`; // the letters a and g in KaTeX
  // caption tints: each list is added by the beat that first draws its words in color and taken away when that proof leaves the stage
  // (the letters a and g are tinted only inside $...$, so the word "a" stays white)
  const TT = {
    letters: [['a', TEAL, 'tex'], ['g', GOLD, 'tex']],
    eclipse: [['total eclipse', TEAL, 'text'], ['without a thermometer', GOLD, 'text']],
    dallas: [['Dallas', TEAL, 'text'], ['rows of yellow taxis', GOLD, 'text']],
    croc: [['a baby', TEAL, 'text'], ['cannot manage a crocodile', GOLD, 'text'], ['can’t manage a crocodile', GOLD, 'text']],
    car: [['front-wheel drive', TEAL, 'text'], ['expensive', GOLD, 'text']],
  };
  const off = (list) => list.map(([p]) => [p, null]);

  // ---------------------------------------------------------------- the words of the lesson
  // the six links of the machine: the then-part of each is the if-part of the next
  const EVENTS = ['the man pushes the wheelbarrow', 'the pulley spins the kicking wheel', 'the bear eats the doll', 'the string is pulled',
    'the toy bird asks “Do you love me?”', 'the love-bird nods', 'the fan blows a breeze on his face'];
  const LINKS = EVENTS.slice(0, 6).map((e, i) => {
    const hyp = i === 0 ? tc(e) : e, con = i === 5 ? gc(EVENTS[6]) : EVENTS[i + 1];
    return { id: 'l' + (i + 1), text: `If ${hyp}, ${con}.` };
  });
  const THEOREM_WORDS = `If ${tc(EVENTS[0])}, ${gc(EVENTS[6])}.`;
  // the chain row: on a laptop the boxes stand in one row, so they read left to right (the shared snake would run back along its second row)
  const rowLay = (ctx, n) => (ctx.narrow || (ctx.uiScale > 1 && n > 5) ? 'auto' : 'row');
  // the eclipse proof (one link is missing); its last link says the same thing as the statement it proves
  const NO_THERMO = 'you can find the temperature without a thermometer';
  const ECLIPSE = [
    { id: 'e1', text: `If ${tc('there is a total eclipse')}, the sky becomes dark.` },
    { id: 'gap', text: '?' },
    { id: 'e3', text: 'If crickets think it is night, they start chirping.' },
    { id: 'e4', text: 'If crickets start chirping, the chirps give the temperature.' },
    { id: 'e5', text: `If the chirps give the temperature, ${gc('you can do without a thermometer')}.` },
  ];
  // on a phone only the first links up to the one resting on the cricket fact are boxed; a short line stands for the rest of the proof
  const ECLIPSE_NARROW = [ECLIPSE[0], ECLIPSE[1], ECLIPSE[2], ECLIPSE[3]];
  const GAP_FILL = 'If the sky becomes dark, crickets think it is night.';
  const TEMP_FACT = 'crickets chirp faster when it is warmer, so counting chirps gives the temperature';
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
  // the crocodile statement's three relatives, plain white (a color would give the answer away): converse, contrapositive, inverse
  const CROC_KIN = [
    { id: 'cv', text: 'If you are not despised, you can manage a crocodile.' },
    { id: 'cp', text: 'If you are despised, you cannot manage a crocodile.' },
    { id: 'iv', text: 'If you cannot manage a crocodile, you are despised.' },
  ];
  // the driver's five beliefs
  const BELIEFS = [
    [['A ', W_], ['front-wheel drive', TEAL], [' grips the road well.', W_]],
    [['Every heavy car has good brakes.', W_]],
    [['A powerful car is always ', W_], ['expensive', GOLD], ['.', W_]],
    [['Light cars don’t grip the road well.', W_]],
    [['Low-powered cars never have good brakes.', W_]],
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
  // what to keep, as it is written on the last screen before the teaser
  const TAKEAWAY = [
    [['A direct proof is a chain of if-thens in which each then-part is the next if-part.', W_]],
    [['A proof shows that the ', W_], ['first if-part', TEAL], [' leads, link by link, to the ', W_], ['last then-part', GOLD], ['.', W_]],
    [['A theorem is a statement shown true by deduction, starting from statements we already accept.', W_]],
    [['To untangle a proof: write if-thens, flip any that won’t hook on (swap its parts, deny both), then put them in order.', W_]],
  ];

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

  // laptop only: keep the machine framed above the chain while there is room for it; when the chain grows too tall
  // (letters in teaching mode turn the chain into a column) the machine fades out, and it comes back once there is room again
  async function fitMachine(ctx, ch, runTime = 0.7) {
    const M = S.M;
    if (ctx.narrow) return;
    const room = ctx.size.h - ctx.insets.top - ctx.insets.bottom - (ch.inset().bottom || 0);
    const parts = M.all.filter((m) => m !== M.balloon && ![M.balloonText].flat().includes(m) && !M.labels.includes(m)); // the names stay off: the letters name the stations now
    if (room < 130 * ctx.uiScale) {
      if (!S.machineOff) { S.machineOff = true; await ctx.play(FadeOut(parts, { runTime: 0.5 })); }
      return;
    }
    if (S.machineOff) {
      S.machineOff = false;
      ctx.frameNow(M.box, { insets: ch.inset(), pad: 8 });
      await ctx.play(FadeIn(parts, { runTime: 0.6, to: 1 }));
      return;
    }
    await ctx.play(reframe(ctx, M.box, { insets: ch.inset(), pad: 8, runTime }));
  }

  // ================================================================== 1b. the quote is a puzzle for later
  beat('puzzle', {
    learn: 'That quote is a puzzle we will solve later. (Illogical: unable to reason well. Despised: looked down on.) First, a machine.',
    teach: 'A puzzle for later. First, a machine.',
    ask: 'What do you think the quote says about babies?',
    answer: 'Put together, its three statements say that babies cannot manage crocodiles; the lesson shows how.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.5);
    // a pause to read the two words: the beat must not end at once, or the next tap lands inside the double-tap guard
    await ctx.wait(3);
  });

  // ================================================================== 2. the machine: shown, run in two halves, then "suppose every step works"
  beat('machine', {
    learn: 'A machine for keeping cool, after a cartoon by Rube Goldberg: wheelbarrow, pulley and kicking wheel, bear, two birds, fan.',
    teach: 'A machine for keeping cool.',
    ask: 'What does the man have to do to get a breeze?',
    answer: 'Push the wheelbarrow; the machine does the rest. (The arrows show what sets off what.)',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const M = (S.M = FG.machine(ctx));
    ctx.frameNow(M.box, { pad: 10 });
    await ctx.play(M.drawOn());
  });

  beat('run', {
    learn: 'The push pulls a rope over the pulley (a wheel a rope runs on), spinning the kicking wheel. Its boots kick the bear, who eats the doll.',
    teach: 'The push sets off the pulley and bear.',
    ask: 'What does the push set off first?',
    answer: 'The rope turns the pulley, which spins the kicking wheel; its boots kick the bear, and the bear eats the doll.',
  }, async (ctx) => {
    ctx.say();
    await S.M.run(ctx, { part: 1 });
  });

  beat('run-on', {
    learn: 'Eating the doll pulls a string, and the toy bird asks, “Do you love me?” The love-bird nods, which works the fan: a breeze.',
    teach: 'The string, the birds, the fan: a breeze.',
    ask: 'How many steps are there between the push and the breeze?',
    answer: 'Six cause-and-effect steps, each part setting off the next.',
  }, async (ctx) => {
    ctx.say();
    await S.M.run(ctx, { part: 2 });
  });

  beat('always', {
    learn: 'Now suppose each part always sets off the next one: every push turns the pulley, every kick makes the bear eat, and so on.',
    teach: 'Suppose every part always works.',
    ask: 'What are we supposing about each part?',
    answer: 'That it always sets off the next part, every single time.',
  }, async (ctx) => {
    ctx.say();
    const M = S.M;
    for (let k = 0; k < 6; k++) await ctx.play(E.ShowPassingFlash(M.conns[k], { color: K.text, runTime: 0.45 }));
  });

  beat('sure-guess', {
    learn: 'The machine is reset. Can you be sure, without running it again, that a push always brings a breeze? Tap one of the two boxes below.',
    teach: 'Tap Yes or No below: can you be sure?',
    ask: 'What would make the result certain?',
    answer: 'Every step being certain: if each event always causes the next, the push always causes the breeze.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const n = ctx.narrow;
    const w = (S.opts = W.options(ctx.scene, [{ id: 'links', text: 'Yes: every step always works, so the whole run does.' }, { id: 'tests', text: 'No: only many test runs could tell us.' }], { size: n ? 15 : 17 }));
    const M = (S.M = FG.machine(ctx));
    ctx.frameNow(M.box, { insets: w.inset(), pad: 10 });
    await ctx.play(M.drawOn({ lag: 0.2 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'links' });
    const ok = pick === 'links';
    ctx.say(ok ? 'Yes. Your pick has a yellow frame, the true answer a blue one. If every step is certain, the push forces the breeze.'
      : 'Not quite: yellow is your pick, blue the true answer. Testing only makes a breeze likely; certain steps make it sure.', 'Certain steps make a sure result.');
    const ticks = (S.ticks = M.ticks());
    await ctx.play(w.reveal('links'));
    await ctx.play(LaggedStart(ticks.map((t) => Write(t, { runTime: 0.4 })), { lagRatio: 0.45 }));
  });

  beat('certain', {
    learn: 'Each tick marks a step that always works. Certain steps in a row make a *proof*: reasoning that shows a result must happen.',
    teach: 'Certain steps in a row: a proof.',
    ask: 'What does each tick stand for?',
    answer: 'A step that always works. When every step is certain, the end result is certain too.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(S.opts.hide()); // the two answers have done their job
    await ctx.play(Indicate(S.ticks, { scale: 1.3, runTime: 0.8 }));
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  beat('events', {
    learn: 'Letters for the seven events: $a$ the push, $d$ the string’s pull (on its arrow), $g$ the breeze. The fan only passes it on.',
    teach: 'Letters $a$ to $g$ on the seven events.',
    ask: 'Why does the letter d sit on an arrow, and why has the fan no letter?',
    answer: 'd is the string being pulled, and that arrow stands for the string. The fan only carries the love-bird’s nod on to the breeze, g.',
  }, async (ctx) => {
    ctx.tint(TT.letters); // a and g are drawn teal and gold from here on
    ctx.say();
    const M = S.M;
    await ctx.play(FadeOut(S.ticks, { runTime: 0.5 }));
    // a letter for each event: a, b, c on the wheelbarrow, the pulley and the bear, d on the string (the arrow from the bear to the toy bird),
    // e, f on the two birds, g on the face where the breeze lands; the fan, which only carries the breeze, has none
    const at = (k) => (ctx.narrow ? [M.pos[k][0] - 1.35, M.pos[k][1] + M.h * 0.52] : [M.pos[k][0], M.pos[k][1] + M.h * 0.56 + 0.3]); // on a phone beside the picture: the vertical arrows run through the middle
    const spots = [at(0), at(1), at(2), M.beside(2), at(3), at(4), at(6)];
    const ui = ctx.uiScale;
    const L = (S.letters = spots.map((p, k) => Text('abcdefg'[k], { at: p, size: (ctx.narrow ? 20 : 24) / ui,
      color: k === 0 ? TEAL : k === 6 ? GOLD : K.text, z: 31 })));
    M.all.push(...L);
    await ctx.play(LaggedStart(L.map((t) => Write(t, { runTime: 0.5 })), { lagRatio: 0.4 }));
  });

  // ================================================================== 3. the machine as if-thens, then as letters
  beat('links', {
    learn: 'Each step can be written as an if-then: if one thing happens, then the next one does. Six steps, six if-thens.',
    teach: 'Six steps, six if-thens.',
    ask: 'Read the first if-then aloud. Which step of the machine is it?',
    answer: 'If the man pushes the wheelbarrow, the pulley spins the kicking wheel: the push and the pulley.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, M = S.M;
    await wipe(ctx, 0.7, n ? [] : [M.all]);
    if (!n) await ctx.play(FadeOut(M.labels, { runTime: 0.4 })); // the strip is too small for the names; the letters a to g name the stations now
    // on a phone the six-box column shrinks until its last box ends inside the screen
    const ui = ctx.uiScale, limit = ctx.size.h - ctx.insets.bottom - 4 * ui;
    const sizes = n ? [14, 13, 12, 11, 10] : [chainSize(ctx)];
    let ch;
    for (const sz of sizes) {
      ch = LG.chain(ctx.scene, LINKS, { place: n ? 'top' : 'bottom', size: sz, layout: rowLay(ctx, LINKS.length) });
      if (chainBottom(ch, LINKS.map((l) => l.id)) <= limit) break;
    }
    S.chain = ch;
    if (!n) await ctx.play(reframe(ctx, M.box, { insets: ch.inset(), pad: 8, runTime: 0.9 }));
    for (let i = 0; i < LINKS.length; i++) await ctx.play(ch.show({ upTo: i }));
  });

  beat('hook', {
    learn: 'Each if-then has an if-part (its hypothesis) and a then-part (its conclusion). The then-part of one is the if-part of the next.',
    teach: 'Each then-part is the next if-part.',
    ask: 'What do neighboring statements have in common?',
    answer: 'The then-part of each if-then is the if-part of the next, so they hook together like the links of a chain.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain;
    // each handover arrow flashes, then stays lit (white, a little thicker), so the finished picture shows every hook
    const arrows = ch.mobs.filter((m) => m instanceof PathMob && m.space === 'hud' && m.style.stroke === '#aaaaaa');
    for (let i = 1; i < LINKS.length; i++) await ctx.play(ch.flash(LINKS[i].id));
    arrows.forEach((a) => a.set({ stroke: W_, width: 2.2 }));
    ctx.poke();
  });

  beat('letters', {
    learn: 'Shorter: swap each event for its letter. $a \\to b$ is short for “if $a$, then $b$”: the arrow reads “then”.',
    teach: 'Letters $a$ to $g$; the arrow reads “then”.',
    ask: 'What does e → f stand for?',
    answer: 'If the toy bird asks “Do you love me?”, the love-bird nods.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain;
    const L = 'abcdefg';
    const map = {};
    LINKS.forEach((l, i) => {
      // plain colored text, not TeX: a chain node made as plain text cannot be relabeled to TeX (its label stays a text label)
      const a = i === 0 ? tc('a') : L[i], b = i === 5 ? gc('g') : L[i + 1];
      map[l.id] = { text: `${a} → ${b}` };
    });
    await ctx.play(ch.relabel(map));
    await fitMachine(ctx, ch);
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  beat('collapse', {
    learn: 'In the last lesson two if-thens joined into one: $a \\to b$, $b \\to c$ gave $a \\to c$. Repeat it, down to $a \\to g$.',
    teach: 'Join the links: only $a \\to g$ is left.',
    ask: 'Why may the middle letters drop out?',
    answer: 'Each one is the then-part of one link and the if-part of the next, so it passes the event on: a brings b, b brings c, and so on to g.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain;
    // one link at a time: a → c, a → d, ... a → g (the simplest case, two links, first)
    let id = 'l1';
    for (let k = 2; k <= 6; k++) {
      const end = 'abcdefg'[k];
      await ctx.play(ch.collapse(id, 'l' + k, k === 6 ? `[${TEAL}|a] → [${GOLD}|g]` : `[${TEAL}|a] → ${end}`));
      id = `${id}+l${k}`;
      await ctx.wait(0.25);
    }
    S.finalId = id;
    await fitMachine(ctx, ch);
  });

  beat('in-words', {
    learn: 'So $a \\to g$. In words: if the man pushes the wheelbarrow, the fan blows a breeze on his face, as long as every step is certain.',
    teach: '$a \\to g$ in words: push, and get a breeze.',
    ask: 'What does a → g say in words?',
    answer: 'If the man pushes the wheelbarrow, the fan blows a breeze on his face.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain;
    await ctx.play(ch.relabel({ [S.finalId]: { text: THEOREM_WORDS, tex: false } }));
    await fitMachine(ctx, ch);
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  // a square bracket under (or over) a span, in hud px
  const bracket = (x0, x1, y, down = true) => new PathMob([[x0, y], [x0, y + (down ? 7 : -7)], [x1, y + (down ? 7 : -7)], [x1, y]], { space: 'hud', stroke: K.muted, width: 1.5, z: 28 });

  // ================================================================== 4. the names: premises, conclusion, theorem, direct proof
  // The whole picture is laid out in the first of the four beats; each beat writes its own part.
  beat('premises', {
    learn: 'As in the last lesson, reasoning like this is an *argument*. The six if-thens it starts from and takes as true are its *premises*.',
    teach: 'The six if-thens are the premises.',
    ask: 'What is a premise?',
    answer: 'A statement an argument starts from and takes as true (it is accepted, not checked). This argument has six.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale, gap = 10 * ui;
    const size = n ? 17 : 22;
    let y = A.y0 + (n ? 4 : 10) * ui;
    const top = row(ctx, 'direct proof', y, { size: n ? 19 : 25 });
    y += top.h + gap * 1.6;
    // the premises and the conclusion in KaTeX, so the conclusion can take its letters from the premises (next step)
    const sp = '\\ \\ ';
    const premTex = n ? [`${TA}\\to b,${sp}b\\to c,${sp}c\\to d,`, `d\\to e,${sp}e\\to f,${sp}f\\to ${TG}`]
      : [`${TA}\\to b,${sp}b\\to c,${sp}c\\to d,${sp}d\\to e,${sp}e\\to f,${sp}f\\to ${TG}`];
    const texBox = (t, px) => W.measure(t, { tex: true, size: px * ui });
    const lab = (t, sz, cy) => new Label(t, { space: 'hud', at: [A.cx, cy], size: sz, color: W_, z: 30 });
    const premRows = premTex.map((t) => { const b = texBox(t, size); const m = lab(t, size, y + b.h * 0.75); y += b.h * 1.5; return { m, w: b.w }; });
    const premW = Math.max(...premRows.map((r) => r.w));
    const b1 = bracket(A.cx - premW / 2, A.cx + premW / 2, y);
    y += 12 * ui;
    const l1 = row(ctx, 'six premises', y, { size: n ? 15 : 18, color: K.muted });
    y += l1.h + gap * 2;
    const concTex = `${TA}\\to ${TG}`, cSize = n ? 24 : 30, cb = texBox(concTex, cSize);
    const conc = lab(concTex, cSize, y + cb.h * 0.75);
    y += cb.h * 1.5 + 2;
    const b2 = bracket(A.cx - cb.w / 2 - 4 * ui, A.cx + cb.w / 2 + 4 * ui, y);
    y += 12 * ui;
    const l2 = row(ctx, 'the conclusion', y, { size: n ? 15 : 18, color: K.muted });
    y += l2.h + gap;
    const thm = row(ctx, 'a theorem', y, { size: n ? 19 : 24 });
    S.names = { top, conc, b2, l2, thm, prem: premRows.map((r) => r.m) };
    await ctx.play(LaggedStart(premRows.map((r) => Write(r.m, { runTime: 1.0 })), { lagRatio: 0.6 }));
    await ctx.play(Create(b1, { runTime: 0.5 }), Write(l1.m, { runTime: 0.7 }));
  });

  beat('conclusion', {
    learn: 'Where they lead, $a \\to g$, is the *conclusion* of the whole argument, not just of one if-then: $a$ from the first, $g$ from the last.',
    teach: '$a \\to g$ is the conclusion.',
    ask: 'What is the conclusion of this argument?',
    answer: 'a → g: if the man pushes the wheelbarrow, the fan blows a breeze on his face. (Each if-then has a conclusion of its own; this is the whole argument’s.)',
  }, async (ctx) => {
    ctx.say();
    const N = S.names;
    // the conclusion is built from the premises: a and the arrow leave the first premise, g the last; the middle letters stay behind
    const blank = new Label('', { space: 'hud', at: N.conc.at.slice(), size: N.conc.size, color: W_, z: 30 });
    await ctx.play(TransformMatchingTex(blank, N.conc, { extra: N.prem, runTime: 1.4 }));
    await ctx.play(Create(N.b2, { runTime: 0.5 }), Write(N.l2.m, { runTime: 0.7 }));
  });

  beat('theorem', {
    learn: 'A *theorem* is a statement shown true by deduction (each step sure to follow), starting from accepted statements. So $a \\to g$ is one.',
    teach: 'Proved by deduction: a theorem.',
    ask: 'What is a theorem?',
    answer: 'A statement shown true by deduction, each step following for sure, starting from statements we already accept (here, the six premises).',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.names.thm.m, { runTime: 0.8 }));
    await ctx.play(Indicate(S.names.thm.m, { scale: 1.15, runTime: 0.9 })); // the new word pulses once
  });

  beat('direct-proof', {
    learn: 'The whole chain, premises leading link by link to the conclusion, is a *direct proof*: it goes straight from $a$ to $g$.',
    teach: 'The whole chain: a direct proof.',
    ask: 'What makes this a direct proof?',
    answer: 'Its premises link one after another, each then-part the next if-part, straight from a to g. (The next lesson takes a detour.)',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Write(S.names.top.m, { runTime: 0.9 }));
    await ctx.play(Indicate(S.names.top.m, { scale: 1.15, runTime: 0.9 }));
  });

  // ================================================================== 5. a proof with a link missing
  // The theorem, the proof and the three answers are laid out together in the first beat (the answers stay hidden until the third).
  beat('eclipse', {
    learn: 'A new statement to prove. In a total eclipse the moon hides the sun; the claim is that you can find the temperature without a thermometer.',
    teach: 'A new statement: an eclipse and crickets.',
    ask: 'What is a total eclipse of the sun?',
    answer: 'The moon passes in front of the sun and hides all of it, so the sky goes dark in the daytime.',
  }, async (ctx) => {
    ctx.tint(TT.eclipse); // the statement's two ends are drawn teal and gold
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const nodes = n ? ECLIPSE_NARROW : ECLIPSE, ids = nodes.map((x) => x.id);
    const solved = nodes.map((x) => (x.id === 'gap' ? { id: 'gap', text: GAP_FILL } : x)); // what the chain looks like after the reveal
    // type sizes [theorem, chain, answers]: the first set that keeps the whole proof above the answers is used
    const tiers = n ? [[15, 13, 14], [13, 11, 12], [13, 10.5, 12], [13, 10, 12], [12, 10, 12], [12, 10, 11], [11, 9, 10]] : [[18, 15, 15], [16, 13, 14]];
    // on a phone a short line stands for the links after the gap, and the answers sit right under it (not at the foot of the
    // stage), so the free band between the two is not lost and the larger type fits
    const tailParts = [['… so ', K.muted], [NO_THERMO, GOLD], ['.', K.muted]];
    let thm, w, ch, tailY = 0, cs = 0;
    for (let i = 0; i < tiers.length; i++) {
      const [ts, c, os] = tiers[i], last = i === tiers.length - 1;
      thm = rich(ctx, [['If ', W_], ['there is a total eclipse', TEAL], [', ', W_], [NO_THERMO, GOLD], ['.', W_]], [A.cx, A.y0 + 2], { size: ts, width: Math.min(A.w, 760 * ui) });
      const T = Math.ceil(thm.h + 12 * ui);
      ch = lowered(ctx, T, () => LG.chain(ctx.scene, nodes, { place: 'top', size: c, layout: rowLay(ctx, nodes.length) }));
      const probe = lowered(ctx, T, () => LG.chain(ctx.scene, solved, { place: 'top', size: c, layout: rowLay(ctx, nodes.length) }));
      cs = c;
      tailY = chainBottom(probe, ids) + 10 * ui;
      if (n) {
        const tailEnd = tailY + rich(ctx, tailParts, [A.cx, tailY], { size: c }).h;
        w = W.options(ctx.scene, MISSING_OPTS, { size: os, maxBox: 290, place: 'top', insets: { top: Math.ceil(tailEnd + 10 * ui - 6 * ui - ctx.insets.top) } });
        const bottom = Math.max(...MISSING_OPTS.map((o) => { const r = w.rect(o.id); return r.y + r.h; })) + 5 * ui;
        if (bottom <= ctx.size.h - ctx.insets.bottom - 6 * ui || last) break;
      } else {
        w = W.options(ctx.scene, MISSING_OPTS, { size: os, layout: 'row', maxBox: 270 });
        const limit = Math.min(...MISSING_OPTS.map((o) => w.rect(o.id).y)) - 8 * ui;
        if (tailY <= limit || last) break;
      }
      dropWidget(ctx, w);
    }
    const tail = n ? rich(ctx, tailParts, [A.cx, tailY], { size: cs }) : null;
    const gapFrame = ch.mobs.find((m) => m.attrs && m.attrs['data-link'] === 'gap');
    gapFrame.set({ stroke: K.muted, dash: '5 4' });
    // an eclipse and a cricket, large under the theorem while it is read; when the proof comes they go
    // (on a laptop small copies stay beside the theorem; on a phone there is no room for them)
    const thY = A.y0 + 2 + thm.h / 2;
    const midY = (A.y0 + thm.h + A.y1) / 2 - 20 * ui, big = (n ? 90 : 110) * ui, sep = (n ? 70 : 110) * ui;
    const pic = [art(FG.ART.eclipse, { at: [A.cx - sep, midY], h: big, hud: true }), art(FG.ART.cricket, { at: [A.cx + sep, midY], h: big, hud: true })];
    const small = n ? [] : [art(FG.ART.eclipse, { at: [thm.x0 - 50 * ui, thY], h: 38 * ui, hud: true }), art(FG.ART.cricket, { at: [thm.x1 + 50 * ui, thY], h: 38 * ui, hud: true })];
    S.ecl = { w, ch, tail, gapFrame, pic, small };
    await ctx.play(thm.show());
    await ctx.play(LaggedStart(pic.map((p) => Create(p, { runTime: 0.9 })), { lagRatio: 0.5 }));
  });

  beat('eclipse-proof', {
    learn: 'Its proof is a chain of if-thens, with one link missing: the dashed box.',
    teach: 'Its proof, with one link missing.',
    ask: 'Where does the missing link sit?',
    answer: 'Between “the sky becomes dark” and “crickets think it is night”.',
  }, async (ctx) => {
    ctx.say();
    const E_ = S.ecl;
    await ctx.play(FadeOut(E_.pic, { runTime: 0.5 }), ...E_.small.map((p) => Create(p, { runTime: 0.7 })));
    await ctx.play(E_.ch.show());
    if (E_.tail) await ctx.play(E_.tail.show());
  });

  beat('cricket', {
    learn: 'One link rests on a real fact: ' + TEMP_FACT + '.',
    teach: 'Crickets chirp faster when warm.',
    ask: 'How can a cricket tell you the temperature?',
    answer: 'Crickets chirp faster as it gets warmer, so counting the chirps in a set time gives the temperature.',
  }, async (ctx) => {
    ctx.say();
    const E_ = S.ecl, f = E_.ch.mobs.find((m) => m.attrs && m.attrs['data-link'] === 'e4');
    if (f) await ctx.play(E.ShowPassingFlash(f, { color: W_, runTime: 1.0 }));
    else await ctx.wait(0.4); // e4 is boxed on every stage (a phone keeps the links up to it); the wait only guards a missing frame
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  beat('missing', {
    learn: 'Which statement belongs in the dashed box? Tap one of the three boxes below.',
    teach: 'Tap the box that fills the dashed gap.',
    ask: 'How do you know what the missing statement must say?',
    answer: 'Its if-part must be the then-part before it, and its then-part must be the if-part after it.',
  }, async (ctx) => {
    ctx.say();
    const { w, ch, gapFrame } = S.ecl;
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'm1' });
    const ok = pick === 'm1';
    ctx.say(ok ? 'Yes. It starts where the link before it ends (the sky becomes dark) and ends where the next one begins (crickets think it is night).'
      : pick === 'm2' ? 'It starts right, but the gap must end where the next link begins: “crickets think it is night”.'
        : 'This one doesn’t link up. The gap must start “If the sky becomes dark” and end “crickets think it is night”.', 'The link must hook both neighbors.');
    await ctx.play(w.reveal('m1'));
    gapFrame.set({ stroke: K.truth, dash: null, width: 2.5 });
    await ctx.play(ch.relabel({ gap: { text: GAP_FILL } }));
    await ctx.play(ch.flash('gap'), ch.flash('e3'));
  });

  // ================================================================== 6. putting links in order
  beat('order', {
    learn: 'Four Dallas if-thens, taken as true. Tap the boxes in chain order, each then-part the next if-part, then the right arrow, which reads check.',
    teach: 'Tap boxes in chain order, then Check.',
    ask: 'What theorem do the four statements prove?',
    answer: 'If you go to Dallas, you see rows of yellow taxis.',
  }, async (ctx) => {
    ctx.tint(off(TT.eclipse)); // the eclipse proof has gone; Dallas is not tinted yet: its color would give away the first link
    ctx.say();
    await wipe(ctx, 0.7);
    const ui = ctx.uiScale;
    // the type shrinks (on a phone) until the four places and the four loose statements fit under each other:
    // the pool of loose statements must start below the last place
    let lay, ch, spots, w;
    for (const sz of (ctx.narrow ? [14, 13, 12, 11, 10] : [chainSize(ctx)])) {
      lay = { place: 'top', size: sz, layout: rowLay(ctx, 4) };
      ch = LG.chain(ctx.scene, DALLAS_PLAIN, lay);
      // four numbered, empty places where the boxes will land (the chain's own slots, before the boxes are shuffled)
      spots = DALLAS_RIGHT.map((id) => Object.assign({}, ch.box(id)));
      w = ch.order({ scramble: DALLAS_SCRAMBLE });
      const poolTop = Math.min(...DALLAS_RIGHT.map((id) => ch.box(id).y)), slotsBottom = Math.max(...spots.map((r) => r.y + r.h));
      if (poolTop >= slotsBottom + 8 * ui) break;
      dropWidget(ctx, ch);
    }
    S.chain = ch;
    S.order = w;
    const slots = spots.map((r) => { const m = W.rectMob([r.x, r.y, r.w, r.h], { z: 20, stroke: K.muted, width: 1.2 }); m.set({ dash: '5 4' }); return m; });
    const nums = spots.map((r, k) => Text(String(k + 1), { space: 'hud', at: [r.x + 10 * ui, r.y - 11 * ui], size: ctx.narrow ? 14 : 16, color: K.muted, z: 30 }));
    w.on((chosen) => slots.forEach((sl, k) => sl.set({ opacity: k < (chosen || []).length ? 0 : 1 })));
    // the chain's ordering game starts a new slide on every tap and crashes when two slides overlap (a quick second tap):
    // finish any slide that is still running before each tap is handled
    for (const f of ch.mobs.filter((m) => m.attrs && m.attrs['data-link'] && m.el)) {
      for (const ev of ['click', 'keydown']) f.el.addEventListener(ev, () => ctx.scene.fastForward(), true);
    }
    await ctx.play(AnimGroup([w.show(), ...slots.map((m) => Create(m, { runTime: 0.6 })), ...nums.map((m) => Write(m, { runTime: 0.5 }))]));
    const pick = await ctx.ask(w, { default: DALLAS_RIGHT.slice() });
    const ok = pick.join() === DALLAS_RIGHT.join();
    ctx.tint(TT.dallas); // the answer is in: Dallas (teal) and the taxis (gold) are drawn in color from here on, in the words too
    ctx.say(ok ? 'Yes: Dallas, plane, airport, cabs, taxis. The chain proves that if you go to Dallas, you see rows of yellow taxis.'
      : 'That order doesn’t chain. Start with the link whose if-part is no other link’s then-part: Dallas. Then plane, airport, cabs, taxis.', 'Dallas, plane, airport, cabs, taxis.');
    if (ok) await ctx.play(w.reveal(DALLAS_RIGHT));
    else w.reveal(DALLAS_RIGHT); // records the verdict; the widget's own long line is not used
    if (ok) {
      await ctx.wait(0.4);
      await ctx.play(AnimGroup([FadeOut(slots, { runTime: 0.4 }), FadeOut(nums, { runTime: 0.4 })]));
      await ctx.play(ch.relabel({ q2: { text: DALLAS[0].text }, q3: { text: DALLAS[3].text } })); // the colors arrive with the answer
      await ctx.play(collapse(ctx, ch, 'q2', 'q3', DALLAS_THEOREM));
    } else {
      // the learner's order is marked wrong (red frames), then gives way to the right chain in blue frames
      const frames = ch.mobs.filter((m) => m.attrs && m.attrs['data-link']);
      frames.forEach((m) => m.set({ stroke: K.wrong, width: 2.5 }));
      await ctx.wait(1.2);
      await ctx.play(FadeOut([ch.mobs, slots, nums].flat().filter((m) => m.scene), { runTime: 0.6 }));
      const right = (S.chain = LG.chain(ctx.scene, DALLAS, lay));
      right.mobs.filter((m) => m.attrs && m.attrs['data-link']).forEach((m) => m.set({ stroke: K.truth, width: 2.5 }));
      await ctx.play(right.show());
      // the learner's own order stays on screen, in the guess color, under the right chain
      const word = { q2: 'Dallas', q1: 'plane', q4: 'airport', q3: 'cabs' };
      const mine = rich(ctx, [['Your order: ' + pick.map((id) => word[id]).join(', '), K.guess]], [area(ctx).cx, chainBottom(right, DALLAS_RIGHT) + 18 * ui], { size: fs(ctx) });
      await ctx.play(mine.show());
    }
  });

  beat('first-link', {
    learn: 'Why Dallas first? No link’s then-part is “you go to Dallas”, so nothing comes before it. A chain starts where no link ends.',
    teach: 'Start where no other link ends: Dallas.',
    ask: 'How do you find the first link of a scrambled chain?',
    answer: 'Look for the if-part that is no other statement’s then-part. Then follow each then-part to the statement it starts.',
  }, async (ctx) => {
    ctx.tint(TT.dallas);
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), ui = ctx.uiScale;
    const ch = (S.chain = LG.chain(ctx.scene, DALLAS, { place: 'top', size: ctx.narrow ? 14 : chainSize(ctx), layout: rowLay(ctx, 4) }));
    await ctx.play(ch.show());
    const first = ch.mobs.find((m) => m.attrs && m.attrs['data-link'] === 'q2');
    const note = rich(ctx, [['No link ends with ', K.muted], ['Dallas', TEAL], [', so it comes first.', K.muted]], [A.cx, chainBottom(ch, DALLAS_RIGHT) + 18 * ui], { size: fs(ctx) });
    await ctx.play(E.ShowPassingFlash(first, { color: W_, runTime: 1.0 }), note.show());
    for (const id of ['q1', 'q4', 'q3']) await ctx.play(ch.flash(id));
  });

  // ================================================================== 7. a scrambled proof: rewrite, flip, reorder
  beat('scrambled', {
    learn: 'The opening quote is a puzzle like this: three premises, out of order, not written as if-thens. Chained, they prove the theorem above.',
    teach: 'A scrambled proof.',
    ask: 'Why is this proof hard to follow?',
    answer: 'Its sentences are not in if-then form and not in order.',
  }, async (ctx) => {
    ctx.tint(off(TT.dallas));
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

  // the three sentences in boxes (in the order of the quote), with the baby and the crocodile below; shared by the beats up to the flip
  function crocStage(ctx, texts) {
    const n = ctx.narrow;
    const ch = (S.chain = LG.chain(ctx.scene, CROC_RAW.map((t, i) => ({ id: 'p' + (i + 1), text: texts[i] })), { place: 'top', size: chainSize(ctx), arrows: false, layout: rowLay(ctx, 3) }));
    const baby = art(FG.ART.baby, { at: [-2.0, 0], h: 2.4 }), croc = art(FG.ART.croc, { at: [2.0, 0], h: 2.4, w: 3.2 });
    // room under the boxes for the gray line that shows the statement before it was flipped
    const fit = (S.crocFit = () => ({ insets: { top: ch.inset().top + (n ? 70 : 52) * ctx.uiScale }, pad: 6 }));
    return { ch, baby, croc, fit };
  }

  beat('rewrite', {
    learn: 'A chain is built of if-thens, so step one: write each as one. “Babies are illogical” becomes “If you are a baby, you are illogical.”',
    teach: 'Step one: rewrite each as an if-then.',
    ask: 'Write “Babies are illogical” as an if-then.',
    answer: 'If you are a baby, you are illogical.',
  }, async (ctx) => {
    ctx.tint(TT.croc); // "a baby" is drawn teal from here on (and, once flipped, "cannot manage a crocodile" gold)
    ctx.say();
    await wipe(ctx, 0.7);
    const { ch, baby, croc, fit } = crocStage(ctx, CROC_RAW);
    S.crocArt = [baby, croc];
    ctx.frameNow(CROC_BOX(ctx), fit());
    await ctx.play(ch.show(), AnimGroup([Create(baby, { runTime: 0.8 }), Create(croc, { runTime: 0.8 })]));
    await ctx.wait(0.4);
    await ctx.play(ch.relabel({ p1: { text: CROC_IF[0] }, p3: { text: CROC_IF[2] } }));
    await ctx.play(reframe(ctx, CROC_BOX(ctx), Object.assign(fit(), { runTime: 0.5 })));
  });

  beat('rewrite-no', {
    learn: 'The crocodile one is harder: “Nobody is despised who can manage a crocodile” says that anyone who can manage one is not despised.',
    teach: 'Rewrite the crocodile sentence as an if-then.',
    ask: 'Write “Nobody is despised who can manage a crocodile” as an if-then.',
    answer: 'If you can manage a crocodile, you are not despised.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain;
    await ctx.play(ch.relabel({ p2: { text: CROC_IF[1] } }));
    await ctx.play(reframe(ctx, CROC_BOX(ctx), Object.assign(S.crocFit(), { runTime: 0.5 })));
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  beat('flip-why', {
    learn: 'Baby, illogical, despised hook up. The crocodile one hooks onto neither end: nothing ends “can manage a crocodile” or starts “not despised”.',
    teach: 'The crocodile one hooks onto nothing.',
    ask: 'Why does the crocodile if-then not hook onto the others?',
    answer: 'Its if-part, “you can manage a crocodile”, is no other statement’s then-part, and its then-part, “not despised”, is no other statement’s if-part.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain, f = (id) => ch.mobs.find((m) => m.attrs && m.attrs['data-link'] === id);
    await ctx.play(E.ShowPassingFlash(f('p1'), { color: W_, runTime: 0.8 }), E.ShowPassingFlash(f('p3'), { color: W_, runTime: 0.8 }));
    await ctx.play(E.ShowPassingFlash(f('p2'), { color: W_, runTime: 1.2 }));
  });

  // the idea before the trick: we need a statement that means the same thing but hooks on; which relative of it does that?
  beat('flip-idea', {
    learn: 'The crocodile if-then must change but keep its meaning, as a premise did last lesson. Which says the same? Tap one of the three boxes.',
    teach: 'Tap the box that means the same thing.',
    ask: 'Which of the three says the same thing as “If you can manage a crocodile, you are not despised”?',
    answer: 'If you are despised, you cannot manage a crocodile: its contrapositive. The converse and the inverse can be false while it is true.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale;
    // on a phone the type shrinks until the three answers start below the three boxes of the chain
    const below = chainBottom(S.chain, ['p1', 'p2', 'p3']) + 6 * ui;
    let w;
    for (const sz of (n ? [14, 13, 12, 11, 10] : [15])) {
      w = W.options(ctx.scene, CROC_KIN, n ? { size: sz, maxBox: 340 } : { size: sz, layout: 'row', maxBox: Math.min(300, Math.floor((area(ctx).w / ui - 48) / 3)) });
      if (Math.min(...CROC_KIN.map((o) => w.rect(o.id).y)) >= below || sz === 10) break;
      dropWidget(ctx, w);
    }
    S.kin = w;
    const room = Math.min(...CROC_KIN.map((o) => w.rect(o.id).y)) - (S.chain.inset().top + (n ? 70 : 52) * ui);
    S.artOff = room < 50 * ui; // no room left for the baby and the crocodile: they step out until the flip
    const fit = S.crocFit();
    if (S.artOff) await ctx.play(FadeOut(S.crocArt, { runTime: 0.5 }));
    else await ctx.play(reframe(ctx, CROC_BOX(ctx), Object.assign(fit, { insets: Object.assign({}, fit.insets, { bottom: w.inset().bottom }), runTime: 0.6 })));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'cp' });
    ctx.say(pick === 'cp' ? 'Yes: its contrapositive. Swapping the parts and denying both never changes what an if-then says.'
      : pick === 'cv' ? 'That is its converse: the parts swapped, but neither denied. A converse can be false while the statement is true. The contrapositive can’t.'
        : 'That is its inverse: both parts denied, but not swapped. An inverse can be false while the statement is true. The contrapositive can’t.', 'Its contrapositive means the same.');
    await ctx.play(w.reveal('cp'));
    // a real tail after the reveal: the box it will replace flashes
    const f = S.chain.mobs.find((m) => m.attrs && m.attrs['data-link'] === 'p2');
    await ctx.play(E.ShowPassingFlash(f, { color: W_, runTime: 1.0 }));
  });

  beat('flip', {
    learn: 'Step two, as in the last lesson: its contrapositive, or flip (↺), takes its place: parts swapped, both denied (two nots cancel).',
    teach: 'Step two: flip the crocodile one (↺).',
    ask: 'What does the flipped crocodile statement say?',
    answer: 'If you are despised, you cannot manage a crocodile.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain, A = area(ctx), ui = ctx.uiScale;
    await ctx.play(S.kin.hide()); // the three relatives have done their job
    if (S.artOff) { S.artOff = false; ctx.frameNow(CROC_BOX(ctx), S.crocFit()); await ctx.play(FadeIn(S.crocArt, { runTime: 0.5, to: 1 })); }
    const mA = (S.mA = flipMark(ctx, ch, 'p2'));
    // the old statement stays below the boxes, in gray, so the two can be compared
    const was = (S.was = rich(ctx, [['was: ' + CROC_IF[1], K.muted]], [A.cx, chainBottom(ch, ['p1', 'p2', 'p3']) + 16 * ui], { size: fs(ctx) - 2 }));
    // the flip itself, shown on the box: two plain copies of the sentence sit over it, and the words of the old one move to
    // their places in the new one ("despised" and "manage a crocodile" cross sides, "not" joins "can"); then the box takes the new sentence
    const r = ch.box('p2'), sz = chainSize(ctx), tw = r.w - 24 * ui;
    const over = (s) => Text(s, { space: 'hud', at: [r.x + r.w / 2, r.y + r.h / 2], size: sz, color: W_, z: 32,
      width: W.measure(s, { size: sz * ui }).w > tw + 0.5 ? Math.round(tw) : null });
    const lab = ch.mobs.find((m) => m.content === CROC_IF[1] && m.scene);
    const old = over(CROC_IF[1]), neu = over(CROC_FLIP.replace(/\[#[0-9a-f]+\|([^\]]*)\]/gi, '$1'));
    ctx.scene.add(old);
    if (lab) lab.style.opacity = 0;
    await ctx.play(TransformMatchingTex(old, neu, { runTime: 1.4, key: [['not', 'cannot'], ['despised.', 'despised,'], ['crocodile,', 'crocodile.']] }));
    if (lab) lab.style.opacity = 1;
    await ctx.play(ch.relabel({ p2: { text: CROC_FLIP } }), FadeOut(neu, { runTime: 0.6 }), Write(mA, { runTime: 0.6 }));
    await ctx.play(was.show());
    await ctx.play(reframe(ctx, CROC_BOX(ctx), Object.assign(S.crocFit(), { runTime: 0.5 })));
  });

  beat('flip-same', {
    learn: 'Same meaning: if everyone who can manage a crocodile is not despised, then no despised person can manage one.',
    teach: 'The flip says the same thing.',
    ask: 'Why does the flip say the same thing as the original?',
    answer: 'If everyone who can manage a crocodile is not despised, then anyone who is despised cannot be someone who can manage one.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.was.mobs, { scale: 1.05, runTime: 1.0 }));
    await ctx.wait(1.2); // a moment to read: a beat this short would end inside the next tap's double-tap guard
  });

  beat('crocodiles', {
    learn: 'Step three: put them in order: baby, illogical, despised, can’t manage a crocodile. Now every then-part is the next if-part.',
    teach: 'Step three: put them in order.',
    ask: 'What order makes the statements hook together?',
    answer: 'Baby, illogical, despised, cannot manage a crocodile.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain;
    // reorder: the second and third boxes trade statements, and the flip mark follows its statement
    const mB = (S.mB = flipMark(ctx, ch, 'p3'));
    await ctx.play(AnimGroup([ch.relabel({ p2: { text: CROC_IF[2] }, p3: { text: CROC_FLIP } }), FadeOut(S.mA, { runTime: 0.4 }), FadeOut(S.was.mobs, { runTime: 0.4 }), Write(mB, { runTime: 0.8 })]));
    await ctx.wait(0.3);
    const ids = ['p1', 'p2', 'p3'];
    const arrows = (S.arrows = [0, 1].map((k) => arrowBetween(ctx, ch.box(ids[k]), ch.box(ids[k + 1]))));
    await ctx.play(LaggedStart(arrows.map((a) => Create(a, { runTime: 0.5 })), { lagRatio: 0.5 }));
    await ctx.play(reframe(ctx, CROC_BOX(ctx), Object.assign(S.crocFit(), { runTime: 0.5 })));
  });

  beat('croc-done', {
    learn: 'Join them as before: if you are a baby, you cannot manage a crocodile. That is the theorem the quote was hiding.',
    teach: 'Join the chain into one statement.',
    ask: 'What theorem does the reordered chain prove?',
    answer: 'If you are a baby, you cannot manage a crocodile: babies cannot manage crocodiles.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain;
    await ctx.play(FadeOut(S.arrows, { runTime: 0.4 }), FadeOut(S.mB, { runTime: 0.4 }));
    await ctx.play(collapse(ctx, ch, 'p1', 'p3', CROC_THEOREM));
  });

  // ================================================================== 8. your turn: the driver's five beliefs
  beat('driver', {
    learn: 'A driver believes these five things. (A front-wheel drive is a car whose engine turns its front wheels.)',
    teach: 'A driver’s five beliefs.',
    ask: 'Which beliefs mention front-wheel drive, and which mention price?',
    answer: 'Only the first mentions front-wheel drive, and only the third mentions price (expensive).',
  }, async (ctx) => {
    ctx.tint([...off(TT.croc), ...TT.car]);
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale, size = n ? 14 : 17, gap = 3 * ui;
    // the answers are made now (hidden) so the beliefs and the car leave room for them
    const w = (S.opts = W.options(ctx.scene, [{ id: 'yes', text: 'Yes, it makes sense.' }, { id: 'no', text: 'No, it contradicts the beliefs.' }], { size: n ? 15 : 17, markWrong: true }));
    let y = A.y0 + 2;
    const lines = (S.beliefs = BELIEFS.map((p) => { const r = rich(ctx, p, [A.cx, y], { size, width: Math.min(A.w, 700 * ui) }); y += r.h + gap; return r; }));
    const T = Math.ceil(y - A.y0 + 6 * ui);
    const car = (S.car = art(FG.ART.car, { at: [0, 0], h: 2.0, w: 2.4 }));
    ctx.frameNow([-2.6, -1.1, 2.6, 1.1], { insets: { top: T, bottom: w.inset().bottom }, pad: 6 });
    await ctx.play(LaggedStart(lines.map((r) => r.show()), { lagRatio: 0.5 }));
    await ctx.play(Create(car, { runTime: 0.9 }));
  });

  beat('your-turn', {
    learn: 'Your turn. Would a cheap front-wheel drive make sense for this driver? Tap the yes box or the no box below.',
    teach: 'Tap the yes box or the no box below.',
    ask: 'Would a cheap front-wheel drive make sense for this driver?',
    answer: 'No. Front-wheel drive → grips well → not light (contrapositive), so heavy → good brakes → not low-powered (contrapositive), so powerful → expensive.',
  }, async (ctx) => {
    ctx.say();
    const n = ctx.narrow, ui = ctx.uiScale, w = S.opts;
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'no' });
    const ok = pick === 'no';
    ctx.say(ok ? 'Right. Chain them, flipping two: front-wheel drive, grips, heavy, good brakes, powerful, expensive. A cheap one makes no sense.'
      : 'Tempting, but no single belief links front-wheel drive to price. Chain them, flipping two, and it ends at expensive.', 'Front-wheel drive → expensive.');
    await ctx.play(w.reveal('no'));
    await ctx.play(FadeOut([S.beliefs.map((r) => r.mobs), S.car], { runTime: 0.6 }));
    // the reveal chain shrinks until its last box (with the two flipped, longer statements) ends above the answers
    const flipped = CAR.map((c) => (c.id === 'b4' ? { id: 'b4', text: CAR_FLIP4 } : c.id === 'b5' ? { id: 'b5', text: CAR_FLIP5 } : c));
    const carIds = CAR.map((c) => c.id), optTop = Math.min(w.rect('yes').y, w.rect('no').y) - 8 * ui;
    let ch;
    for (const sz of (n ? [14, 13, 12, 11, 10] : [chainSize(ctx)])) {
      ch = LG.chain(ctx.scene, CAR, { place: 'top', size: sz, layout: rowLay(ctx, 5) });
      if (chainBottom(LG.chain(ctx.scene, flipped, { place: 'top', size: sz, layout: rowLay(ctx, 5) }), carIds) <= optTop) break;
    }
    S.chain = ch;
    await ctx.play(reframe(ctx, [-2.6, -1.1, 2.6, 1.1], { insets: { top: ch.inset().top, bottom: w.inset().bottom }, pad: 6, runTime: 0.8 }));
    await ctx.play(ch.show());
    await ctx.wait(0.3);
    await ctx.play(ch.flip('b4', CAR_FLIP4));
    await ctx.play(ch.flip('b5', CAR_FLIP5));
  });

  beat('car-chain', {
    learn: 'Two beliefs were flipped (↺), so that they hook on. Then the links run all the way from front-wheel drive to expensive.',
    teach: 'Two flips: front-wheel drive → expensive.',
    ask: 'Which two beliefs had to be flipped, and why?',
    answer: 'The light-car and the low-powered-car beliefs: as written, their if-parts were no other belief’s then-part, so they could not hook on.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain, A = area(ctx), ui = ctx.uiScale;
    // the answers have done their job: they go, and the chain's two ends are joined in one line under it (the chain stays)
    await ctx.play(S.opts.hide());
    for (const id of ['b4', 'b2', 'b5', 'b3']) await ctx.play(ch.flash(id));
    S.carSumY = chainBottom(ch, CAR.map((c) => c.id)) + 16 * ui;
    const sum = (S.carSum = rich(ctx, [['So: if a car is ', W_], ['front-wheel drive', TEAL], [', it is ', W_], ['expensive', GOLD], ['.', W_]],
      [A.cx, S.carSumY], { size: fs(ctx) }));
    await ctx.play(sum.show());
  });

  // the reveal chain read "not light" as heavy and "not low-powered" as powerful without saying so: the lesson takes that back
  beat('confess', {
    learn: 'I have to confess: the flipped boxes add more than a flip. “So it is heavy” and “so it is powerful” were never said.',
    teach: 'The flipped boxes add more than a flip.',
    ask: 'What did the chain assume that the driver never said?',
    answer: 'That a car that is not light is heavy, and one that is not low-powered is powerful. A medium car would be neither, and would break the chain.',
  }, async (ctx) => {
    ctx.say();
    const ch = S.chain, f = (id) => ch.mobs.find((m) => m.attrs && m.attrs['data-link'] === id);
    // the two flipped boxes, where "so it is heavy" and "so it is powerful" were slipped in
    for (const id of ['b4', 'b5']) await ctx.play(E.ShowPassingFlash(f(id), { color: W_, runTime: 1.0 }));
    // what was slipped in, written under the chain's two ends in gray
    const note = (S.carNote = rich(ctx, [['never said: not light = heavy, not low-powered = powerful', K.muted]], [area(ctx).cx, S.carSumY + S.carSum.h + 10 * ctx.uiScale], { size: fs(ctx) - 2 }));
    await ctx.play(note.show());
  });

  // what the take-back means for the learner's answer: the "no" stands, on one condition, written under the gray line
  beat('confess-why', {
    learn: 'A medium car would break the chain. Our “no” holds only if, to this driver, every car is light or heavy, and low- or high-powered.',
    teach: 'A medium car would break the chain.',
    ask: 'Is the answer “no” still right?',
    answer: 'Yes, as long as the driver sorts every car as light or heavy, and as low- or high-powered. A car in between would break the chain.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, N = S.carNote;
    // the joined line, the answer the condition is about, pulses; then the condition writes on under the gray line
    await ctx.play(Indicate(S.carSum.mobs, { scale: 1.05, runTime: 0.9 }));
    const y = S.carSumY + S.carSum.h + 10 * ui + N.h + 8 * ui;
    const cond = rich(ctx, [['holds only if every car is light or heavy, and low- or high-powered', W_]], [area(ctx).cx, y], { size: fs(ctx) - 2 });
    await ctx.play(cond.show());
  });

  // ================================================================== 9. back to the machine, what to keep, and what comes next
  beat('resolve', {
    learn: 'Back to the machine. A direct proof works like it: accept every premise, and the first if-part always brings the last then-part.',
    teach: 'The machine as a proof.',
    ask: 'What happens to a proof if one link is false?',
    answer: 'The conclusion is no longer guaranteed: a proof is only as good as its premises.',
  }, async (ctx) => {
    ctx.tint(off(TT.car));
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const chainParts = [['a', TEAL], [' → b,  b → c,  …,  f → ', W_], ['g', GOLD]];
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

  beat('takeaway', {
    learn: 'Four things to keep. The first two are the heart of the lesson: how a direct proof is built, and what it proves.',
    teach: 'Four things to keep.',
    ask: 'What is a direct proof, and what does it prove?',
    answer: 'A chain of if-thens in which each then-part is the next if-part. It proves that the first if-part leads to the last then-part: a → g, a theorem.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const A = area(ctx), n = ctx.narrow, ui = ctx.uiScale;
    const left = A.x0 + (n ? 4 : 40) * ui, width = A.x1 - left - 4 * ui, numW = (n ? 26 : 38) * ui;
    const size = n ? 16 : 20;
    const items = TAKEAWAY.map((parts) => rich(ctx, parts, [left + numW, 0], { size, width: width - numW, align: 'left' }));
    const gap = (n ? 16 : 14) * ui, total = items.reduce((s, it) => s + it.h, 0) + gap * (items.length - 1);
    let y = Math.max(A.y0 + 6 * ui, (A.y0 + A.y1) / 2 - total / 2);
    const rows = items.map((it, k) => {
      const placed = rich(ctx, TAKEAWAY[k], [left + numW, y], { size, width: width - numW, align: 'left' });
      const num = Text(`${k + 1}`, { space: 'hud', at: [left + numW / 2 - 4 * ui, y + size * ui * 0.75], size: size + 4, color: K.muted, z: 30 });
      y += it.h + gap;
      return { placed, num };
    });
    for (const r of rows) await ctx.play(AnimGroup([FadeIn(r.num, { runTime: 0.5 }), r.placed.show()]));
  });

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
