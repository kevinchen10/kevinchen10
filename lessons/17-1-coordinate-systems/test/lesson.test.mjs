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
const tmp = join(mkdtempSync(join(tmpdir(), 'ch17l1-')), '17-1-coordinate-systems'); // the quote is looked up by folder name
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(here, '..', 'shared', 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 33;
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
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Coordinate Systems');
  assert.equal(await page.title(), 'Coordinate Systems');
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
const ORDER = ['quote', 'map', 'how-many', 'ruler', 'line-dist', 'abs', 'abs-step', 'one-dim', 'spot-above', 'enough', 'slide-spot', 'need-second', 'y-axis', 'axes',
  'origin', 'drop-x', 'drop-y', 'two-numbers', 'coords-def', 'write', 'order', 'negatives', 'plot-b', 'quadrants', 'which-quadrant', 'signs', 'sign-chart',
  'on-axis', 'your-turn', 'your-turn-why', 'resolve', 'takeaway', 'teaser'];

test('the number line: the points at −2 and 3 are 5 apart, |3 − (−2)| becomes |3 + 2| = 5; each wrong pick has its own reason', async () => {
  for (const [opt, re] of [['d1', /^1 is 3 − 2, which forgets that −2 is left of 0/], ['dm5', /^A distance is never negative/], ['d5', /^Right: 2 steps from −2 to 0, then 3 more to 3/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'line-dist', opt);
    assert.match(await captionOf(page), re);
    await hasL(page, '5');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'abs');
  await hasL(page, '∣3−(−2)∣');
  await at(page, 'abs-step');
  await hasL(page, '∣3+2∣=5');
  assert.match(await captionOf(page), /^Subtracting −2 is the same as adding 2/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('no hint before a guess: line-dist shows no teal until the reveal; the order question loses its ? once answered', async () => {
  const teal = (page) => page.evaluate(() => { const h = (document.getElementById('direction').innerHTML + document.getElementById('caption').innerHTML).toLowerCase(); return h.includes('#5cd0b3') || h.includes('rgb(92, 208, 179)'); });
  const t = await open(LAPTOP, '?mode=teach');
  await at(t.page, 'line-dist');
  assert.equal(await teal(t.page), false, 'the direction "Tap 5, 1 or −5 below." carries no teal before the guess');
  assert.deepEqual(t.errors, []);
  await t.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'order', 'diff');
  assert.match(await captionOf(page), /^Right: \(4, 3\) is 4 across and 3 up, a different spot\. Order matters, so we agree/);
  const l = await lbl(page);
  assert.ok(l.some((x) => x === '(4,3)'), `(4,3) without ? in ${l.join('|')}`);
  assert.ok(!l.some((x) => x.includes('?')), `no ? left in ${l.join('|')}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the held guess: saved at the start, judged once both feet are found, with a reason for each pick', async () => {
  for (const [opt, re] of [['n1', /^One number fixed only the foot, 3/], ['n3', /^Three is one too many here/], ['n2', /^You said two numbers: right/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'how-many', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await at(page, 'two-numbers');
    assert.match(await captionOf(page), re);
    assert.ok(await page.evaluate((o) => !!document.querySelector(`[data-opt="${o}"]`), opt), 'the saved guess is back in its box');
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the sliding spot: its foot stays at 3, and Continue opens only after 3 heights with one below the line', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'slide-spot');
  assert.equal(await nextLocked(page), true);
  await hasL(page, 'foot=3');
  await dragWorld(page, [3, 4], [3, 1]);
  await dragWorld(page, [3, 1], [3, 2.5]);
  await dragWorld(page, [3, 2.5], [3, 3.5]);
  assert.equal(await nextLocked(page), true, 'three heights, none below the line');
  assert.match(await bodyText(page), /heights: 3 of 3\s+○ one below the line/);
  await dragWorld(page, [3, 3.5], [3, -3]);
  assert.equal(await nextLocked(page), false);
  await hasL(page, 'foot=3');
  assert.match(await captionOf(page), /^Every height gives the same foot, 3/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the spot is A(3, 4): the feet 3 and 4 fly into the label; (4, 3) is a different point', async () => {
  const a = await guessWith(LAPTOP, 'drop-y', 'y7');
  assert.match(await captionOf(a.page), /^7 is 3 \+ 4, but the feet aren't added/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'order', 'same');
  assert.match(await captionOf(b.page), /^Same numbers, different order, different place/);
  await hasL(b.page, '(4,3)');
  await b.ctx.close();
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'write');
  await hasL(page, 'A(3,4)');
  await at(page, 'coords-def');
  assert.match(await bodyText(page), /Coordinates/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('B(−5, 2): a right tap, the swapped tap and another tap each get their own words; B is in quadrant II', async () => {
  for (const [p, re] of [[[-5, 2], /^Right: 5 to the left of O, then 2 up/], [[2, -5], /^That's the point with the numbers swapped/], [[1, 1], /^B is 5 to the left of O, since its x-coordinate is −5/]]) {
    const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
    await at(page, 'plot-b');
    await tapWorld(page, p);
    await finishGuess(page);
    assert.match(await captionOf(page), re);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
  const { ctx, page } = await guessWith(LAPTOP, 'which-quadrant', 'q1');
  assert.match(await captionOf(page), /^I is the upper right/);
  await ctx.close();
});

test('the signs: Continue opens once P has been in all four quadrants; the readout names the quadrant', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await at(page, 'signs');
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2, 3], [-3, 4]);
  await hasL(page, 'quadrant=II');
  await dragWorld(page, [-3, 4], [-3, -2]);
  await hasL(page, 'quadrant=III');
  await dragWorld(page, [-3, -2], [2, -3]);
  assert.equal(await nextLocked(page), true);
  await dragWorld(page, [2, -3], [4, 1]);
  assert.equal(await nextLocked(page), false);
  assert.match(await bodyText(page), /quadrants: 4 of 4/);
  await at(page, 'sign-chart');
  const t = (await lbl(page)).join('|');
  for (const s of ['(+,+)', '(−,+)', '(−,−)', '(+,−)']) assert.ok(t.includes(s), `${s} in ${t}`);
  await at(page, 'on-axis');
  await hasL(page, '(0,−2)');
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: y-coordinate 0 is the x-axis; the tempting y-axis gets a red cross and its own explanation beat', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'yaxis');
  assert.match(await captionOf(a.page), /^Tempting, since the letters match, but no/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await at(a.page, 'your-turn-why');
  assert.match(await captionOf(a.page), /^The y-axis is tempting because the letters match\. But the y-coordinate is a height, and height 0 is the x-axis itself\./);
  const t = (await lbl(a.page)).join('|');
  for (const s of ['(−5,0)', '(−2,0)', '(3,0)']) assert.ok(t.includes(s), `${s} in ${t}`);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'your-turn', 'origin');
  assert.match(await captionOf(b.page), /^Only \(0, 0\) is at the origin/);
  await b.ctx.close();
  const c = await guessWith(LAPTOP, 'your-turn', 'q1');
  assert.match(await captionOf(c.page), /^Points in quadrant I have both coordinates positive/);
  await c.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'xaxis');
  assert.match(await captionOf(page), /^Right: a y-coordinate of 0 means no height at all/);
  assert.equal(await red(page), false);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the hook is resolved on the map: (3, 4) (A(3, 4) on a laptop)', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  await at(page, 'resolve');
  await hasL(page, '(3,4)');
  assert.match(await captionOf(page), /^Back to the map/);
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
  for (const s of ['cross at the origin O', 'where its perpendiculars meet the axes', 'tell the quadrant']) assert.ok(t.includes(s), `${s} in ${t}`);
  assert.deepEqual(errors, []);
  await ctx.close();
});
