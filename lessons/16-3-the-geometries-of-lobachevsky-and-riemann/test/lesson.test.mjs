import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = join(here, '..', 'shared');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the quote is looked up by folder name; "../shared/src/ch16.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch16l3-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '16-3-the-geometries-of-lobachevsky-and-riemann');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 43;
let browser;
before(async () => { browser = await chromium.launch(); });
after(async () => { await browser.close(); });

async function open(vp, q) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// drag the element matching `from` onto the center of the element matching `to`, in 8 steps
async function dragSel(page, from, to) {
  const c = async (s) => { const r = await page.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const p = await c(from), q = await c(to);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const captionOf = (page) => text(page, '#caption');
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const readout = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, '').replace(/∘/g, '°'); }).join('|'));


test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'posts');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Geometries of Lobachevsky and Riemann');
  assert.equal(await page.title(), 'The Geometries of Lobachevsky and Riemann');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
    assert.ok((await text(page, '#direction')).length > 0);
    assert.ok((await lines(page, '#direction')) <= 1, `beat ${i} direction wraps`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
    for (let i = 0; i < ids.length; i++) {
      await goTo(page, i);
      await settle(page);
      await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => `[data-opt="${e.dataset.opt}"]`));
        for (const sel of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(sel).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${sel}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the held guess: saved at posts-q, judged at posts-resolve; each pick gets its own caption', async () => {
  for (const [opt, re] of [
    ['never', /^In Euclidean geometry, never: the summit would equal the base\. In Lobachevskian geometry it is longer/],
    ['always', /^Not always: in Euclidean geometry DC would equal AB, and on a sphere it would be shorter/],
    ['depends', /^Yes, it depends\. Upright posts make ABCD a Saccheri quadrilateral, and DC is longer than AB/],
  ]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'posts-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'posts-resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`) !== null, opt), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('Saccheri\'s cases: acute is told it never broke down; the summit claim and the midsegment claim get their reasons', async () => {
  const a = await guessWith(LAPTOP, 'which-q', 'acute');
  assert.match(await captionOf(a.page), /^The acute case never gave him a contradiction/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'th1-q', 'equal');
  assert.match(await captionOf(b.page), /^Equal holds in Euclidean geometry, where the angles are right/);
  await b.ctx.close();
  const c = await guessWith(LAPTOP, 'th2-q', 'half');
  assert.match(await captionOf(c.page), /^That is the Midsegment Theorem, proved with a parallelogram/);
  assert.deepEqual(c.errors, []);
  await c.ctx.close();
});

test('the summit proof ends at DC > AB; the midsegment proof runs FH = 2DE to ½BC > DE', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'th1-angles')); await settle(page); await page.waitForTimeout(2500);
  assert.match(await readout(page), /NC>MB/);
  await goTo(page, await idx(page, 'th1-half')); await settle(page); await page.waitForTimeout(2500);
  assert.match(await readout(page), /(12|21)DC>(12|21)AB/);
  await goTo(page, await idx(page, 'th1-done')); await settle(page); await page.waitForTimeout(2500);
  let r = await readout(page);
  assert.match(r, /DC>AB/); assert.match(r, /LobachevskianSummitTheorem/);
  await goTo(page, await idx(page, 'th2-fh')); await settle(page); await page.waitForTimeout(3000);
  assert.match(await readout(page), /FH=DG\+DG\+GE\+GE/);
  await goTo(page, await idx(page, 'th2-sum')); await settle(page); await page.waitForTimeout(2500);
  assert.match(await readout(page), /FH=2DG\+2GE/);
  await goTo(page, await idx(page, 'th2-de')); await settle(page); await page.waitForTimeout(2500);
  assert.match(await readout(page), /FH=2DE/);
  await goTo(page, await idx(page, 'th2-chain')); await settle(page); await page.waitForTimeout(3000);
  assert.match(await readout(page), /BC>2DE/);
  await goTo(page, await idx(page, 'th2-done')); await settle(page); await page.waitForTimeout(3000);
  r = await readout(page);
  assert.match(r, /(12|21)BC>DE/); assert.match(r, /LobachevskianMidsegmentTheorem/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the sphere: at latitude 30 the summit angles are 106.1°, base 3.14, summit 2.69; Continue opens after two heights', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sphere-sacch')); await settle(page); await page.waitForTimeout(500);
  let r = await readout(page);
  assert.match(r, /∡D=∡C=106\.1°/); assert.match(r, /baseAB=3\.14/); assert.match(r, /summitDC=2\.69/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="C"]', '[data-spot="low"]');
  assert.match(await bodyText(page), /a low C and a high C: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="C"]', '[data-spot="high"]');
  r = await readout(page);
  assert.match(r, /∡D=∡C=11[67]\.\d°/); assert.match(r, /summitDC=1\.[45]\d/);
  assert.match(await bodyText(page), /a low C and a high C: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^Its summit angles are always obtuse, and its summit is always shorter than its base\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: "Exactly 15" gets its own explanation and a red cross; "Less than 15" is right; then the sum under 15', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'eq');
  assert.match(await captionOf(a.page), /^Exactly 15 is the Euclidean answer, half of 30\. Here each midsegment is less than half the side it doesn’t touch, so the total is under 15\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'less');
  assert.match(await captionOf(page), /^Yes\. Each side of △LNE is a midsegment/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  const t = await bodyText(page);
  for (const s of ['8', '10', '12']) assert.ok(t.includes(s), s);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(3500);
  assert.match(await captionOf(page), /^“Exactly 15” uses the Midsegment Theorem, a Euclidean result\./);
  assert.match(await readout(page), /LN\+NE\+EL<15/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, US spelling, one confession, and the cards with their names', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('posts', 'posts-q'); before('recall', 'three-cases'); before('plan', 'which-q'); before('acute-ok', 'postulate'); before('postulate', 'confess');
  before('th1-q', 'th1-need'); before('th1-need', 'th1-idea'); before('th1-idea', 'th1-why'); before('th1-why', 'th1-angles'); before('th1-done', 'th2-q'); before('th2-q', 'th2-idea'); before('th2-idea', 'th2-build'); before('th2-build', 'th2-ends'); before('th2-ends', 'th2-cong'); before('th2-chain', 'th2-done'); before('contradict', 'contradict-more');
  before('th2-done', 'contradict'); before('riemann', 'riemann3'); before('sphere-model', 'sphere-sacch'); before('table', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'posts-resolve');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 1);
  assert.equal(g.filter((x) => /^Your turn/.test(x.learn || '')).length, 1);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['recall', 'Saccheri Summit Angles Theorem'], ['postulate', 'Lobachevskian Postulate'], ['th1-need', 'Unequal Summit Angles Theorem'],
    ['th1-done', 'Lobachevskian Summit Theorem'], ['th2-done', 'Lobachevskian Midsegment Theorem'], ['contradict', 'Midsegment Theorem'], ['contradict', 'Parallel Postulate']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await goTo(page, await idx(page, 'table')); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['Euclidean', 'Lobachevskian', 'Riemannian', 'exactly one', 'more than one', 'none', 'right', 'acute', 'obtuse']) assert.ok(t.includes(s), s);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser points on', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'posts-resolve');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['Lobachevskian Postulate', 'summit angles are acute', 'longer than the base', 'shorter than half the third side', 'no parallels']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /three mountain tops/);
  assert.ok((await bodyText(page)).includes('sum'));
  assert.deepEqual(errors, []);
  await ctx.close();
});
