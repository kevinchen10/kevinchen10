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
      assert.ok(b.g.learn.length <= 145, `${b.id} learn is ${b.g.learn.length} characters`);
      assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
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
  const re = /jacobs|harold|exercise \d/i;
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
  assert.match(await text(o.page, '#caption'), /Yes, the little man\. He is shorter than the man on his right/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'out-of-place', (p) => p.locator('[data-cust="k4"]').click());
  const t = await text(o.page, '#caption');
  assert.match(t, /taller than the little man beside him/); assert.match(t, /belongs at the far right/);
  await o.ctx.close();
});

test('a > b and c > b: "a > c" is explained by the second picture; both truths are drawn', async () => {
  const o = await guessOn(LAPTOP, 'two-taller', (p) => p.locator('[data-opt="gt"]').click());
  assert.match(await text(o.page, '#caption'), /right picture fits the facts too, and there c is taller/);
  const blue = await o.page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).color === 'rgb(88, 196, 221)').map((e) => e.textContent.replace(/\s/g, '')));
  assert.ok(blue.includes('a>c') && blue.includes('a<c'), `blue truths: ${blue}`);
  await o.ctx.close();
});

test('a > b and b > c: "Can\'t tell" gets its own explanation; the rule is named next', async () => {
  const o = await guessOn(LAPTOP, 'chain', (p) => p.locator('[data-opt="cant"]').click());
  assert.match(await text(o.page, '#caption'), /This time b stands between them/);
  const ids = await o.page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.equal(ids[ids.indexOf('chain') + 1], 'transitive');
  await o.ctx.close();
});

test('times −1: the wrong pick is told that −5 lies left of −4; the points end at −5 and −4', async () => {
  const o = await guessOn(LAPTOP, 'why-positive', (p) => p.locator('[data-opt="gt"]').click());
  assert.match(await text(o.page, '#caption'), /−5 lies left of −4 on the line: −5 < −4/);
  const labels = await o.page.evaluate(() => [...document.querySelectorAll('.lbl')].map((e) => e.textContent.replace(/\s/g, '')));
  assert.ok(labels.includes('−5') && labels.includes('−4'), labels.join(' '));
  await o.ctx.close();
});

test('the facts about T, R, A, C, K: substitution gets its own explanation; facts 2 and 3 are right', async () => {
  let o = await guessOn(LAPTOP, 'facts', (p) => p.locator('[data-opt="s14"]').click());
  assert.match(await text(o.page, '#caption'), /Those give TK > RA \+ AK/);
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'facts', (p) => p.locator('[data-opt="t23"]').click());
  assert.match(await text(o.page, '#caption'), /RA < CK and CK < TR: CK links them/);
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
  const t = await text(o.page, '#caption');
  assert.match(t, /Not both: 7 > 11 is false!/);
  assert.match(t, /needs the other part above 0, and −4 isn’t/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#fc6255') || document.getElementById('hud').innerHTML.includes('rgb(252, 98, 85)')), 'a red cross marks the wrong pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="neg"]').click());
  assert.match(await text(o.page, '#caption'), /11 > 0, so 7 > −4/);
  assert.ok(await o.page.evaluate(() => document.getElementById('hud').innerHTML.includes('#83c167') || document.getElementById('hud').innerHTML.includes('rgb(131, 193, 103)')), 'a green check marks the right pick');
  await o.ctx.close();
  o = await guessOn(LAPTOP, 'your-turn', (p) => p.locator('[data-opt="eleven"]').click());
  assert.match(await text(o.page, '#caption'), /7 > 11 is false/);
  await o.ctx.close();
});

test('the lesson\'s own numbers: 12 = 3 + 9 gives two inequalities, the hook resolves to a chain of >', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  assert.match(g.example.learn, /12 = 3 \+ 9/); assert.match(g.example.learn, /12 > 3 because 9 > 0, and 12 > 9 because 3 > 0/);
  assert.match(g['your-turn'].learn, /7 = −4 \+ 11/);
  assert.match(g['why-positive'].learn, /5 > 4 by −1/);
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
  assert.match(conf, /^I have to confess: these pictures only suggest a > c/);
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
  const t = await page.evaluate(() => document.body.innerText.replace(/\u00a0/g, ' '));
  for (const s of ['Three possibilities', 'Transitive: if a > b and b > c, then a > c.', 'Substitution', 'keeps the order', 'a negative one flips it', 'Whole greater than its part', 'work with < too']) assert.ok(t.includes(s), `takeaway says ${s}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
