// taught.mjs on a tiny course: course order, roots, first appearances only, and the chapter line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { mkdtempSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { root } from './helpers.mjs';
import { resultsOf, termsOf, symbolsOf, taught } from '../taught.mjs';

const course = join(root, 'test', 'fixtures', 'taught-course');
const extra = join(root, 'test', 'fixtures', 'taught-extra');
const run = (...args) => execFileSync('node', [join(root, 'taught.mjs'), ...args], { encoding: 'utf8' }).trimEnd().split('\n');

test('earlier lessons in course order, other roots merged, a duplicate folder read from the first root', () => {
  const out = run(join(course, '02-1-triangles'), '--roots', extra);
  const heads = out.filter((l) => /^(intro|\d+\.\d+) /.test(l));
  assert.deepEqual(heads, ['intro The Intro', '1.1 First Steps', '1.2 Angles', '1.3 Sibling Lesson']);
  assert.ok(!out.join('\n').includes('shadow term'), 'the copy of 01-1 in the second root is ignored');
  assert.ok(!out.join('\n').includes('Triangles'), 'the lesson itself is not listed');
  assert.equal(out[out.length - 1], 'Also in this chapter so far: none');
});

test('terms, results and symbols are listed only where they first appear; the takeaway is the takeaway beat', () => {
  const out = run(join(course, '02-1-triangles'), `--roots=${extra}`);
  const block = (tag) => { const i = out.findIndex((l) => l.startsWith(tag + ' ')); const j = out.findIndex((l, k) => k > i && !l.startsWith('  ')); return out.slice(i + 1, j); };
  assert.deepEqual(block('intro'), ['  terms: point, segment', '  takeaway: Keep this: a point has no size.']);
  assert.deepEqual(block('1.1'), ['  terms: ray', '  results: Ruler Postulate', '  symbols: \\overrightarrow', '  takeaway: Keep this: rays start at a point.']);
  assert.deepEqual(block('1.2'), ['  terms: angle', '  results: Protractor Postulate', '  symbols: \\angle \\measuredangle \\circ', '  takeaway: Keep this: an angle is two rays from one point.']);
  assert.deepEqual(block('1.3'), ['  terms: congruent', '  results: reflexive property', '  symbols: \\cong', '  takeaway: Keep this: congruent means equal measure.']);
});

test('chapter-mates: earlier ones and the ones built after this lesson', () => {
  const out = run(join(course, '01-2-angles'), '--roots', extra);
  assert.equal(out[out.length - 1], 'Also in this chapter so far: 1.1 First Steps; 1.3 Sibling Lesson (comes after this one)');
  assert.ok(!out.some((l) => l.startsWith('1.3 ')), 'a later lesson is not in the taught list');
});

test('the readers pick names, terms and symbols out of caption text', () => {
  assert.deepEqual(resultsOf('So by the Betweenness of Points Theorem and the Ruler Postulate, AB = 3. Reason: Definition of midpoint.'),
    ['Betweenness of Points Theorem', 'Ruler Postulate', 'definition of midpoint']);
  assert.deepEqual(resultsOf('That is the *subtraction property*. The Addition Property of Equality too.'), ['Addition Property of Equality', 'subtraction property']);
  assert.deepEqual(termsOf('A *ray* is *not* a $a*b*$ *line segment*.'), ['ray', 'line segment']);
  assert.deepEqual(symbolsOf('\\angle A \\cong \\angle B, \\textcolor{red}{x} \\neq y', 'AB ∥ CD'), ['\\angle', '\\cong', '\\angle', '\\ne', '\\parallel']);
});

// micro- course: its own sequence, never mixed with Geometry
const mixed = (names) => {
  const dir = mkdtempSync(join(tmpdir(), 'taught-micro-'));
  for (const n of names) cpSync(join(course, '01-1-first-steps'), join(dir, n), { recursive: true });
  return dir;
};
const heads = (lines) => lines.filter((l) => /^(intro|m?\d+\.\d+) /.test(l)).map((l) => l.split(' ')[0]);

test('a micro lesson lists only earlier micro lessons, in numeric order, never Geometry', () => {
  const dir = mixed(['01-1-first-steps', '00-intro', 'micro-03-10-late', 'micro-03-2-b', 'micro-03-1-a', 'micro-03-9-c', 'micro-03-4-target']);
  try {
    assert.deepEqual(heads(taught(join(dir, 'micro-03-4-target'), [dir])), ['m3.1', 'm3.2']);
    assert.deepEqual(heads(taught(join(dir, 'micro-03-10-late'), [dir])), ['m3.1', 'm3.2', 'm3.4', 'm3.9'], '10 sorts after 9');
    const out = taught(join(dir, 'micro-03-4-target'), [dir]);
    assert.match(out[0], /from 2 earlier lessons/);
    assert.match(out[out.length - 1], /^Also in this chapter so far: .*m3\.10.*\(comes after this one\)/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('a Geometry lesson is unchanged when micro folders exist', () => {
  const plain = mixed(['00-intro', '01-1-first-steps', '01-2-angles']);
  const withMicro = mixed(['00-intro', '01-1-first-steps', '01-2-angles', 'micro-03-1-a', 'micro-03-2-b']);
  try {
    assert.deepEqual(taught(join(withMicro, '01-2-angles'), [withMicro]), taught(join(plain, '01-2-angles'), [plain]));
  } finally { rmSync(plain, { recursive: true, force: true }); rmSync(withMicro, { recursive: true, force: true }); }
});

test('names matching neither pattern still throw', () => {
  const dir = mixed(['micro-03-1-a']);
  try {
    for (const bad of ['micro-3-1-a', 'micro-03-x-a', 'micro-03-1', 'macro-03-1-a', 'slope']) assert.throws(() => taught(join(dir, bad), [dir]), /not a lesson folder name/, bad);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});
