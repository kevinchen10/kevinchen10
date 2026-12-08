// The lesson's own numbers, from figures.js and the chapter's pure helpers (no browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const CH8 = require('../../shared/src/ch8.js');

const r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const rp = (p, d = 3) => p.map((v) => r(v, d));
const near = (p, q, e = 1e-6) => Math.abs(p[0] - q[0]) < e && Math.abs(p[1] - q[1]) < e;
const inBox = (p, b) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];

test('horses: the bottom horse is the half-turn of the top one about O; the riders are farther apart than the horses’ backs', () => {
  const top = FIG.horseSpec('t'), bottom = FIG.horseSpec('b', true);
  top.paths.forEach((pa, i) => pa.pts.forEach((p, j) => assert.ok(near(CH8.turn(p, FIG.PUZ.O, 180), bottom.paths[i].pts[j], 1e-9))));
  // a fold over the level line through O leaves the head on the right: not the bottom horse
  const nose = top.paths[1].pts[3];
  assert.ok(CH8.reflect(nose, [[0, 0], [1, 0]])[0] > 0 && bottom.paths[1].pts[3][0] < 0);
  // a slide keeps it right side up: the ear stays above the body
  assert.ok(top.paths[2].pts[1][1] > top.paths[0].pts[0][1]);
  const rider = FIG.riderSpec('r', FIG.PUZ.midB);
  const feet = Math.min(...rider.paths.flatMap((p) => p.pts.map((q) => q[1])));
  assert.ok(feet - FIG.PUZ.midB[1] > 2.5, 'laid on A, the top rider’s feet float above the top horse’s back (2.4)');
  for (const p of [...top.paths, ...bottom.paths].flatMap((pa) => pa.pts)) assert.ok(inBox(p, FIG.PUZ.cardA));
});

test('pentagons: B is A reflected, C is B slid, D is C turned a quarter turn clockwise; A itself has no mirror line of its own', () => {
  for (const k of ['wide', 'narrow']) {
    const P = FIG.PENT[k];
    assert.deepEqual(P.B.map((p) => rp(p)), CH8.reflect(P.A, [[-6.2, 0], [-6.2, 1]]).map((p) => rp(p)));
    P.C.forEach((p, i) => assert.ok(near(p, CH8.slide(P.B[i], P.slide), 1e-6)));
    P.D.forEach((p, i) => assert.ok(near(p, CH8.turn(P.C[i], P.center, -90), 1e-6)));
    // the five reflections of the composites beat carry A onto D
    const T = CH8.then(...P.five.lines.map((l) => CH8.reflector(l)));
    P.A.forEach((p, i) => assert.ok(near(T(p), P.D[i], 1e-6), `${k}: five reflections land A on D`));
  }
  assert.deepEqual(FIG.PENT.wide.slide, [4.6, 0]);
  // an irregular pentagon: no slide of A matches B, so A to B really is a flip
  const A = FIG.PENT.wide.A, B = FIG.PENT.wide.B;
  const v = [B[0][0] - A[1][0], B[0][1] - A[1][1]];
  assert.ok(!A.every((p) => B.some((q) => near(CH8.slide(p, v), q, 1e-6))));
});

test('triangles: matching sides, △DEF turned over, and the three-mirror recipe with its numbers', () => {
  const T = FIG.TRI, d = FIG.dist;
  assert.deepEqual(rp(T.D), [1.885, -3.598]);
  assert.deepEqual(rp(T.E), [5.003, -0.82]);
  assert.deepEqual(rp(T.F), [1.427, -0.722]);
  assert.equal(r(d(T.A, T.B), 9), r(d(T.D, T.E), 9));
  assert.equal(r(d(T.B, T.C), 9), r(d(T.E, T.F), 9));
  assert.equal(r(d(T.A, T.C), 9), r(d(T.D, T.F), 9));
  assert.equal(r(d(T.A, T.B), 2), 4.18);
  assert.ok(FIG.orient(T.A, T.B, T.C) < 0 && FIG.orient(T.D, T.E, T.F) > 0, 'A, B, C run clockwise; D, E, F counterclockwise');
  const rec = FIG.recipe([T.A, T.B, T.C], [T.D, T.E, T.F]);
  assert.equal(rec.used, 3);
  assert.ok(CH8.dist(FIG.mid(T.A, T.D), rec.l1) < 1e-9, 'ℓ₁ passes through the midpoint of AD');
  assert.deepEqual(rp(rec.first[1]), [-0.516, -0.181]);
  assert.deepEqual(rp(rec.first[2]), [-1.024, -3.723]);
  assert.deepEqual(rp(rec.second[2]), [4.689, -4.384]);
  // D stays on ℓ₂; D and E stay on ℓ₃; the last image is △DEF
  assert.ok(CH8.dist(T.D, rec.l2) < 1e-9);
  assert.ok(CH8.dist(T.D, rec.l3) < 1e-9 && CH8.dist(T.E, rec.l3) < 1e-9);
  rec.last.forEach((p, i) => assert.ok(near(p, [T.D, T.E, T.F][i], 1e-9)));
  // the slide-and-turn try puts C exactly at C″, across DE from F
  assert.ok(near(FIG.direct.Cstar, rec.second[2], 1e-9));
  assert.equal(FIG.direct.turn, 58.398);
  assert.ok(CH8.side(FIG.direct.Cstar, [T.D, T.E]) !== CH8.side(T.F, [T.D, T.E]));
  // the phone's layout: the same two triangles stacked, △DEF still turned over, and the recipe works the same way
  const N = T.narrow;
  assert.deepEqual(rp(N.A), [-1, 4.4]);
  assert.deepEqual(rp(N.D), [-2.2, -3.6]);
  assert.ok(N.D[1] < Math.min(N.A[1], N.B[1], N.C[1]) - 4, '△DEF sits below △ABC');
  assert.equal(r(d(N.A, N.B), 9), r(d(N.D, N.E), 9));
  assert.equal(r(d(N.B, N.C), 9), r(d(N.E, N.F), 9));
  assert.equal(r(d(N.A, N.C), 9), r(d(N.D, N.F), 9));
  assert.ok(FIG.orient(N.D, N.E, N.F) > 0, '△DEF is turned over on the phone too');
  const rn = FIG.recipe([N.A, N.B, N.C], [N.D, N.E, N.F]);
  assert.equal(rn.used, 3);
  assert.ok(CH8.dist(N.D, rn.l2) < 1e-9 && CH8.dist(N.D, rn.l3) < 1e-9 && CH8.dist(N.E, rn.l3) < 1e-9);
  rn.last.forEach((p, i) => assert.ok(near(p, [N.D, N.E, N.F][i], 1e-9)));
  assert.ok(near(N.direct.Cstar, rn.second[2], 1e-9));
  for (const p of [N.A, N.B, N.C, N.D, N.E, N.F, ...rn.first, ...rn.second]) assert.ok(inBox(p, N.box), `${p} in the phone frame`);
});

test('two mirrors suffice for ABCD and EFGH (only turned): ℓ₁ and ℓ₂ carry ABCD onto EFGH and cross at the center O', () => {
  const near = (p, q, t = 1e-9) => Math.hypot(p[0] - q[0], p[1] - q[1]) < t;
  for (const Q of [FIG.QUAD, FIG.QUAD.narrow]) {
    const abcd = [Q.A, Q.B, Q.C, Q.D], efgh = [Q.E, Q.F, Q.G, Q.H];
    // EFGH is ABCD turned 90° about O: every side and the distance from O are kept
    efgh.forEach((p, i) => assert.ok(Math.abs(FIG.dist(p, Q.O) - FIG.dist(abcd[i], Q.O)) < 1e-9));
    for (let i = 0; i < 4; i++) assert.ok(Math.abs(FIG.dist(abcd[i], abcd[(i + 1) % 4]) - FIG.dist(efgh[i], efgh[(i + 1) % 4])) < 1e-9);
    assert.equal(Math.abs(Q.deg), 90);
    // ℓ₁ sends A to E; ℓ₂ sends B′ to F, and with it C′ to G and D′ to H: two mirrors, no third
    assert.ok(near(Q.first[0], Q.E));
    Q.second.forEach((p, i) => assert.ok(near(p, efgh[i], 1e-9), `${p} lands on ${efgh[i]}`));
    // both mirrors pass through O, so they cross at the center of the turn
    assert.ok(CH8.dist(Q.O, Q.l1) < 1e-9 && CH8.dist(Q.O, Q.l2) < 1e-9);
    assert.ok(near(CH8.meet(Q.l1, Q.l2), Q.O, 1e-9));
    for (const p of [...abcd, ...efgh, ...Q.first, Q.O]) assert.ok(inBox(p, Q.box), `${p} in the frame`);
  }
  assert.deepEqual(FIG.QUAD.l1.map((p) => rp(p)[0]), [-1, -1]); // ℓ₁ is the upright line x = −1 on a laptop
  assert.deepEqual([FIG.QUAD.E, FIG.QUAD.F, FIG.QUAD.G, FIG.QUAD.H], [[3.6, 1.6], [3, 4.6], [5.4, 5], [6.2, 2]]);
  assert.deepEqual(FIG.QUAD.first.slice(1).map((p) => rp(p)), [[0.6, 2.2], [0.2, -0.2], [3.2, -1]]);
});

test('the drag: over the whole range the recipe needs three mirrors and every point stays in the frame', () => {
  for (const T of [FIG.TRI, FIG.TRI.narrow]) for (let x = T.dBox[0]; x <= T.dBox[2] + 1e-9; x += 0.5) for (let y = T.dBox[1]; y <= T.dBox[3] + 1e-9; y += 0.35) for (let a = T.range[0]; a <= T.range[1]; a += 5) {
    const def = FIG.defAt([x, y], a, T);
    const rec = FIG.recipe([T.A, T.B, T.C], def);
    assert.equal(rec.used, 3);
    for (const p of [...def, ...rec.first, ...rec.second]) assert.ok(inBox(p, T.dragBox), `${p} in the frame (D ${x}, ${y}, turn ${a})`);
    assert.ok(FIG.dist(def[0], [x, y]) < 1e-9);
    assert.equal(r(FIG.dist(def[0], def[2]), 6), r(FIG.dist(T.D, T.F), 6));
  }
});

test('the three isometries: the man reflected and slid, the tortoise turned halfway around its pin', () => {
  for (const L of [FIG.KINDS, FIG.KINDS.narrow]) {
    const man = FIG.manArt('m', L), tort = FIG.tortoiseArt('t', L);
    const pts = [...man.paths, ...tort.paths].flatMap((p) => p.pts);
    const ref = pts.map((p) => CH8.reflect(p, [[L.mirrorX, 0], [L.mirrorX, 1]]));
    const turned = tort.paths.flatMap((p) => p.pts).map((p) => CH8.turn(p, L.at.rot, -180));
    for (const p of [...pts, ...ref.slice(0, man.paths.flatMap((q) => q.pts).length), ...turned]) assert.ok(inBox(p, L.box), `${p} in the icons' frame`);
    // the arc runs from the head tip, 3·kt from the pin, to the image's head tip
    assert.ok(Math.abs(FIG.dist(L.head, L.at.rot) - L.turnR) < 1e-9);
    assert.ok(tort.paths.some((p) => p.pts.some((q) => near(q, L.head, 1e-3))), 'the arc starts at the head tip');
  }
});

test('angles: ∠A opens 50°; its two reflections keep that measure', () => {
  const { A, B, C } = FIG.ANG;
  const ang = ([v, p, q]) => { const a = Math.abs(FIG.heading(v, p) - FIG.heading(v, q)); return r(a > 180 ? 360 - a : a, 6); };
  assert.equal(ang(A), 50);
  assert.equal(ang(B), 50);
  assert.equal(ang(C), 50);
  assert.deepEqual(rp(B[0]), [1.3, -1.2]);
  assert.deepEqual(rp(C[0]), [3.151, 1.443]);
});

test('your turn: segments 2 and 3.4; the bisector swaps the crossing lines, the midway line swaps the parallels', () => {
  const d = FIG.dist, onLine = (p, l) => CH8.dist(p, l) < 1e-9;
  for (const Y of [FIG.YT, FIG.YT.narrow]) {
    assert.equal(r(d(...Y.s1)), 2);
    assert.equal(r(d(...Y.s2)), 3.4);
    for (const p of Y.m) assert.ok(onLine(CH8.reflect(p, Y.bis), Y.n));
    for (const p of Y.m) assert.ok(onLine(CH8.reflect(p, Y.mid), Y.p));
    assert.equal(r(CH8.dist(Y.p[0], Y.m), 6), 1.4);
    for (const p of [Y.P, Y.Q, ...Y.s1, ...Y.s2, Y.X]) assert.ok(inBox(p, Y.box));
  }
  assert.deepEqual([FIG.YT.P, FIG.YT.Q], [[-5.5, 0.6], [-4.2, -0.8]]);
});
