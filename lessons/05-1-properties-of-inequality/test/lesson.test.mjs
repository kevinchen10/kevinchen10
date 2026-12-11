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
const text = (page, sel) => page.evaluate((s) => document.querySelector(s).textContent.trim(), sel);
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
// the caption without KaTeX's hidden MathML copy, all white space removed (KaTeX spaces relations with margins, not spaces)
const capS = (page) => page.evaluate(() => { const c = document.querySelector('#caption').cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((e) => e.remove()); return c.textContent.replace(/\s+/g, ''); });
// guide text without its $ signs and TeX commands, as a reader sees it
const plain = (s) => s.replace(/\$([^$]*)\$/g, '$1').replace(/\\[a-z]+ ?/g, '').replace(/[{}]/g, '');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
const SORTS = {
  'sort-1': [['c1', 'trans'], ['c2', 'add'], ['c3', 'whole']],
  'sort-2': [['c1', 'subst'], ['c2', 'three'], ['c3', 'mult']],
};
async function sortCards(page, pairs) {
  for (const [c, b] of pairs) { await page.locator(`[data-card="${c}"]`).first().dragTo(page.locator(`[data-bin="${b}"]`).first()); await page.waitForTimeout(500); }
}
// make any guess at all on the current beat
async function anyGuess(page, id) {
  if (SORTS[id]) await sortCards(page, SORTS[id]);
  else if (id === 'out-of-place') await page.locator('[data-cust="k4"]').click();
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
  assert.equal(beats.length, 37);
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

test('the hook: the little man is right; his taller neighbor gets its own explanation', async () => {
  let o = await guessOn(LAPTOP, 'out-of-place', (p) => p.locator('[data-cust="k3"]').click());
  assert.match(await capS(o.page), /Yes,thelittleman\.Heisshorterthanthemanonhisright/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'out-of-place', (p) => p.locator('[data-cust="k4"]').click());
  const t = await capS(o.page);
  assert.match(t, /tallerthanthelittlemanbesidehim/); assert.match(t, /belongsatthefarright/);
  await o.ctx.close();
});

test('a > b and c > b: "a > c" is explained by the second picture; both truths are drawn', async () => {
  const o = await guessOn(LAPTOP, 'two-taller', (p) => p.locator('[data-opt="gt"]').click());
  assert.match(await capS(o.page), /rightpicturefitsthefactstoo,andtherecistaller/);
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

test('times −1: the wrong pick is told that −5 lies left of −4; the points end at −5 and −4', async () => {
  const o = await guessOn(LAPTOP, 'why-positive', (p) => p.locator('[data-opt="gt"]').click());
  assert.match(await capS(o.page), /−5liesleftof−4,andleftmeanssmaller:−5<−4/);
  const labels = await o.page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => e.textContent.replace(/\s/g, '')));
  assert.ok(labels.includes('−5') && labels.includes('−4'), labels.join(' '));
  await o.ctx.close();
});

test('the facts about T, R, A, C, K: substitution gets its own explanation; facts 2 and 3 are right', async () => {
  let o = await guessOn(LAPTOP, 'facts', (p) => p.locator('[data-opt="s14"]').click());
  assert.match(await capS(o.page), /Facts1and4giveTK>RA\+AK,adifferentclaim/);
  assert.match(await capS(o.page), /RA<CKandCK<TR:transitive/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'facts', (p) => p.locator('[data-opt="t23"]').click());
  assert.match(await capS(o.page), /RA<CKandCK<TR:CKlinksthem/);
  // the blue line on screen spells the chain out instead of writing RA < CK < TR
  const blue = await o.page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => e.textContent.replace(/\s/g, '')));
  assert.ok(blue.some((t) => t.includes('RA<CKandCK<TR,soRA<TR')), blue.join(' | '));
  assert.ok(!blue.some((t) => t.includes('RA<CK<TR')));
  await o.ctx.close();
});

test('the sorts: all cards in the right bins say 3 of 3 right', async () => {
  for (const id of ['sort-1', 'sort-2']) {
    const o = await guessOn(LAPTOP, id, (p) => sortCards(p, SORTS[id]));
    assert.match(await o.page.evaluate(() => document.body.innerText), /3 of 3 right/);
    await o.ctx.close();
  }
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

test('the lesson\'s own numbers: 12 = 3 + 9 gives two inequalities, the hook resolves to a chain of >', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(plain(g.example.learn), /12 = 3 \+ 9/); assert.match(plain(g.example.learn), /12 > 3 because 9 > 0, and 12 > 9 because 3 > 0/);
  assert.match(plain(g['your-turn'].learn), /7 = -4 \+ 11/);
  assert.match(plain(g['why-positive'].learn), /5 > 4 by -1/);
  assert.match(g.facts.answer, /Facts 2 and 3, transitive/);
  await goTo(page, await idx(page, 'resolve')); await settle(page);
  // after the walk the five customers stand tallest to shortest: 6.6, 6.0, 5.4, 4.8, 3.9
  const order = await page.evaluate(() => [...document.querySelectorAll('[data-cust]')].map((e) => { const r = e.getBoundingClientRect(); return { x: r.left, h: r.height }; }).sort((a, b) => a.x - b.x).map((o) => o.h));
  for (let i = 1; i < order.length; i++) assert.ok(order[i] < order[i - 1], `slot ${i + 1} is shorter than slot ${i}`);
  await ctx.close();
});

test('first-timer order: each thing is shown before it is asked about, and each name comes after its picture', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('bar', 'out-of-place'); before('heights', 'greater'); before('greater', 'less'); before('less', 'both-ways'); before('both-ways', 'inequality');
  before('chain', 'transitive'); before('transitive', 'confess'); before('bars', 'three'); before('multiply', 'multiply-rule'); before('multiply-rule', 'why-positive');
  before('angles', 'split'); before('split', 'which-part'); before('which-part', 'whole-part'); before('whole-part', 'sort-1'); before('facts-intro', 'facts');
  before('example', 'your-turn'); before('your-turn', 'your-turn-why');
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /tap your answer|tap it\.|drag the marker\b/i);
  // the confession takes back what the pictures seemed to show
  const conf = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'confess').guide.learn);
  assert.match(plain(conf), /^I have to confess: these pictures only suggest a > c/);
  // the multiplication example used later in a sort is never shown before it
  const early = await page.evaluate(() => { const bs = window.LESSON.beats; const k = bs.findIndex((b) => b.id === 'sort-2'); return JSON.stringify(bs.slice(0, k).map((b) => b.guide.learn)); });
  assert.doesNotMatch(early, /2x > 8/);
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
  for (const s of ['Three possibilities', 'Transitive: if a > b and b > c, then a > c.', 'Substitution', 'keeps the order', 'adding the bigger number to the bigger side', 'a negative one flips it', 'Whole greater than its part', 'Transitive, addition and subtraction work with < too']) assert.ok(t.includes(s.replace(/\s+/g, '')), `takeaway says ${s}`);
  // the narration names both traps
  const learn = await page.evaluate(() => window.LESSON.beats.find((b) => b.id === 'takeaway').guide.learn);
  assert.match(learn, /negative multiplier/); assert.match(learn, /part below 0/);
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
    assert.match(g, /both addition/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('on a phone the sort bins keep their titles at 12 px or more, and their whole names for a screen reader', async () => {
  for (const id of ['sort-1', 'sort-2']) {
    const { ctx, page, errors } = await open(PHONE, '?mode=learn');
    await goTo(page, await idx(page, id)); await settle(page);
    const px = await page.evaluate(() => [...document.querySelectorAll('[data-bin]')].map((b) => {
      const r = b.getBoundingClientRect();
      const hd = [...document.querySelectorAll('.lbl.text')].filter((e) => { const q = e.getBoundingClientRect(); return q.top >= r.top - 1 && q.top <= r.top + r.height / 2 && q.left >= r.left - 1 && q.right <= r.right + 1; });
      return { name: b.getAttribute('aria-label'), px: hd.length ? parseFloat(getComputedStyle(hd[0]).fontSize) : 0 };
    }));
    for (const b of px) {
      assert.ok(b.px >= 12, `${id}: ${b.name} title is ${b.px} px`);
      assert.doesNotMatch(b.name, /- /, `${id}: ${b.name}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});
