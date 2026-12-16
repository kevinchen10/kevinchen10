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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch10l5-')), '10-5-the-sas-similarity-theorem'); // the quote is looked up by folder name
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The S.A.S. Similarity Theorem');
  assert.equal(await page.title(), 'The S.A.S. Similarity Theorem');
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


// the caption as read on screen: the player's word joiner (U+2060, zero width) before punctuation after a formula left out
const captionOf = async (page) => (await text(page, '#caption')).replace(/\u2060/g, '');
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const has = async (page, s) => { const t = (await labels(page)).map(plain); assert.ok(t.includes(s), `${s} not in ${t.join('|')}`); };

test('the pinhole camera: the held guess is saved, then judged after CD = AB · PY/PX; each wrong pick gets its own reason', async () => {
  for (const [opt, re] of [['shrinks', /^Toward the candle, P.* gets smaller and P.* bigger/], ['same', /changes as the card moves/], ['grows', /^You guessed it grows: right\. At 2 inches from the candle/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'move-guess', opt);
    assert.match(await captionOf(page), /^Saved\. Your guess waits in its box until the end/);
    await goTo(page, await idx(page, 'guess-back')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.ok(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), 'the saved guess is back in its box');
    if (opt === 'grows') await has(page, 'CD=AB⋅PXPY');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the explore: Continue opens only after equal and unequal ratios; equal ratios make ∡D = ∡A = 70.9°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sas-explore')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [-1.132, 2.259], [-1.474, 1.32]);
  assert.match(await bodyText(page), /ratios equal: seen · unequal: not yet/);
  let t = (await labels(page)).map(plain);
  assert.equal(t.filter((s) => /^(BAED|BCEF)\S1\.5$/.test(s)).length, 2, t.join('|'));
  assert.equal(t.filter((s) => s === '70.9∘').length, 2, t.join('|')); // the labels at A and at D
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2, -1.5], [3.5, -1.5]);
  assert.match(await bodyText(page), /ratios equal: seen · unequal: seen/);
  t = (await labels(page)).map(plain);
  assert.ok(t.some((s) => /^BCEF\S2$/.test(s)), t.join('|'));
  assert.equal(t.filter((s) => s === '70.9∘').length, 1, t.join('|')); // only A's now
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /When the ratios were equal, the angles matched/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the proof: the parallel through G (GF and the perpendicular get their own reasons); BA replaces EG, BC = EH, ∡A = ∡D', async () => {
  const a = await guessWith(LAPTOP, 'proof-idea', 'gf');
  assert.match(await captionOf(a.page), /^GF isn't parallel to a side/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'proof-idea', 'perp');
  assert.match(await captionOf(b.page), /^A perpendicular makes right angles/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'proof-idea', 'par');
  assert.match(await captionOf(page), /^Parallel to DF\./);
  const at = async (id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
  const EQ = '=';
  await at('split'); await has(page, `EDBA${EQ}EFEH`);
  await at('given'); await has(page, `EFBC${EQ}EFEH`);
  await at('cancel'); await has(page, `BC${EQ}EH`);
  await at('second-angle'); await has(page, `∡A${EQ}∡D`);
  await at('proof-done'); await has(page, '△ABC∼△DEF');
  await at('alt-ratio'); await has(page, `ELBK${EQ}DEAB${EQ}EFBC${EQ}DFAC`);
  await at('resolve'); await has(page, `CD${EQ}AB⋅PXPY`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the altitudes: at 4.5 inches PY is one third of PX (4.5 in and 1.5 in); "equal" and "one ninth" get their own reasons', async () => {
  const a = await guessWith(LAPTOP, 'altitude-guess', 'eq');
  assert.match(await captionOf(a.page), /4\.5 inches and P.* = 1\.5: not equal/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'altitude-guess', 'ninth');
  assert.match(await captionOf(b.page), /^One ninth is one third of one third/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'altitude-guess', 'third');
  assert.match(await captionOf(page), /^One third:/);
  await has(page, '4.5in'); await has(page, '1.5in');
  let t = (await labels(page)).map(plain);
  assert.ok(t.some((s) => /^CD\S31AB$/.test(s)), t.join('|')); // CD = ⅓ AB sits in the equation column, not beside P
  // the sweep: the card glides to 2 inches and back; at the end both ratios read one third again, and CD = ⅓ AB is gone
  await goTo(page, await idx(page, 'alt-sweep')); await settle(page); await page.waitForTimeout(300);
  t = (await labels(page)).map(plain);
  assert.ok(t.some((s) => /^PXPY\S0\.33$/.test(s)), t.join('|'));
  assert.ok(t.some((s) => /^ABCD\S0\.33$/.test(s)), t.join('|'));
  assert.ok(!t.some((s) => /^CD\S31AB$/.test(s)), t.join('|'));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: ∡N (the upside-down place) gets its own explanation and a red cross; ∡I writes △TRU ∼ △IRN', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'n');
  const c = await captionOf(a.page);
  assert.match(c, /is across R from .*T, like the flame's top and its image/); assert.match(c, /the ratio pairs RT with RI, so T goes with I/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'u');
  assert.match(await captionOf(b.page), /is in the same triangle as/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'i');
  assert.match(await captionOf(page), /vertical angles at R are equal/);
  await has(page, '△TRU∼△IRN');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /I lands on T, and N lands on U/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the card explore: Continue opens after near the candle and near the wall; CD/AB always equals PY/PX (3 at 1.5 in)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'card-explore')); await settle(page);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [3, 1], [1.5, 1]);
  assert.match(await bodyText(page), /near the candle: done · near the wall: not yet/);
  let t = (await labels(page)).map(plain);
  assert.ok(t.some((s) => /^PXPY\S3$/.test(s)), t.join('|'));
  assert.ok(t.some((s) => /^ABCD\S3$/.test(s)), t.join('|'));
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [1.5, 1], [4.5, 1]);
  assert.match(await bodyText(page), /near the candle: done · near the wall: done/);
  t = (await labels(page)).map(plain);
  assert.ok(t.some((s) => /^PXPY\S0\.33$/.test(s)), t.join('|'));
  assert.ok(t.some((s) => /^ABCD\S0\.33$/.test(s)), t.join('|'));
  assert.equal(await nextLocked(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, named after the picture, one confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const order = ['pinhole-box', 'upside-down', 'card', 'move-guess', 'two-triangles', 'vertical', 'one-pair', 'sas-setup', 'sas-explore', 'including',
    'theorem', 'sas-compare', 'proof-need', 'proof-recall', 'proof-idea', 'construct', 'split', 'given', 'cancel', 'congruent', 'second-angle', 'proof-done', 'upright',
    'camera-similar', 'altitudes-show', 'distances', 'altitude-guess', 'alt-sweep', 'alt-theorem', 'alt-proof', 'alt-ratio', 'confess', 'your-turn', 'your-turn-why',
    'card-explore', 'resolve', 'guess-back', 'takeaway', 'teaser'];
  assert.deepEqual(ids, ['quote', ...order]);
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  const conf = g.filter((x) => /I have to confess/.test(x.learn || ''));
  assert.equal(conf.length, 1);
  assert.match(conf[0].learn, /altitudes inside/);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  await ctx.close();
});

test('a takeaway beat states the two things to keep on screen, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = (await labels(page)).map(plain).join(' ');
  for (const s of ['Oneequalangle,withthesidesincludingit', 'inproportion:thetrianglesaresimilar(S.A.S.)', 'Insimilartriangles,theratioofcorrespondingaltitudes', 'equalstheratioofcorrespondingsides']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
