import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const r = (v, d = 6) => Math.round(v * 10 ** d) / 10 ** d;
const W = F.W;

test('the eclipse: the outer shadow lines meet at E on the earth; EA = EC ≈ 8.03 and EB = ED ≈ 2.21; the lines touch both circles', () => {
  const e = F.eclipse();
  assert.deepEqual(e.E.map((v) => r(v, 3)), [3.076, 0]);
  assert.equal(r(F.dist(e.E, W.ECL.EARTH), 3), W.ECL.ER, 'E lies on the earth’s surface');
  assert.equal(r(F.dist(e.E, e.A), 2), 8.03); assert.equal(r(F.dist(e.E, e.C), 2), 8.03);
  assert.equal(r(F.dist(e.E, e.B), 2), 2.21); assert.equal(r(F.dist(e.E, e.D), 2), 2.21);
  // A, B and E lie on one line, which is perpendicular to both radii at their points of contact
  for (const [s, m] of [[e.A, e.B], [e.C, e.D]]) {
    assert.ok(Math.abs((m[0] - s[0]) * (e.E[1] - s[1]) - (m[1] - s[1]) * (e.E[0] - s[0])) < 1e-9);
    assert.equal(r(F.angleAt(s, W.ECL.SUN, e.E)), 90);
    assert.equal(r(F.angleAt(m, W.ECL.MOON, e.E)), 90);
  }
  assert.deepEqual(e.band.map((v) => Math.round(v)), [165, 195]);
});

test('one circle: PA = PB ≈ 3.92 at the start, A at (0.909, 1.781), and PA = PB wherever P is outside the circle', () => {
  const [A, B] = F.tangentPoints([0, 0], W.ONE.R, W.ONE.P);
  assert.deepEqual(A.map((v) => r(v, 3)), [0.909, 1.781]);
  assert.deepEqual(B.map((v) => r(v, 3)), [0.909, -1.781]);
  assert.equal(r(F.dist(W.ONE.P, A), 2), 3.92);
  for (const P of [[3.2, 2.4], [-1.8, 2.6], [2.8, -2.6], [-2.6, -3], [5.2, 3], [0, 2.6]]) {
    const [a, b] = F.tangentPoints([0, 0], W.ONE.R, P);
    assert.equal(r(F.dist(P, a)), r(F.dist(P, b)), `P at ${P}`);
    assert.equal(r(F.angleAt(a, [0, 0], P)), 90);
  }
  assert.equal(F.tangentPoints([0, 0], 2, [1, 1]), null);
});

test('the tangent at P (40°): the compass crossings lie on the perpendicular to OP at P', () => {
  const g = F.c9();
  assert.equal(g.heading, 130);
  for (const X of [g.X1, g.X2]) assert.equal(r(F.angleAt(g.P, [0, 0], X)), 90);
  assert.equal(r(F.dist(g.Q1, g.X1)), r(F.dist(g.Q2, g.X1)));
});

test('the tangents from P: the helper circle on OP meets circle O at the points of contact, for any P outside', () => {
  const g = F.c10([4.4, 0]);
  assert.deepEqual(g.M, [2.2, 0]); assert.equal(g.r, 2.2);
  assert.deepEqual(g.X1.map((v) => r(v, 2)), [2.2, 2.04]);
  for (const P of [[4.4, 0], [3.6, 2.2], [-2.4, 1.6], [1, -2.9]]) {
    const h = F.c10(P);
    for (const T of [h.A, h.B]) {
      assert.equal(r(F.dist(T, [0, 0])), 2, 'on circle O');
      assert.equal(r(F.dist(T, h.M)), r(h.r), 'on the helper circle');
      assert.equal(r(F.angleAt(T, [0, 0], P)), 90);
    }
  }
});

test('the two meanings: N at (2.4, 1.68) gives ∡Y ≈ 35° and EN = tan Y = 0.700', () => {
  const t = F.two(W.TWO.N0);
  assert.equal(Math.round(t.deg), 35);
  assert.equal(r(t.en, 3), 0.7);
  assert.equal(r(Math.tan(t.deg * Math.PI / 180), 3), 0.7);
});

test('your turn: AD = AE = 8, BF = BD, CF = CE, and the perimeter of △ABC is 16 wherever F is on the near arc', () => {
  const y = F.yt(), u = y.unit;
  assert.equal(r(F.dist(y.A, y.D) / u), 8); assert.equal(r(F.dist(y.A, y.E) / u), 8);
  assert.equal(r(F.dist(y.B, y.F)), r(F.dist(y.B, y.D)));
  assert.equal(r(F.dist(y.C, y.F)), r(F.dist(y.C, y.E)));
  assert.ok(y.B[1] > 0 && y.C[1] < 0, 'B on AD (above), C on AE (below)');
  const per = (p) => (F.dist(p.A, p.B) + F.dist(p.B, p.C) + F.dist(p.C, p.A)) / u;
  assert.equal(r(per(y)), 16);
  const keep = W.YT.FDEG;
  for (const d of [130, 150, 180, 200, 230]) { W.YT.FDEG = d; assert.equal(r(per(F.yt())), 16, `F at ${d}°`); }
  W.YT.FDEG = keep;
});

test('the c10 drag: P stays 2.6 to 4.4 from O inside the drag box, so the helper circle on OP stays within the figure', () => {
  const W10 = W.C10, [x0, y0, x1, y1] = W10.BOX;
  for (let x = -6; x <= 7; x += 0.25) {
    for (let y = -5; y <= 5; y += 0.25) {
      const P = F.c10Clamp([x, y]), d = Math.hypot(P[0], P[1]), g = F.c10(P);
      assert.ok(d >= W10.MIN - 1e-9 && d <= W10.MAX + 1e-9, `|OP| = ${d} for ${[x, y]}`);
      assert.ok(P[0] >= W10.DRAG[0] - 1e-9 && P[0] <= W10.DRAG[2] + 1e-9 && Math.abs(P[1]) <= W10.DRAG[3] + 1e-9, `P = ${P}`);
      assert.ok(g.M[0] - g.r >= x0 && g.M[0] + g.r <= x1 && g.M[1] - g.r >= y0 - 1e-9 && g.M[1] + g.r <= y1 + 1e-9, `helper circle for P = ${P}`);
      assert.ok(g.A && g.B, 'two points of contact');
    }
  }
  for (const P of [[4.4, 0], [3.6, 2.2], [-2, 1.8], [1.2, -2.4]]) assert.deepEqual(F.c10Clamp(P), P, `spot ${P} is reachable as is`);
});

test('the teaser: the two tunnels cross inside the earth, and the pieces have equal products', () => {
  const T = W.TEASE, p = (d) => F.polar([0, 0], T.R, d);
  const la = p(T.LA), ny = p(T.NY), x1 = p(T.X1), x2 = p(T.X2), X = F.meet(la, ny, x1, x2);
  assert.ok(Math.hypot(X[0], X[1]) < T.R - 0.5, `the crossing ${X} lies well inside the earth`);
  // X lies between the ends of both tunnels
  assert.equal(r(F.dist(la, X) + F.dist(X, ny)), r(F.dist(la, ny)));
  assert.equal(r(F.dist(x1, X) + F.dist(X, x2)), r(F.dist(x1, x2)));
  assert.equal(r(F.dist(la, X) * F.dist(X, ny), 4), r(F.dist(x1, X) * F.dist(X, x2), 4));
});

test('your turn moved: the perimeter stays 16 as F runs along the near arc from 130° to 230°', () => {
  for (let d = 130; d <= 230; d += 5) assert.equal(r(F.yt(d).per), 16, `F at ${d}°`);
  assert.equal(r(F.yt().per), 16);
});
