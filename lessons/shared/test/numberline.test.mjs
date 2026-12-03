import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const NL = require('../src/numberline.js');

test('NL.map: coordinate and world point, both directions of growth', () => {
  const m = NL.map({ at: 2, unit: 3, dir: 1 });
  assert.equal(m.x(0), 2); assert.equal(m.x(2), 8); assert.equal(m.c(8), 2); assert.equal(m.c(-1), -1);
  const r = NL.map({ at: 2, unit: 3, dir: -1 });
  assert.equal(r.x(1), -1); assert.equal(r.c(-1), 1); assert.equal(r.c(5), -1);
  const d = NL.map({});
  assert.equal(d.x(4), 4); assert.equal(d.c(4), 4);
  for (const c of [-3.5, 0, 0.07, 12]) assert.ok(Math.abs(m.c(m.x(c)) - c) < 1e-12);
});

test('NL.snap: nearest multiple of the step, clamped', () => {
  assert.equal(NL.snap(3.4, 1), 3);
  assert.equal(NL.snap(3.5, 1), 4);
  assert.equal(NL.snap(-3.4, 1), -3);
  assert.equal(NL.snap(0.26, 0.25), 0.25);
  assert.equal(NL.snap(0.3, 0.1), 0.3, 'no floating-point dust');
  assert.equal(NL.snap(7.6, 1, [0, 7]), 7);
  assert.equal(NL.snap(-2, 1, [0, 7]), 0);
  assert.equal(NL.snap(14, 5, [0, 20]), 15);
  assert.equal(NL.snap(1234, 100, [0, 1164]), 1164, 'the clamp wins over the step');
});

test('NL.fmt: integers plain, up to three decimals, true minus, thousands comma', () => {
  assert.equal(NL.fmt(3), '3');
  assert.equal(NL.fmt(0), '0');
  assert.equal(NL.fmt(-0), '0');
  assert.equal(NL.fmt(0.07), '0.07');
  assert.equal(NL.fmt(7.125), '7.125');
  assert.equal(NL.fmt(7.5), '7.5');
  assert.equal(NL.fmt(2.0001), '2');
  assert.equal(NL.fmt(0.12345), '0.123');
  assert.equal(NL.fmt(-4), '−4');
  assert.equal(NL.fmt(-0.5), '−0.5');
  assert.equal(NL.fmt(1164), '1,164');
  assert.equal(NL.fmt(1000000), '1,000,000');
  assert.equal(NL.fmt(-1164.25), '−1,164.25');
  assert.equal(NL.fmt(999), '999');
  assert.equal(NL.fmt(-0.0001), '0', 'rounds to nothing: no negative zero');
});
