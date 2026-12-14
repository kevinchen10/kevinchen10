// The lesson's own numbers, checked in Node: the hook's equation and why no real x solves it, complex arithmetic on every
// example the lesson works (sums, products, conjugates, quotients, powers of i, square roots of negatives), the loop of powers,
// the table of parts, the reservoir of the teaser, and the world boxes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const C = FIG.cx, W = FIG.W;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const same = (z, w) => near(z[0], w[0]) && near(z[1], w[1]);
const inside = (p, b) => p[0] >= b[0] && p[1] >= b[1] && p[0] <= b[2] && p[1] <= b[3];

test('the hook: x² − 6x + 13 = 0 has discriminant −16 and the solutions 3 ± 2i', () => {
  assert.equal(36 - 52, -16);
  assert.equal(FIG.v(0), 13);
  for (const x of [-1, 0, 1.5, 3, 3.5, 6, 7]) assert.ok(near(FIG.v(x), (x - 3) ** 2 + 4), `(x − 3)² + 4 at ${x}`);
  for (const z of [[3, 2], [3, -2]]) {
    const val = C.add(C.sub(C.mul(z, z), C.mul([6, 0], z)), [13, 0]);
    assert.ok(same(val, [0, 0]), `${z} solves it`);
  }
  assert.ok(same(C.mul([3, 2], [3, 2]), [5, 12]), '(3 + 2i)² = 5 + 12i');
  assert.ok(same(C.div([6, 4], [2, 0]), [3, 2]), '(6 + 4i)/2 = 3 + 2i');
});

test('never-zero: the value never gets below 4 and never meets x; the readout numbers', () => {
  const L = FIG.line;
  assert.deepEqual([L.x0, L.x1, L.snap, L.start, L.need], [-1, 7, 0.1, 0, 3]);
  let lo = Infinity, gap = Infinity;
  for (let x = L.x0; x <= L.x1 + 1e-9; x += L.snap) { lo = Math.min(lo, FIG.v(x)); gap = Math.min(gap, Math.abs(FIG.v(x) - x)); }
  assert.ok(near(lo, 4), 'lowest value 4');
  assert.ok(gap >= 0.75 - 1e-9, `x and its value come within ${gap}`);
  assert.ok(near(FIG.v(3.5) - 3.5, 0.75), 'closest at x = 3.5');
  assert.ok(49 - 52 < 0, 'x² − 7x + 13 has no real root');
  assert.deepEqual([3, 6, 1.5].map((x) => FIG.v(x).toFixed(1)), ['4.0', '13.0', '6.3']);
  // every value the handle can reach is on the drawn line
  assert.ok(FIG.v(L.x0) <= L.span[1] && FIG.v(L.x1) <= L.span[1] && L.x0 >= L.span[0]);
  for (const x of [L.x0, L.x1]) assert.ok(inside([x, 0], W.line) && inside([FIG.v(x), 0], W.line));
});

test('the parts table: 4 − 7i, −3/4 + 1/2 i, 5i and −9', () => {
  const rows = FIG.parts.rows;
  assert.deepEqual(rows.map((r) => r.z), [[4, -7], [-0.75, 0.5], [0, 5], [-9, 0]]);
  assert.deepEqual(rows.map((r) => r.re), ['4', '-\\tfrac{3}{4}', '0', '-9']);
  assert.deepEqual(rows.map((r) => r.im), ['-7', '\\tfrac{1}{2}', '5', '0']);
  const T = FIG.parts.wide, U = FIG.parts.tall;
  for (const y of T.rows) for (const x of T.cols) assert.ok(inside([x, y], W.parts));
  for (const x of T.cols) assert.ok(inside([x, T.head], W.parts));
  for (const y of U.rows) assert.ok(inside([0, y], W.partsTall) && inside([U.dx, y - U.dy], W.partsTall));
});

test('the arithmetic of the lesson', () => {
  assert.ok(same(C.add([2, 6], [5, -3]), [7, 3]), '(2 + 6i) + (5 − 3i) = 7 + 3i');
  assert.ok(same(C.sub([2, 6], [5, -3]), [-3, 9]), '(2 + 6i) − (5 − 3i) = −3 + 9i');
  assert.ok(same(C.sub([5, -3], [2, 6]), [3, -9]), 'the other order: 3 − 9i');
  assert.ok(same(C.mul([2, 6], [5, -3]), [28, 24]), '(2 + 6i)(5 − 3i) = 28 + 24i');
  assert.equal(10 - 18, -8, 'with i² = +1 the real part would be −8');
  assert.ok(same(C.mul([3, 4], [3, -4]), [25, 0]), '(3 + 4i)(3 − 4i) = 25');
  assert.equal(9 - 16, -7);
  assert.ok(same(C.mul([4, 3], [1, -2]), [10, -5]), '(4 + 3i)(1 − 2i) = 10 − 5i');
  assert.ok(same(C.mul([1, 2], [1, -2]), [5, 0]), '(1 + 2i)(1 − 2i) = 5');
  assert.ok(same(C.div([4, 3], [1, 2]), [2, -1]), '(4 + 3i)/(1 + 2i) = 2 − i');
  assert.ok(same(C.mul([2, -1], [1, 2]), [4, 3]), 'check: (2 − i)(1 + 2i) = 4 + 3i');
  assert.ok(same(C.mul([1, 2], [1, 2]), [-3, 4]), '(1 + 2i)² = −3 + 4i');
  assert.ok(same(C.mul([1, 2], [0, 1]), [-2, 1]), '(1 + 2i)i = −2 + i');
  assert.ok(same(C.mul([5, 0], [5, 0]), [25, 0]) && same(C.mul([0, 5], [0, 5]), [-25, 0]) && same(C.mul([0, -5], [0, -5]), [-25, 0]), '(±5i)² = −25');
  assert.ok(same(C.mul([0, 25], [0, 25]), [-625, 0]), '(25i)² = −625');
  assert.ok(same(C.mul(C.sqrt(-4), C.sqrt(-9)), [-6, 0]), '√−4 · √−9 = −6');
  assert.ok(same(C.sqrt(-4 * -9), [6, 0]), '√36 = 6');
  const r2 = Math.SQRT2;
  assert.ok(same(C.mul(C.sub(C.sqrt(8), C.sqrt(-2)), C.add([1, 0], C.sqrt(-9))), [5 * r2, 5 * r2]), '(√8 − √−2)(1 + √−9) = 5√2 + 5i√2');
  for (const z of [[-2, 3], [-2, -3]]) assert.ok(same(C.add(C.add(C.mul(z, z), C.mul([4, 0], z)), [13, 0]), [0, 0]), `${z} solves x² + 4x + 13 = 0`);
  assert.ok(same(C.mul([-2, 3], [-2, 3]), [-5, -12]));
  assert.equal(16 - 52, -36);
  assert.ok(same(C.div([7, 1], [1, -1]), [3, 4]), '(7 + i)/(1 − i) = 3 + 4i');
  assert.ok(same(C.mul([7, 1], [1, 1]), [6, 8]) && same(C.mul([1, -1], [1, 1]), [2, 0]));
  assert.ok(same(C.mul([3, 4], [1, -1]), [7, 1]), '(3 + 4i)(1 − i) = 7 + i');
  assert.ok(same(C.mul([7, -1], [1, -1]), [6, -8]), '(7 − i)(1 − i) = 6 − 8i');
  assert.ok(same(C.div([8, 8], [2, 0]), [4, 4]), 'with i² = +1: (8 + 8i)/2 = 4 + 4i');
});

test('powers of i: the loop, i³⁰ = −1, and each spot\'s stack', () => {
  const P = FIG.loop;
  assert.ok(same(FIG.ipow(30), [-1, 0]) && same(FIG.ipow(23), [0, -1]) && same(FIG.ipow(4), [1, 0]) && same(FIG.ipow(28), [1, 0]));
  for (let n = 0; n <= 32; n++) assert.ok(same(FIG.ipow(n), FIG.ipow(n % 4)));
  assert.deepEqual(P.spots.map((s) => s.tex), ['1', 'i', '-1', '-i']);
  for (let k = 0; k < 4; k++) {
    assert.ok(same(P.spots[k].z, FIG.ipow(k)), `spot ${k} is i^${k}`);
    const p = P.at(k), s = P.spots[k].p;
    assert.ok(near(Math.atan2(p[1], p[0]), Math.atan2(s[1], s[0])), `the pointer at ${k} steps sits by spot ${k}`);
    assert.ok(Math.hypot(p[0], p[1]) < Math.hypot(s[0], s[1]) - 0.4, 'the pointer stays inside the spot labels');
  }
  assert.deepEqual(P.stack(8), [[4, 8], [1, 5], [2, 6], [3, 7]]);
  assert.deepEqual(P.stack(8, [30]), [[4, 8], [1, 5], [2, 6, 30], [3, 7]]);
  const box = W.loop;
  for (const s of P.spots) assert.ok(inside(s.p, box) && inside(s.stackAt, box));
  for (let k = 0; k < 4; k++) assert.ok(inside(P.spots[k].p, W.loopNarrow) && inside(P.narrowStack[k], W.loopNarrow), 'the phone loop holds spot and stack');
  for (const k of [0, 2]) assert.ok(Math.abs(P.narrowStack[k][1]) > 0.5 && Math.abs(P.narrowStack[k][1]) < Math.abs(P.arcs[0].label[1]) - 0.3, 'a side stack sits between its spot and the "× i" below it');
  for (const a of P.arcs) for (const q of a.pts) assert.ok(Math.hypot(q[0], q[1]) < P.spotR - 0.3, 'an arc runs inside the spots');
  for (const a of P.arcs) assert.ok(inside(a.label, box) && Math.hypot(...a.label) > P.arcR + 0.2, 'each "× i" sits outside its arc');
  assert.ok(28 % 4 === 0 && 30 % 4 === 2);
});

test('the reservoir of the teaser fits its box', () => {
  for (const R of [FIG.res, FIG.resNarrow]) {
  for (const p of [...R.bank, ...R.floor, [R.dam[0], R.dam[1]], [R.dam[2], R.dam[3]], R.labA, R.labB, R.together]) assert.ok(inside(p, W.teaser), `${p}`);
  assert.ok(R.labA[0] > R.dam[2] && R.labB[0] > R.dam[2], 'the labels sit right of the dam');
  assert.ok(R.gateA[1] > R.gateB[3], 'gate A above gate B');
  assert.ok(R.together[1] > R.dam[3], '"together" above the dam');
  for (const p of [...R.bank, R.labA, R.together]) assert.ok(inside(p, R.box));
  assert.ok(R.bankX(R.level) > R.bank[0][0] && R.bankX(R.level) < R.bank[1][0], 'the water meets the bank');
  }
});
