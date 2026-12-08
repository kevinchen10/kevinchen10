import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');

const r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const rightAt = (V, P, Q) => Math.abs((P[0] - V[0]) * (Q[0] - V[0]) + (P[1] - V[1]) * (Q[1] - V[1])) < 1e-9;

test('the tablet: side 30, diagonal 30 · 1.41421 = 42.4263; the square and its wedges sit on the tablet', () => {
  assert.equal(r(F.N.side * F.N.root2, 4), F.N.diag);
  assert.equal(r(30 * Math.SQRT2, 4), 42.4264);           // the true 30√2, a hair above the tablet’s rounded 42.4263
  const T = F.TAB, inside = (p) => Math.hypot(p[0] - T.c[0], (p[1] - T.c[1]) / 0.95) < 4.3;
  for (const p of T.square) assert.ok(inside(p), 'square corner on the tablet');
  for (const w of [...T.sideWedges, ...T.rowWedges, ...T.lowWedges]) for (const p of [...w.stem, ...w.head]) assert.ok(inside(p), `wedge at ${p} on the tablet`);
  // the rows of wedges stay off the measured (rising) diagonal y = x
  for (const w of [...T.rowWedges, ...T.lowWedges]) assert.ok(Math.abs(w.stem[1][1] - w.stem[1][0]) / Math.SQRT2 > 0.4, 'wedge clear of the rising diagonal');
  // the resolve's two gray numbers sit on the tablet, clear of both diagonals
  for (const p of [T.rowNum, T.lowNum]) {
    assert.ok(inside(p), `number at ${p} on the tablet`);
    assert.ok(Math.abs(p[1] - p[0]) / Math.SQRT2 > 1 && Math.abs(p[1] + p[0]) / Math.SQRT2 > 1, `number at ${p} clear of the diagonals`);
  }
});

test('the isosceles right triangle lifts out of the square: right-angled and isosceles at every step, legs a at the end', () => {
  for (const s of [0, 0.25, 0.5, 0.75, 1]) {
    const P = F.iso(s, 3);
    assert.ok(rightAt(P.C, P.A, P.B), `right angle at C, lift ${s}`);
    assert.equal(r(F.len(P.C, P.A)), r(F.len(P.C, P.B)), `equal legs, lift ${s}`);
  }
  const P0 = F.iso(0, 3);
  assert.deepEqual([P0.C, P0.A, P0.B].map((p) => p.map((v) => r(v) + 0)), [[2.6, -2.6], [-2.6, -2.6], [2.6, 2.6]]);
  const P = F.iso(1, 3);
  assert.deepEqual([P.C, P.B, P.A].map((p) => p.map((v) => r(v) + 0)), [[0, 0], [3, 0], [0, 3]]);
  // the hypotenuse is √2 times the leg at every size the drag allows (1 to 5 in steps of 0.5)
  for (let a = 1; a <= 5; a += 0.5) { const Q = F.iso(1, a); assert.equal(r(F.len(Q.A, Q.B) / F.len(Q.C, Q.B)), 1.414); }
  assert.equal(r(F.angle(P.A, P.B, P.C)), 45); assert.equal(r(F.angle(P.B, P.A, P.C)), 45);
});

test('the 30°-60° triangle: angles 30° at A and 60° at B, c = 2a and b = a√3 at every size; the flip makes an equilateral triangle', () => {
  for (let a = 1; a <= 3; a += 0.25) {
    const P = F.t3060(a);
    assert.ok(rightAt(P.C, P.A, P.B));
    assert.equal(r(F.angle(P.A, P.B, P.C)), 30); assert.equal(r(F.angle(P.B, P.A, P.C)), 60);
    assert.equal(r(F.len(P.A, P.B) / a), 2); assert.equal(r(F.len(P.A, P.C) / a), r(Math.sqrt(3)));
    // △ABD: three equal sides and three 60° angles; AC is its altitude, √3/2 of a side
    assert.equal(r(F.len(P.A, P.D)), r(2 * a)); assert.equal(r(F.len(P.B, P.D)), r(2 * a));
    assert.equal(r(F.angle(P.A, P.B, P.D)), 60);
    assert.equal(r(F.len(P.A, P.C) / F.len(P.B, P.D)), r(Math.sqrt(3) / 2));
  }
  // the fold lands the copy exactly on △ADC
  const Q = F.fold(2, 1), P = F.t3060(2);
  assert.deepEqual(Q.B.map((v) => r(v) + 0), P.D.map((v) => r(v) + 0));
});

test('your turn: shorter leg 4, longer leg 4√3 (about 6.9), hypotenuse 8, perimeter 12 + 4√3 (about 18.9)', () => {
  const Y = F.YT, s = Y.s;
  assert.equal(r(F.len(Y.C, Y.B) / s), 4); assert.equal(r(F.len(Y.C, Y.A) / s), r(4 * Math.sqrt(3))); assert.equal(r(F.len(Y.A, Y.B) / s), 8);
  assert.equal(r(F.N.yt.b, 1), 6.9); assert.equal(r(4 * Math.SQRT2, 1), 5.7); assert.equal(r(F.N.yt.P, 1), 18.9);
  assert.equal(r(F.angle(Y.A, Y.B, Y.C)), 30);
});

test('the trains: the end car slopes up away from the other train, and every car sits on the track', () => {
  const T = F.TRAIN, ramp = T.right[0];
  assert.ok(ramp[2][1] > ramp[0][1] && ramp[2][0] > ramp[0][0], 'the ramp rises toward the right train');
  for (const c of [...T.left, ...T.right]) assert.ok(Math.min(...c.map((p) => p[1])) > T.y, 'above the track');
  // on a phone each train keeps two cars, and both trains fit the narrow frame once they have stopped
  const xs = [...T.left.slice(1), ...T.right.slice(0, 2)].flat().map((p) => p[0]);
  assert.ok(Math.min(...xs) > T.narrowBox[0] && Math.max(...xs) < T.narrowBox[2], 'the phone trains fit the narrow frame');
});
