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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch9l2-')), '09-2-squares-and-rectangles'); // the quote is looked up by folder name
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
// the KaTeX labels on stage, as plain text without spaces
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, ''); }));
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
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await o.page.locator(`[data-opt="${opt}"]`).first().click();
  await finishGuess(o.page);
  return o;
}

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
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 150, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Squares and Rectangles');
  assert.equal(await page.title(), 'Squares and Rectangles');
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
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = ids[i];
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        // every choice's explanation must fit, the long wrong ones included
        for (const o of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click();
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id}/${o} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
      void m;
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the 8-by-5 rectangle: 26 and 13 get their own reasons; the count is 40 and α = 8 · 5 flies in', async () => {
  for (const [opt, re] of [['n26', /perimeter/], ['n13', /adds two sides/], ['n40', /40 is right/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'small-guess', opt);
    assert.match(await text(page, '#caption'), re);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'formula')); await settle(page); await page.waitForTimeout(300);
  const t = await labels(page);
  assert.ok(t.includes('α=8⋅5'), t.join('|'));
  assert.ok(t.includes('α=40'), t.join('|'));
  assert.ok(!t.includes('α=bh'), 'the formula was rewritten, not added');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the drag-rect explore: Continue opens after 3 new sizes, and α always equals b · h', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'drag-rect')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const steps = [[[2, 1.5], [-1, -0.5], 5, 3], [[-1, -0.5], [4, 2.5], 10, 6], [[4, 2.5], [0, 3.5], 6, 7]];
  for (let k = 0; k < steps.length; k++) {
    const [a, b, bb, hh] = steps[k];
    await dragWorld(page, a, b);
    const body = await page.evaluate(() => document.body.innerText);
    assert.match(body, new RegExp(`sizes tried: ${k + 1} of 3`));
    const t = await labels(page);
    assert.ok(t.includes(String(bb)) && t.includes(String(hh)) && t.includes(String(bb * hh)), `readout ${bb}, ${hh}, ${bb * hh}: ${t.join('|')}`);
    assert.equal(await nextLocked(page), k < 2);
  }
  assert.match(await text(page, '#caption'), /Every size agrees/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the perimeter-20 rectangle: ρ = 2b + 2h becomes 20 = 2b + 2 · 4, then 12 = 2b, b = 6 and α = 24', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'perim-sub')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.includes('20=2b+2⋅4'), t.join('|'));
  assert.ok(t.includes('20=2b+8'), t.join('|'));
  await goTo(page, await idx(page, 'perim-solve')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('12=2b') && t.includes('b=6'), t.join('|'));
  await goTo(page, await idx(page, 'perim-area')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('α=6⋅4') && t.includes('α=24'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the perimeter explore: ρ stays 20; Continue opens once the 5-by-5 square (25) is found, even on the first drag', async () => {
  {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'perimeter-drag')); await settle(page);
    assert.equal(await nextLocked(page), true);
    await dragWorld(page, [1, 1], [0, 2]);
    assert.equal(await nextLocked(page), false, 'the first release on the square opens Continue');
    assert.match(await text(page, '#caption'), /Found it/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'perimeter-drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [1, 1], [3, -1]);
  assert.equal(await nextLocked(page), true);
  let t = await labels(page);
  assert.ok(t.includes('20') && t.includes('16'), t.join('|'));
  assert.match(await page.evaluate(() => document.body.innerText), /largest so far: 24/);
  await dragWorld(page, [3, -1], [0, 2]);
  t = await labels(page);
  assert.ok(t.includes('20') && t.includes('25'), t.join('|'));
  assert.equal(await nextLocked(page), false);
  assert.match(await page.evaluate(() => document.body.innerText), /largest so far: 25/);
  assert.match(await text(page, '#caption'), /square/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the ring: 100 is explained as treating the area as a perimeter; s² = 400 becomes s = 20', async () => {
  const { ctx, page } = await guessWith(LAPTOP, 'ring-guess', 'n100');
  assert.match(await text(page, '#caption'), /as a perimeter/);
  const t = await labels(page);
  assert.ok(t.includes('s=20'), t.join('|'));
  assert.ok(t.includes('20ft') && !t.includes('s=?'), `the side reads 20 ft: ${t.join('|')}`);
  await ctx.close();
});

test('the court: the held guess comes back in the resolve, judged, with α = 28 · 15 = 420', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'court-guess')); await settle(page);
  await page.locator('[data-opt="n86"]').click();
  await finishGuess(page);
  assert.match(await text(page, '#caption'), /kept/);
  // nothing revealed at the held beat: no blue frame, no check mark
  assert.ok(!(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd'))), 'the held guess is not revealed');
  await page.evaluate(() => window.player.goTo(window.LESSON.beats.findIndex((b) => b.id === 'resolve'), { animate: false, fresh: true }));
  await settle(page); await page.waitForTimeout(300);
  const t = await labels(page);
  assert.ok(t.includes('α=28⋅15'), t.join('|'));
  assert.ok(t.includes('α=420sqyd'), t.join('|'));
  const g = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'resolve').guide.learn);
  assert.match(g, /86 is its perimeter/); assert.match(g, /43 just adds two sides/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting 1,260 gets its own explanation and a cross; the next beats split a square yard into 9', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'n1260');
  const t = await text(a.page, '#caption');
  assert.match(t, /420 · 3/); assert.match(t, /only once/); assert.match(t, /9 square feet, not 3/);
  assert.ok(await a.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'n3780');
  assert.match(await text(b.page, '#caption'), /84 · 45 = 3,780/);
  const g = await b.page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide.learn])));
  assert.match(g['your-turn-why'], /tempting mistake/);
  assert.match(g['your-turn-why'], /3 \\cdot 3 = 9\}\$ square feet, not 3/);
  await goTo(b.page, await idx(b.page, 'feet-check')); await settle(b.page); await b.page.waitForTimeout(300);
  const l = await labels(b.page);
  assert.ok(l.includes('α=84⋅45') && l.includes('420⋅9=3,780') && l.includes('α=3,780sqft'), l.join('|'));
  await b.ctx.close();
});

test('first-timer order: shown before asked, named after the picture, one confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('court', 'square-yard'); before('square-yard', 'court-guess'); before('three-squared', 'squared'); before('squared', 'square-guess');
  before('small', 'small-guess'); before('rows', 'base-altitude'); before('base-altitude', 'formula'); before('formula', 'drag-rect');
  before('confess', 'postulate'); before('postulate', 'corollary'); before('table', 'perim-sub'); before('perim-20', 'perim-sub');
  before('ring-guess', 'resolve'); before('resolve', 'your-turn'); before('your-turn', 'your-turn-why');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 1);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states the three things to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /Rectangle Area Postulate/);
  assert.match(t, /Square Corollary/);
  assert.match(t, /9 square feet/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
