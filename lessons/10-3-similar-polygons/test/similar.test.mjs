// The lesson's own numbers: the photo and the poster, the rhombuses, △ABC ∼ △EFD, the pentagons, the equilateral triangles and
// the framed photo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const SM = createRequire(import.meta.url)('../src/similar.js');
const near = (a, b, eps = 1e-3) => assert.ok(Math.abs(a - b) <= eps, `${a} vs ${b}`);
const nearP = (p, q, eps = 1e-3) => { near(p[0], q[0], eps); near(p[1], q[1], eps); };

test('the photo is 3 by 4 inches and the poster 9 times as large: 27 by 36; the wrong sizes add 9 or stretch the width', () => {
  assert.deepEqual([SM.PHOTO.w, SM.PHOTO.h, SM.PHOTO.k], [3, 4, 9]);
  assert.deepEqual([SM.POSTER.w, SM.POSTER.h], [27, 36]);
  assert.deepEqual(SM.SIZES.p2736, [SM.PHOTO.w * 9, SM.PHOTO.h * 9]);
  assert.deepEqual(SM.SIZES.p1213, [SM.PHOTO.w + 9, SM.PHOTO.h + 9]);
  assert.deepEqual(SM.SIZES.p274, [SM.PHOTO.w * 9, SM.PHOTO.h]);
  assert.equal(3 * 36, 4 * 27); assert.equal(3 * 36, 108);
});

test('the rhombuses: PICK has sides 2 and ∡P = 60°; FORD has sides 3 and matches PICK × 1.5 only at ∡F = 60°', () => {
  const P = SM.PICK;
  for (const [a, b] of [['P', 'I'], ['I', 'C'], ['C', 'K'], ['K', 'P']]) near(SM.dist(P[a], P[b]), 2);
  near(SM.angleAt(P.P, P.K, P.I), 60);
  for (const a of [30, 60, 90, 135]) {
    const f = SM.ford(a);
    for (const [x, y] of [['F', 'O'], ['O', 'R'], ['R', 'D'], ['D', 'F']]) near(SM.dist(f[x], f[y]), 3);
    near(SM.angleAt(f.F, f.O, f.D), a);
  }
  // at 60° FORD is PICK made 1.5 times as large and moved: P→F, I→O, C→R, K→D
  const f = SM.ford(60), d = [f.F[0] - 1.5 * P.P[0], f.F[1] - 1.5 * P.P[1]];
  for (const [p, q] of [['P', 'F'], ['I', 'O'], ['C', 'R'], ['K', 'D']]) nearP([1.5 * P[p][0] + d[0], 1.5 * P[p][1] + d[1]], f[q]);
  nearP(SM.ford(90).D, [0.5, 2]); nearP(SM.ford(60).D, [2.0, 1.598]); nearP(SM.ford(135).D, [-1.621, 1.121]);
});

test('△ABC ∼ △EFD: angles 50°, 70°, 60°, every side 1.5 times as long; AB/ED is about 0.61, not 0.67', () => {
  const { A, B, C } = SM.ABC, { E, F, D } = SM.EFD;
  near(SM.angleAt(A, B, C), 50); near(SM.angleAt(B, A, C), 70); near(SM.angleAt(C, A, B), 60);
  near(SM.angleAt(E, F, D), 50); near(SM.angleAt(F, E, D), 70); near(SM.angleAt(D, E, F), 60);
  nearP(A, [-5.072, 1.55]); nearP(E, [4.2, -2.27]); nearP(F, [4.2, 1.8]); nearP(D, [0.817, 0.569]);
  const s = SM.sides();
  near(s.BC, 2.4); near(s.AB, 2.713); near(s.AC, 2.944); near(s.EF, 4.07); near(s.FD, 3.6); near(s.ED, 4.416);
  for (const r of [s.AB / s.EF, s.BC / s.FD, s.AC / s.ED]) near(r, 2 / 3);
  assert.equal((s.AB / s.ED).toFixed(2), '0.61');
  // shrunk by 2/3, △EFD has △ABC's sides
  const t = SM.shrunk();
  near(SM.dist(t.E, t.F), s.AB); near(SM.dist(t.F, t.D), s.BC); near(SM.dist(t.E, t.D), s.AC);
});

test('the pentagons: A is the sharpest corner (60.5°); HIJFG is ABCDE × 1.5 turned 160°, with the same angles in order', () => {
  const a = SM.pentAngles(SM.PENT, SM.PENT_IDS), b = SM.pentAngles(SM.BIG, SM.BIG_IDS);
  near(a.A, 60.5, 0.01); near(a.B, 102.6, 0.02); near(a.C, 122.4, 0.02); near(a.D, 115.7, 0.05); near(a.E, 138.8, 0.04);
  assert.ok(Object.values(a).filter((x) => x < 90).length === 1, 'only A is sharp');
  SM.PENT_IDS.forEach((id, i) => near(a[id], b[SM.BIG_IDS[i]], 1e-6));
  nearP(SM.BIG.H, [9.6, 3.2]); nearP(SM.BIG.I, [4.91, 3.471]); nearP(SM.BIG.J, [4.332, 1.446]); nearP(SM.BIG.F, [5.806, -0.208]); nearP(SM.BIG.G, [7.767, 0.356]);
  near(SM.dist(SM.BIG.H, SM.BIG.I) / SM.dist(SM.PENT.A, SM.PENT.B), 1.5, 1e-6);
});

test('equilateral △NEY keeps 60° angles, and CA/NE = AG/EY = GC/YN at every size', () => {
  const C = SM.CAG;
  for (const s of [1, 1.5, 3, 4.5, 5]) {
    const t = SM.ney(s);
    near(SM.dist(t.N, t.E), s); near(SM.dist(t.E, t.Y), s); near(SM.dist(t.Y, t.N), s);
    near(SM.angleAt(t.N, t.E, t.Y), 60);
    near(SM.dist(C.C, C.A) / s, SM.dist(C.A, C.G) / s); near(SM.dist(C.A, C.G) / s, SM.dist(C.G, C.C) / s);
  }
});

test('the framed photo: 36 by 28 mm, border 6 mm, outside 48 by 40; 48/36 = 4/3 but 40/28 = 10/7; grown to 48 wide it is 37.3 tall', () => {
  const F = SM.FRAME, mm = SM.MM;
  assert.equal((F.photo[2] - F.photo[0]) * mm, 36); assert.equal((F.photo[3] - F.photo[1]) * mm, 28);
  assert.equal((F.outside[2] - F.outside[0]) * mm, 48); assert.equal((F.outside[3] - F.outside[1]) * mm, 40);
  assert.equal((F.photo[0] - F.outside[0]) * mm, 6);
  near(48 / 36, 4 / 3, 1e-12); near(40 / 28, 10 / 7, 1e-12); assert.notEqual(48 / 36, 40 / 28);
  assert.equal(SM.GROWN.h.toFixed(1), '37.3');
  assert.ok(SM.hatch(F.outside, F.photo, 0.6).every(([p, q]) => [p, q].every(([x, y]) => x >= -1.5 - 1e-9 && x <= 10.5 + 1e-9 && y >= -1.5 - 1e-9 && y <= 8.5 + 1e-9)));
});
