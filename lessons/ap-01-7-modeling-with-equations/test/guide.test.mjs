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
const BEATS = 29;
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
  assert.doesNotMatch(text, /I have to confess/);
  for (const s of ['3 hours', '6 hours', '2 hours', '4½ hours', '1/3 + 1/6 = 1/x', '186 dollars', '40 dollars a day', '20¢', '0.20x + 120 = 186', '330 miles',
    'I = Prt', '240 dollars', '50,000 dollars', '2,100 dollars', '30,000 dollars', '20,000 dollars', '20 dollars', '(x + 8)² = 10,000', '92 ft', '−108', 'h/36 = 5/4', '45 ft', '28.8',
    '600 gal', '4%', '10%', '24 + x = 0.10(600 + x)', '40 gal', '2000/s + 2000/(s + 100) = 9', '(s − 400)(9s + 500) = 0', '400 km/h',
    '1216', '(w − 32)(w + 38) = 0', '38 ft', '32', 'x = ab/(a + b)', '13⅓', '7.5', 'George E. P. Box', 'at least 600']) assert.ok(text.includes(s), `names ${s}`);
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

