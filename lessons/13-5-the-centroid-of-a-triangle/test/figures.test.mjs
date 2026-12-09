import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, msg) => { assert.ok(Math.abs(a[0] - b[0]) < 1e-3 && Math.abs(a[1] - b[1]) < 1e-3, `${msg}: ${a} vs ${b}`); };

test('the board: midpoints, the four centers and the feet of the altitudes', () => {
  const B = F.W.BOARD;
  near(B.X, [-0.5, -2], 'X'); near(B.Y, [2.5, 0.2], 'Y'); near(B.Z, [-1, 0.2], 'Z');
  near(B.CEN, [0.3333, -0.5333], 'centroid'); near(B.CIRC, [-0.5, -0.4818], 'circumcenter'); near(B.INC, [0.9641, -0.3753], 'incenter');
  near(B.D, [2.6562, -0.4872], 'D'); near(B.E, [0.5520, 1.3382], 'E'); near(B.F, [2, -2], 'F'); near(B.O, [2, -0.6364], 'orthocenter');
  const a = F.angles(B.A, B.B, B.C);
  assert.deepEqual(a.map((x) => Math.round(x * 10) / 10), [36.3, 77.2, 66.6]);
  // the Euler line: the centroid is a third of the way from the circumcenter to the orthocenter
  near(F.lerp(B.CIRC, B.O, 1 / 3), B.CEN, 'Euler line');
});

test('the bigger triangle: G, H, I, and A, B, C are the midpoints of its sides', () => {
  const { G, H, I } = F.W.BIG, B = F.W.BOARD;
  near(G, [-3, -6.4], 'G'); near(H, [9, 2.4], 'H'); near(I, [-5, 2.4], 'I');
  near(F.mid(G, H), B.B, 'B mid GH'); near(F.mid(H, I), B.C, 'C mid HI'); near(F.mid(I, G), B.A, 'A mid GI');
  // the altitude from B is perpendicular to GH
  const u = [B.E[0] - B.B[0], B.E[1] - B.B[1]], v = [H[0] - G[0], H[1] - G[1]];
  assert.ok(Math.abs(u[0] * v[0] + u[1] * v[1]) < 1e-9);
});

test('the drag positions: right at B, obtuse at B, and the equilateral apex where all four centers meet', () => {
  const B = F.W.BOARD, D = F.W.DRAG, Q = F.W.EQ;
  assert.equal(Math.round(F.angles(B.A, B.B, D.RIGHT)[1] * 1000) / 1000, 90);
  near(F.orthocenter(B.A, B.B, D.RIGHT), B.B, 'right: orthocenter at B'); near(F.centroid(B.A, B.B, D.RIGHT), [0.6667, -0.8333], 'right: centroid');
  assert.equal(Math.round(F.angles(B.A, B.B, D.OBTUSE)[1]), 103);
  near(F.orthocenter(B.A, B.B, D.OBTUSE), [3.8, -3.7333], 'obtuse: orthocenter'); near(F.centroid(B.A, B.B, D.OBTUSE), [0.9333, -0.8], 'obtuse: centroid');
  near(Q.APEX, [-0.5, 4.0622], 'apex');
  for (const f of ['centroid', 'circumcenter', 'incenter', 'orthocenter']) near(F[f](B.A, B.B, Q.APEX), [-0.5, 0.0207], f);
});

test('the your turn: the orthocenter of right △PQR is Q, its circumcenter the midpoint of PR', () => {
  const Y = F.W.YT;
  near(F.orthocenter(Y.P, Y.Q, Y.R), Y.Q, 'orthocenter');
  near(F.circumcenter(Y.P, Y.Q, Y.R), [0.2, 0.2], 'circumcenter');
  near(Y.M, [0.2, 0.2], 'midpoint of PR');
});
