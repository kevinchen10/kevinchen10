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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch10l2-')), '10-2-the-side-splitter-theorem'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 38;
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


const plain = (s) => s.replace(/[​]/g, '');
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Side-Splitter Theorem');
  assert.equal(await page.title(), 'The Side-Splitter Theorem');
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
        for (const o of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await pickOpt(page, o);
          assert.ok((await lines(page, '#caption')) <= limit, `${id}/${o} at ${vp.width} after: ${await text(page, '#caption')}`);
          // the held guess is judged at the end: every pick's explanation there must fit too
          if (id === 'ym-guess') {
            await goTo(page, ids.indexOf('guess-back')); await settle(page); await page.waitForTimeout(150);
            assert.ok((await lines(page, '#caption')) <= limit, `guess-back/${o} at ${vp.width}: ${await text(page, '#caption')}`);
          }
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the midsegment: ½ gets its own reason; both ratios are 1 and FT/TS = 1 = FI/IW writes', async () => {
  const a = await guessWith(LAPTOP, 'midsegment-ratio', 'r12');
  assert.match(await text(a.page, '#caption'), /compares a piece with its whole side/);
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'midsegment-ratio', 'r1');
  assert.match(await text(page, '#caption'), /Right, both 1/);
  const t = (await labels(page)).map(plain);
  assert.ok(t.includes('TSFT=1=IWFI'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the explore: Continue opens once D has been near A and near B and A has moved; the two ratios stay equal', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'other-cuts')); await settle(page);
  assert.equal(await nextLocked(page), true);
  const steps = [[[-2.08, 2.0], [-1.44, 3.2], 'to do: D near B, move A', '0.25'], [[-1.44, 3.2], [-3.36, -0.4], 'to do: move A', '4'], [[-0.8, 4.4], [1.6, 4.4], 'all three done', '4']];
  for (let k = 0; k < steps.length; k++) {
    const [a, b, left, r] = steps[k];
    await dragWorld(page, a, b);
    assert.match(await bodyText(page), new RegExp(left));
    const t = (await labels(page)).map(plain);
    assert.equal(t.filter((s) => s.endsWith('=' + r)).length, 2, `both ratios read ${r}: ${t.join('|')}`);
    assert.equal(await nextLocked(page), k < 2);
  }
  assert.match(await text(page, '#caption'), /the two ratios stay equal/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof moves: ½ and EF cancel, α△DEB replaces α△DEC, and the two lines merge into AD/DB = AE/EC', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); return (await labels(page)).map(plain); };
  let t = await at('ratio-1');
  assert.ok(t.includes('α△DEBα△ADE=DBAD'), t.join('|'));
  t = await at('ratio-2');
  assert.ok(t.includes('α△DECα△ADE=ECAE'), t.join('|'));
  t = await at('substitute');
  assert.ok(t.includes('α△DEBα△ADE=ECAE'), t.join('|'));
  assert.ok(t.includes('α△DEB=α△DEC'), t.join('|'));
  t = await at('chain');
  assert.ok(t.includes('DBAD=ECAE'), t.join('|'));
  assert.ok(!t.some((s) => s.startsWith('α△DEBα△ADE')), 'the two area lines merged into one');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the bridge: B and C are 3.6 from line DE, and the areas of △DEB and △DEC are equal', async () => {
  const { ctx, page, errors } = await guessWith(LAPTOP, 'bridge-guess', 'deb');
  assert.match(await text(page, '#caption'), /BH = CI/);
  const t = (await labels(page)).map(plain);
  assert.equal(t.filter((s) => s === '3.6').length, 2, t.join('|'));
  assert.ok(t.includes('α△DEB=α△DEC'), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: the tempting 9 gets its own explanation and a red cross; 18 is the same difference; IN = 16', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'n9');
  const c = await text(a.page, '#caption');
  assert.match(c, /9 comes from/); assert.match(c, /bottom over top on the other/);
  assert.ok(await a.page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  const l = (await labels(a.page)).map(plain);
  assert.ok(l.includes('18⋅IN=12⋅24'), l.join('|')); // 12/IN = 18/24 has become 18 · IN = 12 · 24
  assert.ok(l.includes('IN=16') && l.includes('16'), l.join('|'));
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'n18');
  assert.match(await text(b.page, '#caption'), /same difference/);
  await b.ctx.close();
  const g = await guessWith(LAPTOP, 'your-turn', 'n16');
  assert.match(await text(g.page, '#caption'), /Right, 16/);
  await goTo(g.page, await idx(g.page, 'your-turn-why')); await settle(g.page); await g.page.waitForTimeout(300);
  assert.ok((await labels(g.page)).map(plain).includes('IN12=1824'), 'the flipped proportion is written (and struck out)');
  assert.match(await text(g.page, '#caption'), /Flip just one side and you get 9/);
  await g.ctx.close();
});

test('the dam: the saved guess waits, 80/160 = 100/YM becomes 80 · YM = 160 · 100, YM = 200, and the guess is judged at the end', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'ym-guess')); await settle(page);
  await pickOpt(page, 'y180');
  assert.match(await text(page, '#caption'), /Saved/);
  assert.equal(await page.evaluate(() => document.getElementById('hud').innerHTML.toLowerCase().includes('#58c4dd')), false, 'nothing is revealed yet');
  await goTo(page, await idx(page, 'resolve-solve')); await settle(page); await page.waitForTimeout(300);
  const t = (await labels(page)).map(plain);
  assert.ok(t.includes('80⋅YM=160⋅100'), t.join('|'));
  assert.ok(t.includes('YM=200') && t.includes('200m'), t.join('|'));
  await goTo(page, await idx(page, 'guess-back')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /180 adds the same 20/);
  await goTo(page, await idx(page, 'ym-guess')); await settle(page);
  await pickOpt(page, 'y128');
  await goTo(page, await idx(page, 'guess-back')); await settle(page); await page.waitForTimeout(300);
  assert.match(await text(page, '#caption'), /128 pairs the pieces the wrong way/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('johnstown', 'safe'); before('section', 'level'); before('numbers', 'ym-guess'); before('simplest', 'midpoints'); before('midpoints', 'midsegment');
  before('pieces', 'midsegment-ratio'); before('general', 'other-cuts'); before('other-cuts', 'theorem'); before('need', 'areas-might'); before('areas-might', 'shared-altitude');
  before('shared-altitude', 'idea-guess'); before('idea-guess', 'draw-be'); before('draw-be', 'ratio-1'); before('ratio-2', 'bridge-need'); before('bridge-need', 'bridge-guess');
  before('bridge-guess', 'substitute'); before('substitute', 'chain'); before('corollary-guess', 'corollary'); before('wne', 'your-turn');
  before('your-turn', 'your-turn-why'); before('resolve', 'resolve-solve'); before('resolve-solve', 'guess-back');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states the three things to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'guess-back');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['Side-Splitter Theorem:', 'Side-Splitter Corollary:', 'never flip one side']) assert.ok(t.includes(s), s);
  assert.deepEqual(errors, []);
  await ctx.close();
});
