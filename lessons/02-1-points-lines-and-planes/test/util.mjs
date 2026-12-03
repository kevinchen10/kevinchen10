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
const tmp = join(mkdtempSync(join(tmpdir(), 'points-')), '02-1-points-lines-and-planes'); // the quote is looked up by folder name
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

// what a learner does on each guess beat: real clicks and real drags
const clickSel = (sel) => (page) => page.click(sel);
const tapWorld = (p) => async (page) => {
  const [x, y] = await page.evaluate((q) => window.scene.cam.toScreen(q), p);
  await page.mouse.click(x, y);
};
const center = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); const b = e.getBoundingClientRect(); return [b.x + b.width / 2, b.y + b.height / 2]; }, sel);
export async function dragCard(page, card, bin) {
  const a = await center(page, `[data-card="${card}"]`), t = await center(page, `[data-bin="${bin}"]`);
  await page.mouse.move(...a); await page.mouse.down();
  for (let s = 1; s <= 8; s++) await page.mouse.move(a[0] + (t[0] - a[0]) * s / 8, a[1] + (t[1] - a[1]) * s / 8);
  await page.mouse.up();
  await page.waitForTimeout(450);
}
const sort = (bins) => async (page) => { for (let k = 0; k < bins.length; k++) await dragCard(page, `c${k + 1}`, bins[k]); };
export const PAIRS = [['q1', 'q2'], ['q1', 'q3'], ['q1', 'q4'], ['q1', 'q5'], ['q2', 'q3'], ['q2', 'q4'], ['q2', 'q5'], ['q3', 'q4'], ['q3', 'q5'], ['q4', 'q5']];
export async function joinPairs(page, pairs) {
  for (const [a, b] of pairs) { await page.click(`[data-pt="${a}"]`); await page.click(`[data-pt="${b}"]`); await page.waitForTimeout(650); }
}
export const ACT = {
  posts: { right: clickSel('[data-opt="two"]'), wrong: clickSel('[data-opt="one"]'), three: clickSel('[data-opt="three"]') },
  'odd-post': { right: tapWorld([1.5, 0.15]), wrong: tapWorld([6, 2]) },
  tripod: { right: clickSel('[data-opt="wobble"]'), wrong: clickSel('[data-opt="steady"]') },
  'true-false': { right: sort(['true', 'false', 'true', 'false']), wrong: sort(['true', 'true', 'true', 'true']) },
  'five-lines': { right: (page) => joinPairs(page, PAIRS) },
  six: { right: tapWorld([0, -6.6]), wrong: tapWorld([-1.5, -6.6]) },
  'your-turn': { right: clickSel('[data-opt="n45"]'), wrong: clickSel('[data-opt="n90"]'), other: clickSel('[data-opt="n50"]') },
};
// go to a guess beat, make the guess, press Continue and wait for the reveal to finish
export async function guessAndReveal(page, id, kind = 'right', extra = 1500) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT[id][kind](page);
  await page.waitForTimeout(200);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(extra);
}
