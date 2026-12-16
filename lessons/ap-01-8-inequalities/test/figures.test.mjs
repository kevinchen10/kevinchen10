// The lesson's own numbers, checked in Node: every worked chain has the same solution at every step, each solution is the
// interval the lesson writes, the sign charts' signs are the factors' signs at their test values, the tempting wrong answers
// really fail where the captions say, and the drawings lie inside the world boxes the beats frame.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
require('../../shared/src/ap-expr.js');
require('../../shared/src/ap-plot.js');
const AP = require('../../shared/src/ap-line.js');
const FIG = require('../src/figures.js');
const CFG = (await import('../check.config.mjs')).default;
const W = FIG.W;
const inside = (p, b) => p[0] >= b[0] - 1e-9 && p[0] <= b[2] + 1e-9 && p[1] >= b[1] - 1e-9 && p[1] <= b[3] + 1e-9;
// x is in the set
const inSet = (set, x) => set.some((p) => (p.openA ? x > p.a : x >= p.a) && (p.openB ? x < p.b : x <= p.b));
// sample points: a fine grid plus every end of the set and a hair either side of it
const samples = (set, lo, hi) => {
  const xs = [];
  for (let k = 0; k <= 400; k++) xs.push(lo + ((hi - lo) * k) / 400);
  for (const p of set) for (const e of [p.a, p.b]) if (Number.isFinite(e)) xs.push(e, e - 1e-6, e + 1e-6);
  return xs;
};

test('every interval text parses, and each chain step holds exactly on the lesson\'s solution', () => {
  for (const [name, chain] of Object.entries(FIG.CHAINS)) {
    const r = AP.ivset.parse(FIG.SETS[name]);
    assert.ok(r.ok, `${name}: ${FIG.SETS[name]} does not parse`);
    const [lo, hi] = name === 'medicine' ? [0, 120] : name === 'fence' ? [0.5, 49.5] : name === 'carnival' ? [0, 40] : [-12, 12];
    for (const x of samples(r.set, lo, hi)) {
      if (name === 'quotient' && Math.abs(x - 3) < 1e-12) continue; // undefined there, and outside the set
      chain.forEach((f, k) => assert.equal(f(x), inSet(r.set, x), `${name} step ${k} at x = ${x}`));
    }
  }
  assert.equal(FIG.CHAINS.quotient[0](3), false, 'the fraction is not ≥ 1 where it is undefined');
});

test('the fence: 100 ft round every rectangle; the areas the lesson names', () => {
  for (const x of [10, 20, 25, 30, 35, 40]) {
    const [, b, c] = FIG.rect(x);
    assert.equal(2 * b[0] + 2 * c[1], 100);
  }
  assert.equal(FIG.area(35), 525);
  assert.equal(FIG.area(20), 600);
  assert.equal(FIG.area(30), 600);
  assert.equal(FIG.area(25), 625);
  assert.ok(FIG.area(19.9) < 600 && FIG.area(30.1) < 600 && FIG.area(25) >= 600);
  // posts every 5 ft lie on the outline; the corners come round at 0, x, 50 and 50 + x
  for (const x of [10, 25, 40]) {
    for (const s of FIG.posts()) {
      const { p } = FIG.along(x, s);
      const onEdge = Math.abs(p[0]) < 1e-9 || Math.abs(p[0] - x) < 1e-9 || Math.abs(p[1]) < 1e-9 || Math.abs(p[1] - (50 - x)) < 1e-9;
      assert.ok(onEdge, `post ${s} at x = ${x}`);
    }
    assert.deepEqual(FIG.along(x, x).p, [x, 0]);
    assert.deepEqual(FIG.along(x, 50).p, [x, 50 - x]);
  }
  for (const x of [...FIG.fence.morph, FIG.fence.tooLong, ...FIG.fence.tries]) for (const p of FIG.rect(x)) assert.ok(inside(p, W.fence), `${p} outside the fence box`);
  assert.ok(inside([0, FIG.lines.fence.y], W.resolve) && inside([50, FIG.lines.fence.y - 2], W.resolve));
});

test('the opening table: 1, 2, 3 and 4 satisfy 3x + 5 ≤ 17; 5 does not', () => {
  assert.deepEqual(FIG.table.map((r) => r.v), [8, 11, 14, 17, 20]);
  assert.deepEqual(FIG.table.map((r) => r.ok), [true, true, true, true, false]);
});

test('the tempting wrong answers fail where the captions say', () => {
  assert.equal(FIG.WRONG.flipLt(), false);
  assert.ok(FIG.CHAINS.linear[0](0) && !FIG.WRONG.linearW1(0));
  assert.equal(FIG.WRONG.quadW2(-3), 7);
  assert.ok(FIG.WRONG.repeatedAt2(2) === 0);
  assert.equal(FIG.CHAINS.repeated[0](3), true);
  assert.equal(3 * 1 * -2, FIG.charts.repeated.product.f(3));
  assert.equal(FIG.WRONG.quotientAt4(4), -7);
  assert.deepEqual(FIG.WRONG.yourTurnAt(-5), [25, 7]);
  assert.equal(4 * 4, 4 + 12); // at x = 4 both sides are 16
  assert.ok(!FIG.CHAINS.absIn[0](-10) && Math.abs(-10 - 4) === 14);
});

test('the carnival and the medicine', () => {
  const C = FIG.carnival;
  assert.equal(C.A(16), 10); assert.equal(C.B(16), 10);
  assert.equal(C.A(20), 11); assert.equal(C.B(20), 12);
  assert.equal(C.A(8), 8); assert.equal(C.B(8), 6);
  assert.ok(C.A(17) < C.B(17) && C.A(15) > C.B(15));
  assert.equal(FIG.toF(10), 50); assert.equal(FIG.toF(25), 77);
});

test('the sign charts: each test value sits in its piece, each sign is its factor\'s, the picks are the solution', () => {
  for (const [name, c] of Object.entries(FIG.charts)) {
    const P = FIG.pieces(c.span, c.zeros);
    assert.equal(P.length, c.tests.length, name);
    c.tests.forEach((t, i) => assert.ok(t > P[i][0] && t < P[i][1], `${name}: test ${t}`));
    for (const t of c.tests) {
      const prod = c.rows.reduce((s, r) => s * Math.sign(r.f(t)), 1);
      assert.equal(Math.sign(c.product.f(t)), prod, `${name} at ${t}`);
    }
    const ok = (v) => (c.want === '<' ? v < 0 : c.want === '≤' ? v <= 0 : v >= 0);
    const picks = c.tests.map((t, i) => (ok(c.product.f(t)) ? i : -1)).filter((i) => i >= 0);
    assert.deepEqual(picks, c.picks, `${name} picks`);
    const set = AP.ivset.parse(FIG.SETS[name]).set;
    for (const x of samples(set, c.span[0] - 3, c.span[1] + 3)) {
      const v = c.product.f(x);
      if (!Number.isFinite(v)) { assert.ok(!inSet(set, x), `${name}: undefined at ${x} but in the set`); continue; }
      assert.equal(ok(v), inSet(set, x), `${name} at ${x}`);
    }
    // the chart lies inside its boxes, on both kinds of stage
    for (const narrow of [false, true]) {
      const g = FIG.chartGeo(c.rows.length, narrow), b = W[`chart_${name}${narrow ? 'N' : ''}`];
      for (const y of [...g.rowY, g.prodY, g.ruleY, g.cutBottom, g.cutTop, 1.5]) for (const x of c.span) assert.ok(inside([x, y], b), `${name} ${narrow}: ${x}, ${y}`);
      if (!narrow) assert.ok(b[0] <= c.span[0] - 3.4, `${name}: room for the row names`);
    }
  }
});

test('the tickets and the teaser lie inside their boxes; the lines fit theirs', () => {
  for (const [lay, box] of [['wide', W.tickets], ['narrow', W.ticketsN]]) {
    for (const t of Object.values(FIG.tickets[lay])) {
      for (const p of FIG.ticket(t)) assert.ok(inside(p, box), `${lay} ${p}`);
      assert.ok(inside([t[0], t[1] + FIG.tickets.costDy - 0.6], box), `${lay}: room for the cost under the ticket`);
    }
  }
  const C = FIG.city;
  for (const p of [C.cafe, C.mia, C.leo, [C.lo, C.lo], [C.hi, C.hi]]) assert.ok(inside(p, W.teaser) && inside(p, W.teaserN));
  // a phone's grid box holds the streets (0.5 to 11.5) and the street numbers at 0.1 left of and under them
  for (const p of [[0.1, -0.1], [11.5, 11.5]]) assert.ok(inside(p, W.teaserN));
  assert.equal(Math.hypot(C.cafe[0] - C.mia[0], C.cafe[1] - C.mia[1]), 5);
  const boxOf = { ray: W.ray, flip: W.flip, linear: W.linear, between: W.between, abs: W.abs, absOut: W.absOut, carnival: W.carnival, medicine: W.medicine };
  for (const [k, b] of Object.entries(boxOf)) for (const x of FIG.lines[k].span) assert.ok(inside([x, 0], b), `${k} line end ${x}`);
  for (const x of FIG.flip.pts) for (const t of [0, 0.5, 1]) assert.ok(inside(FIG.arcAt(x, FIG.flip.k * x, FIG.flip.arc, t), W.flip));
});

test('check.config: the boxes it guards lie inside the boxes the beats frame', () => {
  const frames = {
    fence: W.fence, 'fence-guess': W.fence, resolve: W.resolve, ray: W.ray, 'flip-guess': W.flip, flip: W.flip, 'linear-guess': W.linear,
    linear: W.linear, between: W.between, 'quad-setup': W.chart_quadN, 'abs-guess': W.abs, 'abs-distance': W.abs, 'abs-outside': W.absOut,
    carnival: W.ticketsN, 'carnival-solve': W.carnival, medicine: W.medicine, teaser: W.teaser,
  };
  for (const [id, b] of Object.entries(frames)) {
    const g = CFG.figure(id);
    assert.ok(g, `${id} has a figure box`);
    assert.ok(inside(g[0], b) && inside(g[1], b), `${id}: ${JSON.stringify(g)} not inside ${b}`);
  }
  for (const id of ['table', 'signs', 'steps', 'your-turn', 'takeaway']) assert.equal(CFG.figure(id), null);
});
