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
const tmp = join(mkdtempSync(join(tmpdir(), 'rays-')), '03-3-betweenness-of-rays'); // the quote is looked up by folder name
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
// the caption as a learner reads it (KaTeX's hidden MathML copy left out)
export const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.parentNode.removeChild(e)); return c.textContent.trim(); }, sel);
// the same with every space gone and the minus sign plain, for captions that carry maths
export const textC = async (page, sel) => (await text(page, sel)).replace(/\s+/g, '').replace(/−/g, '-');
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
const drag = async (page, a, b) => {
  const [fx, fy] = await toScreen(page, a), [tx, ty] = await toScreen(page, b);
  await page.mouse.move(fx, fy); await page.mouse.down();
  await page.mouse.move((fx + tx) / 2, (fy + ty) / 2, { steps: 4 }); await page.mouse.move(tx, ty, { steps: 4 }); await page.mouse.up();
};
export { drag };
export const ACT = {
  hard: { right: clickSel('[data-opt="no"]'), wrong: clickSel('[data-opt="yes"]') },
  inside: { right: (p) => tapWorld(p, [2.057, 2.451]), wrong: (p) => tapWorld(p, [-1.6, 2.771]), other: (p) => tapWorld(p, [2.263, 2.263]) },
  sum: { right: async (p) => { await drag(p, [1.928, 2.298], [2.457, 1.721]); await drag(p, [2.457, 1.721], [1.026, 2.819]); await drag(p, [1.026, 2.819], [-1.928, 2.298]); } },
  proof: { right: clickSel('[data-opt="prot"]'), wrong: clickSel('[data-opt="ruler"]'), other: clickSel('[data-opt="subst"]') },
  jade: { right: clickSel('[data-opt="d86"]'), wrong: clickSel('[data-opt="d6"]'), other: clickSel('[data-opt="d57"]') },
  bisect: { right: (p) => tapWorld(p, [1.835, 2.621]), wrong: (p) => tapWorld(p, [2.263, 2.263]), other: (p) => tapWorld(p, [-1.6, 2.771]) },
  'your-turn': { right: (p) => tapWorld(p, [-3.007, 1.094]), wrong: (p) => tapWorld(p, [1.835, 2.621]), other: (p) => tapWorld(p, [2.263, 2.263]) },
};
// go to a guess beat, make the guess, press Continue and wait for the reveal to finish
export async function guessAndReveal(page, id, kind = 'right', extra = 1500) {
  await goTo(page, await idx(page, id));
  await page.waitForFunction(() => document.body.dataset.mode === 'asking', null, { timeout: 30000 });
  await ACT[id][kind](page);
  await page.waitForTimeout(200);
  if (id === 'sum') { await page.waitForFunction(() => document.body.dataset.mode === 'exploring'); await page.evaluate(() => document.getElementById('next').click()); return; }
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(extra);
}
