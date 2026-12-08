// The verify fixture's own tests: one always passes; the other fails when VERIFY_FIXTURE_FAIL=1 (verify.test.mjs sets it).
import { test } from 'node:test';
import assert from 'node:assert/strict';
test('the fixture adds', () => { assert.equal(1 + 1, 2); });
test('the fixture fails on demand', () => { assert.equal(process.env.VERIFY_FIXTURE_FAIL === '1' ? 'broken' : 'fine', 'fine', 'the fixture was told to fail'); });
