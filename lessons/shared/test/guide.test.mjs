import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { chromium, root, pageUrl, VIEWPORTS } from './helpers.mjs';

const HEADINGS = ['Overview', 'Concepts covered', 'Examples covered', 'Where students go wrong', 'Step-by-step script', 'Background for the teacher'];
let browser;
before(async () => {
  execFileSync('node', [join(root, 'build.mjs'), join(root, 'test/fixture-guide')], { stdio: 'pipe' });
  browser = await chromium.launch();
});
after(async () => { await browser?.close(); });

async function open(vp = VIEWPORTS.laptop150) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height } });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(pageUrl('test/fixture-guide/guide.html'));
  return { ctx, page, errors };
}

test('the six section headings appear in order', async () => {
  const { ctx, page, errors } = await open();
  const h = await page.$$eval('main h2', (els) => els.map((e) => e.textContent.trim()));
  assert.deepEqual(h, HEADINGS);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('every beat id appears once in the script table, in order, with all six columns', async () => {
  const { ctx, page } = await open();
  const heads = await page.$$eval('#script thead th', (els) => els.map((e) => e.textContent.trim()));
  assert.deepEqual(heads, ['Step', 'On screen', 'Direction', 'Say', 'Ask', 'Answer']);
  const rows = await page.$$eval('#script tbody tr', (els) => els.map((e) => ({ id: e.dataset.beat, cells: [...e.children].map((c) => c.textContent.trim()) })));
  assert.deepEqual(rows.map((r) => r.id), ['one', 'two', 'three', 'path', 'angle', 'after']);
  assert.equal(rows[0].cells[0], '1');
  assert.equal(rows[0].cells[1], 'A teal line draws on.');
  assert.equal(rows[0].cells[2], 'teach one');
  assert.equal(rows[0].cells[3], 'learn one');
  await ctx.close();
});

test('text is escaped and $tex$ is typeset', async () => {
  const { ctx, page } = await open();
  assert.equal(await page.$$eval('#mistakes b b', (e) => e.length), 0, 'markup in content is shown as text, not run');
  assert.ok(await page.$$eval('#guide .katex', (e) => e.length) >= 1, 'math rendered');
  await ctx.close();
});

test('concepts name the steps by number, taken from the beat order', async () => {
  const { ctx, page } = await open();
  const t = await page.$$eval('#concepts li', (els) => els.map((e) => e.textContent));
  assert.match(t[0], /Step 1(?!\d)/);
  assert.match(t[1], /Steps 2, 4(?!\d)/, 'step numbers are listed in ascending order');
  await ctx.close();
});

test('a summary that names a beat that does not exist is shown as an error, not hidden', async () => {
  const { ctx, page } = await open();
  const msg = await page.evaluate(() => {
    const d = document.createElement('div');
    try { window.GUIDE.render(d, window.LESSON, { concepts: [{ name: 'x', beats: ['nope'], how: 'y' }] }); return ''; } catch (e) { return e.message; }
  });
  assert.match(msg, /nope/);
  await ctx.close();
});

test('guide prints on light paper', async () => {
  const { ctx, page } = await open();
  await page.setViewportSize({ width: 720, height: 1056 });
  await page.emulateMedia({ media: 'print' });
  const bg = await page.evaluate(() => [getComputedStyle(document.documentElement).backgroundColor, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.body).color]);
  const isLight = (c) => c === 'rgba(0, 0, 0, 0)' || c === 'rgb(255, 255, 255)';
  assert.ok(isLight(bg[0]) && isLight(bg[1]), `backgrounds ${bg}`);
  assert.equal(bg[2], 'rgb(0, 0, 0)', 'black text');
  const wide = await page.evaluate(() => {
    const w = document.documentElement.clientWidth;
    return [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > w + 1 && getComputedStyle(e).display !== 'none').map((e) => e.tagName + '.' + e.className);
  });
  assert.deepEqual(wide, []);
  const pdf = await page.pdf({ format: 'Letter', printBackground: false });
  assert.ok(pdf.length > 1000);
  const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
  assert.ok(pages >= 1 && pages <= 3, `pages: ${pages}`);
  await ctx.close();
});

test('guide on a phone has no horizontal scroll', async () => {
  const { ctx, page } = await open(VIEWPORTS.phone360);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  await ctx.close();
});

test('italics apply outside math only, and stars inside $...$ reach KaTeX untouched', async () => {
  const { ctx, page } = await open();
  const r = await page.$$eval('#concepts li', (els) => ({ it: els[1].querySelectorAll('i').length, ital: els[1].querySelector('i').textContent, math: els[2].querySelector('.katex-mathml annotation').textContent }));
  assert.equal(r.ital, 'italic');
  assert.equal(r.math, 'a*b*c');
  await ctx.close();
});

test('on a phone each script block labels its step number', async () => {
  const { ctx, page } = await open(VIEWPORTS.phone360);
  assert.equal(await page.$eval('#script tbody tr td.n', (e) => getComputedStyle(e, '::before').content), '"Step"');
  await ctx.close();
});
