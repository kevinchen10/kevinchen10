// The lesson's own numbers: the lopsided plane (7 in and 8 in, back edge cut 7 to 8), the proof's point E (BE = BC = 8, the
// angles at E and C both 25°), the reshaped triangle (the pieces' ratio always equals the sides' ratio), △AON and △OER.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const B = createRequire(import.meta.url)('../src/bisect.js');

const near = (a, b, tol = 1e-3, what = '') => assert.ok(Math.abs(a - b) <= tol, `${what} ${a} is not ${b}`);
const nearP = (p, q, tol = 1e-3, what = '') => { near(p[0], q[0], tol, what); near(p[1], q[1], tol, what); };

test('the lopsided plane: front edges 7 and 8, nose angle 50° cut into two 25° halves, back edge cut 7 to 8', () => {
  const P = B.PLANE;
  nearP(P.A, [2.344, 2.958]); nearP(P.C, [3.25, -3.381]); nearP(P.D, [2.767, 0]);
  near(B.dist(P.B, P.A), 7, 1e-6, 'BA'); near(B.dist(P.B, P.C), 8, 1e-6, 'BC');
  near(B.angleAt(P.B, P.A, P.D), 25, 1e-6); near(B.angleAt(P.B, P.D, P.C), 25, 1e-6);
  near(B.dist(P.A, P.D), 2.988); near(B.dist(P.D, P.C), 3.415);
  near(B.dist(P.A, P.D) / B.dist(P.D, P.C), 7 / 8, 1e-9, 'AD/DC');
  near(B.angleAt(P.A, P.B, P.C), 73.1, 0.05); near(B.angleAt(P.C, P.A, P.B), 56.9, 0.05);
  assert.ok(Math.abs(B.dist(P.A, P.D) - B.dist(P.D, P.C)) > 0.4, 'D is not the midpoint');
});

test('the symmetric plane: equal wings, D the midpoint of the back edge', () => {
  const S = B.SYM;
  near(B.dist(S.B, S.A), B.dist(S.B, S.C), 1e-12); near(B.dist(S.B, S.A), 7.6, 0.02);
  nearP(B.bisectFoot(S.B, S.A, S.C), S.D, 1e-9);
  near(B.angleAt(S.B, S.A, S.D), 23.2, 0.05);
});

test('the proof: E on line AB past B with BE = 8 = BC; CE is parallel to BD; ∡3 = ∡4 = 25°, ∡EBC = 130°', () => {
  const P = B.PLANE;
  nearP(P.E, [-11.25, -3.381]);
  near(B.dist(P.B, P.E), 8, 1e-6, 'BE');
  near(P.E[1], P.C[1], 1e-9, 'CE is level, like BD');
  near(B.angleAt(P.E, P.B, P.C), 25, 1e-6, '∡3'); near(B.angleAt(P.C, P.B, P.E), 25, 1e-6, '∡4'); near(B.angleAt(P.B, P.E, P.C), 130, 1e-6);
  // the Side-Splitter in △AEC: AD/DC = AB/BE
  near(B.dist(P.A, P.D) / B.dist(P.D, P.C), B.dist(P.A, P.B) / B.dist(P.B, P.E), 1e-9);
});

test('reshaping: wherever B goes in its box, AD/DC equals AB/BC; they are 1 exactly when AB = BC', () => {
  const [x0, y0, x1, y1] = B.B_BOUNDS;
  for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6; j++) {
    const s = B.state([x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * j / 6]);
    near(s.pieces, s.sides, 1e-9, 'ratios');
    near(s.half1, s.half2, 1e-9, 'halves');
  }
  nearP(B.EQUAL_B, [-4, -1.183]);
  const e = B.state(B.EQUAL_B);
  near(e.AB, e.BC, 1e-6); near(e.pieces, 1, 1e-6);
  near(B.state([-4, 0]).pieces, 0.875, 1e-9);
});

test('the quarter turn: nose up, and back again', () => {
  const P = B.PLANE;
  nearP(B.rot(P.B, true), [0, 4], 1e-9); nearP(B.rot(P.E, true), [-3.381, 11.25]);
  nearP(B.unrot(B.rot([1.5, -2], true), true), [1.5, -2], 1e-12);
  nearP(B.rot([1.5, -2], false), [1.5, -2], 1e-12);
  assert.deepEqual(B.rotBox(B.PLANE_BOX, true), [-4, -4, 3.6, 5]);
  assert.deepEqual(B.rotBox(B.PROOF_BOX, true), [-4, -4, 3.6, 11.8]);
});

test('△AON: NR bisects ∠ONA (OR 15, RA 20, ON 30, NA 40); AU bisects ∠OAN (OU 14, UN 16)', () => {
  const T = B.AON, mm = (p, q) => B.dist(p, q) * B.MM;
  near(mm(T.O, T.R), 15); near(mm(T.R, T.A), 20); near(mm(T.O, T.N), 30); near(mm(T.N, T.A), 40); near(mm(T.O, T.A), 35);
  near(mm(T.O, T.U), 14); near(mm(T.U, T.N), 16);
  nearP(B.bisectFoot(T.N, T.O, T.A), T.R, 1e-6); nearP(B.bisectFoot(T.A, T.O, T.N), T.U, 1e-6);
});

test('△OER: RV bisects ∠ORE; OV 18, VE 27, perimeter 120, so RO 30 and RE 45 (and OE 45: isosceles)', () => {
  const T = B.OER, mm = (p, q) => B.dist(p, q) * B.MM;
  near(mm(T.O, T.V), 18); near(mm(T.V, T.E), 27); near(mm(T.R, T.O), 30); near(mm(T.R, T.E), 45); near(mm(T.O, T.E), 45);
  near(mm(T.R, T.O) + mm(T.R, T.E) + mm(T.O, T.E), B.OER_PERIM);
  nearP(B.bisectFoot(T.R, T.O, T.E), T.V, 1e-6);
});

test('the contest paths start off the stage at the left and end inside it', () => {
  const [x0, y0, x1, y1] = B.CONTEST_BOX;
  for (const p of B.PATHS) {
    const e = B.along(p, 1).p;
    assert.ok(B.along(p, 0).p[0] < x0 - 0.5 && e[0] > x0 + 1 && e[0] < x1 - 1 && e[1] > y0 + 0.5 && e[1] < y1 - 0.5);
    nearP(B.along(p, 0).p, p[0], 1e-12); nearP(B.along(p, 1).p, p[2], 1e-12);
  }
});
