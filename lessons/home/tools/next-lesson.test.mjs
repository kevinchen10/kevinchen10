// Tests for next-lesson.mjs:  node --test lessons/home/tools/next-lesson.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextLessons, nextAttrs } from './next-lesson.mjs';

const course = { chapters: [
  { n: 1, lessons: [{ dir: '01-1-a', title: 'A', status: 'ready' }, { dir: '01-2-b', title: 'B', status: 'coming' }] },
  { n: 2, lessons: [{ dir: '02-1-c', title: 'C & "D"', status: 'ready' }, { dir: '02-2-e', title: 'E', status: 'ready' }] },
] };

test('each ready lesson points to the next ready lesson, across chapters, skipping lessons not ready', () => {
  const m = nextLessons(course);
  assert.deepEqual(m.get('01-1-a'), { href: '../02-1-c/', title: 'C & "D"' });
  assert.deepEqual(m.get('02-1-c'), { href: '../02-2-e/', title: 'E' });
  assert.equal(m.has('02-2-e'), false, 'the last lesson has no next');
  assert.equal(m.has('01-2-b'), false, 'a lesson not ready is not built');
});

test('the attributes are escaped, and empty for the last lesson', () => {
  assert.equal(nextAttrs({ href: '../02-1-c/', title: 'C & "D" <x>' }), ' data-next-href="../02-1-c/" data-next-title="C &amp; &quot;D&quot; &lt;x&gt;"');
  assert.equal(nextAttrs(undefined), '');
});
