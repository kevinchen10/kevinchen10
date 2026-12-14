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

  const played = async (ctx, f) => { ctx.frameNow(f.region); for (const s of f.steps) await ctx.play(s()); window.__t = f.objs; };
  beat('family', async (ctx) => { ctx.say('The salsa maker.', 'Look.'); await played(ctx, FIG.family(ctx.scene)); });
  beat('single', async (ctx) => { ctx.say('The measured curves.', 'Look.'); await played(ctx, FIG.single(ctx.scene)); });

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
