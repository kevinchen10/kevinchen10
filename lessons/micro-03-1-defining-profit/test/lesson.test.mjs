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
const base = mkdtempSync(join(tmpdir(), 'micro31-'));
const tmp = join(base, 'micro-03-1-defining-profit'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
symlinkSync(join(here, '..', 'shared'), join(base, 'shared')); // "../shared/src/micro.js" resolves from the folder
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 30;
const code = (...c) => String.fromCharCode(...c);
// the course book's author, publisher and number words, built from char codes so this file never spells them
const FORBIDDEN = new RegExp([code(107, 114, 117, 103, 109, 97, 110), code(109, 97, 114, 103, 97, 114, 101, 116, 32, 114, 97, 121), code(100, 97, 118, 105, 100, 32, 97, 110, 100, 101, 114, 115, 111, 110),
  code(114, 111, 98, 105, 110, 32, 119, 101, 108, 108, 115), code(119, 111, 114, 116, 104, 32, 112, 117, 98, 108, 105, 115, 104, 101, 114, 115), code(98, 102, 119) + '\\b',
  'module \\d', 'table \\d', 'figure \\d', 'exercise \\d', 'section \\d'].join('|'), 'i');
const ORDER = ['quote', 'crossroads', 'college-bills', 'hook-guess', 'cafe', 'profit-define', 'explicit', 'depreciation', 'acct-guess', 'acct-name', 'confess',
  'opp-cost', 'implicit', 'capital', 'sort-guess', 'econ-guess', 'econ-reveal', 'usually-less', 'loss-means', 'case2-guess', 'case-sweep', 'normal-guess',
  'normal-name', 'signals', 'your-turn', 'your-turn-why', 'resolve', 'resolve-why', 'takeaway', 'teaser'];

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
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
// the caption as a reader sees it: every amount is a little formula (a $ pair would otherwise open math), so the MathML copy
// KaTeX adds for screen readers is dropped and the word joiners the player adds before punctuation are removed
const captionOf = (page) => page.evaluate(() => { const c = document.querySelector('#caption .cap').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\u2060\u200b]/g, '').replace(/\s+/g, ' ').trim(); });
// the KaTeX labels on stage as plain text without spaces (the MathML copy removed)
const lbl = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, ''); }));
const hasL = async (page, s) => { const t = await lbl(page); assert.ok(t.some((x) => x.includes(s)), `${s} not in ${t.join('|')}`); };
const at = async (page, id) => { await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(300); };
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML + document.getElementById('labels').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
async function sortWith(vp, bins) {
  const o = await open(vp, '?mode=learn');
  await at(o.page, 'sort-guess');
  for (const b of bins) { await o.page.locator(`[data-bin="${b}"]`).first().click(); await o.page.waitForTimeout(250); }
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Defining Profit');
  assert.equal(await page.title(), 'Defining Profit');
  await ctx.close();
});

test('no visible text names the book, its author, its publisher or a module, table, figure or exercise number', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, FORBIDDEN);
  for (let i = 0; i < BEATS; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), FORBIDDEN, `beat ${i}`);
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
      if (id === 'sort-guess') continue; // the sorter's captions are tried in the sort test below
      if (await page.evaluate(() => document.body.dataset.mode === 'asking')) {
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt]')].map((e) => e.dataset.opt));
        for (const o of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(`[data-opt="${o}"]`).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${o}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('first-timer order: the beats, one confession, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const guides = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  assert.equal(guides.filter((g) => /I have to confess/.test(g.learn || '')).length, 1);
  assert.match(guides[ids.indexOf('confess')].learn, /^I have to confess/);
  const all = JSON.stringify(guides);
  assert.doesNotMatch(all, /tap your (answer|guess)/i);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled|programme|favour|honour/i);
  await ctx.close();
});

test('the opening guess is held: saved at once, judged at the end against $54,500 with its own words', async () => {
  for (const [opt, re] of [['all', /^You picked \$54,500: right/], ['bills', /^You picked \$19,500/], ['pay', /^You picked \$35,000/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-guess', opt);
    assert.match(await captionOf(page), /^Saved\. We'll learn how economists count costs/);
    await at(page, 'resolve');
    assert.match(await captionOf(page), re);
    await hasL(page, '$54,500');
    assert.equal(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), true);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the accountant\'s profit: $35,000; each wrong pick gets its own reason and the ledger fills in', async () => {
  for (const [opt, re] of [['a40', /^\$40,000 leaves out the equipment/], ['a45', /^The \$5,000 of wear is a cost/], ['a35', /^Right: \$100,000 − \$60,000 − \$5,000 = \$35,000/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'acct-guess', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, 'Profit=$35,000');
    assert.equal(await red(page), false, 'no red on a guess that is not the your turn');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'acct-name');
  assert.match(await bodyText(page), /Total revenue minus explicit costs and depreciation/);
  await hasL(page, 'Accountingprofit=$35,000');
  await ctx.close();
});

test('the confession takes back "profitable"; the card shrinks to the corner', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'acct-name');
  assert.match(await captionOf(page), /the restaurant is profitable/);
  await at(page, 'confess');
  assert.match(await captionOf(page), /^I have to confess: calling it profitable skipped some costs/);
  await hasL(page, 'profitable');
  await ctx.close();
});

test('the sort: Continue opens only when all five cards are placed; the key and each wrong reason', async () => {
  const o = await open(LAPTOP, '?mode=learn');
  await at(o.page, 'sort-guess');
  assert.equal(await nextLocked(o.page), true);
  for (const b of ['explicit', 'explicit', 'explicit', 'implicit']) { await o.page.locator(`[data-bin="${b}"]`).first().click(); await o.page.waitForTimeout(250); }
  assert.equal(await nextLocked(o.page), true);
  await o.page.locator('[data-bin="implicit"]').first().click(); await o.page.waitForTimeout(250);
  assert.equal(await nextLocked(o.page), false);
  await finishGuess(o.page);
  assert.match(await captionOf(o.page), /^Right: food, wages and rent are paid out in money/);
  assert.deepEqual(o.errors, []);
  await o.ctx.close();
  const cases = [[['explicit', 'explicit', 'implicit', 'implicit', 'implicit'], /^Rent is money paid to a landlord/],
    [['explicit', 'explicit', 'explicit', 'explicit', 'implicit'], /^No one bills her for the interest or the chef pay/],
    [['implicit', 'explicit', 'explicit', 'implicit', 'implicit'], /^Food, supplies and wages are paid out in money/]];
  for (const [bins, re] of cases) {
    const w = await sortWith(LAPTOP, bins);
    assert.match(await captionOf(w.page), re);
    await w.ctx.close();
  }
  for (const [bins] of cases) { const w = await sortWith(PHONE, bins); assert.ok((await lines(w.page, '#caption')) <= 3); await w.ctx.close(); }
});

test('economic profit: the guess, then the reveal writes −$2,000 = $35,000 − $37,000', async () => {
  for (const [opt, re] of [['p1k', /^\$1,000 takes off the chef pay but not the \$3,000 of interest/], ['p35k', /^\$35,000 counts only money paid out/], ['m2k', /^Right: \$35,000 − \$3,000 − \$34,000 = −\$2,000/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'econ-guess', opt);
    assert.match(await captionOf(page), re);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'econ-reveal');
  await hasL(page, 'Economicprofit=−$2,000');
  await hasL(page, '−$2,000=$35,000−$37,000');
  await hasL(page, '$37,000=$3,000+$34,000');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the loss, then $30,000 of chef pay: each wrong pick has its reason; the sweep ends at $30,000 and $2,000', async () => {
  for (const [opt, re] of [['m2', /^The chef pay she gives up fell by \$4,000/], ['p6', /^It rises by \$4,000 from −\$2,000, not from \$2,000/], ['p2', /^Right: \$35,000 − \$3,000 − \$30,000 = \$2,000/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'case2-guess', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, 'Chefpaygivenup=$30,000');
    await hasL(page, 'Economicprofit=$2,000');
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'case-sweep');
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await hasL(page, 'Chefpaygivenup=$30,000');
  await hasL(page, 'Economicprofit=$2,000');
  await hasL(page, 'stayopen');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('zero economic profit: the sweep stops at $32,000 and $0; the guess and the name', async () => {
  for (const [opt, re] of [['close', /^Zero economic profit isn't zero money/], ['depends', /^Her accounting profit is \$35,000 here/], ['stay', /^Right: \$0 means her time and equipment earn exactly/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'normal-guess', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, 'Chefpaygivenup=$32,000');
    await hasL(page, 'Economicprofit=$0');
    await ctx.close();
  }
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  await at(page, 'normal-name');
  assert.match(await bodyText(page), /An economic profit of zero/);
  await at(page, 'signals');
  assert.match(await bodyText(page), /Below zero: another use would pay more/);
  await ctx.close();
});

test('your turn: $500 and $484; the tempting $500 and $500 gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'e');
  assert.match(await captionOf(a.page), /^Close, but something you give up is missing\. Next beat: why \$500 is the tempting answer/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /^\$500 is tempting because you pay nothing for your time/);
  await hasL(a.page, '$500−$16=$484');
  await hasL(a.page, '2×$8=$16');
  await a.ctx.close();
  for (const [opt, re] of [['a', /^\$1,000 is the revenue\. The shirts cost \$500 to make/], ['d', /^Swapped: accounting profit counts only money paid out/]]) {
    const { ctx, page } = await guessWith(LAPTOP, 'your-turn', opt);
    assert.match(await captionOf(page), re);
    assert.ok(await red(page));
    await ctx.close();
  }
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'c');
  assert.match(await captionOf(page), /^Right: \$1,000 − \$500 = \$500 accounting profit\. Two hours at \$8 is \$16/);
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('back to college: the bills, the pay and the total move into $19,500 + $35,000 = $54,500', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'resolve');
  await hasL(page, '$19,500+$35,000=$54,500');
  await at(page, 'resolve-why');
  assert.match(await captionOf(page), /^The cost nobody bills you for is the biggest part/);
  assert.match(await bodyText(page), /more than all the bills/);
  assert.deepEqual(errors, []);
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
  for (const s of ['Explicit costs are paid in money', 'Accounting profit = revenue', 'Economic profit = accounting profit', 'normal profit']) assert.ok(t.includes(s), `${s} in ${t}`);
  await at(page, 'teaser');
  await hasL(page, '$18abushel');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('on a phone the sketch steps aside once the ledger grows, and nothing scrolls sideways', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  for (const id of ['crossroads', 'cafe', 'explicit', 'acct-guess', 'econ-reveal', 'case-sweep', 'your-turn', 'resolve', 'teaser']) {
    await at(page, id);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${id} scrolls sideways`);
  }
  assert.deepEqual(errors, []);
  await ctx.close();
});
