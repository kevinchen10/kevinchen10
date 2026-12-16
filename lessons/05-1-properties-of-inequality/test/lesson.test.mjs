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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch5l1-')), '05-1-properties-of-inequality'); // the quote is looked up by folder name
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
const settle = (page) => page.waitForFunction(() => ['asking', 'exploring', 'done'].includes(document.body.dataset.mode), null, { timeout: 60000 }).then(() => page.evaluate(() => document.body.dataset.mode));
const idx = (page, id) => page.evaluate((x) => window.LESSON.beats.findIndex((b) => b.id === x), id);
// text as read on screen: the player's zero-width word joiner (U+2060) before punctuation after a formula left out
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.replace(/\u2060/g, '').trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
// the caption without KaTeX's hidden MathML copy, all white space removed (KaTeX spaces relations with margins, not spaces)
const capS = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.replace(/\u2060/g, '').replace(/\s+/g, ''); });
// guide text without its $ signs and TeX commands, as a reader sees it
const plain = (s) => s.replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+ ?/g, '').replace(/[{}]/g, '');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
// every label on the stage as plain text, KaTeX's hidden MathML copy removed
const labels = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/\s/g, ''); }));
// make any guess at all on the current beat
async function anyGuess(page, id) {
  if (id === 'out-of-place') await page.locator('[data-cust="k5"]').click();
  else await page.locator('[data-opt]').first().click();
}
async function guessOn(vp, id, act) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  assert.equal(await nextLocked(o.page), true, `${id} is locked until a guess`);
  await act(o.page);
  assert.equal(await nextLocked(o.page), false, `${id} unlocks after the guess`);
  await finishGuess(o.page);
  return o;
}

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, 35);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') {
      assert.ok(plain(b.g.learn).length <= 145, `${b.id} learn is ${plain(b.g.learn).length} characters`);
      assert.ok(plain(b.g.teach).length <= 55, `${b.id} teach is ${plain(b.g.teach).length} characters`);
    }
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'bar');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Properties of Inequality');
  assert.equal(await page.title(), 'Properties of Inequality');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise; US spelling', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = /\x6aacobs|\x68arold|exercise \d/i;
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  assert.doesNotMatch(guide, /colour|grey|centre|metre|labelled/i);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    const t = await page.evaluate(() => document.body.innerText);
    assert.doesNotMatch(t, re, `beat ${i}`);
    assert.doesNotMatch(t, /colour|grey|centre|metre|labelled/i, `beat ${i}`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('teaching mode never shows a subtitle; every direction is one line on a laptop, at most two on a phone', async () => {
  for (const [vp, limit] of [[LAPTOP, 1], [PHONE, 2]]) {
    const { ctx, page, errors } = await open(vp, '?mode=teach');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i); await settle(page);
      assert.equal(await text(page, '#caption'), '', `beat ${i} shows a subtitle in teaching mode`);
      assert.ok((await text(page, '#direction')).length > 0);
      assert.ok((await lines(page, '#direction')) <= limit, `beat ${i} direction wraps at ${vp.width}: ${await text(page, '#direction')}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    const n = await page.evaluate(() => window.LESSON.beats.length);
    for (let i = 0; i < n; i++) {
      await goTo(page, i);
      const m = await settle(page);
      await page.waitForTimeout(150);
      const id = await page.evaluate(() => document.body.dataset.beatId);
      assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
      if (m === 'asking') {
        await anyGuess(page, id);
        await finishGuess(page);
        assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after: ${await text(page, '#caption')}`);
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the hook: the little man is right; his taller neighbor c gets its own explanation', async () => {
  let o = await guessOn(LAPTOP, 'out-of-place', (p) => p.locator('[data-cust="k4"]').click());
  assert.match(await capS(o.page), /Yes,thelittleman\.Heisshorterthanthemanonhisright/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'out-of-place', (p) => p.locator('[data-cust="k5"]').click());
  const t = await capS(o.page);
  assert.match(t, /^Close:theorderbreaksbetweenhimandthelittleman/); assert.match(t, /heistheonewhobelongsattherightend/);
  await o.ctx.close();
});

test('a > b and c > b: "a > c" is explained by the other picture, named by its blue label, not by left or right; both truths are drawn', async () => {
  const o = await guessOn(LAPTOP, 'two-taller', (p) => p.locator('[data-opt="gt"]').click());
  assert.match(await capS(o.page), /asinthepicturemarkeda>c\.Buttheotherpicturefitsthefactstoo,andtherecistaller/);
  const blue = await o.page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).color === 'rgb(88, 196, 221)').map((e) => e.textContent.replace(/\s/g, '')));
  assert.ok(blue.includes('a>c') && blue.includes('a<c'), `blue truths: ${blue}`);
  await o.ctx.close();
});

test('a > b and b > c: "Can\'t tell" gets its own explanation; the rule is named next', async () => {
  const o = await guessOn(LAPTOP, 'chain', (p) => p.locator('[data-opt="cant"]').click());
  assert.match(await capS(o.page), /Thistimebstandsbetweenthem/);
  const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids[ids.indexOf('chain') + 1], 'transitive');
  await o.ctx.close();
});

test('x > 4: "2x < 8" gets its own explanation; the line turns into 2x > 8', async () => {
  const o = await guessOn(LAPTOP, 'times-two', (p) => p.locator('[data-opt="lt"]').click());
  assert.match(await capS(o.page), /Doublingcan’tturntheorderaround/);
  assert.match(await capS(o.page), /2x>8/);
  assert.ok((await labels(o.page)).includes('2x>8'), (await labels(o.page)).join(' '));
  await o.ctx.close();
});

test('the moving equations land: a > c after substitution, a + c > b + c after the blocks, ∡APC > ∡APB after which-part', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  for (const [id, want] of [['substitution', 'a>c'], ['add-two', 'c>d'], ['sweep', '∡APC>∡APB']]) {
    await goTo(page, await idx(page, id)); await settle(page);
    await page.waitForTimeout(200);
    assert.ok((await labels(page)).includes(want), `${id}: ${(await labels(page)).join(' ')}`);
  }
  // the substitution row and the sum row are each on the stage once: the copies that moved are gone
  await goTo(page, await idx(page, 'add')); await settle(page);
  await page.locator('[data-opt="ac"]').click(); await finishGuess(page);
  const ls = await labels(page);
  assert.equal(ls.filter((t) => t === 'a+c>b+c').length, 1, ls.join(' '));
  assert.equal(ls.filter((t) => t === 'a>b').length, 1, ls.join(' '));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('captions take the colors of the figure: a is gold, ∡APC periwinkle; never more than three tinted symbols', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'greater')); await settle(page);
  const colors = await page.evaluate(() => [...document.querySelectorAll('#caption [style*="color"]')].map((e) => getComputedStyle(e).color));
  assert.ok(colors.includes('rgb(240, 172, 95)') && colors.includes('rgb(238, 143, 198)'), colors.join(' '));
  const n = await page.evaluate(() => window.LESSON.beats.length);
  for (let i = 1; i < n; i++) {
    await goTo(page, i); await settle(page);
    const id = await page.evaluate(() => document.body.dataset.beatId);
    // one color per quantity, so the number of colors is the number of tinted symbols
    const k = await page.evaluate(() => new Set([...document.querySelectorAll('#caption [style*="color"]')].map((e) => getComputedStyle(e).color).filter((c) => c !== 'rgb(255, 255, 255)')).size);
    assert.ok(k <= 3, `${id}: ${k} tinted colors`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn, 7 = −4 + 11: the tempting "Both" gets its own explanation and a cross; "7 > −4 only" a check', async () => {
  let o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="both"]').click());
  const t = await capS(o.page);
  assert.match(t, /Notboth:7>11isfalse!/);
  assert.match(t, /needstheotherpartabove0,and−4isn’t/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="neg"]').click());
  assert.match(await capS(o.page), /11>0,so7>−4/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#83c167') || document.getElementById('hud').innerHTML.includes('rgb(131, 193, 103)')), 'a green check marks the right pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="eleven"]').click());
  assert.match(await capS(o.page), /7>11isfalse/);
  await o.ctx.close();
});

test('the lesson\'s own numbers: 12 = 3 + 9 gives two inequalities, x > 4 gives 2x > 8, the hook resolves with c > b', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(plain(g.example.learn), /12 = 3 \+ 9/); assert.match(plain(g.example.learn), /12 > 3 because 9 > 0, and 12 > 9 because 3 > 0/);
  assert.match(plain(g['your-turn'].learn), /7 = -4 \+ 11/);
  assert.match(plain(g['times-two'].learn), /x > 4/);
  assert.ok(!g['why-positive'] && !g['sort-1'] && !g.facts, 'the negative multiplier, the sorts and the facts are gone');
  await goTo(page, await idx(page, 'resolve')); await settle(page);
  assert.ok((await labels(page)).includes('c>b'), 'c > b is written over the pair');
  // after the swap the five customers stand tallest to shortest: 6.6, 6.0, 5.4, 4.8, 3.9
  const order = await page.evaluate(() => [...document.querySelectorAll('[data-cust]')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, h: r.height }; }).sort((a, b) => a.x - b.x).map((o) => o.h));
  for (let i = 1; i < order.length; i++) assert.ok(order[i] < order[i - 1], `slot ${i + 1} is shorter than slot ${i}`);
  await ctx.close();
});

test('first-timer order: each thing is shown before it is asked about, and each name comes after its picture', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('bar', 'out-of-place'); before('heights', 'greater'); before('greater', 'less'); before('less', 'both-ways'); before('both-ways', 'inequality');
  before('chain', 'transitive'); before('transitive', 'confess'); before('bars', 'three'); before('subtract', 'times-two'); before('times-two', 'multiply'); before('multiply', 'multiply-rule');
  before('angles', 'need'); before('need', 'split'); before('split', 'which-part'); before('which-part', 'sweep'); before('sweep', 'whole-part');
  before('example', 'your-turn'); before('your-turn', 'your-turn-why');
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap it\.|drag the marker\b/i);
  // the confession takes back what the pictures seemed to show
  const conf = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'confess').guide.learn);
  assert.match(plain(conf), /^I have to confess: these pictures only suggest a > c/);
  // the answer of the multiplication guess is never shown before it
  const early = await page.evaluate(() => { const bs = window.LESSON.beats; const k = bs.findIndex((b) => b.id === 'times-two'); return JSON.stringify(bs.slice(0, k).map((b) => b.guide.learn)); });
  assert.doesNotMatch(early, /2x > 8/);
  // exactly one your-turn beat
  assert.equal(ids.filter((x) => /your-turn$/.test(x)).length, 1);
  await ctx.close();
});

test('x > 4 comes before the letters: two bars x and 4, and nothing about doubling is said before the guess', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const k = ids.indexOf('times-two');
  assert.equal(ids[k - 1], 'subtract');
  const early = await page.evaluate((i) => JSON.stringify(window.LESSON.beats.slice(0, i).map((b) => b.guide)), k);
  assert.doesNotMatch(early, /2a|2\{a\}|doubl/i, 'no doubling before the guess');
  await goTo(page, k); await settle(page);
  const ls = await labels(page);
  assert.ok(ls.includes('x') && ls.includes('4') && ls.includes('x>4'), ls.join(' '));
  assert.ok(!ls.includes('a') && !ls.includes('b'), 'the a and b bars are gone: ' + ls.join(' '));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('multiply: c runs to 3, then 0.5, and ends at 1.5 (never 0); the bars, readout and ac > bc follow', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'multiply')); await settle(page);
  await page.waitForTimeout(200);
  const ls = await labels(page);
  for (const s of ['c=1.5', 'ac', 'bc', 'ac>bc']) assert.ok(ls.includes(s), `shows ${s}: ${ls.join(' ')}`);
  const g = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'multiply-rule').guide.learn);
  assert.match(plain(g), /stated only for a positive c/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('no props the scene lacks: no glass at the bar, no stars over the watchers', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)) + JSON.stringify(window.GUIDE_SUMMARY || {}));
  assert.doesNotMatch(all, /glass|stars/i);
  const bar = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'bar').guide.learn);
  assert.match(bar, /^In a New Yorker cartoon, a bartender/);
  await goTo(page, await idx(page, 'teaser')); await settle(page);
  // the teaser draws the ground, its hatching, two watchers, the saucer and two lines of sight, and no dots
  assert.equal(await page.evaluate(() => document.querySelectorAll('#world circle').length), 0);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('a takeaway beat states the properties on screen, between the resolve and the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await page.evaluate(() => document.body.innerText.replace(/\s+/g, ''));
  for (const s of ['Three possibilities', 'Transitive: if a > b and b > c, then a > c.', 'Substitution', 'keeps the order', 'adding the bigger number to the bigger side', 'by a positive number keeps the order', 'Whole greater than its part', 'Transitive, addition and subtraction work with < too: read each < from the right.']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  assert.ok(!t.includes('negative'), 'no negative multiplier');
  // the narration names both conditions
  const learn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'takeaway').guide.learn);
  assert.match(learn, /positive multiplier/); assert.match(learn, /other part above 0/); assert.match(learn, /turns a true inequality into another true one/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the rules with <: all four pairs, both addition properties included, are on screen', async () => {
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    await goTo(page, await idx(page, 'less-too')); await settle(page);
    const t = await page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => e.textContent.replace(/\s/g, '')).join('|'));
    for (const s of ['a+c>b+d', 'a+c<b+d', 'a+c>b+c', 'a+c<b+c', 'a−c>b−c', 'a−c<b−c', 'a>c.', 'a<c.']) assert.ok(t.includes(s), `${vp.width}: shows ${s}`);
    const g = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'less-too').guide.learn);
    assert.match(plain(g), /The transitive, addition and subtraction properties work with < too: read each < from the right/);
    assert.ok(t.includes('b>a'), 'a < b turns around into b > a');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
