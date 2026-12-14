// Line art and numbers for "Defining Profit" (window.FIG). All new drawings: simple white outlines of the module's scenes (a fork
// in the road, a small restaurant, a bank, a T-shirt table, a tomato field), gray for scenery and notes; each quantity keeps one
// color for the whole lesson (see K). The whole sketch lives in the world box (0, 0)-(10, 6); the money lives in HUD widgets
// (a ledger, moving equations, cards) built in lesson.js. FIG.N holds every amount the lesson shows and FIG.calc the arithmetic,
// so a plain Node test can pin them through MICRO.fmt.
(function (root) {
  const E = root.E || {};
  const { Poly, Line, Arc, Text, Label, Create, FadeIn, FadeOut, AnimGroup, LaggedStart, Succession, Anim } = E;
  const M = root.MICRO || (typeof require !== 'undefined' ? require('../../shared/src/micro.js') : null);
  const C = M.COLORS;
  // one color per quantity (plan 1.4): TR pink, explicit periwinkle, implicit lavender, TC teal; the rest white or gray
  const K = {
    text: '#FFFFFF', muted: C.axis, pink: C.tr, peri: C.fc, lav: C.vc, teal: C.tc, guess: C.guess, truth: C.truth,
  };
  const F = { K };

  // ---------------------------------------------------------------- numbers
  F.N = {
    college: { bills: [{ id: 'tuition', text: 'tuition', amount: 17000 }, { id: 'books', text: 'books and supplies', amount: 1000 }, { id: 'computer', text: 'computer', amount: 1500 }], salary: 35000 },
    // the small restaurant, a year: Case 1 chef pay 34,000, Case 2 30,000, our zero case 32,000
    cafe: { revenue: 100000, explicit: 60000, dep: 5000, interest: 3000, chef1: 34000, chef2: 30000, chefZero: 32000, equipment: 50000 },
    shirts: { n: 100, price: 10, make: 5, hours: 2, wage: 8 },
    // the your turn's four options as [accounting, economic]
    shirtOptions: { c: [500, 484], e: [500, 500], a: [1000, 500], d: [484, 500] },
    sortKey: { food: 'explicit', wages: 'explicit', rent: 'explicit', interest: 'implicit', chef: 'implicit' },
  };
  const N = F.N;
  F.calc = {
    collegeExplicit: () => N.college.bills.reduce((s, b) => s + b.amount, 0),
    collegeTotal: () => F.calc.collegeExplicit() + N.college.salary,
    acct: () => N.cafe.revenue - N.cafe.explicit - N.cafe.dep,
    implicit: (chef) => N.cafe.interest + chef,
    econ: (chef) => F.calc.acct() - F.calc.implicit(chef),
    shirtRevenue: () => N.shirts.n * N.shirts.price,
    shirtCost: () => N.shirts.n * N.shirts.make,
    shirtAcct: () => F.calc.shirtRevenue() - F.calc.shirtCost(),
    shirtTime: () => N.shirts.hours * N.shirts.wage,
    shirtEcon: () => F.calc.shirtAcct() - F.calc.shirtTime(),
  };

  // Captions and the guide read "$...$" as a formula, so a plain "$35,000" would pair with the next dollar sign. FIG.money turns
  // every amount in a string into its own little formula, with the dollar sign spelled as a command so no "$" is left inside it:
  // "$35,000" -> "$\\char36 35{,}000$", "−$2,000" -> "$−\\char36 2{,}000$".
  F.money = (s) => String(s).replace(/([−+]?)\$(\d[\d,]*(?:\.\d+)?)/g, (m, sg, d) => `$${sg}\\char36 ${d.replace(/,/g, '{,}')}$`);

  // the world box every sketch lives in
  F.BOX = [[0, 0], [10, 6]];
  F.boxN = [0, 0, 10, 6];

  // ---------------------------------------------------------------- tweening a number on S (case-sweep)
  F.tweenValue = (S, key, to, o = {}) => {
    let from = 0;
    return new Anim({ runTime: o.runTime ?? 1.5 }, {
      begin: () => { from = S[key]; },
      update: (a) => { S[key] = from + (to - from) * a; },
      finish: () => { S[key] = to; },
    });
  };

  // ---------------------------------------------------------------- small drawing helpers
  const ln = (a, b, o = {}) => Line(a, b, Object.assign({ stroke: K.text, width: 2, z: 5 }, o));
  const poly = (pts, o = {}) => Poly(pts, Object.assign({ stroke: K.text, width: 2, z: 5 }, o));
  const rect = (x0, y0, x1, y1, o = {}) => poly([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], Object.assign({ closed: true }, o));
  const circle = (c, r, o = {}) => new Arc(c, r, 0, 360, Object.assign({ stroke: K.text, width: 2, z: 5 }, o));
  const dashed = (a, b, o = {}) => ln(a, b, Object.assign({ dash: '7 6', stroke: K.muted, width: 2 }, o));
  // an arrowhead at b for a segment from a, as two short strokes (length in world units)
  const head = (a, b, o = {}) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, h = o.len ?? 0.22;
    const p = (s) => [b[0] - h * (ux * Math.cos(0.5) - s * uy * Math.sin(0.5)), b[1] - h * (uy * Math.cos(0.5) + s * ux * Math.sin(0.5))];
    return poly([p(1), b, p(-1)], Object.assign({ stroke: K.muted, width: 2 }, o));
  };
  // text in the world: `at` is its anchor, `size` px (13 on a phone, 15 otherwise unless given)
  F.tag = (ctx, s, at, color, o = {}) => Text(s, Object.assign({ at, size: o.size ?? (ctx.narrow ? 13 : 15), color: color || K.text, z: 20 }, o.opts || {}, { align: o.align || 'center', valign: o.valign || 'middle', width: o.width || null }));
  F.math = (ctx, tex, at, color, o = {}) => new Label(tex, { at, size: o.size ?? (ctx.narrow ? 14 : 17), color: color || K.text, z: 20, align: o.align || 'center', valign: o.valign || 'middle' });

  // a gray dashed arrow from a to b: a dashed stroke and an arrowhead
  const arrow = (a, b, o = {}) => [dashed(a, b, o), head(a, b, Object.assign({}, o, { dash: null }))];

  // a columned building (college, bank): steps, base, roof, columns
  const columns = (cx, y0, w, h) => {
    const x0 = cx - w / 2, x1 = cx + w / 2;
    return [rect(x0, y0, x1, y0 + h), poly([[x0 - 0.2, y0 + h], [cx, y0 + h + 0.7], [x1 + 0.2, y0 + h]], { closed: true }),
      ln([cx - w / 4, y0], [cx - w / 4, y0 + h]), ln([cx, y0], [cx, y0 + h]), ln([cx + w / 4, y0], [cx + w / 4, y0 + h]),
      ln([x0 - 0.15, y0], [x1 + 0.15, y0])];
  };
  // a plain shop (job, another restaurant): box with a door, a window and a roof strip
  const shop = (x0, y0, x1, y1, o = {}) => {
    const cx = (x0 + x1) / 2;
    const out = [rect(x0, y0, x1, y1), ln([x0 - 0.1, y1], [x1 + 0.1, y1]), rect(cx - 0.18, y0, cx + 0.18, y0 + 0.62)];
    if (o.window !== false) out.push(rect(x0 + 0.2, y0 + 0.55, x0 + 0.55, y0 + 0.9), rect(x1 - 0.55, y0 + 0.55, x1 - 0.2, y0 + 0.9));
    return out;
  };

  // ---------------------------------------------------------------- the fork in the road: crossroads
  F.crossroads = (ctx) => {
    const road = [ln([5, 0.15], [5, 1.3]), ln([5, 1.3], [3.1, 2.75]), ln([5, 1.3], [6.9, 2.75])];
    const college = columns(2.2, 2.8, 1.6, 0.85);
    const job = shop(7.0, 2.8, 8.6, 4.1);
    // on a phone the sketch is about 21 px to the unit, so the names sit lower to leave the pay tag a clear row above "job"
    const ny = ctx.narrow ? 4.8 : 4.95;
    const names = [F.tag(ctx, 'college', [2.2, ny], K.text, { size: ctx.narrow ? 14 : 17 }), F.tag(ctx, 'job', [7.8, ny], K.text, { size: ctx.narrow ? 14 : 17 })];
    return { road, college, job, names, mobs: [...road, ...college, ...job, ...names] };
  };
  // the job's pay tag (lavender) and the three bills (periwinkle), each as its own tag so they appear one at a time
  F.jobTag = (ctx) => F.tag(ctx, '$35,000 a year', [7.8, ctx.narrow ? 5.75 : 5.55], K.lav);
  F.billTags = (ctx) => {
    if (ctx.narrow) {
      // left of the left branch (which leaves the stem at height 1.3), 0.7 apart, tops at 1.85 / 1.15 / 0.45
      const short = ['tuition', 'books', 'computer'], yn = [1.85, 1.15, 0.45];
      return N.college.bills.map((b, i) => F.tag(ctx, `${short[i]} ${M.fmt(b.amount)}`, [0.1, yn[i]], K.peri, { align: 'left', valign: 'top', size: 12 }));
    }
    const ys = [2.55, 1.95, 0.7];
    return N.college.bills.map((b, i) => F.tag(ctx, `${b.text} ${M.fmt(b.amount)}`, [0.15, ys[i]], K.peri, { align: 'left', valign: 'top', width: 150 }));
  };

  // the gray note of the last beat, below the job and clear of the road: one line on a laptop, two on a phone
  F.moreNote = (ctx) => (ctx.narrow
    ? F.tag(ctx, 'more than the bills', [8.7, 2.0], K.muted, { size: 11, width: 62 })
    : F.tag(ctx, 'more than all the bills', [8.35, 2.15], K.muted));

  // ---------------------------------------------------------------- the small restaurant
  F.restaurant = (ctx) => {
    const out = [];
    out.push(rect(0.5, 0.5, 5.1, 3.5));
    // awning with stripes
    out.push(poly([[0.3, 3.5], [5.3, 3.5], [5.0, 4.15], [0.6, 4.15]], { closed: true }));
    for (let x = 1.1; x < 5; x += 0.8) out.push(ln([x, 3.5], [x - 0.07, 4.15], { stroke: K.muted, width: 1.5 }));
    // counter with the owner behind it
    out.push(rect(0.85, 0.5, 2.5, 1.25));
    const owner = [circle([1.65, 2.35], 0.24), ln([1.65, 2.11], [1.65, 1.5]), ln([1.65, 1.95], [1.3, 1.65]), ln([1.65, 1.95], [2.0, 1.65])];
    // two tables on the floor
    const tables = [ln([2.95, 1.05], [3.75, 1.05]), ln([3.35, 1.05], [3.35, 0.5]), ln([4.0, 1.05], [4.8, 1.05]), ln([4.4, 1.05], [4.4, 0.5])];
    return { shell: out, owner, tables, mobs: [...out, ...owner, ...tables] };
  };
  // the equipment the owner owns: an oven on the back wall (the tables above are the other owned things)
  F.oven = () => {
    const parts = [rect(3.2, 1.7, 4.6, 2.9), ln([3.2, 2.6], [4.6, 2.6]), rect(3.4, 1.85, 4.4, 2.45), circle([3.45, 2.75], 0.05, { width: 1.5 }), circle([3.85, 2.75], 0.05, { width: 1.5 }), circle([4.25, 2.75], 0.05, { width: 1.5 })];
    return parts;
  };
  F.owned = (ctx) => F.tag(ctx, 'owned', [3.9, 3.2], K.muted, { size: ctx.narrow ? 12 : 14 });
  F.wear = (ctx) => [F.tag(ctx, '−$5,000', [5.5, 2.6], K.text, { align: 'left' }), F.tag(ctx, 'wear', [5.5, 1.9], K.muted, { align: 'left', size: ctx.narrow ? 12 : 14 })];
  F.revenueTag = (ctx) => [F.tag(ctx, '$100,000 this year', [2.7, 5.35], K.pink), F.math(ctx, '\\mathrm{TR} = P \\times Q', [2.7, 4.7], K.muted)];
  F.expenseTags = (ctx) => {
    const x = 7.5, d = ctx.narrow ? 0.95 : 0.6, y0 = ctx.narrow ? 5.6 : 5.3, z = ctx.narrow ? 11 : 15;
    return [F.tag(ctx, 'food and supplies', [x, y0], K.peri, { size: z }), F.tag(ctx, "workers' wages", [x, y0 - d], K.peri, { size: z }), F.tag(ctx, 'rent for the space', [x, y0 - 2 * d], K.peri, { size: z }),
      F.tag(ctx, '$60,000', [x, y0 - 2 * d - (ctx.narrow ? 1.0 : 0.8)], K.peri, { size: ctx.narrow ? 17 : 21 })];
  };
  // "profitable" struck through, and the gray "?" over the owner
  F.profitable = (ctx) => {
    const w = ctx.narrow ? 0.0 : 0.0;
    const word = F.tag(ctx, 'profitable', [2.7, 5.2], K.muted, { size: ctx.narrow ? 17 : 22 });
    const strike = ln([1.7, 5.2], [3.7, 5.2], { stroke: K.muted, width: 2.5 });
    const q = F.tag(ctx, '?', [1.65, 3.0], K.muted, { size: 30 });
    return { word, strike, q, mobs: [word, strike, q], w };
  };
  // another restaurant (what the owner could cook for) and the bank (what the equipment could earn)
  F.anotherRestaurant = (ctx) => {
    const b = shop(6.9, 3.5, 9.3, 4.7, { window: false });
    const name = F.tag(ctx, 'another restaurant', [8.1, 5.6], K.text, { size: ctx.narrow ? 13 : 15 });
    const chefTag = F.tag(ctx, 'chef: $34,000 a year', [8.1, 5.05], K.lav);
    const arr = arrow([5.15, 3.0], [6.8, 4.0]);
    return { building: b, name, chefTag, arrow: arr, mobs: [...b, name, ...arr, chefTag] };
  };
  F.bank = (ctx) => {
    const b = columns(8.1, 0.75, 1.8, 0.7);
    const name = F.tag(ctx, 'bank', [8.1, 2.45], K.text, { size: ctx.narrow ? 13 : 15 });
    const sell = F.tag(ctx, 'sell: $50,000', [3.9, 3.2], K.text);
    const arr = arrow([5.15, 1.6], [6.8, 1.5]);
    const interest = F.tag(ctx, '$3,000 a year', [8.1, 0.3], K.lav);
    return { building: b, name, sell, arrow: arr, interest, mobs: [...b, name, ...arr, interest] };
  };

  // ---------------------------------------------------------------- the T-shirt seller's table
  F.shirtTable = (ctx) => {
    const top = rect(0.8, 1.5, 4.4, 1.65), legs = [ln([1.2, 1.5], [1.2, 0.4]), ln([4.0, 1.5], [4.0, 0.4])];
    const shirt = (cx, y, z) => poly([[cx - 0.4, y], [cx - 0.4, y + 0.6], [cx - 0.8, y + 0.5], [cx - 1.05, y + 0.85], [cx - 0.55, y + 1.2], [cx - 0.22, y + 1.12], [cx + 0.22, y + 1.12], [cx + 0.55, y + 1.2], [cx + 1.05, y + 0.85], [cx + 0.8, y + 0.5], [cx + 0.4, y + 0.6], [cx + 0.4, y]],
      { closed: true, fill: '#000000', fillOpacity: 1, z });
    const stack = [shirt(2.6, 1.65, 4), shirt(2.6, 1.85, 5), shirt(2.6, 2.05, 6)];
    // the clock
    const clock = [circle([6.2, 3.5], 0.5), ln([6.2, 3.5], [6.2, 3.85], { width: 1.8 }), ln([6.2, 3.5], [6.45, 3.4], { width: 1.8 })];
    const tags = {
      price: F.tag(ctx, '$10 each', [7.9, 5.2], K.pink),
      make: F.tag(ctx, '$5 each to make', [7.9, 4.5], K.peri),
      hours: F.tag(ctx, '2 hours', [6.95, 3.5], K.muted, { align: 'left' }),
      job: F.tag(ctx, 'other job: $8 an hour', [7.9, 2.3], K.lav),
    };
    return { table: [top, ...legs], stack, clock, tags, mobs: [top, ...legs, ...stack, ...clock, ...Object.values(tags)] };
  };
  // the gray note beside the clock: 2 × $8 = $16 (the $16 lavender)
  F.timeNote = (ctx) => F.math(ctx, '2 \\times \\$8 = \\textcolor{' + K.lav + '}{\\$16}', [7.9, 1.5], K.muted);

  // ---------------------------------------------------------------- the tomato field and a bushel basket (teaser)
  F.tomato = (ctx) => {
    const rows = [], plants = [];
    for (let k = 0; k < 3; k++) {
      const y = 0.9 + k * 0.9;
      rows.push(ln([0.6, y], [4.6, y], { stroke: K.muted, width: 1.5 }));
      for (let x = 0.9; x < 4.6; x += 0.8) plants.push(ln([x, y], [x, y + 0.4], { stroke: K.muted, width: 1.5 }), circle([x, y + 0.5], 0.1, { width: 1.5, stroke: K.text }));
    }
    const basket = [poly([[6.7, 2.4], [8.3, 2.4], [8.0, 1.1], [7.0, 1.1]], { closed: true }), new Arc([7.5, 2.4], 0.8, 0, 180, { stroke: K.text, width: 2, z: 5 })];
    const price = F.tag(ctx, '$18 a bushel', [7.5, 3.65], K.pink);
    const q = F.tag(ctx, '?', [7.5, 4.8], K.muted, { size: 40 });
    return { rows, plants, basket, price, q, mobs: [...rows, ...plants, ...basket, price, q] };
  };

  // ---------------------------------------------------------------- showing and hiding lists of mobs
  const live = (list) => list.filter((m) => m && !m.scene);
  const onStage = (list) => list.filter((m) => m && m.scene);
  const flat = (x) => [x].flat(Infinity).filter(Boolean);
  // draw a list on: strokes draw themselves, labels fade in; staggered
  F.drawOn = (list, o = {}) => {
    const ms = live(flat(list));
    if (!ms.length) return E.Wait(0.01);
    return LaggedStart(ms.map((m) => (m instanceof Label ? FadeIn(m, { runTime: 0.5, shift: o.shift || [0, 0] }) : Create(m, { runTime: o.runTime ?? 0.7 }))), { lagRatio: o.lag ?? 0.12 });
  };
  F.fadeIn = (list, o = {}) => {
    const ms = live(flat(list));
    return ms.length ? AnimGroup(ms.map((m) => FadeIn(m, { runTime: o.runTime ?? 0.5, shift: o.shift || [0, 0] }))) : E.Wait(0.01);
  };
  F.fadeOut = (list, runTime = 0.5) => {
    const ms = onStage(flat(list));
    return ms.length ? FadeOut(ms, { runTime }) : E.Wait(0.01);
  };
  // set opacity at once (dimming the sketch under a sorter)
  F.dim = (list, opacity) => { for (const m of flat(list)) m.set({ opacity }); };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
