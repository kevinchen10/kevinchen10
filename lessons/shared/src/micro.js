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
    const st = Object.assign({ id: 'ax', box: [0, 0, 10, 6], money: true, qTitle: '', cTitle: '', grid: false, size: null, color: GRAY, z: 2 }, opts || {});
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
    const lineC = line(() => [state.box[0], state.box[1]], () => [state.box[0], state.box[3]]);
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
      const key = [c.cx, c.cy, c.s, c.ox, c.oy, u, numSize(), state.box.join(), state.q.join(), state.c.join(), pools.q.size, pools.c.size, document.fonts ? document.fonts.status : ''].join('|');
      if (key === thinKey) return thinned;
      thinKey = key; thinned = new Set();
      const kept = [];
      if (zero) { const m = measureTex('0', numSize() * u), q = scene.cam.toScreen(mapPt([state.q[0], state.c[0]])); kept.push({ x: q[0] - 5 * u - m.w, y: q[1] + 5 * u, w: m.w, h: m.h }); }
      for (const axis of ['q', 'c']) {
        const list = [...pools[axis].values()].filter((e) => e.num).sort((a, b) => a.v - b.v);
        for (const e of list) { const r = rectOf(e, u); if (kept.some((k) => hits(k, r))) thinned.add(e); else kept.push(r); }
      }
      return thinned;
    }
    let zero = null;
    if (state.q[0] === 0 && state.c[0] === 0) {
      zero = vlabel('0', { at: () => mapPt([state.q[0], state.c[0]]), size: numSize() + 0, color: GRAY, z: st.z + 1 });
      zero.addUpdater(() => { const m = measureTex('0', numSize() * ui(scene)), u = ui(scene); zero.size = numSize(); zero.dx = -(5 * u + m.w / 2); zero.dy = 5 * u + m.h / 2; });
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
    const own3 = () => [lineQ, lineC, grid, zero, qTitle, cTitle].filter(Boolean);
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
        if (has('axes')) steps.push(E.AnimGroup([E.Create(lineQ, { runTime: rt }), E.Create(lineC, { runTime: rt })]));
        const entries = [...pools.q.values(), ...pools.c.values()];
        if (has('ticks') && entries.length) steps.push(E.LaggedStart(entries.map((e) => E.Create(e.tick, { runTime: 0.3 })), { lagRatio: 0.1 }));
        if (has('numbers')) { const ns = [...(zero ? [zero] : []), ...entries.map((e) => e.num).filter(Boolean)]; if (ns.length) steps.push(E.LaggedStart(ns.map((l) => E.Write(l, { runTime: 0.3 })), { lagRatio: 0.1 })); }
        if (has('titles')) { const ts = [qTitle, cTitle].filter(Boolean); if (ts.length) steps.push(E.AnimGroup(ts.map((l) => E.Write(l, { runTime: 0.5 })))); }
        return steps.length ? E.Succession(steps) : null;
      });
    };
    ax.hide = () => fadeOnStage(scene, myMobs, 0.5);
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
      const from = Math.max(S0.from, o.from ?? S0.from), to = Math.min(S0.to, o.to ?? S0.to);
      const xs = new Set();
      for (let i = 0; i <= n; i++) xs.add(clean(lerp(from, to, i / n)));
      for (const k of S0.knots || []) if (k >= from - 1e-12 && k <= to + 1e-12) xs.add(clean(k));
      return [...xs].sort((a, b) => a - b).map((q) => { const c = S0.fn(q); return Number.isFinite(c) ? [q, c] : null; });
    };
    ax.curve = (src, o = {}) => {
      const key = typeof src === 'string' ? src : null;
      const st2 = Object.assign({ width: 3, opacity: 1, samples: 160, z: 5, dash: null }, o);
      let S0 = sourceOf(src, st2);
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
      const labelText = st2.label === false || st2.label === '' ? null : st2.label ?? (key ? keyTex(key) : null);
      let label = null;
      if (labelText) {
        label = vlabel(labelText, { size: 18, color: st2.labelColor ?? color, z: st2.z + 1 });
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
      }
      C.mob = mob; C.label = label;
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
        if (p.color && label && st2.labelColor === undefined) label.color = p.color;
        scene.requestRender();
        return C;
      };
      C.flash = () => {
        const w0 = () => mob.style.width;
        let base = 0;
        return anim(scene, 0.8, { begin: () => { base = w0(); }, update: (a) => { mob.style.width = base * (1 + 0.9 * a); }, finish: () => { mob.style.width = base; scene.requestRender(); } }, { rateFunc: E.rate.thereAndBack });
      };
      // step 3: each sample tweens to the new source, which the curve is afterwards
      C.morphTo = (newSrc, mo = {}) => {
        const rt = mo.runTime ?? 1.2;
        let next = null;
        return anim(scene, rt, {
          begin: () => {
            next = sourceOf(newSrc, Object.assign({}, st2, mo));
            const a = samplePts(S0, st2, st2.samples), b = samplePts(next, Object.assign({}, st2, mo), st2.samples);
            const n = Math.max(a.length, b.length);
            const res = (pts) => (pts.length === n ? pts : Array.from({ length: n }, (_, i) => pts[Math.round(i * (pts.length - 1) / (n - 1))]));
            morph = { a: res(a), b: res(b), t: 0 };
          },
          update: (t) => { if (morph) morph.t = t; },
          finish: () => { if (!next) next = sourceOf(newSrc, Object.assign({}, st2, mo)); S0 = next; morph = null; scene.requestRender(); },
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
        d.addUpdater(() => { d.p = mapPt(point(p)); });
        return d;
      });
      const names = (o.names || []).map((nm, i) => {
        if (nm == null || nm === '') return null;
        const dir = Array.isArray(o.nameDir) ? o.nameDir[i] : o.nameDir;
        return placed(scene, /^[A-Za-z0-9]+$/.test(nm) ? `\\mathrm{${nm}}` : nm, () => mapPt(point(points[i])), dirDeg(dir), { size: 19, color: o.nameColor ?? WHITE, z: (o.z ?? 7) + 1, gap: 7 });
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
        lab = placed(scene, o.label, at, kind === 'v' ? 90 : 0, { size: 17, color: o.labelColor ?? o.color ?? WHITE, z: 8, gap: 7 });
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
        lab = placed(scene, o.label, () => { const xq = rd(q), a = mapPt([xq, rd(cLow)]), b = mapPt([xq, rd(cHigh)]); return [a[0] + sg * pxW(scene, 5 + 12), (a[1] + b[1]) / 2]; }, side === 'left' ? 180 : 0, { size: 17, color: o.labelColor ?? o.color ?? WHITE, z: 8, gap: 4 });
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
      m.addUpdater(() => { m.p = mapPt(point(p)); });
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

  root.MICRO = MICRO;
})(typeof window !== 'undefined' ? window : globalThis);
