// HEADER-PLACEHOLDER (written last)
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
      if (Math.abs(v - want) > 1e-12 * Math.max(1, Math.abs(want))) console.warn(`MICRO.smooth: the slope ${want} at knot ${i} is past the monotone bound; using ${v}`);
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
    const tp = smooth(P.rows.map((r) => [r.l, r.q])), mp = smooth(P.steps.map((s) => [s.at, s.mp]));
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
      if (aInt) slopes[ia] = 0;
      if (tInt) slopes[it] = fc / (qs[it] * qs[it]);
      let aKnot = aInt, tKnot = tInt;
      if (aInt && tInt && ia === it) { console.warn('MICRO.costs: AVC and ATC are lowest at the same row; MC goes through the ATC minimum only'); aKnot = false; delete slopes[ia]; slopes[it] = fc / (qs[it] * qs[it]); }
      const pts = qs.map((v, i) => [v, avcV[i]]);
      let avc = smooth(pts, { slopes });
      // ATC = AVC + AFC can wiggle where it is nearly flat (a cubic AVC bulges between two slopes); the segments beside ATC's lowest
      // row must slope down to it and up from it, so a neighbor's slope is bent until they do (AVC' linear across the segment)
      if (tInt) {
        const grid = (a, b) => { const out = []; for (let k = 0; k <= 80; k++) out.push(a + (b - a) * k / 80); return out; };
        const slopeOf = (v) => avc.deriv(v) - fc / (v * v);
        const leftBad = () => grid(qs[it - 1], qs[it]).some((v) => slopeOf(v) > 1e-9);
        const rightBad = () => grid(qs[it], qs[it + 1]).some((v) => slopeOf(v) < -1e-9);
        for (let round = 0; round < 3 && (leftBad() || rightBad()); round++) {
          if (leftBad() && it - 1 !== ia) { const dd = (avcV[it] - avcV[it - 1]) / (qs[it] - qs[it - 1]); slopes[it - 1] = 2 * dd - avc.slopes[it]; avc = smooth(pts, { slopes }); }
          if (rightBad() && it + 1 !== ia) { const dd = (avcV[it + 1] - avcV[it]) / (qs[it + 1] - qs[it]); slopes[it + 1] = 2 * dd - avc.slopes[it]; avc = smooth(pts, { slopes }); }
        }
      }
      const a0 = avc(qs[0]), s0 = avc.deriv(qs[0]);
      const avcExt = (v) => (v >= qs[0] ? avc(v) : Math.max(0, a0 + s0 * (v - qs[0])));
      const kn = S.steps.map((s) => [s.at, s.mc]);
      const addKnot = (qq, vv) => { const k = kn.findIndex((p) => Math.abs(p[0] - qq) < 1e-9); if (k >= 0) kn[k] = [qq, vv]; else kn.push([qq, vv]); };
      if (tKnot) addKnot(qs[it], atcV[it]);
      if (aKnot) addKnot(qs[ia], avcV[ia]);
      kn.sort((a, b) => a[0] - b[0]);
      const mc = smooth(kn);
      mcFrom = mc.from; mcTo = mc.to;
      fns = {
        fc: () => fc,
        vc: (v) => v * avcExt(v),
        tc: (v) => fc + v * avcExt(v),
        afc: (v) => fc / v,
        avc: (v) => avcExt(v),
        atc: (v) => avcExt(v) + fc / v,
        mc: (v) => mc(v),
      };
      S._smooth = { avc, mc };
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
    S.qAtPrice = (p) => {
      if (p < S.min('avc').value - 1e-12) return 0;
      const lo = S.min('mc').q, hi = mcTo, mc = fns.mc;
      const g = (v) => mc(v) - p;
      if (g(hi) < -1e-12) return NaN;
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
  root.MICRO = MICRO;
})(typeof window !== 'undefined' ? window : globalThis);
