import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const NAME = 'micro-03-5-long-run-costs-and-economies-of-scale';
// the quote is looked up by folder name, so the temporary build folder is named like the lesson; its scripts are reached
// through a symlinked src and a copy of the config whose kit path points at the real kit
const tmp = join(mkdtempSync(join(tmpdir(), 'micro5-')), NAME);
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(tmp, '..', 'shared'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null, scripts: cfg.scripts.filter((s) => !/summary/.test(s)) }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(250); };
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
// KaTeX writes its text twice (a hidden MathML copy) and pads words with zero-width marks; read what a person reads
const caption = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\u200b\u2060]/g, '').replace(/\s+/g, ' ').trim(); });
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await labels(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
async function tapWorld(page, a) {
  const p = await page.evaluate((x) => window.scene.cam.toScreen(x), a);
  await page.mouse.click(p[0], p[1]);
  await page.waitForTimeout(200);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await at(o.page, id);
  await pickOpt(o.page, opt);
  return o;
}
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });


const teachOf = (page, id) => page.evaluate((x) => window.LESSON.beats.find((b) => b.id === x).guide.teach, id);
const rects = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); const r = e.getBoundingClientRect(); return { t: c.textContent.replace(/[\s\u200b\u2060]/g, ''), x: r.x, y: r.y, w: r.width, h: r.height }; }));
const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

test('review fixes: the four teach directions', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  for (const [id, s] of [['econ-drag', "Drag the yellow line to LRATC's bottom."], ['cross-drag', 'Drag the yellow line to where they cross.'],
    ['touch', 'Find where each teal curve meets LRATC.'], ['best-of-two', 'Follow the white line across the graph.']]) assert.equal(await teachOf(page, id), s);
  await ctx.close();
});

test('review fixes: the second takeaway says LRATC is the lowest ATC when fixed cost is chosen too', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'takeaway');
  assert.ok((await bodyText(page)).includes('LRATC is the lowest ATC at each output when the firm can choose its fixed cost too.'));
  await ctx.close();
});

test('review fixes: a held wrong guess at the end gets no red cross', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'hook-guess');
  await pickOpt(o.page, 'yes');
  await at(o.page, 'resolve');
  assert.ok(!(await red(o.page)), 'no red mark on the held guess');
  await o.ctx.close();
});

test('review fixes: on a phone the three ATC values show at the end of your-turn-why', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await at(page, 'your-turn-why');
  const r = await rects(page);
  for (const v of ['$1.36', '$1.30', '$1.34']) {
    const m = r.find((x) => x.t === v || x.t.includes(v));
    assert.ok(m, `${v} not shown in ${r.map((x) => x.t).join('|')}`);
    assert.ok(m.x >= 0 && m.x + m.w <= 360, `${v} inside the screen`);
  }
  await ctx.close();
});

test('review fixes: on a phone the two scale labels do not overlap', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await at(page, 'scale-names');
  await page.waitForTimeout(500);
  const r = await rects(page);
  const a = r.find((x) => x.t.startsWith('economies')), b = r.find((x) => x.t.startsWith('diseconomies'));
  assert.ok(a && b, r.map((x) => x.t).join('|'));
  assert.ok(!hit(a, b), JSON.stringify([a, b]));
  await ctx.close();
});

test('review fixes: on a phone the $108 and $216 equipment tags do not collide', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  for (const id of ['salsa-offer', 'why-flip']) {
    await at(page, id);
    const r = await rects(page);
    const a = r.filter((x) => x.t.includes('$108')), b = r.filter((x) => x.t.includes('$216'));
    for (const p of a) for (const q of b) assert.ok(!hit(p, q), `${id}: ${p.t} vs ${q.t}`);
  }
  await ctx.close();
});

test('review fixes: on a phone best-of-two keeps the graph wide enough to read', async () => {
  const { ctx, page } = await open(PHONE, '?mode=learn');
  await at(page, 'best-of-two');
  const w = await page.evaluate(() => { const a = window.scene.cam.toScreen([0, 0]), b = window.scene.cam.toScreen([10, 0]); return Math.abs(b[0] - a[0]); });
  assert.ok(w > 150, `graph is ${w}px wide`);
  await ctx.close();
});

test('review fixes: the family axes number the quantity ticks 3, 6, 9 and 12', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'lratc');
  const t = (await labels(page)).join('|');
  for (const n of ['3', '6', '9', '12']) assert.ok((await labels(page)).includes(n), `tick ${n} in ${t}`);
  await ctx.close();
});
