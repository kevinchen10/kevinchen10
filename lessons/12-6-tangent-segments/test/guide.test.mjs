import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const { chromium } = createRequire(import.meta.url)('playwright');

const dir = join(dirname(fileURLToPath(import.meta.url)), '..');
const HEADINGS = ['Overview', 'Concepts covered', 'Examples covered', 'Where students go wrong', 'Step-by-step script', 'Background for the teacher'];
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

test('guide: every beat appears once in the script table, in order, with a screen line', async () => {
  const { ctx, page } = await open();
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const rows = await page.$$eval('#script tbody tr', (els) => els.map((e) => ({ id: e.dataset.beat, screen: e.children[1].textContent.trim(), dir: e.children[2].textContent.trim() })));
  assert.deepEqual(rows.map((r) => r.id), beats);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  assert.equal(rows.length, 38);
  assert.ok(rows.every((r) => r.screen.length > 10 && r.dir.length > 3));
  await ctx.close();
});

test('guide: names the lesson\'s own numbers and never the book', async () => {
  const { ctx, page } = await open();
  const text = await page.$eval('main', (m) => m.textContent.replace(/\s+/g, ' '));
  for (const s of ['tangent segment', 'external point', 'Tangent Segments Theorem', 'Tangent Radius Theorem', 'HL', 'Semicircle Corollary', 'Converse of the Tangent Radius Theorem', 'eclipse', '8.03', '2.21', '3.92', '0.700', '8 + 8', '16']) assert.ok(text.includes(s), `names ${s}`);
  assert.doesNotMatch(text, new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'));
  assert.doesNotMatch(text.replace(/Source: [^)]*\)/, ''), /\bbook\b|textbook/i, 'the guide never mentions the book (the quote’s own source line aside)');
  assert.equal(await page.$$eval('#concepts li', (e) => e.length), 6);
  await ctx.close();
});

test('guide: the background gives the eclipse length as about seven minutes at most', async () => {
  const { ctx, page } = await open();
  const text = await page.$eval('main', (m) => m.textContent.replace(/\s+/g, ' '));
  assert.match(text, /about seven minutes at the most/);
  assert.doesNotMatch(text, /seven and a half/);
  await ctx.close();
});

test('guide: step numbers point at real steps and ascend; no external links', async () => {
  const { ctx, page } = await open();
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const lists = await page.$$eval('.steps', (els) => els.map((e) => e.textContent.replace(/Steps? /, '').split(',').map(Number)));
  assert.ok(lists.length >= 8);
  for (const l of lists) { assert.deepEqual(l, [...l].sort((a, b) => a - b)); assert.ok(l.every((x) => x >= 1 && x <= n)); }
  assert.doesNotMatch(readFileSync(join(dir, 'guide.html'), 'utf8'), /(src|href)\s*=\s*["']https?:\/\//i);
  await ctx.close();
});

test('guide on a phone has no horizontal scroll', async () => {
  const { ctx, page } = await open({ width: 360, height: 740 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await ctx.close();
});
