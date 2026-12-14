// "Introduction to Market Structure": the opening quote, then the beats, written for someone meeting the idea for the first time: every
// object is on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own
// guide {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (neighbors) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: pink the market price, periwinkle a fixed cost, white the market types, sellers, products
// and sketches, gray frames, notes, counters, "?" cells and "not applicable". The learner's guess is yellow, the truth blue; green and
// red only mean right and wrong. Money in captions is KaTeX ($ would otherwise open a formula).
(function (root) {
  const { Label, Text, Create, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Wait } = E;
  const FIG = root.FIG, K = FIG.K, MI = root.MICRO;
  const S = {};
  const beats = [];
  // money in plain text ($15) would open a formula wherever a line carries two of them; every amount is written as KaTeX instead
  const M = (s) => String(s).replace(/\$(\d+(?:,\d{3})*(?:\.\d+)?)/g, (_, n) => `$\\char"24 ${n.replace(/,/g, '{,}')}$`);
  const beat = (id, guide, run) => beats.push({ id, guide: Object.assign({}, guide, { learn: M(guide.learn), teach: M(guide.teach), ask: M(guide.ask), answer: M(guide.answer) }), run });
  beats.push(root.Q.beat()); // the opening quote
  void Label; void Text; void Wait;

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  const pad = (ctx) => (ctx.narrow ? 8 : 16);
  const side = (ctx, extra) => (ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra);
  const cam = (ctx, box, extra, runTime = 1) => ctx.frame(box, { insets: side(ctx, extra), pad: pad(ctx), runTime });
  const camNow = (ctx, box, extra) => ctx.frameNow(box, { insets: side(ctx, extra), pad: pad(ctx) });
  // sketches that were redrawn for a phone fill more of the width: no extra side inset there (the nav zones stay clear already)
  const camW = (ctx, box, extra, runTime = 1) => (ctx.narrow ? ctx.frame(box, { insets: extra, pad: pad(ctx), runTime }) : cam(ctx, box, extra, runTime));
  const camNowW = (ctx, box, extra) => (ctx.narrow ? ctx.frameNow(box, { insets: extra, pad: pad(ctx) }) : camNow(ctx, box, extra));
  const gbox = (ctx) => FIG.gridBox(ctx.narrow);
  const say = (ctx, a, b) => ctx.say(M(a), M(b));
  const now = (ctx, anim) => ctx.play(anim, { runTime: 0 });               // an instant finish (what a replay does)
  async function wipe(ctx, runTime = 0.5) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
  }
  const sizeOf = (ctx, wide, narrow) => (ctx.narrow ? narrow : wide);
  // the caption tints of one beat: every earlier entry is cleared first (at most one tinted phrase in any caption)
  const ALL = ['market price', 'fixed cost'];
  const paint = (ctx, list = []) => ctx.tint([...ALL.map((p) => [p, null]), ...list]);
  const tPrice = () => ['market price', K.p, 'text'], tFixed = () => ['fixed cost', K.fc, 'text'];
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 19 : 24, gap: ctx.narrow ? 6 : 10, width: 300 }, o));
  const eqsUnder = (ctx, T, o = {}) => eqsOf(ctx, Object.assign({ offset: { top: () => { const r = T.rect(); return r.y + r.h - ctx.scene.baseInsets.top + 10 * ctx.uiScale; } } }, o));
  const BOX = [0, 0.2, 10, 5.8];                                              // the world box of every sketch
  const cardAt = (ctx, name, text) => CH10.card(ctx.scene, { name, text }, { place: ctx.narrow ? 'top' : 'bottom', width: ctx.narrow ? 560 : 640 });

  // the grid of market types: built with some cells already filled (instantly), the rest still "?"
  const GRID_STEPS = { none: [], pc: ['many_same'], mono: ['many_same', 'one_same'], na: ['many_same', 'one_same', 'one_diff'],
    oli: ['many_same', 'one_same', 'one_diff', 'few_same', 'few_diff'], all: ['many_same', 'one_same', 'one_diff', 'few_same', 'few_diff', 'many_diff'] };
  const buildGrid = async (ctx, step) => {
    const g = (S.g = FIG.typeGrid(ctx));
    await now(ctx, g.show());
    if (GRID_STEPS[step].length) await now(ctx, g.fillAll(GRID_STEPS[step]));
    return g;
  };
  // a list on the left of the stage with the grid beside it on a wide stage; the list above the grid on a narrow one
  const listBeside = (ctx, items, o = {}) => {
    const L = CH8.list(ctx.scene, items, Object.assign({ numbered: true, size: ctx.narrow ? 14 : 17, width: ctx.narrow ? undefined : 440, top: ctx.narrow ? 0.1 : 0.12 }, o));
    if (!ctx.narrow) { L.mobs.forEach((m) => { m.x = 60; }); L.inset = () => ({ left: 520 }); }
    return L;
  };

  // ================================================================== the hook: two neighboring tomato farms
  beat('neighbors', {
    learn: 'Two neighboring farms both grow organic tomatoes. They sell to the same grocery chains, so in a real sense they compete.',
    teach: 'Meet two tomato farms.',
    ask: 'Who are the two neighbors, and who do they sell to?',
    answer: 'Two organic tomato farms side by side. Both sell to the same grocery chains, so they compete in a real sense.',
  }, async (ctx) => {
    reset();
    paint(ctx);
    ctx.say();
    S.farms = FIG.farms(ctx);
    camNow(ctx, BOX, {});
    await ctx.play(S.farms.show());
  });

  const HOOK = [{ id: 'stop', text: 'Yes: push the neighbor to grow less' }, { id: 'deal', text: 'Yes: both agree to grow less' }, { id: 'no', text: 'No: leave the neighbor alone' }];
  beat('hook-guess', {
    learn: 'Should one farm try to get its neighbor to grow fewer tomatoes?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Should one tomato farm try to get its neighbor to grow less?',
    answer: 'Held until the end of the lesson: no. Thousands of farms grow tomatoes, so two growing less would not move the price.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.hookW = options(ctx, HOOK));
    await ctx.play(cam(ctx, BOX, { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    S.hook = await ctx.ask(w, { default: 'no' });
    say(ctx, 'Saved. We\'ll see what kind of market these farms are in and check your guess at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== markets differ: need, idea, do
  beat('many-markets', {
    learn: 'Markets differ a lot. In some, firms fight hard; in others rivals seem to hold back together; some have just one seller.',
    teach: 'Compare the four markets on the cards.',
    ask: 'How do markets differ?',
    answer: 'In some markets many firms fight hard, in some a few rivals seem to hold back together, and in some there is only one seller.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(AnimGroup([S.hookW.hide(), FIG.fade(S.farms.mobs, 0.6)]));
    S.hookW = null;
    S.cards = FIG.cards(ctx);
    await ctx.play(camW(ctx, S.cards.box || BOX, {}, 0.5));
    await ctx.play(S.cards.show());
  });

  beat('two-questions', {
    learn: 'Economists sort markets with two questions. How many firms sell: one, a few, or many? And are their products identical?',
    teach: 'Read the two sorting questions.',
    ask: 'Which two questions sort markets?',
    answer: 'How many firms sell (one, a few or many), and whether their products are identical or differentiated.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.qs = FIG.questions(ctx);
    camNowW(ctx, S.qs.box || BOX, {});
    await ctx.play(S.qs.show());
  });

  beat('differentiated', {
    learn: 'Two colas taste different, yet you\'d drink one if the other ran out: they\'re substitutes. Goods like that are differentiated.',
    teach: 'Compare the colas with the wheat.',
    ask: 'What does "differentiated" mean?',
    answer: 'Goods that differ from each other but still stand in for each other, like two colas: each is a substitute for the other. Wheat from any farm is the same.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.colas = FIG.colas(ctx);
    camNow(ctx, BOX, {});
    await ctx.play(S.colas.showCans());
    await ctx.play(S.colas.showSwap());
    await ctx.play(S.colas.showWheat());
  });

  beat('grid', {
    learn: 'Put the two questions together and you get a grid. Its cells hold four kinds of market, called market structures.',
    teach: 'Look at the empty grid of market types.',
    ask: 'What do the two questions make when put together?',
    answer: 'A grid: sellers (one, a few, many) down the side, products (identical, differentiated) across the top. Its cells hold the four market structures.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.g = FIG.typeGrid(ctx);
    camNowW(ctx, gbox(ctx), {});
    await ctx.play(S.g.show());
  });

  // ================================================================== perfect competition
  const fieldScene = async (ctx, { tag = true, runTime = 0.5 } = {}) => {
    const fld = (S.field = FIG.field(ctx));
    await ctx.play(cam(ctx, [0, 0.2, 10, 5.6], {}, runTime));
    await ctx.play(fld.showPlots());
    if (tag) await ctx.play(fld.showTag());
    return fld;
  };

  beat('thousands', {
    learn: 'Back to the tomatoes. Thousands of farms grow them. If one grew more or less, the market price wouldn\'t budge.',
    teach: 'Watch one farm change.',
    ask: 'What happens to the market price if one tomato farm grows more or less?',
    answer: 'Nothing: thousands of farms grow tomatoes, so one farm changing its output leaves the market price where it was.',
  }, async (ctx) => {
    paint(ctx, [tPrice()]);
    ctx.say();
    await wipe(ctx, 0.6);
    const fld = await fieldScene(ctx);
    await ctx.wait(0.4);
    await ctx.play(fld.grow());
    await ctx.wait(0.8);
  });

  beat('price-taker', {
    learn: 'A firm that can\'t change the market price, only take it as given, is a price-taker. Buyers can be price-takers too.',
    teach: 'Read the card about price-takers.',
    ask: 'What is a price-taker?',
    answer: 'A buyer or seller whose actions can\'t change the market price, so it takes the price as given.',
  }, async (ctx) => {
    paint(ctx, [tPrice()]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.field = FIG.field(ctx);
    const c = (S.card = cardAt(ctx, 'price-taker', 'A buyer or seller whose actions can\'t change the market price. It takes the price as given.'));
    camNow(ctx, [0, 0.2, 10, 5.6], c.inset());
    await now(ctx, AnimGroup([S.field.showPlots(), S.field.showTag(), S.field.grow()]));
    await ctx.play(c.show());
    await ctx.wait(0.6);
  });

  const WHEAT = [{ id: 'wheat', text: 'Wheat farming' }, { id: 'cereal', text: 'Breakfast cereal making' }, { id: 'both', text: 'Both' }];
  const WHEAT_SAY = {
    wheat: 'Right: thousands of farms grow wheat, and wheat is wheat. Cereal makers compete hard, but not that way.',
    cereal: 'Cereal makers compete hard, but a few big firms sell most cereal, and brands differ. Wheat is the one.',
    both: 'Only wheat. A few big firms sell most cereal, and buyers don\'t treat the brands as the same.',
  };
  beat('wheat-cereal-guess', {
    learn: 'A market where every buyer and seller is a price-taker is perfectly competitive. Which of these two markets is one?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Wheat farming or breakfast cereal: which is perfectly competitive?',
    answer: 'Wheat: many small farms selling the same good. Cereal has a few big makers and differing brands.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.card = null; S.field = null;
    const wc = (S.wc = FIG.wheatCereal(ctx));
    const w = (S.pickW = options(ctx, WHEAT));
    await ctx.play(camW(ctx, wc.box, { bottom: w.inset().bottom }, 0.5));
    await ctx.play(wc.show());
    await ctx.play(wc.showNote());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'wheat' });
    say(ctx, WHEAT_SAY[g] || WHEAT_SAY.wheat, 'Wheat is the perfectly competitive market.');
    await ctx.play(w.reveal('wheat'));
  });

  beat('market-share', {
    learn: 'Why wheat? Rule 1: lots of firms, none with a big market share, its part of all sales. The top cereal maker sells about a third.',
    teach: 'Compare the two rows of the table.',
    ask: 'What is the first rule of perfect competition?',
    answer: 'Lots of firms, none with a big market share (its part of all sales). Wheat has thousands of tiny farms; the biggest cereal maker sells about a third of all cereal.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.pickW.hide());
    await wipe(ctx, 0.5);
    S.wc = null;
    const T = (S.T = MI.table(ctx.scene, { id: 'share', window: 3, place: 'center',
      cols: [{ id: 'm', head: '\\text{Market}' }, { id: 'f', head: '\\text{Firms}' }, { id: 'b', head: '\\text{Biggest firm}' }],
      rows: [{ id: 'wheat', cells: { m: '\\text{Wheat}', f: '\\text{thousands}', b: '\\text{tiny share}' } }, { id: 'cereal', cells: { m: '\\text{Cereal}', f: '\\text{a few big}', b: '\\text{about 1/3}' } }] }));
    await ctx.play(cam(ctx, BOX, T.inset(), 0.4));
    await ctx.play(T.show());
    T.highlight && T.highlight('cereal');
    await ctx.wait(0.6);
  });

  beat('standardized', {
    learn: 'Rule 2: a standardized product, one buyers see as the same from any firm. Wheat is wheat; cereals aren\'t interchangeable.',
    teach: 'Compare sacks with boxes.',
    ask: 'What is the second rule of perfect competition?',
    answer: 'A standardized product: buyers see it as the same whichever firm made it. Wheat is; breakfast cereals are not.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.T && S.T.hide && await ctx.play(S.T.hide());
    await wipe(ctx, 0.5);
    S.T = null;
    S.std = FIG.standard(ctx);
    camNow(ctx, BOX, {});
    await ctx.play(S.std.first());
    await ctx.play(S.std.second());
  });

  beat('free-entry', {
    learn: 'There\'s a third feature, free entry and exit: new firms can start up easily, and old ones can leave easily.',
    teach: 'Watch farms come and go freely.',
    ask: 'What are free entry and exit?',
    answer: 'New firms can start up easily and old ones can leave easily. It is a feature of perfect competition.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.std = null;
    const fld = await fieldScene(ctx, { tag: false });
    await ctx.play(fld.entry());
    await ctx.play(fld.exit());
    await ctx.wait(0.6);
  });

  beat('pc-cell', {
    learn: 'Many firms, identical products, and free entry and exit: that\'s perfect competition. Its cell fills in.',
    teach: 'Watch the first cell fill.',
    ask: 'Which market structure has many firms, identical products and free entry and exit?',
    answer: 'Perfect competition. It is the grid\'s cell for many sellers and identical products.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.field = null;
    camNowW(ctx, gbox(ctx), {});
    const g = await buildGrid(ctx, 'none');
    await ctx.wait(0.4);
    await ctx.play(g.fill('many_same'));
    await ctx.wait(0.6);
  });

  // ================================================================== monopoly
  beat('diamonds', {
    learn: 'The other extreme: in the 1880s one man bought most of South Africa\'s diamond mines. By 1889 his firm made nearly all the diamonds.',
    teach: 'Watch one company take over the mines.',
    ask: 'What happened to the diamond mines in the 1880s?',
    answer: 'One man bought most of South Africa\'s diamond mines, and by 1889 his company made nearly all the world\'s diamonds.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.g = null;
    S.mines = FIG.mines(ctx);
    camNow(ctx, [0, 1.2, 10, 5.2], {});
    await ctx.play(S.mines.show());
    await ctx.wait(0.4);
    await ctx.play(S.mines.merge());
    await ctx.wait(0.6);
  });

  beat('monopolist', {
    learn: 'A firm that alone makes a good with no close substitutes is a monopolist, and its industry is a monopoly.',
    teach: 'Read the card, then watch the cell fill.',
    ask: 'What is a monopolist?',
    answer: 'The one and only seller of a good with no close substitutes. Its industry is a monopoly.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.6);
    S.mines = null;
    const c = (S.card = cardAt(ctx, 'monopolist', 'The one and only seller of a good with no close substitutes. Its industry is a monopoly.'));
    camNowW(ctx, gbox(ctx), c.inset());
    const g = await buildGrid(ctx, 'pc');
    await ctx.play(c.show());
    await ctx.wait(0.4);
    await ctx.play(g.fill('one_same'));
    await ctx.wait(0.6);
  });

  const NA = [{ id: 'na', text: 'Nothing: it can\'t happen' }, { id: 'mono', text: 'Monopoly' }, { id: 'pc', text: 'Perfect competition' }];
  const NA_SAY = {
    na: 'Right: differentiated means different from rivals\' goods. A lone seller has no rivals to differ from.',
    mono: 'Monopoly has one seller, but its cell is the identical column. With no rivals, there\'s nothing to be different from.',
    pc: 'Perfect competition needs many sellers, and this row has one. The cell stays empty: it can\'t happen.',
  };
  beat('na-guess', {
    learn: 'Look at the cell for one seller with a differentiated product. Which market structure goes there?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Why is one seller with a differentiated product not a market type?',
    answer: 'Differentiated means different from other sellers\' goods; with one seller there are none, so the cell is not applicable.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.card.hide());
    await wipe(ctx, 0.4);
    S.card = null;
    const w = (S.pickW = options(ctx, NA));
    camNowW(ctx, gbox(ctx), { bottom: w.inset().bottom });
    const g = await buildGrid(ctx, 'mono');
    await ctx.play(w.show());
    await ctx.play(g.ring('one_diff', K.text));
    const pick = await ctx.ask(w, { default: 'na' });
    say(ctx, NA_SAY[pick] || NA_SAY.na, 'The cell is not applicable.');
    await ctx.play(AnimGroup([w.reveal('na'), g.fill('one_diff')]));
  });

  beat('barrier', {
    learn: 'Rivals want a share of a monopoly\'s profit. To last, it needs a barrier to entry, something that keeps them out, like owning the mines.',
    teach: 'See what keeps rivals out.',
    ask: 'What is a barrier to entry?',
    answer: 'Something that keeps rivals out of a market, like owning the mines. Four kinds: control of a key resource, economies of scale, a technology lead, and the law.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.pickW.hide());
    await wipe(ctx, 0.5);
    S.g = null;
    const L = (S.list = CH8.list(ctx.scene, ['control of a key resource', 'economies of scale', 'a technology lead', 'the law'], { numbered: true, size: sizeOf(ctx, 17, 15), width: sizeOf(ctx, 360, undefined), top: 0.09 }));
    S.fence = FIG.fence(ctx);
    await ctx.play(cam(ctx, [0, 0.1, 10, 3.2], L.inset(), 0.5));
    await ctx.play(S.fence.show());
    await ctx.play(L.show({ lag: 0.4 }));
    await ctx.wait(0.6);
  });

  const GAS = [{ id: 'scale', text: 'Its lines cost a fortune to lay' }, { id: 'patent', text: 'It holds a patent on gas' }, { id: 'tech', text: 'It has better technology' }];
  const GAS_SAY = {
    scale: 'Right: the lines cost the same however much gas flows, so the biggest seller has the lowest average total cost.',
    patent: 'Gas can\'t be patented. The barrier is the lines\' huge fixed cost: spread over more gas, it favors the biggest firm.',
    tech: 'Rivals could match the technology. The barrier is the lines\' huge fixed cost, cheapest per unit for the biggest seller.',
  };
  beat('gas-guess', {
    learn: 'In most towns just one company pipes in natural gas. What keeps a second company from competing?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Why does one company supply a town\'s natural gas?',
    answer: 'Economies of scale: the fixed cost of gas lines, spread over more gas, gives the biggest firm the lowest ATC, so rivals can\'t compete.',
  }, async (ctx) => {
    paint(ctx, [tFixed()]);
    ctx.say();
    await wipe(ctx, 0.5);
    S.list = null; S.fence = null;
    const t = (S.town = FIG.town(ctx));
    const w = (S.pickW = options(ctx, GAS));
    await ctx.play(cam(ctx, [0, 0.4, 10, 5.4], { bottom: w.inset().bottom }, 0.5));
    await ctx.play(t.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'scale' });
    say(ctx, GAS_SAY[g] || GAS_SAY.scale, 'The barrier is the lines\' huge fixed cost.');
    await ctx.play(w.reveal('scale'));
  });

  beat('natural-monopoly', {
    learn: 'When economies of scale make one firm cheaper than two for all the output wanted, it\'s a natural monopoly: water, gas, power.',
    teach: 'See why one firm beats two here.',
    ask: 'What is a natural monopoly?',
    answer: 'A market where economies of scale make one firm cheaper than two for all the output wanted: local water, gas and electricity.',
  }, async (ctx) => {
    paint(ctx, [tFixed()]);
    ctx.say();
    await ctx.play(S.pickW.hide());
    await wipe(ctx, 0.5);
    S.town = null;
    const n = (S.nat = FIG.natural(ctx));
    camNowW(ctx, n.box, {});
    await ctx.play(n.first());
    await ctx.play(n.one());
    await ctx.wait(0.3);
    await ctx.play(n.two());
    await ctx.play(n.icons());
    await ctx.wait(0.6);
  });

  beat('legal-barriers', {
    learn: 'Two more barriers: a technology lead, which rivals usually catch, and the law. A patent gives an inventor 16 to 20 years alone.',
    teach: 'See two more barriers to entry.',
    ask: 'What are the other two barriers to entry?',
    answer: 'A technology lead, which fades as rivals catch up, and the law: a patent gives an inventor 16 to 20 years alone in the market.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.nat = null;
    S.b2 = FIG.barriers2(ctx);
    camNowW(ctx, S.b2.box || [0, 0.5, 10, 5.3], {});
    await ctx.play(S.b2.first());
    await ctx.play(S.b2.second());
    await ctx.wait(0.4);
  });

  // ================================================================== oligopoly, market power, concentration
  beat('few-sellers', {
    learn: 'A few sellers: two or three airlines fly most routes; three firms ship 65% of the world\'s banana exports. That\'s an oligopoly.',
    teach: 'Meet markets with just a few sellers.',
    ask: 'What is an oligopoly?',
    answer: 'A market with just a few sellers: two or three airlines on most routes, three firms shipping 65% of the world\'s banana exports, a few cola makers.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.b2 = null;
    S.few = FIG.fewSellers(ctx);
    camNowW(ctx, S.few.box || [0, 0.9, 10, 5.0], {});
    await ctx.play(S.few.show());
    await ctx.wait(0.4);
  });

  beat('oligopoly-cells', {
    learn: 'A few sellers may sell identical goods or different ones, so oligopoly fills both middle cells.',
    teach: 'Watch both middle cells fill.',
    ask: 'Where does oligopoly sit on the grid?',
    answer: 'In both cells of the "a few sellers" row: a few sellers may sell identical or differentiated goods.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.few = null;
    camNowW(ctx, gbox(ctx), {});
    const g = await buildGrid(ctx, 'na');
    await ctx.wait(0.3);
    await ctx.play(AnimGroup([g.fill('few_same'), g.fill('few_diff')]));
    await ctx.wait(0.6);
  });

  beat('market-power', {
    learn: 'These few sellers know their output moves the price. That ability is market power. Rivals who have it are in imperfect competition.',
    teach: 'Watch fewer seats push the price up.',
    ask: 'What is market power?',
    answer: 'The ability of a firm to move the price by changing its output. Firms that compete but have market power are in imperfect competition.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.g = null;
    S.pow = FIG.power(ctx);
    camNow(ctx, [0, 0.2, 10, 5.0], {});
    await ctx.play(S.pow.show());
    await ctx.wait(0.4);
    await ctx.play(S.pow.cut());
    await ctx.wait(0.6);
  });

  const TOWN = [{ id: 'oli', text: 'An oligopoly' }, { id: 'pc', text: 'Perfect competition' }, { id: 'mono', text: 'A monopoly' }];
  const TOWN_SAY = {
    oli: 'Right: what counts is how many sellers there are, not how big they are. Two stores make an oligopoly.',
    pc: 'Small firms, but only two of them: each knows what the other charges. That\'s an oligopoly.',
    mono: 'A monopoly has one seller; this town has two. A few sellers make an oligopoly.',
  };
  beat('town-guess', {
    learn: 'A small town has just two grocery stores, both small businesses. Which market structure is this?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Two small grocery stores in a small town: which market structure?',
    answer: 'Oligopoly: the number of sellers matters, not their size.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.pow = null;
    const t = (S.two = FIG.twoStores(ctx));
    const w = (S.pickW = options(ctx, TOWN));
    await ctx.play(cam(ctx, [0, 0.3, 10, 5.4], { bottom: w.inset().bottom }, 0.5));
    await ctx.play(t.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'oli' });
    say(ctx, TOWN_SAY[g] || TOWN_SAY.oli, 'Two stores make an oligopoly.');
    await ctx.play(w.reveal('oli'));
  });

  beat('count-misleads', {
    learn: 'Counting firms can mislead. The US has nearly 100 airlines, but most are small regional ones; a few big ones fly most travelers.',
    teach: 'Compare the small and big airlines.',
    ask: 'Why can counting firms mislead?',
    answer: 'The US has nearly 100 airlines, but most are small regional ones; a handful of big airlines carry most travelers.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.pickW.hide());
    await wipe(ctx, 0.5);
    S.two = null;
    const a = (S.air = FIG.airlines(ctx));
    camNow(ctx, [0, 0.3, 10, 5.6], {});
    await ctx.play(a.first());
    await ctx.wait(0.4);
    await ctx.play(a.grow());
    await ctx.wait(0.5);
  });

  // the shares of the four biggest firms as four plain boxes (not bars), the next four smaller and gray
  const chips = (ctx) => {
    const f = sizeOf(ctx, 20, 15), g = sizeOf(ctx, 14, 11);
    const xs = [0.4, 2.8, 5.2, 7.6], mobs = [], top = [], next = [];
    FIG.TOP4.forEach((v, i) => { const b = FIG.box(xs[i], 2.6, xs[i] + 2.0, 3.8, { stroke: K.text, width: 2.4 }); const t = FIG.words(`${v}%`, [xs[i] + 1.0, 3.2], { color: K.text, size: f }); const n = FIG.words(`firm ${i + 1}`, [xs[i] + 1.0, 4.15], { size: g }); top.push(b, t, n); });
    FIG.NEXT4.forEach((v, i) => { const b = FIG.box(xs[i] + 0.35, 0.9, xs[i] + 1.65, 1.7, { stroke: K.gray, width: 1.8 }); const t = FIG.words(`${v}%`, [xs[i] + 1.0, 1.3], { color: K.gray, size: sizeOf(ctx, 16, 13) }); next.push(b, t); });
    const nt = FIG.words('the next four firms', [5.0, 0.4], { size: g });
    mobs.push(...top, ...next, nt);
    return { mobs, show: () => AnimGroup([FIG.fadeList(top, 0.6, 0.05), Succession([Wait(0.4), FIG.fadeList([...next, nt], 0.5, 0.05)])]) };
  };
  const CR = [{ id: 'c70', text: '70%' }, { id: 'c25', text: '25%' }, { id: 'c95', text: '95%' }];
  const CR_SAY = {
    c70: 'Right: 70%. This is the four-firm concentration ratio. The higher it is, the more likely an oligopoly.',
    c25: '25% is the biggest firm alone. Add all four: 25 + 20 + 15 + 10 = 70%, the four-firm concentration ratio.',
    c95: '95% adds the next four firms too: the eight-firm ratio. The top four alone have 70%.',
  };
  const CR_A = '25 + 20 + 15 + 10', CR_B = '= 70\\%';
  beat('cr-guess', {
    learn: 'Better: ask what share of sales the biggest firms have. The top four have 25%, 20%, 15% and 10%. What do they have together?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Shares 25%, 20%, 15%, 10%: what is the four-firm concentration ratio?',
    answer: '70: the sum of the four largest shares. Adding the next four (9, 8, 6, 2) gives the eight-firm ratio, 95.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.air = null;
    const c = (S.chips = chips(ctx));
    const w = (S.pickW = options(ctx, CR, { layout: 'row' }));
    const q = (S.eqs = eqsOf(ctx, { place: 'top', align: 'center' }));
    await ctx.play(cam(ctx, [0, 0.1, 10, 4.5], ins({ bottom: w.inset().bottom }, q.inset()), 0.5));
    await ctx.play(c.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c70' });
    say(ctx, CR_SAY[g] || CR_SAY.c70, 'The four-firm ratio is 70%.');
    await ctx.play(w.reveal('c70'));
    await ctx.play(q.add(CR_A, { id: 'a' }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.7);
    await ctx.play(q.replace('a', `${CR_A} ${CR_B}`, { runTime: 1.2 }));
  });

  const HHI = [{ id: 'h4450', text: '4,450' }, { id: 'h100', text: '100' }, { id: 'h3600', text: '3,600' }];
  const HHI_SAY = {
    h4450: 'Right: 3,600 + 625 + 225 = 4,450. Squaring makes big firms count far more, so a few giants give a huge HHI.',
    h100: '100 just adds the shares. The HHI squares each first: 3,600 + 625 + 225 = 4,450.',
    h3600: '3,600 is the biggest firm\'s square alone. Add the others\' squares, 625 and 225: 4,450.',
  };
  const H_A = '\\mathrm{HHI} = 60^2 + 25^2 + 15^2', H_B = '\\mathrm{HHI} = 3{,}600 + 625 + 225 = 4{,}450';
  beat('hhi-guess', {
    learn: 'A second measure, the HHI, squares each firm\'s share, then adds them. Three firms hold 60%, 25% and 15%. What\'s the HHI?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Shares 60%, 25%, 15%: what is the HHI?',
    answer: '60² + 25² + 15² = 3,600 + 625 + 225 = 4,450.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.pickW.hide());
    await wipe(ctx, 0.5);
    S.chips = null; S.eqs = null;
    const T = (S.T = MI.table(ctx.scene, { id: 'hhi', window: 3, place: 'center',
      cols: [{ id: 'f', head: '\\text{Firm}' }, { id: 's', head: '\\text{Share}', fmt: (v) => `${v}\\%` }, { id: 'q', head: '\\text{Share}^2', fmt: (v) => MI.fmtTex(v, { kind: 'int' }), values: FIG.squares(FIG.HHI_SHARES) }],
      rows: FIG.HHI_SHARES.map((v, i) => ({ id: `r${i}`, cells: { f: `\\text{${'ABC'[i]}}`, s: v, q: null } })) }));
    const w = (S.pickW = options(ctx, HHI, { layout: 'row' }));
    const q = (S.eqs = eqsUnder(ctx, T, { place: 'top', align: 'center' }));
    await ctx.play(cam(ctx, BOX, ins(T.inset(), { bottom: w.inset().bottom }), 0.4));
    await ctx.play(T.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'h4450' });
    say(ctx, HHI_SAY[g] || HHI_SAY.h4450, 'The HHI is 4,450.');
    await ctx.play(w.reveal('h4450'));
    await ctx.play(T.fillCol('q', { lag: 0.3 }));
    await ctx.play(q.add(H_A, { id: 'a' }).anim);
    await ctx.wait(ctx.rebuilding ? 0 : 0.7);
    await ctx.play(q.replace('a', H_B, { runTime: 1.4 }));
  });

  // ================================================================== monopolistic competition
  beat('food-court', {
    learn: 'A food court has a dozen stands; one sells the only Chinese food. It can\'t charge $15 when a burger meal is $4, but a bit more is fine.',
    teach: 'Meet the only Chinese food stand.',
    ask: 'What is special about the Chinese food stand in a food court?',
    answer: 'It sells the only Chinese food among a dozen stands. It can\'t charge $15 against a $4 burger meal, but it can charge a bit more than the others.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.pickW.hide());
    await wipe(ctx, 0.5);
    S.T = null; S.eqs = null;
    const fc = (S.fc = FIG.foodCourt(ctx));
    camNowW(ctx, fc.box, {});
    await ctx.play(fc.show());
    await ctx.play(fc.price());
    await ctx.play(fc.bit());
    await ctx.wait(0.5);
  });

  const FOOD = [{ id: 'none', text: 'None of these' }, { id: 'mono', text: 'Monopoly' }, { id: 'oli', text: 'Oligopoly' }, { id: 'pc', text: 'Perfect competition' }];
  const FOOD_SAY = {
    none: 'Right: it sets its own price a little, so it isn\'t perfect competition, but a dozen stands compete with it.',
    mono: 'It\'s the only Chinese food, but burgers and pizza are close substitutes. A monopoly has no close substitutes.',
    oli: 'An oligopoly has only a few sellers. This food court has a dozen, and new stands can open.',
    pc: 'Its food differs from the others\', so it can charge a bit more without losing everyone. That\'s not price-taking.',
  };
  beat('food-guess', {
    learn: 'So which of the market structures we\'ve met fits the Chinese food stand?',
    teach: 'Tap one of the four boxes below.',
    ask: 'Which market structure fits the only Chinese food stand in a busy food court?',
    answer: 'None of the three so far: many sellers with differentiated products, the fourth type, monopolistic competition.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.pickW = options(ctx, FOOD, { layout: ctx.narrow ? 'column' : 'auto' }));
    await ctx.play(cam(ctx, [0, 0.2, 10, 5.0], { bottom: w.inset().bottom }, 0.6));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'none' });
    say(ctx, FOOD_SAY[g] || FOOD_SAY.none, 'None of the three: a fourth type.');
    await ctx.play(w.reveal('none'));
  });

  const MC_ITEMS = ['many sellers', 'differentiated products', 'easy to enter and leave in the long run'];
  beat('mc-name', {
    learn: 'Many sellers, differentiated products, free entry and exit: monopolistic competition. Each stand has a little market power, not much.',
    teach: 'Watch the last cell fill.',
    ask: 'What is monopolistic competition?',
    answer: 'Many sellers of differentiated products; in the long run firms can enter and leave freely. Each seller has a little market power, but not much. Examples: food court stands, highway gas stations, beach hotels.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.pickW.hide());
    await wipe(ctx, 0.5);
    S.fc = null;
    const L = (S.list = listBeside(ctx, MC_ITEMS));
    camNowW(ctx, gbox(ctx), L.inset());
    const g = await buildGrid(ctx, 'oli');
    await ctx.play(L.show({ lag: 0.5 }));
    await ctx.wait(0.4);
    await ctx.play(g.fill('many_diff'));
    await ctx.wait(0.6);
  });

  // ================================================================== sorting the lesson's own examples
  const SORT1 = [{ id: 'wheat', text: 'Wheat farms', tag: 'wheat' }, { id: 'gas', text: 'A town\'s gas company', tag: 'gas company' }, { id: 'route', text: 'Airlines on one shuttle route', tag: 'shuttle route' },
    { id: 'food', text: 'Stands in a mall food court', tag: 'food court' }, { id: 'cereal', text: 'Breakfast cereal makers', tag: 'cereal' }, { id: 'drug', text: 'The maker of a newly patented drug', tag: 'patented drug' }];
  const BINS1 = [{ id: 'one', text: 'One seller' }, { id: 'few', text: 'A few sellers' }, { id: 'many', text: 'Many sellers' }];
  const SORT1_SAY = {
    ok: 'All six match. Next, the markets with many sellers: what do their products look like?',
    cereal: 'There are many cereal brands, but a few big firms make most of them: a few sellers.',
    food: 'The Chinese stand is one of a kind, but a dozen stands sell lunch: many sellers.',
    drug: 'A patent lets only the inventor sell the drug: one seller.',
    gas: 'Gas lines cost too much to lay twice: one company.',
    route: 'Two or three airlines fly most routes: a few sellers.',
    wheat: 'Thousands of farms grow wheat: many sellers.',
  };
  beat('sort-sellers', {
    learn: 'Let\'s sort some markets from this lesson. First, by how many sellers each has.',
    teach: 'Drag each card onto one of the three bins.',
    ask: 'Sort wheat farms, a town\'s gas company, a shuttle route, food court stands, cereal makers and a patented drug\'s maker by number of sellers.',
    answer: 'One: gas company, patented drug. A few: shuttle route, cereal makers. Many: wheat farms, food court stands.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.g = null; S.list = null;
    const w = (S.sortW = W.sorter(ctx.scene, SORT1.map((c) => Object.assign({}, c)), BINS1, { size: ctx.narrow ? 14 : 16, counter: true }));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: Object.assign({}, FIG.SORT1_KEY) });
    const first = SORT1.map((c) => c.id).find((id) => g[id] !== FIG.SORT1_KEY[id]);
    say(ctx, SORT1_SAY[first || 'ok'], 'Sorted by number of sellers.');
    await ctx.play(w.reveal(Object.assign({}, FIG.SORT1_KEY)));
    await ctx.wait(ctx.rebuilding ? 0 : 0.6);
  });

  const SORT2 = [{ id: 'wheat2', text: 'Wheat farms', tag: 'wheat' }, { id: 'tomato', text: 'Organic tomato farms', tag: 'tomatoes' }, { id: 'food2', text: 'Stands in a mall food court', tag: 'food court' },
    { id: 'station', text: 'Gas stations along a highway', tag: 'gas stations' }, { id: 'hotel', text: 'Hotels at a beach resort', tag: 'beach hotels' }];
  const BINS2 = [{ id: 'same', text: 'Identical products' }, { id: 'diff', text: 'Differentiated products' }];
  const SORT2_SAY = {
    ok: 'All five match. Many sellers of identical goods: perfect competition. Of differentiated goods: monopolistic competition.',
    station: 'Gas is gas, but location isn\'t: a station at your exit beats one ten miles on. They differ by place.',
    hotel: 'Hotels differ in place, style and quality, though any of them will do for a night.',
    food2: 'Burgers, pizza and Chinese food are different, yet each could replace another: differentiated.',
    wheat2: 'Buyers don\'t care which farm grew it: identical.',
    tomato: 'Buyers don\'t care which farm grew it: identical.',
  };
  beat('sort-product', {
    learn: 'Each of these markets has many sellers. Are their products identical, or differentiated?',
    teach: 'Drag each card onto one of the two bins.',
    ask: 'Which of these many-seller markets sell identical goods?',
    answer: 'Wheat and organic tomato farms; food court stands, highway gas stations and beach hotels sell differentiated goods (style, place or quality).',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.4);
    S.sortW = null;
    const w = (S.sortW = W.sorter(ctx.scene, SORT2.map((c) => Object.assign({}, c)), BINS2, { size: ctx.narrow ? 14 : 16, counter: true }));
    camNowW(ctx, gbox(ctx), { bottom: w.inset().bottom });
    const gr = await buildGrid(ctx, 'all');
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: Object.assign({}, FIG.SORT2_KEY) });
    const first = SORT2.map((c) => c.id).find((id) => g[id] !== FIG.SORT2_KEY[id]);
    say(ctx, SORT2_SAY[first || 'ok'], 'Sorted by kind of product.');
    await ctx.play(w.reveal(Object.assign({}, FIG.SORT2_KEY)));
    await ctx.play(gr.ring('many_same', K.truth));
    await ctx.play(gr.ring('many_diff', K.truth));
  });

  // ================================================================== your turn: the high-fashion designers
  const TURN = [{ id: 'mc', text: 'Monopolistic competition' }, { id: 'mono', text: 'Monopoly' }, { id: 'oli', text: 'Oligopoly' }, { id: 'pc', text: 'Perfect competition' }];
  const TURN_SAY = {
    mc: 'Right: many sellers, each with a product a bit different from the rest. That\'s monopolistic competition.',
    mono: 'Tempting, but no. Next beat: why monopoly is the trap here.',
    oli: 'Oligopoly means only a few sellers. Here there are many designers.',
    pc: 'Many sellers, yes, but each style is different, so it isn\'t a standardized product.',
  };
  beat('your-turn', {
    learn: 'Your turn. High-fashion clothes come from many designers, each with its own style and loyal buyers. Which market structure is this?',
    teach: 'Tap one of the four boxes below.',
    ask: 'Many designers, each with a distinct style and loyal buyers: which market structure?',
    answer: 'Monopolistic competition: many sellers, differentiated products, free entry.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.4);
    S.sortW = null; S.g = null;
    const r = (S.racks = FIG.racks(ctx));
    const w = (S.pickW = options(ctx, TURN, { markWrong: true, layout: ctx.narrow ? 'column' : 'auto' }));
    await ctx.play(cam(ctx, [0, 0.1, 10, 4.1], { bottom: w.inset().bottom }, 0.5));
    await ctx.play(r.show());
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'mc' });
    say(ctx, TURN_SAY[g] || TURN_SAY.mc, 'Monopolistic competition.');
    await ctx.play(w.reveal('mc'));
  });

  beat('your-turn-why', {
    learn: 'Monopoly tempts: no one else sells that style. But other designers\' clothes are close substitutes, and there are many designers.',
    teach: 'Compare one designer to many.',
    ask: 'Why is it not a monopoly when each designer is the only seller of its style?',
    answer: 'Other designers\' clothes are close substitutes, and there are many designers. A monopolist\'s good has no close substitutes.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.pickW.hide());
    const r = S.racks;
    const one = FIG.words('only seller of this style', [1.05, 4.0], { color: K.gray, size: sizeOf(ctx, 13, 10.5), z: 9 });
    const sub = FIG.words('close substitutes', [6.0, 4.0], { color: K.gray, size: sizeOf(ctx, 15, 12), z: 9 });
    await ctx.play(FadeIn(one, { runTime: 0.6 }));
    await ctx.wait(0.4);
    await ctx.play(AnimGroup([FadeIn(sub, { runTime: 0.6 }), E.Indicate(r.racks.slice(1).flatMap((x) => x.mobs), { runTime: 1.0 })]));
    await ctx.wait(0.4);
    await ctx.play(FadeOut(ctx.scene.mobs.slice(), { runTime: 0.5 }));
    S.racks = null;
    camNowW(ctx, gbox(ctx), {});
    const g = await buildGrid(ctx, 'all');
    await ctx.play(g.ring('one_same', K.truth));
    await ctx.play(g.ring('many_diff', K.truth));
  });

  // ================================================================== the opening question, answered
  const RES_SAY = {
    no: 'Back to the farms. No: among thousands of farms, two growing less wouldn\'t move the market price. Oligopolists watch rivals.',
    stop: 'No: among thousands of farms, pushing a neighbor to grow less wouldn\'t move the market price. Oligopolists watch rivals.',
    deal: 'No: among thousands of farms, two agreeing to grow less wouldn\'t move the market price. Oligopolists watch rivals.',
  };
  beat('resolve', {
    learn: 'Back to the farms. No: among thousands of farms, two growing less wouldn\'t move the market price. Oligopolists watch rivals.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'Should one tomato farm try to get its neighbor to grow less?',
    answer: 'No. Thousands of farms grow tomatoes, so two growing less would not move the market price. Keeping a close eye on a few rivals is what sellers in an oligopoly do.',
  }, async (ctx) => {
    paint(ctx, [tPrice()]);
    say(ctx, RES_SAY[S.hook] || RES_SAY.no, 'Compare your guess with the blue answer.');
    await wipe(ctx, 0.5);
    S.g = null;
    const w = (S.hookW = options(ctx, HOOK));
    if (S.hook !== undefined) w.setDraft(S.hook);
    w.lock();
    const fld = (S.field = FIG.field(ctx));
    camNow(ctx, [0, 0.2, 10, 5.6], { bottom: w.inset().bottom });
    await ctx.play(AnimGroup([fld.showPlots(), fld.showTag()]));
    await ctx.play(w.show());
    await ctx.play(w.reveal('no'));
    await ctx.wait(1);
  });

  // ================================================================== the takeaway and the teaser
  const KEEP = [
    'Two questions sort markets: how many sellers, and are the products identical or differentiated?',
    'Perfect competition: many price-takers, identical products, free entry and exit.',
    'Monopoly: one seller, no close substitutes, protected by a barrier to entry.',
    'Oligopoly: a few sellers. Monopolistic competition: many sellers of differentiated goods, free entry.'];
  beat('takeaway', {
    learn: 'Four things to keep from this lesson.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: KEEP.join(' '),
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await wipe(ctx, 0.5);
    S.field = null; S.hookW = null;
    const L = (S.keep = listBeside(ctx, KEEP, { size: ctx.narrow ? 13 : 17 }));
    camNowW(ctx, gbox(ctx), L.inset());
    const g = await buildGrid(ctx, 'all');
    await ctx.play(L.show({ lag: 0.5 }));
    void g;
    await ctx.wait(0.8);
  });

  beat('teaser', {
    learn: 'Next: one tomato farm among thousands can\'t set its price. So how does it decide how many tomatoes to grow?',
    teach: 'Next: Introduction to Perfect Competition',
    ask: 'What comes next?',
    answer: 'One tomato farm among thousands can\'t set its price. The next lesson asks how it decides how many tomatoes to grow.',
  }, async (ctx) => {
    paint(ctx, [tPrice()]);
    ctx.say();
    await wipe(ctx, 0.6);
    S.g = null; S.keep = null;
    const fld = (S.field = FIG.field(ctx));
    camNow(ctx, [0, 0.2, 10, 5.6], {});
    await ctx.play(AnimGroup([fld.showPlots(), fld.showTag()]));
    await ctx.wait(0.4);
    const keepA = fld.plots.find((p) => p.c === 5 && p.r === 2);
    await ctx.play(FadeOut(fld.plots.filter((p) => p !== keepA).flatMap((p) => [p.m, p.dot]), { runTime: 0.8 }));
    const tf = (S.tf = FIG.teaserFarm(ctx, fld));
    await ctx.play(AnimGroup([FadeOut([keepA.m, keepA.dot], { runTime: 0.4 }), tf.show()]));
    await ctx.wait(0.4);
  });

  root.LESSON = { title: 'Introduction to Market Structure', beats, tint: [] };
  void reset; void LaggedStart; void Create;
})(window);
