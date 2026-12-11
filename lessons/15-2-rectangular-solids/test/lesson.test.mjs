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
// the quote is looked up by folder name; "../shared/src/ch15.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch15l2-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '15-2-rectangular-solids');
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
const bodyText = (page) => page.evaluate(() => document.body.innerText.replace(/ /g, ' '));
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
  assert.equal(beats[1].id, 'skis');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Rectangular Solids');
  assert.equal(await page.title(), 'Rectangular Solids');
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

test('the skis: the side wall is √45 ≈ 6.71 ft; adding the sides gets its own reason; the held guess is judged at the end with 7 ft', async () => {
  const a = await guessWith(LAPTOP, 'wall-q', 'nine');
  assert.match(await captionOf(a.page), /^3 \+ 6 adds the two sides, but the diagonal is a shortcut/);
  await a.ctx.close();
  const b = await guessWith(LAPTOP, 'wall-q', 'r45');
  assert.match(await captionOf(b.page), /√45, about 6\.71 feet, or 6 feet 8½ inches: 1½ inches too short/);
  assert.match(await bodyText(b.page), /1½ in too long/);
  await b.ctx.close();
  for (const [opt, re] of [['yes', /^You said yes\. Try the closet’s own diagonal/], ['no', /^Try the closet’s own diagonal/]]) {
    const { ctx, page, errors } = await guessWith(LAPTOP, 'skis-q', opt);
    assert.match(await captionOf(page), /^Your guess is saved/);
    await goTo(page, await idx(page, 'resolve')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), re);
    assert.equal(await page.evaluate((o) => document.querySelector(`[data-opt="${o}"]`).getAttribute('aria-pressed'), opt), 'true');
    await goTo(page, await idx(page, 'resolve-fit')); await settle(page); await page.waitForTimeout(300);
    assert.match(await captionOf(page), /=\s?7 feet, and the skis are 6 feet 10 inches\. .* they fit with 2 inches to spare/);
    assert.match(await bodyText(page), /2 in to spare/);
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('counting: 12 edges (24 counts each edge twice), the vertex opposite A is G, 4 diagonals', async () => {
  const a = await guessWith(LAPTOP, 'edges-q', 'e24');
  assert.match(await captionOf(a.page), /each edge is shared by two faces, so 6 · 4 = 24 counts every edge twice\. 24 ÷ 2 = 12/);
  await a.ctx.close();
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'opposite-q')); await settle(page);
  await page.locator('[data-pick="C"]').first().click(); await finishGuess(page);
  assert.match(await captionOf(page), /^A and C both lie on the bottom face, ABCD\. The vertex that shares no face with A is G/);
  await goTo(page, await idx(page, 'four-q')); await settle(page);
  await pickOpt(page, 'd8');
  assert.match(await captionOf(page), /8 ÷ 2 = 4/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('stretch: the box grows to height 2.5 (diagonals 5.59), reads 7.81 at length 6 and height 4; Continue opens after both drags', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'stretch')); await settle(page); await page.waitForTimeout(300);
  const r0 = await readout(page);
  for (const d of ['AG', 'BH', 'CE', 'DF']) assert.match(r0, new RegExp(`${d}=5\\.59`));
  assert.match(r0, /l2\+w2\+h2=5\.59/);
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="l"]', '[data-spot="l6"]');
  assert.equal(await nextLocked(page), true);
  await dragSel(page, '[data-handle="h"]', '[data-spot="h4"]');
  const r1 = await readout(page);
  for (const d of ['AG', 'BH', 'CE', 'DF']) assert.match(r1, new RegExp(`${d}=7\\.81`));
  assert.match(r1, /l2\+w2\+h2=7\.81/);
  assert.equal(await nextLocked(page), false);
  assert.match(await captionOf(page), /^However the box is stretched, the four diagonals stay equal: each joins opposite corners, so the theorem gives each/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('your turn: 5√2 gets its own explanation and a red cross; 5√3 is right; the face-diagonal reason follows', async () => {
  const a = await guessWith(LAPTOP, 'your-turn', 'r2');
  assert.match(await captionOf(a.page), /^5√2 is the diagonal of one face, like C to H across the back\. BH cuts through the inside, so it is longer: 5√3, about 8\.66/);
  assert.ok(await red(a.page), 'a red cross marks the wrong pick');
  await a.ctx.close();
  const { ctx, page, errors } = await guessWith(LAPTOP, 'your-turn', 'r3');
  assert.match(await captionOf(page), /^Yes\. By the Cube Diagonal Corollary, BH = e√3 = 5√3, about 8\.66/);
  assert.ok(!(await red(page)), 'no red on a right pick');
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^CH crosses the back face, a square with side 5: CH = 5√2 \(Square Diagonal Corollary\)\. BC ⊥ that face, so △BCH is right at C/);
  await goTo(page, await idx(page, 'your-turn-root')); await settle(page); await page.waitForTimeout(300);
  assert.match(await captionOf(page), /^BH is a length, so .*5√2 was only a face’s diagonal/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order, the cards with their names, no confession, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('skis', 'wall-q'); before('wall-q', 'skis-q'); before('brick', 'polyhedron'); before('polyhedron', 'parts'); before('rect-solid', 'turn');
  before('edges-q', 'vertices'); before('vertices', 'opposite-q'); before('opposite-q', 'diagonal'); before('diagonal', 'four-q'); before('dims', 'need');
  before('need', 'idea'); before('idea', 'floor-diag'); before('floor-diag', 'up'); before('up', 'substitute'); before('substitute', 'root');
  before('root', 'theorem'); before('theorem', 'stretch'); before('stretch', 'cube'); before('cube-cor', 'your-turn'); before('your-turn', 'your-turn-why');
  before('your-turn-why', 'your-turn-root'); before('your-turn-root', 'resolve'); before('resolve', 'resolve-fit');
  const g = await page.evaluate(() => window.LESSON.beats.map((b) => b.guide));
  const all = JSON.stringify(g);
  assert.doesNotMatch(all, /tap your answer|tap it\./i);
  assert.equal(g.filter((x) => /I have to confess/.test(x.learn || '')).length, 0);
  assert.doesNotMatch(all, /colour|centre|grey|metre|labelled/i);
  for (const [id, name] of [['polyhedron', 'Polyhedron (definition)'], ['rect-solid', 'Rectangular solid (definition)'], ['theorem', 'Box Diagonal Theorem'], ['cube-cor', 'Cube Diagonal Corollary']]) {
    await goTo(page, await idx(page, id)); await settle(page); await page.waitForTimeout(200);
    assert.ok((await bodyText(page)).includes(name), `${id} shows the card ${name}`);
  }
  await ctx.close();
});

test('a takeaway beat states what to keep on screen, just before the teaser; the teaser has the rock columns', async () => {
  const { ctx, page, errors } = await open(PHONE, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > 0, 'there is a takeaway beat');
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(ids[i - 1], 'resolve-fit');
  await goTo(page, i); await settle(page); await page.waitForTimeout(300);
  const t = await bodyText(page);
  for (const s of ['A polyhedron has flat polygon faces', 'There are four, all equal', 'Box Diagonal Theorem']) assert.ok(t.includes(s), s);
  await goTo(page, i + 1); await settle(page);
  assert.match(await captionOf(page), /some 60 feet tall, most with six sides/);
  assert.match(await bodyText(page), /Devils Postpile/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
