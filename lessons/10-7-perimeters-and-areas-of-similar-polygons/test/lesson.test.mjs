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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch10l7-')), '10-7-perimeters-and-areas-of-similar-polygons'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 35;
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
// the KaTeX labels on stage, as plain text without spaces (a fraction reads bottom first: 3/4 is "43")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/=/g, '≠').replace(/[\s​]/g, ''); }));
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
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const plain = (s) => s.replace(/[​]/g, '');
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Perimeters and Areas of Similar Polygons');
  assert.equal(await page.title(), 'Perimeters and Areas of Similar Polygons');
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
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        const tries = [...new Set(opts)].map((o) => () => page.locator(`[data-opt="${o}"]`).first().click());
        for (const t of tries) {
          await goTo(page, i); await settle(page);
          await t(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});


const captionOf = (page) => text(page, '#caption');
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const has = async (page, s) => { const t = (await labels(page)).map(plain); assert.ok(t.includes(s), `${s} not in ${t.join('|')}`); };

const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };

test('the diamonds: runs 360 and 240 ft, ratio 90/60; the held area guess is saved, then judged with 2.25 (each wrong pick has its own reason)', async () => {
  for (const [opt, re] of [['a15', /^1\.5 is the ratio of the sides and of the perimeters/], ['a3', /^3 is 1\.5 \+ 1\.5/], ['a225', /^You guessed 2\.25 times: right/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'area-guess', opt);
    assert.match(await captionOf(page), /^Saved\. Your guess waits in its box until the end/);
    await at(page, 'resolve-square');
    assert.match(await captionOf(page), re);
    assert.ok(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), 'the saved guess is back in its box');
    await hasL(page, '2.25');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'run'); await hasL(page, '360ft'); await hasL(page, '240ft');
  await at(page, 'resolve'); await hasL(page, '8,100sqft'); await hasL(page, '3,600sqft');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the growing triangle: Continue opens only after k = 2 or 3, another k and a reshape; the perimeters\' ratio is k, the areas\' k²', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'scale-explore')); await settle(page); await page.waitForTimeout(300);
  assert.equal(await nextLocked(page), true);
  let t = (await lbl(page)).join('|');
  assert.match(t, /k=1\.5/); assert.match(t, /=2\.25/);
  await dragWorld(page, [3, 0], [4, 0]);
  t = (await lbl(page)).join('|');
  assert.match(t, /k=2(\||$)/); assert.match(t, /=4(\||$)/);
  assert.match(await bodyText(page), /● k = 2 or 3\s+○ one more k\s+○ reshape/);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0.6, 1.2], [1.4, 1.0]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [4, 0], [6, 0]);
  t = (await lbl(page)).join('|');
  assert.match(t, /k=3(\||$)/); assert.match(t, /=9(\||$)/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^Every time, the perimeters' ratio was/);
  assert.match(await captionOf(page), /4 gray copies of △DEF fill △ABC/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proofs: ρ△ABC = r · ρ△DEF, CG/FH = AB/DE, and the areas\' ratio (AB/DE)² = r²', async () => {
  const a = await guessWith(LAPTOP, 'area-idea', 'eq');
  assert.match(await captionOf(a.page), /^△ABC is taller too/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'area-idea', 'sq');
  assert.match(await captionOf(b.page), /is what we hope to find for the areas/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'area-idea', 'same');
  assert.match(await captionOf(page), /^Ratio .*The Corresponding Altitudes Theorem/);
  await at(page, 'perim-sub'); await hasL(page, 'ρ△ABC=r⋅ρ△DEF');
  await at(page, 'area-sq'); await hasL(page, 'r2');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the trapezoid: perimeter 115; your turn 675, and 270 (the area scaled like a length) gets its own explanation and a red cross', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'a270');
  assert.match(await captionOf(a.page), /^270 = 2\.5 · 108 grows the area like a length\. Areas take the square of the ratio: .*· 108 = 675\./);
  assert.ok(await a.page.evaluate(() => [...document.querySelectorAll('#caption .tint')].some((e) => e.textContent === '2.5')), '2.5 is tinted in the words');
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'a115');
  assert.match(await captionOf(b.page), /^115 is the perimeter, a length/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'a675');
  assert.match(await captionOf(page), /^675\. By the Area Ratio Theorem/);
  assert.equal(await red(page), false);
  await hasL(page, 'α=675');
  await at(page, 'trap-perim'); await hasL(page, 'ρ=115');
  await at(page, 'your-turn-why'); await hasL(page, 'α=270');
  assert.match(await captionOf(page), /½ · h\(a \+ b\) is 2\.5 · 108 = 270/);
  await at(page, 'your-turn-up'); await hasL(page, 'α=675');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the diamonds\' own areas come first: 90 · 90 = 8,100 and 60 · 60 = 3,600 square feet', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'simplest');
  await hasL(page, '90⋅90=8,100'); await hasL(page, '60⋅60=3,600'); await hasL(page, '8,100sqft'); await hasL(page, '3,600sqft');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('shapes on a 3-4-5 triangle add up: squares 9 + 16 = 25, then equilateral triangles, then heads', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'pythagoras-squares');
  for (const s of ['9', '16', '25']) await hasL(o.page, s);
  assert.match(await captionOf(o.page), /Pythagorean Theorem/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'pythagoras-guess', 'sq');
  assert.match(await captionOf(page), /^Not only squares\. By the Area Ratio Theorem they are 3², 4² and 5² times the triangle on a side of 1/);
  for (const s of ['3.9', '6.9', '10.8']) await hasL(page, s);
  await at(page, 'pythagoras-why');
  const t = (await lbl(page)).join('|');
  for (const s of ['14.2', '25.2', '39.4']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.match(await captionOf(page), /famous pictures of Pythagoras's head/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: one confession, the theorem names, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ['quote', 'diamonds', 'run', 'ratio-sides', 'squares-similar', 'area-guess', 'simplest', 'scale-setup', 'scale-explore',
    'perimeter-theorem', 'perim-setup', 'perim-times', 'perim-add', 'perim-factor', 'perim-sub', 'area-theorem', 'area-need', 'area-idea', 'area-divide',
    'area-cancel', 'area-swap', 'area-sq', 'confess', 'trap', 'trap-perim', 'your-turn', 'your-turn-why', 'your-turn-up', 'pythagoras-squares', 'pythagoras-guess',
    'pythagoras-why', 'resolve', 'resolve-square', 'takeaway', 'teaser']);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.equal((all.match(/I have to confess/g) || []).length, 1);
  assert.match(g[ids.indexOf('confess')].learn, /^I have to confess: we proved both theorems only for triangles/);
  assert.match(g[ids.indexOf('perimeter-theorem')].learn, /Perimeter Ratio Theorem/);
  assert.match(g[ids.indexOf('area-theorem')].learn, /Area Ratio Theorem/);
  assert.doesNotMatch(all, /tap your answer/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0);
  assert.equal(ids[i + 1], 'teaser');
  await at(page, 'takeaway');
  const t = (await lbl(page)).join(' ');
  for (const s of ['Similarpolygonswithsidesinratio', 'haveperimetersinratio', 'areasareinratio']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
