// Shared helpers for this lesson's browser tests (not a test file itself).
import { before, after } from 'node:test';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

export const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const buildScript = join(here, '..', 'shared', 'build.mjs');
// build the lesson in a temp folder (no teacher's guide: that is built and tested elsewhere)
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'segments-')), '02-5-line-segments'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [buildScript, tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

export const LAPTOP = { width: 1093, height: 530 };
export const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

export async function open(vp, q) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e && e.message ? e.message : String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
export const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i); // never return the promise: a guess beat waits
export const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 }).then(() => page.evaluate(() => document.body.dataset.mode));
export const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
export const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.replace(/\u2060/g, '').trim(), sel);
export const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
export const captionLines = (page) => page.evaluate(() => {
  const c = document.querySelector('#caption .cap'); if (!c) return 0;
  const lh = parseFloat(getComputedStyle(document.getElementById('caption')).lineHeight);
  return Math.round(c.getBoundingClientRect().height / lh);
});
export const directionLines = (page) => page.evaluate(() => {
  const c = document.querySelector('#direction .cap'); if (!c) return 0;
  const lh = parseFloat(getComputedStyle(document.getElementById('direction')).lineHeight);
  return Math.round(c.getBoundingClientRect().height / lh);
});
// everything a learner can read on the stage: words, aria labels aside
export const stageText = (page) => page.evaluate(() => document.getElementById('labels').innerText);

// world point -> screen pixels, and a real click there
export const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
export async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); }
// what a learner does on each guess beat: real clicks, taps and drags
const clickSel = (sel) => (page) => page.click(sel);
const dragCards = (pairs) => async (page) => {
  for (const [card, bin] of pairs) {
    const a = await page.locator(`[data-card="${card}"]`).first().boundingBox(), t = await page.locator(`[data-bin="${bin}"]`).first().boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
    await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(600);
  }
};
export const ACT = {
  symbols: { right: dragCards([['s1', 'line'], ['s2', 'seg'], ['s3', 'num']]), wrong: dragCards([['s1', 'seg'], ['s2', 'line'], ['s3', 'num']]) },
  amy: { right: (page) => tapWorld(page, [11, 0]), wrong: (page) => tapWorld(page, [4, 0]), other: (page) => tapWorld(page, [13, 0]) },
  bisectors: { right: clickSel('[data-opt="many"]'), wrong: clickSel('[data-opt="one"]') },
  midpoints: { right: clickSel('[data-opt="one"]'), wrong: clickSel('[data-opt="many"]'), other: clickSel('[data-opt="two"]') },
  ina: { right: clickSel('[data-opt="no"]'), wrong: clickSel('[data-opt="yes"]') },
  'proof-idea': { right: clickSel('[data-opt="btw"]'), wrong: clickSel('[data-opt="post"]'), other: clickSel('[data-opt="refl"]') },
  'your-turn': { right: (page) => tapWorld(page, [8, 0]), wrong: (page) => tapWorld(page, [22, 0]), other: (page) => tapWorld(page, [12, 0]), third: (page) => tapWorld(page, [16, 0]) },
};
// go to a guess beat, make the guess, press Continue and wait for the reveal to finish
export async function guessAndReveal(page, id, kind = 'right', extra = 1500) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT[id][kind](page);
  await page.waitForTimeout(200);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(extra);
}
