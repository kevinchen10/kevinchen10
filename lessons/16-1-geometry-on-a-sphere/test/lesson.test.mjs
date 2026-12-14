import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, symlinkSync, writeFileSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../shared/test/helpers.mjs';

const here = join(dirname(fileURLToPath(import.meta.url)), '..');
const sharedDir = join(here, '..', 'shared');
const cfg = JSON.parse(readFileSync(join(here, 'lesson.config.json'), 'utf8'));
// the quote is looked up by folder name; "../shared/src/ch16.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch16l1-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '16-1-geometry-on-a-sphere');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 35;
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
// drag the element matching `from` onto the center of the element matching `to`, in 8 steps
async function dragSel(page, from, to) {
  const c = async (s) => { const r = await page.locator(s).first().boundingBox(); return [r.x + r.width / 2, r.y + r.height / 2]; };
  const p = await c(from), q = await c(to);
  await page.mouse.move(p[0], p[1]); await page.mouse.down();
  for (let k = 1; k <= 8; k++) await page.mouse.move(p[0] + (q[0] - p[0]) * k / 8, p[1] + (q[1] - p[1]) * k / 8);
  await page.mouse.up();
  await page.waitForTimeout(300);
}
const pickOpt = async (page, opt) => { await page.locator(`[data-opt="${opt}"]`).first().click(); await finishGuess(page); };
async function guessWith(vp, id, opt) {
  const o = await open(vp, '?mode=learn');
  await goTo(o.page, await idx(o.page, id)); await settle(o.page);
  await pickOpt(o.page, opt);
  return o;
}
const captionOf = (page) => text(page, '#caption');
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/\u00a0/g, ' '));
const red = (page) => page.evaluate(() => { const h = document.getElementById('hud').innerHTML; return h.toLowerCase().includes('#fc6255') || h.includes('rgb(252, 98, 85)'); });
const readout = (page) => page.evaluate(() => [...document.querySelectorAll('.lbl')].filter((e) => getComputedStyle(e).opacity !== '0').map((e) => { const c = e.cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((x) => x.remove()); return c.textContent.replace(/[\s​]/g, '').replace(/∘/g, '°'); }).join('|'));

test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id)); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.replace(/\$|\\[a-z]+|[{}]/g, '').length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'globe');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Geometry on a Sphere');
  assert.equal(await page.title(), 'Geometry on a Sphere');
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
        const opts = await page.evaluate(() => [...document.querySelectorAll('[data-opt], [data-pick]')].map((e) => e.dataset.opt ? `[data-opt="${e.dataset.opt}"]` : `[data-pick="${e.dataset.pick}"]`));
        for (const sel of [...new Set(opts)]) {
          await goTo(page, i); await settle(page);
          await page.locator(sel).first().click(); await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after ${sel}: ${await text(page, '#caption')}`);
        }
      }
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('the explorer: the held guess is saved, then judged at no-parallel; a wrong pick is told the answer is none', async () => {
  for (const [opt, re] of [['one', /^So every two lines on a sphere meet\. Through P there is no line parallel to .* at all: the answer is none\.$/], ['none', /^Right: none\. Every two lines on a sphere meet/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'hook-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'no-parallel')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`) !== null, opt), true);
    const t = await bodyText(page);
    for (const s of ['a pair of polar points', 'exactly one', 'none']) assert.ok(t.includes(s), s);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), /every other line crosses it\. The globe has no parallels for him to test/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('great circles: the cut circle shrinks from 3.00 to 2.40; the two routes at latitude 40° are gone', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'small')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /radiusofthecutcircle=2\.40?$|radiusofthecutcircle=2\.40?\|/);
  assert.equal(await idx(page, 'straightest'), -1);
  await goTo(page, await idx(page, 'dictionary')); await settle(page); await page.waitForTimeout(300);
  assert.doesNotMatch(await readout(page), /route|4\.81|4\.35|radiusofthecutcircle/);
  await goTo(page, await idx(page, 'great-def')); await settle(page); await page.waitForTimeout(200);
  assert.ok((await bodyText(page)).includes('r = 3') || /r=3/.test(await readout(page)));
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('two points: one line; a wrong pick of two is told three points fix just one plane', async () => {
  const a = await guessWith(LAPTOP, 'two-pts-q', 'two');
  assert.match(await captionOf(a.page), /^A second line through A and B would need a second plane through A, B and O/);
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'two-pts-q', 'one');
  assert.match(await captionOf(page), /^Yes\. A, B and the center O fix exactly one plane/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('polar points: the count stays 1 until B is straight across from A, then it is endlessly many and Continue opens', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'polar-drag')); await settle(page);
  assert.match(await readout(page), /linesthroughAandB=1/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="B"]', '[data-spot="mid"]');
  assert.match(await readout(page), /linesthroughAandB=1/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="B"]', '[data-spot="far"]');
  assert.match(await readout(page), /linesthroughAandB=endlesslymany/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^Straight across from A, every great circle through A passes through B as well/);
  assert.match(await bodyText(page), /B is straight across from A/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('turning m about P: it always crosses ℓ at one polar pair; Continue opens once both sides are tried', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'spin')); await settle(page);
  assert.match(await readout(page), /1polarpair/);
  await dragSel(page, '[data-handle="turn"]', '[data-spot="left"]');
  assert.match(await readout(page), /1polarpair/);
  assert.match(await bodyText(page), /turned each way: 1 of 2/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="turn"]', '[data-spot="right"]');
  assert.match(await bodyText(page), /turned each way: 2 of 2/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^However you turn it, .* crosses .*\. Every aim gives a crossing\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('the planes of ℓ and m both contain O; picking P gets its own reason', async () => {
  const a = await guessWith(LAPTOP, 'meet-idea', 'p');
  assert.match(await captionOf(a.page), /^P is on the plane of .*, but not on the plane of .*\. The point both planes always contain is the center O\./);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'between-q', 'yes');
  assert.match(await captionOf(b.page), /^B looks between, but go from A to C the other way around/);
  assert.deepEqual(b.errors, []);
  await b.ctx.close();
});

test('the line swung around the pole meets ℓ at 90° wherever it lands', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'pole-lines')); await settle(page); await page.waitForTimeout(300);
  assert.match(await readout(page), /90°/);
  assert.match(await captionOf(page), /Every line through the pole meets .* at a right angle\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('triangle ABP: 90°, 90° and 60°; the exterior angle equals ∠A; the sum is 240°, not 180°', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'tri')); await settle(page); await page.waitForTimeout(300);
  const r = await readout(page);
  assert.equal((r.match(/90°/g) || []).length >= 2, true, r);
  assert.match(r, /60°/);
  await ctx.close();
  const e = await guessWith(LAPTOP, 'ext-q', 'big');
  assert.match(await captionOf(e.page), /^The Exterior Angle Theorem says so in a plane, but here both are right angles: equal/);
  await e.ctx.close();
  const s = await guessWith(LAPTOP, 'sum-q', 's180');
  assert.match(await captionOf(s.page), /^That is the Triangle Angle Sum Theorem for a plane\. Here 90° \+ 90° \+ 60° = 240°/);
  await s.page.waitForTimeout(3500);
  assert.match(await readout(s.page), /=240°/);
  assert.deepEqual(errors, []);
  assert.deepEqual(s.errors, []);
  await s.ctx.close();
});

test('dragging B: ∡P and the sum change together, the sum always 180° + ∡P (210° at 30°, 255° at 75°)', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'sum-drag')); await settle(page);
  assert.match(await readout(page), /sum=240°/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="b"]', '[data-spot="p30"]');
  assert.match(await readout(page), /sum=210°/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="b"]', '[data-spot="p75"]');
  assert.match(await readout(page), /sum=255°/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^The sum is always 180° plus .*, so it is always more than 180°\.$/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: "Two" gets its own explanation and a red cross; "Three" is right; the triangle then shows 270°', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'two');
  assert.match(await captionOf(a.page), /^Two is the most we’ve seen, but .* can open up to 90° as well\. Then all three angles are right angles: 270°\./);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'three');
  assert.match(await captionOf(page), /^Yes\. Open .* up to 90° and all three angles are right angles: 90° \+ 90° \+ 90° = 270°\./);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^“Two” is tempting: it is all we have seen/);
  assert.match(await readout(page), /270°/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, US spelling, and the cards with their names', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('straight-path', 'hook-q'); before('flat-recall', 'hook-q'); before('cut', 'great-def'); before('great-def', 'dictionary');
  before('confess', 'polar-drag'); before('polar-drag', 'polar-def'); before('polar-def', 'agree'); before('spin', 'meet-idea');
  before('meet-why', 'no-parallel'); before('no-parallel', 'non-euclid'); before('pole', 'pole-lines'); before('pole-lines', 'tri'); before('tri', 'ext-q');
  before('sum-drag', 'your-turn'); before('your-turn', 'your-turn-why'); before('your-turn-why', 'resolve');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 1);
  assert.equal(g.filter((x) => /^Your turn/.test(x.learn || '')).length, 1);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['flat-recall', 'Parallel Postulate'], ['great-def', 'Great circle (definition)'], ['polar-def', 'Polar points (definition)'],
    ['meet-why', 'Intersecting Planes Postulate'], ['non-euclid', 'Parallel Postulate']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await goTo(page, await idx(page, 'agree')); await settle(page); await page.waitForTimeout(200);
  const t = await bodyText(page);
  for (const s of ['Euclidean geometry', 'sphere geometry', 'a great circle', 'a pair of polar points']) assert.ok(t.includes(s), s);
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser has the book of 1733', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['lines are great circles', 'a pair of polar points counts as one point', 'Every two lines meet', 'the Parallel Postulate fails', 'more than 180°', 'three right angles']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /in 1733 a priest wrote a book/);
  assert.match(await bodyText(page), /1733/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
