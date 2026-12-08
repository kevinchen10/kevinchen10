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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch10l3-')), '10-3-similar-polygons'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 37;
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
const BIG = { H: [9.6, 3.2], F: [5.806, -0.208] };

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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Similar Polygons');
  assert.equal(await page.title(), 'Similar Polygons');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const re = /jacobs|harold|exercise \d/i;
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
        const tries = opts.length ? [...new Set(opts)].map((o) => () => page.locator(`[data-opt="${o}"]`).first().click())
          : Object.values(BIG).map((p) => () => tapWorld(page, p)); // fall-on: tap a corner of the big pentagon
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

test('the poster: 12 by 13 gets its own reason; the means 27 and 4 trade places and 3 · 36 = 4 · 27 = 108', async () => {
  const a = await guessWith(LAPTOP, 'nine-times', 'p1213');
  assert.match(await text(a.page, '#caption'), /adds 9 to each side instead of multiplying/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'nine-times', 'p274');
  assert.match(await text(b.page, '#caption'), /stretches only the width/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'nine-times', 'p2736');
  assert.match(await text(page, '#caption'), /Right: 27 by 36/);
  await goTo(page, await idx(page, 'other-way')); await settle(page); await page.waitForTimeout(300);
  const t = (await labels(page)).map(plain);
  assert.ok(t.includes('43=3627'), t.join('|'));
  assert.ok(t.includes('3⋅36=4⋅27=108'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the rhombuses: Continue opens only after a release at 60° and one at another angle; ∡F reads 60° there', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'rhombus-drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [0.5, 2], [2.0, 1.598]);
  assert.match(await bodyText(page), /∡F = 60°: done · another angle: not yet/);
  assert.ok((await labels(page)).map(plain).filter((s) => /=60[°∘]$/.test(s)).length >= 2, 'both ∡P and ∡F read 60°');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2.0, 1.598], [-1.621, 1.121]);
  assert.match(await bodyText(page), /another angle: done/);
  assert.ok((await labels(page)).map(plain).some((s) => /=135[°∘]$/.test(s)), '∡F reads 135°');
  assert.equal(await nextLocked(page), false);
  assert.match(await text(page, '#caption'), /does FORD take PICK's shape/);
  // the next beat gives the reason the other corners match: ∡I = ∡O = 120°
  await goTo(page, await idx(page, 'all-angles')); await settle(page); await page.waitForTimeout(300);
  assert.ok((await labels(page)).map(plain).some((s) => /^∡I=∡O=120[°∘]$/.test(s)), (await labels(page)).join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the letter order: BC pairs with FD; the matched ratios read 0.67 and the mismatched AB/ED 0.61', async () => {
  const a = await guessWith(LAPTOP, 'side-guess', 'ef');
  assert.match(await text(a.page, '#caption'), /partner of AB/);
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'side-guess', 'fd');
  assert.match(await text(page, '#caption'), /Right: FD/);
  await goTo(page, await idx(page, 'why-letters')); await settle(page); await page.waitForTimeout(300);
  const t = (await labels(page)).map(plain);
  assert.equal(t.filter((s) => s.endsWith('=0.67')).length, 3, t.join('|'));
  assert.ok(t.some((s) => s.endsWith('=0.61')), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the pentagons: A lands on H (a wrong tap gets the sharpest-corner reason); ∡C pairs with ∡J', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'fall-on');
  await goTo(page, i); await settle(page);
  assert.equal(await nextLocked(page), true);
  await tapWorld(page, BIG.F); await finishGuess(page);
  assert.match(await text(page, '#caption'), /only H is that sharp/);
  await goTo(page, i); await settle(page);
  await tapWorld(page, BIG.H); await finishGuess(page);
  assert.match(await text(page, '#caption'), /^H\. A is the small pentagon's sharpest corner/);
  await goTo(page, await idx(page, 'pentagon-guess')); await settle(page);
  await pickOpt(page, 'f');
  assert.match(await text(page, '#caption'), /it is fourth in HIJFG/);
  const t = (await labels(page)).map(plain);
  assert.ok(t.includes('ABCDE∼HIJFG'), t.join('|'));
  assert.ok(t.includes('∡C=∡J'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the equilateral triangles: two sizes open Continue, and the three ratios stay equal', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'equi-drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [3, -1], [4.5, -1]);
  assert.match(await bodyText(page), /sizes tried: 1 of 2/);
  assert.equal((await labels(page)).map(plain).filter((s) => s.endsWith('=94')).length, 3, 'each ratio reads 4/9');
  await dragWorld(page, [4.5, -1], [1.5, -1]);
  assert.match(await bodyText(page), /sizes tried: 2 of 2/);
  assert.equal((await labels(page)).map(plain).filter((s) => s.endsWith('=34')).length, 3, 'each ratio reads 4/3');
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the even border gets its own explanation and a red cross; 48/36 ≠ 40/28 becomes 4/3 ≠ 10/7', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'yeseven');
  const c = await text(a.page, '#caption');
  assert.match(c, /adds the same 12 millimeters/); assert.match(c, /Adding doesn't keep a ratio; multiplying does/);
  assert.ok(await a.page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'yesangles');
  assert.match(await text(b.page, '#caption'), /only half of the definition/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'no');
  assert.match(await text(page, '#caption'), /Right, no/);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  const t = (await labels(page)).map(plain);
  // 48/36 = 4/3 ≠ 10/7 = 40/28: the line stays and the two reduced values slide in
  assert.ok(t.some((s) => s.includes('34≠710')), t.join('|'));
  assert.ok(t.includes('≈37.3mm'), t.join('|'));
  assert.ok(t.includes('40mm'), 'the gold 40 mm stays on screen');
  assert.match(await text(page, '#caption'), /about 37\.3, not 40/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, one confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('cartoon', 'photo'); before('photo', 'nine-times'); before('nine-times', 'same-shape'); before('ratios', 'other-way');
  before('confess', 'rhombuses'); before('rhombuses', 'rhombus-drag'); before('rhombus-drag', 'definition'); before('definition', 'symbol');
  before('symbol', 'order'); before('order', 'side-guess'); before('side-guess', 'side-eqs'); before('pentagons', 'fall-on'); before('fall-on', 'correspondence');
  before('correspondence', 'pentagon-guess'); before('equilateral', 'equi-drag'); before('frame', 'frame-outside'); before('frame-outside', 'your-turn');
  before('your-turn', 'your-turn-why'); before('your-turn-why', 'resolve');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 1);
  assert.match(g[ids.indexOf('confess')].learn, /^I have to confess: with the car and its model/);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|millimetre/i);
  await ctx.close();
});

test('a takeaway beat states the three things to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['Similar polygons: matching angles equal', 'the letter order pairs the corners', 'Congruent means similar with ratio']) assert.ok(t.includes(s), s);
  assert.deepEqual(errors, []);
  await ctx.close();
});
