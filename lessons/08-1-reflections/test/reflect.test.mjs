// The lesson's own numbers, from figures.js and the chapter's pure helpers (no browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const CH8 = require('../../shared/src/ch8.js');

const r = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
const deg = (v, p, q) => {
  const a = Math.atan2(p[1] - v[1], p[0] - v[0]), b = Math.atan2(q[1] - v[1], q[0] - v[0]);
  let d = Math.abs(a - b) * 180 / Math.PI;
  return d > 180 ? 360 - d : d;
};

test('woodcut: C′ and W′ are the reflections of C and W through x = 0; the slid spot is not', () => {
  const W = FIG.WOOD;
  assert.deepEqual(CH8.reflect(W.C, W.line), W.C1);
  assert.deepEqual(CH8.reflect(W.W, W.line), W.W1);
  assert.deepEqual(W.W1, [7.2, 3.4]);
  assert.ok(FIG.dist(W.slid, W.W1) > W.tol, 'a slid copy lands outside the tolerance');
  assert.equal(r(FIG.dist(W.C, W.W), 1), 3.9);
  assert.equal(r(FIG.dist(W.C1, W.W1), 1), 3.9);
  // every point of the day view lands in the night panel
  for (const pa of FIG.daySpec().paths) for (const p of pa.pts) {
    const q = CH8.reflect(typeof p === 'string' ? FIG.daySpec().points[p].p : p, W.line);
    assert.ok(q[0] > 0 && q[0] <= W.panel[2], `${q} is in the night panel`);
  }
});

test('construction: r = 3.6 about P (−3, 0.6) cuts ℓ at A (0, 2.59) and B (0, −1.39); the arcs about A and B meet at C (3, 0.6) = P′', () => {
  const C = FIG.CON;
  assert.deepEqual(C.A, [0, 2.59]);
  assert.deepEqual(C.B, [0, -1.39]);
  assert.equal(r(FIG.dist(C.P, C.Aex), 6), 3.6);
  assert.equal(r(FIG.dist(C.Aex, C.C), 6), 3.6);
  assert.equal(r(FIG.dist(C.Bex, C.C), 6), 3.6);
  assert.deepEqual(CH8.reflect(C.P, C.line), C.C);
  // ℓ is the perpendicular bisector of PC
  const pb = CH8.perpBisector(C.P, C.C);
  assert.equal(pb[0][0], 0);
  assert.equal(pb[1][0], 0);
});

test('two points: AB = A′B′ ≈ 3.76; C and D where AA′ and BB′ cross ℓ; ∡1 = ∡2 ≈ 49.6°, ∡3 = ∡4 ≈ 40.4°, ∡1 + ∡3 = 90°', () => {
  const T = FIG.TWO;
  assert.deepEqual(CH8.reflect(T.A, T.line), T.A1);
  assert.deepEqual(CH8.reflect(T.B, T.line), T.B1);
  assert.equal(r(FIG.dist(T.A, T.B)), 3.76);
  assert.equal(r(FIG.dist(T.A1, T.B1)), 3.76);
  assert.deepEqual(CH8.meet([T.A, T.A1], T.line), T.C);
  assert.deepEqual(CH8.meet([T.B, T.B1], T.line), T.D);
  const a1 = deg(T.D, T.A, T.C), a2 = deg(T.D, T.A1, T.C), a3 = deg(T.D, T.A, T.B), a4 = deg(T.D, T.A1, T.B1);
  assert.equal(r(a1, 1), 49.6); assert.equal(r(a2, 1), 49.6);
  assert.equal(r(a3, 1), 40.4); assert.equal(r(a4, 1), 40.4);
  assert.equal(r(a1 + a3, 6), 90);
});

test('triangle RAM: M is R reflected; AR = AM wherever A is on ℓ (3.9 at the start)', () => {
  const R = FIG.RAM;
  assert.deepEqual(CH8.reflect(R.R, R.line), R.M);
  assert.equal(r(FIG.dist(R.A, R.R), 1), 3.9);
  for (let y = R.range[0]; y <= R.range[1]; y += 0.5) assert.equal(r(FIG.dist([0, y], R.R), 9), r(FIG.dist([0, y], R.M), 9));
  // A never reaches RM (y = 1), where the triangle would flatten into a segment
  assert.ok(R.range[0] > R.R[1] && R.range[0] > R.M[1]);
  assert.ok(R.range[0] <= R.A[1] && R.A[1] <= R.range[1]);
});

test('clock: the real clock reads 11:40; its mirror image puts the hands where 12:20 would be', () => {
  const real = FIG.clockSpec(11, 40), seen = FIG.mirrorSpec(real, 'seen'), c = FIG.CLOCK.real, s = FIG.CLOCK.seen;
  const heading = (o, p) => ((Math.atan2(p[1] - o[1], p[0] - o[0]) * 180 / Math.PI) + 360) % 360;
  const clockPos = (o, p) => ((90 - heading(o, p)) % 360 + 360) % 360; // clockwise from 12
  assert.equal(r(clockPos(c, real.points.H.p), 1), 350); // 10° before 12
  assert.equal(r(clockPos(c, real.points.Mi.p), 1), 240); // on the 8
  const t1220 = FIG.handDeg(12, 20);
  assert.equal(r(clockPos(s, seen.points.H.p), 1), t1220.hour); // 10° past 12
  assert.equal(r(clockPos(s, seen.points.Mi.p), 1), t1220.minute); // on the 4
  // reflecting the seen clock through x = 0 gives back the real clock, point for point
  for (const k of Object.keys(real.points)) assert.deepEqual(CH8.reflect(seen.points[k].p, FIG.CLOCK.line).map((v) => r(v, 6)), real.points[k].p.map((v) => r(v, 6)));
});

test('teaser: PROBLEM in seven letters, folded part way', () => {
  assert.equal(FIG.TEASER.word, 'PROBLEM');
  assert.ok(FIG.wordSpec().paths.length >= 7);
  assert.ok(FIG.TEASER.fold > 0 && FIG.TEASER.fold < 0.5);
});
