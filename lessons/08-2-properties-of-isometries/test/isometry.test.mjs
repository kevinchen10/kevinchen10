// The lesson's own numbers, from figures.js and the chapter's pure helpers (no browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const CH8 = require('../../shared/src/ch8.js');

const r = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
const inBox = (p, b) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];

test('lettering: PROBLEM and its reflection through the 20° line fit the picture; stem 1.2, the M’s corner about 65°', () => {
  const L = FIG.LET;
  const pts = [...FIG.wordSpec().paths, ...FIG.turnSpec().paths].flatMap((p) => p.pts);
  for (const p of pts) { assert.ok(inBox(p, L.box)); assert.ok(inBox(CH8.reflect(p, L.line), L.box), `${CH8.reflect(p, L.line)} is in the box`); }
  assert.equal(r(Math.atan2(L.line[1][1] - L.line[0][1], L.line[1][0] - L.line[0][0]) * 180 / Math.PI, 1), 20);
  // every letter lies on the far side of ℓ from its image
  for (const p of pts) assert.equal(CH8.side(p, L.line), -1);
  const st = L.stem, st1 = st.map((p) => CH8.reflect(p, L.line));
  assert.equal(r(FIG.dist(st[0], st[1]), 3), 1.2);
  assert.equal(r(FIG.dist(st1[0], st1[1]), 3), 1.2);
  const V = L.vee, V1 = [V.V, V.P, V.Q].map((p) => CH8.reflect(p, L.line));
  assert.equal(Math.round(FIG.angle(V.V, V.P, V.Q)), 65);
  assert.equal(Math.round(FIG.angle(V1[0], V1[1], V1[2])), 65);
  // the turning arrow under the word runs clockwise; its image runs counterclockwise
  const arc = FIG.turnSpec().paths[0].pts;
  assert.equal(FIG.turning(arc), -1);
  assert.equal(FIG.turning(arc.map((p) => CH8.reflect(p, L.line))), 1);
});

test('square CHUM pulled into trapezoid C′H′U′M′: corners go to corners, one-to-one, CH = 3 but C′H′ = 2', () => {
  const S = FIG.SQ;
  for (const [a, b] of [['C', 'C1'], ['H', 'H1'], ['U', 'U1'], ['M', 'M1']]) assert.deepEqual(FIG.stretch(S[a]).map((v) => r(v, 9)), S[b]);
  for (const p of [[-3.3, 0.2], [-1.6, 1.4], [-4.4, -1.2], ...S.edge]) assert.deepEqual(FIG.stretchInverse(FIG.stretch(p)).map((v) => r(v, 9)), p);
  assert.equal(FIG.dist(S.C, S.H), 3);
  assert.equal(FIG.dist(S.C1, S.H1), 2);
  // every trail joining a corner or an edge point to its partner slants, so none runs along an edge of the square
  for (const p of [S.C, S.H, S.U, S.M, ...S.edge]) assert.ok(Math.abs(FIG.stretch(p)[1] - p[1]) > 0.5, `${p} trail slants`);
  for (const p of [S.C1, S.H1, S.U1, S.M1]) assert.ok(inBox(p, S.box) && inBox(p, S.boxNarrow));
});

test('line drag: images of A, B, C stay collinear with B′ between, and on the stage, for every allowed B and mirror', () => {
  const L = FIG.LINE;
  const box = L.box;
  for (let bx = L.bRange[0]; bx <= L.bRange[1] + 1e-9; bx += 0.2) {
    for (const h1 of [[L.h1Box[0], L.h1Box[1]], [L.h1Box[2], L.h1Box[3]], [L.h1Box[0], L.h1Box[3]], L.H1]) {
      for (const h2 of [[L.h2Box[0], L.h2Box[1]], [L.h2Box[2], L.h2Box[3]], [L.h2Box[2], L.h2Box[1]], L.H2]) {
        const line = [h1, h2], B = [bx, L.B[1]];
        const [A1, B1, C1] = [L.A, B, L.C].map((p) => CH8.reflect(p, line));
        for (const p of [A1, B1, C1]) assert.ok(inBox(p, [box[0], box[1], box[2] - 0.6, box[3]]), `${p} is on the stage`);
        assert.ok(Math.abs(FIG.dist(A1, B1) + FIG.dist(B1, C1) - FIG.dist(A1, C1)) < 1e-9);
        assert.ok(Math.abs(FIG.dist(A1, B1) - FIG.dist(L.A, B)) < 1e-9);
        // the mirror never crosses segment AC
        assert.equal(CH8.side(L.A, line), CH8.side(L.C, line));
      }
    }
  }
  assert.equal(r(FIG.dist(L.A, L.B), 9), 1.4);
  assert.equal(r(FIG.dist(L.B, L.C), 9), 2);
});

test('triangle PAL and the angle: images keep every side and the 42° angle', () => {
  const T = FIG.TRI, A = FIG.ANG;
  for (const [p, q] of [['P', 'A'], ['A', 'L'], ['L', 'P']]) assert.equal(r(FIG.dist(CH8.reflect(T[p], T.line), CH8.reflect(T[q], T.line)), 9), r(FIG.dist(T[p], T[q]), 9));
  assert.equal(Math.round(A.deg), 42);
  assert.equal(r(FIG.dist(A.A, A.B), 2), 2.8);
  assert.equal(r(FIG.dist(A.A, A.C), 2), 2.8);
  const m = (p) => CH8.reflect(p, A.line);
  assert.equal(Math.round(FIG.angle(m(A.A), m(A.S1), m(A.S2))), 42);
  // opening to 65° and closing to 25° (each side turning by half the change), the sides and their images stay in the box
  for (const deg of A.opens) {
    const d = (deg - A.deg) / 2, s1 = CH8.turn(A.S1, A.A, d), s2 = CH8.turn(A.S2, A.A, -d);
    assert.equal(Math.round(FIG.angle(A.A, s1, s2)), deg);
    assert.equal(Math.round(FIG.angle(m(A.A), m(s1), m(s2))), deg);
    for (const p of [s1, s2, m(s1), m(s2)]) assert.ok(inBox(p, A.box), `${p} is in the box at ${deg}°`);
  }
});

test('straightedge puzzle: X (0, −1.93) and Y (0, −0.03); lines XB′ and YB cross at A′ (4, 1.4), the reflection of A', () => {
  const R = FIG.RUL;
  assert.deepEqual(R.X.map((v) => r(v)), [0, -1.93]);
  assert.deepEqual(R.Y.map((v) => r(v)), [0, -0.03]);
  assert.deepEqual(CH8.reflect(R.A, R.line), R.A1);
  assert.deepEqual(CH8.reflect(R.B, R.line), R.B1);
  assert.deepEqual(R.cross.map((v) => r(v, 6)), R.A1);
});

test('your turn: two reflections take figure A to C, keep every distance, and are no single reflection', () => {
  const Y = FIG.YT, T = CH8.then(CH8.reflector(Y.l1), CH8.reflector(Y.l2));
  const spec = FIG.letterPSpec();
  const pts = [...Object.values(spec.points).map((v) => v.p), ...spec.paths[0].pts.filter((p) => typeof p !== 'string')];
  const img = pts.map((p) => T(p));
  for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) assert.ok(Math.abs(FIG.dist(pts[i], pts[j]) - FIG.dist(img[i], img[j])) < 1e-9);
  // a half-turn about the crossing: C is A turned upside down, so no mirror takes A to C (it would fix the points of the mirror)
  for (let i = 0; i < pts.length; i++) assert.deepEqual(img[i], [-pts[i][0], -pts[i][1]].map((v) => v + 0));
  assert.equal(r(FIG.dist(Y.stem[0], Y.stem[1]), 9), 2.4);
  for (const p of [...pts, ...img]) assert.ok(inBox(p, Y.box));
});

test('teaser: the customer’s copies land at 4, −8 and 12 (mirrors 4 apart)', () => {
  const S = FIG.SHOP, R = CH8.reflector(S.right), L = CH8.reflector(S.left);
  assert.deepEqual(R([0, 0]), [4, 0]);
  assert.deepEqual(L(R([0, 0])), [-8, 0]);
  assert.deepEqual(R(L(R([0, 0]))), [12, 0]);
});
