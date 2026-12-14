// AP Microeconomics kit: window.MICRO. Loaded per lesson (after the shared scripts, before the lesson's own figures). The pure
// helpers (COLORS, fmt, fmtCol, fmtTex, smooth, production, costs, line, meet, lowerEnvelope, industrySupply) also load in Node
// (module.exports); the drawing parts need the browser and CH10 (handle, readout) and W (mark, chevron, measure).
//
// FINAL API
//   Data units: q on the quantity axis, c (dollars) on the cost axis. World units, y up. A data point is [q, c] or a function
//   returning it (a point with no number, such as the optimum above the curve, is hidden). Every Anim's finish() sets the exact final
//   state even if it was never played (instant replay, rebuilds); a hide() made before its mobs are on stage still works. Every drawing
//   object has mobs (an array) and show/hide/destroy (hide() takes everything the object owns); world objects have
//   region(pad) -> [x0, y0, x1, y1] (world), HUD objects (table, cursor) have inset() -> { right } | { top } in px, for
//   ctx.frame(region, { insets }). Only handles and the table's pager keys take pointer events. Colors follow the course: MC and MP
//   gold, TC and ATC teal, VC and AVC lavender, FC and AFC periwinkle, P, MR, D, TR pink, axes gray, a guess yellow, the truth blue;
//   green and red are used only for the right/wrong mark that reveal() draws on a right guess. Money: US dollars, true minus sign.
//
//   Pure helpers
//   MICRO.COLORS                       { axis, guess, truth, mc, mp, tc, atc, vc, avc, fc, afc, p, mr, d, tr, rect, tp } (frozen)
//   MICRO.fmt(v, { kind 'money', sign false }) -> '$1,308' | '$81.60' | '−$14' | '+$36'; kinds: money (cents only when needed),
//        cents (always two), int, num (plain number); halves round up in decimal. MICRO.fmtCol(values, kind) -> same-width strings.
//   MICRO.fmtTex(v, o)                 fmt for KaTeX: '\$1{,}308'
//   MICRO.smooth(points, { slopes, quiet }) -> f(x)  monotone cubic through the points (no overshoot), with .from .to .knots .slopes
//        .deriv; slopes forces the slope at chosen knots (clamped to the monotone bound, with a console warning unless quiet).
//        Throws on a repeated x.
//   MICRO.production({ L, Q }) -> { L, Q, rows, steps [{ from, to, at, dL, dQ, mp }], at('tp' | 'mp', l), curve(kind) }
//        TP passes through every row with the slope MP has there (MP continued along its end slopes), so the drawn TP's slope tracks the
//        drawn MP; the chord of TP over one unit step is that step's MP exactly. MP is defined from the first to the last midpoint.
//   MICRO.costs(spec) -> S  spec: { q: [..], tc: [..] } | { q, fc, vc: [..] | (q) => number, mc?: (q) => number } |
//        costs.fromProduction(P, { fc, wage }). S: { kind, fc, q, rows [{ q, fc, vc, tc, afc, avc, atc }], steps [{ from, to, at, dQ,
//        dTC, mc }], row(q), at(key, q) (fc vc tc afc avc atc mc; NaN where a curve is not defined: averages at 0 and below, MC outside
//        [first midpoint, last row] for a table), curve(key) -> { fn, from, to } (what is drawn: the averages from the first row above 0,
//        MC to the last row), min('atc' | 'avc' | 'mc') -> { q, value }, interiorMin(key) (null when the lowest point is an end),
//        qRising(p) (the q on MC's rising branch, from its lowest point to the last row, where MC = p; NaN below that point or above the
//        curve's top or for NaN), qAtPrice(p) (profit-maximizing q: 0 below the lowest AVC, else qRising(p); NaN for NaN), breakEven()
//        (= min atc), shutDown() (= min avc), tr(p, q), profit(p, q) (profit(p, 0) = −FC) }.
//        A table's curves are smoothed so ATC = AVC + FC/q everywhere, MC crosses ATC and AVC at their lowest points, VC and TC pass
//        through every row, and the slope of the drawn TC equals the drawn MC at every row (between rows it follows MC closely, about
//        6% of MC's top at worst; the two rows beside ATC's lowest row may be bent a little so that ATC does not wiggle). MC is
//        continued past its last midpoint along its end slope to the last row. Between 0 and the first row the averages are continued
//        along their tangent (S.at is defined there; the curves are drawn from the first row).
//   MICRO.line([[q0, p0], [q1, p1]]) -> { at(q), q(p), slope };  MICRO.meet(f, g, [a, b]) -> q where f = g (throws without a crossing)
//   MICRO.lowerEnvelope(fns, [q0, q1]) -> f(q) with f.which(q);  MICRO.industrySupply(S, n) -> { q(p), param(p) = [q(p), p], pFrom,
//        pTo, t: [pFrom, pTo] } (a { param, t } curve source from the shut-down price up)
//
//   MICRO.axes(scene, { id 'ax', box [0, 0, 10, 6], q: [q0, q1], c: [c0, c1], qTicks { every, label 1 } | [values] (an empty array draws
//        no ticks and no numbers), cTicks (same), money true, qTitle, cTitle (<= 32 chars, $KaTeX$ allowed), cBreak false (a zigzag at
//        the foot of the cost axis, for a window that starts above $0), grid false, size 15 (13 under 700 px), color gray, z 2 }) -> ax
//     The corner "0" is drawn when both windows start at 0 and the quantity axis has numbers (qTicks: [] drops it).
//     w(pt) / d(pt) (data <-> world; a function point stays a function), box(), window() -> { q, c }, region(pad 0.6), show({ runTime 1,
//     parts }), hide() (everything the axes own: curves, dots and guides too), setWindow({ q, c, qTicks, cTicks }, { runTime 1.2 })
//     (everything drawn from data follows), moveTo(box, { runTime }), qLabels(on) / qLabelsOn(), ticks() -> [{ axis, v, text, shown }],
//     numSize(), mobs, children, destroy(),
//     curve(src, { schedule | production, color, width 3, from, to, label, labelAt, labelDir, dash, opacity, samples 160, z 5, live }) -> C
//        src: a key ('mc' | 'tp' | 'mp'...), a function (q) => c (give from/to), [[q, c]..] (smoothed), or { param: (t) => [q, c], t: [t0, t1] };
//        live: true (a function source) re-samples every frame (120 samples) and may read lesson state; from / to may be functions; the
//        curve notices a change within a frame and stops sampling when hidden.
//        C: show({ runTime 1.2 }), hide(), set({ color, opacity, width, dash }), flash(), at(q), point(q) (world function point),
//        morphTo(src, { runTime 1.2, label }) (each sample tweens; afterwards the curve is the new source; with label the old label
//        cross-fades to the new one), mob, label, fn, mobs.
//        Curves are clipped to the plot area and include the table rows, step midpoints and minima as exact sample points.
//     dots(points, { color, r 5, names, nameDir }) -> { show({ lag }), hide(), dot(i), dots, names, point(i), mobs };
//     point(id, pt, { name, color white, r, nameDir }); legs(p, q, { run: { color, label }, rise: { color, label } }) (a label may be
//        (values) => KaTeX); vline(q, { color gray, dash, label, to }), hline(c, { to }) (q / c may be functions, re-read every frame; a
//        label may be a function (value) => KaTeX, re-written when it changes); brace(q, cLow, cHigh, { color, label, side }) (q, cLow,
//        cHigh may be functions; label may be (q, cLow, cHigh) => KaTeX); marker(q, c, 'up' | 'down', { color, length });
//        spot(id, pt) (an invisible 2 px target data-spot="<id>" kept at the data point). [data-axis-break="<id>"] is the zigzag.
//   MICRO.panels(scene, { totals (an axes to adopt or axes opts), units (axes opts, box always (0,0)-(10,6)), layout 'auto' | 'side' |
//        'stack', insets }) -> { totals, units, layout, show({ runTime }), hide(), setQ([q0, q1], o), slot(name), region(pad), mobs }.
//        'auto' is side when the free stage is at least as wide as tall (totals at (−12.4,0)-(−2.4,6)), else stack (totals at
//        (0,7.6)-(10,13.6), its quantity numbers and title hidden).
//   MICRO.table(scene, { id 'tbl', cols: [{ id, head, color, fmt, values }], rows: [{ id, cells }], marginal: [{ id, of, head, color gold,
//        values 'auto' | [..], fmt, sign, perUnit true }], window 4 (3 under 700 px), start, narrowCols, place 'auto' | 'right' | 'top' |
//        'center', pager false, size, offset }) -> T  The first column is the quantity column. A marginal column is the change of its
//        `of` column between rows divided by the change of the quantity column (per unit, as S.steps), so uneven steps (wheat bushels 0,
//        19, 36) read $200 / 19 = $10.53; perUnit: false gives the raw difference (and a marginal of the quantity column itself is
//        always raw). At most 5 columns show on a laptop and 3 under 700 px, every drawn column counted, marginal ones too (narrowCols
//        names the ones to try first); 3 rows, no cell off stage. null cells show a gray "?" until filled (from `values` or the value passed).
//        show({ runTime, lag }), hide(), scrollTo(rowId), window(), page(dir), highlight(rowId | null), highlighted(), fill(rowId, colId,
//        value?), fillCol(colId, { lag }), addCol(col), hideCol(colId), value(rowId, colId), text(rowId, colId), cols() (data columns
//        showing), shown() (every drawn column, marginal ones included), rows(),
//        arrows(marginalId) -> { show({ lag }), hide(), set(i, tex), flash(i), value(i), text(i) } (i = step index: the gap between
//        rows i and i + 1), drop(rowId, ax, { q, c, name, color }), dropAll(ax, { q, c, names, lag, color }), dropArrow(marginalId, i, ax)
//        (the marginal value at the step's midpoint; a production table's first column is the workers), dropped(colId) -> { dots, names,
//        dot(i), mobs }, cell(rowId, colId) -> { x, y, w, h } (stage px), mark(rowId, colId) (blue frame), strike(rowId, colId) -> Anim,
//        rect(), region(pad), inset(), destroy(), mobs (marks and strikes included). DOM hooks: the frame has data-table="<id>", each
//        row an invisible 2 px target data-row="<rowId>" (data-table too); pager keys are [data-page="-1"] and [data-page="1"] (44 px).
//   MICRO.cursor(target (ax | panels), { id 'q', q, range, snap 0 | number | 'table', schedule (an S or a production P), guess false,
//        color, marks [key | { fn, color }], readout [{ id, tex, value: key | (q) => number, color, fmt }] (default fmt 'cents' for mc avc
//        atc afc, 'num' for tp mp, else 'money'), readoutPlace, compare [A, B] (each a schedule key or { tex, fn: (q) => number, color }),
//        chip (q) => text (a gray-framed text chip, at most 32 characters, through the lesson's tint list; not with compare), gap [keyHigh,
//        keyLow, { color, label }], chord { key, run }, trend key, keyStep (data units) })
//     With a production schedule the keys 'tp' (totals panel) and 'mp' (per-unit panel) work in marks, readouts and chord; the handle's
//     aria-valuetext reads "L = 4.5, MPL 11" and the chord's rise is output units ("+11").
//     -> cur: q(), setQ(q) (instant, silent), toQ(q, { runTime }) (a sweep, no events), handle (CH10.handle on the per-unit panel's
//     quantity axis), readout (CH10.readout or null), compareText(), chipText(), chordRise(), on('change' | 'release', ({ q })),
//     releases [{ q, moved }], lock(), unlock(), locked, show(), hide(), region(pad), inset(), destroy(), mobs. The cursor is on stage as
//     soon as it is made, like CH10.handle; show() fades in the readout and anything hidden. [data-compare] / [data-chip] is the chip.
//     Guess mode (the W widget contract, so ctx.ask(cur) works): draft (undefined until the first release), setDraft(q), onChange,
//     judge(truth, tol) -> 'right' | 'wrong', reveal(truth, { tol, label, markWrong false, runTime 1 }) -> Anim (a blue line at the
//     truth, a green check beside the handle within tol, no cross unless markWrong; the yellow line stays), judged(), truthMobs.
//   MICRO.priceLine(target (ax | panels | firmMarket), { id 'p', p, color pink, label 'P = MR = D', drag false, snap 0.5, range, guess,
//        schedule, hidden false, keyStep }) -> pl: p(), setP(p), toP(p, { runTime }), handle (null when static), on('change' | 'release',
//     ({ p })), releases, lock(), unlock(), optimum() (a data-point function (S.qAtPrice(p), p) for ax.dots / ax.point / ax.spot; above
//     the curve it has no Q and the dot hides), optimumQ(), mark('breakEven' | 'shutDown', { label, runTime }) -> Anim, markValue(kind),
//     guess mode as the cursor (dollars; the guessed line and its label are yellow, the truth blue; on a firmMarket both panels carry
//     the line, the handle sits on the firm panel's dollar axis), show(), hide(), region(pad), destroy(), mobs. The handle sits on the
//     dollar axis of the per-unit / firm panel; its aria-valuetext reads "P = $18, Q = 5" ("Q = n/a" above the curve).
//   MICRO.profitRect(ax, { p: () => number, q: () => number, atc: (q) => number, label true, value true }) -> { show(), hide(), value()
//        (signed (p − atc(q))·q), kind() -> 'profit' | 'loss' | 'break-even' | null (q = 0), mobs }  white only; live every frame.
//   MICRO.band(ax, { q: () => number, low: (q) => number, high: (q) => number, color periwinkle, opacity 0.15, outline 1.5, label null,
//        value null }) -> { show({ runTime 0.8 }), hide(), area() (= (high − low)·q), mobs, destroy() }  a rectangle from 0 to q between
//        low(q) and high(q), redrawn every frame; label (KaTeX) centered, value (a function, or true for area()) under it, by MICRO.fmt.
//   MICRO.firmMarket(scene, { market: axes opts, firm: axes opts (box (0,0)-(10,6)), layout 'auto', insets }) -> { market, firm, layout,
//        show(), hide(), region(pad), slot(name), priceLine(opts), mobs, destroy() }  side: market at (−12.4,0)-(−2.4,6); stack: at
//        (0,7.6)-(10,13.6), where the firm's dollar title is dropped (it would sit under the market's quantity title). Both share the
//        dollar window.
(function (root) {
  const MICRO = {};
  const MINUS = '−';
  const clean = (v) => { const r = Math.round(v * 1e12) / 1e12; return Object.is(r, -0) ? 0 : r; };
  const val = (x) => (typeof x === 'function' ? x() : x);
  const fail = (who, msg) => { throw new Error(`MICRO.${who}: ${msg}`); };

  // ------------------------------------------------------------ colors
  MICRO.COLORS = Object.freeze({
    axis: '#888888', guess: '#FFFF00', truth: '#58C4DD',
    mc: '#F0AC5F', mp: '#F0AC5F', tc: '#5CD0B3', atc: '#5CD0B3', vc: '#C08CE8', avc: '#C08CE8', fc: '#8C93F5', afc: '#8C93F5',
    p: '#EE8FC6', mr: '#EE8FC6', d: '#EE8FC6', tr: '#EE8FC6', rect: '#FFFFFF', tp: '#FFFFFF',
  });
  const COLORS = MICRO.COLORS;

  // ------------------------------------------------------------ fmt, fmtCol, fmtTex
  // The decimal value of v, rounded half up (on the magnitude) to dp places: { neg, int, frac } as digit strings.
  function decimal(v, dp) {
    const a = Math.abs(v);
    let s = a.toString();
    if (/e/i.test(s)) s = a.toFixed(Math.max(dp + 2, 20));
    const [i, f = ''] = s.split('.');
    let n = BigInt(i + f.padEnd(dp + 1, '0').slice(0, dp));
    if ((f.padEnd(dp + 1, '0')[dp] || '0') >= '5') n += 1n;
    let t = n.toString().padStart(dp + 1, '0');
    return { neg: v < 0 && n !== 0n, int: dp ? t.slice(0, -dp) : t, frac: dp ? t.slice(-dp) : '', zero: n === 0n };
  }
  const group = (digits) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  function fmtWith(v, kind, sign, forceCents) {
    if (typeof v !== 'number' || !Number.isFinite(v)) return '';
    const dp = kind === 'int' ? 0 : 2;
    const d = decimal(v, dp);
    let body = group(d.int);
    if (dp) {
      if (kind === 'cents' || forceCents || !/^0+$/.test(d.frac)) body += '.' + d.frac;
    }
    const money = kind === 'money' || kind === 'cents';
    return (d.neg ? MINUS : sign && !d.zero ? '+' : '') + (money ? '$' : '') + body;
  }
  const KINDS = ['money', 'cents', 'int', 'num'];
  MICRO.fmt = (v, o = {}) => {
    const kind = o.kind ?? 'money';
    if (!KINDS.includes(kind)) fail('fmt', `no kind "${kind}" (money, cents, int, num)`);
    return fmtWith(v, kind, !!o.sign, false);
  };
  MICRO.fmtCol = (values, kind = 'money') => {
    if (!KINDS.includes(kind)) fail('fmtCol', `no kind "${kind}" (money, cents, int, num)`);
    const need = kind !== 'int' && values.some((v) => typeof v === 'number' && Number.isFinite(v) && !/^0+$/.test(decimal(v, 2).frac));
    return values.map((v) => fmtWith(v, kind, false, need));
  };
  MICRO.fmtTex = (v, o = {}) => MICRO.fmt(v, o).replace(/\$/g, '\\$').replace(/,/g, '{,}');

  // ------------------------------------------------------------ smooth: a monotone cubic Hermite curve
  function smooth(points, o = {}) {
    if (!Array.isArray(points) || points.length < 2) fail('smooth', 'needs at least two points');
    const P = points.map((p) => [Number(p[0]), Number(p[1])]);
    if (P.some((p) => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))) fail('smooth', 'every point must be a pair of finite numbers');
    const n = P.length, x = P.map((p) => p[0]), y = P.map((p) => p[1]);
    for (let i = 1; i < n; i++) if (!(x[i] > x[i - 1])) fail('smooth', `x must strictly increase (point ${i}: ${x[i - 1]} then ${x[i]})`);
    const h = [], d = [];
    for (let i = 0; i < n - 1; i++) { h.push(x[i + 1] - x[i]); d.push((y[i + 1] - y[i]) / h[i]); }
    const m = new Array(n);
    m[0] = d[0]; m[n - 1] = d[n - 2];
    for (let k = 1; k < n - 1; k++) {
      if (d[k - 1] * d[k] <= 0) m[k] = 0;
      else { const w1 = 2 * h[k] + h[k - 1], w2 = h[k] + 2 * h[k - 1]; m[k] = (w1 + w2) / (w1 / d[k - 1] + w2 / d[k]); }
    }
    // forced slopes, kept inside the monotone bound of the segments on both sides
    for (const key of Object.keys(o.slopes || {})) {
      const i = Number(key), want = Number(o.slopes[key]);
      if (!Number.isInteger(i) || i < 0 || i >= n || !Number.isFinite(want)) fail('smooth', `slopes: no knot ${key}`);
      const sides = [d[i - 1], d[i]].filter((v) => v !== undefined);
      let lo = -Infinity, hi = Infinity;
      for (const s of sides) {
        if (s > 0) { lo = Math.max(lo, 0); hi = Math.min(hi, 3 * s); }
        else if (s < 0) { hi = Math.min(hi, 0); lo = Math.max(lo, 3 * s); }
        else { lo = Math.max(lo, 0); hi = Math.min(hi, 0); }
      }
      let v = want;
      if (lo > hi) v = 0; else v = Math.min(hi, Math.max(lo, want));
      if (!o.quiet && Math.abs(v - want) > 1e-12 * Math.max(1, Math.abs(want))) console.warn(`MICRO.smooth: the slope ${want} at knot ${i} is past the monotone bound; using ${v}`);
      m[i] = v;
    }
    const lo0 = x[0], hi0 = x[n - 1], tol = 1e-12 * Math.max(1, Math.abs(hi0 - lo0));
    const seg = (xv) => { let a = 0, b = n - 2; while (a < b) { const c = (a + b + 1) >> 1; if (x[c] <= xv) a = c; else b = c - 1; } return a; };
    const f = (xv) => {
      if (!(xv >= lo0 - tol && xv <= hi0 + tol)) return NaN;
      xv = Math.min(hi0, Math.max(lo0, xv));
      const i = seg(xv), t = (xv - x[i]) / h[i], t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * y[i] + (t3 - 2 * t2 + t) * h[i] * m[i] + (-2 * t3 + 3 * t2) * y[i + 1] + (t3 - t2) * h[i] * m[i + 1];
    };
    // the slope of the curve (used to continue AVC back to the axis)
    f.deriv = (xv) => {
      if (!(xv >= lo0 - tol && xv <= hi0 + tol)) return NaN;
      xv = Math.min(hi0, Math.max(lo0, xv));
      const i = seg(xv), t = (xv - x[i]) / h[i], t2 = t * t;
      return ((6 * t2 - 6 * t) * y[i] + (3 * t2 - 4 * t + 1) * h[i] * m[i] + (-6 * t2 + 6 * t) * y[i + 1] + (3 * t2 - 2 * t) * h[i] * m[i + 1]) / h[i];
    };
    f.from = lo0; f.to = hi0; f.knots = P.map((p) => p.slice()); f.slopes = m.slice();
    return f;
  }
  MICRO.smooth = smooth;

  // ------------------------------------------------------------ production
  function production(spec) {
    const L = spec && spec.L, Q = spec && spec.Q;
    if (!Array.isArray(L) || !Array.isArray(Q)) fail('production', 'needs { L: [...], Q: [...] }');
    if (L.length !== Q.length) fail('production', `L has ${L.length} values and Q has ${Q.length}`);
    if (L.length < 3) fail('production', 'needs at least three rows');
    for (let i = 1; i < L.length; i++) if (!(L[i] > L[i - 1])) fail('production', `L must strictly increase (row ${i})`);
    if (L.some((v) => !Number.isFinite(v)) || Q.some((v) => !Number.isFinite(v) || v < 0)) fail('production', 'L and Q must be finite and Q not negative');
    const P = { L: L.slice(), Q: Q.slice() };
    P.rows = L.map((l, i) => ({ l, q: Q[i] }));
    P.steps = [];
    for (let i = 0; i < L.length - 1; i++) {
      const dL = L[i + 1] - L[i], dQ = Q[i + 1] - Q[i];
      P.steps.push({ from: L[i], to: L[i + 1], at: (L[i] + L[i + 1]) / 2, dL, dQ, mp: dQ / dL });
    }
    const mp = smooth(P.steps.map((s) => [s.at, s.mp]));
    // TP leaves each row with the slope MP has there (MP continued along its end slopes past the first and last midpoints), so the
    // drawn TP's slope tracks the drawn MP; the chord over a whole step is still exactly the step's MP
    const mpAt = (l) => (l < mp.from ? mp(mp.from) + mp.deriv(mp.from) * (l - mp.from) : l > mp.to ? mp(mp.to) + mp.deriv(mp.to) * (l - mp.to) : mp(l));
    const tpSlopes = {};
    L.forEach((l, i) => { tpSlopes[i] = mpAt(l); });
    const tp = smooth(P.rows.map((r) => [r.l, r.q]), { slopes: tpSlopes, quiet: true });
    const pick = (kind) => { if (kind === 'tp') return tp; if (kind === 'mp') return mp; return fail('production', `no curve "${kind}" (tp or mp)`); };
    P.at = (kind, l) => pick(kind)(l);
    P.curve = (kind) => { const f = pick(kind); return { fn: f, from: f.from, to: f.to }; };
    return P;
  }
  MICRO.production = production;

  // ------------------------------------------------------------ costs
  const near = (a, b) => Math.abs(a - b) <= 1e-12 * Math.max(1, Math.abs(a), Math.abs(b));
  // the lowest of f over [a, b]: a coarse scan, then a golden-section search to 1e-10
  function minimize(f, a, b) {
    const N = 400;
    let bi = 0, bv = Infinity;
    for (let i = 0; i <= N; i++) { const v = f(a + (b - a) * i / N); if (v < bv - 1e-15) { bv = v; bi = i; } }
    let lo = a + (b - a) * Math.max(0, bi - 1) / N, hi = a + (b - a) * Math.min(N, bi + 1) / N;
    const g = (Math.sqrt(5) - 1) / 2;
    let c = hi - g * (hi - lo), e = lo + g * (hi - lo), fc = f(c), fe = f(e);
    for (let k = 0; k < 200 && hi - lo > 1e-11; k++) {
      if (fc < fe) { hi = e; e = c; fe = fc; c = hi - g * (hi - lo); fc = f(c); } else { lo = c; c = e; fc = fe; e = lo + g * (hi - lo); fe = f(e); }
    }
    let q = (lo + hi) / 2, v = f(q);
    const ends = [[a, f(a)], [b, f(b)]];
    for (const [eq, ev] of ends) if (ev < v - 1e-12) { q = eq; v = ev; }
    return { q, value: v };
  }
  const KEYS = ['fc', 'vc', 'tc', 'afc', 'avc', 'atc', 'mc'];

  function costs(spec) {
    const f = (msg) => fail('costs', msg);
    if (!spec || !Array.isArray(spec.q) || spec.q.length < 3) f('needs q: [...] with at least three quantities');
    const q = spec.q.map(Number);
    if (q.some((v) => !Number.isFinite(v))) f('q must be finite numbers');
    for (let i = 1; i < q.length; i++) if (!(q[i] > q[i - 1])) f(`q must strictly increase (entry ${i})`);
    let fc, vcRows, vcFn = null, mcUser = null, kind = 'table';
    if (Array.isArray(spec.tc)) {
      if (spec.tc.length !== q.length) f(`q has ${q.length} entries and tc has ${spec.tc.length}`);
      if (q[0] !== 0) f('a tc table must start at q = 0');
      if (spec.tc.some((v) => !Number.isFinite(v) || v < 0)) f('a cost cannot be negative');
      fc = spec.tc[0];
      vcRows = spec.tc.map((t) => t - fc);
      if (vcRows.some((v) => v < -1e-9)) f('tc cannot fall below its first value (the fixed cost)');
    } else if (typeof spec.fc === 'number' && Array.isArray(spec.vc)) {
      if (spec.vc.length !== q.length) f(`q has ${q.length} entries and vc has ${spec.vc.length}`);
      fc = spec.fc; vcRows = spec.vc.slice();
      if (!Number.isFinite(fc) || fc < 0 || vcRows.some((v) => !Number.isFinite(v) || v < 0)) f('a cost cannot be negative');
    } else if (typeof spec.fc === 'number' && typeof spec.vc === 'function') {
      kind = 'function';
      fc = spec.fc; vcFn = spec.vc; mcUser = typeof spec.mc === 'function' ? spec.mc : null;
      if (!Number.isFinite(fc) || fc < 0) f('a cost cannot be negative');
      vcRows = q.map((v) => vcFn(v));
      if (vcRows.some((v) => !Number.isFinite(v) || v < -1e-12)) f('a cost cannot be negative');
    } else f('give { q, tc }, { q, fc, vc: [...] } or { q, fc, vc: (q) => number }');

    const S = { kind, fc, q };
    const tcRows = kind === 'table' && Array.isArray(spec.tc) ? spec.tc.slice() : vcRows.map((v) => fc + v);
    S.rows = q.map((qq, i) => ({
      q: qq, fc, vc: vcRows[i], tc: tcRows[i],
      afc: qq > 0 ? fc / qq : null, avc: qq > 0 ? vcRows[i] / qq : null, atc: qq > 0 ? tcRows[i] / qq : null,
    }));
    S.steps = [];
    for (let i = 0; i < q.length - 1; i++) {
      const dQ = q[i + 1] - q[i], dTC = tcRows[i + 1] - tcRows[i];
      S.steps.push({ from: q[i], to: q[i + 1], at: (q[i] + q[i + 1]) / 2, dQ, dTC, mc: dTC / dQ });
    }
    S.row = (qq) => S.rows.find((r) => r.q === qq);

    const qFirst = q[0], qLast = q[q.length - 1], pos = S.rows.filter((r) => r.q > 0);
    if (pos.length < 2) f('needs at least two quantities above 0');
    const qPos = pos[0].q;
    let fns, mcFrom, mcTo;
    const lowest = (vals) => { let b = 0; for (let i = 1; i < vals.length; i++) if (vals[i] < vals[b] && !near(vals[i], vals[b])) b = i; return b; };
    if (kind === 'table') {
      // AVC through the rows, flat at its own lowest row and with slope FC/q^2 where ATC is lowest (so ATC is flat there);
      // ATC = AVC + AFC; VC = q AVC; MC through the midpoints and the two minimum rows, so it crosses each U at its bottom.
      const qs = pos.map((r) => r.q), avcV = pos.map((r) => r.avc), atcV = pos.map((r) => r.atc);
      const ia = lowest(avcV), it = lowest(atcV), last = qs.length - 1;
      const slopes = {};
      const aInt = ia > 0 && ia < last, tInt = it > 0 && it < last;
      let aKnot = aInt, tKnot = tInt;
      if (aInt && tInt && ia === it) { console.warn('MICRO.costs: AVC and ATC are lowest at the same row; MC goes through the ATC minimum only'); aKnot = false; }
      // MC first (through the midpoints and the two minimum rows, continued along its end slope to the last row), then AVC's slope at
      // every row is the one that makes the drawn TC's slope there equal MC: TC = FC + q AVC, so AVC' = (MC - AVC)/q. The two forced
      // cases above (0 at AVC's lowest row, FC/q^2 at ATC's) are instances, because MC meets AVC and ATC there.
      const kn = S.steps.map((s) => [s.at, s.mc]);
      const addKnot = (qq, vv) => { const k = kn.findIndex((p) => Math.abs(p[0] - qq) < 1e-9); if (k >= 0) kn[k] = [qq, vv]; else kn.push([qq, vv]); };
      if (tKnot) addKnot(qs[it], atcV[it]);
      if (aKnot) addKnot(qs[ia], avcV[ia]);
      kn.sort((a, b) => a[0] - b[0]);
      const mc0 = smooth(kn);
      const mc = (v) => (v > mc0.to ? mc0(mc0.to) + mc0.deriv(mc0.to) * (v - mc0.to) : v < mc0.from ? mc0(mc0.from) + mc0.deriv(mc0.from) * (v - mc0.from) : mc0(v));
      mcFrom = mc0.from; mcTo = qLast;
      const pts = qs.map((v, i) => [v, avcV[i]]);
      qs.forEach((v, i) => { slopes[i] = (mc(v) - avcV[i]) / v; });
      let avc = smooth(pts, { slopes, quiet: true });
      // ATC = AVC + AFC can wiggle where it is nearly flat (a cubic AVC bulges between two slopes); the segments beside ATC's lowest
      // row must slope down to it and up from it. When one does not, the neighbor row's slope is bent from MC's toward the one that
      // makes AVC' linear across the segment, by the least amount that removes the wiggle (the TC slope there then differs a little)
      if (tInt) {
        const grid = (a, b) => { const out = []; for (let k = 0; k <= 320; k++) out.push(a + (b - a) * k / 320); return out; };
        const bad = (g, side) => { const slopeOf = (v) => g.deriv(v) - fc / (v * v); return side < 0 ? grid(qs[it - 1], qs[it]).some((v) => slopeOf(v) > 1e-9) : grid(qs[it], qs[it + 1]).some((v) => slopeOf(v) < -1e-9); };
        for (const side of [-1, 1]) {
          const k = it + side;
          if (k === ia || !bad(avc, side)) continue;
          const dd = side < 0 ? (avcV[it] - avcV[k]) / (qs[it] - qs[k]) : (avcV[k] - avcV[it]) / (qs[k] - qs[it]);
          const s0 = slopes[k], s1 = 2 * dd - avc.slopes[it];
          let lo = 0, hi = 1;
          for (let i = 0; i < 40; i++) { const t = (lo + hi) / 2; if (bad(smooth(pts, { slopes: Object.assign({}, slopes, { [k]: s0 + (s1 - s0) * t }), quiet: true }), side)) lo = t; else hi = t; }
          slopes[k] = s0 + (s1 - s0) * Math.min(1, hi + 0.1 * (1 - hi));
          avc = smooth(pts, { slopes, quiet: true });
        }
      }
      const a0 = avc(qs[0]), s0 = avc.deriv(qs[0]);
      const avcExt = (v) => (v >= qs[0] ? avc(v) : Math.max(0, a0 + s0 * (v - qs[0])));
      fns = {
        fc: () => fc,
        vc: (v) => v * avcExt(v),
        tc: (v) => fc + v * avcExt(v),
        afc: (v) => fc / v,
        avc: (v) => avcExt(v),
        atc: (v) => avcExt(v) + fc / v,
        mc: (v) => mc(v),
      };
      S._smooth = { avc, mc: mc0 };
    } else {
      // the derivative of vc: central, and three-point one-sided at the two ends (so a cubic is exact everywhere)
      const mcFn = mcUser || ((v) => {
        const h = 1e-4 * Math.max(1, qLast - qFirst);
        if (v - h < qFirst) return (-3 * vcFn(qFirst) + 4 * vcFn(qFirst + h) - vcFn(qFirst + 2 * h)) / (2 * h);
        if (v + h > qLast) return (3 * vcFn(qLast) - 4 * vcFn(qLast - h) + vcFn(qLast - 2 * h)) / (2 * h);
        return (vcFn(v + h) - vcFn(v - h)) / (2 * h);
      });
      mcFrom = qFirst; mcTo = qLast;
      fns = {
        fc: () => fc,
        vc: (v) => vcFn(v),
        tc: (v) => fc + vcFn(v),
        afc: (v) => fc / v,
        avc: (v) => vcFn(v) / v,
        atc: (v) => (fc + vcFn(v)) / v,
        mc: mcFn,
      };
    }
    const dom = {
      fc: [qFirst, qLast], vc: [qFirst, qLast], tc: [qFirst, qLast],
      afc: [0, qLast], avc: [0, qLast], atc: [0, qLast], mc: [mcFrom, mcTo],
    };
    const drawn = { afc: qPos, avc: qPos, atc: qPos };   // the curves start at the first row above 0
    const tolQ = 1e-9 * Math.max(1, qLast);
    const key = (k, who) => { if (!KEYS.includes(k)) f(`${who}: no curve "${k}" (${KEYS.join(', ')})`); return k; };
    S.at = (k, v) => {
      key(k, 'at');
      const [a, b] = dom[k], avg = drawn[k] !== undefined;
      if (!(v >= a - tolQ && v <= b + tolQ) || (avg && !(v > 0))) return NaN;
      return fns[k](Math.min(b, Math.max(a, v)));
    };
    S.curve = (k) => { key(k, 'curve'); const to = dom[k][1], from = drawn[k] ?? dom[k][0]; return { fn: (v) => S.at(k, v), from, to }; };

    const MIN_KEYS = ['atc', 'avc', 'mc'];
    const minKey = (k) => { if (!MIN_KEYS.includes(k)) f(`min: no "${k}" (atc, avc or mc)`); return k; };
    S.min = (k) => {
      minKey(k);
      if (kind === 'table') {
        if (k === 'mc') { const i = lowest(S.steps.map((s) => s.mc)); return { q: S.steps[i].at, value: S.steps[i].mc }; }
        const i = lowest(pos.map((r) => r[k]));
        return { q: pos[i].q, value: pos[i][k] };
      }
      const a = drawn[k] ?? dom[k][0], b = dom[k][1];
      return minimize((v) => fns[k](v), a, b);
    };
    S.interiorMin = (k) => {
      const m = S.min(k);
      if (kind === 'table') {
        const list = k === 'mc' ? S.steps.map((s) => s.at) : pos.map((r) => r.q);
        return m.q === list[0] || m.q === list[list.length - 1] ? null : m;
      }
      const a = drawn[k] ?? dom[k][0], b = dom[k][1], e = 1e-6 * (b - a);
      return m.q - a < e || b - m.q < e ? null : m;
    };

    // step 2: price, output and profit
    S.breakEven = () => S.min('atc');
    S.shutDown = () => S.min('avc');
    S.tr = (p, v) => p * v;
    S.profit = (p, v) => (v === 0 ? -fc : (p - S.at('atc', v)) * v);
    // the q on the rising branch of the drawn MC (from its lowest point to the last row) where MC = p; NaN below that lowest point,
    // above the curve's top, or for no price
    S.qRising = (p) => {
      if (typeof p !== 'number' || Number.isNaN(p)) return NaN;
      const lo = S.min('mc').q, hi = mcTo, mc = fns.mc;
      const g = (v) => mc(v) - p;
      if (g(lo) > 1e-12 || g(hi) < -1e-12) return NaN;
      const N = 400;
      let a = null, b = null;
      for (let i = N; i >= 1; i--) {
        const x1 = lo + (hi - lo) * i / N, x0 = lo + (hi - lo) * (i - 1) / N;
        if (g(x0) <= 0 && g(x1) >= 0) { a = x0; b = x1; break; }
      }
      if (a === null) return lo;
      for (let k = 0; k < 100 && b - a > 1e-13; k++) { const c = (a + b) / 2; if (g(c) <= 0) a = c; else b = c; }
      return (a + b) / 2;
    };
    // the profit-maximizing output: 0 below the lowest AVC (the firm shuts down), else the rising branch of MC
    S.qAtPrice = (p) => {
      if (typeof p !== 'number' || Number.isNaN(p)) return NaN;
      if (p < S.min('avc').value - 1e-12) return 0;
      return S.qRising(p);
    };
    return S;
  }
  costs.fromProduction = (P, o = {}) => {
    if (!P || !Array.isArray(P.L) || !Array.isArray(P.Q)) fail('costs', 'fromProduction needs a MICRO.production');
    if (typeof o.fc !== 'number' || typeof o.wage !== 'number') fail('costs', 'fromProduction needs { fc, wage }');
    return costs({ q: P.Q.slice(), fc: o.fc, vc: P.L.map((l) => o.wage * l) });
  };
  MICRO.costs = costs;

  // ------------------------------------------------------------ step 3: straight curves, meeting points, envelopes, the industry
  MICRO.line = (pts) => {
    if (!Array.isArray(pts) || pts.length !== 2) fail('line', 'needs [[q0, p0], [q1, p1]]');
    const [[q0, p0], [q1, p1]] = pts;
    if (q0 === q1) fail('line', 'the two points have the same quantity');
    const slope = (p1 - p0) / (q1 - q0);
    return { slope, at: (v) => p0 + slope * (v - q0), q: (p) => (slope === 0 ? NaN : q0 + (p - p0) / slope) };
  };
  MICRO.meet = (fn, gn, [a, b]) => {
    const h = (v) => fn(v) - gn(v);
    let ha = h(a), hb = h(b);
    if (ha === 0) return a;
    if (hb === 0) return b;
    if (Math.sign(ha) === Math.sign(hb) || Number.isNaN(ha) || Number.isNaN(hb)) fail('meet', `the two curves do not cross on [${a}, ${b}]`);
    for (let k = 0; k < 200 && b - a > 1e-13; k++) {
      const c = (a + b) / 2, hc = h(c);
      if (hc === 0) return c;
      if (Math.sign(hc) === Math.sign(ha)) { a = c; ha = hc; } else { b = c; hb = hc; }
    }
    return (a + b) / 2;
  };
  MICRO.lowerEnvelope = (fns, [q0, q1]) => {
    const which = (v) => {
      if (!(v >= q0 && v <= q1)) return -1;
      let best = -1, bv = Infinity;
      fns.forEach((g, i) => { const y = g(v); if (!Number.isNaN(y) && y < bv) { bv = y; best = i; } });
      return best;
    };
    const f = (v) => { const i = which(v); return i < 0 ? NaN : fns[i](v); };
    f.which = which;
    return f;
  };
  MICRO.industrySupply = (S, n) => {
    if (!(n > 0)) fail('industrySupply', 'needs a number of firms above 0');
    const q = (p) => n * S.qAtPrice(p);
    const pFrom = S.shutDown().value, pTo = S.at('mc', S.curve('mc').to);
    return { q, param: (p) => [q(p), p], pFrom, pTo, t: [pFrom, pTo] };
  };

  // ------------------------------------------------------------ Node: the pure helpers only
  const PURE = ['COLORS', 'fmt', 'fmtCol', 'fmtTex', 'smooth', 'production', 'costs', 'line', 'meet', 'lowerEnvelope', 'industrySupply'];
  if (typeof window === 'undefined') {
    if (typeof module !== 'undefined' && module.exports) { const out = {}; for (const k of PURE) out[k] = MICRO[k]; module.exports = out; }
    return;
  }

  // ------------------------------------------------------------ browser parts: shared bits
  const WHITE = '#FFFFFF', GRAY = COLORS.axis, TRUTH = COLORS.truth, GUESS = COLORS.guess;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const dst = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const ui = (scene) => scene.uiScale || 1;
  const own = (scene, a) => { a.scene = scene; return a; };
  const pxW = (scene, v) => v * ui(scene) / scene.cam.s;               // CSS px (x uiScale) in world units
  // an Anim made when it begins (it looks at the stage as it is then); its runTime is fixed when it is made
  function lazy(scene, runTime, make) {
    let inner = null;
    return own(scene, new E.Anim({ runTime, rateFunc: E.rate.linear }, {
      begin: (sc) => { inner = make() || null; if (inner) { inner.scene = inner.scene || sc || scene; inner.begin(sc || scene); } },
      update: (t) => { if (inner) inner.update(t); },
      finish: () => { if (inner) inner.finish(); },
    }));
  }
  const fadeOnStage = (scene, ms, runTime = 0.5) => lazy(scene, runTime, () => {
    const on = [...new Set(ms().filter((m) => m && m.scene))];
    return on.length ? E.AnimGroup(on.map((m) => E.FadeOut(m, { runTime }))) : null;
  });
  // a plain Anim whose finish() sets the final state
  const anim = (scene, runTime, hooks, opts = {}) => own(scene, new E.Anim(Object.assign({ runTime }, opts), hooks));
  const sizeCache = new Map();
  const measureTex = (content, size) => {
    const key = size + '|' + content;
    if (!sizeCache.has(key)) {
      if (sizeCache.size > 800) sizeCache.clear();
      const m = W.measure(content, { tex: true, size });
      if (!document.fonts || document.fonts.status === 'loaded') sizeCache.set(key, m);
      return m;
    }
    return sizeCache.get(key);
  };
  const half = (m, ux, uy) => Math.abs(ux) * m.w / 2 + Math.abs(uy) * m.h / 2;
  const dashOf = (d) => (d == null || d === false ? null : Array.isArray(d) ? d.join(' ') : String(d));
  const plain = (s) => String(s).replace(/\\mathrm\{([^}]*)\}/g, '$1').replace(/\\[a-zA-Z]+/g, ' ').replace(/[{}$^_]/g, '').replace(/\s+/g, ' ').trim();
  const point = (p) => (typeof p === 'function' ? p() : p);
  const DIRS = { up: 90, down: -90, left: 180, right: 0, upright: 45, upleft: 135, downleft: -135, downright: -45 };
  const dirDeg = (d, auto = 45) => (d === 'auto' || d == null ? auto : typeof d === 'string' ? DIRS[d] ?? auto : d);
  const keyTex = (k) => `\\mathrm{${String(k).toUpperCase()}}`;
  const TOTALS = new Set(['fc', 'vc', 'tc', 'tr', 'tp']);

  // a segment clipped to a box [x0, y0, x1, y1] (Liang-Barsky): its two ends, or null
  function clipSeg(a, b, box) {
    const [x0, y0, x1, y1] = box, dx = b[0] - a[0], dy = b[1] - a[1];
    let t0 = 0, t1 = 1;
    for (const [p, q] of [[-dx, a[0] - x0], [dx, x1 - a[0]], [-dy, a[1] - y0], [dy, y1 - a[1]]]) {
      if (Math.abs(p) < 1e-15) { if (q < -1e-9) return null; continue; }
      const r = q / p;
      if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; } else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [[a[0] + t0 * dx, a[1] + t0 * dy], [a[0] + t1 * dx, a[1] + t1 * dy]];
  }
  // a polyline (null = a gap) clipped to a box: the runs inside it
  function clipRuns(pts, box) {
    const [x0, y0, x1, y1] = box, runs = [];
    const inb = (p) => p[0] >= x0 - 1e-9 && p[0] <= x1 + 1e-9 && p[1] >= y0 - 1e-9 && p[1] <= y1 + 1e-9;
    let cur = null;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], a = i > 0 ? pts[i - 1] : null;
      if (!p) { cur = null; continue; }
      if (!a) { if (inb(p)) { cur = [p]; runs.push(cur); } else cur = null; continue; }
      const seg = clipSeg(a, p, box);
      if (!seg) { cur = null; continue; }
      if (!cur || dst(cur[cur.length - 1], seg[0]) > 1e-9) { cur = [seg[0]]; runs.push(cur); }
      cur.push(seg[1]);
      if (dst(seg[1], p) > 1e-9) cur = null;
    }
    return runs;
  }

  let classes = null;
  const cls = () => classes || (classes = {
    // several runs of one stroke; a draw-on reveals them in order, by length
    Runs: class extends E.PathMob {
      constructor(o) { super([[0, 0], [0, 0]], o); this.runs = []; }
      center() { let x = 0, y = 0, n = 0; for (const r of this.runs) for (const p of r) { const q = this.toScreen(p); x += q[0]; y += q[1]; n++; } return n ? [x / n, y / n] : [0, 0]; }
      draw() {
        const el = this.el, [t0, t1] = this.partial, r2 = (v) => Math.round(v * 100) / 100;
        const sr = this.runs.filter((r) => r.length > 1).map((r) => r.map((p) => this.toScreen(p)));
        const lens = sr.map((r) => G.pathLength(r)), total = lens.reduce((s, v) => s + v, 0);
        const full = t0 <= 0 && t1 >= 1;
        let d = '', acc = 0;
        sr.forEach((r, i) => {
          const a = acc, b = acc + lens[i];
          acc = b;
          let pts = r;
          if (!full) {
            const lo = Math.max(a, t0 * total), hi = Math.min(b, t1 * total);
            if (hi <= lo) return;
            pts = G.slicePath(r, lo - a, hi - a);
          }
          pts.forEach((p, k) => { d += (k ? 'L' : 'M') + r2(p[0]) + ' ' + r2(p[1]); });
        });
        el.setAttribute('d', d || 'M0 0');
        this.applyStyle(el);
        if (!d) el.setAttribute('opacity', 0);
      }
    },
    // a label that can be hidden for a frame (vis 0) without touching the opacity that fades use
    VLabel: class extends E.Label {
      constructor(c, o) { super(c, o); this.vis = 1; }
      draw(sc) { super.draw(sc); this.el.style.opacity = this.style.opacity * this.vis; }
    },
    // a gray-framed chip (the cursor's compare and chip): KaTeX, or plain text that goes through the lesson's tint list
    Chip: class extends E.Label {
      constructor(c, o) { super(c, o); this.vis = 1; }
      createEl() {
        const el = super.createEl();
        Object.assign(el.style, { border: `1.5px solid ${GRAY}`, borderRadius: '8px', background: 'rgba(0,0,0,0.55)', whiteSpace: 'nowrap' });
        return el;
      }
      render(el) {
        el = el || this.el;
        if (!this.isText) { super.render(el); return; }
        el.innerHTML = chipHTML(this.content);
        this.leaves = null;
      }
      draw(sc) { const u = (sc && sc.uiScale) || 1; this.el.style.padding = `${4 * u}px ${10 * u}px`; super.draw(sc); this.el.style.opacity = this.style.opacity * this.vis; }
    },
    // words with $KaTeX$ between dollar signs (an axis title), revealed word by word
    Words: class extends E.Label {
      constructor(c, o) { super(c, Object.assign({}, o, { text: true })); this.vis = 1; }
      createEl() { const el = super.createEl(); el.style.lineHeight = '1.3'; return el; }
      render(el) {
        el = el || this.el;
        el.innerHTML = '';
        for (const part of String(this.content).split(/(\$[^$]+\$)/)) {
          if (!part) continue;
          if (part.length > 2 && part[0] === '$' && part[part.length - 1] === '$') {
            const sp = document.createElement('span');
            try { katex.render(part.slice(1, -1), sp, { throwOnError: false, output: 'html' }); } catch (e) { sp.textContent = part; }
            el.appendChild(sp);
          } else for (const w of part.split(/(\s+)/)) { if (!w) continue; const sp = document.createElement('span'); sp.textContent = w; el.appendChild(sp); }
        }
        this.leaves = null;
      }
      draw(sc) { super.draw(sc); this.el.style.opacity = this.style.opacity * this.vis; }
    },
  });
  const wlabel = (c, o) => new (cls().Words)(c, o);
  const chipMob = (c, o) => new (cls().Chip)(c, o);
  // plain text with the lesson's tint list applied (a "$" is plain text here, never the start of a formula)
  const chipHTML = (text) => {
    const t = String(text).replace(/\$/g, '\uE000'), pl = window.player, tints = window.P && pl && pl.tintList ? pl.tintList() : [];
    const html = window.P ? window.P.tint.captionHTML(t, tints) : t.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return html.replace(/\uE000/g, '$');
  };
  const runsMob = (o) => new (cls().Runs)(o);
  const vlabel = (c, o) => new (cls().VLabel)(c, o);
  // a label that sits `gap` px from a world point in a screen direction (degrees, y up), clear of its own size
  function placed(scene, content, at, dir, o = {}) {
    const lab = vlabel(content, { at, size: o.size ?? 17, color: o.color ?? WHITE, z: o.z ?? 9, align: 'center', valign: 'middle' });
    lab.addUpdater(() => {
      const d = (typeof dir === 'function' ? dir() : dir) * Math.PI / 180, ux = Math.cos(d), uy = Math.sin(d);
      const m = measureTex(lab.content, lab.size * ui(scene)), off = (o.gap ?? 9) * ui(scene) + half(m, ux, uy);
      lab.dx = ux * off; lab.dy = -uy * off;
    });
    return lab;
  }
  // a point as the world point of a data point: [q, c] or a function returning it, through the axes' map
  const colorOf = (key, o) => o.color ?? COLORS[key] ?? WHITE;

  // ------------------------------------------------------------ axes
  function niceStep(range) {
    const raw = range / 8, e = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / e;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e;
  }
  const tickSpec = (t, win) => {
    if (Array.isArray(t)) return { list: t.slice() };
    const every = (t && t.every) || niceStep(win[1] - win[0]);
    return { every, label: (t && t.label) || 1 };
  };
  const tickValues = (spec, [lo, hi]) => {
    if (spec.list) return spec.list.filter((v) => v >= lo - 1e-9 && v <= hi + 1e-9 && Math.abs(v) > 1e-12).map((v) => ({ v, num: true }));
    const out = [];
    for (let k = Math.ceil(lo / spec.every - 1e-9); k * spec.every <= hi + 1e-9; k++) {
      const v = clean(k * spec.every);
      if (Math.abs(v) < 1e-12) continue;
      out.push({ v, num: k % spec.label === 0 });
    }
    return out;
  };

  function axes(scene, opts) {
    const st = Object.assign({ id: 'ax', box: [0, 0, 10, 6], money: true, qTitle: '', cTitle: '', grid: false, cBreak: false, size: null, color: GRAY, z: 2 }, opts || {});
    if (!Array.isArray(st.q) || !Array.isArray(st.c)) fail('axes', 'needs q: [q0, q1] and c: [c0, c1]');
    if (!(st.q[1] > st.q[0]) || !(st.c[1] > st.c[0])) fail('axes', 'each window runs from a smaller to a larger number');
    for (const [k, t] of [['qTitle', st.qTitle], ['cTitle', st.cTitle]]) if (String(t).length > 32) fail('axes', `${k} is more than 32 characters`);
    const ax = { id: st.id };
    const state = { box: st.box.slice(), q: st.q.slice(), c: st.c.slice(), qLab: true, specQ: tickSpec(st.qTicks, st.q), specC: tickSpec(st.cTicks, st.c) };
    const numSize = () => st.size ?? (scene.size.w < 700 ? 13 : 15);
    const children = [];
    ax.children = children;
    // ---- the map
    const mapPt = (p) => {
      const [x0, y0, x1, y1] = state.box, [q0, q1] = state.q, [c0, c1] = state.c;
      return [x0 + (p[0] - q0) / (q1 - q0) * (x1 - x0), y0 + (p[1] - c0) / (c1 - c0) * (y1 - y0)];
    };
    ax.w = (p) => (typeof p === 'function' ? () => mapPt(p()) : mapPt(p));
    ax.d = (p) => {
      const [x0, y0, x1, y1] = state.box, [q0, q1] = state.q, [c0, c1] = state.c;
      return [q0 + (p[0] - x0) / (x1 - x0) * (q1 - q0), c0 + (p[1] - y0) / (y1 - y0) * (c1 - c0)];
    };
    ax.box = () => state.box.slice();
    ax.window = () => ({ q: state.q.slice(), c: state.c.slice() });
    ax.scene = scene;
    // ---- axis lines, grid, ticks, numbers, titles
    const line = (a, b) => { const m = new E.PathMob([[0, 0], [1, 0]], { stroke: st.color, width: 2, z: st.z, cap: 'butt' }); m.addUpdater(() => { m.pts = [a(), b()]; }); return m; };
    const lineQ = line(() => [state.box[0], state.box[1]], () => [state.box[2], state.box[1]]);
    const BREAK = 19;                                                    // px: where the cost axis starts above the zigzag
    const lineC = line(() => [state.box[0], state.box[1] + (st.cBreak ? pxW(scene, BREAK) : 0)], () => [state.box[0], state.box[3]]);
    // an axis-break mark (cBreak): the foot of the cost axis zigzags, so a window that starts above $0 cannot pass for one that starts at 0
    let brk = null;
    if (st.cBreak) {
      brk = new E.PathMob([[0, 0], [1, 0]], { stroke: st.color, width: 2, z: st.z, cap: 'round', join: 'round', attrs: { 'data-axis-break': st.id } });
      brk.addUpdater(() => {
        const o = [state.box[0], state.box[1]], up = (dy, dx = 0) => [o[0] + pxW(scene, dx), o[1] + pxW(scene, dy)];
        brk.pts = [up(0), up(5), up(8, -5), up(13, 5), up(BREAK - 3, -5), up(BREAK)];
      });
    }
    let grid = null;
    if (st.grid) {
      const gs = Object.assign({ opacity: 0.15 }, st.grid === true ? {} : st.grid);
      grid = runsMob({ stroke: st.color, width: 1, strokeOpacity: gs.opacity, z: st.z - 1, cap: 'butt' });
      grid.addUpdater(() => {
        const runs = [], [x0, y0, x1, y1] = state.box;
        for (const e of pools.q.values()) { const p = mapPt([e.v, state.c[0]]); runs.push([[p[0], y0], [p[0], y1]]); }
        for (const e of pools.c.values()) { const p = mapPt([state.q[0], e.v]); runs.push([[x0, p[1]], [x1, p[1]]]); }
        grid.runs = runs;
      });
    }
    const pools = { q: new Map(), c: new Map() };
    const numTex = (axis, v) => (axis === 'c' && st.money ? '\\$' : '') + CH10.num(v, { dp: 2, tex: true });
    const makeEntry = (axis, v, num) => {
      const e = { v, axis, op: 1, tick: null, num: null };
      e.tick = new E.PathMob([[0, 0], [1, 0]], { stroke: st.color, width: 2, z: st.z, cap: 'butt' });
      e.tick.addUpdater(() => {
        const p = mapPt(axis === 'q' ? [v, state.c[0]] : [state.q[0], v]), h = pxW(scene, 5);
        e.tick.pts = axis === 'q' ? [p, [p[0], p[1] - h]] : [p, [p[0] - h, p[1]]];
        e.tick.style.strokeOpacity = e.op;
      });
      if (num) {
        e.num = vlabel(numTex(axis, v), { at: () => mapPt(axis === 'q' ? [v, state.c[0]] : [state.q[0], v]), size: numSize(), color: GRAY, z: st.z + 1 });
        e.num.addUpdater(() => {
          e.num.size = numSize();
          const m = measureTex(e.num.content, e.num.size * ui(scene)), u = ui(scene);
          e.num.dx = axis === 'q' ? 0 : -(6 * u + m.w / 2);
          e.num.dy = axis === 'q' ? 6 * u + m.h / 2 : 0;
          e.num.vis = (axis === 'q' && !state.qLab) || thin().has(e) ? 0 : e.op;
        });
      }
      return e;
    };
    const fill = (axis) => {
      const spec = axis === 'q' ? state.specQ : state.specC, win = axis === 'q' ? state.q : state.c;
      for (const { v, num } of tickValues(spec, win)) if (!pools[axis].has(v)) pools[axis].set(v, makeEntry(axis, v, num));
    };
    fill('q'); fill('c');
    // numbers that would touch each other or the corner's 0 are thinned, nearest the corner first
    let thinned = new Set(), thinKey = null;
    const rectOf = (e, u) => {
      const q = scene.cam.toScreen(mapPt(e.axis === 'q' ? [e.v, state.c[0]] : [state.q[0], e.v])), m = measureTex(e.num.content, numSize() * u);
      return e.axis === 'q' ? { x: q[0] - m.w / 2 - 3 * u, y: q[1] + 6 * u, w: m.w + 6 * u, h: m.h } : { x: q[0] - 6 * u - m.w, y: q[1] - m.h / 2 + 2 * u, w: m.w, h: m.h - 4 * u };
    };
    const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    function thin() {
      const c = scene.cam, u = ui(scene);
      const key = [c.cx, c.cy, c.s, c.ox, c.oy, u, numSize(), state.box.join(), state.q.join(), state.c.join(), pools.q.size, pools.c.size, zero ? zeroOn() : '', document.fonts ? document.fonts.status : ''].join('|');
      if (key === thinKey) return thinned;
      thinKey = key; thinned = new Set();
      const kept = [];
      if (zero && zeroOn()) { const m = measureTex('0', numSize() * u), q = scene.cam.toScreen(mapPt([state.q[0], state.c[0]])); kept.push({ x: q[0] - 5 * u - m.w, y: q[1] + 5 * u, w: m.w, h: m.h }); }
      for (const axis of ['q', 'c']) {
        const list = [...pools[axis].values()].filter((e) => e.num).sort((a, b) => a.v - b.v);
        for (const e of list) { const r = rectOf(e, u); if (kept.some((k) => hits(k, r))) thinned.add(e); else kept.push(r); }
      }
      return thinned;
    }
    let zero = null;
    // the corner "0" belongs to the quantity axis: it shows only while that axis has numbers (qTicks: [] draws none)
    const zeroOn = () => !(state.specQ.list && !state.specQ.list.length);
    if (state.q[0] === 0 && state.c[0] === 0) {
      zero = vlabel('0', { at: () => mapPt([state.q[0], state.c[0]]), size: numSize() + 0, color: GRAY, z: st.z + 1 });
      zero.addUpdater(() => { const m = measureTex('0', numSize() * ui(scene)), u = ui(scene); zero.size = numSize(); zero.dx = -(5 * u + m.w / 2); zero.dy = 5 * u + m.h / 2; zero.vis = zeroOn() ? 1 : 0; });
    }
    const title = (text, place) => {
      if (!text) return null;
      const l = wlabel(text, { at: () => mapPt(place.at()), size: numSize() + 2, color: WHITE, z: st.z + 2, align: place.align, valign: place.valign });
      l.addUpdater(() => { l.size = numSize() + 2; const [dx, dy] = place.off(l, ui(scene)); l.dx = dx; l.dy = dy; if (place.hideWhen) l.vis = place.hideWhen() ? 0 : 1; });
      return l;
    };
    const qTitle = title(st.qTitle, {
      at: () => [(state.q[0] + state.q[1]) / 2, state.c[0]], align: 'center', valign: 'top',
      off: (l, u) => [0, 6 * u + measureTex('0', numSize() * u).h + 8 * u], hideWhen: () => !state.qLab,
    });
    const cTitle = title(st.cTitle, { at: () => [state.q[0], state.c[1]], align: 'left', valign: 'bottom', off: (l, u) => [0, -8 * u] });
    const own3 = () => [lineQ, lineC, brk, grid, zero, qTitle, cTitle].filter(Boolean);
    const poolMobs = () => [...pools.q.values(), ...pools.c.values()].flatMap((e) => [e.tick, e.num]).filter(Boolean);
    const myMobs = () => [...own3(), ...poolMobs()];
    Object.defineProperty(ax, 'mobs', { get: () => [...myMobs(), ...children.flatMap((c) => c.mobs || [])], enumerable: true });
    ax.own = myMobs;
    // every tick: its axis, value, number text (null when it has none) and whether that number is showing now
    ax.ticks = () => [...pools.q.values(), ...pools.c.values()].map((e) => ({ axis: e.axis, v: e.v, text: e.num ? e.num.content : null, shown: !!e.num && e.num.vis > 0 && e.op > 0 }));
    const onStage = () => lineQ.scene != null;
    // ---- show / hide
    ax.show = (so = {}) => {
      const parts = so.parts || ['axes', 'ticks', 'numbers', 'titles'], rt = so.runTime ?? 1;
      const has = (p) => parts.includes(p);
      const total = rt + (has('ticks') ? 0.4 : 0) + (has('numbers') ? 0.4 : 0) + (has('titles') ? 0.4 : 0);
      return lazy(scene, Math.max(0.01, total), () => {
        const steps = [];
        if (grid && has('axes')) steps.push(E.FadeIn(grid, { runTime: 0.4 }));
        if (has('axes')) steps.push(E.AnimGroup([E.Create(lineQ, { runTime: rt }), E.Create(lineC, { runTime: rt }), ...(brk ? [E.Create(brk, { runTime: rt })] : [])]));
        const entries = [...pools.q.values(), ...pools.c.values()];
        if (has('ticks') && entries.length) steps.push(E.LaggedStart(entries.map((e) => E.Create(e.tick, { runTime: 0.3 })), { lagRatio: 0.1 }));
        if (has('numbers')) { const ns = [...(zero ? [zero] : []), ...entries.map((e) => e.num).filter(Boolean)]; if (ns.length) steps.push(E.LaggedStart(ns.map((l) => E.Write(l, { runTime: 0.3 })), { lagRatio: 0.1 })); }
        if (has('titles')) { const ts = [qTitle, cTitle].filter(Boolean); if (ts.length) steps.push(E.AnimGroup(ts.map((l) => E.Write(l, { runTime: 0.5 })))); }
        return steps.length ? E.Succession(steps) : null;
      });
    };
    // like every kit's hide(): everything the axes own, curves and marks included
    ax.hide = () => fadeOnStage(scene, () => ax.mobs, 0.5);
    // ---- the numbers and the title of the quantity axis, on or off (a stacked pair of panels shows them once)
    ax.qLabels = (on) => { state.qLab = !!on; scene.requestRender(); return ax; };
    ax.qLabelsOn = () => state.qLab;
    // ---- a new window: everything drawn from data follows; old ticks fade as new ones write
    ax.setWindow = (w = {}, so = {}) => {
      const rt = so.runTime ?? 1.2;
      let from = null, to = null, newVals = null, oldOnly = [], newOnly = [], fresh = [];
      return anim(scene, rt, {
        begin: () => {
          from = { q: state.q.slice(), c: state.c.slice() };
          to = { q: (w.q || state.q).slice(), c: (w.c || state.c).slice() };
          const keep = (spec, win) => { if (spec.list) return spec; const n = (win[1] - win[0]) / spec.every; return n > 24 || n < 2 ? { every: niceStep(win[1] - win[0]), label: spec.label } : spec; };
          const sq = w.qTicks ? tickSpec(w.qTicks, to.q) : keep(state.specQ, to.q);
          const sc = w.cTicks ? tickSpec(w.cTicks, to.c) : keep(state.specC, to.c);
          newVals = { q: new Map(tickValues(sq, to.q).map((t) => [t.v, t])), c: new Map(tickValues(sc, to.c).map((t) => [t.v, t])) };
          state.specQ = sq; state.specC = sc;
          oldOnly = []; newOnly = []; fresh = [];
          for (const axis of ['q', 'c']) {
            for (const [v, e] of pools[axis]) if (!newVals[axis].has(v)) oldOnly.push(e);
            for (const [v, t] of newVals[axis]) {
              if (!pools[axis].has(v)) { const e = makeEntry(axis, v, t.num); e.op = 0; pools[axis].set(v, e); newOnly.push(e); fresh.push(e); }
            }
          }
          if (onStage()) for (const e of fresh) scene.add(...[e.tick, e.num].filter(Boolean));
        },
        update: (a) => {
          for (const k of [0, 1]) { state.q[k] = lerp(from.q[k], to.q[k], a); state.c[k] = lerp(from.c[k], to.c[k], a); }
          for (const e of oldOnly) e.op = 1 - a;
          for (const e of newOnly) e.op = a;
        },
        finish: () => {
          state.q = to.q.slice(); state.c = to.c.slice();
          for (const e of oldOnly) { for (const m of [e.tick, e.num]) if (m && m.scene) scene.remove(m); pools[e.axis].delete(e.v); }
          for (const e of newOnly) e.op = 1;
          scene.requestRender();
        },
      });
    };
    // ---- the plot area slides and scales to a new world box with everything on it
    ax.moveTo = (box, so = {}) => {
      const rt = so.runTime ?? 1.2;
      let from = null;
      return anim(scene, rt, {
        begin: () => { from = state.box.slice(); },
        update: (a) => { state.box = from.map((v, i) => lerp(v, box[i], a)); },
        finish: () => { state.box = box.slice(); scene.requestRender(); },
      });
    };
    ax.region = (pad = 0.6) => {
      const [x0, y0, x1, y1] = state.box;
      return [x0 - pad - 0.5, y0 - pad - (st.qTitle && state.qLab ? 0.7 : 0.3), x1 + pad, y1 + pad + (st.cTitle ? 0.35 : 0)];
    };
    ax.destroy = () => { scene.remove(...ax.mobs); };
    ax.numSize = numSize;
    ax.z = st.z;

    // ---- curves
    // the sources a curve can be drawn from, as { fn(q) -> c, from, to, knots: [q...] }
    const sourceOf = (src, o) => {
      if (typeof src === 'string') {
        if (o.schedule) {
          const S = o.schedule, cv = S.curve(src);
          const knots = [...S.rows.map((r) => r.q), ...S.steps.map((s) => s.at)];
          if (S.kind === 'function') for (const k of ['atc', 'avc', 'mc']) { const m = S.min(k); if (m) knots.push(m.q); }
          return { fn: cv.fn, from: cv.from, to: cv.to, knots };
        }
        if (o.production) { const P = o.production, cv = P.curve(src); return { fn: cv.fn, from: cv.from, to: cv.to, knots: [...P.L, ...P.steps.map((s) => s.at)] }; }
        fail('axes', `curve("${src}") needs opts.schedule or opts.production`);
      }
      if (typeof src === 'function') {
        const from = o.from ?? src.from, to = o.to ?? src.to;
        if (!Number.isFinite(from) || !Number.isFinite(to)) fail('axes', 'a function curve needs from and to (on the function or in the options)');
        return { fn: src, from, to, knots: src.knots ? src.knots.map((k) => k[0]) : [] };
      }
      if (Array.isArray(src)) { const f = smooth(src); return { fn: f, from: f.from, to: f.to, knots: f.knots.map((k) => k[0]) }; }
      if (src && typeof src.param === 'function') return { param: src.param, t: src.t.slice() };
      return fail('axes', 'a curve source is a schedule key, a function, an array of [q, c] points or { param, t }');
    };
    const samplePts = (S0, o, n) => {
      if (S0.param) {
        const [t0, t1] = S0.t, out = [];
        for (let i = 0; i <= n; i++) { const p = S0.param(lerp(t0, t1, i / n)); out.push(p && Number.isFinite(p[0]) && Number.isFinite(p[1]) ? p : null); }
        return out;
      }
      const from = Math.max(S0.from, val(o.from) ?? S0.from), to = Math.min(S0.to, val(o.to) ?? S0.to);
      const xs = new Set();
      for (let i = 0; i <= n; i++) xs.add(clean(lerp(from, to, i / n)));
      for (const k of S0.knots || []) if (k >= from - 1e-12 && k <= to + 1e-12) xs.add(clean(k));
      return [...xs].sort((a, b) => a - b).map((q) => { const c = S0.fn(q); return Number.isFinite(c) ? [q, c] : null; });
    };
    ax.curve = (src, o = {}) => {
      const key = typeof src === 'string' ? src : null;
      const live = !!o.live && typeof src === 'function';
      const st2 = Object.assign({ width: 3, opacity: 1, samples: live ? 120 : 160, z: 5, dash: null }, o);
      // live: a function curve re-sampled every frame, with from / to that may be functions too (it may read the lesson's state)
      let S0 = live ? { fn: (q) => src(q), get from() { return Number(val(o.from ?? src.from)); }, get to() { return Number(val(o.to ?? src.to)); }, knots: [] } : sourceOf(src, st2);
      let morph = null;                                                   // { a, b, t } while morphTo runs
      const color = colorOf(key, st2);
      const C = {};
      const mob = runsMob({ stroke: color, width: st2.width, opacity: st2.opacity, dash: dashOf(st2.dash), z: st2.z });
      const dataPts = () => {
        if (!morph) return samplePts(S0, st2, st2.samples);
        const { a, b, t } = morph;
        return a.map((p, i) => (p && b[i] ? [lerp(p[0], b[i][0], t), lerp(p[1], b[i][1], t)] : t < 0.5 ? p : b[i]));
      };
      mob.addUpdater(() => {
        const pts = dataPts().map((p) => (p ? mapPt(p) : null));
        mob.runs = clipRuns(pts, state.box);
      });
      if (live) {
        // a live curve notices a change in what its function reads, within a frame, even when nothing else asks for a render; the
        // check stops when the curve leaves the stage (hide())
        let polling = false, last = '';
        const sig = () => { const f = S0.from, t = S0.to; let sg = f + '|' + t; for (let i = 0; i <= 16; i++) { const y = S0.fn(f + (t - f) * i / 16); sg += '|' + (Number.isFinite(y) ? Math.round(y * 1e6) : 'x'); } return sg; };
        const poll = () => { if (!mob.scene) { polling = false; return; } const sg = sig(); if (sg !== last) { last = sg; scene.requestRender(); } requestAnimationFrame(poll); };
        mob.addUpdater(() => { if (!polling) { polling = true; last = sig(); requestAnimationFrame(poll); } });
      }
      const labelText = st2.label === false || st2.label === '' ? null : st2.label ?? (key ? keyTex(key) : null);
      let label = null, curColor = color;
      const mkLabel = (text) => {
        const label = vlabel(text, { size: 18, color: st2.labelColor ?? curColor, z: st2.z + 1 });
        const lastPt = () => { const rs = mob.runs; if (!rs.length) return null; const r = rs[rs.length - 1]; return r[r.length - 1]; };
        label.at = () => { if (st2.labelAt !== undefined && !S0.param) { const c = S0.fn(st2.labelAt); return Number.isFinite(c) ? mapPt([st2.labelAt, c]) : [0, 0]; } return lastPt() || [0, 0]; };
        label.addUpdater(() => {
          const rs = mob.runs, u = ui(scene);
          let dir = 45;
          if (rs.length) {
            let a, b;
            if (st2.labelAt !== undefined && !S0.param) { const e = 1e-3 * (state.q[1] - state.q[0]), p0 = mapPt([st2.labelAt - e, S0.fn(st2.labelAt - e)]), p1 = mapPt([st2.labelAt + e, S0.fn(st2.labelAt + e)]); a = scene.cam.toScreen(p0); b = scene.cam.toScreen(p1); }
            else { const r = rs[rs.length - 1]; a = scene.cam.toScreen(r[Math.max(0, r.length - 2)]); b = scene.cam.toScreen(r[r.length - 1]); }
            const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1;
            if (st2.labelAt !== undefined && !S0.param) { let nx = -dy / L, ny = dx / L; if (ny > 0) { nx = -nx; ny = -ny; } dir = Math.atan2(-ny, nx) * 180 / Math.PI; }
            else dir = Math.atan2(-dy / L, dx / L) * 180 / Math.PI;
          }
          if (st2.labelDir !== undefined) dir = dirDeg(st2.labelDir);
          const d = dir * Math.PI / 180, ux = Math.cos(d), uy = Math.sin(d), m = measureTex(label.content, label.size * u), off = 10 * u + half(m, ux, uy);
          label.dx = ux * off; label.dy = -uy * off;
          label.vis = rs.length ? 1 : 0;
        });
        return label;
      };
      if (labelText) label = mkLabel(labelText);
      C.mob = mob;
      Object.defineProperty(C, 'label', { get: () => label, enumerable: true });
      Object.defineProperty(C, 'mobs', { get: () => [mob, label].filter(Boolean), enumerable: true });
      C.fn = (q) => (S0.fn ? S0.fn(q) : NaN);
      C.at = (q) => C.fn(q);
      C.point = (q) => () => mapPt([q, C.fn(q)]);
      C.show = (so = {}) => lazy(scene, (so.runTime ?? 1.2) + (label ? 0.5 : 0), () => E.Succession([E.Create(mob, { runTime: so.runTime ?? 1.2 }), label && E.Write(label, { runTime: 0.5 })].filter(Boolean)));
      C.hide = () => fadeOnStage(scene, () => C.mobs, 0.5);
      C.set = (p = {}) => {
        const s = {};
        for (const k of ['color', 'opacity', 'width', 'dash']) if (p[k] !== undefined) s[k === 'color' ? 'stroke' : k] = k === 'dash' ? dashOf(p[k]) : p[k];
        mob.set(s);
        if (p.color) { curColor = p.color; if (label && st2.labelColor === undefined) label.color = p.color; }
        scene.requestRender();
        return C;
      };
      C.flash = () => {
        const w0 = () => mob.style.width;
        let base = 0;
        return anim(scene, 0.8, { begin: () => { base = w0(); }, update: (a) => { mob.style.width = base * (1 + 0.9 * a); }, finish: () => { mob.style.width = base; scene.requestRender(); } }, { rateFunc: E.rate.thereAndBack });
      };
      // step 3: each sample tweens to the new source, which the curve is afterwards; with { label } the old label cross-fades to the new
      C.morphTo = (newSrc, mo = {}) => {
        const rt = mo.runTime ?? 1.2, newText = mo.label === undefined || mo.label === false ? null : mo.label;
        let next = null, ghost = null, ghostMade = false;
        const setLabelText = (text) => {
          if (text == null) return;
          if (label) { label.setContent(text); label.style.opacity = 1; }
          else { label = mkLabel(text); if (mob.scene) scene.add(label); }
        };
        return anim(scene, rt, {
          begin: () => {
            next = sourceOf(newSrc, Object.assign({}, st2, mo));
            const a = samplePts(S0, st2, st2.samples), b = samplePts(next, Object.assign({}, st2, mo), st2.samples);
            const n = Math.max(a.length, b.length);
            const res = (pts) => (pts.length === n ? pts : Array.from({ length: n }, (_, i) => pts[Math.round(i * (pts.length - 1) / (n - 1))]));
            morph = { a: res(a), b: res(b), t: 0 };
            if (newText != null) {
              ghostMade = true;
              ghost = mkLabel(newText);
              ghost.style.opacity = 0;
              if (mob.scene) scene.add(ghost);
              if (label) label.style.opacity = 1;
            }
          },
          update: (t) => {
            if (morph) morph.t = t;
            if (ghost) { ghost.style.opacity = t; if (label) label.style.opacity = 1 - t; }
          },
          finish: () => {
            if (!next) next = sourceOf(newSrc, Object.assign({}, st2, mo));
            S0 = next; morph = null;
            if (ghostMade && ghost) { if (ghost.scene) scene.remove(ghost); ghost = null; }
            setLabelText(newText);
            scene.requestRender();
          },
        });
      };
      children.push(C);
      return C;
    };

    // ---- dots, one named point
    const dotSet = (points, o = {}) => {
      const D = {};
      const dots = points.map((p, i) => {
        const d = new E.Dot([0, 0], { r: o.r ?? 5, style: { fill: o.color ?? WHITE, stroke: 'none' }, z: o.z ?? 7 });
        d.addUpdater(() => { const w = mapPt(point(p)); d.p = Number.isFinite(w[0]) && Number.isFinite(w[1]) ? w : [-1e4, -1e4]; });
        return d;
      });
      const names = (o.names || []).map((nm, i) => {
        if (nm == null || nm === '') return null;
        const dir = Array.isArray(o.nameDir) ? o.nameDir[i] : o.nameDir;
        return placed(scene, /^[A-Za-z0-9]+$/.test(nm) ? `\\mathrm{${nm}}` : nm, () => { const w = mapPt(point(points[i])); return Number.isFinite(w[0]) && Number.isFinite(w[1]) ? w : [-1e4, -1e4]; }, dirDeg(dir), { size: 19, color: o.nameColor ?? WHITE, z: (o.z ?? 7) + 1, gap: 7 });
      });
      D.dots = dots; D.names = names;
      Object.defineProperty(D, 'mobs', { get: () => [...dots, ...names.filter(Boolean)], enumerable: true });
      D.dot = (i) => dots[i];
      D.point = (i) => () => mapPt(point(points[i]));
      D.show = (so = {}) => lazy(scene, 0.4 + (so.lag ?? 0.08) * dots.length, () => E.LaggedStart(dots.map((d, i) => E.AnimGroup([E.Create(d, { runTime: 0.4 }), names[i] && E.Write(names[i], { runTime: 0.4 })].filter(Boolean))), { lagRatio: so.lag ?? 0.08 }));
      D.hide = () => fadeOnStage(scene, () => D.mobs, 0.4);
      D.set = (p = {}) => { for (const d of dots) { if (p.color) d.set({ fill: p.color }); } scene.requestRender(); return D; };
      D.destroy = () => scene.remove(...D.mobs);
      children.push(D);
      return D;
    };
    ax.dots = (points, o = {}) => dotSet(points, Object.assign({ nameDir: 'auto' }, o, { names: o.names || [] }));
    ax.point = (id, pt, o = {}) => { const D = dotSet([pt], Object.assign({ color: WHITE, r: 5, nameDir: 'auto' }, o, { names: o.name ? [o.name] : [] })); D.id = id; D.p = D.point(0); D.dot0 = D.dots[0]; return D; };

    // ---- legs: the run and the rise from data point p to q (across, then up)
    ax.legs = (p, q, o = {}) => {
      const L = {};
      const run = o.run || {}, rise = o.rise || {};
      const corner = () => [point(q)[0], point(p)[1]];
      const mk = (a, b, color) => { const m = new E.PathMob([[0, 0], [1, 0]], { stroke: color, width: 3, z: 6, cap: 'round' }); m.addUpdater(() => { m.pts = [mapPt(a()), mapPt(b())]; }); return m; };
      const runM = mk(() => point(p), corner, run.color ?? WHITE), riseM = mk(corner, () => point(q), rise.color ?? WHITE);
      const lab = (spec, mid, dir) => {
        if (spec.label === undefined || spec.label === false) return null;
        const l = placed(scene, typeof spec.label === 'function' ? '' : spec.label, () => mapPt(mid()), dir, { size: 17, color: spec.labelColor ?? spec.color ?? WHITE, z: 8, gap: 6 });
        if (typeof spec.label === 'function') l.addUpdater(() => { l.setContent(spec.label({ run: point(q)[0] - point(p)[0], rise: point(q)[1] - point(p)[1] })); });
        return l;
      };
      const runL = lab(run, () => [(point(p)[0] + point(q)[0]) / 2, point(p)[1]], () => (point(q)[1] >= point(p)[1] ? -90 : 90));
      const riseL = lab(rise, () => [point(q)[0], (point(p)[1] + point(q)[1]) / 2], () => (point(q)[0] >= point(p)[0] ? 0 : 180));
      L.run = runM; L.rise = riseM; L.labels = [runL, riseL].filter(Boolean);
      Object.defineProperty(L, 'mobs', { get: () => [runM, riseM, ...L.labels], enumerable: true });
      L.corner = () => mapPt(corner());
      L.show = (so = {}) => lazy(scene, (so.runTime ?? 0.9) + 0.5, () => E.Succession([E.Create(runM, { runTime: (so.runTime ?? 0.9) / 2 }), E.Create(riseM, { runTime: (so.runTime ?? 0.9) / 2 }), E.AnimGroup(L.labels.map((l) => E.Write(l, { runTime: 0.5 })))]));
      L.hide = () => fadeOnStage(scene, () => L.mobs, 0.4);
      L.set = (s = {}) => { if (s.run && s.run.color) { runM.set({ stroke: s.run.color }); if (runL) runL.color = s.run.color; } if (s.rise && s.rise.color) { riseM.set({ stroke: s.rise.color }); if (riseL) riseL.color = s.rise.color; } scene.requestRender(); return L; };
      children.push(L);
      return L;
    };

    // ---- dashed guides, a brace, an arrow
    const guide = (kind, v, o = {}) => {
      const G2 = {};
      const m = new E.PathMob([[0, 0], [1, 0]], { stroke: o.color ?? GRAY, width: 1.5, dash: dashOf(o.dash ?? [6, 5]), z: 4, cap: 'butt' });
      const val = () => (typeof v === 'function' ? v() : v);
      const toVal = (x) => (o.to === undefined ? null : typeof o.to === 'number' ? o.to : typeof o.to === 'function' ? o.to(x) : o.to.fn ? o.to.fn(x) : o.to.at(x));
      m.addUpdater(() => {
        const x = val();
        if (kind === 'v') { const end = o.to === undefined ? state.c[1] : toVal(x); m.pts = [mapPt([x, state.c[0]]), mapPt([x, Number.isFinite(end) ? end : state.c[1]])]; }
        else { const end = o.to === undefined ? state.q[1] : (typeof o.to === 'number' ? o.to : typeof o.to === 'function' ? o.to(x) : o.to.q ? o.to.q(x) : state.q[1]); m.pts = [mapPt([state.q[0], x]), mapPt([Number.isFinite(end) ? end : state.q[1], x])]; }
      });
      let lab = null;
      if (o.label) {
        const at = () => m.pts[1];
        lab = placed(scene, typeof o.label === 'function' ? '' : o.label, at, kind === 'v' ? 90 : 0, { size: 17, color: o.labelColor ?? o.color ?? WHITE, z: 8, gap: 7 });
        // a function label is called with the line's current value and returns KaTeX; it is re-written when it changes
        if (typeof o.label === 'function') lab.addUpdater(() => { const t = o.label(val()); if (typeof t === 'string' && t !== lab.content) lab.setContent(t); });
      }
      G2.mob = m; G2.label = lab;
      Object.defineProperty(G2, 'mobs', { get: () => [m, lab].filter(Boolean), enumerable: true });
      G2.show = (so = {}) => lazy(scene, (so.runTime ?? 0.6) + 0.4, () => E.Succession([E.Create(m, { runTime: so.runTime ?? 0.6 }), lab && E.Write(lab, { runTime: 0.4 })].filter(Boolean)));
      G2.hide = () => fadeOnStage(scene, () => G2.mobs, 0.4);
      G2.set = (s = {}) => { if (s.color) { m.set({ stroke: s.color }); if (lab && o.labelColor === undefined) lab.color = s.color; } scene.requestRender(); return G2; };
      children.push(G2);
      return G2;
    };
    ax.vline = (q, o) => guide('v', q, o);
    ax.hline = (c, o) => guide('h', c, o);
    ax.brace = (q, cLow, cHigh, o = {}) => {
      const B = {};
      const side = o.side ?? 'right', sg = side === 'left' ? -1 : 1, rd = (x) => (typeof x === 'function' ? x() : x);
      const m = new E.PathMob([[0, 0], [1, 0]], { stroke: o.color ?? WHITE, width: 2, z: 6, cap: 'round' });
      m.addUpdater(() => {
        const xq = rd(q), a = mapPt([xq, rd(cLow)]), b = mapPt([xq, rd(cHigh)]);
        const len = b[1] - a[1], dir = len >= 0 ? 1 : -1, r = Math.max(1e-6, Math.min(pxW(scene, 6), Math.abs(len) / 4));
        const x0 = a[0] + sg * pxW(scene, 5), ym = (a[1] + b[1]) / 2, pts = [];
        // a quarter round about (cx, cy) from angle a0 to a1; sg mirrors it to the left, dir turns it upside down
        const arc = (cx, cy, a0, a1) => { for (let i = 0; i <= 8; i++) { const t = lerp(a0, a1, i / 8) * Math.PI / 180; pts.push([cx + sg * r * Math.cos(t), cy + dir * r * Math.sin(t)]); } };
        arc(x0, a[1] + dir * r, -90, 0);                  // the bottom foot turns into the stem
        arc(x0 + 2 * sg * r, ym - dir * r, 180, 90);      // the stem turns into the tip
        arc(x0 + 2 * sg * r, ym + dir * r, -90, -180);    // the tip turns into the upper stem
        arc(x0, b[1] - dir * r, 0, 90);                   // the upper stem turns into the top foot
        m.pts = pts;
      });
      let lab = null;
      if (o.label) {
        lab = placed(scene, typeof o.label === 'function' ? '' : o.label, () => { const xq = rd(q), a = mapPt([xq, rd(cLow)]), b = mapPt([xq, rd(cHigh)]); return [a[0] + sg * pxW(scene, 5 + 12), (a[1] + b[1]) / 2]; }, side === 'left' ? 180 : 0, { size: 17, color: o.labelColor ?? o.color ?? WHITE, z: 8, gap: 4 });
        // a function label is called with (q, cLow, cHigh) and returns KaTeX; it is re-written when it changes
        if (typeof o.label === 'function') lab.addUpdater(() => { const t = o.label(rd(q), rd(cLow), rd(cHigh)); if (typeof t === 'string' && t !== lab.content) lab.setContent(t); });
      }
      B.mob = m; B.label = lab;
      Object.defineProperty(B, 'mobs', { get: () => [m, lab].filter(Boolean), enumerable: true });
      B.show = (so = {}) => lazy(scene, (so.runTime ?? 0.6) + 0.4, () => E.Succession([E.Create(m, { runTime: so.runTime ?? 0.6 }), lab && E.Write(lab, { runTime: 0.4 })].filter(Boolean)));
      B.hide = () => fadeOnStage(scene, () => B.mobs, 0.4);
      children.push(B);
      return B;
    };
    ax.marker = (q, c, dir = 'up', o = {}) => {
      const A = {}, sgn = dir === 'down' ? -1 : 1, len = o.length ?? 28, color = o.color ?? WHITE, rd = (x) => (typeof x === 'function' ? x() : x);
      const base = () => mapPt([rd(q), rd(c)]);
      const tip = () => { const b = base(); return [b[0], b[1] + sgn * pxW(scene, len)]; };
      const shaft = new E.PathMob([[0, 0], [1, 0]], { stroke: color, width: 2.5, z: 6, cap: 'round' });
      shaft.addUpdater(() => { shaft.pts = [base(), tip()]; });
      const head = W.chevron(tip, [0, sgn], { stroke: color, width: 2.5, z: 6, len: 9 });
      A.mobs = [shaft, head];
      A.show = (so = {}) => lazy(scene, so.runTime ?? 0.5, () => E.Succession([E.Create(shaft, { runTime: (so.runTime ?? 0.5) * 0.7 }), E.FadeIn(head, { runTime: (so.runTime ?? 0.5) * 0.3 })]));
      A.hide = () => fadeOnStage(scene, () => A.mobs, 0.4);
      children.push(A);
      return A;
    };
    // an invisible 2 px target at a data point, for the tests and the checker to aim at
    ax.spot = (id, p) => {
      const m = new E.Dot([0, 0], { r: 2, style: { fill: '#000000', fillOpacity: 0, stroke: 'none', width: 0 }, z: 30, attrs: { 'data-spot': id, 'aria-hidden': 'true' } });
      m.addUpdater(() => { const w = mapPt(point(p)); m.p = Number.isFinite(w[0]) && Number.isFinite(w[1]) ? w : [-1e4, -1e4]; });
      scene.add(m);
      children.push({ mobs: [m] });
      return m;
    };
    return ax;
  }
  MICRO.axes = axes;

  // ------------------------------------------------------------ panels: totals and per-unit
  function panels(scene, opts = {}) {
    const st = Object.assign({ layout: 'auto' }, opts);
    const A = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 }, ins = opts.insets || {};
    const fw = scene.size.w - (A.left || 0) - (A.right || 0) - (ins.left || 0) - (ins.right || 0);
    const fh = scene.size.h - (A.top || 0) - (A.bottom || 0) - (ins.top || 0) - (ins.bottom || 0);
    const layout = st.layout === 'auto' ? (fw >= fh ? 'side' : 'stack') : st.layout;
    if (layout !== 'side' && layout !== 'stack') fail('panels', `layout must be 'auto', 'side' or 'stack', not ${JSON.stringify(st.layout)}`);
    const SLOT = layout === 'side' ? { totals: [-12.4, 0, -2.4, 6], units: [0, 0, 10, 6] } : { totals: [0, 7.6, 10, 13.6], units: [0, 0, 10, 6] };
    const P = { layout };
    const adopted = !!(st.totals && typeof st.totals.w === 'function' && typeof st.totals.moveTo === 'function');
    const totals = adopted ? st.totals : axes(scene, Object.assign({ id: 'totals' }, st.totals || {}, { box: SLOT.totals }));
    const units = axes(scene, Object.assign({ id: 'units' }, st.units || {}, { box: SLOT.units }));
    if (layout === 'stack' && !adopted) totals.qLabels(false);
    P.totals = totals; P.units = units;
    Object.defineProperty(P, 'mobs', { get: () => [...totals.mobs, ...units.mobs], enumerable: true });
    P.slot = (name) => { if (!SLOT[name]) fail('panels', `no slot "${name}" (totals or units)`); return SLOT[name].slice(); };
    P.show = (so = {}) => {
      const rt = so.runTime ?? 1.2;
      return lazy(scene, adopted ? 2 * rt : rt + 0.4, () => {
        if (adopted) return E.Succession([totals.moveTo(SLOT.totals, { runTime: rt }), anim(scene, 0.01, { finish: () => { if (layout === 'stack') totals.qLabels(false); } }), units.show({ runTime: rt })]);
        return E.AnimGroup([totals.show({ runTime: rt }), units.show({ runTime: rt })]);
      });
    };
    P.hide = () => E.AnimGroup([totals.hide(), units.hide()]);
    P.setQ = (q, so = {}) => E.AnimGroup([totals.setWindow({ q }, so), units.setWindow({ q }, so)]);
    P.region = (pad = 0.6) => {
      const a = totals.region(pad), b = units.region(pad);
      return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
    };
    P.destroy = () => { totals.destroy(); units.destroy(); };
    return P;
  }
  MICRO.panels = panels;

  // ------------------------------------------------------------ table: the stepped table (a HUD object)
  const fmtOf = (f) => (typeof f === 'function' ? f : (v) => MICRO.fmtTex(v, { kind: f || 'money' }));
  const area = (scene) => { const b = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 }, S = scene.size; return { left: b.left, right: S.w - b.right, top: b.top, bottom: S.h - b.bottom, w: S.w - b.left - b.right }; };
  const hudBox = (scene, r, pad = 0) => {
    const a = scene.cam.toWorld([r.x, r.y + r.h]), b = scene.cam.toWorld([r.x + r.w, r.y]);
    return [Math.min(a[0], b[0]) - pad, Math.min(a[1], b[1]) - pad, Math.max(a[0], b[0]) + pad, Math.max(a[1], b[1]) + pad];
  };
  const offsetOf = (o) => (k) => { const v = o && o[k]; return (typeof v === 'function' ? v() : v) || 0; };
  const rectRun = (r) => [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h], [r.x, r.y]];

  function table(scene, opts = {}) {
    const st = Object.assign({ id: 'tbl', window: 4, start: 0, place: 'auto', pager: false, size: null, offset: null, marginal: [] }, opts);
    if (!Array.isArray(st.cols) || !st.cols.length || !Array.isArray(st.rows) || !st.rows.length) fail('table', 'needs cols and rows');
    const narrow = () => scene.size.w < 700;
    const off = offsetOf(st.offset);
    const T = { id: st.id };
    const num = (x) => typeof x === 'number';
    // ---- state
    const cols = [], margs = [];
    const mkCol = (c, k) => {
      if (String(plain(c.head)).length > 14) fail('table', `head "${plain(c.head)}" is more than 14 characters`);
      const col = { id: c.id, head: c.head, color: c.color ?? WHITE, fmt: fmtOf(c.fmt), values: c.values || null, k, hidden: false, head_m: null, cells: [] };
      return col;
    };
    const rows = st.rows.map((r) => ({ id: r.id, cells: r.cells || {} }));
    const rowIx = (id) => { const i = rows.findIndex((r) => r.id === id); if (i < 0) fail('table', `no row "${id}"`); return i; };
    const colOf = (id) => { const c = cols.find((x) => x.id === id); if (!c) fail('table', `no column "${id}"`); return c; };
    const margOf = (id) => { const m = margs.find((x) => x.id === id); if (!m) fail('table', `no marginal column "${id}"`); return m; };
    const cellText = (cell) => {
      if (cell.v === null || cell.v === undefined) return '\\text{?}';
      return num(cell.v) ? cell.col.fmt(cell.v) : String(cell.v);
    };
    const mkCells = (col, k) => {
      rows.forEach((r, i) => {
        const raw = r.cells[col.id];
        const v = raw === undefined ? null : raw;
        const cell = { row: r, i, col, v, alpha: 1, label: null, gray: false };
        if (typeof v === 'string' && v.length > 10 && plain(v).length > 10) fail('table', `cell "${plain(v)}" is more than 10 characters`);
        col.cells.push(cell);
      });
    };
    st.cols.forEach((c) => { const col = mkCol(c, 1); cols.push(col); mkCells(col); });
    const valueOfCell = (rowId, colId) => { const c = colOf(colId).cells[rowIx(rowId)]; return num(c.v) ? c.v : (c.col.values && num(c.col.values[c.i]) ? c.col.values[c.i] : NaN); };
    // the gap values of a marginal column: the change of its `of` column from one row to the next, divided by the change of the first
    // (quantity) column (steps of more than one unit are per unit, as in S.steps), unless perUnit is false or `of` is the first column
    const gapValues = (m) => {
      if (Array.isArray(m.values)) return m.values;
      const col = colOf(m.of), qcol = cols[0], out = [];
      const at = (c, i) => { const x = c.cells[i]; return num(x.v) ? x.v : x.col.values && num(x.col.values[i]) ? x.col.values[i] : NaN; };
      for (let i = 1; i < rows.length; i++) {
        const d = at(col, i) - at(col, i - 1), dq = at(qcol, i) - at(qcol, i - 1);
        out.push(m.perUnit === false || col === qcol ? d : dq > 0 ? d / dq : NaN);
      }
      return out;
    };
    st.marginal.forEach((m) => {
      const mg = { id: m.id, of: m.of, head: m.head ?? '', color: m.color ?? COLORS.mc, fmt: m.fmt || 'money', sign: m.sign !== false, values: m.values && m.values !== 'auto' ? m.values : null, perUnit: m.perUnit !== false, shown: [], texts: [], pulse: [], labels: [], arrows: [] };
      for (let i = 0; i < rows.length - 1; i++) { mg.shown.push(0); mg.texts.push(null); mg.pulse.push(0); }
      mg.vals = () => gapValues(mg);
      margs.push(mg);
    });
    // each marginal is placed right of its `of` column; the column list is rebuilt from the data columns in order
    const gapText = (m, i) => (m.texts[i] != null ? m.texts[i] : (() => { const v = m.vals()[i]; return Number.isFinite(v) ? MICRO.fmtTex(v, { kind: m.fmt, sign: m.sign }) : '\\text{?}'; })());
    let first = clamp(st.start, 0, 1e9), windowN = () => Math.min(rows.length, narrow() ? Math.min(3, st.window) : st.window);
    const sizePx = () => st.size ?? (narrow() ? 15 : 17);
    let hl = null, version = 0, shownAll = false;

    // ---- layout (memoized on everything it reads)
    let lay = null, layKey = '';
    const layout = () => {
      const u = ui(scene), A = area(scene), sz = sizePx();
      const key = [scene.size.w, scene.size.h, A.left, A.right, A.top, A.bottom, u, sz, first, version, windowN(), cols.map((c) => c.k + (c.hidden ? 'h' : '')).join(','), scene.cam.s].join('|');
      if (key === layKey && lay) return lay;
      const rowH = Math.round(sz * u * 1.95), pad = 11 * u, n = windowN();
      // every drawn column counts, marginal ones too: at most 5 on a laptop and 3 under 700 px (narrowCols names the ones to try first)
      const cap = narrow() ? 3 : 5;
      const keep = narrow() && st.narrowCols ? new Set(st.narrowCols) : null;
      const items = [];
      let colCount = 0;
      for (const c of cols) {
        if (c.hidden && c.k <= 0) continue;
        if (keep && !keep.has(c.id)) continue;
        if (colCount >= cap) continue;
        const heads = measureTex(c.head, sz * u).w, body = Math.max(0, ...c.cells.map((x) => measureTex(cellText(x), sz * u).w));
        items.push({ kind: 'col', col: c, w: (Math.max(heads, body) + 2 * pad) * c.k }); colCount++;
        for (const m of margs) if (m.of === c.id && colCount < cap) {
          const body2 = Math.max(0, ...m.vals().map((_, i) => measureTex(gapText(m, i), sz * u).w));
          items.push({ kind: 'marg', m, w: Math.max(measureTex(m.head || '\\mathrm{M}', sz * u).w, body2) + 2 * pad + 18 * u }); colCount++;
        }
      }
      const W0 = items.reduce((s, it) => s + it.w, 0), H0 = rowH * (1 + n);
      const where = st.place === 'auto' ? (scene.size.w >= 700 ? 'right' : 'top') : st.place;
      let x0, y0;
      if (where === 'right') { x0 = A.right - W0 - 10 * u + off('x'); y0 = A.top + 8 * u + off('top'); }
      else if (where === 'center') { x0 = A.left + (A.w - W0) / 2 + off('x'); y0 = (A.top + A.bottom - H0) / 2 + off('top'); }
      else { x0 = A.left + (A.w - W0) / 2 + off('x'); y0 = A.top + 6 * u + off('top'); }
      let x = x0;
      for (const it of items) { it.x0 = x; it.x1 = x + it.w; it.cx = x + it.w / 2; x += it.w; }
      lay = { u, rowH, pad, n, items, x0, y0, w: W0, h: H0, where, sz, rowY: (i) => y0 + rowH * (1 + i - first), rowA: (i) => clamp(Math.min(i - first + 1, first + n - i), 0, 1), A };
      layKey = key;
      return lay;
    };
    const itemOf = (col) => layout().items.find((it) => it.col === col);
    const visible = (col) => !!itemOf(col);

    // ---- mobs
    const z = 40;
    const frame = runsMob({ space: 'hud', stroke: GRAY, width: 1.5, z, cap: 'butt', attrs: { 'data-table': st.id } });
    frame.addUpdater(() => {
      const L = layout(), runs = [rectRun({ x: L.x0, y: L.y0, w: L.w, h: L.h }), [[L.x0, L.y0 + L.rowH], [L.x0 + L.w, L.y0 + L.rowH]]];
      for (const it of L.items.slice(0, -1)) runs.push([[it.x1, L.y0], [it.x1, L.y0 + L.h]]);
      frame.runs = runs;
    });
    const hudLabel = (content, o) => vlabel(content, Object.assign({ space: 'hud', z: z + 1, size: sizePx() }, o));
    const headLabels = [];
    const mkHead = (c) => {
      const l = hudLabel(c.head, { at: () => { const it = itemOf(c); return it ? [it.cx, layout().y0 + layout().rowH / 2] : [-999, -999]; }, color: '#FFFFFF' });
      l.addUpdater(() => { l.size = sizePx(); l.vis = visible(c) ? Math.min(1, c.k) : 0; });
      headLabels.push(l); return l;
    };
    const cellLabel = (cell) => {
      const l = hudLabel(cellText(cell), { align: 'right', at: () => { const it = itemOf(cell.col), L = layout(); return it ? [it.x1 - L.pad * it.col.k, L.rowY(cell.i) + L.rowH / 2] : [-999, -999]; } });
      l.addUpdater(() => {
        const c = cellText(cell); if (c !== l.content) l.setContent(c);
        l.size = sizePx();
        l.color = cell.v === null || cell.v === undefined ? GRAY : cell.col.color;
        l.vis = visible(cell.col) ? cell.alpha * layout().rowA(cell.i) * Math.min(1, cell.col.k) : 0;
      });
      return l;
    };
    // an invisible 2 px target per row, data-row="<rowId>", for the tests and the checker to aim at
    const rowHooks = rows.map((r, i) => {
      const d = new E.Dot([0, 0], { space: 'hud', r: 2, style: { fill: '#000000', fillOpacity: 0, stroke: 'none', width: 0 }, z: z + 6, attrs: { 'data-row': r.id, 'data-table': st.id, 'aria-hidden': 'true' } });
      d.addUpdater(() => { const L = layout(); d.p = [L.x0 + 3, L.rowY(i) + L.rowH / 2]; d.style.opacity = L.rowA(i) > 0 ? 1 : 0; });
      return d;
    });
    const heads = new Map(), cellMobs = [];
    const buildCol = (c) => { heads.set(c, mkHead(c)); for (const cell of c.cells) { cell.label = cellLabel(cell); cellMobs.push(cell.label); } };
    cols.forEach(buildCol);
    // marginal columns: a head, a gold curved arrow and a value between each pair of rows
    const margMobs = [];
    const margHead = (m) => {
      const l = hudLabel(m.head, { at: () => { const it = layout().items.find((x) => x.m === m); return it ? [it.cx, layout().y0 + layout().rowH / 2] : [-999, -999]; }, color: m.color });
      l.addUpdater(() => { l.size = sizePx(); l.vis = layout().items.some((x) => x.m === m) ? 1 : 0; });
      m.headMob = l; return l;
    };
    const margGap = (m, i) => {
      const where = () => { const L = layout(), it = L.items.find((x) => x.m === m); return it ? { it, y: L.rowY(i + 1), L } : null; };
      const lab = hudLabel(gapText(m, i), { align: 'right', color: m.color, at: () => { const w = where(); return w ? [w.it.x1 - w.L.pad, w.y] : [-999, -999]; } });
      const arr = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: m.color, width: 1.8, z: z + 1, cap: 'round' });
      const alphaOf = () => { const L = layout(); return Math.min(L.rowA(i), L.rowA(i + 1)) * m.shown[i]; };
      lab.addUpdater(() => {
        const t = gapText(m, i); if (t !== lab.content) lab.setContent(t);
        lab.size = sizePx() * (1 + 0.25 * m.pulse[i]); lab.vis = alphaOf();
      });
      arr.addUpdater(() => {
        const w = where(); if (!w) { arr.pts = [[-999, -999], [-998, -999]]; return; }
        const { it, L } = w, x = it.x0 + 7 * L.u, y = w.y, h = L.rowH * 0.3, pts = [];
        for (let k = 0; k <= 10; k++) { const t = k / 10, yy = y - h + 2 * h * t, bulge = Math.sin(Math.PI * t) * 7 * L.u; pts.push([x + bulge, yy]); }
        const e = pts[pts.length - 1], d = 3.2 * L.u;
        pts.push([e[0] - d * 0.2, e[1] - d * 1.5], e.slice(), [e[0] + d * 1.2, e[1] - d * 0.9]);
        arr.pts = pts; arr.style.strokeOpacity = alphaOf();
      });
      m.labels[i] = lab; m.arrows[i] = arr;
      return [lab, arr];
    };
    margs.forEach((m) => { margMobs.push(margHead(m)); for (let i = 0; i < rows.length - 1; i++) margMobs.push(...margGap(m, i)); });
    // the highlight
    let hlMob = null;
    const hlFrame = () => {
      if (hlMob) return hlMob;
      hlMob = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', closed: true, stroke: WHITE, width: 1.5, fill: WHITE, fillOpacity: 0.1, z: z - 1, join: 'miter', cap: 'butt' });
      hlMob.addUpdater(() => { const L = layout(); if (hl == null) { hlMob.pts = [[-999, -999], [-998, -999], [-998, -998]]; return; } const y = L.rowY(rowIx(hl)); hlMob.pts = rectPtsOf({ x: L.x0, y, w: L.w, h: L.rowH }); hlMob.style.strokeOpacity = L.rowA(rowIx(hl)); });
      return hlMob;
    };
    const rectPtsOf = (r) => [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h]];
    // the pager keys
    const pagerMobs = [];
    if (st.pager) {
      for (const dir of [-1, 1]) {
        const at = () => { const L = layout(); return [L.x0 + L.w + 0, L.y0 + L.rowH * (1 + L.n) * (dir < 0 ? 0.28 : 0.72)]; };
        const ring = new E.Dot([0, 0], { space: 'hud', r: 15, style: { fill: '#000000', stroke: GRAY, width: 1.5 }, z: z + 2 });
        const hit = new E.Dot([0, 0], { space: 'hud', r: 22, style: { fill: '#000000', fillOpacity: 0, stroke: 'none' }, hit: 'all', z: z + 4, attrs: { 'data-page': String(dir), role: 'button', tabindex: 0, 'aria-label': dir < 0 ? 'Previous row' : 'Next row' } });
        const arrow = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: GRAY, width: 2.2, z: z + 3 });
        for (const m of [ring, hit]) m.addUpdater(() => { const L = layout(), p = at(); m.p = [L.x0 - 24 * L.u, p[1]]; });
        arrow.addUpdater(() => { const L = layout(), p = at(), x = L.x0 - 24 * L.u, y = p[1], s = 5 * L.u; arrow.pts = [[x - s, y + dir * s * 0.45], [x, y - dir * s * 0.45], [x + s, y + dir * s * 0.45]]; });
        pagerMobs.push(ring, arrow, hit);
        if (!hit.el) hit.el = hit.createEl();
        let down = false;
        const press = () => { KEY.down([ring.el, arrow.el], 3); down = true; };
        const lift = () => { if (down) { KEY.up([ring.el, arrow.el]); down = false; } };
        const go = () => T.page(dir);
        hit.el.addEventListener('pointerdown', (e) => { e.preventDefault(); press(); go(); });
        for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) hit.el.addEventListener(ev, lift);
        hit.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(); go(); } });
        hit.el.addEventListener('keyup', lift);
      }
    }
    const pagerOnly = () => pagerMobs;
    const marks = new Map(), strikes = new Map();
    T.pagerMobs = pagerMobs;
    const allMobs = () => [frame, ...heads.values(), ...cellMobs, ...rowHooks, ...margMobs, ...(hlMob ? [hlMob] : []), ...pagerMobs, ...marks.values(), ...strikes.values()];
    Object.defineProperty(T, 'mobs', { get: allMobs, enumerable: true });

    // ---- showing
    const colMobs = (c) => [heads.get(c), ...c.cells.map((x) => x.label)];
    T.show = (so = {}) => lazy(scene, (so.runTime ?? 0.8) + 0.6, () => {
      const lag = so.lag ?? 0.08, rt = so.runTime ?? 0.8;
      shownAll = true;
      const heads2 = cols.map((c) => heads.get(c)), rowsM = rows.map((r, i) => [rowHooks[i], ...cols.map((c) => c.cells[i].label)]);
      const cellAnims = rowsM.map((ms) => E.AnimGroup(ms.map((m) => E.FadeIn(m, { runTime: 0.3 }))));
      const extra = [];
      for (const m of margs) extra.push(E.FadeIn(m.headMob, { runTime: 0.3 }));
      for (const m of pagerMobs) extra.push(E.FadeIn(m, { runTime: 0.3 }));
      return E.Succession([E.AnimGroup([E.Create(frame, { runTime: rt }), ...heads2.map((h) => E.FadeIn(h, { runTime: rt * 0.6 })), ...extra]), E.LaggedStart(cellAnims, { lagRatio: lag, runTime: 0.3 + lag * rows.length })]);
    });
    T.hide = () => fadeOnStage(scene, () => allMobs(), 0.4);

    // ---- window
    const bump = () => { version++; scene.requestRender(); };
    const firstFor = (id) => clamp(rowIx(id) - 1, 0, Math.max(0, rows.length - windowN()));
    T.scrollTo = (id, so = {}) => {
      let f0 = 0, f1 = 0;
      return anim(scene, so.runTime ?? 0.6, { begin: () => { f0 = first; f1 = firstFor(id); }, update: (a) => { first = lerp(f0, f1, a); bump(); }, finish: () => { first = firstFor(id); bump(); } });
    };
    T.window = () => { const n = windowN(); const f = Math.round(first); return [rows[Math.min(f, rows.length - 1)].id, rows[Math.min(f + n - 1, rows.length - 1)].id]; };
    T.page = (dir) => { first = clamp(Math.round(first) + dir, 0, Math.max(0, rows.length - windowN())); bump(); return T; };
    T.highlight = (id) => {
      if (id == null) { hl = null; if (hlMob && hlMob.scene) scene.remove(hlMob); bump(); return T; }
      rowIx(id); hl = id; const m = hlFrame(); if (!m.scene) scene.add(m); bump(); return T;
    };
    T.highlighted = () => hl;

    // ---- filling
    const cellAnim = (cell, v, rt) => {
      let was = 0;
      return anim(scene, rt, { begin: () => { cell.v = v; cell.alpha = 0; was = 1; bump(); }, update: (a) => { cell.alpha = a; scene.requestRender(); }, finish: () => { cell.v = v; cell.alpha = 1; bump(); } });
    };
    const valueFor = (c, i, v) => (v !== undefined ? v : c.values ? c.values[i] : undefined);
    T.fill = (rowId, colId, value, so = {}) => {
      const c = colOf(colId), i = rowIx(rowId), v = valueFor(c, i, value);
      if (v === undefined || v === null) fail('table', `fill("${rowId}", "${colId}") has no value (give one or set the column's values)`);
      return cellAnim(c.cells[i], v, so.runTime ?? 0.5);
    };
    T.fillCol = (colId, so = {}) => {
      const c = colOf(colId), lag = so.lag ?? 0.1;
      const todo = c.cells.filter((x) => x.v === null || x.v === undefined);
      return lazy(scene, 0.5 + lag * todo.length, () => E.LaggedStart(todo.map((x) => cellAnim(x, valueFor(c, x.i), 0.5)), { lagRatio: lag, runTime: 0.5 + lag * todo.length }));
    };
    T.addCol = (spec) => {
      const col = mkCol(spec, 0); col.cells = []; mkCells(col); cols.push(col); buildCol(col);
      return anim(scene, 0.6, {
        begin: () => { col.k = 0; if (shownAll) scene.add(...colMobs(col)); bump(); },
        update: (a) => { col.k = a; bump(); },
        finish: () => { col.k = 1; if (shownAll && !heads.get(col).scene) scene.add(...colMobs(col)); bump(); },
      });
    };
    T.hideCol = (colId) => { const c = colOf(colId); c.hidden = true; c.k = 0; bump(); return T; };
    T.value = (rowId, colId) => { const c = colOf(colId).cells[rowIx(rowId)]; return c.v; };
    T.text = (rowId, colId) => cellText(colOf(colId).cells[rowIx(rowId)]);
    T.cols = () => cols.filter((c) => visible(c)).map((c) => c.id);
    // every drawn column in order, marginal ones included: the headers on stage
    T.shown = () => layout().items.map((it) => (it.col ? it.col.id : it.m.id));

    // ---- marginal arrows
    T.arrows = (id) => {
      const m = margOf(id), n = m.shown.length;
      const A = {};
      const mobsOf = () => [m.headMob, ...m.labels, ...m.arrows].filter(Boolean);
      const gapAnims = (to, lag) => lazy(scene, 0.4 + lag * n, () => {
        const ms = [...new Set([...m.labels, ...m.arrows])];
        const g = m.labels.map((l, i) => anim(scene, 0.4, { begin: () => { for (const x of [l, m.arrows[i]]) if (!x.scene && to) scene.add(x); }, update: (a) => { m.shown[i] = lerp(to ? 0 : 1, to, a); scene.requestRender(); }, finish: () => { m.shown[i] = to; if (to) { for (const x of [l, m.arrows[i]]) if (!x.scene) scene.add(x); } scene.requestRender(); } }));
        return E.LaggedStart(g, { lagRatio: lag, runTime: 0.4 + lag * n });
      });
      A.show = (so = {}) => gapAnims(1, so.lag ?? 0.12);
      A.hide = () => gapAnims(0, 0.05);
      A.set = (i, tex) => { m.texts[i] = tex; bump(); return A; };
      A.flash = (i) => anim(scene, 0.8, { update: (a) => { m.pulse[i] = a; scene.requestRender(); }, finish: () => { m.pulse[i] = 0; scene.requestRender(); } }, { rateFunc: E.rate.thereAndBack });
      A.value = (i) => m.vals()[i];
      A.text = (i) => gapText(m, i);
      A.mobs = mobsOf();
      Object.defineProperty(A, 'mobs', { get: mobsOf });
      return A;
    };

    // ---- cells as stage px
    T.cell = (rowId, colId) => {
      const L = layout(), c = colOf(colId), it = itemOf(c), i = rowIx(rowId);
      if (!it) return null;
      return { x: it.x0, y: L.rowY(i), w: it.w, h: L.rowH };
    };
    T.rows = () => rows.map((r) => r.id);
    T.rect = () => { const L = layout(); return { x: L.x0, y: L.y0, w: L.w, h: L.h }; };
    T.region = (pad = 0) => hudBox(scene, T.rect(), pad);
    T.inset = () => {
      const L = layout(), u = L.u, A = L.A;
      if (L.where === 'right') return { right: A.right - L.x0 + 16 * u + (st.pager ? 30 * u : 0) };
      return { top: L.y0 + L.h - A.top + 10 * u };
    };
    T.mark = (rowId, colId) => {
      const key = rowId + '/' + colId;
      if (marks.has(key)) return T;
      const m = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', closed: true, stroke: TRUTH, width: 2, z: z + 2, join: 'miter', cap: 'butt' });
      m.addUpdater(() => { const r = T.cell(rowId, colId); if (!r) { m.pts = [[-999, -999], [-998, -999], [-998, -998]]; return; } const L = layout(); m.pts = rectPtsOf({ x: r.x + 2, y: r.y + 2, w: r.w - 4, h: r.h - 4 }); m.style.strokeOpacity = L.rowA(rowIx(rowId)); });
      marks.set(key, m); scene.add(m); scene.requestRender();
      return T;
    };
    T.strike = (rowId, colId, so = {}) => {
      const key = rowId + '/' + colId;
      let m = strikes.get(key);
      if (!m) {
        m = new E.PathMob([[0, 0], [1, 0]], { space: 'hud', stroke: GRAY, width: 2.5, z: z + 3 });
        m.addUpdater(() => { const r = T.cell(rowId, colId); if (!r) return; const p = 5 * ui(scene); m.pts = [[r.x + p, r.y + r.h * 0.72], [r.x + r.w - p, r.y + r.h * 0.28]]; });
        strikes.set(key, m);
      }
      return lazy(scene, so.runTime ?? 0.6, () => E.Create(m, { runTime: so.runTime ?? 0.6 }));
    };

    // ---- drops: the c-cell's text flies to a data point and shrinks into a dot that stays
    const dropped = new Map();
    const pointOf = (rowId, spec) => (typeof spec === 'number' ? spec : valueOfCell(rowId, spec));
    const dropTo = (cellRectFn, text, color, ax, pt, name, store) => {
      let fly = null, D = null, done = false, from = [0, 0];
      const make = () => { D = ax.dots([pt], { color, names: name ? [name] : [] }); store(D); return D; };
      const end = () => scene.cam.toScreen(ax.w(pt));
      return anim(scene, 0.9, {
        begin: () => {
          const r = cellRectFn(); from = r ? [r.x + r.w - 8 * ui(scene), r.y + r.h / 2] : [scene.size.w / 2, scene.size.h / 2];
          fly = vlabel(text, { space: 'hud', at: () => from, size: sizePx(), color, z: z + 5 });
          scene.add(fly); if (!D) make();
        },
        update: (a) => { const e = end(), k = a * a * (3 - 2 * a); fly.at = [lerp(from[0], e[0], k), lerp(from[1], e[1], k)]; fly.scale = lerp(1, 0.35, k); fly.vis = 1 - Math.max(0, (a - 0.7) / 0.3); scene.requestRender(); },
        finish: () => {
          if (done) return; done = true;
          if (fly && fly.scene) scene.remove(fly);
          if (!D) make();
          if (!D.dots[0].scene) scene.add(...D.mobs);
          scene.requestRender();
        },
      });
    };
    const store = (key) => (D) => { if (!dropped.has(key)) dropped.set(key, []); dropped.get(key).push(D); };
    T.drop = (rowId, ax, o = {}) => {
      const qv = pointOf(rowId, o.q ?? cols[0].id), cv = pointOf(rowId, o.c);
      if (!Number.isFinite(qv) || !Number.isFinite(cv)) fail('table', `drop("${rowId}") has no number for ${Number.isFinite(qv) ? 'c' : 'q'}`);
      const col = colOf(o.c), color = o.color ?? col.color;
      return dropTo(() => T.cell(rowId, o.c), cellText(col.cells[rowIx(rowId)]), color, ax, [qv, cv], o.name, store(o.c));
    };
    T.dropAll = (ax, o = {}) => {
      const lag = o.lag ?? 0.15, ids = rows.map((r) => r.id).filter((id) => Number.isFinite(pointOf(id, o.q ?? cols[0].id)) && Number.isFinite(pointOf(id, o.c)));
      return lazy(scene, 0.9 + lag * ids.length, () => E.LaggedStart(ids.map((id, k) => T.drop(id, ax, { q: o.q, c: o.c, color: o.color, name: o.names ? o.names[k] : undefined })), { lagRatio: lag, runTime: 0.9 + lag * ids.length }));
    };
    T.dropArrow = (marginalId, i, ax, o = {}) => {
      const m = margOf(marginalId), qcol = colOf(m.of), colQ = cols[0], vals = m.vals();
      const qa = valueOfCell(rows[i].id, colQ.id), qb = valueOfCell(rows[i + 1].id, colQ.id);
      return dropTo(() => { const L = layout(), it = L.items.find((x) => x.m === m); if (!it) return null; return { x: it.x0, y: L.rowY(i + 1) - L.rowH / 2, w: it.w, h: L.rowH }; }, gapText(m, i), o.color ?? m.color, ax, [(qa + qb) / 2, vals[i]], null, store('marginal:' + marginalId));
    };
    T.dropped = (colId) => {
      const list = dropped.get(colId) || [], D = {};
      D.dots = list.flatMap((d) => d.dots); D.names = list.flatMap((d) => d.names);
      Object.defineProperty(D, 'mobs', { get: () => list.flatMap((d) => d.mobs), enumerable: true });
      D.dot = (i) => D.dots[i]; D.hide = () => fadeOnStage(scene, () => D.mobs, 0.4);
      return D;
    };
    T.destroy = () => { scene.remove(...allMobs()); };
    return T;
  }
  MICRO.table = table;

  // ------------------------------------------------------------ guess mode, shared by cursor and priceLine
  // X gets draft / setDraft / judge / reveal / judged (the W widget contract); `cfg` says how to draw the truth.
  const YELLOW_NOTE = 'the yellow line is the learner\'s guess';
  function guessApi(scene, X, cfg) {
    let draftVal, judgedState = null, truthMobs = [], glyph = null;
    Object.defineProperty(X, 'draft', { get: () => draftVal, set: (v) => { draftVal = v; }, enumerable: true, configurable: true });
    X.onChange = null;
    const commit = (v) => { draftVal = v; if (X.onChange) X.onChange(v); };
    cfg.handle.on('release', (ev) => { if (cfg.muted()) return; commit(cfg.valueOf(ev)); });
    X.setDraft = (v) => {
      if (v === undefined || v === null) return X;
      cfg.place(v);
      draftVal = cfg.current();
      if (X.onChange) X.onChange(draftVal);
      return X;
    };
    X.judge = (truth, tol = 0) => (draftVal !== undefined && Math.abs(draftVal - truth) <= tol + 1e-9 ? 'right' : 'wrong');
    X.judged = () => judgedState;
    X.reveal = (truth, ro = {}) => {
      const tol = ro.tol ?? 0, rt = ro.runTime ?? 1;
      return lazy(scene, rt + 0.6, () => {
        truthMobs = cfg.truth(truth, ro);
        glyph = null;
        const verdict = draftVal === undefined ? null : X.judge(truth, tol);
        const parts = [E.AnimGroup(truthMobs.filter((m) => !m.isLabel).map((m) => E.Create(m, { runTime: rt })))];
        const labs = truthMobs.filter((m) => m.isLabel);
        if (labs.length) parts.push(E.AnimGroup(labs.map((m) => E.Write(m, { runTime: 0.5 }))));
        if (verdict === 'right' || (verdict === 'wrong' && ro.markWrong)) {
          glyph = W.mark(cfg.current ? cfg.markAt() : [0, 0], verdict === 'right', { dx: 26 * ui(scene), dy: -24 * ui(scene), size: 22 });
          glyph.addUpdater(() => { glyph.at = cfg.markAt(); });
          parts.push(E.FadeIn(glyph, { runTime: 0.4 }));
        }
        const tail = anim(scene, 0.01, { finish: () => { judgedState = verdict; } });
        return E.Succession([...parts, tail]);
      });
    };
    Object.defineProperty(X, 'truthMobs', { get: () => [...truthMobs, glyph].filter(Boolean), enumerable: true });
  }

  // ------------------------------------------------------------ cursor: the quantity cursor
  const KEY_COLOR = (k) => COLORS[k] ?? WHITE;
  const PER_UNIT = new Set(['mc', 'avc', 'atc', 'afc']);
  const UNITS = new Set(['tp', 'mp']);                                   // a production schedule's keys read in output units, not dollars
  function cursor(target, opts = {}) {
    const U = target.units || target, T0 = target.units ? target.totals : null, scene = U.scene;
    if (!U || typeof U.w !== 'function') fail('cursor', 'target is an axes or a panels');
    const st = Object.assign({ id: 'q', snap: 0, guess: false, marks: [], readout: [], readoutPlace: 'auto', compare: null, chip: null, gap: null, chord: null, trend: null, keyStep: null, color: null }, opts);
    const S = st.schedule || null;
    if (st.compare && st.chip) fail('cursor', 'compare and chip cannot be used together');
    if (st.chip && typeof st.chip !== 'function') fail('cursor', 'chip is a function (q) => text');
    const prod = !!(S && S.L !== undefined);                             // a production schedule: L, TP and MP in output units
    const win0 = U.window();
    const range = st.range || win0.q.slice();
    const tableQs = () => { if (!S || !S.rows) fail('cursor', "snap: 'table' needs a schedule"); return S.rows.map((r) => (r.l !== undefined ? r.l : r.q)); };
    const snapQ = (q) => {
      q = clamp(q, range[0], range[1]);
      if (st.snap === 'table') { const qs = tableQs(); q = qs.reduce((b, v) => (Math.abs(v - q) < Math.abs(b - q) ? v : b), qs[0]); }
      else if (st.snap > 0) q = clamp(Math.round(q / st.snap) * st.snap, range[0], range[1]);
      return Math.round(q * 1e9) / 1e9;
    };
    const valueAt = (k, q) => (typeof k === 'string' ? (S ? S.at(k, q) : NaN) : k.fn(q));
    const axOf = (k, o) => (o && o.ax) || (typeof k === 'string' && TOTALS.has(k) && T0 ? T0 : U);
    const cur = { id: st.id };
    let q = snapQ(st.q ?? range[0]), muted = false;
    const listeners = { change: [], release: [] };
    // ---- the handle rides on the per-unit panel's quantity axis
    const yAxis = () => U.box()[1];
    const wx = (v) => U.w([v, U.window().c[0]])[0];
    const stepData = () => st.keyStep ?? (st.snap === 'table' ? Math.min(...tableQs().slice(1).map((v, i) => v - tableQs()[i]).filter((d) => d > 0), 1e9) : st.snap > 0 ? st.snap : 0.1);
    const proj = (p) => p;
    proj.param = (p) => snapQ(U.d([p[0], yAxis()])[0]);
    proj.at = (v) => [wx(v), yAxis()];
    proj.tangent = () => [1, 0];
    proj.away = () => -90;
    proj.snapWorld = () => Math.abs(wx(range[0] + stepData()) - wx(range[0]));
    const text = (v) => MICRO.fmt(v, { kind: 'num' }).replace(/(\.\d*?)0+$/, '$1').replace(/\.$/, '');
    const rowDefs = st.readout.map((r) => {
      const src = r.value ?? r.id, kind = r.fmt ?? (typeof src === 'string' && UNITS.has(src) ? 'num' : typeof src === 'string' && PER_UNIT.has(src) ? 'cents' : 'money');
      return { id: r.id, tex: r.tex ?? keyTex(r.id), color: r.color ?? (typeof src === 'string' ? KEY_COLOR(src) : WHITE), kind, src };
    });
    const rowNum = (r, v) => (typeof r.src === 'string' ? S.at(r.src, v) : r.src(v));
    const rowTex = (r, v) => { const x = rowNum(r, v); return Number.isFinite(x) ? (typeof r.kind === 'function' ? r.kind(x) : MICRO.fmtTex(x, { kind: r.kind })) : '\\text{–}'; };
    const rowPlain = (r, v) => { const x = rowNum(r, v); return Number.isFinite(x) ? (typeof r.kind === 'function' ? String(x) : MICRO.fmt(x, { kind: r.kind })) : 'n/a'; };
    const vtext = (p) => { const v = proj.param(p); return [`${prod ? 'L' : 'Q'} = ${text(v)}`, ...rowDefs.filter((r) => r.id !== 'q').slice(0, 3).map((r) => `${plain(r.tex)} ${rowPlain(r, v)}`)].join(', '); };
    const H = CH10.handle(scene, proj.at(q), { id: st.id, project: proj, value: (p) => proj.param(p), valueText: vtext, z: 20 });
    cur.handle = H;
    H.on('change', (ev) => { q = ev.value; if (muted) return; for (const f of listeners.change) f({ q }); });
    H.on('release', (ev) => { if (muted) return; for (const f of listeners.release) f({ q: ev.value, moved: ev.moved }); });
    // ---- the vertical line, on each panel
    const lineColor = st.guess ? GUESS : st.color ?? WHITE;
    const panelsList = T0 ? [U, T0] : [U];
    const lines = panelsList.map((A) => {
      const m = new E.PathMob([[0, 0], [1, 0]], { stroke: lineColor, width: 2, z: 6, cap: 'butt' });
      m.addUpdater(() => { const w = A.window(), inside = q >= w.q[0] - 1e-9 && q <= w.q[1] + 1e-9; m.pts = [A.w([q, w.c[0]]), A.w([q, w.c[1]])]; m.style.strokeOpacity = inside ? 1 : 0; });
      return m;
    });
    // ---- marks: a dot on each curve at q
    const dots = st.marks.map((k) => {
      const A = axOf(k, k), color = typeof k === 'string' ? KEY_COLOR(k) : k.color ?? WHITE;
      const d = new E.Dot([0, 0], { r: 5, style: { fill: color, stroke: 'none' }, z: 9 });
      d.addUpdater(() => { const v = valueAt(k, q); d.p = Number.isFinite(v) ? A.w([q, v]) : [-1e4, -1e4]; });
      return d;
    });
    // ---- readout and the compare chip
    const R = rowDefs.length ? CH10.readout(scene, rowDefs.map((r) => ({ id: r.id, tex: r.tex, color: r.color, value: () => rowTex(r, q) })), { place: st.readoutPlace, size: scene.size.w < 700 ? 17 : 20 }) : null;
    cur.readout = R;
    const cmpKeys = st.compare;
    let chip = null;
    const cmpSign = () => { const a = valueAt(cmpKeys[0], q), b = valueAt(cmpKeys[1], q), m = Math.max(Math.abs(a), Math.abs(b)); return !Number.isFinite(a) || !Number.isFinite(b) ? '?' : Math.abs(a - b) <= 0.005 * m ? '=' : a < b ? '<' : '>'; };
    // a name is a key ('mc') or { tex, fn, color } (a number that is not on the schedule)
    const nameOf = (k) => (typeof k === 'string' ? k.toUpperCase() : plain(k.tex ?? k.name ?? ''));
    const texOf = (k) => (typeof k === 'string' ? `\\mathrm{${k.toUpperCase()}}` : k.tex ?? `\\mathrm{${plain(k.name ?? '')}}`);
    const colorOfKey = (k) => (typeof k === 'string' ? KEY_COLOR(k) : k.color ?? WHITE);
    if (cmpKeys) for (const k of cmpKeys) if (typeof k !== 'string' && typeof k.fn !== 'function') fail('cursor', 'a compare entry is a schedule key or { tex, fn, color }');
    const chipSize = () => (scene.size.w < 700 ? 17 : 20);
    let chipWarned = false;
    const chipText = () => {
      let t = String(st.chip(q) ?? '');
      if (t.length > 32) { if (!chipWarned) { chipWarned = true; console.error(`MICRO.cursor: the chip text "${t}" is more than 32 characters`); } t = t.slice(0, 31) + '…'; }
      return t;
    };
    if (cmpKeys || st.chip) {
      const tint = (k) => `{\\color{${colorOfKey(k)}}${texOf(k)}}`;
      chip = chipMob('', { space: 'hud', size: chipSize(), color: WHITE, z: 40, align: 'left', valign: 'top', text: !!st.chip, attrs: { [st.chip ? 'data-chip' : 'data-compare']: st.id } });
      chip.addUpdater(() => {
        const c = st.chip ? chipText() : `${tint(cmpKeys[0])}\\ ${cmpSign()}\\ ${tint(cmpKeys[1])}`;
        if (c !== chip.content) chip.setContent(c);
        chip.size = chipSize();
        const u = ui(scene), m = chipBox(), A = area(scene);
        let x, y;
        if (R) {
          const rs = R.rows().map((id) => R.rect(id)), bot = Math.max(...rs.map((r) => r.y + r.h)), left = Math.min(...rs.map((r) => r.x));
          const right = R.inset().right !== undefined;
          y = bot + 10 * u; x = right ? left : A.left + (A.w - m.w) / 2;
        } else { x = A.right - m.w - 12 * u; y = A.top + 8 * u; }
        chip.at = [x, y];
      });
    }
    // the chip's size on stage, frame and padding included
    const chipBox = () => {
      const u = ui(scene), m = st.chip ? W.measure(chip.content, { size: chip.size * u }) : measureTex(chip.content, chip.size * u);
      return { w: m.w + 20 * u + 3 * u, h: m.h + 8 * u + 3 * u };
    };
    cur.chipText = () => (st.chip ? chipText() : '');
    cur.compareText = () => (cmpKeys ? `${nameOf(cmpKeys[0])} ${cmpSign()} ${nameOf(cmpKeys[1])}` : '');
    // ---- a brace between two curves
    let gap = null;
    if (st.gap) {
      const [hi, lo, go = {}] = st.gap, A = axOf(hi, null);
      gap = A.brace(() => q, () => valueAt(lo, q), () => valueAt(hi, q), { color: go.color ?? WHITE, label: ' ' });
      gap.label.addUpdater(() => { const d = valueAt(hi, q) - valueAt(lo, q), c = `${go.label ? go.label + '=' : ''}${Number.isFinite(d) ? MICRO.fmtTex(d, { kind: 'cents' }) : ''}`; if (c !== gap.label.content) gap.label.setContent(c); });
    }
    // ---- a chord of a totals curve, with its run and rise
    let chord = null;
    if (st.chord) {
      const key = st.chord.key, run = st.chord.run ?? 1, A = axOf(key, null);
      const pa = () => [q - run / 2, valueAt(key, q - run / 2)], pb = () => [q + run / 2, valueAt(key, q + run / 2)];
      const legs = A.legs(pa, pb, { run: { color: GRAY, label: ({ run: r }) => MICRO.fmtTex(r, { kind: 'num' }).replace('\\$', '') }, rise: { color: KEY_COLOR(key), label: ({ rise }) => MICRO.fmtTex(rise, { kind: UNITS.has(key) ? 'num' : 'money', sign: true }) } });
      const line = new E.PathMob([[0, 0], [1, 0]], { stroke: st.chord.color ?? WHITE, width: 2, z: 7, cap: 'round' });
      line.addUpdater(() => { const a = A.w(pa()), b = A.w(pb()); line.pts = [[a[0] - (b[0] - a[0]) * 0.35, a[1] - (b[1] - a[1]) * 0.35], [b[0] + (b[0] - a[0]) * 0.35, b[1] + (b[1] - a[1]) * 0.35]]; });
      chord = { legs, line, mobs: [...legs.mobs, line] };
      cur.chordRise = () => valueAt(key, q + run / 2) - valueAt(key, q - run / 2);
    }
    // ---- a trend arrow at a curve's dot
    let trend = null;
    if (st.trend) {
      const key = st.trend, A = axOf(key, null), color = KEY_COLOR(key);
      const base = () => A.w([q, valueAt(key, q)]);
      const dir = () => { const e = 1e-3 * (A.window().q[1] - A.window().q[0]), a = scene.cam.toScreen(A.w([q - e, valueAt(key, q - e)])), b = scene.cam.toScreen(A.w([q + e, valueAt(key, q + e)])); const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, -dy / L]; };
      const tip = () => { const b = base(), d = dir(), k = pxW(scene, 34); return [b[0] + d[0] * k, b[1] + d[1] * k]; };
      const shaft = new E.PathMob([[0, 0], [1, 0]], { stroke: color, width: 2.5, z: 6, cap: 'round' });
      shaft.addUpdater(() => { const b = base(), d = dir(), k = pxW(scene, 8); shaft.pts = [[b[0] + d[0] * k, b[1] + d[1] * k], tip()]; });
      const head = W.chevron(tip, dir, { stroke: color, width: 2.5, z: 6, len: 9 });
      trend = { mobs: [shaft, head] };
    }
    // ---- the mobs
    const own2 = () => [...lines, ...dots, ...H.mobs, chip, gap && gap.mobs, chord && chord.mobs, trend && trend.mobs].flat().filter(Boolean);
    Object.defineProperty(cur, 'mobs', { get: () => [...own2(), ...(R ? R.mobs : []), ...(cur.truthMobs || [])], enumerable: true });
    scene.add(...lines, ...dots, ...[chip, ...(gap ? gap.mobs : []), ...(chord ? chord.mobs : []), ...(trend ? trend.mobs : [])].filter(Boolean));
    // ---- state
    cur.q = () => q;
    cur.setQ = (v) => { muted = true; try { H.setDraft(proj.at(snapQ(v))); } finally { muted = false; } q = snapQ(v); scene.requestRender(); return cur; };
    cur.toQ = (v, so = {}) => {
      let q0 = 0, q1 = 0;
      return anim(scene, so.runTime ?? 1.2, {
        begin: () => { q0 = q; q1 = snapQ(v); },
        update: (a) => { muted = true; try { H.setDraft(proj.at(lerp(q0, q1, a))); } finally { muted = false; } },
        finish: () => { cur.setQ(snapQ(v)); },
      });
    };
    cur.on = (kind, fn) => { if (!listeners[kind]) fail('cursor', `no event "${kind}"`); listeners[kind].push(fn); return cur; };
    Object.defineProperty(cur, 'releases', { get: () => H.releases.map((r) => ({ q: r.value, moved: r.moved })), enumerable: true });
    cur.lock = () => { H.lock(); return cur; };
    cur.unlock = () => { H.unlock(); return cur; };
    Object.defineProperty(cur, 'locked', { get: () => H.locked, enumerable: true });
    cur.show = (so = {}) => lazy(scene, so.runTime ?? 0.6, () => {
      const off = [...lines, ...dots, ...H.mobs, chip, ...(gap ? gap.mobs : []), ...(chord ? chord.mobs : []), ...(trend ? trend.mobs : [])].filter((m) => m && !m.scene);
      return E.AnimGroup([off.length && E.FadeIn(off, { runTime: so.runTime ?? 0.6 }), R && E.FadeIn(R.mobs.filter((m) => !m.scene), { runTime: so.runTime ?? 0.6 })].filter(Boolean));
    });
    cur.hide = () => fadeOnStage(scene, () => cur.mobs, 0.4);
    cur.region = (pad = 0.4) => { const a = lines.length ? lines.map((l) => l.pts).flat() : [H.p()]; const p = H.p(); const xs = [...a.map((v) => v[0]), p[0]], ys = [...a.map((v) => v[1]), p[1]]; return [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) + pad, Math.max(...ys) + pad]; };
    cur.inset = () => {
      const a = R ? R.inset() : {};
      if (chip) {
        const u = ui(scene), m = chipBox();
        if (a.top !== undefined) a.top += m.h + 10 * u; else if (a.right === undefined) a.right = m.w + 28 * u;
      }
      return a;
    };
    cur.destroy = () => { scene.remove(...cur.mobs); };
    if (st.guess) {
      guessApi(scene, cur, {
        handle: H, muted: () => muted, valueOf: (ev) => ev.value, current: () => q,
        place: (v) => cur.setQ(v), markAt: () => H.p(),
        truth: (truth, ro) => {
          const out = panelsList.map((A) => {
            const m = new E.PathMob([[0, 0], [1, 0]], { stroke: TRUTH, width: 2.5, z: 5, cap: 'butt' });
            m.addUpdater(() => { const w = A.window(); m.pts = [A.w([truth, w.c[0]]), A.w([truth, w.c[1]])]; });
            return m;
          });
          if (ro.label) {
            const l = placed(scene, ro.label, () => U.w([truth, U.window().c[1]]), 90, { size: 18, color: TRUTH, z: 9, gap: 8 });
            l.isLabel = true; out.push(l);
          }
          return out;
        },
      });
    }
    return cur;
  }
  MICRO.cursor = cursor;

  // ------------------------------------------------------------ priceLine: P = MR = D
  function priceLine(target, opts = {}) {
    const isFM = !!(target && target.market && target.firm);
    const axs = isFM ? [target.market, target.firm] : [target.units || target];
    const P0 = axs[axs.length - 1], scene = P0.scene;
    if (!P0 || typeof P0.w !== 'function') fail('priceLine', 'target is an axes, a panels or a firmMarket');
    const st = Object.assign({ id: 'p', color: COLORS.p, label: '\\mathrm{P} = \\mathrm{MR} = \\mathrm{D}', drag: false, snap: 0.5, guess: false, hidden: false, keyStep: null }, opts);
    const S = st.schedule || null;
    const range = st.range || P0.window().c.slice();
    const snapP = (v) => { v = clamp(v, range[0], range[1]); if (st.snap > 0) v = clamp(Math.round(v / st.snap) * st.snap, range[0], range[1]); return Math.round(v * 1e9) / 1e9; };
    const pl = { id: st.id };
    let p = snapP(st.p ?? (range[0] + range[1]) / 2), muted = false;
    const listeners = { change: [], release: [] };
    const hasHandle = st.drag || st.guess;
    // ---- the lines (one per panel), the label on the primary panel
    // a guessed price line is the guess yellow (the truth, when revealed, is blue); otherwise the price color
    const lineColor = st.guess ? GUESS : st.color;
    const lines = axs.map((A) => {
      const m = new E.PathMob([[0, 0], [1, 0]], { stroke: lineColor, width: 2.5, z: 6, cap: 'butt' });
      m.addUpdater(() => { const w = A.window(); m.pts = [A.w([w.q[0], p]), A.w([w.q[1], p])]; m.style.strokeOpacity = p >= w.c[0] && p <= w.c[1] ? 1 : 0; });
      return m;
    });
    const label = st.label === false ? null : placed(scene, st.label, () => { const w = P0.window(); return P0.w([w.q[1], p]); }, 90, { size: 18, color: lineColor, z: 9, gap: 8 });
    if (label) label.align = 'right';
    // ---- the handle rides on the dollar axis
    let H = null;
    const proj = (v) => v;
    proj.param = (pt) => snapP(P0.d([P0.box()[0], pt[1]])[1]);
    proj.at = (c) => [P0.box()[0], P0.w([0, c])[1]];
    proj.tangent = () => [0, 1];
    proj.away = () => 180;
    proj.snapWorld = () => Math.abs(P0.w([0, range[0] + (st.keyStep ?? (st.snap > 0 ? st.snap : 1))])[1] - P0.w([0, range[0]])[1]);
    if (hasHandle) {
      H = CH10.handle(scene, proj.at(p), { id: st.id, project: proj, value: (pt) => proj.param(pt), valueText: (pt) => { const v = S ? S.qAtPrice(proj.param(pt)) : NaN; return `P = ${MICRO.fmt(proj.param(pt), { kind: 'money' })}${S ? `, Q = ${Number.isFinite(v) ? MICRO.fmt(v, { kind: 'num' }) : 'n/a'}` : ''}`; }, z: 20 });
      H.on('change', (ev) => { p = ev.value; if (muted) return; for (const f of listeners.change) f({ p }); });
      H.on('release', (ev) => { if (muted) return; for (const f of listeners.release) f({ p: ev.value, moved: ev.moved }); });
      pl.handle = H;
    } else pl.handle = null;
    // (Q, P) as a data-point function; where the price is above the curve there is no Q, and a dot or spot on it is hidden
    pl.optimum = () => { if (!S) fail('priceLine', 'optimum() needs a schedule'); return () => [S.qAtPrice(p), p]; };
    pl.optimumQ = () => (S ? S.qAtPrice(p) : NaN);
    // ---- break-even and shut-down marks
    const markSet = new Map();
    pl.mark = (kind, mo = {}) => {
      if (!S) fail('priceLine', 'mark() needs a schedule');
      if (kind !== 'breakEven' && kind !== 'shutDown') fail('priceLine', `mark: "${kind}" is breakEven or shutDown`);
      let rec = markSet.get(kind);
      if (!rec) {
        const m = kind === 'breakEven' ? S.breakEven() : S.shutDown();
        const line = new E.PathMob([[0, 0], [1, 0]], { stroke: GRAY, width: 1.5, dash: dashOf([6, 5]), z: 4, cap: 'butt' });
        line.addUpdater(() => { const w = P0.window(); line.pts = [P0.w([w.q[0], m.value]), P0.w([w.q[1], m.value])]; });
        const lab = placed(scene, mo.label ?? MICRO.fmtTex(m.value, { kind: 'money' }), () => P0.w([P0.window().q[0], m.value]), 45, { size: 16, color: GRAY, z: 9, gap: 8 });
        const dot = new E.Dot([0, 0], { r: 5, style: { fill: WHITE, stroke: 'none' }, z: 9 });
        dot.addUpdater(() => { dot.p = P0.w([m.q, m.value]); });
        rec = { m, line, lab, dot, mobs: [line, lab, dot] };
        markSet.set(kind, rec);
      }
      return lazy(scene, (mo.runTime ?? 0.8) + 0.4, () => E.Succession([E.Create(rec.line, { runTime: mo.runTime ?? 0.8 }), E.AnimGroup([E.Write(rec.lab, { runTime: 0.4 }), E.FadeIn(rec.dot, { runTime: 0.4 })])]));
    };
    pl.markValue = (kind) => (kind === 'breakEven' ? S.breakEven() : S.shutDown());
    // ---- state
    const base = () => [...lines, label, ...(H ? H.mobs : [])].filter(Boolean);
    Object.defineProperty(pl, 'mobs', { get: () => [...base(), ...[...markSet.values()].flatMap((r) => r.mobs), ...(pl.truthMobs || [])], enumerable: true });
    if (st.hidden) { if (H) scene.remove(...H.mobs); } else scene.add(...lines, ...(label ? [label] : []));
    pl.p = () => p;
    pl.setP = (v) => { p = snapP(v); if (H) { muted = true; try { H.setDraft(proj.at(p)); } finally { muted = false; } } scene.requestRender(); return pl; };
    pl.toP = (v, so = {}) => {
      let a = 0, b = 0;
      return anim(scene, so.runTime ?? 1.2, {
        begin: () => { a = p; b = snapP(v); },
        update: (t) => { p = lerp(a, b, t); if (H) { muted = true; try { H.setDraft(proj.at(p)); } finally { muted = false; } } else scene.requestRender(); },
        finish: () => { pl.setP(snapP(v)); },
      });
    };
    pl.on = (kind, fn) => { if (!listeners[kind]) fail('priceLine', `no event "${kind}"`); listeners[kind].push(fn); return pl; };
    Object.defineProperty(pl, 'releases', { get: () => (H ? H.releases.map((r) => ({ p: r.value, moved: r.moved })) : []), enumerable: true });
    pl.lock = () => { if (H) H.lock(); return pl; };
    pl.unlock = () => { if (H) H.unlock(); return pl; };
    pl.show = (so = {}) => lazy(scene, (so.runTime ?? 0.8) + 0.5, () => {
      const rt = so.runTime ?? 0.8, off = lines.filter((m) => !m.scene);
      const parts = [];
      if (off.length) parts.push(E.AnimGroup(off.map((m) => E.Create(m, { runTime: rt }))));
      if (label && !label.scene) parts.push(E.Write(label, { runTime: 0.5 }));
      if (H && !H.mobs[2].scene) parts.push(H.show({ runTime: 0.5 }));
      return parts.length ? E.AnimGroup(parts) : null;
    });
    pl.hide = () => fadeOnStage(scene, () => pl.mobs, 0.4);
    pl.region = (pad = 0.4) => { const a = axs.map((A) => A.region(0)); return [Math.min(...a.map((r) => r[0])) - pad, Math.min(...a.map((r) => r[1])) - pad, Math.max(...a.map((r) => r[2])) + pad, Math.max(...a.map((r) => r[3])) + pad]; };
    pl.destroy = () => { scene.remove(...pl.mobs); };
    if (st.guess) {
      guessApi(scene, pl, {
        handle: H, muted: () => muted, valueOf: (ev) => ev.value, current: () => p,
        place: (v) => pl.setP(v), markAt: () => H.p(),
        truth: (truth, ro) => {
          const out = axs.map((A) => {
            const m = new E.PathMob([[0, 0], [1, 0]], { stroke: TRUTH, width: 2.5, z: 5, cap: 'butt' });
            m.addUpdater(() => { const w = A.window(); m.pts = [A.w([w.q[0], truth]), A.w([w.q[1], truth])]; });
            return m;
          });
          if (ro.label) { const l = placed(scene, ro.label, () => { const w = P0.window(); return P0.w([w.q[1], truth]); }, 90, { size: 18, color: TRUTH, z: 9, gap: 8 }); l.isLabel = true; out.push(l); }
          return out;
        },
      });
    }
    return pl;
  }
  MICRO.priceLine = priceLine;

  // ------------------------------------------------------------ profitRect
  function profitRect(ax, opts = {}) {
    const scene = ax.scene, st = Object.assign({ label: true, value: true }, opts);
    const R = {};
    const read = () => ({ p: val(st.p), q: val(st.q) });
    const info = () => {
      const { p, q } = read(), a = q > 0 ? st.atc(q) : NaN;
      if (!(q > 0) || !Number.isFinite(a) || !Number.isFinite(p)) return { kind: null, p, q, a, v: 0 };
      const kind = Math.abs(p - a) < 0.005 * Math.abs(p) ? 'break-even' : p > a ? 'profit' : 'loss';
      return { kind, p, q, a, v: (p - a) * q };
    };
    const rect = new E.PathMob([[0, 0], [1, 0]], { stroke: WHITE, width: 1.5, fill: WHITE, fillOpacity: 0.15, closed: true, z: 3, join: 'miter', cap: 'butt' });
    rect.addUpdater(() => {
      const i = info();
      if (!i.kind) { rect.pts = [[-1e4, -1e4], [-1e4, -1e4 + 1]]; rect.style.strokeOpacity = 0; rect.style.fillOpacity = 0; return; }
      rect.style.strokeOpacity = 1;
      if (i.kind === 'break-even') { rect.pts = [ax.w([0, i.p]), ax.w([i.q, i.p])]; rect.style.fillOpacity = 0; return; }
      rect.pts = [ax.w([0, i.a]), ax.w([i.q, i.a]), ax.w([i.q, i.p]), ax.w([0, i.p])]; rect.style.fillOpacity = 0.15;
    });
    const centerPt = () => { const i = info(); return i.kind ? ax.w([i.q / 2, (i.p + i.a) / 2]) : [-1e4, -1e4]; };
    const name = st.label ? wlabel('profit', { at: centerPt, size: 15, color: WHITE, z: 9 }) : null;
    const num = st.value ? vlabel('', { at: centerPt, size: 15, color: WHITE, z: 9 }) : null;
    if (name) name.addUpdater(() => {
      const i = info(), c = i.kind || ''; if (c !== name.content) name.setContent(c);
      const u = ui(scene); name.dy = i.kind === 'break-even' ? -12 * u : (st.value ? -10 * u : 0); name.vis = i.kind ? 1 : 0;
    });
    if (num) num.addUpdater(() => {
      const i = info(), c = i.kind && i.kind !== 'break-even' ? MICRO.fmtTex(i.v, { kind: 'cents' }) : ''; if (c !== num.content) num.setContent(c);
      num.dy = 11 * ui(scene); num.vis = i.kind && i.kind !== 'break-even' ? 1 : 0;
    });
    R.mobs = [rect, name, num].filter(Boolean);
    R.show = (so = {}) => lazy(scene, so.runTime ?? 0.8, () => E.AnimGroup(R.mobs.filter((m) => !m.scene).map((m) => E.FadeIn(m, { runTime: so.runTime ?? 0.8 }))));
    R.hide = () => fadeOnStage(scene, () => R.mobs, 0.4);
    R.value = () => info().v;
    R.kind = () => info().kind;
    R.destroy = () => scene.remove(...R.mobs);
    return R;
  }
  MICRO.profitRect = profitRect;

  // ------------------------------------------------------------ band: a live area between two curves
  // MICRO.band(ax, { q: () => number, low: (q) => number, high: (q) => number, color '#8C93F5', opacity 0.15, outline 1.5, label null,
  //   value null }) -> { show({ runTime }), hide(), area(), mobs, destroy() }: a rectangle from quantity 0 to q between low(q) and
  //   high(q), redrawn every frame; its label (KaTeX) is centered with value() (a number, formatted by MICRO.fmt; true = area()) under it.
  function band(ax, o = {}) {
    const scene = ax.scene, st = Object.assign({ color: COLORS.fc, opacity: 0.15, outline: 1.5, label: null, value: null }, o);
    if (typeof st.low !== 'function' || typeof st.high !== 'function') fail('band', 'needs low: (q) => number and high: (q) => number');
    const B = {};
    const qOf = () => Number(val(st.q));
    const read = () => { const q = qOf(), lo = st.low(q), hi = st.high(q); return { q, lo, hi, ok: q > 0 && Number.isFinite(lo) && Number.isFinite(hi) }; };
    B.area = () => { const r = read(); return Number.isFinite(r.q) && Number.isFinite(r.lo) && Number.isFinite(r.hi) ? (r.hi - r.lo) * r.q : NaN; };
    const rect = new E.PathMob([[0, 0], [1, 0]], { stroke: st.color, width: st.outline || 0, fill: st.color, fillOpacity: st.opacity, closed: true, z: 3, join: 'miter', cap: 'butt' });
    rect.addUpdater(() => {
      const r = read();
      if (!r.ok) { rect.pts = [[-1e4, -1e4], [-1e4, -1e4 + 1], [-1e4 + 1, -1e4]]; rect.style.strokeOpacity = 0; rect.style.fillOpacity = 0; return; }
      rect.pts = [ax.w([0, r.lo]), ax.w([r.q, r.lo]), ax.w([r.q, r.hi]), ax.w([0, r.hi])];
      rect.style.strokeOpacity = st.outline ? 1 : 0; rect.style.fillOpacity = st.opacity;
    });
    const center = () => { const r = read(); return r.ok ? ax.w([r.q / 2, (r.lo + r.hi) / 2]) : [-1e4, -1e4]; };
    const name = st.label ? vlabel(st.label, { at: center, size: 16, color: st.color, z: 9 }) : null;
    const num = st.value ? vlabel('', { at: center, size: 16, color: WHITE, z: 9 }) : null;
    if (name) name.addUpdater(() => { name.dy = (num ? -11 : 0) * ui(scene); name.vis = read().ok ? 1 : 0; });
    if (num) num.addUpdater(() => {
      const v = st.value === true ? B.area() : Number(val(st.value)), c = Number.isFinite(v) ? MICRO.fmtTex(v, { kind: 'money' }) : '';
      if (c !== num.content) num.setContent(c);
      num.dy = (name ? 11 : 0) * ui(scene); num.vis = read().ok ? 1 : 0;
    });
    B.mobs = [rect, name, num].filter(Boolean);
    B.show = (so = {}) => lazy(scene, so.runTime ?? 0.8, () => E.AnimGroup(B.mobs.filter((m) => !m.scene).map((m) => E.FadeIn(m, { runTime: so.runTime ?? 0.8 }))));
    B.hide = () => fadeOnStage(scene, () => B.mobs, 0.4);
    B.destroy = () => scene.remove(...B.mobs);
    return B;
  }
  MICRO.band = band;

  // ------------------------------------------------------------ firmMarket
  function firmMarket(scene, opts = {}) {
    const st = Object.assign({ layout: 'auto' }, opts);
    const A = scene.baseInsets || { top: 0, right: 0, bottom: 0, left: 0 }, ins = opts.insets || {};
    const fw = scene.size.w - (A.left || 0) - (A.right || 0) - (ins.left || 0) - (ins.right || 0);
    const fh = scene.size.h - (A.top || 0) - (A.bottom || 0) - (ins.top || 0) - (ins.bottom || 0);
    const layout = st.layout === 'auto' ? (fw >= fh ? 'side' : 'stack') : st.layout;
    if (layout !== 'side' && layout !== 'stack') fail('firmMarket', `layout must be 'auto', 'side' or 'stack', not ${JSON.stringify(st.layout)}`);
    if (!st.market || !st.firm) fail('firmMarket', 'needs { market, firm } axes options');
    const SLOT = layout === 'side' ? { market: [-12.4, 0, -2.4, 6], firm: [0, 0, 10, 6] } : { market: [0, 7.6, 10, 13.6], firm: [0, 0, 10, 6] };
    const c = st.market.c || st.firm.c;
    const market = axes(scene, Object.assign({ id: 'market', c }, st.market, { box: SLOT.market }));
    // stacked, the firm panel's dollar title would sit right under the market's quantity title, so it is dropped (the market's stays)
    const firm = axes(scene, Object.assign({ id: 'firm', c }, st.firm, { box: SLOT.firm }, layout === 'stack' ? { cTitle: '' } : {}));
    const F = { layout, market, firm };
    Object.defineProperty(F, 'mobs', { get: () => [...market.mobs, ...firm.mobs], enumerable: true });
    F.slot = (name) => { if (!SLOT[name]) fail('firmMarket', `no slot "${name}" (market or firm)`); return SLOT[name].slice(); };
    F.show = (so = {}) => E.AnimGroup([market.show(so), firm.show(so)]);
    F.hide = () => E.AnimGroup([market.hide(), firm.hide()]);
    F.region = (pad = 0.6) => { const a = market.region(pad), b = firm.region(pad); return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; };
    F.priceLine = (o) => priceLine(F, o);
    F.destroy = () => { market.destroy(); firm.destroy(); };
    return F;
  }
  MICRO.firmMarket = firmMarket;

  root.MICRO = MICRO;
})(typeof window !== 'undefined' ? window : globalThis);
