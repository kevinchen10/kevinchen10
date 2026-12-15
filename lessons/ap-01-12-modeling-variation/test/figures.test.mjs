// The lesson's own numbers, checked in Node: the lamp of the hook (900 lux at 1 m, a ninth at 3 m), the storm (2 km at 6 s,
// k = 1/3, 5 km at 15 s), the stopping distances (45 ft at 30 mi/h, 180 ft at 60), the gas (4 atm in 3 L, 8 atm in 1.5 L,
// P = 12/V), the your turn (3 atm in 8 L, 4 atm in 6 L, the tempting 2.25), the brightness factor (×18), gravity's quarter,
// the three windows of the inverse-square picture, and the world boxes (each holds what the lesson draws in it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const W = FIG.W;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const inside = (p, b, m = 0) => p[0] >= b[0] + m && p[0] <= b[2] - m && p[1] >= b[1] + m && p[1] <= b[3] - m;
const boxIn = (r, b) => inside([r[0], r[1]], b) && inside([r[2], r[3]], b);
const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

test('the bases: y = x, y = 1/x, y = 1/x²; a model is a·base(x)', () => {
  assert.equal(FIG.lin(3), 3);
  assert.equal(FIG.inv(4), 0.25);
  assert.equal(FIG.inv2(2), 0.25);
  assert.ok(near(FIG.direct(1 / 3)(15), 5));
  assert.equal(FIG.inverse(12)(1.5), 8);
});

test('the lamp: 900 lux at 1 m; brightness varies as 1/d², so 100 lux at 3 m (not 300, not about 33)', () => {
  const { d1, d2, lux1 } = FIG.lamp;
  assert.deepEqual([d1, d2, lux1], [1, 3, 900]);
  const B = (d) => lux1 * (d1 * d1) / (d * d);
  assert.equal(B(d2), 100);
  assert.equal(FIG.lamp.lux2, 100);
  assert.equal(lux1 / 3, 300); // the "third" box: inverse, no square
  assert.ok(near(lux1 / 27, 33.33, 0.01)); // the "27th" box: a cube
  const { bulb, book } = FIG.lamp;
  assert.deepEqual(bulb, [0, 2]);
  for (const x of [d1, d2]) assert.ok(boxIn([x, book.y0, x + book.w, book.y1], W.lamp), `the book at ${x} m in the lamp box`);
  assert.ok(inside(bulb, W.lamp));
});

test('the storm: 2 km at 6 s gives k = 1/3; 15 s gives 5 km (not 45, not 11)', () => {
  const { d, t, t2, listener } = FIG.storm;
  assert.ok(near(d / t, 1 / 3));
  assert.ok(near(FIG.storm.k, 1 / 3));
  assert.ok(near(FIG.storm.k * t2, 5));
  assert.equal(FIG.storm.d2, 5);
  assert.equal(t2 * 3, 45);
  assert.equal(t2 - (t - d), 11);
  assert.ok(near(t2 / t, 2.5));
  assert.ok(near(2.5 * d, 5));
  assert.equal(listener, 12, 'the listener is 12 world units from the bolt: 1 unit = 1/6 km');
  for (const p of [FIG.storm.cloud, [0, 0], [listener, 0]]) assert.ok(inside(p, W.storm), `${p} in the storm box`);
  for (const p of [[0, 0], [t, d], [3, 1], [t2, FIG.storm.d2]]) assert.ok(inside(p, W.stormLine), `${p} in the storm plane`);
});

test('the three lines of origin-guess: only y = 2x passes through the origin; all three cross the box', () => {
  const L = FIG.originLines;
  assert.deepEqual(L.map((l) => l.id), ['r', 'w1', 'w2']);
  assert.deepEqual(L.map((l) => l.m * 0 + l.b), [0, 3, 2]);
  assert.equal(2 * 1 + 3, 5);
  assert.equal(2 * 2 + 3, 7);
  for (const l of L) assert.ok(inside([0, l.b], W.origin));
  for (const l of L) assert.ok(inside(l.at, W.origin) && near(l.m * l.at[0] + l.b, l.at[1]), `${l.id}'s name sits on its line`);
});

test('stopping distance: D = s²/20, 45 ft at 30 mi/h, 180 ft at 60 mi/h; the bars are 1 unit = 10 ft', () => {
  const { s1, D1, s2, D2, k, unit } = FIG.brake;
  assert.equal(k * s1 * s1, D1);
  assert.equal(k * s2 * s2, D2);
  assert.equal(D1 / (s1 * s1), 1 / 20);
  assert.equal(D2 / D1, 4);
  assert.deepEqual([D1 / unit, D2 / unit], [4.5, 18]);
  for (const b of [W.bars, W.barsNarrow]) for (const p of [[0, 1], [18, 2], [4.5, 4]]) assert.ok(inside(p, b), `${p} in ${b}`);
});

test('the gas: 4 atm in 3 L, k = 12, 8 atm in 1.5 L; the piston at x = 2V', () => {
  const { V, P, k, V2, P2 } = FIG.gas;
  assert.equal(P * V, k);
  assert.equal(k / V2, P2);
  assert.equal(FIG.piston(V), 6);
  assert.equal(FIG.piston(V2), 3);
  const dots = FIG.gasDots();
  assert.equal(dots.length, 30);
  assert.ok(dots.every(([u, v]) => u > 0 && u < 1 && v > 0 && v < 1));
  assert.deepEqual(FIG.gasDots(), dots, 'the same spots every time');
  assert.ok(boxIn([0, 0, 7, 2], W.gas));
});

test('pv-explore: the handle runs 1 to 12 in halves; PV is 12 at every stop; the cylinder fits the box', () => {
  const { lo, hi, snap } = FIG.pv;
  assert.deepEqual([lo, hi, snap], [1, 12, 0.5]);
  for (let v = lo; v <= hi; v += snap) { assert.ok(near(v * FIG.inverse(12)(v), 12)); assert.ok(inside([v, 12 / v], W.pv)); }
  assert.deepEqual(FIG.pvDots, [[1, 12], [2, 6], [3, 4], [6, 2], [12, 1]]);
  for (const p of FIG.pvDots) assert.equal(p[0] * p[1], 12);
  assert.ok(boxIn([6.5, 9, 12.5, 11], W.pv));
  // the small cylinder sits above the curve wherever it is drawn
  for (let x = 6.5; x <= 12.5; x += 0.5) assert.ok(12 / x < 9);
});

test('the your turn: 3 atm in 8 L squeezed to 6 L is 4 atm; the tempting direct answer is 2.25 atm', () => {
  const { P, V, V2, k, P2, wrong } = FIG.yt;
  assert.equal(P * V, k);
  assert.equal(k / V2, P2);
  assert.equal(P2, 4);
  assert.equal(P * V2 / V, wrong);
  assert.equal(wrong, 2.25);
  for (const p of [[V, P], [V2, P2], [V2, wrong], [0, 0]]) assert.ok(inside(p, W.why), `${p} in the your-turn-why box`);
});

test('brightness: B = kL/d²; doubling L and dividing d by 3 multiplies B by 18', () => {
  const B = (L, d) => L / (d * d);
  assert.ok(near(B(2, 1 / 3) / B(1, 1), 18));
  assert.ok(near(B(2, 1 / 3) / B(1, 1), FIG.factor));
  assert.ok(near(B(1, 3) / B(1, 1), 1 / 9));
});

test('gravity: F = 1/r²; at r = 2 a quarter of the pull at r = 1', () => {
  assert.equal(FIG.inv2(1), 1);
  assert.equal(FIG.inv2(2), 0.25);
  const g = FIG.grav;
  assert.ok(boxIn([g.m1[0] - g.r1, -g.r1, g.m2[0] + g.r2, g.r1], W.gravity));
  for (const p of [[1, 1], [2, 0.25]]) assert.ok(inside(p, W.gravGraph));
});

test('spread: windows of 1, 4 and 9 tiles at 1, 2 and 3 m, inside the rays, never touching', () => {
  const ws = FIG.windows();
  assert.deepEqual(ws.map((w) => w.n * w.n), [1, 4, 9]);
  assert.deepEqual(ws.map((w) => w.x), [1, 2, 3]);
  for (const w of ws) assert.ok(boxIn(w.box, W.spread), `window ${w.n} in the box`);
  for (let i = 0; i < 2; i++) assert.ok(!overlap(ws[i].box, ws[i + 1].box), `windows ${i} and ${i + 1} apart`);
  for (const w of ws) assert.ok(w.box[2] - w.box[0] > 0 && near(w.box[2] - w.box[0], w.n * FIG.tile));
  // the bars fill the wedge between the rays through (1, ±0.5)
  for (const x of [1, 2, 3]) assert.ok(near(x * 0.5 * 2, x));
  assert.ok(inside([3.2, 1.6], W.spread) && inside([3.2, -1.6], W.spread));
});
