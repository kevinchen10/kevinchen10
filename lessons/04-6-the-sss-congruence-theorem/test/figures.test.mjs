import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const F = createRequire(import.meta.url)('../src/figures.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);
const sides = (a, b, c) => [F.dist(a, b), F.dist(b, c), F.dist(c, a)];

test('the straws: a triangle of side 3 and a square of side 3.5; a pushed square keeps its sides', () => {
  for (const s of sides(...F.T)) near(s, 3);
  F.Q.forEach((p, i) => near(F.dist(p, F.Q[(i + 1) % 4]), 3.5));
  for (const t of [F.SQ_LEAN, ...F.SQ_RANGE]) {
    const q = F.squareAt(t);
    q.forEach((p, i) => near(F.dist(p, q[(i + 1) % 4]), 3.5));
    near(F.angleAt(q[0], q[1], q[3]), t);
  }
  // the checker's push lands the square's top left corner where the lean of 120° puts it
  const q = F.squareAt(120);
  near(q[3][0], -0.75, 1e-3); near(q[3][1], 1.531, 1e-3);
  // on a phone the square sits under the triangle, clear of it, centered under it, and leans the same way
  const n = F.strawsAt(true);
  assert.ok(Math.max(...n.Q.map((p) => p[1])) < Math.min(...F.T.map((p) => p[1])) - 1);
  near((n.Q[0][0] + n.Q[1][0]) / 2, F.T[2][0]);
  n.at(120).forEach((p, i) => { near(p[0], F.squareAt(120)[i][0] + F.Q_DROP[0]); near(p[1], F.squareAt(120)[i][1] + F.Q_DROP[1]); });
  assert.deepEqual(F.strawsAt(false).Q, F.Q);
  // turned over, the three straws make the same triangle (each lands on a side of it)
  const key = (p, q2) => [p.join(','), q2.join(',')].sort().join(' ');
  const orig = new Set(F.T.map((p, i) => key(p, F.T[(i + 1) % 3])));
  for (const [p, q2] of F.TURNED) { assert.ok(orig.has(key(p, q2))); near(F.dist(p, q2), 3); }
});

test('the proof figure: P is B reflected in AC, BP crosses AC between A and C, and △DEF is congruent to △ABC', () => {
  const { A, B, C } = F.ABC, P = F.P;
  assert.deepEqual(P, [B[0], -B[1]]);
  assert.deepEqual(F.BP_X, [-1.2, 0]);
  assert.ok(F.BP_X[0] > A[0] && F.BP_X[0] < C[0]);
  for (const d of [F.DEF_WIDE, F.DEF_NARROW]) {
    const s1 = sides(A, B, C), s2 = sides(d.D, d.E, d.F);
    s1.forEach((s, i) => near(s, s2[i]));
    near(F.angleAt(A, C, P), F.angleAt(d.D, d.E, d.F)); // ∡CAP = ∡D
  }
  near(F.dist(A, P), F.dist(F.DEF_WIDE.D, F.DEF_WIDE.E)); // AP = DE
  near(F.dist(A, B), F.dist(A, P)); // AB = AP
  near(F.dist(B, C), F.dist(P, C)); // BC = PC
  near(F.angleAt(B, A, P), F.angleAt(P, A, B)); // ∡1 = ∡2
  near(F.angleAt(B, C, P), F.angleAt(P, C, B)); // ∡3 = ∡4
  near(F.angleAt(B, A, P) + F.angleAt(B, C, P), F.angleAt(B, A, C)); // ∡1 + ∡3 = ∡ABC
  // the ray from A passes through P
  near(F.heading(A, F.RAY_END), F.heading(A, P));
});

test('△LEG and △ION: angles 40°, 60° and 80°, longest side 3, and △ION 1.6 times as large', () => {
  const { L, E, G } = F.LEG, { I, O, N } = F.ION;
  near(F.angleAt(L, E, G), 40); near(F.angleAt(E, L, G), 60); near(F.angleAt(G, L, E), 80);
  near(F.dist(L, E), 3);
  assert.ok(F.dist(L, E) > F.dist(E, G) && F.dist(L, E) > F.dist(G, L));
  near(F.angleAt(I, O, N), 40); near(F.angleAt(O, I, N), 60); near(F.angleAt(N, I, O), 80);
  near(F.dist(I, O), 1.6 * 3); near(F.dist(O, N), 1.6 * F.dist(E, G)); near(F.dist(N, I), 1.6 * F.dist(G, L));
  assert.deepEqual(F.LEG_ON_ION.L, I);
  // on a phone △ION sits under △LEG, the tracing still starts at I
  const n = F.aaaAt(true);
  assert.ok(Math.max(...Object.values(n.ION).map((p) => p[1])) < Math.min(...Object.values(F.LEG).map((p) => p[1])) - 2);
  assert.deepEqual(n.LEG_ON_ION.L, n.ION.I);
  near(F.dist(n.ION.I, n.ION.O), 4.8);
  assert.equal(F.aaaAt(false).ION, F.ION);
});

test('HORD: HO = HD, OR = DR, and E is the midpoint of OD', () => {
  const { H, O, D, R } = F.HORD;
  near(F.dist(H, O), F.dist(H, D)); near(F.dist(O, R), F.dist(D, R));
  assert.deepEqual(F.E, [0, 0.5]);
  near(F.dist(O, F.E), F.dist(F.E, D));
  near(F.dist(O, F.E), 2.5);
});

test('the live proof figure: B stays in its range, P is B reflected in AC, BP crosses AC between A and C, ∡ABC = ∡APC', () => {
  const [x0, y0, x1, y1] = F.B_RANGE;
  assert.deepEqual(F.proofAt(F.ABC.B).P, F.P);
  assert.deepEqual(F.proofAt([9, -9]).B, [x1, y0]);
  assert.deepEqual(F.proofAt([-9, 9]).B, [x0, y1]);
  for (const b of [[x0, y0], [x0, y1], [x1, y0], [x1, y1], [0.6, 2], F.ABC.B]) {
    const { A, B, C, P } = F.proofAt(b);
    const X = F.cross(B, P, A, C);
    assert.ok(X && X[0] > A[0] + 0.5 && X[0] < C[0] - 0.5, `BP crosses AC inside it for B = ${b}`);
    near(F.dist(A, B), F.dist(A, P)); near(F.dist(C, B), F.dist(C, P));
    near(F.angleAt(B, A, C), F.angleAt(P, A, C));
  }
});

test('the kite: fifteen cells, and the three ways laid out in one row or one column', () => {
  assert.equal(F.KITE.cells.length, 15);
  assert.equal(F.waysAt(false).length, 4);
  assert.deepEqual(F.waysAt(true).map((p) => p[1] + 0), [0, -3.6, -7.2, -10.8]);
  assert.deepEqual(F.waysAt(true).map((p) => p[0]), [0, 0, 0, 0]);
  const [a, b] = F.wayPair('aaa', [0, 0]);
  near(F.dist(b.X, b.Y), 1.5 * F.dist(a.X, a.Y));
});

test('the faint copy of △DEF drifts into empty space: its corners lie outside △DEF and △ABC, and the two never overlap', () => {
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const inside = (p, [a, b, c]) => { const d = [cross(a, b, p), cross(b, c, p), cross(c, a, p)]; return d.every((x) => x >= 0) || d.every((x) => x <= 0); };
  const corners = (o) => Object.values(o);
  const ys = (o) => corners(o).map((p) => p[1]);
  for (const [k, def] of [['narrow', F.DEF_NARROW], ['wide', F.DEF_WIDE]]) {
    const copy = F.shift(def, F.THIRD_DRIFT[k]);
    for (const p of corners(copy)) {
      assert.ok(!inside(p, corners(def)), `${k}: a corner of the copy lies inside △DEF`);
      assert.ok(!inside(p, corners(F.ABC)), `${k}: a corner of the copy lies inside △ABC`);
    }
    for (const p of corners(def)) assert.ok(!inside(p, corners(copy)), `${k}: a corner of △DEF lies inside the copy`);
    // a clear band between them (room for D's and E's labels)
    const gap = k === 'narrow' ? Math.min(...ys(copy)) - Math.max(...ys(def)) : Math.min(...ys(def)) - Math.max(...ys(copy));
    assert.ok(gap > 0.6, `${k}: the copy keeps clear of △DEF (gap ${gap})`);
    // below AC, clear of C and of the labels on AC
    assert.ok(Math.max(...ys(copy)) < -1, `${k}: the copy stays below AC`);
  }
});
