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
const BEATS = 32;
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
  for (const s of ['(2, 3)', '(6, 6)', '3 ft', '6 ft', '1.5 ft', 'y = ¾t + 1.5', 'A(−2, 4)', 'B(4, 1)', '−1/2', 'y − y₁ = m(x − x₁)',
    '(2, −3)', '(−1, 1)', '(2, 7)', 'y = 2x + 3', 'y = −2x + 5', '4y + 3x = 8', 'y = −¾x + 2', '(4, −1)', 'x = 4', 'y = −1',
    '2x − 5y − 10 = 0', '(5, 0)', '(0, −2)', 'y = ⅓x + b', '4x − 2y = 5', 'y = 2x + 7', '−3/2', 'P(2, 1)', 'R(8, 3)', 'Q(6, 9)',
    '3x − 2y = 8', 'y = −⅔x + 3', '2x + 3y = 9', 'y = ⅔x − 1', 'Point-slope form', 'Slope-intercept form', 'General equation of a line',
    'Parallel lines', 'Perpendicular lines', 'Vertical and horizontal lines', 'Pythagorean', 'grade', 'x/5 + y/(−2) = 1', 'Euclid']) assert.ok(text.includes(s), `names ${s}`);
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
  assert.equal(w.window.QSummary.validate(w.window.LESSON_SUMMARY, ids).join(' | '), '');
  assert.equal(w.window.LESSON_SUMMARY.guesses.length, 10);
});
