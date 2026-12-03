// The lesson's own numbers, with no browser: the equation, the solution lines, S-O-D-A, M-T-A-L and the three relations.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const EQ = createRequire(import.meta.url)('../src/equality.js');

test('7 + x = 4(x - 2) holds at x = 5 and nowhere else on the x-line', () => {
  assert.equal(EQ.left(5), 12);
  assert.equal(EQ.right(5), 12);
  const solutions = [];
  for (let x = EQ.RANGE[0]; x <= EQ.RANGE[1]; x += 0.5) if (EQ.solves(x)) solutions.push(x);
  assert.deepEqual(solutions, [5]);
});

test('before the guess the bars are 10 and 4 at x = 3, and 7 + x and 4(x - 2) at the ends of the line', () => {
  assert.deepEqual([EQ.left(3), EQ.right(3)], [10, 4]);
  assert.deepEqual([EQ.left(2), EQ.right(2)], [9, 0]);
  assert.deepEqual([EQ.left(8), EQ.right(8)], [15, 24]);
});

test('the x-line puts x at world 4x - 8, so 2 and 8 are the ends of a 24-unit line and 5 is at 12', () => {
  assert.deepEqual([EQ.xWorld(2), EQ.xWorld(8), EQ.xWorld(5)], [0, 24, 12]);
  assert.equal(EQ.xWorld(5), EQ.right(5), 'the gold bar is as long as the marker is far along');
});

test('the six solution lines: each holds at x = 5, and every line after the first fails at x = 4', () => {
  assert.deepEqual(EQ.STEPS.map((s) => s.id), ['distrib', 'trans', 'sub', 'add', 'div', 'sym']);
  for (const s of EQ.STEPS) assert.ok(EQ.holds(s.id, 5), `${s.id} holds at 5`);
  assert.ok(EQ.holds('distrib', 4), 'the distributive step is an identity');
  for (const s of EQ.STEPS.slice(1)) assert.ok(!EQ.holds(s.id, 4), `${s.id} fails at 4`);
});

test('the bars at each step: 12 and 12, then 7 and 7 (x taken away), 15 and 15 (8 added), 5 and 5 (divided by 3)', () => {
  assert.deepEqual(EQ.sides('trans', 5), [12, 12]);
  assert.deepEqual(EQ.sides('sub', 5), [7, 7]);
  assert.deepEqual(EQ.sides('add', 5), [15, 15]);
  assert.deepEqual(EQ.sides('div', 5), [5, 5]);
  assert.deepEqual(EQ.sides('sym', 5), [5, 5]);
  assert.equal(12 - 5, 7);   // subtraction property: x was taken from each side
  assert.equal(7 + 8, 15);   // addition property: 8 was added to each side
  assert.equal(15 / 3, 5);   // division property: each side divided by 3
});

test('each reason is a name the learner can tap, with the reason of the fourth line being addition', () => {
  assert.match(EQ.STEPS[0].why, /distributive/);
  assert.match(EQ.STEPS[1].why, /transitive/);
  assert.match(EQ.STEPS[2].why, /subtraction/);
  assert.match(EQ.STEPS[3].why, /addition property \(8 added to each side\)/);
  assert.match(EQ.STEPS[4].why, /division/);
  assert.match(EQ.STEPS[5].why, /symmetric/);
  for (const s of EQ.STEPS) assert.ok(s.why.length <= 60, `${s.id}: reasons fit the table (60 characters)`);
});

test('S, O, D, A: SO = OD, OD + DA = OA, and so SO + DA = OA', () => {
  const p = EQ.SODA;
  assert.equal(EQ.dist(p, 'S', 'O'), 3);
  assert.equal(EQ.dist(p, 'O', 'D'), 3);
  assert.equal(EQ.dist(p, 'D', 'A'), 4);
  assert.equal(EQ.dist(p, 'O', 'A'), 7);
  assert.deepEqual(EQ.sodaFacts(), { fact1: true, fact2: true, conclusion: true });
  assert.ok(p.S < p.O && p.O < p.D && p.D < p.A, 'the points come in the order S, O, D, A');
});

test('M, T, A, L: MA = 2 MT, MA = TL, AL = MT, and MT squared equals AL squared', () => {
  const p = EQ.MTAL, d = (a, b) => Math.abs(p[b] - p[a]);
  assert.equal(d('M', 'A'), 2 * d('M', 'T'));
  assert.equal(d('M', 'A'), d('T', 'L'));
  assert.equal(d('A', 'L'), d('M', 'T'));
  assert.equal(d('M', 'T') ** 2, d('A', 'L') ** 2);
  assert.equal(d('M', 'T') ** 2, 4);
  // lengths are never negative, so the square roots property gives MT = AL
  assert.equal(Math.sqrt(d('M', 'T') ** 2), Math.sqrt(d('A', 'L') ** 2));
});

test('x squared = 9 has two solutions, 3 and -3, but the square root of 9 is only 3', () => {
  assert.equal(3 ** 2, 9);
  assert.equal((-3) ** 2, 9);
  assert.equal(Math.sqrt(9), 3);
});

test('the three snails crawl at the same pace, so "is as slow as" is reflexive, symmetric and transitive', () => {
  const pace = EQ.SNAIL_PACE, rel = (a, b) => pace[a] === pace[b];
  assert.deepEqual(EQ.props(rel, ['A', 'B', 'C']), { reflexive: true, symmetric: true, transitive: true });
  assert.ok(EQ.isEquivalence(rel, ['A', 'B', 'C']));
});

test('"is the same color as" is an equivalence relation', () => {
  const r = EQ.RELATIONS.r1;
  assert.deepEqual(EQ.props(r.rel, r.cast), { reflexive: true, symmetric: true, transitive: true });
});

test('"is older than" is neither reflexive nor symmetric', () => {
  const r = EQ.RELATIONS.r2, p = EQ.props(r.rel, r.cast);
  assert.equal(p.reflexive, false);
  assert.equal(p.symmetric, false);
  assert.ok(!EQ.isEquivalence(r.rel, r.cast));
});

test('"is a friend of": symmetric, but A-B and B-C friends with A and C strangers breaks transitivity', () => {
  const r = EQ.RELATIONS.r3, p = EQ.props(r.rel, r.cast);
  assert.equal(p.symmetric, true, 'friendship goes both ways: the tempting reason to sort it with equals');
  assert.equal(p.transitive, false);
  assert.equal(p.reflexive, false, 'and nobody is their own friend here');
  assert.ok(r.rel('A', 'B') && r.rel('B', 'C') && !r.rel('A', 'C'));
});

test('the answer key: only the same-color card acts like equals', () => {
  assert.deepEqual(EQ.KEY, { r1: 'like', r2: 'not', r3: 'not' });
  for (const [id, r] of Object.entries(EQ.RELATIONS)) assert.equal(EQ.KEY[id] === 'like', EQ.isEquivalence(r.rel, r.cast), id);
});
