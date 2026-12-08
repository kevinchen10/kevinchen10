import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const EXT = createRequire(import.meta.url)('../src/exterior.js');
const near = (a, b, tol = 0.06) => assert.ok(Math.abs(a - b) <= tol, `${a} is not ${b}`);

test('the watchers: at each stop ∡2 > ∡1, with the stops\' readouts', () => {
  const want = { 6: [29.1, 59.0, 30.0], 1: [51.3, 111.8, 60.5], '-5': [111.8, 148.0, 36.2] };
  for (const x of EXT.SKY.stops) {
    const s = EXT.sky(x);
    near(s.a1, want[x][0]); near(s.a2, want[x][1]); near(s.c, want[x][2]);
    assert.ok(s.a2 > s.a1 && s.a2 > s.c);
    near(s.a2 + s.abc, 180, 1e-9); // a linear pair
  }
});

test('the watchers: ∡2 beats ∡1 and ∡C everywhere along the path, far out too', () => {
  for (let x = -30; x <= 30; x += 0.25) {
    const s = EXT.sky(x);
    assert.ok(s.a2 > s.a1, `x = ${x}`);
    assert.ok(s.a2 > s.c, `x = ${x}`);
  }
  assert.equal(EXT.region(-5), 'left'); assert.equal(EXT.region(0), 'between'); assert.equal(EXT.region(6), 'right');
});

test('the proof figure: M is the midpoint of CB, MP = AM, and the angles match', () => {
  const { A, B, C, M, P, N, Q } = EXT.PROOF;
  assert.deepEqual(EXT.mid(C, B), M);
  assert.deepEqual(EXT.double(A, M), P);
  assert.deepEqual(EXT.mid(A, B), N);
  assert.deepEqual(EXT.double(C, N), Q);
  // the half turn about M takes C to B and A to P
  assert.deepEqual(EXT.halfTurn(C, M), B);
  assert.deepEqual(EXT.halfTurn(A, M), P);
  const g = EXT.proofAngles();
  near(g.C, 68.1); near(g.CBP, 68.1); near(g.A, 60.4); near(g.PBD, 60.4);
  near(g.ABC, 51.5); near(g.CBD, 128.5); near(g.AMC, 78.9); near(g.PMB, 78.9);
  near(g.CBD, g.CBP + g.PBD, 1e-9);
  near(g.ABE, g.CBD, 0.05); near(g.ABQ, g.A, 1e-9);
  assert.ok(g.CBD > g.C && g.CBD > g.A);
});

test('three kinds of triangle: their angles, and the true-or-false facts', () => {
  const [acute, right, obtuse] = EXT.KINDS.map((k) => EXT.interior(k.pts));
  [51.3, 61.9, 66.7].forEach((v) => assert.ok(acute.some((a) => Math.abs(a - v) < 0.06)));
  [90, 36.9, 53.1].forEach((v) => assert.ok(right.some((a) => Math.abs(a - v) < 0.06)));
  [60.6, 21.3, 98.0].forEach((v) => assert.ok(obtuse.some((a) => Math.abs(a - v) < 0.06)));
  // all six exterior angles of the acute triangle are obtuse
  assert.ok(EXT.exterior(EXT.KINDS[0].pts).every((e) => e > 90));
  // never six different sizes: two at each corner are equal
  for (const k of EXT.KINDS) assert.ok(new Set(EXT.exterior(k.pts).map((e) => e.toFixed(6))).size <= 3);
  // the right triangle: an exterior angle of 90°, equal to the angle inside
  assert.ok(EXT.exterior(EXT.KINDS[1].pts).some((e) => Math.abs(e - 90) < 1e-9));
});

test('triangle JUD: x = 36, ∡JDE = 104°, ∡JDU = 76°, and ∡U stays under 104° as J slides', () => {
  const x = EXT.judX();
  assert.equal(x, 36);
  assert.equal(EXT.jde(x), 104);
  assert.equal(EXT.jdu(x), 76);
  assert.equal(EXT.jde(22), EXT.jdu(22)); // the tempting x = 22 makes them equal
  const at = EXT.judAt(EXT.DJ);
  near(at.JDE, 104, 0.05); near(at.JDU, 76, 0.05); near(at.U, 39.3);
  for (let t = EXT.SLIDE[0]; t <= EXT.SLIDE[1]; t += 0.2) {
    const s = EXT.judAt(t);
    near(s.JDE, 104, 0.05);
    assert.ok(s.U < s.JDE, `t = ${t}`);
  }
  assert.ok(EXT.judAt(EXT.SLIDE[0]).U < 8);
  assert.ok(EXT.judAt(EXT.SLIDE[1]).U > 75);
});

test('one triangle reshaped: wherever C goes in its box, the readouts keep ∡CBD above ∡A and ∡C', () => {
  const s = EXT.reshape(EXT.RESHAPE.C);
  assert.deepEqual([s.cbd, s.a, s.c].map(Math.round), [126, 56, 70]);
  assert.equal(s.kind, 'acute');
  const [x0, y0, x1, y1] = EXT.RESHAPE.box, kinds = new Set();
  for (let x = x0; x <= x1 + 1e-9; x += 0.05) {
    for (let y = y0; y <= y1 + 1e-9; y += 0.05) {
      const r = EXT.reshape([x, y]);
      kinds.add(r.kind);
      assert.ok(Math.min(r.a, r.abc, r.c) > 7, `a real triangle at ${x}, ${y}`);
      assert.ok(Math.round(r.cbd) > Math.round(r.a) && Math.round(r.cbd) > Math.round(r.c), `at ${x}, ${y}`);
      near(r.cbd + r.abc, 180, 1e-9); // a linear pair
    }
  }
  assert.deepEqual([...kinds].sort(), ['acute', 'obtuse', 'right']);
  assert.equal(EXT.reshape([-3, 3]).kind, 'right');
  assert.equal(EXT.kindOf([89.6, 45, 45.4]), 'right');
  assert.equal(EXT.kindOf([89.4, 45, 45.6]), 'acute');
});
