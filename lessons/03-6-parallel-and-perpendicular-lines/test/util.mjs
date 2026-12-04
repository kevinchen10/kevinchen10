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
const tmp = join(mkdtempSync(join(tmpdir(), 'parallel-')), '03-6-parallel-and-perpendicular-lines'); // the quote is looked up by folder name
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
export const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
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
const narrow = (page) => page.viewportSize().width < 700;
const clickSel = (sel) => (page) => page.click(sel);
const dealCards = (bins) => async (page) => {
  const cards = ['c1', 'c2', 'c3', 'c4'];
  for (let i = 0; i < cards.length; i++) {
    const a = await page.locator(`[data-card="${cards[i]}"]`).first().boundingBox(), t = await page.locator(`[data-bin="${bins[i]}"]`).first().boundingBox();
    await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await page.mouse.down();
    await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 8 }); await page.mouse.up();
    await page.waitForTimeout(600);
  }
};
// the three cubes: in a row on a laptop, stacked on a phone (first on top)
const cubeAt = (i) => (page) => tapWorld(page, narrow(page) ? [0, 6.6 - 6.6 * i] : [-7 + 7 * i, 0]);
export const ACT = {
  which: { right: cubeAt(2), wrong: cubeAt(1), other: cubeAt(0) },
  build: { right: clickSel('[data-opt="yes"]'), wrong: clickSel('[data-opt="no"]') },
  'four-right': { right: clickSel('[data-opt="n4"]'), wrong: clickSel('[data-opt="n1"]'), other: clickSel('[data-opt="n2"]') },
  'parallel-count': { right: clickSel('[data-opt="n3"]'), wrong: clickSel('[data-opt="n1"]'), other: clickSel('[data-opt="n2"]') },
  'plane-cards': { right: dealCards(['true', 'false', 'true', 'false']), wrong: dealCards(['true', 'true', 'true', 'true']) },
  'your-turn': { right: clickSel('[data-opt="n4"]'), wrong: clickSel('[data-opt="n0"]'), other: clickSel('[data-opt="n2"]') },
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

// every caption shown between the tap and the end of the reveal, with its line count (a beat may speak twice after a guess)
export async function revealWithCaptions(page, id, kind = 'right', extra = 800) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT[id][kind](page);
  await page.waitForTimeout(200);
  await page.evaluate(() => document.getElementById('next').click());
  const seen = [];
  const t0 = Date.now();
  for (;;) {
    const s = await page.evaluate(() => {
      const c = document.querySelector('#caption .cap');
      const lh = parseFloat(getComputedStyle(document.getElementById('caption')).lineHeight);
      return { text: c ? c.textContent.trim() : '', lines: c ? Math.round(c.getBoundingClientRect().height / lh) : 0, mode: document.body.dataset.mode };
    });
    if (s.text && !seen.some((x) => x.text === s.text)) seen.push({ text: s.text, lines: s.lines });
    else if (s.text) { const k = seen.find((x) => x.text === s.text); k.lines = Math.max(k.lines, s.lines); }
    if (s.mode === 'done') break;
    if (Date.now() - t0 > 90000) throw new Error(`${id} never finished`);
    await page.waitForTimeout(120);
  }
  await page.waitForTimeout(extra);
  return seen;
}
// stage objects by style, read from the scene
const COL = { PERI: '#8c93f5', GOLD: '#f0ac5f', PINK: '#ee8fc6', BLUE: '#58c4dd', YELLOW: '#ffff00', GREEN: '#83c167', RED: '#fc6255' };
export const mobsWhere = (page, fn) => page.evaluate(([src, c]) => window.scene.mobs.filter((m) => new Function('m', 'c', `return (${src})(m, c)`)(m, c)).length, [fn.toString(), COL]);
