// "Drawing Conclusions": the opening quote, then 12 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. A passage is taken as literally true, and every conclusion is true, false or not certain.
// S holds what later beats reuse; the first real beat (dinner) resets it, so replaying the beats up to any step rebuilds the same picture.
(function (root) {
  const { Text, Create, Write, FadeIn, FadeOut, Transform, Rotate, LaggedStart, AnimGroup, Track, Indicate, Wait } = E;
  const FG = root.FIG;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- what the sorters hold
  const BINS = [{ id: 'true', text: 'true' }, { id: 'false', text: 'false' }, { id: 'unsure', text: 'not certain' }];
  // (the tags are what stays in a bin; on a phone the three bins are narrow, so the tags there are two to four characters and never say the opposite of their card)
  const forScreen = (ctx, cards) => cards.map((c) => ({ id: c.id, text: c.text, tag: ctx.narrow ? c.tagN : c.tag }));
  const MUGGS_CARDS = [
    { id: 'c1', text: 'Muggs was an Airedale.', tag: 'Airedale', tagN: 'dog' },
    { id: 'c2', text: 'The dog bit at least forty people.', tag: 'forty bitten', tagN: '40' },
    { id: 'c3', text: 'Muggs was eleven when he died.', tag: 'eleven', tagN: '11' },
    { id: 'c4', text: 'The Major missed when he fired.', tag: 'Major missed', tagN: 'miss' },
    { id: 'c5', text: 'Everyone who got candy had been bitten.', tag: 'candy, so bitten', tagN: 'gift' },
  ];
  const MUGGS_KEY = { c1: 'true', c2: 'true', c3: 'false', c4: 'unsure', c5: 'unsure' };
  const TROLL_CARDS = [
    { id: 't1', text: 'The trolls had been quarrelling.', tag: 'quarrelling', tagN: 'fuss' },
    { id: 't2', text: 'The dwarves couldn’t hear anything in the sacks.', tag: 'heard nothing', tagN: 'deaf' },
    { id: 't3', text: 'Daylight turned the trolls into stone.', tag: 'turned to stone', tagN: 'rock' },
    { id: 't4', text: 'Bilbo told his part more than once.', tag: 'told again', tagN: 'told' },
  ];
  const TROLL_KEY = { t1: 'true', t2: 'false', t3: 'unsure', t4: 'true' };
  const GUESSES = [
    { id: 'meatballs', text: 'There will be meatballs.' },
    { id: 'person', text: 'Peg is a person.' },
    { id: 'wife', text: 'Peg is the host’s wife.' },
  ];
  const THOUGHT_TAGS = { meatballs: 'There will be meatballs.', person: 'Peg is a person.', wife: 'Peg is the host’s wife.', none: 'There are no meatballs tonight.' };

  // ---------------------------------------------------------------- helpers
  // fade out everything on the stage (a new scene begins)
  async function wipe(ctx, runTime = 0.7, ...alongside) {
    const list = ctx.scene.mobs.slice();
    await ctx.play(FadeOut(list, { runTime }), ...alongside);
  }
  const sz = (ctx) => (ctx.narrow ? 13 : 16); // text size inside the little pictures

  // The words someone says, in a band under the top edge. Returns the label and the height it takes.
  function band(ctx, text) {
    const ui = ctx.uiScale, ins = ctx.insets, size = ctx.narrow ? 16 : 19;
    const width = Math.min(600, ctx.size.w - ins.left - ins.right - 16);
    const h = W.measure(text, { size: size * ui, width }).h;
    const mob = Text(text, { space: 'hud', at: [ins.left + (ctx.size.w - ins.left - ins.right) / 2, ins.top + 6 + h / 2], size, width, color: K.text, z: 30 });
    return { mob, h: Math.ceil(h + 10) };
  }

  // The three bins (true / false / not certain) as a panel of tags along the bottom.
  function makeBins(ctx) {
    const size = ctx.narrow ? 13 : 15;
    const L = FG.binLayout(ctx, size, [[THOUGHT_TAGS.meatballs], [THOUGHT_TAGS.none], [THOUGHT_TAGS.person, THOUGHT_TAGS.wife]]);
    const names = ['true', 'false', 'not certain'];
    const boxes = L.bins.map((b) => W.rectMob([b.x, b.y, b.w, b.h], { z: 50 }));
    const heads = L.bins.map((b, k) => Text(names[k], { space: 'hud', at: [b.hx, b.hy], size: size + 1, width: ctx.narrow ? 60 * ctx.uiScale : null, color: K.text, z: 51 }));
    const tag = (text, bin, j, from) => Text(text, { space: 'hud', at: from || [L.bins[bin].tagX(j), L.bins[bin].tagY(j)], size, width: L.bins[bin].tagW, color: K.text, z: 52 });
    const target = (bin, j) => [L.bins[bin].tagX(j), L.bins[bin].tagY(j)];
    return { L, boxes, heads, tag, target, inset: Math.ceil(L.height + 16 * ctx.uiScale) };
  }

  // the camera region around some panels
  const panelsBox = (ks, narrow) => FG.union(ks.map((k) => FG.panelBox(k, narrow)), 0.15);
  // on a narrow stage the pictures stand in one column; above a sorter they slide into a 2 x 2 grid, one shift per picture
  const allMobs = (x) => (x instanceof E.Mob ? [x] : Array.isArray(x) ? x.flatMap(allMobs) : x && typeof x === 'object' ? Object.values(x).flatMap(allMobs) : []);
  const toGrid = (groups, skip = []) => groups.map((g, k) => {
    const [cx, cy] = FG.panelOrigin(k, true), [gx, gy] = FG.gridOrigin(k);
    const mobs = allMobs(g).filter((m) => !skip.includes(m));
    return mobs.length && (gx !== cx || gy !== cy) ? E.Shift(mobs, [gx - cx, gy - cy], { runTime: 1.3 }) : null;
  }).filter(Boolean);
  const stripBox = (ks, narrow) => (narrow ? FG.union(ks.map((k) => FG.gridBox(k)), 0.15) : panelsBox(ks, narrow));

  // ================================================================ the beats

  // 2 ------------------------------------------------------------------
  beat('dinner', {
    learn: 'Dinner at a friend’s. The host says the spaghetti’s on the table, and Peg is serving the meatballs. What do the guests now know?',
    teach: 'The host’s announcement.',
    ask: 'What do the guests know for sure after hearing this?',
    answer: 'Only what the sentence says: there is spaghetti, and Peg will serve meatballs. Who Peg is, it never says.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const speech = band(ctx, '“Spaghetti’s on the table, folks. Peg is serving the meatballs.”');
    S.speech = speech;
    ctx.frameNow(FG.DINNER0, { insets: { top: speech.h + 10 }, pad: 14 });
    const g = (S.g = FG.dinner());
    await ctx.play(LaggedStart([Create(g.table, { runTime: 0.9 }), Create(g.bowl, { runTime: 0.9 }), Create(g.guestL, { runTime: 0.9 }), Create(g.guestR, { runTime: 0.9 }), Create(g.host, { runTime: 0.9 }), Create(g.door, { runTime: 0.9 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Create(g.talk, { runTime: 0.5 }), Write(speech.mob, { runTime: 2 })], { lagRatio: 0.3 }));
  });

  // 3 ------------------------------------------------------------------
  beat('guest-thoughts', {
    learn: 'Each guest draws a conclusion. Which one does the sentence really guarantee? Tap it.',
    teach: 'Tap the thought the sentence guarantees.',
    ask: 'Which thought does the sentence guarantee?',
    answer: '“There will be meatballs.” The other two may be true, but the sentence does not settle them.',
  }, async (ctx) => {
    ctx.say();
    const g = S.g, speech = S.speech;
    const w = (S.opts = W.options(ctx.scene, GUESSES, {}));
    await ctx.play(ctx.frame(FG.DINNER, { insets: Object.assign({ top: speech.h + 10 }, w.inset()), pad: 14, runTime: 1 }));
    await ctx.play(LaggedStart([Create(g.thoughtL, { runTime: 1 }), Create(g.thoughtR, { runTime: 1 }), FadeIn(g.query, { runTime: 0.6 })], { lagRatio: 0.35 }));
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'meatballs' });
    const ok = pick === 'meatballs';
    ctx.say(ok ? 'Yes. If Peg serves meatballs, there are meatballs. Whether Peg is a person, or anyone’s wife, the sentence never says.'
      : 'Only the meatballs are guaranteed. Peg could be anyone, or anything. The guests filled that part in themselves.', 'Guaranteed: the meatballs.');
    const unknown = GUESSES.filter((x) => x.id !== 'meatballs').map((x) => {
      const r = w.rect(x.id);
      return Text('?', { space: 'hud', at: ctx.narrow ? [r.x + r.w + 16, r.y + r.h / 2] : [r.x + r.w / 2, r.y - 16], size: 22, color: K.muted, z: 52 });
    });
    S.unknown = unknown;
    await ctx.play(w.reveal('meatballs'));
    await ctx.play(LaggedStart(unknown.map((u) => FadeIn(u, { runTime: 0.5 })), { lagRatio: 0.3 }));
  });

  // 4 ------------------------------------------------------------------
  beat('three-bins', {
    learn: 'Take the sentence as true. Each conclusion is then true, false, or not certain: the sentence can’t settle it either way.',
    teach: 'Three bins: true, false, not certain.',
    ask: 'Where does “There are no meatballs tonight” go, and why?',
    answer: 'False: it contradicts the sentence.',
  }, async (ctx) => {
    ctx.say();
    const speech = S.speech;
    const b = (S.bins = makeBins(ctx));
    const w = S.opts;
    const from = (id) => { const r = w.rect(id); return [r.x + r.w / 2, r.y + r.h / 2]; };
    const tags = { meatballs: b.tag(THOUGHT_TAGS.meatballs, 0, 0, from('meatballs')), person: b.tag(THOUGHT_TAGS.person, 2, 0, from('person')), wife: b.tag(THOUGHT_TAGS.wife, 2, 1, from('wife')) };
    // the options fade as the bins appear; their words travel into the bins
    for (const t of Object.values(tags)) { t.set({ opacity: 0 }); }
    await ctx.play(ctx.frame(FG.DINNER, { insets: { top: speech.h + 10, bottom: b.inset }, pad: 14, runTime: 1 }),
      LaggedStart(b.boxes.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([Write(b.heads[0], { runTime: 0.6 }), Write(b.heads[1], { runTime: 0.6 })], { lagRatio: 0.3 }));
    ctx.scene.add(...Object.values(tags));
    await ctx.play(w.hide(), FadeOut(S.unknown, { runTime: 0.5 }), ...Object.entries(tags).map(([id, t], i) => new AnimGroup([FadeIn(t, { runTime: 0.01 }), Transform(t, { at: b.target(id === 'meatballs' ? 0 : 2, id === 'wife' ? 1 : 0) }, { runTime: 1.4 })])));
    await ctx.wait(0.3);
    // a new thought is false
    const mid = [ctx.size.w / 2, ctx.insets.top + speech.h + 40];
    const none = b.tag(THOUGHT_TAGS.none, 1, 0, mid);
    await ctx.play(Write(none, { runTime: 1.2 }));
    await ctx.play(Transform(none, { at: b.target(1, 0) }, { runTime: 1 }));
    await ctx.wait(0.2);
    await ctx.play(Write(b.heads[2], { runTime: 0.8 }));
    S.tagMobs = [...Object.values(tags), none];
  });

  // 5 ------------------------------------------------------------------
  beat('muggs', {
    learn: 'Another story, taken as true. The family Airedale, Muggs, bites. Each Christmas Mother sends candy to all he bit: forty or more.',
    teach: 'Muggs, the biting Airedale.',
    ask: 'How many people had Muggs bitten, according to the story?',
    answer: 'At least forty: the story says the list of people he bit reached forty or more names.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, o = FG.panelOrigin;
    S.frames = [0, 1, 2, 3].map((k) => FG.frameMob(k, nar));
    S.m = { list: FG.muggsList(o(0, nar), sz(ctx)), why: FG.muggsWhy(o(1, nar), sz(ctx)), shot: FG.muggsShot(o(2, nar), sz(ctx)), end: FG.muggsEnd(o(3, nar), sz(ctx)) };
    await wipe(ctx, 0.7, ctx.frame(panelsBox([0], nar), { pad: 12, runTime: 1.2 }));
    const l = S.m.list;
    await ctx.play(LaggedStart([Create(S.frames[0], { runTime: 0.7 }), Create(l.dog, { runTime: 1 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(l.boxes.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.06 }));
    await ctx.play(FadeIn(l.count, { runTime: 0.3 }));
    // the names tick onto the list while the count climbs
    const count = (a) => l.count.setContent(a < 1 ? String(Math.round(a * 40)) : '40+');
    await ctx.play(new AnimGroup([LaggedStart(l.list.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.25 }), Track(count, { runTime: 2.4, rateFunc: E.rate.linear })]));
  });

  // 6 ------------------------------------------------------------------
  beat('muggs-more', {
    learn: 'Someone may have tried to poison him. Major Moberly fired at him by the Seneca Hotel. Muggs lived to almost eleven, biting to the end.',
    teach: 'The rest of Muggs’s story.',
    ask: 'Did Muggs live to be eleven?',
    answer: 'Not quite: almost eleven.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow;
    // the first picture fades while the camera moves on, so no sliver of it shows at the edge (it comes back in the sort strip)
    S.pic0 = allMobs([S.frames[0], S.m.list]);
    await ctx.play(ctx.frame(panelsBox([1, 2, 3], nar), { pad: 12, runTime: 1.3 }), Transform(S.pic0, { opacity: 0 }, { runTime: 0.8 }));
    const y = S.m.why;
    await ctx.play(LaggedStart([Create(S.frames[1], { runTime: 0.7 }), Create(y.dog, { runTime: 0.9 }), Create(y.bowl, { runTime: 0.7 }), Write(y.query[0], { runTime: 0.6 })], { lagRatio: 0.3 }));
    const s = S.m.shot;
    await ctx.play(LaggedStart([Create(S.frames[2], { runTime: 0.7 }), Create(s.awning, { runTime: 0.8 }), Write(s.hotel[0], { runTime: 0.8 }), Create(s.major, { runTime: 1.2 }), Create(s.puff, { runTime: 0.7 }), Create(s.dog, { runTime: 0.8 }), Create(s.post, { runTime: 0.4 }), Create(s.sign, { runTime: 0.8 })], { lagRatio: 0.3 }));
    const e = S.m.end;
    await ctx.play(LaggedStart([Create(S.frames[3], { runTime: 0.7 }), Create(e.door, { runTime: 0.8 }), Create(e.visitor, { runTime: 0.9 }), Create(e.dog, { runTime: 0.9 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart(e.candles.map((c) => Create(c, { runTime: 0.4 })), { lagRatio: 0.08 }));
    await ctx.play(LaggedStart([...e.flames.map((f) => FadeIn(f, { runTime: 0.3 })), Write(e.age[0], { runTime: 0.8 })], { lagRatio: 0.1 }));
  });

  // 7 ------------------------------------------------------------------
  beat('sort-muggs', {
    learn: 'Sort five conclusions about Muggs. Take the story as literally true. Tap a bin for each card.',
    teach: 'Sort each card into a bin.',
    ask: 'Which bin does each conclusion go in?',
    answer: 'Airedale: true. At least forty: true. Eleven when he died: false (almost eleven). The Major missed: not certain. Everyone who got candy had been bitten: not certain.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow;
    const w = (S.sorter = W.sorter(ctx.scene, forScreen(ctx, MUGGS_CARDS), BINS, {}));
    // in the strip the four pictures are too small to carry their little words: the pictures stay, the words go (the numbers stay on a wide screen)
    const words = [...S.m.shot.hotel, ...S.m.shot.sign, ...S.m.why.query].concat(nar ? S.m.end.age : []);
    const slide = nar ? toGrid([0, 1, 2, 3].map((k) => [S.frames[k], [S.m.list, S.m.why, S.m.shot, S.m.end][k]]), words) : [];
    await ctx.play(ctx.frame(stripBox([0, 1, 2, 3], nar), { insets: w.inset(), pad: 8, runTime: 1.3 }), FadeOut(words, { runTime: 0.8 }), Transform(S.pic0, { opacity: 1 }, { runTime: 0.8 }), ...slide);
    await ctx.play(w.show());
    await ctx.ask(w, { default: Object.assign({}, MUGGS_KEY) });
    ctx.say('Two true, one false, two not certain. The Major could have missed, or hit a dog that lived on. Both fit the story.', 'Each card in its bin.');
    await ctx.play(w.reveal(MUGGS_KEY));
  });

  // 8 ------------------------------------------------------------------
  beat('two-pictures', {
    learn: 'Not certain means you can picture it both ways and the story still holds. A miss fits. So does a hit Muggs survived.',
    teach: 'Two pictures, both fit the story.',
    ask: 'Describe a version of events in which the Major hit Muggs and the story is still true.',
    answer: 'He hit him, the wound healed, and Muggs lived to almost eleven. Since a miss fits too, “missed” is not certain.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    // the card grows from the sorter's place into a band at the top
    const text = MUGGS_CARDS[3].text, size = nar ? 16 : 19;
    const cw = Math.min(380, ctx.size.w - ins.left - ins.right - 24), ch = W.measure(text, { size: size * ui, width: cw - 24 }).h + 18;
    const cx = ins.left + (ctx.size.w - ins.left - ins.right) / 2, cy = ins.top + 6 + ch / 2;
    const card = W.rectMob([cx - cw / 2, cy - ch / 2, cw, ch], { z: 50 });
    const cardText = Text(text, { space: 'hud', at: [cx, cy], size, width: cw - 24, z: 51 });
    // two panels: a miss and a graze
    const pos = nar ? [[0, 0], [0, -(FG.PH + 1.3)]] : [[0, 0], [FG.PW + 0.9, 0]];
    const frames = pos.map(([x, y]) => FG.rect(x, y, x + FG.PW, y + FG.PH));
    const pic = pos.map((p, i) => {
      const [ox, oy] = p, g = { parts: [] };
      g.major = art(FG.ART.major, { at: [ox + 1.3, oy + 2.1], h: 3.5 });
      g.puff = art(FG.ART.puff, { at: [ox + 3.1, oy + 2.55], h: 1.0, stroke: K.muted, width: 1.5 });
      if (i === 0) { // wide of the dog; the dog runs off
        g.shot = [FG.line([ox + 3.55, oy + 2.8], [ox + 6.1, oy + 3.5], { dash: '6 6', width: 1.6, stroke: K.muted })];
        g.dog = art(FG.ART.dog, { at: [ox + 5.0, oy + 1.0], h: 1.6 });
        g.speed = [FG.line([ox + 3.3, oy + 1.25], [ox + 3.9, oy + 1.25], { width: 1.6 }), FG.line([ox + 3.2, oy + 0.95], [ox + 3.9, oy + 0.95], { width: 1.6 }), FG.line([ox + 3.4, oy + 0.65], [ox + 3.9, oy + 0.65], { width: 1.6 })];
        g.extra = [];
      } else { // a graze; the candles keep counting
        g.shot = [FG.line([ox + 3.55, oy + 2.8], [ox + 4.35, oy + 1.15], { dash: '6 6', width: 1.6, stroke: K.muted })];
        g.dog = art(FG.ART.dog, { at: [ox + 4.8, oy + 1.0], h: 1.6 });
        g.speed = [];
        g.extra = art(FG.ART.bandage, { at: [ox + 4.2, oy + 0.55], w: 0.5, h: 0.4, stroke: K.text, width: 1.5 });
        const cr = FG.candleRow([ox, oy], { x0: 3.0, step: 0.3, base: 3.85, s: 0.55 });
        g.candles = cr.candles; g.flames = cr.flames;
        g.age = Text('almost 11', { at: [ox + 4.75, oy + 3.2], size: sz(ctx) * 1.1, color: K.num, z: 30 });
      }
      g.label = Text('fits the story', { at: [ox + FG.PW / 2, oy - 0.45], size: nar ? 14 : 17, color: K.text, z: 30 });
      return g;
    });
    const box = [Math.min(...pos.map((p) => p[0])) - 0.2, Math.min(...pos.map((p) => p[1])) - 0.9, Math.max(...pos.map((p) => p[0])) + FG.PW + 0.2, Math.max(...pos.map((p) => p[1])) + FG.PH + 0.2];
    await wipe(ctx, 0.7, ctx.frame(box, { insets: { top: ch + 12 }, pad: 10, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(card, { runTime: 0.6 }), Write(cardText, { runTime: 1 })], { lagRatio: 0.3 }));
    for (let i = 0; i < 2; i++) {
      const g = pic[i];
      await ctx.play(LaggedStart([Create(frames[i], { runTime: 0.6 }), Create(g.major, { runTime: 0.9 }), Create(g.puff, { runTime: 0.5 }), Create(g.shot, { runTime: 0.7 }), Create(g.dog, { runTime: 0.8 }), Create(g.speed, { runTime: 0.4 }), Create(g.extra, { runTime: 0.5 })], { lagRatio: 0.25 }));
      if (g.candles) await ctx.play(LaggedStart([...g.candles.map((c) => Create(c, { runTime: 0.3 })), ...g.flames.map((f) => FadeIn(f, { runTime: 0.3 })), Write(g.age, { runTime: 0.6 })], { lagRatio: 0.05 }));
      await ctx.play(Write(g.label, { runTime: 0.6 }));
    }
  });

  // 9 ------------------------------------------------------------------
  beat('confess', {
    learn: 'I have to confess: the candy card fooled me at first. The story says the bitten got candy. It never says only the bitten did.',
    teach: 'The story’s arrow and the card’s arrow.',
    ask: 'Could Mother have sent candy to someone Muggs never bit?',
    answer: 'Nothing in the story rules it out, so the card is not certain. Turning a statement around like this is a trap that a later lesson names (the converse).',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, ins = ctx.insets, nar = ctx.narrow;
    const size = nar ? 18 : 25, lab = nar ? 14 : 17;
    const free = { x0: ins.left + 10, x1: ctx.size.w - ins.right - 10, y0: ins.top + 6, y1: ctx.size.h - ins.bottom - 6 };
    const cx = (free.x0 + free.x1) / 2, fw = free.x1 - free.x0;
    const text = MUGGS_CARDS[4].text;
    const cw = Math.min(420, fw), ch = W.measure(text, { size: size * ui, width: cw - 24 }).h + 20;
    const rowH = 34 * ui, labH = (lab + 8) * ui, gap = 18 * ui;
    const blockH = labH + rowH + gap + ch + gap + labH + rowH;
    let y = free.y0 + Math.max(0, (free.y1 - free.y0 - blockH) / 2);
    const labY1 = y + labH / 2, row1 = y + labH + rowH / 2; y += labH + rowH + gap;
    const cardY = y + ch / 2; y += ch + gap;
    const labY2 = y + labH / 2, row2 = y + labH + rowH / 2;
    const card = W.rectMob([cx - cw / 2, cardY - ch / 2, cw, ch], { z: 50, stroke: K.text });
    const cardText = Text(text, { space: 'hud', at: [cx, cardY], size, width: cw - 24, z: 51 });
    const ww = [W.measure('bitten', { size: size * ui }).w, W.measure('got candy', { size: size * ui }).w];
    const alen = Math.min(70 * ui, fw - ww[0] - ww[1] - 40 * ui);
    const total = ww[0] + ww[1] + alen + 28 * ui, x0 = cx - total / 2;
    const xa = x0 + ww[0] + 14 * ui, xb = xa + alen;
    const word = (s, x, w, yy) => Text(s, { space: 'hud', at: [x + w / 2, yy], size, color: K.text, z: 52 });
    const arrow = (yy) => {
      const h = 7 * ui;
      return { shaft: new E.PathMob([[xa, yy], [xb, yy]], { space: 'hud', stroke: K.text, width: 2.5, z: 52 }), head: new E.PathMob([[xb - 2 * h, yy - h], [xb, yy], [xb - 2 * h, yy + h]], { space: 'hud', stroke: K.text, width: 2.5, z: 52 }) };
    };
    const L1 = Text('the story says', { space: 'hud', at: [cx, labY1], size: lab, color: K.muted, z: 52 });
    const L2 = Text('the card says', { space: 'hud', at: [cx, labY2], size: lab, color: K.muted, z: 52 });
    const r1 = { a: word('bitten', x0, ww[0], row1), b: word('got candy', xb + 14 * ui, ww[1], row1), arr: arrow(row1) };
    const r2 = { a: word('bitten', x0, ww[0], row2), b: word('got candy', xb + 14 * ui, ww[1], row2), arr: arrow(row2) };
    await wipe(ctx, 0.7);
    await ctx.play(LaggedStart([Create(card, { runTime: 0.7 }), Write(cardText, { runTime: 1 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Write(L1, { runTime: 0.6 }), Write(r1.a, { runTime: 0.5 }), Create(r1.arr.shaft, { runTime: 0.5 }), Create(r1.arr.head, { runTime: 0.3 }), Write(r1.b, { runTime: 0.6 })], { lagRatio: 0.35 }));
    await ctx.play(LaggedStart([Write(L2, { runTime: 0.6 }), Write(r2.a, { runTime: 0.5 }), Create(r2.arr.shaft, { runTime: 0.5 }), Create(r2.arr.head, { runTime: 0.3 }), Write(r2.b, { runTime: 0.6 })], { lagRatio: 0.35 }));
    await ctx.wait(0.4);
    // the card's arrow swings round: it now runs from "got candy" back to "bitten"
    const about = [(xa + xb) / 2, row2];
    await ctx.play(AnimGroup([Rotate(r2.arr.shaft, 180, about, { runTime: 1.2 }), Rotate(r2.arr.head, 180, about, { runTime: 1.2 })]));
  });

  // 10 -----------------------------------------------------------------
  beat('trolls', {
    learn: 'A wizard’s voice kept the trolls quarrelling till daylight ended them. Dwarves in sacks heard it all, then made Bilbo tell it twice.',
    teach: 'A story of trolls and sacks.',
    ask: 'What ended the trolls, according to this passage?',
    answer: 'Daylight: the light came and made an end of them, and the passage does not say how. Also on screen: the voice kept them quarrelling, and Bilbo told it twice.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, o = FG.panelOrigin;
    S.tf = [0, 1, 2].map((k) => FG.frameMob(k, nar));
    const a = FG.trollsRescue(o(0, nar)), b = FG.trollsLight(o(1, nar)), c = FG.trollsSacks(o(2, nar));
    S.t = { a, b, c };
    await wipe(ctx, 0.7, ctx.frame(panelsBox([0, 1, 2], nar), { pad: 12, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(S.tf[0], { runTime: 0.7 }), Create(a.tree, { runTime: 0.9 }), Create(a.thorn, { runTime: 0.8 }), Create(a.small, { runTime: 0.7 }), Create(a.wizard, { runTime: 1.1 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Create(S.tf[1], { runTime: 0.7 }), Create(b.trolls, { runTime: 1.1, lagRatio: 0.1 }), Create(b.quarrel, { runTime: 0.6 }), Create(b.horizon, { runTime: 0.6 })], { lagRatio: 0.3 }));
    // the light spreads: rays and a sun; the trolls fade (they are never shown turning to stone)
    await ctx.play(LaggedStart([Create(b.sun, { runTime: 0.8 }), ...b.rays.map((r) => Create(r, { runTime: 0.5 }))], { lagRatio: 0.12 }));
    await ctx.play(Transform(b.trolls, { opacity: 0.18 }, { runTime: 1.2 }), Transform(b.quarrel, { opacity: 0 }, { runTime: 0.8 }));
    await ctx.play(LaggedStart([Create(S.tf[2], { runTime: 0.7 }), Create(c.sacks, { runTime: 0.9, lagRatio: 0.2 }), Create(c.faces, { runTime: 0.8, lagRatio: 0.2 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Create(c.bilbo, { runTime: 0.8 }), Create(c.talk, { runTime: 0.9, lagRatio: 0.4 })], { lagRatio: 0.4 }));
  });

  // 11 -----------------------------------------------------------------
  beat('your-turn', {
    learn: 'Your turn. Take the passage as literally true and sort four conclusions. Careful: use only what it says.',
    teach: 'Your turn: sort the four cards.',
    ask: 'Which bin does “Daylight turned the trolls into stone” go in?',
    answer: 'Not certain. Readers of the full story know it happens, but this passage only says the light made an end of them. Outside knowledge is the usual way to get it wrong.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow;
    const w = (S.sorter = W.sorter(ctx.scene, forScreen(ctx, TROLL_CARDS), BINS, { markWrong: true }));
    const slide = nar ? toGrid([[S.tf[0], S.t.a], [S.tf[1], S.t.b], [S.tf[2], S.t.c]]) : [];
    await ctx.play(ctx.frame(stripBox([0, 1, 2], nar), { insets: w.inset(), pad: 8, runTime: 1.3 }), ...slide);
    await ctx.play(w.show());
    const d = await ctx.ask(w, { default: Object.assign({}, TROLL_KEY) });
    let learn;
    if (d.t3 === 'true') learn = 'You know the story, so stone feels true. But this passage only says daylight made an end of them. On its own: not certain.';
    else if (d.t3 === 'false') learn = 'False would mean the passage says it did not happen. It only says daylight made an end of them, so stone is not certain.';
    else if (d.t2 !== 'false') learn = 'The dwarves heard it all from inside the sacks, so “couldn’t hear” is false. Stone is right: not certain.';
    else if (d.t4 !== 'true') learn = 'Bilbo told his part twice over, so “more than once” is true. Stone is right: not certain.';
    else if (d.t1 !== 'true') learn = 'The wizard’s voice kept them quarrelling, so that card is true. Stone is right: not certain.';
    else learn = 'All four right. Stone is how the full story goes, but this passage only says daylight made an end of them.';
    ctx.say(learn, 'The four cards, checked.');
    await ctx.play(w.reveal(TROLL_KEY));
  });

  // 12 -----------------------------------------------------------------
  beat('peg', {
    learn: 'Back at dinner. The guests were sure Peg was a person bringing a dish. The sentence promised only meatballs. The rest they supplied.',
    teach: 'Back at the dinner table.',
    ask: 'What mistake did the guests make?',
    answer: 'They treated not-certain conclusions as if they were true.',
  }, async (ctx) => {
    ctx.say();
    const speech = band(ctx, '“Spaghetti’s on the table, folks. Peg is serving the meatballs.”');
    const b = makeBins(ctx);
    const g = FG.dinner();
    const tags = [b.tag(THOUGHT_TAGS.meatballs, 0, 0), b.tag(THOUGHT_TAGS.none, 1, 0), b.tag(THOUGHT_TAGS.person, 2, 0), b.tag(THOUGHT_TAGS.wife, 2, 1)];
    const q = Text('?', { at: [1.9, 4.99], size: ctx.narrow ? 13 : 24, color: K.text, z: 30 });
    await wipe(ctx, 0.7, ctx.frame(FG.DINNER0, { insets: { top: speech.h + 10, bottom: b.inset }, pad: 14, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(g.table, { runTime: 0.9 }), Create(g.bowl, { runTime: 0.9 }), Create(g.guestL, { runTime: 0.9 }), Create(g.guestR, { runTime: 0.9 }), Create(g.host, { runTime: 0.9 }), Create(g.door, { runTime: 0.9 }), Create(g.talk, { runTime: 0.5 }), FadeIn(speech.mob, { runTime: 0.6 })], { lagRatio: 0.15 }));
    await ctx.play(LaggedStart([...b.boxes.map((m) => Create(m, { runTime: 0.7 })), ...b.heads.map((m) => Write(m, { runTime: 0.5 })), ...tags.map((t) => FadeIn(t, { runTime: 0.5 }))], { lagRatio: 0.12 }));
    await ctx.play(Write(q, { runTime: 0.6 }));
    await ctx.play(Indicate(q, { scale: 1.5, runTime: 0.8 }));
  });

  // 13 -----------------------------------------------------------------
  beat('teaser', {
    learn: 'Next: sentences shaped “if this, then that”. A car-rental counter makes a promise. What exactly does it promise?',
    teach: 'Next: Conditional Statements.',
    ask: 'What is the counter promising?',
    answer: 'That on a day it runs out of cars, it will find you one from a competitor. The next lesson looks at what such a promise does and does not say.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, ins = ctx.insets, nar = ctx.narrow;
    const size = nar ? 18 : 24, width = Math.min(520, ctx.size.w - ins.left - ins.right - 40);
    const t1 = 'If we’re out of cars,', t2 = 'we’ll get you one from our competition.';
    const h1 = W.measure(t1, { size: size * ui, width }).h, h2 = W.measure(t2, { size: size * ui, width }).h;
    const pad = 14 * ui, gap = 26 * ui;
    const bh = pad + h1 + gap + h2 + pad, bw = Math.min(width + 40 * ui, ctx.size.w - ins.left - ins.right);
    const cx = ins.left + (ctx.size.w - ins.left - ins.right) / 2, y0 = ins.top + 8;
    const sign = W.rectMob([cx - bw / 2, y0, bw, bh], { z: 50, stroke: K.text, width: 2 });
    const a = Text(t1, { space: 'hud', at: [cx, y0 + pad + h1 / 2], size, width, color: K.hyp, z: 51 });
    const bText = Text(t2, { space: 'hud', at: [cx, y0 + pad + h1 + gap + h2 / 2], size, width, color: K.concl, z: 51 });
    const ay = y0 + pad + h1 + gap / 2, h = 6 * ui;
    const shaft = new E.PathMob([[cx, ay - 8 * ui], [cx, ay + 8 * ui]], { space: 'hud', stroke: K.text, width: 2.5, z: 52 });
    const head = new E.PathMob([[cx - h, ay + 8 * ui - h * 1.4], [cx, ay + 8 * ui], [cx + h, ay + 8 * ui - h * 1.4]], { space: 'hud', stroke: K.text, width: 2.5, z: 52 });
    // the counter, a car and a key rack below the sign
    const counter = art(FG.ART.counter, { at: [0, 0.35], w: 7.0, h: 1.5 });
    const clerk = art(FG.ART.bust, { at: [-1.3, 1.95], h: 2.3 });
    const car = art(FG.ART.car, { at: [-4.3, 0.55], h: 1.6, w: 2.2 });
    const rack = [FG.rect(1.6, 1.3, 3.6, 2.9, { stroke: K.text, width: 2, z: 5 }), ...[2.0, 2.6, 3.2].map((x) => FG.line([x, 2.7], [x, 2.15], { width: 1.8 })), ...[2.0, 2.6, 3.2].map((x) => FG.ring([x, 2.0], 0.14, { stroke: K.text, width: 1.8, z: 5 }))];
    await wipe(ctx, 0.7, ctx.frame([-5.4, -0.5, 4.4, 3.1], { insets: { top: bh + 14 }, pad: 12, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(sign, { runTime: 0.8 }), Write(a, { runTime: 1.1 }), Write(bText, { runTime: 1.6 })], { lagRatio: 0.45 }));
    await ctx.play(LaggedStart([Create(shaft, { runTime: 0.4 }), Create(head, { runTime: 0.3 }), Indicate(a, { scale: 1.08, runTime: 0.7 }), Indicate(bText, { scale: 1.08, runTime: 0.7 })], { lagRatio: 0.4 }));
    await ctx.play(LaggedStart([Create(counter, { runTime: 1 }), Create(clerk, { runTime: 0.9 }), Create(rack, { runTime: 0.8 }), Create(car, { runTime: 1 })], { lagRatio: 0.3 }));
  });

  root.LESSON = { title: 'Drawing Conclusions', beats };
})(window);
