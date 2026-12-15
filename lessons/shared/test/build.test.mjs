import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, existsSync, mkdtempSync, mkdirSync, writeFileSync, cpSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { root, buildFixture } from './helpers.mjs';

test('build writes a self-contained index.html from a lesson folder', () => {
  buildFixture();
  const out = join(root, 'test/fixture/index.html');
  assert.ok(existsSync(out), 'index.html exists');
  const html = readFileSync(out, 'utf8');
  assert.match(html, /<title>Fixture Lesson<\/title>/);
  const faces = html.match(/@font-face\{[^}]*\}/g) || [];
  assert.ok(faces.length >= 7, `has inlined font faces (${faces.length})`);
  for (const f of faces) assert.match(f, /url\(data:font\/woff2;base64,/, 'font is a woff2 data uri');
  for (const f of faces) assert.doesNotMatch(f, /\.woff\)|\.ttf\)/, 'no external font files');
  assert.ok(faces.some((f) => /Newsreader/.test(f)), 'Newsreader is inlined');
  assert.doesNotMatch(html, /(src|href)\s*=\s*["']https?:\/\//i, 'no external src/href');
  assert.doesNotMatch(html, /url\(\s*["']?https?:/i, 'no external url()');
  assert.ok(html.includes('katex'), 'katex inlined');
  assert.ok(html.includes('id="chooser"') && html.includes('id="guide-link"'));
});

test('scripts load in the documented order, the lesson between the player and main', () => {
  buildFixture();
  const html = readFileSync(join(root, 'test/fixture/index.html'), 'utf8');
  const order = [...html.matchAll(/<script>\/\* ([^ ]+) \*\//g)].map((m) => m[1].replace(/^.*\//, ''));
  assert.deepEqual(order, ['quotes.json', 'katex.min.js', 'geom.js', 'engine.js', 'glyphs.js', 'keys.js', 'widgets.js', 'options.js', 'connect.js', 'proof.js', 'logic.js', 'numberline.js', 'angles.js', 'ch4.js', 'ch5.js', 'ch7.js', 'ch8.js', 'ch9.js', 'ch10.js', 'ch12.js', 'ch13.js', 'ch14.js', 'ch17.js', 'quote.js', 'summary.js', 'player.js', 'lesson.js', 'main.js']);
});

test('a lesson with a guide config also gets a guide.html', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'lesson-'));
  cpSync(join(root, 'test/fixture/lesson.js'), join(dir, 'lesson.js'));
  writeFileSync(join(dir, 'lesson.config.json'), JSON.stringify({ title: 'T', quote: { text: 'q', who: 'w' }, scripts: ['lesson.js'], guide: { scripts: ['lesson.js'] } }));
  if (!existsSync(join(root, 'src/guide-page.html'))) return t.skip('guide page arrives in Task 3');
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  assert.ok(existsSync(join(dir, 'guide.html')));
});

test('a missing guide page stops the build before index.html is written', (t) => {
  if (existsSync(join(root, 'src/guide-page.html')) && existsSync(join(root, 'src/guide.css'))) return t.skip('guide files exist now');
  const dir = mkdtempSync(join(tmpdir(), 'lesson-'));
  cpSync(join(root, 'test/fixture/lesson.js'), join(dir, 'lesson.js'));
  writeFileSync(join(dir, 'lesson.config.json'), JSON.stringify({ title: 'T', quote: { text: 'q', who: 'w' }, scripts: ['lesson.js'], guide: { scripts: ['lesson.js'] } }));
  assert.throws(() => execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' }));
  assert.equal(existsSync(join(dir, 'index.html')), false, 'no half-built lesson is left behind');
});

// The Algebra 2 & Precalculus course's graph kit (src/ap-*.js) goes only into lessons that say "course": "ap".
test('a lesson with course "ap" inlines the AP scripts after ch17.js', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lesson-'));
  cpSync(join(root, 'test/fixture/lesson.js'), join(dir, 'lesson.js'));
  writeFileSync(join(dir, 'lesson.config.json'), JSON.stringify({ title: 'T', course: 'ap', quote: { text: 'q', who: 'w' }, scripts: ['lesson.js'], guide: null }));
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  const expr = readFileSync(join(root, 'src/ap-expr.js'), 'utf8');
  const ch17First = readFileSync(join(root, 'src/ch17.js'), 'utf8').split('\n')[0];
  assert.ok(html.includes(expr), 'the text of ap-expr.js is inlined');
  assert.ok(html.indexOf(expr) > html.indexOf(ch17First), 'after ch17.js');
  const order = [...html.matchAll(/<script>\/\* ([^ ]+) \*\//g)].map((m) => m[1].replace(/^.*\//, ''));
  const i = order.indexOf('ch17.js');
  assert.deepEqual(order.slice(i, i + 9), ['ch17.js', 'ap-expr.js', 'ap-plot.js', 'ap-plane.js', 'ap-line.js', 'ap-sym.js', 'ap-area.js', 'ap-answer.js', 'quote.js']);
});

test('a lesson with course "ap" gets the AP scripts in its guide too', (t) => {
  if (!existsSync(join(root, 'src/guide-page.html'))) return t.skip('no guide page');
  const dir = mkdtempSync(join(tmpdir(), 'lesson-'));
  cpSync(join(root, 'test/fixture/lesson.js'), join(dir, 'lesson.js'));
  writeFileSync(join(dir, 'lesson.config.json'), JSON.stringify({ title: 'T', course: 'ap', quote: { text: 'q', who: 'w' }, scripts: ['lesson.js'], guide: { scripts: ['lesson.js'] } }));
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  const g = readFileSync(join(dir, 'guide.html'), 'utf8');
  const order = [...g.matchAll(/<script>\/\* ([^ ]+) \*\//g)].map((m) => m[1].replace(/^.*\//, ''));
  const i = order.indexOf('ch17.js');
  assert.deepEqual(order.slice(i, i + 8), ['ch17.js', 'ap-expr.js', 'ap-plot.js', 'ap-plane.js', 'ap-line.js', 'ap-sym.js', 'ap-area.js', 'ap-answer.js']);
});

test('a Geometry lesson does not get the AP scripts', () => {
  const dir = join(mkdtempSync(join(tmpdir(), 'lesson-')), '17-3-slope'); // the quote is looked up by folder name
  cpSync(join(root, '..', '17-3-slope'), dir, { recursive: true });
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  const marker = readFileSync(join(root, 'src/ap-plane.js'), 'utf8').split('\n')[0];
  for (const f of ['index.html', 'guide.html']) {
    const html = readFileSync(join(dir, f), 'utf8');
    assert.ok(!html.includes(marker), `${f} has no ap-plane.js marker comment`);
    assert.ok(!/\/\* src\/ap-/.test(html), `${f} has no AP script`);
  }
});

test('an unknown course is refused', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lesson-'));
  cpSync(join(root, 'test/fixture/lesson.js'), join(dir, 'lesson.js'));
  writeFileSync(join(dir, 'lesson.config.json'), JSON.stringify({ title: 'T', course: 'calc', quote: { text: 'q', who: 'w' }, scripts: ['lesson.js'], guide: null }));
  assert.throws(() => execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' }));
  assert.equal(existsSync(join(dir, 'index.html')), false);
});

test('a lesson with course "ap" gets src/ap.css after style.css; a Geometry lesson does not', () => {
  const dir = mkdtempSync(join(tmpdir(), 'lesson-'));
  cpSync(join(root, 'test/fixture/lesson.js'), join(dir, 'lesson.js'));
  writeFileSync(join(dir, 'lesson.config.json'), JSON.stringify({ title: 'T', course: 'ap', quote: { text: 'q', who: 'w' }, scripts: ['lesson.js'], guide: null }));
  execFileSync('node', [join(root, 'build.mjs'), dir], { stdio: 'pipe' });
  const html = readFileSync(join(dir, 'index.html'), 'utf8');
  const css = readFileSync(join(root, 'src/ap.css'), 'utf8').trim();
  const style = readFileSync(join(root, 'src/style.css'), 'utf8').trim();
  assert.ok(html.includes(css), 'ap.css is inlined');
  assert.ok(html.indexOf(css) > html.indexOf(style), 'after style.css');
  assert.ok(html.indexOf(css) < html.indexOf('</style>', html.indexOf(style)), 'in the same build-time style block');
  buildFixture();
  assert.ok(!readFileSync(join(root, 'test/fixture/index.html'), 'utf8').includes(css), 'not in a lesson without the course');
});
