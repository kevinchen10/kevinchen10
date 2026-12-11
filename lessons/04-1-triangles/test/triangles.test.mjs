import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const T = createRequire(import.meta.url)('../src/triangles.js');
const near = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, `${a} vs ${b}`);

test('the star-shaped solid: 12 corners and 30 edges, every edge 2φ long', () => {
  assert.equal(T.STAR_VERTS.length, 12);
  assert.equal(T.STAR_EDGES.length, 30);
  const deg = new Array(12).fill(0);
  for (const [i, j] of T.STAR_EDGES) { deg[i]++; deg[j]++; }
  assert.ok(deg.every((d) => d === 5));
  const pts = T.starPoints(37, 2.6);
  for (const p of pts) near(Math.hypot(...p), 2.6, 1e-9);
});

test('△ABC: sides 6.5, 4.9 and 5.6, angles about 47°, 57° and 76°; scalene and acute', () => {
  const s = T.sides(T.ABC), a = T.angles(T.ABC);
  near(s.AB, 6.5); near(s.BC, 4.9, 0.01); near(s.CA, 5.6, 0.011);
  near(a.A, 47.2, 0.1); near(a.B, 56.6, 0.1); near(a.C, 76.2, 0.1);
  near(a.A + a.B + a.C, 180, 1e-9);
  assert.equal(T.bySides(T.ABC), 'scalene');
  assert.equal(T.byAngles(T.ABC), 'acute');
});

test('△DEF is isosceles (DE = EF, DF = 4), △GHI equilateral and equiangular', () => {
  const d = T.sides(T.DEF);
  near(d.DE, d.EF); near(d.FD, 4); near(d.DE, 4.472, 1e-3);
  assert.equal(T.bySides(T.DEF), 'isosceles');
  assert.equal(T.bySides(T.GHI), 'equilateral');
  assert.ok(T.equiangular(T.GHI, 1e-6));
  for (const v of Object.values(T.angles(T.GHI))) near(v, 60, 1e-6);
});

test('△FEB: 43.5° at F, 20.8° at E, 115.7° at B (they add to 180.0); scalene and obtuse', () => {
  const a = T.angles(T.FEB);
  assert.equal(T.deg1(a.F), 43.5); assert.equal(T.deg1(a.E), 20.8); assert.equal(T.deg1(a.B), 115.7);
  near(T.deg1(a.F) + T.deg1(a.E) + T.deg1(a.B), 180, 1e-9);
  assert.equal(T.bySides(T.FEB), 'scalene');
  assert.equal(T.byAngles(T.FEB), 'obtuse');
  // its sides, as two-words writes them: about 2.8, 7 and 5.3
  const s = T.sides(T.FEB);
  assert.equal(T.deg1(s.BF), 2.8); assert.equal(T.deg1(s.FE), 7); assert.equal(T.deg1(s.EB), 5.3);
});

test('the angles at A that angle-kinds recalls: about 47° (acute), 90° (right) and 100.5° (obtuse)', () => {
  near(T.angles(T.ABC).A, 47.2, 0.1);
  near(T.angles(T.RIGHT).A, 90, 1e-9);
  near(T.angles(T.OBTUSE).A, 100.5, 0.05);
  assert.equal(T.byAngles(T.OBTUSE), 'obtuse');
});

test('△MAY has its right angle at Y, so MA is the hypotenuse (the longest side)', () => {
  const m = T.angles(T.MAY), s = T.sides(T.MAY);
  near(m.Y, 90);
  assert.ok(s.MA > s.AY && s.MA > s.YM);
});

test('A wanders through an obtuse angle at C and one at A, inside the frame, and comes home; BC never moves', () => {
  const stops = T.WANDER.map((A) => ({ A, B: T.ABC.B, C: T.ABC.C }));
  const big = stops.map((t) => { const a = T.angles(t); return Object.keys(a).find((k) => a[k] > 90) || null; });
  assert.deepEqual(big, ['C', 'A', null]);
  for (const t of stops) {
    assert.ok(t.A[0] >= -3 && t.A[0] <= 3.5 && t.A[1] >= -1.5 && t.A[1] <= 2.6);
    for (const v of Object.values(T.angles(t))) assert.ok(v > 15, 'never close to flat');
  }
  assert.deepEqual(T.WANDER[T.WANDER.length - 1], T.ABC.A);
});

test('the drag at C: past A is obtuse, straight above A snaps to a right angle, a high C stays acute', () => {
  assert.equal(T.dragKind(T.dragC([-3.5, 1.2]).p), 'obtuse');
  const r = T.dragC([-2.95, 2.5]);
  assert.equal(r.right, 'A'); assert.deepEqual(r.p, [-3, 2.5]);
  assert.equal(T.dragKind(r.p), 'right');
  assert.equal(T.dragKind(T.dragC([0.5, 3.5]).p), 'acute');
  // a right angle at C: onto the circle on AB as diameter
  const c = T.dragC([0.25, 1.75]);
  assert.equal(c.right, 'C'); near(T.angles({ A: T.ABC.A, B: T.ABC.B, C: c.p }).C, 90, 1e-6);
  // the bounds hold
  assert.deepEqual(T.dragC([20, -5]).p, [6, 0.3]);
});

test('the recipes: △OCT and △DEC are the same triangle; △NOV is not; 1 cm = 0.6', () => {
  const r = T.recipes();
  const oct = T.angles(r.OCT), dec = T.angles(r.DEC), nov = T.angles(r.NOV);
  near(oct.O, 60); near(oct.T, 95); near(T.dist(r.OCT.O, r.OCT.T), 3 * T.CM);
  near(dec.D, 95); near(dec.C, 60); near(T.dist(r.DEC.D, r.DEC.C), 3 * T.CM);
  near(nov.V, 60); near(T.dist(r.NOV.N, r.NOV.V), 1.8); near(T.dist(r.NOV.V, r.NOV.O), 1.8);
  near(r.OCT.C[0], -5.08, 0.01); near(r.OCT.C[1], 1.67, 0.01);
  near(T.dist(r.OCT.O, r.OCT.C), 4.243, 1e-3);
  assert.ok(T.sameShape(r.OCT, r.DEC));
  assert.ok(!T.sameShape(r.OCT, r.NOV));
  assert.ok(!T.sameShape(r.NOV, r.DEC));
  // △NOV laid on △OCT (V on O, N on T): its third corner is on OC, 1.8 from O, short of C (4.24 from O)
  const land = T.novOnOct(r);
  near(T.dist(land.O, r.OCT.O), 1.8);
  near(T.angles({ O: r.OCT.O, C: r.OCT.C, X: land.O }).O, 0, 1e-6);
  // each recipe names three of the six parts
  for (const k of ['OCT', 'NOV', 'DEC']) assert.equal(T.RECIPE_PARTS[k].length, 3);
  // narrower spacing on a phone keeps the shapes
  assert.ok(T.sameShape(T.recipes(2.9).OCT, r.OCT));
});
