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
const IDS = ['quote', 'earth-moon', 'segment', 'swing', 'miss', 'ray', 'flat', 'test-points', 'off-ray', 'between', 'any-x', 'definition', 'symbol', 'ba', 'two-beams', 'extend', 'angle', 'parts', 'names', 'short-names', 'urn-line', 'urn', 'straight', 'opposite', 'crossing', 'crossing-rays', 'cat', 'linear', 'ear', 'vertical', 'vertical-two', 'your-turn', 'resolve', 'takeaway', 'teaser'];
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
  page.on('pageerror', (e) => errors.push(e && e.message ? e.message : String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(pathToFileURL(join(dir, 'guide.html')).href);
  return { ctx, page, errors };
}

test('guide: the six section headings appear in order, with no page errors', async () => {
  const { ctx, page, errors } = await open();
  assert.deepEqual(await page.$$eval('main h2', (els) => els.map((e) => e.textContent.trim())), HEADINGS);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('guide: every beat appears once in the script table, in order, with its direction, narration and screen', async () => {
  const { ctx, page } = await open();
  const rows = await page.$$eval('#script tbody tr', (els) => els.map((e) => ({ id: e.dataset.beat, say: e.children[3].textContent.replace(/\s+/g, ' ').trim(), dir: e.children[2].textContent.replace(/\s+/g, ' ').trim(), screen: e.children[1].textContent.replace(/\s+/g, ' ').trim() })));
  assert.deepEqual(rows.map((r) => r.id), IDS);
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  for (const r of rows) assert.ok(r.screen.length > 10, `${r.id} says what is on screen`);
  assert.ok(rows.every((r) => (r.id === 'quote' || r.say.length > 5) && r.dir.length > 3));
  await ctx.close();
});

test('guide: every beat with a question carries an answer', async () => {
  const { ctx, page } = await open();
  const missing = await page.evaluate(() => window.LESSON.beats.filter((b) => b.guide.ask && !b.guide.answer && b.id !== 'quote').map((b) => b.id));
  assert.deepEqual(missing, []);
  const asked = await page.$$eval('#script tbody tr', (els) => els.filter((e) => e.children[4].textContent.trim()).length);
  assert.ok(asked >= 13, `questions in the script: ${asked}`);
  await ctx.close();
});

test('guide: the summary names the concepts and examples of this lesson, and never the book', async () => {
  const { ctx, page } = await open();
  const text = await page.$eval('main', (m) => m.textContent.replace(/\s+/g, ' '));
  for (const s of ['Voyager 1', 'Hipparchus', 'Apollo 11', 'opposite rays', 'linear pair', 'Vertical angles', 'straight angle', 'm∠', '4 × 3 ÷ 2 = 6']) assert.ok(text.includes(s), `lacks ${s}`);
  assert.doesNotMatch(text, /\x6aacobs|\x68arold|\x73eeing, doing|exercise \d/i, 'never names the book or its exercises');
  assert.equal(await page.$$eval('#concepts li', (e) => e.length), 7);
  assert.match(text, /ten frogs/, 'the follow-up puzzle: ten frogs');
  assert.match(text, /five rows, each with four frogs/);
  assert.match(text, /∠TUB from its name alone \(a told example\)/);
  assert.doesNotMatch(text, /\(a teacher’s question\)/);
  assert.equal(await page.$$eval('#examples li', (e) => e.length), 5);
  await ctx.close();
});

test('guide: concept and example step numbers point at real steps and ascend', async () => {
  const { ctx, page } = await open();
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const lists = await page.$$eval('.steps', (els) => els.map((e) => e.textContent.replace(/Steps? /, '').split(',').map(Number)));
  assert.ok(lists.length >= 10);
  for (const l of lists) { assert.ok(l.every((x) => x >= 1 && x <= n), `${l}`); assert.deepEqual(l, [...l].sort((a, b) => a - b)); }
  await ctx.close();
});

test('guide: the teacher background is marked as beyond the lesson and not mixed into the script', async () => {
  const { ctx, page } = await open();
  assert.match(await page.$eval('#background', (e) => e.textContent), /beyond the lesson/i);
  assert.equal(await page.$$eval('#script #background', (e) => e.length), 0);
  assert.doesNotMatch(readFileSync(join(dir, 'guide.html'), 'utf8'), /(src|href)\s*=\s*["']https?:\/\//i);
  await ctx.close();
});

test('guide prints on light paper and has no horizontal scroll on a phone', async () => {
  const { ctx, page } = await open();
  await page.setViewportSize({ width: 720, height: 1056 });
  await page.emulateMedia({ media: 'print' });
  const bg = await page.evaluate(() => [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.body).color]);
  const isLight = (c) => c === 'rgba(0, 0, 0, 0)' || c === 'rgb(255, 255, 255)';
  assert.ok(isLight(bg[0]) && isLight(bg[1]), `backgrounds ${bg}`);
  assert.equal(bg[2], 'rgb(0, 0, 0)');
  await page.emulateMedia({ media: 'screen' });
  await page.setViewportSize({ width: 360, height: 740 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await ctx.close();
});
