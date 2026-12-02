// Checks on the real lesson (index.html) and its content.
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, root, VIEWPORTS, openPage } from './helpers.mjs';

let browser;
before(async () => { execFileSync('node', [join(root, 'build.mjs')]); browser = await chromium.launch(); });
after(async () => { await browser.close(); });
const src = readFileSync(join(root, 'src/lesson.js'), 'utf8') + readFileSync(join(root, 'src/lesson2.js'), 'utf8');
const beatIndex = (page, id) => page.evaluate((x) => window.LESSON.findIndex((b) => b.id === x), id);
async function goBeat(page, id, mode) {
  await page.waitForFunction(() => window.player && document.body.dataset.mode);
  const i = await beatIndex(page, id);
  await page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
  await page.waitForFunction(([k, m]) => +document.body.dataset.beat === k && document.body.dataset.mode === m, [i, mode], { timeout: 10000 });
  return i;
}

test('explore progress survives a resize', async () => {
  const { ctx, page } = await openPage(browser, 'index.html', VIEWPORTS.laptop150);
  await goBeat(page, 'survey', 'exploring');
  await page.focus('[aria-label="Drag the corner of the paved path"]');
  await page.keyboard.press('Shift+ArrowUp');
  await page.keyboard.press('Shift+ArrowUp');
  assert.equal(await page.evaluate(() => window.player.gate.spec.progress()), 2);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(700);
  await page.waitForFunction(() => document.body.dataset.mode === 'exploring');
  assert.equal(await page.evaluate(() => window.player.gate.spec.progress()), 2);
  await ctx.close();
});

test('the Heron question offers a hint', async () => {
  const { ctx, page } = await openPage(browser, 'index.html', VIEWPORTS.laptop150);
  await goBeat(page, 'heron', 'asking');
  await page.click('[aria-label="Show a hint"]');
  const cap = await page.evaluate(() => document.getElementById('caption').textContent);
  assert.match(cap, /reflect/i);
  await ctx.close();
});

test('step 16 shows the learner’s own pick against the truth', async () => {
  const { ctx, page } = await openPage(browser, 'index.html', VIEWPORTS.laptop150);
  await goBeat(page, 'check-4', 'done');
  const txt = await page.evaluate(() => [...document.querySelectorAll('#labels .lbl')].map((e) => e.textContent).join(' | '));
  assert.match(txt, /you:\s②/); // KaTeX writes the space as a non-breaking space
  assert.match(txt, /truth:\s④/);
  await ctx.close();
});

test('step 17 shows why ② passed: a tilted isosceles triangle on the grid', () => {
  assert.match(src, /beat\('tilt'/);
});

test('content: no broken promises or overstated claims', () => {
  assert.doesNotMatch(src, /You’ll see why it holds in a moment/);
  assert.doesNotMatch(src, /Every street route from A to B is 7 blocks/);
  assert.doesNotMatch(src, /Euclid proved this about 2,300 years ago/);
  assert.doesNotMatch(src, /Euclid proved it from other assumptions/);
});

test('tree of whys carries every verified edge', () => {
  for (const e of ["['I16', '1']", "['I18', 'P1']", "['1', 'P1']", "['1', 'P2']"]) assert.ok(src.includes(e), `edge ${e}`);
});
