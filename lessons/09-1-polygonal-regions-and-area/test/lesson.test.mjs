import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { chromium } from '../../shared/test/helpers.mjs';
const SH = createRequire(import.meta.url)('../src/shapes.js');

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
const tmp = join(mkdtempSync(join(tmpdir(), 'ch9l1-')), '09-1-polygonal-regions-and-area'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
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
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(() => { try { localStorage.clear(); } catch (e) { /* ignore */ } });
  await page.goto(URL_(q));
  await page.waitForFunction(() => window.player && window.LESSON);
  return { ctx, page, errors };
}
const goTo = (page, i) => page.evaluate((k) => { window.player.goTo(k, { animate: false }); }, i);
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 30000 });
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 30000 });
  await page.waitForTimeout(200);
}
async function dragWorld(page, a, b) {
  const [p, q] = await page.evaluate(([x, y]) => [window.scene.cam.toScreen(x), window.scene.cam.toScreen(y)], [a, b]);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 40);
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Polygonal Regions and Area');
  assert.equal(await page.title(), 'Polygonal Regions and Area');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = /jacobs|harold|exercise \d/i;
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle, and every direction is one line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=teach');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 0; i < n; i++) {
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
      if (m === 'asking') {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        // every choice's explanation must fit, the long wrong ones included
        for (const o of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click();
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id}/${o} at ${vp.width} after: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the map: 1 + 2 + 35 = 38, and the hook comes back in the resolve', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'map-plan')); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, ''); }).join('|'));
  assert.match(t, /1\+2\+35=38/);
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide.learn])));
  assert.match(g['map-size'], /what number/i);
  assert.match(g.resolve, /size is its area/);
  assert.match(g.resolve, /cut it into triangles/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the fewest-triangles guess: 6 and 3 each get their own reason; 4 is right', async () => {
  for (const [opt, re] of [['six', /isn't the fewest/], ['three', /too few/], ['four', /Four is right/]]) {
    const { ctx, page } = await open(LAPTOP, '?mode=learn');
    await goTo(page, await idx(page, 'fewest-guess')); await settle(page);
    await page.locator(`[data-opt="${opt}"]`).click();
    await finishGuess(page);
    assert.match(await text(page, '#caption'), re);
    await ctx.close();
  }
  const g = await (async () => { const { ctx, page } = await open(LAPTOP, '?mode=learn'); const r = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide.learn]))); await ctx.close(); return r; })();
  assert.match(g.corners, /720/);
  assert.match(g['too-few'], /540/);
});

test('the kite guess: S.A.S. is explained with the three pairs of sides', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'kite-guess')); await settle(page);
  await page.locator('[data-opt="sas"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /none is known/); assert.match(t, /AC\s=\sAC/); assert.match(t, /S\.S\.S\./);
  await ctx.close();
});

test('the kite equations end as αABCD = 2 · α△ABC, rewritten in place', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'kite-double')); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, ''); }));
  assert.ok(t.includes('α△ABC=α△ADC'), t.join('|'));
  assert.ok(t.includes('αABCD=2⋅α△ABC'), t.join('|'));
  assert.ok(!t.some((s) => s.includes('α△ABC+α△ADC')), 'the second line was rewritten, not added');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the rhombus: the four-term sum from part (b) morphs into αSHEI = 4 · α△SHK, then into a quarter', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const eqText = () => page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, ''); }));
  await goTo(page, await idx(page, 'rhombus-sum')); await settle(page); await page.waitForTimeout(300);
  let t = await eqText();
  assert.ok(t.includes('αSHEI=α△SHK+α△HEK+α△EIK+α△ISK'), t.join('|'));
  await goTo(page, await idx(page, 'rhombus-four')); await settle(page); await page.waitForTimeout(300);
  t = await eqText();
  assert.ok(t.includes('αSHEI=4⋅α△SHK'), t.join('|'));
  assert.ok(!t.some((s) => s.includes('α△HEK')), 'the sum was rewritten, not added');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the rhombus guess: the fractions on the keys are large enough to read on a phone', async () => {
  const { ctx, page } = await open(PHONE, '?mode=teach');
  await goTo(page, await idx(page, 'rhombus-guess')); await settle(page); await page.waitForTimeout(300);
  const hs = await page.evaluate(() => [...document.querySelectorAll('.katex .mfrac .vlist-t')].map((e) => e.getBoundingClientRect().height));
  assert.ok(hs.length >= 3, `three fractions on screen (${hs.length})`);
  assert.ok(hs.every((h) => h >= 30), `each fraction at least 30 px tall: ${hs.join(', ')}`);
  await ctx.close();
});

test('the kite explore: Continue opens after B is dragged to two different shapes; the halves stay equal', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'kite-drag')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-0.5, -2.2], [-1.8, -1.2]);
  assert.equal(await nextLocked(page), true);
  assert.match(await page.evaluate(() => document.body.innerText), /shapes tried: 1 of 2/);
  await dragWorld(page, [-1.8, -1.2], [1, -2.6]);
  assert.equal(await nextLocked(page), false);
  assert.match(await page.evaluate(() => document.body.innerText), /shapes tried: 2 of 2/);
  assert.match(await text(page, '#caption'), /stay equal/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the lesson\'s own numbers: kite halves equal for every B, rhombus quarters, the hexagon and Utah cuts', () => {
  for (const B of [SH.B0, [-2.5, -2.8], [1.5, -0.8], [-1.8, -1.2], [1, -2.6]]) {
    const k = SH.kite(B);
    assert.ok(Math.abs(SH.area([k.A, k.B, k.C]) - SH.area([k.A, k.C, k.D])) < 1e-9);
    assert.ok(Math.abs(SH.dist(k.A, k.B) - SH.dist(k.A, k.D)) < 1e-9 && Math.abs(SH.dist(k.C, k.B) - SH.dist(k.C, k.D)) < 1e-9);
  }
  assert.equal(SH.dist(SH.RH.S, SH.RH.E), 6);
  assert.ok(Math.abs(SH.dist(SH.RH.H, SH.RH.I) - 3.6) < 1e-12);
  assert.ok(Math.abs(SH.rhombusArea() - 10.8) < 1e-9);
  for (const q of Object.values(SH.quarters())) assert.ok(Math.abs(SH.area(q) - 2.7) < 1e-9);
  const she = SH.area([SH.RH.S, SH.RH.H, SH.RH.E]), shi = SH.area([SH.RH.S, SH.RH.H, SH.RH.I]);
  assert.ok(Math.abs(she - 5.4) < 1e-9 && Math.abs(shi - 5.4) < 1e-9);
  assert.equal(SH.hexCornerCut().length, 4);
  assert.equal(SH.hexCenterCut().length, 6);
  assert.equal(SH.star().pieces.length, 12);
  const fan = SH.fan(SH.UTAH, 0);
  assert.equal(fan.length, 4);
  assert.ok(Math.abs(fan.reduce((s, t) => s + SH.area(t), 0) - SH.area(SH.UTAH)) < 1e-9);
  // the congruent pair: the right triangle is an isometric image of the left (same sides)
  for (const n of [false, true]) {
    const p = SH.pair(n), sides = (P) => [0, 1, 2].map((i) => SH.dist(P[i], P[(i + 1) % 3])).sort();
    sides(p.left).forEach((s, i) => assert.ok(Math.abs(s - sides(p.right)[i]) < 1e-9));
  }
  // the overlap of the slid piece with the other is a real region, smaller than either piece
  const k = SH.kite(), up = SH.shift([k.A, k.D, k.C], [0, -1.4]), ov = SH.clip(up, [k.A, k.B, k.C]);
  assert.ok(SH.area(ov) > 1 && SH.area(ov) < SH.area(up));
});

test('your turn: the tempting "equal areas, so congruent" gets its own explanation and a cross', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="eq-cong"]').click();
  await finishGuess(page);
  const t = await text(page, '#caption');
  assert.match(t, /not congruent/); assert.match(t, /SE\s=\s6/); assert.match(t, /HI\s=\s3\.6/); assert.match(t, /why that's allowed/);
  assert.ok(await page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="eq-not"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /two of the four equal quarters/);
  const why = await b.page.evaluate(() => window.LESSON.beats.find((x) => x.id === 'your-turn-why').guide.learn);
  assert.match(why, /converse is false/);
  await b.ctx.close();
});

test('first-timer order: shown before asked, named after the picture, and one confession', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('triangle', 'region'); before('region', 'regions'); before('regions', 'polygonal'); before('polygonal', 'fewest-guess');
  before('same-shape', 'postulate'); before('adds-up', 'postulate'); before('postulate', 'alpha'); before('alpha', 'kite');
  before('kite', 'kite-guess'); before('rhombus', 'rhombus-guess'); before('your-turn-setup', 'your-turn'); before('confess', 'resolve');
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
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /polygonal region is made of a finite number of triangular regions/);
  assert.match(t, /Area Postulate/);
  assert.match(t, /one way only/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
