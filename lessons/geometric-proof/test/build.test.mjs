import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'index.html');

test('build writes a self-contained index.html', () => {
  execFileSync('node', [join(root, 'build.mjs')], { stdio: 'pipe' });
  assert.ok(existsSync(out), 'index.html exists');
  const html = readFileSync(out, 'utf8');
  assert.match(html, /<title>Geometric Proof and Axiomatic Reasoning<\/title>/);
  const faces = html.match(/@font-face\{[^}]*\}/g) || [];
  assert.ok(faces.length >= 5, 'has inlined font faces');
  for (const f of faces) assert.match(f, /url\(data:font\/woff2;base64,/, 'font is a woff2 data uri');
  for (const f of faces) assert.doesNotMatch(f, /\.woff\)|\.ttf\)/, 'no external font files');
  assert.doesNotMatch(html, /(src|href)\s*=\s*["']https?:\/\//i, 'no external src/href');
  assert.doesNotMatch(html, /url\(\s*["']?https?:/i, 'no external url()');
  assert.ok(html.includes('katex'), 'katex inlined');
});
