// summary-check's source test for a guess's option keys: a key the lesson names, or builds in code, passes;
// a key it never makes (a typo) fails.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyInSource } from '../summary-keys.mjs';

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
