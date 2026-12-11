import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const R = createRequire(import.meta.url)('../src/rays.js');
const near = (a, b, e = 0.001) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the beam that just misses the Moon touches its top edge at B (2.5, 1.936), 14.48 degrees above the beam to the mirror', () => {
  near(R.TAN.deg, 14.4775, 0.001);
  near(R.TAN.point[0], 2.5); near(R.TAN.point[1], 1.9365);
  // B is on the Moon's circle, and the beam is perpendicular to the radius there
  near(Math.hypot(R.TAN.point[0] - R.MOON.c[0], R.TAN.point[1] - R.MOON.c[1]), R.MOON.r);
  const beam = [R.TAN.point[0] - R.A[0], R.TAN.point[1] - R.A[1]], radius = [R.TAN.point[0] - R.MOON.c[0], R.TAN.point[1] - R.MOON.c[1]];
  near(beam[0] * radius[0] + beam[1] * radius[1], 0, 1e-9);
});

test('the mirror C is on the Moon\'s near edge, on the beam from the laser A', () => {
  near(Math.hypot(R.C[0] - R.MOON.c[0], R.C[1] - R.MOON.c[1]), R.MOON.r);
  assert.equal(R.C[1], R.A[1]);
});

test('the crossing: named points sit at the designed spots, and the two straight lines are made of opposite rays', () => {
  const at = (id) => R.crossPoint(id, 3.6);
  near(at('C')[0], -3.383); near(at('C')[1], -1.231);
  near(at('E')[0], 3.383); near(at('E')[1], 1.231);
  near(at('T')[0], 0.932); near(at('T')[1], 3.477);
  near(at('R')[0], -0.932); near(at('R')[1], -3.477);
  assert.ok(R.opposite(R.CROSS.C, R.CROSS.E));
  assert.ok(R.opposite(R.CROSS.T, R.CROSS.R));
  assert.ok(!R.opposite(R.CROSS.C, R.CROSS.T));
});

test('the four corner angles: CAT and EAR are 125 degrees, TAE and RAC are 55 (never shown)', () => {
  const g = (a, b) => R.gap(R.CROSS[a], R.CROSS[b]);
  assert.equal(g('C', 'T'), 125); assert.equal(g('E', 'R'), 125);
  assert.equal(g('T', 'E'), 55); assert.equal(g('R', 'C'), 55);
  assert.equal(g('C', 'E'), 180); assert.equal(g('T', 'R'), 180);
});

test('linear pairs with angle CAT are TAE and RAC; EAR is its vertical angle, not a linear pair', () => {
  const cat = ['C', 'T'];
  assert.ok(R.linearPair(cat, ['T', 'E']));
  assert.ok(R.linearPair(cat, ['R', 'C']));
  assert.ok(!R.linearPair(cat, ['E', 'R']));
  assert.ok(R.vertical(cat, ['E', 'R']));
  assert.ok(R.vertical(['T', 'E'], ['R', 'C']));
  assert.ok(!R.vertical(cat, ['T', 'E']));
});

test('four rays from a point make six angles: every pair, opposite rays included', () => {
  assert.equal(R.countAngles(4), 6);
  const all = R.pairs(['C', 'E', 'T', 'R']);
  assert.equal(all.length, 6);
  assert.equal(all.filter(([a, b]) => R.opposite(R.CROSS[a], R.CROSS[b])).length, 2, 'two of them are straight angles');
  assert.equal(R.countAngles(2), 1);
  assert.equal(R.countAngles(3), 3);
});

test('place: a point of line AB is at A, at B, between them, beyond B, or on the far side of A; only the last is off ray AB', () => {
  // A at -4, B at 2, as on the lesson's line
  assert.equal(R.place(-6, -4, 2), 'before');
  assert.equal(R.place(-1, -4, 2), 'between');
  assert.equal(R.place(5, -4, 2), 'beyond');
  assert.equal(R.place(-3.95, -4, 2, 0.12), 'A');
  assert.equal(R.place(2.1, -4, 2, 0.12), 'B');
  // it reads along the line, so it works when B is left of A (ray BA)
  assert.equal(R.place(-6, 2, -4), 'beyond');
  assert.equal(R.place(5, 2, -4), 'before');
  for (const k of ['A', 'B', 'between', 'beyond']) assert.equal(R.onRay(k), true, k);
  assert.equal(R.onRay('before'), false);
});
