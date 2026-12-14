// summary-check's source test for a guess's option keys: a key the lesson names, or builds in code, passes;
// a key it never makes (a typo) fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyInSource, replayPicks } from '../summary-keys.mjs';

test('a key quoted in the source passes; a key the lesson never makes fails', () => {
  const src = "W.choice(ctx, [{ id: 'tri', text: 'T' }, { id: \"sq\" }, { id: `hex` }]);";
  for (const k of ['tri', 'sq', 'hex']) assert.ok(keyInSource(k, src), k);
  for (const k of ['tir', 'square', 'c2']) assert.ok(!keyInSource(k, src), k);
});
test('keys built in code pass: numbers, a prefix plus a number from a template, an upper-case id lowered', () => {
  const src = [
    "items.map((m, k) => ({ id: k }))", "sums.map((v) => ({ id: String(v) }))", "cells.push({ id: `${r}-${c}` })",
    "[1, 2, 3].map((i) => ({ id: `c${i + 1}` }))", "[0, 2].map((n) => `n${n}`)", "const SW = { im1: 'a' }; ids.map((i) => `im${i}`)",
    "const IDS3 = ['A', 'B', 'C']; IDS3.map((id) => ({ id: id.toLowerCase() }))",
  ].join('\n');
  for (const k of ['2', '6', '12', '1-6', '3-3', 'c2', 'n6', 'im3', 'a', 'c']) assert.ok(keyInSource(k, src), k);
  for (const k of ['d2', 'x6', 'd', 'imx']) assert.ok(!keyInSource(k, src), k);
});
test('the replay picks: one right key, even when a beat has a list; the first guess wrong when a wrong key exists', () => {
  const picks = replayPicks([
    { beat: 'a', opts: { x: 1, y: 2 }, right: 'y' },
    { beat: 'b', opts: { '1-1': 1, '1-2': 2, '2-2': 3 }, right: ['1-1', '2-2'] },
    { beat: 'c', opts: { r: 1, d: 2 }, right: ['r', 'd'] },
  ]);
  assert.deepEqual(picks, [{ beat: 'a', guess: 'x' }, { beat: 'b', guess: '1-1' }, { beat: 'c', guess: 'r' }]);
  assert.deepEqual(replayPicks([{ beat: 'c', opts: { r: 1, d: 2 }, right: ['r', 'd'] }]), [{ beat: 'c', guess: 'r' }], 'no wrong key: the first stays right');
  assert.deepEqual(replayPicks([{ beat: 'b', opts: { '1-1': 1, '1-2': 2 }, right: ['1-1'] }]), [{ beat: 'b', guess: '1-2' }]);
});
