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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch10l1-')), '10-1-ratio-and-proportion'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 40;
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
// the KaTeX labels on stage, as plain text without spaces (a fraction reads bottom first: 200/10 is "10200")
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\ue020=/g, '≠').replace(/[\s\u200b]/g, ''); }));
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
      assert.ok(b.g.learn.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 152, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Ratio and Proportion');
  assert.equal(await page.title(), 'Ratio and Proportion');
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

test('the model: 370 cm and 56 cm get their own reasons; 28 cm comes from 20 copies of the width and 560 ÷ 20', async () => {
  for (const [opt, re] of [['l370', /pole/], ['l56', /560 ÷ 10/], ['l28', /Right, 28 cm/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'model-guess', opt);
    assert.match(await text(page, '#caption'), re);
    await ctx.close();
  }
  const { ctx, page, errors } = await guessWith(LAPTOP, 'model-guess', 'l28');
  const t = await labels(page);
  assert.ok(t.includes('20⋅10=200'), t.join('|'));
  assert.ok(t.includes('560÷20=28'), t.join('|'));
  assert.ok(t.includes('28cm') && !t.includes('?'), t.join('|'));
  assert.equal(await page.evaluate(() => document.querySelectorAll('#world path[stroke="#EE8FC6"]').length > 20), true, 'twenty pink copies of the width');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the ratio moves: "200 to 10" becomes 200/10 = 20, then the two ratios merge into 200/10 = 560/28', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'ratio')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.includes('10200=20'), t.join('|'));
  assert.ok(!t.some((s) => s.includes('to')), 'the "to" line was rewritten');
  await goTo(page, await idx(page, 'proportion')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('10200=28560'), t.join('|'));
  assert.ok(!t.includes('28560=20'), 'the two lines merged into one');
  assert.match(await page.evaluate(() => document.body.innerText), /Proportion/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: a/b = c/d becomes a/b · b d = c/d · b d, then a d = b c', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'multiply')); await settle(page); await page.waitForTimeout(300);
  let t = await labels(page);
  assert.ok(t.includes('ba​⋅bd=dc​⋅bd') || t.some((s) => s.replace(/​/g, '') === 'ba⋅bd=dc⋅bd'), t.join('|'));
  await goTo(page, await idx(page, 'cancel')); await settle(page); await page.waitForTimeout(300);
  t = await labels(page);
  assert.ok(t.includes('ad=bc'), t.join('|'));
  const body = await page.evaluate(() => document.body.innerText);
  assert.match(body, /extremes/); assert.match(body, /means/);
  await goTo(page, await idx(page, 'solve-me')); await settle(page); await page.waitForTimeout(300);
  t = (await labels(page)).map((s) => s.replace(/​/g, ''));
  assert.ok(t.includes('200⋅x=10⋅560'), t.join('|'));
  await goTo(page, await idx(page, 'solve-divide')); await settle(page); await page.waitForTimeout(300);
  t = (await labels(page)).map((s) => s.replace(/​/g, ''));
  assert.ok(t.includes('x=28'), t.join('|'));
  assert.ok(t.includes('28cm'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('try-more checks the car\'s proportion: 200 · 28 and 10 · 560 both write 5,600, with no drag', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'try-more')); await settle(page); await page.waitForTimeout(300);
  assert.equal(await nextLocked(page), false);
  const t = (await labels(page)).map((s) => s.replace(/​/g, ''));
  assert.ok(t.includes('200⋅28=5,600') && t.includes('10⋅560=5,600'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('units: the arm spans give 72/48 = 1.5 in inches and 6/4 = 1.5 in feet (laptop and phone)', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'units')); await settle(page); await page.waitForTimeout(300);
    let t = (await labels(page)).map((s) => s.replace(/​/g, ''));
    assert.ok(t.includes('72in') && t.includes('48in'), t.join('|'));
    assert.ok(t.some((s) => s.endsWith('=1.5')), t.join('|'));
    await goTo(page, await idx(page, 'units-feet')); await settle(page); await page.waitForTimeout(300);
    t = (await labels(page)).map((s) => s.replace(/​/g, ''));
    assert.ok(t.includes('6ft') && t.includes('4ft'), t.join('|'));
    assert.ok(t.some((s) => s.endsWith('=1.5')), t.join('|'));
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the scale-up explore: Continue opens once the model reaches k = 20 and fills the car (laptop and phone)', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'scale-up')); await settle(page);
    assert.equal(await nextLocked(page), true);
    const sw = (p) => (vp.width < 700 ? [p[1], p[0]] : p);
    await dragWorld(page, sw([2.94, 1.05]), sw([4.2, 1.5]));
    assert.equal(await nextLocked(page), true, 'k = 10 is not yet');
    assert.match(await page.evaluate(() => document.body.innerText), /k = 20: not yet/);
    await dragWorld(page, sw([4.2, 1.5]), sw([5.6, 2]));
    assert.equal(await nextLocked(page), false);
    assert.match(await page.evaluate(() => document.body.innerText), /k = 20: done/);
    const t = await labels(page);
    assert.ok(t.includes('200cm') && t.includes('560cm'), t.join('|'));
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting yes gets its own explanation and a red cross; 2,486 and 2,485 write and = becomes ≠', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'yes');
  const t = await text(a.page, '#caption');
  assert.match(t, /about 3\.14/); assert.match(t, /Close isn.t equal/); assert.match(t, /2,486/); assert.match(t, /2,485/);
  assert.ok(await a.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.toLowerCase().includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  const l = (await labels(a.page)).map((s) => s.replace(/​/g, ''));
  assert.ok(l.includes('22⋅113=2,486') && l.includes('7⋅355=2,485'), l.join('|'));
  assert.ok(l.some((s) => s.includes('≠') || s.includes('≠')), l.join('|'));
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'no');
  assert.match(await text(b.page, '#caption'), /Equal ratios would give equal products/);
  const g = await b.page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((x) => [x.id, x.guide.learn])));
  assert.match(g['your-turn-why'], /Why did yes tempt us/);
  assert.match(g['your-turn-why'], /3\.1428… against 3\.1415…/);
  await b.ctx.close();
});

test('the geometric mean: 14.5 is explained as the everyday average; b = √(a c) and √100 = 10', async () => {
  const a = await guessWith(LAPTOP, 'same-means', 'g145');
  assert.match(await text(a.page, '#caption'), /everyday average/);
  await a.ctx.close();
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'geo-root')); await settle(page); await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText);
  assert.match(t, /100/);
  const l = (await labels(page)).map((s) => s.replace(/​/g, ''));
  assert.ok(l.some((s) => s.startsWith('b=') && s.includes('ac')), l.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('photo', 'band'); before('band', 'puzzle'); before('model-width', 'model-guess'); before('model-guess', 'ratio');
  before('ratio', 'ratio-def'); before('same-ratio', 'proportion'); before('proportional', 'similar-word'); before('terms', 'means');
  before('means', 'which-means'); before('products-guess', 'need-fractions'); before('need-fractions', 'clear-idea'); before('clear-idea', 'multiply');
  before('cancel', 'me-property'); before('same-means', 'geo-def'); before('pi', 'your-turn'); before('your-turn', 'your-turn-why');
  before('your-turn-why', 'resolve'); before('solve-car', 'solve-me'); before('solve-me', 'solve-divide'); before('ratio-def', 'units');
  before('units', 'units-feet'); before('units-feet', 'same-ratio');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states the four things to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\u00a0/g, ' '));
  for (const s of ['Ratio:', 'Proportion:', 'Means-Extremes Property:', 'Geometric mean:']) assert.ok(t.includes(s), s);
  assert.deepEqual(errors, []);
  await ctx.close();
});
