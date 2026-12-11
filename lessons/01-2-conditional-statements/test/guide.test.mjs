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

test('guide: the six section headings appear in order, with no page errors', async () => {
  const { ctx, page, errors } = await open();
  assert.deepEqual(await page.$$eval('main h2', (els) => els.map((e) => e.textContent.trim())), HEADINGS);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('guide: every beat of the lesson appears once in the script table, with its direction and narration', async () => {
  const { ctx, page } = await open();
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, learn: b.guide.learn, teach: b.guide.teach })));
  assert.equal(beats.length, 36);
  const rows = await page.$$eval('#script tbody tr', (els) => els.map((e) => ({ id: e.dataset.beat, say: e.children[3].textContent.replace(/\s+/g, ' ').trim(), dir: e.children[2].textContent.replace(/\s+/g, ' ').trim(), screen: e.children[1].textContent.trim() })));
  assert.deepEqual(rows.map((r) => r.id), beats.map((b) => b.id));
  assert.equal(new Set(rows.map((r) => r.id)).size, rows.length);
  for (const r of rows) assert.ok(r.screen.length > 10, `${r.id} says what is on screen`);
  assert.ok(rows.every((r) => (r.id === 'quote' || r.say.length > 5) && r.dir.length > 3));
  assert.equal(rows[0].id, 'quote', 'step 1 is the quote');
  await ctx.close();
});

test('guide: the guess and explore steps carry a question and an answer', async () => {
  const { ctx, page } = await open();
  const missing = await page.evaluate(() => window.LESSON.beats.filter((b) => b.guide.ask && !b.guide.answer).map((b) => b.id));
  assert.deepEqual(missing, []);
  const asked = await page.$$eval('#script tbody tr', (els) => els.filter((e) => e.children[4].textContent.trim()).length);
  assert.ok(asked >= 12, `questions in the script: ${asked}`);
  await ctx.close();
});

test('guide: the summary names the concepts and examples, the quote, the background, and never the book', async () => {
  const { ctx, page } = await open();
  const text = await page.$eval('main', (m) => m.textContent.replace(/\s+/g, ' ').replace('Beyond the lesson', 'beyond the lesson'));
  for (const s of ['The car-rental promise', 'The airline ad about Mars', 'The Ozarks and the United States', 'Leap years, ghosts and koala bears', 'The Ozarks, with the "if" in the middle', 'Cold and snowing', 'Texas and the state income tax', 'vacuously', 'Venn', 'beyond the lesson']) assert.ok(text.includes(s), `names ${s}`);
  for (const s of ['hypothesis', 'conclusion', 'Euler diagram', 'three regions', 'promise']) assert.ok(text.includes(s), `names concept ${s}`);
  assert.ok(text.includes('Bertrand Russell'), 'the opening quote and its author are in the overview');
  assert.doesNotMatch(text, /\x6aacobs|\x68arold|\x73eeing, doing|exercise \d/i, 'never names the book or its exercises');
  assert.equal(await page.$$eval('#concepts li', (e) => e.length), 5);
  assert.equal(await page.$$eval('#examples li', (e) => e.length), 7);
  assert.equal(await page.$$eval('#mistakes li', (e) => e.length), 4);
  await ctx.close();
});

test('guide: concept and example step numbers point at real steps', async () => {
  const { ctx, page } = await open();
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const nums = await page.$$eval('#concepts li, #examples li', (els) => els.flatMap((e) => (e.textContent.match(/Steps? ([\d, ]+)/g) || []).flatMap((m) => m.replace(/Steps? /, '').split(',').map((x) => +x))));
  assert.ok(nums.length >= 12 && nums.every((x) => x >= 1 && x <= n), `${nums}`);
  await ctx.close();
});

test('guide: the cold-and-snowing example names exactly the your-turn step, and every steps list ascends', async () => {
  const { ctx, page } = await open();
  const yt = await page.evaluate(() => window.LESSON.beats.findIndex((b) => b.id === 'your-turn') + 1);
  const label = await page.$$eval('#examples li', (els) => els.find((e) => e.textContent.includes('Cold and snowing')).querySelector('.steps').textContent.trim());
  assert.equal(label, `Step ${yt}`);
  const lists = await page.$$eval('.steps', (els) => els.map((e) => e.textContent.replace(/Steps? /, '').split(',').map(Number)));
  for (const l of lists) assert.deepEqual(l, [...l].sort((a, b) => a - b));
  await ctx.close();
});

test('guide: the teacher background is marked as beyond the lesson and not mixed into the script', async () => {
  const { ctx, page } = await open();
  assert.match(await page.$eval('#background', (e) => e.textContent), /beyond the lesson/i);
  assert.equal(await page.$$eval('#script #background', (e) => e.length), 0);
  const src = readFileSync(join(dir, 'guide.html'), 'utf8');
  assert.doesNotMatch(src, /(src|href)\s*=\s*["']https?:\/\//i);
  await ctx.close();
});

test('guide prints on light paper', async () => {
  const { ctx, page } = await open();
  await page.setViewportSize({ width: 720, height: 1056 });
  await page.emulateMedia({ media: 'print' });
  const bg = await page.evaluate(() => [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.body).color]);
  const isLight = (c) => c === 'rgba(0, 0, 0, 0)' || c === 'rgb(255, 255, 255)';
  assert.ok(isLight(bg[0]) && isLight(bg[1]), `backgrounds ${bg}`);
  assert.equal(bg[2], 'rgb(0, 0, 0)');
  const wide = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    return [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 1 && getComputedStyle(e).display !== 'none').map((e) => e.tagName + '.' + e.className);
  });
  assert.deepEqual(wide, []);
  const pdf = await page.pdf({ format: 'Letter', printBackground: false });
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.ok(pages >= 1 && pages <= 6, `pages: ${pages}`); // 36 steps in the script table (the first-timer rewrite more than doubled them)
  await ctx.close();
});

test('guide on a phone has no horizontal scroll', async () => {
  const { ctx, page } = await open({ width: 360, height: 740 });
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await ctx.close();
});
