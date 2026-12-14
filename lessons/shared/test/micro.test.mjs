// MICRO (src/micro.js): the pure helpers in Node. Every number is from the plan's §3.3 and §4.2, plus the anti-goal invariants of
// the course design: the drawn MC passes through the lowest points of the drawn ATC and AVC, ATC - AVC = AFC at every quantity,
// and a readout at a table quantity equals the table.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const MICRO = require('../src/micro.js');
const { fmt, fmtCol, fmtTex, smooth, production, costs, line, meet, lowerEnvelope, industrySupply } = MICRO;

const close = (a, b, eps = 1e-9, msg = '') => assert.ok(Math.abs(a - b) <= eps, `${msg} ${a} is not ${b} (eps ${eps})`);
const closeL = (a, b, eps = 1e-9, msg = '') => { assert.equal(a.length, b.length, `${msg} length ${a.length} vs ${b.length}`); a.forEach((x, i) => close(x, b[i], eps, `${msg} [${i}]`)); };
const range = (a, b, step = 1) => { const out = []; for (let v = a; v <= b + 1e-9; v += step) out.push(Math.round(v * 1e9) / 1e9); return out; };

const SALSA = () => costs({ q: range(0, 10), tc: [108, 120, 156, 216, 300, 408, 540, 696, 876, 1080, 1308] });
const WHEAT = () => costs.fromProduction(production({ L: range(0, 8), Q: [0, 19, 36, 51, 64, 75, 84, 91, 96] }), { fc: 400, wage: 200 });
const TOMATO = () => costs({ q: range(0, 7), tc: [14, 30, 36, 44, 56, 72, 92, 116] });
const REAL = () => costs({ q: range(0, 11), fc: 256, vc: (q) => q ** 3 - 12 * q ** 2 + 63 * q, mc: (q) => 3 * q ** 2 - 24 * q + 63 });
const PIE = () => costs({ q: range(0, 6), fc: 9, vc: [0, 1, 2.5, 4.75, 8.125, 13.1875, 20.78125] });

test('MICRO node export: the pure helpers only', () => {
  assert.deepEqual(Object.keys(MICRO).sort(), ['COLORS', 'costs', 'fmt', 'fmtCol', 'fmtTex', 'industrySupply', 'line', 'lowerEnvelope', 'meet', 'production', 'smooth']);
});

test('MICRO.COLORS: the course quantities, never green or red', () => {
  assert.deepEqual(MICRO.COLORS, { axis: '#888888', guess: '#FFFF00', truth: '#58C4DD', mc: '#F0AC5F', mp: '#F0AC5F', tc: '#5CD0B3', atc: '#5CD0B3',
    vc: '#C08CE8', avc: '#C08CE8', fc: '#8C93F5', afc: '#8C93F5', p: '#EE8FC6', mr: '#EE8FC6', d: '#EE8FC6', tr: '#EE8FC6', rect: '#FFFFFF', tp: '#FFFFFF' });
  for (const c of Object.values(MICRO.COLORS)) assert.ok(!/^#(83c167|fc6255)$/i.test(c), c);
});

test('MICRO.fmt: money, cents, int, num, sign, true minus, half up', () => {
  assert.equal(fmt(1308), '$1,308');
  assert.equal(fmt(81.6), '$81.60');
  assert.equal(fmt(-14), '−$14');
  assert.equal(fmt(3.375), '$3.38');
  assert.equal(fmt(36, { sign: true }), '+$36');
  assert.equal(fmt(5.0625), '$5.06');
  assert.equal(fmt(4.4375), '$4.44');
  assert.equal(fmt(120, { kind: 'cents' }), '$120.00');
  assert.equal(fmt(1308, { kind: 'int' }), '1,308');
  assert.equal(fmt(10.526315789, { kind: 'num' }), '10.53');
  assert.equal(fmt(19, { kind: 'num' }), '19');
  assert.equal(fmt(0), '$0');
  assert.equal(fmt(-0.001), '$0');
  assert.equal(fmt(-3.375), '−$3.38');
  assert.equal(fmt(1234567.891), '$1,234,567.89');
  assert.equal(fmt(-36, { sign: true }), '−$36');
  assert.equal(fmt(0, { sign: true }), '$0');
  assert.equal(fmt(1.005), '$1.01', 'half up on the decimal value, not on the binary one');
  assert.equal(fmt(2.5, { kind: 'int' }), '3');
  assert.equal(fmt(-2500, { kind: 'int' }), '−2,500');
  assert.equal(fmt(14.2, { kind: 'cents', sign: true }), '+$14.20');
  assert.equal(fmt(99.995), '$100', 'rounds up to a whole number of dollars and drops the cents');
  assert.throws(() => fmt(1, { kind: 'euros' }), /MICRO.fmt/);
});

test('MICRO.fmtTex: the same text with the dollar sign escaped for KaTeX', () => {
  assert.equal(fmtTex(1308), '\\$1{,}308');
  assert.equal(fmtTex(-14), '−\\$14');
  assert.equal(fmtTex(36, { sign: true }), '+\\$36');
  assert.equal(fmtTex(1308, { kind: 'int' }), '1{,}308');
  assert.equal(fmtTex(81.6), '\\$81.60');
});

test('MICRO.fmtCol: one decimal count down a column', () => {
  assert.deepEqual(fmtCol([120, 78, 72, 75, 81.6]), ['$120.00', '$78.00', '$72.00', '$75.00', '$81.60']);
  assert.deepEqual(fmtCol([120, 78, 72]), ['$120', '$78', '$72']);
  assert.deepEqual(fmtCol([1308, 1080]), ['$1,308', '$1,080']);
  assert.deepEqual(fmtCol([10.53, 12, null]), ['$10.53', '$12.00', '']);
  assert.deepEqual(fmtCol([19, 17.5], 'num'), ['19.00', '17.50']);
  assert.deepEqual(fmtCol([3.999, 4], 'money'), ['$4', '$4'], 'a value that rounds to whole dollars needs no cents');
});

test('MICRO.smooth: through every point, no overshoot, forced slopes', () => {
  const f = smooth([[0, 0], [1, 1], [2, 0]]);
  assert.equal(f.from, 0); assert.equal(f.to, 2); assert.deepEqual(f.knots, [[0, 0], [1, 1], [2, 0]]);
  let max = -Infinity, at = null;
  for (let x = 0; x <= 2 + 1e-9; x += 0.001) { const y = f(x); if (y > max) { max = y; at = x; } }
  close(max, 1, 1e-12); close(at, 1, 1e-9);
  for (const [x, y] of f.knots) close(f(x), y, 1e-12);
  assert.ok(Number.isNaN(f(-0.01)) && Number.isNaN(f(2.01)));
  assert.throws(() => smooth([[0, 0], [0, 1]]), /MICRO.smooth/);
  assert.throws(() => smooth([[1, 0], [0, 1]]), /MICRO.smooth/);
  assert.throws(() => smooth([[0, 0]]), /MICRO.smooth/);
  // monotone data stay monotone and inside their neighbors
  const g = smooth([[0, 0], [1, 0.1], [2, 5], [3, 5.1], [4, 9]]);
  let prev = -Infinity;
  for (let x = 0; x <= 4 + 1e-9; x += 0.01) { const y = g(x); assert.ok(y >= prev - 1e-12, `monotone at ${x}`); prev = y; }
  // a straight line comes out as that line
  const h = smooth([[0, 1], [1, 3], [2, 5], [4, 9]]);
  for (let x = 0; x <= 4; x += 0.1) close(h(x), 1 + 2 * x, 1e-12);
  // a forced slope of 0 makes a flat spot there
  const k = smooth([[0, 3], [1, 1], [2, 2], [3, 4]], { slopes: { 1: 0 } });
  close(k(1), 1, 1e-12);
  assert.ok(k(1 - 0.01) >= 1 - 1e-12 && k(1 + 0.01) >= 1 - 1e-12 && k(1 + 0.01) - 1 < 1e-3);
  // a forced slope past the monotone bound is clamped, with a console warning
  const warn = console.warn; let warned = 0; console.warn = () => { warned++; };
  try {
    const m = smooth([[0, 0], [1, 1], [2, 2]], { slopes: { 1: 50 } });
    let p = -Infinity;
    for (let x = 0; x <= 2 + 1e-9; x += 0.01) { assert.ok(m(x) >= p - 1e-12); assert.ok(m(x) >= -1e-12 && m(x) <= 2 + 1e-12); p = m(x); }
  } finally { console.warn = warn; }
  assert.ok(warned >= 1, 'clamped with a warning');
});

test('MICRO.production: rows, marginal products at midpoints, smooth TP and MP', () => {
  const P = production({ L: range(0, 8), Q: [0, 19, 36, 51, 64, 75, 84, 91, 96] });
  assert.deepEqual(P.rows[1], { l: 1, q: 19 });
  assert.equal(P.rows.length, 9);
  assert.deepEqual(P.steps.map((s) => s.mp), [19, 17, 15, 13, 11, 9, 7, 5]);
  assert.deepEqual(P.steps[2], { from: 2, to: 3, at: 2.5, dL: 1, dQ: 15, mp: 15 });
  for (const r of P.rows) close(P.at('tp', r.l), r.q, 1e-12);
  for (const s of P.steps) close(P.at('mp', s.at), s.mp, 1e-12);
  assert.ok(Number.isNaN(P.at('mp', 0.2)) && Number.isNaN(P.at('mp', 7.9)));
  assert.deepEqual([P.curve('mp').from, P.curve('mp').to], [0.5, 7.5]);
  assert.deepEqual([P.curve('tp').from, P.curve('tp').to], [0, 8]);
  assert.equal(P.curve('tp').fn(3), 51);
  assert.throws(() => production({ L: [0, 1], Q: [0] }), /MICRO.production/);
  assert.throws(() => production({ L: [0, 0], Q: [0, 1] }), /MICRO.production/);
  assert.throws(() => P.at('zz', 1), /MICRO.production/);
  // diminishing returns: the smooth TP never decreases
  let prev = -Infinity;
  for (let l = 0; l <= 8; l += 0.01) { const y = P.at('tp', l); assert.ok(y >= prev - 1e-12); prev = y; }
});

test('MICRO.costs: the small salsa maker (VC = 12 Q squared)', () => {
  const S = SALSA();
  assert.equal(S.kind, 'table'); assert.equal(S.fc, 108);
  assert.deepEqual(S.rows[4], { q: 4, fc: 108, vc: 192, tc: 300, afc: 27, avc: 48, atc: 75 });
  assert.deepEqual(S.rows[0], { q: 0, fc: 108, vc: 0, tc: 108, afc: null, avc: null, atc: null });
  assert.deepEqual(S.steps.map((s) => s.mc), [12, 36, 60, 84, 108, 132, 156, 180, 204, 228]);
  assert.equal(S.steps[7].at, 7.5);
  assert.deepEqual(S.steps[7], { from: 7, to: 8, at: 7.5, dQ: 1, dTC: 180, mc: 180 });
  assert.deepEqual(S.min('atc'), { q: 3, value: 72 });
  close(S.at('mc', 3), 72, 1e-9);
  assert.equal(S.interiorMin('avc'), null);
  assert.deepEqual(S.interiorMin('atc'), { q: 3, value: 72 });
  assert.equal(S.row(3).tc, 216); assert.equal(S.row(3.5), undefined);
  for (let q = 1; q <= 9.5 + 1e-9; q += 0.05) {
    close(S.at('atc', q), 108 / q + 12 * q, 1e-9, `atc ${q}`);
    close(S.at('mc', q), 24 * q, 1e-9, `mc ${q}`);
    close(S.at('avc', q), 12 * q, 1e-9, `avc ${q}`);
    close(S.at('afc', q), 108 / q, 1e-9, `afc ${q}`);
    close(S.at('vc', q), 12 * q * q, 1e-9, `vc ${q}`);
    close(S.at('tc', q), 108 + 12 * q * q, 1e-9, `tc ${q}`);
  }
  close(S.at('vc', 0.5), 3, 1e-9, 'vc between 0 and the first row');
  for (const q of [0.7, 2.5, 9.3]) close(S.at('atc', q) - S.at('avc', q) - 108 / q, 0, 1e-9, `atc - avc - afc at ${q}`);
  assert.equal(S.at('fc', 4), 108);
  // where the curves are not drawn
  assert.ok(Number.isNaN(S.at('atc', 0)) && Number.isNaN(S.at('avc', 0)) && Number.isNaN(S.at('afc', 0)));
  assert.ok(Number.isNaN(S.at('mc', 0.4)) && Number.isNaN(S.at('mc', 10.1)) && !Number.isNaN(S.at('mc', 0.5)) && !Number.isNaN(S.at('mc', 9.5)));
  close(S.at('mc', 10), 240, 1e-9, 'MC continues to the last row along its end slope');
  assert.ok(Number.isNaN(S.at('tc', 10.5)));
  assert.throws(() => S.at('zz', 1), /MICRO.costs/);
  const c = S.curve('mc'); assert.deepEqual([c.from, c.to], [0.5, 10]); close(c.fn(5), 120, 1e-9);
  assert.deepEqual([S.curve('atc').from, S.curve('atc').to], [1, 10]);
  assert.deepEqual([S.curve('tc').from, S.curve('tc').to], [0, 10]);
});

test('MICRO.costs: the wheat farm from its production table', () => {
  const S = WHEAT();
  assert.equal(S.fc, 400);
  assert.deepEqual(S.rows.map((r) => r.tc), [400, 600, 800, 1000, 1200, 1400, 1600, 1800, 2000]);
  assert.deepEqual(S.rows.map((r) => r.q), [0, 19, 36, 51, 64, 75, 84, 91, 96]);
  closeL(S.steps.map((s) => s.mc), [200 / 19, 200 / 17, 200 / 15, 200 / 13, 200 / 11, 200 / 9, 200 / 7, 40], 1e-9);
  assert.deepEqual(S.steps.map((s) => s.at), [9.5, 27.5, 43.5, 57.5, 69.5, 79.5, 87.5, 93.5]);
  const m = S.min('atc'); assert.equal(m.q, 75); close(m.value, 1400 / 75, 1e-9);
  close(S.at('mc', 75), 1400 / 75, 1e-9);
  close(S.at('atc', 75), 1400 / 75, 1e-9);
  assert.equal(S.interiorMin('avc'), null);
  closeL(S.rows.slice(1).map((r) => r.atc), [600 / 19, 800 / 36, 1000 / 51, 1200 / 64, 1400 / 75, 1600 / 84, 1800 / 91, 2000 / 96], 1e-9);
});

test('MICRO.costs: the tomato farm, its minimums and the shut-down rule numbers', () => {
  const S = TOMATO();
  assert.deepEqual(S.steps.map((s) => s.mc), [16, 6, 8, 12, 16, 20, 24]);
  assert.deepEqual(S.min('avc'), { q: 3, value: 10 });
  assert.deepEqual(S.min('atc'), { q: 4, value: 14 });
  assert.deepEqual(S.interiorMin('avc'), { q: 3, value: 10 });
  close(S.at('mc', 3), 10, 1e-9); close(S.at('mc', 4), 14, 1e-9);
  let best = { q: 0, v: Infinity };
  for (let q = 1; q <= 7 + 1e-9; q += 0.01) { const v = S.at('atc', q); if (v < best.v) best = { q, v }; }
  close(best.q, 4, 0.05, 'ATC lowest near 4'); close(best.v, 14, 0.03, 'ATC lowest value');
  assert.deepEqual(S.min('mc'), { q: 1.5, value: 6 });
  // step 2
  close(S.qAtPrice(18), 5, 1e-6); close(S.qAtPrice(14), 4, 1e-6); close(S.qAtPrice(10), 3, 1e-6); close(S.qAtPrice(16), 4.5, 1e-6); close(S.qAtPrice(9.99), 0, 1e-6);
  close(S.profit(18, 5), 18, 1e-9); close(S.profit(10, 3), -14, 1e-9);
  assert.deepEqual(S.breakEven(), { q: 4, value: 14 }); assert.deepEqual(S.shutDown(), { q: 3, value: 10 });
  assert.equal(S.tr(18, 5), 90);
  close(S.profit(14, 0), -14, 1e-9, 'no output loses the fixed cost');
  assert.ok(Number.isNaN(S.qAtPrice(40)), 'above the last marginal cost the table says nothing');
  assert.ok(Number.isNaN(S.qAtPrice(NaN)), 'no price, no output');
  // a firm at P = MC with profit: the profit rectangle height is P - ATC
  close(S.profit(16, S.qAtPrice(16)), (16 - S.at('atc', 4.5)) * 4.5, 1e-9);
});

test('MICRO.costs: the realistic schedule (R1: FC 256, VC = Q^3 - 12 Q^2 + 63 Q)', () => {
  const S = REAL();
  assert.equal(S.kind, 'function'); assert.equal(S.fc, 256);
  const a = S.min('avc'), t = S.min('atc'), m = S.min('mc');
  close(a.q, 6, 1e-6); close(a.value, 27, 1e-6);
  close(t.q, 8, 1e-6); close(t.value, 63, 1e-6);
  close(m.q, 4, 1e-6); close(m.value, 15, 1e-6);
  close(S.at('mc', 6), 27, 1e-9); close(S.at('mc', 8), 63, 1e-9);
  assert.deepEqual(S.rows[1], { q: 1, fc: 256, vc: 52, tc: 308, afc: 256, avc: 52, atc: 308 });
  assert.deepEqual(S.rows[8], { q: 8, fc: 256, vc: 248, tc: 504, afc: 32, avc: 31, atc: 63 });
  assert.deepEqual(S.rows.map((r) => r.vc), [0, 52, 86, 108, 124, 140, 162, 196, 248, 324, 430, 572]);
  assert.deepEqual(S.interiorMin('avc').q > 5.99 && S.interiorMin('atc').q > 7.99, true);
  for (const q of [1, 3.3, 6, 8, 10.7]) close(S.at('atc', q) - S.at('avc', q), 256 / q, 1e-9, `gap ${q}`);
  assert.ok(Number.isNaN(S.at('atc', 0)));
  close(S.at('mc', 4), 15, 1e-9);
  // MC rises through AVC's lowest point from below and ATC's after it
  assert.ok(S.at('mc', 5.9) < S.at('avc', 5.9) && S.at('mc', 6.1) > S.at('avc', 6.1));
  assert.ok(S.at('mc', 7.9) < S.at('atc', 7.9) && S.at('mc', 8.1) > S.at('atc', 8.1));
  // the default marginal cost is the derivative of vc
  const D = costs({ q: range(0, 11), fc: 256, vc: (q) => q ** 3 - 12 * q ** 2 + 63 * q });
  for (const q of [0, 1.7, 4, 9.2, 11]) close(D.at('mc', q), 3 * q * q - 24 * q + 63, 1e-5, `derivative at ${q}`);
  close(S.qAtPrice(27), 6, 1e-6); close(S.qAtPrice(63), 8, 1e-6); close(S.qAtPrice(26), 0, 1e-6);
});

test('MICRO.costs: the pie stand (a variable-cost table)', () => {
  const S = PIE();
  closeL(S.rows.slice(1).map((r) => r.atc), [10, 5.75, 4.5833333333, 4.28125, 4.4375, 4.9635416667], 1e-9);
  const m = S.min('atc'); assert.equal(m.q, 4); close(m.value, 4.28125, 1e-12);
  assert.equal(fmt(m.value), '$4.28');
  assert.equal(S.rows[2].tc, 11.5);
  closeL(S.steps.map((s) => s.mc), [1, 1.5, 2.25, 3.375, 5.0625, 7.59375], 1e-12);
});

test('MICRO.costs: errors', () => {
  assert.throws(() => costs({ q: [0, 1, 2], tc: [10, 12] }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [0, 1, 1], tc: [10, 12, 14] }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [1, 2, 3], tc: [10, 12, 14] }), /^Error: MICRO\.costs:.*0/);
  assert.throws(() => costs({ q: [0, 1], tc: [10, -1] }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [0, 1], fc: 5, vc: [0, -2] }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [0, 1], fc: -5, vc: [0, 2] }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [0, 1], fc: 5, vc: [0] }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [0, 2, 1], tc: [1, 2, 3] }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [0, 1] }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [0, 1], fc: 3, vc: 'x' }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs({ q: [0, 1], fc: 3, vc: (q) => -q - 1 }), /^Error: MICRO\.costs:/);
  assert.throws(() => costs.fromProduction({ rows: [] }, { fc: 1 }), /^Error: MICRO\.costs:/);
});

test('MICRO.costs: anti-goals hold for every table schedule', () => {
  const schedules = { salsa: SALSA(), wheat: WHEAT(), tomato: TOMATO(), pie: PIE() };
  for (const [name, S] of Object.entries(schedules)) {
    const last = S.rows[S.rows.length - 1].q, first = S.rows.find((r) => r.q > 0).q;
    // ATC - AVC = AFC at every quantity, and the totals agree with the averages
    for (let k = 0; k <= 200; k++) {
      const q = first + (last - first) * k / 200;
      close(S.at('atc', q) - S.at('avc', q), S.fc / q, 1e-9, `${name}: atc - avc = afc at ${q}`);
      close(S.at('tc', q), S.fc + S.at('vc', q), 1e-9, `${name}: tc = fc + vc at ${q}`);
      close(S.at('vc', q), q * S.at('avc', q), 1e-9, `${name}: vc = q avc at ${q}`);
      close(S.at('tc', q) / q, S.at('atc', q), 1e-9, `${name}: tc / q = atc at ${q}`);
    }
    // a readout at a table quantity equals the table, for every curve
    for (const r of S.rows) {
      close(S.at('tc', r.q), r.tc, 1e-9, `${name}: tc at ${r.q}`); close(S.at('vc', r.q), r.vc, 1e-9, `${name}: vc at ${r.q}`); close(S.at('fc', r.q), r.fc, 1e-12);
      if (r.q > 0) { for (const k of ['afc', 'avc', 'atc']) close(S.at(k, r.q), r[k], 1e-9, `${name}: ${k} at ${r.q}`); }
    }
    for (const s of S.steps) close(S.at('mc', s.at), s.mc, 1e-9, `${name}: mc at ${s.at}`);
    // MC passes through the lowest points of ATC and AVC
    for (const key of ['atc', 'avc']) {
      const m = S.interiorMin(key);
      if (!m) continue;
      close(S.at('mc', m.q), m.value, 1e-9, `${name}: mc through the ${key} minimum`);
      close(S.at(key, m.q), m.value, 1e-9);
      // and that is the curve's lowest point, to the pixel (a pixel is about 0.01 of a unit on a 600 px axis)
      let best = { q: first, v: Infinity };
      for (let k = 0; k <= 4000; k++) { const q = first + (last - first) * k / 4000, v = S.at(key, q); if (v < best.v) best = { q, v }; }
      close(best.q, m.q, (last - first) / 4000 * 1.01 + 1e-9, `${name}: ${key} lowest sample at the row`);
      assert.ok(best.v >= m.value - 1e-9, `${name}: nothing below the ${key} minimum`);
    }
    // MC rises through ATC from below at ATC's minimum (when there is one)
    const ma = S.interiorMin('atc');
    if (ma) {
      assert.ok(S.at('mc', ma.q - 0.2) < S.at('atc', ma.q - 0.2) + 1e-9, `${name}: below ATC left of the minimum`);
      assert.ok(S.at('mc', ma.q + 0.2) > S.at('atc', ma.q + 0.2) - 1e-9, `${name}: above ATC right of the minimum`);
    }
    // the curves never go negative
    for (let k = 0; k <= 100; k++) { const q = first + (last - first) * k / 100; for (const key of ['atc', 'avc', 'afc', 'tc', 'vc']) assert.ok(S.at(key, q) >= -1e-12, `${name}: ${key} >= 0 at ${q}`); }
  }
});

test('MICRO.line, meet, lowerEnvelope', () => {
  const L = line([[0, 10], [10, 0]]);
  assert.equal(L.slope, -1); assert.equal(L.at(4), 6); assert.equal(L.q(3), 7);
  const D = line([[0, 20], [100, 2]]);
  close(D.slope, -0.18, 1e-12); close(D.q(11), 50, 1e-9);
  assert.throws(() => line([[1, 1], [1, 5]]), /MICRO.line/);
  const flat = line([[0, 5], [10, 5]]);
  assert.ok(Number.isNaN(flat.q(3)));
  // meet: where demand meets supply
  const sup = line([[0, 2], [100, 18]]);
  const q = meet(D.at, sup.at, [0, 100]);
  close(D.at(q), sup.at(q), 1e-9);
  close(q, 18 / (0.18 + 0.16), 1e-7);
  assert.throws(() => meet((x) => x, (x) => x + 1, [0, 5]), /MICRO.meet/);
  assert.equal(meet((x) => x, (x) => 3, [3, 10]), 3, 'a root at an end');
  close(meet(Math.sin, () => 0, [3, 4]), Math.PI, 1e-9);
  // lowerEnvelope
  const f = (x) => 10 - x, g = (x) => 2 + 0.5 * x, h = (x) => 100;
  const E = lowerEnvelope([f, g, h], [0, 10]);
  assert.equal(E(0), 2); assert.equal(E.which(0), 1);
  close(E(10), 0, 1e-12); assert.equal(E.which(10), 0);
  assert.equal(E.which(5.2), 1); assert.equal(E.which(5.4), 0);
  assert.ok(Number.isNaN(E(-1)) && Number.isNaN(E(10.5)));
  const nan = lowerEnvelope([(x) => (x < 5 ? NaN : 1), (x) => 3], [0, 10]);
  assert.equal(nan(2), 3); assert.equal(nan.which(2), 1); assert.equal(nan(7), 1);
});

test('MICRO.industrySupply: n firms, from the shut-down price up', () => {
  const S = TOMATO();
  const sup = industrySupply(S, 100);
  close(sup.q(18), 500, 1e-4); close(sup.q(9), 0, 1e-9);
  close(sup.q(14), 400, 1e-4); close(sup.q(10), 300, 1e-4);
  const p0 = sup.param(10), p1 = sup.param(18);
  closeL(p0, [300, 10], 1e-4); closeL(p1, [500, 18], 1e-4);
  assert.equal(sup.pFrom, 10);
  assert.ok(sup.pTo >= 24 - 1e-9, 'up to the last marginal cost the schedule knows');
  const half = industrySupply(S, 50);
  close(half.q(18), 250, 1e-4);
  assert.throws(() => industrySupply(S, 0), /MICRO.industrySupply/);
});

// ---------------------------------------------------------------- the reviewer's fixes: MC is the slope of TC, MP of TP, MC reaches the last row
const deriv = (f, x, a, b, h = 1e-5) => (f(Math.min(b, x + h)) - f(Math.max(a, x - h))) / (Math.min(b, x + h) - Math.max(a, x - h));

test('MICRO.costs: the drawn MC is the slope of the drawn TC (exactly at every row, within 8% of the top of MC between rows)', () => {
  const schedules = { tomato: TOMATO(), salsa: SALSA(), wheat: WHEAT(), pie: PIE(), real: REAL() };
  for (const [name, S] of Object.entries(schedules)) {
    const last = S.q[S.q.length - 1], from = S.curve('mc').from, to = S.curve('mc').to;
    assert.equal(to, last, `${name}: MC is drawn to the last row`);
    const tc = (q) => S.at('tc', q);
    let top = 0;
    for (let k = 0; k <= 400; k++) top = Math.max(top, S.at('mc', from + (to - from) * k / 400));
    for (let k = 0; k <= 400; k++) {
      const q = from + (to - from) * k / 400, d = deriv(tc, q, S.q[0], last), m = S.at('mc', q);
      assert.ok(Math.abs(d - m) <= 0.08 * top, `${name}: TC' = ${d} but MC = ${m} at ${q}`);
    }
    // exactly where it matters most: at every table row the two agree
    // (the two rows beside ATC's lowest row may be bent a little so that ATC does not wiggle there)
    const ia = S.min('atc').q, qs = S.rows.map((r) => r.q), im = qs.indexOf(ia);
    for (const r of S.rows) {
      if (!(r.q >= from && r.q > 0)) continue;
      const beside = S.kind === 'table' && Math.abs(qs.indexOf(r.q) - im) === 1;
      close(deriv(tc, r.q, S.q[0], last, 1e-6), S.at('mc', r.q), beside ? 0.05 * top : 1e-4, `${name}: TC' at row ${r.q}`);
    }
  }
  // the tomato farm in particular: from 3 bushels up the two curves are within five cents (the one step where MC falls to its
  // lowest point is the loosest, about $1.60)
  const T = TOMATO();
  // K2 (part 4): qRising
  close(T.qRising(6), 1.5, 1e-6); close(T.qRising(8), 2.5, 1e-6); close(T.qRising(10), 3, 1e-6); close(T.qRising(18), 5, 1e-6);
  assert.ok(Number.isNaN(T.qRising(5)) && Number.isNaN(T.qRising(NaN)) && Number.isNaN(T.qRising(30)));
  assert.equal(T.qAtPrice(8), 0);
  for (let q = 3; q <= 7; q += 0.05) close(deriv((x) => T.at('tc', x), q, 0, 7), T.at('mc', q), 0.05, `tomato at ${q}`);
  // the anti-goals still hold with the forced slopes: MC through the lowest points, ATC - AVC = AFC
  close(T.at('mc', 3), T.at('avc', 3), 1e-9); close(T.at('mc', 4), T.at('atc', 4), 1e-9);
  for (const q of [1.3, 2.6, 3.9, 6.1]) close(T.at('atc', q) - T.at('avc', q), 14 / q, 1e-9);
});

test('MICRO.costs: MC reaches the last row; qAtPrice follows it; averages between 0 and the first row are defined but not drawn', () => {
  const S = TOMATO();
  assert.deepEqual([S.curve('mc').from, S.curve('mc').to], [0.5, 7]);
  for (const q of [6.6, 6.75, 7]) assert.ok(Number.isFinite(S.at('mc', q)), `MC at ${q}`);
  close(S.at('mc', 6.5), 24, 1e-9); close(S.at('mc', 7), 26, 1e-6, 'continued along the end slope (4 a bushel)');
  assert.ok(Number.isNaN(S.at('mc', 7.01)));
  close(S.qAtPrice(25), 6.75, 1e-6); assert.ok(Number.isNaN(S.qAtPrice(26.5)));
  assert.ok(Number.isNaN(S.qAtPrice(NaN)));
  assert.ok(Number.isFinite(S.at('avc', 0.5)) && Number.isFinite(S.at('atc', 0.5)));
  assert.equal(S.curve('avc').from, 1, 'the curve is drawn from the first row');
  assert.ok(Number.isNaN(S.at('avc', 0)));
  // a table that starts above 0: MC runs from the first midpoint to the last row
  const V = costs({ q: [2, 3, 4, 5], fc: 10, vc: [10, 14, 20, 30] });
  for (const q of [2.5, 3.3, 5]) assert.ok(Number.isFinite(V.at('mc', q)), `MC at ${q}`);
  assert.ok(Number.isNaN(V.at('mc', 2.2)));
});

test('MICRO.production: the drawn TP leaves each row with the slope MP has there; the chord over a unit step is the MP', () => {
  const tables = {
    wheat: { L: range(0, 8), Q: [0, 19, 36, 51, 64, 75, 84, 91, 96] },
    ice: { L: range(0, 4), Q: [0, 1000, 1800, 2400, 2800] },
    bend: { L: range(0, 8), Q: [0, 6, 20, 44, 70, 90, 100, 104, 105] },
  };
  for (const [name, spec] of Object.entries(tables)) {
    const P = production(spec), n = spec.L.length - 1;
    for (let l = 0.5; l <= n - 0.5 + 1e-9; l += 0.5) {
      // chord TP(l + 0.5) - TP(l - 0.5) at a half worker is the MP exactly; at a whole worker it is close to it
      const chord = P.at('tp', l + 0.5) - P.at('tp', l - 0.5);
      if (Number.isInteger(l - 0.5)) close(chord, P.at('mp', l), 1e-6, `${name}: chord at ${l}`);
    }
    for (let l = 0.5; l <= n - 0.5 + 1e-9; l += 0.01) {
      const d = deriv((x) => P.at('tp', x), l, 0, n);
      assert.ok(Math.abs(d - P.at('mp', l)) <= 0.12 * Math.max(...P.steps.map((s) => s.mp)), `${name}: TP' = ${d}, MP = ${P.at('mp', l)} at ${l}`);
    }
    for (let l = 0; l <= n; l++) close(P.at('tp', l), spec.Q[l], 1e-9, `${name}: TP through row ${l}`);
    let prev = -Infinity;
    for (let l = 0; l <= n + 1e-9; l += 0.01) { const y = P.at('tp', l); assert.ok(y >= prev - 1e-9, `${name}: TP never falls (${l})`); prev = y; }
  }
  // the lesson 3 numbers: the chord at every half worker (0.5 ... 7.5) is the MPL, and within 0.5 at whole workers (1 ... 7)
  const W = production(tables.wheat);
  for (let l = 0.5; l <= 7.5 + 1e-9; l += 1) close(W.at('tp', l + 0.5) - W.at('tp', l - 0.5), W.at('mp', l), 1e-6, `half worker ${l}`);
  for (let l = 1; l <= 7; l++) assert.ok(Math.abs(W.at('tp', l + 0.5) - W.at('tp', l - 0.5) - W.at('mp', l)) <= 0.5, `whole worker ${l}`);
  // where MP is straight (the wheat farm), TP is exactly the parabola through the rows
  for (let l = 0; l <= 8; l += 0.37) close(W.at('tp', l), 20 * l - l * l / 1, 1e-9, `TP at ${l}`);
});
