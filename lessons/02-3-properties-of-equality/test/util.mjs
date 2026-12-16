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
const tmp = join(mkdtempSync(join(tmpdir(), 'equality-')), '02-3-properties-of-equality'); // the quote is looked up by folder name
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

// real clicks and drags
export const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
const clickSel = (sel) => (page) => page.click(sel);
// tap the x-line at the place where x has this value (the line puts x at world 4x - 8, a height the lesson computes from the zoom)
const tapX = (x) => async (page) => {
  const yx = await page.evaluate(() => window.EQ.live.yx);
  const [sx, sy] = await toScreen(page, [4 * x - 8, yx]);
  await page.mouse.click(sx, sy);
};
const center = async (page, sel) => { const b = await (await page.waitForSelector(sel)).boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
export async function dragSel(page, from, to) {
  const [fx, fy] = await center(page, from), [tx, ty] = await center(page, to);
  await page.mouse.move(fx, fy); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(fx + ((tx - fx) * k) / 8, fy + ((ty - fy) * k) / 8);
  await page.mouse.up();
}
// sort the three cards, each by a real drag onto a bin
const sort = (bins) => async (page) => {
  for (const [k, id] of ['r1', 'r2', 'r3'].entries()) {
    await dragSel(page, `[data-card="${id}"]`, `[data-bin="${bins[k]}"]`);
    await page.waitForTimeout(500);
  }
};
export const ACT = {
  bars: { right: tapX(5), wrong: tapX(4), other: tapX(3.5) },
  'which-property': { right: clickSel('[data-opt="add"]'), wrong: clickSel('[data-opt="sub"]'), other: clickSel('[data-opt="sym"]') },
  squares: { right: clickSel('[data-opt="no"]'), wrong: clickSel('[data-opt="yes"]') },
  // right: only "same color" acts like equals; wrong (tempting): "friend of" too; other: "older than" too
  'your-turn': { right: sort(['like', 'not', 'not']), wrong: sort(['like', 'not', 'like']), other: sort(['like', 'like', 'not']) },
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
