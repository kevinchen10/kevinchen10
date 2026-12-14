// Line art and numbers for "Introduction to Perfect Competition" (window.FIG): the tomato farm's schedule and axes, the your-turn firm's
// schedule and axes, and our own outline sketches (a grid of identical small farms with a crate each, the grocery chain they sell to, a
// field of gray dots with one lit, one farm with a price tag). All new drawings: white strokes, gray for scenery and notes; quantity
// colors come from the course kit (window.MICRO.COLORS). World units: every graph's plot box is (0, 0)-(10, 6); the sketches sit in it too.
(function (root) {
  const E = root.E || {};
  const { Poly, Line, Arc, Dot, Create, FadeIn, AnimGroup, LaggedStart, Succession } = E;
  const M = root.MICRO || (typeof require !== 'undefined' ? require('../../shared/src/micro.js') : null);
  const C = (M && M.COLORS) || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: C.mc, pink: C.tr, teal: C.tc, violet: C.fc, guess: C.guess, truth: C.truth,
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the numbers: the course's tomato farm
  F.PRICE = 18;
  F.Q = [0, 1, 2, 3, 4, 5, 6, 7];
  F.TC = [14, 30, 36, 44, 56, 72, 92, 116];
  F.TR = F.Q.map((q) => F.PRICE * q);
  F.schedule = () => M.costs({ q: F.Q, tc: F.TC });
  // the your-turn firm, measured off the review graph: total cost for 0 to 7 units, price $7
  F.YT = { price: 7, q: [0, 1, 2, 3, 4, 5, 6, 7], tc: [6, 15, 18, 22, 28, 36, 46, 58] };
  F.yourSchedule = () => M.costs({ q: F.YT.q, tc: F.YT.tc });
  // the market's two straight lines (schematic, no numbers on the quantity axis): D falls, S rises, they meet at $18
  F.D = () => M.line([[1, 23], [9, 13]]);
  F.SUP = () => M.line([[2, 10], [8, 26]]);

  // ---------------------------------------------------------------- the windows (the farm: x = 4Q/3, y = P/4; your turn: x = 4q/3, y = 0.375 c)
  F.BOX = [0, 0, 10, 6];
  F.FIRM = { q: [0, 7.5], c: [0, 24], qTicks: { every: 1, label: 1 }, cTicks: { every: 2, label: 1 }, qTitle: 'Quantity of tomatoes (bushels)', cTitle: 'Price, cost per bushel ($)' };
  F.MARKET = { q: [0, 10], c: [0, 24], qTicks: [], cTicks: [], qTitle: 'Quantity of tomatoes (all farms)', cTitle: 'Price per bushel ($)' };
  F.YOURS = { q: [0, 7.5], c: [0, 16], qTicks: { every: 1, label: 1 }, cTicks: [7, 9, 15], qTitle: 'Quantity', cTitle: 'Price, cost per unit ($)' };
  F.world = (q, c) => [4 * q / 3, c / 4];

  // ---------------------------------------------------------------- the sketches
  // one small farm: a body, a roof and a crate of tomatoes beside it. (x, y) is the body's bottom left, s its scale.
  const farmAt = (x, y, s, stroke = K.text) => {
    const body = Poly([[x, y], [x + 0.8 * s, y], [x + 0.8 * s, y + 0.55 * s], [x, y + 0.55 * s]], { closed: true, stroke, width: 2, z: 4 });
    const roof = Poly([[x - 0.08 * s, y + 0.55 * s], [x + 0.4 * s, y + 0.95 * s], [x + 0.88 * s, y + 0.55 * s]], { stroke, width: 2, z: 4 });
    const crate = Poly([[x + 0.95 * s, y], [x + 1.25 * s, y], [x + 1.25 * s, y + 0.28 * s], [x + 0.95 * s, y + 0.28 * s]], { closed: true, stroke, width: 2, fill: stroke, fillOpacity: 0.12, z: 4 });
    return [body, roof, crate];
  };
  const arrow = (a, b, stroke, width = 1.6) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, h = 0.18;
    return [Line(a, b, { stroke, width, z: 5 }), Poly([[b[0] - ux * h - uy * h * 0.55, b[1] - uy * h + ux * h * 0.55], b, [b[0] - ux * h + uy * h * 0.55, b[1] - uy * h - ux * h * 0.55]], { stroke, width, z: 5 })];
  };
  F.farmAt = farmAt;
  F.arrow = arrow;

  // the hook scene: 4 x 3 identical farms, the grocery chain they sell to, arrows between, a pink price tag
  F.farms = (ctx) => {
    const sz = ctx.narrow ? 14 : 17;
    const farms = [];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) farms.push(farmAt(0.3 + c * 1.3, 0.6 + r * 1.5, 0.8));
    const shop = [Poly([[7.9, 0.9], [9.7, 0.9], [9.7, 3.0], [7.9, 3.0]], { closed: true, stroke: K.text, width: 2, z: 4 }),
      Poly([[7.7, 3.0], [9.9, 3.0], [9.6, 3.7], [8.0, 3.7]], { closed: true, stroke: K.text, width: 2, fill: K.text, fillOpacity: 0.1, z: 4 }),
      Poly([[8.5, 0.9], [8.5, 1.9], [9.1, 1.9], [9.1, 0.9]], { stroke: K.text, width: 2, z: 4 })];
    const shopName = new E.Label('\\text{grocery chain}', { at: [8.8, 0.45], size: sz, color: K.muted, z: 22 });
    const arrows = [[5.5, 3.2, 7.5, 2.9], [5.5, 2.2, 7.5, 2.1], [5.5, 1.2, 7.5, 1.4]].map(([x0, y0, x1, y1]) => arrow([x0, y0], [x1, y1], K.muted));
    const tag = new E.Label('\\mathrm{\\$18\\ a\\ bushel}', { at: [6.45, ctx.narrow ? 5.6 : 5.0], size: sz + 1, color: K.pink, z: 22 });
    const A = { farms, shop, shopName, arrows, tag };
    A.parts = { farms: farms.flat(), shop: [...shop, shopName], arrows: arrows.flat(), tag: [tag] };
    A.mobs = [...A.parts.farms, ...A.parts.shop, ...A.parts.arrows, tag];
    A.show = () => Succession([
      LaggedStart(farms.map((f) => AnimGroup(f.map((m) => Create(m, { runTime: 0.5 })))), { lagRatio: 0.18, runTime: 2.4 }),
      AnimGroup([...shop.map((m) => Create(m, { runTime: 0.7 })), FadeIn(shopName, { runTime: 0.6 })]),
      LaggedStart(arrows.map((a) => AnimGroup(a.map((m) => Create(m, { runTime: 0.5 })))), { lagRatio: 0.3, runTime: 1.2 }),
      FadeIn(tag, { runTime: 0.6 }),
    ]);
    return A;
  };

  // the hook question: a gray arrow runs down from the price tag to a gray "?"
  F.slide = (ctx) => {
    // on a phone the tag's words are taller than the world gap, so the arrow starts lower and the mark is bigger
    const a = ctx.narrow ? arrow([6.45, 5.0], [6.45, 4.58], K.muted, 2) : arrow([6.45, 4.65], [6.45, 4.1], K.muted, 2);
    const q = new E.Label('?', { at: [6.45, ctx.narrow ? 3.98 : 3.75], size: ctx.narrow ? 28 : 24, color: K.muted, z: 22 });
    return { mobs: [...a, q], show: () => AnimGroup([...a.map((m) => Create(m, { runTime: 0.6 })), FadeIn(q, { runTime: 0.6 })]) };
  };

  // hundreds of farms as dots: 22 x 10, gray, one lit (bottom row) with a ring; tags above and below
  F.dots = (ctx) => {
    const sz = ctx.narrow ? 14 : 17, dots = [];
    let lit = null;
    for (let r = 0; r < 10; r++) for (let c = 0; c < 22; c++) {
      const x = 0.4 + c * 0.44, y = 1.4 + r * 0.38;
      const isLit = r === 0 && c === 11;
      const d = new Dot([x, y], { r: isLit ? 6 : 3.2, style: { fill: isLit ? K.text : '#5E5E5E', stroke: 'none' }, z: isLit ? 6 : 4 });
      if (isLit) lit = d;
      dots.push(d);
    }
    const ring = new Arc([lit.p[0], lit.p[1]], 0.2, 0, 360, { stroke: K.text, width: 2, z: 6 });
    const same = new E.Label('\\text{same tomatoes}', { at: [ctx.narrow ? 5 : 2.6, ctx.narrow ? 5.4 : 5.55], size: sz + 1, color: K.text, z: 22 });
    const free = new E.Label('\\text{free to start or quit}', { at: [ctx.narrow ? 5 : 7.2, ctx.narrow ? 6.5 : 5.55], size: sz + 1, color: K.text, z: 22 });
    const one = new E.Label('\\text{one of hundreds}', { at: [lit.p[0], 0.72], size: sz + 1, color: K.text, z: 22 });
    const A = { dots, lit, ring, same, free, one };
    A.mobs = [...dots, ring, same, free, one];
    A.show = () => Succession([LaggedStart(dots.map((d) => FadeIn(d, { runTime: 0.3 })), { lagRatio: 0.01, runTime: 1.6 }), AnimGroup([Create(ring, { runTime: 0.6 }), FadeIn(same, { runTime: 0.6 }), FadeIn(free, { runTime: 0.6 }), FadeIn(one, { runTime: 0.6 })])]);
    return A;
  };

  // a boxed tag over the farm, its box sized from the label's own width (px, so it holds the words at every screen and mode); the stem
  // runs down to the farm. A strike line can cross the words.
  F.tag = (ctx, tex, color, at, stemTo) => {
    const sz = ctx.narrow ? 16 : 20, u = ctx.uiScale || 1;
    const lab = new E.Label(tex, { at, size: sz, color, z: 22 });
    const m = root.W.measure(tex, { tex: true, size: sz * u });
    const hw = m.w / 2 + 12 * u, hh = m.h / 2 + 7 * u;
    const box = root.W.rectMob([0, 0, 1, 1], { stroke: color, width: 2, z: 6 });
    box.addUpdater(() => { const [x, y] = lab.point(); box.pts = [[x - hw, y - hh], [x + hw, y - hh], [x + hw, y + hh], [x - hw, y + hh]]; });
    const stem = new E.PathMob([[0, 0], [0, 1]], { space: 'hud', stroke: color, width: 1.6, z: 6, cap: 'butt' });
    stem.addUpdater((mob, scene) => { const [x, y] = lab.point(), y1 = scene.cam.toScreen(stemTo)[1]; stem.pts = [[x, y + hh], [x, Math.max(y + hh, y1)]]; });
    const strike = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: K.muted, width: 2.4, z: 23, cap: 'butt' });
    strike.addUpdater(() => { const [x, y] = lab.point(); strike.pts = [[x - hw + 6 * u, y], [x + hw - 6 * u, y]]; });
    return { lab, box, stem, strike, mobs: [lab, box, stem] };
  };

  // one farm with a price tag over it (the "$19?" and "$17?" asks); sits where the firm's graph will go
  F.askFarm = (ctx) => {
    const farm = farmAt(3.3, 0.45, 2.0);
    const t = F.tag(ctx, '\\text{asks }\\$19\\,?', K.guess, [4.7, 4.3], [4.7, 2.5]);
    const A = { farm, tag: t.lab, tagBox: t.box, tagLine: t.stem, t };
    A.mobs = [...farm, ...t.mobs];
    A.show = () => Succession([AnimGroup(farm.map((m) => Create(m, { runTime: 0.7 }))), AnimGroup([FadeIn(t.box, { runTime: 0.5 }), FadeIn(t.stem, { runTime: 0.4 }), FadeIn(t.lab, { runTime: 0.5 })])]);
    return A;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
