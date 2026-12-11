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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch17l3-')), '17-3-slope'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 30;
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Slope');
  assert.equal(await page.title(), 'Slope');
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
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
const ORDER = ['quote', 'plane', 'vstol', 'steep-guess', 'path', 'run-rise', 'left-right', 'slope-def', 'two-points', 'similar-idea', 'same-angles', 'why-same',
  'ab-guess', 'cd-guess', 'sign', 'p-names', 'formula', 'm-name', 'formula-ab', 'formula-ab-run', 'order', 'flat', 'steeper', 'vertical-guess',
  'confess', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];

test('the held guess: the pick is saved, and the end judges it against 0.8 with its own words', async () => {
  for (const [opt, re] of [['p08', /^You picked 0\.8 meter: right/], ['p125', /^You picked 1\.25 meters, which is 1512: run over rise|^You picked 1\.25 meters, which is/],
    ['p3', /^You picked 3 meters, which is 15 − 12/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'steep-guess', opt);
    assert.match(await captionOf(page), /^Saved\. We'll find one number for steepness/);
    await at(page, 'resolve');
    assert.match(await captionOf(page), re);
    await hasL(page, '0.8');
    assert.equal(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the climb: run 15 and rise 12, slope 12/15; the card names Slope', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'path');
  await hasL(page, '(15,12)');
  for (const s of ['15', '12']) assert.ok((await lbl(page)).includes(s), `leg ${s}`);
  await at(page, 'run-rise');
  await hasL(page, 'run=15');
  await hasL(page, 'rise=12');
  await at(page, 'slope-def');
  await hasL(page, 'slope=');
  assert.match(await bodyText(page), /every line's direction gets a number/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('two points: Continue opens after three different runs; the ratio stays 0.8', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'two-points');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [5, 4], [10, 8]);
  await dragWorld(page, [15, 12], [12.5, 10]);
  assert.equal(await nextLocked(page), true);
  assert.match(await bodyText(page), /different runs tried: 2 of 3/);
  await hasL(page, '=0.8');
  await dragWorld(page, [10, 8], [0, 0]);
  assert.equal(await nextLocked(page), false);
  await hasL(page, '=0.8');
  assert.match(await captionOf(page), /^The run and rise changed every time, but rise over run stayed 0\.8/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('AB has slope 3/4 and CD −2/5; each wrong pick gets its own reason', async () => {
  for (const [opt, re] of [['s43', /^That's the run over the rise/], ['s3', /^3 is the rise alone/], ['sm34', /^From A to B the line goes up, so the rise is \+3/], ['s34', /^Right: from A to B the run is 4 and the rise is 3/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'ab-guess', opt);
    assert.match(await captionOf(page), re);
    const t = await lbl(page);
    assert.ok(t.includes('4') && t.includes('3'), `the legs read 4 and 3: ${t.join('|')}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  for (const [opt, re] of [['p25', /^Going right, CD goes down, so its rise is −2, not 2/], ['m52', /^That's run over rise/], ['m25', /^Right: from C to D the run is 5/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'cd-guess', opt);
    assert.match(await captionOf(page), re);
    const t = await lbl(page);
    assert.ok(t.includes('5') && t.includes('−2'), `CD's legs read 5 and −2: ${t.join('|')}`);
    await ctx.close();
  }
});

test('the formula: the labels fly in, step by step, to m = 3/4; swapping C and D changes nothing', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const steps = [['formula', 'slope=x2−x1y2−y1'], ['m-name', 'm=x2−x1y2−y1'], ['formula-ab', 'm=x2−x12−(−1)'], ['formula-ab-run', 'm=1−(−3)2−(−1)']];
  for (const [id, s] of steps) { await at(page, id); await hasL(page, s); }
  await hasL(page, 'A(−3,−1)');
  await hasL(page, 'B(1,2)');
  await hasL(page, 'm=43');
  assert.deepEqual(errors, []);
  await ctx.close();
  for (const [opt, re] of [['same', /^Right: in the new line/], ['flip', /^No change: in the new line/]]) {
    const o = await guessWith(LAPTOP, 'order', opt);
    assert.match(await captionOf(o.page), re);
    await hasL(o.page, 'm=−1−(−6)2−4');
    await hasL(o.page, 'm=−6−(−1)4−2');
    assert.match(await captionOf(o.page), /either point can be P/);
    await o.ctx.close();
  }
});

test('flat, steep and vertical: 0, the turned line, undefined; the card is taken back', async () => {
  for (const [opt, re] of [['one', /^Slope 1 means 1 up for every 1 across/], ['none', /^It has one: the rise 0 over the run 7/], ['zero', /^Right: a horizontal line never rises/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'flat', opt);
    assert.match(await captionOf(page), re);
    await ctx.close();
  }
  const s = await open(LAPTOP, '?mode=learn');
  await at(s.page, 'steeper');
  assert.equal(await nextLocked(s.page), true);
  await dragWorld(s.page, [3.031, 1.75], [0.61, 3.447]);
  await dragWorld(s.page, [0.61, 3.447], [0.61, -3.447]);
  assert.equal(await nextLocked(s.page), true);
  await dragWorld(s.page, [0.61, -3.447], [3.5, 0]);
  assert.equal(await nextLocked(s.page), false);
  assert.match(await bodyText(s.page), /● steep uphill\s+● steep downhill\s+● nearly flat/);
  // (the caption's text holds each $m$ three times: KaTeX's MathML, its TeX source and its HTML)
  assert.match(await captionOf(s.page), /^Uphill, m.*is positive; downhill, negative\. The steeper the line, the farther m/);
  assert.deepEqual(s.errors, []);
  await s.ctx.close();
  for (const [opt, re] of [['zero', /^0 is a flat line's slope/], ['big', /^Nearly vertical lines have huge slopes/], ['undef', /^Right: the rise is 6 but the run is 0/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'vertical-guess', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, 'misundefined');
    await ctx.close();
  }
  const c = await open(LAPTOP, '?mode=learn');
  await at(c.page, 'confess');
  assert.match(await captionOf(c.page), /^I have to confess: the card said every line gets a number, but a vertical line doesn't/);
  assert.match(await bodyText(c.page), /every nonvertical line's direction gets a number/);
  await c.ctx.close();
});

test('your turn: ST has slope −2; the tempting 2 gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'p2');
  assert.match(await captionOf(a.page), /^Tempting, but no\. The next step shows why\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  for (const s of ['S(−6,2)', 'T(−4,−2)']) await hasL(a.page, s);
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /^2 is tempting: 2 across and 4 down are right\. But ST goes downhill, so its rise is −4/);
  // the formula's line, worked out: (−2 − 2)/(−4 − (−6)) became −4/2 = −2
  await hasL(a.page, 'm=2−4=−2');
  const t = await lbl(a.page);
  assert.ok(t.includes('2') && t.includes('−4') && t.includes('−2'), `the legs 2 and −4 and the slope −2: ${t.join('|')}`);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'mhalf');
  assert.match(await captionOf(b.page), /^That's run over rise/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'm2');
  assert.match(await captionOf(page), /^Right: from S to T the run is/);
  // S's and T's coordinates flew into the formula
  await hasL(page, 'm=−4−(−6)−2−2');
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: the beats, one confession, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 1);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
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
  const t = await bodyText(page);
  for (const s of ['the same for any two points', 'Uphill lines have positive slopes', 'A vertical line has no slope']) assert.ok(t.includes(s), `${s} in ${t}`);
  await at(page, 'teaser');
  for (const s of ['R(8,4)', 'S(−6,2)', 'T(−4,−2)']) await hasL(page, s);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('phones frame only what each beat uses, so the grid squares stay large enough to count', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  // (the Back and Continue zones at the sides leave about 230 px of width for the figure; the whole plane drew about 14 px a unit)
  for (const [id, min] of [['ab-guess', 29], ['cd-guess', 27], ['sign', 20], ['formula-ab-run', 24], ['order', 24]]) {
    await at(page, id);
    const s = await page.evaluate(() => window.scene.cam.s);
    assert.ok(s >= min, `${id}: ${s.toFixed(1)} px to a unit on a phone`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('resolve: the ÷ 3 note goes once 12/15 has become 4/5', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'resolve');
  await hasL(page, 'm=54=0.8');
  assert.ok(!(await lbl(page)).some((x) => x.includes('÷')), 'the ÷ 3 note is gone');
  assert.deepEqual(errors, []);
  await ctx.close();
});
