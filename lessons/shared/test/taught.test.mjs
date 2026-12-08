// taught.mjs on a tiny course: course order, roots, first appearances only, and the chapter line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { root } from './helpers.mjs';
import { resultsOf, termsOf, symbolsOf } from '../taught.mjs';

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
