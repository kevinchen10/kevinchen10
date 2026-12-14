// Shapes and numbers for "Exponents and Radicals" (window.FIG): the colors, the skid-mark speeds, scientific notation, the
// roots the lesson takes apart, the road and its cars, the field of the teaser, and every world box the lesson frames. World
// units are feet on the road and the field and number-line units on the line, y up. The quantity colors: white bases, the
// first factor, speeds and the line; lavender the second power or factor being combined; violet (periwinkle) every exponent
// and root index and the braces that count factors; gold skid lengths and distances from 0; pink the common root √2 of the
// area picture; blue the truth at its reveal; gray notes, cancelled factors and the road.
(function (root) {
  const E = root.E || {};
  const K = {
    text: '#FFFFFF', muted: '#888888', gold: '#F0AC5F', pink: '#EE8FC6', lav: '#C08CE8', violet: '#8C93F5',
    guess: '#FFFF00', truth: '#58C4DD', right: '#83c167', wrong: '#fc6255', black: '#000000',
  };
  const F = { K };
  const onStage = (list) => list.filter((m) => m && m.scene);
  F.fade = (list, runTime = 0.5) => { const l = onStage([...new Set([list].flat(Infinity))]); return l.length ? E.FadeOut(l, { runTime }) : E.Wait(0.01); };

  // ---------------------------------------------------------------- the skid marks: s = √(30fd) miles per hour
  F.speed = (d, f = 1) => Math.sqrt(30 * f * d);
  F.skidA = 30; F.skidB = 120;
  F.slideStops = [120, 270];
  F.slide = { x0: 10, x1: 280, snap: 10, y: 8 };

  // ---------------------------------------------------------------- numbers
  const clean = (x) => +x.toPrecision(12);
  // scientific notation of a positive number: { a, n } with 1 ≤ a < 10 and x = a × 10ⁿ
  F.sci = (x) => {
    let n = Math.floor(Math.log10(x)), a = clean(x / 10 ** n);
    if (a >= 10) { a = clean(a / 10); n += 1; }
    if (a < 1) { a = clean(a * 10); n -= 1; }
    return { a, n };
  };
  // the largest square k² that divides n: n = k²·m
  F.split = (n) => { let k = 1; for (let j = 2; j * j <= n; j++) if (n % (j * j) === 0) k = j; return [k, n / (k * k)]; };
  // the real nth root of a, or null when there is none (an even root of a negative)
  F.root = (a, n) => {
    if (n % 2 === 0 && a < 0) return null;
    const r = Math.sign(a) * Math.abs(a) ** (1 / n), k = Math.round(r);
    return Math.abs(k ** n - a) < 1e-9 ? k : r;
  };
  F.power = (a, n) => a ** n;

  // ---------------------------------------------------------------- the road (feet; lanes drawn wider than real ones)
  F.lanes = { A: 20, B: 0, h: 16 };
  F.track = (base) => [base + F.lanes.h / 3, base + (2 * F.lanes.h) / 3];
  // a car seen from the side, its rear wheel at x = d (where its skid ends), 16 ft long: the body's outline and its two wheels
  F.car = (d, base) => {
    const y = base + 3.2, x0 = d - 3, x1 = d + 13;
    const body = [[x0, y], [x0, y + 4], [x0 + 3, y + 4.6], [d + 2, y + 8.6], [d + 8, y + 8.6], [d + 10.4, y + 4.6], [x1, y + 4], [x1, y + 1], [x1 - 0.8, y], [x0, y]];
    return { body, wheels: [[d, y], [d + 10, y]], r: 2 };
  };

  // ---------------------------------------------------------------- the teaser's field (feet): a square and its mowed strip
  F.field = { side: 30, strip: 3 };
  // the strip's four pieces, mowed in turn along the edge (counterclockwise from the lower left): [x0, y0, x1, y1] at progress
  // p ∈ [0, 4] (piece k is mowed while k ≤ p ≤ k + 1)
  F.strip = (p) => {
    const s = F.field.side, w = F.field.strip;
    const full = [[0, 0, s, w], [s - w, 0, s, s], [0, s - w, s, s], [0, 0, w, s]];
    const out = [];
    for (let k = 0; k < 4; k++) {
      const t = Math.max(0, Math.min(1, p - k));
      if (t <= 0) break;
      const [x0, y0, x1, y1] = full[k];
      if (k === 0) out.push([x0, y0, x0 + (x1 - x0) * t, y1]);
      else if (k === 1) out.push([x0, y0, x1, y0 + (y1 - y0) * t]);
      else if (k === 2) out.push([x1 - (x1 - x0) * t, y0, x1, y1]);
      else out.push([x0, y1 - (y1 - y0) * t, x1, y1]);
    }
    return out;
  };
  // where the mower is at progress p: the middle of the strip's leading edge
  F.mower = (p) => {
    const s = F.field.side, h = F.field.strip / 2, k = Math.min(3, Math.floor(p)), t = Math.max(0, Math.min(1, p - k));
    if (k === 0) return [t * (s - h), h];
    if (k === 1) return [s - h, h + t * (s - 2 * h)];
    if (k === 2) return [s - h - t * (s - 2 * h), s - h];
    return [h, s - h - t * (s - 2 * h)];
  };

  // ---------------------------------------------------------------- world boxes
  F.W = {
    road: [-12, -5, 150, 40],
    slide: [-12, -5, 300, 20],
    confess: [-8.6, -1.4, 8.6, 4],
    area: [-1.6, -1.6, 9.6, 3.2],
    field: [-5, -5, 35, 35],
  };

  // ---------------------------------------------------------------- drawing helpers
  // an arrow from world point p to q (functions are read every frame)
  F.arrow = (p, q, o = {}) => {
    const color = o.color || K.muted, width = o.width ?? 2;
    const at = (x) => (typeof x === 'function' ? x() : x);
    const line = E.Line(at(p), at(q), { stroke: color, width, z: o.z ?? 8 });
    line.addUpdater(() => { line.pts = [at(p), at(q)]; });
    const head = root.W.chevron(() => at(q), () => { const a = at(p), b = at(q); return [b[0] - a[0], b[1] - a[1]]; }, { stroke: color, width, z: o.z ?? 8, len: 9 });
    const R = { line, head, mobs: [line, head] };
    R.show = (runTime = 0.6) => E.Succession([E.Create(line, { runTime }), E.FadeIn(head, { runTime: 0.2 })]);
    return R;
  };

  root.FIG = F;
  if (typeof module !== 'undefined' && module.exports) module.exports = F;
})(typeof window !== 'undefined' ? window : globalThis);
