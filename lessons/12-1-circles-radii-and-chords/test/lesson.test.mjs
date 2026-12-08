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
// the quote is looked up by folder name; "../shared/src/ch6.js" needs a link named shared beside the temp lesson folder
const base = mkdtempSync(join(tmpdir(), 'ch12l1-'));
symlinkSync(sharedDir, join(base, 'shared'));
const tmp = join(base, '12-1-circles-radii-and-chords');
mkdirSync(tmp);
symlinkSync(join(here, 'src'), join(tmp, 'src'));
writeFileSync(join(tmp, 'lesson.config.json'), JSON.stringify({ ...cfg, guide: null }));
execFileSync('node', [join(sharedDir, 'build.mjs'), tmp], { stdio: 'pipe' });
const URL_ = (q) => pathToFileURL(join(tmp, 'index.html')).href + (q || '');

const LAPTOP = { width: 1093, height: 530 };
const PHONE = { width: 360, height: 740, isMobile: true, hasTouch: true };
const BEATS = 39;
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
// the text as read on screen: KaTeX's hidden MathML copy is left out
const text = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s).cloneNode(true); c.querySelectorAll('.katex-mathml').forEach((m) => m.remove()); return c.textContent.replace(/\s+/g, ' ').trim(); }, sel);
const screen = async (page) => (await page.evaluate(() => document.body.innerText)).replace(/\s+/g, ' ');
const nextLocked = (page) => page.evaluate(() => document.getElementById('next').getAttribute('aria-disabled') === 'true');
const lines = (page, sel) => page.evaluate((s) => { const c = document.querySelector(s + ' .cap'); if (!c) return 0; return Math.round(c.getBoundingClientRect().height / parseFloat(getComputedStyle(document.querySelector(s)).lineHeight)); }, sel);
async function finishGuess(page) {
  await page.evaluate(() => document.getElementById('next').click());
  await page.waitForFunction(() => document.body.dataset.mode === 'done', null, { timeout: 60000 });
  await page.waitForTimeout(200);
}
async function keys(page, sel, key, n) {
  await page.locator(sel).first().focus();
  for (let i = 0; i < n; i++) await page.keyboard.press(key);
  await page.waitForTimeout(150);
}
const toScreen = (page, p) => page.evaluate((q) => window.scene.cam.toScreen(q), p);
async function tapWorld(page, p) { const [x, y] = await toScreen(page, p); await page.mouse.click(x, y); }
async function dragWorld(page, a, b) {
  const [ax, ay] = await toScreen(page, a), [bx, by] = await toScreen(page, b);
  await page.mouse.move(ax, ay); await page.mouse.down();
  await page.mouse.move(bx, by, { steps: 8 }); await page.mouse.up();
  await page.waitForTimeout(150);
}
const RAD = Math.PI / 180;
const polar = (at, r, deg) => [at[0] + r * Math.cos(deg * RAD), at[1] + r * Math.sin(deg * RAD)];
// the drags walk along circle O (center (0, 0), r = 3) in small steps, so the handle follows the arc
async function walk(page, from, degs) { let d = from; for (const t of degs) { await dragWorld(page, polar([0, 0], 3, d), polar([0, 0], 3, t)); d = t; } }
async function explore(page, id) {
  if (id === 'drag-p') return walk(page, 40, [160, 250, 320]);
  if (id === 'through-center') return walk(page, 100, [60, 20]);
  if (id === 'drag-chord') return walk(page, 150, [200, 250, 110]);
  if (id === 'bisector-drag') return walk(page, 280, [330, 240, 300]);
  throw new Error(`no explore for ${id}`);
}
const OPT = { 'ring-guess': ['center', 'length'], 'perp-guess': ['always', 'sometimes'], 'equi-guess': ['bis', 'par'], 'your-turn': ['b8', 'b4'] };
const TAP = {};
async function answer(page, id, wrong) {
  if (TAP[id]) return tapWorld(page, TAP[id][wrong ? 1 : 0]);
  if (!OPT[id]) throw new Error(`no answer for ${id}`);
  await page.locator(`[data-opt="${OPT[id][wrong ? 1 : 0]}"]`).click();
}


test('every beat has a full guide: learn, teach, ask, answer; the title is the lesson name only', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const beats = await page.evaluate(() => window.LESSON.beats.map((b) => ({ id: b.id, g: b.guide })));
  assert.equal(beats.length, BEATS);
  const ids = new Set();
  for (const b of beats) {
    assert.ok(!ids.has(b.id), `${b.id} twice`); ids.add(b.id);
    const need = b.id === 'quote' ? ['teach', 'ask'] : ['learn', 'teach', 'ask', 'answer'];
    for (const k of need) assert.ok(b.g && typeof b.g[k] === 'string' && b.g[k].trim().length > 3, `${b.id} lacks guide.${k}`);
    if (b.id !== 'quote') assert.ok(b.g.teach.length <= 55, `${b.id} teach is ${b.g.teach.length} characters`);
  }
  assert.equal(beats[0].id, 'quote');
  assert.equal(beats[1].id, 'ants');
  assert.equal(await page.evaluate(() => window.LESSON.title), 'Circles, Radii, and Chords');
  assert.equal(await page.title(), 'Circles, Radii, and Chords');
  await ctx.close();
});

test('no visible text names the book, its author or an exercise', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const n = await page.evaluate(() => window.LESSON.beats.length);
  const re = new RegExp(`${Buffer.from('amFjb2JzfGhhcm9sZA==', 'base64')}|exercise \\d`, 'i'); // names that must never appear, encoded
  const guide = await page.evaluate(() => JSON.stringify(window.LESSON.beats.map((b) => b.guide)));
  assert.doesNotMatch(guide, re);
  for (let i = 0; i < n; i++) {
    await goTo(page, i); await settle(page);
    assert.doesNotMatch(await page.evaluate(() => document.body.innerText), re, `beat ${i}`);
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

test('captions fit: two lines at 1093 px, three at 360 px, before and after every guess and explore', async () => {
  for (const [vp, limit] of [[LAPTOP, 2], [PHONE, 3]]) {
    for (const wrong of [false, true]) {
      const { ctx, page, errors } = await open(vp, '?mode=learn');
      const n = await page.evaluate(() => window.LESSON.beats.length);
      for (let i = 0; i < n; i++) {
        await goTo(page, i);
        const m = await settle(page);
        await page.waitForTimeout(150);
        const id = await page.evaluate(() => document.body.dataset.beatId);
        if (!wrong) assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} before: ${await text(page, '#caption')}`);
        if (m === 'asking') {
          await answer(page, id, wrong);
          await finishGuess(page);
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after (${wrong ? 'wrong' : 'right'}): ${await text(page, '#caption')}`);
        } else if (m === 'exploring') {
          if (wrong) continue;
          await explore(page, id);
          await page.waitForTimeout(300);
          if (await nextLocked(page)) await page.waitForFunction(() => document.getElementById('next').getAttribute('aria-disabled') !== 'true', null, { timeout: 10000 }).catch(() => {});
          assert.ok((await lines(page, '#caption')) <= limit, `${id} at ${vp.width} after the explore: ${await text(page, '#caption')}`);
        }
      }
      assert.deepEqual(errors, []);
      await ctx.close();
    }
  }
});

test('every wrong pick of every guess has its own reason, and each fits three lines on a phone', async () => {
  const cases = [['ring-guess', 'length', /^The inner rings are shorter around, so their lengths differ\. What all four share is one center/, 'concentric'],
    ['ring-guess', 'none', /^They do share something: one center, marked here/, 'concentric'],
    ['perp-guess', 'sometimes', /^It works for every chord\./], ['perp-guess', 'never', /^It always does\./],
    ['equi-guess', 'par', /^OC crosses AB, so it can’t be parallel\./], ['equi-guess', 'rad', /^A radius ends on the circle; line OC runs on past it\./],
    ['your-turn', 'b4', /^4 is only MU, half of the chord\. BU is twice as long\./], ['your-turn', 'b10', /^10 is the diameter RA, twice HU\. BU is shorter than a diameter\./]];
  for (const vp of [LAPTOP, PHONE]) {
    const { ctx, page, errors } = await open(vp, '?mode=learn');
    for (const [id, opt, re, judged] of cases) {
      await goTo(page, await idx(page, id)); await settle(page);
      await page.locator(`[data-opt="${opt}"]`).click();
      await finishGuess(page);
      // the ring guess is held: it is judged a few beats later, in the concentric beat
      if (judged) { await goTo(page, await idx(page, judged)); await settle(page); await page.waitForTimeout(200); }
      const t = await text(page, '#caption');
      assert.match(t, re, `${id} ${opt}`);
      assert.ok((await lines(page, '#caption')) <= (vp === PHONE ? 3 : 2), `${id} ${opt} at ${vp.width}: ${t}`);
    }
    assert.deepEqual(errors, []);
    await ctx.close();
  }
});

test('your turn: the tempting 4 gets its own explanation and a red cross; 8 gets a check', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const i = await idx(page, 'your-turn');
  await goTo(page, i); await settle(page);
  await page.locator('[data-opt="b4"]').click();
  await finishGuess(page);
  assert.equal(await text(page, '#caption'), '4 is only MU, half of the chord. BU is twice as long. Here’s where the 4 comes from.');
  assert.ok(await page.evaluate(() => /#fc6255|rgb\(252, 98, 85\)/i.test(document.body.innerHTML)), 'a red cross marks the wrong pick');
  await ctx.close();
  const b = await open(LAPTOP, '?mode=learn');
  await goTo(b.page, i); await settle(b.page);
  await b.page.locator('[data-opt="b8"]').click();
  await finishGuess(b.page);
  assert.match(await text(b.page, '#caption'), /^Yes, 8\. Half of BU is 4, and BU is twice that\./);
  assert.ok(await b.page.evaluate(() => /#83c167|rgb\(131, 193, 103\)/i.test(document.body.innerHTML)), 'a green check marks the right pick');
  await b.ctx.close();
});

test('the lesson\'s numbers: r = 3, diameter AB = 6.00, circle H with HU = 5, HM = 3, MU = 4, BU = 8', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const F = await page.evaluate(() => ({ W: window.FIG.W, ab: window.FIG.chordLen(window.FIG.W.CHORD.A, window.FIG.W.CHORD.B), diam: window.FIG.chordLen(window.FIG.W.CHORD.A, window.FIG.W.CHORD.DIAM) }));
  const r = (v, d = 2) => Math.round(v * 10 ** d) / 10 ** d;
  const len = (p, q) => Math.hypot(q[0] - p[0], q[1] - p[1]);
  assert.equal(F.W.R, 3);
  assert.equal(r(F.ab), 4.6);
  assert.equal(r(F.diam), 6);
  // circle H is drawn at 0.6 world units per unit: HU = 5 is 3 world units
  const Y = Object.fromEntries(Object.entries(F.W.YT).filter(([k]) => k !== 'BOX').map(([k, p]) => [k, p.map((v) => v / 0.6)]));
  assert.equal(r(len(Y.H, Y.U)), 5); assert.equal(r(len(Y.H, Y.B)), 5); assert.equal(r(len(Y.H, Y.R)), 5);
  assert.equal(r(len(Y.H, Y.M)), 3); assert.equal(r(len(Y.M, Y.U)), 4); assert.equal(r(len(Y.B, Y.U)), 8); assert.equal(r(len(Y.B, Y.M)), 4);
  assert.equal(r(len(Y.R, Y.A)), 10);
  // the level chord: A at 150°, B at 30°, so C = (0, 1.5) halves it
  assert.deepEqual([F.W.LEVEL.A, F.W.LEVEL.B], [150, 30]);
  // on screen: the diameter's readout and the circle H working
  await goTo(page, await idx(page, 'through-center')); await settle(page);
  await explore(page, 'through-center'); await page.waitForTimeout(300);
  assert.match(await screen(page), /AB\s*=\s*6\.00/);
  await goTo(page, await idx(page, 'your-turn')); await settle(page); await page.waitForTimeout(300);
  let t = await screen(page);
  assert.match(t, /\b5\b/); assert.match(t, /\b3\b/);
  await goTo(page, await idx(page, 'your-turn-why')); await settle(page); await page.waitForTimeout(300);
  t = await screen(page);
  assert.match(t, /MU\s*=\s*4/); assert.match(t, /25\s*[−-]\s*9\s*=\s*16/);
  await goTo(page, await idx(page, 'your-turn-double')); await settle(page); await page.waitForTimeout(300);
  assert.match(await screen(page), /BU\s*=\s*2\s*⋅\s*4\s*=\s*8/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('explore: Continue stays locked until AB passes through O, then reads 6.00', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  await goTo(page, await idx(page, 'through-center')); assert.equal(await settle(page), 'exploring');
  assert.equal(await nextLocked(page), true);
  await walk(page, 100, [60]);
  assert.equal(await nextLocked(page), true);
  await walk(page, 60, [20]);
  await page.waitForTimeout(400);
  assert.match(await text(page, '#caption'), /^Now AB runs through the center\. It’s 6\.00 long/);
  assert.deepEqual(errors, []);
  await ctx.close();
});

test('first-timer order: shown before asked, the need before the idea before the proof, US spelling', async () => {
  const { ctx, page } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const before = (a, b) => assert.ok(ids.indexOf(a) >= 0 && ids.indexOf(a) < ids.indexOf(b), `${a} comes before ${b}`);
  before('ants', 'ring-guess'); before('ring-guess', 'compass'); before('circle-card', 'concentric'); before('radius', 'radii-equal');
  before('chord', 'through-center'); before('through-center', 'diameter'); before('diameter', 'd-2r');
  before('line-meets', 'perp-guess'); before('perp-guess', 'perp-need'); before('perp-need', 'perp-idea'); before('perp-idea', 'perp-do'); before('perp-do', 'perp-card');
  before('turn-around', 'equi-guess'); before('equi-guess', 'confess'); before('confess', 'mid-card');
  before('bisector', 'suppose'); before('suppose', 'suppose-oc'); before('suppose-oc', 'two-perps'); before('two-perps', 'bisector-card'); before('bisector-card', 'your-turn');
  const g = await page.evaluate(() => Object.fromEntries(window.LESSON.beats.map((b) => [b.id, b.guide])));
  const all = JSON.stringify(Object.values(g));
  assert.doesNotMatch(all, /\bcolour|\bgrey|centre|metre/i);
  for (const s of ['Equal Radii Corollary', 'Perpendicular Chord Theorem', 'Chord Midpoint Theorem', 'Chord Bisector Theorem', 'American Museum of Natural History']) assert.ok(all.includes(s), `names ${s}`);
  // exactly one your-turn beat
  assert.equal(ids.filter((id) => id === 'your-turn').length, 1);
  await ctx.close();
});

test('a takeaway beat states what to keep, just before the teaser', async () => {
  const { ctx, page, errors } = await open(LAPTOP, '?mode=learn');
  const ids = await page.evaluate(() => window.LESSON.beats.map((b) => b.id));
  const i = ids.indexOf('takeaway');
  assert.ok(i > ids.indexOf('your-turn-double'));
  assert.equal(ids[i + 1], 'teaser');
  assert.equal(i + 2, ids.length);
  await goTo(page, i); await settle(page);
  await page.waitForTimeout(300);
  const t = await screen(page);
  assert.match(t, /all its radii are equal/); assert.match(t, /halves it/); assert.match(t, /perpendicular bisector of every chord passes through the center/);
  assert.deepEqual(errors, []);
  await ctx.close();
});
