import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../src/ratio.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the car and its model: 200 by 560 cm and 10 by 28 cm, ratio 20 for every pair of lengths', () => {
  assert.equal(R.CAR.width, 200); assert.equal(R.CAR.length, 560);
  assert.equal(R.MODEL.width, 10); assert.equal(R.MODEL.length, 28);
  assert.equal(R.SCALE, 20);
  assert.equal(R.ratio(200, 10), 20);
  assert.equal(R.ratio(560, 28), 20);
  near(R.ratio(2, 0.1), 20);                       // the widths in meters
  for (const p of R.PAIRS) assert.equal(p.car / p.model, 20, p.id);
  assert.equal(R.solveFourth(200, 10, 560), 28);   // 200/10 = 560/x
  assert.equal(200 * 28, 10 * 560);
  assert.throws(() => R.ratio(3, 0));
});

test('means and extremes: 7/11 = 21/33 has equal products 231', () => {
  const [a, b, c, d] = R.EXAMPLE;
  assert.deepEqual(R.products(a, b, c, d), { extremes: 231, means: 231 });
  assert.ok(R.isProportion(a, b, c, d));
  // the car's proportion 200/10 = 560/28: both products are 5,600
  assert.deepEqual(R.products(200, 10, 560, 28), { extremes: 5600, means: 5600 });
});

test('the geometric mean of 4 and 25 is 10, not the everyday average 14.5', () => {
  assert.equal(R.geometricMean(...R.GEO), 10);
  assert.ok(R.isProportion(4, 10, 10, 25));
  assert.ok(!R.isProportion(4, 14.5, 14.5, 25));
});

test('your turn: 22/7 and 355/113 are not a proportion (2,486 against 2,485), though both round to 3.14', () => {
  const [[a, b], [c, d]] = R.PI_FRACS;
  assert.deepEqual(R.products(a, b, c, d), { extremes: 2486, means: 2485 });
  assert.ok(!R.isProportion(a, b, c, d));
  assert.equal((a / b).toFixed(2), '3.14');
  assert.equal((c / d).toFixed(2), '3.14');
  assert.equal(String(a / b).slice(0, 6), '3.1428');
  assert.equal(String(c / d).slice(0, 6), '3.1415');
});

test('the photo: the cars are the same size on screen, the band about three times as wide under the near one', () => {
  assert.equal(R.PHOTO.nearCar.w, R.PHOTO.farCar.w);
  const [yn, yf] = R.PHOTO.arrows;
  assert.ok(R.bandWidth(yn) / R.bandWidth(yf) > 2.5);
  // the side views keep one shape: length 3.5 times height at every size
  for (const w of [0.28, 3.2, 5.6]) near(w / R.carSide({ x: 0, y: 0, w }).h, 3.5);
});

test('the top view: the model is the car scaled by 1/20 about its center; at k = 20 it is the car', () => {
  const car = R.carTop(1).body, model = R.carTop(R.MODEL_S).body;
  const span = (ps, i) => Math.max(...ps.map((p) => p[i])) - Math.min(...ps.map((p) => p[i]));
  near(span(car, 0), 5.6); near(span(car, 1), 2);
  near(span(model, 0), 0.28); near(span(model, 1), 0.1);
  assert.equal(R.kOf(0.05), 1); assert.equal(R.kOf(1), 20);
  assert.deepEqual(R.homo([5.6, 2], 1), [5.6, 2]);
});

test('the arm spans: 6 ft = 72 in and 48 in = 4 ft give the same ratio 1.5', () => {
  const { albert, alabaster } = R.ARMS;
  assert.equal(albert.h * R.IN_PER_FT, 72);
  assert.equal(48 / R.IN_PER_FT, alabaster.h);
  assert.equal(72 / 48, 1.5);
  assert.equal(albert.h / alabaster.h, 1.5);
});
