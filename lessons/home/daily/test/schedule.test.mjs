// The daily puzzles: one per New York day from launch, five years of them, each passing the
// puzzle rule, no (numbers, target) pair used twice, and targets kept spread out.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { accept } from '../tools/load-solver.mjs';

const sched = JSON.parse(fs.readFileSync(new URL('../src/schedule.json', import.meta.url), 'utf8'));

test('starts on launch day and runs five years', () => {
  assert.equal(sched.launch, '2026-12-15');
  assert.ok(sched.days.length >= 1826, `only ${sched.days.length} days`);
});

test('every day passes the puzzle rule and stores its solution count', () => {
  for (const [i, d] of sched.days.entries()) {
    assert.equal(d.length, 6, `day ${i}`);
    const nums = d.slice(0, 4), target = d[4], r = accept(nums, target);
    assert.ok(r.ok, `day ${i}: ${nums} → ${target}: ${r.why}`);
    assert.equal(d[5], r.S, `day ${i}: stored S`);
    assert.deepEqual(nums, nums.slice().sort((a, b) => a - b), `day ${i}: numbers sorted`);
    assert.ok(nums.every(n => n >= 1 && n <= 13) && target >= 10 && target <= 50, `day ${i}: in range`);
  }
});

test('no pair repeats and no target dominates', () => {
  const seen = new Set(), per = new Map();
  for (const d of sched.days) {
    const k = d.slice(0, 5).join(',');
    assert.ok(!seen.has(k), 'repeat ' + k); seen.add(k);
    per.set(d[4], (per.get(d[4]) || 0) + 1);
  }
  assert.equal(per.size, 41, 'all 41 targets appear');
  // the first month alone uses at least 25 different targets
  assert.ok(new Set(sched.days.slice(0, 30).map(d => d[4])).size >= 25);
});
