// One beat per MICRO figure, with the numbers the Unit 3 lessons use. The browser tests jump to a beat with player.goTo(i) and drive
// it with real input. Objects are left on window.__t for the tests to inspect. The last beat is an empty stage for replay tests.
// Every figure is built by a FIG function that returns { objs, region, steps: [() => Anim, ...] }; the beats play the steps in order,
// and the tests build the same figure on the scratch stage twice (played, then finish()ed unplayed) to compare the pictures.
(function () {
  const beats = [];
  const beat = (id, run) => beats.push({ id, guide: { learn: id, teach: id }, async run(ctx) { ctx.scene.clear(); return run(ctx); } });
  const C = MICRO.COLORS;
  window.__ev = [];
  const FIG = window.__FIG = {};
  const salsa = () => MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10], tc: [108, 120, 156, 216, 300, 408, 540, 696, 876, 1080, 1308] });
  const realistic = () => MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], fc: 256, vc: (q) => q ** 3 - 12 * q ** 2 + 63 * q, mc: (q) => 3 * q ** 2 - 24 * q + 63 });
  window.__salsa = salsa; window.__realistic = realistic;

  // the small salsa maker: the five cost curves, M at the lowest ATC, on two panels
  FIG.family = (scene) => {
    const S = salsa();
    const P = MICRO.panels(scene, {
      totals: { q: [0, 10], c: [0, 1400], cTicks: { every: 200, label: 1 }, qTicks: { every: 1, label: 1 }, qTitle: 'Quantity of salsa (cases)', cTitle: 'Total cost ($)' },
      units: { q: [0, 10], c: [0, 150], cTicks: { every: 30, label: 1 }, qTicks: { every: 1, label: 1 }, qTitle: 'Quantity of salsa (cases)', cTitle: 'Cost per case ($)' },
    });
    const mc = P.units.curve('mc', { schedule: S }), atc = P.units.curve('atc', { schedule: S }), avc = P.units.curve('avc', { schedule: S }), afc = P.units.curve('afc', { schedule: S });
    const tc = P.totals.curve('tc', { schedule: S }), vc = P.totals.curve('vc', { schedule: S }), fc = P.totals.curve('fc', { schedule: S });
    const M = P.units.point('M', [3, 72], { name: 'M' });
    P.units.spot('m', [3, 72]); P.units.spot('q4', [4, 75]); P.units.spot('q9', [9, 120]);
    return { objs: { S, P, mc, atc, avc, afc, tc, vc, fc, M }, region: P.region(0.4),
      steps: [() => P.show(), () => mc.show(), () => atc.show(), () => avc.show(), () => afc.show(), () => tc.show(), () => vc.show(), () => fc.show(), () => M.show()] };
  };

  // the measured "realistic" curves on one axes, with every drawing piece
  FIG.single = (scene) => {
    const S = realistic();
    const ax = MICRO.axes(scene, { id: 'real', box: [0, 0, 10, 6], q: [0, 11], c: [0, 120], qTicks: { every: 1, label: 1 }, cTicks: { every: 20, label: 1 }, qTitle: 'Quantity (units)', cTitle: 'Cost per unit ($)' });
    const mc = ax.curve('mc', { schedule: S }), avc = ax.curve('avc', { schedule: S }), atc = ax.curve('atc', { schedule: S });
    const dots = ax.dots([[4, 15], [6, 27], [8, 63]], { names: ['A', 'B', 'C'] });
    const M = ax.point('M', [6, 27], { name: 'M', color: C.mc });
    const legs = ax.legs([6, 27], [8, 63], { run: { color: C.mc, label: '2' }, rise: { color: C.mc, label: '+\\$36' } });
    const vl = ax.vline(8, { label: 'Q', to: atc }), hl = ax.hline(27, { to: 6 });
    const br = ax.brace(10, () => avc.at(10), () => atc.at(10), { label: '\\mathrm{AFC}', color: C.afc });
    const mk = ax.marker(2, 60, 'up', { color: C.mp });
    ax.spot('a', [4, 15]); ax.spot('b', [6, 27]); ax.spot('c', [8, 63]);
    return { objs: { S, ax, mc, avc, atc, dots, M, legs, vl, hl, br, mk }, region: ax.region(0.4),
      steps: [() => ax.show(), () => mc.show(), () => avc.show(), () => atc.show(), () => dots.show(), () => M.show(), () => legs.show(), () => vl.show(), () => hl.show(), () => br.show(), () => mk.show()] };
  };


  // an instant step: state set by finish(), so replay and play agree
  const now = (scene, fn) => { const a = new E.Anim({ runTime: 0.01 }, { finish: fn }); a.scene = scene; return a; };

  // the salsa table with a total-cost graph beside it: the marginal column, a filled column, drops, a scrolled window
  FIG.table = (scene) => {
    const S = salsa();
    const ax = MICRO.axes(scene, { id: 'tx', box: [0, 0, 10, 6], q: [0, 10], c: [0, 1400], qTicks: { every: 1, label: 1 }, cTicks: { every: 200, label: 1 }, qTitle: 'Quantity (cases)', cTitle: 'Total cost ($)' });
    const rows = S.rows.map((r, i) => ({ id: 'r' + r.q, cells: { q: r.q, tc: r.tc, atc: i === 0 ? '\\text{n/a}' : null } }));
    const T = MICRO.table(scene, { id: 'tbl', window: 4, pager: true,
      cols: [{ id: 'q', head: '\\mathrm{Q}', fmt: 'int' }, { id: 'tc', head: '\\mathrm{TC}', color: MICRO.COLORS.tc }, { id: 'atc', head: '\\mathrm{ATC}', color: MICRO.COLORS.atc, fmt: 'cents', values: S.rows.map((r) => (r.q ? r.atc : null)) }],
      marginal: [{ id: 'mc', of: 'tc', head: '\\mathrm{MC}', color: MICRO.COLORS.mc }], rows });
    return { objs: { S, ax, T }, region: [-3, -2, 13, 8],
      steps: [() => ax.show(), () => T.show(), () => T.arrows('mc').show(), () => T.scrollTo('r5'), () => now(scene, () => T.highlight('r4')), () => T.fillCol('atc'), () => T.drop('r4', ax, { q: 'q', c: 'tc' }), () => T.dropArrow('mc', 2, ax), () => now(scene, () => T.mark('r3', 'tc'))] };
  };


  // the quantity cursor on the realistic curves: snap 0.25, marks, a readout, a chip, a gap brace and a trend arrow
  const cursorFig = (scene, guess) => {
    const S = realistic();
    const ax = MICRO.axes(scene, { id: 'cx', box: [0, 0, 10, 6], q: [0, 11], c: [0, 120], qTicks: { every: 1, label: 1 }, cTicks: { every: 20, label: 1 }, qTitle: 'Quantity (units)', cTitle: 'Cost per unit ($)' });
    const mc = ax.curve('mc', { schedule: S }), avc = ax.curve('avc', { schedule: S }), atc = ax.curve('atc', { schedule: S });
    const cur = MICRO.cursor(ax, { id: 'q', q: 2, snap: 0.25, schedule: S, guess, marks: ['mc', 'avc', 'atc'],
      readout: [{ id: 'q', tex: '\\mathrm{Q}', value: (q) => q, fmt: 'num' }, { id: 'avc' }, { id: 'mc' }], compare: ['mc', 'atc'], gap: guess ? null : ['atc', 'avc', { label: '\\mathrm{AFC}' }], trend: guess ? null : 'mc' });
    ax.spot('p6', [6, 27]);
    return { objs: { S, ax, mc, avc, atc, cur }, region: ax.region(0.4), inset: () => cur.inset(),
      steps: [() => ax.show(), () => mc.show(), () => avc.show(), () => atc.show(), () => cur.show(), () => cur.toQ(4, { runTime: 0.5 })] };
  };
  FIG.cursor = (scene) => cursorFig(scene, false);


  // the tomato farm (a table schedule) with a draggable price line, its marks and the profit rectangle
  const tomato = () => MICRO.costs({ q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [14, 30, 36, 44, 56, 72, 92, 116] });
  window.__tomato = tomato;
  FIG.price = (scene) => {
    const S = tomato();
    const ax = MICRO.axes(scene, { id: 'px', box: [0, 0, 10, 6], q: [0, 8], c: [0, 30], qTicks: { every: 1, label: 1 }, cTicks: { every: 5, label: 1 }, qTitle: 'Bushels', cTitle: 'Price and cost ($)' });
    const mc = ax.curve('mc', { schedule: S }), avc = ax.curve('avc', { schedule: S }), atc = ax.curve('atc', { schedule: S });
    const pl = MICRO.priceLine(ax, { p: 18, drag: true, snap: 0.5, schedule: S, range: [0, 28] });
    const opt = ax.dots([pl.optimum()], { color: MICRO.COLORS.p });
    const pr = MICRO.profitRect(ax, { p: () => pl.p(), q: () => pl.optimumQ(), atc: (q) => S.at('atc', q) });
    ax.spot('opt', pl.optimum());
    return { objs: { S, ax, mc, avc, atc, pl, opt, pr }, region: ax.region(0.5),
      steps: [() => ax.show(), () => mc.show(), () => avc.show(), () => atc.show(), () => pl.show(), () => opt.show(), () => pl.mark('shutDown'), () => pl.mark('breakEven'), () => pr.show()] };
  };

  // the market beside the firm: straight demand and supply, the industry supply from 100 firms, one price line across both panels
  FIG.market = (scene) => {
    const S = tomato();
    const FM = MICRO.firmMarket(scene, { market: { q: [0, 800], c: [0, 30], qTicks: { every: 200, label: 1 }, cTicks: { every: 5, label: 1 }, qTitle: 'Bushels (thousands)', cTitle: 'Price ($)' }, firm: { q: [0, 8], qTicks: { every: 1, label: 1 }, qTitle: 'Bushels' } });
    const ind = MICRO.industrySupply(S, 100), dem = MICRO.line([[0, 28], [800, 4]]);
    const sup = FM.market.curve({ param: ind.param, t: ind.t }, { color: MICRO.COLORS.mc, label: 'S' });
    const d = FM.market.curve((q) => dem.at(q), { from: 0, to: 800, color: MICRO.COLORS.d, label: 'D' });
    const mc = FM.firm.curve('mc', { schedule: S }), atc = FM.firm.curve('atc', { schedule: S });
    const pl = FM.priceLine({ p: 18, drag: true, schedule: S, range: [0, 28] });
    const shifted = { param: (t) => { const a = ind.param(t); return [a[0] + 150, a[1]]; }, t: ind.t.slice() };
    return { objs: { S, FM, ind, dem, sup, d, mc, atc, pl, shifted }, region: FM.region(0.4),
      steps: [() => FM.show(), () => d.show(), () => sup.show(), () => mc.show(), () => atc.show(), () => pl.show()] };
  };

  // the later kit pieces on the tomato farm: a price line with a vline and a brace that follow it, the fixed-cost band, a live curve
  // that reads a variable, a cursor with a text chip, and a curve that is renamed as it morphs
  window.__live = { k: 1 };
  FIG.extras = (scene) => {
    const S = tomato();
    const ax = MICRO.axes(scene, { id: 'xx', box: [0, 0, 10, 6], q: [0, 8], c: [0, 30], qTicks: { every: 1, label: 1 }, cTicks: { every: 5, label: 1 }, qTitle: 'Bushels', cTitle: 'Price and cost ($)' });
    const mc = ax.curve('mc', { schedule: S }), avc = ax.curve('avc', { schedule: S }), atc = ax.curve('atc', { schedule: S });
    const pl = MICRO.priceLine(ax, { p: 18, drag: true, snap: 0.5, schedule: S, range: [0, 28] });
    const vl = ax.vline(() => pl.optimumQ(), { label: (q) => (Number.isFinite(q) ? `\\mathrm{Q}=${MICRO.fmt(q, { kind: 'num' })}` : ''), to: mc });
    const br = ax.brace(() => (Number.isFinite(pl.optimumQ()) ? pl.optimumQ() : 0), () => S.at('atc', Math.max(1, pl.optimumQ() || 1)), () => pl.p(), { label: (q, lo, hi) => MICRO.fmtTex(hi - lo, { kind: 'cents' }), color: MICRO.COLORS.p });
    const bd = MICRO.band(ax, { q: () => pl.optimumQ(), low: (q) => S.at('avc', q), high: (q) => S.at('atc', q), label: '\\mathrm{FC}', value: true });
    const live = ax.curve((q) => window.__live.k * q, { live: true, from: 0, to: () => 4 + window.__live.k, color: '#FFFFFF', label: false });
    const cur = MICRO.cursor(ax, { id: 'c', q: 2, snap: 0.5, range: [0, 7], schedule: S, marks: ['mc'], chip: (q) => (q < 4 ? q + ' bushels: add more' : q + ' bushels: stop') });
    const dem = ax.curve((q) => 28 - 3 * q, { from: 0, to: 8, color: MICRO.COLORS.d, label: '\\mathrm{D}_1' });
    return { objs: { S, ax, mc, avc, atc, pl, vl, br, bd, live, cur, dem }, region: ax.region(0.5), inset: () => cur.inset(),
      steps: [() => ax.show(), () => mc.show(), () => avc.show(), () => atc.show(), () => pl.show(), () => vl.show(), () => br.show(), () => bd.show(), () => live.show(), () => cur.show(), () => dem.show(), () => dem.morphTo((q) => 34 - 3 * q, { label: '\\mathrm{D}_2' })] };
  };

  const played = async (ctx, f) => { ctx.frameNow(f.region, f.inset ? { insets: f.inset() } : undefined); for (const s of f.steps) await ctx.play(s()); window.__t = f.objs; };
  beat('family', async (ctx) => { ctx.say('The salsa maker.', 'Look.'); await played(ctx, FIG.family(ctx.scene)); });
  beat('single', async (ctx) => { ctx.say('The measured curves.', 'Look.'); await played(ctx, FIG.single(ctx.scene)); });

  beat('cursor', async (ctx) => { ctx.say('The cursor.', 'Drag it.'); await played(ctx, FIG.cursor(ctx.scene)); });
  beat('price', async (ctx) => { ctx.say('The price line.', 'Drag it.'); await played(ctx, FIG.price(ctx.scene)); });
  beat('market', async (ctx) => { ctx.say('The market.', 'Look.'); await played(ctx, FIG.market(ctx.scene)); });
  beat('table', async (ctx) => { ctx.say('The table.', 'Look.'); await played(ctx, FIG.table(ctx.scene)); });

  beat('guess', async (ctx) => {
    ctx.say('Guess.', 'Guess where it is.');
    const f = cursorFig(ctx.scene, true);
    ctx.frameNow(f.region, { insets: f.inset() });
    for (const st of f.steps.slice(0, 4)) await ctx.play(st());
    await ctx.play(f.objs.cur.show());
    window.__t = f.objs;
    const v = await ctx.ask(f.objs.cur);
    window.__ev.push(['ask', v]);
    await ctx.play(f.objs.cur.reveal(window.__truth ?? 6, { tol: 0.5, label: 'Q' }));
  });

  // an empty stage for the instant-replay and number tests
  beat('scratch', async (ctx) => { ctx.say('Scratch.', 'Scratch.'); ctx.frameNow([-6, -4, 6, 4]); });

  // build a figure on the scratch stage twice and return both pictures: played through time, then finish()ed without playing
  window.__replay = async (name) => {
    const out = [];
    for (const mode of ['played', 'finished']) {
      scene.clear();
      const f = FIG[name](scene);
      scene.frameNow(f.region);
      for (const s of f.steps) {
        const a = s();
        if (mode === 'played') { scene.instant = false; const was = scene.timeScale; scene.timeScale = 0.01; await scene.play(a); scene.timeScale = was; } else a.finish();
      }
      scene.render();
      out.push(window.__snap());
    }
    return out;
  };

  window.LESSON = { title: 'Micro Kit Fixture', beats };
})();
