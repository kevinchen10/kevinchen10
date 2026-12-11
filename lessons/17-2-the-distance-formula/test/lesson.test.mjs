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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch17l2-')), '17-2-the-distance-formula'); // the quote is looked up by folder name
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'The Distance Formula');
  assert.equal(await page.title(), 'The Distance Formula');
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
const ORDER = ['quote', 'throw', 'throw-guess', 'plane-on', 'need', 'legs-court', 'leg-lengths', 'idea', 'general', 'subscripts', 'perps', 'pyth-eq',
  'why-equal', 'swap-in', 'feet-coords', 'ruler-legs', 'bars', 'bars-go', 'root', 'card', 'any-pair', 'your-turn', 'your-turn-why',
  'back-court-x', 'back-court-y', 'subtract', 'square-add', 'resolve', 'takeaway', 'teaser'];
const tapGuess = async (page, feet) => { await tapWorld(page, [-12 + 1.2 * feet, -4.6]); await finishGuess(page); };

test('the held guess: a tap on the number line is saved, and the end judges it against 15.3 feet with its own words', async () => {
  for (const [feet, re] of [[15.5, /^Your guess was within a foot: well judged/], [18, /^Your guess was near 18, which is 15 \+ 3/],
    [12, /^Your guess was less than the 15 feet across the floor/], [17, /^Your guess was a little long/],
    [22, /^Your guess was more than 18 feet, the two legs walked one after the other/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await at(page, 'throw-guess');
    await tapGuess(page, feet);
    assert.match(await captionOf(page), /^Saved\. Coordinates will find the true distance/);
    await at(page, 'resolve');
    assert.match(await captionOf(page), re);
    await hasL(page, 'AB≈15.3');
    await hasL(page, String(feet));
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the court: A(0, 7) and B(15, 10); the legs are 15 and 3, and each wrong pick gets its own reason', async () => {
  for (const [opt, re] of [['l15_10', /^10 is the basket's height above the floor/], ['l15_17', /^17 is 7 \+ 10/], ['l15_3', /^Right: across, from x.*is 15 feet; up, from height 7 to height 10, is 3 feet\./]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'leg-lengths', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, 'A(0,7)');
    await hasL(page, 'B(15,10)');
    const t = await lbl(page);
    assert.ok(t.includes('15') && t.includes('3'), `the legs read 15 and 3: ${t.join('|')}`);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page } = await guessWith(LAPTOP, 'idea', 'ineq');
  assert.match(await captionOf(page), /^That one only says AB is less than 15 \+ 3/);
  await ctx.close();
});

test('the proof: each rewrite of the equation, from the Pythagorean Theorem to the Distance Formula', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const steps = [['pyth-eq', 'P1P22=QP22+P1Q2'], ['swap-in', 'P1P22=EF2+GH2'], ['ruler-legs', 'P1P22=∣x2−x1∣2+∣y2−y1∣2'],
    ['bars-go', 'P1P22=(x2−x1)2+(y2−y1)2'], ['root', 'P1P2=(x2−x1)2+(y2−y1)2']];
  for (const [id, s] of steps) { await at(page, id); await hasL(page, s); }
  await at(page, 'why-equal');
  await hasL(page, 'QP2=EF?');
  await at(page, 'feet-coords');
  for (const s of ['x1', 'x2', 'y1', 'y2']) assert.ok((await lbl(page)).includes(s), `${s} at a foot`);
  await at(page, 'card');
  assert.match(await bodyText(page), /The Distance Formula/);
  assert.deepEqual(errors, []);
  await ctx.close();
  const a = await guessWith(LAPTOP, 'why-equal', 'isos');
  assert.match(await captionOf(a.page), /^No triangle here has two equal sides/);
  await hasL(a.page, 'QP2=EF');
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'bars', 'diff');
  assert.match(await captionOf(b.page), /^\(−3\)2 = \(−3\)\(−3\) = 9|a negative times a negative is positive/);
  await hasL(b.page, '∣−3∣2=(−3)2=9');
  await b.ctx.close();
});

test('any two points: Continue opens after three moves with a point outside quadrant I; the readout follows', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'any-pair');
  assert.equal(await nextLocked(page), true);
  await hasL(page, '41≈6.40');
  await dragWorld(page, [2, 6], [3, 5]);
  await dragWorld(page, [7, 2], [6, 1]);
  await dragWorld(page, [3, 5], [4, 6]);
  assert.equal(await nextLocked(page), true, 'three moves, all in quadrant I');
  assert.match(await bodyText(page), /moves: 3 of 3\s+○ a point outside quadrant I/);
  await dragWorld(page, [4, 6], [1, -3]);
  assert.equal(await nextLocked(page), false);
  // P₁(1, −3), P₂(6, 1): the differences 5 and 4, the distance √41
  await hasL(page, 'P1=(1,−3)');
  await hasL(page, '41≈6.40');
  assert.match(await captionOf(page), /^Negative differences don't matter: their squares are never negative/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: J, K, L lie on one line; the tempting "yes" gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'yes');
  assert.match(await captionOf(a.page), /^Tempting: three points usually do make a triangle\. Add JK \+ KL and compare it with JL/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  // the formula at work: the differences, squared and added, then the root in simple radical form
  for (const s of ['JK=32+(−2)2=13', 'KL=62+(−4)2=52=213', 'JL=92+(−6)2=117=313']) await hasL(a.page, s);
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /^Three points usually make a triangle, but here JK \+ KL = JL exactly\. In a triangle two sides add to more \(Triangle Inequality Theorem\)\./);
  await hasL(a.page, 'JK+KL=13+213=313=JL');
  for (const s of ['J(−2,5)', 'K(1,3)', 'L(7,−1)']) await hasL(a.page, s);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'right');
  assert.match(await captionOf(b.page), /^Test it: JK² \+ KL² = 13 \+ 52 = 65, not JL² = 117/);
  await b.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'no');
  assert.match(await captionOf(page), /^Right: JK \+ KL = /);
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('back on the court: 15 and 0, then 10 and 7 go in; AB = √234', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await at(page, 'back-court-x');
  await hasL(page, 'AB=(15−0)2+(y2−y1)2');
  await at(page, 'back-court-y');
  await hasL(page, 'AB=(15−0)2+(10−7)2');
  await at(page, 'subtract');
  await hasL(page, 'AB=152+32');
  await at(page, 'square-add');
  await hasL(page, 'AB=234');
  await hasL(page, '152+32=225+9=234');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: the beats, no confession, no vague directions, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  assert.deepEqual(ids, ORDER);
  const all = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(all, /I have to confess/);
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
  for (const s of ['The distance between', 'Pythagorean Theorem', 'Signs and order don']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
