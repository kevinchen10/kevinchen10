// Drawings of "Firm Costs" (window.FIG): the lesson's colors, its axes (all through MICRO.axes, so no cost curve is hand-drawn) and
// the small sketches of its scenes: a wheat farm, a salsa kitchen, a kitchen's tasks, a row of grades and a roadside pie stand.
// The sketches are line art of ours: outlines and short tags, no faces. World units, y up; every sketch sits in the box (0, 0)-(10, 6).
(function (root) {
  const { Label, Text, Create, FadeIn, FadeOut, LaggedStart, AnimGroup, Shift, Arc, Line, Poly } = E;
  const C = MICRO.COLORS;
  const K = {
    text: '#FFFFFF', muted: C.axis, guess: C.guess, truth: C.truth,
    mc: C.mc, tc: C.tc, atc: C.atc, vc: C.vc, avc: C.avc, fc: C.fc, afc: C.afc,
  };
  const FIG = { K, N: root.NUM };

  // ------------------------------------------------------------------ the figure boxes (world), the same on every screen
  FIG.BOX = [[0, 0], [10, 6]];

  // ------------------------------------------------------------------ axes of the lesson (data windows from the plan)
  const qT = (every) => ({ every, label: 1 });
  FIG.wheatTC = (scene) => MICRO.axes(scene, { id: 'wheat', q: [0, 100], c: [0, 2000], qTicks: qT(20), cTicks: qT(400), qTitle: 'Quantity of wheat (bushels)', cTitle: 'Total cost ($)' });
  FIG.wheatPer = (scene) => MICRO.axes(scene, { id: 'wheatper', q: [0, 100], c: [0, 45], qTicks: qT(20), cTicks: { every: 5, label: 2 }, qTitle: 'Quantity of wheat (bushels)', cTitle: 'Cost per bushel ($)' });
  FIG.salsaTotalsOpts = { id: 'totals', q: [0, 10], c: [0, 1400], qTicks: qT(1), cTicks: qT(200), qTitle: 'Quantity of salsa (cases)', cTitle: 'Total cost ($)' };
  FIG.salsaUnitsOpts = { id: 'units', q: [0, 10], c: [0, 250], qTicks: qT(1), cTicks: qT(50), qTitle: 'Quantity of salsa (cases)', cTitle: 'Cost per case ($)' };
  FIG.salsaTotals = (scene) => MICRO.axes(scene, Object.assign({ box: [0, 0, 10, 6] }, FIG.salsaTotalsOpts));
  FIG.salsaUnits = (scene) => MICRO.axes(scene, Object.assign({ box: [0, 0, 10, 6] }, FIG.salsaUnitsOpts));
  // where the "AVC = VC / Q" tag sits on the cost-per-case axes (pinned by a test): clear of the "MC will be back" note, near Q = 4
  FIG.TAG_AT = { afc: { narrow: [6.4, 166] }, avc: { narrow: [6.4, 166], laptop: [5.2, 150] } };
  FIG.real = (scene) => MICRO.axes(scene, { id: 'real', q: [0, 11], c: [0, 160], qTicks: qT(1), cTicks: { every: 20, label: 2 }, qTitle: 'Quantity', cTitle: 'Cost per unit ($)' });

  // ------------------------------------------------------------------ small drawing helpers
  const stroke = (o = {}) => Object.assign({ stroke: K.text, width: 2, z: 4 }, o);
  const tagText = (s, at, color, size = 16, o = {}) => Text(s, Object.assign({ at, size, color, z: 8 }, o));
  const fadeAll = (mobs, runTime = 0.5) => FadeOut(mobs.flat(Infinity).filter(Boolean), { runTime });
  FIG.fade = fadeAll;
  const fadeInAll = (mobs, runTime = 0.5) => FadeIn(mobs.flat(Infinity).filter(Boolean), { runTime });

  // a worker: a head, a body, arms and two legs, standing on (x, y), `s` world units tall
  const stick = (x, y, s = 1.4, o = {}) => [
    new Arc([x, y + 0.82 * s], 0.17 * s, 0, 360, stroke(o)),
    Line([x, y + 0.65 * s], [x, y + 0.28 * s], stroke(o)),
    Line([x - 0.3 * s, y + 0.5 * s], [x + 0.3 * s, y + 0.5 * s], stroke(o)),
    Poly([[x - 0.2 * s, y], [x, y + 0.28 * s], [x + 0.2 * s, y]], stroke(o)),
  ];
  // a stalk of wheat
  const stalk = (x, y, h = 0.9) => [
    Line([x, y], [x, y + h], stroke({ width: 2 })),
    Poly([[x - 0.14, y + h * 0.62], [x, y + h * 0.5], [x + 0.14, y + h * 0.62]], stroke({ width: 1.6 })),
    Poly([[x - 0.14, y + h * 0.82], [x, y + h * 0.7], [x + 0.14, y + h * 0.82]], stroke({ width: 1.6 })),
    Poly([[x - 0.12, y + h * 1.02], [x, y + h * 0.9], [x + 0.12, y + h * 1.02]], stroke({ width: 1.6 })),
  ];
  FIG.stick = stick;

  // ------------------------------------------------------------------ the wheat farm: a field, its land tag, workers at $200 each
  // parts: field, stalks (first 4 now, 8 more with `more()`), workers (up to 5, each with its tag), land tag
  const WX = [2.2, 3.7, 5.2, 6.7, 8.2];
  FIG.farm = (ctx) => {
    const narrow = ctx.narrow;
    const fy = narrow ? 3.3 : 2.8, ty = narrow ? 2.65 : 2.4, wy = narrow ? 3.6 : 3.1;
    const field = [Poly([[0.6, 0.3], [9.4, 0.3], [9.4, fy], [0.6, fy]], stroke({ closed: true, width: 2.2 })),
      tagText('10 acres', [narrow ? 7.6 : 8.1, ty], K.muted, narrow ? 16 : 16)];
    const land = tagText('land: $400', [narrow ? 3.0 : 2.0, ty], K.fc, narrow ? 16 : 18);
    const sx = [1.4, 2.4, 3.4, 4.4, 5.4, 6.4, 7.4, 8.4];
    const stalksA = sx.slice(0, 4).map((x, i) => stalk(x, 0.6 + (i % 2) * 0.35, 0.9));
    const stalksB = sx.slice(4).map((x, i) => stalk(x, 0.6 + (i % 2) * 0.35, 0.9));
    // on a phone five "$200" tags would run together: one "$200 each" tag over the workers, shown with the first
    const one = narrow ? tagText('workers: $200 each', [5.2, narrow ? 5.5 : 4.95], K.vc, 16) : null;
    const workers = WX.map((x, i) => ({ body: stick(x, wy, 1.5), tag: narrow ? (i === 0 ? one : null) : tagText('$200', [x, 4.95], K.vc, 18) }));
    const w = (i) => [workers[i].body, workers[i].tag];
    const F = { field, land, stalksA, stalksB, workers };
    F.show = () => AnimGroup([Create(field.filter((m) => m instanceof E.PathMob), { runTime: 0.9 }), FadeIn(field.filter((m) => m.isText), { runTime: 0.6 }), FadeIn(land, { runTime: 0.6 }), Create(stalksA.flat(), { runTime: 0.8 })]);
    F.worker = (i) => AnimGroup([Create(workers[i].body, { runTime: 0.6 })].concat(workers[i].tag ? [FadeIn(workers[i].tag, { runTime: 0.6 })] : []));
    F.workersIn = (from, to) => { const a = []; for (let i = from; i < to; i++) a.push(F.worker(i)); return E.Succession(a, { lagRatio: 1 }); };
    F.more = () => Create(stalksB.flat(), { runTime: 0.8 });
    F.flashLand = () => E.Indicate(land, { runTime: 0.8 });
    Object.defineProperty(F, 'mobs', { get: () => [field, land, stalksA, stalksB, workers.map((x) => [x.body, x.tag])].flat(Infinity).filter(Boolean) });
    // the pieces already drawn when a beat starts from the end of an earlier one (instant): the same mobs, added at once
    F.region = () => [0.2, 0, 9.8, narrow ? 5.9 : 5.3];
    return F;
  };

  // ------------------------------------------------------------------ the salsa kitchen: a counter, rented equipment, a stack of cases
  FIG.kitchen = (ctx) => {
    const narrow = ctx.narrow;
    const counter = [Line([0.8, 1.7], [9.2, 1.7], stroke({ width: 2.4 })), Line([1.2, 1.7], [1.2, 0.3], stroke()), Line([8.8, 1.7], [8.8, 0.3], stroke())];
    const equip = [Poly([[1.8, 1.7], [4.2, 1.7], [4.2, 3.9], [1.8, 3.9]], stroke({ closed: true, width: 2.2 })),
      new Arc([3.0, 2.9], 0.5, 0, 360, stroke({ width: 1.8 })), Line([3.0, 2.9], [3.3, 3.2], stroke({ width: 1.8 }))];
    const cases = [0, 1, 2].map((i) => Poly([[6.2, 1.7 + i * 0.62], [7.8, 1.7 + i * 0.62], [7.8, 2.3 + i * 0.62], [6.2, 2.3 + i * 0.62]], stroke({ closed: true, width: 2 })));
    const tag = tagText('equipment: $108 a day', [3.0, 4.55], K.fc, narrow ? 14 : 18);
    const cap = tagText('cases of salsa', [7.0, 4.0], K.muted, narrow ? 13 : 15);
    const K2 = { counter, equip, cases, tag, cap };
    K2.show = () => LaggedStart([Create(counter, { runTime: 0.7 }), Create(equip, { runTime: 0.8 }), Create(cases, { runTime: 0.7 }), AnimGroup([FadeIn(tag, { runTime: 0.6 }), FadeIn(cap, { runTime: 0.6 })])], { lagRatio: 0.5 });
    Object.defineProperty(K2, 'mobs', { get: () => [counter, equip, cases, tag, cap].flat(Infinity) });
    K2.region = () => [0.4, 0, 9.6, 5];
    return K2;
  };

  // ------------------------------------------------------------------ specialization: five tasks tied to one worker, then shared
  const TASKS = ['choose', 'chop', 'mix', 'bottle', 'pack'];
  FIG.tasks = (ctx) => {
    // on a phone the chips are bigger and sit in two rows (three over two), then stack two high over the workers they go to
    const narrow = ctx.narrow, w = narrow ? 3.0 : 1.6, h = narrow ? 0.72 : 0.62, size = 16;
    const startAt = narrow ? [[1.7, 5.75], [5.0, 5.75], [8.3, 5.75], [3.35, 4.5], [6.65, 4.5]] : [1.2, 3.1, 5.0, 6.9, 8.8].map((x) => [x, 4.7]);
    const chips = TASKS.map((name, i) => {
      const box = Poly([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]], stroke({ closed: true, width: 1.8, fill: narrow ? '#000000' : 'none' }));
      const lab = Text(name, { at: [0, 0], size, color: K.text, z: 8 });
      return { name, box, lab, at: startAt[i] };
    });
    const place = (c, p) => { c.at = p.slice(); c.box.offset = [0, 0]; c.box.pts = [[p[0] - w / 2, p[1] - h / 2], [p[0] + w / 2, p[1] - h / 2], [p[0] + w / 2, p[1] + h / 2], [p[0] - w / 2, p[1] + h / 2]]; c.lab.at = p.slice(); };
    chips.forEach((c) => place(c, c.at));
    const one = stick(5, 0.5, 1.5), a = stick(1.9, 0.5, 1.5), b = stick(5, 0.5, 1.5), d = stick(8.1, 0.5, 1.5);
    const ties = (pos, xs, color) => pos.map((p) => Line([p[0], p[1] - h / 2], [xs, 2.3], stroke({ stroke: color, width: 1.2, z: 3 })));
    const T = { chips, one, a, b, d, w };
    T.tiesOne = ties(startAt, 5, K.muted);
    T.show = () => AnimGroup([Create(chips.map((c) => c.box), { runTime: 0.8 }), FadeIn(chips.map((c) => c.lab), { runTime: 0.8 }), Create(one, { runTime: 0.8 }), Create(T.tiesOne, { runTime: 0.8 })]);
    // each chip glides to its place above a worker (chips move by tweening their points: a box and its word)
    const dest = narrow ? [[1.9, 5.75], [1.9, 4.5], [5.0, 4.5], [8.1, 5.75], [8.1, 4.5]] : [[1.1, 4.7], [2.95, 4.7], [5.0, 4.7], [7.05, 4.7], [8.9, 4.7]];
    const to = [1.9, 1.9, 5, 8.1, 8.1];
    T.tiesMany = chips.map((c, i) => Line([dest[i][0], dest[i][1] - h / 2], [to[i], 2.3], stroke({ stroke: K.muted, width: 1.2, z: 3 })));
    T.split = () => {
      const moves = chips.map((c, i) => {
        const p0 = c.at.slice(), p1 = dest[i];
        return new E.Anim({ runTime: 1.2 }, { update: (t) => { const k = t * t * (3 - 2 * t); place(c, [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k]); }, finish: () => place(c, p1) });
      });
      return E.Succession([AnimGroup([fadeAll(T.tiesOne, 0.4), Create(a, { runTime: 0.7 }), Create(d, { runTime: 0.7 })]), AnimGroup(moves.concat([Create(T.tiesMany, { runTime: 1.2 })]))], { lagRatio: 1 });
    };
    Object.defineProperty(T, 'mobs', { get: () => [chips.map((c) => [c.box, c.lab]), one, a, d, T.tiesOne, T.tiesMany].flat(Infinity) });
    T.region = () => [0.2, 0, 9.8, narrow ? 6.2 : 5.2];
    return T;
  };

  // ------------------------------------------------------------------ the grades: five earlier cards, a teal average, a new gold card
  const GRADES = ['3.2', '3.6', '3.4', '3.5', '3.3'];
  FIG.grades = (ctx) => {
    // on a phone the cards are a little narrower and the labels bigger: "next grade" sits under the new card, the average over the old ones
    const narrow = ctx.narrow, cw = narrow ? 1.45 : 1.4, ch = 1.0, size = narrow ? 16 : 22, gap = narrow ? 0.15 : 0.3;
    const xs = [0, 1, 2, 3, 4, 5].map((i) => (narrow ? 0.3 : 0.5) + i * (cw + gap)), y = 1.8;
    const card = (x, label, color) => ({
      box: Poly([[x, y], [x + cw, y], [x + cw, y + ch], [x, y + ch]], stroke({ closed: true, stroke: color, width: 2.2 })),
      lab: Text(label, { at: [x + cw / 2, y + ch / 2], size, color, z: 8 }),
    });
    const old = GRADES.map((g, i) => card(xs[i], g, K.muted));
    const nw = card(xs[5], String(FIG.N.GPA.next.toFixed(1)), K.mc);
    const avg = Text('average so far: 3.4', { at: [(xs[0] + xs[4] + cw) / 2, 3.55], size: narrow ? 16 : 22, color: K.atc, z: 8 });
    const newTag = narrow ? Text('next grade', { at: [xs[5] + cw, 1.15], align: 'right', size: 16, color: K.mc, z: 8 })
      : Text('next grade', { at: [xs[5] + cw / 2, 3.55], size: 17, color: K.mc, z: 8 });
    const G = { old, nw, avg, newTag };
    G.show = () => AnimGroup([LaggedStart(old.map((c) => AnimGroup([Create(c.box, { runTime: 0.5 }), FadeIn(c.lab, { runTime: 0.5 })])), { lagRatio: 0.3 }), FadeIn(avg, { runTime: 0.8 })]);
    G.slideIn = () => AnimGroup([Create(nw.box, { runTime: 0.8 }), FadeIn(nw.lab, { runTime: 0.8 }), FadeIn(newTag, { runTime: 0.8 })]);
    Object.defineProperty(G, 'mobs', { get: () => [old.map((c) => [c.box, c.lab]), nw.box, nw.lab, avg, newTag].flat(Infinity) });
    G.region = () => (narrow ? [0.1, 0.7, 9.9, 4.2] : [0.1, 0.8, 10.8, 4.2]);
    return G;
  };

  // ------------------------------------------------------------------ the roadside pie stand: an awning, two posts, a counter, a pie
  FIG.stand = (ctx) => {
    const narrow = ctx.narrow;
    const awning = Poly([[1.0, 3.0], [9.0, 3.0], [8.4, 4.1], [1.6, 4.1]], stroke({ closed: true, width: 2.2 }));
    const stripes = [3.0, 4.2, 5.4, 6.6, 7.8].map((x) => Line([x, 3.0], [x - 0.15, 4.1], stroke({ width: 1.4 })));
    const posts = [Line([1.5, 0.3], [1.5, 3.0], stroke()), Line([8.5, 0.3], [8.5, 3.0], stroke())];
    const counter = Poly([[1.3, 1.2], [8.7, 1.2], [8.7, 1.45], [1.3, 1.45]], stroke({ closed: true, width: 2 }));
    const pie = [new Arc([5.0, 1.75], 0.38, 0, 180, stroke({ width: 2 })), Line([4.62, 1.45], [5.38, 1.45], stroke({ width: 2 }))];
    const tag = tagText('rent: $9 a day', [5.0, 4.85], K.fc, narrow ? 15 : 19);
    const S = { awning, stripes, posts, counter, pie, tag };
    S.show = () => LaggedStart([Create([awning, stripes].flat(), { runTime: 0.8 }), Create(posts, { runTime: 0.6 }), Create([counter, pie].flat(), { runTime: 0.7 }), FadeIn(tag, { runTime: 0.6 })], { lagRatio: 0.5 });
    Object.defineProperty(S, 'mobs', { get: () => [awning, stripes, posts, counter, pie, tag].flat(Infinity) });
    S.region = () => [0.6, 0, 9.4, 5.4];
    return S;
  };

  root.FIG = FIG;
})(window);
