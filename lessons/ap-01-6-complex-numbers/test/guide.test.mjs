// The teacher's guide (guide.html) and the lesson summary's data (src/summary.js), built into the lesson folder.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
import { chromium } from '../../shared/test/helpers.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..');
const HEADINGS = ['Overview', 'Concepts covered', 'Examples covered', 'Where students go wrong', 'Step-by-step script', 'Background for the teacher'];
const BEATS = 30;
let browser;
before(async () => {
  execFileSync('node', [join(dir, '../shared/build.mjs'), dir], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); });

async function open(vp = { width: 1280, height: 630 }) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(pathToFileURL(join(dir, 'guide.html')).href);
  return { ctx, page, errors };
}

test('guide: the six sections appear in order, with no page errors', async () => {
  const { ctx, page, errors } = await open();
  assert.deepEqual(await page.$$eval('main h2', (els) => els.map((e) => e.textContent.trim())), HEADINGS);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('guide: every beat has learn, teach, ask and answer, and appears once in the script, in order, with a screen line', async () => {
  const { ctx, page } = await open();
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  for (const b of beats) for (const k of b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer']) assert.ok(b.g && b.g[k] && b.g[k].length > 3, `${b.id} lacks ${k}`);
  const rows = await page.$$eval('#script tbody tr', (els) => els.map((e) => ({ id: e.dataset.beat, screen: e.children[1].textContent.trim(), dir: e.children[2].textContent.trim() })));
  assert.deepEqual(rows.map((r) => r.id), beats.map((b) => b.id));
  assert.equal(rows.length, BEATS);
  assert.ok(rows.every((r) => r.screen.length > 10 && r.dir.length > 3), rows.filter((r) => !(r.screen.length > 10 && r.dir.length > 3)).map((r) => r.id).join(', '));
  await ctx.close();
});

test('guide: names the lesson\'s own numbers and examples; no exercise or page numbers', async () => {
  const { ctx, page } = await open();
  const text = await page.$eval('main', (m) => m.textContent.replace(/\s+/g, ' '));
  for (const s of ['x² − 6x + 13 = 0', '√−16', '36 − 52', '(x − 3)² + 4', 'never reached', '3 ± 2i', '(6 ± 4i)/2', 'i² = −1',
    'a + bi', '4 − 7i', '−7i', '5i', '−9', 'x² + 25 = 0', '(5i)² = 25i² = −25', '(2 + 6i) + (5 − 3i)', '7 + 3i',
    '(2 + 6i) − (5 − 3i)', '−3 + 9i', '(2 + 6i)(5 − 3i)', '10 − 6i + 30i − 18i²', '28 + 24i', '−8 + 24i', 'i³⁰', '(i⁴)⁷ · i²',
    '(3 + 4i)(3 − 4i)', '9 + 16 = 25', 'a² + b²', '(4 + 3i)/(1 + 2i)', '1 − 2i', '(10 − 5i)/5', '2 − i', '√−4 · √−9', '2i · 3i = 6i² = −6',
    '√36 = 6', 'a, b ≥ 0', '(√8 − √−2)(1 + √−9)', '5√2 + 5i√2', 'x² + 4x + 13 = 0', '−2 + 3i', '−2 − 3i', '(7 + i)/(1 − i)',
    '3 + 4i', '7 − i', '6 − 8i', 'conjugate', 'FOIL', 'Euler']) assert.ok(text.includes(s), `names ${s}`);
  assert.doesNotMatch(text, /exercise \d|page \d/i);
  await ctx.close();
});

test('guide: step numbers point at real steps and ascend; no external links; no horizontal scroll on a phone', async () => {
  const { ctx, page } = await open();
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const lists = await page.$$eval('.steps', (els) => els.map((e) => e.textContent.replace(/Steps? /, '').split(',').map(Number)));
  assert.ok(lists.length >= 6);
  for (const l of lists) { assert.deepEqual(l, [...l].sort((a, b) => a - b)); assert.ok(l.every((x) => x >= 1 && x <= n)); }
  assert.doesNotMatch(readFileSync(join(dir, 'guide.html'), 'utf8'), /(src|href)\s*=\s*["']https?:\/\//i);
  await ctx.close();
  const p = await open({ width: 360, height: 740 });
  assert.ok(await p.page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await p.ctx.close();
});

test('summary: QSummary.validate finds no problem with the lesson summary', async () => {
  const w = { window: {} }; w.window.window = w.window;
  vm.runInNewContext(readFileSync(join(dir, '../shared/src/summary.js'), 'utf8'), w);
  vm.runInNewContext(readFileSync(join(dir, 'src/summary.js'), 'utf8'), w);
  const { ctx, page } = await open();
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id })));
  await ctx.close();
  assert.equal(ids.length, BEATS);
  assert.equal(w.window.QSummary.validate(w.window.LESSON_SUMMARY, ids).join(" | "), "");
});

