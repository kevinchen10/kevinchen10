import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, msg, eps = 1e-3) => { assert.ok(Math.abs(a[0] - b[0]) < eps && Math.abs(a[1] - b[1]) < eps, `${msg}: ${a} vs ${b}`); };
const close = (a, b, msg, eps = 1e-3) => assert.ok(Math.abs(a - b) < eps, `${msg}: ${a} vs ${b}`);

test('Euclid: C is equally far from A and B, at distance AB', () => {
  const { A, B, C } = F.W.EUC;
  near(C, [0, 2.598], 'C');
  close(F.dist(C, A), 3, 'CA'); close(F.dist(C, B), 3, 'CB');
});

test('the right triangle from a = 3 and c = 5: the perpendicular arcs, B, A and A′', () => {
  const R = F.W.RT;
  near(R.X, [-2, -0.9], 'the arcs cross above C'); near(R.B, [-2, 0.5], 'B'); near(R.A, [2, -2.5], 'A'); near(R.A2, [-6, -2.5], 'A′');
  close(F.dist(R.GA[0], R.GA[1]), 3, 'given a'); close(F.dist(R.GC[0], R.GC[1]), 5, 'given c');
  close(F.angle(R.C, R.B, R.A), 90, '∠C'); close(F.dist(R.B, R.C), 3, 'BC'); close(F.dist(R.B, R.A), 5, 'BA'); close(R.CA, 4, 'CA');
  near(F.reflectX(R.A2, R.C[0]), R.A, 'A′ is A’s mirror image across the perpendicular');
});

test('two sides and an altitude: x = 3, y = 3.6, z = 2.4; the two shapes', () => {
  const T = F.W.TWO;
  close(F.dist(T.GX[0], T.GX[1]), 3, 'x'); close(F.dist(T.GY[0], T.GY[1]), 3.6, 'y'); close(F.dist(T.GZ[0], T.GZ[1]), 2.4, 'z');
  near(T.XS[0], [-1.8, -2], 'x left'); near(T.XS[1], [1.8, -2], 'x right'); near(T.YS[0], [-2.683, -2], 'y left'); near(T.YS[1], [2.683, -2], 'y right');
  const [V, P, Q] = T.ACUTE;
  assert.ok(Math.max(F.angle(V, P, Q), F.angle(P, Q, V), F.angle(Q, V, P)) < 90, 'the first shape is acute');
  close(F.angle(T.OBTUSE[1], T.V, T.OBTUSE[2]), 126.87, 'the second is obtuse at (1.8, −2)', 0.01);
});

test('the second method: C is on the circle on BA, 3 from B and 4 from A, and ∠C is right', () => {
  const Y = F.W.YT;
  near(Y.M, [0, -1], 'M'); close(Y.R, 2.5, 'radius');
  close(F.dist(Y.C, Y.M), 2.5, 'C on the circle'); close(F.dist(Y.C, Y.B), 3, 'BC'); close(F.dist(Y.C, Y.A), 4, 'CA');
  close(F.angle(Y.C, Y.B, Y.A), 90, '∠C');
});

test('Napoleon: the apexes, the centers, and an equilateral triangle at every spot', () => {
  const N = F.W.NAP;
  near(N.apex.AB, [0.1, -5.730], 'apex on AB'); near(N.apex.BC, [4.152, 1.112], 'apex on BC'); near(N.apex.CA, [-2.852, 3.018], 'apex on CA');
  near(N.cen.AB, [0.1, -2.843], 'center on AB'); near(N.cen.BC, [2.651, 0.304], 'center on BC'); near(N.cen.CA, [-1.351, 0.939], 'center on CA');
  for (const s of N.sides) close(s, 4.051, 'side at the start');
  const angles = [F.angle(N.A, N.B, N.C), F.angle(N.B, N.C, N.A), F.angle(N.C, N.A, N.B)];
  assert.ok(Math.max(...angles) - Math.min(...angles) > 40, `the start is clearly scalene: ${angles}`);
  const want = [4.608, 4.466, 4.008];
  N.SPOTS.forEach((C, i) => { for (const s of F.napoleon(N.A, N.B, C).sides) close(s, want[i], `side at spot ${i + 1}`); });
});
