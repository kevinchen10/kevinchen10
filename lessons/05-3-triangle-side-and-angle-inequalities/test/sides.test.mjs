import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const SD = createRequire(import.meta.url)('../src/sides.js');
const near = (a, b, tol = 0.06) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);

test('the portrait from above: centered EA = EB = 5 and ∡A = ∡B = 53°; near B, EA > EB and ∡B > ∡A', () => {
  const c = SD.over(SD.OVER.center);
  near(c.EA, 5, 1e-9); near(c.EB, 5, 1e-9); near(c.A, 53.13); near(c.B, 53.13);
  assert.equal(SD.fmtLen(c.EA), '5'); assert.equal(SD.fmtDeg(c.A), '53');
  const n = SD.over(SD.OVER.near);
  near(n.EA, 5.83); near(n.EB, 2.28); near(n.A, 22.17); near(n.B, 74.74);
  assert.equal(SD.fmtLen(n.EA), '5.8'); assert.equal(SD.fmtLen(n.EB), '2.3');
  assert.equal(SD.fmtDeg(n.A), '22'); assert.equal(SD.fmtDeg(n.B), '75');
  assert.equal(SD.closer(SD.OVER.near), 'B'); assert.equal(SD.closer(SD.OVER.nearA), 'A'); assert.equal(SD.closer(SD.OVER.center), null);
});

test('the portrait from above: wherever the eye stands, the larger angle is opposite the longer side', () => {
  for (let x = -5.5; x <= 5.5; x += 0.25) {
    for (let y = -6; y <= -0.6; y += 0.2) {
      const o = SD.over([x, y]);
      if (Math.abs(o.EA - o.EB) < 1e-6) continue;
      assert.equal(o.EA > o.EB, o.B > o.A, `eye at ${x}, ${y}`);
    }
  }
});

test('the proof figure: D on CB with CD = CA, ∡1 = ∡2, and ∡CAB > ∡2 > ∡B', () => {
  const { A, B, C, D } = SD.PROOF;
  near(SD.dist(C, D), SD.dist(C, A), 1e-9);
  near(SD.dist(C, D) + SD.dist(D, B), SD.dist(C, B), 1e-9); // D lies between C and B
  near(D[0], 1.233, 1e-3); near(D[1], 1.568, 1e-3);
  assert.ok(SD.dist(B, C) > SD.dist(A, C));
  const a = SD.proofAngles();
  near(a.CAB, 66.2, 0.05); near(a.B, 29.5, 0.05); near(a.a1, 47.9, 0.05); near(a.a3, 18.3, 0.05);
  near(a.a1, a.a2, 1e-9);
  near(a.a1 + a.a3, a.CAB, 1e-9);
  near(a.a2 + a.ADB, 180, 1e-9); // a linear pair: ∠2 is an exterior angle of △ADB
  assert.ok(a.CAB > a.a2 && a.a2 > a.B);
});

test('the converse cases: C at x = 0.25 makes BC = AC; at x = 2.5, BC < AC and ∡CAB < ∡B', () => {
  const { A, B } = SD.PROOF;
  const eq = SD.caseC(SD.CASES.eq), lt = SD.caseC(SD.CASES.lt);
  near(SD.dist(eq, A), SD.dist(eq, B), 1e-9);
  near(SD.angleAt(A, eq, B), SD.angleAt(B, A, eq), 1e-9);
  assert.ok(SD.dist(lt, B) < SD.dist(lt, A));
  assert.ok(SD.angleAt(A, lt, B) < SD.angleAt(B, A, lt));
});

test('triangle ALE: 4, 5 and 3 cm; ∠L = 90° is the largest, ∠A the smallest; the tap points', () => {
  const { A, E, L } = SD.ALE;
  near(L[0], 0.7, 1e-9); near(L[1], 2.4, 1e-9);
  near(SD.dist(A, L), 4, 1e-9); near(SD.dist(A, E), 5, 1e-9); near(SD.dist(L, E), 3, 1e-9);
  const g = SD.aleAngles();
  near(g.L, 90, 1e-9); near(g.A, 36.87); near(g.E, 53.13);
  assert.ok(g.L > g.E && g.E > g.A);
  const tl = SD.tapPoint(L, A, E), ta = SD.tapPoint(A, L, E);
  near(tl[0], 0.573, 1e-3); near(tl[1], 1.509, 1e-3); near(ta[0], -1.362, 1e-3); near(ta[1], 0.379, 1e-3);
});

test('triangle RUM: 50°, 30°, 100°; RU is the longest side and RM the shortest', () => {
  const { R, U, M } = SD.RUM;
  near(SD.angleAt(R, U, M), 50, 1e-9); near(SD.angleAt(U, R, M), 30, 1e-9); near(SD.angleAt(M, R, U), 100, 1e-9);
  assert.equal(SD.longest('RUM', SD.RUM.angles), 'RU');
  assert.equal(SD.shortest('RUM', SD.RUM.angles), 'RM');
  assert.ok(SD.dist(R, U) > SD.dist(U, M) && SD.dist(U, M) > SD.dist(R, M));
  assert.equal(SD.opposite('ALE', 'L'), 'AE');
});
