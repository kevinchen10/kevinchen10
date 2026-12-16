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
// the quote is looked up by folder name; "../shared/src/ch15.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch15l7-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '15-7-spheres');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 41;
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
// the caption as read on screen: KaTeX's hidden MathML copy left out
const captionOf = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\u200b\u2060]/g, '').trim(); });
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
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
  assert.equal(beats[1].id, 'ball');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Spheres');
  assert.equal(await page.title(), 'Spheres');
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
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt], [data-pick]')].map((e) => e.dataset.opt ? `[data-opt="${e.dataset.opt}"]` : `[data-pick="${e.dataset.pick}"]`));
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



test('the ball of string: the held guess is saved, and the end weighs the ball at about 733 pounds', async () => {
  for (const [opt, re] of [['l730', /About 733 pounds of string, as you guessed\./], ['l70', /About 733 pounds of string in all\./]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'weight-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await readout(page), /V=34π⋅3\.375ft3/);
    await goTo(page, await idx(page, 'resolve-vol')); await settle(page); await page.waitForTimeout(300);
    assert.match(await readout(page), /V=4\.5π≈14\.1ft3/);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    await goTo(page, await idx(page, 'resolve-inches')); await settle(page); await page.waitForTimeout(300);
    assert.match(await readout(page), /4\.5π⋅1,728≈24,429in3/);
    await goTo(page, await idx(page, 'resolve-weight')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.match(await readout(page), /24,429⋅0\.03≈733lb/);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the slice: x = √(r² − d²); r − d gets its own reason; the area becomes πr² − πd²', async () => {
  const a = await guessWith(LAPTOP, 'x-q', 'diff');
  assert.match(await captionOf(a.page), /^Sides of a right triangle don’t subtract like that\. The Pythagorean Theorem gives/);
  assert.match(await readout(a.page), /x2=r2−d2/);
  await goTo(a.page, await idx(a.page, 'slice-area')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /crosssection=π\(r2−d2\)/);
  await goTo(a.page, await idx(a.page, 'ring')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /crosssection=πr2−πd2/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'twin-q', 'cyl');
  assert.match(await captionOf(b.page), /^A plain cylinder’s slices are whole circles of radius r/);
  await b.ctx.close();
});

test('the twin: both slices read 9.42 at the start; Continue opens only after a low and a high cut, the areas equal all the way', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'twin')); await settle(page); await page.waitForTimeout(300);
  const t0 = await readout(page);
  assert.match(t0, /sphere’sslice=9\.42/);
  assert.match(t0, /ring=9\.42/);
  assert.match(t0, /d=1/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="cut"]', '[data-spot="low"]');
  const t1 = await readout(page);
  const vals = [...t1.matchAll(/(?:slice|ring)=([\d.]+)/g)].map((m) => m[1]);
  assert.equal(vals.length, 2, t1);
  assert.equal(vals[0], vals[1], `equal slices at the low cut: ${t1}`);
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /near the bottom: seen\s+·\s+near the top: not yet/);
  await dragSel(page, '[data-handle="cut"]', '[data-spot="mid"]');
  assert.match(await readout(page), /sphere’sslice=12\.57/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="cut"]', '[data-spot="high"]');
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^At every height the two slices have equal areas/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the volume: V = πr² · 2r − 2 · ⅓πr² · r becomes 2πr³ − ⅔πr³, ⁶⁄₃πr³ − ⅔πr³ and ⁴⁄₃πr³, a step a beat; the cards name the theorems', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (const [id, re] of [['carved-vol', /V=2πr3−2⋅31πr2⋅r/], ['carved-cones', /V=2πr3−32πr3/], ['six-thirds', /V=36πr3−32πr3/], ['four-thirds', /V=34πr3/]]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300);
    assert.match(await readout(page), re, id);
  }
  for (const [id, name] of [['sphere-def', 'Sphere (definition)'], ['vol-thm', 'Sphere Volume Theorem'], ['area-thm', 'Sphere Area Theorem']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the tiny pyramids: ⅓B₁r; their sum ⅓αr = ⁴⁄₃πr³ gives α = 4πr²; one confession', async () => {
  const a = await guessWith(LAPTOP, 'tiny-q', 'whole');
  assert.match(await captionOf(a.page), /^B1r is the prism with that base and height\. A pyramid holds a third of it/);
  await goTo(a.page, await idx(a.page, 'sum-factor')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /31\(B1\+B2\+B3\+⋯\)r/);
  await goTo(a.page, await idx(a.page, 'sum-alpha')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /31αr/);
  await goTo(a.page, await idx(a.page, 'solve')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /31αr=34πr3/);
  await goTo(a.page, await idx(a.page, 'solve-times3')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /αr=4πr3/);
  await goTo(a.page, await idx(a.page, 'solve-alpha')); await settle(a.page); await a.page.waitForTimeout(300);
  assert.match(await readout(a.page), /α=4πr2/);
  const g = await a.page.evaluate(() => window.LESSON.beats.map((b) => [b.id, b.guide.learn || '']));
  const conf = g.filter(([, l]) => /I have to confess/.test(l));
  assert.deepEqual(conf.map(([id]) => id), ['confess']);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'r5-q', 'a20');
  assert.match(await captionOf(b.page), /^4π⋅5 forgets to square the radius\. The surface area is 4π⋅52=100π/);
  assert.match(await readout(b.page), /α=100π/);
  await b.ctx.close();
});

test('your turn: “a third” gets its own explanation and a red cross; half is right; cylinder, sphere and cone stand 3 : 2 : 1', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'third');
  assert.match(await captionOf(a.page), /^A third is a cone’s share of a cylinder\. This cone holds 32πr3 and the sphere 34πr3: the cone holds half/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'half');
  assert.match(await captionOf(page), /^Yes\. The cone holds 31πr2⋅2r=32πr3/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^The trap: a cone holds a third of the cylinder around it/);
  const t = await readout(page);
  assert.match(t, /cone:32πr3/);
  assert.match(t, /cylinder:πr2⋅2r=2πr3/);
  assert.match(t, /cylinder:sphere:cone=3:2:1/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, US spelling, and a takeaway just before the Gulliver teaser', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['ball', 'weight-q', 'sphere-pts', 'sphere-def', 'vol-need', 'cav-idea', 'slice', 'x-q', 'slice-area', 'ring', 'twin-q', 'twin', 'hole-d', 'cav-apply',
    'carved-vol', 'carved-cones', 'six-thirds', 'four-thirds', 'vol-thm', 'surface-need', 'surface-idea', 'tiny', 'tiny-q', 'sum', 'sum-factor', 'sum-alpha', 'solve',
    'solve-times3', 'solve-alpha', 'confess', 'area-thm', 'r5-q', 'your-turn', 'your-turn-why', 'resolve', 'resolve-vol', 'resolve-inches', 'resolve-weight', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const all = JSON.stringify(await page.evaluate(() => window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  const i = ids.indexOf('takeaway');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['A sphere is every point in space at one distance', 'Sphere Volume Theorem', 'Sphere Area Theorem', 'not a proof']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /Gulliver is 12 times as tall/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
