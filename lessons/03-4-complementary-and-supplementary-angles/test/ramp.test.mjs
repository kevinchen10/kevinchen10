import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../src/ramp.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the ramp: 23 degrees with the ground, 67 with the wall, 157 on the other side', () => {
  near(R.B[0], -9.423, 1e-3);
  near(R.LENGTH, 10.236, 1e-2);
  assert.deepEqual(R.angles(), { ground: 23, wall: 67, far: 157 });
  assert.equal(23 + 67, 90);
  assert.equal(23 + 157, 180);
  assert.equal(R.complement(23), 67);
  assert.equal(R.supplement(23), 157);
});

test('the guess at the top: taps 2.2 out from C land where the lesson says', () => {
  const a = R.guessPoint(67), b = R.guessPoint(30);
  near(a[0], -2.025, 2e-3); near(a[1], 3.14, 2e-3); near(b[0], -1.1, 2e-3); near(b[1], 2.095, 2e-3);
  assert.equal(R.wallClose(67), true);
  assert.equal(R.wallClose(60), true);
  assert.equal(R.wallClose(30), false);
  // a point 2.2 out along the ramp's own heading is the truth
  const p = R.rampPoint(R.LENGTH);
  near(p[0], 0, 1e-3); near(p[1], 4, 1e-3);
});

test('42, 48, 42: complements of a complement are equal, not complementary', () => {
  assert.deepEqual(R.chain(42), { a: 42, b: 48, c: 42, sumAC: 84 });
  assert.notEqual(R.chain(42).sumAC, 90);
});

test('30, 90 and 60: no pair of the three is supplementary, and 30 with 60 is complementary', () => {
  assert.equal(R.THREE.reduce((a, b) => a + b, 0), 180);
  assert.deepEqual(R.pairs().map((p) => p.sum), [120, 90, 150]);
  assert.deepEqual(R.pairs().map((p) => R.kind(p.sum)), ['neither', 'complementary', 'neither']);
});

test('your turn: the supplement is twice the angle gives 60, not 90', () => {
  assert.equal(R.supplementTimes(2), 60);
  assert.equal(R.supplement(60), 120);
  assert.equal(R.supplementTimes(1), 90, '90 is the angle equal to its supplement');
  assert.notEqual(R.supplement(90), 2 * 90);
});

test('the sorting cards: obtuse, acute, right', () => {
  assert.deepEqual(R.cards().map((c) => c.kind), ['obtuse', 'acute', 'right']);
});

test('the live angles: every acute angle in range has an acute complement and an obtuse supplement', () => {
  for (let x = R.KIND_RANGE[0]; x <= R.KIND_RANGE[1]; x++) {
    const p = R.acuteParts(x);
    assert.equal(p.comp + x, 90); assert.equal(p.supp + x, 180);
    assert.equal(p.compKind, 'acute'); assert.equal(p.suppKind, 'obtuse');
  }
  for (let a = R.CHAIN_RANGE[0]; a <= R.CHAIN_RANGE[1]; a++) assert.equal(R.complement(R.complement(a)), a);
});

test('the next lesson\'s page: lines AB and CD cross at O, and the proof uses 2∠R', () => {
  const P = R.PAGE;
  assert.equal(Math.round(Math.abs(P.h.A - P.h.B)), 180);
  assert.equal(Math.round(Math.abs(P.h.D - P.h.C)), 180);
  assert.equal(P.lines.length, 7);
  assert.ok(P.lines[3].some((pc) => pc.tex === '\\angle AOD+\\angle AOC=2\\angle R'));
  assert.equal(P.rows(false).length, 7);
  assert.equal(P.rows(true).length, 9);
});
