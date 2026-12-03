import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const P = createRequire(import.meta.url)('../src/puzzles.js');

test('doors: lady in A makes both signs true, lady in B makes exactly one true, so only B fits the rule', () => {
  assert.deepEqual(P.signs('A'), { A: true, B: true });
  assert.deepEqual(P.signs('B'), { A: false, B: true });
  assert.equal(P.trueCount('A'), 2);
  assert.equal(P.trueCount('B'), 1);
  assert.deepEqual(P.ladyRooms(), ['B']);
});

test('bridge: 13 cards, four suits of at most three is 12 places, so the 13th card has nowhere to go', () => {
  assert.equal(P.BRIDGE.cards, 13);
  assert.equal(P.bridgePlaces(), 12);
  assert.equal(P.bridgeStuck(), 13);
});

test('football: 6s and 7s make 0, 6, 7, 12, 13, 14, 18 but not 11', () => {
  assert.deepEqual(P.makeableUpTo(14), [0, 6, 7, 12, 13, 14]);
  assert.equal(P.makeable(11), false);
  assert.equal(P.makeable(18), true);
});

test('football: the Bears would need 11 for 18, the Packers 12; so the Packers won 18 to 13', () => {
  assert.equal(P.secondHalfNeeded('bears', 18), 11);
  assert.equal(P.secondHalfNeeded('packers', 18), 12);
  assert.equal(P.canScore('bears', 18), false);
  assert.equal(P.canScore('packers', 18), true);
  assert.equal(P.secondHalfNeeded('bears', 13), 6);
  assert.equal(P.secondHalfNeeded('packers', 13), 7);
  assert.deepEqual(P.winner(), ['packers']);
});
