// The lesson's own numbers, from figures.js and the chapter's pure helpers (no browser).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const FIG = require('../src/figures.js');
const CH8 = require('../../shared/src/ch8.js');

const r = (v, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const R = (line) => CH8.reflector(line);
const near = (p, q, e = 1e-6) => Math.abs(p[0] - q[0]) < e && Math.abs(p[1] - q[1]) < e;
const inBox = (p, b) => p[0] >= b[0] && p[0] <= b[2] && p[1] >= b[1] && p[1] <= b[3];

test('tortoises: the bottom one is the half-turn of the top one about P, and reflections in the two perpendicular lines give it too', () => {
  const T = FIG.TORT;
  assert.deepEqual(T.head, [1.888, 2.331]);
  assert.equal(r(FIG.dist(T.P, T.head), 2), 3);
  assert.equal(r(FIG.heading(T.P, T.head), 1), 51);
  assert.equal(T.target - T.headDeg, 180);
  const top = FIG.tortoiseSpec('top'), bottom = FIG.tortoiseSpec('bottom', true);
  const both = CH8.then(R([[0, 0], [1, 0]]), R([[0, 0], [0, 1]]));
  top.paths.forEach((pa, i) => pa.pts.forEach((p, j) => {
    const q = bottom.paths[i].pts[j];
    assert.ok(near(CH8.turn(p, T.P, 180), q, 1e-3), `${p} turns onto ${q}`);
    assert.ok(near(both(p), q, 1e-3), `${p} folds twice onto ${q}`);
    // a fold over the horizontal line leaves it facing right: not the bottom tortoise (the head is on the wrong side)
    for (const s of [p, q]) assert.ok(inBox(s, T.box) && inBox(s, T.boxNarrow));
  }));
  const headTop = top.paths[8].pts[3], headFold = CH8.reflect(headTop, [[0, 0], [1, 0]]), headBottom = bottom.paths[8].pts[3];
  assert.ok(headFold[0] > 0 && headBottom[0] < 0, 'folded, the head still points right; the bottom one points left');
  // P halves each pair: head, tail, top of the shell
  for (const k of ['head', 'tail', 'shell']) { const p = T.marks[k], q = CH8.turn(p, T.P, 180); assert.ok(near([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], T.P)); }
  // the three partner segments run well apart (as lines through P, at least 30° between any two), and P's name sits at
  // least 30° from each of them, so no two segments, ticks or the name pile up
  const lineDeg = (p) => ((FIG.heading(T.P, p) % 180) + 180) % 180;
  const apart = (a, b) => { const d = Math.abs(a - b) % 180; return Math.min(d, 180 - d); };
  const ls = ['head', 'tail', 'shell'].map((k) => lineDeg(T.marks[k]));
  for (let i = 0; i < 3; i++) {
    for (let j = i + 1; j < 3; j++) assert.ok(apart(ls[i], ls[j]) >= 30, `segments ${i} and ${j} are ${apart(ls[i], ls[j])}° apart`);
    assert.ok(apart(ls[i], T.pinNameDeg % 180) >= 30, `P's name clears segment ${i}`);
  }
});

test('triangles: D, E, F and G, H, I; the turn is 120° = 2 × 60° about P for every point', () => {
  const T = FIG.triPts();
  assert.deepEqual(T, { A: [4.5, -1], B: [2.4, -2.4], C: [4.8, -2.8] });
  const l1 = FIG.line(0), l2 = FIG.line(60);
  assert.equal(r(CH8.lineAngle(l1, l2)), 60);
  assert.deepEqual(CH8.meet(l1, l2).map((v) => r(v)), [0, 0]);
  const T1 = R(l1), T2 = R(l2);
  assert.deepEqual(T1([T.A, T.B, T.C]), [[4.5, 1], [2.4, 2.4], [4.8, 2.8]]);
  const G = CH8.then(T1, T2)([T.A, T.B, T.C]).map((p) => p.map((v) => r(v)));
  assert.deepEqual(G, [[-1.384, 4.397], [0.878, 3.278], [0.025, 5.557]]);
  for (const k of ['A', 'B', 'C']) {
    const g = CH8.then(T1, T2)(T[k]);
    assert.ok(near(g, CH8.turn(T[k], [0, 0], 120)), `${k} turns 120° about P`);
    assert.equal(r(FIG.dist([0, 0], g), 6), r(FIG.dist([0, 0], T[k]), 6), `${k} stays as far from P (its circle passes its image)`);
    assert.equal(r(FIG.ccw(FIG.heading([0, 0], T[k]), FIG.heading([0, 0], g)), 6), 120);
  }
  const p = FIG.pieces();
  assert.deepEqual(p, { a: -12.529, d: 12.529, g: 107.471, one: 12.529, two: 12.529, three: 47.471, four: 47.471, APG: 120, x: 60 });
  assert.equal(r(p.one + p.two + p.three + p.four), p.APG);
  assert.equal(r(p.two + p.three), p.x);
  assert.ok(p.a < 0 && p.d < p.x, 'A below ℓ₁ and D between the mirrors: the four pieces sit side by side, as drawn');
});

test('the drag: ∡APG is twice x wherever the triangle and ℓ₂ are, the pieces stay side by side, and everything stays in the drag box', () => {
  const b = FIG.TRI.dragBox, [ax0, ay0, ax1, ay1] = FIG.TRI.aBox;
  for (const ax of [ax0, (ax0 + ax1) / 2, ax1]) for (const ay of [ay0, ay1]) for (const h of [25, 40, 60, 80]) {
    const T = FIG.triPts([ax, ay]);
    const both = CH8.then(R(FIG.line(0)), R(FIG.line(h)));
    for (const k of ['A', 'B', 'C']) {
      const g = both(T[k]);
      assert.equal(r(FIG.ccw(FIG.heading([0, 0], T[k]), FIG.heading([0, 0], g)), 6), 2 * h, `${k} turns 2x for x = ${h}`);
      for (const q of [T[k], g, CH8.reflect(T[k], FIG.line(0))]) assert.ok(inBox(q, b), `${q} in the drag box`);
    }
    assert.equal(r(FIG.pieces([ax, ay], h).APG), 2 * h);
  }
  // the check's drag: ℓ₂ to 40° makes ∡APG 80°
  const T = FIG.triPts([3.5, -1.5]), g = CH8.then(R(FIG.line(0)), R(FIG.line(40)))(T.A);
  assert.equal(Math.round(FIG.ccw(FIG.heading([0, 0], T.A), FIG.heading([0, 0], g))), 80);
});

test('the other order: through ℓ₂ first, A turns 120° clockwise, to heading −132.5°; everything stays in the view', () => {
  const T = FIG.triPts();
  const back = CH8.then(R(FIG.line(60)), R(FIG.line(0)));
  for (const k of ['A', 'B', 'C']) {
    assert.ok(near(back(T[k]), CH8.turn(T[k], [0, 0], -120)), `${k} turns −120°`);
    for (const q of [back(T[k]), CH8.reflect(T[k], FIG.line(60))]) assert.ok(inBox(q, FIG.TRI.orderBox));
  }
  assert.equal(r(FIG.heading([0, 0], back(T.A)), 1), -132.5);
  // the sweep of ℓ₂ in that beat: both ways round stay equal and opposite, and every image stays in the view
  const [hi, home] = FIG.TRI.orderSweep;
  assert.equal(home, FIG.TRI.h2);
  for (let h = home; h <= hi; h += 2.5) {
    const there = CH8.then(R(FIG.line(0)), R(FIG.line(h))), andBack = CH8.then(R(FIG.line(h)), R(FIG.line(0)));
    for (const k of ['A', 'B', 'C']) {
      assert.ok(near(there(T[k]), CH8.turn(T[k], [0, 0], 2 * h)) && near(andBack(T[k]), CH8.turn(T[k], [0, 0], -2 * h)), `${k} turns ±${2 * h}°`);
      for (const q of [there(T[k]), andBack(T[k])]) assert.ok(inBox(q, FIG.TRI.orderBox), `${q} in the view at ℓ₂ ${h}°`);
    }
  }
});

test('your turn: with ℓ₁ ⊥ ℓ₂, NO goes to N′(−1.5, −2.8), O′(−3.5, −1.2): a half-turn, 180° = 2 × 90°', () => {
  const Y = FIG.YT, l1 = [[0, 0], [1, 0]], l2 = [[0, 0], [0, 1]];
  assert.equal(CH8.lineAngle(l1, l2), 90);
  const first = CH8.reflect([Y.N, Y.O], l1);
  assert.deepEqual(first, [[1.5, -2.8], [3.5, -1.2]]);
  const img = CH8.reflect(first, l2);
  assert.deepEqual(img, [[-1.5, -2.8], [-3.5, -1.2]]);
  for (const [p, q] of [[Y.N, img[0]], [Y.O, img[1]]]) {
    assert.ok(near(q, CH8.turn(p, [0, 0], 180)));
    assert.ok(near([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], [0, 0]), 'P is the midpoint');
    assert.equal(r(FIG.ccw(FIG.heading([0, 0], p), FIG.heading([0, 0], q))), 180);
  }
  for (const p of [Y.N, Y.O, ...first, ...img]) assert.ok(inBox(p, Y.box) && inBox(p, Y.boxNarrow));
});

test('teaser: the second horse is the half-turn of the first, and the riders stay inside their card', () => {
  const h1 = FIG.horseSpec('a'), h2 = FIG.horseSpec('b', true);
  h1.paths.forEach((pa, i) => pa.pts.forEach((p, j) => assert.ok(near(CH8.turn(p, [0, 0], 180), h2.paths[i].pts[j], 1e-3))));
  for (const [card, at] of [[FIG.TEASE.card, FIG.TEASE.rider], [FIG.TEASE.cardNarrow, FIG.TEASE.riderNarrow]]) {
    for (const up of [false, true]) for (const p of FIG.riderSpec('r', at, up).paths.flatMap((pa) => pa.pts)) assert.ok(inBox(p, card), `${p} inside the card`);
  }
});
