// The lesson's own numbers, checked in Node: the skid speeds, the powers and laws, scientific notation and the roots every
// beat shows, and the world boxes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const W = FIG.W;
const near = (a, b, e = 1e-9) => Math.abs(a - b) < e;

test('the skids: 30 ft gives 30 mi/h, 120 ft (four times) 60 mi/h (twice), 270 ft (nine times) 90 mi/h (three times)', () => {
  assert.equal(FIG.speed(FIG.skidA), 30);
  assert.equal(FIG.speed(FIG.skidB), 60);
  assert.equal(FIG.skidB / FIG.skidA, 4);
  assert.equal(FIG.speed(270), 90);
  assert.ok(near(FIG.speed(4 * 30), Math.sqrt(4) * Math.sqrt(30 * 30)), '√(4 · 30 · 30) = √4 · √(30 · 30)');
  assert.deepEqual(FIG.slideStops, [120, 270]);
  const { x0, x1, snap } = FIG.slide;
  for (const d of [30, ...FIG.slideStops]) assert.equal((d - x0) % snap, 0, `${d} is a snap stop`);
  assert.ok(x0 <= 30 && x1 >= 270);
  assert.ok(near(FIG.speed(65, 0.5), Math.sqrt(975)) && Math.round(FIG.speed(65, 0.5)) === 31, 'the guide\'s wet road');
});

test('powers and their laws: (−2)⁴ = 16, −2⁴ = −16, 2³ · 2⁴ = 2⁷, x⁸/x³ = x⁵, (x³)⁴ = x¹², 7⁰ = 1, 3⁻⁴ = 1/81', () => {
  assert.equal((-2) ** 4, 16);
  assert.equal(-(2 ** 4), -16);
  assert.equal(2 ** 3 * 2 ** 4, 2 ** 7);
  assert.notEqual(2 ** 3 * 2 ** 4, 2 ** 12);
  assert.notEqual(2 ** 3 * 2 ** 4, 4 ** 7);
  for (const x of [1.3, 2, -0.7]) {
    assert.ok(near(x ** 8 / x ** 3, x ** 5));
    assert.ok(near((x ** 3) ** 4, x ** 12, 1e-6));
  }
  assert.equal(7 ** 0 * 7 ** 2, 7 ** 2);
  assert.equal(3 ** -4, 1 / 81);
  assert.equal(3 ** 4 * 3 ** -4, 1);
});

test('the monomials: (3a²b)(2ab³)² = 12a⁴b⁷ and 10xy⁻³ / (2x⁻²y²) = 5x³/y⁵', () => {
  for (const [a, b] of [[1.5, 2], [-1, 0.5], [2, -3]]) {
    assert.ok(near((2 * a * b ** 3) ** 2, 4 * a ** 2 * b ** 6, 1e-6));
    assert.ok(near(3 * a ** 2 * b * (2 * a * b ** 3) ** 2, 12 * a ** 4 * b ** 7, 1e-6));
    const [x, y] = [a, b];
    assert.ok(near((10 * x * y ** -3) / (2 * x ** -2 * y ** 2), (5 * x ** 3) / y ** 5, 1e-6));
  }
});

test('scientific notation: 81,000,000,000,000 = 8.1 × 10¹³, 9.11 × 10⁻²⁸ has 27 zeros after the point, 0.000047 = 4.7 × 10⁻⁵', () => {
  assert.deepEqual(FIG.sci(81e12), { a: 8.1, n: 13 });
  assert.equal(String(81e12).length - 1, 13, 'the point hops 13 places');
  assert.deepEqual(FIG.sci(9.11e-28), { a: 9.11, n: -28 });
  assert.deepEqual(FIG.sci(0.000047), { a: 4.7, n: -5 });
  assert.equal(470000, 4.7e5);
  assert.ok(near(47e-6, 0.000047, 1e-15));
  assert.deepEqual(FIG.sci(6e5), { a: 6, n: 5 });
  assert.ok(near(3e8 * 2e-3, 6e5, 1e-6), 'the guide: (3 × 10⁸)(2 × 10⁻³) = 6 × 10⁵');
});

test('roots: √49 = 7, ∛(−125) = −5, ⁴√(−16) is not real, ⁵√(−1) = −1, √0 = 0, √((−6)²) = 6', () => {
  assert.equal(FIG.root(49, 2), 7);
  assert.equal(FIG.root(-125, 3), -5);
  assert.equal(FIG.root(-16, 4), null);
  assert.equal(FIG.root(-1, 5), -1);
  assert.equal(FIG.root(0, 2), 0);
  assert.equal(FIG.root((-6) ** 2, 2), 6);
  assert.equal(FIG.root(6 ** 2, 2), 6);
  assert.ok(near(Math.sqrt(2.5 ** 2), 2.5));
  assert.equal(Math.sqrt(4 * 9), Math.sqrt(4) * Math.sqrt(9));
});

test('radicals: √18 + √50 = 8√2, √12 + √75 = 7√3 (not √87), √(36 + 64) = 10 but √36 + √64 = 14, 3/√5 = 3√5/5', () => {
  assert.deepEqual(FIG.split(18), [3, 2]);
  assert.deepEqual(FIG.split(50), [5, 2]);
  assert.deepEqual(FIG.split(12), [2, 3]);
  assert.deepEqual(FIG.split(75), [5, 3]);
  assert.deepEqual(FIG.split(147), [7, 3]);
  assert.ok(near(Math.sqrt(18) + Math.sqrt(50), 8 * Math.SQRT2));
  assert.ok(near(Math.sqrt(12) + Math.sqrt(75), 7 * Math.sqrt(3)));
  assert.ok(Math.abs(Math.sqrt(87) - 7 * Math.sqrt(3)) > 2);
  assert.equal(Math.sqrt(36 + 64), 10);
  assert.equal(Math.sqrt(36) + Math.sqrt(64), 14);
  assert.ok(near(3 / Math.sqrt(5), (3 * Math.sqrt(5)) / 5));
  assert.equal((7 * Math.sqrt(3)).toFixed(1), '12.1', 'the guide: 7√3 ≈ 12.1');
  assert.equal(Math.sqrt(87).toFixed(1), '9.3', 'the guide: √87 ≈ 9.3');
});

test('rational exponents: 8^(1/3) = 2, (8/3)³ ≈ 19, 27^(2/3) = 9', () => {
  assert.equal(FIG.root(8, 3), 2);
  assert.equal(Math.round((8 / 3) ** 3), 19);
  assert.equal(FIG.root(27, 3) ** 2, 9);
  assert.ok(near(27 ** (2 / 3), 9, 1e-9));
});

test('the road, the field and the boxes frame what each beat draws', () => {
  const inBox = (b, x, y) => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3];
  for (const d of [FIG.skidA, FIG.skidB]) {
    const c = FIG.car(d, FIG.lanes.B);
    assert.ok(c.body.every(([x, y]) => inBox(W.road, x, y)), `car at ${d}`);
    assert.ok(c.body.every(([, y]) => y >= FIG.lanes.B && y <= FIG.lanes.B + FIG.lanes.h), 'the car sits in its lane');
    assert.equal(Math.max(...c.body.map((p) => p[0])) - Math.min(...c.body.map((p) => p[0])), 16, 'a 16 ft car');
  }
  assert.ok(FIG.car(FIG.skidA, FIG.lanes.A).body.every(([x, y]) => inBox(W.road, x, y) && y <= FIG.lanes.A + FIG.lanes.h));
  assert.ok(inBox(W.slide, FIG.slide.x1, FIG.slide.y) && inBox(W.slide, FIG.slide.x0, FIG.slide.y));
  for (const c of [-6, 6, 0]) assert.ok(inBox(W.confess, c, 0));
  assert.ok(inBox(W.area, 8, 1.414) && inBox(W.area, 0, 0));
  assert.ok(inBox(W.field, 0, 0) && inBox(W.field, 30, 30));
  // the strip mowed all the way round covers the edge, and the mower rides inside it
  assert.equal(FIG.strip(0).length, 0);
  assert.equal(FIG.strip(4).length, 4);
  const area = FIG.strip(4).reduce((t, [a, b, c, d]) => t + (c - a) * (d - b), 0);
  assert.equal(area, 4 * 30 * 3, 'four pieces 30 by 3 (the corners counted twice, as the teaser warns)');
  assert.equal(30 * 30 - 24 * 24, 324, 'the strip itself: 30² − 24²');
  for (const p of [0, 0.5, 1.5, 2.5, 3.5, 4]) { const [x, y] = FIG.mower(p); assert.ok(x >= 0 && x <= 30 && y >= 0 && y <= 30, `mower at ${p}`); }
});
