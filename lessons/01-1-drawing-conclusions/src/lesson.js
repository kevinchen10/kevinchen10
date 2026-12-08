// "Drawing Conclusions": the opening quote, then 31 beats. Every beat carries its own guide {learn, teach, ask, answer};
// the teacher's guide is built from them. A passage is taken as literally true, and every conclusion is true, false or not certain.
// Written for a first-time reader: each thing is drawn before it is named or asked about, one idea per caption, and the
// reason follows each verdict. The three verdicts keep one wording throughout: true = the words guarantee it,
// false = the words rule it out, not certain = the words don't decide it either way.
// The verdicts are taught on conclusions drawn from the Muggs story (at least forty bitten, eleven when he died, the Major
// missed, the candy card); the dinner is the hook only, and the trolls are the one "your turn".
// Caption colors (LESSON.tint): "almost eleven" is purple like its label and its words in the story's list; "bitten" and "got candy" are periwinkle and pink like
// the words of the two arrows, from the step that draws them; the ad's "if" and "then" parts are teal and gold like its headline.
// S holds what later beats reuse; the first real beat (dinner) resets it, so replaying the beats up to any step rebuilds the same picture.
(function (root) {
  const { Text, Label, Create, Write, FadeIn, FadeOut, Transform, TransformMatchingTex, LaggedStart, AnimGroup, Track, Indicate } = E;
  const FG = root.FIG;
  const { K, art } = FG;
  const S = {};
  const beats = [];
  const beat = (id, guide, run) => beats.push({ id, guide, run });
  const quoteBeat = root.Q.beat(); // the opening quote, with one line that says who wrote it and what the hard word means
  quoteBeat.guide.learn = 'René Descartes, a French thinker, warns against “precipitancy”: rushing to a conclusion. This lesson practices not rushing.';
  quoteBeat.guide.answer = 'Not certain. He would not accept it as true until the words made it clear; calling it true anyway is the rushing (precipitancy) he warns against.';
  beats.push(quoteBeat);

  // ---------------------------------------------------------------- what the widgets hold
  const BINS = [{ id: 'true', text: 'true' }, { id: 'false', text: 'false' }, { id: 'unsure', text: 'not certain' }];
  // (the tags are what stays in a bin; on a phone the three bins are narrow, so the tags there are shorter, may wrap to two lines, and never say the opposite of their card)
  const forScreen = (ctx, cards) => cards.map((c) => ({ id: c.id, text: c.text, tag: ctx.narrow ? c.tagN : c.tag }));
  // three conclusions a reader might draw from the Muggs story: one the words guarantee, one they rule out, one they leave open
  const CLAIMS = [
    { id: 'missed', text: 'The Major missed when he fired.', tag: 'The Major missed.' },
    { id: 'forty', text: 'The dog bit at least forty people.', tag: 'At least forty bitten.' },
    { id: 'eleven', text: 'Muggs was eleven when he died.', tag: 'Eleven when he died.' },
  ];
  const TAG = Object.fromEntries(CLAIMS.map((c) => [c.id, c.tag]));
  // where each tag sits: [bin, row]. The third bin holds two tags while it waits for its name, the Major's on top.
  const SLOT = { forty: [0, 0], eleven: [2, 1], missed: [2, 0] };
  const CANDY_CARD = 'Everyone who got candy had been bitten.';
  const MUGGS_WORDS = [
    'Muggs, an Airedale, bit people.',
    'The writer’s mother sent candy to each person he bit: forty or more names.',
    'Old Major Moberly once fired at him.',
    [['Muggs lived to be '], ['almost eleven', K.eleven], ['.']], // a line in colored stretches: "almost eleven" is purple, as in the captions
  ];
  const TROLL_CARDS = [
    { id: 't1', text: 'The trolls had been quarreling.', tag: 'quarreling', tagN: 'argued' },
    { id: 't2', text: 'The dwarves couldn’t hear anything in the sacks.', tag: 'heard nothing', tagN: 'can’t hear' },
    { id: 't3', text: 'Daylight turned the trolls into stone.', tag: 'turned to stone', tagN: 'stone' },
    { id: 't4', text: 'Bilbo told his side more than once.', tag: 'told again', tagN: 'told twice' },
  ];
  const TROLL_KEY = { t1: 'true', t2: 'false', t3: 'unsure', t4: 'true' };
  const SPEECH = '“Spaghetti’s on the table, folks. Peg is serving the meatballs.”';

  // ---------------------------------------------------------------- helpers
  // fade out everything on the stage (a new scene begins)
  async function wipe(ctx, runTime = 0.7, ...alongside) {
    const list = ctx.scene.mobs.slice();
    await ctx.play(FadeOut(list, { runTime }), ...alongside);
  }
  const sz = (ctx) => (ctx.narrow ? 13 : 16); // text size inside the little pictures
  const tc = (c, s) => `\\textcolor{${c}}{${s}}`;
  // A line of plain text in stretches, some in color: segs = [[text, color?], ...]. Each word is its own span, as in Text, so Write still works.
  function SegText(segs, opts) {
    const m = Text(segs.map((g) => g[0]).join(''), opts);
    m.render = function (el) {
      el = el || this.el;
      el.innerHTML = '';
      for (const [t, c] of segs) {
        for (const w of t.split(/(\s+)/)) {
          if (!w) continue;
          const sp = document.createElement('span'); sp.textContent = w; if (c) sp.style.color = c; el.appendChild(sp);
        }
      }
      this.leaves = null;
    };
    return m;
  }
  const plain = (l) => (typeof l === 'string' ? l : l.map((g) => g[0]).join(''));

  // The words someone says, in a band under the top edge. Returns the label and the height it takes.
  function band(ctx, text) {
    const ui = ctx.uiScale, ins = ctx.insets, size = ctx.narrow ? 16 : 19;
    const width = Math.min(600, ctx.size.w - ins.left - ins.right - 16);
    const h = W.measure(text, { size: size * ui, width }).h;
    const mob = Text(text, { space: 'hud', at: [ins.left + (ctx.size.w - ins.left - ins.right) / 2, ins.top + 6 + h / 2], size, width, color: K.text, z: 30 });
    return { mob, h: Math.ceil(h + 10) };
  }

  // the dinner table, its host and guests, drawn on (the hook, and again at the end)
  const drawDinner = (g) => [Create(g.table, { runTime: 0.9 }), Create(g.bowl, { runTime: 0.9 }), Create(g.guestL, { runTime: 0.9 }), Create(g.guestR, { runTime: 0.9 }), Create(g.host, { runTime: 0.9 })];

  // "What the story says": the key words of a passage, kept on screen while the learner judges (the pictures are gone by then).
  // `below` is the height the widgets take at the bottom. A line is a string, or colored stretches for SegText. Returns every mob it made (the title first).
  function recap(ctx, title, lines, below) {
    const ui = ctx.uiScale, ins = ctx.insets, nar = ctx.narrow;
    let size = nar ? 15 : 18;
    const width = Math.min(640, ctx.size.w - ins.left - ins.right - 32);
    const cx = ins.left + (ctx.size.w - ins.left - ins.right) / 2;
    const top = ins.top + 8 * ui, bottom = ctx.size.h - ins.bottom - below - 6 * ui;
    // teaching mode draws everything larger: the text shrinks until the whole list fits above the widgets
    let th, gap, hs, total;
    const measure = () => {
      th = W.measure(title, { size: (size - 2) * ui }).h; gap = (nar ? 9 : 10) * ui;
      hs = lines.map((l) => W.measure(plain(l), { size: size * ui, width }).h);
      total = th + gap * 1.5 + hs.reduce((a, b) => a + b, 0) + gap * (lines.length - 1);
    };
    measure();
    while (total > bottom - top && size > 10) { size -= 1; measure(); }
    let y = top + Math.max(0, (bottom - top - total) / 2);
    const out = [Text(title, { space: 'hud', at: [cx, y + th / 2], size: size - 2, color: K.muted, z: 30 })];
    y += th + gap * 1.5;
    lines.forEach((l, k) => { const o = { space: 'hud', at: [cx, y + hs[k] / 2], size, width, color: K.text, z: 30 }; out.push(typeof l === 'string' ? Text(l, o) : SegText(l, o)); y += hs[k] + gap; });
    return out;
  }

  // The three bins (true / false / not certain) as a panel of tags along the bottom.
  function makeBins(ctx) {
    const size = ctx.narrow ? 13 : 15;
    const L = FG.binLayout(ctx, size, [[TAG.forty], [TAG.eleven], [TAG.missed, TAG.eleven]]);
    const names = ['true', 'false', 'not certain'];
    const boxes = L.bins.map((b) => W.rectMob([b.x, b.y, b.w, b.h], { z: 50 }));
    const heads = L.bins.map((b, k) => Text(names[k], { space: 'hud', at: [b.hx, b.hy], size: size + 1, width: ctx.narrow ? 60 * ctx.uiScale : null, color: K.text, z: 51 }));
    const tag = (text, bin, j, from) => Text(text, { space: 'hud', at: from || [L.bins[bin].tagX(j), L.bins[bin].tagY(j)], size, width: L.bins[bin].tagW, color: K.text, z: 52 });
    const target = (bin, j) => [L.bins[bin].tagX(j), L.bins[bin].tagY(j)];
    return { L, boxes, heads, tag, target, inset: Math.ceil(L.height + 16 * ctx.uiScale) };
  }

  // the camera region around some panels
  const panelsBox = (ks, narrow) => FG.union(ks.map((k) => FG.panelBox(k, narrow)), 0.15);
  // on a narrow stage the pictures stand in one column; in the closing strip they slide into a 2 x 2 grid, one shift per picture
  const allMobs = (x) => (x instanceof E.Mob ? [x] : Array.isArray(x) ? x.flatMap(allMobs) : x && typeof x === 'object' ? Object.values(x).flatMap(allMobs) : []);
  const toGrid = (groups, skip = []) => groups.map((g, k) => {
    const [cx, cy] = FG.panelOrigin(k, true), [gx, gy] = FG.gridOrigin(k);
    const mobs = allMobs(g).filter((m) => !skip.includes(m));
    return mobs.length && (gx !== cx || gy !== cy) ? E.Shift(mobs, [gx - cx, gy - cy], { runTime: 1.3 }) : null;
  }).filter(Boolean);
  const stripBox = (ks, narrow) => (narrow ? FG.union(ks.map((k) => FG.gridBox(k)), 0.15) : panelsBox(ks, narrow));

  // ================================================================ the beats

  // ---------------------------------------------------------------- the dinner (hook)
  beat('dinner', {
    learn: 'Dinner at a friend’s house: two guests at the table. The host calls out the words at the top.',
    teach: 'The host’s announcement.',
    ask: 'What do the guests know for sure after hearing this?',
    answer: 'Only what the sentence says: there is spaghetti, and Peg will serve meatballs. Who Peg is, it never says.',
  }, async (ctx) => {
    for (const k of Object.keys(S)) delete S[k];
    ctx.say();
    const speech = band(ctx, SPEECH);
    S.speech = speech;
    ctx.frameNow(FG.DINNER0, { insets: { top: speech.h + 10 }, pad: 14 });
    const g = (S.g = FG.dinner());
    await ctx.play(LaggedStart(drawDinner(g), { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Create(g.talk, { runTime: 0.5 }), Write(speech.mob, { runTime: 2 })], { lagRatio: 0.3 }));
  });

  beat('conclusion', {
    learn: 'The guests start to wonder about the meal, and about Peg. A *conclusion* is something you decide from what you were told.',
    teach: 'Each guest draws a conclusion.',
    ask: 'What is a conclusion?',
    answer: 'Something you decide from what you were told or read. Here: what the guests decide from the host’s words.',
  }, async (ctx) => {
    ctx.say();
    const g = S.g, speech = S.speech;
    await ctx.play(ctx.frame(FG.DINNER, { insets: { top: speech.h + 10 }, pad: 14, runTime: 1 }));
    await ctx.play(LaggedStart([Create(g.thoughtL, { runTime: 1 }), Create(g.thoughtR, { runTime: 1 }), FadeIn(g.query, { runTime: 0.6 })], { lagRatio: 0.35 }));
  });

  beat('surprise', {
    learn: 'They have been told exactly what comes next. Yet they may well be in for a surprise. How could that be? Keep the question for later.',
    teach: 'Told what comes next, yet a surprise?',
    ask: 'The guests were told what will happen. How could they still be surprised?',
    answer: 'Hold the question: the lesson comes back to it at the end. (Their conclusions may go beyond what the words say.)',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.speech.mob, { scale: 1.06, runTime: 1.2 }));
    await ctx.play(Indicate(S.g.query, { scale: 1.3, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- Muggs
  beat('muggs', {
    learn: 'First, a story a writer told about his family’s dog, Muggs, an *Airedale*: a big, boxy, wiry-haired dog. Muggs bit people.',
    teach: 'Muggs, the biting Airedale.',
    ask: 'What kind of dog was Muggs?',
    answer: 'An Airedale, a big, boxy, wiry-haired dog, and one that bit people.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, o = FG.panelOrigin;
    S.frames = [0, 1, 2, 3].map((k) => FG.frameMob(k, nar));
    S.m = { list: FG.muggsList(o(0, nar), sz(ctx)), why: FG.muggsWhy(o(1, nar), sz(ctx)), shot: FG.muggsShot(o(2, nar), sz(ctx), nar), end: FG.muggsEnd(o(3, nar), sz(ctx)) };
    await wipe(ctx, 0.7, ctx.frame(panelsBox([0], nar), { pad: 12, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(S.frames[0], { runTime: 0.7 }), Create(S.m.list.dog, { runTime: 1 })], { lagRatio: 0.3 }));
  });

  beat('candy', {
    learn: 'Every Christmas the writer’s mother sent candy to each person Muggs had bitten. The list grew to forty or more names.',
    teach: 'Candy for everyone Muggs bit.',
    ask: 'How many people had Muggs bitten, according to the story?',
    answer: 'At least forty: the story says the list of people he bit reached forty or more names.',
  }, async (ctx) => {
    ctx.say();
    const l = S.m.list;
    await ctx.play(LaggedStart(l.boxes.map((m) => Create(m, { runTime: 0.6 })), { lagRatio: 0.06 }));
    await ctx.play(FadeIn(l.count, { runTime: 0.3 }));
    // the names tick onto the list while the count climbs
    const count = (a) => l.count.setContent(a < 1 ? String(Math.round(a * 40)) : '40+');
    await ctx.play(new AnimGroup([LaggedStart(l.list.map((m) => Create(m, { runTime: 0.5 })), { lagRatio: 0.25 }), Track(count, { runTime: 2.4, rateFunc: E.rate.linear })]));
  });

  beat('poison', {
    learn: 'The writer thinks one or two people tried to poison Muggs, because now and then the dog acted as if he had been poisoned.',
    teach: 'Did someone try to poison him?',
    ask: 'Does the story say for sure that someone poisoned Muggs?',
    answer: 'No. The writer only thinks so, because the dog sometimes acted poisoned.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow;
    // the first picture fades while the camera moves on, so no sliver of it shows at the edge (it comes back in the strip)
    S.pic0 = allMobs([S.frames[0], S.m.list]);
    await ctx.play(ctx.frame(panelsBox([1], nar), { pad: 12, runTime: 1.3 }), Transform(S.pic0, { opacity: 0 }, { runTime: 0.8 }));
    const y = S.m.why;
    await ctx.play(LaggedStart([Create(S.frames[1], { runTime: 0.7 }), Create(y.dog, { runTime: 0.9 }), Create(y.bowl, { runTime: 0.7 }), Write(y.query[0], { runTime: 0.6 })], { lagRatio: 0.3 }));
  });

  beat('major', {
    learn: 'Once, old Major Moberly, an army officer, fired his revolver at Muggs near the Seneca Hotel on East Broad Street.',
    teach: 'The Major fires at Muggs.',
    ask: 'Does the story say whether the shot hit Muggs?',
    answer: 'No. It says only that the Major fired at him.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, s = S.m.shot;
    await ctx.play(ctx.frame(panelsBox([1, 2], nar), { pad: 12, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(S.frames[2], { runTime: 0.7 }), Create(s.awning, { runTime: 0.8 }), Write(s.hotel[0], { runTime: 0.8 }), Create(s.major, { runTime: 1.2 }), Create(s.puff, { runTime: 0.7 }), Create(s.dog, { runTime: 0.8 }), Create(s.post, { runTime: 0.4 }), Create(s.sign, { runTime: 0.8 })], { lagRatio: 0.3 }));
  });

  beat('muggs-more', {
    learn: 'Muggs lived to be almost eleven. Old and barely able to walk, he still bit a visitor who came to see the writer’s father.',
    teach: 'Almost eleven, and still biting.',
    ask: 'Did Muggs live to be eleven?',
    answer: 'Not quite: almost eleven.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, e = S.m.end;
    await ctx.play(ctx.frame(panelsBox([1, 2, 3], nar), { pad: 12, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(S.frames[3], { runTime: 0.7 }), Create(e.door, { runTime: 0.8 }), Create(e.visitor, { runTime: 0.9 }), Create(e.dog, { runTime: 0.9 })], { lagRatio: 0.3 }));
    await ctx.play(Write(e.age[0], { runTime: 0.9 }));
  });

  beat('muggs-all', {
    learn: 'That is the whole story, in four pictures. Next come some conclusions a reader might draw from it.',
    teach: 'The four pictures of Muggs’s story.',
    ask: 'What happens in the story, picture by picture?',
    answer: 'Muggs bites people (forty or more get candy), someone may have tried to poison him, the Major fires at him, and he lives to almost eleven.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow;
    // in the strip the four pictures are too small to carry their little words: the pictures stay, the words go (the numbers stay on a wide screen)
    const words = [...S.m.shot.hotel, ...S.m.shot.sign, ...S.m.why.query, ...S.m.end.age];
    const slide = nar ? toGrid([0, 1, 2, 3].map((k) => [S.frames[k], [S.m.list, S.m.why, S.m.shot, S.m.end][k]]), words) : [];
    await ctx.play(ctx.frame(stripBox([0, 1, 2, 3], nar), { pad: 10, runTime: 1.3 }), FadeOut(words, { runTime: 0.8 }), Transform(S.pic0, { opacity: 1 }, { runTime: 0.8 }), ...slide);
  });

  // ---------------------------------------------------------------- the verdicts, on the story's own conclusions
  beat('literally', {
    learn: 'To judge a conclusion, take the story *literally*: exactly what its words say, nothing more. Here are its words.',
    teach: 'Take the story’s words literally.',
    ask: 'What does it mean to take the story literally?',
    answer: 'Accept exactly what its words say as true, and add nothing to them: no guessing, and nothing from outside the story.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    // the boxes of the next step are built now (hidden), so the story's words leave room for them and for the bins after them
    const w = (S.opts = W.options(ctx.scene, CLAIMS.map(({ id, text }) => ({ id, text })), {}));
    S.below = Math.max(w.inset().bottom || 0, makeBins(ctx).inset);
    S.recap = recap(ctx, 'What the story says', MUGGS_WORDS, S.below);
    await ctx.play(LaggedStart(S.recap.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.2 }));
  });

  const SURE_WHY = {
    forty: 'Yes: the list of people he bit reached forty or more names, so at least forty were bitten. Blue marks the answer.',
    missed: 'The story says the Major fired, never whether he hit. A miss isn’t guaranteed. Yellow: your pick. Blue: the answer.',
    eleven: 'The story says almost eleven, and that rules out eleven. Yellow: your pick. Blue: the one the words guarantee.',
  };
  beat('which-sure', {
    learn: 'Three conclusions from the story. Which one is *guaranteed*: sure, if the words are true? Tap one box, then press the arrow at right.',
    teach: 'Tap a conclusion box, then press check.',
    ask: 'Which of the three conclusions do the story’s words guarantee?',
    answer: '“The dog bit at least forty people”: the list of people he bit reached forty or more names. The other two are not guaranteed.',
  }, async (ctx) => {
    ctx.say();
    const w = S.opts;
    await ctx.play(w.show());
    const pick = await ctx.ask(w, { default: 'forty' });
    ctx.say(SURE_WHY[pick] || SURE_WHY.forty, 'Guaranteed: at least forty bitten.');
    await ctx.play(w.reveal('forty'));
    // the line that guarantees it
    await ctx.play(Indicate(S.recap[2], { scale: 1.05, runTime: 0.9 }));
  });

  beat('three-bins', {
    learn: 'Each conclusion goes in a bin. “At least forty bitten” goes in *true*: the words guarantee it. The other two wait in the third bin.',
    teach: 'Watch them drop into bins.',
    ask: 'Why does “at least forty bitten” go in true?',
    answer: 'The story’s words guarantee it: the list of people Muggs bit reached forty or more names.',
  }, async (ctx) => {
    ctx.say();
    const b = (S.bins = makeBins(ctx));
    const w = S.opts;
    const from = (id) => { const r = w.rect(id); return [r.x + r.w / 2, r.y + r.h / 2]; };
    const tags = (S.tags = Object.fromEntries(CLAIMS.map((c) => [c.id, b.tag(c.tag, SLOT[c.id][0], SLOT[c.id][1], from(c.id))])));
    // the boxes give way to their words, the bins draw on, and each conclusion travels into its bin
    await ctx.play(w.hide(), LaggedStart(Object.values(tags).map((t) => FadeIn(t, { runTime: 0.5 })), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart(b.boxes.map((m) => Create(m, { runTime: 0.8 })), { lagRatio: 0.2 }));
    await ctx.play(LaggedStart([Write(b.heads[0], { runTime: 0.6 }), Write(b.heads[1], { runTime: 0.6 })], { lagRatio: 0.3 }));
    await ctx.play(...CLAIMS.map((c) => Transform(tags[c.id], { at: b.target(...SLOT[c.id]) }, { runTime: 1.4 })));
    await ctx.play(Indicate(tags.forty, { scale: 1.12, runTime: 0.8 }));
  });

  beat('false-bin', {
    learn: '“Eleven when he died” goes in *false*: the story says almost eleven, and that rules out eleven.',
    teach: 'Eleven? That goes in false.',
    ask: 'Where does “Muggs was eleven when he died” go, and why?',
    answer: 'False: the story says he lived to be almost eleven, which rules out eleven.',
  }, async (ctx) => {
    ctx.say();
    const b = S.bins;
    await ctx.play(Indicate(S.recap[4], { scale: 1.06, runTime: 0.9 }));
    await ctx.play(Transform(S.tags.eleven, { at: b.target(1, 0) }, { runTime: 1.1 }));
  });

  // the two-picture test: first why neither bin fits, then the question, then the two pictures
  beat('missed-open', {
    learn: 'That leaves “The Major missed.” The story never says he missed, but it never says he hit, either. Neither true nor false fits.',
    teach: 'The Major missed? The story never says.',
    ask: 'Is “The Major missed” true, false or neither?',
    answer: 'Neither, so far: the story says he fired, and nothing about a hit or a miss.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.recap[3], { scale: 1.06, runTime: 0.9 }));
    await ctx.play(Indicate(S.tags.missed, { scale: 1.15, runTime: 0.9 }));
  });

  beat('two-ways', {
    learn: 'The Major’s card, on its own. To be sure the words leave it open: could we tell the story twice, once with a miss, once with a hit?',
    teach: 'Could the story go both ways?',
    ask: 'How could you show that the story’s words leave the Major’s card open?',
    answer: 'Picture the story with the card true, then with it false. If nothing in the story breaks either way, the words don’t decide.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, ui = ctx.uiScale, ins = ctx.insets;
    // the card sits in a band at the top
    const text = CLAIMS[0].text, size = nar ? 16 : 19;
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
      } else { // a graze, a bandage, and he still lives to almost eleven (both pictures carry the purple "almost 11")
        g.shot = [FG.line([ox + 3.55, oy + 2.8], [ox + 4.35, oy + 1.15], { dash: '6 6', width: 1.6, stroke: K.muted })];
        g.dog = art(FG.ART.dog, { at: [ox + 4.8, oy + 1.0], h: 1.6 });
        g.speed = [];
        g.extra = art(FG.ART.bandage, { at: [ox + 4.55, oy + 0.93], w: 0.4, h: 0.28, stroke: K.text, width: 1.5 });
      }
      g.age = Text('almost 11', { at: [ox + 4.75, oy + 3.9], size: sz(ctx) * 1.2, color: K.eleven, z: 30 });
      g.label = Text(i === 0 ? 'card true' : 'card false', { at: [ox + FG.PW / 2, oy - 0.45], size: nar ? 14 : 17, color: K.text, z: 30 });
      return g;
    });
    const boxOf = (ps) => [Math.min(...ps.map((p) => p[0])) - 0.2, Math.min(...ps.map((p) => p[1])) - 0.9, Math.max(...ps.map((p) => p[0])) + FG.PW + 0.2, Math.max(...ps.map((p) => p[1])) + FG.PH + 0.2];
    S.tp = { frames, pic, both: boxOf(pos), top: ch + 12 };
    await wipe(ctx, 0.7, ctx.frame(boxOf([pos[0]]), { insets: { top: ch + 12 }, pad: 10, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(card, { runTime: 0.6 }), Write(cardText, { runTime: 1 })], { lagRatio: 0.3 }));
    await ctx.play(Indicate(cardText, { scale: 1.06, runTime: 0.9 }));
  });
  // one of the two pictures of the Major's shot, labeled "card true" or "card false"
  async function drawPicture(ctx, i) {
    const g = S.tp.pic[i];
    await ctx.play(LaggedStart([Create(S.tp.frames[i], { runTime: 0.6 }), Create(g.major, { runTime: 0.9 }), Create(g.puff, { runTime: 0.5 }), Create(g.shot, { runTime: 0.7 }), Create(g.dog, { runTime: 0.8 }), Create(g.speed, { runTime: 0.4 }), Create(g.extra, { runTime: 0.5 })], { lagRatio: 0.25 }));
    await ctx.play(Write(g.age, { runTime: 0.6 }));
    await ctx.play(Write(g.label, { runTime: 0.6 }));
  }

  beat('miss', {
    learn: 'Picture the card true: the shot goes wide and Muggs runs off. He lives on to almost eleven. Nothing in the story breaks.',
    teach: 'Picture one: the card is true.',
    ask: 'If the Major missed, does anything in the story break?',
    answer: 'No. Muggs runs off and lives to almost eleven, just as the story says.',
  }, async (ctx) => {
    ctx.say();
    await drawPicture(ctx, 0);
  });

  beat('two-pictures', {
    learn: 'Now picture it false: the shot only grazes him, he heals, and he still lives to almost eleven. Nothing in the story breaks.',
    teach: 'Picture two: the card is false.',
    ask: 'Describe a version of events in which the Major hit Muggs and the story is still true.',
    answer: 'He hit him, the wound healed, and Muggs lived to almost eleven. Since a miss fits too, “missed” is not certain.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(ctx.frame(S.tp.both, { insets: { top: S.tp.top }, pad: 10, runTime: 1.2 }));
    await drawPicture(ctx, 1);
  });

  beat('both-fit', {
    learn: 'The story fits with the card true AND with it false. That is the *two-picture test*: fits both ways means *not certain*.',
    teach: 'Both pictures fit: not certain.',
    ask: 'What is the two-picture test?',
    answer: 'If you can picture the story with the card true, and also with it false, the story does not decide: the card is not certain.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(LaggedStart(S.tp.pic.map((g) => Indicate(g.label, { scale: 1.2, runTime: 0.8 })), { lagRatio: 0.5 }));
  });

  beat('not-certain', {
    learn: 'So the third bin is called *not certain*: the words don’t decide it either way. “The Major missed” stays there.',
    teach: 'The last bin: not certain.',
    ask: 'Why is “The Major missed” not certain?',
    answer: 'The story fits a miss and a hit alike. Its words do not decide, so the card is neither true nor false.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const b = (S.bins = makeBins(ctx));
    const words = recap(ctx, 'What the story says', MUGGS_WORDS, S.below);
    const tags = [b.tag(TAG.forty, 0, 0), b.tag(TAG.eleven, 1, 0), b.tag(TAG.missed, 2, 0)];
    await ctx.play(LaggedStart([...words.map((m) => FadeIn(m, { runTime: 0.4 })), ...b.boxes.map((m) => FadeIn(m, { runTime: 0.4 })), FadeIn(b.heads[0], { runTime: 0.4 }), FadeIn(b.heads[1], { runTime: 0.4 }), ...tags.map((t) => FadeIn(t, { runTime: 0.4 }))], { lagRatio: 0.08 }));
    await ctx.play(Write(b.heads[2], { runTime: 0.8 }));
    await ctx.play(Indicate(tags[2], { scale: 1.12, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- the candy card: the arrow's ends swapped
  beat('candy-card', {
    learn: 'One more card: “Everyone who got candy had been bitten.” It uses the story’s own facts. Does it say what the story says?',
    teach: 'The candy card: does the story say it?',
    ask: 'The card uses the story’s own facts. Does that make it true?',
    answer: 'Not by itself. Sharing the story’s words is not the same as saying what the story says; the next steps compare the two.',
  }, async (ctx) => {
    ctx.say();
    const ui = ctx.uiScale, ins = ctx.insets, nar = ctx.narrow;
    const size = nar ? 18 : 25, lab = nar ? 14 : 17;
    const free = { x0: ins.left + 10, x1: ctx.size.w - ins.right - 10, y0: ins.top + 6, y1: ctx.size.h - ins.bottom - 6 };
    const cx = (free.x0 + free.x1) / 2, fw = free.x1 - free.x0;
    const cw = Math.min(420, fw), ch = W.measure(CANDY_CARD, { size: size * ui, width: cw - 24 }).h + 20;
    const rowH = 34 * ui, labH = (lab + 8) * ui, gap = 18 * ui;
    const blockH = labH + rowH + gap + ch + gap + labH + rowH;
    let y = free.y0 + Math.max(0, (free.y1 - free.y0 - blockH) / 2);
    const labY1 = y + labH / 2, row1 = y + labH + rowH / 2; y += labH + rowH + gap;
    const cardY = y + ch / 2; y += ch + gap;
    const labY2 = y + labH / 2, row2 = y + labH + rowH / 2;
    const card = W.rectMob([cx - cw / 2, cardY - ch / 2, cw, ch], { z: 50, stroke: K.text });
    const cardText = Text(CANDY_CARD, { space: 'hud', at: [cx, cardY], size, width: cw - 24, z: 51 });
    // the two arrows are one KaTeX line each, so the card's line can be made from the story's by moving its words
    const B = tc(K.bitten, '\\text{bitten}'), G = tc(K.candy, '\\text{got candy}');
    const row = (tex, yy) => new Label(tex, { space: 'hud', at: [cx, yy], size, z: 52 });
    S.ar = {
      size, cardText,
      L1: Text('the story says', { space: 'hud', at: [cx, labY1], size: lab, color: K.muted, z: 52 }),
      L2: Text('the card says', { space: 'hud', at: [cx, labY2], size: lab, color: K.muted, z: 52 }),
      story: `${B} \\;\\rightarrow\\; ${G}`, card: `${G} \\;\\rightarrow\\; ${B}`, B, G, row, row1, row2,
    };
    await wipe(ctx, 0.7);
    await ctx.play(LaggedStart([Create(card, { runTime: 0.7 }), Write(cardText, { runTime: 1 })], { lagRatio: 0.3 }));
  });

  beat('story-arrow', {
    learn: 'First, what the story says: if Muggs bit you, you were sent candy. We draw that as an arrow, read “if bitten, then got candy.”',
    teach: 'Story: if bitten, then got candy.',
    ask: 'What does the arrow from “bitten” to “got candy” say?',
    answer: 'Everyone Muggs bit got candy from the writer’s mother.',
  }, async (ctx) => {
    // from here on "bitten" and "got candy" are colored in the captions like the words of the arrows
    ctx.tint([['bitten', K.bitten, 'text'], ['got candy', K.candy, 'text']]);
    ctx.say();
    const a = S.ar;
    a.r1 = a.row(a.story, a.row1);
    await ctx.play(LaggedStart([Write(a.L1, { runTime: 0.6 }), Write(a.r1, { runTime: 1.4 })], { lagRatio: 0.4 }));
  });

  beat('confess', {
    learn: 'Now the card, drawn the same way. It keeps the story’s arrow but swaps its ends: if got candy, then bitten.',
    teach: 'The card swaps the arrow’s ends.',
    ask: 'Does the story say “got candy, so bitten”?',
    answer: 'No. The story says if bitten, then got candy. The card swaps the two ends, which is a different claim.',
  }, async (ctx) => {
    ctx.say();
    const a = S.ar;
    await ctx.play(Write(a.L2, { runTime: 0.6 }));
    // a copy of the story's line drops to the card's row, and its two words trade places on the way
    const ghost = a.row(a.story, a.row1);
    ctx.scene.add(ghost);
    a.r2 = a.row(a.card, a.row2);
    await ctx.play(TransformMatchingTex(ghost, a.r2, { runTime: 1.5, key: [['\\text{bitten}', '\\text{bitten}'], ['\\text{got candy}', '\\text{got candy}']] }));
    await ctx.play(Indicate(a.r2, { scale: 1.08, runTime: 0.8 }));
  });

  beat('candy-fits', {
    learn: 'Maybe only people Muggs bit got candy; maybe a friend he never bit got some too. The story fits both, so the card is *not certain*.',
    teach: 'Both ways fit: not certain.',
    ask: 'Why is the candy card not certain?',
    answer: 'The story fits a world where only bitten people got candy, and one where a friend got candy too. It does not decide, so the card is not certain.',
  }, async (ctx) => {
    ctx.say();
    await ctx.play(Indicate(S.ar.r2, { scale: 1.12, runTime: 0.9 }));
    await ctx.play(Indicate(S.ar.cardText, { scale: 1.05, runTime: 0.8 }));
  });

  // ---------------------------------------------------------------- the trolls
  beat('wizard', {
    learn: 'Now a *passage* (a short piece of writing) from a fantasy story. A wizard helps Bilbo, a small traveler, out of a thornbush.',
    teach: 'A wizard helps Bilbo out of a thornbush.',
    ask: 'Who helps Bilbo out of the thornbush?',
    answer: 'A wizard, who steps out from behind a tree, helps Bilbo, a small traveler, out of a thornbush.',
  }, async (ctx) => {
    ctx.tint([['bitten', null], ['got candy', null]]);
    ctx.say();
    const nar = ctx.narrow, o = FG.panelOrigin;
    S.tf = [0, 1, 2].map((k) => FG.frameMob(k, nar));
    const a = FG.trollsRescue(o(0, nar)), b = FG.trollsLight(o(1, nar)), c = FG.trollsSacks(o(2, nar));
    S.t = { a, b, c };
    await wipe(ctx, 0.7, ctx.frame(panelsBox([0], nar), { insets: { top: 24 * ctx.uiScale }, pad: 12, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(S.tf[0], { runTime: 0.7 }), Create(a.tree, { runTime: 0.9 }), Create(a.thorn, { runTime: 0.8 }), Create(a.small, { runTime: 0.7 }), Create(a.wizard, { runTime: 1.1 })], { lagRatio: 0.3 }));
  });

  beat('daylight', {
    learn: '*Trolls* are huge, rough giants. The wizard’s voice kept them arguing with each other until the light came.',
    teach: 'The trolls argue until the light comes.',
    ask: 'What kept the trolls busy until the light came?',
    answer: 'Arguing with each other: the wizard’s voice kept them at it.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, b = S.t.b;
    // the sun sits in the top corner of this picture: keep it clear of the mode label
    await ctx.play(ctx.frame(panelsBox([0, 1], nar), { insets: { top: 24 * ctx.uiScale }, pad: 12, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(S.tf[1], { runTime: 0.7 }), Create(b.trolls, { runTime: 1.1, lagRatio: 0.1 }), Create(b.quarrel, { runTime: 0.6 }), Create(b.horizon, { runTime: 0.6 })], { lagRatio: 0.3 }));
    // the light spreads: rays and a sun
    await ctx.play(LaggedStart([Create(b.sun, { runTime: 0.8 }), ...b.rays.map((r) => Create(r, { runTime: 0.5 }))], { lagRatio: 0.12 }));
  });

  beat('daylight-how', {
    learn: 'The light spreads, and the trolls are gone. Daylight *made an end of them*: finished them off.',
    teach: 'Daylight: the trolls are gone.',
    ask: 'What does the picture show once the light spreads?',
    answer: 'The trolls are gone: daylight made an end of them.',
  }, async (ctx) => {
    ctx.say();
    const b = S.t.b;
    await ctx.play(Transform(b.trolls, { opacity: 0 }, { runTime: 1.2 }), Transform(b.quarrel, { opacity: 0 }, { runTime: 0.8 }));
  });

  beat('trolls', {
    learn: '*Dwarves* (small bearded folk) lay tied in sacks, hearing the trolls plan to cook them. Once untied, they made Bilbo tell his side twice.',
    teach: 'Dwarves in sacks; Bilbo tells it twice.',
    ask: 'How many times did Bilbo tell his side?',
    answer: 'Twice: the dwarves made him tell it twice over. Also on screen: the voice kept the trolls arguing, and daylight ended them.',
  }, async (ctx) => {
    ctx.say();
    const nar = ctx.narrow, c = S.t.c;
    await ctx.play(ctx.frame(panelsBox([0, 1, 2], nar), { insets: { top: 24 * ctx.uiScale }, pad: 12, runTime: 1.2 }));
    await ctx.play(LaggedStart([Create(S.tf[2], { runTime: 0.7 }), Create(c.sacks, { runTime: 0.9, lagRatio: 0.2 }), Create(c.faces, { runTime: 0.8, lagRatio: 0.2 })], { lagRatio: 0.3 }));
    await ctx.play(LaggedStart([Create(c.bilbo, { runTime: 0.8 }), Create(c.talk, { runTime: 0.9, lagRatio: 0.4 })], { lagRatio: 0.4 }));
  });

  const TROLL_WHY = {
    t3: 'The passage doesn’t say how daylight ended them: stone is a guess, not certain.',
    t2: 'The dwarves heard the trolls plan from the sacks, so “couldn’t hear” is false.',
    t4: 'Bilbo told his side twice over, so “more than once” is true.',
    t1: 'The wizard’s voice kept them arguing, so that card is true.',
  };
  const PICK_KEY = ' Yellow: your pick. Blue: the right bin.';
  beat('your-turn', {
    learn: 'Your turn: four troll cards, one at a time. Use only the passage. Drag each onto a bin, then press the arrow at right (check).',
    teach: 'Drag each card onto a bin; press check.',
    ask: 'Which bin does “Daylight turned the trolls into stone” go in?',
    answer: 'Not certain. The passage says only that daylight made an end of them, not how. Adding what you think happened is the usual way to get it wrong.',
  }, async (ctx) => {
    ctx.say();
    await wipe(ctx, 0.7);
    const w = (S.sorter = W.sorter(ctx.scene, forScreen(ctx, TROLL_CARDS), BINS, { markWrong: true }));
    const words = recap(ctx, 'What the passage says', [
      'The wizard’s voice kept the trolls arguing until daylight made an end of them.',
      'The dwarves lay in sacks, hearing the trolls plan to cook them.',
      'Once untied, they made Bilbo tell his side twice.',
    ], w.inset().bottom || 0);
    await ctx.play(LaggedStart(words.map((m) => FadeIn(m, { runTime: 0.5 })), { lagRatio: 0.2 }));
    await ctx.play(w.show());
    const d = await ctx.ask(w, { default: Object.assign({}, TROLL_KEY) });
    const bad = ['t3', 't2', 't4', 't1'].find((k) => d[k] !== TROLL_KEY[k]);
    let learn;
    if (bad === 't3' && d.t3 === 'false') learn = 'False would mean the passage rules stone out. It says nothing about how daylight ended them, so stone is not certain.';
    else if (bad) learn = TROLL_WHY[bad] + PICK_KEY;
    else learn = 'All four right. The passage never says how daylight ended the trolls, so stone is a guess: not certain.';
    ctx.say(learn, 'The four cards, checked.');
    await ctx.play(w.reveal(TROLL_KEY));
    // the words that settle the stone card
    await ctx.play(Indicate(words[1], { scale: 1.05, runTime: 0.9 }));
  });

  // ---------------------------------------------------------------- back to the dinner, what to keep, what comes next
  beat('peg', {
    learn: 'Back at dinner. The words never say who Peg is. A guest sure of who Peg is has treated not certain as true, and may be surprised.',
    teach: 'Back at the dinner table.',
    ask: 'How could the guests be in for a surprise, after being told what comes next?',
    answer: 'The words never say who Peg is. A guest who feels sure about Peg has treated a not-certain conclusion as true, and may be surprised.',
  }, async (ctx) => {
    ctx.say();
    const speech = band(ctx, SPEECH);
    const g = FG.dinner();
    // the open question rises beside the host's words: they never say who Peg is
    const q = Text('?', { at: [10.5, 5.7], size: ctx.narrow ? 20 : 26, color: K.text, z: 30 });
    await wipe(ctx, 0.7, ctx.frame(FG.DINNER, { insets: { top: speech.h + 10 }, pad: 14, runTime: 1.2 }));
    await ctx.play(LaggedStart([...drawDinner(g), Create(g.talk, { runTime: 0.5 }), FadeIn(speech.mob, { runTime: 0.6 }), Create(g.thoughtL, { runTime: 0.8 }), Create(g.thoughtR, { runTime: 0.8 }), FadeIn(g.query, { runTime: 0.5 })], { lagRatio: 0.12 }));
    await ctx.play(Indicate(speech.mob, { scale: 1.06, runTime: 1 }));
    await ctx.play(Write(q, { runTime: 0.6 }));
    await ctx.play(Indicate(q, { scale: 1.5, runTime: 0.8 }));
  });

  // the takeaway rows, stacked in the middle of the free stage
  const TAKEAWAY = [
    'Take the passage literally: only what it says.',
    'True: the words guarantee it.',
    'False: the words rule it out.',
    'Not certain: the words don’t decide it either way (the two-picture test).',
    'Swap the ends of an if-then and you get a new claim: test it too.',
    'The usual mistake: treating not certain as true.',
  ];
  beat('takeaway', {
    learn: 'What to keep: take a passage literally, exactly as written. Then every conclusion is true, false or not certain.',
    teach: 'Three bins: true, false, not certain.',
    ask: 'What do true, false and not certain mean for a conclusion?',
    answer: 'True: the passage guarantees it. False: the passage rules it out. Not certain: the passage does not decide; it fits both ways.',
  }, async (ctx) => {
    await wipe(ctx, 0.7);
    ctx.say();
    const i = ctx.insets, n = ctx.narrow, ui = ctx.uiScale;
    const size = n ? (ui > 1 ? 14 : 17) : 23, width = Math.min(780 * ui, ctx.size.w - i.left - i.right - 24);
    const cx = i.left + (ctx.size.w - i.left - i.right) / 2;
    const gap = (n ? 14 : 12) * ui, gapBig = (n ? 26 : 22) * ui;
    const hs = TAKEAWAY.map((s) => W.measure(s, { size: size * ui, width }).h);
    const gaps = TAKEAWAY.map((_, k) => (k === 0 ? 0 : k === 1 || k === TAKEAWAY.length - 1 ? gapBig : gap));
    const total = hs.reduce((a, b) => a + b, 0) + gaps.reduce((a, b) => a + b, 0);
    let y = Math.max(i.top + 12 * ui, (i.top + ctx.size.h - i.bottom) / 2 - total / 2);
    const rows = TAKEAWAY.map((s, k) => {
      y += gaps[k];
      const m = Text(s, { space: 'hud', at: [cx, y + hs[k] / 2], size, width, color: K.text, z: 30 });
      y += hs[k];
      return m;
    });
    await ctx.play(LaggedStart(rows.map((r) => Write(r, { runTime: 1.0 })), { lagRatio: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: “if this, then that” sentences, like this ad’s headline. Teal is the “if” part, gold is the “then” part.',
    teach: 'Next: Conditional Statements.',
    ask: 'What is the ad promising, and which part is the “if”?',
    answer: 'That on a day it runs out of cars, it will find you one from a competitor. The next lesson looks at what such a promise does and does not say.',
  }, async (ctx) => {
    ctx.tint([['“if”', K.hyp, 'text'], ['“then”', K.concl, 'text']]);
    ctx.say();
    const ui = ctx.uiScale, ins = ctx.insets, nar = ctx.narrow;
    const size = nar ? 18 : 24, width = Math.min(520, ctx.size.w - ins.left - ins.right - 40);
    const t1 = 'If we’re out of cars,', t2 = 'we’ll get you one from our competition.';
    const h1 = W.measure(t1, { size: size * ui, width }).h, h2 = W.measure(t2, { size: size * ui, width }).h;
    // the print ad: a page with its headline at the top and its small print below, drawn as gray lines
    const pad = 16 * ui, gap = 26 * ui, lineGap = 12 * ui, nLines = 4;
    const bw = Math.min(width + 40 * ui, ctx.size.w - ins.left - ins.right);
    const bh = pad + h1 + gap + h2 + 18 * ui + nLines * lineGap + pad;
    const cx = ins.left + (ctx.size.w - ins.left - ins.right) / 2;
    const y0 = ins.top + Math.max(8, (ctx.size.h - ins.top - ins.bottom - bh) / 2);
    const page = W.rectMob([cx - bw / 2, y0, bw, bh], { z: 50, stroke: K.text, width: 2 });
    const a = Text(t1, { space: 'hud', at: [cx, y0 + pad + h1 / 2], size, width, color: K.hyp, z: 51 });
    const bText = Text(t2, { space: 'hud', at: [cx, y0 + pad + h1 + gap + h2 / 2], size, width, color: K.concl, z: 51 });
    const ay = y0 + pad + h1 + gap / 2, h = 6 * ui;
    const shaft = new E.PathMob([[cx, ay - 8 * ui], [cx, ay + 8 * ui]], { space: 'hud', stroke: K.text, width: 2.5, z: 52 });
    const head = new E.PathMob([[cx - h, ay + 8 * ui - h * 1.4], [cx, ay + 8 * ui], [cx + h, ay + 8 * ui - h * 1.4]], { space: 'hud', stroke: K.text, width: 2.5, z: 52 });
    const yp = y0 + pad + h1 + gap + h2 + 18 * ui, lw = bw - 2 * pad;
    const print = [0, 1, 2, 3].map((k) => new E.PathMob([[cx - lw / 2, yp + k * lineGap], [cx - lw / 2 + lw * [1, 0.94, 0.97, 0.55][k], yp + k * lineGap]], { space: 'hud', stroke: K.faint, width: 2, z: 51 }));
    await wipe(ctx, 0.7);
    await ctx.play(LaggedStart([Create(page, { runTime: 0.8 }), Write(a, { runTime: 1.1 }), Write(bText, { runTime: 1.6 }), LaggedStart(print.map((l) => Create(l, { runTime: 0.5 })), { lagRatio: 0.2 })], { lagRatio: 0.45 }));
    const thenLab = Text('then', { space: 'hud', at: [cx + 34 * ui, ay], size: nar ? 15 : 18, color: K.muted, z: 52 });
    await ctx.play(LaggedStart([Create(shaft, { runTime: 0.4 }), Create(head, { runTime: 0.3 }), Write(thenLab, { runTime: 0.5 }), Indicate(a, { scale: 1.08, runTime: 0.7 }), Indicate(bText, { scale: 1.08, runTime: 0.7 })], { lagRatio: 0.4 }));
  });

  root.LESSON = { title: 'Drawing Conclusions', beats, tint: [['almost eleven', K.eleven, 'text']] };
})(window);
