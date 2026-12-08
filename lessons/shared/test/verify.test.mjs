// verify.mjs on fixture lessons: a failing test is printed with its message and the exit code is 1; a pass prints only the
// stage lines; check problems repeated on several beats are printed once; layout warnings are listed but are not failures.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { root } from './helpers.mjs';

const fx = (n) => join(root, 'test', 'fixtures', n);
const verify = (dir, args = [], env = {}) => {
  const r = spawnSync('node', [join(root, 'verify.mjs'), dir, ...args], { encoding: 'utf8', env: { ...process.env, ...env }, timeout: 600000 });
  return { code: r.status, out: r.stdout + r.stderr, lines: (r.stdout + r.stderr).trimEnd().split('\n') };
};

test('a failing test: printed with its first assertion message, exit code 1, full logs written', () => {
  const r = verify(fx('verify-lesson'), ['--skip=check'], { VERIFY_FIXTURE_FAIL: '1' });
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /^tests\s+FAIL\s+\S+\s+1 of 2 failed$/m);
  assert.match(r.out, /the fixture fails on demand \[fixture\.test\.mjs:5\]: the fixture was told to fail/);
  assert.ok(!r.out.includes('the fixture adds'), 'a passing test is never printed');
  assert.match(r.out, /^check\s+skipped$/m);
  assert.equal(r.lines[r.lines.length - 1], 'verify: FAIL');
  for (const f of ['build.log', 'lint.log', 'tests.log', 'tests.tap', 'summary.log']) assert.ok(existsSync(join(fx('verify-lesson'), 'shots', 'verify', f)), f);
  assert.match(readFileSync(join(fx('verify-lesson'), 'shots', 'verify', 'tests.log'), 'utf8'), /the fixture adds/);
});

test('everything passing: only the stage lines and "verify: ok", exit code 0', () => {
  const r = verify(fx('verify-lesson'), ['--skip=check']);
  assert.equal(r.code, 0, r.out);
  assert.ok(r.lines.length <= 8, r.out);
  assert.match(r.out, /^build\s+ok/m);
  assert.match(r.out, /^lint\s+ok/m);
  assert.match(r.out, /^tests\s+ok\s+\S+\s+2 passed$/m);
  assert.equal(r.lines[r.lines.length - 1], 'verify: ok');
});

test('lint errors fail verify; lint warnings are listed without failing it', () => {
  const r = verify(fx('lint-bad'), ['--skip=tests,check', '--brief', join(fx('lint-bad'), 'brief.txt')]);
  // lint-bad has no lesson.config.json, so the build fails too: both are failures, and the lint warnings are still listed
  assert.equal(r.code, 1);
  assert.match(r.out, /^lint\s+FAIL\s+\S+\s+2 errors, \d+ warnings$/m);
  assert.match(r.out, /lint errors:\n {2}banned text \(ERROR, 2\):/);
  assert.match(r.out, /lint warnings \(\d+; judge each/);
  assert.match(r.out, /vague direction \(warning, 2\):\n {4}guess: "Tap your answer\."/);
});

test('check: the same problem on two beats is printed once, with both beats', () => {
  const r = verify(fx('verify-check-fail'), ['--skip=tests,lint', '--vp=laptop125']);
  assert.equal(r.code, 1, r.out);
  assert.match(r.out, /^check\s+FAIL/m);
  const lines = r.lines.filter((l) => /subtitle is \d+ lines/.test(l));
  assert.ok(lines.length >= 1 && lines.length <= 2, r.out); // one line per distinct message (the line count may differ by beat)
  assert.ok(lines.some((l) => /\(beats 01-first, 02-second\) \[/.test(l)), r.out);
});

test('check: layout warnings name the beat, the viewport and the labels, and do not fail verify', () => {
  const r = verify(fx('verify-lesson'), ['--skip=tests,lint', '--vp=laptop125']);
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /^check\s+ok\s+\S+\s+4 walks, \d+ layout warnings$/m);
  assert.match(r.out, /labels "AAAA" and "BBBB" overlap \(up to \d+%\): 01-one laptop125/);
  assert.match(r.out, /label "EDGE" partly outside the screen \(right\): 01-one laptop125/);
  assert.ok(!/02-two/.test(r.out), 'the clean beat has no warning');
  const raw = readFileSync(join(fx('verify-lesson'), 'shots', 'verify', 'check.log'), 'utf8');
  assert.match(raw, /^layout warning: 01-one laptop125: labels "AAAA" and "BBBB" overlap \(\d+% of the smaller\)$/m);
});
