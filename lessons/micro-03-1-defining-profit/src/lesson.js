// "Defining Profit": the opening quote, then the beats, written for someone meeting economics for the first time: every object is
// on screen before it is named or asked about, one idea per beat, a reason after each reveal. Every beat carries its own guide
// {learn, teach, ask, answer}; the teacher's guide is built from them. S holds what later beats reuse; the first real beat
// (crossroads) resets it, so replaying the beats up to any step always rebuilds the same picture.
// Colors by quantity, for the whole lesson: pink total revenue (the restaurant's $100,000, the shirts' price), periwinkle explicit
// costs (tuition, books, computer, the $60,000, the shirts' $5), lavender implicit costs (the salary given up, the $3,000 of
// interest, the chef pay, the $16 of time), teal total cost (the year of college's $54,500). White the profits, depreciation and
// counts; gray the notes. The learner's guess yellow, the truth blue; green and red only mean right and wrong.
// Every amount in a caption goes through FIG.money (a plain "$35,000" would be read as the start of a formula).
(function (root) {
  const { Label, Create, Write, FadeIn, FadeOut, LaggedStart, AnimGroup, Succession, Indicate, Wait, Transform, Poly } = E;
  const FIG = root.FIG, K = FIG.K, N = FIG.N, CALC = FIG.calc, MICRO = root.MICRO;
  const $$ = FIG.money;
  const S = {};
  const beats = [];
  const flat = (x) => [x].flat(Infinity).filter(Boolean);
  const pos = (id) => beats.findIndex((b) => b.id === id);
  // On a phone the sketch steps aside once the ledger has more than four rows (the chef pay opens the fifth, in "implicit") and
  // stays away to the signals: the ledger, equations and cards take the room. Up to there it sits in the free area below the ledger.
  async function gate(ctx, id) {
    if (ctx.narrow && S.sk && pos(id) >= pos('implicit') && pos(id) <= pos('signals')) {
      S.sk = false;
      await ctx.play(FIG.fadeOut(S.skMobs, 0.4));
    }
  }
  const beat = (id, guide, run) => {
    const g = {};
    for (const k of ['learn', 'teach', 'ask', 'answer']) g[k] = $$(guide[k]);
    beats.push({ id, guide: g, run: async (ctx) => { await gate(ctx, id); return run(ctx); } });
  };
  beats.push(root.Q.beat()); // the opening quote

  // ---------------------------------------------------------------- helpers
  const reset = () => { for (const k of Object.keys(S)) delete S[k]; };
  const ins = (...is) => is.reduce((acc, x) => E.mergeInsets(acc, x || {}), {});
  const fm = (v, o) => MICRO.fmtTex(v, o);
  const col = (c, s) => `\\textcolor{${c}}{${s}}`;
  const pink = (s) => col(K.pink, s), peri = (s) => col(K.peri, s), lav = (s) => col(K.lav, s), teal = (s) => col(K.teal, s), gray = (s) => col(K.muted, s);
  const say = (ctx, learn, teach) => ctx.say($$(learn), teach === undefined ? undefined : $$(teach));
  const sk = (...l) => { S.skMobs.push(...flat(l)); return l[0]; };
  const options = (ctx, items, o = {}) => W.options(ctx.scene, items, Object.assign({ size: ctx.narrow ? 15 : 17 }, o));
  async function wipe(ctx, runTime = 0.6) {
    const list = ctx.scene.mobs.slice();
    if (list.length) await ctx.play(FadeOut(list, { runTime }));
    S.skMobs = []; S.ledger = S.eqs = S.card = S.optW = S.sortW = null; S.bracket = null;
  }
  const hud = (ctx) => ins(S.ledger && S.ledger.inset(), S.eqs && S.eqs.inset(), S.card && S.card.inset(), S.optW && S.optW.inset(), S.sortW && S.sortW.inset());
  // frame the sketch's world box clear of every HUD object on stage (on a phone: clear of the Back and Continue zones too)
  const cam = async (ctx, extra, runTime = 0.8) => {
    if (!S.sk) return;
    const insets = ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra;
    await ctx.play(ctx.frame(FIG.boxN, { insets, pad: ctx.narrow ? 8 : 16, runTime }));
  };
  const camNow = (ctx, extra) => {
    const insets = ctx.narrow ? ins(extra, { left: 18, right: 18 }) : extra;
    ctx.frameNow(FIG.boxN, { insets, pad: ctx.narrow ? 8 : 16 });
  };
  // the tints of one beat: every earlier entry is cleared first, so each caption carries only its own colors
  const PATTERNS = ['TR', 'TC', 'total revenue', 'total cost', 'explicit costs', 'explicit cost', 'implicit costs', 'implicit cost', 'explicit', 'implicit',
    '\\char36 19{,}500', '\\char36 35{,}000', '\\char36 54{,}500', '\\char36 100{,}000', '\\char36 60{,}000', '\\char36 37{,}000', '\\char36 16', '\\char36 18'];
  const paint = (ctx, list = []) => ctx.tint([...PATTERNS.map((p) => [p, null]), ...list]);
  const tp = (p, sc) => [p, K.pink, sc], te = (p, sc) => [p, K.peri, sc], tl = (p, sc) => [p, K.lav, sc], tt = (p, sc) => [p, K.teal, sc];

  // ---------------------------------------------------------------- the ledger (a readout: label = amount), the equations, the cards
  const LED = ['rev', 'exp', 'dep', 'acct', 'int', 'chef', 'econ', 'tag'];
  const QMARK = gray('?');
  function ledgerOf(ctx) {
    const rows = [
      { id: 'rev', tex: '\\text{Total revenue}', value: () => fm(N.cafe.revenue), color: K.pink },
      { id: 'exp', tex: '\\text{Explicit costs}', value: () => fm(N.cafe.explicit), color: K.peri },
      { id: 'dep', tex: '\\text{Depreciation}', value: () => fm(N.cafe.dep), color: K.text, hidden: true },
      { id: 'acct', tex: '\\text{Profit}', value: () => (S.acctShown ? fm(CALC.acct()) : QMARK), color: K.text, hidden: true },
      { id: 'int', tex: '\\text{Interest given up}', value: () => fm(N.cafe.interest), color: K.lav, hidden: true },
      { id: 'chef', tex: '\\text{Chef pay given up}', value: () => fm(Math.round(S.chef)), color: K.lav, hidden: true },
      { id: 'econ', tex: '\\text{What is left}', value: () => (S.econShown ? fm(CALC.econ(Math.round(S.chef))) : QMARK), color: K.text, hidden: true },
      { id: 'tag', tex: '', value: () => `\\text{${{ else: 'better elsewhere', normal: 'normal profit', stay: 'stay open' }[S.tag] || ' '}}`, color: K.muted, hidden: true },
    ];
    S.opened = ['rev', 'exp'];
    return CH10.readout(ctx.scene, rows, { place: 'auto', size: ctx.narrow ? 15 : 19 });
  }
  const openRow = (id) => {
    if (!S.opened.includes(id)) S.opened = LED.filter((x) => S.opened.includes(x) || x === id);
    return S.ledger.showRow(id);
  };
  // how far down the equations start: just under the ledger (wide: its last open row; phone: its inset)
  const below = (ctx) => () => {
    if (!S.ledger || !S.opened) return 0;
    const u = ctx.uiScale;
    if (ctx.narrow) return Math.max(0, S.ledger.inset().top - 10 * u);
    const f = S.ledger.rect(S.opened[0]), l = S.ledger.rect(S.opened[S.opened.length - 1]);
    return l.y + l.h - f.y + 14 * u;
  };
  const eqsOf = (ctx, o = {}) => CH10.eqs(ctx.scene, Object.assign({ size: ctx.narrow ? 17 : 21, gap: ctx.narrow ? 4 : 8, width: 430, maxNarrow: 3, offset: { top: below(ctx) } }, o));
  const cardOf = (ctx, c) => CH10.card(ctx.scene, c, { place: 'bottom', width: ctx.narrow ? 560 : 500, offset: { x: ctx.narrow || !S.ledger ? 0 : -150 } });

  // the ledger values must be re-read after S changes with no animation playing
  const refresh = (ctx) => { if (ctx.scene.render) ctx.scene.render(); };

  // ================================================================== the hook: a year of college
  beat('crossroads', {
    learn: 'You\'ve just finished high school. You could go to college, or take a job that pays $35,000 a year.',
    teach: 'Meet the choice: college or a job.',
    ask: 'What two paths does the graduate have?',
    answer: 'College, or a job paying $35,000 a year; choosing one means not taking the other.',
  }, async (ctx) => {
    reset();
    S.skMobs = []; S.sk = true; S.chef = N.cafe.chef1; S.acctShown = false; S.econShown = false; S.tag = '';
    paint(ctx);
    ctx.say();
    S.cr = FIG.crossroads(ctx);
    sk(S.cr.mobs);
    camNow(ctx, {});
    await ctx.play(Succession([FIG.drawOn(S.cr.road), FIG.drawOn([...S.cr.college, ...S.cr.job]), FIG.fadeIn(S.cr.names)]));
    S.jobTag = sk(FIG.jobTag(ctx));
    await ctx.play(FIG.fadeIn(S.jobTag, { shift: [0, -14] }));
  });

  beat('college-bills', {
    learn: 'A year of college comes with bills: $17,000 for tuition, $1,000 for books and supplies, and $1,500 for a computer.',
    teach: 'Read the three college bills.',
    ask: 'What does a year of college bill you for?',
    answer: 'Tuition $17,000, books and supplies $1,000, a computer $1,500: $19,500 in all.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.bills = sk(FIG.billTags(ctx));
    await ctx.play(LaggedStart(S.bills.map((t) => FadeIn(t, { shift: [0, -18], runTime: 0.6 })), { lagRatio: 0.7 }));
  });

  const HOOK = [{ id: 'bills', text: '$19,500: the three bills' }, { id: 'all', text: '$54,500: bills plus pay given up' }, { id: 'pay', text: '$35,000: the pay given up' }];
  beat('hook-guess', {
    learn: 'Counting everything, what does that year of college really cost you?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What does a year of college cost, counting everything?',
    answer: 'Held until the end: $54,500, the $19,500 of bills plus the $35,000 of pay you give up.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    const w = (S.optW = options(ctx, HOOK));
    await cam(ctx, hud(ctx), 0.6);
    await ctx.play(w.show());
    S.hook = await ctx.ask(w, { default: 'all' });
    say(ctx, 'Saved. We\'ll learn how economists count costs, then come back to college at the end.', 'Guess saved for the end.');
    await ctx.wait(1);
  });

  // ================================================================== the small restaurant: revenue, profit, explicit costs
  beat('cafe', {
    learn: 'Now a small restaurant. This year its customers paid it $100,000. That\'s its total revenue, TR: each price times the number sold.',
    teach: 'Meet the restaurant and its revenue.',
    ask: 'What is the restaurant\'s total revenue?',
    answer: '$100,000 this year. Total revenue, TR, is the price of each meal times the number sold, P × Q.',
  }, async (ctx) => {
    paint(ctx, [tp('TR', 'text'), tp('total revenue', 'text')]);
    await wipe(ctx);
    ctx.say();
    S.rest = FIG.restaurant(ctx);
    sk(S.rest.mobs);
    camNow(ctx, {});
    await ctx.play(FIG.drawOn(S.rest.shell, { lag: 0.05, runTime: 0.6 }));
    await ctx.play(FIG.drawOn([...S.rest.owner, ...S.rest.tables], { lag: 0.1 }));
    S.rev = sk(FIG.revenueTag(ctx));
    await ctx.play(FIG.fadeIn(S.rev, { shift: [0, 22] }));
  });

  beat('profit-define', {
    learn: 'A firm\'s profit is what\'s left of its total revenue after its total cost, TC, the cost of all it uses: Profit = TR − TC.',
    teach: 'Read how profit is defined.',
    ask: 'How do we find a firm\'s profit?',
    answer: 'Profit is total revenue minus total cost: TR − TC, where total cost counts everything the firm uses.',
  }, async (ctx) => {
    paint(ctx, [tt('TC', 'text'), tp('TR', 'text'), tt('total cost', 'text')]);
    ctx.say();
    S.eqs = eqsOf(ctx);
    await cam(ctx, hud(ctx), 0.6);
    await ctx.play(S.eqs.add(`\\text{Profit} = ${pink('\\mathrm{TR}')} - ${teal('\\mathrm{TC}')}`, { id: 'p' }).anim);
  });

  beat('explicit', {
    learn: 'Running it, the owner paid out $60,000 for food, supplies, wages and rent. A cost you pay in money is an explicit cost.',
    teach: 'Watch the restaurant\'s bills go out.',
    ask: 'What did the owner pay out, and what is an explicit cost?',
    answer: '$60,000 for food and supplies, workers\' wages and rent. An explicit cost is a cost you pay in money.',
  }, async (ctx) => {
    paint(ctx, [te('explicit cost', 'text')]);
    ctx.say();
    await ctx.play(AnimGroup([S.eqs.clear(), FIG.fadeOut(S.rev, 0.5)]));
    S.eqs = null;
    S.ledger = ledgerOf(ctx);
    await cam(ctx, hud(ctx), 0.6);
    S.exp = sk(FIG.expenseTags(ctx));
    await ctx.play(AnimGroup([S.ledger.show(), LaggedStart(S.exp.map((t) => FadeIn(t, { shift: [-28, 0], runTime: 0.6 })), { lagRatio: 0.5 })]));
  });

  beat('depreciation', {
    learn: 'The owner owns the ovens and tables, and they wear out. Each year they lose about $5,000 of value. That loss is called depreciation.',
    teach: 'See what wear and tear costs each year.',
    ask: 'What is depreciation?',
    answer: 'The yearly loss in value of equipment as it wears out: about $5,000 a year for the owner\'s ovens and tables.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(FIG.fadeOut(S.exp, 0.5));
    S.oven = sk(FIG.oven());
    S.owned = sk(FIG.owned(ctx));
    S.wear = sk(FIG.wear(ctx));
    await ctx.play(Succession([FIG.drawOn(S.oven, { lag: 0.08, runTime: 0.5 }), FIG.fadeIn(S.owned, { runTime: 0.4 }), AnimGroup([FIG.fadeIn(S.wear, { shift: [0, 16], runTime: 0.6 }), openRow('dep')])]));
  });

  // ================================================================== accounting profit
  const ACCT = [{ id: 'a35', text: '$35,000' }, { id: 'a40', text: '$40,000' }, { id: 'a45', text: '$45,000' }];
  const ACCT_SAY = {
    a35: 'Right: $100,000 − $60,000 − $5,000 = $35,000. The accountant counts the wear on the equipment as a cost too.',
    a40: '$40,000 leaves out the equipment\'s $5,000 of wear. The accountant subtracts it: $35,000.',
    a45: 'The $5,000 of wear is a cost, so it comes off, not on: $100,000 − $60,000 − $5,000 = $35,000.',
  };
  const ACCT_W = `\\begin{array}{l}\\text{Accounting profit}\\\\ {}= ${pink('\\mathrm{TR}')} - ${peri('\\text{explicit}')} - \\text{depreciation}\\end{array}`;
  const ACCT_N = `${fm(CALC.acct())} = ${pink(fm(N.cafe.revenue))} - ${peri(fm(N.cafe.explicit))} - ${fm(N.cafe.dep)}`;
  beat('acct-guess', {
    learn: '$100,000 came in; $60,000 was paid out; the equipment lost $5,000 of value. What profit does the owner\'s accountant report?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What profit does the accountant report?',
    answer: '$35,000: revenue $100,000 minus $60,000 of explicit costs minus $5,000 of depreciation.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.acctShown = false;
    const w = (S.optW = options(ctx, ACCT, { layout: 'row' }));
    const open = openRow('acct');
    await cam(ctx, hud(ctx), 0.6);
    await ctx.play(AnimGroup([w.show(), open]));
    const g = await ctx.ask(w, { default: 'a35' });
    say(ctx, ACCT_SAY[g] || ACCT_SAY.a35, 'The accounting profit is $35,000.');
    await ctx.play(w.reveal('a35'));
    S.acctShown = true;
    refresh(ctx);
    await ctx.play(S.ledger.flash('acct'));
    S.eqs = eqsOf(ctx);
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(S.eqs.add(ACCT_W, { id: 'a' }).anim);
    await ctx.play(S.eqs.replace('a', ACCT_N, { runTime: 1.3 }));
  });

  beat('acct-name', {
    learn: 'This is accounting profit: revenue minus explicit costs and depreciation. By this count, the restaurant is profitable.',
    teach: 'Read the card: accounting profit.',
    ask: 'What is accounting profit?',
    answer: 'Total revenue minus explicit costs and depreciation; the profit that goes on tax forms. Here it is $35,000.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.optW.hide());
    S.optW = null;
    S.ledger.set('acct', { tex: '\\text{Accounting profit}' });
    S.card = cardOf(ctx, { name: 'accounting profit', text: 'Total revenue minus explicit costs and depreciation. It is the profit a business reports on its tax forms.' });
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(S.card.show());
  });

  beat('confess', {
    learn: 'I have to confess: calling it profitable skipped some costs. Nobody sends a bill for them, but the owner gives things up to run this place.',
    teach: 'Ask what the owner gives up.',
    ask: 'What did calling the restaurant profitable leave out?',
    answer: 'The costs of what the owner gives up to run it. No one bills her for them, but they are real costs.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.clear());
    S.eqs = null;
    if (ctx.narrow) { await ctx.play(S.card.hide()); S.card = null; } else await ctx.play(S.card.shrink({ to: 'corner' }));
    if (S.sk) {
      S.prof = FIG.profitable(ctx);
      sk(S.prof.mobs);
      await cam(ctx, hud(ctx), 0.5);
      await ctx.play(Succession([FadeIn(S.prof.word, { runTime: 0.5 }), Create(S.prof.strike, { runTime: 0.6 }), FadeIn(S.prof.q, { runTime: 0.5 })]));
    }
  });

  // ================================================================== implicit costs
  beat('opp-cost', {
    learn: 'Instead, the owner could cook for another restaurant for $34,000 a year. What you give up to do something is its opportunity cost.',
    teach: 'See the job the owner passes up.',
    ask: 'What is an opportunity cost?',
    answer: 'What you give up to do something: here the $34,000 a year the owner could earn as a chef elsewhere.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    if (S.sk) {
      S.other = FIG.anotherRestaurant(ctx);
      // the tag always reads the chef pay in the ledger, whatever it is tweened to
      S.other.chefTag.addUpdater((m) => m.setContent(`chef: ${MICRO.fmt(Math.round(S.chef))} a year`));
      sk(S.other.mobs);
      await ctx.play(Succession([FIG.drawOn(S.other.building, { lag: 0.08, runTime: 0.5 }), FIG.fadeIn(S.other.name, { runTime: 0.4 }), FIG.drawOn(S.other.arrow, { runTime: 0.6, lag: 0.3 }), FIG.fadeIn(S.other.chefTag, { runTime: 0.5 })]));
    }
  });

  beat('implicit', {
    learn: 'No money changes hands, yet that $34,000 is a real cost. A cost you pay by giving something up is an implicit cost.',
    teach: 'Compare explicit and implicit costs.',
    ask: 'What is an implicit cost?',
    answer: 'A cost paid by giving something up rather than paying money, measured by what it would be worth in dollars: here $34,000.',
  }, async (ctx) => {
    paint(ctx, [tl('implicit cost', 'text'), te('explicit costs', 'text')]);
    ctx.say();
    S.card = cardOf(ctx, { name: 'explicit cost / implicit cost', text: 'Explicit cost: a cost paid in money. Implicit cost: a cost paid by giving something up, measured by what it would have been worth in dollars.' });
    const open = openRow('chef');
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(AnimGroup([open, S.card.show()]));
    await ctx.play(S.ledger.flash('chef'));
  });

  beat('capital', {
    learn: 'Her equipment is capital. Sold, it would bring $50,000, earning $3,000 a year in a bank. Keeping it costs her that $3,000, implicitly.',
    teach: 'See what owning the equipment costs.',
    ask: 'Why is owning the equipment a cost even though she pays no rent for it?',
    answer: 'She could sell it and earn $3,000 a year in interest; using it gives that up. Had she rented it, the rent would be an explicit cost.',
  }, async (ctx) => {
    paint(ctx, [tl('implicit', 'text')]);
    ctx.say();
    await ctx.play(S.card.hide());
    S.card = null;
    const open = openRow('int');
    await ctx.play(FIG.fadeOut(S.wear, 0.4)); // depreciation is in the ledger now; the wear tags would crowd the bank and its arrows
    if (S.sk) {
      S.bank = FIG.bank(ctx);
      sk(S.bank.mobs);
      S.owned.setContent('sell: $50,000');
      await ctx.play(Succession([Wait(0.3), AnimGroup([FIG.drawOn(S.bank.building, { lag: 0.08, runTime: 0.5 }), FIG.fadeIn(S.bank.name, { runTime: 0.4 })]),
        FIG.drawOn(S.bank.arrow, { runTime: 0.6, lag: 0.3 }), AnimGroup([FIG.fadeIn(S.bank.interest, { runTime: 0.5 }), open])]));
    } else await ctx.play(open);
    await cam(ctx, hud(ctx), 0.4);
  });

  // ================================================================== sorting the costs
  const SORT_CARDS = [{ id: 'food', text: 'food and supplies', tag: 'food, supplies' }, { id: 'wages', text: 'workers\' wages', tag: 'wages' }, { id: 'rent', text: 'rent for the space', tag: 'rent' },
    { id: 'interest', text: 'interest the equipment could earn', tag: 'interest' }, { id: 'chef', text: 'pay as a chef elsewhere', tag: 'chef pay' }];
  const SORT_BINS = [{ id: 'explicit', text: 'Explicit: money paid out' }, { id: 'implicit', text: 'Implicit: value given up' }];
  const SORT_SAY = {
    ok: 'Right: food, wages and rent are paid out in money. The interest and the chef pay are given up, not paid.',
    rent: 'Rent is money paid to a landlord, so it\'s explicit. Only what the owner gives up without paying is implicit.',
    given: 'No one bills her for the interest or the chef pay. She just gives them up, so they\'re implicit costs.',
    paid: 'Food, supplies and wages are paid out in money every month, so they\'re explicit costs.',
  };
  beat('sort-guess', {
    learn: 'Tap the box each cost card belongs in: paid in money, or paid by giving something up?',
    teach: 'Tap the box each card belongs in.',
    ask: 'Which of the restaurant\'s costs are explicit and which implicit?',
    answer: 'Explicit: food and supplies, wages, rent. Implicit: the $3,000 of interest the equipment could earn and the $34,000 she could earn as a chef.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    FIG.dim(S.skMobs, 0.25);
    S.sortPre = ctx.scene.mobs.slice();
    const w = (S.sortW = W.sorter(ctx.scene, SORT_CARDS.map((c) => Object.assign({}, c)), SORT_BINS, { size: ctx.narrow ? 14 : 16, counter: true }));
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: Object.assign({}, N.sortKey) });
    const bad = (ids) => ids.some((id) => g[id] !== N.sortKey[id]);
    const key = bad(['rent']) ? 'rent' : bad(['interest', 'chef']) ? 'given' : bad(['food', 'wages']) ? 'paid' : 'ok';
    say(ctx, SORT_SAY[key], 'Paid is explicit; given up, implicit.');
    await ctx.play(w.reveal(Object.assign({}, N.sortKey)));
    await ctx.wait(ctx.rebuilding ? 0 : 0.8);
  });

  // ================================================================== economic profit
  const ECON = [{ id: 'm2k', text: '−$2,000' }, { id: 'p1k', text: '$1,000' }, { id: 'p35k', text: '$35,000' }];
  const ECON_SAY = {
    m2k: 'Right: $35,000 − $3,000 − $34,000 = −$2,000. Counting what she gives up, she\'s behind.',
    p1k: '$1,000 takes off the chef pay but not the $3,000 of interest. Both come off: −$2,000.',
    p35k: '$35,000 counts only money paid out. Take off the $37,000 she gives up too: −$2,000.',
  };
  beat('econ-guess', {
    learn: 'Now take the implicit costs, $3,000 and $34,000, out of the $35,000 accounting profit. What is left?',
    teach: 'Tap one of the three boxes below.',
    ask: 'What is left of the accounting profit after the implicit costs?',
    answer: '−$2,000: $35,000 − $3,000 − $34,000.',
  }, async (ctx) => {
    paint(ctx, [tl('implicit costs', 'text')]);
    ctx.say();
    const gone = ctx.scene.mobs.filter((m) => !(S.sortPre || []).includes(m));
    await ctx.play(FadeOut(gone, { runTime: 0.4 }));
    S.sortW = null;
    FIG.dim(S.skMobs, 1);
    S.chef = N.cafe.chef1; S.econShown = false;
    const w = (S.optW = options(ctx, ECON, { layout: 'row' }));
    const open = openRow('econ');
    await cam(ctx, hud(ctx), 0.6);
    await ctx.play(AnimGroup([w.show(), open]));
    const g = await ctx.ask(w, { default: 'm2k' });
    say(ctx, ECON_SAY[g] || ECON_SAY.m2k, 'Economic profit is −$2,000.');
    await ctx.play(w.reveal('m2k'));
  });

  const ECON_W = `\\begin{array}{l}\\text{Economic profit}\\\\ {}= \\text{accounting profit} - ${lav('\\text{implicit costs}')}\\end{array}`;
  const ECON_N = `${fm(CALC.econ(N.cafe.chef1))} = ${fm(CALC.acct())} - ${lav(fm(CALC.implicit(N.cafe.chef1)))}`;
  const ECON_NOTE = `${lav(fm(CALC.implicit(N.cafe.chef1)))} = ${lav(fm(N.cafe.interest))} + ${lav(fm(N.cafe.chef1))}`;
  beat('econ-reveal', {
    learn: 'That\'s economic profit: revenue minus all costs, implicit ones too. When economists say "profit", this is the one they mean.',
    teach: 'Watch the implicit costs come off.',
    ask: 'What is economic profit?',
    answer: 'Total revenue minus all costs, implicit ones too: here $35,000 − $37,000 = −$2,000. It is what economists mean by profit.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.optW.hide());
    S.optW = null;
    FIG.dim(S.skMobs, 0.25);
    S.econShown = true;
    S.ledger.set('econ', { tex: '\\text{Economic profit}' });
    refresh(ctx);
    S.eqs = eqsOf(ctx);
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(AnimGroup([S.ledger.flash('econ'), S.eqs.add(ECON_W, { id: 'e' }).anim]));
    await ctx.play(S.eqs.replace('e', ECON_N, { runTime: 1.3 }));
    await ctx.play(S.eqs.note(ECON_NOTE, { id: 'en', near: 'e' }).anim);
  });

  beat('usually-less', {
    learn: 'Both start from the same revenue, but economic profit also takes off what\'s given up. So it\'s usually smaller, here by $37,000.',
    teach: 'Compare the two kinds of profit.',
    ask: 'Why is economic profit usually less than accounting profit?',
    answer: 'It takes off the implicit costs as well as the explicit ones: here $37,000 more, so $35,000 becomes −$2,000.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.clear());
    S.eqs = null;
    await ctx.play(S.ledger.flash('acct'));
    await ctx.play(S.ledger.flash('econ'));
    if (!ctx.narrow) {
      const br = Poly([[0, 0], [0, 0], [0, 0], [0, 0]], { space: 'hud', stroke: K.muted, width: 2, z: 41 });
      br.addUpdater(() => {
        const a = S.ledger.rect('int'), b = S.ledger.rect('chef'), x = Math.min(a.x, b.x) - 12 * ctx.uiScale;
        br.pts = [[x + 6, a.y], [x, a.y], [x, b.y + b.h], [x + 6, b.y + b.h]];
      });
      S.bracket = br;
      await ctx.play(Create(br, { runTime: 0.6 }));
    }
    S.eqs = eqsOf(ctx);
    await cam(ctx, hud(ctx), 0.4);
    await ctx.play(S.eqs.add(`${gray('\\text{implicit costs: }')}${lav(fm(CALC.implicit(N.cafe.chef1)))}`, { id: 'ic' }).anim);
  });

  beat('loss-means', {
    learn: 'Below zero, economic profit is a loss: her time and equipment would earn more somewhere else. Money-wise, she\'d do better closing.',
    teach: 'Read what a negative economic profit says.',
    ask: 'What does a negative economic profit tell the owner?',
    answer: 'It is a loss: her time and equipment would earn more in their next best use, so money-wise she would do better closing.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.eqs.clear());
    S.eqs = null;
    if (S.bracket) { await ctx.play(FadeOut(S.bracket, { runTime: 0.4 })); S.bracket = null; }
    FIG.dim(S.skMobs, 1);
    await cam(ctx, hud(ctx), 0.4);
    if (S.sk) {
      for (const m of [...S.other.arrow, ...S.bank.arrow]) m.set({ stroke: K.text });
      S.loss = sk(FIG.tag(ctx, '−$2,000', [4.7, 5.2], K.muted, { size: ctx.narrow ? 17 : 22 }));
      await ctx.play(AnimGroup([FadeIn(S.loss, { runTime: 0.5 }), Indicate(S.other.arrow, { scale: 1.1, runTime: 0.8 }), Indicate(S.bank.arrow, { scale: 1.1, runTime: 0.8 })]));
    }
    await ctx.play(S.ledger.flash('econ'));
  });

  // ================================================================== a lower chef salary
  const CASE2 = [{ id: 'p2', text: '$2,000' }, { id: 'm2', text: '−$2,000' }, { id: 'p6', text: '$6,000' }];
  const CASE2_SAY = {
    p2: 'Right: $35,000 − $3,000 − $30,000 = $2,000. She gives up less, so her economic profit rises.',
    m2: 'The chef pay she gives up fell by $4,000, so economic profit rises by $4,000: from −$2,000 to $2,000.',
    p6: 'It rises by $4,000 from −$2,000, not from $2,000: $35,000 − $3,000 − $30,000 = $2,000.',
  };
  beat('case2-guess', {
    learn: 'Suppose chef jobs start paying less: $30,000 a year. Nothing else changes. Now what is the restaurant\'s economic profit?',
    teach: 'Tap one of the three boxes below.',
    ask: 'If the owner could earn only $30,000 as a chef, what is her economic profit?',
    answer: '$2,000: her implicit costs fall to $33,000, so $35,000 − $33,000 = $2,000.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    if (S.loss) { await ctx.play(FadeOut(S.loss, { runTime: 0.4 })); S.loss = null; }
    S.chef = N.cafe.chef2; S.econShown = false;
    refresh(ctx);
    const w = (S.optW = options(ctx, CASE2, { layout: 'row' }));
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'p2' });
    say(ctx, CASE2_SAY[g] || CASE2_SAY.p2, 'Economic profit is $2,000.');
    await ctx.play(w.reveal('p2'));
    S.econShown = true;
    refresh(ctx);
    await ctx.play(S.ledger.flash('econ'));
  });

  beat('case-sweep', {
    learn: 'Watch the chef pay fall from $34,000 to $30,000. Economic profit climbs from −$2,000, through zero at $32,000, to $2,000.',
    teach: 'Watch economic profit change sign.',
    ask: 'How does economic profit change as the chef pay falls?',
    answer: 'It climbs as the pay falls: −$2,000 at $34,000, $0 at $32,000 (a normal profit) and $2,000 at $30,000, when staying open is best.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.optW.hide());
    S.optW = null;
    S.chef = N.cafe.chef1; S.econShown = true; S.tag = 'else';
    const open = openRow('tag');
    refresh(ctx);
    await cam(ctx, hud(ctx), 0.4);
    await ctx.play(open);
    const mark = (t) => new E.Anim({ runTime: 0.01 }, { finish: () => { S.tag = t; } });
    await ctx.play(Succession([FIG.tweenValue(S, 'chef', N.cafe.chefZero, { runTime: 1.4 }), mark('normal'), Wait(ctx.rebuilding ? 0.01 : 1),
      FIG.tweenValue(S, 'chef', N.cafe.chef2, { runTime: 1.4 }), mark('stay')]));
    S.chef = N.cafe.chef2; S.tag = 'stay';
    refresh(ctx);
  });

  // ================================================================== zero economic profit
  const NORMAL = [{ id: 'stay', text: 'Keep it open: nothing pays more' }, { id: 'close', text: 'Close it: it earns no profit' }, { id: 'depends', text: 'Only if its accounting profit is $0' }];
  const NORMAL_SAY = {
    stay: 'Right: $0 means her time and equipment earn exactly what they\'d earn anywhere else. Nothing else would do better.',
    close: 'Zero economic profit isn\'t zero money: she still clears $35,000. It just matches her best other choice, so she can stay.',
    depends: 'Her accounting profit is $35,000 here. What decides it is economic profit: at $0, no other use pays more.',
  };
  beat('normal-guess', {
    learn: 'At $32,000 of chef pay, economic profit is exactly $0. Should the owner keep the restaurant open?',
    teach: 'Tap one of the three boxes below.',
    ask: 'Is zero economic profit a reason to close?',
    answer: 'No: it means the resources earn exactly what they would in their next best use, so staying is as good as anything else.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    S.chef = N.cafe.chefZero; S.econShown = true; S.tag = 'normal';
    refresh(ctx);
    const w = (S.optW = options(ctx, NORMAL));
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'stay' });
    say(ctx, NORMAL_SAY[g] || NORMAL_SAY.stay, 'At zero, staying is as good as any other use.');
    await ctx.play(w.reveal('stay'));
  });

  beat('normal-name', {
    learn: 'An economic profit of zero is called a normal profit. It\'s just enough to keep the owner doing what she\'s doing.',
    teach: 'Read the card: normal profit.',
    ask: 'What is a normal profit?',
    answer: 'An economic profit of zero: just enough to keep the owner doing what she is doing, because no other use of her resources pays more.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.optW.hide());
    S.optW = null;
    S.ledger.set('tag', { color: K.text });
    S.card = cardOf(ctx, { name: 'normal profit', text: 'An economic profit of zero. The firm\'s resources earn exactly what they would in their next best use, so it has no reason to move them.' });
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(AnimGroup([S.card.show(), S.ledger.flash('tag')]));
  });

  beat('signals', {
    learn: 'So economic profit is a signal. Above zero: this is the best use. Zero: as good as any. Below zero: something else pays more.',
    teach: 'Read the three signals.',
    ask: 'What does the sign of economic profit tell an owner?',
    answer: 'Above zero: the current use is the best one. Zero (a normal profit): as good as the next best use. Below zero: another use would pay more.',
  }, async (ctx) => {
    paint(ctx);
    ctx.say();
    await ctx.play(S.card.hide());
    S.card = cardOf(ctx, { name: 'What economic profit says', text: 'Above zero: this is the best use of the firm\'s resources. Zero, a normal profit: as good as the next best use. Below zero: another use would pay more.' });
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(S.card.show());
  });

  // ================================================================== your turn: the T-shirt seller
  const YT = [{ id: 'c', text: 'Accounting $500, economic $484' }, { id: 'e', text: 'Accounting $500, economic $500' }, { id: 'a', text: 'Accounting $1,000, economic $500' }, { id: 'd', text: 'Accounting $484, economic $500' }];
  const YT_SAY = {
    c: 'Right: $1,000 − $500 = $500 accounting profit. Two hours at $8 is $16 given up, so economic profit is $484.',
    e: 'Close, but something you give up is missing. Next beat: why $500 is the tempting answer.',
    a: '$1,000 is the revenue. The shirts cost $500 to make, so accounting profit is $500, and economic profit $484.',
    d: 'Swapped: accounting profit counts only money paid out, $500. The $16 of time comes off economic profit: $484.',
  };
  beat('your-turn', {
    learn: 'Your turn. At a 2-hour game you sell 100 T-shirts at $10; each costs $5 to make. Your other job pays $8 an hour. Your two profits?',
    teach: 'Tap one of the four boxes below.',
    ask: 'What are the shirt seller\'s accounting and economic profits for one game?',
    answer: 'Accounting $500 ($1,000 revenue − $500 of shirts); economic $484 (also minus 2 hours × $8 = $16 of pay given up).',
  }, async (ctx) => {
    paint(ctx);
    await wipe(ctx, 0.6);
    ctx.say();
    S.sk = true; S.skMobs = [];
    S.shirt = FIG.shirtTable(ctx);
    sk(S.shirt.mobs);
    const w = (S.optW = options(ctx, YT, { markWrong: true }));
    camNow(ctx, hud(ctx));
    await ctx.play(Succession([FIG.drawOn([...S.shirt.table, ...S.shirt.stack], { lag: 0.08, runTime: 0.5 }), FIG.fadeIn(Object.values(S.shirt.tags).slice(0, 2), { runTime: 0.4 }),
      FIG.drawOn(S.shirt.clock, { runTime: 0.5 }), FIG.fadeIn([S.shirt.tags.hours, S.shirt.tags.job], { runTime: 0.4 })]));
    await ctx.play(w.show());
    const g = await ctx.ask(w, { default: 'c' });
    say(ctx, YT_SAY[g] || YT_SAY.c, 'Accounting $500, economic $484.');
    await ctx.play(w.reveal('c'));
  });

  beat('your-turn-why', {
    learn: '$500 is tempting because you pay nothing for your time. But those 2 hours could earn $16 at your job, so the game costs you $16 more.',
    teach: 'Watch the $16 come off the profit.',
    ask: 'Why is $500 the tempting answer, and what does it leave out?',
    answer: 'You pay nothing for your own time, so no bill shows it. But two hours at $8 is $16 you could have earned, so economic profit is $500 − $16 = $484.',
  }, async (ctx) => {
    paint(ctx, [tl('\\char36 16', 'tex')]);
    ctx.say();
    await ctx.play(S.optW.hide());
    S.optW = null;
    S.eqs = eqsOf(ctx);
    await cam(ctx, hud(ctx), 0.5);
    await ctx.play(S.eqs.add(`${fm(CALC.shirtAcct())} - ${lav(fm(0))} = ${fm(CALC.shirtAcct())}`, { id: 't' }).anim);
    await ctx.play(S.eqs.note(`2 \\times ${fm(N.shirts.wage)} = ${lav(fm(CALC.shirtTime()))}`, { id: 'tn', near: 't' }).anim);
    await ctx.play(S.eqs.replace('t', `${fm(CALC.shirtAcct())} - ${lav(fm(CALC.shirtTime()))} = ${fm(CALC.shirtEcon())}`, { extra: ['tn'], runTime: 1.3 }));
  });

  // ================================================================== back to college
  const RESOLVE_SAY = {
    all: 'You picked $54,500: right. The $19,500 of bills is explicit cost; the $35,000 of pay you give up is implicit. Together: $54,500.',
    bills: 'You picked $19,500, the bills alone. Add the $35,000 of pay you give up, an implicit cost, and the year costs $54,500.',
    pay: 'You picked $35,000, the pay alone. Add the $19,500 of bills, the explicit cost, and the year costs $54,500.',
  };
  beat('resolve', {
    learn: 'Back to college. The bills are $19,500 of explicit cost; the $35,000 of pay you give up is implicit. The year costs $54,500.',
    teach: 'Compare your guess with the blue answer.',
    ask: 'What does a year of college really cost?',
    answer: '$54,500: $19,500 of explicit cost (the bills) plus $35,000 of implicit cost (the pay given up).',
  }, async (ctx) => {
    paint(ctx, [te('explicit', 'text'), tl('implicit', 'text'), tt('\\char36 54{,}500', 'tex')]);
    await wipe(ctx, 0.6);
    ctx.say();
    S.sk = true; S.skMobs = [];
    S.cr = FIG.crossroads(ctx);
    sk(S.cr.mobs);
    S.jobTag = sk(FIG.jobTag(ctx));
    S.bills = sk(FIG.billTags(ctx));
    S.eqs = eqsOf(ctx, { offset: { top: 0 } });
    const w = (S.optW = options(ctx, HOOK));
    w.setDraft(S.hook); w.lock();
    camNow(ctx, hud(ctx));
    await ctx.play(AnimGroup([FIG.drawOn(S.cr.road), FIG.drawOn([...S.cr.college, ...S.cr.job]), FIG.fadeIn([...S.cr.names, S.jobTag, ...S.bills], { runTime: 0.6 })]));
    await ctx.play(S.eqs.add(`${peri('\\text{explicit}')} + ${lav('\\text{implicit}')} = ${teal('\\mathrm{TC}')}`, { id: 'r' }).anim);
    await ctx.play(S.eqs.replace('r', `${peri(fm(CALC.collegeExplicit()))} + ${lav(fm(N.college.salary))} = ${teal(fm(CALC.collegeTotal()))}`, { runTime: 1.3 }));
    await ctx.play(w.show());
    await ctx.wait(ctx.rebuilding ? 0 : 1.2);
    say(ctx, RESOLVE_SAY[S.hook] || RESOLVE_SAY.all, 'The year costs $54,500.');
    await ctx.play(w.reveal('all'));
  });

  beat('resolve-why', {
    learn: 'The cost nobody bills you for is the biggest part. Leave it out and college looks far cheaper than it is.',
    teach: 'Compare the hidden cost with the bills.',
    ask: 'Why does leaving out the implicit cost mislead?',
    answer: 'The $35,000 of pay given up is larger than all $19,500 of bills, so counting only the bills makes college look far cheaper than it is.',
  }, async (ctx) => {
    paint(ctx, [tl('implicit', 'text')]);
    ctx.say();
    await ctx.play(S.optW.hide());
    S.optW = null;
    await cam(ctx, hud(ctx), 0.4);
    S.more = sk(FIG.moreNote(ctx));
    await ctx.play(AnimGroup([Transform(S.jobTag, { scale: 1.35 }, { runTime: 0.9 }), FIG.fadeIn(S.more, { runTime: 0.6 }), ...S.bills.map((b) => Indicate(b, { scale: 1.1, runTime: 0.8 }))]));
  });

  // ================================================================== takeaway and teaser
  const KEEP = [
    'Explicit costs are paid in money; implicit costs are paid by giving something up. Both are real.',
    'Accounting profit = revenue − explicit costs − depreciation.',
    'Economic profit = accounting profit − implicit costs. It\'s what economists mean by profit.',
    'Zero economic profit is a normal profit: no other use of your resources would pay more.',
  ];
  beat('takeaway', {
    learn: 'Four things to keep from this lesson.',
    teach: 'Read the four points to keep.',
    ask: 'What are the four things to keep from this lesson?',
    answer: 'Explicit costs are paid in money and implicit costs by giving something up; accounting profit is revenue minus explicit costs and depreciation; economic profit also takes off implicit costs; zero economic profit is a normal profit.',
  }, async (ctx) => {
    paint(ctx, [te('Explicit costs', 'text'), te('explicit costs', 'text'), tl('implicit costs', 'text')]);
    await wipe(ctx, 0.8);
    ctx.say();
    S.keep = CH8.list(ctx.scene, KEEP, { numbered: true, size: ctx.narrow ? 16 : 19, width: ctx.narrow ? undefined : 680 });
    await ctx.play(S.keep.show({ lag: 0.6 }));
  });

  beat('teaser', {
    learn: 'Next: a tomato farm can sell every bushel for $18. How many bushels should it grow to earn the most profit?',
    teach: 'Next: Profit Maximization',
    ask: 'What question does the next lesson answer?',
    answer: 'A tomato farm can sell every bushel for $18: how many bushels should it grow to earn the most profit? The next lesson finds the best quantity.',
  }, async (ctx) => {
    paint(ctx, [tp('\\char36 18', 'tex')]);
    await wipe(ctx, 0.8);
    ctx.say();
    S.sk = true; S.skMobs = [];
    S.tom = FIG.tomato(ctx);
    sk(S.tom.mobs);
    camNow(ctx, {});
    await ctx.play(Succession([FIG.drawOn([...S.tom.rows, ...S.tom.plants], { lag: 0.05, runTime: 0.5 }), FIG.drawOn(S.tom.basket, { runTime: 0.6 }), FIG.fadeIn([S.tom.price, S.tom.q], { runTime: 0.5, shift: [0, 14] })]));
  });

  root.LESSON = { title: 'Defining Profit', beats, tint: [] };
})(window);
