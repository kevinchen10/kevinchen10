import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../src/pairs.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} is not ${b}`);

test('the page: the figure puts the vertical pairs at 124.7 and 55.3 degrees, and each line is straight through O', () => {
  const { PAGE } = P;
  near(PAGE.angles.AOD, PAGE.angles.BOC); near(PAGE.angles.AOC, PAGE.angles.BOD);
  near(PAGE.angles.AOD + PAGE.angles.AOC, 180);
  near(PAGE.angles.AOD, 124.7488, 1e-3); near(PAGE.angles.AOC, 55.2512, 1e-3);
  near(P.gap(PAGE.h.A, PAGE.h.B), 180); near(P.gap(PAGE.h.C, PAGE.h.D), 180);
});

test('the page has seven lines and the long ones wrap into two rows only when narrow', () => {
  const { PAGE } = P;
  assert.equal(PAGE.lines.length, 7);
  assert.equal(PAGE.rows(false).length, 7);
  assert.equal(PAGE.rows(true).length, 9);
  assert.deepEqual(PAGE.rows(true).map((r) => r.k), [0, 1, 2, 2, 3, 4, 5, 5, 6]);
  assert.equal(PAGE.rows(true, 3).length, 4);
  near(PAGE.rowY(0), -0.1); near(PAGE.rowY(8), -7.3);
  assert.ok(PAGE.rowY(8) > PAGE.bottomNarrow && PAGE.rowY(6) > PAGE.bottom);
  const zh = PAGE.lines.flatMap((l) => l.pieces.filter((p) => p.zh).map((p) => p.zh)).join('');
  for (const w of ['对顶角相等', '已知', '直线', '相交于点', '求证', '证明', '等量减等量，差相等', '同理']) assert.ok(zh.includes(w), `lacks ${w}`);
  assert.ok(PAGE.lines.every((l) => l.gloss.length > 10));
});

test('a linear pair always adds to 180 and an equal one is two right angles', () => {
  for (const b of [45, 60, 100, 150]) near(P.linearPair(b).AOB + P.linearPair(b).BOC, 180);
  assert.deepEqual(P.linearPair(60), { AOB: 120, BOC: 60 });
  assert.deepEqual(P.linearPair(135), { AOB: 45, BOC: 135 });
  assert.deepEqual(P.linearPair(100), { AOB: 80, BOC: 100 });
  assert.deepEqual(P.linearPair(150), { AOB: 30, BOC: 150 });
  assert.deepEqual(P.linearPair(90), { AOB: 90, BOC: 90 });
});

test('lines SY and RT: across from each other equal, neighbors add to 180 (110/70, 140/40, 80/100)', () => {
  assert.deepEqual(P.crossing(160, 50), { SOT: 110, TOY: 70, YOR: 110, ROS: 70 });
  assert.deepEqual(P.crossing(160, 20), { SOT: 140, TOY: 40, YOR: 140, ROS: 40 });
  assert.deepEqual(P.crossing(160, 80), { SOT: 80, TOY: 100, YOR: 80, ROS: 100 });
  assert.deepEqual(P.crossing(160, 120), { SOT: 40, TOY: 140, YOR: 40, ROS: 140 });
  for (const t of [-5, 20, 50, 80, 120, 145]) { const a = P.crossing(160, t); near(a.SOT, a.YOR); near(a.TOY, a.ROS); near(a.SOT + a.TOY, 180); }
});

test('lines FB and AL: x = -16, both vertical angles 104 degrees and the other two 76', () => {
  const F = P.FEBAL;
  assert.equal(F.x, -16); assert.equal(F.fea, 104); assert.equal(F.bel, 104);
  assert.equal(P.solve(120, 1, 24, -5), -16);
  assert.equal(P.gap(F.F, F.A), 104); assert.equal(P.gap(F.B, F.L), 104);
  assert.equal(P.gap(F.A, F.B), 76); assert.equal(P.gap(F.L, F.F + 360), 76);
  assert.equal(P.gap(F.F, F.B), 180); assert.equal(P.gap(F.A, F.L), 180);
  // the follow-up in the guide: (6x - 1) + (20x - 1) = 180, so 26x = 182
  assert.equal(P.solve(0, 26, 182, 0), 7);
});

test('the ramp: 23 degrees at its foot and a 157 degree roof ridge add to 180', () => {
  const R = P.RAMP;
  assert.equal(R.deg, 23); assert.equal(R.ridgeAngle, 157);
  assert.equal(R.deg + R.ridgeAngle, 180);
  near(P.gap(P.heading(R.foot, R.eaveL), 0), 23, 1e-6);
});

test('your turn: x + x = 90 gives 45, and the other two angles are 135', () => {
  const x = P.solve(0, 2, 90, 0);
  assert.equal(x, 45); assert.equal(180 - x, 135);
});

test('the cube of the teaser: two crossings where the squares meet', () => {
  const { s, off, gap } = P.CUBE;
  assert.ok(off > 0 && off < s && gap > 0 && gap < off);
});
