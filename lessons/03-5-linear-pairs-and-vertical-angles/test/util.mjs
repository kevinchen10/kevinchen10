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
const tmp = join(mkdtempSync(join(tmpdir(), 'pairs-')), '03-5-linear-pairs-and-vertical-angles'); // the quote is looked up by folder name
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
export const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 40000 }).then(() => page.evaluate(() => document.body.dataset.mode));
export const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// a caption's words as read: KaTeX's hidden MathML copy of an equation is left out
export const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.trim(); }, sel);
// the same with every space removed, for captions that hold an equation
export const textC = async (page, sel) => (await text(page, sel)).replace(/\s+/g, '');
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

// world point -> screen pixels, and real clicks and drags there
export const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
export async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); }
export async function dragWorld(page, from, to) {
  const [fx, fy] = await toScreen(page, from), [tx, ty] = await toScreen(page, to);
  await page.mouse.move(fx, fy); await page.mouse.down();
  await page.mouse.move((fx + tx) / 2, (fy + ty) / 2, { steps: 4 }); await page.mouse.move(tx, ty, { steps: 4 });
  await page.mouse.up();
  await page.waitForTimeout(250);
}
const clickSel = (sel) => (page) => page.click(sel);
export const PAIR_DRAGS = [[[1.5, 2.598], [2.121, 2.121]], [[2.121, 2.121], [-0.521, 2.954]], [[-0.521, 2.954], [-2.598, 1.5]]];
export const CROSS_DRAGS = [[[1.928, 2.298], [2.819, 1.026]], [[2.819, 1.026], [0.521, 2.954]], [[0.521, 2.954], [-1.5, 2.598]]];
const dragAll = (steps) => async (page) => { for (const [a, b] of steps) await dragWorld(page, a, b); };
export const ACT = {
  claim: { right: clickSel('[data-opt="vertical"]'), wrong: clickSel('[data-opt="perp"]'), other: clickSel('[data-opt="pair"]') },
  'pair-sum': { right: dragAll(PAIR_DRAGS) },
  'equal-pair': { right: (page) => tapWorld(page, [0, 3]), wrong: (page) => tapWorld(page, [1.5, 2.598]), other: (page) => tapWorld(page, [2.8, 1.0]) },
  cross: { right: dragAll(CROSS_DRAGS) },
  why: { right: clickSel('[data-opt="supp"]'), wrong: clickSel('[data-opt="comp"]'), other: clickSel('[data-opt="subst"]') },
  converse: { right: clickSel('[data-opt="false"]'), wrong: clickSel('[data-opt="true"]') },
  algebra: { right: clickSel('[data-opt="d104"]'), wrong: clickSel('[data-opt="d136"]'), other: clickSel('[data-opt="d76"]') },
  'your-turn': { right: clickSel('[data-opt="d45"]'), wrong: clickSel('[data-opt="d90"]'), other: clickSel('[data-opt="d135"]') },
  'two-r': { right: clickSel('[data-opt="right2"]'), wrong: clickSel('[data-opt="atR"]'), other: clickSel('[data-opt="ray"]') },
};
// go to a guess beat, make the guess, press Continue and wait for the reveal to finish
export async function guessAndReveal(page, id, kind = 'right', extra = 1500) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 40000 });
  await ACT[id][kind](page);
  await page.waitForTimeout(200);
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 90000 });
  await page.waitForTimeout(extra);
}
